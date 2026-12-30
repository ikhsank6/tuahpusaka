import type { PusakaId } from '../gfx/keris.ts';

/** Pendekar yang bisa dimainkan; urutannya dipakai panggung pilih, rekaman suara, dan tes. */
export const PENJAGA = { panji: 'Panji', anjani: 'Anjani', jaka: 'Jaka' } as const;
export type HeroId = keyof typeof PENJAGA;
export const HEROES = Object.keys(PENJAGA) as HeroId[];

export type AjianId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19;
export type EnemyKind = 'begal' | 'begal2' | 'pamor' | 'turangga' | 'prajurit' | 'banaspati' | 'rontek' | 'maung' | 'bhayangkara' | 'buaya' | 'tartar' | 'pemanah' | 'pengging' | 'jin' | 'serdadu' | 'bedil' | 'prajuritchola' | 'pemanahchola' | 'hulubalang' | 'semut' | 'prajuritdaha' | 'selendang' | 'jemparing' | 'tamtama' | 'jagabaya' | Bos;
export type Bos = 'bandung' | 'chola' | 'arok' | 'kertajaya' | 'ikemese' | 'beraim' | 'gajahmada' | 'siliwangi' | 'kiansantang' | 'arga' | 'kapitan' | 'bledheg' | 'penangsang' | 'sutawijaya' | 'lampir' | 'cengkar' | 'jayabaya';
/** Pusaka yang direbut dari tiap tokoh. */
export const HADIAH: Record<Bos, PusakaId> = { bandung: 'gada', chola: 'cakra', jayabaya: 'teken', arok: 'gandring', kertajaya: 'candrasa', ikemese: 'trisula', beraim: 'rencong', gajahmada: 'palapa', siliwangi: 'kujang', kiansantang: 'kaboa', arga: 'sabdawesi', kapitan: 'nagasasra', bledheg: 'bende', penangsang: 'kober', sutawijaya: 'plered', lampir: 'pecut', cengkar: 'mahkota' };
/** Pusaka yang dikenakan, bukan digenggam: tidak ikut urutan ganti senjata. */
export const DIKENAKAN: ReadonlySet<PusakaId> = new Set<PusakaId>(['mahkota']);
/** Gelar bagi yang mengalahkan Prabu Dewata Cengkar. */
export const GELAR = 'Sakti Mandraguna';
/** Pusaka terakhir yang bisa digenggam. */
export const genggaman = (punya: readonly PusakaId[]): PusakaId => punya.filter((q) => !DIKENAKAN.has(q)).at(-1) ?? 'lurus';
/** Ajian yang ikut berpindah tangan: ajian yang tadi dipakai tokoh itu melawanmu. Prabu Dewata Cengkar tidak punya ilmu, hanya lapar. */
export const WARISAN: Partial<Record<Bos, AjianId>> = { bandung: 13, chola: 15, arok: 5, ikemese: 12, beraim: 16, gajahmada: 4, siliwangi: 6, kiansantang: 18, arga: 19, kapitan: 14, bledheg: 17, penangsang: 9, sutawijaya: 11 };
/** Semua tokoh, menurut urutan ceritanya. */
export const TOKOH = Object.keys(HADIAH) as Bos[];
/** Punggawa: lawan bernama di tengah babak. Lebih liat, tidak mudah goyah, lebih rapat menyerang, dan menjaga satu ajian. */
export const PUNGGAWA = { hp: 3.2, poise: 48, jeda: 0.7 };
/** Musuh sakti bangkit sekali bila rebah di tanah: berapa detik raganya diam (`lama` untuk punggawa), dan bagian nyawa yang kembali. `lampir`: bagian nyawa Mak Lampir sendiri saat ia menolak mati. */
export const BANGKIT = { lama: 2.4, rontek: 3, nyawa: 0.5, lampir: 0.3 };
/** Prabu Dewata Cengkar: nyawa yang ia pulihkan dari satu gigitan, dan pukulan periuk yang ditendang balik kepadanya. */
export const LAHAP = { nyawa: 45, periuk: 46 };
/** Kilat di ujung Pecut Amarasuli: menyambar sekitar sasaran tiap tebasan berat. */
export const KILAT = { jari: 175, dmg: 13 };
/** Anak panah: laju, dan tinggi lintasannya dari tanah. Yang setinggi dada lewat di atas orang menunduk, yang setinggi lutut harus dilompati. */
export const PANAH = { laju: 640, dada: 135, lutut: 44, balas: 2.5 };
/** Lesung Prambanan: `pukul` hantaman membangunkan ayam, lalu fajar palsu bertahan `fajar` detik dan lesungnya diam `jeda` detik sesudahnya.
 *  `malam`: bagian luka yang masih menembus jin selama gelap. */
export const LESUNG = { pukul: 3, fajar: 5, jeda: 12, malam: 0.5 };
/** Teken Jayabaya: tebasan pada lawan yang baru mengangkat senjata terbaca lebih dulu, lukanya dikali ini. */
export const WASKITA = 1.6;
/** Candrasa Panjalu: tebasan berat membuat prajurit di sekitar sasaran berlutut, dan menggerus keseimbangan tokoh. */
export const CANDRASA = { jari: 180, bos: 24 };
/** Tahta di ujung tombak (Dandang Gendis): tinggi duduknya di atas jangkauan tebasan dari tanah. `runtuh`: bagian nyawa yang harus terkikis supaya ia terguling. */
export const TAHTA = { tinggi: 260, naik: 0.5, angkat: 0.24, jeda: 0.55, runtuh: 0.05 };
/** Gaung Bende Kiai Becak: gelombang di tanah ke depan dan ke belakang sesudah tebasan berat. */
export const BENDE = { dmg: 8, laju: 620, lama: 0.42 };
/** Akar Tongkat Kaboa: lama lawan terikat sesudah kena tebasan berat (`ikatBos` untuk tokoh). */
export const KABOA = { ikat: 1.4, ikatBos: 0.35 };
/** Guncangan Gada Prabu Baka: menjalar di sekitar sasaran tiap pukulan berat. */
export const GUNCANG = { jari: 150, dmg: 10 };
/** Peluru bedil: jauh lebih cepat daripada anak panah. */
export const PELURU = { laju: 1000 };
/** Meriam pantai: `pukul` hantaman menyulut sumbunya, `sumbu` detik kemudian ia menembak searah hadap, lalu dingin `jeda` detik.
 *  `bos`: keseimbangan tokoh yang terkena. */
export const MERIAM = { pukul: 2, sumbu: 0.6, laju: 1150, dmg: 70, jeda: 10, bos: 80 };
/** Naga Keris Nagasasra: menerjang dari tiap tebasan berat. */
export const NAGA = { dmg: 12, laju: 900, lama: 0.45 };
/** Cakra Ratna: roda yang dilempar tiap tebasan berat, melambat sebesar `rem`, lalu pulang ke tangan. */
export const CAKRA = { dmg: 11, laju: 1100, rem: 1500 };
/** Sumpah Telaga Batu: jangkauan tujuh naga, dan berapa detik lawan terikat (`ikatBos` untuk tokoh). */
export const TELAGA = { jari: 430, dmg: 24, ikat: 3.2, ikatBos: 1.2 };
/** Rencong: tikaman melukai sekian kali lebih dalam, dan tiap kena mengikis ilmu kebal sekian detik. */
export const RENCONG = { tikam: 1.5, kikis: 0.9 };
/** Ilmu kebal Tun Beraim Bapa: bertahan `lama` detik, dan bagian luka yang masih masuk dari bilah selain rencong. */
export const KEBAL = { lama: 8, sisa: 0.3 };
/** Genta Donya: jatuh `jauh` langkah di depan dalam `jatuh` detik, menimpa selebar `jari`, lalu berdentang. Tiap dentang melukai dan menggoyahkan semua dalam `gaung`; `bos` untuk keseimbangan tokoh. */
export const GENTA = { jauh: 190, jatuh: 0.24, jari: 120, dmg: 26, dentang: 3, jeda: 0.38, gaung: 430, luka: 7, bos: 14 };
/** Tameng Waja: bagian luka yang masih menembus, dan luka balik bagi yang memukul. */
export const WAJA = { sisa: 0.25, balas: 14 };
/** Ajian Balasewu: tiga barisan prajurit bayangan yang menerjang beruntun. */
/** Bledek Sewu: tiap gelombang, `n` petir menjalar ke kanan dan kiri. Gelombang kedua mengisi celah yang pertama. Satu lawan kena sekali per gelombang. */
export const BLEDEKSEWU = { gelombang: 2, n: 6, awal: 80, langkah: 130, jeda: 0.08, selang: 0.34, dmg: 22, jari: 85 };
/** Petir Siliwangi: `sambaran` loncatan beruntun. Yang pertama mencari sejauh `awal`, berikutnya sejauh `loncat` dari lawan terakhir.
 *  Tiap loncatan melemah `luruh`, dan satu lawan paling banyak kena `ulang` kali. */
export const PETIRSILI = { sambaran: 5, jeda: 0.15, awal: 620, loncat: 470, dmg: 40, luruh: 3, ulang: 2 };
/** Sabda Aksara: pusaran sejauh `jauh` di depan menyeret lawan biasa dalam `jari` sebanyak `tarikan` kali, lalu meledak. */
export const SABDA = { jauh: 250, jari: 340, tarikan: 18, selang: 0.05, seret: 26, luka: 4, dmg: 38 };
/** Sabda Aksara milik Prabu Arga Wisesa: berpusar `lama` detik, menyeret pemain secepat `tarik`, lalu meledak selebar `ledak`. */
export const SABDABOS = { ancang: 0.45, lama: 1.05, jari: 400, tarik: 120, ledak: 140, dmg: 16 };
/** Pedang Sabdawesi: aksara yang ditorehkan tebasan berat meledak sesudah `tunda` detik. */
export const TOREH = { tunda: 0.6, dmg: 16 };
export const BALASEWU = { barisan: 3, jeda: 0.3, laju: 640, dmg: 18, lebar: 130 };
/** Kenaikan per babak, mengikuti kesaktian yang diraih sepanjang cerita. */
export const TANGGUH = { hp: 0.09, hpTokoh: 0.012, dmg: 0.105, sigap: 0.024, napasTokoh: 0.016, poiseTokoh: 0.042 };
/** Negeri yang disebut dalam sumpah Gajah Mada menurut Pararaton; tiap nama satu tombak. */
export const NEGERI = ['Gurun', 'Seran', 'Tanjungpura', 'Haru', 'Pahang', 'Dompo', 'Bali', 'Sunda', 'Palembang', 'Tumasik'] as const;
/** Tokoh yang ditebas beruntun akan menangkis lalu membalas. `kesal`: ambang tebasan sebelum dan sesudah berganti fase.
 *  `tegar`: tambahan keseimbangannya tiap kali pernah dipatahkan. */
export const TANGKIS = { kesal: [7, 5], sigap: 0.16, reda: 0.65, lama: 0.8, balas: 0.26, dmg: 0.035, tegar: 0.35 } as const;
/** [belakang, atas, depan, bawah] relatif kaki tokoh, x positif = arah hadap */
export type Box = readonly [number, number, number, number];

export interface Arc { r: number; from: number; to: number; w: number; cy: number; cx: number; squash?: number }
export interface Move {
  clip: string; dur: number; a0: number; a1: number; box: Box; dmg: number; kb: number; lift: number;
  stop: number; lunge: number; cancel: number; heavy?: boolean; thrust?: boolean; arc?: Arc; /** saat hantaman berikutnya dalam gerakan yang sama */ ulang?: readonly number[];
}

export const MOVES = {
  atk1: { clip: 'atk1', dur: 0.34, a0: 0.08, a1: 0.16, box: [-20, -190, 170, -10], dmg: 8, kb: 90, lift: 0, stop: 0.045, lunge: 190, cancel: 0.2, arc: { r: 158, from: 236, to: 42, w: 46, cx: 14, cy: -112 } },
  atk2: { clip: 'atk2', dur: 0.34, a0: 0.08, a1: 0.16, box: [-20, -200, 170, -10], dmg: 8, kb: 100, lift: 0, stop: 0.045, lunge: 190, cancel: 0.2, arc: { r: 160, from: 42, to: 226, w: 48, cx: 14, cy: -110 } },
  atk3: { clip: 'atk3', dur: 0.36, a0: 0.1, a1: 0.18, box: [0, -160, 225, -60], dmg: 11, kb: 190, lift: 0, stop: 0.06, lunge: 420, cancel: 0.22, thrust: true },
  atk4: { clip: 'atk4', dur: 0.56, a0: 0.18, a1: 0.28, box: [-70, -230, 200, 10], dmg: 20, kb: 460, lift: 430, stop: 0.12, lunge: 260, cancel: 0.42, heavy: true, arc: { r: 194, from: 292, to: 50, w: 72, cx: 10, cy: -112 } },
  sapu: { clip: 'sapu', dur: 0.42, a0: 0.1, a1: 0.2, box: [-60, -74, 180, 12], dmg: 9, kb: 150, lift: 270, stop: 0.06, lunge: 90, cancel: 0.28, arc: { r: 172, from: -96, to: 96, w: 54, cx: 8, cy: -34, squash: 0.3 } },
  launcher: { clip: 'launcher', dur: 0.42, a0: 0.12, a1: 0.22, box: [-20, -250, 150, 10], dmg: 11, kb: 40, lift: 860, stop: 0.08, lunge: 120, cancel: 0.24, heavy: true, arc: { r: 172, from: 46, to: 232, w: 60, cx: 20, cy: -118 } },
  air1: { clip: 'air1', dur: 0.28, a0: 0.07, a1: 0.15, box: [-20, -210, 165, 20], dmg: 7, kb: 30, lift: 260, stop: 0.045, lunge: 90, cancel: 0.17, arc: { r: 150, from: 234, to: 8, w: 44, cx: 12, cy: -112 } },
  air2: { clip: 'air2', dur: 0.28, a0: 0.07, a1: 0.15, box: [-20, -220, 165, 20], dmg: 7, kb: 30, lift: 280, stop: 0.045, lunge: 90, cancel: 0.17, arc: { r: 152, from: -30, to: 204, w: 46, cx: 12, cy: -112 } },
  air3: { clip: 'air3', dur: 0.4, a0: 0.13, a1: 0.22, box: [-60, -240, 180, 50], dmg: 15, kb: 240, lift: -900, stop: 0.1, lunge: 60, cancel: 0.3, heavy: true, arc: { r: 182, from: 300, to: -6, w: 66, cx: 8, cy: -112 } },
  dashAtk: { clip: 'dashAtk', dur: 0.36, a0: 0.05, a1: 0.18, box: [-40, -160, 210, -30], dmg: 13, kb: 210, lift: 0, stop: 0.06, lunge: 720, cancel: 0.24, thrust: true },
  // Kombo penutup: lahir dari urutan tebasan, bukan dari tombol tersendiri.
  puting: { clip: 'puting', dur: 0.62, a0: 0.08, a1: 0.2, ulang: [0.3], box: [-178, -170, 178, 12], dmg: 13, kb: 170, lift: 320, stop: 0.06, lunge: 210, cancel: 0.46, heavy: true, arc: { r: 176, from: -84, to: 264, w: 58, cx: 0, cy: -92, squash: 0.42 } },
  sundul: { clip: 'launcher', dur: 0.46, a0: 0.1, a1: 0.24, box: [-30, -300, 165, 10], dmg: 18, kb: 40, lift: 980, stop: 0.09, lunge: 90, cancel: 0.3, heavy: true, arc: { r: 204, from: 30, to: 250, w: 74, cx: 16, cy: -132 } },
  purnama: { clip: 'atk1', dur: 0.46, a0: 0.1, a1: 0.18, box: [-20, -200, 180, 0], dmg: 16, kb: 260, lift: 0, stop: 0.07, lunge: -60, cancel: 0.34, heavy: true, arc: { r: 180, from: 240, to: 30, w: 66, cx: 12, cy: -112 } },
  kitiran: { clip: 'kitiran', dur: 0.54, a0: 0.05, a1: 0.13, ulang: [0.2, 0.35], box: [-150, -230, 150, 40], dmg: 7, kb: 40, lift: 300, stop: 0.035, lunge: 40, cancel: 0.44, arc: { r: 164, from: -84, to: 264, w: 46, cx: 0, cy: -104, squash: 0.8 } },
} satisfies Record<string, Move>;
export type MoveId = keyof typeof MOVES;
export const GROUND_CHAIN: MoveId[] = ['atk1', 'atk2', 'atk3', 'atk4'];
export const AIR_CHAIN: MoveId[] = ['air1', 'air2', 'air3'];
/** Kombo yang namanya diserukan di layar. */
export const JURUS: Partial<Record<MoveId, string>> = { puting: 'Puting Beliung', sundul: 'Sundul Langit', purnama: 'Tebas Purnama', kitiran: 'Kitiran' };
/** Lama menahan tebasan sebelum Tebas Purnama siap dilepas. */
export const TAHAN = 0.6;

export const PUSAKA: Record<PusakaId, { name: string; dmg: number; speed: number; reach: number; color: string; core: string; desc: string }> = {
  gada: { name: 'Gada Prabu Baka', dmg: 1.14, speed: 0.9, reach: 1.02, color: '#ffab6b', core: '#fff1d6', desc: 'Gada ayah Roro Jonggrang. Pukulan beratnya mengguncang tanah di sekitar sasaran, dan lesung berbunyi dua kali lebih keras.' },
  nagasasra: { name: 'Keris Nagasasra', dmg: 1.05, speed: 1.02, reach: 1, color: '#ffd35a', core: '#fff7d6', desc: 'Keris bernaga emas. Tiap tebasan berat melepaskan seekor naga yang menerjang ke depan.' },
  lurus: { name: 'Keris Tanpa Nama', dmg: 1, speed: 1, reach: 0.96, color: '#dfe8f2', core: '#ffffff', desc: 'Keris biasa tanpa riwayat. Cukup tajam untuk merebut pusaka pertamamu.' },
  kujang: { name: 'Kujang Kembar Siliwangi', dmg: 0.9, speed: 1.12, reach: 0.95, color: '#ffe2a0', core: '#ffffff', desc: 'Sepasang bilah putih dan hitam. Putih mengumpulkan tenaga, hitam melukai lebih dalam. Tebasan penutup memanggil maung bodas.' },
  kaboa: { name: 'Tongkat Kaboa', dmg: 1.02, speed: 0.96, reach: 1.28, color: '#9fd86a', core: '#f4ffe0', desc: 'Tongkat kayu kaboa dari Sancang. Tebasan beratnya menumbuhkan akar yang mengikat lawan.' },
  sabdawesi: { name: 'Pedang Sabdawesi', dmg: 1.04, speed: 1.02, reach: 1.06, color: '#8f9dff', core: '#eef0ff', desc: 'Pedang lurus berukir aksara. Tebasan beratnya menorehkan satu huruf di tubuh lawan, yang meledak sesaat kemudian.' },
  bende: { name: 'Bende Kiai Becak', dmg: 1.06, speed: 0.94, reach: 0.96, color: '#ffc24a', core: '#fff6d0', desc: 'Bende peninggalan Ki Ageng Sela. Tebasan beratnya membunyikannya, dan gaungnya menyapu ke dua sisi.' },
  candrasa: { name: 'Candrasa Panjalu', dmg: 1.1, speed: 0.94, reach: 1.02, color: '#f08a5d', core: '#ffe9d8', desc: 'Kapak bulan sabit dari sanggar pemujaan Daha. Tebasan beratnya menggentarkan lawan di sekeliling sasaran.' },
  teken: { name: 'Teken Jayabaya', dmg: 0.98, speed: 1, reach: 1.18, color: '#f2d890', core: '#fffbe6', desc: 'Tongkat kayu berkepala bulan sabit. Tebasan pada lawan yang baru mengangkat senjata mengenai sebelum ia sempat memukul, dan lukanya jauh lebih dalam.' },
  cakra: { name: 'Cakra Ratna', dmg: 1.04, speed: 1.04, reach: 0.95, color: '#ff4d6a', core: '#fff0d0', desc: 'Roda bermata delapan. Tiap tebasan berat melemparnya, dan ia pulang sambil melukai sekali lagi.' },
  gandring: { name: 'Keris Mpu Gandring', dmg: 1.2, speed: 0.95, reach: 1, color: '#ff6a1f', core: '#ffe2a8', desc: 'Berat dan membara. Setiap tebasan ketujuh meledakkan kutukan, dengan bayaran darah pemegangnya.' },
  palapa: { name: 'Tombak Emas Gajah Mada', dmg: 1.08, speed: 0.92, reach: 1.24, color: '#2fd6b4', core: '#fff3c0', desc: 'Tombak berlapis emas dengan perisai bertatah intan. Perisainya menahan satu pukulan dari depan, lalu pulih sendiri.' },
  rencong: { name: 'Rencong Pasai', dmg: 0.92, speed: 1.18, reach: 0.92, color: '#ff8fd0', core: '#fff0fa', desc: 'Pendek dan gesit. Bilahnya menembus perisai dan ilmu kebal, dan tikamannya melukai lebih dalam.' },
  kober: { name: 'Keris Setan Kober', dmg: 0.85, speed: 1.25, reach: 1, color: '#9a4dff', core: '#f1d8ff', desc: 'Cepat dan haus. Bayangannya menebas dua kali, dan makin tajam saat pemegangnya terluka.' },
  plered: { name: 'Tombak Kiai Plered', dmg: 1.05, speed: 0.88, reach: 1.38, color: '#4fc3ff', core: '#ffffff', desc: 'Ujung tombak melukai lebih dalam. Jurus Pacu Kuda kini terbuka untuk semua pusaka.' },
  trisula: { name: 'Trisula Sang Prabu', dmg: 1.02, speed: 0.98, reach: 1.22, color: '#a8c4ff', core: '#ffffff', desc: 'Tombak bermata tiga. Tebasannya membalikkan panah dan bola api kepada pemiliknya.' },
  pecut: { name: 'Pecut Amarasuli', dmg: 0.88, speed: 0.96, reach: 1.5, color: '#fff07a', core: '#ffffff', desc: 'Cambuk terpanjang. Tebasan ringan menarik musuh mendekat, tebasan berat meledakkan kilat, dan yang rebah olehnya tidak bangkit lagi.' },
  mahkota: { name: 'Mahkota Medang', dmg: 1, speed: 1, reach: 1, color: '#ffcf5a', core: '#fffbe0', desc: 'Dikenakan, bukan digenggam. Dengan mahkota ini kau bergelar Sakti Mandraguna dan boleh mendirikan kerajaanmu sendiri.' },
};

export const PACU = { name: 'Pacu Kuda', cost: 40, duration: 4, speed: 620 };
/** Perisai Gajah Mada: berapa detik ia pulih sesudah menahan satu pukulan. */
export const TAMENG = 8;
export const SHIELD_DURATION = 5.5;
/** Jeda bersama Lembu Sekilan, Dasendria, dan Tameng Waja setelah efeknya habis. */
export const JEDA_PELINDUNG = 3;
/** Berapa kali Pancasona membangkitkan dalam satu percobaan, dan nyawa yang kembali. */
export const PANCASONA = { kali: 1, hp: 55 };
/** Satu kendi ramuan menunggu di jalan menuju tokoh, `jarak` langkah sebelum gelanggangnya. */
export const RAMUAN = { hp: 50, jarak: 330 };
/** Kesaktian naik satu tingkat tiap tokoh yang baru dikalahkan. Angkanya berlaku per tingkat: nyawa penuh, tajam serangan, isi tenaga, dan lama ajian pelindung. */
export const SAKTI = { nyawa: 10, tebasan: 0.06, tenaga: 0.15, lama: 0.08 };
/** Nyawa penuh penjaga sebelum satu tokoh pun dikalahkan. */
export const NYAWA = 100;
export interface Kenaikan { nama: string; satuan: '' | '%'; tambah: number; dari: number; jadi: number; /** nilainya bila semua tokoh sudah dikalahkan */ puncak: number }
/** Rincian yang bertambah saat kesaktian naik ke `tingkat`. */
export const kenaikan = (tingkat: number): Kenaikan[] => ([['Nyawa', NYAWA, SAKTI.nyawa, ''], ['Serangan', 100, SAKTI.tebasan * 100, '%'], ['Isi tenaga', 100, SAKTI.tenaga * 100, '%'], ['Ajian pelindung', 100, SAKTI.lama * 100, '%']] as const)
  .map(([nama, dasar, tambah, satuan]) => { const di = (n: number) => Math.round(dasar + tambah * n); return { nama, satuan, tambah: Math.round(tambah), dari: di(tingkat - 1), jadi: di(tingkat), puncak: di(TOKOH.length) }; });
export interface Ajian {
  name: string; cost: number; color: string; clip: string; /** saat tenaga dilepas */ at: number; /** saat penjaga boleh bergerak lagi */ lama: number; hint: string;
  /** bisa dirapal di udara */ udara?: boolean; /** kecepatan pose terhadap rapalan */ tempo?: number; /** dunia berhenti untuk seruannya */ pamungkas?: boolean;
  /** Berbagi jeda dengan ajian pelindung lain. */ pelindung?: true;
}
export const AJIAN: Record<AjianId, Ajian> = {
  1: { name: 'Segara Geni', cost: 25, color: '#ff771d', clip: 'castGround', at: 0.31, lama: 0.55, hint: 'Lautan api menjalar di tanah' },
  2: { name: 'Brajamusti', cost: 20, color: '#ffc02e', clip: 'castPalm', at: 0.29, lama: 0.5, hint: 'Hantaman telapak, meremukkan pertahanan' },
  3: { name: 'Lembu Sekilan', cost: 30, color: '#ffd873', clip: 'castGuard', at: 0.3, lama: 0.5, udara: true, pelindung: true, hint: 'Serangan berhenti sejengkal dari badan' },
  4: { name: 'Gelap Ngampar', cost: 100, color: '#80bfff', clip: 'castSky', at: 0.76, lama: 1.35, pamungkas: true, hint: 'Petir menyambar seluruh gelanggang' },
  5: { name: 'Rengkah Gunung', cost: 45, color: '#d98a4a', clip: 'castGround', at: 0.55, lama: 0.95, tempo: 0.56, hint: 'Tanah merekah ke depan. Buyar bila kau kena pukul' },
  6: { name: 'Halimun', cost: 35, color: '#b9d4dc', clip: 'castGuard', at: 0.3, lama: 0.45, udara: true, hint: 'Musuh kehilangan jejakmu. Tebasan pertama dari kabut lebih dalam' },
  7: { name: 'Mliwis Putih', cost: 30, color: '#f4f8ff', clip: 'castPalm', at: 0.29, lama: 0.5, udara: true, hint: 'Enam belibis putih mengejar musuh sendiri' },
  8: { name: 'Lebur Saketi', cost: 60, color: '#ff5f8f', clip: 'castSky', at: 0.5, lama: 0.9, tempo: 1.54, hint: 'Ledakan ke segala arah, serangan musuh ikut lenyap' },
  9: { name: 'Ngrogoh Sukma', cost: 45, color: '#8fe6ff', clip: 'castGuard', at: 0.3, lama: 0.5, udara: true, hint: 'Sukma keluar dari raga dan mengulang tebasanmu' },
  10: { name: 'Aji Gineng', cost: 40, color: '#c8e06a', clip: 'castGround', at: 0.31, lama: 0.55, hint: 'Tiga maung menerjang, binatang musuh menjadi tenang' },
  11: { name: 'Dasendria', cost: 100, color: '#e9b8ff', clip: 'castGuard', at: 0.3, lama: 0.5, pamungkas: true, pelindung: true, hint: 'Sepuluh indra menyatu, dunia melambat untukmu' },
  12: { name: 'Bayu Bajra', cost: 35, color: '#b4f4ea', clip: 'castPalm', at: 0.29, lama: 0.55, udara: true, hint: 'Pusaran angin mengangkat musuh dan membalikkan panah' },
  13: { name: 'Balasewu', cost: 60, color: '#ffc27a', clip: 'castSky', at: 0.5, lama: 0.9, tempo: 1.54, hint: 'Seribu bala bayangan menerjang dalam tiga barisan' },
  14: { name: 'Tameng Waja', cost: 45, color: '#b9d8ff', clip: 'castGuard', at: 0.3, lama: 0.5, udara: true, pelindung: true, hint: 'Badan sekeras baja: tak goyah, peluru mental, pemukulnya terluka' },
  15: { name: 'Telaga Batu', cost: 50, color: '#5ee0c8', clip: 'castGround', at: 0.4, lama: 0.8, hint: 'Tujuh naga menyembur, lawan yang basah terikat sumpah' },
  16: { name: 'Genta Donya', cost: 55, color: '#f2c14e', clip: 'castSky', at: 0.5, lama: 0.9, tempo: 1.54, hint: 'Genta raksasa jatuh dan berdentang tiga kali, lawan goyah' },
  17: { name: 'Bledek Sewu', cost: 65, color: '#d9c8ff', clip: 'castSky', at: 0.5, lama: 0.9, tempo: 1.54, hint: 'Petir berbaris menjalar ke kanan dan kiri, dua gelombang' },
  18: { name: 'Petir Siliwangi', cost: 70, color: '#ffd23f', clip: 'castSky', at: 0.5, lama: 0.9, tempo: 1.54, hint: 'Maung petir meloncat dari satu lawan ke lawan berikutnya' },
  19: { name: 'Sabda Aksara', cost: 60, color: '#8f9dff', clip: 'castPalm', at: 0.35, lama: 0.7, hint: 'Pusaran aksara menyedot lawan ke satu titik, lalu meledak' },
};
export const SEMUA_AJIAN = Object.keys(AJIAN).map(Number) as AjianId[];
/** Berapa detik ajian penguat diri bertahan. */
export const LAMA = { halimun: 4.5, sukma: 8, gineng: 7, dasa: 6, waja: 7 };
/** Hanya empat ajian yang bisa dibawa sekaligus, satu untuk tiap kelopak. */
export const SUSUN_AWAL: AjianId[] = [1, 2, 3, 4];
/** Pasang ajian di satu kelopak. Bila ia sudah ada di kelopak lain, keduanya bertukar tempat. */
export function pasang(susun: readonly AjianId[], kelopak: number, id: AjianId): AjianId[] { const r = [...susun], lama = r.indexOf(id); if (lama >= 0) r[lama] = r[kelopak]!; r[kelopak] = id; return r; }
/** Ajian yang baru terbuka menempati kelopak yang isinya masih terkunci. `null` bila keempatnya sudah berisi. */
export function tempati(susun: readonly AjianId[], punya: ReadonlySet<AjianId>, id: AjianId): AjianId[] | null { if (susun.includes(id)) return [...susun]; const i = susun.findIndex((q) => !punya.has(q)); return i < 0 ? null : pasang(susun, i, id); }

export interface Strike { wind: number; windClip: string; clip: string; dur: number; a0: number; a1: number; box: Box; dmg: number; kb: number; lunge: number; heavy?: boolean; arc?: Arc; /** melepas anak panah alih-alih menebas */ panah?: true }
export interface EnemyDef { hp: number; w: number; h: number; speed: number; range: number; poise: number; boss?: boolean; fly?: boolean; beast?: boolean; /** memegang perisai: tebasan ringan dari depan tertahan */ perisai?: boolean; name: string; title?: string; strikes: Strike[]; rest: number }

const arcA = (r: number, w: number): Arc => ({ r, from: 236, to: Math.max(14, Math.acos(Math.min(1, 118 / r)) * 57.3), w, cx: 10, cy: -112 });
export const ENEMIES: Record<EnemyKind, EnemyDef> = {
  selendang: { name: 'Pendekar Selendang Abang', hp: 58, w: 46, h: 200, speed: 236, range: 150, poise: 0, rest: 1.25, strikes: [{ wind: 0.44, windClip: 'windA', clip: 'hitA', dur: 0.4, a0: 0.07, a1: 0.16, box: [-8, -186, 150, -12], dmg: 9, kb: 210, lunge: 340, arc: arcA(138, 26) }, { wind: 0.24, windClip: 'windB', clip: 'hitB', dur: 0.42, a0: 0.06, a1: 0.16, box: [0, -164, 170, -114], dmg: 9, kb: 270, lunge: 420 }] },
  jemparing: { name: 'Jemparing Mataram', hp: 44, w: 48, h: 190, speed: 150, range: 580, poise: 0, rest: 3.1, strikes: [{ wind: 0.8, windClip: 'windJemparing', clip: 'lepasJemparing', dur: 0.5, a0: 0.06, a1: 0.14, box: [0, 0, 0, 0], dmg: 7, kb: 200, lunge: 0, panah: true }, { wind: 0.34, windClip: 'windJemparing', clip: 'lepasJemparing', dur: 0.5, a0: 0.06, a1: 0.14, box: [0, 0, 0, 0], dmg: 7, kb: 200, lunge: 0, panah: true }] },
  tamtama: { name: 'Tamtama Tameng', hp: 60, w: 50, h: 198, speed: 160, range: 196, poise: 0, rest: 1.4, perisai: true, strikes: [{ wind: 0.54, windClip: 'windB', clip: 'hitB', dur: 0.46, a0: 0.06, a1: 0.17, box: [10, -164, 224, -114], dmg: 10, kb: 260, lunge: 360 }, { wind: 0.46, windClip: 'windTameng', clip: 'sodokTameng', dur: 0.46, a0: 0.05, a1: 0.16, box: [0, -168, 104, -20], dmg: 7, kb: 440, lunge: 520 }] },
  jagabaya: { name: 'Jagabaya Pedang', hp: 68, w: 48, h: 196, speed: 168, range: 200, poise: 0, rest: 1.7, strikes: [{ wind: 0.8, windClip: 'windCabut', clip: 'hitCabut', dur: 0.52, a0: 0.05, a1: 0.16, box: [-10, -182, 204, -10], dmg: 15, kb: 340, lunge: 620, arc: arcA(172, 30) }] },
  begal: { name: 'Begal', hp: 42, w: 46, h: 190, speed: 170, range: 120, poise: 0, rest: 1.3, strikes: [{ wind: 0.5, windClip: 'windA', clip: 'hitA', dur: 0.46, a0: 0.07, a1: 0.16, box: [-10, -180, 140, -10], dmg: 9, kb: 220, lunge: 260, arc: arcA(128, 28) }] },
  begal2: { name: 'Begal', hp: 48, w: 46, h: 190, speed: 200, range: 128, poise: 0, rest: 1.1, strikes: [{ wind: 0.44, windClip: 'windA', clip: 'hitA', dur: 0.4, a0: 0.07, a1: 0.16, box: [-10, -180, 145, -10], dmg: 9, kb: 220, lunge: 320, arc: arcA(128, 28) }, { wind: 0.5, windClip: 'windB', clip: 'hitB', dur: 0.44, a0: 0.06, a1: 0.16, box: [0, -160, 160, -114], dmg: 10, kb: 260, lunge: 520 }] },
  pamor: { name: 'Pendekar Pamor', hp: 62, w: 48, h: 205, speed: 220, range: 184, poise: 0, rest: 1.45, strikes: [
    { wind: 0.52, windClip: 'windB', clip: 'hitB', dur: 0.32, a0: 0.06, a1: 0.16, box: [4, -163, 174, -116], dmg: 8, kb: 130, lunge: 440 },
    { wind: 0.34, windClip: 'windA', clip: 'hitA', dur: 0.5, a0: 0.07, a1: 0.18, box: [-8, -190, 152, -12], dmg: 11, kb: 290, lunge: 290, arc: arcA(142, 24) },
  ] },
  turangga: { name: 'Wira Turangga', hp: 108, w: 146, h: 276, speed: 218, range: 510, poise: 40, rest: 2.1, strikes: [
    { wind: 0.86, windClip: 'ancang', clip: 'terjang', dur: 0.94, a0: 0.035, a1: 0.64, box: [-24, -148, 119, -10], dmg: 15, kb: 530, lunge: 850, heavy: true },
  ] },
  prajurit: { name: 'Prajurit Jipang', hp: 58, w: 46, h: 196, speed: 180, range: 205, poise: 0, rest: 1.3, strikes: [{ wind: 0.52, windClip: 'windB', clip: 'hitB', dur: 0.46, a0: 0.06, a1: 0.17, box: [10, -164, 236, -114], dmg: 11, kb: 280, lunge: 380 }, { wind: 0.56, windClip: 'windA', clip: 'hitA', dur: 0.5, a0: 0.07, a1: 0.17, box: [-10, -180, 190, -10], dmg: 12, kb: 280, lunge: 240, arc: arcA(176, 32) }] },
  bhayangkara: { name: 'Bhayangkara', hp: 60, w: 50, h: 198, speed: 165, range: 195, poise: 0, rest: 1.35, perisai: true, strikes: [{ wind: 0.54, windClip: 'windB', clip: 'hitB', dur: 0.46, a0: 0.06, a1: 0.17, box: [10, -164, 226, -114], dmg: 10, kb: 260, lunge: 360 }, { wind: 0.5, windClip: 'windA', clip: 'hitA', dur: 0.5, a0: 0.07, a1: 0.17, box: [-10, -180, 180, -10], dmg: 11, kb: 300, lunge: 300, arc: arcA(168, 30) }] },
  banaspati: { name: 'Banaspati', hp: 34, w: 60, h: 70, speed: 210, range: 330, poise: 0, rest: 1.7, fly: true, strikes: [] },
  maung: { name: 'Maung Sancang', hp: 50, w: 92, h: 104, speed: 250, range: 270, poise: 0, rest: 1.25, beast: true, strikes: [{ wind: 0.55, windClip: 'windB', clip: 'hitB', dur: 0.56, a0: 0.05, a1: 0.32, box: [-20, -118, 96, 0], dmg: 11, kb: 280, lunge: 860 }] },
  buaya: { name: 'Buaya Muara', hp: 54, w: 118, h: 64, speed: 215, range: 250, poise: 0, rest: 1.3, beast: true, strikes: [{ wind: 0.56, windClip: 'windB', clip: 'hitB', dur: 0.56, a0: 0.05, a1: 0.28, box: [0, -72, 132, 0], dmg: 11, kb: 270, lunge: 800 }] },
  rontek: { name: 'Buto Rontek', hp: 130, w: 86, h: 240, speed: 96, range: 175, poise: 55, rest: 1.4, strikes: [
    { wind: 0.7, windClip: 'windA', clip: 'hitA', dur: 0.6, a0: 0.09, a1: 0.2, box: [-20, -220, 200, 0], dmg: 15, kb: 420, lunge: 260, arc: arcA(168, 40) },
    { wind: 0.85, windClip: 'windSlam', clip: 'hitSlam', dur: 0.8, a0: 0.1, a1: 0.22, box: [-90, -150, 230, 20], dmg: 18, kb: 380, lunge: 60, heavy: true }] },
  tartar: { name: 'Prajurit Tartar', hp: 56, w: 48, h: 196, speed: 192, range: 150, poise: 0, rest: 1.25, strikes: [{ wind: 0.46, windClip: 'windA', clip: 'hitA', dur: 0.42, a0: 0.07, a1: 0.16, box: [-10, -184, 154, -10], dmg: 10, kb: 240, lunge: 300, arc: arcA(142, 34) }, { wind: 0.54, windClip: 'windB', clip: 'hitB', dur: 0.46, a0: 0.06, a1: 0.16, box: [0, -164, 172, -114], dmg: 11, kb: 270, lunge: 500 }] },
  pemanah: { name: 'Pemanah Tartar', hp: 40, w: 46, h: 196, speed: 156, range: 560, poise: 0, rest: 2.7, strikes: [{ wind: 0.74, windClip: 'windPanah', clip: 'lepasPanah', dur: 0.5, a0: 0.06, a1: 0.14, box: [0, 0, 0, 0], dmg: 7, kb: 200, lunge: 0, panah: true }] },
  ikemese: { name: 'Bayangan Panglima Ike Mese', title: 'Laksamana Armada Yuan', hp: 980, w: 62, h: 234, speed: 198, range: 180, poise: 122, boss: true, rest: 0.72, strikes: [
    { wind: 0.46, windClip: 'windA', clip: 'hitA', dur: 0.3, a0: 0.06, a1: 0.16, box: [-20, -230, 198, 0], dmg: 14, kb: 210, lunge: 420, arc: arcA(180, 52) },
    { wind: 0.2, windClip: 'windB', clip: 'hitB', dur: 0.3, a0: 0.05, a1: 0.16, box: [0, -180, 222, -114], dmg: 14, kb: 200, lunge: 600 },
    { wind: 0.36, windClip: 'windSlam', clip: 'hitSlam', dur: 0.62, a0: 0.09, a1: 0.22, box: [-60, -240, 226, 20], dmg: 20, kb: 470, lunge: 220, heavy: true, arc: { r: 194, from: 262, to: 50, w: 66, cx: 10, cy: -118 } }] },
  pengging: { name: 'Prajurit Pengging', hp: 46, w: 46, h: 192, speed: 175, range: 135, poise: 0, rest: 1.35, strikes: [{ wind: 0.52, windClip: 'windA', clip: 'hitA', dur: 0.44, a0: 0.07, a1: 0.16, box: [-10, -182, 150, -10], dmg: 9, kb: 220, lunge: 280, arc: arcA(136, 30) }] },
  jin: { name: 'Jin Pekerja', hp: 58, w: 58, h: 212, speed: 205, range: 140, poise: 0, rest: 1.35, strikes: [{ wind: 0.5, windClip: 'windA', clip: 'hitA', dur: 0.44, a0: 0.07, a1: 0.17, box: [-10, -196, 156, -10], dmg: 10, kb: 260, lunge: 320, arc: arcA(146, 40) }, { wind: 0.58, windClip: 'windB', clip: 'hitB', dur: 0.46, a0: 0.06, a1: 0.16, box: [0, -168, 174, -112], dmg: 11, kb: 280, lunge: 460 }] },
  bandung: { name: 'Bayangan Bandung Bondowoso', title: 'Kesatria Pengging', hp: 900, w: 62, h: 232, speed: 185, range: 175, poise: 115, boss: true, rest: 0.8, strikes: [
    { wind: 0.5, windClip: 'windA', clip: 'hitA', dur: 0.32, a0: 0.06, a1: 0.16, box: [-20, -228, 192, 0], dmg: 13, kb: 210, lunge: 400, arc: arcA(172, 52) },
    { wind: 0.24, windClip: 'windB', clip: 'hitB', dur: 0.32, a0: 0.05, a1: 0.16, box: [0, -180, 208, -114], dmg: 13, kb: 200, lunge: 560 },
    { wind: 0.42, windClip: 'windSlam', clip: 'hitSlam', dur: 0.64, a0: 0.09, a1: 0.22, box: [-60, -240, 222, 20], dmg: 18, kb: 460, lunge: 220, heavy: true, arc: { r: 190, from: 262, to: 50, w: 66, cx: 10, cy: -118 } }] },
  serdadu: { name: 'Serdadu Portugis', hp: 60, w: 50, h: 198, speed: 170, range: 150, poise: 0, rest: 1.35, perisai: true, strikes: [{ wind: 0.5, windClip: 'windA', clip: 'hitA', dur: 0.44, a0: 0.07, a1: 0.16, box: [-10, -184, 156, -10], dmg: 11, kb: 260, lunge: 300, arc: arcA(142, 30) }, { wind: 0.54, windClip: 'windB', clip: 'hitB', dur: 0.46, a0: 0.06, a1: 0.16, box: [0, -164, 172, -114], dmg: 11, kb: 280, lunge: 440 }] },
  prajuritchola: { name: 'Prajurit Chola', hp: 54, w: 48, h: 196, speed: 188, range: 200, poise: 0, rest: 1.3, strikes: [{ wind: 0.5, windClip: 'windB', clip: 'hitB', dur: 0.46, a0: 0.06, a1: 0.17, box: [10, -164, 232, -114], dmg: 10, kb: 260, lunge: 380 }, { wind: 0.54, windClip: 'windA', clip: 'hitA', dur: 0.5, a0: 0.07, a1: 0.17, box: [-10, -180, 186, -10], dmg: 11, kb: 280, lunge: 260, arc: arcA(172, 32) }] },
  pemanahchola: { name: 'Pemanah Chola', hp: 40, w: 46, h: 196, speed: 156, range: 560, poise: 0, rest: 2.8, strikes: [{ wind: 0.76, windClip: 'windPanah', clip: 'lepasPanah', dur: 0.5, a0: 0.06, a1: 0.14, box: [0, 0, 0, 0], dmg: 7, kb: 200, lunge: 0, panah: true }] },
  chola: { name: 'Bayangan Laksamana Chola', title: 'Panglima Armada Cholamandala', hp: 960, w: 62, h: 232, speed: 192, range: 196, poise: 118, boss: true, rest: 0.78, strikes: [
    { wind: 0.48, windClip: 'windA', clip: 'hitA', dur: 0.3, a0: 0.06, a1: 0.16, box: [-20, -230, 200, 0], dmg: 13, kb: 210, lunge: 400, arc: arcA(182, 50) },
    { wind: 0.22, windClip: 'windB', clip: 'hitB', dur: 0.32, a0: 0.05, a1: 0.16, box: [10, -180, 240, -114], dmg: 13, kb: 200, lunge: 540 },
    { wind: 0.42, windClip: 'windSlam', clip: 'hitSlam', dur: 0.64, a0: 0.09, a1: 0.22, box: [-60, -240, 228, 20], dmg: 19, kb: 460, lunge: 220, heavy: true, arc: { r: 194, from: 262, to: 50, w: 64, cx: 10, cy: -118 } }] },
  bedil: { name: 'Penembak Bedil', hp: 44, w: 46, h: 196, speed: 150, range: 600, poise: 0, rest: 2.8, strikes: [{ wind: 0.86, windClip: 'windBedil', clip: 'lepasBedil', dur: 0.5, a0: 0.05, a1: 0.14, box: [0, 0, 0, 0], dmg: 9, kb: 240, lunge: 0, panah: true }] },
  kapitan: { name: 'Bayangan Kapitan Portugis', title: 'Kapten Armada Malaka', hp: 1380, w: 66, h: 236, speed: 200, range: 180, poise: 128, boss: true, rest: 0.6, strikes: [
    { wind: 0.4, windClip: 'windA', clip: 'hitA', dur: 0.26, a0: 0.05, a1: 0.14, box: [-20, -230, 196, 0], dmg: 14, kb: 180, lunge: 440, arc: arcA(178, 46) },
    { wind: 0.16, windClip: 'windB', clip: 'hitB', dur: 0.26, a0: 0.05, a1: 0.14, box: [0, -180, 224, -114], dmg: 14, kb: 170, lunge: 620 },
    { wind: 0.3, windClip: 'windSlam', clip: 'hitSlam', dur: 0.56, a0: 0.09, a1: 0.22, box: [-60, -240, 224, 20], dmg: 21, kb: 470, lunge: 240, heavy: true, arc: { r: 192, from: 262, to: 50, w: 64, cx: 10, cy: -118 } }] },
  hulubalang: { name: 'Hulubalang Pasai', hp: 56, w: 48, h: 196, speed: 200, range: 142, poise: 0, rest: 1.3, perisai: true, strikes: [{ wind: 0.46, windClip: 'windB', clip: 'hitB', dur: 0.4, a0: 0.06, a1: 0.16, box: [0, -164, 158, -114], dmg: 10, kb: 240, lunge: 480 }, { wind: 0.5, windClip: 'windA', clip: 'hitA', dur: 0.44, a0: 0.07, a1: 0.16, box: [-10, -184, 150, -10], dmg: 11, kb: 260, lunge: 300, arc: arcA(136, 30) }] },
  semut: { name: 'Semut Samudra', hp: 34, w: 104, h: 66, speed: 262, range: 235, poise: 0, rest: 1.15, beast: true, strikes: [{ wind: 0.5, windClip: 'windB', clip: 'hitB', dur: 0.5, a0: 0.05, a1: 0.26, box: [0, -84, 96, 0], dmg: 9, kb: 230, lunge: 780 }] },
  beraim: { name: 'Bayangan Tun Beraim Bapa', title: 'Pangeran Samudra Pasai', hp: 1060, w: 62, h: 234, speed: 212, range: 178, poise: 124, boss: true, rest: 0.66, strikes: [
    { wind: 0.44, windClip: 'windA', clip: 'hitA', dur: 0.28, a0: 0.05, a1: 0.15, box: [-20, -230, 196, 0], dmg: 14, kb: 190, lunge: 430, arc: arcA(178, 50) },
    { wind: 0.18, windClip: 'windB', clip: 'hitB', dur: 0.28, a0: 0.05, a1: 0.15, box: [0, -180, 220, -114], dmg: 14, kb: 190, lunge: 620 },
    { wind: 0.36, windClip: 'windSlam', clip: 'hitSlam', dur: 0.62, a0: 0.09, a1: 0.22, box: [-60, -240, 226, 20], dmg: 21, kb: 470, lunge: 240, heavy: true, arc: { r: 194, from: 262, to: 50, w: 66, cx: 10, cy: -118 } }] },
  jayabaya: { name: 'Bayangan Prabu Jayabaya', title: 'Raja Panjalu', hp: 980, w: 58, h: 232, speed: 188, range: 230, poise: 118, boss: true, rest: 0.76, strikes: [
    { wind: 0.48, windClip: 'windA', clip: 'hitA', dur: 0.3, a0: 0.06, a1: 0.16, box: [-20, -230, 222, 0], dmg: 13, kb: 210, lunge: 390, arc: arcA(196, 44) },
    { wind: 0.24, windClip: 'windB', clip: 'hitB', dur: 0.32, a0: 0.05, a1: 0.16, box: [10, -178, 262, -114], dmg: 13, kb: 200, lunge: 500 },
    { wind: 0.44, windClip: 'windSlam', clip: 'hitSlam', dur: 0.64, a0: 0.09, a1: 0.22, box: [-60, -240, 232, 20], dmg: 19, kb: 460, lunge: 220, heavy: true, arc: { r: 200, from: 262, to: 50, w: 60, cx: 10, cy: -118 } }] },
  arok: { name: 'Bayangan Ken Arok', title: 'Perebut Tumapel', hp: 1000, w: 60, h: 230, speed: 190, range: 170, poise: 120, boss: true, rest: 0.75, strikes: [
    { wind: 0.46, windClip: 'windA', clip: 'hitA', dur: 0.3, a0: 0.06, a1: 0.16, box: [-20, -230, 190, 0], dmg: 14, kb: 200, lunge: 420, arc: arcA(172, 50) },
    { wind: 0.2, windClip: 'windB', clip: 'hitB', dur: 0.3, a0: 0.05, a1: 0.16, box: [0, -180, 220, -114], dmg: 14, kb: 200, lunge: 620 },
    { wind: 0.34, windClip: 'windSlam', clip: 'hitSlam', dur: 0.6, a0: 0.09, a1: 0.22, box: [-60, -240, 220, 20], dmg: 20, kb: 460, lunge: 220, heavy: true, arc: { r: 190, from: 262, to: 50, w: 64, cx: 10, cy: -118 } }] },
  prajuritdaha: { name: 'Prajurit Daha', hp: 54, w: 46, h: 196, speed: 182, range: 200, poise: 0, rest: 1.35, strikes: [{ wind: 0.52, windClip: 'windB', clip: 'hitB', dur: 0.46, a0: 0.06, a1: 0.17, box: [10, -164, 236, -114], dmg: 11, kb: 280, lunge: 380 }, { wind: 0.56, windClip: 'windA', clip: 'hitA', dur: 0.5, a0: 0.07, a1: 0.17, box: [-10, -180, 190, -10], dmg: 12, kb: 280, lunge: 240, arc: arcA(176, 32) }] },
  kertajaya: { name: 'Bayangan Dandang Gendis', title: 'Raja Panjalu di Daha', hp: 1030, w: 60, h: 232, speed: 196, range: 232, poise: 122, boss: true, rest: 0.74, strikes: [
    { wind: 0.48, windClip: 'windA', clip: 'hitA', dur: 0.3, a0: 0.06, a1: 0.16, box: [-20, -230, 200, 0], dmg: 13, kb: 210, lunge: 400, arc: arcA(182, 50) },
    { wind: 0.22, windClip: 'windB', clip: 'hitB', dur: 0.32, a0: 0.05, a1: 0.16, box: [10, -180, 240, -114], dmg: 13, kb: 200, lunge: 540 },
    { wind: 0.42, windClip: 'windSlam', clip: 'hitSlam', dur: 0.64, a0: 0.09, a1: 0.22, box: [-60, -240, 228, 20], dmg: 19, kb: 460, lunge: 220, heavy: true, arc: { r: 194, from: 262, to: 50, w: 64, cx: 10, cy: -118 } }] },
  gajahmada: { name: 'Bayangan Gajah Mada', title: 'Mahapatih Majapahit', hp: 1150, w: 60, h: 232, speed: 205, range: 235, poise: 125, boss: true, rest: 0.6, strikes: [
    { wind: 0.44, windClip: 'windB', clip: 'hitB', dur: 0.3, a0: 0.05, a1: 0.15, box: [20, -174, 285, -114], dmg: 16, kb: 200, lunge: 460 },
    { wind: 0.24, windClip: 'windA', clip: 'hitA', dur: 0.32, a0: 0.05, a1: 0.15, box: [-30, -230, 230, 0], dmg: 16, kb: 200, lunge: 340, arc: arcA(206, 48) },
    { wind: 0.36, windClip: 'windSlam', clip: 'hitSlam', dur: 0.6, a0: 0.09, a1: 0.22, box: [-60, -240, 240, 20], dmg: 22, kb: 480, lunge: 260, heavy: true, arc: { r: 208, from: 262, to: 50, w: 60, cx: 10, cy: -118 } }] },
  siliwangi: { name: 'Bayangan Prabu Siliwangi', title: 'Raja Pajajaran', hp: 1350, w: 58, h: 232, speed: 225, range: 172, poise: 125, boss: true, rest: 0.54, strikes: [
    { wind: 0.4, windClip: 'windA', clip: 'hitA', dur: 0.24, a0: 0.05, a1: 0.14, box: [-20, -230, 190, 0], dmg: 15, kb: 160, lunge: 430, arc: arcA(170, 44) },
    { wind: 0.13, windClip: 'windB', clip: 'hitB', dur: 0.24, a0: 0.05, a1: 0.14, box: [0, -180, 210, -114], dmg: 15, kb: 160, lunge: 600 },
    { wind: 0.26, windClip: 'windA', clip: 'hitA', dur: 0.48, a0: 0.06, a1: 0.16, box: [-30, -240, 205, 10], dmg: 21, kb: 420, lunge: 380, heavy: true, arc: arcA(190, 62) }] },
  kiansantang: { name: 'Bayangan Raden Kian Santang', title: 'Kesatria Pajajaran', hp: 1370, w: 58, h: 232, speed: 228, range: 250, poise: 128, boss: true, rest: 0.56, strikes: [
    { wind: 0.4, windClip: 'windB', clip: 'hitB', dur: 0.26, a0: 0.05, a1: 0.15, box: [20, -174, 292, -114], dmg: 15, kb: 190, lunge: 460 },
    { wind: 0.18, windClip: 'windA', clip: 'hitA', dur: 0.28, a0: 0.05, a1: 0.15, box: [-30, -232, 232, 0], dmg: 15, kb: 190, lunge: 340, arc: arcA(208, 48) },
    { wind: 0.34, windClip: 'windSlam', clip: 'hitSlam', dur: 0.6, a0: 0.09, a1: 0.22, box: [-60, -240, 240, 20], dmg: 21, kb: 470, lunge: 250, heavy: true, arc: { r: 206, from: 262, to: 50, w: 62, cx: 10, cy: -118 } }] },
  arga: { name: 'Prabu Arga Wisesa', title: 'Raja Parangwesi', hp: 1200, w: 58, h: 232, speed: 222, range: 215, poise: 128, boss: true, rest: 0.68, strikes: [
    { wind: 0.4, windClip: 'windA', clip: 'hitA', dur: 0.26, a0: 0.05, a1: 0.15, box: [-30, -232, 214, 0], dmg: 15, kb: 180, lunge: 420, arc: arcA(192, 46) },
    { wind: 0.18, windClip: 'windB', clip: 'hitB', dur: 0.28, a0: 0.05, a1: 0.15, box: [0, -180, 232, -114], dmg: 15, kb: 180, lunge: 540 },
    { wind: 0.34, windClip: 'windSlam', clip: 'hitSlam', dur: 0.6, a0: 0.09, a1: 0.22, box: [-60, -240, 224, 20], dmg: 21, kb: 460, lunge: 240, heavy: true, arc: { r: 196, from: 262, to: 50, w: 60, cx: 10, cy: -118 } }] },
  bledheg: { name: 'Sang Bledheg', title: 'Petir yang Menjelma', hp: 1440, w: 58, h: 236, speed: 236, range: 240, poise: 130, boss: true, rest: 0.54, strikes: [
    { wind: 0.4, windClip: 'windB', clip: 'hitB', dur: 0.26, a0: 0.05, a1: 0.15, box: [20, -174, 280, -114], dmg: 15, kb: 190, lunge: 480 },
    { wind: 0.18, windClip: 'windA', clip: 'hitA', dur: 0.28, a0: 0.05, a1: 0.15, box: [-30, -232, 222, 0], dmg: 15, kb: 190, lunge: 360, arc: arcA(200, 46) },
    { wind: 0.34, windClip: 'windSlam', clip: 'hitSlam', dur: 0.6, a0: 0.09, a1: 0.22, box: [-60, -240, 232, 20], dmg: 21, kb: 470, lunge: 260, heavy: true, arc: { r: 200, from: 262, to: 50, w: 60, cx: 10, cy: -118 } }] },
  penangsang: { name: 'Bayangan Arya Penangsang', title: 'Adipati Jipang', hp: 1500, w: 58, h: 232, speed: 250, range: 180, poise: 130, boss: true, rest: 0.6, strikes: [
    { wind: 0.36, windClip: 'windA', clip: 'hitA', dur: 0.24, a0: 0.05, a1: 0.14, box: [-20, -230, 195, 0], dmg: 12, kb: 160, lunge: 460, arc: arcA(178, 46) },
    { wind: 0.14, windClip: 'windB', clip: 'hitB', dur: 0.24, a0: 0.05, a1: 0.14, box: [0, -180, 225, -114], dmg: 12, kb: 160, lunge: 640 },
    { wind: 0.22, windClip: 'windA', clip: 'hitA', dur: 0.5, a0: 0.06, a1: 0.16, box: [-30, -240, 210, 10], dmg: 18, kb: 420, lunge: 420, heavy: true, arc: arcA(196, 62) }] },
  sutawijaya: { name: 'Bayangan Danang Sutawijaya', title: 'Kelak Panembahan Senapati', hp: 1700, w: 58, h: 230, speed: 240, range: 250, poise: 135, boss: true, rest: 0.62, strikes: [
    { wind: 0.4, windClip: 'windB', clip: 'hitB', dur: 0.26, a0: 0.05, a1: 0.15, box: [20, -174, 300, -114], dmg: 14, kb: 200, lunge: 480 },
    { wind: 0.2, windClip: 'windA', clip: 'hitA', dur: 0.28, a0: 0.05, a1: 0.15, box: [-30, -230, 235, 0], dmg: 14, kb: 200, lunge: 320, arc: arcA(214, 48) },
    { wind: 0.3, windClip: 'windB', clip: 'hitB', dur: 0.5, a0: 0.05, a1: 0.17, box: [10, -184, 320, -114], dmg: 20, kb: 460, lunge: 760, heavy: true }] },
  lampir: { name: 'Mak Lampir', title: 'Penguasa Kerajaan Merapi', hp: 1400, w: 60, h: 216, speed: 215, range: 178, poise: 140, boss: true, rest: 0.62, strikes: [
    { wind: 0.4, windClip: 'windA', clip: 'hitA', dur: 0.26, a0: 0.05, a1: 0.14, box: [-20, -220, 195, 0], dmg: 13, kb: 170, lunge: 470, arc: arcA(176, 46) },
    { wind: 0.16, windClip: 'windB', clip: 'hitB', dur: 0.26, a0: 0.05, a1: 0.14, box: [0, -176, 232, -114], dmg: 13, kb: 170, lunge: 620 },
    { wind: 0.34, windClip: 'windSlam', clip: 'hitSlam', dur: 0.56, a0: 0.09, a1: 0.22, box: [-70, -230, 226, 20], dmg: 20, kb: 470, lunge: 280, heavy: true, arc: { r: 196, from: 262, to: 50, w: 62, cx: 10, cy: -114 } }] },
  cengkar: { name: 'Prabu Dewata Cengkar', title: 'Raja Medang Kamulan', hp: 1660, w: 86, h: 262, speed: 200, range: 205, poise: 155, boss: true, rest: 0.66, strikes: [
    { wind: 0.46, windClip: 'windA', clip: 'hitA', dur: 0.32, a0: 0.06, a1: 0.17, box: [-30, -260, 222, 0], dmg: 13, kb: 220, lunge: 440, arc: arcA(204, 54) },
    { wind: 0.22, windClip: 'windB', clip: 'hitB', dur: 0.32, a0: 0.05, a1: 0.16, box: [0, -210, 246, -114], dmg: 13, kb: 220, lunge: 560 },
    { wind: 0.4, windClip: 'windSlam', clip: 'hitSlam', dur: 0.66, a0: 0.1, a1: 0.24, box: [-80, -270, 250, 20], dmg: 20, kb: 500, lunge: 240, heavy: true, arc: { r: 226, from: 262, to: 50, w: 70, cx: 10, cy: -126 } }] },
};

/** Wujud kedua Prabu Dewata Cengkar, sesudah kain Aji Saka menyeretnya ke laut. Rendah dan panjang: tebasan ringan mudah kena, tetapi gigitannya menjangkau jauh. */
export const BAJUL: EnemyDef = { name: 'Bajul Putih', title: 'Prabu Dewata Cengkar', hp: 1660, w: 176, h: 112, speed: 215, range: 215, poise: 165, boss: true, rest: 0.66, strikes: [
  { wind: 0.46, windClip: 'angkat', clip: 'gigit', dur: 0.36, a0: 0.05, a1: 0.17, box: [20, -122, 214, -8], dmg: 14, kb: 250, lunge: 520 },
  { wind: 0.24, windClip: 'angkat', clip: 'gigit', dur: 0.34, a0: 0.05, a1: 0.16, box: [20, -122, 214, -8], dmg: 13, kb: 220, lunge: 560 },
  { wind: 0.46, windClip: 'nganga', clip: 'terkam', dur: 0.62, a0: 0.05, a1: 0.24, box: [0, -176, 240, 0], dmg: 20, kb: 480, lunge: 820, heavy: true }] };
