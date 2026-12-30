import { kapalChola, panjiSriwijaya, rumahLimas, rumahRakit, stupa } from './musi.ts';
import { candiBentar, paduraksa, pendapa, tembok, tumpang, type Bahan } from './bangunan.ts';
import { TAU, clamp, mix, pick, range, rng, type Rng } from '../core/math.ts';
import type { Stage, StageId } from '../game/stages.ts';
import { INK, cel, mat, smoothPath } from './ink.ts';
import { flame, glow, FIRE } from './fx.ts';
import { pelaminan, peneduh, umbulJalur } from './pelaminan.ts';
import { jung, panahTancap, pancang, tenda } from './armada.ts';
import { batuTulis, cemara, hurufMelayang } from './aksara.ts';
import { awanMedang, batuKarang, buih, dapurRaja, jemuranJala, jukung, karang, laut, uapDapur } from './pesisir.ts';

import { baleGenta, lada, masjid, nisan, panjiPasai, rumoh } from './pasai.ts';
import { candiKeseribu, candiRatna, perancah, tumpukan } from './candi.ts';
import { dermaga, kapalNau, muatan, panjiDemak } from './pelabuhan.ts';
type C2 = CanvasRenderingContext2D;
type Ramp = readonly [string, string, string, string];
export interface Layer { img: HTMLCanvasElement; par: number; w: number; y: number }
export interface Grade { tint: [number, number, number]; lift: [number, number, number]; sat: number; vig: number; bloom: number }

export const VW = 1280, VH = 720, GY = 596;

/** `abu`: abu turun pelan, sesekali bara naik. */
const PAL: Record<StageId, {
  sky: [number, string][]; far: string; haze: string; leafFar: Ramp; leafMid: Ramp; leafNear: Ramp; trunk: string; trunkLit: string;
  grass: Ramp; earth: [string, string, string]; fore: string; sun: { x: number; y: number; r: number; c: string }; grade: Grade; ambient: string; dust: string; kabut?: string;
}> = {
  mataram: { // malam purnama di dataran Prambanan, candi-candinya belum rampung
    sky: [[0, '#0a0e2a'], [0.42, '#1f2a5e'], [0.74, '#4f4a80'], [1, '#b07c7e']], far: '#3c3a68', haze: 'rgba(196,170,210,.22)',
    leafFar: ['#222a52', '#2e3a62', '#41506e', '#6c7c8a'], leafMid: ['#0f1a2e', '#1a2e3e', '#2a4a4a', '#5c7e62'], leafNear: ['#132234', '#22403e', '#406250', '#a4b47c'],
    trunk: '#161428', trunkLit: '#544c72', grass: ['#1c2a2c', '#35503e', '#5c7a4a', '#b8c48a'], earth: ['#4a3a40', '#241c2a', '#100c16'], fore: '#0a0814',
    sun: { x: 0.34, y: 0.26, r: 440, c: 'rgba(255,238,206,.5)' }, grade: { tint: [1.02, 0.99, 1.07], lift: [0.012, 0.006, 0.028], sat: 1.1, vig: 0.52, bloom: 0.9 }, ambient: 'firefly', dust: '#a89c94',
  },
  tumapel: {
    sky: [[0, '#0d3136'], [0.4, '#1f6a5a'], [0.72, '#7fb573'], [1, '#e6e08f']], far: '#3f8a76', haze: 'rgba(190,226,150,.30)',
    leafFar: ['#1f5a4c', '#2f7a5c', '#4a9a68', '#7cbd74'], leafMid: ['#10332c', '#1f5a34', '#3c8436', '#7fb23c'], leafNear: ['#1d4a24', '#3f8a2e', '#7fc23f', '#d8ee74'],
    trunk: '#1c2c33', trunkLit: '#4a6a6c', grass: ['#22401f', '#4a7a2a', '#8fb63c', '#dce878'], earth: ['#3b3224', '#1c1a22', '#0c0b14'], fore: '#071a1a',
    sun: { x: 0.56, y: 0.42, r: 520, c: 'rgba(240,255,170,.62)' }, grade: { tint: [1.04, 1.06, 0.94], lift: [0.0, 0.012, 0.016], sat: 1.12, vig: 0.5, bloom: 0.75 }, ambient: 'rain', dust: '#a9b98a',
  },
  pamenang: { // senja emas di Pamenang: langit kuning madu, pepohonan hijau tua
    sky: [[0, '#20305a'], [0.4, '#4a6a86'], [0.72, '#e8b46a'], [1, '#ffe6a0']], far: '#5a6a72', haze: 'rgba(255,220,150,.28)',
    leafFar: ['#2e4450', '#4a646a', '#80896a', '#c2b272'], leafMid: ['#10302a', '#1f4c38', '#3c7440', '#a2a84a'], leafNear: ['#14321e', '#2c5c2c', '#6a9632', '#e8d65a'],
    trunk: '#241c24', trunkLit: '#7c6048', grass: ['#2e3e26', '#5a7a2a', '#b0ac3c', '#ffe276'], earth: ['#665032', '#322418', '#150f0c'], fore: '#0e1612',
    sun: { x: 0.3, y: 0.46, r: 560, c: 'rgba(255,224,140,.62)' }, grade: { tint: [1.05, 1.02, 0.95], lift: [0.018, 0.014, 0.012], sat: 1.14, vig: 0.48, bloom: 0.8 }, ambient: 'firefly', dust: '#d8bc88',
  },
  kediri: { // pagi kelabu keemasan di Daha, Gunung Kelud di kejauhan
    sky: [[0, '#1d2350'], [0.42, '#5a4a7e'], [0.72, '#d9806a'], [1, '#ffd690']], far: '#6a5478', haze: 'rgba(255,196,160,.26)',
    leafFar: ['#3a3458', '#564866', '#80606a', '#b88a70'], leafMid: ['#172a30', '#25443a', '#427040', '#90a04c'], leafNear: ['#1c3422', '#34602e', '#6e9a36', '#e0d460'],
    trunk: '#271c2c', trunkLit: '#74545c', grass: ['#33402a', '#5e742e', '#aaa63e', '#f6da76'], earth: ['#5e3e34', '#2e1e24', '#130c14'], fore: '#140e1e',
    sun: { x: 0.68, y: 0.5, r: 520, c: 'rgba(255,208,140,.58)' }, grade: { tint: [1.05, 0.99, 0.98], lift: [0.02, 0.008, 0.022], sat: 1.12, vig: 0.5, bloom: 0.78 }, ambient: 'firefly', dust: '#c8a488',
  },
  singhasari: { // muara Kali Mas saat fajar, armada Yuan menutup lautnya
    sky: [[0, '#1c2350'], [0.4, '#56528a'], [0.72, '#e08a72'], [1, '#ffd894']], far: '#66608c', haze: 'rgba(255,196,166,.26)',
    leafFar: ['#3e4466', '#53607a', '#77817e', '#b0a882'], leafMid: ['#14232e', '#234040', '#3e6648', '#98a452'], leafNear: ['#192c2a', '#335438', '#6e8a3c', '#dcd06a'],
    trunk: '#22202e', trunkLit: '#76606c', grass: ['#33371f', '#62662c', '#a69c46', '#f0dc8c'], earth: ['#5c4034', '#2e2028', '#140e16'], fore: '#120c1e',
    sun: { x: 0.68, y: 0.5, r: 540, c: 'rgba(255,214,140,.68)' }, grade: { tint: [1.05, 1.0, 0.97], lift: [0.016, 0.006, 0.022], sat: 1.12, vig: 0.5, bloom: 0.8 }, ambient: 'ember', dust: '#c8a884',
  },
  majapahit: {
    sky: [[0, '#4a3a66'], [0.36, '#a8648a'], [0.7, '#f0a48a'], [1, '#ffe6b4']], far: '#a8768e', haze: 'rgba(255,214,184,.36)',
    leafFar: ['#7c5e78', '#9a7890', '#c09a98', '#e6bea2'], leafMid: ['#3c3a44', '#5e5c4c', '#8c8450', '#d0bc6a'], leafNear: ['#3e4a32', '#6c7c38', '#acae4c', '#f4e690'],
    trunk: '#4a3040', trunkLit: '#9a6e70', grass: ['#5a5230', '#8c843c', '#c8b654', '#f8eaa4'], earth: ['#74493a', '#38242c', '#170f16'], fore: '#241428',
    sun: { x: 0.6, y: 0.52, r: 580, c: 'rgba(255,238,196,.72)' }, grade: { tint: [1.05, 1.0, 0.98], lift: [0.016, 0.006, 0.018], sat: 1.1, vig: 0.44, bloom: 0.72 }, ambient: 'kelopak', dust: '#dcb894',
  },
  sela: { // sore berbadai di persawahan Sela
    sky: [[0, '#141a38'], [0.42, '#35376a'], [0.72, '#84688a'], [1, '#f0c878']], far: '#525076', haze: 'rgba(200,190,220,.24)',
    leafFar: ['#303a58', '#46526c', '#687680', '#9aa088'], leafMid: ['#132834', '#1e4440', '#386648', '#8a9c50'], leafNear: ['#17301f', '#2e5230', '#648a34', '#d8cc62'],
    trunk: '#221c30', trunkLit: '#6a5a70', grass: ['#2c3c24', '#56702c', '#a8a83c', '#f4dc78'], earth: ['#584430', '#2c2024', '#120c14'], fore: '#100e20',
    sun: { x: 0.2, y: 0.62, r: 420, c: 'rgba(255,214,140,.3)' }, grade: { tint: [0.98, 1.0, 1.06], lift: [0.01, 0.01, 0.028], sat: 1.1, vig: 0.52, bloom: 0.56 }, ambient: 'rain', dust: '#b4a484', kabut: 'rgba(196,200,236,.24)',
  },
  jipang: {
    sky: [[0, '#0b0a26'], [0.38, '#2a1d5e'], [0.68, '#7a3a86'], [0.9, '#e0746a'], [1, '#ffc27a']], far: '#3d2f72', haze: 'rgba(236,140,170,.24)',
    leafFar: ['#241c52', '#33286a', '#4a3a86', '#6a52a4'], leafMid: ['#140f33', '#201a4a', '#2f2a66', '#5a4a92'], leafNear: ['#12122e', '#222a55', '#3a4a7a', '#8a8ac0'],
    trunk: '#120e2c', trunkLit: '#4a3a7c', grass: ['#15183a', '#273463', '#46568c', '#a9a2e0'], earth: ['#221b3a', '#120f26', '#080714'], fore: '#07061a',
    sun: { x: 0.64, y: 0.33, r: 430, c: 'rgba(255,226,196,.55)' }, grade: { tint: [1.05, 0.98, 1.08], lift: [0.012, 0.002, 0.03], sat: 1.12, vig: 0.55, bloom: 0.95 }, ambient: 'firefly', dust: '#8a84b8',
  },
  sancang: {
    sky: [[0, '#2f5f7c'], [0.4, '#6fa8b4'], [0.74, '#cfe3cc'], [1, '#fff0c6']], far: '#5f9aa0', haze: 'rgba(236,246,222,.42)',
    leafFar: ['#4a7f7c', '#649a8c', '#86b498', '#b4d2a6'], leafMid: ['#1f4a44', '#33695a', '#5a9270', '#a3c47c'], leafNear: ['#24503a', '#4a8048', '#8db458', '#e6ea94'],
    trunk: '#2c4044', trunkLit: '#7c9a92', grass: ['#2c4f34', '#5a8640', '#a0bc56', '#eef0a4'], earth: ['#5a4a34', '#2a2622', '#121214'], fore: '#10282a',
    sun: { x: 0.36, y: 0.5, r: 600, c: 'rgba(255,250,214,.8)' }, grade: { tint: [1.03, 1.03, 0.97], lift: [0.012, 0.016, 0.02], sat: 1.12, vig: 0.42, bloom: 0.7 }, ambient: 'daun', dust: '#c9c49a', kabut: 'rgba(244,250,236,.34)',
  },
  santang: {
    sky: [[0, '#34447a'], [0.4, '#8b79ab'], [0.72, '#f0ac8e'], [1, '#ffe4b4']], far: '#7874a6', haze: 'rgba(250,214,204,.34)',
    leafFar: ['#4e5a80', '#667690', '#87949a', '#b8b4a0'], leafMid: ['#1c3440', '#2c5250', '#4c7a54', '#a4b266'], leafNear: ['#213c32', '#3c6038', '#7a9844', '#e2d87a'],
    trunk: '#2a2a3c', trunkLit: '#7a6c78', grass: ['#2f4630', '#587438', '#9aac4c', '#efe298'], earth: ['#604838', '#2e2228', '#140e16'], fore: '#141428',
    sun: { x: 0.3, y: 0.55, r: 560, c: 'rgba(255,226,170,.76)' }, grade: { tint: [1.05, 1.0, 0.98], lift: [0.014, 0.008, 0.022], sat: 1.12, vig: 0.46, bloom: 0.76 }, ambient: 'daun', dust: '#cbb896', kabut: 'rgba(250,232,222,.3)',
  },
  parangwesi: {
    sky: [[0, '#10143a'], [0.42, '#2c3270'], [0.74, '#6a5c9e'], [1, '#d8a8a0']], far: '#3e4478', haze: 'rgba(176,166,224,.3)',
    leafFar: ['#2a3060', '#3a447a', '#535e92', '#7e82ac'], leafMid: ['#121a3a', '#1e2c50', '#33466a', '#6e7e98'], leafNear: ['#16243c', '#27405a', '#426276', '#90a8a4'],
    trunk: '#181a32', trunkLit: '#50547a', grass: ['#1e2c42', '#34505c', '#5c7c70', '#c4ccac'], earth: ['#403650', '#1e1a30', '#0c0a18'], fore: '#090a1c',
    sun: { x: 0.68, y: 0.24, r: 470, c: 'rgba(214,220,255,.55)' }, grade: { tint: [0.99, 1.0, 1.05], lift: [0.012, 0.01, 0.028], sat: 1.1, vig: 0.52, bloom: 0.9 }, ambient: 'firefly', dust: '#9a94b8', kabut: 'rgba(176,170,230,.22)',
  },
  mentaok: {
    sky: [[0, '#03121c'], [0.42, '#0a3340'], [0.78, '#24716c'], [1, '#8fd0a6']], far: '#1f5a5e', haze: 'rgba(120,220,196,.24)',
    leafFar: ['#0f3a40', '#17504f', '#2a6f64', '#4f9a7e'], leafMid: ['#06201f', '#0d3834', '#1c5a4c', '#3f8f6c'], leafNear: ['#0a2a26', '#17503c', '#36805a', '#86c98a'],
    trunk: '#08191f', trunkLit: '#2f6266', grass: ['#0d2c2a', '#1c5240', '#3c8060', '#9adca0'], earth: ['#1d2a2a', '#0d1618', '#05090c'], fore: '#020b0f',
    sun: { x: 0.7, y: 0.27, r: 420, c: 'rgba(214,255,232,.5)' }, grade: { tint: [0.96, 1.05, 1.03], lift: [0.0, 0.012, 0.02], sat: 1.12, vig: 0.58, bloom: 0.95 }, ambient: 'firefly', dust: '#7fa89a', kabut: 'rgba(120,214,196,.2)',
  },
  merapi: {
    sky: [[0, '#1f212b'], [0.42, '#474854'], [0.76, '#8a8386'], [1, '#d9b7a0']], far: '#5b5866', haze: 'rgba(216,196,188,.3)',
    leafFar: ['#4a4854', '#5e5b66', '#7a7577', '#a59d94'], leafMid: ['#211f29', '#34303a', '#4f494d', '#867b71'], leafNear: ['#29282f', '#46434a', '#6f6960', '#b8ab8f'],
    trunk: '#1d1a24', trunkLit: '#5b5562', grass: ['#29282e', '#4b474a', '#7c746b', '#cbbfa4'], earth: ['#3b343a', '#1d1922', '#0c0a12'], fore: '#0d0b13',
    sun: { x: 0.5, y: 0.5, r: 520, c: 'rgba(255,150,96,.34)' }, grade: { tint: [1.03, 0.99, 0.98], lift: [0.014, 0.006, 0.012], sat: 1.06, vig: 0.56, bloom: 0.95 }, ambient: 'abu', dust: '#a89f9b', kabut: 'rgba(196,182,180,.24)',
  },
  sriwijaya: { // pagi berkabut di Sungai Musi, armada Chola di muara
    sky: [[0, '#123a52'], [0.42, '#2f7f86'], [0.74, '#a9d3b8'], [1, '#ffe3a0']], far: '#4f8a88', haze: 'rgba(214,240,208,.3)',
    leafFar: ['#2c5f5c', '#3f7a68', '#679a72', '#b4cc84'], leafMid: ['#0e2a28', '#19483a', '#2f7248', '#8ab45a'], leafNear: ['#14382c', '#27603a', '#55984a', '#c8dc70'],
    trunk: '#14252a', trunkLit: '#5a7a5c', grass: ['#3c4a2a', '#66783a', '#9cae54', '#e4e894'], earth: ['#4a4430', '#282620', '#100f0c'], fore: '#06120f',
    sun: { x: 0.3, y: 0.36, r: 560, c: 'rgba(255,238,180,.66)' }, grade: { tint: [1.03, 1.03, 0.97], lift: [0.008, 0.012, 0.018], sat: 1.12, vig: 0.46, bloom: 0.75 }, ambient: 'daun', dust: '#cdbc86',
  },
  pasai: { // siang terang di bandar Selat Malaka, jung berlabuh di laut pirus
    sky: [[0, '#1d74bd'], [0.42, '#58b2dc'], [0.76, '#b9e6e6'], [1, '#fff3cf']], far: '#6fa3b4', haze: 'rgba(255,248,222,.26)',
    leafFar: ['#3f7f7c', '#569a84', '#7db98c', '#bcdc9a'], leafMid: ['#12403e', '#1f6a4c', '#4a9a48', '#b8d860'], leafNear: ['#114236', '#22763f', '#66b03e', '#e6ee7c'],
    trunk: '#3f3230', trunkLit: '#b48c66', grass: ['#7a6a3e', '#b09a58', '#dcc684', '#fff0bc'], earth: ['#a47c4e', '#5c3f36', '#281a20'], fore: '#0c2a2c',
    sun: { x: 0.3, y: 0.22, r: 520, c: 'rgba(255,246,206,.62)' }, grade: { tint: [1.03, 1.01, 0.98], lift: [0.006, 0.008, 0.014], sat: 1.14, vig: 0.42, bloom: 0.72 }, ambient: 'buih', dust: '#e2cda0',
  },
  demak: { // senja di pelabuhan Sunda Kelapa, armada asing berlabuh di lepas pantai
    sky: [[0, '#1b2250'], [0.4, '#5f4478'], [0.72, '#e07458'], [1, '#ffd08a']], far: '#86566e', haze: 'rgba(255,190,140,.28)',
    leafFar: ['#4a3850', '#6a4a54', '#8c6a4c', '#c09a54'], leafMid: ['#161e2c', '#21402f', '#3c6a36', '#a09a4a'], leafNear: ['#1a3228', '#356030', '#709834', '#e8c860'],
    trunk: '#2a1a28', trunkLit: '#8c5a52', grass: ['#5c4232', '#8c6c48', '#c09e66', '#f0d894'], earth: ['#66462f', '#38242a', '#170d14'], fore: '#150912',
    sun: { x: 0.62, y: 0.55, r: 560, c: 'rgba(255,164,88,.6)' }, grade: { tint: [1.06, 0.99, 0.96], lift: [0.016, 0.004, 0.02], sat: 1.14, vig: 0.5, bloom: 0.8 }, ambient: 'buih', dust: '#c8ac84',
  },
  medang: {
    sky: [[0, '#142138'], [0.48, '#3c596c'], [0.74, '#869c98'], [1, '#d6b98b']], far: '#4d7082', haze: 'rgba(178,195,192,.16)',
    leafFar: ['#314e5f', '#466671', '#658580', '#8fa699'], leafMid: ['#1b2d3d', '#2c4549', '#4b6656', '#87906a'], leafNear: ['#1a2f39', '#31524c', '#64795a', '#a4a779'],
    trunk: '#1b2734', trunkLit: '#5b6e74', grass: ['#343d49', '#5f6267', '#898779', '#c5baa1'], earth: ['#333844', '#1c232f', '#0b101a'], fore: '#091321',
    sun: { x: 0.49, y: 0.62, r: 490, c: 'rgba(253,192,133,.45)' }, grade: { tint: [1.02, 1.0, 1.01], lift: [0.004, 0.005, 0.012], sat: 1.08, vig: 0.48, bloom: 0.62 }, ambient: 'buih', dust: '#b5ad9c', kabut: 'rgba(182,211,216,.11)',
  },
  gelanggang: {
    sky: [[0, '#3a1236'], [0.4, '#a8323f'], [0.74, '#f58a3c'], [1, '#ffe08a']], far: '#8a3a4a', haze: 'rgba(255,190,110,.28)',
    leafFar: ['#5a2438', '#7a3340', '#a04a44', '#d8784a'], leafMid: ['#2c1226', '#4a1c30', '#74303a', '#c05a3a'], leafNear: ['#2a1420', '#5a2a2a', '#a0502c', '#f0a040'],
    trunk: '#240f22', trunkLit: '#7a3a3c', grass: ['#3a2228', '#7a4a30', '#b8803a', '#f0c860'], earth: ['#4a3230', '#22161f', '#100a12'], fore: '#1a0816',
    sun: { x: 0.5, y: 0.6, r: 560, c: 'rgba(255,240,170,.75)' }, grade: { tint: [1.07, 1.0, 0.94], lift: [0.02, 0.004, 0.016], sat: 1.1, vig: 0.5, bloom: 0.85 }, ambient: 'ember', dust: '#d8a878',
  },
};
const kawi = (...n: number[]) => String.fromCodePoint(...n.map((q) => 0x11f00 + q));
const KAWI = [kawi(0x31, 0x42, 0x2e, 0x31, 0x42, 0x21, 0x36), kawi(0x2f, 0x12, 0x2e), kawi(0x02, 0x30, 0x34), kawi(0x21, 0x37, 0x21)];
export const palette = (id: StageId) => PAL[id];

const canvas = (w: number, h: number, s: number): [HTMLCanvasElement, C2] => { const c = document.createElement('canvas'); c.width = Math.ceil(w * s); c.height = Math.ceil(h * s); const x = c.getContext('2d')!; x.scale(s, s); return [c, x]; };

function leaf(c: C2, x: number, y: number, a: number, l: number, col: string, fat = 0.42) {
  c.fillStyle = col; const ca = Math.cos(a), sa = Math.sin(a), h = l * fat; c.beginPath(); c.moveTo(x, y);
  c.quadraticCurveTo(x + ca * l * 0.42 - sa * h, y + sa * l * 0.42 + ca * h, x + ca * l, y + sa * l); c.quadraticCurveTo(x + ca * l * 0.42 + sa * h, y + sa * l * 0.42 - ca * h, x, y); c.fill();
}
/** Gerumbul daun gaya lukisan: gelap di dasar, terang di sisi atas-kiri. */
function foliage(c: C2, r: Rng, x: number, y: number, w: number, h: number, p: Ramp, n: number, size = 17, light = 1) {
  for (let i = 0; i < 9; i++) { c.fillStyle = p[0]; c.beginPath(); c.ellipse(x + range(r, -0.5, 0.5) * w, y + range(r, -0.4, 0.45) * h, w * range(r, 0.2, 0.36), h * range(r, 0.24, 0.42), 0, 0, TAU); c.fill(); }
  for (let i = 0; i < n; i++) {
    const t = i / n, a = r() * TAU, d = Math.sqrt(r()), px = x + Math.cos(a) * d * w * 0.62, py = y + Math.sin(a) * d * h * 0.62;
    const lit = clamp((-(py - y) / h * 0.9 - (px - x) / w * 0.35 + 0.36 + t * 0.34 + range(r, -0.22, 0.22)) * light, 0, 0.999);
    const k = lit * 3, i0 = Math.floor(k); leaf(c, px, py, Math.PI / 2 + (px - x) / w * 1.7 * -1 + range(r, -0.75, 0.75), size * range(r, 0.6, 1.25), mix(p[i0]!, p[Math.min(3, i0 + 1)]!, k - i0), 0.44);
  }
}
function branch(c: C2, r: Rng, x: number, y: number, a: number, l: number, w: number, col: string, lit: string, d: number, out: [number, number][]) {
  const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l, mx = (x + x2) / 2 + range(r, -0.12, 0.12) * l, my = (y + y2) / 2 + range(r, -0.12, 0.12) * l; c.lineCap = 'round';
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
  if (w > 3) { c.strokeStyle = lit; c.lineWidth = w * 0.24; c.beginPath(); c.moveTo(x - w * 0.27, y); c.quadraticCurveTo(mx - w * 0.27, my - w * 0.1, x2 - w * 0.12, y2 - w * 0.1); c.stroke(); }
  if (d <= 0) { out.push([x2, y2]); return; }
  const n = d > 2 ? 3 : 2; for (let i = 0; i < n; i++) branch(c, r, x2, y2, a + range(r, -0.75, 0.75) + (i - (n - 1) / 2) * 0.55, l * range(r, 0.62, 0.82), w * 0.62, col, lit, d - 1, out);
}
/** Beringin dengan akar gantung. */
function banyan(c: C2, r: Rng, x: number, gy: number, h: number, p: Ramp, trunk: string, lit: string, leaves: number, size: number) {
  const tips: [number, number][] = [], w = h * 0.13;
  c.fillStyle = trunk; c.beginPath(); c.moveTo(x - w * 1.9, gy); c.quadraticCurveTo(x - w * 0.62, gy - h * 0.1, x - w * 0.5, gy - h * 0.42); c.lineTo(x + w * 0.5, gy - h * 0.42); c.quadraticCurveTo(x + w * 0.66, gy - h * 0.1, x + w * 2, gy); c.fill();
  c.strokeStyle = lit; c.lineWidth = w * 0.12; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - w * (1.2 - i * 0.4), gy); c.quadraticCurveTo(x - w * (0.46 - i * 0.2), gy - h * 0.14, x - w * (0.38 - i * 0.2), gy - h * 0.4); c.stroke(); }
  for (const a of [-2.35, -1.85, -1.35, -0.8]) branch(c, r, x + (a + 1.57) * w * 0.3, gy - h * 0.4, a, h * 0.26, w * 0.62, trunk, lit, 2, tips);
  c.lineWidth = 2; c.strokeStyle = trunk; for (let i = 0; i < 16; i++) { const rx = x + range(r, -0.55, 0.55) * h, ry = gy - h * range(r, 0.5, 0.8); c.beginPath(); c.moveTo(rx, ry); c.quadraticCurveTo(rx + range(r, -12, 12), ry + h * 0.2, rx + range(r, -8, 8), ry + h * range(r, 0.2, 0.5)); c.stroke(); }
  tips.sort((a, b) => a[1] - b[1]); for (const [tx, ty] of tips) foliage(c, r, tx, ty, h * range(r, 0.34, 0.5), h * range(r, 0.24, 0.34), p, leaves, size);
}
function palm(c: C2, r: Rng, x: number, gy: number, h: number, p: Ramp, trunk: string, lit: string) {
  const lean = range(r, -0.16, 0.16) * h, tx = x + lean, ty = gy - h; c.lineCap = 'round'; c.strokeStyle = trunk; c.lineWidth = h * 0.036; c.beginPath(); c.moveTo(x, gy); c.quadraticCurveTo(x + lean * 0.15, gy - h * 0.5, tx, ty); c.stroke(); c.strokeStyle = lit; c.lineWidth = h * 0.008; c.beginPath(); c.moveTo(x - h * 0.01, gy); c.quadraticCurveTo(x + lean * 0.15 - h * 0.01, gy - h * 0.5, tx - h * 0.01, ty); c.stroke();
  for (let i = 0; i < 11; i++) { const a = -Math.PI + i / 10 * Math.PI + range(r, -0.12, 0.12), l = h * range(r, 0.3, 0.42), ex = tx + Math.cos(a) * l, ey = ty + Math.sin(a) * l * 0.55 + l * 0.32, mx = tx + Math.cos(a) * l * 0.5, my = ty + Math.sin(a) * l * 0.75 - l * 0.1;
    for (let k = 0; k <= 15; k++) { const u = k / 15, bx = (1 - u) ** 2 * tx + 2 * u * (1 - u) * mx + u * u * ex, by = (1 - u) ** 2 * ty + 2 * u * (1 - u) * my + u * u * ey; for (const s of [-1, 1]) leaf(c, bx, by, Math.PI / 2 + s * 0.55 * (1 - u) + (ex > tx ? -0.3 : 0.3), l * 0.32 * Math.sin(u * Math.PI * 0.86 + 0.25), s < 0 ? p[1] : p[Math.sin(a) < -0.6 ? 3 : 2], 0.13); } }
}
function bamboo(c: C2, r: Rng, x: number, gy: number, h: number, p: Ramp, n: number) {
  for (let i = 0; i < n; i++) { const bx = x + range(r, -0.16, 0.16) * h, lx = bx + range(r, -0.2, 0.2) * h, H = h * range(r, 0.7, 1), col = pick(r, [p[0], p[1], p[1], p[2]]); c.strokeStyle = col; c.lineWidth = h * 0.017; c.lineCap = 'butt';
    for (let k = 0; k < 9; k++) { const u0 = k / 9, u1 = (k + 0.93) / 9, q = (u: number): [number, number] => [bx + (lx - bx) * u * u, gy - H * u]; c.beginPath(); c.moveTo(...q(u0)); c.lineTo(...q(u1)); c.stroke(); if (k > 3) for (let m = 0; m < 5; m++) { const [px, py] = q(u1); leaf(c, px, py, range(r, 0.2, 2.9), h * range(r, 0.05, 0.1), pick(r, p), 0.2); } } }
}
/** Gunung berapi: kawah terpancung, aliran lahar, dan kepulan abu. */
function gunungApi(c: C2, r: Rng, x: number, gy: number, h: number, base: string, lit: string, abu: [string, string]) {
  for (let i = 0; i < 9; i++) cloud(c, r, x + 24 + i * 34 + range(r, -20, 20), gy - h - 6 - i * i * 3.1 - i * 9, 120 + i * 34, abu[0], abu[1]);
  glow(c, x + 6, gy - h, h * 0.5, 'rgba(255,110,50,.75)');
  c.fillStyle = base; c.beginPath(); c.moveTo(x - h * 1.9, gy); c.bezierCurveTo(x - h * 0.9, gy - h * 0.2, x - h * 0.36, gy - h * 0.72, x - h * 0.15, gy - h); c.lineTo(x - h * 0.06, gy - h * 0.955); c.lineTo(x + h * 0.03, gy - h * 0.985); c.lineTo(x + h * 0.14, gy - h * 0.94); c.bezierCurveTo(x + h * 0.34, gy - h * 0.66, x + h * 0.9, gy - h * 0.2, x + h * 2, gy); c.fill();
  c.fillStyle = lit; c.globalAlpha = 0.5; c.beginPath(); c.moveTo(x - h * 0.15, gy - h); c.bezierCurveTo(x - h * 0.36, gy - h * 0.72, x - h * 0.9, gy - h * 0.2, x - h * 1.9, gy); c.lineTo(x - h * 0.7, gy); c.quadraticCurveTo(x - h * 0.24, gy - h * 0.5, x - h * 0.1, gy - h * 0.94); c.fill(); c.globalAlpha = 1;
  c.lineCap = c.lineJoin = 'round'; for (const [d, s] of [[-0.03, 1], [0.1, 0.62], [-0.12, 0.5]] as const) { const p: [number, number][] = [[x + h * d, gy - h * 0.95]]; for (let i = 1; i < 9; i++) p.push([p[i - 1]![0] + h * (d * 0.32 + range(r, -0.035, 0.035)), gy - h * (0.95 - i * 0.075 * s - i * 0.012)]); for (const [w, q] of [[11, 'rgba(255,90,40,.35)'], [5, '#ff6a2a'], [2, '#ffd98a']] as const) { c.strokeStyle = q; for (let i = 1; i < p.length; i++) { c.lineWidth = w * s * (1 - i / p.length * 0.7); c.beginPath(); c.moveTo(...p[i - 1]!); c.lineTo(...p[i]!); c.stroke(); } } }
}
/** Pohon yang mati terpanggang: hanya batang dan ranting. */
function pohonMati(c: C2, r: Rng, x: number, gy: number, h: number, col: string, lit: string) {
  const ujung: [number, number][] = [], w = h * 0.075; c.fillStyle = col; c.beginPath(); c.moveTo(x - w * 2.2, gy); c.quadraticCurveTo(x - w * 0.6, gy - h * 0.06, x - w * 0.5, gy - h * 0.34); c.lineTo(x + w * 0.5, gy - h * 0.34); c.quadraticCurveTo(x + w * 0.7, gy - h * 0.06, x + w * 2.4, gy); c.fill(); c.strokeStyle = lit; c.lineWidth = w * 0.22; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * 1.5, gy); c.quadraticCurveTo(x - w * 0.36, gy - h * 0.1, x - w * 0.26, gy - h * 0.33); c.stroke();
  for (const a of [-2.15, -1.62, -1.02]) branch(c, r, x + (a + 1.57) * w * 0.4, gy - h * 0.32, a, h * 0.27, w * 0.72, col, lit, 3, ujung);
}
/** Bongkah lava beku dengan retakan yang masih menyala. */
function bongkah(c: C2, r: Rng, x: number, gy: number, w: number, h: number, m: { lit: string; shade: string }, panas = true) {
  const p = new Path2D(), n = 9, q: [number, number][] = []; for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI, k = i === 0 || i === n ? 1 : range(r, 0.82, 1.12); q.push([x + Math.cos(a) * w * 0.5 * k, gy + Math.sin(a) * h * k]); } q.forEach(([a, b], i) => (i ? p.lineTo(a, b) : p.moveTo(a, b))); p.lineTo(x + w * 0.46, gy + 10); p.lineTo(x - w * 0.46, gy + 10); p.closePath(); cel(c, p, m, 2.3, -w * 0.05, -h * 0.12); if (!panas) return;
  c.save(); c.clip(p); c.lineCap = c.lineJoin = 'round'; for (let k = 0; k < 2; k++) { const s = new Path2D(); let a = x + range(r, -0.3, 0.3) * w, b = gy - h * range(r, 0.55, 0.85); s.moveTo(a, b); for (let i = 0; i < 5; i++) { a += range(r, -0.12, 0.16) * w; b += h * 0.2; s.lineTo(a, b); } for (const [l, z] of [[7, 'rgba(255,90,40,.4)'], [3, '#ff6a2a'], [1.2, '#ffe0a0']] as const) { c.lineWidth = l; c.strokeStyle = z; c.stroke(s); } } c.restore();
}
/** Singgasana Mak Lampir: akar beringin mati yang membelit batu, dengan kawah bara di belakangnya. */
function singgasana(c: C2, r: Rng) {
  const akar = mat('#5c4c58', '#241a28'), batu = mat('#6c6470', '#2a2530'); glow(c, 0, -150, 210, 'rgba(255,100,60,.5)');
  cel(c, new Path2D('M-190,8 L-176,-30 L176,-30 L190,8Z'), batu, 2.6, -6, -7); cel(c, new Path2D('M-132,-28 L-122,-62 L122,-62 L132,-28Z'), batu, 2.6, -6, -7);
  for (const s of [-1, 1]) for (const [x, y, w] of [[118, -300, 17], [86, -356, 14], [48, -392, 12]] as const) cel(c, new Path2D(`M${s * (x + 60)},8 C${s * (x + 34)},-60 ${s * (x + 26)},-120 ${s * (x + 6)},-180 C${s * (x - 10)},-230 ${s * (x + 12)},-270 ${s * (x - 8)},${y} C${s * (x - 4 - w)},-270 ${s * (x - 34)},-226 ${s * (x - w - 6)},-176 C${s * (x + 4)},-118 ${s * (x + 6)},-60 ${s * (x + 60 - w * 2)},8Z`), akar, 2.4, -4, -4);
  cel(c, new Path2D('M-70,-60 L-66,-190 C-60,-236 60,-236 66,-190 L70,-60Z'), mat('#4a2338', '#1d0d1a'), 2.6, -6, -6); cel(c, new Path2D('M-86,-58 L-80,-92 L80,-92 L86,-58Z'), batu, 2.4, -5, -6);
  for (const [x, y, w] of [[0, -232, 13], [-44, -218, 10], [44, -218, 10]] as const) { const p = new Path2D(); p.arc(x, y, w, 0, TAU); cel(c, p, mat('#a48a62', '#4e3a30'), 2, -2, -3); c.fillStyle = '#7d2f4c'; c.beginPath(); c.arc(x, y, w * 0.4, 0, TAU); c.fill(); }
  bongkah(c, r, -228, 4, 130, 92, batu); bongkah(c, r, 236, 4, 150, 108, batu);
}
/** Siluet candi bertingkat. */
function candi(c: C2, x: number, gy: number, h: number, base: string, lit: string, hot = false) {
  const lv: [number, number][] = [[0.46, 0.1], [0.4, 0.05], [0.33, 0.28], [0.39, 0.05], [0.3, 0.12], [0.33, 0.03], [0.22, 0.1], [0.25, 0.03], [0.14, 0.1], [0.16, 0.02], [0.07, 0.12]]; let y = gy;
  for (const [w, t] of lv) { c.fillStyle = base; c.fillRect(x - w * h, y - t * h - 1, w * h * 2, t * h + 1); c.fillStyle = lit; c.fillRect(x - w * h, y - t * h - 1, w * h * 0.34, t * h * 0.92); if (t < 0.06) { c.fillStyle = base; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(x + i * w * h * 0.3 - h * 0.02, y - t * h); c.lineTo(x + i * w * h * 0.3, y - t * h - h * 0.05); c.lineTo(x + i * w * h * 0.3 + h * 0.02, y - t * h); c.fill(); } } y -= t * h; }
  c.fillStyle = hot ? '#ffb04a' : base; c.beginPath(); c.moveTo(x - h * 0.08, gy - h * 0.15); c.lineTo(x - h * 0.08, gy - h * 0.33); c.quadraticCurveTo(x, gy - h * 0.43, x + h * 0.08, gy - h * 0.33); c.lineTo(x + h * 0.08, gy - h * 0.15); c.fill();
}
function gapura(c: C2, x: number, gy: number, h: number, base: string, lit: string) {
  for (const s of [-1, 1]) { c.save(); c.translate(x + s * h * 0.13, gy); c.scale(s, 1); c.fillStyle = base; const p = new Path2D(`M0,0 L0,${-h} L${h * 0.06},${-h * 0.95} L${h * 0.08},${-h * 0.8} L${h * 0.15},${-h * 0.77} L${h * 0.15},${-h * 0.62} L${h * 0.23},${-h * 0.58} L${h * 0.23},${-h * 0.42} L${h * 0.31},${-h * 0.38} L${h * 0.31},${-h * 0.14} L${h * 0.37},${-h * 0.11} L${h * 0.37},0Z`); c.fill(p); c.strokeStyle = lit; c.lineWidth = h * 0.012; for (const k of [0.14, 0.38, 0.58, 0.77]) { c.beginPath(); c.moveTo(h * 0.01, -h * k); c.lineTo(h * (0.4 - k * 0.34), -h * k); c.stroke(); } c.restore(); }
}
function joglo(c: C2, x: number, gy: number, w: number, roof: string, lit: string, lampu: string) {
  const h = w * 0.62; c.fillStyle = roof; for (const o of [-0.4, -0.2, 0.2, 0.4]) c.fillRect(x + o * w - 4, gy - h * 0.42, 8, h * 0.42);
  c.fillStyle = lampu; c.fillRect(x - w * 0.16, gy - h * 0.34, w * 0.32, h * 0.34); c.fillStyle = roof; c.fillRect(x - w * 0.02, gy - h * 0.34, w * 0.04, h * 0.34); c.fillRect(x - w * 0.48, gy - h * 0.05, w * 0.96, h * 0.05);
  const p = new Path2D(`M${x - w * 0.62},${gy - h * 0.36} Q${x - w * 0.34},${gy - h * 0.52} ${x - w * 0.22},${gy - h * 0.62} L${x - w * 0.13},${gy - h} L${x + w * 0.13},${gy - h} L${x + w * 0.22},${gy - h * 0.62} Q${x + w * 0.34},${gy - h * 0.52} ${x + w * 0.62},${gy - h * 0.36} L${x + w * 0.58},${gy - h * 0.31} L${x - w * 0.58},${gy - h * 0.31}Z`); c.fill(p); c.save(); c.clip(p); c.fillStyle = lit; c.globalAlpha = 0.55; c.beginPath(); c.moveTo(x - w * 0.62, gy - h * 0.36); c.lineTo(x - w * 0.13, gy - h); c.lineTo(x - w * 0.02, gy - h); c.lineTo(x - w * 0.3, gy - h * 0.31); c.fill(); c.restore();
}
function mountains(c: C2, r: Rng, w: number, y: number, h: number, col: string, peaks: number) {
  c.fillStyle = col; c.beginPath(); c.moveTo(0, VH); c.lineTo(0, y); for (let i = 0; i < peaks; i++) { const x0 = i / peaks * w, x1 = (i + 1) / peaks * w, m = (x0 + x1) / 2, H = h * range(r, 0.6, 1); c.bezierCurveTo(x0 + (m - x0) * 0.6, y - H * 0.25, m - (x1 - x0) * 0.1, y - H, m, y - H); c.bezierCurveTo(m + (x1 - x0) * 0.1, y - H, m + (x1 - m) * 0.4, y - H * 0.25, x1, y); } c.lineTo(w, VH); c.fill();
}
function cloud(c: C2, r: Rng, x: number, y: number, w: number, base: string, lit: string) {
  for (const [col, o] of [[base, 0], [lit, -1]] as const) { c.fillStyle = col; for (let i = 0; i < 13; i++) { const u = i / 12, h = Math.sin(u * Math.PI) * w * 0.17 + 8; c.beginPath(); c.arc(x + (u - 0.5) * w + o * 5, y - h * 0.5 * range(r, 0.6, 1.1) + o * 9, h * range(r, 0.55, 0.9) * (o ? 0.82 : 1), 0, TAU); c.fill(); } }
}

/** Ubinkan supaya sambungan kiri-kanan mulus: gambar dua kali dengan geser satu lebar. */
function tiled(w: number, s: number, f: (c: C2) => void): HTMLCanvasElement { const [img, c] = canvas(w, VH, s); for (const o of [-w, 0, w]) { c.save(); c.translate(o, 0); f(c); c.restore(); } return img; }

export interface Prop { x: number; draw: (c: C2, t: number) => void; light?: { y: number; r: number; c: string }; back?: boolean }

/** Bahan bangunan kota raja menurut suasana babaknya; `jauh` melarutkannya ke warna cakrawala. */
/** Petak sawah bertingkat: air memantulkan langit, dipisah pematang, ditanami rumpun padi. */
function sawah(c: C2, r: Rng, w: number, padi: Ramp) {
  for (const [y, h, jarak] of [[556, 16, 15], [578, 22, 20], [606, 60, 27]] as const) {
    const air = c.createLinearGradient(0, y, 0, y + h); air.addColorStop(0, '#c9a878'); air.addColorStop(1, '#3f4668'); c.fillStyle = air; c.fillRect(0, y, w, h);
    c.fillStyle = '#3a3026'; c.fillRect(0, y - 5, w, 6); c.fillStyle = padi[2]; c.fillRect(0, y - 6, w, 2);
    c.lineWidth = 2.4; c.lineCap = 'round';
    for (let x = r() * jarak; x < w; x += range(r, jarak * 0.8, jarak * 1.2)) { c.strokeStyle = pick(r, [padi[1], padi[2], padi[2], padi[3]]); const by = y + range(r, 8, 14), t = jarak * range(r, 0.5, 0.8); for (const s of [-1, 0, 1]) { c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x + s * t * 0.2, by - t * 0.6, x + s * t * 0.55, by - t + Math.abs(s) * t * 0.25); c.stroke(); } }
  }
}
/** Teras candi batu andesit bertingkat tiga, bertangga di tengah, gaya Penataran; naga melingkari tubuh atasnya. */
function teras(c: C2, x: number, gy: number, w: number, k: Bahan, naga = true) {
  const batu = mat(k.bata[2], k.bata[0]), tengah = mat(k.bata[1], k.bata[0]), h = w * 0.13;
  for (let i = 0; i < 3; i++) {
    const lebar = w * (1 - i * 0.22), y = gy - h * i;
    cel(c, new Path2D(`M${x - lebar / 2},${y} L${x - lebar / 2},${y - h} L${x + lebar / 2},${y - h} L${x + lebar / 2},${y}Z`), i === 1 ? tengah : batu, 2.2, -8, -5);
    cel(c, new Path2D(`M${x - lebar / 2 - 7},${y - h} L${x - lebar / 2 - 4},${y - h - 7} L${x + lebar / 2 + 4},${y - h - 7} L${x + lebar / 2 + 7},${y - h}Z`), batu, 1.8, 0, -3);
    c.strokeStyle = k.bata[0]; c.lineWidth = 2; for (let u = -lebar / 2 + h * 0.5; u < lebar / 2 - h * 0.3; u += h * 0.95) { c.strokeRect(x + u, y - h * 0.76, h * 0.55, h * 0.52); c.beginPath(); c.arc(x + u + h * 0.275, y - h * 0.5, h * 0.12, 0, TAU); c.stroke(); }
  }
  const atas = gy - h * 3 - 7, lt = w * 0.34;
  cel(c, new Path2D(`M${x - w * 0.09},${gy} L${x - w * 0.055},${atas} L${x + w * 0.055},${atas} L${x + w * 0.09},${gy}Z`), tengah, 2, -4, -3);
  c.strokeStyle = k.bata[0]; c.lineWidth = 2; for (let i = 1; i < 12; i++) { const y = gy - (gy - atas) * i / 12; c.beginPath(); c.moveTo(x - w * 0.078, y); c.lineTo(x + w * 0.078, y); c.stroke(); }
  if (!naga) return;
  cel(c, new Path2D(`M${x - lt / 2},${atas} L${x - lt / 2 + 6},${atas - h * 1.7} L${x + lt / 2 - 6},${atas - h * 1.7} L${x + lt / 2},${atas}Z`), batu, 2.2, -6, -5);
  cel(c, new Path2D(`M${x - 16},${atas} L${x - 16},${atas - h * 1.05} Q${x},${atas - h * 1.5} ${x + 16},${atas - h * 1.05} L${x + 16},${atas}Z`), mat(k.bayang, k.bayang), 2, 0, 0);
  c.lineCap = 'round'; for (const [lebar, warna] of [[11, k.bata[0]], [6, k.emas]] as const) { c.strokeStyle = warna; c.lineWidth = lebar; c.beginPath(); c.moveTo(x - lt / 2 - 10, atas - h * 1.45); for (let i = 0; i < 6; i++) { const u = x - lt / 2 - 10 + (lt + 20) * (i + 0.5) / 6; c.quadraticCurveTo(u, atas - h * (i % 2 ? 1.9 : 1.05), x - lt / 2 - 10 + (lt + 20) * (i + 1) / 6, atas - h * 1.45); } c.stroke(); }
  for (const s of [-1, 1]) cel(c, new Path2D(`M${x + s * (lt / 2 + 8)},${atas - h * 1.5} q${s * 8},-18 ${s * 22},-14 l${s * -6},6 l${s * 12},4 q${s * -8},14 ${s * -26},10Z`), mat(k.emas, k.bata[0]), 1.8, -2, -2);
  cel(c, new Path2D(`M${x - lt / 2},${atas - h * 1.7} L${x - lt * 0.34},${atas - h * 2.05} L${x + lt * 0.34},${atas - h * 2.05} L${x + lt / 2},${atas - h * 1.7}Z`), tengah, 2, 0, -4);
}
function kota(id: 'sriwijaya' | 'tumapel' | 'kediri' | 'singhasari' | 'majapahit' | 'santang' | 'demak' | 'jipang' | 'merapi' | 'medang', jauh: number): Bahan {
  const h = PAL[id].far, m = (w: string, k = 1) => mix(w, h, jauh * k), B: Bahan = id === 'kediri' ? { bata: ['#3c3844', '#6c6470', '#a2968c'], rim: '#ffd9a0', atap: ['#2a1c2a', '#6a3c3a'], emas: '#ffd36a', lampu: '#ffc46a', bayang: '#181020' } : id === 'sriwijaya' ? { bata: ['#4a3428', '#7a5438', '#a87c4c'], rim: '#ffedb0', atap: ['#22302a', '#4c6a52'], emas: '#ffd36a', lampu: '#ffc46a', bayang: '#101c1a' } : id === 'medang' ? { bata: ['#2c3346', '#565a68', '#83827c'], rim: '#ffe2a0', atap: ['#1b2234', '#4a5566'], emas: '#d8b060', lampu: '#2c3346', bayang: '#141a2a' } : id === 'demak' ? { bata: ['#43283a', '#74463c', '#a46a4a'], rim: '#ffc888', atap: ['#261a2c', '#6c3c40'], emas: '#ffd36a', lampu: '#ffb24a', bayang: '#190c18' } : id === 'merapi' ? { bata: ['#231f2a', '#3f3742', '#625660'], rim: '#ff9a6a', atap: ['#15121b', '#3c3441'], emas: '#a48a62', lampu: '#ff6f5a', bayang: '#0a0810' } : id === 'tumapel' ? { bata: ['#33272c', '#5e4238', '#84604a'], rim: '#dff0a0', atap: ['#142c2a', '#3a6450'], emas: '#ffd36a', lampu: '#ffbe5a', bayang: '#0a1e22' } : id === 'majapahit' ? { bata: ['#6a2a34', '#a04a40', '#cf7a50'], rim: '#ffe2a6', atap: ['#40243c', '#8a5450'], emas: '#ffdf8a', lampu: '#ffc46a', bayang: '#2c1428' } : { bata: ['#251a48', '#4a2c60', '#74456c'], rim: '#ffc49a', atap: ['#150f33', '#4a3576'], emas: '#ffcf7a', lampu: '#ffb45a', bayang: '#0c0822' };
  return { bata: [m(B.bata[0]), m(B.bata[1]), m(B.bata[2])], rim: m(B.rim, 0.5), atap: [m(B.atap[0]), m(B.atap[1])], emas: m(B.emas, 0.3), lampu: B.lampu, bayang: m(B.bayang) };
}

export class Scenery {
  sky: HTMLCanvasElement; layers: Layer[] = []; fore: Layer; props: Prop[] = []; private chunks = new Map<number, HTMLCanvasElement>(); private s: number; readonly stage: Stage; readonly p: (typeof PAL)[StageId];
  constructor(stage: Stage, scale: number) {
    this.stage = stage; this.s = scale; const p = (this.p = PAL[stage.id]), id = stage.id, r = rng({ mataram: 131, sriwijaya: 29, pasai: 47, tumapel: 11, pamenang: 89, kediri: 31, singhasari: 41, majapahit: 97, sancang: 53, santang: 59, parangwesi: 43, sela: 79, demak: 67, jipang: 23, mentaok: 71, merapi: 61, medang: 83, gelanggang: 37 }[id]), malam = id === 'jipang' || id === 'mentaok' || id === 'mataram', latar = id === 'pamenang' ? 'kediri' : id;
    { const [img, c] = canvas(VW, VH, 1); this.sky = img; const g = c.createLinearGradient(0, 0, 0, VH * 0.86); for (const [o, col] of p.sky) g.addColorStop(o, col); c.fillStyle = g; c.fillRect(0, 0, VW, VH);
      if (malam) { for (let i = 0; i < 130; i++) { c.globalAlpha = range(r, 0.2, 0.9); c.fillStyle = '#fff'; c.beginPath(); c.arc(r() * VW, r() ** 1.5 * 380, range(r, 0.5, 1.7), 0, TAU); c.fill(); } c.globalAlpha = 1; }
      glow(c, VW * p.sun.x, VH * p.sun.y, p.sun.r, p.sun.c);
      if (id === 'medang') awanMedang(c, VW, VH);
      else if (id === 'merapi') { for (let i = 0; i < 9; i++) cloud(c, r, r() * VW, range(r, 60, 330), range(r, 280, 520), i % 3 ? '#34343f' : '#3d3a46', i % 3 ? '#555460' : '#6a6067'); }
      else if (id !== 'tumapel' && id !== 'sancang') {
        const [mx, my, mr] = [VW * p.sun.x, VH * p.sun.y, id === 'mataram' ? 66 : id === 'sriwijaya' ? 68 : id === 'pasai' ? 46 : id === 'jipang' ? 118 : id === 'mentaok' ? 84 : id === 'majapahit' ? 78 : id === 'singhasari' ? 74 : id === 'demak' ? 86 : id === 'sela' ? 58 : id === 'kediri' ? 64 : 96]; c.fillStyle = id === 'jipang' || id === 'mataram' ? '#fff0dc' : id === 'mentaok' ? '#eafff2' : id === 'demak' ? '#ffdc9a' : '#fff6cf'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill();
        if (malam) { c.fillStyle = id === 'jipang' ? 'rgba(226,190,196,.55)' : 'rgba(160,214,200,.5)'; for (const [x, y, q] of [[-40, -30, 26], [22, 18, 34], [44, -46, 16], [-26, 46, 18], [-68, 12, 12]] as const) { c.beginPath(); c.arc(mx + x * mr / 118, my + y * mr / 118, q * mr / 118, 0, TAU); c.fill(); } }
        if (id === 'parangwesi') { c.fillStyle = 'rgba(34,40,92,.96)'; c.beginPath(); c.arc(mx - mr * 0.42, my - mr * 0.2, mr * 0.9, 0, TAU); c.fill(); } // bulan sabit
        const awan = id === 'mataram' ? ['#262a58', '#6e6294'] : id === 'sriwijaya' ? ['#6ea8a0', '#fff0c8'] : id === 'pasai' ? ['#9fd2e6', '#ffffff'] : id === 'demak' ? ['#6a3a68', '#ffa072'] : id === 'jipang' ? ['#4a2f78', '#a3528c'] : id === 'mentaok' ? ['#0d3d48', '#2c7a78'] : id === 'majapahit' ? ['#c47c92', '#ffd0ae'] : id === 'singhasari' ? ['#564c82', '#f0a47e'] : id === 'santang' ? ['#6a5a94', '#ffc2a0'] : id === 'parangwesi' ? ['#262c66', '#7a6cae'] : id === 'sela' ? ['#1c2046', '#4c4a7a'] : id === 'kediri' ? ['#7a4a72', '#ffb89a'] : id === 'pamenang' ? ['#6a6a82', '#ffe0a0'] : ['#c8503f', '#ffb060']; for (let i = 0; i < 6; i++) cloud(c, r, r() * VW, range(r, 150, 400), range(r, 240, 460), awan[0]!, awan[1]!);
      }
      else for (let i = 0; i < 7; i++) { c.save(); c.globalCompositeOperation = 'lighter'; c.translate(VW * 0.62, -80); c.rotate(-0.5 + i * 0.17); const lg = c.createLinearGradient(0, 0, 0, 800); lg.addColorStop(0, 'rgba(230,255,170,.17)'); lg.addColorStop(1, 'rgba(230,255,170,0)'); c.fillStyle = lg; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-60 - i * 5, 820); c.lineTo(50, 820); c.lineTo(16, 0); c.fill(); c.restore(); } }

    const haze = (c: C2, w: number, y0: number) => { const g = c.createLinearGradient(0, y0, 0, GY + 20); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, p.haze); c.fillStyle = g; c.fillRect(0, y0, w, VH - y0); };
    const seeded = (n: number) => rng(n * 131 + id.length);
    // lapis 1: gunung dan siluet jauh
    this.layers.push({ par: 0.07, w: 1600, y: 0, img: tiled(1600, 0.8, (c) => { const q = seeded(1); if (latar === 'kediri') { mountains(c, q, 1600, 548, 120, '#7a5c80', 4); mountains(c, q, 1600, 570, 60, '#66506e', 7); return; } if (id === 'sela') { mountains(c, q, 1600, 546, 92, '#3e4068', 4); mountains(c, q, 1600, 564, 54, '#484e6a', 7); return; } if (id === 'parangwesi') { mountains(c, q, 1600, 534, 250, '#343a70', 3); mountains(c, q, 1600, 566, 110, '#2b3060', 6); return; } if (id === 'santang') { mountains(c, q, 1600, 540, 210, '#7371a8', 3); mountains(c, q, 1600, 566, 100, '#5c6890', 6); return; } if (id === 'sriwijaya') { mountains(c, q, 1600, 528, 70, '#5f9a92', 4); laut(c, q, 1600, 506, 150, '#b8d8b8', '#2f6a70', ['#fff6d0', '#e8f0c8', '#8fc0b0'], 170); for (const [x, y, k, d, j] of [[360, 524, 0.3, -1, 0.55], [820, 514, 0.22, -1, 0.64], [1260, 530, 0.36, -1, 0.46]] as const) kapalChola(c, x, y, k, d, p.far, j); return; } if (id === 'pasai') { mountains(c, q, 1600, 524, 120, '#8dbcc8', 4); mountains(c, q, 1600, 532, 66, '#6fa8ae', 6); laut(c, q, 1600, 508, 150, '#8fdcd6', '#1f8a9c', ['#ffffff', '#d8fbf2', '#5cc4c4'], 170); for (const [x, y, k, d, j] of [[300, 524, 0.32, 1, 0.5], [760, 516, 0.22, -1, 0.62], [1280, 530, 0.38, -1, 0.42]] as const) jung(c, x, y, k, d, p.far, j); return; } if (id === 'demak') { mountains(c, q, 1600, 530, 96, '#7c5274', 4); laut(c, q, 1600, 508, 150, '#e48a66', '#43345e', ['#ffe4b0', '#ffb070', '#c87a90'], 170); for (const [x, y, k, d, j] of [[330, 526, 0.34, 1, 0.48], [860, 516, 0.24, -1, 0.58], [1240, 532, 0.42, -1, 0.38]] as const) kapalNau(c, x, y, k, d, p.far, j); return; } if (id === 'mataram') { mountains(c, q, 1600, 540, 130, '#34345e', 4); gunungApi(c, q, 1060, 590, 300, '#2c2c54', '#565684', ['#262a4e', '#3c3a66']); return; } if (id === 'merapi') { mountains(c, q, 1600, 560, 150, '#6f6a76', 4); gunungApi(c, q, 760, 600, 396, '#4a4754', '#8a8088', ['#34323d', '#6b626a']); return; } if (id === 'medang') { laut(c, q, 1600, 500, 120, '#c9d8c0', '#4d8096', ['#fff6d8', '#ffffff', '#8fb8bc'], 150); for (const [x, w, h] of [[180, 150, 120], [330, 76, 62], [920, 220, 170], [1090, 90, 84], [1400, 120, 100]] as const) karang(c, q, x, 512, w, h, '#4a6a80', '#7596a0', '#4c7478'); return; } mountains(c, q, 1600, 520, 270, mix(p.far, p.sky[2]![1], 0.45), 3); mountains(c, q, 1600, 560, 150, mix(p.far, p.sky[1]![1], 0.3), 5); }) });
    this.layers.push({ par: 0.18, w: 1800, y: 0, img: tiled(1800, 0.9, (c) => {
      const q = seeded(2), b = mix(p.far, p.trunk, 0.34), l = mix(p.far, p.sky[2]![1], 0.3);
      if (id === 'mataram') { // deretan candi perwara: seribu yang hampir penuh
        const batu = mix(p.far, p.trunk, 0.42), sinar = mix(p.far, '#c8b8e0', 0.34);
        for (let i = 0; i < 24; i++) candiRatna(c, i * 75 + 30, 576 + (i % 2) * 6, 92 + (i % 3) * 8, mix(batu, p.far, 0.5), mix(sinar, p.far, 0.5), i % 7 === 3 ? 0.4 : 1);
        for (const [x, h, jadi] of [[250, 400, 1], [480, 300, 1], [1010, 340, 0.55], [1420, 440, 1], [1650, 290, 0.75]] as const) { candiRatna(c, x, 606, h, batu, sinar, jadi); if (jadi < 1) perancah(c, x, 606, h * 0.46, h * (0.3 + jadi * 0.42), sinar); }
        for (let i = 0; i < 18; i++) candiRatna(c, i * 100 + 80, 612, 76 + (i % 3) * 10, batu, sinar, i % 5 === 2 ? 0.3 : 1);
      }
      else if (id === 'sriwijaya') { // Bukit Siguntang berstupa, kadatuan di seberang, armada di muara
        const k = kota(id, 0.34), batu = mix(k.bata[1], p.far, 0.3), sinar = mix(k.bata[2], p.far, 0.2);
        c.fillStyle = mix(p.leafFar[1], p.far, 0.4); c.beginPath(); c.moveTo(-40, 620); c.quadraticCurveTo(300, 380, 690, 620); c.fill();
        stupa(c, 300, 506, 190, batu, sinar, k.emas); stupa(c, 180, 540, 96, batu, sinar, k.emas); stupa(c, 430, 536, 104, batu, sinar, k.emas);
        laut(c, q, 1800, 546, 100, '#8fbca6', '#24545c', ['#fff2c4', '#cfe4c0', '#7ab0a4'], 130);
        kapalChola(c, 1020, 566, 0.6, -1, p.far, 0.3); kapalChola(c, 1650, 558, 0.48, -1, p.far, 0.4);
        for (const [x, w] of [[660, 170], [820, 130], [1310, 190], [1470, 140]] as const) rumahLimas(c, x, 590, w, k.atap[0], k.bata[1], k.lampu);
        for (const x of [40, 560, 930, 1200, 1760]) palm(c, q, x + range(q, -20, 20), 596, range(q, 180, 260), p.leafFar, b, l);
      }
      else if (id === 'pasai') { // masjid bertumpang tiga di tepi laut, kota bandar, dan jung yang singgah
        const m = (w: string, k = 0.26) => mix(w, p.far, k);
        laut(c, q, 1800, 540, 110, '#5cc6c4', '#156a80', ['#ffffff', '#c4f4ea', '#3fb0b8'], 130);
        jung(c, 1060, 562, 0.72, 1, p.far, 0.2); jung(c, 1330, 552, 0.46, -1, p.far, 0.36);
        for (const [x, w] of [[90, 170], [700, 150], [1540, 190], [1740, 140]] as const) rumoh(c, x, 598, w, m('#5a3c34'), m('#a87450'), m('#8a6a44'), m('#ffe0a0'));
        masjid(c, 410, 600, 330, m('#cdb893', 0.2), m('#fff3d6', 0.14), m('#7a3c34', 0.22), m('#c4704e', 0.18), '#ffe3a0', m('#ffd873', 0.1));
        for (const x of [200, 610, 850, 1450, 1660]) palm(c, q, x + range(q, -20, 20), 602, range(q, 200, 290), p.leafFar, b, l);
      }
      else if (latar === 'kediri') { // Gunung Kelud berasap, dan kota Daha dengan teras-teras candinya
        const k = kota('kediri', 0.4), m = (w: string, j = 0.55) => mix(w, p.far, j);
        gunungApi(c, q, 560, 606, 330, m('#5a4266'), m('#8a6880', 0.35), [m('#8a7488', 0.4), m('#c8a8a4', 0.3)]);
        tumpang(c, 1500, 594, 210, 3, k, -1); pendapa(c, 1190, 600, 230, k, -1); teras(c, 940, 604, 300, k); tembok(c, 40, 420, 606, 76, k, -1, 120); paduraksa(c, 230, 606, 320, k, -1, '#ffdf9a'); tembok(c, 1340, 1760, 606, 76, k, -1, 120);
        for (const x of [70, 760, 1110, 1680]) palm(c, q, x + range(q, -20, 20), 604, range(q, 200, 290), p.leafFar, b, l);
      }
      else if (id === 'tumapel') { // kota raja Tumapel di balik hutan
        const k = kota(id, 0.42); for (const x of [20, 1290, 1640]) banyan(c, q, x + range(q, -30, 30), 610, range(q, 400, 520), p.leafFar, b, l, 90, 20); candi(c, 1470, 604, 300, b, l);
        tumpang(c, 210, 590, 250, 5, k, -1); tumpang(c, 1120, 592, 230, 4, k, -1); tumpang(c, 420, 596, 170, 3, k, -1); pendapa(c, 960, 600, 250, k, -1); tembok(c, 70, 1240, 606, 84, k, -1, 130); paduraksa(c, 690, 606, 372, k, -1, '#ffdf9a'); }
      else if (id === 'majapahit') { // Trowulan di balik lapangan; di kiri, tiang kapal rombongan Sunda di tepi sungai
        const k = kota(id, 0.36); c.fillStyle = '#e8b0a0'; c.fillRect(0, 548, 560, 60); for (let i = 0; i < 26; i++) { c.fillStyle = pick(q, ['#fff0d0', '#d08a90', '#ffd0b0']); c.globalAlpha = range(q, 0.3, 0.8); c.fillRect(q() * 500, 552 + q() * 34, range(q, 20, 90), 2.2); } c.globalAlpha = 1;
        for (const [x, H] of [[90, 210], [210, 260], [340, 200], [450, 150]] as const) { c.strokeStyle = b; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 566); c.lineTo(x + 3, 566 - H); c.stroke(); c.lineWidth = 2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x + 3, 566 - H * 0.96); c.lineTo(x + s * 56, 560); c.stroke(); } c.fillStyle = b; c.beginPath(); c.moveTo(x - 72, 552); c.quadraticCurveTo(x, 584, x + 78, 546); c.lineTo(x + 60, 580); c.lineTo(x - 54, 580); c.fill(); c.fillStyle = l; c.beginPath(); c.moveTo(x + 5, 566 - H * 0.88); c.quadraticCurveTo(x + 44, 566 - H * 0.56, x + 8, 566 - H * 0.26); c.fill(); }
        tumpang(c, 760, 588, 260, 5, k, -1); tumpang(c, 1560, 590, 240, 4, k, -1); tumpang(c, 960, 594, 170, 3, k, -1); pendapa(c, 1390, 598, 250, k, -1); candi(c, 1730, 602, 250, k.bata[1], k.bata[2]); tembok(c, 600, 1720, 606, 86, k, -1, 130); paduraksa(c, 1160, 606, 380, k, -1, '#fff0c0'); for (const x of [590, 1310, 1660]) palm(c, q, x, 606, range(q, 240, 320), p.leafFar, b, l); }
      else if (id === 'singhasari') { // armada di muara; tiang dan layar menutup cakrawala
        laut(c, q, 1800, 506, 130, '#8a6c92', '#35385e', ['#ffe4b8', '#e89a86', '#a87ca0'], 150);
        for (const [x, y, k, d, j] of [[90, 524, 0.42, 1, 0.5], [330, 534, 0.55, 1, 0.38], [560, 516, 0.34, -1, 0.58], [830, 546, 0.78, -1, 0.2], [1080, 520, 0.38, 1, 0.54], [1300, 540, 0.66, -1, 0.28], [1560, 526, 0.46, 1, 0.46]] as const) jung(c, x, y, k, d, p.far, j);
      }
      else if (id === 'demak') { // armada Portugis di muka, kota bandar di tepian
        laut(c, q, 1800, 540, 110, '#b4666a', '#33284c', ['#ffd8a0', '#f09070', '#a86a8a'], 130);
        kapalNau(c, 330, 566, 0.74, 1, p.far, 0.22); kapalNau(c, 1100, 558, 0.62, -1, p.far, 0.3);
        const k = kota(id, 0.34); tumpang(c, 1640, 596, 210, 3, k, -1); pendapa(c, 1420, 604, 190, k, -1); tembok(c, 1320, 1800, 610, 46, k, -1, 120);
        for (const x of [40, 720, 1500, 1760]) palm(c, q, x + range(q, -20, 20), 600, range(q, 190, 270), p.leafFar, b, l);
        for (const [x, w] of [[760, 130], [900, 90]] as const) jukung(c, x, 588, w, mat(b, l));
      }
      else if (id === 'jipang') { c.fillStyle = '#5a3a86'; c.fillRect(0, 512, 1800, 220); for (let i = 0; i < 90; i++) { c.fillStyle = pick(q, ['#ffc9a0', '#c97aa8', '#8a5ab8']); c.globalAlpha = range(q, 0.25, 0.8); c.fillRect(q() * 1800, 520 + q() ** 1.4 * 80, range(q, 20, 110), 2.2); } c.globalAlpha = 1; const k = kota(id, 0.3), tepi = () => { tumpang(c, 330, 508, 220, 3, k, 1); tumpang(c, 1290, 508, 250, 4, k, -1); tumpang(c, 1470, 510, 140, 3, k, -1); pendapa(c, 560, 512, 230, k, 1); pendapa(c, 1060, 512, 200, k, -1); pendapa(c, 1690, 512, 180, k, -1); tembok(c, 150, 1590, 516, 58, k, 1, 120); paduraksa(c, 810, 516, 290, k, 1, '#ffd890'); };
        for (let i = 0; i < 7; i++) palm(c, q, 20 + i * 262, 522, range(q, 150, 240), p.leafFar, b, l); tepi(); c.save(); c.globalAlpha = 0.34; c.translate(0, 516 * 1.5); c.scale(1, -0.5); tepi(); c.restore(); }
      else if (id === 'sela') { // kampung di seberang sawah, dan atap tumpang Masjid Agung Demak di kejauhan
        const m = (w: string, k = 0.55) => mix(w, p.far, k);
        for (let i = 0; i < 8; i++) palm(c, q, 40 + i * 232 + range(q, -50, 50), 600, range(q, 180, 300), p.leafFar, b, l);
        masjid(c, 1040, 600, 250, m('#cdb893'), m('#fff3d6', 0.45), m('#4a2c34'), m('#8c5a4e'), '#ffd890', m('#ffd873', 0.3));
        for (const [x, w] of [[240, 180], [620, 150], [1420, 210]] as const) joglo(c, x, 606, w, mix(p.trunk, p.far, 0.45), mix(p.trunkLit, p.far, 0.4), '#ffc46a');
        for (let i = 0; i < 26; i++) foliage(c, q, i * 72 + range(q, -20, 20), 606, range(q, 90, 150), range(q, 30, 54), p.leafFar, 50, 13, 0.9);
      }
      else if (id === 'parangwesi') { // benteng candi di atas bukit, dikepung cemara
        const k = kota('kediri', 0.45), bukit = mix(p.leafFar[0], p.far, 0.4);
        c.fillStyle = bukit; c.beginPath(); c.moveTo(560, 640); c.quadraticCurveTo(800, 380, 1000, 390); c.quadraticCurveTo(1240, 396, 1460, 640); c.fill();
        tumpang(c, 1010, 396, 210, 5, k, -1); tumpang(c, 870, 424, 130, 3, k, -1); tumpang(c, 1150, 422, 150, 3, k, -1); tembok(c, 800, 1220, 432, 40, k, -1, 96);
        for (let i = 0; i < 34; i++) cemara(c, i * 54 + range(q, -18, 18), 612 + range(q, -6, 12), range(q, 90, 190), i % 3 ? p.leafFar[0] : p.leafFar[1]);
      }
      else if (id === 'santang') { // kampung di kaki gunung, pucuk-pucuk atap di antara nyiur
        for (let i = 0; i < 9; i++) palm(c, q, 60 + i * 205 + range(q, -50, 50), 600, range(q, 190, 310), p.leafFar, b, l);
        for (const [x, w] of [[280, 210], [760, 170], [1180, 240], [1600, 180]] as const) joglo(c, x, 606, w, mix(p.trunk, p.far, 0.45), mix(p.trunkLit, p.far, 0.4), '#ffcf8a');
        for (let i = 0; i < 26; i++) foliage(c, q, i * 72 + range(q, -20, 20), 604, range(q, 100, 170), range(q, 40, 70), p.leafFar, 50, 14, 0.9);
      }
      else if (id === 'sancang') { // laut selatan di sela hutan
        c.fillStyle = '#8fc0c0'; c.fillRect(0, 516, 1800, 220); for (let i = 0; i < 80; i++) { c.fillStyle = pick(q, ['#ffffff', '#d6ecdf', '#b4d8d2']); c.globalAlpha = range(q, 0.25, 0.8); c.fillRect(q() * 1800, 522 + q() ** 1.4 * 70, range(q, 20, 120), 2.2); } c.globalAlpha = 1; for (let i = 0; i < 6; i++) { palm(c, q, 70 + i * 310 + range(q, -40, 40), 556, range(q, 200, 300), p.leafFar, b, l); if (i % 2) banyan(c, q, 220 + i * 300, 606, range(q, 300, 380), p.leafFar, b, l, 80, 18); }
      }
      else if (id === 'merapi') { // kerajaan gaib di lereng: gapura dan atap tumpang yang miring dimakan waktu
        const k = kota(id, 0.44), miring = (x: number, a: number, f: () => void) => { c.save(); c.translate(x, 600); c.rotate(a); c.translate(-x, -600); f(); c.restore(); };
        for (const x of [60, 560, 1330, 1720]) pohonMati(c, q, x + range(q, -30, 30), 606, range(q, 260, 360), b, l); miring(260, -0.05, () => tumpang(c, 260, 592, 250, 5, k, -1)); miring(1180, 0.06, () => tumpang(c, 1180, 592, 230, 5, k, -1)); miring(1520, -0.04, () => tumpang(c, 1520, 594, 190, 3, k, -1)); candi(c, 440, 604, 280, k.bata[0], k.bata[1]); candi(c, 1010, 604, 250, k.bata[0], k.bata[1]); tembok(c, 120, 1640, 606, 84, k, -1, 130); paduraksa(c, 740, 606, 400, k, -1, '#ff8a6a'); }
      else if (id === 'medang') { // kota raja di atas karang, tanpa satu lampu pun
        laut(c, q, 1800, 540, 90, '#5f94a4', '#28566e', ['#f2fbee', '#a8d0ce', '#86b6bc'], 120); const k = kota(id, 0.34); karang(c, q, 300, 566, 520, 150, '#3b556a', '#6c8790', '#486a68'); karang(c, q, 1290, 566, 640, 176, '#3b556a', '#6c8790', '#486a68'); karang(c, q, 830, 560, 110, 210, '#40596e', '#6f8a94', '#4a6c6a');
        tumpang(c, 1190, 396, 190, 4, k, 1); tumpang(c, 1400, 398, 150, 3, k, 1); tembok(c, 1040, 1530, 404, 44, k, 1, 96); paduraksa(c, 1300, 404, 180, k, 1, '#3a4256'); pendapa(c, 260, 424, 170, k, 1); tumpang(c, 400, 422, 120, 3, k, 1); jukung(c, 690, 566, 120, mat('#4a5f70', '#28384c')); jukung(c, 1700, 570, 140, mat('#4a5f70', '#28384c')); }
      else if (id === 'mentaok') { candi(c, 500, 604, 260, b, l); for (let i = 0; i < 8; i++) banyan(c, q, 40 + i * 230 + range(q, -40, 40), 612, range(q, 420, 560), p.leafFar, b, l, 80, 20); }
      else { candi(c, 420, 610, 400, b, l); candi(c, 980, 610, 520, b, l); candi(c, 1520, 610, 380, b, l); }
      haze(c, 1800, 300);
    }) });
    this.layers.push({ par: 0.4, w: 2200, y: 0, img: tiled(2200, scale, (c) => {
      const q = seeded(3), b = p.trunk, l = mix(p.trunk, p.trunkLit, 0.6);
      if (id === 'mataram') { // halaman candi yang masih dikerjakan malam ini
        const batu = mix(p.trunk, p.trunkLit, 0.45), sinar = mix(p.trunkLit, '#d8c8ee', 0.3);
        for (const [x, h, jadi] of [[360, 420, 0.5], [1420, 500, 0.7], [1900, 340, 0.35]] as const) { candiRatna(c, x, 616, h, batu, sinar, jadi); perancah(c, x, 616, h * 0.5, h * (0.34 + jadi * 0.36), mix(p.trunkLit, '#c8a870', 0.45)); }
        for (const [x, k] of [[700, 0.9], [1120, 0.75], [1660, 0.85], [2100, 0.7]] as const) tumpukan(c, q, x, 616, k);
        for (const x of [130, 900, 2050]) palm(c, q, x, 620, range(q, 400, 500), p.leafMid, b, l);
      }
      else if (id === 'sriwijaya') { // kampung air di tepi Musi
        laut(c, q, 2200, 580, 42, '#5f9a8c', '#173c44', ['#fff2c4', '#9fd0bc'], 90);
        const gelap = '#2a211c', terang = '#7a5a3a';
        for (const [x, w] of [[330, 300], [1380, 340], [2040, 260]] as const) rumahLimas(c, x, 612, w, gelap, terang, '#ffc46a');
        for (const [x, w] of [[700, 150], [1760, 130]] as const) rumahRakit(c, x, 604, w, gelap, terang);
        dermaga(c, q, 860, 600, 300, '#241a14', '#7c5c3c'); jukung(c, 1000, 606, 190, mat('#8a6040', '#40281c'), -0.03, mat('#f0dcae', '#a8875c'));
        for (const x of [80, 520, 1140, 1620, 2160]) palm(c, q, x, 622, range(q, 380, 500), p.leafMid, b, l);
      }
      else if (id === 'pasai') { // kampung bandar: rumoh bertiang, dermaga, perahu, dan makam para sultan
        laut(c, q, 2200, 580, 42, '#3fb0b4', '#0f5468', ['#ffffff', '#a8ece4'], 90);
        const gelap = '#4a2c28', terang = '#b07a4e';
        for (const [x, w] of [[340, 330], [1480, 370]] as const) rumoh(c, x, 614, w, gelap, terang, '#a47e4c', '#ffe0a0');
        dermaga(c, q, 700, 600, 420, '#3c2820', '#a47a52'); dermaga(c, q, 1800, 602, 260, '#3c2820', '#a47a52');
        for (const [x, w, a] of [[900, 210, -0.03], [1960, 180, 0.05]] as const) jukung(c, x, 606, w, mat('#a86a44', '#53301f'), a, mat('#fff0d0', '#b89a70'));
        for (const [x, h] of [[1190, 74], [1236, 92], [1282, 70]] as const) { c.save(); c.translate(x, 614); nisan(c, h); c.restore(); }
        for (const x of [90, 580, 1130, 1700, 2120]) palm(c, q, x, 622, range(q, 390, 510), p.leafMid, b, l);
      }
      else if (latar === 'kediri') { const k = kota('kediri', 0.1); teras(c, 1000, 614, 380, k); tembok(c, 1500, 1900, 614, 92, k, -1, 122); candiBentar(c, 1990, 614, 420, -1, k, -1); candiBentar(c, 2106, 614, 420, 1, k, -1); teras(c, 420, 614, 240, k, false); for (const x of [120, 1330]) banyan(c, q, x + range(q, -30, 30), 620, range(q, 520, 640), p.leafMid, b, l, 180, 21); }
      else if (id === 'tumapel') { const k = kota(id, 0.12); tembok(c, 640, 1006, 614, 96, k, -1, 122); tembok(c, 1234, 1600, 614, 96, k, -1, 122); candiBentar(c, 1062, 614, 440, -1, k, -1); candiBentar(c, 1178, 614, 440, 1, k, -1); for (const x of [300, 1860]) banyan(c, q, x + range(q, -30, 30), 620, range(q, 580, 680), p.leafMid, b, l, 190, 21); }
      else if (id === 'singhasari') { const k = kota(id, 0.14), felt = mat(mix('#e2d4b4', p.far, 0.26), mix('#8c7a68', p.far, 0.26));
        jung(c, 1830, 606, 1.45, -1, p.far, 0.12); jung(c, 420, 600, 1.05, 1, p.far, 0.2);
        for (const [x, w, h] of [[780, 190, 190], [1000, 150, 150], [1230, 210, 214]] as const) tenda(c, x, 612, w, h, felt);
        candiBentar(c, 120, 614, 330, -1, k, -1); candiBentar(c, 222, 614, 330, 1, k, -1);
        for (const x of [640, 1420, 2110]) pancang(c, q, x, 612, 8, 96);
        for (const x of [560, 1550]) palm(c, q, x, 618, range(q, 380, 460), p.leafMid, b, l);
      }
      else if (id === 'majapahit') { const k = kota(id, 0.14); tembok(c, 520, 944, 614, 92, k, -1, 124); tembok(c, 1176, 1600, 614, 92, k, -1, 124); candiBentar(c, 1002, 614, 430, -1, k, -1); candiBentar(c, 1118, 614, 430, 1, k, -1); banyan(c, q, 230, 620, 540, p.leafMid, b, l, 170, 20); banyan(c, q, 1900, 620, 500, p.leafMid, b, l, 170, 20); pendapa(c, 1400, 612, 250, k, -1); }
      else if (id === 'demak') { // dermaga bandar: gudang, perahu lading, dan muatan yang tertahan
        laut(c, q, 2200, 582, 40, '#6a4a6a', '#2a1e3c', ['#ffd8a0', '#e88a70'], 90);
        const gelap = '#3a2230', terang = '#8a5648';
        for (const [x, w] of [[300, 300], [1500, 340]] as const) joglo(c, x, 612, w, gelap, terang, '#ffb45a');
        dermaga(c, q, 700, 600, 480, '#2a1822', '#7c5240'); dermaga(c, q, 1840, 602, 300, '#2a1822', '#7c5240');
        for (const [x, w, a] of [[880, 200, -0.03], [1990, 170, 0.05]] as const) jukung(c, x, 606, w, mat('#8a5c40', '#40261e'), a, mat('#e4cfa0', '#9a7c56'));
        for (const x of [80, 560, 1240, 1760, 2130]) palm(c, q, x, 622, range(q, 390, 500), p.leafMid, b, l);
      }
      else if (id === 'jipang') { for (let i = 0; i < 6; i++) palm(c, q, 80 + i * 370 + range(q, -40, 40), 620, range(q, 400, 560), p.leafMid, b, l); const k = kota(id, 0.06); joglo(c, 560, 608, 380, '#191238', '#6a4a9a', '#ffb45a'); joglo(c, 1880, 608, 320, '#191238', '#6a4a9a', '#ffb45a'); tembok(c, 860, 1160, 612, 84, k, 1, 116); tembok(c, 1380, 1680, 612, 84, k, 1, 116); candiBentar(c, 1216, 612, 390, -1, k, 1); candiBentar(c, 1324, 612, 390, 1, k, 1); }
      else if (id === 'sela') { // hamparan sawah, gubuk jaga, dan orang-orangan
        sawah(c, q, 2200, p.leafNear);
        for (const x of [470, 1620]) { const kayu = mat('#6a4a34', '#2c1c1e'); for (const d of [-62, -40, 40, 62]) cel(c, new Path2D(`M${x + d - 4},612 L${x + d - 3},520 L${x + d + 3},520 L${x + d + 4},612Z`), kayu, 1.8, -2, 0); cel(c, new Path2D(`M${x - 76},562 L${x + 76},562 L${x + 76},574 L${x - 76},574Z`), kayu, 1.8, 0, -3); cel(c, new Path2D(`M${x - 100},526 Q${x - 40},512 ${x - 22},462 L${x + 22},462 Q${x + 40},512 ${x + 100},526Z`), mat('#8a6e42', '#46361f'), 2.2, -8, -6); }
        for (const x of [860, 1290, 2040]) { cel(c, new Path2D(`M${x - 3},608 L${x - 2},508 L${x + 2},508 L${x + 3},608Z`), mat('#6a4a34', '#2c1c1e'), 1.6, -1, 0); cel(c, new Path2D(`M${x - 30},540 L${x + 30},532 L${x + 30},540 L${x + 12},544 L${x + 18},576 L${x - 16},578 L${x - 12},548 L${x - 30},548Z`), mat('#7c4a40', '#3c1e22'), 1.8, -3, -3); cel(c, new Path2D(`M${x - 22},516 L${x},498 L${x + 22},516Z`), mat('#c9a25a', '#7a5a2c'), 1.8, -2, -2); }
        for (const x of [130, 1130]) bamboo(c, q, x, 610, range(q, 340, 420), p.leafMid, 12);
      }
      else if (id === 'parangwesi') { const k = kota('kediri', 0.14); tembok(c, 560, 940, 614, 76, k, -1, 112); tembok(c, 1160, 1540, 614, 76, k, -1, 112); candiBentar(c, 992, 614, 360, -1, k, -1); candiBentar(c, 1108, 614, 360, 1, k, -1); for (const x of [90, 250, 420, 1700, 1860, 2160]) cemara(c, x, 620, range(q, 300, 440), p.leafMid[1]); for (const x of [1990]) banyan(c, q, x, 622, 560, p.leafMid, b, l, 180, 21); }
      else if (id === 'santang') { const k = kota(id, 0.12); tembok(c, 420, 900, 614, 80, k, 1, 112); tembok(c, 1120, 1520, 614, 80, k, 1, 112); candiBentar(c, 958, 614, 340, -1, k, 1); candiBentar(c, 1062, 614, 340, 1, k, 1); for (const x of [150, 1700, 2250]) bamboo(c, q, x, 620, range(q, 440, 560), p.leafMid, 16); banyan(c, q, 2000, 622, 580, p.leafMid, b, l, 190, 21); }
      else if (id === 'sancang') { for (const x of [190, 760, 1330, 1900]) bamboo(c, q, x, 620, range(q, 480, 600), p.leafMid, 17); banyan(c, q, 480, 622, 560, p.leafMid, b, l, 190, 21); banyan(c, q, 1620, 622, 600, p.leafMid, b, l, 190, 21); palm(c, q, 1060, 620, 470, p.leafMid, b, l); }
      else if (id === 'merapi') { const k = kota(id, 0.14), m = mat('#5c5662', '#24202a'); candiBentar(c, 1002, 614, 420, -1, k, -1); c.save(); c.translate(1150, 614); c.rotate(0.09); candiBentar(c, 0, 0, 330, 1, k, -1); c.restore(); tembok(c, 640, 944, 614, 74, k, -1, 124); for (const x of [180, 470, 1420, 1960]) pohonMati(c, q, x + range(q, -30, 30), 620, range(q, 440, 580), b, l); for (const [x, w, h] of [[330, 170, 96], [1300, 210, 124], [1640, 150, 82], [2110, 180, 110]] as const) bongkah(c, q, x, 610, w, h, m); }
      else if (id === 'medang') { // kampung nelayan yang kosong
        laut(c, q, 2200, 578, 40, '#3f7c90', '#1f4a62', ['#f2fbee', '#9ecbcc'], 90); buih(c, q, 2200, 606, '#eefaf4'); const gelap = '#1d2636', terang = '#4c5c6c'; for (const [x, w] of [[300, 330], [1010, 270], [1760, 350]] as const) joglo(c, x, 614, w, gelap, terang, '#121826'); for (const [x, h] of [[90, 420], [520, 500], [610, 400], [1290, 470], [1520, 520], [2060, 440]] as const) palm(c, q, x, 622, h, p.leafMid, b, l); jukung(c, 780, 610, 210, mat('#57606e', '#232a3a'), -0.05); jukung(c, 1400, 612, 190, mat('#57606e', '#232a3a'), 0.07); }
      else if (id === 'mentaok') { for (let i = 0; i < 5; i++) banyan(c, q, 220 + i * 440 + range(q, -60, 60), 624, range(q, 580, 720), p.leafMid, b, l, 190, 21); gapura(c, 900, 612, 190, '#0b2428', '#2f6a66'); joglo(c, 1990, 608, 250, '#07191d', '#235250', '#ffc56a'); }
      else { gapura(c, 1100, 612, 470, '#4a1c30', '#c05a3a'); for (const x of [330, 1870]) candi(c, x, 612, 360, '#3a1428', '#8a3a3a', true); for (const x of [620, 1600]) banyan(c, q, x, 620, 480, p.leafMid, b, l, 150, 20); }
      haze(c, 2200, 340);
    }) });
    this.layers.push({ par: 0.72, w: 2800, y: 0, img: tiled(2800, scale, (c) => {
      const q = seeded(4);
      if (id === 'mataram') { palm(c, q, 240, 626, 600, p.leafNear, p.trunk, p.trunkLit); banyan(c, q, 1560, 626, 640, p.leafMid, p.trunk, p.trunkLit, 180, 21); bamboo(c, q, 2420, 626, 540, p.leafNear, 14); for (const x of [760, 2000]) tumpukan(c, q, x, 622, 1.15); }
      else if (latar === 'kediri') { palm(c, q, 700, 628, 560, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 1620, 628, 500, p.leafMid, p.trunk, p.trunkLit); banyan(c, q, 2350, 626, 680, p.leafNear, p.trunk, p.trunkLit, 190, 21); bamboo(c, q, 160, 626, 520, p.leafMid, 12); }
      else if (id === 'tumapel') { palm(c, q, 640, 626, 560, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 730, 626, 470, p.leafMid, p.trunk, p.trunkLit); banyan(c, q, 2120, 626, 700, p.leafMid, p.trunk, p.trunkLit, 200, 22); bamboo(c, q, 1350, 626, 520, p.leafMid, 12); }
      else if (id === 'singhasari') { palm(c, q, 260, 626, 600, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 390, 626, 470, p.leafMid, p.trunk, p.trunkLit); bamboo(c, q, 1420, 626, 600, p.leafNear, 16); banyan(c, q, 2320, 626, 660, p.leafMid, p.trunk, p.trunkLit, 190, 21); for (const x of [820, 1900]) pancang(c, q, x, 626, 5, 110); }
      else if (id === 'majapahit') { palm(c, q, 300, 626, 560, p.leafNear, p.trunk, p.trunkLit); banyan(c, q, 1980, 626, 620, p.leafNear, p.trunk, p.trunkLit, 190, 21); for (const x of [700, 860, 1240, 1400, 2440]) { c.save(); c.translate(x, 622); umbulJalur(c, x, 330 + (x % 3) * 20); c.restore(); } }
      else if (id === 'sriwijaya') { palm(c, q, 260, 628, 610, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 390, 628, 480, p.leafMid, p.trunk, p.trunkLit); bamboo(c, q, 1340, 626, 520, p.leafMid, 13); banyan(c, q, 2300, 626, 640, p.leafNear, p.trunk, p.trunkLit, 190, 21); for (const x of [880, 1860]) { c.save(); c.translate(x, 620); muatan(c, q); c.restore(); } }
      else if (id === 'pasai') { palm(c, q, 250, 628, 620, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 380, 628, 490, p.leafMid, p.trunk, p.trunkLit); palm(c, q, 1500, 628, 570, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 2380, 628, 600, p.leafMid, p.trunk, p.trunkLit); for (const x of [820, 900, 980, 1900, 1980]) { c.save(); c.translate(x, 622); lada(c, q); c.restore(); } }
      else if (id === 'demak') { palm(c, q, 280, 628, 620, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 400, 628, 500, p.leafMid, p.trunk, p.trunkLit); palm(c, q, 1780, 628, 580, p.leafNear, p.trunk, p.trunkLit); bamboo(c, q, 2440, 626, 480, p.leafMid, 12); for (const x of [900, 2080]) { c.save(); c.translate(x, 620); muatan(c, q); c.restore(); } }
      else if (id === 'jipang') { palm(c, q, 420, 626, 640, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 540, 626, 520, p.leafNear, p.trunk, p.trunkLit); bamboo(c, q, 1360, 626, 640, p.leafNear, 18); banyan(c, q, 2200, 626, 700, p.leafMid, p.trunk, p.trunkLit, 190, 22); }
      else if (id === 'sela') { palm(c, q, 260, 628, 580, p.leafNear, p.trunk, p.trunkLit); bamboo(c, q, 1280, 626, 560, p.leafNear, 15); banyan(c, q, 2320, 626, 660, p.leafNear, p.trunk, p.trunkLit, 190, 21); palm(c, q, 1840, 628, 500, p.leafMid, p.trunk, p.trunkLit); }
      else if (id === 'parangwesi') { cemara(c, 330, 630, 640, p.leafNear[0]); cemara(c, 460, 632, 470, p.leafNear[1]); cemara(c, 1500, 630, 600, p.leafNear[0]); bamboo(c, q, 2300, 626, 620, p.leafNear, 17); }
      else if (id === 'santang') { palm(c, q, 320, 626, 600, p.leafNear, p.trunk, p.trunkLit); palm(c, q, 440, 626, 480, p.leafMid, p.trunk, p.trunkLit); bamboo(c, q, 1640, 626, 640, p.leafNear, 19); banyan(c, q, 2320, 626, 700, p.leafNear, p.trunk, p.trunkLit, 200, 22); }
      else if (id === 'sancang') { bamboo(c, q, 380, 626, 660, p.leafNear, 20); bamboo(c, q, 1500, 626, 620, p.leafMid, 18); banyan(c, q, 2240, 626, 740, p.leafNear, p.trunk, p.trunkLit, 220, 23); palm(c, q, 960, 626, 600, p.leafNear, p.trunk, p.trunkLit); }
      else if (id === 'merapi') { const m = mat('#6a636c', '#292430'); for (const [x, h] of [[360, 540], [1680, 600]] as const) pohonMati(c, q, x, 626, h, p.trunk, p.trunkLit); for (const [x, w, h] of [[90, 230, 128], [760, 190, 96], [1010, 260, 150], [1720, 220, 116], [2060, 170, 90], [2580, 250, 138]] as const) bongkah(c, q, x, 618, w, h, m); }
      else if (id === 'medang') { const m = mat('#6f7688', '#2a2e40'); for (const [x, h] of [[240, 540], [360, 450], [1240, 580], [2010, 500], [2130, 600]] as const) palm(c, q, x, 628, h, p.leafNear, p.trunk, p.trunkLit); for (const [x, w, h] of [[640, 220, 104], [840, 130, 66], [1620, 250, 124], [2440, 210, 96]] as const) { c.save(); c.translate(x, 616); batuKarang(c, q, w, h, m); c.restore(); } }
      else if (id === 'mentaok') { banyan(c, q, 520, 628, 800, p.leafMid, p.trunk, p.trunkLit, 220, 23); banyan(c, q, 1500, 628, 720, p.leafNear, p.trunk, p.trunkLit, 200, 22); banyan(c, q, 2360, 628, 780, p.leafMid, p.trunk, p.trunkLit, 220, 23); }
      else { bamboo(c, q, 160, 626, 460, p.leafNear, 12); bamboo(c, q, 2560, 626, 460, p.leafNear, 12); }
      for (let i = 0; i < (id === 'mataram' ? 14 : id === 'majapahit' ? 13 : id === 'singhasari' ? 15 : id === 'merapi' ? 9 : id === 'medang' ? 11 : id === 'demak' || id === 'sriwijaya' || id === 'pasai' || id === 'sela' || id === 'kediri' ? 12 : 26); i++) foliage(c, q, q() * 2800, 612 + range(q, -8, 14), range(q, 90, 190), range(q, 46, 96), i % 3 ? p.leafMid : p.leafNear, 60, 17, 0.9);
    }) });
    // siluet depan
    this.fore = { par: 1.32, w: 2400, y: 0, img: tiled(2400, 0.6, (c) => { const q = seeded(5); c.filter = 'blur(1.5px)'; const R: Ramp = [p.fore, p.fore, p.fore, mix(p.fore, p.trunkLit, 0.22)]; for (let i = 0; i < 9; i++) { const x = q() * 2400; for (let k = 0; k < 24; k++) leaf(c, x + range(q, -60, 60), VH + 14, -Math.PI / 2 + range(q, -0.75, 0.75), range(q, 60, 150), pick(q, R), 0.09); } if (id !== 'kediri') for (const x of [120, 1500]) foliage(c, q, x, 6, 460, 130, R, 190, 40, 0.7); /* di Daha langitnya dibiarkan terbuka: sang raja duduk tinggi */ for (const x of [760, 2050]) { c.strokeStyle = p.fore; c.lineWidth = 5; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x + i * 26, 0); c.quadraticCurveTo(x + i * 26 + 10, 60, x + i * 24, range(q, 70, 170)); c.stroke(); } } }) };
    this.makeProps(r);
  }

  private makeProps(r: Rng) {
    const { stage, p } = this, id = stage.id, malam = id === 'jipang' || id === 'mentaok', far = (x: number) => (stage.temu ?? []).every((q) => Math.abs(q.x + 180 - x) > 260) && stage.stones.every((s) => Math.abs(s.x - x) > 130) && stage.platforms.every((q) => Math.abs(q.x - x) > q.w / 2 + 40);
    const sprite = (w: number, h: number, f: (c: C2) => void) => { const [img, c] = canvas(w, h, this.s); c.translate(w / 2, h - 12); f(c); return (g: C2) => g.drawImage(img, -w / 2, -h + 12, w, h); };
    const bush = [0, 1, 2, 3].map(() => sprite(240, 150, (c) => foliage(c, r, 0, -34, range(r, 120, 190), range(r, 66, 96), malam ? p.leafMid : p.leafNear, 120, 17)));
    const wood = id === 'jipang' ? mat('#5a4a7a', '#241c3e') : id === 'mentaok' ? mat('#4a6a62', '#1a2f30') : id === 'merapi' ? mat('#5c545e', '#241f2a') : id === 'medang' ? mat('#8a7a68', '#383440') : mat('#b8a060', '#5e4a2a');
    const fence = sprite(330, 120, (c) => { for (const y of [-64, -34]) cel(c, smoothPath([{ x: -156, y: y - 4 }, { x: 0, y: y + 1 }, { x: 156, y: y - 3 }, { x: 156, y: y + 4 }, { x: 0, y: y + 7 }, { x: -156, y: y + 4 }]), wood, 1.8, 0, -3); for (let i = -2; i <= 2; i++) cel(c, new Path2D(`M${i * 66 - 6},6 L${i * 66 - 5},-90 Q${i * 66},-98 ${i * 66 + 5},-90 L${i * 66 + 6},6Z`), wood, 1.8, -3, 0); });
    const lamp = sprite(130, 270, (c) => { const m = mat('#7a5a3a', '#3a2622'); cel(c, new Path2D('M-34,6 L-31,-220 L-22,-220 L-20,6Z'), m, 2, -3, 0); cel(c, new Path2D('M-42,-206 L42,-218 L43,-210 L-42,-197Z'), m, 2, 0, -3); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(34, -212); c.lineTo(34, -190); c.stroke(); cel(c, new Path2D('M20,-190 L48,-190 L54,-180 L46,-144 L22,-144 L14,-180Z'), mat('#fff3b0', '#ffb03a'), 2.2, -3, -3); c.strokeStyle = '#7a4a22'; c.lineWidth = 2.4; c.stroke(new Path2D('M27,-190 L28,-144 M41,-190 L40,-144 M16,-172 L52,-172')); });
    const reeds = sprite(190, 200, (c) => { for (let i = 0; i < 30; i++) leaf(c, range(r, -60, 60), 8, -Math.PI / 2 + range(r, -0.5, 0.5), range(r, 70, 165), pick(r, p.grass.slice(0, 3)), 0.055); if (id === 'tumapel' || id === 'sancang') for (let i = 0; i < 5; i++) { const x = range(r, -50, 50), y = -range(r, 100, 160); c.strokeStyle = p.grass[1]; c.lineWidth = 2; c.beginPath(); c.moveTo(x * 0.6, 0); c.lineTo(x, y); c.stroke(); leaf(c, x, y + 10, -Math.PI / 2 + range(r, -0.3, 0.3), 42, '#e8d070', 0.22); } });
    const banner = (hue: string, d: string) => (c: C2, t: number) => { cel(c, new Path2D('M-4,8 L-3,-300 Q18,-344 44,-322 L42,-318 Q18,-334 3,-298 L4,8Z'), wood, 1.8, -2, 0); const w = (k: number) => Math.sin(t * 2.4 + k) * 7; cel(c, new Path2D(`M4,-292 Q24,-320 40,-316 C${44 + w(0)},-240 ${40 + w(1)},-180 ${46 + w(2)},-120 L${24 + w(2)},-96 L${8 + w(1)},-124 C10,-180 6,-240 4,-292Z`), mat(hue, d), 2, -5, -3); c.fillStyle = '#ffd873'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(24 + w(i * 0.5) * 0.6, -266 + i * 40, 6, 9, 0.7, 0, TAU); c.fill(); } };
    const torch = (c: C2, t: number) => { cel(c, new Path2D('M-6,6 L-4,-128 L4,-128 L6,6Z'), mat('#6a4632', '#33201e'), 2, -3, 0); cel(c, new Path2D('M-20,-132 L20,-132 L12,-108 L-12,-108Z'), mat('#c99a45', '#6d4420'), 2, -2, -4); c.save(); c.translate(0, -130); flame(c, 72, t, 1.3, FIRE); c.restore(); };
    for (let x = 120; x < stage.length; x += range(r, 120, 240)) {
      if (!far(x)) continue; const k = r();
      if (id === 'gelanggang') { continue; }
      if (id === 'merapi' && k < 0.62) { const mati = k < 0.15, h = range(r, 60, 104), w = range(r, 120, 190); this.props.push(mati ? { x, draw: sprite(300, 340, (c) => pohonMati(c, r, 0, 4, range(r, 220, 300), p.trunk, p.trunkLit)), back: true } : { x, draw: sprite(230, 150, (c) => bongkah(c, r, 0, 2, w, h, mat('#756d76', '#2d2833'))), light: { y: -h * 0.5, r: 90, c: 'rgba(255,100,50,.22)' }, back: true }); continue; }
      if (id === 'medang') { // tidak ada lampu yang menyala di kampung ini
        const w = range(r, 110, 190), h = range(r, 46, 88), a = range(r, -0.1, 0.1), kayu = mat('#7d7468', '#322f3c'); this.props.push({ x, draw: k < 0.24 ? sprite(230, 130, (c) => batuKarang(c, r, w, h, mat('#7a8092', '#2f3346'))) : k < 0.42 ? sprite(330, 300, (c) => { c.translate(0, -4); jukung(c, 0, -12, 220, kayu, a); }) : k < 0.58 ? sprite(320, 190, jemuranJala) : k < 0.72 ? fence : k < 0.88 ? pick(r, bush) : reeds, back: true }); continue;
      }
      if (id === 'sriwijaya' && k < 0.5) { // muatan dagang, jala, dan panji kadatuan
        this.props.push({ x, draw: k < 0.2 ? sprite(240, 150, (c) => muatan(c, r)) : k < 0.34 ? sprite(320, 190, jemuranJala) : panjiSriwijaya, back: true }); continue;
      }
      if (id === 'pasai' && k < 0.62) { // kebun lada, muatan bandar, jala, nisan, dan panji kesultanan
        const h = range(r, 62, 84); this.props.push({ x, draw: k < 0.2 ? sprite(170, 270, (c) => lada(c, r)) : k < 0.34 ? sprite(240, 150, (c) => muatan(c, r)) : k < 0.42 ? sprite(320, 190, jemuranJala) : k < 0.5 ? sprite(120, 140, (c) => nisan(c, h)) : panjiPasai, back: true }); continue;
      }
      if (id === 'demak' && k < 0.5) { // muatan, jala, dan panji di sepanjang bandar
        this.props.push({ x, draw: k < 0.22 ? sprite(240, 150, (c) => muatan(c, r)) : k < 0.34 ? sprite(320, 190, jemuranJala) : panjiDemak, back: true }); continue;
      }
      if (id === 'mataram' && k < 0.42) { // balok yang menunggu dipasang dan candi perwara yang belum rampung
        const h = range(r, 190, 250), jadi = range(r, 0.3, 0.8); this.props.push({ x, draw: k < 0.24 ? sprite(280, 190, (c) => tumpukan(c, r, -8, 4, range(r, 0.8, 1))) : sprite(180, 260, (c) => { candiRatna(c, 0, 8, h, '#55506e', '#8a84a8', jadi); perancah(c, 0, 8, h * 0.56, h * 0.5, '#9a8260'); }), back: true }); continue;
      }
      if (id === 'singhasari' && k < 0.46) { // sisa serbuan: panah menancap, pancang, dan panji armada
        this.props.push({ x, draw: k < 0.22 ? sprite(190, 100, (c) => panahTancap(c, r)) : k < 0.36 ? sprite(240, 150, (c) => pancang(c, r, 0, 4, 6, 72)) : banner('#2f5a9a', '#152a52'), back: true }); continue;
      }
      if (id === 'majapahit' && k < 0.4) { const beda = x; this.props.push({ x, draw: (c, t) => umbulJalur(c, t + beda), back: true }); continue; }
      if (k < 0.34) { const b = pick(r, bush); this.props.push({ x, draw: b, back: true }); }
      else if (k < 0.52) this.props.push({ x, draw: fence, back: true });
      else if (k < 0.7) this.props.push({ x, draw: reeds, back: true });
      else if (k < 0.86) this.props.push({ x, draw: lamp, light: { y: -168, r: 190, c: 'rgba(255,170,70,.3)' }, back: true });
      else if (malam) this.props.push({ x, draw: id === 'jipang' ? banner('#7a3fc0', '#33195e') : banner('#1f8a9a', '#0b3a4a'), back: true });
      else this.props.push({ x, draw: pick(r, bush), back: true });
    }
    if (id === 'gelanggang') for (const x of [180, 520, 1180, 1520]) this.props.push({ x, draw: torch, light: { y: -160, r: 240, c: 'rgba(255,160,60,.6)' }, back: true });
    for (const q of stage.temu ?? []) if (q.who !== 'ajisaka') this.props.push({ x: q.x + 190, draw: q.who === 'datuk' ? sprite(420, 360, (c) => { pohonMati(c, r, -60, 4, 320, p.trunk, p.trunkLit); bongkah(c, r, 96, 2, 190, 120, mat('#756d76', '#2d2833')); }) : sprite(360, 340, (c) => peneduh(c, q.who === 'hayamwuruk')), back: true });
    if (stage.boss) {
      const bx = stage.boss.x;
      for (const o of [-640, -330, 330, 640]) this.props.push({ x: bx + o, draw: torch, light: { y: -160, r: 240, c: { jayabaya: 'rgba(255,226,140,.52)', arok: 'rgba(255,140,50,.62)', kertajaya: 'rgba(255,120,110,.5)', gajahmada: 'rgba(120,240,214,.42)', siliwangi: 'rgba(255,214,120,.5)', kiansantang: 'rgba(190,240,130,.46)', arga: 'rgba(160,170,255,.5)', bledheg: 'rgba(150,195,255,.42)', penangsang: 'rgba(200,110,255,.5)', sutawijaya: 'rgba(110,210,255,.5)', lampir: 'rgba(255,110,120,.5)', cengkar: 'rgba(255,156,79,.34)', chola: 'rgba(255,110,100,.45)', beraim: 'rgba(255,170,215,.5)', ikemese: 'rgba(160,200,255,.46)', kapitan: 'rgba(255,150,90,.55)', bandung: 'rgba(255,150,90,.55)' }[stage.boss.k] }, back: true });
      if (id === 'tumapel') this.props.push({ x: bx, back: true, light: { y: -70, r: 330, c: 'rgba(255,110,30,.7)' }, draw: sprite(560, 380, (c) => { // besalen: bengkel tempa Mpu Gandring
        const m = mat('#6a4a34', '#2c1c20'); for (const x of [-190, 190]) cel(c, new Path2D(`M${x - 9},6 L${x - 8},-220 L${x + 8},-220 L${x + 9},6Z`), m, 2.2, -3, 0); cel(c, new Path2D('M-256,-206 L-120,-330 L120,-330 L256,-206 L240,-194 L-240,-194Z'), mat('#a08048', '#4a3424'), 2.6, -10, -8); c.strokeStyle = '#4a3424'; c.lineWidth = 2; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 12, -328); c.lineTo(i * 25, -198); c.stroke(); }
        cel(c, new Path2D('M-70,6 L-62,-66 L62,-66 L70,6Z'), mat('#7a6a68', '#352a34'), 2.4, -6, -6); c.fillStyle = '#ffb040'; c.fill(new Path2D('M-40,4 L-34,-44 Q0,-66 34,-44 L40,4Z')); c.fillStyle = '#fff0a8'; c.fill(new Path2D('M-22,4 L-18,-26 Q0,-44 18,-26 L22,4Z')); cel(c, new Path2D('M104,6 L112,-22 L98,-30 L96,-40 L168,-40 L160,-28 L142,-22 L150,6Z'), mat('#6c7084', '#2b2c3c'), 2.2, -3, -5);
      }) });
      else if (id === 'kediri' || id === 'pamenang') this.props.push({ x: bx, back: true, light: { y: -150, r: 320, c: 'rgba(255,150,110,.45)' }, draw: sprite(620, 420, (c) => { // sanggar pemujaan: teras batu bernaga, diapit dua payung kebesaran
        teras(c, 0, 8, 330, kota('kediri', 0));
        for (const x of [-236, 236]) { cel(c, new Path2D(`M${x - 4},8 L${x - 3},-250 L${x + 3},-250 L${x + 4},8Z`), mat('#8a5a34', '#44261c'), 2, -2, 0); cel(c, new Path2D(`M${x - 56},-222 Q${x},-288 ${x + 56},-222Z`), mat('#c8394a', '#5a1220'), 2.4, -8, -6); cel(c, new Path2D(`M${x - 56},-222 L${x + 56},-222 L${x + 46},-208 L${x - 46},-208Z`), mat('#ffd873', '#a86a1f'), 2, 0, -3); cel(c, new Path2D(`M${x - 7},-256 L${x},-282 L${x + 7},-256Z`), mat('#ffd873', '#a86a1f'), 1.8, -2, -2); }
      }) });
      else if (id === 'mataram') this.props.push({ x: bx, back: true, light: { y: -150, r: 320, c: 'rgba(255,190,130,.4)' }, draw: sprite(560, 460, candiKeseribu) });
      else if (id === 'sriwijaya') this.props.push({ x: bx, back: true, light: { y: -150, r: 340, c: 'rgba(255,200,120,.34)' }, draw: sprite(640, 440, (c) => { // kapal panglima Chola merapat
        c.save(); c.translate(0, -44); kapalChola(c, 0, 0, 1.3, -1, p.far, 0.1); c.restore(); dermaga(c, r, -280, -34, 560, '#241a14', '#7c5c3c');
      }) });
      else if (id === 'pasai') this.props.push({ x: bx, back: true, light: { y: -170, r: 340, c: 'rgba(255,226,160,.4)' }, draw: sprite(560, 500, baleGenta) });
      else if (id === 'demak') this.props.push({ x: bx, back: true, light: { y: -150, r: 340, c: 'rgba(255,170,110,.38)' }, draw: sprite(640, 470, (c) => { // kapal panglima merapat di dermaga
        c.save(); c.translate(0, -44); kapalNau(c, 0, 0, 1.28, -1, p.far, 0.1); c.restore(); dermaga(c, r, -280, -34, 560, '#2a1822', '#7c5240');
      }) });
      else if (id === 'merapi') this.props.push({ x: bx, back: true, light: { y: -170, r: 330, c: 'rgba(255,110,70,.45)' }, draw: sprite(640, 430, (c) => singgasana(c, r)) });
      else if (id === 'medang') {
        const dapur = sprite(680, 440, (c) => dapurRaja(c, r));
        this.props.push({ x: bx, back: true, light: { y: -24, r: 175, c: 'rgba(255,137,62,.27)' }, draw(c, t) { dapur(c); uapDapur(c, t); } });
      }
      else if (id === 'singhasari') this.props.push({ x: bx, back: true, light: { y: -150, r: 320, c: 'rgba(255,196,120,.42)' }, draw: sprite(640, 440, (c) => { // kemah panglima, diapit genderang perang
        tenda(c, 0, 4, 390, 330, mat('#35507c', '#17243f'), '#e8b850');
        for (const d of [-1, 1]) { const g = new Path2D(); g.arc(d * 244, -62, 46, 0, TAU); cel(c, new Path2D(`M${d * 244 - 40},6 L${d * 244 - 14},-34 L${d * 244 + 14},-34 L${d * 244 + 40},6Z`), mat('#7a5232', '#3a2418'), 2.4, -3, -3); cel(c, g, mat('#9c3a2c', '#4c1712'), 2.8, -9, -9); const t = new Path2D(); t.arc(d * 244, -62, 30, 0, TAU); cel(c, t, mat('#e8d4ac', '#9a8260'), 2, -5, -5); }
        pancang(c, r, -300, 8, 3, 84); pancang(c, r, 300, 8, 3, 84);
      }) });
      else if (id === 'majapahit') this.props.push({ x: bx, back: true, light: { y: -190, r: 330, c: 'rgba(255,226,190,.4)' }, draw: sprite(640, 420, pelaminan) });
      else if (id === 'parangwesi') { const batu = sprite(440, 440, batuTulis); this.props.push({ x: bx, back: true, light: { y: -200, r: 320, c: 'rgba(160,170,255,.34)' }, draw(c, t) { c.save(); c.scale(0.8, 0.8); batu(c); c.restore(); hurufMelayang(c, t); } }); } // batu tulis yang hurufnya beterbangan
      else if (id === 'santang') this.props.push({ x: bx, back: true, light: { y: -150, r: 300, c: 'rgba(220,255,170,.24)' }, draw: sprite(620, 440, (c) => { // cungkup petilasan beratap tumpang, diapit payung putih
        const kayu = mat('#8a5a34', '#44261c'), atap = mat('#5a4a46', '#2a1e22'), putih = mat('#f8f0dc', '#a8a090');
        for (const x of [-222, 222]) { cel(c, new Path2D(`M${x - 4},6 L${x - 4},-250 L${x + 4},-250 L${x + 4},6Z`), kayu, 2, -2, 0); for (const [y, w] of [[-210, 58], [-250, 36]] as const) cel(c, new Path2D(`M${x - w},${y} Q${x},${y - w * 0.9} ${x + w},${y} L${x + w - 4},${y + 12} Q${x},${y + 2} ${x - w + 4},${y + 12}Z`), putih, 2.2, -4, -4); }
        c.fillStyle = '#38222a'; c.fillRect(-118, -214, 236, 196);
        for (const d of [-1, 1]) cel(c, new Path2D(`M${d * 112},-212 L${d * 40},-212 Q${d * 62},-140 ${d * 104},-112 Q${d * 84},-70 ${d * 80},-18 L${d * 112},-18Z`), putih, 2.2, -5, -4);
        for (const x of [-124, 112]) cel(c, new Path2D(`M${x},-18 L${x},-214 L${x + 12},-214 L${x + 12},-18Z`), kayu, 2.2, -3, 0);
        cel(c, new Path2D('M-168,8 L-160,-20 L160,-20 L168,8Z'), mat('#8f8a98', '#3c3a4c'), 2.4, -4, -6);
        for (const [y, w, t] of [[-208, 190, 66], [-282, 122, 72]] as const) { cel(c, new Path2D(`M${-w},${y} C${-w * 0.62},${y - 12} ${-w * 0.45},${y - t * 0.55} ${-w * 0.32},${y - t} L${w * 0.32},${y - t} C${w * 0.45},${y - t * 0.55} ${w * 0.62},${y - 12} ${w},${y} L${w - 16},${y + 12} L${-w + 16},${y + 12}Z`), atap, 2.8, -12, -9); }
        cel(c, new Path2D('M-46,-354 L46,-354 L40,-366 L-40,-366Z'), mat('#ffd873', '#a86a1f'), 2, -2, -3); cel(c, new Path2D('M-10,-366 Q-16,-384 0,-402 Q16,-384 10,-366Z'), mat('#ffd873', '#a86a1f'), 2, -2, -3);
        foliage(c, r, -170, -12, 90, 36, p.leafNear, 50, 14); foliage(c, r, 172, -12, 94, 34, p.leafNear, 50, 14);
      }) });
      else if (id === 'sela') this.props.push({ x: bx, back: true, light: { y: -170, r: 300, c: 'rgba(160,195,255,.26)' }, draw: sprite(620, 440, (c) => { // pohon gandrik yang hangus, dengan tali yang sudah putus
        pohonMati(c, r, 0, 6, 340, p.trunk, p.trunkLit);
        c.lineCap = 'round'; for (const [lebar, warna] of [[9, '#2c2230'], [5, '#e8dcbc']] as const) { c.strokeStyle = warna; c.lineWidth = lebar; for (const y of [-104, -88, -72]) { c.beginPath(); c.moveTo(-22, y - 5); c.quadraticCurveTo(0, y + 9, 22, y - 3); c.stroke(); } c.beginPath(); c.moveTo(20, -74); c.bezierCurveTo(52, -48, 42, -16, 78, -6); c.moveTo(-20, -76); c.bezierCurveTo(-44, -52, -30, -34, -48, -14); c.stroke(); }
        cel(c, new Path2D('M-128,8 L-112,-18 L-74,-24 L-54,8Z'), mat('#6c687c', '#2e2c40'), 2.4, -4, -6); cel(c, new Path2D('M60,8 L78,-14 L110,-20 L134,8Z'), mat('#6c687c', '#2e2c40'), 2.4, -4, -6);
        foliage(c, r, -150, -12, 90, 34, p.leafNear, 50, 14); foliage(c, r, 150, -12, 94, 34, p.leafNear, 50, 14);
      }) });
      else if (id === 'sancang') this.props.push({ x: bx, back: true, light: { y: -150, r: 300, c: 'rgba(255,236,170,.5)' }, draw: sprite(620, 420, (c) => { // batu petilasan berpayung emas
        const st = mat('#8a9a8e', '#3a4a48'), g = mat('#ffe08a', '#b3701f'); for (const x of [-210, 210]) { cel(c, new Path2D(`M${x - 4},6 L${x - 4},-300 L${x + 4},-300 L${x + 4},6Z`), mat('#8a5a34', '#44261c'), 2, -2, 0); for (const [y, w] of [[-240, 62], [-282, 46], [-318, 28]] as const) { cel(c, new Path2D(`M${x - w},${y} Q${x},${y - w * 0.9} ${x + w},${y} L${x + w - 4},${y + 12} Q${x},${y + 2} ${x - w + 4},${y + 12}Z`), y === -282 ? mat('#f6ecd2', '#a89a7c') : g, 2.2, -4, -4); } }
        cel(c, new Path2D('M-150,8 L-140,-40 L140,-40 L150,8Z'), st, 2.6, -6, -8); cel(c, new Path2D('M-104,-36 L-96,-76 L96,-76 L104,-36Z'), st, 2.6, -6, -8); cel(c, new Path2D('M-46,-72 C-56,-140 -46,-196 -8,-214 C34,-220 56,-170 48,-72Z'), st, 2.8, -10, -6);
        c.strokeStyle = '#3a4a48'; c.lineWidth = 3; for (const o of [0, 9, 18]) c.stroke(new Path2D(`M${-22 + o},-170 q6,20 -4,40`)); foliage(c, r, -120, -30, 110, 50, p.leafNear, 60, 14); foliage(c, r, 132, -22, 120, 46, p.leafNear, 60, 14);
      }) });
      else if (id === 'mentaok') this.props.push({ x: bx, back: true, light: { y: -120, r: 330, c: 'rgba(255,196,110,.42)' }, draw: sprite(640, 420, (c) => { // pendapa pertama di hutan yang baru dibuka
        const k = mat('#7a5638', '#33221e'); for (const x of [-220, -80, 80, 220]) cel(c, new Path2D(`M${x - 10},6 L${x - 8},-190 L${x + 8},-190 L${x + 10},6Z`), k, 2.2, -3, 0); cel(c, new Path2D('M-262,8 L-256,-22 L256,-22 L262,8Z'), mat('#8f9a94', '#3b4648'), 2.4, -4, -6);
        cel(c, new Path2D('M-306,-176 C-190,-206 -150,-236 -120,-300 L-78,-372 L78,-372 L120,-300 C150,-236 190,-206 306,-176 L286,-160 L-286,-160Z'), mat('#8a5a3c', '#3a201e'), 2.8, -14, -10); c.strokeStyle = '#3a201e'; c.lineWidth = 1.8; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * 8.4, -370); c.quadraticCurveTo(i * 15, -240, i * 31, -164); c.stroke(); }
        cel(c, new Path2D('M-82,-374 L82,-374 L74,-386 L-74,-386Z'), mat('#ffd873', '#a86a1f'), 2, -2, -3); for (const x of [-150, 0, 150]) { c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(x, -160); c.lineTo(x, -138); c.stroke(); cel(c, new Path2D(`M${x - 13},-138 L${x + 13},-138 L${x + 17},-126 L${x + 10},-98 L${x - 10},-98 L${x - 17},-126Z`), mat('#fff3b0', '#ffb03a'), 2, -2, -3); }
      }) });
      else for (const o of [-480, 0, 480]) this.props.push({ x: bx + o, draw: banner('#2e2440', '#0f0a1c'), back: true });
    }
  }

  /** Tanah digambar per potong 640px dan disimpan. */
  ground(i: number): HTMLCanvasElement {
    let img = this.chunks.get(i); if (img) return img;
    const W = 640, H = 340, [cv, c] = canvas(W + 40, H, this.s); img = cv; const p = this.p, r = rng(i * 77 + 9), gy = (x: number) => 90 + this.stage.ground(i * W + x); c.translate(20, 0);
    const top = new Path2D(); top.moveTo(-20, H); for (let x = -20; x <= W + 20; x += 10) top.lineTo(x, gy(x)); top.lineTo(W + 20, H); top.closePath();
    const g = c.createLinearGradient(0, 80, 0, H); g.addColorStop(0, p.earth[0]); g.addColorStop(0.3, p.earth[1]); g.addColorStop(1, p.earth[2]); c.fillStyle = g; c.fill(top);
    const q = rng(4242); void q; for (let k = 0; k < 16; k++) { const x = range(r, 10, W - 10), y = gy(x) + range(r, 36, 170); c.fillStyle = mix(p.earth[1], p.earth[0], range(r, 0.2, 0.9)); c.beginPath(); c.ellipse(x, y, range(r, 5, 26), range(r, 3, 11), range(r, -0.4, 0.4), 0, TAU); c.fill(); }
    if (this.stage.id === 'gelanggang') { for (let x = -20; x < W + 20; x += 80) { c.fillStyle = x / 80 % 2 ? '#8a5a48' : '#7a4c42'; c.fillRect(x, 88, 78, 26); c.fillStyle = '#c08058'; c.fillRect(x, 88, 78, 5); c.fillStyle = '#5a3438'; c.fillRect(x + 20, 116, 78, 20); } }
    else {
      const band = new Path2D(); band.moveTo(-20, gy(-20) - 4); for (let x = -20; x <= W + 20; x += 10) band.lineTo(x, gy(x) - 5); for (let x = W + 20; x >= -20; x -= 10) band.lineTo(x, gy(x) + 15 + Math.sin((x + i * W) / 17) * 5 + Math.sin((x + i * W) / 7) * 2.4); c.fillStyle = p.grass[1]; c.fill(band);
      if (this.stage.id === 'medang') { // pasir besi: garis air, kerang, dan rumput pantai yang jarang
        c.lineCap = 'round'; for (let k = 0; k < 46; k++) { const x = range(r, -10, W), y = gy(x) + range(r, -3, 16), l = range(r, 14, 60); c.strokeStyle = pick(r, [p.grass[0], p.grass[2], p.grass[2], p.grass[3]]); c.globalAlpha = range(r, 0.35, 0.9); c.lineWidth = range(r, 1.2, 2.6); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + l / 2, y + range(r, -3, 3), x + l, gy(x + l) + y - gy(x)); c.stroke(); } c.globalAlpha = 1;
        for (let k = 0; k < 3; k++) { const x = range(r, 20, W - 20); for (let j = 0; j < 9; j++) leaf(c, x + range(r, -14, 14), gy(x) + 4, -Math.PI / 2 + range(r, -0.7, 0.7), range(r, 14, 34), pick(r, p.leafNear), 0.1); } for (let k = 0; k < 6; k++) { const x = range(r, 10, W - 10), y = gy(x) + range(r, 0, 9), s = range(r, 3, 6); c.fillStyle = pick(r, ['#fff3d8', '#f0c8b4', '#cfe0e4']); c.beginPath(); c.arc(x, y, s, Math.PI, 0); c.fill(); c.strokeStyle = 'rgba(40,36,52,.55)'; c.lineWidth = 1; for (const a of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * s, y - Math.cos(a) * s); c.stroke(); } }
        this.chunks.set(i, img); return img;
      }
      for (let k = 0; k < 420; k++) { const t = k / 420, x = range(r, -10, W + 10), y = gy(x) + 14 - (1 - t) * 10; leaf(c, x, y, -Math.PI / 2 + range(r, -0.55, 0.55), range(r, 9, 25), t < 0.3 ? p.grass[0] : r() < 0.2 ? p.grass[3] : r() < 0.55 ? p.grass[2] : p.grass[1], 0.14); }
      if (this.stage.id === 'merapi') { // rekahan di tanah: bara mengintip di bawah abu
        c.lineCap = c.lineJoin = 'round'; for (let k = 0; k < 4; k++) { const s = new Path2D(); let x = range(r, 24, W - 220), y = gy(x) + range(r, 24, 90); s.moveTo(x, y); for (let j = 0; j < 6; j++) { x += range(r, 12, 32); y += range(r, -15, 17); s.lineTo(x, y); } for (const [w, q] of [[13, 'rgba(255,80,40,.18)'], [5, '#c8401f'], [2, '#ffb45a']] as const) { c.lineWidth = w; c.strokeStyle = q; c.stroke(s); } } this.chunks.set(i, img); return img;
      }
      for (let k = 0; k < 9; k++) { const x = range(r, 0, W), y = gy(x) - 7; c.fillStyle = this.stage.id === 'jipang' ? '#c9a0ff' : this.stage.id === 'mentaok' ? '#a8f0e0' : pick(r, ['#fff6c0', '#ff9a7a', '#fff']); for (let a = 0; a < 5; a++) { c.beginPath(); c.arc(x + Math.cos(a / 5 * TAU) * 2.6, y + Math.sin(a / 5 * TAU) * 2.6, 2, 0, TAU); c.fill(); } }
    }
    this.chunks.set(i, img); return img;
  }

  platform(c: C2, w: number) {
    const id = this.stage.id, st = id === 'jipang' ? mat('#5a5288', '#221c42') : id === 'mentaok' ? mat('#4a7070', '#16302f') : id === 'gelanggang' ? mat('#b06a4a', '#4a2430') : id === 'majapahit' ? mat('#b86a4a', '#5c2c34') : id === 'singhasari' ? mat('#9a7248', '#4a2e20') : id === 'sriwijaya' ? mat('#8a6440', '#3e2a1c') : id === 'pasai' ? mat('#b98c5c', '#5c3f30') : id === 'mataram' ? mat('#8a8494', '#3c3648') : id === 'merapi' ? mat('#756d76', '#2d2833') : id === 'medang' ? mat('#7a8092', '#2f3346') : id === 'demak' ? mat('#9a6a42', '#48291c') : mat('#7d8a78', '#33403f'), h = w / 2;
    cel(c, new Path2D(`M${-h},0 L${h},0 L${h - 8},20 L${h - 26},24 L${h - 34},38 L${-h + 34},38 L${-h + 26},24 L${-h + 8},20Z`), st, 2.4, -3, -7);
    c.strokeStyle = st.shade; c.lineWidth = 2; for (let x = -h + 30; x < h - 10; x += 38) { c.beginPath(); c.moveTo(x, 3); c.lineTo(x - 3, 18); c.stroke(); }
    if (id !== 'gelanggang') { const p = this.p.grass; const r = rng(w); for (let i = 0; i < w / 5; i++) leaf(c, -h + r() * w, 3, -Math.PI / 2 + range(r, -0.7, 0.7), range(r, 6, 17), pick(r, p.slice(1)), 0.16); c.strokeStyle = p[1]; c.lineWidth = 2; for (let i = 0; i < 6; i++) { const x = -h + 14 + r() * (w - 28); c.beginPath(); c.moveTo(x, 20); c.quadraticCurveTo(x + 5, 40, x - 2, 44 + r() * 30); c.stroke(); } }
  }

  /** Prasasti bertulis; menyala sebelum dibaca. */
  stone(c: C2, t: number, read: boolean) {
    const m = mat('#8d938c', '#3d4448'); cel(c, new Path2D('M-46,8 L-50,-8 L50,-8 L46,8Z'), m, 2.4, -3, -4); cel(c, new Path2D('M-36,-6 C-42,-60 -40,-104 -26,-120 C-12,-134 14,-134 28,-120 C42,-104 42,-60 36,-6Z'), m, 2.6, -7, -4);
    // rumusan pembuka prasasti Jawa Kuno, "swasti sakawarsatita", dalam aksara Kawi
    c.fillStyle = read ? '#454d52' : '#ffc94e'; c.font = '15px "Noto Sans Kawi"'; c.textAlign = 'center'; if (!read) { c.shadowColor = '#ff9a20'; c.shadowBlur = 9 + Math.sin(t * 3) * 4; }
    KAWI.forEach((q, r) => c.fillText(q, 0, -96 + r * 21));
    c.shadowBlur = 0;
  }
}
