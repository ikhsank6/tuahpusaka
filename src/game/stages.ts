import { HADIAH, type AjianId, type Bos, type EnemyKind } from './data.ts';
import type { PusakaId } from '../gfx/keris.ts';

export type StageId = 'tumapel' | 'sancang' | 'jipang' | 'mentaok' | 'gelanggang';
/** Urutan cerita: tiap babak terbuka sesudah babak sebelumnya tamat. */
export const URUT: StageId[] = ['tumapel', 'sancang', 'jipang', 'mentaok', 'gelanggang'];
export interface Spawn { k: EnemyKind; dx: number; delay?: number }
export interface Encounter { x: number; w: number; waves: Spawn[][] }
export interface Stone { x: number; lore: string; unlock?: AjianId }
export interface Platform { x: number; y: number; w: number }
export interface Stage {
  id: StageId; no: string; name: string; sub: string; length: number;
  ground: (x: number) => number;
  platforms: Platform[]; encounters: Encounter[]; stones: Stone[];
  ajian: AjianId[]; intro?: string;
  boss?: { k: Bos; nama: string; x: number; w: number; before: string; mid: string; after: string };
  endless?: boolean;
  /** Panggung layar judul: teras keraton, tanpa pertarungan. */
  keraton?: true;
}

const hills = (a: number, b: number, flat: number) => (x: number) =>
  (Math.sin(x / 390) * a + Math.sin(x / 173 + 1.3) * b) * Math.min(1, Math.max(0, (flat - x) / 500));

const L = (k: EnemyKind, dx: number, delay = 0): Spawn => ({ k, dx, delay });

export const STAGES: Record<StageId, Stage> = {
  tumapel: {
    id: 'tumapel', no: 'Babak I', name: 'Bara Lulumbang', sub: 'Tumapel, tahun Saka 1144 (1222 M)', length: 7000,
    ground: hills(18, 9, 5700), ajian: [1], intro: 'introTumapel',
    platforms: [{ x: 1500, y: -170, w: 210 }, { x: 2560, y: -160, w: 220 }, { x: 2860, y: -270, w: 180 }, { x: 4140, y: -170, w: 240 }],
    stones: [{ x: 420, lore: 'gandring' }, { x: 1960, lore: 'brajamusti', unlock: 2 }, { x: 3180, lore: 'rawarontek' }, { x: 4520, lore: 'lembu', unlock: 3 }, { x: 5480, lore: 'gelap', unlock: 4 }],
    encounters: [
      { x: 1000, w: 1320, waves: [[L('begal', 420)], [L('begal', 460), L('begal', -480, 0.3)]] },
      { x: 2560, w: 1360, waves: [[L('banaspati', 420), L('banaspati', 560, 0.5)], [L('pamor', 440), L('begal2', -460, 0.65), L('banaspati', 540, 1.2)]] },
      { x: 3780, w: 1360, waves: [[L('rontek', 420)], [L('pamor', 460), L('begal', -480), L('begal2', 580, 1)]] },
      { x: 5000, w: 1360, waves: [[L('banaspati', -420), L('banaspati', 420), L('begal2', 520, 0.4)], [L('rontek', 420), L('begal2', -460, 0.4), L('begal', -560, 0.9)]] },
    ],
    boss: { k: 'arok', nama: 'Ken Arok', x: 6250, w: 1440, before: 'arokBefore', mid: 'arokMid', after: 'arokAfter' },
  },
  sancang: {
    id: 'sancang', no: 'Babak II', name: 'Maung Sancang', sub: 'Leuweung Sancang, tutur Sunda', length: 6200,
    ground: hills(20, 10, 4900), ajian: [1, 2, 3, 4], intro: 'introSancang',
    platforms: [{ x: 1420, y: -168, w: 220 }, { x: 2380, y: -170, w: 230 }, { x: 2700, y: -280, w: 190 }, { x: 4060, y: -168, w: 230 }],
    stones: [{ x: 420, lore: 'kujang' }, { x: 2040, lore: 'maung' }],
    encounters: [
      { x: 1120, w: 1320, waves: [[L('maung', 460)], [L('begal2', 440), L('maung', -500, 0.5)]] },
      { x: 2640, w: 1360, waves: [[L('maung', 440), L('maung', -480, 0.6)], [L('banaspati', 420), L('banaspati', -440), L('maung', 560, 0.7)]] },
      { x: 4060, w: 1380, waves: [[L('begal2', 440), L('begal', -460), L('maung', 580, 0.5)], [L('rontek', 430), L('maung', -500, 0.8)]] },
    ],
    boss: { k: 'siliwangi', nama: 'Prabu Siliwangi', x: 5450, w: 1440, before: 'siliBefore', mid: 'siliMid', after: 'siliAfter' },
  },
  jipang: {
    id: 'jipang', no: 'Babak III', name: 'Sungai Merah Jipang', sub: 'Tepi Bengawan, abad ke-16', length: 6600,
    ground: hills(12, 6, 5300), ajian: [1, 2, 3, 4], intro: 'introJipang',
    platforms: [{ x: 1360, y: -165, w: 230 }, { x: 1720, y: -275, w: 200 }, { x: 3300, y: -170, w: 240 }, { x: 4560, y: -165, w: 230 }],
    stones: [{ x: 420, lore: 'kober' }, { x: 3600, lore: 'pancasona' }],
    encounters: [
      { x: 1180, w: 1320, waves: [[L('prajurit', 440), L('begal2', -460)], [L('turangga', 510)]] },
      { x: 2820, w: 1360, waves: [[L('banaspati', 420), L('banaspati', -420), L('prajurit', 520, 0.5)], [L('rontek', 430), L('prajurit', -470, 0.6)]] },
      { x: 4400, w: 1400, waves: [[L('turangga', 520), L('prajurit', -460, 1.2), L('banaspati', 560, 1.8)], [L('rontek', 430), L('rontek', -470, 0.8)], [L('begal2', 440), L('prajurit', -460), L('banaspati', 520), L('banaspati', -540, 0.8)]] },
    ],
    boss: { k: 'penangsang', nama: 'Arya Penangsang', x: 5850, w: 1440, before: 'penBefore', mid: 'penMid', after: 'penAfter' },
  },
  mentaok: {
    id: 'mentaok', no: 'Babak IV', name: 'Alas Mentaok', sub: 'Cikal bakal Mataram, abad ke-16', length: 6500,
    ground: hills(16, 8, 5200), ajian: [1, 2, 3, 4], intro: 'introMentaok',
    platforms: [{ x: 1300, y: -168, w: 230 }, { x: 2560, y: -165, w: 220 }, { x: 2900, y: -275, w: 200 }, { x: 4300, y: -168, w: 240 }],
    stones: [{ x: 420, lore: 'plered' }, { x: 2060, lore: 'mentaok' }],
    encounters: [
      { x: 1160, w: 1320, waves: [[L('banaspati', 420), L('banaspati', -440), L('prajurit', 520, 0.5)], [L('prajurit', 440), L('begal2', -460), L('banaspati', 560, 0.7)]] },
      { x: 2740, w: 1380, waves: [[L('rontek', 430), L('banaspati', -440, 0.5)], [L('maung', 460), L('maung', -500, 0.4), L('prajurit', 560, 0.8)]] },
      { x: 4280, w: 1400, waves: [[L('turangga', 520), L('pamor', -460, 1.2)], [L('rontek', 430), L('rontek', -470, 0.6)], [L('banaspati', 420), L('banaspati', -420), L('begal2', 520, 0.3), L('maung', -560, 0.8)]] },
    ],
    boss: { k: 'sutawijaya', nama: 'Danang Sutawijaya', x: 5750, w: 1440, before: 'sutaBefore', mid: 'sutaMid', after: 'sutaAfter' },
  },
  gelanggang: {
    id: 'gelanggang', no: 'Babak V', name: 'Gelanggang Tanpa Akhir', sub: 'Tokoh datang tiap lima gelombang', length: 1700,
    ground: () => 0, ajian: [1, 2, 3, 4],
    platforms: [{ x: 480, y: -170, w: 220 }, { x: 1220, y: -170, w: 220 }], stones: [],
    encounters: [{ x: 850, w: 1440, waves: [] }], endless: true,
  },
};

/** Pusaka yang sudah direbut sebelum sebuah babak, bila ceritanya diikuti berurutan. */
export const warisan = (id: StageId): PusakaId[] => URUT.slice(0, URUT.indexOf(id)).flatMap((q) => { const b = STAGES[q].boss; return b ? [HADIAH[b.k]] : []; });

const TOKOH: Bos[] = ['arok', 'siliwangi', 'penangsang', 'sutawijaya'];
/** Gelombang gelanggang: anggaran naik, keempat tokoh bergiliran tiap gelombang kelima. */
export function endlessWave(n: number, r: () => number): Spawn[] {
  if (n % 5 === 0) return [L(TOKOH[(n / 5 - 1) % 4]!, 420)];
  const cost: Record<string, number> = { begal: 1, begal2: 1.4, pamor: 2, turangga: 3.5, banaspati: 1.3, prajurit: 1.8, maung: 1.9, rontek: 3.4 };
  let budget = 1.6 + n * 0.75;
  const out: Spawn[] = [];
  while (budget >= 1 && out.length < 6) {
    const opts = Object.keys(cost).filter((k) => cost[k]! <= budget && (k !== 'rontek' || n > 2) && (k !== 'turangga' || !out.some((s) => s.k === k)));
    const k = opts[Math.floor(r() * opts.length)] as EnemyKind;
    budget -= cost[k]!;
    out.push(L(k, (out.length % 2 ? -1 : 1) * (420 + r() * 180), out.length * 0.35));
  }
  return out;
}
