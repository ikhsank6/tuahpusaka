import type { AjianId, Bos } from './data.ts';
import type { PusakaId } from '../gfx/keris.ts';

export type Who = 'narator' | 'hero' | 'hayamwuruk' | Bos;
export interface Line { who: Who; text: string; mood?: 'calm' | 'angry' | 'hurt' | 'shout'; dir?: string }

export const SPEAKER: Record<Who, string> = { narator: '', hero: '', arok: 'Bayangan Ken Arok', gajahmada: 'Bayangan Gajah Mada', hayamwuruk: 'Bayangan Prabu Hayam Wuruk', siliwangi: 'Bayangan Prabu Siliwangi', penangsang: 'Bayangan Arya Penangsang', sutawijaya: 'Bayangan Danang Sutawijaya' };

/** Cerita penuh hanya terjadi di hadapan tokoh (`...Before`, `...After`). `intro...` dan `...Mid` tampil sebagai catatan yang tidak menghentikan permainan.
 *  `dir` adalah arahan akting untuk pembuat suara; tidak tampil di layar. */
export const DIALOG: Record<string, Line[]> = {
  introTumapel: [
    { who: 'narator', text: 'Lulumbang, tempat Mpu Gandring menempa. Hujan ini turun delapan ratus tahun yang lalu.' },
    { who: 'hero', text: 'Kerisku tanpa nama. Semua pusaka masih dipegang bayangan pemiliknya.', mood: 'calm' },
  ],
  arokBefore: [
    { who: 'arok', text: 'Keris tanpa nama? Kau menantang Keris Mpu Gandring dengan itu?', mood: 'angry', dir: 'menacing' },
    { who: 'hero', text: 'Mpu Gandring meminta waktu setahun. Kau memberinya lima bulan, lalu menikamnya.', mood: 'angry' },
    { who: 'arok', text: 'Lima bulan cukup untuk merebut Tumapel. Mari kulihat berapa lama kau bertahan!', mood: 'shout', dir: 'shouting' },
  ],
  arokMid: [{ who: 'arok', text: 'Tujuh raja, kata kutukannya. Biar kutambah satu penjaga!', mood: 'shout', dir: 'shouting' }],
  arokAfter: [
    { who: 'arok', text: 'Senja itu aku sedang makan. Keris ini juga yang mengakhiriku. Ambillah, sebelum ia memilih raja berikutnya.', mood: 'hurt', dir: 'weak' },
    { who: 'hero', text: 'Kubawa. Kutukannya berhenti di sini.', mood: 'calm' },
    { who: 'narator', text: 'Nama Mpu Gandring hanya kita kenal dari Pararaton, kitab yang ditulis jauh sesudahnya. Selebihnya, ia hidup di mulut orang yang bercerita.' },
  ],
  introMajapahit: [{ who: 'narator', text: 'Lapangan Bubat, tahun 1357. Dari sini rombongan pengantin Sunda tidak pernah pulang.', dir: 'hushed' }],
  hayamTemu: [
    { who: 'hayamwuruk', text: 'Berhenti sebentar. Kau menginjak lapangan tempat aku semestinya menikah.', mood: 'calm', dir: 'sad, calm' },
    { who: 'hero', text: 'Apa yang terjadi di sini?', mood: 'calm', dir: 'calm' },
    { who: 'hayamwuruk', text: 'Dyah Pitaloka datang sebagai calon permaisuri. Patihku menyebutnya tanda takluk. Ayahnya memilih bertempur, dan semuanya gugur.', mood: 'hurt', dir: 'grieving' },
    { who: 'hayamwuruk', text: 'Gajah Mada masih berjaga di ujung lapangan, terikat sumpahnya. Tolong, lepaskan ia.', mood: 'calm', dir: 'pleading' },
  ],
  gajahBefore: [
    { who: 'gajahmada', text: 'Sebelum Nusantara kalah, aku tidak akan menikmati palapa. Aku belum boleh berhenti.', mood: 'angry', dir: 'stern' },
    { who: 'hero', text: 'Yang membayarnya seorang pengantin.', mood: 'angry', dir: 'angry' },
    { who: 'gajahmada', text: 'Sumpah tetap sumpah! Lewati perisaiku kalau kau sanggup!', mood: 'shout', dir: 'shouting' },
  ],
  gajahMid: [{ who: 'gajahmada', text: 'Sepuluh negeri kusebut, sepuluh tombak menjawab!', mood: 'shout', dir: 'shouting' }],
  gajahAfter: [
    { who: 'gajahmada', text: 'Aku menghitung negeri yang tunduk. Aku lupa menghitung yang kehilangan.', mood: 'hurt', dir: 'weak' },
    { who: 'hayamwuruk', text: 'Letakkan, Gajah Mada. Sekarang kau boleh beristirahat.', mood: 'calm', dir: 'gentle' },
    { who: 'hero', text: 'Tombakmu kupakai untuk menjaga.', mood: 'calm', dir: 'calm' },
    { who: 'narator', text: 'Kisah Bubat datang dari Pararaton dan kidung. Nagarakretagama tidak menyebutnya, dan orang masih memperdebatkannya.', dir: 'hushed' },
  ],
  introSancang: [
    { who: 'narator', text: 'Leuweung Sancang. Menurut tutur Sunda, di hutan ini Prabu Siliwangi menghilang.' },
    { who: 'hero', text: 'Pengikutnya konon menjadi maung. Pantas aku merasa diawasi.', mood: 'calm' },
  ],
  siliBefore: [
    { who: 'siliwangi', text: 'Langkahmu berat, anak muda. Keris di pinggangmu berbau darah.', mood: 'calm', dir: 'calm, regal' },
    { who: 'hero', text: 'Ini Keris Mpu Gandring. Aku mencari pusaka yang menjaga, bukan yang menagih nyawa.', mood: 'calm' },
    { who: 'siliwangi', text: 'Kujangku tidak diberikan kepada yang meminta. Hadapi maungku!', mood: 'shout', dir: 'commanding' },
  ],
  siliMid: [{ who: 'siliwangi', text: 'Putih menjaga, hitam memutus. Sekarang keduanya!', mood: 'shout', dir: 'shouting' }],
  siliAfter: [
    { who: 'siliwangi', text: 'Cukup. Maung tidak tunduk kepada yang menang, tetapi kepada yang tahu kapan berhenti. Bawalah keduanya.', mood: 'calm', dir: 'calm, warm' },
    { who: 'hero', text: 'Akan kujaga, Gusti Prabu.', mood: 'calm' },
    { who: 'narator', text: 'Sang prabu tidak pernah ditemukan. Kujangnya masih terpasang di lambang Jawa Barat.' },
  ],
  introJipang: [
    { who: 'narator', text: 'Tepi bengawan, tanah Jipang. Dua pusaka pernah bertemu di sini. Satu keris, satu tombak.' },
    { who: 'hero', text: 'Tombak itu merobek perutnya. Tapi bukan tombak itu yang mengakhirinya.', mood: 'calm' },
  ],
  penBefore: [
    { who: 'penangsang', text: 'Gagak Rimang meringkik lagi. Kaukah itu, Sutawijaya?', mood: 'angry', dir: 'menacing' },
    { who: 'hero', text: 'Bukan. Aku datang untuk Setan Kober, sebelum ia melukaimu sekali lagi.', mood: 'calm' },
    { who: 'penangsang', text: 'Keris ini tidak pernah kembali ke sarungnya tanpa darah. Jaga nyawamu!', mood: 'shout', dir: 'shouting' },
  ],
  penMid: [{ who: 'penangsang', text: 'Ususku kusampirkan di hulu keris. Aku masih berdiri!', mood: 'shout', dir: 'shouting' }],
  penAfter: [
    { who: 'penangsang', text: 'Bukan musuh yang membunuhku. Amarahku sendiri yang mencabut keris ini. Bawalah jauh dariku.', mood: 'hurt', dir: 'weak' },
    { who: 'hero', text: 'Beristirahatlah, Adipati.', mood: 'calm' },
    { who: 'narator', text: 'Konon, untaian melati di keris pengantin Jawa mengenang hari itu. Luka seorang adipati, dikenang sebagai bunga.' },
  ],
  introMentaok: [
    { who: 'narator', text: 'Alas Mentaok, hadiah atas kematian Penangsang. Hutan ini kelak menjadi Mataram.' },
    { who: 'hero', text: 'Tombak yang merobek perut sang adipati masih berjaga di dalamnya.', mood: 'calm' },
  ],
  sutaBefore: [
    { who: 'sutawijaya', text: 'Setan Kober di tanganmu. Jadi Penangsang sudah rebah dua kali.', mood: 'calm', dir: 'confident' },
    { who: 'hero', text: 'Tinggal satu pusaka yang belum pulang. Tombak Kiai Plered.', mood: 'calm' },
    { who: 'sutawijaya', text: 'Aku masih belia saat menghadapi adipati itu. Jangan harap aku gentar kepadamu!', mood: 'shout', dir: 'shouting' },
  ],
  sutaMid: [{ who: 'sutawijaya', text: 'Kuda betina, sungai, amarah. Aku menang karena membaca lawan. Kau sudah kubaca!', mood: 'shout', dir: 'shouting' }],
  sutaAfter: [
    { who: 'sutawijaya', text: 'Tombak ini membukakan jalan bagi Mataram. Sekarang giliranmu memanggulnya.', mood: 'hurt', dir: 'weak but proud' },
    { who: 'hero', text: 'Semua pusaka sudah pulang, masing-masing dengan ceritanya.', mood: 'calm' },
    { who: 'narator', text: 'Hutan ditebang, kerajaan berdiri, pusaka berpindah tangan. Yang tinggal adalah ceritanya, dan kini kau yang menjaganya.' },
  ],
};

export type Basis = 'Naskah' | 'Babad dan tutur' | 'Lakon wayang' | 'Tradisi lisan';
export interface Entry { id: string; name: string; basis: Basis; text: string; play: string; source: string; /** Catatan sekali baca saat melewati prasastinya. */ singkat?: string; pusaka?: PusakaId; ajian?: AjianId }

/** Isi prasasti di dalam babak sekaligus Kitab Pusaka di menu. */
export const KITAB: Entry[] = [
  { id: 'gandring', name: 'Keris Mpu Gandring', basis: 'Naskah', pusaka: 'gandring',
    text: 'Ken Angrok memesan keris kepada Mpu Gandring di Lulumbang, lalu merebutnya sebelum selesai dan menikam sang empu. Hulunya masih kayu cangkring, lengkap dengan durinya. Kutukannya: Angrok, anak, dan cucunya, tujuh raja, akan mati oleh keris itu. Hanya Pararaton yang menceritakannya, dan kitab itu ditulis jauh sesudah zamannya.',
    singkat: 'Ken Arok memesannya, lalu menikam pembuatnya dengan keris itu juga.',
    play: 'Tebasan ketujuh meledakkan kutukan. Bayarannya darahmu sendiri.', source: 'Pararaton, edisi Brandes' },
  { id: 'palapa', name: 'Tombak Emas Gajah Mada', basis: 'Naskah', pusaka: 'palapa',
    text: 'Kidung Sundayana menggambarkan Gajah Mada di Bubat dengan lempeng dada emas, tombak berlapis emas, dan perisai bertatah intan. Kidung itu ditulis jauh sesudah peristiwanya. Tombaknya tidak diberi nama, jadi di sini kami menyebutnya menurut pemiliknya.',
    singkat: 'Tombak berlapis emas milik Gajah Mada, beserta perisainya.',
    play: 'Perisainya menahan satu pukulan dari depan, lalu pulih dalam delapan detik. Yang jatuh dari langit tetap harus kauhindari.', source: 'Kidung Sundayana lewat Wikipedia' },
  { id: 'kujang', name: 'Kujang Kembar Siliwangi', basis: 'Tradisi lisan', pusaka: 'kujang',
    text: 'Kujang adalah senjata khas Sunda. Dalam cerita tutur, maung bodas penjaga Prabu Siliwangi berdiam di hulunya, dan sang prabu menghilang di hutan Sancang. Pasangan hitam dan putih kami ambil dari tutur; sumber tertulisnya belum kami temukan.',
    singkat: 'Pusaka Prabu Siliwangi. Konon maung bodas berdiam di hulunya.',
    play: 'Bilah putih mengisi tenaga, bilah hitam melukai lebih dalam. Tebasan penutup memanggil maung bodas.', source: 'Good News From Indonesia; detikJabar' },
  { id: 'bubat', name: 'Lapangan Bubat', basis: 'Naskah',
    text: 'Pada 1357, menurut Pararaton, rombongan Kerajaan Sunda mengantar Dyah Pitaloka untuk dinikahi Hayam Wuruk. Gajah Mada menuntutnya sebagai tanda takluk, dan rombongan itu gugur di Bubat. Carita Parahyangan dan Kidung Sunda ikut mengisahkannya. Nagarakretagama, yang selesai pada 1365, sama sekali tidak menyebutnya, sehingga sebagian sejarawan meragukannya.',
    singkat: 'Di lapangan ini rombongan pengantin Sunda gugur.',
    play: 'Bhayangkara menahan tebasan ringan dari depan. Pakai tebasan keempat, ajian, atau serang dari belakang.', source: 'Pararaton, Carita Parahyangan, dan Kidung Sunda lewat Wikipedia' },
  { id: 'sumpah', name: 'Sumpah Palapa', basis: 'Naskah',
    text: 'Pararaton mencatat Gajah Mada bersumpah tidak akan amukti palapa sebelum Nusantara kalah: Gurun, Seran, Tanjungpura, Haru, Pahang, Dompo, Bali, Sunda, Palembang, dan Tumasik. Arti amukti palapa masih diperdebatkan. Ada yang membacanya sebagai rempah, ada yang membacanya sebagai istirahat.',
    singkat: 'Gajah Mada pantang menikmati palapa sebelum Nusantara kalah.',
    play: 'Di babak kedua ia menyebut sepuluh negeri. Tiap nama satu tombak, jatuh dalam dua barisan. Berdirilah di celahnya.', source: 'Pararaton lewat Wikipedia dan detikJatim' },
  { id: 'maung', name: 'Maung Sancang', basis: 'Tradisi lisan',
    text: 'Dalam tutur Sunda, Prabu Siliwangi masuk ke Leuweung Sancang di Garut dan menghilang. Ia dipercaya menjelma maung bodas, dan para pengikutnya menjadi maung penjaga hutan. Ada beberapa versi tentang siapa yang mengejarnya.',
    singkat: 'Para pengikut sang prabu dipercaya menjelma menjadi maung penjaga hutan.',
    play: 'Maung merunduk sebelum menerkam. Hindari terkamannya, lalu balas saat ia mendarat.', source: 'detikJabar; jurnal Metahumaniora Unpad' },
  { id: 'kober', name: 'Keris Setan Kober', basis: 'Babad dan tutur', pusaka: 'kober',
    text: 'Pusaka Arya Penangsang, adipati Jipang. Menurut babad, dengan keris ini utusannya, Rangkud, membunuh Sunan Prawata pada 1549. Jumlah luknya masih diperdebatkan; yang paling sering disebut tiga belas.',
    singkat: 'Pusaka Arya Penangsang. Pada akhirnya, bilah ini memutus nyawa pemiliknya sendiri.',
    play: 'Paling cepat. Bayangannya menebas dua kali, dan makin tajam saat kau terluka.', source: 'Babad Tanah Jawi lewat krisbrief dan ensiklopedia Stekom' },
  { id: 'plered', name: 'Tombak Kiai Plered', basis: 'Babad dan tutur', pusaka: 'plered',
    text: 'Tombak Sutawijaya, kelak Panembahan Senapati dari Mataram. Ujungnya merobek perut Penangsang. Sang adipati menyampirkan ususnya di hulu keris dan terus bertarung. Saat ia mencabut Setan Kober, bilahnya sendiri yang memutus nyawanya.',
    singkat: 'Tombak Sutawijaya. Ujungnya yang merobek perut Arya Penangsang.',
    play: 'Jangkauan terpanjang. Kena di ujung mata tombak melukai jauh lebih dalam.', source: 'Babad Tanah Jawi lewat ensiklopedia Stekom' },
  { id: 'mentaok', name: 'Alas Mentaok', basis: 'Babad dan tutur',
    text: 'Sultan Hadiwijaya dari Pajang menjanjikan hadiah bagi siapa pun yang mengalahkan Arya Penangsang. Alas Mentaok jatuh ke tangan Ki Ageng Pemanahan, ayah Sutawijaya. Hutan itu dibuka, dan dari sana tumbuh Mataram.',
    singkat: 'Hutan hadiah bagi Ki Ageng Pemanahan, ayah Sutawijaya. Dari sini Mataram tumbuh.',
    play: 'Hutan ini paling ramai. Bersihkan banaspati lebih dulu, baru hadapi yang di tanah.', source: 'detikJogja; mojok.co' },
  { id: 'geni', name: 'Segara Geni', basis: 'Tradisi lisan', ajian: 1,
    text: 'Artinya lautan api. Nama ini beredar dalam cerita kesaktian Jawa. Kami belum menemukan naskah lama yang memuatnya.',
    play: 'Api menjalar di tanah ke arah hadapmu, lalu tinggal dan membakar.', source: 'Belum ada sumber tertulis yang kami temukan' },
  { id: 'brajamusti', name: 'Brajamusti', basis: 'Lakon wayang', ajian: 2,
    text: 'Dalam lakon wayang, Brajamusti adalah paman Gatotkaca. Sesudah gugur, kesaktiannya masuk ke telapak tangan sang keponakan. Sejak itu, satu hantaman Gatotkaca cukup.',
    singkat: 'Hantaman telapak warisan paman Gatotkaca. Remukkan pertahanan musuh besar.',
    play: 'Hantaman telapak jarak dekat yang meremukkan pertahanan musuh besar.', source: 'Cerita wayang, catatan Ki Dalang Darno' },
  { id: 'rawarontek', name: 'Rawarontek', basis: 'Tradisi lisan',
    text: 'Penggal kepalanya, dan ia menyatu lagi selama tubuhnya menyentuh tanah. Gatotkaca, dalam lakon wayang, mengalahkan Sutija dengan membawa tubuhnya ke langit agar tidak jatuh ke bumi.',
    singkat: 'Ia menyatu lagi selama tubuhnya menyentuh tanah. Angkat ia ke udara.',
    play: 'Buto Rontek bangkit lagi bila dibiarkan rebah. Dekati, lalu angkat ia ke udara.', source: 'suara.com; cerita wayang' },
  { id: 'lembu', name: 'Lembu Sekilan', basis: 'Tradisi lisan', ajian: 3,
    text: 'Dilekatkan pada Jaka Tingkir, kelak Sultan Pajang. Serangan apa pun berhenti sejengkal dari kulitnya: sekilan, satu jengkal tangan. Kisahnya hidup di dunia silat, bukan di catatan istana.',
    singkat: 'Serangan musuh berhenti sejengkal dari kulitmu selama beberapa detik.',
    play: 'Perisai beberapa detik. Pukulan musuh terhenti dan pemukulnya terpental.', source: 'Cerita silat dan tutur' },
  { id: 'gelap', name: 'Gelap Ngampar', basis: 'Tradisi lisan', ajian: 4,
    text: 'Dalam bahasa Jawa, gelap berarti petir. Para pendekar menuturkannya sebagai bentakan yang menyambar seperti guntur. Kami belum menemukan naskah lama yang memuatnya.',
    singkat: 'Bentakan yang menyambar seperti guntur. Butuh tenaga penuh.',
    play: 'Butuh tenaga penuh. Petir menyambar semua musuh di gelanggang.', source: 'Belum ada sumber tertulis yang kami temukan' },
  { id: 'rengkah', name: 'Rengkah Gunung', basis: 'Tradisi lisan', ajian: 5,
    text: 'Dalam cerita Angling Dharma, ajian ini lekat dengan Durgandini dan Sudawirat. Rapalannya menuntut pikiran yang bulat; konon segerombol semut pun cukup untuk membuyarkannya. Kami belum menemukan naskah lama yang memuatnya.',
    singkat: 'Tanah merekah di depanmu. Rapalannya lama, dan buyar bila kau kena pukul.',
    play: 'Enam tonggak batu mengangkat semua yang ada di depanmu. Rapalannya buyar bila kau kena pukul.', source: 'Cerita Angling Dharma; sumber tertulis lama belum kami temukan' },
  { id: 'halimun', name: 'Halimun', basis: 'Tradisi lisan', ajian: 6,
    text: 'Halimun berarti kabut. Pemilik ajian ini dituturkan bisa menyamarkan diri di balik lapisan udara, sehingga lawan yang berdiri di depannya pun tidak melihatnya. Kami belum menemukan naskah lama yang memuatnya.',
    singkat: 'Kabut menelan tubuhmu. Tebasan pertama dari dalamnya jauh lebih dalam.',
    play: 'Musuh kehilangan jejakmu. Tebasan pertama lebih dari dua kali lipat, lalu kabutnya pecah. Tokoh lebih cepat menemukanmu.', source: 'Tutur kesaktian Jawa; sumber tertulis lama belum kami temukan' },
  { id: 'mliwis', name: 'Mliwis Putih', basis: 'Tradisi lisan', ajian: 7,
    text: 'Mliwis adalah belibis. Dalam ceritanya, Prabu Angling Dharma dikutuk menjadi belibis putih dan mengembara sampai ke Bojonegoro. Namanya lalu melekat pada ajian andalannya dalam duel besar.',
    singkat: 'Prabu Angling Dharma pernah dikutuk menjadi belibis putih. Kini belibis itu mengejar musuhmu.',
    play: 'Enam belibis mencari musuh terdekat sendiri. Paling berguna melawan yang melayang.', source: 'Cerita Angling Dharma' },
  { id: 'lebur', name: 'Lebur Saketi', basis: 'Tradisi lisan', ajian: 8,
    text: 'Lebur berarti hancur, dan saketi adalah bilangan besar, seratus ribu. Ajian ini sering disebut bersama Pancasona dan Rawarontek dalam cerita kesaktian. Kami belum menemukan naskah lama yang memuatnya.',
    singkat: 'Ledakan ke segala arah. Serangan musuh yang mendekat ikut lenyap.',
    play: 'Menghantam semua yang ada di sekelilingmu dan melenyapkan serangan yang sedang terbang.', source: 'Cerita kesaktian Jawa; sumber tertulis lama belum kami temukan' },
  { id: 'sukma', name: 'Ngrogoh Sukma', basis: 'Tradisi lisan', ajian: 9,
    text: 'Ngrogoh berarti merogoh ke dalam. Pemiliknya mengeluarkan sukma dari raganya sendiri, lalu sukma itu berjalan dan bertindak. Dalam laku kebatinan Jawa, ini termasuk ilmu tingkat tinggi.',
    singkat: 'Sukmamu keluar dari raga dan ikut menebas di depanmu.',
    play: 'Sukma berdiri di depanmu dan mengulang tiap tebasan dengan tenaga separuh, paling singkat delapan detik.', source: 'Tutur kebatinan Jawa; sumber tertulis lama belum kami temukan' },
  { id: 'gineng', name: 'Aji Gineng', basis: 'Tradisi lisan', ajian: 10,
    text: 'Ilmu memahami bahasa binatang, warisan seorang raja naga kepada Angling Dharma. Tutur menamainya Naga Bergola. Rahasianya tidak boleh bocor: ketika sang prabu menolak membukanya, Dewi Setyawati memilih mati di api.',
    singkat: 'Kau memahami bahasa binatang. Tiga maung datang saat kau memanggil.',
    play: 'Tiga maung menerjang dari belakangmu. Paling singkat tujuh detik, binatang milik musuh tidak menyerangmu.', source: 'Cerita Angling Dharma' },
  { id: 'dasendria', name: 'Dasendria', basis: 'Tradisi lisan', ajian: 11,
    text: 'Dasa berarti sepuluh, indria berarti indra. Filsafat India mengenal lima indra untuk mengetahui dan lima indra untuk bertindak. Dalam cerita, laku tirakat menyatukan kesepuluhnya menjadi satu kekuatan.',
    singkat: 'Sepuluh indra menyatu. Dunia melambat, hanya kau yang tidak.',
    play: 'Butuh tenaga penuh. Dunia melambat paling singkat enam detik, sedangkan kau tetap bergerak seperti biasa.', source: 'Cerita Angling Dharma; ajaran Samkhya tentang sepuluh indriya' },
  { id: 'saipi', name: 'Saipi Angin', basis: 'Tradisi lisan',
    text: 'Ilmu berpindah secepat angin. Para pendekar dalam cerita silat Jawa memakainya untuk menempuh jarak jauh dalam sekejap. Kami belum menemukan naskah lama yang memuatnya.',
    play: 'Selalu bersamamu. Berguling atau melesat tepat sebelum kena, dan dunia melambat sesaat.', source: 'Cerita silat Jawa; sumber tertulis lama belum kami temukan' },
  { id: 'pancasona', name: 'Pancasona', basis: 'Lakon wayang',
    text: 'Aji milik Rahwana dalam Serat Lokapala. Selama tubuhnya menyentuh bumi, ia tidak bisa mati.',
    singkat: 'Selama tubuhmu menyentuh bumi, kau bangkit lagi. Sekali saja.',
    play: 'Selalu bersamamu. Sekali dalam tiap percobaan, kau bangkit sesudah rebah.', source: 'Serat Lokapala lewat kajian Undip' },
];
export const entry = (id: string) => KITAB.find((k) => k.id === id)!;

/** Teriakan nama ajian, direkam untuk tiap penjaga. */
export const SHOUT: Record<string, string> = { aji1: 'Segara Geni!', aji2: 'Brajamusti!', aji3: 'Lembu Sekilan!', aji4: 'Gelap... Ngampar!', aji5: 'Rengkah... Gunung!', aji6: 'Halimun!', aji7: 'Mliwis Putih!', aji8: 'Lebur Saketi!', aji9: 'Ngrogoh Sukma!', aji10: 'Aji Gineng!', aji11: 'Dasendria!' };
