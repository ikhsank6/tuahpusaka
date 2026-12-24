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
| Kipas dengan kayon di tengahnya | Kayon menandai pergantian adegan. Kipas dibuka dan dilipat dengan satu gerakan tangan | Peralihan antar layar dan masuk babak: kipas terbuka menutup layar, lalu melipat ke samping dan hilang |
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
| Praba: sinar di punggung wayang tokoh berderajat tinggi | Menandai derajat dan wibawa | Tingkat kesaktian. Penjaga mendapat satu helai tiap mengalahkan tokoh. Di layar peti, helai yang belum diraih tinggal garis |
| Peti kayu berukir (grobog) beralas kain putih | Peti besar di rumah bangsawan Jawa, tempat menyimpan barang berharga | Hadiah sesudah tokoh dikalahkan. Penjaga membukanya, cahaya pusaka mengalir menjadi helai praba baru, dan angka kesaktian naik karenanya |
| Gebyok, dinding kayu berpanel | Sekat ruang dalam rumah Jawa | Latar bilik tempat peti dibuka. Gelap sampai cahaya pusaka keluar |
| Kendi jamu | Wadah minuman dan ramuan | Bekal menjelang tokoh: satu kendi di jalan menuju gelanggangnya, sekali pakai. Uapnya hijau, warna yang hanya dipakai untuk pulihnya nyawa |
| Kain kepala putih bertulis Hanacaraka | Kain Aji Saka yang terus melebar dalam dongengnya | Penanda kekalahan sang raja: makin lemah ia, makin lebar kainnya di tanah. Kain yang sama lalu menjadi alas kerajaan baru |
| Periuk raksasa di atas tungku | Dapur raja pemakan manusia | Latar gelanggang Medang. Periuk kecilnya menggelinding sebagai serangan dan bisa dipukul balik |
| Buaya putih bermahkota | Wujud sang raja sesudah tercebur ke laut selatan | Babak kedua laga terakhir. Mahkotanya tetap dipakai supaya jelas ia orang yang sama |
| Payung susun | Payung kebesaran menandai kedudukan pemiliknya | Dua di sisi periuk milik raja lama, satu di atas penjaga saat ia dinobatkan |
| Mahkota, praba tujuh helai, kain dodot, sabuk timang, kalung susun | Busana kebesaran raja | Tanda permainan sudah tamat. Dikenakan di halaman judul, penobatan, dan Gelanggang Tanpa Akhir, tidak pernah di dalam babak cerita |
| Bilah keris berluk | Pusaka | Batang nyawa, pemain dan bos |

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

Satu peralihan besar (kipas) dan teks jurus. Pengecualiannya satu: penobatan, adegan 17 detik di akhir cerita yang bisa dilewati kapan saja. Selebihnya gerak hanya menjawab tindakan pemain: lembar tertarik, tenaga terisi, kombo menghentak. `prefers-reduced-motion` mengganti kipas dengan pudar biasa.

## Tata letak

- Layar pembuka mengikuti cara ponsel dipegang, jadi gerbangnya tampil tegak. Sesudah itu semuanya lanskap dan memenuhi layar: ponsel yang dipegang tegak diputar lewat CSS.
- Tidak ada layar yang bisa digulir. Isi disusun supaya muat di 844 x 390; `muat()` di `src/ui/ui.ts` mengecilkan sisanya. Periksa dengan `tools/lembar.js` setiap kali isi menu berubah.
- Tombol aksi di layar sentuh berupa gambar gerakannya, bening, tanpa tulisan. Namanya tetap ada untuk pembaca layar.
- Cerita tidak pernah menghentikan langkah. Percakapan penuh hanya terjadi di hadapan tokoh; selebihnya lewat catatan yang menutup sendiri.
- Tombol percakapan ada di bawah ucapan, sejajar: Lewati lalu Lanjut.
