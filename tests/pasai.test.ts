import assert from 'node:assert/strict';
import test from 'node:test';
import { AJIAN, ENEMIES, GENTA, HADIAH, KEBAL, WARISAN, type EnemyKind } from '../src/game/data.ts';
import { DIALOG } from '../src/game/lore.ts';
import { STAGES, URUT } from '../src/game/stages.ts';
import { World, idleCmd, type Cmd, type Ev } from '../src/game/world.ts';
import type { PusakaId } from '../src/gfx/keris.ts';

const DT = 1 / 120;
const jalan = (w: World, detik: number, cmd: (i: number) => Cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
/** Bandar Pasai dengan musuh yang diam, menunggu diperintah. */
const bandar = (pusaka: PusakaId, ...musuh: [EnemyKind, number][]) => {
  const w = new World('pasai', undefined, 4, pusaka === 'lurus' ? [] : [pusaka]); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 800, x1: 2600 }; w.p.x = 1500; w.p.y = w.floor(1500); w.p.face = 1; w.p.inv = 1e9;
  for (const [k, dx] of musuh) { w.spawn({ k, dx }, 1500); const e = w.foes.at(-1)!; e.x = 1500 + dx; e.y = w.floor(e.x); e.st = 'rest'; e.t = 0; e.cd = 1e9; e.hp = e.max = 1e5; } w.events = []; return w;
};
const bilah = { kb: 60, lift: 0, heavy: false, stop: 0, launcher: false, blade: true };
const luka = (w: World, i = 0) => { const e = w.foes[i]!, h = e.hp; e.poise = 1e9; e.kesal = 0; w.strikeFoe(e, 40, 1, bilah); return h - e.hp; };

test('babak Samudra Pasai ada di antara Singhasari dan Majapahit, dengan naskah yang lengkap', () => {
  const i = URUT.indexOf('pasai'); assert.deepEqual(URUT.slice(i - 1, i + 2), ['singhasari', 'pasai', 'majapahit']);
  const s = STAGES.pasai; assert.equal(s.boss!.k, 'beraim'); assert.equal(HADIAH.beraim, 'rencong'); assert.equal(WARISAN.beraim, 16);
  for (const id of [s.intro, s.boss!.before, s.boss!.mid, s.boss!.after, ...s.temu!.map((q) => q.dialog)]) assert.ok(id && DIALOG[id]?.length, String(id));
  const galak = (id: (typeof URUT)[number]) => new World(id, undefined, 1).galak; assert.ok(galak('pasai') > galak('singhasari')); assert.ok(galak('majapahit') > galak('pasai'));
  assert.deepEqual(URUT.map((id) => STAGES[id].no).slice(0, 6), ['Babak I', 'Babak II', 'Babak III', 'Babak IV', 'Babak V', 'Babak VI']);
});

test('ilmu kebal menahan bilah biasa, sedangkan rencong menembus dan mengikisnya', () => {
  const lain = bandar('trisula', ['beraim', 300]), penuh = luka(lain); lain.foes[0]!.kulit = KEBAL.lama; const tahan = luka(lain);
  assert.ok(tahan < penuh * 0.5 && tahan > 0, `${tahan} dari ${penuh}`); assert.ok(lain.events.some((e) => e.type === 'kebal' && e.apa === 'tahan')); assert.equal(lain.foes[0]!.kulit, KEBAL.lama);
  const w = bandar('rencong', ['beraim', 300]), biasa = luka(w); w.foes[0]!.kulit = KEBAL.lama; const tembus = luka(w);
  assert.ok(tembus >= biasa * 0.9, `${tembus} dari ${biasa}`); assert.ok(w.foes[0]!.kulit < KEBAL.lama);
  for (let i = 0; i < 20 && w.foes[0]!.kulit > 0; i++) luka(w); assert.equal(w.foes[0]!.kulit, 0); assert.ok(w.events.some((e) => e.type === 'kebal' && e.apa === 'pecah'));
});

test('Brajamusti memecahkan ilmu kebal, dan ilmunya padam sendiri', () => {
  const w = bandar('trisula', ['beraim', 200]), e = w.foes[0]!; e.kulit = KEBAL.lama; w.strikeFoe(e, 20, 1, { ...bilah, blade: false, ajian: 2 });
  assert.equal(e.kulit, 0); assert.ok(w.events.some((x) => x.type === 'kebal' && x.apa === 'pecah')); assert.equal(e.st, 'stun');
  const q = bandar('trisula', ['beraim', 900]); q.foes[0]!.kulit = KEBAL.lama; jalan(q, KEBAL.lama + 0.2); assert.equal(q.foes[0]!.kulit, 0);
});

test('Genta Donya jatuh di depan, berdentang tiga kali, dan hanya mengenai yang mendengarnya', () => {
  const w = bandar('lurus', ['hulubalang', GENTA.jauh], ['hulubalang', GENTA.jauh + GENTA.gaung - 60], ['hulubalang', GENTA.jauh + GENTA.gaung + 420]), hp = w.foes.map((e) => e.hp); w.p.energy = 100; w.ajian.add(16);
  const ev = jalan(w, AJIAN[16].at + GENTA.jatuh + GENTA.dentang * GENTA.jeda + 0.2, (i) => ({ ...idleCmd(), ajian: i ? 0 : 16 })), [a, b, c] = w.foes;
  assert.equal(ev.filter((x) => x.type === 'genta').length, 1); assert.equal(ev.filter((x) => x.type === 'dentang').length, GENTA.dentang);
  const susut = [a!, b!, c!].map((e, i) => hp[i]! - e.hp); assert.ok(susut[0]! > susut[1]! && susut[1]! > 0, susut.join(', ')); assert.equal(susut[2], 0);
});

test('Nahrasiyah meminjamkan rencong, dan Tun Beraim Bapa menyerahkannya bersama Genta Donya', () => {
  const w = new World('pasai', undefined, 1, ['trisula']), temu = STAGES.pasai.temu![0]!; w.started = true; w.enc = 99; w.p.x = temu.x; w.p.inv = 1e9; const ev = jalan(w, 0.3);
  assert.ok(ev.some((x) => x.type === 'dialog' && x.id === temu.dialog)); assert.equal(w.p.keris, 'rencong'); assert.ok(!w.ajian.has(16));
  w.p.x = STAGES.pasai.boss!.x; jalan(w, 0.2); w.strikeFoe(w.boss!, 1e6, 1, { ...bilah, heavy: true }); const akhir = jalan(w, 4);
  assert.ok(akhir.some((x) => x.type === 'hadiah' && x.pusaka === 'rencong')); assert.ok(akhir.some((x) => x.type === 'warisan' && x.ajian === 16));
});

test('Tun Beraim Bapa menyalakan kebal, menjatuhkan genta, dan memanggil laskar', () => {
  for (const act of ['kebal', 'genta', 'laskar'] as const) {
    const w = bandar('lurus'); w.bossOn = true; w.spawn({ k: 'beraim', dx: 420 }, 1500); const e = w.foes[0]!; e.st = 'cast'; e.t = 0; e.act = act; e.count = 0; e.hitDone = false;
    let ada = false; for (let i = 0; i < 3 / DT; i++) { w.step(DT, idleCmd()); ada ||= act === 'kebal' ? e.kulit > 0 : act === 'laskar' ? w.foes.some((f) => f !== e && ENEMIES[f.kind] && !f.def.boss) : w.events.some((x) => x.type === 'genta' && x.foe); w.events = []; }
    assert.ok(ada, act);
  }
});
