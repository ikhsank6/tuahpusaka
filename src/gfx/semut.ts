/** Semut Samudra: semut dari hikayat asal nama negeri, dibesarkan sampai setinggi pinggang. Menghadap kanan, kaki di y = 0. */
import { TAU } from '../core/math.ts';
import { INK, cel, isOverride, limbPath, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const P = (d: string) => new Path2D(d);
const CANGKANG = mat('#c2483a', '#5a1626'), JAUH = mat('#7a2a30', '#3a0f1e'), PERUT = mat('#8e2f38', '#3e0f20'), RAHANG = mat('#ffd38a', '#b0682a');
const perut = P('M-22,-46 C-34,-74 -76,-78 -92,-52 C-102,-32 -88,-14 -66,-14 C-44,-14 -26,-26 -22,-46Z'), dada = P('M-10,-50 C-4,-66 22,-68 34,-56 C42,-46 38,-34 26,-30 C10,-26 -12,-30 -10,-50Z'), ruas = P('M-26,-46 C-24,-58 -12,-58 -8,-48 C-8,-38 -20,-34 -26,-46Z');
const kepala = P('M34,-58 C40,-80 66,-86 82,-70 C92,-60 92,-44 82,-36 C68,-28 44,-32 36,-44 C33,-48 33,-54 34,-58Z');

/** Satu tungkai beruas dua dengan lutut menonjol di atas punggung. */
function tungkai(c: C2, x: number, fx: number, fy: number, jauh: boolean) {
  const lutut = { x: (x + fx) / 2 + (fx - x) * 0.16, y: -64 + fy * 0.5 }, m = jauh ? JAUH : CANGKANG;
  cel(c, limbPath(lutut, { x: fx, y: fy - 2 }, 4.6, 2.6), m, 2.2, -1, -1); cel(c, limbPath({ x, y: -42 }, lutut, 6, 4.6, 1), m, 2.2, -1.5, -1.5);
}

export function semut(c: C2, t: number, st: string, laju: number) {
  const siap = st === 'wind' ? 1 : 0, terkam = st === 'act' || st === 'air' ? 1 : 0, lari = siap || terkam ? 0 : Math.min(1, laju / 110), g = t * (7 + lari * 14);
  // tiga kaki melangkah bergantian dengan tiga yang lain, seperti semut sungguhan
  const kaki = (x: number, kedepan: number, fase: number, jauh: boolean) => { const s = Math.sin(g + fase) * lari; tungkai(c, x, x + kedepan + s * 17 + (terkam ? (kedepan > 0 ? 14 : -22) : 0) + (siap && kedepan > 0 ? -8 : 0), -Math.max(0, Math.cos(g + fase)) * 13 * lari - terkam * 12, jauh); };
  c.save(); c.translate(siap * -9, siap * 7 + Math.abs(Math.sin(g)) * -2.5 * lari); if (terkam) c.rotate(-0.12); if (siap) c.rotate(0.06);
  kaki(24, 40, 0, true); kaki(10, 2, Math.PI, true); kaki(-4, -40, 0, true);
  c.save(); c.translate(-22, -46); c.rotate(siap * 0.24 + Math.sin(t * 3) * 0.03); c.translate(22, 46);
  cel(c, perut, PERUT, 3, -5, -7);
  if (!isOverride()) { c.save(); c.clip(perut); c.strokeStyle = '#f0a04a'; c.lineWidth = 4; for (const x of [-42, -60, -77]) { c.beginPath(); c.moveTo(x + 4, -82); c.quadraticCurveTo(x - 9, -46, x + 5, -8); c.stroke(); } c.fillStyle = 'rgba(255,220,190,.55)'; c.beginPath(); c.ellipse(-62, -64, 16, 4.6, -0.12, 0, TAU); c.fill(); c.restore(); }
  c.restore();
  cel(c, ruas, CANGKANG, 2.4, -2, -3); cel(c, dada, CANGKANG, 2.8, -3, -6);
  if (!isOverride()) { c.strokeStyle = '#5a1626'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke(P('M10,-63 C6,-52 8,-42 14,-33')); c.fillStyle = 'rgba(255,220,190,.6)'; c.beginPath(); c.ellipse(12, -58, 11, 3, 0.05, 0, TAU); c.fill(); }
  kaki(26, 48, Math.PI, false); kaki(12, 8, 0, false); kaki(-2, -48, Math.PI, false);
  // kepala, rahang, dan sungut
  c.save(); c.translate(36, -52); c.rotate(siap * -0.2 + terkam * 0.1 + Math.sin(g) * 0.04 * lari); c.translate(-36, 52);
  const buka = siap ? 0.5 : terkam ? 0.05 : 0.2 + Math.sin(t * 5) * 0.05;
  for (const d of [-1, 1]) { c.save(); c.translate(80, -44 + d * 3); c.rotate(d * buka); cel(c, P(`M-6,${d * -4} C8,${d * 6} 24,${d * 8} 33,${d * -5} C28,${d * 1} 20,${d * -1} 15,${d * -3} L16,${d * -8} L9,${d * -4} L6,${d * -9} L1,${d * -4}Z`), RAHANG, 2.4, 0, -2); c.restore(); }
  for (const [d, m] of [[-1, JAUH], [1, CANGKANG]] as const) { const w = Math.sin(t * 6 + d) * 4 - siap * 8; cel(c, limbPath({ x: 74, y: -73 }, { x: 86 + d * 5, y: -98 + w * 0.4 }, 3, 2.4), m, 2, 0, -1); cel(c, limbPath({ x: 86 + d * 5, y: -98 + w * 0.4 }, { x: 110 + d * 5, y: -88 + w }, 2.4, 3.2), m, 2, 0, -1); }
  cel(c, kepala, CANGKANG, 3, -4, -6);
  if (!isOverride()) {
    c.fillStyle = 'rgba(255,220,190,.6)'; c.beginPath(); c.ellipse(57, -74, 11, 3.4, -0.2, 0, TAU); c.fill();
    c.fillStyle = INK; c.beginPath(); c.ellipse(72, -60, 10.5, 9, 0.34, 0, TAU); c.fill(); c.save(); c.shadowColor = '#ffd35e'; c.shadowBlur = 8; c.fillStyle = '#ffd35e'; c.beginPath(); c.ellipse(73, -59, 7.4, 6, 0.34, 0, TAU); c.fill(); c.restore(); c.fillStyle = '#fffbe0'; c.beginPath(); c.ellipse(70, -62, 2.6, 1.8, 0.3, 0, TAU); c.fill();
    c.fillStyle = INK; c.fill(P('M58,-73 C68,-76 80,-72 86,-62 L83,-61 C76,-67 68,-70 59,-69Z')); // kelopak tebal: tatapannya galak
  }
  c.restore(); c.restore();
}
