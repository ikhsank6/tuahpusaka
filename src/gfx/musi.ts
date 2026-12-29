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

const BATU = mat('#4f9c94', '#1c4a52'), NAGA = mat('#6fdcc6', '#1a7a72'), PERUTNAGA = mat('#e6fff2', '#8fd0b4'), PRADA = mat('#ffe08a', '#b8741f');
const tudung = P('M0,64 C-12,44 -40,24 -40,-14 C-40,-44 -20,-60 0,-62 C20,-60 40,-44 40,-14 C40,24 12,44 0,64Z'), perutTudung = P('M0,62 C-7,40 -17,20 -17,-8 L17,-8 C17,20 7,40 0,62Z');
const kepalaNaga = P('M0,2 C-9,2 -13,-4 -17,-14 C-23,-24 -24,-40 -14,-49 C-7,-55 7,-55 14,-49 C24,-40 23,-24 17,-14 C13,-4 9,2 0,2Z'), mataNaga = P('M-18,-31 L-5,-23 C-8,-18 -16,-20 -18,-31Z M18,-31 L5,-23 C8,-18 16,-20 18,-31Z');
/** Satu kepala naga menghadap depan: tudung mekar, mahkota prada, taring terbuka. */
function nagaTudung(c: C2, buka: number) {
  c.save(); c.scale(0.4 + 0.6 * buka, 1); cel(c, tudung, NAGA, 3, -4, -5); cel(c, perutTudung, PERUTNAGA, 2, -2, -2); c.strokeStyle = '#1a7a72'; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const w = 15 - i * 2.2; c.beginPath(); c.moveTo(-w, i * 9); c.quadraticCurveTo(0, i * 9 + 5, w, i * 9); c.stroke(); }
  c.fillStyle = '#ffd873'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 28, -12, 4.6, 9, d * 0.2, 0, TAU); c.fill(); } c.restore();
  cel(c, P('M-20,-44 L-25,-70 L-11,-58 L0,-84 L11,-58 L25,-70 L20,-44 Q0,-53 -20,-44Z'), PRADA, 2.4, -2, -4); c.fillStyle = '#d8382f'; c.beginPath(); c.ellipse(0, -60, 4, 6, 0, 0, TAU); c.fill();
  cel(c, kepalaNaga, NAGA, 2.8, -3, -5); c.fillStyle = '#4a0f1c'; c.fill(P('M-11,-9 Q0,-15 11,-9 Q8,5 0,6 Q-8,5 -11,-9Z')); c.fillStyle = '#fffdf0'; c.fill(P('M-10,-11 L-4,-13 L-7,0Z M10,-11 L4,-13 L7,0Z'));
  c.save(); c.shadowColor = '#fff27a'; c.shadowBlur = 10; c.fillStyle = '#fff27a'; c.fill(mataNaga); c.restore(); c.fillStyle = '#0c2a30'; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * 10.5, -24.5, 1.7, 3.2, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(d * 3.4, -16.5, 1.5, 0, TAU); c.fill(); }
}
const papan = P('M-76,10 C-86,-40 -88,-110 -72,-166 C-50,-190 50,-190 72,-166 C88,-110 86,-40 76,10Z'), pancuran = P('M-96,14 L-86,-16 L-24,-16 L-15,4 L15,4 L24,-16 L86,-16 L96,14Z');
const sumpahTulis = Array.from({ length: 6 }, (_, b) => Array.from({ length: 9 }, (_, i) => { const x = -56 + i * 14, y = -146 + b * 21, v = (b * 5 + i * 3) % 5; return [`M${x - 4},${y} q4,-7 8,0 q-2,7 -8,6`, `M${x - 4},${y - 4} v9 M${x - 4},${y - 3} q8,-3 8,3 v5`, `M${x - 4},${y + 5} q0,-11 5,-9 q4,3 -1,6`, `M${x - 4},${y - 3} h8 M${x},${y - 3} v8 q-5,1 -4,-4`, `M${x + 3},${y - 4} q-9,1 -6,6 q5,4 7,-1`][v]!; }).join(' ')).map((d) => P(d));
/** Prasasti Telaga Batu: batu sumpah bermahkota tujuh kepala naga, tulisannya menyala baris demi baris. */
export function prasasti(c: C2, u: number, t: number) {
  const naik = 1 - (1 - Math.min(1, u * 4)) ** 3, turun = Math.max(0, (u - 0.78) / 0.22); c.globalAlpha = 1 - turun ** 2; c.beginPath(); c.rect(-420, -520, 840, 536); c.clip(); c.translate(Math.sin(t * 70) * 3 * Math.max(0, 1 - u * 5), 340 * (1 - naik) + turun * 60); c.scale(1.12, 1.12);
  for (const n of [0, 6, 1, 5, 2, 4, 3]) {
    const d = n - 3, mekar = Math.max(0, Math.min(1, (u - 0.1 - Math.abs(d) * 0.025) * 7)), a = d * 0.36 * mekar + Math.sin(t * 4 + n) * 0.025; c.save(); c.translate(0, -112); c.rotate(a); c.translate(0, -112 * (0.4 + 0.6 * mekar) - (d === 0 ? 14 : 0));
    const s = d === 0 ? 1.14 : 0.94 - Math.abs(d) * 0.05; c.scale(s, s); cel(c, P('M-15,30 L-20,120 L20,120 L15,30Z'), NAGA, 2.8, -3, 0); nagaTudung(c, mekar); c.restore();
  }
  cel(c, papan, BATU, 3.4, -7, -6); c.save(); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#1c4a52'; c.lineWidth = 3; c.stroke(P('M-64,0 C-72,-46 -74,-108 -62,-156 C-42,-174 42,-174 62,-156 C74,-108 72,-46 64,0'));
  sumpahTulis.forEach((p, i) => { const k = Math.max(0, Math.min(1, (u - 0.16 - i * 0.05) * 9)); c.globalAlpha = (1 - turun ** 2) * (0.25 + 0.75 * k); c.strokeStyle = k ? '#d8fff2' : '#1c4a52'; c.lineWidth = 2.6; if (k) { c.shadowColor = '#5ee0c8'; c.shadowBlur = 9; } c.stroke(p); }); c.restore();
  cel(c, pancuran, BATU, 3, -4, -5);
}

const ombakLuar = P('M-190,8 C-150,-18 -112,-96 -46,-138 C6,-170 78,-162 104,-118 C114,-98 108,-78 94,-70 C92,-92 70,-104 50,-94 C24,-80 40,-30 122,8Z'), ombakTengah = P('M-156,8 C-116,-18 -84,-84 -34,-116 C4,-140 50,-140 76,-118 C44,-120 14,-100 14,-68 C14,-36 36,-10 70,8Z'), ombakInti = P('M-110,8 C-78,-16 -56,-60 -22,-86 C-6,-98 8,-102 20,-104 C-4,-86 -14,-58 -6,-34 C0,-16 10,-2 22,8Z');
/** Ombak bergulung ke luar dari kaki penjaga, puncaknya berbuih. `dir` arah gulungnya. */
function ombakGulung(c: C2, dir: number, t: number, s: number) {
  c.save(); c.scale(dir * s, s * (1 + Math.sin(t * 15) * 0.04)); c.lineJoin = 'round'; c.strokeStyle = '#0c3a44'; c.lineWidth = 7; c.stroke(ombakLuar); c.fillStyle = '#179488'; c.fill(ombakLuar); c.fillStyle = '#3fcdb8'; c.fill(ombakTengah); c.fillStyle = '#a6f7e6'; c.fill(ombakInti);
  c.strokeStyle = '#e8fffa'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke(P('M-140,-8 C-104,-32 -82,-88 -36,-122 M-60,-6 C-44,-28 -36,-54 -14,-72 M44,-22 C30,-40 24,-58 32,-76'));
  for (const fill of [false, true]) for (const [i, [x, y, r]] of ([[-52, -137, 11], [-28, -151, 14], [0, -160, 16], [30, -162, 17], [60, -154, 18], [86, -138, 18], [102, -114, 16], [103, -90, 12], [92, -72, 8]] as const).entries()) { c.beginPath(); c.arc(x, y + Math.sin(t * 13 + i) * 3, r, 0, TAU); if (fill) { c.fillStyle = '#f4fffc'; c.fill(); } else { c.strokeStyle = '#0c3a44'; c.lineWidth = 6; c.stroke(); } }
  c.restore();
}
/** Telaga meluap: genangan melebar, dua pasang ombak menggulung ke tepi jangkauan. */
export function telagaBatu(c: C2, u: number, t: number, jari: number) {
  const luas = 1 - (1 - Math.min(1, u * 1.9)) ** 3, pudar = Math.min(1, (1 - u) * 4); c.globalAlpha = pudar * 0.65; c.fillStyle = '#1f8f8c'; c.beginPath(); c.ellipse(0, 6, jari * (0.2 + luas * 0.85), 30 * luas, 0, 0, TAU); c.fill();
  c.strokeStyle = '#c9fff2'; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const v = (u * 1.8 + i / 3) % 1; c.globalAlpha = pudar * (1 - v); c.beginPath(); c.ellipse(0, 6, jari * v, 30 * v, 0, 0, TAU); c.stroke(); }
  for (const [lambat, s] of [[0.14, 0.7], [0, 1.04]] as const) { const v = Math.max(0, u - lambat); if (!v) continue; const maju = 1 - (1 - Math.min(1, v * 1.5)) ** 2, h = s * Math.min(1, v * 8) * (1 - Math.max(0, (v - 0.5) / 0.5) ** 1.6); if (h < 0.05) continue; for (const d of [-1, 1]) { c.save(); c.globalAlpha = pudar; c.translate(d * (90 + maju * (jari - 130)), 8); ombakGulung(c, d, t, h); c.restore(); } }
}

/** Akar kaboa yang mencengkeram kaki lawan: tumbuh dari tanah, melilit, lalu surut. */
export function ikatAkar(c: C2, x: number, y: number, h: number, w: number, t: number, k: number) {
  c.save(); c.globalAlpha = k; c.lineCap = c.lineJoin = 'round';
  for (let i = 0; i < 5; i++) {
    const s = (i - 2) / 2, x0 = x + s * w * 1.05, tinggi = h * (0.3 + (i % 3) * 0.09) * Math.min(1, k * 1.4), goyang = Math.sin(t * 3 + i * 1.7) * 5;
    const p = new Path2D(); p.moveTo(x0, y + 4); p.bezierCurveTo(x0 + s * 16, y - tinggi * 0.45, x - s * w * 0.9 + goyang, y - tinggi * 0.5, x + s * w * 0.3 + goyang, y - tinggi);
    for (const [lw, warna] of [[13, '#1c1410'], [8, '#8a6a44'], [2, '#c9a878']] as const) { c.strokeStyle = warna; c.lineWidth = lw; c.stroke(p); }
    if (i % 2 === 0) { c.fillStyle = '#8fd06a'; c.strokeStyle = '#1c1410'; c.lineWidth = 2; c.beginPath(); c.ellipse(x + s * w * 0.3 + goyang, y - tinggi - 5, 10, 5, -0.6 + s, 0, TAU); c.fill(); c.stroke(); }
  }
  c.restore();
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
