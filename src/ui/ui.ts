import './style.css';
import { version } from '../../package.json';
import type { Input } from '../core/input.ts';
import type { Volumes } from '../core/audio.ts';
import { arah, bisaPenuh, layar, layarPenuh, penuh } from '../core/layar.ts';
import { TAU, clamp, damp } from '../core/math.ts';
import { bingkaiWajah } from './bingkai.ts';
import { AJIAN, BAJUL, DIKENAKAN, GELAR, HADIAH, HEROES, SEMUA_AJIAN, PACU, PENJAGA, PUSAKA, RAMUAN, TOKOH, genggaman, kenaikan, type AjianId, type Bos } from '../game/data.ts';
import { KITAB, SPEAKER, entry, type Entry, type Line, type Who } from '../game/lore.ts';
import { STAGES, URUT, ajianBabak, type StageId } from '../game/stages.ts';
import { JEDA_HINDAR, type SebabAjian, type World } from '../game/world.ts';
import { Actor, CHARS, drawPortrait, type Busana, type CharId, type HeroId, type Look } from '../gfx/characters.ts';
import { bertangkai, type PusakaId } from '../gfx/keris.ts';
import { gambarKitab } from './gambarKitab.ts';
import { gayor, gelar, gong, ulurTali } from './gayor.ts';
import { lembarGulung, poros } from './gulungan.ts';
import { ajianIcon, gerakIcon, pusakaIcon, type Gerak } from './icons.ts';
import { KAYON, KEPENG, KIPAS } from './kayon.ts';
import { LOGO_H, LOGO_W, lukisLogo } from './logo.ts';
import { AKSARA_PENJAGA, lukisNama } from './nama.ts';
import { BABAK, Penobatan, USAI } from './penobatan.ts';
import { BukaPeti, SAAT } from './peti.ts';
import { Gerbang } from './gerbang.ts';

export interface Settings { vol: Volumes; shake: boolean; flash: boolean; muted: boolean }
export interface Result { rank: string; aksara: string; note: string; syarat: { nama: string; nilai: string; ya: boolean }[]; catat: string; next: StageId | null; /** cerita selesai; sesudah ini kerajaan didirikan */ tamat: boolean; hadiah: PusakaId | null; /** ajian yang baru direbut, dan apakah ia sudah mendapat kelopak */ ajian: AjianId | null; muat: boolean }
/** Catatan sekali baca yang lewat di pinggir layar; permainan tidak berhenti. */
export interface Catatan { teks: string; judul?: string; pusaka?: PusakaId; ajian?: AjianId; suara?: string }
export interface Host {
  /** ajian yang sudah terbuka */ ajian(): AjianId[]; /** taruh ajian di salah satu dari empat kelopak */ pasang(kelopak: number, id: AjianId): void;
  /** busana raja sesudah mahkota dimiliki */ readonly busana: Busana | undefined; dirikan(): void;
  settings: Settings; hero: HeroId; stage: StageId; records: Partial<Record<StageId, string>>; readonly pusaka: PusakaId[]; canContinue: () => string | null; terbuka(id: StageId): boolean; suara(nama: string): number;
  changed(): void; start(): void; resume(): void; retry(): void; quit(): void; advance(): void; skip(): void; next(id: StageId): void; tap(): void; pukul(x: number, gain: number, laju: number): void; bunyi(nama: string, x?: number, gain?: number, laju?: number): void; kipas(): void;
}
type Name = 'muat' | 'judul' | 'pilih' | 'kitab' | 'cara' | 'atur' | 'jeda' | 'dialog' | 'peti' | 'akhir' | 'penobatan' | 'bekal';
const NAMES: Name[] = ['muat', 'judul', 'pilih', 'kitab', 'cara', 'atur', 'jeda', 'dialog', 'peti', 'akhir', 'penobatan', 'bekal'];
/** Suara khas tiap pusaka saat kesaktiannya terlihat. */
const BUNYI: Record<PusakaId, string> = { lurus: 'swap', gandring: 'geni', palapa: 'shield', kujang: 'maung', kober: 'curse', plered: 'thrust', pecut: 'cambuk', mahkota: 'shield', trisula: 'thrust', rencong: 'thrust', gada: 'batu', cakra: 'cakra', nagasasra: 'naga', kaboa: 'batu', bende: 'shield', candrasa: 'batu', sabdawesi: 'thrust', teken: 'genta' };
export const AKSARA: Record<StageId, string> = { mataram: '꧑', sriwijaya: '꧒', pamenang: '꧓', tumapel: '꧔', kediri: '꧕', singhasari: '꧖', pasai: '꧗', majapahit: '꧘', sancang: '꧙', santang: '꧑꧐', parangwesi: '꧑꧑', demak: '꧑꧒', sela: '꧑꧓', jipang: '꧑꧔', mentaok: '꧑꧕', merapi: '꧑꧖', medang: '꧑꧗', gelanggang: '꧑꧘' };
/** Bagian Kitab Pusaka, urut seperti tombolnya. */
const BAGIAN = ['Pusaka', 'Ajian', 'Kisah'], bagianKitab = (k: Entry) => (k.pusaka ? 'Pusaka' : k.ajian || k.id === 'pancasona' || k.id === 'saipi' ? 'Ajian' : 'Kisah');
const el = <K extends keyof HTMLElementTagNameMap>(t: K, cls = '', html = '') => { const e = document.createElement(t); if (cls) e.className = cls; e.innerHTML = html; return e; };

// potongan lontar
/** Tombol lembar lontar. Tulisannya satu atau dua kata; `ket` menyebut tujuannya selengkapnya untuk pembaca layar. */
const lem = (text: string, a: string, o: { main?: boolean; id?: string; cls?: string; ket?: string } = {}) => `<button class="lempir${o.main ? ' utama' : ''} ${o.cls ?? ''}" data-a="${a}"${o.id ? ` data-id="${o.id}"` : ''}${o.ket ? ` aria-label="${o.ket}"` : ''}>${text}</button>`;
const cakep = (isi: string, judul = '') => `<div class="cakep"><div class="papan">${judul.startsWith('<') ? judul : judul ? `<h2>${judul}</h2>` : ''}</div><div class="isi">${isi}</div><div class="papan"></div>${KEPENG}</div>`;
/** Lontar gulung yang dibentangkan; alas dan porosnya digambar `bentang` menurut ukurannya. */
const gulung = (isi: string) => `<div class="serat"><div class="helai"><div class="alas"></div>${isi}</div><i class="poros"><i></i></i><i class="poros kanan"><i></i></i></div>`;
/** Tombol di kaki layar, sejajar: yang utama paling kanan. */
const kaki = (...tombol: string[]) => `<div class="kaki">${tombol.join('')}</div>`, tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Judul layar baca, dengan jalan pulang di papan yang sama. */
const kepala = (judul: string) => `<h2>${judul}</h2><button class="balik" data-a="kembali">Kembali</button>`;

const BLADE = 'M0 8 L8 2 14 6 C40 0 60 9 90 6 S140 1 170 5 220 10 250 7 300 3 326 7 L372 12 C340 20 320 20 296 18 S244 22 214 19 160 15 130 19 70 23 40 19 L14 18 8 22 0 16Z';
const bar = (id: string, label: string) => `<svg viewBox="-46 -6 424 36" role="img" aria-label="${label}"><defs><clipPath id="${id}"><path d="${BLADE}"/></clipPath></defs><path d="${BLADE}" fill="none" stroke="#1a1016" stroke-width="9"/><path d="${BLADE}" fill="none" stroke="#ffcf5a" stroke-width="3.5"/><g clip-path="url(#${id})"><rect width="372" height="24" fill="#3a1d24"/><rect class="lag" width="372" height="24" fill="#fff6dc"/><rect class="isian" width="372" height="24" fill="#d8382f"/><rect class="kilap" width="372" height="9" fill="#ff9272" opacity=".7"/><path d="M8 14 C40 8 60 18 92 13 S150 9 182 14 240 17 274 12 330 11 366 13" fill="none" stroke="#ffd9c8" stroke-width="1.4" opacity=".55"/><path d="M52 -2l12 0-16 28-12 0zM70 -2l5 0-16 28-5 0z" fill="#fff" opacity=".28"/></g><path d="M-2 5C-12 3-22 4-30 8-38 7-44 12-42 19-40 27-30 29-24 24-27 22-28 19-25 17-16 19-8 18-2 16Z" fill="#6e3a1c" stroke="#1a1016" stroke-width="3.5" stroke-linejoin="round"/><path d="M-34 14C-27 10-15 9-5 10" fill="none" stroke="#c4893a" stroke-width="2" stroke-linecap="round"/><path d="M-5 2h7v18h-7z" fill="#ffcf5a" stroke="#1a1016" stroke-width="2.5"/></svg>`;

/** Gelar kombo, dari yang tertinggi. */
const GELAR_KOMBO = [[35, 'Mandraguna'], [20, 'Digdaya'], [10, 'Trengginas'], [5, 'Tangkas']] as const;
const KOMBO = `<div class="kombo" role="img" hidden><i class="ledak"></i><svg viewBox="0 0 240 126" aria-hidden="true"><defs>${[['kg0', '#ffcf5a'], ['kg1', '#ff8a2c']].map(([id, w]) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".46" stop-color="#fffdf2"/><stop offset=".56" stop-color="${w}"/></linearGradient>`).join('')}</defs><text class="bayang" x="222" y="112"></text><text class="angka" x="222" y="112"></text></svg><span class="label">tebasan</span><span class="tingkat gores"></span><span class="sisaKombo"><i></i></span></div>`;
const MAJU = `<div class="maju" role="img" aria-label="Maju" hidden><div class="papanMaju"><b class="gores">Maju!</b><span class="jawa">ꦩꦗꦸ</span></div><i class="panah"><i></i><i></i><i></i></i></div>`;
/** Gunungan tembus pandang: dalang menancapkannya di tengah kelir untuk menandai babak, di sini ia melatari judul babak. */
const TEMBUS = KAYON.replaceAll('tepiKayon', 'tepiBabak').replace('class="kayon"', 'class="kayon tembus"');
/** Tanda VS di titik temu kedua keris nyawa: V emas milik penjaga, S merah milik lawan. Garis tepinya sama dengan garis tepi keris. */
const HURUF_V = 'M4 17 L30 11 L37 47 L52 9 L73 5 L41 83 L25 86Z', HURUF_S = 'M124 6 L84 12 L67 41 L91 51 L85 60 L58 64 L47 83 L95 77 L112 46 L88 37 L93 29 L115 25Z';
const TANDING = `<div class="tanding" aria-hidden="true" hidden><svg viewBox="-6 -6 140 104"><defs>${[['V', '#fff0b8', '#ffcf5a', '#e09a2c'], ['S', '#ff9272', '#d8382f', '#8e2a22']].map(([h, a, b, c]) => `<linearGradient id="vs${h}" x1="0" y1="0" x2=".16" y2="1"><stop offset=".46" stop-color="${a}"/><stop offset=".46" stop-color="${b}"/><stop offset=".78" stop-color="${b}"/><stop offset=".78" stop-color="${c}"/></linearGradient>`).join('')}</defs><path class="percik" d="M64 -34 L72 22 L112 -12 L86 34 L150 44 L88 54 L116 104 L72 66 L62 126 L54 68 L12 100 L40 56 L-22 46 L40 34 L16 -10 L54 22Z" fill="#fff6dc"/>${([['s', HURUF_S, 'S'], ['v', HURUF_V, 'V']] as const).map(([k, d, h]) => `<g class="${k}"><path d="${d}" fill="none" stroke="#1a1016" stroke-width="13" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${h === 'V' ? '#fff6dc' : '#ffcf5a'}" stroke-width="4.5" stroke-linejoin="round"/><path d="${d}" fill="url(#vs${h})" stroke="#1a1016" stroke-width="1.6" stroke-linejoin="round"/></g>`).join('')}</svg></div>`;
/** Mainkan lagi animasi CSS yang menempel pada satu kelas. */
const ulang = (e: HTMLElement, cls: string) => { e.classList.remove(cls); void e.offsetWidth; e.classList.add(cls); };

export class UI {
  root = document.getElementById('ui')!; private s = {} as Record<Name, HTMLElement>; private stack: Name[] = []; private host: Host; private input: Input;
  hud = el('div'); private sentuh = el('div'); private kayonEl = el('dialog', '', `${KIPAS}<p id="statusKipas">Memuat…</p>`); private q = <T extends Element>(p: string, r: Element = this.hud) => r.querySelector<T>(p)!;
  private lag = 1; private bossLag = 1; private memo: Record<string, string> = {}; private face!: HTMLCanvasElement; private aji: HTMLButtonElement[] = []; private pus = new Map<PusakaId, HTMLCanvasElement>(); private lawanTampil = ''; private calm = 0; private lastEn = 0; private antre: Catatan[] = []; private catT = 0; private kabarSampai = 0; private gambar = new Map<string, HTMLCanvasElement>(); private pegang: PusakaId = 'lurus';
  private heroes: { a: Actor; id: HeroId; on: number }[] = []; private busana: Busana | undefined;
  /** Ganti pakaian para penjaga di layar menu. */
  private kostum(b?: Busana) { if (this.busana !== b) { this.busana = b; for (const h of this.heroes) h.a = new Actor(h.id, b); } }
  private kelir!: HTMLCanvasElement; private siluet = document.createElement('canvas'); private t = 0;

  constructor(host: Host, input: Input) {
    this.host = host; this.input = input; for (const n of NAMES) { const e = (this.s[n] = el('section', 'screen')); e.id = n; e.hidden = true; }
    this.hud.id = 'hud'; this.hud.hidden = true; this.sentuh.id = 'sentuh'; this.sentuh.hidden = true; this.kayonEl.id = 'kayon'; this.root.append(this.hud, this.sentuh, ...Object.values(this.s), this.kayonEl);
    this.kayonEl.setAttribute('aria-labelledby', 'statusKipas'); this.kayonEl.addEventListener('cancel', (e) => e.preventDefault());
    this.build(); this.root.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-a]'); if (b) { host.tap(); this.act(b.dataset.a!, b); } });
    input.onMenu = (a) => this.nav(a); this.root.addEventListener('keydown', (e) => { const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key] as 'up' | 'down' | 'left' | 'right' | undefined, t = e.target as HTMLInputElement; if (m && t.type !== 'radio' && !(t.type === 'range' && (m === 'left' || m === 'right'))) { this.nav(m); e.preventDefault(); } if (e.key === 'Enter' && (e.target as Element).matches('#pilih input')) { e.preventDefault(); this.q<HTMLButtonElement>('[data-a=mulai]', this.s.pilih).click(); } });
  }
  /** Lukis logo di layar yang sedang tampil, setajam piksel layarnya. */
  logo(p = 1) { const c = this.s[this.top ?? 'judul'].querySelector<HTMLCanvasElement>('.logo'), w = c?.clientWidth; if (!c || !w) return; const W = Math.round(w * Math.min(2, devicePixelRatio)); if (c.width !== W) { c.width = W; c.height = Math.round(W * LOGO_H / LOGO_W); } lukisLogo(c, p); }
  loading(t: string, siap = false) { const p = this.q('p', this.s.muat); p.textContent = t; p.classList.toggle('siap', siap); }
  private gerbang?: Gerbang;
  /** Satu bingkai layar pembuka, `t` detik sejak tampil. Kanvasnya dilepas begitu gim dimasuki. */
  pembuka(t: number, siap: boolean) { const k = this.q<HTMLCanvasElement>('.adegan', this.s.muat), z = Math.min(2, devicePixelRatio); (this.gerbang ??= new Gerbang(k)).gambar(t, Math.round(layar.W * z), Math.round(layar.H * z), siap); }
  tutupPembuka() { this.gerbang = undefined; const k = this.q<HTMLCanvasElement>('.adegan', this.s.muat); k.width = k.height = 1; }
  get top(): Name | undefined { return this.stack[this.stack.length - 1]; }
  /** Ganti seluruh tumpukan layar; tanpa nama berarti kembali ke pertarungan. */
  set(...n: Name[]) { this.stack = n; this.sync(); }
  push(n: Name) { this.stack.push(n); this.sync(); }
  back(): boolean { if (this.stack.length < 2) return false; this.stack.pop(); this.sync(); return true; }
  private sync() {
    const t = this.top; for (const [k, e] of Object.entries(this.s)) e.hidden = k !== t; if (!t) { (document.activeElement as HTMLElement | null)?.blur(); return; } if (t === 'judul') { this.title(); this.logo(); this.namaWira(); } if (t === 'pilih') this.records(); if (t === 'bekal') { this.sorot = this.host.ajian().filter((n) => !this.input.susun.includes(n)).at(-1) ?? this.input.susun[this.kelopak]!; this.bekal(); } if (t === 'cara') this.cara(this.input.device === 'touch' ? 'sentuh' : this.input.device === 'pad' ? 'gamepad' : 'ketik');
    if (t === 'kitab') this.tataKitab();
    this.muat(); if (!this.beralih) this.fokus(this.s[t]);
  }
  private fokus(f: HTMLElement) {
    (f.querySelector<HTMLElement>('input[type=radio]:checked') ?? f.querySelector<HTMLElement>('.utama, .main') ?? f.querySelector<HTMLElement>('[aria-current=true]') ?? f.querySelector<HTMLElement>('input') ?? f.querySelector<HTMLElement>('button'))?.focus({ preventScroll: true });
  }
  /** Menu tidak pernah digulir: isi yang masih kebesaran di layar kecil dikecilkan sampai utuh dalam satu layar. */
  private muat() {
    if (this.top === 'pilih') return;
    const f = this.top && this.s[this.top], kitab = this.top === 'kitab';
    const isi = f && f.querySelector<HTMLElement>(kitab ? '.serat' : '.dalam, .kiri, .hasil, .rincianPeti, .cakep');
    if (!f || !isi) return;
    const g = getComputedStyle(f), jarak = getComputedStyle(isi);
    const ruang = f.clientHeight - parseFloat(g.paddingTop) - parseFloat(g.paddingBottom)
      - (kitab ? parseFloat(jarak.marginTop) + parseFloat(jarak.marginBottom) : 0);
    const cukup = (z: number) => { isi.style.zoom = z === 1 ? '' : z.toFixed(3); const r = isi.getBoundingClientRect(); return (layar.putar ? r.width : r.height) <= ruang + 1; };
    if (!cukup(1)) { let muat = 0.6, lebih = 1; for (let i = 0; i < 6; i++) { const z = (muat + lebih) / 2; if (cukup(z)) muat = z; else lebih = z; } cukup(muat); } if (this.top === 'akhir') this.gantung();
  }
  /** Tali tiap gong diulur persis sampai palang, di ukuran layar mana pun. */
  private gantung() {
    const p = this.s.akhir.querySelector('.sisik')?.getBoundingClientRect(); if (!p) return; for (const g of this.s.akhir.querySelectorAll('.gong')) { const r = g.getBoundingClientRect(), [, y] = arah(r.left + r.width / 2 - p.left - p.width / 2, r.top + r.height / 2 - p.top - p.height / 2); ulurTali(g, y / (r.width / 208)); }
  }
  /** Tutup akses ke adegan lama dan baru sampai kipas selesai melipat. */
  adegan(fn: () => void) {
    if (this.beralih) return;
    const k = this.kayonEl;
    k.className = 'buka'; k.showModal(); this.input.kunci(true); this.host.kipas();
    const tutup = () => {
      k.close(); k.className = ''; this.input.kunci(false);
      if (this.top) this.fokus(this.s[this.top]);
    };
    setTimeout(() => {
      try { fn(); } catch (err) { tutup(); throw err; }
      const mulai = performance.now(); let lalu = mulai, lancar = -2;
      // Gambar pertama sebuah adegan berat. Kipas baru dilipat sesudah tiga frame berturut-turut lancar, supaya sapuannya tidak melompat.
      const tunggu = (n: number) => {
        lancar = n - lalu < 36 ? lancar + 1 : Math.min(lancar, 0); lalu = n;
        if (lancar < 3 && n - mulai < 1600) { requestAnimationFrame(tunggu); return; }
        k.className = 'lipat'; this.host.kipas(); setTimeout(tutup, 640);
      };
      requestAnimationFrame(tunggu);
    }, 440);
  }
  get beralih() { return this.kayonEl.open; }

  private nav(a: 'up' | 'down' | 'left' | 'right' | 'ok' | 'back') {
    const s = this.top && this.s[this.top]; if (!s) return; if (a === 'back') { if (this.top === 'dialog') this.host.advance(); else if (this.top === 'peti') this.terusPeti(); else if (this.top === 'penobatan') this.terusNobat(); else if (this.top === 'jeda') this.host.resume(); else this.back(); return; }
    const cur = document.activeElement as HTMLElement | null; if (a === 'ok') { if (this.top === 'dialog') this.host.advance(); else if (this.top === 'pilih' && cur?.matches('input')) this.q<HTMLButtonElement>('[data-a=mulai]', s).click(); else cur?.click(); return; }
    if (cur instanceof HTMLInputElement && cur.type === 'range' && (a === 'left' || a === 'right')) { cur.valueAsNumber += a === 'left' ? -10 : 10; cur.dispatchEvent(new Event('input', { bubbles: true })); return; }
    const list = [...s.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled)')].filter(e => e.getClientRects().length > 0), n = this.tetangga(list, cur, a); n?.focus({ preventScroll: true }); if (n instanceof HTMLInputElement && n.type === 'radio') n.click(); else if (n?.matches('[data-a=entri], [data-a=cara-isi], [data-a=pilah]')) this.act(n.dataset.a!, n);
  }
  /** Tombol terdekat ke arah yang ditekan; di ujung, kembali ke sisi seberang menurut urutan baca. */
  private tetangga(list: HTMLElement[], cur: HTMLElement | null, a: 'up' | 'down' | 'left' | 'right') {
    const maju = a === 'down' || a === 'right' ? 1 : -1, i = cur ? list.indexOf(cur) : -1; if (i < 0) return list[0]; const mendatar = a === 'left' || a === 'right', c = cur!.getBoundingClientRect(); let n: HTMLElement | undefined, dekat = Infinity;
    for (const e of list) { if (e === cur) continue; const r = e.getBoundingClientRect(), [x, y] = arah(r.left + r.width / 2 - c.left - c.width / 2, r.top + r.height / 2 - c.top - c.height / 2), u = (mendatar ? x : y) * maju, v = Math.abs(mendatar ? y : x); if (u > 6 && u + v * 0.8 < dekat && (!mendatar || v < 30)) { dekat = u + v * 0.8; n = e; } }
    return n ?? (mendatar ? cur! : list[maju > 0 ? 0 : list.length - 1]);
  }
  private act(a: string, b: HTMLElement) {
    const h = this.host, id = b.dataset.id; if (a === 'pilih' || a === 'kitab' || a === 'cara' || a === 'atur' || a === 'bekal') this.push(a); else if (a === 'kelopak') { this.kelopak = Number(id); this.bekal(); } else if (a === 'pasang') { const n = Number(id) as AjianId; if (h.ajian().includes(n)) { h.pasang(this.kelopak, n); this.s.akhir.querySelector('.rebutAji .balik')?.remove(); } this.sorot = n; this.bekal(); } else if (a === 'pilah') this.pilah(id!); else if (a === 'kembali') this.back(); else if (a === 'mulai') h.start(); else if (a === 'lanjut') h.resume(); else if (a === 'ulang') h.retry(); else if (a === 'keluar') h.quit();
    else if (a === 'maju') h.advance(); else if (a === 'terus') this.terusPeti(); else if (a === 'dirikan') h.dirikan(); else if (a === 'terusNobat') this.terusNobat(); else if (a === 'usaiNobat') this.usaiNobat(); else if (a === 'gelanggang') h.next('gelanggang'); else if (a === 'lewati') h.skip(); else if (a === 'babak') h.next(id as StageId); else if (a === 'entri') this.kitab(id!); else if (a === 'cara-isi') this.cara(id!); else if (a === 'jeda') this.input.onPause();
    else if (a === 'babak-mundur' || a === 'babak-maju') {
      if (b.getAttribute('aria-disabled') !== 'true') {
        this.halamanBabak += a === 'babak-maju' ? 1 : -1;
        this.tataBabak();
      }
    } else if (a === 'kitab-mundur' || a === 'kitab-maju') {
      const daftar = this.q<HTMLElement>('.daftar', this.s.kitab);
      if (b.getAttribute('aria-disabled') !== 'true') this.pilah(daftar.dataset.b!, this.halamanKitab + (a === 'kitab-maju' ? 1 : -1));
    }
  }
  /** Siapa yang sedang berdiri di teras, dan pusaka yang digenggamnya (atau gelarnya sesudah tamat). */
  private namaWira() {
    const h = this.host, r = this.q('.namaWira', this.s.judul), c = this.q<HTMLCanvasElement>('canvas', r), [a, b] = r.querySelectorAll('p span'); c.setAttribute('aria-label', `Penjaga: ${PENJAGA[h.hero]}`); a!.textContent = AKSARA_PENJAGA[h.hero]; b!.textContent = h.busana ? GELAR : PUSAKA[genggaman(h.pusaka)].name; lukisNama(c, h.hero);
  }
  private title() { const c = this.host.canContinue(), k = this.q('.kipas', this.s.judul); k.innerHTML = (c ? lem(`<span>Lanjutkan<small>${c}</small></span>`, 'ulang', { main: true }) + lem('Pilih babak', 'pilih', { ket: 'Pilih babak dan penjaga' }) : lem('Mulai', 'pilih', { main: true, ket: 'Mulai, pilih penjaga' })) + lem('Kitab', 'kitab') + lem('Cara main', 'cara') + lem('Setelan', 'atur'); [...k.children].forEach((e, i, a) => (e as HTMLElement).style.setProperty('--r', `${i - (a.length - 1) / 2}`)); }

  private build() {
    const s = this.s, h = this.host, v = h.settings, K = (x: string) => `<span class="utuh">${x.split(' ').map((k) => `<kbd>${k}</kbd>`).join(' ')}</span>`, ck = (b: boolean) => (b ? ' checked' : ''), G = (g: Gerak) => this.ikon(g);
    s.muat.innerHTML = `<canvas class="adegan" aria-hidden="true"></canvas><canvas class="logo" role="img" aria-label="Tuah, Pusaka Nusantara"></canvas><p role="status">Membuka gerbang</p><span class="versi gores">v${version}</span>`;
    s.judul.innerHTML = `<h1><canvas class="logo" role="img" aria-label="Tuah, Pusaka Nusantara"></canvas></h1><nav class="kipas" aria-label="Menu utama"></nav><div class="namaWira"><canvas role="img"></canvas><p class="gores"><span class="jawa" aria-hidden="true"></span><span></span></p></div><p class="versi gores">v${version}</p>`; s.judul.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') (e.target as HTMLElement).closest<HTMLElement>('.lempir')?.focus({ preventScroll: true }); });
    s.pilih.innerHTML = `<div class="panggung"><canvas aria-hidden="true"></canvas><fieldset><legend>Penjaga</legend>${HEROES.map((id) => `<label><input type="radio" name="hero" value="${id}"${ck(h.hero === id)}><span>${PENJAGA[id]}</span></label>`).join('')}</fieldset></div><h2>Siapa yang masuk?</h2><div class="kanan">${cakep(`<fieldset id="daftarBabak"><legend>Babak</legend>${Object.values(STAGES).map((st, i) => `<label class="lempir babak"><input type="radio" name="babak" value="${st.id}"${ck(h.stage === st.id)}><span class="jawa" aria-hidden="true" data-n="${i + 1}">${AKSARA[st.id]}</span><span><b>${st.name}</b><small data-s="${st.id}"></small></span><em>${st.boss ? `<canvas width="240" height="92" role="img" data-p="${st.id}"></canvas>` : ''}<span data-r="${st.id}"></span></em></label>`).join('')}</fieldset>
      <nav class="navigasiBabak" aria-label="Halaman babak" hidden>
        <button data-a="babak-mundur" aria-label="Halaman babak sebelumnya" aria-controls="daftarBabak">‹</button>
        <p role="status"></p>
        <button data-a="babak-maju" aria-label="Halaman babak berikutnya" aria-controls="daftarBabak">›</button>
      </nav>
      <p class="tujuan"></p>${kaki(lem('Kembali', 'kembali'), lem('Ajian', 'bekal', { cls: 'bekalBtn', ket: 'Atur ajian yang dibawa' }), lem('Mulai', 'mulai', { main: true }))}`)}</div>`;
    s.pilih.addEventListener('change', (e) => { const i = e.target as HTMLInputElement; if (i.name === 'hero') h.hero = i.value as HeroId; else h.stage = i.value as StageId; h.tap(); h.changed(); this.records(i.name === 'babak'); }); this.kelir = this.q('canvas', s.pilih); for (const id of HEROES) this.heroes.push({ a: new Actor(id), id, on: 0 });
    const lembar = (e: HTMLElement, isi: string, cls = '') => { e.className += ' lembaran'; e.innerHTML = `<div class="dalam ${cls}">${isi}</div>`; }, halaman = gulung('<div class="halaman"></div>');
    lembar(s.kitab, `
      <nav class="indeksKitab" aria-label="Daftar isi Kitab Pusaka">
        <header class="judulKitab">
          <h2>Kitab Pusaka</h2>
          <button class="balik" data-a="kembali">Kembali</button>
        </header>
        <div class="pilah" role="group" aria-label="Bagian kitab">
          ${BAGIAN.map((b) => `<button data-a="pilah" data-id="${b}" aria-controls="daftarKitab">${b}</button>`).join('')}
        </div>
        <div class="daftar" id="daftarKitab"></div>
        <div class="navigasiKitab">
          <button data-a="kitab-mundur" aria-label="Halaman sebelumnya" aria-controls="daftarKitab"><i aria-hidden="true"></i></button>
          <p class="rentangKitab" aria-live="polite"></p>
          <button data-a="kitab-maju" aria-label="Halaman berikutnya" aria-controls="daftarKitab"><i aria-hidden="true"></i></button>
        </div>
      </nav>` + gulung('<article class="halaman" aria-labelledby="judulEntri"></article>'));
    this.pilah('Pusaka');
    const tik = (...x: string[]) => x.join(' '), baris = (i: 1 | 2 | 3) => `<dl class="gerak">${([
      ['Berjalan', tik(K('A D'), 'atau panah'), 'Tuas kiri', 'Tuas di kiri'], ['Tebasan, empat beruntun', tik(K('J'), 'atau', K('Z')), 'X', G('serang')], ['Lompat, bisa dua kali', tik(K('Spasi') + ',', K('K'), 'atau', K('X')), 'A', G('lompat')], ['Menunduk', tik(K('S'), 'atau panah bawah'), 'Bawah', 'Tuas ke bawah'], ['Berguling, di udara melesat', tik(K('L C'), 'atau Shift'), 'B', G('hindar')], ['Sapuan kaki', tik(K('S'), '+', K('J')), 'Bawah + X', `Tuas ke bawah + ${G('serang')}`],
      ['Angkat musuh', tik(K('H'), 'atau', K('W'), '+', K('J')), 'Atas + X', `Tuas ke atas + ${G('serang')}`], ['Hunjam dari udara', tik(K('S'), '+', K('J')), 'Bawah + X', `Tuas ke bawah + ${G('serang')}`], ['Ganti pusaka', K('Q'), 'Y', G('ganti')], ['Ajian', tik(K('1 2 3 4'), 'atau', K('U I O P')), 'Tahan LB, lalu X A B Y', 'Sentuh kelopaknya'], ['Naik atau turun kuda', K('5'), 'RT', 'Ikon kuda'], [i === 1 ? 'Jeda, bisukan, layar penuh' : 'Jeda', K('Esc M F'), 'Start', 'Tombol di kanan atas']] as string[][]).map((r) => `<div><dt>${r[0]}</dt><dd>${r[i]}</dd></div>`).join('')}</dl>`;
    const kombo = (i: 0 | 1 | 2) => { const J = [K('J'), 'X', G('serang')][i]!, turun = [K('S'), 'Bawah', 'Tuas ke bawah'][i]!, naik = [K('W'), 'Atas', 'Tuas ke atas'][i]!; return `<dl class="gerak kombonya">${[
      ['Puting Beliung', `${J} ${J}, lalu ${turun} + ${J}`, 'Dua putaran di tanah, kena depan dan belakang.'], ['Sundul Langit', `${J} ${J} ${J}, lalu ${naik} + ${J}`, 'Kau ikut naik bersama musuh yang terangkat.'], ['Kitiran', `Di udara: ${naik} + ${J}`, 'Tiga putaran, sekali tiap lompatan.'], ['Tebas Purnama', `Tahan ${J}, lepas saat bulannya penuh`, 'Sabit cahaya melesat ke depan.'],
      ['Terjang', `${[K('L'), 'B', G('hindar')][i]}, lalu ${J}`, 'Tusukan panjang keluar dari gulingan.'], ['Hunjam', `Di udara: ${turun} + ${J}`, 'Jatuh dengan bilah di depan.']].map(([n, d, k]) => `<div><dt>${n}</dt><dd>${d}<small>${k}</small></dd></div>`).join('')}</dl>`; };
    this.isiCara = { 'kombo-keys': kombo(0), 'kombo-pad': kombo(1), 'kombo-touch': kombo(2), ketik: baris(1), gamepad: baris(2), sentuh: baris(3), siasat: `<ul class="siasat"><li><b>Kelopak ajian</b> menyala saat tenaga cukup. Tebas musuh untuk mengisinya.</li><li><b>Punggawa</b> berdiri di lingkaran emas dan menjaga satu ajian. <b>Tokoh</b> menjaga satu lagi, bersama pusakanya.</li><li><b>Tokoh yang ditebas terus akan menangkis</b> lalu membalas. Tahan dirimu, serang dari belakang, atau remukkan dengan Brajamusti.</li><li><b>Pacu Kuda</b> terbuka setelah Sutawijaya kalah. Gunakan ${PACU.cost} tenaga untuk berkuda dan menebas selama ${PACU.duration} detik.</li><li><b>Pancasona</b> membangkitkanmu sekali saat titik hijau menyala.</li><li><b>Kendi ramuan</b> hanya ada satu, menjelang tiap tokoh. Lewati untuk memulihkan ${RAMUAN.hp} nyawa.</li><li><b>Berguling</b> sesaat sebelum kena memperlambat waktu. <b>Menunduk</b> menghindari tusukan.</li></ul>` };
    lembar(s.cara, cakep([['ketik', 'Papan ketik'], ['gamepad', 'Gamepad'], ['sentuh', 'Layar sentuh'], ['kombo', 'Kombo'], ['siasat', 'Siasat']].map(([id, n]) => lem(n!, 'cara-isi', { id })).join(''), kepala('Cara main')) + halaman);
    lembar(s.atur, `<div class="papan">${kepala('Setelan')}</div>` + gulung(`<div class="halaman atur">${([['music', 'Musik'], ['sfx', 'Efek pertarungan'], ['voice', 'Suara tokoh']] as const).map(([k, n]) => `<label>${n}<input type="range" min="0" max="100" step="5" name="${k}" value="${v.vol[k] * 100}"></label>`).join('')}${([['muted', 'Bisukan semua', v.muted], ['shake', 'Guncangan layar', v.shake], ['flash', 'Kilat hantaman', v.flash], ...(bisaPenuh ? [['penuh', 'Layar penuh', penuh()] as const] : [])] as const).map(([k, n, on]) => `<label class="pilihan">${n}<input type="checkbox" name="${k}"${ck(on)}></label>`).join('')}</div>`), 'satu');
    s.atur.addEventListener('input', (e) => { const i = e.target as HTMLInputElement; if (i.name === 'penuh') { void layarPenuh(i.checked); return; } if (i.type === 'range') v.vol[i.name as keyof Volumes] = i.valueAsNumber / 100; else v[i.name as 'shake' | 'flash' | 'muted'] = i.checked; h.changed(); });
    s.jeda.className += ' gelapkan'; s.jeda.innerHTML = cakep(lem('Lanjut', 'lanjut', { main: true }) + lem('Ulangi', 'ulang', { ket: 'Ulangi dari titik terakhir' }) + lem('Ajian', 'bekal') + lem('Kitab', 'kitab') + lem('Cara main', 'cara') + lem('Setelan', 'atur') + lem('Keluar', 'keluar', { ket: 'Keluar dari babak' }), 'Jeda');
    lembar(s.bekal, `<div class="cakep"><div class="papan">${kepala('Ajian yang dibawa')}</div><div class="kelopak" role="group" aria-label="Empat kelopak">${[0, 1, 2, 3].map((i) => `<button data-a="kelopak" data-id="${i}"><canvas width="160" height="160" aria-hidden="true"></canvas><b>${i + 1}</b></button>`).join('')}<i></i></div></div>` + gulung(`<div class="halaman bekalan"><div class="ajians" role="group" aria-label="Ajian">${SEMUA_AJIAN.map((n) => `<button data-a="pasang" data-id="${n}"><canvas width="112" height="112" aria-hidden="true"></canvas><span>${AJIAN[n].name}</span><b hidden></b></button>`).join('')}</div><p class="rincian" role="status"></p></div>`));
    for (const n of ['focusin', 'pointerover'] as const) s.bekal.addEventListener(n, (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-a=pasang]'); if (b && this.top === 'bekal') { this.sorot = Number(b.dataset.id) as AjianId; this.rincian(); } });
    s.dialog.innerHTML = `<div class="kotak"><canvas width="760" height="660" aria-hidden="true"></canvas>${gulung('<i class="pada jawa" aria-hidden="true">꧅</i><div class="ucap"><h3></h3><p aria-hidden="true"><span></span><span class="sisa"></span></p><div class="baca" aria-live="polite"></div></div><div class="aksi"><button data-a="lewati">Lewati</button><button class="main" data-a="maju">Lanjut</button></div>')}</div>`;
    this.amati(this.root); s.dialog.addEventListener('click', (e) => { if (!(e.target as Element).closest('button')) h.advance(); }); s.penobatan.addEventListener('click', (e) => { if (!(e.target as Element).closest('button')) this.terusNobat(); });

    this.hud.innerHTML = `<div class="tataLaga">
      <div class="diri">
        <canvas width="300" height="290" role="img"></canvas>
        <div class="data">
          ${bar('nyawa', 'Nyawa')}
          <div class="baris">
            <i class="pancer" role="img"></i>
            <div class="tenaga" role="img" aria-label="Tenaga">${'<i><i></i></i>'.repeat(4)}</div>
            <span class="angkaNyawa gores" aria-hidden="true"><b></b><small></small></span>
          </div>
          <span class="pitaNama"><span class="nama"></span></span>
          <span class="pips" hidden>${'<i></i>'.repeat(7)}</span>
        </div>
      </div>
      ${TANDING}
      <div class="bos" hidden><canvas width="300" height="290" aria-hidden="true"></canvas><div>${bar('bosbar', 'Nyawa lawan')}<b class="gores"></b></div></div>
      <div class="kendaliAtas"><button class="jedaBtn" data-a="jeda" tabindex="-1" aria-label="Jeda"><i></i></button></div>
      <div class="catatan" role="status">
        <div class="bentang"><div class="alas"></div><canvas width="132" height="132" hidden></canvas><i class="pada jawa" aria-hidden="true">꧅</i><p><b></b><span></span></p></div>
        <i class="rol"></i><i class="rol ujung"><i></i></i>
      </div>
      <div class="sisiLawan">
        ${KOMBO}
        <div class="kawung">${[1, 2, 3, 4].map((n) => `<button tabindex="-1" data-n="${n}"><canvas width="128" height="128"></canvas><span class="jedaAji gores" aria-hidden="true" hidden></span></button>`).join('')}${[1, 2, 3, 4].map((n) => `<b class="gores">${n}</b>`).join('')}<p class="umpanAjian" role="status"></p></div>
      </div>
    </div><div class="pusaka"></div>${MAJU}<div class="petunjuk" hidden></div><div class="kabar gores" aria-live="polite"></div>`;
    const pacu = el('button', 'pacu', `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 42 Q8 30 21 22 L12 26 5 23 Q9 11 23 9 L21 3 30 8 36 4 35 13 43 25 38 30 29 26 Q23 30 36 42Z" fill="currentColor" stroke="#241426" stroke-width="2"/><path d="M12 19 Q19 12 24 14 M29 15 L34 17 M30 25 L39 20 M12 38 Q16 31 22 30" stroke="#241426" stroke-linecap="round" stroke-width="2.5"/></svg><b class="gores">5</b>`);
    pacu.tabIndex = -1; pacu.hidden = true;
    pacu.addEventListener('pointerdown', e => {
      e.preventDefault();
      if (!this.input.live) return;
      this.input.press('ride'); this.input.release('ride');
    });
    this.q('.kendaliAtas').prepend(pacu);
    this.ukuran.observe(this.q('.catatan .bentang'));
    this.face = this.q('.diri canvas'); this.aji = [...this.hud.querySelectorAll<HTMLButtonElement>('.kawung button')]; this.aji.forEach((b, i) => { b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!this.input.live || b.disabled) return;
      const a = `a${(i + 1) as 1 | 2 | 3 | 4}` as const;
      this.input.press(a); this.input.release(a);
    }); });
    for (const id of ['lurus', 'gada', 'teken', 'gandring', 'candrasa', 'trisula', 'rencong', 'palapa', 'kujang', 'kaboa', 'sabdawesi', 'cakra', 'nagasasra', 'bende', 'kober', 'plered', 'pecut'] as PusakaId[]) { const c = el('canvas'); c.width = 380; c.height = 152; pusakaIcon(c, id); this.pus.set(id, c); this.q('.pusaka').append(c); } this.touch();
  }
  private touch() {
    const T = this.sentuh;
    T.innerHTML = '<div class="tuas"><i></i></div>';
    for (const [c, a, nama, teks] of [
      ['serang', 'attack', 'Serang', 'Serang'], ['lompat', 'jump', 'Lompat', 'Lompat'],
      ['hindar', 'dash', 'Berguling', 'Hindar'], ['ganti', 'swap', 'Ganti pusaka', 'Pusaka'],
    ] as const) {
      const b = el('button', c, `<canvas width="184" height="184"></canvas><span aria-hidden="true">${teks}</span>`);
      b.tabIndex = -1;
      b.setAttribute('aria-label', nama);
      T.append(b);
      let id = -1;
      b.addEventListener('pointerdown', e => {
        if (!this.input.live || id !== -1) return;
        e.preventDefault();
        id = e.pointerId;
        b.setPointerCapture(id);
        b.classList.add('ditekan');
        this.input.press(a);
      });
      const lepas = (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        id = -1;
        b.classList.remove('ditekan');
        this.input.release(a);
      };
      for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) b.addEventListener(n, lepas);
    }
    const z = this.q<HTMLElement>('.tuas', T), k = z.firstElementChild as HTMLElement; let id = -1;
    const mv = (e: PointerEvent) => {
      const r = k.getBoundingClientRect(), jari = r.width * .41;
      let [x, y] = arah((e.clientX - r.left - r.width / 2) / jari, (e.clientY - r.top - r.height / 2) / jari);
      const m = Math.max(1, Math.hypot(x, y)); x /= m; y /= m;
      k.style.setProperty('--x', `${x * r.width * .28}px`); k.style.setProperty('--y', `${y * r.width * .28}px`); this.input.stick(x, y);
    };
    z.addEventListener('pointerdown', (e) => { if (!this.input.live || id >= 0) return; e.preventDefault(); id = e.pointerId; z.setPointerCapture(id); mv(e); }); z.addEventListener('pointermove', (e) => { if (e.pointerId === id) mv(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) z.addEventListener(n, (e) => { if (e.pointerId !== id) return; id = -1; k.style.setProperty('--x', '0px'); k.style.setProperty('--y', '0px'); this.input.stick(0, 0); });
  }
  private halamanBabak = 0;
  private records(ikutPilihan = true) {
    const h = this.host, r = this.s.pilih; for (const st of Object.values(STAGES)) {
      const buka = h.terbuka(st.id), i = this.q<HTMLInputElement>(`[value=${st.id}]`, r), cv = r.querySelector<HTMLCanvasElement>(`[data-p=${st.id}]`), lalu = URUT[URUT.indexOf(st.id) - 1]; i.disabled = !buka; i.checked = h.stage === st.id;
      i.closest('label')!.classList.toggle('berikut', !buka && h.terbuka(lalu!));
      this.q(`[data-s=${st.id}]`, r).textContent = buka ? st.sub : `Tenangkan ${STAGES[lalu!].boss!.nama} dulu`; this.q(`[data-r=${st.id}]`, r).textContent = h.records[st.id] ?? '';
      if (cv && st.boss) { const p = HADIAH[st.boss.k], punya = h.pusaka.includes(p); pusakaIcon(cv, p, 0, punya ? null : '#7d5630'); cv.setAttribute('aria-label', punya ? `${PUSAKA[p].name}, sudah milikmu` : 'Pusaka yang belum direbut'); }
    }
    this.kostum(STAGES[h.stage].endless ? h.busana : undefined);
    this.q<HTMLElement>('.bekalBtn', r).hidden = h.ajian().length < 5;
    this.tataBabak(ikutPilihan);
  }
  private tataBabak(ikutPilihan = false) {
    const r = this.s.pilih, kartu = [...r.querySelectorAll<HTMLLabelElement>('.babak')], h = this.host;
    const dipilih = kartu.findIndex(k => !!k.querySelector(':checked'));
    const perHalaman = layar.W <= 740 || layar.H <= 430 ? 6 : kartu.length;
    if (ikutPilihan) this.halamanBabak = Math.floor(Math.max(0, dipilih) / perHalaman);
    const awal = this.halamanBabak * perHalaman, akhir = Math.min(awal + perHalaman, kartu.length);
    r.classList.toggle('berhalaman', perHalaman < kartu.length);
    kartu.forEach((k, i) => { k.hidden = i < awal || i >= akhir; });
    const nav = this.q<HTMLElement>('.navigasiBabak', r);
    nav.hidden = perHalaman === kartu.length;
    this.q('p', nav).textContent = `${awal + 1}–${akhir} dari ${kartu.length}`;
    this.q('[data-a=babak-mundur]', nav).setAttribute('aria-disabled', String(awal === 0));
    this.q('[data-a=babak-maju]', nav).setAttribute('aria-disabled', String(akhir === kartu.length));
    const st = STAGES[h.stage], gelar = h.records[st.id], adaPilihan = dipilih >= awal && dipilih < akhir;
    this.q('.tujuan', r).innerHTML = adaPilihan ? `<b>${st.name}</b> ${st.sub}${gelar ? `. Gelar: ${gelar}` : ''}` : 'Pilih babak di halaman ini untuk memulai.';
    const mulai = this.q<HTMLButtonElement>('[data-a=mulai]', r);
    mulai.disabled = !adaPilihan;
    mulai.setAttribute('aria-label', adaPilihan ? `Mulai ${st.name}` : 'Mulai');
  }

  // ───────────── gambar tombol
  /** Tombol sentuh sebagai gambar di tengah kalimat. Isinya dilukis `gambarTombol`. */
  ikon(g: Gerak) { return `<canvas class="ik" width="88" height="88" data-g="${g}" role="img" aria-label="${{ serang: 'Serang', lompat: 'Lompat', hindar: 'Berguling', ganti: 'Ganti pusaka' }[g]}"></canvas>`; }
  gambarTombol(r: Element) { for (const c of r.querySelectorAll<HTMLCanvasElement>('[data-g]')) { const o = this.lukis(c.dataset.g as Gerak), k = c.getContext('2d')!; k.clearRect(0, 0, 88, 88); k.drawImage(o, 0, 0, 88, 88); } }
  /** Lukisan disimpan per pusaka dan penjaga, supaya menukar pusaka di tengah laga tidak menggambar ulang. */
  lukis(g: Gerak): HTMLCanvasElement { const w = g === 'ganti' ? this.berikut : this.pegang, k = g + (g === 'serang' || g === 'ganti' ? w : this.host.hero); let c = this.gambar.get(k); if (!c) { c = el('canvas'); c.width = c.height = 184; gerakIcon(c, g, w, this.host.hero); this.gambar.set(k, c); } return c; }
  private berikut: PusakaId = 'lurus';
  private tombol() { for (const g of ['serang', 'lompat', 'hindar', 'ganti'] as Gerak[]) { const c = this.q<HTMLCanvasElement>(`.${g} canvas`, this.sentuh), k = c.getContext('2d')!; k.clearRect(0, 0, 184, 184); k.drawImage(this.lukis(g), 0, 0); } }

  // ───────────── catatan
  catat(...n: Catatan[]) { this.antre.push(...n); }
  /** Percakapan dan babak baru membatalkan catatan yang belum sempat tampil. */
  hapusCatatan() { this.antre = []; this.catT = 0; this.q('.catatan').classList.remove('tampil'); }
  private jalankanCatatan(dt: number) {
    const e = this.q('.catatan'); if (this.catT > 0) { this.catT -= dt; if (this.catT <= 0.5) e.classList.remove('tampil'); return; } if (performance.now() < this.kabarSampai || !this.antre.length) return;
    const n = this.antre.shift()!, c = this.q<HTMLCanvasElement>('canvas', e); this.q('b', e).textContent = n.judul ?? ''; this.q('span', e).textContent = n.teks; e.classList.toggle('narasi', !n.judul); c.hidden = !(n.pusaka || n.ajian);
    c.width = n.pusaka ? 240 : 132; if (n.pusaka) pusakaIcon(c, n.pusaka); else if (n.ajian) ajianIcon(c, n.ajian, '#6b201b'); e.classList.add('tampil'); const d = n.suara ? this.host.suara(n.suara) : 0; this.catT = d ? d + 0.8 : 2.6 + (n.teks.length + (n.judul?.length ?? 0)) * 0.05;
  }
  /** Gambar ulang lontar sesudah teks terbungkus atau ukuran layar berubah. */
  private gulungCatatan(b: HTMLElement) {
    const e = b.parentElement!, w = b.offsetWidth, h = b.offsetHeight;
    if (!w || !h) return;
    this.q('.alas', e).innerHTML = lembarGulung(w, h); const g = poros(h); this.q('.rol', e).innerHTML = g; this.q('.ujung i', e).innerHTML = g;
  }

  // ───────────── lembar bacaan
  private isiCara: Record<string, string> = {};
  private halamanKitab = 0;
  private entriPerHalaman = 0;
  private buka(r: HTMLElement, id: string, isi: string) { const h = this.q<HTMLElement>('.halaman', r); h.innerHTML = isi; for (const b of r.querySelectorAll<HTMLElement>('[data-id]')) b.setAttribute('aria-current', String(b.dataset.id === id)); return h; }
  private kitab(id: string) {
    const e = entry(id), h = this.buka(this.s.kitab, id, `
      <header class="kepalaHalaman">
        <div class="judulHalaman"><span class="dasar">${e.basis}</span><h3 id="judulEntri">${e.name}</h3></div>
        <div class="gambarHalaman"><canvas aria-hidden="true"></canvas></div>
      </header>
      <p class="isiNaskah">${e.text}</p>
      <aside class="catatanKitab"><h4>Di dalam gim</h4><p>${e.play}</p></aside>
      <p class="sumber"><span>Sumber</span> ${e.source}</p>`);
    gambarKitab(this.q('canvas', h), e);
    this.muat();
  }
  private cara(id: string) { this.gambarTombol(this.buka(this.s.cara, id, this.isiCara[id === 'kombo' ? `kombo-${this.input.device}` : id]!)); this.muat(); }
  private tataKitab() {
    const daftar = this.q<HTMLElement>('.daftar', this.s.kitab), aktif = this.q<HTMLElement>('[aria-current=true]', daftar);
    const fokus = daftar.contains(document.activeElement);
    this.pilah(daftar.dataset.b!, this.halamanKitab, aktif.dataset.id);
    if (fokus && !aktif.isConnected) this.q<HTMLElement>('[aria-current=true]', daftar).focus({ preventScroll: true });
  }
  private pilah(bagian: string, halaman = 0, id?: string) {
    const r = this.s.kitab, daftar = this.q<HTMLElement>('.daftar', r);
    const perHalaman = layar.H < 290 ? 2 : layar.H < 350 ? 4 : layar.H < 430 ? 6 : layar.H <= 560 ? 8 : 10;
    if (daftar.dataset.b === bagian && this.halamanKitab === halaman && this.entriPerHalaman === perHalaman) return;
    const isi = KITAB.filter((k) => bagianKitab(k) === bagian);
    if (id) halaman = Math.floor(isi.findIndex((k) => k.id === id) / perHalaman);
    const awal = halaman * perHalaman, akhir = Math.min(awal + perHalaman, isi.length);
    this.halamanKitab = halaman;
    this.entriPerHalaman = perHalaman;
    daftar.dataset.b = bagian;
    daftar.style.setProperty('--baris-entri', String(perHalaman / 2));
    for (const b of r.querySelectorAll<HTMLElement>('[data-a=pilah]')) b.setAttribute('aria-pressed', String(b.dataset.id === bagian));
    daftar.innerHTML = isi.slice(awal, akhir).map((k) => lem(k.name, 'entri', { id: k.id })).join('');
    this.q('.rentangKitab', r).textContent = `${halaman + 1} / ${Math.ceil(isi.length / perHalaman)}`;
    this.q('[data-a=kitab-mundur]', r).setAttribute('aria-disabled', String(awal === 0));
    this.q('[data-a=kitab-maju]', r).setAttribute('aria-disabled', String(akhir === isi.length));
    this.kitab(id ?? isi[awal]!.id);
  }

  // ───────────── ajian yang dibawa
  private kelopak = 0; private sorot: AjianId = 1;
  private bekal() {
    const s = this.s.bekal, punya = this.host.ajian(), susun = this.input.susun; s.querySelectorAll<HTMLElement>('.kelopak button').forEach((b, i) => { const id = susun[i]!, ada = punya.includes(id); b.setAttribute('aria-pressed', String(i === this.kelopak)); b.setAttribute('aria-label', `Kelopak ${i + 1}: ${ada ? AJIAN[id].name : 'kosong'}`); const c = b.firstElementChild as HTMLCanvasElement; c.hidden = !ada; if (ada) ajianIcon(c, id, '#fff6dc', 4); });
    s.querySelectorAll<HTMLElement>('.ajians button').forEach((b) => { const id = Number(b.dataset.id) as AjianId, ada = punya.includes(id), di = ada ? susun.indexOf(id) : -1, n = this.q<HTMLElement>('b', b); b.classList.toggle('kunci', !ada); b.classList.toggle('dibawa', di >= 0); b.setAttribute('aria-disabled', String(!ada)); n.hidden = di < 0; n.textContent = String(di + 1); ajianIcon(b.firstElementChild as HTMLCanvasElement, id, '#1a1016'); }); this.rincian();
  }
  private rincian() {
    const id = this.sorot, a = AJIAN[id], ada = this.host.ajian().includes(id), di = this.input.susun.indexOf(id), asal = URUT.find((q) => ajianBabak(q).includes(id)); this.q('.rincian', this.s.bekal).innerHTML = `<b>${a.name}</b>, ${a.cost} tenaga. ${a.hint}. <i>${ada ? (di >= 0 ? `Ada di kelopak ${di + 1}.` : `Pilih untuk menaruhnya di kelopak ${this.kelopak + 1}.`) : asal ? `Belum direbut. Penjaganya ada di ${STAGES[asal].name}.` : 'Belum direbut.'}</i>`;
  }
  /** Penutup babak: gelar ada di gong ageng, tiga syaratnya di kempul. Yang terpenuhi dipukul, yang belum tetap gelap dan bisu. */
  end(dead: boolean, r: Result | null) {
    if (dead || !r) { this.penutup('Ragamu rebah', { rebah: true, wira: 'kneel' }, `<p class="pesan">Pancasona hanya menolong sekali. Bumi menunggumu di titik terakhir.</p>${kaki(lem('Judul', 'keluar', { ket: 'Kembali ke judul' }), lem('Bangkit', 'ulang', { main: true, ket: 'Bangkit dari titik terakhir' }))}`); return; }
    this.kostum(); const pulang = lem('Judul', 'keluar', { main: !r.next && !r.tamat, ket: 'Kembali ke judul' });
    this.penutup(r.tamat ? 'Medang Kamulan bebas' : 'Ingatan ini tenang', { gelar: gelar(r.rank.replace(' ', '\n'), r.aksara, `Gelar ${r.rank}`), ket: r.note, catat: r.catat, pusaka: r.hadiah && !DIKENAKAN.has(r.hadiah) ? r.hadiah : this.pegang, pukul: r.syarat.map((s) => s.ya) }, `<dl class="kempul">${r.syarat.map((s) => `<div class="sunyi">${gong(false)}<dt>${s.nama}</dt><dd${s.nilai.length > 2 ? ' class="panjang"' : ''}>${s.nilai}</dd><dd class="cap">${s.ya ? 'terpenuhi' : 'belum'}</dd></div>`).join('')}</dl>`
      + (r.ajian ? `<div class="rebutAji"><canvas width="180" height="180" aria-hidden="true"></canvas><div><h3>${AJIAN[r.ajian].name}</h3><p>Ajian baru, kini milikmu. ${AJIAN[r.ajian].hint}.</p></div>${r.muat ? '' : '<button class="balik" data-a="bekal">Pasang</button>'}</div>` : '') + (r.tamat ? kaki(pulang, lem('Naik takhta', 'dirikan', { main: true })) : r.next ? kaki(pulang, lem('Lanjut', 'babak', { main: true, id: r.next, ket: `Lanjut ke ${STAGES[r.next].name}` })) : kaki(pulang)));
    if (r.ajian) ajianIcon(this.q('.rebutAji canvas', this.s.akhir), r.ajian, '#1a1016');
  }
  // ───────────── peti pusaka: hadiah tokoh yang baru dikalahkan, lalu kesaktian yang naik karenanya
  private peti: { adegan: BukaPeti; t: number; lanjut: () => void; naik: ReturnType<typeof kenaikan>; bunyi: [number, () => void][] } | null = null;
  /** Penjaga membuka peti. Pusakanya terangkat, cahayanya menjadi helai praba baru, dan tiap angka kesaktian naik. */
  bukaPeti(id: PusakaId, tingkat: number, lanjut: () => void) {
    this.kostum(); const s = this.s.peti, h = this.host, p = PUSAKA[id], naik = kenaikan(tingkat), pct = (n: number, r: { puncak: number }) => `${(n / r.puncak * 100).toFixed(2)}%`; s.className = 'screen';
    s.innerHTML = `<canvas class="adegan" aria-hidden="true"></canvas><div class="rincianPeti"><div class="namaPusaka"><h2>${p.name}</h2><p>${p.desc}</p></div><div class="naikan"><h3>Kesaktian naik ke tingkat ${tingkat}</h3><dl>${naik.map((r, i) => `<div style="--i:${i}"><dt>${r.nama}</dt><dd class="tambah">+${r.tambah}${r.satuan}</dd><dd class="jadi">${r.dari}${r.satuan} menjadi <b>${r.jadi}${r.satuan}</b></dd><dd class="batang" aria-hidden="true"><i style="width:${pct(r.dari, r)}"></i><i class="baru" style="left:${pct(r.dari, r)};width:${pct(r.jadi - r.dari, r)}"></i></dd></div>`).join('')}</dl></div>${kaki(lem('Lanjut', 'terus', { main: true }))}</div>`;
    this.peti = { adegan: new BukaPeti(id, tingkat, TOKOH.length, h.settings.flash), t: 0, lanjut, naik, bunyi: [[0.3, () => h.bunyi('tap', 0, 1, 0.6)], [SAAT.buka, () => { h.bunyi('batu', 0, 0.45, 1.3); h.bunyi('revive', 0, 0.8); }], [SAAT.nama - 0.1, () => h.bunyi(BUNYI[id], 0, 0.8)], [SAAT.alir, () => h.bunyi('dash', 0, 0.8, 0.7)], [SAAT.helai, () => h.pukul(-0.3, 1, 1.05)], ...naik.map((_, i): [number, () => void] => [SAAT.angka + 0.15 + i * 0.22, () => h.pukul(0.3, 0.3, 1.6 + i * 0.22)])] };
    this.set('peti'); if (tenang) this.usaiPeti();
  }
  /** Tekanan pertama menuntaskan geraknya, tekanan berikutnya melanjutkan. */
  terusPeti() { const p = this.peti; if (!p) return; if (p.t < SAAT.usai) { this.usaiPeti(); return; } this.peti = null; p.lanjut(); }
  private usaiPeti() { const p = this.peti!; if (p.bunyi.length && !tenang) this.host.pukul(-0.3, 1, 1.05); p.bunyi = []; p.t = SAAT.usai; this.s.peti.classList.add('nama', 'angka', 'usai'); }
  private adeganPeti(dt: number) {
    const p = this.peti, s = this.s.peti, cv = s.querySelector<HTMLCanvasElement>('.adegan'); if (!p || !cv?.clientWidth) return; if (!tenang) p.t += dt; while (p.bunyi.length && p.t >= p.bunyi[0]![0]) p.bunyi.shift()![1]();
    s.classList.toggle('nama', p.t >= SAAT.nama); s.classList.toggle('angka', p.t >= SAAT.angka); const isi = this.q<HTMLElement>('.rincianPeti', s), ruang = isi.offsetLeft * (parseFloat(isi.style.zoom) || 1);
    p.adegan.gambar(cv, cv.clientWidth, cv.clientHeight, ruang, p.t, tenang ? 1 / 60 : dt, this.heroes.find((h) => h.id === this.host.hero)!.a);
  }
  // ───────────── pendirian kerajaan
  private nobat: { adegan: Penobatan; t: number; i: number; baris: Line[]; bunyi: [number, () => void][] } | null = null;
  /** Akhir cerita: kain Aji Saka menjadi tanah, kota tumbuh di atasnya, lalu penjaga dinobatkan. */
  penobatan(baris: Line[]) {
    const s = this.s.penobatan, h = this.host, nama = PENJAGA[h.hero], sebut = h.hero === 'anjani' ? 'Ratu' : 'Prabu'; s.className = 'screen narasi';
    s.innerHTML = `<canvas class="adegan" aria-hidden="true"></canvas><div class="takhta"><h2 class="gores">Kerajaan Tuah</h2><p class="gores"><span class="jawa" aria-hidden="true">ꦏꦿꦠꦺꦴꦤ꧀ꦠꦸꦮꦃ</span>${sebut} ${nama}, Sakti Mandraguna</p></div><div class="kotak">${gulung('<i class="pada jawa" aria-hidden="true">꧅</i><div class="ucap"><p aria-hidden="true"><span></span><span class="sisa"></span></p><div class="baca" aria-live="polite"></div></div><div class="aksi"><button data-a="usaiNobat">Lewati</button><button class="main" data-a="terusNobat">Lanjut</button></div>')}</div>${kaki(lem('Judul', 'keluar', { ket: 'Kembali ke judul' }), lem('Gelanggang', 'gelanggang', { main: true, ket: 'Masuk Gelanggang Tanpa Akhir' }))}`;
    this.amati(s); this.nobat = { adegan: new Penobatan(h.hero, h.settings.flash), t: 0, i: -1, baris, bunyi: [[0.7, () => h.bunyi('dash', -0.4, 0.9, 0.6)], ...[0, 0.7, 1.4, 2.1, 2.8, 3.5].map((d, i): [number, () => void] => [BABAK[1] + 0.3 + d, () => h.bunyi('batu', i % 2 ? 0.4 : -0.4, 0.6, 0.85 + i * 0.06)]), [BABAK[2] + 1.5, () => { h.bunyi('revive', 0, 0.8); h.bunyi('shield', 0, 0.7); }], [BABAK[2] + 1.7, () => h.pukul(0, 1, 0.92)]] };
    this.set('penobatan'); this.barisNobat(0);
  }
  private barisNobat(i: number) { const n = this.nobat!; n.i = i; this.shown = 0; this.line = n.baris[i]!; this.q('.baca', this.s.penobatan).textContent = this.line.text; this.host.suara(`pendirian-${i}`); if (tenang) n.t = (BABAK[i + 1] ?? USAI) - 0.05; }
  /** Tekanan pertama menampilkan kalimat utuh, berikutnya pindah ke bagian sesudahnya. */
  terusNobat() { const n = this.nobat; if (!n || n.t >= USAI) return; if (!tenang && this.shown < this.line!.text.length) { this.shown = 1e4; return; } if (n.i < BABAK.length - 1) { n.t = BABAK[n.i + 1]!; n.bunyi = n.bunyi.filter(([a]) => a >= n.t); this.barisNobat(n.i + 1); } else this.usaiNobat(); }
  private usaiNobat() { const n = this.nobat!; if (n.t < USAI) { if (n.bunyi.length) this.host.pukul(0, 1, 0.92); n.bunyi = []; n.t = USAI; } this.s.penobatan.classList.add('usai'); this.muat(); this.q<HTMLElement>('.utama', this.s.penobatan).focus({ preventScroll: true }); }
  private adeganNobat(dt: number) {
    const n = this.nobat, s = this.s.penobatan, cv = s.querySelector<HTMLCanvasElement>('.adegan'); if (!n || !cv?.clientWidth) return; const usai = s.classList.contains('usai'); if (!tenang) n.t += dt; while (n.bunyi.length && n.t >= n.bunyi[0]![0]) n.bunyi.shift()![1]();
    if (!usai) { const l = this.line!; if (n.i < BABAK.length - 1 && n.t >= BABAK[n.i + 1]! && !tenang) this.barisNobat(n.i + 1); else if (n.t >= USAI) this.usaiNobat(); this.shown = Math.min(l.text.length, tenang ? 1e4 : this.shown + dt * 46); this.tulis(Math.floor(this.shown), s); }
    n.adegan.gambar(cv, cv.clientWidth, cv.clientHeight, usai ? 0 : cv.clientHeight - this.q<HTMLElement>('.kotak', s).offsetTop, n.t, tenang ? 1 / 60 : dt);
  }
  endless(n: number, best: number) {
    this.kostum(this.host.busana);
    this.penutup('Kau rebah', { gelar: gelar(`${n}`, 'ꦒꦼꦭꦺꦴꦩ꧀ꦧꦁ', `Gelombang ${n}`), ket: `Rebah di gelombang ${n}.`, rebah: n < best, wira: 'kneel', pukul: [] }, `<p class="pesan">${n >= best ? 'Ini gelombang terjauhmu.' : `Terjauhmu masih gelombang ${best}.`}</p>${kaki(lem('Judul', 'keluar', { ket: 'Kembali ke judul' }), lem('Ulangi', 'mulai', { main: true, ket: 'Ulangi gelanggang' }))}`);
  }
  private wira = { t: 0, anim: 'idle', nanti: '', pusaka: 'lurus' as PusakaId, sedih: false }; private pentas = 0;
  private penutup(judul: string, o: { gelar?: string; ket?: string; catat?: string; rebah?: boolean; wira?: string; pusaka?: PusakaId; pukul?: boolean[] }, isi: string) {
    const s = this.s.akhir, id = ++this.pentas, nanti = (ms: number, f: () => void) => setTimeout(() => { if (id === this.pentas && this.top === 'akhir') f(); }, tenang ? 0 : ms); s.className = `screen${o.rebah ? ' rebah' : ''}`;
    s.innerHTML = `<div class="sinar"></div>${gayor(judul)}<div class="ageng sunyi">${gong(true)}<i class="kilau"></i><i class="gema"></i><i class="gema"></i></div><canvas class="wira" aria-hidden="true"></canvas>${o.gelar ?? ''}${o.ket ? `<p class="ket">${o.ket}${o.catat ? `<small>${o.catat}</small>` : ''}</p>` : ''}<div class="hasil">${isi}</div>`;
    this.wira = { t: 0, anim: o.wira ?? 'idle', nanti: o.wira ?? (bertangkai(o.pusaka) ? 'tegak' : 'menang'), pusaka: o.pusaka ?? this.pegang, sedih: !!o.wira }; this.set('akhir'); if (!o.pukul) return;
    const kempul = [...s.querySelectorAll<HTMLElement>('.kempul > div')], bunyi = (e: Element, x: number, gain: number, laju: number) => { e.classList.remove('sunyi'); e.classList.add('dipukul'); if (!tenang || laju < 1) this.host.pukul(x, gain, laju); };
    o.pukul.forEach((ya, i) => { if (ya) nanti(420 + i * 330, () => bunyi(kempul[i]!, 0.1 + i * 0.25, 0.42, 1.7 + i * 0.24)); });
    nanti(520 + o.pukul.length * 330, () => { s.classList.add('tampil'); this.wira.anim = this.wira.nanti; this.wira.t = 0; if (!o.rebah) bunyi(this.q('.ageng', s), -0.2, 1, 0.92); });
  }

  // ───────────── percakapan
  private line: Line | null = null; private shown = 0;
  say(l: Line) { const d = this.s.dialog; this.line = l; this.shown = 0; d.classList.toggle('narasi', l.who === 'narator'); d.classList.toggle('lawan', l.who !== 'hero' && l.who !== 'narator'); this.q('h3', d).textContent = l.who === 'hero' ? PENJAGA[this.host.hero] : SPEAKER[l.who]; this.tulis(0); this.q('.baca', d).textContent = l.text; if (this.top !== 'dialog') this.set('dialog'); }
  private ukuran = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      const e = target as HTMLElement;
      if (e.classList.contains('bentang')) this.gulungCatatan(e);
      else this.bentang(e);
    }
  });
  private amati(r: Element) { r.querySelectorAll('.helai').forEach((h) => this.ukuran.observe(h)); }
  /** Lontar gulung digambar ulang tiap ukurannya berubah, jadi garis tintanya tidak pernah melar. */
  private bentang(h: HTMLElement) { const w = h.offsetWidth; if (!w) return; h.firstElementChild!.innerHTML = lembarGulung(w, h.offsetHeight); const g = poros(h.offsetHeight); h.parentElement!.querySelectorAll('.poros > i').forEach((e) => { e.innerHTML = g; }); }
  /** Sisa kalimat tetap memakan tempat, jadi baris tidak melompat saat huruf bermunculan. */
  private tulis(n: number, s = this.s.dialog) { const [a, b] = this.q('.ucap > p', s).children as unknown as [HTMLElement, HTMLElement], t = this.line!.text; if (a.textContent!.length === n && b.textContent!.length === t.length - n) return; a.textContent = t.slice(0, n); b.textContent = t.slice(n); }
  get typed() { return !this.line || this.shown >= this.line.text.length; }
  finish() { this.shown = 1e4; }
  /** Panggil tiap bingkai saat percakapan tampil. */
  talk(dt: number, level: number, look: Look) {
    const l = this.line; if (!l || this.top !== 'dialog') return; this.t += dt; if (!this.typed || this.shown > 1e3) { this.shown = Math.min(l.text.length, this.shown + dt * 46); this.tulis(Math.floor(this.shown)); } if (l.who === 'narator') return;
    const cv = this.q<HTMLCanvasElement>('canvas', this.s.dialog), c = cv.getContext('2d')!, foe = l.who !== 'hero'; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 760, 660); const [k, dy] = l.who === 'siliwangi' ? [2.12, 352] : l.who === 'cengkar' ? [2.2, 314] : [2.5, 296]; /* mahkota tinggi dan bahu lebar tetap utuh di kanvasnya */ c.translate(360, dy); c.scale(foe ? -k : k, k); drawPortrait(c, foe ? (l.who as Exclude<Who, 'narator' | 'hero'>) : this.host.hero, l.mood ?? 'calm', this.t, foe ? { ...look, keris: HADIAH[l.who as Bos] ?? 'lurus' } : look, level > 0.14 || (level === 0 && !this.typed));
  }

  // ───────────── HUD
  play(on: boolean, tenang = false) {
    this.hud.hidden = !on;
    this.sentuh.classList.toggle('diam', tenang);
    this.sentuh.hidden = !(on && this.input.device === 'touch');
    document.body.classList.toggle('pakai-sentuh', this.input.device === 'touch');
    if (!on || tenang) this.hapusUmpanAjian();
  }
  layout(x: number, y: number, w: number, h: number) {
    const batas = { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` };
    Object.assign(this.hud.style, batas); Object.assign(this.sentuh.style, batas);
    document.documentElement.style.setProperty('--u', `${Math.max(0.5, Math.min(w / 1280, h / 640))}px`);
    if (this.top === 'kitab') this.tataKitab(); if (this.top === 'pilih') this.tataBabak(true); if (this.top) this.muat(); if (this.top === 'judul' || this.top === 'muat') this.logo(); if (this.top === 'judul') this.namaWira();
  }
  private put(k: string, v: string, fn: (v: string) => void) { if (this.memo[k] !== v) { this.memo[k] = v; fn(v); } }
  news(a: string, b = '', jawa = '') { const k = this.q<HTMLElement>('.kabar'); k.classList.remove('masuk'); void k.offsetWidth; k.innerHTML = `<div class="plat">${jawa ? TEMBUS : ''}${jawa ? `<span class="jawa" aria-hidden="true">${jawa}</span>` : ''}${a}${b ? `<small>${b}</small>` : ''}</div>`; k.classList.add('masuk'); k.onanimationend = (ev) => { if (ev.target === k) k.classList.remove('masuk'); }; this.kabarSampai = performance.now() + (b ? 1700 : 1000); }
  reset() { this.memo = {}; this.lag = this.bossLag = 1; this.calm = 0; this.lawanTampil = ''; this.q<HTMLElement>('.tanding').hidden = true; this.q('.kabar').classList.remove('masuk'); this.q('.kabar').innerHTML = ''; this.kabarSampai = 0; this.hapusUmpanAjian(); this.hapusCatatan(); this.tombol(); }

  private umpanAjianT = 0;
  gagalAjian(sebab: SebabAjian) {
    const teks = {
      tenaga: 'Tenaga kurang', jeda: 'Ajian belum siap',
      tanah: 'Rapal setelah mendarat', sibuk: 'Tunggu gerakan selesai',
    }[sebab];
    const e = this.q('.umpanAjian');
    if (e.textContent !== teks) e.textContent = teks;
    this.umpanAjianT = 1.45;
  }
  hapusUmpanAjian() {
    this.umpanAjianT = 0;
    this.q('.umpanAjian').textContent = '';
  }

  update(w: World, dt: number, hint: string, go: boolean, jurus = false) {
    if ((this.input.device === 'touch') !== document.body.classList.contains('pakai-sentuh')) this.play(true);
    const p = w.p, f = Math.max(0, p.hp / p.maxHp); this.lag = Math.max(f, this.lag - dt * 0.35); this.t += dt; const X = (k: string, sel: string, v: number, r: Element) => this.put(k, v.toFixed(3), (s) => { (r.querySelector(sel) as SVGElement).style.transform = `scaleX(${s})`; });
    const me = this.q('.diri'); X('hp', '.isian', f, me); X('hpk', '.kilap', f, me); X('hpl', '.lag', this.lag, me); this.put('en', p.energy.toFixed(0), (v) => this.q('.tenaga', me).querySelectorAll<HTMLElement>(':scope > i').forEach((x, i) => { const k = Math.max(0, Math.min(1, +v / 25 - i)); x.classList.toggle('penuh', k >= 1); (x.firstChild as HTMLElement).style.transform = `scaleX(${k})`; }));
    this.put('ny', `${Math.ceil(Math.max(0, p.hp))}/${p.maxHp}`, (v) => { const [a, b] = v.split('/'); const e = this.q('.angkaNyawa', me); this.q('b', e).textContent = a!; this.q('small', e).textContent = `/${b}`; e.classList.toggle('gawat', +a! < +b! * 0.3); });
    this.put('seruan', String(w.cutin > 0), (v) => {
      const aktif = v === 'true';
      document.body.classList.toggle('seruan', aktif);
      this.hud.inert = this.sentuh.inert = aktif;
    });
    this.put('jurus', String(jurus), (v) => document.body.classList.toggle('jurus', v === 'true'));
    this.put('nm', PUSAKA[p.keris].name, (v) => { this.q('.nama').textContent = v; }); this.put('g', String(p.keris === 'gandring'), (v) => { this.q<HTMLElement>('.pips').hidden = v !== 'true'; }); this.put('sk', String(w.tingkat), (v) => this.q('canvas', me).setAttribute('aria-label', v === '0' ? 'Penjaga' : `Penjaga, kesaktian tingkat ${v}`)); this.put('h7', String(p.hits7), (v) => this.hud.querySelectorAll('.pips i').forEach((e, i) => e.classList.toggle('on', i < +v)));
    this.put('pc', String(p.pancasona), (v) => {
      const ikon = this.q<HTMLElement>('.pancer', me);
      ikon.dataset.sisa = v; ikon.title = v === '0' ? 'Pancasona sudah terpakai' : 'Pancasona masih tersedia'; ikon.setAttribute('aria-label', ikon.title);
    });
    if (this.umpanAjianT > 0 && (this.umpanAjianT -= dt) <= 0) this.hapusUmpanAjian();
    // jalan tenang: kelopak dan pusaka menepi supaya pemandangan terbuka
    this.calm = w.arena || p.st !== 'free' || p.energy < this.lastEn || hint || this.umpanAjianT ? 0 : this.calm + dt; this.lastEn = p.energy; this.put('tn', String(this.calm > 3.5), (v) => this.hud.classList.toggle('tenang', v === 'true'));
    if (this.input.device === 'touch') {
      const hindar = this.q<HTMLElement>('.hindar', this.sentuh);
      const menunggu = !p.ground && !p.airDash ? 'tanah' : p.dashCd > 0 ? 'jeda' : '';
      const penuh = 1 - p.dashCd / (p.roll ? JEDA_HINDAR.guling : JEDA_HINDAR.lesat);
      this.put('isiHindar', (menunggu === 'tanah' ? 0 : penuh).toFixed(3), v => hindar.style.setProperty('--isiHindar', v));
      this.put('jedaHindar', menunggu, v => {
        hindar.classList.toggle('menunggu', !!v);
        hindar.setAttribute('aria-label', v === 'tanah' ? 'Hindar, siap setelah mendarat' : v ? 'Hindar, sedang mengisi' : 'Hindar');
      });
    }
    this.aji.forEach((b, i) => {
      const id = this.input.susun[i]!, a = AJIAN[id], has = w.ajian.has(id), k = Math.min(1, p.energy / a.cost);
      const jeda = has && a.pelindung ? Math.ceil(w.jedaPelindung) : 0, on = has && k >= 1 && !jeda;
      this.put(`a${i}`, `${id}:${has}:${jeda}:${on}`, () => {
        b.classList.toggle('kunci', !has); b.disabled = !has;
        b.setAttribute('aria-disabled', String(!on));
        const status = !has ? ', terkunci' : jeda ? `, siap dalam ${jeda} detik` : on ? '' : ', tenaga kurang';
        b.setAttribute('aria-label', a.name + status);
        const hitung = this.q<HTMLElement>('.jedaAji', b); hitung.hidden = !jeda; hitung.textContent = jeda ? String(jeda) : '';
        (this.hud.querySelectorAll('.kawung b')[i] as HTMLElement).hidden = !has;
      });
      this.put(`e${i}`, (jeda ? 0 : k).toFixed(2), (v) => b.style.setProperty('--isi', v));
      this.put(`s${i}`, `${id}${on}`, () => { b.classList.toggle('siap', on); ajianIcon(b.firstChild as HTMLCanvasElement, id, on ? '#ffe9a8' : '#fff6dc', 4); });
    });
    const berkuda = p.st === 'ride', pacu = this.q<HTMLButtonElement>('.pacu');
    pacu.hidden = !w.bisaPacu;
    if (w.bisaPacu) {
      const siap = p.energy >= PACU.cost && p.ground;
      this.put('kuda', [berkuda, siap, this.input.device].join(), () => {
        pacu.classList.toggle('siap', siap); pacu.classList.toggle('aktif', berkuda);
        pacu.setAttribute('aria-label', berkuda ? 'Turun dari kuda' : PACU.name);
        pacu.title = berkuda ? 'Turun dari kuda' : `${PACU.name} · ${PACU.cost} tenaga`;
        this.q('b', pacu).textContent = this.input.device === 'pad' ? 'RT' : '5';
      });
      this.put('pacu', (berkuda ? 1 - p.t / PACU.duration : Math.min(1, p.energy / PACU.cost)).toFixed(2), v => pacu.style.setProperty('--isi', v));
    }
    this.put('ps', w.keris.join() + p.keris, () => { for (const [id, c] of this.pus) { c.hidden = !w.keris.includes(id); c.classList.toggle('aktif', id === p.keris); } this.calm = 0; this.pegang = p.keris; this.berikut = w.keris[(w.keris.indexOf(p.keris) + 1) % w.keris.length]!; this.q<HTMLElement>('.ganti', this.sentuh).hidden = w.keris.length < 2; this.tombol(); }); this.jalankanCatatan(dt);
    const B = w.lawan, Z = w.kepung, bs = this.q<HTMLElement>('.bos');
    this.put('b', B ? String(B.id) : Z ? 'kepung' : '', v => {
      bs.hidden = !v;
      this.q<HTMLElement>('.tanding').hidden = !B;
      bs.classList.toggle('waktu', !B);
      this.bossLag = 1;
    });
    this.put('bentuk', B ? `${B.kind}:${B.def.name}` : '', () => {
      this.q('b', bs).textContent = B?.def.name ?? 'Bertahan sampai fajar';
      const wajah = bs.querySelector('canvas')!;
      wajah.hidden = !B || B.def === BAJUL || !this.wajah(wajah, B.kind);
    });
    if (B || Z) { const k = B ? Math.max(0, B.hp / B.max) : Math.max(0, Z!.sisa / Z!.penuh); this.bossLag = Math.max(k, this.bossLag - dt * 0.3); X('bh', '.isian', k, bs); X('bk', '.kilap', k, bs); X('bl', '.lag', this.bossLag, bs); }
    // VS menghentak sekali per tokoh, begitu panggung terlihat (bukan selagi ia masih bicara), lalu menetap
    if (B?.def.boss && !w.stage.endless && this.lawanTampil !== B.def.name && this.hud.style.visibility !== 'hidden') { this.lawanTampil = B.def.name; this.tanding(); }
    const km = this.q<HTMLElement>('.kombo'); this.put('k', w.combo > 1 ? String(w.combo) : '', (v) => {
      km.hidden = !v; if (!v) return; for (const x of km.querySelectorAll('text')) x.textContent = v;
      const i = GELAR_KOMBO.findIndex(([n]) => +v >= n), tingkat = i < 0 ? 0 : GELAR_KOMBO.length - i, gelar = this.q<HTMLElement>('.tingkat', km), kata = i < 0 ? '' : GELAR_KOMBO[i]![1];
      km.dataset.tingkat = String(tingkat); km.setAttribute('aria-label', `${v} tebasan beruntun`); if (gelar.textContent !== kata) { gelar.textContent = kata; ulang(gelar, 'masuk'); } ulang(km, 'hentak');
    });
    if (w.combo > 1) this.put('ks', Math.max(0, Math.min(1, w.comboT / 2.4)).toFixed(2), (v) => { this.q<HTMLElement>('.sisaKombo i', km).style.transform = `scaleX(${v})`; });
    this.put('mj', String(go), (v) => { this.q<HTMLElement>('.maju').hidden = v !== 'true'; }); this.put('ht', hint, (v) => { const e = this.q<HTMLElement>('.petunjuk'); e.hidden = !v; e.innerHTML = v; this.gambarTombol(e); });
    bingkaiWajah(this.face, { id: this.host.hero, mood: p.st === 'hurt' || p.st === 'down' || f < 0.3 ? 'hurt' : p.st === 'atk' || p.st === 'cast' ? 'shout' : 'angry', t: this.t, hadap: 1, warna: f < 0.3 ? '#a3221f' : '#8e2a22', praba: w.tingkat, look: { keris: p.keris, mood: 'angry', power: 0, seam: 0 }, busana: w.stage.endless ? this.host.busana : undefined });
  }

  /** Wajah di panel lawan, menoleh ke arah penjaga. Salah bila jenisnya tidak punya wajah. */
  private wajah(cv: HTMLCanvasElement, jenis: string) {
    if (!Object.hasOwn(CHARS, jenis)) return false; const id = jenis as CharId;
    bingkaiWajah(cv, { id, mood: 'angry', t: 0.2, hadap: -1, belakang: true, warna: '#3a0f10', look: { keris: HADIAH[id as Bos] ?? 'lurus', mood: 'angry', power: 0, seam: 0 } }); return true;
  }
  /** Kedua panel nyawa masuk dari sisinya masing-masing, lalu VS menghentak saat ujung kerisnya bertemu. */
  private tanding() {
    for (const x of ['.tanding', '.diri', '.bos']) ulang(this.q<HTMLElement>(x), 'masuk');
  }

  /** Penjaga di depan gong. Pusakanya baru diangkat saat gong ageng berbunyi. */
  private lukisWira(dt: number) {
    const cv = this.s.akhir.querySelector<HTMLCanvasElement>('.wira'), W = cv?.clientWidth, H = cv?.clientHeight; if (!cv || !W || !H) return; const dpr = Math.min(2, devicePixelRatio), w = this.wira; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    this.t += dt; w.t += dt; const c = cv.getContext('2d')!, a = this.heroes.find((h) => h.id === this.host.hero)!.a, S = H / 362, x = W * 0.36, y = H - 16 * S; a.update(w.anim, w.t, 0, 0, 1, dt, -150 - Math.sin(this.t * 0.9) * 80);
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.fillStyle = 'rgba(26,16,22,.5)'; c.beginPath(); c.ellipse(x, y + 2 * S, 66 * S, 9 * S, 0, 0, TAU); c.fill(); c.translate(x, y); c.scale(S, S); a.draw(c, 0, 0, 1, { keris: w.pusaka, mood: w.sedih ? 'hurt' : w.anim === 'idle' ? 'calm' : 'shout', power: 0, seam: 0 });
  }
  /** Panggung kelir: yang dipilih maju berwarna, yang lain tinggal bayangan di kain. */
  tick(dt: number) {
    if (this.top === 'akhir') this.lukisWira(dt); if (this.top === 'peti') this.adeganPeti(dt); if (this.top === 'penobatan') this.adeganNobat(dt); if (this.top !== 'pilih') return; this.t += dt; const cv = this.kelir, dpr = Math.min(2, devicePixelRatio), W = cv.clientWidth, H = cv.clientHeight; if (!W) return; if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    const c = cv.getContext('2d')!, base = H * 0.86, S = Math.min(H * 0.62, W * 0.34) / (this.busana ? 266 : 232), fl = 1 + Math.sin(this.t * 7.3) * 0.012 + Math.sin(this.t * 11.9) * 0.01, lx = W * 0.3; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = c.createRadialGradient(lx, H * 0.36, 0, lx, H * 0.4, Math.max(W * 0.72, H) * fl); g.addColorStop(0, '#fbe0a0'); g.addColorStop(0.34, '#eab05c'); g.addColorStop(0.68, '#b5672f'); g.addColorStop(1, '#5c2a1c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    // plisir: pinggir kelir
    c.fillStyle = '#1a1016'; c.fillRect(0, 0, W, H * 0.032); c.fillStyle = '#8e2a22'; c.fillRect(0, H * 0.032, W, H * 0.018);
    const P = HEROES.map((_, i) => (W <= 740 ? 0.08 + i * 0.13 : 0.115 + i * 0.17) * W), hadap = (i: number) => (i < HEROES.length - 1 ? 1 : -1), urut = HEROES.map((_, i) => i).sort((a, b) => this.heroes[a]!.on - this.heroes[b]!.on);
    this.heroes.forEach((h, i) => { h.on = damp(h.on, this.host.hero === h.id ? 1 : 0, 12, dt); h.a.update('idle', this.t % 100 + i * 0.4, 0, 0, hadap(i), dt, -hadap(i) * (190 + Math.sin(this.t * 0.7) * 90)); });
    // bayangan digambar pekat di kanvas terpisah dulu, supaya bagian tubuh tidak saling tembus saat dibuat transparan
    const D = (i: number, x: number, y: number, k: number, tint: string | null, a: number) => {
      if (a < 0.02) return; const h = this.heroes[i]!, o = tint ? this.siluet : cv, g2 = tint ? o.getContext('2d')! : c; if (tint) { if (o.width !== cv.width || o.height !== cv.height) { o.width = cv.width; o.height = cv.height; } else { g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, o.width, o.height); } g2.setTransform(dpr, 0, 0, dpr, 0, 0); }
      g2.save(); if (!tint) g2.globalAlpha = a; g2.translate(x, y); g2.scale(k, k); h.a.draw(g2, 0, 0, hadap(i), { keris: genggaman(this.host.pusaka), mood: h.on > 0.5 ? 'angry' : 'calm', power: 0, seam: 0 }, tint); g2.restore();
      if (tint) { c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = a; c.drawImage(o, 0, 0); c.restore(); }
    };
    for (const i of urut) { const o = this.heroes[i]!.on; D(i, P[i]! + (P[i]! - lx) * 0.16 * o, base - H * 0.02, S * lerpN(0.95, 1.16, o), '#4a2016', lerpN(0.86, 0.3, o)); }
    // gedebog: batang pisang tempat wayang ditancapkan
    const gy = base - 4, gh = H - gy, gg = c.createLinearGradient(0, gy, 0, H); gg.addColorStop(0, '#5b6b34'); gg.addColorStop(0.18, '#3d4a27'); gg.addColorStop(1, '#1a1016'); c.fillStyle = gg; c.fillRect(0, gy, W, gh); c.fillStyle = '#8d9a50'; c.fillRect(0, gy, W, 3); c.strokeStyle = 'rgba(26,16,22,.4)'; c.lineWidth = 2; for (let x = 40; x < W; x += 170) { c.beginPath(); c.moveTo(x, gy + 3); c.quadraticCurveTo(x + 26, gy + gh * 0.5, x + 8, H); c.stroke(); }
    for (const i of urut) { const o = this.heroes[i]!.on; if (o > 0.02) { c.fillStyle = `rgba(26,16,22,${0.45 * o})`; c.beginPath(); c.ellipse(P[i]!, base + 8, 62 * S, 9 * S, 0, 0, TAU); c.fill(); } D(i, P[i]!, base + 6, S * lerpN(0.95, 1.06, o), null, clamp(o * 1.4 - 0.2, 0, 1)); }
  }
}
const lerpN = (a: number, b: number, t: number) => a + (b - a) * t;
