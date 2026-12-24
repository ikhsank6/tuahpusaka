/**
 * Naga Jawa Keris Nagasasra, menghadap kanan dengan titik (0,0) di pangkal kepala: bermahkota jamang,
 * rahang terbuka bertaring, moncong melingkar, surai lidah api, dan badan bersisik yang meliuk.
 */
import { TAU, clamp } from '../core/math.ts';
import { glow } from './fx.ts';
import { INK, cel, mat } from './ink.ts';

type C2 = CanvasRenderingContext2D;
const P = (d: string) => new Path2D(d);

const EMAS = mat('#ffd35a', '#b8741c'), PERUT = mat('#fff0c0', '#d9a84e'), API = mat('#ff8a2e', '#b8321c'), GADING = mat('#fffaf0', '#cdbb9a');
const RUAS = 30, PANJANG = 330;

/** Lidah api yang melengkung ke belakang: pangkal di (0,0), ujung di kiri atas. */
const LIDAH = P('M9,2 C6,-12 -6,-20 -26,-22 C-18,-18 -14,-14 -14,-10 C-20,-12 -30,-10 -36,-4 C-22,-8 -14,-2 -9,3Z');

function lidah(c: C2, x: number, y: number, s: number, a: number) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); cel(c, LIDAH, API, 2.4 / Math.max(0.6, s), -2, -3); c.restore();
}

export function naga(c: C2, t: number, sisa: number) {
  const k = clamp(t * 10, 0, 1) * clamp(sisa * 6, 0, 1); if (k <= 0) return;
  c.save(); c.globalAlpha = k; c.lineCap = c.lineJoin = 'round';
  glow(c, -70, 0, 190, '#ffc23a', 0.42 * k);

  // tulang punggung: kepala tenang, liukan membesar ke ekor
  const tulang = Array.from({ length: RUAS + 1 }, (_, i) => {
    const u = i / RUAS; return { x: -i * PANJANG / RUAS, y: Math.sin(u * 8.4 - t * 15) * 34 * Math.min(1, u * 2.4), r: i < 5 ? 19 + i : 24 * (1 - ((i - 5) / (RUAS - 5)) ** 1.5) + 2.5 };
  });
  const sisi = tulang.map((p, i) => {
    const a = tulang[Math.max(0, i - 1)]!, b = tulang[Math.min(RUAS, i + 1)]!, l = Math.hypot(a.x - b.x, a.y - b.y) || 1;
    const nx = (b.y - a.y) / l, ny = (a.x - b.x) / l, atas = ny < 0 ? 1 : -1; // normal yang menunjuk ke punggung
    return { ...p, nx: nx * atas, ny: ny * atas };
  });
  const titik = (i: number, d: number) => { const p = sisi[i]!; return [p.x + p.nx * p.r * d, p.y + p.ny * p.r * d] as const; };
  const pita = (dari: number, ke: number) => {
    const s = new Path2D(); for (let i = 0; i <= RUAS; i++) s.lineTo(...titik(i, dari)); for (let i = RUAS; i >= 0; i--) s.lineTo(...titik(i, ke)); s.closePath(); return s;
  };

  // sirip punggung dan jumbai ekor di belakang badan
  for (let i = RUAS - 3; i >= 3; i -= 3) { const [x, y] = titik(i, 0.82), p = sisi[i]!; lidah(c, x, y, 0.42 + p.r / 52, Math.atan2(p.nx, -p.ny)); }
  const ekor = sisi[RUAS]!, arah = Math.atan2(sisi[RUAS - 1]!.y - ekor.y, sisi[RUAS - 1]!.x - ekor.x);
  for (const [s, a] of [[1.25, 0.75], [1.1, -0.75], [1.5, 0]] as const) lidah(c, ekor.x, ekor.y, s, arah + a + Math.sin(t * 20 + a * 4) * 0.18);

  const badan = pita(1, -1);
  cel(c, badan, EMAS, 3, -3, -6);
  c.save(); c.clip(badan);
  c.fillStyle = PERUT.lit; c.fill(pita(-0.28, -1.2));
  c.strokeStyle = PERUT.shade; c.lineWidth = 2; for (let i = 1; i < RUAS - 2; i++) { c.beginPath(); c.moveTo(...titik(i, -0.28)); c.lineTo(...titik(i + 0, -1)); c.stroke(); }
  c.strokeStyle = 'rgba(122,62,12,.85)'; c.lineWidth = 1.8; // sisik dua baris berselang
  for (let i = 1; i < RUAS - 3; i++) for (const [d, geser] of [[0.56, 0], [0.06, 0.5]] as const) {
    const p = sisi[i]!, q = sisi[i + 1]!, x = p.x + (q.x - p.x) * geser + p.nx * p.r * d, y = p.y + (q.y - p.y) * geser + p.ny * p.r * d, r = p.r * 0.3, a = Math.atan2(p.y - q.y, p.x - q.x);
    c.beginPath(); c.arc(x, y, r, a + Math.PI / 2, a + Math.PI * 1.5); c.stroke();
  }
  c.strokeStyle = 'rgba(255,247,214,.9)'; c.lineWidth = 3; c.beginPath(); for (let i = 1; i < RUAS - 4; i++) c.lineTo(...titik(i, 0.82)); c.stroke();
  c.restore();

  // ───── kepala
  c.translate(sisi[0]!.x, sisi[0]!.y); c.rotate(Math.sin(t * 9) * 0.05); c.scale(1.12, 1.12);
  for (const [x, y, s, a] of [[-6, -20, 1.5, 0.16], [-10, -4, 1.7, -0.12], [-6, 14, 1.35, -0.42], [6, 22, 0.9, -0.75]] as const) lidah(c, x, y, s, a + Math.sin(t * 17 + y) * 0.1);
  cel(c, P('M2,-28 C-10,-44 -30,-54 -56,-50 C-40,-46 -28,-38 -16,-20Z'), GADING, 2.6, -2, -4); // tanduk

  // mulut bagian dalam, lidah bercabang, rahang bawah
  c.fillStyle = '#6b1410'; c.fill(P('M6,0 L74,-10 L68,24 L30,20Z'));
  const goyang = Math.sin(t * 24) * 4;
  for (const [w, q] of [[9, INK], [5, '#ff5a44']] as const) { c.strokeStyle = q; c.lineWidth = w; c.stroke(P(`M20,10 C40,${2 + goyang} 58,${18 - goyang} 78,${10 + goyang} L94,${4 + goyang} M78,${10 + goyang} L94,${17 + goyang}`)); }
  const rahang = P('M2,0 C20,4 34,14 50,18 C60,21 68,18 72,12 C74,26 64,34 48,34 C28,35 6,30 -12,18Z');
  cel(c, rahang, EMAS, 3, -3, -6);
  for (const d of ['M60,21 L63,6 L69,18Z', 'M46,18 L49,10 L53,19Z', 'M32,12 L35,5 L39,15Z']) cel(c, P(d), GADING, 1.8, -1, -1);
  for (const [x, y, s] of [[40, 33, 0.55], [22, 32, 0.65]] as const) lidah(c, x, y, s, -0.7); // janggut

  // rahang atas dengan moncong melingkar
  const atas = P('M-14,-22 C-4,-36 14,-42 30,-38 C42,-35 50,-28 62,-27 C70,-27 74,-32 72,-38 C70,-43 62,-42 63,-36 C54,-40 56,-54 70,-54 C84,-54 92,-40 88,-24 C86,-14 80,-9 72,-9 C50,-5 26,-4 4,2 C-4,4 -12,2 -16,-4Z');
  cel(c, atas, EMAS, 3, -3, -7);
  c.strokeStyle = '#8a4a10'; c.lineWidth = 2; c.stroke(P('M6,-2 C28,-9 52,-10 74,-13 M44,-24 q9,5 17,3 M-6,-12 q10,6 22,5'));
  c.fillStyle = INK; c.beginPath(); c.ellipse(76, -27, 4, 2.6, -0.5, 0, TAU); c.fill(); // lubang hidung
  for (const d of ['M70,-9 Q72,6 63,13 Q65,1 61,-8Z', 'M51,-7 L48,3 L44,-6Z', 'M36,-5 L33,3 L30,-4Z']) cel(c, P(d), GADING, 1.8, -1, -1);

  // jamang: mahkota bertingkat di dahi
  cel(c, P('M-12,-26 L-18,-52 L-4,-40 L-3,-66 L9,-44 L18,-62 L22,-37 C10,-40 -2,-36 -12,-26Z'), mat('#ffe27a', '#a8641a'), 2.6, -3, -4);
  cel(c, P('M2,-48 L6,-41 L2,-37 L-2,-42Z'), mat('#ff6a5a', '#8e2a22'), 1.6, -1, -1);

  // mata melotot di bawah alis api
  c.fillStyle = INK; c.beginPath(); c.ellipse(27, -22, 13.5, 11.5, -0.12, 0, TAU); c.fill();
  c.fillStyle = '#fffdf2'; c.beginPath(); c.ellipse(27, -22, 10.5, 8.6, -0.12, 0, TAU); c.fill();
  c.fillStyle = '#d8382f'; c.beginPath(); c.arc(30, -21, 6, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(31, -21, 2.2, 5, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(28, -25, 2.2, 0, TAU); c.fill();
  cel(c, P('M-12,-42 C6,-44 28,-36 47,-18 C34,-22 22,-24 9,-20 C8,-30 0,-38 -12,-42Z'), API, 2.4, -2, -3); // alis menukik: tatapannya galak

  // sungut panjang yang tertinggal di belakang
  const s = Math.sin(t * 13) * 10;
  for (const [w, q] of [[6, INK], [2.8, '#ffe9a0']] as const) { c.strokeStyle = q; c.lineWidth = w; c.stroke(P(`M84,-20 C92,${-52 + s} 46,${-84 - s} 4,${-72 + s} C-18,${-66 - s} -34,${-74 + s} -46,${-84 + s} M76,-10 C92,${18 - s} 72,${44 + s} 40,${48 - s} C18,${51 + s} 2,${44 - s} -18,${56 + s}`)); }
  c.restore();
}
