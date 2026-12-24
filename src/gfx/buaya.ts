/** Buaya: Bajul Putih, wujud Prabu Dewata Cengkar sesudah ia tenggelam di laut selatan, dan buaya muara biasa. */
import { TAU, clamp, easeOut, lerp } from '../core/math.ts';
import { INK, cel, isOverride, limbPath, mat, ribbon, type Mat } from './ink.ts';
import { GOLD } from './raga.ts';
import { mahkotaTua } from './raja.ts';
import type { Pt } from './rig.ts';

type C2 = CanvasRenderingContext2D;
interface Rupa { kulit: Mat; perut: Mat; jauh: Mat; sisik: Mat; garis: string; mata: string }
const PUTIH: Rupa = { kulit: mat('#f3efe8', '#9aa0b8'), perut: mat('#fff7dc', '#cdb48e'), jauh: mat('#b9bccb', '#6f7690'), sisik: mat('#ffffff', '#b2a6a0'), garis: '#8d93ab', mata: '#ff4a35' };
const MUARA: Rupa = { kulit: mat('#7d8c4c', '#333f2c'), perut: mat('#e2d596', '#96824f'), jauh: mat('#55633a', '#232c22'), sisik: mat('#9aa65c', '#3f4a30'), garis: '#3a472e', mata: '#ffd24a' };

/** Sikap badan pada satu saat. Semua sudut dalam radian; positif berarti menunduk. */
interface Sikap { x: number; y: number; badan: number; kepala: number; buka: number; ekor: number; jalan: number; rendah: number; pejam: boolean; lebar: number }
const DIAM: Sikap = { x: 0, y: 0, badan: 0, kepala: 0, buka: 0.05, ekor: 0, jalan: 0, rendah: 0, pejam: false, lebar: 1 };
const ALIAS: Record<string, string> = { windB: 'nganga', windA: 'angkat', hitA: 'gigit', hitB: 'terkam', summon: 'seru', windSlam: 'angkat', hitSlam: 'gigit' };

function sikap(anim: string, a: number, t: number, laju: number): Sikap {
  const s = { ...DIAM, buka: 0.05 + Math.max(0, Math.sin(t * 1.3)) * 0.05, ekor: Math.sin(t * 1.7) * 0.05 }, k = (d: number, w: number) => clamp((a - d) / w, 0, 1);
  switch (ALIAS[anim] ?? anim) {
    case 'angkat': { const u = easeOut(k(0, 0.3)); return { ...s, x: -16 * u, badan: -0.1 * u, kepala: -0.34 * u, buka: lerp(0.05, 0.85, u), ekor: 0.25 * u, rendah: 0.3 * u }; }
    case 'gigit': { const u = easeOut(k(0, 0.08)), z = k(0.05, 0.05), p = k(0.2, 0.16); return { ...s, x: 30 * u * (1 - p), badan: 0.03 * u, kepala: lerp(-0.2, 0.1, u) * (1 - p), buka: lerp(0.95, 0.03, z), ekor: lerp(0.25, -0.05, u) }; }
    case 'nganga': { const u = easeOut(k(0, 0.32)); return { ...s, x: -30 * u + Math.sin(t * 60) * 1.4 * u, badan: 0.03 * u, kepala: -0.16 * u, buka: u, ekor: 0.42 * u, rendah: u }; }
    case 'terkam': { const u = easeOut(k(0, 0.1)), z = k(0.2, 0.06), p = k(0.4, 0.2); return { ...s, x: 26 * u, y: -46 * Math.sin(clamp(a / 0.4, 0, 1) * Math.PI), badan: lerp(-0.16, 0.05, k(0.1, 0.26)), kepala: lerp(-0.1, 0.06, z), buka: lerp(1, 0.04, z), ekor: lerp(0.4, -0.1, u) * (1 - p), jalan: 0 }; }
    case 'seru': { const u = easeOut(k(0, 0.35)); return { ...s, badan: -0.17 * u, kepala: -0.42 * u + Math.sin(t * 44) * 0.018 * u, buka: u * (0.9 + Math.sin(t * 38) * 0.08), ekor: -0.14 * u, rendah: 0.2 * u }; }
    case 'ekor': { const u = easeOut(k(0, 0.42)), z = k(0.5, 0.34); return { ...s, badan: -0.05 * u, kepala: 0.1 * u, buka: 0.1, ekor: lerp(0.95 * u, 0.02, easeOut(k(0.5, 0.1))), rendah: 0.4 * u, lebar: z > 0 && z < 1 ? Math.cos(easeOut(z) * TAU) : 1 }; }
    case 'kneel': return { ...s, kepala: 0.12, badan: 0.02, buka: 0.3 + Math.sin(t * 3.4) * 0.08, rendah: 1, ekor: -0.12, pejam: true };
    case 'hurt': return { ...s, x: -10, badan: -0.12, kepala: -0.2, buka: 0.7, pejam: true };
    case 'selam': return { ...s, badan: 0.12, buka: 0.05, ekor: 0.2 };
    default: return laju > 30 ? { ...s, jalan: Math.min(1, laju / 170), buka: 0.12, ekor: Math.sin(t * 8) * 0.06 } : s;
  }
}

/** Kaki pendek yang mengangkang ke samping, dengan tiga cakar. */
function kaki(c: C2, x: number, y: number, a: number, r: Rupa, jauh: boolean, belakang: boolean, gelang: boolean) {
  const m = jauh ? r.jauh : r.kulit, L = belakang ? 27 : 24, kx = x + Math.sin(a + (belakang ? -0.75 : 0.62)) * L, ky = y + Math.cos(a + (belakang ? -0.75 : 0.62)) * L, fx = kx + Math.sin(a * 0.5 + (belakang ? 0.5 : -0.2)) * 22, fy = Math.min(-5, ky + 22);
  cel(c, limbPath({ x: kx, y: ky }, { x: fx, y: fy }, 9.5, 8), m, 2.4, -2, -2); cel(c, limbPath({ x, y }, { x: kx, y: ky }, belakang ? 18 : 15, 10, 2), m, 2.6, -3, -3);
  if (gelang) { const q = new Path2D(); q.ellipse(lerp(kx, fx, 0.45), lerp(ky, fy, 0.45), 11, 5, Math.atan2(fy - ky, fx - kx) - Math.PI / 2, 0, TAU); cel(c, q, GOLD, 2, 0, -3); }
  cel(c, new Path2D(`M${fx - 10},${fy - 6} C${fx},${fy - 11} ${fx + 13},${fy - 6} ${fx + 18},${fy + 4} L${fx - 11},${fy + 5}Z`), m, 2.3, -2, -3); if (isOverride()) return;
  c.fillStyle = '#fff3d2'; c.strokeStyle = INK; c.lineWidth = 1.4; for (const o of [2, 9, 16]) { const q = new Path2D(`M${fx + o - 4},${fy + 1} L${fx + o + 5},${fy + 6} L${fx + o - 4},${fy + 6}Z`); c.fill(q); c.stroke(q); }
}
const gigi = (c: C2, x0: number, x1: number, y0: number, y1: number, h: number, n: number) => { const p = new Path2D(); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u), w = Math.abs(x1 - x0) / n * 0.42, H = h * (i % 3 === 1 ? 1.35 : 0.9); p.moveTo(x - w, y); p.lineTo(x + w * 0.3, y + H); p.lineTo(x + w, y); } c.fillStyle = '#fffaf0'; c.fill(p); c.strokeStyle = INK; c.lineWidth = 1.3; c.stroke(p); };

function kepala(c: C2, s: Sikap, r: Rupa, raja: boolean) {
  const atas = -s.buka * 0.3, bawah = s.buka * 0.46;
  if (s.buka > 0.12) cel(c, new Path2D(`M-4,-6 L${Math.cos(atas) * 84},${Math.sin(atas) * 84 - 4} L${Math.cos(bawah) * 80},${Math.sin(bawah) * 80 + 5} L-4,12Z`), mat('#b52a3c', '#5a1022'), 2.2, 2, -4);
  c.save(); c.rotate(bawah); if (!isOverride()) gigi(c, 34, 112, 1, 2, -11, 8); cel(c, new Path2D('M-18,4 C10,-2 70,0 112,0 C121,2 121,10 113,13 C80,20 30,27 -4,25 C-20,24 -26,12 -18,4Z'), r.kulit, 2.6, -2, -5); if (!isOverride()) { c.fillStyle = r.perut.shade; c.fill(new Path2D('M0,20 C40,22 84,16 112,10 C104,15 60,25 -4,24Z')); } c.restore();
  c.save(); c.rotate(atas); if (!isOverride()) gigi(c, 28, 118, -1, -5, 12, 9);
  cel(c, new Path2D('M-26,2 C-30,-18 -20,-32 -4,-34 C6,-44 22,-44 28,-31 C46,-26 70,-22 94,-23 C100,-31 114,-30 119,-22 C127,-17 127,-6 118,-3 C84,1 40,3 8,6 C-6,10 -20,10 -26,2Z'), r.kulit, 2.8, -3, -6);
  if (!isOverride()) {
    c.strokeStyle = r.garis; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(new Path2D('M36,-20 C56,-16 78,-15 96,-16 M-12,-6 C-4,-2 4,-3 10,-7 M46,-11 h5 M60,-10 h5 M74,-9 h5 M88,-9 h5 M34,-9 h4')); c.fillStyle = INK; c.beginPath(); c.ellipse(112, -22, 4.4, 2.6, 0.3, 0, TAU); c.fill();
    if (s.pejam) { c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(new Path2D('M3,-27 C9,-22 17,-22 23,-26')); }
    else { c.fillStyle = INK; c.beginPath(); c.ellipse(13, -28, 11.5, 8.6, 0.1, 0, TAU); c.fill(); c.fillStyle = r.mata; c.beginPath(); c.ellipse(14, -27.4, 8.6, 6.4, 0.1, 0, TAU); c.fill(); c.fillStyle = INK; c.fillRect(14, -33, 2.8, 11); c.fillStyle = '#fff'; c.beginPath(); c.arc(11, -30, 1.8, 0, TAU); c.fill(); }
  }
  cel(c, new Path2D('M-6,-32 C2,-43 20,-44 31,-31 C20,-35 8,-35 -2,-28Z'), r.sisik, 2.2, -1, -2);
  if (raja) { c.save(); c.translate(-14, -32); c.rotate(-0.34); c.scale(0.62, 0.62); mahkotaTua(c); c.restore(); }
  c.restore();
}

/** Seluruh badan, menghadap kanan, kaki di y = 0. Panjangnya kira-kira 390 dari ujung ekor ke moncong. */
function badan(c: C2, s: Sikap, t: number, r: Rupa, raja: boolean) {
  c.save(); c.scale(Math.sign(s.lebar || 1) * Math.max(0.2, Math.abs(s.lebar)), 1); c.translate(s.x, s.y + s.rendah * 11);
  const g = t * 9, A = (ph: number) => Math.sin(g + ph) * 0.55 * s.jalan, angkat = Math.abs(Math.sin(g)) * 4 * s.jalan, kakiY = -34 + s.rendah * 6 - angkat;
  const dy = (x: number) => Math.sin(s.badan) * x; // kaki tetap menapak walau badan mendongak
  kaki(c, 44, kakiY + dy(44), 0.18 + A(2.6), r, true, false, false); kaki(c, -40, kakiY + dy(-40), 0.1 + A(5.4), r, true, true, false);
  c.save(); c.translate(0, -48 - angkat); c.rotate(s.badan);
  // ekor beruas, bergerigi di punggungnya
  const pts: Pt[] = [{ x: -52, y: 2 }]; let a = Math.PI - 0.2 - s.ekor * 0.4; for (let i = 0; i < 9; i++) { a += (s.ekor * 1.5 + 0.12) / 9 + Math.sin(t * 2.4 - i * 0.55) * 0.03; const q = pts[i]!; pts.push({ x: q.x + Math.cos(a) * 19, y: q.y + Math.sin(a) * 19 }); }
  const duri = new Path2D(); for (let i = 1; i < 9; i++) { const q = pts[i]!, w = 25 * (1 - i / 10.5), n = Math.atan2(pts[i + 1]!.y - q.y, pts[i + 1]!.x - q.x) + Math.PI / 2, x = q.x + Math.cos(n) * w, y = q.y + Math.sin(n) * w, ux = Math.cos(n - Math.PI / 2), uy = Math.sin(n - Math.PI / 2); duri.moveTo(x - ux * 8, y - uy * 8); duri.lineTo(x + Math.cos(n) * 13 + ux * 6, y + Math.sin(n) * 13 + uy * 6); duri.lineTo(x + ux * 9, y + uy * 9); duri.closePath(); }
  cel(c, duri, r.sisik, 2, -1, -2); cel(c, ribbon(pts, (u) => 27 * (1 - u ** 1.2) + 2), r.kulit, 2.8, -2, -7);
  const punggung = new Path2D(); for (let i = 0; i < 9; i++) { const x = -54 + i * 14, y = -35 - Math.sin((i + 1) / 10 * Math.PI) * 9; punggung.moveTo(x - 8, y + 9); punggung.lineTo(x - 3, y - 8); punggung.lineTo(x + 8, y + 8); punggung.closePath(); } cel(c, punggung, r.sisik, 2, -1, -2);
  const napas = Math.sin(t * 2.6) * 1.6, tubuh = new Path2D(`M-74,-4 C-72,-28 -46,${-38 - napas} -10,${-41 - napas} C24,${-43 - napas} 52,-38 72,-30 C84,-22 84,8 72,16 C40,30 -10,36 -48,27 C-66,22 -74,10 -74,-4Z`); cel(c, tubuh, r.kulit, 3, -4, -9);
  if (!isOverride()) {
    c.save(); c.clip(tubuh); c.fillStyle = r.perut.shade; c.beginPath(); c.ellipse(4, 34, 84, 21, 0, 0, TAU); c.fill(); c.fillStyle = r.perut.lit; c.beginPath(); c.ellipse(0, 38, 84, 20, 0, 0, TAU); c.fill(); c.strokeStyle = r.garis; c.lineCap = 'round'; c.lineWidth = 1.6; for (let i = 0; i < 11; i++) { c.beginPath(); c.moveTo(-66 + i * 13, 17); c.lineTo(-69 + i * 13, 34); c.stroke(); }
    c.lineWidth = 2; for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const x = -58 + i * 14 + (k % 2) * 7, y = -26 + k * 12; c.beginPath(); c.arc(x, y, 5, 0.3, 2.5); c.stroke(); } c.restore();
  }
  if (raja) { const kalung = new Path2D('M58,-37 C70,-30 78,-22 80,-10 C81,4 78,14 70,21 L60,24 C68,14 71,2 69,-10 C67,-22 60,-30 49,-37Z'); cel(c, kalung, GOLD, 2.2, -2, -3); if (!isOverride()) { c.fillStyle = '#c8283a'; for (const [x, y] of [[70, -20], [75, -4], [72, 11]] as const) { c.beginPath(); c.arc(x, y, 3.4, 0, TAU); c.fill(); } } }
  c.save(); c.translate(76, -14); c.rotate(s.kepala - s.badan * 0.5); kepala(c, s, r, raja); c.restore(); c.restore();
  kaki(c, 34, kakiY + 3 + dy(34), 0.22 + A(0), r, false, false, raja); kaki(c, -52, kakiY + 3 + dy(-52), 0.05 + A(3.1), r, false, true, false);
  c.restore();
}

export interface Gaya { anim: string; a: number; t: number; laju: number; raja: boolean; /** 0 di atas air, 1 seluruhnya di bawah */ samar: number }
/** Gambar buaya di titik kakinya. Bagian yang sudah di bawah muka air tidak digambar. */
export function buaya(c: C2, g: Gaya) {
  const r = g.raja ? PUTIH : MUARA, s = sikap(g.anim, g.a, g.t, g.laju), S = g.raja ? 1.06 : 0.64; c.save(); c.scale(S, S);
  if (g.anim === 'caplok') { // meloncat tegak dari bawah air, rahangnya mengatup di puncak
    const u = clamp(g.a / 0.13, 0, 1), turun = clamp((g.a - 0.24) / 0.34, 0, 1) ** 2, n = lerp(210, 0, easeOut(u)) + turun * 120 + g.samar * 170; air(c); c.translate(-6, 26 + n); c.rotate(-1.4 + Math.sin(g.t * 9) * 0.02); badan(c, { ...DIAM, y: 50, x: 26, buka: clamp(1 - (g.a - 0.09) / 0.05, 0.03, 1), kepala: -0.1, ekor: 0.1 }, g.t, r, g.raja);
  } else if (g.samar > 0) { air(c); c.translate(0, g.samar * 156); c.rotate(g.samar * 0.2); badan(c, s, g.t, r, g.raja); }
  else badan(c, s, g.t, r, g.raja);
  c.restore();
}
/** Potong semua yang ada di bawah muka air. */
const air = (c: C2) => { c.beginPath(); c.rect(-420, -520, 840, 514); c.clip(); };

/** Yang terlihat saat ia memburu dari bawah: riak, punggung bergerigi, dan sepasang mata. */
export function sirip(c: C2, t: number, face: number, raja: boolean) {
  const r = raja ? PUTIH : MUARA; c.save(); c.scale(face, 1); c.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const u = (t * 1.5 + i / 3) % 1; c.globalAlpha = (1 - u) * 0.85; c.strokeStyle = '#e9fbff'; c.lineWidth = 3.4 * (1 - u) + 1; c.beginPath(); c.ellipse(-u * 34, -3, 56 + u * 92, 9 + u * 13, 0, 0, TAU); c.stroke(); }
  c.globalAlpha = 1; const p = new Path2D(); for (let i = 0; i < 6; i++) { const x = -58 + i * 15; p.moveTo(x - 9, -1); p.lineTo(x - 3, -15 - Math.sin((i + 1) / 7 * Math.PI) * 8); p.lineTo(x + 8, -1); p.closePath(); } cel(c, p, r.sisik, 2.2, -1, -3);
  cel(c, new Path2D('M36,-1 C38,-17 58,-21 68,-10 C84,-9 98,-7 104,-1Z'), r.kulit, 2.4, -2, -4); if (!isOverride()) { c.fillStyle = INK; c.beginPath(); c.ellipse(56, -10, 7.4, 5, 0, 0, TAU); c.fill(); c.fillStyle = r.mata; c.beginPath(); c.ellipse(56.6, -9.6, 5, 3.4, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.fillRect(56, -13, 1.8, 6.4); }
  c.restore();
}
