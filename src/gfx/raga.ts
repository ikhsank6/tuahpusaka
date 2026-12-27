/** Bagian badan yang dipakai bersama: bentuk rangka, kulit, kain, dan perhiasan sederhana. */
import { lerp } from '../core/math.ts';
import type { HeadOpts, Mood } from './heads.ts';
import { INK, cel, isOverride, line, mat, ribbon, smoothPath, type Mat } from './ink.ts';
import { drawKujang, drawPerisai, type PusakaId } from './keris.ts';
import type { Body, Joints, Pose, Pt } from './rig.ts';

export type C2 = CanvasRenderingContext2D;
export interface Look { keris: PusakaId; mood: Mood; power: number; seam: number; mounted?: boolean; /** perisai Gajah Mada belum pulih */ redup?: boolean; /** tangan kosong */ kosong?: boolean; /** memanggul busur alih-alih senjatanya */ busur?: boolean }

export interface CharDef {
  body: Body; scale: number; /** pembawaan badan yang menimpa semua gerak */ sikap?: (p: Pose) => Pose;
  chains: { n: number; seg: number; grav: number; drag: number; at: (j: Joints) => Pt; rest: Pt }[];
  draw: (ctx: C2, j: Joints, ch: Pt[][], t: number, look: Look, head: (fn: (c: C2, o: HeadOpts) => void) => void) => void;
  portrait: (ctx: C2, o: HeadOpts, t: number, look: Look) => void;
}

export const human: Body = { spine: 27, chest: 36, neck: 8, head: 25, upper: 34, fore: 33, thigh: 47, shin: 48, shoulder: 14, hip: 13, rArm: [6.6, 5.2, 4], rLeg: [11.5, 7.4, 5], foot: 20 };
export const male: Body = { ...human, spine: 28, chest: 40, head: 24, upper: 36, fore: 34, thigh: 49, shin: 49, shoulder: 20, hip: 14, rArm: [9, 6.8, 5], rLeg: [13, 8.6, 5.6], foot: 22 };
export const brute: Body = { ...human, spine: 34, chest: 50, neck: 2, head: 30, upper: 46, fore: 46, thigh: 44, shin: 42, shoulder: 34, hip: 20, rArm: [15, 12, 10], rLeg: [19, 13, 9], foot: 30 };

export const GOLD = mat('#ffd873', '#a8691f');
export const at = (p: Pt, x: number, y: number): Pt => ({ x: p.x + x, y: p.y + y });
export const mid = (a: Pt, b: Pt, t = 0.5): Pt => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });

/** Goresan tipis di dalam bentuk: sela jari, lipatan, mata kaki. */
function gores(ctx: C2, d: string, lw: number) {
  if (isOverride()) return; ctx.save(); ctx.strokeStyle = INK; ctx.globalAlpha *= 0.58; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(new Path2D(d)); ctx.restore();
}
/** Telapak kaki dari samping: tumit, lengkung, bola kaki, dan jari. `alas` berarti terbungkus kasut, tanpa jari. */
export function foot(ctx: C2, a: Pt, toe: number, len: number, m: Mat, alas = false) {
  ctx.save(); ctx.translate(a.x, a.y); ctx.rotate(toe * Math.PI / 180); const L = len, k = L / 21;
  ctx.save(); ctx.scale(k, k); const u = 21;
  if (alas) cel(ctx, new Path2D(`M-6,-6 C-7,-2 -9,1 -8.6,5 C-8.4,7.4 -6,7.4 -4,7.4 L${u - 2},7.4 C${u + 3},7.4 ${u + 2.4},3 ${u - 3},1 C${u - 9},-1 8,-3 6,-7Z`), m, 2 / k, -2, -2);
  else {
    // jari jauh sampai dekat, lalu punggung kaki menutup pangkalnya
    cel(ctx, new Path2D(`M-5,-7 C-5.6,-2.6 -9.4,0 -9,4 C-8.7,7.4 -5.4,7.5 -2.4,7.2 C2.4,6.6 5,5.4 9,6 C${u - 9},6.5 ${u - 8},7.5 ${u - 4},7.5 L${u - 1},7.5 C${u + 2.8},7.5 ${u + 3},3.6 ${u - 0.4},3.1 C${u - 1},1.7 ${u - 2.6},1.5 ${u - 3.8},1.9 C${u - 4.8},0.5 ${u - 6.4},0.3 ${u - 7.6},0.7 C10,-1 6.8,-3.6 5.6,-7Z`), m, 2 / k, -1.8, -2);
    gores(ctx, `M${u - 0.6},3.3 Q${u - 2.6},3.9 ${u - 3.2},5.4 M${u - 3.8},2.1 Q${u - 5.6},2.7 ${u - 6.2},4.3 M${u - 7.6},0.9 Q${u - 8.8},1.6 ${u - 9.2},2.9`, 1.1);
    gores(ctx, 'M-2.2,-1.4 Q-0.4,-3 1.2,-1.2 M-6.4,3.6 Q-5.6,5 -4,5.4', 1);
  }
  ctx.restore(); ctx.restore();
}
export function band(ctx: C2, a: Pt, b: Pt, u: number, r: number, h: number, m: Mat) {
  const p = mid(a, b, u), th = Math.atan2(b.y - a.y, b.x - a.x);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(th);
  cel(ctx, new Path2D(`M${-h},${-r} Q0,${-r - 1.5} ${h},${-r} L${h},${r} Q0,${r + 1.5} ${-h},${r}Z`), m, 1.7, 0, -r * 0.7); ctx.restore();
}
/** Satu ruas jari berujung bulat dari (x,y) sepanjang `l` ke arah `a`. */
const jari = (p: Path2D, x: number, y: number, a: number, l: number, r: number) => { const c = Math.cos(a), s = Math.sin(a); p.moveTo(x - s * r, y + c * r); p.arc(x, y, r, a + Math.PI / 2, a + Math.PI * 1.5); p.arc(x + c * l, y + s * l, r * 0.9, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); };
const TERBUKA = (() => { const p = new Path2D('M-9,-4 C-5,-5.4 0,-6.4 4.6,-5.8 L5.6,5 C1,6.2 -5,5 -9,4Z'); for (const [y, a, l, r] of [[-4.1, -0.16, 7, 1.75], [-1.3, -0.1, 8.6, 1.8], [1.5, -0.05, 8, 1.75], [4, 0.04, 5.8, 1.55]] as const) jari(p, 4.2, y, a, l, r); return p; })();
const JEMPOL = (() => { const p = new Path2D(); jari(p, -2.6, -4.2, -0.5, 7.4, 1.9); return p; })();
const KEPAL = (() => { const p = new Path2D('M-6.6,-1 L-6,4.6 C-4,7.2 4,7.2 6,4.6 L6.6,-1Z'); for (const [x, l] of [[-4.7, 5.6], [-1.6, 6.6], [1.6, 6.8], [4.7, 6]] as const) jari(p, x, 1.4, -Math.PI / 2, l, 1.95); return p; })();
const JEMPOL_KEPAL = (() => { const p = new Path2D(); jari(p, 5, 3.6, -2.5, 6, 1.9); return p; })();
/**
 * Tangan searah lengan bawah (`el` ke `h`). Tanpa `pegang`: telapak terbuka santai dengan ibu jari di sisi depan.
 * Dengan `pegang` (arah gagang dalam radian): kepalan dengan empat jari melingkari gagang dan ibu jari menguncinya.
 */
export function hand(ctx: C2, el: Pt, h: Pt, r: number, m: Mat, pegang?: number) {
  const k = r / 6, a = Math.atan2(h.y - el.y, h.x - el.x); ctx.save(); ctx.translate(h.x, h.y);
  if (pegang === undefined) {
    ctx.rotate(a); ctx.scale(k, k); ctx.translate(3, 0); cel(ctx, JEMPOL, m, 1.9 / k, -0.6, -1); cel(ctx, TERBUKA, m, 1.9 / k, -1, -1.4);
    gores(ctx, 'M6,-2.8 L11,-3.4 M6,0.1 L12,-0.4 M6,2.8 L10.6,2.8 M-2.4,-3.4 Q0.4,-2.8 1.2,-1', 1);
  } else {
    ctx.rotate(pegang); ctx.scale(k, Math.sin(a - pegang) > 0 ? -k : k); cel(ctx, KEPAL, m, 1.9 / k, -1, 1.2);
    gores(ctx, 'M-3.15,-5.4 L-3.15,0.4 M0,-6.4 L0,0.6 M3.15,-6 L3.15,-1.6', 1); cel(ctx, JEMPOL_KEPAL, m, 1.5 / k, -0.6, 0.8);
  }
  ctx.restore();
}
/** Arah gagang senjata di tangan depan dan kujang atau perisai di tangan jauh; kosong berarti telapak terbuka. */
export const gagang = (j: Joints, look?: Look) => (look?.kosong ? undefined : Math.PI / 2 - j.pose.wpn * Math.PI / 180);
export const gagangJauh = (j: Joints, look: Look) => (look.kosong ? undefined : look.keris === 'kujang' ? Math.PI / 2 - (j.pose.aB[1] + 22) * Math.PI / 180 : look.keris === 'palapa' ? Math.PI / 2 : undefined);
/** Perisai dipegang tegak di depan badan: miringnya mengikuti dada, bukan lengan. */
export function perisaiDi(ctx: C2, j: Joints, fn: () => void) {
  ctx.save(); ctx.translate(j.haB.x + 5, j.haB.y); ctx.rotate(j.pose.lean * 0.5 * Math.PI / 180); ctx.scale(0.86, 1); fn(); ctx.restore();
}
/** Kujang hitam di tangan jauh; digambar di belakang badan. */
export function offhand(ctx: C2, j: Joints, look: Look, t: number) {
  if (look.kosong) return;
  if (look.keris === 'palapa') return perisaiDi(ctx, j, () => drawPerisai(ctx, look.power, look.redup ? 1 : 0));
  if (look.keris !== 'kujang') return;
  ctx.save(); ctx.translate(j.haB.x, j.haB.y); ctx.rotate(Math.PI / 2 - (j.pose.aB[1] + 22) * Math.PI / 180); ctx.scale(1, 1); drawKujang(ctx, false, t, look.power); ctx.restore();
}
export function weapon(ctx: C2, j: Joints, fn: () => void) {
  ctx.save(); ctx.translate(j.haF.x, j.haF.y); ctx.rotate(Math.PI / 2 - j.pose.wpn * Math.PI / 180); fn(); ctx.restore();
}

/** Sarung panjang sampai mata kaki. `robek` membuat tepinya compang-camping. */
export function sarung(ctx: C2, j: Joints, m: Mat, robek: number, motif?: (c: C2) => void) {
  const w = j.body.hip, { H } = j, dpn = j.knF.x > j.knB.x ? [j.knF, j.anF] as const : [j.knB, j.anB] as const, blk = j.knF.x > j.knB.x ? [j.knB, j.anB] as const : [j.knF, j.anF] as const, a = at(dpn[1], 11, -9), b = at(blk[1], -12, -7), tepi: Pt[] = [], n = 8;
  for (let i = 0; i <= n; i++) { const u = i / n, q = mid(a, b, u); tepi.push(at(q, 0, Math.sin(u * Math.PI) * 5 + (robek ? (i % 2 ? -robek : robek * 0.4) * (0.6 + ((i * 29) % 7) / 9) : 0))); }
  const p = smoothPath([H(-w * 1.05, -8), H(0, -11), H(w * 1.05, -8), H(w * 1.2, 10), at(dpn[0], 13, 0), ...tepi, at(blk[0], -13, 2), H(-w * 1.28, 12)], true, robek ? 0.34 : 0.5);
  cel(ctx, p, m, 2.3, -5, -4); if (motif && !isOverride()) { ctx.save(); ctx.clip(p); motif(ctx); ctx.restore(); }
}
/** Kuku panjang di ujung jari, searah lengan bawah. */
export function kuku(ctx: C2, el: Pt, ha: Pt, m: Mat) {
  const a = Math.atan2(ha.y - el.y, ha.x - el.x); ctx.save(); ctx.translate(ha.x, ha.y); ctx.rotate(a); ctx.translate(11, -0.6);
  for (const [y, r, l] of [[-4, -0.34, 15], [-1.4, -0.1, 18], [1.6, 0.14, 17], [4.4, 0.42, 13]] as const) { ctx.save(); ctx.translate(2, y); ctx.rotate(r); cel(ctx, new Path2D(`M-3,-2.3 L7,-2 C${l - 3},-1.4 ${l},0.6 ${l + 2},3 C${l - 3},2.6 8,2.4 -3,2.3Z`), m, 1.3, -0.4, -1); ctx.restore(); } ctx.restore();
}
/** Kain jarik/dodot membungkus pinggul mengikuti kedua paha. */
export function skirt(ctx: C2, j: Joints, m: Mat, len: number, flare: number, motif?: (c: C2) => void) {
  const w = j.body.hip;
  const f = mid(j.hiB, j.knB, len), b = mid(j.hiF, j.knF, len);
  const front = f.x > b.x ? f : b, back = f.x > b.x ? b : f;
  const H = j.H, p = smoothPath([H(-w * 1.05, -8), H(0, -11), H(w * 1.05, -8), mid(H(w * 1.25, 8), at(front, w * 0.8, -10), 0.4), at(front, w * 0.72 + flare, 0), at(mid(front, back), 0, 5), at(back, -w * 0.85 - flare, 1), mid(H(-w * 1.3, 8), at(back, -w, -10), 0.4)]);
  cel(ctx, p, m, 2.2, -4, -4);
  if (motif && !isOverride()) { ctx.save(); ctx.clip(p); motif(ctx); ctx.restore(); }
}
export const parang = (j: Joints, c: string, step = 9) => (ctx: C2) => {
  ctx.strokeStyle = c; ctx.lineWidth = 1.7;
  const o = j.hip;
  for (let i = -8; i < 9; i++) { ctx.beginPath(); for (let k = 0; k < 9; k++) ctx.lineTo(o.x + i * step + k * 5 + (k % 2 ? 2.4 : -2.4), o.y - 14 + k * 9); ctx.stroke(); }
};

export function selendang(ctx: C2, pts: Pt[], m: Mat, w: number, edge?: string) {
  const wd = (u: number) => (w + Math.sin(u * 3) * w * 0.7 + u * w * 0.5) * (1 - u ** 7 * 0.92);
  cel(ctx, ribbon(pts, wd), m, 2, -1, -w * 0.7);
  if (isOverride()) return;
  line(ctx, pts.slice(1, -1).map((p, i) => at(p, 0, w * 0.35 + Math.sin(i) * 1.5)), m.shade, 1.4);
  if (edge) line(ctx, pts.slice(-3, -1).map((p) => at(p, 1, -w * 0.3)), edge, 1.8);
}

export const ANJANI_SKIN = mat('#f0bd93', '#c07a60');
export const PANJI_SKIN = mat('#e0a676', '#a4664a');
export const JAKA_SKIN = mat('#cf9262', '#8d553f');
export const hero: Body = { ...male, spine: 28, chest: 39, shoulder: 19, head: 24.5, rArm: [9.4, 7, 5], rLeg: [12.6, 8.4, 5.4] };
