// Uji tata letak: buka tiap menu dan laporkan isi yang keluar dari layar, terpotong, atau terlalu kecil untuk disentuh.
// Pakai di konsol peramban saat pengembangan: (await import('/tools/lembar.js')).periksa()
import { DIALOG } from '/src/game/lore.ts';
const { ui, store } = window.__tuah, tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
export function ukurLayar(nama) {
  const f = document.querySelector('.screen:not([hidden])'), akar = document.getElementById('arena').getBoundingClientRect(), masalah = []; const putar = document.documentElement.classList.contains('putar');
  if (f.scrollHeight > f.clientHeight + 1 || f.scrollWidth > f.clientWidth + 1) masalah.push(`isi ${f.scrollWidth}x${f.scrollHeight} di layar ${f.clientWidth}x${f.clientHeight}`);
  for (const e of f.querySelectorAll('button, label, h2, h3, p, li, dt, dd, input[type=range], .poros > i')) {
    if (!e.offsetParent) continue; const r = e.getBoundingClientRect(); if (!r.width || getComputedStyle(e).clipPath === 'inset(50%)') continue;
    if (r.left < akar.left - 1 || r.top < akar.top - 1 || r.right > akar.right + 1 || r.bottom > akar.bottom + 1) masalah.push(`keluar: ${e.tagName} ${e.textContent.trim().slice(0, 24)}`);
    const kisi = e.parentElement, k = kisi.getBoundingClientRect(); if (getComputedStyle(kisi).display === 'grid' && e.matches('button, label') && (putar ? r.bottom > k.bottom + 3 : r.right > k.right + 3)) masalah.push(`keluar kisi: ${e.textContent.trim().slice(0, 24)}`);
    if (e.matches('button, label') && Math.min(r.width, r.height) < 40) masalah.push(`kecil ${Math.round(putar ? r.width : r.height)}: ${e.textContent.trim().slice(0, 24)}`);
    if (e.scrollWidth > e.clientWidth + 2 && e.clientWidth && !e.matches('input')) masalah.push(`melebar: ${e.tagName} ${e.textContent.trim().slice(0, 24)}`);
  }
  const z = f.querySelector('.dalam, .kiri, .kanan, .hasil, .cakep')?.style.zoom; return { nama, ...(z ? { zoom: z } : {}), ...(masalah.length ? { masalah } : {}) };
}
export async function periksa() {
  const diam = document.head.appendChild(document.createElement('style')); diam.textContent = '* { animation: none !important; transition: none !important; }';
  const h = [], cek = async (n) => { await tunggu(60); h.push(ukurLayar(n)); };
  ui.set('judul'); await cek('judul'); ui.push('pilih'); await cek('pilih'); ui.back();
  ui.push('kitab'); for (const g of document.querySelectorAll('#kitab [data-a=pilah]')) { g.click(); for (const b of document.querySelectorAll('#kitab [data-a=entri]')) { b.click(); await cek(`kitab ${b.dataset.id}`); } } ui.back(); ui.push('bekal'); for (const b of document.querySelectorAll('#bekal [data-a=pasang]')) { b.focus(); await cek(`bekal ${b.dataset.id}`); } ui.back();
  ui.push('cara'); for (const b of document.querySelectorAll('#cara [data-id]')) { b.click(); await cek(`cara ${b.dataset.id}`); } ui.back(); ui.push('atur'); await cek('atur'); ui.set('jeda'); await cek('jeda');
  const syarat = [{ nama: 'Tanpa rebah', nilai: '10', ya: false }, { nama: 'Luka di bawah 60', nilai: '1240', ya: false }, { nama: 'Kombo 25', nilai: '182', ya: true }];
  for (const hadiah of ['plered', 'kujang', null]) { ui.end(false, { rank: 'Pendekar', note: 'Gelar Pendekar menunggu: rebah paling banyak sekali, luka di bawah 180.', aksara: 'ꦥꦼꦤ꧀ꦝꦼꦏꦂ', syarat, catat: '31 musuh dikalahkan dalam 14 menit 12 detik.', next: hadiah ? 'jipang' : null, hadiah, ajian: hadiah && 5, muat: hadiah !== 'plered' }); await cek(`akhir ${hadiah}`); }
  ui.end(true, null); await cek('rebah'); ui.endless(7, 9); await cek('gelanggang'); let tinggi = 0, terpanjang = '';
  for (const [id, baris] of Object.entries(DIALOG)) for (const l of baris) { ui.say(l); const m = ukurLayar(`dialog ${id}`), g = document.querySelector('#dialog .helai'); if (g.offsetHeight > tinggi) { tinggi = g.offsetHeight; terpanjang = l.text; } if (m.masalah) h.push(m); }
  ui.set('judul'); diam.remove(); return { dialog: `${tinggi} dari ${document.documentElement.classList.contains('putar') ? innerWidth : innerHeight}: ${terpanjang.slice(0, 40)}`, layar: `${innerWidth}x${innerHeight}`, aman: h.filter((x) => !x.masalah && !x.zoom).length, sisanya: Object.entries(h.filter((x) => x.masalah || x.zoom).reduce((o, { nama, ...x }) => { const k = JSON.stringify(x); (o[k] ??= []).push(nama); return o; }, {})).map(([k, n]) => `${n.length > 3 ? `${n.length} layar, mis. ${n[0]}` : n.join(', ')}: ${k.slice(0, 260)}`), pusaka: store.pusaka.length };
}
