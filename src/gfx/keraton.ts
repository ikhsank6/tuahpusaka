import { clamp, lerp, range, rng, smooth, type Rng } from '../core/math.ts';
import type { Stage } from '../game/stages.ts';
import { FAJAR, alfa, candiBentar, kanvas, nyiur, paduraksa, pendapa, pola, surya, tembok, tumpang, umbul, type Bahan } from './bangunan.ts';
import { FIRE, flame } from './fx.ts';
import { cel, mat } from './ink.ts';
import { palette, type Layer, type Prop, type Scenery } from './scenery.ts';

type C2 = CanvasRenderingContext2D;
const W0 = 1280, H0 = 720;

// ───────────── panorama layar judul: keraton saat fajar
const acak = (() => { const r = rng(7), t = new Float32Array(65536); for (let i = 0; i < 65536; i++) t[i] = r(); return t; })();
const derau = (x: number, y: number) => { const i = Math.floor(x), j = Math.floor(y), u = smooth(x - i), v = smooth(y - j), a = (p: number, q: number) => acak[(p & 255) + ((q & 255) << 8)]!; return lerp(lerp(a(i, j), a(i + 1, j), u), lerp(a(i, j + 1), a(i + 1, j + 1), u), v); };
const fbm = (x: number, y: number, n = 5) => { let s = 0, a = 0.5; for (let i = 0; i < n; i++) { s += a * derau(x, y); x = x * 2.03 + 17.1; y = y * 2.03 + 9.2; a *= 0.5; } return s; };
const RGB = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] as const; };
const tangga = (v: number, a: number, b: number) => smooth(clamp((v - a) / (b - a), 0, 1));

/** Langit fajar dihitung per piksel: lapisan awan menurut perspektif, sisi bawahnya menyala ke arah matahari. */
function langit(sx: number, sy: number): HTMLCanvasElement {
  const W = 512, H = 288, [img, c] = kanvas(W, H, 1), d = c.createImageData(W, H), G = [[0, '#160f34'], [0.24, '#3d1f58'], [0.44, '#8e3558'], [0.6, '#e06a45'], [0.73, '#ffb159'], [0.84, '#ffe0a0'], [1, '#ffe9bd']].map(([o, h]) => [o as number, RGB(h as string)] as const), bayang = RGB('#3a1c48'), terang = RGB('#ffd9a0'), bara = RGB('#ff7a45');
  for (let y = 0; y < H; y++) { const v = y / H; let k = 0; while (k < G.length - 2 && v > G[k + 1]![0]) k++; const [o0, a0] = G[k]!, [o1, a1] = G[k + 1]!, q = clamp((v - o0) / (o1 - o0), 0, 1), jauh = 1 / (0.86 - v * 0.98 + 0.09);
    for (let x = 0; x < W; x++) { const u = x / W, dx = (u - sx) * 1.78, dy = v - sy, r = Math.hypot(dx, dy), X = (u - 0.5) * jauh * 1.5 + 4, Y = jauh * 1.9; const i = (y * W + x) * 4, m = v < 0.86 ? fbm(X * 1.25 + fbm(X, Y, 2) * 0.8, Y * 1.6) : 0, n = m ? fbm(X * 1.25 + 0.16 * clamp((sx - u) * 7, -1, 1) + fbm(X, Y, 2) * 0.8, Y * 1.6 + 0.2, 4) : 0, awan = tangga(m, 0.4, 0.6) * tangga(0.88 - v, 0, 0.14) * 0.96, sinar = clamp((m - n) * 4.4 + 0.34, 0, 1), dekat = Math.exp(-r * 2.3), pijar = Math.exp(-r * 7) * 0.9 + Math.exp(-r * 2.6) * 0.34;
      for (let ch = 0; ch < 3; ch++) { let s = lerp(a0[ch]!, a1[ch]!, q); const w = lerp(bayang[ch]!, lerp(bara[ch]!, terang[ch]!, dekat), sinar * (0.4 + dekat * 0.75)); s = lerp(s, w, awan); s += pijar * [255, 196, 120][ch]! * (1 - awan * 0.4); d.data[i + ch] = Math.min(255, s); } d.data[i + 3] = 255; } }
  c.putImageData(d, 0, 0); const [besar, g] = kanvas(W0, H0, 1); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, W0, H0); return besar;
}
/** Gunung api kerucut dengan alur lereng, diterangi dari sisi matahari. */
function gunung(c: C2, px: number, py: number, gy: number, lebar: number, arah: number, gelap: string, terang: string, kabut: string, benih: number) {
  const s = 0.6, w = Math.round(lebar * 2 * s), h = Math.round((gy - py) * s), [img, g] = kanvas(w, h, 1), d = g.createImageData(w, h), a = RGB(gelap), b = RGB(terang), k = RGB(kabut);
  for (let y = 0; y < h; y++) { const v = y / h, L = (0.035 + 0.965 * v ** 1.55) * w * 0.5; for (let x = 0; x < w; x++) { const o = x - w / 2, e = L + (derau(y * 0.09 + benih, o < 0 ? 3 : 9) - 0.5) * 9 * v; if (Math.abs(o) > e || (y < 5 && Math.abs(o) < L * 0.7 && y < 3 + derau(x * 0.3, benih) * 4)) continue; const u = o / e, al = fbm(u * 5 + benih + v * 1.1, v * 3.4, 4), al2 = fbm((u + 0.045 * arah) * 5 + benih + v * 1.1, v * 3.4, 4), t = clamp(0.34 + u * arah * 0.62 + (al - al2) * 2.6, 0, 1), f = 0.16 + tangga(v, 0.25, 1) * 0.76, i = (y * w + x) * 4; for (let q = 0; q < 3; q++) d.data[i + q] = lerp(lerp(a[q]!, b[q]!, t), k[q]!, f); d.data[i + 3] = 255 * clamp((e - Math.abs(o)) * 0.9, 0, 1); } }
  g.putImageData(d, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(img, px - lebar, py, lebar * 2, gy - py);
}
/** Layar judul: berdiri di teras keraton, matahari terbit di balik gapura, kolam memantulkan semuanya. */
export class Keraton {
  sky: HTMLCanvasElement; layers: Layer[] = []; fore: Layer; props: Prop[] = []; readonly stage: Stage; readonly p: Scenery['p']; private s: number; private potong = new Map<number, HTMLCanvasElement>();
  constructor(stage: Stage, s: number) {
    this.stage = stage; this.s = s; const b = FAJAR; this.p = { ...palette('gelanggang'), grade: { tint: [1.04, 0.99, 0.97], lift: [0.012, 0.003, 0.016], sat: 1.08, vig: 0.42, bloom: 0.9 }, ambient: 'ember', kabut: 'rgba(255,190,140,.2)' }; this.sky = langit(0.78, 0.5);
    { const c = this.sky.getContext('2d')!; const g = c.createRadialGradient(998, 352, 0, 998, 352, 62); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.8, '#fff3c8'); g.addColorStop(1, 'rgba(255,230,160,0)'); c.fillStyle = g; c.fillRect(930, 290, 140, 130); }
    const lapis = (par: number, w: number, sk: number, f: (c: C2, X: (sx: number) => number, r: Rng) => void) => { const [img, c] = kanvas(w, H0, sk), z = 1 + 0.24 * par; f(c, (sx) => (sx - 640 * (1 - z)) / z + 620 * par, rng(par * 1000 | 0)); this.layers.push({ img, par, w, y: 0 }); };
    lapis(0.05, 1700, 1, (c, X) => { gunung(c, X(1420), 330, 560, 420, -1, '#4a2450', '#c06a62', '#f0a070', 4); gunung(c, X(640), 196, 566, 620, 1, '#3a1d4a', '#d0705c', '#f2a672', 1); const g = c.createLinearGradient(0, 430, 0, 580); g.addColorStop(0, 'rgba(255,176,116,0)'); g.addColorStop(1, 'rgba(255,196,140,.95)'); c.fillStyle = g; c.fillRect(0, 430, 1700, 160); });
    // kota raja di kejauhan
    lapis(0.14, 1800, 1, (c, X, r) => { const j: Bahan = { bata: ['#8a4650', '#a45a56', '#c0745e'], rim: '#ffd9a0', atap: ['#7a3e52', '#b0645c'], emas: '#ffe2a0', lampu: '#ffd68a', bayang: '#6a3450' }; for (let i = 0; i < 26; i++) nyiur(c, r, r() * 1800, 556, range(r, 70, 130), '#9a5660', '#ffc890'); tembok(c, -20, 1820, 560, 34, j, 0, 90); for (const [x, w, n] of [[90, 120, 3], [260, 150, 4], [420, 110, 2], [600, 130, 3], [760, 170, 5], [1180, 150, 4], [1300, 120, 3]] as const) tumpang(c, X(x), 552, w, n, j, x < 990 ? 1 : -1); for (const [x, w] of [[340, 160], [690, 170], [1240, 180]] as const) pendapa(c, X(x), 556, w, j, x < 990 ? 1 : -1); const g = c.createLinearGradient(0, 400, 0, 566); g.addColorStop(0, 'rgba(255,186,128,.1)'); g.addColorStop(1, 'rgba(255,200,146,.8)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, 380, 1800, 200); });
    // gapura utama, tembok keliling, dan bayangannya di kolam
    lapis(0.3, 1900, s, (c, X, r) => {
      const air = 536; for (const x of [560, 640, 1220, 1290, 90]) nyiur(c, r, X(x), air - 60, range(r, 150, 220), '#54263a', '#ffb070'); tumpang(c, X(740), air - 40, 190, 3, b, 1); tumpang(c, X(1200), air - 40, 210, 4, b, -1); tembok(c, -10, X(998) - 120, air, 92, b, 1, 128); tembok(c, X(998) + 120, 1910, air, 92, b, -1, 128); pendapa(c, X(430), air - 70, 300, b, 1); paduraksa(c, X(998), air, 402, b, 1, '#fff2c4');
      const z = c.canvas.width / 1900, g = c.createLinearGradient(0, air, 0, 640); g.addColorStop(0, '#ffb870'); g.addColorStop(0.3, '#c0605a'); g.addColorStop(1, '#3a1a3c'); c.fillStyle = g; c.fillRect(0, air, 1900, 200); c.save(); c.globalAlpha = 0.62; for (let y = 0; y < 90; y++) { const o = Math.sin(y * 1.7) * y * 0.05 + Math.sin(y * 0.6) * y * 0.04; c.drawImage(c.canvas, 0, (air - y * 3.4 - 3.4) * z, c.canvas.width, 3.4 * z, o, air + y, 1900, 1.2); } c.restore(); c.fillStyle = alfa(b.bayang, 0.55); c.fillRect(0, air, 1900, 3);
      for (let i = 0; i < 120; i++) { const y = air + 5 + r() ** 1.3 * 80, w = range(r, 10, 70) * (0.4 + (y - air) / 60), x = r() < 0.4 ? X(998) + range(r, -90, 90) : r() * 1900; c.fillStyle = `rgba(255,226,160,${range(r, 0.12, 0.5)})`; c.fillRect(x - w / 2, y, w, 1.3); }
    });
    // paruh candi bentar yang membingkai panggung
    lapis(0.6, 2300, s, (c, X) => { candiBentar(c, X(556), 604, 610, -1, b, 1); candiBentar(c, X(1128), 604, 600, 1, b, -1); });
    { const [img, c] = kanvas(2400, H0, 0.5), r = rng(5), z = 1 + 0.24 * 1.32, X = (sx: number) => (sx - 640 * (1 - z)) / z + 620 * 1.32; c.filter = 'blur(2px)'; for (const [x, a0] of [[1290, -2.4], [1240, -2.0], [-10, -0.8]] as const) for (let i = 0; i < 26; i++) { const a = a0 + range(r, -0.6, 0.6), l = range(r, 60, 150), ox = X(x) + range(r, -50, 50); c.fillStyle = i % 4 ? '#170a1a' : '#4a1f2c'; c.save(); c.translate(ox, 700 + range(r, -6, 20)); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -l * 0.16, l, 0); c.quadraticCurveTo(l * 0.5, l * 0.16, 0, 0); c.fill(); c.restore(); } this.fore = { img, par: 1.32, w: 2400, y: 0 }; }
    const obor = (c: C2, t: number) => { cel(c, new Path2D('M-22,8 L-16,-14 L-10,-70 L-16,-84 L16,-84 L10,-70 L16,-14 L22,8Z'), mat('#a4685a', '#3c1c2a'), 2.2, -4, -4); cel(c, new Path2D('M-26,-84 L26,-84 L18,-106 L-18,-106Z'), mat('#ffcf6a', '#8a4a1e'), 2, -2, -4); c.save(); c.translate(0, -104); flame(c, 78, t, 2.1, FIRE); c.restore(); };
    this.props.push({ x: 470, draw: umbul('#c8322c', '#6a1420'), back: true }, { x: 958, draw: obor, light: { y: -140, r: 230, c: 'rgba(255,160,70,.5)' }, back: true }, { x: 1060, draw: umbul('#c8322c', '#6a1420'), back: true }, { x: 560, draw: obor, light: { y: -140, r: 210, c: 'rgba(255,160,70,.4)' }, back: true });
  }
  /** Teras batu berukir di bawah kaki penjaga. */
  ground(i: number): HTMLCanvasElement {
    let img = this.potong.get(i); if (img) return img; const [cv, c] = kanvas(680, 340, this.s), r = rng(i * 31 + 3), b = FAJAR; img = cv; this.potong.set(i, img); c.translate(20, 0);
    let g = c.createLinearGradient(0, 84, 0, 112); g.addColorStop(0, '#f0a468'); g.addColorStop(0.35, '#b4685a'); g.addColorStop(1, '#6a3646'); c.fillStyle = g; c.fillRect(-20, 84, 680, 28); for (let x = -20; x < 660; x += 80) { c.fillStyle = `rgba(255,214,150,${range(r, 0.05, 0.3)})`; c.fillRect(x + 2, 86, 76, 9); c.fillStyle = alfa(b.bayang, 0.6); c.beginPath(); c.moveTo(x, 84); c.lineTo(x + 2, 84); c.lineTo(x - 6, 112); c.lineTo(x - 9, 112); c.fill(); }
    c.fillStyle = '#ffd9a0'; c.fillRect(-20, 84, 680, 1.8); c.fillStyle = '#3c1c30'; c.fillRect(-20, 112, 680, 230); c.save(); c.translate(0, 118); c.fillStyle = pola(c, b); c.globalAlpha = 0.55; c.fillRect(-20, 0, 680, 222); c.restore(); c.fillStyle = '#8a4a48'; c.fillRect(-20, 112, 680, 9); c.fillStyle = 'rgba(255,190,120,.5)'; c.fillRect(-20, 112, 680, 1.6);
    for (let x = -40; x < 680; x += 40) { c.fillStyle = '#9a5650'; c.beginPath(); c.moveTo(x + 3, 122); c.lineTo(x + 37, 122); c.lineTo(x + 20, 146); c.fill(); c.fillStyle = '#5a2c3a'; c.beginPath(); c.moveTo(x + 12, 124); c.lineTo(x + 28, 124); c.lineTo(x + 20, 136); c.fill(); } for (let x = 80; x < 640; x += 160) surya(c, x, 172, 20, b);
    g = c.createLinearGradient(0, 112, 0, 290); g.addColorStop(0, 'rgba(20,8,24,.1)'); g.addColorStop(1, 'rgba(14,6,20,.94)'); c.fillStyle = g; c.fillRect(-20, 112, 680, 230); return img;
  }
  platform() { /* teras judul tidak bertingkat */ }
  stone() { /* tidak ada prasasti di layar judul */ }
}
