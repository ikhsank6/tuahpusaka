import { TAU, clamp } from '../core/math.ts';
import { FIRE, flame, glow, type Fx } from './fx.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const acak = (a: number, b: number) => a + Math.random() * (b - a);
/** Garis petir pendek dari titik asal, dibuat sekali supaya tidak berdenyut. */
function ranting(sudut: number, l: number): Path2D {
  const p = new Path2D(), n = 5; p.moveTo(0, 0); let x = 0, y = 0;
  for (let i = 1; i <= n; i++) { const a = sudut + acak(-0.6, 0.6); x += Math.cos(a) * l / n; y += Math.sin(a) * l / n; p.lineTo(x, y); if (i === 3) { p.lineTo(x + Math.cos(a + 0.9) * l * 0.2, y + Math.sin(a + 0.9) * l * 0.2); p.moveTo(x, y); } }
  return p;
}

/** Ujung Pecut Amarasuli memecah udara. */
export function cambuk(fx: Fx, x: number, y: number, dir: number) {
  const garis = Array.from({ length: 7 }, (_, i) => ranting(i / 7 * TAU + acak(-0.2, 0.2), acak(105, 175))); fx.shake(8); fx.s.punchX = dir * 6;
  fx.add(0.28, (c, u) => {
    c.translate(x, y); glow(c, 0, 0, 170 * (1 - u * 0.4), '#ffe45a', 1 - u); c.globalAlpha = 1 - u ** 2; c.lineCap = c.lineJoin = 'round';
    for (const [w, q] of [[13, INK], [8, '#ffd21f'], [3.4, '#fffdf0']] as const) { c.strokeStyle = q; c.lineWidth = w * (1 - u * 0.7); for (const g of garis) c.stroke(g); }
    c.fillStyle = '#fffdf0'; c.beginPath(); c.arc(0, 0, 30 * (1 - u), 0, TAU); c.fill();
  });
  fx.ring(x, y, '#ffe27a', 175, 0.26, 1, 10);
}
/** Tawa yang mendorong udara: gelombang berlapis dari mulutnya. */
export function tawa(fx: Fx, x: number, y: number) {
  fx.shake(18); fx.s.aber = 1; fx.s.zoom = 0.05; for (const [r, l, w] of [[190, 0.34, 22], [280, 0.46, 14], [380, 0.6, 8]] as const) fx.ring(x, y, r === 280 ? '#ffd0dc' : '#ff5f86', r, l, 1, w); fx.ring(x, y + 105, '#ff5f86', 260, 0.45, 0.26, 18); fx.lines(x, y, '#ffc4d2', 24, 200, 0.4);
}
/** Mak Lampir menolak mati: jiwanya ditarik kembali dari tanah. */
export function bangkit(fx: Fx, x: number, y: number) {
  fx.s.invert = 0.07; fx.s.flash = 0.25; fx.s.flashColor = '#ff9ab4'; fx.shake(20); fx.ring(x, y, '#ff5f86', 420, 0.7, 1, 22);
  fx.burst(46, () => { const a = Math.random() * TAU, r = acak(180, 340); return { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.7, vx: -Math.cos(a) * r * 2.1, vy: -Math.sin(a) * r * 1.5, kind: 'ember', color: Math.random() < 0.6 ? '#ff6f91' : '#ffd0dc', size: acak(5, 10), life: acak(0.45, 0.8) }; });
}
const BONGKAH = new Path2D('M-30,6 L-24,-22 L-4,-33 L20,-26 L32,-4 L24,20 L2,30 L-20,24Z');
/** Bongkah bara yang jatuh dari kawah, digambar di ruang tanda tanah yang dipipihkan. */
export function bara(c: C2, t: number, u: number) {
  c.scale(1, 1 / 0.26); c.translate((1 - u ** 2) * 150, -30 - 660 * (1 - u ** 2)); c.globalAlpha = clamp(u * 4, 0, 1); glow(c, 0, 0, 130, 'rgba(255,110,40,.8)');
  c.save(); c.rotate(0.22); c.translate(0, 12); flame(c, 138, t * 1.6, 2, FIRE); c.restore(); c.rotate(t * 3.4); cel(c, BONGKAH, mat('#6a5a5e', '#2a2028'), 2.4, -4, -5);
  c.lineCap = c.lineJoin = 'round'; const r = new Path2D('M-22,-8 L-8,-14 L-2,2 L12,-2 L22,8 M-2,2 L-8,18'); for (const [w, q] of [[6, '#ff5a22'], [2.4, '#ffe0a0']] as const) { c.lineWidth = w; c.strokeStyle = q; c.stroke(r); }
}
const SABIT = new Path2D('M-34,0 C4,-14 22,-62 10,-122 C44,-84 54,-26 34,0Z');
/** Gaung tawa yang menjalar di tanah: tiga sabit suara, yang terdepan paling pekat. */
export function gaung(c: C2, d: number, t: number, sisa: number, warna = '#ff5f86', rgb = '255,90,130') {
  c.scale(d, 1); const k = clamp(t * 9, 0, 1) * clamp(sisa * 5, 0, 1); glow(c, 0, -56, 130, `rgba(${rgb},.6)`, k);
  for (let i = 2; i >= 0; i--) { c.save(); c.translate(-i * 34, 0); const s = (1 - i * 0.17) * (0.94 + Math.sin(t * 26 + i) * 0.06); c.scale(s, s * k); c.globalAlpha = 1 - i * 0.3; c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(SABIT); c.fillStyle = warna; c.fill(SABIT); c.save(); c.clip(SABIT); c.translate(12, 4); c.fillStyle = '#ffe3ea'; c.fill(SABIT); c.restore(); c.restore(); }
}
