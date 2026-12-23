import { TAU, lerp, mix, range, rng, type Rng } from '../core/math.ts';
import { cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
/**
 * Bangunan keraton bata merah. Bentuknya mengikuti peninggalan di Trowulan: candi bentar seperti Wringin Lawang,
 * gapura paduraksa seperti Bajang Ratu, dan tembok bata tinggi mengelilingi pendapa.
 */
export interface Bahan { bata: readonly [string, string, string]; rim: string; atap: readonly [string, string]; emas: string; lampu: string; bayang: string }
export const FAJAR: Bahan = { bata: ['#4a1f2a', '#7a3532', '#a4523a'], rim: '#ffc070', atap: ['#2a1626', '#6a3436'], emas: '#ffd36a', lampu: '#ffb24a', bayang: '#1c0c1e' };
export const kanvas = (w: number, h: number, s: number): [HTMLCanvasElement, C2] => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const x = c.getContext('2d')!; x.scale(s, s); return [c, x]; };
export const alfa = (hex: string, a: number) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };

const ubin = new WeakMap<Bahan, HTMLCanvasElement>();
/** Susunan bata dengan warna yang berbeda tiap bata, dipakai sebagai pola isi. */
export function pola(c: C2, b: Bahan): CanvasPattern {
  let t = ubin.get(b); if (!t) { const [img, q] = kanvas(168, 96, 1), r = rng(91); t = img; ubin.set(b, t); q.fillStyle = mix(b.bata[0], b.bayang, 0.45); q.fillRect(0, 0, 168, 96); for (let y = 0; y < 16; y++) for (let x = -1; x < 12; x++) { const v = r(), k = v < 0.5 ? mix(b.bata[0], b.bata[1], v * 2) : mix(b.bata[1], b.bata[2], v * 2 - 1); q.fillStyle = k; q.fillRect(x * 14 + (y % 2) * 7, y * 6, 13.1, 5.1); if (x === 11 && y % 2) q.fillRect(-7, y * 6, 13.1, 5.1); } }
  return c.createPattern(t, 'repeat')!;
}
/** Satu balok bata: gelap di sisi yang membelakangi cahaya, bertepi emas di sisi matahari. */
function balok(c: C2, x: number, y: number, w: number, h: number, b: Bahan, arah: number, birai = false) {
  c.save(); c.translate(x, y - h); c.fillStyle = pola(c, b); c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, w, 0), a = arah < 0 ? 0 : 1; g.addColorStop(a, alfa(b.rim, 0.3)); g.addColorStop(a ? 0.8 : 0.2, 'rgba(0,0,0,0)'); g.addColorStop(a ? 0.45 : 0.55, alfa(b.bayang, 0.14)); g.addColorStop(1 - a, alfa(b.bayang, 0.72)); c.fillStyle = g; c.fillRect(0, 0, w, h);
  if (birai) { c.fillStyle = alfa(b.bata[2], 0.5); c.fillRect(0, 0, w, h * 0.45); c.fillStyle = alfa(b.rim, 0.75); c.fillRect(0, 0, w, Math.max(1, h * 0.14)); } const t = Math.max(1.4, h * 0.012 + 1); c.fillStyle = alfa(b.rim, 0.95); c.fillRect(arah < 0 ? 0 : w - t, 0, t, h); c.restore();
}
type Tingkat = readonly [number, number, (0 | 1)?];
/** Tumpukan tingkat dari bawah ke atas. `belah` menggambar separuh saja, dengan sisi dalam yang tegak lurus (candi bentar). */
function susun(c: C2, x: number, gy: number, H: number, ts: readonly Tingkat[], b: Bahan, arah: number, belah = 0): number {
  let y = gy; ts.forEach(([w, h, birai], i) => { const L = w * H, x0 = belah ? (belah > 0 ? x : x - L) : x - L, lebar = belah ? L : L * 2; balok(c, x0, y, lebar, h * H + 0.6, b, arah, !!birai);
    if (birai && i) { const g = c.createLinearGradient(0, y, 0, y + H * 0.03); g.addColorStop(0, alfa(b.bayang, 0.7)); g.addColorStop(1, alfa(b.bayang, 0)); c.fillStyle = g; const q = ts[i - 1]![0] * H; c.fillRect(belah ? (belah > 0 ? x : x - q) : x - q, y, belah ? q : q * 2, H * 0.03); }
    y -= h * H; const atas = ts[i + 1]; if (birai && atas && atas[0] < w - 0.03 && H > 120) for (const s of belah ? [belah] : [-1, 1]) simbar(c, x + s * (w - 0.018) * H, y, H * 0.036, b, arah === s); }); return y;
}
/** Simbar: hiasan daun runcing di sudut tiap tingkat. */
function simbar(c: C2, x: number, y: number, h: number, b: Bahan, terang: boolean) { c.fillStyle = b.bata[1]; c.beginPath(); c.moveTo(x - h * 0.5, y + 0.5); c.quadraticCurveTo(x - h * 0.55, y - h * 0.6, x, y - h * 1.25); c.quadraticCurveTo(x + h * 0.55, y - h * 0.6, x + h * 0.5, y + 0.5); c.fill(); c.strokeStyle = alfa(b.rim, terang ? 0.95 : 0.35); c.lineWidth = Math.max(0.8, h * 0.1); c.beginPath(); c.moveTo(x, y - h * 1.25); c.quadraticCurveTo(x + h * 0.55, y - h * 0.6, x + h * 0.5, y); c.stroke(); }

const BENTAR: readonly Tingkat[] = [[0.41, 0.035, 1], [0.385, 0.1], [0.41, 0.022, 1], [0.355, 0.03], [0.375, 0.014, 1], [0.29, 0.3], [0.31, 0.014, 1], [0.335, 0.016, 1], [0.36, 0.02, 1], [0.285, 0.046], [0.31, 0.016, 1], [0.235, 0.046], [0.262, 0.015, 1], [0.185, 0.044], [0.21, 0.014, 1], [0.135, 0.044], [0.158, 0.012, 1], [0.085, 0.044], [0.105, 0.011, 1], [0.04, 0.05]];
/** Gapura terbelah: dua paruh menara yang saling berhadapan. `x` tepi dalam, `s` arah keluarnya. */
export function candiBentar(c: C2, x: number, gy: number, H: number, s: 1 | -1, b: Bahan, arah: number) {
  susun(c, x, gy, H, BENTAR, b, arah, s); const px = x + s * H * 0.145, py = gy - H * 0.225; // panil dan medali di badan gapura
  c.fillStyle = alfa(b.bayang, 0.5); c.fillRect(px - H * 0.075, py - H * 0.235, H * 0.15, H * 0.215); c.fillStyle = pola(c, b); c.fillRect(px - H * 0.062, py - H * 0.226, H * 0.13, H * 0.2); c.strokeStyle = alfa(b.rim, 0.4); c.lineWidth = Math.max(1, H * 0.004); c.strokeRect(px - H * 0.075, py - H * 0.235, H * 0.15, H * 0.215); surya(c, px + H * 0.003, py - H * 0.126, H * 0.05, b);
}
/** Medali matahari bersudut delapan, seperti lambang yang banyak dijumpai pada peninggalan Majapahit. */
export function surya(c: C2, x: number, y: number, r: number, b: Bahan) { c.save(); c.translate(x, y); c.fillStyle = b.bata[2]; c.strokeStyle = alfa(b.bayang, 0.8); c.lineWidth = Math.max(0.8, r * 0.07); c.beginPath(); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, d = i % 2 ? r * 0.62 : r; c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); c.fill(); c.stroke(); c.fillStyle = mix(b.bata[1], b.rim, 0.35); c.beginPath(); c.arc(0, 0, r * 0.42, 0, TAU); c.fill(); c.stroke(); c.restore(); }

const PADU: readonly Tingkat[] = [[0.3, 0.03, 1], [0.275, 0.07], [0.3, 0.018, 1], [0.185, 0.3], [0.205, 0.013, 1], [0.225, 0.015, 1], [0.25, 0.018, 1], [0.2, 0.042], [0.225, 0.014, 1], [0.165, 0.042], [0.19, 0.013, 1], [0.13, 0.04], [0.155, 0.012, 1], [0.098, 0.04], [0.12, 0.011, 1], [0.066, 0.04], [0.086, 0.01, 1], [0.038, 0.05], [0.05, 0.008, 1], [0.018, 0.05]];
/** Gapura beratap dengan pintu tembus. `cahaya` mengisi lubang pintunya. */
export function paduraksa(c: C2, x: number, gy: number, H: number, b: Bahan, arah: number, cahaya: string) {
  for (const s of [-1, 1] as const) { susun(c, x + s * H * 0.24, gy, H, [[0.2, 0.03, 1], [0.18, 0.17], [0.2, 0.014, 1], [0.22, 0.016, 1], [0.15, 0.04], [0.17, 0.012, 1], [0.1, 0.04], [0.115, 0.01, 1], [0.05, 0.03]], b, arah, s); }
  susun(c, x, gy, H, PADU, b, arah); const w = H * 0.062, y0 = gy - H * 0.112, y1 = gy - H * 0.33;
  c.fillStyle = alfa(b.bayang, 0.8); c.fillRect(x - w * 1.5, y1 - H * 0.014, w * 3, y0 - y1 + H * 0.014); const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, cahaya); g.addColorStop(1, mix(cahaya, b.rim, 0.4)); c.fillStyle = g; c.beginPath(); c.moveTo(x - w, y0); c.lineTo(x - w, y1 + w * 0.7); c.lineTo(x - w * 0.6, y1); c.lineTo(x + w * 0.6, y1); c.lineTo(x + w, y1 + w * 0.7); c.lineTo(x + w, y0); c.fill();
  // kepala kala penjaga pintu
  c.save(); c.translate(x, y1 - H * 0.03); c.scale(H * 0.05, H * 0.05); c.lineJoin = 'round'; c.strokeStyle = b.bayang; c.lineWidth = 0.09; const batu = mix(b.bata[1], b.rim, 0.1), tua = mix(b.bata[0], b.bayang, 0.25);
  c.fillStyle = tua; c.beginPath(); c.moveTo(-1.9, 0.5); for (const [u, v] of [[-2.1, -0.5], [-1.5, -0.35], [-1.55, -1.2], [-0.95, -0.85], [-0.75, -1.75], [-0.3, -1.15], [0, -2.1], [0.3, -1.15], [0.75, -1.75], [0.95, -0.85], [1.55, -1.2], [1.5, -0.35], [2.1, -0.5], [1.9, 0.5]] as const) c.lineTo(u, v); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = batu; c.fill(new Path2D('M-1.5,.45 C-1.75,-.3 -1.2,-.95 -.5,-.8 Q0,-1.1 .5,-.8 C1.2,-.95 1.75,-.3 1.5,.45 L1.1,.75 L-1.1,.75Z')); c.stroke(new Path2D('M-1.5,.45 C-1.75,-.3 -1.2,-.95 -.5,-.8 Q0,-1.1 .5,-.8 C1.2,-.95 1.75,-.3 1.5,.45 L1.1,.75 L-1.1,.75Z'));
  c.fillStyle = b.bayang; c.fill(new Path2D('M-1.15,.22 Q0,-.02 1.15,.22 L1.02,.72 L-1.02,.72Z')); c.fillStyle = '#ffe9c4'; for (const [u, t] of [[-0.86, 0.5], [-0.46, 0.26], [-0.15, 0.24], [0.15, 0.24], [0.46, 0.26], [0.86, 0.5]] as const) c.fill(new Path2D(`M${u - 0.14},.16 L${u + 0.14},.16 L${u},${0.16 + t}Z`));
  for (const q of [-1, 1]) { c.fillStyle = '#ffd36a'; c.beginPath(); c.ellipse(q * 0.64, -0.2, 0.34, 0.24, q * -0.3, 0, TAU); c.fill(); c.stroke(); c.fillStyle = b.bayang; c.beginPath(); c.arc(q * 0.56, -0.16, 0.1, 0, TAU); c.fill(); c.lineWidth = 0.26; c.beginPath(); c.moveTo(q * 0.16, -0.22); c.quadraticCurveTo(q * 0.6, -0.5, q * 1.22, -0.62); c.stroke(); c.lineWidth = 0.09; } c.fillStyle = tua; c.fill(new Path2D('M-.26,.14 Q0,-.42 .26,.14 Q0,.26 -.26,.14Z')); c.restore();
  // tangga
  for (let i = 0; i < 6; i++) { const q = i / 6; balok(c, x - lerp(H * 0.12, H * 0.075, q), gy - H * 0.112 * q, lerp(H * 0.24, H * 0.15, q), H * 0.02, b, arah, true); }
}
/** Tembok keliling dengan birai dan pilar. */
export function tembok(c: C2, x0: number, x1: number, gy: number, h: number, b: Bahan, arah: number, jarak = 150) {
  balok(c, x0, gy, x1 - x0, h, b, 0); const g = c.createLinearGradient(0, gy - h, 0, gy); g.addColorStop(0, alfa(b.bayang, 0.05)); g.addColorStop(1, alfa(b.bayang, 0.5)); c.fillStyle = g; c.fillRect(x0, gy - h, x1 - x0, h); balok(c, x0, gy - h, x1 - x0, h * 0.09, b, 0, true); balok(c, x0, gy - h * 1.09, x1 - x0, h * 0.07, b, 0, true); balok(c, x0, gy, x1 - x0, h * 0.12, b, 0, true);
  for (let x = x0 + jarak / 2; x < x1; x += jarak) susun(c, x, gy, h, [[0.16, 0.12, 1], [0.13, 0.92], [0.17, 0.08, 1], [0.13, 0.1], [0.16, 0.05, 1], [0.08, 0.12], [0.03, 0.1]], b, arah);
}
/** Pendapa beratap joglo dengan lampu di dalamnya. */
export function pendapa(c: C2, x: number, gy: number, w: number, b: Bahan, arah: number) {
  const h = w * 0.6, y0 = gy - h * 0.09, y1 = gy - h * 0.4; balok(c, x - w * 0.5, gy, w, h * 0.09, b, arah, true); const g = c.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, mix(b.lampu, b.bayang, 0.5)); g.addColorStop(1, mix(b.lampu, b.bayang, 0.12)); c.fillStyle = g; c.fillRect(x - w * 0.42, y1, w * 0.84, y0 - y1);
  c.fillStyle = mix(b.lampu, '#ffffff', 0.5); for (const o of [-0.24, 0, 0.24]) { c.beginPath(); c.ellipse(x + o * w, y1 + h * 0.09, w * 0.012, w * 0.02, 0, 0, TAU); c.fill(); }
  c.fillStyle = b.atap[0]; for (const o of [-0.42, -0.28, -0.13, 0.13, 0.28, 0.42]) { c.fillRect(x + o * w - w * 0.011, y1, w * 0.022, y0 - y1); c.fillRect(x + o * w - w * 0.02, y0 - h * 0.03, w * 0.04, h * 0.03); }
  atap(c, x, y1 + h * 0.03, w * 0.62, w * 0.23, h * 0.2, b, arah); atap(c, x, y1 - h * 0.15, w * 0.24, w * 0.115, h * 0.4, b, arah); c.fillStyle = b.emas; c.fillRect(x - w * 0.12, y1 - h * 0.575, w * 0.24, h * 0.022); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * w * 0.12, y1 - h * 0.555); c.quadraticCurveTo(x + s * w * 0.15, y1 - h * 0.58, x + s * w * 0.142, y1 - h * 0.64); c.quadraticCurveTo(x + s * w * 0.12, y1 - h * 0.6, x + s * w * 0.1, y1 - h * 0.575); c.fill(); }
}
/** Satu susun atap sirap: `a` setengah lebar bawah, `t` setengah lebar atas. */
function atap(c: C2, x: number, y: number, a: number, t: number, h: number, b: Bahan, arah: number) {
  const p = new Path2D(`M${x - a},${y} Q${x - lerp(a, t, 0.62)},${y - h * 0.3} ${x - t},${y - h} L${x + t},${y - h} Q${x + lerp(a, t, 0.62)},${y - h * 0.3} ${x + a},${y} L${x + a * 0.96},${y + h * 0.07} L${x - a * 0.96},${y + h * 0.07}Z`); const g = c.createLinearGradient(x - a, 0, x + a, 0); g.addColorStop(arah < 0 ? 0 : 1, mix(b.atap[1], b.rim, 0.42)); g.addColorStop(0.5, mix(b.atap[0], b.atap[1], 0.6)); g.addColorStop(arah < 0 ? 1 : 0, b.atap[0]); c.fillStyle = g; c.fill(p);
  c.save(); c.clip(p); c.strokeStyle = alfa(b.bayang, 0.5); c.lineWidth = Math.max(0.7, h * 0.02); const n = Math.max(4, Math.round(h / 7)); for (let i = 0; i < n; i++) { const yy = y - h * i / n; c.beginPath(); c.moveTo(x - a, yy); c.lineTo(x + a, yy); c.stroke(); } c.strokeStyle = alfa(b.bayang, 0.28); const m = Math.max(6, Math.round(a / 7)); for (let i = -m; i <= m; i++) { c.beginPath(); c.moveTo(x + t * i / m, y - h); c.quadraticCurveTo(x + lerp(a, t, 0.62) * i / m, y - h * 0.3, x + a * i / m, y); c.stroke(); } c.restore();
  c.strokeStyle = alfa(b.rim, 0.85); c.lineWidth = Math.max(1, h * 0.03); c.beginPath(); c.moveTo(x + arah * a, y); c.quadraticCurveTo(x + arah * lerp(a, t, 0.62), y - h * 0.3, x + arah * t, y - h); c.stroke(); c.fillStyle = alfa(b.rim, 0.4); c.fillRect(x - a * 0.96, y + h * 0.04, a * 1.92, Math.max(1, h * 0.03));
}
/** Bangunan beratap tumpang, makin ke atas makin kecil. */
export function tumpang(c: C2, x: number, gy: number, w: number, n: number, b: Bahan, arah: number) {
  const h = w * 0.34; balok(c, x - w * 0.36, gy, w * 0.72, h * 0.3, b, arah, true); balok(c, x - w * 0.26, gy - h * 0.3, w * 0.52, h * 1.1, b, arah); c.fillStyle = b.lampu; c.fillRect(x - w * 0.055, gy - h * 1.1, w * 0.11, h * 0.8); let y = gy - h * 1.3, a = w * 0.5; for (let i = 0; i < n; i++) { c.fillStyle = b.atap[0]; if (i < n - 1) c.fillRect(x - a * 0.42, y - h * 0.86, a * 0.84, h * 0.5); atap(c, x, y, a, a * 0.36, h * 0.62, b, arah); y -= h * 0.82; a *= 0.77; }
  c.fillStyle = b.emas; c.beginPath(); c.moveTo(x - a * 0.1, y + h * 0.24); c.lineTo(x + a * 0.1, y + h * 0.24); c.lineTo(x, y - h * 0.24); c.fill(); c.beginPath(); c.arc(x, y + h * 0.14, a * 0.11, 0, TAU); c.fill();
}
/** Pohon nyiur dengan pelepah menjuntai. */
export function nyiur(c: C2, r: Rng, x: number, gy: number, h: number, warna: string, rim: string) {
  const tx = x + range(r, -0.14, 0.14) * h, ty = gy - h; c.strokeStyle = warna; c.lineCap = 'round'; c.lineWidth = h * 0.028; c.beginPath(); c.moveTo(x, gy); c.quadraticCurveTo(x, gy - h * 0.5, tx, ty); c.stroke();
  for (let i = 0; i < 13; i++) { const a = -Math.PI * 1.1 + i / 12 * Math.PI * 1.2, l = h * range(r, 0.26, 0.36); c.save(); c.translate(tx, ty); c.strokeStyle = i > 8 ? mix(warna, rim, 0.35) : warna; for (let k = 1; k < 13; k++) { const u = k / 12, X = Math.cos(a) * l * u, Y = Math.sin(a) * l * u * 0.7 + l * 0.55 * u * u, q = Math.sin(u * Math.PI * 0.9 + 0.2) * l * 0.26; c.lineWidth = h * 0.006; c.beginPath(); c.moveTo(X, Y); c.lineTo(X + Math.cos(a) * q * 0.3 - q * 0.12, Y + q); c.stroke(); } c.restore(); }
}
/** Umbul-umbul: panji panjang di tiang bambu yang melengkung. */
const KAYU = mat('#a8763e', '#4a2620');
export const umbul = (warna: string, gelap: string) => (c: C2, t: number) => { cel(c, new Path2D('M-4,8 L-3,-330 Q10,-392 52,-398 L52,-392 Q18,-384 5,-328 L5,8Z'), KAYU, 1.8, -2, 0); const w = (k: number) => Math.sin(t * 2.2 + k) * 6, p = new Path2D(`M7,-326 Q20,-380 48,-388 C${50 + w(0)},-300 ${44 + w(1)},-210 ${52 + w(2)},-104 L${30 + w(2)},-74 L${8 + w(1)},-108 C12,-180 8,-260 7,-326Z`); cel(c, p, mat(warna, gelap), 2, -5, -3); c.save(); c.clip(p); c.fillStyle = '#ffcf5a'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(0, -330 + i * 40); c.lineTo(30, -316 + i * 40 + w(i)); c.lineTo(60, -330 + i * 40); c.lineTo(60, -324 + i * 40); c.lineTo(30, -309 + i * 40 + w(i)); c.lineTo(0, -324 + i * 40); c.fill(); } c.restore(); };
