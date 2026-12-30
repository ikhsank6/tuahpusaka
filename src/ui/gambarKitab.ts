import { TAU } from '../core/math.ts';
import type { Entry } from '../game/lore.ts';
import { Actor } from '../gfx/characters.ts';
import { buaya } from '../gfx/buaya.ts';
import { HANACARAKA } from '../gfx/laut.ts';
import { INK, cel, mat } from '../gfx/ink.ts';
import { bertangkai, drawTombak } from '../gfx/keris.ts';
import { lukisan } from '../gfx/pelaminan.ts';
import { maung } from '../gfx/satwa.ts';
import { masjid, nisan, panjiPasai } from '../gfx/pasai.ts';
import { semut } from '../gfx/semut.ts';
import { ajianIcon, pusakaIcon } from './icons.ts';
import { batuTulis } from '../gfx/aksara.ts';
import { jung } from '../gfx/armada.ts';
import { candiRatna, lesung } from '../gfx/candi.ts';
import { FAJAR, tumpang, paduraksa } from '../gfx/bangunan.ts';
import { kapalNau, panjiDemak } from '../gfx/pelabuhan.ts';
import { kapalChola, panjiSriwijaya, stupa } from '../gfx/musi.ts';

const TAMPANG = { keris: 'lurus', mood: 'angry', power: 0, seam: 0 } as const;

/** Gambar pembuka tiap halaman Kitab Pusaka. Semuanya dilukis dari bentuk yang sama dengan yang ada di dalam babak. */
export function gambarKitab(cv: HTMLCanvasElement, e: Entry) {
  cv.width = bertangkai(e.pusaka) ? 900 : e.pusaka ? 640 : e.id === 'maung' || e.id === 'chola' || e.id === 'sriwijaya' ? 560 : e.id === 'pasai' ? 640 : e.id === 'beraim' ? 460 : e.id === 'tartar' ? 520 : e.id === 'kertanagara' ? 300 : e.id === 'bubat' ? 480 : e.id === 'mentaok' ? 520 : e.id === 'lampir' ? 480 : e.id === 'cengkar' ? 640 : e.id === 'aksara' || e.id === 'lontar' || e.id === 'bharatayuddha' ? 560 : e.id === 'parangwesi' ? 480 : e.id === 'siwagrha' ? 480 : e.id === 'jonggrang' ? 460 : e.id === 'demak' || e.id === 'sundakelapa' ? 520 : 360; cv.height = 256;
  if (e.pusaka) { pusakaIcon(cv, e.pusaka); return; }
  if (e.ajian) { cv.width = 256; ajianIcon(cv, e.ajian, INK); return; }
  const c = cv.getContext('2d')!; c.lineJoin = c.lineCap = 'round';
  if (e.id === 'maung') { c.translate(300, 236); c.scale(1.9, 1.9); maung(c, 0.4, 'wind', 0); }
  else if (e.id === 'kiansantang') { const a = new Actor('kiansantang'); for (let i = 0; i < 40; i++) a.update('idle', 0.4, 0, 0, 1, 1 / 40, 0); c.translate(150, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, 1, { ...TAMPANG, keris: 'kaboa', mood: 'calm' }); }
  else if (e.id === 'sela') { const a = new Actor('sela'); for (let i = 0; i < 40; i++) a.update('idle', 0.4, 0, 0, 1, 1 / 40, 0); c.translate(150, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, 1, { ...TAMPANG, mood: 'calm' }); }
  else if (e.id === 'lawangbledheg') pintuBledheg(c);
  else if (e.id === 'jayabaya') { const a = new Actor('jayabaya'); for (let i = 0; i < 40; i++) a.update('berdiri', 0.4, 0, 0, 1, 1 / 40, 0); c.translate(150, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, 1, { ...TAMPANG, keris: 'teken', mood: 'calm' }); }
  else if (e.id === 'jangka') paduraksa(c, 180, 248, 300, FAJAR, -1, '#fff1c0');
  else if (e.id === 'kediri') paduraksa(c, 240, 248, 330, FAJAR, -1, '#ffdf9a');
  else if (e.id === 'dandanggendis') { // duduk di ujung tombaknya, bertangan empat
    const a = new Actor('kertajaya'); for (let i = 0; i < 40; i++) a.update('sila', 0.4, 0, 0, 1, 1 / 40, 0); c.translate(180, 252); c.scale(0.73, 0.73);
    const y = -102; c.save(); c.translate(0, -64); c.rotate(-Math.PI / 2); drawTombak(c, a.tinggiPinggul - y - 156); c.restore(); a.draw(c, 0, y, 1, { ...TAMPANG, catur: true, mood: 'shout' }); }
  else if (e.id === 'rawarontek') { const a = new Actor('rontek'); for (let i = 0; i < 40; i++) a.update('idle', 0.4, 0, 0, 1, 1 / 40, 0); c.translate(150, 250); c.scale(0.98, 0.98); a.draw(c, 0, 0, 1, TAMPANG); }
  else if (e.id === 'mentaok') hutan(c);
  else if (e.id === 'siwagrha') { for (const [x, h, jadi] of [[104, 190, 1], [376, 190, 1], [240, 240, 1]] as const) candiRatna(c, x, 248, h, '#5a5468', '#8d869c', jadi); }
  else if (e.id === 'jonggrang') { c.save(); c.translate(130, 236); c.scale(1.4, 1.4); lesung(c, 0, 0, 3, true, 0, false); c.restore(); const a = new Actor('jonggrang'); for (let i = 0; i < 40; i++) a.update('berdiri', 0.4, 0, 0, -1, 1 / 40, 0); c.translate(340, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, -1, { ...TAMPANG, mood: 'calm' }); }
  else if (e.id === 'kertanagara') { const a = new Actor('kertanagara'); for (let i = 0; i < 40; i++) a.update('berdiri', 0.4, 0, 0, 1, 1 / 40, 0); c.translate(150, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, 1, TAMPANG); }
  else if (e.id === 'tartar') { for (const [x, y, k, d, j] of [[120, 196, 0.5, 1, 0.4], [424, 188, 0.44, -1, 0.5], [268, 232, 0.86, 1, 0]] as const) jung(c, x, y, k, d, '#dcb978', j); c.strokeStyle = 'rgba(28,18,40,.55)'; c.lineWidth = 4; for (const [y, x0, x1] of [[238, 20, 180], [248, 250, 500], [214, 380, 480]] as const) { c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y - 7, x1, y); c.stroke(); } }
  else if (e.id === 'sriwijaya') { for (const [x, h] of [[270, 210], [176, 118], [364, 128]] as const) stupa(c, x, 250, h, '#8a5c34', '#b98450', '#a8691f'); for (const x of [70, 472]) { c.save(); c.translate(x - 20, 250); c.scale(0.68, 0.68); panjiSriwijaya(c, 0.6); c.restore(); } }
  else if (e.id === 'pasai') { // masjid bandar, dan semut sebesar kucing yang memberi nama negerinya
    masjid(c, 222, 250, 200, '#c9a878', '#efd9ac', '#7a3428', '#a8543a', '#8e2a22', '#a8691f'); c.save(); c.translate(24, 252); c.scale(0.66, 0.66); panjiPasai(c, 0.6); c.restore(); c.save(); c.translate(488, 250); c.scale(1.04, 1.04); semut(c, 0.4, 'move', 0); c.restore(); }
  else if (e.id === 'beraim') { c.save(); c.translate(360, 250); nisan(c, 150); c.restore(); const a = new Actor('beraim'); for (let i = 0; i < 40; i++) a.update('idle', 1.2, 0, 0, 1, 1 / 40, 0); c.translate(150, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, 1, { ...TAMPANG, keris: 'rencong' }); }
  else if (e.id === 'chola') { for (const [x, y, k, d, j] of [[108, 196, 0.34, 1, 0.45], [440, 190, 0.3, -1, 0.55], [276, 232, 0.72, -1, 0]] as const) kapalChola(c, x, y, k, d, '#dcb978', j); c.strokeStyle = 'rgba(28,18,40,.55)'; c.lineWidth = 4; for (const [y, x0, x1] of [[240, 24, 200], [250, 300, 520]] as const) { c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y - 7, x1, y); c.stroke(); } }
  else if (e.id === 'demak') { tumpang(c, 270, 248, 250, 3, FAJAR, -1); for (const x of [70, 470]) { c.save(); c.translate(x - 20, 250); c.scale(0.68, 0.68); panjiDemak(c, 0.6); c.restore(); } }
  else if (e.id === 'sundakelapa') { for (const [x, y, k, d, j] of [[120, 214, 0.42, 1, 0.45], [410, 206, 0.36, -1, 0.55], [262, 232, 0.66, -1, 0]] as const) kapalNau(c, x, y, k, d, '#dcb978', j); c.strokeStyle = 'rgba(28,18,40,.55)'; c.lineWidth = 4; for (const [y, x0, x1] of [[240, 24, 170], [250, 190, 440], [228, 400, 500]] as const) { c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y - 7, x1, y); c.stroke(); } }
  else if (e.id === 'sumpah') { const a = new Actor('gajahmada'); for (let i = 0; i < 40; i++) a.update('tegak', 0.4, 0, 0, 1, 1 / 40, 0); c.translate(150, 250); c.scale(0.74, 0.74); a.draw(c, 0, 0, 1, { ...TAMPANG, keris: 'palapa' }); }
  else if (e.id === 'bubat') { c.save(); c.translate(150, 250); c.scale(1.24, 1.24); lukisan(c); c.restore(); const a = new Actor('hayamwuruk'); for (let i = 0; i < 40; i++) a.update('berdiri', 0.4, 0, 0, -1, 1 / 40, 0); c.translate(330, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, -1, { ...TAMPANG, mood: 'calm' }); }
  else if (e.id === 'lampir') for (const [id, x, dir] of [['siti', 356, -1], ['lampir', 150, 1]] as const) { // satu orang, sebelum dan sesudah
    const a = new Actor(id); for (let i = 0; i < 40; i++) a.update(id === 'siti' ? 'berdiri' : 'idle', 0.4, 0, 0, dir, 1 / 40, 0); c.save(); c.translate(x, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, dir, { ...TAMPANG, mood: 'calm' }); c.restore();
  }
  else if (e.id === 'cengkar') { // satu orang, dua wujud
    c.save(); c.translate(430, 226); c.scale(0.92, 0.92); buaya(c, { anim: 'idle', a: 0, t: 0.6, laju: 0, raja: true, samar: 0 }); c.restore();
    const a = new Actor('cengkar'); for (let i = 0; i < 40; i++) a.update('idle', 0.4, 0, 0, 1, 1 / 40, 0); c.translate(136, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, 1, TAMPANG);
  }
  else if (e.id === 'aksara') { // lima aksara tiap baris, seperti urutan dongengnya
    c.fillStyle = '#6b201b'; c.font = '46px "Noto Sans Javanese"'; c.textAlign = 'center'; HANACARAKA.forEach((h, i) => c.fillText(h, 62 + (i % 5) * 109, 58 + Math.floor(i / 5) * 60)); c.strokeStyle = '#b9914f'; c.lineWidth = 3; for (const y of [6, 250]) { c.beginPath(); c.moveTo(10, y); c.lineTo(550, y); c.stroke(); }
  }
  else if (e.id === 'parangwesi') { c.save(); c.translate(180, 246); c.scale(0.56, 0.56); batuTulis(c); c.restore(); const a = new Actor('arga'); for (let i = 0; i < 40; i++) a.update('idle', 0.4, 0, 0, -1, 1 / 40, 0); c.translate(366, 250); c.scale(0.8, 0.8); a.draw(c, 0, 0, -1, { keris: 'lurus', mood: 'calm', power: 0.4, seam: 0 }); }
  else if (e.id === 'lontar' || e.id === 'bharatayuddha') { // tiga bilah lontar diikat tali, aksaranya dihitamkan
    c.font = '24px "Noto Sans Javanese"'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    for (const [i, y] of [70, 130, 190].entries()) { c.fillStyle = i % 2 ? '#d9b877' : '#e8cc8c'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(40, y - 22, 480, 44, 8); c.fill(); c.stroke(); c.fillStyle = '#3a1c14'; for (let k = 0; k < 14; k++) if (k !== 3 && k !== 10) c.fillText('ꦲꦤꦕꦫꦏꦢꦠꦱꦮꦭ'[(k + i * 3) % 10]!, 66 + k * 33, y); }
    c.strokeStyle = '#8e2a22'; c.lineWidth = 4; for (const x of [165, 396]) { c.beginPath(); c.moveTo(x, 36); c.quadraticCurveTo(x + 10, 130, x, 226); c.stroke(); c.fillStyle = INK; for (const y of [70, 130, 190]) { c.beginPath(); c.arc(x + 1, y, 6, 0, 7); c.fill(); } }
  }
  else if (e.id === 'saipi') angin(c);
  else kawung(c);
}
/** Alas Mentaok: beringin rapat dengan satu celah tempat hutan mulai dibuka. */
function hutan(c: CanvasRenderingContext2D) {
  const batang = mat('#8a5c34', '#4a2a1c'), daun = [mat('#3f7a4c', '#1f4a38'), mat('#5c9a4e', '#2c5f3c')];
  for (const [x, s, m] of [[166, 0.86, 0], [366, 0.92, 0], [88, 1.12, 1], [440, 1.18, 1]] as const) {
    c.save(); c.translate(x, 250); c.scale(s, s); cel(c, new Path2D('M-15 0C-10 -40 -12 -70 -7 -112H9C12 -70 10 -40 18 0 8 -8 4 -8 0 0-4 -8 -8 -8 -15 0Z'), batang, 3, -4, 0);
    cel(c, new Path2D('M-62 -104C-84 -122 -70 -152 -48 -150 -46 -184 -12 -196 4 -180 24 -202 58 -184 52 -156 78 -152 82 -118 58 -106 40 -92 22 -104 8 -96 -14 -86 -30 -104 -42 -96 -50 -94 -58 -98 -62 -104Z'), daun[m]!, 3, -7, -8); c.restore();
  }
  cel(c, new Path2D('M236 250C238 238 236 230 232 222H300C296 230 294 238 298 250Z'), batang, 3, -4, 0); c.fillStyle = '#e8c98a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(266, 220, 34, 9, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1.8; for (const r of [0.62, 0.3]) { c.beginPath(); c.ellipse(266, 220, 34 * r, 9 * r, 0, 0, TAU); c.stroke(); }
}
/** Lawang Bledheg: dua daun pintu jati, dua kepala naga berhadapan, dan sulur di sekelilingnya. */
function pintuBledheg(c: CanvasRenderingContext2D) {
  const jati = mat('#8a4a30', '#451e18'), daun = mat('#a85c38', '#5a2a1c'), emas = mat('#ffd873', '#a86a1f'), merah = mat('#a8342f', '#4f1220');
  cel(c, new Path2D('M82,250 L82,34 Q180,-6 278,34 L278,250Z'), jati, 3, -6, -4);
  for (const x of [94, 183]) { cel(c, new Path2D(`M${x},244 L${x},46 L${x + 83},46 L${x + 83},244Z`), daun, 2.2, -4, -3); c.strokeStyle = '#ffd873'; c.lineWidth = 2; c.strokeRect(x + 7, 53, 69, 184); }
  c.save(); c.translate(180, 0);
  for (const s of [-1, 1]) {
    c.save(); c.scale(s, 1); c.lineCap = 'round';
    for (const [lebar, warna] of [[13, INK], [8, '#ffd873']] as const) { c.strokeStyle = warna; c.lineWidth = lebar; c.stroke(new Path2D('M34,106 C70,110 74,150 46,158 C22,164 24,190 52,192 C74,194 74,216 56,218')); }
    cel(c, new Path2D('M8,92 C14,70 34,62 50,68 L68,58 L62,76 L76,78 L60,88 C62,100 56,110 44,114 L22,112 L34,104 L10,102 L24,96Z'), merah, 2.4, -3, -3);
    cel(c, new Path2D('M28,68 C30,54 40,46 52,44 C46,52 46,60 50,68Z'), emas, 2, -2, -2);
    c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(38, 80, 5.4, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(36, 80, 2.4, 0, TAU); c.fill();
    c.strokeStyle = '#ffd873'; c.lineWidth = 2.6; c.stroke(new Path2D('M20,150 C8,134 30,126 30,140 M18,218 C2,200 30,188 30,206'));
    c.restore();
  }
  cel(c, new Path2D('M-20,242 L-12,226 C-26,212 -18,194 0,194 C18,194 26,212 12,226 L20,242Z'), emas, 2.4, -4, -4);
  cel(c, new Path2D('M0,30 L14,58 L0,74 L-14,58Z'), emas, 2.2, -3, -3);
  c.restore();
}
/** Saipi Angin: satu lesatan, tiga jejak badan yang makin pudar. */
function angin(c: CanvasRenderingContext2D) {
  const a = new Actor('panji'); for (let i = 0; i < 24; i++) a.update('dash', 0.09, 0, 0, 1, 1 / 60, 0);
  c.strokeStyle = 'rgba(28,18,40,.5)'; for (const [y, x0, x1] of [[92, 10, 150], [136, 2, 128], [186, 18, 170]] as const) { c.lineWidth = 5; c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y - 10, x1, y); c.stroke(); }
  for (const [x, k] of [[112, 0.2], [172, 0.45], [238, 1]] as const) { c.save(); c.globalAlpha = k; c.translate(x, 246); c.scale(1.02, 1.02); a.draw(c, 0, 0, 1, { ...TAMPANG, mood: 'calm' }); c.restore(); }
}
/** Pancasona: titik hijau di pusat kelopak kawung, persis seperti di layar pertarungan. */
function kawung(c: CanvasRenderingContext2D) {
  c.translate(180, 128); c.lineWidth = 5; c.strokeStyle = INK; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * TAU / 4); c.fillStyle = '#8e2a22'; c.beginPath(); c.ellipse(70, 0, 48, 34, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(42, 0); c.lineTo(98, 0); c.stroke(); c.lineWidth = 5; c.restore(); }
  c.rotate(TAU / 8); c.fillStyle = '#9be86a'; c.fillRect(-17, -17, 34, 34); c.strokeRect(-17, -17, 34, 34);
}
