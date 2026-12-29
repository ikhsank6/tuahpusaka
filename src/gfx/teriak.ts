import { TAU, clamp, easeOut, easeOutBack, lerp, mix } from '../core/math.ts';
import { AJIAN } from '../game/data.ts';
import { lajurParang } from './batik.ts';
import { INK } from './ink.ts';

type C2 = CanvasRenderingContext2D;
/** Nama jurus: Latin, aksara Jawa, warna. */
export interface Seru { latin: string; aksara: string; color: string; core: string; size?: number; y?: number }
export const SERU: Record<string, Seru> = {
  aji1: { latin: 'SEGARA GENI', aksara: 'ꦱꦼꦒꦫꦒꦼꦤꦶ', color: AJIAN[1].color, size: 0.74, y: 163, core: '#fff0b0' },
  aji2: { latin: 'BRAJAMUSTI', aksara: 'ꦧꦿꦗꦩꦸꦱ꧀ꦠꦶ', color: AJIAN[2].color, size: 0.74, y: 163, core: '#fffbe0' },
  aji3: { latin: 'LEMBU SEKILAN', aksara: 'ꦊꦩ꧀ꦧꦸꦱꦼꦏꦶꦭꦤ꧀', color: AJIAN[3].color, size: 0.74, y: 163, core: '#ffffff' },
  aji5: { latin: 'RENGKAH GUNUNG', aksara: 'ꦉꦁꦏꦃꦒꦸꦤꦸꦁ', color: '#e08a42', size: 0.7, y: 163, core: '#ffeccb' },
  aji6: { latin: 'HALIMUN', aksara: 'ꦲꦭꦶꦩꦸꦤ꧀', color: '#8fb9c6', size: 0.78, y: 163, core: '#ffffff' },
  aji7: { latin: 'MLIWIS PUTIH', aksara: 'ꦩ꧀ꦭꦶꦮꦶꦱ꧀ꦥꦸꦠꦶꦃ', color: '#8fb4ea', size: 0.74, y: 163, core: '#ffffff' },
  aji8: { latin: 'LEBUR SAKETI', aksara: 'ꦊꦧꦸꦂꦱꦏꦼꦠꦶ', color: AJIAN[8].color, size: 0.74, y: 163, core: '#fff3da' },
  aji9: { latin: 'NGROGOH SUKMA', aksara: 'ꦔꦿꦺꦴꦒꦺꦴꦃꦱꦸꦏ꧀ꦩ', color: '#4fc6ee', size: 0.72, y: 163, core: '#f2fdff' },
  aji10: { latin: 'AJI GINENG', aksara: 'ꦲꦗꦶꦒꦶꦤꦼꦁ', color: '#9dc43a', size: 0.76, y: 163, core: '#fbffd8' },
  aji11: { latin: 'DASENDRIA', aksara: 'ꦢꦱꦺꦤ꧀ꦢꦿꦶꦪ', color: '#b46ff0', core: '#fff0c2' },
  aji12: { latin: 'BAYU BAJRA', aksara: 'ꦧꦪꦸꦧꦗꦿ', color: AJIAN[12].color, size: 0.74, y: 163, core: '#ffffff' },
  aji13: { latin: 'BALASEWU', aksara: 'ꦧꦭꦱꦺꦮꦸ', color: AJIAN[13].color, size: 0.76, y: 163, core: '#fff7e6' },
  aji14: { latin: 'TAMENG WAJA', aksara: 'ꦠꦩꦼꦁꦮꦗ', color: AJIAN[14].color, size: 0.74, y: 163, core: '#ffffff' },
  aji15: { latin: 'TELAGA BATU', aksara: 'ꦠꦼꦭꦒꦧꦠꦸ', color: AJIAN[15].color, size: 0.74, y: 163, core: '#f0fffb' },
  aji16: { latin: 'GENTA DONYA', aksara: 'ꦒꦼꦤ꧀ꦠꦢꦺꦴꦚ', color: '#f2b632', size: 0.74, y: 163, core: '#fffbe0' },
  aji18: { latin: 'PETIR SILIWANGI', aksara: 'ꦥꦼꦠꦶꦂꦱꦶꦭꦶꦮꦔꦶ', color: AJIAN[18].color, size: 0.68, y: 163, core: '#fffbe0' },
  aji19: { latin: 'SABDA AKSARA', aksara: 'ꦱꦧ꧀ꦢꦲꦏ꧀ꦱꦫ', color: AJIAN[19].color, size: 0.74, y: 163, core: '#f4f5ff' },
  kebal: { latin: 'ILMU KEBAL', aksara: 'ꦲꦶꦭ꧀ꦩꦸꦏꦼꦧꦭ꧀', color: '#ff6fbf', core: '#fff0fa', size: 0.8 },
  panggil: { latin: 'PANGGIL LASKAR', aksara: 'ꦥꦁꦒꦶꦭ꧀ꦭꦱ꧀ꦏꦂ', color: '#d8382f', core: '#ffe9c0', size: 0.74 },
  puting: { latin: 'PUTING BELIUNG', aksara: 'ꦥꦸꦠꦶꦁꦧꦼꦭꦶꦪꦸꦁ', color: '#ff9a3c', size: 0.62, y: 150, core: '#fff6dc' },
  sundul: { latin: 'SUNDUL LANGIT', aksara: 'ꦱꦸꦤ꧀ꦢꦸꦭ꧀ꦭꦔꦶꦠ꧀', color: '#ff9a3c', size: 0.62, y: 150, core: '#fff6dc' },
  purnama: { latin: 'TEBAS PURNAMA', aksara: 'ꦠꦼꦧꦱ꧀ꦥꦸꦂꦤꦩ', color: '#ff9a3c', size: 0.62, y: 150, core: '#fff6dc' },
  kitiran: { latin: 'KITIRAN', aksara: 'ꦏꦶꦠꦶꦫꦤ꧀', color: '#ff9a3c', size: 0.66, y: 150, core: '#fff6dc' },
  dodge: { latin: 'SAIPI ANGIN', aksara: 'ꦱꦻꦥꦶꦲꦔꦶꦤ꧀', color: '#6fdcff', core: '#ffffff', size: 0.72 },
  revive: { latin: 'PANCASONA', aksara: 'ꦥꦚ꧀ꦕꦱꦺꦴꦤ', color: '#9be86a', core: '#fdffd8' },
  wave: { latin: 'KOBARAN DENDAM', aksara: 'ꦏꦺꦴꦧꦫꦤ꧀ꦢꦼꦤ꧀ꦢꦩ꧀', color: '#ff3b2f', core: '#ffd9b8', size: 0.8 },
  tujuh: { latin: 'TUJUH KERIS', aksara: 'ꦠꦸꦗꦸꦃꦏꦼꦫꦶꦱ꧀', color: '#ff3b2f', core: '#ffd9b8', size: 0.8 },
  maung: { latin: 'MAUNG BODAS', aksara: 'ꦩꦲꦸꦁꦧꦺꦴꦢꦱ꧀', color: '#ffc02e', core: '#fffbe0', size: 0.8 },
  cakar: { latin: 'CAKAR MAUNG', aksara: 'ꦕꦏꦂꦩꦲꦸꦁ', color: '#ffc02e', core: '#fffbe0', size: 0.8 },
  hujan: { latin: 'HUJAN TOMBAK', aksara: 'ꦲꦸꦗꦤ꧀ꦠꦺꦴꦩ꧀ꦧꦏ꧀', color: '#4fc3ff', core: '#ffffff', size: 0.8 },
  kuda: { latin: 'KUDA BETINA', aksara: 'ꦏꦸꦢꦧꦼꦠꦶꦤ', color: '#4fc3ff', core: '#ffffff', size: 0.8 },
  sumpah: { latin: 'SUMPAH PALAPA', aksara: 'ꦱꦸꦩ꧀ꦥꦃꦥꦭꦥ', color: '#1fb89a', core: '#fff3c0', size: 0.8 },
  laskar: { latin: 'BHAYANGKARA', aksara: 'ꦧꦪꦁꦏꦫ', color: '#1fb89a', core: '#fff3c0', size: 0.8 },
  gelap: { latin: 'GELAP NGAMPAR', aksara: 'ꦒꦼꦭꦥ꧀ꦔꦩ꧀ꦥꦂ', color: '#1fb89a', core: '#fff3c0', size: 0.76 },
  sirna: { latin: 'SIRNA', aksara: 'ꦱꦶꦂꦤ', color: '#ff5f86', core: '#ffe9ee', size: 0.84 },
  tawa: { latin: 'TAWA MERAPI', aksara: 'ꦠꦮꦩꦼꦫꦥꦶ', color: '#ff5f86', core: '#ffe9ee', size: 0.8 },
  bara: { latin: 'SEMBUR BARA', aksara: 'ꦱꦼꦩ꧀ꦧꦸꦂꦧꦫ', color: '#ff5f86', core: '#ffe9ee', size: 0.8 },
  arwah: { latin: 'PANGGIL ARWAH', aksara: 'ꦥꦁꦒꦶꦭ꧀ꦲꦂꦮꦃ', color: '#ff5f86', core: '#ffe9ee', size: 0.76 },
  bangkit: { latin: 'MENOLAK MATI', aksara: 'ꦩꦼꦤꦺꦴꦭꦏ꧀ꦩꦠꦶ', color: '#ff5f86', core: '#ffe9ee', size: 0.78 },
  labuh: { latin: 'KAIN AJI SAKA', aksara: 'ꦏꦲꦶꦤ꧀ꦲꦗꦶꦱꦏ', color: '#ffcf5a', core: '#fffbe0', size: 0.76 },
  santap: { latin: 'SANTAP', aksara: 'ꦱꦤ꧀ꦠꦥ꧀', color: '#f0915a', core: '#ffeedd', size: 0.84 },
  periuk: { latin: 'PERIUK DAPUR', aksara: 'ꦥꦼꦫꦶꦪꦸꦏ꧀ꦢꦥꦸꦂ', color: '#f0915a', core: '#ffeedd', size: 0.76 },
  selam: { latin: 'SELAM', aksara: 'ꦱꦼꦭꦩ꧀', color: '#4fb8c4', core: '#f0ffff', size: 0.84 },
  ekor: { latin: 'SABETAN EKOR', aksara: 'ꦱꦧꦼꦠꦤ꧀ꦲꦺꦏꦺꦴꦂ', color: '#4fb8c4', core: '#f0ffff', size: 0.76 },
  ombak: { latin: 'OMBAK KIDUL', aksara: 'ꦲꦺꦴꦩ꧀ꦧꦏ꧀ꦏꦶꦢꦸꦭ꧀', color: '#4fb8c4', core: '#f0ffff', size: 0.78 },
  crows: { latin: 'GAGAK KOBER', aksara: 'ꦒꦒꦏ꧀ꦏꦺꦴꦧꦼꦂ', color: '#a35bff', core: '#f1dcff', size: 0.8 },
  rimang: { latin: 'GAGAK RIMANG', aksara: 'ꦒꦒꦏ꧀ꦫꦶꦩꦁ', color: '#a35bff', core: '#f1dcff', size: 0.8 },
};

/** Tokoh merapal ajiannya sendiri: namanya diserukan sama seperti saat pemain memakainya. */
for (const [k, id] of [['rengkah', 5], ['halimun', 6], ['sukma', 9], ['dasa', 11], ['genta', 16], ['sabda', 19]] as const) SERU[k] = { ...SERU[`aji${id}`]!, size: 0.74 };

interface Word { x: number; y: number; s: string; color: string; size: number; rot: number; t: number; life: number; j: number[] }
interface Band { d: Seru; t: number; life: number; drop: { x: number; y: number; r: number }[] }

/** Satu huruf efek: garis luar terang, tinta tebal, isi bergradasi. */
export function glyph(c: C2, ch: string, z: number, color: string, core: string, rim: number, tepi = '#fff') {
  c.lineJoin = 'round'; if (rim > 0) { c.strokeStyle = tepi; c.lineWidth = z * 0.3 * rim; c.strokeText(ch, 0, 0); } c.strokeStyle = INK; c.lineWidth = z * 0.19; c.strokeText(ch, 0, 0);
  const g = c.createLinearGradient(0, -z * 0.82, 0, z * 0.08); g.addColorStop(0, core); g.addColorStop(0.46, core); g.addColorStop(0.54, color); g.addColorStop(1, color); c.fillStyle = g; c.fillText(ch, 0, 0);
}

/** Bintang benturan bergerigi di belakang bunyi yang keras, seperti bingkai pukulan di manga. */
function ledakan(c: C2, rx: number, ry: number, y: number, j: number[], color: string) {
  const bentuk = (k: number) => { c.beginPath(); for (let i = 0; i < 28; i++) { const a = (i / 28) * TAU, r = i % 2 ? 0.72 : 1.08 + Math.abs(j[i % j.length]!) * 0.7; c.lineTo(Math.cos(a) * rx * r * k, y + Math.sin(a) * ry * r * k); } c.closePath(); };
  c.lineJoin = 'round'; bentuk(1); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.fillStyle = '#fffdf2'; c.fill(); bentuk(0.66); c.fillStyle = color; c.globalAlpha *= 0.55; c.fill();
}

/** Teks jurus ala gim Jepang: nama ajian di sapuan tinta, dan bunyi komik di titik benturan. */
export class Teriak {
  private words: Word[] = []; private band: Band | null = null; private last = new Map<string, number>(); private now = 0;

  /** Nama jurus sedang terpampang. */
  get tampil() { return this.band !== null; }
  clear() { this.words = []; this.band = null; this.last.clear(); }
  /** Bunyi komik di dunia; `key` menahan bunyi sejenis supaya layar tidak penuh huruf. */
  word(key: string, x: number, y: number, s: string, color: string, size = 54, gap = 0.3) {
    if (this.now - (this.last.get(key) ?? -9) < gap) return;
    const near = (w: Word) => w.t < 0.36 && Math.abs(w.x - x) < (w.size + size) * 1.7 && Math.abs(w.y - y) < (w.size + size) * 0.9; // satu titik, satu teriakan: yang terbesar menang
    if (this.words.some((w) => near(w) && w.size >= size)) return; this.words = this.words.filter((w) => !near(w)); this.last.set(key, this.now);
    this.words.push({ x, y, s, color, size, rot: (Math.random() - 0.5) * 0.34 - 0.06, t: 0, life: 0.62, j: [...s].map(() => Math.random() - 0.5) }); if (this.words.length > 7) this.words.shift();
  }
  /** `gap`: nama yang sama tidak diserukan lagi sebelum sekian detik, dan tidak memotong nama ajian yang masih tampil. */
  name(key: string, gap = 0) {
    const d = SERU[key]; if (!d || (gap && (this.now - (this.last.get(key) ?? -99) < gap || (this.band && this.band.t < 0.7)))) return; this.last.set(key, this.now);
    this.band = { d, t: 0, life: 1.15, drop: Array.from({ length: 22 }, () => ({ x: (Math.random() - 0.5) * 1.15, y: (Math.random() - 0.5) * 2.5, r: 2 + Math.random() ** 3 * 13 })) };
  }
  update(dt: number) { this.now += dt; for (const w of this.words) w.t += dt; this.words = this.words.filter((w) => w.t < w.life); if (this.band && (this.band.t += dt) > this.band.life) this.band = null; }

  world(c: C2) {
    for (const w of this.words) {
      const k = w.t < 0.1 ? lerp(0.35, 1.22, easeOut(w.t / 0.1)) : 1 + 0.22 * Math.exp(-(w.t - 0.1) * 16), out = clamp((w.life - w.t) * 7, 0, 1); c.save(); c.translate(w.x, w.y - w.t * 34); c.rotate(w.rot); c.scale(k, k); c.transform(1, 0, -0.14, 1, 0, 0); c.globalAlpha = out; c.font = `${w.size}px "Reggae One"`; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      const ls = [...w.s], ws = ls.map((q) => c.measureText(q).width * 0.95), all = ws.reduce((a, b) => a + b, 0); let x = -all / 2;
      if (w.size >= 58 && w.t < 0.26) { c.save(); c.globalAlpha = out * clamp((0.26 - w.t) * 9, 0, 1); ledakan(c, all * 0.62 + 24, w.size * 0.94, w.size * -0.3, w.j, w.color); c.restore(); }
      ls.forEach((q, i) => { c.save(); c.translate(x + ws[i]! / 2, w.j[i]! * w.size * 0.26); c.rotate(w.j[i]! * 0.3); const z = 1 + w.j[i]! * 0.26 + (i === ls.length - 1 ? 0.12 : 0); c.scale(z, z); glyph(c, q, w.size, w.color, '#fffdf2', 0.8, '#fff8e4'); c.restore(); x += ws[i]!; }); c.restore();
    }
  }

  /** `view` adalah bagian lebar layar yang tampak, supaya nama jurus tetap utuh di ponsel tegak. */
  screen(c: C2, view: number) {
    const b = this.band; if (!b) return; const { d, t } = b, out = clamp((t - b.life + 0.2) / 0.2, 0, 1), s = (d.size ?? 1) * Math.min(1, view * 1.12);
    c.save(); c.translate(640, (d.y ?? 206) + 62) /* di bawah panel nyawa */; c.scale(s, s); c.rotate(-0.075);
    if (!out) this.nama(c, d, b, t);
    else for (const sisi of [-1, 1]) { // ditebas miring: dua belahan bergeser berlawanan lalu hilang
      c.save(); c.globalAlpha = 1 - out ** 2; c.translate(sisi * out * out * 150, -sisi * out * out * 34); c.beginPath(); c.moveTo(-1400, 60); c.lineTo(1400, -60); c.lineTo(1400, sisi * -500); c.lineTo(-1400, sisi * -500); c.closePath(); c.clip(); this.nama(c, d, b, t); c.restore();
    }
    if (out) { c.globalAlpha = 1 - out; c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-760, 34); c.lineTo(0, -5 * (1 - out)); c.lineTo(760, -34); c.lineTo(0, 5 * (1 - out)); c.fill(); }
    c.restore();
  }

  private nama(c: C2, d: Seru, b: Band, t: number) {
    const z = 108; c.font = `${z}px "Reggae One"`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const ls = [...d.latin], ws = ls.map((q) => (q === ' ' ? 34 : c.measureText(q).width + 3)), all = ws.reduce((a, q) => a + q, 0), W = all / 2, grow = easeOut(clamp(t * 6, 0, 1)), L = -W - 96, P = W + 128;
    // bayangan tinta tembus pandang di belakang huruf, memudar di kedua ujung
    const g = c.createLinearGradient(L - 60, 0, P + 60, 0); g.addColorStop(0, 'rgba(14,8,20,0)'); g.addColorStop(0.2, 'rgba(14,8,20,.66)'); g.addColorStop(0.8, 'rgba(14,8,20,.66)'); g.addColorStop(1, 'rgba(14,8,20,0)'); c.fillStyle = g; const x1 = lerp(L - 60, P + 60, grow); c.beginPath(); c.moveTo(L - 40, 46); c.lineTo(L + 14, -74); c.lineTo(x1, -74); c.lineTo(x1 - 54, 46); c.fill();
    // garis laju di sekitar huruf, habis dalam sepertiga detik
    const laju = clamp((0.36 - t) * 6, 0, 1); if (laju > 0) { c.save(); c.globalAlpha *= laju * 0.9; c.fillStyle = '#fff'; for (const [i, q] of b.drop.entries()) { const y = q.y * 74, x = W * (1.3 - t * 5.4) + q.x * W, p = 190 + (i % 5) * 90; c.beginPath(); c.moveTo(x - p, y); c.lineTo(x + p * 0.4, y - 1.6 - (i % 3)); c.lineTo(x + p * 0.4, y + 1.6 + (i % 3)); c.fill(); } c.restore(); }
    // selendang batik parang: runcing di kiri, melebar, lalu lancip lagi di kanan
    c.save(); c.beginPath(); c.rect(L - 10, 0, (P - L + 90) * grow, 120); c.clip(); const kain = (e: number) => { c.beginPath(); c.moveTo(L - e * 5, 66); c.quadraticCurveTo(-W * 0.5, 42 - e, W * 0.4, 45 - e); c.lineTo(P + 66 + e * 5, 38 - e * 0.3); c.quadraticCurveTo(P - 30, 80 + e, W * 0.3, 80 + e); c.quadraticCurveTo(-W * 0.6, 80 + e, L - e * 5, 66); c.closePath(); };
    c.fillStyle = INK; kain(9); c.fill(); c.fillStyle = '#ffcf5a'; kain(4); c.fill(); kain(0); c.clip(); c.translate(0, 62); lajurParang(c, L, P + 70, t * 90, mix(d.color, '#12081a', 0.72), d.color, mix(d.color, '#12081a', 0.45), '#fff6da'); c.restore();
    // huruf menghentak satu per satu; bayangan bekasnya menyusul dari kanan
    let x = -W; ls.forEach((q, i) => {
      const u = clamp((t - 0.05 - i * 0.026) / 0.12, 0, 1); if (u > 0 && q !== ' ') {
        const zz = z * (i === 0 || ls[i - 1] === ' ' ? 1.2 : 1); c.save(); c.translate(x + ws[i]! / 2, 34 + (i % 2 ? -3 : 3)); c.transform(1, 0, -0.17, 1, 0, 0); c.font = `${zz}px "Reggae One"`;
        if (u < 1) { c.save(); c.globalAlpha *= 0.35 * (1 - u); c.translate((1 - u) * 190, 0); c.fillStyle = d.color; c.fillText(q, 0, 0); c.restore(); }
        const k = lerp(2.5, 1, easeOutBack(u)); c.scale(k, k); c.globalAlpha *= Math.min(1, u * 2); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = zz * 0.27; for (let e = 9; e > 0; e -= 3) c.strokeText(q, e * 0.7, e); glyph(c, q, zz, d.color, d.core, 0.88, mix(d.color, '#ffffff', 0.62)); c.restore();
      } x += ws[i]!;
    });
    // kilat menyapu dari huruf pertama ke terakhir
    const v = (t - 0.3) / 0.26; if (v > 0 && v < 1) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(lerp(-W, W + 30, v), -46 + v * -8); c.globalAlpha *= Math.sin(v * Math.PI); c.fillStyle = '#fff'; for (const [a, r] of [[1, 78], [0, 46]] as const) { c.beginPath(); c.moveTo(a ? -r : 0, a ? 0 : -r); c.quadraticCurveTo(0, 0, a ? 0 : r * 0.16, a ? -5 : 0); c.quadraticCurveTo(0, 0, a ? r : 0, a ? 0 : r); c.quadraticCurveTo(0, 0, a ? 0 : -r * 0.16, a ? 5 : 0); c.quadraticCurveTo(0, 0, a ? -r : 0, a ? 0 : -r); c.fill(); } c.restore(); }
    const ka = clamp((t - 0.24) * 6, 0, 1); if (ka > 0) { c.save(); c.globalAlpha *= ka; c.font = '600 42px "Noto Sans Javanese"'; c.textAlign = 'left'; /* sisi kanan milik tombol ajian dan kata bunyi */ c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 11; c.strokeText(d.aksara, -W - 6 - (1 - ka) * 40, 122); c.fillStyle = d.core; c.fillText(d.aksara, -W - 6 - (1 - ka) * 40, 122); c.restore(); }
  }
}
