import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { HEROES } from '../src/game/data.ts';
import { DIALOG, KITAB, SHOUT, SORAK } from '../src/game/lore.ts';

const dir = new URL('../public/audio/suara/', import.meta.url), daftar = new URL('daftar.json', dir);

test('semua ucapan, catatan kitab, dan teriakan ajian punya rekaman', { skip: !existsSync(daftar) && 'rekaman belum dibuat' }, () => {
  const lama: Record<string, number> = JSON.parse(readFileSync(daftar, 'utf8')), perlu: string[] = [];
  for (const [id, isi] of Object.entries(DIALOG)) isi.forEach((l, i) => perlu.push(...(l.who === 'hero' ? HEROES.map((h) => `${h}-${id}-${i}`) : [`${id}-${i}`])));
  perlu.push(...Object.keys(SORAK)); for (const k of KITAB) perlu.push(`kitab-${k.id}`);
  for (const h of HEROES) for (const n of Object.keys(SHOUT)) perlu.push(`${h}-${n}`);
  for (const n of perlu) { assert.ok(lama[n]! > 0.3, `${n} belum direkam`); assert.ok(existsSync(new URL(`${n}.mp3`, dir)), `${n}.mp3 hilang`); }
});
