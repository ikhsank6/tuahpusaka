import { mix } from '../core/math.ts';
import { PENJAGA, type HeroId } from '../game/data.ts';
import { lajurParang } from '../gfx/batik.ts';
import { INK } from '../gfx/ink.ts';
import { glyph } from '../gfx/teriak.ts';

export const AKSARA_PENJAGA: Record<HeroId, string> = { panji: 'ꦥꦚ꧀ꦗꦶ', anjani: 'ꦲꦚ꧀ꦗꦤꦶ', jaka: 'ꦗꦏ' };
const L = 600, T = 168, EMAS = '#f2992e', SOGA = '#8e2a22';

/** Nama penjaga di halaman judul, dengan huruf dan selendang parang yang sama seperti nama jurus. Rata kanan. */
export function lukisNama(cv: HTMLCanvasElement, id: HeroId) {
  const lebar = cv.clientWidth; if (!lebar) return; const W = Math.round(lebar * Math.min(2, devicePixelRatio)); cv.width = W; cv.height = Math.round(W * T / L);
  const c = cv.getContext('2d')!; c.scale(W / L, W / L); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const ls = [...PENJAGA[id].toUpperCase()], z = 100, ukuran = (i: number) => z * (i ? 1 : 1.24), ws = ls.map((q, i) => { c.font = `${ukuran(i)}px "Reggae One"`; return c.measureText(q).width + 2; }), kiri = L - 34 - ws.reduce((a, q) => a + q, 0), kanan = L - 34;
  const kain = (e: number) => { c.beginPath(); c.moveTo(kiri - 64 - e * 4, 142); c.quadraticCurveTo(kiri + 40, 118 - e, kanan - 30, 120 - e); c.lineTo(L - 14 + e * 2, 114 - e * 0.4); c.quadraticCurveTo(kanan - 10, 152 + e, kanan - 70, 152 + e); c.quadraticCurveTo(kiri + 20, 152 + e, kiri - 64 - e * 4, 142); c.closePath(); };
  c.save(); c.fillStyle = INK; kain(8); c.fill(); c.fillStyle = '#ffcf5a'; kain(3.5); c.fill(); kain(0); c.clip(); c.translate(0, 135); lajurParang(c, kiri - 70, L, 0, SOGA, '#ffcf5a', mix(SOGA, '#12081a', 0.35), '#fff6da'); c.restore();
  let x = kiri; ls.forEach((q, i) => {
    const zz = ukuran(i); c.save(); c.translate(x + ws[i]! / 2, 112 + (i % 2 ? -3 : 3)); c.transform(1, 0, -0.14, 1, 0, 0); c.font = `${zz}px "Reggae One"`; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = zz * 0.25; for (let e = 6; e > 0; e -= 3) c.strokeText(q, e * 0.7, e); glyph(c, q, zz, EMAS, '#fff6dc', 0.86, '#fff1c6'); c.restore(); x += ws[i]!;
  });
}
