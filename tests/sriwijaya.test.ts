import assert from 'node:assert/strict';
import test from 'node:test';
import { AJIAN, CAKRA, HADIAH, TELAGA, WARISAN, type EnemyKind } from '../src/game/data.ts';
import { DIALOG } from '../src/game/lore.ts';
import { STAGES, URUT } from '../src/game/stages.ts';
import { World, idleCmd, type Cmd, type Ev } from '../src/game/world.ts';
import type { PusakaId } from '../src/gfx/keris.ts';

const DT = 1 / 120;
const jalan = (w: World, detik: number, cmd: (i: number) => Cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
/** Tepi Musi dengan musuh yang diam, menunggu diperintah. */
const tepi = (pusaka: PusakaId, ...musuh: [EnemyKind, number][]) => {
  const w = new World('sriwijaya', undefined, 4, pusaka === 'lurus' ? [] : [pusaka]); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 800, x1: 2600 }; w.p.x = 1500; w.p.y = w.floor(1500);
  for (const [k, dx] of musuh) { w.spawn({ k, dx }, 1500); const e = w.foes.at(-1)!; e.x = 1500 + dx; e.y = w.floor(e.x); e.st = 'rest'; e.t = 0; e.cd = 1e9; } w.events = []; return w;
};

test('babak Sriwijaya ada di antara Mataram dan Pamenang', () => {
  assert.deepEqual(URUT.slice(0, 3), ['mataram', 'sriwijaya', 'pamenang']);
  assert.equal(STAGES.sriwijaya.boss!.k, 'chola'); assert.equal(HADIAH.chola, 'cakra'); assert.equal(WARISAN.chola, 15);
  const galak = (id: (typeof URUT)[number]) => new World(id, undefined, 1).galak;
  assert.ok(galak('sriwijaya') > galak('mataram')); assert.ok(galak('tumapel') > galak('sriwijaya'));
  for (const q of STAGES.sriwijaya.temu!) assert.ok(DIALOG[q.dialog]);
});

test('tebasan berat Cakra Ratna melepas roda yang pergi, pulang, dan melukai dua kali', () => {
  const w = tepi('cakra', ['prajuritchola', 420]), e = w.foes[0]!, h = e.hp; w.p.inv = 1e9; w.p.face = 1; e.poise = 1e9;
  w.shots.push({ id: 900, kind: 'cakra', x: w.p.x + 60, y: e.y - 100, vx: CAKRA.laju, vy: 0, t: 0, life: 2.6, foe: false, dmg: CAKRA.dmg, hit: new Set(), hp: 1, dist: 0 });
  let jauh = 0; for (let i = 0; i < 2 / DT; i++) { w.step(DT, idleCmd()); e.x = 1920; e.vx = 0; const s = w.shots.find((q) => q.kind === 'cakra'); if (s) jauh = Math.max(jauh, s.x - w.p.x); w.events = []; }
  assert.ok(jauh > 420, `hanya sampai ${Math.round(jauh)}`); assert.ok(!w.shots.some((s) => s.kind === 'cakra'), 'cakra tidak pulang');
  assert.ok(h - e.hp > CAKRA.dmg * 1.5, `luka ${h - e.hp}`);
});

test('cakra hanya satu di udara, dan keluar dari serangan pemain', () => {
  const w = tepi('cakra'); w.p.inv = 1e9; let paling = 0, lepas = 0;
  for (let i = 0; i < 4 / DT; i++) { w.step(DT, { ...idleCmd(), attack: i % 24 === 2 }); paling = Math.max(paling, w.shots.filter((s) => s.kind === 'cakra').length); lepas += w.events.filter((e) => e.type === 'cakra').length; w.events = []; }
  assert.ok(lepas > 0, 'tidak pernah lepas'); assert.equal(paling, 1);
});

test('Telaga Batu melukai dan mengikat lawan di sekeliling, lalu ikatannya lepas', () => {
  const w = tepi('lurus', ['prajuritchola', 200], ['prajuritchola', -260], ['prajuritchola', TELAGA.jari + 200]), [a, b, c] = w.foes, hp = w.foes.map((e) => e.hp); w.p.energy = 100; w.p.inv = 1e9; w.ajian.add(15);
  const ev = jalan(w, AJIAN[15].at + 0.3, (i) => ({ ...idleCmd(), ajian: i ? 0 : 15 }));
  assert.ok(ev.some((x) => x.type === 'sumpah')); assert.ok(a!.hp < hp[0]! && b!.hp < hp[1]!); assert.equal(c!.hp, hp[2]); assert.ok(a!.ikat > 0 && b!.ikat > 0); assert.equal(c!.ikat, 0);
  a!.cd = 0; const x = a!.x, diam = jalan(w, 1); assert.ok(!diam.some((q) => q.type === 'warn')); assert.ok(Math.abs(a!.x - x) < 90, 'lawan terikat masih berjalan');
  jalan(w, TELAGA.ikat * 2); assert.ok(a!.ikat <= 0);
});

test('nakhoda meminjamkan Cakra Ratna, dan Laksamana menyerahkannya bersama Telaga Batu', () => {
  const w = new World('sriwijaya', undefined, 1, ['gada']), temu = STAGES.sriwijaya.temu![0]!; w.started = true; w.enc = 99; w.p.x = temu.x; w.p.inv = 1e9; const ev = jalan(w, 0.3);
  assert.ok(ev.some((x) => x.type === 'dialog' && x.id === temu.dialog)); assert.equal(w.p.keris, 'cakra'); assert.ok(!w.ajian.has(15));
  w.p.x = STAGES.sriwijaya.boss!.x; jalan(w, 0.2); w.strikeFoe(w.boss!, 1e6, 1, { kb: 60, lift: 0, heavy: true, stop: 0, launcher: false, blade: true }); const akhir = jalan(w, 4);
  assert.ok(akhir.some((x) => x.type === 'hadiah' && x.pusaka === 'cakra')); assert.ok(akhir.some((x) => x.type === 'warisan' && x.ajian === 15));
});

test('armada Chola memanggil laskar dan ombak', () => {
  for (const act of ['laskar', 'ombak'] as const) {
    const w = tepi('lurus'); w.bossOn = true; w.spawn({ k: 'chola', dx: 420 }, 1500); const e = w.foes[0]!; e.st = 'cast'; e.t = 0; e.act = act; e.count = 0; e.hitDone = false; w.p.inv = 1e9;
    let laskar = false, ombak = false; for (let i = 0; i < 3 / DT; i++) { w.step(DT, idleCmd()); laskar ||= w.foes.some((f) => f.kind === 'prajuritchola'); ombak ||= w.marks.some((m) => m.kind === 'ombak') || w.shots.some((s) => s.kind === 'ombak'); w.events = []; }
    assert.ok(act === 'laskar' ? laskar : ombak, act);
  }
});
