# Tuah: Pusaka Nusantara

[Mainkan di GitHub Pages](https://ikhsank6.github.io/tuahpusaka/)

Gim aksi 2D bergaya anime yang berjalan di peramban. Panji, Ratri, atau Jaka mendatangi bayangan Ken Arok, Prabu Siliwangi, Arya Penangsang, dan Sutawijaya, lalu memulangkan pusaka mereka satu per satu.

Seluruh gambar dilukis lewat kode (Canvas 2D dan WebGL), tanpa berkas gambar.

## Menjalankan

```bash
npm install
npm run dev      # buka alamat yang muncul
npm test         # simulasi pertarungan, dan tiap babak ditamatkan oleh bot
npm run build    # hasilnya di dist/
```

Babak terbuka berurutan. Tambahkan `?buka` di alamat untuk membuka semuanya saat mencoba-coba.

## GitHub Pages

Setiap push ke `main` menjalankan [workflow deploy](https://github.com/ikhsank6/tuahpusaka/actions/workflows/pages.yml). Setelah tes dan build berhasil, GitHub Pages menerbitkan isi `dist/`. Untuk menerbitkan ulang, pilih **Run workflow** di halaman tersebut.

## Kendali

| Gerak | Papan ketik | Gamepad |
|---|---|---|
| Berjalan | A D atau panah | Tuas kiri |
| Tebasan, empat beruntun | J atau Z | X |
| Lompat, bisa dua kali | K, X, atau spasi | A |
| Menunduk | S atau panah bawah | Bawah |
| Berguling, di udara melesat | L, C, atau Shift | B |
| Sapuan kaki | S + J | Bawah + X |
| Angkat musuh | H, atau W + J | Atas + X |
| Hunjam dari udara | S + J | Bawah + X |
| Ganti pusaka | Q | Y |
| Pacu Kuda, tekan lagi untuk turun | 5 | RT |
| Ajian | 1 2 3 4 atau U I O P | Tahan LB, lalu X A B Y |
| Jeda, bisukan, layar penuh | Esc, M, F | Start |

Di ponsel, tombolnya muncul di layar dan permainan selalu lanskap. Sentuhan pertama meminta layar penuh. Safari di iPhone tidak menyediakannya; pasang gim ini lewat Bagikan, lalu Tambah ke Layar Utama.

## Pusaka dan babak

| Babak | Tokoh | Pusaka yang direbut |
|---|---|---|
| Bara Lulumbang | Ken Arok | Keris Mpu Gandring |
| Maung Sancang | Prabu Siliwangi | Kujang Kembar Siliwangi |
| Sungai Merah Jipang | Arya Penangsang | Keris Setan Kober |
| Alas Mentaok | Sutawijaya | Tombak Kiai Plered |
| Gelanggang Tanpa Akhir | Semuanya, bergiliran | |

Permainan dimulai dengan keris biasa. Ajiannya meliputi Segara Geni, Brajamusti, Lembu Sekilan, Gelap Ngampar, dan Pancasona.

Pendekar Pamor di Tumapel menyusul tusukan tinggi dengan tebasan. Di Jipang, perhatikan panah di tanah saat Wira Turangga bersiap menerjang. Bergulinglah melewatinya. Di Mentaok keduanya datang bersama.

Kalahkan Sutawijaya untuk membuka **Pacu Kuda** bersama Tombak Kiai Plered. Semua pendekar bisa memakainya dengan pusaka apa pun. Saat berpijak, tekan **5** atau **RT**, atau sentuh ikon kuda di samping tombol jeda. Kuda menerjang selama 4 detik dengan biaya 40 tenaga. Arahkan ke kiri atau kanan dan tekan serang untuk menebas. Tekan lagi tombol kuda untuk turun lebih awal.

Tiap tokoh yang baru dikalahkan menaikkan kesaktian satu tingkat: nyawa penuh bertambah 10, serangan 6% lebih tajam, tenaga terisi 15% lebih cepat, dan ajian pelindung bertahan 12% lebih lama. Tandanya praba, helai cahaya di punggung penjaga dan di samping nama pusakanya.

Pancasona membangkitkan penjaga sekali dalam satu percobaan. Kendi ramuan jarang: hanya satu, menunggu di jalan menuju tokoh, dan memulihkan 50 nyawa. Di Gelanggang Tanpa Akhir kendinya turun bersama tokoh, tiap lima gelombang.

## Sejarah, tutur, dan rekaan

Tiap halaman Kitab Pusaka di dalam gim menyebut dasar ceritanya: naskah, babad, lakon wayang, atau tradisi lisan.

- Kisah Mpu Gandring hanya ada di Pararaton, yang ditulis jauh sesudah zamannya.
- Kisah Siliwangi, maung, dan Sancang adalah tutur, dan versinya lebih dari satu.
- Belum ditemukan sumber tertulis untuk Segara Geni, Gelap Ngampar, dan pasangan kujang hitam putih.
- Panji, Ratri, Jaka, dan pertemuan mereka dengan para tokoh adalah rekaan.

## Suara

Musik, suasana, dan efek dibuat dengan `tools/synth-audio.ts`. Suara tokoh direkam lewat ElevenLabs:

```bash
cp .env.example .env.local   # isi ELEVENLABS_API_KEY
npm run suara                # hanya merekam baris yang berkasnya belum ada
```

Kunci API hanya dipakai skrip itu dan tidak ikut ke dalam gim. Hapus satu berkas di `public/audio/suara/` untuk merekam ulang barisnya. Periksa ketentuan paket ElevenLabs sebelum memakai rekamannya secara komersial.

## Susunan kode

- `src/game`: aturan pertarungan, babak, cerita. Tidak menyentuh layar, jadi bisa diuji di Node.
- `src/gfx`: tokoh, latar, efek, dan pengolah gambar akhir.
- `src/ui`: menu, HUD, percakapan. Arah rancangannya di [DESIGN.md](DESIGN.md).
- `src/core`: masukan, suara, ukuran layar.
- `tools`: pembuat suara dan alat uji tampilan.
