# Tuah: Pusaka Nusantara

[Mainkan di GitHub Pages](https://ikhsank6.github.io/tuahpusaka/)

Gim aksi 2D bergaya anime yang berjalan di peramban. Panji, Anjani, atau Jaka mendatangi enam belas bayangan masa lalu, dari Bandung Bondowoso di Prambanan, laksamana armada Chola di Sriwijaya, Prabu Jayabaya di Pamenang, Ken Arok, Dandang Gendis di Daha, Tun Beraim Bapa di Samudra Pasai, Gajah Mada, Prabu Siliwangi, Raden Kian Santang, seorang raja karangan di Parangwesi, dan petir tangkapan Ki Ageng Sela sampai Sutawijaya, memulangkan pusaka mereka satu per satu, dengan Mak Lampir di Merapi sebagai yang keenam belas. Lawan terakhir menunggu di pesisir Medang Kamulan: Prabu Dewata Cengkar, raja pemakan manusia dari dongeng Aji Saka. Yang mengalahkannya bergelar Sakti Mandraguna dan mendirikan kerajaannya sendiri.

Seluruh gambar dilukis lewat kode (Canvas 2D dan WebGL), tanpa berkas gambar.

## Menjalankan

```bash
npm install
npm run dev      # buka alamat yang muncul
npm test         # simulasi pertarungan, dan tiap babak ditamatkan oleh bot
npm run build    # hasilnya di dist/
```

Nomor versi di layar judul diambil dari `version` di `package.json`. Naikkan dengan `npm version <nomor> --no-git-tag-version`.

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

## Pusaka, ajian, dan babak

Permainan dimulai dengan keris biasa dan satu ajian, Segara Geni. Sisanya direbut dari lawan. Tiap babak punya seorang tokoh di ujungnya, dan sebagian besar punya *punggawa* di tengah jalan. Hampir semuanya menjaga satu ajian. Tokoh memakai ajian itu untuk melawanmu dulu, lalu ajiannya berpindah tangan bersama pusakanya.

| Babak | Punggawa dan ajiannya | Tokoh | Pusaka dan ajiannya | Yang khas |
|---|---|---|---|---|
| I. Prambanan | | Bandung Bondowoso, sesudah bertemu Rara Jonggrang | Gada Prabu Baka, Balasewu | Batu candi jatuh di jalan. Pukul lesung tiga kali supaya jin mengira fajar tiba |
| II. Tepi Musi | | Laksamana Chola, sesudah bertemu nakhoda Sriwijaya | Cakra Ratna, Telaga Batu | Ombak didayung dari tepi gelanggang, panah jatuh dari kapal |
| III. Pamenang | Senapati Janggala, tanpa ajian | Prabu Jayabaya | Teken Jayabaya, tanpa ajian | Panah dan tombak jatuh di jalan. Sang prabu membaca arah gerakmu: kilatnya jatuh di tempat yang sedang kautuju |
| IV. Bara Lulumbang | Penunggu Lulumbang: Brajamusti | Ken Arok | Keris Mpu Gandring, Rengkah Gunung | Keris kutukan jatuh di jalan |
| V. Daha, Kediri | Gubar Baleman dan Mahisa Walungan, tanpa ajian | Dandang Gendis, sesudah bertemu seorang brahmana | Candrasa Panjalu, tanpa ajian | Tombak jatuh di jalan. Saat sang raja duduk di ujung tombaknya, lompat lalu tebas, atau pakai ajian |
| VI. Singhasari | | Panglima Ike Mese, sesudah bertemu Raden Wijaya | Trisula Sang Prabu, Bayu Bajra | Hujan panah dari armada Yuan |
| VII. Samudra Pasai | | Tun Beraim Bapa, sesudah bertemu Sultanah Nahrasiyah | Rencong Pasai, Genta Donya | Semut raksasa menggigit berkelompok. Ilmu kebal sang pangeran hanya ditembus rencong |
| VIII. Lapangan Bubat | Bekel Bhayangkara: Lembu Sekilan | Gajah Mada, sesudah bertemu Hayam Wuruk | Tombak Emas Gajah Mada, Gelap Ngampar | Perisai surya menahan tebasan, petir menyambar di jalan |
| IX. Maung Sancang | Maung Tua Sancang: Aji Gineng | Prabu Siliwangi | Kujang Kembar Siliwangi, Ajian Halimun | Cakar gaib menyambar di jalan |
| X. Kian Santang | Jawara Godog, tanpa ajian | Raden Kian Santang | Tongkat Kaboa, Petir Siliwangi | Petir menyambar di jalan. Saat tongkatnya tertancap, lompati guncangannya |
| XI. Parangwesi | Penjaga Gerbang Aksara, tanpa ajian | Prabu Arga Wisesa | Pedang Sabdawesi, Sabda Aksara | Tombak dan petir di jalan. Saat aksara berpusar di tempatmu, lari keluar atau hindari sebelum meledak |
| XII. Sunda Kelapa | | Kapitan Portugis, sesudah bertemu Fatahillah | Keris Nagasasra, Tameng Waja | Tebas meriam dua kali untuk menembakkannya |
| XIII. Lawang Bledheg | Jawara Sawah, tanpa ajian | Sang Bledheg, sesudah bertemu Ki Ageng Sela | Bende Kiai Becak, Bledek Sewu | Petir menyambar di sawah. Saat petirnya berbaris, berdirilah di celahnya |
| XIV. Sungai Merah Jipang | Senapati Bengawan: Mliwis Putih | Arya Penangsang | Keris Setan Kober, Ngrogoh Sukma | Kuda menerjang di antara pertarungan |
| XV. Alas Mentaok | Bertahan sampai fajar | Sutawijaya | Tombak Kiai Plered, Ajian Dasendria | Tombak jatuh di jalan, lalu kepungan 42 detik |
| XVI. Kerajaan Merapi | Sura Lodra, sesudah bertemu Ki Ajar Wilis: Lebur Saketi. Tiga punggawa lama yang dibangkitkan lagi | Mak Lampir, sesudah bertemu Datuk Panglima Kumbang | Pecut Amarasuli, tanpa ajian | Punggawa dan Mak Lampir bangkit sekali, bara jatuh di jalan |
| XVII. Medang Kamulan | Jagal Medang, tanpa ajian | Prabu Dewata Cengkar, sesudah bertemu Aji Saka | Mahkota Medang | Ombak menerjang di jalan, buaya muncul dari tanah basah |
| Gelanggang Tanpa Akhir | Semua punggawa, bergiliran tiap lima gelombang | | | Gelombang tidak berhenti |

Kelopak ajian hanya empat. Pilih isinya lewat tombol **Ajian**, dari layar jeda, pilih babak, atau layar kemenangan. Pancasona tidak memakan kelopak: ia membangkitkan penjaga sekali dalam satu percobaan.

| Ajian | Gunanya |
|---|---|
| Segara Geni | Api menjalar di tanah lalu tinggal membakar |
| Brajamusti | Hantaman telapak, meremukkan tangkisan |
| Lembu Sekilan | Serangan berhenti sejengkal dari badan |
| Gelap Ngampar | Petir menyambar seluruh gelanggang |
| Rengkah Gunung | Tanah merekah beruntun ke depan. Rapalannya lama dan buyar bila kau kena pukul |
| Ajian Halimun | Lenyap dari mata musuh, serangan berikutnya lebih dalam |
| Mliwis Putih | Enam belibis putih mengejar musuh sendiri |
| Lebur Saketi | Ledakan ke segala arah, serangan yang sedang terbang ikut lenyap |
| Ngrogoh Sukma | Sukma keluar dari raga dan mengulang tiap tebasan dengan separuh tenaga |
| Aji Gineng | Tiga maung menerjang, binatang milik musuh menjadi tenang |
| Ajian Dasendria | Sepuluh indra menyatu: dunia melambat, penjaganya tidak |
| Bayu Bajra | Pusaran angin mengangkat musuh dan membalikkan panah |
| Balasewu | Seribu bala bayangan menerjang dalam tiga barisan |
| Tameng Waja | Badan sekeras baja: tak goyah, peluru mental, pemukulnya terluka |
| Telaga Batu | Tujuh naga air menyembur; yang basah tidak sanggup menyerang beberapa saat |
| Genta Donya | Lonceng raksasa jatuh di depan lalu berdentang tiga kali; semua yang mendengarnya goyah |
| Bledek Sewu | Petir berbaris menjalar ke kanan dan kiri, dua gelombang |
| Petir Siliwangi | Maung bodas membawa petir meloncat dari satu lawan ke lawan berikutnya, sampai lima sambaran |
| Sabda Aksara | Pusaran huruf di depanmu menyedot lawan, lalu meledak. Tokoh tidak tergeser, tetapi tetap kena |

### Kombo

| Kombo | Cara |
|---|---|
| Puting Beliung | Tebas, tebas, lalu bawah + tebas |
| Sundul Langit | Tebas, tebas, tebas, lalu atas + tebas |
| Tebas Purnama | Tahan tebasan, lepas saat bulannya penuh |
| Kitiran | Di udara: atas + tebas, sekali tiap lompatan |

### Supaya tidak cukup asal tebas

- Tokoh yang menerima tebasan beruntun dari depan akan menangkis setelah gerakannya selesai. Tokoh di babak akhir lebih cepat membaca tekananmu. Tahan tebasan, serang dari belakang, atau remukkan tangkisannya dengan Brajamusti.
- Perisai surya Bhayangkara menahan tebasan ringan dari depan. Lewati dari belakang, angkat, atau pakai ajian. Tombak Emas Gajah Mada memberimu perisai yang sama: menahan satu pukulan, lalu pulih sendiri.
- Tun Beraim Bapa menyalakan ilmu kebal selama 8 detik. Tikam dengan Rencong Pasai untuk mengikisnya, atau pecahkan dengan Brajamusti. Ajian lain tetap melukai.
- Hanya musuh sakti yang bisa bangkit, dan masing-masing cukup sekali, sama seperti Pancasona milikmu: Buto Rontek, punggawa yang dibangkitkan di Merapi, dan Mak Lampir. Angkat ke udara (H) selagi ia tergeletak, atau habisi dengan Pecut Amarasuli supaya tidak sempat bangkit.
- Prabu Dewata Cengkar menggelindingkan periuk dapurnya: pukul balik supaya ia yang kena. Kalau ia merentangkan tangan, menjauhlah, karena sergapannya memulihkan nyawanya. Di tengah laga kain Aji Saka menyeretnya ke laut, dan ia naik lagi sebagai buaya putih yang menyelam. Ikuti riak airnya.
- Pecut Amarasuli paling panjang jangkauannya. Tebasan ringannya menarik musuh mendekat, tebasan beratnya menyambarkan kilat ke sekitar sasaran.
- Tiap babak disetel mengikuti kesaktian yang biasanya diraih sepanjang cerita. Musuh makin tangguh dan jeda serangannya makin pendek. Saat mengulang babak, pusaka yang sudah direbut tetap memberi keuntungan.
- Tebasan berat Pedang Sabdawesi menorehkan aksara di tubuh lawan, yang meledak sesaat kemudian.
- Pendekar Pamor menyusul tusukan tinggi dengan tebasan. Wira Turangga menerjang mengikuti panah di tanah: bergulinglah melewatinya.
- Kendi ramuan jarang: hanya satu, menunggu di jalan menuju tokoh, sekali pakai, dan memulihkan 50 nyawa. Di Gelanggang Tanpa Akhir kendinya turun bersama punggawa, tiap lima gelombang.

Tiap tokoh yang baru dikalahkan menaikkan kesaktian satu tingkat. Nyawa penuh bertambah 10, serangan 6% lebih tajam, tenaga terisi 15% lebih cepat, dan durasi ajian pelindung bertambah 8% dari durasi dasar. Kenaikannya terlihat saat Penjaga membuka peti pusaka di akhir babak. Tandanya praba, helai cahaya di punggung Penjaga dan di belakang wajahnya di layar pertarungan.

Lembu Sekilan, Dasendria, dan Tameng Waja berbagi jeda tiga detik setelah efek aktif habis. Hitung mundur di kelopak menunjukkan kapan ajian itu siap dirapal lagi.

Mahkota Medang tidak digenggam, melainkan dikenakan. Sesudah tamat, penjaga memakai busana raja di halaman judul dan di Gelanggang Tanpa Akhir.

Kalahkan Sutawijaya untuk membuka **Pacu Kuda** bersama Tombak Kiai Plered. Semua pendekar bisa memakainya dengan pusaka apa pun. Saat berpijak, tekan **5** atau **RT**, atau sentuh ikon kuda di samping tombol jeda. Kuda menerjang selama 4 detik dengan biaya 40 tenaga. Arahkan ke kiri atau kanan dan tekan serang untuk menebas. Tekan lagi tombol kuda untuk turun lebih awal.

Kesulitannya diukur dengan bot: `node tools/ukur.ts` menamatkan tiap babak berkali-kali dengan tiga tingkat kegesitan, lalu mencetak jumlah gugur dan lama melawan tokoh.

## Sejarah, tutur, dan rekaan

Tiap halaman Kitab Pusaka di dalam gim menyebut dasar ceritanya: naskah, babad, lakon wayang, atau tradisi lisan.

- Legenda Rara Jonggrang dan seribu candi tidak ada di Prasasti Siwagrha (856), yang umumnya dihubungkan dengan peresmian Prambanan. Gada Prabu Baka rekaan kami.
- Sri Jayabhaya memerintah Panjalu sekitar 1135 sampai 1159. Prasasti Hantang (1135) memuat seruan Panjalu Jayati sesudah perang melawan Janggala, dan Kakawin Bharatayuddha digubah Mpu Sedah dan Mpu Panuluh pada masanya (1157). Ramalan Jangka Jayabaya berasal dari naskah yang ditulis berabad-abad kemudian. Teken Jayabaya, pertemuannya dengan penjaga, dan ucapannya di gim ini rekaan kami.
- Kediri runtuh pada 1222. Menurut Pararaton, Dandang Gendis menyuruh para brahmana menyembahnya, duduk di ujung tombak, dan tampak bertangan empat serta bermata tiga; ia umum disamakan dengan Kertajaya. Gubar Baleman dan Mahisa Walungan gugur di Ganter. Candrasa Panjalu dan penyerahannya oleh brahmana karangan kami.
- Armada Yuan tiba pada 1293, sesudah Kertanagara gugur dan Singhasari jatuh ke tangan Jayakatwang. Trisula Sang Prabu rekaan kami.
- Sunda Kelapa direbut pada 1527. Siapa sebenarnya Fatahillah masih diperdebatkan. Hubungan Keris Nagasasra dengan Demak berasal dari tradisi dan cerita silat; bagian ketika Fatahillah meminjamkannya rekaan kami.
- Ki Ageng Sela menangkap petir adalah tutur Jawa; wujud petirnya disebut naga atau orang tua. Ukiran naga Lawang Bledheg di Masjid Agung Demak dikaitkan dengan kisah itu, tetapi sengkalan pintunya biasa dibaca 1466, lebih tua daripada masa Sultan Trenggana. Bende Kiai Becak dikenal sebagai pusaka Ki Ageng Sela; penyerahannya kepada penjaga rekaan kami.
- Armada Rajendra Chola I menyerbu Sriwijaya sekitar 1025, dan Prasasti Tanjore menyebut rajanya ditawan. Prasasti Telaga Batu berisi sumpah setia dengan tujuh kepala ular di atasnya. Laksamana dan nakhoda di gim ini rekaan, begitu pula Cakra Ratna dan kesaktian ajian Telaga Batu.
- Tun Beraim Bapa dan semut sebesar kucing ada di Hikayat Raja-raja Pasai. Dalam hikayat itu ia diracun atas perintah ayahnya, Sultan Ahmad. Sultanah Nahrasiyah memerintah 1406 sampai 1428, jadi pertemuannya dengan penjaga di abad ke-14 rekaan kami. Lonceng Cakra Donya, hadiah dari Tiongkok yang tersimpan di Banda Aceh, menjadi dasar bentuk Genta Donya; kesaktiannya rekaan. Asal-usul rencong tidak diketahui pasti, dan ilmu kebal sang pangeran di gim ini rekaan.
- Kisah Mpu Gandring hanya ada di Pararaton, yang ditulis jauh sesudah zamannya.
- Peristiwa Bubat (1357) diceritakan Pararaton dan kidung-kidung Sunda yang ditulis kemudian. Nagarakretagama, yang ditulis delapan tahun sesudahnya, tidak menyebutnya, dan sebagian sejarawan meragukannya.
- Sumpah Palapa hanya ada di Pararaton. Penyesalan Gajah Mada dan permintaan Hayam Wuruk di gim ini rekaan kami, begitu pula nama tombaknya.
- Kisah Siliwangi, maung, dan Sancang adalah tutur, dan versinya lebih dari satu.
- Kian Santang sebagai putra Siliwangi, perjalanannya ke Mekah, tongkat yang tidak bisa ia cabut, dan makamnya di Godog adalah tutur, dengan beberapa versi. Sebagian versi menyebut pemilik tongkat itu Sayyidina Ali, yang hidup berabad-abad sebelum Pajajaran; gim ini tidak menggambarkannya. Tongkat Kaboa dalam tutur adalah milik Siliwangi, dan pewarisannya kepada Kian Santang rekaan kami.
- Petir Siliwangi, negeri Parangwesi, Prabu Arga Wisesa, Pedang Sabdawesi, dan Sabda Aksara karangan kami. Tidak satu pun berasal dari sejarah, tutur, atau cerita yang sudah ada.
- Mak Lampir berasal dari cerita rakyat Minangkabau tentang Siti Lampir Maimunah dan Datuk Panglima Kumbang, lalu makin dikenal lewat sandiwara radio dan sinetron. Versinya lebih dari satu. Kami tidak menemukan sumber tertulis untuk Pecut Amarasuli; bagian ketika Datuk meminjamkannya, dan akhir ceritanya, rekaan kami.
- Prabu Dewata Cengkar, kain Aji Saka yang terus melebar, dan buaya putih berasal dari dongeng Aji Saka, yang belum ditemukan dalam naskah Jawa Kuno. Dalam dongengnya Aji Saka sendiri yang naik takhta. Mahkota Medang, periuk raksasa, dan kerajaan yang didirikan penjaga rekaan kami.
- Belum ditemukan sumber tertulis untuk Segara Geni, Gelap Ngampar, Balasewu, Bayu Bajra, Bledek Sewu, dan pasangan kujang hitam putih. Bledek Sewu karangan kami. Begitu pula kisah Ki Ajar Wilis dan Sura Lodra tentang Lebur Saketi.
- Dasendria menyatukan lima indra pengenal (buddhindriya) dan lima indra pelaku (karmendriya) dari ajaran Hindu. Aji Gineng dan Mliwis Putih diambil dari kisah Angling Dharma. Selebihnya adalah nama ajian dalam tutur dan cerita silat, dan bentuk jurusnya di gim ini rekaan kami.
- Nama para punggawa adalah rekaan.
- Panji, Anjani, Jaka, dan pertemuan mereka dengan para tokoh adalah rekaan.

## Suara

Musik, suasana, dan efek dibuat dengan `tools/synth-audio.ts`. Suara tokoh direkam lewat ElevenLabs:

```bash
cp .env.example .env.local   # isi ELEVENLABS_API_KEY
npm run suara                # hanya merekam baris yang berkasnya belum ada
npm run suara -- sakaTemu-0  # merekam baris tertentu saja
```

Delapan baris babak Pamenang belum direkam. Bila menambah baris baru yang belum direkam, catat namanya di `BISU` dalam `src/game/lore.ts`; ia tampil sebagai teks sampai rekamannya ada.

Kunci API hanya dipakai skrip itu dan tidak ikut ke dalam gim. Hapus satu berkas di `public/audio/suara/` untuk merekam ulang barisnya. Periksa ketentuan paket ElevenLabs sebelum memakai rekamannya secara komersial.

## Susunan kode

- `src/game`: aturan pertarungan, babak, cerita. Tidak menyentuh layar, jadi bisa diuji di Node.
- `src/gfx`: tokoh, latar, efek, dan pengolah gambar akhir.
- `src/ui`: menu, HUD, percakapan. Arah rancangannya di [DESIGN.md](DESIGN.md).
- `src/core`: masukan, suara, ukuran layar.
- `tools`: pembuat suara dan alat uji tampilan.
