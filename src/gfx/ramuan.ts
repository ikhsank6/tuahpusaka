import { TAU, clamp } from '../core/math.ts';
import { glow } from './fx.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const TANAH = mat('#d9824a', '#8f4324'), DAUN = mat('#7fc85a', '#3c7a3a'), KAIN = mat('#d8382f', '#8e1f22');
const badan = new Path2D('M-9 -50C-10 -44 -12 -41 -18 -37C-30 -30 -33 -10 -20 -2C-12 1 12 1 20 -2C33 -10 30 -30 18 -37C12 -41 10 -44 9 -50Z');
const cucuk = new Path2D('M18 -30C28 -32 32 -40 38 -47L46 -42C42 -31 36 -20 24 -17Z');
const bibir = new Path2D('M-14 -56H14L11 -48H-11Z'), ikat = new Path2D('M-12 -46H12L13 -40H-13ZM11 -44L24 -36L17 -33L12 -40Z');
const daun = [new Path2D('M0 -54C-14 -58 -20 -68 -18 -78C-6 -76 0 -66 0 -54Z'), new Path2D('M0 -54C12 -56 21 -64 22 -74C10 -74 1 -66 0 -54Z')];

/** Kendi jamu: gerabah bercucuk, disumbat daun. Uapnya hijau, warna yang sama dengan pulihnya nyawa. */
export function kendi(c: C2, t: number, umur: number) {
  const k = clamp(umur * 5, 0, 1); glow(c, 0, -30, 84, 'rgba(155,232,106,.5)', k * (0.75 + Math.sin(t * 4) * 0.25));
  for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; c.globalAlpha = Math.sin(u * Math.PI) * 0.75 * k; c.fillStyle = '#c9ff9a'; c.beginPath(); c.ellipse(Math.sin(u * 5 + i * 2) * 9, -72 - u * 46, 5 * (1 - u * 0.5), 9 * (1 - u * 0.4), Math.sin(u * 5) * 0.5, 0, TAU); c.fill(); } c.globalAlpha = 1;
  for (const d of daun) cel(c, d, DAUN, 4, -3, -2); cel(c, cucuk, TANAH, 4.4, -3, -3); cel(c, badan, TANAH, 4.4, -6, -4); cel(c, bibir, TANAH, 4, -3, -2);
  c.strokeStyle = '#ffe2a8'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 8; i++) c.lineTo(-24 + i * 6, i % 2 ? -24 : -15); c.stroke();
  cel(c, ikat, KAIN, 3.4, -2, -2); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-17, -27, 3, 7, 0.4, 0, TAU); c.fill(); c.strokeStyle = INK;
}
