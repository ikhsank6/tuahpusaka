import assert from 'node:assert/strict';
import test from 'node:test';
import { ENEMIES, HADIAH, PUNGGAWA, SEMUA_AJIAN, SUSUN_AWAL, WARISAN, pasang, tempati, type AjianId, type Bos } from '../src/game/data.ts';
import { KITAB } from '../src/game/lore.ts';
import { STAGES, URUT, ajianBabak, bekalAjian } from '../src/game/stages.ts';
import { World, idleCmd, type Ev } from '../src/game/world.ts';

const DT = 1 / 120, BOS = URUT.filter((q) => STAGES[q].boss), pukul = { kb: 100, lift: 0, heavy: true, stop: 0, launcher: true, blade: true };
const jalan = (w: World, detik: number, cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd()); ev.push(...w.events); w.events = []; } return ev; };
/** Gelanggang tokoh sebuah babak, dengan bos yang hanya memakai satu serangan. */
const duel = (k: Bos, act: string, jarak = 400) => {
  const id = BOS.find((q) => STAGES[q].boss!.k === k)!, w = new World(id, undefined, 3); w.started = true; w.enc = 99; w.bossOn = true; w.arena = { x0: 5000, x1: 6400 }; w.p.x = 5500; w.p.y = w.floor(5500); w.spawn({ k, dx: jarak }, 5500);
  const e = w.foes[0]!; e.st = 'cast'; e.t = 0; e.act = act; e.count = 0; e.hitDone = false; return { w, e };
};

test('mengikuti cerita membuka tiap ajian tepat sekali, dan pemain mulai dengan satu', () => {
  assert.deepEqual(bekalAjian('mataram'), [1]); assert.deepEqual(bekalAjian('sriwijaya'), [1, 13]); assert.deepEqual(bekalAjian('tumapel'), [1, 13, 15]);
  const semua = [1, ...URUT.flatMap(ajianBabak)]; assert.equal(new Set(semua).size, semua.length, 'ada ajian yang terbuka dua kali'); assert.deepEqual([...semua].sort((a, b) => a - b), SEMUA_AJIAN);
  assert.deepEqual(new Set(bekalAjian('gelanggang')), new Set(SEMUA_AJIAN));
});

test('tokoh yang rebah menyerahkan ajiannya bersama pusakanya', () => {
  for (const id of BOS) {
    const k = STAGES[id].boss!.k, a = WARISAN[k], w = new World(id, undefined, 1); w.started = true; w.enc = 99; w.p.x = STAGES[id].boss!.x; jalan(w, 0.1); assert.ok(!a || !w.ajian.has(a), `${id}: ajiannya sudah dimiliki sebelum menang`);
    w.p.inv = 1e9; w.strikeFoe(w.boss!, 1e6, 1, pukul); const ev = jalan(w, 4);
    assert.equal(ev.some((e) => e.type === 'warisan' && e.ajian === a), !!a, id); assert.ok(ev.some((e) => e.type === 'hadiah' && e.pusaka === HADIAH[k])); if (a) assert.ok(w.ajian.has(a));
  }
});

test('punggawa lebih liat, menyerahkan ajiannya sekali, dan memberi tenaga untuk mencobanya', () => {
  for (const id of BOS) for (const enc of STAGES[id].encounters) for (const q of enc.waves.flat()) {
    if (!q.pun?.ajian) continue; assert.ok(KITAB.some((k) => k.id === q.pun!.lore && k.singkat), `${q.pun.nama} tanpa entri kitab`);
    const w = new World(id, undefined, 1); w.started = true; w.arena = { x0: 0, x1: 3000 }; w.p.x = 1000; w.waveT = 1e9; w.spawn(q, 1000); const e = w.lawan!; assert.equal(e.def.name, q.pun.nama); assert.ok(e.max > ENEMIES[q.k].hp * PUNGGAWA.hp * 0.99); assert.ok(e.poise > 40);
    w.p.energy = 0; w.p.inv = 1e9; w.events = []; w.strikeFoe(e, 1e6, 1, pukul); const lore = w.events.filter((x) => x.type === 'lore'); assert.deepEqual(lore, [{ type: 'lore', id: q.pun.lore, unlock: q.pun.ajian }]); assert.equal(w.p.energy, 100); assert.ok(w.ajian.has(q.pun.ajian));
    const lagi = new World(id, undefined, 1, undefined, [q.pun.ajian]); lagi.arena = { x0: 0, x1: 3000 }; lagi.spawn(q, 1000); lagi.strikeFoe(lagi.lawan!, 1e6, 1, pukul); assert.ok(lagi.events.some((x) => x.type === 'lore' && x.unlock === undefined), 'babak yang diulang mengaku memberi ajian baru');
  }
});

test('nyawa, keseimbangan tokoh, dan daya serang musuh naik tiap babak', () => {
  let hp = 0, hpTokoh = 0, poise = 0, galak = 0;
  for (const id of BOS) {
    const w = new World(id, undefined, 1);
    w.spawn({ k: 'begal', dx: 300 }, 900);
    w.spawn({ k: 'bandung', dx: -300 }, 900);
    assert.ok(w.foes[0]!.max > hp && w.foes[1]!.max > hpTokoh && w.foes[1]!.poise > poise, id);
    assert.ok(w.galak > galak, id);
    hp = w.foes[0]!.max; hpTokoh = w.foes[1]!.max; poise = w.foes[1]!.poise; galak = w.galak;
  }
  const awal = new World('mataram', undefined, 1, Object.values(HADIAH));
  assert.equal(awal.galak, 1, 'pusaka baru tidak menaikkan kesulitan saat mengulang babak');
});

test('tokoh menangkis tekanan dari depan setelah serangan yang sedang berlangsung', () => {
  for (const dir of [1, -1]) {
    const { w, e } = duel('kiansantang', '', 230);
    w.p.inv = 10; e.st = 'wind'; e.strike = e.def.strikes[0]!; e.poise = 1e6;
    for (let i = 0; i < 7; i++) w.strikeFoe(e, 3, dir, { ...pukul, stop: 0 });
    assert.equal(e.st, 'wind');
    const ev = jalan(w, 1.3);
    assert.equal(ev.some((q) => q.type === 'siaga'), dir === 1);
    if (dir < 0) continue;
    assert.equal(e.st, 'cast'); assert.equal(e.act, 'tangkis');
    const hp = e.hp;
    w.strikeFoe(e, 20, -e.face, { ...pukul, stop: 0 });
    assert.equal(e.hp, hp);
    assert.equal(jalan(w, 0.35).some((q) => q.type === 'warn'), true, 'tokoh membalas tebasan yang ditangkis');
  }
});

test('kepungan menuntut bertahan: musuh terus datang, lalu tercerai saat waktunya habis', () => {
  const id = 'mentaok', i = STAGES[id].encounters.findIndex((e) => e.tahan), enc = STAGES[id].encounters[i]!, w = new World(id, undefined, 1); w.started = true; w.enc = i; w.p.x = enc.x - 100; w.p.inv = 1e9; jalan(w, 0.2); assert.ok(w.kepung);
  let banyak = 0; for (let t = 0; t < enc.tahan! - 2; t += 0.5) { jalan(w, 0.5); w.p.inv = 1e9; banyak = Math.max(banyak, w.foes.length); if (t > 6 && t < 20 && w.foes.length > 2) w.strikeFoe(w.foes[0]!, 1e6, 1, pukul); }
  assert.ok(banyak >= 3 && banyak <= 5, `${banyak} musuh sekaligus`); assert.ok(w.kepung, 'selesai sebelum waktunya'); const ev = jalan(w, 3); assert.equal(w.kepung, null); assert.equal(w.enc, i + 1); assert.ok(ev.some((e) => e.type === 'kepung' && !e.on)); assert.ok(w.foes.every((e) => e.st === 'dead'));
});

test('bahaya di jalan memberi tanda dulu, dan berguling melewatinya', () => {
  for (const id of BOS) for (const r of STAGES[id].rintang ?? []) {
    for (const enc of STAGES[id].encounters) assert.ok(r.x1 <= enc.x - 120 || r.x0 >= enc.x, `${id}: rintangan ${r.x0} menindih pertarungan ${enc.x}`);
    const w = new World(id, undefined, 1); w.started = true; w.enc = 99; w.p.x = (r.x0 + r.x1) / 2; w.p.y = w.floor(w.p.x); for (const s of STAGES[id].stones) w.read.add(s.lore); jalan(w, 0.1); assert.equal(w.marks.length, 1); assert.equal(w.p.hp, w.p.maxHp); jalan(w, 0.5); assert.equal(w.taken, 0, 'jatuh tanpa peringatan');
    if (r.jenis === 'kuda') continue; w.step(DT, { ...idleCmd(), dash: true, mx: 1 }); jalan(w, 0.6); assert.equal(w.taken, 0, `${r.jenis} tetap kena saat digulingi`);
  }
});

test('Ken Arok memakai Rengkah Gunung: diam kena, melompat lolos', () => {
  const diam = duel('arok', 'rengkah'); const ev = jalan(diam.w, 2.4); assert.ok(ev.some((e) => e.type === 'batu')); assert.ok(diam.w.taken > 0);
  const lompat = duel('arok', 'rengkah'); let t = 0; const w = lompat.w; for (let i = 0; i < 2.4 / DT; i++, t += DT) { const s = w.shots.find((q) => q.foe && q.kind === 'rengkah'), dekat = s && Math.abs(s.x - w.p.x) < 170; w.step(DT, { ...idleCmd(), jump: !!dekat && w.p.ground, jumpHeld: true }); if (lompat.e.st !== 'cast') lompat.e.st = 'rest', lompat.e.t = 0; } assert.equal(w.taken, 0);
});

test('Siliwangi lenyap lalu muncul di belakang pemain, Penangsang diikuti kembarannya, Sutawijaya bergerak lebih cepat', () => {
  const s = duel('siliwangi', 'halimun'); s.w.p.inv = 1e9; jalan(s.w, 0.8); assert.equal(s.e.samar, 1); jalan(s.w, 0.3); assert.ok(s.e.x < s.w.p.x, 'tidak pindah ke belakang'); jalan(s.w, 0.4); assert.equal(s.e.samar, 0);
  const g = duel('penangsang', 'sukma', 200); g.w.p.inv = 1e9; const ev = jalan(g.w, 4); assert.ok(g.e.sukma > 0); assert.ok(ev.some((e) => e.type === 'slash' && e.who === -1), 'kembaran tidak pernah menebas');
  const d = duel('sutawijaya', 'dasa'); d.w.p.inv = 1e9; jalan(d.w, 0.8); assert.ok(d.e.dasa > 0); const t0 = d.e.t; d.e.st = 'stun'; d.e.t = 0; d.w.step(DT, idleCmd()); assert.ok(d.e.t > DT * 1.3, `${t0}`);
});

test('sapuan Plered memberi tanda dan membuka celah ketika berhasil dihindari', () => {
  const diam = duel('sutawijaya', 'dasa', 160);
  const hindar = duel('sutawijaya', 'dasa', 160);
  for (const { w, e } of [diam, hindar]) {
    e.phase = 2;
    w.p.inv = 0;
    assert.ok(jalan(w, 1.03).some(ev => ev.type === 'warn'));
    assert.equal(e.act, 'balasPlered');
    assert.equal(w.taken, 0);
  }
  const { w, e } = hindar, hp = e.hp;
  w.strikeFoe(e, 20, 1, pukul);
  assert.equal(e.hp, hp);
  w.p.vx = 0;
  jalan(diam.w, 0.85);
  assert.ok(diam.w.taken > 0);

  let berguling = false;
  for (let i = 0; i < 240 && e.st !== 'rest'; i++) {
    const dash: boolean = !berguling && e.t > 0.53 && e.st === 'wind';
    berguling ||= dash;
    w.step(DT, { ...idleCmd(), dash, mx: dash ? 1 : 0 });
  }
  assert.equal(w.taken, 0);
  assert.equal(e.st, 'rest');
  assert.equal(e.count, 0);
  w.strikeFoe(e, 20, 1, pukul);
  assert.ok(e.hp < hp);
});

test('ajian baru mengisi kelopak yang kosong; bila penuh, pemain yang memilih', () => {
  const punya = new Set<AjianId>([1]); let s = tempati(SUSUN_AWAL, punya, 2)!; punya.add(2); s = tempati(s, punya, 5)!; punya.add(5); assert.deepEqual(s.filter((q) => punya.has(q)), [1, 2, 5]);
  s = tempati(s, punya, 7)!; punya.add(7); assert.deepEqual(new Set(s), new Set([1, 2, 5, 7])); assert.equal(tempati(s, punya, 6), null);
  assert.deepEqual(pasang([1, 2, 5, 7], 0, 7), [7, 2, 5, 1]); assert.deepEqual(pasang([1, 2, 5, 7], 2, 6), [1, 2, 6, 7]);
});
