import { approach, clamp, damp, lerp, rng, sign, type Rng } from '../core/math.ts';
import type { PusakaId } from '../gfx/keris.ts';
import { AIR_CHAIN, AJIAN, ENEMIES, GROUND_CHAIN, HADIAH, PACU, PANCASONA, PUSAKA, RAMUAN, MOVES, SAKTI, SHIELD_DURATION, type AjianId, type Arc, type Bos, type Box, type EnemyDef, type EnemyKind, type Move, type MoveId, type Strike } from './data.ts';
import { STAGES, endlessWave, warisan, type Encounter, type Spawn, type Stage, type StageId } from './stages.ts';

export interface Cmd { mx: number; up: boolean; down: boolean; attack: boolean; jump: boolean; jumpHeld: boolean; dash: boolean; swap: boolean; ride: boolean; ajian: 0 | AjianId }
export const idleCmd = (): Cmd => ({ mx: 0, up: false, down: false, attack: false, jump: false, jumpHeld: false, dash: false, swap: false, ride: false, ajian: 0 });

export type Ev =
  | { type: 'slash'; x: number; y: number; face: number; arc: Arc; color: string; core: string; heavy: boolean; who: number }
  | { type: 'thrust'; x: number; y: number; face: number; len: number; color: string; core: string }
  | { type: 'hit'; x: number; y: number; dir: number; dmg: number; heavy: boolean; color: string; onPlayer?: boolean; ajian?: AjianId }
  | { type: 'curse' | 'echo' | 'dodge' | 'block' | 'braja' | 'shield' | 'land' | 'jump' | 'dash' | 'ride' | 'guling' | 'slam' | 'revive' | 'swap' | 'plunge' | 'fizzle' | 'geni' | 'spit' | 'ramuan' | 'maung' | 'tusuk'; x: number; y: number; dir: number }
  | { type: 'heal'; x: number; y: number; hp: number }
  | { type: 'bolt'; x: number; y: number }
  | { type: 'cutin'; ajian: AjianId }
  | { type: 'cast'; ajian: AjianId; x: number; y: number }
  | { type: 'kill'; x: number; y: number; dir: number; kind: EnemyKind; rontek?: boolean }
  | { type: 'rise' | 'fell' | 'stun' | 'phase' | 'blink' | 'summon'; x: number; y: number; kind: EnemyKind; dir: number; act?: string }
  | { type: 'warn'; x: number; y: number; kind: EnemyKind }
  | { type: 'keris' | 'cakar' | 'tombak'; x: number; y: number }
  /** `dialog` menghentikan permainan dan hanya terjadi di hadapan tokoh; `narasi` dan `lore` lewat sebagai catatan. */
  | { type: 'dialog' | 'narasi'; id: string }
  | { type: 'lore'; id: string; unlock?: AjianId }
  | { type: 'hadiah'; pusaka: PusakaId }
  | { type: 'sakti'; x: number; y: number; tingkat: number }
  | { type: 'wave'; n: number }
  | { type: 'arena'; on: boolean }
  | { type: 'boss'; kind: EnemyKind }
  | { type: 'clear' } | { type: 'dead' };

type PState = 'free' | 'ride' | 'atk' | 'dash' | 'cast' | 'hurt' | 'plunge' | 'plungeLand' | 'down' | 'dead' | 'cheer';
export interface Player {
  x: number; y: number; vx: number; vy: number; face: number; ground: boolean; st: PState; t: number;
  hp: number; maxHp: number; energy: number; keris: PusakaId; hits7: number; black: boolean;
  move: MoveId | null; hitSet: Set<number>; chain: number; chainT: number; airJumps: number; airSwings: number; airDash: boolean; dashCd: number; inv: number; dodgeLock: boolean;
  shield: number; ajian: AjianId | 0; fired: boolean; /** sisa kebangkitan */ pancasona: number; anim: string; animT: number; landT: number;
  /** menunduk; serangan setinggi dada lewat di atasnya */
  duck: boolean; /** menghindar di tanah: berguling, bukan melesat */ roll: boolean; /** waktu sejak tolakan dari tanah */ lompatT: number;
}
type EState = 'spawn' | 'move' | 'wind' | 'act' | 'rest' | 'hurt' | 'air' | 'down' | 'getup' | 'rontek' | 'stun' | 'leap' | 'dash' | 'cast' | 'dead';
export interface Enemy {
  id: number; kind: EnemyKind; def: EnemyDef; x: number; y: number; vx: number; vy: number; face: number; ground: boolean;
  st: EState; t: number; hp: number; poise: number; cd: number; strike: Strike | null; seq: Strike[]; act: string; hitDone: boolean;
  anim: string; animT: number; flash: number; phase: number; rises: number; burn: number; tx: number; ty: number; count: number; last: string; delay: number; side: number;
}
export interface Shot { id: number; kind: 'geni' | 'maung' | 'tusuk' | 'ember' | 'crow' | 'wave' | 'keris' | 'horse'; x: number; y: number; vx: number; vy: number; t: number; life: number; foe: boolean; dmg: number; hit: Set<number>; hp: number; dist: number }
export interface Ramuan { x: number; y: number; vx: number; vy: number; t: number }
export interface Fire { x: number; t: number; life: number; foe: boolean; tick: number; size: number }
export interface Mark { x: number; t: number; dur: number; kind: 'keris' | 'cakar' | 'tombak' | 'leap' | 'horse' | 'line'; dir: number; w: number }

const G = 2300, GULING = 0.36;
const AURA: Partial<Record<EnemyKind, string>> = { pamor: '#ffbe48', arok: '#ff5a1c', siliwangi: '#ffe2a0', penangsang: '#9a4dff', sutawijaya: '#4fc3ff' };
const over = (ax0: number, ay0: number, ax1: number, ay1: number, bx0: number, by0: number, bx1: number, by1: number) => ax0 < bx1 && ax1 > bx0 && ay0 < by1 && ay1 > by0;

export interface Save { enc: number; x: number; ajian: AjianId[]; read: string[]; keris: PusakaId[]; held: PusakaId; panca: boolean }

export class World {
  stage: Stage; r: Rng; time = 0; events: Ev[] = [];
  p: Player; foes: Enemy[] = []; shots: Shot[] = []; fires: Fire[] = []; marks: Mark[] = []; ramuan: Ramuan[] = [];
  arena: { x0: number; x1: number } | null = null; enc = 0; wave = -1; pending: Spawn[] = []; waveT = 0; bossOn = false; bossDone = false; endT = 0;
  hitstop = 0; slow = 0; cutin = 0; private kendi = false; /** tokoh yang sudah dikalahkan, satu tingkat kesaktian tiap tokoh */ tingkat = 0; private naik = 0; combo = 0; comboT = 0; maxCombo = 0; taken = 0; kills = 0;
  keris: PusakaId[]; ajian: Set<AjianId>; read = new Set<string>(); started = false; over: '' | 'clear' | 'dead' = ''; endlessN = 0;
  private echoes: { t: number; id: number; dmg: number }[] = []; private bolts: { t: number; x: number }[] = []; private uid = 1;
  private buf = { attack: 0, upAttack: false, downAttack: false, jump: 0, dash: 0, swap: 0, ride: 0, ajian: 0 as 0 | AjianId, ajT: 0 };
  checkpoint = { enc: 0, x: 120 };

  /** `punya`: pusaka yang sudah direbut. Tanpa satu pun, pemain memegang keris biasa. */
  constructor(id: StageId, from?: Save, seed = 7, punya: PusakaId[] = warisan(id)) {
    this.stage = STAGES[id]; this.r = rng(seed);
    this.keris = [...(from?.keris ?? (punya.length ? punya : ['lurus' as const]))]; this.ajian = new Set(from?.ajian ?? this.stage.ajian);
    this.tingkat = this.keris.filter((q) => q !== 'lurus').length; const nyawa = 100 + SAKTI.nyawa * this.tingkat;
    if (from) { this.enc = from.enc; this.checkpoint = { enc: from.enc, x: from.x }; this.read = new Set(from.read); this.started = true; }
    const x = from?.x ?? (this.stage.endless ? 850 : 120);
    this.p = {
      x, y: this.stage.ground(x), vx: 0, vy: 0, face: 1, ground: true, st: 'free', t: 0, hp: nyawa, maxHp: nyawa, energy: 50, keris: from?.held ?? this.keris[this.keris.length - 1]!, hits7: 0, black: false,
      move: null, hitSet: new Set(), chain: 0, chainT: 0, airJumps: 1, airSwings: 0, airDash: true, dashCd: 0, inv: 0.5, dodgeLock: false, shield: 0, ajian: 0, fired: false, pancasona: PANCASONA.kali, anim: 'idle', animT: 0, landT: 0, duck: false, roll: false, lompatT: 9,
    };
  }

  save(): Save { return { ...this.checkpoint, ajian: [...this.ajian], read: [...this.read], keris: [...this.keris], held: this.p.keris, panca: true }; }
  floor(x: number) { return this.stage.ground(x); }
  get bisaPacu() { return this.keris.includes(HADIAH.sutawijaya); }
  get boss() { return this.foes.find((e) => e.def.boss && e.st !== 'dead'); }
  private ev(e: Ev) { this.events.push(e); }

  step(dt: number, c: Cmd) {
    const b = this.buf;
    if (c.attack) { b.attack = 0.17; b.upAttack = c.up; b.downAttack = c.down; }
    if (c.ride && this.bisaPacu) b.ride = 0.2;
    if (c.jump) b.jump = 0.13; if (c.dash) b.dash = 0.13; if (c.swap) b.swap = 0.2; if (c.ajian) { b.ajian = c.ajian; b.ajT = 0.2; }
    if (!this.started) { this.started = true; if (this.stage.intro) this.ev({ type: 'narasi', id: this.stage.intro }); }
    if (this.cutin > 0) { this.cutin -= dt; return; }
    if (this.hitstop > 0) { this.hitstop -= dt; return; }
    b.ride -= dt; b.attack -= dt; b.jump -= dt; b.dash -= dt; b.swap -= dt; b.ajT -= dt;
    this.time += dt; this.slow = Math.max(0, this.slow - dt);
    const wdt = this.slow > 0 ? dt * 0.22 : dt, pdt = this.slow > 0 ? dt * 0.85 : dt;
    this.comboT -= dt; if (this.comboT <= 0) this.combo = 0;
    this.stepPlayer(pdt, c);
    for (const e of this.foes) this.stepFoe(e, wdt);
    this.stepShots(wdt); this.stepFires(wdt); this.stepLate(wdt); this.stepRamuan(dt); this.separate();
    this.foes = this.foes.filter((e) => !(e.st === 'dead' && e.t > 0.9));
    this.flow(dt);
  }

  // ───────────────────────────── alur babak
  private flow(dt: number) {
    const p = this.p, s = this.stage;
    if (this.over) return;
    if (this.naik > 0 && (this.naik -= dt) <= 0) { this.tingkat++; p.maxHp += SAKTI.nyawa; p.hp = Math.min(p.maxHp, p.hp + SAKTI.nyawa); this.ev({ type: 'sakti', x: p.x, y: p.y, tingkat: this.tingkat }); }
    for (const st of s.stones) if (!this.read.has(st.lore) && !this.arena && p.ground && Math.abs(p.x - st.x) < 60) {
      this.read.add(st.lore); if (st.unlock) this.ajian.add(st.unlock);
      p.hp = Math.min(p.maxHp, p.hp + 35); p.energy = Math.min(100, p.energy + 30);
      this.ev({ type: 'lore', id: st.lore, unlock: st.unlock });
    }
    const enc: Encounter | undefined = s.encounters[this.enc];
    if (!enc && s.boss && !this.kendi) { this.kendi = true; const x = s.boss.x - RAMUAN.jarak; this.ramuan = [{ x, y: this.floor(x), vx: 0, vy: 0, t: 0 }]; }
    if (!this.arena) {
      if (enc && p.x > enc.x - 120) {
        this.arena = { x0: enc.x - enc.w / 2, x1: enc.x + enc.w / 2 }; this.wave = -1; this.waveT = 0.5;
        this.checkpoint = { enc: this.enc, x: enc.x - 180 }; this.ev({ type: 'arena', on: true });
      } else if (!enc && s.boss && !this.bossOn && p.x > s.boss.x - 160) {
        this.bossOn = true; this.arena = { x0: s.boss.x - s.boss.w / 2, x1: s.boss.x + s.boss.w / 2 }; this.checkpoint = { enc: this.enc, x: s.boss.x - 260 };
        this.spawn({ k: s.boss.k, dx: 330 }, s.boss.x); this.foes[this.foes.length - 1]!.st = 'move';
        if (p.st === 'ride') this.anim('idle');
        p.vx = 0; this.setP('free'); this.ev({ type: 'arena', on: true }); this.ev({ type: 'dialog', id: s.boss.before }); this.ev({ type: 'boss', kind: s.boss.k });
      }
    } else {
      this.pending = this.pending.filter((q) => { q.delay = (q.delay ?? 0) - dt; if (q.delay > 0) return true; this.spawn(q, (this.arena!.x0 + this.arena!.x1) / 2); return false; });
      const alive = this.pending.length || this.foes.some((e) => e.st !== 'dead');
      if (this.bossOn) {
        if (!alive && !this.bossDone) { this.bossDone = true; this.endT = 1.6; }
        if (this.bossDone && (this.endT -= dt) <= 0) { this.over = 'clear'; this.setP('cheer'); this.anugerah(s.boss!.k); this.ev({ type: 'dialog', id: s.boss!.after }); this.ev({ type: 'clear' }); }
      } else if (!alive && enc && (this.waveT -= dt) <= 0) {
        this.wave++; this.waveT = 0.7;
        if (s.endless) { this.endlessN++; this.pending = endlessWave(this.endlessN, this.r); p.hp = Math.min(p.maxHp, p.hp + 12); this.ev({ type: 'wave', n: this.endlessN }); if (this.endlessN % 5 === 0) this.jatuhkanRamuan(enc.x, this.floor(enc.x) - 320); }
        else if (this.wave < enc.waves.length) this.pending = enc.waves[this.wave]!.map((q) => ({ ...q }));
        else { this.arena = null; this.enc++; p.hp = Math.min(p.maxHp, p.hp + 20); this.ev({ type: 'arena', on: false }); }
      }
    }
  }

  /** Pusaka milik tokoh yang rebah berpindah tangan; keris biasa pun disimpan. */
  private anugerah(k: Bos) {
    const id = HADIAH[k], p = this.p; if (this.keris.includes(id)) return;
    this.keris = [...this.keris.filter((q) => q !== 'lurus'), id]; p.keris = id; p.hits7 = 0; this.ev({ type: 'hadiah', pusaka: id });
  }

  spawn(q: Spawn, cx: number) {
    const def = ENEMIES[q.k], a = this.arena;
    let x = cx + q.dx; if (a) x = clamp(x, a.x0 + 50, a.x1 - 50);
    if (Math.abs(x - this.p.x) < 200) x = clamp(this.p.x + sign(q.dx) * 320, (a?.x0 ?? 0) + 50, (a?.x1 ?? this.stage.length) - 50);
    this.foes.push({
      id: this.uid++, kind: q.k, def, x, y: this.floor(x) + (def.fly ? -200 : 0), vx: 0, vy: 0, face: x > this.p.x ? -1 : 1, ground: !def.fly, st: 'spawn', t: 0,
      hp: def.hp * (this.stage.endless ? 1 + this.endlessN * 0.03 : 1), poise: def.poise, cd: 0.5 + this.r() * 0.8, strike: null, seq: [], act: '', hitDone: false, anim: 'idle', animT: 0, flash: 0, phase: 1, rises: 0, burn: 0, tx: x, ty: 0, count: 0, last: '', delay: 0, side: sign(q.dx),
    });
  }

  // ───────────────────────────── pemain
  private setP(st: PState) { const p = this.p; p.st = st; p.t = 0; p.fired = false; }
  private anim(a: string, reset = false) { const p = this.p; if (p.anim !== a || reset) { p.anim = a; p.animT = 0; } }

  private stepPlayer(dt: number, c: Cmd) {
    const p = this.p, b = this.buf, k = PUSAKA[p.keris];
    p.t += dt; p.animT += dt; p.inv = Math.max(0, p.inv - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.shield = Math.max(0, p.shield - dt); p.landT = Math.max(0, p.landT - dt); p.lompatT += dt;
    p.energy = Math.min(100, p.energy + dt * 2.2 * (1 + SAKTI.tenaga * this.tingkat)); p.chainT -= dt; if (p.chainT <= 0) p.chain = 0;
    const act = !this.over && p.st !== 'dead' && p.st !== 'down';
    if (p.st === 'ride' && (p.t >= PACU.duration || b.ride > 0 || b.jump > 0 || b.dash > 0 || b.ajT > 0 || !act)) {
      b.ride = 0; this.setP('free'); p.vx *= 0.4;
      this.ev({ type: 'land', x: p.x, y: p.y, dir: p.face });
    }
    const move = p.move ? (MOVES[p.move] as Move) : null, spd = k.speed;
    const canCancel = p.st === 'free' || (p.st === 'atk' && move && p.t * spd > move.cancel) || (p.st === 'plungeLand' && p.t > 0.14);

    if (act) {
      if (b.swap > 0 && this.keris.length > 1 && p.st !== 'hurt') { b.swap = 0; p.keris = this.keris[(this.keris.indexOf(p.keris) + 1) % this.keris.length]!; p.hits7 = 0; this.ev({ type: 'swap', x: p.x, y: p.y - 110, dir: p.face }); }
      if (b.dash > 0 && p.dashCd <= 0 && (canCancel || p.st === 'atk' || p.st === 'cast' && p.t > 0.45) && (p.ground || p.airDash)) {
        b.dash = 0; p.roll = p.ground; p.dashCd = p.roll ? 0.5 : 0.42; if (!p.ground) p.airDash = false; if (c.mx) p.face = sign(c.mx);
        this.setP('dash'); p.move = null; p.vx = p.face * (p.roll ? 760 : 980); p.vy = 0; p.inv = Math.max(p.inv, 0.02); p.dodgeLock = false; this.anim(p.roll ? 'guling' : 'dash', true); this.ev({ type: p.roll ? 'guling' : 'dash', x: p.x, y: p.y, dir: p.face });
      } else if (b.ride > 0 && canCancel && p.ground) {
        b.ride = 0;
        if (p.energy < PACU.cost) this.ev({ type: 'fizzle', x: p.x, y: p.y - 150, dir: p.face });
        else {
          p.energy -= PACU.cost; p.move = null; p.chain = 0; p.hitSet.clear();
          if (c.mx) p.face = sign(c.mx);
          this.setP('ride'); this.anim('pacu', true);
          p.inv = Math.max(p.inv, 0.6);
          this.ev({ type: 'ride', x: p.x, y: p.y, dir: p.face });
        }
      } else if (b.ajT > 0 && canCancel && this.ajian.has(b.ajian as AjianId) && (p.ground || b.ajian === 3)) {
        const id = b.ajian as AjianId, a = AJIAN[id]; b.ajT = 0;
        if (p.energy < a.cost) this.ev({ type: 'fizzle', x: p.x, y: p.y - 150, dir: p.face });
        else {
          p.energy -= a.cost; if (c.mx) p.face = sign(c.mx); p.ajian = id; p.move = null; this.setP('cast'); this.anim(a.clip, true); p.vx = 0;
          if (id === 4) { this.cutin = 1.15; p.inv = 2.6; this.ev({ type: 'cutin', ajian: 4 }); }
          this.ev({ type: 'cast', ajian: id, x: p.x, y: p.y });
        }
      } else if (c.up && p.ground && p.st === 'atk' && p.move && GROUND_CHAIN.includes(p.move) && !p.fired && p.t < 0.08) {
        // Terima juga J sesaat sebelum W selama tebasan belum keluar.
        b.attack = 0; this.attack('launcher'); p.chain = 0;
      } else if (b.jump > 0 && canCancel && (p.ground || p.airJumps > 0)) {
        b.jump = 0;
        if (c.down && p.ground && p.y < this.floor(p.x) - 20) { p.y += 6; p.ground = false; p.vy = 60; }
        else { if (!p.ground) p.airJumps--; else p.lompatT = 0; p.vy = p.ground ? -900 : -780; p.ground = false; this.setP('free'); p.move = null; this.anim('jump', true); this.ev({ type: 'jump', x: p.x, y: p.y, dir: p.face }); }
      } else if (b.attack > 0) {
        if (p.st === 'dash' && p.t > 0.05) { b.attack = 0; this.attack('dashAtk'); }
        else if (canCancel) {
          if (c.mx) p.face = sign(c.mx);
          b.attack = 0;
          if (p.ground) {
            if (b.upAttack || c.up) { this.attack('launcher'); p.chain = 0; }
            else if (b.downAttack || c.down) { this.attack('sapu'); p.chain = 0; }
            else { this.attack(GROUND_CHAIN[p.chain % 4]!); p.chain++; p.chainT = 0.75; }
          } else if ((b.upAttack || c.up) && p.lompatT < 0.2) { this.attack('launcher'); p.chain = 0; p.airSwings = 1; // Angkat juga bisa dilakukan sesaat setelah melompat.
          } else if (b.downAttack || c.down) { this.setP('plunge'); p.move = null; p.vx *= 0.2; p.vy = 1250; p.hitSet.clear(); this.anim('plunge', true); }
          else { this.attack(AIR_CHAIN[p.chain % 3]!); p.chain++; p.chainT = 0.6; if (++p.airSwings <= 3) p.vy = Math.min(p.vy, -120); }
        }
      }
    }

    // keadaan
    const accel = p.ground ? 3600 : 2100; p.duck = (act && p.st === 'free' && p.ground && c.down) || p.move === 'sapu';
    if (p.st === 'free') {
      if (p.duck && c.mx) p.face = sign(c.mx);
      if (act && c.mx && !p.duck) { p.vx = approach(p.vx, c.mx * 350, accel * dt); p.face = sign(c.mx); } else p.vx = approach(p.vx, 0, accel * dt);
      if (!c.jumpHeld && p.t > 0.08 && p.vy < -500) p.vy = -500; // ketukan singkat tetap lompatan yang terlihat, menahan tombol menambah tinggi
      if (!p.ground) this.anim(p.vy < 0 && p.anim === 'jump' ? 'jump' : p.vy < 60 && p.anim === 'jump' ? 'jump' : 'fall');
      else if (p.duck) this.anim('duck'); else if (Math.abs(p.vx) > 60) this.anim('run'); else if (p.landT > 0) this.anim('land'); else this.anim('idle');
    } else if (p.st === 'ride') {
      this.pacu(dt, c);
    } else if (p.st === 'atk' && p.move) {
      const m = MOVES[p.move] as Move, t = p.t * spd; p.animT = t;
      p.vx = t < m.a1 ? p.face * m.lunge * (1 - t / m.a1 * 0.5) : approach(p.vx, 0, 2600 * dt);
      if (!p.ground && p.move !== 'dashAtk' && p.airSwings <= 3) p.vy = Math.min(p.vy, 90);
      if (t >= m.a0 && !p.fired) {
        p.fired = true;
        if (p.keris === 'kujang') p.black = !p.black;
        const color = p.keris === 'kujang' && p.black ? '#6a5cff' : k.color;
        if (p.keris === 'kujang' && (p.move === 'atk4' || p.move === 'air3')) { this.shoot('maung', p.x + p.face * 40, p.y - 20, p.face * 1050, 0, 0.55, false, 17); this.ev({ type: 'maung', x: p.x, y: p.y, dir: p.face }); }
        if (p.keris === 'plered' && (p.move === 'atk4' || p.move === 'atk3')) { this.shoot('tusuk', p.x + p.face * 120, p.y, p.face * 2100, 0, p.move === 'atk4' ? 0.26 : 0.12, false, p.move === 'atk4' ? 18 : 6); this.ev({ type: 'tusuk', x: p.x + p.face * 90, y: p.y - 108, dir: p.face }); }
        if (m.arc) this.ev({ type: 'slash', x: p.x, y: p.y, face: p.face, arc: { ...m.arc, r: m.arc.r * k.reach }, color, core: k.core, heavy: !!m.heavy, who: 0 });
        if (m.thrust) this.ev({ type: 'thrust', x: p.x, y: p.y - 112, face: p.face, len: (m.box[2] + 30) * k.reach, color, core: k.core });
      }
      if (t >= m.a0 && t <= m.a1 + 0.02) this.sweep(m.box, m, p.move === 'launcher');
      if (t >= m.dur) { this.setP('free'); p.move = null; }
    } else if (p.st === 'dash') {
      const lama = p.roll ? GULING : 0.22; p.vx = p.face * (p.roll ? lerp(760, 400, clamp(p.t / lama, 0, 1)) : lerp(980, 420, clamp(p.t / lama, 0, 1))); p.vy = 0; p.inv = Math.max(p.inv, 0.03);
      if (p.t > lama) { this.setP('free'); p.vx = p.face * 330; }
    } else if (p.st === 'cast') {
      const a = AJIAN[p.ajian as AjianId]; p.vx = approach(p.vx, 0, 3000 * dt); if (!p.ground) p.vy = Math.min(p.vy, 40);
      if (p.t >= a.at && !p.fired) { p.fired = true; this.cast(p.ajian as AjianId); }
      const end = p.ajian === 4 ? 1.35 : p.ajian === 1 ? 0.55 : 0.5;
      if (p.t > end) this.setP('free');
    } else if (p.st === 'hurt') { p.vx = approach(p.vx, 0, 900 * dt); if (p.t > 0.32) this.setP('free'); }
    else if (p.st === 'plunge') { p.vy = 1350; this.sweepSoft([-40, -120, 70, 40], 6); }
    else if (p.st === 'plungeLand') { p.vx = 0; if (p.t > 0.32) this.setP('free'); }
    else if (p.st === 'down') {
      p.vx = approach(p.vx, 0, 800 * dt);
      if (p.ground && p.t > 1.1) { // Pancasona: raga yang masih menyentuh bumi hidup kembali
        p.pancasona--; p.hp = PANCASONA.hp; p.energy = Math.min(100, p.energy + 40); p.inv = 2; this.setP('free'); this.slow = 0.5;
        this.ev({ type: 'revive', x: p.x, y: p.y, dir: 1 });
        for (const e of this.foes) if (Math.abs(e.x - p.x) < 320 && e.st !== 'dead' && e.st !== 'rontek') { this.push(e, sign(e.x - p.x), 520, 300); }
      }
    } else if (p.st === 'dead') p.vx = approach(p.vx, 0, 800 * dt);

    // fisika
    const wasGround = p.ground;
    if (p.st !== 'dash') p.vy += (p.st === 'atk' && !p.ground && p.airSwings <= 3 ? G * 0.34 : G) * dt;
    const py = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
    const lo = this.arena ? this.arena.x0 + 30 : 40, hi = this.arena ? this.arena.x1 - 30 : this.stage.length - 40; p.x = clamp(p.x, lo, hi);
    if (p.st === 'ride' && ((p.x === lo && p.vx < 0) || (p.x === hi && p.vx > 0))) {
      p.vx = 0;
      if (!c.mx) p.face = p.x === lo ? 1 : -1;
    }
    let g = this.floor(p.x);
    if (p.vy >= 0 && p.st !== 'plunge') for (const q of this.stage.platforms) if (Math.abs(p.x - q.x) < q.w / 2 && py <= q.y + 3 && p.y >= q.y - 2) g = Math.min(g, q.y);
    const stick = wasGround && p.vy >= 0 && p.y > g - 14;
    if (p.y >= g || stick) {
      p.y = g; if (!wasGround) {
        p.airJumps = 1; p.airSwings = 0; p.airDash = true;
        if (p.st === 'plunge') { this.setP('plungeLand'); this.anim('plungeLand', true); this.ev({ type: 'plunge', x: p.x, y: p.y, dir: p.face }); p.hitSet.clear(); this.sweep([-150, -120, 150, 30], { ...MOVES.atk4, dmg: 14, lift: 520, kb: 260 } as Move, false); }
        else { p.landT = 0.16; if (p.vy > 300) this.ev({ type: 'land', x: p.x, y: p.y, dir: p.face }); if (p.st === 'atk') { this.setP('free'); p.move = null; p.chain = 0; } }
      }
      p.vy = 0; p.ground = true;
    } else p.ground = false;
  }

  /** Sekali hantam per musuh untuk satu panggilan. Tebasan di pelana tetap dikendalikan pemain. */
  private pacu(dt: number, c: Cmd) {
    const p = this.p, k = PUSAKA[p.keris], b = this.buf;
    if (c.mx) p.face = sign(c.mx);
    p.vx = approach(p.vx, p.face * PACU.speed, 6200 * dt);
    if (p.anim === 'sabet' && p.animT >= 0.46) this.anim('pacu');
    if (b.attack > 0 && p.anim !== 'sabet') {
      b.attack = 0; p.fired = false; this.anim('sabet', true);
    }
    const tebas = p.anim === 'sabet' && p.animT >= 0.1 && !p.fired;
    if (tebas) {
      p.fired = true;
      this.ev({ type: 'slash', x: p.x, y: p.y, face: p.face, arc: { cx: 18, cy: -174, r: 165 * k.reach, w: 34, from: 222, to: 40 }, color: k.color, core: k.core, heavy: true, who: 0 });
    }
    for (const e of this.foes) {
      if (e.st === 'dead' || e.st === 'spawn') continue;
      const depan = p.x + p.face * 178 * k.reach;
      if (tebas && this.touches(e, Math.min(p.x, depan), p.y - 265, Math.max(p.x, depan), p.y - 52)) {
        this.strikeFoe(e, 16 * k.dmg, p.face, { kb: 280, lift: 160, heavy: true, stop: 0.045, launcher: false, blade: true });
      }
      if (p.hitSet.has(e.id) || e.hp <= 0 || e.st === 'rontek' || p.vx * p.face < 200) continue;
      const x = p.x + p.face * 65;
      if (this.touches(e, x - 64, p.y - 154, x + 64, p.y)) {
        p.hitSet.add(e.id);
        this.strikeFoe(e, 28, p.face, { kb: 520, lift: 490, heavy: true, stop: 0.055, launcher: true, blade: false });
      }
    }
  }

  private attack(id: MoveId) { const p = this.p; this.setP('atk'); p.move = id; p.hitSet.clear(); this.anim(MOVES[id].clip, true); }

  private eachIn(b: Box, fn: (e: Enemy) => void) {
    const p = this.p, k = PUSAKA[p.keris].reach, box = [b[0], b[1], b[2] * k, b[3]] as const, x0 = p.face > 0 ? p.x + box[0] : p.x - box[2], x1 = p.face > 0 ? p.x + box[2] : p.x - box[0];
    for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !p.hitSet.has(e.id) && this.touches(e, x0, p.y + box[1], x1, p.y + box[3])) fn(e);
    for (const s of this.shots) if (s.foe && (s.kind === 'crow' || s.kind === 'ember') && over(x0, p.y + box[1], x1, p.y + box[3], s.x - 18, s.y - 18, s.x + 18, s.y + 18)) { s.life = 0; this.addCombo(); this.ev({ type: 'hit', x: s.x, y: s.y, dir: p.face, dmg: 0, heavy: false, color: PUSAKA[p.keris].color }); }
  }
  touches(e: Enemy, x0: number, y0: number, x1: number, y1: number) {
    const w = e.def.w / 2, low = e.st === 'down' || e.st === 'rontek';
    return over(x0, y0, x1, y1, e.x - w - (low ? 50 : 0), e.y - (low ? 70 : e.def.fly ? 45 : e.def.h), e.x + w + (low ? 50 : 0), e.y + (e.def.fly ? 45 : 0));
  }
  private sweep(box: Box, m: Move, launcher: boolean) {
    this.eachIn(box, (e) => { this.p.hitSet.add(e.id); this.p.airSwings = 0; this.strikeFoe(e, m.dmg * PUSAKA[this.p.keris].dmg, this.p.face, { kb: m.kb, lift: m.lift, heavy: !!m.heavy, stop: m.stop, launcher, blade: true }); });
  }
  private sweepSoft(box: Box, dmg: number) { this.eachIn(box, (e) => { this.p.hitSet.add(e.id); this.strikeFoe(e, dmg, this.p.face, { kb: 40, lift: -300, heavy: false, stop: 0.02, launcher: false, blade: true }); }); }

  private addCombo() { this.combo++; this.comboT = 2.4; this.maxCombo = Math.max(this.maxCombo, this.combo); }

  strikeFoe(e: Enemy, dmg: number, dir: number, o: { kb: number; lift: number; heavy: boolean; stop: number; launcher: boolean; blade: boolean; ajian?: AjianId }) {
    const p = this.p, col = o.ajian ? AJIAN[o.ajian].color : PUSAKA[p.keris].color, hx = e.x - dir * e.def.w * 0.2, hy = e.y - (e.def.fly ? 0 : e.st === 'down' || e.st === 'rontek' ? 30 : e.def.h * 0.55);
    if (e.st === 'dead') return;
    if (e.st === 'rontek') { // hanya bisa dihabisi dengan diangkat dari tanah
      if (o.launcher) { e.vy = -900; e.vx = dir * 60; e.y -= 4; e.ground = false; this.ev({ type: 'hit', x: hx, y: hy, dir, dmg: 0, heavy: true, color: col, ajian: o.ajian }); this.kill(e, dir, true); this.hitstop = 0.16; this.slow = 0.7; }
      return;
    }
    if (o.blade) {
      if (p.keris === 'kober') { dmg *= 1 + (1 - p.hp / p.maxHp) * 0.8; this.echoes.push({ t: 0.13, id: e.id, dmg: dmg * 0.32 }); if (p.hp < p.maxHp * 0.5) { p.hp = Math.min(p.maxHp, p.hp + dmg * 0.07); } }
      else if (p.keris === 'plered') { if (Math.abs(e.x - p.x) > 165) { dmg *= 1.45; o = { ...o, heavy: true }; } }
      else if (p.keris === 'kujang') { if (p.black) dmg *= 1.3; else p.energy = Math.min(100, p.energy + 3); }
      else if (p.keris === 'gandring' && ++p.hits7 >= 7) { p.hits7 = 0; this.curse(e, dir); }
      p.energy = Math.min(100, p.energy + 3.4);
    }
    if (e.st === 'stun') dmg *= 1.35; dmg *= 1 + SAKTI.tebasan * this.tingkat;
    dmg = Math.round(dmg * (0.94 + this.r() * 0.12)); e.hp -= dmg; e.flash = 0.09; this.addCombo();
    this.hitstop = Math.max(this.hitstop, o.stop); this.ev({ type: 'hit', x: hx, y: hy, dir, dmg, heavy: o.heavy, color: col, ajian: o.ajian });
    if (e.hp <= 0) return this.finish(e, dir, o);
    if (e.def.poise) {
      if (e.st === 'stun' && !e.def.boss && e.kind !== 'turangga' && o.lift > 0) return this.push(e, dir, o.kb, o.lift);
      if (e.st !== 'stun' && e.st !== 'leap' && e.st !== 'dash') { e.poise -= dmg * (o.heavy ? 1.5 : 1) * (o.ajian ? 1.8 : 1); if (e.poise <= 0) { this.setE(e, 'stun'); e.anim = 'kneel'; e.vx = dir * 120; this.ev({ type: 'stun', x: e.x, y: e.y - 200, kind: e.kind, dir }); } }
      if (e.def.boss && e.phase === 1 && e.hp < e.def.hp * 0.5 && !this.stage.endless) { e.phase = 2; this.ev({ type: 'phase', x: e.x, y: e.y - 120, kind: e.kind, dir }); this.ev({ type: 'narasi', id: this.stage.boss!.mid }); this.setE(e, 'rest'); e.cd = 0.5; e.act = ''; this.push2(e); }
      else if (e.def.boss && e.hp < e.def.hp * 0.5) e.phase = 2;
      return;
    }
    this.push(e, dir, o.kb, e.ground ? Math.max(0, o.lift) : o.lift || 160);
  }
  private push2(e: Enemy) { const p = this.p; p.vx = sign(p.x - e.x) * 500; p.inv = Math.max(p.inv, 0.8); }

  private push(e: Enemy, dir: number, kb: number, lift: number) {
    if (e.def.boss) return;
    if (e.kind === 'turangga') lift = 0;
    e.face = -dir; e.vx = dir * kb; e.strike = null; e.seq = [];
    if (e.def.fly) { e.vy = -lift * 0.3; this.setE(e, 'hurt'); e.anim = 'hurt'; return; }
    if (lift > 0 || !e.ground) { e.vy = -lift; e.ground = false; this.setE(e, 'air'); e.anim = 'air'; e.y -= 2; }
    else { this.setE(e, 'hurt'); e.anim = 'hurt'; }
  }

  private finish(e: Enemy, dir: number, o: { launcher: boolean; lift: number; kb: number }) {
    if (e.kind === 'rontek' && e.ground && !o.launcher && e.rises < 2) { // masih menyentuh tanah: raganya akan menyatu lagi
      e.hp = 0; e.rises++; this.setE(e, 'rontek'); e.anim = 'down'; e.vx = 0; e.strike = null; this.ev({ type: 'fell', x: e.x, y: e.y, kind: e.kind, dir }); return;
    }
    this.kill(e, dir, e.kind === 'rontek');
    e.vx = dir * Math.max(200, o.kb); e.vy = e.def.boss ? -260 : -Math.max(320, o.lift * 0.6); e.ground = false; e.y -= 3;
  }
  private kill(e: Enemy, dir: number, rontek = false) {
    this.setE(e, 'dead'); e.anim = e.def.boss ? 'kneel' : 'air'; e.strike = null; this.kills++; this.p.energy = Math.min(100, this.p.energy + 6);
    this.ev({ type: 'kill', x: e.x, y: e.y - (e.def.fly ? 0 : e.def.h * 0.5), dir, kind: e.kind, rontek });
    if (e.def.boss) { if (!this.keris.includes(HADIAH[e.kind as Bos])) this.naik = 0.6; this.hitstop = 0.3; this.slow = 1.6; this.shots = this.shots.filter((s) => !s.foe); this.fires = this.fires.filter((f) => !f.foe); this.marks = []; if (this.stage.endless) this.anugerah(e.kind as Bos); }
  }

  /** Di gelanggang tanpa akhir kendinya turun di tengah, bersama datangnya tokoh. Kendi baru menggantikan yang tertinggal. */
  jatuhkanRamuan(x: number, y: number) {
    this.ramuan = [{ x, y, vx: 0, vy: 0, t: 0 }]; this.ev({ type: 'ramuan', x, y, dir: 1 });
  }
  private stepRamuan(dt: number) {
    const p = this.p, a = this.arena;
    this.ramuan = this.ramuan.filter((r) => {
      r.t += dt; r.vy += G * 0.8 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.x = clamp(r.x, (a?.x0 ?? 0) + 70, (a?.x1 ?? this.stage.length) - 70);
      const g = this.floor(r.x); if (r.y >= g) { r.y = g; r.vy = r.vy > 260 ? -r.vy * 0.36 : 0; r.vx = r.vy ? r.vx * 0.5 : 0; }
      if (r.t < 0.3 || p.hp >= p.maxHp || p.hp <= 0 || this.over || Math.abs(p.x - r.x) > 56 || Math.abs(p.y - r.y) > 120) return true;
      const hp = Math.min(RAMUAN.hp, p.maxHp - p.hp); p.hp += hp; this.ev({ type: 'heal', x: p.x, y: p.y, hp: Math.round(hp) }); return false;
    });
  }

  private curse(src: Enemy, dir: number) {
    const p = this.p; p.hp = Math.max(1, p.hp - 3);
    this.ev({ type: 'curse', x: src.x, y: src.y - (src.def.fly ? 0 : 100), dir }); this.hitstop = 0.13;
    for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && Math.abs(e.x - src.x) < 210) { p.hitSet.add(e.id); this.strikeFoe(e, 22, sign(e.x - p.x), { kb: 330, lift: 360, heavy: true, stop: 0.1, launcher: false, blade: false }); }
  }

  private cast(id: AjianId) {
    const p = this.p, ev = (type: 'geni' | 'braja' | 'shield') => this.ev({ type, x: p.x + p.face * 70, y: p.y - (type === 'geni' ? 0 : 110), dir: p.face });
    if (id === 1) { ev('geni'); this.shoot('geni', p.x + p.face * 60, p.y, p.face * 860, 0, 1.15, false, 16); }
    if (id === 2) { ev('braja'); this.hitstop = 0.08; p.hitSet.clear(); this.eachIn([-10, -230, 300, 20], (e) => { p.hitSet.add(e.id); this.strikeFoe(e, 34, p.face, { kb: 760, lift: 300, heavy: true, stop: 0.13, launcher: true, blade: false, ajian: 2 }); }); p.vx = -p.face * 160; }
    if (id === 3) { ev('shield'); p.shield = SHIELD_DURATION * (1 + SAKTI.lama * this.tingkat); }
    if (id === 4) { const c = this.arena ? (this.arena.x0 + this.arena.x1) / 2 : p.x; const alive = this.foes.filter((e) => e.st !== 'dead'); for (let i = 0; i < 9; i++) { const t = alive[i % Math.max(1, alive.length)]; this.bolts.push({ t: i * 0.09, x: t && i < 6 ? t.x + (this.r() - 0.5) * 40 : c + (this.r() - 0.5) * 1200 }); } }
  }

  hurtPlayer(dmg: number, dir: number, kb: number, src?: Enemy): boolean {
    const p = this.p; if (this.over || p.st === 'down' || p.st === 'dead') return false;
    if (p.st === 'dash') { if (!p.dodgeLock && p.t < 0.2) { p.dodgeLock = true; this.slow = 1; p.inv = 0.5; p.energy = Math.min(100, p.energy + 14); this.ev({ type: 'dodge', x: p.x, y: p.y - 110, dir: p.face }); } return false; }
    if (p.inv > 0) return false;
    if (p.shield > 0) { p.inv = 0.2; this.hitstop = 0.06; this.ev({ type: 'block', x: p.x - dir * 50, y: p.y - 110, dir }); if (src && !src.def.boss) this.push(src, -dir, 420, 0); else if (src) src.poise -= 22; return true; }
    p.hp -= dmg; this.taken += dmg; p.inv = 0.75; this.combo = 0; this.hitstop = 0.07; p.move = null; this.ev({ type: 'hit', x: p.x, y: p.y - 110, dir, dmg, heavy: dmg > 13, color: '#ff3b4a', onPlayer: true });
    p.vx = dir * kb; p.face = -dir;
    if (p.hp <= 0) {
      p.hp = 0; p.vy = -300; p.ground = false; this.slow = 0.9;
      if (p.pancasona > 0) { this.setP('down'); this.anim('down', true); } else { this.setP('dead'); this.anim('down', true); this.over = 'dead'; this.ev({ type: 'dead' }); }
    } else { this.setP('hurt'); this.anim('hurt', true); }
    return true;
  }

  // ───────────────────────────── musuh
  private setE(e: Enemy, st: EState) { e.st = st; e.t = 0; e.animT = 0; e.hitDone = false; }
  private play(e: Enemy, a: string) { if (e.anim !== a) { e.anim = a; e.animT = 0; } }

  private stepFoe(e: Enemy, dt: number) {
    const p = this.p; e.t += dt; e.animT += dt; e.flash = Math.max(0, e.flash - dt); e.cd -= dt; e.burn -= dt;
    const dx = p.x - e.x, dist = Math.abs(dx), dir = sign(dx), calm = this.over !== '' || p.st === 'down';
    if (e.def.fly) this.stepFly(e, dt, dx, calm);
    else switch (e.st) {
      case 'spawn': this.play(e, 'idle'); e.face = dir; if (e.t > 0.45) this.setE(e, 'move'); break;
      case 'move': this.foeMove(e, dt, dist, dir, calm); break;
      case 'wind': {
        const s = e.strike!; e.vx = approach(e.vx, 0, 1500 * dt); this.play(e, s.windClip); e.animT = e.t / s.wind * 0.4;
        if (e.kind !== 'turangga' && e.t < s.wind * 0.55) e.face = dir;
        if (e.t >= s.wind) { this.setE(e, 'act'); this.play(e, s.clip); e.vx = e.face * s.lunge; if (s.arc) this.ev({ type: 'slash', x: e.x, y: e.y, face: e.face, arc: s.arc, color: e.kind === 'siliwangi' && e.seq.length % 2 ? '#6a5cff' : AURA[e.kind] ?? '#e8ecf5', core: '#ffffff', heavy: !!s.heavy, who: e.id }); else if (e.def.beast) { e.vy = -430; e.ground = false; this.ev({ type: 'jump', x: e.x, y: e.y, dir: e.face }); } else if (s.clip === 'hitB') this.ev({ type: 'thrust', x: e.x, y: e.y - 128, face: e.face, len: s.box[2], color: AURA[e.kind] ?? '#dfe6f2', core: '#ffffff' }); }
        break;
      }
      case 'act': {
        const s = e.strike!;
        // Kuda mempertahankan laju sampai lewat sasaran, lalu mengerem.
        if (e.kind !== 'turangga' || e.t > s.a1) e.vx = approach(e.vx, 0, s.lunge * 3.2 * dt);
        e.animT = e.t / s.dur * 0.4;
        if (e.t >= s.a0 && e.t <= s.a1 && !e.hitDone && this.boxHits(e, s.box)) { e.hitDone = true; this.hurtPlayer(s.dmg, e.face, s.kb, e); if (e.st !== 'act') break; }
        if (s.clip === 'hitSlam' && e.count === 0 && e.t > s.a0) { e.count = 1; this.ev({ type: 'slam', x: e.x + e.face * 110, y: e.y, dir: e.face }); if (e.kind === 'rontek') this.shoot('wave', e.x + e.face * 130, this.floor(e.x), e.face * 430, 0, 0.9, true, 10); }
        if (e.t >= s.dur) { e.count = 0; const next = e.seq.shift(); if (next) { e.strike = next; this.setE(e, 'wind'); } else { e.strike = null; this.setE(e, 'rest'); e.cd = e.def.rest * (e.phase === 2 ? 0.65 : 1) * (0.8 + this.r() * 0.5); } }
        break;
      }
      case 'rest': e.vx = approach(e.vx, 0, 1400 * dt); this.play(e, 'idle'); if (e.t > (e.def.boss ? 0.35 : 0.3)) this.setE(e, 'move'); break;
      case 'hurt': e.vx = approach(e.vx, 0, 900 * dt); if (e.t > 0.36) { this.setE(e, 'move'); e.cd = Math.max(e.cd, 0.25); } break;
      case 'air': if (e.ground && e.t > 0.05) { this.setE(e, 'down'); e.anim = 'down'; this.ev({ type: 'land', x: e.x, y: e.y, dir: 1 }); } break;
      case 'down': e.vx = approach(e.vx, 0, 1200 * dt); if (e.t > 0.6) { this.setE(e, 'getup'); e.anim = 'getup'; } break;
      case 'getup': if (e.t > 0.45) { this.setE(e, 'move'); e.cd = 0.4; } break;
      case 'rontek': if (e.t > 3) { e.hp = e.def.hp * 0.5; e.poise = e.def.poise; this.setE(e, 'getup'); e.anim = 'getup'; this.ev({ type: 'rise', x: e.x, y: e.y, kind: e.kind, dir: 1 }); } break;
      case 'stun': e.vx = approach(e.vx, 0, 900 * dt); this.play(e, 'kneel'); if (e.t > (e.def.boss ? 2.3 : 1.5)) { e.poise = e.def.poise; this.setE(e, 'rest'); e.cd = 0.3; } break;
      case 'leap': case 'dash': case 'cast': this.bossAct(e, dt, dir); break;
      case 'dead': e.vx = approach(e.vx, 0, 300 * dt); if (e.def.boss && e.ground) e.vx = 0; break;
    }
    if (!e.def.fly) {
      if (e.st !== 'leap') e.vy += G * (e.st === 'air' ? 0.72 : 1) * dt;
      e.x += e.vx * dt; e.y += e.vy * dt;
      const g = this.floor(e.x);
      if (e.st !== 'leap') { if (e.y >= g || (e.ground && e.vy >= 0)) { if (e.st === 'air' && e.vy > 700) { e.vy = -200; e.y = g - 1; } else { e.y = g; e.vy = 0; e.ground = true; } } else e.ground = false; }
    }
    const a = this.arena; if (a) e.x = clamp(e.x, a.x0 + 30, a.x1 - 30);
  }

  /** Puncak badan pemain dari telapaknya. */
  get puncak() { return this.p.st === 'ride' ? -246 : this.p.duck ? -110 : -170; }
  private boxHits(e: Enemy, box: Box) {
    const p = this.p, x0 = e.face > 0 ? e.x + box[0] : e.x - box[2], x1 = e.face > 0 ? e.x + box[2] : e.x - box[0];
    return over(x0, e.y + box[1], x1, e.y + box[3], p.x - 18, p.y + this.puncak, p.x + 18, p.y - 10);
  }

  private foeMove(e: Enemy, dt: number, dist: number, dir: number, calm: boolean) {
    e.face = dir; const sp = e.def.speed * (e.phase === 2 ? 1.25 : 1);
    if (calm) { e.vx = approach(e.vx, 0, 900 * dt); this.play(e, 'idle'); return; }
    if (e.def.boss) { if (e.cd <= 0) return this.bossPick(e, dist); }
    else {
      const busy = this.foes.filter((o) => o !== e && (o.st === 'wind' || o.st === 'act')).length;
      if (e.cd <= 0 && dist < e.def.range && busy < 2 && Math.abs(this.p.y - e.y) < 200) {
        const strikes = e.def.strikes;
        this.begin(e, e.kind === 'pamor' ? strikes : [strikes[Math.floor(this.r() * strikes.length)]!]);
        return;
      }
    }
    const want = e.kind === 'turangga' ? 425 : e.def.boss ? e.def.range * 0.9 : e.cd > 0.5 ? e.def.range * 1.5 : e.def.range * 0.72;
    const go = dist > want + 24 ? dir : dist < want - 60 ? -dir * 0.6 : 0;
    e.vx = approach(e.vx, go * sp, 1500 * dt);
    this.play(e, Math.abs(e.vx) < 24 ? 'idle' : e.def.boss || Math.abs(e.vx) > 165 ? 'run' : 'walk');
  }
  private begin(e: Enemy, seq: Strike[]) { e.strike = seq[0]!; e.seq = seq.slice(1); e.count = 0; this.setE(e, 'wind'); this.ev({ type: 'warn', x: e.x, y: e.y - e.def.h - 14, kind: e.kind }); }

  private bossPick(e: Enemy, dist: number) {
    const p2 = e.phase === 2, far = dist > 220, opts = ({
      arok: [['combo', dist < 260 ? 4 : 0.6], ['leap', far ? 3 : 1], ['wave', far ? 2.4 : 0.7], ['tujuh', p2 ? 2.4 : 0]],
      siliwangi: [['combo', dist < 260 ? 4 : 0.5], ['maung', far ? 2.8 : 1.2], ['leap', far ? 2.2 : 0.9], ['cakar', p2 ? 2.4 : 0.9]],
      penangsang: [['combo', dist < 260 ? 4 : 0.5], ['blink', 2.6], ['crows', far ? 2 : 0.8], ['rimang', p2 ? 2.4 : 1.1]],
      sutawijaya: [['combo', dist < 340 ? 4 : 0.6], ['blink', 2], ['hujan', p2 ? 2.6 : 1.2], ['kuda', p2 ? 2.2 : 1]],
    } as Record<Bos, [string, number][]>)[e.kind as Bos];
    const w = opts.map(([k, v]) => [k, k === e.last ? 0 : v] as [string, number]); let t = this.r() * w.reduce((s, q) => s + q[1], 0), act = 'combo';
    for (const [k, v] of w) { if ((t -= v) <= 0 && v > 0) { act = k; break; } }
    e.last = e.act = act; e.count = 0;
    if (act === 'combo') { const s = e.def.strikes; this.begin(e, p2 ? [s[0]!, s[1]!, s[0]!, s[2]!] : [...s]); return; }
    this.setE(e, act === 'leap' ? 'leap' : act === 'blink' ? 'dash' : 'cast'); this.ev({ type: 'warn', x: e.x, y: e.y - e.def.h - 14, kind: e.kind });
    if (act === 'leap') { e.anim = 'windSlam'; e.tx = e.x; }
    if (act === 'blink') { e.anim = 'windB'; }
    if (act !== 'leap' && act !== 'blink') { e.anim = 'summon'; this.ev({ type: 'summon', x: e.x, y: e.y - 200, kind: e.kind, dir: e.face, act }); }
  }

  private bossAct(e: Enemy, dt: number, dir: number) {
    const p = this.p, p2 = e.phase === 2, done = (cd = 1) => { this.setE(e, 'rest'); e.cd = e.def.rest * (p2 ? 0.6 : 1) * cd; e.vx = 0; };
    const a = this.arena!;
    if (e.act === 'leap') {
      const W = 0.38, F = 0.62;
      if (e.t < W) { e.vx = 0; e.face = dir; return; }
      if (e.count === 0) { e.count = 1; e.tx = clamp(p.x + p.vx * 0.2, a.x0 + 60, a.x1 - 60); e.ty = e.x; this.play(e, 'leap'); this.marks.push({ x: e.tx, t: 0, dur: F, kind: 'leap', dir: 1, w: 150 }); this.ev({ type: 'jump', x: e.x, y: e.y, dir: e.face }); }
      const u = clamp((e.t - W) / F, 0, 1); e.vx = 0; e.x = lerp(e.ty, e.tx, u); e.y = this.floor(e.x) - Math.sin(u * Math.PI) * 330; e.ground = false; e.animT = u * 0.7;
      if (u >= 1) {
        e.y = this.floor(e.x); e.ground = true; e.vy = 0; this.ev({ type: 'slam', x: e.x, y: e.y, dir: 1 });
        if (Math.abs(p.x - e.x) < 150 && p.y > e.y - 70) this.hurtPlayer(17, sign(p.x - e.x), 460, e);
        for (const s of [-1, 1]) for (let i = 1; i <= (p2 ? 5 : 3); i++) if (e.kind === 'siliwangi') { if (i < 3) this.marks.push({ x: clamp(e.x + s * i * 150, a.x0 + 20, a.x1 - 20), t: -i * 0.12, dur: 0.5, kind: 'cakar', dir: s, w: 56 }); } else this.fires.push({ x: clamp(e.x + s * i * 88, a.x0, a.x1), t: -i * 0.07, life: 1.5, foe: true, tick: 0, size: 1.1 });
        e.anim = 'hitSlam'; e.animT = 0.16; done(1.3); e.anim = 'hitSlam';
      }
    } else if (e.act === 'wave') {
      e.vx = 0; if (e.t < 0.5) e.face = dir;
      const n = p2 ? 2 : 1; if (e.count < n && e.t > 0.55 + e.count * 0.42) { e.count++; e.anim = 'hitA'; e.animT = 0; this.shoot('wave', e.x + e.face * 90, this.floor(e.x), e.face * 520, 0, 2.2, true, 13); this.ev({ type: 'geni', x: e.x + e.face * 80, y: e.y, dir: e.face }); }
      if (e.t > 0.95 + n * 0.3) done();
    } else if (e.act === 'maung') {
      e.vx = 0; if (e.t < 0.6) e.face = dir;
      const n = p2 ? 2 : 1; if (e.count < n && e.t > 0.7 + e.count * 0.55) { e.count++; e.face = dir; e.anim = 'hitA'; e.animT = 0; this.shoot('maung', e.x + e.face * 70, this.floor(e.x), e.face * 840, 0, 1.3, true, 15); this.ev({ type: 'maung', x: e.x, y: e.y, dir: e.face }); }
      if (e.t > 1.05 + n * 0.45) done();
    } else if (e.act === 'cakar') {
      e.vx = 0; e.face = dir; const n = p2 ? 6 : 4; if (e.count < n && e.t > 0.5 + e.count * 0.26) { const x = clamp(p.x + p.vx * 0.16 + (this.r() - 0.5) * 60, a.x0 + 20, a.x1 - 20); e.count++; this.marks.push({ x, t: 0, dur: 0.56, kind: 'cakar', dir: e.count % 2 ? 1 : -1, w: 56 }); }
      if (e.t > 1.1 + n * 0.26) done(1.1);
    } else if (e.act === 'hujan') { // barisan tombak menyapu gelanggang dari arah bos
      e.vx = 0; const n = 8; if (e.count < n && e.t > 0.55 + e.count * 0.13) { e.count++; const x = e.x + e.face * (60 + e.count * 118); if (x > a.x0 + 10 && x < a.x1 - 10) this.marks.push({ x, t: 0, dur: 0.6, kind: 'tombak', dir: e.face, w: 42 }); if (p2 && e.count % 2) this.marks.push({ x: clamp(p.x + p.vx * 0.2, a.x0 + 20, a.x1 - 20), t: -0.1, dur: 0.6, kind: 'tombak', dir: e.face, w: 42 }); }
      if (e.t < 0.5) e.face = dir; if (e.t > 2) done(1.1);
    } else if (e.act === 'tujuh') {
      e.vx = 0; e.face = dir; if (e.count < 7 && e.t > 0.6 + e.count * 0.27) { const x = clamp(p.x + p.vx * 0.12 + (this.r() - 0.5) * 40, a.x0 + 20, a.x1 - 20); e.count++; this.marks.push({ x, t: 0, dur: 0.62, kind: 'keris', dir: 1, w: 44 }); }
      if (e.t > 3.1) done(1.2);
    } else if (e.act === 'blink') {
      const W = p2 ? 0.4 : 0.52, D = 0.24, n = p2 ? 3 : 1;
      if (e.t < W) { e.vx = 0; if (e.t < W * 0.7) e.face = dir; this.play(e, 'windB'); e.animT = e.t / W * 0.4; if (!e.hitDone) { e.hitDone = true; this.marks.push({ x: e.x, t: 0, dur: W, kind: 'line', dir: e.face, w: 620 }); } return; }
      if (e.t < W + D) {
        if (e.anim !== 'dashAtk') { e.anim = 'dashAtk'; e.animT = 0; e.hitDone = false; this.ev({ type: 'blink', x: e.x, y: e.y - 110, kind: e.kind, dir: e.face }); e.ty = 0; }
        e.vx = e.face * 2500; if (!e.ty && this.boxHits(e, [-60, -170, 130, 0])) { e.ty = 1; this.hurtPlayer(14, e.face, 260, e); }
        return;
      }
      e.vx = approach(e.vx, 0, 16000 * dt); if (e.t > W + D + 0.16) { if (++e.count < n) { this.setE(e, 'dash'); e.anim = 'windB'; } else done(); }
    } else if (e.act === 'crows') {
      e.vx = 0; e.face = dir; const n = p2 ? 7 : 5; if (e.count < n && e.t > 0.5 + e.count * 0.13) { e.count++; const an = -Math.PI / 2 + (e.count - n / 2) * 0.35; this.shoot('crow', e.x, e.y - 190, Math.cos(an) * 260, Math.sin(an) * 260, 4.2, true, 7); }
      if (e.t > 1.5) done();
    } else if (e.act === 'rimang' || e.act === 'kuda') {
      e.vx = 0; e.face = dir; if (!e.count && e.t > 0.4) { e.count = 1; e.side = p.x > (a.x0 + a.x1) / 2 ? -1 : 1; if (this.r() < 0.5) e.side *= -1; this.marks.push({ x: e.side > 0 ? a.x0 : a.x1, t: 0, dur: 0.85, kind: 'horse', dir: e.side, w: a.x1 - a.x0 }); }
      if (e.count === 1 && e.t > 1.25) { e.count = 2; this.shoot('horse', e.side > 0 ? a.x0 - 160 : a.x1 + 160, 0, e.side * 1050, 0, 1.8, true, 17); }
      if (e.t > 1.9) done();
    }
  }

  private stepFly(e: Enemy, dt: number, dx: number, calm: boolean) {
    const p = this.p, fl = this.floor(e.x); e.anim = e.st;
    if (e.st === 'spawn') { if (e.t > 0.5) this.setE(e, 'move'); }
    else if (e.st === 'move') {
      e.face = sign(dx); const tx = p.x - e.side * 250, ty = fl - 165 + Math.sin(this.time * 2.4 + e.id) * 26;
      e.vx = damp(e.vx, clamp((tx - e.x) * 2, -e.def.speed, e.def.speed), 5, dt); e.vy = damp(e.vy, clamp((ty - e.y) * 3, -200, 200), 6, dt);
      if (!calm && e.cd <= 0 && Math.abs(dx) < 460) { e.act = this.r() < 0.5 ? 'dive' : 'spit'; this.setE(e, 'wind'); this.ev({ type: 'warn', x: e.x, y: e.y - 60, kind: e.kind }); }
    } else if (e.st === 'wind') {
      e.vx = damp(e.vx, -e.face * 60, 6, dt); e.vy = damp(e.vy, 0, 6, dt); e.face = sign(dx);
      if (e.t > 0.55) { this.setE(e, 'act'); const tx = p.x - e.x, ty = p.y - 90 - e.y, l = Math.hypot(tx, ty) || 1; if (e.act === 'dive') { e.vx = tx / l * 640; e.vy = ty / l * 640; } else { this.shoot('ember', e.x + e.face * 30, e.y, tx / l * 400, ty / l * 400, 2.4, true, 8); this.ev({ type: 'spit', x: e.x, y: e.y, dir: e.face }); e.vx = -e.face * 220; } }
    } else if (e.st === 'act') {
      if (e.act === 'dive' && !e.hitDone && over(e.x - 34, e.y - 34, e.x + 34, e.y + 34, p.x - 18, p.y + this.puncak, p.x + 18, p.y)) { e.hitDone = true; this.hurtPlayer(10, sign(e.vx), 260, e); if (e.st !== 'act') return; }
      if (e.act !== 'dive') e.vx = damp(e.vx, 0, 5, dt);
      if (e.t > 0.62) { this.setE(e, 'move'); e.cd = e.def.rest * (0.8 + this.r() * 0.6); e.side *= -1; }
    } else if (e.st === 'hurt') { e.vx = damp(e.vx, 0, 4, dt); e.vy = damp(e.vy, 0, 4, dt); if (e.t > 0.4) this.setE(e, 'move'); }
    else if (e.st === 'dead') { e.vy += 900 * dt; }
    e.x += e.vx * dt; e.y = Math.min(e.y + e.vy * dt, fl - 40);
  }

  private separate() {
    for (let i = 0; i < this.foes.length; i++) for (let j = i + 1; j < this.foes.length; j++) {
      const a = this.foes[i]!, b = this.foes[j]!; if (a.st === 'dead' || b.st === 'dead' || a.def.fly !== b.def.fly) continue;
      const d = b.x - a.x, m = (a.def.w + b.def.w) * 0.62; if (Math.abs(d) < m) { const s = (m - Math.abs(d)) * 0.04 * (d || 1 - (i % 2) * 2 > 0 ? sign(d) : 1); a.x -= s; b.x += s; }
    }
  }

  // ───────────────────────────── proyektil, api, petir
  shoot(kind: Shot['kind'], x: number, y: number, vx: number, vy: number, life: number, foe: boolean, dmg: number) { this.shots.push({ id: this.uid++, kind, x, y, vx, vy, t: 0, life, foe, dmg, hit: new Set(), hp: 1, dist: 0 }); }

  private stepShots(dt: number) {
    const p = this.p;
    for (const s of this.shots) {
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.dist += Math.abs(s.vx) * dt;
      if (s.kind === 'geni' || s.kind === 'wave' || s.kind === 'horse' || (s.kind === 'maung' && s.foe)) s.y = this.floor(s.x);
      if (s.kind === 'crow') { const l = Math.hypot(p.x - s.x, p.y - 100 - s.y) || 1, k = s.t > 0.35 ? 1 : 0; s.vx = damp(s.vx, (p.x - s.x) / l * 340, 2.6 * k, dt); s.vy = damp(s.vy, (p.y - 100 - s.y) / l * 340, 2.6 * k, dt); }
      if (!s.foe && (s.kind === 'maung' || s.kind === 'tusuk')) {
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 80, s.y - 150, s.x + 80, s.y + 30)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 380, lift: s.kind === 'maung' ? 420 : 120, heavy: true, stop: 0.07, launcher: false, blade: false }); }
      } else if (s.kind === 'geni') {
        if (s.dist > 42) { s.dist = 0; this.fires.push({ x: s.x, t: 0, life: 2.3, foe: false, tick: 0.2, size: 0.9 + this.r() * 0.5 }); }
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 46, s.y - 150, s.x + 46, s.y)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 200, lift: 280, heavy: true, stop: 0.05, launcher: false, blade: false, ajian: 1 }); }
      } else {
        const b: [number, number, number, number] = s.kind === 'horse' ? [70, -150, 70, 0] : s.kind === 'maung' ? [80, -120, 90, 0] : s.kind === 'wave' ? [30, -82, 30, 0] : [16, -16, 16, 16];
        if (s.foe && over(s.x - b[0], s.y + b[1], s.x + b[2], s.y + b[3], p.x - 16, p.y + this.puncak + 5, p.x + 16, p.y - 6) && !s.hit.has(0)) { if (this.hurtPlayer(s.dmg, sign(s.vx), s.kind === 'horse' ? 560 : s.kind === 'maung' ? 420 : 240)) { s.hit.add(0); if (s.kind === 'ember' || s.kind === 'crow') s.life = 0; } else if (p.st === 'dash') s.hit.add(0); }
        if ((s.kind === 'ember' || s.kind === 'crow') && s.y > this.floor(s.x) - 6) { s.life = 0; if (s.kind === 'ember') this.fires.push({ x: s.x, t: 0, life: 1.2, foe: true, tick: 0, size: 0.8 }); }
      }
      if (this.arena && (s.x < this.arena.x0 - 200 || s.x > this.arena.x1 + 200)) s.life = 0;
    }
    this.shots = this.shots.filter((s) => s.t < s.life);
  }

  private stepFires(dt: number) {
    const p = this.p;
    for (const f of this.fires) {
      f.t += dt; f.tick -= dt; if (f.t < 0.06 || f.t > f.life - 0.25) continue;
      if (f.foe) { if (Math.abs(p.x - f.x) < 30 && p.y > this.floor(f.x) - 60) this.hurtPlayer(7, sign(p.x - f.x), 180); }
      else if (f.tick <= 0) { f.tick = 0.38; for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'rontek' && e.st !== 'spawn' && e.burn <= 0 && Math.abs(e.x - f.x) < 40 && e.y > this.floor(f.x) - 90) { e.burn = 0.38; e.hp -= 3; e.flash = 0.05; this.ev({ type: 'hit', x: e.x, y: e.y - 60, dir: 1, dmg: 3, heavy: false, color: '#ff8a2a' }); if (e.hp <= 0) this.finish(e, sign(e.x - p.x), { launcher: false, lift: 200, kb: 100 }); } }
    }
    this.fires = this.fires.filter((f) => f.t < f.life);
  }

  private stepLate(dt: number) {
    for (const q of this.echoes) { q.t -= dt; if (q.t <= 0) { const e = this.foes.find((o) => o.id === q.id && o.st !== 'dead' && o.st !== 'rontek'); if (e) { const d = Math.max(1, Math.round(q.dmg)); e.hp -= d; e.flash = 0.06; this.ev({ type: 'echo', x: e.x, y: e.y - (e.def.fly ? 0 : e.def.h * 0.55), dir: this.p.face }); this.ev({ type: 'hit', x: e.x, y: e.y - 90, dir: this.p.face, dmg: d, heavy: false, color: '#b06bff' }); if (e.hp <= 0) this.finish(e, this.p.face, { launcher: false, lift: 200, kb: 160 }); } } }
    this.echoes = this.echoes.filter((q) => q.t > 0);
    for (const b of this.bolts) { b.t -= dt; if (b.t <= 0) { this.ev({ type: 'bolt', x: b.x, y: this.floor(b.x) }); for (const e of [...this.foes]) if (e.st !== 'dead' && e.st !== 'spawn' && Math.abs(e.x - b.x) < 95) this.strikeFoe(e, 19, sign(e.x - this.p.x), { kb: 80, lift: 420, heavy: true, stop: 0.03, launcher: true, blade: false, ajian: 4 }); } }
    this.bolts = this.bolts.filter((b) => b.t > 0);
    for (const m of this.marks) { m.t += dt; if (m.t >= m.dur && (m.kind === 'keris' || m.kind === 'cakar' || m.kind === 'tombak')) { this.ev({ type: m.kind, x: m.x, y: this.floor(m.x) }); if (Math.abs(this.p.x - m.x) < (m.kind === 'cakar' ? 52 : 40) && (m.kind !== 'cakar' || this.p.y > this.floor(m.x) - 150)) this.hurtPlayer(11, sign(this.p.x - m.x), 160); } }
    this.marks = this.marks.filter((m) => m.t < m.dur);
  }
}
