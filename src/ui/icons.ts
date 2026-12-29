import { drawMahkota } from '../gfx/mahkota.ts';
import type { AjianId } from '../game/data.ts';
import { PUSAKA } from '../game/data.ts';
import { Actor, type HeroId } from '../gfx/characters.ts';
import { bertangkai, drawKujang, drawPerisai, drawPusaka, setPendar, type PusakaId } from '../gfx/keris.ts';
import { siluetMliwis, siluetTapak } from '../gfx/ajianSakti.ts';
import { FIRE, flame } from '../gfx/fx.ts';
import { INK, setOverride } from '../gfx/ink.ts';

type C2 = CanvasRenderingContext2D;
/** Gambar dengan garis tepi tinta, supaya tetap terbaca di atas latar apa pun tanpa alas pekat. */
function bertepi(cv: HTMLCanvasElement, tebal: number, gambar: (c: C2) => void) {
  const w = cv.width, h = cv.height, a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = b.width = w; a.height = b.height = h; gambar(a.getContext('2d')!);
  const q = b.getContext('2d')!; q.drawImage(a, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = INK; q.fillRect(0, 0, w, h);
  const c = cv.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); for (let i = 0; i < 16; i++) { const r = i * Math.PI / 8; c.drawImage(b, Math.cos(r) * tebal, Math.sin(r) * tebal); } c.drawImage(a, 0, 0);
}

/** Lukis satu pusaka di kanvas kecil, dipas ke lebar kanvas. */
export function pusakaIcon(cv: HTMLCanvasElement, id: PusakaId, t = 0, siluet: string | null = null) {
  const o = document.createElement('canvas'), c = cv.getContext('2d')!; o.width = cv.width; o.height = cv.height; setOverride(siluet); setPendar(false); lukisPusaka(o, id, t); setPendar(true); setOverride(null);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if (!siluet && id !== 'lurus') { c.shadowColor = PUSAKA[id].color; c.shadowBlur = cv.height * 0.13; c.drawImage(o, 0, 0); } c.drawImage(o, 0, 0); c.shadowBlur = 0; c.shadowColor = 'transparent'; if (!siluet) c.drawImage(o, 0, 0);
}
function lukisPusaka(cv: HTMLCanvasElement, id: PusakaId, t: number) {
  const c = cv.getContext('2d')!, w = cv.width, h = cv.height; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
  if (id === 'mahkota') { const k = Math.min(w / 170, h / 158); c.translate(w / 2, h / 2); c.scale(k, k); drawMahkota(c); return; }
  const span = bertangkai(id) ? 330 : id === 'kujang' ? 150 : id === 'cakra' ? 68 : 158, s = Math.min(w / (span + 30), h / (id === 'kujang' ? 116 : id === 'pecut' ? 92 : id === 'cakra' ? 76 : id === 'rencong' ? 66 : 52)); c.translate(w / 2, h / 2); c.scale(s, s); c.rotate(bertangkai(id) ? -0.06 : -0.12);
  if (bertangkai(id)) c.translate(-44, 0); else if (id === 'kujang') c.translate(-50, -18); else c.translate(id === 'gada' ? -36 : id === 'cakra' ? -26 : -54, id === 'rencong' ? -7 : 0);
  if (id === 'palapa') { c.save(); c.translate(6, 0); c.scale(0.72, 0.72); drawPerisai(c); c.restore(); } // perisainya ikut, di tengah landean
  if (id !== 'kujang') { drawPusaka(c, id, t, 0.4); return; } drawKujang(c, false, t, 0.4); c.translate(4, 38); drawKujang(c, true, t, 0.4); // sepasang: hitam di atas, putih di bawah
}
/** Lambang ajian, bentuknya mengikuti arti namanya: api yang menjalar, telapak, jengkal pelindung, petir, gunung terbelah, sosok yang mengabur, belibis, ledakan, sukma di samping raga, tapak maung, mata dengan sepuluh berkas, tiga kilat berjajar. */
export function ajianIcon(cv: HTMLCanvasElement, id: AjianId, ink = '#fff6dc', tepi = 0) { if (tepi) bertepi(cv, tepi, (c) => { c.scale(cv.width / 116, cv.width / 116); c.translate(8, 8); lambang(c, id, ink); }); else { const c = cv.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.scale(cv.width / 100, cv.width / 100); lambang(c, id, ink); } }
function lambang(c: C2, id: AjianId, ink: string) {
  c.lineJoin = c.lineCap = 'round'; c.fillStyle = c.strokeStyle = ink;
  if (id === 1) for (const [x, h, s] of [[26, 38, 1], [74, 42, 2], [50, 64, 3]] as const) { c.save(); c.translate(x, 86); flame(c, h, 0.3, s, FIRE); c.restore(); }
  else if (id === 2) { c.beginPath(); c.roundRect(28, 46, 42, 38, 12); c.fill(); for (let i = 0; i < 4; i++) { c.beginPath(); c.roundRect(28 + i * 11, [28, 18, 16, 24][i]!, 9.4, 36, 5); c.fill(); } c.save(); c.translate(72, 62); c.rotate(0.6); c.beginPath(); c.roundRect(-5, -24, 11, 32, 5); c.fill(); c.restore(); }
  else if (id === 3) { c.lineWidth = 7; c.beginPath(); c.arc(50, 50, 35, 0, 7); c.stroke(); c.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(50 + Math.cos(a) * 40, 50 + Math.sin(a) * 40); c.lineTo(50 + Math.cos(a) * 46, 50 + Math.sin(a) * 46); c.stroke(); } c.beginPath(); c.arc(50, 38, 8, 0, 7); c.fill(); c.beginPath(); c.moveTo(36, 68); c.quadraticCurveTo(50, 40, 64, 68); c.fill(); }
  else if (id === 5) { c.fill(new Path2D('M4 88L38 20L47 10L42 34L50 52L39 70L43 88Z')); c.fill(new Path2D('M57 88L53 70L64 52L56 34L60 16L96 88Z')); }
  else if (id === 6) { c.beginPath(); c.arc(50, 20, 13, 0, 7); c.fill(); c.lineWidth = 8.5; for (const [x, y, w] of [[26, 46, 48], [14, 63, 62], [28, 80, 58]] as const) { c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + w * 0.34, y - 13, x + w * 0.62, y + 13, x + w, y - 1); c.stroke(); } }
  else if (id === 7) { c.save(); c.translate(46, 70); c.scale(0.84, 0.84); c.rotate(-0.14); siluetMliwis(c); c.restore(); }
  else if (id === 8) { c.beginPath(); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10, r = i % 2 ? 23 : i % 4 ? 36 : 47; c.lineTo(50 + Math.sin(a) * r, 50 - Math.cos(a) * r); } c.closePath(); c.moveTo(62, 50); c.arc(50, 50, 12, 0, 7); c.fill('evenodd'); }
  else if (id === 9) { c.lineWidth = 5; c.beginPath(); c.arc(67, 26, 12, 0, 7); c.stroke(); c.beginPath(); c.moveTo(58, 46); c.quadraticCurveTo(90, 42, 91, 86); c.lineTo(74, 86); c.stroke(); c.beginPath(); c.arc(36, 28, 15, 0, 7); c.fill(); c.beginPath(); c.moveTo(8, 90); c.quadraticCurveTo(8, 48, 36, 48); c.quadraticCurveTo(64, 48, 64, 90); c.fill(); }
  else if (id === 10) { c.save(); c.translate(50, 56); c.scale(1.36, 1.36); siluetTapak(c); c.restore(); }
  else if (id === 11) { for (let i = 0; i < 10; i++) { c.save(); c.translate(50, 50); c.rotate(i * Math.PI / 5); c.beginPath(); c.moveTo(-3.6, -33); c.lineTo(0, i % 2 ? -44 : -50); c.lineTo(3.6, -33); c.fill(); c.restore(); } c.beginPath(); c.moveTo(19, 50); c.quadraticCurveTo(50, 17, 81, 50); c.quadraticCurveTo(50, 83, 19, 50); c.closePath(); c.moveTo(60.5, 50); c.arc(50, 50, 10.5, 0, 7); c.fill('evenodd'); }
  else if (id === 12) { for (const [y, x0, x1, w] of [[18, 10, 90, 9], [36, 20, 82, 8.5], [53, 30, 72, 8], [69, 39, 66, 7.5], [84, 46, 58, 7]] as const) { c.lineWidth = w; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + 13, x1, y - 4); c.stroke(); } }
  else if (id === 13) { for (const [x, y] of [[62, 22], [78, 50], [62, 78]] as const) { c.lineWidth = 7; c.beginPath(); c.moveTo(x - 52, y); c.lineTo(x, y); c.stroke(); c.beginPath(); c.moveTo(x - 3, y); c.quadraticCurveTo(x + 7, y - 14, x + 25, y); c.quadraticCurveTo(x + 7, y + 14, x - 3, y); c.fill(); c.lineWidth = 5; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x - 14, y + 12); c.moveTo(x - 4, y); c.lineTo(x - 14, y - 12); c.stroke(); } } // tiga tombak bala yang menerjang serentak
  else if (id === 14) { c.lineWidth = 7; c.beginPath(); c.moveTo(50, 6); c.lineTo(86, 20); c.quadraticCurveTo(86, 72, 50, 94); c.quadraticCurveTo(14, 72, 14, 20); c.closePath(); c.stroke(); c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(50 + Math.cos(i * Math.PI / 3 - Math.PI / 2) * 24, 46 + Math.sin(i * Math.PI / 3 - Math.PI / 2) * 24); c.closePath(); c.fill(); for (const [x, y] of [[27, 27], [73, 27], [50, 80]] as const) { c.beginPath(); c.arc(x, y, 4.5, 0, 7); c.fill(); } } // perisai baja berpaku
  else if (id === 15) { c.lineWidth = 6.5; for (let i = -3; i <= 3; i++) { const a = i * 0.36, r = 44 - Math.abs(i) * 2, x = 50 + Math.sin(a) * r, y = 62 - Math.cos(a) * r; c.beginPath(); c.moveTo(50, 70); c.quadraticCurveTo(50 + Math.sin(a) * r * 0.3, 62 - Math.cos(a) * r * 0.7, x, y); c.stroke(); c.beginPath(); c.arc(x, y, 6.6, 0, 7); c.fill(); } c.beginPath(); c.roundRect(24, 70, 52, 22, 7); c.fill(); } // prasasti berpayung tujuh kepala naga
  else if (id === 16) { // genta bergelang naga, dengan gaungnya di kedua sisi
    c.lineWidth = 6; c.beginPath(); c.arc(50, 16, 8, Math.PI * 0.9, Math.PI * 2.1); c.stroke(); c.beginPath(); c.moveTo(22, 78); c.quadraticCurveTo(31, 66, 31, 48); c.quadraticCurveTo(32, 23, 50, 21); c.quadraticCurveTo(68, 23, 69, 48); c.quadraticCurveTo(69, 66, 78, 78); c.closePath(); c.moveTo(35, 52); c.lineTo(65, 52); c.lineTo(65.6, 58); c.lineTo(34.4, 58); c.closePath(); c.fill('evenodd'); c.beginPath(); c.arc(50, 84, 8, 0, Math.PI); c.fill();
    c.lineWidth = 5.5; for (const [r, h] of [[33, 0.5], [45, 0.62]] as const) for (const a of [0, Math.PI]) { c.beginPath(); c.arc(50, 46, r, a - h, a + h); c.stroke(); } }
  else if (id === 17) for (const [x, y, s] of [[22, 58, 0.62], [78, 58, 0.62], [50, 50, 1]] as const) { c.save(); c.translate(x, y); c.scale(s, s); c.fill(new Path2D('M10,-44L-20,6L-3,6L-12,44L22,-10L4,-10Z')); c.restore(); }
  else if (id === 18) { // petir di atas tapak maung
    c.fill(new Path2D('M40,4L10,50L27,50L18,90L52,34L34,34Z')); c.save(); c.translate(70, 68); c.scale(0.94, 0.94); siluetTapak(c); c.restore(); }
  else if (id === 19) { // pusaran huruf: tiga lengan spiral dengan titik di ujungnya
    c.lineWidth = 7.5; for (let k = 0; k < 3; k++) { const awal = k * Math.PI * 2 / 3; c.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, a = awal + u * 3.4, r = 8 + u * 30; c.lineTo(50 + Math.cos(a) * r, 50 + Math.sin(a) * r); } c.stroke(); c.beginPath(); c.arc(50 + Math.cos(awal + 3.9) * 44, 50 + Math.sin(awal + 3.9) * 44, 6, 0, 7); c.fill(); } }
  else { c.beginPath(); c.moveTo(60, 8); c.lineTo(26, 54); c.lineTo(47, 54); c.lineTo(36, 92); c.lineTo(76, 40); c.lineTo(54, 40); c.closePath(); c.fill(); }
}

export type Gerak = 'serang' | 'lompat' | 'hindar' | 'ganti';
/** Sabit tebasan: tebal di tengah, runcing di kedua ujung, seperti jejaknya di layar. */
const sabit = (c: C2, r: number, tebal: number) => { c.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, a = -1.75 + u * 3.05; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } for (let i = 40; i >= 0; i--) { const u = i / 40, a = -1.75 + u * 3.05, q = r - tebal * Math.sin(Math.PI * u ** 0.8) ** 0.8; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); };
const garis = (c: C2, w: number, ...t: [number, number][]) => { c.lineWidth = w; c.beginPath(); for (const [x, y] of t) c.lineTo(x, y); c.stroke(); };
let peraga: Actor | null = null;
/** Siluet penjaga dalam pose geraknya, dari rangka yang sama dengan yang bertarung. */
function pose(c: C2, hero: HeroId, clip: string, t: number, s: number, vx: number, vy: number) {
  if (peraga?.id !== hero) peraga = new Actor(hero); for (let i = 0; i < 40; i++) peraga.update(clip, t, i * vx, i * vy, 1, 1 / 40, 0); c.save(); c.scale(s, s); peraga.draw(c, 39 * vx, 39 * vy, 1, { keris: 'lurus', mood: 'angry', power: 0, seam: 0 }, '#fff6dc'); c.restore();
}
/** Gambar aksi untuk tombol sentuh dan petunjuk: yang terlihat adalah gerakannya, bukan namanya. */
export function gerakIcon(cv: HTMLCanvasElement, g: Gerak, pusaka: PusakaId, hero: HeroId) {
  const k = cv.width / 120; setPendar(false); bertepi(cv, 3.2 * k, (c) => {
    c.scale(k, k); c.translate(60, 60); c.lineCap = c.lineJoin = 'round'; c.fillStyle = c.strokeStyle = '#fff6dc'; const p = PUSAKA[pusaka];
    if (g === 'serang') { // bilah yang sedang dipegang beserta sabit tebasannya
      c.save(); c.translate(-4, 4); c.fillStyle = p.color; sabit(c, 55, 26); c.fillStyle = p.core; sabit(c, 54, 11); c.restore();
      const plered = bertangkai(pusaka); const pecut = pusaka === 'pecut', s = plered ? 0.4 : pecut ? 0.52 : 0.62; c.save(); c.translate(plered ? -20 : pecut ? -28 : -36, plered ? 20 : pusaka === 'kujang' ? 24 : pecut ? 26 : 34); c.rotate(-0.78); c.scale(s, s); if (pusaka === 'kujang') { c.scale(0.86, 0.86); drawKujang(c, false, 0); c.translate(4, 34); drawKujang(c, true, 0); } else drawPusaka(c, pusaka, 0); c.restore();
    } else if (g === 'lompat') { c.save(); c.translate(6 - 39 * 1.2 * 0.35, 34 + 39 * 5 * 0.35); pose(c, hero, 'jump', 0.16, 0.35, 1.2, -5); c.restore(); garis(c, 5, [-12, 42], [-12, 50]); garis(c, 5, [4, 44], [4, 54]); garis(c, 5, [20, 42], [20, 50]); }
    else if (g === 'hindar') { // badan meringkuk: kepala tertunduk, punggung melengkung, lutut dipeluk, di bawah panah putarnya
      const ruas = (w: number, d: string) => { const p = new Path2D(d); c.strokeStyle = INK; c.lineWidth = w + 6; c.stroke(p); c.strokeStyle = '#fff6dc'; c.lineWidth = w; c.stroke(p); };
      c.save(); c.translate(0, 9); ruas(17, 'M4 -15C-16 -20 -30 -2 -21 19'); ruas(13, 'M-19 21L17 5L6 30L20 31'); ruas(9, 'M-3 -10L-1 8L16 15'); c.fillStyle = INK; c.beginPath(); c.arc(17, -15, 15, 0, 7); c.fill(); c.fillStyle = '#fff6dc'; c.beginPath(); c.arc(17, -15, 12, 0, 7); c.fill(); c.restore();
      c.strokeStyle = c.fillStyle = '#fff6dc'; c.lineWidth = 6; c.beginPath(); c.arc(0, 4, 49, -2.75, -0.42); c.stroke(); c.save(); c.translate(0, 4); c.rotate(-0.42); c.translate(49, 0); c.beginPath(); c.moveTo(-13, -3); c.lineTo(13, -3); c.lineTo(0, 15); c.closePath(); c.fill(); c.restore();
    }
    else { // pusaka berikutnya di antara dua panah putar
      c.save(); c.rotate(-0.7); const s = bertangkai(pusaka) ? 0.33 : pusaka === 'kujang' || pusaka === 'pecut' ? 0.5 : 0.7; c.scale(s, s); c.translate(pusaka === 'kujang' || pusaka === 'pecut' ? -54 : -44, pusaka === 'kujang' ? -14 : 0); if (pusaka === 'kujang') { drawKujang(c, false, 0); c.translate(4, 38); drawKujang(c, true, 0); } else drawPusaka(c, pusaka, 0); c.restore();
      for (const a of [0, Math.PI]) { c.save(); c.rotate(a); c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 48, -0.35, 1.1); c.stroke(); c.save(); c.rotate(1.1); c.translate(48, 0); c.beginPath(); c.moveTo(-12, -2); c.lineTo(12, -2); c.lineTo(0, 15); c.closePath(); c.fill(); c.restore(); c.restore(); }
    }
  }); setPendar(true);
}
