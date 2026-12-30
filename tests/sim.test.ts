import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Input } from '../src/core/input.ts';
import { bot } from '../tools/bot.ts';
import { World, idleCmd, type Cmd } from '../src/game/world.ts';
import { AJIAN, DIKENAKAN, HADIAH, PUSAKA, RAMUAN, SAKTI, SHIELD_DURATION, TOKOH, kenaikan } from '../src/game/data.ts';
import { DIALOG, KITAB } from '../src/game/lore.ts';
import { PULANG, STAGES, URUT, endlessWave } from '../src/game/stages.ts';

const DT = 1 / 120;

test('menebas angin di udara tidak membuat pemain terbang tanpa batas', () => { for (const id of Object.keys(PUSAKA) as World['keris']) {
  const w = new World('gelanggang', undefined, 3, [id]); w.started = true; w.arena = null; w.foes.length = 0; const c = idleCmd(); let top = 0;
  w.step(DT, { ...c, jump: true, jumpHeld: true });
  let landed = false;
  for (let i = 0; i < 6 / DT && !landed; i++) { w.foes.length = 0; w.pending.length = 0; w.step(DT, { ...c, jumpHeld: true, attack: i % 12 === 0 }); top = Math.min(top, w.p.y); landed = i > 30 && w.p.ground; }
  assert.ok(landed, `masih melayang di y=${w.p.y | 0} (${id})`); assert.ok(top > -480, `terlalu tinggi: ${top | 0} (${id})`);
} });
const run = (w: World, s: number, f: (w: World, i: number) => Cmd = idleCmd) => { for (let i = 0; i < s / DT; i++) w.step(DT, f(w, i)); };
const arenaWith = (kind: Parameters<World['spawn']>[0]['k'], dx = 90) => {
  const w = new World('gelanggang', undefined, 7, []); w.started = true; w.arena = { x0: 130, x1: 1570 }; w.wave = 99; w.waveT = 1e9; w.pending = [];
  w.spawn({ k: kind, dx: 300 }, 850); const e = w.foes[0]!; e.x = w.p.x + dx; e.st = 'rest'; e.cd = 1e9; w.p.inv = 0; return { w, e };
};

/** Lapangan kosong: tidak ada gelombang yang datang. */
const sepi = () => { const w = new World('gelanggang', undefined, 7, []); w.started = true; w.arena = { x0: 130, x1: 1570 }; w.wave = 99; w.waveT = 1e9; w.pending = []; w.p.inv = 0; return w; };

test('tebasan ketujuh Keris Mpu Gandring meledakkan kutukan dan melukai pemegangnya', () => {
  const { w, e } = arenaWith('arok'); w.p.keris = 'gandring';
  const o = { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: true };
  for (let i = 0; i < 6; i++) w.strikeFoe(e, 1, 1, o);
  assert.equal(w.events.filter((v) => v.type === 'curse').length, 0); assert.equal(w.p.hp, 100);
  w.strikeFoe(e, 1, 1, o);
  assert.equal(w.events.filter((v) => v.type === 'curse').length, 1); assert.equal(w.p.hp, 97);
});

test('Setan Kober makin tajam saat pemegangnya terluka', () => {
  const dmg = (hp: number) => { const { w, e } = arenaWith('arok'); w.p.keris = 'kober'; w.p.hp = hp; const h = e.hp; w.strikeFoe(e, 50, 1, { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: true }); return h - e.hp; };
  assert.ok(dmg(20) > dmg(100) * 1.4);
});

test('Rawarontek: bangkit sekali bila rebah di tanah, mati bila diangkat', () => {
  const o = { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: false };
  const a = arenaWith('rontek'); a.w.strikeFoe(a.e, 999, 1, o); assert.equal(a.e.st, 'rontek'); a.w.p.x = 200; run(a.w, 4.2); assert.ok(a.e.hp > 0, 'harus bangkit lagi'); a.e.st = 'rest'; a.w.strikeFoe(a.e, 999, 1, o); assert.equal(a.e.st, 'dead', 'hanya sekali');
  const b = arenaWith('rontek'); b.w.strikeFoe(b.e, 999, 1, o); b.w.strikeFoe(b.e, 1, 1, { ...o, launcher: true }); assert.equal(b.e.st, 'dead');
});

test('Lembu Sekilan menahan serangan, dan habis waktunya', () => {
  const w = new World('gelanggang', undefined, 7, []); w.p.inv = 0; w.p.shield = 1;
  w.hurtPlayer(30, 1, 100); assert.equal(w.p.hp, 100);
  w.p.shield = 0; w.p.inv = 0; w.hurtPlayer(30, 1, 100); assert.equal(w.p.hp, 70);
});

test('warna benturan mengikuti ajian asal, termasuk proyektil dan sambaran susulan', () => {
  for (const id of [1, 2, 4] as const) {
    const { w } = arenaWith('begal', 165);
    w.p.energy = 100;
    run(w, 3.8, (_, i) => ({ ...idleCmd(), ajian: i === 0 ? id : 0 }));
    const hit = w.events.find(e => e.type === 'hit' && !e.onPlayer);
    assert.ok(hit?.type === 'hit', AJIAN[id].name);
    assert.equal(hit.ajian, id);
    assert.equal(hit.color, AJIAN[id].color);
    if (id === 4) assert.equal(w.events.filter(e => e.type === 'bolt').length, 9);
  }
});

test('waktu Lembu Sekilan dihitung sejak perisai muncul', () => {
  const { w } = arenaWith('begal', 560);
  run(w, AJIAN[3].at, (_, i) => ({ ...idleCmd(), ajian: i === 0 ? 3 : 0 }));
  assert.equal(w.p.shield, 0);
  w.step(DT, idleCmd());
  assert.equal(w.p.shield, SHIELD_DURATION);
  assert.equal(w.events.filter(e => e.type === 'shield').length, 1);
  run(w, SHIELD_DURATION + DT);
  assert.equal(w.p.shield, 0);
});

test('Pancasona membangkitkan sekali, setelah raga menyentuh tanah', () => {
  const w = new World('gelanggang'); w.started = true; w.arena = { x0: 130, x1: 1570 }; w.waveT = 1e9;
  w.p.inv = 0; w.hurtPlayer(500, 1, 0); assert.equal(w.p.st, 'down'); run(w, 3); assert.ok(w.p.hp > 0); assert.equal(w.over, ''); assert.equal(w.p.pancasona, 0);
  w.p.inv = 0; w.hurtPlayer(500, 1, 0); assert.equal(w.over, 'dead');
});

test('kendi ramuan hanya menunggu di jalan menuju tokoh, satu tiap percobaan', () => {
  for (const id of URUT) {
    const b = STAGES[id].boss; if (!b) continue; const w = new World(id), n = STAGES[id].encounters.length; w.started = true;
    w.enc = n - 1; run(w, 0.2); assert.equal(w.ramuan.length, 0, 'belum ada sebelum gelanggang terakhir selesai');
    w.enc = n; run(w, 0.2); assert.equal(w.ramuan.length, 1); const k = w.ramuan[0]!; assert.ok(k.x < b.x - 160 && k.x > STAGES[id].encounters.at(-1)!.x, `${id}: ${k.x}`); assert.equal(k.y, w.floor(k.x));
    w.p.hp = 30; w.p.x = k.x; w.p.y = w.floor(k.x); run(w, 0.5); assert.equal(w.p.hp, 30 + RAMUAN.hp); run(w, 1); assert.equal(w.ramuan.length, 0, 'sekali pakai');
    const ulang = new World(id, { ...w.save(), enc: n, x: b.x - 260 }); run(ulang, 0.2); assert.equal(ulang.ramuan.length, 1, 'percobaan baru, kendi baru'); ulang.p.x = b.x - 150; run(ulang, 0.2); assert.ok(ulang.arena && ulang.ramuan[0]!.x > ulang.arena.x0, 'yang belum diminum tetap terjangkau saat melawan tokoh');
  }
});

test('musuh biasa tidak menjatuhkan kendi; di gelanggang kendi datang bersama punggawa', () => {
  const w = sepi(); for (let i = 0; i < 12; i++) { w.spawn({ k: 'begal', dx: 700 }, 850); w.foes.at(-1)!.st = 'move'; w.strikeFoe(w.foes.at(-1)!, 999, 1, { ...pukul, lift: 300 }); } assert.equal(w.ramuan.length, 0);
  const gelombang = (n: number) => { const g = new World('gelanggang'); g.started = true; g.endlessN = n - 1; for (let i = 0; i < 2 / DT && g.endlessN < n; i++) g.step(DT, idleCmd()); return g.ramuan.length; };
  assert.deepEqual([4, 5, 6, 10].map(gelombang), [0, 1, 0, 1]);
});

test('kendi ramuan memulihkan nyawa saat disentuh, dan menunggu selama nyawa masih penuh', () => {
  const w = sepi(); w.jatuhkanRamuan(w.p.x, w.p.y); w.ramuan[0]!.vx = 0; run(w, 1); assert.equal(w.ramuan.length, 1); assert.equal(w.p.hp, 100);
  w.p.hp = 40; run(w, 0.1); assert.equal(w.p.hp, 40 + RAMUAN.hp); assert.equal(w.ramuan.length, 0);
  assert.equal(w.events.filter((e) => e.type === 'heal').length, 1);
});

test('menghindar tepat waktu memperlambat dunia, bukan melukai', () => {
  const w = new World('gelanggang', undefined, 7, []); w.p.st = 'dash'; w.p.t = 0.05; w.p.inv = 0; w.hurtPlayer(30, 1, 0);
  assert.equal(w.p.hp, 100); assert.ok(w.slow > 0);
});

const puncakLompat = (tahan: number) => { const w = sepi(), g = w.floor(w.p.x); let top = 0; run(w, 1.2, (_, i) => { top = Math.max(top, g - w.p.y); return { ...idleCmd(), jump: i === 0, jumpHeld: i * DT < tahan }; }); assert.ok(w.p.ground, 'harus mendarat lagi'); return top; };

test('ketukan singkat sudah menjadi lompatan yang terlihat, menahan tombol lebih tinggi', () => {
  const ketuk = puncakLompat(0.02), tahan = puncakLompat(0.6); assert.ok(ketuk > 95, `ketukan hanya ${ketuk | 0}`); assert.ok(tahan > ketuk + 30, `${tahan | 0} lawan ${ketuk | 0}`); assert.ok(tahan < 220);
});

test('menunduk menghentikan langkah, dan berdiri lagi saat dilepas', () => {
  const w = sepi(); run(w, 0.4, () => ({ ...idleCmd(), mx: 1 })); assert.ok(w.p.vx > 200); run(w, 0.3, () => ({ ...idleCmd(), mx: 1, down: true })); assert.ok(w.p.duck); assert.equal(w.p.anim, 'duck'); assert.equal(w.p.vx, 0);
  run(w, 0.1); assert.ok(!w.p.duck); assert.equal(w.p.anim, 'idle');
});

test('tusukan lewat di atas kepala pemain yang menunduk, tebasan tetap kena', () => {
  const kena = (s: number, down: boolean) => { const { w, e } = arenaWith('prajurit', 120); e.strike = e.def.strikes[s]!; e.seq = []; e.st = 'wind'; e.t = 0; run(w, 1.1, () => ({ ...idleCmd(), down })); return w.p.hp < 100; };
  assert.ok(kena(0, false), 'berdiri harus kena tusuk'); assert.ok(!kena(0, true), 'menunduk harus lolos dari tusukan'); assert.ok(kena(1, true), 'menunduk tidak menghindari tebasan');
});

test('di tanah pemain berguling menembus serangan; di udara ia melesat', () => {
  const w = sepi(), x = w.p.x; w.step(DT, { ...idleCmd(), dash: true, mx: 1 }); assert.ok(w.p.roll); assert.equal(w.p.anim, 'guling'); run(w, 0.25); assert.equal(w.p.st, 'dash'); w.hurtPlayer(30, 1, 0); assert.equal(w.p.hp, 100); run(w, 0.3); assert.equal(w.p.st, 'free'); assert.ok(w.p.x - x > 150, `hanya ${w.p.x - x | 0}`);
  const u = sepi(); u.step(DT, { ...idleCmd(), jump: true, jumpHeld: true }); run(u, 0.15, () => ({ ...idleCmd(), jumpHeld: true })); u.step(DT, { ...idleCmd(), dash: true }); assert.ok(!u.p.roll); assert.equal(u.p.anim, 'dash');
});

function keyboard() {
  const target = new EventTarget(), input = new Input(target as Window);
  input.live = true;
  const key = (code: string, down = true) => target.dispatchEvent(Object.assign(new Event(down ? 'keydown' : 'keyup'), { code }));
  return { input, key, read: () => input.read() };
}

test('loading menahan papan ketik dan sentuhan tanpa memutar ulang perintah lama', () => {
  const { input, key, read } = keyboard();
  let jeda = 0; input.onPause = () => { jeda++; };
  key('KeyJ');
  input.kunci(true);
  key('Escape'); key('KeyH'); input.press('a1'); input.press('dash'); input.stick(1, 0);
  assert.deepEqual(read(), idleCmd());
  assert.equal(jeda, 0);
  input.kunci(false);
  assert.deepEqual(read(), idleCmd());
  key('KeyJ');
  assert.equal(read().attack, true);
});

test('tombol gamepad yang ditahan saat loading tidak mengaktifkan menu sesudahnya', () => {
  const { input } = keyboard(); input.live = false;
  const buttons = Array.from({ length: 16 }, (_, i) => ({ pressed: i === 0 || i === 2 }));
  let pilih = 0; input.onMenu = () => { pilih++; input.kunci(true); };
  const asal = Object.getOwnPropertyDescriptor(navigator, 'getGamepads');
  try {
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{ connected: true, buttons, axes: [] }] });
    input.poll();
    assert.equal(pilih, 1, 'tombol kedua ditekan setelah tombol pertama membuka loading');
    input.kunci(false); input.poll();
    assert.equal(pilih, 1);
    buttons[0]!.pressed = buttons[2]!.pressed = false; input.poll();
    buttons[2]!.pressed = true; input.poll();
    assert.equal(pilih, 2);
  } finally {
    if (asal) Object.defineProperty(navigator, 'getGamepads', asal);
    else Reflect.deleteProperty(navigator, 'getGamepads');
  }
});

test('H dan W + J mengangkat musuh tanpa membuat pemain melompat', () => {
  for (const modifier of ['KeyW', 'ArrowUp', '']) {
    const { w, e } = arenaWith('begal', 80), { key, read } = keyboard();
    if (modifier) {
      key(modifier);
      run(w, 0.45, read);
      assert.ok(w.p.ground);
      key('KeyJ'); key(modifier, false); key('KeyJ', false);
    } else { key('KeyH'); key('KeyH', false); }
    run(w, 0.36, read);
    assert.equal(w.p.move, 'launcher');
    assert.equal(w.events.some(ev => ev.type === 'jump'), false);
    assert.ok(w.p.ground);
    assert.equal(e.st, 'air');
    assert.ok(e.y < w.floor(e.x) - 70);
  }
});

test('J yang ditekan sesaat sebelum W tetap memicu angkat', () => {
  const { w, e } = arenaWith('begal', 80), { key, read } = keyboard();
  key('KeyJ');
  run(w, 0.04, read);
  assert.equal(w.p.move, 'atk1');
  key('KeyW');
  run(w, 0.36, read);
  assert.equal(w.p.move, 'launcher');
  assert.ok(w.p.ground);
  assert.equal(e.st, 'air');
});

test('S + J tetap menyapu meski S dilepas sebelum langkah simulasi berikutnya', () => {
  const { w, e } = arenaWith('begal', 80), { key, read } = keyboard();
  key('KeyS');
  run(w, 0.4, read);
  key('KeyJ'); key('KeyJ', false); key('KeyS', false);
  run(w, 0.25, read);
  assert.equal(w.p.move, 'sapu');
  assert.equal(e.st, 'air');
});

test('H yang diketuk saat jeda benturan tetap mengangkat Buto Rontek yang rebah', () => {
  const { w, e } = arenaWith('rontek', 80), { key, read } = keyboard();
  w.strikeFoe(e, 999, 1, { ...pukul, stop: 0.1 });
  assert.equal(e.st, 'rontek');
  key('KeyH'); key('KeyH', false);
  run(w, 0.45, read);
  assert.equal(e.st, 'dead');
  assert.ok(w.p.ground);
});

test('hanya tombol lompat yang memulai dan menahan lompatan', () => {
  for (const code of ['Space', 'KeyK', 'KeyX']) {
    const { key, read } = keyboard();
    key('KeyW');
    assert.deepEqual(read(), { ...idleCmd(), up: true });
    key(code);
    assert.deepEqual(read(), { ...idleCmd(), up: true, jump: true, jumpHeld: true });
    key(code, false);
    assert.equal(read().jumpHeld, false);
  }
});

test('angkat di awal lompatan dan sapuan kaki tetap berfungsi', () => {
  const a = arenaWith('begal', 80); run(a.w, 0.5, (_, i) => ({ ...idleCmd(), up: true, jump: i === 0, jumpHeld: true, attack: i === 8 })); assert.ok(a.e.hp < a.e.def.hp); assert.equal(a.e.st, 'air'); assert.ok(a.e.y < a.w.floor(a.e.x) - 100, 'musuh harus melambung');
  const b = arenaWith('begal', 80); run(b.w, 0.3, (_, i) => ({ ...idleCmd(), down: true, attack: i === 12 })); assert.equal(b.w.p.move, 'sapu'); assert.equal(b.e.st, 'air');
});

const pukul = { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: true };

test('Pendekar Pamor menusuk tinggi lalu menebas pemain yang masih menunduk', () => {
  const { w, e } = arenaWith('pamor', 150);
  e.st = 'move'; e.cd = 0;
  const duck = () => ({ ...idleCmd(), down: true });
  run(w, 0.8, duck);
  assert.ok(w.events.some(ev => ev.type === 'thrust'));
  assert.equal(w.taken, 0);
  run(w, 0.75, duck);
  assert.ok(w.events.some(ev => ev.type === 'slash' && ev.who === e.id));
  assert.equal(w.taken, e.def.strikes[1]!.dmg);
});

test('Wira Turangga memberi peringatan dan hanya mengenai pemain sekali per terjangan', () => {
  for (const guling of [false, true]) {
    const { w, e } = arenaWith('turangga', 430);
    e.st = 'move'; e.cd = 0;
    run(w, 0.8);
    assert.ok(w.events.some(ev => ev.type === 'warn' && ev.kind === 'turangga'));
    assert.equal(w.taken, 0);
    run(w, 1.1, (_, i) => ({ ...idleCmd(), mx: guling ? 1 : 0, dash: guling && i === 34 }));
    assert.equal(w.taken, guling ? 0 : e.def.strikes[0]!.dmg);
    assert.ok(e.x < w.p.x);
  }
});

test('mematahkan pertahanan Turangga membatalkan serbuan dan kudanya tetap di tanah', () => {
  const { w, e } = arenaWith('turangga', 120);
  e.st = 'move'; e.cd = 0;
  run(w, 0.45);
  w.strikeFoe(e, 35, 1, { ...pukul, heavy: true });
  assert.equal(e.st, 'stun');
  w.strikeFoe(e, 10, 1, { ...pukul, launcher: true, lift: 700 });
  run(w, 1);
  assert.ok(e.ground);
  assert.equal(w.taken, 0);
});

/** Langsung ke hadapan bos, lalu kalahkan tanpa bertarung. */
const kalahkanBos = (w: World) => {
  w.started = true; w.enc = w.stage.encounters.length; w.p.x = w.stage.boss!.x; w.step(DT, idleCmd()); const e = w.boss!; assert.ok(e, 'bos harus muncul');
  e.phase = 2; w.strikeFoe(e, 1e5, 1, pukul); run(w, 6); return w;
};

test('tanpa pusaka, pemain mulai dengan keris biasa yang tidak membawa kutukan', () => {
  const w = new World('mataram'); assert.deepEqual(w.keris, ['lurus']); assert.equal(w.p.keris, 'lurus');
  const a = arenaWith('arok'); a.w.p.keris = 'lurus'; for (let i = 0; i < 9; i++) a.w.strikeFoe(a.e, 1, 1, pukul);
  assert.equal(a.w.p.hp, 100); assert.equal(a.w.events.filter((v) => v.type === 'curse').length, 0);
});

test('tiap bos memberi pusaka miliknya, dan pusaka itu terbawa ke babak berikutnya', () => {
  let punya: World['keris'] = []; const dapat: World['keris'] = [];
  for (const id of URUT) {
    const s = STAGES[id]; if (!s.boss) continue; const w = new World(id, undefined, 1, punya); assert.deepEqual(w.keris, punya.length ? punya : ['lurus']); if (punya.length) assert.equal(w.p.keris, punya.at(-1));
    kalahkanBos(w); assert.equal(w.over, 'clear'); const h = w.events.find((e) => e.type === 'hadiah'); assert.ok(h && h.type === 'hadiah'); assert.equal(h.pusaka, HADIAH[s.boss.k]); assert.ok(!punya.includes(h.pusaka), `${h.pusaka} sudah dimiliki`);
    assert.ok(!w.keris.includes('lurus'), 'keris biasa disimpan sesudah punya pusaka'); punya = [...w.keris]; dapat.push(h.pusaka); assert.equal(w.keris.includes(h.pusaka), !DIKENAKAN.has(h.pusaka), 'mahkota dikenakan, bukan digenggam');
  }
  assert.deepEqual(dapat, ['gada', 'cakra', 'teken', 'gandring', 'candrasa', 'trisula', 'rencong', 'palapa', 'kujang', 'kaboa', 'sabdawesi', 'nagasasra', 'bende', 'kober', 'plered', 'pecut', 'mahkota']); const tamat = new World('gelanggang', undefined, 1, dapat); assert.deepEqual(tamat.keris, punya); assert.equal(tamat.tingkat, TOKOH.length); assert.equal(tamat.p.keris, 'pecut');
});

test('tiap tokoh yang baru dikalahkan menaikkan kesaktian, dan kenaikannya terbawa', () => {
  const w = new World('mataram'); assert.equal(w.tingkat, 0); assert.equal(w.p.maxHp, 100); kalahkanBos(w);
  assert.equal(w.tingkat, 1); assert.equal(w.p.maxHp, 100 + SAKTI.nyawa); assert.equal(w.p.keris, 'lurus', 'pusaka baru dipegang sesudah petinya dibuka');
  assert.deepEqual(kenaikan(1).map((r) => [r.nama, r.dari, r.jadi, r.tambah]), [['Nyawa', 100, 110, 10], ['Serangan', 100, 106, 6], ['Isi tenaga', 100, 115, 15], ['Ajian pelindung', 100, 108, 8]]);
  for (const r of kenaikan(TOKOH.length)) assert.equal(r.jadi, r.puncak);
  const lanjut = new World('sancang', undefined, 1, w.keris); assert.equal(lanjut.tingkat, 1); assert.equal(lanjut.p.hp, 100 + SAKTI.nyawa);
  const ulang = new World('mataram', undefined, 1, w.keris); kalahkanBos(ulang); assert.equal(ulang.tingkat, 1, 'tokoh yang sama tidak menaikkannya dua kali');
  const luka = (punya: World['keris']) => { const q = new World('gelanggang', undefined, 1, punya); q.spawn({ k: 'arok', dx: 300 }, 850); const e = q.foes[0]!, h = e.hp; q.p.keris = 'lurus'; q.strikeFoe(e, 100, 1, pukul); return h - e.hp; };
  assert.ok(luka(['gandring', 'kujang', 'kober', 'plered']) > luka([]) * (1 + SAKTI.tebasan * 3.9));
  const perisai = (punya: World['keris']) => { const q = new World('gelanggang', undefined, 1, punya); q.started = true; q.p.energy = 100; run(q, AJIAN[3].at + 0.02, (_, i) => ({ ...idleCmd(), ajian: i ? 0 : 3 })); return q.p.shield; };
  assert.ok(perisai(['gandring', 'kujang']) > perisai([]) * (1 + SAKTI.lama * 1.9));
});

test('Pacu Kuda terbuka setelah Sutawijaya kalah, termasuk ketika melanjutkan simpanan', () => {
  const w = new World('mentaok');
  const { key, read } = keyboard();
  key('Digit5'); key('Digit5', false);
  w.step(DT, read());
  assert.equal(w.bisaPacu, false);
  assert.equal(w.p.st, 'free');
  kalahkanBos(w);
  assert.ok(w.bisaPacu);
  const ulang = new World('tumapel', { ...w.save(), x: 120, enc: 0, held: 'gandring' });
  key('Digit5'); key('Digit5', false);
  ulang.step(DT, read());
  assert.equal(ulang.p.st, 'ride');
  assert.equal(ulang.p.keris, 'gandring');
  assert.equal(Math.floor(ulang.p.energy), 10);
  ulang.step(DT, { ...idleCmd(), ride: true });
  assert.equal(ulang.p.st, 'free');
  ulang.step(DT, { ...idleCmd(), ride: true });
  assert.equal(ulang.p.st, 'free');
  assert.ok(ulang.events.some(ev => ev.type === 'fizzle'));
});

test('kuda menerjang sekali, berbalik, bisa menebas, lalu turun otomatis', () => {
  const { w, e } = arenaWith('turangga', 270); w.keris.push('plered');
  run(w, 1.4, (_, i) => ({ ...idleCmd(), ride: i === 0, mx: i > 72 ? -1 : 1 }));
  assert.equal(w.p.st, 'ride');
  assert.equal(w.p.face, -1);
  assert.equal(w.events.filter(ev => ev.type === 'hit').length, 1);
  assert.ok(e.hp < e.def.hp);
  run(w, 0.3, (_, i) => ({ ...idleCmd(), attack: i === 0 }));
  assert.ok(w.events.some(ev => ev.type === 'slash' && !ev.who));
  run(w, 2.7);
  assert.equal(w.p.st, 'free');
});

test('RT juga memanggil kuda dari gamepad', () => {
  const input = new Input(new EventTarget() as Window);
  input.live = true;
  const buttons = Array.from({ length: 16 }, (_, i) => ({ pressed: i === 7 }));
  const asal = Object.getOwnPropertyDescriptor(navigator, 'getGamepads');
  try {
    Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{ connected: true, buttons, axes: [] }] });
    input.poll(); assert.equal(input.read().ride, true);
    input.poll(); assert.equal(input.read().ride, false);
  } finally {
    if (asal) Object.defineProperty(navigator, 'getGamepads', asal);
    else Reflect.deleteProperty(navigator, 'getGamepads');
  }
});

test('tokoh hanya dilawan sekali: di gelanggang yang kembali cuma punggawanya', () => {
  let u = 7; const r = () => (u = (u * 16807) % 2147483647) / 2147483647;
  for (let n = 1; n <= 90; n++) for (const q of endlessWave(n, r)) assert.ok(!(q.k in HADIAH), `gelombang ${n} membawa ${q.k}`);
  assert.deepEqual(PULANG.map((_, i) => endlessWave((i + 1) * 5, r).map((q) => q.pun?.nama)), PULANG.map((q) => [q.pun!.nama]));
  const dua = endlessWave((PULANG.length + 1) * 5, r).map((q) => q.pun?.nama); assert.equal(dua.length, 2); assert.notEqual(dua[0], dua[1]);
});

test('perisai Bhayangkara menahan tebasan ringan dari depan saja', () => {
  const tebas = (o: Partial<typeof pukul> & { launcher?: boolean }, dariBelakang = false) => { const { w, e } = arenaWith('bhayangkara', 120); e.st = 'rest'; e.face = dariBelakang ? 1 : -1; const h = e.hp; w.strikeFoe(e, 20, 1, { ...pukul, blade: true, heavy: false, ...o }); return { luka: h - e.hp, tahan: w.events.some((q) => q.type === 'block') }; };
  assert.deepEqual(tebas({}), { luka: 0, tahan: true });
  assert.ok(tebas({ heavy: true }).luka > 0); assert.ok(tebas({ launcher: true }).luka > 0); assert.ok(tebas({}, true).luka > 0); assert.ok(tebas({ blade: false }).luka > 0, 'ajian menembus');
});

test('perisai Gajah Mada menahan satu pukulan dari depan, lalu butuh waktu untuk pulih', () => {
  const { w } = arenaWith('begal', 500), p = w.p; p.keris = 'palapa'; p.face = 1; const pukulan = (dir: number, atas = false) => { p.inv = 0; p.st = 'free'; const h = p.hp; w.hurtPlayer(10, dir, 100, undefined, atas); return h - p.hp; };
  assert.equal(pukulan(-1), 0); assert.ok(pukulan(-1) > 0, 'pukulan kedua masuk'); p.tameng = 0; p.face = 1; assert.ok(pukulan(1) > 0, 'dari belakang masuk'); p.tameng = 0; p.face = 1; assert.ok(pukulan(-1, true) > 0, 'yang jatuh dari langit masuk');
  p.tameng = 1; p.st = 'free'; p.inv = 9; run(w, 1.1); assert.equal(p.tameng, 0);
});

test('Hayam Wuruk ditemui sekali di jalan, dan tidak mengulang sesudah melanjutkan simpanan', () => {
  const w = new World('majapahit'); w.started = true; run(w, 4, () => ({ ...idleCmd(), mx: 1 })); assert.equal(w.events.filter((e) => e.type === 'dialog' && e.id === 'hayamTemu').length, 1);
  const lanjut = new World('majapahit', { ...w.save(), x: 400, enc: 0 }); lanjut.started = true; run(lanjut, 2, () => ({ ...idleCmd(), mx: 1 })); assert.ok(!lanjut.events.some((e) => e.type === 'dialog'));
  for (const id of URUT) for (const q of STAGES[id].temu ?? []) assert.ok(DIALOG[q.dialog], q.dialog);
});

test('Gajah Mada memanggil petir, sepuluh tombak bernama, dan dua Bhayangkara; laskarnya rebah bersamanya', () => {
  const w = new World('gelanggang', undefined, 3, ['gandring']); w.started = true; w.arena = { x0: 130, x1: 1570 }; w.wave = 9; w.waveT = 1e9; w.spawn({ k: 'gajahmada', dx: 300 }, 850); const e = w.foes[0]!; run(w, 1);
  const aksi = (act: string, t: number) => { e.st = 'cast'; e.act = act; e.t = 0; e.count = 0; w.marks.length = 0; const nama = new Set<string>(); let petir = 0; run(w, t, () => { for (const m of w.marks) { if (m.nama) nama.add(m.nama); if (m.kind === 'petir' && m.t < DT * 1.5) petir++; } w.p.inv = 9; return idleCmd(); }); return { nama: nama.size, petir }; };
  assert.ok(aksi('gelap', 1.2).petir >= 1); assert.equal(aksi('sumpah', 2.6).nama, 10); aksi('laskar', 0.9); assert.equal(w.foes.filter((f) => f.kind === 'bhayangkara').length, 2);
});

test('prasasti tidak menghentikan langkah; percakapan hanya terjadi di hadapan tokoh', () => {
  for (const id of URUT) for (const st of STAGES[id].stones) {
    const w = new World(id); w.started = true; w.enc = 99; w.p.x = st.x - 200; w.p.vx = 300; let seen = false;
    for (let i = 0; i < 1.2 / DT; i++) { w.step(DT, { ...idleCmd(), mx: 1 }); if (w.events.some((e) => e.type === 'lore' && e.id === st.lore)) seen = true; if (seen) break; }
    assert.ok(seen, `prasasti ${st.lore} tidak terbaca`); assert.ok(w.p.vx > 200, 'pemain terhenti'); assert.ok(!w.events.some((e) => e.type === 'dialog')); assert.ok(KITAB.find((k) => k.id === st.lore)?.singkat, `${st.lore} tanpa catatan singkat`);
  }
  for (const id of URUT) { const w = new World(id); w.step(DT, idleCmd()); run(w, 0.5, () => ({ ...idleCmd(), mx: 1 })); assert.ok(w.p.x > 120 || STAGES[id].endless); assert.ok(!w.events.some((e) => e.type === 'dialog')); }
  for (const id of URUT) { const b = STAGES[id].boss; if (b) for (const d of [b.before, b.mid, b.after]) assert.ok(DIALOG[d], d); }
});

for (const id of URUT.filter((q) => STAGES[q].boss))
  test(`babak ${id} bisa ditamatkan oleh bot`, () => {
    for (const seed of [1, 2, 3]) {
      let w = new World(id, undefined, seed), tries = 0, t = 0; const ai = bot(seed), mulai = [...w.keris];
      while (w.over !== 'clear' && t < 1500) {
        w.step(DT, ai(w, DT)); w.events.length = 0; t += DT;
        assert.ok(Number.isFinite(w.p.x) && Number.isFinite(w.p.y), 'posisi rusak');
        if (w.over === 'dead') { tries++; assert.ok(tries < 25, `terlalu sering mati (seed ${seed}, enc ${w.enc}, bos ${w.bossOn})`); w = new World(id, w.save(), seed + tries * 31); }
      }
      assert.equal(w.over, 'clear', `macet: seed ${seed} x=${w.p.x | 0} enc=${w.enc} gel=${w.wave} musuh=${w.foes.map((e) => e.kind + ':' + e.st)}`);
      console.log(`  ${id} seed ${seed} (${mulai}): ${(t / 60).toFixed(1)} menit, ${tries} kali mengulang, kombo maks ${w.maxCombo}`);
    }
  });
