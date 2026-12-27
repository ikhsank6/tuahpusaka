import assert from 'node:assert/strict';
import test from 'node:test';
import { AJIAN, PANAH, type EnemyKind } from '../src/game/data.ts';
import { STAGES, URUT } from '../src/game/stages.ts';
import { World, idleCmd, type Cmd, type Ev } from '../src/game/world.ts';
import type { PusakaId } from '../src/gfx/keris.ts';

const DT = 1 / 120, tebas = { kb: 60, lift: 0, heavy: true, stop: 0, launcher: false, blade: true };
const jalan = (w: World, detik: number, cmd: (i: number) => Cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
/** Muara Singhasari dengan musuh yang diam, menunggu diperintah. */
const muara = (pusaka: PusakaId, ...musuh: [EnemyKind, number][]) => {
  const w = new World('singhasari', undefined, 4, pusaka === 'lurus' ? [] : [pusaka]); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 800, x1: 2600 }; w.p.x = 1500; w.p.y = w.floor(1500); w.p.face = 1;
  for (const [k, dx] of musuh) { w.spawn({ k, dx }, 1500); const e = w.foes.at(-1)!; e.x = 1500 + dx; e.y = w.floor(e.x); e.st = 'rest'; e.t = 0; e.cd = 1e9; } w.events = []; return w;
};
const panah = (w: World, tinggi: number, jarak = 300) => w.shots.push({ id: 900 + w.shots.length, kind: 'panah', x: w.p.x + jarak, y: w.floor(w.p.x) - tinggi, vx: -PANAH.laju, vy: 0, t: 0, life: 2, foe: true, dmg: 9, hit: new Set(), dist: 0, hp: 0 } as unknown as World['shots'][number]);

test('babak Singhasari ada di antara Tumapel dan Majapahit', () => {
  assert.deepEqual(URUT.slice(URUT.indexOf('tumapel'), URUT.indexOf('tumapel') + 4), ['tumapel', 'singhasari', 'pasai', 'majapahit']); assert.equal(STAGES.singhasari.boss!.k, 'ikemese');
  const galak = (id: (typeof URUT)[number]) => new World(id, undefined, 1).galak;
  assert.ok(galak('singhasari') > galak('tumapel')); assert.ok(galak('majapahit') > galak('singhasari'));
});

test('pemanah menjaga jarak lalu melepas anak panah', () => {
  const w = muara('lurus', ['pemanah', 430]), e = w.foes[0]!; e.cd = 0; w.p.inv = 1e9; const ev = jalan(w, 4);
  assert.ok(ev.some((x) => x.type === 'lepas'), 'tidak pernah memanah'); assert.ok(Math.abs(e.x - w.p.x) > 220, `pemanah merapat sampai ${Math.round(Math.abs(e.x - w.p.x))}`);
});

test('panah setinggi dada ditunduki, panah setinggi lutut dilompati', () => {
  const kena = (tinggi: number, cmd: (i: number) => Cmd) => { const w = muara('lurus'); panah(w, tinggi); jalan(w, 0.9, cmd); return 100 - w.p.hp; };
  assert.ok(kena(PANAH.dada, idleCmd) > 0); assert.ok(kena(PANAH.lutut, idleCmd) > 0);
  assert.equal(kena(PANAH.dada, () => ({ ...idleCmd(), down: true })), 0);
  assert.equal(kena(PANAH.lutut, (i) => ({ ...idleCmd(), jump: i === 30, jumpHeld: i >= 30 })), 0);
});

test('keris hanya memotong panah, trisula memulangkannya kepada pemanah', () => {
  const coba = (pusaka: PusakaId) => { const w = muara(pusaka, ['pemanah', 500]), e = w.foes[0]!, h = e.hp; w.p.inv = 1e9; panah(w, PANAH.dada, 150); jalan(w, 1, (i) => ({ ...idleCmd(), attack: i === 2 })); return { luka: h - e.hp, sisa: w.shots.length }; };
  assert.deepEqual(coba('lurus'), { luka: 0, sisa: 0 }); assert.ok(coba('trisula').luka > 9, 'panahnya tidak kembali');
});

test('Bayu Bajra mengangkat musuh dan membalikkan panah yang dilewatinya', () => {
  const w = muara('lurus', ['tartar', 260]), e = w.foes[0]!, h = e.hp; w.p.inv = 1e9; w.p.energy = 100; w.ajian.add(12);
  jalan(w, AJIAN[12].at + 0.02, (i) => ({ ...idleCmd(), ajian: i ? 0 : 12 })); panah(w, PANAH.dada, 420); const ev = jalan(w, 0.6);
  assert.ok(e.hp < h); assert.ok(e.hp <= 0 || e.st === 'air'); assert.ok(ev.some((x) => x.type === 'block'), 'panah tidak berbalik');
});

test('Raden Wijaya meminjamkan trisula, dan Ike Mese menyerahkannya bersama Bayu Bajra', () => {
  const w = new World('singhasari', undefined, 1, ['gandring']), temu = STAGES.singhasari.temu![0]!; w.started = true; w.enc = 99; w.p.x = temu.x; w.p.inv = 1e9; const ev = jalan(w, 0.3);
  assert.ok(ev.some((x) => x.type === 'dialog' && x.id === temu.dialog)); assert.equal(w.p.keris, 'trisula'); assert.ok(!w.ajian.has(12));
  w.p.x = STAGES.singhasari.boss!.x; jalan(w, 0.2); w.strikeFoe(w.boss!, 1e6, 1, tebas); const akhir = jalan(w, 4);
  assert.ok(akhir.some((x) => x.type === 'hadiah' && x.pusaka === 'trisula')); assert.ok(akhir.some((x) => x.type === 'warisan' && x.ajian === 12));
});

test('tiga panah dada lalu tiga panah lutut, dan hujan panah menandai tanahnya lebih dulu', () => {
  const panglima = (act: string) => { const w = muara('lurus'); w.bossOn = true; w.spawn({ k: 'ikemese', dx: 420 }, 1500); const e = w.foes[0]!; e.st = 'cast'; e.t = 0; e.act = act; e.count = 0; e.hitDone = false; w.p.inv = 1e9; return w; };
  const tinggi: number[] = [], w = panglima('bidik');
  for (let i = 0; i < 4 / DT; i++) { w.step(DT, idleCmd()); for (const q of w.shots) if (q.t <= DT * 1.5) tinggi.push(Math.round(w.floor(w.foes[0]!.x) - q.y)); w.events = []; }
  assert.deepEqual(tinggi.slice(0, 6), [PANAH.dada, PANAH.dada, PANAH.dada, PANAH.lutut, PANAH.lutut, PANAH.lutut]);
  const hujan = panglima('badai'); jalan(hujan, 0.9); assert.ok(hujan.marks.some((m) => m.kind === 'panah'));
});
