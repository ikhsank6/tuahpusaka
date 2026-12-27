import { clamp, easeOut } from '../core/math.ts';
import { INK } from '../gfx/ink.ts';

type C2 = CanvasRenderingContext2D;
export const LOGO_W = 1080, LOGO_H = 484;
const u = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1), SOGA = '#8e2a22', PRADA = '#ffcf5a';
const KELOPAK = new Path2D('M0,-2 Q-9,-11 0,-22 Q9,-11 0,-2Z');

// ───────────── keris mendatar: titik nol di pangkal bilah, ujungnya ke kanan
const PANJANG = 872, tengah = (v: number) => Math.sin(v * Math.PI * 9) * 11 * Math.min(1, v * 6) * (1 - v * 0.5), tebal = (v: number) => (v < 0.06 ? 50 - v * 230 : 36 * (1 - ((v - 0.06) / 0.94) ** 2.2));
function tepiBilah(p: Path2D, k: number, balik = false) { for (let i = 0; i <= 120; i++) { const v = (balik ? 120 - i : i) / 120; p.lineTo(v * PANJANG, tengah(v) + k * tebal(v)); } }
const BILAH = new Path2D(), GELAP = new Path2D(), RUSUK = new Path2D(), PAMOR = new Path2D();
tepiBilah(BILAH, -1); tepiBilah(BILAH, 1, true); BILAH.closePath(); tepiBilah(GELAP, 0); tepiBilah(GELAP, 1, true); GELAP.closePath(); tepiBilah(RUSUK, 0);
for (const k of [-0.6, 0.55]) { const q = new Path2D(); for (let i = 5; i <= 104; i++) { const v = i / 120; q[i === 5 ? 'moveTo' : 'lineTo'](v * PANJANG, tengah(v) + k * tebal(v) + Math.sin(v * 80) * 2); } PAMOR.addPath(q); }
const GANJA = new Path2D('M-20,-74 C-6,-84 10,-76 12,-58 C14,-40 8,-22 10,0 C12,30 16,48 28,72 C6,72 -14,60 -20,36 C-24,18 -22,-52 -20,-74Z');
const HULU = new Path2D('M-34,-17 C-58,-27 -84,-24 -104,-6 C-122,10 -138,40 -134,62 C-130,80 -108,82 -98,68 C-90,56 -92,46 -80,36 C-66,26 -50,24 -34,17Z');

export function keris(c: C2) {
  c.lineJoin = c.lineCap = 'round'; c.strokeStyle = c.fillStyle = INK; c.lineWidth = 24; for (const d of [12, 6, 0]) { c.save(); c.translate(d * 0.6, d); for (const q of [BILAH, GANJA, HULU]) { c.stroke(q); c.fill(q); } c.restore(); }
  const g = c.createLinearGradient(0, 0, PANJANG, 0); g.addColorStop(0, '#cdd6ee'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.fill(BILAH); const d = c.createLinearGradient(0, 0, PANJANG, 0); d.addColorStop(0, '#46507c'); d.addColorStop(1, '#a4aed2'); c.fillStyle = d; c.fill(GELAP);
  c.strokeStyle = 'rgba(40,46,88,.36)'; c.lineWidth = 2.6; c.stroke(PAMOR); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(RUSUK); c.lineWidth = 2; c.stroke(BILAH);
  const h = c.createLinearGradient(0, -24, 0, 80); h.addColorStop(0, '#c9773a'); h.addColorStop(0.5, '#96491f'); h.addColorStop(1, '#5a2512'); c.fillStyle = h; c.fill(HULU); c.strokeStyle = '#f0b478'; c.lineWidth = 5; c.beginPath(); c.moveTo(-46, -12); c.bezierCurveTo(-80, -20, -104, 2, -120, 36); c.stroke();
  const e = c.createLinearGradient(0, -78, 0, 72); e.addColorStop(0, '#fffbe6'); e.addColorStop(0.45, '#ffc23c'); e.addColorStop(1, '#d8641e'); c.fillStyle = e; c.fill(GANJA); c.strokeStyle = '#fff3c0'; c.lineWidth = 2.4; c.stroke(GANJA);
  c.fillStyle = INK; c.beginPath(); c.roundRect(-46, -25, 28, 50, 9); c.fill(); c.fillStyle = '#ffc94a'; c.beginPath(); c.roundRect(-42, -21, 20, 42, 6); c.fill(); for (const y of [-11, 0, 11]) { c.fillStyle = '#c4202a'; c.beginPath(); c.arc(-32, y, 4.4, 0, 7); c.fill(); }
}

// ───────────── huruf: keempatnya satu gaya dengan nama jurus dan nama penjaga, hanya lebih tebal
const TEBAL = 20;
export function huruf(c: C2, h: string, z: number) {
  c.font = `400 ${z}px "Reggae One"`; c.lineJoin = 'round'; const gambar = (q: C2, w: number, warna: string | CanvasGradient) => { q.strokeStyle = q.fillStyle = warna; q.lineWidth = w; q.strokeText(h, 0, 0); q.fillText(h, 0, 0); };
  for (const d of [18, 9, 0]) { c.save(); c.translate(d * 0.6, d); gambar(c, TEBAL + 38, INK); c.restore(); } gambar(c, TEBAL + 15, '#fff1c6'); gambar(c, TEBAL + 5, '#7a1f18');
  const o = document.createElement('canvas'); o.width = c.canvas.width; o.height = c.canvas.height; const q = o.getContext('2d')!; q.setTransform(c.getTransform()); q.font = c.font; q.textAlign = c.textAlign; q.lineJoin = 'round'; const A = -z * 0.8, g = q.createLinearGradient(0, A, 0, 10); g.addColorStop(0, '#ffffff'); g.addColorStop(0.36, '#fff3cc'); g.addColorStop(0.56, '#ffcb4a'); g.addColorStop(0.8, '#f58a24'); g.addColorStop(1, '#d9481c'); gambar(q, TEBAL - 4, g);
  q.globalCompositeOperation = 'source-atop'; for (let j = 0; j < 3; j++) for (let i = -5; i < 6; i++) { q.save(); q.translate(i * 38 + (j % 2) * 19, -8 - j * 34); q.fillStyle = `rgba(255,232,150,${0.5 - j * 0.15})`; for (let k = 0; k < 4; k++) { q.rotate(Math.PI / 2); q.save(); q.rotate(Math.PI / 4); q.scale(0.88, 0.88); q.fill(KELOPAK); q.restore(); } q.restore(); }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, 0, 0); c.restore();
}
/** Logo gim. `p` 0 sampai 1 menjalankan kedatangannya: huruf menghentak satu per satu, keris melesat, cap aksara ditempel. */
export function lukisLogo(cv: HTMLCanvasElement, p = 1) {
  const c = cv.getContext('2d')!, z = cv.width / LOGO_W; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if (p <= 0) return; c.scale(z, z); c.textBaseline = 'alphabetic';
  const datang = easeOut(u(p, 0.3, 0.56));
  c.save(); c.translate(540, 240); c.rotate(-0.055); c.translate(-540, -240);
  c.save(); c.translate(168 - (1 - datang) * 1300, 360); keris(c); c.restore();
  c.textAlign = 'center'; const ls = [...'TUAH'], zs = ls.map((_, i) => (i ? 274 : 316)), ws = ls.map((h, i) => { c.font = `400 ${zs[i]}px "Reggae One"`; return c.measureText(h).width + TEBAL + 6; }), all = ws.reduce((a, w) => a + w, 0); let x = 584 - all / 2;
  ls.forEach((h, i) => { const k = u(p, 0.06 + i * 0.09, 0.22 + i * 0.09), X = x + ws[i]! / 2; x += ws[i]!; if (k <= 0) return; const s = 1 + (1 - easeOut(k)) * 1.1; c.save(); c.globalAlpha = Math.min(1, k * 2.2); c.translate(X, 316); c.scale(s, s); c.transform(1, 0, -0.12, 1, 0, 0); huruf(c, h, zs[i]!); c.restore(); });
  const s = u(p, 0.72, 0.92); if (s > 0) { c.save(); c.globalAlpha *= s; c.font = '400 60px "Reggae One"'; c.textAlign = 'left'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 18; c.strokeText('Pusaka Nusantara', 300, 462); c.fillStyle = '#fff1c6'; c.fillText('Pusaka Nusantara', 300, 462); c.restore(); }
  const t = u(p, 0.82, 0.96); if (t > 0) { // cap aksara di ujung anak judul
    c.save(); const e = 1 + (1 - easeOut(t)) * 0.9; c.globalAlpha *= Math.min(1, t * 2.2); c.translate(978, 441); c.rotate(-0.05); c.scale(e, e); c.fillStyle = INK; c.beginPath(); c.roundRect(-55, -38, 110, 76, 9); c.fill(); c.fillStyle = SOGA; c.beginPath(); c.roundRect(-49, -32, 98, 64, 6); c.fill(); c.strokeStyle = PRADA; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-43, -26, 86, 52, 4); c.stroke(); c.fillStyle = '#fff6dc'; c.textAlign = 'center'; c.font = '600 29px "Noto Sans Javanese"'; c.fillText('ꦠꦸꦮꦃ', 0, 5); c.restore();
  }
  c.restore();
}
