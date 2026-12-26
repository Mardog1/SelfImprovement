"""Starts a new version from an older one: copies every clip whose spoken words stayed the same.

  python next.py v2 v3        then: generate.py v3, check.py v3, and so on"""
import json, re, shutil, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent; old, new = sys.argv[1:3]
clean = lambda t: re.sub(r"\s+", " ", re.sub(r"[^а-яёөү ]", " ", t.lower())).strip()
lines = json.loads((HERE / "voice-lines.json").read_text(encoding="utf-8"))
made = json.loads((HERE / f"{old}-check.json").read_text(encoding="utf-8"))
(HERE / new).mkdir(); n = 0
for k, v in lines.items():
    if k in made and made[k]["want"] == clean(v["say"]): shutil.copy2(HERE / old / f"{k}.mp3", HERE / new / f"{k}.mp3"); n += 1
    else: print("to make:", v["say"])
print(n, "of", len(lines), "clips kept")
