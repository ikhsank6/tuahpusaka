/** Petir Siliwangi (maung petir yang meloncat) dan Sabda Aksara (pusaran huruf), beserta batu tulis di gelanggang Parangwesi. */
import { TAU, clamp, easeOut, lerp } from '../core/math.ts';
import { arc } from './ajian.ts';
import { glow, type Fx } from './fx.ts';
import { INK, cel, mat } from './ink.ts';
import { maungGaib, type RupaMaung } from './satwa.ts';

type C2 = CanvasRenderingContext2D;
const unit = (v: number) => clamp(v, 0, 1), R = Math.random, rr = (a: number, b: number) => a + (b - a) * R();

/** Maung bodas yang tersulut petir: bulu gading, loreng cokelat tua, mata dan hawa menyala. */
export const MAUNG_PETIR: RupaMaung = { bulu: mat('#fffaf0', '#e8c978'), perut: mat('#ffffff', '#f4e2ae'), jauh: mat('#e0b64e', '#8a641c'), loreng: '#3a2410', mata: '#7ff0ff', aura: '#ffd23f' };

/** Jalur petir bergerigi di antara dua titik. */
function gerigi(x0: number, y0: number, x1: number, y1: number, simpang: number) {
  const p = new Path2D(), n = 11; p.moveTo(x0, y0);
  for (let i = 1; i < n; i++) p.lineTo(lerp(x0, x1, i / n) + rr(-simpang, simpang), lerp(y0, y1, i / n) + rr(-simpang, simpang) - Math.sin(i / n * Math.PI) * 46);
  p.lineTo(x1, y1); return p;
}

/** Satu loncatan: maung menerkam dari sasaran sebelumnya, meninggalkan jejak petir, lalu langit menyambar tempat ia mendarat. */
export function rambat(fx: Fx, x0: number, y0: number, x: number, y: number, dir: number) {
  const jejak = [gerigi(x0, y0 - 110, x, y - 100, 26), gerigi(x0, y0 - 90, x, y - 80, 40)], langit = gerigi(x + rr(-90, 90), y - 760, x, y - 90, 34);
  fx.shake(9); fx.s.aber = Math.max(fx.s.aber, 0.25);
  fx.add(0.34, (c, u) => { c.globalAlpha = (1 - u) ** 1.3; arc(c, jejak[0]!, 6 * (1 - u * 0.7), '#ffd23f'); c.globalAlpha *= 0.7; arc(c, jejak[1]!, 2.4, '#ffb01e'); });
  fx.add(0.24, (c, u) => { c.globalAlpha = 1 - u * u; arc(c, langit, 8 * (1 - u * 0.6), '#ffd23f'); glow(c, x, y - 90, 170, '#ffc52e', 0.9 * (1 - u)); });
  fx.add(0.34, (c, u) => {
    const k = easeOut(unit(u * 2.4)); c.translate(lerp(x0, x, k), lerp(y0, y, k) - Math.sin(k * Math.PI) * 60); c.scale(dir * 0.86, 0.86);
    c.globalAlpha = unit((1 - u) * 2.6); glow(c, 10, -80, 190, '#ffd23f', 0.45); maungGaib(c, u * 0.34, 1.4, MAUNG_PETIR);
  });
  fx.ring(x, y - 8, '#ffd23f', 150, 0.34, 0.28, 12);
  fx.burst(16, () => ({ x: x + rr(-30, 30), y: y - rr(40, 140), vx: rr(-460, 460), vy: rr(-520, 80), g: 900, kind: 'spark', color: R() < 0.4 ? '#ffffff' : '#ffd23f', size: rr(5, 10), life: rr(0.25, 0.55) }));
}

const HURUF = 'ꦲꦤꦕꦫꦏꦢꦠꦱꦮꦭꦥꦝꦗꦪꦚꦩꦒꦧꦛꦔ';
function huruf(c: C2, i: number, x: number, y: number, z: number, putar: number, warna: string) {
  const h = HURUF[i % HURUF.length]!; c.save(); c.translate(x, y); c.rotate(putar); c.font = `${z}px "Noto Sans Javanese"`; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = z * 0.2; c.strokeText(h, 0, 0); c.fillStyle = warna; c.fillText(h, 0, 0); c.restore();
}
/** Nila untuk aksara penjaga, jingga bara untuk aksara lawan, supaya ancamannya terbaca sekilas. */
const RUPA = { kawan: { a: '#8f9dff', b: '#eef0ff' }, lawan: { a: '#ff7a45', b: '#ffe2c4' } };

/** Tiga lengan huruf yang berputar sambil menyempit ke mata pusaran. */
function lengan(c: C2, t: number, r: number, warna: typeof RUPA.kawan, alpha: number) {
  c.save(); c.globalAlpha *= alpha; c.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const awal = k * TAU / 3 - t * 5.2; c.strokeStyle = warna.a; c.lineWidth = 4; c.beginPath();
    for (let i = 0; i <= 24; i++) { const u = i / 24, a = awal + u * 3.6, q = r * (0.12 + u * 0.88); c.lineTo(Math.cos(a) * q, Math.sin(a) * q * 0.62); }
    c.globalAlpha *= 0.55; c.stroke(); c.globalAlpha /= 0.55;
    for (let i = 1; i <= 7; i++) { const u = (i / 7 + 1 - (t * 0.9) % (1 / 7)) % 1, a = awal + u * 3.6, q = r * (0.12 + u * 0.88); huruf(c, i + k * 7, Math.cos(a) * q, Math.sin(a) * q * 0.62, 20 + u * 22, a + Math.PI / 2, i % 2 ? warna.a : warna.b); }
  }
  c.restore();
}

export function pusaranAksara(fx: Fx, x: number, y: number, lama: number, jari: number, foe: boolean, ledak = 0) {
  const w = foe ? RUPA.lawan : RUPA.kawan;
  fx.add(lama, (c, u, t) => { c.translate(x, y - 130); glow(c, 0, 0, 120 + 90 * u, w.a, 0.55); lengan(c, t, lerp(Math.min(jari, 300), 130, easeOut(u)), w, unit(u * 6)); });
  // gelanggang bahaya milik lawan digambar di tanah: di luar garis ini aman
  if (ledak) fx.add(lama, (c, u) => { c.translate(x, y + 2); c.scale(1, 0.24); c.globalAlpha = 0.85; c.strokeStyle = w.a; c.lineWidth = 12; c.beginPath(); c.arc(0, 0, ledak, 0, TAU); c.stroke(); c.globalAlpha = 0.22 + 0.2 * u; c.fillStyle = w.a; c.beginPath(); c.arc(0, 0, ledak * unit(u), 0, TAU); c.fill(); }, false, false);
}

export function ledakAksara(fx: Fx, x: number, y: number, foe: boolean) {
  const w = foe ? RUPA.lawan : RUPA.kawan;
  fx.shake(14); fx.ring(x, y - 130, w.a, 320, 0.45, 1, 18); fx.ring(x, y - 4, w.b, 260, 0.4, 0.26, 12); fx.lines(x, y - 130, w.b, 20, 180, 0.3);
  fx.add(0.55, (c, u) => { const k = easeOut(u); c.translate(x, y - 130); c.globalAlpha = unit((1 - u) * 2); glow(c, 0, 0, 260, w.a, 1 - u); for (let i = 0; i < 16; i++) { const a = i * TAU / 16 + 0.2, q = 60 + k * (240 + (i % 3) * 50); huruf(c, i, Math.cos(a) * q, Math.sin(a) * q * 0.7, 46 - 20 * u, a + Math.PI / 2 + u, i % 2 ? w.a : w.b); } });
}

/** Huruf yang tadi ditorehkan Pedang Sabdawesi, sekarang pecah. */
export function torehan(fx: Fx, x: number, y: number) {
  const i = Math.floor(R() * HURUF.length);
  fx.ring(x, y, '#8f9dff', 130, 0.3, 1, 10);
  fx.add(0.4, (c, u) => { c.translate(x, y); c.globalAlpha = unit((1 - u) * 2.5); glow(c, 0, 0, 110, '#8f9dff', 1 - u); huruf(c, i, 0, 0, 70 + 60 * easeOut(u), 0, '#eef0ff'); });
  fx.burst(10, () => ({ x, y, vx: rr(-420, 420), vy: rr(-420, 200), g: 700, color: R() < 0.5 ? '#8f9dff' : '#eef0ff', size: rr(4, 8), life: rr(0.25, 0.5) }));
}

/** Cincin huruf raksasa di balik punggung perapal. */
export function cakraAksara(c: C2, u: number, t: number) {
  for (const [r, n, v, z, w] of [[190, 16, 0.9, 38, '#8f9dff'], [132, 11, -1.4, 30, '#eef0ff']] as const) {
    c.strokeStyle = w; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, r - z * 0.75, 0, TAU); c.stroke();
    for (let i = 0; i < n; i++) { const a = i * TAU / n + t * v; huruf(c, i + n, Math.cos(a) * r * (0.7 + 0.3 * easeOut(unit(u * 4))), Math.sin(a) * r * (0.7 + 0.3 * easeOut(unit(u * 4))), z, a + Math.PI / 2, w); }
  }
}

/** Batu tulis Parangwesi: prasasti berukir huruf, dengan kepala berbentuk kuncup. */
export function batuTulis(c: C2) {
  const batu = mat('#8d8aa8', '#46425e'), alas = mat('#6e6a86', '#33304a'), emas = mat('#ffd873', '#a86a1f');
  for (const [w, y] of [[190, 6], [154, -24]] as const) cel(c, new Path2D(`M${-w},${y} L${-w + 14},${y - 30} L${w - 14},${y - 30} L${w},${y}Z`), alas, 2.6, -5, -4);
  cel(c, new Path2D('M-112,-54 L-124,-270 C-118,-330 -40,-336 0,-386 C40,-336 118,-330 124,-270 L112,-54Z'), batu, 3, -12, -8);
  cel(c, new Path2D('M-10,-396 Q0,-424 10,-396 Q0,-384 -10,-396Z'), emas, 2, -2, -2);
  c.font = '27px "Noto Sans Javanese"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(42,38,68,.5)';
  for (let b = 0; b < 4; b++) for (let i = 0; i < 6; i++) c.fillText(HURUF[(b * 6 + i) % HURUF.length]!, -80 + i * 32, -272 + b * 40);
}
/** Huruf yang lepas dari batu dan melayang naik. */
export function hurufMelayang(c: C2, t: number) {
  for (let i = 0; i < 7; i++) { const k = (t * 0.12 + i / 7) % 1; c.save(); c.globalAlpha = Math.sin(k * Math.PI) * 0.8; huruf(c, i * 3, -190 + (i % 5) * 95 + Math.sin(t + i) * 22, -270 - k * 210, 24, Math.sin(t * 0.8 + i) * 0.4, i % 2 ? '#c9d0ff' : '#ffe2a8'); c.restore(); }
}

/** Cemara gunung: tiga tingkat tajuk runcing. */
export function cemara(c: C2, x: number, y: number, h: number, warna: string) {
  c.fillStyle = warna;
  for (let i = 0; i < 4; i++) { const w = h * (0.21 - i * 0.033), dasar = y - h * (0.12 + i * 0.2); c.beginPath(); c.moveTo(x - w, dasar); c.quadraticCurveTo(x, dasar - h * 0.07, x + w, dasar); c.lineTo(x, dasar - h * (0.32 + i * 0.02)); c.fill(); }
  c.fillRect(x - h * 0.012, y - h * 0.14, h * 0.024, h * 0.15);
}
