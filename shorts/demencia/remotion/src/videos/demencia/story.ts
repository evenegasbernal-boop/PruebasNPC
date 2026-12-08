// Timeline of the demencia short (reuses the bridge world as the "brain town"): shots timed to the the voice words (~/bridge-short/voice/words.json),
// story physics (column position, march phase, deck bounce, collapse) and the camera grammar measured in the
// reference study: continuous slow push-ins; symmetric ease-in-out moves ~23 f (10 in / 10 out), peak ~15 px/f at 720p;
// big reframes are cuts; impacts are 7-frame kicks that flip sign every frame; no hand-held float.
export const FPS = 30;
export const TOTAL = 2085;
export const D0 = 6.0; // bank top + deck height (m)
export const HALF = 27; // towers at z = +-27, span 54 m
export const FILES = [-1.65, -0.55, 0.55, 1.65];
export const ROW_GAP = 1.3;
export const COUNT = 74;
export const PARK: V3 = [70, D0, -75]; // swing pivot base (x, ground y, z)
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
const lin = (pts: [number, number][], x: number) => {
  if (x <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
    const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return pts[pts.length - 1][1];
};

// ---------------- story physics (tau = story time in seconds) ----------------
export const front = (tau: number) => 26 - 1.6 * (tau - 4.4); // z of the front row, marching toward -z
export const marchPhase = (tau: number) => ((tau % 1) + 1) % 1; // 1 Hz cycle = 2 steps/s, footfalls at 0 and 0.5
export const SNAP = 34.62, DROP0 = 35.17, DROP1 = 35.77;
export const amp = (tau: number) =>
  lin([[14.85, 0], [17.8, 0.07], [21.4, 0.13], [27.4, 0.26], [33.0, 0.46], [SNAP, 0.55], [SNAP + 0.35, 0.0]], tau);
export const stomp = (tau: number) => lin([[21.4, 1.0], [27.4, 1.35], [33, 1.5]], tau); // "a little harder every step"
export const shapeZ = (z: number) => (Math.abs(z) < HALF ? Math.cos((Math.PI * z) / (2 * HALF)) : 0);
export const dropW = (z: number) => smooth((20 - z) / 26); // 1 on the near half, 0 at the far tower
export const dropU = (tau: number) => (tau < DROP0 ? 0 : Math.min(1, ((tau - DROP0) / (DROP1 - DROP0)) ** 2));
export const DROP_H = 6.6;

export type BridgeState = { bounce: number; drop: number; snap: number; collapsed: boolean };
export const deckY = (z: number, b: BridgeState) => D0 + b.bounce * shapeZ(z) - b.drop * DROP_H * dropW(z);

// ---------------- shots ----------------
// demencia short: words.json in shorts/demencia/voice (frames = word onsets at 30 fps)
export type Light = "day" | "golden";
export type Crowd = "procession" | "lab" | "deadpan" | "brain" | "stuck" | "detour" | "young" | "factors" | "cheer" | "finale" | "none";
export type ShotDef = { id: number; a: number; b: number; light: Light; crowd: Crowd; tau: (t: number) => number; towns?: boolean };
/** the collapse runs on story time tau = t - 3.18 (snap on "tira" f1134, slam f1168) */
const COL = (t: number) => t - 3.18;
export const COLLAPSE_IDS = [7, 8];
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 200, light: "day", crowd: "procession", tau: (t) => 18 + t },
  { id: 2, a: 200, b: 415, light: "day", crowd: "procession", tau: (t) => t, towns: true },
  { id: 3, a: 415, b: 520, light: "day", crowd: "procession", tau: (t) => t },
  { id: 4, a: 520, b: 745, light: "day", crowd: "lab", tau: (t) => t },
  { id: 5, a: 745, b: 905, light: "day", crowd: "brain", tau: (t) => t, towns: true },
  { id: 6, a: 905, b: 1050, light: "day", crowd: "deadpan", tau: (t) => t },
  { id: 7, a: 1050, b: 1172, light: "day", crowd: "none", tau: COL, towns: true },
  { id: 8, a: 1172, b: 1228, light: "day", crowd: "stuck", tau: COL },
  { id: 9, a: 1228, b: 1365, light: "day", crowd: "detour", tau: (t) => t },
  { id: 10, a: 1365, b: 1540, light: "golden", crowd: "young", tau: (t) => t },
  { id: 11, a: 1540, b: 1765, light: "day", crowd: "factors", tau: (t) => t },
  { id: 12, a: 1765, b: 1900, light: "day", crowd: "cheer", tau: (t) => t, towns: true },
  { id: 13, a: 1900, b: TOTAL, light: "golden", crowd: "finale", tau: (t) => t, towns: true },
];
/** crossfades (frames) at place/time changes; a white 4-frame flash after the hook */
export const XFADE: Record<number, number> = { 7: 8, 10: 8, 11: 8, 13: 8 };
export const FLASH_AT = 200;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
/** layers to draw at frame f: base shot, plus the next shot fading in during a crossfade */
export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

/** nuns walk the bridge toward -z at a calm 0.9 m/s */
export const procFront = (tau: number) => 24 - 0.9 * tau;

export const bridgeState = (id: number, t: number): BridgeState => {
  const s = SHOTS[id - 1], tau = s.tau(t);
  if (COLLAPSE_IDS.includes(id)) {
    const wob = tau > SNAP - 1.2 && tau < SNAP ? 0.12 * Math.sin(2 * Math.PI * 3 * tau) * ((tau - SNAP + 1.2) / 1.2) : 0;
    return { bounce: wob, drop: dropU(tau), snap: clamp01((tau - SNAP) / 0.7), collapsed: tau >= DROP1 };
  }
  if (id === 9) return { bounce: 0, drop: 1, snap: 1, collapsed: true };
  return { bounce: 0, drop: 0, snap: 0, collapsed: false };
};

// ---------------- camera ----------------
// Grammar (motion.md): every move is a symmetric smootherstep glide of 18-40 f (peak speed = 1.875 x distance / dur,
// so dur >= 0.075 x the move in 720p px keeps the peak near the reference 14-25 px/f); a reframe bigger than about
// half a frame width or 40 % zoom is a hard cut on its key frame. Glides are centred on the old key frame (the
// whoosh in the sound mix peaks there), so a glide key starts dur/2 earlier. Holds push in (dolly toward the look
// point or a fov zoom near walls/towers): 0.15-0.35 %/f, ~0.6 %/f for ~35 f on the punch words. Rolls of 4-8 deg
// over >= 18 f on emphasis beats, held tilt <= 0.07 rad.
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };
/** reference camera ease: symmetric smootherstep (attack = release, ~10 f each on a 23 f move) */
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const Fz = (id: number, f: number) => front(SHOTS[id - 1].tau(T(f)));
/** push-in factor since f0: the subject grows ~rate per frame; `punch` raises it (with 8 f soft edges) for the first n frames */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
/** dolly push: camera slides toward the look point by factor k */
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
/** zoom push (camera stays put, for lenses next to towers / houses): tan(fov/2) shrinks by k */
const zoom = (pos: V3, look: V3, fov: number, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos, look, fov: (360 / Math.PI) * Math.atan(Math.tan((fov * Math.PI) / 360) * k), ...rest });
/** a roll-only move on top of an existing framing */
const rolled = (s: (f: number) => Shot, roll: number) => (f: number): Shot => ({ ...s(f), roll });

// near-left anchorage where the bolt lives, and the free end of the snapped backstay
export const ANCHOR: V3 = [-2.7, D0 + 0.62, -37];
export const snapEnd = (snap: number): V3 => {
  const u = easeOut(snap);
  return [ANCHOR[0] - 0.6 * u, ANCHOR[1] + 5.5 * u - 2.0 * u * u, ANCHOR[2] + 4.5 * u];
};

// ---- framings (f -> camera); each pushes in from the frame its key starts ----
export const MARY_AT: V3 = [6.8, D0, -34.4];
export const SCI_AT: V3 = [5.95, D0, -34.1];
export const YOUNG_AT: V3 = [7.45, D0, -34.8];
export const KID_AT: V3 = [PARK[0] + 0.55, D0, PARK[2] - 4.2];
export const FINALE_MARY: V3 = [0, D0, -10.5];
const PF = (id: number, f: number) => procFront(SHOTS[id - 1].tau(T(f)));
// 1 hook: 3/4 front of the procession -> MS of Sister Mary (front row centre)
const S1a = (f: number) => { const F = PF(1, f); return dolly([6, D0 + 2.4, F - 11], [0, D0 + 1.8, F + 4], pushK(f, 0, 0.0025), { fov: 44 }); };
const S1b = (f: number) => { const F = PF(1, f); return dolly([0.9, D0 + 1.55, F - 4.4], [0, D0 + 1.45, F + 0.5], pushK(f, 60, 0.002, 0.006, 35), { fov: 38, roll: -0.04 }); };
// 2 town aerial (zoom pushes), punch on "seiscientas setenta y ocho monjas"
const S2a = (f: number) => zoom([17, 13, -52], [0, 9, 4], 44, pushK(f, 196, 0.002));
const S2b = (f: number) => zoom([10, 10.5, -42], [0, 8, 8], 42, pushK(f, 280, 0.002, 0.006, 35));
const S2c = (f: number) => zoom([5, 10, -31], [0, 8.6, 30], 40, pushK(f, 340, 0.0015));
// 3 side view of the procession, closer on "donar su cerebro"
const S3a = (f: number) => { const F = PF(3, f); return dolly([13, D0 + 2.4, F + 6], [0, D0 + 1.2, F + 6], pushK(f, 415, 0.002)); };
const S3b = (f: number) => { const F = PF(3, f); return dolly([7.5, D0 + 1.5, F + 2.5], [0, D0 + 1.3, F + 2.5], pushK(f, 472, 0.002, 0.006, 30), { fov: 38, roll: -0.035 }); };
// 4 the tests: Mary, the scientist and a young sister on the near bank, the bridge behind
const S4a = (f: number) => dolly([6.6, D0 + 1.75, -41.0], [6.7, D0 + 1.3, -34.4], pushK(f, 520, 0.0025), { fov: 40 });
const S4b = (f: number) => dolly([6.9, D0 + 1.6, -38.0], [6.8, D0 + 1.4, -34.4], pushK(f, 645, 0.002, 0.006, 30), { fov: 38, roll: 0.035 });
// 5 the brain town from above: plaques and tangles pop everywhere
const S5a = (f: number) => dolly([16, 26, -64], [0, 5, -6], pushK(f, 741, 0.002), { fov: 46 });
const S5b = (f: number) => dolly([7, 34, -44], [0, 4, -2], pushK(f, 818, 0.0018, 0.005, 30), { fov: 50, roll: 0.03 });
// 6 deadpan: two-shot, then Mary close on "Por suerte"
const S6a = (f: number) => dolly([6.4, D0 + 1.6, -39.4], [6.4, D0 + 1.35, -34.3], pushK(f, 905, 0.0025), { fov: 40 });
const S6b = (f: number) => dolly([7.05, D0 + 1.62, -36.8], [6.8, D0 + 1.55, -34.4], pushK(f, 982, 0.002, 0.006, 30), { fov: 36, roll: 0.04 });
// 7 "imagina el cerebro como un pueblo": town wide, then the near half of the bridge goes on "tira puentes"
const S7a = (f: number) => zoom([14, 10.5, -47], [-1, 7, -4], 42, pushK(f, 1046, 0.0018));
const S7b = (f: number) => dolly([4.5, 15, -45], [0, 3.2, -14], pushK(f, 1110, 0.0022), { fov: 44 });
// 8 one road: townsfolk stuck at the broken bridgehead
const S8a = (f: number) => dolly([5.5, D0 + 1.7, -39.5], [0, D0 + 1.3, -31.8], pushK(f, 1172, 0.0025, 0.006, 24), { fov: 42 });
// 9 a hundred roads: the crowd strolls round along the quay; punch on "reserva cognitiva"
const S9a = (f: number) => dolly([-1.0, D0 + 1.8, -30.6], [8, D0 + 1.2, -33.6], pushK(f, 1228, 0.002), { fov: 42 });
const S9b = (f: number) => dolly([0.5, D0 + 1.7, -31.2], [6.5, D0 + 1.35, -33.4], pushK(f, 1300, 0.002, 0.006, 32), { fov: 42, roll: -0.035 });
// 10 young Mary in the park, golden
const S10a = (f: number) => dolly([PARK[0] + 0.55, D0 + 1.5, PARK[2] - 10.5], [PARK[0] + 0.55, D0 + 1.6, PARK[2] - 4.2], pushK(f, 1361, 0.0012), { fov: 40 });
const S10b = (f: number) => dolly([PARK[0] + 1.3, D0 + 1.6, PARK[2] - 8.0], [PARK[0] + 0.55, D0 + 1.85, PARK[2] - 4.2], pushK(f, 1450, 0.002, 0.005, 30), { fov: 38, roll: 0.04 });
// 11 the fourteen factors: strollers on the rebuilt bridge, badges pop on each word
const S11a = (f: number) => dolly([1.7, D0 + 1.75, -15.5], [0, D0 + 1.5, -9], pushK(f, 1536, 0.0025), { fov: 40 });
const S11b = (f: number) => dolly([2.3, D0 + 2.2, -16.5], [0, D0 + 2.2, -9], pushK(f, 1620, 0.0015), { fov: 44 });
// 12 "casi la mitad": town aerial, punch on "casi la mitad"
const S12a = (f: number) => zoom([17, 13, -52], [0, 9, 4], 44, pushK(f, 1765, 0.002, 0.006, 35));
// 13 finale: Mary waving on the rebuilt bridge, closer on "Tu trabajo", crane out
const S13a = (f: number) => dolly([1.7, D0 + 1.75, -16], [0, D0 + 1.5, -9.5], pushK(f, 1896, 0.0025), { fov: 40 });
const S13b = (f: number) => dolly([-1.0, D0 + 1.6, -13.8], [0, D0 + 1.55, -10.3], pushK(f, 1972, 0.0015, 0.006, 32), { fov: 38 });
const CRANE: V3[] = [[0, 18, -18], [17, 15, -46], [0, 7, 2]];
const S13c = (f: number): Shot => {
  const a = S13b(2012), s = glide((f - 2012) / 73), r = 1 - s, [C, B, L] = CRANE;
  return { pos: [0, 1, 2].map((i) => r * r * a.pos[i] + 2 * s * r * C[i] + s * s * B[i]) as V3,
    look: [0, 1, 2].map((i) => a.look[i] + (L[i] - a.look[i]) * s) as V3, fov: (a.fov ?? 40) + (44 - (a.fov ?? 40)) * s, roll: 0 };
};

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 60, dur: 34, s: S1b }, { f: 140, dur: 22, s: rolled(S1b, 0.04) }],
  2: [{ f: 196, s: S2a }, { f: 280, dur: 18, s: S2b }, { f: 340, dur: 18, s: S2c }],
  3: [{ f: 415, s: S3a }, { f: 472, cut: true, s: S3b }],
  4: [{ f: 520, s: S4a }, { f: 645, dur: 24, s: S4b }],
  5: [{ f: 741, s: S5a }, { f: 818, dur: 30, s: S5b }],
  6: [{ f: 905, s: S6a }, { f: 982, cut: true, s: S6b }],
  7: [{ f: 1046, s: S7a }, { f: 1110, cut: true, s: S7b }],
  8: [{ f: 1172, s: S8a }],
  9: [{ f: 1228, s: S9a }, { f: 1300, dur: 30, s: S9b }],
  10: [{ f: 1361, s: S10a }, { f: 1450, dur: 28, s: S10b }],
  11: [{ f: 1536, s: S11a }, { f: 1620, dur: 26, s: S11b }],
  12: [{ f: 1765, s: S12a }],
  13: [{ f: 1896, s: S13a }, { f: 1972, dur: 30, s: S13b }, { f: 2012, cut: true, s: S13c }],
};

// impact kicks: the image offset flips sign every frame, decays to 0 in 7 f (t in seconds)
const KICKS: [number, number][] = [[830 / FPS, 0.5], [845 / FPS, 0.5], [1134 / FPS, 1], [1168 / FPS, 1.6], [1208 / FPS, 0.6]];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a; // metres at the look distance for 3 px x a
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};
/** frame at which the current key's move has finished (for picking billboard views per key, not per frame) */
export const keyEnd = (id: number, f: number) => {
  let e = 0;
  for (const k of CAMS[id]) if (f >= k.f) e = k.f + (k.cut ? 0 : k.dur ?? 24);
  return Math.max(f, e);
};

// ---------------- lens: depth of field + foreground framing ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const maryEyes = (id: number) => (f: number): V3 => [0, D0 + 1.55, PF(id, f)];
export const DOF: Dof[] = [
  { f: 0, cInf: 12, focus: maryEyes(1) },
  { f: 60, dur: 34, cInf: 15, focus: maryEyes(1) },
  { f: 200, cInf: 0 }, // town aerial, side view
  { f: 520, cInf: 10, focus: () => [MARY_AT[0], D0 + 1.55, MARY_AT[2]] },
  { f: 645, dur: 24, cInf: 13, focus: () => [MARY_AT[0], D0 + 1.55, MARY_AT[2]] },
  { f: 745, cInf: 0 }, // brain town aerial
  { f: 905, cInf: 10, focus: () => [6.4, D0 + 1.55, -34.25] },
  { f: 982, cInf: 14, focus: () => [MARY_AT[0], D0 + 1.55, MARY_AT[2]] },
  { f: 1050, cInf: 0 }, // town wide + collapse
  { f: 1172, cInf: 8 }, // stuck crowd, focus = look
  { f: 1228, cInf: 0 }, // detour
  { f: 1365, cInf: 7, focus: () => [KID_AT[0], D0 + 1.55, KID_AT[2]] },
  { f: 1540, cInf: 0 }, // factors (busy, sharp)
  { f: 1900, cInf: 10, focus: () => [FINALE_MARY[0], D0 + 1.55, FINALE_MARY[2]] },
  { f: 2012, dur: 30, cInf: 0 },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
export const focusAt = (id: number, f: number): V3 => {
  const d = dofAt(f);
  return d.focus ? d.focus(f) : camAt(id, f).look;
};
export type Fg = { a: number; b: number; kit: string; pos: V3; s?: number; yaw?: number };
export const FOREGROUND: Fg[] = [];
