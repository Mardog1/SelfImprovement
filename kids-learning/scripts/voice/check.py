"""Listens to finished clips with a Mongolian speech recogniser and finds the ones that say the wrong thing.

  python check.py v2                 writes v2-check.json: for each clip its error (0 = clear) and what was heard
  python check.py v2 --pick          of the extra takes in v2-takes (generate.py --takes) puts the clearest into v2

The recogniser (3.8 GB) is downloaded once into the folder "listener"."""
import argparse, json, os, re, shutil
from pathlib import Path
HERE = Path(__file__).resolve().parent
os.environ["USE_HUB_KERNELS"] = "NO"; os.environ["HF_HUB_DISABLE_PROGRESS_BARS"] = "1"
import numpy as np, soundfile as sf, torch, torchaudio
from transformers import AutoModelForCTC, Wav2Vec2FeatureExtractor
from huggingface_hub import snapshot_download
MODEL = HERE / "listener"
if not (MODEL / "pytorch_model.bin").exists():
    snapshot_download("sammy786/wav2vec2-xlsr-mongolian", revision="b8d154569f158febe9e878743fb4016d6805f569", local_dir=MODEL, allow_patterns=["config.json", "vocab.json", "pytorch_model.bin"])

ap = argparse.ArgumentParser(); ap.add_argument("version"); ap.add_argument("--pick", action="store_true"); a = ap.parse_args()
lines = json.loads((HERE / "voice-lines.json").read_text(encoding="utf-8"))
folder = HERE / (a.version + ("-takes" if a.pick else "")); files = sorted(folder.glob("*.mp3"), key=lambda f: f.stat().st_size)
vocab = json.loads((MODEL / "vocab.json").read_text(encoding="utf-8")); chars = {v: k for k, v in vocab.items()}
model = AutoModelForCTC.from_pretrained(str(MODEL), dtype=torch.float16).cuda().eval()
blank = model.config.pad_token_id; ears = Wav2Vec2FeatureExtractor(sampling_rate=16000, do_normalize=True, return_attention_mask=True)
clean = lambda t: re.sub(r"\s+", " ", re.sub(r"[^а-яёөү ]", " ", t.lower())).strip()

# The question sample ends in "... юм бэ?" and short clips sometimes begin with that tail.
STRAY = re.compile(r"(юм|ийм|бэ|бээ|вэ|би|э|ээ)\b")
stray = lambda want, heard: bool(STRAY.match(heard)) and not STRAY.match(want)

def distance(x, y):
    p = list(range(len(y) + 1))
    for i, c in enumerate(x):
        q = [i + 1]
        for j, d in enumerate(y): q.append(min(q[j] + 1, p[j + 1] + 1, p[j] + (c != d)))
        p = q
    return p[-1]

res = {}
with torch.inference_mode():
    for i in range(0, len(files), 16):
        part = files[i:i + 16]; wav = []
        for f in part:
            y, sr = sf.read(str(f), dtype="float32"); y = torchaudio.functional.resample(torch.from_numpy(y), sr, 16000).numpy()
            wav.append(np.concatenate([np.zeros(4800, np.float32), y, np.zeros(4800, np.float32)]))
        x = ears(wav, sampling_rate=16000, padding=True, return_tensors="pt")
        lp = model(x.input_values.half().cuda(), attention_mask=x.attention_mask.cuda()).logits.float().log_softmax(-1)
        n = model._get_feat_extract_output_lengths(x.attention_mask.sum(1))
        for f, l, m in zip(part, lp, n.tolist()):
            want = clean(lines[f.stem[:14]]["say"]); ids = [vocab.get("|" if c == " " else c, vocab.get("[UNK]", 3)) for c in want]
            loss = torch.nn.functional.ctc_loss(l[:m, None], torch.tensor([ids]), torch.tensor([m]), torch.tensor([len(ids)]), blank=blank, reduction="sum", zero_infinity=False).item()
            best = l[:m].argmax(-1).tolist(); heard = clean("".join(chars[c].replace("|", " ") for c, p in zip(best, [None] + best) if c != p and c != blank and not chars[c].startswith(("[", "<"))))
            free = -l[:m].max(-1).values.sum().item()      # how sure the recogniser is of what it heard itself
            res[f.stem] = dict(error=round((loss - free) / len(ids) + stray(want, heard), 3), cer=round(distance(want.replace(" ", ""), heard.replace(" ", "")) / len(want.replace(" ", "")), 3), want=want, heard=heard, sec=round(len(wav[part.index(f)]) / 16000 - .6, 2))
if a.pick:
    old = json.loads((HERE / f"{a.version}-check.json").read_text(encoding="utf-8")); better = 0
    for k in {s[:14] for s in res}:
        name, r = min(((s, r) for s, r in res.items() if s[:14] == k), key=lambda x: x[1]["error"])
        if r["error"] < old[k]["error"]: shutil.copyfile(folder / f"{name}.mp3", HERE / a.version / f"{k}.mp3"); old[k] = r; better += 1
    res = old; print("replaced", better)
(HERE / f"{a.version}-check.json").write_text(json.dumps(res, ensure_ascii=False, indent=0), encoding="utf-8")
v = sorted(res.values(), key=lambda r: -r["error"]); e = [r["error"] for r in v]
print(len(v), "clips, median error", e[len(e) // 2], "| over 1:", sum(x > 1 for x in e), "| over .5:", sum(x > .5 for x in e), "| mean cer", round(sum(r["cer"] for r in v) / len(v), 3))
for r in v[:25]: print(r["error"], r["want"], "->", r["heard"], r["sec"])
print("CHECK_DONE")
