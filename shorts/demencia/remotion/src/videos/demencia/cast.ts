// Our cast as lit flat sprites in the 3D world. Each frame every character asks for a drawing (a key + a draw call);
// the pool keeps one canvas per distinct drawing, so soldiers marching in step share canvases (7 head shapes x 4
// outfits). Characters are yaw-only billboards shaded by cardShade() (scene tint, bright floor, side gradient toward
// the sun, painted crescent in the drawing); standing ones get a soft multiply contact blob. Effects are unlit cards.
// Cards, effects and blobs live on the NOINK layer so the world ink pass never outlines their quads.
import * as THREE from "three";
import {
  Pen, bodyFront, bodySide, townsfolk, KID, fxBurst, fxSplash, fxCreak, fxShadow, fxContact,
  nun, MARY, YOUNG_MARY, SCIENTIST, fxCheck, fxPlaque, fxTangle, fxBulb, fxRisk,
  Outfit, Expr, FrontOpts, SideOpts,
} from "./toon";
import {
  FPS, D0, SHOTS, SNAP, DROP1, V3, procFront, MARY_AT, SCI_AT, YOUNG_AT, KID_AT, FINALE_MARY,
  clamp01, BridgeState,
} from "./story";
import { LIGHTS } from "./lights";
import { NOINK } from "./ink";
import { cardShade, blobMaterial, CARD_K } from "./cardshade";

// ---------------- canvas pool ----------------
type Entry = { cv: HTMLCanvasElement; tex: THREE.CanvasTexture; w: number; h: number };
export type Req = { key: string; w: number; h: number; k: number; draw: (p: Pen) => void; tex?: THREE.CanvasTexture };
const makeEntry = (w: number, h: number): Entry => {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return { cv, tex, w, h };
};
export class Pool {
  private live = new Map<string, Entry>();
  private free: Entry[] = [];
  private reqs: Req[] = [];
  req(key: string, w: number, h: number, k: number, draw: (p: Pen) => void) {
    const r: Req = { key: `${w}x${h}|${key}`, w, h, k, draw };
    this.reqs.push(r);
    return r;
  }
  flush() {
    const want = new Map<string, Req[]>();
    for (const r of this.reqs) { const l = want.get(r.key); if (l) l.push(r); else want.set(r.key, [r]); }
    for (const [key, e] of this.live) if (!want.has(key)) { this.live.delete(key); this.free.push(e); }
    for (const [key, rs] of want) {
      let e = this.live.get(key);
      if (!e) {
        const r = rs[0], i = this.free.findIndex((x) => x.w === r.w && x.h === r.h);
        e = i >= 0 ? this.free.splice(i, 1)[0] : makeEntry(r.w, r.h);
        const g = e.cv.getContext("2d")!;
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, e.w, e.h); g.setTransform(r.k, 0, 0, r.k, 0, 0);
        r.draw(new Pen(g));
        e.tex.needsUpdate = true;
        this.live.set(key, e);
      }
      for (const r of rs) r.tex = e.tex;
    }
    this.reqs = [];
  }
}

// ---------------- sprite meshes ----------------
const blank = (() => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); })();
export const SU = 0.00216; // metres per design unit: 1000 units = 2.16 m
export const SU_SWING = 2.3 / 1830; // swing canvas: rope of 1830 units = 2.3 m
const BODY = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const CARD = new THREE.PlaneGeometry(1, 1);
/** world roots that hold actors (to find the scene's sun when world.ts does not pass it) */
const ROOTS = new Set<THREE.Object3D>();

/** lit flat character: cardShade() material, receives shadows (dims to the bright floor only), casts its silhouette
 *  when world.ts says so (golden). Drawn after the contact blobs (renderOrder 1). */
export class Actor {
  mesh: THREE.Mesh; mat: THREE.MeshLambertMaterial; dmat: THREE.MeshDepthMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D, geo: THREE.BufferGeometry = BODY) {
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.customDepthMaterial = this.dmat;
    // rim width is in output pixels: tell the card shader the render height (1920 = 1080 x 1920 frame)
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.mesh.castShadow = false; this.mesh.receiveShadow = true; this.mesh.visible = false;
    this.mesh.rotation.order = "YXZ"; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
    ROOTS.add(parent);
  }
  bind() { const t = this.r?.tex; if (t) { this.mat.map = t; this.dmat.map = t; } }
}
/** unlit effect card: hard cut-out (ink drawings), soft see-through (dust, mist) or a multiply ground blob */
export class Fx {
  mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; soft: THREE.MeshBasicMaterial; blob: THREE.MeshBasicMaterial; r: Req | null = null;
  constructor(parent: THREE.Object3D) {
    this.mat = new THREE.MeshBasicMaterial({ map: blank, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mat.alphaToCoverage = false; // A2C + MSAA left 1 px sky-depth seams on blurred far cards (POST)
    this.soft = new THREE.MeshBasicMaterial({ map: blank, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    this.blob = blobMaterial(blank);
    this.mesh = new THREE.Mesh(CARD, this.mat);
    this.mesh.visible = false; this.mesh.layers.set(NOINK);
    parent.add(this.mesh);
  }
  use(soft: boolean) { this.mesh.material = soft ? this.soft : this.mat; }
  bind() {
    const t = this.r?.tex;
    if (!t) return;
    if (this.r!.key.includes("|blob|")) {
      // no mipmaps: at grazing views the mip chain averages the blob with its white surround and it fades out
      if (t.generateMipmaps) { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
      this.blob.map = t; this.mesh.material = this.blob; this.mesh.renderOrder = 0.5;
    }
    else { this.mat.map = t; this.soft.map = t; this.mesh.renderOrder = 0; }
  }
}

// ---------------- placements ----------------
export type Place = {
  key: string; draw: (p: Pen) => void; x: number; y: number; z: number;
  scale?: number; mirror?: boolean; yaw?: number; geo?: "body" | "swing"; roll?: number; size?: [number, number, number];
};
export type FxPlace = { key: string; cw: number; ch: number; draw: (p: Pen) => void; x: number; y: number; z: number; w: number; h: number; flat?: boolean; rot?: number; soft?: boolean };
/** sun = world direction TOWARD the sun (optional: when absent the scene's shadow-casting light is used) */
export type CamInfo = { pos: THREE.Vector3; right: THREE.Vector3; sun?: THREE.Vector3 };

const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const q = (v: number, n = 120) => Math.round(v * n) / n;
const NUNS = [0, 1, 2, 3].map((v) => nun(v));
const FOLK = [0, 1, 2, 3, 4, 5].map((v) => townsfolk(v));
const vOf = (i: number) => (i * 7 + (i >> 2)) % 4;
/** head-shape seed: 7 shapes, so marching soldiers in step still share canvases */
const seedOf = (i: number) => ((i * 5 + 3) % 7) + 1;
/** drawing resolution by distance: [canvas w, h, scale from the 600 x 1000 design]; sized for the 1440 x 2560 final */
const tier = (d: number): [number, number, number] =>
  d < 3.2 ? [1800, 3000, 3.0] : d < 6.5 ? [1080, 1800, 1.8] : d < 16 ? [480, 800, 0.8] : [240, 400, 0.4];

// ---------------- light ----------------
const SUN = new THREE.Vector3(0.5, 0.75, -0.4).normalize();
const tmp = new THREE.Vector3();
let LNAME: "day" | "golden" = "day";
const sunOf = (root: THREE.Object3D) => {
  let s: THREE.DirectionalLight | null = null;
  root.traverse((o) => { if (!s && o instanceof THREE.DirectionalLight && o.castShadow) s = o; });
  return s as THREE.DirectionalLight | null;
};
/** the sun of the world that is calling: the attached root whose sun target sits on this camera's view axis */
const findSun = (cam: CamInfo, out: THREE.Vector3) => {
  if (cam.sun) return out.copy(cam.sun).normalize();
  let best: THREE.DirectionalLight | null = null, err = Infinity;
  for (const r of ROOTS) {
    if (!r.parent) continue;
    const s = sunOf(r);
    if (!s) continue;
    const d = tmp.copy(s.target.position).sub(cam.pos), e = Math.abs(d.dot(cam.right)) / (d.length() || 1);
    if (e < err) { err = e; best = s; }
  }
  return best ? out.copy(best.position).sub(best.target.position).normalize() : out;
};
/** canvas angle the sun comes FROM on an upright card facing the camera, in 45-degree steps (small texture cache) */
const light2D = (cam: CamInfo, mirror: boolean) => {
  const sx = SUN.dot(cam.right) * (mirror ? -1 : 1), sy = -SUN.y;
  return Math.round(Math.atan2(sy, sx) / (Math.PI / 4)) * (Math.PI / 4);
};

/** front / side view and mirroring for someone at (x, z) walking along (dx, dz); fs = foreshortening of the walk */
const viewOf = (cam: CamInfo, x: number, z: number, dx: number, dz: number) => {
  const tx = cam.pos.x - x, tz = cam.pos.z - z, tl = Math.hypot(tx, tz) || 1;
  const c = (tx * dx + tz * dz) / tl;
  return { side: c < 0.57, mirror: dx * cam.right.x + dz * cam.right.z < 0, fs: Math.round(Math.sqrt(Math.max(0, 1 - c * c)) * 20) / 20 };
};

// ---------------- life: blinks and reaction timing ----------------
/** reference expression and action changes land 0-3 f before the word onset */
const LEAD = 2 / FPS;
/** eyelid 0 open .. 1 shut. Reference: gaps 0.5-2.3 s, 4-frame blink half / shut / shut / half, plus a blink across
 *  every expression swap (the shut frames hide the swap) */
const LID = [0.5, 1, 1, 0.5];
const SWAPS: Record<number, number[]> = { 3: [472 / 30], 4: [569 / 30, 694 / 30], 6: [912 / 30, 1002 / 30], 10: [1464 / 30] };
const lidAt = (t: number, i: number, swaps: number[] = []) => {
  const f = Math.round(t * FPS);
  for (const ts of swaps) { const k = f - Math.round((ts - LEAD) * FPS) + 1; if (k >= 0 && k < 4) return LID[k]; }
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) {
    const k = f - s;
    if (k >= 0 && k < 4) return LID[k];
    s += Math.round(15 + 54 * hh(i * 31 + n, 13)); // next blink 0.5-2.3 s later
  }
  return 0;
};
const fkey = (o: object) => JSON.stringify(o, (_k, v) => (typeof v === "number" ? q(v) : v));

type Who = { i: number; o: Outfit; okey: string };
/** one character drawing in the 600 x 1000 design space, sized by distance, lit from the scene's sun */
const person = (cam: CamInfo, who: Who, x: number, y: number, z: number, view: { side: boolean; mirror: boolean }, fo: FrontOpts, so: SideOpts, scale = 1): Place & { tierKey: string } => {
  const d = cam.pos.distanceTo(tmp.set(x, y + 1.2, z)) / scale;
  const [w, h, k] = tier(d);
  const mirror = view.side && view.mirror, light = light2D(cam, mirror), seed = seedOf(who.i);
  const f2: FrontOpts = { ...fo, light, seed }, s2: SideOpts = { ...so, light, seed };
  const key = view.side ? `S|${who.okey}|${fkey(s2)}` : `F|${who.okey}|${fkey(f2)}`;
  return {
    key, x, y, z, scale, mirror, tierKey: `${w}`,
    draw: (p) => (view.side ? bodySide(p, who.o, s2) : bodyFront(p, who.o, f2)),
    size: [w, h, k],
  };
};

/** ground shadow under a standing / sitting card (review rounds 2-4), multiply, blue-violet: a TIGHT contact pool right under
 *  the feet (~.5 on screen at the core) so nobody floats, plus by day (cards cast no real shadow) a lighter soft tail
 *  stretched AWAY from the sun, length ~1.6 m / tan(sun elevation), capped. Golden: world.ts casts real card shadows. */
const CONTACT: Record<"day" | "golden", [number, number, number]> = { day: [0.2, 0.21, 0.33], golden: [0.24, 0.2, 0.33] };
const TAIL: [number, number, number] = [0.42, 0.44, 0.62];
const toSrgb = (v: number) => { const c = clamp01(v); return c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055; };
const hexOf = (c: [number, number, number], k: number) => "#" + c.map((v) => Math.round(255 * toSrgb(1 - (1 - v) * k)).toString(16).padStart(2, "0")).join("");
const blob = (out: Stage, x: number, y: number, z: number, sc = 1, k = 1) => {
  const hl = Math.hypot(SUN.x, SUN.z) || 1, ox = -SUN.x / hl, oz = -SUN.z / hl, rot = Math.atan2(-ox, -oz);
  if (LNAME === "day") {
    const el = Math.asin(Math.min(0.99, Math.max(0.1, SUN.y)));
    const len = Math.min(2.4, Math.max(0.5, 1.6 / Math.tan(el))) * sc, h = len + 0.55 * sc, c = 0.3 * h; // feet at v = .2 of the card
    const tc = hexOf(TAIL, k);
    out.fx.push({ key: `blob|shadow|${tc}`, cw: 128, ch: 256, draw: (p) => fxShadow(p, tc), x: x + ox * c, y: y + 0.018, z: z + oz * c,
      w: 0.72 * sc, h, flat: true, rot });
  }
  const cc = hexOf(CONTACT[LNAME], k);
  out.fx.push({ key: `blob|contact|${cc}`, cw: 128, ch: 128, draw: (p) => fxContact(p, cc), x: x + ox * 0.03 * sc, y: y + 0.022, z: z + oz * 0.03 * sc,
    w: 0.52 * sc, h: 0.4 * sc, flat: true, rot });
};

// ---------------- crowd by shot ----------------
export type Stage = { places: Place[]; fx: FxPlace[] };
const L = LEAD, F = (fr: number) => fr / FPS - L;
const pop = (t: number, f0: number, hold = 99) => { const u = (t - f0 / FPS) * FPS; return u < 0 || u > hold ? 0 : Math.min(1, u / 6); };

/** the procession of sisters across the bridge (shots 1-3); Sister Mary walks front row centre */
const procession = (id: number, t: number, cam: CamInfo, out: Stage) => {
  const tau = SHOTS[id - 1].tau(t), F0 = procFront(tau), ph = ((tau * 0.75) % 1 + 1) % 1;
  const X = [-1.3, 0, 1.3];
  for (let i = 0; i < 36; i++) {
    const row = Math.floor(i / 3), x = X[i % 3] + (hh(i) - 0.5) * 0.1, z = F0 + row * 1.45 + (hh(i, 2) - 0.5) * 0.12;
    const mary = i === 1, o = mary ? MARY : NUNS[vOf(i)];
    let expr: Expr = mary ? "smile" : (["smile_closed", "neutral", "smile", "neutral"] as Expr[])[i % 4];
    if (id === 1 && mary && t > F(119)) expr = "smile_closed";
    if (id === 3 && t > F(472)) expr = mary ? "smile" : (["shock", "nervous", "shock", "nervous"] as Expr[])[i % 4];
    const view = viewOf(cam, x, z, 0, -1), blink = lidAt(t, i, SWAPS[id]);
    const fo: FrontOpts = { phase: ph, expr, mode: "stroll", blink, look: 0 };
    const so: SideOpts = { phase: ph, expr, mode: "march", blink, stomp: 0.5, stride: 0.6 * view.fs };
    out.places.push(person(cam, { i, o, okey: mary ? "mary" : `n${vOf(i)}` }, x, D0, z, view, fo, so));
    blob(out, x, D0, z);
  }
};

/** Sister Mary passing the yearly tests (shot 4) and the deadpan (shot 6) */
const CHECKS = [569, 590, 615, 657];
const lab = (id: number, t: number, cam: CamInfo, out: Stage) => {
  let mexp: Expr = "smile", sexp: Expr = "stern", sprop: FrontOpts["prop"] = "clipboard";
  if (id === 4) {
    if (t > F(569)) mexp = "smile_closed";
    if (t > F(657)) mexp = "grin";
    sexp = t > F(590) ? "shock" : "stern";
    if (t > F(694)) sexp = "nervous";
  } else {
    mexp = t < F(1002) ? "neutral" : "smile_closed";
    sexp = t < F(1002) ? "shock" : "dazed";
  }
  const st = (o: typeof MARY, at: V3, i: number, expr: Expr, extra: Partial<FrontOpts> = {}, okey = "") => {
    out.places.push(person(cam, { i, o, okey }, at[0], at[1], at[2], { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i, SWAPS[id]), ...extra }, {}));
    blob(out, at[0], at[1], at[2]);
  };
  st(MARY, MARY_AT, 1, mexp, { facing: -1 }, "mary");
  st(SCIENTIST, SCI_AT, 90, sexp, { prop: sprop, facing: 1 }, "sci");
  if (id === 4) st(YOUNG_MARY, YOUNG_AT, 91, t > F(694) ? "nervous" : "smile", { facing: -1 }, "young");
  if (id === 4) CHECKS.forEach((f0, k) => {
    const u = pop(t, f0, 18);
    if (u <= 0) return;
    out.fx.push({ key: `check${q(u, 12)}`, cw: 300, ch: 300, draw: (p) => fxCheck(p, q(u, 12)), x: MARY_AT[0] - 0.55 + 0.32 * k, y: D0 + 2.45 + 0.08 * k, z: MARY_AT[2] - 0.2, w: 0.5, h: 0.5 });
  });
};

/** the brain town: plaques and tangles pop over the whole town on "Placas. Ovillos. Por todas partes." */
const BRAIN = Array.from({ length: 30 }, (_, i) => {
  const z = -30 + hh(i, 32) * 62, x = (hh(i, 31) - 0.5) * (14 + 0.35 * (z + 30));
  const f0 = i < 6 ? 830 + i * 3 : i < 12 ? 845 + (i - 6) * 3 : 862 + (i - 12) * 1.5;
  return { x, z, y: D0 + 2.5 + hh(i, 34) * 4, s: 4.5 + hh(i, 35) * 3 + 0.06 * (z + 30), f0, kind: i < 6 ? 0 : i < 12 ? 1 : i % 2 };
});
const brain = (t: number, out: Stage) => BRAIN.forEach((b, i) => {
  const u = pop(t, b.f0);
  if (u <= 0) return;
  const s = b.s * (u < 1 ? 1.15 * u : 1);
  out.fx.push({ key: `${b.kind ? "tangle" : "plaque"}${i % 4}`, cw: 300, ch: 300, draw: (p) => (b.kind ? fxTangle(p, i % 4) : fxPlaque(p, i % 4)), x: b.x, y: b.y, z: b.z, w: s, h: s, rot: hh(i, 36) - 0.5 });
});

/** one road: townsfolk stuck at the broken bridgehead (shot 8) */
const stuck = (t: number, cam: CamInfo, out: Stage) => {
  for (let i = 0; i < 13; i++) {
    const x = -3.4 + (i % 5) * 1.6 + (hh(i, 41) - 0.5) * 0.5, z = -31.6 - Math.floor(i / 5) * 1.5 - hh(i, 42) * 0.6;
    const kid = i % 6 === 4, o = kid ? KID : FOLK[i % 6];
    const expr: Expr = t > F(1208) ? (i % 2 ? "shock" : "nervous") : (["nervous", "shock", "stern", "nervous"] as Expr[])[i % 4];
    out.places.push(person(cam, { i: i + 200, o, okey: kid ? "kid" : `f${i % 6}` }, x, D0, z, { side: false, mirror: false }, { mode: "stand", expr, blink: lidAt(t, i + 40), look: i % 3 - 1 }, {}, kid ? 0.72 : 1));
    blob(out, x, D0, z, kid ? 0.72 : 1);
  }
};

/** a hundred roads: the crowd strolls round along the quay (shot 9) */
const detour = (t: number, cam: CamInfo, out: Stage) => {
  const t0 = 1228 / FPS;
  for (let i = 0; i < 16; i++) {
    const sp = 1.0 + hh(i, 51) * 0.3, x = 4 + i * 1.7 + hh(i, 52) * 0.8 - sp * (t - t0), z = -33.4 + (hh(i, 53) - 0.5) * 1.2;
    const kid = i % 6 === 4, o = kid ? KID : FOLK[i % 6];
    const expr: Expr = (["smile", "grin", "smile_closed", "laugh"] as Expr[])[i % 4];
    const phase = q(((t - t0) * sp / 1.4 + hh(i, 54)) % 1, 120);
    if (x < 0.5) continue;
    const view = viewOf(cam, x, z, -1, 0);
    out.places.push(person(cam, { i: i + 300, o, okey: kid ? "kid" : `f${i % 6}` }, x, D0, z, view,
      { mode: "stroll", phase, expr, blink: lidAt(t, i + 60) }, { mode: "march", phase, expr, stomp: 0.5, stride: 0.875 * view.fs }, kid ? 0.72 : 1));
    blob(out, x, D0, z, kid ? 0.72 : 1);
  }
};

/** young Mary writing her essay, idea bulbs rising (shot 10) */
const BULBS = [1417, 1435, 1452, 1481, 1506];
const young = (t: number, cam: CamInfo, out: Stage) => {
  const expr: Expr = t > F(1464) ? "grin" : "smile";
  out.places.push(person(cam, { i: 92, o: YOUNG_MARY, okey: "young" }, KID_AT[0], D0, KID_AT[2], { side: false, mirror: false },
    { mode: "stand", expr, prop: "paper", blink: lidAt(t, 92, SWAPS[10]), look: -1 }, {}));
  blob(out, KID_AT[0], D0, KID_AT[2]);
  BULBS.forEach((f0, k) => {
    const u = pop(t, f0), age = t - f0 / FPS;
    if (u <= 0) return;
    const s = 0.42 * (u < 1 ? 1.2 * u : 1), side = k % 2 ? 1 : -1;
    out.fx.push({ key: "bulb", cw: 300, ch: 300, draw: fxBulb, x: KID_AT[0] + side * (0.3 + 0.1 * k), y: D0 + 2.05 + 0.18 * age + 0.1 * (k % 3), z: KID_AT[2] - 0.1, w: s, h: s, rot: 0.15 * Math.sin(age * 3 + k) });
  });
};

/** strollers on the rebuilt bridge (shots 11-13): townsfolk and sisters, out of step, in no hurry */
const strollers = (t: number, cam: CamInfo, out: Stage, n = 22, zMin = -4) => {
  const t0 = 1540 / FPS;
  for (let i = 0; i < n; i++) {
    const sp = 0.5 + hh(i) * 0.45, z = zMin + (i / n) * 28 + hh(i, 2) * 1.5 - sp * (t - t0), x = (hh(i, 3) - 0.5) * 4.0;
    const isNun = i % 3 === 1, o = isNun ? NUNS[vOf(i)] : FOLK[i % 6];
    const expr: Expr = (["smile", "smile_closed", "grin", "smile"] as Expr[])[i % 4];
    const phase = q(((t - t0) * sp / 1.4 + hh(i, 5)) % 1, 120);
    const look = Math.max(-1, Math.min(1, Math.round(Math.sin(t * 0.8 + i * 1.7) * 1.2)));
    const view = viewOf(cam, x, z, 0, -1);
    out.places.push(person(cam, { i: i + 400, o, okey: isNun ? `n${vOf(i)}` : `f${i % 6}` }, x, D0, z, view,
      { mode: "stroll", phase, expr, look, blink: lidAt(t, i) }, { mode: "march", phase, expr, stomp: 0.55, stride: 0.875 * view.fs }));
    blob(out, x, D0, z);
  }
};
/** risk-factor badges on "Oído, colesterol, presión, tabaco, sedentarismo, soledad" */
const RISK = [1638, 1655, 1678, 1695, 1713, 1740];
const factors = (t: number, out: Stage) => RISK.forEach((f0, k) => {
  const u = pop(t, f0, 999), age = t - f0 / FPS;
  if (u <= 0) return;
  const col = k % 3, row = Math.floor(k / 3), s = 0.78;
  out.fx.push({ key: `risk${k}|${q(u, 12)}`, cw: 300, ch: 300, draw: (p) => fxRisk(p, k, q(u, 12)), x: -1.15 + col * 1.15 + (row ? 0.55 : 0), y: D0 + 3.05 - row * 0.85 + 0.04 * Math.sin(age * 2.5 + k), z: -8.2 - row * 0.2, w: s, h: s });
});

/** the extras hold still and only cheer on cue: "casi la mitad", "construyendo caminos" */
const CHEER: [number, number][] = [[1787 / FPS - LEAD, 1870 / FPS], [2025 / FPS - LEAD, 2090 / FPS]];
const townsfolkAt = (cam: CamInfo, t: number, out: Stage) => {
  const spots: [number, number][] = [];
  for (let i = 0; i < 26; i++) {
    const bank = i < 13 ? -1 : 1, k = i % 13, sx = k % 2 ? 1 : -1;
    spots.push([sx * (5.2 + (k >> 1) * 1.7 + hh(i) * 0.6), bank * (31.6 + hh(i, 2) * 3.2)]);
  }
  const on = CHEER.some(([a, b]) => t >= a && t < b);
  spots.forEach(([x, z], i) => {
    const kid = i % 5 === 2, o = kid ? KID : i % 4 === 3 ? NUNS[i % 4] : FOLK[i % 6], hop = kid && on ? Math.max(0, Math.sin(t * 7 + i)) * 0.18 : 0;
    const who: Who = { i: i + 200, o, okey: kid ? "kid" : i % 4 === 3 ? `n${i % 4}` : `f${i % 6}` };
    const expr: Expr = (["smile", "grin", "laugh", "smile_closed"] as Expr[])[i % 4];
    const fo: FrontOpts = { mode: "stand", expr, wave: i % 3 === 2 || !on ? undefined : q(Math.sin(t * 9 + i * 1.3), 30), blink: lidAt(t, i + 40) };
    out.places.push(person(cam, who, x, D0 + hop, z, { side: false, mirror: false }, fo, {}, kid ? 0.72 : 1));
    blob(out, x, D0, z, kid ? 0.72 : 1, hop > 0 ? 0.6 : 1);
  });
};

/** finale: Mary waves from the rebuilt bridge, sisters behind her */
const finale = (t: number, cam: CamInfo, out: Stage) => {
  const wave = t > F(1980) ? q(Math.sin(t * 8), 30) : undefined;
  out.places.push(person(cam, { i: 1, o: MARY, okey: "mary" }, FINALE_MARY[0], D0, FINALE_MARY[2], { side: false, mirror: false },
    { mode: "stand", expr: t > F(2029) ? "laugh" : "smile_closed", wave, blink: lidAt(t, 1) }, {}));
  blob(out, FINALE_MARY[0], D0, FINALE_MARY[2]);
  [[-1.3, -9.2], [1.3, -9.0], [-0.6, -7.6], [0.7, -7.4], [-1.8, -7.2], [1.9, -7.7]].forEach(([x, z], k) => {
    const expr: Expr = t > F(2029) ? (k % 2 ? "laugh" : "grin") : "smile";
    out.places.push(person(cam, { i: 500 + k, o: NUNS[k % 4], okey: `n${k % 4}` }, x, D0, z, { side: false, mirror: false },
      { mode: "stand", expr, wave: t > F(2029) && k % 2 ? q(Math.sin(t * 9 + k), 30) : undefined, blink: lidAt(t, 500 + k) }, {}));
    blob(out, x, D0, z);
  });
};

/** everything with a face in shot `id` at time t */
export const stage = (id: number, t: number, _b: BridgeState, cam: CamInfo): Stage => {
  const out: Stage = { places: [], fx: [] };
  const s = SHOTS[id - 1];
  LNAME = s.light;
  findSun(cam, SUN);
  if (s.crowd === "procession") procession(id, t, cam, out);
  if (s.towns) townsfolkAt(cam, t, out);
  if (s.crowd === "lab" || s.crowd === "deadpan") lab(id, t, cam, out);
  if (s.crowd === "brain") brain(t, out);
  if (s.crowd === "stuck") stuck(t, cam, out);
  if (s.crowd === "detour") detour(t, cam, out);
  if (s.crowd === "young") young(t, cam, out);
  if (s.crowd === "factors") { strollers(t, cam, out); factors(t, out); }
  if (s.crowd === "cheer") strollers(t, cam, out);
  if (s.crowd === "finale") { strollers(t, cam, out, 14, 2); finale(t, cam, out); }
  return out;
};

export const SIGN_AT: V3 = [2.25, D0, -30.9];

// ---------------- one-off effects ----------------
export const snapFx = (tau: number, at: V3, out: Stage) => {
  if (tau >= SNAP && tau < SNAP + 0.45) {
    const u = (tau - SNAP) / 0.45;
    out.fx.push({ key: `bigburst${q(u, 30)}`, cw: 500, ch: 500, draw: (p) => fxBurst(p, q(u, 30)), x: at[0], y: at[1] + 0.12, z: at[2] - 0.15, w: 1.5, h: 1.5 });
  }
};
export const splashFx = (tau: number, out: Stage) => {
  const u = (tau - DROP1) / 1.1;
  if (u < 0 || u >= 1) return;
  for (const [x, z, s] of [[-2.9, -24, 1], [2.9, -21, 0.9], [-2.9, -15, 0.85], [2.9, -9, 0.8], [0, -27.5, 1.2], [-2.9, -5, 0.6]] as const)
    out.fx.push({ key: `splash${q(u, 30)}`, cw: 800, ch: 800, draw: (p) => fxSplash(p, q(u, 30)), x, y: 2.6 * s, z, w: 7 * s, h: 7 * s }); // base of the drawing on the water line
};
export const creakFx = (t: number, pts: V3[], out: Stage, size = 0.8) =>
  pts.forEach(([x, y, z], i) => {
    const u = q((t * 1.3 + i * 0.37) % 1, 30);
    out.fx.push({ key: `creak${u}`, cw: 300, ch: 300, draw: (p) => fxCreak(p, u), x, y, z, w: size, h: size, rot: i * 0.6 - 0.6 });
  });
export { FPS };
