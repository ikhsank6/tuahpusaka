import { TAU, clamp, easeOut, lerp } from '../core/math.ts';
import type { Arc } from '../game/data.ts';
import { INK } from './ink.ts';
import { drawPalapa, drawPlered } from './keris.ts';

type C2 = CanvasRenderingContext2D;
const R = Math.random, rr = (a: number, b: number) => a + (b - a) * R();

interface Part { x: number; y: number; vx: number; vy: number; g: number; drag: number; t: number; life: number; size: number; color: string; kind: 'spark' | 'ember' | 'smoke' | 'ink' | 'leaf' | 'shard' | 'dust'; rot: number; vr: number }
interface Fxo { t: number; life: number; add: boolean; front: boolean; draw: (c: C2, u: number, t: number) => void }

export interface Shake { amp: number; zoom: number; flash: number; flashColor: string; invert: number; aber: number; punchX: number }

const pt = (a: number, r: number, sq = 0.94) => [Math.sin(a * Math.PI / 180) * r, Math.cos(a * Math.PI / 180) * r * sq] as const;

/** Bulan sabit tebasan: tebal menjelang ujung depan, runcing di kedua ujung. */
function crescent(c: C2, a0: number, a1: number, r: number, w: number, bias = 0) {
  const N = 22; c.beginPath();
  for (let i = 0; i <= N; i++) { const [x, y] = pt(lerp(a0, a1, i / N), r); i ? c.lineTo(x, y) : c.moveTo(x, y); }
  for (let i = N; i >= 0; i--) { const u = i / N, th = u ** 1.1 * (1 - u ** 9) * 1.45; const [x, y] = pt(lerp(a0, a1, u), r - w * th - bias); c.lineTo(x, y); }
  c.closePath();
}

export function flame(c: C2, h: number, t: number, seed: number, pal: readonly [string, string, string]) {
  const sway = Math.sin(t * 9 + seed * 7) * h * 0.09;
  for (let k = 0; k < 3; k++) {
    const s = [1, 0.7, 0.4][k]!, H = h * s * (0.9 + Math.sin(t * 13 + seed * 3 + k) * 0.1), w = h * 0.3 * s; c.fillStyle = pal[k]!;
    c.beginPath(); c.moveTo(-w, 0);
    c.bezierCurveTo(-w * 1.5, -H * 0.42, -w * 0.5, -H * 0.5, -w * 0.62 + sway * 0.5, -H * 0.78);
    c.bezierCurveTo(-w * 0.1, -H * 0.6, -w * 0.12, -H * 0.66, sway, -H);
    c.bezierCurveTo(w * 0.42, -H * 0.62, w * 0.5, -H * 0.58, w * 0.72 + sway * 0.4, -H * 0.66);
    c.bezierCurveTo(w * 0.75, -H * 0.4, w * 1.45, -H * 0.36, w, 0);
    c.quadraticCurveTo(0, h * 0.07 * s, -w, 0); c.fill();
  }
}
export const FIRE = ['#ff3b12', '#ff9a1f', '#fff0a8'] as const;
export const SOUL = ['#5a1fd0', '#b06bff', '#f4e2ff'] as const;

export function glow(c: C2, x: number, y: number, r: number, color: string, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}

/** Roh maung bodas: siluet harimau putih menerkam, menghadap kanan. */
export function tiger(c: C2, t: number, a = 1) {
  c.save(); c.globalAlpha *= a; c.scale(1.15, 1.15);
  const body = new Path2D('M-118,-62 C-150,-70 -166,-96 -160,-120 C-150,-104 -138,-92 -116,-86 C-84,-104 -40,-104 -4,-98 C16,-112 34,-124 58,-122 L66,-136 L76,-122 C96,-116 110,-102 118,-86 C114,-78 104,-74 94,-74 C98,-66 92,-60 82,-60 C74,-58 66,-54 60,-48 C84,-42 108,-30 128,-14 L118,-4 C96,-14 70,-22 44,-28 C58,-14 76,-4 92,4 L82,14 C54,4 28,-12 10,-34 C-20,-40 -52,-40 -76,-42 C-100,-28 -128,-14 -150,6 L-160,-4 C-146,-20 -132,-36 -120,-46 C-134,-34 -154,-26 -176,-20 L-178,-32 C-156,-40 -136,-52 -118,-62Z');
  c.shadowColor = '#4fb8ff'; c.shadowBlur = 24; c.fillStyle = '#d3e6f3'; c.fill(body); c.shadowBlur = 0;
  c.strokeStyle = '#2b2350'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(body);
  c.save(); c.clip(body); c.fillStyle = '#86b4d8'; c.fill(new Path2D('M-120,-52 C-60,-52 0,-50 40,-34 L60,20 L-170,20Z'));
  c.strokeStyle = '#2b2350'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const x = -104 + i * 17; c.beginPath(); c.moveTo(x, -104); c.quadraticCurveTo(x + 9, -86, x + 2 + (i % 2) * 5, -68); c.stroke(); }
  c.lineWidth = 4; for (const [x, y] of [[52, -118], [62, -120], [72, -118]] as const) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3, y + 12); c.stroke(); } c.restore();
  c.fillStyle = '#ffd35e'; c.beginPath(); c.ellipse(88, -98, 5, 3.4, 0.3, 0, TAU); c.fill(); c.fillStyle = '#2b2350'; c.fillRect(88, -101, 2, 6);
  c.fillStyle = '#2b2350'; c.fill(new Path2D('M112,-90 L120,-86 L112,-82Z M118,-80 C108,-76 100,-76 92,-78 C96,-64 104,-62 112,-68Z')); c.fillStyle = '#fff'; c.fill(new Path2D('M112,-78 L110,-68 L106,-77Z M100,-77 L99,-69 L95,-77Z M108,-66 L106,-73 L103,-66Z'));
  c.strokeStyle = '#ffffff'; c.lineWidth = 1.4; c.globalAlpha *= 0.8; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-150 - i * 16, -86 + i * 20 + Math.sin(t * 20 + i) * 4); c.lineTo(-240 - i * 20, -80 + i * 21); c.stroke(); }
  c.restore();
}

const RIMANG = { kaki: '#2e2738', gelap: '#17111f', badan: '#2a2333', terang: '#463b57' }, BETINA = { kaki: '#a86a42', gelap: '#6b3a26', badan: '#c08252', terang: '#e8b684' };
/** Gagak Rimang: kuda hitam bersurai panjang, tali kekang dan medali emas. `betina`: kuda cokelat tunggangan Sutawijaya. */
export function horse(c: C2, t: number, betina = false) {
  const W = betina ? BETINA : RIMANG;
  const g = t * 15, leg = (x: number, y: number, ph: number, back: boolean) => {
    const a = Math.sin(g + ph) * 0.85, b = Math.max(0, Math.cos(g + ph)) * 1.2, kx = x + Math.sin(a) * 46, ky = y + Math.cos(a) * 46, fx = kx + Math.sin(a - b * (back ? 0.7 : 1)) * 50, fy = ky + Math.cos(a - b * (back ? 0.7 : 1)) * 50;
    c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 24; c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.stroke(); c.lineWidth = 15; c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    c.strokeStyle = W.kaki; c.lineWidth = 15; c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(kx, ky); c.lineTo(fx, fy); c.stroke();
    c.fillStyle = '#8a5a1f'; c.beginPath(); c.ellipse(fx + 3, fy + 3, 9, 6, 0, 0, TAU); c.fill();
  };
  c.save(); c.translate(0, -104 + Math.sin(g * 2) * 5);
  leg(-66, 6, 2.6, true); leg(62, 6, 0.8, false);
  const flow = (k: number) => Math.sin(t * 16 + k) * 9;
  c.fillStyle = W.gelap; c.strokeStyle = INK; c.lineWidth = 3;
  const tail = new Path2D(`M-88,-26 C-130,-50 -170,${-40 + flow(0)} -226,${-10 + flow(1)} C-180,${-16 + flow(2)} -150,${6 + flow(3)} -190,${30 + flow(4)} C-140,24 -110,6 -86,-4Z`); c.stroke(tail); c.fill(tail);
  const body = new Path2D('M-92,-20 C-96,-48 -60,-54 -20,-46 C10,-42 40,-50 62,-66 C76,-92 92,-118 116,-134 L118,-150 L130,-138 C146,-132 162,-112 176,-92 C182,-82 176,-72 164,-74 C150,-78 138,-86 128,-88 C116,-62 106,-34 92,-10 C82,14 50,22 20,18 C-20,22 -56,28 -78,20 C-92,12 -92,-4 -92,-20Z');
  c.stroke(body); c.fillStyle = W.badan; c.fill(body); c.save(); c.clip(body); c.translate(-8, -9); c.fillStyle = W.terang; c.fill(body); c.restore();
  c.save(); c.clip(body); c.fillStyle = W.gelap; c.fill(new Path2D('M-100,30 C-60,6 20,12 70,-6 L100,-20 L100,40Z')); c.restore();
  const mane = new Path2D(`M122,-144 C96,-140 72,-120 58,-92 C40,${-96 + flow(1)} 10,${-104 + flow(2)} -22,${-92 + flow(3)} C10,${-90 + flow(4)} 22,-74 44,-66 C22,-62 0,${-60 + flow(5)} -18,${-50 + flow(6)} C20,-46 56,-50 76,-62 C94,-86 108,-112 126,-128Z`); c.fillStyle = W.gelap; c.stroke(mane); c.fill(mane);
  c.strokeStyle = '#ffd873'; c.lineWidth = 3.4; c.stroke(new Path2D('M128,-134 C134,-116 140,-100 142,-86 M120,-112 C134,-106 150,-104 164,-108 M92,-10 C76,-26 70,-44 66,-62 M142,-88 C120,-70 90,-60 40,-46'));
  c.fillStyle = '#ffd873'; c.beginPath(); c.arc(88, -20, 9, 0, TAU); c.fill(); c.fillStyle = '#a8691f'; c.beginPath(); c.arc(88, -20, 4, 0, TAU); c.fill();
  c.fillStyle = '#d68bff'; c.beginPath(); c.ellipse(144, -112, 5, 3.6, 0.5, 0, TAU); c.fill(); c.shadowColor = '#b04dff'; c.shadowBlur = 18; c.fill(); c.shadowBlur = 0;
  leg(-54, 8, 5.4, true); leg(74, 4, 3.8, false);
  c.restore();
}

export function banaspati(c: C2, t: number, st: string, face: number, flash: boolean) {
  c.save(); c.scale(face, 1); const rage = st === 'wind' ? 1.3 : 1;
  for (let i = 0; i < 9; i++) { c.save(); c.translate(-6 - i * 3 + Math.cos(i * 2.4) * 18, 10 + Math.sin(i * 1.9) * 14); c.rotate(-0.9 + i * 0.16 + Math.sin(t * 5 + i) * 0.1); flame(c, (66 + (i % 3) * 16) * rage, t, i * 1.7, flash ? ['#fff', '#fff', '#fff'] : FIRE); c.restore(); }
  c.lineWidth = 3; c.strokeStyle = '#4a0d16'; c.lineJoin = 'round';
  const skull = new Path2D('M-30,-6 C-32,-36 34,-40 38,-8 C40,6 34,12 32,18 L28,32 C16,40 -4,40 -14,30 L-18,18 C-26,12 -30,6 -30,-6Z');
  c.fillStyle = flash ? '#fff' : '#ffcf6b'; c.stroke(skull); c.fill(skull); if (!flash) { c.save(); c.clip(skull); c.fillStyle = '#ff8a2a'; c.fill(new Path2D('M-34,-4 C-24,16 -6,24 40,22 L40,46 L-34,46Z')); c.restore(); }
  c.fillStyle = '#4a0d16'; c.fill(new Path2D('M-8,-8 C-2,-18 12,-14 13,-4 C10,6 -4,6 -8,-8Z M20,-6 C22,-16 34,-14 34,-4 C32,4 22,4 20,-6Z M12,8 L17,2 L21,8Z M-4,18 L30,16 L27,28 C16,33 4,32 -2,28Z'));
  c.fillStyle = '#fff6cf'; c.fill(new Path2D('M0,18 L4,25 L8,18Z M12,18 L16,25 L20,17Z M23,17 L26,24 L29,16Z')); c.beginPath(); c.arc(4, -5, 3.4 * rage, 0, TAU); c.arc(27, -5, 3 * rage, 0, TAU); c.fill();
  c.restore();
}

export function crow(c: C2, t: number, ang: number) {
  c.save(); c.rotate(ang); if (Math.cos(ang) < 0) c.scale(1, -1); const f = Math.sin(t * 24) * 20; c.lineWidth = 2; c.strokeStyle = '#8f4dff'; c.fillStyle = '#150d22';
  const w = new Path2D(`M-6,-2 C-14,${-14 - f} -30,${-22 - f} -40,${-14 - f} L-28,${-8 - f * 0.6} L-30,${-2 - f * 0.4} L-12,6Z`), b = new Path2D('M-34,4 L-22,-4 C-8,-10 8,-10 18,-6 L30,0 L18,3 C6,9 -10,9 -22,4Z'); c.stroke(w); c.stroke(b); c.fill(w); c.fill(b);
  c.fillStyle = '#e2b8ff'; c.beginPath(); c.arc(17, -3, 2.4, 0, TAU); c.fill(); c.restore();
}

/** Keris bayangan yang jatuh dari langit; bilah ke bawah, ujung di (0,0). */
export function ghostKeris(c: C2, col = '#ff6a1f') {
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = col; c.lineWidth = 12; c.globalAlpha = 0.5; const p = new Path2D('M0,0 L9,-96 L15,-108 L-20,-110 L-9,-96Z'); c.stroke(p); c.restore();
  c.fillStyle = '#fff1d8'; c.fill(p); c.strokeStyle = col; c.lineWidth = 2; c.stroke(p); c.strokeStyle = col; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -8); for (let i = 1; i < 8; i++) c.lineTo(i % 2 ? 3 : -3, -8 - i * 11); c.stroke();
  c.fillStyle = '#6a2a1a'; c.fill(new Path2D('M-4,-110 L4,-110 L7,-134 L-2,-140 L-8,-130Z'));
}

export class Fx {
  parts: Part[] = []; objs: Fxo[] = []; nums: { x: number; y: number; vx: number; vy: number; t: number; s: string; big: boolean; color: string }[] = [];
  s: Shake = { amp: 0, zoom: 0, flash: 0, flashColor: '#fff', invert: 0, aber: 0, punchX: 0 };

  add(life: number, draw: Fxo['draw'], add = false, front = true) { this.objs.push({ t: 0, life, add, front, draw }); }
  part(p: Partial<Part> & { x: number; y: number }) { if (this.parts.length < 700) this.parts.push({ vx: 0, vy: 0, g: 0, drag: 0.98, t: 0, life: 0.5, size: 4, color: '#fff', kind: 'spark', rot: R() * TAU, vr: rr(-8, 8), ...p }); }
  burst(n: number, f: () => Partial<Part> & { x: number; y: number }) { for (let i = 0; i < n; i++) this.part(f()); }
  shake(a: number) { this.s.amp = Math.max(this.s.amp, a); }

  update(dt: number) {
    for (const p of this.parts) { p.t += dt; p.vx *= p.drag ** (dt * 60); p.vy = p.vy * p.drag ** (dt * 60) + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
    this.parts = this.parts.filter((p) => p.t < p.life); for (const o of this.objs) o.t += dt; this.objs = this.objs.filter((o) => o.t < o.life);
    for (const n of this.nums) { n.t += dt; n.x += n.vx * dt; n.y += n.vy * dt; n.vy += 900 * dt; } this.nums = this.nums.filter((n) => n.t < 0.75);
    const s = this.s, k = Math.exp(-dt * 9); s.amp *= k; s.zoom *= Math.exp(-dt * 7); s.flash = Math.max(0, s.flash - dt * 5); s.invert = Math.max(0, s.invert - dt); s.aber *= k; s.punchX *= k;
  }

  draw(c: C2, front: boolean) {
    for (const o of this.objs) if (o.front === front) { c.save(); if (o.add) c.globalCompositeOperation = 'lighter'; o.draw(c, o.t / o.life, o.t); c.restore(); }
    if (!front) return;
    for (const p of this.parts) {
      const u = p.t / p.life, a = 1 - u; c.save(); c.translate(p.x, p.y);
      if (p.kind === 'spark') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const l = Math.hypot(p.vx, p.vy) * 0.035 + 3; c.rotate(Math.atan2(p.vy, p.vx)); c.fillStyle = p.color; c.beginPath(); c.moveTo(l, 0); c.lineTo(0, p.size * 0.5 * a); c.lineTo(-l, 0); c.lineTo(0, -p.size * 0.5 * a); c.fill(); }
      else if (p.kind === 'ember') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, a * 2); c.fillStyle = p.color; c.rotate(p.rot); const z = p.size * (0.4 + a * 0.6); c.fillRect(-z / 2, -z / 2, z, z); }
      else if (p.kind === 'smoke' || p.kind === 'dust') { c.globalAlpha = a * (p.kind === 'dust' ? 0.55 : 0.7); c.fillStyle = p.color; c.beginPath(); c.arc(0, 0, p.size * (0.4 + easeOut(u) * 0.9), 0, TAU); c.fill(); }
      else if (p.kind === 'ink') { c.globalAlpha = Math.min(1, a * 1.6); c.fillStyle = p.color; c.rotate(p.rot); c.beginPath(); c.ellipse(0, 0, p.size * a, p.size * 0.6 * a, 0, 0, TAU); c.fill(); }
      else { c.globalAlpha = Math.min(1, a * 2); c.rotate(p.rot); c.fillStyle = p.color; c.beginPath(); c.moveTo(-p.size, 0); c.quadraticCurveTo(0, -p.size * 0.6, p.size, 0); c.quadraticCurveTo(0, p.size * 0.6, -p.size, 0); c.fill(); }
      c.restore();
    }
    c.textAlign = 'center'; c.lineJoin = 'round';
    for (const n of this.nums) { const z = n.big ? 44 : 27, k = n.t < 0.08 ? 1.7 - n.t * 8 : 1; c.save(); c.translate(n.x, n.y); c.scale(k, k); c.transform(1, 0, -0.18, 1, 0, 0); c.globalAlpha = clamp((0.75 - n.t) * 4, 0, 1); c.font = `${z}px "Reggae One"`; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = n.big ? 11 : 8; if (n.big) c.strokeText(n.s, 4, 5); c.strokeText(n.s, 0, 0); const g = c.createLinearGradient(0, -z * 0.8, 0, 0); g.addColorStop(0.45, '#fff'); g.addColorStop(0.55, n.color); c.fillStyle = g; c.fillText(n.s, 0, 0); c.restore(); }
  }

  // ───────────── resep efek
  slash(x: number, y: number, face: number, a: Arc, color: string, core: string, heavy: boolean, follow?: () => { x: number; y: number }) {
    const streaks = Array.from({ length: heavy ? 9 : 6 }, () => ({ r: a.r - R() * a.w * 1.7, o: R() * 0.25, l: rr(0.25, 0.6), w: rr(1, 3.4) })), tilt = rr(-0.12, 0.12);
    this.add(heavy ? 0.34 : 0.25, (c, u) => {
      const o = follow?.() ?? { x, y }; c.translate(o.x + a.cx * face, o.y + a.cy); c.scale(face, a.squash ?? 1); c.rotate(a.squash ? 0 : tilt);
      const hd = easeOut(clamp(u * 2.1, 0, 1)), tl = easeOut(clamp(u * 1.9 - 0.42, 0, 1)), a1 = lerp(a.from, a.to, hd), a0 = lerp(a.from, a.to, tl), fade = 1 - clamp((u - 0.45) / 0.55, 0, 1), w = a.w * (0.5 + fade * 0.5);
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.4 * fade; c.fillStyle = color; crescent(c, a0, a1, a.r + 16, w * 1.8); c.fill();
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.95 * fade; c.fillStyle = color; crescent(c, a0, a1, a.r + 4, w * 1.1); c.fill();
      c.globalAlpha = fade; c.fillStyle = core; crescent(c, lerp(a0, a1, 0.12), a1, a.r, w * 0.62); c.fill();
      c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
      for (const s of streaks) { const e = lerp(a.from, a.to, clamp(hd - s.o * (1 - hd), 0, 1)), b = lerp(e, a0, s.l); c.strokeStyle = R() < 0.5 ? core : color; c.globalAlpha = 0.8 * fade; c.lineWidth = s.w * fade; c.beginPath(); for (let i = 0; i <= 10; i++) { const [px, py] = pt(lerp(b, e, i / 10), s.r); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.stroke(); }
      if (u < 0.4) { const [hx, hy] = pt(a1, a.r - w * 0.2); c.translate(hx, hy); c.fillStyle = '#fff'; c.globalAlpha = 1 - u * 2.5; star(c, heavy ? 46 : 28, 7, u * 3); }
    });
    if (heavy) { this.shake(5); this.s.punchX = face * 8; }
    this.burst(heavy ? 10 : 5, () => { const [px, py] = pt(lerp(a.from, a.to, rr(0.45, 0.95)), a.r); return { x: x + (px + a.cx) * face, y: y + py * (a.squash ?? 1) + a.cy, vx: face * rr(80, 420), vy: rr(-240, 120), color, size: rr(4, 9), life: rr(0.15, 0.4) }; });
  }

  thrust(x: number, y: number, face: number, len: number, color: string, core: string) {
    this.add(0.26, (c, u) => {
      c.translate(x, y); c.scale(face, 1); const k = easeOut(clamp(u * 3, 0, 1)), f = 1 - clamp((u - 0.35) / 0.65, 0, 1), L = len * k + 30, w = 26 * f;
      const lens = (l0: number, l1: number, h: number) => { c.beginPath(); c.moveTo(l0, 0); c.quadraticCurveTo(lerp(l0, l1, 0.72), -h, l1, 0); c.quadraticCurveTo(lerp(l0, l1, 0.72), h, l0, 0); c.fill(); };
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.45 * f; c.fillStyle = color; lens(-30, L + 26, w * 2); c.globalCompositeOperation = 'source-over'; c.globalAlpha = f; lens(-10, L + 10, w * 1.05); c.fillStyle = core; lens(20, L, w * 0.55);
      c.globalCompositeOperation = 'lighter'; c.strokeStyle = core; for (let i = 0; i < 6; i++) { c.lineWidth = 2 * f; c.beginPath(); const yy = (i - 2.5) * 13; c.moveTo(L * 0.15 + i * 9, yy); c.lineTo(L * (0.6 + (i % 3) * 0.12), yy * 0.6); c.stroke(); }
      c.strokeStyle = core; c.lineWidth = 3 * f; c.beginPath(); c.ellipse(L * 0.86, 0, 8 + u * 14, 24 + u * 46, 0, 0, TAU); c.stroke();
    });
    this.s.punchX = face * 5;
  }

  hit(x: number, y: number, dir: number, color: string, heavy: boolean, player: boolean) {
    const n = heavy ? 11 : 7, rot = R() * TAU, z = heavy ? 96 : 58, ang = rr(-0.5, 0.5);
    this.add(heavy ? 0.24 : 0.16, (c, u) => { c.translate(x, y); const f = 1 - u; c.globalAlpha = 1; c.fillStyle = color; star(c, z * (0.7 + u * 0.7), n, rot, 0.28 * f + 0.02); c.fillStyle = '#fff'; star(c, z * (0.5 + u * 0.5), n, rot, 0.26 * f + 0.02); });
    this.add(0.2, (c, u) => { c.translate(x, y); c.rotate(ang); const l = (heavy ? 220 : 120) * easeOut(u), w = (heavy ? 11 : 6) * (1 - u); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-l, 0); c.lineTo(0, -w); c.lineTo(l, 0); c.lineTo(0, w); c.fill(); }, true);
    this.burst(heavy ? 20 : 10, () => ({ x, y, vx: dir * rr(60, 700) + rr(-160, 160), vy: rr(-460, 260), g: 900, color: R() < 0.4 ? '#fff' : color, size: rr(4, heavy ? 12 : 8), life: rr(0.18, 0.5) }));
    if (heavy) { this.ring(x, y, color, 130, 0.3); this.shake(player ? 14 : 9); this.s.aber = Math.max(this.s.aber, 0.7); this.s.zoom = Math.max(this.s.zoom, 0.04); } else this.shake(player ? 9 : 3);
    if (player) { this.s.flash = 0.35; this.s.flashColor = '#ff2a3a'; this.s.aber = 1.2; }
  }
  num(x: number, y: number, v: number, heavy: boolean, color: string, awal = '') {
    if (v <= 0) return;
    const s = awal + v, half = (heavy ? 22 : 14) * s.length;
    // Coba kiri dan kanan dahulu, lalu baris di atas untuk sambaran beruntun.
    let px = x, py = y - 30;
    cari: for (let row = 0; row < 3; row++) {
      py = y - 30 - row * 74;
      for (const dx of [0, -56, 56, -112, 112]) {
        px = x + dx;
        const overlap = this.nums.some(n => n.t < 0.42 &&
          Math.abs(n.y - py) < (heavy || n.big ? 68 : 42) &&
          Math.abs(n.x - px) < half + (n.big ? 22 : 14) * n.s.length + 12);
        if (!overlap) break cari;
      }
    }
    this.nums.push({ x: px, y: py, vx: clamp(px - x, -40, 40), vy: heavy ? -360 : -280, t: 0, s, big: heavy, color });
  }
  ring(x: number, y: number, color: string, r: number, life: number, flat = 1, lw = 9) { this.add(life, (c, u) => { c.translate(x, y); c.scale(1, flat); c.strokeStyle = color; c.lineWidth = lw * (1 - u); c.globalAlpha = 1 - u * 0.6; c.beginPath(); c.arc(0, 0, r * easeOut(u), 0, TAU); c.stroke(); }, true); }
  dust(x: number, y: number, n: number, dir = 0, color = '#b9c4a0') { this.burst(n, () => ({ x: x + rr(-20, 20), y: y - rr(0, 8), vx: (dir ? dir * rr(40, 220) : rr(-220, 220)), vy: rr(-90, -10), kind: 'dust', color, size: rr(8, 20), life: rr(0.3, 0.6), drag: 0.92 })); }
  lines(x: number, y: number, color = '#fff', n = 26, r0 = 180, life = 0.28) { // garis kecepatan memusat
    const ls = Array.from({ length: n }, () => ({ a: R() * TAU, r: r0 * rr(0.9, 1.5), w: rr(5, 16) }));
    this.add(life, (c, u) => { c.translate(x, y); c.fillStyle = color; c.globalAlpha = 0.85 * (1 - u); for (const l of ls) { c.save(); c.rotate(l.a); c.beginPath(); c.moveTo(l.r + u * 120, 0); c.lineTo(1500, -l.w * 1.7); c.lineTo(1500, l.w * 1.7); c.fill(); c.restore(); } });
  }

  curse(x: number, y: number) {
    this.s.invert = 0.075; this.s.zoom = 0.07; this.shake(17); this.s.flash = 0.4; this.s.flashColor = '#ff4a1a';
    this.add(0.6, (c, u) => { c.translate(x, y); for (let i = 0; i < 7; i++) { c.save(); c.rotate(i / 7 * TAU + u * 0.8); c.translate(0, -60 - easeOut(u) * 190); c.rotate(Math.PI); c.globalAlpha = 1 - u ** 2; ghostKeris(c); c.restore(); } });
    this.add(0.42, (c, u) => { c.translate(x, y); const r = 230 * easeOut(u); const g = c.createRadialGradient(0, 0, r * 0.3, 0, 0, r); g.addColorStop(0, 'rgba(255,240,180,0)'); g.addColorStop(0.75, '#ff5a1c'); g.addColorStop(1, 'rgba(120,0,20,0)'); c.globalAlpha = 1 - u; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); }, true);
    this.lines(x, y, '#ffb36b', 20, 200, 0.3); this.ring(x, y, '#ffd35e', 270, 0.45); this.burst(40, () => { const a = R() * TAU, v = rr(150, 900); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 500, kind: R() < 0.4 ? 'ember' : 'spark', color: R() < 0.3 ? '#fff0a8' : '#ff5a1c', size: rr(5, 13), life: rr(0.3, 0.8) }; });
  }
  geni(x: number, y: number, dir: number, soul = false) {
    const pal = soul ? SOUL : FIRE; this.shake(11); this.s.flash = 0.25; this.s.flashColor = pal[1]; this.ring(x, y - 10, pal[1], 190, 0.4, 0.35, 14); this.dust(x, y, 12, 0, '#5a3a2a');
    this.add(0.5, (c, u) => { c.translate(x, y); for (let i = -3; i <= 3; i++) { c.save(); c.translate(i * 26 + dir * u * 60, 6); c.rotate(i * 0.13); c.globalAlpha = 1 - u ** 3; flame(c, (190 - Math.abs(i) * 34) * Math.sin(Math.min(1, u * 2.4 + 0.2) * Math.PI * 0.72), u * 3, i, pal); c.restore(); } });
    this.burst(26, () => ({ x: x + rr(-40, 60) * dir, y: y - rr(0, 40), vx: dir * rr(40, 420), vy: rr(-560, -90), g: 300, kind: 'ember', color: R() < 0.4 ? pal[2] : pal[1], size: rr(4, 10), life: rr(0.4, 1) }));
  }
  maung(x: number, y: number) { this.s.flash = 0.2; this.s.flashColor = '#cfefff'; this.shake(9); this.s.zoom = 0.05; this.ring(x, y - 90, '#aee8ff', 200, 0.4, 1, 12); this.lines(x, y - 100, '#e6f8ff', 14, 220, 0.24); }
  revive(x: number, y: number) {
    this.s.flash = 0.9; this.s.flashColor = '#d9ffb0'; this.shake(20); this.lines(x, y - 90, '#fff8c9', 30, 200, 0.6);
    for (let i = 0; i < 8; i++) { const ox = (i - 3.5) * 52, h = rr(260, 520), d = Math.abs(i - 3.5) * 0.05; this.add(1.1, (c, u) => { const k = clamp(u * 2.4 - d, 0, 1); c.translate(x + ox, y); c.globalAlpha = (1 - u) * 0.8; const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, 'rgba(160,255,120,0)'); g.addColorStop(1, '#f2ffb8'); c.fillStyle = g; c.fillRect(-15 * (1 - u), -h * easeOut(k), 30 * (1 - u), h * easeOut(k)); }, true); }
    this.ring(x, y, '#d9ff9a', 380, 0.8, 0.32, 20); this.burst(44, () => ({ x: x + rr(-200, 200), y: y - rr(0, 30), vx: rr(-40, 40), vy: rr(-460, -90), kind: 'ember', color: R() < 0.5 ? '#eaff9a' : '#8fe06a', size: rr(4, 10), life: rr(0.6, 1.4) }));
  }
  /** Kesaktian naik: cahaya prada tegak dari tanah, lalu serpihnya naik ke punggung. */
  sakti(x: number, y: number) {
    this.s.flash = 0.5; this.s.flashColor = '#ffe9a8'; this.shake(12);
    for (let i = 0; i < 7; i++) { const ox = (i - 3) * 38, d = Math.abs(i - 3) * 0.06, h = 420 - Math.abs(i - 3) * 78; this.add(1.2, (c, u) => { const k = clamp(u * 2.6 - d, 0, 1), w = 11 * (1 - u); c.translate(x + ox, y); c.globalAlpha = (1 - u) * 0.85; const g = c.createLinearGradient(0, -h, 0, 0); g.addColorStop(0, 'rgba(255,207,90,0)'); g.addColorStop(1, '#fff1b8'); c.fillStyle = g; c.fillRect(-w, -h * easeOut(k), w * 2, h * easeOut(k)); }, true); }
    this.ring(x, y, '#ffcf5a', 300, 0.7, 0.3, 18); this.ring(x, y - 110, '#fff1b8', 190, 0.5, 1, 10); this.burst(40, () => ({ x: x + rr(-150, 150), y: y - rr(0, 40), vx: rr(-30, 30), vy: rr(-520, -120), kind: 'ember', color: R() < 0.5 ? '#fff1b8' : '#ffcf5a', size: rr(4, 10), life: rr(0.6, 1.4) }));
  }
  /** Ramuan diminum: butir hijau naik mengelilingi badan. */
  pulih(x: number, y: number) {
    this.ring(x, y - 100, '#c9ff9a', 150, 0.45, 1, 10); this.burst(20, () => ({ x: x + rr(-46, 46), y: y - rr(0, 120), vx: rr(-24, 24), vy: rr(-300, -90), kind: 'ember', color: R() < 0.5 ? '#eaff9a' : '#8fe06a', size: rr(4, 9), life: rr(0.5, 1) }));
  }
  kill(x: number, y: number, dir: number, boss: boolean) {
    this.s.invert = boss ? 0.2 : 0.05; this.s.zoom = boss ? 0.14 : 0.05; this.shake(boss ? 26 : 10); this.lines(x, y, '#fff', boss ? 40 : 14, 170, boss ? 0.6 : 0.22);
    this.burst(boss ? 90 : 26, () => { const a = R() * TAU, v = rr(60, boss ? 900 : 520); return { x, y: y + rr(-60, 60), vx: Math.cos(a) * v + dir * 160, vy: Math.sin(a) * v - 120, g: 260, kind: R() < 0.55 ? 'ink' : 'ember', color: R() < 0.55 ? '#1c0f22' : '#ffb45e', size: rr(5, 17), life: rr(0.4, 1.2) }; }); if (boss) { this.ring(x, y, '#fff', 520, 0.9, 1, 26); this.ring(x, y, '#ffb45e', 340, 0.7, 1, 18); }
  }
  slam(x: number, y: number) { this.shake(16); this.ring(x, y, '#ffe2b0', 220, 0.4, 0.26, 16); this.dust(x, y, 20); this.burst(12, () => ({ x: x + rr(-60, 60), y, vx: rr(-260, 260), vy: rr(-620, -160), g: 1700, kind: 'shard', color: '#3a2c30', size: rr(6, 15), life: rr(0.5, 0.9) })); }
  keris(x: number, y: number) { this.shake(8); this.add(0.5, (c, u) => { c.translate(x, y + 14); c.globalAlpha = 1 - clamp((u - 0.5) * 2, 0, 1); ghostKeris(c); }); this.ring(x, y, '#ff8a3a', 110, 0.3, 0.3, 10); this.burst(10, () => ({ x, y, vx: rr(-300, 300), vy: rr(-460, -60), g: 1200, color: '#ffb45e', size: rr(4, 9), life: rr(0.2, 0.5) })); }
  /** Tombak jatuh dan menancap. */
  tombak(x: number, y: number, emas = false) { this.shake(8); this.add(0.55, (c, u) => { c.translate(x, y + 26); c.rotate(Math.PI / 2 + Math.sin(u * 40) * 0.03 * (1 - u)); c.translate(-190, 0); c.globalAlpha = 1 - clamp((u - 0.5) * 2, 0, 1); (emas ? drawPalapa : drawPlered)(c, u, 0.5); }); this.ring(x, y, emas ? '#8ff5dd' : '#7fd8ff', 110, 0.3, 0.3, 10); this.dust(x, y, 6); this.burst(8, () => ({ x, y, vx: rr(-300, 300), vy: rr(-460, -60), g: 1200, color: emas ? '#ffe9a8' : '#bfeeff', size: rr(4, 9), life: rr(0.2, 0.5) })); }
  /** Tiga bekas cakar sejajar. */
  cakar(x: number, y: number, dir: number) {
    this.shake(8); this.add(0.4, (c, u) => { c.translate(x, y - 84); c.scale(dir, 1); const k = easeOut(clamp(u * 3.4, 0, 1)), out = 1 - clamp((u - 0.45) * 1.9, 0, 1); for (const [i, o] of [-34, 0, 34].entries()) { const h = 150 - Math.abs(o) * 0.9, x0 = o + 40, y0 = -h * 0.62, x1 = o - 46, y1 = lerp(y0, h * 0.62, k), xe = lerp(x0, x1, k), w = 13 * out; for (const [q, f] of [[w + 6, i === 1 ? '#ffb93a' : '#ff9a2e'], [w, '#fffbe6']] as const) { c.fillStyle = f; c.globalAlpha = out; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + xe) / 2 + q + 14, (y0 + y1) / 2, xe, y1); c.quadraticCurveTo((x0 + xe) / 2 - q + 14, (y0 + y1) / 2, x0, y0); c.fill(); } } });
    this.ring(x, y, '#ffd873', 100, 0.28, 0.3, 9); this.burst(7, () => ({ x, y: y - 40, vx: rr(-280, 280), vy: rr(-360, -40), g: 900, color: '#ffe2a0', size: rr(4, 8), life: rr(0.2, 0.4) }));
  }
  dodge(x: number, y: number) { this.s.aber = 1.6; this.s.zoom = 0.06; this.ring(x, y, '#a8f0ff', 260, 0.5, 1, 10); this.lines(x, y, '#d8f8ff', 18, 240, 0.35); }
}

export function star(c: C2, r: number, n: number, rot: number, inner = 0.3) {
  c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i / (n * 2) * TAU, q = i % 2 ? r * inner : r * (0.7 + ((i * 37) % 10) / 18); c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill();
}
