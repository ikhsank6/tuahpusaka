import { TAU, clamp, easeOut, easeOutBack, lerp, range, rng, smooth } from '../core/math.ts';
import { HEROES, type HeroId } from '../game/data.ts';
import { prabaUtuh } from '../gfx/ajian.ts';
import { alfa, candiBentar, kanvas, nyiur, paduraksa, pendapa, tembok, tumpang, umbul, type Bahan } from '../gfx/bangunan.ts';
import { Actor, type CharId, type Look } from '../gfx/characters.ts';
import { glow } from '../gfx/fx.ts';
import { cel, mat } from '../gfx/ink.ts';
import { kain } from '../gfx/laut.ts';
import { drawMahkota } from '../gfx/mahkota.ts';
import { jukung, karang, laut } from '../gfx/pesisir.ts';
import { mega } from './gerbang.ts';

type C2 = CanvasRenderingContext2D;
/** Awal tiap bagian dalam detik, satu kalimat tiap bagian: kain dibentangkan, kota tumbuh, penobatan. */
export const BABAK = [0, 5.4, 11.8], USAI = 17.2;
/** Saat mahkota sampai di kepala. */
const NOBAT = BABAK[2]! + 1.7;

/** Pagi pertama kerajaan. Satu-satunya langit terang dalam gim: malam panjang para penjaga sudah lewat. */
const PAGI: Bahan = { bata: ['#8a3a2e', '#b3533a', '#d97a50'], rim: '#fff0b8', atap: ['#4a2a30', '#8f5240'], emas: '#ffcf5a', lampu: '#ffe08a', bayang: '#4a2038' };
const JAUH: Bahan = { bata: ['#b0705a', '#c98a68', '#e0a880'], rim: '#fff6d0', atap: ['#7a5054', '#ab7a64'], emas: '#ffe08a', lampu: '#ffedb0', bayang: '#7a4a50' };
/** Satuan adegan: tinggi layar 1000, x = 0 di tengah. */
const DINDING = 780, KAKI = 868, SKALA = 1.5;
const KAIN = mat('#fffaf0', '#d9c6b8'), MERAH = mat('#d8453a', '#8e2a22'), EMAS = mat('#ffd873', '#c4893a'), BAMBU = mat('#c99a55', '#7a4a2a');
const u = (t: number, a: number, lama: number) => clamp((t - a) / lama, 0, 1);

interface Bangunan { img: HTMLCanvasElement; x0: number; y0: number; w: number; h: number; mulai: number; lama: number; /** dipotong menjadi sekian ruas yang naik berurutan dari tengah */ ruas?: number }

/** Payung agung bersusun tiga. `buka` 0 kuncup sampai 1 terbentang. */
function payung(c: C2, buka: number, t: number) {
  cel(c, new Path2D('M-4,0 L-3,-500 L3,-500 L4,0Z'), BAMBU, 2.6, -2, 0); const lebar = lerp(0.16, 1, buka), kibas = Math.sin(t * 1.9) * 2;
  for (const [y, w, h, m, r] of [[-404, 168, 62, MERAH, EMAS], [-450, 118, 48, KAIN, MERAH], [-490, 70, 38, MERAH, EMAS]] as const) {
    const W = w * lebar, H = h * lerp(1.7, 1, buka); c.save(); c.translate(0, y);
    const n = 9; for (let i = 0; i < n; i++) { const a = -W + i * 2 * W / n, b = a + 2 * W / n; cel(c, new Path2D(`M${a},-3 L${b},-3 L${b - 1},12 Q${(a + b) / 2 + kibas},24 ${a + 1},12Z`), r, 1.8, -2, -2); }
    cel(c, new Path2D(`M${-W},0 C${-W * 0.72},${-H * 0.7} ${-W * 0.3},${-H * 0.96} 0,${-H} C${W * 0.3},${-H * 0.96} ${W * 0.72},${-H * 0.7} ${W},0 Q0,${H * 0.16} ${-W},0Z`), m, 3, -W * 0.1, -H * 0.12);
    c.strokeStyle = 'rgba(60,20,30,.4)'; c.lineWidth = 2; for (const q of [-0.62, -0.24, 0.2, 0.58]) { c.beginPath(); c.moveTo(0, -H); c.quadraticCurveTo(q * W * 0.8, -H * 0.72, q * W, H * 0.03); c.stroke(); } c.restore();
  }
  cel(c, new Path2D('M-9,-524 C-14,-536 -6,-544 0,-560 C6,-544 14,-536 9,-524Z'), EMAS, 2.2, -2, -2);
}

/** Akhir cerita. Semuanya fungsi dari waktu, jadi tiap bagian bisa langsung dilompati. */
export class Penobatan {
  private kunci = ''; private langit!: HTMLCanvasElement; private samudra!: HTMLCanvasElement; private hutan: HTMLCanvasElement[] = []; private jauh: Bangunan[] = []; private dekat: Bangunan[] = []; private L = 900; private naik = -1;
  private hero: Actor; private raja: Actor; private tamu: { a: Actor; x: number; dir: 1 | -1; diam: string; look: Look }[]; private kilat: boolean;
  constructor(id: HeroId, kilat: boolean) {
    this.kilat = kilat; this.hero = new Actor(id); this.raja = new Actor(id, 'raja'); const [a, b] = HEROES.filter((h) => h !== id) as [HeroId, HeroId], T = (q: CharId, x: number, diam: string, keris: Look['keris'] = 'lurus'): Penobatan['tamu'][number] => ({ a: new Actor(q), x, dir: x < 0 ? 1 : -1, diam, look: { keris, mood: 'calm', power: 0, seam: 0 } });
    this.tamu = [T('ajisaka', -214, 'berdiri'), T(a, -338, 'menang', 'gandring'), T('siti', 214, 'berdiri'), T(b, 334, 'menang', 'kober')];
  }

  private susun(W: number, H: number) {
    this.kunci = `${W}x${H}`; const s = H / 1000, L = this.L = Math.min(1500, W / H * 500 + 90), b = PAGI; this.jauh = []; this.dekat = [];
    { const [img, c] = kanvas(W, H, 1), g = c.createLinearGradient(0, 0, 0, H * 0.74); for (const [o, k] of [[0, '#1c7488'], [0.34, '#4faeb0'], [0.64, '#a9dcc0'], [0.86, '#ffe7a6'], [1, '#ffd08a']] as const) g.addColorStop(o, k); c.fillStyle = g; c.fillRect(0, 0, W, H); this.langit = img; }
    { // laut selatan yang kini tenang, dengan dua pulau karang
      const [img, c] = kanvas(L * 2, 900, s), r = rng(31); c.translate(L, 0); const pita = ['#4a9fae', '#74b8bb', '#9ed0c6', '#c6e3d0', '#e6f0d8', '#fff8e2', '#ffffff'] as const; for (const [x, y, z, a] of [[-560, 250, 150, 1], [520, 210, 170, -1], [-1050, 330, 190, 1], [1080, 340, 180, -1]] as const) mega(c, x, y, z, a, pita);
      c.translate(-L, 0); laut(c, r, L * 2, 588, 150, '#8fd6c8', '#2f97a4', ['#fff3c0', '#d8f5e6', '#ffffff'], 130); c.translate(L, 0); for (const [x, w, h] of [[-790, 170, 150], [-640, 84, 70], [820, 200, 176]] as const) karang(c, r, x, 612, w, h, '#4d7a78', '#8fb59a', '#3f8a62'); this.samudra = img; }
    // hutan: dua tirai pohon yang nanti disibak ke samping
    this.hutan = ([-1, 1] as const).map((sisi) => {
      const [img, c] = kanvas(1100, 560, s), r = rng(sisi + 9); c.translate(sisi < 0 ? 1070 : 30, 520); for (let i = 0; i < 9; i++) nyiur(c, r, sisi * range(r, 0, 1000), 0, range(r, 280, 420), '#3f6a4a', '#f3e6a0');
      const daun = [mat('#3f8a55', '#1f5a48'), mat('#62ab58', '#2f6f4c'), mat('#8cc866', '#448752')]; for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) { const x = sisi * (i * 124 + range(r, -26, 26) + k * 40), y = 26 + k * 6, R = range(r, 58, 92) * (1.12 - k * 0.2); const p = new Path2D(); for (let j = 0; j <= 7; j++) { const a = Math.PI + j / 7 * Math.PI; p.arc(x + Math.cos(a) * R * 0.8, y - R * 0.25 + Math.sin(a) * R * 0.86, R * 0.36, 0, TAU); } p.rect(x - R * 0.9, y - R * 0.8, R * 1.8, R * 0.8); cel(c, p, daun[k]!, 2.6, -R * 0.12, -R * 0.16); } return img;
    });
    const buat = (ke: Bangunan[], x0: number, x1: number, tinggi: number, alas: number, mulai: number, lama: number, f: (c: C2) => void, ruas?: number) => { const [img, c] = kanvas(x1 - x0, tinggi, s); c.translate(-x0, tinggi - alas); f(c); ke.push({ img, x0, y0: alas - tinggi, w: x1 - x0, h: tinggi, mulai, lama, ruas }); }, B = BABAK[1]!;
    for (const [x, w, n, m] of [[-930, 200, 4, 1.5], [930, 200, 4, 1.65], [-250, 170, 4, 1.9], [250, 170, 4, 2.05]] as const) buat(this.jauh, x - w * 0.7, x + w * 0.7, 420, 752, B + m, 1, (c) => tumpang(c, x, 748, w, n, JAUH, x < 0 ? 1 : -1));
    for (const [x, m] of [[-480, 1], [480, 1.15]] as const) buat(this.jauh, x - 150, x + 150, 480, 760, B + m, 1.1, (c) => tumpang(c, x, 756, 240, 5, b, x < 0 ? 1 : -1));
    for (const [x, m] of [[-740, 0.4], [740, 0.55]] as const) buat(this.dekat, x - 290, x + 290, 400, 772, B + m, 1, (c) => pendapa(c, x, 766, 430, b, x < 0 ? 1 : -1));
    buat(this.dekat, -L, L, 170, DINDING, B + 0.1, 0.7, (c) => { tembok(c, -L, -112, DINDING, 104, b, 1, 140); tembok(c, 112, L, DINDING, 104, b, -1, 140); }, 9);
    buat(this.dekat, -250, 250, 580, DINDING + 6, B + 1.9, 1.5, (c) => paduraksa(c, 0, DINDING, 540, b, 1, '#fffbe0'));
    for (const q of [-1, 1] as const) buat(this.dekat, q < 0 ? -650 : 392, q < 0 ? -392 : 650, 560, 824, B + 3.4 + (q > 0 ? 0.12 : 0), 1.3, (c) => candiBentar(c, q * 402, 820, 520, q, b, -q));
  }

  /** Bangunan muncul dari tanah: hanya bagian yang sudah keluar yang digambar, dengan debu di kakinya. */
  private tumbuh(c: C2, d: Bangunan, t: number) {
    const n = d.ruas ?? 1, s = d.img.width / d.w; for (let i = 0; i < n; i++) {
      const jauh = Math.abs(i - (n - 1) / 2), k = easeOut(u(t, d.mulai + jauh * 0.16, d.lama)); if (k <= 0) continue; const w = d.w / n, x = d.x0 + i * w, h = d.h * k, getar = k < 1 ? Math.sin(t * 60 + i) * 2 * (1 - k) : 0; c.drawImage(d.img, i * w * s, 0, w * s, h * s, x + getar, d.y0 + d.h - h, w + (i < n - 1 ? 0.6 : 0), h);
      if (k < 1) { const a = Math.sin(k * Math.PI); for (let j = 0; j < 7; j++) { const v = (j + 0.5) / 7, z = (26 + (j * 37 % 23)) * (0.6 + a) * Math.min(1, w / 220); c.fillStyle = `rgba(255,240,205,${0.62 * a})`; c.beginPath(); c.arc(x + w * v + (v - 0.5) * 60 * k, d.y0 + d.h + 4 - a * 14, z, 0, TAU); c.fill(); } }
    }
  }

  /** `panel`: tinggi lembar kalimat di kaki layar, dalam piksel CSS. Dunia naik setinggi itu supaya para tokoh tidak tertutup. */
  gambar(cv: HTMLCanvasElement, lebar: number, tinggi: number, panel: number, t: number, dt: number) {
    const dpr = Math.min(2, devicePixelRatio), W = Math.round(lebar * dpr), H = Math.round(tinggi * dpr); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } if (this.kunci !== `${W}x${H}`) this.susun(W, H); const c = cv.getContext('2d')!, s = H / 1000, L = this.L, C = BABAK[2]!;
    const angkat = panel ? Math.max(0, KAKI + 34 - 1000 * (1 - panel / tinggi)) : 0; this.naik = this.naik < 0 ? angkat : lerp(angkat, this.naik, Math.exp(-dt * 3.2)); const zoom = lerp(1.34, 1, smooth(u(t, 2.4, 4.2))) + 0.07 * smooth(u(t, C + 0.5, 1.8)), sibak = smooth(u(t, 3, 3.2)), siap = t >= NOBAT, sinar = smooth(u(t, NOBAT - 0.9, 1.2));
    const kamera = (jauh: number) => { const z = 1 + (zoom - 1) * jauh; c.setTransform(s * z, 0, 0, s * z, W / 2, (KAKI - this.naik * lerp(0.45, 1, jauh)) * s - KAKI * s * z); };
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.langit, 0, 0);
    // matahari terbit di belakang gerbang; sinarnya baru berputar saat penobatan
    kamera(0.2); c.save(); c.translate(0, lerp(640, 470, smooth(u(t, 0, 9)))); c.rotate(t * 0.02); c.fillStyle = `rgba(255,248,206,${0.16 + sinar * 0.26})`; for (let i = 0; i < 18; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1900, i * TAU / 18, (i + 0.5) * TAU / 18); c.fill(); } for (const [r, isi] of [[206, '#ffc766'], [188, '#ffe08a'], [168, '#fff6d2']] as const) { c.fillStyle = isi; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); } c.restore();
    kamera(0.4); c.drawImage(this.samudra, -L, 0, L * 2, 900); for (const [x, y, w, d, v] of [[-900, 676, 120, 1, 26], [1010, 690, 140, -1, 22]] as const) { c.save(); c.translate(x + d * t * v, y + Math.sin(t * 1.3 + x) * 3); c.scale(d, 1); jukung(c, 0, 0, w, mat('#a8683c', '#5e3426'), Math.sin(t * 1.1 + x) * 0.03, KAIN); c.restore(); }
    // tanah terbuka
    kamera(1); const g = c.createLinearGradient(0, 716, 0, 1240); g.addColorStop(0, '#f7dfa2'); g.addColorStop(0.24, '#e8bd7c'); g.addColorStop(0.6, '#b9744f'); g.addColorStop(1, '#5a2c34'); c.fillStyle = g; c.beginPath(); c.moveTo(-L * 1.2, 1700); c.lineTo(-L * 1.2, 724); for (let x = -L * 1.2; x <= L * 1.2; x += 40) c.lineTo(x, 722 + Math.sin(x * 0.011) * 5); c.lineTo(L * 1.2, 1700); c.fill(); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.beginPath(); for (let x = -L * 1.2; x <= L * 1.2; x += 40) c.lineTo(x, 720 + Math.sin(x * 0.011) * 5 + Math.sin(t * 1.2 + x * 0.02) * 2); c.stroke();
    for (const d of this.jauh) this.tumbuh(c, d, t);
    this.hutan.forEach((img, i) => { const q = i ? 1 : -1, x = q * sibak * 830; c.drawImage(img, x - (i ? 30 : 1070), 228, 1100, 560); });
    for (const d of this.dekat) this.tumbuh(c, d, t);
    // kain Aji Saka: tanah yang dijanjikan
    c.save(); c.translate(0, 850); c.scale(1.28, 1.28); kain(c, -L * 1.1 / 1.28, 0, L * 2.2 / 1.28, easeOut(u(t, 0.7, 3.4)), t, 1); c.restore();
    for (const [x, w] of [[-582, 0], [582, 0.25], [-716, 0.4], [716, 0.6]] as const) { const k = u(t, C + 0.1 + w, 0.8); if (k > 0) { c.save(); c.translate(x, 852); c.scale(x < 0 ? -0.82 : 0.82, 0.82); c.rotate((1 - easeOutBack(k)) * 1.35); umbul('#d8453a', '#8e2a22')(c, t + x); c.restore(); } }
    // cahaya kesaktian, di belakang semua orang
    if (sinar > 0) { glow(c, 0, KAKI - 230, 340, '#ffe08a', 0.55 * sinar); c.save(); c.translate(0, KAKI - 196); c.scale(1.24, 1.24); c.globalAlpha = sinar; prabaUtuh(c, 7, 7, t, easeOutBack(u(t, NOBAT, 0.5))); c.restore(); }
    // para saksi: Aji Saka sudah ada sejak awal, yang lain datang dari gerbang
    this.tamu.forEach((q, i) => { const datang = i ? u(t, C + 0.1 + i * 0.14, 1.3) : 1; if (datang <= 0) return; const x = lerp(q.dir * -(L + 80), q.x, smooth(datang)); q.a.update(datang < 1 ? 'run' : siap && i ? q.diam : 'berdiri', t + i, x / SKALA, 0, q.dir, dt, -60 - Math.sin(t + i) * 40); this.bayang(c, x, 48); c.save(); c.translate(0, KAKI); c.scale(1.32, 1.32); c.translate(x / 1.32 - x / SKALA, 0); q.a.draw(c, x / SKALA, 0, q.dir, { ...q.look, kosong: q.diam === 'berdiri' || !siap }); c.restore(); });
    // sang penjaga
    const mekar = u(t, NOBAT + 0.25, 0.6); if (mekar > 0) { c.save(); c.translate(-62, KAKI - 6 + (1 - easeOut(Math.min(1, mekar * 2))) * 500); payung(c, easeOutBack(mekar), t); c.restore(); }
    this.bayang(c, 0, 62); const a = siap ? this.raja : this.hero; a.update(siap ? 'berdiri' : t < C ? 'pandang' : 'berdiri', t, 0, 0, 1, dt, -70 - Math.sin(t * 0.9) * 50); c.save(); c.translate(0, KAKI); c.scale(SKALA, SKALA); a.draw(c, 0, 0, 1, { keris: 'lurus', kosong: true, mood: 'calm', power: 0, seam: 0 }); c.restore();
    // mahkota turun, lalu cahayanya mengubah pakaian penjaga menjadi busana raja
    const turun = u(t, C + 0.2, NOBAT - C - 0.2); if (turun > 0 && !siap) { const y = lerp(KAKI - 760, KAKI - 356, smooth(turun)); glow(c, 0, y, 150 + turun * 60, '#ffcf5a', 0.75); c.save(); c.translate(0, y); c.rotate(Math.sin(t * 2.2) * 0.05); c.scale(0.92, 0.92); drawMahkota(c); c.restore(); }
    const pijar = t > NOBAT - 0.12 ? Math.exp(-Math.abs(t - NOBAT) * 5) : 0; if (pijar > 0.02) { glow(c, 0, KAKI - 190, 420, '#fffbe0', pijar); c.strokeStyle = `rgba(255,251,224,${pijar})`; c.lineWidth = 16 * pijar; const r = 90 + (t - NOBAT) * 900; if (r > 0) { c.beginPath(); c.ellipse(0, KAKI - 190, r, r, 0, 0, TAU); c.stroke(); } }
    // melati dan kelopak kantil
    if (siap) for (let i = 0; i < 46; i++) { const lama = 6 + (i % 5), v = ((t - NOBAT) / lama + (i * 0.618) % 1), mulai = v >= (i * 0.618) % 1 && v >= 0.02 && (t - NOBAT) > ((1 - (i * 0.618) % 1) * lama) % lama * 0.4; if (!mulai) continue; const w = v % 1, x = ((i * 271) % (L * 2)) - L + Math.sin(t * 1.1 + i) * 34, y = lerp(-40, KAKI + 40, w); c.save(); c.translate(x, y); c.rotate(t * 1.4 + i); c.fillStyle = i % 3 ? '#fffdf2' : '#ffcf5a'; c.strokeStyle = 'rgba(74,32,56,.55)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 0, 10, 4.6 + Math.sin(t * 3 + i) * 2, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    c.setTransform(1, 0, 0, 1, 0, 0); const k = c.createLinearGradient(0, H * 0.78, 0, H); k.addColorStop(0, alfa('#2a1024', 0)); k.addColorStop(1, alfa('#2a1024', 0.72)); c.fillStyle = k; c.fillRect(0, H * 0.78, W, H * 0.22);
    if (this.kilat && pijar > 0.02) { c.fillStyle = `rgba(255,251,224,${pijar * 0.5})`; c.fillRect(0, 0, W, H); } const gelap = 1 - u(t, 0, 0.7); if (gelap > 0) { c.fillStyle = `rgba(26,16,22,${gelap})`; c.fillRect(0, 0, W, H); }
  }
  private bayang(c: C2, x: number, r: number) { c.fillStyle = 'rgba(74,32,46,.34)'; c.beginPath(); c.ellipse(x, KAKI + 2, r, r * 0.15, 0, 0, TAU); c.fill(); }
}
