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
/** Lembar kontak: potret arena tiap `jeda` md sebanyak `n`, disusun `kolom` ke samping dan ditempel di atas layar. `f` dipanggil sebelum tiap potret. */
export async function deret(n = 9, jeda = 250, kolom = 3, f = () => {}) {
  document.getElementById('deret')?.remove(); const g = document.createElement('canvas'), L = innerWidth, T = innerHeight, w = L / kolom, h = T / Math.ceil(n / kolom), c = g.getContext('2d'); g.id = 'deret'; g.width = L; g.height = T; g.style.cssText = 'position:fixed;left:0;top:0;z-index:99999';
  for (let i = 0; i < n; i++) { f(i); await tunggu(jeda); t.R.frame(t.w, 1e-4, false, 1); const s = document.getElementById('scene'), k = Math.max(w / s.width, h / s.height); c.save(); c.beginPath(); c.rect((i % kolom) * w, Math.floor(i / kolom) * h, w - 2, h - 2); c.clip(); c.drawImage(s, (i % kolom) * w + (w - s.width * k) / 2, Math.floor(i / kolom) * h + (h - s.height * k) / 2, s.width * k, s.height * k); c.restore(); }
  document.body.append(g);
}
Object.assign(window, { deret });
/** Lewati gerbang pembuka sampai halaman judul. */
export async function judul(hero = 'panji') { for (let i = 0; i < 80 && t.ui.top !== 'judul'; i++) { document.body.dispatchEvent(new PointerEvent('pointerup', { bubbles: true })); await tunggu(150); } await tunggu(1300); t.store.hero = hero; t.store.settings.muted = t.snd.muted = true; t.snd.apply(); }
/** Lewati percakapan yang sedang terbuka. */
export async function lewat(ms = 4000) { const T = performance.now(); while (performance.now() - T < ms && t.mode === 'talk') { t.input.onPause(); await tunggu(100); } }
/** Kalahkan tokoh babak ini lewat jalur sungguhan, berhenti di percakapan penutupnya. */
export async function tamatkan(stage, pusaka = []) {
  await tokoh(stage, pusaka); const w = t.w, o = { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: false }, T = performance.now(); let b;
  while (performance.now() - T < 40000 && !(b?.st === 'dead' && t.mode === 'talk')) { b ??= w.foes.find((e) => e.def.boss); if (t.mode === 'talk') await lewat(); w.p.inv = 1e9; w.p.hp = 100; if (b && t.mode === 'play' && b.st !== 'dead' && b.st !== 'cast' && !w.kebal(b)) w.strikeFoe(b, b.max * 0.2, 1, o); await tunggu(220); }
  return [t.mode, t.ui.top, b.def.name, b.st];
}
Object.assign(window, { judul, lewat, tamatkan });
