import { HADIAH, WARISAN, type AjianId, type Bos, type EnemyKind } from './data.ts';
import type { PusakaId } from '../gfx/keris.ts';

export type StageId = 'mataram' | 'sriwijaya' | 'pamenang' | 'tumapel' | 'kediri' | 'singhasari' | 'pasai' | 'majapahit' | 'sancang' | 'santang' | 'parangwesi' | 'demak' | 'sela' | 'jipang' | 'mentaok' | 'merapi' | 'medang' | 'gelanggang';
/** Urutan cerita: tiap babak terbuka sesudah babak sebelumnya tamat. */
export const URUT: StageId[] = ['mataram', 'sriwijaya', 'pamenang', 'tumapel', 'kediri', 'singhasari', 'pasai', 'majapahit', 'sancang', 'santang', 'parangwesi', 'demak', 'sela', 'jipang', 'mentaok', 'merapi', 'medang', 'gelanggang'];
/** `lore` adalah entri kitab yang terbaca saat punggawa itu rebah. Yang tanpa ajian sudah tidak menjaga apa-apa. */
export interface Punggawa { nama: string; ajian?: AjianId; lore?: string; /** narasi yang terdengar sesudah ia rebah */ sesudah?: string }
export interface Spawn { k: EnemyKind; dx: number; delay?: number; pun?: Punggawa }
/** `tahan`: kepungan. Musuh terus datang selama sekian detik, dan yang dituntut hanya bertahan. */
export interface Encounter { x: number; w: number; waves: Spawn[][]; tahan?: number }
/** Bahaya di jalan antara dua pertarungan. Selalu memberi tanda dulu sebelum jatuh. */
export interface Rintang { x0: number; x1: number; jenis: 'keris' | 'cakar' | 'tombak' | 'kuda' | 'petir' | 'bara' | 'ombak' | 'panah' | 'candi' | 'meriam'; tiap: number }
/** Orang yang ditemui di jalan. Percakapannya terbuka sekali, saat pemain mendekat. `beri`: pusaka yang dipinjamkannya untuk babak ini. */
export interface Temu { x: number; who: 'jonggrang' | 'fatahillah' | 'wijaya' | 'hayamwuruk' | 'datuk' | 'ajisaka' | 'nakhoda' | 'nahrasiyah' | 'sela' | 'ajar' | 'brahmana'; dialog: string; beri?: PusakaId }
export interface Stone { x: number; lore: string; unlock?: AjianId }
export interface Platform { x: number; y: number; w: number }
export interface Stage {
  id: StageId; no: string; name: string; sub: string; length: number;
  ground: (x: number) => number;
  platforms: Platform[]; encounters: Encounter[]; stones: Stone[]; rintang?: Rintang[]; temu?: Temu[]; intro?: string;
  boss?: { k: Bos; nama: string; x: number; w: number; before: string; mid: string; after: string };
  endless?: boolean;
  /** letak lesung pemanggil fajar */ lesung?: number[];
  /** letak meriam pantai yang bisa disulut */ meriam?: number[];
  /** Punggawa yang rebah di tanah bangkit sekali, kecuali diangkat, dihabisi ajian, atau kena pecut. */
  bangkit?: true;
  /** Panggung layar judul: teras keraton, tanpa pertarungan. */
  keraton?: true;
}

const hills = (a: number, b: number, flat: number) => (x: number) =>
  (Math.sin(x / 390) * a + Math.sin(x / 173 + 1.3) * b) * Math.min(1, Math.max(0, (flat - x) / 500));

const L = (k: EnemyKind, dx: number, delay = 0): Spawn => ({ k, dx, delay }), P = (k: EnemyKind, dx: number, nama: string, ajian: AjianId, lore: string, sesudah?: string): Spawn => ({ k, dx, delay: 0, pun: { nama, ajian, lore, sesudah } });
/** Punggawa yang tidak menjaga ajian: bangkitan Mak Lampir, algojo Medang, dan yang kembali di gelanggang. */
const A = (k: EnemyKind, dx: number, nama: string, delay = 0): Spawn => ({ k, dx, delay, pun: { nama } });

/** Susunan tiap babak: ajian dari tokoh sebelumnya langsung diuji di pertarungan pertama, punggawa menjaga ajian berikutnya,
 *  lalu gelombang sesudahnya memberi kesempatan mencobanya sebelum jalan menuju tokoh. */
export const STAGES: Record<StageId, Stage> = {
  mataram: {
    id: 'mataram', no: 'Babak I', name: 'Prambanan', sub: 'Mataram, tahun Saka 778 (856 M)', length: 6700,
    ground: hills(10, 6, 5400), intro: 'introMataram',
    platforms: [{ x: 1440, y: -168, w: 220 }, { x: 3060, y: -170, w: 220 }, { x: 3370, y: -275, w: 180 }, { x: 4900, y: -168, w: 230 }],
    stones: [{ x: 420, lore: 'siwagrha' }, { x: 3660, lore: 'jonggrang' }], temu: [{ x: 1990, who: 'jonggrang', dialog: 'jonggrangTemu', beri: 'gada' }],
    encounters: [
      { x: 1120, w: 1300, waves: [[L('pengging', 420)], [L('pengging', 460), L('pengging', -470, 0.4)]] },
      { x: 2870, w: 1340, waves: [[L('jin', 440), L('jin', -460, 0.6)], [L('pengging', 440), L('jin', 540, 0.4), L('jin', -520, 0.9)]] },
      { x: 4460, w: 1380, waves: [[L('pengging', -460), L('pengging', 460, 0.3), L('jin', 560, 0.8)], [A('jin', 440, 'Mandor Jin')], [L('jin', 440), L('jin', -460, 0.3), L('jin', 580, 0.8)]] },
    ],
    lesung: [2790, 4560, 5520, 6400],
    rintang: [{ x0: 3720, x1: 3760, jenis: 'candi', tiap: 1.2 }, { x0: 5200, x1: 5500, jenis: 'candi', tiap: 1.1 }],
    boss: { k: 'bandung', nama: 'Bandung Bondowoso', x: 5950, w: 1440, before: 'bandungBefore', mid: 'bandungMid', after: 'bandungAfter' },
  },
  sriwijaya: {
    id: 'sriwijaya', no: 'Babak II', name: 'Tepi Musi', sub: 'Sriwijaya, tahun 1025', length: 6800,
    ground: hills(8, 4, 5400), intro: 'introSriwijaya',
    platforms: [{ x: 1420, y: -168, w: 230 }, { x: 3040, y: -170, w: 220 }, { x: 3360, y: -274, w: 190 }, { x: 4880, y: -168, w: 230 }],
    stones: [{ x: 420, lore: 'sriwijaya' }, { x: 3660, lore: 'telagabatu' }], temu: [{ x: 1990, who: 'nakhoda', dialog: 'nakhodaTemu', beri: 'cakra' }],
    encounters: [
      { x: 1120, w: 1300, waves: [[L('prajuritchola', 420)], [L('prajuritchola', 460), L('prajuritchola', -470, 0.4)]] },
      { x: 2870, w: 1340, waves: [[L('pemanahchola', 520), L('prajuritchola', 400, 0.3)], [L('prajuritchola', -460), L('prajuritchola', 440, 0.3), L('pemanahchola', 560, 0.8)]] },
      { x: 4440, w: 1380, waves: [[L('pemanahchola', 540), L('pemanahchola', -540, 0.4)], [A('prajuritchola', 440, 'Perwira Chola'), L('pemanahchola', -520, 1.2)], [L('prajuritchola', 440), L('prajuritchola', -460, 0.3), L('pemanahchola', 580, 0.8)]] },
    ],
    rintang: [{ x0: 3720, x1: 4000, jenis: 'panah', tiap: 1.2 }, { x0: 5200, x1: 5500, jenis: 'panah', tiap: 1.05 }],
    boss: { k: 'chola', nama: 'Laksamana Chola', x: 5950, w: 1440, before: 'cholaBefore', mid: 'cholaMid', after: 'cholaAfter' },
  },
  pamenang: {
    id: 'pamenang', no: 'Babak III', name: 'Pamenang', sub: 'Panjalu, tahun Saka 1079 (1157 M)', length: 6800,
    ground: hills(9, 7, 5400), intro: 'introPamenang',
    platforms: [{ x: 1480, y: -168, w: 230 }, { x: 3120, y: -168, w: 220 }, { x: 3450, y: -272, w: 190 }, { x: 4820, y: -168, w: 230 }],
    stones: [{ x: 420, lore: 'jayabaya' }, { x: 2330, lore: 'bharatayuddha' }, { x: 3700, lore: 'jangka' }],
    encounters: [
      { x: 1120, w: 1300, waves: [[L('tamtama', 430)], [L('selendang', 460), L('tamtama', -470, 0.4)]] },
      { x: 2860, w: 1340, waves: [[L('jemparing', 560), L('jagabaya', -450, 0.4)], [A('jagabaya', 450, 'Senapati Janggala')], [L('selendang', 430), L('jemparing', -520, 0.5)]] },
      { x: 4440, w: 1360, waves: [[L('tamtama', 440), L('selendang', -470, 0.4), L('jemparing', 580, 0.9)], [L('jagabaya', 440), L('tamtama', -460, 0.5), L('jemparing', 580, 1.1)]] },
    ],
    rintang: [{ x0: 3760, x1: 4040, jenis: 'panah', tiap: 1.3 }, { x0: 5240, x1: 5520, jenis: 'tombak', tiap: 1.2 }],
    boss: { k: 'jayabaya', nama: 'Prabu Jayabaya', x: 5950, w: 1440, before: 'jayabayaBefore', mid: 'jayabayaMid', after: 'jayabayaAfter' },
  },
  tumapel: {
    id: 'tumapel', no: 'Babak IV', name: 'Bara Lulumbang', sub: 'Tumapel, tahun Saka 1144 (1222 M)', length: 7000,
    ground: hills(18, 9, 5700), intro: 'introTumapel',
    platforms: [{ x: 1500, y: -170, w: 210 }, { x: 2560, y: -160, w: 220 }, { x: 2860, y: -270, w: 180 }, { x: 4140, y: -170, w: 240 }],
    stones: [{ x: 420, lore: 'gandring' }, { x: 3180, lore: 'rawarontek' }],
    encounters: [
      { x: 1000, w: 1320, waves: [[L('begal', 420)], [L('begal', 460), L('begal', -480, 0.3)]] },
      { x: 2560, w: 1360, waves: [[L('banaspati', 420), L('banaspati', 560, 0.5)], [L('pamor', 440), L('begal2', -460, 0.65), L('banaspati', 540, 1.2)]] },
      { x: 3780, w: 1360, waves: [[L('selendang', 460), L('begal', -480)], [P('rontek', 430, 'Penunggu Lulumbang', 2, 'brajamusti')], [L('begal', 400), L('begal2', 470, 0.2), L('begal', 560, 0.4)]] },
      { x: 5000, w: 1360, waves: [[L('banaspati', -420), L('banaspati', 420), L('jagabaya', 520, 0.4)], [L('rontek', 420), L('begal2', -460, 0.4), L('begal', -560, 0.9)]] },
    ],
    rintang: [{ x0: 2100, x1: 2380, jenis: 'keris', tiap: 1.5 }, { x0: 5560, x1: 5870, jenis: 'keris', tiap: 1.1 }],
    boss: { k: 'arok', nama: 'Ken Arok', x: 6250, w: 1440, before: 'arokBefore', mid: 'arokMid', after: 'arokAfter' },
  },
  kediri: {
    id: 'kediri', no: 'Babak V', name: 'Daha', sub: 'Panjalu, tahun 1222 menurut Pararaton', length: 6800,
    ground: hills(11, 5, 5400), intro: 'introKediri',
    platforms: [{ x: 1450, y: -168, w: 230 }, { x: 3060, y: -168, w: 220 }, { x: 3390, y: -272, w: 190 }, { x: 4760, y: -168, w: 230 }],
    stones: [{ x: 420, lore: 'kediri' }, { x: 3660, lore: 'dandanggendis' }], temu: [{ x: 1990, who: 'brahmana', dialog: 'brahmanaTemu' }],
    encounters: [
      { x: 1120, w: 1300, waves: [[L('prajuritdaha', 430)], [L('prajuritdaha', 460), L('prajuritdaha', -470, 0.4)]] },
      { x: 2860, w: 1340, waves: [[L('tamtama', 440), L('begal', -450, 0.4)], [A('pamor', 450, 'Gubar Baleman'), L('prajuritdaha', -480, 0.9)], [L('prajuritdaha', 420), L('prajuritdaha', -440, 0.3), L('banaspati', 540, 0.9)]] },
      { x: 4440, w: 1360, waves: [[L('prajuritdaha', 440), L('pamor', -470, 0.4), L('jemparing', 580, 0.9)], [A('pamor', 440, 'Mahisa Walungan'), L('prajuritdaha', -460, 0.5), L('prajuritdaha', 560, 1.1)]] },
    ],
    rintang: [{ x0: 3720, x1: 4000, jenis: 'tombak', tiap: 1.3 }, { x0: 5240, x1: 5520, jenis: 'tombak', tiap: 1.1 }],
    boss: { k: 'kertajaya', nama: 'Dandang Gendis', x: 5950, w: 1440, before: 'kertajayaBefore', mid: 'kertajayaMid', after: 'kertajayaAfter' },
  },
  singhasari: {
    id: 'singhasari', no: 'Babak VI', name: 'Singhasari', sub: 'Ujung Galuh, tahun Saka 1215 (1293 M)', length: 6700,
    ground: hills(11, 6, 5400), intro: 'introSinghasari',
    platforms: [{ x: 1460, y: -168, w: 230 }, { x: 2760, y: -165, w: 220 }, { x: 3090, y: -275, w: 190 }, { x: 4520, y: -168, w: 240 }],
    stones: [{ x: 420, lore: 'kertanagara' }, { x: 3720, lore: 'tartar' }], temu: [{ x: 2120, who: 'wijaya', dialog: 'wijayaTemu', beri: 'trisula' }],
    encounters: [
      { x: 1180, w: 1320, waves: [[L('tartar', 430), L('tartar', 560, 0.3)], [L('tartar', 440), L('pemanah', -520, 0.4)]] },
      { x: 2940, w: 1380, waves: [[L('pemanah', 500), L('tartar', 420, 0.2), L('pemanah', -520, 0.7)], [A('turangga', 520, 'Perwira Berkuda')], [L('tartar', 440), L('tartar', -470, 0.3), L('pemanah', 560, 0.8)]] },
      { x: 4520, w: 1400, waves: [[L('turangga', 520), L('pemanah', -500, 0.9)], [A('tartar', 430, 'Perwira Tartar'), L('pemanah', -520, 0.6)], [L('tartar', 440), L('tartar', -460, 0.3), L('pemanah', 580, 0.6), L('pemanah', -580, 1.2)]] },
    ],
    rintang: [{ x0: 1900, x1: 2000, jenis: 'panah', tiap: 1.2 }, { x0: 3660, x1: 3790, jenis: 'panah', tiap: 1.1 }, { x0: 5260, x1: 5560, jenis: 'panah', tiap: 0.9 }],
    boss: { k: 'ikemese', nama: 'Panglima Ike Mese', x: 5950, w: 1440, before: 'ikemeseBefore', mid: 'ikemeseMid', after: 'ikemeseAfter' },
  },
  pasai: {
    id: 'pasai', no: 'Babak VII', name: 'Samudra Pasai', sub: 'Bandar Pasai, abad ke-14', length: 6800,
    ground: hills(9, 5, 5450), intro: 'introPasai',
    platforms: [{ x: 1430, y: -168, w: 230 }, { x: 2820, y: -166, w: 220 }, { x: 3150, y: -274, w: 190 }, { x: 4900, y: -168, w: 230 }],
    stones: [{ x: 420, lore: 'pasai' }, { x: 3700, lore: 'beraim' }], temu: [{ x: 2040, who: 'nahrasiyah', dialog: 'nahrasiyahTemu', beri: 'rencong' }],
    encounters: [
      { x: 1140, w: 1320, waves: [[L('semut', 430), L('semut', 540, 0.3)], [L('hulubalang', 440), L('semut', -480, 0.5)]] },
      { x: 2940, w: 1360, waves: [[L('hulubalang', 440), L('hulubalang', -470, 0.5)], [L('semut', 430), L('semut', -450, 0.3), L('semut', 560, 0.6), L('hulubalang', 520, 1)]] },
      { x: 4500, w: 1400, waves: [[L('hulubalang', 440), L('semut', -470, 0.4), L('semut', 570, 0.8)], [A('semut', 460, 'Semut Tua Samudra'), L('hulubalang', -480, 1)], [L('bhayangkara', 440), L('bhayangkara', -460, 0.3), L('hulubalang', 570, 0.8)]] },
    ],
    rintang: [{ x0: 1800, x1: 1900, jenis: 'ombak', tiap: 1.9 }, { x0: 3760, x1: 3800, jenis: 'panah', tiap: 1.2 }, { x0: 5230, x1: 5540, jenis: 'panah', tiap: 1 }],
    boss: { k: 'beraim', nama: 'Tun Beraim Bapa', x: 6020, w: 1440, before: 'beraimBefore', mid: 'beraimMid', after: 'beraimAfter' },
  },
  majapahit: {
    id: 'majapahit', no: 'Babak VIII', name: 'Lapangan Bubat', sub: 'Trowulan, tahun Saka 1279 (1357 M)', length: 6600,
    ground: hills(9, 5, 5300), intro: 'introMajapahit',
    platforms: [{ x: 1480, y: -168, w: 230 }, { x: 2660, y: -165, w: 220 }, { x: 2990, y: -275, w: 190 }, { x: 4460, y: -168, w: 240 }],
    stones: [{ x: 2240, lore: 'bubat' }, { x: 3680, lore: 'sumpah' }], temu: [{ x: 640, who: 'hayamwuruk', dialog: 'hayamTemu' }],
    encounters: [
      { x: 1340, w: 1320, waves: [[L('bhayangkara', 420), L('bhayangkara', 520, 0.15), L('bhayangkara', 610, 0.3)], [L('tamtama', 440), L('jemparing', -520, 0.5)]] },
      { x: 2840, w: 1360, waves: [[L('bhayangkara', 440), L('banaspati', -420, 0.4), L('banaspati', 540, 0.7)], [P('bhayangkara', 440, 'Bekel Bhayangkara', 3, 'lembu')], [L('pamor', 440), L('bhayangkara', -470, 0.4), L('begal2', 560, 0.8)]] },
      { x: 4400, w: 1400, waves: [[L('rontek', 430), L('bhayangkara', -470, 0.8)], [L('banaspati', 420), L('banaspati', -420), L('banaspati', 540, 0.5), L('bhayangkara', 480, 0.8)], [L('bhayangkara', 440), L('bhayangkara', -460), L('pamor', 560, 0.7)]] },
    ],
    rintang: [{ x0: 1980, x1: 2140, jenis: 'petir', tiap: 1.2 }, { x0: 3480, x1: 3600, jenis: 'petir', tiap: 1.1 }, { x0: 5160, x1: 5480, jenis: 'petir', tiap: 0.9 }],
    boss: { k: 'gajahmada', nama: 'Gajah Mada', x: 5850, w: 1440, before: 'gajahBefore', mid: 'gajahMid', after: 'gajahAfter' },
  },
  sancang: {
    id: 'sancang', no: 'Babak IX', name: 'Maung Sancang', sub: 'Leuweung Sancang, tutur Sunda', length: 6200,
    ground: hills(20, 10, 4900), intro: 'introSancang',
    platforms: [{ x: 1420, y: -168, w: 220 }, { x: 2380, y: -170, w: 230 }, { x: 2700, y: -280, w: 190 }, { x: 4060, y: -168, w: 230 }],
    stones: [{ x: 420, lore: 'kujang' }, { x: 2140, lore: 'maung' }],
    encounters: [
      { x: 1120, w: 1320, waves: [[L('begal2', 440), L('begal', -460, 0.2), L('begal2', 600, 0.4)], [L('begal2', 440), L('maung', -500, 0.5), L('maung', 580, 1.4)]] },
      { x: 2640, w: 1360, waves: [[L('maung', 440), L('maung', -480, 0.6), L('begal2', 580, 1)], [P('maung', 460, 'Maung Tua Sancang', 10, 'gineng')], [L('maung', 440), L('maung', -480, 0.3), L('begal2', 560, 0.7), L('banaspati', 480, 1)]] },
      { x: 4060, w: 1380, waves: [[L('begal2', 440), L('begal', -460), L('maung', 580, 0.5), L('maung', -560, 1.4)], [L('banaspati', 420), L('banaspati', -440), L('pamor', 560, 0.7), L('begal2', -480, 1)], [L('rontek', 430), L('maung', -500, 0.8), L('maung', 580, 1.6), L('pamor', -460, 2.4)]] },
    ],
    rintang: [{ x0: 1800, x1: 2080, jenis: 'cakar', tiap: 1.1 }, { x0: 3350, x1: 3850, jenis: 'cakar', tiap: 1 }, { x0: 4780, x1: 5080, jenis: 'cakar', tiap: 0.85 }],
    boss: { k: 'siliwangi', nama: 'Prabu Siliwangi', x: 5450, w: 1440, before: 'siliBefore', mid: 'siliMid', after: 'siliAfter' },
  },
  santang: {
    id: 'santang', no: 'Babak X', name: 'Kian Santang', sub: 'Godog, Garut, tutur Sunda', length: 6500,
    ground: hills(22, 9, 5200), intro: 'introSantang',
    platforms: [{ x: 1420, y: -168, w: 230 }, { x: 2760, y: -168, w: 220 }, { x: 3090, y: -276, w: 190 }, { x: 4460, y: -168, w: 240 }],
    stones: [{ x: 420, lore: 'kiansantang' }, { x: 3640, lore: 'godog' }],
    encounters: [
      { x: 1120, w: 1320, waves: [[L('begal2', 440), L('pamor', -470, 0.3)], [L('maung', 440), L('maung', -490, 0.5), L('begal2', 580, 1)]] },
      { x: 2780, w: 1360, waves: [[L('pamor', 440), L('begal2', -460, 0.3), L('banaspati', 540, 0.8)], [A('pamor', 450, 'Jawara Godog'), L('maung', -500, 0.9)], [L('rontek', 430), L('banaspati', -420, 0.4), L('banaspati', 540, 0.9)]] },
      { x: 4300, w: 1400, waves: [[L('maung', 440), L('pamor', -470, 0.4), L('maung', 580, 0.9)], [L('rontek', 430), L('begal2', -460, 0.4), L('begal2', 560, 0.8)], [L('pamor', 440), L('pamor', -460, 0.3), L('maung', 580, 0.8), L('banaspati', -540, 1.2)]] },
    ],
    rintang: [{ x0: 1800, x1: 2060, jenis: 'petir', tiap: 1.1 }, { x0: 3440, x1: 3560, jenis: 'cakar', tiap: 1 }, { x0: 5020, x1: 5320, jenis: 'petir', tiap: 0.9 }],
    boss: { k: 'kiansantang', nama: 'Raden Kian Santang', x: 5750, w: 1440, before: 'santangBefore', mid: 'santangMid', after: 'santangAfter' },
  },
  parangwesi: {
    id: 'parangwesi', no: 'Babak XI', name: 'Parangwesi', sub: 'Negeri aksara, cerita karangan', length: 6600,
    ground: hills(20, 9, 5300), intro: 'introParangwesi',
    platforms: [{ x: 1430, y: -168, w: 230 }, { x: 2760, y: -168, w: 220 }, { x: 3100, y: -276, w: 190 }, { x: 4520, y: -168, w: 240 }],
    stones: [{ x: 420, lore: 'parangwesi' }, { x: 3660, lore: 'lontar' }],
    encounters: [
      { x: 1120, w: 1320, waves: [[L('begal2', 440), L('begal', -460, 0.3)], [L('pamor', 440), L('begal2', -470, 0.4), L('banaspati', 540, 0.9)]] },
      { x: 2780, w: 1360, waves: [[L('bhayangkara', 440), L('banaspati', -440, 0.5)], [A('pamor', 450, 'Penjaga Gerbang Aksara'), L('begal2', -490, 0.9)], [L('rontek', 430), L('banaspati', -420, 0.4), L('banaspati', 540, 0.9)]] },
      { x: 4360, w: 1400, waves: [[L('bhayangkara', 440), L('pamor', -470, 0.4), L('begal2', 580, 0.9)], [L('rontek', 430), L('banaspati', -460, 0.4), L('bhayangkara', 560, 0.8)], [L('pamor', 440), L('pamor', -460, 0.3), L('banaspati', 540, 0.8), L('banaspati', -540, 1.2)]] },
    ],
    rintang: [{ x0: 1800, x1: 2060, jenis: 'tombak', tiap: 1.1 }, { x0: 3440, x1: 3560, jenis: 'petir', tiap: 1 }, { x0: 5040, x1: 5340, jenis: 'tombak', tiap: 0.9 }],
    boss: { k: 'arga', nama: 'Prabu Arga Wisesa', x: 5850, w: 1440, before: 'argaBefore', mid: 'argaMid', after: 'argaAfter' },
  },
  demak: {
    id: 'demak', no: 'Babak XII', name: 'Sunda Kelapa', sub: 'Demak, tahun 1527', length: 6900,
    ground: hills(9, 5, 5500), intro: 'introDemak',
    platforms: [{ x: 1430, y: -168, w: 220 }, { x: 3080, y: -170, w: 230 }, { x: 3400, y: -272, w: 180 }, { x: 4940, y: -168, w: 230 }],
    stones: [{ x: 420, lore: 'demak' }, { x: 3680, lore: 'sundakelapa' }], temu: [{ x: 1990, who: 'fatahillah', dialog: 'fatahillahTemu', beri: 'nagasasra' }],
    encounters: [
      { x: 1120, w: 1300, waves: [[L('serdadu', 440)], [L('serdadu', 460), L('serdadu', -470, 0.4)]] },
      { x: 2880, w: 1340, waves: [[L('bedil', 520), L('serdadu', 400, 0.3)], [L('serdadu', -460), L('serdadu', 440, 0.3), L('bedil', 560, 0.8)]] },
      { x: 4470, w: 1380, waves: [[L('bedil', 540), L('bedil', -540, 0.4)], [A('serdadu', 440, 'Pembawa Panji'), L('bedil', -520, 1.2)], [L('serdadu', 440), L('serdadu', -460, 0.3), L('bedil', 580, 0.8)]] },
    ],
    meriam: [2800, 4560, 5500, 6380],
    rintang: [{ x0: 3760, x1: 4050, jenis: 'meriam', tiap: 1.1 }, { x0: 5200, x1: 5520, jenis: 'meriam', tiap: 0.95 }],
    boss: { k: 'kapitan', nama: 'Kapitan Portugis', x: 5980, w: 1440, before: 'kapitanBefore', mid: 'kapitanMid', after: 'kapitanAfter' },
  },
  sela: {
    id: 'sela', no: 'Babak XIII', name: 'Lawang Bledheg', sub: 'Sela, tutur zaman Demak', length: 6600,
    ground: hills(8, 4, 5300), intro: 'introSela',
    platforms: [{ x: 1430, y: -168, w: 230 }, { x: 3080, y: -168, w: 220 }, { x: 3420, y: -274, w: 190 }, { x: 4640, y: -168, w: 240 }],
    stones: [{ x: 420, lore: 'sela' }, { x: 3660, lore: 'lawangbledheg' }], temu: [{ x: 1990, who: 'sela', dialog: 'selaTemu' }],
    encounters: [
      { x: 1120, w: 1300, waves: [[L('begal', 440), L('begal2', -470, 0.3)], [L('selendang', 440), L('begal2', -460, 0.4), L('jagabaya', 580, 0.9)]] },
      { x: 2860, w: 1340, waves: [[L('rontek', 430), L('banaspati', -440, 0.5)], [A('pamor', 450, 'Jawara Sawah'), L('begal2', -480, 0.9)], [L('banaspati', 420), L('banaspati', -420, 0.3), L('rontek', 540, 0.8)]] },
      { x: 4420, w: 1380, waves: [[L('prajurit', 440), L('pamor', -470, 0.4), L('begal2', 580, 0.9)], [L('rontek', 430), L('banaspati', -460, 0.4), L('prajurit', 560, 0.8)], [L('pamor', 440), L('pamor', -460, 0.3), L('banaspati', 540, 0.8), L('banaspati', -540, 1.2)]] },
    ],
    rintang: [{ x0: 1700, x1: 1900, jenis: 'petir', tiap: 1.2 }, { x0: 2460, x1: 2680, jenis: 'petir', tiap: 1 }, { x0: 4060, x1: 4280, jenis: 'petir', tiap: 0.95 }, { x0: 5240, x1: 5500, jenis: 'petir', tiap: 0.85 }],
    boss: { k: 'bledheg', nama: 'Sang Bledheg', x: 5850, w: 1440, before: 'bledhegBefore', mid: 'bledhegMid', after: 'bledhegAfter' },
  },
  jipang: {
    id: 'jipang', no: 'Babak XIV', name: 'Sungai Merah Jipang', sub: 'Tepi Bengawan, abad ke-16', length: 6600,
    ground: hills(12, 6, 5300), intro: 'introJipang',
    platforms: [{ x: 1360, y: -165, w: 230 }, { x: 1720, y: -275, w: 200 }, { x: 3300, y: -170, w: 240 }, { x: 4560, y: -165, w: 230 }],
    stones: [{ x: 420, lore: 'kober' }, { x: 3600, lore: 'pancasona' }],
    encounters: [
      { x: 1180, w: 1320, waves: [[L('prajurit', 440), L('prajurit', -460), L('begal2', 560, 0.5)], [L('turangga', 510), L('selendang', -460, 1.4)]] },
      { x: 2820, w: 1360, waves: [[L('rontek', 430), L('prajurit', -470, 0.6)], [P('turangga', 510, 'Senapati Bengawan', 7, 'mliwis')], [L('banaspati', 420), L('banaspati', -420, 0.2), L('banaspati', 540, 0.4), L('prajurit', -520, 0.8)]] },
      { x: 4400, w: 1400, waves: [[L('turangga', 520), L('prajurit', -460, 1.2), L('banaspati', 560, 1.8)], [L('rontek', 430), L('rontek', -470, 0.8)], [L('tamtama', 440), L('prajurit', -460), L('jemparing', 540), L('banaspati', -540, 0.8)]] },
    ],
    rintang: [{ x0: 1880, x1: 2160, jenis: 'kuda', tiap: 2.6 }, { x0: 3620, x1: 3720, jenis: 'kuda', tiap: 2.6 }, { x0: 5120, x1: 5470, jenis: 'kuda', tiap: 2.2 }],
    boss: { k: 'penangsang', nama: 'Arya Penangsang', x: 5850, w: 1440, before: 'penBefore', mid: 'penMid', after: 'penAfter' },
  },
  mentaok: {
    id: 'mentaok', no: 'Babak XV', name: 'Alas Mentaok', sub: 'Cikal bakal Mataram, abad ke-16', length: 6500,
    ground: hills(16, 8, 5200), intro: 'introMentaok',
    platforms: [{ x: 1300, y: -168, w: 230 }, { x: 2560, y: -165, w: 220 }, { x: 2900, y: -275, w: 200 }, { x: 4300, y: -168, w: 240 }],
    stones: [{ x: 420, lore: 'plered' }, { x: 2060, lore: 'mentaok' }],
    encounters: [
      { x: 1160, w: 1320, waves: [[L('banaspati', 420), L('banaspati', -440), L('prajurit', 520, 0.5)], [L('jagabaya', 440), L('jemparing', -520), L('banaspati', 560, 0.7)]] },
      { x: 2740, w: 1380, tahan: 42, waves: [[L('prajurit', 460), L('maung', -500), L('begal2', 540), L('banaspati', -420), L('pamor', 480), L('prajurit', -470), L('banaspati', 440), L('maung', 520), L('rontek', -430), L('begal', 480)]] },
      { x: 4280, w: 1400, waves: [[L('turangga', 520), L('pamor', -460, 1.2)], [L('rontek', 430), L('rontek', -470, 0.6)], [L('banaspati', 420), L('banaspati', -420), L('begal2', 520, 0.3), L('maung', -560, 0.8)]] },
    ],
    rintang: [{ x0: 1860, x1: 2010, jenis: 'tombak', tiap: 1 }, { x0: 3480, x1: 3540, jenis: 'tombak', tiap: 1 }, { x0: 5020, x1: 5380, jenis: 'tombak', tiap: 0.8 }],
    boss: { k: 'sutawijaya', nama: 'Danang Sutawijaya', x: 5750, w: 1440, before: 'sutaBefore', mid: 'sutaMid', after: 'sutaAfter' },
  },
  merapi: {
    id: 'merapi', no: 'Babak XVI', name: 'Kerajaan Merapi', sub: 'Lereng Merapi, cerita rakyat', length: 7000,
    ground: hills(28, 13, 5700), intro: 'introMerapi', bangkit: true,
    platforms: [{ x: 1500, y: -168, w: 220 }, { x: 2900, y: -168, w: 230 }, { x: 3240, y: -278, w: 190 }, { x: 4700, y: -168, w: 240 }],
    stones: [{ x: 420, lore: 'lampir' }, { x: 3880, lore: 'pecut' }], temu: [{ x: 2190, who: 'datuk', dialog: 'datukTemu', beri: 'pecut' }, { x: 700, who: 'ajar', dialog: 'ajarTemu' }],
    encounters: [
      { x: 1240, w: 1320, waves: [[L('begal', 420), L('begal2', 520, 0.2)], [P('pamor', 440, 'Sura Lodra', 8, 'lebur', 'ajarBebas'), L('begal2', -470, 0.5), L('banaspati', 540, 0.9)]] },
      { x: 3060, w: 1380, waves: [[L('begal', 380), L('begal2', 470, 0.1), L('begal', 560, 0.2), L('begal2', 650, 0.3)], [A('rontek', 430, 'Penunggu Lulumbang'), L('banaspati', -440, 0.8)], [L('prajurit', 440), L('pamor', -470, 0.4), L('bhayangkara', 560, 0.8)]] },
      { x: 4700, w: 1400, waves: [[A('bhayangkara', 440, 'Bekel Bhayangkara'), L('begal2', -470, 0.6)], [A('turangga', 520, 'Senapati Bengawan'), L('prajurit', -460, 1.2)], [L('rontek', 430), L('prajurit', -470, 0.4), L('pamor', 560, 0.9), L('banaspati', -540, 1.3)]] },
    ],
    rintang: [{ x0: 1780, x1: 2010, jenis: 'bara', tiap: 1 }, { x0: 3700, x1: 3840, jenis: 'bara', tiap: 0.95 }, { x0: 5440, x1: 5800, jenis: 'bara', tiap: 0.75 }],
    boss: { k: 'lampir', nama: 'Mak Lampir', x: 6250, w: 1440, before: 'lampirBefore', mid: 'lampirMid', after: 'lampirAfter' },
  },
  medang: {
    id: 'medang', no: 'Babak XVII', name: 'Medang Kamulan', sub: 'Pesisir selatan, dongeng Aji Saka', length: 7100,
    ground: hills(14, 7, 5800), intro: 'introMedang',
    platforms: [{ x: 1440, y: -168, w: 230 }, { x: 2900, y: -168, w: 230 }, { x: 3240, y: -278, w: 200 }, { x: 4700, y: -168, w: 240 }],
    stones: [{ x: 420, lore: 'cengkar' }, { x: 3880, lore: 'aksara' }], temu: [{ x: 2190, who: 'ajisaka', dialog: 'sakaTemu' }],
    encounters: [
      { x: 1180, w: 1340, waves: [[L('buaya', 440), L('buaya', -480, 0.7)], [L('prajurit', 440), L('begal2', -460, 0.4), L('buaya', 580, 0.9)]] },
      { x: 3060, w: 1380, waves: [[L('buaya', 430), L('bhayangkara', -470, 0.4), L('banaspati', 540, 0.8)], [A('rontek', 430, 'Jagal Medang'), L('buaya', -500, 1.2)], [L('pamor', 440), L('prajurit', -470, 0.4), L('buaya', 580, 0.8), L('buaya', -560, 1.4)]] },
      { x: 4700, w: 1400, waves: [[L('turangga', 520), L('buaya', -470, 1.1)], [L('rontek', 430), L('bhayangkara', -470, 0.4), L('banaspati', 540, 0.9)], [L('buaya', 440), L('buaya', -480, 0.3), L('pamor', 560, 0.7), L('prajurit', -560, 1.1)]] },
    ],
    rintang: [{ x0: 1760, x1: 2030, jenis: 'ombak', tiap: 1.9 }, { x0: 3690, x1: 3830, jenis: 'ombak', tiap: 1.8 }, { x0: 5420, x1: 5840, jenis: 'ombak', tiap: 1.5 }],
    boss: { k: 'cengkar', nama: 'Prabu Dewata Cengkar', x: 6350, w: 1440, before: 'cengkarBefore', mid: 'cengkarMid', after: 'cengkarAfter' },
  },
  gelanggang: {
    id: 'gelanggang', no: 'Sesudah tamat', name: 'Gelanggang Tanpa Akhir', sub: 'Punggawa datang tiap lima gelombang', length: 1700,
    ground: () => 0,
    platforms: [{ x: 480, y: -170, w: 220 }, { x: 1220, y: -170, w: 220 }], stones: [],
    encounters: [{ x: 850, w: 1440, waves: [] }], endless: true,
  },
};

/** Pusaka yang sudah direbut sebelum sebuah babak, bila ceritanya diikuti berurutan. */
export const warisan = (id: StageId): PusakaId[] => URUT.slice(0, URUT.indexOf(id)).flatMap((q) => { const b = STAGES[q].boss; return b ? [HADIAH[b.k]] : []; });

/** Semua ajian yang bisa direbut di sebuah babak: dari punggawanya, prasastinya, lalu tokohnya. */
export const ajianBabak = (id: StageId): AjianId[] => { const s = STAGES[id]; return [...s.encounters.flatMap((e) => e.waves.flat().flatMap((q) => (q.pun?.ajian ? [q.pun.ajian] : []))), ...s.stones.flatMap((q) => (q.unlock ? [q.unlock] : [])), ...(s.boss && WARISAN[s.boss.k] ? [WARISAN[s.boss.k]!] : [])]; };
/** Ajian yang sudah dimiliki sebelum sebuah babak, bila ceritanya diikuti berurutan. Segara Geni dikuasai sejak awal. */
export const bekalAjian = (id: StageId): AjianId[] => [1, ...URUT.slice(0, URUT.indexOf(id)).flatMap(ajianBabak)];

/** Yang datang ke gelanggang tiap gelombang kelima. Tokoh cukup dikalahkan sekali, di babaknya sendiri; di sini hanya punggawanya yang kembali. */
export const PULANG: Spawn[] = [A('rontek', 430, 'Penunggu Lulumbang'), A('bhayangkara', 440, 'Bekel Bhayangkara'), A('maung', 460, 'Maung Tua Sancang'), A('turangga', 510, 'Senapati Bengawan'), A('rontek', 430, 'Jagal Medang'), A('tartar', 440, 'Perwira Tartar'), A('semut', 460, 'Semut Tua Samudra')];
/** Gelombang gelanggang: anggaran naik, dan punggawa bergiliran tiap gelombang kelima. Sesudah semuanya datang, mereka datang berdua. */
export function endlessWave(n: number, r: () => number): Spawn[] {
  if (n % 5 === 0) { const i = n / 5 - 1, l = PULANG.length; return i < l ? [{ ...PULANG[i]! }] : [{ ...PULANG[i % l]! }, { ...PULANG[(i + 2) % l]!, dx: -470, delay: 0.8 }]; }
  const cost: Record<string, number> = { begal: 1, begal2: 1.4, pamor: 2, turangga: 3.5, banaspati: 1.3, prajurit: 1.8, bhayangkara: 2.1, maung: 1.9, buaya: 2, semut: 1.2, hulubalang: 1.9, rontek: 3.4, tartar: 1.6, pemanah: 1.5, selendang: 2.1, jemparing: 1.7, tamtama: 2.1, jagabaya: 2.4 };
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
