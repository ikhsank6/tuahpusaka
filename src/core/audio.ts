import { AJIAN } from '../game/data.ts';
import type { Ev, World } from '../game/world.ts';

export interface Volumes { music: number; sfx: number; voice: number }
interface Manifest { files: string[] }
const BUKA = ['intro', 'lirih', 'tap', 'dash'];
const LAGA = ['tarung', 'bos', 'warn', 'jump', 'land', 'guling', 'swap', 'slash1', 'slash2', 'heavy', 'thrust', 'hit1', 'hit2', 'hurt', 'block', 'dodge', 'gong', 'revive', 'kill'];
/** nama dasar -> [volume, variasi nada, jeda minimum antar bunyi (dtk)] */
const SFX: Record<string, [number, number, number]> = {
  warn: [0.45, 0, 0.25], land: [0.54, 0.1, 0.085], jump: [0.66, 0.09, 0.05], guling: [0.64, 0.1, 0.08], swap: [0.55, 0.05, 0.1],
  slash1: [0.5, 0.12, 0.03], slash2: [0.5, 0.12, 0.03], heavy: [0.75, 0.08, 0.05], thrust: [0.6, 0.1, 0.05], hit1: [0.62, 0.14, 0.04], hit2: [0.62, 0.14, 0.04], hurt: [0.7, 0.08, 0.1], curse: [0.95, 0.05, 0.1], geni: [0.9, 0.05, 0.1], braja: [1, 0.04, 0.1],
  rengkah: [0.95, 0.04, 0.2], batu: [0.62, 0.16, 0.05], halimun: [0.8, 0.03, 0.2], mliwis: [0.72, 0.06, 0.2], lebur: [1, 0.03, 0.2], sukma: [0.75, 0.02, 0.2], gineng: [0.8, 0.03, 0.2], genta: [0.9, 0.03, 0.2], dentang: [0.95, 0, 0.1], dasa: [0.85, 0, 0.5], bayu: [0.85, 0.04, 0.2], purnama: [0.8, 0.06, 0.1], puting: [0.75, 0.05, 0.15], kitiran: [0.7, 0.05, 0.15],
  thunder: [0.73, 0.08, 0.065], shield: [0.8, 0.03, 0.1], block: [0.75, 0.1, 0.06], maung: [0.95, 0.06, 0.2], dodge: [0.8, 0.04, 0.2], dash: [0.42, 0.12, 0.05], slam: [0.9, 0.08, 0.08], revive: [0.9, 0, 0.5], gong: [0.8, 0, 0.3], horse: [0.95, 0.04, 0.3], crow: [0.7, 0.1, 0.25], kill: [0.7, 0.1, 0.05], tap: [0.5, 0.05, 0.03],
};

/** Pemutar WebAudio. Berkas yang tidak ada dilewati, gim tetap jalan. */
export class Sound {
  private ctx: AudioContext | null = null; private bus: Record<keyof Volumes, GainNode> | null = null; private master!: GainNode; private buf = new Map<string, AudioBuffer>(); private last = new Map<string, number>();
  private music: { name: string; src: AudioBufferSourceNode; g: GainNode } | null = null; private amb: { name: string; src: AudioBufferSourceNode; g: GainNode } | null = null; private speech: AudioBufferSourceNode | null = null; private wantMusic = ''; private wantAmb = '';
  vol: Volumes = { music: 0.55, sfx: 0.8, voice: 1 }; muted = false; have = new Set<string>(); private an: AnalyserNode | null = null; private wave = new Uint8Array(256);
  private berkas = new Set<string>(); private basis = ''; private dekoder?: OfflineAudioContext; private disiapkan = new Map<string, Promise<void>>();

  async load(base: string, onProgress: (done: number, all: number) => void) {
    if (typeof OfflineAudioContext === 'undefined') return;
    let list: string[];
    try {
      const r = await fetch(`${base}audio/manifest.json`);
      if (!r.ok) return;
      list = ((await r.json()) as Manifest).files;
      if (!Array.isArray(list) || !list.length) return;
    } catch { return; }
    this.berkas = new Set(list);
    this.basis = `${base}audio/`;
    this.dekoder = new OfflineAudioContext(1, 1, 44100);
    const awal = BUKA.filter(n => this.berkas.has(n));
    let selesai = 0;
    onProgress(0, awal.length);
    await Promise.all(awal.map(async n => {
      await this.ambil(n);
      onProgress(++selesai, awal.length);
    }));
  }
  private ambil(nama: string): Promise<void> | undefined {
    if (!this.berkas.has(nama) || this.buf.has(nama)) return;
    let tugas = this.disiapkan.get(nama);
    if (!tugas) {
      const dekoder = this.dekoder!;
      tugas = fetch(`${this.basis}${nama}.mp3`).then(async r => {
        if (!r.ok) return;
        this.buf.set(nama, await dekoder.decodeAudioData(await r.arrayBuffer()));
        this.have.add(nama);
        if (this.wantMusic === nama) this.playMusic(nama);
        if (this.wantAmb === nama) this.ambience(nama);
      }).catch(() => { /* Berkas yang rusak dilewati. */ });
      this.disiapkan.set(nama, tugas);
    }
    return tugas;
  }
  siapkanLaga(...ajian: number[]) {
    for (const nama of [...LAGA, ...ajian.map(n => `tarik${n}`)]) void this.ambil(nama);
  }
  /** Jika autoplay dibatasi, ketukan atau tombol pertama melanjutkan konteks yang sama. */
  async unlock() {
    if (typeof AudioContext === 'undefined') return;
    if (this.ctx) { if (this.ctx.state === 'suspended') await this.ctx.resume(); return; }
    const c = (this.ctx = new AudioContext());
    this.master = c.createGain();
    const lim = c.createDynamicsCompressor(), output = c.createGain();
    lim.threshold.value = -10; lim.ratio.value = 8;
    output.gain.value = 0.78; // Sisakan ruang untuk hentakan serentak sesudah kompresi.
    this.master.connect(lim).connect(output).connect(c.destination);
    const g = () => { const n = c.createGain(); n.connect(this.master); return n; }; this.bus = { music: g(), sfx: g(), voice: g() }; this.an = c.createAnalyser(); this.an.fftSize = 256; this.bus.voice.connect(this.an);
    this.master.gain.value = this.muted ? 0 : 1;
    for (const k of ['music', 'sfx', 'voice'] as const) this.bus[k].gain.value = this.vol[k] ** 1.5;
    this.playMusic(this.wantMusic);
    this.ambience(this.wantAmb);
    if (c.state === 'suspended') await c.resume();
  }
  apply() { if (!this.ctx || !this.bus) return; const t = this.ctx.currentTime; for (const k of ['music', 'sfx', 'voice'] as const) this.bus[k].gain.setTargetAtTime(this.vol[k] ** 1.5, t, 0.05); this.master.gain.setTargetAtTime(this.muted ? 0 : 1, t, 0.03); }
  sleep(on: boolean) { if (this.ctx) void (on ? this.ctx.suspend() : this.ctx.resume()); }

  sfx(name: string, x = 0, gain = 1, laju = 1) {
    const { ctx: c, bus } = this, b = this.buf.get(name);
    if (!b) {
      const saat = performance.now();
      void this.ambil(name)?.then(() => {
        if (this.buf.has(name) && performance.now() - saat < 120) this.sfx(name, x, gain, laju);
      });
      return;
    }
    if (!c || !bus) return; const [v, det, gap] = SFX[name] ?? [0.7, 0, 0.03], t = c.currentTime; if (t - (this.last.get(name) ?? -9) < gap) return; this.last.set(name, t);
    const s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(); s.buffer = b; s.playbackRate.value = laju * (1 + (Math.random() * 2 - 1) * det); g.gain.value = v * gain; p.pan.value = Math.max(-0.8, Math.min(0.8, x)); s.connect(g).connect(p).connect(bus.sfx); s.start();
  }
  private track(name: string, to: GainNode, vol: number, fade: number, loop = true) { const c = this.ctx!, src = c.createBufferSource(), g = c.createGain(); src.buffer = this.buf.get(name)!; src.loop = loop; g.gain.value = 0; g.gain.setTargetAtTime(vol, c.currentTime, fade); src.connect(g).connect(to); src.start(); return { name, src, g }; }
  private stop(o: { src: AudioBufferSourceNode; g: GainNode } | null, fade: number) { if (!o || !this.ctx) return; const t = this.ctx.currentTime; o.g.gain.setTargetAtTime(0, t, fade); o.src.stop(t + fade * 6); }
  playMusic(name: string) {
    this.wantMusic = name;
    void this.ambil(name);
    if (!this.ctx || !this.bus || this.music?.name === name) return;
    this.stop(this.music, 0.5);
    const opening = name === 'intro';
    this.music = this.buf.has(name) ? this.track(name, this.bus.music, 1, opening ? 0.04 : 0.7, !opening) : null;
    if (opening && this.music) {
      const intro = this.music;
      intro.src.onended = () => {
        // Jangan timpa musik babak jika pemain langsung mulai bertarung.
        if (this.music !== intro) return;
        this.music = null;
        this.playMusic('lirih');
      };
    }
  }
  ambience(name: string) { this.wantAmb = name; void this.ambil(name); if (!this.ctx || !this.bus || this.amb?.name === name) return; this.stop(this.amb, 0.5); this.amb = this.buf.has(name) ? this.track(name, this.bus.sfx, 0.5, 0.8) : null; }
  // Suara tokoh. Lamanya diketahui dari daftar, berkasnya baru diambil saat akan dipakai, jadi pembuka tetap cepat dan memori ponsel aman.
  private lama: Record<string, number> = {}; private akar = ''; private rekaman = new Map<string, Promise<AudioBuffer | null>>(); private giliran = 0;
  async daftarSuara(base: string) { try { const r = await fetch(`${base}audio/suara/daftar.json`); if (r.ok) { this.lama = (await r.json()) as Record<string, number>; this.akar = `${base}audio/suara/`; } } catch { /* tanpa rekaman, percakapan tetap terbaca */ } }
  /** Ambil lebih dulu baris yang sebentar lagi diucapkan. */
  siapkan(...nama: string[]) {
    for (const n of nama) if (this.lama[n] && !this.rekaman.has(n)) this.rekaman.set(n, fetch(`${this.akar}${n}.mp3`).then((r) => r.arrayBuffer()).then((b) => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).catch(() => null));
    for (const n of this.rekaman.keys()) { if (this.rekaman.size <= 24) break; this.rekaman.delete(n); }
  }
  /** Kembalikan durasi bicara dalam detik, 0 bila rekamannya tidak ada. */
  say(name: string): number {
    this.hush(); const c = this.ctx, d = this.lama[name]; if (!c || !d) return 0; const g = this.giliran; this.siapkan(name);
    void this.rekaman.get(name)!.then((b) => { if (!b || !this.bus || g !== this.giliran) return; const s = c.createBufferSource(); s.buffer = b; s.connect(this.bus.voice); s.start(); this.speech = s; this.duck(true); s.onended = () => { if (this.speech === s) { this.speech = null; this.duck(false); } }; }); return d;
  }
  hush() { this.giliran++; try { this.speech?.stop(); } catch { /* sudah selesai */ } this.speech = null; this.duck(false); }
  get speaking() { return !!this.speech; }
  /** Kekerasan suara saat ini, dipakai menggerakkan mulut potret. */
  level() { if (!this.an || !this.speech) return 0; this.an.getByteTimeDomainData(this.wave); let m = 0; for (const v of this.wave) m = Math.max(m, Math.abs(v - 128)); return Math.min(1, m / 60); }
  private duck(on: boolean) { if (this.music && this.ctx) this.music.g.gain.setTargetAtTime(on ? 0.4 : 1, this.ctx.currentTime, 0.12); }

  event(e: Ev, w: World, cam: number, hero: string) {
    const pan = 'x' in e ? (e.x - cam) / 900 : 0;
    switch (e.type) {
      case 'slash': this.sfx(e.heavy ? 'heavy' : Math.random() < 0.5 ? 'slash1' : 'slash2', pan, e.who ? 0.7 : 1); break; case 'thrust': this.sfx('thrust', pan); break;
      case 'hit': this.sfx(e.onPlayer ? 'hurt' : e.heavy || Math.random() < 0.5 ? 'hit1' : 'hit2', pan, e.ajian ? 0.55 : e.heavy ? 1.2 : e.dmg <= 3 ? 0.34 : 0.9); break; case 'echo': this.sfx('slash2', pan, 0.6); break;
      case 'curse': case 'geni': case 'braja': case 'shield': case 'block': case 'maung': case 'dodge': case 'dash': case 'slam': case 'revive': this.sfx(e.type, pan); break;
      case 'rengkah': case 'batu': case 'halimun': case 'mliwis': case 'lebur': case 'sukma': case 'gineng': case 'dasa': case 'bayu': case 'bala': case 'lesung': case 'purnama': case 'waja': case 'cakra': case 'sumpah': case 'sumbu': case 'dentum': case 'naga': case 'letus': this.sfx(e.type, pan); break; case 'fajar': if (e.on) this.sfx('kokok', 0, 1.15); break; case 'guncang': this.sfx('batu', pan, 0.9, 0.75); break; case 'candi': this.sfx('batu', pan, 0.9); break; case 'jurus': if (e.id !== 'purnama') this.sfx(e.id === 'sundul' ? 'heavy' : e.id, pan); break;
      case 'genta': this.sfx(e.foe ? 'slam' : 'genta', pan); break; case 'dentang': this.sfx('dentang', pan, 1 - e.n * 0.16, 1 - e.n * 0.03); break; case 'kebal': if (e.apa === 'nyala') this.sfx('waja', pan, 0.8, 1.25); else if (e.apa === 'tahan') this.sfx('block', pan, 0.6, 1.5); else { this.sfx('waja', pan, 1, 0.8); this.sfx('periuk', pan, 0.8, 1.4); } break;
      case 'bende': this.sfx('gong', pan, 0.8, 1.7); break;
      case 'gentar': this.sfx('batu', pan, 0.8, 1.35); break;
      case 'cambuk': this.sfx('cambuk', pan, 1.1, 0.94 + Math.random() * 0.12); break; case 'tawa': this.sfx('tawa', pan); break; case 'bara': this.sfx('batu', pan, 0.8); this.sfx('geni', pan, 0.3); break; case 'bangkit': this.sfx('curse', pan); this.sfx('sukma', pan, 0.9, 0.7); break; case 'pinjam': this.sfx('gong', 0, 0.8, 1.2); break;
      case 'petirsili': this.sfx('maung', pan); break; case 'rambat': this.sfx('thunder', pan, 0.75, 1.05 + e.n * 0.08); break;
      case 'pusaran': this.sfx('bayu', pan, 0.9, 0.78); break; case 'sabda': this.sfx('lebur', pan, 0.8, 1.2); break; case 'torehan': this.sfx('braja', pan, 0.5, 1.5); break;
      case 'sewu': this.sfx('thunder', pan, 1, 0.82); break; case 'bolt': this.sfx('thunder', pan); break; case 'plunge': this.sfx('slam', pan); break; case 'tusuk': this.sfx('heavy', pan, 0.8); break;
      case 'jump': case 'land': case 'guling': case 'swap': this.sfx(e.type, pan); break;
      case 'ride': this.sfx('horse', pan); break;
      case 'lepas': this.sfx('thrust', pan, 0.6, 1.6); break; case 'panah': this.sfx('thrust', pan, 0.8, 1.2); break;
      case 'siaga': this.sfx('shield', pan, 0.6, 1.3); break; case 'punggawa': this.sfx(e.tumbang ? 'revive' : 'gong', pan, 1, e.tumbang ? 0.8 : 1.2); break; case 'kepung': this.sfx('gong', 0, 1, e.on ? 0.8 : 1.3); break;
      case 'warn': this.sfx('warn', pan); if (e.kind === 'turangga') this.sfx('horse', pan); break;
      case 'fell': this.sfx('slam', pan, 0.6); break;
      case 'rise': this.sfx('curse', pan, 0.55); break;
      case 'heal': this.sfx('revive', pan, 0.55, 1.5); break; case 'ramuan': this.sfx('tap', pan, 0.8, 0.7); break;
      case 'clear': this.sfx('revive', 0, 0.68); break;
      case 'dead': this.sfx('gong', 0, 0.72); break;
      case 'fizzle': this.sfx('tap', pan); break;
      case 'kill': this.sfx('kill', pan); break; case 'keris': this.sfx('thrust', pan); break; case 'stun': this.sfx('gong', pan); break; case 'wave': case 'boss': this.sfx('gong'); break; case 'phase': this.sfx('thunder', pan); break; case 'blink': this.sfx('dodge', pan, 0.7); break;
      case 'summon': if (e.act === 'tawa') { this.say('lampir-tawa'); break; } this.sfx(({ sirna: 'tarik6', bara: 'tarik5', arwah: 'curse', bangkit: 'tarik8', rimang: 'horse', kuda: 'horse', crows: 'crow', maung: 'maung', cakar: 'maung', hujan: 'thrust', sumpah: 'thrust', bidik: 'thrust', badai: 'thrust', laskar: 'gong', gempur: 'gong', gelap: 'thunder', candi: 'tarik5', rengkah: 'tarik5', halimun: 'tarik6', sukma: 'tarik9', dasa: 'tarik11', kebal: 'tarik14', genta: 'tarik16', santap: 'geram', selam: 'byur', ekor: 'geram', periuk: 'periuk', ombak: 'ombak', leap: 'thrust' } as Record<string, string>)[e.act ?? ''] ?? 'geni', pan); break; case 'cakar': this.sfx('heavy', pan); break; case 'tombak': this.sfx('thrust', pan); break; case 'lore': this.sfx('gong', 0, 0.5); break; case 'hadiah': if (w.stage.endless) this.sfx('gong'); break;
      case 'periuk': this.sfx('periuk', pan); break; case 'pecah': this.sfx('periuk', pan, 0.8, 0.8); this.sfx('batu', pan, 0.6, 1.3); break; case 'ombak': this.sfx('ombak', pan); break; case 'byur': this.sfx('byur', pan); break; case 'gigit': this.sfx('gigit', pan); break; case 'ekor': this.sfx('heavy', pan); this.sfx('byur', pan, 0.6, 1.3); break; case 'labuh': this.sfx('gong', 0, 1, 0.7); this.sfx('thrust', pan, 1, 0.7); break; case 'lahap': this.sfx('gigit', pan, 1, 0.8); this.sfx('geram', pan, 0.8, 1.2); break; case 'spit': this.sfx('geni', pan, 0.4); break;
      case 'cast': this.sfx(`tarik${e.ajian}`, pan); if (!AJIAN[e.ajian].pamungkas) this.say(`${hero}-aji${e.ajian}`); break; case 'cutin': this.say(`${hero}-aji${e.ajian}`); break; default: break;
    }
  }
}
