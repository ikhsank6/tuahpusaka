import '@fontsource/reggae-one/latin-400.css';
import '@fontsource/alegreya-sans/latin-400.css';
import '@fontsource/alegreya-sans/latin-400-italic.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/alegreya/latin-500.css';
import '@fontsource/alegreya/latin-500-italic.css';
import '@fontsource/noto-sans-javanese/javanese-600.css';
import '@fontsource/noto-sans-kawi/kawi-400.css';
import { Sound } from './core/audio.ts';
import { Input } from './core/input.ts';
import { SENTUH, kunciZoom, layar, layarPenuh, penuh, ukur } from './core/layar.ts';
import { AJIAN, BAJUL, GELAR, HADIAH, PENJAGA, PUSAKA, SEMUA_AJIAN, SUSUN_AWAL, WARISAN, genggaman, pasang, tempati, type AjianId } from './game/data.ts';
import { DIALOG, SORAK, SPEAKER, entry, type Line } from './game/lore.ts';
import { STAGES, URUT, ajianBabak, type StageId } from './game/stages.ts';
import { World, type Ev, type Save } from './game/world.ts';
import type { HeroId, Look } from './gfx/characters.ts';
import type { PusakaId } from './gfx/keris.ts';
import { Renderer } from './gfx/render.ts';
import { VH, VW } from './gfx/scenery.ts';
import { AKSARA, UI, type Host, type Result, type Settings } from './ui/ui.ts';

interface Run { time: number; taken: number; kills: number; deaths: number; combo: number }
interface Store { settings: Settings; hero: HeroId; stage: StageId; records: Partial<Record<StageId, string>>; pusaka: PusakaId[]; /** ajian yang sudah direbut */ ajian: AjianId[]; /** isi keempat kelopak */ susun: AjianId[]; /** ajian baru yang belum pernah dirapal */ coba: AjianId | null; best: number; seen: boolean; cont: { stage: StageId; save: Save; run: Run } | null }

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, KEY = 'tuah.v1', BUKA = new URLSearchParams(location.search).has('buka');
const store: Store = { settings: { vol: { music: 0.6, sfx: 0.8, voice: 1 }, shake: !calm, flash: !calm, muted: false }, hero: 'panji', stage: 'mataram', records: {}, pusaka: [], ajian: [1], susun: [...SUSUN_AWAL], coba: null, best: 0, seen: false, cont: null };
// Anjani dulu bernama Ratri; simpanan lama masih memakai nama itu.
try { const s = JSON.parse((localStorage.getItem(KEY) ?? 'null').replace('"hero":"ratri"', '"hero":"anjani"')) as Partial<Store> | null; if (s) { Object.assign(store, s, { settings: { ...store.settings, ...s.settings, vol: { ...store.settings.vol, ...s.settings?.vol } } }); if (!s.pusaka) store.pusaka = URUT.flatMap((id) => { const b = STAGES[id].boss; return b && store.records[id] ? [HADIAH[b.k]] : []; }); if (!s.ajian) store.ajian = [...new Set<AjianId>([1, ...URUT.flatMap((id) => (store.records[id] ? ajianBabak(id) : []))])]; if (store.cont && !STAGES[store.cont.stage]) store.cont = null;
  // Ajian yang baru ditambahkan pada babak yang sudah ditamatkan ikut diberikan.
  for (const id of URUT) { const b = STAGES[id].boss, a = b && WARISAN[b.k]; if (a && store.records[id] && !store.ajian.includes(a)) store.ajian.push(a); } } } catch { /* data rusak: mulai baru */ }
/** Babak terbuka berurutan mengikuti cerita, dan yang pernah tamat tetap terbuka walau ada babak baru disisipkan sebelumnya. `?buka` di alamat membuka semuanya untuk mencoba-coba. */
const terbuka = (id: StageId) => { const i = URUT.indexOf(id); return i === 0 || BUKA || URUT.slice(i - 1).some((q) => store.records[q]); };
if (!STAGES[store.stage] || !terbuka(store.stage)) store.stage = [...URUT].reverse().find(terbuka)!;
/** Ajian yang boleh dibawa masuk babak. */
const kuasa = () => (BUKA ? SEMUA_AJIAN : store.ajian);
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* mode privat */ } };

const canvas = document.getElementById('scene') as HTMLCanvasElement, input = new Input(), snd = new Sound(), R = new Renderer(canvas);
input.susun = store.susun;
let w = new World('mataram'), mode: 'title' | 'play' | 'talk' | 'pause' | 'end' = 'title', fade = 0, acc = 0, idle = 0, overT = 0, run: Run = { time: 0, taken: 0, kills: 0, deaths: 0, combo: 0 }, queue: { baris: Line; audio: string }[] = [], after: (() => void) | null = null, attempt = 0, baru: PusakaId | null = null, rebut: AjianId | null = null;
/** Babak terakhir dalam cerita. Sesudahnya penjaga bergelar Sakti Mandraguna dan mengenakan busana raja di judul dan di gelanggang. */
const TAMAT: StageId = 'medang', busana = () => (store.pusaka.includes('mahkota') ? 'raja' as const : undefined);
const fresh = (): Run => ({ time: 0, taken: 0, kills: 0, deaths: 0, combo: 0 });
let balasSampai = 0;

const host: Host = {
  get settings() { return store.settings; }, get hero() { return store.hero; }, set hero(v) { store.hero = v; }, get stage() { return store.stage; }, set stage(v) { store.stage = v; }, get records() { return store.records; }, get pusaka() { return store.pusaka; }, terbuka, ajian: () => (mode === 'title' ? kuasa() : [...w.ajian]), get busana() { return busana(); }, pasang(i, id) { store.susun = input.susun = pasang(store.susun, i, id); persist(); snd.siapkan(`${store.hero}-aji${id}`); }, suara: (n) => snd.say(n),
  canContinue: () => (store.cont ? STAGES[store.cont.stage].name : null),
  changed() { apply(); persist(); if (mode === 'title') R.begin(w, store.hero, busana()); }, start() { if (ui.beralih) return; if (SENTUH) void layarPenuh(); ui.adegan(() => { store.cont = null; run = fresh(); enter(store.stage); }); }, resume() { if (mode === 'pause') { if (SENTUH) void layarPenuh(); go('play'); } },
  retry() {
    if (ui.beralih) return;
    if (SENTUH) void layarPenuh();
    const c = store.cont;
    if (!c) { run = fresh(); enter(store.stage); return; }
    run = mode === 'pause' ? totalRun() : c.run;
    store.cont = { ...c, run };
    if (mode === 'title') ui.adegan(() => enter(c.stage, c.save));
    else enter(c.stage, c.save);
  },
  quit() { ui.adegan(title); }, dirikan() { ui.adegan(() => { R.focus = null; snd.hush(); snd.siapkan(...rekaman('pendirian')); ui.penobatan(DIALOG.pendirian!); }); }, advance, skip() { queue = []; snd.hush(); done(); }, next(id) { ui.adegan(() => { store.stage = id; store.cont = null; run = fresh(); enter(id); }); }, tap() { void snd.unlock(); snd.sfx('tap'); }, pukul: (x, gain, laju) => snd.sfx('gong', x, gain, laju), bunyi: (nama, x, gain, laju) => snd.sfx(nama, x, gain, laju), kipas: () => snd.sfx('dash', 0, 0.5, 0.7),
};
const ui = new UI(host, input);

function apply() { snd.vol = store.settings.vol; snd.muted = store.settings.muted; snd.apply(); R.opt = { shake: store.settings.shake, flash: store.settings.flash }; }
function go(m: typeof mode) { mode = m; naik(); input.live = m === 'play'; if (m === 'play') { input.clear(); ui.set(); } ui.play(m === 'play' || m === 'talk' || m === 'pause', m !== 'play'); ui.hud.style.visibility = m === 'play' || m === 'pause' ? '' : 'hidden'; }
/** Dunia digeser naik saat bercakap, memberi tempat lembar dialog. */
function naik() { R.angkat = mode === 'talk' ? (layar.H <= 560 ? 190 : 150) : 0; if (mode === 'title') R.focus = { x: layar.H <= 560 ? 560 : 620, z: 1.24 }; }
function title(opening = false) { w = new World('gelanggang'); w.stage = { ...w.stage, keraton: true, platforms: [], stones: [], length: 2400 }; w.started = true; w.p.x = 760; w.p.y = w.floor(760); w.p.keris = genggaman(store.pusaka); R.begin(w, store.hero, busana()); go('title'); R.cam.x = R.focus!.x; R.cam.z = R.focus!.z; R.cam.y = R.angkat - 20; ui.play(false); ui.set('judul'); if (!opening) snd.playMusic('lirih'); snd.ambience('hutan'); fade = 0; persist(); }
function enter(id: StageId, from?: Save) {
  store.stage = id; w = new World(id, from, 7 + attempt++ * 31, store.pusaka, kuasa()); baru = rebut = null; snd.hush(); R.focus = null; R.begin(w, store.hero, w.stage.endless ? busana() : undefined); ui.reset(); overT = 0; idle = 0; fade = 0; acc = 0; queue = []; after = null;
  balasSampai = 0;
  snd.playMusic(id === 'gelanggang' ? 'tarung' : 'lirih'); snd.ambience({ mataram: 'malam', pamenang: 'hutan', tumapel: 'hujan', kediri: 'hutan', singhasari: 'laut', majapahit: 'hutan', sancang: 'hutan', santang: 'hutan', parangwesi: 'malam', sela: 'hutan', sriwijaya: 'laut', pasai: 'laut', demak: 'laut', jipang: 'malam', mentaok: 'malam', merapi: 'kawah', medang: 'laut', gelanggang: '' }[id]); persist(); go('play'); card(); snd.siapkan(...store.susun.map((n) => `${store.hero}-aji${n}`), ...(id === 'merapi' ? Object.keys(SORAK) : []));
  snd.siapkanLaga(...store.susun.filter(n => w.ajian.has(n)));
}
/** Ajian baru menempati kelopak yang masih kosong. Bila keempatnya terisi, pemain sendiri yang memilih apa yang ditukar. */
function terima(id: AjianId) { if (store.ajian.includes(id)) return; const s = tempati(store.susun, new Set(store.ajian), id); store.ajian.push(id); store.coba = id; if (s) store.susun = input.susun = s; persist(); snd.siapkan(`${store.hero}-aji${id}`); }
function card() { const s = w.stage; ui.news(s.name, `${s.no}. ${s.sub}`, AKSARA[s.id]); }
/** Salinan statistik sampai langkah ini, tanpa menghitung ulang saat percobaan diteruskan. */
function totalRun(deaths = run.deaths): Run {
  return { time: run.time + w.time, taken: run.taken + w.taken, kills: run.kills + w.kills, deaths, combo: Math.max(run.combo, w.maxCombo) };
}
function simpanTitik(statistik: Run) {
  store.cont = { stage: w.stage.id, save: w.save(), run: statistik };
  persist();
}

/** Nama rekaman satu percakapan untuk penjaga yang sedang dimainkan. */
const namaRekaman = (id: string, i: number, l: Line) => l.who === 'hero' ? `${store.hero}-${id}-${i}` : `${id}-${i}`;
const rekaman = (id: string) => DIALOG[id]!.map((l, i) => namaRekaman(id, i, l));
function talk(id: string) {
  const awal = id === 'bandungBefore' && !w.lesungDipukul ? 'bandungTanpaLesung'
    : id === 'sutaBefore' && w.p.keris !== 'kober' ? 'sutaPusakaLain' : id;
  const daftar = DIALOG[id]!.map((l, i) => {
    const sumber = i === 0 ? awal : id, baris = i === 0 ? DIALOG[awal]![0]! : l;
    return { baris, audio: namaRekaman(sumber, i, baris) };
  });
  ui.hapusCatatan();
  snd.hush();
  snd.siapkan(...daftar.map(q => q.audio));
  queue.push(...daftar);
  if (mode !== 'talk') { go('talk'); speak(); }
}
function speak() { const q = queue[0]; if (!q) { done(); return; } ui.say(q.baris); snd.say(q.audio); }
function advance() { if (!queue.length) return; if (!ui.typed) { ui.finish(); return; } snd.hush(); queue.shift(); speak(); }
function done() { if (mode !== 'talk') return; const f = after; after = null; if (f) f(); else go('play'); }

/** Ucapan yang lewat sebagai catatan: narator, isi hati penjaga, atau seruan tokoh di tengah laga. */
function narasi(id: string) { snd.siapkan(...rekaman(id)); ui.catat(...DIALOG[id]!.map((l, i) => ({ teks: l.text, judul: l.who === 'hero' ? PENJAGA[store.hero] : SPEAKER[l.who], suara: namaRekaman(id, i, l) }))); }
function finish() {
  run = totalRun(); const s = w.stage, m = Math.floor(run.time / 60), sec = Math.floor(run.time % 60), empu = !run.deaths && run.taken < 60 && run.combo >= 25, dekar = run.deaths <= 1 && run.taken < 180;
  const rank = empu ? 'Empu' : dekar ? 'Pendekar' : 'Murid', note = empu ? 'Tanpa rebah, nyaris tanpa luka.' : dekar ? 'Gelar Empu menunggu: tanpa rebah, luka di bawah 60, kombo 25.' : 'Gelar Pendekar menunggu: rebah paling banyak sekali, luka di bawah 180.';
  const syarat = [{ nama: 'Tanpa rebah', nilai: String(run.deaths), ya: !run.deaths }, { nama: 'Luka di bawah 60', nilai: String(Math.round(run.taken)), ya: run.taken < 60 }, { nama: 'Kombo 25', nilai: String(run.combo), ya: run.combo >= 25 }];
  const tamat = s.id === TAMAT, r: Result = { rank: tamat ? GELAR : rank, aksara: tamat ? 'ꦱꦏ꧀ꦠꦶꦩꦤ꧀ꦢꦿꦒꦸꦤ' : { Empu: 'ꦲꦼꦩ꧀ꦥꦸ', Pendekar: 'ꦥꦼꦤ꧀ꦝꦼꦏꦂ', Murid: 'ꦩꦸꦫꦶꦢ꧀' }[rank], note: tamat ? `Kau bertarung seperti seorang ${rank}.` : note, next: URUT[URUT.indexOf(s.id) + 1] ?? null, tamat, hadiah: baru, ajian: rebut, muat: !rebut || store.susun.includes(rebut), syarat, catat: `${run.kills} musuh dikalahkan dalam ${m ? `${m} menit ` : ''}${sec} detik.` };
  const old = ['Murid', 'Pendekar', 'Empu'], prev = store.records[s.id]; if (!prev || old.indexOf(rank) > old.indexOf(prev)) store.records[s.id] = tamat ? GELAR : rank; store.cont = null; persist(); go('end'); const tutup = () => ui.end(false, r); if (baru) ui.bukaPeti(baru, w.tingkat, tutup); else tutup();
}
function fallen() { run = totalRun(run.deaths + 1); if (w.stage.endless) { store.best = Math.max(store.best, w.endlessN); store.records.gelanggang = `Gelombang ${store.best}`; store.cont = null; persist(); go('end'); ui.endless(w.endlessN, store.best); } else { simpanTitik(run); go('end'); ui.end(true, null); } }

function onEvent(e: Ev) {
  R.event(e, w); snd.event(e, w, R.cam.x, store.hero);
  if (e.type === 'dialog') { const last = e.id === w.stage.boss?.after; if (last) after = finish; talk(e.id); }
  else if (e.type === 'narasi') narasi(e.id);
  else if (e.type === 'lore') { const k = entry(e.id); if (e.unlock) { terima(e.unlock); ui.hapusCatatan(); } ui.catat({ judul: e.unlock ? `Ajian ${AJIAN[e.unlock].name} kini milikmu` : k.name, teks: k.singkat ?? k.play, ajian: e.unlock, pusaka: k.pusaka, suara: `kitab-${e.id}` }); }
  else if (e.type === 'hadiah') { if (!store.pusaka.includes(e.pusaka)) { store.pusaka.push(e.pusaka); baru = e.pusaka; persist(); } }
  else if (e.type === 'pinjam') { const k = PUSAKA[e.pusaka]; ui.catat({ judul: `${k.name} dipinjamkan`, teks: k.desc, pusaka: e.pusaka }); }
  else if (e.type === 'warisan') { if (!store.ajian.includes(e.ajian)) { terima(e.ajian); rebut = e.ajian; } }
  else if (e.type === 'cast') { ui.hapusUmpanAjian(); if (e.ajian === store.coba) { store.coba = null; persist(); } }
  else if (e.type === 'fizzle' && e.sebab) ui.gagalAjian(e.sebab);
  else if (e.type === 'dodge' && w.stage.id === 'mataram' && w.enc === 0 && w.arena) balasSampai = w.time + 1.35;
  else if (e.type === 'hit' && !e.ajian && balasSampai) balasSampai = 0;
  else if (e.type === 'punggawa') { if (!e.tumbang) { snd.playMusic('bos'); ui.news(e.arwah ? 'Arwah' : 'Punggawa', e.arwah ? 'Dibangkitkan Mak Lampir' : e.jaga ? 'Penjaga sebuah ajian' : w.stage.endless ? 'Ia kembali' : 'Tukang jagal sang raja'); } else snd.playMusic('tarung'); }
  else if (e.type === 'kepung') ui.news(e.on ? 'Kepungan' : 'Kepungan patah', e.on ? 'Bertahanlah sampai bilahnya habis' : 'Yang tersisa tercerai ke dalam hutan');
  else if (e.type === 'arena') { snd.playMusic(e.on ? (w.bossOn ? 'bos' : 'tarung') : w.stage.endless ? 'tarung' : 'lirih'); if (e.on && !w.stage.endless) simpanTitik(totalRun()); if (!e.on) { if (!w.stage.encounters[w.enc - 1]?.tahan) ui.news('Jalan terbuka'); store.seen = true; } }
  else if (e.type === 'heal') diminum = true; else if (e.type === 'wave') ui.news(`Gelombang ${e.n}`); else if (e.type === 'dead') overT = 1.5; else if (e.type === 'kill' && e.kind in HADIAH) snd.playMusic('lirih');
}

/** Petunjuk kendi hanya muncul sampai ramuan pertama diminum. */
let diminum = false;
function hint(): string {
  if (w.over || w.p.st === 'down') return '';
  const sentuh = input.device === 'touch', pad = input.device === 'pad', g = ui.ikon.bind(ui), K = (k: string) => `<kbd>${k}</kbd>`;
  const ganti = sentuh ? g('ganti') : K(pad ? 'Y' : 'Q'), serang = sentuh ? g('serang') : K(pad ? 'X' : 'J');
  const hindar = sentuh ? g('hindar') : K(pad ? 'B' : 'L'), bawah = sentuh ? 'Tuas ke bawah' : pad ? 'Stik ke bawah' : K('S');
  const tombolAjian = (i: number) => sentuh ? 'Sentuh kelopak yang menyala' : pad ? `LB + ${'XABY'[i]}` : K(String(i + 1));
  const id = w.stage.id, bos = w.boss;

  if (bos?.def === BAJUL && bos.st === 'cast' && bos.act === 'selam') {
    if (bos.anim === 'kneel') return `Buaya kehabisan napas. ${serang} sekarang!`;
    if (bos.anim === 'selam') return w.marks.some(m => m.kind === 'moncong' && m.t >= 0 && m.t < m.dur)
      ? 'Keluar dari lingkaran merah!'
      : 'Buaya memburu dari bawah. Terus bergerak.';
  }
  if (bos?.act === 'balasPlered' && bos.st === 'wind') return `Tombak akan menyapu ke depan. ${hindar} saat tombak mendekat.`;
  if (bos?.act === 'balasPlered' && bos.st === 'rest' && !bos.count) return `Sapuan luput. ${serang} saat tombaknya turun!`;
  if (bos?.st === 'cast' && bos.act === 'tangkis') return `Ia menangkis. Tahan tebasan atau gunakan ${hindar} untuk lewat ke belakang.`;
  if (bos?.kind === 'jayabaya' && bos.st === 'cast' && bos.act === 'ramal') return 'Kilat jatuh di tempat yang sedang kautuju. Berbalik atau berhenti.';
  if (bos?.kind === 'arga' && bos.st === 'cast' && bos.act === 'sabda' && bos.hitDone) return 'Menjauh dari pusat pusaran sebelum meledak.';
  if (id === 'pasai' && bos && bos.kulit > 0 && w.p.keris !== 'rencong') {
    return w.keris.includes('rencong') ? `Kulitnya kebal. Pakai ${ganti} untuk beralih ke Rencong Pasai.` : 'Kulitnya kebal. Gunakan ajian atau tunggu kilau kulitnya padam.';
  }
  if (w.fajar <= 0 && w.lesung.some((l) => l.cd <= 0 && Math.abs(l.x - w.p.x) < 460) && w.foes.some((f) => (f.kind === 'jin' || f.kind === 'bandung') && f.st !== 'dead')) {
    const sasaran = bos?.kind === 'bandung' ? 'Bandung terhuyung saat fajar.' : 'Jin takut fajar.';
    return `Tebas lesung sampai ayam berkokok. ${sasaran}`;
  }
  if (!diminum && w.ramuan.length && w.p.hp < w.p.maxHp) return 'Lewati kendi ramuan untuk memulihkan nyawa. Hanya ada satu sebelum tiap tokoh.';
  const c = store.coba, i = c ? store.susun.indexOf(c) : -1;
  if (c && w.foes.length && !w.foes.some((f) => f.st === 'rontek')) {
    const a = AJIAN[c];
    if (i < 0) return `${a.name} belum kaubawa. Taruh lewat Jeda, lalu Ajian.`;
    if (w.p.energy >= a.cost && (!a.pelindung || !w.jedaPelindung)) return `${tombolAjian(i)} untuk ${a.name}. ${a.hint}.`;
  }
  if (w.lawan || w.foes.some((f) => f.st === 'rontek')) return '';
  if (id === 'demak' && w.meriam.some((m) => m.cd <= 0 && m.sumbu <= 0 && Math.abs(m.x - w.p.x) < 420) && w.foes.some((f) => f.st !== 'dead')) return 'Tebas meriam dua kali. Pelurunya menyapu ke arah hadapmu.';
  if (id === 'demak' && w.enc <= 1 && w.foes.some((f) => f.kind === 'bedil' && f.st !== 'dead')) return `Peluru bedil lurus. ${bawah} untuk merunduk, atau lompati peluru.`;
  if (id !== 'mataram') return w.keris.length > 1 && w.enc === 0 && w.p.x > 700 && !w.arena ? `${ganti} menukar pusaka` : '';
  if (w.enc > 1) return '';
  if (!w.arena) {
    if (w.enc > 0) return '';
    if (w.p.x < 380) {
      const jalan = sentuh ? 'Geser tuas' : pad ? 'Stik kiri' : `${K('A')} ${K('D')}`;
      return `${jalan} untuk berjalan, ${sentuh ? g('lompat') : K(pad ? 'A' : 'Spasi')} melompat`;
    }
    return `${bawah} untuk menunduk, ${hindar} berguling`;
  }
  if (w.enc === 0) {
    if (w.time < balasSampai) return `Hindaran pas. ${serang} untuk membalas!`;
    if (w.foes.some(e => e.st === 'wind' && Math.abs(e.x - w.p.x) < 240)) return `Musuh bersiap. ${hindar} saat tebasan mendekat.`;
    return w.wave <= 0 ? `${serang} menebas. Tekan beruntun sampai empat kali.` : `${hindar} tepat sebelum kena untuk memperlambat lawan.`;
  }
  if (w.wave <= 0) {
    const api = input.susun.indexOf(1);
    return `Tenaga terisi dari tebasan. ${api < 0 ? 'Kelopak menyala saat ajian siap.' : `${tombolAjian(api)} untuk Segara Geni.`}`;
  }
  return `${sentuh ? `Tuas ke atas, lalu ${serang}` : pad ? 'Atas + X' : K('H')} mengangkat musuh ke udara.`;
}

function jeda() { go('pause'); ui.set('jeda'); }
input.onPause = () => { if (mode === 'play' && w.cutin > 0) return; if (mode === 'play' && !w.over) jeda(); else if (mode === 'talk') host.skip(); else if (ui.top === 'peti') ui.terusPeti(); else if (ui.top === 'penobatan') ui.terusNobat(); else if (ui.back()) { /* kembali satu layar */ } else if (mode === 'pause') go('play'); };
input.onMute = () => { store.settings.muted = !store.settings.muted; apply(); persist(); const b = document.querySelector<HTMLInputElement>('#atur [name=muted]'); if (b) b.checked = store.settings.muted; };
addEventListener('pointerdown', (e) => { if (ui.beralih) return; if (e.pointerType === 'touch') { input.device = 'touch'; if (mode === 'play') ui.play(true); } void snd.unlock(); }, { capture: true }); addEventListener('keydown', () => { void snd.unlock(); });
addEventListener('pointerup', e => { if (e.pointerType === 'touch') void snd.unlock(); });
document.addEventListener('visibilitychange', () => { snd.sleep(document.hidden); if (document.hidden && mode === 'play' && !w.over) jeda(); });

let quality = 1;
function layout() {
  ukur(); if (layar.pembuka) return; const { W, H } = layar; let x = 0, cw = W; if (W / H > 2.6) { cw = Math.round(H * 2.6); x = (W - cw) >> 1; } // hanya monitor sangat lebar yang disisakan tepinya
  Object.assign(canvas.style, { left: `${x}px`, top: '0', width: `${cw}px`, height: `${H}px` }); ui.layout(x, 0, cw, H); R.view = Math.min(1, cw / (H * VW / VH)); if (R.resize(Math.max(cw, H * VW / VH) * Math.min(devicePixelRatio, 2) * quality)) R.rebuild(w);
}
let rt = 0; addEventListener('keydown', (e) => { if (!ui.beralih && !layar.pembuka && e.code === 'KeyF' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) void layarPenuh(!penuh()); }); document.addEventListener('fullscreenchange', () => { const b = document.querySelector<HTMLInputElement>('#atur [name=penuh]'); if (b) b.checked = penuh(); layout(); });
addEventListener('resize', () => { clearTimeout(rt); rt = window.setTimeout(layout, 120); });

let prev = 0, slowN = 0;
function frame(now: number) {
  requestAnimationFrame(frame); const raw = (now - prev) / 1000, dt = Math.min(0.05, raw); prev = now; input.poll();
  if (raw < 0.2) slowN = raw > 0.024 ? slowN + 1 : Math.max(0, slowN - 0.5); if (slowN > 90 && quality > 0.6) { slowN = 0; quality -= 0.2; layout(); }
  if (mode === 'play' && !ui.beralih) {
    acc += dt;
    // Baca tombol sekali per langkah agar ketukan tidak hilang pada layar di atas 120 Hz.
    while (acc >= 1 / 120 && mode === 'play') {
      acc -= 1 / 120; w.step(1 / 120, input.read());
      const ev = w.events; w.events = []; for (const e of ev) onEvent(e);
    }
    R.angkatTombol = input.device === 'touch' ? ui.lukis('serang') : input.device === 'pad' ? 'Atas + X' : 'H'; if (w.over === 'dead' && mode === 'play' && (overT -= dt) <= 0) fallen(); idle = w.arena || Math.abs(w.p.vx) > 40 || w.over ? 0 : idle + dt; ui.update(w, dt, hint(), idle > 2.6 || (!w.arena && w.enc > 0 && idle > 0.9), R.namaJurus);
  } else if (mode === 'title') { w.p.animT += dt; w.p.anim = 'idle'; w.p.inv = 0; }
  if (mode === 'talk') { w.p.animT += dt; for (const f of w.foes) f.animT += dt; const look: Look = { keris: w.p.keris, mood: 'calm', power: 0.4, seam: 0 }; ui.talk(dt, snd.speaking ? snd.level() : 0, look); }
  ui.tick(dt); fade = Math.min(1, fade + dt * 1.8); R.sentuh = input.device === 'touch'; if (mode !== 'pause' && mode !== 'end' && ui.top !== 'pilih' && ui.top !== 'kitab' && ui.top !== 'muat') R.frame(w, dt, mode === 'play', fade);
}

/** Pembuka: gerbang kerajaan tertutup selama memuat, terbuka ketika siap, lalu menunggu sentuhan atau tombol apa pun. */
async function boot() {
  layar.pembuka = true; input.kunci(true); kunciZoom(); ukur(); if (SENTUH) input.device = 'touch'; ui.set('muat'); apply();
  let siap = false, masuk = () => {};
  const ditekan = new Promise<void>((r) => { masuk = r; });
  const bangun = () => { void snd.unlock(); masuk(); };
  const lompat = (e: Event) => {
    if (!siap || (e instanceof KeyboardEvent && e.repeat)) return;
    if (e instanceof KeyboardEvent) input.device = 'keys';
    if (SENTUH) void layarPenuh();
    bangun();
  };
  addEventListener('pointerup', lompat); addEventListener('keydown', lompat); await Promise.all([document.fonts.load('40px "Reggae One"', 'Tuah'), document.fonts.load('600 40px "Noto Sans Javanese"', 'ꦠꦸꦮꦃ'), document.fonts.load('700 20px "Alegreya Sans"')]);
  const mulai = performance.now(), gambar = () => { if (ui.top !== 'muat') return; input.poll(siap && !ui.beralih ? bangun : undefined); const t = calm ? 9 : (performance.now() - mulai) / 1000; ui.pembuka(t, siap); ui.logo(Math.min(1, Math.max(0, (t - 1.1) / 1.7))); requestAnimationFrame(gambar); }; gambar();
  await Promise.all([document.fonts.load('20px "Alegreya Sans"'), document.fonts.load('500 20px "Alegreya"'), document.fonts.load('italic 500 20px "Alegreya"'), document.fonts.load('15px "Noto Sans Kawi"', String.fromCodePoint(0x11f31)), snd.load(import.meta.env.BASE_URL, (n, all) => ui.loading(`Memuat suara, ${n} dari ${all}`)), snd.daftarSuara(import.meta.env.BASE_URL), new Promise((r) => setTimeout(r, calm ? 0 : 2900))]);
  snd.playMusic(snd.have.has('intro') ? 'intro' : 'lirih');
  if (!document.hidden) void snd.unlock();
  siap = true; ui.loading(SENTUH ? 'Sentuh untuk masuk' : 'Tekan tombol untuk masuk · Gamepad A atau Start', true); await ditekan;
  removeEventListener('pointerup', lompat); removeEventListener('keydown', lompat); ui.adegan(() => { layar.pembuka = false; ui.tutupPembuka(); layout(); title(true); }); requestAnimationFrame((n) => { prev = n; requestAnimationFrame(frame); });
}
if (import.meta.env.DEV) Object.assign(window, { __tuah: { get w() { return w; }, set w(v) { w = v; }, R, ui, snd, input, store, enter, title, onEvent, get mode() { return mode; }, get quality() { return quality; } } });
void boot();
