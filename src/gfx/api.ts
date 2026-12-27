/** Api bergaya anime: banyak lidah yang menyatu. Tiap lapis warna digambar untuk semua lidah sekaligus, jadi tidak ada garis di antaranya. */
type C2 = CanvasRenderingContext2D;
export type WarnaApi = readonly [garis: string, luar: string, tengah: string, dalam: string, inti: string];
export const API_GENI: WarnaApi = ['#4a0a1a', '#e22a10', '#ff7a14', '#ffc933', '#fffbd6'], API_SUKMA: WarnaApi = ['#1c0a40', '#5a1fd0', '#9a4dff', '#d3a4ff', '#fbf2ff'];
export interface Lidah { x: number; y: number; h: number; /** beda gerak */ f: number; /** lebar terhadap tinggi */ l?: number; arah?: number }
/** Satu lidah: sisi luar cembung, ujung melengkung, dan jilatan kecil di sisi lainnya. */
function lidah(p: Path2D, q: Lidah, t: number, k: number) {
  const d = q.arah ?? 1, H = q.h * k * (1 + Math.sin(t * 21 + q.f * 5) * 0.07), W = q.h * (q.l ?? 0.42) * (0.3 + 0.7 * k), B = Math.min(13, W * 0.42), g = (v: number) => Math.sin(t * 17 - v * 4.4 + q.f) * 0.2 * v;
  const X = (x: number, v: number) => q.x + d * W * (x + g(v) + (k < 1 ? 0.05 : 0)), Y = (v: number) => q.y - H * v;
  p.moveTo(X(-0.86, 0), q.y); p.bezierCurveTo(X(-1.18, 0.2), Y(0.2), X(-0.82, 0.4), Y(0.4), X(-0.52, 0.54), Y(0.54)); p.bezierCurveTo(X(-0.22, 0.68), Y(0.68), X(-0.2, 0.84), Y(0.84), X(0.52, 1), Y(1));
  p.bezierCurveTo(X(0.16, 0.84), Y(0.86), X(0.18, 0.72), Y(0.72), X(0.36, 0.56), Y(0.57)); p.bezierCurveTo(X(0.5, 0.52), Y(0.5), X(0.74, 0.6), Y(0.58), X(0.96, 0.72), Y(0.72)); p.bezierCurveTo(X(0.76, 0.52), Y(0.5), X(1.2, 0.24), Y(0.24), X(0.86, 0), q.y); p.bezierCurveTo(X(0.6, 0), q.y + B, X(-0.6, 0), q.y + B, X(-0.86, 0), q.y); p.closePath();
}
export function api(c: C2, daftar: readonly Lidah[], t: number, w: WarnaApi, garis = 7) {
  if (!daftar.length) return; c.save(); c.lineJoin = 'round';
  for (const [i, k] of [1, 0.76, 0.52, 0.3].entries()) { const p = new Path2D(); for (const q of daftar) if (q.h > 3) lidah(p, q, t, k); if (!i && garis) { c.strokeStyle = w[0]; c.lineWidth = garis; c.stroke(p); } c.fillStyle = w[i + 1]!; c.fill(p); }
  c.restore();
}
