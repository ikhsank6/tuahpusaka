/** Empat lawan berbusana tradisi: pendekar keris, pemanah, tamtama bertameng, dan jagabaya berpedang. */
import { TAU, clamp } from '../core/math.ts';
import { headIkat, headKonde } from './heads.ts';
import { INK, cel, col, isOverride, limbPath, line, mat, poly, ribbon, smoothPath, type Mat } from './ink.ts';
import { bladePath, drawAnakBusur, drawBusur } from './keris.ts';
import { GOLD, at, band, gagang, headBust, kakiDenganTelapak, lenganDenganTangan, male, mid, perisaiDi, skirt, weapon, type C2, type CharDef } from './raga.ts';
import type { Joints, Pt } from './rig.ts';

const HITAM = mat('#2e2634', '#100d17');
const bulat = (x: number, y: number, r: number) => { const p = new Path2D(); p.arc(x, y, r, 0, TAU); return p; };
const kaki = (j: Joints) => [[j.hiB, j.knB, j.anB, j.pose.tB], [j.hiF, j.knF, j.anF, j.pose.tF]] as const;

/** Batik ceplok: empat daun lonjong per petak, berbaris di seluruh kain. */
const ceplok = (j: Joints, warna: string, petak = 13) => (c: C2) => {
  const o = j.hip;
  c.fillStyle = col(warna);
  for (let ix = -5; ix <= 5; ix++) for (let iy = -2; iy <= 9; iy++) {
    const x = o.x + ix * petak + (iy % 2 ? petak / 2 : 0), y = o.y + iy * petak * 0.86;
    for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * TAU / 4 + 0.79) * petak * 0.24, y + Math.sin(k * TAU / 4 + 0.79) * petak * 0.24, petak * 0.22, petak * 0.09, k * TAU / 4 + 0.79, 0, TAU); c.fill(); }
  }
};

/** Baju berkerah V dan leher. Lengan pendeknya digambar lewat `bajuAtas` pada tiap lengan. */
function baju(c: C2, j: Joints, skin: Mat, m: Mat, tepi: string) {
  const { C, H, mid: t } = j;
  cel(c, smoothPath([C(-7, -3), C(-23, 5), C(-22, 22), { x: t.x - 14, y: t.y }, H(-15, -6), H(15, -6), { x: t.x + 14, y: t.y }, C(24, 19), C(21, 4), C(8, -3)]), m, 2.3, -6, -3);
  cel(c, smoothPath([C(-6, -5), C(-2, 8), C(3, 19), C(9, 8), C(12, -5)], true, 0.24), skin, 1.8, -2, -2);
  line(c, [C(-8, -3), C(-3, 10), C(3, 22), C(10, 10), C(14, -3)], tepi, 2.6);
  line(c, [C(3, 23), C(4, 33), H(3, -10)], tepi, 2);
  cel(c, limbPath(C(0, 1), at(j.head, -2, 14), 7, 7), skin, 1.8);
}
function sabuk(c: C2, j: Joints, m: Mat) {
  const { H } = j;
  cel(c, smoothPath([H(-16, -15), H(0, -16), H(16, -15), H(16, -3), H(0, -2), H(-16, -3)]), m, 2.2, 0, -4);
}
function cincin(c: C2, p: Pt, r: number, isi: Mat) {
  cel(c, bulat(p.x, p.y, r), GOLD, 2, -1.5, -1.5); cel(c, bulat(p.x, p.y, r * 0.52), isi, 1.6, -1, -1);
}
/** Kain menjuntai yang ikut bergoyang. */
function juntai(c: C2, pts: Pt[], m: Mat, lebar: number, tepi?: string) {
  const p = ribbon(pts, (u) => lebar * (1 - u * 0.3));
  cel(c, p, m, 2.2, -3, -3);
  if (tepi && !isOverride()) line(c, pts.slice(1), tepi, 1.6);
}
const potret = (skin: Mat, kain: Mat, head: CharDef['portrait']): CharDef['portrait'] => (c, o, t, look) => { headBust(c, skin, kain); head(c, o, t, look); };

/* Pendekar Selendang Abang: songket emas di atas celana hitam bergaris emas, keris panjang berluk. */
const kulitSelendang = mat('#d99e6c', '#955a40'), merah = mat('#d6382e', '#7a121a');
const kerisPanjang = bladePath(9, 98, 7.8), bajuSelendang = mat('#352a40', '#15101e');
export const pendekarSelendang: CharDef = {
  body: male, scale: 1,
  chains: [
    { n: 7, seg: 13, grav: 800, drag: 0.93, at: (j) => j.C(-17, 3), rest: { x: -0.55, y: 0.84 } },
    { n: 6, seg: 13, grav: 1500, drag: 0.9, at: (j) => j.H(9, -7), rest: { x: 0.12, y: 1 } },
  ],
  draw(c, j, ch, _t, _look, head) {
    const skin = kulitSelendang, { C, H } = j;
    juntai(c, ch[0]!, merah, 9, '#f0b84a');
    lenganDenganTangan(c, j.shB, j.elB, j.haB, male.rArm, skin, 6, { bajuAtas: bajuSelendang });
    band(c, j.shB, j.elB, 0.55, 9, 2.6, GOLD); band(c, j.elB, j.haB, 0.8, 6, 2.4, GOLD);
    for (const [hip, knee, ankle, toe] of kaki(j)) {
      kakiDenganTelapak(c, hip, knee, ankle, toe, j.body, skin, { celana: HITAM, betis: skin, kasut: HITAM });
      cel(c, limbPath(knee, mid(knee, ankle, 0.16), 10.5, 9.4), HITAM, 2);
      band(c, knee, ankle, 0.14, 9.6, 2, GOLD);
    }
    skirt(c, j, mat('#b9842c', '#6d430f'), 0.66, 3, ceplok(j, '#ffdd85', 12));
    baju(c, j, skin, bajuSelendang, GOLD.lit);
    line(c, [C(-7, 0), C(3, 12), C(12, 1)], GOLD.lit, 2.4);
    cincin(c, C(3, 14), 4, merah);
    cel(c, ribbon([C(-17, 2), C(-8, 16), C(2, 34), H(12, -16)], () => 6.4), merah, 2, -2, -3);
    sabuk(c, j, HITAM); cincin(c, H(6, -9), 7, HITAM);
    juntai(c, ch[1]!, merah, 9, '#f0b84a');
    head((g, o) => headKonde(g, o, 0));
    weapon(c, j, () => {
      cel(c, new Path2D('M-18 7 Q-26 0 -19 -5 L8 -4 L9 4 L-12 3Z'), mat('#8a5a34', '#452a1c'));
      cel(c, kerisPanjang, mat('#ffe9a0', '#a87a24'), 2.4, 0, -4);
      cel(c, new Path2D('M6 -14 L14 -17 Q9 -2 14 11 L6 9Z'), GOLD, 1.8);
    });
    lenganDenganTangan(c, j.shF, j.elF, j.haF, male.rArm, skin, 6.3, { pegang: gagang(j), bajuAtas: bajuSelendang });
    band(c, j.shF, j.elF, 0.57, 9.6, 2.6, GOLD); band(c, j.elF, j.haF, 0.8, 6, 2.4, GOLD);
  },
  portrait: potret(kulitSelendang, bajuSelendang, (c, o) => headKonde(c, o, 0)),
};

/* Jemparing: celana batik longgar warna bata, kain marun di depan, busur besar, kaki telanjang. */
const kulitJemparing = mat('#c98a5c', '#854a34'), bata = mat('#b85a2e', '#6a2814'), marun = mat('#6e2548', '#340d24'), bajuJemparing = mat('#5a3a2a', '#2a1810');
export const jemparing: CharDef = {
  body: male, scale: 0.98,
  chains: [{ n: 6, seg: 10, grav: 600, drag: 0.94, at: (j) => at(j.head, -17, -6), rest: { x: -0.8, y: 0.6 } }],
  draw(c, j, ch, _t, _look, head) {
    const skin = kulitJemparing, { C, H } = j;
    // Seberapa jauh busur sudah diangkat, dan apakah tali sudah dilepas. Tangan penarik selalu jatuh tepat di tali.
    const k = clamp((j.pose.aB[0] - 45) / 45, 0, 1), lepas = clamp(-j.pose.aF[1] / 20, 0, 1), tarik = lepas ? 0 : k * 1.04;
    // Di luar membidik kedua lengan menggantung santai, hanya berayun sedikit mengikuti langkah.
    const ayun = clamp(j.pose.aF[0] + 18, -45, 45) * 0.22;
    const sikuBusur = mid(C(29 - ayun * 0.4, 38), C(44, 9), k), tanganBusur = mid(C(46 - ayun, 58), C(70, 5), k);
    const sikuTarik = mid(C(-27 + ayun * 0.4, 41), mid(C(-37, 7), C(-52, 10), lepas), k), tanganTarik = mid(C(-23 + ayun, 73), mid(C(8, 5), C(-24, 2), lepas), k);
    const putar = Math.PI / 2 - j.pose.wpn * Math.PI / 180;
    const diBusur = (fn: () => void) => { c.save(); c.translate(tanganBusur.x, tanganBusur.y); c.rotate(putar); c.scale(1.2, 1.2); fn(); c.restore(); };
    juntai(c, ch[0]!, bata, 5.5, '#f0b45a');
    for (const [hip, knee, ankle, toe] of kaki(j)) {
      kakiDenganTelapak(c, hip, knee, ankle, toe, j.body, skin);
      const pipa = new Path2D(limbPath(hip, knee, 16, 12.5, 1.5));
      pipa.addPath(limbPath(knee, mid(knee, ankle, 0.84), 12.5, 7.6, 1));
      cel(c, pipa, bata, 2.4, -4, -4);
      if (!isOverride()) { c.save(); c.clip(pipa); ceplok(j, '#e99a55', 12)(c); c.restore(); }
      band(c, knee, ankle, 0.84, 8, 2.6, HITAM);
    }
    cel(c, smoothPath([H(-17, -10), H(0, -12), H(17, -10), H(14, 11), H(0, 17), H(-14, 11)]), bata, 2.2, -4, -4);
    baju(c, j, skin, bajuJemparing, '#d99a4a');
    sabuk(c, j, HITAM);
    // kain depan jatuh lurus, tidak ikut melengkung
    const atas = H(2, -4), kainDepan = poly([[atas.x - 9, atas.y], [atas.x + 9, atas.y], [atas.x + 11, atas.y + 42], [atas.x + 1, atas.y + 48], [atas.x - 9, atas.y + 42]]);
    cel(c, kainDepan, marun, 2.2, -3, -3);
    if (!isOverride()) line(c, [at(atas, 1, 5), at(atas, 2, 40)], '#d99a4a', 2);
    head(headIkat);
    diBusur(() => drawBusur(c, tarik));
    lenganDenganTangan(c, j.shB, sikuBusur, tanganBusur, male.rArm, skin, 6.3, { pegang: putar, bajuAtas: bajuJemparing });
    band(c, sikuBusur, tanganBusur, 0.68, 6.2, 4, HITAM);
    diBusur(() => drawAnakBusur(c, tarik));
    lenganDenganTangan(c, j.shF, sikuTarik, tanganTarik, male.rArm, skin, 6.3, { pegang: k > 0.5 && !lepas ? Math.PI / 2 : undefined, bajuAtas: bajuJemparing });
  },
  portrait: potret(kulitJemparing, bajuJemparing, (c, o) => headIkat(c, o)),
};

/* Tamtama Tameng: kain coklat keemasan sampai betis, sabuk marun bercincin, sandal bertali, tombak dan tameng kayu. */
const kulitTamtama = mat('#e0a372', '#9e6146'), bajuTamtama = mat('#8c2b3c', '#461018'), celanaTamtama = mat('#33283a', '#150f1a');
const tamengKayu = (c: C2) => {
  cel(c, bulat(0, 0, 33), mat('#b8743a', '#6a3a18'), 2.8, -7, -7);
  if (isOverride()) return;
  c.strokeStyle = '#f6efdc'; c.lineWidth = 3; c.stroke(bulat(0, 0, 25));
  c.strokeStyle = INK; c.globalAlpha *= 0.3; c.lineWidth = 1.6;
  for (const x of [-9, 9]) { c.beginPath(); c.moveTo(x, -31); c.lineTo(x, 31); c.stroke(); }
  c.globalAlpha /= 0.3;
};
function tombakPanjang(c: C2) {
  cel(c, limbPath({ x: -92, y: 0 }, { x: 92, y: 0 }, 2.8, 2.8), mat('#3a3038', '#171219'), 1.8, 0, -2);
  cel(c, new Path2D('M88,-5 C100,-9 104,-2 114,-6 C126,-9 134,-3 146,0 C134,4 122,10 112,6 C104,3 98,9 88,5Z'), mat('#e2e6ee', '#6e7892'), 2.2, 0, -4);
  cel(c, poly([[82, -4.5], [90, -4.5], [90, 4.5], [82, 4.5]]), GOLD, 1.6, 0, -2);
}
export const tamtama: CharDef = {
  body: male, scale: 0.99,
  chains: [{ n: 5, seg: 11, grav: 1600, drag: 0.89, at: (j) => j.H(8, -6), rest: { x: 0.08, y: 1 } }],
  draw(c, j, ch, _t, _look, head) {
    const skin = kulitTamtama, sabukMarun = mat('#5a3a1e', '#2a1a0a'), { C, H } = j;
    lenganDenganTangan(c, j.shB, j.elB, j.haB, male.rArm, skin, 6, { pegang: Math.PI / 2, bajuAtas: bajuTamtama });
    perisaiDi(c, j, () => tamengKayu(c));
    for (const [hip, knee, ankle, toe] of kaki(j)) {
      kakiDenganTelapak(c, hip, knee, ankle, toe, j.body, skin, { celana: celanaTamtama, betis: skin });
      cel(c, limbPath(knee, mid(knee, ankle, 0.4), 11, 9.4), celanaTamtama, 2.2);
      for (const t of [0.56, 0.72, 0.88]) {
        const a = mid(knee, ankle, t), b = mid(knee, ankle, t + 0.13);
        line(c, [at(a, -6, 0), at(b, 6, 0)], INK, 2.2); line(c, [at(a, 6, 0), at(b, -6, 0)], INK, 2.2);
      }
      line(c, [at(ankle, -8, 8), at(ankle, 18, 8)], '#3a2418', 3.6);
    }
    skirt(c, j, mat('#96722a', '#553c0e'), 0.98, 2, ceplok(j, '#c9a24c', 10));
    juntai(c, ch[0]!, mat('#a8802f', '#5e420f'), 8, '#e8c46a');
    baju(c, j, skin, bajuTamtama, '#e8c46a');
    line(c, [C(-7, 0), C(3, 12), C(12, 1)], '#2a1e22', 2);
    cincin(c, C(3, 13), 3.2, HITAM);
    sabuk(c, j, sabukMarun); cincin(c, H(5, -9), 7.5, sabukMarun);
    head((g, o) => headKonde(g, o, 1));
    weapon(c, j, () => tombakPanjang(c));
    lenganDenganTangan(c, j.shF, j.elF, j.haF, male.rArm, skin, 6.3, { pegang: gagang(j), bajuAtas: bajuTamtama });
  },
  portrait: potret(kulitTamtama, bajuTamtama, (c, o) => headKonde(c, o, 1)),
};

/* Jagabaya: rambut beruban, kain batik coklat di atas celana merah, gelang emas, pedang berpalang lebar. */
const kulitJagabaya = mat('#e6b080', '#a46a4c'), bajuJagabaya = mat('#2f5a4a', '#123027');
function pedangJagabaya(c: C2) {
  cel(c, limbPath({ x: 4, y: 0 }, { x: -22, y: 0 }, 4, 3.6), mat('#77737e', '#383441'), 1.8, 0, -2);
  cel(c, bulat(-24, 0, 4.6), mat('#aeb2bc', '#565c6c'), 1.6, -1, -1);
  cel(c, poly([[10, -6.5], [94, -5.5], [114, 0], [94, 5.5], [10, 6.5]]), mat('#cfd9ea', '#5d6d92'), 2.2, 0, -5);
  if (!isOverride()) line(c, [{ x: 14, y: 0 }, { x: 98, y: 0 }], '#f4f8ff', 1.4);
  cel(c, new Path2D('M4,-17 C10,-19 13,-17 12,-12 L12,12 C13,17 10,19 4,17 L5,9 L5,-9Z'), mat('#c3c8d4', '#5c6374'), 2, -2, -3);
}
export const jagabaya: CharDef = {
  body: male, scale: 1.01,
  chains: [{ n: 4, seg: 11, grav: 1700, drag: 0.88, at: (j) => j.H(9, -5), rest: { x: 0.1, y: 1 } }],
  draw(c, j, ch, _t, _look, head) {
    const skin = kulitJagabaya, celana = mat('#c43a3a', '#6e141c'), jarik = mat('#6d5a3a', '#382a16');
    lenganDenganTangan(c, j.shB, j.elB, j.haB, male.rArm, skin, 6, { bajuAtas: bajuJagabaya });
    band(c, j.shB, j.elB, 0.55, 9, 3, GOLD); band(c, j.elB, j.haB, 0.8, 6, 2.4, GOLD);
    for (const [hip, knee, ankle, toe] of kaki(j)) {
      kakiDenganTelapak(c, hip, knee, ankle, toe, j.body, skin, { celana, betis: skin });
      cel(c, limbPath(knee, mid(knee, ankle, 0.38), 11, 9.6), celana, 2.2);
    }
    skirt(c, j, jarik, 1.02, 3, ceplok(j, '#c7ab6e', 14));
    juntai(c, ch[0]!, jarik, 9, '#c7ab6e');
    baju(c, j, skin, bajuJagabaya, GOLD.lit);
    sabuk(c, j, mat('#4a3a24', '#211808'));
    head((g, o) => headKonde(g, o, 2));
    weapon(c, j, () => pedangJagabaya(c));
    lenganDenganTangan(c, j.shF, j.elF, j.haF, male.rArm, skin, 6.3, { pegang: gagang(j), bajuAtas: bajuJagabaya });
    band(c, j.shF, j.elF, 0.57, 9.6, 3, GOLD); band(c, j.elF, j.haF, 0.8, 6, 2.4, GOLD);
  },
  portrait: potret(kulitJagabaya, bajuJagabaya, (c, o) => headKonde(c, o, 2)),
};
