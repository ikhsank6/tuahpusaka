import assert from 'node:assert/strict';
import test from 'node:test';
import { TOKOH, BAJUL, LAHAP, SAKTI } from '../src/game/data.ts';
import { STAGES } from '../src/game/stages.ts';
import { World, idleCmd, type Cmd, type Ev } from '../src/game/world.ts';

const DT = 1 / 120, tebas = { kb: 60, lift: 0, heavy: true, stop: 0, launcher: false, blade: true };
const jalan = (w: World, detik: number, cmd: (i: number) => Cmd = idleCmd) => { const ev: Ev[] = []; for (let i = 0; i < detik / DT; i++) { w.step(DT, cmd(i)); ev.push(...w.events); w.events = []; } return ev; };
/** Pantai Medang, sesudah percakapan pembuka: sang raja berdiri di hadapan pemain. */
const takhta = () => { const w = new World('medang', undefined, 5); w.started = true; w.enc = 99; w.p.x = STAGES.medang.boss!.x; for (const q of STAGES.medang.temu!) w.read.add(q.dialog); jalan(w, 0.2); w.p.inv = 1e9; assert.equal(w.boss?.kind, 'cengkar'); return { w, b: w.boss! }; };
const pakai = (b: World['foes'][number], act: string) => { b.st = 'cast'; b.t = 0; b.act = act; b.count = 0; b.hitDone = false; b.ty = 0; b.cd = 1e9; };
/** Menurunkan nyawanya sampai di bawah separuh, lalu menunggu ia naik sebagai buaya. */
const berlabuh = () => { const r = takhta(); r.w.strikeFoe(r.b, r.b.max * 0.6 / (1 + SAKTI.tebasan * r.w.tingkat), 1, tebas); return r; };
const bajul = () => { const r = berlabuh(); jalan(r.w, 5.2); assert.equal(r.b.def, BAJUL); return r; };

test('di separuh nyawa kain menyeretnya ke laut: ia tak tersentuh, laut naik, lalu ia kembali sebagai buaya', () => {
  const { w, b } = berlabuh(); assert.equal(b.act, 'labuh'); const hp = b.hp; w.strikeFoe(b, 500, 1, tebas); assert.equal(b.hp, hp, 'masih bisa dipukul saat terseret'); assert.equal(w.banjir, 0);
  const ev = jalan(w, 4.5); assert.equal(b.def, BAJUL); assert.equal(b.hp, hp); assert.equal(w.banjir, 1); assert.ok(ev.some((e) => e.type === 'byur')); assert.equal(ev.filter((e) => e.type === 'boss').length, 1, 'namanya di layar ikut berganti');
  assert.ok(w.boss, 'tokohnya tetap satu, bukan musuh baru');
});

test('sang raja tidak meninggalkan ajian, dan mahkotanya menaikkan kesaktian ke puncak', () => {
  const { w, b } = bajul(), senjata = [...w.keris]; b.act = ''; b.st = 'rest'; b.samar = 0; w.strikeFoe(b, 1e6, 1, tebas); const ev = jalan(w, 4); assert.equal(w.over, 'clear');
  assert.ok(ev.some((e) => e.type === 'hadiah' && e.pusaka === 'mahkota')); assert.ok(!ev.some((e) => e.type === 'warisan')); assert.deepEqual(w.keris, senjata); assert.equal(w.tingkat, TOKOH.length);
});

test('periuk yang dipukul balik melukai dan menggoyahkan sang raja', () => {
  const { w, b } = takhta(); w.p.x = 6200; b.x = 6480; b.face = -1; pakai(b, 'periuk'); jalan(w, 0.75); const s = w.shots.find((q) => q.kind === 'periuk'); assert.ok(s?.foe, 'periuknya belum menggelinding');
  const hp = b.hp, imbang = b.poise; w.p.face = 1; const ev = jalan(w, 1.2, (i) => ({ ...idleCmd(), attack: i % 20 === 0 })); assert.equal(ev.filter((e) => e.type === 'periuk').length, 1); assert.ok(ev.some((e) => e.type === 'pecah')); assert.ok(b.hp <= hp - LAHAP.periuk * 0.9, `${hp - b.hp}`); assert.ok(b.poise < imbang - LAHAP.periuk || b.st === 'stun');
});

test('gigitannya memulihkan nyawa hanya bila benar-benar melukai', () => {
  const adegan = (kebal: boolean) => { const { w, b } = takhta(); b.hp = b.max - 200; w.p.inv = kebal ? 1e9 : 0; w.p.x = 6200; b.x = 6420; b.face = -1; pakai(b, 'santap'); const hp = b.hp; jalan(w, 1.2); return b.hp - hp; };
  assert.equal(adegan(false), LAHAP.nyawa); assert.equal(adegan(true), 0);
});

test('buaya yang menyelam mengejar dari bawah, tak tersentuh, dan caplokannya bisa dihindari dengan menyingkir', () => {
  const adegan = (cmd: (i: number) => Cmd) => { const { w, b } = bajul(); w.p.x = 6350; b.x = 6700; w.p.inv = 0; w.p.hp = w.p.maxHp; pakai(b, 'selam'); let kebal = false; const n = Math.round(1.8 / DT); for (let i = 0; i < n; i++) { w.step(DT, cmd(i * DT)); if (b.samar > 0.9) { const hp = b.hp; w.strikeFoe(b, 100, 1, tebas); kebal = b.hp === hp; } } return { luka: w.taken, kebal }; };
  const diam = adegan(idleCmd); assert.ok(diam.kebal); assert.ok(diam.luka > 0, 'diam pun selamat'); assert.equal(adegan((t) => ({ ...idleCmd(), mx: t > 1.3 ? -1 : 0 })).luka, 0, 'riaknya terlihat, tetapi tidak sempat dihindari');
});

test('tanda caplokan menetap sampai rahang muncul, lalu buaya yang terengah memberi kesempatan membalas', () => {
  const { w, b } = bajul();
  w.p.x = 6350; b.hp = b.max * 0.251; pakai(b, 'selam');
  jalan(w, 1.32);
  const tanda = w.marks.find((m) => m.kind === 'moncong');
  assert.ok(tanda);
  assert.equal(tanda.x, b.x);
  w.p.x -= tanda.w + 130;
  jalan(w, 0.2);
  assert.equal(b.x, tanda.x);
  const ev = jalan(w, 0.4);
  assert.ok(ev.some((e) => e.type === 'gigit' && e.x === tanda.x));
  assert.ok(!w.marks.includes(tanda));
  assert.equal(b.anim, 'caplok');
  assert.ok(b.animT > 0.1);

  jalan(w, 2.35);
  assert.equal(b.anim, 'kneel');
  assert.ok(!w.kebal(b));
  w.strikeFoe(b, b.max * 0.01, 1, tebas);
  assert.ok(b.hp < b.max * 0.25);
  const setelah = jalan(w, 0.27);
  assert.equal(b.anim, 'kneel');
  assert.ok(!setelah.some((e) => e.type === 'gigit'));
});

test('ombak datang dari kedua tepi dan dapat dilompati', () => {
  const adegan = (lompat: boolean) => { const { w, b } = bajul(); w.shots = []; w.marks = []; w.p.x = 6350; w.p.vx = 0; w.p.inv = 0; w.p.hp = w.p.maxHp; b.x = 6900; pakai(b, 'ombak'); const sisi = new Set<number>(); for (let i = 0; i < 4.6 / DT; i++) { const s = w.shots.find((q) => q.kind === 'ombak' && Math.sign(q.vx) === Math.sign(w.p.x - q.x) && Math.abs(q.x - w.p.x) < 150); for (const q of w.shots) if (q.kind === 'ombak') sisi.add(Math.sign(q.vx)); w.step(DT, { ...idleCmd(), jump: lompat && !!s && w.p.ground, jumpHeld: lompat }); if (b.act !== 'ombak' || b.st !== 'cast') { b.cd = 1e9; b.x = 6900; } } return { luka: w.taken, sisi: sisi.size }; };
  const diam = adegan(false); assert.equal(diam.sisi, 2); assert.ok(diam.luka > 0); assert.equal(adegan(true).luka, 0);
});

test('Aji Gineng menenangkan buaya muara, tetapi tidak menjinakkan sang raja', () => {
  const { w, b } = bajul(); w.p.gineng = 5; b.st = 'move'; b.cd = 0; b.samar = 0; jalan(w, 0.4); assert.notEqual(b.st, 'move', 'ia ikut tenang');
  const q = new World('medang', undefined, 5); q.started = true; q.enc = 99; q.arena = { x0: 1000, x1: 2600 }; q.waveT = 1e9; q.p.x = 1700; q.spawn({ k: 'buaya', dx: 220 }, 1700); const e = q.foes[0]!; e.st = 'move'; e.cd = 0; q.p.gineng = 5; jalan(q, 1); assert.equal(e.st, 'move'); assert.equal(q.taken, 0);
});
