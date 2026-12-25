/** Perlengkapan Tepi Musi 1025: stupa di bukit, rumah limas bertiang, rumah rakit, dan kapal perang Cholamandala. */
import { TAU, mix } from '../core/math.ts';
import { cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const P = (d: string) => new Path2D(d);

/** Stupa bata berundak: lapik, genta, harmika, dan chattra emas. `y` alasnya. */
export function stupa(c: C2, x: number, y: number, h: number, batu: string, sinar: string, emas: string) {
  c.save(); c.translate(x, y); const k = h / 200; c.scale(k, k);
  for (const [w, top, t] of [[96, -30, 30], [76, -56, 26], [60, -74, 18]] as const) { c.fillStyle = batu; c.fillRect(-w, top, w * 2, t); c.fillStyle = sinar; c.fillRect(-w, top, w * 2, 5); c.fillRect(-w, top, 16, t); }
  c.fillStyle = batu; c.fill(P('M-52,-74 C-58,-138 -34,-158 0,-160 C34,-158 58,-138 52,-74Z'));
  c.fillStyle = sinar; c.fill(P('M-52,-74 C-58,-138 -34,-158 0,-160 C-24,-148 -36,-120 -34,-74Z'));
  c.fillStyle = batu; c.fillRect(-18, -176, 36, 18); c.fillStyle = emas; c.fillRect(-18, -176, 36, 4); c.fillRect(-3, -226, 6, 50);
  for (const [w, yy] of [[18, -188], [13, -202], [8, -215]] as const) { c.beginPath(); c.ellipse(0, yy, w, 4.4, 0, 0, TAU); c.fill(); }
  c.restore();
}

/** Rumah limas bertiang tinggi di tepi sungai: atap curam bertanduk, dinding papan, jendela berlampu. */
export function rumahLimas(c: C2, x: number, y: number, w: number, gelap: string, terang: string, lampu: string) {
  const h = w * 0.5, lantai = y - h * 0.46, atap = lantai - h * 0.34;
  c.lineCap = 'round'; c.strokeStyle = gelap; c.lineWidth = Math.max(3, w * 0.028);
  for (let i = 0; i <= 4; i++) { const px = x - w * 0.42 + i * w * 0.21; c.beginPath(); c.moveTo(px, y + 14); c.lineTo(px, lantai); c.stroke(); }
  c.lineWidth = Math.max(2, w * 0.012); c.beginPath(); c.moveTo(x - w * 0.42, y - h * 0.08); c.lineTo(x + w * 0.42, y - h * 0.3); c.stroke();
  c.fillStyle = gelap; c.fillRect(x - w * 0.5, lantai - 5, w, 10); c.fillStyle = terang; c.fillRect(x - w * 0.46, atap, w * 0.92, lantai - atap - 5);
  c.fillStyle = gelap; for (let i = 1; i < 12; i++) c.fillRect(x - w * 0.46 + i * w * 0.0767, atap, 1.6, lantai - atap - 5);
  c.fillStyle = lampu; for (const o of [-0.3, -0.04, 0.22]) c.fillRect(x + w * o, atap + h * 0.07, w * 0.09, h * 0.16);
  c.fillStyle = gelap; c.beginPath(); c.moveTo(x - w * 0.58, atap + 6); c.quadraticCurveTo(x - w * 0.34, atap - h * 0.06, x - w * 0.22, atap - h * 0.5); c.lineTo(x + w * 0.22, atap - h * 0.5); c.quadraticCurveTo(x + w * 0.34, atap - h * 0.06, x + w * 0.58, atap + 6); c.fill();
  c.strokeStyle = gelap; c.lineWidth = Math.max(3, w * 0.022); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + s * w * 0.21, atap - h * 0.48); c.quadraticCurveTo(x + s * w * 0.3, atap - h * 0.52, x + s * w * 0.31, atap - h * 0.68); c.stroke(); }
  c.strokeStyle = terang; c.lineWidth = 2; c.beginPath(); c.moveTo(x - w * 0.55, atap + 3); c.lineTo(x + w * 0.55, atap + 3); c.moveTo(x - w * 0.22, atap - h * 0.5); c.lineTo(x + w * 0.22, atap - h * 0.5); c.stroke();
}

/** Rumah rakit: pondok beratap pelana di atas gelondong bambu yang mengapung. */
export function rumahRakit(c: C2, x: number, y: number, w: number, gelap: string, terang: string) {
  c.fillStyle = gelap; c.fillRect(x - w * 0.36, y - w * 0.28, w * 0.72, w * 0.24);
  c.fillStyle = terang; c.beginPath(); c.moveTo(x - w * 0.46, y - w * 0.26); c.lineTo(x - w * 0.28, y - w * 0.46); c.lineTo(x + w * 0.28, y - w * 0.46); c.lineTo(x + w * 0.46, y - w * 0.26); c.fill();
  c.fillStyle = '#1a1016'; c.fillRect(x - w * 0.08, y - w * 0.2, w * 0.14, w * 0.16);
  c.lineCap = 'round'; for (const [dy, col] of [[0, terang], [w * 0.05, gelap]] as const) { c.strokeStyle = col; c.lineWidth = w * 0.05; c.beginPath(); c.moveTo(x - w * 0.5, y + dy); c.lineTo(x + w * 0.5, y + dy); c.stroke(); }
}

/** Kapal perang Cholamandala: lambung panjang berhaluan tinggi, dua layar persegi bergambar harimau, deretan dayung. `y` garis airnya. */
export function kapalChola(c: C2, x: number, y: number, k: number, arah: number, haze: string, jauh: number) {
  const w = (hex: string) => mix(hex, haze, jauh);
  c.save(); c.translate(x, y); c.scale(arah * k, k); c.lineJoin = 'round'; c.lineCap = 'round';
  c.strokeStyle = w('#2a1a1c'); c.lineWidth = 2; c.stroke(P('M-70,-236 L-160,-92 M-70,-236 L70,-206 L186,-112'));
  for (const [mx, tinggi, lebar, kain] of [[-70, 236, 150, '#a3212c'], [70, 206, 118, '#d8a23c']] as const) {
    c.strokeStyle = w('#3a2420'); c.lineWidth = 8; c.beginPath(); c.moveTo(mx, -40); c.lineTo(mx, -tinggi); c.stroke();
    const atas = -tinggi + 14, t = tinggi * 0.56;
    const s = P(`M${mx - lebar / 2},${atas} L${mx + lebar / 2},${atas} Q${mx + lebar * 0.7},${atas + t * 0.55} ${mx + lebar * 0.52},${atas + t} Q${mx},${atas + t * 0.82} ${mx - lebar * 0.44},${atas + t} Q${mx - lebar * 0.32},${atas + t * 0.5} ${mx - lebar / 2},${atas}Z`);
    c.fillStyle = w(kain); c.fill(s); c.strokeStyle = w('#2c1418'); c.lineWidth = 3; c.stroke(s);
    c.save(); c.translate(mx + 4, atas + t * 0.5); c.scale(lebar / 122, lebar / 122); // harimau melompat, lambang Chola
    const badan = P('M-30,-4 C-18,-16 4,-14 14,-10 C16,-22 30,-26 36,-18 L44,-22 L42,-12 C48,-6 46,4 36,4 C30,6 26,4 22,6 L36,20 L28,24 L12,8 C0,10 -10,10 -18,6 L-30,24 L-38,20 L-28,2 C-32,0 -32,-2 -30,-4Z');
    c.fillStyle = w('#ffd873'); c.fill(badan); c.strokeStyle = w('#ffd873'); c.lineWidth = 5; c.stroke(P('M-29,-2 C-48,2 -52,-18 -40,-24 C-32,-28 -28,-22 -32,-18'));
    c.save(); c.clip(badan); c.strokeStyle = w('#2c1418'); c.lineWidth = 3.4; c.stroke(P('M-20,-16 L-16,-2 M-9,-18 L-6,-3 M2,-18 L4,-3 M-25,8 L-33,12 M20,12 L27,8 M28,-22 L30,-15')); c.restore();
    c.fillStyle = w('#2c1418'); c.beginPath(); c.arc(37, -10, 2.4, 0, TAU); c.fill(); c.strokeStyle = w('#2c1418'); c.lineWidth = 1.6; c.stroke(P('M38,-2 L45,-4 M36,0 L42,2'));
    c.restore();
    c.lineWidth = 6; c.strokeStyle = w('#2c1418'); c.beginPath(); c.moveTo(mx - lebar * 0.56, atas); c.lineTo(mx + lebar * 0.56, atas); c.stroke();
    c.fillStyle = w('#ffd873'); c.beginPath(); c.moveTo(mx, -tinggi - 2); c.quadraticCurveTo(mx - 22, -tinggi + 2, mx - 40, -tinggi + 12); c.lineTo(mx, -tinggi + 10); c.fill();
  }
  c.strokeStyle = w('#2c1810'); c.lineWidth = 5; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 24, -28); c.lineTo(i * 24 - 26, 26); c.stroke(); }
  const lambung = P('M-206,-122 C-190,-104 -184,-82 -160,-70 L150,-70 C172,-84 184,-104 188,-132 C206,-128 212,-112 208,-100 C198,-42 160,6 112,10 L-130,10 C-172,2 -200,-52 -206,-122Z');
  c.fillStyle = w('#5a3424'); c.fill(lambung); c.save(); c.clip(lambung); c.fillStyle = w('#3a1e18'); c.fillRect(-220, -30, 450, 44); c.restore(); c.strokeStyle = w('#1f1016'); c.lineWidth = 4; c.stroke(lambung);
  c.strokeStyle = w('#d8a23c'); c.lineWidth = 3.4; c.stroke(P('M-178,-62 C-90,-46 80,-44 180,-72'));
  for (let i = -5; i <= 5; i++) { c.fillStyle = w(i % 2 ? '#d8a23c' : '#a3212c'); c.beginPath(); c.arc(i * 27, -68, 12, 0, TAU); c.fill(); c.fillStyle = w('#ffd873'); c.beginPath(); c.arc(i * 27, -68, 3.6, 0, TAU); c.fill(); } // deretan perisai
  c.fillStyle = w('#efe2c4'); c.beginPath(); c.ellipse(186, -96, 11, 6.5, -0.3, 0, TAU); c.fill(); c.fillStyle = w('#1f1016'); c.beginPath(); c.arc(188, -96, 3.4, 0, TAU); c.fill(); // mata di haluan
  c.restore();
}

/** Panji kadatuan di tiang bambu: merah kesumba bertepi prada, berlambang teratai. */
export function panjiSriwijaya(c: C2, t: number) {
  cel(c, P('M-4,8 L-3,-318 L3,-318 L4,8Z'), mat('#b8a060', '#5e4a2a'), 1.8, -2, 0);
  const a = (k: number) => Math.sin(t * 2.8 + k) * 8;
  cel(c, P(`M3,-312 C30,${-318 + a(0)} 60,${-296 + a(1)} 96,${-302 + a(2)} L${96},${-236 + a(2)} C62,${-228 + a(1)} 30,${-254 + a(0)} 3,-242Z`), mat('#a3302a', '#54120f'), 2.2, -4, -4);
  c.strokeStyle = '#ffcf5a'; c.lineWidth = 3; c.stroke(P(`M8,-305 C32,${-310 + a(0)} 60,${-290 + a(1)} 90,${-295 + a(2)}`));
  c.fillStyle = '#ffcf5a'; const y = -270 + a(1) * 0.6; for (const d of [-1, 0, 1]) { c.beginPath(); c.ellipse(46 + d * 13, y + Math.abs(d) * 4, 6, 15 - Math.abs(d) * 3, d * 0.6, 0, TAU); c.fill(); } c.fillRect(28, y + 14, 36, 4);
  c.beginPath(); c.moveTo(0, -338); c.lineTo(6, -320); c.lineTo(-6, -320); c.fill();
}

/** Seekor naga air: leher bersisik melengkung dari `0,0` ke (tx, ty), kepalanya menghadap arah luncur. `u` 0..1 tumbuhnya. */
function leherNaga(c: C2, tx: number, ty: number, naik: number, u: number) {
  const q = (s: number) => ({ x: tx * s, y: (1 - s) * (1 - s) * -20 + 2 * (1 - s) * s * -naik + s * s * ty });
  const n = 18; c.lineCap = c.lineJoin = 'round';
  for (const [tebal, warna] of [[1.3, '#0c2a30'], [1, '#2aa89a'], [0.45, '#b9fff0']] as const) {
    c.strokeStyle = warna;
    for (let i = 0; i < n * u; i++) { const a = q(i / n), b = q((i + 1) / n); c.lineWidth = (5 + 15 * Math.sin((i / n) * Math.PI * 0.8)) * tebal; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); }
  }
  const s = Math.min(1, u), h = q(s), p = q(Math.max(0, s - 0.08)), a = Math.atan2(h.y - p.y, h.x - p.x);
  c.save(); c.translate(h.x, h.y); c.rotate(a); c.scale(1.3, Math.cos(a) < -0.05 ? -1.3 : 1.3); // yang menghadap kiri dicerminkan, supaya tidak terbalik
  for (const [x, y, t] of [[-12, -12, 24], [-2, -16, 20], [8, -14, 13]] as const) cel(c, P(`M${x - 5},${y + 3} Q${x - 12},${y - t * 0.7} ${x - t * 0.9},${y - t * 0.8} Q${x + 1},${y - t * 0.5} ${x + 6},${y + 2}Z`), mat('#ffd873', '#a8691f'), 1.5, -1, -2); // jambul
  cel(c, P('M-14,10 C0,8 14,10 30,18 C18,24 0,24 -14,14Z'), mat('#48c4ae', '#0f544e'), 2.2, -2, -3); // rahang bawah menganga
  cel(c, P('M-14,-10 C-4,-21 14,-19 22,-12 C30,-12 38,-10 40,-4 C36,-2 34,0 33,3 L28,-1 C16,4 0,6 -14,10Z'), mat('#5ee0c8', '#146a66'), 2.4, -3, -4);
  c.fillStyle = '#fff6dc'; c.beginPath(); for (const [x, y] of [[30, 0], [20, 3]] as const) { c.moveTo(x - 3, y - 1); c.lineTo(x, y + 8); c.lineTo(x + 3, y - 1.5); } c.fill();
  c.strokeStyle = '#d8382f'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(6, 9); c.quadraticCurveTo(26, 9, 40, 12); c.lineTo(47, 8); c.moveTo(40, 12); c.lineTo(46, 17); c.stroke(); // lidah bercabang
  c.fillStyle = '#fff3c0'; c.beginPath(); c.ellipse(9, -9, 5, 3.4, 0.35, 0, TAU); c.fill(); c.fillStyle = '#d8382f'; c.beginPath(); c.arc(10, -8.6, 2, 0, TAU); c.fill();
  c.strokeStyle = '#0c2a30'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(1, -16); c.lineTo(16, -10); c.stroke();
  c.restore();
}

/** Telaga Batu: tujuh naga menyembur dari kolam di kaki pemain, seperti payung kepala pada prasastinya. */
export function telagaBatu(c: C2, u: number, jari: number) {
  const naik = Math.min(1, u * 2.4), pudar = u < 0.72 ? 1 : (1 - u) / 0.28;
  c.globalAlpha = Math.max(0, pudar) * 0.6; c.fillStyle = '#1f7f82'; c.beginPath(); c.ellipse(0, 0, jari * (0.3 + naik * 0.7), 34 * naik, 0, 0, TAU); c.fill();
  c.strokeStyle = '#b9fff0'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const v = (u * 1.8 + i / 3) % 1; c.globalAlpha = Math.max(0, pudar) * (1 - v); c.beginPath(); c.ellipse(0, 0, jari * v, 34 * v, 0, 0, TAU); c.stroke(); }
  c.globalAlpha = Math.max(0, pudar);
  for (let i = 0; i < 7; i++) { const d = (i - 3) / 3; leherNaga(c, d * jari * 0.82, d === 0 ? -300 : -70 - (1 - Math.abs(d)) * 130, 230 + (1 - Math.abs(d)) * 130, naik); }
}

/** Lilitan air pada lawan yang terikat sumpah: dua gelang berputar di badannya. `k` memudar menjelang lepas. */
export function ikatAir(c: C2, x: number, y: number, h: number, w: number, t: number, k: number) {
  c.save(); c.globalAlpha = k; c.lineCap = 'round';
  for (const [i, f] of [[0, 0.34], [1, 0.66]] as const) {
    const yy = y - h * f + Math.sin(t * 5 + i * 2) * 4, r = w * 0.8;
    for (const [lw, warna] of [[9, '#0c2a30'], [5, '#5ee0c8'], [1.6, '#e8fffa']] as const) { c.strokeStyle = warna; c.lineWidth = lw; c.beginPath(); c.ellipse(x, yy, r, r * 0.3, i ? 0.12 : -0.12, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
    const a = t * 6 + i * Math.PI; c.fillStyle = '#e8fffa'; c.beginPath(); c.arc(x + Math.cos(a) * r, yy + Math.sin(a) * r * 0.3, 4, 0, TAU); c.fill();
  }
  c.restore();
}
