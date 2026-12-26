# Desain

## Gagasan

"Candra" berarti bulan di KBBI, dan "mencandrakan" berarti menggambarkan. Jadi seluruh halaman ini satu malam dengan satu bulan yang disusun dari titik data. Bulannya berpindah dari bagian ke bagian mengikuti gulir, dan tidak pernah diganti dengan bulan lain.

1. **Pembuka.** Satu titik membesar menjadi bulan, lalu bulan itu menjadi empat huruf O di kata PORTOFOLIO. Huruf lainnya beterbangan masuk, dan debu berkumpul menjadi potret Candra di depan bulan besar. Lamanya 3,5 detik, dan langsung selesai kalau pengunjung menggulir atau menekan apa pun.
2. **Matahari.** Kursor adalah sumber cahayanya, jadi fase semua bulan berubah saat kursor bergerak. Di dekat potret, titiknya menyibak dan foto aslinya terlihat. Di HP, potretnya disentuh.
3. **Orbit.** Enam karya mengorbit bulan dan berputar mengikuti gulir. Gambarnya terlihat sebelum ditekan. Orbitnya juga bisa diputar dengan ditarik, dengan daftar nama di kiri, atau dengan tombol panah.
4. **Satu karya.** Kartunya membesar menjadi satu halaman, kosong, lalu kursor bernama alat yang dipakai di proyek itu (merah) membangun isinya. Kursor memegang yang ia kerjakan: judul dan gambar membesar dari sudut yang ditarik, titik grafik jatuh saat dilewati, kalimat dan sumbu tersibak. Terakhir, kursor Candra (hitam) menarik garis batas ke tempatnya, karena batas ditentukan orang, bukan alat. Klik, gulir, atau tombol apa pun langsung menyelesaikannya. Mulai proyek kedua, geraknya 1,25 kali lebih cepat. Halaman karya adalah permukaan bulan: latar perak, teks hitam.
5. **Tentang.** Candra menatap bulannya. Fasenya mengikuti semester: 7 dari 8, jadi belum purnama.
6. **Kawah Ratu.** Bulannya berubah menjadi kabut kawah, lalu kembali menjadi titik. Candra berdiri menghadapnya, di samping kalimat tentang tujuannya. Kalimat ini penutup bagian Tentang, jadi fotonya tidak berdiri sendiri.
7. **Kontak.** Bulannya mendekat sampai permukaannya memenuhi layar. Candra yang tadi menatapnya sekarang berdiri di atasnya.

Titik merah selalu berarti hal yang harus ditemukan model: hoaks, pelanggan yang berhenti, pinjaman yang gagal bayar, harga yang naik, kiriman yang telat. Grafik di tiap proyek mula-mula tercampur, lalu setiap titik jatuh ke tempatnya di sumbu. Garisnya bisa digeser untuk melihat akibatnya.

## Kalau perangkatnya terbatas

- Pengunjung meminta gerakan dikurangi: tanpa pembuka dan orbit, karyanya tampil sebagai kisi biasa.
- WebGL tidak ada: foto aslinya yang tampil, di depan bulan polos.
- JavaScript mati: semua teks, gambar, dan tautan tetap terbaca di satu halaman.
- Satu berkas skrip gagal dimuat karena jaringan putus: isinya tetap terbaca, hanya grafiknya yang tidak ada.
- Layar yang pendek, misalnya HP mendatar: kisi biasa.

## Video acuan

Tiga video Instagram yang dipilih Candra. Yang diambil hanya gagasannya.

| Video | Yang diambil |
| --- | --- |
| [Del6TPvAR-h](https://www.instagram.com/reel/Del6TPvAR-h/) | Potret dari titik di belakang satu kata raksasa, huruf yang beterbangan masuk, debu yang bubar saat digulir, dan kalimat yang menyala kata demi kata |
| [DexTHhNTeh0](https://www.instagram.com/reel/DexTHhNTeh0/) | Karya yang berputar dalam cincin 3D dengan daftar nama di sampingnya, kartu yang membesar menjadi halaman, dan kalimat penutup raksasa |
| [DfMhyC7Ma31](https://www.instagram.com/reel/DfMhyC7Ma31/) | Halaman yang dibangun oleh kursor dengan kotak seleksi |

## Komponen dari 21st.dev

Semuanya ditulis ulang dengan CSS dan JS biasa supaya halaman ini tidak butuh React. Tidak ada kode sumber yang disalin.

| Komponen | Pembuat | Lisensi | Dipakai untuk |
| --- | --- | --- | --- |
| [Lightwell Case Orbit](https://21st.dev/@kedhareswer/components/lightwell-case-orbit) | Kedhareswer Naidu | MIT | Kartu karya yang mengorbit |
| [Index List Image Gallery](https://21st.dev/@kedhareswer/components/index-list-carousel) | Kedhareswer Naidu | MIT | Daftar nama yang memutar orbit |
| [Multiplayer Cursors](https://21st.dev/@21st/components/multi-cursor) | 21st | MIT | Kursor bernama di halaman karya |
| [3D Flashlight Portfolio](https://21st.dev/@pedro21062014/components/3d-flashlight-portfolio) | Pedro | MIT | Kursor sebagai sumber cahaya |
| [Vapor Halftone Portrait](https://21st.dev/@serafimcloud/components/vapor-halftone-portrait) | Serafim | MIT | Potret dari titik |
| [Copy email](https://21st.dev/@xevrion/components/xevrion-copy-email) | xevrion | MIT | Tombol "Salin" yang membalik huruf alamat |
| [Number Flow](https://21st.dev/@barvian/components/number-flow) | Maxwell Barvian | MIT | Angka hasil yang bergulir |

## Bulan dan titik

Permukaan bulannya dihitung dari letak laut dan kawah yang sebenarnya (`alat/bulan.py`), tanpa gambar dari luar. Cahayanya memakai hukum Lommel-Seeliger, sebab itu bulan purnamanya terang merata sampai ke tepi seperti bulan asli. Titiknya disebar mengikuti terang gambar (`alat/tebar.py`): makin terang, makin rapat.

## Warna

| Nama | Nilai | Dipakai untuk |
| --- | --- | --- |
| Malam | `#000000` | Latar, dan titik biasa di halaman karya |
| Perak | `#e6e8ec` | Teks di malam, latar halaman karya |
| Abu | `#8f97a7` | Teks pendamping |
| Bayang | `#1b2130` | Sisi bulan yang gelap |
| Merah | `#c9300f` | Hanya untuk yang harus ditemukan model dan kursor yang bekerja |

Hitam dan merah tetap bisa dibedakan oleh pengunjung yang buta warna, dan setiap grafik punya keterangan serta kalimat hasilnya.

## Huruf

[Gantari](https://github.com/Lafontype/Gantari), lisensi OFL 1.1, ditanam di `huruf/`. Hurufnya buatan perancang Indonesia, dan huruf O-nya hampir bulat penuh sehingga bisa diganti dengan bulan.

Perangkat yang meminta gerakan dikurangi (di Android: "Hapus animasi") mendapat versi diam, dengan tombol "Nyalakan animasi" di pembuka. Pilihannya diingat di peramban itu.
