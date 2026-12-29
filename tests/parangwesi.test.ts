import assert from 'node:assert/strict';
import test from 'node:test';
import { AJIAN, HADIAH, PETIRSILI, SABDA, SABDABOS, WARISAN, type EnemyKind } from '../src/game/data.ts';
import { DIALOG, KITAB } from '../src/game/lore.ts';
import { STAGES, URUT } from '../src/game/stages.ts';
import { World, idleCmd, type Cmd, type Ev } from '../src/game/world.ts';
import type { PusakaId } from '../src/gfx/keris.ts';

const DT = 1 / 120;
const jalan = (w: World, detik: number, cmd: (i: number) => Cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
/** Gelanggang kosong di Parangwesi dengan musuh yang diam. */
const lapangan = (pusaka: PusakaId, ...musuh: [EnemyKind, number][]) => {
  const w = new World('parangwesi', undefined, 4, pusaka === 'lurus' ? [] : [pusaka]); w.started = true; w.enc = 99; w.waveT = 1e9; w.arena = { x0: 800, x1: 2600 }; w.p.x = 1500; w.p.y = w.floor(1500); w.p.inv = 1e9;
  for (const [k, dx] of musuh) { w.spawn({ k, dx }, 1500); const e = w.foes.at(-1)!; e.x = 1500 + dx; e.y = w.floor(e.x); e.st = 'rest'; e.t = 0; e.cd = 1e9; e.hp = e.max = 5000; } w.events = []; return w;
};
const pakai = (w: World, id: 18 | 19) => { w.ajian.add(id); w.p.energy = 100; w.p.face = 1; return jalan(w, AJIAN[id].at + 0.02, (i) => ({ ...idleCmd(), ajian: i ? 0 : id })); };

test('babak Parangwesi berada sesudah Santang, dan hadiahnya lengkap', () => {
  assert.equal(URUT[URUT.indexOf('santang') + 1], 'parangwesi');
  assert.equal(STAGES.parangwesi.boss!.k, 'arga');
  assert.equal(HADIAH.arga, 'sabdawesi');
  assert.equal(WARISAN.kiansantang, 18);
  assert.equal(WARISAN.arga, 19);
  for (const d of [STAGES.parangwesi.intro, STAGES.parangwesi.boss!.before, STAGES.parangwesi.boss!.mid, STAGES.parangwesi.boss!.after]) assert.ok(DIALOG[d!]);
  for (const id of ['petirsiliwangi', 'sabdaaksara', 'sabdawesi', 'parangwesi', 'lontar']) assert.ok(KITAB.some((k) => k.id === id), id);
});

test('Petir Siliwangi meloncat dari lawan ke lawan dan yang terdepan disambar lebih dulu', () => {
  const w = lapangan('lurus', ['begal', 300], ['begal', 600], ['begal', 900], ['begal', -100]), ev = pakai(w, 18);
  ev.push(...jalan(w, 1));
  const sambar = ev.filter((e) => e.type === 'rambat');
  assert.equal(sambar.length, PETIRSILI.sambaran);
  assert.ok(sambar[0]!.type === 'rambat' && sambar[0]!.x > w.p.x, 'lawan di belakang disambar lebih dulu');
  for (const e of w.foes.slice(0, 3)) assert.ok(e.hp < e.max, 'ada lawan di depan yang terlewat');
});

test('Petir Siliwangi paling banyak dua kali mengenai satu lawan', () => {
  const w = lapangan('lurus', ['begal', 300]), ev = pakai(w, 18);
  ev.push(...jalan(w, 1));
  assert.equal(ev.filter((e) => e.type === 'rambat').length, PETIRSILI.ulang);
});

test('Sabda Aksara menyeret lawan ke mata pusaran lalu meledak', () => {
  const w = lapangan('lurus', ['begal', SABDA.jauh - 200], ['begal', SABDA.jauh + 220]), mata = w.p.x + SABDA.jauh;
  const jarak = () => w.foes.map((e) => Math.abs(e.x - mata));
  const awal = jarak(), ev = pakai(w, 19);
  ev.push(...jalan(w, SABDA.tarikan * SABDA.selang - 0.1));
  jarak().forEach((d, i) => assert.ok(d < awal[i]! - 100, `lawan ${i} tidak terseret: ${awal[i]} -> ${d}`));
  ev.push(...jalan(w, 0.5));
  assert.ok(ev.some((e) => e.type === 'sabda' && !e.foe));
  for (const e of w.foes) assert.ok(e.max - e.hp > SABDA.dmg * 0.9);
});

test('tebasan berat Sabdawesi menorehkan aksara yang meledak belakangan, tebasan ringan tidak', () => {
  const tebas = (kali: number) => { const w = lapangan('sabdawesi', ['begal', 110]); return jalan(w, 2.5, (i) => ({ ...idleCmd(), attack: i % 24 === 0 && i < kali * 24 })); };
  const ringan = tebas(1), rangkai = tebas(6);
  assert.equal(ringan.filter((v) => v.type === 'torehan').length, 0);
  assert.ok(rangkai.filter((v) => v.type === 'torehan').length >= 1);
});

test('pusaran Prabu Arga Wisesa melukai yang diam, dan bisa ditinggalkan dengan lari', () => {
  const adegan = (mx: number) => {
    const w = lapangan('lurus', ['arga', 400]), b = w.foes[0]!; w.p.inv = 0; b.st = 'cast'; b.act = 'sabda'; b.t = 0; b.count = 0; b.hitDone = false; b.cd = 1e9;
    const ev = jalan(w, SABDABOS.ancang + SABDABOS.lama + 0.05, (i) => ({ ...idleCmd(), mx: i * DT > SABDABOS.ancang + 0.18 ? mx : 0 }));
    assert.ok(ev.some((e) => e.type === 'pusaran' && e.foe));
    return w.taken;
  };
  assert.ok(adegan(0) > 0);
  assert.equal(adegan(-1), 0);
});

test('mengalahkan Arga Wisesa memberi Pedang Sabdawesi dan Sabda Aksara', () => {
  const w = new World('parangwesi'); w.started = true; w.enc = w.stage.encounters.length; w.p.x = w.stage.boss!.x; w.step(DT, idleCmd()); const b = w.boss!; assert.ok(b);
  b.phase = 2; w.strikeFoe(b, 1e5, 1, { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: false }); const ev = jalan(w, 6);
  assert.equal(w.over, 'clear');
  assert.ok(ev.some((e) => e.type === 'hadiah' && e.pusaka === 'sabdawesi'));
  assert.ok(ev.some((e) => e.type === 'warisan' && e.ajian === 19));
});
