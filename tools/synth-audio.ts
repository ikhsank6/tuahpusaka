// Jalankan dengan node tools/synth-audio.ts [direktori keluaran]. Memerlukan ffmpeg.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { rng, TAU } from '../src/core/math.ts';

const dir = process.argv[2] || 'public/audio';
mkdirSync(dir, { recursive: true });
const rate = 44100, random = rng(617);
const samples = (seconds: number) => Math.round(rate * seconds);
const { sin, exp } = Math;

class Clip {
  data: Float32Array;
  constructor(seconds: number) { this.data = new Float32Array(samples(seconds)); }

  // Selubung pendek mencegah klik. Ekor not di akhir birama kembali ke awal loop.
  add(at: number, dur: number, volume: number, wave: (t: number, u: number) => number, attack = 0.002, decay = 4) {
    const start = samples(at), n = samples(dur);
    for (let i = 0; i < n; i++) {
      const t = i / rate, u = i / n;
      const amp = Math.min(1, t / attack, (1 - u) * 10) * exp(-decay * u);
      this.data[(start + i) % this.data.length] += wave(t, u) * volume * amp;
    }
  }

  tone(at: number, dur: number, hz: number, vol: number, end = hz, attack = 0.002, decay = 5) {
    this.add(at, dur, vol, (t, u) => sin(TAU * t * (hz + (end - hz) * u / 2)), attack, decay);
  }

  noise(at: number, dur: number, vol: number, low: number, high: number, attack = 0.002, decay = 4) {
    const a = 1 - exp(-TAU * high / rate), b = 1 - exp(-TAU * low / rate);
    let fast = 0, slow = 0;
    this.add(at, dur, vol, () => {
      const v = random() * 2 - 1;
      fast += a * (v - fast); slow += b * (fast - slow);
      return (fast - slow) / Math.sqrt(a);
    }, attack, decay);
  }

  drum(at: number, f: number, vol: number) {
    this.add(at, 0.45, vol, t => sin(TAU * f * (t + 0.018 * (1 - exp(-t * 100)))), 0.001, 7);
    this.tone(at, 0.2, f * 1.66, vol * 0.4, f * 1.5);
    this.noise(at, 0.07, vol * 0.48, 450, 5600);
  }

  bronze(at: number, dur: number, f: number, vol: number) {
    for (const [ratio, level] of [[1, 1], [1.006, 0.45], [2.08, 0.31], [2.77, 0.22], [4.13, 0.15], [5.42, 0.08]]) {
      this.tone(at, dur / Math.sqrt(ratio), f * ratio, level * vol);
    }
    this.noise(at, 0.04, vol * 0.26, 1100, 7300);
  }

  save(name: string, peak: number, loop = false) {
    const pcm = this.data;
    for (const [delay, gain] of [[0.047, 0.15], [0.083, 0.12], [0.139, 0.085]]) {
      const d = samples(delay);
      for (let i = d; i < pcm.length; i++) pcm[i] += pcm[i - d] * gain;
    }
    let max = 0;
    for (let i = 0; i < pcm.length; i++) {
      pcm[i] = Math.tanh(pcm[i]) * Math.min(1, i / 32, (pcm.length - i) / 240);
      max = Math.max(max, Math.abs(pcm[i]));
    }
    for (let i = 0; i < pcm.length; i++) pcm[i] *= peak / max;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', String(rate), '-ac', '1', '-i', '-',
      '-codec:a', 'libmp3lame', '-b:a', loop ? '96k' : '128k', join(dir, name + '.mp3')], { input: pcm });
  }
}

// Tarikan tenaga mendahului pelepasan, termasuk selama potret Gelap Ngampar.
for (const [id, f, duration] of [[1, 125, 0.31], [2, 210, 0.29], [3, 330, 0.3], [4, 90, 1.91]]) {
  const c = new Clip(duration + 0.19);
  c.noise(0, duration, 0.46, 400, 4700, duration * 0.86, 0.12);
  for (const ratio of [1, 1.5]) c.tone(0, duration, f * ratio, 0.26, 3 * f * ratio, duration * 0.78, 0.35);
  if (id === 4) {
    c.bronze(0, 1.9, 110, 0.55); c.drum(0.04, 64, 1);
    for (let i = 0; i < 25; i++) c.noise(1.12 + random() * 0.76, 0.045, 0.48, 1500, 8900);
  }
  c.save('tarik' + id, id === 4 ? 0.8 : 0.49);
}
const fire = new Clip(1.65);
fire.drum(0, 75, 0.92); fire.noise(0, 0.28, 0.68, 190, 4800);
fire.noise(0, 1.62, 1.15, 65, 510, 0.09, 2.6);
fire.noise(0.04, 1.38, 0.48, 510, 3900, 0.19, 2.7);
for (let i = 0; i < 80; i++) fire.noise(0.01 + random() * 1.36, 0.01 + random() * 0.05, random() * 0.35, 1200, 8800);
fire.save('geni', 0.94);

const palm = new Clip(0.92);
palm.drum(0, 89, 1.3); palm.drum(0.046, 51, 1.05);
palm.noise(0, 0.165, 1.1, 370, 8300); palm.noise(0.035, 0.73, 0.85, 60, 720);
palm.bronze(0.024, 0.81, 220, 0.34);
for (let i = 0; i < 5; i++) palm.noise(0.07 + i * 0.026, 0.041, 0.46, 2700, 8900);
palm.save('braja', 0.96);

const shield = new Clip(1.7);
shield.noise(0, 0.83, 0.42, 110, 2400, 0.1); shield.bronze(0, 1.6, 147, 0.58);
[440, 587, 880, 1175].forEach((f, i) => shield.bronze(i * 0.058, 1.34, f, 0.32 - i * 0.036));
shield.save('shield', 0.76);
const thunder = new Clip(1.41);
thunder.noise(0, 0.11, 0.95, 810, 9200); thunder.drum(0.018, 55, 1.3);
thunder.noise(0.012, 0.6, 0.82, 220, 2400); thunder.noise(0.03, 1.35, 1.05, 35, 235, 0.038);
for (const t of [0.032, 0.068, 0.092, 0.146, 0.23, 0.34]) thunder.noise(t, 0.11, 0.57, 150, 4800);
thunder.save('thunder', 0.8);

for (const [name, f, dur] of [
  ['slash1', 680, 0.34], ['slash2', 940, 0.27], ['heavy', 380, 0.52], ['thrust', 1320, 0.26],
  ['dash', 310, 0.25], ['dodge', 560, 0.62], ['crow', 970, 0.56],
] as const) {
  const c = new Clip(dur + 0.12);
  c.noise(0, dur, 0.82, f * 0.6, 4600, dur * 0.25);
  c.noise(0.02, dur, 0.74, 100, f, dur * 0.32);
  c.tone(0, dur, f, 0.23, f * 0.26, dur * 0.22);
  if (name === 'heavy') c.drum(0.068, 86, 0.79);
  if (name === 'slash1' || name === 'slash2' || name === 'thrust' || name === 'heavy') {
    // Desir utama disusul desing pendek bilah.
    c.tone(0.032, dur, f * 2.3, 0.16, f * 1.65, 0.029, 2.8);
    c.tone(0.055, dur, f * 3.86, 0.08, f * 3.62, 0.004, 4);
  }
  c.save(name, 0.72);
}
for (const [name, f] of [['hit1', 115], ['hit2', 163], ['hurt', 77], ['kill', 62], ['slam', 49], ['horse', 98], ['tap', 430]] as const) {
  const c = new Clip(name === 'horse' ? 0.92 : 0.54);
  c.drum(0, f, 1); c.noise(0, 0.18, 0.64, 350, 3200);
  if (name === 'horse') for (const t of [0.09, 0.31, 0.42]) c.drum(t, f * (0.8 + random() * 0.4), 0.9);
  if (name === 'slam' || name === 'kill') c.noise(0, 0.49, 1, 80, 720);
  c.save(name, name === 'tap' ? 0.38 : 0.82);
}
for (const [name, f, dur] of [['gong', 93, 2.8], ['block', 680, 0.72], ['curse', 114, 1.22], ['revive', 294, 2.1]] as const) {
  const c = new Clip(dur);
  c.bronze(0, dur, f, 0.8); c.bronze(0.014, dur * 0.7, f * (name === 'curse' ? 1.43 : 1.5), 0.42);
  if (name === 'block') c.noise(0, 0.16, 1.22, 1300, 9800);
  if (name === 'revive') [440, 587, 659, 880].forEach((n, i) => c.bronze(0.17 * i, 1.45, n, 0.51));
  if (name === 'curse') c.drum(0, 64, 1.25);
  c.save(name, 0.8);
}
const roar = new Clip(1.1);
roar.noise(0, 1, 0.84, 110, 970, 0.1);
roar.add(0, 1, 0.72, (t, u) => sin(TAU * t * (146 - 46 * u) + 2.5 * sin(190 * t)) * (0.6 + 0.4 * sin(103 * t)), 0.08, 2.6);
roar.save('maung', 0.8);

// Tiga aransemen motif lima nada. Satu putaran berisi delapan birama.
const notes = [146.83, 174.61, 196, 220, 261.63, 293.66, 349.23, 392, 440, 523.25];
const theme = [
  [3, -1, 5, 4, 3, -1, 2, -1], [1, 2, 3, -1, 0, -1, -1, 2],
  [3, -1, 5, 7, 6, -1, 5, 4], [3, -1, 2, -1, 1, 2, 0, -1],
  [5, -1, 6, 7, 8, -1, 7, -1], [6, 5, 4, -1, 3, -1, 2, 3],
  [4, -1, 3, 2, 3, 5, 4, 3], [2, 1, 2, -1, 0, -1, -1, -1],
];
for (const [name, bpm, intensity] of [['lirih', 80, 0], ['tarung', 120, 1], ['bos', 144, 2]] as const) {
  const beat = 60 / bpm, c = new Clip(32 * beat);
  theme.forEach((phrase, bar) => {
    const base = [0, 0, 1, 3, 0, 1, 4, 0][bar], at = bar * 4 * beat;
    c.bronze(at, beat * 4, notes[base] / 2, bar % 4 ? 0.36 : 0.66);
    for (const ratio of [1, 1.5, 2.006]) c.tone(at, 4.5 * beat, notes[base] * ratio, 0.105, notes[base] * ratio + 0.65, 0.4, 0.88);
    phrase.forEach((step, i) => {
      const t = at + i * beat / 2;
      if (step >= 0) c.bronze(t, 2.9 * beat, notes[step] * (intensity === 2 ? 1 : 2), i % 2 ? 0.19 : 0.32);
      if (!intensity) return;
      if (i === 0 || i === 5 || (i === 3 && bar % 2)) c.drum(t, 69, 0.83);
      if (i === 2 || i === 6 || (i === 7 && bar % 2)) c.drum(t, 172, 0.48);
      c.noise(t, 0.095, i % 2 ? 0.17 : 0.09, 4700, 9800);
      if (i % 2) c.bronze(t + beat / 4, beat * 1.25, notes[base + 3] * 2, 0.15);
      if (intensity === 2) {
        c.tone(t, beat * 0.48, notes[base] / 2, 0.41, notes[base] / 2, 0.02, 2);
        if (i % 2) c.drum(t + beat / 4, 123, 0.38);
      }
    });
  });
  c.save(name, intensity ? 0.53 : 0.41, true);
}

for (const name of ['hujan', 'hutan', 'malam']) {
  const c = new Clip(10);
  c.noise(0, 10, 0.47, 85, 550, 0.3, 0.1);
  if (name === 'hujan') {
    c.noise(0, 10, 0.52, 600, 5600, 0.14, 0.1);
    for (let i = 0; i < 760; i++) c.noise(random() * 10, 0.065, 0.6 * random(), 900, 7300);
  } else {
    for (let i = 0; i < 14; i++) {
      const t = random() * 10, f = 3050 + random() * 900;
      for (let j = 0; j < 4; j++) c.tone(t + j * 0.077, 0.05, f, 0.13, f * 1.03, 0.015, 1.5);
    }
    if (name === 'hutan') for (const t of [1.26, 4.39, 8.13]) {
      c.tone(t, 0.16, 1440, 0.37, 2420, 0.045, 1.2);
      c.tone(t + 0.17, 0.23, 2200, 0.35, 1670, 0.078, 1.2);
    }
  }
  c.save(name, 0.16, true);
}
// Pembuka 5,2 detik. Kendang menyambut masuknya logo, gong menutup frasa.
const intro = new Clip(5.2);
intro.bronze(0.015, 3.1, 73.42, 0.65);
intro.noise(0, 1.96, 0.19, 230, 3200, 1.45, 0.55);
for (const f of [146.83, 220, 294.6]) intro.tone(0, 5.18, f, 0.115, f + 0.52, 0.55, 0.9);
for (const [at, n] of [[0.05, 0], [0.41, 2], [0.65, 3], [0.99, 5], [1.41, 7], [1.58, 6],
  [1.75, 5], [2.04, 8], [2.73, 7], [2.88, 5], [3.15, 4], [3.49, 3], [3.84, 5]]) {
  intro.bronze(at, Math.min(1.8, 5.2 - at), notes[n] * 2, 0.39);
}
for (const t of [0.36, 0.54, 1.39, 1.72, 1.88, 2.04, 3.14, 3.44, 3.63, 3.84]) intro.drum(t, t === 2.04 || t === 3.84 ? 68 : 156, 0.48);
intro.bronze(2.04, 2.95, 110, 0.66); intro.bronze(3.84, 1.36, 73.42, 0.74);
intro.save('intro', 0.68);

const land = new Clip(0.36);
land.drum(0, 93, 0.48); land.noise(0.013, 0.28, 0.94, 170, 2300);
land.save('land', 0.56);
const jump = new Clip(0.32);
jump.noise(0, 0.3, 1, 98, 2200, 0.032); jump.tone(0, 0.23, 148, 0.26, 620, 0.03);
jump.save('jump', 0.53);
const roll = new Clip(0.46);
for (const t of [0, 0.09, 0.18]) roll.noise(t, 0.27, 0.85, 100, 1350, 0.042);
roll.drum(0.164, 96, 0.44); roll.save('guling', 0.58);
const ready = new Clip(0.39);
ready.tone(0, 0.24, 490, 0.37, 810); ready.bronze(0.072, 0.31, 880, 0.6);
ready.save('warn', 0.49);
const draw = new Clip(0.63);
draw.noise(0, 0.4, 0.76, 1600, 6900, 0.08); draw.bronze(0.12, 0.5, 1175, 0.46);
draw.save('swap', 0.67);
// Ajian kelima dan seterusnya, dan kombo penutup. Tetap paling akhir supaya deret acak bunyi di atasnya tidak bergeser.
for (const [id, f, duration] of [[5, 70, 0.55], [6, 250, 0.3], [7, 420, 0.29], [8, 105, 0.5], [9, 300, 0.3], [10, 140, 0.31], [11, 165, 1.45]]) {
  const c = new Clip(duration + 0.19), dalam = id === 5 || id === 8 || id === 10;
  c.noise(0, duration, 0.42, dalam ? 90 : 700, dalam ? 1500 : 6200, duration * 0.86, 0.12);
  for (const ratio of [1, 1.5, 2.01]) c.tone(0, duration, f * ratio, 0.22, (id === 9 ? 1.5 : 2.6) * f * ratio, duration * 0.78, 0.35);
  if (id === 5) for (let i = 0; i < 9; i++) c.drum(i * 0.058, 52 + i * 3, 0.24 + i * 0.05);
  if (id === 11) for (let i = 0; i < 10; i++) c.bronze(i * 0.125, 1.1, [220, 261.63, 293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 784][i], 0.4); // sepuluh indra, sepuluh nada
  c.save('tarik' + id, id === 11 ? 0.72 : 0.49);
}
// Rengkah Gunung: retakan panjang, lalu tonggak batu satu per satu.
const rengkah = new Clip(1.5);
rengkah.drum(0, 44, 1.4); rengkah.noise(0, 1.4, 1.2, 28, 240, 0.02, 2.4); rengkah.noise(0, 0.5, 0.7, 240, 2600);
for (let i = 0; i < 26; i++) rengkah.noise(random() * 0.85, 0.02 + random() * 0.05, random() * 0.7, 700, 5200);
rengkah.save('rengkah', 0.94);
const stone = new Clip(0.5);
stone.drum(0, 58, 1); stone.noise(0, 0.2, 0.95, 160, 3000); for (let i = 0; i < 7; i++) stone.noise(0.03 + i * 0.045, 0.05, 0.5, 500, 4200);
stone.save('batu', 0.8);
const mist = new Clip(1.5);
mist.noise(0, 1.45, 0.9, 260, 2300, 0.4, 1.4); mist.bronze(0.05, 1.3, 587, 0.16); mist.tone(0, 1.3, 392, 0.13, 294, 0.3, 1.6);
mist.save('halimun', 0.62);
// Belibis: kepak sayap beruntun dan siulan pendek.
const bird = new Clip(1.05);
for (let i = 0; i < 11; i++) bird.noise(i * 0.075, 0.07, 0.75 - i * 0.04, 260, 2100, 0.016);
for (const [t, f] of [[0.05, 1500], [0.23, 1720], [0.41, 1600], [0.62, 1880]]) { bird.tone(t, 0.1, f, 0.3, f * 1.24, 0.014, 1.4); bird.tone(t + 0.1, 0.08, f * 1.22, 0.22, f * 0.94, 0.01, 1.6); }
bird.save('mliwis', 0.66);
const burst = new Clip(1.7);
burst.drum(0, 46, 1.6); burst.drum(0.05, 78, 1); burst.noise(0, 0.14, 1.2, 600, 9400); burst.noise(0.02, 1.5, 1.2, 40, 420, 0.02, 2.6); burst.bronze(0.02, 1.5, 98, 0.7);
for (let i = 0; i < 30; i++) burst.noise(0.08 + random() * 0.8, 0.03, random() * 0.42, 1800, 9000);
burst.save('lebur', 0.96);
const soul = new Clip(1.5);
for (const [i, f] of [293.66, 440, 587.33, 880].entries()) soul.tone(i * 0.07, 1.25, f, 0.24, f * 1.035, 0.16, 1.7);
soul.noise(0, 1, 0.3, 900, 5200, 0.3, 1.5); soul.save('sukma', 0.62);
const beast = new Clip(1.3);
beast.add(0, 1.1, 0.62, (t, u) => sin(TAU * t * (96 - 22 * u) + 2.2 * sin(150 * t)) * (0.6 + 0.4 * sin(78 * t)), 0.1, 2.2);
beast.bronze(0.05, 1.1, 196, 0.42); for (const t of [0.1, 0.24, 0.42, 0.56]) beast.drum(t, 70, 0.6);
beast.save('gineng', 0.8);
const sense = new Clip(2.4);
sense.bronze(0, 2.3, 110, 0.7); [440, 523.25, 587.33, 698.46, 880].forEach((f, i) => sense.bronze(0.05 + i * 0.05, 1.9, f, 0.3)); sense.noise(0, 1.4, 0.3, 1400, 6000, 0.5, 1.2);
sense.save('dasa', 0.78);
const moon = new Clip(0.85);
moon.noise(0, 0.5, 0.9, 320, 5200, 0.06); moon.tone(0, 0.6, 820, 0.26, 330, 0.03); moon.bronze(0.03, 0.8, 784, 0.42);
moon.save('purnama', 0.76);
for (const [name, dur, turns] of [['puting', 0.72, 5], ['kitiran', 0.6, 7]] as const) {
  const c = new Clip(dur); for (let i = 0; i < turns; i++) { const t = i * (dur - 0.18) / turns; c.noise(t, 0.17, 0.95, 300, name === 'puting' ? 2600 : 4400, 0.06); c.tone(t, 0.15, name === 'puting' ? 240 : 420, 0.18, name === 'puting' ? 380 : 640, 0.05); }
  c.save(name, 0.68);
}
// Babak Merapi. Pecut: desing naik lalu letusan sangat pendek; ekornya kering supaya tetap tajam saat beruntun.
const whip = new Clip(0.42);
whip.noise(0, 0.06, 0.4, 700, 5200, 0.05, 0.4); whip.noise(0.052, 0.035, 2.6, 1500, 14000, 0.0006, 5); whip.tone(0.052, 0.03, 2600, 1.1, 500, 0.0006, 5); whip.noise(0.056, 0.3, 0.5, 300, 3600, 0.001, 9);
whip.save('cambuk', 0.92);
const laugh = new Clip(1.3); // hentakan udara di belakang tawa; suara orangnya direkam terpisah
laugh.drum(0, 52, 1.2); for (let i = 0; i < 6; i++) { laugh.noise(i * 0.085, 0.2, 0.9 - i * 0.12, 240, 2400, 0.012); laugh.tone(i * 0.085, 0.18, 196 - i * 9, 0.34, 150 - i * 9, 0.01, 3); } laugh.bronze(0.02, 1.2, 82.4, 0.6); laugh.bronze(0.03, 1.1, 116.5, 0.4);
laugh.save('tawa', 0.84);
const crater = new Clip(10);
crater.noise(0, 10, 0.9, 18, 130, 0.3, 0.1); crater.noise(0, 10, 0.2, 260, 1500, 0.3, 0.1); for (let i = 0; i < 90; i++) crater.noise(random() * 10, 0.012 + random() * 0.03, random() * 0.5, 1300, 7600); for (const t of [1.7, 4.9, 7.8]) crater.noise(t, 1.9, 0.7, 24, 170, 0.7, 1.6);
crater.save('kawah', 0.17, true);
// Babak Medang. Laut berdebur tiap beberapa detik; ekor debur terakhir menyambung ke awal putaran.
const splash = new Clip(1.5);
splash.drum(0, 62, 1); splash.noise(0, 0.3, 1.3, 120, 3800, 0.004); splash.noise(0.06, 1.3, 1, 500, 7600, 0.05, 3.4); for (let i = 0; i < 24; i++) { const t = 0.18 + random() * 0.95, f = 500 + random() * 1100; splash.tone(t, 0.05, f, 0.22, f * 1.7, 0.004, 3); }
splash.save('byur', 0.86);
const jaw = new Clip(0.4); // dua rahang mengatup: kayu tebal, lalu gigi
jaw.noise(0, 0.09, 0.6, 300, 2400, 0.05, 0.6); jaw.drum(0.085, 118, 1.3); jaw.noise(0.085, 0.05, 1.7, 900, 7800, 0.0006, 6); jaw.noise(0.1, 0.04, 0.9, 1800, 9800, 0.0006, 6); jaw.tone(0.085, 0.12, 300, 0.6, 130);
jaw.save('gigit', 0.88);
const growl = new Clip(1.2);
growl.add(0, 1.1, 0.8, (t, u) => (0.55 + 0.45 * sin(TAU * (24 + 7 * u) * t)) * (sin(TAU * t * (74 - 16 * u)) + 0.6 * sin(TAU * t * (149 - 30 * u) + 1.6 * sin(TAU * 31 * t))), 0.12, 1.6); growl.noise(0, 1, 0.5, 90, 720, 0.12, 1.8);
growl.save('geram', 0.8);
const pot = new Clip(1.1); // periuk tembaga: nadanya sengaja sumbang
for (const [ratio, level] of [[1, 1], [1.38, 0.6], [2.31, 0.5], [3.19, 0.3], [4.62, 0.18]]) pot.tone(0, 0.95 / Math.sqrt(ratio), 233 * ratio, level * 0.6); pot.noise(0, 0.06, 1, 600, 6400, 0.0006, 5); pot.drum(0, 96, 0.8);
pot.save('periuk', 0.82);
const swell = new Clip(1.5);
swell.noise(0, 1.45, 1.1, 60, 900, 0.5, 1.2); swell.noise(0.3, 1.1, 0.8, 700, 6200, 0.3, 2);
swell.save('ombak', 0.7);
const shore = new Clip(12);
shore.noise(0, 12, 0.34, 40, 420, 0.3, 0.1); for (const [t, v] of [[0.4, 1], [4.2, 0.8], [8.1, 0.94]]) { shore.noise(t, 3.6, 0.95 * v, 70, 1100, 1.5, 1.7); shore.noise(t + 1.2, 3.2, 0.5 * v, 1200, 7200, 0.7, 2.4); }
shore.save('laut', 0.2, true);
// Bayu Bajra: desir yang menanjak, lalu pusaran yang berputar menjauh dengan dentum petir di awalnya.
const gather = new Clip(0.5);
gather.noise(0, 0.31, 0.6, 900, 7000, 0.27, 0.12); for (const ratio of [1, 1.5, 2.01]) gather.tone(0, 0.31, 520 * ratio, 0.16, 1180 * ratio, 0.24, 0.35);
gather.save('tarik12', 0.49);
const gale = new Clip(1.45);
gale.drum(0, 60, 0.9); for (let i = 0; i < 8; i++) { gale.noise(i * 0.13, 0.3, 1.1 - i * 0.09, 260, 3400 - i * 180, 0.09, 1.6); gale.tone(i * 0.13, 0.22, 310 - i * 12, 0.16, 470 - i * 12, 0.08, 2); }
gale.save('bayu', 0.8);
// Babak Prambanan. Balasewu: genderang yang merapat, lalu tiga barisan berderap susul-menyusul.
const muster = new Clip(0.5);
muster.noise(0, 0.31, 0.5, 200, 2600, 0.27, 0.12); for (const ratio of [1, 1.5]) muster.tone(0, 0.31, 130 * ratio, 0.26, 300 * ratio, 0.24, 0.35); for (const t of [0, 0.11, 0.19, 0.25, 0.3]) muster.drum(t, 88, 0.5 + t);
muster.save('tarik13', 0.52);
const army = new Clip(1.5);
for (let r = 0; r < 3; r++) { const t = r * 0.3; army.drum(t, 62, 1.2 - r * 0.15); army.noise(t, 0.42, 0.8, 220, 2400, 0.06, 2); army.bronze(t + 0.02, 0.5, 392 + r * 49, 0.16); for (let i = 0; i < 9; i++) army.drum(t + 0.04 + i * 0.045 + random() * 0.02, 130 + random() * 60, 0.2); }
army.save('bala', 0.9);
const mortar = new Clip(0.45); // alu menghantam kayu berongga
mortar.drum(0, 164, 1.1); mortar.tone(0, 0.22, 418, 0.55, 386); mortar.tone(0, 0.16, 655, 0.28, 610); mortar.noise(0, 0.025, 0.9, 900, 6500, 0.0006, 5);
mortar.save('lesung', 0.86);
const rooster = new Clip(2.1); // ku-ku-ru-yuk, disusul satu ayam lagi dari kejauhan
for (const [mulai, keras] of [[0, 1], [0.78, 0.36]]) for (const [at, dur, a, b] of [[0, 0.11, 560, 700], [0.15, 0.11, 640, 760], [0.3, 0.17, 800, 930], [0.5, 0.72, 1040, 640]]) {
  rooster.add(mulai + at, dur, 0.34 * keras, (t, u) => { const q = TAU * t * (a + (b - a) * u / 2); return (sin(q) + 0.75 * sin(2 * q) + 0.55 * sin(3 * q) + 0.3 * sin(4 * q)) * (0.72 + 0.28 * sin(TAU * 52 * t)); }, 0.018, 1.4);
}
rooster.save('kokok', 0.66);
// Babak Demak. Tameng Waja: tempaan yang meninggi, lalu satu dentang landasan yang panjang.
const forge = new Clip(0.5);
forge.noise(0, 0.31, 0.4, 1800, 9000, 0.27, 0.12); for (const ratio of [1, 1.5]) forge.tone(0, 0.31, 660 * ratio, 0.18, 1320 * ratio, 0.24, 0.35); for (const t of [0.02, 0.13, 0.22]) forge.bronze(t, 0.18, 880 + t * 900, 0.2);
forge.save('tarik14', 0.49);
const anvil = new Clip(1.4);
anvil.drum(0, 92, 0.9); anvil.bronze(0, 1.3, 523, 0.7); anvil.bronze(0.004, 0.9, 1180, 0.36); anvil.noise(0, 0.05, 1.3, 2400, 11000, 0.0005, 6);
anvil.save('waja', 0.86);
const fuse = new Clip(0.65); // desis sumbu yang makin keras
fuse.noise(0, 0.62, 0.8, 2600, 9500, 0.4, 0.4); for (let i = 0; i < 40; i++) fuse.noise(random() * 0.58, 0.008 + random() * 0.012, 0.4 + random() * 0.8, 3000, 11000, 0.0004, 3);
fuse.save('sumbu', 0.55);
const cannon = new Clip(1.7);
cannon.drum(0, 46, 1.7); cannon.drum(0.015, 71, 1); cannon.noise(0, 0.12, 1.8, 90, 4200, 0.0005, 3); cannon.noise(0.04, 1.6, 1, 30, 520, 0.01, 3.2);
cannon.save('dentum', 0.95);
const musket = new Clip(0.6);
musket.noise(0, 0.05, 2, 700, 10000, 0.0004, 4); musket.drum(0, 132, 0.9); musket.noise(0.03, 0.5, 0.5, 120, 1800, 0.008, 4);
musket.save('letus', 0.82);
const serpent = new Clip(1.1); // raung naga: geraman yang naik lalu menjauh
serpent.add(0, 1, 0.7, (t, u) => (0.6 + 0.4 * sin(TAU * 31 * t)) * (sin(TAU * t * (110 + 90 * u)) + 0.5 * sin(TAU * t * (223 + 170 * u) + 1.4 * sin(TAU * 43 * t))), 0.08, 2); serpent.noise(0, 1, 0.8, 600, 5200, 0.28, 2.2); serpent.bronze(0.02, 0.8, 294, 0.24);
serpent.save('naga', 0.74);
const vow = new Clip(0.5); // rapalan sumpah: air yang mulai bergolak
vow.noise(0, 0.46, 0.7, 200, 2400, 0.3, 0.3); for (const t of [0.03, 0.16, 0.28]) vow.bronze(t, 0.3, 392 * (1 + t), 0.3); vow.tone(0, 0.46, 90, 0.4, 260, 0.34, 0.3);
vow.save('tarik15', 0.56);
const spring = new Clip(1.3); // tujuh naga menyembur: dentum, lalu curahan air
spring.drum(0, 58, 1.2); spring.noise(0, 0.32, 1.3, 300, 6000, 0.012, 3); spring.noise(0.12, 1.1, 0.8, 500, 3600, 0.08, 2.6); spring.bronze(0.02, 1.2, 196, 0.45); for (let i = 0; i < 18; i++) spring.tone(0.1 + random() * 0.8, 0.05, 420 + random() * 900, 0.22, 900 + random() * 900, 0.004, 3);
spring.save('sumpah', 0.82);
const disc = new Clip(0.55); // cakra lepas: desing berputar dan dering logam
disc.add(0, 0.52, 0.55, (t) => (0.55 + 0.45 * sin(TAU * 26 * t)) * sin(TAU * t * (880 - 380 * t)), 0.02, 3); disc.noise(0, 0.5, 0.45, 2200, 8000, 0.03, 3); disc.bronze(0, 0.5, 1318, 0.35);
disc.save('cakra', 0.6);
// Babak Samudra Pasai. Genta Donya: getar logam yang mengumpul, jatuhnya, lalu dentang rendah yang panjang.
const hum = new Clip(0.5);
hum.add(0, 0.46, 0.6, (t, u) => (0.7 + 0.3 * sin(TAU * (6 + 16 * u) * t)) * (sin(TAU * 131 * t) + 0.5 * sin(TAU * 263 * t) + 0.3 * sin(TAU * 361 * t)), 0.34, 0.3); hum.noise(0, 0.46, 0.3, 1600, 7200, 0.36, 0.3); for (const t of [0.04, 0.17, 0.29]) hum.bronze(t, 0.3, 523 * (1 + t), 0.2);
hum.save('tarik16', 0.54);
const fall = new Clip(1.1);
fall.noise(0, 0.25, 1, 500, 5200, 0.2, 0.2); fall.tone(0, 0.24, 720, 0.3, 190, 0.04, 0.4); fall.drum(0.235, 44, 1.7); fall.drum(0.245, 73, 1); fall.noise(0.235, 0.7, 1, 60, 1400, 0.004, 3);
fall.save('genta', 0.84);
const toll = new Clip(2.4);
toll.bronze(0, 2.3, 98, 0.9); toll.bronze(0.003, 1.9, 147.4, 0.42); toll.bronze(0.006, 1.2, 311, 0.3); toll.drum(0, 58, 0.8); toll.noise(0, 0.06, 0.9, 1400, 8200, 0.0008, 5);
toll.save('dentang', 0.86);
const charge = new Clip(0.62); // Bledek Sewu: derak listrik yang makin rapat dan naik
charge.noise(0, 0.56, 0.42, 900, 7600, 0.46, 0.2); charge.tone(0, 0.55, 140, 0.3, 520, 0.42, 0.3); charge.tone(0, 0.55, 211, 0.18, 780, 0.44, 0.3);
for (let i = 0; i < 34; i++) charge.noise(0.56 * Math.sqrt(random()), 0.006 + random() * 0.014, 0.5 + random() * 0.8, 2800, 11000, 0.0004, 3);
charge.save('tarik17', 0.56);
// Petir Siliwangi: derak kilat yang menyatu dengan geraman maung.
const tiger = new Clip(0.62);
tiger.tone(0, 0.5, 70, 0.55, 150, 0.2, 0.3); tiger.tone(0.02, 0.46, 141, 0.28, 290, 0.2, 0.4); tiger.noise(0, 0.5, 0.5, 300, 3200, 0.3, 0.3); for (let i = 0; i < 22; i++) tiger.noise(0.5 * Math.sqrt(random()), 0.005 + random() * 0.012, 0.5 + random() * 0.7, 3200, 11000, 0.0004, 3);
tiger.save('tarik18', 0.56);
// Sabda Aksara: bisikan yang berputar, dipertegas tiga genta kecil yang makin tinggi.
const script = new Clip(0.56);
script.add(0, 0.44, 0.4, (t, u) => (0.6 + 0.4 * sin(TAU * (5 + 14 * u) * t)) * (sin(TAU * 196 * t) + 0.5 * sin(TAU * 294 * t)), 0.26, 0.3); script.noise(0, 0.44, 0.5, 900, 5200, 0.3, 0.3); for (const [t, f] of [[0.03, 587], [0.15, 698], [0.27, 880]]) script.bronze(t!, 0.26, f!, 0.24);
script.save('tarik19', 0.52);
const files = readdirSync(dir).filter(f => f.endsWith('.mp3')).map(f => f.slice(0, -4));
writeFileSync(join(dir, 'manifest.json'), JSON.stringify({ files: files.sort() }, null, 2) + '\n');
