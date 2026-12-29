/** Lapisan megah tiap ajian pemain: cahaya besar, retakan tanah, dan hantaman beruntun, setara Gelap Ngampar. */
import { TAU, clamp, easeOut, lerp } from '../core/math.ts';
import type { AjianId } from '../game/data.ts';
import { arc, kilau, lembu, retak, tanduk } from './ajian.ts';
import { lempeng } from './ajianSakti.ts';
import { API_GENI, api } from './api.ts';
import { glow, type Fx } from './fx.ts';
import { cakraAksara } from './aksara.ts';

type C2 = CanvasRenderingContext2D;
type Lantai = (x: number) => number;
const unit = (v: number) => clamp(v, 0, 1), R = Math.random, rr = (a: number, b: number) => a + (b - a) * R();

/** Efek yang baru mulai sesudah `tunda` detik, supaya hantaman datang bergiliran. */
const nanti = (fx: Fx, tunda: number, lama: number, gambar: (c: C2, u: number, t: number) => void, depan = true) =>
  fx.add(tunda + lama, (c, _, t) => { if (t >= tunda) gambar(c, (t - tunda) / lama, t - tunda); }, false, depan);

/** Bintang benturan berlengan panjang dengan cahaya di sekelilingnya. */
function bintang(fx: Fx, x: number, y: number, warna: string, s = 1, tunda = 0) {
  nanti(fx, tunda, 0.36, (c, u) => {
    c.translate(x, y); c.globalAlpha = (1 - u) ** 1.4; glow(c, 0, 0, 200 * s, warna, 0.9);
    c.scale(210 * s * easeOut(unit(u * 5)), 104 * s * (1 - u)); c.fillStyle = '#fffef4'; c.fill(kilau);
  });
}
/** Tanah gosong yang merekah dan menyala di titik hantam. */
function rekah(fx: Fx, x: number, y: number, warna: string, s = 1, tunda = 0) {
  nanti(fx, tunda, 0.95, (c, u) => {
    c.translate(x, y + 3); c.scale(s, 0.26 * s); c.globalAlpha = 0.9 * (1 - u ** 2); c.fillStyle = '#120c1c'; c.beginPath(); c.arc(0, 0, 96 * easeOut(unit(u * 6)), 0, TAU); c.fill();
    const k = easeOut(unit(u * 5)); c.scale(k, k); for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); arc(c, retak, 3.4 * (1 - u * 0.6), warna); }
  }, false);
}
/** Tiang cahaya: tiga lapis meruncing ke langit, intinya putih. Biasanya di belakang tokoh supaya badannya tetap terbaca. */
function tiang(fx: Fx, x: number, y: number, warna: string, lebar: number, tinggi: number, tunda = 0, lama = 0.6, depan = false) {
  const serat = Array.from({ length: 7 }, () => ({ x: rr(-0.9, 0.9), v: rr(0.8, 1.7), p: rr(0.12, 0.3) }));
  nanti(fx, tunda, lama, (c, u) => {
    const h = tinggi * easeOut(unit(u * 6)), w = lebar * (1 - u) ** 0.7; c.translate(x, y); c.globalCompositeOperation = 'lighter';
    for (const [k, q, a] of [[1.7, warna, 0.34], [1, warna, 0.75], [0.42, '#ffffff', 0.95]] as const) {
      const g = c.createLinearGradient(0, 0, 0, -h); g.addColorStop(0, q); g.addColorStop(0.55, q); g.addColorStop(1, 'rgba(0,0,0,0)'); c.globalAlpha = a * (1 - u * 0.5); c.fillStyle = g;
      c.beginPath(); c.moveTo(-w * k, 6); c.quadraticCurveTo(-w * k * 0.7, -h * 0.4, -w * k * 0.45, -h); c.lineTo(w * k * 0.45, -h); c.quadraticCurveTo(w * k * 0.7, -h * 0.4, w * k, 6); c.fill();
    }
    c.globalAlpha = 1 - u; c.fillStyle = '#fff'; for (const s of serat) { const v = (u * s.v * 1.6) % 1; c.fillRect(s.x * w * 1.6, -h * v - h * s.p * 0.5, 2.6, h * s.p * 0.5); }
  }, depan);
}
/** Lautan api: dua baris lidah menjalar menjauh dari `x`; baris belakang lebih tinggi dan ada di balik tokoh. */
function lautanApi(fx: Fx, x: number, dir: number, jauh: number, lantai: Lantai) {
  for (const depan of [false, true]) {
    const jarak = depan ? 40 : 48, benih = Array.from({ length: Math.floor(jauh / jarak) }, (_, i) => { const X = x + dir * (24 + i * jarak + rr(-9, 9)); return { x: X, y: lantai(X) + (depan ? 9 : 0), f: R() * 9, l: rr(0.34, 0.48), tinggi: depan ? rr(54, 104) : (i % 3 === 1 ? rr(250, 320) : rr(130, 200)), mulai: i * jarak / 1050, lama: rr(0.62, 0.84) }; });
    fx.add(jauh / 1050 + 0.86, (c, _, t) => {
      const nyala = benih.map((b) => { const u = (t - b.mulai) / b.lama; return { ...b, arah: dir, h: u <= 0 || u >= 1 ? 0 : b.tinggi * (u < 0.24 ? easeOut(u / 0.24) * 1.12 : 1.12 - 0.12 * unit((u - 0.24) * 5)) * (1 - unit((u - 0.55) / 0.45) ** 1.5) }; }).filter((b) => b.h > 4);
      if (!depan) for (let i = 0; i < nyala.length; i += 3) glow(c, nyala[i]!.x, nyala[i]!.y - nyala[i]!.h * 0.4, 60 + nyala[i]!.h * 0.8, '#ff5a10', 0.42);
      api(c, nyala, t, API_GENI, depan ? 5 : 7);
    }, false, depan);
  }
  // gumpal api kecil yang lepas dari ujung lidah lalu mengecil
  for (let i = 0; i < 16; i++) { const X = x + dir * rr(60, jauh), Y = lantai(X), t0 = Math.abs(X - x) / 1050 + rr(0.12, 0.3), z = rr(24, 46), f = R() * 9; nanti(fx, t0, rr(0.4, 0.6), (c, u, t) => api(c, [{ x: X + dir * u * 70, y: Y - 190 - u * 190, h: z * (1 - u), f, l: 0.5, arah: dir }], t, API_GENI, 4)); }
  fx.burst(46, () => { const X = x + dir * rr(20, jauh * 0.8); return { x: X, y: lantai(X) - rr(0, 90), vx: dir * rr(30, 330), vy: rr(-620, -160), g: -60, drag: 0.97, kind: 'ember', color: R() < 0.5 ? '#ffd257' : '#ff7a1a', size: rr(4, 9), life: rr(0.7, 1.5) }; });
}

/** Sosok gaib raksasa di belakang penjaga: garis bercahaya, badan tembus pandang. */
function sosok(fx: Fx, x: number, y: number, warna: string, lama: number, gambar: (c: C2, lapis: (p: Path2D, isi: string, lw?: number) => void, u: number) => void) {
  fx.add(lama, (c, u) => {
    const k = lerp(0.55, 1, easeOut(unit(u * 4.5))) + u * 0.06; c.translate(x, y); c.scale(k, k); c.globalAlpha = unit(u * 9) * unit((1 - u) * 2.2) * 0.92; glow(c, 0, 0, 300, warna, 0.7);
    gambar(c, (p, isi, lw = 5) => { c.save(); c.globalAlpha *= 0.62; c.fillStyle = isi; c.fill(p); c.restore(); arc(c, p, lw * 0.55, warna); }, u);
  }, false, false);
}
/** Percik ke segala arah yang memanjang mengikuti lajunya. */
const percik = (fx: Fx, x: number, y: number, n: number, warna: string, laju = 900, naik = 0) => fx.burst(n, () => { const a = R() * TAU, v = rr(0.25, 1) * laju; return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - naik, g: 900, color: R() < 0.45 ? '#ffffff' : warna, size: rr(5, 11), life: rr(0.25, 0.6) }; });

const sayapGaib = new Path2D('M0,40 C-18,-6 -52,-40 -96,-54 C-150,-72 -206,-66 -262,-104 C-254,-70 -240,-52 -218,-40 C-236,-38 -248,-40 -258,-44 C-242,-14 -218,0 -190,4 C-202,10 -212,12 -222,12 C-196,36 -164,40 -136,34 C-142,42 -150,48 -158,52 C-116,66 -70,62 -34,50 C-22,62 -10,74 0,92 C10,74 22,62 34,50 C70,62 116,66 158,52 C150,48 142,42 136,34 C164,40 196,36 222,12 C212,12 202,10 190,4 C218,0 242,-14 258,-44 C248,-40 236,-38 218,-40 C240,-52 254,-70 262,-104 C206,-66 150,-72 96,-54 C52,-40 18,-6 0,40Z');
const leherGaib = new Path2D('M-10,44 C-22,8 -20,-22 -4,-48 C8,-68 10,-86 -2,-98 C-8,-104 -18,-104 -26,-98 L-46,-92 L-28,-88 C-18,-90 -12,-84 -16,-74 C-34,-44 -36,4 -10,44Z');
/** Gunungan wayang: gerbang para bala keluar ke medan. */
const gunungan = new Path2D('M0,-250 C16,-206 40,-184 70,-150 C108,-106 122,-62 104,-22 C96,-2 92,12 96,34 L-96,34 C-92,12 -96,-2 -104,-22 C-122,-62 -108,-106 -70,-150 C-40,-184 -16,-206 0,-250Z');
const pohon = new Path2D('M0,30 L0,-196 M0,-40 C-30,-50 -56,-60 -70,-88 M0,-40 C30,-50 56,-60 70,-88 M0,-86 C-24,-94 -44,-108 -52,-134 M0,-86 C24,-94 44,-108 52,-134 M0,-132 C-14,-140 -24,-152 -28,-170 M0,-132 C14,-140 24,-152 28,-170'), gapura = new Path2D('M-34,34 L-34,-4 L0,-34 L34,-4 L34,34Z');

export function megah(fx: Fx, id: AjianId, x: number, y: number, dir: number, lantai: Lantai) {
  switch (id) {
    case 1: // lautan api menjalar menyusul puncak ombaknya
      bintang(fx, x + dir * 60, y - 20, '#ff8a1f', 1.1); rekah(fx, x + dir * 60, y, '#ff7a1a', 1.4); lautanApi(fx, x + dir * 40, dir, 940, lantai);
      for (let i = 0; i < 3; i++) { const X = x + dir * (320 + i * 260); rekah(fx, X, lantai(X), '#ff7a1a', 1.1, 0.24 + i * 0.24); } break;
    case 2: { // telapak: cahaya menembus ke seberang, tanah di bawahnya remuk
      const X = x + dir * 230; bintang(fx, X, y - 110, '#ffb52e', 1.5); rekah(fx, X, y, '#ffb01e', 1.5); fx.lines(X, y - 110, '#fff0b8', 22, 190, 0.3);
      for (let i = 0; i < 4; i++) tiang(fx, X + dir * (i * 84 - 20), lantai(X), '#ffab22', 24 - i * 3, 460 - i * 60, 0.03 + i * 0.05, 0.42); percik(fx, X, y - 110, 26, '#ffc83e', 1200); break;
    }
    case 3: // lembu raksasa menunduk di belakang badan
      tiang(fx, x, y, '#ffb52e', 74, 620, 0, 0.7); rekah(fx, x, y, '#ffc23e', 1.3); bintang(fx, x, y - 12, '#ffc23e', 1.1);
      sosok(fx, x, y - 128, '#ffb52e', 1.05, (c, lapis) => { c.scale(1.9, 1.9); lapis(lembu, '#8a4a12'); lapis(tanduk, '#fff0b8', 3); }); percik(fx, x, y - 90, 20, '#ffd873', 760, 180); break;
    case 5: // cahaya bumi menyembur dari sela batu
      bintang(fx, x + dir * 40, y - 14, '#ff9a3a', 1.2); fx.s.zoom = 0.04;
      for (let i = 0; i < 6; i++) { const X = x + dir * (100 + i * 108), Y = lantai(X), t = 0.04 + i * 0.075; rekah(fx, X, Y, '#ff8a2a', 1, t); tiang(fx, X, Y, '#ff9436', 30, 330 + i * 26, t, 0.5); fx.burst(4, () => ({ x: X + rr(-30, 30), y: Y - 10, vx: rr(-260, 260), vy: rr(-980, -420), g: 1500, kind: 'shard', color: R() < 0.5 ? '#e0954e' : '#7c4a30', size: rr(7, 15), life: 1 })); }
      break;
    case 6: // gulungan kabut menutup layar dari dua sisi, bulan pucat di baliknya
      fx.add(1.2, (c, u) => { c.translate(x, y - 190); c.globalAlpha = unit(u * 6) * unit((1 - u) * 2.4) * 0.6; glow(c, 0, 0, 280, '#7fb4c6', 0.8); c.fillStyle = '#b9d3dd'; c.beginPath(); c.arc(0, 0, 104, 0, TAU); c.fill(); c.fillStyle = '#93b4c1'; for (const [a, b, r] of [[-44, -40, 20], [38, -10, 27], [-30, 34, 13]] as const) { c.beginPath(); c.arc(a, b, r, 0, TAU); c.fill(); } }, false, false);
      for (let i = 0; i < 16; i++) {
        const d = i % 2 ? 1 : -1, h = 10 + (i % 8) * 34, r = rr(120, 190), ke = rr(0, 210), f = R() * 6;
        nanti(fx, i * 0.018, 1.2, (c, u, t) => {
          c.translate(x + d * lerp(720, ke, easeOut(unit(u * 1.5))), y - h + Math.sin(t * 4 + f) * 9); c.scale(1.7, 0.42); c.globalAlpha = unit(u * 5) * unit((1 - u) * 2) * 0.6;
          for (const [ox, oy, k] of [[0, 0, 1], [r * 0.6, -r * 0.3, 0.7], [-r * 0.6, -r * 0.16, 0.62]] as const) { const g = c.createRadialGradient(ox, oy, 0, ox, oy, r * k); g.addColorStop(0, i % 3 ? '#e3f1f5' : '#a9c8d4'); g.addColorStop(0.5, i % 3 ? '#e3f1f588' : '#a9c8d488'); g.addColorStop(1, '#a9c8d400'); c.fillStyle = g; c.fillRect(ox - r * k, oy - r * k, r * k * 2, r * k * 2); }
        }, i % 3 === 0);
      }
      break;
    case 7: // belibis agung membentangkan sayap
      bintang(fx, x, y - 130, '#bcd8ff', 1.3); tiang(fx, x, y, '#a9cbff', 52, 560, 0, 0.6);
      sosok(fx, x, y - 190, '#a9ccff', 1.05, (c, lapis, u) => { const k = 1 + Math.sin(u * 15) * 0.09 * (1 - u); c.save(); c.scale(1.2 * k, 1.2 / k); lapis(sayapGaib, '#eaf3ff'); c.restore(); c.scale(-dir * 1.2, 1.2); lapis(leherGaib, '#ffffff', 3.4); });
      fx.burst(34, () => ({ x: x + rr(-260, 260), y: y - rr(80, 400), vx: rr(-240, 240), vy: rr(-120, 120), g: 90, drag: 0.96, kind: 'leaf', color: R() < 0.7 ? '#ffffff' : '#bcd4f6', size: rr(8, 17), life: rr(0.7, 1.4) })); break;
    case 8: // ledakan kedua dan bumi yang pecah melingkar
      tiang(fx, x, y, '#ff4f86', 120, 900, 0, 0.6); rekah(fx, x, y, '#ff5f8f', 2.5); bintang(fx, x, y - 100, '#ff6f9c', 2);
      for (let i = 0; i < 8; i++) { const d = i % 2 ? 1 : -1, X = x + d * (120 + (i >> 1) * 74), Y = lantai(X), t = 0.07 + (i >> 1) * 0.06; tiang(fx, X, Y, '#ff5f8f', 28, 430 - (i >> 1) * 60, t, 0.42); bintang(fx, X, Y - 6, '#ff7fa6', 0.55, t); }
      break;
    case 9: // raga dan sukma dipisahkan dua tiang cahaya dan gelang yang naik
      tiang(fx, x, y, '#4fc6ee', 56, 680, 0, 0.75); tiang(fx, x + dir * 128, y, '#a5ecff', 44, 680, 0.08, 0.75); bintang(fx, x + dir * 64, y - 110, '#8fe6ff', 1.3); rekah(fx, x, y, '#5fd0f4', 1.2);
      for (let i = 0; i < 5; i++) nanti(fx, i * 0.07, 0.7, (c, u) => { c.translate(x + dir * 128 * unit(u * 2.4), y - 10 - u * 330); c.scale(1, 0.26); c.globalAlpha = 1 - u; c.strokeStyle = i % 2 ? '#e6faff' : '#5fd0f4'; c.lineWidth = 9 * (1 - u) + 1; c.beginPath(); c.arc(0, 0, 78 + i * 7, 0, TAU); c.stroke(); });
      percik(fx, x + dir * 64, y - 100, 20, '#8fe6ff', 640, 260); break;
    case 10: // tanah menyala hijau, kawanan maung melompat keluar darinya
      rekah(fx, x - dir * 90, y, '#b8e84a', 1.8); bintang(fx, x - dir * 90, y - 10, '#c8f04a', 0.8); fx.s.zoom = 0.04; tiang(fx, x - dir * 90, y, '#a8dc3a', 90, 420, 0, 0.5);
      for (let i = 0; i < 5; i++) { const X = x + dir * (60 + i * 150), t = 0.05 + i * 0.13; rekah(fx, X, lantai(X), '#b8f23e', 0.75, t); } break;
    case 11: // sepuluh tiang indra menyala bergiliran
      bintang(fx, x, y - 120, '#d79bff', 1.8); rekah(fx, x, y, '#c98aff', 1.8);
      for (let i = 0; i < 10; i++) { const X = x + (i - 4.5) * 118, Y = lantai(X); tiang(fx, X, Y, i % 2 ? '#ffd873' : '#b46ff0', 24, 560, Math.abs(i - 4.5) * 0.045, 0.62); bintang(fx, X, Y - 6, i % 2 ? '#ffd873' : '#c98aff', 0.5, Math.abs(i - 4.5) * 0.045); }
      break;
    case 12: // angin berlapis dan bajra yang menyambar di jalurnya
      bintang(fx, x + dir * 60, y - 100, '#9ff5e6', 1.2);
      for (let i = 0; i < 9; i++) nanti(fx, i * 0.045, 0.6, (c, u) => { c.translate(x + dir * (40 + i * 58 + u * 120), y - 20 - (i % 4) * 58); c.scale(dir, 0.36); c.globalAlpha = 1 - u; c.lineCap = 'round'; for (const [w, q] of [[15, '#0f3f42'], [9, i % 2 ? '#8ff0de' : '#f4fffd']] as const) { c.strokeStyle = q; c.lineWidth = w * (1 - u * 0.7); c.beginPath(); c.arc(0, 0, 70 + u * 110, -2.2 + u * 2, 0.7 + u * 2.6); c.stroke(); } });
      for (let i = 0; i < 4; i++) { const X = x + dir * (170 + i * 170), Y = lantai(X), t = 0.14 + i * 0.13, p = new Path2D(); let q = 0; p.moveTo(0, 0); for (let j = 1; j < 13; j++) { q += rr(-34, 34); p.lineTo(q, -j * 52); } nanti(fx, t, 0.26, (c, u) => { c.translate(X, Y); c.globalAlpha = (1 - u) ** 1.4; arc(c, p, 5 * (1 - u), '#4fe0cc'); }); bintang(fx, X, Y - 4, '#7ff0de', 0.8, t); rekah(fx, X, Y, '#5fe0d0', 0.8, t); }
      break;
    case 13: { // gunungan menjulang, lalu bala keluar dari gerbangnya
      const X = x - dir * 90; rekah(fx, x, y, '#ffb45a', 1.7); bintang(fx, X, y - 30, '#ffc27a', 1.5); fx.s.zoom = 0.04;
      sosok(fx, X, y - 34, '#ffb045', 1.3, (c, lapis) => { c.scale(1.45, 1.45); lapis(gunungan, '#5c2240'); c.lineCap = 'round'; arc(c, pohon, 2.2, '#ffb045'); c.fillStyle = '#fff3cf'; c.fill(gapura); });
      for (let i = 0; i < 6; i++) { const q = X + (i - 2.5) * 130; tiang(fx, q, lantai(q), '#ffb45a', 20, 420, 0.05 + Math.abs(i - 2.5) * 0.06, 0.55); } percik(fx, X, y - 120, 24, '#ffcf8a', 820, 240); break;
    }
    case 14: // enam lempeng baja raksasa mengunci, lalu berdentang
      tiang(fx, x, y, '#7fb4ff', 62, 620, 0.1, 0.55); rekah(fx, x, y, '#9cc8ff', 1.4, 0.1); bintang(fx, x, y - 105, '#b9d8ff', 1.6, 0.12); percik(fx, x, y - 105, 26, '#b9d8ff', 1050);
      fx.add(0.8, (c, u) => { const k = easeOut(unit(u * 6)); c.translate(x, y - 105); c.globalAlpha = unit((1 - u) * 2.6); glow(c, 0, 0, 240, '#8fbcff', 0.7); c.rotate((1 - k) * 1.8); for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6); c.translate(lerp(330, 104, k) + unit((u - 0.6) * 2.5) * 60, 0); c.rotate(-i * TAU / 6); lempeng(c, 58, i % 2 ? '#8fb6ea' : '#c4deff'); c.restore(); } }, false, false); break;
    case 15: // prasasti dan ombaknya digambar di musi.ts; di sini cahaya dan air yang memancar di tepi
      bintang(fx, x, y - 10, '#7ff5e2', 1.1); tiang(fx, x, y, '#4fe0cc', 120, 640, 0, 0.8); rekah(fx, x, y, '#7ff5e2', 1.7);
      for (const d of [-1, 1]) fx.burst(22, () => ({ x: x + d * rr(80, 330), y: y - rr(20, 90), vx: d * rr(120, 460), vy: rr(-760, -260), g: 1200, color: R() < 0.5 ? '#ffffff' : '#8ff5e6', size: rr(6, 12), life: rr(0.5, 0.95) }));
      break;
    case 18: // tanah retak diapit tiang emas; maungnya sendiri datang dari tiap loncatan petir
      rekah(fx, x, y, '#ffc52e', 1.9); bintang(fx, x, y - 140, '#ffd23f', 1.6); fx.s.zoom = 0.05; for (const d of [-1, 1]) tiang(fx, x + d * 130, y, '#ffd23f', 34, 640, 0.04, 0.6);
      percik(fx, x, y - 120, 24, '#ffe27a', 980, 220); break;
    case 19: // cincin aksara berputar di balik punggung
      rekah(fx, x, y, '#8f9dff', 1.5); bintang(fx, x + dir * 50, y - 120, '#8f9dff', 1.2);
      sosok(fx, x, y - 130, '#8f9dff', 1.15, (c, _, u) => cakraAksara(c, u, u * 1.15)); percik(fx, x + dir * 60, y - 110, 18, '#c9d0ff', 760, 120); break;
    default: break;
  }
}
