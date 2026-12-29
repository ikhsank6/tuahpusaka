import { genta } from './pasai.ts';
import { TAU, clamp, easeOut } from '../core/math.ts';
import { AJIAN, type AjianId } from '../game/data.ts';
import { glow, type Fx } from './fx.ts';
import { INK } from './ink.ts';
import { drawTombak } from './keris.ts';
import { Actor } from './characters.ts';
import { CLIPS } from './clips.ts';

type C2 = CanvasRenderingContext2D;
const unit = (v: number) => clamp(v, 0, 1), R = Math.random, rr = (a: number, b: number) => a + (b - a) * R();

// ───────────── Rengkah Gunung: tonggak batu berlapis yang mendesak keluar dari tanah
const tonggak = [new Path2D('M-52,14 L-46,-88 L-28,-132 L-14,-118 L4,-206 L22,-150 L34,-164 L44,-70 L56,14Z'), new Path2D('M-54,14 L-40,-120 L-22,-108 L-8,-186 L14,-214 L26,-140 L46,-108 L54,14Z')];
const sisi = [new Path2D('M4,-206 L22,-150 L34,-164 L44,-70 L56,14 L10,14 L16,-90Z'), new Path2D('M14,-214 L26,-140 L46,-108 L54,14 L8,14 L18,-96Z')];
const lapis = new Path2D('M-46,-30 L-12,-40 L14,-28 L52,-38 M-42,-74 L-8,-86 L18,-72 L44,-84 M-26,-116 L4,-130 L28,-118');
export function batu(fx: Fx, x: number, y: number, dir: number, k = 1) {
  const n = R() < 0.5 ? 0 : 1, miring = dir * rr(0.02, 0.16), s = rr(0.86, 1.08) * k; fx.shake(9 * k);
  fx.add(0.85, (c, u) => {
    const naik = u < 0.12 ? easeOut(u / 0.12) * 1.08 : 1.08 - 0.08 * unit((u - 0.12) * 12), turun = unit((u - 0.62) / 0.38) ** 2;
    c.beginPath(); c.rect(x - 150, y - 330, 300, 334); c.clip(); c.translate(x, y + turun * 250); c.rotate(miring); c.scale(s, s * naik); c.lineJoin = 'round';
    c.fillStyle = '#c08048'; c.strokeStyle = INK; c.lineWidth = 6; c.stroke(tonggak[n]!); c.fill(tonggak[n]!); c.fillStyle = '#7c4a30'; c.fill(sisi[n]!);
    c.save(); c.clip(tonggak[n]!); c.strokeStyle = '#f0b878'; c.lineWidth = 5; c.stroke(lapis); c.strokeStyle = 'rgba(60,26,20,.55)'; c.lineWidth = 2.5; c.translate(0, 7); c.stroke(lapis); c.restore();
  });
  fx.add(0.6, (c, u) => { c.translate(x, y + 2); c.scale(1, 0.24); c.globalAlpha = 1 - u; c.fillStyle = '#2c1712'; c.beginPath(); for (let i = 0; i < 14; i++) { const a = i * TAU / 14, r = (i % 2 ? 58 : 104) * easeOut(unit(u * 6)); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.fill(); }, false, false);
  fx.dust(x, y, 7, 0, '#c9a37c'); fx.burst(7, () => ({ x: x + rr(-40, 40), y: y - rr(20, 120), vx: rr(-300, 300), vy: rr(-620, -160), g: 1700, kind: 'shard', color: R() < 0.5 ? '#c08048' : '#7c4a30', size: rr(5, 13), life: 0.7 }));
}

// ───────────── Halimun
export function halimun(fx: Fx, x: number, y: number) {
  fx.ring(x, y, AJIAN[6].color, 210, 0.6, 0.5, 8);
  fx.burst(18, () => ({ x: x + rr(-60, 60), y: y + rr(-70, 90), vx: rr(-330, 330), vy: rr(-70, 20), drag: 0.95, kind: 'dust', color: R() < 0.5 ? '#dcecf0' : '#8fb0bb', size: rr(16, 38), life: rr(0.5, 0.9) }));
}
/** Kabut tipis yang mengikuti penjaga; menipis menjelang habis. */
export function kabut(c: C2, x: number, y: number, t: number, sisa: number) {
  const k = unit(sisa * 2); c.save(); c.translate(x, y);
  for (let i = 0; i < 7; i++) { const a = t * (0.7 + i * 0.09) + i * 1.9; c.save(); c.translate(Math.cos(a) * (44 + i * 9), -14 - i * 24 + Math.sin(a * 1.3) * 8); c.scale(1, 0.34); c.globalAlpha = k * (0.3 - i * 0.022); c.fillStyle = i % 2 ? '#e6f2f5' : '#b9d4dc'; c.beginPath(); c.arc(0, 0, 62 - i * 3, 0, TAU); c.fill(); c.restore(); }
  c.restore();
}

// ───────────── Mliwis Putih: belibis putih, leher terjulur, sayap mengepak
const badanBurung = new Path2D('M-34,2 C-26,-10 -6,-13 8,-8 C18,-12 28,-17 38,-15 C45,-14 48,-9 46,-6 L56,-4 L45,-1 C36,1 28,0 20,5 C8,14 -14,14 -34,2Z M-34,2 L-52,-5 L-47,4 L-54,10 L-32,6Z');
const sayap = new Path2D('M-14,-4 C-24,-26 -20,-50 2,-68 C2,-52 8,-46 12,-34 C15,-22 12,-10 8,-4Z');
export function mliwis(c: C2, t: number, arah: number) {
  const balik = Math.abs(arah) > Math.PI / 2, kepak = Math.sin(t * 30); glow(c, 0, 0, 62, '#cfe4ff', 0.55); c.save(); c.rotate(arah); if (balik) c.scale(1, -1); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 5;
  c.save(); c.scale(0.86, 0.25 + 0.6 * kepak); c.stroke(sayap); c.fillStyle = '#b8cbe4'; c.fill(sayap); c.restore(); c.stroke(badanBurung); c.fillStyle = '#fbfdff'; c.fill(badanBurung);
  c.save(); c.scale(1, 0.35 + 0.75 * kepak); c.stroke(sayap); c.fillStyle = '#fbfdff'; c.fill(sayap); c.restore(); c.fillStyle = '#ffb02e'; c.fill(new Path2D('M46,-7 L57,-4 L45,-1Z')); c.fillStyle = INK; c.beginPath(); c.arc(38, -10, 2.2, 0, TAU); c.fill(); c.restore();
}
/** Siluet untuk ikon. */
export const siluetMliwis = (c: C2) => { c.fill(badanBurung); c.fill(sayap); }, siluetTapak = (c: C2) => c.fill(tapak);
export function bulu(fx: Fx, x: number, y: number, n: number) { fx.burst(n, () => ({ x: x + rr(-20, 20), y: y + rr(-20, 20), vx: rr(-320, 320), vy: rr(-300, 80), g: 160, drag: 0.94, kind: 'leaf', color: R() < 0.7 ? '#ffffff' : '#c9dcf4', size: rr(7, 13), life: rr(0.5, 1) })); }

// ───────────── Lebur Saketi: ledakan sekeliling yang ikut melenyapkan serangan lawan
const pecah = new Path2D('M0,-26 L9,-92 L4,-150 L-3,-96 L-10,-30Z');
export function lebur(fx: Fx, x: number, y: number) {
  fx.shake(22); fx.s.zoom = 0.07; fx.s.aber = 1; fx.s.flash = 0.3; fx.s.flashColor = '#ffd0dc';
  fx.add(0.62, (c, u) => {
    const k = easeOut(unit(u * 2.6)), a = 1 - u; c.translate(x, y); glow(c, 0, 0, 380 * k + 40, '#ff4f86', a * 0.85); c.globalAlpha = a;
    for (let i = 0; i < 18; i++) { c.save(); c.rotate(i * TAU / 18 + (i % 2) * 0.09); c.translate(0, -k * (120 + (i % 3) * 44)); const s = (0.7 + (i % 4) * 0.16) * (1 - u * 0.5); c.scale(s, s * (1 + k * 0.7)); c.fillStyle = i % 3 ? '#ff5f8f' : '#fff3da'; c.strokeStyle = INK; c.lineWidth = 3; if (u < 0.5) c.stroke(pecah); c.fill(pecah); c.restore(); }
    c.fillStyle = '#fffaf0'; c.beginPath(); c.arc(0, 0, 96 * (1 - unit(u * 2.4)), 0, TAU); c.fill();
  });
  fx.ring(x, y, '#ff5f8f', 330, 0.5, 1, 26); fx.ring(x, y, '#ffe9c8', 250, 0.36, 1, 12); fx.ring(x, y + 105, '#ff5f8f', 340, 0.55, 0.26, 16); fx.lines(x, y, '#ffd9e2', 26, 230, 0.36);
  fx.burst(34, () => { const a = R() * TAU, v = rr(320, 1150); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, color: R() < 0.5 ? '#ff5f8f' : '#ffe9c8', size: rr(5, 11), life: rr(0.3, 0.65) }; });
}

// ───────────── Ajian penguat diri
export function sukma(fx: Fx, x: number, y: number, dir: number) { fx.ring(x, y, AJIAN[9].color, 170, 0.5, 1, 9); fx.ring(x + dir * 128, y, '#e6faff', 130, 0.45, 1, 7); fx.lines(x + dir * 64, y, '#bdf0ff', 14, 150, 0.35); fx.s.aber = 0.7; }
const tapak = new Path2D('M0,30 C-20,30 -27,16 -17,4 C-11,-5 11,-5 17,4 C27,16 20,30 0,30Z M-27,-4 a8,11 -18 1,0 1,0Z M-9,-19 a8,12 -4 1,0 1,0Z M10,-19 a8,12 6 1,0 1,0Z M28,-4 a8,11 20 1,0 1,0Z');
export function gineng(fx: Fx, x: number, y: number, dir: number) {
  fx.shake(7); fx.ring(x, y, AJIAN[10].color, 250, 0.55, 0.28, 14);
  for (let i = 0; i < 4; i++) fx.add(1.1, (c, u) => { const v = unit((u - i * 0.09) * 6); if (!v) return; c.translate(x + dir * (60 + i * 92), y - 2 + (i % 2) * 9); c.scale(dir * 1.05 * v, 0.42 * v); c.rotate(0.9); c.globalAlpha = (1 - u) * 0.95; c.fillStyle = '#e6ff8a'; c.fill(tapak); }, true, false);
}
/** Mata dengan sepuluh berkas: lima indra penerima dan lima indra pelaku. */
export function dasa(c: C2, s: number, buka: number, putar: number, warna: string) {
  c.save(); c.scale(s, s); c.fillStyle = warna; for (let i = 0; i < 10; i++) { c.save(); c.rotate(putar + i * TAU / 10); c.beginPath(); c.moveTo(-4, -58); c.lineTo(0, i % 2 ? -86 : -100); c.lineTo(4, -58); c.fill(); c.restore(); }
  c.beginPath(); c.moveTo(-52, 0); c.quadraticCurveTo(0, -58 * buka, 52, 0); c.quadraticCurveTo(0, 58 * buka, -52, 0); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(0, 0, 17, 17 * buka, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -5 * buka, 5 * buka, 0, TAU); c.fill(); c.restore();
}
export function indra(fx: Fx, x: number, y: number) {
  fx.s.invert = 0.06; fx.shake(10); for (let i = 0; i < 3; i++) fx.ring(x, y, i % 2 ? '#ffe9a8' : AJIAN[11].color, 180 + i * 130, 0.5 + i * 0.14, 1, 14 - i * 3);
  fx.add(1, (c, u) => { c.translate(x, y - 150 - u * 20); c.globalAlpha = unit((1 - u) * 2.4); dasa(c, 0.5 + 0.5 * easeOut(unit(u * 4)), easeOut(unit(u * 5)), u * 0.7, '#f3dcff'); });
}
/** Gelang waktu di kaki: panjangnya menunjukkan sisa ajian penguat, warnanya menunjukkan yang mana. */
export function gelang(c: C2, x: number, y: number, daftar: readonly (readonly [AjianId, number, number])[], t: number) {
  let r = 62; for (const [id, sisa, penuh] of daftar) if (sisa > 0) { c.save(); c.translate(x, y + 3); c.scale(1, 0.24); c.lineCap = 'round'; c.globalAlpha = sisa < 1.2 ? 0.55 + 0.45 * Math.sin(t * 16) : 0.95; for (const [w, q] of [[13, INK], [8, AJIAN[id].color]] as const) { c.strokeStyle = q; c.lineWidth = w; c.beginPath(); c.arc(0, 0, r, Math.PI / 2 - Math.PI * unit(sisa / penuh), Math.PI / 2 + Math.PI * unit(sisa / penuh)); c.stroke(); } c.restore(); r += 19; }
}

// ───────────── Tebas Purnama
const purnamaLuar = new Path2D('M-26,-104 C44,-78 62,-34 62,0 C62,34 44,78 -26,104 C14,64 24,30 24,0 C24,-30 14,-64 -26,-104Z'), purnamaDalam = new Path2D('M-8,-84 C44,-58 54,-28 54,0 C54,28 44,58 -8,84 C28,50 34,26 34,0 C34,-26 28,-50 -8,-84Z');
export function purnama(c: C2, dir: number, t: number, sisa: number, warna: string, inti: string) {
  const k = unit(sisa * 7) * unit(t * 14); c.scale(dir, 1); glow(c, 10, 0, 170, warna, 0.6 * k); for (let i = 3; i > 0; i--) { c.save(); c.translate(-i * 30, 0); c.scale(1 - i * 0.08, 1 - i * 0.08); c.globalAlpha = k * 0.22; c.fillStyle = warna; c.fill(purnamaLuar); c.restore(); }
  c.globalAlpha = k; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 7; c.stroke(purnamaLuar); c.fillStyle = warna; c.fill(purnamaLuar); c.fillStyle = inti; c.fill(purnamaDalam);
}
/** Bulan yang membulat di belakang punggung selama tebasan ditahan. Penuh berarti siap dilepas. */
export function bulan(c: C2, x: number, y: number, u: number, t: number, warna: string) {
  if (u < 0.25) return; const k = unit((u - 0.25) / 0.75), penuh = u >= 1; c.save(); c.translate(x, y); c.globalAlpha = 0.35 + k * 0.5; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, 92, -Math.PI / 2, -Math.PI / 2 + TAU * k); c.stroke(); c.strokeStyle = penuh ? '#fffbe4' : warna; c.lineWidth = penuh ? 6 + Math.sin(t * 22) * 1.6 : 5; c.stroke();
  if (penuh) glow(c, 0, 0, 150, warna, 0.42 + Math.sin(t * 22) * 0.08); c.restore();
}

const kilatKecil = new Path2D('M4,-44 L-10,-8 L6,-4 L-8,34');
/** Lambang yang terkumpul selama rapalan ajian kelima dan seterusnya. */
export function rapalan(c: C2, id: AjianId, u: number, t: number) {
  const warna = AJIAN[id].color, k = easeOut(u); c.lineJoin = 'round';
  if (id === 5) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 1.6; c.save(); c.translate(Math.cos(a) * (96 - 40 * k), -30 * k * (1 + i % 3) + Math.sin(a) * 18); c.rotate(a * 2); c.beginPath(); c.moveTo(-13, 6); c.lineTo(-5, -13); c.lineTo(12, -5); c.lineTo(9, 11); c.closePath(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); c.fillStyle = i % 2 ? '#c08048' : '#7c4a30'; c.fill(); c.restore(); }
  else if (id === 6) for (let i = 0; i < 5; i++) { c.save(); c.rotate(t * 5 + i * TAU / 5); c.translate(0, -112 + 58 * k); c.scale(1, 0.4); c.globalAlpha *= 0.5; c.fillStyle = '#dcecf0'; c.beginPath(); c.arc(0, 0, 38, 0, TAU); c.fill(); c.restore(); }
  else if (id === 7) for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * TAU / 6 + t * 4); c.translate(0, -84 + 60 * k); c.rotate(0.8); c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(0, 0, 4.5, 15, 0, 0, TAU); c.stroke(); c.fill(); c.restore(); }
  else if (id === 8) { c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 30 + 26 * k, 0, TAU); c.fill(); c.fillStyle = warna; c.beginPath(); c.arc(0, 0, 25 + 26 * k, 0, TAU); c.fill(); c.fillStyle = '#fff3da'; c.beginPath(); c.arc(Math.sin(t * 30) * 3, 0, 12 + 20 * k, 0, TAU); c.fill(); }
  else if (id === 9) for (const d of [-1, 1]) { c.strokeStyle = warna; c.lineWidth = 5; c.beginPath(); c.ellipse(d * (6 + 46 * k), 0, 30, 96, 0, 0, TAU); c.stroke(); }
  else if (id === 10) { c.save(); c.scale(1 + k, 1 + k); c.fillStyle = '#e6ff8a'; c.strokeStyle = INK; c.lineWidth = 5; c.stroke(tapak); c.fill(tapak); c.restore(); }
  else if (id === 11) dasa(c, 1.5 - 0.5 * k, k, t * 2, '#f3dcff');
  else if (id === 12) { c.strokeStyle = warna; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = t * 12 + i * 1.26, r = 74 - 46 * k + i * 5; c.lineWidth = 6 - i * 0.7; c.beginPath(); c.arc(0, 0, r, a, a + 2.1); c.stroke(); } }
  else if (id === 13) {
    c.save(); c.beginPath(); c.rect(-260, -320, 520, 418); c.clip(); // pangkalnya masih di dalam tanah
    for (const d of [-1, 1]) for (let i = 2; i >= 0; i--) {
      const naik = easeOut(unit(u * 2.2 - i * 0.3)); if (naik <= 0) continue;
      c.save(); c.translate(d * (70 + i * 38), 100); c.rotate(-Math.PI / 2 + d * (0.05 + i * 0.09)); c.translate(62 - (1 - naik) * 190, 0); c.scale(1, d);
      glow(c, 96, 0, 34, warna, 0.55 * naik); drawTombak(c, 108 - i * 10); c.restore();
    }
    c.restore();
    for (const d of [-1, 1]) for (let i = 0; i < 3; i++) glow(c, d * (70 + i * 38), 96, 30 + Math.sin(t * 14 + i) * 5, warna, 0.6 * unit(u * 3 - i * 0.3));
  } // tombak bala yang bangkit dari tanah, mengapit badan
  else if (id === 16) { c.save(); c.translate(0, 26 + 20 * k); c.scale(0.14 + 0.2 * k, 0.14 + 0.2 * k); genta(c, Math.sin(t * 26) * 0.2 * k); c.restore(); c.strokeStyle = '#fff2c0'; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const v = (u * 2.4 + i / 3) % 1; c.save(); c.globalAlpha *= 1 - v; c.lineWidth = 6 * (1 - v) + 1; for (const m of [0, Math.PI]) { c.beginPath(); c.arc(0, 0, 40 + v * 70, m - 0.7, m + 0.7); c.stroke(); } c.restore(); } } // genta kecil bergetar di ujung pusaka
  else if (id === 19) for (let i = 0; i < 8; i++) { // huruf-huruf tersedot berputar ke telapak
    const a = i * TAU / 8 + t * 6, r = 110 - 74 * k; c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r * 0.7); c.rotate(a + Math.PI / 2); c.font = '26px "Noto Sans Javanese"'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.strokeStyle = INK; c.lineWidth = 5; c.strokeText('ꦱꦧꦢꦲꦏꦫꦮꦭ'[i]!, 0, 0); c.fillStyle = i % 2 ? warna : '#eef0ff'; c.fillText('ꦱꦧꦢꦲꦏꦫꦮꦭ'[i]!, 0, 0); c.restore();
  }
  else if (id === 17 || id === 18) for (let i = 0; i < 9; i++) { // kilat-kilat kecil berkumpul ke ujung pusaka
    c.save(); c.rotate(i * TAU / 9 + t * 2.4 + Math.floor(t * 20) % 2 * 0.12); c.translate(0, -(128 - 74 * k + (i % 3) * 18)); c.scale(0.5 + 0.35 * k, 0.5 + 0.35 * k);
    c.strokeStyle = INK; c.lineWidth = 11; c.stroke(kilatKecil); c.strokeStyle = warna; c.lineWidth = 6; c.stroke(kilatKecil); c.strokeStyle = '#fffdf2'; c.lineWidth = 2; c.stroke(kilatKecil); c.restore();
  }
  else if (id === 14) for (let i = 0; i < 6; i++) { // lempeng baja merapat ke badan
    const a = i * TAU / 6 + (1 - k) * 2.4; c.save(); c.translate(Math.cos(a) * (46 + 96 * (1 - k)), Math.sin(a) * (64 + 96 * (1 - k))); c.rotate(a * (1 - k)); lempeng(c, 24, warna); c.restore();
  }
}

/** Lempeng zirah bersegi enam dengan paku di tengahnya. */
export function lempeng(c: C2, r: number, warna: string) {
  c.beginPath(); for (let i = 0; i < 6; i++) c.lineTo(Math.cos(i * TAU / 6 + TAU / 12) * r, Math.sin(i * TAU / 6 + TAU / 12) * r); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.fillStyle = warna; c.fill();
  c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.moveTo(-r * 0.6, -r * 0.3); c.lineTo(0, -r * 0.66); c.lineTo(r * 0.6, -r * 0.3); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(0, r * 0.12, r * 0.16, 0, TAU); c.fill();
}
/** Tameng Waja yang sedang berlaku: lempeng baja mengitari badan, berkedip menjelang habis. */
export function zirahWaja(c: C2, x: number, y: number, sisa: number, t: number, depan: boolean) {
  if (sisa <= 0) return; const al = sisa < 1.2 ? 0.55 + 0.45 * Math.sin(t * 16) : 1;
  if (depan) glow(c, x, y, 118, 'rgba(185,217,255,.34)', al);
  for (let i = 0; i < 6; i++) { const a = t * 2.2 + i * TAU / 6, s = Math.sin(a); if ((s >= 0) !== depan) continue; c.save(); c.translate(x + Math.cos(a) * 62, y + s * 14 + (i % 2 ? -26 : 24)); c.globalAlpha = al * (depan ? 1 : 0.6); c.scale(0.45 + Math.abs(s) * 0.55, 1); lempeng(c, 13, '#b9d8ff'); c.restore(); }
}

// ───────────── Bayu Bajra: puting beliung berpita yang menyala sambar di dalamnya
export function pusaran(c: C2, t: number, sisa: number) {
  const k = unit(t * 9) * unit(sisa * 5); if (k <= 0) return;
  c.save(); c.scale(0.5 + k * 0.5, k); c.lineCap = 'round';
  glow(c, 0, -110, 190, '#b4f4ea', 0.42 * k);
  for (let i = 0; i < 9; i++) {
    const u = i / 8, y = -10 - u * 230, rx = 26 + u * 70 + Math.sin(t * 9 + i) * 6, ry = 8 + u * 13, goyang = Math.sin(t * 7 + i * 0.9) * (4 + u * 14), a = t * 15 + i * 1.7;
    for (const [w, warna] of [[9, INK], [5, i % 2 ? '#b4f4ea' : '#f4fffd']] as const) { c.strokeStyle = warna; c.lineWidth = w * (0.55 + u * 0.6); c.beginPath(); c.ellipse(goyang, y, rx, ry, 0, a, a + 4.2); c.stroke(); }
  }
  c.strokeStyle = '#fffbe0'; c.lineWidth = 3.4; c.lineJoin = 'bevel'; c.beginPath(); // bajra: sambaran di poros pusaran
  for (let i = 0; i <= 8; i++) c.lineTo(Math.sin(i * 4.7 + Math.floor(t * 18)) * (8 + i * 4), -10 - i * 28);
  c.stroke();
  for (let i = 0; i < 7; i++) { const a = t * 11 + i * 0.9, u = (t * 1.6 + i * 0.31) % 1; c.save(); c.translate(Math.cos(a) * (34 + u * 60), -u * 220); c.rotate(a * 2); c.fillStyle = i % 2 ? '#9fb86a' : '#dcb978'; c.beginPath(); c.ellipse(0, 0, 7, 3, 0, 0, TAU); c.fill(); c.restore(); } // daun yang terangkat
  c.restore();
}

// ───────────── Balasewu: satu barisan bala bayangan menerjang bersama tombaknya
/** [mundur, turun, besar, selisih langkah]; yang lebih tinggi di layar digambar lebih dulu */
const PRAJURIT = [[-62, -20, 0.84, 3], [8, -6, 0.93, 0], [-112, 8, 1.02, 5]] as const;
const BINGKAI = 8, LEBAR = 440, TINGGI = 300, KAKI = { x: 180, y: 268 }, HALUS = 1.5;
let bala: HTMLCanvasElement[] | undefined;
/** Siluet prajurit dipanggang sekali: rig yang sama dengan tokoh lain, diberi tepi emas, mata, dan kilap tombak. */
function panggang(): HTMLCanvasElement[] {
  const a = new Actor('prajurit'), rupa = { keris: 'lurus', mood: 'angry', power: 0, seam: 0 } as const;
  const lama = CLIPS.serbu!.dur, dt = lama / BINGKAI / 4;
  let t = 0, x = 0; const maju = () => { t += dt; x += 420 * dt; a.update('serbu', t, x, 0, 1, dt, -420); };
  while (t < lama * 2 - dt / 2) maju(); // kain dan rambut sempat tertiup ke belakang
  return Array.from({ length: BINGKAI }, () => {
    for (let i = 0; i < 4; i++) maju();
    const lembar = () => { const k = document.createElement('canvas'); k.width = LEBAR * HALUS; k.height = TINGGI * HALUS; const q = k.getContext('2d')!; q.scale(HALUS, HALUS); q.translate(KAKI.x - x, KAKI.y); return [k, q] as const; };
    const [kanvas, g] = lembar(), [isi, h] = lembar();
    const lapis = (r: number, warna: string) => { for (let i = 0; i < 8; i++) { g.save(); g.translate(Math.cos(i * TAU / 8) * r, Math.sin(i * TAU / 8) * r); a.draw(g, x, 0, 1, rupa, warna); g.restore(); } };
    lapis(3.6, INK); lapis(2.1, '#ffc27a'); // tepi emas di luar tubuh
    // tubuhnya digambar utuh lalu dirona ungu, supaya busana dan wajahnya masih terbaca
    a.draw(h, x, 0, 1, rupa); h.globalCompositeOperation = 'source-atop';
    h.fillStyle = 'rgba(72,34,92,.62)'; h.fillRect(x - KAKI.x, -KAKI.y, LEBAR, TINGGI);
    const nyala = h.createLinearGradient(0, -90, 0, 6); nyala.addColorStop(0, 'rgba(255,170,90,0)'); nyala.addColorStop(1, 'rgba(255,170,90,.6)'); h.fillStyle = nyala; h.fillRect(x - KAKI.x, -KAKI.y, LEBAR, TINGGI); // kakinya larut jadi api
    g.drawImage(isi, x - KAKI.x, -KAKI.y, LEBAR, TINGGI);
    const { a: pangkal, b: ujung } = a.weaponTip(x, 0, 1, 156);
    g.lineCap = 'round'; g.strokeStyle = '#ffe4bc'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(pangkal.x, pangkal.y); g.lineTo(ujung.x, ujung.y); g.stroke();
    const k = a.scale, kepala = a.joints.head; g.fillStyle = '#fff6e0'; g.shadowColor = '#ffc27a'; g.shadowBlur = 9;
    g.beginPath(); g.ellipse(x + kepala.x * k + 9, kepala.y * k - 1, 6, 2.2, -0.12, 0, TAU); g.fill();
    return kanvas;
  });
}
export function barisan(c: C2, t: number, sisa: number) {
  const k = unit(t * 7) * unit(sisa * 4); if (k <= 0) return;
  bala ??= panggang();
  c.save(); c.globalAlpha *= k;
  glow(c, -30, -90, 210, '#ffc27a', 0.4 * k);
  for (const [dx, dy, s, geser] of PRAJURIT) c.drawImage(bala[(Math.floor(t * 15) + geser) % BINGKAI]!, dx - KAKI.x * s, dy - KAKI.y * s, LEBAR * s, TINGGI * s);
  c.strokeStyle = 'rgba(255,214,160,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = -190 - ((t * 620 + i * 47) % 140), y = -16 - i * 24; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 46, y); c.stroke(); }
  c.restore();
}
