/** Perlengkapan bandar Samudra Pasai: masjid beratap tumpang, rumoh Aceh, karung lada, nisan, panji, dan Genta Donya. */
import { TAU, clamp, easeOut, range, type Rng } from '../core/math.ts';
import { INK, cel, mat } from './ink.ts';
import type { Fx } from './fx.ts';

type C2 = CanvasRenderingContext2D;
const P = (d: string) => new Path2D(d), unit = (v: number) => clamp(v, 0, 1);

/** Masjid kayu beratap tumpang tiga, tanpa kubah: kubah baru lazim di Nusantara jauh sesudah zaman ini. `y` alasnya. */
export function masjid(c: C2, x: number, y: number, w: number, dinding: string, sinar: string, atap: string, atapSinar: string, lampu: string, emas: string) {
  c.save(); c.translate(x, y); const k = w / 300; c.scale(k, k); c.lineJoin = 'round';
  c.fillStyle = dinding; c.fillRect(-138, -14, 276, 16); c.fillRect(-112, -96, 224, 84); c.fillStyle = sinar; c.fillRect(-138, -14, 276, 4); for (let i = 0; i < 7; i++) c.fillRect(-112 + i * 36, -96, 7, 82);
  c.fillStyle = lampu; for (const i of [0, 1, 2, 3, 4, 5]) { const px = -92 + i * 36; c.beginPath(); c.moveTo(px - 9, -14); c.lineTo(px - 9, -56); c.quadraticCurveTo(px, -72, px + 9, -56); c.lineTo(px + 9, -14); c.fill(); }
  for (const [b, a, y0, h] of [[164, 92, -90, 62], [112, 58, -164, 56], [70, 10, -232, 78]] as const) {
    if (y0 !== -90) { c.fillStyle = dinding; c.fillRect(-b * 0.62, y0 - 2, b * 1.24, 20); c.fillStyle = lampu; for (let i = -2; i <= 2; i++) c.fillRect(i * b * 0.22 - 4, y0 + 3, 8, 10); }
    c.fillStyle = atap; c.beginPath(); c.moveTo(-b, y0 + 8); c.quadraticCurveTo(-(a + b) * 0.48, y0 - h * 0.3, -a, y0 - h); c.lineTo(a, y0 - h); c.quadraticCurveTo((a + b) * 0.48, y0 - h * 0.3, b, y0 + 8); c.closePath(); c.fill();
    c.fillStyle = atapSinar; c.beginPath(); c.moveTo(-b, y0 + 8); c.quadraticCurveTo(-(a + b) * 0.48, y0 - h * 0.3, -a, y0 - h); c.lineTo(-a * 0.2, y0 - h); c.quadraticCurveTo(-b * 0.3, y0 - h * 0.3, -b * 0.42, y0 + 8); c.fill();
    c.strokeStyle = emas; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-b, y0 + 7); c.lineTo(b, y0 + 7); c.stroke();
  }
  c.fillStyle = emas; c.fillRect(-3, -340, 6, 32); c.beginPath(); c.moveTo(0, -362); c.quadraticCurveTo(11, -346, 0, -336); c.quadraticCurveTo(-11, -346, 0, -362); c.fill(); c.restore();
}

/** Rumoh Aceh: rumah panggung panjang; bidang segitiga atapnya, tulak angin, penuh ukiran tembus. */
export function rumoh(c: C2, x: number, y: number, w: number, gelap: string, terang: string, atap: string, lampu: string) {
  const h = w * 0.62, lantai = y - h * 0.4, atas = lantai - h * 0.3; c.fillStyle = gelap;
  for (let i = 0; i <= 5; i++) c.fillRect(x - w * 0.42 + i * w * 0.168 - w * 0.011, lantai, w * 0.022, h * 0.42);
  c.fillRect(x - w * 0.48, lantai - 5, w * 0.96, 11); c.fillStyle = terang; c.fillRect(x - w * 0.44, atas, w * 0.88, lantai - atas - 5);
  c.fillStyle = gelap; for (let i = 1; i < 10; i++) c.fillRect(x - w * 0.44 + i * w * 0.088, atas, 1.8, lantai - atas - 5); c.fillStyle = lampu; for (const o of [-0.32, -0.12, 0.18]) c.fillRect(x + w * o, atas + h * 0.06, w * 0.1, h * 0.13);
  // atap pelana rumbia dilihat dari ujung depan yang melebar ke belakang
  c.fillStyle = atap; c.beginPath(); c.moveTo(x - w * 0.55, atas + 7); c.lineTo(x - w * 0.2, atas - h * 0.56); c.lineTo(x + w * 0.42, atas - h * 0.5); c.lineTo(x + w * 0.56, atas + 7); c.fill();
  c.fillStyle = terang; c.beginPath(); c.moveTo(x - w * 0.5, atas + 3); c.lineTo(x - w * 0.2, atas - h * 0.5); c.lineTo(x + w * 0.04, atas + 3); c.fill();
  c.fillStyle = gelap; for (const [r, n] of [[0.3, 5], [0.17, 3], [0.06, 1]] as const) for (let i = 0; i < n; i++) { const q = x - w * 0.22 + (i - (n - 1) / 2) * w * 0.082, v = atas - h * r + h * 0.24, s = w * 0.022; c.beginPath(); c.moveTo(q, v - s); c.lineTo(q + s, v); c.lineTo(q, v + s); c.lineTo(q - s, v); c.fill(); }
  c.strokeStyle = gelap; c.lineWidth = Math.max(2, w * 0.012); c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - w * 0.54, atas + 6); c.lineTo(x - w * 0.2, atas - h * 0.56); c.lineTo(x + w * 0.06, atas + 6); c.stroke();
}

/** Karung lada yang terbuka, bakul, dan timbangan dacin yang ditinggal pemiliknya. Tanah di y = 0. */
export function lada(c: C2, r: Rng) {
  const kain = mat('#e6cf9c', '#94703f'), biji = (x: number, y: number, w: number) => { cel(c, P(`M${x - w},${y} C${x - w * 0.7},${y - w * 0.62} ${x + w * 0.7},${y - w * 0.62} ${x + w},${y}Z`), mat('#5a3a38', '#241420'), 2, -2, -3); c.fillStyle = '#a07866'; for (let i = 0; i < 12; i++) { const a = r() * Math.PI, q = r() * 0.8; c.beginPath(); c.arc(x + Math.cos(a) * w * q, y - 3 - Math.sin(a) * w * 0.32 * q, 2, 0, TAU); c.fill(); } };
  const karung = (x: number, w: number, h: number) => { biji(x, -h + 3, w * 0.72); cel(c, P(`M${x - w},6 C${x - w * 1.24},${-h * 0.44} ${x - w * 0.9},${-h * 0.8} ${x - w * 0.8},${-h} C${x - w * 0.4},${-h + 9} ${x + w * 0.4},${-h + 9} ${x + w * 0.8},${-h} C${x + w * 0.9},${-h * 0.8} ${x + w * 1.24},${-h * 0.44} ${x + w},6Z`), kain, 2.6, -7, -4); c.strokeStyle = '#94703f'; c.lineWidth = 2; c.stroke(P(`M${x - w * 0.5},${-h * 0.62} C${x - w * 0.42},${-h * 0.3} ${x - w * 0.6},${-h * 0.14} ${x - w * 0.46},2 M${x + w * 0.3},${-h * 0.7} C${x + w * 0.44},${-h * 0.4} ${x + w * 0.3},${-h * 0.2} ${x + w * 0.44},0`)); };
  karung(range(r, -60, -48), 34, range(r, 66, 80)); karung(range(r, 10, 22), 29, range(r, 50, 62));
  const x = range(r, 66, 76); biji(x, -28, 21); cel(c, P(`M${x - 28},-30 L${x + 28},-30 L${x + 20},6 L${x - 20},6Z`), mat('#b07a3e', '#5a341c'), 2.4, -4, -3); c.strokeStyle = '#5a341c'; c.lineWidth = 2; c.stroke(P(`M${x - 25},-18 H${x + 25} M${x - 22},-6 H${x + 22}`));
}

/** Batu nisan khas Pasai bersayap bahu, dengan ukiran sulur. */
export function nisan(c: C2, h: number) {
  const batu = mat('#b9b6a8', '#5c5a5e'); c.save(); c.scale(h / 100, h / 100); cel(c, P('M-34,6 L-30,-10 L30,-10 L34,6Z'), batu, 2.6, -4, -4);
  cel(c, P('M-20,-8 L-22,-54 C-34,-58 -36,-72 -26,-76 C-22,-72 -18,-74 -16,-80 C-10,-92 -4,-94 0,-104 C4,-94 10,-92 16,-80 C18,-74 22,-72 26,-76 C36,-72 34,-58 22,-54 L20,-8Z'), batu, 2.6, -5, -4);
  c.strokeStyle = '#5c5a5e'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(P('M-12,-16 V-52 H12 V-16 M0,-22 C-10,-30 -8,-42 0,-46 C8,-42 10,-30 0,-22 M0,-60 C-8,-66 -6,-76 0,-80 C6,-76 8,-66 0,-60')); c.restore();
}

/** Panji bandar: merah jambu tua bertepi prada, tanpa lambang karangan. */
export function panjiPasai(c: C2, t: number) {
  cel(c, P('M-4,8 L-3,-318 L3,-318 L4,8Z'), mat('#b8a060', '#5e4a2a'), 1.8, -2, 0); const a = (k: number) => Math.sin(t * 3.2 + k) * 8;
  cel(c, P(`M3,-312 C34,${-320 + a(0)} 66,${-298 + a(1)} 118,${-282 + a(2)} C66,${-262 + a(1)} 34,${-254 + a(0)} 3,-240Z`), mat('#b22a56', '#5a1232'), 2.2, -4, -4);
  c.strokeStyle = '#ffcf5a'; c.lineWidth = 3.4; c.stroke(P(`M8,-304 C34,${-310 + a(0)} 62,${-291 + a(1)} 98,${-281 + a(2)} C62,${-269 + a(1)} 34,${-262 + a(0)} 8,-248`)); c.fillStyle = '#ffcf5a'; c.beginPath(); c.moveTo(0, -338); c.lineTo(6, -320); c.lineTo(-6, -320); c.fill();
}

const PERUNGGU = mat('#e0ae4c', '#7a4a1c'), badanGenta = P('M-98,2 C-92,-20 -82,-38 -78,-76 C-74,-128 -60,-168 -30,-184 C-12,-192 12,-192 30,-184 C60,-168 74,-128 78,-76 C82,-38 92,-20 98,2 C74,-6 58,10 34,2 C22,-2 12,8 0,8 C-12,8 -22,-2 -34,2 C-58,10 -74,-6 -98,2Z');
const sulurGenta = P('M-26,-128 C-40,-116 -40,-96 -26,-86 C-14,-96 -14,-116 -26,-128Z M26,-128 C40,-116 40,-96 26,-86 C14,-96 14,-116 26,-128Z M0,-134 C-13,-120 -13,-96 0,-82 C13,-96 13,-120 0,-134Z');
/** Genta Donya: lonceng perunggu berbentuk stupa bergelang naga, bibirnya bergelombang. Bibir di y = 0, tinggi sekitar 225. */
export function genta(c: C2, goyang = 0) {
  c.save(); c.translate(0, -190); c.rotate(goyang); c.translate(0, 190);
  c.strokeStyle = INK; c.lineCap = 'round'; c.lineWidth = 17; const naga = P('M-20,-184 C-32,-214 -14,-230 0,-222 C14,-230 32,-214 20,-184'); c.stroke(naga); c.strokeStyle = '#c98a34'; c.lineWidth = 11; c.stroke(naga); c.strokeStyle = '#ffe6a0'; c.lineWidth = 3; c.stroke(P('M-23,-196 C-26,-212 -14,-222 -3,-218'));
  cel(c, badanGenta, PERUNGGU, 3.6, -11, -8); c.save(); c.clip(badanGenta);
  for (const [y, h] of [[-160, 7], [-70, 8], [-52, 5]] as const) { c.fillStyle = '#7a4a1c'; c.fillRect(-110, y, 220, h); c.fillStyle = '#ffe6a0'; c.fillRect(-110, y - 2.4, 220, 2.4); }
  c.fillStyle = '#8a5420'; c.fill(sulurGenta); c.strokeStyle = '#ffe6a0'; c.lineWidth = 2; c.stroke(sulurGenta); for (let i = -3; i <= 3; i++) { c.fillStyle = '#7a4a1c'; c.beginPath(); c.arc(i * 25, -29, 9, 0, TAU); c.fill(); c.fillStyle = '#ffe6a0'; c.beginPath(); c.arc(i * 25, -30, 4.6, 0, TAU); c.fill(); }
  c.fillStyle = 'rgba(255,250,220,.72)'; c.fill(P('M-58,-34 C-60,-96 -50,-140 -36,-158 C-44,-122 -46,-80 -44,-34Z')); c.restore(); c.restore();
}

/** Bale genta di gelanggang: tiang kayu dan atap tumpang kecil yang menaungi lonceng besar. */
export function baleGenta(c: C2) {
  const kayu = mat('#8a5434', '#3c1f1a'), atap = mat('#9a4a3a', '#451822'), emas = mat('#ffd873', '#a86a1f');
  cel(c, P('M-226,8 L-216,-20 L216,-20 L226,8Z'), mat('#c4b494', '#6a5a50'), 2.6, -5, -6);
  cel(c, P('M-190,-286 H190 V-268 H-190Z'), kayu, 2.4, 0, -5); c.save(); c.translate(0, -46); genta(c); c.restore();
  for (const x of [-172, 172]) { cel(c, P(`M${x - 11},-18 L${x - 9},-292 L${x + 9},-292 L${x + 11},-18Z`), kayu, 2.4, -4, 0); for (const y of [-60, -250]) cel(c, P(`M${x - 12},${y} H${x + 12} V${y + 10} H${x - 12}Z`), emas, 1.8, 0, -3); }
  cel(c, P('M-252,-280 C-190,-300 -140,-330 -104,-362 L104,-362 C140,-330 190,-300 252,-280 L238,-266 L-238,-266Z'), atap, 2.8, -12, -9); cel(c, P('M-128,-364 C-86,-378 -40,-406 0,-446 C40,-406 86,-378 128,-364 L118,-352 L-118,-352Z'), atap, 2.8, -9, -8);
  c.strokeStyle = '#ffd873'; c.lineWidth = 3; c.stroke(P('M-240,-273 H240 M-120,-358 H120')); cel(c, P('M-5,-442 L0,-474 L5,-442Z'), emas, 1.8, -1, -2);
}

/** Genta milik pemain: jatuh, berayun pada tiap dentang, lalu memudar. `t` detik sejak mulai jatuh. */
export function gentaJatuh(c: C2, t: number, jatuh: number, dentang: readonly number[], lama: number) {
  const k = unit(t / jatuh), y = -820 * (1 - k * k), pukul = dentang.filter((d) => t >= d).at(-1), a = pukul === undefined ? 0 : Math.sin((t - pukul) * 34) * 0.12 * Math.max(0, 1 - (t - pukul) * 3);
  c.globalAlpha = unit((lama - t) * 4) * (k < 1 ? unit(k * 5) : 0.94);
  if (k < 1) { const g = c.createLinearGradient(0, y - 620, 0, y - 60); g.addColorStop(0, 'rgba(255,214,110,0)'); g.addColorStop(1, 'rgba(255,238,170,.85)'); c.fillStyle = g; c.beginPath(); c.moveTo(-26, y - 620); c.lineTo(26, y - 620); c.lineTo(88, y - 50); c.lineTo(-88, y - 50); c.fill(); }
  c.translate(0, y); const gepeng = pukul === undefined ? 0 : Math.max(0, 1 - (t - dentang[0]!) * 9) * 0.1; c.scale(1.06 + gepeng, 1.06 - gepeng); genta(c, a);
}

/** Satu dentang: tembok bunyi setengah lingkaran menyapu ke luar, lalu riak di tanah. */
export function dentang(fx: Fx, x: number, y: number, jari: number, warna: string, inti: string, n = 0) {
  fx.add(0.56, (c, u) => {
    const k = easeOut(u); c.translate(x, y); c.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const v = unit(k * 1.12 - i * 0.13); if (v <= 0) continue; const r = jari * v; c.globalAlpha = (1 - u) ** 1.3 * (1 - i * 0.24); c.save(); c.translate(0, -70); c.scale(1, 0.62); for (const [w, q] of [[20, 'rgba(60,24,20,.75)'], [13, warna], [5, inti]] as const) { c.strokeStyle = q; c.lineWidth = w * (1 - u * 0.75); for (const m of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, r, m - 0.74, m + 0.74); c.stroke(); } } c.restore(); }
    c.globalAlpha = (1 - u) * 0.9; c.scale(1, 0.2); c.strokeStyle = inti; c.lineWidth = 12 * (1 - u); c.beginPath(); c.arc(0, 16, jari * k, 0, TAU); c.stroke();
  });
  fx.shake(9 - n * 1.5); for (const d of [-1, 1]) fx.burst(7, () => ({ x: x + d * (60 + Math.random() * 90), y: y - 4, vx: d * (220 + Math.random() * 420), vy: -40 - Math.random() * 190, g: 700, color: Math.random() < 0.5 ? inti : warna, size: 6, life: 0.4 }));
}

/** Kulit kebal: kelopak perisai mengitari badan, berkurang seiring sisa ilmunya. */
export function kulitKebal(c: C2, x: number, y: number, t: number, sisa: number, depan: boolean) {
  const n = 8, al = sisa < 0.22 ? 0.55 + 0.45 * Math.sin(t * 18) : 1; c.save(); c.translate(x, y); c.lineJoin = 'round';
  for (let i = 0; i < n; i++) { const a = t * 1.5 + i * TAU / n, s = Math.sin(a); if ((s >= 0) !== depan) continue; c.save(); c.translate(Math.cos(a) * 74, s * 16 + (i % 2 ? -44 : 30)); c.scale(0.4 + Math.abs(s) * 0.6, 1); c.globalAlpha = al * (depan ? 0.95 : 0.55) * (i / n < sisa + 0.08 ? 1 : 0.16); const p = P('M0,-22 C12,-14 14,2 0,20 C-14,2 -12,-14 0,-22Z'); c.strokeStyle = '#5a1232'; c.lineWidth = 6; c.stroke(p); c.fillStyle = '#ff8fd0'; c.fill(p); c.fillStyle = '#fff0fa'; c.fill(P('M-3,-14 C-8,-6 -8,2 -3,10 C-5,2 -5,-6 -3,-14Z')); c.restore(); }
  c.restore();
}
