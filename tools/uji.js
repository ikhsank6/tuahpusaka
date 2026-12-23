// Pembantu uji di konsol peramban saat pengembangan: await import('/tools/uji.js')
const t = window.__tuah;
export const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
/** Jalankan sampai syarat terpenuhi; penjaga dibuat kebal supaya adegan tidak terputus. */
export async function sampai(f, ms = 9000) { const T = performance.now(); while (performance.now() - T < ms) { await tunggu(8); t.w.p.hp = 100; if (f(t.w)) return true; } return false; }
/** Masuk babak di posisi x dengan pusaka tertentu. */
export async function masuk(stage, x, pusaka = []) { t.store.settings.muted = true; t.store.pusaka = pusaka; t.enter(stage); await tunggu(120); if (x) { t.w.p.x = x; t.w.p.y = t.w.floor(x); } return t.w; }
/** Lompat ke tokoh: semua gelombang dianggap selesai, dialog pembuka dilewati. */
export async function tokoh(stage, pusaka = []) { const w = await masuk(stage, 0, pusaka), b = w.stage.boss; w.enc = w.stage.encounters.length; w.p.x = b.x - 60; w.p.y = w.floor(w.p.x); await tunggu(500); return w; }
/** Masuk pertarungan ke-`i`, langsung di gelombang ke-`g`. */
export async function laga(stage, i, g = 0, pusaka = [], ajian = [1]) {
  t.store.ajian = ajian; t.store.susun = t.input.susun = [...ajian, 1, 2, 3, 4].filter((q, n, a) => a.indexOf(q) === n).slice(0, 4); const w = await masuk(stage, 0, pusaka), e = w.stage.encounters[i]; w.enc = i; w.p.x = e.x - 100; w.p.y = w.floor(w.p.x); w.p.inv = 1e9; w.p.energy = 100;
  await sampai(() => w.arena); w.wave = g - 1; w.waveT = 0; w.pending = []; w.foes = []; await sampai(() => w.foes.length && w.foes[0].st !== 'spawn'); return w;
}
/** Hentikan gambar di bingkai terakhir; `lanjut()` menjalankannya lagi. */
export const diam = () => { t.R.frame = () => {}; }, lanjut = () => { delete t.R.frame; };
export const beku = (s = 8) => { t.w.hitstop = s; };
Object.assign(window, { tunggu, sampai, masuk, tokoh, laga, diam, lanjut, beku });
