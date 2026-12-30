// Rekam suara tokoh lewat ElevenLabs. Jalankan: npm run suara
// Rekam baris tertentu saja: npm run suara -- cengkarMid-0 pendirian-2. Tanpa nama, baris di `BISU` dilewati.
// Kunci API dibaca dari .env.local dan hanya dipakai di sini; gim memutar berkas jadinya saja.
// Berkas yang sudah ada dilewati. Untuk merekam ulang satu baris, hapus berkasnya dulu.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { HEROES } from '../src/game/data.ts';
import { BISU, DIALOG, KITAB, SHOUT, SORAK, type Line } from '../src/game/lore.ts';

const KUNCI = process.env.ELEVENLABS_API_KEY; if (!KUNCI) throw new Error('ELEVENLABS_API_KEY belum ada di .env.local');
const API = 'https://api.elevenlabs.io/v1', DIR = join(import.meta.dirname, '../public/audio/suara'), PERIKSA = !process.argv.includes('--tanpa-periksa');
const SUARA = { jayabaya: 'pqHfZKP75CvOlQylNhV4', kertajaya: 'N2lVS1w4EtoT3dr4eOWO', brahmana: 'onwK4e9ZLuTAKqWW03F9', narator: 'JBFqnCBsd6RMkjVDRZzb', jonggrang: 'XrExE9yKIg1WjnnlVkGX', bandung: 'bIHbv24MWmeRgasZH58o', panji: 'SOYHLrjzK2X1ezoPC6cr', anjani: 'EXAVITQu4vr4xnSDxMaL', jaka: 'IKne3meq5aSn9XLyUdCD', arok: 'pNInz6obpgDQGcFmaJgB', ikemese: 'CwhRBWXzGAHq8TQ4Fs17', wijaya: 'iP95p4xoKVk53GoZ742B', kertanagara: 'pqHfZKP75CvOlQylNhV4', gajahmada: 'nPczCjzI2devNBz1zQrb', hayamwuruk: 'cjVigY5qzO86Huf0OWal', siliwangi: 'pqHfZKP75CvOlQylNhV4', kiansantang: 'TX3LPaxmHKxFdv7VOQHJ', arga: 'pqHfZKP75CvOlQylNhV4', sela: 'iP95p4xoKVk53GoZ742B', ajar: 'pqHfZKP75CvOlQylNhV4', bledheg: 'N2lVS1w4EtoT3dr4eOWO', penangsang: 'N2lVS1w4EtoT3dr4eOWO', sutawijaya: 'TX3LPaxmHKxFdv7VOQHJ', lampir: 'pFZP5JQG7iQjIQuC4Bku', datuk: 'onwK4e9ZLuTAKqWW03F9', siti: 'cgSgspJ2msm6clMCkdW9', cengkar: 'nPczCjzI2devNBz1zQrb', ajisaka: 'cjVigY5qzO86Huf0OWal', fatahillah: 'onwK4e9ZLuTAKqWW03F9', kapitan: 'N2lVS1w4EtoT3dr4eOWO', nakhoda: 'pqHfZKP75CvOlQylNhV4', chola: 'nPczCjzI2devNBz1zQrb', nahrasiyah: 'XrExE9yKIg1WjnnlVkGX', beraim: 'TX3LPaxmHKxFdv7VOQHJ' };
/** Warna suara yang menetap pada seorang tokoh, mendahului arahan tiap baris. */
const WARNA: Partial<Record<Tokoh, string>> = { lampir: 'raspy old crone, ', cengkar: 'deep growling giant, ', kapitan: 'gruff foreign sea captain, ', chola: 'proud foreign admiral, ', nakhoda: 'weathered old sailor, ', nahrasiyah: 'dignified gentle queen, ', beraim: 'bitter young prince, ' };
type Tokoh = keyof typeof SUARA;
const NADA: Record<string, string> = { calm: 'calm, resolute', angry: 'angry', shout: 'shouting', hurt: 'weak' };

interface Baris { nama: string; siapa: Tokoh; teks: string; arah: string }
const naskah: Baris[] = [];
for (const [id, isi] of Object.entries(DIALOG)) isi.forEach((l: Line, i) => {
  const arah = l.dir ?? (l.who === 'narator' ? 'hushed storyteller' : NADA[l.mood ?? 'calm']!);
  if (l.who === 'hero') for (const h of HEROES) naskah.push({ nama: `${h}-${id}-${i}`, siapa: h, teks: l.text, arah }); else naskah.push({ nama: `${id}-${i}`, siapa: l.who as Tokoh, teks: l.text, arah: (WARNA[l.who as Tokoh] ?? '') + arah });
});
for (const [nama, l] of Object.entries(SORAK)) naskah.push({ nama, siapa: l.who as Tokoh, teks: l.text, arah: (WARNA[l.who as Tokoh] ?? '') + l.dir });
for (const k of KITAB) naskah.push({ nama: `kitab-${k.id}`, siapa: 'narator', teks: k.singkat ?? k.play, arah: 'hushed storyteller' });
for (const h of HEROES) for (const [n, teks] of Object.entries(SHOUT)) naskah.push({ nama: `${h}-${n}`, siapa: h, teks, arah: 'battle cry, shouting' });

const rata = (s: string) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean);
/** Bagian kata naskah yang terdengar di transkrip; ejaan nama boleh meleset satu dua huruf. */
function cocok(naskah: string, dengar: string) {
  const a = rata(naskah), b = rata(dengar), jarak = (x: string, y: string) => { let d = [...Array(y.length + 1).keys()]; for (let i = 1; i <= x.length; i++) { const e = [i]; for (let j = 1; j <= y.length; j++) e[j] = Math.min(e[j - 1]! + 1, d[j]! + 1, d[j - 1]! + (x[i - 1] === y[j - 1] ? 0 : 1)); d = e; } return d[y.length]!; };
  return { kata: a.filter((x) => b.some((y) => jarak(x, y) <= Math.max(1, x.length * 0.34))).length / a.length, lebih: b.length - a.length };
}
async function bicara(b: Baris, seed: number): Promise<Buffer> {
  const r = await fetch(`${API}/text-to-speech/${SUARA[b.siapa]}?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': KUNCI!, 'Content-Type': 'application/json' }, body: JSON.stringify({ text: `[${b.arah}] ${b.teks}`, model_id: 'eleven_v4', language_code: 'id', seed, voice_settings: { stability: 0.4 } }) });
  if (!r.ok) throw new Error(`${b.nama}: ${r.status} ${(await r.text()).slice(0, 300)}`); return Buffer.from(await r.arrayBuffer());
}
async function dengar(mp3: Buffer): Promise<string> {
  const f = new FormData(); f.set('model_id', 'scribe_v2'); f.set('language_code', 'id'); f.set('file', new Blob([new Uint8Array(mp3)], { type: 'audio/mpeg' }), 'a.mp3');
  const r = await fetch(`${API}/speech-to-text`, { method: 'POST', headers: { 'xi-api-key': KUNCI! }, body: f }); if (!r.ok) throw new Error(`transkrip: ${r.status} ${(await r.text()).slice(0, 200)}`); return ((await r.json()) as { text: string }).text;
}
/** Buang sunyi di awal dan akhir, samakan kerasnya, simpan mono 64 kbps. */
function rapikan(mp3: Buffer, tujuan: string, potong = '') {
  const t = join(tmpdir(), `tuah-${process.pid}-${basename(tujuan)}`); writeFileSync(t, mp3);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', t, '-af', 'silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5:LRA=9' + potong, '-ar', '44100', '-ac', '1', '-b:a', '64k', tujuan]); rmSync(t);
}
const lama = (f: string) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString());

mkdirSync(DIR, { recursive: true }); const daftar = join(DIR, 'daftar.json'), ragu: string[] = []; let huruf = 0;
async function rekam(b: Baris) {
  const tujuan = join(DIR, `${b.nama}.mp3`); if (existsSync(tujuan)) return;
  let terbaik: { mp3: Buffer; nilai: number; teks: string } | null = null;
  for (let coba = 0; coba < (PERIKSA ? 3 : 1); coba++) {
    const mp3 = await bicara(b, 1222 + coba * 77); huruf += b.teks.length + b.arah.length + 3; if (!PERIKSA) { terbaik = { mp3, nilai: 1, teks: '' }; break; }
    const teks = await dengar(mp3), c = cocok(b.teks, teks), nilai = c.kata - Math.max(0, c.lebih - 1) * 0.1; if (!terbaik || nilai > terbaik.nilai) terbaik = { mp3, nilai, teks }; if (nilai >= 0.85) break;
  }
  rapikan(terbaik!.mp3, tujuan, b.nama in SORAK ? ',atrim=0:2.6,afade=t=out:st=2:d=0.6' : ''); if (terbaik!.nilai < 0.85) ragu.push(`${b.nama} ${terbaik!.nilai.toFixed(2)}\n   naskah : ${b.teks}\n   dengar : ${terbaik!.teks}`); console.log(`${b.nama} ${lama(tujuan).toFixed(1)} dtk, cocok ${terbaik!.nilai.toFixed(2)}`);
}
// Dua baris sekaligus: lebih cepat, dan masih di bawah batas permintaan serentak akun gratis.
const pilih = process.argv.slice(2).filter((a) => !a.startsWith('--')), antre = naskah.filter((b) => (pilih.length ? pilih.includes(b.nama) : !BISU.has(b.nama))); await Promise.all([1, 2].map(async () => { for (let b = antre.shift(); b; b = antre.shift()) await rekam(b); }));
const isi = Object.fromEntries(naskah.filter((b) => existsSync(join(DIR, `${b.nama}.mp3`))).map((b) => [b.nama, Number(lama(join(DIR, `${b.nama}.mp3`)).toFixed(2))])), teks = JSON.stringify(isi) + '\n';
if (!existsSync(daftar) || readFileSync(daftar, 'utf8') !== teks) writeFileSync(daftar, teks);
console.log(`${Object.keys(isi).length} dari ${naskah.length} baris siap, ${huruf} huruf dipakai.${ragu.length ? `\nPerlu didengar ulang:\n${ragu.join('\n')}` : ''}`);
