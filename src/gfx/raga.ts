/** Bagian badan yang dipakai bersama: bentuk rangka, kulit, kain, dan perhiasan sederhana. */
import { DEG, lerp } from '../core/math.ts';
import type { HeadOpts, Mood } from './heads.ts';
import { INK, cel, col, isOverride, limbPath, line, mat, ribbon, smoothPath, type Mat } from './ink.ts';
import { drawKujang, drawPerisai, type PusakaId } from './keris.ts';
import { PANJANG_TELAPAK, type Body, type Joints, type Pose, type Pt } from './rig.ts';

export type C2 = CanvasRenderingContext2D;
export interface Look { /** Dandang Gendis di atas tombaknya: empat tangan dan tiga mata */ catur?: boolean; keris: PusakaId; mood: Mood; power: number; seam: number; mounted?: boolean; /** perisai Gajah Mada belum pulih */ redup?: boolean; /** tangan kosong */ kosong?: boolean; /** memanggul busur alih-alih senjatanya */ busur?: boolean }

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

/** Potret bahu ke atas untuk tokoh yang hanya butuh kulit dan warna kainnya. */
export function headBust(ctx: C2, skin: Mat, cloth: Mat) {
  cel(ctx, new Path2D('M-18,30 L-18,62 C-70,66 -110,84 -116,150 L124,150 C120,92 88,70 34,62 L32,40Z'), skin, 3, -10, -4);
  cel(ctx, new Path2D('M-116,150 C-112,92 -74,74 -40,68 C-24,100 -8,130 2,150Z M124,150 C120,100 92,78 58,70 C50,100 40,130 34,150Z'), cloth, 3, -8, -6);
}

/** Goresan tipis di dalam bentuk: sela jari, lipatan, mata kaki. */
function gores(ctx: C2, p: Path2D, lw: number) {
  if (isOverride()) return;
  ctx.save(); ctx.strokeStyle = INK; ctx.globalAlpha *= 0.48; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke(p); ctx.restore();
}

const TELAPAK = new Path2D('M0,-8.45 C-3.1,-8.45 -4.65,-7.8 -5.35,-5.85 C-6.12,-3.75 -8.1,-1.1 -8.8,3.4 C-9.4,6.1 -7.5,7.5 -5.4,7.2 C-2.4,7 1.5,5.3 5,6 C9.1,6.2 12,7.4 16,7.2 L19.5,7.2 C22.4,7.2 23.1,5.3 21.3,4.2 C21.3,3.1 20.3,2.4 19,2.6 C18.8,1.3 17.2,1 16,1.5 C15.7,0.25 14.2,0.04 13.1,0.5 C12.8,-0.4 11.7,-0.75 10.6,-0.7 C8.1,-2.25 6.5,-4.1 5.2,-6.25 C4.1,-8.08 2.1,-8.45 0,-8.45 Z');
const KASUT = new Path2D('M0,-8.3 C-3.35,-8.3 -5.2,-7.45 -6,-5.1 C-6.9,-2.4 -8.9,-1 -9,4.3 Q-9.3,7.3 -6.2,7.3 L19.1,7.3 C22.6,7.3 23.5,5.2 21.2,3.5 C18.6,1.3 14.9,1.8 10.6,-0.8 C7.9,-2.32 6.7,-4.45 5.5,-6.45 C4.43,-8.18 2.45,-8.3 0,-8.3 Z');
const GARIS_JARI_KAKI = new Path2D('M21,4.25 Q19.2,4.35 18.7,5.7 M18.85,2.7 Q17.25,3.2 16.7,4.7 M15.85,1.65 Q14.2,2.25 13.8,3.7 M13,0.65 Q11.65,1.1 11.25,2.3');
const GARIS_MATA_KAKI = new Path2D('M-3.7,-2.65 Q-1.75,-3.8 0.45,-2.6 M-5.95,2.35 Q-5.9,4.45 -3.55,5.15 M3.2,-2.2 Q5.3,0.1 8.55,1.05');
const LAPIS_KASUT = new Path2D('M-8.9,4.65 Q-3.6,5.1 4.5,5.12 C10.5,5.8 19.75,5.88 22.35,5.6 Q22.25,7.35 19.1,7.3 L-6.2,7.3 Q-8.95,7.4 -8.9,4.65 Z');
const GARIS_KASUT = new Path2D('M-7.55,4.6 Q1.5,5 6.6,5.1 C12.6,5.65 17.25,5.6 20.6,5.6 M9.7,-0.9 Q10.3,1 9.4,2.7 M2.9,-3 Q4.5,-2.25 6.6,-1.8 M2.15,-0.8 Q3.65,-0.25 5.35,0.3');
const BATAS_CELANA_KAKI = new Path2D('M5.5,-36 H200 V36 H5.5 Z');
type GayaKaki = { celana?: Mat; betis?: Mat; kasut?: Mat };

/** Betis berakhir di dalam telapak agar garis tinta menyatu di mata kaki. */
export function kakiDenganTelapak(ctx: C2, pinggul: Pt, lutut: Pt, mata: Pt, toe: number, badan: Body, kulit: Mat, { celana = kulit, betis, kasut }: GayaKaki = {}) {
  const k = badan.foot / PANJANG_TELAPAK, a = toe * DEG, c = Math.cos(a), s = Math.sin(a);
  const lokal = (p: Pt): Pt => ({ x: ((p.x - mata.x) * c + (p.y - mata.y) * s) / k, y: ((p.y - mata.y) * c - (p.x - mata.x) * s) / k });
  const lututLokal = lokal(lutut), panjang = Math.hypot(lututLokal.x, lututLokal.y);
  const ujungBetis = { x: lututLokal.x * 4.4 / panjang, y: lututLokal.y * 4.4 / panjang };
  const [rPaha, rLutut, rMata] = badan.rLeg;
  const paha = limbPath(lokal(pinggul), lututLokal, rPaha / k, rLutut / k, 2 / k);
  const tulang = limbPath(lututLokal, ujungBetis, rLutut / k, Math.min(rMata / k, 4.75), 1.5 / k);
  const telapak = kasut ? KASUT : TELAPAK;
  const bawah = new Path2D(tulang); bawah.addPath(telapak);
  const warna = kasut ?? kulit;

  ctx.save(); ctx.translate(mata.x, mata.y); ctx.rotate(a); ctx.scale(k, k);
  ctx.strokeStyle = col(INK); ctx.lineJoin = 'round'; ctx.lineWidth = (rPaha >= 18 ? 3.1 : 2.5) / k;
  ctx.stroke(paha); ctx.stroke(tulang); ctx.stroke(telapak);
  if (celana === warna) {
    const seluruh = new Path2D(paha); seluruh.addPath(bawah);
    cel(ctx, seluruh, warna, 0, -1.45, -2.05);
  } else {
    cel(ctx, paha, celana, 0, -1.45, -2.05);
    cel(ctx, bawah, warna, 0, -1.45, -2.05);
  }
  if (betis && betis !== warna && !isOverride()) {
    const batas = new Path2D();
    batas.addPath(BATAS_CELANA_KAKI, new DOMMatrix().rotate(Math.atan2(lututLokal.y, lututLokal.x) / DEG));
    const diLuarTelapak = new Path2D();
    diLuarTelapak.rect(-200, -200, 400, 400); diLuarTelapak.addPath(telapak);
    ctx.save(); ctx.clip(batas); ctx.clip(diLuarTelapak, 'evenodd');
    cel(ctx, bawah, betis, 0, -1.45, -2.05); ctx.restore();
  }
  if (kasut) {
    if (!isOverride()) { ctx.fillStyle = kasut.shade; ctx.fill(LAPIS_KASUT); }
    gores(ctx, GARIS_KASUT, 0.85);
  }
  else { gores(ctx, GARIS_JARI_KAKI, 0.8); gores(ctx, GARIS_MATA_KAKI, 0.85); }
  ctx.restore();
}
export function band(ctx: C2, a: Pt, b: Pt, u: number, r: number, h: number, m: Mat) {
  const p = mid(a, b, u), th = Math.atan2(b.y - a.y, b.x - a.x);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(th);
  cel(ctx, new Path2D(`M${-h},${-r} Q0,${-r - 1.5} ${h},${-r} L${h},${r} Q0,${r + 1.5} ${-h},${r}Z`), m, 1.7, 0, -r * 0.7); ctx.restore();
}
const TEPI_TELAPAK = `C-5.4,-4.43 -4.02,-4.62 -2.58,-5.77 C-0.96,-7.08 0.69,-8.15 2.4,-8.21 C4.17,-8.23 4.44,-6.57 3.35,-5.63 L1.7,-4.28 Q3.17,-3.43 5.17,-4.03
  C7.23,-4.88 9.42,-5.95 11.17,-6.1 Q13.31,-6.4 13.67,-4.93 Q13.89,-3.96 12.27,-3.43 L9.74,-2.45 Q9.22,-2.19 9.75,-2.26
  L13.79,-3.04 Q15.58,-3.26 15.57,-1.68 Q15.51,-0.8 14.37,-0.35 L10.3,0.69 Q9.88,0.83 10.32,0.88
  L13.54,0.37 Q15.46,0.26 15.31,1.76 Q15.12,2.77 13.65,3.12 L9.71,4.02 Q9.24,4.22 9.77,4.23
  Q12.3,3.91 12.28,5.4 Q12.14,6.56 9.26,6.6 L6.22,6.15 C2,6.6 -3.4,4.25 -8,4.55`;
const TEPI_DUA_JARI = 'C-5.4,-4.42 -2.4,-5.3 -0.85,-6.65 C0.8,-8.05 3.55,-8.15 4.33,-6.55 C5.8,-8.8 10.55,-11.05 12.55,-9.8 C14.1,-8.75 12,-7.4 10.75,-6.65 L7.75,-3.8 C10.75,-5.45 13.75,-6.15 15,-5.15 C16.6,-3.5 13.85,-2.15 11.45,-1.33 L8.5,0.55 C11.8,0.3 12.9,2.7 11.22,3.8 C12.15,5.7 9.3,6.75 6,6.28 C2,6.55 -3.5,4.15 -8,4.55';
const KEPAL = new Path2D('M-7.4,1.3 C-8.2,-1.65 -6.55,-4.95 -4.6,-5.15 Q-3.8,-5.35 -2.9,-4.95 C-2.45,-6.65 -0.77,-7.15 0.42,-6.15 C1.55,-7.55 3.45,-7.05 4.35,-6 C6.1,-6.7 7.5,-5.45 7.6,-3.42 L7.35,1.3 C7.06,4.6 4.5,6.65 1,6.7 L-3.15,6.05 C-5.4,5.58 -6.65,3.8 -7.4,1.3 Z');
const JEMPOL_KEPAL = new Path2D('M6.85,3.95 C6.2,1.05 3.4,0.19 2.55,-0.66 C1.4,-1.69 -0.45,-2.3 -1.35,-1.2 C-2.55,0.23 -1.35,1.65 0.2,2.7 L2.8,4.35 C4.2,4.98 6.15,5.1 6.85,3.95 Z');
const GARIS_TELAPAK = new Path2D('M-2.15,-2.7 Q-0.1,-3.1 1.16,-1.15 M1.15,2.5 Q3.53,2.95 4.86,1.84 M8.64,-1.98 Q7.6,-1.77 6.72,-1.3 M9.06,1.07 L7.42,1.58 M8.63,4.05 L7.35,4.27');
const GARIS_DUA_JARI = new Path2D('M2.5,-6.25 Q3.6,-4.45 2.1,-2.8 M7.9,-3.8 L6.4,-2.4 M8.7,0.75 Q7.15,1.25 7.05,2.25 M11.1,3.77 Q9.55,3.15 8.1,3.9');
const GARIS_KEPAL = new Path2D('M-3.05,-5.06 Q-3.85,-2.55 -3.35,0.95 M0.38,-6.2 Q-0.3,-3.05 0.15,-1.22 M4.3,-6.04 Q3.51,-3.68 3.88,-1.27 M-5.6,2.78 Q-4.4,4.05 -3.1,4.12');
const GARIS_JEMPOL = new Path2D('M0.2,-0.9 Q1.76,-0.5 2.1,0.44');
const BATAS_LENGAN_BAJU = new Path2D('M-200,-30 H-7.7 V-7 Q-5.5,0 -7.7,7 V30 H-200 Z');
type GayaLengan = { pegang?: number | 'duaJari'; bajuAtas?: Mat; bajuPanjang?: Mat };

/** Kontur lengan bawah berlanjut ke telapak. Kain menutup sebagian kulit pada kontur yang sama. */
export function lenganDenganTangan(ctx: C2, bahu: Pt, siku: Pt, tangan: Pt, r: Body['rArm'], m: Mat, ukuran: number, { pegang, bajuPanjang, bajuAtas = bajuPanjang ?? m }: GayaLengan = {}) {
  const dx = tangan.x - siku.x, dy = tangan.y - siku.y, a = Math.atan2(dy, dx), k = ukuran / 6;
  const panjang = Math.hypot(dx, dy) / k, s = Math.sin(a), c = Math.cos(a);
  const x = bahu.x - tangan.x, y = bahu.y - tangan.y;
  const bahuLokal = { x: (x * c + y * s) / k, y: (y * c - x * s) / k };
  const sikuLokal = { x: -panjang, y: 0 }, tebalSiku = r[1] / k, pergelangan = r[2] / k;
  const besar = r[0] >= 15;
  const atas = limbPath(bahuLokal, sikuLokal, r[0] / k, tebalSiku, (besar ? 4 : 1.65) / k);
  const menggenggam = typeof pegang === 'number', duaJari = pegang === 'duaJari';
  const putar = menggenggam ? pegang - a : 0;
  const sisi = Math.sin(-putar) > 0 ? -1 : 1;
  const bawah = menggenggam ? limbPath(sikuLokal, { x: -2.9, y: 0 }, tebalSiku, pergelangan * 0.87, (besar ? 3.4 : 1.4) / k)
    : new Path2D(`M${-panjang},${-tebalSiku}
      C${-panjang * 0.76},${-tebalSiku - 1.15} -12,${-pergelangan} -8,-4.45
      ${duaJari ? TEPI_DUA_JARI : TEPI_TELAPAK}
      C-12,4.8 ${-panjang * 0.74},${tebalSiku + 1.1} ${-panjang},${tebalSiku}
      C${-panjang - tebalSiku * 1.33},${tebalSiku} ${-panjang - tebalSiku * 1.33},${-tebalSiku} ${-panjang},${-tebalSiku} Z`);

  ctx.save(); ctx.translate(tangan.x, tangan.y); ctx.rotate(a); ctx.scale(k, k);
  ctx.strokeStyle = col(INK); ctx.lineJoin = 'round'; ctx.lineWidth = (besar ? 3.2 : 2.65) / k;
  ctx.stroke(atas); ctx.stroke(bawah);
  if (menggenggam) {
    ctx.save(); ctx.rotate(putar); ctx.scale(1, sisi); ctx.stroke(KEPAL); ctx.restore();
  }
  cel(ctx, atas, bajuAtas, 0, -0.8, -1.75);
  cel(ctx, bawah, m, 0, -0.8, -1.75);
  if (bajuPanjang && !isOverride()) {
    ctx.save(); ctx.clip(BATAS_LENGAN_BAJU);
    cel(ctx, bawah, bajuPanjang, 0, -0.85, -1.85);
    ctx.restore();
  }
  if (menggenggam) {
    ctx.rotate(putar); ctx.scale(1, sisi);
    cel(ctx, KEPAL, m, 0, -0.8, -1.75);
    gores(ctx, GARIS_KEPAL, 0.72);
    cel(ctx, JEMPOL_KEPAL, m, 1.45 / k, -0.55, -0.8); gores(ctx, GARIS_JEMPOL, 0.6);
  } else gores(ctx, duaJari ? GARIS_DUA_JARI : GARIS_TELAPAK, 0.68);
  ctx.restore();
}
/** Arah gagang senjata di tangan depan dan kujang atau perisai di tangan jauh; kosong berarti telapak terbuka. */
export const gagang = (j: Joints, look?: Look) => (look?.kosong ? undefined : Math.PI / 2 - j.pose.wpn * Math.PI / 180);
export const gagangKujangJauh = (j: Joints) => Math.PI / 2 - (j.pose.aB[1] + 22) * DEG;
/** Perisai dipegang tegak di depan badan: miringnya mengikuti dada, bukan lengan. */
export function perisaiDi(ctx: C2, j: Joints, fn: () => void) {
  ctx.save(); ctx.translate(j.haB.x + 5, j.haB.y); ctx.rotate(j.pose.lean * 0.5 * Math.PI / 180); ctx.scale(0.86, 1); fn(); ctx.restore();
}
/** Jari menutup gagang kujang, sedangkan perisai menutup tangan yang memegangnya. */
export function lenganBelakang(ctx: C2, j: Joints, look: Look, t: number, m: Mat, ukuran: number, pose?: 'duaJari') {
  const kujang = !look.kosong && look.keris === 'kujang', perisai = !look.kosong && look.keris === 'palapa';
  const pegang = kujang ? gagangKujangJauh(j) : perisai ? Math.PI / 2 : pose;
  if (kujang) {
    ctx.save(); ctx.translate(j.haB.x, j.haB.y); ctx.rotate(gagangKujangJauh(j)); drawKujang(ctx, false, t, look.power); ctx.restore();
  }
  lenganDenganTangan(ctx, j.shB, j.elB, j.haB, j.body.rArm, m, ukuran, { pegang });
  if (perisai) perisaiDi(ctx, j, () => drawPerisai(ctx, look.power, look.redup ? 1 : 0));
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
