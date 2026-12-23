# Desain

## Gagasan

Satu gulungan film. Bingkai pertamanya adalah foto Candra, bingkai berikutnya adalah karyanya, dan bingkai terakhir masih kosong untuk proyek selanjutnya.

1. **Pembuka.** Foto terbentuk dari kotak-kotak, dan huruf PORTOFOLIO beterbangan satu per satu ke langit di belakang gunung. Kotaknya tidak acak: yang isinya paling beragam dibelah lebih dulu, ukuran yang sama dengan yang dipakai pohon regresi untuk memilih belahan. Selesai dalam tiga detik, dan langsung selesai kalau pengunjung menggulir atau menekan apa pun.
2. **Kamera mundur.** Saat halaman digulir, foto itu mengecil dan ternyata satu bingkai di pita film. Di HP pitanya tegak, mengikuti arah gulir.
3. **Pita film.** Setiap karya terlihat gambarnya sebelum ditekan. Bingkai di tengah berwarna penuh, yang lain redup. Pita proyek data biru dan pita website hijau, disambung dengan selotip.
4. **Satu karya.** Bingkai yang ditekan membesar menjadi satu halaman, dan saat ditutup kembali ke tempatnya di pita.

Tiap bingkai proyek data memuat pertanyaan yang dijawab modelnya (Hoaks? Pergi? Macet? Telat?), di belakang gunung yang bentuknya dibuat dari data proyek itu. Titik terang adalah yang harus ditemukan model, dan di halaman karyanya garisnya bisa digeser untuk melihat akibatnya. Susunannya sengaja sama dengan foto pembuka: tulisan besar di belakang gunung.

Karena fotonya berlatar gunung berapi yang puncaknya rata, hurufnya memakai Geologica dengan sumbu ketajaman penuh.

Kalau pengunjung meminta gerakan dikurangi, atau JavaScript mati, semuanya tetap terbaca: fotonya langsung jadi dan pitanya digulir biasa.

## Gambar sumber

- Pita film: demo [Filmstrip Gallery](https://21st.dev/@n1m4mz/components/filmstrip-gallery). Yang diambil adalah pita penuh lubang, bingkai tengah yang menyala, dan tombol geser di kanan bawah.
- Pembuka: demo [Classical Statue Portfolio Preloader](https://21st.dev/@kedhareswer/components/old-masters-preloader) untuk satu kata besar di belakang sosok, dan [Typography Portfolio Preloader](https://21st.dev/@kedhareswer/components/type-remix-preloader) untuk huruf yang datang satu per satu lalu mundur menjadi kumpulan karya.
- Tulisan di langit foto: Postevand, lewat https://godly.website.

## Komponen dari 21st.dev

Semuanya ditulis ulang dengan CSS dan JS biasa supaya halaman ini tidak butuh React. Tidak ada kode sumber yang disalin.

| Komponen | Pembuat | Lisensi | Dipakai untuk |
| --- | --- | --- | --- |
| [Filmstrip Gallery](https://21st.dev/@n1m4mz/components/filmstrip-gallery) | NIMA MZ | MIT | Pita film |
| [Mosaic Pullback Grid](https://21st.dev/@systra-tools/components/mosaic-pullback-grid) | Systra Tools | MIT | Foto pembuka yang mundur menjadi satu bingkai |
| [Classical Statue Portfolio Preloader](https://21st.dev/@kedhareswer/components/old-masters-preloader) dan [Typography Portfolio Preloader](https://21st.dev/@kedhareswer/components/type-remix-preloader) | Kedhareswer Naidu | MIT | Pembuka |
| [Pixel Image](https://21st.dev/@dillionverma/components/pixel-image) | Dillion Verma | Tidak dicantumkan, jadi hanya idenya | Foto dari kotak-kotak |
| [Mountain Footer with Dithered Ridges](https://21st.dev/@kedhareswer/components/ridgeline-dither-footer) | Kedhareswer Naidu | MIT | Gunung data dan kartu nama |
| [Copy email](https://21st.dev/@xevrion/components/xevrion-copy-email) | xevrion | MIT | Tombol "Salin" yang membalik huruf alamat |
| [Number Flow](https://21st.dev/@barvian/components/number-flow) | Maxwell Barvian | MIT | Angka hasil yang bergulir |

## Warna

Semua diambil dari foto: kabut `#d9dfe2`, lampu `#ffe7ab`, empat biru gunung `#4d7096`, `#3f618b`, `#2b4a76`, `#1b335e`, tinta `#0f2144`, hutan `#13302c`, putih `#f6f9f9`.

## Huruf

Geologica, lisensi OFL 1.1, ditanam di `huruf/geologica.css`. Hanya huruf Latin, sumbu tebal dan ketajaman.
