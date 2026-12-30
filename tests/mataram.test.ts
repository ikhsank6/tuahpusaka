import assert from 'node:assert/strict';
import test from 'node:test';
import { AJIAN, BALASEWU, HADIAH, LESUNG, WARISAN, type EnemyKind } from '../src/game/data.ts';
import { STAGES, URUT } from '../src/game/stages.ts';
import { World, idleCmd, type Cmd, type Ev } from '../src/game/world.ts';
import type { PusakaId } from '../src/gfx/keris.ts';

const DT = 1 / 120, tebas = { kb: 60, lift: 0, heavy: true, stop: 0, launcher: false, blade: true };
const jalan = (w: World, detik: number, cmd: (i: number) => Cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
/** Halaman Prambanan dengan satu lesung di depan pemain dan lawan yang diam menunggu. */
const halaman = (pusaka: PusakaId, ...musuh: [EnemyKind, number][]) => {
  const w = new World('mataram', undefined, 4, pusaka === 'lurus' ? [] : [pusaka]); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 4600, x1: 6400 }; w.p.x = 5500; w.p.y = w.floor(5500); w.p.face = 1; w.p.inv = 1e9; w.lesung = [{ x: 5560, n: 0, cd: 0 }];
  for (const [k, dx] of musuh) { w.spawn({ k, dx }, 5500); const e = w.foes.at(-1)!; e.x = 5500 + dx; e.y = w.floor(e.x); e.st = 'rest'; e.t = 0; e.cd = 1e9; } w.events = []; return w;
};
/** Satu tebasan, lalu tunggu sampai ayunannya selesai. */
const ayun = (w: World) => jalan(w, 0.6, (i) => ({ ...idleCmd(), attack: i === 2 }));

test('Prambanan menjadi babak pertama dan memberi gada serta Balasewu', () => {
  assert.equal(URUT[0], 'mataram'); assert.equal(STAGES.mataram.boss!.k, 'bandung'); assert.equal(HADIAH.bandung, 'gada'); assert.equal(WARISAN.bandung, 13);
  assert.equal(STAGES.mataram.temu![0]!.beri, 'gada'); assert.ok(STAGES.mataram.lesung!.length > 0);
});

test('tiga tebasan pada lesung membuat fajar palsu: jin tercerai dan Bandung terhuyung', () => {
  const w = halaman('lurus', ['jin', 400], ['jin', -400], ['bandung', 420]), bos = w.foes[2]!;
  const ev = [ayun(w), ayun(w)].flat(); assert.equal(w.fajar, 0); assert.equal(w.lesung[0]!.n, 2); assert.equal(ev.filter((e) => e.type === 'lesung').length, 2);
  const lagi = ayun(w); assert.ok(lagi.some((e) => e.type === 'fajar' && e.on)); assert.ok(w.fajar > 0); assert.equal(bos.st, 'stun');
  assert.ok(w.foes.filter((e) => e.kind === 'jin').every((e) => e.st === 'dead'));
});

test('lesung perlu jeda sebelum bisa membangunkan ayam lagi', () => {
  const w = halaman('lurus'); ayun(w); ayun(w); ayun(w); assert.ok(w.lesung[0]!.cd > 0);
  ayun(w); assert.equal(w.lesung[0]!.n, 0); jalan(w, LESUNG.fajar + LESUNG.jeda); assert.equal(w.fajar, 0); w.p.x = 5500; /* ayunan membawanya maju */ ayun(w); assert.equal(w.lesung[0]!.n, 1);
});

test('percobaan memukul lesung diingat sesudah melanjutkan penyimpanan', () => {
  const w = halaman('lurus');
  assert.equal(w.lesungDipukul, false);
  assert.equal(new World('mataram', w.save()).lesungDipukul, false);
  ayun(w);
  assert.equal(new World('mataram', w.save()).lesungDipukul, true);
});

test('gada terhitung dua pada lesung', () => {
  const w = halaman('gada'); ayun(w); assert.equal(w.lesung[0]!.n, 2); const ev = ayun(w); assert.ok(ev.some((e) => e.type === 'fajar' && e.on));
});

test('jin hanya terluka separuh selagi gelap', () => {
  const luka = (fajar: number) => { const w = halaman('lurus', ['jin', 300]), e = w.foes[0]!, h = e.hp; w.fajar = fajar; w.strikeFoe(e, 20, 1, tebas); return h - e.hp; };
  assert.ok(Math.abs(luka(0) - luka(3) * LESUNG.malam) <= 1, `${luka(0)} melawan ${luka(3)}`);
});

test('hantaman berat gada ikut mengguncang musuh di sekitarnya', () => {
  const coba = (pusaka: PusakaId) => { const w = halaman(pusaka, ['pengging', 90], ['pengging', 190]), jauh = w.foes[1]!, h = jauh.hp; w.lesung = []; const ev = jalan(w, 2.4, (i) => ({ ...idleCmd(), attack: i % 40 === 2 })); return { guncang: ev.some((e) => e.type === 'guncang'), luka: h - jauh.hp }; };
  assert.ok(coba('gada').guncang); assert.ok(!coba('lurus').guncang);
});

test('Balasewu mengirim tiga barisan yang masing-masing melukai tiap lawan sekali', () => {
  const w = halaman('lurus', ['tartar', 260]), e = w.foes[0]!; w.lesung = []; e.hp = e.max = 1e4; w.p.energy = 100; w.ajian.add(13); const h = e.hp;
  const ev = jalan(w, AJIAN[13].at + 2.4, (i) => ({ ...idleCmd(), ajian: i ? 0 : 13 }));
  assert.ok(ev.some((x) => x.type === 'bala')); assert.equal(ev.filter((x) => x.type === 'hit' && x.ajian === 13).length, BALASEWU.barisan); assert.ok(h - e.hp >= BALASEWU.dmg * BALASEWU.barisan * 0.9);
});

test('Bandung menjatuhkan batu candi yang bisa dihindari dengan terus bergerak', () => {
  const coba = (cmd: (i: number) => Cmd) => { const w = halaman('lurus', ['bandung', 420]), e = w.foes[0]!; w.lesung = []; w.p.inv = 0; e.st = 'cast'; e.act = 'candi'; e.count = 0; e.t = 0; const ev = jalan(w, 2.2, cmd); return { jatuh: ev.filter((x) => x.type === 'candi').length, taken: w.taken }; };
  const diam = coba(idleCmd); assert.ok(diam.jatuh >= 3); assert.ok(diam.taken > 0);
});
