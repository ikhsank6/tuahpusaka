import { TAU, lerp } from '../core/math.ts';
import { INK, cel, col, isOverride, limbPath, mat, ribbon, smoothPath, type Mat } from './ink.ts';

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

// ───────────── Maung gaib: roh harimau yang berlari dan mengaum, menghadap kanan, telapak di y = 0
export interface RupaMaung { bulu: Mat; perut: Mat; jauh: Mat; loreng: string; mata: string; aura: string }
export const MAUNG_GINENG: RupaMaung = { bulu: mat('#ffab3d', '#c4541c'), perut: mat('#fff6da', '#e0b884'), jauh: mat('#b8501e', '#6b2616'), loreng: '#2a0f1c', mata: '#eaff5a', aura: '#b8f23e' };
export const MAUNG_BODAS: RupaMaung = { bulu: mat('#f6fbff', '#a8c4e2'), perut: mat('#ffffff', '#c6d8ec'), jauh: mat('#8fb0d4', '#5b7cac'), loreng: '#2b2350', mata: '#ffd35e', aura: '#7fd0ff' };
const tengkorak = new Path2D('M-36,8 C-46,-20 -24,-46 6,-43 C22,-42 32,-33 40,-22 C54,-21 69,-14 70,-3 C69,7 57,10 45,11 C31,13 21,17 11,24 C-6,33 -30,28 -36,8Z'), rahang = new Path2D('M-14,20 C4,28 26,31 48,36 C58,40 55,51 43,54 C18,59 -12,52 -24,28Z');
const rongga = new Path2D('M4,18 L58,4 L51,42 L4,40Z'), lidah = new Path2D('M10,38 C20,26 36,27 47,33 C42,43 24,47 10,42Z'), taringAtas = new Path2D('M61,6 C61,18 57,27 51,33 C51,22 49,14 47,9Z M41,11 L37,22 L32,13Z M30,14 L26,22 L22,17Z'), taringBawah = new Path2D('M49,37 C49,28 46,20 42,16 C40,24 38,30 37,35Z M33,34 L30,26 L26,33Z');
const cambang = new Path2D('M-26,-2 L-50,2 L-36,11 L-56,22 L-36,24 L-48,40 L-26,34 L-28,50 L-8,36 L-2,46 L8,27 C-6,24 -18,14 -26,-2Z'), moncong = new Path2D('M28,-2 C40,-13 62,-13 69,-3 C68,7 56,10 45,11 C36,12 28,15 21,18 C16,10 20,3 28,-2Z'), telinga = new Path2D('M-30,-24 C-46,-48 -34,-64 -20,-56 C-10,-52 -6,-44 -6,-34Z');
const matanya = new Path2D('M10,-22 C20,-28 30,-23 36,-14 C27,-11 16,-13 10,-22Z'), alis = new Path2D('M4,-29 C18,-35 31,-29 40,-16 L36,-14 C28,-23 18,-26 8,-22Z'), lorengMuka = new Path2D('M-8,-44 L4,-28 L4,-43Z M8,-44 L15,-32 L18,-41Z M-38,-12 L-14,-10 L-37,-3Z M-34,6 L-14,3 L-28,14Z M-22,-32 L-8,-22 L-14,-37Z');
export function maungGaib(c: C2, t: number, fase: number, q: RupaMaung) {
  const g = t * 15 + fase, k = Math.sin(g), lengkung = Math.max(0, -k), naik = Math.max(0, Math.cos(g)) * 14; c.save(); c.translate(0, -naik); c.lineJoin = 'round';
  // ekor angin di belakang badan
  c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const y = -112 + i * 19, l = 120 + ((i * 53) % 90) + Math.sin(t * 19 + i * 2) * 26, x = -70 + (i % 3) * 12; c.fillStyle = q.aura; c.save(); c.globalAlpha *= 0.42 - i * 0.04; c.beginPath(); c.moveTo(x, y - 9); c.quadraticCurveTo(x - l * 0.5, y - 6 + Math.sin(t * 14 + i) * 9, x - l, y + Math.sin(t * 12 + i) * 13); c.quadraticCurveTo(x - l * 0.5, y + 9, x, y + 9); c.fill(); c.restore(); } c.restore();
  const tungkai = (x: number, y: number, a: number, tekuk: number, belakang: boolean, jauh: boolean) => {
    const p = { x, y }, L = belakang ? 46 : 42, lu = { x: x + Math.sin(a) * L, y: y + Math.cos(a) * L }, b = a + tekuk, te = { x: lu.x + Math.sin(b) * 42, y: lu.y + Math.cos(b) * 42 }, m = jauh ? q.jauh : q.bulu;
    cel(c, limbPath(lu, te, 12, 8.5), m, 2.6, -3, -2); cel(c, limbPath(p, lu, belakang ? 27 : 21, 12.5, 3), m, 2.6, -5, -5);
    c.save(); c.translate(te.x, te.y); c.rotate(clampSudut(Math.PI / 2 - b) * 0.55); cel(c, new Path2D('M-11,-8 C-14,2 -11,10 -2,10 L17,10 C25,9 25,0 18,-4 C10,-9 -2,-13 -11,-8Z'), jauh ? q.jauh : q.perut, 2.4, -1.5, -2.5);
    c.fillStyle = '#fffdf0'; c.strokeStyle = INK; c.lineWidth = 1.6; for (const [cx, cy] of [[20, -1], [18, 5], [12, 9]] as const) { c.beginPath(); c.moveTo(cx, cy - 3); c.quadraticCurveTo(cx + 9, cy - 1, cx + 11, cy + 6); c.quadraticCurveTo(cx + 4, cy + 4, cx - 1, cy + 3); c.closePath(); c.stroke(); c.fill(); } c.restore();
    if (!jauh && !isOverride()) { c.save(); c.clip(limbPath(p, lu, belakang ? 27 : 21, 12.5, 3)); c.fillStyle = q.loreng; for (let i = 0; i < 3; i++) { const u = 0.3 + i * 0.27, X = lerp(p.x, lu.x, u), Y = lerp(p.y, lu.y, u); c.save(); c.translate(X, Y); c.rotate(-a); c.beginPath(); c.moveTo(-30, -6); c.quadraticCurveTo(-8, 1, 8, 1); c.quadraticCurveTo(-8, 5, -30, 3); c.fill(); c.restore(); } c.restore(); }
  };
  const depan = (f: number, jauh: boolean) => { const s = Math.sin(g + f); tungkai(56, -74, 0.32 + s * 0.98, s > 0 ? 0.32 : 0.32 + s * 1.25, false, jauh); }, blkg = (f: number, jauh: boolean) => { const s = Math.sin(g + f); tungkai(-62, -74, -0.12 - s * 1.0, s > 0 ? -0.42 : -0.72 - s * 0.2, true, jauh); };
  depan(-0.55, true); blkg(-0.5, true);
  const ekor = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return { x: -84 - u * 118, y: -96 - Math.sin(u * 3.4 + t * 9 + fase) * 30 * u - u * 26 }; }); cel(c, ribbon(ekor, (u) => 9 - u * 2.4), q.bulu, 2.6, -1, -3); if (!isOverride()) for (const i of [3, 5, 7]) cel(c, ribbon(ekor.slice(i, i + 2), () => 7.4), mat(q.loreng, q.loreng), 0, 0, 0);
  const badan = smoothPath([{ x: 86, y: -112 }, { x: 52, y: -118 }, { x: -4, y: -106 - lengkung * 18 }, { x: -58, y: -114 - lengkung * 4 }, { x: -92, y: -96 }, { x: -92, y: -66 }, { x: -50, y: -54 - lengkung * 12 }, { x: 0, y: -50 - lengkung * 14 }, { x: 50, y: -42 }, { x: 88, y: -62 }]);
  cel(c, badan, q.bulu, 3, -5, -9);
  if (!isOverride()) {
    c.save(); c.clip(badan); c.fillStyle = q.perut.lit; c.beginPath(); c.ellipse(2, -40 - lengkung * 13, 84, 15, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(86, -58, 26, 24, 0.5, 0, TAU); c.fill(); c.fillStyle = q.loreng;
    for (let i = 0; i < 9; i++) { const x = -82 + i * 17.5, l = 38 + ((i * 7) % 4) * 8, y = -122 - lengkung * 14; c.beginPath(); c.moveTo(x - 5, y); c.bezierCurveTo(x + 9, y + l * 0.5, x + 5, y + l * 0.8, x - 3, y + l + 8); c.bezierCurveTo(x - 1, y + l * 0.7, x - 6, y + l * 0.4, x - 13, y); c.fill(); if (i % 2) { c.beginPath(); c.moveTo(x + 2, -46 - lengkung * 13); c.quadraticCurveTo(x + 9, -62, x + 3, -76); c.quadraticCurveTo(x - 1, -60, x - 6, -46 - lengkung * 13); c.fill(); } } c.restore();
  }
  blkg(0, false); depan(0, false);
  c.translate(104, -112 + k * 4); c.rotate(-0.06 + k * 0.07); c.scale(1.06, 1.06);
  cel(c, telinga, q.bulu, 2.6, -2, -3); cel(c, cambang, q.perut, 2.6, -3, -4); cel(c, rahang, q.perut, 2.8, -2, -4);
  if (!isOverride()) { c.fillStyle = '#5a1024'; c.fill(rongga); c.fillStyle = '#ff7a86'; c.fill(lidah); }
  cel(c, tengkorak, q.bulu, 3, -4, -7); cel(c, moncong, q.perut, 0, -1, -3); if (isOverride()) { c.restore(); return; }
  c.strokeStyle = INK; c.lineWidth = 2.2; c.fillStyle = '#fffdf2'; for (const p of [taringAtas, taringBawah]) { c.stroke(p); c.fill(p); }
  c.fillStyle = q.loreng; c.fill(lorengMuka); c.fillStyle = INK; c.fill(new Path2D('M58,-15 C66,-15 73,-9 71,-3 C64,0 59,-6 58,-15Z')); c.fill(alis); c.save(); c.shadowColor = q.mata; c.shadowBlur = 12; c.fillStyle = q.mata; c.fill(matanya); c.restore(); c.fillStyle = INK; c.beginPath(); c.ellipse(25, -18, 2, 4.4, -0.2, 0, TAU); c.fill();
  c.strokeStyle = INK; c.lineWidth = 1.8; c.lineCap = 'round'; c.stroke(new Path2D('M44,-17 L49,-11 M39,-13 L44,-8')); c.restore();
}
const clampSudut = (a: number) => Math.max(-1.6, Math.min(1.6, a));
