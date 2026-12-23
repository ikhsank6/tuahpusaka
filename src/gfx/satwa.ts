import { TAU } from '../core/math.ts';
import { INK, cel, col, isOverride, limbPath, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const LORENG = { bulu: mat('#e6923c', '#9a4a22'), perut: mat('#fbeccd', '#c79a72'), gelap: mat('#b8662a', '#6f3219'), garis: INK, mata: '#ffe45e' };
/** Harimau kumbang: hitam legam, lorengnya hanya terlihat samar. */
const KUMBANG: typeof LORENG = { bulu: mat('#4a4358', '#16121f'), perut: mat('#5d5570', '#262033'), gelap: mat('#2c2638', '#0d0a14'), garis: '#3e374c', mata: '#ffd24a' };
let { bulu: BULU, perut: PERUT, gelap: GELAP, garis: GARIS, mata: MATA } = LORENG;
/** Kumbang pendamping Datuk Panglima. */
export function kumbang(c: C2, t: number, st: string, laju: number) { ({ bulu: BULU, perut: PERUT, gelap: GELAP, garis: GARIS, mata: MATA } = KUMBANG); maung(c, t, st, laju); ({ bulu: BULU, perut: PERUT, gelap: GELAP, garis: GARIS, mata: MATA } = LORENG); }
/** Dua ruas kaki; sudut diukur dari arah bawah, positif ke depan. */
function kaki(c: C2, x: number, y: number, a: number, b: number, belakang: boolean, jauh: boolean) {
  const L = belakang ? 32 : 30, kx = x + Math.sin(a) * L, ky = y + Math.cos(a) * L, fx = kx + Math.sin(a + b) * 32, fy = ky + Math.cos(a + b) * 32, m = jauh ? GELAP : BULU;
  cel(c, limbPath({ x: kx, y: ky }, { x: fx, y: fy }, 7, 6), m, 2.4, -2, -1); cel(c, limbPath({ x, y }, { x: kx, y: ky }, belakang ? 16 : 13, 8, 2), m, 2.4, -3, -2);
  const p = new Path2D(); p.ellipse(fx + 5, fy + 2, 11, 6.5, 0, 0, TAU); cel(c, p, jauh ? GELAP : PERUT, 2.2, -1, -2);
}
/** Maung Sancang, menghadap kanan, kaki di y = 0. */
export function maung(c: C2, t: number, st: string, laju: number) {
  const siap = st === 'wind' ? 1 : 0, terkam = st === 'act' || st === 'air' || st === 'dead' ? 1 : 0, lari = !siap && !terkam ? Math.min(1, laju / 120) : 0, g = t * (6 + lari * 9), napas = Math.sin(t * 3.2) * 1.4;
  const A = (ph: number, amp: number) => Math.sin(g + ph) * amp * lari, turun = siap * 17;
  c.save(); c.translate(0, -58 + turun + Math.abs(Math.sin(g)) * -7 * lari); if (terkam) c.rotate(-0.16); if (siap) { c.translate(-10, 0); c.rotate(0.1); }
  const dp = (ph: number, jauh: boolean) => { if (terkam) kaki(c, 48, 4, 1.15 - (jauh ? 0.25 : 0), 0.25, false, jauh); else kaki(c, 46, 4, 0.12 + siap * 0.75 + A(ph, 0.8), -0.14 - siap * 0.95 - Math.max(0, Math.cos(g + ph)) * 0.9 * lari, false, jauh); };
  const bl = (ph: number, jauh: boolean) => { if (terkam) kaki(c, -48, 2, -1.05 + (jauh ? 0.25 : 0), -0.2, true, jauh); else kaki(c, -48, 0, 0.42 + siap * 0.6 + A(ph, 0.8), -0.72 - siap * 0.8 - Math.max(0, Math.cos(g + ph)) * 0.5 * lari, true, jauh); };
  dp(2.4, true); bl(5.2, true);
  // ekor
  const w = Math.sin(t * 5) * 10; const ekor = new Path2D(`M-62,-10 C-92,-14 -108,${-30 + w} -128,${-44 + w} C-134,${-50 + w} -142,${-44 + w} -138,${-36 + w} C-118,${-20 + w} -96,2 -62,4Z`); cel(c, ekor, BULU, 2.4, -1, -3);
  const badan = new Path2D(`M-70,-8 C-74,-30 -48,-34 -22,${-30 + napas} C6,${-27 + napas} 30,-38 52,-34 C70,-30 72,-4 60,12 C44,24 18,20 -8,18 C-30,18 -52,26 -64,14 C-70,8 -70,0 -70,-8Z`); cel(c, badan, BULU, 3, -3, -8);
  if (!isOverride()) { c.save(); c.clip(badan); c.fillStyle = PERUT.lit; c.beginPath(); c.ellipse(4, 26, 62, 13, 0, 0, TAU); c.fill(); c.strokeStyle = GARIS; c.lineCap = 'round'; c.lineWidth = 5; for (let i = 0; i < 7; i++) { const x = -56 + i * 17; c.beginPath(); c.moveTo(x, -38); c.quadraticCurveTo(x + 9, -20, x + 1 + (i % 2) * 6, -4); c.stroke(); } c.restore(); }
  dp(0, false); bl(3.1, false);
  // kepala
  c.translate(74, -30 + siap * 10 + napas); c.rotate(terkam ? 0.12 : -0.05 + siap * 0.12);
  cel(c, new Path2D('M-16,-18 C-22,-34 -10,-38 -2,-26Z M12,-24 C16,-38 28,-34 22,-18Z'), BULU, 2.2, -1, -2);
  const buka = st === 'act' || st === 'wind' ? 9 : 0, kepala = new Path2D('M-24,2 C-28,-22 -4,-32 12,-28 C26,-24 32,-12 36,-4 C44,-2 48,4 44,11 C36,17 18,18 6,20 C-10,22 -22,16 -24,2Z');
  if (buka) cel(c, new Path2D(`M4,14 C16,14 30,12 38,10 C36,${20 + buka} 22,${26 + buka} 8,${22 + buka}Z`), mat('#8a2030', '#4a0f1c'), 2.4, 0, 0);
  cel(c, kepala, BULU, 2.8, -3, -5); cel(c, new Path2D('M14,4 C24,-2 40,0 44,8 C38,15 24,16 14,15 C8,13 9,7 14,4Z'), PERUT, 1.6, -1, -2);
  if (isOverride()) { c.restore(); return; }
  c.fillStyle = col('#fff6e0'); if (buka) { c.fill(new Path2D(`M34,12 L32,24 L28,13Z M20,15 L19,24 L15,15Z M30,${22 + buka} L28,${13 + buka} L25,${23 + buka}Z`)); }
  c.strokeStyle = GARIS; c.lineCap = 'round'; c.lineWidth = 3.6; c.stroke(new Path2D('M-4,-27 L-2,-17 M5,-29 L7,-18 M14,-27 L15,-18 M-22,-4 L-12,-3 M-22,6 L-13,4'));
  c.fillStyle = INK; c.fill(new Path2D('M38,-3 L47,1 L40,6Z')); c.beginPath(); c.moveTo(12, -8); c.quadraticCurveTo(20, -15, 27, -7); c.quadraticCurveTo(19, -4, 12, -8); c.fill(); c.fillStyle = MATA; c.beginPath(); c.ellipse(20, -8.4, 4, 2.6, 0.2, 0, TAU); c.fill(); c.fillStyle = INK; c.fillRect(20, -11, 1.8, 5);
  c.restore();
}
