"""Makes the site's clips in the owner's voice. Runs on the owner's PC, in F:\\voice-ai\\site.

  python generate.py v2                     every sentence of voice-lines.json that v2 does not have yet;
                                            the owner's own recording is used for a sentence that has one
  python generate.py v2 --takes .5          after check.py: four more takes, in v2-takes, of every clip whose error is over .5

Stopping is safe: the next run goes on where this one stopped."""
import argparse, hashlib, json, os, re, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "omnivoice" / "lora"))
import common as C                       # sets the offline model folder, so it comes before torch
import numpy as np, soundfile as sf, torch, torchaudio
from omnivoice.models.omnivoice import OmniVoice, VoiceClonePrompt
from peft import PeftModel
from prep import destall, trim

SR, VOICE = 24000, C.R / "voices" / "delgerdalai"
# How fast the owner reads to the children, measured on those recordings (1 = everyday speech).
PACE = {"асуулт": .76, "тайлбар": .82, "баяртай": .8, "яриа": .76}
plain = lambda t: re.sub(r"[^а-яёөү ]", "", t.lower()).strip()

def recorded(lines):
    """Clip -> recording, for the sentences the owner read for the children."""
    have, mood = {}, ""
    for l in (C.R / "recorder" / "sentences.txt").read_text(encoding="utf-8-sig").splitlines():
        l = l.strip()
        if l.startswith("#"): mood = l[1:].strip()
        elif l and mood.startswith("Хүүхэд"):
            f = C.DATA / "wavs" / f"{hashlib.md5(l.encode()).hexdigest()[:12]}.wav"
            if f.exists(): have[plain(l)] = f
    return {k: have.get(plain(v["text"])) or have[plain(v["say"])] for k, v in lines.items() if plain(v["text"]) in have or plain(v["say"]) in have}

def seconds(text, pace):
    """How long the owner needs for this text (same formula as lora/gen.py)."""
    S = [s for s in re.split(r"(?<=[.!?…])\s+", text.strip()) if s]
    t = sum(.062 + .049 * len(re.findall(r"[А-Яа-яЁёӨөҮү]", s)) + .142 * len(re.findall(r"[,;:]", s)) for s in S)
    return max((t + .32 * (len(S) - 1)) / pace + .2, .2 + .62 / pace ** .5 if pace < .85 else 0)

def finish(y, text, sr=SR, real=False):
    """Shortens odd pauses, cuts the silence around the words and makes every clip equally loud."""
    y = np.asarray(y, np.float32)
    if not real: y, _ = destall(y, text, sr, comma=.35, mid=.1, sent=.5)
    try: y = trim(y, sr, lead=.05, tail=.12)
    except IndexError: return None       # nothing but silence
    e = np.sqrt((y[: len(y) // 240 * 240].reshape(-1, 240) ** 2).mean(1)); loud = e[e > e.max() * .1]
    y = y * (.11 / np.sqrt((loud ** 2).mean()))
    if sr != SR: y = torchaudio.functional.resample(torch.from_numpy(y), sr, SR).numpy()
    return np.tanh(y / .95) * .95 if np.abs(y).max() > .95 else y

def save(y, path):
    tmp = path.with_suffix(".part"); sf.write(str(tmp), y, SR, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="CONSTANT", compression_level=.8)
    os.replace(tmp, path)

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("version"); ap.add_argument("--takes", type=float); a = ap.parse_args()
    if not re.fullmatch(r"v\d+", a.version): sys.exit("The version is written like v2")
    C.keep_awake(); out = HERE / (a.version + ("-takes" if a.takes is not None else "")); out.mkdir(exist_ok=True)
    lines = json.loads((HERE / "voice-lines.json").read_text(encoding="utf-8"))
    real = recorded(lines)
    if a.takes is None:
        for k, f in real.items():
            y, sr = sf.read(str(f), dtype="float32"); save(finish(y, lines[k]["say"], sr, real=True), out / f"{k}.mp3")
        print(len(real), "clips from the owner's recordings"); todo = [(1, k) for k in lines]
    else: todo = [(n, k) for k, r in json.loads((HERE / f"{a.version}-check.json").read_text(encoding="utf-8")).items() if r["error"] > a.takes and k not in real for n in (2, 3, 4, 5)]
    name = lambda n, k: k if n == 1 else f"{k}-{n}"
    todo = [x for x in todo if not (out / f"{name(*x)}.mp3").exists()]
    todo.sort(key=lambda x: (x[0], lines[x[1]]["mood"], len(lines[x[1]]["say"])))
    print(len(todo), "clips to make", flush=True)
    def mood(n, k):
        """Parts of a calculation ("Гуч хасах нь") are not questions. Every second extra take tries another sample."""
        m = lines[k]["mood"]; m = "тайлбар" if m == "асуулт" and not lines[k]["say"].endswith("?") else m
        return m if n not in (3, 5) else "яриа" if m == "тайлбар" else "тайлбар"
    base = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cuda:0", dtype=torch.float16)
    model = PeftModel.from_pretrained(base, str(VOICE / "adapter")).merge_and_unload().eval()
    refs = torch.load(VOICE / "refs.pt")
    prompt = {m: VoiceClonePrompt(r["tok"].long().cuda(), r["text"], .1) for m, r in refs.items()}
    t0 = time.time(); silent = []
    for i in range(0, len(todo), 8):
        part = todo[i:i + 8]; say = [lines[k]["say"] for _, k in part]
        torch.manual_seed(1000 * part[0][0] + i)
        ys = model.generate(text=say, language="mn", voice_clone_prompt=[prompt[mood(n, k)] for n, k in part], duration=[seconds(s, PACE[lines[k]["mood"]]) for s, (_, k) in zip(say, part)])
        for (n, k), s, y in zip(part, say, ys):
            y = finish(y, s)
            if y is None: silent.append(k); continue
            save(y, out / f"{name(n, k)}.mp3")
        if i % 80 == 0: print(f"{i + len(part)}/{len(todo)}  {time.time() - t0:.0f}s", flush=True)
    print("silent:", silent); print("SITE_DONE", flush=True)
