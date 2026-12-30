import assert from 'node:assert/strict';
import test from 'node:test';
import { ENEMIES, type EnemyKind } from '../src/game/data.ts';
import { STAGES, URUT, endlessWave } from '../src/game/stages.ts';
import { World, idleCmd, type Cmd, type Ev } from '../src/game/world.ts';

const DT = 1 / 120, LASKAR: EnemyKind[] = ['selendang', 'jemparing', 'tamtama', 'jagabaya'];
const jalan = (w: World, detik: number, cmd: (i: number) => Cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
/** Halaman kosong dengan satu lawan yang diam sampai disuruh. */
const hadap = (k: EnemyKind, dx: number) => {
  const w = new World('tumapel', undefined, 4); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 800, x1: 2600 }; w.p.x = 1500; w.p.y = w.floor(1500); w.p.face = 1;
  w.spawn({ k, dx }, 1500); const e = w.foes.at(-1)!; e.x = 1500 + dx; e.y = w.floor(e.x); e.face = -1; e.st = 'rest'; e.t = 0; e.cd = 1e9; w.events = []; return { w, e };
};

test('keempat laskar muncul di babak cerita dan di gelanggang', () => {
  const diBabak = new Set(URUT.flatMap((id) => STAGES[id].encounters.flatMap((n) => n.waves.flat().map((q) => q.k))));
  for (const k of LASKAR) assert.ok(diBabak.has(k), `${k} tidak pernah muncul`);
  let n = 0; const gelanggang = new Set<EnemyKind>();
  for (let g = 1; g < 60; g++) if (g % 5) for (const q of endlessWave(g, () => (n++ * 0.6180339) % 1)) gelanggang.add(q.k);
  for (const k of LASKAR) assert.ok(gelanggang.has(k), `${k} tidak ada di gelanggang`);
});

test('jemparing menjaga jarak dan melepas dua anak panah beruntun', () => {
  const { w, e } = hadap('jemparing', 450); e.cd = 0; w.p.inv = 1e9;
  const lepas = jalan(w, 2.6).filter((x) => x.type === 'lepas');
  assert.equal(lepas.length, 2); assert.ok(Math.abs(e.x - w.p.x) > 220);
});

test('tameng tamtama menahan tebasan ringan dari depan, tidak dari belakang', () => {
  const ringan = { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: true };
  const { w, e } = hadap('tamtama', 120), hp = e.hp;
  w.strikeFoe(e, 9, 1, ringan); assert.equal(e.hp, hp);
  w.strikeFoe(e, 9, -1, ringan); assert.ok(e.hp < hp);
});

test('tebasan cabut jagabaya menjangkau jauh sesudah ancang-ancang panjang', () => {
  const { w, e } = hadap('jagabaya', 190); e.cd = 0;
  jalan(w, ENEMIES.jagabaya.strikes[0]!.wind - 0.1); assert.equal(w.p.hp, w.p.maxHp);
  jalan(w, 0.6); assert.ok(w.p.hp < w.p.maxHp, 'tebasannya tidak sampai');
});
