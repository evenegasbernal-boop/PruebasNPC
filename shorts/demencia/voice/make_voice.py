# per-line piper synthesis -> voice.wav (48 kHz mono) + words.json (word times by vowel-weighted share of each line's voiced span)
import json, subprocess, sys, wave, re, numpy as np
model, lines_path, outdir, ls = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4])
PY = "/tmp/claude-0/s/822257631271/scratchpad/ttsenv/bin/python"
lines = [l.strip() for l in open(lines_path, encoding="utf-8") if l.strip()]
GAP_AFTER = {1: 0.45, 4: 0.35, 6: 0.3, 8: 0.35, 10: 0.5, 15: 0.35, 16: 0.4, 19: 0.45}  # extra pause after line index (beat changes)
SR = 48000
out, words, t = [], [], 0.25
out.append(np.zeros(int(0.25 * SR), np.float32))
for i, line in enumerate(lines):
    tmp = f"{outdir}/_l{i}.wav"
    subprocess.run([PY, "-m", "piper", "-m", model, "-f", tmp, "--length-scale", str(ls), "--sentence-silence", "0.0"], input=line.encode(), check=True, capture_output=True)
    w = wave.open(tmp); sr = w.getframerate(); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768; w.close()
    a = np.interp(np.arange(0, len(a) * SR / sr) * sr / SR, np.arange(len(a)), a).astype(np.float32)
    env = np.convolve(np.abs(a), np.ones(480) / 480, "same"); on = np.where(env > 0.01)[0]
    a = a[max(0, on[0] - 240): on[-1] + 2400]
    dur = len(a) / SR
    toks = line.split()
    wt = [max(1, len(re.findall(r"[aeiouáéíóúü]", x.lower()))) + 0.15 * len(x) + (0.9 if re.search(r"[.,;]$", x) else 0) for x in toks]
    tot = sum(wt); acc = 0.0
    for x, k in zip(toks, wt):
        words.append({"word": re.sub(r"[^\wáéíóúñü]", "", x), "start": round(t + dur * acc / tot, 3), "end": round(t + dur * (acc + k) / tot, 3), "line": i})
        acc += k
    out.append(a); t += dur
    g = 0.16 + GAP_AFTER.get(i, 0)
    out.append(np.zeros(int(g * SR), np.float32)); t += g
y = np.concatenate(out); y = y / max(1e-6, np.abs(y).max()) * 0.89
with wave.open(f"{outdir}/voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
json.dump(words, open(f"{outdir}/words.json", "w"), ensure_ascii=False, indent=0)
import glob, os
for f in glob.glob(f"{outdir}/_l*.wav"): os.remove(f)
print("total", round(len(y) / SR, 2), "s", len(words), "words")
