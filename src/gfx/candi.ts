/** Perlengkapan Prambanan: candi yang belum rampung, perancah, batu candi, dan lesung. */
import { clamp, range, type Rng } from '../core/math.ts';
import { glow } from './fx.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const P = (d: string) => new Path2D(d);

/** Ratna: puncak berbentuk genta berujung runcing, ciri atap candi Siwa. */
function ratna(c: C2, x: number, y: number, s: number) {
  c.beginPath(); c.moveTo(x - s, y); c.lineTo(x - s, y - s * 0.5); c.bezierCurveTo(x - s * 1.1, y - s * 1.7, x - s * 0.3, y - s * 1.9, x - s * 0.16, y - s * 2.2); c.lineTo(x, y - s * 3); c.lineTo(x + s * 0.16, y - s * 2.2); c.bezierCurveTo(x + s * 0.3, y - s * 1.9, x + s * 1.1, y - s * 1.7, x + s, y - s * 0.5); c.lineTo(x + s, y); c.closePath(); c.fill();
}

/** Siluet candi Prambanan: kaki lebar, tubuh berrelung, lalu atap bertingkat. `rampung` < 1 berarti puncaknya belum terpasang. */
export function candiRatna(c: C2, x: number, gy: number, h: number, base: string, lit: string, rampung = 1) {
  const balok = (w: number, y: number, t: number) => { c.fillStyle = base; c.fillRect(x - w, y - t, w * 2, t + 1); c.fillStyle = lit; c.fillRect(x - w, y - t, w * 0.36, t * 0.9); c.fillRect(x - w, y - t, w * 2, Math.max(1.5, t * 0.1)); };
  let y = gy;
  for (const [w, t] of [[0.27, 0.05], [0.23, 0.07]] as const) { balok(w * h, y, t * h); y -= t * h; }
  balok(0.14 * h, y, 0.22 * h); // tubuh
  c.fillStyle = 'rgba(12,8,24,.55)'; c.beginPath(); c.moveTo(x - 0.045 * h, y); c.lineTo(x - 0.045 * h, y - 0.12 * h); c.quadraticCurveTo(x, y - 0.19 * h, x + 0.045 * h, y - 0.12 * h); c.lineTo(x + 0.045 * h, y); c.fill();
  y -= 0.22 * h;
  const atap = [0.19, 0.163, 0.137, 0.111, 0.086, 0.062], n = Math.ceil(atap.length * clamp(rampung, 0, 1));
  for (let i = 0; i < n; i++) {
    const w = atap[i]! * h, t = 0.066 * h; balok(w, y, t * 0.6); y -= t * 0.6; balok(w * 0.72, y, t * 0.4);
    c.fillStyle = base; const jumlah = Math.max(2, 6 - i); for (let k = 0; k <= jumlah; k++) ratna(c, x - w + (k / jumlah) * w * 2, y + 1, h * 0.0135);
    y -= t * 0.4;
  }
  c.fillStyle = base;
  if (rampung >= 1) { ratna(c, x, y + 1, h * 0.042); return; }
  const w = (atap[n] ?? 0.06) * h; // tepi atas yang masih bergerigi
  for (let k = 0; k < 5; k++) { const bx = x - w + k * w * 0.4; c.fillRect(bx, y - h * (k % 2 ? 0.012 : 0.034), w * 0.34, h * 0.036); }
}

/** Perancah bambu yang menyandar pada candi belum rampung. */
export function perancah(c: C2, x: number, gy: number, w: number, h: number, warna: string) {
  c.save(); c.strokeStyle = warna; c.lineCap = 'round'; c.lineWidth = Math.max(2, h * 0.014);
  for (const s of [-1, -0.34, 0.34, 1]) { c.beginPath(); c.moveTo(x + s * w / 2, gy); c.lineTo(x + s * w * 0.44, gy - h - 14); c.stroke(); }
  for (let i = 1; i <= 4; i++) { const y = gy - h * i / 4; c.beginPath(); c.moveTo(x - w * 0.54, y); c.lineTo(x + w * 0.54, y - 3); c.stroke(); c.beginPath(); c.moveTo(x - w * 0.46, y + h / 4); c.lineTo(x + w * (i % 2 ? 0.1 : -0.1), y); c.stroke(); }
  c.restore();
}

/** Satu balok batu andesit bersudut kait, seperti yang dipasang tanpa perekat. */
export function batuCandi(c: C2, s = 1, nyala = 0) {
  c.save(); c.scale(s, s);
  if (nyala > 0) glow(c, 0, 0, 62, 'rgba(127,216,200,.5)', nyala);
  const badan = P('M-30,-18 L8,-20 L10,-26 L24,-26 L25,-19 L31,-18 L29,20 L-29,22Z');
  cel(c, badan, mat('#9d97a4', '#4c4656'), 2.6, -6, -7);
  c.strokeStyle = '#4c4656'; c.lineWidth = 2; c.stroke(P('M-20,-6 q10,-7 20,0 q10,7 20,0 M-24,9 L22,7'));
  c.restore();
}

/** Tumpukan balok yang menunggu dipasang. */
export function tumpukan(c: C2, r: Rng, x: number, gy: number, k = 1) {
  for (const [dx, dy] of [[-46, 0], [14, 0], [66, 0], [-18, -40], [40, -40], [8, -80]] as const) {
    if (dy < -40 && r() < 0.4) continue;
    c.save(); c.translate(x + (dx + range(r, -5, 5)) * k, gy + (dy - 18) * k); c.rotate(range(r, -0.07, 0.07)); batuCandi(c, k * range(r, 0.86, 1.04)); c.restore();
  }
}

/** Lesung padi beserta dua alu. `n` dari `butuh` hantaman sudah masuk; `redup` saat ayam belum bisa dibangunkan lagi. */
export function lesung(c: C2, t: number, n: number, butuh: number, redup: boolean, guncang: number, fajar: boolean) {
  const kayu = mat('#a8713f', '#54301c');
  if (fajar) glow(c, 0, -40, 120, 'rgba(255,214,140,.6)');
  else if (!redup) glow(c, 0, -34, 92, 'rgba(255,207,90,.34)', 0.7 + Math.sin(t * 3) * 0.3);
  c.save(); c.rotate(Math.sin(guncang * 52) * guncang * 0.3);
  for (const s of [-1, 1]) cel(c, P(`M${s * 36 - 9},6 L${s * 33 - 7},-20 L${s * 33 + 7},-20 L${s * 36 + 9},6Z`), kayu, 2.4, -3, -3);
  for (const [x, a] of [[-12, -0.42], [20, 0.3]] as const) { c.save(); c.translate(x, -30 - Math.abs(Math.sin(guncang * 30)) * guncang * 60); c.rotate(a); cel(c, P('M-6,8 L-4,-30 L-3,-44 L3,-44 L4,-30 L6,8Z'), mat('#c99a5e', '#6e4a26'), 2.2, -2, -2); cel(c, P('M-7,-44 C-10,-62 10,-62 7,-44Z'), mat('#c99a5e', '#6e4a26'), 2.2, -2, -2); c.restore(); }
  cel(c, P('M-62,-42 L62,-42 L56,-30 C46,-14 30,-12 0,-12 C-30,-12 -46,-14 -56,-30Z'), kayu, 2.6, -6, -7);
  cel(c, P('M-48,-42 L48,-42 L40,-35 L-40,-35Z'), mat('#4a2a18', '#2a160c'), 1.8, 0, -2);
  c.strokeStyle = '#54301c'; c.lineWidth = 2; c.stroke(P('M-50,-26 q25,8 50,0 q25,-8 50,0'));
  c.restore();
  if (redup) return; // hantaman yang dibutuhkan digambar sebagai belah ketupat
  for (let i = 0; i < butuh; i++) { const x = (i - (butuh - 1) / 2) * 24, y = -118 + Math.sin(t * 3) * 3; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + 8, y); c.lineTo(x, y + 10); c.lineTo(x - 8, y); c.closePath(); c.fillStyle = i < n ? '#ffcf5a' : 'rgba(26,16,22,.82)'; c.strokeStyle = i < n ? INK : '#ffcf5a'; c.lineWidth = 2.6; c.fill(); c.stroke(); }
}

/** Fajar palsu: ufuk timur memerah sebelum waktunya. `u` 0..1. */
export function fajarPalsu(c: C2, w: number, h: number, u: number, t: number) {
  const g = c.createLinearGradient(0, h * 0.08, 0, h * 0.82); g.addColorStop(0, 'rgba(90,60,140,0)'); g.addColorStop(0.55, 'rgba(232,118,106,.82)'); g.addColorStop(1, 'rgba(255,216,148,.98)');
  c.save(); c.globalAlpha = u; c.fillStyle = g; c.fillRect(0, 0, w, h);
  glow(c, w * 0.8, h * 0.66, 420, 'rgba(255,224,150,.75)', u);
  c.globalCompositeOperation = 'lighter'; c.fillStyle = 'rgba(255,214,150,.10)';
  for (let i = 0; i < 7; i++) { const a = -2.9 + i * 0.44 + Math.sin(t * 0.7 + i) * 0.03; c.beginPath(); c.moveTo(w * 0.8, h * 0.68); c.lineTo(w * 0.8 + Math.cos(a) * 900, h * 0.68 + Math.sin(a) * 900); c.lineTo(w * 0.8 + Math.cos(a + 0.12) * 900, h * 0.68 + Math.sin(a + 0.12) * 900); c.fill(); }
  c.restore();
}

/** Arca yang belum ada: relung candi keseribu menunggu di arena terakhir. */
export function candiKeseribu(c: C2) {
  const batu = mat('#8c8696', '#403a4c');
  for (const [w, y, t] of [[236, 8, 34], [196, -26, 28]] as const) cel(c, P(`M${-w},${y} L${-w + 8},${y - t} L${w - 8},${y - t} L${w},${y}Z`), batu, 2.6, -6, -8);
  cel(c, P('M-132,-52 L-124,-286 L124,-286 L132,-52Z'), batu, 2.8, -16, -8);
  cel(c, P('M-62,-54 L-62,-200 C-52,-262 52,-262 62,-200 L62,-54Z'), mat('#2a2438', '#14101f'), 2.6, 0, -4);
  cel(c, P('M-82,-196 C-70,-290 70,-290 82,-196 L68,-196 C54,-256 -54,-256 -68,-196Z'), mat('#c9a86a', '#6e5430'), 2.4, -4, -5); // ambang kala
  for (const [w, y] of [[150, -286], [112, -326], [76, -362]] as const) {
    cel(c, P(`M${-w},${y} L${-w + 12},${y - 30} L${w - 12},${y - 30} L${w},${y}Z`), batu, 2.4, -8, -6);
    c.fillStyle = '#8c8696'; c.strokeStyle = INK; c.lineWidth = 2; for (let k = 0; k <= 4; k++) { ratna(c, -w + 18 + k * (w - 18) / 2, y - 29, 8); c.stroke(); }
  }
}
