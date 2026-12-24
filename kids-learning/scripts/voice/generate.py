"""Makes the site's clips in the owner's voice. Runs on the owner's PC, in F:\\voice-ai\\site.

  python generate.py v2                     every sentence of voice-lines.json that v2 does not have yet
  python generate.py v2 --takes .5          after check.py: four more takes, in v2-takes, of every clip whose error is over .5

Stopping is safe: the next run goes on where this one stopped."""
import argparse, json, os, re, sys, time
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "omnivoice" / "lora"))
import common as C                       # sets the offline model folder, so it comes before torch
import numpy as np, soundfile as sf, torch
from omnivoice.models.omnivoice import OmniVoice, VoiceClonePrompt
from peft import PeftModel
from prep import destall, trim

SR, PACE, VOICE = 24000, .72, C.R / "voices" / "delgerdalai"      # slower than the owner talks: the listeners are 6

def seconds(text, pace=PACE):
    """How long the owner needs for this text (same formula as lora/gen.py)."""
    S = [s for s in re.split(r"(?<=[.!?…])\s+", text.strip()) if s]
    t = sum(.062 + .049 * len(re.findall(r"[А-Яа-яЁёӨөҮү]", s)) + .142 * len(re.findall(r"[,;:]", s)) for s in S)
    return max((t + .32 * (len(S) - 1)) / pace + .2, .2 + .62 / pace ** .5 if pace < .85 else 0)

def finish(y, text):
    """Shortens odd pauses, cuts the silence around the words and makes every clip equally loud."""
    y = np.asarray(y, np.float32)
    y, _ = destall(y, text, SR, comma=.35, mid=.1, sent=.5)
    try: y = trim(y, SR, lead=.05, tail=.12)
    except IndexError: return None       # nothing but silence
    e = np.sqrt((y[: len(y) // 240 * 240].reshape(-1, 240) ** 2).mean(1)); loud = e[e > e.max() * .1]
    y = y * (.11 / np.sqrt((loud ** 2).mean()))
    return np.tanh(y / .95) * .95 if np.abs(y).max() > .95 else y

if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("version"); ap.add_argument("--takes", type=float); a = ap.parse_args()
    if not re.fullmatch(r"v\d+", a.version): sys.exit("The version is written like v2")
    C.keep_awake(); out = HERE / (a.version + ("-takes" if a.takes is not None else "")); out.mkdir(exist_ok=True)
    lines = json.loads((HERE / "voice-lines.json").read_text(encoding="utf-8"))
    if a.takes is None: todo = [(1, k) for k in lines]
    else: todo = [(n, k) for k, r in json.loads((HERE / f"{a.version}-check.json").read_text(encoding="utf-8")).items() if r["error"] > a.takes for n in (2, 3, 4, 5)]
    name = lambda n, k: k if n == 1 else f"{k}-{n}"
    todo = [x for x in todo if not (out / f"{name(*x)}.mp3").exists()]
    todo.sort(key=lambda x: (x[0], lines[x[1]]["mood"], len(lines[x[1]]["say"])))
    print(len(todo), "clips to make", flush=True)
    # Every second extra take uses the calm explaining sample: the question one sometimes leaks into short clips.
    mood = lambda n, k: "тайлбар" if n in (3, 5) else lines[k]["mood"]
    base = OmniVoice.from_pretrained("k2-fsa/OmniVoice", device_map="cuda:0", dtype=torch.float16)
    model = PeftModel.from_pretrained(base, str(VOICE / "adapter")).merge_and_unload().eval()
    refs = torch.load(VOICE / "refs.pt")
    prompt = {m: VoiceClonePrompt(r["tok"].long().cuda(), r["text"], .1) for m, r in refs.items()}
    t0 = time.time(); silent = []
    for i in range(0, len(todo), 8):
        part = todo[i:i + 8]; say = [lines[k]["say"] for _, k in part]
        torch.manual_seed(1000 * part[0][0] + i)
        ys = model.generate(text=say, language="mn", voice_clone_prompt=[prompt[mood(n, k)] for n, k in part], duration=[seconds(s) for s in say])
        for (n, k), s, y in zip(part, say, ys):
            y = finish(y, s)
            if y is None: silent.append(k); continue
            tmp = out / f"{name(n, k)}.part"; sf.write(str(tmp), y, SR, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="CONSTANT", compression_level=.8)
            os.replace(tmp, out / f"{name(n, k)}.mp3")
        if i % 80 == 0: print(f"{i + len(part)}/{len(todo)}  {time.time() - t0:.0f}s", flush=True)
    print("silent:", silent); print("SITE_DONE", flush=True)
