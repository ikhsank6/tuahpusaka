/** Perlengkapan Sunda Kelapa 1527: kapal layar Portugis, meriam pantai, tong mesiu, dan dermaga. */
import { TAU, mix, range, type Rng } from '../core/math.ts';
import { flame, glow, FIRE } from './fx.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const P = (d: string) => new Path2D(d);

/** Nau bertiang tiga: buritan dan haluan bertingkat, layar persegi menggembung berjalur merah. `y` garis airnya. */
export function kapalNau(c: C2, x: number, y: number, k: number, arah: number, haze: string, jauh: number) {
  const w = (hex: string) => mix(hex, haze, jauh);
  c.save(); c.translate(x, y); c.scale(arah * k, k); c.lineJoin = 'round'; c.lineCap = 'round';
  const tali = w('#2a1a1c');
  c.strokeStyle = tali; c.lineWidth = 2; // tali-temali lebih dulu supaya berada di belakang layar
  c.stroke(P('M-132,-104 L-92,-240 M-92,-240 L4,-292 M4,-292 L96,-236 M96,-236 L206,-100 M-92,-240 L-30,-58 M4,-292 L60,-60 M96,-236 L140,-72'));
  for (const [mx, tinggi] of [[-92, 240], [4, 292], [96, 236]] as const) {
    c.strokeStyle = w('#3a2420'); c.lineWidth = 7; c.beginPath(); c.moveTo(mx, -40); c.lineTo(mx, -tinggi); c.stroke();
    c.fillStyle = w('#c8352f'); c.beginPath(); c.moveTo(mx, -tinggi - 2); c.quadraticCurveTo(mx - 24, -tinggi + 2, mx - 44, -tinggi + 14); c.lineTo(mx, -tinggi + 12); c.fill();
  }
  const layar = (mx: number, atas: number, lebar: number, tinggi: number) => {
    const s = P(`M${mx - lebar / 2},${atas} L${mx + lebar / 2},${atas} Q${mx + lebar * 0.74},${atas + tinggi * 0.6} ${mx + lebar * 0.54},${atas + tinggi} Q${mx + lebar * 0.06},${atas + tinggi * 0.8} ${mx - lebar * 0.42},${atas + tinggi} Q${mx - lebar * 0.3},${atas + tinggi * 0.55} ${mx - lebar / 2},${atas}Z`);
    c.fillStyle = w('#efe2c4'); c.fill(s); c.save(); c.clip(s);
    c.fillStyle = w('#b9a584'); c.fillRect(mx - lebar, atas, lebar * 0.72, tinggi + 8);
    c.fillStyle = w('#a8342c'); c.fillRect(mx - lebar, atas + tinggi * 0.4, lebar * 2, tinggi * 0.18);
    c.restore(); c.strokeStyle = w('#3c2026'); c.lineWidth = 3; c.stroke(s);
    c.lineWidth = 6; c.beginPath(); c.moveTo(mx - lebar * 0.58, atas); c.lineTo(mx + lebar * 0.58, atas); c.stroke();
  };
  layar(4, -276, 104, 76); layar(4, -188, 134, 102); layar(96, -222, 78, 60); layar(96, -150, 98, 76);
  // layar segitiga di tiang buritan
  const latin = P('M-152,-196 L-44,-226 Q-60,-150 -96,-104Z'); c.fillStyle = w('#d8c8a6'); c.fill(latin); c.strokeStyle = w('#3c2026'); c.lineWidth = 3; c.stroke(latin); c.lineWidth = 5; c.stroke(P('M-158,-194 L-38,-228'));
  c.strokeStyle = w('#3a2420'); c.lineWidth = 6; c.beginPath(); c.moveTo(140, -72); c.lineTo(214, -106); c.stroke(); // cocor
  const lambung = P('M-168,-128 L-112,-122 L-106,-78 L-70,-58 L84,-58 L104,-90 L152,-94 L160,-68 C150,-30 126,0 92,10 L-108,10 C-144,-8 -166,-62 -168,-128Z');
  c.fillStyle = w('#6a3e2a'); c.fill(lambung); c.save(); c.clip(lambung); c.fillStyle = w('#47261e'); c.fillRect(-180, -30, 360, 44); c.restore(); c.strokeStyle = w('#24121a'); c.lineWidth = 4; c.stroke(lambung);
  c.strokeStyle = w('#c8923c'); c.lineWidth = 3; c.stroke(P('M-164,-108 L-110,-104 M-154,-58 C-96,-36 60,-30 156,-72 M106,-82 L156,-84'));
  c.fillStyle = w('#1c0c10'); for (let i = -4; i <= 4; i++) c.fillRect(i * 21 - 5, -30, 10, 9); // lubang meriam
  c.restore();
}

/**
 * Meriam pantai di atas gerobak kayu, menghadap `arah`. `n` hantaman yang sudah masuk; `sumbu` menyala;
 * `redup` berarti masih didinginkan. Larasnya perunggu seperti cetbang yang dipakai armada Nusantara.
 */
export function meriam(c: C2, t: number, n: number, butuh: number, sumbu: boolean, redup: boolean, guncang: number, arah: number) {
  const kayu = mat('#9a6436', '#4a2a18'), logam = redup ? mat('#6c6a70', '#34323a') : mat('#d49a4a', '#6c4220');
  if (!redup && !sumbu) glow(c, 0, -48, 104, 'rgba(255,207,90,.3)', 0.7 + Math.sin(t * 3) * 0.3);
  c.save(); c.scale(arah, 1); c.translate(-Math.max(0, guncang) * 90, 0); c.rotate(Math.sin(guncang * 46) * guncang * 0.18);
  cel(c, P('M-62,-6 L-48,-40 L36,-40 L52,-6Z'), kayu, 2.6, -5, -6);
  cel(c, P('M-58,-68 C-70,-66 -70,-42 -58,-40 L60,-46 L64,-41 L78,-42 L78,-76 L64,-77 L60,-72Z'), logam, 2.8, -4, -9);
  c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(P('M-34,-70 L-34,-41 M-6,-71 L-6,-43 M40,-72 L40,-45'));
  cel(c, P('M-74,-61 C-82,-61 -82,-47 -74,-47 L-64,-49 L-64,-59Z'), logam, 2.2, -2, -3);
  c.fillStyle = '#140a0e'; c.beginPath(); c.ellipse(78, -59, 4, 11, 0, 0, TAU); c.fill();
  for (const x of [-34, 30]) {
    const roda = new Path2D(); roda.arc(x, -12, 19, 0, TAU); cel(c, roda, kayu, 2.6, -4, -4);
    c.strokeStyle = '#3a2014'; c.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 4; c.beginPath(); c.moveTo(x - Math.cos(a) * 17, -12 - Math.sin(a) * 17); c.lineTo(x + Math.cos(a) * 17, -12 + Math.sin(a) * 17); c.stroke(); }
    c.fillStyle = '#c8a45a'; c.beginPath(); c.arc(x, -12, 4.5, 0, TAU); c.fill();
  }
  // sumbu di pangkal laras
  c.strokeStyle = '#e8d4ac'; c.lineWidth = 3; c.stroke(P('M-48,-69 q-6,-16 6,-22'));
  if (sumbu) { c.save(); c.translate(-42, -92); flame(c, 30, t * 2, 3.1, FIRE); c.restore(); glow(c, -42, -92, 60, 'rgba(255,190,80,.7)'); }
  c.restore();
  if (redup || sumbu) return;
  for (let i = 0; i < butuh; i++) { const x = (i - (butuh - 1) / 2) * 24, y = -124 + Math.sin(t * 3) * 3; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x + 8, y); c.lineTo(x, y + 10); c.lineTo(x - 8, y); c.closePath(); c.fillStyle = i < n ? '#ffcf5a' : 'rgba(26,16,22,.82)'; c.strokeStyle = i < n ? INK : '#ffcf5a'; c.lineWidth = 2.6; c.fill(); c.stroke(); }
}

/** Tong dan peti muatan yang belum sempat diangkut dari dermaga. `y` 0 di tanah. */
export function muatan(c: C2, r: Rng) {
  const kayu = mat('#a06c3a', '#4e2e1a');
  const tong = (x: number, h: number) => { cel(c, P(`M${x - 24},6 Q${x - 36},${-h / 2} ${x - 22},${-h} L${x + 22},${-h} Q${x + 36},${-h / 2} ${x + 24},6Z`), kayu, 2.4, -6, -4); c.strokeStyle = '#2c2026'; c.lineWidth = 4; c.stroke(P(`M${x - 29},${-h * 0.76} q29,7 58,0 M${x - 30},${-h * 0.2} q30,7 60,0`)); };
  tong(range(r, -54, -40), range(r, 66, 84)); tong(range(r, 6, 20), range(r, 54, 68));
  const s = range(r, 40, 54), px = range(r, 46, 60);
  cel(c, P(`M${px},6 L${px},${-s} L${px + s},${-s} L${px + s},6Z`), mat('#b88a50', '#62421f'), 2.4, -5, -5); c.strokeStyle = '#3a2414'; c.lineWidth = 3; c.stroke(P(`M${px + 3},${-s + 3} L${px + s - 3},3 M${px + s - 3},${-s + 3} L${px + 3},3`));
}

/** Dermaga kayu di atas air: tiang pancang, lantai papan, dan tali tambat. */
export function dermaga(c: C2, r: Rng, x: number, y: number, w: number, gelap: string, terang: string) {
  c.lineCap = 'round';
  for (let px = x; px <= x + w; px += 58) { const lebih = range(r, 8, 30); c.strokeStyle = gelap; c.lineWidth = 11; c.beginPath(); c.moveTo(px, y + 52); c.lineTo(px + range(r, -3, 3), y - lebih); c.stroke(); c.fillStyle = terang; c.fillRect(px - 6, y - lebih - 4, 12, 6); }
  c.fillStyle = gelap; c.fillRect(x - 8, y, w + 16, 14); c.fillStyle = terang; c.fillRect(x - 8, y, w + 16, 4);
  c.strokeStyle = terang; c.lineWidth = 2; for (let px = x; px < x + w; px += 116) { c.beginPath(); c.moveTo(px, y - 8); c.quadraticCurveTo(px + 29, y + 14, px + 58, y - 8); c.stroke(); }
}

/** Panji Demak di tiang bambu: hijau bertepi prada. */
export function panjiDemak(c: C2, t: number) {
  cel(c, P('M-4,8 L-3,-318 L3,-318 L4,8Z'), mat('#b8a060', '#5e4a2a'), 1.8, -2, 0);
  const a = (k: number) => Math.sin(t * 3 + k) * 8;
  cel(c, P(`M3,-312 C30,${-318 + a(0)} 60,${-296 + a(1)} 92,${-300 + a(2)} L${66},${-268 + a(2)} L${90},${-236 + a(2)} C60,${-232 + a(1)} 30,${-254 + a(0)} 3,-246Z`), mat('#2f7a52', '#123c2a'), 2.2, -4, -4);
  c.strokeStyle = '#ffcf5a'; c.lineWidth = 3; c.stroke(P(`M8,-305 C32,${-310 + a(0)} 58,${-292 + a(1)} 78,${-293 + a(2)}`));
  c.fillStyle = '#ffcf5a'; c.beginPath(); c.moveTo(0, -336); c.lineTo(5, -320); c.lineTo(-5, -320); c.fill();
}
