/**
 * Pembuat ikon gim (favicon, layar utama ponsel, manifest) dari bahan logo yang sama: huruf T dan keris mendatar.
 * Dipakai dari konsol halaman gim: `(await import('/tools/ikon.js')).ikon(192)` mengembalikan kanvas.
 * `polos` untuk ukuran kecil: tanpa kawung dan hiasan huruf. `aman` untuk maskable: isi masuk ke lingkaran aman.
 */
import { huruf, keris } from '/src/ui/logo.ts';
const KELOPAK = new Path2D('M0,-3 Q-15,-20 0,-40 Q15,-20 0,-3Z');
export async function ikon(n, { polos = n <= 64, aman = false, penuh = aman || n === 180 } = {}) {
  await document.fonts.load('400 200px "Reggae One"', 'TUAH');
  const cv = document.createElement('canvas'); cv.width = cv.height = n; const c = cv.getContext('2d'), z = n / 512; c.scale(z, z);
  c.beginPath(); if (penuh) c.rect(0, 0, 512, 512); else c.roundRect(0, 0, 512, 512, polos ? 96 : 104); c.clip();
  const g = c.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#b3392c'); g.addColorStop(1, '#6d1b17'); c.fillStyle = g; c.fillRect(0, 0, 512, 512);
  if (!polos) { c.fillStyle = 'rgba(255,207,90,.13)'; for (let j = -1; j < 6; j++) for (let i = -1; i < 6; i++) { c.save(); c.translate(56 + i * 100, 56 + j * 100); c.rotate(Math.PI / 4); for (let k = 0; k < 4; k++) { c.rotate(Math.PI / 2); c.fill(KELOPAK); } c.restore(); } }
  const k = aman ? 0.72 : 1; c.translate(256, 256); c.scale(k, k); c.rotate(-0.055); c.translate(-256, -256);
  c.save(); c.translate(112, 402); c.scale(0.47, polos ? 0.8 : 0.62); keris(c); c.restore();
  c.save(); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.translate(270, 352); c.transform(1, 0, -0.12, 1, 0, 0); huruf(c, 'T', polos ? 396 : 372); c.restore();
  return cv;
}
