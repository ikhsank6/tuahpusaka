import { ikatAir, ikatAkar, prasasti, telagaBatu } from './musi.ts';
import { TAU, clamp, damp, easeOut, lerp } from '../core/math.ts';
import { batuCandi, fajarPalsu, lesung } from './candi.ts';
import { meriam } from './pelabuhan.ts';
import { naga } from './naga.ts';
import { dentang, genta, gentaJatuh, kulitKebal } from './pasai.ts';
import { semut } from './semut.ts';
import { SABDA, SABDABOS, AJIAN, TELAGA, BAJUL, BANGKIT, GENTA, GUNCANG, HADIAH, KEBAL, LAMA, LESUNG, MERIAM, MOVES, NEGERI, PUSAKA, SAKTI, SHIELD_DURATION, TAHAN, type AjianId, type Bos, type EnemyKind, type Move } from '../game/data.ts';
import { SUKMA, type Enemy, type Ev, type World } from '../game/world.ts';
import { block, bolt, braja, charge, guard, praba, segara, shield } from './ajian.ts';
import { bangkit, bara, cambuk, gaung, tawa } from './lampir.ts';
import { buaya, sirip } from './buaya.ts';
import { belit, byur, gembung, genangan, gigit, kain, lahap, ombak, pecah, periuk, sabetEkor, tandaCaplok, uapPeriuk } from './laut.ts';
import { barisan, batu, bulan, bulu, dasa, gelang, gineng, halimun, indra, kabut, lebur, mliwis, purnama, pusaran, sukma, zirahWaja } from './ajianSakti.ts';
import { megah } from './megah.ts';
import { API_GENI, API_SUKMA, api, type Lidah } from './api.ts';
import { Actor, type Busana, type CharId, type HeroId, type Look, drawPortrait } from './characters.ts';
import { FIRE, Fx, banaspati, crow, flame, ghostKeris, glow, horse } from './fx.ts';
import { INK, setOverride } from './ink.ts';
import { bertangkai, drawPalapa, drawPanah, drawRoda, drawPlered, drawPusaka, drawTombak, type PusakaId } from './keris.ts';
import { Post } from './post.ts';
import { kendi } from './ramuan.ts';
import { MAUNG_BODAS, MAUNG_GINENG, kumbang, maung, maungGaib } from './satwa.ts';
import { tunggangan, turangga } from './turangga.ts';
import { ledakAksara, pusaranAksara, rambat, torehan } from './aksara.ts';
import { Keraton } from './keraton.ts';
import { GY, Scenery, VH, VW } from './scenery.ts';
import { seruan } from './seruan.ts';
import { Teriak } from './teriak.ts';

type C2 = CanvasRenderingContext2D;
interface Ghost { img: HTMLCanvasElement; x: number; y: number; t: number; life: number; a: number }

/** Warna tiap tokoh: aura, jejak, dan dinding gelanggangnya. */
const BOS: Record<Bos, { c: string; terang: string; rgb: string }> = {
  kertajaya: { c: '#e2364f', terang: '#ffb0b8', rgb: '226,54,79' },
  arok: { c: '#ff6a1f', terang: '#ff8a3a', rgb: '255,90,20' }, gajahmada: { c: '#2fd6b4', terang: '#9ff5e0', rgb: '47,214,180' }, siliwangi: { c: '#ffd873', terang: '#ffe9a8', rgb: '255,206,110' }, kiansantang: { c: '#9fd86a', terang: '#dcffb8', rgb: '159,216,106' }, arga: { c: '#8f9dff', terang: '#d4daff', rgb: '143,157,255' }, bledheg: { c: '#7fb8ff', terang: '#e8f4ff', rgb: '127,184,255' }, penangsang: { c: '#9a4dff', terang: '#c98aff', rgb: '140,60,255' }, sutawijaya: { c: '#4fc3ff', terang: '#a8e6ff', rgb: '70,180,255' }, lampir: { c: '#ff6f91', terang: '#ffb8c8', rgb: '255,100,140' }, cengkar: { c: '#f0915a', terang: '#ffd0a0', rgb: '240,140,80' }, ikemese: { c: '#aebfd8', terang: '#e0eaff', rgb: '170,190,230' },
  jayabaya: { c: '#f2d890', terang: '#fff6d0', rgb: '242,216,144' },
  bandung: { c: '#ff8f5e', terang: '#ffc09a', rgb: '255,143,94' }, kapitan: { c: '#ff7a4a', terang: '#ffb48e', rgb: '255,122,74' }, chola: { c: '#ff5a5a', terang: '#ffb0a0', rgb: '255,90,90' }, beraim: { c: '#ff8fd0', terang: '#ffc9e8', rgb: '255,143,208' },
};
const aura = (k: EnemyKind) => { const b = k in BOS ? (k as Bos) : 'arok'; return { ...BOS[b], keris: HADIAH[b] as PusakaId }; };

/** Bola besi yang melesat ke arah `a`, dengan garis lintas supaya terbaca di udara. */
function bolaBesi(c: C2, x: number, y: number, r: number, a: number) {
  c.save(); c.translate(x, y); glow(c, 0, 0, r * 3.4, 'rgba(255,180,100,.55)'); c.rotate(a);
  const g = c.createLinearGradient(-r * 11, 0, -r, 0); g.addColorStop(0, 'rgba(255,226,180,0)'); g.addColorStop(1, 'rgba(255,226,180,.85)'); c.fillStyle = g; c.beginPath(); c.moveTo(-r * 11, 0); c.lineTo(0, -r * 0.8); c.lineTo(0, r * 0.8); c.fill();
  c.fillStyle = '#2c2630'; c.strokeStyle = INK; c.lineWidth = Math.max(3, r * 0.24); c.beginPath(); c.arc(0, 0, r, 0, TAU); c.stroke(); c.fill(); c.fillStyle = '#d8cec4'; c.beginPath(); c.arc(r * 0.24, -r * 0.34, r * 0.24, 0, TAU); c.fill(); c.restore();
}

/** Tombak yang jatuh dari langit mengikuti tokohnya: milik Gajah Mada berlapis emas. */
const emas = (w: World) => (w.boss?.kind ?? w.stage.boss?.k) === 'gajahmada';
/** Latar yang bisa dipakai perender: hutan dan kota tiap babak, atau keraton di layar judul. */
type Latar = Pick<Scenery, 'sky' | 'layers' | 'fore' | 'props' | 'stage' | 'p' | 'ground' | 'platform' | 'stone'>;
const latar = (st: World['stage'], s: number): Latar => (st.keraton ? new Keraton(st, s) : new Scenery(st, s)), kunci = (st: World['stage']) => (st.keraton ? 'keraton' : st.id);
/** Peristiwa pelepasan tiap ajian; tokoh lain memakai nama peristiwa yang sama, jadi dicocokkan dengan rapalan pemain. */
const LEPAS: Partial<Record<Ev['type'], AjianId>> = { geni: 1, braja: 2, shield: 3, rengkah: 5, halimun: 6, mliwis: 7, lebur: 8, sukma: 9, gineng: 10, dasa: 11, bayu: 12, bala: 13, waja: 14, sumpah: 15, genta: 16, sewu: 17, petirsili: 18, pusaran: 19 };
/** Seberapa gelap dunia selama rapalan, supaya cahayanya menonjol. */
const gelapnya = (id: AjianId | 0) => (id === 4 ? 0.62 : id === 8 || id === 11 || id === 13 || id >= 17 ? 0.5 : 0.42);
/** Punggawa sedikit lebih besar daripada anak buahnya. */
const besar = (f: Enemy) => (f.pun ? 1.12 : 1);
export interface Options { shake: boolean; flash: boolean }

export class Renderer {
  private cv = document.createElement('canvas'); private buf = document.createElement('canvas'); private c: C2; private post: Post; private scale = 0; private cache = new Map<string, Latar>();
  /** Nama jurus sedang terpampang, jadi lapisan antarmuka perlu memberi tempat. */
  get namaJurus() { return this.seru.tampil; }
  fx = new Fx(); private busana: Busana | undefined; private seru = new Teriak(); scn!: Latar; private hero!: Actor; private actors = new Map<number, Actor>(); private tamu: { a: Actor; muncul: number; x: number } | null = null; /** orang lain yang ditemui di babak yang sama; mereka tetap di tempatnya */ private warga: { a: Actor; x: number; al: number }[] = []; /** Siti Lampir, berdiri di tempat Mak Lampir rebah */ private siti: { a: Actor; muncul: number; x: number } | null = null; private ghosts: Ghost[] = []; private heroId: HeroId = 'panji';
  cam = { x: 640, y: 0, z: 1 }; private t = 0; /** sampai kapan bunyi goyah prajurit biasa diredam, selagi genta berdentang */ private gema = 0; private cut = 0; private cutT = 0; private cutId: AjianId = 4; private power = 0; private ghostT = 0; private desat = 0; private dark = 0; /** sisa waktu dunia tetap redup sesudah ajian dilepas */ private redup = 0; /** seberapa jauh kain Aji Saka sudah terbentang */ private kainU = 0;
  /** waktu tiap lesung terakhir dipukul, untuk guncangannya */ private ketuk = new Map<number, number>();
  private drops = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), z: 0.4 + Math.random() * 0.6 })); private motes = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), k: Math.random() * TAU }));
  opt: Options = { shake: true, flash: true }; focus: { x: number; z: number } | null = null; /** bagian lebar dunia yang tampak; kurang dari 1 di ponsel tegak */ view = 1; /** dunia naik saat bercakap, supaya tokoh tidak tertutup lembar dialog */ angkat = 0; /** tombol untuk mengangkat Buto Rontek: tulisan, atau gambar tombol sentuh */ angkatTombol: string | HTMLCanvasElement = 'H';
  sentuh = false;

  constructor(out: HTMLCanvasElement) { this.c = this.cv.getContext('2d', { alpha: false })!; this.post = new Post(out); }

  resize(pxW: number) { const s = clamp(Math.round(pxW / VW * 4) / 4, 0.75, 1.5); if (s === this.scale) return false; this.scale = s; this.cv.width = VW * s; this.cv.height = VH * s; this.cache.clear(); return true; }
  /** Bangun ulang latar sesudah resolusi berubah. */
  rebuild(w: World) { this.scn = latar(w.stage, this.scale); this.cache.set(kunci(w.stage), this.scn); }
  begin(w: World, hero: HeroId, busana?: Busana) {
    const id = kunci(w.stage); let s = this.cache.get(id); if (!s) { s = latar(w.stage, this.scale); this.cache.clear(); this.cache.set(id, s); } this.scn = s;
    this.heroId = hero; this.busana = busana; this.hero = new Actor(hero, busana); this.actors.clear(); this.tamu = w.stage.temu ? { a: new Actor(w.stage.temu[0]!.who), muncul: 0, x: 0 } : null; this.warga = (w.stage.temu ?? []).slice(1).map((q) => ({ a: new Actor(q.who), x: q.x + 130, al: 1 })); this.siti = null; this.ghosts = []; this.ketuk.clear(); this.fx = new Fx(); this.seru.clear(); this.kainU = 0; this.cam = { x: w.p.x + 200, y: 0, z: 1 }; this.cut = 0;
  }

  // ───────────── peristiwa dunia menjadi efek
  event(e: Ev, w: World) {
    const fx = this.fx, p = w.p; this.bunyi(e, w);
    const aji = LEPAS[e.type]; if (aji && p.st === 'cast' && p.ajian === aji && !('foe' in e && e.foe)) { megah(fx, aji, p.x, w.floor(p.x), p.face, (x) => w.floor(x)); this.redup = 0.55; }
    switch (e.type) {
      case 'slash': { const src = e.who ? w.foes.find((f) => f.id === e.who) : p; fx.slash(e.x, e.y, e.face, e.arc, e.color, e.core, e.heavy, src ? () => src : undefined); break; }
      case 'thrust': fx.thrust(e.x, e.y, e.face, e.len, e.color, e.core); break;
      case 'hit':
        // Ajian sudah punya hentakan sendiri. Sisakan percikan kecil di tiap sasaran.
        fx.hit(e.x, e.y, e.dir, e.color, e.heavy && !e.ajian, !!e.onPlayer);
        fx.num(e.x, e.y, e.dmg, e.heavy, e.onPlayer ? '#ff6b74' : e.heavy ? '#ffe27a' : '#fff'); break;
      case 'echo': fx.slash(e.x - e.dir * 60, e.y + 112, e.dir, { r: 104, from: 40, to: 200, w: 30, cx: 0, cy: -112 }, '#7a2dff', '#e9d0ff', false); break;
      case 'curse': fx.curse(e.x, e.y); break;
      case 'geni': fx.geni(e.x, e.y, e.dir, w.stage.id === 'jipang' && e.x !== p.x + p.face * 70); break;
      case 'braja': braja(fx, e.x, e.y, e.dir, PUSAKA[p.keris].reach); break;
      case 'shield': shield(fx, p.x, p.y - 108); break;
      case 'block': block(fx, e.x, e.y, e.dir); break;
      case 'bolt': bolt(fx, e.x, e.y); break;
      case 'sewu': fx.ring(e.x, e.y, AJIAN[17].color, 230, 0.45, 1, 10); fx.ring(e.x, e.y + 105, AJIAN[17].color, 420, 0.5, 0.24, 14); fx.lines(e.x, e.y, '#f2ecff', 18, 190, 0.3); fx.shake(14); break;
      case 'petirsili': fx.ring(e.x, e.y, AJIAN[18].color, 220, 0.45, 1, 12); fx.lines(e.x, e.y, '#fff6c8', 20, 190, 0.3); fx.shake(12); break;
      case 'rambat': rambat(fx, e.x0, e.y0, e.x, e.y, e.dir); break;
      case 'pusaran': if (e.foe) pusaranAksara(fx, e.x, e.y, SABDABOS.lama, SABDABOS.jari, true, SABDABOS.ledak); else pusaranAksara(fx, e.x, e.y, SABDA.tarikan * SABDA.selang + 0.05, SABDA.jari, false); break;
      case 'sabda': ledakAksara(fx, e.x, e.y, e.foe); break; case 'torehan': torehan(fx, e.x, e.y); break;
      case 'maung': fx.maung(e.x, e.y); break;
      case 'tusuk': fx.lines(e.x + e.dir * 160, e.y, '#c9f0ff', 10, 210, 0.2); fx.shake(5); break;
      case 'dodge': fx.dodge(e.x, e.y); break;
      case 'ride': fx.ring(e.x, e.y - 95, '#83edff', 215, 0.5, 1, 12); fx.dust(e.x, e.y, 15, -e.dir, this.scn.p.dust); break;
      case 'guling': fx.dust(e.x, e.y, 9, -e.dir, this.scn.p.dust); break;
      case 'dash': fx.dust(e.x, e.y, 7, -e.dir, this.scn.p.dust); fx.ring(e.x, e.y - 100, '#cfeeff', 90, 0.22, 1, 5); break;
      case 'jump': fx.dust(e.x, e.y, 6, 0, this.scn.p.dust); break;
      case 'land': fx.dust(e.x, e.y, 9, 0, this.scn.p.dust); break;
      case 'plunge': case 'slam': fx.slam(e.x, e.y); break;
      case 'keris': fx.keris(e.x, e.y); break; case 'tombak': fx.tombak(e.x, e.y, emas(w)); break; case 'cakar': fx.cakar(e.x, e.y, Math.random() < 0.5 ? 1 : -1); break;
      case 'revive': fx.revive(e.x, e.y); break;
      case 'heal': fx.pulih(e.x, e.y); fx.num(e.x, e.y - 190, e.hp, false, '#b6f58a', '+'); break; case 'ramuan': fx.ring(e.x, e.y, '#c9ff9a', 90, 0.35, 1, 7); break;
      case 'swap': { const k = PUSAKA[p.keris]; fx.ring(e.x, e.y, k.color, 150, 0.35, 1, 9); fx.burst(14, () => ({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 600, vy: (Math.random() - 0.5) * 600, color: k.color, size: 8, life: 0.35 })); this.power = 1; break; }
      case 'rengkah': fx.shake(14); fx.ring(e.x, e.y, '#f0b878', 190, 0.4, 0.26, 14); fx.dust(e.x, e.y, 16, 0, '#c9a37c'); break; case 'batu': batu(fx, e.x, e.y, e.dir, e.k); break; case 'punggawa': if (e.tumbang) { fx.lines(e.x, e.y, '#ffe9a8', 26, 200, 0.6); fx.ring(e.x, e.y, '#ffcf5a', 380, 0.8, 1, 18); } else { fx.ring(e.x, e.y, '#ffcf5a', 260, 0.7, 0.26, 16); fx.shake(12); fx.dust(e.x, e.y, 18, 0, this.scn.p.dust); } break;
      case 'kepung': fx.ring(e.x, e.y - 100, e.on ? '#ff5a4a' : '#ffe9a8', e.on ? 520 : 760, 0.9, 1, 20); if (!e.on) fx.lines(e.x, e.y - 100, '#ffe9a8', 30, 220, 0.8); break;
      case 'halimun': halimun(fx, e.x, e.y); break;
      case 'sumbu': this.ketuk.set(e.x, this.t); fx.shake(3); fx.burst(8, () => ({ x: e.x - 40 * e.dir, y: e.y - 12, vx: (Math.random() - 0.5) * 260, vy: -80 - Math.random() * 280, g: 900, color: '#ffd873', size: 5, life: 0.4 })); break;
      case 'dentum': fx.shake(16); fx.ring(e.x, e.y, '#ffd0a0', 230, 0.4, 1, 16); fx.dust(e.x, e.y + 50, 20, -e.dir, '#b8a49a'); fx.burst(16, () => ({ x: e.x, y: e.y, vx: e.dir * (200 + Math.random() * 500), vy: (Math.random() - 0.5) * 420, color: Math.random() < 0.5 ? '#ffd873' : '#ff8a3a', size: 8, life: 0.3 })); break;
      case 'letus': fx.ring(e.x, e.y, '#ffe9b0', 60, 0.14, 1, 7); fx.dust(e.x, e.y + 8, 7, e.dir, '#c9c0b8'); break;
      case 'naga': fx.ring(e.x, e.y, '#ffd35a', 130, 0.3, 1, 8); fx.shake(5); break;
      case 'gentar': fx.ring(e.x, e.y, '#f08a5d', 180, 0.34, 1, 10); fx.shake(6); break;
      case 'bende': for (const [r, d] of [[120, 0.28], [200, 0.4]] as const) fx.ring(e.x, e.y, '#ffd873', r, d, 1, 8); fx.shake(7); break;
      case 'waja': fx.ring(e.x, e.y, '#b9d8ff', 180, 0.45, 1, 12); fx.shake(6); fx.burst(14, () => ({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 560, vy: (Math.random() - 0.5) * 560, color: '#e8f4ff', size: 6, life: 0.35 })); break; case 'mliwis': bulu(fx, e.x + e.dir * 30, e.y - 20, 16); fx.ring(e.x, e.y, '#dbe9ff', 170, 0.4, 1, 8); break;
      case 'lebur': lebur(fx, e.x, e.y); break; case 'sukma': sukma(fx, e.x, e.y, e.dir); break; case 'gineng': gineng(fx, e.x, e.y, e.dir); break; case 'dasa': indra(fx, e.x, e.y); break;
      case 'lepas': fx.ring(e.x, e.y, '#efe4c8', 44, 0.16, 1, 4); break;
      case 'bayu': fx.ring(e.x, e.y - 8, '#b4f4ea', 210, 0.45, 0.3, 14); fx.dust(e.x, e.y, 18, e.dir, this.scn.p.dust); fx.shake(9); break;
      case 'panah': fx.shake(3); fx.dust(e.x, e.y, 7, 0, this.scn.p.dust); fx.add(0.7, (c, u) => { c.translate(e.x, e.y - 24); c.rotate(Math.PI / 2 + Math.sin(u * 46) * 0.07 * (1 - u)); c.globalAlpha = 1 - clamp((u - 0.6) * 2.5, 0, 1); drawPanah(c); }); break;
      case 'byur': byur(fx, e.x, w.boss?.act === 'labuh' ? e.y - 62 : e.y, w.boss?.act === 'labuh' ? 0.62 : 1); break; case 'gigit': gigit(fx, e.x, e.y); break; case 'ekor': sabetEkor(fx, e.x, e.y); break; case 'pecah': pecah(fx, e.x, e.y); break;
      case 'periuk': fx.ring(e.x, e.y, '#ffb06a', 120, 0.28, 1, 10); fx.shake(6); if (e.dir === p.face && Math.abs(e.x - p.x) < 260) fx.lines(e.x, e.y, '#ffe9a8', 14, 120, 0.25); break; case 'ombak': byur(fx, e.x, e.y, 0.5); break; case 'lahap': lahap(fx, e.x, e.y, p.x, p.y - 100); fx.num(e.x, e.y - 40, e.hp, false, '#ffb08a', '+'); break;
      case 'labuh': fx.s.flash = 0.35; fx.s.flashColor = '#ffffff'; fx.shake(18); fx.ring(e.x, e.y - 110, '#ffffff', 460, 0.9, 1, 22); fx.lines(e.x, e.y - 110, '#ffffff', 30, 170, 0.6); break;
      case 'cakra': fx.ring(e.x, e.y, '#ff4d6a', 90, 0.22, 1, 8); fx.shake(4); break;
      case 'sumpah': { fx.s.flash = 0.16; fx.s.flashColor = '#d8fff4'; fx.shake(16); fx.add(1.35, (c, u, t) => { c.translate(e.x, e.y); prasasti(c, u, t); }, false, false); fx.add(0.95, (c, u, t) => { c.translate(e.x, e.y); telagaBatu(c, u, t, TELAGA.jari); }); fx.ring(e.x, e.y - 4, '#5ee0c8', TELAGA.jari, 0.45, 0.26, 14); fx.burst(30, () => ({ x: e.x + (Math.random() - 0.5) * TELAGA.jari * 1.6, y: e.y - 6, vx: (Math.random() - 0.5) * 260, vy: -Math.random() * 520 - 80, g: 1100, color: Math.random() < 0.5 ? '#b9fff0' : '#5ee0c8', size: 7, life: 0.6 })); break; }
      case 'genta': { const debu = () => { fx.slam(e.x, e.y); fx.ring(e.x, e.y - 4, '#ffcf5a', 260, 0.45, 0.26, 16); fx.dust(e.x, e.y, 24, 0, this.scn.p.dust); fx.shake(18); };
        if (e.foe) { debu(); fx.add(0.7, (c, u, t) => { c.translate(e.x, e.y); c.globalAlpha = clamp((1 - u) * 3, 0, 1); genta(c, Math.sin(t * 22) * 0.07 * (1 - u)); }); break; }
        const pukul = Array.from({ length: GENTA.dentang }, (_, i) => GENTA.jatuh + 0.04 + i * GENTA.jeda), lama = pukul.at(-1)! + 0.62; let tiba = false;
        fx.add(lama, (c, _u, t) => { if (!tiba && t >= GENTA.jatuh) { tiba = true; debu(); } c.translate(e.x, e.y); gentaJatuh(c, t, GENTA.jatuh, pukul, lama); }); break; }
      case 'dentang': dentang(fx, e.x, e.y, e.foe ? 230 : GENTA.gaung, '#f2c14e', '#fff6d0', e.n); break;
      case 'kebal': if (e.apa === 'nyala') { fx.ring(e.x, e.y, '#ff8fd0', 210, 0.5, 1, 14); fx.lines(e.x, e.y, '#ffc9e8', 22, 130, 0.5); fx.shake(6); }
        else if (e.apa === 'tahan') { fx.ring(e.x, e.y, '#ffc9e8', 54, 0.18, 1, 6); fx.burst(7, () => ({ x: e.x, y: e.y, vx: e.dir * (120 + Math.random() * 320), vy: (Math.random() - 0.6) * 420, g: 900, color: '#fff0fa', size: 5, life: 0.28 })); }
        else { fx.ring(e.x, e.y, '#ff8fd0', 300, 0.55, 1, 20); fx.lines(e.x, e.y, '#fff0fa', 26, 150, 0.5); fx.shake(16); fx.burst(26, () => ({ x: e.x + (Math.random() - 0.5) * 90, y: e.y + (Math.random() - 0.5) * 160, vx: (Math.random() - 0.5) * 860, vy: -Math.random() * 520, g: 1200, color: Math.random() < 0.5 ? '#ffc9e8' : '#ff8fd0', size: 10, life: 0.65 })); } break;
      case 'bala': fx.ring(e.x, e.y - 8, '#ffc27a', 260, 0.5, 0.3, 14); fx.dust(e.x, e.y, 22, -e.dir, this.scn.p.dust); fx.shake(10); break;
      case 'lesung': this.ketuk.set(e.x, this.t); fx.ring(e.x, e.y, '#ffe9a8', 96, 0.26, 1, 8); fx.shake(4); fx.burst(9, () => ({ x: e.x + (Math.random() - 0.5) * 80, y: e.y, vx: (Math.random() - 0.5) * 320, vy: -Math.random() * 360 - 80, g: 900, color: '#ecd9a8', size: 6, life: 0.5 })); break;
      case 'fajar': if (e.on) { fx.s.flash = 0.22; fx.s.flashColor = '#ffd894'; fx.shake(12); fx.lines(e.x, e.y - 90, '#ffe9a8', 30, 240, 0.8); fx.ring(e.x, e.y - 60, '#ffd894', 520, 0.9, 1, 20); } break;
      case 'guncang': fx.ring(e.x, e.y, '#ffab6b', GUNCANG.jari + 30, 0.35, 0.26, 14); fx.dust(e.x, e.y, 14, 0, '#c9a37c'); fx.shake(10); break;
      case 'candi': fx.slam(e.x, e.y); fx.dust(e.x, e.y, 12, 0, '#b8b0a8'); fx.shake(7); break;
      case 'cambuk': cambuk(fx, e.x, e.y, e.dir); break; case 'tawa': tawa(fx, e.x, e.y); break; case 'bangkit': bangkit(fx, e.x, e.y); break;
      case 'bara': fx.shake(8); fx.slam(e.x, e.y); fx.ring(e.x, e.y, '#ff7a3a', 130, 0.35, 0.3, 12); fx.burst(14, () => ({ x: e.x + (Math.random() - 0.5) * 60, y: e.y - 10, vx: (Math.random() - 0.5) * 420, vy: -Math.random() * 480 - 80, g: 700, kind: 'ember', color: '#ff8a3a', size: 7, life: 0.7 })); break;
      case 'purnama': fx.ring(e.x, e.y, PUSAKA[p.keris].color, 150, 0.32, 1, 11); fx.s.zoom = 0.03; fx.shake(7); break;
      case 'jurus': if (e.id === 'puting') { fx.dust(e.x, e.y, 14, 0, this.scn.p.dust); fx.ring(e.x, e.y, '#fff0cc', 190, 0.5, 0.26, 10); } break;
      case 'cutin': this.cut = 1.15; this.cutT = 0; this.cutId = e.ajian; break;
      case 'cast': this.power = 1; break;
      case 'kill': if (e.kind === 'lampir' && w.stage.boss?.k === 'lampir') { const q = w.p.x, d = e.x - q; this.siti = { a: new Actor('siti'), muncul: 0, x: clamp(q + (Math.sign(d) || 1) * Math.max(150, Math.abs(d)), w.stage.boss.x - 440, w.stage.boss.x + 440) }; } fx.kill(e.x, e.y, e.dir, e.kind in BOS); if (e.rontek) fx.ring(e.x, e.y, '#ffd35e', 260, 0.6, 1, 14); break;
      case 'fell': fx.dust(e.x, e.y, 14, 0, this.scn.p.dust); fx.shake(9); break;
      case 'rise': fx.ring(e.x, e.y, '#ff5a3a', 220, 0.5, 0.3, 14); fx.burst(22, () => ({ x: e.x + (Math.random() - 0.5) * 120, y: e.y, vy: -300 * Math.random() - 60, kind: 'ember', color: '#ff7a3a', size: 7, life: 0.8 })); break;
      case 'stun': if (e.kind in BOS) { fx.ring(e.x, e.y + 90, '#fff', 200, 0.4, 1, 14); fx.s.invert = 0.05; } else fx.ring(e.x, e.y + 90, '#fff', 84, 0.26, 1, 8); break;
      case 'phase': fx.lines(e.x, e.y, aura(e.kind).terang, 30, 160, 0.7); fx.ring(e.x, e.y, aura(e.kind).c, 460, 0.8, 1, 24); fx.shake(24); break;
      case 'siaga': fx.ring(e.x + e.dir * 40, e.y, aura(e.kind).terang, 150, 0.35, 1, 10); break;
      case 'blink': fx.ring(e.x, e.y, aura(e.kind).c, 130, 0.3, 1, 8); fx.shake(6); break;
      case 'summon': fx.ring(e.x, e.y, aura(e.kind).c, 170, 0.5, 1, 8); break;
      case 'warn': fx.add(0.42, (c, u) => { c.translate(e.x, e.y); const k = u < 0.2 ? u * 5 : 1; c.scale(k, k); c.globalAlpha = 1 - u ** 4; c.fillStyle = '#ff2f3f'; c.strokeStyle = INK; c.lineWidth = 6; c.font = '44px "Reggae One"'; c.textAlign = 'center'; c.strokeText('!', 0, 0); c.fillText('!', 0, 0); }); break;
      case 'spit': fx.ring(e.x, e.y, '#ffb45e', 60, 0.2, 1, 6); break;
      default: break;
    }
  }

  /** Teks jurus dan bunyi komik, seperti gim aksi Jepang tetapi dengan tiruan bunyi Indonesia. */
  private bunyi(e: Ev, w: World) {
    const s = this.seru, k = PUSAKA[w.p.keris];
    switch (e.type) {
      case 'cast': if (!AJIAN[e.ajian].pamungkas) s.name(`aji${e.ajian}`); break; case 'jurus': s.name(e.id, 2.6); break; case 'batu': s.word('batu', e.x + e.dir * 60, e.y - 250 * (e.k ?? 1), 'KRRAK!', '#f0a860', 60, 0.4); break; case 'lebur': s.word('lebur', e.x - e.dir * 250, e.y + 4, 'DHUAAR!', '#ff5f8f', 84, 0.2); break; case 'dodge': case 'revive': case 'labuh': s.name(e.type); break; case 'summon': if (e.act) s.name(e.act === 'laskar' && e.kind !== 'gajahmada' ? 'panggil' : e.act); break;
      case 'genta': this.gema = this.t + 1.4; break; case 'dentang': this.gema = this.t + 0.9; s.word('dentang', e.x + [-160, 40, -80][e.n % 3]!, e.y - 250, 'DENG!', '#ffcf5a', 78 - e.n * 6, 0.3); break; case 'kebal': if (e.apa === 'tahan') s.word('tahan', e.x + e.dir * 50, e.y - 70, 'TING!', '#ffc9e8', 46, 0.35); else if (e.apa === 'pecah') s.word('kebal', e.x, e.y - 130, 'PRANG!', '#ff9fd8', 76); break;
      case 'hit': if (e.onPlayer) s.word('kena', e.x, e.y - 60, 'DUGH!', '#ff4a55', 44); else if (e.heavy && e.dmg > 0 && !e.ajian) s.word('berat', e.x + e.dir * 40, e.y - 74, bertangkai(w.p.keris) ? 'JLEB!' : Math.random() < 0.5 ? 'CRAAS!' : 'SRAAK!', k.color, 58, 0.45); break;
      case 'gigit': s.word('gigit', e.x, e.y - 70, 'KRAAUK!', '#ff7a5a', 72, 0.3); break; case 'byur': if (w.boss?.act !== 'labuh') s.word('byur', e.x, e.y - 210, 'BYUUR!', '#8fe0ea', 62, 0.7); break; case 'ekor': s.word('ekor', e.x, e.y - 130, 'SPLAASH!', '#8fe0ea', 62, 0.3); break; case 'periuk': s.word('periuk', e.x, e.y - 84, 'GLONTANG!', '#ffb45e', 56, 0.35); break; case 'pecah': s.word('pecah', e.x, e.y - 80, 'PRAK!', '#ffb45e', 54, 0.3); break; case 'lahap': s.word('lahap', e.x, e.y - 92, 'NYAM!', '#ff9a7a', 66, 0.3); break;
      case 'sumbu': s.word('sumbu', e.x, e.y - 84, 'CESS!', '#ffd873', 46, 0.3); break; case 'dentum': s.word('dentum', e.x + e.dir * 90, e.y - 90, 'DHUAAR!', '#ffb45a', 86, 0.5); break; case 'letus': s.word('letus', e.x, e.y - 70, 'DOR!', '#ffe9b0', 46, 0.4); break;
      case 'lesung': s.word('lesung', e.x, e.y - 96, 'THOK!', '#e8c884', 50, 0.2); break; case 'fajar': if (e.on) s.word('fajar', e.x, e.y - 230, 'KUKURUYUK!', '#ffcf5a', 80, 1); break; case 'candi': s.word('candi', e.x, e.y - 90, 'GEDEBUK!', '#d8d0c8', 48, 0.6); break; case 'guncang': s.word('guncang', e.x, e.y - 150, 'GLEGAR!', '#ffab6b', 62, 0.5); break;
      case 'cambuk': s.word('cambuk', e.x + e.dir * 30, e.y - 86, 'CTAAR!', '#ffd21f', 66, 0.3); break; case 'tawa': s.word('tawa', e.x, e.y - 178, 'HI HI HI HI!', '#ff6f91', 74, 0.4); break; case 'bara': s.word('bara', e.x, e.y - 120, 'BLUK!', '#ff8a3a', 46, 0.35); break;
      case 'geni': if (w.p.st === 'cast' && w.p.ajian === 1) s.word('geni', e.x + e.dir * 350, e.y - 176, 'WUSSH!', '#ff8a1f', 74, 0.4); break; case 'bayu': s.word('bayu', e.x + e.dir * 360, e.y - 60, 'WUUUS!', '#6fe8d6', 70, 0.4); break; case 'bala': s.word('bala', e.x + e.dir * 340, e.y - 190, 'HUUURA!', '#ffb045', 76, 0.4); break; case 'waja': if (w.p.ajian === 14 && w.p.st === 'cast') s.word('waja', e.x + e.dir * 250, e.y - 20, 'TRANGG!', '#9cc8ff', 72, 0.4); break; case 'sumpah': s.word('sumpah', e.x + e.dir * 360, e.y - 190, 'BYUUR!', '#5ee0c8', 78, 0.4); break; case 'gineng': s.word('gineng', e.x + e.dir * 330, e.y - 190, 'AUUUM!', '#b8e84a', 80, 0.4); break;
      case 'curse': s.word('kutuk', e.x, e.y - 96, 'DHUAR!', '#ff6a1f', 84, 0.2); break; case 'braja': s.word('braja', e.x + e.dir * 330, e.y - 84, 'DUAGH!', '#ffc02e', 66, 0.2); break; case 'rambat': if (!e.n) s.word('maung', e.x, e.y - 230, 'AUUUM!', '#ffd23f', 76, 0.3); break; case 'sabda': s.word('sabda', e.x, e.y - 290, 'DHUMM!', e.foe ? '#ff7a45' : '#8f9dff', 72, 0.3); break; case 'bolt': s.word('petir', e.x, e.y - 296, 'JEDAR!', '#7fc4ff', 68, 0.65); break;
      case 'block': s.word('tangkis', e.x - e.dir * 72, e.y - 78, 'TANG!', '#ffd873', 50, 0.25); break; case 'maung': s.word('maung', e.x + e.dir * 130, e.y - 214, 'AUUUM!', '#8fe0ff', 74); break; case 'tusuk': s.word('tusuk', e.x + e.dir * 170, e.y - 66, 'SYUUT!', k.color, 50); break;
      case 'plunge': case 'slam': s.word('hunjam', e.x, e.y - 120, 'BRUAK!', '#ffe2b0', 60, 0.25); break; case 'stun': if (e.kind in BOS || this.t > this.gema) s.word('goyah', e.x, e.y - 130, 'PRANG!', '#fff1b0', 70); break; case 'kill': if (e.rontek) s.word('putus', e.x, e.y - 90, 'PUTUS!', '#ffd35e', 78); break; default: break;
    }
  }

  /** Gambar tokoh ke kanvas sementara lalu tempel sekali, supaya transparansinya rata dan bagian tubuh tidak saling tembus. */
  private rata(x: number, y: number, al: number, fn: (c: C2) => void) {
    if (al <= 0.01) return; const W = 760, H = 500, S = this.scale, b = this.buf, g = b.getContext('2d')!; if (b.width !== W * S || b.height !== H * S) { b.width = W * S; b.height = H * S; } g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, b.width, b.height); g.setTransform(S, 0, 0, S, (W / 2 - x) * S, (H - 60 - y) * S); fn(g);
    this.c.save(); this.c.globalAlpha = al; this.c.drawImage(b, x - W / 2, y - H + 60, W, H); this.c.restore();
  }

  private capture(a: Actor, x: number, y: number, face: number, look: Look, tint: string, life: number, al: number) {
    const W = 560, H = 380, s = 0.5, img = document.createElement('canvas'); img.width = W * s; img.height = H * s; const c = img.getContext('2d')!; c.scale(s, s); c.translate(W / 2 - x, H - 40 - y); a.draw(c, x, y, face, look, tint); this.ghosts.push({ img, x: x - W / 2, y: y - H + 40, t: 0, life, a: al }); if (this.ghosts.length > 14) this.ghosts.shift();
  }

  frame(w: World, dt: number, live: boolean, alpha = 1) {
    this.t += dt; const { c, fx, scn } = this, p = w.p, sm = w.hitstop > 0 || w.cutin > 0 ? 0 : w.slow > 0 ? dt * 0.35 : dt;
    this.seru.update(w.cutin > 0 ? 0 : dt); fx.update(w.cutin > 0 ? 0 : w.hitstop > 0 ? dt * 0.25 : w.slow > 0 ? dt * 0.5 : dt); this.power = Math.max(0, this.power - dt * 1.6); this.desat = damp(this.desat, w.slow > 0 && !w.bossDone ? 0.75 : p.dasa > 0 ? 0.26 : 0, 10, dt); this.dark = damp(this.dark, p.st === 'cast' || this.redup > 0 ? gelapnya(p.ajian) : p.dasa > 0 ? 0.3 : 0, p.st === 'cast' ? 15 : 7, dt); this.redup -= dt;
    // kamera
    const a = w.arena, B = w.boss; let tx = p.x + p.face * 90 + p.vx * 0.16, tz = a ? 1 : 1.03, ty = Math.min(0, p.y + 150) * 0.42;
    if (a) { const near = w.foes.filter((f) => f.st !== 'dead'); if (near.length) { const q = near.reduce((s, f) => s + f.x, 0) / near.length; tx = lerp(p.x, q, 0.32); } }
    const temu = this.angkat && !B ? w.stage.temu?.find((q) => Math.abs(q.x - p.x) < 200) : undefined; if (temu) tx = temu.x + 170; // yang diajak bicara di tengah, tidak tertutup wajah besarnya
    if (this.angkat && w.bossDone && this.siti && this.tamu) tx = Math.max(p.x, this.siti.x, this.tamu.x) - 150; // ketiganya di kiri wajah besar
    if (B) tz = 0.98; if (w.slow > 0.4) tz += 0.06; if (this.focus) { tx = this.focus.x; tz = this.focus.z; ty = -20; } ty += this.angkat;
    const bingkaiSentuh = this.sentuh && live && B && !this.focus;
    if (bingkaiSentuh) {
      // Tuas menempati dekat kiri. Kelopak dan aksi perlu ruang lebih lebar di kanan.
      const badan = Math.max(125, B.def.w);
      const kiri = Math.min(p.x - 85, B.x - badan), kanan = Math.max(p.x + 85, B.x + badan);
      const lebar = VW * this.view, ruangKiri = 0.34, ruangKanan = 0.19;
      tz = clamp(lebar * (ruangKiri + ruangKanan) / (kanan - kiri), 0.84, tz);
      const terlihat = lebar / tz, dari = kanan - terlihat * ruangKanan, sampai = kiri + terlihat * ruangKiri;
      tx = dari <= sampai ? clamp(tx, dari, sampai) : (dari + sampai) / 2;
    }
    const full = VW / 2 / this.cam.z, half = full * this.view;
    if (a && !this.focus && !bingkaiSentuh) tx = a.x1 - a.x0 > half * 2 ? clamp(tx, a.x0 + half - 40, a.x1 - half + 40) : (a.x0 + a.x1) / 2;
    const luar = bingkaiSentuh ? half * 0.28 : 0;
    tx = clamp(tx, half - luar, Math.max(half, w.stage.length - half) + luar);
    this.cam.x = damp(this.cam.x, tx, live ? 5.5 : 3, dt); this.cam.y = damp(this.cam.y, ty, 5, dt); this.cam.z = damp(this.cam.z, tz, 4, dt);
    const sh = this.opt.shake ? fx.s.amp : 0, ox = (Math.sin(this.t * 91) + Math.sin(this.t * 57)) * sh * 0.5 + (this.opt.shake ? fx.s.punchX : 0), oy = (Math.sin(this.t * 83 + 1) + Math.sin(this.t * 61)) * sh * 0.5, z = this.cam.z, S = this.scale;
    // langit & paralaks
    c.setTransform(S, 0, 0, S, 0, 0); c.imageSmoothingEnabled = true; c.drawImage(scn.sky, 0, 0, VW, VH);
    const terbit = w.fajar > 0 ? clamp(Math.min((LESUNG.fajar - w.fajar) * 3, w.fajar * 1.6), 0, 1) : 0;
    if (terbit) fajarPalsu(c, VW, VH, terbit, this.t);
    for (const l of scn.layers) this.layer(l.img, l.par, l.w, ox, oy, z);
    c.setTransform(S * z, 0, 0, S * z, S * (VW / 2 - this.cam.x * z + ox), S * (GY - this.cam.y * z + oy)); const x0 = this.cam.x - full - 340, x1 = this.cam.x + full + 340;
    for (const q of scn.props) if (q.x > x0 && q.x < x1) { c.save(); c.translate(q.x, w.floor(q.x) + 4); q.draw(c, this.t); if (q.light) glow(c, 0, q.light.y, q.light.r * (1 + Math.sin(this.t * 7 + q.x) * 0.04), q.light.c); c.restore(); }
    for (const s of w.stage.stones) if (s.x > x0 && s.x < x1) { c.save(); c.translate(s.x, w.floor(s.x)); scn.stone(c, this.t, w.read.has(s.lore)); if (!w.read.has(s.lore)) glow(c, 0, -70, 120, 'rgba(255,190,70,.2)'); c.restore(); }
    for (const q of w.stage.platforms) if (q.x > x0 && q.x < x1) { c.save(); c.translate(q.x, q.y); scn.platform(c, q.w); c.restore(); }
    for (let i = Math.floor((this.cam.x - full - 40) / 640); i <= Math.floor((this.cam.x + full + 40) / 640); i++) { c.drawImage(scn.ground(i), i * 640 - 20, -90, 680, 340); }
    c.fillStyle = scn.p.earth[2]; c.fillRect(x0, 248, x1 - x0, 160); // saat dunia digeser naik, tanahnya tetap sampai ke tepi bawah
    if (this.dark > 0.01) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = this.dark; c.fillStyle = '#080618'; c.fillRect(0, 0, this.cv.width, this.cv.height); c.restore(); }
    // batas gelanggang
    if (a) for (const x of [a.x0, a.x1]) { const k = clamp(1 - (Math.abs(p.x - x) - 60) / 620, 0.12, 1), rgb = B ? aura(B.kind).rgb : '255,120,50', g = c.createLinearGradient(x - 60, 0, x + 60, 0), top = w.floor(x) - 640; g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(0.5, `rgba(${rgb},${0.42 * k})`); g.addColorStop(1, `rgba(${rgb},0)`); c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - 60, top, 120, 646); c.globalAlpha = k; c.fillStyle = `rgba(${rgb},.75)`; for (let q = 0; q < 9; q++) { const y = w.floor(x) - ((this.t * 46 + q * 71) % 640), z = 5 + Math.sin(q * 2.3) * 2; c.beginPath(); c.moveTo(x, y - z * 2); c.quadraticCurveTo(x + z, y, x, y + z * 2); c.quadraticCurveTo(x - z, y, x, y - z * 2); c.fill(); } c.restore(); }
    if (w.stage.boss?.k === 'cengkar' && a) this.pantai(c, w, a.x0, a.x1);
    if (w.banjir > 0) genangan(c, x0, x1, w.floor(p.x), this.t, w.banjir, false);
    for (const l of w.lesung) if (l.x > x0 && l.x < x1) { const g = clamp(0.25 - (this.t - (this.ketuk.get(l.x) ?? -9)), 0, 0.25); c.save(); c.translate(l.x, w.floor(l.x) + 3); lesung(c, this.t, l.n, LESUNG.pukul, l.cd > 0, g, w.fajar > 0); c.restore(); }
    for (const m of w.meriam) if (m.x > x0 && m.x < x1) { const g = m.sumbu > 0 ? 0 : clamp(0.25 - (this.t - (this.ketuk.get(m.x) ?? -9)), 0, 0.25); c.save(); c.translate(m.x, w.floor(m.x) + 3); meriam(c, this.t, m.n, MERIAM.pukul, m.sumbu > 0, m.cd > 0, g, m.sumbu > 0 || m.cd > 0 ? m.arah : w.p.face); c.restore(); }
    fx.draw(c, false); this.marks(c, w); this.fires(c, w, false);
    for (const r of w.ramuan) { c.save(); c.translate(r.x, r.y + 3); if (r.vy) c.rotate(Math.sin(r.t * 13) * 0.2); kendi(c, this.t, r.t); c.restore(); }
    // bayangan kaki
    const shade = (x: number, y: number, r: number) => { const g = w.floor(x); c.fillStyle = `rgba(6,4,16,${0.42 * clamp(1 + (y - g) / 340, 0.15, 1)})`; c.beginPath(); c.ellipse(x, g + 3, r * clamp(1 + (y - g) / 500, 0.4, 1), 9, 0, 0, TAU); c.fill(); };
    for (const f of w.foes) if (f.samar < 0.5 && !(f.act === 'labuh' && f.st === 'cast')) shade(f.x, f.act === 'tahta' && f.st === 'leap' ? w.floor(f.x) : f.y, f.def.fly ? 34 : f.def.w * 0.9); shade(p.x, p.y, p.st === 'ride' ? 113 : 46);
    for (const g of this.ghosts) { g.t += sm || dt * 0.3; c.globalAlpha = g.a * (1 - g.t / g.life); if (g.t < g.life) c.drawImage(g.img, g.x, g.y, 560, 380); } c.globalAlpha = 1; this.ghosts = this.ghosts.filter((g) => g.t < g.life);
    const wind = scn.stage.id === 'tumapel' ? -260 : scn.stage.id === 'sancang' ? -210 : scn.stage.id === 'majapahit' ? -230 : scn.stage.id === 'merapi' ? -200 : scn.stage.id === 'medang' ? -330 : scn.stage.id === 'singhasari' ? -300 : scn.stage.id === 'mataram' ? -190 : scn.stage.id === 'demak' ? -310 : scn.stage.id === 'sriwijaya' ? -240 : scn.stage.id === 'pasai' ? -280 : -170; this.ghostT -= sm;
    this.sosok(c, w, sm, wind);
    // musuh
    for (const f of w.foes) {
      if (f.pun && f.st !== 'dead') this.tanda(c, f);
      if (f.def.fly) { c.save(); c.translate(f.x, f.y); if (f.st === 'spawn') c.globalAlpha = f.t * 2; if (f.st === 'dead') c.globalAlpha = clamp(1 - f.t * 1.6, 0, 1); glow(c, 0, 0, 120, 'rgba(255,120,30,.55)'); banaspati(c, this.t + f.id, f.st, f.face, f.flash > 0); c.restore(); continue; }
      if (f.kind === 'turangga') {
        const al = f.st === 'spawn' ? clamp(f.t * 2.4, 0, 1) : f.st === 'dead' ? clamp(1 - f.t * 1.4, 0, 1) : 1;
        const badan = (tint: string | null) => (g: C2) => {
          g.save(); g.translate(f.x, f.y); g.scale(f.face * besar(f), besar(f)); setOverride(tint);
          turangga(g, f, this.t + f.id);
          setOverride(null); g.restore();
        };
        if (al < 1) this.rata(f.x, f.y, al, badan(null)); else badan(null)(c);
        if (f.flash > 0.03) this.rata(f.x, f.y, 0.72 * al, badan('#fff3dc'));
        if (f.st === 'act' && Math.abs(f.vx) > 240 && Math.random() < sm * 35) fx.dust(f.x - f.face * 64, f.y, 3, -f.face, scn.p.dust);
        this.darah(c, f); continue;
      }
      if (f.kind === 'buaya' || f.def === BAJUL) {
        const raja = f.def === BAJUL, al = f.st === 'spawn' ? clamp(f.t * 2.4, 0, 1) : f.st === 'dead' ? clamp(1.05 - f.t * (raja ? 0.7 : 1.4), 0, 1) : 1, putar = f.st === 'air' || (f.st === 'dead' && !raja), rebah = f.st === 'down' || (f.st === 'getup' && f.t < 0.2);
        if (raja && f.samar >= 0.98) { c.save(); c.translate(f.x, f.y - 20 * w.banjir); sirip(c, this.t, f.face, true); c.restore(); continue; }
        if (raja && f.samar < 0.4) glow(c, f.x, f.y - 70, 230, `rgba(${aura(f.kind).rgb},.36)`);
        const jig = f.st === 'wind' && raja ? Math.sin(this.t * 70) * 1.6 : f.flash > 0 && w.hitstop > 0 ? Math.sin(this.t * 120) * 5 : 0, anim = f.st === 'stun' || rebah ? 'kneel' : f.st === 'hurt' ? 'hurt' : f.st === 'wind' && f.strike ? f.strike.windClip : f.st === 'act' && f.strike ? f.strike.clip : f.anim;
        const badan = (tint: string | null) => (g: C2) => { g.save(); g.translate(f.x + jig, f.y); g.scale(f.face * besar(f), besar(f)); if (putar) { g.translate(0, -30); g.rotate(-f.t * 4.2); g.translate(0, 30); } setOverride(tint); buaya(g, { anim: putar ? 'hurt' : anim, a: f.st === 'wind' || f.st === 'act' ? f.t : f.animT, t: this.t + f.id * 1.7, laju: f.st === 'act' || f.st === 'cast' ? 0 : Math.abs(f.vx), raja, samar: f.st === 'cast' ? f.samar : 0 }); setOverride(null); g.restore(); };
        if (al < 1) this.rata(f.x, f.y, al, badan(null)); else badan(null)(c); if (f.flash > 0.03) this.rata(f.x, f.y, 0.72 * al, badan('#fff3dc'));
        if (raja && f.st === 'act' && Math.abs(f.vx) > 300 && Math.random() < sm * 40) fx.burst(2, () => ({ x: f.x - f.face * 60, y: f.y - 8, vx: -f.face * 200 * Math.random(), vy: -260 * Math.random(), g: 1300, kind: 'dust', color: '#cdf3f3', size: 6, life: 0.4 }));
        if (f.st === 'stun') this.pening(c, f.x + f.face * 96, f.y - 150); this.darah(c, f); continue;
      }
      if (f.def.beast) {
        const al = f.st === 'spawn' ? clamp(f.t * 2.4, 0, 1) : f.st === 'dead' ? clamp(1.05 - f.t * 1.4, 0, 1) : 1, rebah = f.st === 'down' || f.st === 'getup', badan = (tint: string | null) => (g: C2) => { g.save(); g.translate(f.x, f.y); g.scale(f.face * besar(f), besar(f)); if (rebah) { g.translate(0, -20); g.scale(1, 0.62); g.translate(0, 26); } else if (f.st === 'air' || f.st === 'dead') { g.translate(0, -50); g.rotate(-f.t * 3.4); g.translate(0, 50); } else if (f.st === 'hurt') g.rotate(-0.12); setOverride(tint); (f.kind === 'semut' ? semut : maung)(g, this.t + f.id, f.st, Math.abs(f.vx)); setOverride(null); g.restore(); };
        if (al < 1) this.rata(f.x, f.y, al, badan(null)); else badan(null)(c); if (f.flash > 0.03) this.rata(f.x, f.y, 0.72 * al, badan('#fff3dc')); this.darah(c, f); continue;
      }
      let ac = this.actors.get(f.id); if (!ac) { ac = new Actor(f.kind as CharId); this.actors.set(f.id, ac); }
      const look: Look = { keris: aura(f.kind).keris, mood: f.st === 'hurt' || f.st === 'air' || f.st === 'stun' ? 'hurt' : f.st === 'act' || f.st === 'wind' ? 'shout' : 'angry', power: f.phase === 2 ? 0.7 : f.st === 'wind' ? 0.5 : 0, seam: f.st === 'rontek' ? 1 : 0, busur: f.kind === 'ikemese' && f.act === 'bidik' && f.st === 'cast' };
      if (f.kind === 'cengkar' && f.act === 'labuh' && f.st === 'cast') { ac.update(f.anim, f.animT, f.x, f.y, f.face, sm, wind); this.seret(c, ac, f, look); continue; }
      // duduk di ujung tombak: tombaknya berdiri dari tanah sampai ke bawah silanya, dan ia menampakkan empat tangan
      const tahta = f.act === 'tahta' && f.st === 'leap' && f.hitDone && f.anim === 'sila'; look.catur = tahta; if (tahta) { look.mood = 'shout'; const tanah = w.floor(f.x), dudukan = f.y - ac.tinggiPinggul + 84; c.save(); c.translate(f.x, tanah - 64); c.rotate(-Math.PI / 2); drawTombak(c, Math.max(40, tanah - 72 - dudukan)); c.restore(); glow(c, f.x, dudukan, 70, 'rgba(255,214,120,.55)'); }
      ac.update(f.anim, f.animT, f.x, f.y, f.face, sm, wind - f.vx * 0.6);
      if (f.def.boss && (f.phase === 2 || f.st === 'dash' || f.st === 'leap') && !tahta && this.ghostT <= 0 && Math.abs(f.vx) + (f.st === 'leap' ? 300 : 0) > 260) this.capture(ac, f.x, f.y, f.face, look, aura(f.kind).c, 0.26, 0.55);
      if (f.kind === 'jin' && w.fajar <= 0 && f.st !== 'dead') glow(c, f.x, f.y - 100, 104, 'rgba(127,216,200,.3)'); // berpendar selagi gelap: bilah hanya separuh menembus
      if (f.def.boss) glow(c, f.x, f.y - 110, f.phase === 2 ? 210 : 140, `rgba(${aura(f.kind).rgb},${0.35 * (1 - f.samar)})`);
      if (f.sukma > 0) { const k = Math.min(1, f.sukma * 1.5) * 0.5, dx = f.gx - f.x, gy = w.floor(f.gx), hadap = Math.sign(p.x - f.gx) || 1; glow(c, f.gx, gy - 105, 130, `rgba(${aura(f.kind).rgb},.4)`); this.rata(f.gx, gy, k, (g) => ac!.draw(g, f.x + dx, gy, hadap, look, aura(f.kind).terang)); }
      const al = f.st === 'spawn' ? clamp(f.t * 2.4, 0, 1) : f.st === 'dead' ? clamp(1.05 - f.t * (f.def.boss ? 1 : 1.3), 0, 1) * (f.kind === 'lampir' && this.siti ? 1 - this.siti.muncul : 1) : 1 - f.samar * 0.97, jig = f.st === 'wind' && f.strike ? Math.sin(this.t * 70) * 1.6 : f.flash > 0 && w.hitstop > 0 ? Math.sin(this.t * 120) * 5 : 0, X = f.x + jig, body = (tint: string | null) => (g: C2) => { if (!f.pun) { ac!.draw(g, X, f.y, f.face, look, tint); return; } g.save(); g.translate(X, f.y); g.scale(1.12, 1.12); g.translate(-X, -f.y); ac!.draw(g, X, f.y, f.face, look, tint); g.restore(); };
      if (f.kulit > 0 && f.st !== 'dead') kulitKebal(c, X, f.y - 112, this.t, f.kulit / KEBAL.lama, false);
      if (al < 1) this.rata(X, f.y, al, body(f.st === 'spawn' && f.t < 0.2 ? '#1c0f22' : null)); else body(null)(c); if (f.flash > 0.03) this.rata(X, f.y, 0.72 * al, body('#fff3dc')); else if (w.stage.bangkit && !f.def.boss && f.st !== 'dead' && (f.rises || f.pun)) this.rata(X, f.y, 0.34 * al, body('#c9a9c4')); // sudah pernah mati: kulitnya sepucat abu
      if (f.kulit > 0 && f.st !== 'dead') { this.rata(X, f.y, 0.2 + Math.sin(this.t * 7) * 0.06, body('#ff9fd8')); kulitKebal(c, X, f.y - 112, this.t, f.kulit / KEBAL.lama, true); }
      if (f.act === 'tangkis' && f.st === 'cast') this.perisai(c, f.x + f.face * 62, f.y - 112, f.face, 132, aura(f.kind).terang, clamp(f.t * 9, 0, 1));
      if (f.dasa > 0) { c.save(); c.translate(f.x, f.y - f.def.h - 78); c.globalAlpha = Math.min(1, f.dasa * 2) * 0.92; dasa(c, 0.42, 0.82 + Math.sin(this.t * 5) * 0.18, this.t * 0.9, '#f3dcff'); c.restore(); }
      if (f.st === 'rontek') { const sisa = clamp(1 - f.t / (f.kind === 'rontek' ? BANGKIT.rontek : BANGKIT.lama), 0, 1); if (f.kind === 'rontek' || w.foes.every((o) => o.st !== 'rontek' || Math.abs(o.x - p.x) >= Math.abs(f.x - p.x))) this.prompt(c, f.x, f.y - 120, sisa); else { c.save(); c.translate(f.x, f.y + 3); c.scale(1, 0.26); c.lineWidth = 11; c.strokeStyle = 'rgba(28,15,34,.6)'; c.beginPath(); c.arc(0, 0, 62, 0, TAU); c.stroke(); c.strokeStyle = '#ff6f91'; c.beginPath(); c.arc(0, 0, 62, -Math.PI / 2, -Math.PI / 2 + TAU * sisa); c.stroke(); c.restore(); } } if (f.st === 'stun') for (let i = 0; i < 4; i++) { const q = this.t * 5 + i * TAU / 4; c.fillStyle = '#ffe27a'; c.save(); c.translate(f.x + f.face * 14 + Math.cos(q) * 36, f.y - 214 + Math.sin(q) * 9); c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(Math.cos(k * TAU / 8) * (k % 2 ? 3 : 8), Math.sin(k * TAU / 8) * (k % 2 ? 3 : 8)); c.fill(); c.restore(); }
      if (f.ikat > 0 && f.st !== 'dead') (f.akar ? ikatAkar : ikatAir)(c, f.x, f.y, f.def.h, f.def.w * (f.def.boss ? 1.15 : 1.4), this.t + f.id, Math.min(1, f.ikat * 2.5));
      this.darah(c, f);
    }
    for (const id of this.actors.keys()) if (!w.foes.some((f) => f.id === id)) this.actors.delete(id);
    // pemain
    const fast = p.st === 'dash' || p.st === 'plunge' || (p.move === 'dashAtk') || w.slow > 0; const look: Look = { keris: p.keris, mood: p.st === 'hurt' || p.st === 'down' || p.st === 'dead' ? 'hurt' : p.st === 'atk' || p.st === 'cast' || p.st === 'plunge' ? 'shout' : a ? 'angry' : 'calm', power: Math.max(this.power, p.st === 'atk' ? 0.5 : 0, p.keris === 'gandring' ? p.hits7 / 12 : 0, p.keris === 'kober' ? (1 - p.hp / p.maxHp) * 0.6 : 0), seam: 0, redup: p.tameng > 0, kosong: p.keris === 'cakra' && w.shots.some((s) => s.kind === 'cakra') };
    let heroY = p.y;
    if (p.st === 'ride') {
      look.mounted = true; look.power = 0.6;
      glow(c, p.x, p.y - 105, 180, 'rgba(78,207,255,.42)');
      const seat = tunggangan(c, p, this.t);
      heroY = seat + this.hero.tinggiPinggul;
      if (Math.random() < sm * 32) fx.dust(p.x - p.face * 64, p.y, 3, -p.face, scn.p.dust);
    }
    this.hero.update(p.anim, p.animT, p.x, heroY, p.face, sm, wind - p.vx * 0.7); if (fast && !look.mounted && this.ghostT <= 0) this.capture(this.hero, p.x, p.y, p.face, look, PUSAKA[p.keris].color, 0.24, 0.5); if (this.ghostT <= 0) this.ghostT = 0.035;
    if (this.power > 0) glow(c, p.x, p.y - 100, 170, p.st === 'cast' && p.ajian ? AJIAN[p.ajian].color : PUSAKA[p.keris].color, this.power * 0.45);
    if (w.tingkat && !p.halimun && p.st !== 'down' && p.st !== 'dead' && !p.roll) { c.save(); c.translate(p.x - p.face * 4, heroY - (p.duck ? 74 : 128)); c.scale(p.face, 1); praba(c, w.tingkat, this.t, Math.min(1, this.power + (p.st === 'atk' || p.st === 'cast' ? 0.4 : 0))); c.restore(); }
    const tahan = 1 + SAKTI.lama * w.tingkat, tubuh = heroY - (p.duck ? 62 : 108), mendung = p.halimun > 0 && !look.mounted;
    if (p.isi > 0 && !look.mounted) bulan(c, p.x, tubuh, p.isi / TAHAN, this.t, PUSAKA[p.keris].color);
    if (!look.mounted) gelang(c, p.x, p.y, [[6, p.halimun, LAMA.halimun * tahan], [9, p.sukma, LAMA.sukma * tahan], [10, p.gineng, LAMA.gineng * tahan], [11, p.dasa, LAMA.dasa * tahan], [14, p.waja, LAMA.waja * tahan]], this.t);
    // Puting Beliung dan Kitiran: badan dipilin seperti wayang pada gapitnya.
    const gerak: Move | null = p.st === 'atk' && p.move ? MOVES[p.move] : null, m = gerak?.ulang ? gerak : null, pilin = m ? clamp((p.t - m.a0 + 0.03) / (m.ulang!.at(-1)! + m.a1 - m.a0), 0, 1) : 0, putar = m && pilin < 1 ? Math.cos(pilin * TAU * (m.ulang!.length + 1)) : 1, lebar = Math.sign(putar || 1) * Math.max(0.24, Math.abs(putar)), dipilin = (fn: (g: C2) => void) => (g: C2) => { if (lebar === 1) { fn(g); return; } g.save(); g.translate(p.x, 0); g.scale(lebar, 1); g.translate(-p.x, 0); fn(g); g.restore(); };
    if (p.sukma > 0 && !look.mounted) { const dx = p.face * SUKMA, k = Math.min(1, p.sukma * 1.5) * (0.5 + Math.sin(this.t * 7) * 0.06); glow(c, p.x + dx, p.y - 105, 130, AJIAN[9].color, k * 0.6); this.rata(p.x + dx, p.y, k, dipilin((g) => { g.save(); g.translate(dx, -5 + Math.sin(this.t * 4) * 4); this.hero.draw(g, p.x, heroY, p.face, look, '#8fe6ff'); g.restore(); })); }
    if (p.dasa > 0) { c.save(); c.translate(p.x, heroY - 262); c.globalAlpha = Math.min(1, p.dasa * 2) * 0.92; dasa(c, 0.36, 0.82 + Math.sin(this.t * 3) * 0.18, this.t * 0.5, '#f3dcff'); c.restore(); }
    const kebal = live && !look.mounted && !p.dasa && p.inv > 0.04 && p.st !== 'dash' && p.st !== 'cast' && Math.sin(this.t * 50) > 0.2 && !w.over, badan = dipilin((g) => this.hero.draw(g, p.x, heroY, p.face, look, p.st === 'hurt' && p.t < 0.06 ? '#ff5a5a' : null)); zirahWaja(c, p.x, tubuh, p.waja, this.t, false); if (kebal || mendung) this.rata(p.x, p.y, mendung ? 0.34 : 0.4, badan); else badan(c); zirahWaja(c, p.x, tubuh, p.waja, this.t, true); if (mendung) kabut(c, p.x, p.y, this.t, p.halimun);
    if (p.st === 'cast' && p.ajian && !p.fired) {
      c.save(); c.translate(p.x, p.y); c.scale(p.face, 1); charge(c, this.hero, p.ajian, p.keris, p.t); c.restore();
    }
    if (p.shield > 0) guard(c, p.x, p.y - 108, p.shield, SHIELD_DURATION * (1 + SAKTI.lama * w.tingkat));
    if (w.banjir > 0) genangan(c, x0, x1, w.floor(p.x), this.t, w.banjir, true, w.stage.boss?.x);
    for (const m of w.marks) if (m.kind === 'moncong') tandaCaplok(c, m.x, w.floor(m.x) - 5, m.w, m.t / m.dur);
    this.shots(c, w); this.fires(c, w, true); fx.draw(c, true); this.seru.world(c);
    c.setTransform(S, 0, 0, S, 0, 0); this.layer(scn.fore.img, scn.fore.par, scn.fore.w, ox * 1.4, oy * 1.4 + 26, z); this.weather(c, dt, w); if (terbit) { c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = terbit * 0.55; c.fillStyle = '#ffb060'; c.fillRect(0, 0, VW, VH); c.restore(); } this.seru.screen(c, this.view); if (this.cut > 0) { this.cut -= dt; this.cutT += dt; this.cutin(c, look); }
    if (alpha < 1) { c.globalAlpha = 1 - alpha; c.fillStyle = '#0a0612'; c.fillRect(0, 0, VW, VH); c.globalAlpha = 1; }
    const s = this.opt.flash ? fx.s : { ...fx.s, flash: 0, invert: 0, aber: 0, zoom: 0 }; this.post.render(this.cv, scn.p.grade, s, clamp(((p.x - this.cam.x) * z + VW / 2) / VW, 0.1, 0.9), clamp(1 - (GY + (p.y - 100 - this.cam.y) * z) / VH, 0.1, 0.9), this.cut > 0 ? 0 : this.desat);
  }

  private layer(img: HTMLCanvasElement, par: number, W: number, ox: number, oy: number, z: number) {
    const { c, scale: S } = this, zz = lerp(1, z, par), off = -((this.cam.x * par) % W); c.setTransform(S * zz, 0, 0, S * zz, S * (VW / 2 * (1 - zz) + ox * par), S * (GY * (1 - zz) - this.cam.y * par + oy * par));
    for (let x = off - W; x < VW + 200; x += W) if (x + W > -200) { c.drawImage(img, x, 0, W, VH); if (GY * (1 - zz) - this.cam.y * par + oy * par > 0) { c.save(); c.translate(x, 1); c.scale(1, -1); c.drawImage(img, 0, 0, img.width, img.height * 0.32, 0, 0, W, VH * 0.32); c.restore(); } } c.setTransform(S, 0, 0, S, 0, 0); // bagian atas dicerminkan, supaya lompatan dan guncangan tidak membuka celah
  }
  /** Kain Aji Saka: terbentang makin jauh selagi nyawa sang raja turun, lalu hanyut saat laut naik. */
  private pantai(c: C2, w: World, x0: number, x1: number) {
    const b = w.boss, u = !b ? (w.bossDone ? 1 : 0) : b.phase === 2 ? 1 : clamp((1 - b.hp / b.max) / 0.5, 0, 1); this.kainU = damp(this.kainU, u, 2.4, 1 / 60); kain(c, x0, w.floor((x0 + x1) / 2), x1 - x0, this.kainU, this.t, 1 - w.banjir * 0.7);
  }
  /** Sang raja terbelit kain, lalu diseret ke tengah laut sampai tinggal sekecil perahu di cakrawala. */
  private seret(c: C2, ac: Actor, f: Enemy, look: Look) {
    const u = clamp(f.t / 0.75, 0, 1), jauh = clamp((f.t - 0.8) / 1.1, 0, 1), k = jauh * jauh * (3 - 2 * jauh), s = lerp(1, 0.2, k), y = f.y - k * 92 - Math.sin(jauh * Math.PI) * 150; if (jauh >= 1) return;
    if (k > 0) { c.save(); c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 16; c.beginPath(); c.moveTo(f.x - 640, f.y - 8); c.quadraticCurveTo(f.x - 260, f.y - 190 * k, f.x, y - 110 * s); c.stroke(); c.strokeStyle = '#fffdf6'; c.lineWidth = 10; c.stroke(); c.restore(); }
    this.rata(f.x, f.y, 1, (g) => { g.save(); g.translate(f.x, y); g.scale(s, s); g.rotate(f.face * -k * 1.5); g.translate(-f.x, -f.y); ac.draw(g, f.x, f.y, f.face, look); g.translate(f.x, f.y); belit(g, u, 230, 62, this.t); g.restore(); });
  }
  private pening(c: C2, x: number, y: number) { for (let i = 0; i < 4; i++) { const q = this.t * 5 + i * TAU / 4; c.fillStyle = '#ffe27a'; c.save(); c.translate(x + Math.cos(q) * 36, y + Math.sin(q) * 9); c.beginPath(); for (let k = 0; k < 8; k++) c.lineTo(Math.cos(k * TAU / 8) * (k % 2 ? 3 : 8), Math.sin(k * TAU / 8) * (k % 2 ? 3 : 8)); c.fill(); c.restore(); } }
  /** Lengkung tangkisan di depan badan: selama tampak, tebasan dari depan terpental. */
  private perisai(c: C2, x: number, y: number, dir: number, r: number, warna: string, al: number) {
    c.save(); c.translate(x, y); c.scale(dir * 0.42, 1); c.globalAlpha = al; c.lineCap = 'round'; const g = c.createLinearGradient(-r * 0.2, 0, r * 0.8, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, warna); c.fillStyle = g; c.globalAlpha = al * 0.5; c.beginPath(); c.arc(-r * 0.3, 0, r, -1.12, 1.12); c.fill(); c.globalAlpha = al; for (const [w, s] of [[24, INK], [16, warna], [6, '#fff']] as const) { c.strokeStyle = s; c.lineWidth = w; c.beginPath(); c.arc(-r * 0.3, 0, r, -1.12, 1.12); c.stroke(); } c.restore();
  }
  /** Orang yang ditemui di jalan. Sesudah tokohnya kalah, ia berdiri di depan pelaminan. */
  private sosok(c: C2, w: World, dt: number, wind: number) {
    for (const o of this.warga) {
      o.al = clamp(o.al + (w.arena ? -dt : dt) * 3, 0, 1); if (!o.al || Math.abs(o.x - this.cam.x) > 1100) continue; const y = w.floor(o.x), dir = Math.sign(w.p.x - o.x) || -1;
      o.a.update('berdiri', this.t, o.x, y, dir, dt, wind * 0.5); glow(c, o.x, y - 110, 170, 'rgba(255,226,190,.4)', o.al); c.fillStyle = `rgba(6,4,16,${0.36 * o.al})`; c.beginPath(); c.ellipse(o.x, y + 3, 44, 8, 0, 0, TAU); c.fill();
      this.rata(o.x, y, o.al, (g) => o.a.draw(g, o.x, y, dir, { keris: 'lurus', mood: 'calm', power: 0, seam: 0 }));
    }
    const s = this.tamu, q = w.stage.temu?.[0]; if (!s || !q) return; const akhir = w.bossDone; if (akhir && !s.muncul) { const b = w.stage.boss!.x, sela = (x: number) => Math.min(Math.abs(x - w.p.x), ...w.foes.map((f) => Math.abs(f.x - x))) - Math.max(0, Math.abs(x - w.p.x) - 420); s.x = [b - 250, b, b + 250].sort((m, n) => sela(n) - sela(m))[0]!; } // di tempat yang lapang, dekat pemain
    s.muncul = akhir ? Math.min(1, s.muncul + dt * 0.8 + 1e-3) : 0; const y0 = this.siti; if (akhir && y0) s.x = clamp(y0.x + 128 * (Math.sign(y0.x - w.p.x) || 1), w.stage.boss!.x - 600, w.stage.boss!.x + 600); // Datuk berdiri di sisi Siti
    if (y0) { y0.muncul = Math.min(1, y0.muncul + dt * 0.55); const gy = w.floor(y0.x), dir = Math.sign(s.x - y0.x) || 1; y0.a.update('berdiri', this.t, y0.x, gy, dir, dt, wind * 0.4); glow(c, y0.x, gy - 105, 190, 'rgba(255,214,170,.5)', y0.muncul); this.rata(y0.x, gy, y0.muncul, (g) => y0.a.draw(g, y0.x, gy, dir, { keris: 'lurus', mood: 'calm', power: 0, seam: 0 })); }
    const x = akhir ? s.x : q.x + 130, y = w.floor(x), dir = Math.sign((akhir && y0 ? y0.x : w.p.x) - x) || -1; if (Math.abs(x - this.cam.x) > 1100) return;
    if (q.who === 'datuk') this.rata(x - dir * 172, y, akhir ? s.muncul : 1, (g) => { g.save(); g.translate(x - dir * 172, w.floor(x - dir * 172)); g.scale(dir * 0.82, 0.82); kumbang(g, this.t * 0.6, 'move', 0); g.restore(); });
    s.a.update('berdiri', this.t, x, y, dir, dt, wind * 0.5); glow(c, x, y - 110, 170, 'rgba(255,226,190,.4)'); c.fillStyle = 'rgba(6,4,16,.36)'; c.beginPath(); c.ellipse(x, y + 3, 44, 8, 0, 0, TAU); c.fill();
    this.rata(x, y, akhir ? s.muncul : 1, (g) => s.a.draw(g, x, y, dir, { keris: 'lurus', mood: 'calm', power: 0, seam: 0 }));
  }
  /** Punggawa berdiri di atas lingkaran prada, supaya terbaca di antara anak buahnya. */
  private tanda(c: C2, f: Enemy) {
    c.save(); c.translate(f.x, f.y + 2); c.scale(1, 0.24); c.globalAlpha = 0.85 * clamp(f.t * 3 + (f.st === 'spawn' ? 0 : 1), 0, 1); c.strokeStyle = '#ffcf5a'; c.lineWidth = 9; c.beginPath(); c.arc(0, 0, f.def.w * 0.95 + 26, 0, TAU); c.stroke(); c.lineWidth = 16; c.setLineDash([5, 21]); c.lineDashOffset = -this.t * 30; c.beginPath(); c.arc(0, 0, f.def.w * 0.95 + 44, 0, TAU); c.stroke(); c.restore();
  }
  private darah(c: C2, f: Enemy) {
    if (f.def.boss || f.pun || f.hp >= f.max || f.st === 'dead' || f.st === 'rontek') return; const W = f.def.w * 1.1, y = f.y - f.def.h - 22; c.fillStyle = 'rgba(12,8,20,.75)'; c.fillRect(f.x - W / 2 - 2, y - 2, W + 4, 8); c.fillStyle = '#ff5a4a'; c.fillRect(f.x - W / 2, y, W * clamp(f.hp / f.max, 0, 1), 4);
  }
  private marks(c: C2, w: World) {
    // Petunjuk hilang seketika jika ancang-ancang dipatahkan.
    for (const e of w.foes) if (e.kind === 'turangga' && e.st === 'wind' && e.strike) {
      const s = e.strike, jarak = s.lunge * s.a1 + s.box[2];
      c.save(); c.fillStyle = '#ffae49'; c.strokeStyle = '#601823'; c.lineWidth = 3;
      c.globalAlpha = 0.4 + 0.6 * e.t / s.wind;
      for (let d = 95 + e.t * 240 % 62; d < jarak; d += 62) {
        const x = e.x + e.face * d;
        if (w.arena && (x < w.arena.x0 || x > w.arena.x1)) break;
        c.save(); c.translate(x, w.floor(x) - 18); c.scale(e.face, 1);
        c.beginPath(); c.moveTo(-12,-12); c.lineTo(16,0); c.lineTo(-12,12); c.lineTo(-4,0); c.closePath();
        c.stroke(); c.fill(); c.restore();
      }
      c.restore();
    }
    const { rgb, c: warna } = aura(w.boss?.kind ?? w.stage.boss?.k ?? 'penangsang');
    for (const m of w.marks) { if (m.t < 0 || m.kind === 'moncong') continue; const y = w.floor(m.x), u = m.t / m.dur; c.save();
      if (m.kind === 'line') { c.translate(m.x, y - 105); c.scale(m.dir, 1); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(0, 0, m.w, 0); g.addColorStop(0, `rgba(${rgb},.85)`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; const h = 58 * (1 - u) + 5; c.fillRect(0, -h / 2, m.w * easeOut(Math.min(1, u * 2.5)), h); }
      else if (m.kind === 'horse') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.35 + Math.sin(this.t * 26) * 0.2; c.fillStyle = warna; const n = 15; for (let i = 0; i < n; i++) { const x = m.x + m.dir * ((i + (this.t * 6) % 1) / n) * m.w, gy = w.floor(x); c.beginPath(); c.moveTo(x, gy - 34); c.lineTo(x + m.dir * 34, gy - 17); c.lineTo(x, gy); c.lineTo(x + m.dir * 12, gy - 17); c.fill(); } }
      else { c.translate(m.x, y); c.scale(1, 0.26); c.strokeStyle = '#ff4a2a'; c.lineWidth = 7; c.globalAlpha = 0.95; c.beginPath(); c.arc(0, 0, m.w * (1.35 - u * 0.35), 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,70,30,.35)'; c.beginPath(); c.arc(0, 0, m.w * u, 0, TAU); c.fill(); if (m.kind === 'bara') bara(c, this.t, u); if (m.kind === 'meriam') { c.scale(1, 1 / 0.26); c.globalAlpha = clamp(u * 3, 0, 1); bolaBesi(c, 0, -24 - 660 * (1 - u ** 2), 22, Math.PI / 2); c.scale(1, 0.26); }
        if (m.kind === 'candi') { c.scale(1, 1 / 0.26); c.translate(0, -660 * (1 - u ** 2)); c.globalAlpha = clamp(u * 3, 0, 1); c.save(); c.translate(0, -26); c.rotate((1 - u) * 1.4 * m.dir); batuCandi(c, 1.25, 1); c.restore(); c.translate(0, 660 * (1 - u ** 2)); c.scale(1, 0.26); } if (m.kind === 'panah') { c.scale(1, 1 / 0.26); c.translate(0, -660 * (1 - u ** 2)); c.globalAlpha = clamp(u * 3, 0, 1); for (const [dx, dy] of [[-22, -40], [4, 0], [26, -72]] as const) { c.save(); c.translate(dx, dy - 36); c.rotate(Math.PI / 2); c.scale(1.2, 1.2); drawPanah(c); c.restore(); } c.translate(0, 660 * (1 - u ** 2)); c.scale(1, 0.26); } if (m.kind === 'genta') { c.scale(1, 1 / 0.26); c.translate(0, -660 * (1 - u ** 2)); c.globalAlpha = clamp(u * 3, 0, 1); genta(c, Math.sin(this.t * 9) * 0.05); c.translate(0, 660 * (1 - u ** 2)); c.scale(1, 0.26); } if (m.kind === 'ombak') gembung(c, u, m.dir, this.t); if (m.kind === 'tombak') { c.scale(1, 1 / 0.26); c.translate(0, -640 * (1 - u ** 3)); c.globalAlpha = clamp(u * 3, 0, 1); if (m.nama) { c.save(); c.globalAlpha *= clamp((1 - u) * 5, 0, 1); c.font = '30px "Reggae One"'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = INK; const ny = 640 * (1 - u ** 3) - (NEGERI.indexOf(m.nama as (typeof NEGERI)[number]) % 2 ? 330 : 292); c.strokeText(m.nama, 0, ny); c.fillStyle = '#ffe9a8'; c.fillText(m.nama, 0, ny); c.restore(); } c.rotate(Math.PI / 2); c.translate(-190, 0); (emas(w) ? drawPalapa : drawPlered)(c, this.t, 0.6); }
        if (m.kind === 'petir') { c.scale(1, 1 / 0.26); c.globalAlpha = clamp(u * 2, 0, 1) * (0.5 + Math.sin(this.t * 40) * 0.3); c.strokeStyle = '#bff8ff'; c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = this.t * 9 + i * 1.257, r = m.w * (0.4 + 0.5 * ((i * 0.37 + this.t * 2) % 1)); c.lineWidth = 3.4; c.beginPath(); c.moveTo(Math.cos(a) * r, 0); c.lineTo(Math.cos(a) * r + 7, -18 - u * 26); c.lineTo(Math.cos(a) * r - 4, -26 - u * 34); c.lineTo(Math.cos(a) * r + 5, -46 - u * 62); c.stroke(); } } if (m.kind === 'keris') { c.scale(1, 1 / 0.26); c.translate(0, -640 * (1 - u ** 3)); c.globalAlpha = clamp(u * 3, 0, 1); ghostKeris(c); } }
      c.restore(); }
  }
  private fires(c: C2, w: World, front: boolean) {
    const biasa: Lidah[] = [], gaib: Lidah[] = [];
    w.fires.forEach((f, i) => { if (f.t < 0 || (i % 2 === 0) !== front) return; const k = Math.min(1, f.t * 8) * clamp((f.life - f.t) * 3, 0, 1), soul = f.foe && w.stage.id === 'jipang', y = w.floor(f.x) + 6; if (i % 3 === 0) glow(c, f.x, y - 26, 80, soul ? 'rgba(150,70,255,.5)' : 'rgba(255,120,30,.45)', k); (soul ? gaib : biasa).push({ x: f.x, y, h: 78 * f.size * k, f: f.x * 0.37, l: 0.46, arah: i % 3 ? 1 : -1 }); });
    api(c, biasa, this.t, API_GENI, 4.5); api(c, gaib, this.t, API_SUKMA, 4.5);
  }
  private shots(c: C2, w: World) {
    for (const s of [...w.shots].reverse()) { c.save(); c.translate(s.x, s.y); const d = Math.sign(s.vx) || 1;
      if (s.kind === 'maung') { // pemimpin Aji Gineng lebih besar; pengiringnya berselang langkah di belakang
        const gineng = s.ajian === 10, urut = gineng ? w.shots.filter((q) => q.ajian === 10 && q.id < s.id).length : 0, k = gineng ? [1.16, 0.86, 0.94][urut] ?? 0.9 : 0.9, rupa = gineng ? MAUNG_GINENG : MAUNG_BODAS;
        c.translate(-d * urut * 85, gineng ? [16, -16, 8][urut] ?? 0 : s.foe ? 4 : 12); c.scale(d * k, k); c.globalAlpha = clamp((s.life - s.t) * 8, 0, 1) * clamp(s.t * 16, 0, 1); glow(c, 10, -80, 230, rupa.aura, 0.34); maungGaib(c, this.t, urut * 2.1 + s.id, rupa);
        if (Math.random() < 0.5) this.fx.dust(s.x - d * 70, w.floor(s.x), 2, -d, this.scn.p.dust); if (gineng && Math.random() < 0.6) this.fx.burst(1, () => ({ x: s.x - d * 90, y: s.y - 30 - Math.random() * 90, vx: -d * 160, vy: (Math.random() - 0.5) * 80, color: rupa.aura, size: 7, life: 0.4 })); }
      else if (s.kind === 'tusuk') { c.translate(0, -108); c.scale(d, 1); c.globalCompositeOperation = 'lighter'; const g = c.createLinearGradient(-300, 0, 90, 0); g.addColorStop(0, 'rgba(80,200,255,0)'); g.addColorStop(1, '#bff0ff'); c.fillStyle = g; c.beginPath(); c.moveTo(-300, 0); c.lineTo(20, -30); c.lineTo(130, 0); c.lineTo(20, 30); c.fill(); c.globalCompositeOperation = 'source-over'; c.translate(-70, 0); drawPusaka(c, 'plered', this.t, 1); }
      else if (s.kind === 'mliwis') mliwis(c, this.t + s.id * 0.31, Math.atan2(s.vy, s.vx)); else if (s.kind === 'purnama') purnama(c, d, s.t, s.life - s.t, PUSAKA[w.p.keris].color, PUSAKA[w.p.keris].core); else if (s.kind === 'rengkah') { if (Math.random() < 0.7) this.fx.dust(s.x, s.y, 2, d, '#c9a37c'); }
      else if (s.kind === 'geni') segara(c, d, s.t, s.life - s.t);
      else if (s.kind === 'bala') { c.scale(d, 1); barisan(c, s.t + s.id * 0.13, s.life - s.t); if (Math.random() < 0.5) this.fx.dust(s.x - d * 60, s.y, 2, -d, this.scn.p.dust); }
      else if (s.kind === 'cakra') { glow(c, 0, 0, 78, 'rgba(255,77,106,.55)'); c.scale(1.2, 1.2); drawRoda(c, this.t, 1, s.t * 26 * d); c.scale(1 / 1.2, 1 / 1.2); if (Math.random() < 0.7) this.fx.burst(1, () => ({ x: s.x + (Math.random() - 0.5) * 40, y: s.y + (Math.random() - 0.5) * 40, vx: -s.vx * 0.12, vy: (Math.random() - 0.5) * 60, color: '#ffb0b8', size: 5, life: 0.25 })); }
      else if (s.kind === 'bayu') { pusaran(c, s.t, s.life - s.t); if (Math.random() < 0.7) this.fx.dust(s.x, s.y, 2, -d, this.scn.p.dust); }
      else if (s.kind === 'naga') { c.scale(d, 1); naga(c, s.t, s.life - s.t); if (Math.random() < 0.5) this.fx.burst(2, () => ({ x: s.x - d * 80, y: s.y + (Math.random() - 0.5) * 40, vx: -d * 120, vy: (Math.random() - 0.5) * 80, color: '#ffd35a', size: 5, life: 0.3 })); }
      else if (s.kind === 'bola') { bolaBesi(c, 0, 0, 26, Math.atan2(s.vy, s.vx)); if (Math.random() < 0.8) this.fx.dust(s.x - d * 30, s.y + 20, 1, -d, '#9a8a86'); }
      else if (s.kind === 'panah' && s.peluru) bolaBesi(c, 0, 0, 9, Math.atan2(s.vy, s.vx));
      else if (s.kind === 'panah') { glow(c, 0, 0, 34, s.foe ? 'rgba(255,90,70,.6)' : 'rgba(168,196,255,.85)'); c.rotate(Math.atan2(s.vy, s.vx)); const rgb = s.foe ? '216,56,47' : '200,220,255'; for (const [warna, tebal] of [['26,16,22', 9], [rgb, 4.5]] as const) { const g = c.createLinearGradient(-150, 0, -40, 0); g.addColorStop(0, `rgba(${warna},0)`); g.addColorStop(1, `rgba(${warna},.95)`); c.fillStyle = g; c.fillRect(-150, -tebal / 2, 110, tebal); } /* jejak berpinggir gelap: tetap terbaca di langit fajar */ c.scale(1.5, 1.5); drawPanah(c); }
      else if (s.kind === 'gaung') { const q = !s.foe ? ['#ffc24a', '255,194,74'] as const : w.boss?.kind === 'bledheg' ? ['#7fb8ff', '127,184,255'] as const : w.boss?.kind === 'cengkar' ? ['#f0915a', '240,140,80'] as const : w.boss?.kind === 'beraim' ? ['#ffcf5a', '255,207,90'] as const : ['#ff5f86', '255,90,130'] as const; gaung(c, d, s.t, s.life - s.t, q[0], q[1]); }
      else if (s.kind === 'ombak') { ombak(c, d, s.t, s.life - s.t); if (Math.random() < 0.6) this.fx.dust(s.x - d * 40, s.y, 1, -d, '#dff7f5'); }
      else if (s.kind === 'periuk') { periuk(c, s.t, d, !s.foe); if (Math.random() < 0.6) uapPeriuk(this.fx, s.x, s.y, d); }
      else if (s.kind === 'wave') { for (let i = 0; i < 3; i++) { c.save(); c.translate(-d * i * 24, 8); c.rotate(d * 0.5); flame(c, 112 - i * 22, this.t * 1.5, i + 4, FIRE); c.restore(); } glow(c, 0, -40, 120, 'rgba(255,90,30,.55)'); }
      else if (s.kind === 'ember') { glow(c, 0, 0, 74, 'rgba(255,130,40,.8)'); c.rotate(Math.atan2(s.vy, s.vx) - Math.PI / 2 + Math.PI); c.translate(0, 18); flame(c, 62, this.t, s.id, FIRE); }
      else if (s.kind === 'crow') { glow(c, 0, 0, 60, 'rgba(150,70,255,.55)'); crow(c, this.t + s.id, Math.atan2(s.vy, s.vx)); }
      else if (s.kind === 'horse') { c.scale(d * 1.15, 1.15); glow(c, 0, -90, 260, `rgba(${aura(w.boss?.kind ?? w.stage.boss?.k ?? 'penangsang').rgb},.45)`); const betina = w.stage.id !== 'jipang' && w.boss?.kind !== 'penangsang'; horse(c, this.t, betina); if (Math.random() < 0.6) this.fx.dust(s.x - d * 80, s.y, 2, -d, betina ? '#8fb0b8' : '#8a6fc0'); }
      c.restore(); }
  }
  /** Isyarat "angkat" di atas Buto Rontek yang rebah; tombolnya digambar menurut alat yang dipakai. */
  private prompt(c: C2, x: number, y: number, u: number) {
    const k = this.angkatTombol, w = typeof k === 'string' ? 210 : 176; c.save(); c.translate(x, y + Math.sin(this.t * 9) * 5); c.fillStyle = INK; c.strokeStyle = '#ffd35e'; c.lineWidth = 3; c.beginPath(); c.roundRect(-w / 2, -31, w, 52, 9); c.fill(); c.stroke(); c.fillStyle = '#ffd35e'; c.fillRect(-w / 2 + 6, 13, (w - 12) * u, 4);
    c.font = '700 23px "Alegreya Sans"'; c.fillStyle = '#fff'; if (typeof k === 'string') { c.textAlign = 'center'; c.fillText(`${k}, angkat!`, 0, 2); } else { c.beginPath(); c.moveTo(-66, -26); c.lineTo(-52, -8); c.lineTo(-61, -8); c.lineTo(-61, 6); c.lineTo(-71, 6); c.lineTo(-71, -8); c.lineTo(-80, -8); c.closePath(); c.fill(); c.drawImage(k, -48, -29, 42, 42); c.textAlign = 'left'; c.fillText('angkat!', 2, 2); } c.restore();
  }
  private weather(c: C2, dt: number, w: World) {
    const kind = w.stage.id === 'tumapel' && w.bossOn ? 'ember' : this.scn.p.ambient, gugur = kind === 'rain' || kind === 'daun' || kind === 'kelopak', sl = w.slow > 0 ? 0.2 : w.hitstop > 0 || w.cutin > 0 ? 0 : 1; c.save();
    if (this.scn.p.kabut) for (let i = 0; i < 5; i++) { const W = 900, x = (((i * 430 - this.cam.x * (0.24 + i * 0.05) + this.t * (9 + i * 4)) % 2300) + 2300) % 2300 - 520; c.save(); c.translate(x, 470 + (i * 67) % 150); c.scale(1, 0.17); glow(c, 0, 0, W * 0.55, this.scn.p.kabut, 0.8); c.restore(); }
    if (kind === 'rain') { c.strokeStyle = 'rgba(226,246,240,.5)'; c.lineCap = 'round'; for (const d of this.drops) { d.y += dt * (1.5 + d.z) * sl; d.x -= dt * 0.17 * sl; if (d.y > 1.05) { d.y = -0.1; d.x = Math.random() * 1.2; } const x = ((d.x - this.cam.x * d.z * 0.0006) % 1.2 + 1.2) % 1.2 * VW, y = d.y * VH, l = 26 + d.z * 40; c.globalAlpha = 0.28 + d.z * 0.5; c.lineWidth = d.z * 2.2; c.beginPath(); c.moveTo(x, y); c.lineTo(x - l * 0.16, y + l); c.stroke(); } }
    for (const m of this.motes) { const x = (((m.x - this.cam.x * (0.0003 + m.z * 0.0006) + Math.sin(this.t * 0.5 + m.k) * 0.03 - (gugur ? this.t * 0.05 : 0)) % 1) + 1) % 1 * VW; let y: number;
      if (gugur) { y = ((m.y + this.t * (0.04 + m.z * 0.05)) % 1) * VH; c.globalAlpha = 0.9; c.fillStyle = kind === 'kelopak' ? (m.z > 0.4 ? '#fff4da' : '#ffcf9a') : kind === 'daun' ? (m.z > 0.5 ? '#e8cf7a' : '#c79a4a') : m.z > 0.5 ? '#c9e46a' : '#8fc24a'; c.save(); c.translate(x, y); c.rotate(this.t * (1 + m.z) + m.k); c.scale(1, Math.sin(this.t * 3 + m.k)); c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(0, -6, 8, 0); c.quadraticCurveTo(0, 6, -8, 0); c.fill(); c.restore(); continue; }
      if (kind === 'abu' && m.z > 0.3) { y = ((m.y + this.t * (0.03 + m.z * 0.045)) % 1) * VH; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.42 + m.z * 0.3; c.fillStyle = m.z > 0.62 ? '#e4dcd8' : '#a79ea2'; c.save(); c.translate(x + Math.sin(this.t * 0.9 + m.k) * 18, y); c.rotate(this.t * 0.8 + m.k); c.beginPath(); c.ellipse(0, 0, 2 + m.z * 3.4, 1 + m.z * 1.6, 0, 0, TAU); c.fill(); c.restore(); continue; }
      if (kind === 'buih') { y = (0.45 + m.y * 0.5) * VH + Math.sin(this.t * 1.3 + m.k * 3) * 16; const u = (((m.x * 3 - this.t * (0.1 + m.z * 0.12)) % 1) + 1) % 1; c.globalAlpha = 0.5 * Math.sin(u * Math.PI); c.fillStyle = '#f2fffb'; c.beginPath(); c.arc(u * VW, y, 1.6 + m.z * 2.6, 0, TAU); c.fill(); continue; }
      if (kind === 'firefly') { y = (0.35 + m.y * 0.5) * VH + Math.sin(this.t * 0.8 + m.k * 3) * 22; glow(c, x, y, 13 + m.z * 9, 'rgba(230,255,150,.9)', 0.4 + Math.sin(this.t * 3 + m.k) * 0.4); }
      else { y = (1 - ((m.y + this.t * (0.07 + m.z * 0.12)) % 1)) * VH; c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.5 + Math.sin(this.t * 8 + m.k) * 0.4; c.fillStyle = m.z > 0.6 ? '#fff0a8' : '#ff8a2a'; const q = 2 + m.z * 4; c.fillRect(x, y, q, q); } }
    c.restore();
  }
  /** Cut-in jurus pamungkas: pita miring, wajah tokoh, garis kecepatan, nama ajian. */
  private cutin(c: C2, look: Look) {
    seruan(c, this.cutId === 11 ? 11 : 4, this.cutT, this.view, this.opt.flash, (g, seru) => drawPortrait(g, this.heroId, seru ? 'shout' : 'angry', this.t, look, false, this.busana));
  }
}
