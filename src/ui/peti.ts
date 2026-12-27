import { TAU, clamp, easeOut, easeOutBack, lerp, rng, smooth } from '../core/math.ts';
import { PUSAKA } from '../game/data.ts';
import { prabaUtuh } from '../gfx/ajian.ts';
import { naga } from '../gfx/naga.ts';
import type { Actor } from '../gfx/characters.ts';
import { FIRE, SOUL, flame, glow } from '../gfx/fx.ts';
import { MAUNG_BODAS, maungGaib } from '../gfx/satwa.ts';
import { INK, cel, mat, poly } from '../gfx/ink.ts';
import { bertangkai, type PusakaId } from '../gfx/keris.ts';
import { pusakaIcon } from './icons.ts';

type C2 = CanvasRenderingContext2D;
/** Urutan adegan dalam detik: peti dibuka, pusaka naik, namanya disebut, cahayanya mengalir, praba bertambah, angka naik. */
export const SAAT = { buka: 0.7, naik: 1, nama: 1.75, alir: 2.3, helai: 3, angka: 3.15, usai: 4.5 };

const KAYU = mat('#a5412c', '#5e1f1c'), GELAP = mat('#6b2a20', '#38131a'), EMAS = mat('#ffd873', '#a8691f'), MORI = mat('#fff3d6', '#c9a877');
/** Peti dilihat dari ujungnya: lebar 156, tinggi 92, engsel di sudut kanan atas. */
const L = 78, T = 92;
const badan = new Path2D(`M${-L} ${-T}H${L}L${L - 5} -12H${-L + 5}Z`), kaki = new Path2D(`M${-L - 5} -16H${L + 5}L${L + 1} -5H${L - 14}C${L - 22} -5 ${L - 20} 1 ${L - 27} 1C${L - 36} 1 ${L - 34} -7 ${L - 46} -7H${-L + 46}C${-L + 34} -7 ${-L + 36} 1 ${-L + 27} 1C${-L + 20} 1 ${-L + 22} -5 ${-L + 14} -5H${-L - 1}Z`);
const bibir = new Path2D(`M${-L - 5} ${-T - 3}H${L + 5}V${-T + 8}H${-L - 5}Z`), bingkai = new Path2D(`M${-L + 13} ${-T + 17}H${L - 13}L${L - 16} -24H${-L + 16}Z`);
const tutup = new Path2D(`M${-2 * L - 5} 0C${-2 * L - 5} -26 ${-2 * L + 20} -38 ${-L} -38C-20 -38 5 -26 5 0Z`), pinggir = new Path2D(`M${-2 * L - 7} -9H7V1H${-2 * L - 7}Z`), lengkung = new Path2D(`M${-2 * L + 9} -14C${-2 * L + 18} -25 ${-2 * L + 34} -29 ${-L} -29C-34 -29 -18 -25 -9 -14Z`);
const sudut = new Path2D('M0 0H24C22 7 14 7 12 13C8 12 7 20 0 22Z'), hasta = new Path2D('M-8 0H8V15C8 22 3 25 0 30C-3 25 -8 22 -8 15Z');
/** Kayon kecil di muka peti, dengan dua sulur yang mengapitnya. */
const kayon = new Path2D('M0 -34C2 -22 9 -14 15 -4C20 4 20 12 14 16L17 25H-17L-14 16C-20 12 -20 4 -15 -4C-9 -14 -2 -22 0 -34Z'), sulur = new Path2D('M24 20C44 22 50 4 38 -4C30 -9 24 0 31 4M40 -5C46 -16 38 -24 29 -20M-24 20C-44 22 -50 4 -38 -4C-30 -9 -24 0 -31 4M-40 -5C-46 -16 -38 -24 -29 -20'), pohon = new Path2D('M0 8V-22M0 3C-6 3 -10 -1 -10 -5M0 3C6 3 10 -1 10 -5M0 -7C-4 -7 -7 -10 -7 -13M0 -7C4 -7 7 -10 7 -13M-6 25V17C-6 10 6 10 6 17V25M-13 16H-7M13 16H7');
const kain = new Path2D(`M${-L - 7} ${-T - 7}C-60 ${-T - 17} -44 ${-T - 5} -22 ${-T - 13}L-16 ${-T + 7}C-23 ${-T + 13} -25 ${-T + 30} -34 ${-T + 36}C-41 ${-T + 29} -47 ${-T + 40} -56 ${-T + 45}C-62 ${-T + 30} -78 ${-T + 28} -87 ${-T + 21}Z`), lipit = new Path2D(`M-34 ${-T + 32}C-31 ${-T + 18} -30 ${-T + 6} -33 ${-T - 5}M-56 ${-T + 40}C-54 ${-T + 22} -57 ${-T + 8} -55 ${-T - 7}`);

function petiBadan(c: C2, terbuka: number) {
  cel(c, badan, KAYU, 3.4, -7, -6); cel(c, bingkai, GELAP, 2.6, -4, -4); cel(c, kaki, GELAP, 3.4, -3, -3);
  c.save(); c.translate(0, -47); c.scale(0.86, 0.86); c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#e0a040'; c.lineWidth = 3.6; c.stroke(sulur); cel(c, kayon, EMAS, 2.4, -3, -3); c.strokeStyle = '#7a3f14'; c.lineWidth = 2; c.stroke(pohon); c.restore();
  for (const s of [-1, 1]) { c.save(); c.translate(s * (L - 2), -T + 9); c.scale(-s, 1); cel(c, sudut, EMAS, 2, -2, -2); c.restore(); c.save(); c.translate(s * (L - 5), -16); c.scale(-s, -1); cel(c, sudut, EMAS, 2, -2, 2); c.restore(); }
  cel(c, bibir, EMAS, 3, -2, -3); if (terbuka > 0.2) { cel(c, kain, MORI, 2.6, -4, -3); c.strokeStyle = '#a88858'; c.lineWidth = 2; c.stroke(lipit); }
}
/** Tutup melengkung yang berputar pada engsel kanan. `u` 0 tertutup, 1 terbuka. */
function petiTutup(c: C2, u: number, warna: string) {
  c.save(); c.translate(L, -T - 2); c.rotate(u * 1.76); cel(c, tutup, KAYU, 3.4, -6, -6); c.strokeStyle = '#e0a040'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(lengkung); cel(c, pinggir, EMAS, 3, -2, -2);
  if (u > 0.05) { c.fillStyle = warna; c.globalAlpha = 0.8 * u; c.fillRect(-2 * L - 4, -1.5, 2 * L + 8, 3.5); c.globalAlpha = 1; } c.restore();
  if (u < 0.05) { c.save(); c.translate(-L - 2, -T - 14); cel(c, hasta, EMAS, 2.2, -2, -2); c.fillStyle = INK; c.beginPath(); c.arc(0, 14, 2.8, 0, TAU); c.fill(); c.restore(); }
}

/** Berkas cahaya dari mulut peti ke atas. */
function berkas(c: C2, t: number, k: number, warna: string) {
  const g = c.createLinearGradient(0, 0, 0, -430); g.addColorStop(0, warna); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g;
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.2 + Math.sin(t * 0.7 + i * 2.1) * 0.05, x = (i - 3) * 20, w = 9 + (i * 37 % 11), h = 430 * k; c.globalAlpha = k * (i % 2 ? 0.2 : 0.34); c.beginPath(); c.moveTo(x - w * 0.6, 0); c.lineTo(x + Math.sin(a) * h - w * 2.4, -Math.cos(a) * h); c.lineTo(x + Math.sin(a) * h + w * 2.4, -Math.cos(a) * h); c.lineTo(x + w * 0.6, 0); c.fill(); }
  c.restore();
}

/** Tanda kesaktian tiap pusaka, digambar di belakang bilahnya: api kutukan, surya Majapahit, maung bodas, api sukma, tusukan cahaya, kilat, mandala mahkota, riak pantul trisula. */
function kesaktian(c: C2, id: PusakaId, t: number, k: number, miring: number, warna: string, inti: string) {
  c.save(); c.globalAlpha = k; const g = c.createRadialGradient(0, 0, 10, 0, 0, 210); g.addColorStop(0, warna); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k * 0.42; c.fillStyle = g; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU + t * 0.14, w = i % 2 ? 0.07 : 0.13, r = i % 2 ? 150 : 210; c.moveTo(0, 0); c.lineTo(Math.cos(a - w) * r, Math.sin(a - w) * r); c.lineTo(Math.cos(a + w) * r, Math.sin(a + w) * r); } c.fill(); c.restore();
  glow(c, 0, 0, 170, warna, 0.6);
  if (id === 'gandring' || id === 'kober') { const pal = id === 'gandring' ? FIRE : SOUL; for (let i = 0; i < 10; i++) { const x = -88 + i * 20; c.save(); c.translate(x * Math.cos(miring), x * Math.sin(miring) + 10); c.globalAlpha = k * 0.85; flame(c, 30 + (i * 53 % 34), t * 0.8, i * 1.7, pal); c.restore(); } }
  if (id === 'palapa') {
    c.strokeStyle = '#ffcf5a'; c.lineJoin = 'round'; c.save(); c.rotate(t * 0.1); for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.fillStyle = i % 2 ? '#e0a040' : '#ffd873'; c.fill(new Path2D('M-15 -84L0 -146L15 -84Z')); c.lineWidth = 2.4; c.strokeStyle = '#7a3f14'; c.stroke(new Path2D('M-15 -84L0 -146L15 -84ZM0 -84V-126')); } c.restore();
    c.lineWidth = 7; c.strokeStyle = '#7a3f14'; c.beginPath(); c.arc(0, 0, 80, 0, TAU); c.stroke(); c.lineWidth = 4; c.strokeStyle = warna; c.stroke();
  }
  if (id === 'kujang') { c.save(); c.translate(-8 + (1 - k) * -90, 66 + Math.sin(t * 1.6) * 3); c.scale(0.86, 0.86); c.globalAlpha *= k; maungGaib(c, t * 0.3, 0, MAUNG_BODAS); c.restore(); }
  if (id === 'plered') { c.save(); c.rotate(miring); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const u = (t * 0.7 + i * 0.37) % 1, y = (i - 4) * 13, x = lerp(-230, 190, u), p = 70 + (i * 41 % 60); const s = c.createLinearGradient(x - p, 0, x, 0); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, i % 2 ? inti : warna); c.globalAlpha = k * Math.sin(u * Math.PI) * 0.8; c.fillStyle = s; c.beginPath(); c.moveTo(x - p, y); c.lineTo(x - 8, y - 3); c.lineTo(x, y); c.lineTo(x - 8, y + 3); c.fill(); } c.restore(); }
  if (id === 'trisula') { c.save(); c.rotate(miring); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const u = (t * 0.55 + i / 5) % 1; c.globalAlpha = k * (1 - u); c.strokeStyle = i % 2 ? warna : '#f4f8ff'; c.lineWidth = 7 * (1 - u) + 1.5; for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * (20 + u * 190), 0, 16 + u * 22, 46 + u * 62, 0, d > 0 ? -1.15 : Math.PI - 1.15, d > 0 ? 1.15 : Math.PI + 1.15); c.stroke(); } } c.restore(); } // riak yang memantul bolak-balik
  if (id === 'rencong') { c.save(); c.lineJoin = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * 0.35, r = 116 + Math.sin(t * 2.2 + i * 1.7) * 9, p = new Path2D('M0,-30 C16,-18 18,4 0,28 C-18,4 -16,-18 0,-30Z'); c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r * 0.8); c.rotate(a + Math.PI / 2); c.scale(0.86, 0.86); c.globalAlpha = k * (i % 2 ? 0.95 : 0.7); c.fillStyle = i % 2 ? warna : '#b22a56'; c.fill(p); c.lineWidth = 3; c.strokeStyle = '#5a1232'; c.stroke(p); c.fillStyle = inti; c.fill(new Path2D('M-4,-18 C-10,-8 -10,4 -4,14 C-7,4 -7,-8 -4,-18Z')); c.restore(); } c.restore(); } // kelopak ilmu kebal terbuka mengelilingi bilah yang menembusnya
  if (id === 'cakra') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const r = 104 + i * 26, a = t * (i % 2 ? -1.6 : 2.2) + i * 2.1; c.globalAlpha = k * (0.7 - i * 0.16); c.strokeStyle = i % 2 ? inti : warna; c.lineWidth = 7 - i * 1.6; c.lineCap = 'round'; for (let j = 0; j < 2; j++) { c.beginPath(); c.ellipse(0, 0, r, r * 0.62, -0.2, a + j * Math.PI, a + j * Math.PI + 1.5); c.stroke(); } } c.restore(); } // pusaran cakra yang tak pernah diam
  if (id === 'nagasasra') for (const s of [-1, 1]) { c.save(); c.translate(s * (92 + Math.sin(t * 1.7 + s) * 6), -18 + Math.sin(t * 2.3 + s * 2) * 9); c.scale(-s, 1); c.rotate(-Math.PI / 2 + Math.sin(t * 1.9 + s) * 0.12); c.scale(0.42, 0.42); naga(c, t * 0.4 + s, 1); c.restore(); } // dua naga emas tegak mengapit bilahnya, ekornya masih di dalam peti
  if (id === 'gada') { c.lineJoin = 'round'; for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; c.globalAlpha = k * (1 - u); c.strokeStyle = i % 2 ? inti : warna; c.lineWidth = 11 * (1 - u) + 2; c.beginPath(); c.ellipse(0, 54, 60 + u * 170, 14 + u * 36, 0, 0, TAU); c.stroke(); } c.globalAlpha = k; for (let i = 0; i < 9; i++) { const u = (t * 0.8 + i * 0.29) % 1, x = (i - 4) * 36 + Math.sin(i * 7) * 14, y = 58 - Math.sin(u * Math.PI) * (50 + (i * 37 % 50)); c.save(); c.translate(x, y); c.rotate(u * 5 + i); c.fillStyle = i % 2 ? '#a89a9c' : '#c98a4a'; c.fillRect(-6, -5, 12 - i % 3 * 2, 10 - i % 2 * 3); c.restore(); } } // tanah yang berguncang
  if (id === 'mahkota') for (const [n, r, w, arah] of [[16, 142, 0.15, 0.12], [8, 112, 0.25, -0.16]] as const) { // teratai emas bersusun, berputar berlawanan arah; ujungnya berhenti sebelum kolom rincian
    c.save(); c.rotate(t * arah); c.lineJoin = 'round'; for (let i = 0; i < n; i++) { c.rotate(TAU / n); const p = new Path2D(`M0 ${-r * 0.5}C${r * w} ${-r * 0.62} ${r * w} ${-r * 0.86} 0 ${-r}C${-r * w} ${-r * 0.86} ${-r * w} ${-r * 0.62} 0 ${-r * 0.5}Z`); c.fillStyle = n > 8 ? '#c98a2a' : '#8e2a22'; c.fill(p); c.lineWidth = 2.6; c.strokeStyle = n > 8 ? '#6a3412' : '#ffcf5a'; c.stroke(p); } c.restore(); }
  if (id === 'pecut') { const r = rng(Math.floor(t * 11) + 3); c.lineJoin = c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + r() * 1.2, n = 5, far = 120 + r() * 70; const jalur = new Path2D(); jalur.moveTo(Math.cos(a) * 40, Math.sin(a) * 30); for (let j = 1; j <= n; j++) { const d = 40 + (far - 40) * j / n, b = a + (r() - 0.5) * 0.34; jalur.lineTo(Math.cos(b) * d, Math.sin(b) * d * 0.9); } c.globalAlpha = k * 0.9; c.strokeStyle = '#c98a12'; c.lineWidth = 9; c.stroke(jalur); c.strokeStyle = inti; c.lineWidth = 4; c.stroke(jalur); } }
  c.restore();
}

/** Bilik pusaka: dinding gebyok dan lantai papan, gelap sampai peti dibuka. */
function bilik(W: number, H: number, S: number, lantai: number): HTMLCanvasElement {
  const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(W)); o.height = Math.max(1, Math.round(H)); const c = o.getContext('2d')!, g = c.createLinearGradient(0, 0, 0, lantai); g.addColorStop(0, '#1a1016'); g.addColorStop(1, '#3a1a1c'); c.fillStyle = g; c.fillRect(0, 0, W, H); const p = 132 * S;
  for (let x = -p * 0.32, i = 0; x < W; x += p, i++) {
    const kiri = x + 13 * S, lebar = p - 26 * S, atas = lantai - 372 * S; c.lineJoin = 'round';
    for (const [y0, y1] of [[atas, lantai - 250 * S], [lantai - 236 * S, lantai - 92 * S], [lantai - 78 * S, lantai - 18 * S]] as const) { c.fillStyle = 'rgba(22,11,17,.5)'; c.strokeStyle = 'rgba(196,137,58,.2)'; c.lineWidth = 2.2 * S; c.beginPath(); c.roundRect(kiri, y0, lebar, y1 - y0, 4 * S); c.fill(); c.stroke(); c.strokeStyle = 'rgba(196,137,58,.1)'; c.beginPath(); c.roundRect(kiri + 9 * S, y0 + 9 * S, lebar - 18 * S, y1 - y0 - 18 * S, 3 * S); c.stroke(); }
    c.save(); c.translate(kiri + lebar / 2, lantai - 164 * S); c.scale(S * 1.55, S * 1.55); c.fillStyle = 'rgba(196,137,58,.11)'; c.fill(kayon); c.strokeStyle = 'rgba(196,137,58,.13)'; c.lineWidth = 2.6; c.scale(0.86, 0.86); c.stroke(sulur); c.restore();
    c.fillStyle = '#241017'; c.fillRect(x - 11 * S, 0, 22 * S, lantai); c.fillStyle = 'rgba(196,137,58,.16)'; c.fillRect(x - 11 * S, 0, 3 * S, lantai); for (const y of [atas - 12 * S, lantai - 243 * S, lantai - 85 * S]) c.fillRect(x - 14 * S, y - 5 * S, 28 * S, 10 * S);
  }
  const b = c.createLinearGradient(0, lantai, 0, H); b.addColorStop(0, '#4a2420'); b.addColorStop(1, '#1d0d12'); c.fillStyle = b; c.fillRect(0, lantai, W, H - lantai); c.fillStyle = 'rgba(196,137,58,.32)'; c.fillRect(0, lantai, W, 2.4 * S); c.strokeStyle = 'rgba(20,9,14,.55)'; c.lineWidth = 2 * S; for (let i = -14; i < 15; i++) { c.beginPath(); c.moveTo(W * 0.3 + i * 74 * S, lantai); c.lineTo(W * 0.3 + i * 190 * S, H); c.stroke(); } return o;
}

/** Adegan membuka peti pusaka. Semuanya fungsi dari waktu, jadi bisa langsung dilompati ke akhir. */
export class BukaPeti {
  private latar: HTMLCanvasElement | null = null; private kunci = ''; private gambarPusaka = document.createElement('canvas');
  private id: PusakaId; private tingkat: number; private jumlah: number; private kilat: boolean;
  constructor(id: PusakaId, tingkat: number, jumlah: number, kilat: boolean) { this.id = id; this.tingkat = tingkat; this.jumlah = jumlah; this.kilat = kilat; const k = this.gambarPusaka; k.width = 900; k.height = bertangkai(id) ? 220 : id === 'mahkota' ? 840 : id === 'kujang' || id === 'pecut' ? 390 : 270; pusakaIcon(k, id); }

  /** `ruang`: lebar yang tersisa untuk adegan di sebelah kiri rincian. */
  gambar(cv: HTMLCanvasElement, W: number, H: number, ruang: number, t: number, dt: number, a: Actor) {
    const dpr = Math.min(2, devicePixelRatio), pw = Math.round(W * dpr), ph = Math.round(H * dpr); if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
    const S = Math.min(H / 436, ruang / 432), lantai = Math.round(H * 0.885), c = cv.getContext('2d')!, { color, core } = PUSAKA[this.id], kunci = `${pw}x${ph}x${ruang}`; if (this.kunci !== kunci) { this.kunci = kunci; this.latar = bilik(pw, ph, S * dpr, lantai * dpr); }
    const u = clamp((t - SAAT.buka) / 0.5, 0, 1), buka = u < 1 ? easeOutBack(u) * smooth(Math.min(1, u * 2.5)) : 1, sinar = smooth(clamp((t - SAAT.buka) / 0.55, 0, 1)), kejut = t > SAAT.buka ? Math.exp(-(t - SAAT.buka - 0.12) * 7) * Math.min(1, (t - SAAT.buka) * 9) : 0, celah = clamp((t - 0.25) / 0.4, 0, 1) * (1 - sinar);
    const hx = -94, px = 66, naik = easeOut(clamp((t - SAAT.naik) / 0.8, 0, 1)), tampak = smooth(clamp((t - SAAT.nama + 0.25) / 0.5, 0, 1)), tumbuh = clamp((t - SAAT.helai) / 0.42, 0, 1), tiang = bertangkai(this.id), miring = this.id === 'mahkota' ? 0 : tiang ? -0.5 : -0.42, py = lerp(-T + 26, tiang ? -262 : -254, naik) + Math.sin(t * 1.7) * 4 * naik;
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.latar!, 0, 0); c.setTransform(dpr, 0, 0, dpr, 0, 0); c.translate(ruang * 0.5 + 12 * S, lantai + 10 * S); c.scale(S, S);
    glow(c, px, -T, 330 + kejut * 120, color, 0.5 * sinar + kejut * 0.4); glow(c, px, py, 380, color, 0.34 * tampak);
    // cahaya yang jatuh di lantai
    c.save(); c.translate(px - 40, 2); c.scale(1, 0.14); glow(c, 0, 0, 300, core, 0.5 * sinar); c.restore(); c.fillStyle = 'rgba(14,6,11,.6)'; c.beginPath(); c.ellipse(px, 1, 104, 10, 0, 0, TAU); c.ellipse(hx, 1, 62, 8, 0, 0, TAU); c.fill();
    c.save(); c.translate(px, py); kesaktian(c, this.id, t, tampak, miring, color, core); c.restore();
    c.save(); c.translate(px, 0); petiTutup(c, buka, core); c.restore();
    c.save(); c.translate(px, -T); berkas(c, t, sinar * (1 - 0.45 * tampak), core); if (celah > 0) { c.fillStyle = core; c.globalAlpha = celah * (0.75 + Math.sin(t * 38) * 0.25); c.fillRect(-L - 4, -5, 2 * L + 4, 3.4); glow(c, -L * 0.4, -4, 90 * celah, color, 0.7); } c.restore();
    // pusaka terbaring memanjang ke dalam peti, lalu berputar menghadap kita saat naik
    if (naik > 0) { const k = this.gambarPusaka, w = tiang ? 330 : this.id === 'mahkota' ? 178 : this.id === 'pecut' ? 236 : 262, h = w * k.height / k.width; c.save(); c.translate(px, py); c.rotate(miring * smooth(naik)); c.scale(lerp(0.14, 1, smooth(clamp((t - SAAT.naik - 0.1) / 0.62, 0, 1))), 1); if (this.id === 'kober') for (const s of [-1, 1]) { c.globalAlpha = 0.3 * tampak; c.drawImage(k, -w / 2 + s * (16 + Math.sin(t * 2.3) * 7), -h / 2 + s * 9, w, h); } c.globalAlpha = 1; c.drawImage(k, -w / 2, -h / 2, w, h); c.restore(); }
    c.save(); c.translate(px, 0); petiBadan(c, sinar); c.restore();
    // penjaga
    const gerak = t < SAAT.buka + 1.05 ? 'bukaPeti' : 'pandang'; a.update(gerak, gerak === 'pandang' ? t - SAAT.buka - 1.05 : clamp(t - 0.05, 0, 1.7), hx, 0, 1, dt, -40 - 240 * (kejut + sinar * 0.3) - Math.sin(t * 0.9) * 40);
    if (this.jumlah) { c.save(); c.translate(hx - 5, -122); c.globalAlpha = smooth(clamp((t - SAAT.alir + 0.2) / 0.4, 0, 1)); if (c.globalAlpha > 0) prabaUtuh(c, this.tingkat, this.jumlah, t, tumbuh < 1 ? easeOutBack(tumbuh) * Math.min(1, tumbuh * 4) : 1); c.restore(); }
    const look = { keris: 'lurus' as const, kosong: true, mood: t < SAAT.buka + 0.5 ? 'angry' as const : 'calm' as const, power: 0, seam: 0 }; if (sinar > 0.3) { c.save(); c.translate(3.4, -0.6); a.draw(c, hx, 0, 1, look, core); c.restore(); } a.draw(c, hx, 0, 1, look);
    // cahaya pusaka mengalir ke punggung penjaga dan menjadi helai praba
    for (let i = 0; i < 34; i++) { const v = (t - SAAT.alir - i * 0.017) / 0.62; if (v <= 0 || v >= 1) continue; const s = v * v * (3 - 2 * v), g = (i * 47 % 29) / 29 - 0.5, x0 = px + g * 150, y0 = py - g * 60, x1 = hx - 14, y1 = -170, mx = (x0 + x1) / 2 + g * 60, my = Math.min(y0, y1) - 90 - g * 90, q = 1 - s; const x = q * q * x0 + 2 * q * s * mx + s * s * x1, y = q * q * y0 + 2 * q * s * my + s * s * y1, r = (2.4 + (i * 31 % 7) * 0.55) * Math.sin(v * Math.PI) ** 0.5; c.fillStyle = s > 0.55 ? '#ffcf5a' : color; c.beginPath(); c.arc(x, y, r + 1.6, 0, TAU); c.fill(); c.fillStyle = '#fffbe6'; c.beginPath(); c.arc(x, y, r * 0.6, 0, TAU); c.fill(); }
    // serpih cahaya yang terangkat dari peti
    if (sinar > 0) for (let i = 0; i < 18; i++) { const v = (t * (0.24 + (i % 5) * 0.035) + i * 0.137) % 1, x = px + (((i * 61) % 37) / 37 - 0.5) * (110 + v * 130) + Math.sin(t * 1.3 + i) * 8, y = -T - v * 250; c.globalAlpha = Math.sin(v * Math.PI) * 0.9 * sinar; c.fillStyle = i % 3 ? color : core; const r = 1.4 + (i * 17 % 5) * 0.5; c.fill(poly([[x, y - r * 1.9], [x + r, y], [x, y + r * 1.9], [x - r, y]])); } c.globalAlpha = 1;
    if (tumbuh > 0 && tumbuh < 1) { c.strokeStyle = '#ffcf5a'; c.lineWidth = 7 * (1 - tumbuh); c.beginPath(); c.ellipse(hx, -112, 60 + tumbuh * 110, 60 + tumbuh * 110, 0, 0, TAU); c.stroke(); }
    if (this.kilat && kejut > 0.02) { c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(0.55, kejut * 0.42); c.fillStyle = core; c.fillRect(0, 0, pw, ph); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  }
}
