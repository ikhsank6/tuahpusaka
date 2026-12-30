import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Input } from '../src/core/input.ts';

test('tebasan sentuh menyimpan arah yang sudah dilepas sebelum bingkai dibaca', () => {
  const input = new Input(new EventTarget() as Window);
  for (const y of [-1, 1]) {
    input.stick(0, y);
    input.press('attack');
    input.release('attack');
    input.stick(0, 0);
    const langkah = input.read();
    assert.equal(langkah.attack, true);
    assert.equal(langkah.up, y < 0);
    assert.equal(langkah.down, y > 0);
    assert.equal(input.read().attack, false);
  }
});
