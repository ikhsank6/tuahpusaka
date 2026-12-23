// Ukur tingkat kesulitan tiap babak dengan pemain otomatis: node tools/ukur.ts [babak...]
import { STAGES, URUT, type StageId } from '../src/game/stages.ts';
import { World } from '../src/game/world.ts';
import { bot } from './bot.ts';

const DT = 1 / 120, pilih = process.argv.slice(2) as StageId[], N = 10;
for (const id of URUT.filter((q) => STAGES[q].boss && (!pilih.length || pilih.includes(q)))) for (const gesit of [0.15, 0.35, 0.6]) {
  let rebah = 0, bos = 0, luka = 0, menit = 0, lamaBos = 0, panca = 0; const di: Record<string, number> = {};
  for (let seed = 1; seed <= N; seed++) {
    let w = new World(id, undefined, seed), t = 0, n = 0; const ai = bot(seed, gesit);
    while (w.over !== 'clear' && t < 2400) {
      w.step(DT, ai(w, DT)); t += DT; if (w.bossOn && !w.bossDone) lamaBos += DT; for (const e of w.events) if (e.type === 'revive') panca++; w.events.length = 0;
      if (w.over === 'dead') { n++; const k = w.bossOn ? 'bos' : `p${w.enc + 1}`; di[k] = (di[k] ?? 0) + 1; if (w.bossOn) bos++; luka += w.taken; if (n > 40) break; w = new World(id, w.save(), seed + n * 31); }
    }
    rebah += n; luka += w.taken; menit += t / 60;
  }
  const r = (x: number, d = 1) => (x / N).toFixed(d); console.log(`${id.padEnd(10)} gesit ${gesit.toFixed(2)}: rebah ${r(rebah)} (bos ${r(bos)}), bangkit ${r(panca)}, luka ${r(luka, 0)}, ${r(menit)} menit, bos ${r(lamaBos, 0)} dtk  ${JSON.stringify(di)}`);
}
