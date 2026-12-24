/** Pesisir selatan Medang Kamulan: laut, karang, perahu yang ditinggal, dan dapur sang raja. */
import { TAU, mix, pick, range, type Rng } from '../core/math.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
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
  const batu = mat('#6d7080', '#2c2d3c'), besi = mat('#565364', '#1f1c29'), emas = mat('#dba545', '#75441a'), merah = mat('#8c2330', '#3f0c1a'), kayu = mat('#6b4a34', '#2c1c1e');
  for (const x of [-236, 236]) { cel(c, new Path2D(`M${x - 5},8 L${x - 4},-330 L${x + 4},-330 L${x + 5},8Z`), kayu, 2.2, -2, 0); for (const [y, w, m] of [[-262, 78, merah], [-316, 54, merah], [-360, 32, emas]] as const) { cel(c, new Path2D(`M${x - w},${y} Q${x},${y - w * 0.95} ${x + w},${y} L${x + w - 5},${y + 13} Q${x},${y + 2} ${x - w + 5},${y + 13}Z`), m, 2.4, -5, -5); c.strokeStyle = '#dba545'; c.lineWidth = 2.6; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * w * 0.27, y + 9); c.lineTo(x + i * w * 0.27, y + 21); c.stroke(); } } }
  for (const [x, w, h] of [[-128, 116, 92], [128, 124, 100], [0, 110, 52]] as const) { c.save(); c.translate(x, 0); batuKarang(c, r, w, h, batu); c.restore(); } c.fillStyle = '#ff7a3a'; c.fill(new Path2D('M-66,4 C-60,-40 -30,-26 -22,-56 C-8,-30 6,-36 14,-62 C24,-34 52,-40 64,4Z')); c.fillStyle = '#ffd98a'; c.fill(new Path2D('M-36,4 C-30,-22 -12,-16 -4,-34 C6,-14 22,-20 34,4Z'));
  cel(c, new Path2D('M-150,-196 C-182,-120 -140,-58 -76,-46 L76,-46 C140,-58 182,-120 150,-196Z'), besi, 3.2, -14, -14); cel(c, new Path2D('M-166,-214 L166,-214 C174,-206 174,-192 166,-186 L-166,-186 C-174,-192 -174,-206 -166,-214Z'), besi, 3, 0, -8); for (const s of [-1, 1]) cel(c, new Path2D(`M${s * 150},-156 C${s * 206},-168 ${s * 206},-108 ${s * 156},-112 L${s * 154},-124 C${s * 186},-122 ${s * 184},-152 ${s * 152},-144Z`), besi, 2.6, -2, -4);
  c.strokeStyle = '#dba545'; c.lineWidth = 4; c.stroke(new Path2D('M-140,-138 C-60,-112 60,-112 140,-138')); c.fillStyle = '#dba545'; for (let i = -4; i <= 4; i++) { c.beginPath(); c.arc(i * 30, -120 - Math.abs(i) * 3.4, 6, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(230,222,224,.5)'; for (const [x, y, q] of [[-70, -236, 30], [-26, -258, 38], [28, -246, 34], [76, -234, 26], [0, -296, 26], [44, -300, 20]] as const) { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); } cel(c, new Path2D('M66,-214 L112,-330 L124,-326 L82,-210Z'), kayu, 2.2, -2, -1);
}
