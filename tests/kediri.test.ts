import assert from 'node:assert/strict';
import test from 'node:test';
import { HADIAH, TAHTA, type EnemyKind } from '../src/game/data.ts';
import { DIALOG } from '../src/game/lore.ts';
import { STAGES, URUT } from '../src/game/stages.ts';
import { World, idleCmd, type Enemy, type Ev } from '../src/game/world.ts';
import type { PusakaId } from '../src/gfx/keris.ts';

const DT = 1 / 120;
const jalan = (w: World, detik: number) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, idleCmd()); ev.push(...w.events); w.events = []; } return ev; };
const daha = (pusaka: PusakaId, ...musuh: [EnemyKind, number][]) => {
  const w = new World('kediri', undefined, 4, pusaka === 'lurus' ? [] : [pusaka]); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 800, x1: 2600 }; w.p.x = 1200; w.p.y = w.floor(1200);
  for (const [k, dx] of musuh) { w.spawn({ k, dx }, 1500); const e = w.foes.at(-1)!; e.x = 1500 + dx; e.y = w.floor(e.x); e.ground = true; e.st = 'rest'; e.t = 0; e.cd = 1e9; } w.events = []; return w;
};
const tahta = (w: World, e: Enemy) => (w as unknown as { mulai(e: Enemy, act: string): void }).mulai(e, 'tahta');

test('babak Kediri ada di antara Tumapel dan Singhasari', () => {
  assert.deepEqual(URUT.slice(URUT.indexOf('tumapel'), URUT.indexOf('tumapel') + 3), ['tumapel', 'kediri', 'singhasari']);
  assert.equal(STAGES.kediri.boss!.k, 'kertajaya'); assert.equal(HADIAH.kertajaya, 'candrasa');
  for (const q of STAGES.kediri.temu!) assert.ok(DIALOG[q.dialog]);
  const b = STAGES.kediri.boss!; for (const id of [b.before, b.mid, b.after]) assert.ok(DIALOG[id]);
});

test('Dandang Gendis duduk di ujung tombak di atas jangkauan tebasan dari tanah, lalu turun sendiri', () => {
  const w = daha('lurus', ['kertajaya', 200]), e = w.foes[0]!; tahta(w, e); jalan(w, 1.2);
  const tanah = w.floor(e.x); assert.equal(e.st, 'leap'); assert.ok(tanah - e.y > 250, `tinggi duduk ${tanah - e.y}`);
  assert.ok(!w.touches(e, e.x - 100, tanah - 250, e.x + 100, tanah + 10), 'tebasan dari tanah tidak sampai');
  assert.ok(w.touches(e, e.x - 100, tanah - 360, e.x + 100, tanah - 170), 'tebasan sambil melompat sampai');
  assert.ok(w.marks.some((m) => m.kind === 'tombak'), 'tombak berjatuhan selama ia di atas');
  jalan(w, 4); assert.ok(e.ground); assert.equal(e.y, w.floor(e.x)); assert.notEqual(e.st, 'leap');
});

test('cukup dilukai di atas tombaknya, ia terguling', () => {
  const w = daha('lurus', ['kertajaya', 200]), e = w.foes[0]!; tahta(w, e); jalan(w, 0.9);
  w.strikeFoe(e, e.max * TAHTA.runtuh + 20, 1, { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: false }); const ev = jalan(w, 0.05);
  assert.equal(e.st, 'stun'); assert.ok(ev.some((q) => q.type === 'stun'));
  jalan(w, 1); assert.equal(e.y, w.floor(e.x), 'jatuh ke tanah');
});

test('tebasan berat Candrasa menggentarkan prajurit di sekeliling sasaran', () => {
  const uji = (pusaka: PusakaId) => {
    const w = daha(pusaka, ['prajuritdaha', 110], ['prajuritdaha', 250]), [a, b] = w.foes as [Enemy, Enemy]; w.p.x = 1500; w.p.face = 1;
    (w as unknown as { sweep(box: number[], m: unknown, l: boolean): void }).sweep([0, -200, 120, 0], { dmg: 5, kb: 60, lift: 0, stop: 0, heavy: true }, false);
    assert.ok(a.hp < a.max, 'sasarannya kena'); assert.equal(b.hp, b.max, 'yang di luar jangkauan bilah tidak terluka');
    return b.st;
  };
  assert.equal(uji('candrasa'), 'stun'); assert.notEqual(uji('lurus'), 'stun');
});
