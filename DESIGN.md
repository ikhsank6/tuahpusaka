# Arah rancangan: Tuah

Dibaca sebagai: antarmuka gim aksi 2D untuk pemain umum, dalam bahasa rupa pertunjukan dan naskah Nusantara bergaris anime.
Dial: ENERGY 3 / RHYTHM 2 / MOTION 2.

## Gagasan

Benda Nusantara dipakai sebagai struktur, bukan hiasan. Tiap benda mengerjakan tugas yang mirip dengan tugas aslinya.

| Benda | Tugas aslinya | Tugas di gim |
|---|---|---|
| Lontar: lembar berlubang, tali, papan penjepit, uang kepeng | Menyimpan cerita yang dibaca lembar demi lembar | Daftar pilihan di semua menu. Lembar terpilih ditarik keluar dari ikatan |
| Lontar gulung: bilah dijahit bersambung, dililit pada dua poros kayu (mengikuti lontar gulung Bugis) | Naskah dan surat yang dibuka saat dibaca | Percakapan, catatan di tengah permainan, halaman Kitab Pusaka, pusaka hadiah, pengaturan. Terbuka dari tengah, tertutup lagi saat selesai |
| Peta kepulauan sebagai kulit wayang yang ditatah | Tatahan meloloskan cahaya blencong | Layar pembuka: kerajaan menyala satu per satu, lalu judulnya datang |
| Kayon (gunungan) | Menandai awal, pergantian adegan, dan akhir pagelaran | Layar muat dan peralihan antar babak |
| Kelir dan bayangan | Panggung wayang kulit | Layar pilih. Yang tidak dipilih menjadi bayangan, yang dipilih maju berwarna |
| Kawung: empat kelopak dan satu pusat | Dikaitkan dengan sedulur papat lima pancer | Empat ajian mengelilingi tanda Pancasona. Susunannya sama dengan tombol X A B Y |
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

Satu peralihan besar (kayon) dan teks jurus. Selebihnya gerak hanya menjawab tindakan pemain: lembar tertarik, tenaga terisi, kombo menghentak. `prefers-reduced-motion` mengganti kayon dengan pudar biasa.

## Tata letak

- Semuanya lanskap dan memenuhi layar. Ponsel yang dipegang tegak diputar lewat CSS, dari layar pembuka sampai akhir.
- Tidak ada layar yang bisa digulir. Isi disusun supaya muat di 844 x 390; `muat()` di `src/ui/ui.ts` mengecilkan sisanya. Periksa dengan `tools/lembar.js` setiap kali isi menu berubah.
- Tombol aksi di layar sentuh berupa gambar gerakannya, bening, tanpa tulisan. Namanya tetap ada untuk pembaca layar.
- Cerita tidak pernah menghentikan langkah. Percakapan penuh hanya terjadi di hadapan tokoh; selebihnya lewat catatan yang menutup sendiri.
- Tombol percakapan ada di bawah ucapan, sejajar: Lewati lalu Lanjut.
