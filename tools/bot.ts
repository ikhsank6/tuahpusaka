import { rng, sign } from '../src/core/math.ts';
import { AJIAN, type AjianId } from '../src/game/data.ts';
import { idleCmd, type Cmd, type World } from '../src/game/world.ts';

/** Pemain otomatis untuk uji tamat dan ukur kesulitan. `skill` 0 sampai 1: makin tinggi, makin cepat membaca dan makin sering menghindar. */
export function bot(seed: number, skill = 0.6) {
  const r = rng(seed * 977 + 5); let think = 0, last: Cmd = idleCmd(), side = 1;
  return (w: World, dt: number): Cmd => {
    think -= dt; const edge = (c: Cmd): Cmd => ({ ...c, attack: false, jump: false, dash: false, swap: false, ajian: 0 });
    if (think > 0) return edge(last);
    think = 0.27 - skill * 0.2 + r() * 0.1;
    const p = w.p, c = idleCmd(), foes = w.foes.filter((e) => e.st !== 'dead' && e.st !== 'spawn');
    const near = foes.sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0];
    const danger = foes.some((e) => (e.st === 'act' || (e.st === 'wind' && e.strike && e.t > e.strike.wind * 0.75) || (e.st === 'dash' && e.t > 0.3)) && Math.abs(e.x - p.x) < 260)
      || w.shots.some((s) => s.foe && Math.abs(s.x - p.x) < 150 && sign(s.vx) === sign(p.x - s.x)) || w.marks.some((m) => m.kind !== 'line' && m.kind !== 'horse' && Math.abs(m.x - p.x) < 80 && m.t > m.dur * 0.55);
    if (near?.act === 'tangkis' && near.st === 'cast' && r() < skill + 0.2) { c.mx = -sign(near.x - p.x); return (last = c); } // tahan tebasan selama tokoh menangkis
    if (near?.strike?.clip === 'hitB' && !near.def.beast && (near.st === 'act' || near.st === 'wind') && r() < 0.5) { c.down = true; c.attack = r() < 0.4; return (last = c); }
    if (danger && r() < skill) { side = r() < 0.5 ? -1 : 1; c.dash = true; c.mx = side; return (last = c); }
    if (!near) { c.mx = w.arena ? sign((w.arena.x0 + w.arena.x1) / 2 - p.x) : 1; return (last = c); }
    const dx = near.x - p.x, d = Math.abs(dx); c.mx = d > 110 ? sign(dx) : 0;
    if (near.st === 'rontek') { if (d < 120) { c.up = true; c.attack = true; c.mx = sign(dx); } return (last = c); }
    if (d < 170) { c.attack = true; c.mx = d > 60 ? sign(dx) : 0; if (sign(dx) !== p.face) c.mx = sign(dx); if (r() < 0.08) c.up = true; }
    // Membawa empat ajian terakhir yang direbut, seperti pemain yang selalu mencoba yang baru.
    const bawa = [...w.ajian].slice(-4), besar = bawa.filter((q) => AJIAN[q].pamungkas);
    if (p.energy >= 100 && besar.length && foes.length > 1) c.ajian = besar[Math.floor(r() * besar.length)]!;
    else if (p.energy > 60 && r() < 0.12) { const bisa = bawa.filter((q) => AJIAN[q].cost <= p.energy && !AJIAN[q].pamungkas && (q !== 2 || d < 220)); c.ajian = bisa.length ? bisa[Math.floor(r() * bisa.length)]! : (0 as 0 | AjianId); }
    if (near.def.fly && r() < 0.3) { c.jump = true; c.jumpHeld = true; }
    if (r() < 0.01 || (near.kind === 'lampir' && p.keris !== 'pecut' && w.keris.includes('pecut'))) c.swap = true;
    return (last = c);
  };
}
