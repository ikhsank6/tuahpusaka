import type { Pt } from './rig.ts';

type C2 = CanvasRenderingContext2D;
export interface Mat { lit: string; shade: string }
export const mat = (lit: string, shade: string): Mat => ({ lit, shade });

/** Bila diisi, semua bagian digambar satu warna (kilat kena pukul, bayangan gerak). */
let override: string | null = null;
export const setOverride = (c: string | null) => { override = c; };
export const col = (c: string) => override ?? c;
export const isOverride = () => override !== null;

export const INK = '#1c0f22';
/** Setengah garis tertutup isi, jadi garis yang tampak = lw * LINE / 2. */
const LINE = 1.25;

/** Bentuk sel: warna gelap, garis tinta, lalu bidang terang yang digeser ke arah cahaya. */
export function cel(ctx: C2, path: Path2D, m: Mat, lw = 2.2, dx = -4, dy = -3) {
  if (lw) { ctx.strokeStyle = col(INK); ctx.lineWidth = lw * LINE; ctx.lineJoin = 'round'; ctx.stroke(path); }
  ctx.fillStyle = col(m.shade); ctx.fill(path);
  if (isOverride()) return;
  ctx.save(); ctx.clip(path); ctx.translate(dx, dy); ctx.fillStyle = m.lit; ctx.fill(path); ctx.restore();
}

export function smoothPath(pts: readonly Pt[], closed = true, tension = 0.5): Path2D {
  const p = new Path2D(), n = pts.length;
  const at = (i: number) => (closed ? pts[(i + n) % n]! : pts[Math.max(0, Math.min(n - 1, i))]!);
  p.moveTo(pts[0]!.x, pts[0]!.y);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2), k = tension / 3 * 2;
    p.bezierCurveTo(b.x + (c.x - a.x) * k / 2, b.y + (c.y - a.y) * k / 2, c.x - (d.x - b.x) * k / 2, c.y - (d.y - b.y) * k / 2, c.x, c.y);
  }
  if (closed) p.closePath();
  return p;
}

export function poly(pts: readonly (readonly [number, number])[], closed = true): Path2D {
  const p = new Path2D();
  pts.forEach(([x, y], i) => (i ? p.lineTo(x, y) : p.moveTo(x, y)));
  if (closed) p.closePath();
  return p;
}

export function limbPath(a: Pt, b: Pt, r0: number, r1: number, bulge = 0): Path2D {
  const th = Math.atan2(b.y - a.y, b.x - a.x), nx = -Math.sin(th), ny = Math.cos(th);
  const mx = a.x + (b.x - a.x) * 0.38, my = a.y + (b.y - a.y) * 0.38, mr = (r0 + r1) / 2 + bulge;
  const p = new Path2D();
  p.moveTo(a.x + nx * r0, a.y + ny * r0);
  p.quadraticCurveTo(mx + nx * mr * 1.15, my + ny * mr * 1.15, b.x + nx * r1, b.y + ny * r1);
  p.arc(b.x, b.y, r1, th + Math.PI / 2, th - Math.PI / 2, true);
  p.quadraticCurveTo(mx - nx * mr * 1.15, my - ny * mr * 1.15, a.x - nx * r0, a.y - ny * r0);
  p.arc(a.x, a.y, r0, th - Math.PI / 2, th + Math.PI / 2, true);
  p.closePath();
  return p;
}

/** Dua ruas (lengan/kaki) dengan garis luar menyatu. */
export function limb2(ctx: C2, a: Pt, b: Pt, c: Pt, r: readonly [number, number, number], m1: Mat, m2: Mat, lw = 2.2, bulge = 1.5) {
  const p1 = limbPath(a, b, r[0], r[1], bulge), p2 = limbPath(b, c, r[1], r[2], bulge);
  ctx.strokeStyle = col(INK); ctx.lineWidth = lw * LINE; ctx.lineJoin = 'round';
  ctx.stroke(p1); ctx.stroke(p2);
  ctx.fillStyle = col(m1.shade); ctx.fill(p1);
  ctx.fillStyle = col(m2.shade); ctx.fill(p2);
  if (isOverride()) return;
  const o = (q: Pt, k: number): Pt => ({ x: q.x - k * 0.34, y: q.y - k * 0.22 });
  ctx.fillStyle = m1.lit; ctx.fill(limbPath(o(a, r[0]), o(b, r[1]), r[0] * 0.66, r[1] * 0.62, bulge * 0.6));
  ctx.fillStyle = m2.lit; ctx.fill(limbPath(o(b, r[1]), o(c, r[2]), r[1] * 0.62, r[2] * 0.62, bulge * 0.6));
}

/** Pita meruncing sepanjang titik-titik (rambut, selendang). w(u) = setengah lebar. */
export function ribbon(pts: readonly Pt[], w: (u: number) => number): Path2D {
  const L: Pt[] = [], R: Pt[] = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(n - 1, i + 1)]!;
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l, k = w(i / (n - 1));
    L.push({ x: pts[i]!.x + nx * k, y: pts[i]!.y + ny * k });
    R.push({ x: pts[i]!.x - nx * k, y: pts[i]!.y - ny * k });
  }
  return smoothPath([...L, ...R.reverse()], true, 0.9);
}

export function line(ctx: C2, pts: readonly Pt[], c: string, w: number) {
  ctx.strokeStyle = col(c); ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.stroke(smoothPath(pts, false));
}
