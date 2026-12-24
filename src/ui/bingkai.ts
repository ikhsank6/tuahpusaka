/**
 * Bingkai wajah di HUD berbentuk gunungan. Penjaga memakai sisi depannya, berlatar batik parang
 * (motif ksatria); lawan memakai sisi belakangnya, yang pada wayang bercat merah api. Helai praba
 * mekar di belakang penjaga sesuai tingkat kesaktian. Kepala sengaja menembus puncak bingkai,
 * seperti potongan adegan anime.
 */
import { TAU } from '../core/math.ts';
import { drawPortrait, type Busana, type CharId, type Look } from '../gfx/characters.ts';
import type { Mood } from '../gfx/heads.ts';
import { INK } from '../gfx/ink.ts';

export const BINGKAI = { w: 300, h: 290 };
const gunungan = new Path2D('M130 34 C148 58 176 64 196 86 C218 110 224 142 216 178 L208 236 L220 258 L40 258 L52 236 L44 178 C36 142 42 110 64 86 C84 64 112 58 130 34Z');
const helai = new Path2D('M0 -92 C19 -110 17 -132 0 -154 C-17 -132 -19 -110 0 -92Z');
const latar = new Map<string, HTMLCanvasElement>();

function parang(c: CanvasRenderingContext2D) {
  c.save(); c.translate(130, 150); c.rotate(-Math.PI / 4); c.lineCap = 'round';
  for (let y = -200; y <= 200; y += 44) {
    c.strokeStyle = 'rgba(26,16,22,.55)'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-200, y - 20); c.lineTo(200, y - 20); c.stroke();
    c.strokeStyle = 'rgba(255,207,90,.34)'; c.lineWidth = 9;
    for (let x = -200; x < 200; x += 36) { c.beginPath(); c.moveTo(x, y - 9); c.bezierCurveTo(x + 24, y - 16, x + 14, y + 14, x + 34, y + 9); c.stroke(); }
    c.fillStyle = 'rgba(255,246,220,.28)';
    for (let x = -188; x < 200; x += 36) { c.beginPath(); c.moveTo(x + 9, y - 9); c.lineTo(x + 13, y - 4); c.lineTo(x + 9, y + 1); c.lineTo(x + 5, y - 4); c.fill(); }
  }
  c.restore();
}

/** Sisi belakang gunungan: lidah api bertumpuk dari bawah. */
function api(c: CanvasRenderingContext2D) {
  const lidah = new Path2D('M0 0 C-22 -10 -24 -36 -8 -52 C-10 -36 2 -34 4 -44 C6 -60 -4 -72 6 -92 C12 -68 30 -58 28 -32 C27 -14 16 -2 0 0Z');
  for (const [warna, y, k, geser] of [['#a3221f', 196, 2.3, 0], ['#e0602a', 236, 1.8, 24], ['#ffcf5a', 264, 1.25, 0]] as const)
    for (let i = -1; i < 6; i++) { c.save(); c.translate(36 + i * 48 + geser, y); c.scale(k * (i % 2 ? -1 : 1), k); c.fillStyle = warna; c.fill(lidah); c.restore(); }
}

/** Lapisan yang tidak bergerak (praba dan isi gunungan) dilukis sekali per susunan. */
function dasar(warna: string, praba: number, belakang: boolean) {
  const kunci = `${warna}${praba}${belakang}`; let g = latar.get(kunci); if (g) return g;
  g = document.createElement('canvas'); g.width = BINGKAI.w; g.height = BINGKAI.h; latar.set(kunci, g); const c = g.getContext('2d')!; c.lineJoin = 'round';
  const jarak = Math.min(30, 236 / Math.max(1, praba));
  for (let i = 0; i < praba; i++) {
    c.save(); c.translate(150, 164); c.rotate(((i - (praba - 1) / 2) * jarak * Math.PI) / 180);
    c.strokeStyle = INK; c.lineWidth = 7; c.stroke(helai); c.fillStyle = '#ffcf5a'; c.fill(helai);
    c.strokeStyle = '#8e2a22'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, -102); c.lineTo(0, -140); c.stroke(); c.restore();
  }
  c.translate(20, 8); c.strokeStyle = INK; c.lineWidth = 16; c.stroke(gunungan); c.fillStyle = warna; c.fill(gunungan);
  c.save(); c.clip(gunungan); if (belakang) api(c); else parang(c); const cahaya = c.createRadialGradient(130, 132, 10, 130, 140, 120); cahaya.addColorStop(0, 'rgba(255,240,200,.55)'); cahaya.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = cahaya; c.fillRect(0, 0, 260, 280); c.restore();
  c.strokeStyle = '#ffcf5a'; c.lineWidth = 7; c.stroke(gunungan);
  return g;
}

export interface Wajah { id: CharId; look: Look; mood: Mood; t: number; hadap: 1 | -1; warna: string; praba?: number; /** sisi belakang gunungan, untuk lawan */ belakang?: boolean; busana?: Busana }

export function bingkaiWajah(cv: HTMLCanvasElement, o: Wajah) {
  const c = cv.getContext('2d')!, praba = o.praba ?? 0; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, BINGKAI.w, BINGKAI.h); c.drawImage(dasar(o.warna, praba, !!o.belakang), 0, 0);
  c.save(); c.translate(20, 8);
  // di atas garis bahu wajah bebas keluar bingkai, di bawahnya terpotong mengikuti gunungan
  const bebas = new Path2D(); bebas.rect(0, -8, 260, 158); bebas.addPath(gunungan);
  c.save(); c.clip(bebas); c.translate(130, 180); c.scale(1.36 * o.hadap, 1.36); drawPortrait(c, o.id, o.mood, o.t, o.look, false, o.busana); c.restore();
  c.save(); c.beginPath(); c.rect(0, 190, 260, 90); c.clip(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 13; c.stroke(gunungan); c.strokeStyle = '#ffcf5a'; c.lineWidth = 7; c.stroke(gunungan); c.restore();
  if (praba) { // wajik tingkat kesaktian
    c.translate(130, 250); c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i < 4; i++) c.lineTo(Math.sin((i / 4) * TAU) * 36, -Math.cos((i / 4) * TAU) * 29); c.closePath();
    c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.fillStyle = '#8e2a22'; c.fill(); c.strokeStyle = '#ffcf5a'; c.lineWidth = 3.5; c.stroke();
    c.fillStyle = '#fff6dc'; c.font = '32px "Reggae One"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(praba), 0, 2);
  }
  c.restore();
}
