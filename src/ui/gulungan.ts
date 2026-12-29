import { rng } from '../core/math.ts';

/**
 * Surat lontar gulung. Bentuknya mengikuti lontar gulung Bugis: bilah lontar dijahit sambung-menyambung
 * lalu dililit pada dua poros kayu. Digambar menurut ukuran teksnya, jadi garis tintanya tidak pernah melar.
 */
const TINTA = '#1a1016', f = (n: number) => n.toFixed(1); let urut = 0;

/** Jahitan ke bilah berikutnya ada di dekat poros kanan. */
export function lembarGulung(w: number, h: number): string {
  const r = rng(Math.round(w * 7 + h * 13)), tepi = (y: number, arah: 1 | -1) => {
    let d = ''; const n = Math.max(6, Math.round(w / 34)), sobek = 1 + Math.floor(r() * (n - 3));
    for (let i = 1; i <= n; i++) { const a = arah > 0 ? i / n : 1 - i / n, x = a * w, g = (r() - 0.5) * 2.6; d += i === sobek ? `L${f(x - arah * 7)} ${f(y)}l${f(arah * 3.4)} ${f(arah * (3.5 + r() * 3))}L${f(x)} ${f(y + g)}` : `L${f(x)} ${f(y + g)}`; } return d;
  };
  const daun = `M0 2${tepi(2, 1)}L${f(w)} ${f(h - 2)}${tepi(h - 2, -1)}Z`; let serat = '', jahit = '';
  for (let y = 7; y < h - 5; y += 5 + r() * 4) { const a = r() * w * 0.5; serat += `M${f(a)} ${f(y)}h${f(w * (0.25 + r() * 0.5))}`; }
  const s = w - 30, id = ++urut; for (let y = 9; y < h - 8; y += 9) jahit += `M${f(s - 5)} ${f(y)}l10 4`;
  return `<svg viewBox="0 0 ${f(w)} ${f(h)}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="lg${id}" x2="0" y2="1"><stop offset="0" stop-color="#c99c55"/><stop offset=".16" stop-color="#e6c684"/><stop offset=".8" stop-color="#e0bd78"/><stop offset="1" stop-color="#bd8c46"/></linearGradient><linearGradient id="lb${id}"><stop offset="0" stop-color="#5a3413" stop-opacity=".75"/><stop offset="${(26 / w).toFixed(3)}" stop-color="#5a3413" stop-opacity="0"/><stop offset="${(1 - 26 / w).toFixed(3)}" stop-color="#5a3413" stop-opacity="0"/><stop offset="1" stop-color="#5a3413" stop-opacity=".75"/></linearGradient></defs>`
    + `<path d="${daun}" fill="url(#lg${id})"/><path class="seratLontar" d="${serat}" stroke="#5a3413" stroke-opacity=".2" fill="none"/><path d="M${f(s)} 3V${f(h - 3)}" stroke="#5a3413" stroke-opacity=".6" stroke-width="1.4"/><path d="${jahit}" stroke="#7a1f18" stroke-width="2" stroke-linecap="round" fill="none"/><path d="${daun}" fill="url(#lb${id})" stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
}

/** Poros kayu dengan lilitan lontar; `h` tinggi lembarnya. Bonggolnya menonjol 15 satuan di atas dan di bawah. */
export function poros(h: number): string {
  const H = h + 30, a = 13, b = H - 13;
  const ujung = (t: string) => `<g transform="${t}" stroke="${TINTA}" stroke-width="2.2" stroke-linejoin="round"><path d="M12 7h8v9h-8Z" fill="#6b201b"/><path d="M16 1.2c4.6 0 6.6 2 6.6 4s-2.4 3.4-6.6 3.4-6.6-1.4-6.6-3.4 2-4 6.6-4Z" fill="#ffcf5a"/></g>`;
  return `<svg viewBox="0 0 32 ${f(H)}" preserveAspectRatio="none" aria-hidden="true">${ujung('')}${ujung(`translate(0 ${f(H)}) scale(1 -1)`)}`
    + `<path d="M4 ${a}c4-3 20-3 24 0V${f(b)}c-4 3-20 3-24 0Z" fill="#c89a55" stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round"/><path d="M8.5 ${a + 1}h5V${f(b - 0.5)}h-5Z" fill="#f0d79c"/><path d="M21 ${a}c3 0 5 .4 6 .8V${f(b - 0.8)}c-1 .4-3 .8-6 .8Z" fill="#8a5c28"/><path d="M17.5 ${a + 1}V${f(b - 1)}M24 ${a + 2}V${f(b - 2)}" stroke="#5a3413" stroke-opacity=".55" stroke-width="1.1"/></svg>`;
}
