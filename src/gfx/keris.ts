import { TAU } from '../core/math.ts';
import { INK, cel, col, isOverride, limbPath, mat, poly } from './ink.ts';
import { drawMahkota } from './mahkota.ts';

type C2 = CanvasRenderingContext2D;
export type PusakaId = 'lurus' | 'kujang' | 'gandring' | 'kober' | 'plered' | 'palapa' | 'pecut' | 'mahkota';

/** Pusaka bertangkai panjang; ukuran gambar dan gerak menangnya berbeda dari bilah genggam. */
export const bertangkai = (id?: PusakaId | null) => id === 'plered' || id === 'palapa';

export const PUSAKA_LOOK = {
  // Senjata awal: keris lurus biasa, tanpa kinatah dan tanpa daya.
  lurus: { luk: 0, len: 98, w: 7, lit: '#c3cad6', shade: '#5a6478', edge: '#eef3fa', core: '#eef3fa', glow: '#b8cbe0', hilt: mat('#8a5a36', '#4a2c1e') },
  // Belum selesai ditempa: bilah lurus, bara di retakannya, hulu kayu cangkring berduri (Pararaton).
  gandring: { luk: 0, len: 106, w: 8.4, lit: '#7d7486', shade: '#352b3e', edge: '#ffb45e', core: '#ff6a1f', glow: '#ff5a1c', hilt: mat('#a87444', '#5a3620') },
  // Tigabelas luk menurut tuturan umum; sumber berbeda-beda soal jumlahnya.
  kober: { luk: 13, len: 114, w: 7.2, lit: '#a9a2c8', shade: '#40325f', edge: '#d9a8ff', core: '#a24dff', glow: '#8a3dff', hilt: mat('#b5602c', '#5e2a18') },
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
function blade(id: 'lurus' | 'gandring' | 'kober') {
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

/** Digambar pada ruang senjata: genggaman di (0,0), bilah ke arah +x. */
export function drawPusaka(ctx: C2, id: PusakaId, t: number, power = 0) {
  if (id === 'kujang') return drawKujang(ctx, true, t, power);
  if (id === 'plered') return drawPlered(ctx, t, power);
  if (id === 'palapa') return drawPalapa(ctx, t, power);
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
