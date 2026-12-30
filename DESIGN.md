# Arah rancangan: Tuah

Dibaca sebagai: antarmuka gim aksi 2D untuk pemain umum, dalam bahasa rupa pertunjukan dan naskah Nusantara bergaris anime.
Dial: ENERGY 3 / RHYTHM 2 / MOTION 2.

## Gagasan

Benda Nusantara dipakai sebagai struktur, bukan hiasan. Tiap benda mengerjakan tugas yang mirip dengan tugas aslinya.

| Benda | Tugas aslinya | Tugas di gim |
|---|---|---|
| Lontar: lembar berlubang, tali, papan penjepit, uang kepeng | Menyimpan cerita yang dibaca lembar demi lembar | Daftar pilihan di semua menu. Lembar terpilih ditarik keluar dari ikatan |
| Lontar gulung: bilah dijahit bersambung, dililit pada dua poros kayu (mengikuti lontar gulung Bugis) | Naskah dan surat yang dibuka saat dibaca | Percakapan, catatan di tengah permainan, halaman Kitab Pusaka, pusaka hadiah, pengaturan. Terbuka dari tengah, tertutup lagi saat selesai |
| Gerbang kerajaan (paduraksa, candi bentar) | Batas yang dilewati sebelum masuk keraton | Layar pembuka: pintunya tertutup selama gim dimuat, dan terbuka saat gim siap dimainkan |
| Kipas dengan kayon di tengahnya | Kayon menandai pergantian adegan. Kipas dibuka dan dilipat dengan satu gerakan tangan | Layar loading gelap memenuhi tampilan saat berpindah adegan. Menu menerima input lagi sesudah kipas melipat |
| Lontar dibuka seperti kipas pada satu poros | Lembar yang diikat satu tali bisa disebar untuk memilih | Menu judul. Lembar yang dipilih menonjol keluar dari kipasnya |
| Gong pada gayor | Gong besar menutup satu putaran lagu gamelan | Layar kemenangan: gong besar memuat gelar, gong kecil memuat syarat yang terpenuhi atau belum |
| Kota raja di balik hutan | Pusat tiap kisah | Latar judul, Tumapel, dan Jipang |
| Kelir dan bayangan | Panggung wayang kulit | Layar pilih. Yang tidak dipilih menjadi bayangan, yang dipilih maju berwarna |
| Kawung: empat kelopak dan satu pusat | Dikaitkan dengan sedulur papat lima pancer | Empat ajian mengelilingi tanda Pancasona. Susunannya sama dengan tombol X A B Y |
| Kelopak kawung yang bisa diganti | Pola yang sama, isian berbeda | Ajian yang dibawa. Letak kelopak di layar pilihan sama persis dengan di HUD dan di tangan |
| Lingkar prada di tanah | Prada emas menandai yang istimewa pada kain dan wayang | Punggawa: lawan bernama yang menjaga satu ajian |
| Lengkung bilah di depan badan | Bilah yang diangkat untuk menahan | Tokoh sedang menangkis. Selama lengkung itu ada, tebasan dari depan tidak masuk |
| Bilah nyawa yang memendek menuju fajar | Malam yang habis perlahan | Kepungan Mentaok: panjang bilah adalah sisa waktu, bukan sisa musuh |
| Surya Majapahit di perisai | Lambang kerajaan | Perisai Bhayangkara dan pemegang Tombak Emas Gajah Mada. Suryanya redup selama perisai belum pulih |
| Nama negeri di pangkal tombak | Negeri yang disebut dalam Sumpah Palapa | Lima tombak tiap ucapan sumpah. Nama yang muncul di tanah menandai tempat jatuhnya |
| Pelaminan kosong dan umbul-umbul merah putih | Tempat duduk pengantin, penanda jalan kerajaan | Gelanggang Bubat: pernikahan yang tidak pernah terjadi |
| Suntiang, mahkota pengantin Minangkabau | Dipakai mempelai perempuan | Penanda bahwa Mak Lampir dan Siti Lampir satu orang: suntiang dan baju kurung yang sama, kusam dan patah pada yang satu, utuh pada yang lain |
| Pecut | Menggiring, memberi aba-aba dengan bunyinya | Satu-satunya pusaka yang lentur. Talinya mengikuti gerak tangan, dan letusannya menjadi kilat |
| Akar beringin mati | Yang tetap mencengkeram sesudah pohonnya mati | Tongkat dan singgasana Mak Lampir |
| Harimau kumbang | Pengiring Datuk Panglima Kumbang dalam cerita | Tanda bahwa yang berdiri di jalan itu kawan, bukan lawan |
| Praba: sinar di punggung wayang tokoh berderajat tinggi | Menandai derajat dan wibawa | Tingkat kesaktian. Penjaga mendapat satu helai tiap mengalahkan tokoh. Helainya mekar di belakang wajah penjaga di HUD, dan wajik di bawahnya memuat angkanya. Di layar peti, helai yang belum diraih tinggal garis |
| Gunungan, dua sisi | Sisi depan memuat pohon hayat. Sisi belakangnya merah, dipakai sebagai api | Bingkai wajah di HUD. Penjaga memakai sisi depan, lawan memakai sisi belakang yang menyala |
| Gunungan di tengah kelir | Ditancapkan dalang untuk membuka cerita dan mengganti adegan | Latar tembus pandang di belakang judul babak |
| Batik parang | Motif yang dikaitkan dengan kekuatan dan ksatria | Isi bingkai penjaga |
| Tumpal: deret segitiga | Hiasan di kepala dan tepi kain | Tepi atas papan petunjuk |
| Peti kayu berukir (grobog) beralas kain putih | Peti besar di rumah bangsawan Jawa, tempat menyimpan barang berharga | Hadiah sesudah tokoh dikalahkan. Penjaga membukanya, cahaya pusaka mengalir menjadi helai praba baru, dan angka kesaktian naik karenanya |
| Gebyok, dinding kayu berpanel | Sekat ruang dalam rumah Jawa | Latar bilik tempat peti dibuka. Gelap sampai cahaya pusaka keluar |
| Kendi jamu | Wadah minuman dan ramuan | Bekal menjelang tokoh: satu kendi di jalan menuju gelanggangnya, sekali pakai. Uapnya hijau, warna yang hanya dipakai untuk pulihnya nyawa |
| Kain kepala putih bertulis Hanacaraka | Kain Aji Saka yang terus melebar dalam dongengnya | Penanda kekalahan sang raja: makin lemah ia, makin lebar kainnya di tanah. Kain yang sama lalu menjadi alas kerajaan baru |
| Periuk raksasa di atas tungku | Dapur raja pemakan manusia | Latar gelanggang Medang. Periuk kecilnya menggelinding sebagai serangan dan bisa dipukul balik |
| Buaya putih bermahkota | Wujud sang raja sesudah tercebur ke laut selatan | Babak kedua laga terakhir. Mahkotanya tetap dipakai supaya jelas ia orang yang sama |
| Payung susun | Payung kebesaran menandai kedudukan pemiliknya | Dua di sisi periuk milik raja lama, satu di atas penjaga saat ia dinobatkan |
| Mahkota, praba tujuh helai, kain dodot, sabuk timang, kalung susun | Busana kebesaran raja | Tanda permainan sudah tamat. Dikenakan di halaman judul, penobatan, dan Gelanggang Tanpa Akhir, tidak pernah di dalam babak cerita |
| Keris utuh: hulu, mendak, bilah berluk, pamor | Pusaka | Batang nyawa, pemain dan lawan. Hulunya di sisi wajah pemiliknya, jadi kedua keris saling mengacung |
| Lesung | Penumbuk padi, bunyinya tanda pagi | Rara Jonggrang memukulnya supaya jin mengira fajar tiba |
| Candi dan arca | Bangunan suci | Seribu candi Bandung Bondowoso: batunya jatuh mengejar penjaga |
| Gada | Senjata raksasa dan ksatria bertubuh besar di wayang | Pusaka dari Rara Jonggrang: tebasan beratnya mengguncang tanah di sekitar sasaran |
| Trisula | Senjata Siwa | Pusaka dari Raden Wijaya: tebasannya membalikkan panah dan bola api |
| Anak panah berlipat ganda (Balasewu) | Kesaktian menjadi seribu | Ajian yang memunculkan bala bayangan penjaga |
| Angin (Bayu) | Dewa angin | Bayu Bajra: pusaran yang mengangkat musuh |
| Stupa, rumah limas, rumah rakit | Sriwijaya bandar sungai dan pusat ajaran Buddha | Latar Tepi Musi: stupa di bukit seberang, kampung air di tepi Musi |
| Prasasti Telaga Batu: tujuh kepala ular | Sumpah setia yang diairi | Ajian Telaga Batu: tujuh naga air menyembur, lalu gelang air mengikat lawan |
| Masjid beratap tumpang tiga | Bentuk masjid tua di Nusantara | Siluet utama bandar Samudra Pasai. Tanpa lambang dan tanpa tulisan suci |
| Rumah bertiang Aceh (rumoh Aceh), kebun dan karung lada | Rumah panggung dan dagangan utama bandar | Kampung di tepi laut dan muatan di sepanjang jalan Pasai |
| Batu nisan Pasai bersayap | Nisan berukir dari makam para sultan | Penanda di jalan dan halaman Tun Beraim Bapa di Kitab |
| Kupiah meukeutop | Penutup kepala adat Aceh, tinggi dan bersusun warna | Mahkota Tun Beraim Bapa |
| Rencong | Senjata tikam Aceh berhulu melengkung | Pusaka dari Nahrasiyah: menembus perisai dan ilmu kebal |
| Lonceng Cakra Donya | Lonceng hadiah dari Tiongkok, kini di Banda Aceh | Ajian Genta Donya dan bale genta di gelanggang Pasai |
| Armada Chola, Yuan, kapal Portugis, meriam, bedil | Lawan yang datang dari laut | Latar dan serangan jarak jauh di Tepi Musi, Singhasari, dan Sunda Kelapa. Layar Chola berlambang harimau. Meriam di tepi jalan bisa dipakai penjaga |
| Naga berkepala mahkota | Penjaga, terukir di bilah keris Nagasasra | Wujud serangan Keris Nagasasra |

## Warna

- Jelaga `#1a1016`: dasar. Goresan lontar dihitamkan dengan jelaga.
- Lontar `#dcb978`: permukaan baca, tintanya jelaga.
- Soga `#8e2a22`: papan penjepit dan plisir kelir.
- Prada `#ffcf5a`: satu aksen, hanya untuk pilihan aktif dan tenaga.
- Darah `#d8382f`: nyawa dan bahaya saja.

## Huruf

- Reggae One: judul dan nama jurus. Goresannya seperti huruf efek manga.
- Alegreya Sans: menu dan HUD, humanis dan berasal dari goresan pena.
- Alegreya (berkait): hanya di atas lontar gulung, untuk ucapan tokoh dan isi kitab. Tulisan tangan narator memakai miringnya.
- Noto Sans Javanese: aksara Jawa untuk judul, nama ajian, dan nomor babak. Selalu didampingi huruf Latin.
- Noto Sans Kawi: goresan prasasti batu.

## Ukuran

Teks HUD 18 satuan pada lebar 1280 (27 px pada 1080p). Percakapan 30 satuan (45 px pada 1080p). Acuannya Xbox Accessibility Guideline 101 dan Game Accessibility Guidelines.

## Gerak

Satu peralihan besar (kipas) dan teks jurus. Selebihnya gerak menjawab tindakan pemain: lembar tertarik, tenaga terisi, kombo menghentak.

Pengecualiannya empat, masing-masing dengan alasan:

- Penobatan, adegan 17 detik di akhir cerita yang bisa dilewati kapan saja.
- Judul babak, 2 detik, sekali tiap masuk babak: pemain perlu tahu ada di mana.
- Tanda VS, 0,7 detik, sekali tiap tokoh: kedua panel nyawa masuk dari sisinya masing-masing, lalu V dan S menghentak di titik temu ujung kerisnya. Pertarungan tidak berhenti.
- Mata panah Maju, satu-satunya gerak berulang. Hanya tampil selagi penjaga diam dan jalan sudah terbuka.

`prefers-reduced-motion` mengganti kipas dengan pudar biasa dan mematikan gerak masuk.

## Tata letak pertarungan

```
[wajah] ====keris====>      VS      <====keris==== [wajah] [pacu] [jeda]
        pancer, tenaga, nyawa       nama
        pusaka
 lontar catatan            judul babak                    kombo


                  penjaga         lawan

 kawung ajian              petunjuk                       pusaka
```

- Sepertiga atas untuk keadaan, tengah untuk pertarungan, bawah untuk pilihan. Teks tidak boleh menutupi tubuh tokoh.
- Pengumuman tidak berpapan. Yang boleh melatari hanya gunungan tembus pandang (46%). Keterbacaan dijaga garis tepi jelaga pada huruf.
- Satu keterangan tampil di satu tempat. Wajah dan nama lawan sudah ada di panelnya, jadi pengumuman tidak mengulangnya.
- Garis miring (jajar genjang) adalah bentuk anime yang dipakai: sel tenaga, pita nama, garis judul. Wajik dipakai untuk tingkat kesaktian dan tombol jeda.
- Di layar sentuh, empat kelopak tersusun dua baris tepat di atas tombol aksi, dengan Pacu Kuda di sebelah kirinya. Lompat dan Hindar berdampingan tepat di atas Serang. Ganti pusaka ada di kiri Serang, dengan jarak yang lebih lebar. Petunjuk mengisi ruang di antara tuas dan tombol aksi. Pada lebar arena sampai 740 px, ruang potret lawan dipakai untuk namanya.
- Lingkar Hindar terisi selama jeda. Pesan singkat di dekat kelopak memberi alasan saat ajian gagal. Dalam pertarungan pertama di Prambanan, petunjuk mengikuti ancang-ancang lawan dan mengajak pemain membalas setelah hindaran tepat.
- Tanda VS menempati celah di antara ujung kedua keris selama lawan bernama hidup, jadi tidak memakan tempat baru. V emas milik penjaga, S merah milik lawan. Tanpa alas dan tanpa api.
- Periksa dengan `(await import('/tools/uji.js')).lawan('demak')`, yang membekukan layar saat VS sudah tampil.

## Tata letak menu

- Layar pembuka mengikuti cara ponsel dipegang, jadi gerbangnya tampil tegak. Sesudah itu semuanya lanskap dan memenuhi layar: ponsel yang dipegang tegak diputar lewat CSS.
- Tidak ada layar yang bisa digulir. Pilih Babak menampilkan enam babak per halaman di layar ringkas. Kembali, Ajian, dan Mulai ada di bagian bawah. Di Kitab Pusaka, panel baca menyesuaikan ruang sendiri agar tombol navigasi tetap utuh. Periksa dengan `tools/lembar.js` setiap kali isi menu berubah.
- Tombol aksi di layar sentuh menampilkan gambar gerakan dan nama singkat di tepi bawah. Nama lengkap tersedia untuk pembaca layar.
- Cerita tidak pernah menghentikan langkah. Percakapan penuh hanya terjadi di hadapan tokoh; selebihnya lewat catatan yang menutup sendiri.
- Tombol percakapan ada di bawah ucapan, sejajar: Lewati lalu Lanjut.
- Tulisan tombol satu atau dua kata. Tujuan lengkapnya ada di label pembaca layar.
- Tombol di kaki layar berupa lembar lontar yang ujungnya menunjuk arah: yang utama ke depan dan berwarna prada, yang lain menunjuk pulang.

## Riset budaya

| Unsur | Yang dipakai | Sumber |
|---|---|---|
| Gunungan | Pohon hayat, gapura berpenjaga, sisi belakang merah api, penanda pergantian adegan. Tafsir warnanya berbeda antar sumber | [detikEdu](https://www.detik.com/edu/detikpedia/d-7587505/gunungan-wayang-fungsi-jenis-simbol-dan-filosofinya), [Wikipedia](https://en.wikipedia.org/wiki/Gunungan_(wayang)) |
| Parang dan kawung | Keduanya batik larangan di keraton Yogyakarta | [Museum Sonobudoyo](https://sonobudoyo.jogjaprov.go.id/en/tulisan/read/batik-larangan-ketika-kain-bukan-sekadar-motif--tapi-aturan-hidup-di-keraton), [Kompas TV](https://www.kompas.tv/article/218390/jangan-sembarang-mengenakan-batik-ini-6-motif-larangan-keraton-yogyakarta) |
| Keris | Nama dan letak hulu, mendak, bilah, luk, pamor | [Jurnal Kawruh](https://journal.univetbantara.ac.id/index.php/kawruh/article/view/1582/2260) |
| Tumpal | Segitiga berderet sebagai tepi | [Akurat](https://akurat.co/lifestyle/807703/mengenal-ragam-hias-nusantara-jenis-dan-makna-filosofis-di-baliknya) |

Kebebasan yang kami ambil, supaya tidak dikira fakta:

- Parang dulu hanya boleh dipakai keluarga raja. Memberikannya kepada penjaga yang rakyat biasa adalah pilihan rupa.
- Keris sebagai batang nyawa dan kawung sebagai tombol ajian adalah rekaan gim.
- Makna "ketabahan" atau "kesabaran" pada motif datang dari sumber populer, bukan naskah lama.
