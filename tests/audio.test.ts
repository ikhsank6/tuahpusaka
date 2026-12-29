import assert from 'node:assert/strict';
import { statSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { Sound } from '../src/core/audio.ts';
import { SEMUA_AJIAN } from '../src/game/data.ts';
import { World, idleCmd } from '../src/game/world.ts';

const dir = new URL('../public/audio/', import.meta.url);
const { files }: { files: string[] } = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8'));

test('musik, suasana dan efek yang terdaftar punya berkas audio', () => {
  for (const name of ['intro', 'lirih', 'tarung', 'bos', 'hujan', 'hutan', 'malam', 'kawah', 'cambuk', 'tawa', 'laut', 'byur', 'gigit', 'geram', 'periuk', 'ombak', 'lesung', 'kokok', 'dentang', 'slash1', 'slash2', 'heavy', 'thrust', 'hit1', 'hit2', 'block']) {
    assert.ok(files.includes(name), name);
  }
  assert.equal(files.length, new Set(files).size);
  for (const name of files) assert.ok(statSync(new URL(name + '.mp3', dir)).size > 0, name);
});

test('bunyi pengisian mendahului pelepasan untuk semua ajian', () => {
  for (const id of SEMUA_AJIAN) {
    const world = new World('gelanggang'), snd = new Sound(), cues: string[] = [];
    snd.sfx = name => { cues.push(name); };
    world.p.energy = 100;
    for (let i = 0; i < 360; i++) world.step(1 / 120, { ...idleCmd(), ajian: i === 0 ? id : 0 });
    for (const ev of world.events) snd.event(ev, world, world.p.x, 'panji');
    const start = cues.indexOf('tarik' + id), end = cues.indexOf(['', 'geni', 'braja', 'shield', 'thunder', 'rengkah', 'halimun', 'mliwis', 'lebur', 'sukma', 'gineng', 'dasa', 'bayu', 'bala', 'waja', 'sumpah', 'genta', 'thunder', 'maung', 'bayu'][id]!);
    assert.ok(start >= 0 && end > start, cues.join(', '));
    for (const name of cues) assert.ok(files.includes(name), name);
  }
});
