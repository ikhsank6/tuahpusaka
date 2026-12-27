import { TAU, clamp, easeIn, easeOut, easeOutBack, lerp, rng } from '../core/math.ts';
import { arc, kawung } from './ajian.ts';
import { lajurParang } from './batik.ts';
import { INK } from './ink.ts';
import { VH, VW } from './scenery.ts';
import { glyph } from './teriak.ts';

type C2 = CanvasRenderingContext2D;
const unit = (v: number) => clamp(v, 0, 1), PRADA = '#ffcf5a', MIRING = -0.075;

/** Rupa seruan tiap ajian pamungkas. `sorot`: sepuluh berkas indra, atau petir yang memancar. */
interface Rupa { gelap: string; dasar: string; terang: string; sinar: string; warna: string; inti: string; kata: string[]; aksara: string; sorot: 'indra' | 'petir' }
const RUPA: Record<4 | 11, Rupa> = {
  4: { gelap: '#060a2c', dasar: '#13257c', terang: '#3f7bff', sinar: '#c4ecff', warna: '#6fb4ff', inti: '#ffffff', kata: ['GELAP', 'NGAMPAR'], aksara: 'ꦒꦼꦭꦥ꧀ꦔꦩ꧀ꦥꦂ', sorot: 'petir' },
  11: { gelap: '#170726', dasar: '#4a1c86', terang: '#a24cf0', sinar: '#ffe9a8', warna: '#ffb02e', inti: '#fff6d2', kata: ['DASENDRIA'], aksara: 'ꦢꦱꦺꦤ꧀ꦢꦿꦶꦪ', sorot: 'indra' },
};
export type Pamungkas = keyof typeof RUPA;
/** Pita terbuka penuh pada detik ini; sebelumnya hanya celah berisi sorot mata. */
const BUKA = 0.3, TUTUP = 0.98, TINGGI = 206, KEPALA = { x: -340, y: 22 };

/** Petir memancar dari titik asal; bentuknya berganti belasan kali sedetik. */
function petir(c: C2, benih: number, n: number, jauh: number) {
  const r = rng(benih * 7919 + 13);
  for (let i = 0; i < n; i++) {
    const a = (i + r() * 0.7) * TAU / n, p = new Path2D(); let d = 120;
    p.moveTo(Math.cos(a) * d, Math.sin(a) * d);
    while (d < jauh) { d += 50 + r() * 60; const b = a + (r() - 0.5) * 0.3; p.lineTo(Math.cos(b) * d, Math.sin(b) * d); }
    arc(c, p, 2.4 + r() * 2.6, '#6e9bff');
  }
}

/** Cahaya di belakang kepala: berkas berputar, lalu praba berlingkar kawung. */
function cahaya(c: C2, q: Rupa, t: number, k: number) {
  const g = c.createRadialGradient(0, 0, 40, 0, 0, 560); g.addColorStop(0, q.sinar); g.addColorStop(0.2, q.terang); g.addColorStop(0.62, q.dasar); g.addColorStop(1, q.gelap);
  c.fillStyle = g; c.fillRect(-900, -500, 2400, 1000);
  c.save(); c.rotate(t * 0.32);
  for (let i = 0; i < 10; i++) {
    const s = c.createLinearGradient(0, 0, 900, 0); s.addColorStop(0, q.sinar); s.addColorStop(0.5, `${q.terang}88`); s.addColorStop(1, `${q.terang}00`);
    c.save(); c.rotate(i * TAU / 10); c.globalAlpha *= q.sorot === 'indra' ? 0.8 : 0.34; c.fillStyle = s; c.beginPath(); c.moveTo(0, 0); c.lineTo(900 * k, -118 * k); c.lineTo(900 * k, 118 * k); c.fill(); c.restore();
  }
  c.restore();
  if (q.sorot === 'petir') petir(c, Math.floor(t * 13), 9, 760);
  c.save(); c.scale(k, k); c.rotate(-t * 0.5); c.lineWidth = 44; c.strokeStyle = INK; c.beginPath(); c.arc(0, 0, 254, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = PRADA;
  for (const r of [232, 276]) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); }
  for (let i = 0; i < 24; i++) { c.save(); c.rotate(i * TAU / 24); c.translate(254, 0); kawung(c, 16, i % 2 ? PRADA : q.sinar); c.restore(); }
  c.restore();
}

/** Satu petak batik kawung: empat daun lonjong bertemu di tengah, masing-masing berisi dua cecek. */
const daun = new Path2D('M4,-4 C6,-19 19,-27 25,-25 C27,-19 19,-6 4,-4Z'), cecek = new Path2D('M12.4,-10.4 a2,2 0 1,0 .1,0Z M18.4,-16.4 a2,2 0 1,0 .1,0Z');
/** Bayangan di belakang nama: tinta memudar ke kiri, berlatar batik kawung. */
function kain(c: C2, q: Rupa, h: number) {
  const g = c.createLinearGradient(-190, 0, 160, 0); g.addColorStop(0, `${q.gelap}00`); g.addColorStop(1, `${q.gelap}f2`); c.fillStyle = g; c.fillRect(-190, -h, 1200, h * 2);
  const a = c.globalAlpha;
  for (let i = 0; i < 16; i++) for (let j = -4; j <= 4; j++) {
    c.save(); c.globalAlpha = a * 0.62 * unit((i + 0.5) / 9); c.translate(-80 + i * 54, j * 54);
    for (let d = 0; d < 4; d++) { c.fillStyle = q.dasar; c.fill(daun); c.fillStyle = q.gelap; c.fill(cecek); c.rotate(TAU / 4); } c.restore();
  }
}

/** Tepi pita: lajur batik parang prada di atas sogan, bergeser pelan seperti kain ditarik. */
function tepi(c: C2, h: number, t: number) {
  for (const d of [-1, 1]) {
    c.save(); c.translate(0, d * (h - 8)); c.beginPath(); c.rect(-900, -19, 1800, 38); c.clip(); lajurParang(c, -900, 900, t * 80 * d, '#4a1f16', PRADA, '#8a4a1c');
    c.restore(); for (const y of [-22, 19]) { c.fillStyle = INK; c.fillRect(-900, d * (h - 8) + y - 2, 1800, 7); c.fillStyle = '#ffe9a8'; c.fillRect(-900, d * (h - 8) + y, 1800, 3); }
  }
}

function nama(c: C2, q: Rupa, t: number) {
  const dua = q.kata.length > 1, z = dua ? 100 : 108; let ke = 0; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  q.kata.forEach((s, b) => {
    c.font = `${z}px "Reggae One"`; const ls = [...s], ws = ls.map((l) => c.measureText(l).width + 2), all = ws.reduce((a, w) => a + w, 0); let x = 262 - all / 2 + (dua ? (b ? 14 : -56) : 0); const y = dua ? b * 104 - 32 : 22;
    ls.forEach((l, i) => {
      const u = unit((t - BUKA - 0.06 - ke++ * 0.022) / 0.13); if (u > 0) { c.save(); c.translate(x + ws[i]! / 2, y); c.transform(1, 0, -0.16, 1, 0, 0); const k = lerp(2.6, 1, easeOutBack(u)); c.scale(k, k); c.globalAlpha *= unit(u * 2); glyph(c, l, z, q.warna, q.inti, 0); c.restore(); } x += ws[i]!;
    });
  });
  const ka = unit((t - BUKA - 0.32) * 8); if (ka <= 0) return; c.save(); c.globalAlpha *= ka; c.font = '600 46px "Noto Sans Javanese"'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 12; const y = dua ? 142 : 108; c.strokeText(q.aksara, 262, y); c.fillStyle = '#fff'; c.fillText(q.aksara, 262, y); c.restore();
}

/** Seruan ajian pamungkas: sorot mata di celah sempit, lalu pita terhentak terbuka bersama wajah dan namanya. */
export function seruan(c: C2, id: Pamungkas, t: number, view: number, kilat: boolean, potret: (c: C2, seru: boolean) => void) {
  const q = RUPA[id], out = easeIn(unit((t - TUTUP) * 6.5)), buka = easeOutBack(unit((t - BUKA) * 7)), celah = t < BUKA;
  c.save(); c.fillStyle = `rgba(8,5,20,${0.86 * unit(t * 12) * (1 - out)})`; c.fillRect(0, 0, VW, VH); c.translate(VW / 2, VH / 2); c.scale(view, view); c.rotate(MIRING);
  if (celah) {
    const h = 74 * easeOut(unit(t * 11)); c.save(); c.beginPath(); c.rect(-900, -h, 1800, h * 2); c.clip();
    const g = c.createLinearGradient(-640, 0, 640, 0); g.addColorStop(0, q.gelap); g.addColorStop(0.5, q.terang); g.addColorStop(1, q.gelap); c.fillStyle = g; c.fillRect(-900, -h, 1800, h * 2);
    c.save(); c.translate(-90 + t * 90, -70); c.scale(8.6, 8.6); potret(c, false); c.restore();
    const s = lerp(-900, 900, unit((t - 0.08) / 0.2)); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(s, -h); c.lineTo(s + 90, -h); c.lineTo(s + 30, h); c.lineTo(s - 60, h); c.fill(); c.restore();
    c.fillStyle = PRADA; c.fillRect(-900, -h - 5, 1800, 5); c.fillRect(-900, h, 1800, 5); c.restore(); return;
  }
  const h = TINGGI * lerp(0.38, 1, buka) * (1 - out); if (h < 3) { c.restore(); return; }
  c.save(); c.beginPath(); c.rect(-900, -h, 1800, h * 2); c.clip(); c.save(); c.translate(KEPALA.x, KEPALA.y - 24); cahaya(c, q, t, 0.6 + 0.4 * buka); c.restore(); kain(c, q, h);
  c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 16; i++) { const x = 1000 - ((t * (1900 + (i * 331) % 1300) + i * 210) % 2200), y = -178 + (i * 97) % 356; c.fillRect(x, y, 200 + (i * 53) % 260, 1.5 + (i % 3)); } c.restore();
  tepi(c, h, t);
  // kepala menembus tepi atas pita, dadanya tetap terpotong tepi bawah
  c.save(); c.beginPath(); c.rect(-900, -h - 260, 1800, h * 2 + 230); c.clip(); c.globalAlpha = 1 - out; c.translate(KEPALA.x - (1 - unit(buka)) * 240 + (t - BUKA) * 26, KEPALA.y); c.scale(3.35, 3.35); potret(c, true); c.restore();
  c.save(); c.globalAlpha = 1 - out; nama(c, q, t); c.restore();
  if (kilat) { const f = unit(1 - (t - BUKA) * 11); if (f > 0) { c.fillStyle = `rgba(255,255,255,${0.7 * f})`; c.fillRect(-900, -h, 1800, h * 2); } }
  c.restore();
}
