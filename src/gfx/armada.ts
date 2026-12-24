/** Perlengkapan pendaratan Yuan di muara: jung, kemah, pancang, dan anak panah yang tertinggal. */
import { TAU, mix, pick, range, type Rng } from '../core/math.ts';
import { INK, cel, mat, smoothPath } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const P = (d: string) => new Path2D(d);

/** Jung bertiang tiga dengan layar berbilah. `jauh` melarutkannya ke warna cakrawala; `y` garis airnya. */
export function jung(c: C2, x: number, y: number, k: number, arah: number, haze: string, jauh: number) {
  const w = (hex: string) => mix(hex, haze, jauh);
  c.save(); c.translate(x, y); c.scale(arah * k, k); c.lineJoin = 'round'; c.lineCap = 'round';
  for (const [mx, tinggi, lebar] of [[-78, 186, 82], [8, 236, 104], [92, 150, 66]] as const) {
    c.strokeStyle = w('#2a1a20'); c.lineWidth = 6; c.beginPath(); c.moveTo(mx, -34); c.lineTo(mx, -tinggi - 46); c.stroke();
    const atas = -tinggi - 30, bawah = -66, layar = P(`M${mx - lebar * 0.36},${atas + 10} Q${mx + lebar * 0.2},${atas - 12} ${mx + lebar * 0.56},${atas + 14} Q${mx + lebar * 0.74},${(atas + bawah) / 2} ${mx + lebar * 0.6},${bawah} L${mx - lebar * 0.42},${bawah - 6} Q${mx - lebar * 0.3},${(atas + bawah) / 2} ${mx - lebar * 0.36},${atas + 10}Z`);
    c.fillStyle = w('#a8503c'); c.fill(layar); c.save(); c.clip(layar); c.fillStyle = w('#7c3432'); c.fillRect(mx - lebar, atas - 20, lebar * 0.86, bawah - atas + 40); c.strokeStyle = w('#3c1c22'); c.lineWidth = 3;
    for (let ly = atas + 26; ly < bawah; ly += 24) { c.beginPath(); c.moveTo(mx - lebar, ly - 3); c.quadraticCurveTo(mx + lebar * 0.2, ly - 11, mx + lebar, ly); c.stroke(); } c.restore();
    c.strokeStyle = w('#3c1c22'); c.lineWidth = 3; c.stroke(layar);
    c.fillStyle = w('#e8b04a'); c.beginPath(); c.moveTo(mx, -tinggi - 46); c.lineTo(mx + 34, -tinggi - 38); c.lineTo(mx, -tinggi - 28); c.fill();
  }
  const lambung = P('M-156,-86 L-124,-78 L-108,-42 L104,-42 L142,-64 L170,-70 C160,-30 132,0 96,8 L-96,8 C-130,0 -150,-38 -156,-86Z');
  c.fillStyle = w('#5a3428'); c.fill(lambung); c.strokeStyle = w('#24121a'); c.lineWidth = 4; c.stroke(lambung);
  c.strokeStyle = w('#a8703c'); c.lineWidth = 3; c.stroke(P('M-140,-50 C-100,-30 100,-26 154,-52 M-126,-22 C-80,-6 90,-4 130,-22'));
  c.fillStyle = w('#2a1418'); for (let i = -4; i <= 4; i++) { c.beginPath(); c.arc(i * 22, -32, 4, 0, TAU); c.fill(); }
  c.restore();
}

/** Kemah bulat berlapis kain felt dengan puncak runcing dan panji. */
export function tenda(c: C2, x: number, y: number, w: number, h: number, kain = mat('#e2d4b4', '#8c7a68'), hias = '#8c2a22') {
  c.save(); c.translate(x, y);
  const h1 = h * 0.52, badan = P(`M${-w / 2},6 L${-w * 0.44},${-h1} L${w * 0.44},${-h1} L${w / 2},6Z`);
  cel(c, badan, kain, 2.6, -10, -6);
  cel(c, P(`M${-w * 0.56},${-h1 + 6} C${-w * 0.3},${-h1 - h * 0.16} ${-w * 0.1},${-h * 0.82} 0,${-h} C${w * 0.1},${-h * 0.82} ${w * 0.3},${-h1 - h * 0.16} ${w * 0.56},${-h1 + 6} C${w * 0.2},${-h1 - 8} ${-w * 0.2},${-h1 - 8} ${-w * 0.56},${-h1 + 6}Z`), kain, 2.6, -10, -8);
  c.strokeStyle = hias; c.lineWidth = Math.max(3, h * 0.035); c.stroke(P(`M${-w * 0.45},${-h1 + 14} L${w * 0.45},${-h1 + 14} M${-w * 0.48},${-h1 * 0.3} L${w * 0.48},${-h1 * 0.3}`));
  cel(c, P(`M${-w * 0.12},6 L${-w * 0.1},${-h1 * 0.78} Q0,${-h1 * 0.98} ${w * 0.1},${-h1 * 0.78} L${w * 0.12},6Z`), mat('#3a2430', '#1a0e18'), 2.4, -4, -3);
  c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -h); c.lineTo(0, -h - h * 0.2); c.stroke();
  cel(c, P(`M0,${-h - h * 0.2} L${h * 0.17},${-h - h * 0.14} L0,${-h - h * 0.07}Z`), mat('#c8352f', '#70121c'), 1.8, 0, -2);
  c.restore();
}

/** Deretan pancang bambu runcing yang miring tidak seragam. */
export function pancang(c: C2, r: Rng, x: number, y: number, n: number, tinggi = 80) {
  const kayu = mat('#a8844c', '#56381f');
  for (let i = 0; i < n; i++) {
    const px = x + (i - (n - 1) / 2) * 24 + range(r, -4, 4), h = tinggi * range(r, 0.72, 1.18), miring = range(r, -9, 9);
    cel(c, smoothPath([{ x: px - 6, y: y + 6 }, { x: px + miring - 5, y: y - h }, { x: px + miring + 2, y: y - h - 20 }, { x: px + miring + 6, y: y - h + 3 }, { x: px + 6, y: y + 6 }], true, 0.12), kayu, 2, -3, -1);
  }
  c.strokeStyle = '#3a2420'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - n * 13, y - tinggi * 0.42); c.lineTo(x + n * 13, y - tinggi * 0.36); c.stroke();
}

/** Anak panah yang menancap di tanah, sisa hujan panah sebelumnya. */
export function panahTancap(c: C2, r: Rng, n = 5) {
  c.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const x = range(r, -62, 62), a = range(r, -0.45, 0.45), l = range(r, 42, 66), ux = Math.sin(a) * l, uy = -Math.cos(a) * l;
    c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 4); c.lineTo(x + ux, uy); c.stroke();
    c.strokeStyle = '#a87a4a'; c.lineWidth = 2.4; c.stroke();
    c.fillStyle = pick(r, ['#f4f0e6', '#d8c8a8', '#c8605a']); c.strokeStyle = INK; c.lineWidth = 1.6;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + ux, uy); c.lineTo(x + ux * 0.72 + s * 8, uy * 0.72); c.lineTo(x + ux * 0.66, uy * 0.66); c.closePath(); c.fill(); c.stroke(); }
  }
}
