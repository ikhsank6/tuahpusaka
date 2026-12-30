import { TAU } from '../core/math.ts';
import { INK, cel, col, isOverride, line, mat, type Mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
/** Kepala digambar di ruang tinggi ~100 satuan (dagu di y=46), menghadap kanan 3/4. */
export type Mood = 'calm' | 'angry' | 'hurt' | 'shout';
export interface HeadOpts { mood: Mood; t: number; blink: boolean; big: boolean; glow?: string }

const P = (d: string) => new Path2D(d);
const FACE = P('M-30,-26 C-24,-52 34,-52 41,-18 C43,-8 40,-2 41,6 C42,18 33,34 20,45 C15,49 9,48 4,44 C-10,36 -20,24 -24,8 Z');
const FACE_M = P('M-30,-26 C-24,-52 36,-52 42,-18 C44,-9 41,-3 43,6 C44,20 38,35 27,46 C20,52 10,51 2,46 C-12,37 -22,26 -25,8 Z');
const EAR = P('M-24,-6 C-36,-14 -39,6 -30,14 C-26,18 -22,14 -21,8 Z');

export function eye(ctx: C2, x: number, y: number, w: number, h: number, iris: string, o: HeadOpts, near: boolean, stern: number) {
  const ink = col(INK);
  if (o.blink || o.mood === 'hurt') {
    ctx.strokeStyle = ink; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath();
    if (o.mood === 'hurt') { ctx.moveTo(x - w * 0.9, y - 5); ctx.lineTo(x + w * 0.7, y); ctx.lineTo(x - w * 0.8, y + 5); }
    else { ctx.moveTo(x - w, y); ctx.quadraticCurveTo(x, y + h * 0.7, x + w, y - 1); }
    ctx.stroke(); return;
  }
  const top = new Path2D();
  top.moveTo(x - w, y + h * 0.15);
  top.quadraticCurveTo(x - w * 0.5, y - h * (1.05 - stern * 0.5), x + w * 0.35, y - h * (0.86 - stern * 0.25));
  top.quadraticCurveTo(x + w * 1.02, y - h * 0.5, x + w, y + h * 0.1);
  top.quadraticCurveTo(x + w * 0.4, y + h * 0.95, x - w * 0.45, y + h * 0.78);
  top.closePath();
  ctx.fillStyle = col('#fff6f0'); ctx.fill(top);
  if (!isOverride()) {
    ctx.save(); ctx.clip(top);
    const ix = x + w * 0.12, iw = w * 0.62, ih = h * 0.98;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ix, y, iw, ih, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, y - ih, 0, y + ih);
    g.addColorStop(0, '#1a0b22'); g.addColorStop(0.45, iris); g.addColorStop(1, '#fff1c9');
    ctx.fillStyle = o.glow ?? g; ctx.beginPath(); ctx.ellipse(ix, y + 1, iw * 0.82, ih * 0.86, 0, 0, TAU); ctx.fill();
    if (!o.glow) { ctx.fillStyle = '#1a0b22'; ctx.beginPath(); ctx.ellipse(ix, y, iw * 0.34, ih * 0.42, 0, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(60,20,50,.38)'; ctx.fillRect(x - w * 1.3, y - h * 1.3, w * 2.6, h * 0.62);
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(ix - iw * 0.34, y - ih * 0.36, iw * 0.3, ih * 0.26, -0.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ix + iw * 0.36, y + ih * 0.42, iw * 0.14, ih * 0.12, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // bulu mata atas tebal
  ctx.fillStyle = ink; ctx.beginPath();
  ctx.moveTo(x - w * 1.12, y + h * 0.3);
  ctx.quadraticCurveTo(x - w * 0.55, y - h * (1.12 - stern * 0.5), x + w * 0.35, y - h * (0.94 - stern * 0.25));
  ctx.quadraticCurveTo(x + w * 1.05, y - h * 0.6, x + w * 1.08, y + h * 0.12);
  ctx.quadraticCurveTo(x + w * 0.9, y - h * 0.3, x + w * 0.3, y - h * (0.66 - stern * 0.25));
  ctx.quadraticCurveTo(x - w * 0.5, y - h * (0.74 - stern * 0.45), x - w * 1.12, y + h * 0.3);
  ctx.fill();
  if (near) { ctx.beginPath(); ctx.moveTo(x - w * 1.05, y + h * 0.1); ctx.lineTo(x - w * 1.5, y - h * 0.34); ctx.lineTo(x - w * 0.84, y - h * 0.3); ctx.fill(); }
}

export function brow(ctx: C2, x0: number, y0: number, x1: number, y1: number, w: number, c: string) {
  ctx.fillStyle = col(c); ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - w, x1, y1);
  ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) + w * 0.5, x0, y0); ctx.fill();
}

export function mouth(ctx: C2, x: number, y: number, o: HeadOpts, w = 9) {
  ctx.strokeStyle = col('#5b1f2b'); ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  if (o.mood === 'shout' || o.mood === 'hurt') {
    const m = P(`M${x - w},${y - 3} Q${x},${y - 7} ${x + w},${y - 4} Q${x + w * 0.7},${y + 12} ${x},${y + 12} Q${x - w * 0.8},${y + 11} ${x - w},${y - 3}Z`);
    ctx.fillStyle = col('#5b1428'); ctx.fill(m); ctx.stroke(m);
    if (!isOverride()) { ctx.fillStyle = '#fff'; ctx.fill(P(`M${x - w + 1},${y - 3} Q${x},${y - 6} ${x + w - 1},${y - 4} L${x + w - 2},${y - 1} Q${x},${y - 2} ${x - w + 2},${y}Z`)); ctx.fillStyle = '#e2707a'; ctx.beginPath(); ctx.ellipse(x, y + 8, w * 0.5, 3, 0, 0, TAU); ctx.fill(); }
  } else {
    ctx.beginPath(); ctx.moveTo(x - w * 0.6, y + (o.mood === 'angry' ? 1 : -1)); ctx.quadraticCurveTo(x, y + (o.mood === 'angry' ? -2 : 1), x + w * 0.6, y - 1); ctx.stroke();
  }
}

export function faceBase(ctx: C2, skin: Mat, male: boolean, o: HeadOpts) {
  const f = male ? FACE_M : FACE;
  cel(ctx, EAR, skin, 2.6, -2, -2);
  cel(ctx, f, skin, 3, 0, 0);
  if (isOverride()) return;
  ctx.save(); ctx.clip(f);
  ctx.fillStyle = skin.shade;
  ctx.fill(P('M-40,-60 L50,-60 L50,-20 C30,-14 10,-20 -4,-10 C-14,-4 -14,14 -22,24 L-40,24Z')); // bayangan poni
  ctx.fill(P('M-30,18 C-12,34 0,44 30,48 L30,60 L-30,60Z'));
  if (!male) { ctx.globalAlpha = 0.35; ctx.fillStyle = '#e8606a'; ctx.beginPath(); ctx.ellipse(3, 18, 8, 3.6, 0, 0, TAU); ctx.ellipse(33, 17, 5, 3.2, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = '#7a3a35'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(male ? 27 : 25, 12); ctx.quadraticCurveTo(male ? 33 : 30, 18, male ? 26 : 25, 20); ctx.stroke();
}

const HAIR = mat('#4b3175', '#22143c');

export function headAnjani(ctx: C2, o: HeadOpts) {
  const skin = mat('#f0bd93', '#c47f63'), gold = mat('#ffe08a', '#b3701f');
  // volume rambut belakang
  cel(ctx, P('M-8,-62 C-50,-62 -60,-20 -48,14 C-46,28 -38,34 -30,34 C-32,20 -26,8 -22,-4 L30,-40Z'), HAIR, 3, -6, -5);
  faceBase(ctx, skin, false, o);
  const stern = o.mood === 'angry' || o.mood === 'shout' ? 0.55 : 0.15;
  eye(ctx, 6, 5.5, 11, 14.5, '#e08a2c', o, true, stern);
  eye(ctx, 32, 4.5, 7.4, 13.6, '#e08a2c', o, false, stern);
  const b = stern * 9;
  brow(ctx, -5, -15 + (o.mood === 'hurt' ? 4 : -b * 0.3), 17, -14 + b * 0.8, 2.8, '#2d1a45');
  brow(ctx, 25, -13 + b * 0.8, 39, -15 - b * 0.2, 2.4, '#2d1a45');
  mouth(ctx, 21, 31, o, 7);
  // anting
  cel(ctx, P('M-29,15 C-33,15 -33,24 -29,25 C-25,24 -25,15 -29,15Z'), gold, 1.6, -1, -1);
  // poni runcing
  cel(ctx, P('M-34,-16 C-44,-52 -8,-72 20,-62 C44,-56 50,-34 46,-8 C42,-18 40,-24 36,-28 C36,-18 34,-10 28,-2 C28,-14 26,-22 20,-29 C18,-16 12,-6 3,1 C6,-12 5,-20 1,-28 C-6,-18 -10,-8 -14,6 C-16,18 -20,26 -26,32 C-24,14 -32,2 -34,-16Z'), HAIR, 3, -5, -5);
  if (!isOverride()) {
    // kilau rambut khas anime: pita terang bergerigi di atas ikat kepala dan di ujung poni
    ctx.fillStyle = '#b79bf0';
    ctx.fill(P('M-26,-46 C-14,-58 14,-62 30,-54 L27,-48 L22,-53 L18,-47 L12,-55 L7,-48 L0,-56 L-5,-48 L-11,-52 L-15,-44 L-20,-47 L-24,-40Z'));
    ctx.fillStyle = '#7a55b8';
    ctx.fill(P('M-20,-24 C-20,-8 -20,8 -25,22 C-22,6 -26,-8 -28,-22Z M-2,-26 C-6,-16 -10,-6 -12,2 C-10,-10 -10,-18 -9,-27Z M16,-28 C14,-18 11,-10 7,-5 C9,-14 9,-20 8,-28Z M33,-28 C33,-20 32,-14 29,-9 C29,-16 28,-22 26,-28Z'));
    ctx.strokeStyle = '#1c0f22'; ctx.lineWidth = 1.2; ctx.stroke(P('M-28,-22 C-24,-8 -24,8 -26,22 M1,-28 C-3,-20 -7,-12 -10,-4 M20,-29 C19,-22 16,-14 11,-9'));
  }
  // ikat kepala merah berhias emas
  cel(ctx, P('M-42,-34 C-30,-44 16,-50 45,-38 L46,-30 C18,-41 -26,-36 -43,-25Z'), mat('#e0393b', '#86152c'), 2.4, 0, -3);
  cel(ctx, P('M24,-50 L34,-60 L42,-46 L44,-32 L34,-27 L25,-34Z'), gold, 2.2, -2, -3);
  if (!isOverride()) { ctx.fillStyle = '#e0393b'; ctx.beginPath(); ctx.ellipse(35, -42, 3.4, 5, 0, 0, TAU); ctx.fill(); }
  // pangkal kuncir
  cel(ctx, P('M-40,-44 C-52,-54 -58,-46 -54,-36 C-52,-30 -44,-28 -40,-32Z'), gold, 2.2, -2, -3);
}

export function headBegal(ctx: C2, o: HeadOpts, v: number) {
  const skin = v ? mat('#c98f66', '#8d5340') : mat('#d79c70', '#965a44');
  const cloth = v ? mat('#4d7a5a', '#23423a') : mat('#6b4a8a', '#33244f');
  faceBase(ctx, skin, true, o);
  eye(ctx, 9, 2, 8.5, 7.5, '#4a2a1a', { ...o, blink: false }, true, 0.9);
  eye(ctx, 33, 1, 6, 7, '#4a2a1a', { ...o, blink: false }, false, 0.9);
  brow(ctx, -4, -13, 18, -4, 6, INK); brow(ctx, 26, -4, 42, -12, 5, INK);
  cel(ctx, P('M-36,-34 L48,-38 C48,-20 45,-13 43,-9 C38,-14 30,-15 24,-14 C10,-13 -4,-10 -13,-9 C-15,0 -18,8 -24,16 C-29,6 -35,-10 -36,-34Z'), mat('#2c2632', '#100c16'), 2, -2, -3);
  // kain penutup mulut
  cel(ctx, P('M-26,8 C-6,14 26,14 45,8 C46,24 38,42 24,52 C10,58 -6,50 -16,38 C-24,30 -28,18 -26,8Z'), cloth, 2.6, -3, -5);
  // udeng
  cel(ctx, P('M-36,-14 C-44,-58 8,-74 38,-50 C48,-40 48,-26 46,-18 C20,-32 -12,-30 -36,-8Z'), cloth, 3, -4, -6);
  cel(ctx, P('M-34,-18 C-52,-26 -64,-12 -70,4 C-58,-4 -50,-4 -42,2 C-46,8 -48,16 -46,24 C-38,14 -32,2 -30,-8Z'), cloth, 2.6, -2, -4);
  if (!isOverride()) line(ctx, [{ x: -32, y: -14 }, { x: 0, y: -30 }, { x: 44, y: -24 }], '#e9c46a', 2);
}

/** Gelung tinggi yang diikat cincin emas. Wira mengenakan jamang bersayap. */
export function headGelung(c: C2, o: HeadOpts, wira = false) {
  const hair = mat('#302736', '#110e1b'), gold = mat('#ffda80', '#a65a22');
  const skin = wira ? mat('#c58156', '#81402e') : mat('#e89b69', '#a55339');
  cel(c, P('M-23 -50 C-47 -90 12 -103 17 -72 Q21 -53 6 -46Z'), hair, 3);
  cel(c, P('M-24 -61 L11 -65 L12 -53 L-23 -48Z'), gold, 2);
  faceBase(c, skin, true, o);
  eye(c, 9, 2, 9, 6.6, '#9c471d', o, true, 1);
  eye(c, 34, 1, 6, 6, '#9c471d', o, false, 1);
  brow(c, -6, -12, 19, -4, 6, INK); brow(c, 26, -4, 43, -12, 5, INK);
  mouth(c, 25, 31, o, 8);
  cel(c, P('M-31 -4 C-59 -69 23 -79 43 -41 Q51 -30 44 -12 Q34 -32 12 -25 Q-11 -32 -16 -8 L-21 16 L-26 -4Z'), hair, 3, -6, -12);
  if (wira) {
    c.fillStyle = col(INK); c.fill(P('M8 28 Q20 17 26 23 Q34 18 42 28 L26 26Z M7 41 Q21 45 31 39 Q25 56 10 49Z'));
    cel(c, P('M-36 -3 L-43 -52 L-18 -35 L-14 -55 L8 -34 L24 -61 L36 -35 L49 -51 L45 -12 Q25 -27 -6 -16Z'), gold, 3, -4, -6);
    cel(c, P('M24 -48 L33 -32 L24 -19 L15 -32Z'), mat('#ff5732','#901628'), 2.5);
    line(c, [{x:-32,y:-31},{x:-25,y:-19},{x:5,y:-25}], '#75421f', 3);
  }
  cel(c, P('M-30 11 L-25 18 L-30 25 L-35 18Z'), gold, 1.6);
}

/** Rambut disanggul kecil di puncak kepala. `v`: 0 hitam polos, 1 bertali emas, 2 sudah beruban. */
export function headKonde(c: C2, o: HeadOpts, v: number) {
  const hair = v === 2 ? mat('#8d8a96', '#4c4a58') : mat('#2c2530', '#0f0b14'), skin = v === 2 ? mat('#e2ab7c', '#a06a4e') : mat('#d99e6c', '#955a40');
  cel(c, P('M-6,-52 C-20,-72 -6,-88 10,-84 C28,-80 28,-60 16,-52Z'), hair, 3, -3, -5);
  if (v === 1) cel(c, P('M-8,-58 L18,-60 L19,-50 L-7,-48Z'), mat('#ffda80', '#a65a22'), 2);
  faceBase(c, skin, true, o);
  eye(c, 9, 2, 9, 6.8, '#6a3416', o, true, 0.9);
  eye(c, 34, 1, 6, 6.2, '#6a3416', o, false, 0.9);
  brow(c, -6, -12, 19, -5, 5.5, v === 2 ? '#55525f' : INK); brow(c, 26, -5, 43, -12, 4.5, v === 2 ? '#55525f' : INK);
  mouth(c, 25, 31, o, 8);
  cel(c, P('M-32,6 C-52,-52 0,-72 30,-56 C44,-49 50,-32 45,-14 C38,-28 28,-33 16,-31 C2,-28 -10,-34 -14,-18 L-19,6 L-24,-8Z'), hair, 3, -5, -9);
  if (!isOverride()) line(c, [{ x: -14, y: -48 }, { x: 4, y: -56 }, { x: 24, y: -50 }], col(v === 2 ? '#d9d6e0' : '#5a4f68'), 2);
}

/** Ikat kepala warna bata, simpulnya di belakang. */
export function headIkat(c: C2, o: HeadOpts) {
  const skin = mat('#c98a5c', '#854a34'), kain = mat('#b4532c', '#662413');
  faceBase(c, skin, true, o);
  eye(c, 9, 2, 8.8, 6.6, '#4a2a18', o, true, 0.9);
  eye(c, 34, 1, 6, 6, '#4a2a18', o, false, 0.9);
  brow(c, -6, -11, 19, -4, 5.5, INK); brow(c, 26, -4, 43, -11, 4.5, INK);
  mouth(c, 25, 31, o, 8);
  cel(c, P('M-24,-22 C-30,0 -28,16 -20,26 L-15,4 L-10,-18Z'), mat('#2c2530', '#0f0b14'), 2.2, -2, -3);
  cel(c, P('M-36,-12 C-48,-58 4,-78 36,-56 C48,-46 50,-30 47,-18 C22,-31 -10,-30 -36,-8Z'), kain, 3, -5, -7);
  cel(c, P('M-32,-24 C-48,-34 -60,-22 -58,-8 C-50,-14 -42,-14 -34,-10Z'), kain, 2.6, -2, -3);
  if (!isOverride()) { line(c, [{ x: -34, y: -22 }, { x: -2, y: -36 }, { x: 45, y: -27 }], '#f0b45a', 2.4); line(c, [{ x: -22, y: -48 }, { x: 8, y: -52 }, { x: 34, y: -44 }], kain.shade, 2.2); }
}

export function headPrajurit(ctx: C2, o: HeadOpts) {
  const skin = mat('#cf9468', '#905540');
  faceBase(ctx, skin, true, o);
  const oo = { ...o, blink: false, glow: '#d9a8ff' };
  eye(ctx, 9, 3, 8.5, 6.5, '#a24dff', oo, true, 0.9);
  eye(ctx, 33, 2, 6, 6, '#a24dff', oo, false, 0.9);
  brow(ctx, -4, -11, 18, -4, 5, INK); brow(ctx, 26, -4, 42, -11, 4.5, INK);
  ctx.fillStyle = col(INK); ctx.fill(P('M12,26 C18,22 24,24 27,25 C32,23 38,25 41,28 C34,28 30,28 27,29 C22,29 16,29 12,26Z'));
  mouth(ctx, 26, 35, o, 7);
  cel(ctx, P('M-34,-16 L46,-22 C46,-16 45,-11 43,-7 C40,-12 36,-15 31,-16 C28,-12 24,-9 18,-8 C19,-12 18,-15 15,-17 C6,-12 -4,-9 -12,-8 C-15,4 -18,14 -23,24 C-29,12 -33,-2 -34,-16Z'), mat('#2c2632', '#100c16'), 2, -2, -3);
  cel(ctx, P('M-38,-6 C-46,-56 0,-66 36,-50 C46,-44 49,-28 46,-16 C20,-28 -14,-26 -38,-6Z'), mat('#3c3f66', '#1c1b38'), 3, -4, -6);
  cel(ctx, P('M-34,-10 C-14,-26 20,-28 47,-18 L47,-10 C20,-20 -14,-16 -34,-2Z'), mat('#c9a24f', '#77512a'), 2.2, 0, -3);
  cel(ctx, P('M-36,-10 C-50,-14 -56,-2 -54,10 C-46,4 -40,2 -34,2Z'), mat('#3c3f66', '#1c1b38'), 2.4, -2, -3);
}

export function headRontek(ctx: C2, o: HeadOpts, seam: string) {
  const skin = mat('#8a9a72', '#4a5a48');
  const back = P('M-10,-66 C-64,-70 -74,-10 -62,40 C-50,30 -46,44 -40,56 C-34,40 -28,44 -20,50 L30,-40Z');
  cel(ctx, back, mat('#3a2a35', '#190f1c'), 3.2, -6, -6);
  const f = P('M-32,-26 C-26,-54 38,-54 46,-20 C48,-10 48,-2 50,8 C54,22 52,36 40,48 C28,58 2,58 -8,48 C-22,36 -28,20 -28,6Z');
  cel(ctx, EAR, skin, 3, -2, -2); cel(ctx, f, skin, 3.2, -6, -6);
  const oo: HeadOpts = { ...o, blink: false, glow: '#ff4a2a' };
  eye(ctx, 9, -2, 9, 6.5, '#ff4a2a', oo, true, 1); eye(ctx, 35, -3, 7, 6, '#ff4a2a', oo, false, 1);
  brow(ctx, -8, -18, 20, -7, 9, INK); brow(ctx, 26, -7, 48, -18, 8, INK);
  cel(ctx, P('M20,6 C26,2 34,4 36,12 C38,18 32,20 26,20 C20,20 16,14 20,6Z'), skin, 2, -2, -3);
  ctx.fillStyle = col('#3a0f1a'); ctx.fill(P('M2,30 C16,24 36,24 48,28 C46,44 34,48 24,48 C12,48 4,42 2,30Z'));
  ctx.fillStyle = col('#f5e9c9');
  ctx.fill(P('M8,38 L12,16 L18,40Z M36,42 L42,16 L45,38Z')); ctx.strokeStyle = col(INK); ctx.lineWidth = 2; ctx.stroke(P('M8,38 L12,16 L18,40 M36,42 L42,16 L45,38'));
  ctx.fill(P('M20,30 L24,38 L28,29 L31,37 L35,29Z'));
  cel(ctx, P('M-36,0 C-52,-60 16,-86 46,-46 C50,-38 50,-30 48,-24 C40,-34 32,-34 26,-26 C20,-36 8,-34 2,-22 C-6,-32 -16,-24 -18,-8 C-24,-6 -30,4 -36,14Z'), mat('#3a2a35', '#190f1c'), 3.2, -5, -7);
  if (!isOverride()) { line(ctx, [{ x: -20, y: 40 }, { x: 6, y: 60 }, { x: 38, y: 56 }], seam, 3.4); }
}

/** Jamang: mahkota dahi emas berukir, puncak di tengah. */
function jamang(ctx: C2, gold: Mat) {
  cel(ctx, P('M-40,-27 C-34,-42 -26,-38 -23,-48 C-17,-42 -12,-44 -9,-55 C-2,-48 3,-50 8,-62 C14,-58 20,-66 26,-82 C32,-68 38,-62 45,-58 C46,-46 49,-38 47,-26 C36,-36 20,-39 4,-37 C-14,-35 -30,-30 -41,-18Z'), gold, 2.2, -3, -4);
  if (isOverride()) return;
  ctx.strokeStyle = '#a8691f'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
  ctx.stroke(P('M-34,-27 C-18,-36 0,-42 20,-43 C32,-43 40,-40 46,-35 M-22,-40 C-20,-36 -16,-36 -14,-40 M-8,-46 C-6,-41 -1,-41 1,-46 M9,-52 C11,-46 16,-46 18,-52 M34,-56 C35,-50 40,-50 42,-54'));
  ctx.fillStyle = '#fff3c4'; for (const [x, y] of [[-28, -30], [-14, -36], [0, -40], [38, -41]] as const) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#d8232e'; ctx.beginPath(); ctx.ellipse(25, -56, 4, 6.4, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffb0b0'; ctx.beginPath(); ctx.arc(23.6, -58, 1.3, 0, TAU); ctx.fill();
}

export function headPanji(ctx: C2, o: HeadOpts) {
  const skin = mat('#e0a676', '#a4664a'), hair = mat('#2c2836', '#0f0c16'), gold = mat('#ffe08a', '#b3701f');
  // gelung tinggi di puncak + rambut tersisir ke belakang
  cel(ctx, P('M-34,-58 C-44,-82 -8,-92 0,-74 C2,-64 -6,-56 -16,-54Z'), hair, 2.6, -3, -4);
  cel(ctx, P('M-34,-54 C-30,-62 -12,-66 -4,-60 L-8,-52 C-18,-56 -26,-54 -32,-48Z'), gold, 2, 0, -3);
  cel(ctx, P('M-6,-60 C-46,-62 -58,-24 -46,8 C-42,18 -34,20 -28,14 L20,-40Z'), hair, 2.8, -6, -5);
  faceBase(ctx, skin, true, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 0.8 : 0.5;
  eye(ctx, 7, 3, 10.4, 9.6, '#a8642a', o, true, st); eye(ctx, 32.6, 2, 7, 9, '#a8642a', o, false, st);
  brow(ctx, -7, -13, 18, -9 + st * 6, 5.4, '#1a1420'); brow(ctx, 25, -9 + st * 6, 42, -14, 4.8, '#1a1420');
  mouth(ctx, 25, 33, o, 8);
  // rambut depan: menutup seluruh dahi, poni runcing keluar dari bawah jamang
  cel(ctx, P('M-34,-10 C-46,-54 -10,-74 20,-66 C46,-60 52,-36 47,-6 C44,-14 42,-20 38,-24 C38,-15 36,-8 31,-1 C30,-11 28,-18 23,-24 C22,-15 19,-8 13,-2 C14,-11 12,-19 8,-25 C3,-17 -3,-10 -9,-4 C-8,-11 -9,-17 -12,-21 C-15,-12 -16,-4 -17,4 C-17,15 -19,25 -24,34 C-30,22 -34,6 -34,-10Z'), hair, 2.6, -4, -4);
  if (!isOverride()) {
    ctx.fillStyle = '#5d5580';
    ctx.fill(P('M-26,-22 C-25,-8 -25,8 -26,22 C-30,8 -31,-8 -30,-20Z M-2,-27 C-5,-19 -9,-13 -13,-9 C-12,-16 -11,-21 -10,-28Z M18,-27 C18,-19 17,-13 14,-8 C14,-15 13,-21 12,-28Z M35,-26 C35,-19 34,-13 32,-8 C32,-15 31,-21 29,-27Z'));
    ctx.strokeStyle = '#0f0c16'; ctx.lineWidth = 1.3; ctx.stroke(P('M-20,-24 C-20,-10 -21,8 -24,24 M2,-28 C-1,-21 -5,-14 -9,-9 M24,-28 C24,-20 21,-13 16,-7'));
  }
  jamang(ctx, gold);
  // sumping di telinga
  cel(ctx, P('M-30,-14 C-46,-20 -54,-34 -50,-46 C-42,-38 -34,-34 -26,-22 C-24,-12 -26,2 -30,10 C-36,4 -36,-6 -30,-14Z'), gold, 2, -2, -3);
}

/** Jaka: kopyah putih polos dililit kain, rambut lurus jatuh di kedua sisi muka. */
export function headJaka(ctx: C2, o: HeadOpts) {
  const skin = mat('#cf9262', '#8d553f'), hair = mat('#262338', '#0c0a14'), putih = mat('#fdf5e0', '#cdb891'), kain = mat('#ffffff', '#d3c8b2'), lipit = '#b3a07e';
  cel(ctx, P('M36,-30 C56,-24 60,8 54,34 C53,46 50,56 46,64 C40,50 36,30 34,8Z'), hair, 2.6, -3, -3);
  cel(ctx, P('M-6,-48 C-46,-52 -60,-20 -53,14 C-54,36 -58,54 -66,72 C-46,70 -30,50 -26,24 L20,-34Z'), hair, 2.8, -6, -5);
  faceBase(ctx, skin, true, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 0.85 : 0.6;
  eye(ctx, 7, 3, 10.2, 8.8, '#6b4a34', o, true, st); eye(ctx, 32.6, 2, 7, 8.2, '#6b4a34', o, false, st);
  brow(ctx, -8, -12, 18, -7 + st * 5, 6.8, '#171018'); brow(ctx, 25, -7 + st * 5, 43, -13, 6, '#171018');
  mouth(ctx, 25, 33, o, 8.6);
  // garis rambut di dahi, lalu helai lurus menutup pelipis dan telinga
  cel(ctx, P('M-36,-30 L46,-32 C48,-26 48,-18 46,-10 C43,-17 38,-21 32,-23 C18,-26 -2,-24 -12,-15 C-18,-6 -19,8 -21,24 C-23,42 -28,58 -37,70 C-41,46 -46,8 -42,-18Z'), hair, 2.4, -3, -3);
  if (!isOverride()) { ctx.strokeStyle = '#575478'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M-31,-14 C-32,8 -31,32 -35,52 M-24,-16 C-26,2 -26,18 -28,32 M-46,-6 C-48,16 -49,34 -56,54')); }
  // kopyah: tabung kain yang sedikit melebar ke atas
  cel(ctx, P('M-42,-26 C-44,-46 -45,-64 -48,-80 C-48,-88 -42,-90 -34,-91 C-12,-95 22,-95 42,-91 C50,-89 53,-87 52,-79 C50,-62 49,-44 48,-26 C26,-38 -18,-38 -42,-26Z'), putih, 2.8, -7, -3);
  if (!isOverride()) {
    ctx.strokeStyle = 'rgba(179,160,126,.75)'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
    ctx.stroke(P('M-46,-80 C-22,-88 28,-88 50,-80 M-40,-69 C-28,-73 -16,-75 -4,-75 M8,-67 C20,-67 32,-66 44,-63 M-38,-57 C-30,-60 -22,-61 -14,-62'));
  }
  // lilitan kain: dua lapis yang bersilang di depan
  cel(ctx, P('M-44,-17 C-20,-35 22,-38 47,-22 C52,-27 52,-39 48,-45 C24,-58 -20,-58 -45,-42 C-49,-34 -48,-24 -44,-17Z'), kain, 2.6, -2, -5);
  cel(ctx, P('M-46,-30 C-26,-50 6,-58 48,-46 C52,-42 52,-37 50,-34 C18,-46 -16,-38 -44,-18 C-47,-22 -47,-26 -46,-30Z'), kain, 2, -2, -4);
  if (!isOverride()) { ctx.strokeStyle = lipit; ctx.lineWidth = 1.5; ctx.stroke(P('M-40,-28 C-18,-44 10,-50 40,-43 M-6,-31 C14,-35 32,-32 46,-26')); }
}

export function headArok(ctx: C2, o: HeadOpts) {
  const skin = mat('#cf9060', '#8a4a3a'), hair = mat('#3a1c1a', '#180a10'), gold = mat('#ffdc7e', '#a85f18');
  cel(ctx, P('M-10,-50 C-54,-54 -62,-10 -52,26 C-54,40 -62,50 -70,58 C-50,58 -36,46 -28,26 L20,-36Z'), hair, 3, -6, -6);
  faceBase(ctx, skin, true, o);
  const oo: HeadOpts = { ...o, blink: false, glow: '#ff9a2e' };
  eye(ctx, 8, 1, 9.5, 6.4, '#ff9a2e', oo, true, 0.95); eye(ctx, 33, 0, 6.6, 6, '#ff9a2e', oo, false, 0.95);
  brow(ctx, -8, -14, 19, -3, 9, '#180a10'); brow(ctx, 25, -3, 44, -14, 8, '#180a10');
  ctx.fillStyle = col('#2a1014');
  ctx.fill(P('M12,27 C18,23 24,24 27,26 C32,24 38,25 42,29 C36,28 31,28 28,29 C22,28 16,30 12,27Z M14,40 C20,43 32,43 38,39 C38,50 32,58 25,58 C18,56 14,50 14,40Z M-25,8 C-22,20 -14,32 -4,40 C-10,42 -20,34 -26,24Z'));
  mouth(ctx, 26, 35, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 8);
  if (!isOverride()) { ctx.strokeStyle = '#ff7a2a'; ctx.lineWidth = 2; ctx.stroke(P('M-6,14 L2,22 L-2,30 M-8,18 L-14,26')); }
  cel(ctx, P('M-34,-8 C-40,-34 -20,-44 10,-44 C40,-44 50,-30 47,-8 C44,-16 41,-20 37,-22 C36,-15 34,-10 30,-6 C29,-13 27,-18 23,-22 C20,-15 16,-10 10,-7 C11,-13 10,-18 7,-22 C1,-16 -5,-11 -12,-7 C-14,4 -17,16 -23,28 C-29,18 -33,4 -34,-8Z'), hair, 2.4, -3, -4);
  // kuluk tinggi berukir
  cel(ctx, P('M-38,-22 C-40,-40 -34,-60 -28,-104 C-10,-114 20,-114 36,-104 C40,-70 46,-44 46,-22 C22,-34 -12,-34 -38,-22Z'), gold, 3, -8, -4);
  if (!isOverride()) {
    ctx.strokeStyle = '#a85f18'; ctx.lineWidth = 1.7;
    ctx.stroke(P('M-36,-42 C-12,-52 22,-52 44,-42 M-32,-66 C-10,-75 20,-75 40,-66 M-29,-88 C-8,-96 18,-96 37,-88'));
    ctx.fillStyle = '#a85f18'; for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) ctx.fill(P(`M${-22 + i * 17},${-56 - r * 23} l6,-8 l6,8 l-6,6Z`));
  }
  cel(ctx, P('M-41,-20 C-14,-36 24,-36 48,-20 L48,-32 C24,-46 -14,-46 -42,-32Z'), gold, 2.4, 0, -4);
  cel(ctx, P('M14,-34 L27,-60 L40,-34 L27,-26Z'), gold, 2.2, -2, -3);
  if (!isOverride()) { ctx.fillStyle = '#e8322e'; ctx.beginPath(); ctx.ellipse(27, -38, 4, 6, 0, 0, TAU); ctx.fill(); }
  cel(ctx, P('M-30,-12 C-46,-20 -56,-38 -50,-54 C-42,-42 -32,-38 -24,-22 C-22,-8 -26,4 -31,10 C-37,4 -37,-6 -30,-12Z'), gold, 2.2, -2, -3);
  cel(ctx, P('M-30,14 C-36,18 -36,32 -30,38 C-25,32 -25,20 -30,14Z'), gold, 1.8, -1, -2);
}

export function headPenangsang(ctx: C2, o: HeadOpts) {
  const skin = mat('#e0b494', '#8f6272'), hair = mat('#2a2636', '#0c0a12'), silver = mat('#ffe08a', '#a8691f');
  cel(ctx, P('M-10,-60 C-58,-60 -66,-10 -58,14 C-66,30 -58,44 -68,62 C-72,74 -80,82 -86,88 C-62,90 -42,74 -36,54 C-32,66 -34,76 -38,86 C-22,72 -18,50 -22,26 L20,-40Z'), hair, 3, -6, -6);
  faceBase(ctx, skin, true, o);
  const oo: HeadOpts = { ...o, blink: false, glow: '#cf7bff' };
  eye(ctx, 8, 2, 9.6, 7, '#cf7bff', oo, true, 0.95); eye(ctx, 33, 1, 6.6, 6.6, '#cf7bff', oo, false, 0.95);
  brow(ctx, -7, -14, 18, -5, 4.6, '#14122e'); brow(ctx, 25, -5, 43, -14, 4.4, '#14122e');
  ctx.fillStyle = col('#14122e');
  ctx.fill(P('M10,27 C16,22 23,23 27,25 C32,22 38,24 43,29 C36,28 30,28 27,28 C21,28 16,30 10,27Z M18,41 C22,40 30,40 33,41 L27,54Z'));
  mouth(ctx, 26, 34, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 7);
  cel(ctx, P('M-26,-20 C-20,-6 -18,10 -24,34 C-30,22 -36,6 -34,-14Z'), hair, 2.4, -2, -3);
  cel(ctx, P('M-38,-36 L48,-36 C47,-20 45,-7 43,-2 C41,-9 38,-14 33,-17 C32,-11 29,-6 25,-3 C25,-9 23,-14 19,-17 C13,-11 5,-7 -3,-6 C-1,-10 -1,-14 -3,-17 C-12,-12 -18,-6 -22,2 C-28,-2 -36,-14 -38,-36Z'), hair, 2, -2, -3);
  // serban gelap
  cel(ctx, P('M-42,-16 C-56,-62 -4,-84 30,-64 C50,-52 52,-32 47,-14 C24,-30 -10,-32 -42,-16Z'), mat('#4a3226', '#1a0f12'), 3, -5, -7);
  if (!isOverride()) {
    line(ctx, [{ x: -44, y: -30 }, { x: -6, y: -52 }, { x: 44, y: -44 }], '#c99a45', 2.4);
    line(ctx, [{ x: -36, y: -50 }, { x: 4, y: -66 }, { x: 40, y: -56 }], '#c99a45', 2);
  }
  cel(ctx, P('M24,-54 L36,-66 L46,-50 L42,-34 L32,-34Z'), silver, 2.2, -2, -3);
  cel(ctx, P('M-40,-22 C-58,-20 -68,2 -66,30 C-56,16 -44,8 -34,-6Z'), mat('#4a3226', '#1a0f12'), 2.6, -2, -4);
  if (!isOverride()) { ctx.fillStyle = '#a24dff'; ctx.beginPath(); ctx.ellipse(36, -50, 3.4, 5, 0, 0, TAU); ctx.fill(); }
}


/** Prabu Arga Wisesa, tokoh karangan: raja tua berkumis dan berjanggut kelabu, berikat kepala nila tinggi dengan daun lontar emas. */
export function headArga(ctx: C2, o: HeadOpts) {
  const skin = mat('#d3a07a', '#8a574a'), hair = mat('#b9b6c8', '#6a6684'), kain = mat('#4a52a8', '#1e2154'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-30,-30 C-52,-18 -54,18 -44,40 C-40,56 -48,68 -60,76 C-34,80 -20,62 -20,40 L-14,-20Z'), hair, 2.8, -5, -5);
  faceBase(ctx, skin, true, o);
  eye(ctx, 8, 2, 9.4, 6, '#6a78e0', o, true, 0.85); eye(ctx, 33, 1, 6.4, 5.8, '#6a78e0', o, false, 0.85);
  brow(ctx, -8, -12, 18, -6, 5.6, '#8f8ba6'); brow(ctx, 25, -6, 44, -12, 5.2, '#8f8ba6');
  mouth(ctx, 26, 35, o, 7);
  // kumis menjuntai dan janggut runcing
  cel(ctx, P('M27,24 C18,18 6,22 0,36 C2,48 -2,54 -6,56 C6,52 12,44 14,34 C18,30 23,29 27,29 C34,30 40,31 44,36 C46,44 50,50 56,52 C52,46 52,38 49,32 C44,22 34,18 27,24Z'), hair, 2, -2, -2);
  cel(ctx, P('M12,42 C20,40 34,40 42,42 C42,56 36,72 27,84 C18,72 12,56 12,42Z'), hair, 2.4, -3, -3);
  // ikat kepala nila berlipat, dengan bilah lontar emas berdiri di depannya
  cel(ctx, P('M-30,-30 C-36,-66 -8,-84 16,-82 C40,-78 50,-56 47,-30 C24,-42 -6,-42 -30,-30Z'), kain, 2.8, -7, -5);
  cel(ctx, P('M-24,-60 C-34,-78 -44,-84 -56,-84 C-50,-70 -42,-58 -28,-50Z'), kain, 2.4, -3, -3);
  for (const [x, a] of [[-6, -0.34], [8, 0], [22, 0.34]] as const) { ctx.save(); ctx.translate(x, -66); ctx.rotate(a); cel(ctx, P('M-5,0 L-5,-30 Q0,-40 5,-30 L5,0Z'), gold, 2, -2, -2); ctx.restore(); }
  cel(ctx, P('M-34,-30 C-10,-48 26,-48 49,-32 L47,-20 C24,-34 -10,-34 -32,-18Z'), gold, 2.6, -5, -4);
  if (!isOverride()) { ctx.fillStyle = '#2b2f6e'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(-16 + i * 13, -34 - Math.sin(i / 4 * Math.PI) * 5, 2.2, 0, TAU); ctx.fill(); } }
}

/** Prabu Siliwangi: mahkota emas bersusun dengan sayap di kedua sisi, terinspirasi mahkota Binokasih. */
export function headSiliwangi(ctx: C2, o: HeadOpts) {
  const skin = mat('#d9a271', '#8f5a48'), hair = mat('#3a3542', '#121019'), gold = mat('#ffe08a', '#b3701f'), jade = mat('#5fd0a8', '#1c6a5a');
  cel(ctx, P('M-10,-52 C-52,-54 -60,-14 -52,20 C-54,40 -64,54 -74,66 C-50,66 -34,48 -27,24 L20,-36Z'), hair, 3, -6, -6);
  faceBase(ctx, skin, true, o);
  const oo: HeadOpts = { ...o, blink: o.blink, glow: '#ffe9a8' };
  eye(ctx, 8, 2, 9.6, 6.8, '#ffe9a8', oo, true, 0.85); eye(ctx, 33, 1, 6.6, 6.4, '#ffe9a8', oo, false, 0.85);
  brow(ctx, -7, -13, 18, -6, 5.6, '#121019'); brow(ctx, 25, -6, 43, -13, 5.2, '#121019');
  ctx.fillStyle = col('#1b1622'); // kumis melintang dan jenggot pendek
  ctx.fill(P('M27,25 C20,20 10,22 2,31 C10,30 18,31 27,29 C35,31 41,30 49,30 C44,22 34,20 27,25Z M19,42 C23,40 31,40 35,42 C34,50 31,56 27,58 C23,56 20,50 19,42Z'));
  mouth(ctx, 26, 35, o, 7);
  cel(ctx, P('M-34,-8 C-42,-40 -14,-50 14,-48 C42,-46 50,-30 47,-8 C44,-17 40,-21 35,-23 C32,-14 28,-9 22,-6 C22,-13 20,-18 16,-22 C9,-14 0,-9 -11,-7 C-14,6 -18,18 -24,30 C-30,18 -33,4 -34,-8Z'), hair, 2.4, -3, -4);
  // susunan mahkota
  cel(ctx, P('M-8,-96 C-6,-112 2,-120 7,-136 C12,-120 20,-112 22,-96Z'), gold, 2.2, -3, -3);
  cel(ctx, P('M-20,-78 C-20,-94 -8,-100 7,-101 C22,-100 34,-94 34,-78Z'), gold, 2.4, -5, -3);
  cel(ctx, P('M-32,-54 C-32,-74 -14,-82 7,-83 C28,-82 45,-74 45,-54Z'), gold, 2.6, -6, -4);
  cel(ctx, P('M-40,-22 C-42,-42 -32,-56 -26,-60 C-4,-66 24,-66 40,-59 C46,-52 49,-38 47,-22 C22,-35 -12,-35 -40,-22Z'), gold, 3, -7, -4);
  if (!isOverride()) {
    ctx.strokeStyle = '#a8691f'; ctx.lineWidth = 1.7; ctx.stroke(P('M-36,-40 C-12,-51 22,-51 45,-40 M-26,-62 C-4,-70 24,-70 40,-62 M-16,-84 C0,-90 16,-90 30,-84'));
    ctx.fillStyle = '#fff3c4'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-26 + i * 12.6, -53 - Math.sin(i / 5 * Math.PI) * 4, 2, 0, TAU); ctx.fill(); }
  }
  // sayap kiri kanan mahkota
  cel(ctx, P('M-34,-34 C-54,-38 -66,-54 -66,-78 C-56,-70 -50,-70 -44,-74 C-44,-62 -38,-54 -28,-50Z'), gold, 2.4, -3, -4);
  cel(ctx, P('M40,-34 C50,-38 58,-48 60,-66 C53,-61 49,-62 45,-66 C43,-56 40,-50 34,-46Z'), gold, 2, -2, -3);
  cel(ctx, P('M16,-34 L27,-58 L38,-34 L27,-26Z'), gold, 2.2, -2, -3); cel(ctx, P('M22,-38 L27,-49 L32,-38 L27,-33Z'), jade, 1.4, -1, -2);
  cel(ctx, P('M-30,12 C-37,16 -37,32 -30,40 C-24,32 -24,18 -30,12Z'), gold, 1.8, -1, -2);
}

/** Gajah Mada: muka lebar, dahi terbuka, gelung kecil bercincin emas, kumis tebal yang turun di ujung. */
/** Raden Kian Santang: muda, rambut digelung di tengkuk, iket putih berpelisir emas khas Sunda. */
export function headKianSantang(ctx: C2, o: HeadOpts) {
  const skin = mat('#e0aa7a', '#97604c'), hair = mat('#33303c', '#100e16'), gold = mat('#ffe08a', '#b3701f'), kain = mat('#fbf4e2', '#b2a488');
  cel(ctx, P('M-10,-50 C-48,-52 -56,-18 -50,12 C-56,22 -66,26 -70,38 C-58,46 -40,40 -34,26 L20,-34Z'), hair, 3, -5, -5);
  faceBase(ctx, skin, true, o);
  eye(ctx, 8, 2, 9.6, 6.8, '#3a2418', o, true, 0.85); eye(ctx, 33, 1, 6.6, 6.4, '#3a2418', o, false, 0.85);
  brow(ctx, -7, -12, 18, -7, 5, '#100e16'); brow(ctx, 25, -7, 43, -12, 4.6, '#100e16');
  mouth(ctx, 26, 35, o, 7);
  cel(ctx, P('M-33,-8 C-38,-32 -16,-44 12,-42 C38,-40 48,-28 47,-12 C40,-24 28,-28 14,-27 C0,-26 -12,-18 -18,-4 C-22,6 -24,14 -28,20 C-32,12 -33,2 -33,-8Z'), hair, 2.2, -3, -3);
  cel(ctx, P('M-40,-20 C-42,-52 -18,-66 8,-66 C32,-66 50,-52 49,-24 C28,-40 -14,-40 -40,-20Z'), kain, 2.8, -7, -5);
  cel(ctx, P('M-36,-46 C-52,-56 -68,-52 -74,-40 C-62,-42 -52,-38 -46,-30 C-56,-24 -60,-12 -58,-2 C-46,-12 -38,-20 -34,-32Z'), kain, 2.4, -3, -4);
  cel(ctx, P('M2,-64 L18,-86 L28,-62Z'), kain, 2.4, -3, -3);
  cel(ctx, P('M-40,-22 C-14,-42 26,-42 49,-26 L48,-18 C26,-33 -12,-33 -40,-13Z'), gold, 2, -2, -3);
}

/** Ki Ageng Sela: petani setengah baya, janggut pendek beruban, iket soga. */
export function headSela(ctx: C2, o: HeadOpts) {
  const skin = mat('#c98f63', '#7f4c3a'), hair = mat('#4a4450', '#1c1822'), kain = mat('#8e5a34', '#47261a');
  cel(ctx, P('M-10,-48 C-44,-48 -52,-16 -44,14 C-40,26 -34,30 -28,30 L-20,-30Z'), hair, 2.8, -5, -5);
  faceBase(ctx, skin, true, o);
  eye(ctx, 8, 2.4, 9, 6, '#3a2418', o, true, 0.6); eye(ctx, 33, 1.4, 6.2, 5.6, '#3a2418', o, false, 0.6);
  brow(ctx, -7, -12, 18, -9, 4.6, '#8d8690'); brow(ctx, 25, -9, 43, -12, 4.2, '#8d8690');
  cel(ctx, P('M27,26 C21,22 12,24 7,29 C14,29 21,31 27,30 C33,31 40,30 45,28 C40,23 33,22 27,26Z M14,44 C24,40 36,40 42,43 C38,54 32,59 27,59 C22,57 16,52 14,44Z'), mat('#b9b2bc', '#6d6674'), 1.8, -2, -3);
  mouth(ctx, 26, 35, o, 7);
  cel(ctx, P('M-40,-18 C-44,-52 -20,-68 8,-68 C34,-68 52,-52 49,-22 C28,-38 -14,-38 -40,-18Z'), kain, 2.8, -7, -5);
  cel(ctx, P('M-34,-48 C-52,-52 -64,-40 -62,-24 C-54,-34 -46,-34 -40,-30Z'), kain, 2.4, -3, -4);
  if (!isOverride()) line(ctx, [{ x: -41, y: -24 }, { x: 2, y: -41 }, { x: 49, y: -27 }], '#e8c878', 2.6);
}

/** Ki Ajar Wilis: rambut digelung putih, ikat kain polos, janggut panjang sampai dada, mata menyipit teduh. */
export function headAjar(ctx: C2, o: HeadOpts) {
  const skin = mat('#c28a62', '#7a4836'), uban = mat('#f1eee6', '#a5a096'), kain = mat('#efe8d8', '#9d9482');
  cel(ctx, P('M-10,-48 C-46,-48 -56,-10 -46,22 C-40,34 -30,36 -24,32 L-20,-30Z'), uban, 2.8, -5, -5);
  cel(ctx, P('M-30,-58 C-48,-82 -20,-96 -6,-78 C-2,-68 -16,-58 -30,-58Z'), uban, 2.6, -3, -4);
  faceBase(ctx, skin, true, o);
  eye(ctx, 8, 2.4, 8.6, 4.8, '#3a2418', o, true, 0.72); eye(ctx, 33, 1.4, 6, 4.6, '#3a2418', o, false, 0.72);
  brow(ctx, -9, -10, 18, -11, 5, '#f1eee6'); brow(ctx, 25, -11, 45, -9, 4.6, '#f1eee6');
  mouth(ctx, 26, 35, o, 7);
  cel(ctx, P('M27,26 C20,21 10,24 2,36 C12,31 20,32 27,30 C34,32 42,31 50,35 C44,24 34,21 27,26Z'), uban, 1.8, -2, -3);
  cel(ctx, P('M-16,28 C-2,42 8,44 18,42 C24,46 32,46 40,41 C46,38 50,34 52,28 C56,48 44,58 46,72 C38,70 34,80 32,90 C24,82 20,86 14,94 C10,80 2,82 -4,84 C-2,70 -10,66 -20,62 C-12,54 -18,40 -16,28Z'), uban, 2.2, -4, -5);
  cel(ctx, P('M-40,-22 C-36,-52 -14,-64 10,-62 C34,-62 48,-48 48,-28 C26,-40 -16,-40 -40,-22Z'), kain, 2.6, -6, -4);
}

/** Dandang Gendis: kuluk emas bertingkat, kumis melintang, dan mata ketiga di dahi yang terbuka saat ia bersuara. */
export function headKertajaya(ctx: C2, o: HeadOpts) {
  const skin = mat('#d49c6c', '#8c5744'), hair = mat('#2e2630', '#0e0a12'), gold = mat('#ffdc7e', '#a85f18'), merah = mat('#b2334a', '#541024');
  cel(ctx, P('M-10,-48 C-50,-50 -60,-8 -48,28 C-52,44 -60,52 -68,56 C-48,60 -30,48 -24,28 L18,-34Z'), hair, 3, -6, -6);
  faceBase(ctx, skin, true, o);
  eye(ctx, 8, 2, 9.2, 5.8, '#4a1a14', o, true, 0.9); eye(ctx, 33, 1, 6.4, 5.4, '#4a1a14', o, false, 0.9);
  brow(ctx, -10, -12, 19, -5, 7.4, '#180c12'); brow(ctx, 25, -5, 46, -13, 6.6, '#180c12');
  mouth(ctx, 26, 35, o, 8);
  cel(ctx, P('M27,27 C18,21 6,25 -6,19 C0,33 14,35 27,31 C40,35 50,32 54,22 C46,27 36,22 27,27Z'), hair, 2, -2, -2);
  cel(ctx, P('M-40,-22 C-38,-50 -12,-62 12,-60 C36,-60 50,-46 50,-24 C26,-38 -16,-38 -40,-22Z'), gold, 2.8, -6, -4);
  cel(ctx, P('M-28,-48 L-20,-76 L-4,-60 L10,-96 L24,-60 L40,-76 L44,-46 C24,-56 -6,-58 -28,-48Z'), gold, 2.8, -6, -5);
  cel(ctx, P('M10,-88 L16,-74 L10,-64 L4,-74Z'), merah, 1.8, -2, -2);
  cel(ctx, P('M-30,-12 C-46,-6 -48,18 -36,30 C-30,20 -30,4 -24,-6Z'), gold, 2.2, -2, -3);
  if (o.mood === 'shout') { eye(ctx, 21, -22, 6.4, 6.6, '#ffcf3a', { ...o, blink: false, glow: '#ffcf3a' }, true, 0.6); }
  else if (!isOverride()) { ctx.strokeStyle = col(INK); ctx.lineWidth = 2.2; ctx.stroke(P('M17,-26 Q21,-21 17,-16')); }
}
/** Brahmana: kepala gundul bergelung kecil di puncak, janggut pendek beruban, dan titik di dahi. */
export function headBrahmana(ctx: C2, o: HeadOpts) {
  const skin = mat('#c99065', '#80503a'), uban = mat('#d8d2c6', '#8c8578'), hair = mat('#3a3238', '#141016');
  cel(ctx, P('M-16,-56 C-30,-84 6,-96 14,-70 C12,-58 -2,-52 -16,-56Z'), hair, 2.6, -3, -4);
  faceBase(ctx, skin, true, o);
  eye(ctx, 8, 2.4, 8.4, 5, '#3a2418', o, true, 0.6); eye(ctx, 33, 1.4, 5.8, 4.8, '#3a2418', o, false, 0.6);
  brow(ctx, -8, -10, 18, -11, 4.6, '#6a6258'); brow(ctx, 25, -11, 44, -9, 4.2, '#6a6258');
  mouth(ctx, 26, 35, o, 7);
  cel(ctx, P('M-14,30 C0,44 14,46 26,44 C36,46 46,40 50,32 C50,52 40,66 24,68 C4,66 -12,50 -14,30Z'), uban, 2.2, -4, -5);
  cel(ctx, P('M-38,-20 C-36,-52 -12,-62 10,-60 C34,-60 46,-46 46,-28 C24,-40 -14,-40 -38,-20Z'), skin, 2.6, -6, -4);
  if (!isOverride()) { ctx.fillStyle = '#f4efe2'; ctx.beginPath(); ctx.arc(22, -24, 3.6, 0, Math.PI * 2); ctx.fill(); }
}
/** Sang Bledheg menjelma orang tua: kulit sewarna mendung, rambut dan janggut putih menyala ke atas, mata kuning. */
export function headBledheg(ctx: C2, o: HeadOpts) {
  const skin = mat('#aebdd6', '#5d6a90'), uban = mat('#f4f8ff', '#9fb0d8'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-8,-46 L-34,-92 L-30,-64 L-62,-84 L-50,-50 L-88,-52 L-58,-26 L-92,-8 L-56,-2 L-76,30 L-44,18 L-48,48 L-24,22 L20,-34Z'), uban, 2.8, -5, -5);
  faceBase(ctx, skin, true, o); const st = o.mood === 'angry' || o.mood === 'shout' ? 0.85 : 0.5, oo: HeadOpts = { ...o, glow: '#ffe14a' };
  eye(ctx, 8, 2.4, 9.8, 7.4, '#ffe14a', oo, true, st); eye(ctx, 33, 1.4, 6.8, 7, '#ffe14a', oo, false, st);
  brow(ctx, -12, -18, 18, -9 + st * 4, 7, '#f4f8ff'); brow(ctx, 25, -9 + st * 4, 48, -19, 6.4, '#f4f8ff');
  mouth(ctx, 26, 35, o, 8);
  cel(ctx, P('M27,26 C20,20 8,22 -4,34 C8,31 18,33 27,30 C36,33 46,30 54,32 C46,22 34,20 27,26Z'), uban, 2, -2, -3);
  cel(ctx, P('M-22,20 C-6,40 8,44 18,42 C24,46 32,46 40,41 C48,38 52,30 54,22 C58,46 46,56 50,70 C40,66 36,74 36,84 C26,74 22,80 16,90 C10,76 2,80 -8,82 C-4,70 -12,64 -26,62 C-16,54 -24,40 -22,20Z'), uban, 2.4, -5, -6);
  cel(ctx, P('M-30,-40 L-20,-78 L-6,-52 L6,-92 L18,-52 L34,-84 L36,-46 L54,-62 L47,-26 C28,-40 -10,-42 -36,-24Z'), uban, 2.8, -6, -5);
  cel(ctx, P('M-40,-24 C-14,-44 26,-44 49,-28 L48,-19 C26,-34 -12,-34 -40,-15Z'), gold, 2, -2, -3);
}

export function headGajahMada(ctx: C2, o: HeadOpts) {
  const skin = mat('#bf7f55', '#74402f'), hair = mat('#322a30', '#0f0b12'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-26,-56 C-40,-78 -16,-96 4,-88 C20,-82 18,-64 4,-57Z'), hair, 2.8, -4, -5);
  cel(ctx, P('M-25,-57 C-14,-66 -2,-67 7,-62 L6,-51 C-4,-56 -16,-54 -24,-48Z'), gold, 2, 0, -3);
  cel(ctx, P('M-4,-60 C-44,-62 -58,-30 -48,4 C-46,20 -40,30 -34,36 C-30,26 -28,16 -25,6 L18,-40Z'), hair, 2.8, -5, -5);
  // rahang lebih lebar dari tokoh lain
  cel(ctx, P('M-26,10 C-24,30 -10,50 8,55 C24,58 40,44 44,20 L30,0Z'), skin, 3, 0, 0);
  faceBase(ctx, skin, true, o);
  if (!isOverride()) { ctx.fillStyle = skin.lit; ctx.fill(P('M-18,-34 C-6,-44 26,-44 38,-28 C40,-22 40,-18 38,-15 C24,-14 8,-15 -6,-12 C-14,-14 -18,-24 -18,-34Z')); ctx.strokeStyle = skin.shade; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M4,-28 C14,-31 24,-31 32,-28 M20,-12 L22,-19 M27,-12 L27,-19 M10,24 C6,30 5,36 7,42 M42,24 C44,30 43,36 40,41')); }
  const oo: HeadOpts = { ...o, glow: '#8ff5dd' };
  eye(ctx, 8, 1, 9.4, 6, '#8ff5dd', oo, true, 1); eye(ctx, 33, 0, 6.6, 5.6, '#8ff5dd', oo, false, 1);
  brow(ctx, -9, -13, 19, -2, 9.4, '#130d14'); brow(ctx, 25, -2, 45, -13, 8.4, '#130d14');
  ctx.fillStyle = col('#1a1217'); ctx.fill(P('M27,24 C20,19 11,21 5,29 C3,35 3,40 5,44 C8,36 13,31 20,30 C23,29 25,29 27,28 C30,29 33,29 36,30 C42,31 46,36 48,43 C51,36 50,30 46,26 C40,20 33,20 27,24Z'));
  mouth(ctx, 26, 37, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 9);
  // rambut depan tersisir ke belakang; dahinya sengaja terbuka
  cel(ctx, P('M-32,-6 C-44,-44 -16,-66 16,-62 C40,-59 50,-42 47,-20 C40,-38 26,-46 8,-44 C-8,-42 -18,-32 -20,-16 C-22,-4 -22,8 -27,18 C-31,10 -32,2 -32,-6Z'), hair, 2.6, -4, -4);
  if (!isOverride()) { ctx.strokeStyle = '#6a5a64'; ctx.lineWidth = 1.8; ctx.stroke(P('M-26,-18 C-26,-38 -10,-54 12,-56 M-14,-34 C-6,-46 8,-52 24,-50')); }
  cel(ctx, P('M-30,-12 C-46,-18 -54,-32 -50,-46 C-42,-38 -32,-34 -25,-22 C-23,-10 -26,2 -31,10 C-37,4 -37,-6 -30,-12Z'), gold, 2.2, -2, -3);
  cel(ctx, P('M-30,14 C-36,18 -36,32 -30,38 C-25,32 -25,20 -30,14Z'), gold, 1.8, -1, -2);
}

/** Prabu Hayam Wuruk: muda, rambut supit urang yang melengkung ke ubun-ubun, jamang emas dan sumping. */
export function headHayamWuruk(ctx: C2, o: HeadOpts) {
  const skin = mat('#efc096', '#b57a5c'), hair = mat('#3b2c3c', '#150e1a'), gold = mat('#ffe08a', '#b3701f');
  // supit urang: dua lengkung rambut dari tengkuk yang menjapit di atas kepala
  cel(ctx, P('M-22,-30 C-62,-34 -76,-78 -44,-98 C-20,-112 14,-104 24,-82 C28,-72 22,-64 14,-66 C10,-82 -10,-90 -26,-80 C-42,-70 -36,-50 -14,-46Z'), hair, 3, -5, -5);
  if (!isOverride()) { ctx.strokeStyle = '#806a86'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M-46,-46 C-62,-66 -52,-90 -30,-95 C-10,-99 8,-94 16,-82 M-36,-46 C-50,-64 -42,-82 -26,-87')); }
  cel(ctx, P('M12,-68 C16,-78 28,-76 28,-66 C27,-59 16,-58 12,-68Z'), gold, 1.8, -2, -3);
  cel(ctx, P('M-8,-56 C-46,-56 -56,-22 -46,8 C-44,20 -38,26 -32,28 C-30,18 -28,10 -25,2 L20,-38Z'), hair, 2.8, -6, -5);
  faceBase(ctx, skin, true, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 0.6 : 0.28;
  eye(ctx, 7, 3.4, 10.2, 10.6, '#b8743a', o, true, st); eye(ctx, 32.6, 2.4, 7, 9.8, '#b8743a', o, false, st);
  brow(ctx, -6, -13, 18, -12 + st * 5, 3.8, '#241824'); brow(ctx, 25, -12 + st * 5, 41, -14, 3.6, '#241824');
  mouth(ctx, 25, 33, o, 7.6);
  cel(ctx, P('M-34,-10 C-44,-46 -12,-62 18,-58 C44,-54 51,-34 47,-10 C44,-17 41,-22 37,-25 C30,-28 14,-29 4,-26 C-6,-22 -13,-14 -15,-4 C-16,8 -19,20 -25,30 C-30,18 -34,4 -34,-10Z'), hair, 2.6, -4, -4);
  if (!isOverride()) { ctx.fillStyle = '#6d5874'; ctx.fill(P('M-27,-18 C-26,-4 -26,10 -27,22 C-30,8 -31,-6 -30,-17Z')); }
  jamang(ctx, gold);
  cel(ctx, P('M-30,-14 C-46,-20 -54,-34 -50,-46 C-42,-38 -34,-34 -26,-22 C-24,-12 -26,2 -30,10 C-36,4 -36,-6 -30,-14Z'), gold, 2, -2, -3);
  // bunga cempaka di telinga
  if (!isOverride()) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; cel(ctx, P(`M-34,18 q${Math.cos(a - 0.4) * 9},${Math.sin(a - 0.4) * 9} ${Math.cos(a) * 11},${Math.sin(a) * 11} q${Math.cos(a + 2.4) * 5},${Math.sin(a + 2.4) * 5} ${-Math.cos(a) * 11},${-Math.sin(a) * 11}Z`), mat('#fff4d0', '#e8b45a'), 1.3, -1, -1); }
}

/** Prabu Jayabaya: matang dan teduh, berkumis dan berjanggut pendek, bermahkota tinggi bersusun seperti arca Wisnu zaman Kediri. */
export function headJayabaya(ctx: C2, o: HeadOpts) {
  const skin = mat('#dca577', '#9a6049'), hair = mat('#2a2530', '#0e0b12'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-8,-50 C-46,-48 -56,-14 -48,16 C-46,34 -54,44 -62,56 C-42,58 -28,44 -25,20 L20,-36Z'), hair, 2.8, -6, -5);
  faceBase(ctx, skin, true, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 0.55 : 0.34;
  eye(ctx, 8, 3.4, 9.6, 8.8, '#8a5a2a', o, true, st); eye(ctx, 32.6, 2.6, 6.6, 8.2, '#8a5a2a', o, false, st);
  brow(ctx, -6, -11, 18, -11 + st * 5, 4.2, INK); brow(ctx, 25, -11 + st * 5, 42, -12, 3.8, INK);
  mouth(ctx, 26, 34, o, 7.2);
  if (!isOverride()) { ctx.strokeStyle = '#241c26'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke(P('M25,27 C19,27 14,30 10,34 M27,27 C33,27 37,29 40,33')); }
  cel(ctx, P('M12,42 C18,45 30,45 36,41 C34,52 29,58 23,59 C17,56 13,50 12,42Z'), hair, 1.8, -2, -3);
  cel(ctx, P('M-34,-12 C-36,-32 -16,-40 6,-38 C28,-37 42,-32 47,-14 C40,-22 30,-25 16,-24 C0,-22 -10,-18 -14,-6 C-16,6 -19,18 -25,28 C-30,16 -34,2 -34,-12Z'), hair, 2.4, -4, -4);
  // mahkota kirita: tiga susun yang menyempit ke atas, berpuncak kuncup
  cel(ctx, P('M-30,-32 C-30,-56 -22,-70 -16,-78 L32,-80 C38,-70 44,-56 44,-34 C24,-42 -8,-42 -30,-32Z'), gold, 2.6, -5, -5);
  cel(ctx, P('M-16,-78 C-15,-90 -9,-97 -4,-101 L22,-102 C28,-96 32,-90 32,-80 C18,-84 -2,-83 -16,-78Z'), gold, 2.2, -4, -4);
  cel(ctx, P('M-4,-101 C-4,-112 4,-116 9,-126 C14,-116 22,-112 22,-102 C14,-105 4,-105 -4,-101Z'), gold, 2, -3, -3);
  cel(ctx, P('M-38,-22 C-24,-40 12,-44 48,-32 L47,-22 C20,-34 -12,-32 -37,-12Z'), gold, 2.2, -2, -3);
  if (!isOverride()) {
    ctx.strokeStyle = '#a8691f'; ctx.lineWidth = 1.6; ctx.stroke(P('M-24,-58 C-6,-66 20,-67 39,-58 M-19,-70 C-4,-76 18,-77 35,-70 M-10,-90 C2,-93 16,-93 28,-91'));
    for (const [x, y, r] of [[8, -55, 5.4], [-15, -49, 3], [30, -50, 3], [9, -90, 3]] as const) { ctx.fillStyle = '#1f8578'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.72, r, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#eafff9'; ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.35, r * 0.24, 0, TAU); ctx.fill(); }
  }
  cel(ctx, P('M-28,-12 C-46,-18 -54,-30 -50,-42 C-42,-36 -34,-30 -25,-20 C-23,-10 -25,2 -29,8 C-35,3 -35,-4 -28,-12Z'), gold, 2, -2, -3);
  cel(ctx, P('M-30,14 C-37,19 -37,33 -30,39 C-24,33 -24,21 -30,14Z'), gold, 1.8, -1, -2);
}

/** Prajurit Bhayangkara: iket merah tua berpelat emas, sorot matanya kehijauan karena mengikuti bayangan tuannya. */
export function headBhayangkara(ctx: C2, o: HeadOpts) {
  const skin = mat('#c98c5f', '#85503b'), kain = mat('#a92c30', '#54121f'), gold = mat('#ffd873', '#a8691f'), hair = mat('#2c2632', '#100c16');
  cel(ctx, P('M-24,-54 C-34,-74 -8,-84 0,-70 C2,-60 -4,-54 -14,-50Z'), hair, 2.6, -3, -4);
  faceBase(ctx, skin, true, o);
  const oo = { ...o, blink: false, glow: '#a8f5e2' };
  eye(ctx, 9, 3, 8.8, 6.6, '#2fd6b4', oo, true, 0.95); eye(ctx, 33, 2, 6.2, 6, '#2fd6b4', oo, false, 0.95);
  brow(ctx, -6, -12, 18, -3, 6.4, INK); brow(ctx, 26, -3, 43, -12, 5.6, INK);
  mouth(ctx, 26, 34, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 8);
  cel(ctx, P('M-34,-18 L46,-24 C46,-17 45,-12 43,-8 C39,-13 34,-15 28,-15 C14,-15 0,-12 -12,-8 C-15,4 -18,14 -23,26 C-29,12 -33,-2 -34,-18Z'), hair, 2, -2, -3);
  cel(ctx, P('M-38,-10 C-48,-52 -4,-68 32,-54 C46,-48 50,-32 47,-18 C22,-30 -12,-28 -38,-10Z'), kain, 3, -4, -6);
  if (!isOverride()) line(ctx, [{ x: -40, y: -24 }, { x: 0, y: -42 }, { x: 47, y: -34 }], '#efe1c2', 3.4);
  cel(ctx, P('M18,-52 L29,-66 L40,-50 L40,-28 L29,-22 L19,-28Z'), gold, 2.2, -2, -3);
  if (!isOverride()) { ctx.fillStyle = '#1f8578'; ctx.beginPath(); ctx.arc(29.5, -40, 4.6, 0, TAU); ctx.fill(); }
  cel(ctx, P('M-36,-16 C-54,-22 -64,-10 -68,6 C-58,0 -50,0 -44,6 C-48,12 -50,18 -48,26 C-40,16 -34,4 -32,-6Z'), kain, 2.4, -2, -3);
}

/** Danang Sutawijaya: masih belia, iket prada dengan ujung berkibar, rambut panjang. */
export function headSutawijaya(ctx: C2, o: HeadOpts) {
  const skin = mat('#e6b287', '#a56a50'), hair = mat('#33404f', '#101722'), kain = mat('#17697a', '#0a2f45'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-10,-56 C-52,-58 -62,-18 -52,14 C-50,34 -56,50 -66,68 C-44,66 -30,48 -26,22 L20,-40Z'), hair, 3, -6, -6);
  faceBase(ctx, skin, true, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 0.75 : 0.42;
  eye(ctx, 7, 3, 10.6, 10.4, '#3fc0e8', o, true, st); eye(ctx, 32.8, 2, 7, 9.8, '#3fc0e8', o, false, st);
  brow(ctx, -7, -14, 18, -9 + st * 5, 5, '#101722'); brow(ctx, 25, -9 + st * 5, 42, -15, 4.6, '#101722');
  mouth(ctx, 25, 33, o, 8);
  cel(ctx, P('M-34,-8 C-44,-48 -12,-60 18,-56 C44,-52 51,-34 47,-4 C44,-12 41,-18 37,-21 C37,-12 34,-5 29,1 C29,-8 27,-15 22,-21 C20,-12 15,-4 7,1 C9,-8 8,-15 4,-21 C-3,-14 -8,-8 -13,-3 C-15,10 -19,22 -25,33 C-30,20 -34,6 -34,-8Z'), hair, 2.6, -4, -4);
  if (!isOverride()) { ctx.fillStyle = '#6f8ba4'; ctx.fill(P('M-26,-20 C-25,-6 -25,10 -26,24 C-30,8 -31,-6 -30,-18Z M10,-24 C9,-16 5,-9 0,-4 C2,-12 3,-18 2,-25Z M32,-24 C32,-16 30,-10 28,-5 C28,-13 27,-19 24,-25Z')); }
  // ujung iket berkibar di belakang
  cel(ctx, P('M-36,-34 C-58,-42 -74,-32 -90,-16 C-72,-18 -62,-14 -52,-6 C-60,4 -66,12 -76,18 C-54,16 -40,2 -32,-16Z'), kain, 2.6, -3, -4);
  cel(ctx, P('M-40,-22 C-50,-64 -6,-80 28,-64 C48,-54 52,-36 47,-20 C22,-36 -12,-36 -40,-22Z'), kain, 3, -5, -6);
  if (!isOverride()) { line(ctx, [{ x: -42, y: -30 }, { x: 0, y: -45 }, { x: 47, y: -34 }], '#ffd873', 3); ctx.fillStyle = '#ffd873'; for (let i = 0; i < 5; i++) ctx.fill(P(`M${-26 + i * 15},${-52 - Math.sin((i + 0.6) / 5 * Math.PI) * 9} l4,-6 l4,6 l-4,6Z`)); }
  cel(ctx, P('M18,-50 L30,-70 L41,-50 L39,-34 L22,-34Z'), gold, 2.2, -2, -3);
  if (!isOverride()) { ctx.fillStyle = '#4fc3ff'; ctx.beginPath(); ctx.ellipse(30, -46, 4, 6, 0, 0, TAU); ctx.fill(); }
}

/** Suntiang, mahkota kembang goyang pengantin Minang. Milik Siti Lampir masih utuh; di kepala Mak Lampir tinggal separuh, bengkok, dan kusam. */
function suntiang(ctx: C2, utuh: boolean, t: number) {
  const emas = utuh ? mat('#ffe08a', '#b3701f') : mat('#a48a62', '#4e3a30'), kelopak = utuh ? mat('#fff0b8', '#dd9430') : mat('#94805f', '#453629'), n = 13;
  const bunga = (x: number, y: number, r: number, a: number) => { const p = new Path2D(); for (let i = 0; i <= 24; i++) { const q = a + i / 24 * TAU, w = r * (0.72 + 0.28 * Math.cos(q * 6 - a * 6)); if (i) p.lineTo(x + Math.cos(q) * w, y + Math.sin(q) * w); else p.moveTo(x + Math.cos(q) * w, y + Math.sin(q) * w); } p.closePath(); cel(ctx, p, kelopak, 1.6, -1.2, -1.6); if (!isOverride()) { ctx.fillStyle = utuh ? '#d8323a' : '#5a3040'; ctx.beginPath(); ctx.arc(x, y, r * 0.24, 0, TAU); ctx.fill(); } };
  for (let i = 0; i < n; i++) {
    const hilang = !utuh && [1, 2, 5, 7, 8, 11].includes(i), a = (-196 + i * 212 / (n - 1)) * Math.PI / 180 + (utuh ? Math.sin(t * 2.2 + i) * 0.012 : ((i * 37) % 5 - 2) * 0.07), r = hilang ? 48 + (i * 13) % 9 : (i % 2 ? 78 : 70), dx = Math.cos(a), dy = Math.sin(a);
    ctx.strokeStyle = col(INK); ctx.lineCap = 'round'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(5 + dx * 26, -26 + dy * 26); ctx.lineTo(5 + dx * r, -26 + dy * r); ctx.stroke(); ctx.strokeStyle = col(emas.shade); ctx.lineWidth = 2.6; ctx.stroke();
    if (hilang) continue; bunga(5 + dx * r, -26 + dy * r, i % 2 ? 8.6 : 7.4, a); bunga(5 + dx * (r - 17), -26 + dy * (r - 17), 6.4, a + 0.4);
  }
}
/** Lengkung dasar suntiang di atas garis rambut. */
function dasarSuntiang(ctx: C2, utuh: boolean) {
  const emas = utuh ? mat('#ffe08a', '#b3701f') : mat('#a48a62', '#4e3a30'); cel(ctx, P('M-39,-16 C-42,-54 46,-58 48,-18 C46,-28 36,-39 5,-40 C-22,-39 -34,-29 -39,-16Z'), emas, 2.2, -2, -3);
  if (!isOverride()) for (let i = 0; i < 7; i++) { if (!utuh && (i === 2 || i === 5)) continue; const u = i / 6, x = -30 + u * 70, y = -33 - Math.sin(u * Math.PI) * 13; ctx.fillStyle = utuh ? '#d8323a' : '#5a3040'; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, TAU); ctx.fill(); }
}
const MUKA_TIRUS = P('M-29,-26 C-24,-54 34,-54 42,-20 C44,-10 41,-5 44,3 C46,11 42,17 39,23 C39,35 35,47 28,57 C23,63 14,61 9,55 C-1,45 -8,36 -13,25 C-20,20 -24,8 -25,-2Z');
/** Mak Lampir: muka tirus berkeriput, uban liar, dan sisa suntiang pengantin yang masih ia pakai. */
export function headLampir(ctx: C2, o: HeadOpts) {
  const skin = mat('#c3ac9a', '#725963'), uban = mat('#d6d0dc', '#7b7492'), marah = o.mood === 'shout' || o.mood === 'angry';
  cel(ctx, P('M-4,-58 C-52,-68 -80,-28 -62,2 C-82,12 -66,36 -88,50 C-66,54 -54,44 -47,32 C-52,52 -46,66 -56,82 C-34,74 -22,50 -22,22 L24,-40Z'), uban, 3, -6, -6);
  if (!isOverride()) { ctx.strokeStyle = '#8d86a4'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M-36,-42 C-58,-24 -54,-6 -50,8 C-58,20 -58,30 -68,40 M-30,-10 C-40,12 -36,40 -42,62')); }
  suntiang(ctx, false, o.t);
  cel(ctx, EAR, skin, 2.6, -2, -2); cel(ctx, MUKA_TIRUS, skin, 3, 0, 0);
  if (!isOverride()) {
    ctx.save(); ctx.clip(MUKA_TIRUS); ctx.fillStyle = skin.shade; ctx.fill(P('M-40,-60 L54,-60 L54,-18 C34,-13 10,-18 -2,-9 C-13,-3 -14,12 -20,22 L-40,22Z M-22,18 C-8,22 2,34 8,60 L-30,60Z M44,16 C36,24 36,36 33,46 L46,40Z')); // pipi cekung
    ctx.fillStyle = 'rgba(66,36,62,.55)'; ctx.beginPath(); ctx.ellipse(8, 3, 15, 11, 0.1, 0, TAU); ctx.ellipse(34, 2, 10, 10, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  const oo: HeadOpts = { ...o, glow: '#ff86a6' };
  eye(ctx, 8, 2.4, 9.6, 7.6, '#ff86a6', oo, true, 0.85); eye(ctx, 34, 1.4, 6.8, 7, '#ff86a6', oo, false, 0.85);
  brow(ctx, -7, -17, 19, -6, 5, '#a59dae'); brow(ctx, 26, -6, 45, -17, 4.6, '#a59dae');
  // hidung bengkok
  cel(ctx, P('M24,-2 C31,2 41,12 42,19 C41,24 34,24 30,21 C27,20 26,18 27,15 C27,9 25,4 24,-2Z'), skin, 1.7, -2.4, -1.6);
  if (!isOverride()) { ctx.strokeStyle = skin.shade; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.stroke(P('M-4,16 C2,19 9,19 15,16 M-2,21 C4,24 10,24 14,22 M10,25 C6,32 6,40 10,47 M39,26 C41,31 40,36 38,41 M6,-22 C14,-25 26,-25 34,-22 M10,-28 C17,-31 25,-31 31,-29')); }
  if (o.mood === 'shout' || o.mood === 'hurt') { // tawa lebar, giginya tinggal beberapa
    const m = P('M9,30 C18,33 30,32 38,26 C40,38 34,52 24,53 C14,52 8,42 9,30Z'); ctx.fillStyle = col('#4a0f26'); ctx.fill(m); ctx.strokeStyle = col('#5b1f2b'); ctx.lineWidth = 2.4; ctx.stroke(m);
    if (!isOverride()) { ctx.fillStyle = '#f0e4c8'; ctx.fill(P('M13,31 L18,32 L16,38Z M25,32 L31,30 L29,38Z M18,51 L20,44 L24,52Z')); ctx.fillStyle = '#c0526e'; ctx.beginPath(); ctx.ellipse(25, 46, 6, 3.4, -0.2, 0, TAU); ctx.fill(); }
  } else { ctx.strokeStyle = col('#5b1f2b'); ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke(P(marah ? 'M10,37 C18,34 28,35 39,29' : 'M12,37 C20,39 30,37 38,32')); }
  // belahan rambut depan jatuh sampai ke dada
  cel(ctx, P('M10,-46 C-18,-52 -38,-34 -35,-6 C-34,12 -38,30 -34,48 C-30,58 -34,68 -38,76 C-24,66 -20,46 -23,28 C-22,12 -20,0 -12,-10 C-2,-18 8,-22 14,-30Z'), uban, 2.4, -3, -4);
  cel(ctx, P('M8,-46 C30,-54 50,-40 48,-12 C48,4 52,16 49,32 C47,22 44,12 43,0 C43,-14 36,-24 14,-30Z'), uban, 2.2, -2, -3);
  if (!isOverride()) { ctx.strokeStyle = '#8d86a4'; ctx.lineWidth = 1.7; ctx.stroke(P('M4,-42 C-14,-38 -26,-24 -27,-4 C-28,14 -30,34 -29,48 M22,-42 C36,-38 44,-26 45,-10')); }
  dasarSuntiang(ctx, false);
}
/** Siti Lampir seperti dulu: muka yang sama, sebelum ditukar dengan ilmu itu. */
export function headSiti(ctx: C2, o: HeadOpts) {
  const skin = mat('#f6caa2', '#c98668'), hair = mat('#3a2a40', '#150d1c'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-6,-56 C-48,-58 -58,-20 -48,14 C-46,38 -56,58 -50,84 C-32,76 -24,48 -22,20 L24,-40Z'), hair, 3, -6, -5);
  suntiang(ctx, true, o.t); faceBase(ctx, skin, false, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 0.5 : 0.12;
  eye(ctx, 6, 5, 11, 14, '#a8583c', o, true, st); eye(ctx, 32, 4, 7.4, 13, '#a8583c', o, false, st);
  brow(ctx, -5, -13, 17, -15, 2.7, '#2a1a28'); brow(ctx, 25, -15, 40, -13, 2.6, '#2a1a28'); mouth(ctx, 24, 32, o, 7);
  if (!isOverride()) { ctx.fillStyle = '#d8485a'; ctx.beginPath(); ctx.ellipse(24.5, 32.6, 4.4, 2, 0, 0, TAU); if (o.mood === 'calm' || o.mood === 'angry') ctx.fill(); }
  cel(ctx, P('M8,-46 C-20,-52 -38,-32 -34,-4 C-33,8 -30,20 -27,30 C-22,16 -20,2 -12,-10 C-2,-20 6,-24 12,-32Z'), hair, 2.2, -3, -3);
  cel(ctx, P('M6,-46 C28,-54 48,-38 47,-8 C45,-18 38,-26 12,-32Z'), hair, 2, -2, -3); if (!isOverride()) { ctx.strokeStyle = '#7a5a80'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M0,-42 C-16,-36 -26,-22 -27,-6')); }
  dasarSuntiang(ctx, true);
  // kote-kote: untaian di kedua sisi muka
  if (!isOverride()) for (const [x, y, n] of [[-33, 4, 5], [47, 0, 4]] as const) for (let i = 0; i < n; i++) { const g = Math.sin(o.t * 2.4 + i * 0.6) * i * 0.7, r = i === n - 1 ? 4.4 : 2.9; ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x + g, y + i * 8.6, r + 1.3, 0, TAU); ctx.fill(); ctx.fillStyle = i % 2 ? gold.lit : '#fff4d0'; ctx.beginPath(); ctx.arc(x + g, y + i * 8.6, r, 0, TAU); ctx.fill(); }
}
/** Datuk Panglima Kumbang: deta hitam berkerut benang emas, kumis rapi, mata kuning seperti kumbang yang mendampinginya. */
export function headDatuk(ctx: C2, o: HeadOpts) {
  const skin = mat('#c98f63', '#7f4c3a'), hair = mat('#2b2632', '#0e0b14'), deta = mat('#3a3446', '#100d18');
  cel(ctx, P('M-8,-52 C-46,-54 -56,-18 -46,12 C-44,26 -38,34 -32,36 C-29,24 -27,12 -24,2 L20,-36Z'), hair, 2.8, -5, -5);
  faceBase(ctx, skin, true, o); const st = o.mood === 'angry' || o.mood === 'shout' ? 0.85 : 0.5, oo: HeadOpts = { ...o, glow: '#ffd24a' };
  eye(ctx, 8, 2.4, 9.8, 7.8, '#ffd24a', oo, true, st); eye(ctx, 33, 1.4, 6.8, 7.4, '#ffd24a', oo, false, st);
  brow(ctx, -7, -13, 18, -9 + st * 4, 5.2, '#17121c'); brow(ctx, 25, -9 + st * 4, 43, -14, 4.8, '#17121c');
  ctx.fillStyle = col('#1d1722'); ctx.fill(P('M27,26 C21,21 12,23 6,28 C13,29 20,31 27,29 C33,31 40,30 45,27 C40,22 33,21 27,26Z M20,43 C24,41 31,41 35,43 C34,50 31,55 28,57 C24,55 21,50 20,43Z')); mouth(ctx, 26, 35, o, 7);
  cel(ctx, P('M-34,-14 C-30,-24 40,-26 47,-14 C44,-19 38,-20 30,-19 C12,-18 -4,-16 -13,-8 C-15,6 -19,18 -24,28 C-30,16 -34,2 -34,-14Z'), hair, 2, -2, -3);
  // deta: kerutan kain yang mengerucut ke atas
  cel(ctx, P('M-42,-10 C-54,-30 -48,-56 -30,-62 L-22,-82 L-6,-70 L10,-94 L22,-72 L40,-80 L44,-58 C54,-46 52,-26 48,-12 C24,-28 -14,-28 -42,-10Z'), deta, 3, -5, -6);
  if (!isOverride()) { line(ctx, [{ x: -43, y: -22 }, { x: 2, y: -40 }, { x: 49, y: -26 }], '#ffd873', 3.4); ctx.strokeStyle = '#8a7ea2'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M-34,-34 C-32,-48 -28,-62 -23,-74 M-16,-42 C-14,-54 -10,-62 -6,-66 M4,-46 C6,-62 9,-76 10,-86 M22,-46 C22,-56 22,-64 22,-68 M36,-40 C38,-54 40,-64 40,-74')); ctx.fillStyle = '#ffd873'; for (let i = 0; i < 6; i++) ctx.fill(P(`M${-32 + i * 14},${-36 - Math.sin((i + 0.5) / 6 * Math.PI) * 13} l3.4,-5 l3.4,5 l-3.4,5Z`)); }
}

const TOPI = P('M-40,-30 C-38,-66 -16,-82 6,-84 C30,-82 48,-64 50,-30 C28,-44 -18,-44 -40,-30Z');
/** Helm besi berpuncak runcing dengan lidah bulu binatang: prajurit dan panglima Yuan. */
function helmMongol(ctx: C2, besi: Mat, rumbai: Mat, hiasan?: Mat) {
  cel(ctx, P('M-30,-30 C-52,-20 -52,14 -44,40 C-36,36 -30,26 -28,12 L-16,-24Z'), mat('#8a5a3a', '#452418'), 2.6, -3, -4); // penutup tengkuk
  cel(ctx, P('M2,-82 C-8,-100 -30,-104 -46,-92 C-30,-92 -20,-86 -14,-74 C-22,-78 -32,-76 -38,-68 C-22,-72 -10,-70 0,-70Z'), rumbai, 2.2, -3, -4);
  cel(ctx, TOPI, besi, 3, -7, -5);
  cel(ctx, P('M1,-82 L7,-112 L13,-82Z'), hiasan ?? besi, 2, -2, -2);
  cel(ctx, P('M-44,-24 C-30,-46 36,-48 52,-28 C52,-20 50,-16 46,-14 C26,-30 -16,-30 -40,-12 C-46,-14 -48,-18 -44,-24Z'), mat('#8a6a4a', '#46301f'), 2.6, -3, -3); // lidah bulu
  if (isOverride()) return;
  if (hiasan) line(ctx, [{ x: -36, y: -46 }, { x: 4, y: -58 }, { x: 46, y: -46 }], '#ffd873', 3.4);
  line(ctx, [{ x: 7, y: -82 }, { x: 8, y: -44 }], '#3a3f52', 2.2);
  ctx.strokeStyle = '#2c1a12'; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.stroke(P('M-36,-20 l3,-7 M-24,-27 l2,-8 M-10,-31 l1,-8 M6,-32 v-8 M22,-31 l-1,-8 M36,-27 l-2,-8 M47,-21 l-3,-6'));
}
export function headMongol(ctx: C2, o: HeadOpts) {
  const skin = mat('#d9a06a', '#93583f'), hair = mat('#241c20', '#0c080b');
  cel(ctx, P('M-22,6 C-40,18 -42,44 -34,62 C-28,50 -24,40 -16,32Z'), hair, 2.4, -3, -3); // kepang di belakang telinga
  faceBase(ctx, skin, true, o);
  eye(ctx, 9, 3, 9, 5, '#6a3a1c', o, true, 0.95); eye(ctx, 33, 2, 6.2, 4.6, '#6a3a1c', o, false, 0.95);
  brow(ctx, -6, -12, 18, -5, 4.6, '#171013'); brow(ctx, 26, -5, 43, -13, 4.2, '#171013');
  ctx.fillStyle = col('#1a1215'); ctx.fill(P('M26,26 C20,22 10,24 4,34 C6,36 8,38 8,44 C10,36 16,30 26,30 C36,30 42,34 46,44 C46,38 48,34 49,32 C43,23 33,22 26,26Z'));
  mouth(ctx, 26, 35, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 7.4);
  helmMongol(ctx, mat('#aab2c4', '#525a72'), mat('#c8352f', '#70121c'));
}
export function headIkeMese(ctx: C2, o: HeadOpts) {
  const skin = mat('#cf9a6e', '#85503c'), hair = mat('#2a2228', '#100b0f'), uban = mat('#8d8794', '#4a4554');
  cel(ctx, P('M-22,6 C-42,18 -46,46 -38,68 C-30,54 -24,42 -16,32Z'), hair, 2.4, -3, -3);
  cel(ctx, P('M-24,14 C-22,34 -10,48 6,52 L26,48 L-2,10Z'), skin, 3, 0, 0);
  faceBase(ctx, skin, true, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 1 : 0.7, oo: HeadOpts = { ...o, glow: '#bfe0ff' };
  eye(ctx, 8, 2, 9.4, 5.4, '#bfe0ff', oo, true, st); eye(ctx, 33, 1, 6.6, 5, '#bfe0ff', oo, false, st);
  brow(ctx, -9, -13, 19, -4, 7.4, '#2a2228'); brow(ctx, 25, -4, 45, -14, 6.6, '#2a2228');
  if (!isOverride()) { ctx.strokeStyle = skin.shade; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M-2,12 C4,17 10,18 15,16 M18,-22 C22,-20 30,-20 34,-22')); }
  cel(ctx, P('M22,46 C28,44 36,44 42,44 C40,56 36,66 30,74 C26,68 23,58 22,46Z'), uban, 2.2, -2, -3); // janggut lancip
  ctx.fillStyle = col('#35303a'); ctx.fill(P('M26,26 C19,21 7,24 -2,40 C2,42 4,48 3,56 C8,42 15,31 26,31 C37,31 44,40 47,56 C47,46 50,42 53,39 C45,24 33,21 26,26Z'));
  mouth(ctx, 26, 36, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 7.6);
  helmMongol(ctx, mat('#ffe08a', '#a86a20'), mat('#e9eef8', '#8f9ab8'), mat('#ffe08a', '#a86a20'));
  if (!isOverride()) { ctx.fillStyle = '#2b5fb0'; ctx.beginPath(); ctx.ellipse(8, -52, 5, 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#d6e8ff'; ctx.beginPath(); ctx.arc(6.4, -55, 1.6, 0, TAU); ctx.fill(); }
}
/** Menantu raja: gelung sederhana dan jamang kecil, belum bermahkota. */
export function headWijaya(ctx: C2, o: HeadOpts) {
  const skin = mat('#e0a574', '#a06247'), hair = mat('#2c222c', '#100a12'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-30,-52 C-48,-76 -26,-96 -6,-86 C8,-80 8,-64 -4,-56Z'), hair, 2.8, -4, -5);
  cel(ctx, P('M-28,-56 C-18,-66 -6,-67 4,-62 L3,-51 C-8,-56 -18,-54 -27,-47Z'), gold, 2, 0, -3);
  cel(ctx, P('M-6,-58 C-46,-60 -60,-26 -52,14 C-50,30 -56,40 -62,48 C-44,48 -34,34 -28,16 L20,-40Z'), hair, 2.8, -6, -5);
  faceBase(ctx, skin, true, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 0.8 : 0.45;
  eye(ctx, 8, 2.6, 9.8, 8.6, '#8a5428', o, true, st); eye(ctx, 33, 1.6, 6.8, 8, '#8a5428', o, false, st);
  brow(ctx, -7, -13, 18, -10 + st * 4, 4.8, '#1a121a'); brow(ctx, 25, -10 + st * 4, 43, -14, 4.4, '#1a121a');
  mouth(ctx, 26, 34, o, 7.6);
  cel(ctx, P('M-34,-10 C-44,-46 -12,-62 18,-58 C44,-54 51,-34 47,-10 C43,-20 38,-24 30,-25 C16,-24 6,-18 -2,-10 C-2,-18 -4,-20 -8,-22 C-13,-12 -15,2 -22,20 C-30,12 -34,2 -34,-10Z'), hair, 2.6, -4, -4);
  cel(ctx, P('M-37,-30 C-18,-44 22,-46 48,-31 L47,-21 C24,-34 -14,-32 -36,-18Z'), gold, 2.2, -2, -3);
  if (!isOverride()) { ctx.fillStyle = '#2f7a62'; ctx.beginPath(); ctx.ellipse(20, -35, 4.4, 5.6, 0, 0, TAU); ctx.fill(); }
}
/** Raja terakhir Singhasari: makuta bersusun dan jenggot yang sudah memutih. */
export function headKertanagara(ctx: C2, o: HeadOpts) {
  const skin = mat('#d29a6c', '#8a5540'), hair = mat('#4a4450', '#1c1822'), uban = mat('#d9d4dc', '#8a8496'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-10,-52 C-50,-54 -60,-16 -52,18 C-52,36 -60,48 -68,58 C-48,58 -34,42 -27,22 L20,-36Z'), hair, 3, -6, -6);
  faceBase(ctx, skin, true, o);
  const oo: HeadOpts = { ...o, glow: '#cfe4ff' };
  eye(ctx, 8, 2, 9.4, 6.4, '#cfe4ff', oo, true, 0.6); eye(ctx, 33, 1, 6.6, 6, '#cfe4ff', oo, false, 0.6);
  brow(ctx, -7, -13, 18, -9, 5.4, '#8a8496'); brow(ctx, 25, -9, 43, -14, 5, '#8a8496');
  cel(ctx, P('M10,40 C18,37 36,37 46,39 C46,52 38,66 28,72 C18,66 12,54 10,40Z'), uban, 2.4, -3, -4);
  ctx.fillStyle = col('#b9b4bf'); ctx.fill(P('M27,25 C20,20 9,22 3,32 C11,30 18,31 27,29 C35,31 41,30 49,31 C44,22 34,20 27,25Z'));
  mouth(ctx, 26, 35, o, 7);
  cel(ctx, P('M-34,-8 C-42,-40 -14,-50 14,-48 C42,-46 50,-30 47,-8 C44,-17 40,-21 35,-23 C32,-14 28,-9 22,-6 C22,-13 20,-18 16,-22 C9,-14 0,-9 -11,-7 C-14,6 -18,18 -24,30 C-30,18 -33,4 -34,-8Z'), hair, 2.4, -3, -4);
  cel(ctx, P('M-14,-88 C-12,-104 -2,-114 7,-132 C16,-114 26,-104 28,-88Z'), gold, 2.4, -3, -3);
  cel(ctx, P('M-28,-64 C-28,-84 -12,-92 7,-93 C26,-92 40,-84 40,-64Z'), gold, 2.6, -6, -4);
  cel(ctx, P('M-38,-30 C-40,-58 -16,-70 7,-72 C32,-70 50,-58 50,-30 C28,-44 -16,-44 -38,-30Z'), gold, 2.8, -7, -5);
  if (!isOverride()) { line(ctx, [{ x: -30, y: -64 }, { x: 6, y: -72 }, { x: 40, y: -64 }], '#8c2a22', 3); ctx.fillStyle = '#d8232e'; for (const [x, y, r] of [[7, -54, 5.4], [7, -80, 4], [-22, -50, 3], [36, -50, 3]] as const) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } }
  jamang(ctx, gold);
}

/** Jin pekerja candi: kulit biru kehijauan, tanduk pendek, telinga lancip, dan mata menyala. */
export function headJin(ctx: C2, o: HeadOpts) {
  const skin = mat('#5f9c9a', '#2c5560'), tanduk = mat('#e9dfc4', '#8f8064'), api = mat('#8ff0da', '#2f8f8a');
  cel(ctx, P('M-6,-62 C-30,-96 -18,-112 -34,-128 C-6,-118 0,-104 6,-90 C14,-108 28,-110 24,-132 C46,-108 38,-86 30,-62Z'), api, 2.4, -3, -4); // ubun-ubun berapi
  faceBase(ctx, skin, true, o);
  cel(ctx, P('M-24,-2 L-58,-24 L-30,20Z'), skin, 2.4, -2, -3); // telinga lancip
  for (const [x, s] of [[-12, -1], [32, 1]] as const) cel(ctx, P(`M${x - 8},-46 C${x - 6 + s * 8},-64 ${x + s * 14},-72 ${x + s * 24},-80 C${x + s * 20},-62 ${x + 10},-52 ${x + 8},-46Z`), tanduk, 2.2, -2, -3);
  const oo: HeadOpts = { ...o, blink: false, glow: '#e8fff6' };
  eye(ctx, 9, 1, 9.6, 6, '#e8fff6', oo, true, 1); eye(ctx, 33, 0, 7, 5.6, '#e8fff6', oo, false, 1);
  brow(ctx, -8, -17, 20, -5, 7.4, '#17363c'); brow(ctx, 26, -5, 46, -18, 6.8, '#17363c');
  mouth(ctx, 25, 33, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 9);
  for (const x of [14, 36]) cel(ctx, P(`M${x - 4},38 L${x},24 L${x + 4},38Z`), tanduk, 1.6, -1, -1); // taring
}
/** Bandung Bondowoso: gelung tinggi, ikat kepala merah tua, kumis tipis, sorot mata keras. */
export function headBandung(ctx: C2, o: HeadOpts) {
  const skin = mat('#c9885a', '#834a34'), hair = mat('#2a1f26', '#0f090d'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-12,-44 C-34,-86 -10,-110 10,-100 C28,-92 30,-68 20,-44Z'), hair, 2.8, -4, -5); // gelung, dasarnya terselip di bawah rambut
  cel(ctx, P('M-8,-58 C-48,-58 -62,-22 -52,16 C-52,34 -58,48 -66,58 C-46,56 -34,40 -28,20 L20,-40Z'), hair, 2.8, -6, -5);
  faceBase(ctx, skin, true, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 1 : 0.7, oo: HeadOpts = { ...o, glow: '#ffd08a' };
  eye(ctx, 8, 2.4, 9.6, 6.6, '#ffb45a', oo, true, st); eye(ctx, 33, 1.4, 6.8, 6.2, '#ffb45a', oo, false, st);
  brow(ctx, -8, -13, 19, -3, 6.6, '#1a1014'); brow(ctx, 25, -3, 45, -14, 6, '#1a1014');
  ctx.fillStyle = col('#1a1014'); ctx.fill(P('M27,25 C20,21 12,22 7,28 C14,27 20,28 27,29 C34,28 40,28 45,29 C40,22 33,21 27,25Z'));
  mouth(ctx, 26, 35, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 7);
  cel(ctx, P('M-34,-10 C-42,-44 -12,-56 16,-54 C42,-52 49,-32 47,-12 C38,-26 18,-30 2,-20 C-10,-12 -18,4 -24,18 C-30,10 -33,0 -34,-10Z'), hair, 2.4, -3, -4);
  cel(ctx, P('M-40,-30 C-18,-48 24,-50 50,-34 L49,-22 C24,-37 -16,-36 -39,-17Z'), mat('#9c2f2a', '#47100f'), 2.4, -2, -3);
  if (!isOverride()) { line(ctx, [{ x: -37, y: -27 }, { x: 6, y: -40 }, { x: 47, y: -29 }], '#ffd873', 2.4); }
  cel(ctx, P('M14,-44 L22,-58 L30,-44 L22,-34Z'), gold, 2, -2, -3);
}
/** Roro Jonggrang: rambut panjang, sumping emas, dan jamang ramping. */
export function headJonggrang(ctx: C2, o: HeadOpts) {
  const skin = mat('#f2bd90', '#c27a5e'), hair = mat('#2a1c26', '#0e070d'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-12,-62 C-38,-90 -14,-108 6,-96 C20,-86 16,-70 6,-62Z'), hair, 2.8, -4, -5);
  cel(ctx, P('M-6,-58 C-52,-60 -62,-18 -50,18 C-48,46 -62,66 -54,92 C-32,84 -24,52 -22,20 L24,-40Z'), hair, 3, -6, -5);
  faceBase(ctx, skin, false, o);
  const st = o.mood === 'angry' || o.mood === 'shout' ? 0.5 : 0.08;
  eye(ctx, 6, 5, 11, 14, '#7a4a30', o, true, st); eye(ctx, 32, 4, 7.4, 13, '#7a4a30', o, false, st);
  const b = o.mood === 'hurt' ? 4 : 0;
  brow(ctx, -5, -14 + b, 17, -15, 2.7, '#24141e'); brow(ctx, 25, -15, 40, -13 + b, 2.6, '#24141e'); mouth(ctx, 24, 32, o, 7);
  if (!isOverride() && (o.mood === 'calm' || o.mood === 'angry')) { ctx.fillStyle = '#c8485a'; ctx.beginPath(); ctx.ellipse(24.5, 32.6, 4.4, 2, 0, 0, TAU); ctx.fill(); }
  cel(ctx, P('M8,-48 C-22,-54 -40,-32 -35,-4 C-34,10 -31,22 -27,32 C-22,16 -20,2 -12,-10 C-2,-20 6,-26 12,-34Z'), hair, 2.2, -3, -3);
  cel(ctx, P('M6,-48 C30,-56 50,-38 47,-8 C45,-18 38,-28 12,-34Z'), hair, 2, -2, -3);
  cel(ctx, P('M-30,-16 C-44,-30 -54,-22 -52,-6 C-44,-10 -40,-6 -36,6 C-30,0 -28,-8 -30,-16Z'), gold, 2.2, -2, -3); // sumping
  cel(ctx, P('M-31,15 C-35,15 -35,26 -31,27 C-27,26 -27,15 -31,15Z'), gold, 1.6, -1, -1); // anting
  jamang(ctx, gold);
}

/** Serdadu dan kapitan Portugis: kulit terbakar matahari, janggut cokelat. `rupa` 0 morion berjambul, 1 topi lebar penembak, 2 topi kapitan berbulu. */
export function headPeranggi(ctx: C2, o: HeadOpts, rupa: 0 | 1 | 2 = 0) {
  const skin = mat('#e8b08a', '#a96b55'), hair = mat(rupa === 2 ? '#3a241c' : '#7a4a2a', rupa === 2 ? '#160c09' : '#3c2012'), baja = mat('#c3cbdb', '#5a6482');
  cel(ctx, P('M-30,-30 C-52,-10 -48,26 -34,44 C-26,30 -24,12 -20,-4Z'), hair, 2.6, -3, -3);
  faceBase(ctx, skin, true, o);
  eye(ctx, 9, 3, 8.6, 5.6, '#3f7fb8', o, true, 0.95); eye(ctx, 33, 2, 6, 5.2, '#3f7fb8', o, false, 0.95);
  brow(ctx, -6, -11, 18, -4, 5, '#3c2012'); brow(ctx, 26, -4, 43, -12, 4.4, '#3c2012');
  mouth(ctx, 26, 35, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 7);
  cel(ctx, P(rupa === 2 ? 'M-20,20 C-12,46 8,70 30,68 C40,58 46,40 46,24 C38,40 34,30 28,31 C20,28 8,34 -4,28 C-10,24 -16,22 -20,20Z' : 'M-18,24 C-8,46 14,56 30,52 C40,46 44,36 45,26 C38,40 32,30 27,30 C18,30 8,34 -2,30Z'), hair, 2.4, -3, -3);
  ctx.fillStyle = col(rupa === 2 ? '#160c09' : '#3c2012'); ctx.fill(P('M26,27 C20,23 12,24 6,31 C14,29 20,30 27,31 C34,30 39,30 45,31 C40,24 33,23 26,27Z'));
  if (rupa === 0) { // morion: kubah berjambul dengan pinggiran melengkung naik di kedua ujung
    cel(ctx, P('M-34,-30 C-36,-68 -8,-80 16,-76 C40,-72 48,-52 46,-28Z'), baja, 3, -5, -6);
    cel(ctx, P('M-10,-76 C4,-96 26,-92 36,-70 C22,-78 4,-80 -10,-76Z'), baja, 2.4, -2, -4);
    cel(ctx, P('M-60,-44 C-46,-26 -20,-22 6,-24 C32,-24 54,-28 66,-48 C60,-18 36,-10 4,-11 C-28,-10 -52,-18 -60,-44Z'), baja, 2.8, -2, -4);
    if (!isOverride()) for (const x of [-22, -4, 14, 32]) { ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.arc(x, -28, 2.4, 0, TAU); ctx.fill(); }
  } else {
    const topi = rupa === 2 ? mat('#2c2030', '#110a14') : mat('#7a5636', '#3a2414');
    if (rupa === 2) cel(ctx, P('M-14,-62 C-40,-104 -70,-92 -86,-58 C-66,-72 -52,-68 -46,-56 C-40,-70 -26,-66 -14,-50Z'), mat('#e2483a', '#7a1a18'), 2.6, -3, -4);
    cel(ctx, P('M-32,-30 C-36,-66 -12,-76 10,-74 C34,-72 44,-56 44,-32Z'), topi, 3, -5, -6);
    cel(ctx, P('M-66,-22 C-40,-40 30,-46 72,-30 C60,-16 30,-22 6,-22 C-20,-22 -44,-14 -66,-22Z'), topi, 2.8, -2, -4);
    cel(ctx, P('M-32,-36 C-12,-46 24,-48 44,-40 L44,-32 C22,-40 -12,-38 -32,-28Z'), mat(rupa === 2 ? '#ffd873' : '#a8312a', rupa === 2 ? '#a8691f' : '#4c100e'), 2, 0, -2);
  }
}
/** Fatahillah: sorban putih, janggut rapi, sorot mata tenang. */
export function headFatahillah(ctx: C2, o: HeadOpts) {
  const skin = mat('#cf9a6e', '#85503c'), hair = mat('#231c22', '#0c090c'), kain = mat('#f6f1e4', '#a9a4b0');
  cel(ctx, P('M-28,-28 C-46,-8 -42,22 -30,36 C-24,22 -22,8 -18,-4Z'), hair, 2.4, -3, -3);
  faceBase(ctx, skin, true, o);
  eye(ctx, 9, 3, 8.8, 5.6, '#5a3418', o, true, 0.92); eye(ctx, 33, 2, 6, 5, '#5a3418', o, false, 0.92);
  brow(ctx, -6, -12, 18, -6, 4.6, '#171013'); brow(ctx, 26, -6, 43, -12, 4.2, '#171013');
  mouth(ctx, 26, 35, o, 6.6);
  cel(ctx, P('M-18,22 C-10,46 8,62 28,60 C40,52 45,38 45,26 C38,40 34,30 28,30 C18,30 8,34 -2,30Z'), hair, 2.4, -3, -3);
  ctx.fillStyle = col('#171013'); ctx.fill(P('M26,27 C20,23 12,24 8,30 C16,29 20,30 27,31 C34,30 38,30 43,30 C39,24 33,23 26,27Z'));
  cel(ctx, P('M-42,-20 C-56,-62 -20,-90 14,-86 C46,-82 58,-54 48,-26 C22,-40 -16,-38 -42,-20Z'), kain, 3, -5, -7);
  cel(ctx, P('M-44,-30 C-20,-54 22,-60 52,-38 L48,-24 C22,-42 -18,-40 -42,-18Z'), kain, 2.4, -2, -4);
  if (!isOverride()) { ctx.strokeStyle = '#bdb7c4'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M-32,-60 C-8,-74 24,-74 44,-58 M-40,-46 C-14,-66 22,-68 50,-48')); }
  cel(ctx, P('M-42,-22 C-60,-2 -58,30 -50,54 C-44,36 -38,14 -32,-6Z'), kain, 2.6, -3, -4);
}

/** Kupiah meukeutop: peci tinggi bersusun kain warna dan tampok emas di puncaknya. */
function meukeutop(ctx: C2, gold: Mat) {
  cel(ctx, P('M-42,-24 C-46,-50 -40,-86 -28,-104 C-10,-116 26,-116 42,-102 C52,-82 54,-48 50,-24 C24,-40 -14,-40 -42,-24Z'), mat('#b8283c', '#5c1024'), 3, -6, -6);
  if (!isOverride()) { ctx.save(); ctx.clip(P('M-42,-24 C-46,-50 -40,-86 -28,-104 C-10,-116 26,-116 42,-102 C52,-82 54,-48 50,-24 C24,-40 -14,-40 -42,-24Z')); for (const [y, w, c] of [[-46, 9, '#ffcf5a'], [-56, 6, '#1c1420'], [-84, 7, '#ffcf5a'], [-92, 5, '#2f7a52']] as const) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(P(`M-60,${y + 10} C-20,${y - 9} 30,${y - 9} 66,${y + 10}`)); } ctx.fillStyle = '#ffcf5a'; for (let i = -3; i <= 3; i++) { const x = 5 + i * 14, y = -72 + Math.abs(i) * 1.6; ctx.fill(P(`M${x},${y - 7} l6,7 l-6,7 l-6,-7Z`)); } ctx.restore(); }
  cel(ctx, P('M-46,-28 C-22,-46 26,-48 53,-30 L52,-14 C26,-32 -18,-31 -45,-12Z'), gold, 2.4, -2, -4);
  cel(ctx, P('M-14,-108 C-8,-120 -4,-124 4,-138 C12,-124 18,-120 26,-108 C12,-114 0,-114 -14,-108Z'), gold, 2, -2, -3);
}
/** Tun Beraim Bapa: pangeran muda, rambut panjang di bawah kupiah meukeutop. */
export function headBeraim(ctx: C2, o: HeadOpts) {
  const skin = mat('#d29a6e', '#8a5442'), hair = mat('#2c2030', '#0f0912'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-30,-30 C-58,-14 -60,22 -52,56 C-44,48 -40,44 -36,52 C-28,30 -24,12 -20,-6Z'), hair, 2.8, -4, -4);
  faceBase(ctx, skin, true, o);
  eye(ctx, 9, 3, 9.4, 7.4, '#c23a86', o, true, 0.9); eye(ctx, 33, 2, 6.4, 6.8, '#c23a86', o, false, 0.9);
  brow(ctx, -6, -13, 18, -4, 5.4, '#170d16'); brow(ctx, 26, -4, 43, -14, 4.8, '#170d16');
  mouth(ctx, 26, 34, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 7);
  if (!isOverride()) { ctx.strokeStyle = '#170d16'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke(P('M14,27 Q20,23 26,26 Q32,23 38,26')); }
  cel(ctx, P('M-30,-16 C-40,-6 -40,18 -34,32 C-30,18 -26,8 -22,-2Z'), hair, 2.2, -2, -2);
  cel(ctx, P('M-32,14 C-36,14 -36,26 -32,27 C-28,26 -28,14 -32,14Z'), gold, 1.6, -1, -1);
  meukeutop(ctx, gold);
}
/** Hulubalang Pasai: ikat kepala melilit dengan satu ujung menjuntai, kumis tebal. */
export function headHulubalang(ctx: C2, o: HeadOpts) {
  const skin = mat('#c08a60', '#7a4a38'), hair = mat('#251a22', '#0c080c'), kain = mat('#a8324a', '#4e1024');
  faceBase(ctx, skin, true, o);
  eye(ctx, 9, 3, 8.4, 5.4, '#5a3418', o, true, 0.95); eye(ctx, 33, 2, 6, 5, '#5a3418', o, false, 0.95);
  brow(ctx, -6, -11, 18, -4, 5, '#120b10'); brow(ctx, 26, -4, 43, -12, 4.4, '#120b10');
  mouth(ctx, 26, 36, o.mood === 'calm' ? { ...o, mood: 'angry' } : o, 7);
  ctx.fillStyle = col('#120b10'); ctx.fill(P('M26,27 C19,22 9,24 3,34 C12,31 20,31 27,31 C34,30 41,30 47,34 C42,24 34,22 26,27Z'));
  cel(ctx, P('M-28,-14 C-38,-4 -36,16 -30,26 C-27,14 -24,6 -21,-2Z'), hair, 2.2, -2, -2);
  cel(ctx, P('M-34,-34 C-60,-30 -72,-8 -66,18 C-58,12 -54,14 -50,20 C-50,0 -44,-14 -30,-22Z'), kain, 2.6, -3, -4);
  cel(ctx, P('M-40,-18 C-50,-52 -28,-78 8,-80 C38,-80 54,-56 49,-24 C26,-38 -12,-38 -40,-18Z'), kain, 3, -5, -7);
  cel(ctx, P('M-42,-26 C-16,-54 26,-56 53,-32 L49,-16 C24,-36 -14,-36 -40,-14Z'), mat('#e8c47a', '#97682a'), 2.4, -2, -4);
  if (!isOverride()) { ctx.strokeStyle = '#4e1024'; ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.stroke(P('M-26,-58 C-4,-74 24,-72 42,-54')); ctx.strokeStyle = '#a8324a'; ctx.lineWidth = 2; ctx.stroke(P('M-34,-24 C-10,-44 24,-45 48,-28')); }
}
/** Sultanah Nahrasiyah: kerudung menutup rambut dan leher, dimahkotai emas. */
export function headNahrasiyah(ctx: C2, o: HeadOpts) {
  const skin = mat('#efc19a', '#bd7f62'), kain = mat('#f7ead2', '#b89a86'), gold = mat('#ffe08a', '#b3701f');
  cel(ctx, P('M-8,-60 C-56,-62 -66,-14 -58,30 C-54,62 -36,80 -8,82 L38,74 C52,52 50,18 47,-10 C44,-44 26,-60 -8,-60Z'), kain, 3, -6, -6);
  faceBase(ctx, skin, false, o); const st = o.mood === 'angry' || o.mood === 'shout' ? 0.5 : 0.16;
  eye(ctx, 6, 5, 10.6, 12.6, '#6a4630', o, true, st); eye(ctx, 32, 4, 7.2, 11.8, '#6a4630', o, false, st); const b = o.mood === 'hurt' ? 4 : 0;
  brow(ctx, -5, -13 + b, 17, -14, 2.8, '#2a1820'); brow(ctx, 25, -14, 40, -12 + b, 2.6, '#2a1820'); mouth(ctx, 24, 32, o, 6.6);
  if (!isOverride() && (o.mood === 'calm' || o.mood === 'angry')) { ctx.fillStyle = '#c0505a'; ctx.beginPath(); ctx.ellipse(24.5, 32.6, 4.2, 2, 0, 0, TAU); ctx.fill(); }
  cel(ctx, P('M48,-12 C46,-50 14,-64 -16,-57 C-50,-49 -60,-12 -52,26 C-46,60 -18,80 14,80 C36,78 47,62 45,40 C33,53 12,53 -2,45 C-18,36 -27,20 -28,2 C-29,-13 -23,-25 -9,-31 C12,-39 36,-33 48,-12Z'), kain, 2.6, -4, -5);
  if (!isOverride()) { ctx.strokeStyle = '#d9a94a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.stroke(P('M43,46 C31,57 10,57 -5,49 C-22,40 -31,23 -32,3 C-33,-14 -26,-28 -11,-35')); ctx.strokeStyle = '#b89a86'; ctx.lineWidth = 2; ctx.stroke(P('M-46,-6 C-46,26 -32,52 -6,64 M-40,-28 C-44,-20 -46,-14 -46,-6 M30,62 C16,68 4,68 -6,64')); }
  cel(ctx, P('M-42,-36 C-18,-58 26,-60 50,-32 L52,-50 L40,-60 L35,-84 L21,-70 L6,-100 L-8,-70 L-24,-82 L-28,-60 L-46,-54Z'), gold, 2.6, -3, -5);
  if (!isOverride()) { for (const [x, y, r] of [[6, -68, 4.6], [-22, -58, 3.2], [34, -58, 3.2]] as const) { ctx.fillStyle = '#5a1232'; ctx.beginPath(); ctx.arc(x, y, r + 1.4, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff6f9c'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } }
}

/** Orang Cholamandala. `rupa` 0 prajurit, 1 pemanah, 2 panglima bermahkota tinggi. */
export function headChola(ctx: C2, o: HeadOpts, rupa: 0 | 1 | 2 = 0) {
  const skin = mat('#a86a45', '#66392a'), hair = mat('#221a1c', '#0b0809'), gold = mat('#ffd873', '#a8691f'), kain = rupa === 2 ? mat('#a3212c', '#511018') : rupa ? mat('#d8a23c', '#80531a') : mat('#efe6d2', '#a89c86');
  cel(ctx, P('M-30,-30 C-52,-12 -50,22 -38,40 C-28,34 -22,20 -20,6 L-18,-10Z'), hair, 2.4, -3, -3);
  faceBase(ctx, skin, true, o);
  eye(ctx, 9, 3, 9, 6, '#3a2012', o, true, 0.95); eye(ctx, 33, 2, 6.2, 5.4, '#3a2012', o, false, 0.95);
  brow(ctx, -6, -11, 18, -5, 5.2, '#0f0b0c'); brow(ctx, 26, -5, 43, -11, 4.6, '#0f0b0c');
  mouth(ctx, 26, 37, o, 6.6);
  ctx.fillStyle = col('#171013'); ctx.fill(P('M27,26 C20,21 11,23 4,32 C8,32 12,30 15,29 C19,31 24,31 28,30 C33,31 38,31 42,27 C46,28 49,27 52,23 C45,25 34,21 27,26Z'));
  if (!isOverride()) { ctx.strokeStyle = '#f4ead2'; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.stroke(P('M6,-30 L8,-19 M14,-31 L15,-20 M22,-31 L22,-20')); ctx.fillStyle = '#c8352f'; ctx.fillRect(13, -23, 3, 7); } // tilaka di dahi
  cel(ctx, P('M-30,14 C-37,14 -37,28 -30,28 C-24,28 -24,14 -30,14Z'), gold, 1.6, -1, -1);
  if (rupa === 2) { // mahkota tinggi bertingkat
    cel(ctx, P('M-40,-30 C-36,-52 -28,-58 -18,-60 L-12,-84 C-8,-88 -4,-90 0,-92 L4,-110 C8,-116 12,-116 16,-110 L20,-92 C26,-90 30,-86 32,-82 L38,-60 C46,-56 50,-44 48,-28 C20,-42 -16,-40 -40,-30Z'), gold, 2.6, -4, -6);
    if (!isOverride()) { ctx.strokeStyle = '#a8691f'; ctx.lineWidth = 2; ctx.stroke(P('M-26,-56 C-8,-66 24,-68 40,-58 M-12,-80 C2,-86 18,-86 32,-78')); ctx.fillStyle = '#d8232e'; for (const [x, y, r] of [[10, -48, 5.4], [-20, -44, 3.4], [36, -45, 3.4], [10, -74, 3.6]] as const) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); } }
    cel(ctx, P('M-38,-28 C-56,-24 -62,-4 -58,14 C-50,4 -42,2 -36,-2Z'), kain, 2.4, -2, -3);
    return;
  }
  cel(ctx, P('M-42,-22 C-56,-58 -16,-84 16,-80 C44,-78 56,-52 48,-28 C22,-42 -16,-40 -42,-22Z'), kain, 3, -5, -7); // destar lilit
  cel(ctx, P('M-44,-32 C-18,-54 24,-62 52,-40 L49,-30 C22,-46 -18,-44 -42,-22Z'), kain, 2.4, -2, -4);
  cel(ctx, P('M-30,-66 C-46,-82 -38,-92 -24,-88 C-12,-84 -14,-72 -18,-68Z'), kain, 2.4, -2, -3);
  if (rupa === 1) cel(ctx, P('M30,-58 C36,-82 50,-92 60,-90 C54,-80 50,-70 40,-52Z'), mat('#fff6e4', '#b9ab90'), 2, -1, -3);
}

/** Nakhoda tua Sriwijaya: janggut putih, ikat kepala nila. */
export function headNakhoda(ctx: C2, o: HeadOpts) {
  const skin = mat('#b9805a', '#724534'), uban = mat('#e6e2da', '#8f8a94'), kain = mat('#24506a', '#0e2434');
  cel(ctx, P('M-30,-28 C-50,-6 -46,22 -34,40 C-24,30 -20,14 -18,-4Z'), uban, 2.4, -3, -3);
  faceBase(ctx, skin, true, o);
  eye(ctx, 9, 3, 8.4, 4.8, '#4a2c1a', o, true, 0.7); eye(ctx, 33, 2, 5.8, 4.4, '#4a2c1a', o, false, 0.7);
  brow(ctx, -6, -11, 18, -8, 4.8, '#c9c4bc'); brow(ctx, 26, -8, 43, -11, 4.4, '#c9c4bc');
  mouth(ctx, 26, 34, o, 6);
  cel(ctx, P('M-18,20 C-16,52 2,76 24,80 C42,68 50,48 46,24 C38,40 34,30 28,29 C18,29 8,34 -2,29Z'), uban, 2.4, -3, -3);
  ctx.fillStyle = col('#d8d3ca'); ctx.fill(P('M27,26 C20,22 12,24 7,31 C16,29 20,30 27,31 C34,30 38,30 45,31 C40,24 33,22 27,26Z'));
  if (!isOverride()) { ctx.strokeStyle = '#8f8a94'; ctx.lineWidth = 1.4; ctx.stroke(P('M2,48 C8,60 16,66 22,70 M28,48 C30,60 30,66 28,72 M40,42 C40,54 36,62 32,68 M-2,12 L-9,8 M-1,17 L-9,17')); }
  cel(ctx, P('M-42,-22 C-52,-60 -16,-78 14,-74 C44,-72 56,-50 48,-28 C22,-40 -16,-38 -42,-22Z'), kain, 3, -5, -6);
  if (!isOverride()) line(ctx, [{ x: -38, y: -30 }, { x: 4, y: -46 }, { x: 46, y: -34 }], '#e9c46a', 3);
  cel(ctx, P('M-40,-26 C-58,-18 -66,2 -60,24 C-52,10 -44,6 -36,2Z'), kain, 2.4, -2, -3);
}
