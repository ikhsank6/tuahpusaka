/** Busana raja: mahkota tinggi berukir, sumping, kalung bersusun, kelat bahu, sabuk emas, kain biru berwiru, dan sampur putih yang melingkar di pinggul.
 *  Mengikuti foto busana dan lukisan perhiasan Prabu Siliwangi dari pengguna; yang diambil hanya pakaian dan perhiasannya. */
import { TAU } from '../core/math.ts';
import type { HeroId } from '../game/data.ts';
import { brow, eye, faceBase, mouth, type HeadOpts } from './heads.ts';
import { INK, cel, col, isOverride, limb2, line, mat, ribbon, smoothPath, type Mat } from './ink.ts';
import { drawPusaka } from './keris.ts';
import { bunga, mahkota, sumping } from './mahkota.ts';
import { GOLD, JAKA_SKIN, PANJI_SKIN, ANJANI_SKIN, at, band, brute, foot, gagang, gagangJauh, hand, hero, human, mid, offhand, parang, skirt, weapon, type C2, type CharDef } from './raga.ts';
import type { Joints, Pt } from './rig.ts';

const P = (d: string) => new Path2D(d);
const NILA = mat('#34508f', '#17244f'), SAMPUR = mat('#f7f4ec', '#a3a4b4'), KUNING = mat('#ffc53d', '#c07a18'), RANTAI = '#a8661a';
interface Rupa { kulit: Mat; rambut: Mat; kilau: string; mata: string; pria: boolean; alis: string }
const RUPA: Record<HeroId, Rupa> = {
  panji: { kulit: PANJI_SKIN, rambut: mat('#2c2836', '#0f0c16'), kilau: '#6d6590', mata: '#a8642a', pria: true, alis: '#1a1420' },
  anjani: { kulit: ANJANI_SKIN, rambut: mat('#4b3175', '#22143c'), kilau: '#8f6cc9', mata: '#e08a2c', pria: false, alis: '#2d1a45' },
  jaka: { kulit: JAKA_SKIN, rambut: mat('#262338', '#0c0a14'), kilau: '#575478', mata: '#6b4a34', pria: true, alis: '#171018' },
};

const headRaja = (r: Rupa) => (c: C2, o: HeadOpts) => {
  cel(c, P('M38,-28 C52,-20 54,8 49,30 C48,42 45,52 41,60 C37,46 35,28 34,8Z'), r.rambut, 2.4, -3, -3);
  cel(c, P('M-8,-50 C-46,-54 -58,-20 -51,14 C-51,38 -56,56 -63,74 C-44,70 -30,50 -26,24 L20,-36Z'), r.rambut, 2.8, -6, -5);
  faceBase(c, r.kulit, r.pria, o); const keras = o.mood === 'angry' || o.mood === 'shout', st = r.pria ? (keras ? 0.8 : 0.5) : keras ? 0.55 : 0.2;
  if (r.pria) { eye(c, 7, 3, 10.4, 9.4, r.mata, o, true, st); eye(c, 32.6, 2, 7, 8.8, r.mata, o, false, st); brow(c, -7, -12, 18, -8 + st * 5, 5, r.alis); brow(c, 25, -8 + st * 5, 42, -13, 4.4, r.alis); mouth(c, 25, 33, o, 8); }
  else { eye(c, 6, 5.5, 11, 14, r.mata, o, true, st); eye(c, 32, 4.5, 7.4, 13.2, r.mata, o, false, st); brow(c, -5, -13, 17, -12 + st * 7, 2.8, r.alis); brow(c, 25, -11 + st * 7, 39, -13, 2.4, r.alis); mouth(c, 21, 31, o, 7); }
  // rambut di pelipis, keluar dari bawah lingkar mahkota
  cel(c, P('M-37,-22 L46,-24 C49,-16 48,-8 45,-2 C43,-10 40,-15 35,-18 C22,-23 2,-22 -9,-14 C-16,-6 -18,8 -20,24 C-22,42 -27,56 -36,68 C-41,44 -45,6 -41,-12Z'), r.rambut, 2.2, -3, -3);
  if (!isOverride()) { c.strokeStyle = r.kilau; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(P('M-30,-10 C-31,10 -30,32 -34,50 M-23,-10 C-25,6 -25,20 -27,34 M-45,-2 C-47,18 -48,36 -55,54')); }
  mahkota(c); sumping(c);
};
/** Kain nila polos dengan tepi emas dan garis wiru yang tegak. */
const wiru = (j: Joints) => (c: C2) => { c.strokeStyle = NILA.shade; c.lineWidth = 2; for (let i = -7; i < 8; i++) { const x = j.hip.x + i * 7.6; c.beginPath(); c.moveTo(x * 0.96, j.hip.y - 12); c.quadraticCurveTo(x + i * 0.8, j.hip.y + 30, x + i * 2.4, j.hip.y + 84); c.stroke(); } c.strokeStyle = 'rgba(150,180,240,.5)'; c.lineWidth = 1; for (let i = -7; i < 8; i++) { const x = j.hip.x + i * 7.6 + 2; c.beginPath(); c.moveTo(x, j.hip.y - 10); c.lineTo(x + i * 2.2, j.hip.y + 80); c.stroke(); } };
/** Kelat bahu bersusun tiga, runcing ke atas. */
function kelat(c: C2, a: Pt, b: Pt, u: number, s: number) {
  const p = mid(a, b, u), th = Math.atan2(b.y - a.y, b.x - a.x) - Math.PI / 2; c.save(); c.translate(p.x, p.y); c.rotate(th); c.scale(s, s);
  cel(c, P('M-11,5 C-12,-3 -9,-7 -6,-8 C-4,-13 -1,-18 0,-24 C1,-18 4,-13 6,-8 C9,-7 12,-3 11,5 Q0,9 -11,5Z'), GOLD, 1.9, -2, -4); if (!isOverride()) { c.fillStyle = '#d8394a'; c.beginPath(); c.arc(0, -5, 2.9, 0, TAU); c.fill(); c.strokeStyle = RANTAI; c.lineWidth = 1.2; c.stroke(P('M-9,2 Q0,5.4 9,2')); } c.restore();
}
/** Rantai emas dari kotak-kotak kecil, disusun sepanjang titik-titiknya. */
function untai(c: C2, pts: Pt[], w: number, m = GOLD) {
  cel(c, ribbon(pts, () => w), m, 1.7, -0.6, -w * 0.6); if (isOverride()) return; c.strokeStyle = RANTAI; c.lineWidth = 1.1;
  if (w <= 6) for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k < 3; k++) { const q = mid(pts[i]!, pts[i + 1]!, k / 3), a = Math.atan2(pts[i + 1]!.y - pts[i]!.y, pts[i + 1]!.x - pts[i]!.x) + Math.PI / 2; c.beginPath(); c.moveTo(q.x + Math.cos(a) * w, q.y + Math.sin(a) * w); c.lineTo(q.x - Math.cos(a) * w, q.y - Math.sin(a) * w); c.stroke(); }
  // dari dekat terlihat isinya: batu merah dan butir emas berselang-seling di antara dua pelisir
  if (w > 6) { const jalur = ribbon(pts, () => w * 0.62); c.lineWidth = 1.6; c.stroke(jalur); let i = 0; for (let k = 0; k + 1 < pts.length; k++) { const p = pts[k]!, q = pts[k + 1]!, n = Math.max(2, Math.round(Math.hypot(q.x - p.x, q.y - p.y) / 11)); for (let v = 0; v < n; v++, i++) { const o = mid(p, q, (v + 0.5) / n); c.fillStyle = i % 2 ? '#fff0b8' : '#c8283a'; c.beginPath(); c.arc(o.x, o.y, w * (i % 2 ? 0.26 : 0.36), 0, TAU); c.fill(); c.lineWidth = 1.2; c.stroke(); } } }
}

const raja = (who: HeroId): CharDef => {
  const r = RUPA[who], S = r.kulit, badan = r.pria ? { ...hero, shoulder: 20 } : human, kepala = headRaja(r);
  return {
    body: badan, scale: 1.04,
    chains: [
      { n: 9, seg: 13, grav: 760, drag: 0.95, at: (j) => at(j.head, -17, -2), rest: { x: -0.6, y: 0.8 } },
      { n: 7, seg: 12, grav: 900, drag: 0.93, at: (j) => j.H(-14, -4), rest: { x: -0.4, y: 0.9 } },
      { n: 6, seg: 12, grav: 1300, drag: 0.91, at: (j) => j.H(15, -4), rest: { x: 0.16, y: 1 } },
      { n: 7, seg: 12.5, grav: 1700, drag: 0.89, at: (j) => j.H(5, -8), rest: { x: 0.06, y: 1 } },
    ],
    draw(ctx, j, ch, t, look, head) {
      const { C, H, mid: m } = j, [rambut, kiri, kanan, muka] = ch as [Pt[], Pt[], Pt[], Pt[]];
      cel(ctx, ribbon(rambut, (u) => (7 + Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.8) * 9) * (1 - u ** 3 * 0.95)), r.rambut, 2.2, -3, -4); if (!isOverride()) for (const d of [-4, 3]) line(ctx, rambut.slice(1, 8).map((p) => at(p, d, -2)), r.kilau, 1.6);
      cel(ctx, ribbon(kiri, (u) => 7 + u * 5), SAMPUR, 2.1, -2, -3); if (!isOverride()) line(ctx, kiri.map((p, i) => at(p, 2 + i * 0.3, 0)), SAMPUR.shade, 1.4);
      limb2(ctx, j.shB, j.elB, j.haB, j.body.rArm, S, S); offhand(ctx, j, look, t); kelat(ctx, j.shB, j.elB, 0.5, r.pria ? 0.92 : 0.76); for (const u of [0.66, 0.82]) band(ctx, j.elB, j.haB, u, r.pria ? 7 : 5.8, 3, GOLD); hand(ctx, j.elB, j.haB, r.pria ? 6 : 5, S, gagangJauh(j, look));
      for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
        if (look.mounted && hi === j.hiB) continue; foot(ctx, an, toe, j.body.foot, S); limb2(ctx, hi, kn, an, j.body.rLeg, NILA, S); band(ctx, kn, an, 0.84, r.pria ? 6.8 : 6, 2.4, GOLD); band(ctx, kn, an, 0.95, r.pria ? 6.8 : 6, 2.4, GOLD);
      }
      skirt(ctx, j, NILA, 0.96, 6, wiru(j));
      // wiru depan: lipatan rapat yang jatuh sampai tulang kering
      const lipat = ribbon(muka, (u) => 10 + u * 4); cel(ctx, lipat, NILA, 2.2, -3, -2); if (!isOverride()) { for (const d of [-7, -2.4, 2.4, 7]) line(ctx, muka.map((p, i) => at(p, d * (1 + i * 0.05), 0)), NILA.shade, 1.5); const z = muka.at(-1)!, y = muka.at(-2)!; line(ctx, [at(mid(y, z, 0.7), -13, 0), at(mid(y, z, 0.7), 13, 0)], '#ffd873', 3); }
      cel(ctx, ribbon(kanan, (u) => 6 + u * 5), SAMPUR, 2.1, -2, -3); if (!isOverride()) line(ctx, kanan.map((p, i) => at(p, 2 + i * 0.3, 0)), SAMPUR.shade, 1.4);
      // sampur melingkar rendah di pinggul
      const lingkar = [H(-16, -6), H(-13, 9), H(-2, 20), H(9, 18), H(17, 5), H(16, -6)]; cel(ctx, ribbon(lingkar, (u) => 4.4 + Math.sin(u * Math.PI) * 3.4), SAMPUR, 2, -1, -3); if (!isOverride()) line(ctx, lingkar.map((p) => at(p, 0, 2.6)), SAMPUR.shade, 1.3);
      const torso = r.pria ? smoothPath([C(-5, -2), C(-19.5, 4), C(-19.5, 20), { x: m.x - 11.5, y: m.y }, H(-13.5, -4), H(13.5, -4), { x: m.x + 11.5, y: m.y }, C(20, 21), C(19, 6), C(6, -2)])
        : smoothPath([C(-4, -2), C(-13, 4), C(-13, 18), { x: m.x - 9.5, y: m.y }, H(-13, -4), H(13, -4), { x: m.x + 9.5, y: m.y }, C(15.5, 25), C(13.5, 9), C(5, -2)]);
      cel(ctx, torso, S, 2.2, -5, -3);
      if (r.pria) { if (!isOverride()) { ctx.save(); ctx.clip(torso); ctx.strokeStyle = S.shade; ctx.lineWidth = 2.1; ctx.stroke(smoothPath([C(-13, 25), C(-3, 29), C(4, 26), C(15, 28)], false)); ctx.stroke(smoothPath([C(4, 27), C(4, 34), m, H(4, -12)], false)); ctx.restore(); } }
      else { // kemben beludru menutup dada sampai pinggang
        const kemben = smoothPath([C(-13.5, 9), C(3, 13), C(14.6, 11), C(16, 25), { x: m.x + 10, y: m.y }, H(13.5, -3), H(-13.5, -3), { x: m.x - 10, y: m.y }, C(-13.6, 19)]); cel(ctx, kemben, mat('#8a2340', '#471029'), 2.2, -4, -3); line(ctx, [C(-13, 9.5), C(3, 13.5), C(14.4, 11.4)], '#ffd873', 3); if (!isOverride()) { ctx.save(); ctx.clip(kemben); parang(j, 'rgba(255,216,115,.6)', 11)(ctx); ctx.restore(); }
      }
      limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), r.pria ? [6.8, 6.2, 6.2] : [4.8, 4.5, 4.5], S, S, 1.8, 0);
      // kain kuning di leher, dua kalung lebar, lalu selempang rantai dari bahu ke pinggang
      cel(ctx, smoothPath([C(-9, 2), C(-7, -6), C(2, -8), C(11, -6), C(13, 2), C(3, 6)]), KUNING, 1.8, -1, -3); if (!isOverride()) for (const y of [-3.4, 0]) line(ctx, [C(-7.6, y), C(3, y + 3.4), C(11.6, y)], KUNING.shade, 1.1);
      untai(ctx, [C(-16, 2), C(-9, 20), mid(C(-1, 32), m, 0.4), H(8, -15)], 3.1);
      const L = r.pria ? 1 : 0.8; for (const [y, w, d] of [[21, 16.5, 9], [10, 14, 7]] as const) { const k = [C(3 - w * L, y - 11), C(3 - w * 0.72 * L, y - 2), C(3, y + d * 0.5), C(3 + w * 0.72 * L, y - 2), C(3 + w * L, y - 11)]; untai(ctx, k, 3.7 * L + 0.4); const q = C(3.6, y + d * 0.5); if (!isOverride()) bunga(ctx, q.x, q.y, 6.4 * L + 0.6); }
      cel(ctx, smoothPath([H(-15, -16), H(0, -19), H(15, -16), H(16, -3), H(0, -5), H(-16, -3)]), GOLD, 2.1, 0, -5); if (!isOverride()) { ctx.strokeStyle = RANTAI; ctx.lineWidth = 1.2; ctx.stroke(smoothPath([H(-14, -12), H(0, -15), H(14, -12)], false)); ctx.stroke(smoothPath([H(-15, -6), H(0, -8), H(15, -6)], false)); }
      const pd = H(5, -10), rm = new Path2D(); rm.ellipse(pd.x, pd.y, 10.5, 9, 0, 0, TAU); cel(ctx, rm, mat('#ffeeb0', '#b3701f'), 2, -2, -3); if (!isOverride()) bunga(ctx, pd.x, pd.y, 7);
      head(kepala);
      if (!look.kosong) weapon(ctx, j, () => drawPusaka(ctx, look.keris, t, look.power));
      limb2(ctx, j.shF, j.elF, j.haF, j.body.rArm, S, S); kelat(ctx, j.shF, j.elF, 0.5, r.pria ? 1.04 : 0.84); for (const u of [0.62, 0.78, 0.92]) band(ctx, j.elF, j.haF, u, (r.pria ? 7.2 : 6) - u, 2.8, GOLD); hand(ctx, j.elF, j.haF, r.pria ? 6.2 : 5.2, S, gagang(j, look));
    },
    portrait(ctx, o, t) {
      const w = (k: number) => Math.sin(t * 1.5 + k) * 4;
      cel(ctx, P(`M-24,-40 C-66,-44 -82,0 ${-80 + w(0)},46 C${-82 + w(1)},92 -98,120 ${-106 + w(2)},152 L-30,152 L-24,40Z`), r.rambut, 3, -8, -8); if (!isOverride()) { ctx.strokeStyle = r.kilau; ctx.lineWidth = 3; ctx.stroke(P(`M-60,10 C-64,50 ${-68 + w(1)},90 -80,140 M-46,24 C-50,60 -52,100 ${-62 + w(2)},146`)); }
      cel(ctx, r.pria ? P('M-20,28 L-20,62 C-66,66 -112,82 -120,152 L128,152 C122,92 92,70 38,62 L34,38Z') : P('M-14,30 L-14,62 C-50,68 -84,78 -92,152 L98,152 C94,96 74,74 30,64 L26,40Z'), S, 3, -10, -4);
      if (!r.pria) cel(ctx, P('M-88,124 C-50,132 60,134 94,122 L98,154 L-92,154Z'), mat('#8a2340', '#471029'), 3, 0, -6);
      untai(ctx, [{ x: -86, y: 78 }, { x: -72, y: 104 }, { x: -50, y: 130 }, { x: -20, y: 156 }], 9);
      for (const [y, l] of [[136, 76], [100, 58]] as const) { untai(ctx, [{ x: 9 - l, y: y - 34 }, { x: 9 - l * 0.7, y: y - 10 }, { x: 9, y: y + 4 }, { x: 9 + l * 0.7, y: y - 12 }, { x: 9 + l * 0.94, y: y - 36 }], 8.4); bunga(ctx, 10, y + 4, 15); }
      cel(ctx, P('M-24,46 C-28,58 -30,66 -34,72 C-14,86 32,88 52,70 C48,62 44,54 40,46 C22,58 -6,58 -24,46Z'), KUNING, 3, -3, -7); if (!isOverride()) { ctx.strokeStyle = KUNING.shade; ctx.lineWidth = 2; ctx.stroke(P('M-27,56 C-6,68 26,68 44,54 M-31,65 C-8,78 30,78 48,62')); }
      kepala(ctx, o);
    },
  };
};
export const RAJA: Record<HeroId, CharDef> = { panji: raja('panji'), anjani: raja('anjani'), jaka: raja('jaka') };

// ───────────────────────────── Prabu Dewata Cengkar
const KULIT = mat('#c47a58', '#6d342e'), GIMBAL = mat('#4a2a26', '#1a0c10'), TUA = mat('#dba545', '#75441a'), GADING = mat('#fff3d2', '#c0a071');
/** Mahkota tua yang kekecilan. Ia tetap melekat di kepala buayanya. */
export function mahkotaTua(c: C2) {
  cel(c, P('M-40,4 C-42,-10 -44,-20 -48,-30 L-30,-20 L-18,-42 L-2,-22 L12,-50 L24,-22 L40,-40 L44,-18 L56,-26 C52,-14 50,-4 50,6 C26,-8 -18,-8 -40,4Z'), TUA, 3, -5, -4); if (!isOverride()) { c.strokeStyle = '#6b3d14'; c.lineWidth = 2; c.stroke(P('M-41,-5 C-18,-17 28,-17 51,-4')); c.fillStyle = '#7d1428'; for (const x of [-24, 6, 34]) { c.beginPath(); c.arc(x, -9 - (x === 6 ? 3 : 0), 4, 0, TAU); c.fill(); } }
}
/** Raja pemakan orang: rahang berat, taring dari bawah, mata melotot, mahkota kecil yang miring. */
function headCengkar(c: C2, o: HeadOpts) {
  cel(c, P('M-4,-52 C-58,-62 -78,-22 -66,16 C-76,40 -86,52 -98,62 C-70,72 -44,56 -30,32 L24,-34Z'), GIMBAL, 3.2, -7, -7); cel(c, P('M40,-34 C62,-26 66,4 60,30 C54,22 46,10 40,0Z'), GIMBAL, 2.6, -3, -4);
  cel(c, P('M-26,-6 C-42,-14 -46,8 -34,18 C-28,22 -23,16 -22,8Z'), KULIT, 2.6, -2, -2);
  cel(c, P('M-32,-28 C-26,-56 42,-56 50,-22 C52,-10 50,-2 54,10 C60,28 50,50 32,58 C14,64 -8,56 -20,38 C-28,24 -32,6 -32,-28Z'), KULIT, 3.2, 0, 0);
  if (!isOverride()) { c.fillStyle = KULIT.shade; c.fill(P('M-34,-50 L54,-50 L52,-18 C34,-24 4,-22 -10,-12 C-18,-2 -20,18 -26,30Z M-14,34 C6,50 34,54 50,40 C46,54 30,62 14,60 C0,58 -10,48 -14,34Z')); c.strokeStyle = '#4a1f20'; c.lineWidth = 2.4; c.lineCap = 'round'; c.stroke(P('M22,-14 L25,-4 M32,-14 L31,-5 M-4,22 C-8,28 -8,34 -5,40 M50,20 C54,26 53,32 50,37')); }
  const marah: HeadOpts = { ...o, blink: false }; // matanya bulat, tidak pernah benar-benar terpejam kecuali kesakitan
  eye(c, 6, 0, 11.5, 11, '#d8452f', marah, true, 0.35); eye(c, 38, -1, 8.4, 10.4, '#d8452f', marah, false, 0.35); brow(c, -14, -20, 19, -9, 11, '#170a0d'); brow(c, 27, -9, 54, -21, 10, '#170a0d');
  cel(c, P('M20,8 C14,14 14,22 22,23 C28,27 34,27 38,22 C45,21 44,13 38,7Z'), KULIT, 2, -1, -3);
  const buka = o.mood === 'shout' || o.mood === 'hurt' ? 15 : 5; cel(c, P(`M2,33 C14,27 44,27 54,31 C54,${38 + buka} 42,${44 + buka} 28,${44 + buka} C14,${44 + buka} 4,${40 + buka} 2,33Z`), mat('#6e1626', '#36091a'), 2.6, 0, 0);
  if (!isOverride()) { c.fillStyle = '#fff3d2'; c.fill(P('M8,32 L14,38 L19,31 L25,37 L31,30 L36,37 L42,31 L47,36 L50,31 C38,27 18,27 8,32Z')); } for (const [x, k] of [[8, 1], [48, 0.86]] as const) { c.save(); c.translate(x, 42 + buka * 0.7); c.scale(k, k); cel(c, P('M-6,4 C-8,-8 -5,-20 -1,-28 C2,-18 6,-8 5,4Z'), GADING, 1.8, -1, -2); c.restore(); }
  c.fillStyle = col('#1d0d10'); c.fill(P('M28,25 C20,21 2,24 -12,42 C-2,38 14,33 28,30 C40,32 54,36 64,44 C58,28 40,21 28,25Z')); cel(c, P(`M-14,40 C-6,${52 + buka} 10,${50 + buka} 26,${46 + buka} C40,${50 + buka} 50,${46 + buka} 56,34 C62,60 46,86 26,92 C4,88 -16,66 -14,40Z`), GIMBAL, 2.6, -4, -5);
  if (!isOverride()) { c.strokeStyle = '#7b4a40'; c.lineWidth = 2.2; c.lineCap = 'round'; c.stroke(P('M4,62 C8,72 14,80 20,86 M20,60 C22,70 26,78 28,86 M38,60 C38,70 36,78 34,84 M-56,-20 C-62,0 -62,16 -72,38 M-44,-26 C-50,-4 -48,18 -56,40')); }
  c.save(); c.translate(2, -40); c.rotate(-0.12); mahkotaTua(c); c.restore();
  cel(c, P('M-34,16 C-44,20 -45,38 -35,44 C-25,38 -25,21 -34,16Z'), TUA, 2, -1, -2);
}
export const cengkar: CharDef = {
  body: { ...brute, spine: 38, chest: 54, neck: 3, head: 31, upper: 48, fore: 47, thigh: 47, shin: 45, shoulder: 37, hip: 24, rArm: [17, 13.4, 10.6], rLeg: [20, 14, 9.6], foot: 32 }, scale: 1.2,
  chains: [
    { n: 9, seg: 15, grav: 420, drag: 0.95, at: (j) => j.C(-20, 2), rest: { x: -0.9, y: 0.4 } },
    { n: 7, seg: 14, grav: 1100, drag: 0.92, at: (j) => j.H(12, -4), rest: { x: 0.1, y: 1 } },
    { n: 7, seg: 13, grav: 700, drag: 0.94, at: (j) => at(j.head, -20, 6), rest: { x: -0.7, y: 0.7 } },
  ],
  draw(ctx, j, ch, t, look, head) {
    const S = KULIT, { C, H, mid: m } = j, merah = mat('#8c2330', '#3f0c1a'), kain = mat('#3a2622', '#170d10');
    cel(ctx, ribbon(ch[0]!, (u) => 15 + u * 14 + Math.sin(u * 5 + t * 2.2) * 3), merah, 2.8, -3, -8); if (!isOverride()) line(ctx, ch[0]!.map((p, i) => at(p, 0, 12 + i * 1.2)), '#dba545', 3); cel(ctx, ribbon(ch[2]!, (u) => 13 * (1 - u ** 2 * 0.9)), GIMBAL, 2.4, -3, -4);
    limb2(ctx, j.shB, j.elB, j.haB, j.body.rArm, S, S, 2.6, 4); band(ctx, j.shB, j.elB, 0.5, 17, 5, TUA); band(ctx, j.elB, j.haB, 0.8, 13, 6, TUA); hand(ctx, j.elB, j.haB, 13, S);
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) { foot(ctx, an, toe, j.body.foot, S); limb2(ctx, hi, kn, an, j.body.rLeg, S, S, 2.6, 3); band(ctx, kn, an, 0.84, 12.6, 5, TUA); }
    skirt(ctx, j, kain, 0.92, 10, parang(j, '#b5763a', 15)); cel(ctx, ribbon(ch[1]!, (u) => 15 + u * 4), merah, 2.4, -4, -2); if (!isOverride()) line(ctx, ch[1]!.map((p) => at(p, 11, 0)), '#dba545', 2.4);
    // perut yang tidak pernah kenyang
    const torso = smoothPath([C(-9, -3), C(-39, 4), C(-42, 28), { x: m.x - 36, y: m.y + 6 }, H(-28, 2), H(4, 8), H(34, 0), { x: m.x + 44, y: m.y + 8 }, C(41, 30), C(35, 6), C(11, -3)]); cel(ctx, torso, S, 2.9, -10, -7);
    if (!isOverride()) { ctx.save(); ctx.clip(torso); ctx.strokeStyle = S.shade; ctx.lineWidth = 3.2; ctx.stroke(smoothPath([C(-28, 28), C(-8, 38), C(4, 32), C(26, 38)], false)); ctx.stroke(smoothPath([{ x: m.x - 20, y: m.y + 28 }, { x: m.x + 8, y: m.y + 40 }, { x: m.x + 34, y: m.y + 24 }], false)); ctx.fillStyle = S.shade; ctx.beginPath(); ctx.ellipse(m.x + 12, m.y + 20, 3.4, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#e9a47c'; ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(m.x - 4, m.y + 2, 20, 13, -0.3, 0, TAU); ctx.fill(); ctx.restore(); }
    cel(ctx, smoothPath([H(-30, -10), H(2, -4), H(35, -12), H(36, 4), H(3, 12), H(-30, 6)]), TUA, 2.6, 0, -6); const bk = H(8, 3); if (!isOverride()) bunga(ctx, bk.x, bk.y, 12); 
    // kalung ruas tulang: sisa makan malamnya
    const n = 8; for (let i = 0; i < n; i++) { const u = i / (n - 1), p = C(-27 + u * 54, 8 + Math.sin(u * Math.PI) * 21), a = (u - 0.5) * -1.5; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a); drawTulangan(ctx, 0.62); ctx.restore(); }
    head(headCengkar);
    weapon(ctx, j, () => golokJagal(ctx, look.power));
    limb2(ctx, j.shF, j.elF, j.haF, j.body.rArm, S, S, 2.6, 4); band(ctx, j.shF, j.elF, 0.46, 18, 5.6, TUA); band(ctx, j.elF, j.haF, 0.7, 13.6, 6, TUA); hand(ctx, j.elF, j.haF, 14, S, gagang(j));
  },
  portrait(ctx, o, t) {
    const w = (k: number) => Math.sin(t * 1.4 + k) * 5; cel(ctx, P(`M-30,-40 C-96,-50 -120,10 ${-110 + w(0)},56 C-130,90 ${-140 + w(1)},120 -160,152 L-30,152 L-24,30Z`), GIMBAL, 3.2, -9, -9);
    cel(ctx, P('M-30,34 L-34,62 C-96,62 -146,88 -154,154 L160,154 C152,88 116,64 58,62 L48,42Z'), KULIT, 3.2, -12, -6); cel(ctx, P('M-154,154 C-146,100 -110,72 -74,66 C-60,96 -58,124 -62,154Z'), mat('#8c2330', '#3f0c1a'), 3, -8, -7); line(ctx, [{ x: -74, y: 66 }, { x: -60, y: 104 }, { x: -62, y: 154 }], '#dba545', 5);
    for (let i = 0; i < 9; i++) { const u = i / 8; ctx.save(); ctx.translate(-58 + u * 138, 82 + Math.sin(u * Math.PI) * 48); ctx.rotate((u - 0.5) * -1.5); drawTulangan(ctx, 1.5); ctx.restore(); } headCengkar(ctx, o);
  },
};
const RUAS = P('M-4,-9 C-9,-12 -8,-18 -3,-17 C-1,-19 1,-19 3,-17 C8,-18 9,-12 4,-9 L4,9 C9,12 8,18 3,17 C1,19 -1,19 -3,17 C-8,18 -9,12 -4,9Z');
/** Ruas tulang untuk kalungnya. */
const drawTulangan = (c: C2, s: number) => { c.scale(s, s); cel(c, RUAS, GADING, 2.6, -2, -2); };
/** Golok jagal dapur istana: lebar, tebal, dan tumpul di ujungnya. */
function golokJagal(c: C2, power: number) {
  cel(c, P('M-24,-4 L10,-5 L10,5 L-24,5 C-29,3 -29,-2 -24,-4Z'), mat('#6b3a22', '#2c1410'), 2.2, 0, -3); cel(c, P('M8,-9 L16,-9 L16,9 L8,9Z'), TUA, 2, -1, -4);
  const p = P('M16,-10 C50,-20 90,-26 122,-24 C128,-8 126,14 118,28 C84,30 44,22 16,10Z'); cel(c, p, mat('#c8cdd6', '#5f6676'), 2.8, -2, -13); if (isOverride()) return;
  c.strokeStyle = '#f4f7fb'; c.lineWidth = 2.6; c.stroke(P('M20,11 C48,22 86,29 117,26')); c.fillStyle = INK; c.beginPath(); c.arc(108, -12, 5, 0, TAU); c.fill(); if (power > 0.3) { c.strokeStyle = '#ffb27a'; c.globalAlpha = power * 0.7; c.lineWidth = 3; c.stroke(p); c.globalAlpha = 1; }
}

// ───────────────────────────── Aji Saka
/** Iket kepala putih yang ujungnya terurai panjang: kain yang sama yang ia bentangkan di pantai. */
export function headAjisaka(c: C2, o: HeadOpts) {
  const skin = mat('#d8a072', '#94603f'), hair = mat('#2b2633', '#0e0b14'), putih = mat('#ffffff', '#c3c6d4');
  cel(c, P('M-6,-50 C-46,-52 -58,-18 -48,14 C-46,28 -42,38 -38,46 C-32,30 -28,14 -24,2 L20,-36Z'), hair, 2.8, -5, -5); faceBase(c, skin, true, o); const st = o.mood === 'angry' || o.mood === 'shout' ? 0.8 : 0.42;
  eye(c, 7, 3, 10, 8.6, '#7a8fb8', o, true, st); eye(c, 32.6, 2, 7, 8, '#7a8fb8', o, false, st); brow(c, -7, -12, 18, -10 + st * 4, 4.6, '#17121c'); brow(c, 25, -10 + st * 4, 42, -13, 4.2, '#17121c'); mouth(c, 25, 33, o, 7.6);
  cel(c, P('M-34,-16 C-28,-26 40,-28 47,-15 C44,-20 38,-21 31,-20 C14,-19 -4,-17 -13,-9 C-16,6 -20,20 -25,32 C-31,16 -35,0 -34,-16Z'), hair, 2, -2, -3);
  cel(c, P('M-34,-22 C-66,-30 -84,-18 -98,2 C-82,-4 -70,-2 -60,6 C-54,0 -44,-8 -32,-12Z'), putih, 2.6, -2, -5); cel(c, P('M-34,-18 C-54,-10 -64,8 -66,30 C-54,18 -44,12 -34,10 C-32,0 -32,-8 -30,-14Z'), putih, 2.4, -2, -4);
  cel(c, P('M-42,-12 C-54,-44 -38,-76 2,-78 C42,-78 58,-48 48,-14 C26,-30 -16,-30 -42,-12Z'), putih, 3, -5, -7); cel(c, P('M-44,-22 C-18,-46 26,-50 51,-28 L49,-14 C26,-32 -16,-30 -42,-10Z'), putih, 2.4, -2, -5);
  if (!isOverride()) { c.strokeStyle = '#9da2b6'; c.lineWidth = 1.7; c.lineCap = 'round'; c.stroke(P('M-36,-36 C-16,-58 20,-64 44,-46 M-26,-52 C-6,-68 18,-70 34,-62 M-40,-19 C-16,-38 26,-40 48,-22')); c.strokeStyle = '#7a4a22'; c.lineWidth = 2; c.stroke(P('M-42,-12 C-16,-31 26,-31 48,-15')); }
}
