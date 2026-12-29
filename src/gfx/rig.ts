import { DEG, clamp, lerp, smooth } from '../core/math.ts';

/**
 * Rangka 2D. Sudut anggota badan: 0 = lurus ke bawah, positif = ke arah hadap (kanan).
 * Sudut badan (lean/chest/head): 0 = tegak, positif = condong ke depan.
 */
export interface Pose {
  x: number; y: number;
  lean: number; chest: number; head: number;
  aF: [number, number]; aB: [number, number];
  lF: [number, number]; lB: [number, number];
  tF: number; tB: number;
  wpn: number;
  /** false = telapak tidak ditempelkan ke tanah (gerakan udara) */
  g: boolean;
}

export interface Body {
  spine: number; chest: number; neck: number; head: number;
  upper: number; fore: number; thigh: number; shin: number;
  shoulder: number; hip: number;
  rArm: [number, number, number]; rLeg: [number, number, number];
  foot: number;
}

export interface Pt { x: number; y: number }
export interface Joints {
  hip: Pt; mid: Pt; neck: Pt; head: Pt;
  shF: Pt; elF: Pt; haF: Pt; shB: Pt; elB: Pt; haB: Pt;
  hiF: Pt; knF: Pt; anF: Pt; hiB: Pt; knB: Pt; anB: Pt;
  pose: Pose; body: Body;
  /** titik pada ruang dada (y ke bawah dari leher) dan ruang pinggul */
  C: (x: number, y: number) => Pt; H: (x: number, y: number) => Pt;
}

export const PANJANG_TELAPAK = 21;
/** Titik penopang tumit dan jari pada gambar telapak di raga.ts. */
const TAPAK = [[-8.8, 4.5], [-7.7, 6.7], [-5.4, 7.2], [5, 6], [19.5, 7.2], [21.5, 6.7], [22.2, 5.5]] as const;
function dalamTelapak(panjang: number, toe: number) {
  const s = Math.sin(toe * DEG), c = Math.cos(toe * DEG);
  let bawah = -Infinity;
  for (const [x, y] of TAPAK) bawah = Math.max(bawah, x * s + y * c);
  return bawah * panjang / PANJANG_TELAPAK;
}

const limb = (o: Pt, a: number, l: number): Pt => ({ x: o.x + Math.sin(a * DEG) * l, y: o.y + Math.cos(a * DEG) * l });
const frame = (o: Pt, a: number) => {
  const c = Math.cos(a * DEG), s = Math.sin(a * DEG);
  return (x: number, y: number): Pt => ({ x: o.x + x * c - y * s, y: o.y + x * s + y * c });
};

export function solve(p: Pose, b: Body): Joints {
  const pinggulF = -b.hip * 0.55, pinggulB = b.hip * 0.5;
  const sinLean = Math.sin(p.lean * DEG), cosLean = Math.cos(p.lean * DEG);
  const hipDrop = (x: number, t: [number, number], toe: number) =>
    x * sinLean - 2 * cosLean + Math.cos(t[0] * DEG) * b.thigh + Math.cos(t[1] * DEG) * b.shin + dalamTelapak(b.foot, toe);
  const stand = b.thigh + b.shin + 7;
  const y = p.g ? p.y - Math.max(hipDrop(pinggulF, p.lF, p.tF), hipDrop(pinggulB, p.lB, p.tB)) : p.y - stand;
  const hip = { x: p.x, y };
  const H = frame(hip, p.lean);
  const mid = H(0, -b.spine);
  const neck = frame(mid, p.chest)(0, -b.chest);
  const C = frame(neck, p.chest);
  const head = frame(C(0, -b.neck), p.head + p.chest * 0.35)(b.head * 0.12, -b.head * 0.82);
  const shF = C(-b.shoulder, 7), shB = C(b.shoulder * 0.92, 8);
  const elF = limb(shF, p.aF[0], b.upper), haF = limb(elF, p.aF[1], b.fore);
  const elB = limb(shB, p.aB[0], b.upper), haB = limb(elB, p.aB[1], b.fore);
  const hiF = H(pinggulF, -2), hiB = H(pinggulB, -2);
  const knF = limb(hiF, p.lF[0], b.thigh), anF = limb(knF, p.lF[1], b.shin);
  const knB = limb(hiB, p.lB[0], b.thigh), anB = limb(knB, p.lB[1], b.shin);
  return { hip, mid, neck, head, shF, elF, haF, shB, elB, haB, hiF, knF, anF, hiB, knB, anB, pose: p, body: b, C, H };
}

export type Partial2 = Partial<Pose>;
export interface Key { t: number; p: Partial2; e?: (t: number) => number }
export interface Clip { dur: number; loop?: boolean; keys: Key[] }

const pair = (a: [number, number], b: [number, number], t: number): [number, number] => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
export function blend(a: Pose, b: Pose, t: number): Pose {
  return {
    x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t),
    lean: lerp(a.lean, b.lean, t), chest: lerp(a.chest, b.chest, t), head: lerp(a.head, b.head, t),
    aF: pair(a.aF, b.aF, t), aB: pair(a.aB, b.aB, t), lF: pair(a.lF, b.lF, t), lB: pair(a.lB, b.lB, t),
    tF: lerp(a.tF, b.tF, t), tB: lerp(a.tB, b.tB, t), wpn: lerp(a.wpn, b.wpn, t),
    g: t < 0.5 ? a.g : b.g,
  };
}

const POROS_KEPALA = 0.65;
/** Putar seluruh badan searah jarum jam (derajat) mengelilingi titik `r` satuan di atas tanah; pinggul berjarak `px, py` dari titik itu. */
export function putarBadan(p: Pose, sudut: number, stand: number, r: number, px: number, py: number): Pose {
  const v = frame({ x: 0, y: 0 }, sudut)(px, py), kurang = (a: [number, number]): [number, number] => [a[0] - sudut, a[1] - sudut];
  return { ...p, x: v.x - px, y: stand - r + v.y, lean: p.lean + sudut, chest: p.chest + sudut, head: p.head + sudut * POROS_KEPALA, aF: kurang(p.aF), aB: kurang(p.aB), lF: kurang(p.lF), lB: kurang(p.lB), tF: p.tF + sudut, tB: p.tB + sudut, wpn: p.wpn - sudut, g: false };
}
/** Buang putaran penuh dari sebuah pose supaya peralihan ke pose berikutnya tidak berputar balik. */
export function urai(p: Pose, ke: Pose): Pose {
  const w = (a: number, b: number) => a + 360 * Math.round((b - a) / 360), W = (a: [number, number], b: [number, number]): [number, number] => [w(a[0], b[0]), w(a[1], b[1])], chest = w(p.chest, ke.chest);
  return { ...p, lean: w(p.lean, ke.lean), chest, head: w(p.head + (p.chest - chest) * 0.35, ke.head), aF: W(p.aF, ke.aF), aB: W(p.aB, ke.aB), lF: W(p.lF, ke.lF), lB: W(p.lB, ke.lB), tF: w(p.tF, ke.tF), tB: w(p.tB, ke.tB), wpn: w(p.wpn, ke.wpn) };
}

/** Ambil pose dari klip pada waktu t (detik); tiap kunci menimpa pose dasar. */
export function sample(clip: Clip, t: number, base: Pose): Pose {
  const { keys, dur } = clip;
  let u = clip.loop ? ((t % dur) + dur) % dur : clamp(t, 0, dur);
  u /= dur;
  const full = (k: Key): Pose => ({ ...base, ...k.p });
  let i = 0;
  while (i < keys.length - 1 && keys[i + 1]!.t <= u) i++;
  const a = keys[i]!;
  const next = keys[i + 1] ?? (clip.loop ? { ...keys[0]!, t: 1 + keys[0]!.t } : undefined);
  if (!next) return full(a);
  const k = clamp((u - a.t) / (next.t - a.t || 1), 0, 1);
  return blend(full(a), full(next), (next.e ?? smooth)(k));
}

/** Rantai verlet untuk rambut dan selendang, dihitung di ruang dunia. */
export class Chain {
  pts: { x: number; y: number; px: number; py: number }[] = [];
  readonly n: number; readonly seg: number; readonly grav: number; readonly drag: number;
  constructor(n: number, seg: number, grav = 900, drag = 0.94) {
    this.n = n; this.seg = seg; this.grav = grav; this.drag = drag;
  }
  update(ax: number, ay: number, dt: number, windX: number, rest: Pt, t: number) {
    if (!this.pts.length || Math.abs(this.pts[0]!.x - ax) > 260 || Math.abs(this.pts[0]!.y - ay) > 260) {
      this.pts = Array.from({ length: this.n }, (_, i) => {
        const x = ax + rest.x * this.seg * i, y = ay + rest.y * this.seg * i;
        return { x, y, px: x, py: y };
      });
    }
    const d2 = dt * dt;
    this.pts.forEach((p, i) => {
      if (!i) return;
      const vx = (p.x - p.px) * this.drag, vy = (p.y - p.py) * this.drag;
      p.px = p.x; p.py = p.y;
      const flutter = Math.sin(t * 7 + i * 0.9) * 180 * (i / this.n);
      p.x += vx + (windX + flutter) * d2;
      p.y += vy + (this.grav + flutter * 0.6) * d2;
    });
    const f = this.pts[0]!;
    f.x = f.px = ax; f.y = f.py = ay;
    // ruas kedua ditahan searah pose supaya rambut tidak menembus muka
    const s = this.pts[1]!;
    s.x = lerp(s.x, ax + rest.x * this.seg, 0.35); s.y = lerp(s.y, ay + rest.y * this.seg, 0.35);
    for (let k = 0; k < 3; k++)
      for (let i = 1; i < this.n; i++) {
        const a = this.pts[i - 1]!, b = this.pts[i]!;
        const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, m = (l - this.seg) / l;
        if (i === 1) { b.x -= dx * m; b.y -= dy * m; }
        else { a.x += dx * m * 0.5; a.y += dy * m * 0.5; b.x -= dx * m * 0.5; b.y -= dy * m * 0.5; }
      }
  }
}
