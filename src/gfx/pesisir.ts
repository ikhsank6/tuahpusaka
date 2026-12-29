/** Pesisir selatan Medang Kamulan: laut, karang, perahu yang ditinggal, dan dapur sang raja. */
import { TAU, mix, pick, range, type Rng } from '../core/math.ts';
import { FIRE, flame } from './fx.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;

/** Awan yang tertiup angin laut, dengan celah terang di atas cakrawala. */
const AWAN_MEDANG = [
  new Path2D('M0,0 H1280 V152 C1120,177 1050,117 913,140 C797,161 754,213 617,212 C457,211 362,165 230,174 C142,179 82,223 0,201 Z'),
  new Path2D('M0,214 C104,239 211,199 303,215 C412,234 429,278 585,283 C431,302 363,269 236,273 C118,275 72,301 0,296 Z'),
  new Path2D('M1280,215 C1153,191 1121,234 1000,253 C893,270 839,254 784,280 C930,296 1006,278 1111,289 C1176,296 1228,327 1280,313 Z'),
  new Path2D('M0,342 C150,332 223,377 389,376 C317,399 242,398 147,385 C86,376 49,382 0,387 Z M1280,357 C1160,345 1089,381 970,388 C1090,400 1192,383 1280,405 Z'),
];
export function awanMedang(c: C2, w: number, h: number) {
  c.save(); c.scale(w / 1280, h / 720);
  const g = c.createLinearGradient(0, 76, 0, 405);
  g.addColorStop(0, '#172943'); g.addColorStop(0.55, '#334b60'); g.addColorStop(1, 'rgba(105,124,123,.42)');
  c.fillStyle = g;
  for (const p of AWAN_MEDANG) c.fill(p);
  c.restore();
}
/** Hamparan laut dengan kilau mendatar yang memadat ke cakrawala. */
export function laut(c: C2, r: Rng, w: number, y: number, h: number, atas: string, bawah: string, kilau: string[], n: number) {
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, atas); g.addColorStop(1, bawah); c.fillStyle = g; c.fillRect(0, y, w, h + 400);
  for (let i = 0; i < n; i++) { const u = r() ** 1.5; c.fillStyle = pick(r, kilau); c.globalAlpha = range(r, 0.2, 0.75); c.fillRect(r() * w, y + 3 + u * (h - 6), range(r, 18, 60) * (1 + u * 1.4), 1.6 + u * 1.6); } c.globalAlpha = 1;
}
/** Barisan ombak pecah yang datang ke pantai. */
export function buih(c: C2, r: Rng, w: number, y: number, warna: string) {
  c.strokeStyle = warna; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { c.lineWidth = 5 - k; c.globalAlpha = 0.9 - k * 0.22; c.beginPath(); const f = range(r, 0, 6); for (let x = 0; x <= w; x += 16) { const v = y - k * 15 + Math.sin(x / w * TAU * 5 + f) * 4 + Math.sin(x / w * TAU * 13 + f) * 2; x ? c.lineTo(x, v) : c.moveTo(x, v); } c.stroke(); } c.globalAlpha = 1;
}
/** Pulau karang tegak dengan semak di puncaknya. */
export function karang(c: C2, r: Rng, x: number, y: number, w: number, h: number, gelap: string, terang: string, daun: string) {
  const n = 7, ka: [number, number][] = [], ki: [number, number][] = []; for (let i = 0; i <= n; i++) { const u = i / n, L = w * 0.5 * (1 - u * 0.34 + (u < 0.14 ? -0.1 : 0)); ki.push([x - L * range(r, 0.88, 1.08), y - h * u]); ka.push([x + L * range(r, 0.88, 1.08), y - h * u]); }
  const p = new Path2D(); ki.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.quadraticCurveTo(x, y - h * 1.12, ...ka[n]!); for (let i = n - 1; i >= 0; i--) p.lineTo(...ka[i]!); p.closePath(); c.fillStyle = gelap; c.fill(p); c.save(); c.clip(p); c.fillStyle = terang; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x - w, y - h * 1.3); c.lineTo(x - w * 0.02, y - h * 1.3); c.lineTo(x - w * 0.16, y - h * 0.7); c.lineTo(x - w * 0.06, y - h * 0.4); c.lineTo(x - w * 0.2, y); c.fill(); c.strokeStyle = gelap; c.lineWidth = Math.max(1.6, w * 0.014); for (let i = 0; i < 6; i++) { const a = x + range(r, -0.42, 0.36) * w; c.beginPath(); c.moveTo(a, y - h * range(r, 0.6, 1)); c.lineTo(a + range(r, -6, 6), y - h * range(r, 0.05, 0.4)); c.stroke(); } c.restore();
  c.fillStyle = daun; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + range(r, -0.36, 0.36) * w, y - h * range(r, 0.98, 1.1), w * range(r, 0.06, 0.13), 0, TAU); c.fill(); }
}
/** Jukung bercadik. `layar` kosong berarti tiangnya telanjang. */
export function jukung(c: C2, x: number, y: number, w: number, m: { lit: string; shade: string }, miring = 0, layar?: { lit: string; shade: string }) {
  c.save(); c.translate(x, y); c.rotate(miring); const s = w / 200; c.scale(s, s);
  cel(c, new Path2D('M-6,-8 L-3,-190 L3,-190 L7,-8Z'), m, 2.4, -2, 0); if (layar) cel(c, new Path2D('M6,-186 C70,-150 96,-90 92,-34 C62,-44 30,-46 6,-42Z'), layar, 2.6, -8, -5); else { c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -186); c.quadraticCurveTo(50, -84, 94, -34); c.moveTo(0, -186); c.quadraticCurveTo(-40, -90, -88, -34); c.stroke(); }
  cel(c, new Path2D('M-112,-46 C-92,-34 -72,-28 0,-28 C72,-28 92,-34 116,-52 C108,-20 84,0 56,2 L-54,2 C-84,0 -104,-18 -112,-46Z'), m, 2.8, -4, -8); c.strokeStyle = '#e9d8b0'; c.lineWidth = 4; c.stroke(new Path2D('M-98,-32 C-72,-20 72,-20 100,-36')); c.fillStyle = '#e9d8b0'; c.beginPath(); c.arc(92, -30, 5, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(93, -30, 2.4, 0, TAU); c.fill();
  cel(c, new Path2D('M-78,8 C-40,16 60,16 96,2 L94,11 C60,24 -44,24 -80,16Z'), m, 2.2, 0, -3); c.strokeStyle = m.shade; c.lineWidth = 5; c.beginPath(); c.moveTo(-46, -20); c.lineTo(-52, 14); c.moveTo(44, -20); c.lineTo(52, 12); c.stroke(); c.restore();
}
/** Batu karang rendah di pasir, dengan teritip pucat. */
export function batuKarang(c: C2, r: Rng, w: number, h: number, m: { lit: string; shade: string }) {
  const p = new Path2D(), n = 8; for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI, k = i === 0 || i === n ? 1 : range(r, 0.8, 1.14); p.lineTo(Math.cos(a) * w * 0.5 * k, Math.sin(a) * h * k); } p.lineTo(w * 0.44, 10); p.lineTo(-w * 0.44, 10); p.closePath(); cel(c, p, m, 2.4, -w * 0.05, -h * 0.13); c.save(); c.clip(p); c.fillStyle = mix(m.lit, '#ffffff', 0.4); for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(range(r, -0.45, 0.45) * w, -h * range(r, 0, 0.32), range(r, 1.6, 3.6), 0, TAU); c.fill(); } c.restore();
}
/** Jala yang dijemur dan ditinggal: rumahnya kosong, pemiliknya tidak pulang. */
export function jemuranJala(c: C2) {
  const k = mat('#8a6a48', '#3a2a28'); for (const x of [-120, 0, 120]) cel(c, new Path2D(`M${x - 5},6 L${x - 4},-150 L${x + 4},-150 L${x + 5},6Z`), k, 2, -2, 0); cel(c, new Path2D('M-134,-148 L134,-154 L134,-146 L-134,-140Z'), k, 2, 0, -3); const p = new Path2D('M-120,-144 L120,-149 C112,-90 96,-60 60,-52 C20,-34 -20,-70 -58,-44 C-94,-30 -112,-80 -120,-144Z'); c.save(); c.clip(p); c.strokeStyle = 'rgba(226,220,196,.72)'; c.lineWidth = 1.5; for (let i = -22; i < 24; i++) { c.beginPath(); c.moveTo(i * 13, -156); c.lineTo(i * 13 + 90, -26); c.moveTo(i * 13, -156); c.lineTo(i * 13 - 90, -26); c.stroke(); } c.restore(); c.strokeStyle = '#efe6c8'; c.lineWidth = 2.4; c.stroke(p); c.fillStyle = '#c9893f'; for (const [x, y] of [[-96, -48], [-58, -44], [-18, -54], [22, -46], [60, -52], [94, -72]] as const) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
}
/** Dapur istana di tepi laut: periuk raksasa di atas tungku batu, diapit payung raja. */
export function dapurRaja(c: C2, r: Rng) {
  const batu = mat('#51545e', '#212638'), besi = mat('#373c4a', '#151923'), emas = mat('#c39755', '#674629'), merah = mat('#79313a', '#3b1926'), kayu = mat('#6b4a34', '#2c1c1e');
  for (const x of [-236, 236]) { cel(c, new Path2D(`M${x - 5},8 L${x - 4},-330 L${x + 4},-330 L${x + 5},8Z`), kayu, 2.2, -2, 0); for (const [y, w, m] of [[-262, 78, merah], [-316, 54, merah], [-360, 32, emas]] as const) { cel(c, new Path2D(`M${x - w},${y} Q${x},${y - w * 0.95} ${x + w},${y} L${x + w - 5},${y + 13} Q${x},${y + 2} ${x - w + 5},${y + 13}Z`), m, 2.4, -5, -5); c.strokeStyle = '#dba545'; c.lineWidth = 2.6; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * w * 0.27, y + 9); c.lineTo(x + i * w * 0.27, y + 21); c.stroke(); } } }
  for (const [x, w, h] of [[-128, 116, 92], [128, 124, 100], [0, 144, 64]] as const) { c.save(); c.translate(x, 0); batuKarang(c, r, w, h, batu); c.restore(); }
  const perut = new Path2D('M-153,-198 C-185,-118 -139,-58 -73,-46 Q0,-36 73,-46 C139,-58 185,-118 153,-198Z');
  cel(c, perut, besi, 3.2, -14, -8);
  c.save(); c.clip(perut);
  const pantul = c.createLinearGradient(0, -146, 0, -42);
  pantul.addColorStop(0, 'rgba(170,93,63,0)'); pantul.addColorStop(1, 'rgba(197,104,53,.63)');
  c.fillStyle = pantul; c.fill(perut);
  c.strokeStyle = 'rgba(137,150,160,.26)'; c.lineWidth = 2;
  c.stroke(new Path2D('M-141,-180 C-157,-142 -142,-101 -118,-84 M-132,-193 C-151,-149 -131,-109 -104,-95 M146,-163 Q150,-118 124,-100'));
  c.strokeStyle = '#8b6852'; c.lineWidth = 3;
  c.stroke(new Path2D('M-163,-150 Q0,-114 163,-150 M-157,-129 Q0,-93 157,-129'));
  for (let i = -4; i <= 4; i++) {
    const x = i * 29, y = -123 - i * i * 0.92;
    cel(c, new Path2D(`M${x},${y - 6} l7,6 l-7,6 l-7,-6 Z`), emas, 1.8, -1, -2);
  }
  c.restore();
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1);
    cel(c, new Path2D('M151,-158 C205,-169 213,-112 157,-110 L153,-123 C187,-123 194,-153 152,-145Z'), besi, 3, -2, -3);
    c.restore();
  }
  cel(c, new Path2D('M-170,-210 Q0,-234 170,-210 L166,-191 Q0,-176 -166,-191 Z'), besi, 3, 0, -5);
  cel(c, new Path2D('M-155,-210 Q0,-227 155,-210 Q0,-186 -155,-210Z'), mat('#2c242a', '#15161f'), 2, -12, -6);
  c.strokeStyle = '#ac8164'; c.lineWidth = 2.3;
  c.stroke(new Path2D('M-157,-198 Q0,-180 158,-198'));
  cel(c, new Path2D('M66,-205 L113,-330 L126,-326 L82,-204Z'), kayu, 2.2, -2, -1);
}

/** Uap tipis dari bibir periuk dan api di sela batu tungku. */
export function uapDapur(c: C2, t: number) {
  c.save();
  for (const [x, h, seed] of [[-31, 39, 3], [-2, 48, 6], [25, 44, 1]] as const) {
    c.save(); c.translate(x, 2); flame(c, h, t, seed, FIRE); c.restore();
  }
  const g = c.createLinearGradient(0, -207, 0, -352);
  g.addColorStop(0, 'rgba(234,188,145,.34)'); g.addColorStop(1, 'rgba(201,215,218,0)');
  c.fillStyle = g;
  for (const x of [-71, -14, 47]) {
    const angin = 12 * Math.sin(t * 1.6 + x * 0.03);
    c.beginPath(); c.moveTo(x - 7, -207);
    c.bezierCurveTo(x + 28, -248, x - 40 + angin, -276, x + 45, -352);
    c.bezierCurveTo(x - 5 + angin, -277, x + 55, -245, x + 9, -207); c.fill();
  }
  c.restore();
}
