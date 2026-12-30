import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Input } from '../src/core/input.ts';
import { AJIAN, JEDA_PELINDUNG, LAMA, MOVES, type AjianId, type EnemyKind } from '../src/game/data.ts';
import { World, idleCmd, type Cmd } from '../src/game/world.ts';

const DT = 1 / 120, diam = idleCmd();
/** Lapangan tanpa gelombang; semua ajian terbuka dan tenaga penuh. */
const lapangan = (...musuh: [EnemyKind, number][]) => {
  const w = new World('gelanggang', undefined, 7, []); w.started = true; w.arena = { x0: 130, x1: 1570 }; w.wave = 99; w.waveT = 1e9; w.pending = []; w.p.inv = 0; w.p.energy = 100; w.p.x = 600; w.p.y = w.floor(600);
  for (const [k, dx] of musuh) { w.spawn({ k, dx: 0 }, 1200); const e = w.foes.at(-1)!; e.x = 600 + dx; if (!e.def.fly) e.y = w.floor(e.x); e.st = 'rest'; e.cd = 1e9; e.face = dx > 0 ? -1 : 1; }
  return w;
};
const jalan = (w: World, detik: number, f: (i: number) => Partial<Cmd> = () => ({})) => { for (let i = 0; i < Math.round(detik / DT); i++) w.step(DT, { ...diam, ...f(i) }); };
const rapal = (w: World, id: AjianId, detik = AJIAN[id].at + 0.05) => jalan(w, detik, (i) => (i ? {} : { ajian: id }));
const jenis = (w: World, t: string) => w.events.filter((e) => e.type === t);
const HANTAM = { kb: 0, lift: 0, heavy: false, stop: 0, launcher: false, blade: true };

test('Rengkah Gunung merekahkan tanah beruntun, dan buyar bila perapalnya kena pukul', () => {
  const w = lapangan(['begal', 180], ['begal', 470], ['begal', -180]), hp = w.foes.map((e) => e.hp), [dekat, jauh, belakang] = w.foes;
  rapal(w, 5, 1.3); assert.ok(jenis(w, 'batu').length >= 5, 'tanah harus merekah bertahap');
  assert.ok(dekat!.hp < hp[0]! && jauh!.hp < hp[1]!, 'yang di depan kena'); assert.equal(belakang!.hp, hp[2], 'yang di belakang tidak');
  const g = lapangan(['begal', 180]); jalan(g, 0.2, (i) => (i ? {} : { ajian: 5 })); g.p.inv = 0; g.hurtPlayer(5, -1, 100); jalan(g, 1);
  assert.equal(jenis(g, 'batu').length, 0, 'rapalan yang terganggu tidak jadi');
});

test('Halimun membuat musuh kehilangan jejak, dan tebasan pertama dari kabut lebih dalam', () => {
  const w = lapangan(['prajurit', 120]), e = w.foes[0]!; e.cd = 0; rapal(w, 6); assert.ok(w.p.halimun > 0); jalan(w, 2);
  assert.equal(jenis(w, 'warn').length, 0, 'musuh tidak menyerang yang tak terlihat');
  const luka = (kabut: number) => { const q = lapangan(['arok', 120]), a = q.foes[0]!, h = a.hp; q.p.halimun = kabut; q.strikeFoe(a, 20, 1, HANTAM); return h - a.hp; };
  assert.ok(luka(3) > luka(0) * 2); const s = lapangan(['arok', 120]); s.p.halimun = 3; s.strikeFoe(s.foes[0]!, 5, 1, HANTAM); jalan(s, 0.2); assert.equal(s.p.halimun, 0, 'kabut pecah oleh tebasan');
});

test('Mliwis Putih mencari musuh sendiri, juga yang melayang', () => {
  const w = lapangan(['banaspati', 380], ['begal', -320]), hp = w.foes.map((e) => e.hp); rapal(w, 7, 3);
  w.foes.forEach((e, i) => assert.ok(e.hp < hp[i]!, `${e.kind} tidak tersentuh`));
  assert.equal(w.shots.filter((s) => s.kind === 'mliwis').length, 0, 'burungnya habis sendiri');
});

test('Lebur Saketi menghantam sekeliling dan melenyapkan serangan musuh yang mendekat', () => {
  const w = lapangan(['begal', 160], ['begal', -160], ['begal', 700]), hp = w.foes.map((e) => e.hp); w.shoot('crow', 760, 400, 0, 0, 5, true, 7);
  rapal(w, 8, AJIAN[8].at + 0.2); assert.ok(w.foes[0]!.hp < hp[0]! && w.foes[1]!.hp < hp[1]!); assert.equal(w.foes[2]!.hp, hp[2], 'di luar jangkauan'); assert.equal(w.shots.filter((s) => s.foe).length, 0);
});

test('Ngrogoh Sukma: sukma di depan raga mengulang tebasan pemiliknya', () => {
  const kena = (sukma: number) => { const w = lapangan(['arok', 285]), e = w.foes[0]!, h = e.hp; w.p.sukma = sukma; w.p.face = 1; jalan(w, 0.2, (i) => (i ? {} : { attack: true })); return h - e.hp; };
  assert.equal(kena(0), 0, 'raganya sendiri tidak sampai'); assert.ok(kena(LAMA.sukma) > 0, 'sukmanya sampai');
});

test('Aji Gineng memanggil tiga maung, menenangkan binatang, dan menjinakkan serbuan binatang', () => {
  const w = lapangan(['maung', 260], ['begal', 200]), [m, b] = w.foes, h = b!.hp; m!.cd = 0;
  rapal(w, 10, 0.4); assert.equal(w.shots.filter((s) => s.kind === 'maung' && !s.foe).length, 3); const hm = m!.hp; jalan(w, 2);
  assert.ok(b!.hp < h || b!.st === 'dead'); assert.equal(m!.hp, hm, 'maung tidak menerkam sesamanya'); assert.equal(jenis(w, 'warn').length, 0, 'binatang duduk tenang');
  const s = lapangan(); s.p.gineng = 3; s.shoot('horse', 540, 0, 900, 0, 1, true, 17); jalan(s, 0.5); assert.equal(s.p.hp, 100);
});

test('Dasendria memperlambat dunia, bukan pemiliknya', () => {
  const jarak = (dasa: number) => { const w = lapangan(); w.p.dasa = dasa; w.shoot('ember', 300, -500, 400, 0, 9, true, 0); const x = w.p.x; jalan(w, 0.5, () => ({ mx: 1 })); return [w.shots[0]!.x - 300, w.p.x - x] as const; };
  const [a, p] = jarak(0), [b, q] = jarak(LAMA.dasa); assert.ok(b < a * 0.45, 'musuh melambat'); assert.ok(q > p * 0.95, 'pemain tidak');
  const w = lapangan(); w.step(DT, { ...diam, ajian: 11 }); assert.ok(w.cutin > 0); jalan(w, 2.2); assert.ok(w.p.dasa > 0);
});

test('ajian pelindung berbagi jeda sampai tiga detik setelah efek habis', () => {
  const w = lapangan();
  rapal(w, 3, 1);
  assert.ok(w.p.shield > 0);
  w.p.energy = 100;
  rapal(w, 14);
  assert.equal(w.p.waja, 0);
  assert.equal(w.p.energy, 100);
  jalan(w, w.p.shield + JEDA_PELINDUNG - 0.5);
  assert.equal(w.p.shield, 0);
  rapal(w, 11);
  assert.equal(w.cutin, 0);
  assert.equal(w.p.energy, 100);
  jalan(w, w.jedaPelindung + DT);
  rapal(w, 11, 2);
  assert.ok(w.p.dasa > 0);
  assert.ok(w.jedaPelindung > w.p.dasa);
});

test('ajian penguat diri bisa dirapal di udara, yang bertumpu di tanah tidak', () => {
  for (const id of [3, 6, 7, 9, 5, 8, 10] as AjianId[]) {
    const w = lapangan(); jalan(w, 0.2, (i) => ({ jump: !i, jumpHeld: true })); assert.ok(!w.p.ground); jalan(w, 0.02, (i) => (i ? { jumpHeld: true } : { ajian: id, jumpHeld: true }));
    assert.equal(w.p.st === 'cast', !!AJIAN[id].udara, AJIAN[id].name);
  }
});

test('percobaan merapal yang gagal memberi satu alasan sesuai keadaan pemain', () => {
  const tenaga = lapangan();
  tenaga.p.energy = 0;
  const jeda = lapangan();
  jeda.jedaPelindung = 1;
  const udara = lapangan();
  jalan(udara, 0.15, i => ({ jump: i === 0, jumpHeld: true }));
  const sibuk = lapangan();
  sibuk.p.st = 'hurt';
  const kasus = [[tenaga, 1, 'tenaga'], [jeda, 3, 'jeda'], [udara, 1, 'tanah'], [sibuk, 1, 'sibuk']] as const;
  for (const [w, ajian, sebab] of kasus) {
    rapal(w, ajian, 0.24);
    assert.deepEqual(w.events.flatMap(e => e.type === 'fizzle' ? [[e.ajian, e.sebab]] : []), [[ajian, sebab]]);
    assert.ok(!w.events.some(e => e.type === 'cast'));
  }
});

test('ajian tanah yang diketuk menjelang mendarat tetap masuk antrean rapalan', () => {
  const w = lapangan();
  w.p.ground = false;
  w.p.y -= 35;
  w.p.vy = 250;
  rapal(w, 1, 0.24);
  assert.ok(w.events.some(e => e.type === 'cast' && e.ajian === 1));
  assert.ok(!w.events.some(e => e.type === 'fizzle'));
});

test('tombol selama seruan pamungkas tidak mengantrekan aksi ke sesudah animasi', () => {
  const w = lapangan();
  w.keris.push('gada');
  w.step(DT, { ...diam, ajian: 4, attack: true });
  assert.ok(w.cutin > 0);
  w.step(DT, { ...diam, swap: true, jump: true, dash: true, ajian: 1 });
  jalan(w, 2.7);
  assert.equal(w.p.keris, 'lurus');
  assert.deepEqual(w.events.filter(e => e.type === 'cast').map(e => e.ajian), [4]);
  assert.ok(!w.events.some(e => e.type === 'swap' || e.type === 'jump' || e.type === 'guling'));
  w.step(DT, { ...diam, swap: true });
  assert.equal(w.p.keris, 'gada');
});

/** Tekan J tiap kali tebasan sebelumnya sudah boleh disambung. */
const rangkai = (w: World, n: number, akhir: Partial<Cmd>) => { for (let i = 0; i < n; i++) jalan(w, 0.24, (k) => (k ? {} : { attack: true })); w.step(DT, { ...diam, ...akhir }); };

test('kombo penutup lahir dari urutan tebasan', () => {
  const w = lapangan(); rangkai(w, 2, { attack: true, down: true }); assert.equal(w.p.move, 'puting');
  const s = lapangan(); rangkai(s, 3, { attack: true, up: true }); assert.equal(s.p.move, 'sundul'); jalan(s, 0.25); assert.ok(!s.p.ground, 'Sundul Langit membawa penebasnya naik');
  const a = lapangan(); rangkai(a, 1, { attack: true, down: true }); assert.equal(a.p.move, 'sapu'); const b = lapangan(); rangkai(b, 1, { attack: true, up: true }); assert.equal(b.p.move, 'launcher');
  for (const q of [w, s]) assert.equal(jenis(q, 'jurus').length, 1);
});

test('Puting Beliung kena di kedua sisi, dua kali', () => {
  const w = lapangan(['arok', 110], ['arok', -110]), hp = w.foes.map((e) => e.hp); rangkai(w, 2, {}); w.foes.forEach((e, i) => { hp[i] = e.hp; }); w.events = []; w.step(DT, { ...diam, attack: true, down: true }); jalan(w, 0.9);
  for (const [i, e] of w.foes.entries()) assert.ok(e.hp < hp[i]!, `sisi ${i}`); assert.ok(w.events.filter((e) => e.type === 'hit').length >= 4);
});

test('Tebas Purnama: tahan J lalu lepas melontarkan sabit; ketukan biasa tidak', () => {
  const w = lapangan(['begal', 420]), h = w.foes[0]!.hp; jalan(w, 0.9, (i) => ({ attack: !i, attackHeld: true })); jalan(w, 0.7); assert.equal(jenis(w, 'jurus').length, 1); assert.ok(w.foes[0]!.hp < h || w.foes[0]!.st === 'dead');
  const k = lapangan(); jalan(k, 0.3, (i) => ({ attack: !i, attackHeld: true })); jalan(k, 0.7); assert.equal(jenis(k, 'jurus').length, 0);
});

test('Kitiran menahan penebasnya di udara, sekali tiap lompatan', () => {
  const w = lapangan(); jalan(w, 0.3, (i) => ({ jump: !i, jumpHeld: true })); w.step(DT, { ...diam, up: true, attack: true }); assert.equal(w.p.move, 'kitiran'); jalan(w, MOVES.kitiran.dur + 0.02); assert.ok(!w.p.ground);
  w.step(DT, { ...diam, up: true, attack: true }); assert.notEqual(w.p.move, 'kitiran');
});

/** Jendela palsu: cukup untuk mendaftarkan dan memanggil pendengar tombol. */
const papan = () => { const f: Record<string, (e: unknown) => void> = {}, i = new Input({ addEventListener: (n: string, g: (e: unknown) => void) => { f[n] = g; } } as unknown as Window); i.live = true; return { i, tekan: (code: string) => f.keydown!({ code, preventDefault() {} }), lepas: (code: string) => f.keyup!({ code }) }; };

test('tombol 1 sampai 4 memanggil ajian yang dibawa, sesuai susunannya', () => {
  const { i, tekan } = papan(); tekan('Digit2'); assert.equal(i.read().ajian, 2); i.susun = [8, 11, 5, 3]; tekan('Digit2'); assert.equal(i.read().ajian, 11); tekan('KeyU'); assert.equal(i.read().ajian, 8);
});
test('menahan J terbaca sampai dilepas, di papan ketik dan layar sentuh', () => {
  const { i, tekan, lepas } = papan(); tekan('KeyJ'); assert.ok(i.read().attackHeld); assert.ok(i.read().attackHeld); lepas('KeyJ'); assert.ok(!i.read().attackHeld); i.press('attack'); assert.ok(i.read().attackHeld); i.release('attack'); i.read(); assert.ok(!i.read().attackHeld);
});
