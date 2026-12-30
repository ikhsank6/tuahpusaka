import { TAU } from '../core/math.ts';
import { INK, cel, col, isOverride, limbPath, mat, poly, line } from './ink.ts';
import { drawMahkota } from './mahkota.ts';

type C2 = CanvasRenderingContext2D;
export type PusakaId = 'lurus' | 'kujang' | 'gandring' | 'kober' | 'plered' | 'palapa' | 'pecut' | 'trisula' | 'gada' | 'nagasasra' | 'cakra' | 'rencong' | 'kaboa' | 'sabdawesi' | 'bende' | 'candrasa' | 'mahkota' | 'teken';

/** Pusaka bertangkai panjang; ukuran gambar dan gerak menangnya berbeda dari bilah genggam. */
export const bertangkai = (id?: PusakaId | null) => id === 'plered' || id === 'palapa' || id === 'trisula' || id === 'kaboa' || id === 'teken';

export const PUSAKA_LOOK = {
  // Senjata awal: keris lurus biasa, tanpa kinatah dan tanpa daya.
  lurus: { luk: 0, len: 98, w: 7, lit: '#c3cad6', shade: '#5a6478', edge: '#eef3fa', core: '#eef3fa', glow: '#b8cbe0', hilt: mat('#8a5a36', '#4a2c1e') },
  // Belum selesai ditempa: bilah lurus, bara di retakannya, hulu kayu cangkring berduri (Pararaton).
  gandring: { luk: 0, len: 106, w: 8.4, lit: '#7d7486', shade: '#352b3e', edge: '#ffb45e', core: '#ff6a1f', glow: '#ff5a1c', hilt: mat('#a87444', '#5a3620') },
  // Tigabelas luk menurut tuturan umum; sumber berbeda-beda soal jumlahnya.
  kober: { luk: 13, len: 114, w: 7.2, lit: '#a9a2c8', shade: '#40325f', edge: '#d9a8ff', core: '#a24dff', glow: '#8a3dff', hilt: mat('#b5602c', '#5e2a18') },
  // Berluk dengan naga berlapis emas menjalar dari pangkal ke ujung.
  nagasasra: { luk: 13, len: 112, w: 9, lit: '#5c5670', shade: '#241e34', edge: '#ffe9a0', core: '#ffd35a', glow: '#ffc23a', hilt: mat('#9a3a24', '#48130c') },
} as const;

const wave = (luk: number, u: number) => (luk ? Math.sin(u * luk * Math.PI) * 4.2 * Math.min(1, u * 4) * (1 - u * 0.45) : -Math.sin(u * Math.PI) * 2);

/** Bilah keris: pangkal melebar tidak simetris (gandik di satu sisi), lalu ramping sampai ujung. */
export function bladePath(luk: number, len: number, w: number): Path2D {
  const N = luk ? 64 : 24, a: [number, number][] = [], b: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, x = 9 + u * len, half = w * 0.72 * (1 - u ** 3) ** 0.8;
    const base = Math.max(0, 1 - u / 0.16);
    a.push([x, wave(luk, u) - half - base ** 1.6 * 9]);
    b.push([x, wave(luk, u) + half + base ** 2.4 * 5]);
  }
  return poly([...a, ...b.reverse()]);
}

const cache = new Map<string, Path2D>();
function blade(id: 'lurus' | 'gandring' | 'kober' | 'nagasasra') {
  let p = cache.get(id);
  if (!p) { const k = PUSAKA_LOOK[id]; cache.set(id, (p = bladePath(k.luk, k.len, k.w))); }
  return p;
}
/** Pendar bilah dimatikan saat melukis gambar tombol, supaya garis tepinya bersih. */
let pendar = true;
export const setPendar = (on: boolean) => { pendar = on; };
const halo = (ctx: C2, p: Path2D, c: string, t: number, power: number) => {
  if (!pendar || isOverride()) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.18 + power * 0.35 + Math.sin(t * 9) * 0.04;
  ctx.strokeStyle = c; ctx.lineWidth = 10 + power * 10; ctx.lineJoin = 'round'; ctx.stroke(p);
  ctx.globalAlpha *= 0.7; ctx.lineWidth = 20 + power * 14; ctx.stroke(p); ctx.restore();
};

const KUJANG = new Path2D('M5,-4 C10,-9 14,-5 19,-8 C24,-13 30,-20 44,-23 C60,-26 74,-20 82,-10 L88,-11 L88,-4 L95,-4 L94,3 L101,4 C104,14 110,24 122,32 C104,34 86,26 76,14 C66,2 52,-6 38,-5 C29,-4 27,4 20,7 C14,8 10,5 5,5Z');
/** Kujang: punggung bergerigi dengan "mata" (lubang), hulu ukiran kepala maung. */
export function drawKujang(ctx: C2, white: boolean, t: number, power = 0) {
  halo(ctx, KUJANG, white ? '#ffe9b0' : '#6a5cff', t, power);
  cel(ctx, KUJANG, white ? mat('#fffaf0', '#c2b594') : mat('#4b4560', '#15111f'), 2, -2, -5);
  if (!isOverride()) {
    ctx.save(); ctx.clip(KUJANG); ctx.strokeStyle = white ? '#d9c48a' : '#7d74a8'; ctx.lineWidth = 1.1;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(22, -4 + i * 2); ctx.bezierCurveTo(44, -24 + i * 6, 70, -16 + i * 7, 108, 26 + i * 4); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = INK; for (const [x, y] of [[80, -4], [86, 2.5], [92, 9.5], [74, 5]] as const) { ctx.beginPath(); ctx.arc(x, y, 2.1, 0, TAU); ctx.fill(); }
    ctx.strokeStyle = white ? '#fff' : '#a99cff'; ctx.lineWidth = 1.1; ctx.stroke(KUJANG);
  }
  const hilt = new Path2D('M6,-5 C-4,-7 -12,-6 -18,-1 C-24,-4 -30,-1 -31,6 L-25,6 L-28,11 C-22,14 -15,11 -12,6 C-6,5 0,6 6,6Z');
  cel(ctx, hilt, mat('#4a3029', '#1d1115'), 1.8, 0, -3);
  if (!isOverride()) { ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.arc(-22, 2.5, 1.5, 0, TAU); ctx.fill(); }
  cel(ctx, poly([[3, -6], [7, -6], [7, 7], [3, 7]]), mat('#ffd873', '#a86a1f'), 1.4, 0, -3);
}

const PLERED = (() => {
  const A: [number, number][] = [], B: [number, number][] = [];
  for (let i = 0; i <= 48; i++) { const u = i / 48, x = 103 + u * 88, w = Math.sin(u * 7 * Math.PI) * 3 * (1 - u * 0.6) * Math.min(1, u * 5), h = 7.4 * (1 - u ** 2.4) * Math.min(1, 0.55 + u * 3); A.push([x, w - h]); B.push([x, w + h]); }
  return poly([...A, ...B.reverse()]);
})();
/** Tombak Kiai Plered: mata berluk, leher emas, dan jumbai ijuk hitam. */
export function drawPlered(ctx: C2, t: number, power = 0) {
  halo(ctx, PLERED, '#7fe0ff', t, power);
  cel(ctx, limbPath({ x: -92, y: 0 }, { x: 96, y: 0 }, 2.7, 2.9), mat('#5a3a2c', '#26141a'), 1.9, 0, -2);
  for (const x of [-90, -40, 30, 62]) cel(ctx, poly([[x - 3, -3.6], [x + 3, -3.6], [x + 3, 3.6], [x - 3, 3.6]]), mat('#ffd873', '#a86a1f'), 1.2, 0, -2);
  for (let i = 0; i < 5; i++) { const w = Math.sin(t * 5 + i) * 4; cel(ctx, new Path2D(`M${92 - i * 2},2 C${86 - i * 4 + w},14 ${76 - i * 4 + w},22 ${70 - i * 5 + w},${34 - i * 3} C${80 - i * 3 + w},24 ${92 - i},14 ${97 - i},3Z`), mat('#35303f', '#120e18'), 1.1, -1, -1); }
  cel(ctx, new Path2D('M88,-4 C92,-8 98,-7 104,-5 L104,5 C98,7 92,8 88,4Z'), mat('#ffd873', '#a86a1f'), 1.8, 0, -3);
  cel(ctx, PLERED, mat('#f1f4fa', '#7f8aa6'), 1.9, 0, -3.4);
  if (!isOverride()) { ctx.strokeStyle = '#ffd873'; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(106, 0); ctx.lineTo(176, 0.5); ctx.stroke(); ctx.strokeStyle = '#c9f4ff'; ctx.lineWidth = 1; ctx.stroke(PLERED); }
}

const PALAPA = new Path2D('M104,-6 C112,-17 126,-17 142,-11 C160,-5 176,-2 194,0 C176,2 160,5 142,11 C126,17 112,17 104,6Z');
/** Tombak Gajah Mada: mata daun lebar berlapis emas dan landean pernis hijau tua. Kidung Sundayana menyebut tombaknya berlapis emas. */
export function drawPalapa(ctx: C2, t: number, power = 0) {
  halo(ctx, PALAPA, '#2fd6b4', t, power);
  cel(ctx, limbPath({ x: -88, y: 0 }, { x: 96, y: 0 }, 3, 3.2), mat('#1f6a62', '#0b2c33'), 1.9, 0, -2);
  cel(ctx, poly([[-96, -2.4], [-86, -4.6], [-80, -4], [-80, 4], [-86, 4.6], [-96, 2.4]]), mat('#ffd873', '#a86a1f'), 1.4, 0, -2.6);
  for (const x of [-46, -40, 34, 40, 76]) cel(ctx, poly([[x - 2.4, -4], [x + 2.4, -4], [x + 2.4, 4], [x - 2.4, 4]]), mat('#ffd873', '#a86a1f'), 1.2, 0, -2);
  // dua pita merah dan putih di leher tombak
  for (const [i, m] of [[0, mat('#e0393b', '#86152c')], [1, mat('#fff6e4', '#c2b396')]] as const) { const w = Math.sin(t * 4.4 + i * 1.3) * 5; cel(ctx, new Path2D(`M${90 - i * 5},1 C${80 - i * 6 + w},12 ${72 - i * 8 - w},20 ${60 - i * 10 + w},${34 - i * 5} C${70 - i * 8 - w},${30 - i * 5} ${86 - i * 6 + w},18 ${97 - i * 5},3Z`), m, 1.3, -1, -2); }
  cel(ctx, new Path2D('M84,-4 C90,-10 98,-9 108,-7 L108,7 C98,9 90,10 84,4Z'), mat('#ffe9a8', '#b3701f'), 1.8, 0, -3);
  cel(ctx, PALAPA, mat('#ffe08a', '#b06f22'), 2, 0, -5);
  if (isOverride()) return;
  ctx.save(); ctx.clip(PALAPA); ctx.strokeStyle = '#8a5216'; ctx.lineWidth = 1.2;
  ctx.stroke(new Path2D('M110,-1 C118,-10 126,-10 134,-4 M110,1 C118,10 126,10 134,4 M134,-4 C142,-8 150,-6 156,-1 M134,4 C142,8 150,6 156,1')); ctx.restore();
  ctx.strokeStyle = '#fff8dc'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(106, 0); ctx.lineTo(186, 0); ctx.stroke(); ctx.lineWidth = 1; ctx.stroke(PALAPA);
}
const TRISULA = [
  'M108,-5 C124,-7 146,-6 162,-4 L196,0 L162,4 C146,6 124,7 108,5Z',
  'M104,-7 C106,-22 118,-32 134,-33 C148,-34 160,-29 172,-20 C156,-23 146,-24 134,-22 C122,-20 118,-14 117,-6Z',
  'M104,7 C106,22 118,32 134,33 C148,34 160,29 172,20 C156,23 146,24 134,22 C122,20 118,14 117,6Z',
].map((d) => new Path2D(d));
/** Trisula: tiga mata dari satu pangkal. Mata tengah lurus, dua yang lain melengkung keluar lalu membuka. */
export function drawTrisula(ctx: C2, t: number, power = 0) {
  for (const p of TRISULA) halo(ctx, p, '#a8c4ff', t, power * 0.8);
  cel(ctx, limbPath({ x: -90, y: 0 }, { x: 98, y: 0 }, 2.9, 3.1), mat('#4a2c30', '#200f16'), 1.9, 0, -2);
  for (const x of [-88, -52, 36, 74]) cel(ctx, poly([[x - 2.6, -3.9], [x + 2.6, -3.9], [x + 2.6, 3.9], [x - 2.6, 3.9]]), mat('#ffd873', '#a86a1f'), 1.2, 0, -2);
  // kain putih di leher, tanda Siwa
  for (let i = 0; i < 2; i++) { const w = Math.sin(t * 4.2 + i * 1.5) * 4; cel(ctx, new Path2D(`M${90 - i * 6},1 C${82 - i * 7 + w},13 ${74 - i * 9 - w},22 ${64 - i * 11 + w},${33 - i * 5} C${74 - i * 9 - w},${28 - i * 5} ${88 - i * 6 + w},17 ${98 - i * 6},3Z`), mat('#fff6e4', '#b9ab90'), 1.2, -1, -2); }
  cel(ctx, new Path2D('M88,-5 C94,-10 100,-9 110,-9 L110,9 C100,9 94,10 88,5Z'), mat('#ffe08a', '#b06f22'), 1.8, 0, -3);
  for (const p of TRISULA) cel(ctx, p, mat('#eef2fb', '#77809e'), 1.9, 0, -3);
  if (isOverride()) return;
  ctx.strokeStyle = '#ffd873'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(112, 0); ctx.lineTo(182, 0); ctx.stroke(); ctx.strokeStyle = '#d6e2ff'; ctx.lineWidth = 1; for (const p of TRISULA) ctx.stroke(p);
}
const KABOA_KEPALA = new Path2D('M96,-5 C106,-12 112,-8 120,-14 C130,-20 146,-20 152,-11 C160,-14 172,-9 178,0 C168,3 164,9 154,9 C148,18 132,19 122,11 C114,14 104,11 96,5Z');
/** Tongkat Kaboa: kayu liat berbuku, kepalanya akar yang menggumpal, diikat kain putih, dengan daun yang masih hidup. */
export function drawKaboa(ctx: C2, t: number, power = 0) {
  halo(ctx, KABOA_KEPALA, '#9fd86a', t, power);
  const kayu = mat('#8a6a44', '#3e2c1e');
  cel(ctx, limbPath({ x: -92, y: 1 }, { x: 4, y: -1.4 }, 2.6, 3.4), kayu, 1.9, 0, -2); cel(ctx, limbPath({ x: 0, y: -1.4 }, { x: 104, y: 0 }, 3.4, 4.2), kayu, 1.9, 0, -2);
  for (const x of [-58, -18, 46, 72]) cel(ctx, poly([[x - 4, -4.4], [x + 3, -5.2], [x + 5, 3.8], [x - 3, 4.6]]), mat('#6a4c30', '#2c1e14'), 1.2, 0, -2);
  for (const [x, a] of [[84, -0.9], [76, 0.8], [118, -1.5]] as const) { const g = Math.sin(t * 3 + x) * 0.12; ctx.save(); ctx.translate(x, a < 0 ? -5 : 5); ctx.rotate(a + g); cel(ctx, new Path2D('M0,0 C8,-9 20,-8 26,0 C20,8 8,9 0,0Z'), mat('#8fd06a', '#2f6a3a'), 1.6, 0, -3); ctx.restore(); }
  for (let i = 0; i < 2; i++) { const w = Math.sin(t * 4.3 + i * 1.5) * 4; cel(ctx, new Path2D(`M${90 - i * 6},1 C${82 - i * 7 + w},12 ${74 - i * 9 - w},20 ${64 - i * 10 + w},${30 - i * 5} C${74 - i * 9 - w},${25 - i * 5} ${84 - i * 7},12 ${96 - i * 6},3Z`), mat('#fff6e4', '#b9ac90'), 1.4, 0, -2); }
  cel(ctx, KABOA_KEPALA, kayu, 2, 0, -5);
  cel(ctx, poly([[90, -6], [100, -6.6], [100, 6.6], [90, 6]]), mat('#ffd873', '#a86a1f'), 1.4, 0, -3);
  if (isOverride()) return;
  ctx.save(); ctx.clip(KABOA_KEPALA); ctx.strokeStyle = '#2c1e14'; ctx.lineWidth = 1.4; ctx.stroke(new Path2D('M100,0 C116,-6 124,4 138,-3 C148,-8 158,-2 170,-1 M110,8 C120,2 132,10 144,5 M118,-13 C124,-7 136,-10 144,-15')); ctx.restore();
}
const BULAN = new Path2D('M106,-7 C116,-10 124,-16 130,-24 C132,-10 142,-6 152,-6 C156,-2 156,2 152,6 C142,6 132,10 130,24 C124,16 116,10 106,7Z');
/** Teken Jayabaya: tongkat cendana lurus berselut emas, kepalanya bulan sabit memeluk sebutir permata. */
export function drawTeken(ctx: C2, t: number, power = 0) {
  halo(ctx, BULAN, '#ffe9a8', t, power);
  const kayu = mat('#a0704a', '#4a2c1c'), emas = mat('#ffd873', '#a86a1f');
  cel(ctx, limbPath({ x: -92, y: 0 }, { x: 108, y: 0 }, 2.8, 3.8), kayu, 1.9, 0, -2);
  for (const x of [-90, -44, 40, 100]) cel(ctx, poly([[x - 3, -4.8], [x + 3, -5], [x + 3, 5], [x - 3, 4.8]]), emas, 1.3, 0, -2);
  for (let i = 0; i < 2; i++) { const w = Math.sin(t * 4.1 + i * 1.6) * 3; cel(ctx, new Path2D(`M${98 - i * 4},2 C${90 - i * 6 + w},12 ${86 - i * 8 - w},20 ${78 - i * 9 + w},${28 - i * 5} C${86 - i * 8 - w},${22 - i * 5} ${94 - i * 6},12 ${103 - i * 4},3Z`), mat('#2f7a5a', '#123a2e'), 1.3, 0, -2); }
  cel(ctx, BULAN, emas, 2, -2, -5);
  const permata = new Path2D(); permata.arc(142, 0, 6.5, 0, TAU); cel(ctx, permata, mat('#fffbe6', '#e0b860'), 1.6, -2, -3);
}
/** Bende Kiai Becak: gong kecil berpencu, diikat pada gagang kayu berbalut kain. */
export function drawBende(ctx: C2, t: number, power = 0) {
  const bulat = (x: number, r: number) => { const p = new Path2D(); p.arc(x, 0, r, 0, TAU); return p; }, muka = bulat(62, 31), perunggu = mat('#e8b54e', '#8a551c');
  halo(ctx, muka, '#ffc24a', t, power);
  cel(ctx, limbPath({ x: -24, y: 0 }, { x: 36, y: 0 }, 3.6, 3.2), mat('#8a5a34', '#44261c'), 1.9, 0, -2);
  for (const x of [-14, -4, 6, 16]) cel(ctx, poly([[x - 3, -4.6], [x + 2, -4.8], [x + 4, 4.6], [x - 1, 4.8]]), mat('#b83b32', '#621a20'), 1.2, 0, -2);
  for (let i = 0; i < 2; i++) { const w = Math.sin(t * 4.3 + i * 1.5) * 4; cel(ctx, new Path2D(`M-22,1 C${-30 + w},9 ${-30 - w},18 ${-38 + w},${26 - i * 6} C${-30 - w},${21 - i * 6} ${-22},12 ${-18},3Z`), mat('#b83b32', '#621a20'), 1.3, 0, -2); }
  cel(ctx, muka, perunggu, 2.4, -5, -6);
  cel(ctx, bulat(62, 22), mat('#c8902f', '#6e4214'), 1.8, -3, -4);
  cel(ctx, bulat(62, 10), mat('#ffe39a', '#c48a2a'), 1.8, -3, -3);
  for (const y of [-30, 30]) cel(ctx, poly([[30, -2], [52, y * 0.82 - 2], [55, y * 0.82 + 3], [34, 3]]), mat('#f4e6c4', '#a8966c'), 1.2, 0, -1);
  if (isOverride()) return;
  ctx.save(); ctx.strokeStyle = '#fff0c0'; ctx.lineWidth = 1.4; ctx.stroke(bulat(62, 26.5)); ctx.restore();
}
const GAGANG = new Path2D('M-22,-3.6 C-12,-5.4 6,-3 18,-4.4 L36,-3 L36,3 L18,4.4 C6,3 -12,5.4 -22,3.6Z');
/** Gagang Pecut Amarasuli: kayu pernis merah berselut emas, jumbai di pangkal. Talinya digambar terpisah, karena ia lentur. */
function drawGagang(ctx: C2, t: number) {
  for (const [i, m] of [[0, mat('#e0393b', '#86152c')], [1, mat('#ff7a5a', '#a8293a')]] as const) { const w = Math.sin(t * 4.6 + i * 1.4) * 3; cel(ctx, new Path2D(`M-21,1 C-29,${6 + i * 3} ${-33 + w},${14 + i * 3} ${-35 + w - i * 5},${24 - i * 4} C${-28 + w},19 -21,12 -17,3Z`), m, 1.2, -1, -1.6); }
  cel(ctx, GAGANG, mat('#a8342f', '#4f1220'), 1.9, 0, -2.6);
  for (const [x, r] of [[-20, 4.8], [-6, 4.2], [8, 4], [32, 4.6]] as const) cel(ctx, poly([[x - 2.6, -r], [x + 2.6, -r], [x + 2.6, r], [x - 2.6, r]]), mat('#ffd873', '#a86a1f'), 1.3, 0, -2.4);
}
/** Tali pecut mengikuti titik-titik lintasannya: anyaman kulit yang menipis, bercahaya kuning, berujung simpul berumbai. */
export function drawTali(ctx: C2, pts: readonly { x: number; y: number }[], power = 0) {
  const n = pts.length, ruas = (a: number, b: number) => { const p = new Path2D(); p.moveTo(pts[a]!.x, pts[a]!.y); for (let i = a + 1; i < b; i++) p.quadraticCurveTo(pts[i]!.x, pts[i]!.y, (pts[i]!.x + pts[i + 1]!.x) / 2, (pts[i]!.y + pts[i + 1]!.y) / 2); p.lineTo(pts[b]!.x, pts[b]!.y); return p; }, semua = ruas(0, n - 1), tiga = [0, Math.floor(n * 0.4), Math.floor(n * 0.75), n - 1];
  ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
  if (pendar && !isOverride()) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16 + power * 0.4; ctx.strokeStyle = '#ffdf4a'; ctx.lineWidth = 11 + power * 8; ctx.stroke(semua); ctx.restore(); }
  for (const [w, c] of [[4.6, INK], [0, '#a86a1f'], [-1.6, '#ffe27a']] as const) for (let k = 0; k < 3; k++) { ctx.strokeStyle = col(c); ctx.lineWidth = [6.4, 5, 3.6][k]! + w * (c === INK ? 0.8 : 1); ctx.stroke(ruas(tiga[k]!, tiga[k + 1]!)); }
  if (!isOverride()) { ctx.strokeStyle = '#a86a1f'; ctx.lineCap = 'butt'; ctx.lineWidth = 3; ctx.setLineDash([1.6, 5.4]); ctx.stroke(ruas(0, tiga[2]!)); ctx.setLineDash([]); }
  const e = pts[n - 1]!, q = pts[n - 2]!, a = Math.atan2(e.y - q.y, e.x - q.x); ctx.translate(e.x, e.y); ctx.rotate(a);
  for (const s of [-1, 0, 1]) cel(ctx, new Path2D(`M-2,-1.6 C5,${s * 4 - 1.6} 11,${s * 7} 17,${s * 9} C10,${s * 5 + 2} 4,2 -2,1.6Z`), mat('#fff8d0', '#d8982c'), 1.1, 0, -0.8);
  cel(ctx, poly([[-4, -3.4], [1, -3.4], [1, 3.4], [-4, 3.4]]), mat('#e0393b', '#86152c'), 1.2, 0, -1.6); ctx.restore();
}
/** Pecut tergulung, untuk gambar tombol, kitab, dan layar hadiah. */
function drawGulungan(ctx: C2, t: number, power: number) {
  const lilit: { x: number; y: number }[] = [{ x: 34, y: 0 }]; for (let i = 0; i <= 40; i++) { const u = i / 40, a = Math.PI * (1.12 + u * 4.3); lilit.push({ x: 90 + Math.cos(a) * (46 - u * 13), y: Math.sin(a) * (28 - u * 9) }); }
  const e = lilit.at(-1)!; lilit.push({ x: e.x + 18, y: e.y + 9 }, { x: e.x + 38, y: e.y + 6 }); drawTali(ctx, lilit, power); drawGagang(ctx, t);
}
const AKAR = new Path2D('M-84,-1 C-60,-6 -44,3 -20,-3 C4,-8 26,3 50,-4 C68,-9 82,-14 96,-12 C110,-10 122,-2 122,9 C122,20 110,25 102,19 C108,17 112,12 109,6 C105,-1 94,-2 84,1 C70,5 58,6 44,5 C22,4 6,9 -16,5 C-40,1 -60,7 -84,4Z');
/** Tongkat Mak Lampir: akar beringin yang melilit sebutir bara. */
export function drawTongkat(ctx: C2, t: number, power = 0) {
  halo(ctx, AKAR, '#ff6f91', t, power * 0.7); cel(ctx, AKAR, mat('#6e5a5e', '#2b1f2b'), 2, -1, -3);
  for (const d of ['M34,-3 C40,-14 52,-20 62,-19 C54,-14 48,-8 46,-2Z', 'M-30,3 C-34,12 -44,17 -54,16 C-46,12 -40,7 -38,1Z', 'M92,-11 C96,-24 108,-30 118,-27 C110,-22 106,-16 106,-9Z']) cel(ctx, new Path2D(d), mat('#6e5a5e', '#2b1f2b'), 1.6, -1, -2);
  const p = new Path2D(); p.arc(101, 7, 9.4, 0, TAU); cel(ctx, p, mat('#ff9fb4', '#b3214e'), 1.8, -2, -3); if (isOverride()) return;
  ctx.strokeStyle = '#a08a8c'; ctx.lineWidth = 1.1; ctx.lineCap = 'round'; ctx.stroke(new Path2D('M-70,1 C-50,-2 -36,3 -14,0 M2,-1 C22,2 40,0 58,-3'));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(101, 7, 0, 101, 7, 34 + power * 20); g.addColorStop(0, `rgba(255,150,180,${0.7 + Math.sin(t * 6) * 0.12})`); g.addColorStop(1, 'rgba(255,60,110,0)'); ctx.fillStyle = g; ctx.fillRect(40, -60, 130, 130); ctx.restore();
}
const BUNDAR = (() => { const p = new Path2D(); p.arc(0, 0, 33, 0, TAU); return p; })();
/** Perisai bundar bertatah intan dengan delapan sinar surya. `redup` 1 = baru menahan pukulan dan belum pulih. */
export function drawPerisai(ctx: C2, power = 0, redup = 0) {
  if (!redup) halo(ctx, BUNDAR, '#2fd6b4', 0, power * 0.6);
  cel(ctx, BUNDAR, redup ? mat('#8b8577', '#4a4450') : mat('#ffd873', '#a86a1f'), 2.2, -3, -4);
  const dalam = new Path2D(); dalam.arc(0, 0, 26, 0, TAU); cel(ctx, dalam, redup ? mat('#3c5558', '#1c2a33') : mat('#1f8578', '#0b3a42'), 1.6, -3, -4);
  const sinar: [number, number][] = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - Math.PI / 2, r = i % 2 ? 9 : 22; sinar.push([Math.cos(a) * r, Math.sin(a) * r]); }
  cel(ctx, poly(sinar), redup ? mat('#8b8577', '#4a4450') : mat('#ffe08a', '#b3701f'), 1.3, -1, -2);
  const pusat = new Path2D(); pusat.arc(0, 0, 7.4, 0, TAU); cel(ctx, pusat, redup ? mat('#6b6670', '#38323f') : mat('#f2fffb', '#7fd8c8'), 1.5, -2, -2.4);
  if (isOverride()) return;
  ctx.fillStyle = redup ? '#6b6670' : '#eafff9'; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; ctx.fill(poly([[29.5, -2.8], [32, 0], [29.5, 2.8], [27, 0]].map(([x, y]) => [x! * Math.cos(a) - y! * Math.sin(a), x! * Math.sin(a) + y! * Math.cos(a)] as [number, number]))); }
}
const TAMENG = new Path2D('M0,-56 C12,-48 19,-32 20,-12 C21,14 16,38 0,56 C-16,38 -21,14 -20,-12 C-19,-32 -12,-48 0,-56Z');
/** Tameng prajurit Bhayangkara: kayu lonjong merah tua dengan jalur putih dan tonjolan besi. */
export function drawTameng(ctx: C2) {
  cel(ctx, TAMENG, mat('#b2332f', '#5a1522'), 2.4, -4, -3); if (!isOverride()) { ctx.save(); ctx.clip(TAMENG); ctx.fillStyle = '#efe1c2'; ctx.fillRect(-30, -9, 60, 4); ctx.fillRect(-30, 6, 60, 4); ctx.fillStyle = '#5a1522'; ctx.fillRect(-1, -60, 2, 120); ctx.restore(); ctx.strokeStyle = '#e0b260'; ctx.lineWidth = 2; ctx.stroke(new Path2D('M0,-50 C9,-43 14,-30 15,-12 C16,12 12,33 0,49 C-12,33 -16,12 -15,-12 C-14,-30 -9,-43 0,-50Z')); }
  const p = new Path2D(); p.ellipse(0, 1, 8.6, 10, 0, 0, TAU); cel(ctx, p, mat('#cfd3dc', '#565c6e'), 1.8, -2.4, -3);
}

/** Gada Prabu Baka: batang kayu berlilit, kepala batu andesit bersegi dengan sabuk perunggu. */
export function drawGada(ctx: C2, t: number, power = 0) {
  const kepala = poly([[44, -13], [64, -21], [92, -19], [106, -8], [106, 8], [92, 19], [64, 21], [44, 13]]);
  halo(ctx, kepala, '#ffab6b', t, power * 0.8);
  cel(ctx, limbPath({ x: -26, y: 0 }, { x: 46, y: 0 }, 4.2, 5.4), mat('#6a3a24', '#2e170c'), 2, 0, -2);
  for (const x of [-20, -8, 4]) cel(ctx, limbPath({ x, y: -5 }, { x: x + 4, y: 5 }, 1.8, 1.8), mat('#c9a24f', '#77512a'), 1.2, 0, -1);
  cel(ctx, poly([[-26, -7], [-34, 0], [-26, 7]]), mat('#ffd873', '#a8691f'), 1.6, 0, -2);
  cel(ctx, kepala, mat('#9a949c', '#4a4450'), 2.6, -4, -6);
  for (const x of [52, 92]) cel(ctx, limbPath({ x, y: -18 }, { x, y: 18 }, 3.4, 3.4), mat('#ffd873', '#a8691f'), 1.6, -1, -2);
  cel(ctx, poly([[64, -12], [72, 0], [64, 12], [58, 0]]), mat('#ffb45a', '#b3541f'), 1.6, -1, -2); cel(ctx, poly([[80, -12], [86, 0], [80, 12], [74, 0]]), mat('#ffb45a', '#b3541f'), 1.6, -1, -2);
}

const BILAH_RENCONG = new Path2D('M8,-7 C24,-8 38,-6 54,-3 C74,1 92,1 114,-8 C100,8 78,14 56,11 C38,8 24,8 8,7Z');
/** Rencong: bilah tikam yang melengkung halus ke ujung, hulu gading menekuk siku, dan tampok emas di pangkalnya. */
export function drawRencong(ctx: C2, t: number, power = 0) {
  halo(ctx, BILAH_RENCONG, '#ff8fd0', t, power);
  cel(ctx, BILAH_RENCONG, mat('#f2ecf6', '#8a7a9c'), 2, 0, -4);
  if (!isOverride()) { ctx.save(); ctx.clip(BILAH_RENCONG); ctx.lineCap = 'round'; ctx.strokeStyle = '#b06a9a'; ctx.lineWidth = 1.5; ctx.stroke(new Path2D('M14,1 C34,0 52,4 70,6 C84,7 96,4 106,-2')); ctx.fillStyle = '#ffcf5e'; ctx.fill(new Path2D('M8,-8 C16,-6 20,-2 28,0 C20,2 16,6 8,8Z')); ctx.restore(); ctx.strokeStyle = '#ffd9f0'; ctx.lineWidth = 1.1; ctx.stroke(BILAH_RENCONG); }
  cel(ctx, new Path2D('M4,-5 C-6,-7 -18,-7 -25,-3 C-32,1 -33,10 -32,20 C-31,27 -24,29 -21,24 C-18,18 -20,12 -16,8 C-10,4 -2,6 4,5Z'), mat('#fff4dc', '#b99a70'), 2, -1, -3); // hulu gading
  cel(ctx, new Path2D('M-33,16 C-33,28 -22,32 -19,23 L-20,16 C-24,19 -29,19 -33,16Z'), mat('#ffd873', '#a86a1f'), 1.7, -1, -2);
  for (const [x, r] of [[-8, 6.4], [4, 7.4]] as const) cel(ctx, poly([[x - 2.6, -r], [x + 3, -r], [x + 3, r], [x - 2.6, r]]), mat('#ffd873', '#a86a1f'), 1.5, 0, -3);
  if (!isOverride()) { ctx.fillStyle = '#d8382f'; ctx.beginPath(); ctx.arc(4.2, 0.4, 2.3, 0, TAU); ctx.fill(); }
}

const RODA = (() => { const p = new Path2D(); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU, t = (x: number, r: number) => [Math.cos(a + x) * r, Math.sin(a + x) * r] as const; if (i === 8) break; const [ax, ay] = t(0, 27), [bx, by] = t(0.2, 42), [cx, cy] = t(0.62, 29), [dx, dy] = t(TAU / 8, 27); if (!i) p.moveTo(ax, ay); p.quadraticCurveTo(t(0.04, 36)[0], t(0.04, 36)[1], bx, by); p.quadraticCurveTo(t(0.42, 32)[0], t(0.42, 32)[1], cx, cy); p.lineTo(dx, dy); } p.closePath(); p.moveTo(17, 0); p.arc(0, 0, 17, 0, TAU, true); return p; })();
/** Cakra Ratna: roda delapan bilah bertatah merah delima, pusat di titik asal. */
export function drawRoda(ctx: C2, t: number, power = 0, putar = 0) {
  ctx.save(); ctx.rotate(putar);
  halo(ctx, RODA, '#ff4d6a', t, power * 0.8);
  cel(ctx, RODA, mat('#ffe08a', '#a8691f'), 2.2, -3, -4);
  const cincin = new Path2D(); cincin.arc(0, 0, 22.5, 0, TAU); cincin.moveTo(17, 0); cincin.arc(0, 0, 17, 0, TAU, true); cel(ctx, cincin, mat('#eef2fb', '#77809e'), 1.4, -2, -2);
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; cel(ctx, limbPath({ x: Math.cos(a) * 4, y: Math.sin(a) * 4 }, { x: Math.cos(a) * 18, y: Math.sin(a) * 18 }, 1.8, 1.8), mat('#ffe08a', '#a8691f'), 1, 0, -1); }
  const poros = new Path2D(); poros.arc(0, 0, 6, 0, TAU); cel(ctx, poros, mat('#ff6a7a', '#8a1028'), 1.4, -1.5, -2);
  if (!isOverride()) { ctx.fillStyle = '#ff4d6a'; for (let i = 0; i < 8; i++) { const a = (i + 0.5) / 8 * TAU; ctx.beginPath(); ctx.arc(Math.cos(a) * 24.8, Math.sin(a) * 24.8, 2, 0, TAU); ctx.fill(); } }
  ctx.restore();
}
/** Cakra di tangan: digenggam pada tepi dalam cincinnya. */
export function drawCakra(ctx: C2, t: number, power = 0) { ctx.save(); ctx.translate(26, 0); ctx.scale(0.82, 0.82); drawRoda(ctx, t, power, t * 0.6); ctx.restore(); }

/** Digambar pada ruang senjata: genggaman di (0,0), bilah ke arah +x. */
/** Candrasa Panjalu: kapak bermata bulan sabit pada gagang berukir. */
function drawCandrasa(ctx: C2, t: number, power: number) {
  const kayu = mat('#7a4a34', '#3a1c18'), bilah = mat('#f2b48a', '#8a4632'), emas = mat('#ffd873', '#a86a1f');
  cel(ctx, limbPath({ x: -34, y: 0 }, { x: 62, y: 0 }, 3.8, 3.4), kayu, 2, 0, -2);
  const mata = new Path2D('M52,-7 C58,-30 76,-42 100,-40 C86,-30 80,-18 82,-2 C84,14 92,26 104,34 C80,40 60,28 52,8 L40,16 L44,2 L36,-12 L52,-7Z');
  if (!isOverride() && power > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(240,138,93,${0.28 + Math.min(1, power) * 0.3 + Math.sin(t * 9) * 0.06})`; ctx.lineWidth = 9; ctx.stroke(mata); ctx.restore(); }
  cel(ctx, mata, bilah, 2.4, -3, -4);
  cel(ctx, new Path2D('M46,-9 L58,-9 L58,9 L46,9Z'), emas, 2, -2, -2); cel(ctx, new Path2D('M-40,-6 L-30,-5 L-30,5 L-40,6 L-46,0Z'), emas, 2, -1, -2);
  if (!isOverride()) line(ctx, [{ x: 60, y: -16 }, { x: 74, y: -30 }, { x: 90, y: -35 }], '#fff2e4', 2);
}
const BILAH_SABDA = new Path2D('M12,-6 L104,-7 L126,0 L104,7 L12,6Z');
/** Pedang Sabdawesi: bilah lurus kebiruan dengan huruf-huruf yang menyala di sepanjang alurnya. */
function drawSabdawesi(ctx: C2, t: number, power: number) {
  halo(ctx, BILAH_SABDA, '#8f9dff', t, power);
  cel(ctx, limbPath({ x: -26, y: 0 }, { x: 8, y: 0 }, 4.2, 4.2), mat('#4a52a8', '#1e2154'), 2, 0, -2);
  cel(ctx, BILAH_SABDA, mat('#dfe4f6', '#8088ae'), 2.2, 0, -3);
  cel(ctx, new Path2D('M4,-16 C14,-14 16,-8 16,0 C16,8 14,14 4,16 C9,7 9,-7 4,-16Z'), mat('#ffd873', '#a86a1f'), 2, -2, -2); cel(ctx, new Path2D('M-34,-6 L-25,-5 L-25,5 L-34,6 L-39,0Z'), mat('#ffd873', '#a86a1f'), 2, -1, -2);
  if (isOverride()) return;
  ctx.save(); ctx.font = '11px "Noto Sans Javanese"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#2b2f8e';
  ['ꦱ', 'ꦧ', 'ꦢ', 'ꦮ', 'ꦱ', 'ꦶ'].forEach((h, i) => ctx.fillText(h, 28 + i * 14, 0)); ctx.restore();
}
export function drawPusaka(ctx: C2, id: PusakaId, t: number, power = 0) {
  if (id === 'kujang') return drawKujang(ctx, true, t, power);
  if (id === 'plered') return drawPlered(ctx, t, power);
  if (id === 'palapa') return drawPalapa(ctx, t, power);
  if (id === 'trisula') return drawTrisula(ctx, t, power);
  if (id === 'kaboa') return drawKaboa(ctx, t, power);
  if (id === 'teken') return drawTeken(ctx, t, power);
  if (id === 'sabdawesi') return drawSabdawesi(ctx, t, power);
  if (id === 'candrasa') return drawCandrasa(ctx, t, power);
  if (id === 'bende') return drawBende(ctx, t, power);
  if (id === 'gada') return drawGada(ctx, t, power);
  if (id === 'cakra') return drawCakra(ctx, t, power);
  if (id === 'rencong') return drawRencong(ctx, t, power);
  if (id === 'pecut') return pendar ? drawGagang(ctx, t) : drawGulungan(ctx, t, power);
  if (id === 'mahkota') return drawMahkota(ctx);
  const k = PUSAKA_LOOK[id], p = blade(id);
  if (id !== 'lurus') halo(ctx, p, k.glow, t, power);
  cel(ctx, p, mat(k.lit, k.shade), 2, 0, -3);
  if (!isOverride()) {
    ctx.save(); ctx.clip(p); ctx.lineCap = 'round';
    if (id === 'gandring') {
      ctx.strokeStyle = k.core; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(12, 1);
      for (let i = 1; i <= 11; i++) ctx.lineTo(12 + i * 8.6, (i % 2 ? 2.6 : -2.6) * (1 - i / 13) - 1);
      ctx.stroke(); ctx.strokeStyle = k.edge; ctx.lineWidth = 0.9; ctx.stroke();
    } else if (id === 'nagasasra') { // tubuh naga mengikuti luk, kepalanya di pangkal
      ctx.strokeStyle = '#ffd35a'; ctx.lineWidth = 3.4; ctx.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; ctx.lineTo(20 + u * (k.len - 16), wave(11, u) * 1.25); } ctx.stroke();
      ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = '#ffd35a'; ctx.fill(new Path2D('M8,-7 C16,-11 26,-8 30,-3 L24,-1 L31,3 C25,8 16,9 9,6Z'));
      ctx.fillStyle = '#c8352f'; ctx.beginPath(); ctx.arc(19, -3, 2, 0, TAU); ctx.fill();
    } else if (id === 'lurus') { ctx.strokeStyle = '#8e99ac'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(56, -3, 98, -1); ctx.stroke(); }
    else {
      ctx.strokeStyle = '#d8d0f5'; ctx.lineWidth = 0.9;
      for (const o of [-2.4, 0, 2.2]) { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const u = i / 60; ctx.lineTo(9 + u * k.len, wave(13, u) + o * (1 - u)); } ctx.stroke(); }
      // kinatah emas di pangkal bilah
      ctx.fillStyle = '#ffcf5e'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(13 + i * 3.6, (i % 2 ? 2.4 : -2.6), 1.9 - i * 0.12, 0, TAU); ctx.fill(); }
    }
    ctx.restore();
    ctx.strokeStyle = k.edge; ctx.lineWidth = 1.1; ctx.globalAlpha = 0.9; ctx.stroke(p); ctx.globalAlpha = 1;
  }
  // ganja: palang pangkal, satu sisi menjulur (buntut urang), sisi lain membulat (sirah cecak)
  cel(ctx, new Path2D('M6,-15 C8,-20 12,-21 14,-19 C12,-12 12,-4 13,4 C14,10 12,14 9,17 C6,14 5,8 5,2 C5,-4 5,-10 6,-15Z'), id === 'gandring' ? mat('#8d8596', '#3d3346') : id === 'lurus' ? mat('#a9b2c2', '#4c5568') : mat('#ffd873', '#a86a1f'), 1.8, -1, -3);
  cel(ctx, poly([[1, -4.4], [6, -5], [6, 5], [1, 4.4]]), id === 'lurus' ? mat('#c99a5a', '#6d4420') : mat('#ffd873', '#a86a1f'), 1.5, 0, -3); // mendak
  if (id === 'gandring') {
    cel(ctx, limbPath({ x: 1, y: 0 }, { x: -18, y: 5 }, 3.8, 5, 1), k.hilt, 1.8, 0, -3);
    ctx.fillStyle = col('#e6cda0'); for (let i = 0; i < 5; i++) { const x = -1 - i * 4, y = i * 1.2, sg = i % 2 ? 1 : -1; ctx.fill(poly([[x - 1.8, y + sg * 4], [x + 1.6, y + sg * 4], [x - 1.4, y + sg * 9.5]])); }
  } else {
    // hulu melengkung seperti gagang pistol
    cel(ctx, new Path2D('M2,-4 C-6,-6 -13,-5 -18,0 C-23,5 -25,11 -21,14 C-16,16 -13,12 -10,7 C-6,4 -2,4 2,4Z'), k.hilt, 1.8, 0, -3);
    if (!isOverride() && id !== 'lurus') { ctx.strokeStyle = '#ffd873'; ctx.lineWidth = 1.1; ctx.stroke(new Path2D('M-6,-3 C-5,0 -6,2 -7,4 M-16,2 C-14,4 -14,6 -15,9')); }
  }
}

/** Busur majemuk dipegang di gagang; +x arah bidik. `tarik` 0..1 menarik tali dan memasang anak panahnya. */
export function drawBusur(ctx: C2, tarik: number) {
  const nok = -4 - tarik * 46;
  ctx.strokeStyle = col('#efe4c8'); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-6, -62); ctx.lineTo(nok, 0); ctx.lineTo(-6, 62); ctx.stroke();
  for (const s of [-1, 1]) cel(ctx, new Path2D(`M2,${s * 2} C14,${s * 22} 12,${s * 44} -2,${s * 56} C-8,${s * 62} -6,${s * 68} 4,${s * 70} C-12,${s * 70} -14,${s * 60} -8,${s * 52} C4,${s * 40} 6,${s * 22} -4,${s * 6}Z`), mat('#a0522c', '#55261a'), 2, 0, -3);
  cel(ctx, limbPath({ x: 0, y: -8 }, { x: 0, y: 8 }, 4.4, 4.4), mat('#3a2a24', '#171010'), 1.8, -1, 0);
  drawAnakBusur(ctx, tarik);
}

/** Anak panah yang terpasang di tali; dipisah supaya bisa digambar lagi di atas tangan pemegang busur. */
export function drawAnakBusur(ctx: C2, tarik: number) {
  if (tarik <= 0.05) return;
  const nok = -4 - tarik * 46;
  ctx.strokeStyle = col('#8a5a34'); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(nok, 0); ctx.lineTo(nok + 66, 0); ctx.stroke();
  cel(ctx, poly([[nok + 62, -5], [nok + 78, 0], [nok + 62, 5]]), mat('#e4e6ee', '#6b7390'), 1.6, 0, -2);
  cel(ctx, poly([[nok + 3, -0.8], [nok + 7, -4], [nok + 20, -3], [nok + 24, 0], [nok + 20, 3], [nok + 7, 4], [nok + 3, 0.8]]), mat('#e2b98a', '#8a5a34'), 1.1, 0, -1);
}

/** Anak panah terbang, +x arah luncur; titik asalnya di tengah batang. */
export function drawPanah(ctx: C2) {
  cel(ctx, limbPath({ x: -34, y: 0 }, { x: 24, y: 0 }, 2, 2), mat('#a87a4a', '#5a3a22'), 1.8, 0, -1);
  cel(ctx, poly([[20, -7], [42, 0], [20, 7], [25, 0]]), mat('#e4e6ee', '#6b7390'), 1.8, 0, -2);
  for (const s of [-1, 1]) cel(ctx, poly([[-36, s], [-24, s * 10], [-12, s * 2]]), mat('#f4f0e6', '#a8a39c'), 1.4, 0, -2);
}

export function drawSabel(ctx: C2, len = 78) {
  cel(ctx, new Path2D(`M6,-4 C${len * 0.4},-8 ${len * 0.75},-14 ${len + 10},-30 C${len},-12 ${len * 0.7},2 6,5Z`), mat('#e4e6ee', '#6b7390'), 2.2, 0, -4);
  cel(ctx, limbPath({ x: 4, y: 0 }, { x: -18, y: 2 }, 4, 4.6), mat('#4a2e22', '#211210'), 1.8, 0, -3);
  cel(ctx, limbPath({ x: 6, y: -11 }, { x: 6, y: 11 }, 2.8, 2.8), mat('#ffd873', '#a8691f'), 1.6, 0, -2);
}

export function drawGolok(ctx: C2) {
  cel(ctx, poly([[4, -4], [62, -10], [78, -2], [64, 8], [4, 5]]), mat('#c9ced6', '#5f6878'), 2, 0, -5);
  cel(ctx, limbPath({ x: 4, y: 0 }, { x: -14, y: 2 }, 4.5, 5.5), mat('#7c4a2a', '#43241a'), 1.8, 0, -3);
}

export function drawTombak(ctx: C2, len = 150) {
  cel(ctx, limbPath({ x: -70, y: 0 }, { x: len - 34, y: 0 }, 2.6, 2.6), mat('#8a5a34', '#4a2b1c'), 1.8, 0, -2);
  cel(ctx, poly([[len - 38, -4], [len - 26, -8], [len + 8, 0], [len - 26, 8], [len - 38, 4]]), mat('#e4e6ee', '#6b7390'), 2, 0, -4);
  ctx.strokeStyle = col('#c8352f'); ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(len - 40, 0); ctx.quadraticCurveTo(len - 50 - i * 5, 8, len - 48 - i * 7, 16 + i * 2); ctx.stroke(); }
}

/** Pedang lurus serdadu Portugis, berpalang dengan lindung genggam melengkung. */
export function drawPedang(ctx: C2, len = 96) {
  cel(ctx, poly([[6, -4], [len - 14, -3.4], [len, 0], [len - 14, 3.4], [6, 4]]), mat('#e4e6ee', '#6b7390'), 2, 0, -3);
  cel(ctx, limbPath({ x: 4, y: 0 }, { x: -16, y: 0 }, 3.6, 3.6), mat('#3a2a24', '#171010'), 1.8, 0, -2);
  cel(ctx, limbPath({ x: 6, y: -15 }, { x: 6, y: 15 }, 2.4, 2.4), mat('#c9ced6', '#5f6878'), 1.6, 0, -2);
  ctx.strokeStyle = col('#c9ced6'); ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(6, 12); ctx.quadraticCurveTo(-10, 18, -17, 3); ctx.stroke();
}
/** Bedil sundut: popor kayu, laras besi panjang, sumbu menyala di atasnya. */
export function drawBedil(ctx: C2) {
  cel(ctx, new Path2D('M-42,4 C-44,-6 -34,-9 -22,-6 L36,-5 L36,5 L-12,6 C-20,12 -32,16 -40,18Z'), mat('#8a5a34', '#4a2b1c'), 2.2, 0, -3);
  cel(ctx, limbPath({ x: -6, y: -7 }, { x: 98, y: -7 }, 4, 3.6), mat('#8b93a8', '#353c52'), 2, 0, -2);
  for (const x of [26, 62, 92]) cel(ctx, limbPath({ x, y: -11 }, { x, y: -3 }, 1.8, 1.8), mat('#ffd873', '#a8691f'), 1.2, 0, -1);
  if (!isOverride()) { ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(2, -13, 2.6, 0, TAU); ctx.fill(); }
}
