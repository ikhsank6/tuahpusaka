import { TAU } from '../core/math.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const EMAS = mat('#ffe08a', '#b3701f'), KAYU = mat('#8a5236', '#43201e'), BATA = mat('#b4583c', '#5c2430'), KAIN = mat('#fff6e4', '#d2b79a'), MERAH = mat('#d23a3a', '#7c1a2c');

/** Lukisan Dyah Pitaloka pada kain yang digantung. Kidung Sunda menceritakan sang raja memilihnya dari lukisan. */
export function lukisan(c: C2) {
  for (const x of [-46, 46]) cel(c, new Path2D(`M${x - 4},4 L${x - 3},-164 L${x + 3},-164 L${x + 4},4Z`), KAYU, 2, -2, 0);
  cel(c, new Path2D('M-58,-160 L58,-160 L56,-152 L-56,-152Z'), EMAS, 2, 0, -3);
  cel(c, new Path2D('M-38,-153 L38,-153 L36,-30 Q0,-22 -36,-30Z'), KAIN, 2.2, -3, -4); cel(c, new Path2D('M-30,-146 L30,-146 L29,-40 Q0,-34 -29,-40Z'), mat('#f3b7a8', '#c97a80'), 1.4, -3, -4);
  // sosok sang putri: gelung berbunga, leher jenjang, kemben, dan selendang
  cel(c, new Path2D('M-14,-104 C-26,-110 -24,-132 -10,-134 C2,-142 16,-134 16,-120 C16,-112 12,-106 8,-104Z'), mat('#4a2f3c', '#1d111c'), 1.5, -2, -2);
  cel(c, new Path2D('M-22,-42 C-22,-62 -14,-72 -4,-76 L-4,-88 L6,-88 L6,-76 C16,-72 23,-62 23,-42Z'), mat('#f6cda6', '#c98a6c'), 1.5, -2, -2);
  cel(c, new Path2D('M-9,-114 C-6,-122 10,-122 13,-112 C14,-102 9,-92 4,-89 C-2,-90 -8,-100 -9,-114Z'), mat('#f6cda6', '#c98a6c'), 1.4, -2, -1);
  cel(c, new Path2D('M-22,-42 C-22,-56 -18,-62 -14,-64 Q2,-56 18,-64 C22,-60 23,-52 23,-42Z'), mat('#c2415c', '#6f1c3a'), 1.4, -2, -2); cel(c, new Path2D('M-16,-68 Q-2,-52 20,-44 L14,-42 Q-10,-48 -20,-62Z'), EMAS, 1.2, 0, -1.6);
  c.strokeStyle = INK; c.lineWidth = 1.5; c.lineCap = 'round'; c.stroke(new Path2D('M-3,-107 q3,-2.4 5,0 M7,-107 q2.4,-2.2 4.4,0')); c.strokeStyle = '#a8323f'; c.lineWidth = 1.7; c.stroke(new Path2D('M2,-96 q3,1.6 5.4,0'));
  c.fillStyle = '#fff4d0'; c.strokeStyle = INK; c.lineWidth = 1; for (const [x, y] of [[-14, -128], [-8, -134], [-17, -120]] as const) { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); c.stroke(); }
}

/** Untai melati: butir putih di sepanjang lengkung. */
function untai(c: C2, x0: number, x1: number, y: number, turun: number) {
  const n = Math.round(Math.abs(x1 - x0) / 11); for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, yy = y + Math.sin(u * Math.PI) * turun; c.fillStyle = INK; c.beginPath(); c.arc(x, yy, 4.7, 0, TAU); c.fill(); c.fillStyle = i % 5 === 2 ? '#ffc46a' : '#fffaf0'; c.beginPath(); c.arc(x, yy, 3.5, 0, TAU); c.fill(); }
}
/** Pelaminan yang tidak pernah dipakai: alas bata, empat tiang, tirai, dan dua dampar kosong. */
export function pelaminan(c: C2) {
  cel(c, new Path2D('M-300,8 L-292,-20 L292,-20 L300,8Z'), BATA, 2.6, -6, -7); cel(c, new Path2D('M-262,-18 L-256,-46 L256,-46 L262,-18Z'), BATA, 2.6, -6, -7);
  c.strokeStyle = '#5c2430'; c.lineWidth = 1.6; for (let i = -13; i <= 13; i++) { c.beginPath(); c.moveTo(i * 21, -18); c.lineTo(i * 21, 6); c.stroke(); if (Math.abs(i) < 12) { c.beginPath(); c.moveTo(i * 21 + 10, -44); c.lineTo(i * 21 + 10, -20); c.stroke(); } }
  // tirai belakang
  cel(c, new Path2D('M-206,-46 L-206,-292 L206,-292 L206,-46Z'), mat('#e7b1a4', '#a5656e'), 2.2, -10, 0); c.strokeStyle = '#a5656e'; c.lineWidth = 2; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 21, -290); c.quadraticCurveTo(i * 21 + 7, -170, i * 21 - 3, -48); c.stroke(); }
  for (const x of [-222, 222]) cel(c, new Path2D(`M${x - 9},-44 L${x - 7},-304 L${x + 7},-304 L${x + 9},-44Z`), KAYU, 2.4, -3, 0); for (const x of [-222, 222]) for (const y of [-70, -180, -286]) cel(c, new Path2D(`M${x - 11},${y} L${x + 11},${y} L${x + 11},${y + 10} L${x - 11},${y + 10}Z`), EMAS, 1.8, -2, -3);
  // dua dampar kosong
  for (const x of [-66, 66]) { cel(c, new Path2D(`M${x - 46},-46 L${x - 42},-92 L${x + 42},-92 L${x + 46},-46Z`), KAYU, 2.2, -4, -5); cel(c, new Path2D(`M${x - 50},-92 L${x + 50},-92 L${x + 46},-104 L${x - 46},-104Z`), MERAH, 2, -3, -3); cel(c, new Path2D(`M${x - 40},-104 C${x - 46},-150 ${x - 30},-182 ${x},-200 C${x + 30},-182 ${x + 46},-150 ${x + 40},-104Z`), EMAS, 2.4, -6, -5); cel(c, new Path2D(`M${x - 26},-106 C${x - 30},-140 ${x - 18},-162 ${x},-174 C${x + 18},-162 ${x + 30},-140 ${x + 26},-106Z`), MERAH, 1.8, -4, -3); }
  // langit-langit kain: putih dan merah
  cel(c, new Path2D('M-262,-296 L-196,-352 L196,-352 L262,-296 L250,-286 L-250,-286Z'), KAIN, 2.6, -8, -7); for (let i = 0; i < 9; i++) { const x = -244 + i * 54.4; cel(c, new Path2D(`M${x},-292 L${x + 54},-292 Q${x + 50},-262 ${x + 27},-254 Q${x + 4},-262 ${x},-292Z`), i % 2 ? KAIN : MERAH, 2, -3, -4); } cel(c, new Path2D('M-256,-298 L256,-298 L252,-288 L-252,-288Z'), EMAS, 2, 0, -3); cel(c, new Path2D('M-196,-352 L-186,-364 L186,-364 L196,-352Z'), EMAS, 2, 0, -3);
  untai(c, -214, -72, -246, 58); untai(c, -72, 72, -246, 50); untai(c, 72, 214, -246, 58);
}

/** Peneduh di pinggir jalan tempat seorang tokoh menunggu. `bergambar`: lukisan sang putri, hanya untuk Hayam Wuruk. */
export function peneduh(c: C2, bergambar = false) {
  cel(c, new Path2D('M-150,8 L-144,-14 L144,-14 L150,8Z'), BATA, 2.4, -5, -6); for (const x of [-126, 126]) cel(c, new Path2D(`M${x - 7},-12 L${x - 5},-250 L${x + 5},-250 L${x + 7},-12Z`), KAYU, 2.2, -3, 0);
  cel(c, new Path2D('M-168,-240 Q0,-330 168,-240 L158,-228 Q0,-300 -158,-228Z'), KAIN, 2.4, -6, -7); for (let i = 0; i < 7; i++) { const u0 = i / 7, u1 = (i + 1) / 7, x0 = -158 + u0 * 316, x1 = -158 + u1 * 316, y = (x: number) => -228 - (1 - (x / 158) ** 2) * 36; cel(c, new Path2D(`M${x0},${y(x0)} L${x1},${y(x1)} Q${x1 - 4},${y(x1) + 24} ${(x0 + x1) / 2},${y((x0 + x1) / 2) + 32} Q${x0 + 4},${y(x0) + 24} ${x0},${y(x0)}Z`), i % 2 ? KAIN : MERAH, 1.8, -2, -3); }
  if (bergambar) { c.save(); c.translate(46, -12); lukisan(c); c.restore(); } untai(c, -118, -8, -196, 34);
}
/** Umbul-umbul berjalur merah dan putih pada galah yang melengkung. */
export function umbulJalur(c: C2, t: number, tinggi = 330) {
  const H = tinggi, w = (k: number) => Math.sin(t * 2.3 + k) * 6; cel(c, new Path2D(`M-4,8 L-3,${-H * 0.86} Q14,${-H * 1.04} 48,${-H * 0.96} L46,${-H * 0.945} Q18,${-H} 4,${-H * 0.85} L4,8Z`), KAYU, 1.8, -2, 0);
  const n = 9, x0 = (u: number) => 6 + w(u * 3) * u * 0.5, x1 = (u: number) => 42 + w(u * 3 + 0.4) * (0.4 + u) - u * 8, y = (u: number) => -H * (0.9 - u * 0.62); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, akhir = i === n - 1; cel(c, new Path2D(`M${x0(a)},${y(a) + 8} L${x1(a)},${y(a) - 6} L${x1(b) - (akhir ? 14 : 0)},${y(b) - 6 + (akhir ? 14 : 0)} L${x0(b)},${y(b) + 8}Z`), i % 2 ? KAIN : MERAH, 1.7, -4, 0); }
}
