import { TAU, lerp } from '../core/math.ts';
import { INK, cel, col, isOverride, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const P = (d: string) => new Path2D(d), EMAS = mat('#ffd970', '#b06c1a'), CEKUNG = mat('#e2a53a', '#9a5a16'), PERMATA = mat('#e0394a', '#7d1428'), HIJAU = mat('#3fb894', '#145847');
const UKIR = '#8a5014', KILAU = '#fff4c8';
/** Titik di muka mahkota: u -1 kiri sampai 1 kanan, v 0 di dahi sampai 1 di bibir atas. Ia melebar ke atas, seperti mahkota raja di lukisan. */
const K = (u: number, v: number): [number, number] => [lerp(lerp(-43, -58, v), lerp(50, 66, v), (u + 1) / 2), lerp(-23, -108, v) - (1 - u * u) * lerp(13, 12, v)];
/** Garis tegak di atas hidung, tempat bunga dan permatanya bersusun. */
const DEPAN = 0.46;
function jalur(u0: number, u1: number, v0: number, v1: number): Path2D {
  const p = new Path2D(), n = 14; for (let i = 0; i <= n; i++) p.lineTo(...K(lerp(u0, u1, i / n), v0)); for (let i = n; i >= 0; i--) p.lineTo(...K(lerp(u0, u1, i / n), v1)); p.closePath(); return p;
}
const garis = (u0: number, u1: number, v: number) => { const p = new Path2D(); for (let i = 0; i <= 14; i++) p.lineTo(...K(lerp(u0, u1, i / 14), v)); return p; };
/** Sulur: satu ikal besar dengan anak ikal, diukir di tiap panel. */
function sulur(c: C2, u: number, v: number, r: number, arah: number) {
  const [x, y] = K(u, v); c.save(); c.translate(x, y); c.scale(arah, 1);
  for (const [w, q, d] of [[3.4, UKIR, 0], [1.3, KILAU, -1]] as const) {
    c.strokeStyle = q; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 26; i++) { const a = 0.6 + i * 0.36, k = r * (1 - i / 31); c.lineTo(Math.cos(a) * k + d, Math.sin(a) * k + d); } c.stroke();
    c.beginPath(); c.moveTo(r * 0.82 + d, r * 0.56 + d); c.quadraticCurveTo(r * 1.5 + d, r * 0.5 + d, r * 1.34 + d, -r * 0.5 + d); c.moveTo(-r * 0.3 + d, r * 1.02 + d); c.quadraticCurveTo(-r * 1.3 + d, r * 1.16 + d, -r * 1.36 + d, r * 0.1 + d); c.stroke();
  }
  c.restore();
}
const KUNCUP = P('M-7,3 C-10,-6 -4,-10 0,-20 C4,-10 10,-6 7,3 C3,6 -3,6 -7,3Z');
const kuncup = (c: C2, x: number, y: number, s: number, r = 0) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); cel(c, KUNCUP, EMAS, 2, -2, -3); c.restore(); };
/** Bunga delapan kelopak dengan permata di tengahnya. */
export function bunga(c: C2, x: number, y: number, r: number, batu = PERMATA) {
  c.save(); c.translate(x, y); const k = new Path2D(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - Math.PI / 2, q = i % 2 ? 0.76 : 1; k.moveTo(0, 0); k.quadraticCurveTo(Math.cos(a - 0.42) * r * 0.8, Math.sin(a - 0.42) * r * 0.8, Math.cos(a) * r * q, Math.sin(a) * r * q); k.quadraticCurveTo(Math.cos(a + 0.42) * r * 0.8, Math.sin(a + 0.42) * r * 0.8, 0, 0); }
  cel(c, k, EMAS, 2.2, -1.5, -2); const b = new Path2D(); b.arc(0, 0, r * 0.4, 0, TAU); cel(c, b, batu, 1.8, -1, -1.4); if (!isOverride()) { c.fillStyle = '#fff'; c.beginPath(); c.arc(-r * 0.13, -r * 0.15, r * 0.11, 0, TAU); c.fill(); } c.restore();
}

/** Mahkota Medang, digambar di ruang kepala. `lepas`: sedang tidak dipakai, jadi rongga dalamnya terlihat. */
export function mahkota(c: C2, lepas = false) {
  c.lineJoin = c.lineCap = 'round';
  if (lepas) cel(c, P('M-43,-23 C-18,-39 34,-38 50,-23 C34,-9 -22,-9 -43,-23Z'), mat('#7a4412', '#3a1c10'), 2.6, 0, 3);
  for (const u of [-1, 1]) { const [x, y] = K(u, 1); kuncup(c, x + u * -4, y - 3, 1.05, u * 0.24); }
  cel(c, jalur(-1, 1, 0, 1), EMAS, 3, -9, -3);
  if (isOverride()) { kuncup(c, ...K(DEPAN, 1.02), 1.5); return; }
  for (const [a, b] of [[-0.93, DEPAN - 0.16], [DEPAN + 0.17, 0.95]] as const) { const p = jalur(a, b, 0.55, 0.91); c.fillStyle = CEKUNG.shade; c.fill(p); c.save(); c.clip(p); c.translate(2, 3); c.fillStyle = CEKUNG.lit; c.fill(p); c.restore(); c.strokeStyle = UKIR; c.lineWidth = 1.6; c.stroke(p); }
  c.save(); c.clip(jalur(-0.93, DEPAN - 0.16, 0.55, 0.91)); sulur(c, -0.58, 0.72, 10.5, 1); sulur(c, -0.02, 0.72, 10.5, -1); c.restore(); c.save(); c.clip(jalur(DEPAN + 0.17, 0.95, 0.55, 0.91)); sulur(c, 0.79, 0.73, 6.4, 1); c.restore();
  // deret tumpal di antara dua gelang
  for (let i = 0; i < 13; i++) { const u = -0.94 + i * 0.157, p = new Path2D(); p.moveTo(...K(u - 0.076, 0.27)); p.quadraticCurveTo(...K(u - 0.05, 0.4), ...K(u, 0.47)); p.quadraticCurveTo(...K(u + 0.05, 0.4), ...K(u + 0.076, 0.27)); c.fillStyle = i % 2 ? '#f3bd4c' : KILAU; c.fill(p); c.strokeStyle = UKIR; c.lineWidth = 1.5; c.stroke(p); }
  // gelang bibir atas, gelang tengah, dan lingkar dahi yang paling tebal
  for (const [a, b] of [[0.91, 1], [0.47, 0.56]] as const) { cel(c, jalur(-1, 1, a, b), EMAS, 1.8, 0, -3); c.fillStyle = KILAU; for (let i = 0; i < 17; i++) { const [x, y] = K(-0.95 + i * 0.119, (a + b) / 2); c.beginPath(); c.arc(x, y, 1.9, 0, TAU); c.fill(); } }
  cel(c, jalur(-1.02, 1.02, -0.02, 0.27), EMAS, 2.4, 0, -7); c.strokeStyle = UKIR; c.lineWidth = 1.5; for (const v of [0.05, 0.21]) c.stroke(garis(-0.98, 0.98, v));
  for (let i = 0; i < 9; i++) { const u = -0.86 + i * 0.215; if (Math.abs(u - DEPAN) < 0.2) continue; const [x, y] = K(u, 0.13), p = P(`M${x - 4.6},${y} L${x},${y - 5.6} L${x + 4.6},${y} L${x},${y + 5.6}Z`); c.fillStyle = i % 2 ? HIJAU.lit : PERMATA.lit; c.fill(p); c.strokeStyle = UKIR; c.lineWidth = 1.6; c.stroke(p); }
  // tiang depan: permata bersusun, bunga besar di dahi, kuncup di puncak
  cel(c, jalur(DEPAN - 0.12, DEPAN + 0.13, 0.27, 1.03), EMAS, 2, -3, 0); kuncup(c, ...K(DEPAN, 1.03), 1.7);
  for (const [v, r, m] of [[0.86, 5, PERMATA], [0.66, 6, HIJAU], [0.46, 5, PERMATA]] as const) { const [x, y] = K(DEPAN, v), p = P(`M${x - r},${y} C${x - r},${y - r * 1.1} ${x - 2},${y - r * 1.5} ${x},${y - r * 1.9} C${x + 2},${y - r * 1.5} ${x + r},${y - r * 1.1} ${x + r},${y} C${x + r},${y + r} ${x - r},${y + r} ${x - r},${y}Z`); cel(c, p, m, 1.8, -1, -2); }
  const [fx, fy] = K(DEPAN, 0.12); cel(c, P(`M${fx - 9},${fy + 4} Q${fx - 4},${fy + 13} ${fx},${fy + 20} Q${fx + 4},${fy + 13} ${fx + 9},${fy + 4}Z`), EMAS, 2, -1, -2); bunga(c, fx, fy - 2, 14.5);
  c.fillStyle = col('#ffffff'); c.globalAlpha *= 0.55; c.fill(P('M-49,-58 C-50,-72 -53,-88 -55,-98 L-50,-99 C-48,-86 -45,-72 -45,-60Z')); c.globalAlpha /= 0.55;
}

/** Sumping: hiasan telinga berbentuk sayap, dengan anting yang jatuh di bawahnya. */
export function sumping(c: C2) {
  cel(c, P('M44,-8 C53,-14 60,-26 62,-42 C55,-39 51,-36 47,-40 C46,-28 44,-18 41,-12Z'), EMAS, 2, -2, -3);
  cel(c, P('M-27,14 C-42,8 -54,-6 -60,-22 C-65,-36 -64,-50 -60,-60 C-55,-50 -50,-47 -45,-49 C-45,-38 -40,-30 -33,-26 C-28,-14 -26,0 -27,14Z'), EMAS, 2.4, -3, -4);
  if (!isOverride()) { c.strokeStyle = UKIR; c.lineWidth = 1.7; c.lineCap = 'round'; c.stroke(P('M-32,4 C-44,-8 -52,-22 -57,-44 M-33,-10 C-40,-18 -45,-28 -48,-39')); }
  bunga(c, -31, 4, 8.5, HIJAU); cel(c, P('M-31,13 C-37,19 -37,33 -31,40 C-25,33 -25,19 -31,13Z'), EMAS, 1.8, -1, -2);
  if (!isOverride()) { c.fillStyle = PERMATA.lit; c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.arc(-31, 28, 2.8, 0, TAU); c.fill(); c.stroke(); }
}

/** Mahkota sebagai benda, dengan titik tengah di (0,0) dan tinggi sekitar 130. */
export function drawMahkota(c: C2) { c.save(); c.translate(-3, 76); mahkota(c, true); c.restore(); }
