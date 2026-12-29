/** Babak Medang: kain Aji Saka yang terhampar, laut yang naik, ombak, dan periuk dapur Prabu Dewata Cengkar. */
import { TAU, clamp, easeOut, lerp } from '../core/math.ts';
import { glow, type Fx } from './fx.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const acak = (a: number, b: number) => a + Math.random() * (b - a);
/** Dua puluh aksara Jawa, urutan hanacaraka. Menurut dongengnya, Aji Saka yang menyusunnya. */
export const HANACARAKA = [...'ꦲꦤꦕꦫꦏꦢꦠꦱꦮꦭꦥꦝꦗꦪꦚꦩꦒꦧꦛꦔ'];
const KAIN = mat('#fffdf6', '#b9bccd');

/** Kain iket yang membentang di tanah gelanggang dari `x0`, sejauh `u` dari lebar `w`; ujung depannya masih tergulung. */
export function kain(c: C2, x0: number, y: number, w: number, u: number, t: number, al: number) {
  if (u <= 0.004 || al <= 0.01) return; const L = w * u, tepi = (x: number) => y + 54 + Math.sin(x / 47 + t * 0.7) * 4 + Math.sin(x / 19) * 1.6; c.save(); c.globalAlpha = al;
  const p = new Path2D(); p.moveTo(x0, y - 5); for (let x = 0; x <= L; x += 24) p.lineTo(x0 + Math.min(x, L), y - 5 + Math.sin((x0 + x) / 33) * 1.4); p.lineTo(x0 + L, y - 4); for (let x = L; x >= 0; x -= 12) p.lineTo(x0 + x, tepi(x0 + x)); p.closePath();
  c.fillStyle = KAIN.shade; c.fill(p); c.save(); c.clip(p); c.fillStyle = KAIN.lit; c.fillRect(x0, y - 8, L, 48);
  c.strokeStyle = 'rgba(120,126,156,.45)'; c.lineWidth = 2; for (let x = 18; x < L; x += 46) { c.beginPath(); c.moveTo(x0 + x, y - 4); c.quadraticCurveTo(x0 + x + 8, y + 22, x0 + x - 3, y + 58); c.stroke(); }
  c.fillStyle = '#6b201b'; c.font = '25px "Noto Sans Javanese"'; c.textAlign = 'center'; const jarak = w / HANACARAKA.length; HANACARAKA.forEach((h, i) => { const x = (i + 0.5) * jarak; if (x < L + 20) c.fillText(h, x0 + x, y + 33); }); c.strokeStyle = '#b9914f'; c.lineWidth = 2.4; for (const d of [3, 46]) { c.beginPath(); c.moveTo(x0, y + d); c.lineTo(x0 + L, y + d); c.stroke(); } c.restore();
  c.strokeStyle = INK; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(p);
  if (u < 0.995) { const g = new Path2D(), r = 21 - u * 7; g.arc(x0 + L, y - 4 - r, r, 0, TAU); cel(c, g, KAIN, 2.8, -4, -6); c.strokeStyle = '#8d93ab'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.33 + u * w / r, k = r * (1 - i / 44) * 0.86; c.lineTo(x0 + L + Math.cos(a) * k, y - 4 - r + Math.sin(a) * k); } c.stroke(); }
  c.restore();
}

/** Muka laut yang naik ke gelanggang. Lapis belakang digambar sebelum tokoh, lapis depan sesudahnya, jadi kaki terlihat terendam. */
export function genangan(c: C2, x0: number, x1: number, y: number, t: number, k: number, depan: boolean, tungku?: number) {
  if (k <= 0.01) return;
  const atas = y - (depan ? 11 : 30) * k;
  const muka = (x: number) => atas + k * (Math.sin(x / 63 + t * 1.9) * 3.8 + Math.sin(x / 22 - t * 2.7) * 1.4);
  const tepi = new Path2D();
  tepi.moveTo(x0, muka(x0));
  for (let x = x0 + 14; x < x1; x += 14) tepi.lineTo(x, muka(x));
  tepi.lineTo(x1, muka(x1));

  const dasar = new Path2D(tepi);
  dasar.lineTo(x1, y + 420); dasar.lineTo(x0, y + 420); dasar.closePath();
  c.save(); c.globalAlpha *= Math.min(1, k * 1.4);
  const g = c.createLinearGradient(0, atas - 6, 0, y + 140);
  g.addColorStop(0, depan ? 'rgba(82,166,178,.58)' : 'rgba(134,181,180,.44)');
  g.addColorStop(0.27, depan ? 'rgba(36,101,123,.73)' : 'rgba(43,105,125,.58)');
  g.addColorStop(1, depan ? 'rgba(8,27,49,.98)' : 'rgba(16,42,62,.8)');
  c.fillStyle = g; c.fill(dasar);
  c.strokeStyle = depan ? 'rgba(174,223,218,.63)' : 'rgba(158,198,197,.33)';
  c.lineWidth = depan ? 2.5 : 1.8; c.stroke(tepi);

  if (depan) {
    c.lineCap = 'round';
    for (let i = Math.floor(x0 / 105); i * 105 < x1; i++) {
      const x = i * 105 + Math.sin(t * 0.95 + i * 2.4) * 25;
      const buih = 16 + 18 * (0.5 + 0.5 * Math.sin(t * 1.2 + i));
      c.strokeStyle = 'rgba(216,241,232,.67)'; c.lineWidth = 2.3;
      c.beginPath(); c.moveTo(x - buih, muka(x - buih) + 1); c.quadraticCurveTo(x, muka(x) - 5, x + buih, muka(x + buih)); c.stroke();
      const jarak = 13 + ((i * 29) % 19 + 19) % 19 * 3, kedalaman = muka(x) + jarak;
      c.strokeStyle = 'rgba(141,205,214,.36)'; c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(x - jarak, kedalaman); c.quadraticCurveTo(x - 8, kedalaman + 6, x + jarak * 0.75, kedalaman + 1); c.stroke();
    }
    if (tungku !== undefined) {
      for (const pusat of [tungku - 330, tungku, tungku + 330]) {
        for (let i = 0; i < 9; i++) {
          const u = i / 9, x = pusat + Math.sin(t * 2.5 + i * 2.1) * (15 + u * 55);
          const py = muka(pusat) + 6 + 88 * u ** 1.3, lebar = 7 + u * 29;
          c.strokeStyle = `rgba(250,169,97,${(1 - u) * 0.49})`; c.lineWidth = 1.4 + u * 2;
          c.beginPath(); c.moveTo(x - lebar, py); c.quadraticCurveTo(x, py + 2, x + lebar, py - 2); c.stroke();
        }
      }
    }
  }
  c.restore();
}

const PUNCAK = new Path2D('M-66,4 C-50,-20 -34,-70 4,-94 C30,-108 54,-96 58,-76 C44,-84 30,-78 30,-62 C31,-40 46,-16 62,4Z'), BUIH = new Path2D('M2,-95 C30,-110 56,-97 59,-75 C52,-80 47,-80 44,-76 C42,-84 34,-86 30,-80 C28,-88 18,-88 14,-82 C10,-88 2,-86 -2,-80 C-10,-82 -16,-76 -20,-70 C-14,-82 -6,-91 2,-95Z');
/** Ombak yang menerjang di tanah. `d` arah lajunya. */
export function ombak(c: C2, d: number, t: number, sisa: number) {
  c.scale(d, 1); const k = clamp(t * 7, 0, 1) * clamp(sisa * 4, 0, 1), s = 0.96 + Math.sin(t * 11) * 0.05; c.scale(1, k * s); for (let i = 2; i >= 0; i--) { c.save(); c.translate(-i * 46, 0); c.scale(1 - i * 0.2, 1 - i * 0.24); cel(c, PUNCAK, i ? mat('#4f9fae', '#1f5672') : mat('#7fd0d2', '#246a88'), 3, -7, -6); cel(c, BUIH, mat('#ffffff', '#bfe0e6'), 1.8, -2, -3); if (!i) { c.strokeStyle = 'rgba(240,255,252,.75)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.stroke(new Path2D('M-34,-8 C-22,-34 -10,-56 10,-70 M-12,-6 C-4,-26 2,-40 16,-52 M12,-4 C14,-16 18,-28 24,-36')); } c.restore(); }
  c.fillStyle = '#f4fffd'; for (let i = 0; i < 6; i++) { const u = (t * 2.2 + i / 6) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.arc(40 - u * 90 + i * 7, -92 + u * u * 80 - (i % 3) * 14, 4.6 * (1 - u * 0.5), 0, TAU); c.fill(); }
}

const BADAN_PERIUK = new Path2D('M-34,-34 C-52,-16 -50,22 -26,38 C-10,47 10,47 26,38 C50,22 52,-16 34,-34Z'), BIBIR = new Path2D('M-41,-44 L41,-44 C45,-40 45,-33 41,-30 L-41,-30 C-45,-33 -45,-40 -41,-44Z');
/** Periuk besi yang menggelinding. Sesudah dipukul balik ia menyala emas dan menjadi senjata pemain. */
export function periuk(c: C2, t: number, d: number, balik: boolean) {
  glow(c, 0, -46, balik ? 150 : 110, balik ? 'rgba(255,207,90,.75)' : 'rgba(255,110,40,.5)'); c.translate(0, -46); c.rotate(d * t * (balik ? 17 : 10)); const besi = balik ? mat('#ffdf8a', '#a86a1f') : mat('#5d5a6b', '#221f2c');
  cel(c, new Path2D('M-46,-8 C-66,-14 -66,14 -46,10 M46,-8 C66,-14 66,14 46,10'), besi, 5, 0, 0); cel(c, BADAN_PERIUK, besi, 3, -6, -7); cel(c, BIBIR, besi, 2.6, 0, -4); c.strokeStyle = balik ? '#fff6d0' : '#ff8a3a'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(new Path2D('M-32,2 C-12,10 12,10 32,2 M-24,20 C-8,27 8,27 24,20'));
}
/** Uap dan bara yang tertinggal di belakang periuk. */
export const uapPeriuk = (fx: Fx, x: number, y: number, d: number) => fx.burst(1, () => ({ x: x - d * 40 + acak(-12, 12), y: y - acak(10, 70), vx: -d * acak(20, 90), vy: -acak(40, 130), kind: Math.random() < 0.5 ? 'ember' : 'smoke', color: Math.random() < 0.5 ? '#ff9a4a' : '#d8ccd0', size: acak(5, 10), life: acak(0.3, 0.6) }));

/** Gembungan air sebelum ombaknya pecah, digambar di ruang tanda tanah yang dipipihkan. */
export function gembung(c: C2, u: number, dir: number, t: number) {
  c.scale(1, 1 / 0.26); c.globalAlpha = clamp(u * 3, 0, 1); c.scale(dir, lerp(0.15, 0.8, u)); cel(c, new Path2D('M-120,6 C-70,-10 -44,-58 0,-62 C44,-58 70,-10 120,6Z'), mat('#6cc0c8', '#236482'), 2.8, -6, -6); c.fillStyle = '#f4fffd'; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(-40 + i * 20, -52 + Math.abs(i - 2) * 9 + Math.sin(t * 20 + i) * 3, 7, 0, TAU); c.fill(); }
}
/** Lingkaran selebar jangkauan caplokan, dengan riak yang mengisi sampai rahang muncul. */
export function tandaCaplok(c: C2, x: number, y: number, w: number, u: number) {
  c.save(); c.translate(x, y);
  c.beginPath(); c.ellipse(0, 0, w, 22, 0, 0, TAU);
  c.fillStyle = 'rgba(82,19,29,.65)'; c.fill();
  c.strokeStyle = INK; c.lineWidth = 9; c.stroke();
  c.strokeStyle = '#ffe8c9'; c.lineWidth = 6; c.stroke();
  c.strokeStyle = '#ff573e'; c.lineWidth = 3; c.stroke();
  c.beginPath(); c.ellipse(0, 0, w * u, 22 * u, 0, 0, TAU);
  c.fillStyle = '#ff573e'; c.fill();
  for (let i = -1; i <= 1; i++) {
    c.beginPath(); c.arc(i * w * 0.46, -8 - u * (20 + 10 * (i + 1)), 4 + u * 3, 0, TAU);
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
    c.fillStyle = '#fff8ed'; c.fill();
  }
  c.restore();
}

/** Air yang pecah ke atas: mahkota air lalu butirannya jatuh. */
export function byur(fx: Fx, x: number, y: number, s = 1) {
  fx.shake(13 * s); fx.ring(x, y, '#e6fffb', 210 * s, 0.5, 0.26, 14 * s); const lidah = Array.from({ length: 11 }, (_, i) => ({ a: (i - 5) * 0.2 + acak(-0.05, 0.05), h: (230 - Math.abs(i - 5) * 24) * s * acak(0.85, 1.12), w: acak(20, 30) * s }));
  fx.add(0.62, (c, u) => { c.translate(x, y); const k = Math.sin(Math.min(1, u * 1.15) * Math.PI) ** 0.7; c.globalAlpha = 1 - u ** 3; for (const [warna, f, b] of [[INK, 1.05, 4], ['#5fb4c2', 1, 0], ['#e9fffc', 0.62, -5]] as const) { c.fillStyle = warna; for (const l of lidah) { const X = Math.sin(l.a) * l.h * k * 1.1, Y = -Math.cos(l.a) * l.h * k * f, w = l.w + b; c.beginPath(); c.moveTo(Math.sin(l.a) * 30 * s - w, 4); c.quadraticCurveTo(X * 0.4 - w, Y * 0.5, X, Y); c.quadraticCurveTo(X * 0.4 + w, Y * 0.5, Math.sin(l.a) * 30 * s + w, 4); c.fill(); } } });
  fx.burst(Math.round(24 * s), () => ({ x: x + acak(-60, 60) * s, y: y - 14, vx: acak(-420, 420) * s, vy: -acak(220, 860) * s, g: 1700, kind: 'dust', color: Math.random() < 0.5 ? '#ffffff' : '#9fdce2', size: acak(4, 9) * s, life: acak(0.45, 0.8) }));
}
/** Rahang mengatup: dua deret taring bertemu. */
export function gigit(fx: Fx, x: number, y: number) {
  fx.shake(16); fx.s.aber = 0.7; fx.lines(x, y, '#fff3d2', 16, 170, 0.28); fx.add(0.3, (c, u) => { c.translate(x, y); const tutup = easeOut(clamp(u / 0.35, 0, 1)); c.globalAlpha = 1 - u ** 3; for (const s of [-1, 1]) { c.save(); c.scale(1, s); c.translate(0, -78 * (1 - tutup)); c.beginPath(); c.moveTo(-92, -52); for (let i = 0; i < 7; i++) { c.lineTo(-92 + i * 26.3 + 13, -2 - Math.abs(i - 3) * 6); c.lineTo(-92 + (i + 1) * 26.3, -52); } c.closePath(); c.fillStyle = '#fffaf0'; c.strokeStyle = INK; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke(); c.fill(); c.restore(); } });
}
/** Sabetan ekor: busur air rendah ke kedua sisi. */
export function sabetEkor(fx: Fx, x: number, y: number) {
  fx.shake(11); fx.ring(x, y - 6, '#e6fffb', 225, 0.36, 0.2, 18); for (const d of [-1, 1]) fx.add(0.36, (c, u) => { c.translate(x, y - 24); c.scale(d, 1); const k = easeOut(Math.min(1, u * 2.2)); c.globalAlpha = 1 - u ** 2; for (const [w, q, h] of [[1, INK, 46], [0.96, '#6cc6cf', 38], [0.86, '#ffffff', 20]] as const) { c.fillStyle = q; c.beginPath(); c.moveTo(20, 20); c.quadraticCurveTo(130 * k * w, 24, 216 * k * w, -h); c.quadraticCurveTo(140 * k * w, -h * 0.1, 20, -4); c.fill(); } });
  fx.burst(16, () => ({ x: x + acak(-190, 190), y: y - 10, vx: acak(-240, 240), vy: -acak(120, 420), g: 1500, kind: 'dust', color: '#cdf3f3', size: acak(4, 8), life: 0.5 }));
}
/** Periuk pecah di tepi gelanggang. */
export function pecah(fx: Fx, x: number, y: number) {
  fx.shake(9); fx.ring(x, y, '#ffb06a', 120, 0.3, 1, 10); fx.burst(18, () => ({ x: x + acak(-20, 20), y: y + acak(-20, 20), vx: acak(-520, 520), vy: -acak(80, 560), g: 1500, kind: 'shard', color: Math.random() < 0.6 ? '#4a4757' : '#ff9a4a', size: acak(8, 16), life: acak(0.4, 0.7) }));
}
/** Nyawa yang ia telan: benang bara ditarik dari pemain ke mulutnya. */
export function lahap(fx: Fx, x: number, y: number, px: number, py: number) {
  fx.lines(x, y, '#ffb08a', 18, 150, 0.35); fx.burst(20, () => { const a = acak(-26, 26), b = acak(-60, 60), l = acak(0.28, 0.46); return { x: px + a, y: py + b, vx: (x - px - a) / l, vy: (y - py - b) / l, drag: 0, kind: 'ember', color: Math.random() < 0.6 ? '#ff7a5a' : '#ffe0c0', size: acak(6, 10), life: l }; });
}
/** Balutan kain putih saat sang raja diseret ke laut. `u` dari 0 (mulai terbelit) sampai 1 (penuh). Pusatnya di pinggang. */
export function belit(c: C2, u: number, h: number, w: number, t: number) {
  const n = 7; for (let i = 0; i < n; i++) { const k = clamp(u * n - i, 0, 1); if (!k) continue; const y = lerp(h * 0.1, -h * 0.92, i / (n - 1)), b = w * (0.62 + Math.sin((i + 1) / (n + 1) * Math.PI) * 0.42), g = Math.sin(t * 7 + i) * 3; const p = new Path2D(`M${-b},${y + 6 + g} C${-b * 0.4},${y + 26 + g} ${b * 0.5},${y + 20 - g} ${lerp(-b, b, k)},${y - 8 - g} L${lerp(-b, b, k)},${y + 15 - g} C${b * 0.5},${y + 44 - g} ${-b * 0.4},${y + 50 + g} ${-b},${y + 30 + g}Z`); cel(c, p, KAIN, 2.6, -2, -5); }
}
