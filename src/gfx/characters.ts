import { TAU, clamp } from '../core/math.ts';
import { PENJAGA, type HeroId } from '../game/data.ts';
import { BASE, CLIPS } from './clips.ts';
import { headArok, headBegal, headBhayangkara, headDatuk, headGajahMada, headBandung, headFatahillah, headChola, headNakhoda, headBeraim, headHulubalang, headArga, headNahrasiyah, headPeranggi, headJin, headJonggrang, headGelung, headHayamWuruk, headIkeMese, headJayabaya, headJaka, headKertanagara, headLampir, headPanji, headPenangsang, headPrajurit, headAnjani, headRontek, headKianSantang, headBledheg, headSela, headAjar, headKertajaya, headBrahmana, headSiliwangi, headMongol, headSiti, headSutawijaya, headWijaya, type HeadOpts, type Mood } from './heads.ts';
import { INK, cel, isOverride, limb2, limbPath, line, mat, poly, ribbon, setOverride, smoothPath, type Mat } from './ink.ts';
import { bladePath, drawBusur, drawBedil, drawGolok, drawKujang, drawPedang, drawPerisai, drawPusaka, drawSabel, drawTali, drawTameng, drawTombak, drawTongkat } from './keris.ts';
import { GOLD, JAKA_SKIN, PANJI_SKIN, ANJANI_SKIN, at, band, brute, gagang, gagangKujangJauh, hero, human, kakiDenganTelapak, kuku, lenganBelakang, lenganDenganTangan, male, mid, parang, perisaiDi, sarung, selendang, skirt, weapon, headBust, type C2, type CharDef, type Look } from './raga.ts';
import { jagabaya, jemparing, pendekarSelendang, tamtama } from './laskar.ts';
import { RAJA, cengkar, headAjisaka } from './raja.ts';
import { glow } from './fx.ts';
import { Chain, blend, sample, solve, urai, type Body, type Joints, type Pose, type Pt } from './rig.ts';

export type { HeroId, Look };
export type CharId = HeroId | 'begal' | 'begal2' | 'pamor' | 'prajurit' | 'prajuritdaha' | 'selendang' | 'jemparing' | 'tamtama' | 'jagabaya' | 'rontek' | 'arok' | 'kertajaya' | 'brahmana' | 'siliwangi' | 'kiansantang' | 'arga' | 'bledheg' | 'sela' | 'ajar' | 'penangsang' | 'sutawijaya' | 'bhayangkara' | 'tartar' | 'pemanah' | 'ikemese' | 'pengging' | 'jin' | 'bandung' | 'jonggrang' | 'serdadu' | 'bedil' | 'kapitan' | 'fatahillah' | 'wijaya' | 'kertanagara' | 'prajuritchola' | 'pemanahchola' | 'chola' | 'nakhoda' | 'gajahmada' | 'hayamwuruk' | 'lampir' | 'siti' | 'datuk' | 'ajisaka' | 'cengkar' | 'hulubalang' | 'beraim' | 'nahrasiyah' | 'jayabaya';
/** Pakaian pengganti untuk pemain. `raja` dikenakan pada penobatan di akhir cerita. */
export type Busana = 'raja';

const anjani: CharDef = {
  body: human, scale: 1.02,
  chains: [
    { n: 9, seg: 13, grav: 620, drag: 0.95, at: (j) => at(j.head, -25, -18), rest: { x: -0.86, y: 0.5 } },
    { n: 10, seg: 14, grav: 330, drag: 0.96, at: (j) => j.C(-9, 6), rest: { x: -0.95, y: 0.3 } },
    { n: 9, seg: 13, grav: 420, drag: 0.955, at: (j) => j.H(-12, -6), rest: { x: -0.9, y: 0.44 } },
    { n: 5, seg: 14, grav: 1500, drag: 0.9, at: (j) => j.H(6, -8), rest: { x: 0.1, y: 1 } },
  ],
  draw(ctx, j, ch, t, look, head) {
    const sash = mat('#ee4340', '#8f1531'), silk = mat('#26304f', '#121530'), top = mat('#1f7f86', '#0d3e52');
    const [hair, s1, s2, panel] = ch as [Pt[], Pt[], Pt[], Pt[]];
    selendang(ctx, s1, sash, 6, '#ffd873'); selendang(ctx, s2, sash, 5, '#ffd873');
    cel(ctx, ribbon(hair, (u) => (4 + Math.sin(Math.min(1, u * 1.5) * Math.PI * 0.8) * 11) * (1 - u ** 3 * 0.96)), mat('#4b3175', '#22143c'), 2.2, -3, -4);
    if (!isOverride()) line(ctx, hair.slice(1, 6).map((p) => at(p, -1, -4)), '#8f6cc9', 2);
    // lengan jauh
    lenganBelakang(ctx, j, look, t, ANJANI_SKIN, 5);
    band(ctx, j.elB, j.haB, 0.64, 5.4, 6.3, mat('#26304f', '#121530')); band(ctx, j.elB, j.haB, 0.46, 5.6, 2, GOLD);
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
      if (look.mounted && hi === j.hiB) continue;
      kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, ANJANI_SKIN, { celana: silk });
      cel(ctx, limbPath(kn, mid(kn, an, 0.42), 8, 7.2), silk, 2, -2.6, -1);
      band(ctx, kn, an, 0.42, 7.6, 2.4, GOLD); band(ctx, kn, an, 0.84, 5.6, 2.2, GOLD);
    }
    skirt(ctx, j, mat('#8a2340', '#471029'), 0.72, 4, parang(j, '#e2a64a'));
    cel(ctx, ribbon(panel, (u) => 9 + u * 5), mat('#a32a48', '#54122f'), 2, -3, -2);
    if (!isOverride()) { line(ctx, panel.map((p) => at(p, 0, 0)), '#ffd873', 1.6); }
    // badan
    const { C, H } = j, m = j.mid, L = Math.cos(j.pose.lean / 57);
    const torso = smoothPath([C(-4, -2), C(-13, 4), C(-13, 18), { x: m.x - 9.5 * L, y: m.y }, H(-13, -4), H(0, 0), H(13, -4), { x: m.x + 9.5 * L, y: m.y }, C(15.5, 25), C(13.5, 9), C(5, -2)]);
    cel(ctx, torso, top, 2.2, -4, -3);
    if (!isOverride()) {
      ctx.save(); ctx.clip(torso);
      ctx.fillStyle = ANJANI_SKIN.shade; ctx.fill(smoothPath([C(-6, -6), C(-5, 5), C(3, 14), C(10, 6), C(8, -6)]));
      ctx.fillStyle = ANJANI_SKIN.lit; ctx.fill(smoothPath([C(-7, -4), C(-5, 3), C(2, 11), C(7, 4), C(4, -4)]));
      ctx.restore();
      line(ctx, [C(-7, 1), C(-3, 9), C(3, 15), C(9, 9), C(11, 3)], '#ffd873', 2.6);
      line(ctx, [C(3, 16), C(3, 26), m], '#ffd873', 1.6);
    }
    limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), [4.6, 4.4, 4.4], ANJANI_SKIN, ANJANI_SKIN, 1.8, 0);
    // sabuk
    const belt = smoothPath([H(-13.5, -13), H(0, -16), H(13.5, -13), H(14.5, -3), H(0, -5), H(-14.5, -3)]);
    cel(ctx, belt, sash, 2.2, 0, -4);
    cel(ctx, poly([[0, -8], [8, 0], [0, 8], [-8, 0]].map(([x, y]) => { const q = H(7 + x!, -9 + y!); return [q.x, q.y] as [number, number]; })), GOLD, 1.8, -2, -2);
    // selempang selendang
    cel(ctx, ribbon([C(-11, 3), C(-2, 18), mid(C(6, 30), m, 0.4), H(11, -14)], () => 4.2), sash, 1.8, -1, -3);
    head((c, o) => headAnjani(c, o));
    if (!look.kosong) weapon(ctx, j, () => drawPusaka(ctx, look.keris, t, look.power));
    lenganDenganTangan(ctx, j.shF, j.elF, j.haF, j.body.rArm, ANJANI_SKIN, 5.4, { pegang: gagang(j, look) });
    band(ctx, j.shF, j.elF, 0.42, 6.8, 3.4, GOLD);
    band(ctx, j.elF, j.haF, 0.63, 5.6, 6.3, mat('#26304f', '#121530')); band(ctx, j.elF, j.haF, 0.43, 5.8, 2, GOLD); band(ctx, j.elF, j.haF, 0.82, 5.2, 1.6, GOLD);
  },
  portrait(ctx, o, t) {
    const sash = mat('#ee4340', '#8f1531');
    const wave = (k: number) => Math.sin(t * 1.6 + k) * 5;
    cel(ctx, new Path2D(`M-40,-44 C-100,-60 -128,-10 ${-122 + wave(0)},40 C${-120 + wave(1)},90 -150,110 ${-168 + wave(2)},128 C-118,132 -86,104 -80,62 C-76,28 -66,0 -44,-20Z`), mat('#4b3175', '#22143c'), 3, -8, -8);
    cel(ctx, new Path2D('M-14,30 L-14,62 C-50,68 -84,78 -92,150 L96,150 C94,96 74,74 30,64 L26,40Z'), ANJANI_SKIN, 3, -8, -4);
    cel(ctx, new Path2D('M-66,84 C-40,92 -10,120 14,126 C40,118 62,96 74,84 C92,100 96,124 98,150 L-94,150 C-92,118 -84,96 -66,84Z'), mat('#1f7f86', '#0d3e52'), 3, -8, -6);
    line(ctx, [{ x: -66, y: 84 }, { x: -20, y: 108 }, { x: 14, y: 126 }, { x: 46, y: 110 }, { x: 74, y: 84 }], '#ffd873', 5);
    cel(ctx, new Path2D('M-80,76 C-60,72 -44,78 -40,86 C-10,120 30,140 60,152 L10,152 C-30,136 -70,110 -80,76Z'), sash, 3, -4, -6);
    headAnjani(ctx, o);
  },
};

/** Songket marun dengan jajaran tumpal emas. */
const songket = (j: Joints) => (ctx: C2) => {
  const o = j.hip; ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(j.pose.lean * 0.4 * Math.PI / 180);
  ctx.strokeStyle = '#d9a441'; ctx.fillStyle = '#e8b850'; ctx.lineWidth = 1.3;
  for (let r = 0; r < 6; r++) for (let i = -4; i < 5; i++) { const x = i * 12 + (r % 2) * 6, y = -8 + r * 11; ctx.fill(poly([[x, y - 3.4], [x + 5, y], [x, y + 3.4], [x - 5, y]])); }
  ctx.restore();
};
const panji: CharDef = {
  body: hero, scale: 1.02,
  chains: [
    { n: 10, seg: 13, grav: 640, drag: 0.95, at: (j) => at(j.head, -12, -34), rest: { x: -0.8, y: 0.6 } },
    { n: 11, seg: 14, grav: 330, drag: 0.96, at: (j) => j.C(-14, 6), rest: { x: -0.95, y: 0.3 } },
    { n: 9, seg: 14, grav: 440, drag: 0.955, at: (j) => j.H(-13, -6), rest: { x: -0.9, y: 0.44 } },
    { n: 6, seg: 13, grav: 1500, drag: 0.9, at: (j) => j.H(8, -8), rest: { x: 0.1, y: 1 } },
    { n: 6, seg: 12, grav: 700, drag: 0.95, at: (j) => mid(j.elB, j.haB, 0.6), rest: { x: -0.3, y: 1 } },
  ],
  draw(ctx, j, ch, t, look, head) {
    const S = PANJI_SKIN, org = mat('#f4881c', '#b3460f'), songk = mat('#7c1f33', '#3f0d20'), pants = mat('#3a1626', '#1c0a16'), hair = mat('#2c2836', '#0f0c16');
    const { C, H, mid: m } = j, [tail, s1, s2, panel, wrist] = ch as [Pt[], Pt[], Pt[], Pt[], Pt[]];
    selendang(ctx, s1, org, 7, '#ffcf6a'); selendang(ctx, s2, org, 6, '#ffcf6a');
    cel(ctx, ribbon(tail, (u) => (4 + Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.8) * 9) * (1 - u ** 3 * 0.96)), hair, 2.2, -3, -4);
    if (!isOverride()) line(ctx, tail.slice(1, 7).map((p) => at(p, -1, -3)), '#6d6590', 1.8);
    lenganBelakang(ctx, j, look, t, S, 6); selendang(ctx, wrist, org, 4.4);
    band(ctx, j.shB, j.elB, 0.5, 8.4, 3, GOLD); for (const u of [0.5, 0.64, 0.78]) band(ctx, j.elB, j.haB, u, 6.9 - u * 0.7, 2.2, GOLD);
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
      if (look.mounted && hi === j.hiB) continue;
      kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, S, { celana: pants });
      cel(ctx, limbPath(kn, mid(kn, an, 0.2), 9.2, 9), pants, 2, -3, -1); band(ctx, kn, an, 0.2, 9.4, 2.6, GOLD); band(ctx, kn, an, 0.74, 6.4, 2.2, GOLD); band(ctx, kn, an, 0.85, 5.9, 2, GOLD);
    }
    skirt(ctx, j, songk, 0.8, 5, songket(j));
    // panel tengah bertumpal
    cel(ctx, ribbon(panel, (u) => 9.5 + u * 4), mat('#92263c', '#4c1024'), 2, -3, -2);
    if (!isOverride()) panel.slice(0, -1).forEach((p, i) => { const q = panel[i + 1]!, c = mid(p, q); ctx.fillStyle = '#e8b850'; ctx.fill(poly([[c.x - 8, c.y], [c.x, c.y - 3.2], [c.x + 8, c.y], [c.x, c.y + 3.2]])); });
    const torso = smoothPath([C(-5, -2), C(-19, 4), C(-19, 20), { x: m.x - 11, y: m.y }, H(-13, -4), H(13, -4), { x: m.x + 11, y: m.y }, C(19.5, 21), C(18.5, 6), C(6, -2)]);
    cel(ctx, torso, S, 2.2, -5, -3);
    if (!isOverride()) {
      ctx.save(); ctx.clip(torso); ctx.strokeStyle = S.shade; ctx.lineWidth = 2.1;
      ctx.stroke(smoothPath([C(-14, 18), C(-3, 24), C(4, 20), C(15, 23)], false)); ctx.stroke(smoothPath([C(4, 20), C(4, 30), m, H(4, -12)], false));
      ctx.lineWidth = 1.5; ctx.stroke(smoothPath([mid(C(-6, 32), m), mid(C(12, 34), m)], false)); ctx.restore();
    }
    limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), [6.8, 6.2, 6.2], S, S, 1.8, 0);
    // kalung bersusun tiga
    if (!isOverride()) line(ctx, [C(-8, 1), C(-4, 10), C(4, 13), C(11, 9), C(13, 2)], '#ffd873', 1.6);
    for (const [y, w] of [[10, 9.5], [17, 8], [24, 6]] as const) cel(ctx, smoothPath([C(4 - w, y - 1), C(4, y + 1.5), C(4 + w, y - 1), C(4 + w * 0.7, y + 5), C(4, y + 8), C(4 - w * 0.7, y + 5)]), GOLD, 1.5, -1, -2.4);
    // sabuk lebar + pending oval
    cel(ctx, smoothPath([H(-14.5, -16), H(0, -19), H(14.5, -16), H(15.5, -3), H(0, -5), H(-15.5, -3)]), GOLD, 2, 0, -5);
    const pd = H(6, -10); ctx.save(); ctx.translate(pd.x, pd.y); ctx.rotate(j.pose.lean * Math.PI / 180); const ov = new Path2D(); ov.ellipse(0, 0, 11, 8, 0, 0, TAU); cel(ctx, ov, mat('#ffe9a8', '#b3701f'), 1.8, -2, -3); if (!isOverride()) { ctx.strokeStyle = '#a8691f'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, 6.6, 4.4, 0, 0, TAU); ctx.stroke(); ctx.fillStyle = '#d8232e'; ctx.beginPath(); ctx.arc(0, 0, 2.2, 0, TAU); ctx.fill(); } ctx.restore();
    // selendang menyampir di bahu
    cel(ctx, ribbon([C(-15, 3), C(-13, 16), mid(C(-12, 30), m, 0.6), H(-11, -12)], (u) => 6.4 - u), org, 1.8, -1.5, -2);
    head((c, o) => headPanji(c, o));
    if (!look.kosong) weapon(ctx, j, () => drawPusaka(ctx, look.keris, t, look.power));
    lenganDenganTangan(ctx, j.shF, j.elF, j.haF, j.body.rArm, S, 6.2, { pegang: gagang(j, look) });
    band(ctx, j.shF, j.elF, 0.48, 8.8, 3.2, GOLD);
    const kb = mid(j.shF, j.elF, 0.44); cel(ctx, smoothPath([at(kb, -12, -3), at(kb, -4, -9), at(kb, 1, -4), at(kb, 9, -7), at(kb, 6, 3), at(kb, -4, 4)]), GOLD, 1.6, -1, -3);
    for (const u of [0.43, 0.55, 0.67, 0.79]) band(ctx, j.elF, j.haF, u, 6.9 - u, 2, GOLD);
  },
  portrait(ctx, o, t) {
    const S = PANJI_SKIN, w = (k: number) => Math.sin(t * 1.6 + k) * 4;
    cel(ctx, new Path2D(`M-26,-66 C-80,-84 -108,-40 ${-104 + w(0)},16 C${-104 + w(1)},70 -118,100 ${-132 + w(2)},126 C-92,124 -72,92 -68,44 C-64,8 -54,-20 -26,-44Z`), mat('#2c2836', '#0f0c16'), 3, -8, -8);
    cel(ctx, new Path2D('M-20,28 L-20,62 C-66,66 -108,82 -116,150 L124,150 C118,92 88,70 36,62 L32,38Z'), S, 3, -10, -4);
    ctx.strokeStyle = S.shade; ctx.lineWidth = 4; ctx.stroke(new Path2D('M-60,86 C-40,78 -20,78 -4,84 M22,84 C44,78 66,80 84,90'));
    line(ctx, [{ x: -30, y: 64 }, { x: -18, y: 92 }, { x: 10, y: 104 }, { x: 38, y: 92 }, { x: 48, y: 66 }], '#ffd873', 4);
    for (const [y, r] of [[96, 34], [116, 28], [134, 22]] as const) { cel(ctx, new Path2D(`M${10 - r},${y - 8} C${10 - r * 0.4},${y + 2} ${10 + r * 0.4},${y + 2} ${10 + r},${y - 8} C${10 + r},${y + 10} ${10 + r * 0.4},${y + 18} 10,${y + 22} C${10 - r * 0.4},${y + 18} ${10 - r},${y + 10} ${10 - r},${y - 8}Z`), GOLD, 2.4, -3, -5); ctx.fillStyle = '#a8691f'; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.arc(10 + i * r * 0.3, y + 6 - Math.abs(i) * 2, 2.2, 0, TAU); ctx.fill(); } }
    cel(ctx, new Path2D('M-96,96 C-90,78 -70,68 -50,66 C-40,84 -40,118 -44,152 L-104,152Z'), mat('#f4881c', '#b3460f'), 3, -6, -5);
    ctx.strokeStyle = '#c75a12'; ctx.lineWidth = 3; ctx.stroke(new Path2D('M-72,76 C-66,100 -66,130 -70,150 M-84,86 C-80,110 -82,134 -86,150'));
    headPanji(ctx, o);
  },
};

const LULUP = mat('#f6e8c8', '#bd9c70');
/** Batik parang: deret lereng jingga di atas soga tua. */
const lereng = (o: Pt, putar: number, luas: number, k = 1) => (ctx: C2) => {
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(putar * Math.PI / 180 - 0.72); ctx.scale(k, k); ctx.lineCap = 'round';
  for (let r = -luas; r <= luas; r++) {
    ctx.strokeStyle = '#f2dcae'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-90, r * 13 - 6.5); ctx.lineTo(90, r * 13 - 6.5); ctx.stroke();
    ctx.strokeStyle = '#ef9d3c'; ctx.lineWidth = 3.4; ctx.beginPath();
    for (let x = -90; x < 90; x += 9) { ctx.moveTo(x, r * 13 - 3.4); ctx.quadraticCurveTo(x + 6, r * 13 - 1, x + 3.4, r * 13 + 3.8); }
    ctx.stroke();
  }
  ctx.restore();
};
/** Tepi rompi: lipatan kain yang sama, dijahit satu garis. */
function plisir(ctx: C2, pts: Pt[], w: number) {
  line(ctx, pts, INK, w + 1.8); line(ctx, pts, '#fff8e6', w); if (isOverride()) return;
  line(ctx, pts, '#cdb48c', w * 0.14);
}
const jaka: CharDef = {
  body: { ...hero, shoulder: 20, chest: 39.5, rArm: [10, 7.4, 5.2], rLeg: [13, 8.8, 5.6] }, scale: 1.02,
  chains: [
    { n: 9, seg: 13, grav: 760, drag: 0.95, at: (j) => at(j.head, -17, -4), rest: { x: -0.62, y: 0.78 } },
    { n: 7, seg: 13, grav: 1500, drag: 0.9, at: (j) => j.H(9, -8), rest: { x: 0.12, y: 1 } },
  ],
  draw(ctx, j, ch, t, look, head) {
    const S = JAKA_SKIN, soga = mat('#80401f', '#431c14'), celana = mat('#444651', '#1f1e29'), hair = mat('#262338', '#0c0a14'), stagen = mat('#332a35', '#150f19');
    const { C, H, mid: m } = j, [rambut, panel] = ch as [Pt[], Pt[]];
    cel(ctx, ribbon(rambut, (u) => (6 + Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.8) * 8) * (1 - u ** 3 * 0.95)), hair, 2.2, -3, -4);
    if (!isOverride()) for (const d of [-4, 2]) line(ctx, rambut.slice(1, 8).map((p) => at(p, d, -2)), '#575478', 1.6);
    lenganBelakang(ctx, j, look, t, S, 6, j.pose.aB[1] > 130 ? 'duaJari' : undefined);
    for (const u of [0.44, 0.55, 0.66, 0.77]) band(ctx, j.elB, j.haB, u, 7.1 - u * 1.2, 2.7, LULUP);
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
      if (look.mounted && hi === j.hiB) continue;
      kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, S, { celana });
      cel(ctx, limbPath(kn, mid(kn, an, 0.5), 9.6, 9.4), celana, 2, -3, -1); band(ctx, kn, an, 0.5, 9.8, 2.2, mat('#5a5c68', '#2a2935'));
    }
    skirt(ctx, j, soga, 0.86, 6, lereng(j.hip, j.pose.lean * 0.4, 6));
    // ujung dodot menjuntai di depan
    const juntai = ribbon(panel, (u) => 11 + Math.sin(u * 2.6) * 5); cel(ctx, juntai, soga, 2.2, -3, -2);
    if (!isOverride()) { ctx.save(); ctx.clip(juntai); lereng(panel[3]!, 14, 5)(ctx); ctx.restore(); line(ctx, panel.slice(0, 5).map((p, i) => at(p, -3 + i * 0.6, 0)), '#431c14', 1.6); }
    const torso = smoothPath([C(-5, -2), C(-19.5, 4), C(-19.5, 20), { x: m.x - 12, y: m.y }, H(-13.5, -4), H(13.5, -4), { x: m.x + 11.5, y: m.y }, C(20, 21), C(19, 6), C(6, -2)]);
    cel(ctx, torso, S, 2.2, -5, -3);
    if (!isOverride()) {
      ctx.save(); ctx.clip(torso); ctx.strokeStyle = S.shade; ctx.lineWidth = 2.1;
      ctx.stroke(smoothPath([C(-12, 19), C(-2, 24), C(5, 20), C(15, 23)], false)); ctx.stroke(smoothPath([C(5, 6), C(5, 20), C(5, 31), m, H(5, -14)], false));
      ctx.lineWidth = 1.5; for (const y of [30, 38]) ctx.stroke(smoothPath([C(-4, y), C(5, y + 1.5), C(12, y)], false)); ctx.restore();
    }
    limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), [7, 6.4, 6.2], S, S, 1.8, 0);
    // stagen berlapis
    cel(ctx, smoothPath([H(-15, -19), H(0, -22), H(14.5, -19), H(15.5, -3), H(0, -5), H(-15.5, -3)]), stagen, 2.1, 0, -5);
    if (!isOverride()) for (const y of [-16, -11, -7]) line(ctx, [H(-14, y + 1.5), H(0, y - 1), H(14, y + 1.5)], '#6d6072', 1.2);
    // rompi lulup terbuka
    const kanan = [C(6, -3), C(9, 8), C(13.5, 22), { x: m.x + 9.5, y: m.y }, H(11, -8), H(12, 9)], kiri = [C(-3, -3), C(-4, 9), C(-3, 24), { x: m.x - 2.5, y: m.y }, H(-2, -8), H(1, 17)];
    cel(ctx, smoothPath([...kanan, H(17, 8), H(15.5, -5), { x: m.x + 13, y: m.y }, C(21.5, 21), C(20, 5), C(13, -1)]), LULUP, 2, -2, -2);
    const badan = smoothPath([...kiri, H(-10, 19), H(-17, 13), H(-15.5, -5), { x: m.x - 14, y: m.y }, C(-22, 20), C(-21.5, 5), C(-12, -2)]);
    cel(ctx, badan, LULUP, 2.2, -4, -3);
    if (!isOverride()) { ctx.save(); ctx.clip(badan); ctx.strokeStyle = 'rgba(150,112,70,.4)'; ctx.lineWidth = 0.9; ctx.lineCap = 'butt'; ctx.setLineDash([3.2, 2.6]); for (let y = 6, n = 0; y < 74; y += 3.4, n++) { ctx.lineDashOffset = n % 2 ? 2.9 : 0; const a = y < 38 ? C(-24, y) : H(-20, y - 66), b = y < 38 ? C(0, y + 1.5) : H(4, y - 64); ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); } ctx.restore(); }
    plisir(ctx, kanan, 4.2); plisir(ctx, kiri, 5);
    head((c, o) => headJaka(c, o));
    if (!look.kosong) weapon(ctx, j, () => drawPusaka(ctx, look.keris, t, look.power));
    lenganDenganTangan(ctx, j.shF, j.elF, j.haF, j.body.rArm, S, 6.4, { pegang: gagang(j, look) });
    for (const u of [0.38, 0.49, 0.60, 0.71, 0.82]) band(ctx, j.elF, j.haF, u, 7.6 - u * 1.4, 2.7, LULUP);
    // lubang lengan rompi menutup pangkal bahu
    cel(ctx, smoothPath([C(-7, -1.5), C(-17, -2.5), C(-26, 2), C(-26.5, 11), C(-22, 19), C(-15, 20), C(-8, 12)]), LULUP, 0, -2, -1); line(ctx, [C(-7, -2.5), C(-17, -3.5), C(-25, 0)], INK, 2); plisir(ctx, [C(-22, -2), C(-28, 4), C(-27, 12), C(-21.5, 20)], 4.4);
  },
  portrait(ctx, o, t) {
    const S = JAKA_SKIN, w = (k: number) => Math.sin(t * 1.6 + k) * 4;
    cel(ctx, new Path2D(`M-24,-40 C-66,-44 -80,0 ${-78 + w(0)},46 C${-80 + w(1)},92 -96,120 ${-104 + w(2)},150 L-30,150 L-24,40Z`), mat('#262338', '#0c0a14'), 3, -8, -8);
    if (!isOverride()) { ctx.strokeStyle = '#575478'; ctx.lineWidth = 3; ctx.stroke(new Path2D(`M-58,10 C-62,50 ${-66 + w(1)},90 -78,140 M-44,24 C-48,60 -50,100 ${-60 + w(2)},146`)); }
    cel(ctx, new Path2D('M-20,28 L-20,62 C-66,66 -112,82 -120,150 L128,150 C122,92 92,70 38,62 L34,38Z'), S, 3, -10, -4);
    ctx.strokeStyle = S.shade; ctx.lineWidth = 4; ctx.stroke(new Path2D('M-48,88 C-32,80 -16,80 0,86 M24,86 C42,80 58,82 72,90 M12,96 L12,150 M-34,132 C-16,142 0,140 10,132 M16,132 C30,140 44,140 58,132'));
    cel(ctx, new Path2D('M-24,56 C-66,60 -112,76 -124,150 L-46,152 C-50,120 -40,84 -20,64Z'), LULUP, 3, -8, -5);
    cel(ctx, new Path2D('M40,56 C84,64 120,80 130,150 L82,152 C82,118 66,84 38,66Z'), LULUP, 3, -5, -5);
    plisir(ctx, [{ x: -22, y: 58 }, { x: -37, y: 80 }, { x: -46, y: 112 }, { x: -46, y: 154 }], 13); plisir(ctx, [{ x: 40, y: 58 }, { x: 60, y: 80 }, { x: 78, y: 112 }, { x: 82, y: 154 }], 12);
    headJaka(ctx, o);
  },
};
/** Kuda-kuda berjaga milik sendiri, menggantikan klip diam bersama. */
const SIAGA: Partial<Record<CharId, string>> = { pamor: 'jagaPamor', jaka: 'jagaJaka', lampir: 'jagaLampir', cengkar: 'jagaCengkar', selendang: 'jagaSelendang', jemparing: 'jagaJemparing', tamtama: 'jagaTamtama', jagabaya: 'jagaJagabaya' };

function soldier(o: { skin: Mat; cloth: Mat; pants: Mat; sash: Mat; vest?: Mat; motif: string; headFn: (c: C2, h: HeadOpts) => void; wpn: (c: C2, j: Joints) => void; tangan?: (c: C2) => void; lengan?: Mat; sepatu?: Mat; zirah?: boolean; punggung?: (c: C2, j: Joints) => void }): CharDef {
  return {
    body: male, scale: 0.98,
    chains: [
      { n: 6, seg: 11, grav: 700, drag: 0.94, at: (j) => j.H(-12, -6), rest: { x: -0.8, y: 0.6 } },
      { n: 5, seg: 13, grav: 1500, drag: 0.9, at: (j) => j.H(7, -8), rest: { x: 0.1, y: 1 } },
    ],
    draw(ctx, j, ch, _t, _look, head) {
      const { C, H, mid: m } = j;
      o.punggung?.(ctx, j);
      cel(ctx, ribbon(ch[0]!, (u) => 5 + u * 4), o.sash, 2, -1, -3);
      lenganDenganTangan(ctx, j.shB, j.elB, j.haB, j.body.rArm, o.skin, 6, { bajuPanjang: o.lengan, pegang: o.tangan ? Math.PI / 2 : undefined });
      band(ctx, j.elB, j.haB, 0.66, 6.8, 7, o.sash); if (o.tangan) perisaiDi(ctx, j, () => o.tangan!(ctx));
      for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
        kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, o.skin, { celana: o.pants, kasut: o.sepatu });
        cel(ctx, limbPath(kn, mid(kn, an, 0.2), 9.4, 9.2), o.pants, 2, -3, -1);
      }
      skirt(ctx, j, o.cloth, 0.7, 4, parang(j, o.motif, 11));
      cel(ctx, ribbon(ch[1]!, (u) => 8 + u * 4), o.cloth, 2, -3, -2);
      const torso = smoothPath([C(-5, -2), C(-20, 4), C(-19, 20), { x: m.x - 12, y: m.y }, H(-14, -4), H(14, -4), { x: m.x + 12, y: m.y }, C(20, 21), C(19, 6), C(6, -2)]);
      cel(ctx, torso, o.vest ?? o.skin, 2.2, -5, -3);
      if (!isOverride()) {
        ctx.save(); ctx.clip(torso);
        if (o.vest) { ctx.fillStyle = o.skin.shade; ctx.fill(smoothPath([C(0, -6), C(-2, 12), mid(C(2, 30), m), C(12, 14), C(9, -6)])); }
        else { ctx.strokeStyle = o.skin.shade; ctx.lineWidth = 2.4; ctx.stroke(smoothPath([C(-12, 18), C(-2, 23), C(4, 19), C(14, 22)], false)); ctx.stroke(smoothPath([C(4, 8), C(4, 26), m], false)); }
        if (o.zirah) { ctx.strokeStyle = o.cloth.shade; ctx.lineWidth = 2; for (let y = 16; y < 62; y += 9) ctx.stroke(smoothPath([C(-24, y - 3), C(-8, y + 2), C(8, y + 2), C(24, y - 3)], false)); }
        ctx.restore();
      }
      limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), [7, 6.4, 6.4], o.skin, o.skin, 1.8, 0);
      cel(ctx, smoothPath([H(-15, -14), H(0, -17), H(15, -14), H(16, -2), H(0, -4), H(-16, -2)]), o.sash, 2.2, 0, -4);
      head(o.headFn);
      weapon(ctx, j, () => o.wpn(ctx, j));
      lenganDenganTangan(ctx, j.shF, j.elF, j.haF, j.body.rArm, o.skin, 6.4, { bajuPanjang: o.lengan, pegang: gagang(j) });
      band(ctx, j.elF, j.haF, 0.66, 6.8, 7, o.sash);
    },
    portrait(ctx, h) { headBust(ctx, o.skin, o.vest ?? o.skin); o.headFn(ctx, h); },
  };
}

const kulitPamor = mat('#e89b69', '#a55339'), sabukPamor = mat('#302634', '#110e19');
const bilahPamor = bladePath(9, 82, 7.5);
const pamor: CharDef = {
  body: male, scale: 1,
  chains: [{ n: 5, seg: 11, grav: 1650, drag: 0.89, at: j => j.H(5, -5), rest: { x: 0.07, y: 1 } }],
  draw(c, j, ch, _t, _look, head) {
    const { C, H } = j, skin = kulitPamor, hitam = sabukPamor;
    lenganDenganTangan(c, j.shB, j.elB, j.haB, male.rArm, skin, 6);
    band(c, j.shB, j.elB, 0.55, 9, 2.4, GOLD);
    for (const [hip, knee, ankle, toe] of [[j.hiB,j.knB,j.anB,j.pose.tB],[j.hiF,j.knF,j.anF,j.pose.tF]] as const) {
      kakiDenganTelapak(c, hip, knee, ankle, toe, j.body, skin, { celana: hitam, betis: skin, kasut: hitam });
      cel(c, limbPath(knee, mid(knee, ankle, 0.22), 11, 9), hitam, 2);
      for (const t of [0.55, 0.69, 0.83]) {
        const a = mid(knee, ankle, t), b = mid(knee, ankle, t + 0.11);
        line(c, [at(a,-5,0),at(b,5,0)], INK, 2); line(c, [at(a,5,0),at(b,-5,0)], INK, 2);
      }
    }
    skirt(c, j, mat('#b56d24', '#733213'), 0.91, 4, parang(j, '#f6b744', 9));
    const lipat = ribbon(ch[0]!, u => 9 - u * 2);
    cel(c, lipat, mat('#e39830','#9e511d'), 2, -3, -4);
    if (!isOverride()) {
      c.save(); c.clip(lipat); parang(j, '#81411d', 8)(c); c.restore();
      line(c, ch[0]!, '#ffdc7a', 1.6);
    }
    cel(c, smoothPath([C(-6,-3),C(-22,5),C(-21,23),H(-14,-8),H(14,-8),C(23,18),C(20,4),C(7,-3)]), skin, 2.2, -6, -3);
    line(c,[C(-14,18),C(3,22),C(14,19)],skin.shade,2);
    line(c,[C(4,19),C(6,31),H(4,-22)],skin.shade,1.8);
    cel(c,limbPath(C(0,2),at(j.head,-2,14),7,7),skin,1.8);
    line(c,[C(-12,0),C(3,15),C(15,2)],GOLD.lit,2.6);
    cel(c, smoothPath([C(3,12),C(7,16),C(3,22),C(-1,16)]), GOLD, 1.5);
    cel(c, smoothPath([H(-16,-14),H(0,-15),H(16,-14),H(16,-3),H(0,-2),H(-16,-3)]), hitam);
    const gesper = H(4,-8); for (const [r, m] of [[6.5, GOLD], [3.6, hitam]] as const) { const p = new Path2D(); p.arc(gesper.x, gesper.y, r, 0, Math.PI * 2); cel(c, p, m, 2, -1.5, -1.5); }
    head(headGelung);
    weapon(c, j, () => {
      cel(c, new Path2D('M-18 7 Q-26 0 -19 -5 L8 -4 L9 4 L-12 3Z'), hitam);
      cel(c, bilahPamor, mat('#fff2ba','#a2672b'), 2.4, 0, -4);
      cel(c, new Path2D('M6 -14 L14 -17 Q9 -2 14 11 L6 9Z'), GOLD, 1.8);
    });
    lenganDenganTangan(c, j.shF, j.elF, j.haF, male.rArm, skin, 6.3, { pegang: gagang(j) });
    band(c,j.shF,j.elF,0.57,9.6,2.5,GOLD); band(c,j.elF,j.haF,0.8,6,2,GOLD);
  },
  portrait(c, h) { headBust(c, kulitPamor, kulitPamor); headGelung(c, h); },
};

const rontek: CharDef = {
  body: brute, scale: 1.16,
  chains: [{ n: 6, seg: 14, grav: 900, drag: 0.93, at: (j) => j.H(10, -6), rest: { x: 0.1, y: 1 } }],
  draw(ctx, j, ch, t, look, head) {
    const skin = mat('#8a9a72', '#4a5a48'), cloth = mat('#6b2c2c', '#33121c'), { C, H, mid: m } = j;
    const hot = look.seam > 0.5 ? '#ffd35e' : '#d8452f';
    const seam = (p: Pt, q: Pt, u: number, r: number) => {
      if (isOverride()) return;
      const c = mid(p, q, u), th = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2;
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(th); ctx.strokeStyle = hot; ctx.lineWidth = 2.6 + look.seam * 2 + Math.sin(t * 6) * 0.5;
      ctx.beginPath(); for (let i = -4; i <= 4; i++) ctx.lineTo(i / 4 * r, i % 2 ? 2.5 : -2.5); ctx.stroke(); ctx.restore();
    };
    lenganDenganTangan(ctx, j.shB, j.elB, j.haB, j.body.rArm, skin, 13); seam(j.shB, j.elB, 0.5, 14);
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
      kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, skin); seam(kn, an, 0.5, 11);
    }
    skirt(ctx, j, cloth, 0.86, 8, parang(j, '#a86a3a', 14)); cel(ctx, ribbon(ch[0]!, (u) => 14 + u * 3), cloth, 2.4, -4, -2);
    const torso = smoothPath([C(-8, -2), C(-36, 4), C(-38, 26), { x: m.x - 30, y: m.y + 4 }, H(-22, -4), H(24, -2), { x: m.x + 34, y: m.y + 8 }, C(38, 30), C(32, 6), C(10, -2)]);
    cel(ctx, torso, skin, 2.8, -8, -6);
    if (!isOverride()) {
      ctx.save(); ctx.clip(torso); ctx.strokeStyle = skin.shade; ctx.lineWidth = 3.4;
      ctx.stroke(smoothPath([C(-26, 26), C(-6, 34), C(4, 28), C(24, 34)], false));
      ctx.fillStyle = '#b8b98a'; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.ellipse(m.x + 8, m.y + 6, 18, 17, 0, 0, TAU); ctx.fill(); ctx.restore();
      ctx.strokeStyle = hot; ctx.lineWidth = 3 + look.seam * 2; ctx.beginPath();
      for (let i = 0; i <= 10; i++) { const p = mid(C(-30, 10), H(18, -14), i / 10); ctx.lineTo(p.x + (i % 2 ? 4 : -4), p.y - (i % 2 ? 4 : -4)); } ctx.stroke();
    }
    cel(ctx, smoothPath([H(-24, -14), H(0, -18), H(26, -13), H(27, 0), H(0, -4), H(-25, 0)]), mat('#c99a45', '#6d4420'), 2.4, 0, -5);
    // kalung tengkorak kecil
    head((c, o) => headRontek(c, o, hot));
    if (!isOverride()) for (let i = 0; i < 5; i++) { const p = C(-20 + i * 11, 12 + Math.sin(i / 4 * Math.PI) * 14); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#efe3c4'; ctx.beginPath(); ctx.arc(p.x - 0.6, p.y - 0.6, 4.4, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.fillRect(p.x - 2.6, p.y - 1, 1.8, 2); ctx.fillRect(p.x + 0.8, p.y - 1, 1.8, 2); }
    lenganDenganTangan(ctx, j.shF, j.elF, j.haF, j.body.rArm, skin, 14); seam(j.shF, j.elF, 0.5, 14); seam(j.elF, j.haF, 0.55, 12);
    band(ctx, j.elF, j.haF, 0.75, 11.4, 4.4, mat('#c99a45', '#6d4420'));
  },
  portrait(ctx, o) { headBust(ctx, mat('#8a9a72', '#4a5a48'), mat('#6b2c2c', '#33121c')); headRontek(ctx, o, '#ffd35e'); },
};

const AROK_SKIN = mat('#cf9060', '#8a4a3a');
const arok: CharDef = {
  body: { ...male, spine: 30, chest: 43, shoulder: 23, head: 25, rArm: [10.5, 8, 5.8] }, scale: 1.16,
  chains: [
    { n: 9, seg: 15, grav: 300, drag: 0.96, at: (j) => j.C(-14, 4), rest: { x: -0.96, y: 0.26 } },
    { n: 7, seg: 11, grav: 560, drag: 0.95, at: (j) => at(j.head, -22, 6), rest: { x: -0.7, y: 0.7 } },
    { n: 7, seg: 14, grav: 1400, drag: 0.9, at: (j) => j.H(7, -8), rest: { x: 0.1, y: 1 } },
    { n: 6, seg: 14, grav: 800, drag: 0.94, at: (j) => j.H(-14, -4), rest: { x: -0.6, y: 0.8 } },
  ],
  draw(ctx, j, ch, t, _l, head) {
    const S = AROK_SKIN, red = mat('#c01f2f', '#5a0d20'), cloth = mat('#5a1830', '#2a0a18'), celana = mat('#6e4a24', '#33200f'), { C, H, mid: m } = j;
    cel(ctx, ribbon(ch[0]!, (u) => 11 + Math.sin(u * 4 + t * 3) * 3 + u * 12), red, 2.6, -2, -8);
    cel(ctx, ribbon(ch[1]!, (u) => 12 * (1 - u ** 2 * 0.95)), mat('#3a1c1a', '#180a10'), 2.4, -3, -4);
    lenganDenganTangan(ctx, j.shB, j.elB, j.haB, j.body.rArm, S, 7);
    band(ctx, j.shB, j.elB, 0.5, 10, 3.4, GOLD); band(ctx, j.elB, j.haB, 0.62, 8, 4, GOLD); band(ctx, j.elB, j.haB, 0.82, 7.6, 4, GOLD);
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
      kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, S, { celana, betis: celana });
      band(ctx, kn, an, 0.2, 10, 2.4, GOLD); band(ctx, kn, an, 0.81, 7.6, 4.2, GOLD);
    }
    // dodot lebar mengembang ke belakang
    cel(ctx, ribbon(ch[3]!, (u) => 13 + u * 11), cloth, 2.4, -3, -5);
    skirt(ctx, j, cloth, 0.86, 13, (c) => { c.fillStyle = '#e0a040'; for (let r = 0; r < 6; r++) for (let i = -6; i < 7; i++) { const x = j.hip.x + i * 13 + (r % 2) * 6.5, y = j.hip.y - 6 + r * 12; c.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, q = k % 2 ? 1.3 : 3.4; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); } });
    if (!isOverride()) for (const d of [16, 26]) line(ctx, [H(-14, -2), { x: j.hip.x - 4, y: j.hip.y + d }, { x: j.hip.x + 8, y: j.hip.y + d }, H(16, -2)], '#d8323a', 3.4);
    // apron merah berhias
    cel(ctx, ribbon(ch[2]!, (u) => 10 + u * 3), red, 2.2, -3, -2);
    if (!isOverride()) { line(ctx, ch[2]!.map((p) => at(p, -7, 0)), '#ffd873', 1.8); line(ctx, ch[2]!.map((p) => at(p, 8, 0)), '#ffd873', 1.8); const q = ch[2]![2]!; ctx.fillStyle = '#ffd873'; ctx.beginPath(); ctx.arc(q.x, q.y, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#a8691f'; ctx.beginPath(); ctx.arc(q.x, q.y, 2.6, 0, TAU); ctx.fill(); }
    const torso = smoothPath([C(-6, -2), C(-23, 4), C(-22, 22), { x: m.x - 13, y: m.y }, H(-15, -4), H(15, -4), { x: m.x + 13, y: m.y }, C(23, 23), C(22, 6), C(7, -2)]);
    cel(ctx, torso, S, 2.4, -6, -3);
    if (!isOverride()) {
      ctx.save(); ctx.clip(torso); ctx.strokeStyle = S.shade; ctx.lineWidth = 2.4; ctx.stroke(smoothPath([mid(C(-6, 34), m), mid(C(12, 36), m)], false)); ctx.stroke(smoothPath([C(4, 20), m, H(4, -10)], false)); ctx.restore();
    }
    // kemben merah menyilang satu bahu
    ctx.save(); ctx.clip(torso); cel(ctx, smoothPath([C(-26, -4), C(-4, -4), C(14, 14), C(26, 20), C(26, 36), mid(C(8, 34), m, 0.4), C(-14, 26), C(-26, 22)]), red, 2, -5, -5); ctx.restore();
    if (!isOverride()) line(ctx, [C(-4, -2), C(8, 10), C(23, 20)], '#ffd873', 2);
    limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), [8, 7.4, 7.4], S, S, 1.8, 0);
    cel(ctx, smoothPath([C(-16, 1), C(-12, 13), C(3, 20), C(15, 13), C(19, 2), C(12, 5), C(3, 9), C(-8, 5)]), GOLD, 2, -1, -4);
    if (!isOverride()) line(ctx, [C(14, 10), mid(C(6, 30), m, 0.4), H(-12, -10)], '#ffd873', 2); // ulur-ulur
    cel(ctx, smoothPath([H(-16.5, -17), H(0, -20), H(16.5, -17), H(17.5, -2), H(0, -5), H(-17.5, -2)]), GOLD, 2.2, 0, -5);
    const bk = H(6, -10); cel(ctx, poly([[bk.x - 13, bk.y], [bk.x, bk.y - 8], [bk.x + 13, bk.y], [bk.x, bk.y + 8]]), mat('#fff0b8', '#b3701f'), 1.8, -2, -3);
    head(headArok);
    weapon(ctx, j, () => { ctx.scale(1.3, 1.3); drawPusaka(ctx, 'gandring', t, 0.75); });
    lenganDenganTangan(ctx, j.shF, j.elF, j.haF, j.body.rArm, S, 7.4, { pegang: gagang(j) });
    band(ctx, j.shF, j.elF, 0.45, 10.4, 3.6, GOLD); const kb = mid(j.shF, j.elF, 0.42); cel(ctx, smoothPath([at(kb, -14, 2), at(kb, -10, -10), at(kb, 0, -16), at(kb, 8, -7), at(kb, 9, 3)]), GOLD, 1.8, -2, -4);
    band(ctx, j.elF, j.haF, 0.6, 8.2, 4, GOLD); band(ctx, j.elF, j.haF, 0.82, 7.6, 4, GOLD);
  },
  portrait(ctx, o) {
    headBust(ctx, AROK_SKIN, AROK_SKIN);
    cel(ctx, new Path2D('M-112,150 C-108,96 -78,74 -44,66 C-10,96 60,130 100,140 L104,152Z'), mat('#c01f2f', '#5a0d20'), 3, -8, -7);
    line(ctx, [{ x: -44, y: 66 }, { x: 20, y: 112 }, { x: 102, y: 142 }], '#ffd873', 4);
    cel(ctx, new Path2D('M-58,72 C-46,112 -10,132 16,134 C46,130 74,108 86,74 C64,90 40,102 18,104 C-10,102 -36,90 -58,72Z'), GOLD, 3, -3, -8);
    ctx.fillStyle = '#a8691f'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(16 + i * 17, 118 - Math.abs(i) * 7, 3.6, 0, TAU); ctx.fill(); }
    headArok(ctx, o);
  },
};

const PEN_SKIN = mat('#e0b494', '#8f6272');
const penangsang: CharDef = {
  body: { ...male, spine: 31, chest: 42, shoulder: 21, head: 25, rLeg: [13, 10, 8] }, scale: 1.16,
  chains: [
    { n: 10, seg: 15, grav: 300, drag: 0.96, at: (j) => j.C(-12, 4), rest: { x: -0.92, y: 0.4 } },
    { n: 8, seg: 13, grav: 460, drag: 0.955, at: (j) => j.H(-12, -8), rest: { x: -0.8, y: 0.6 } },
    { n: 7, seg: 13, grav: 1100, drag: 0.92, at: (j) => j.H(12, -8), rest: { x: 0.3, y: 1 } },
    { n: 8, seg: 12, grav: 560, drag: 0.95, at: (j) => at(j.head, -16, 2), rest: { x: -0.7, y: 0.7 } },
  ],
  draw(ctx, j, ch, t, look, head) {
    const robe = mat('#2f2a3d', '#0e0b16'), inner = mat('#d8d4f0', '#7a70a8'), celana = mat('#26222f', '#0d0a14'), kasut = mat('#4a3528', '#1c1214'), silver = GOLD, { C, H, mid: m } = j;
    cel(ctx, ribbon(ch[0]!, (u) => 12 + u * 16 + Math.sin(u * 5 + t * 2.4) * 3), robe, 2.6, -2, -8);
    cel(ctx, ribbon(ch[3]!, (u) => 12 * (1 - u ** 2 * 0.95)), mat('#2a2636', '#0c0a12'), 2.2, -2, -4);
    cel(ctx, ribbon(ch[1]!, (u) => 12 + u * 8), robe, 2.4, -2, -6);
    lenganDenganTangan(ctx, j.shB, j.elB, j.haB, [11, 9, 9], PEN_SKIN, 6.4, { bajuPanjang: robe });
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
      kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, PEN_SKIN, { celana, betis: celana, kasut });
      band(ctx, kn, an, 0.8, 8.7, 2.7, silver);
    }
    skirt(ctx, j, mat('#7a4a30', '#331a18'), 0.9, 8, parang(j, '#ecd2a0', 9));
    cel(ctx, ribbon(ch[2]!, (u) => 9 + u * 9), robe, 2.4, -4, -2); if (!isOverride()) line(ctx, ch[2]!.map((p, i) => at(p, 7 + i, 0)), '#e8b850', 2);
    const torso = smoothPath([C(-6, -2), C(-22, 4), C(-21, 22), { x: m.x - 14, y: m.y }, H(-16, -4), H(16, -4), { x: m.x + 14, y: m.y }, C(22, 23), C(21, 6), C(7, -2)]);
    cel(ctx, torso, robe, 2.4, -6, -3);
    if (!isOverride()) { ctx.save(); ctx.clip(torso); ctx.fillStyle = inner.shade; ctx.fill(smoothPath([C(-3, -6), C(-3, 14), m, C(12, 16), C(9, -6)])); ctx.fillStyle = inner.lit; ctx.fill(smoothPath([C(-4, -6), C(-3, 12), mid(m, C(0, 20)), C(6, 12), C(5, -6)])); ctx.restore(); line(ctx, [C(-4, -1), C(-4, 14), m], '#e8b850', 2.4); line(ctx, [C(10, -1), C(13, 16), m], '#e8b850', 2.4); }
    limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), [7.4, 6.8, 6.8], PEN_SKIN, PEN_SKIN, 1.8, 0);
    cel(ctx, smoothPath([H(-17, -16), H(0, -20), H(17, -16), H(18, -2), H(0, -5), H(-18, -2)]), GOLD, 2.2, 0, -5);
    head(headPenangsang);
    weapon(ctx, j, () => { ctx.scale(1.12, 1.12); drawPusaka(ctx, 'kober', t, 0.5 + look.power); });
    lenganDenganTangan(ctx, j.shF, j.elF, j.haF, [12, 10, 9.4], PEN_SKIN, 6.8, { bajuPanjang: robe, pegang: gagang(j) });
    band(ctx, j.elF, j.haF, 0.77, 9.3, 2.6, silver);
  },
  portrait(ctx, o) {
    headBust(ctx, PEN_SKIN, mat('#2f2a3d', '#0e0b16'));
    line(ctx, [{ x: -40, y: 68 }, { x: -20, y: 108 }, { x: 2, y: 150 }], '#e8b850', 5); line(ctx, [{ x: 58, y: 70 }, { x: 48, y: 108 }, { x: 34, y: 150 }], '#e8b850', 5);
    headPenangsang(ctx, o);
  },
};

/** Tokoh bangsawan bersenjata pusaka: kampuh lebar, selendang berkibar, perhiasan emas. */
function bangsawan(o: { body: Body; skin: Mat; kain: Mat; motif: string; celana: Mat; jubah: Mat; tepi: string; selempang: Mat; baju?: Mat; rambut: Mat; headFn: (c: C2, h: HeadOpts) => void; senjata?: (c: C2, t: number, p: number, look: Look) => void; sepatu?: Mat; tangan?: (c: C2, t: number, p: number) => void; perisai?: boolean; /** lempeng dada emas */ dada?: boolean; /** menampakkan sepasang tangan tambahan saat `look.catur` */ caturbhuja?: boolean }): CharDef {
  return {
    body: o.body, scale: 1.16,
    chains: [
      { n: 10, seg: 15, grav: 300, drag: 0.96, at: (j) => j.C(-13, 4), rest: { x: -0.94, y: 0.32 } },
      { n: 8, seg: 12, grav: 560, drag: 0.95, at: (j) => at(j.head, -20, 4), rest: { x: -0.7, y: 0.7 } },
      { n: 7, seg: 14, grav: 1300, drag: 0.9, at: (j) => j.H(8, -8), rest: { x: 0.1, y: 1 } },
      { n: 8, seg: 13, grav: 420, drag: 0.955, at: (j) => j.H(-13, -6), rest: { x: -0.86, y: 0.5 } },
    ],
    draw(ctx, j, ch, t, look, head) {
      const { C, H, mid: m } = j, S = o.skin, arm = o.baju ?? S;
      cel(ctx, ribbon(ch[0]!, (u) => 10 + Math.sin(u * 4 + t * 2.6) * 3 + u * 13), o.jubah, 2.6, -2, -8); if (!isOverride()) line(ctx, ch[0]!.map((p, i) => at(p, 0, 9 + i * 1.3)), o.tepi, 2.2);
      cel(ctx, ribbon(ch[1]!, (u) => 11 * (1 - u ** 2 * 0.95)), o.rambut, 2.2, -3, -4);
      selendang(ctx, ch[3]!, o.selempang, 7, o.tepi);
      if (look.catur && o.caturbhuja) for (const [sh, s] of [[j.shB, 1], [j.shF, -1]] as const) { // sepasang tangan atas, terbuka ke samping
        const el = at(sh, s * 40, 2 + Math.sin(t * 3 + s) * 3), ha = at(el, s * 12, -40 + Math.sin(t * 3 + s) * 4);
        lenganDenganTangan(ctx, sh, el, ha, j.body.rArm, S, 7, { bajuAtas: arm }); band(ctx, sh, el, 0.55, 10, 3.2, GOLD); band(ctx, el, ha, 0.62, 8, 3, GOLD);
        if (!isOverride()) glow(ctx, ha.x, ha.y - 8, 26, 'rgba(255,214,120,.7)');
      }
      const bendaKiri = look.kosong ? undefined : o.tangan;
      const perisai = !look.kosong && o.perisai;
      const pegangKiri = bendaKiri ? gagangKujangJauh(j) : perisai ? Math.PI / 2 : undefined;
      if (bendaKiri) { ctx.save(); ctx.translate(j.haB.x, j.haB.y); ctx.rotate(gagangKujangJauh(j)); bendaKiri(ctx, t, look.power); ctx.restore(); }
      lenganDenganTangan(ctx, j.shB, j.elB, j.haB, j.body.rArm, S, 6.8, { bajuAtas: arm, pegang: pegangKiri });
      band(ctx, j.shB, j.elB, 0.5, 10, 3.2, GOLD); band(ctx, j.elB, j.haB, 0.58, 8, 3, GOLD); band(ctx, j.elB, j.haB, 0.75, 7.1, 3, GOLD);
      if (perisai) perisaiDi(ctx, j, () => { ctx.scale(1.16, 1.16); drawPerisai(ctx, 0.2 + look.power); });
      for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) {
        kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, S, { celana: o.celana, kasut: o.sepatu });
        cel(ctx, limbPath(kn, mid(kn, an, 0.24), 10, 9.4), o.celana, 2, -3, -1); band(ctx, kn, an, 0.24, 9.8, 2.8, GOLD); band(ctx, kn, an, 0.8, 7.2, 3.1, GOLD);
        if (o.sepatu) band(ctx, kn, an, 0.34, 9.8, 2.8, GOLD);
      }
      skirt(ctx, j, o.kain, 0.86, 10, parang(j, o.motif, 10));
      cel(ctx, ribbon(ch[2]!, (u) => 10 + u * 4), o.selempang, 2.2, -3, -2); if (!isOverride()) { line(ctx, ch[2]!.map((p) => at(p, -6, 0)), o.tepi, 1.8); line(ctx, ch[2]!.map((p) => at(p, 7, 0)), o.tepi, 1.8); }
      const torso = smoothPath([C(-6, -2), C(-22, 4), C(-21, 22), { x: m.x - 13, y: m.y }, H(-15, -4), H(15, -4), { x: m.x + 13, y: m.y }, C(22, 23), C(21, 6), C(7, -2)]);
      cel(ctx, torso, o.baju ?? S, 2.4, -6, -3);
      if (!isOverride()) {
        ctx.save(); ctx.clip(torso);
        if (o.baju) { ctx.fillStyle = S.shade; ctx.fill(smoothPath([C(-3, -6), C(-3, 15), mid(C(4, 30), m), C(13, 16), C(10, -6)])); ctx.fillStyle = S.lit; ctx.fill(smoothPath([C(-4, -6), C(-3, 12), mid(C(2, 24), m, 0.6), C(7, 13), C(6, -6)])); }
        else { ctx.strokeStyle = S.shade; ctx.lineWidth = 2.4; ctx.stroke(smoothPath([C(-14, 19), C(-3, 25), C(4, 21), C(16, 24)], false)); ctx.stroke(smoothPath([C(4, 21), C(4, 32), m, H(4, -12)], false)); ctx.stroke(smoothPath([mid(C(-6, 34), m), mid(C(12, 36), m)], false)); }
        ctx.restore(); if (o.baju) { line(ctx, [C(-4, -1), C(-4, 15), mid(C(3, 31), m)], o.tepi, 2.4); line(ctx, [C(11, -1), C(14, 16), mid(C(5, 31), m)], o.tepi, 2.4); }
      }
      limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), [7.6, 7, 7], S, S, 1.8, 0);
      cel(ctx, smoothPath([C(-14, 1), C(-10, 11), C(3, 17), C(14, 11), C(17, 2), C(11, 5), C(3, 8), C(-7, 5)]), GOLD, 2, -1, -4);
      cel(ctx, smoothPath([H(-16, -17), H(0, -20), H(16, -17), H(17, -2), H(0, -5), H(-17, -2)]), GOLD, 2.2, 0, -5);
      const bk = H(6, -10); cel(ctx, poly([[bk.x - 12, bk.y], [bk.x, bk.y - 8], [bk.x + 12, bk.y], [bk.x, bk.y + 8]]), o.selempang, 1.8, -2, -3);
      cel(ctx, ribbon([C(-15, 3), C(-9, 18), mid(C(2, 32), m, 0.4), H(10, -14)], () => 5), o.selempang, 1.8, -1, -3);
      if (o.dada) { // karambalangan: lempeng emas bertatah di dada
        cel(ctx, smoothPath([C(-15, 9), C(3, 15), C(17, 9), C(18, 22), C(12, 33), C(3, 37), C(-7, 33), C(-15, 22)]), GOLD, 2.2, -3, -4);
        if (!isOverride()) { line(ctx, [C(-11, 15), C(3, 20), C(14, 15)], '#8a5216', 1.5); line(ctx, [C(-9, 25), C(3, 31), C(13, 25)], '#8a5216', 1.5); const q = C(3, 24); ctx.fillStyle = '#1f8578'; ctx.beginPath(); ctx.arc(q.x, q.y, 4.2, 0, TAU); ctx.fill(); ctx.fillStyle = '#eafff9'; ctx.beginPath(); ctx.arc(q.x - 1.2, q.y - 1.4, 1.4, 0, TAU); ctx.fill(); }
      }
      head(o.headFn);
      const senjata = look.kosong || look.catur ? undefined : o.senjata;
      if (senjata) weapon(ctx, j, () => senjata(ctx, t, look.power, look));
      lenganDenganTangan(ctx, j.shF, j.elF, j.haF, j.body.rArm, S, 7, { bajuAtas: arm, pegang: senjata ? gagang(j) : undefined });
      band(ctx, j.shF, j.elF, 0.45, 10.2, 3.4, GOLD); const kb = mid(j.shF, j.elF, 0.42); cel(ctx, smoothPath([at(kb, -13, 1), at(kb, -8, -10), at(kb, 0, -14), at(kb, 8, -6), at(kb, 8, 3)]), GOLD, 1.8, -2, -4);
      band(ctx, j.elF, j.haF, 0.58, 8, 3.1, GOLD); band(ctx, j.elF, j.haF, 0.76, 7.1, 3.1, GOLD);
    },
    portrait(ctx, h, t) {
      const w = (k: number) => Math.sin(t * 1.5 + k) * 4;
      cel(ctx, new Path2D(`M-60,80 C-110,90 -140,110 ${-170 + w(0)},152 L-90,152Z`), o.jubah, 3, -6, -8); headBust(ctx, o.skin, o.baju ?? o.skin);
      cel(ctx, new Path2D('M-104,152 C-100,104 -80,78 -52,68 C-34,96 -10,124 24,152Z'), o.selempang, 3, -8, -7); line(ctx, [{ x: -52, y: 68 }, { x: -22, y: 112 }, { x: 24, y: 152 }], o.tepi, 4);
      cel(ctx, new Path2D('M-52,70 C-40,106 -8,124 16,126 C42,122 68,102 80,72 C60,86 38,96 17,98 C-8,96 -32,86 -52,70Z'), GOLD, 3, -3, -8); ctx.fillStyle = '#a8691f'; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.arc(15 + i * 15, 111 - Math.abs(i) * 6, 3.2, 0, TAU); ctx.fill(); }
      o.headFn(ctx, h);
    },
  };
}
const siliwangi = bangsawan({
  body: { ...male, spine: 31, chest: 43, shoulder: 22, head: 25, rArm: [10.4, 7.8, 5.6] }, skin: mat('#d9a271', '#8f5a48'), kain: mat('#3b3330', '#171214'), motif: '#e8c878', celana: mat('#2c4a42', '#10231f'), jubah: mat('#f6ecd2', '#a89a7c'), tepi: '#ffd873', selempang: mat('#2f7a62', '#123a34'), rambut: mat('#3a3542', '#121019'), headFn: headSiliwangi,
  senjata: (c, t, p) => { c.scale(1.18, 1.18); drawKujang(c, true, t, 0.4 + p); }, tangan: (c, t, p) => { c.scale(1.18, 1.18); drawKujang(c, false, t, 0.4 + p); },
});
const kiansantang = bangsawan({
  body: { ...male, spine: 30, chest: 40, shoulder: 20, head: 25 }, skin: mat('#e0aa7a', '#97604c'), kain: mat('#2f4a30', '#11231a'), motif: '#e8d490', celana: mat('#2a2830', '#100e18'), jubah: mat('#fbf4e2', '#b2a488'), tepi: '#ffd873', selempang: mat('#4f8a3c', '#1f4026'), baju: mat('#eee6d2', '#9c9078'), rambut: mat('#33303c', '#100e16'), headFn: headKianSantang,
  senjata: (c, t, p) => { c.scale(1.1, 1.1); drawPusaka(c, 'kaboa', t, 0.4 + p); },
});
const arga = bangsawan({
  body: { ...male, spine: 30, chest: 42, shoulder: 21, head: 25 }, skin: mat('#d3a07a', '#8a574a'), kain: mat('#2e3468', '#12142c'), motif: '#c9d0ff', celana: mat('#2a2438', '#100d1a'), jubah: mat('#4a52a8', '#1e2154'), tepi: '#ffd873', selempang: mat('#c8743a', '#6b3418'), baju: mat('#e9e2f2', '#948aa8'), rambut: mat('#b9b6c8', '#6a6684'), headFn: headArga,
  senjata: (c, t, p) => { c.scale(1.16, 1.16); drawPusaka(c, 'sabdawesi', t, 0.4 + p); },
});
/** Kilat yang digenggam seperti tombak; bentuknya terus bergetar. */
function drawKilat(c: C2, t: number) {
  const g = (i: number) => Math.sin(t * 23 + i * 4.1) * 2.6;
  const p = new Path2D(`M-76,3 L-30,${-7 + g(1)} L-34,0 L26,${-13 + g(2)} L18,-4 L88,${-16 + g(3)} L78,-6 L164,${-9 + g(4)} L94,9 L102,1 L42,${13 + g(5)} L50,4 L-14,${11 + g(6)} L-6,3Z`);
  if (!isOverride()) { c.save(); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; c.strokeStyle = 'rgba(127,184,255,.45)'; c.lineWidth = 13; c.stroke(p); c.restore(); }
  cel(c, p, mat('#fff6b0', '#e8a526'), 2.2, 0, -3);
  if (!isOverride()) line(c, [{ x: -58, y: 1 }, { x: -6, y: -1 }, { x: 12, y: -4 }, { x: 62, y: -5 }, { x: 74, y: -9 }, { x: 140, y: -7 }], '#ffffff', 2.4);
}
const bledheg = bangsawan({
  body: { ...male, spine: 30, chest: 41, shoulder: 21, head: 25 }, skin: mat('#aebdd6', '#5d6a90'), kain: mat('#25305c', '#0e1230'), motif: '#ffe14a', celana: mat('#2a2c48', '#10112a'), jubah: mat('#3a4a86', '#141c44'), tepi: '#ffe14a', selempang: mat('#e9f4ff', '#8fa6c8'), rambut: mat('#f4f8ff', '#9fb0d8'), headFn: headBledheg,
  senjata: (c, t) => drawKilat(c, t),
});
const sela = bangsawan({
  body: { ...male, spine: 29, chest: 39, shoulder: 19, head: 25 }, skin: mat('#c98f63', '#7f4c3a'), kain: mat('#4a3526', '#1f140e'), motif: '#c9a25a', celana: mat('#26222a', '#0e0c12'), jubah: mat('#3c3440', '#17131c'), tepi: '#c9a25a', selempang: mat('#7a5a3a', '#38261a'), baju: mat('#4c4652', '#221e2a'), rambut: mat('#4a4450', '#1c1822'), headFn: headSela,
  senjata: (c) => { // pacul yang tadi ia pakai mencangkul
    cel(c, limbPath({ x: -36, y: 0 }, { x: 92, y: 0 }, 3.2, 3.6), mat('#8a5a34', '#44261c'), 2, 0, -2);
    cel(c, new Path2D('M84,-6 L98,-6 L100,6 L114,44 L86,48 L84,8Z'), mat('#9aa0ac', '#474d5c'), 2.2, -3, -3);
  },
});
/** Pertapa lereng Merapi: jubah putih kusam, bertumpu pada tongkat kayu. */
const ajar = bangsawan({
  body: { ...male, spine: 28, chest: 37, shoulder: 18, head: 25 }, skin: mat('#c28a62', '#7a4836'), kain: mat('#6e6458', '#342f2a'), motif: '#d8cbb0', celana: mat('#cfc6b4', '#857c6d'), jubah: mat('#e6dfce', '#958c7d'), tepi: '#b08a4a', selempang: mat('#9a6a3a', '#4c2f18'), baju: mat('#d8cfbb', '#8d836f'), rambut: mat('#e9e6df', '#99948a'), headFn: headAjar,
  senjata: (c) => { cel(c, limbPath({ x: -92, y: 0 }, { x: 62, y: 0 }, 3.6, 3), mat('#7a4e2a', '#3a2110'), 2, 0, -2); cel(c, new Path2D('M60,-9 C76,-14 84,0 72,8 C66,12 58,8 60,0Z'), mat('#8a5a34', '#44261c'), 2, -2, -3); },
});
/** Raja terakhir Daha: busana merah tua dan emas, bertombak; di atas tombaknya ia menampakkan empat tangan. */
const kertajaya = bangsawan({
  body: { ...male, spine: 30, chest: 42, shoulder: 22, head: 25 }, skin: mat('#d49c6c', '#8c5744'), kain: mat('#5c1f2c', '#280b16'), motif: '#f0c46a', celana: mat('#2a1c30', '#100a16'), jubah: mat('#8a1f34', '#3c0a1c'), tepi: '#ffd873', selempang: mat('#d8a23c', '#80531a'), rambut: mat('#2e2630', '#0e0a12'), headFn: headKertajaya, dada: true, caturbhuja: true,
  senjata: (c) => drawTombak(c, 150),
});
/** Pendeta Daha yang menyingkir ke Tumapel. */
const brahmana = bangsawan({
  body: { ...male, spine: 28, chest: 37, shoulder: 18, head: 25 }, skin: mat('#c99065', '#80503a'), kain: mat('#c98a3c', '#6e4216'), motif: '#f4d79a', celana: mat('#d9b878', '#8c6c3c'), jubah: mat('#f0e6cc', '#a89a7c'), tepi: '#b08a4a', selempang: mat('#e0a03c', '#88561a'), rambut: mat('#3a3238', '#141016'), headFn: headBrahmana,
});
/** Raja Panjalu: jubah hijau tua, kain sawo matang, teken bersabit di tangan. */
const jayabaya = bangsawan({
  body: { ...male, spine: 31, chest: 41, shoulder: 21, head: 25 }, skin: mat('#dca577', '#9a6049'), kain: mat('#6a3f2a', '#2e1810'), motif: '#f2d890', celana: mat('#f0e6cc', '#a89a7c'), jubah: mat('#236a52', '#0d2e26'), tepi: '#ffd873', selempang: mat('#f4ecd4', '#ada081'), baju: mat('#8a3a2c', '#431812'), rambut: mat('#2a2530', '#0e0b12'), headFn: headJayabaya, dada: true,
  senjata: (c, t, p) => { c.scale(1.12, 1.12); drawPusaka(c, 'teken', t, 0.35 + p); },
});
const sutawijaya = bangsawan({
  body: { ...male, spine: 30, chest: 40, shoulder: 20, head: 25 }, skin: mat('#e6b287', '#a56a50'), kain: mat('#6a4a2c', '#2c1a16'), motif: '#f0d9a4', celana: mat('#1c2f4a', '#0b1526'), jubah: mat('#1c6f86', '#0b3048'), tepi: '#ffd873', selempang: mat('#e9f2f6', '#8fa6b8'), baju: mat('#1f4a63', '#0c2136'), rambut: mat('#33404f', '#101722'), headFn: headSutawijaya,
  senjata: (c, t, p) => { c.scale(1.08, 1.08); drawPusaka(c, 'plered', t, 0.4 + p); },
});

const gajahmada = bangsawan({
  body: { ...male, spine: 33, chest: 45, shoulder: 25, neck: 5, head: 25.5, rArm: [12, 9.2, 6.6], rLeg: [14.4, 9.8, 6.2] }, skin: mat('#bf7f55', '#74402f'), kain: mat('#1c5a58', '#0a2730'), motif: '#e0b260', celana: mat('#3a2230', '#180d18'), jubah: mat('#1f7a70', '#0a343c'), tepi: '#ffd873', selempang: mat('#b2332f', '#5a1522'), rambut: mat('#322a30', '#0f0b12'), headFn: headGajahMada, perisai: true, dada: true,
  senjata: (c, t, p) => { c.scale(1.12, 1.12); drawPusaka(c, 'palapa', t, 0.35 + p); },
});
const hayamwuruk = bangsawan({
  body: { ...male, spine: 30, chest: 39, shoulder: 19, head: 25 }, skin: mat('#efc096', '#b57a5c'), kain: mat('#8a2f4a', '#43142c'), motif: '#f2cf86', celana: mat('#5a1f3a', '#2a0f20'), jubah: mat('#fff6e2', '#c4ad8a'), tepi: '#ffd873', selempang: mat('#f2a3ac', '#b0586c'), rambut: mat('#3b2c3c', '#150e1a'), headFn: headHayamWuruk,
});

/** Songket pengantin: deret bintang kecil, terang pada kain Siti, kusam pada kain Mak Lampir. */
const bintang = (j: Joints, c: string, ada: number) => (ctx: C2) => { ctx.fillStyle = c; for (let r = 0; r < 10; r++) for (let i = -5; i < 6; i++) { if ((r * 7 + i * 13 + 91) % 10 >= ada) continue; const x = j.hip.x + i * 13 + (r % 2) * 6.5, y = j.hip.y - 6 + r * 11; ctx.fill(poly([[x, y - 3.6], [x + 1.2, y - 1.2], [x + 3.6, y], [x + 1.2, y + 1.2], [x, y + 3.6], [x - 1.2, y + 1.2], [x - 3.6, y], [x - 1.2, y - 1.2]])); } };
/** Mak Lampir memakai baju pengantin yang tidak pernah ia lepas: bajunya sama dengan baju Siti, tetapi sudah lapuk. */
const KULIT_LAMPIR = mat('#c3ac9a', '#725963'), UBAN = mat('#d6d0dc', '#7b7492'), KUKU = mat('#f0e0c4', '#8a6a5e');
const lampir: CharDef = {
  body: { ...human, spine: 30, chest: 41, neck: 11, head: 26, upper: 40, fore: 41, thigh: 48, shin: 49, shoulder: 18, hip: 14, rArm: [6.8, 5, 3.8], rLeg: [8.6, 6, 4.4], foot: 21 }, scale: 1.18,
  sikap: (p) => ({ ...p, lean: p.lean + 9, chest: p.chest + 17, head: p.head - 24, wpn: p.lF[1] < -95 ? 98 : p.wpn }), // berlutut: tongkatnya direbahkan, bukan menembus tanah
  chains: [
    { n: 11, seg: 15, grav: 430, drag: 0.955, at: (j) => at(j.head, -20, -10), rest: { x: -0.84, y: 0.54 } },
    { n: 9, seg: 14, grav: 760, drag: 0.94, at: (j) => at(j.head, -12, 6), rest: { x: -0.5, y: 0.86 } },
    { n: 10, seg: 15, grav: 300, drag: 0.96, at: (j) => j.C(-11, 5), rest: { x: -0.95, y: 0.3 } },
    { n: 7, seg: 14, grav: 900, drag: 0.93, at: (j) => j.H(-12, -5), rest: { x: -0.7, y: 0.7 } },
    { n: 6, seg: 12, grav: 1200, drag: 0.92, at: (j) => mid(j.elB, j.haB, 0.7), rest: { x: -0.2, y: 1 } },
  ],
  draw(ctx, j, ch, t, look, head) {
    const S = KULIT_LAMPIR, baju = mat('#63294a', '#270d24'), kain = mat('#41243c', '#1a0c1c'), selubung = mat('#7d2f4c', '#331026'), kusam = mat('#a48a62', '#4e3a30'), { C, H, mid: m } = j;
    cel(ctx, ribbon(ch[2]!, (u) => 10 + Math.sin(u * 6 + t * 2.4) * 4 + u * 9), selubung, 2.6, -2, -8);
    cel(ctx, ribbon(ch[0]!, (u) => (9 + Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.8) * 13) * (1 - u ** 3 * 0.94)), UBAN, 2.5, -4, -6); cel(ctx, ribbon(ch[1]!, (u) => 10 * (1 - u ** 2 * 0.9)), UBAN, 2.2, -3, -4);
    if (!isOverride()) for (const d of [-7, 1, 8]) line(ctx, ch[0]!.slice(1, 9).map((p, i) => at(p, 0, d * (1 - i * 0.06))), '#8d86a4', 1.6);
    cel(ctx, ribbon(ch[3]!, (u) => 9 + u * 7), kain, 2.3, -2, -4);
    lenganDenganTangan(ctx, j.shB, j.elB, j.haB, j.body.rArm, S, 5.4, { bajuAtas: baju });
    cel(ctx, limbPath(j.shB, mid(j.elB, j.haB, 0.34), 9, 9.4), baju, 2, -3, -2); cel(ctx, ribbon(ch[4]!, (u) => 5 - u * 2), baju, 1.8, -1, -2); band(ctx, j.elB, j.haB, 0.8, 5.4, 3, kusam); kuku(ctx, j.elB, j.haB, KUKU);
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, S);
    sarung(ctx, j, kain, 15, bintang(j, '#8f7450', 5));
    // baju kurung yang menjuntai sampai ke paha, tepinya koyak
    const torso = smoothPath([C(-5, -2), C(-17, 4), C(-17, 20), { x: m.x - 12, y: m.y }, H(-16, -4), H(-19, 17), H(-11, 9), H(-4, 21), H(3, 11), H(11, 22), H(18, 10), H(15, -6), { x: m.x + 11, y: m.y }, C(17, 22), C(16, 6), C(6, -2)], true, 0.4);
    cel(ctx, torso, baju, 2.4, -6, -3); if (!isOverride()) { ctx.save(); ctx.clip(torso); ctx.fillStyle = S.shade; ctx.fill(smoothPath([C(-4, -8), C(-2, 7), C(4, 15), C(11, 6), C(10, -8)])); bintang(j, '#a48a62', 3)(ctx); ctx.strokeStyle = baju.shade; ctx.lineWidth = 2.2; ctx.stroke(smoothPath([C(-10, 26), m, H(-3, -8), H(-6, 6)], false)); ctx.restore(); line(ctx, [C(-5, -1), C(-2, 8), C(4, 16), C(11, 7), C(12, 0)], '#a48a62', 2.2); }
    limb2(ctx, C(0, 2), C(3, -6), at(j.head, 0, 14), [5.6, 5, 5], S, S, 1.8, 0);
    cel(ctx, smoothPath([C(-9, 3), C(-4, 13), C(4, 18), C(13, 11), C(15, 3), C(9, 8), C(3, 11), C(-4, 8)]), kusam, 1.8, -1, -3);
    cel(ctx, smoothPath([H(-15, -14), H(0, -17), H(15, -14), H(16, -3), H(0, -5), H(-16, -3)]), kusam, 2, 0, -4);
    head(headLampir);
    weapon(ctx, j, () => drawTongkat(ctx, t, 0.3 + look.power));
    lenganDenganTangan(ctx, j.shF, j.elF, j.haF, j.body.rArm, S, 5.8, { bajuAtas: baju, pegang: gagang(j) });
    cel(ctx, limbPath(j.shF, mid(j.elF, j.haF, 0.3), 9.4, 9.8), baju, 2, -3, -2); band(ctx, j.elF, j.haF, 0.62, 5.8, 3, kusam); band(ctx, j.elF, j.haF, 0.8, 5.4, 3, kusam); kuku(ctx, j.elF, j.haF, KUKU);
  },
  portrait(ctx, o, t) {
    const S = KULIT_LAMPIR, w = (k: number) => Math.sin(t * 1.5 + k) * 5, baju = mat('#63294a', '#270d24');
    cel(ctx, new Path2D(`M-20,-50 C-84,-64 -124,-16 ${-112 + w(0)},34 C-146,52 ${-120 + w(1)},92 ${-160 + w(2)},116 C-120,124 -100,112 -92,96 C-98,122 -90,138 -100,152 L-20,152 L-16,20Z`), UBAN, 3, -8, -8);
    cel(ctx, new Path2D('M-14,30 L-10,66 C-52,76 -92,94 -106,152 L112,152 C104,102 78,80 40,70 L36,46Z'), S, 3, -9, -4); cel(ctx, new Path2D('M-106,152 C-98,104 -62,84 -34,76 C-14,96 4,116 22,120 C40,112 52,96 60,80 C90,90 106,112 112,152Z'), baju, 3, -8, -6);
    if (!isOverride()) { ctx.strokeStyle = S.shade; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke(new Path2D('M2,60 L8,88 M26,60 L24,90')); }
    line(ctx, [{ x: -34, y: 76 }, { x: -6, y: 104 }, { x: 22, y: 120 }, { x: 46, y: 104 }, { x: 60, y: 80 }], '#a48a62', 5);
    cel(ctx, new Path2D('M-22,72 C-10,98 6,108 22,110 C38,106 50,94 54,76 C44,88 34,94 22,96 C6,94 -8,86 -22,72Z'), mat('#a48a62', '#4e3a30'), 2.6, -2, -6); headLampir(ctx, o);
  },
};
const KULIT_SITI = mat('#f6caa2', '#c98668');
function putri(o: { S: Mat; baju: Mat; kain: Mat; selendang: Mat; /** menutup rambut, leher, dan dada */ kerudung?: Mat; headFn: (c: C2, h: HeadOpts) => void }): CharDef { return {
  body: { ...human, shoulder: 14.5 }, scale: 1.08,
  chains: [
    { n: 8, seg: 13, grav: 760, drag: 0.95, at: (j) => at(j.head, -18, 0), rest: { x: -0.5, y: 0.86 } },
    { n: 10, seg: 14, grav: 330, drag: 0.96, at: (j) => j.C(-9, 5), rest: { x: -0.95, y: 0.3 } },
  ],
  draw(ctx, j, ch, _t, _l, head) {
    const { S, baju, kain } = o, emas = o.selendang, { C, H, mid: m } = j;
    selendang(ctx, ch[1]!, emas, 6, '#fff4d0'); cel(ctx, ribbon(ch[0]!, (u) => (o.kerudung ? 13 + u * 5 : 11 * (1 - u ** 3 * 0.92))), o.kerudung ?? mat('#3a2a40', '#150d1c'), 2.2, -3, -4);
    lenganDenganTangan(ctx, j.shB, j.elB, j.haB, [8, 7.8, 5.5], S, 5, { bajuPanjang: baju });
    band(ctx, j.elB, j.haB, 0.72, 7.6, 3, GOLD);
    for (const [hi, kn, an, toe] of [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const) kakiDenganTelapak(ctx, hi, kn, an, toe, j.body, S, { celana: kain, betis: kain, kasut: GOLD });
    sarung(ctx, j, kain, 0, bintang(j, '#ffd873', 10));
    const torso = smoothPath([C(-4, -2), C(-14, 4), C(-13, 19), { x: m.x - 10, y: m.y }, H(-15, -4), H(-17, 14), H(0, 19), H(17, 13), H(14, -5), { x: m.x + 9.5, y: m.y }, C(15, 24), C(13.5, 8), C(5, -2)]);
    cel(ctx, torso, baju, 2.3, -5, -3); if (!isOverride()) { ctx.save(); ctx.clip(torso); bintang(j, '#ffd873', 8)(ctx); ctx.restore(); line(ctx, [H(-17, 13), H(0, 18), H(17, 12)], '#ffd873', 2.6); }
    limb2(ctx, C(0, 2), C(1, -4), at(j.head, -2, 14), [4.8, 4.4, 4.4], S, S, 1.8, 0);
    if (o.kerudung) { cel(ctx, smoothPath([at(j.head, -9, 6), at(j.head, 9, 8), C(11, 0), C(17, 9), C(12, 21), C(2, 28), C(-9, 20), C(-17, 9), C(-11, 0)]), o.kerudung, 2.2, -3, -4); cel(ctx, smoothPath([C(-4, 17), C(2, 14), C(8, 17), C(2, 24)]), GOLD, 1.6, -1, -2); }
    else for (const [y, w] of [[4, 9], [11, 10], [18, 8]] as const) cel(ctx, smoothPath([C(3 - w, y - 2), C(3, y + 2), C(3 + w, y - 2), C(3 + w * 0.7, y + 4), C(3, y + 7), C(3 - w * 0.7, y + 4)]), GOLD, 1.5, -1, -2.4);
    head(o.headFn);
    lenganDenganTangan(ctx, j.shF, j.elF, j.haF, [8.4, 8.2, 5.7], S, 5.2, { bajuPanjang: baju });
    band(ctx, j.elF, j.haF, 0.72, 8, 3, GOLD);
  },
  portrait(ctx, h, t) {
    const w = (k: number) => Math.sin(t * 1.5 + k) * 4; cel(ctx, new Path2D(`M-20,-44 C-66,-46 -84,0 ${-80 + w(0)},46 C${-82 + w(1)},96 -92,124 -96,152 L-20,152 L-18,30Z`), o.kerudung ?? mat('#3a2a40', '#150d1c'), 3, -7, -8);
    cel(ctx, new Path2D('M-14,30 L-14,62 C-50,68 -84,82 -94,152 L98,152 C94,98 74,76 30,64 L26,40Z'), o.S, 3, -8, -4); cel(ctx, new Path2D('M-94,152 C-88,96 -58,76 -22,64 C-10,78 4,84 12,84 C22,82 32,76 38,66 C76,78 96,102 98,152Z'), o.baju, 3, -8, -6);
    if (o.kerudung) { cel(ctx, new Path2D('M-44,40 C-62,74 -78,92 -84,120 C-50,138 -8,152 14,152 C40,148 72,132 84,112 C70,92 54,70 46,44Z'), o.kerudung, 3, -8, -8); line(ctx, [{ x: -84, y: 120 }, { x: -40, y: 140 }, { x: 14, y: 151 }, { x: 54, y: 136 }, { x: 84, y: 112 }], '#d9a94a', 5); cel(ctx, new Path2D('M12,92 L26,108 L12,126 L-2,108Z'), GOLD, 2.4, -3, -4); }
    else for (const [y, r] of [[84, 34], [108, 40], [132, 34]] as const) cel(ctx, new Path2D(`M${10 - r},${y - 10} C${10 - r * 0.4},${y + 4} ${10 + r * 0.4},${y + 4} ${10 + r},${y - 10} C${10 + r},${y + 8} ${10 + r * 0.4},${y + 17} 10,${y + 20} C${10 - r * 0.4},${y + 17} ${10 - r},${y + 8} ${10 - r},${y - 10}Z`), GOLD, 2.4, -3, -5); o.headFn(ctx, h);
  },
}; }
const siti = putri({ S: KULIT_SITI, baju: mat('#c92f48', '#701633'), kain: mat('#92203e', '#470f28'), selendang: mat('#ffe08a', '#b3701f'), headFn: headSiti });
const jonggrang = putri({ S: mat('#f2bd90', '#c27a5e'), baju: mat('#2f6a54', '#123327'), kain: mat('#7a3f22', '#3a1a0c'), selendang: mat('#f4d58a', '#a8772f'), headFn: headJonggrang });
/** Jin pekerja: telanjang dada, tubuhnya berpendar, menggendong sisa batu candi. */
const jin: CharDef = { ...soldier({ skin: mat('#5f9c9a', '#2c5560'), cloth: mat('#2f3f58', '#141c2e'), pants: mat('#243044', '#0f1522'), sash: mat('#8ff0da', '#2f8f8a'), motif: '#bff7e6', headFn: headJin, wpn: (c) => { cel(c, poly([[6, -26], [44, -30], [52, 2], [40, 22], [8, 18], [-2, -4]]), mat('#a9a29a', '#56504e'), 2.4, -4, -5); line(c, [{ x: 8, y: -8 }, { x: 46, y: -10 }], '#6e6866', 2.4); }, punggung: (c, j) => { for (const [dx, dy, r] of [[-30, 0, 16], [-44, 26, 11], [-24, 46, 9]] as const) { const q = j.C(dx, dy), p = new Path2D(); p.arc(q.x, q.y, r, 0, TAU); c.save(); c.globalAlpha *= 0.4; cel(c, p, mat('#8ff0da', '#2f8f8a'), 1.2, -2, -2); c.restore(); } } }), scale: 1.08 };
const bandung = bangsawan({
  body: { ...male, spine: 31, chest: 43, shoulder: 22, head: 25, rArm: [11, 8.4, 6], rLeg: [14, 9.4, 6] }, skin: mat('#c9885a', '#834a34'), kain: mat('#7a2a20', '#38100c'), motif: '#f0c878', celana: mat('#2e2430', '#120d16'), jubah: mat('#a8481f', '#52200c'), tepi: '#ffd873', selempang: mat('#2f2a3a', '#15111d'), rambut: mat('#2a1f26', '#0f090d'), dada: true, headFn: headBandung,
  senjata: (c, t, p) => { c.scale(1.3, 1.3); drawPusaka(c, 'lurus', t, p); },
});
const datuk = bangsawan({
  body: { ...male, spine: 31, chest: 41, shoulder: 21, head: 25 }, skin: mat('#c98f63', '#7f4c3a'), kain: mat('#9a2438', '#480f22'), motif: '#ffd873', celana: mat('#2a2633', '#0d0b13'), jubah: mat('#2d2838', '#0c0a12'), tepi: '#ffd873', selempang: mat('#9a2438', '#480f22'), baju: mat('#322c3e', '#100d17'), rambut: mat('#2b2632', '#0e0b14'), headFn: headDatuk,
});

/** Pengembara berjubah putih; kainnya sendiri yang nanti mengukur tanah sang raja. */
const ajisaka = bangsawan({
  body: { ...male, shoulder: 18, head: 24.5 }, skin: mat('#d8a072', '#94603f'), kain: mat('#8a5a34', '#452a1e'), motif: '#e8c88a', celana: mat('#e9e2d0', '#a09684'), jubah: mat('#f4efe2', '#a7a3ac'), tepi: '#c98f4a', selempang: mat('#ffffff', '#b9bccb'), baju: mat('#e9dfc8', '#a48f74'), rambut: mat('#2b2633', '#0e0b14'), headFn: headAjisaka,
});

const KULIT_YUAN = mat('#d9a06a', '#93583f'), KULIT_MARITIM = mat('#cf9a6e', '#85503c'), SEPATU_YUAN = mat('#5a3524', '#2a160e');
/** Tabung panah di punggung; bulunya menyembul di atas bahu. */
const tabung = (c: C2, j: Joints) => {
  const a = j.C(-24, -8), b = j.C(-14, 62);
  for (const [dx, dy] of [[-12, -16], [-3, -22], [7, -17]] as const) { line(c, [a, at(a, dx, dy)], '#8a5a34', 3); cel(c, poly([[a.x + dx - 5, a.y + dy], [a.x + dx, a.y + dy - 12], [a.x + dx + 5, a.y + dy], [a.x + dx, a.y + dy - 3]]), mat('#f4f0e6', '#a8a39c'), 1.4, 0, -2); }
  cel(c, limbPath(a, b, 10, 7), mat('#8c3a24', '#431711'), 2.2, -3, -2); line(c, [mid(a, b, 0.14), mid(a, b, 0.86)], '#e8b850', 2);
};
/** Perisai bundar dari rotan berlapis kulit, dengan pusat besi. */
const tamengBundar = (c: C2) => {
  const bulat = (r: number) => { const q = new Path2D(); q.arc(0, 0, r, 0, TAU); return q; };
  cel(c, bulat(30), mat('#8a5a34', '#452a1c'), 2.6, -6, -6); cel(c, bulat(21), mat('#9c3a2c', '#4c1712'), 2, -4, -4); cel(c, bulat(8), mat('#c9ced6', '#5f6878'), 2, -2, -2);
};
const wijaya = bangsawan({
  body: { ...male, spine: 30, chest: 40, shoulder: 20, head: 25 }, skin: mat('#e0a574', '#a06247'), kain: mat('#2f5a46', '#12291f'), motif: '#e8d090', celana: mat('#3a2a24', '#180f0d'), jubah: mat('#c8702c', '#6e3212'), tepi: '#ffd873', selempang: mat('#e9dfc8', '#a48f74'), rambut: mat('#2c222c', '#100a12'), headFn: headWijaya,
});
const kertanagara = bangsawan({
  body: { ...male, spine: 31, chest: 41, shoulder: 20, head: 25 }, skin: mat('#d29a6c', '#8a5540'), kain: mat('#3a2f66', '#171134'), motif: '#f0d48c', celana: mat('#2a2140', '#100b1e'), jubah: mat('#5a2f7a', '#26103a'), tepi: '#ffd873', selempang: mat('#c9a24f', '#77512a'), rambut: mat('#4a4450', '#1c1822'), headFn: headKertanagara,
});
const ikemese = bangsawan({
  body: { ...male, spine: 32, chest: 44, shoulder: 23, head: 25.5, rArm: [11, 8.4, 6], rLeg: [14, 9.4, 6] }, skin: KULIT_MARITIM, kain: mat('#24406a', '#101d36'), motif: '#d8b070', celana: mat('#2a2430', '#100d16'), jubah: mat('#8a2626', '#3e0e14'), tepi: '#ffd873', selempang: mat('#c9a24f', '#77512a'), baju: mat('#35507c', '#162340'), rambut: mat('#2a2228', '#100b0f'), sepatu: SEPATU_YUAN, dada: true, headFn: headIkeMese,
  senjata: (c, _t, _p, look) => { if (look.busur) drawBusur(c, 0.6); else { c.scale(1.3, 1.3); drawSabel(c); } },
});

const KULIT_PERANGGI = mat('#e8b08a', '#a96b55'), SEPATU_PERANGGI = mat('#4a2e22', '#211210');
/** Jubah pendek kapitan, jatuh dari bahu ke belakang betis. */
const jubahKapitan = (c: C2, j: Joints) => {
  const a = j.C(-2, 0), b = j.C(16, 4), p = smoothPath([a, b, j.C(-18, 40), at(j.anB, -16, -34), at(j.anB, -52, -26), at(j.anB, -40, -86), j.C(-34, 24)], true, 0.34);
  cel(c, p, mat('#b02a2a', '#520e14'), 2.8, -6, -5); line(c, [at(j.anB, -52, -26), at(j.anB, -16, -34)], '#ffd873', 3);
};
const serdadu = soldier({ skin: KULIT_PERANGGI, cloth: mat('#8a2f3a', '#43121c'), lengan: mat('#8a2f3a', '#43121c'), vest: mat('#aab4c8', '#515a76'), pants: mat('#3a2c40', '#18101c'), sepatu: SEPATU_PERANGGI, sash: mat('#e0a83a', '#7c5414'), motif: '#ffd873', zirah: true, headFn: (c, o) => headPeranggi(c, o, 0), wpn: (c) => drawPedang(c), tangan: tamengBundar });
const bedil = soldier({ skin: KULIT_PERANGGI, cloth: mat('#5a6a3a', '#28321a'), lengan: mat('#5a6a3a', '#28321a'), vest: mat('#7a4e2c', '#3a2012'), pants: mat('#4a2c2c', '#211012'), sepatu: SEPATU_PERANGGI, sash: mat('#c9c2b0', '#6e6858'), motif: '#e8d090', headFn: (c, o) => headPeranggi(c, o, 1), wpn: (c) => drawBedil(c) });
const kapitan: CharDef = { ...soldier({ skin: KULIT_PERANGGI, cloth: mat('#2f3a6a', '#131a38'), lengan: mat('#2f3a6a', '#131a38'), vest: mat('#c3cbdb', '#5a6482'), pants: mat('#2a2030', '#100a14'), sepatu: mat('#2e1c18', '#130a08'), sash: mat('#ffd873', '#a8691f'), motif: '#ffd873', zirah: true, headFn: (c, o) => headPeranggi(c, o, 2), punggung: jubahKapitan, wpn: (c) => { c.scale(1.22, 1.22); drawPedang(c, 104); } }), scale: 1.18 };
const fatahillah = bangsawan({
  body: { ...male, spine: 30, chest: 40, shoulder: 20, head: 25 }, skin: mat('#cf9a6e', '#85503c'), kain: mat('#1f5a44', '#0a2a1e'), motif: '#e8d090', celana: mat('#e9e2d0', '#a09684'), jubah: mat('#f4efe2', '#a7a3ac'), tepi: '#c9a24f', selempang: mat('#2f7a5a', '#10382a'), baju: mat('#e9e4d4', '#a09684'), rambut: mat('#231c22', '#0c090c'), headFn: headFatahillah,
});

const KULIT_CHOLA = mat('#a86a45', '#66392a');
const chola = bangsawan({
  body: { ...male, spine: 30, chest: 40, shoulder: 21, head: 25 }, skin: KULIT_CHOLA, kain: mat('#8f1f2a', '#400c14'), motif: '#ffd873', celana: mat('#d8a23c', '#80531a'), jubah: mat('#a3212c', '#511018'), tepi: '#ffd873', selempang: mat('#d8a23c', '#80531a'), rambut: mat('#221a1c', '#0b0809'), dada: true, headFn: (c, o) => headChola(c, o, 2), senjata: (c) => drawTombak(c, 150),
});
const nakhoda = bangsawan({
  body: { ...male, spine: 29, chest: 38, shoulder: 19, head: 25 }, skin: mat('#b9805a', '#724534'), kain: mat('#24506a', '#0e2434'), motif: '#e8d090', celana: mat('#d9cdb0', '#8f8268'), jubah: mat('#3a6a72', '#163238'), tepi: '#c9a24f', selempang: mat('#a3502c', '#541f10'), baju: mat('#e9e4d4', '#a09684'), rambut: mat('#e6e2da', '#8f8a94'), headFn: headNakhoda,
});

/** Bayangan Tun Beraim Bapa: baju lengan panjang merah tua, celana cekak musang, kain songket sepinggang, rencong pusaka di tangan. */
const beraim = bangsawan({
  body: { ...male, spine: 31, chest: 42, shoulder: 22, head: 25, rArm: [11, 8.4, 6] }, skin: mat('#d29a6e', '#8a5442'), kain: mat('#7a1f3c', '#380c1e'), motif: '#ffcf5a', celana: mat('#231a2c', '#0c0812'), jubah: mat('#8e2348', '#440c24'), tepi: '#ffd873', selempang: mat('#e0a83a', '#80531a'), baju: mat('#2c2038', '#100a18'), rambut: mat('#2c2030', '#0f0912'), dada: true, headFn: headBeraim,
  senjata: (c, t, p) => { c.scale(1.42, 1.42); drawPusaka(c, 'rencong', t, 0.35 + p); },
});
const nahrasiyah = putri({ S: mat('#efc19a', '#bd7f62'), baju: mat('#1f6a66', '#0c3034'), kain: mat('#8a2f4a', '#43142c'), selendang: mat('#ffe08a', '#b3701f'), kerudung: mat('#f7ead2', '#b89a86'), headFn: headNahrasiyah });

export const CHARS: Record<CharId, CharDef> = {
  jayabaya, beraim, nahrasiyah, selendang: pendekarSelendang, jemparing, tamtama, jagabaya,
  hulubalang: soldier({ skin: mat('#c08a60', '#7a4a38'), cloth: mat('#c9a24f', '#77512a'), lengan: mat('#2e3a4e', '#131a28'), vest: mat('#2e3a4e', '#131a28'), pants: mat('#241c2c', '#0d0912'), sash: mat('#a8324a', '#4e1024'), motif: '#a8324a', headFn: headHulubalang, wpn: (c) => drawTombak(c, 128), tangan: tamengBundar }),
  chola, nakhoda,
  prajuritchola: soldier({ skin: KULIT_CHOLA, cloth: mat('#efe6d2', '#a89c86'), pants: mat('#7a2a24', '#380f0c'), sash: mat('#b2332f', '#5a1522'), motif: '#b2332f', headFn: (c, o) => headChola(c, o, 0), wpn: (c) => drawTombak(c, 132), tangan: tamengBundar }),
  pemanahchola: soldier({ skin: KULIT_CHOLA, cloth: mat('#d8a23c', '#80531a'), pants: mat('#4a2c2c', '#211012'), sash: mat('#efe6d2', '#a89c86'), motif: '#8f1f2a', headFn: (c, o) => headChola(c, o, 1), punggung: tabung, wpn: (c, j) => drawBusur(c, j.pose.aB[1] > 60 ? clamp(-j.pose.aB[0] / 96, 0, 1) : 0) }),
  bandung, jin, jonggrang, serdadu, bedil, kapitan, fatahillah,
  pengging: soldier({ skin: mat('#c98c5f', '#85503b'), cloth: mat('#6a3f22', '#32180a'), pants: mat('#2f2a3a', '#15111d'), sash: mat('#c8782f', '#6b3610'), vest: mat('#7a2a24', '#380f0c'), motif: '#e8c070', headFn: headPrajurit, wpn: drawGolok }),
  wijaya, kertanagara, ikemese,
  tartar: soldier({ skin: KULIT_YUAN, cloth: mat('#2f4f7a', '#14243d'), lengan: mat('#2f4f7a', '#14243d'), vest: mat('#5a6072', '#2a2f3e'), pants: mat('#3a2c24', '#1a120e'), sepatu: SEPATU_YUAN, sash: mat('#c8802f', '#6b3c14'), motif: '#9ab8e8', zirah: true, headFn: headMongol, wpn: (c) => drawSabel(c), tangan: tamengBundar }),
  pemanah: soldier({ skin: KULIT_YUAN, cloth: mat('#7a5a30', '#3a2814'), lengan: mat('#7a5a30', '#3a2814'), vest: mat('#3f5a4a', '#1a2c22'), pants: mat('#2e2a36', '#141119'), sepatu: SEPATU_YUAN, sash: mat('#b2332f', '#5a1522'), motif: '#e0c078', headFn: headMongol, punggung: tabung, wpn: (c, j) => drawBusur(c, j.pose.aB[1] > 60 ? clamp(-j.pose.aB[0] / 96, 0, 1) : 0) }),
  lampir, siti, datuk, ajisaka, cengkar, panji, anjani, jaka, pamor, rontek, arok, siliwangi, kiansantang, arga, bledheg, sela, ajar, kertajaya, brahmana, penangsang, sutawijaya, gajahmada, hayamwuruk,
  bhayangkara: soldier({ skin: mat('#c98c5f', '#85503b'), cloth: mat('#8f2a30', '#46121f'), pants: mat('#2f2a3a', '#15111d'), sash: mat('#efe1c2', '#a8926c'), motif: '#e0b260', headFn: headBhayangkara, wpn: (c) => drawTombak(c, 142), tangan: drawTameng }),
  begal: soldier({ skin: mat('#d79c70', '#965a44'), cloth: mat('#7a4a2a', '#3c2020'), pants: mat('#3a3348', '#1c1628'), sash: mat('#6b4a8a', '#33244f'), vest: mat('#3f3a35', '#1e1a20'), motif: '#b98a4a', headFn: (c, o) => headBegal(c, o, 0), wpn: drawGolok }),
  begal2: soldier({ skin: mat('#c98f66', '#8d5340'), cloth: mat('#5a5a35', '#2a2a22'), pants: mat('#4a2d2a', '#241318'), sash: mat('#4d7a5a', '#23423a'), motif: '#c9b26a', headFn: (c, o) => headBegal(c, o, 1), wpn: drawGolok }),
  prajuritdaha: soldier({ skin: mat('#cf9468', '#905540'), cloth: mat('#8a2438', '#400c1c'), pants: mat('#2e2430', '#141018'), sash: mat('#d8a23c', '#80531a'), vest: mat('#4a3226', '#221410'), motif: '#f0c46a', headFn: headPrajurit, wpn: (c) => drawTombak(c) }),
  prajurit: soldier({ skin: mat('#cf9468', '#905540'), cloth: mat('#5a2f86', '#28123f'), pants: mat('#2a2c4d', '#131226'), sash: mat('#c9a24f', '#77512a'), vest: mat('#3c3f66', '#1c1b38'), motif: '#c9a9f0', headFn: headPrajurit, wpn: (c) => drawTombak(c) }),
};

/** Tokoh hidup di layar: menyimpan rantai kain/rambut dan transisi pose. */
export class Actor {
  readonly id: CharId; private def: CharDef; private chains: Chain[];
  private anim = ''; private from: Pose | null = null; private pose: Pose = BASE; private blendT = 0;
  joints: Joints; private clock = Math.random() * 9;
  // Pecut: talinya jatuh menurut gravitasi, dan mengikuti jejak putaran gagang selagi menebas.
  private tali: Chain | null = null; private lecut = 0; private mau = 0; private sudut: number[] = []; private jejak: Pt[] = [];
  constructor(id: CharId, busana?: Busana) {
    this.id = id; this.def = busana && id in RAJA ? RAJA[id as HeroId] : CHARS[id];
    this.chains = this.def.chains.map((c) => new Chain(c.n, c.seg * this.def.scale, c.grav, c.drag));
    this.joints = solve(BASE, this.def.body);
  }
  get scale() { return this.def.scale; }
  get tinggiPinggul() { const b = this.def.body; return (b.thigh + b.shin + 7) * this.scale; }

  update(anim: string, t: number, x: number, y: number, face: number, dt: number, wind: number) {
    this.clock += dt;
    if (anim === 'idle') anim = SIAGA[this.id] ?? anim;
    const clip = CLIPS[anim] ?? CLIPS.idle!, mentah = sample(clip, t, BASE), target = this.def.sikap?.(mentah) ?? mentah;
    if (anim !== this.anim) { this.from = this.anim === 'guling' ? urai(this.pose, target) : this.pose; this.blendT = 0; this.anim = anim; }
    this.blendT += dt;
    const k = clamp(this.blendT / 0.07, 0, 1);
    this.pose = this.from && k < 1 ? blend(this.from, target, k) : target;
    const j = (this.joints = solve(this.pose, this.def.body)), s = this.def.scale;
    this.chains.forEach((c, i) => {
      const d = this.def.chains[i]!, a = d.at(j);
      c.update(x + a.x * s * face, y + a.y * s, Math.min(dt, 1 / 40), wind, { x: d.rest.x * face, y: d.rest.y }, this.clock + i);
      if (this.pose.g || anim === 'guling') for (const p of c.pts) if (p.y > y - 4) p.y = y - 4; // kain terhampar di tanah, tidak menembusnya
    });
    if (this.tali) this.ayun(this.tali, x, y, face, dt);
  }
  private ayun(tali: Chain, x: number, y: number, face: number, dt: number) {
    const { b } = this.weaponTip(x, y, face, 36), w = this.pose.wpn * Math.PI / 180, L = tali.n - 1, dasar = this.pose.g ? y - 3 : y + 60;
    this.sudut.unshift(w); while (this.sudut.length < 60) this.sudut.push(w); this.sudut.length = 60; this.lecut += (this.mau - this.lecut) * (1 - Math.exp(-dt * (this.mau > this.lecut ? 40 : 9)));
    tali.update(b.x, b.y, Math.min(dt, 1 / 40), 0, { x: Math.sin(w) * face, y: Math.cos(w) }, 0);
    const langkah = Math.max(dt, 1 / 240); let px = b.x, py = b.y; this.jejak = tali.pts.map((q, i) => {
      if (q.y > dasar) { q.y = dasar; q.px = q.x - (q.x - q.px) * 0.6; }
      if (i) { const a = this.sudut[Math.min(59, Math.round((i / L) ** 1.2 * 0.075 / langkah))]!, r = tali.seg * 1.12; px += Math.sin(a) * r * face; py = Math.min(dasar, py + Math.cos(a) * r); }
      const k = this.lecut, X = q.x + (px - q.x) * k, Y = q.y + (py - q.y) * k; if (k > 0.25 && i) { q.x = X; q.y = Y; q.px += (X - q.px) * 0.8; q.py += (Y - q.py) * 0.8; } return { x: X, y: Y };
    });
  }

  draw(ctx: C2, x: number, y: number, face: number, look: Look, tint: string | null = null) {
    const s = this.def.scale;
    ctx.save(); ctx.translate(x, y); ctx.scale(face * s, s);
    const local = this.chains.map((c) => (c.pts.length ? c.pts.map((p) => ({ x: (p.x - x) * face / s, y: (p.y - y) / s })) : [{ x: 0, y: 0 }, { x: -1, y: 1 }]));
    setOverride(tint);
    const j = this.joints, blink = this.clock % 3.7 < 0.12;
    this.def.draw(ctx, j, local, this.clock, look, (fn) => {
      ctx.save(); ctx.translate(j.head.x, j.head.y); ctx.rotate((this.pose.head * 0.7 + this.pose.chest * 0.45 + this.pose.lean * 0.12) * Math.PI / 180);
      const k = this.def.body.head / 48; ctx.scale(k, k); fn(ctx, { mood: look.mood, t: this.clock, blink, big: false }); ctx.restore();
    });
    if (look.keris === 'pecut' && !look.kosong && this.id in PENJAGA) { this.tali ??= new Chain(15, 11.4 * s, 1900, 0.93); this.mau = look.power > 0.2 && this.anim !== 'idle' ? 1 : 0; if (this.jejak.length) drawTali(ctx, this.jejak.map((p) => ({ x: (p.x - x) * face / s, y: (p.y - y) / s })), look.power * 0.7); }
    else if (this.tali) { this.tali = null; this.jejak = []; }
    setOverride(null);
    ctx.restore();
  }

  /** Posisi pangkal & ujung senjata di ruang dunia (untuk jejak tebasan). */
  weaponTip(x: number, y: number, face: number, len: number, offset = 0): { a: Pt; b: Pt } {
    const s = this.def.scale, h = this.joints.haF, w = this.pose.wpn * Math.PI / 180;
    return { a: { x: x + h.x * s * face, y: y + h.y * s }, b: { x: x + (h.x + Math.sin(w) * len - Math.cos(w) * offset) * s * face, y: y + (h.y + Math.cos(w) * len + Math.sin(w) * offset) * s } };
  }
}

export function drawPortrait(ctx: C2, id: CharId, mood: Mood, t: number, look: Look, talk = false, busana?: Busana) {
  const m: Mood = talk && Math.sin(t * 16) > 0.1 ? 'shout' : mood;
  (busana && id in RAJA ? RAJA[id as HeroId] : CHARS[id]).portrait(ctx, { mood: m, t, blink: t % 3.4 < 0.11, big: true }, t, look);
}
