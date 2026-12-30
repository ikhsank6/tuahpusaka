import { SUSUN_AWAL, type AjianId } from '../game/data.ts';
import { idleCmd, type Cmd } from '../game/world.ts';

type Act = 'left' | 'right' | 'up' | 'down' | 'attack' | 'launcher' | 'jump' | 'dash' | 'swap' | 'ride' | 'a1' | 'a2' | 'a3' | 'a4' | 'pause' | 'mute';
const KEYS: Record<string, Act> = {
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  KeyH: 'launcher', KeyJ: 'attack', KeyZ: 'attack', KeyK: 'jump', KeyX: 'jump', Space: 'jump', KeyL: 'dash', KeyC: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyQ: 'swap', KeyE: 'swap', Tab: 'swap',
  Digit5: 'ride', Digit1: 'a1', Digit2: 'a2', Digit3: 'a3', Digit4: 'a4', KeyU: 'a1', KeyI: 'a2', KeyO: 'a3', KeyP: 'a4', Escape: 'pause', KeyM: 'mute',
};
const PAD: [number, Act][] = [[2, 'attack'], [0, 'jump'], [1, 'dash'], [5, 'dash'], [3, 'swap'], [7, 'ride'], [9, 'pause'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']];
/** Pemicu kiri menahan "ajian": lalu tombol muka memilih yang mana. */
const PADAJI: [number, Act][] = [[2, 'a1'], [0, 'a2'], [1, 'a3'], [3, 'a4']];

export class Input {
  private held = new Set<Act>(); private edge = new Set<Act>(); private pad = new Set<Act>(); private touch = new Set<Act>(); private stickX = 0; private padX = 0; device: 'keys' | 'pad' | 'touch' = 'keys';
  private terkunci = false;
  /** ajian di tiap kelopak, urut dari tombol 1 sampai 4 */ susun: AjianId[] = [...SUSUN_AWAL];
  /** aktif hanya saat bertarung, supaya menu memakai perilaku papan ketik bawaan */
  live = false; onPause = () => {}; onMute = () => {}; onMenu: (a: 'up' | 'down' | 'left' | 'right' | 'ok' | 'back') => void = () => {};

  constructor(target: Window = window) {
    target.addEventListener('keydown', (e) => {
      const a = KEYS[e.code]; if (this.terkunci || !a || e.ctrlKey || e.metaKey || e.altKey) return; this.device = 'keys';
      if (a === 'mute' && !e.repeat) { this.onMute(); return; } if (a === 'pause' && !e.repeat) { this.onPause(); e.preventDefault(); return; }
      if (!this.live) return;
      e.preventDefault();
      if (e.repeat) return;
      this.held.add(a);
      this.edge.add(a);
      // Simpan arah saat menyerang, meski tombol dilepas sebelum simulasi berjalan.
      if (a === 'attack') {
        if (this.held.has('up')) this.edge.add('up');
        if (this.held.has('down')) this.edge.add('down');
      }
    });
    target.addEventListener('keyup', (e) => { const a = KEYS[e.code]; if (a) this.held.delete(a); });
    target.addEventListener('blur', () => this.clear());
  }
  clear() { this.held.clear(); this.edge.clear(); this.touch.clear(); this.stickX = 0; }
  kunci(aktif: boolean) { this.terkunci = aktif; this.clear(); }

  press(a: Act) {
    if (this.terkunci) return;
    this.device = 'touch';
    this.touch.add(a);
    this.edge.add(a);
    if (a === 'attack') {
      if (this.touch.has('up')) this.edge.add('up');
      if (this.touch.has('down')) this.edge.add('down');
    }
    if (a === 'pause') this.onPause();
  }
  release(a: Act) { this.touch.delete(a); }
  stick(x: number, y: number) { if (this.terkunci) return; this.device = 'touch'; this.stickX = Math.abs(x) < 0.28 ? 0 : Math.sign(x); for (const [a, on] of [['up', y < -0.55], ['down', y > 0.55]] as const) { if (on) this.touch.add(a); else this.touch.delete(a); } }

  poll(onBangun?: () => void) {
    const g = navigator.getGamepads?.().find((p) => p?.connected); this.padX = 0; if (!g) { this.pad.clear(); return; }
    const now = new Set<Act>(), aji = !!g.buttons[4]?.pressed || (g.buttons[6]?.value ?? 0) > 0.4; for (const [i, a] of [...(aji ? PADAJI : PAD.slice(0, 5)), ...PAD.slice(5)]) if (g.buttons[i]?.pressed) now.add(a);
    const x = g.axes[0] ?? 0, y = g.axes[1] ?? 0; if (Math.abs(x) > 0.35) this.padX = Math.sign(x); if (y < -0.6) now.add('up'); if (y > 0.6) now.add('down'); if (now.has('left')) this.padX = -1; if (now.has('right')) this.padX = 1;
    if (this.padX < 0) now.add('left'); if (this.padX > 0) now.add('right');
    // Ingat tombol yang sedang ditahan supaya tidak dianggap sebagai ketukan baru setelah loading.
    const lalu = this.pad; this.pad = now;
    if (this.terkunci) {
      if (onBangun && (['jump', 'attack', 'pause'] as const).some(a => now.has(a) && !lalu.has(a))) {
        this.device = 'pad';
        onBangun();
      }
      return;
    }
    if (now.size) this.device = 'pad';
    for (const a of now) {
      if (this.terkunci) break;
      if (lalu.has(a)) continue;
      if (a === 'pause') this.onPause(); else if (this.live) this.edge.add(a);
      else if (a === 'up' || a === 'down' || a === 'left' || a === 'right') this.onMenu(a); else if (a === 'jump' || a === 'attack') this.onMenu('ok'); else if (a === 'dash') this.onMenu('back');
    }
  }
  private on(a: Act) { return this.held.has(a) || this.pad.has(a) || this.touch.has(a); }
  /** Baca satu bingkai; tombol tekan-sekali dihabiskan di sini. */
  read(): Cmd {
    if (this.terkunci) return idleCmd();
    const c = idleCmd(), e = this.edge; c.mx = Math.sign((this.on('right') ? 1 : 0) - (this.on('left') ? 1 : 0) + this.stickX) as number;
    c.up = this.on('up') || e.has('launcher') || e.has('up');
    c.down = this.on('down') || (e.has('attack') && e.has('down')); c.jumpHeld = this.on('jump');
    c.attack = e.has('attack') || e.has('launcher'); c.attackHeld = this.on('attack'); c.jump = e.has('jump'); c.dash = e.has('dash'); c.swap = e.has('swap'); c.ride = e.has('ride'); for (const n of [1, 2, 3, 4] as const) if (e.has(`a${n}`)) c.ajian = this.susun[n - 1]!; e.clear(); return c;
  }
}
