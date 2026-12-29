import assert from 'node:assert/strict';
import test from 'node:test';
import { AJIAN, HADIAH, MERIAM, PANAH, WAJA, WARISAN, type EnemyKind } from '../src/game/data.ts';
import { DIALOG } from '../src/game/lore.ts';
import { STAGES, URUT } from '../src/game/stages.ts';
import { World, idleCmd, type Cmd, type Ev } from '../src/game/world.ts';
import type { PusakaId } from '../src/gfx/keris.ts';

const DT = 1 / 120;
const jalan = (w: World, detik: number, cmd: (i: number) => Cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
/** Bandar dengan musuh yang diam, menunggu diperintah. */
const bandar = (pusaka: PusakaId, ...musuh: [EnemyKind, number][]) => {
  const w = new World('demak', undefined, 4, pusaka === 'lurus' ? [] : [pusaka]); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 800, x1: 2600 }; w.p.x = 1500; w.p.y = w.floor(1500);
  for (const [k, dx] of musuh) { w.spawn({ k, dx }, 1500); const e = w.foes.at(-1)!; e.x = 1500 + dx; e.y = w.floor(e.x); e.st = 'rest'; e.t = 0; e.cd = 1e9; } w.events = []; return w;
};

test('babak Demak ada di antara Sancang dan Jipang', () => {
  assert.deepEqual(URUT.slice(URUT.indexOf('santang'), URUT.indexOf('santang') + 5), ['santang', 'parangwesi', 'demak', 'sela', 'jipang']);
  assert.equal(STAGES.demak.boss!.k, 'kapitan'); assert.equal(HADIAH.kapitan, 'nagasasra'); assert.equal(WARISAN.kapitan, 14);
  const galak = (id: (typeof URUT)[number]) => new World(id, undefined, 1).galak;
  assert.ok(galak('demak') > galak('sancang')); assert.ok(galak('jipang') > galak('demak'));
  for (const q of STAGES.demak.temu!) assert.ok(DIALOG[q.dialog]);
});

test('peluru bedil setinggi dada ditunduki, setinggi lutut dilompati', () => {
  const kena = (tinggi: number, cmd: (i: number) => Cmd) => { const w = bandar('lurus'); w.p.inv = 0; w.shots.push({ id: 900, kind: 'panah', x: w.p.x + 300, y: w.floor(w.p.x) - tinggi, vx: -1000, vy: 0, t: 0, life: 2, foe: true, dmg: 10, hit: new Set(), hp: 0, dist: 0, peluru: true }); jalan(w, 0.6, cmd); return 100 - w.p.hp; };
  assert.ok(kena(PANAH.dada, idleCmd) > 0); assert.ok(kena(PANAH.lutut, idleCmd) > 0);
  assert.equal(kena(PANAH.dada, () => ({ ...idleCmd(), down: true })), 0);
  assert.equal(kena(PANAH.lutut, (i) => ({ ...idleCmd(), jump: i === 2, jumpHeld: i >= 2 })), 0);
});

test('serdadu bedil menjaga jarak lalu menembak', () => {
  const w = bandar('lurus', ['bedil', 430]), e = w.foes[0]!; e.cd = 0; w.p.inv = 1e9; const ev = jalan(w, 4);
  assert.ok(ev.some((x) => x.type === 'letus'), 'tidak pernah menembak'); assert.ok(Math.abs(e.x - w.p.x) > 220, `bedil merapat sampai ${Math.round(Math.abs(e.x - w.p.x))}`);
});

test('dua tebasan menyulut meriam, pelurunya menyapu barisan, lalu meriam didinginkan', () => {
  const w = bandar('lurus', ['begal', 500], ['begal', 700]), [a, b] = w.foes, x = STAGES.demak.meriam![0]!; w.p.inv = 1e9;
  w.arena = { x0: x - 700, x1: x + 1100 }; w.p.x = x - 70; w.p.y = w.floor(w.p.x); w.p.face = 1; a!.x = x + 400; b!.x = x + 600; a!.y = w.floor(a!.x); b!.y = w.floor(b!.x); const ha = a!.hp, hb = b!.hp;
  const ev = jalan(w, 2, (i) => ({ ...idleCmd(), attack: i < 90 && i % 40 === 2 }));
  assert.equal(ev.filter((e) => e.type === 'sumbu').length, MERIAM.pukul); assert.equal(ev.filter((e) => e.type === 'dentum').length, 1);
  assert.ok(ha - a!.hp > 0 && hb - b!.hp > 0, 'peluru tidak menembus barisan'); assert.ok(w.meriam[0]!.cd > 0);
  assert.ok(!jalan(w, 1, (i) => ({ ...idleCmd(), attack: i % 40 === 2 })).some((e) => e.type === 'sumbu'), 'meriam dingin masih bisa disulut');
});

test('Tameng Waja mengurangi luka, menahan goyah, dan melukai pemukulnya', () => {
  const coba = (waja: number) => { const w = bandar('lurus', ['serdadu', 90]), e = w.foes[0]!, h = e.hp; w.p.inv = 0; w.p.waja = waja; w.hurtPlayer(20, -1, 300, e); return { luka: 100 - w.p.hp, st: w.p.st, balas: h - e.hp }; };
  const polos = coba(0), baja = coba(5);
  assert.ok(baja.luka < polos.luka * (WAJA.sisa + 0.1), `${baja.luka} dari ${polos.luka}`); assert.notEqual(baja.st, 'hurt'); assert.ok(baja.balas > 0); assert.equal(polos.balas, 0);
});

test('Tameng Waja memulangkan peluru kepada penembaknya', () => {
  const w = bandar('lurus', ['bedil', 420]), e = w.foes[0]!, h = e.hp; w.p.energy = 100; w.ajian.add(14);
  jalan(w, AJIAN[14].at + 0.05, (i) => ({ ...idleCmd(), ajian: i ? 0 : 14 })); assert.ok(w.p.waja > 0);
  w.shots.push({ id: 901, kind: 'panah', x: w.p.x + 200, y: w.floor(w.p.x) - PANAH.dada, vx: -1000, vy: 0, t: 0, life: 2, foe: true, dmg: 10, hit: new Set(), hp: 0, dist: 0, peluru: true });
  const hp = w.p.hp; jalan(w, 1); assert.equal(w.p.hp, hp); assert.ok(e.hp < h, 'peluru tidak kembali');
});

test('tebasan berat Nagasasra melepaskan naga yang menerjang jauh', () => {
  const w = bandar('nagasasra', ['begal', 420], ['begal', 620]), [a, b] = w.foes, ha = a!.hp, hb = b!.hp; w.p.inv = 1e9; w.p.face = 1;
  const ev = jalan(w, 2.4, (i) => ({ ...idleCmd(), attack: i % 24 === 2 }));
  assert.ok(ev.some((e) => e.type === 'naga')); assert.ok(ha - a!.hp > 0 && hb - b!.hp > 0);
});

test('Fatahillah meminjamkan Nagasasra, dan Kapitan menyerahkannya bersama Tameng Waja', () => {
  const w = new World('demak', undefined, 1, ['gandring']), temu = STAGES.demak.temu![0]!; w.started = true; w.enc = 99; w.p.x = temu.x; w.p.inv = 1e9; const ev = jalan(w, 0.3);
  assert.ok(ev.some((x) => x.type === 'dialog' && x.id === temu.dialog)); assert.equal(w.p.keris, 'nagasasra'); assert.ok(!w.ajian.has(14));
  w.p.x = STAGES.demak.boss!.x; jalan(w, 0.2); w.strikeFoe(w.boss!, 1e6, 1, { kb: 60, lift: 0, heavy: true, stop: 0, launcher: false, blade: true }); const akhir = jalan(w, 4);
  assert.ok(akhir.some((x) => x.type === 'hadiah' && x.pusaka === 'nagasasra')); assert.ok(akhir.some((x) => x.type === 'warisan' && x.ajian === 14));
});

test('Gempuran armada menandai tanahnya sebelum bola meriam jatuh', () => {
  const w = bandar('lurus'); w.bossOn = true; w.spawn({ k: 'kapitan', dx: 420 }, 1500); const e = w.foes[0]!; e.st = 'cast'; e.t = 0; e.act = 'gempur'; e.count = 0; e.hitDone = false; w.p.inv = 1e9;
  let tanda = 0; for (let i = 0; i < 3 / DT; i++) { w.step(DT, idleCmd()); tanda = Math.max(tanda, w.marks.filter((m) => m.kind === 'meriam').length); w.events = []; }
  assert.ok(tanda > 0);
});
