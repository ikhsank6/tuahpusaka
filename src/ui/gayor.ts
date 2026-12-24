import { TAU, rng } from '../core/math.ts';

/**
 * Layar penutup babak meminjam susunan gamelan: gong ageng menutup satu putaran lagu, kempul membaginya,
 * dan semuanya tergantung pada gayor, rangka kayu yang lazim diukir sepasang naga.
 */
const TINTA = '#1a1016', f = (n: number) => n.toFixed(1);

/** Kepala naga di ujung palang, menghadap ke kiri; yang kanan dicerminkan lewat CSS. */
const NAGA = `<svg class="naga" viewBox="0 0 240 176" aria-hidden="true"><g stroke="${TINTA}" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">
<path d="M112 72C100 44 114 18 140 4C137 22 145 31 160 27C157 41 166 49 184 45C178 57 186 67 206 68L190 92H120Z" fill="#8e2a22"/><path d="M124 70C118 52 124 36 136 26C137 40 146 47 156 45C156 57 164 64 178 64L170 84H128Z" fill="#ffcf5a"/>
<path d="M240 72H180C156 72 140 64 118 62C96 60 82 74 84 94C86 118 106 128 134 126C160 124 178 124 240 124Z" fill="#c4893a"/><path d="M240 72a14 14 0 0 1-28 0a14 14 0 0 1-28 0a14 14 0 0 1-26-4M226 86a14 14 0 0 1-28 0a14 14 0 0 1-28 0a14 14 0 0 1-24-6" fill="#e0a040" stroke-width="2.8"/><path d="M240 106C196 106 176 110 148 112C124 114 104 110 92 100C98 118 114 128 134 126C160 124 178 124 240 124Z" fill="#8e2a22"/>
<path d="M92 92C74 80 56 76 42 74L42 102C62 120 90 128 114 122Z" fill="#2d0f12"/><path d="M96 98C74 98 58 90 42 88C28 86 22 95 8 90C16 79 30 76 46 80C64 84 80 88 96 90Z" fill="#d8382f"/>
<path d="M118 120C94 126 66 120 46 102C38 95 27 98 26 107C36 126 62 144 98 146C120 146 134 138 136 124Z" fill="#e0a040"/><path d="M52 107l3-13 8 18ZM70 116l4-11 7 14Z" fill="#fff6dc" stroke-width="2.4"/>
<path d="M146 74C136 46 104 38 82 48C62 44 40 48 28 35C20 27 24 17 35 19C27 5 5 11 5 32C5 55 26 68 48 73C62 77 76 82 88 93C112 108 148 102 146 74Z" fill="#e0a040"/><path d="M40 72l3 16 8-13ZM58 76l4 12 8-8Z" fill="#fff6dc" stroke-width="2.4"/>
<path d="M130 60C116 48 98 47 84 55C66 52 44 56 26 46" fill="none" stroke="#ffe08a" stroke-width="5"/><path d="M80 66C88 55 106 55 114 66C106 75 88 76 80 66Z" fill="#fff6dc"/><path d="M74 60C86 46 108 46 122 60" fill="none" stroke-width="6"/>
<path d="M126 82C136 70 156 72 156 88C156 100 140 102 138 92" fill="none" stroke-width="5"/><path d="M100 146C94 160 104 170 118 172C112 160 118 152 126 144ZM78 143C70 154 76 164 88 168C84 157 90 151 96 146Z" fill="#8e2a22"/></g><circle cx="97" cy="66" r="5.4" fill="${TINTA}"/><circle cx="21" cy="29" r="3" fill="${TINTA}"/></svg>`;

/** Palang gayor: badan dua naga bersisik yang keluar dari papan judul di tengah. */
export const gayor = (judul: string) => `<div class="gayor">${NAGA}<i class="sisik"></i><div class="papan"><h2>${judul}</h2></div><i class="sisik"></i>${NAGA}</div><i class="tiang"></i><i class="tiang seberang"></i>`;

/** Satu gong menghadap depan. Warnanya dari --g1 sampai --g4, jadi gong yang belum dipukul cukup diganti warnanya. */
export function gong(besar: boolean): string {
  const r = rng(besar ? 5 : 11), id = besar ? 'ga' : `gk${Math.floor(performance.now() * 10) % 1e6}${Math.floor(Math.random() * 1e4)}`; let tempa = '', tumpal = '';
  for (let i = 0; i < (besar ? 70 : 16); i++) { const a = r() * TAU, d = 30 + r() * 62, x = Math.cos(a) * d, y = Math.sin(a) * d, s = 2 + r() * 3; tempa += `M${f(x - s)} ${f(y)}q${f(s)} ${f(s * 0.9)} ${f(s * 2)} 0`; }
  if (besar) for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, b = TAU / 72, p = (q: number, d: number) => `${f(Math.cos(q) * d)} ${f(Math.sin(q) * d)}`; tumpal += `M${p(a - b, 68)}L${p(a, 81)}L${p(a + b, 68)}Z`; }
  const tali = besar ? 34 : 40, cakram = (n: number, rr: number, gelap: string, terang: string) => `<circle r="${rr}" fill="var(${gelap})" stroke="${TINTA}" stroke-width="${besar ? 1.8 : 3.4}"/><g clip-path="url(#${id}${n})"><circle r="${rr}" cx="${f(-rr * 0.05)}" cy="${f(-rr * 0.07)}" fill="var(${terang})"/></g><clipPath id="${id}${n}"><circle r="${rr}"/></clipPath>`;
  return `<svg class="gong" viewBox="-104 -104 208 208" aria-hidden="true"><path class="tali" stroke="${TINTA}" stroke-width="${besar ? 6 : 11}"/><path class="tali" stroke="#cbb08a" stroke-width="${besar ? 3 : 5}"/>`
    + cakram(1, 100, '--g4', '--g3') + cakram(2, 87, '--g3', '--g2') + (besar ? `<path d="${tumpal}" fill="var(--g4)"/>` : '') + cakram(3, besar ? 62 : 66, '--g2', '--g1') + `<path d="${tempa}" fill="none" stroke="var(--g4)" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round"/>` + (besar ? cakram(4, 30, '--g3', '--g1') : '')
    + `<path d="M-90.5 -24A93.6 93.6 0 0 1 -34 -87.2M-22 -91A93.6 93.6 0 0 1 -6 -93.4" fill="none" stroke="#fff3c0" stroke-opacity="var(--kilap, .85)" stroke-width="4" stroke-linecap="round"/><circle cx="${-tali}" cy="-86" r="${besar ? 3 : 5}" fill="${TINTA}"/><circle cx="${tali}" cy="-86" r="${besar ? 3 : 5}" fill="${TINTA}"/></svg>`;
}

/** Talinya berhenti di palang: `naik` jarak pusat gong ke palang dalam satuan gambar. */
export const ulurTali = (svg: Element, naik: number) => { for (const p of svg.querySelectorAll('.tali')) p.setAttribute('d', [-1, 1].map((s) => { const x = s * (svg.closest('.ageng') ? 34 : 40); return `M${x} -86V${f(-naik)}`; }).join('')); };

/** Gelar di atas sapuan tinta, dengan huruf yang sama seperti teks jurus. Hurufnya datang satu per satu. */
export function gelar(kata: string, aksara: string, sebut: string): string {
  const z = 100, c = document.createElement('canvas').getContext('2d')!; c.font = `400 ${z}px "Reggae One"`; const baris = kata.toUpperCase().split('\n').map((b) => { const ls = [...b], ws = ls.map((h) => c.measureText(h).width + 2); return { ls, ws, W: ws.reduce((a, q) => a + q, 0) }; }), lebih = (baris.length - 1) * 47, w = Math.max(...baris.map((b) => b.W), 250), r = rng(kata.length * 31 + 7);
  const n = 26, sapu = (h: number, dy: number) => { let d = ''; const e = (u: number) => Math.sin(Math.min(1, u * 5) * Math.PI / 2) * (1 - u ** 7 * 0.85); for (let i = 0; i <= n; i++) d += `${i ? 'L' : 'M'}${f(-w / 2 - 74 + (w + 168) * i / n)} ${f(dy - h * e(i / n) - r() * 9)}`; for (let i = n; i >= 0; i--) d += `L${f(-w / 2 - 74 + (w + 168) * i / n + (i === n ? 34 : 0))} ${f(dy + h * e(i / n) + r() * 9)}`; return `${d}Z`; };
  let cat = ''; for (let i = 0; i < 16; i++) cat += `<circle cx="${f((r() - 0.5) * w * 1.3)}" cy="${f((r() - 0.5) * (190 + lebih))}" r="${f(1.5 + r() ** 3 * 9)}"/>`;
  const lapis = (cls: string) => { let n = 0; return `<g class="${cls}">${baris.map((b, k) => { let x = -b.W / 2; return b.ls.map((h, i) => { const t = `<text x="${f(x)}" y="${f(36 - lebih + k * 94 + (i % 2 ? -4 : 3))}" style="--i:${n++}">${h}</text>`; x += b.ws[i]!; return t; }).join(''); }).join('')}</g>`; };
  return `<svg class="gelar" viewBox="${f(-w / 2 - 80)} ${f(-100 - lebih)} ${f(w + 180)} ${f(210 + lebih * 2)}" role="img" aria-label="${sebut}"><defs><linearGradient id="emasGelar" x2="0" y2="1"><stop offset=".5" stop-color="#fffbe0"/><stop offset=".56" stop-color="#ffc02e"/><stop offset="1" stop-color="#ffb01e"/></linearGradient></defs><g transform="rotate(-4)"><g class="sapuan"><path d="${sapu(56 + lebih, 13)}" fill="#ffc02e"/><g fill="${TINTA}"><path d="${sapu(59 + lebih, 0)}"/>${cat}</g></g>${lapis('putih')}${lapis('tinta')}${lapis('emas')}<text class="jawa" x="${f(w / 2 + 40)}" y="${f(92 + lebih)}">${aksara}</text></g></svg>`;
}
