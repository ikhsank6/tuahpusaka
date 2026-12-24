import { TAU, clamp, easeOut, lerp, mix, range, rng, smooth } from '../core/math.ts';
import { FIRE, flame } from '../gfx/fx.ts';
import { INK } from '../gfx/ink.ts';
import { FAJAR, alfa, candiBentar, kanvas, nyiur, paduraksa, pendapa, tembok, tumpang, umbul, type Bahan } from '../gfx/bangunan.ts';

/**
 * Layar pembuka: gerbang kerajaan saat fajar. Pintunya tertutup selama berkas dimuat, lalu terbuka ketika gim siap dimasuki.
 * Satuan adegan: tinggi layar = 1000, x = 0 di tengah. Ponsel tegak hanya melihat bagian tengahnya, monitor melihat tembok dan kotanya juga.
 */
type C2 = CanvasRenderingContext2D;
const TANAH = 812, TINGGI = 1160, PADU = 356, MATA = 742;
const JAUH: Bahan = { bata: ['#8a3f58', '#a84f58', '#c46a5c'], rim: '#ffd9a0', atap: ['#6e2f55', '#a5505e'], emas: '#ffe2a0', lampu: '#ffe08a', bayang: '#5a2850' };
const u = (t: number, a: number, b: number) => clamp((t - a) / (b - a), 0, 1);

/** Mega mendung: awan batik Cirebon. Lingkaran-lingkaran yang menyatu, lalu pita warna yang sejajar dengan tepinya sampai ke dalam. */
export function mega(c: C2, x: number, y: number, s: number, arah: 1 | -1, pita: readonly string[]) {
  const gumpal: [number, number, number][] = [[-0.16, 0.05, 0.2], [0.04, -0.1, 0.25], [0.3, -0.25, 0.28], [0.62, -0.4, 0.33], [0.98, -0.3, 0.29], [1.26, -0.13, 0.25], [1.5, 0.03, 0.2], [1.24, 0.08, 0.19], [0.98, 0.04, 0.24], [0.7, 0.08, 0.22], [0.42, 0.05, 0.23], [0.16, 0.08, 0.2], [0.62, -0.12, 0.34], [0.92, -0.08, 0.32], [0.34, -0.05, 0.3]]; for (let i = 0; i < 16; i++) gumpal.push([-0.28 - i * 0.066, 0.09 + Math.sin(i * 0.3) * 0.05, 0.165 * (1 - i / 16.5)]);
  c.save(); c.translate(x, y); c.scale(s * arah, s); pita.forEach((w, k) => { c.fillStyle = w; c.beginPath(); for (const [a, b, r] of gumpal) { const q = r - k * 0.025; if (q > 0.004) { c.moveTo(a + q, b); c.arc(a, b, q, 0, TAU); } } c.fill(); }); c.restore();
}
/** Gunung bertingkat warna rata: sisi terang, sisi teduh, dan alur lahar. */
function gunung(c: C2, x: number, py: number, gy: number, w: number, arah: 1 | -1, warna: readonly [string, string, string], kabut: string) {
  const h = gy - py, lereng = (s: number, v: number) => x + s * w * (0.034 + 0.966 * v ** 1.7), bentuk = new Path2D(); bentuk.moveTo(lereng(-1, 1), gy); for (let i = 20; i >= 0; i--) bentuk.lineTo(lereng(-1, i / 20), py + h * i / 20); bentuk.lineTo(x - w * 0.03, py + h * 0.022); bentuk.lineTo(x + w * 0.025, py + h * 0.012); for (let i = 0; i <= 20; i++) bentuk.lineTo(lereng(1, i / 20), py + h * i / 20); bentuk.closePath();
  c.save(); c.clip(bentuk); c.fillStyle = warna[1]; c.fillRect(x - w, py, w * 2, h); const alur = (geser: number, isi: string, s: number) => { c.fillStyle = isi; for (let i = 0; i < 6; i++) { const a = (i + geser) / 6, p = (v: number, d: number) => [x + s * w * (0.034 + 0.966 * v ** 1.7) * clamp(a + d + Math.sin(v * 9 + i * 2) * 0.022, 0, 1.1), py + h * v] as const; c.beginPath(); for (let k = 0; k <= 12; k++) c.lineTo(...p(k / 12, 0)); for (let k = 12; k >= 0; k--) c.lineTo(...p(k / 12, 0.075 * (0.35 + k / 16))); c.fill(); } };
  c.fillStyle = warna[0]; c.beginPath(); c.moveTo(x, py); c.lineTo(x - arah * w, py); c.lineTo(x - arah * w, gy); c.lineTo(x - arah * w * 0.06, gy); c.quadraticCurveTo(x + arah * w * 0.05, py + h * 0.4, x, py); c.fill(); alur(0.45, warna[2], arah); alur(0.5, mix(warna[0], warna[1], 0.45), -arah);
  const g = c.createLinearGradient(0, py + h * 0.42, 0, gy); g.addColorStop(0, alfa(kabut, 0)); g.addColorStop(1, alfa(kabut, 0.95)); c.fillStyle = g; c.fillRect(x - w, py, w * 2, h); c.restore();
}
/** Prajurit jaga bertombak, menghadap ke jalan. */
function prajurit(c: C2, x: number, y: number, h: number, s: number) {
  c.save(); c.translate(x, y); c.scale(h / 100 * s, h / 100); c.lineJoin = 'round'; c.lineCap = 'round'; const p = (d: string, isi: string, tepi = 2.6) => { const q = new Path2D(d); c.strokeStyle = INK; c.lineWidth = tepi * 2; c.stroke(q); c.fillStyle = isi; c.fill(q); };
  c.strokeStyle = INK; c.lineWidth = 5.4; c.beginPath(); c.moveTo(21, 2); c.lineTo(21, -128); c.stroke(); c.strokeStyle = '#a8703a'; c.lineWidth = 2.4; c.stroke(); p('M21,-152 C27,-142 26,-132 21,-125 C16,-132 15,-142 21,-152Z', '#f4e6d0', 1.6); p('M15,-126h12l-2,9h-8Z', '#c8322c', 1.4);
  p('M-11,-26 L-10,0 L-2,0 L0,-24 L4,0 L12,0 L11,-28Z', '#8a5238'); p('M-15,-52 C-18,-38 -17,-26 -15,-18 L15,-18 C17,-28 16,-40 13,-52Z', '#7a221c'); p('M-3,-50 L5,-50 L7,-14 L0,-9 L-5,-14Z', '#ffcf5a', 1.4); p('M-13,-80 C-17,-70 -15,-58 -14,-50 L13,-50 C15,-60 16,-70 12,-80Z', '#a8653f'); p('M11,-78 C18,-74 22,-68 23,-60 L18,-58 C16,-64 12,-68 8,-70Z', '#a8653f', 2);
  p('M-9,-92 C-9,-104 9,-104 9,-92 C9,-84 5,-79 0,-79 C-5,-79 -9,-84 -9,-92Z', '#b4714a'); p('M-11,-94 C-10,-110 10,-110 11,-94 C4,-98 -4,-98 -11,-94Z M-10,-98 C-18,-102 -18,-110 -12,-112 C-8,-108 -7,-104 -6,-101Z', '#2a1626', 1.6); c.fillStyle = INK; for (const q of [-3.4, 4.2]) { c.beginPath(); c.ellipse(q, -88.6, 1.3, 1.9, 0, 0, TAU); c.fill(); } c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-6, -92); c.lineTo(-1.4, -91.2); c.moveTo(2.2, -91.2); c.lineTo(6.8, -92); c.moveTo(-1.4, -83.4); c.lineTo(2.6, -83.6); c.stroke(); c.fillStyle = 'rgba(255,206,130,.5)'; c.fillRect(-14, -78, 3, 58); c.restore();
}

interface Lapis { img: HTMLCanvasElement; gerak: number; x0: number; y0: number; w: number; h: number }

export class Gerbang {
  private lapis: Lapis[] = []; private langit!: HTMLCanvasElement; private kunci = ''; private c: C2; private buka = 0; private lalu = 0;
  constructor(kanvasnya: HTMLCanvasElement) { this.c = kanvasnya.getContext('2d', { alpha: false })!; }

  private susun(W: number, H: number) {
    const s = H / 1000, tepi = W / H * 500, luas = Math.min(1500, Math.ceil(tepi * 1.3 + 120)); this.kunci = `${W}x${H}`; this.lapis = []; const b = FAJAR;
    { const [img, c] = kanvas(W, H, 1), g = c.createLinearGradient(0, 0, 0, H * 0.82); for (const [o, k] of [[0, '#1d1246'], [0.22, '#46205f'], [0.42, '#8f2f62'], [0.6, '#e0584c'], [0.78, '#ff9c4c'], [1, '#ffdb8a']] as const) g.addColorStop(o, k); c.fillStyle = g; c.fillRect(0, 0, W, H); this.langit = img; }
    const buat = (gerak: number, x: number, y0: number, y1: number, f: (c: C2) => void) => { const [img, c] = kanvas(x * 2, y1 - y0, s); c.translate(x, -y0); f(c); this.lapis.push({ img, gerak, x0: -x, y0, w: x * 2, h: y1 - y0 }); };
    const L = luas + 160;
    buat(0.05, L, 300, 860, (c) => { gunung(c, -470, 420, 860, 560, 1, ['#5e2a60', '#7d3a68', '#b45a68'], '#ffa860'); gunung(c, 196, 352, 860, 640, -1, ['#54265e', '#78376a', '#c0606a'], '#ffb468'); });
    const senja = ['#6a2a62', '#8c3a68', '#b34f68', '#d86c62', '#f39566', '#ffc27a', '#ffe3a4'] as const, malam = ['#2c1752', '#41215f', '#5c2c6a', '#7d3a72', '#a34d74', '#c96a72', '#ec9270'] as const;
    buat(0.09, L, 60, 800, (c) => { for (const [x, y, z, a] of [[-560, 270, 150, 1], [640, 210, 180, -1], [-1010, 190, 190, 1], [1120, 330, 150, -1]] as const) mega(c, x, y, z, a, malam); for (const [x, y, z, a] of [[-196, 560, 118, 1], [238, 508, 104, -1], [-640, 560, 170, 1], [700, 590, 176, -1], [-1120, 600, 190, 1], [1210, 570, 180, -1]] as const) mega(c, x, y, z, a, senja); });
    // kota raja di belakang gerbang: makin ke tengah makin tinggi
    buat(0.17, L, 300, 860, (c) => { const r = rng(12); for (let i = 0; i < 26; i++) nyiur(c, r, range(r, -L, L), 800, range(r, 90, 170), '#8a4058', '#ffc890'); for (const [x, w, n] of [[-1180, 170, 4], [-900, 150, 3], [-690, 180, 5], [-505, 130, 3], [480, 140, 3], [660, 190, 5], [880, 150, 4], [1140, 170, 4]] as const) tumpang(c, x, 800, w, n, JAUH, x < 0 ? 1 : -1); for (const [x, w] of [[-790, 190], [570, 170], [1000, 200]] as const) pendapa(c, x, 806, w, JAUH, x < 0 ? 1 : -1); const g = c.createLinearGradient(0, 560, 0, 830); g.addColorStop(0, 'rgba(255,176,110,.06)'); g.addColorStop(1, 'rgba(255,190,120,.66)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(-L, 300, L * 2, 560); });
    buat(0.23, L, 280, 860, (c) => { const r = rng(4), dekat: Bahan = { ...b, bata: ['#5c2638', '#8a3e3e', '#b45e44'], atap: ['#3a1a34', '#8a4644'] }; for (const x of [-330, -268, 300, 372, -430, 470, 780, -800]) nyiur(c, r, x, 790, range(r, 190, 290), '#4a2038', '#ffb070'); tumpang(c, 0, 742, 236, 5, dekat, 1); for (const s of [-1, 1] as const) { tumpang(c, s * 168, 768, 150, 4, dekat, s < 0 ? 1 : -1); pendapa(c, s * 322, 772, 230, dekat, s < 0 ? 1 : -1); tumpang(c, s * 520, 780, 176, 3, dekat, s < 0 ? 1 : -1); } const g = c.createLinearGradient(0, 520, 0, 800); g.addColorStop(0, 'rgba(255,150,90,0)'); g.addColorStop(1, 'rgba(255,170,104,.42)'); c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(-L, 280, L * 2, 580); });
    // tembok bata, gerbang, kolam, dan jalan menuju pintunya
    buat(0.36, L, 400, TINGGI, (c) => {
      const r = rng(8); tembok(c, -L, -112, TANAH, 92, b, 1, 132); tembok(c, 112, L, TANAH, 92, b, -1, 132); paduraksa(c, 0, TANAH, PADU, b, 1, '#fff2c4');
      const z = c.canvas.width / (L * 2), g = c.createLinearGradient(0, TANAH, 0, TINGGI); g.addColorStop(0, '#ffa864'); g.addColorStop(0.16, '#c0505a'); g.addColorStop(0.5, '#5a2458'); g.addColorStop(1, '#1c1034'); c.fillStyle = g; c.fillRect(-L, TANAH, L * 2, TINGGI - TANAH); c.save(); c.globalAlpha = 0.5; for (let y = 0; y < 130; y += 2) { const o = Math.sin(y * 0.9) * y * 0.045; c.drawImage(c.canvas, 0, (TANAH - 400 - y * 2.8 - 5.6) * z, c.canvas.width, 5.6 * z, -L + o, TANAH + y, L * 2, 2.2); } c.restore();
      for (let i = 0; i < 90; i++) { const y = TANAH + 8 + r() ** 1.2 * 300, w = range(r, 20, 90) * (0.4 + (y - TANAH) / 200); c.fillStyle = `rgba(255,214,140,${range(r, 0.12, 0.42)})`; c.fillRect(range(r, -L, L), y, w, range(r, 1.6, 3.2)); }
      const daun = (x: number, y: number, k: number) => { c.fillStyle = '#3a2a4e'; c.beginPath(); c.ellipse(x, y, k, k * 0.26, 0, 0.35, TAU - 0.1); c.lineTo(x, y); c.fill(); c.strokeStyle = 'rgba(255,196,120,.6)'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(x, y, k, k * 0.26, 0, Math.PI, TAU - 0.1); c.stroke(); }, teratai = (x: number, y: number, k: number) => { for (const a of [-0.9, 0.9, -0.45, 0.45, 0]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = a ? '#f0869a' : '#ffd0c4'; c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-k * 0.3, -k * 0.5, 0, -k); c.quadraticCurveTo(k * 0.3, -k * 0.5, 0, 0); c.fill(); c.stroke(); c.restore(); } };
      for (const [x, y, k] of [[-214, 940, 26], [-262, 966, 32], [222, 926, 24], [268, 958, 34], [-420, 930, 26], [450, 948, 30], [-640, 960, 36], [690, 930, 28], [-880, 940, 32], [920, 966, 38]] as const) daun(x, y, k); for (const [x, y, k] of [[-236, 948, 30], [250, 938, 28], [-600, 948, 32], [720, 934, 28]] as const) teratai(x, y, k);
      const jalan = (y: number) => 40 + (y - TANAH) * 0.86; c.fillStyle = '#2a1230'; c.beginPath(); c.moveTo(-jalan(TANAH) - 9, TANAH); c.lineTo(jalan(TANAH) + 9, TANAH); c.lineTo(jalan(TINGGI) + 44, TINGGI); c.lineTo(-jalan(TINGGI) - 44, TINGGI); c.fill(); const q = c.createLinearGradient(0, TANAH, 0, TINGGI); q.addColorStop(0, '#ffc684'); q.addColorStop(0.3, '#c4705a'); q.addColorStop(1, '#5a2c4c'); c.fillStyle = q; c.beginPath(); c.moveTo(-jalan(TANAH), TANAH); c.lineTo(jalan(TANAH), TANAH); c.lineTo(jalan(TINGGI), TINGGI); c.lineTo(-jalan(TINGGI), TINGGI); c.fill();
      c.strokeStyle = 'rgba(42,18,48,.62)'; c.lineWidth = 2; let y = TANAH, i = 0; while (y < TINGGI) { const n = y + 9 + (y - TANAH) * 0.17, w = jalan(y), w2 = jalan(n); c.beginPath(); c.moveTo(-w, y); c.lineTo(w, y); c.stroke(); for (let k = -2; k < 3; k++) { const a = (k + (i % 2 ? 0.5 : 0)) / 2.5; if (Math.abs(a) < 1) { c.beginPath(); c.moveTo(a * w, y); c.lineTo(a * w2, n); c.stroke(); } } y = n; i++; } c.fillStyle = 'rgba(255,226,160,.75)'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * jalan(TANAH), TANAH); c.lineTo(s * (jalan(TANAH) + 3), TANAH); c.lineTo(s * (jalan(TINGGI) + 12), TINGGI); c.lineTo(s * jalan(TINGGI), TINGGI); c.fill(); }
      for (const [py, h] of [[844, 62], [984, 128]] as const) for (const s of [-1, 1] as const) prajurit(c, s * (jalan(py) + 12), py + 4, h, -s);
    });
    // candi bentar di depan: bingkai di layar lebar, menepi di ponsel tegak
    if (tepi > 420) buat(0.62, L, -140, TINGGI, (c) => { const x = tepi * 0.8; for (const s of [-1, 1] as const) candiBentar(c, s * x, 1060, 1120, s, { ...b, bata: ['#2c1226', '#4e2230', '#743630'] }, -s); });
  }

  /** `t` detik sejak pembuka tampil; `siap` membuka pintunya. */
  gambar(t: number, W: number, H: number, siap: boolean) {
    const c = this.c, k = c.canvas; if (k.width !== W || k.height !== H) { k.width = W; k.height = H; } if (this.kunci !== `${W}x${H}`) this.susun(W, H); const dt = clamp(t - this.lalu, 0, 0.1); this.lalu = t; if (siap) this.buka = Math.min(1, this.buka + dt / 0.9);
    const s = H / 1000, maju = smooth(u(t, 0, 3.4)) + Math.max(0, t - 3.4) * 0.012, ke = (gerak: number) => { const z = (1 + gerak * (maju - 1) * 0.62) * s; c.setTransform(z, 0, 0, z, W / 2, MATA * s - MATA * z); };
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.langit, 0, 0);
    // Surya Majapahit: delapan sinar besar, delapan kecil, terbit di belakang menara
    ke(0.03); const my = lerp(700, 452, easeOut(u(t, 0, 3))); c.save(); c.translate(0, my); c.rotate(t * 0.02); c.fillStyle = 'rgba(255,206,120,.13)'; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 2200, i * TAU / 16, (i + 0.5) * TAU / 16); c.fill(); }
    for (const [n, r, w, isi] of [[8, 268, 0.2, '#ff8a48'], [8, 312, 0.13, '#ffc85c']] as const) { c.fillStyle = isi; for (let i = 0; i < n; i++) { const a = (i + (r < 300 ? 0.5 : 0)) * TAU / n; c.beginPath(); c.moveTo(Math.cos(a - w) * 188, Math.sin(a - w) * 188); c.quadraticCurveTo(Math.cos(a - w * 0.3) * 232, Math.sin(a - w * 0.3) * 232, Math.cos(a) * r, Math.sin(a) * r); c.quadraticCurveTo(Math.cos(a + w * 0.3) * 232, Math.sin(a + w * 0.3) * 232, Math.cos(a + w) * 188, Math.sin(a + w) * 188); c.fill(); } }
    for (const [r, isi] of [[196, '#ff9c50'], [182, '#ffd77a'], [168, '#fff1c0']] as const) { c.fillStyle = isi; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); } c.restore();
    this.lapis.forEach((l, i) => {
      ke(l.gerak); if (i === 1) c.translate(Math.sin(t * 0.16) * 26, 0); c.drawImage(l.img, l.x0, l.y0, l.w, l.h); if (i === 2) this.burung(t); if (i !== 4) return;
      this.pintu(t); const jalan = (y: number) => 40 + (y - TANAH) * 0.86; for (const [y, z] of [[892, 0.5]] as const) for (const q of [-1, 1]) { c.save(); c.translate(q * (jalan(y) + 30), y); c.scale(z, z); c.fillStyle = '#7a3a3c'; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(-20, 8); c.lineTo(-11, -66); c.lineTo(-25, -92); c.lineTo(25, -92); c.lineTo(11, -66); c.lineTo(20, 8); c.closePath(); c.stroke(); c.fill(); c.fillStyle = '#ffcf5a'; c.fillRect(-25, -94, 50, 7); c.translate(0, -92); flame(c, 86, t + y, 1.3 + q, FIRE); c.restore(); }
      for (const q of [-1, 1]) { c.save(); c.translate(q * 196, 846); c.scale(q * 0.6, 0.6); umbul('#c8322c', '#6a1420')(c, t + q); c.restore(); }
    });
    c.setTransform(1, 0, 0, 1, 0, 0); let g = c.createLinearGradient(0, 0, 0, H * 0.4); g.addColorStop(0, 'rgba(22,10,40,.66)'); g.addColorStop(1, 'rgba(22,10,40,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.4); g = c.createLinearGradient(0, H * 0.8, 0, H); g.addColorStop(0, 'rgba(18,8,28,0)'); g.addColorStop(0.7, 'rgba(18,8,28,.82)'); g.addColorStop(1, 'rgba(18,8,28,.94)'); c.fillStyle = g; c.fillRect(0, H * 0.8, W, H * 0.2);
    const gelap = 1 - u(t, 0, 1.6); if (gelap > 0) { c.fillStyle = `rgba(16,8,34,${gelap})`; c.fillRect(0, 0, W, H); }
  }
  /** Dua daun pintu jati berpaku emas. Terbuka, cahaya dari dalam tumpah ke jalan. */
  private pintu(t: number) {
    const c = this.c, w = PADU * 0.062, y0 = TANAH - PADU * 0.112, y1 = TANAH - PADU * 0.33, k = smooth(this.buka); if (k > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, y0, 0, TANAH + 250); g.addColorStop(0, `rgba(255,214,130,${0.62 * k})`); g.addColorStop(1, 'rgba(255,150,70,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-w, y0); c.lineTo(w, y0); c.lineTo(w + 190 * k, TANAH + 250); c.lineTo(-w - 190 * k, TANAH + 250); c.fill(); const r = 150 + Math.sin(t * 3) * 5, h = c.createRadialGradient(0, (y0 + y1) / 2, 4, 0, (y0 + y1) / 2, r); h.addColorStop(0, `rgba(255,232,170,${0.8 * k})`); h.addColorStop(0.35, `rgba(255,170,80,${0.3 * k})`); h.addColorStop(1, 'rgba(255,120,50,0)'); c.fillStyle = h; c.fillRect(-r, (y0 + y1) / 2 - r, r * 2, r * 2); c.restore(); }
    if (k >= 1) return; for (const s of [-1, 1]) { const l = w * (1 - k * 0.86); c.save(); c.translate(s * w, 0); c.scale(-s, 1); const tepi = (y: number, d: number) => y + d * k; c.fillStyle = '#5a2a22'; c.strokeStyle = INK; c.lineWidth = 1.6; c.beginPath(); c.moveTo(0, y1 + w * 0.7); c.lineTo(Math.min(l, w * 0.4), y1 + (l < w * 0.4 ? w * 0.5 : 0)); c.lineTo(l, tepi(y1, -3)); c.lineTo(l, tepi(y0, 7)); c.lineTo(0, y0); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffcf5a'; for (let i = 0; i < 4; i++) for (const q of [0.3, 0.72]) { c.beginPath(); c.arc(l * q, lerp(y1 + 18, y0 - 8, i / 3), 1.7, 0, TAU); c.fill(); } c.restore(); }
  }
  private burung(t: number) { const c = this.c; c.strokeStyle = '#3a1640'; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const x = -420 + t * 62 + i * 27 - (i % 2) * 14, y = 404 + Math.abs(i - 3) * 13 + Math.sin(t * 1.4 + i) * 5, f = Math.sin(t * 8 + i * 1.3) * 6, z = 9 + (i % 3) * 2; c.lineWidth = 3; c.beginPath(); c.moveTo(x - z, y - f); c.quadraticCurveTo(x - z * 0.4, y - 4, x, y); c.quadraticCurveTo(x + z * 0.4, y - 4, x + z, y - f); c.stroke(); } }
}
