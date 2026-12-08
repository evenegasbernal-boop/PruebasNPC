# Sound for the demencia short: original score (pizzicato walk, vibes/glock tune, warm pad, brushes) + synthesized
# SFX, timed to the picture (frames from remotion/src/videos/demencia/story.ts + cast.ts) and ducked under the voice.
# Mix standard: voice unchanged, music +3 dB, SFX -6 dB; master to -15 LUFS integrated, true peak <= -1 dBTP.
import json, os, sys
import numpy as np
from dsp import short_term, SR, ns, st, dbg, rng, pan, place, read_wav, write_wav, integrated, true_peak, norm_to, lp, hp, make_ir, convolve_st
import instruments as I
import sfx_gen as G

HERE = os.path.dirname(os.path.abspath(__file__))
VOICE = os.path.join(HERE, "..", "voice")
FPS, TOTAL = 30, 2085
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS
words = json.load(open(os.path.join(VOICE, "words.json"), encoding="utf-8"))

# ================================================================ music
BPM = 100.0
Q = 60.0 / BPM
BAR = 4 * Q
m2f = I.m2f
CH = {"F": [53, 57, 60, 65], "Dm": [50, 57, 62, 65], "Bb": [46, 58, 62, 65], "C": [48, 55, 60, 64], "Gm": [43, 58, 62, 67],
      "Am": [45, 57, 60, 64], "C7": [48, 58, 60, 64], "Fm": [53, 56, 60, 65], "Db": [49, 56, 61, 65]}
PROG = ["F", "Dm", "Bb", "C"]
TUNE = [[72, None, 69, 72, 74, None, 72, None], [69, None, 65, 69, 67, None, 65, None], [70, None, 69, 67, 65, None, 62, 65],
        [67, None, 69, 70, 72, None, None, None]]  # own 4-bar tune, eighth notes


def sect(t):
    """musical section at time t (s)"""
    for name, a, b in [("hook", 0, 6.67), ("walk", 6.67, 24.9), ("look", 24.9, 30.3), ("dead", 30.3, 35.0), ("town", 35.0, 37.8),
                       ("break", 37.8, 39.1), ("stuck", 39.1, 45.5), ("young", 45.5, 51.3), ("build", 51.3, 63.3), ("end", 63.3, DUR + 1)]:
        if a <= t < b:
            return name
    return "end"


def music():
    out = np.zeros((2, N))
    r = rng(2024)
    nbar = int(DUR / BAR) + 1
    for b in range(nbar):
        t0 = b * BAR
        s = sect(t0 + 0.01)
        ch = PROG[b % 4]
        if s in ("look",):
            ch = ["Dm", "Bb", "Gm", "C7"][b % 4]
        if s == "stuck":
            ch = ["Dm", "Am", "Bb", "C"][b % 4]
        notes = CH[ch]
        # pad on every bar except the break / deadpan silence
        padv = {"hook": 0.35, "walk": 0.22, "look": 0.4, "dead": 0.0, "town": 0.3, "break": 0.0, "stuck": 0.3, "young": 0.3, "build": 0.26, "end": 0.34}[s]
        if padv:
            place(out, I.pad([m2f(n) for n in notes[1:]], BAR, padv, r, att=0.4, rel=0.6), t0)
        for e in range(8):  # eighth-note grid
            te = t0 + e * Q / 2
            se = sect(te)
            if se in ("dead", "break"):
                continue
            # pizzicato walking bass on the beats (busy sections), roots on 1 and 3 otherwise
            if e % 2 == 0 and se in ("walk", "build", "end", "stuck", "young"):
                bn = notes[0] if e in (0, 4) else notes[0] + (7 if e == 2 else 12)
                if se in ("young", "stuck") and e not in (0, 4):
                    continue
                place(out, pan(I.pluck(m2f(bn - 12 + 12), 0.7, r, 0.8, 0.4), -0.2), te)
            # brushes in the walking / building sections
            if se in ("walk", "build", "end") and e % 2 == 1:
                place(out, pan(I.brush(0.28, r, 0.2), 0.3), te)
            # tune: vibes in walk/end, glock in hook/build, musicbox for young Mary
            nt = TUNE[b % 4][e]
            if nt is not None and se in ("hook", "walk", "young", "build", "end"):
                inst = {"hook": lambda f: I.glock(f, 0.45, r), "walk": lambda f: I.vibes(f, 0.4, r), "young": lambda f: I.musicbox(f, 0.5, r),
                        "build": lambda f: I.glock(f, 0.4, r), "end": lambda f: I.vibes(f, 0.45, r)}[se]
                place(out, pan(inst(m2f(nt)), 0.15), te)
        if s == "look":  # tension: timpani pulse
            for k in range(4):
                place(out, I.timpani(m2f(38), 0.35 + 0.1 * k, r, 1.4), t0 + k * Q)
    # final cadence + cymbal swell
    place(out, I.pad([m2f(n) for n in [53, 60, 65, 69]], 2.2, 0.45, r, att=0.2, rel=1.2), DUR - 2.6)
    place(out, pan(I.glock(m2f(77), 0.6, r, 2.5), 0.1), DUR - 2.6)
    place(out, I.cymbal(0.25, r, 2.4, 0.6), DUR - 2.7)
    # deadpan sting on "Por suerte" (f986)
    place(out, pan(I.vibes(m2f(72), 0.5, r), 0.0), fr(986))
    place(out, pan(I.vibes(m2f(79), 0.45, r), 0.0), fr(1002))
    return out


# ================================================================ sfx
def sfx():
    out = np.zeros((2, N))
    r = rng(77)
    def add(x, t, db, p=0.0):
        x = np.asarray(x, float)
        place(out, (pan(x, p) if x.ndim == 1 else x) * dbg(db), t)
    # camera whooshes on cuts / big glides (centred on the key frame)
    for f in [60, 196, 415, 472, 520, 741, 818, 905, 982, 1046, 1110, 1172, 1228, 1300, 1361, 1450, 1536, 1620, 1765, 1896, 1972]:
        add(G.whoosh(0.5, r, 0.08, 380, 2300, 0.8, 0.14, 0.2), fr(f) - 0.08, -14)
    add(G.whoosh(0.9, r, 0.6, 300, 1800, 0.9, 0.2, 0.12), fr(2012), -12)  # crane out
    # flash shimmer
    add(I.triangle(0.6, r, 1.6), fr(200), -10, 0.2)
    add(G.whoosh(0.7, r, 0.06, 900, 6000, 0.9, 0.3, 0.6), fr(198), -12)
    # birds under the daylight shots
    for a, b in [(0, 520), (520, 1050), (1172, 1365), (1540, 1900)]:
        d = fr(b - a)
        add(G.bird_chirps(d, r, 0.4, "sparrow") * 0.08, fr(a), -6, 0.5)
    # crowd murmur: town aerial, detour, factors
    for a, b, base in [(200, 415, 160), (1228, 1365, 170), (1540, 1765, 165)]:
        add(G.babble(fr(b - a), r, base, 1.05, 4.2, 0.7, fmax=3400) * 0.4, fr(a), -16, -0.2)
    # sisters gasp on "donar su cerebro" (f475)
    for k in range(4):
        add(G.whoa(r, base=r.uniform(190, 260), dur=r.uniform(0.35, 0.5)), fr(478) + 0.06 * k, -10, (k - 1.5) * 0.3)
    # test passed: bright ding on each check (cast.ts CHECKS)
    for f, n in zip([569, 590, 615, 657], [79, 81, 84, 88]):
        add(I.glock(m2f(n), 0.7, r, 1.2), fr(f), -6, 0.25)
    # plaques and tangles pop over the brain town (cast.ts BRAIN f0)
    for i in range(30):
        f0 = 830 + i * 3 if i < 6 else (845 + (i - 6) * 3 if i < 12 else 862 + (i - 12) * 1.5)
        add(G.bubbles(0.25, r, 18, 200, 900) * 0.6, fr(f0), -10 - (6 if i >= 12 else 0), r.uniform(-0.6, 0.6))
    for f in (830, 845):
        add(I.timpani(m2f(36), 0.7, r, 1.2), fr(f), -6)
    # collapse (snap f1134, fall f1150, slam f1168)
    add(G.creak(1.2, r, 60, 140, G.TIMBER, [(0, 0), (0.5, 1), (0.9, 0.8), (1, 0)], 0.2, 0.04), fr(1098), -10)
    add(G.chain_groan(1.2, r, 0.3, 1.0), fr(1100), -10)
    add(G.bolt_snap(r), fr(1134), -2)
    add(G.chain_whip(r), fr(1136), -8)
    add(G.timber_tear(r, 0.8), fr(1150), -6)
    add(G.whoosh(0.6, r, 0.55, 220, 1300, 1.0, 0.05, 0.1), fr(1150), -8)
    add(G.splash_big(r), fr(1168), -2)
    add(G.wood_crack(r), fr(1168), -6)
    wb = np.asarray(G.water_bed(2.0, r, 1.0, 0.9)); add(wb * np.linspace(1, 0, wb.shape[-1]), fr(1170), -14)
    # stuck crowd: worried whoas
    for k in range(5):
        add(G.whoa(r, base=r.uniform(120, 240), dur=r.uniform(0.35, 0.55)), fr(1180) + 0.1 * k, -12, (k - 2) * 0.3)
    add(G.oof(r, "oof"), fr(1208), -10)
    # idea bulbs (cast.ts BULBS)
    for f, n in zip([1417, 1435, 1452, 1481, 1506], [84, 88, 91, 86, 93]):
        add(I.musicbox(m2f(n), 0.6, r, 1.2), fr(f), -8, 0.3)
    # risk badges pop on each word (cast.ts RISK), rising notes
    for f, n in zip([1638, 1655, 1678, 1695, 1713, 1740], [72, 74, 76, 77, 79, 81]):
        add(G.bubbles(0.18, r, 30, 600, 2200) * 0.5, fr(f), -12)
        add(I.glock(m2f(n + 12), 0.6, r, 1.0), fr(f), -8, -0.2)
    # cheering on "casi la mitad" and the last line
    for a, b in [(1787, 1870), (2025, TOTAL)]:
        d = fr(b - a)
        env = np.minimum(1, np.minimum(np.linspace(0, 6, ns(d)), np.linspace(4, 0, ns(d))))
        add(G.applause(d, r, 30, env) * 0.7, fr(a), -12)
        for k in range(6):
            add(G.hurrah(r, r.uniform(140, 240), r.uniform(1.0, 1.15), kid=k == 2), fr(a) + 0.15 * k, -14, (k - 2.5) * 0.3)
    return out


# ================================================================ mix
def speech_env():
    """1 while the voice speaks (words.json), smoothed; used to duck the music by 3 dB"""
    e = np.zeros(N)
    for w in words:
        a, b = ns(w["start"] - 0.08), ns(w["end"] + 0.12)
        e[max(0, a):min(N, b)] = 1
    k = ns(0.25)
    return np.convolve(e, np.ones(k) / k, "same")


def main():
    v, sr = read_wav(os.path.join(VOICE, "voice.wav"))
    v = st(v)
    if sr != SR:
        raise SystemExit("voice must be 48 kHz")
    voice = np.zeros((2, N)); voice[:, :min(N, v.shape[1])] = v[:, :N]
    m = music(); s = sfx()
    ir = make_ir(1.1, 7)
    m = m + 0.18 * convolve_st(m, ir)[:, :N]
    s = s + 0.12 * convolve_st(s, ir)[:, :N]
    vL = integrated(voice)
    m = norm_to(m, vL - 11.0, "integrated")          # bed level under the voice ...
    m = m * dbg(3.0)                                    # ... + 3 dB music (standard)
    m = m * dbg(-3.0 * speech_env())[None, :]           # duck 3 dB while speaking
    # ride the SFX so no event sits on top of the voice: short-term loudness held at <= voice - 8 LU (the bridge
    # collapse allowed voice - 4), then the standard SFX -6 dB
    stl = short_term(s, 0.1)
    cap = np.full(len(stl), vL - 12.0)
    tt_ = np.arange(len(stl)) * 0.1
    cap[(tt_ > 37.5) & (tt_ < 39.6)] = vL - 6.0
    gdb = np.clip(cap - stl, -30, 0)
    gdb = np.convolve(gdb, np.ones(5) / 5, "same")
    s = s * dbg(np.interp(np.arange(N) / SR, tt_, gdb))[None, :]
    s = s * dbg(-6.0 + 6.0)                             # SFX -6 dB (standard) relative to the capped level above
    mix = voice + m + s
    g = dbg(-15.0 - integrated(mix))
    mix *= g
    # soft limiter to -1.2 dBTP
    peak = 10 ** (-1.2 / 20)
    mix = np.tanh(mix / peak) * peak
    write_wav(os.path.join(HERE, "mix.wav"), mix)
    write_wav(os.path.join(HERE, "stem_music.wav"), m * g)
    write_wav(os.path.join(HERE, "stem_sfx.wav"), s * g)
    print("voice LUFS", round(vL, 1), "mix LUFS", round(integrated(mix), 1), "TP", round(true_peak(mix), 2), "dur", round(mix.shape[1] / SR, 3))


if __name__ == "__main__":
    main()
