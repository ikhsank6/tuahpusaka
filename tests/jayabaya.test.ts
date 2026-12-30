import assert from 'node:assert/strict';
import test from 'node:test';
import { HADIAH, WARISAN, WASKITA } from '../src/game/data.ts';
import { DIALOG, KITAB } from '../src/game/lore.ts';
import { STAGES, URUT } from '../src/game/stages.ts';
import { World, idleCmd, type Ev } from '../src/game/world.ts';
import type { PusakaId } from '../src/gfx/keris.ts';

const DT = 1 / 120, biasa = { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: true };
/** Babak Pamenang dengan Prabu Jayabaya sudah berdiri di hadapan pemain. */
const hadap = (pusaka?: PusakaId) => {
  const w = new World('pamenang', undefined, 4, pusaka ? [pusaka] : []); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 800, x1: 2600 }; w.p.x = 1500; w.p.y = w.floor(1500); w.p.face = 1;
  w.spawn({ k: 'jayabaya', dx: 200 }, 1500); const e = w.foes.at(-1)!; e.x = 1700; e.y = w.floor(1700); e.face = -1; e.st = 'rest'; e.t = 0; e.cd = 1e9; e.poise = 1e9; w.events = []; return { w, e };
};

test('babak Pamenang ada di antara Sriwijaya dan Tumapel, lengkap dengan cerita dan hadiahnya', () => {
  assert.deepEqual(URUT.slice(1, 4), ['sriwijaya', 'pamenang', 'tumapel']);
  const s = STAGES.pamenang; assert.equal(s.boss!.k, 'jayabaya'); assert.equal(HADIAH.jayabaya, 'teken'); assert.equal(WARISAN.jayabaya, undefined);
  for (const d of [s.intro!, s.boss!.before, s.boss!.mid, s.boss!.after]) assert.ok(DIALOG[d], d);
  for (const q of s.stones) assert.ok(KITAB.some((k) => k.id === q.lore), q.lore);
  assert.equal(KITAB.find((k) => k.id === 'jangka')!.basis, 'Tradisi lisan');
});

test('jangka menjatuhkan kilat di depan pemain yang sedang berlari', () => {
  const { w, e } = hadap(); w.p.inv = 1e9; e.act = 'ramal'; e.count = 0; e.st = 'cast'; e.t = 0;
  let depan = 0;
  for (let i = 0; i < 1.4 / DT; i++) {
    const sebelum = w.marks.length, x = w.p.x; w.step(DT, { ...idleCmd(), mx: -1 }); w.events = [] as Ev[];
    for (const m of w.marks.slice(sebelum)) if (m.kind === 'petir' && m.x < x - 60) depan++;
  }
  assert.ok(depan >= 1, 'kilat tidak mendahului langkah');
});

test('Teken Jayabaya melukai lebih dalam lawan yang baru mengangkat senjata', () => {
  const luka = (st: 'rest' | 'wind') => { const { w, e } = hadap('teken'), h = e.hp; e.st = st; w.p.keris = 'teken'; w.strikeFoe(e, 100, 1, biasa); return h - e.hp; };
  const rasio = luka('wind') / luka('rest');
  assert.ok(Math.abs(rasio - WASKITA) < 0.05, `rasio ${rasio}`);
});
