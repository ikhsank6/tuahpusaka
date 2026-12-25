import { TAU, clamp, easeOut, lerp, rng } from '../core/math.ts';
import { AJIAN, type AjianId } from '../game/data.ts';
import type { Actor } from './characters.ts';
import { rapalan } from './ajianSakti.ts';
import { FIRE, flame, glow, type Fx } from './fx.ts';
import { PUSAKA_LOOK, type PusakaId } from './keris.ts';

type C2 = CanvasRenderingContext2D;
const unit = (v: number) => clamp(v, 0, 1);
const prada = '#ffcf5a';
const kilau = new Path2D('M0,-1 Q.04,-.06 .82,0 Q.04,.06 0,1 Q-.04,.06 -.82,0 Q-.04,-.06 0,-1Z');
const kelopak = new Path2D('M0,-3 Q-14,-13 0,-26 Q14,-13 0,-3Z');

function kawung(c: C2, r: number, color: string) {
  c.save(); c.scale(r / 26, r / 26); c.fillStyle = color;
  for (let i = 0; i < 4; i++) { c.fill(kelopak); c.rotate(TAU / 4); }
  c.beginPath(); c.arc(0, 0, 3, 0, TAU); c.fill(); c.restore();
}

// Satu jalur untuk semua lapis cahaya. Cabang tetap di tempat selama petir meredup.
function arc(c: C2, path: Path2D, w: number, color: string) {
  c.save(); c.lineJoin = 'bevel'; c.lineCap = 'round';
  const a = c.globalAlpha;
  c.globalAlpha = a * 0.24; c.strokeStyle = color; c.lineWidth = w * 5; c.stroke(path);
  c.globalAlpha = a; c.lineWidth = w * 2.3; c.stroke(path);
  c.strokeStyle = '#f4ffff'; c.lineWidth = w; c.stroke(path); c.restore();
}

const sela = new Path2D('M44,-180 L-20,-58 L22,-69 L-43,32 L-6,22 L-86,186 M-28,9 L-79,-15 L-72,1 L-109,-6 M11,-52 L65,-93 L57,-72 L97,-100');

export function skyDivider(c: C2, t: number) {
  c.save(); c.translate(10 + Math.sin(t * 8) * 7, 0);
  arc(c, sela, 5, '#518bff');
  glow(c, -30, 16, 82, '#8edfff', 0.7); c.restore();
}

const tarikan = new Path2D('M0,0 L-18,-39 L-6,-36 L-29,-90 L-20,-82 L-36,-130 M-13,-51 L-36,-61 L-42,-82');

/** Waktu dan posisi mengikuti pose pemain, termasuk saat hitstop atau ajian dibatalkan. */
export function charge(c: C2, hero: Actor, id: AjianId, keris: PusakaId, t: number) {
  const u = unit(t / AJIAN[id].at), color = AJIAN[id].color;
  const hand = hero.joints.haB;
  let x = hand.x * hero.scale, y = hand.y * hero.scale;
  const diri = id === 3 || id === 6 || id === 9 || id === 11 || id === 13 || id === 14 || id === 15, langit = id === 4 || id === 8;
  if (diri) { x = 0; y = id === 11 ? -250 : -108; }
  if (langit) {
    const len = keris === 'plered' || keris === 'palapa' || keris === 'trisula' ? 191 : keris === 'kujang' ? 122 : keris === 'gada' ? 106 : keris === 'cakra' ? 72 : keris === 'pecut' || keris === 'mahkota' ? 46 : PUSAKA_LOOK[keris].len + 9;
    const { b } = hero.weaponTip(0, 0, 1, len, keris === 'kujang' ? 32 : 0);
    x = b.x; y = b.y;
  }
  c.save(); c.translate(x, y);
  c.globalAlpha = unit(u * 5);
  glow(c, 0, 0, 32 + u * 78, color, 0.65);
  if (id === 1) {
    c.save(); c.rotate(0.35 - u * 0.65); flame(c, 26 + 48 * u, t, 1, FIRE); c.restore();
  } else if (id === 3) {
    for (let i = 0; i < 4; i++) {
      c.save(); c.rotate(i * TAU / 4 + u * 0.6); c.translate(0, -30 - 88 * easeOut(u));
      kawung(c, 12 + 9 * u, '#ffedaa'); c.restore();
    }
  } else if (id > 4) {
    c.save(); rapalan(c, id, u, t); c.restore();
  } else {
    for (const d of [-1, 1]) {
      c.save(); c.scale(d, 1);
      if (id === 2) { c.rotate(u * 3.4); c.scale(0.46, 0.46); }
      else { c.scale(1 + 1.7 * u, 0.55 + 1.6 * u); c.rotate(0.18 + Math.sin(t * 14) * 0.18); }
      arc(c, tarikan, 2, color); c.restore();
    }
  }
  // Bara dan serpih prada tersedot ke titik pelepasan.
  for (let i = 0; i < 12; i++) {
    const k = (u * 1.3 + i * 0.37) % 1;
    c.save(); c.rotate(i * 2.4 + u * 0.75); c.translate(0, -12 - (1 - k) ** 2 * (langit ? 185 : 98));
    c.scale(4, 6 + k * 16); c.globalAlpha *= Math.sin(k * Math.PI);
    c.fillStyle = i % 3 ? color : '#fffde5'; c.fill(kilau); c.restore();
  }
  if (!diri && id !== 8) {
    c.scale(12 + u * 37, 12 + u * 37); c.fillStyle = '#fffde5'; c.fill(kilau);
  }
  c.restore();
}

const merah = new Path2D('M-170,0 C-150,-4 -136,-14 -130,-30 C-138,-40 -150,-46 -166,-48 C-144,-58 -122,-54 -108,-42 C-106,-64 -118,-84 -140,-98 C-112,-100 -88,-88 -76,-70 C-72,-98 -82,-124 -106,-146 C-74,-142 -52,-126 -42,-106 C-36,-128 -42,-152 -56,-172 C-8,-174 58,-150 64,-84 C56,-98 48,-106 40,-108 C46,-98 46,-88 40,-78 C36,-94 26,-104 14,-102 C-2,-98 -6,-78 4,-62 C14,-48 30,-42 46,-44 C40,-34 44,-14 62,0Z');
const jingga = new Path2D('M-142,-4 C-128,-10 -120,-20 -120,-34 C-126,-40 -132,-44 -142,-47 C-126,-50 -112,-44 -100,-30 C-96,-54 -104,-74 -122,-88 C-100,-88 -80,-76 -68,-54 C-62,-82 -70,-112 -88,-130 C-68,-126 -46,-110 -36,-84 C-26,-112 -28,-138 -40,-162 C2,-162 46,-142 53,-105 C46,-114 32,-116 16,-112 C-10,-106 -18,-80 -6,-58 C4,-42 22,-34 38,-34 C36,-22 38,-12 44,-4Z');
const kuning = new Path2D('M-108,-8 C-84,-12 -70,-22 -62,-38 C-54,-60 -56,-84 -64,-102 C-48,-92 -36,-76 -28,-58 C-24,-86 -20,-116 -24,-142 C4,-144 32,-134 42,-118 C26,-126 6,-126 -6,-114 C-18,-98 -19,-72 -12,-52 C-4,-34 12,-24 32,-22 C30,-14 32,-10 36,-8Z M-84,-11 C-64,-13 -52,-22 -47,-36 C-42,-50 -24,-48 -22,-36 C-20,-26 -32,-22 -36,-30 C-32,-28 -27,-30 -28,-35 C-30,-42 -38,-42 -40,-33 C-44,-18 -60,-9 -84,-11Z');

/** Segara Geni. Puncak ombak mengikuti proyektil, ekornya menyatu dengan api di tanah. */
export function segara(c: C2, dir: number, t: number, left: number) {
  const k = easeOut(unit(t * 10)) * unit(left * 8), roll = Math.sin(t * 21);
  c.scale(dir, 1); c.lineJoin = 'round';
  glow(c, -36, -58, 195, '#ff6a13', k * 0.68);
  for (let i = 0; i < 15; i++) {
    const u = (t * 2.6 + i * 0.37) % 1;
    c.save(); c.translate(-38 - u * (135 + i * 7), -k * (60 + i * 7 + 72 * Math.sin(u * Math.PI)));
    c.rotate(-2.1 + u); c.scale(5 * k, (12 + i) * k); c.fillStyle = i % 3 ? '#ffae21' : '#fff8ae';
    c.globalAlpha = Math.sin(u * Math.PI); c.fill(kilau); c.restore();
  }
  c.scale(0.86, k * (0.94 + 0.06 * roll));
  c.transform(1, 0, 0.05 * Math.cos(t * 21), 1, 0, 0);
  c.strokeStyle = '#681829'; c.lineWidth = 5; c.stroke(merah);
  c.fillStyle = '#ed3812'; c.fill(merah);
  c.fillStyle = '#ff9119'; c.fill(jingga);
  c.translate(roll * 2, 0); c.globalAlpha = unit(left * 10);
  c.fillStyle = '#fff6a1'; c.fill(kuning, 'evenodd');
}

const palm = new Path2D('M-38,64 Q-57,48 -60,17 L-77,-15 Q-79,-29 -66,-26 L-56,-19 L-41,5 L-46,-65 Q-43,-80 -30,-75 L-25,-67 L-18,-19 L-16,-89 Q-7,-104 4,-93 L7,-84 L7,-23 L14,-77 Q24,-90 33,-76 L30,-12 L41,-50 Q54,-59 59,-45 L52,9 Q48,49 32,67 Q-3,83 -38,64Z');
const garis = new Path2D('M-40,5 Q-26,21 -26,42 M-21,49 Q0,41 26,52 M-22,-8 Q9,-2 36,-10 M-42,-50 L-26,-52 M-15,-66 L6,-66 M13,-54 L31,-52 M39,-30 L54,-28');
const retak = new Path2D('M43,0 L69,-11 L66,0 L112,-19 L105,-7 L171,-23 M85,-8 L95,-30 L119,-44 M95,-30 L91,-47');

/** Hantaman melebar dari pergelangan. Ujung telapak sejajar dengan batas jangkauan pusaka. */
export function braja(fx: Fx, x: number, y: number, dir: number, reach: number) {
  const end = 300 * reach - 70 - 84;
  fx.s.zoom = 0.032; fx.s.aber = 0.38; fx.shake(13);
  fx.add(0.48, (c, u) => {
    const k = easeOut(unit(u * 4.8)), fade = unit((1 - u) * 1.8);
    c.translate(x, y); c.scale(dir, 1);
    const push = lerp(9, end, k) + u * 10;
    c.globalAlpha = unit(1 - u * 1.65);
    for (let i = -2; i <= 2; i++) {
      c.fillStyle = i % 2 ? '#ffc02e' : '#fff4bb'; c.beginPath();
      c.moveTo(8 + i * i * 6, i * 8); c.lineTo(push, i * 28 - 8); c.lineTo(push, i * 28 + 8); c.fill();
    }
    c.translate(push, -u * 18);
    c.globalAlpha = fade; glow(c, 0, 0, 184, '#ff8918', 0.56);
    c.lineJoin = 'round';
    for (let i = 0; i < 7; i++) {
      c.save(); c.rotate((i - 3) * 0.54); c.scale(0.52 + k * 0.59, i % 2 ? 1 : -1);
      c.globalAlpha *= unit(1.2 - u * 2); arc(c, retak, 3, '#ffad1b'); c.restore();
    }
    const s = 0.6 + 0.84 * k;
    c.scale(s, s); c.rotate(0.13);
    c.lineWidth = 10; c.strokeStyle = '#fff5bc'; c.stroke(palm);
    c.lineWidth = 6; c.strokeStyle = '#853815'; c.stroke(palm);
    const g = c.createLinearGradient(0, -86, 0, 69);
    g.addColorStop(0, '#ffffe7'); g.addColorStop(0.54, '#ffc331'); g.addColorStop(1, '#f67213');
    c.globalAlpha *= 0.8; c.fillStyle = g; c.fill(palm); c.strokeStyle = '#a24c13'; c.lineWidth = 2.2; c.stroke(garis);
    c.translate(5, 19); kawung(c, 25, '#953812'); kawung(c, 20, '#fffde2');
  });
  fx.ring(x + dir * end, y, prada, 175, 0.32, 1.06, 12);
  fx.burst(24, () => ({ x: x + dir * end, y: y + (Math.random() - 0.5) * 110,
    vx: dir * (230 + Math.random() * 920), vy: (Math.random() - 0.5) * 750, g: 400,
    color: Math.random() < 0.5 ? '#fff8bc' : prada, size: 8, life: 0.2 + Math.random() * 0.32 }));
}

const lembu = new Path2D('M-34,-18 C-84,-21 -110,-56 -102,-92 Q-87,-54 -29,-47 Q0,-61 29,-47 Q87,-54 102,-92 C110,-56 84,-21 34,-18 L62,-17 Q51,1 34,1 L22,30 L21,45 Q0,61 -21,45 L-22,30 L-34,1 Q-51,1 -62,-17Z');
const tanduk = new Path2D('M-99,-78 Q-81,-52 -29,-46 L-36,-29 Q-85,-39 -99,-78 M99,-78 Q81,-52 29,-46 L36,-29 Q85,-39 99,-78Z');
const wajah = new Path2D('M-32,-12 L-7,0 L-11,8 L-22,4Z M32,-12 L7,0 L11,8 L22,4Z M-17,33 Q-13,25 -5,40Z M17,33 Q13,25 5,40Z');

export function shield(fx: Fx, x: number, y: number) {
  fx.shake(5); fx.ring(x, y, prada, 195, 0.48, 1, 9);
  fx.add(0.9, (c, u) => {
    const k = easeOut(unit(u * 4)), s = 0.44 + 0.52 * k;
    c.translate(x, y - 118 - k * 46 - u * 18); c.scale(s, s); c.globalAlpha = unit((1 - u) * 2.2);
    glow(c, 0, -16, 132, '#ffad2b', 0.6);
    c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = '#ffe589'; c.stroke(lembu);
    c.lineWidth = 5; c.strokeStyle = '#63231e'; c.stroke(lembu);
    c.fillStyle = prada; c.fill(lembu);
    c.fillStyle = '#fffae1'; c.fill(tanduk);
    c.fillStyle = '#732816'; c.fill(wajah); c.translate(0, -26); kawung(c, 20, '#932b19'); kawung(c, 14, '#fff9c4');
  });
}

const busur = new Path2D('M79,-102 Q177,0 79,102 Q158,0 79,-102Z');

/** Empat busur tanduk menghilang seiring habisnya perlindungan. */
export function guard(c: C2, x: number, y: number, left: number, lama: number) {
  const k = easeOut(unit((lama - left) * 6));
  c.save(); c.translate(x, y); c.scale(0.75 + 0.25 * k, 0.75 + 0.25 * k);
  c.globalAlpha = unit(left * 4);
  const g = c.createRadialGradient(0, 0, 76, 0, 0, 131);
  g.addColorStop(0, '#ffed9500'); g.addColorStop(0.84, '#ffad1926'); g.addColorStop(1, '#fff8b7ab');
  c.beginPath(); c.arc(0, 0, 128, 0, TAU); c.fillStyle = g; c.fill();
  c.lineWidth = 2; c.strokeStyle = '#762915'; c.stroke();
  c.rotate(-TAU / 4);
  c.beginPath(); c.arc(0, 0, 134, 0, TAU * unit(left / lama)); c.strokeStyle = '#ffef99'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 4; i++) {
    c.rotate(TAU / 4); c.save();
    c.globalAlpha *= 0.23 + 0.77 * unit(4 * left / lama - i);
    c.strokeStyle = '#873717'; c.lineWidth = 2; c.stroke(busur); c.fillStyle = prada; c.fill(busur);
    c.rotate(TAU / 8); c.translate(128, 0); kawung(c, 17, '#762915'); kawung(c, 13, '#fff2ab'); c.restore();
  }
  c.restore();
}

const helai = new Path2D('M0,4 C-13,-10 -14,-34 0,-66 C14,-34 13,-10 0,4Z'), tulang = new Path2D('M0,-8 L0,-50 M0,-22 L-6,-31 M0,-22 L6,-31');
/** Praba: sinar di punggung tokoh wayang yang tinggi derajatnya. Satu helai untuk tiap tokoh yang dikalahkan. */
export function praba(c: C2, tingkat: number, t: number, kuat: number) {
  if (!tingkat) return; const s = 0.86 + tingkat * 0.07, sebar = 0.36;
  glow(c, -14, -4, 78 + tingkat * 14, prada, 0.12 + tingkat * 0.035 + kuat * 0.2);
  for (let i = 0; i < tingkat; i++) {
    const a = -0.72 + (i - (tingkat - 1) / 2) * sebar + Math.sin(t * 2.1 + i) * 0.03; c.save(); c.rotate(a); c.translate(0, -24); c.scale(s, s * (0.96 + Math.sin(t * 3.4 + i * 1.7) * 0.05));
    c.globalAlpha = 0.5 + kuat * 0.4; c.fillStyle = prada; c.fill(helai); c.strokeStyle = '#8a3a12'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(helai); c.lineWidth = 1.8; c.lineCap = 'round'; c.stroke(tulang); c.restore();
  }
}

/** Praba selengkapnya: helai yang sudah diraih menyala, sisanya tinggal garis. `tumbuh` 0 sampai 1 membentangkan helai terakhir. */
export function prabaUtuh(c: C2, tingkat: number, jumlah: number, t: number, tumbuh: number) {
  const s = 1.45; glow(c, -20, -12, 130 + tingkat * 12, prada, 0.1 + (tingkat - 1 + tumbuh) * 0.035);
  // helainya tumbuh dari tengah ke luar, bergantian kiri dan kanan
  c.lineJoin = c.lineCap = 'round'; for (let i = 0; i < jumlah; i++) {
    const letak = (jumlah - 1) / 2 + (i % 2 ? -1 : 1) * (Math.ceil(i / 2) - (jumlah % 2 ? 0 : i % 2 ? 0.5 : -0.5)), baru = i === tingkat - 1, k = i >= tingkat ? 0 : baru ? tumbuh : 1; c.save(); c.rotate(-0.32 + (letak - (jumlah - 1) / 2) * 0.33); c.translate(0, -52); c.scale(s, s);
    if (k < 1) { c.globalAlpha = 0.5; c.strokeStyle = prada; c.lineWidth = 1.3; c.stroke(helai); c.globalAlpha = 1; } if (k > 0) { c.scale(0.7 + k * 0.3, k * (1 + Math.sin(t * 3 + i * 1.7) * 0.025)); c.fillStyle = baru ? '#fff1b8' : prada; c.globalAlpha = baru ? 1 : 0.86; c.fill(helai); c.strokeStyle = '#8a3a12'; c.lineWidth = 2.6; c.stroke(helai); c.lineWidth = 1.8; c.stroke(tulang); } c.restore();
  }
}

export function block(fx: Fx, x: number, y: number, dir: number) {
  const contact = x - dir * 75;
  fx.hit(contact, y, -dir, prada, false, false); fx.shake(7);
  fx.add(0.35, (c, u) => {
    c.translate(x + dir * 50, y); c.scale(-dir, 1);
    c.globalAlpha = 1 - u; c.fillStyle = '#fffbe6';
    for (let i = 0; i < 3; i++) { c.fill(busur); c.translate(32 * easeOut(u), 0); c.globalAlpha *= 0.62; }
  });
}

/** Gelap Ngampar. Titik sambaran tetap di tanah, cabang dan pijar padam lebih dahulu. */
export function bolt(fx: Fx, x: number, y: number) {
  const r = rng(Math.floor(Math.random() * 0xffffffff));
  const spine = new Path2D(), forks = new Path2D();
  spine.moveTo(0, 0);
  const lean = (r() - 0.5) * 195;
  for (let i = 1; i <= 16; i++) {
    const dx = lean * i / 16 + (r() - 0.5) * (i < 3 ? 40 : 98), dy = -i * 48;
    spine.lineTo(dx, dy);
    if (i % 3 === 2) {
      const d = i % 2 ? -1 : 1;
      forks.moveTo(dx, dy); forks.lineTo(dx + d * 62, dy + 27);
      forks.lineTo(dx + d * 48, dy + 32); forks.lineTo(dx + d * (86 + r() * 66), dy + 91);
      forks.lineTo(dx + d * (93 + r() * 72), dy + 120);
    }
  }
  fx.shake(8); fx.s.aber = Math.max(fx.s.aber, 0.25);
  fx.add(0.36, (c, u) => {
    c.translate(x, y); c.globalAlpha = (1 - u) ** 1.6;
    glow(c, 0, -50, 180, '#467eff', 0.98);
    c.save(); c.globalAlpha *= unit(1 - u * 2); arc(c, forks, 3, '#6e9bff'); c.restore();
    arc(c, spine, 9 * (1 - u), '#507dff');
    c.scale(182 * easeOut(unit(u * 5)), 90 * (1 - u)); c.fillStyle = '#eeffff'; c.fill(kilau);
  });
  fx.add(0.82, (c, u) => {
    c.translate(x, y + 3); c.scale(1, 0.26); c.globalAlpha = 0.8 * (1 - u);
    c.beginPath(); c.arc(0, 0, 90, 0, TAU); c.fillStyle = '#120c2c'; c.fill();
    c.strokeStyle = '#82dfff'; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); arc(c, retak, 3, '#4884ff'); }
  }, false, false);
  fx.ring(x, y, '#a2dfff', 178, 0.34, 0.29, 12);
  fx.burst(15, () => ({ x, y: y - 6, vx: r() * 1060 - 530, vy: -90 - r() * 670, g: 1300,
    color: r() < 0.5 ? '#fff' : '#8fcaff', size: 5 + r() * 7, life: 0.25 + r() * 0.35 }));
}
