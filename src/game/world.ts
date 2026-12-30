import { approach, clamp, damp, lerp, rng, sign, type Rng } from '../core/math.ts';
import type { PusakaId } from '../gfx/keris.ts';
import { PETIRSILI, SABDA, SABDABOS, TOREH, AIR_CHAIN, AJIAN, BAJUL, BALASEWU, BLEDEKSEWU, BANGKIT, BENDE, CAKRA, CANDRASA, WASKITA, TAHTA, DIKENAKAN, ENEMIES, GENTA, GROUND_CHAIN, GUNCANG, HADIAH, JEDA_PELINDUNG, JURUS, KABOA, KEBAL, KILAT, LAHAP, LAMA, LESUNG, MERIAM, NAGA, NYAWA, PACU, PANAH, PANCASONA, PELURU, PUNGGAWA, PUSAKA, RAMUAN, RENCONG, MOVES, NEGERI, SAKTI, SHIELD_DURATION, TAHAN, TAMENG, TANGGUH, TANGKIS, TELAGA, WAJA, WARISAN, type AjianId, type Arc, type Bos, type Box, type EnemyDef, type EnemyKind, type Move, type MoveId, type Strike } from './data.ts';
import { STAGES, URUT, bekalAjian, endlessWave, warisan, type Encounter, type Punggawa, type Spawn, type Stage, type StageId } from './stages.ts';

export interface Cmd { mx: number; up: boolean; down: boolean; attack: boolean; attackHeld: boolean; jump: boolean; jumpHeld: boolean; dash: boolean; swap: boolean; ride: boolean; ajian: 0 | AjianId }
export const idleCmd = (): Cmd => ({ mx: 0, up: false, down: false, attack: false, attackHeld: false, jump: false, jumpHeld: false, dash: false, swap: false, ride: false, ajian: 0 });

export type SebabAjian = 'tenaga' | 'jeda' | 'tanah' | 'sibuk';

export type Ev =
  | { type: 'slash'; x: number; y: number; face: number; arc: Arc; color: string; core: string; heavy: boolean; who: number }
  | { type: 'thrust'; x: number; y: number; face: number; len: number; color: string; core: string }
  | { type: 'hit'; x: number; y: number; dir: number; dmg: number; heavy: boolean; color: string; onPlayer?: boolean; ajian?: AjianId }
  | { type: 'petirsili' | 'sumbu' | 'dentum' | 'naga' | 'letus' | 'waja' | 'curse' | 'echo' | 'dodge' | 'block' | 'braja' | 'shield' | 'land' | 'jump' | 'dash' | 'ride' | 'guling' | 'slam' | 'revive' | 'swap' | 'plunge' | 'geni' | 'spit' | 'ramuan' | 'maung' | 'tusuk' | 'rengkah' | 'halimun' | 'mliwis' | 'lebur' | 'sukma' | 'gineng' | 'dasa' | 'purnama' | 'cambuk' | 'bende' | 'gentar' | 'cakra' | 'sumpah' | 'tawa' | 'bangkit' | 'periuk' | 'pecah' | 'ombak' | 'byur' | 'gigit' | 'ekor' | 'labuh' | 'bayu' | 'lepas' | 'bala' | 'sewu' | 'lesung' | 'guncang'; x: number; y: number; dir: number }
  | ({ type: 'fizzle'; x: number; y: number; dir: number } & ({ ajian: AjianId; sebab: SebabAjian } | { ajian?: undefined; sebab?: undefined }))
  /** Prabu Dewata Cengkar menggigit, dan nyawanya pulih */
  | { type: 'lahap'; x: number; y: number; hp: number }
  | { type: 'heal'; x: number; y: number; hp: number }
  | { type: 'bolt'; x: number; y: number }
  /** lesung dipukul `n` kali dari yang dibutuhkan; `fajar` berarti ayam sudah berkokok */
  | { type: 'fajar'; x: number; y: number; on: boolean }
  /** `k`: tinggi tonggak terhadap milik pemain */
  | { type: 'batu'; x: number; y: number; dir: number; k?: number }
  /** genta mulai jatuh; `foe`: milik Tun Beraim Bapa, jatuhnya sudah ditandai lebih dulu */
  | { type: 'genta'; x: number; y: number; dir: number; foe: boolean }
  /** satu dentang */
  | { type: 'dentang'; x: number; y: number; n: number; foe: boolean }
  /** ilmu kebal: menyala, menahan bilah, atau pecah */
  | { type: 'kebal'; x: number; y: number; dir: number; apa: 'nyala' | 'tahan' | 'pecah' }
  /** satu loncatan Petir Siliwangi, dari sasaran sebelumnya ke sasaran ke-`n` */
  | { type: 'rambat'; x0: number; y0: number; x: number; y: number; dir: number; n: number }
  /** pusaran aksara mulai berputar, lalu `sabda` saat ia meledak; `foe`: milik Prabu Arga Wisesa */
  | { type: 'pusaran' | 'sabda'; x: number; y: number; dir: number; foe: boolean }
  /** aksara torehan Pedang Sabdawesi meledak */
  | { type: 'torehan'; x: number; y: number }
  | { type: 'cutin'; ajian: AjianId }
  | { type: 'cast'; ajian: AjianId; x: number; y: number }
  | { type: 'jurus'; id: MoveId; x: number; y: number }
  | { type: 'kill'; x: number; y: number; dir: number; kind: EnemyKind; rontek?: boolean }
  | { type: 'rise' | 'fell' | 'stun' | 'phase' | 'blink' | 'summon'; x: number; y: number; kind: EnemyKind; dir: number; act?: string }
  | { type: 'warn'; x: number; y: number; kind: EnemyKind }
  | { type: 'keris' | 'cakar' | 'tombak' | 'bara' | 'panah' | 'candi' | 'meriam'; x: number; y: number }
  /** `dialog` menghentikan permainan dan hanya terjadi di hadapan tokoh; `narasi` dan `lore` lewat sebagai catatan. */
  | { type: 'dialog' | 'narasi'; id: string }
  | { type: 'lore'; id: string; unlock?: AjianId }
  /** `pinjam`: dipinjamkan orang yang ditemui, baru menjadi milik sendiri bila tokohnya kalah. */
  | { type: 'hadiah' | 'pinjam'; pusaka: PusakaId }
  | { type: 'warisan'; ajian: AjianId }
  | { type: 'punggawa'; nama: string; x: number; y: number; tumbang: boolean; /** dibangkitkan Mak Lampir */ arwah: boolean; /** menjaga satu ajian */ jaga: boolean }
  | { type: 'kepung'; on: boolean; x: number; y: number }
  | { type: 'siaga'; x: number; y: number; dir: number; kind: EnemyKind }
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
  /** sisa detik tiap ajian penguat diri */ halimun: number; sukma: number; gineng: number; dasa: number; /** sisa Tameng Waja */ waja: number;
  /** lama tebasan ditahan */ isi: number; /** Kitiran sudah dipakai di lompatan ini */ kitiran: boolean; /** detik sampai perisai Gajah Mada pulih; 0 berarti siap */ tameng: number;
}
type EState = 'spawn' | 'move' | 'wind' | 'act' | 'rest' | 'hurt' | 'air' | 'down' | 'getup' | 'rontek' | 'stun' | 'leap' | 'dash' | 'cast' | 'dead';
export interface Enemy {
  id: number; kind: EnemyKind; def: EnemyDef; x: number; y: number; vx: number; vy: number; face: number; ground: boolean;
  st: EState; t: number; hp: number; poise: number; cd: number; strike: Strike | null; seq: Strike[]; act: string; hitDone: boolean;
  anim: string; animT: number; flash: number; phase: number; rises: number; burn: number; tx: number; ty: number; count: number; last: string; delay: number; side: number;
  /** nyawa penuh */ max: number; pun?: Punggawa;
  /** 0 tampak, 1 lenyap di balik Halimun */ samar: number; /** sisa detik Ngrogoh Sukma dan letak kembarannya */ sukma: number; gx: number; /** sisa detik Dasendria */ dasa: number; /** sisa detik ilmu kebal Tun Beraim Bapa */ kulit: number;
  /** tebasan beruntun yang sudah diterima tokoh */ kesal: number; /** sisa detik terikat Sumpah Telaga Batu atau akar kaboa */ ikat: number; /** ikatannya akar, bukan air */ akar?: boolean; /** berapa kali keseimbangannya dipatahkan */ patah: number;
}
export interface Shot { id: number; kind: 'geni' | 'maung' | 'tusuk' | 'ember' | 'crow' | 'wave' | 'gaung' | 'keris' | 'horse' | 'rengkah' | 'mliwis' | 'purnama' | 'periuk' | 'ombak' | 'panah' | 'bayu' | 'bala' | 'bola' | 'naga' | 'cakra'; /** panah yang sebenarnya peluru bedil */ peluru?: true; x: number; y: number; vx: number; vy: number; t: number; life: number; foe: boolean; dmg: number; hit: Set<number>; hp: number; dist: number; ajian?: AjianId }
export interface Lesung { x: number; /** hantaman yang sudah masuk */ n: number; /** detik sampai bisa dipukul lagi */ cd: number }
/** Meriam pantai. `n`: hantaman masuk; `sumbu`: sisa nyala sumbu; `arah`: hadap saat disulut; `cd`: sisa dinginnya. */
export interface Meriam { x: number; n: number; sumbu: number; arah: number; cd: number }
export interface Ramuan { x: number; y: number; vx: number; vy: number; t: number }
export interface Fire { x: number; t: number; life: number; foe: boolean; tick: number; size: number }
export interface Mark { x: number; t: number; dur: number; kind: 'keris' | 'cakar' | 'tombak' | 'petir' | 'bara' | 'panah' | 'candi' | 'meriam' | 'leap' | 'horse' | 'line' | 'ombak' | 'moncong' | 'genta'; dir: number; w: number; /** negeri yang disebut bersama tombaknya */ nama?: string }

/** Jarak sukma dari raganya. */
export const SUKMA = 128;
export const JEDA_HINDAR = { guling: 0.5, lesat: 0.42 } as const;
const G = 2300, GULING = 0.36;
/** Serangan yang dibawa binatang; Aji Gineng membuatnya lewat begitu saja. */
const HEWAN = new Set<Shot['kind']>(['maung', 'crow', 'horse']);
const PLERED_BALAS = { ambang: 1.65, jangkauan: 395 } as const;
const AURA: Partial<Record<EnemyKind, string>> = { pamor: '#ffbe48', selendang: '#ff6a50', jayabaya: '#ffe9a8', arok: '#ff5a1c', kertajaya: '#e2364f', gajahmada: '#2fd6b4', siliwangi: '#ffe2a0', kiansantang: '#9fd86a', arga: '#8f9dff', bledheg: '#8fc4ff', penangsang: '#9a4dff', sutawijaya: '#4fc3ff', bandung: '#ff8f5e', jin: '#7fd8c8', ikemese: '#aebfd8', lampir: '#ff6f91', cengkar: '#f0915a', chola: '#ff5a5a', beraim: '#ff8fd0' };
const over = (ax0: number, ay0: number, ax1: number, ay1: number, bx0: number, by0: number, bx1: number, by1: number) => ax0 < bx1 && ax1 > bx0 && ay0 < by1 && ay1 > by0;

export interface Save { enc: number; x: number; ajian: AjianId[]; read: string[]; keris: PusakaId[]; held: PusakaId; panca: boolean; lesungDipukul?: boolean }

export class World {
  stage: Stage; r: Rng; time = 0; events: Ev[] = [];
  p: Player; foes: Enemy[] = []; shots: Shot[] = []; fires: Fire[] = []; marks: Mark[] = []; ramuan: Ramuan[] = [];
  arena: { x0: number; x1: number } | null = null; enc = 0; wave = -1; pending: Spawn[] = []; waveT = 0; bossOn = false; bossDone = false; endT = 0;
  hitstop = 0; slow = 0; cutin = 0; private kendi = false; /** tokoh yang sudah dikalahkan, satu tingkat kesaktian tiap tokoh */ tingkat = 0; /** 0 kering, 1 laut selatan sudah naik ke gelanggang Medang */ banjir = 0; combo = 0; comboT = 0; maxCombo = 0; taken = 0; kills = 0;
  /** pusaka yang bisa dipakai di babak ini, termasuk yang dipinjam */ keris: PusakaId[]; /** pusaka yang sudah direbut */ private milik: Set<PusakaId>; ajian: Set<AjianId>; read = new Set<string>(); started = false; over: '' | 'clear' | 'dead' = ''; endlessN = 0;
  /** Kepungan yang sedang berjalan: sisa dan lama penuhnya dalam detik. */ kepung: { sisa: number; penuh: number; n: number } | null = null;
  private rintangT = 0; private tunda: { t: number; f: () => void }[] = []; private gema: { t: number; id: number; strike: Strike }[] = [];
  private echoes: { t: number; id: number; dmg: number }[] = []; private bolts: { t: number; x: number }[] = []; private uid = 1; private sukmaKena = new Set<number>();
  private buf = { attack: 0, upAttack: false, downAttack: false, jump: 0, dash: 0, swap: 0, ride: 0, ajian: 0 as 0 | AjianId, ajT: 0 };
  /** Urutan cerita menjadi patokan kesulitan, termasuk saat mengulang babak. */
  private readonly babak: number;
  /** Waktu sampai ajian pelindung siap, termasuk sisa durasi efek yang aktif. */
  jedaPelindung = 0;
  checkpoint = { enc: 0, x: 120 };
  lesung: Lesung[] = []; /** sisa detik fajar palsu; 0 berarti masih malam */ fajar = 0; meriam: Meriam[] = [];
  lesungDipukul: boolean;

  /** `punya`: pusaka yang sudah direbut. Tanpa satu pun, pemain memegang keris biasa. */
  constructor(id: StageId, from?: Save, seed = 7, punya: PusakaId[] = warisan(id), kuasa: AjianId[] = bekalAjian(id)) {
    this.babak = STAGES[id].endless ? 0 : URUT.indexOf(id);
    this.stage = STAGES[id]; this.r = rng(seed); this.lesung = (this.stage.lesung ?? []).map((x) => ({ x, n: 0, cd: 0 })); this.meriam = (this.stage.meriam ?? []).map((x) => ({ x, n: 0, sumbu: 0, arah: 1, cd: 0 })); const genggam = punya.filter((q) => !DIKENAKAN.has(q));
    this.keris = [...(from?.keris ?? (genggam.length ? genggam : ['lurus' as const]))]; this.ajian = new Set<AjianId>([1, ...(from?.ajian ?? []), ...kuasa]);
    this.milik = new Set(punya.filter((q) => q !== 'lurus')); this.tingkat = this.milik.size; const nyawa = NYAWA + SAKTI.nyawa * this.tingkat;
    if (from) { this.enc = from.enc; this.checkpoint = { enc: from.enc, x: from.x }; this.read = new Set(from.read); this.started = true; }
    this.lesungDipukul = from?.lesungDipukul ?? false;
    const x = from?.x ?? (this.stage.endless ? 850 : 120);
    this.p = {
      x, y: this.stage.ground(x), vx: 0, vy: 0, face: 1, ground: true, st: 'free', t: 0, hp: nyawa, maxHp: nyawa, energy: 50, keris: from?.held ?? this.keris[this.keris.length - 1]!, hits7: 0, black: false,
      move: null, hitSet: new Set(), chain: 0, chainT: 0, airJumps: 1, airSwings: 0, airDash: true, dashCd: 0, inv: 0.5, dodgeLock: false, shield: 0, ajian: 0, fired: false, pancasona: PANCASONA.kali, anim: 'idle', animT: 0, landT: 0, duck: false, roll: false, lompatT: 9, halimun: 0, sukma: 0, gineng: 0, dasa: 0, waja: 0, isi: 0, kitiran: false, tameng: 0,
    };
  }

  save(): Save { return { ...this.checkpoint, ajian: [...this.ajian], read: [...this.read], keris: [...this.keris], held: this.p.keris, panca: true, ...(this.lesungDipukul ? { lesungDipukul: true } : {}) }; }
  floor(x: number) { return this.stage.ground(x); }
  get bisaPacu() { return this.keris.includes(HADIAH.sutawijaya); }
  get boss() { return this.foes.find((e) => e.def.boss && e.st !== 'dead'); }
  /** Lawan yang nyawanya layak tampil besar di layar: tokoh, atau punggawa. */
  get lawan() { return this.boss ?? this.foes.find((e) => e.pun && e.st !== 'dead'); }
  /** Musuh babak akhir lebih singkat beristirahat dan lebih cepat mengayun. */
  private get sigap() { return this.stage.endless ? 1 - 0.06 * Math.min(4, this.endlessN / 5) : 1 - TANGGUH.sigap * this.babak; }
  /** Seberapa keras pukulan musuh di babak ini. */
  get galak() { return this.stage.endless ? 1 + this.endlessN * 0.015 : 1 + TANGGUH.dmg * this.babak; }
  private keseimbangan(def: EnemyDef) { return def.poise * (def.boss ? 1 + TANGGUH.poiseTokoh * this.babak : 1); }
  private ev(e: Ev) { this.events.push(e); }

  step(dt: number, c: Cmd) {
    if (this.cutin > 0) { this.cutin = Math.max(0, this.cutin - dt); return; }
    const b = this.buf;
    if (c.attack) { b.attack = 0.17; b.upAttack = c.up; b.downAttack = c.down; }
    if (c.ride && this.bisaPacu) b.ride = 0.2;
    if (c.jump) b.jump = 0.13; if (c.dash) b.dash = 0.13; if (c.swap) b.swap = 0.2; if (c.ajian) { b.ajian = c.ajian; b.ajT = 0.2; }
    if (!this.started) { this.started = true; if (this.stage.intro) this.ev({ type: 'narasi', id: this.stage.intro }); }
    if (this.hitstop > 0) { this.hitstop -= dt; return; }
    const ajianHabisWaktu = b.ajT > 0 && b.ajT <= dt ? b.ajian : 0;
    b.ride -= dt; b.attack -= dt; b.jump -= dt; b.dash -= dt; b.swap -= dt; b.ajT -= dt;
    if (ajianHabisWaktu && this.ajian.has(ajianHabisWaktu) && !this.over && this.p.st !== 'down') {
      this.gagalAjian(ajianHabisWaktu, !this.p.ground && !AJIAN[ajianHabisWaktu].udara ? 'tanah' : 'sibuk');
    }
    this.time += dt; this.slow = Math.max(0, this.slow - dt);
    const wdt = dt * (this.slow > 0 ? 0.22 : this.p.dasa > 0 ? 0.3 : 1), pdt = this.slow > 0 ? dt * 0.85 : dt;
    this.comboT -= dt; if (this.comboT <= 0) this.combo = 0;
    this.stepPlayer(pdt, c);
    for (const e of this.foes) this.stepFoe(e, wdt * (e.dasa > 0 ? 1.45 : 1));
    this.stepLesung(wdt); this.stepMeriam(wdt); this.stepShots(wdt); this.stepFires(wdt); this.stepLate(wdt); this.stepRamuan(dt); this.separate();
    this.foes = this.foes.filter((e) => !(e.st === 'dead' && e.t > 0.9));
    this.flow(dt);
  }

  // ───────────────────────────── alur babak
  private flow(dt: number) {
    const p = this.p, s = this.stage;
    if (this.over) return;
    if (this.banjir > 0) this.banjir = Math.min(1, this.banjir + dt / 1.6);
    for (const st of s.stones) if (!this.read.has(st.lore) && !this.arena && p.ground && Math.abs(p.x - st.x) < 60) {
      this.read.add(st.lore); const baru = st.unlock && !this.ajian.has(st.unlock) ? st.unlock : undefined; if (baru) this.ajian.add(baru);
      p.hp = Math.min(p.maxHp, p.hp + 35); p.energy = Math.min(100, p.energy + 30);
      this.ev({ type: 'lore', id: st.lore, unlock: baru });
    }
    const temu = s.temu?.find((q) => !this.read.has(q.dialog) && Math.abs(p.x - q.x) < 130);
    if (temu && !this.arena && p.ground && p.st !== 'down') { this.read.add(temu.dialog); p.vx = 0; p.move = null; this.setP('free'); this.anim('idle'); p.face = sign(temu.x + 60 - p.x); this.ev({ type: 'dialog', id: temu.dialog }); if (temu.beri && !this.keris.includes(temu.beri)) { this.keris = [...this.keris.filter((q) => q !== 'lurus'), temu.beri]; p.keris = temu.beri; this.ev({ type: 'pinjam', pusaka: temu.beri }); } }
    const enc: Encounter | undefined = s.encounters[this.enc];
    if (!enc && s.boss && !this.kendi) { this.kendi = true; const x = s.boss.x - RAMUAN.jarak; this.ramuan = [{ x, y: this.floor(x), vx: 0, vy: 0, t: 0 }]; }
    if (!this.arena) {
      if (enc && p.x > enc.x - 120) {
        this.arena = { x0: enc.x - enc.w / 2, x1: enc.x + enc.w / 2 }; this.wave = -1; this.waveT = 0.5;
        this.checkpoint = { enc: this.enc, x: enc.x - 180 }; this.ev({ type: 'arena', on: true });
        if (enc.tahan) { this.kepung = { sisa: enc.tahan, penuh: enc.tahan, n: 0 }; this.ev({ type: 'kepung', on: true, x: p.x, y: p.y }); }
      } else if (!enc && s.boss && !this.bossOn && p.x > s.boss.x - 160) {
        this.bossOn = true; this.arena = { x0: s.boss.x - s.boss.w / 2, x1: s.boss.x + s.boss.w / 2 }; this.checkpoint = { enc: this.enc, x: s.boss.x - 260 };
        this.spawn({ k: s.boss.k, dx: 330 }, s.boss.x); this.foes[this.foes.length - 1]!.st = 'move';
        if (p.st === 'ride') this.anim('idle');
        p.vx = 0; this.setP('free'); this.ev({ type: 'arena', on: true }); this.ev({ type: 'dialog', id: s.boss.before }); this.ev({ type: 'boss', kind: s.boss.k });
      } else this.rintangan(dt);
    } else {
      this.pending = this.pending.filter((q) => { q.delay = (q.delay ?? 0) - dt; if (q.delay > 0) return true; this.spawn(q, (this.arena!.x0 + this.arena!.x1) / 2); return false; });
      const alive = this.pending.length || this.foes.some((e) => e.st !== 'dead');
      if (this.bossOn) {
        if (!alive && !this.bossDone) { this.bossDone = true; this.endT = 1.6; }
        if (this.bossDone && (this.endT -= dt) <= 0) { this.over = 'clear'; this.setP('cheer'); this.anugerah(s.boss!.k); this.ev({ type: 'dialog', id: s.boss!.after }); this.ev({ type: 'clear' }); }
      } else if (this.kepung && enc) this.bertahan(this.kepung, enc, dt);
      else if (!alive && enc && (this.waveT -= dt) <= 0) {
        this.wave++; this.waveT = 0.7;
        if (s.endless) { this.endlessN++; this.pending = endlessWave(this.endlessN, this.r); p.hp = Math.min(p.maxHp, p.hp + 12); this.ev({ type: 'wave', n: this.endlessN }); if (this.endlessN % 5 === 0) this.jatuhkanRamuan(enc.x, this.floor(enc.x) - 320); }
        else if (this.wave < enc.waves.length) this.pending = enc.waves[this.wave]!.map((q) => ({ ...q }));
        else this.lapang();
      }
    }
  }
  /** Pertarungan usai, jalan terbuka lagi. */
  private lapang() { this.arena = null; this.enc++; this.rintangT = 0.4; this.p.hp = Math.min(this.p.maxHp, this.p.hp + 15); this.ev({ type: 'arena', on: false }); }

  /** Kepungan: musuh terus berganti sampai waktunya habis, lalu semuanya tercerai. */
  private bertahan(k: NonNullable<World['kepung']>, enc: Encounter, dt: number) {
    if (this.p.st !== 'down') k.sisa -= dt; const hidup = this.pending.length + this.foes.filter((e) => e.st !== 'dead').length, regu = enc.waves.flat();
    if (k.sisa > 0) { if (hidup < (k.sisa < k.penuh / 2 ? 4 : 3) && (this.waveT -= dt) <= 0) { this.waveT = 1.1; this.pending.push({ ...regu[k.n++ % regu.length]!, delay: 0 }); } return; }
    this.kepung = null; this.pending = []; this.shots = this.shots.filter((s) => !s.foe); this.slow = 0.8; this.ev({ type: 'kepung', on: false, x: this.p.x, y: this.p.y });
    for (const e of this.foes) if (e.st !== 'dead') { this.kill(e, sign(e.x - this.p.x)); e.vx = sign(e.x - this.p.x) * 520; e.vy = e.def.fly ? -120 : -420; e.ground = false; e.y -= 3; }
    this.lapang();
  }

  /** Bahaya di jalan: ditandai dulu, baru jatuh. */
  private rintangan(dt: number) {
    const p = this.p, r = this.stage.rintang?.find((q) => p.x > q.x0 && p.x < q.x1); if (!r || p.st === 'down' || (this.rintangT -= dt) > 0) return; this.rintangT = r.tiap;
    if (r.jenis === 'ombak') { const x = Math.min(p.x + 900, this.stage.length); this.marks.push({ x, t: 0, dur: 0.8, kind: 'ombak', dir: -1, w: 120 }); this.ev({ type: 'warn', x: p.x + 420, y: this.floor(p.x + 420) - 200, kind: 'buaya' }); this.tunda.push({ t: 0.75, f: () => { this.shoot('ombak', x, 0, -620, 0, 2.6, true, 11); this.ev({ type: 'ombak', x, y: this.floor(x), dir: -1 }); } }); }
    else if (r.jenis === 'kuda') { this.marks.push({ x: p.x + 1100, t: 0, dur: 0.85, kind: 'horse', dir: -1, w: 1900 }); this.ev({ type: 'warn', x: p.x + 420, y: this.floor(p.x + 420) - 250, kind: 'turangga' }); this.tunda.push({ t: 0.8, f: () => this.shoot('horse', this.p.x + 1050, 0, -1050, 0, 2.2, true, 13) }); }
    else this.marks.push({ x: p.x + p.vx * 0.55, t: 0, dur: 0.72, kind: r.jenis, dir: 1, w: r.jenis === 'cakar' ? 56 : r.jenis === 'meriam' ? 60 : r.jenis === 'candi' ? 52 : r.jenis === 'petir' ? 62 : r.jenis === 'bara' ? 54 : 44 });
  }

  /** Pusaka milik tokoh yang rebah berpindah tangan; keris biasa pun disimpan. Di babak cerita ia masih di dalam peti: baru dipegang, dan kesaktiannya baru tampak, sesudah peti dibuka di penutup babak. */
  private anugerah(k: Bos) {
    const id = HADIAH[k], p = this.p, a = WARISAN[k]; if (a && !this.ajian.has(a)) { this.ajian.add(a); this.ev({ type: 'warisan', ajian: a }); } if (this.milik.has(id)) return; this.milik.add(id);
    if (!DIKENAKAN.has(id)) this.keris = [...this.keris.filter((q) => q !== 'lurus' && q !== id), id]; this.tingkat++; p.maxHp += SAKTI.nyawa; this.ev({ type: 'hadiah', pusaka: id });
  }

  spawn(q: Spawn, cx: number) {
    const asli = ENEMIES[q.k], def: EnemyDef = q.pun ? { ...asli, name: q.pun.nama, w: asli.w * 1.12, h: asli.h * 1.1, poise: asli.poise + PUNGGAWA.poise, rest: asli.rest * PUNGGAWA.jeda } : asli, a = this.arena;
    const tangguh = this.stage.endless ? 1 + this.endlessN * 0.03 : 1 + (def.boss ? TANGGUH.hpTokoh : TANGGUH.hp) * this.babak;
    const hp = Math.round(def.hp * (q.pun ? PUNGGAWA.hp : 1) * tangguh);
    let x = cx + q.dx; if (a) x = clamp(x, a.x0 + 50, a.x1 - 50);
    if (Math.abs(x - this.p.x) < 200) x = clamp(this.p.x + sign(q.dx) * 320, (a?.x0 ?? 0) + 50, (a?.x1 ?? this.stage.length) - 50);
    this.foes.push({
      id: this.uid++, kind: q.k, def, x, y: this.floor(x) + (def.fly ? -200 : 0), vx: 0, vy: 0, face: x > this.p.x ? -1 : 1, ground: !def.fly, st: 'spawn', t: 0,
      hp, max: hp, pun: q.pun, samar: 0, sukma: 0, gx: x, dasa: 0, kulit: 0, kesal: 0, ikat: 0, patah: 0, poise: this.keseimbangan(def), cd: 0.5 + this.r() * 0.8, strike: null, seq: [], act: '', hitDone: false, anim: 'idle', animT: 0, flash: 0, phase: 1, rises: 0, burn: 0, tx: x, ty: 0, count: 0, last: '', delay: 0, side: sign(q.dx),
    });
    if (q.pun) this.ev({ type: 'punggawa', nama: q.pun.nama, x, y: this.floor(x), tumbang: false, arwah: !!this.stage.bangkit, jaga: !!q.pun.ajian });
  }

  // ───────────────────────────── pemain
  private setP(st: PState) { const p = this.p; p.st = st; p.t = 0; p.fired = false; }
  private anim(a: string, reset = false) { const p = this.p; if (p.anim !== a || reset) { p.anim = a; p.animT = 0; } }

  private gagalAjian(ajian: AjianId, sebab: SebabAjian) {
    const p = this.p;
    this.ev({ type: 'fizzle', ajian, sebab, x: p.x, y: p.y - 150, dir: p.face });
  }

  private stepPlayer(dt: number, c: Cmd) {
    const p = this.p, b = this.buf, k = PUSAKA[p.keris];
    p.t += dt; p.animT += dt; p.inv = Math.max(0, p.inv - dt); p.dashCd = Math.max(0, p.dashCd - dt); p.shield = Math.max(0, p.shield - dt); p.landT = Math.max(0, p.landT - dt); p.tameng = Math.max(0, p.tameng - dt); p.lompatT += dt;
    p.halimun = Math.max(0, p.halimun - dt); p.sukma = Math.max(0, p.sukma - dt); p.gineng = Math.max(0, p.gineng - dt); p.dasa = Math.max(0, p.dasa - dt); p.waja = Math.max(0, p.waja - dt);
    this.jedaPelindung = Math.max(0, this.jedaPelindung - dt);
    p.energy = Math.min(100, p.energy + dt * 2.2 * (1 + SAKTI.tenaga * this.tingkat)); p.chainT -= dt; if (p.chainT <= 0) p.chain = 0;
    const act = !this.over && p.st !== 'dead' && p.st !== 'down';
    if (p.st === 'ride' && (p.t >= PACU.duration || b.ride > 0 || b.jump > 0 || b.dash > 0 || b.ajT > 0 || !act)) {
      b.ride = 0; this.setP('free'); p.vx *= 0.4;
      this.ev({ type: 'land', x: p.x, y: p.y, dir: p.face });
    }
    const move = p.move ? (MOVES[p.move] as Move) : null, spd = k.speed;
    const canCancel = p.st === 'free' || (p.st === 'atk' && move && p.t * spd > move.cancel) || (p.st === 'plungeLand' && p.t > 0.14);

    // Tebasan yang ditahan mengumpulkan tenaga; dilepas saat penuh, ia menjadi Tebas Purnama.
    const lepas = !c.attackHeld && p.isi >= TAHAN; p.isi = c.attackHeld && act && p.st !== 'hurt' && p.st !== 'ride' ? p.isi + dt : lepas && act && !canCancel && p.st !== 'hurt' ? p.isi : 0;

    if (act) {
      if (b.swap > 0 && this.keris.length > 1 && p.st !== 'hurt') { b.swap = 0; p.keris = this.keris[(this.keris.indexOf(p.keris) + 1) % this.keris.length]!; p.hits7 = 0; this.ev({ type: 'swap', x: p.x, y: p.y - 110, dir: p.face }); }
      if (b.dash > 0 && p.dashCd <= 0 && (canCancel || p.st === 'atk' || p.st === 'cast' && p.t > 0.45) && (p.ground || p.airDash)) {
        b.dash = 0; p.roll = p.ground; p.dashCd = p.roll ? JEDA_HINDAR.guling : JEDA_HINDAR.lesat; if (!p.ground) p.airDash = false; if (c.mx) p.face = sign(c.mx);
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
      } else if (b.ajT > 0 && canCancel && this.ajian.has(b.ajian as AjianId) && (p.ground || AJIAN[b.ajian as AjianId].udara)) {
        const id = b.ajian as AjianId, a = AJIAN[id]; b.ajT = 0;
        if (a.pelindung && this.jedaPelindung > 0) this.gagalAjian(id, 'jeda');
        else if (p.energy < a.cost) this.gagalAjian(id, 'tenaga');
        else {
          p.energy -= a.cost; if (c.mx) p.face = sign(c.mx); p.ajian = id; p.move = null; this.setP('cast'); this.anim(a.clip, true); p.vx = 0;
          if (a.pamungkas) {
            b.attack = b.jump = b.dash = b.swap = b.ride = 0;
            this.cutin = 1.15;
            p.inv = 2.6;
            this.ev({ type: 'cutin', ajian: id });
          }
          this.ev({ type: 'cast', ajian: id, x: p.x, y: p.y });
        }
      } else if (c.up && p.ground && p.st === 'atk' && p.move && GROUND_CHAIN.includes(p.move) && !p.fired && p.t < 0.08) {
        // Terima juga J sesaat sebelum W selama tebasan belum keluar.
        b.attack = 0; this.attack(p.chain % 4 === 0 ? 'sundul' : 'launcher'); p.chain = 0;
      } else if (lepas && canCancel) {
        p.isi = 0; b.attack = 0; if (c.mx) p.face = sign(c.mx); this.attack('purnama'); p.chain = 0; if (!p.ground) p.airSwings++;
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
            if (b.upAttack || c.up) { this.attack(p.chain % 4 === 3 ? 'sundul' : 'launcher'); p.chain = 0; }
            else if (b.downAttack || c.down) { this.attack(p.chain % 4 === 2 ? 'puting' : 'sapu'); p.chain = 0; }
            else { this.attack(GROUND_CHAIN[p.chain % 4]!); p.chain++; p.chainT = 0.75; }
          } else if ((b.upAttack || c.up) && p.lompatT < 0.2) { this.attack('launcher'); p.chain = 0; p.airSwings = 1; // Angkat juga bisa dilakukan sesaat setelah melompat.
          } else if ((b.upAttack || c.up) && !p.kitiran) { p.kitiran = true; this.attack('kitiran'); p.vy = -230; p.airSwings = Math.min(p.airSwings, 2);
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
      if (m.ulang && p.fired) for (const u of m.ulang) if (t >= u && t - dt * spd < u) { p.fired = false; p.hitSet.clear(); this.sukmaKena.clear(); }
      if (t >= m.a0 && !p.fired) {
        p.fired = true;
        if (p.keris === 'kujang') p.black = !p.black;
        const color = p.keris === 'kujang' && p.black ? '#6a5cff' : k.color;
        if (p.keris === 'kujang' && (p.move === 'atk4' || p.move === 'air3')) { this.shoot('maung', p.x + p.face * 40, p.y - 20, p.face * 1050, 0, 0.55, false, 17); this.ev({ type: 'maung', x: p.x, y: p.y, dir: p.face }); }
        if (p.keris === 'plered' && (p.move === 'atk4' || p.move === 'atk3')) { this.shoot('tusuk', p.x + p.face * 120, p.y, p.face * 2100, 0, p.move === 'atk4' ? 0.26 : 0.12, false, p.move === 'atk4' ? 18 : 6); this.ev({ type: 'tusuk', x: p.x + p.face * 90, y: p.y - 108, dir: p.face }); }
        if (p.move === 'sundul') { p.vy = -640; p.ground = false; p.airSwings = 0; p.lompatT = 9; }
        if (p.keris === 'nagasasra' && m.heavy) { this.shoot('naga', p.x + p.face * 60, p.y - 96, p.face * NAGA.laju, 0, NAGA.lama, false, NAGA.dmg * k.dmg); this.ev({ type: 'naga', x: p.x + p.face * 80, y: p.y - 96, dir: p.face }); }
        if (p.keris === 'bende' && m.heavy && !this.shots.some((s) => s.kind === 'gaung' && !s.foe)) { for (const d of [-1, 1]) this.shoot('gaung', p.x + d * 70, this.floor(p.x), d * BENDE.laju, 0, BENDE.lama, false, BENDE.dmg * k.dmg); this.ev({ type: 'bende', x: p.x, y: p.y - 100, dir: p.face }); }
        if (p.keris === 'cakra' && m.heavy && !this.shots.some((s) => s.kind === 'cakra')) { this.shoot('cakra', p.x + p.face * 60, p.y - 100, p.face * CAKRA.laju, 0, 2.6, false, CAKRA.dmg * k.dmg); this.ev({ type: 'cakra', x: p.x + p.face * 70, y: p.y - 100, dir: p.face }); }
        if (p.move === 'purnama') { this.shoot('purnama', p.x + p.face * 70, p.y - 104, p.face * 1020, 0, 0.62, false, 20 * k.dmg); this.ev({ type: 'purnama', x: p.x + p.face * 90, y: p.y - 104, dir: p.face }); }
        if (m.arc) this.ev({ type: 'slash', x: p.x, y: p.y, face: p.face, arc: { ...m.arc, r: m.arc.r * k.reach }, color, core: k.core, heavy: !!m.heavy, who: 0 });
        if (m.thrust) this.ev({ type: 'thrust', x: p.x, y: p.y - 112, face: p.face, len: (m.box[2] + 30) * k.reach, color, core: k.core });
      }
      const awal = m.ulang?.filter((u) => u <= t).at(-1) ?? m.a0;
      if (t >= m.a0 && t <= awal + m.a1 - m.a0 + 0.02) { const angkat = p.move === 'launcher' || p.move === 'sundul'; this.sweep(m.box, m, angkat); if (p.sukma > 0) this.sapuSukma(m, angkat); }
      if (t >= m.dur) { this.setP('free'); p.move = null; }
    } else if (p.st === 'dash') {
      const lama = p.roll ? GULING : 0.22; p.vx = p.face * (p.roll ? lerp(760, 400, clamp(p.t / lama, 0, 1)) : lerp(980, 420, clamp(p.t / lama, 0, 1))); p.vy = 0; p.inv = Math.max(p.inv, 0.03);
      if (p.t > lama) { this.setP('free'); p.vx = p.face * 330; }
    } else if (p.st === 'cast') {
      const a = AJIAN[p.ajian as AjianId]; p.vx = approach(p.vx, 0, 3000 * dt); p.animT = p.t * (a.tempo ?? 1); if (!p.ground) p.vy = Math.min(p.vy, 40);
      if (p.t >= a.at && !p.fired) { p.fired = true; this.cast(p.ajian as AjianId); }
      if (p.t > a.lama) this.setP('free');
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
        p.airJumps = 1; p.airSwings = 0; p.airDash = true; p.kitiran = false;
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

  private attack(id: MoveId) { const p = this.p; this.setP('atk'); p.move = id; p.hitSet.clear(); this.sukmaKena.clear(); this.anim(MOVES[id].clip, true); if (JURUS[id]) this.ev({ type: 'jurus', id, x: p.x, y: p.y }); }

  private eachIn(b: Box, fn: (e: Enemy) => void) {
    const p = this.p, k = PUSAKA[p.keris].reach, box = [b[0], b[1], b[2] * k, b[3]] as const, x0 = p.face > 0 ? p.x + box[0] : p.x - box[2], x1 = p.face > 0 ? p.x + box[2] : p.x - box[0];
    for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !p.hitSet.has(e.id) && this.touches(e, x0, p.y + box[1], x1, p.y + box[3])) fn(e);
    this.lesung.forEach((l, i) => { // lesung kena seperti lawan: sekali tiap ayunan
      const tanda = -1 - i, g = this.floor(l.x); if (l.cd > 0 || p.hitSet.has(tanda) || !over(x0, p.y + box[1], x1, p.y + box[3], l.x - 46, g - 84, l.x + 46, g)) return;
      p.hitSet.add(tanda); this.pukulLesung(l);
    });
    this.meriam.forEach((m, i) => {
      const tanda = -100 - i, g = this.floor(m.x); if (m.cd > 0 || m.sumbu > 0 || p.hitSet.has(tanda) || !over(x0, p.y + box[1], x1, p.y + box[3], m.x - 52, g - 92, m.x + 52, g)) return;
      p.hitSet.add(tanda); this.pukulMeriam(m);
    });
    for (const s of this.shots) if (s.foe && (s.kind === 'crow' || s.kind === 'ember' || s.kind === 'panah') && over(x0, p.y + box[1], x1, p.y + box[3], s.x - 18, s.y - 18, s.x + 18, s.y + 18)) { if (p.keris === 'trisula' && s.kind !== 'crow') this.balik(s, p.face); else { s.life = 0; this.addCombo(); this.ev({ type: 'hit', x: s.x, y: s.y, dir: p.face, dmg: 0, heavy: false, color: PUSAKA[p.keris].color }); } }
    // Periuk Dewata Cengkar bisa dipukul balik; yang menerimanya kehilangan keseimbangan.
      else if (s.foe && s.kind === 'periuk' && over(x0, p.y + box[1], x1, p.y + box[3], s.x - 52, s.y - 100, s.x + 52, s.y)) { s.foe = false; s.vx = p.face * 1050; s.t = 0; s.life = 1.8; s.dmg = LAHAP.periuk; s.hit.clear(); p.inv = Math.max(p.inv, 0.25); this.hitstop = Math.max(this.hitstop, 0.09); this.addCombo(); this.ev({ type: 'periuk', x: s.x, y: s.y - 50, dir: p.face }); }
  }
  /** Tiga hantaman membuat ayam mengira pagi: jin tercerai, tokoh yang memanggil mereka terhuyung. Gada dihitung dua. */
  private pukulLesung(l: Lesung) {
    this.lesungDipukul = true;
    const p = this.p, y = this.floor(l.x); l.n = Math.min(LESUNG.pukul, l.n + (p.keris === 'gada' ? 2 : 1)); this.hitstop = Math.max(this.hitstop, 0.05); this.ev({ type: 'lesung', x: l.x, y: y - 50, dir: p.face });
    if (l.n < LESUNG.pukul) return;
    l.n = 0; this.fajar = LESUNG.fajar; for (const q of this.lesung) q.cd = LESUNG.fajar + LESUNG.jeda; this.ev({ type: 'fajar', x: l.x, y, on: true });
    this.marks = this.marks.filter((m) => m.kind !== 'candi');
    for (const e of [...this.foes]) { if (e.st === 'dead' || e.st === 'spawn') continue;
      if (e.kind === 'jin') { if (e.pun) this.goyah(e, sign(e.x - l.x)); else { this.kill(e, sign(e.x - l.x)); e.vy = -520; e.ground = false; e.y -= 3; } }
      else if (e.kind === 'bandung') { e.act = ''; this.goyah(e, sign(e.x - l.x)); }
    }
  }
  /** Dua hantaman menyulut sumbu; meriam menembak ke arah hadap penyulutnya. */
  private pukulMeriam(m: Meriam) {
    const p = this.p, y = this.floor(m.x); m.n++; this.hitstop = Math.max(this.hitstop, 0.05); this.ev({ type: 'sumbu', x: m.x, y: y - 70, dir: p.face });
    if (m.n >= MERIAM.pukul) { m.n = 0; m.arah = p.face; m.sumbu = MERIAM.sumbu; }
  }
  private stepMeriam(dt: number) {
    for (const m of this.meriam) {
      m.cd = Math.max(0, m.cd - dt); if (m.sumbu <= 0 || (m.sumbu -= dt) > 0) continue;
      m.sumbu = 0; m.cd = MERIAM.jeda; const x = m.x + m.arah * 74, y = this.floor(m.x) - 62;
      this.shoot('bola', x, y, m.arah * MERIAM.laju, 0, 1.4, false, MERIAM.dmg); this.ev({ type: 'dentum', x, y, dir: m.arah });
    }
  }
  private stepLesung(dt: number) {
    if (this.fajar > 0 && (this.fajar -= dt) <= 0) { this.fajar = 0; this.ev({ type: 'fajar', x: this.p.x, y: this.p.y, on: false }); }
    for (const l of this.lesung) l.cd = Math.max(0, l.cd - dt);
  }
  /** Trisula dan Bayu Bajra memulangkan panah dan bola api kepada pemiliknya, lebih keras daripada saat datang. */
  private balik(s: Shot, dir: number) { s.foe = false; s.vx = dir * Math.max(PANAH.laju, Math.abs(s.vx)) * 1.15; s.vy = 0; s.t = 0; s.life = 1.2; s.dmg *= PANAH.balas; s.hit.clear(); this.addCombo(); this.ev({ type: 'block', x: s.x, y: s.y, dir }); }
  /** Sedang tidak tersentuh: terseret kain, atau di bawah air. */
  kebal(e: Enemy) { return e.kind === 'cengkar' && e.st === 'cast' && (e.act === 'labuh' || (e.act === 'selam' && e.samar > 0.5)); }
  touches(e: Enemy, x0: number, y0: number, x1: number, y1: number) {
    const w = e.def.w / 2, low = e.st === 'down' || e.st === 'rontek';
    return over(x0, y0, x1, y1, e.x - w - (low ? 50 : 0), e.y - (low ? 70 : e.def.fly ? 45 : e.def.h), e.x + w + (low ? 50 : 0), e.y + (e.def.fly ? 45 : 0));
  }
  private sweep(box: Box, m: Move, launcher: boolean) {
    const p = this.p, pecut = p.keris === 'pecut'; let kilat = pecut && !!m.heavy, guncang = p.keris === 'gada' && !!m.heavy, gentar = p.keris === 'candrasa' && !!m.heavy;
    this.eachIn(box, (e) => {
      p.hitSet.add(e.id); p.airSwings = 0; const kb = pecut && !m.heavy && !launcher ? -clamp((Math.abs(e.x - p.x) - 140) * 3.2, 0, 560) : m.kb;
      this.strikeFoe(e, m.dmg * PUSAKA[p.keris].dmg, p.face, { kb, lift: m.lift, heavy: !!m.heavy, stop: m.stop, launcher, blade: true }); if (kilat) { kilat = false; this.kilat(e); } if (guncang) { guncang = false; this.guncang(e); } if (gentar) { gentar = false; this.gentar(e); }
      if (p.keris === 'kaboa' && m.heavy && e.st !== 'dead') { e.ikat = e.def.boss ? KABOA.ikatBos : KABOA.ikat; e.akar = true; }
      if (p.keris === 'sabdawesi' && m.heavy && e.st !== 'dead') this.toreh(e);
    });
  }
  /** Ujung pecut memecah udara: kilat kecil menyambar sekitar sasaran pertama. */
  private kilat(src: Enemy) {
    const p = this.p; this.ev({ type: 'cambuk', x: src.x, y: src.y - (src.def.fly ? 0 : 100), dir: p.face });
    for (const e of this.foes) if (e !== src && e.st !== 'dead' && e.st !== 'spawn' && Math.abs(e.x - src.x) < KILAT.jari && Math.abs(e.y - src.y) < 260) { p.hitSet.add(e.id); this.strikeFoe(e, KILAT.dmg, sign(e.x - p.x), { kb: 90, lift: 240, heavy: true, stop: 0.04, launcher: false, blade: false, pecut: true }); }
  }
  /** Gada Prabu Baka: tanah berguncang di sekitar sasaran pertama. */
  private guncang(src: Enemy) {
    const p = this.p; this.ev({ type: 'guncang', x: src.x, y: this.floor(src.x), dir: p.face });
    for (const e of this.foes) if (e !== src && !e.def.fly && e.st !== 'dead' && e.st !== 'spawn' && Math.abs(e.x - src.x) < GUNCANG.jari && Math.abs(e.y - src.y) < 90) { p.hitSet.add(e.id); this.strikeFoe(e, GUNCANG.dmg, sign(e.x - p.x), { kb: 120, lift: 300, heavy: true, stop: 0.03, launcher: false, blade: false }); }
  }
  /** Candrasa Panjalu: yang berdiri di sekitar sasaran tergentar. Prajurit berlutut; tokoh tergerus keseimbangannya. */
  private gentar(src: Enemy) {
    const p = this.p; this.ev({ type: 'gentar', x: src.x, y: src.y - 90, dir: p.face });
    for (const e of this.foes) {
      if (e.st === 'dead' || e.st === 'spawn' || e.st === 'stun' || Math.abs(e.x - src.x) > CANDRASA.jari || Math.abs(e.y - src.y) > 120) continue;
      if (!e.def.boss) { if (!e.def.fly && e.ground && e !== src) this.goyah(e, sign(e.x - p.x)); }
      else if (e.st === 'move' || e.st === 'wind' || e.st === 'act' || e.st === 'rest') { e.poise -= CANDRASA.bos; if (e.poise <= 0) this.goyah(e, sign(e.x - p.x)); }
    }
  }
  private sweepSoft(box: Box, dmg: number) { this.eachIn(box, (e) => { this.p.hitSet.add(e.id); this.strikeFoe(e, dmg, this.p.face, { kb: 40, lift: -300, heavy: false, stop: 0.02, launcher: false, blade: true }); }); }

  /** Sukma berdiri di depan raga dan mengulang tebasannya dengan tenaga separuh. */
  private sapuSukma(m: Move, launcher: boolean) {
    const p = this.p, k = PUSAKA[p.keris], x = p.x + p.face * SUKMA, a = x + p.face * m.box[2] * k.reach, z = x + p.face * m.box[0];
    for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !this.sukmaKena.has(e.id) && this.touches(e, Math.min(a, z), p.y + m.box[1], Math.max(a, z), p.y + m.box[3])) {
      this.sukmaKena.add(e.id); this.strikeFoe(e, m.dmg * k.dmg * 0.55, p.face, { kb: m.kb, lift: m.lift, heavy: false, stop: 0.02, launcher, blade: false, ajian: 9 });
    }
  }

  private addCombo() { this.combo++; this.comboT = 2.4; this.maxCombo = Math.max(this.maxCombo, this.combo); }

  strikeFoe(e: Enemy, dmg: number, dir: number, o: { kb: number; lift: number; heavy: boolean; stop: number; launcher: boolean; blade: boolean; ajian?: AjianId; pecut?: boolean }) {
    const p = this.p, pecut = o.pecut || (o.blade && p.keris === 'pecut'), col = o.ajian ? AJIAN[o.ajian].color : PUSAKA[p.keris].color, hx = e.x - dir * e.def.w * 0.2, hy = e.y - (e.def.fly ? 0 : e.st === 'down' || e.st === 'rontek' ? 30 : e.def.h * 0.55);
    if (e.st === 'dead' || this.kebal(e)) return;
    if (e.st === 'rontek') { // hanya bisa dihabisi dengan diangkat dari tanah, atau dengan pecut
      if (o.launcher || pecut) { e.vy = -900; e.vx = dir * 60; e.y -= 4; e.ground = false; this.ev({ type: 'hit', x: hx, y: hy, dir, dmg: 0, heavy: true, color: col, ajian: o.ajian }); this.kill(e, dir, true); this.hitstop = 0.16; this.slow = 0.7; }
      return;
    }
    const tangkisPlered = e.act === 'balasPlered' && (e.st === 'wind' || e.st === 'act');
    if ((e.act === 'tangkis' && e.st === 'cast') || tangkisPlered) {
      if (o.ajian === 2) { e.poise = 0; this.goyah(e, dir); } // Brajamusti meremukkan pertahanan
      else if (!o.ajian && dir === -e.face) {
        this.hitstop = Math.max(this.hitstop, 0.06);
        p.vx = -dir * 380;
        this.ev({ type: 'block', x: hx, y: hy, dir: -dir });
        if (!tangkisPlered && !e.hitDone) { e.hitDone = true; e.t = Math.max(e.t, TANGKIS.lama - 0.16); }
        return;
      }
    }
    if (e.kind === 'sutawijaya' && e.phase === 2 && e.dasa > 0 && e.st !== 'rest' && e.st !== 'stun' && o.blade && dir === -e.face && p.halimun <= 0) {
      e.kesal = Math.min(TANGKIS.kesal[0] + 1, e.kesal + 1);
      this.ev({ type: 'block', x: hx, y: hy, dir: -dir });
      return;
    }
    if (e.kulit > 0) { // ilmu kebal: hanya rencong yang menembus dan mengikisnya; ajian tetap melukai, dan Brajamusti memecahkannya
      if (o.ajian === 2) this.pecahKebal(e, dir); else if (o.blade && p.keris === 'rencong') { e.kulit -= RENCONG.kikis; if (e.kulit <= 0) this.pecahKebal(e, dir); }
      else if (!o.ajian) { dmg *= KEBAL.sisa; o = { ...o, heavy: false }; this.ev({ type: 'kebal', x: hx, y: hy, dir: -dir, apa: 'tahan' }); }
    }
    // Perisai Bhayangkara: tebasan ringan dari depan tertahan. Tebasan berat, angkatan, ajian, atau pukulan dari belakang menembusnya.
    if (e.def.perisai && o.blade && p.keris !== 'rencong' && !o.heavy && !o.launcher && dir === -e.face && p.halimun <= 0 && (e.st === 'move' || e.st === 'rest' || e.st === 'wind')) { this.hitstop = Math.max(this.hitstop, 0.03); p.vx = -dir * 170; this.ev({ type: 'block', x: hx - dir * 20, y: hy, dir: -dir }); return; }
    if (o.blade) {
      if (p.keris === 'kober') { dmg *= 1 + (1 - p.hp / p.maxHp) * 0.6; this.echoes.push({ t: 0.13, id: e.id, dmg: dmg * 0.32 }); if (p.hp < p.maxHp * 0.5) { p.hp = Math.min(p.maxHp, p.hp + dmg * 0.035); } }
      else if (p.keris === 'plered') { if (Math.abs(e.x - p.x) > 165) { dmg *= 1.45; o = { ...o, heavy: true }; } }
      else if (p.keris === 'teken') { if (e.st === 'wind') { dmg *= WASKITA; o = { ...o, heavy: true }; } }
      else if (p.keris === 'rencong') { if (p.move && (MOVES[p.move] as Move).thrust) dmg *= RENCONG.tikam; }
      else if (p.keris === 'kujang') { if (p.black) dmg *= 1.3; else p.energy = Math.min(100, p.energy + 3); }
      else if (p.keris === 'gandring' && ++p.hits7 >= 7) { p.hits7 = 0; this.curse(e, dir); }
      p.energy = Math.min(100, p.energy + 3.4);
    }
    if (o.blade && p.halimun > 0) { dmg *= 2.4; o = { ...o, heavy: true }; p.halimun = Math.min(p.halimun, 0.04); } // semua yang kena sabetan yang sama ikut tersayat
    if (e.st === 'stun' || e.act === 'balasPlered' && e.st === 'rest' && !e.count) dmg *= 1.35; dmg *= 1 + SAKTI.tebasan * this.tingkat;
    if (e.kind === 'jin' && this.fajar <= 0 && !o.ajian) dmg *= LESUNG.malam; // selagi gelap, bilah hanya separuh menembus
    dmg = Math.round(dmg * (0.94 + this.r() * 0.12)); e.hp -= dmg; e.flash = 0.09; this.addCombo();
    this.hitstop = Math.max(this.hitstop, o.stop); this.ev({ type: 'hit', x: hx, y: hy, dir, dmg, heavy: o.heavy, color: col, ajian: o.ajian });
    if (e.hp <= 0) return this.finish(e, dir, { ...o, pecut });
    if (e.def.poise) {
      if (e.def.boss && o.blade && dir === -e.face) e.kesal = Math.min(TANGKIS.kesal[0] + 1, e.kesal + 1);
      if (e.st === 'stun' && !e.def.boss && e.kind !== 'turangga' && o.lift > 0) return this.push(e, dir, o.kb, o.lift);
      if (e.st !== 'stun' && e.st !== 'leap' && e.st !== 'dash') { e.poise -= dmg * (o.heavy ? 1.5 : 1) * (o.ajian ? 1.8 : 1); if (e.poise <= 0) this.goyah(e, dir); }
      if (e.def.boss && e.phase === 1 && e.hp < e.max * 0.5) {
        e.phase = 2;
        this.ev({ type: 'phase', x: e.x, y: e.y - 120, kind: e.kind, dir });
        if (this.stage.boss) this.ev({ type: 'narasi', id: this.stage.boss.mid });
        this.setE(e, 'rest'); e.cd = 0.5; e.act = ''; this.push2(e);
        if (e.kind === 'cengkar') this.berlabuh(e);
        if (e.kind === 'sutawijaya') { e.kesal = 0; this.mulai(e, 'dasa'); }
      }
      if (e.kind === 'sutawijaya' && e.phase === 2 && e.kesal >= PLERED_BALAS.ambang &&
        (e.st === 'move' || (e.st === 'rest' && e.act !== 'balasPlered') || (e.st === 'cast' && e.act === 'dasa'))) this.tangkis(e);
      return;
    }
    this.push(e, dir, o.kb, e.ground ? Math.max(0, o.lift) : o.lift || 160);
  }
  /** Pertahanan patah: berlutut sesaat, dan tokoh yang pernah patah makin sulit dipatahkan lagi. */
  private goyah(e: Enemy, dir: number) { if (e.st === 'stun') return; e.patah++; this.setE(e, 'stun'); e.anim = 'kneel'; e.vx = dir * 120; e.strike = null; e.seq = []; this.ev({ type: 'stun', x: e.x, y: e.y - 200, kind: e.kind, dir }); }
  private pecahKebal(e: Enemy, dir: number) { e.kulit = 0; this.ev({ type: 'kebal', x: e.x, y: e.y - 110, dir, apa: 'pecah' }); this.hitstop = Math.max(this.hitstop, 0.12); this.goyah(e, dir); }
  private push2(e: Enemy) { const p = this.p; p.vx = sign(p.x - e.x) * 500; p.inv = Math.max(p.inv, 0.8); }

  private push(e: Enemy, dir: number, kb: number, lift: number) {
    if (e.def.boss) return;
    if (e.kind === 'turangga') lift = 0;
    e.face = -dir; e.vx = dir * kb; e.strike = null; e.seq = [];
    if (e.def.fly) { e.vy = -lift * 0.3; this.setE(e, 'hurt'); e.anim = 'hurt'; return; }
    if (lift > 0 || !e.ground) { e.vy = -lift; e.ground = false; this.setE(e, 'air'); e.anim = 'air'; e.y -= 2; }
    else { this.setE(e, 'hurt'); e.anim = 'hurt'; }
  }

  /** Hanya yang sakti yang bangkit, dan cukup sekali, sama seperti Pancasona pemain: Buto Rontek, dan punggawa yang dibangkitkan Mak Lampir. */
  private masihBangkit(e: Enemy) { return !e.rises && (e.kind === 'rontek' || (!!this.stage.bangkit && !!e.pun && e.kind !== 'turangga')); }
  private finish(e: Enemy, dir: number, o: { launcher: boolean; lift: number; kb: number; pecut?: boolean }) {
    if (e.kind === 'lampir' && !e.rises && !o.pecut && this.keris.includes('pecut')) { // menolak mati sekali, kecuali yang menghabisinya pecut
      e.hp = Math.round(e.max * BANGKIT.lampir); e.poise = this.keseimbangan(e.def); e.kesal = 0; e.strike = null; e.seq = []; e.vx = 0; e.act = 'bangkit'; this.setE(e, 'cast'); e.anim = 'kneel'; e.count = 0; this.hitstop = 0.22; this.slow = 0.7; this.push2(e);
      this.ev({ type: 'bangkit', x: e.x, y: e.y - 100, dir }); e.rises++; this.ev({ type: 'narasi', id: 'lampirTolak' }); return;
    }
    if (e.ground && !o.launcher && !o.pecut && this.masihBangkit(e)) { // masih menyentuh tanah: raganya akan menyatu lagi
      e.hp = 0; e.rises++; this.setE(e, 'rontek'); e.anim = 'down'; e.vx = 0; e.strike = null; this.ev({ type: 'fell', x: e.x, y: e.y, kind: e.kind, dir }); return;
    }
    this.kill(e, dir, e.kind === 'rontek' || e.rises > 0);
    e.vx = dir * Math.max(200, o.kb); e.vy = e.def.boss ? -260 : -Math.max(320, o.lift * 0.6); e.ground = false; e.y -= 3;
  }
  private kill(e: Enemy, dir: number, rontek = false) {
    this.setE(e, 'dead'); e.anim = e.def.boss ? 'kneel' : 'air'; e.strike = null; this.kills++; this.p.energy = Math.min(100, this.p.energy + 6);
    this.ev({ type: 'kill', x: e.x, y: e.y - (e.def.fly ? 0 : e.def.h * 0.5), dir, kind: e.kind, rontek });
    if (e.def.boss) { this.hitstop = 0.3; this.slow = 1.6; this.shots = this.shots.filter((s) => !s.foe); this.fires = this.fires.filter((f) => !f.foe); this.marks = []; for (const o of this.foes) if (o !== e && o.st !== 'dead') { const d = sign(o.x - e.x); this.kill(o, d); o.vx = d * 420; o.vy = -360; o.ground = false; o.y -= 3; } }
    if (e.pun) this.rebutAjian(e.pun, e);
  }

  /** Punggawa rebah: ajian yang ia jaga berpindah tangan, dan tenaga penuh supaya bisa langsung dicoba. */
  private rebutAjian(q: Punggawa, e: Enemy) {
    const p = this.p, baru = !!q.ajian && !this.ajian.has(q.ajian); if (q.ajian) this.ajian.add(q.ajian); if (q.lore) this.read.add(q.lore); p.energy = 100; p.hp = Math.min(p.maxHp, p.hp + 25); this.waveT = 2.2; this.hitstop = 0.2; this.slow = 1;
    this.ev({ type: 'punggawa', nama: q.nama, x: e.x, y: e.y - 100, tumbang: true, arwah: !!this.stage.bangkit, jaga: !!q.ajian }); if (q.lore) this.ev({ type: 'lore', id: q.lore, unlock: baru ? q.ajian : undefined }); if (q.sesudah) this.ev({ type: 'narasi', id: q.sesudah });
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
    const p = this.p, tahan = 1 + SAKTI.lama * this.tingkat, ev = (type: 'geni' | 'braja' | 'shield') => this.ev({ type, x: p.x + p.face * 70, y: p.y - (type === 'geni' ? 0 : 110), dir: p.face });
    if (id === 1) { ev('geni'); this.shoot('geni', p.x + p.face * 60, p.y, p.face * 860, 0, 1.15, false, 16); }
    if (id === 2) { ev('braja'); this.hitstop = 0.08; p.hitSet.clear(); this.eachIn([-10, -230, 300, 20], (e) => { p.hitSet.add(e.id); this.strikeFoe(e, 34, p.face, { kb: 760, lift: 300, heavy: true, stop: 0.13, launcher: true, blade: false, ajian: 2 }); }); p.vx = -p.face * 160; }
    if (id === 3) { ev('shield'); p.shield = SHIELD_DURATION * tahan; }
    const kabar = (type: 'rengkah' | 'halimun' | 'mliwis' | 'lebur' | 'sukma' | 'gineng' | 'dasa' | 'bayu' | 'bala' | 'waja' | 'sumpah' | 'sewu' | 'petirsili', y = 105) => this.ev({ type, x: p.x, y: p.y - y, dir: p.face });
    if (id === 5) { kabar('rengkah', 0); this.shoot('rengkah', p.x + p.face * 30, p.y, p.face * 1250, 0, 0.5, false, 27, 5); this.shots.at(-1)!.dist = 60; }
    if (id === 6) { kabar('halimun'); p.halimun = LAMA.halimun * tahan; for (const e of this.foes) if (e.st === 'wind' && !e.def.boss) { e.strike = null; e.seq = []; this.setE(e, e.def.fly ? 'move' : 'rest'); } }
    if (id === 7) { kabar('mliwis'); for (let i = 0; i < 6; i++) { const s = -0.5 - i * 0.36; this.shoot('mliwis', p.x + p.face * 30, p.y - 120, p.face * Math.cos(s) * 560, Math.sin(s) * 560, 2.4, false, 10, 7); } }
    if (id === 8) {
      kabar('lebur'); this.hitstop = 0.12; p.inv = Math.max(p.inv, 0.4); this.shots = this.shots.filter((s) => !s.foe || Math.abs(s.x - p.x) > 460); this.fires = this.fires.filter((f) => !f.foe || Math.abs(f.x - p.x) > 460);
      for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && Math.abs(e.x - p.x) < 310 && Math.abs(e.y - p.y) < 340) this.strikeFoe(e, 46, sign(e.x - p.x), { kb: 620, lift: 520, heavy: true, stop: 0.12, launcher: true, blade: false, ajian: 8 });
    }
    if (id === 9) { kabar('sukma'); p.sukma = LAMA.sukma * tahan; }
    if (id === 10) { kabar('gineng', 0); p.gineng = LAMA.gineng * tahan; for (let i = 0; i < 3; i++) this.shoot('maung', p.x - p.face * (90 + i * 150), p.y - 6 - i * 4, p.face * 1000, 0, 1.5, false, 17, 10); }
    if (id === 11) { kabar('dasa'); p.dasa = LAMA.dasa * tahan; }
    if (id === 12) { kabar('bayu'); this.shoot('bayu', p.x + p.face * 60, this.floor(p.x + p.face * 60), p.face * 620, 0, 1.4, false, 24, 12); }
    if (id === 13) { kabar('bala', 0); const arah = p.face; for (let i = 0; i < BALASEWU.barisan; i++) { const lepas = () => { const x = p.x - arah * 260; this.shoot('bala', x, this.floor(x), arah * BALASEWU.laju, 0, 1.6, false, BALASEWU.dmg, 13); }; if (i) this.tunda.push({ t: i * BALASEWU.jeda, f: lepas }); else lepas(); } }
    if (id === 14) { kabar('waja'); p.waja = LAMA.waja * tahan; }
    if (id === 15) { // tujuh naga menyembur di sekeliling; yang basah berhenti menyerang sampai sumpahnya lepas
      kabar('sumpah', 0); this.hitstop = 0.1;
      for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && Math.abs(e.x - p.x) < TELAGA.jari && Math.abs(e.y - p.y) < 340) {
        this.strikeFoe(e, TELAGA.dmg, sign(e.x - p.x), { kb: 40, lift: 0, heavy: true, stop: 0.06, launcher: false, blade: false, ajian: 15 }); e.ikat = (e.def.boss ? TELAGA.ikatBos : TELAGA.ikat) * tahan; e.akar = false;
        if (!e.def.boss && e.st === 'wind') { e.strike = null; e.seq = []; this.setE(e, 'rest'); }
      }
    }
    if (id === 16) this.genta(p.x + p.face * GENTA.jauh, p.face);
    if (id === 17) { kabar('sewu'); this.bledekSewu(p.x); }
    if (id === 18) { kabar('petirsili'); this.petirSiliwangi(p.x, p.y, p.face); }
    if (id === 19) this.sabdaAksara(p.x + p.face * SABDA.jauh, p.face);
    if (id === 4) { const c = this.arena ? (this.arena.x0 + this.arena.x1) / 2 : p.x; const alive = this.foes.filter((e) => e.st !== 'dead'); for (let i = 0; i < 9; i++) { const t = alive[i % Math.max(1, alive.length)]; this.bolts.push({ t: i * 0.09, x: t && i < 6 ? t.x + (this.r() - 0.5) * 40 : c + (this.r() - 0.5) * 1200 }); } }
    if (AJIAN[id].pelindung) this.jedaPelindung = Math.max(p.shield, p.dasa, p.waja) + JEDA_PELINDUNG;
  }

  /** Barisan petir berangkat dari tempat merapal dan menjauh ke dua sisi; yang jatuh di luar gelanggang dilewati. */
  private bledekSewu(x0: number) {
    const q = BLEDEKSEWU;
    for (let g = 0; g < q.gelombang; g++) { const kena = new Set<number>(); for (let i = 0; i < q.n; i++) this.tunda.push({ t: g * q.selang + i * q.jeda, f: () => {
      for (const sisi of [-1, 1]) {
        const x = x0 + sisi * (q.awal + (i + g / q.gelombang) * q.langkah); if (this.arena && (x < this.arena.x0 || x > this.arena.x1)) continue;
        this.ev({ type: 'bolt', x, y: this.floor(x) });
        for (const e of [...this.foes]) if (e.st !== 'dead' && e.st !== 'spawn' && !kena.has(e.id) && Math.abs(e.x - x) < q.jari) { kena.add(e.id); this.strikeFoe(e, q.dmg, sisi, { kb: 90, lift: 380, heavy: true, stop: 0.03, launcher: true, blade: false, ajian: 17 }); }
      }
    } }); }
  }

  /** Petir meloncat ke lawan yang paling jarang kena, lalu yang paling dekat. Loncatan pertama mendahulukan yang di depan. */
  private petirSiliwangi(x0: number, y0: number, arah: number) {
    const q = PETIRSILI, kena = new Map<number, number>(); let dari = { x: x0, y: y0 }, putus = false;
    for (let i = 0; i < q.sambaran; i++) {
      const sambar = () => {
        if (putus) return;
        const nilai = (e: Enemy) => (kena.get(e.id) ?? 0) * 10000 + (!i && sign(e.x - x0) === -arah ? 1000 : 0) + Math.abs(e.x - dari.x);
        const e = this.foes.filter((f) => f.st !== 'dead' && f.st !== 'spawn' && (kena.get(f.id) ?? 0) < q.ulang && Math.abs(f.x - dari.x) < (i ? q.loncat : q.awal) && Math.abs(f.y - dari.y) < 380).sort((a, b) => nilai(a) - nilai(b))[0];
        if (!e) { putus = true; if (!i) { const x = x0 + arah * 360; this.ev({ type: 'rambat', x0, y0, x, y: this.floor(x), dir: arah, n: 0 }); } return; }
        kena.set(e.id, (kena.get(e.id) ?? 0) + 1); this.ev({ type: 'rambat', x0: dari.x, y0: dari.y, x: e.x, y: e.y, dir: sign(e.x - dari.x) || arah, n: i }); dari = { x: e.x, y: e.y };
        this.strikeFoe(e, q.dmg - i * q.luruh, sign(e.x - x0) || arah, { kb: 90, lift: 300, heavy: true, stop: 0.05, launcher: true, blade: false, ajian: 18 });
      };
      if (i) this.tunda.push({ t: i * q.jeda, f: sambar }); else sambar();
    }
  }

  /** Lawan biasa diseret ke mata pusaran dan serangannya buyar; tokoh tidak tergeser tetapi tetap kena. */
  private sabdaAksara(cx: number, dir: number) {
    const q = SABDA, x = this.arena ? clamp(cx, this.arena.x0 + 90, this.arena.x1 - 90) : cx, y = this.floor(x);
    const dekat = () => this.foes.filter((e) => e.st !== 'dead' && e.st !== 'spawn' && Math.abs(e.x - x) < q.jari && Math.abs(e.y - y) < 340);
    this.ev({ type: 'pusaran', x, y, dir, foe: false });
    for (let i = 0; i < q.tarikan; i++) this.tunda.push({ t: i * q.selang, f: () => { for (const e of dekat()) {
      if (!e.def.boss) { if (e.st === 'wind') { e.strike = null; e.seq = []; this.setE(e, e.def.fly ? 'move' : 'rest'); } e.x += clamp(x - e.x, -q.seret, q.seret); }
      if (i % 6 === 2) this.strikeFoe(e, q.luka, sign(x - e.x) || dir, { kb: 0, lift: 0, heavy: false, stop: 0.01, launcher: false, blade: false, ajian: 19 });
    } } });
    this.tunda.push({ t: q.tarikan * q.selang, f: () => {
      this.ev({ type: 'sabda', x, y, dir, foe: false }); this.hitstop = Math.max(this.hitstop, 0.08);
      for (const e of dekat()) this.strikeFoe(e, q.dmg, sign(e.x - x) || dir, { kb: 520, lift: 480, heavy: true, stop: 0.12, launcher: true, blade: false, ajian: 19 });
    } });
  }

  /** Aksara torehan Pedang Sabdawesi: diam sebentar di tubuh lawan, lalu meledak. */
  private toreh(e: Enemy) {
    this.tunda.push({ t: TOREH.tunda, f: () => {
      if (e.st === 'dead' || e.st === 'spawn') return;
      this.ev({ type: 'torehan', x: e.x, y: e.y - 110 }); this.strikeFoe(e, TOREH.dmg, this.p.face, { kb: 60, lift: 0, heavy: false, stop: 0.03, launcher: false, blade: false });
    } });
  }

  /** Genta raksasa menimpa satu titik, lalu tiap dentangnya menggoyahkan semua yang mendengarnya. */
  private genta(cx: number, dir: number) {
    const x = this.arena ? clamp(cx, this.arena.x0 + 40, this.arena.x1 - 40) : cx, y = this.floor(x), hidup = () => this.foes.filter((e) => e.st !== 'dead' && e.st !== 'spawn');
    this.ev({ type: 'genta', x, y, dir, foe: false });
    this.tunda.push({ t: GENTA.jatuh, f: () => { this.hitstop = Math.max(this.hitstop, 0.12); for (const e of hidup()) if (Math.abs(e.x - x) < GENTA.jari && Math.abs(e.y - y) < 340) this.strikeFoe(e, GENTA.dmg, sign(e.x - x), { kb: 60, lift: 0, heavy: true, stop: 0.1, launcher: false, blade: false, ajian: 16 }); } });
    for (let i = 0; i < GENTA.dentang; i++) this.tunda.push({ t: GENTA.jatuh + 0.04 + i * GENTA.jeda, f: () => {
      this.ev({ type: 'dentang', x, y, n: i, foe: false });
      for (const e of hidup()) if (Math.abs(e.x - x) < GENTA.gaung && Math.abs(e.y - y) < 340 && e.st !== 'rontek') {
        if (e.def.boss) e.poise -= GENTA.bos; this.strikeFoe(e, GENTA.luka, sign(e.x - x), { kb: 0, lift: 0, heavy: false, stop: 0.02, launcher: false, blade: false, ajian: 16 });
        if (!e.def.boss && !e.def.fly && e.hp > 0 && e.ground) this.goyah(e, sign(e.x - x));
      }
    } });
  }

  /** `atas`: jatuh dari langit atau membakar dari tanah, jadi tidak bisa ditahan perisai. */
  hurtPlayer(dmg: number, dir: number, kb: number, src?: Enemy, atas = false): boolean {
    const p = this.p; if (this.over || p.st === 'down' || p.st === 'dead') return false;
    if (p.st === 'dash') { if (!p.dodgeLock && p.t < 0.2) { p.dodgeLock = true; this.slow = 1; p.inv = 0.5; p.energy = Math.min(100, p.energy + 14); this.ev({ type: 'dodge', x: p.x, y: p.y - 110, dir: p.face }); } return false; }
    if (p.inv > 0) return false;
    if (p.shield > 0) { p.inv = 0.2; this.hitstop = 0.06; this.ev({ type: 'block', x: p.x - dir * 50, y: p.y - 110, dir }); if (src && !src.def.boss) this.push(src, -dir, 420, 0); else if (src) src.poise -= 22; return true; }
    if (p.keris === 'palapa' && p.tameng <= 0 && !atas && dir === -p.face && p.st !== 'ride') { p.tameng = TAMENG; p.inv = 0.4; p.vx = dir * 240; this.hitstop = 0.08; this.ev({ type: 'block', x: p.x - dir * 46, y: p.y - 110, dir }); if (src && !src.def.boss) this.push(src, -dir, 340, 0); return true; }
    if (p.waja > 0) { // baja: tak goyah, luka tinggal seperempat, pemukulnya terluka sendiri
      const sisa = Math.max(1, Math.round(dmg * this.galak * WAJA.sisa));
      if (p.hp > sisa) {
        p.hp -= sisa; this.taken += sisa; p.inv = 0.5; this.hitstop = 0.06; this.ev({ type: 'block', x: p.x - dir * 46, y: p.y - 110, dir });
        if (src && src.st !== 'dead' && !this.kebal(src)) this.strikeFoe(src, WAJA.balas, -dir, { kb: 300, lift: 0, heavy: true, stop: 0.04, launcher: false, blade: false, ajian: 14 });
        return true;
      }
    }
    dmg = Math.round(dmg * this.galak); p.hp -= dmg; this.taken += dmg; p.inv = 0.75; this.combo = 0; this.hitstop = 0.07; p.move = null; this.ev({ type: 'hit', x: p.x, y: p.y - 110, dir, dmg, heavy: dmg > 13, color: '#ff3b4a', onPlayer: true });
    p.vx = dir * kb; p.face = -dir;
    if (p.hp <= 0) {
      p.hp = 0; p.vy = -300; p.ground = false; this.slow = 0.9;
      if (p.pancasona > 0) { this.setP('down'); this.anim('down', true); } else { this.setP('dead'); this.anim('down', true); this.over = 'dead'; this.ev({ type: 'dead' }); }
    } else { this.setP('hurt'); this.anim('hurt', true); }
    return true;
  }

  // ───────────────────────────── musuh
  private setE(e: Enemy, st: EState) { e.st = st; e.t = 0; e.animT = 0; e.hitDone = false; if (st !== 'cast') e.samar = 0; }
  private play(e: Enemy, a: string) { if (e.anim !== a) { e.anim = a; e.animT = 0; } }

  private stepFoe(e: Enemy, dt: number) {
    const p = this.p; e.t += dt; e.animT += dt; e.flash = Math.max(0, e.flash - dt); e.cd -= dt; e.burn -= dt; e.ikat = Math.max(0, e.ikat - dt); e.sukma = Math.max(0, e.sukma - dt); e.dasa = Math.max(0, e.dasa - dt); e.kulit = Math.max(0, e.kulit - dt); e.kesal = Math.max(0, e.kesal - dt * TANGKIS.reda);
    if (e.sukma > 0 && this.arena) e.gx = damp(e.gx, clamp(2 * p.x - e.x, this.arena.x0 + 40, this.arena.x1 - 40), e.st === 'act' ? 0 : 7, dt);
    const dx = p.x - e.x, dist = Math.abs(dx), dir = sign(dx), calm = this.over !== '' || p.st === 'down' || (e.def.beast && p.gineng > 0) || p.halimun > (e.def.boss ? LAMA.halimun - 2 : 0) || e.ikat > 0; // tokoh lebih cepat menemukan jejak; yang terikat sumpah tidak menyerang
    if (e.def.fly) this.stepFly(e, dt, dx, calm);
    else switch (e.st) {
      case 'spawn': this.play(e, 'idle'); e.face = dir; if (e.t > 0.45) this.setE(e, 'move'); break;
      case 'move': this.foeMove(e, dt, dist, dir, calm); break;
      case 'wind': {
        const s = e.strike!, ancang = e.def.boss ? s.wind : Math.max(0.28, s.wind * this.sigap); e.vx = approach(e.vx, 0, 1500 * dt); this.play(e, s.windClip); e.animT = e.t / ancang * 0.4;
        if (e.kind !== 'turangga' && e.act !== 'balasPlered' && e.t < ancang * 0.55) e.face = dir;
        if (e.t >= ancang) { this.setE(e, 'act'); this.play(e, s.clip); e.vx = e.face * s.lunge; if (e.sukma > 0) this.gema.push({ t: 0.36, id: e.id, strike: s }); if (s.arc) this.ev({ type: 'slash', x: e.x, y: e.y, face: e.face, arc: s.arc, color: e.kind === 'siliwangi' && e.seq.length % 2 ? '#6a5cff' : AURA[e.kind] ?? '#e8ecf5', core: '#ffffff', heavy: !!s.heavy, who: e.id }); else if (e.def === BAJUL) this.ev({ type: 'gigit', x: e.x + e.face * 120, y: e.y - 60, dir: e.face }); else if (e.def.beast) { e.vy = e.kind === 'buaya' ? -190 : e.kind === 'semut' ? -250 : -430; e.ground = false; this.ev({ type: 'jump', x: e.x, y: e.y, dir: e.face }); } else if (s.clip === 'hitB') this.ev({ type: 'thrust', x: e.x, y: e.y - 128, face: e.face, len: s.box[2], color: AURA[e.kind] ?? '#dfe6f2', core: '#ffffff' }); }
        break;
      }
      case 'act': {
        const s = e.strike!;
        // Kuda mempertahankan laju sampai lewat sasaran, lalu mengerem.
        if (e.kind !== 'turangga' || e.t > s.a1) e.vx = approach(e.vx, 0, s.lunge * 3.2 * dt);
        e.animT = e.t / s.dur * 0.4;
        if (s.panah) { if (e.t >= s.a0 && !e.hitDone) { e.hitDone = true; this.lepasPanah(e, this.r() < 0.3 ? PANAH.lutut : PANAH.dada, s.dmg); } }
        else if (e.t >= s.a0 && e.t <= s.a1 && !e.hitDone && this.boxHits(e, s.box)) { e.hitDone = true; const kena = this.hurtPlayer(s.dmg, e.face, s.kb, e); if (e.act === 'balasPlered' && kena) e.count = 1; if (e.st !== 'act') break; }
        if (s.clip === 'hitSlam' && e.count === 0 && e.t > s.a0) { e.count = 1; this.ev({ type: 'slam', x: e.x + e.face * 110, y: e.y, dir: e.face }); if (e.kind === 'rontek') this.shoot('wave', e.x + e.face * 130, this.floor(e.x), e.face * 430, 0, 0.9, true, 10); }
        if (e.t >= s.dur) {
          if (e.act !== 'balasPlered') e.count = 0;
          const next = e.seq.shift();
          if (next) { e.strike = next; this.setE(e, 'wind'); } else { e.strike = null; this.setE(e, 'rest'); e.cd = e.act === 'balasPlered' ? (e.count ? 0.45 : 1.2) : e.def.rest * this.nafas(e) * (0.8 + this.r() * 0.5); }
        }
        break;
      }
      case 'rest': e.vx = approach(e.vx, 0, 1400 * dt); this.play(e, 'idle'); if (e.t > (e.act === 'balasPlered' && !e.count ? 0.75 : e.def.boss ? 0.35 : 0.3)) this.setE(e, 'move'); break;
      case 'hurt': e.vx = approach(e.vx, 0, 900 * dt); if (e.t > 0.36) { this.setE(e, 'move'); e.cd = Math.max(e.cd, 0.25); } break;
      case 'air': if (e.ground && e.t > 0.05) { this.setE(e, 'down'); e.anim = 'down'; this.ev({ type: 'land', x: e.x, y: e.y, dir: 1 }); } break;
      case 'down': e.vx = approach(e.vx, 0, 1200 * dt); if (e.t > 0.6) { this.setE(e, 'getup'); e.anim = 'getup'; } break;
      case 'getup': if (e.t > 0.45) { this.setE(e, 'move'); e.cd = 0.4; } break;
      case 'rontek': if (e.t > (e.kind === 'rontek' ? BANGKIT.rontek : BANGKIT.lama)) { e.hp = e.max * BANGKIT.nyawa; e.poise = e.def.poise; this.setE(e, 'getup'); e.anim = 'getup'; this.ev({ type: 'rise', x: e.x, y: e.y, kind: e.kind, dir: 1 }); } break;
      case 'stun': e.vx = approach(e.vx, 0, 900 * dt); this.play(e, 'kneel'); if (e.t > (e.def.boss ? 2 : 1.5)) { e.poise = this.keseimbangan(e.def) * (e.def.boss ? 1 + TANGKIS.tegar * Math.min(4, e.patah) : 1); this.setE(e, 'rest'); e.cd = e.def.boss ? 0.05 : 0.3; } break;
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

  /** Jeda antara serangan: makin terdesak, tokoh makin rapat menyerang. */
  private nafas(e: Enemy) { return !e.def.boss ? this.sigap : (e.phase < 2 ? 0.85 : e.hp < e.max * 0.25 ? 0.42 : 0.62) * (1 - TANGGUH.napasTokoh * this.babak); }
  /** Puncak badan pemain dari telapaknya. */
  get puncak() { return this.p.st === 'ride' ? -246 : this.p.duck ? -110 : -170; }
  private boxHits(e: Pick<Enemy, 'x' | 'y' | 'face'>, box: Box) {
    const p = this.p, x0 = e.face > 0 ? e.x + box[0] : e.x - box[2], x1 = e.face > 0 ? e.x + box[2] : e.x - box[0];
    return over(x0, e.y + box[1], x1, e.y + box[3], p.x - 18, p.y + this.puncak, p.x + 18, p.y - 10);
  }

  private foeMove(e: Enemy, dt: number, dist: number, dir: number, calm: boolean) {
    e.face = dir; const sp = e.def.speed * (e.phase === 2 ? 1.25 : 1);
    if (calm) { e.vx = approach(e.vx, 0, 900 * dt); this.play(e, 'idle'); return; }
    if (e.def.boss) {
      if (e.cd <= 0) {
        const ambang = e.kind === 'sutawijaya' && e.phase === 2 ? PLERED_BALAS.ambang : TANGKIS.kesal[e.phase === 2 ? 1 : 0] - TANGKIS.sigap * this.babak;
        if (dist < e.def.range + 90 && e.kesal >= ambang) return this.tangkis(e);
        return this.bossPick(e, dist);
      }
    }
    else {
      const busy = this.foes.filter((o) => o !== e && (o.st === 'wind' || o.st === 'act')).length;
      if (e.cd <= 0 && dist < e.def.range && busy < (this.stage.endless ? (this.endlessN > 8 ? 3 : 2) : this.babak > 3 ? 3 : 2) && Math.abs(this.p.y - e.y) < 200) {
        const strikes = e.def.strikes;
        this.begin(e, e.kind === 'pamor' || e.kind === 'selendang' || e.kind === 'jemparing' || (e.pun && e.kind !== 'turangga' && strikes.length > 1) ? strikes : e.pun && e.def.beast ? [strikes[0]!, strikes[0]!] : [strikes[Math.floor(this.r() * strikes.length)]!]);
        return;
      }
    }
    const want = e.kind === 'turangga' ? 425 : e.kind === 'pemanah' || e.kind === 'jemparing' || e.kind === 'pemanahchola' || e.kind === 'bedil' ? 430 : e.def.boss ? e.def.range * 0.9 : e.cd > 0.5 ? e.def.range * 1.5 : e.def.range * 0.72;
    const go = dist > want + 24 ? dir : dist < want - 60 ? -dir * 0.6 : 0;
    e.vx = approach(e.vx, go * sp, 1500 * dt);
    this.play(e, Math.abs(e.vx) < 24 ? 'idle' : e.def.boss || Math.abs(e.vx) > 165 ? 'run' : 'walk');
  }
  private begin(e: Enemy, seq: Strike[]) { e.strike = seq[0]!; e.seq = seq.slice(1); e.count = 0; this.setE(e, 'wind'); this.ev({ type: 'warn', x: e.x, y: e.y - e.def.h - 14, kind: e.kind }); }

  /** Balas tekanan jarak dekat setelah aksi yang sedang berlangsung selesai. */
  private tangkis(e: Enemy) {
    e.kesal = 0;
    if (e.def === BAJUL) return this.mulai(e, 'ekor');
    e.act = 'tangkis'; this.setE(e, 'cast'); this.play(e, 'castGuard');
    this.ev({ type: 'siaga', x: e.x, y: e.y - 105, dir: e.face, kind: e.kind });
  }

  /** Tanda bahaya dan arah tetap, dengan jeda untuk menyerang balik setelah tombak lewat. */
  private balasPlered(e: Enemy) {
    const s = e.def.strikes[1]!;
    e.act = 'balasPlered';
    this.begin(e, [{ ...s, wind: 0.66, dur: 0.52, a1: 0.23, box: [-45, -190, PLERED_BALAS.jangkauan, 0], lunge: 140, dmg: 25, arc: { ...s.arc!, r: 385 } }]);
  }

  /** Anak panah terbang lurus: setinggi dada bisa ditunduki, setinggi lutut harus dilompati. */
  private lepasPanah(e: Enemy, tinggi: number, dmg: number) { const x = e.x + e.face * 52, y = this.floor(e.x) - tinggi, bedil = e.kind === 'bedil' || e.kind === 'kapitan'; this.shoot('panah', x, y, e.face * (bedil ? PELURU.laju : PANAH.laju), 0, 1.8, true, dmg); if (bedil) this.shots.at(-1)!.peluru = true; this.ev({ type: bedil ? 'letus' : 'lepas', x, y, dir: e.face }); }

  private bossPick(e: Enemy, dist: number) {
    const p2 = e.phase === 2, far = dist > 220, opts = ({
      arok: [['combo', dist < 260 ? 4 : 0.6], ['leap', far ? 3 : 1], ['wave', far ? 2 : 0.6], ['rengkah', p2 ? 2.4 : 1.2], ['tujuh', p2 ? 2.2 : 0]],
      jayabaya: [['combo', dist < 290 ? 4 : 0.6], ['ramal', p2 ? 3 : 2], ['leap', far ? 2.2 : 0.8], ['blink', far ? 1.8 : 0.8], ['laskar', this.foes.some((o) => o !== e && o.st !== 'dead') ? 0 : p2 ? 1.6 : 1]],
      kertajaya: [['combo', dist < 280 ? 4 : 0.6], ['tahta', p2 ? 3 : 2], ['leap', far ? 2.4 : 0.9], ['crows', far ? 2 : 1]],
      ikemese: [['combo', dist < 270 ? 4 : 0.5], ['bidik', far ? 3 : 1], ['badai', p2 ? 2.4 : 1.2], ['kuda', p2 ? 2 : 1], ['laskar', this.foes.some((o) => o !== e && o.st !== 'dead') ? 0 : p2 ? 1.6 : 1.1], ['blink', p2 ? 2.2 : 0.6]],
      beraim: [['combo', dist < 270 ? 4 : 0.5], ['kebal', e.kulit > 0 ? 0 : p2 ? 2.6 : 2], ['genta', far ? 2.6 : 1.2], ['leap', far ? 2.4 : 0.9], ['laskar', this.foes.some((o) => o !== e && o.st !== 'dead') ? 0 : p2 ? 1.7 : 1.1]],
      gajahmada: [['combo', dist < 320 ? 4 : 0.6], ['blink', far ? 2.6 : 1.2], ['gelap', p2 ? 2 : 1.5], ['sumpah', p2 ? 3 : 0], ['laskar', this.foes.some((o) => o.kind === 'bhayangkara' && o.st !== 'dead') ? 0 : p2 ? 1.6 : 1.1]],
      siliwangi: [['combo', dist < 260 ? 4 : 0.5], ['maung', far ? 2.8 : 1.2], ['leap', far ? 2.2 : 0.9], ['cakar', p2 ? 2 : 0.9], ['halimun', p2 ? 2.6 : 1.1]],
      kiansantang: [['combo', dist < 320 ? 4 : 0.6], ['tancap', far ? 2.4 : 1.6], ['leap', far ? 2.4 : 0.9], ['blink', far ? 2 : 0.9]],
      arga: [['combo', dist < 280 ? 4 : 0.6], ['sabda', far ? 2.4 : p2 ? 1.5 : 0.65], ['leap', far ? 2.2 : 0.9], ['blink', far ? 2 : 0.8]],
      bledheg: [['combo', dist < 310 ? 4 : 0.6], ['sambar', far ? 2.6 : 1.8], ['gelap', p2 ? 2 : 1.2], ['blink', far ? 2 : 0.9]],
      kapitan: [['combo', dist < 260 ? 4 : 0.5], ['bidik', far ? 3 : 1], ['gempur', p2 ? 2.6 : 1.3], ['leap', far ? 2.4 : 0.8], ['laskar', this.foes.some((o) => o !== e && o.st !== 'dead') ? 0 : p2 ? 1.8 : 1.1]],
      penangsang: [['combo', dist < 260 ? 4 : 0.5], ['blink', 2.6], ['crows', far ? 2 : 0.8], ['rimang', p2 ? 2.2 : 1.1], ['sukma', e.sukma > 0 ? 0 : p2 ? 3 : 1]],
      sutawijaya: [['combo', dist < 340 ? 4 : 0.6], ['blink', 2], ['hujan', p2 ? 2.6 : 1.2], ['kuda', p2 ? 2 : 1], ['dasa', e.dasa > 0 ? 0 : p2 ? 3 : 0.8]],
      cengkar: e.def === BAJUL ? [['combo', dist < 270 ? 3.6 : 0.6], ['selam', far ? 3 : 1.6], ['ombak', far ? 2.2 : 1], ['ekor', dist < 230 ? 2.4 : 0.2]]
        : [['combo', dist < 290 ? 4 : 0.5], ['leap', far ? 2.2 : 0.9], ['periuk', far ? 3 : 1.1], ['santap', dist > 130 && dist < 480 ? 2.6 : 0.9]],
      lampir: [['combo', dist < 280 ? 4 : 0.5], ['sirna', far ? 2.4 : 1.1], ['tawa', dist < 380 ? 2.4 : 1], ['bara', far ? 2.4 : 1], ['arwah', this.foes.some((o) => o !== e && o.st !== 'dead') ? 0 : p2 ? 2.2 : 1.3]],
      chola: [['combo', dist < 270 ? 4 : 0.5], ['leap', far ? 2.4 : 0.9], ['badai', far ? 2.6 : 1.2], ['ombak', p2 ? 2.4 : 1], ['laskar', this.foes.some((o) => o !== e && o.st !== 'dead') ? 0 : p2 ? 1.8 : 1.1]],
      bandung: [['combo', dist < 270 ? 4 : 0.5], ['leap', far ? 2.6 : 0.9], ['candi', far ? 2.4 : 1.2], ['rengkah', p2 ? 2 : 0.6], ['laskar', this.fajar > 0 || this.foes.some((o) => o !== e && o.st !== 'dead') ? 0 : p2 ? 2 : 1.2]],
    } as Record<Bos, [string, number][]>)[e.kind as Bos];
    const w = opts.map(([k, v]) => [k, k === e.last ? 0 : v] as [string, number]); let t = this.r() * w.reduce((s, q) => s + q[1], 0), act = 'combo';
    for (const [k, v] of w) { if ((t -= v) <= 0 && v > 0) { act = k; break; } }
    e.last = act; this.mulai(e, act);
  }
  private mulai(e: Enemy, act: string) {
    const p2 = e.phase === 2; e.act = act; e.count = 0;
    if (act === 'combo') { const s = e.def.strikes; this.begin(e, p2 ? [s[0]!, s[1]!, s[0]!, s[2]!] : [...s]); return; }
    this.setE(e, act === 'leap' || act === 'tahta' ? 'leap' : act === 'blink' ? 'dash' : 'cast'); this.ev({ type: 'warn', x: e.x, y: e.y - e.def.h - 14, kind: e.kind });
    if (act === 'leap') { e.anim = 'windSlam'; e.tx = e.x; }
    if (act === 'blink') { e.anim = 'windB'; }
    if (act === 'santap' || act === 'selam' || act === 'ekor') { e.anim = act === 'santap' ? 'rentang' : act; e.ty = 0; this.ev({ type: 'summon', x: e.x, y: e.y - e.def.h * 0.6, kind: e.kind, dir: e.face, act }); return; }
    if (act !== 'leap' && act !== 'blink') { e.anim = e.kind === 'gajahmada' || e.kind === 'sutawijaya' || e.kind === 'lampir' || e.kind === 'kiansantang' || e.kind === 'bledheg' || e.kind === 'kertajaya' || e.kind === 'jayabaya' ? 'seruTombak' : 'summon'; this.ev({ type: 'summon', x: e.x, y: e.y - 200, kind: e.kind, dir: e.face, act }); }
  }

  private bossAct(e: Enemy, dt: number, dir: number) {
    const p = this.p, p2 = e.phase === 2, done = (cd = 1) => { this.setE(e, 'rest'); e.cd = e.def.rest * this.nafas(e) * cd; e.vx = 0; };
    const a = this.arena!;
    if (e.act === 'tangkis') { // menahan tebasan dari depan, lalu membalas; pukul dari belakang, atau pakai ajian
      e.vx = 0; e.animT = Math.min(e.t, 0.3); if (e.t < TANGKIS.lama) return;
      if (e.hitDone) {
        if (e.kind === 'sutawijaya' && p2) return this.balasPlered(e);
        const s = e.def.strikes[0]!;
        e.face = dir;
        this.begin(e, [{ ...s, wind: TANGKIS.balas, dmg: s.dmg * (1 + TANGKIS.dmg * this.babak) }, ...(p2 ? [e.def.strikes[1]!] : [])]);
      } else done(0.3);
    } else if (e.kind === 'cengkar' && e.act !== 'leap' && e.act !== 'ombak') this.cengkarAct(e, dt, dir, done);
    else if (e.act === 'ombak') { // ombak dipanggil dari kedua tepi: auman sang raja, atau dayung armada Chola
      e.vx = 0; e.face = dir; this.play(e, 'seru'); const n = e.kind === 'chola' ? (p2 ? 3 : 2) : e.hp < e.max * 0.25 ? 4 : 3;
      if (e.count < n && e.t > 0.45 + e.count * 0.95) { const s = e.count % 2 ? -1 : 1, x = s > 0 ? a.x0 - 30 : a.x1 + 30; e.count++; this.marks.push({ x, t: 0, dur: 0.6, kind: 'ombak', dir: s, w: 120 }); this.tunda.push({ t: 0.55, f: () => { if (!this.bossDone && this.arena) { this.shoot('ombak', x, this.floor(x), s * 560, 0, 3, true, 12); this.ev({ type: 'ombak', x, y: this.floor(x), dir: s }); } } }); }
      if (e.t > 0.7 + n * 0.95) done(0.8);
    }
    else if (e.act === 'sabda') { // aksara berpusar di tempat pemain berdiri dan menyeretnya; lari keluar, atau hindari sebelum meledak
      const q = SABDABOS, n = p2 ? 2 : 1, putaran = q.ancang + q.lama; e.vx = 0; this.play(e, 'seru');
      if (!e.hitDone && e.t > q.ancang + e.count * putaran) { e.hitDone = true; e.face = dir; e.tx = clamp(p.x, a.x0 + 80, a.x1 - 80); this.ev({ type: 'pusaran', x: e.tx, y: this.floor(e.tx), dir: e.face, foe: true }); }
      if (e.hitDone) {
        const d = e.tx - p.x; if (p.st !== 'dash' && p.st !== 'down' && Math.abs(d) < q.jari) p.x += sign(d) * Math.min(Math.abs(d), q.tarik * dt);
        if (e.t > putaran + e.count * putaran) { e.hitDone = false; e.count++; this.ev({ type: 'sabda', x: e.tx, y: this.floor(e.tx), dir: e.face, foe: true }); if (Math.abs(p.x - e.tx) < q.ledak) this.hurtPlayer(q.dmg, sign(p.x - e.tx) || 1, 420, e, true); }
      }
      if (e.count >= n) done(1.6);
    }
    else if (e.act === 'leap') {
      const W = 0.38, F = 0.62;
      if (e.t < W) { e.vx = 0; e.face = dir; return; }
      if (e.count === 0) { e.count = 1; e.tx = clamp(p.x + p.vx * 0.2, a.x0 + 60, a.x1 - 60); e.ty = e.x; this.play(e, 'leap'); this.marks.push({ x: e.tx, t: 0, dur: F, kind: 'leap', dir: 1, w: 150 }); this.ev({ type: 'jump', x: e.x, y: e.y, dir: e.face }); }
      const u = clamp((e.t - W) / F, 0, 1); e.vx = 0; e.x = lerp(e.ty, e.tx, u); e.y = this.floor(e.x) - Math.sin(u * Math.PI) * 330; e.ground = false; e.animT = u * 0.7;
      if (u >= 1) {
        e.y = this.floor(e.x); e.ground = true; e.vy = 0; this.ev({ type: 'slam', x: e.x, y: e.y, dir: 1 });
        if (Math.abs(p.x - e.x) < 150 && p.y > e.y - 70) this.hurtPlayer(17, sign(p.x - e.x), 460, e);
        if (e.kind === 'cengkar' || e.kind === 'kiansantang' || e.kind === 'arga') for (const s of [-1, 1]) this.shoot('gaung', e.x + s * 120, this.floor(e.x), s * 540, 0, 1.3, true, 12); // tanah bergetar ke dua sisi
        else for (const s of [-1, 1]) for (let i = 1; i <= (p2 ? 5 : 3); i++) if (e.kind === 'siliwangi') { if (i < 3) this.marks.push({ x: clamp(e.x + s * i * 150, a.x0 + 20, a.x1 - 20), t: -i * 0.12, dur: 0.5, kind: 'cakar', dir: s, w: 56 }); } else if (e.kind === 'bandung') { if (i < 3) this.marks.push({ x: clamp(e.x + s * i * 140, a.x0 + 20, a.x1 - 20), t: -i * 0.14, dur: 0.6, kind: 'candi', dir: s, w: 52 }); } else this.fires.push({ x: clamp(e.x + s * i * 88, a.x0, a.x1), t: -i * 0.07, life: 1.5, foe: true, tick: 0, size: 1.1 });
        e.anim = 'hitSlam'; e.animT = 0.16; done(1.3); e.anim = 'hitSlam';
      }
    } else if (e.act === 'wave') {
      e.vx = 0; if (e.t < 0.5) e.face = dir;
      const n = p2 ? 2 : 1; if (e.count < n && e.t > 0.55 + e.count * 0.42) { e.count++; e.anim = 'hitA'; e.animT = 0; this.shoot('wave', e.x + e.face * 90, this.floor(e.x), e.face * 520, 0, 2.2, true, 13); this.ev({ type: 'geni', x: e.x + e.face * 80, y: e.y, dir: e.face }); }
      if (e.t > 0.95 + n * 0.3) done();
    } else if (e.act === 'tahta') { // Pararaton: tombak ditancapkan, lalu ia duduk di ujungnya. Tebasan dari tanah tidak sampai
      const T = TAHTA, n = p2 ? 5 : 3, turun = T.naik + 1.1 + n * T.jeda; e.vx = 0; e.vy = 0;
      if (e.t < T.naik) { e.face = dir; return; }
      if (!e.hitDone) { e.hitDone = true; e.ty = e.hp; e.anim = 'sila'; e.animT = 0; e.ground = false; this.ev({ type: 'slam', x: e.x, y: e.y, dir: e.face }); }
      if (e.t < turun) {
        const u = clamp((e.t - T.naik) / T.angkat, 0, 1); e.face = dir; e.y = this.floor(e.x) - T.tinggi * u * (2 - u);
        if (e.count < n && e.t > T.naik + 0.6 + e.count * T.jeda) { e.count++; this.marks.push({ x: clamp(p.x + p.vx * 0.2, a.x0 + 20, a.x1 - 20), t: 0, dur: 0.66, kind: 'tombak', dir: e.face, w: 46 }); }
        if (e.hp < e.ty - e.max * T.runtuh) { e.act = ''; this.goyah(e, -e.face); } // terguling dari ujung tombak
        return;
      }
      if (e.count === n) { e.count = n + 1; e.side = e.x; e.tx = clamp(p.x + p.vx * 0.2, a.x0 + 60, a.x1 - 60); this.play(e, 'leap'); this.marks.push({ x: e.tx, t: 0, dur: 0.46, kind: 'leap', dir: 1, w: 150 }); this.ev({ type: 'jump', x: e.x, y: e.y, dir: e.face }); }
      const u = clamp((e.t - turun) / 0.46, 0, 1); e.x = lerp(e.side, e.tx, u); e.y = this.floor(e.x) - T.tinggi * (1 - u * u); e.animT = u * 0.7;
      if (u >= 1) {
        e.y = this.floor(e.x); e.ground = true; this.ev({ type: 'slam', x: e.x, y: e.y, dir: 1 });
        if (Math.abs(p.x - e.x) < 150 && p.y > e.y - 70) this.hurtPlayer(16, sign(p.x - e.x), 460, e);
        for (const s of [-1, 1]) this.shoot('gaung', e.x + s * 130, this.floor(e.x), s * 520, 0, 1.1, true, 11);
        done(1.2); e.anim = 'hitSlam'; e.animT = 0.16;
      }
    } else if (e.act === 'tancap') { // tongkat ditancapkan: tanah berguncang ke dua sisi, dan selama tertancap ia terbuka untuk dibalas
      e.vx = 0; const n = p2 ? 2 : 1;
      if (e.t < 0.45) e.face = dir;
      if (!e.hitDone) { e.hitDone = true; this.marks.push({ x: e.x, t: 0, dur: 0.75, kind: 'leap', dir: 1, w: 170 }); }
      if (e.count < n && e.t > 0.75 + e.count * 0.6) {
        e.count++; e.anim = 'hitSlam'; e.animT = 0.1; this.ev({ type: 'slam', x: e.x, y: e.y, dir: e.face });
        if (Math.abs(p.x - e.x) < 170 && p.y > e.y - 70) this.hurtPlayer(16, sign(p.x - e.x), 460, e);
        for (const s of [-1, 1]) this.shoot('gaung', e.x + s * 150, this.floor(e.x), s * 520, 0, 1.6, true, 12);
      }
      if (e.t > 1.7 + n * 0.6) done(0.9);
    } else if (e.act === 'sambar') { // petir berbaris dari kakinya ke dua sisi; di bawah separuh nyawa barisan kedua menutup celah yang pertama
      e.vx = 0; e.face = dir; const n = p2 ? 2 : 1;
      if (e.count < n && e.t > 0.5 + e.count * 0.9) {
        for (const s of [-1, 1]) for (let i = 1; i <= 5; i++) { const x = e.x + s * (i * 170 - e.count * 85); if (x > a.x0 + 10 && x < a.x1 - 10) this.marks.push({ x, t: -i * 0.08, dur: 0.7, kind: 'petir', dir: s, w: 62 }); }
        e.count++; e.anim = 'hitSlam'; e.animT = 0.1;
      }
      if (e.t > 1.4 + n * 0.9) done(1);
    } else if (e.act === 'rengkah') { // tonggak batu berbaris ke arah pemain; di bawah separuh nyawa ke dua sisi
      e.vx = 0; if (e.t < 0.6) e.face = dir;
      if (!e.count && e.t > 0.85) { e.count = 1; e.anim = 'hitSlam'; e.animT = 0.1; this.ev({ type: 'slam', x: e.x + e.face * 80, y: e.y, dir: e.face }); for (const s of p2 ? [1, -1] : [1]) { this.shoot('rengkah', e.x + e.face * s * 60, this.floor(e.x), e.face * s * 600, 0, 1.9, true, 14); this.shots.at(-1)!.dist = 60; } }
      if (e.t > 1.6) done(1.1);
    } else if (e.act === 'halimun' || e.act === 'sirna') { // lenyap di balik kabut, lalu muncul di belakang pemain
      e.vx = 0; e.samar = e.t < 0.4 ? e.t / 0.4 : e.t < 1.15 ? 1 : clamp(1 - (e.t - 1.15) / 0.2, 0, 1);
      if (!e.hitDone) { e.hitDone = true; this.ev({ type: 'halimun', x: e.x, y: e.y - 105, dir: e.face }); }
      if (!e.count && e.t > 0.95) { e.count = 1; e.x = clamp(p.x - p.face * 165, a.x0 + 60, a.x1 - 60); e.y = this.floor(e.x); e.face = sign(p.x - e.x); this.play(e, 'windA'); this.ev({ type: 'warn', x: e.x, y: e.y - e.def.h - 14, kind: e.kind }); }
      if (e.t > 1.35) { const s = e.def.strikes; e.act = 'combo'; this.begin(e, p2 ? [s[0]!, s[1]!, s[2]!] : [s[0]!, s[1]!]); }
    } else if (e.act === 'sukma') { // kembaran di seberang pemain mengulang tiap serangannya
      e.vx = 0; e.face = dir; if (!e.count && e.t > 0.55) { e.count = 1; e.gx = e.x; e.sukma = p2 ? 9 : 6; this.ev({ type: 'sukma', x: e.x, y: e.y - 105, dir: e.face }); }
      if (e.t > 0.95) done(0.5);
    } else if (e.act === 'dasa') { // sepuluh indra menyatu: semua geraknya lebih cepat
      e.vx = 0; e.face = dir; if (!e.count && e.t > 0.6) { e.count = 1; e.dasa = p2 ? 7 : 5; this.ev({ type: 'dasa', x: e.x, y: e.y - 105, dir: e.face }); }
      if (e.t > 1) {
        if (p2 && e.kind === 'sutawijaya' && Math.abs(p.x - e.x) < PLERED_BALAS.jangkauan) this.balasPlered(e);
        else done(0.4);
      }
    } else if (e.act === 'kebal') { // kulitnya mengeras: bilah biasa hampir tidak melukai sampai ilmunya habis atau terkikis rencong
      e.vx = 0; e.face = dir; if (!e.count && e.t > 0.6) { e.count = 1; e.kulit = KEBAL.lama; this.ev({ type: 'kebal', x: e.x, y: e.y - 105, dir: e.face, apa: 'nyala' }); }
      if (e.t > 0.95) done(0.4);
    } else if (e.act === 'genta') { // genta jatuh di tempat pemain berdiri, dan gaungnya menjalar di tanah ke dua sisi
      e.vx = 0; e.face = dir; const n = p2 ? 3 : 2;
      if (e.count < n && e.t > 0.5 + e.count * 0.95) { e.count++; this.marks.push({ x: clamp(p.x + p.vx * 0.2, a.x0 + 60, a.x1 - 60), t: 0, dur: 0.8, kind: 'genta', dir: e.face, w: 92 }); }
      if (e.t > 1.05 + n * 0.95) done(1.1);
    } else if (e.act === 'gelap') { // sumpah yang menggelegar: petir memburu tempat pemain berdiri
      e.vx = 0; e.face = dir; const n = p2 ? 5 : 3; if (e.count < n && e.t > 0.55 + e.count * 0.34) { e.count++; this.marks.push({ x: clamp(p.x + p.vx * 0.3, a.x0 + 20, a.x1 - 20), t: 0, dur: 0.64, kind: 'petir', dir: 1, w: 62 }); }
      if (e.t > 1.05 + n * 0.34) done();
    } else if (e.act === 'ramal') { // jangka: kilat jatuh di tempat yang sedang dituju pemain, bukan di tempatnya berdiri
      e.vx = 0; e.face = dir; const n = p2 ? 4 : 3;
      if (e.count < n && e.t > 0.55 + e.count * 0.5) { e.count++; const tuju = (x: number) => this.marks.push({ x: clamp(x, a.x0 + 20, a.x1 - 20), t: 0, dur: 0.7, kind: 'petir', dir: 1, w: 62 }); tuju(p.x + p.vx * 0.7); if (p2 && Math.abs(p.vx) > 120) tuju(p.x); }
      if (e.t > 1.05 + n * 0.5) done(1.1);
    } else if (e.act === 'sumpah') { // sepuluh negeri, sepuluh tombak: dua barisan, dengan celah selebar satu langkah
      e.vx = 0; e.face = dir; if (e.count < 2 && e.t > 0.7 + e.count * 1.15) { for (let i = 0; i < 5; i++) this.marks.push({ x: clamp(p.x + p.vx * 0.15 + (i - 2) * 152, a.x0 + 20, a.x1 - 20), t: -i * 0.05, dur: 0.86, kind: 'tombak', dir: 1, w: 44, nama: NEGERI[e.count * 5 + i] }); e.count++; }
      if (e.t > 3) done(1.2);
    } else if (e.act === 'laskar') { // memanggil dua anak buah: Bhayangkara, atau prajurit dan pemanah Tartar
      e.vx = 0; e.face = dir; if (!e.count && e.t > 0.6) { e.count = 1; const regu: EnemyKind[] = e.kind === 'bandung' ? ['jin', p2 ? 'jin' : 'pengging'] : e.kind === 'kapitan' ? ['serdadu', p2 ? 'bedil' : 'serdadu'] : e.kind === 'beraim' ? ['hulubalang', p2 ? 'hulubalang' : 'semut'] : e.kind === 'chola' ? ['prajuritchola', p2 ? 'pemanahchola' : 'prajuritchola'] : e.kind === 'ikemese' ? ['tartar', p2 ? 'pemanah' : 'tartar'] : e.kind === 'jayabaya' ? ['tamtama', p2 ? 'jemparing' : 'selendang'] : ['bhayangkara', 'bhayangkara']; regu.forEach((k, i) => this.spawn({ k, dx: (i ? 1 : -1) * 430 }, p.x)); }
      if (e.t > 1.1) done(1.1);
    } else if (e.act === 'tawa') { // tawanya meledak ke segala arah, lalu menjalar di tanah ke dua sisi
      e.vx = 0; e.face = dir; const n = p2 ? 2 : 1;
      if (e.count < n && e.t > 0.78 + e.count * 0.78) {
        e.count++; this.ev({ type: 'tawa', x: e.x, y: e.y - 105, dir: e.face }); if (Math.abs(p.x - e.x) < 185 && p.y > e.y - 300) this.hurtPlayer(15, sign(p.x - e.x), 620, e);
        for (const s of [-1, 1]) this.shoot('gaung', e.x + s * 150, this.floor(e.x), s * 560, 0, 1.6, true, 12);
      }
      if (e.t > 1.15 + n * 0.62) done(1.1);
    } else if (e.act === 'bara') { // kipas bara dari ujung tongkat; yang jatuh membakar tanah
      e.vx = 0; if (e.t < 0.5) e.face = dir; const n = p2 ? 7 : 5;
      if (e.count < n && e.t > 0.6 + e.count * 0.12) { const x = e.x + e.face * 34, y = e.y - 210, tx = p.x + (e.count - (n - 1) / 2) * 118 - x, ty = this.floor(p.x) - 20 - y, l = Math.hypot(tx, ty) || 1; e.count++; this.shoot('ember', x, y, tx / l * 480, ty / l * 480, 2.6, true, 9); this.ev({ type: 'spit', x, y, dir: e.face }); }
      if (e.t > 1.15 + n * 0.12) done();
    } else if (e.act === 'arwah') { // memanggil bangun yang sudah dikubur
      e.vx = 0; e.face = dir; if (!e.count && e.t > 0.65) { e.count = 1; (p2 ? ['prajurit', 'begal2'] as const : ['begal', 'begal2'] as const).forEach((k, i) => this.spawn({ k, dx: (i % 2 ? -1 : 1) * (400 + i * 40) }, p.x)); }
      if (e.t > 1.15) done(1.1);
    } else if (e.act === 'bangkit') { // menolak mati: bangun lagi sambil tertawa
      e.vx = 0; e.face = dir; if (!e.count && e.t > 0.55) { e.count = 1; this.play(e, 'seruTombak'); this.ev({ type: 'summon', x: e.x, y: e.y - 200, kind: e.kind, dir: e.face, act: 'bangkit' }); }
      if (e.t > 1.25) done(0.5);
    } else if (e.act === 'bidik') { // tiga panah setinggi dada, lalu tiga setinggi lutut
      const bedil = e.kind === 'kapitan'; e.vx = 0; const n = bedil ? (p2 ? 6 : 3) : p2 ? 9 : 6, urut = Math.floor(e.count / 3); if (e.t < 0.55) e.face = dir;
      if (!e.count) this.play(e, bedil ? 'windBedil' : 'windPanah');
      if (e.count < n && e.t > 0.62 + e.count * 0.17 + urut * 0.6) { this.play(e, bedil ? 'lepasBedil' : 'lepasPanah'); e.animT = 0; e.count++; this.lepasPanah(e, urut % 2 ? PANAH.lutut : PANAH.dada, 7); }
      if (e.t > 0.9 + n * 0.17 + Math.floor((n - 1) / 3) * 0.6) done();
    } else if (e.act === 'badai') { // panah jatuh dari langit, mengejar tempat pemain berdiri
      e.vx = 0; e.face = dir; const n = p2 ? 10 : 7;
      if (e.count < n && e.t > 0.55 + e.count * 0.15) { e.count++; this.marks.push({ x: clamp(p.x + p.vx * 0.14 + (this.r() - 0.5) * 240, a.x0 + 20, a.x1 - 20), t: 0, dur: 0.68, kind: 'panah', dir: e.face, w: 46 }); }
      if (e.t > 1.1 + n * 0.15) done(1.1);
    } else if (e.act === 'gempur') { // armada menembak dari laut: bola meriam mengejar tempat pemain berdiri
      e.vx = 0; e.face = dir; const n = p2 ? 7 : 4;
      if (e.count < n && e.t > 0.6 + e.count * 0.28) { e.count++; this.marks.push({ x: clamp(p.x + p.vx * 0.18 + (this.r() - 0.5) * 150, a.x0 + 20, a.x1 - 20), t: 0, dur: 0.76, kind: 'meriam', dir: e.face, w: 60 }); }
      if (e.t > 1.1 + n * 0.28) done(1.1);
    } else if (e.act === 'candi') { // batu candi jatuh dari gendongan jin, mengejar tempat pemain berdiri
      e.vx = 0; e.face = dir; const n = p2 ? 8 : 5;
      if (e.count < n && e.t > 0.6 + e.count * 0.24) { e.count++; this.marks.push({ x: clamp(p.x + p.vx * 0.18 + (this.r() - 0.5) * 120, a.x0 + 20, a.x1 - 20), t: 0, dur: 0.72, kind: 'candi', dir: e.face, w: 52 }); }
      if (e.t > 1.15 + n * 0.24) done(1.1);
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

  /** Kain Aji Saka melilit sang raja dan menyeretnya ke laut; laut ikut naik ke gelanggang. */
  private berlabuh(e: Enemy) {
    e.act = 'labuh'; e.count = 0; e.strike = null; e.seq = []; e.poise = 1e6; this.setE(e, 'cast'); e.anim = 'kneel'; this.shots = this.shots.filter((s) => !s.foe); this.marks = []; this.slow = 0.6;
    this.ev({ type: 'labuh', x: e.x, y: e.y - 110, dir: e.face });
  }
  private cengkarAct(e: Enemy, dt: number, dir: number, done: (cd?: number) => void) {
    const p = this.p, a = this.arena!;
    if (e.act === 'labuh') {
      e.vx = 0; e.x = damp(e.x, (a.x0 + a.x1) / 2 + 330, 1.4, dt); // laut terlihat di kanan dapurnya
      if (e.t > 0.8) this.play(e, 'air');
      if (!e.count && e.t > 1.9) { e.count = 1; this.banjir = 0.01; this.ev({ type: 'byur', x: e.x, y: e.y - 40, dir: 1 }); }
      if (e.t > 3.1) { e.def = BAJUL; e.poise = this.keseimbangan(e.def); e.patah = 0; e.kesal = 0; this.mulai(e, 'selam'); e.t = 0.4; e.samar = 1; this.ev({ type: 'boss', kind: e.kind }); }
    } else if (e.act === 'santap') { // merentangkan tangan, lalu menyergap. Kalau kena, nyawanya pulih; kalau luput, ia terhuyung
      const W = 0.6, D = 0.34;
      if (e.t < W) { e.vx = 0; if (e.t < W * 0.75) e.face = dir; if (!e.hitDone) { e.hitDone = true; this.marks.push({ x: e.x, t: 0, dur: W, kind: 'line', dir: e.face, w: 420 }); } const m = this.marks.find((q) => q.kind === 'line'); if (m) m.dir = e.face; return; }
      if (e.t < W + D) {
        if (e.anim !== 'sergap') { e.anim = 'sergap'; e.animT = 0; e.ty = 0; } e.vx = e.face * 1240; if (e.ty || !this.boxHits(e, [-30, -200, 126, -14])) return; const hp = p.hp;
        if (this.hurtPlayer(16, e.face, 520, e)) { e.ty = 1; e.vx = 0; e.t = W + D; if (p.hp < hp) { const pulih = Math.min(LAHAP.nyawa, e.max - e.hp); e.hp += pulih; this.ev({ type: 'lahap', x: e.x + e.face * 60, y: e.y - 190, hp: pulih }); } } else if (p.st === 'dash') e.ty = 2;
        return;
      }
      e.vx = approach(e.vx, 0, 6000 * dt); this.play(e, e.ty === 1 ? 'idle' : 'kneel'); if (e.t > W + D + (e.ty === 1 ? 0.3 : 0.75)) done(0.8);
    } else if (e.act === 'periuk') { // periuk dapurnya menggelinding, memantul sekali di tepi
      e.vx = 0; if (e.t < 0.5) e.face = dir;
      if (!e.count && e.t > 0.62) { e.count = 1; e.anim = 'hitA'; e.animT = 0; this.shoot('periuk', e.x + e.face * 96, this.floor(e.x), e.face * 560, 0, 5, true, 15); this.ev({ type: 'periuk', x: e.x + e.face * 90, y: e.y - 50, dir: e.face }); }
      if (e.t > 1.25) done();
    } else if (e.act === 'selam') { // menyelam, memburu dari bawah, lalu mencaplok ke atas; muncul terakhir kali ia kehabisan napas
      const R = 1.95, bidik = 0.85, gigit = 1.35, jari = 86;
      const u = e.t - 0.4 - e.count * R;
      e.vx = 0;
      if (u < gigit) {
        this.play(e, 'selam');
        if (u < 0) { e.samar = clamp(e.t / 0.4, 0, 1); if (!e.hitDone) { e.hitDone = true; this.ev({ type: 'byur', x: e.x, y: e.y, dir: e.face }); } return; }
        if (u < bidik) {
          e.samar = 1; e.ty = 0; e.face = dir;
          const tx = clamp(p.x + p.vx * 0.12, a.x0 + 70, a.x1 - 70);
          e.x += clamp(tx - e.x, -760 * dt, 760 * dt);
        } else if (!e.ty) {
          e.ty = 1;
          this.marks.push({ x: e.x, t: 0, dur: gigit - bidik, kind: 'moncong', dir: 1, w: jari });
          this.ev({ type: 'warn', x: e.x, y: e.y - 190, kind: e.kind });
        }
        return;
      }
      if (e.ty === 1) {
        e.ty = 2; e.samar = 0;
        this.ev({ type: 'byur', x: e.x, y: e.y, dir: e.face });
        this.ev({ type: 'gigit', x: e.x, y: e.y - 150, dir: e.face });
        if (Math.abs(p.x - e.x) < jari && p.y > e.y - 210) this.hurtPlayer(17, sign(p.x - e.x), 420, e, true);
      }
      const akhir = e.anim === 'kneel' || e.count + 1 >= (e.hp < e.max * 0.25 ? 3 : 2);
      if (akhir && u > 1.75) {
        this.play(e, 'kneel');
        if (u > 2.35) done(1.2);
        return;
      }
      this.play(e, 'caplok');
      if (!akhir && u > 1.65) e.samar = clamp((u - 1.65) / 0.3, 0, 1);
      if (!akhir && u >= R) e.count++;
    } else if (e.act === 'ekor') { // sabetan ekor rendah ke dua sisi
      e.vx = 0; this.play(e, 'ekor'); const n = e.hp < e.max * 0.25 ? 2 : 1, u = e.t - 0.5 - e.count * 0.5;
      if (u >= 0 && e.count < n) { e.count++; e.animT = 0.5; this.ev({ type: 'ekor', x: e.x, y: e.y, dir: e.face }); if (Math.abs(p.x - e.x) < 208 && p.y > e.y - 72) this.hurtPlayer(14, sign(p.x - e.x), 460, e); }
      if (e.t > 0.55 + n * 0.5) done(0.9);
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
  shoot(kind: Shot['kind'], x: number, y: number, vx: number, vy: number, life: number, foe: boolean, dmg: number, ajian?: AjianId) { this.shots.push({ id: this.uid++, kind, x, y, vx, vy, t: 0, life, foe, dmg, hit: new Set(), hp: 1, dist: 0, ajian }); }

  private stepShots(dt: number) {
    const p = this.p;
    for (const s of this.shots) {
      s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.dist += Math.abs(s.vx) * dt;
      if (s.kind === 'geni' || s.kind === 'wave' || s.kind === 'gaung' || s.kind === 'horse' || s.kind === 'rengkah' || s.kind === 'periuk' || s.kind === 'ombak' || s.kind === 'bayu' || s.kind === 'bala' || (s.kind === 'maung' && s.foe)) s.y = this.floor(s.x);
      if (s.kind === 'crow') { const l = Math.hypot(p.x - s.x, p.y - 100 - s.y) || 1, k = s.t > 0.35 ? 1 : 0; s.vx = damp(s.vx, (p.x - s.x) / l * 340, 2.6 * k, dt); s.vy = damp(s.vy, (p.y - 100 - s.y) / l * 340, 2.6 * k, dt); }
      if (s.kind === 'periuk' && this.arena && (s.vx < 0 ? s.x < this.arena.x0 + 60 : s.x > this.arena.x1 - 60)) { if (s.foe && s.hp > 0) { s.hp = 0; s.vx *= -1; s.hit.clear(); this.ev({ type: 'periuk', x: s.x, y: s.y - 50, dir: sign(s.vx) }); } else { s.life = 0; this.ev({ type: 'pecah', x: s.x, y: s.y - 50, dir: sign(s.vx) }); } }
      if (!s.foe && s.kind === 'periuk') {
        for (const e of this.foes) if (s.life > 0 && e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && !this.kebal(e) && this.touches(e, s.x - 50, s.y - 104, s.x + 50, s.y)) { s.hit.add(e.id); if (e.def.boss) { e.poise -= LAHAP.periuk; s.life = 0; this.ev({ type: 'pecah', x: s.x, y: s.y - 50, dir: sign(s.vx) }); } this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 420, lift: 420, heavy: true, stop: 0.12, launcher: false, blade: false }); }
      } else if (s.kind === 'bayu') { // pusaran angin: tiap musuh terangkat sekali, panah yang dilewatinya berbalik
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 74, s.y - 260, s.x + 74, s.y + 10)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 70, lift: 720, heavy: true, stop: 0.05, launcher: true, blade: false, ajian: 12 }); }
        for (const q of this.shots) if (q.foe && (q.kind === 'panah' || q.kind === 'ember' || q.kind === 'crow') && Math.abs(q.x - s.x) < 96 && q.y > s.y - 280) { if (q.kind === 'crow') q.life = 0; else this.balik(q, sign(s.vx)); }
      } else if (!s.foe && (s.kind === 'panah' || s.kind === 'ember')) {
        for (const e of this.foes) if (s.life > 0 && e.st !== 'dead' && e.st !== 'spawn' && this.touches(e, s.x - 22, s.y - 14, s.x + 22, s.y + 14)) { s.life = 0; this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 200, lift: 120, heavy: true, stop: 0.04, launcher: false, blade: false }); }
      } else if (!s.foe && s.kind === 'gaung') { // gaung bende: tiap lawan di lintasannya kena sekali
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 36, s.y - 92, s.x + 36, s.y)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 240, lift: 130, heavy: false, stop: 0.02, launcher: false, blade: false }); }
      } else if (!s.foe && (s.kind === 'maung' || s.kind === 'tusuk')) {
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !(s.ajian === 10 && e.def.beast) && !s.hit.has(e.id) && this.touches(e, s.x - 80, s.y - 150, s.x + 80, s.y + 30)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 380, lift: s.kind === 'maung' ? 420 : 120, heavy: true, stop: 0.07, launcher: false, blade: false, ajian: s.ajian }); }
      } else if (s.kind === 'rengkah' && s.foe) { // tonggaknya lebih rendah daripada milik pemain: lompati, atau gulingi saat ia merekah
        if (s.dist >= 108) { s.dist = 0; this.ev({ type: 'batu', x: s.x, y: s.y, dir: sign(s.vx), k: 0.5 }); if (!s.hit.has(0) && Math.abs(p.x - s.x) < 58 && p.y > s.y - 112 && (this.hurtPlayer(s.dmg, sign(s.vx), 260) || p.st === 'dash')) s.hit.add(0); }
      } else if (s.kind === 'rengkah') { // tiap tonggak batu muncul bergiliran, satu musuh kena sekali
        if (s.dist >= 95) { s.dist = 0; this.ev({ type: 'batu', x: s.x, y: s.y, dir: sign(s.vx) }); for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 66, s.y - 250, s.x + 66, s.y + 10)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 90, lift: 780, heavy: true, stop: 0.04, launcher: true, blade: false, ajian: 5 }); } }
      } else if (s.kind === 'bola') { // bola meriam menembus barisan
        s.y = this.floor(s.x) - 62;
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 40, s.y - 52, s.x + 40, s.y + 56)) { s.hit.add(e.id); if (e.def.boss) e.poise -= MERIAM.bos; this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 520, lift: 420, heavy: true, stop: 0.1, launcher: true, blade: false }); }
      } else if (s.kind === 'cakra') { // melambat, berbalik, lalu memburu tangan pelemparnya; `hp` 1 berarti masih pergi
        const rumah = sign(p.x - s.x);
        if (s.hp && s.t * CAKRA.rem >= CAKRA.laju) { s.hp = 0; s.hit.clear(); }
        s.vx = s.hp ? s.vx - sign(s.vx) * CAKRA.rem * dt : approach(s.vx, rumah * CAKRA.laju, CAKRA.rem * 1.6 * dt);
        if (!s.hp) { s.y = damp(s.y, p.y - 100, 9, dt); if (Math.abs(p.x - s.x) < 46) s.life = 0; }
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 40, s.y - 52, s.x + 40, s.y + 52)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 190, lift: 130, heavy: false, stop: 0.03, launcher: false, blade: false }); }
      } else if (s.kind === 'naga') {
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 62, s.y - 60, s.x + 62, s.y + 60)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 220, lift: 160, heavy: false, stop: 0.03, launcher: false, blade: false }); }
      } else if (s.foe && p.waja > 0 && (s.kind === 'panah' || s.kind === 'ember') && over(s.x - 30, s.y - 20, s.x + 30, s.y + 20, p.x - 26, p.y + this.puncak, p.x + 26, p.y)) {
        this.balik(s, -sign(s.vx));
      } else if (s.kind === 'bala') { // barisan menerjang terus; tiap barisan melukai tiap lawan sekali
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - BALASEWU.lebar, s.y - 190, s.x + BALASEWU.lebar, s.y + 10)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 300, lift: 300, heavy: true, stop: 0.04, launcher: false, blade: false, ajian: 13 }); }
      } else if (s.kind === 'mliwis') {
        const m = this.foes.filter((e) => e.st !== 'dead' && e.st !== 'spawn' && e.st !== 'rontek').sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0];
        if (m && s.t > 0.2) { const tx = m.x - s.x, ty = m.y - (m.def.fly ? 0 : m.def.h * 0.5) - s.y, l = Math.hypot(tx, ty) || 1; s.vx = damp(s.vx, tx / l * 860, 7, dt); s.vy = damp(s.vy, ty / l * 860, 7, dt); } else if (s.t > 0.2) s.vy = damp(s.vy, -60, 3, dt);
        s.y = Math.min(s.y, this.floor(s.x) - 16);
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && this.touches(e, s.x - 20, s.y - 16, s.x + 20, s.y + 16)) { s.life = 0; this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 120, lift: 90, heavy: false, stop: 0.015, launcher: false, blade: false, ajian: 7 }); break; }
      } else if (s.kind === 'purnama') {
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 40, s.y - 74, s.x + 40, s.y + 74)) { s.hit.add(e.id); p.hitSet.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 340, lift: 180, heavy: true, stop: 0.05, launcher: false, blade: false }); }
      } else if (s.kind === 'geni') {
        if (s.dist > 42) { s.dist = 0; this.fires.push({ x: s.x, t: 0, life: 2.3, foe: false, tick: 0.2, size: 0.9 + this.r() * 0.5 }); }
        for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'spawn' && !s.hit.has(e.id) && this.touches(e, s.x - 46, s.y - 150, s.x + 46, s.y)) { s.hit.add(e.id); this.strikeFoe(e, s.dmg, sign(s.vx), { kb: 200, lift: 280, heavy: true, stop: 0.05, launcher: false, blade: false, ajian: 1 }); }
      } else {
        const b: [number, number, number, number] = s.kind === 'horse' ? [70, -150, 70, 0] : s.kind === 'maung' ? [80, -120, 90, 0] : s.kind === 'wave' || s.kind === 'gaung' ? [30, -82, 30, 0] : s.kind === 'periuk' ? [44, -92, 44, 0] : s.kind === 'ombak' ? [34, -84, 34, 0] : s.kind === 'panah' ? [24, -12, 24, 12] : [16, -16, 16, 16];
        if (s.foe && !(p.gineng > 0 && HEWAN.has(s.kind)) && over(s.x - b[0], s.y + b[1], s.x + b[2], s.y + b[3], p.x - 16, p.y + this.puncak + 5, p.x + 16, p.y - 6) && !s.hit.has(0)) { if (this.hurtPlayer(s.dmg, sign(s.vx), s.kind === 'horse' ? 560 : s.kind === 'maung' ? 420 : s.kind === 'periuk' ? 380 : 240)) { s.hit.add(0); if (s.kind === 'ember' || s.kind === 'crow' || s.kind === 'panah') s.life = 0; } else if (p.st === 'dash') s.hit.add(0); }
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
      if (f.foe) { if (Math.abs(p.x - f.x) < 30 && p.y > this.floor(f.x) - 60) this.hurtPlayer(7, sign(p.x - f.x), 180, undefined, true); }
      else if (f.tick <= 0) { f.tick = 0.38; for (const e of this.foes) if (e.st !== 'dead' && e.st !== 'rontek' && e.st !== 'spawn' && !this.kebal(e) && e.burn <= 0 && Math.abs(e.x - f.x) < 40 && e.y > this.floor(f.x) - 90) { e.burn = 0.38; e.hp -= 3; e.flash = 0.05; this.ev({ type: 'hit', x: e.x, y: e.y - 60, dir: 1, dmg: 3, heavy: false, color: '#ff8a2a' }); if (e.hp <= 0) this.finish(e, sign(e.x - p.x), { launcher: false, lift: 200, kb: 100 }); } }
    }
    this.fires = this.fires.filter((f) => f.t < f.life);
  }

  private stepLate(dt: number) {
    for (const q of this.echoes) { q.t -= dt; if (q.t <= 0) { const e = this.foes.find((o) => o.id === q.id && o.st !== 'dead' && o.st !== 'rontek' && !this.kebal(o)); if (e) { const d = Math.max(1, Math.round(q.dmg)); e.hp -= d; e.flash = 0.06; this.ev({ type: 'echo', x: e.x, y: e.y - (e.def.fly ? 0 : e.def.h * 0.55), dir: this.p.face }); this.ev({ type: 'hit', x: e.x, y: e.y - 90, dir: this.p.face, dmg: d, heavy: false, color: '#b06bff' }); if (e.hp <= 0) this.finish(e, this.p.face, { launcher: false, lift: 200, kb: 160 }); } } }
    this.echoes = this.echoes.filter((q) => q.t > 0);
    for (const q of [...this.tunda]) if ((q.t -= dt) <= 0) q.f(); this.tunda = this.tunda.filter((q) => q.t > 0);
    for (const q of this.gema) if ((q.t -= dt) <= 0) {
      const e = this.foes.find((o) => o.id === q.id && o.st !== 'dead'); if (!e || e.sukma <= 0) continue; const s = q.strike, k = { x: e.gx, y: this.floor(e.gx), face: sign(this.p.x - e.gx) }, color = AURA[e.kind] ?? '#e8ecf5';
      if (s.arc) this.ev({ type: 'slash', x: k.x, y: k.y, face: k.face, arc: s.arc, color, core: '#ffffff', heavy: false, who: -1 }); else this.ev({ type: 'thrust', x: k.x, y: k.y - 128, face: k.face, len: s.box[2], color, core: '#ffffff' });
      if (this.boxHits(k, s.box)) this.hurtPlayer(Math.round(s.dmg * 0.6), k.face, s.kb * 0.6);
    }
    this.gema = this.gema.filter((q) => q.t > 0);
    for (const b of this.bolts) { b.t -= dt; if (b.t <= 0) { this.ev({ type: 'bolt', x: b.x, y: this.floor(b.x) }); for (const e of [...this.foes]) if (e.st !== 'dead' && e.st !== 'spawn' && Math.abs(e.x - b.x) < 95) this.strikeFoe(e, 19, sign(e.x - this.p.x), { kb: 80, lift: 420, heavy: true, stop: 0.03, launcher: true, blade: false, ajian: 4 }); } }
    this.bolts = this.bolts.filter((b) => b.t > 0);
    for (const m of this.marks) { m.t += dt; if (m.t >= m.dur && (m.kind === 'keris' || m.kind === 'cakar' || m.kind === 'tombak' || m.kind === 'petir' || m.kind === 'bara' || m.kind === 'panah' || m.kind === 'candi' || m.kind === 'meriam')) { if (m.kind === 'bara' || m.kind === 'meriam') this.fires.push({ x: m.x, t: 0, life: 1.5, foe: true, tick: 0, size: 0.9 }); this.ev({ type: m.kind === 'petir' ? 'bolt' : m.kind, x: m.x, y: this.floor(m.x) }); if (Math.abs(this.p.x - m.x) < (m.kind === 'cakar' ? 52 : m.kind === 'petir' ? 56 : m.kind === 'bara' ? 48 : m.kind === 'candi' ? 48 : m.kind === 'meriam' ? 58 : 40) && (m.kind !== 'cakar' || this.p.y > this.floor(m.x) - 150)) this.hurtPlayer(m.kind === 'petir' || m.kind === 'meriam' ? 13 : 11, sign(this.p.x - m.x), 160, undefined, true); } }
    for (const m of this.marks) if (m.kind === 'genta' && m.t >= m.dur) {
      const y = this.floor(m.x), d = this.p.x - m.x; this.ev({ type: 'genta', x: m.x, y, dir: m.dir, foe: true }); this.ev({ type: 'dentang', x: m.x, y, n: 0, foe: true });
      if (Math.abs(d) < 86) this.hurtPlayer(15, sign(d), 420, undefined, true);
      for (const s of [-1, 1]) this.shoot('gaung', m.x + s * 110, y, s * 520, 0, 1.2, true, 11);
    }
    this.marks = this.marks.filter((m) => m.t < m.dur);
  }
}
