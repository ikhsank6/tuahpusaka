import { easeIn, easeOut } from '../core/math.ts';
import { putarBadan, type Clip, type Pose } from './rig.ts';

const snap = (t: number) => 1 - (1 - t) ** 4;

export const BASE: Pose = {
  x: 0, y: 0, lean: 8, chest: 4, head: 2, aF: [-28, 38], aB: [22, 82], lF: [-24, -38], lB: [28, -6],
  tF: 0, tB: 0, wpn: 74, g: true,
};

const run = (lean: number, sw: boolean): Clip => {
  const arms = (a: number): Partial<Pose> => sw ? { aF: [-58 + a * 0.12, -44 + a * 0.12], wpn: -62 + a * 0.1, aB: [a * 0.9 + 14, a * 0.9 + 88] } : { aF: [-a, -a + 70], wpn: 60 - a * 0.4, aB: [a, a + 76] };
  return {
    dur: 0.56, loop: true, keys: [
      { t: 0, p: { lean, chest: lean - 6, y: -5, lF: [58, 14], lB: [-34, -74], tB: 50, ...arms(-42) } },
      { t: 0.25, p: { lean, chest: lean - 4, y: 0, lF: [16, -8], lB: [18, -92], tB: 60, ...arms(0) } },
      { t: 0.5, p: { lean, chest: lean - 6, y: -5, lF: [-34, -74], lB: [58, 14], tF: 50, ...arms(42) } },
      { t: 0.75, p: { lean, chest: lean - 4, y: 0, lF: [18, -92], lB: [16, -8], tF: 60, ...arms(0) } },
    ],
  };
};

const breathe = (b: Partial<Pose>, amt = 2): Clip => ({
  dur: 2.2, loop: true, keys: [{ t: 0, p: b }, { t: 0.5, p: { ...b, lF: [(b.lF ?? BASE.lF)[0] - amt, (b.lF ?? BASE.lF)[1] - amt], lB: [(b.lB ?? BASE.lB)[0] + amt, (b.lB ?? BASE.lB)[1]], chest: (b.chest ?? BASE.chest) + amt, wpn: (b.wpn ?? BASE.wpn) - amt * 2 } }],
});

const lunge: Partial<Pose> = { lF: [-46, -58], lB: [56, 4], tF: 24 };
const wide: Partial<Pose> = { lF: [-30, -48], lB: [38, -4] };
/** Kuda-kuda jemparing: kaki terbuka wajar, lutut hanya sedikit ditekuk. */
const kudaPanah: Partial<Pose> = { lF: [-22, -28], lB: [25, -3] };

const jongkok: Partial<Pose> = { lean: 66, chest: 80, head: -54, lF: [-70, -84], lB: [117, -28], tF: 52, aF: [-34, 58], wpn: 88, aB: [82, 46] };
/** Badan digulung: lutut ke dada, dagu masuk. Bilahnya tertinggal lurus di belakang, tidak ikut berputar. */
const gulung: Pose = { ...BASE, lean: -10, chest: 76, head: 118, aF: [-8, -42], aB: [0, -36], lF: [112, -92], lB: [122, -84], tF: 30, tB: 30, wpn: -118, g: false };
/** Satu putaran penuh di atas tanah, lalu mendarat jongkok menghadap lawan. */
const guling: Clip = { dur: 0.4, keys: Array.from({ length: 13 }, (_, i) => ({ t: i / 12, p: { ...putarBadan(gulung, 15 + i * 29, 105, 53, -24, 8), wpn: -106 }, e: (t: number) => t })) };

/** Klip bersama: semua petarung manusia memakai rangka yang sama. */
const pelana: Partial<Pose> = { g: false, lean: 13, chest: 16, head: -7, aB: [6, 80], aF: [24, 118], wpn: 146, lF: [59, -20], lB: [22, -9], tF: 4 };

/** Lari menyerbu: kaki berlari, tombak diturunkan lurus ke depan (bala Balasewu). */
const serbu = (dasar: Clip): Clip => ({ ...dasar, keys: dasar.keys.map((k) => ({ ...k, p: { ...k.p, aF: [8, 66], wpn: 95, aB: [34, 88] } })) });

export const CLIPS: Record<string, Clip> = {
  serbu: serbu(run(30, true)),
  idle: breathe({}),
  pacu: breathe(pelana, 1.5),
  sabet: { dur: 0.46, keys: [
    { t: 0, p: { ...pelana, aF: [156, 186], wpn: 208 } },
    { t: 0.28, p: { ...pelana, lean: 24, chest: 32, aF: [92, 90], wpn: 84 }, e: snap },
    { t: 0.55, p: { ...pelana, lean: 18, aF: [63, 60], wpn: 40 } },
    { t: 1, p: pelana, e: easeOut },
  ] },
  // Orang yang ditemui di jalan: berdiri tegak, tangan satu di dada.
  berdiri: breathe({ lean: 0, chest: 0, head: 0, aF: [-10, 24], aB: [18, 128], wpn: 10, lF: [-7, -10], lB: [10, 2] }, 1),
  jagaPamor: breathe({ lean: 2, chest: 0, aF: [44, 128], aB: [10, 50], wpn: 158, lF: [-18, -26], lB: [25, -6] }),
  jagaJaka: breathe({ lean: 4, chest: 0, head: 3, aF: [-40, 26], wpn: 66, aB: [46, 164], lF: [-42, -36], lB: [48, -8] }),
  // Musuh berbusana tradisi: tiap orang punya sikap siapnya sendiri.
  jagaSelendang: breathe({ lean: 3, chest: 0, aF: [88, 140], aB: [8, 40], wpn: 156, lF: [-22, -32], lB: [30, -6] }),
  // Di sini `aB` lengan pemegang busur dan `aF` lengan penarik; `aF[1]` negatif berarti tali sudah dilepas.
  jagaJemparing: breathe({ lean: 1, chest: 0, head: 0, aB: [34, 70], aF: [-18, 26], wpn: 66, ...kudaPanah }),
  windJemparing: { dur: 0.5, keys: [
    { t: 0, p: { lean: 1, chest: 0, head: 0, aB: [34, 70], aF: [-18, 26], wpn: 66, ...kudaPanah } },
    { t: 0.7, p: { lean: -2, chest: -3, head: 2, aB: [90, 90], aF: [-90, 20], wpn: 90, ...kudaPanah }, e: easeOut },
    { t: 1, p: { lean: -3, chest: -4, head: 2, aB: [90, 90], aF: [-90, 20], wpn: 90, ...kudaPanah } }] },
  lepasJemparing: { dur: 0.5, keys: [
    { t: 0, p: { lean: -3, chest: -4, head: 2, aB: [90, 90], aF: [-90, 20], wpn: 90, ...kudaPanah } },
    { t: 0.14, p: { lean: -5, chest: -7, head: 2, aB: [93, 93], aF: [-90, -20], wpn: 94, ...kudaPanah }, e: snap },
    { t: 0.6, p: { lean: -3, chest: -4, head: 2, aB: [90, 90], aF: [-90, -20], wpn: 90, ...kudaPanah } },
    { t: 1, p: { lean: 1, chest: 0, head: 0, aB: [50, 76], aF: [-24, 26], wpn: 72, ...kudaPanah } }] },
  jagaTamtama: breathe({ lean: 1, chest: 0, aF: [34, 92], aB: [34, 76], wpn: 178, lF: [-12, -16], lB: [16, -2] }),
  windTameng: { dur: 0.3, keys: [{ t: 0, p: {} }, { t: 1, p: { lean: 18, chest: 12, aF: [-40, 14], wpn: 150, aB: [-16, 96], lF: [-30, -62], lB: [40, -14] }, e: easeOut }] },
  sodokTameng: { dur: 0.46, keys: [{ t: 0, p: { lean: 18, chest: 12, aF: [-40, 14], wpn: 150, aB: [-16, 96], lF: [-30, -62], lB: [40, -14] } }, { t: 0.24, p: { lean: 34, chest: 26, head: -10, aF: [-52, -8], wpn: 156, aB: [92, 94], ...lunge }, e: snap }, { t: 1, p: { lean: 16, chest: 10, aF: [0, 60], wpn: 150, aB: [54, 88], ...wide } }] },
  jagaJagabaya: breathe({ lean: 2, chest: 0, head: 4, aF: [4, 96], aB: [40, 70], wpn: 42, lF: [-14, -20], lB: [20, -2] }),
  windCabut: { dur: 0.5, keys: [{ t: 0, p: { lean: 8, aF: [4, 96], aB: [40, 70], wpn: 42 } }, { t: 0.5, p: { lean: 26, chest: 22, head: -14, aF: [-34, 40], aB: [34, 62], wpn: -62, lF: [-44, -70], lB: [54, -10] }, e: easeOut }, { t: 1, p: { lean: 30, chest: 26, head: -16, aF: [-42, 34], aB: [32, 58], wpn: -72, lF: [-48, -74], lB: [58, -10] } }] },
  hitCabut: { dur: 0.52, keys: [{ t: 0, p: { lean: 30, chest: 26, head: -16, aF: [-42, 34], aB: [32, 58], wpn: -72, lF: [-48, -74], lB: [58, -10] } }, { t: 0.22, p: { lean: 24, chest: 10, head: -6, aF: [96, 100], aB: [-50, -24], wpn: 100, ...lunge }, e: snap }, { t: 0.5, p: { lean: 12, chest: -6, aF: [132, 150], aB: [-46, -20], wpn: 168, ...lunge } }, { t: 1, p: { lean: 8, aF: [120, 140], aB: [-30, 10], wpn: 152, ...wide } }] },
  run: run(24, true),
  walk: { ...run(8, false), dur: 0.9 },
  jump: { dur: 0.3, keys: [{ t: 0, p: { g: false, lean: 6, lF: [10, -30], lB: [20, -20], aB: [100, 130], aF: [-60, -40], wpn: -50 } }, { t: 1, p: { g: false, lean: 12, lF: [52, -44], lB: [-6, -58], tB: 30, tF: 20, aB: [120, 150], aF: [-70, -40], wpn: -40 } }] },
  fall: { dur: 0.6, loop: true, keys: [{ t: 0, p: { g: false, lean: 10, chest: 0, lF: [34, -30], lB: [-14, -46], tF: 20, tB: 30, aB: [132, 160], aF: [-96, -70], wpn: -80 } }, { t: 0.5, p: { g: false, lean: 12, chest: 2, lF: [30, -34], lB: [-10, -50], tF: 20, tB: 30, aB: [126, 154], aF: [-90, -64], wpn: -74 } }] },
  land: { dur: 0.18, keys: [{ t: 0, p: { lean: 26, chest: 16, lF: [-18, -86], lB: [70, -30], aB: [30, 60], aF: [-60, -30], wpn: 20 } }, { t: 1, p: {} }] },
  dash: { dur: 0.24, keys: [{ t: 0, p: { lean: 44, chest: 34, head: -16, y: -10, lF: [-62, -78], lB: [48, -20], tF: 50, aB: [-30, -10], aF: [-80, -72], wpn: -84 } }, { t: 1, p: { lean: 34, chest: 26, head: -10, lF: [-50, -66], lB: [54, -6], tF: 40, aB: [-10, 20], aF: [-70, -50], wpn: -70 } }] },

  duck: breathe(jongkok, 1.5),
  guling,
  sapu: { dur: 0.42, keys: [
    { t: 0, p: { ...jongkok, chest: 60, aF: [-60, -72], wpn: -84, aB: [82, 46] } },
    { t: 0.22, p: { ...jongkok, chest: 54, aF: [-78, -90], wpn: -100, aB: [84, 48] } },
    { t: 0.46, p: { ...jongkok, lean: 64, chest: 82, head: -58, aF: [62, 74], wpn: 80, aB: [-50, -20] }, e: snap },
    { t: 1, p: { ...jongkok, lean: 62, chest: 78, head: -56, aF: [82, 92], wpn: 100, aB: [-40, 0] } }] },

  // Pemanah: ancang-ancang menarik tali sampai ke pipi, lalu lepas. `wpn` 90 berarti membidik lurus ke depan.
  // Penembak bedil: popor di bahu, laras lurus ke depan, lalu tersentak oleh letusan.
  windBedil: { dur: 0.4, keys: [{ t: 0, p: {} }, { t: 0.55, p: { lean: 8, chest: 6, head: 4, aF: [58, 92], wpn: 90, aB: [30, 108], ...wide }, e: easeOut }, { t: 1, p: { lean: 9, chest: 7, head: 5, aF: [60, 92], wpn: 90, aB: [30, 108], ...wide } }] },
  lepasBedil: { dur: 0.5, keys: [{ t: 0, p: { lean: 8, chest: 6, head: 4, aF: [60, 92], wpn: 90, aB: [30, 108], ...wide } }, { t: 0.14, p: { lean: -12, chest: -16, head: -4, aF: [50, 112], wpn: 112, aB: [16, 120], ...wide }, e: snap }, { t: 1, p: { lean: 4, chest: 2, aF: [40, 90], wpn: 84, aB: [24, 100], ...wide } }] },
  windPanah: { dur: 0.4, keys: [
    { t: 0, p: { lean: 2, chest: 0, head: 0, aF: [44, 66], wpn: 62, aB: [20, 84], ...wide } },
    { t: 0.55, p: { lean: -2, chest: -5, head: 2, aF: [92, 91], wpn: 90, aB: [-92, 96], ...wide }, e: easeOut },
    { t: 1, p: { lean: -3, chest: -6, head: 2, aF: [92, 91], wpn: 90, aB: [-98, 94], ...wide } }] },
  lepasPanah: { dur: 0.5, keys: [
    { t: 0, p: { lean: -3, chest: -6, head: 2, aF: [92, 91], wpn: 90, aB: [-98, 94], ...wide } },
    { t: 0.12, p: { lean: -6, chest: -10, head: 2, aF: [96, 96], wpn: 96, aB: [-124, 8], ...wide }, e: snap },
    { t: 1, p: { lean: 2, chest: 0, head: 0, aF: [52, 68], wpn: 68, aB: [-40, 40], ...wide } }] },

  atk1: { dur: 0.34, keys: [
    { t: 0, p: { lean: -6, chest: -12, aF: [196, 232], wpn: 256, aB: [60, 100], ...wide } },
    { t: 0.2, p: { lean: -8, chest: -16, aF: [204, 240], wpn: 266, aB: [70, 104], ...wide } },
    { t: 0.42, p: { lean: 22, chest: 20, aF: [66, 58], wpn: 48, aB: [-30, 20], ...lunge }, e: snap },
    { t: 1, p: { lean: 18, chest: 14, aF: [34, 20], wpn: 0, aB: [-20, 30], ...lunge } }] },
  atk2: { dur: 0.34, keys: [
    { t: 0, p: { lean: 22, chest: 22, aF: [-40, -30], wpn: -70, aB: [40, 80], ...lunge } },
    { t: 0.18, p: { lean: 24, chest: 26, aF: [-52, -44], wpn: -86, aB: [50, 90], ...lunge } },
    { t: 0.42, p: { lean: 4, chest: -8, aF: [108, 122], wpn: 146, aB: [-40, 0], ...wide }, e: snap },
    { t: 1, p: { lean: 0, chest: -10, aF: [136, 160], wpn: 196, aB: [-40, 10], ...wide } }] },
  atk3: { dur: 0.36, keys: [
    { t: 0, p: { lean: 2, chest: -14, aF: [-76, 30], wpn: 88, aB: [84, 92], lF: [-20, -60], lB: [30, -20] } },
    { t: 0.24, p: { lean: 0, chest: -18, aF: [-86, 24], wpn: 90, aB: [88, 94], lF: [-16, -64], lB: [30, -24] } },
    { t: 0.42, p: { lean: 34, chest: 30, head: -14, aF: [90, 90], wpn: 90, aB: [-70, -50], lF: [-60, -66], lB: [66, 2], tF: 34 }, e: snap },
    { t: 1, p: { lean: 30, chest: 26, head: -10, aF: [82, 86], wpn: 88, aB: [-60, -40], lF: [-56, -64], lB: [62, 2], tF: 32 } }] },
  atk4: { dur: 0.56, keys: [
    { t: 0, p: { lean: 10, chest: 0, y: 0, aF: [170, 190], wpn: 210, aB: [150, 180], lF: [-10, -70], lB: [50, -30] } },
    { t: 0.24, p: { lean: -14, chest: -24, y: -34, g: true, aF: [222, 252], wpn: 290, aB: [190, 220], lF: [20, -60], lB: [30, -50], tF: 40, tB: 30 } },
    { t: 0.38, p: { lean: 36, chest: 40, head: -10, y: 0, aF: [52, 44], wpn: 26, aB: [40, 40], lF: [-54, -70], lB: [74, -4], tF: 34 }, e: snap },
    { t: 0.72, p: { lean: 34, chest: 36, head: -8, aF: [44, 34], wpn: 14, aB: [30, 34], lF: [-54, -70], lB: [72, -4], tF: 34 } },
    { t: 1, p: { lean: 16, chest: 10, aF: [0, 40], wpn: 50 } }] },
  launcher: { dur: 0.42, keys: [
    { t: 0, p: { lean: 34, chest: 30, aF: [-30, -20], wpn: -46, aB: [30, 70], lF: [-14, -92], lB: [78, -34] } },
    { t: 0.2, p: { lean: 38, chest: 34, aF: [-44, -34], wpn: -70, aB: [40, 80], lF: [-12, -96], lB: [82, -38] } },
    { t: 0.44, p: { lean: -8, chest: -18, head: -10, y: -14, aF: [166, 176], wpn: 184, aB: [-50, -30], lF: [-14, -20], lB: [16, -40], tF: 50, tB: 40 }, e: snap },
    { t: 1, p: { lean: -6, chest: -14, head: -8, aF: [186, 204], wpn: 224, aB: [-40, -10], ...wide } }] },
  // Puting Beliung dan Kitiran: badan berputar seperti wayang yang dipilin; putarannya sendiri digambar perender.
  puting: { dur: 0.62, keys: [
    { t: 0, p: { lean: 20, chest: 26, aF: [-60, -50], wpn: -80, aB: [60, 100], ...lunge } },
    { t: 0.13, p: { lean: 4, chest: 2, head: 4, aF: [86, 92], wpn: 96, aB: [-86, -92], lF: [-34, -52], lB: [42, -10] }, e: snap },
    { t: 0.76, p: { lean: 2, chest: 0, head: 4, aF: [90, 94], wpn: 98, aB: [-90, -94], lF: [-34, -52], lB: [42, -10] } },
    { t: 1, p: { lean: 16, chest: 14, aF: [40, 34], wpn: 16, aB: [-30, 10], ...lunge }, e: easeOut }] },
  kitiran: { dur: 0.54, keys: [
    { t: 0, p: { g: false, lean: 14, chest: 18, aF: [-50, -40], wpn: -70, aB: [60, 100], lF: [36, -50], lB: [0, -70], tF: 30, tB: 40 } },
    { t: 0.12, p: { g: false, lean: 6, chest: 4, aF: [84, 88], wpn: 90, aB: [-84, -88], lF: [46, -52], lB: [8, -84], tF: 40, tB: 50 }, e: snap },
    { t: 0.8, p: { g: false, lean: 4, chest: 2, aF: [92, 96], wpn: 98, aB: [-92, -96], lF: [46, -52], lB: [8, -84], tF: 40, tB: 50 } },
    { t: 1, p: { g: false, lean: 16, chest: 16, aF: [36, 24], wpn: 4, aB: [-30, 10], lF: [20, -60], lB: [20, -60], tF: 40, tB: 40 }, e: easeOut }] },
  air1: { dur: 0.28, keys: [
    { t: 0, p: { g: false, lean: 0, chest: -10, aF: [196, 226], wpn: 250, aB: [80, 110], lF: [40, -30], lB: [-10, -60], tF: 20, tB: 30 } },
    { t: 0.4, p: { g: false, lean: 24, chest: 22, aF: [64, 54], wpn: 40, aB: [-40, 0], lF: [-20, -70], lB: [44, -30], tF: 40, tB: 20 }, e: snap },
    { t: 1, p: { g: false, lean: 22, chest: 18, aF: [30, 14], wpn: -10, aB: [-30, 10], lF: [-14, -66], lB: [40, -34], tF: 40, tB: 20 } }] },
  air2: { dur: 0.28, keys: [
    { t: 0, p: { g: false, lean: 26, chest: 22, aF: [-40, -34], wpn: -70, aB: [50, 90], lF: [-14, -66], lB: [40, -34], tF: 40, tB: 20 } },
    { t: 0.4, p: { g: false, lean: -2, chest: -12, aF: [116, 130], wpn: 156, aB: [-50, -20], lF: [40, -20], lB: [-20, -60], tF: 30, tB: 40 }, e: snap },
    { t: 1, p: { g: false, lean: -2, chest: -10, aF: [140, 166], wpn: 200, aB: [-40, 0], lF: [36, -24], lB: [-16, -60], tF: 30, tB: 40 } }] },
  air3: { dur: 0.4, keys: [
    { t: 0, p: { g: false, lean: -18, chest: -26, aF: [214, 246], wpn: 286, aB: [180, 210], lF: [30, -60], lB: [0, -80], tF: 40, tB: 40 } },
    { t: 0.22, p: { g: false, lean: -22, chest: -30, aF: [222, 256], wpn: 300, aB: [190, 220], lF: [34, -64], lB: [4, -84], tF: 40, tB: 40 } },
    { t: 0.42, p: { g: false, lean: 40, chest: 44, aF: [44, 30], wpn: 8, aB: [30, 20], lF: [-40, -60], lB: [30, -50], tF: 40, tB: 40 }, e: snap },
    { t: 1, p: { g: false, lean: 34, chest: 36, aF: [30, 18], wpn: -6, aB: [20, 20], lF: [-34, -60], lB: [30, -50], tF: 40, tB: 40 } }] },
  plunge: { dur: 0.4, keys: [
    { t: 0, p: { g: false, lean: -6, chest: -10, aF: [170, 150], wpn: 60, aB: [160, 140], lF: [50, -70], lB: [20, -90], tF: 30, tB: 40 } },
    { t: 0.4, p: { g: false, lean: 14, chest: 16, aF: [58, 14], wpn: 4, aB: [70, 6], lF: [30, -86], lB: [-6, -96], tF: 40, tB: 50 }, e: easeOut },
    { t: 1, p: { g: false, lean: 14, chest: 16, aF: [58, 14], wpn: 4, aB: [70, 6], lF: [28, -88], lB: [-8, -98], tF: 40, tB: 50 } }] },
  plungeLand: { dur: 0.34, keys: [{ t: 0, p: { lean: 34, chest: 30, aF: [52, 14], wpn: 4, aB: [60, 10], lF: [-10, -100], lB: [88, -20] } }, { t: 0.6, p: { lean: 34, chest: 28, aF: [50, 14], wpn: 4, aB: [58, 10], lF: [-10, -100], lB: [86, -20] } }, { t: 1, p: {} }] },
  dashAtk: { dur: 0.36, keys: [
    { t: 0, p: { lean: 40, chest: 34, head: -14, aF: [-70, 20], wpn: 92, aB: [-20, 10], ...lunge } },
    { t: 0.2, p: { lean: 42, chest: 38, head: -18, aF: [88, 90], wpn: 90, aB: [-80, -70], lF: [-66, -76], lB: [60, 0], tF: 50 }, e: snap },
    { t: 1, p: { lean: 32, chest: 26, head: -10, aF: [80, 86], wpn: 90, aB: [-60, -40], lF: [-56, -66], lB: [58, 0], tF: 36 } }] },

  castGround: { dur: 0.62, keys: [ // Segara Geni: telapak menghantam tanah
    { t: 0, p: { lean: -4, chest: -14, aF: [-60, -20], wpn: -30, aB: [176, 190], ...wide } },
    { t: 0.36, p: { lean: -10, chest: -20, aF: [-70, -30], wpn: -40, aB: [190, 204], ...wide } },
    { t: 0.5, p: { lean: 52, chest: 58, head: -26, aF: [-90, -70], wpn: -80, aB: [28, 14], lF: [-30, -96], lB: [92, -24] }, e: snap },
    { t: 1, p: { lean: 48, chest: 52, head: -22, aF: [-84, -60], wpn: -76, aB: [30, 18], lF: [-30, -94], lB: [90, -22] } }] },
  castPalm: { dur: 0.56, keys: [ // Brajamusti: hantaman telapak
    { t: 0, p: { lean: -2, chest: -20, aF: [-50, -10], wpn: -30, aB: [-40, 96], lF: [-14, -50], lB: [30, -16] } },
    { t: 0.4, p: { lean: -8, chest: -28, aF: [-60, -20], wpn: -40, aB: [-56, 90], lF: [-10, -56], lB: [30, -20] } },
    { t: 0.52, p: { lean: 28, chest: 34, head: -12, aF: [-84, -70], wpn: -80, aB: [88, 90], ...lunge }, e: snap },
    { t: 1, p: { lean: 26, chest: 30, head: -10, aF: [-76, -60], wpn: -70, aB: [84, 88], ...lunge } }] },
  castGuard: { dur: 0.5, keys: [ // Lembu Sekilan: tangan menyilang lalu membuka
    { t: 0, p: { lean: 8, chest: 10, aF: [60, 130], wpn: 160, aB: [20, 130], ...wide } },
    { t: 0.4, p: { lean: 10, chest: 14, aF: [56, 136], wpn: 170, aB: [16, 136], ...wide } },
    { t: 0.6, p: { lean: -6, chest: -10, aF: [-70, -40], wpn: -30, aB: [94, 120], ...wide }, e: snap },
    { t: 1, p: { lean: 0, chest: -4, aF: [-50, -10], wpn: 10, aB: [80, 110], ...wide } }] },
  castSky: { dur: 1.1, keys: [ // Gelap Ngampar: keris teracung ke langit
    { t: 0, p: { lean: 12, chest: 14, aF: [10, 40], wpn: 60, aB: [20, 60], ...wide } },
    { t: 0.22, p: { lean: -10, chest: -14, head: -16, aF: [172, 178], wpn: 180, aB: [-50, -30], ...wide }, e: snap },
    { t: 0.6, p: { lean: -12, chest: -16, head: -18, aF: [174, 180], wpn: 182, aB: [-56, -36], ...wide } },
    { t: 0.7, p: { lean: 40, chest: 42, head: -14, aF: [48, 40], wpn: 24, aB: [30, 40], ...lunge }, e: snap },
    { t: 1, p: { lean: 34, chest: 34, head: -10, aF: [40, 34], wpn: 16, aB: [30, 40], ...lunge } }] },
  // Layar akhir babak: pusaka diangkat ke arah gong; tombak yang panjang ditegakkan di tanah.
  menang: { dur: 3.4, loop: true, keys: [0, 0.5].map((t) => ({ t, p: { lean: -5 - t * 2, chest: -8 - t * 4, head: -6, aF: [92 + t * 4, 128 + t * 4], wpn: 164 + t * 4, aB: [-62, -28], lF: [-16, -20], lB: [20, 8] } })) },
  // Membuka peti pusaka: jongkok dengan tangan di bibir tutup, mendorongnya sampai terbuka, lalu berdiri memandang pusakanya.
  bukaPeti: { dur: 1.7, keys: [
    { t: 0, p: { lean: 34, chest: 40, head: -14, aF: [52, 78], aB: [66, 84], lF: [-18, -92], lB: [84, -22], tF: 46 } },
    { t: 0.38, p: { lean: 40, chest: 46, head: -16, aF: [44, 74], aB: [58, 80], lF: [-20, -94], lB: [86, -24], tF: 48 }, e: easeOut },
    { t: 0.66, p: { lean: 12, chest: 14, head: -14, aF: [104, 128], aB: [116, 140], lF: [-24, -52], lB: [44, -6], tF: 14 }, e: snap },
    { t: 1, p: { lean: -3, chest: -6, head: -14, aF: [16, 74], aB: [30, 92], lF: [-15, -20], lB: [19, 6] } },
  ] },
  pandang: breathe({ lean: -3, chest: -6, head: -14, aF: [16, 74], aB: [30, 92], lF: [-15, -20], lB: [19, 6] }, 1.5),
  jagaCengkar: breathe({ lean: 6, chest: 6, head: 2, aF: [-34, 22], wpn: 58, aB: [40, 96], lF: [-26, -34], lB: [30, -4] }, 2.4),
  // Raja yang lapar: lengannya direntang lebar-lebar, lalu ia menerkam sambil menutup kedua tangannya.
  rentang: { dur: 0.7, keys: [{ t: 0, p: {} }, { t: 0.45, p: { lean: -12, chest: -18, head: -8, aF: [-98, -128], wpn: -150, aB: [100, 135], lF: [-26, -50], lB: [40, -8] }, e: easeOut }, { t: 1, p: { lean: -16, chest: -22, head: -10, aF: [-106, -138], wpn: -160, aB: [106, 143], lF: [-24, -54], lB: [42, -10] } }] },
  sergap: { dur: 0.5, keys: [{ t: 0, p: { lean: -16, chest: -22, aF: [-106, -138], wpn: -160, aB: [106, 143], ...wide } }, { t: 0.24, p: { lean: 40, chest: 34, head: -22, aF: [48, 84], wpn: 128, aB: [86, 112], ...lunge }, e: snap }, { t: 1, p: { lean: 34, chest: 28, head: -18, aF: [40, 92], wpn: 136, aB: [72, 128], ...lunge } }] },
  jagaLampir: breathe({ lean: 7, chest: 12, head: -10, aF: [24, 46], wpn: 180, aB: [-20, 40], lF: [-12, -22], lB: [16, 2] }, 2), // bertumpu pada tongkat
  tegak: { dur: 3.4, loop: true, keys: [0, 0.5].map((t) => ({ t, p: { lean: -3, chest: -4 - t * 4, head: -4, aF: [62 + t * 2, 88 + t * 2], wpn: 180, aB: [-34, 40], lF: [-16, -20], lB: [20, 8] } })) },
  cheer: { dur: 0.7, keys: [{ t: 0, p: { lean: 6, chest: 4 } }, { t: 0.5, p: { lean: -2, chest: -4, aF: [40, 150], wpn: 196, aB: [-20, 40], lF: [-8, -14], lB: [12, 2] } }, { t: 1, p: { lean: -2, chest: -4, aF: [40, 150], wpn: 196, aB: [-20, 40], lF: [-8, -14], lB: [12, 2] } }] },

  hurt: { dur: 0.34, keys: [{ t: 0, p: { lean: -22, chest: -30, head: -20, aF: [40, 80], wpn: 20, aB: [70, 110], lF: [-26, -54], lB: [44, 20], tB: -10 } }, { t: 0.5, p: { lean: -16, chest: -20, head: -12, aF: [20, 60], wpn: 40, aB: [50, 90], lF: [-26, -52], lB: [40, 12] }, e: easeOut }, { t: 1, p: {} }] },
  air: { dur: 0.9, loop: true, keys: [{ t: 0, p: { g: false, y: -20, lean: -74, chest: -84, head: -30, aF: [-130, -110], wpn: -100, aB: [-150, -120], lF: [70, 30], lB: [96, 66], tF: 20 } }, { t: 0.5, p: { g: false, y: -20, lean: -82, chest: -92, head: -34, aF: [-140, -120], wpn: -110, aB: [-160, -130], lF: [62, 20], lB: [88, 56], tF: 20 } }] },
  down: { dur: 0.3, keys: [{ t: 0, p: { g: false, y: 92, lean: -84, chest: -88, head: -6, aF: [-70, -84], wpn: -90, aB: [-110, -96], lF: [86, 84], lB: [92, 40], tF: -60, tB: -50 } }, { t: 1, p: { g: false, y: 97, lean: -90, chest: -90, head: 0, aF: [-60, -88], wpn: -92, aB: [-120, -92], lF: [88, 88], lB: [104, 56], tF: -70, tB: -50 } }] },
  getup: { dur: 0.45, keys: [{ t: 0, p: { g: false, y: 97, lean: -90, chest: -90, aF: [-60, -88], wpn: -92, aB: [-120, -92], lF: [88, 88], lB: [104, 56], tF: -70, tB: -50 } }, { t: 0.5, p: { g: true, lean: 40, chest: 36, aF: [20, 10], wpn: 60, aB: [30, 10], lF: [-10, -100], lB: [84, -30] } }, { t: 1, p: {} }] },
  kneel: { dur: 1.4, loop: true, keys: [{ t: 0, p: { lean: 26, chest: 30, head: 24, aF: [30, 6], wpn: 14, aB: [50, 10], lF: [-6, -100], lB: [86, -10] } }, { t: 0.5, p: { lean: 28, chest: 34, head: 28, aF: [28, 4], wpn: 12, aB: [48, 8], lF: [-6, -102], lB: [86, -10] } }] },

  // Musuh: ancang-ancang selalu ditahan di pose yang mudah dibaca
  windA: { dur: 0.4, keys: [{ t: 0, p: {} }, { t: 0.5, p: { lean: -12, chest: -20, aF: [206, 236], wpn: 262, aB: [60, 100], ...wide }, e: easeOut }, { t: 1, p: { lean: -14, chest: -24, aF: [212, 242], wpn: 270, aB: [64, 104], ...wide } }] },
  hitA: { dur: 0.4, keys: [{ t: 0, p: { lean: -14, chest: -24, aF: [212, 242], wpn: 270, aB: [64, 104], ...wide } }, { t: 0.22, p: { lean: 28, chest: 26, aF: [56, 46], wpn: 34, aB: [-30, 10], ...lunge }, e: snap }, { t: 1, p: { lean: 22, chest: 18, aF: [36, 20], wpn: 4, aB: [-20, 20], ...lunge } }] },
  windB: { dur: 0.4, keys: [{ t: 0, p: {} }, { t: 0.5, p: { lean: -4, chest: -20, aF: [-84, 40], wpn: 88, aB: [80, 92], lF: [-10, -70], lB: [40, -10] }, e: easeOut }, { t: 1, p: { lean: -6, chest: -24, aF: [-92, 36], wpn: 89, aB: [84, 94], lF: [-8, -72], lB: [40, -12] } }] },
  hitB: { dur: 0.4, keys: [{ t: 0, p: { lean: -6, chest: -24, aF: [-92, 36], wpn: 89, aB: [84, 94], lF: [-8, -72], lB: [40, -12] } }, { t: 0.2, p: { lean: 34, chest: 30, head: -12, aF: [88, 89], wpn: 90, aB: [-60, -40], ...lunge }, e: snap }, { t: 1, p: { lean: 30, chest: 24, head: -10, aF: [80, 85], wpn: 89, aB: [-50, -30], ...lunge } }] },
  windSlam: { dur: 0.6, keys: [{ t: 0, p: {} }, { t: 0.5, p: { lean: -18, chest: -26, aF: [186, 200], wpn: 250, aB: [178, 196], ...wide }, e: easeOut }, { t: 1, p: { lean: -22, chest: -30, y: -6, aF: [194, 210], wpn: 262, aB: [186, 206], ...wide } }] },
  hitSlam: { dur: 0.6, keys: [{ t: 0, p: { lean: -22, chest: -30, aF: [194, 210], wpn: 262, aB: [186, 206], ...wide } }, { t: 0.16, p: { lean: 50, chest: 56, head: -20, aF: [34, 14], wpn: 10, aB: [44, 20], lF: [-40, -84], lB: [84, -14] }, e: easeIn }, { t: 1, p: { lean: 46, chest: 50, head: -14, aF: [32, 14], wpn: 10, aB: [42, 20], lF: [-40, -84], lB: [82, -14] } }] },
  leap: { dur: 0.7, keys: [{ t: 0, p: { g: false, lean: 10, chest: 0, aF: [200, 220], wpn: 260, aB: [190, 210], lF: [60, -40], lB: [20, -70], tF: 30, tB: 40 } }, { t: 1, p: { g: false, lean: 4, chest: -16, aF: [222, 250], wpn: 292, aB: [200, 226], lF: [70, -50], lB: [30, -80], tF: 30, tB: 40 } }] },
  // Pembawa tombak memanggil dengan mata tombak ke langit; dengan klip `summon` matanya akan menembus tanah.
  sila: breathe({ g: false, y: 55, lean: 0, chest: 0, head: -4, lF: [82, -78], lB: [-72, 74], tF: 30, tB: 30, aF: [20, 112], aB: [28, 120], wpn: 180 }, 1),
  seruTombak: { dur: 0.8, keys: [{ t: 0, p: {} }, { t: 0.4, p: { lean: -8, chest: -14, head: -12, aF: [58, 136], wpn: 178, aB: [0, 52], ...wide }, e: easeOut }, { t: 1, p: { lean: -10, chest: -16, head: -14, aF: [62, 142], wpn: 180, aB: [2, 56], ...wide } }] },
  summon: { dur: 0.8, keys: [{ t: 0, p: {} }, { t: 0.4, p: { lean: -8, chest: -14, head: -10, aF: [-40, -20], wpn: -20, aB: [150, 170], ...wide }, e: easeOut }, { t: 1, p: { lean: -10, chest: -16, head: -12, aF: [-44, -24], wpn: -24, aB: [158, 176], ...wide } }] },
};
