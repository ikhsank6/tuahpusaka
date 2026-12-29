import assert from 'node:assert/strict';
import test from 'node:test';
import { BANGKIT, KILAT, type EnemyKind } from '../src/game/data.ts';
import type { PusakaId } from '../src/gfx/keris.ts';
import { STAGES } from '../src/game/stages.ts';
import { World, idleCmd, type Ev } from '../src/game/world.ts';

const DT = 1 / 120, PUNYA: PusakaId[] = ['gandring', 'palapa', 'kujang', 'kober', 'plered'];
const tebas = { kb: 60, lift: 0, heavy: true, stop: 0, launcher: false, blade: true };
const jalan = (w: World, detik: number, cmd: (i: number) => ReturnType<typeof idleCmd> = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
const lereng = (pusaka: PusakaId, ...musuh: [EnemyKind, number][]) => {
  const w = new World('merapi', undefined, 5, [...PUNYA, 'pecut']); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 1000, x1: 2600 }; w.p.x = 1700; w.p.y = w.floor(1700); w.p.keris = pusaka; w.p.inv = 1e9;
  for (const [k, dx] of musuh) { w.spawn({ k, dx }, 1700); const e = w.foes.at(-1)!; e.x = 1700 + dx; e.y = w.floor(e.x); e.st = 'rest'; e.t = 0; e.cd = 1e9; } w.events = []; return w;
};
const takhta = (punya: PusakaId[]) => { const w = new World('merapi', undefined, 5, punya); w.started = true; w.enc = 99; w.p.x = STAGES.merapi.boss!.x; for (const q of STAGES.merapi.temu!) w.read.add(q.dialog); jalan(w, 0.2); w.p.inv = 1e9; assert.equal(w.boss?.kind, 'lampir'); w.boss!.phase = 2; return w; };

/** Punggawa lama yang dibangkitkan, seperti yang berdiri di jalan menuju Mak Lampir. */
const punggawa = (pusaka: PusakaId) => { const w = lereng(pusaka, ['bhayangkara', 200]); w.foes[0]!.pun = { nama: 'Bekel Bhayangkara' }; return w; };

test('laskar biasa di Merapi tidak bangkit, sama seperti di babak lain', () => {
  const w = lereng('plered', ['begal', 200]); w.strikeFoe(w.foes[0]!, 1e6, 1, tebas); assert.equal(w.foes[0]!.st, 'dead'); assert.equal(w.kills, 1);
});

test('punggawa yang dibangkitkan hanya bangkit sekali, lalu benar-benar mati', () => {
  const w = punggawa('plered'), e = w.foes[0]!; w.strikeFoe(e, 1e6, 1, tebas); assert.equal(e.st, 'rontek'); assert.equal(w.kills, 0);
  jalan(w, BANGKIT.lama + 0.2); assert.notEqual(e.st, 'rontek'); assert.ok(e.hp > 0 && e.hp < e.max); e.st = 'rest';
  w.strikeFoe(e, 1e6, 1, tebas); assert.equal(e.st, 'dead'); assert.equal(w.kills, 1);
});

test('mengangkat ke udara, atau menghabisi dengan pecut, mencegah kebangkitan', () => {
  const angkat = punggawa('plered'); angkat.strikeFoe(angkat.foes[0]!, 1e6, 1, { ...tebas, launcher: true, lift: 700 }); assert.equal(angkat.foes[0]!.st, 'dead');
  const pecut = punggawa('pecut'); pecut.strikeFoe(pecut.foes[0]!, 1e6, 1, tebas); assert.equal(pecut.foes[0]!.st, 'dead');
  const rebah = punggawa('plered'), e = rebah.foes[0]!; rebah.strikeFoe(e, 1e6, 1, tebas); rebah.p.keris = 'pecut'; rebah.strikeFoe(e, 1, 1, tebas); assert.equal(e.st, 'dead');
});

test('di babak lain musuh biasa tidak bangkit', () => {
  const w = new World('mentaok', undefined, 5, PUNYA); w.started = true; w.enc = 99; w.arena = { x0: 0, x1: 3000 }; w.p.x = 900; w.spawn({ k: 'begal', dx: 200 }, 900); const e = w.foes[0]!; e.st = 'rest'; w.strikeFoe(e, 1e6, 1, tebas); assert.equal(e.st, 'dead');
});

test('Datuk meminjamkan pecut: langsung dipegang, tetapi belum menjadi milik sebelum menang', () => {
  const temu = STAGES.merapi.temu![0]!, w = new World('merapi', undefined, 5, PUNYA); w.started = true; w.enc = 1; w.p.x = temu.x - 20; w.p.y = w.floor(w.p.x); const naik = w.tingkat, ev = jalan(w, 1, () => ({ ...idleCmd(), mx: 1 }));
  assert.ok(ev.some((e) => e.type === 'dialog' && e.id === 'datukTemu')); assert.ok(ev.some((e) => e.type === 'pinjam' && e.pusaka === 'pecut')); assert.equal(w.p.keris, 'pecut'); assert.ok(w.keris.includes('pecut')); assert.equal(w.tingkat, naik, 'pinjaman tidak menaikkan kesaktian');
});

test('Mak Lampir menolak mati sekali saja, sesudah itu pusaka apa pun mengakhirinya', () => {
  const w = takhta(PUNYA), b = w.boss!; w.keris.push('pecut'); w.p.keris = 'kober'; w.strikeFoe(b, 1e6, 1, tebas); assert.notEqual(b.st, 'dead'); assert.equal(b.hp, Math.round(b.max * BANGKIT.lampir)); assert.ok(w.events.some((e) => e.type === 'narasi' && e.id === 'lampirTolak'));
  jalan(w, 1.6); w.strikeFoe(b, 1e6, 1, tebas); assert.equal(b.st, 'dead'); const ev = jalan(w, 5); assert.equal(w.over, 'clear'); assert.ok(ev.some((e) => e.type === 'hadiah' && e.pusaka === 'pecut'));
});

test('Ki Ajar ditemui di awal lereng, dan Lebur Saketi direbut dari muridnya sesudah ia rebah untuk kedua kalinya', () => {
  const temu = STAGES.merapi.temu!.find((q) => q.who === 'ajar')!, w = new World('merapi', undefined, 5, PUNYA); w.started = true; w.p.x = temu.x - 20; w.p.y = w.floor(w.p.x);
  assert.ok(jalan(w, 1, () => ({ ...idleCmd(), mx: 1 })).some((e) => e.type === 'dialog' && e.id === 'ajarTemu'));
  const enc = STAGES.merapi.encounters[0]!; assert.ok(enc.waves.flat().some((q) => q.pun?.nama === 'Sura Lodra' && q.pun.ajian === 8));
  w.spawn(enc.waves[1]![0]!, 1700); const murid = w.foes.at(-1)!; assert.ok(!w.ajian.has(8));
  jalan(w, 1); w.p.inv = 1e9; w.strikeFoe(murid, 1e6, 1, tebas); assert.ok(!w.ajian.has(8), 'ia masih akan bangkit');
  jalan(w, BANGKIT.lama + 1.5); w.strikeFoe(murid, 1e6, 1, tebas); const ev = jalan(w, 0.2);
  assert.ok(w.ajian.has(8)); assert.ok(ev.some((e) => e.type === 'narasi' && e.id === 'ajarBebas'));
});

test('pecut mengakhiri Mak Lampir tanpa sempat bangkit', () => {
  const w = takhta(PUNYA), b = w.boss!; w.keris.push('pecut'); w.p.keris = 'pecut'; w.strikeFoe(b, 1e6, 1, tebas); assert.equal(b.st, 'dead'); assert.ok(!w.events.some((e) => e.type === 'bangkit'));
});

test('tebasan ringan pecut menarik, tebasan berat menyambarkan kilat ke tetangga', () => {
  const w = lereng('pecut', ['begal', 230]), e = w.foes[0]!, x = e.x; jalan(w, 0.5, (i) => ({ ...idleCmd(), attack: i === 0 })); assert.ok(e.hp < e.max, 'jangkauannya tidak sampai'); assert.ok(e.x < x - 10, `tertarik ${x - e.x}`); assert.ok(e.x > w.p.x + 60, 'tertarik sampai menembus badan');
  const q = lereng('pecut', ['prajurit', 150], ['begal', 150 + KILAT.jari - 20]), [a, b] = q.foes; a!.hp = a!.max = 1e6; const ev = jalan(q, 1.6, (i) => ({ ...idleCmd(), attack: i % 34 === 0 })); assert.ok(ev.some((v) => v.type === 'cambuk')); assert.ok(b!.hp < b!.max);
});

test('tawa Merapi menjalar ke dua sisi dan dapat dilompati', () => {
  const adegan = (lompat: boolean) => { const w = takhta([...PUNYA, 'pecut']), b = w.boss!; w.p.inv = 0; b.phase = 1; b.x = w.p.x + 420; b.st = 'cast'; b.t = 0; b.act = 'tawa'; b.count = 0; const sisi = new Set<number>(); for (let i = 0; i < 2.1 / DT; i++) { const s = w.shots.find((v) => v.kind === 'gaung' && v.vx < 0); for (const v of w.shots) if (v.kind === 'gaung') sisi.add(Math.sign(v.vx)); w.step(DT, { ...idleCmd(), jump: lompat && !!s && Math.abs(s.x - w.p.x) < 150 && w.p.ground, jumpHeld: true }); if (b.st !== 'cast') { b.st = 'rest'; b.t = 0; } } return [w.taken, sisi.size]; };
  assert.deepEqual(adegan(true), [0, 2]); assert.ok(adegan(false)[0]! > 0);
});
