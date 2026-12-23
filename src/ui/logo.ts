import { clamp, easeOut } from '../core/math.ts';
import { INK, setOverride } from '../gfx/ink.ts';
import { drawPusaka, setPendar } from '../gfx/keris.ts';

type C2 = CanvasRenderingContext2D;
export const LOGO_W = 1080, LOGO_H = 484;
const u = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);
/** Batang huruf T. Palangnya adalah bilah keris, jadi hanya batang ini yang digambar sebagai huruf. */
const BATANG = new Path2D('M216,120 L298,112 C288,190 290,276 312,340 C316,352 308,358 296,358 L222,362 C208,362 202,354 207,342 C228,280 228,196 216,120Z');
const KELOPAK = new Path2D('M0,-2 Q-9,-11 0,-22 Q9,-11 0,-2Z');

/** Satu huruf: tepi tinta, sisi yang menjorok ke bawah, lalu muka emas terbelah dua nada seperti logo gim laga. */
function huruf(c: C2, bentuk: string | Path2D, x: number, y: number) {
  const isi = (q: C2) => (typeof bentuk === 'string' ? q.fillText(bentuk, x, y) : q.fill(bentuk)), tepi = (q: C2) => (typeof bentuk === 'string' ? q.strokeText(bentuk, x, y) : q.stroke(bentuk));
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 30; for (const d of [18, 9, 0]) { c.save(); c.translate(0, d); tepi(c); c.restore(); } c.strokeStyle = '#7a2018'; c.lineWidth = 9; c.fillStyle = '#7a2018'; for (let d = 14; d > 0; d -= 2) { c.save(); c.translate(0, d); isi(c); c.restore(); }
  const s = c.getTransform(), o = document.createElement('canvas'); o.width = c.canvas.width; o.height = c.canvas.height; const q = o.getContext('2d')!; q.setTransform(s); q.font = c.font; const g = q.createLinearGradient(0, 118, 0, 362); g.addColorStop(0, '#fffbe2'); g.addColorStop(0.2, '#ffe48a'); g.addColorStop(0.5, '#ffc03e'); g.addColorStop(0.505, '#e8842a'); g.addColorStop(1, '#b8431f'); q.fillStyle = g; isi(q);
  q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(255,214,120,.34)'; for (let j = 0; j < 4; j++) for (let i = 0; i < 26; i++) { q.save(); q.translate(200 + i * 40 + (j % 2) * 20, 262 + j * 34); for (let k = 0; k < 4; k++) { q.rotate(Math.PI / 2); q.save(); q.rotate(Math.PI / 4); q.scale(0.9, 0.9); q.fill(KELOPAK); q.restore(); } q.restore(); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, 0, 0); c.restore(); c.strokeStyle = '#fff3c0'; c.lineWidth = 2.6; tepi(c);
}
/** Sapuan kuas merah di belakang huruf, dengan serat kering di ujungnya. */
function sapuan(c: C2, k: number) {
  c.save(); c.beginPath(); c.rect(0, -14, LOGO_W * k, LOGO_H); c.clip(); c.fillStyle = '#a62a1e'; c.fill(new Path2D('M60,322 C190,250 420,196 660,170 C840,152 960,128 1056,72 C1032,160 970,232 860,282 C680,356 400,384 150,376 C200,364 232,356 250,348 C170,352 110,346 60,322Z'));
  c.strokeStyle = '#a62a1e'; c.lineCap = 'round'; for (let i = 0; i < 9; i++) { c.lineWidth = 7 - i * 0.6; c.beginPath(); c.moveTo(24 + i * 9, 300 + i * 11); c.quadraticCurveTo(360, 250 + i * 14, 700 + (i * 53) % 190, 262 - i * 6 + (i % 3) * 22); c.stroke(); } c.restore();
}

/** Logo gim. `p` 0 sampai 1 menjalankan kedatangannya: keris menghunjam, huruf menyusul, cap aksara ditempel. */
export function lukisLogo(cv: HTMLCanvasElement, p = 1) {
  const c = cv.getContext('2d')!, z = cv.width / LOGO_W; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if (p <= 0) return; c.scale(z, z); c.translate(0, 14); c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const datang = easeOut(u(p, 0, 0.3)); sapuan(c, easeOut(u(p, 0.12, 0.5)));
  const masuk = (a: number, cx: number, cy: number, f: () => void) => { const k = u(p, a, a + 0.16); if (k <= 0) return; const e = easeOut(k), s = 1 + (1 - e) * 0.9; c.save(); c.globalAlpha = Math.min(1, k * 2.2); c.translate(cx, cy); c.scale(s, s); c.translate(-cx, -cy); f(); c.restore(); };
  masuk(0.26, 338, 240, () => { c.translate(76, 0); huruf(c, BATANG, 0, 0); });
  c.save(); c.translate(162 - (1 - datang) * 1200, 134); c.rotate(-0.05); c.scale(6.6, 6.6); setPendar(false); setOverride(INK); for (const [x, y] of [[0, 2.6], [0, -0.8], [1.2, 0.8], [-0.9, 0.8]] as const) { c.save(); c.translate(x, y); drawPusaka(c, 'kober', 0); c.restore(); } setOverride(null); drawPusaka(c, 'kober', 0); setPendar(true); c.restore();
  c.font = '400 318px "Reggae One"'; let x = 400; for (const [i, h] of [...'uah'].entries()) { const w = c.measureText(h).width, x0 = x; masuk(0.38 + i * 0.09, x0 + w / 2, 250, () => huruf(c, h, x0, 358)); x += w - 4; }
  masuk(0.8, 1008, 330, () => { c.save(); c.translate(1014, 338); c.rotate(-0.07); c.fillStyle = INK; c.beginPath(); c.roundRect(-50, -46, 100, 92, 9); c.fill(); c.fillStyle = '#8e2a22'; c.beginPath(); c.roundRect(-44, -40, 88, 80, 6); c.fill(); c.strokeStyle = '#f3dfb4'; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-38, -34, 76, 68, 4); c.stroke(); c.fillStyle = '#fff6dc'; c.textAlign = 'center'; c.font = '600 25px "Noto Sans Javanese"'; c.fillText('ꦠꦸꦮꦃ', 0, 4); c.restore(); });
  const s = u(p, 0.78, 0.96); if (s > 0) { c.save(); c.globalAlpha *= s; c.font = '400 58px "Reggae One"'; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 16; c.strokeText('Pusaka Nusantara', 610, 444); c.fillStyle = '#fff1c6'; c.fillText('Pusaka Nusantara', 610, 444); c.restore(); }
}
