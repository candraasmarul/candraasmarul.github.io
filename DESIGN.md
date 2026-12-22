# Desain

## Gagasan

Layar pertama adalah kartu nama berukuran 90 x 55 mm yang bisa dibalik. Gunung di fotonya lalu diteruskan ke bagian proyek: empat gunung yang bentuknya dibuat dari data empat proyek. Titik terang adalah yang harus ditemukan model, dan garisnya bisa digeser untuk melihat akibatnya.

Karena fotonya berlatar gunung berapi yang puncaknya rata, hurufnya memakai Geologica dengan sumbu ketajaman penuh. Huruf A-nya punya puncak rata yang sama.

## Gambar sumber

- Sisi depan kartu: Postevand, lewat https://godly.website. Yang diambil adalah satu foto langit dengan satu kata selebar layar.
- Gunung data dan sisi belakang kartu: demo "Mountain Footer with Dithered Ridges" di 21st.dev. Yang diambil adalah lapisan gunung yang makin jauh makin berkabut, dengan tekstur titik.

## Komponen dari 21st.dev

Semuanya ditulis ulang dengan CSS dan JS biasa supaya halaman ini tidak butuh React. Tidak ada kode sumber yang disalin.

| Komponen | Pembuat | Lisensi | Dipakai untuk |
| --- | --- | --- | --- |
| [3D Flip Card](https://21st.dev/@shadcnspace/components/card-14) | ShadcnSpace | Gratis, termasuk komersial | Kartu yang berbalik |
| [Optimized Tilt Card](https://21st.dev/@sh20raj/components/optimized-tilt-card) | Shaswat Raj | MIT | Kartu sedikit miring mengikuti kursor |
| [Team Lanyard Rail](https://21st.dev/@dhxwhy/components/team-lanyard-rail) | DHxWhy | MIT | Susunan kartu identitas: foto, nama, tujuan, kontak di baliknya |
| [Mountain Footer with Dithered Ridges](https://21st.dev/@kedhareswer/components/ridgeline-dither-footer) | Kedhareswer Naidu | MIT | Gunung data dan sisi belakang kartu |
| [Copy email](https://21st.dev/@xevrion/components/xevrion-copy-email) | xevrion | MIT | Tombol "Salin" yang membalik huruf alamat |
| [Number Flow](https://21st.dev/@barvian/components/number-flow) | Maxwell Barvian | MIT | Angka hasil yang bergulir |

## Warna

Semua diambil dari foto: kabut `#d9dfe2`, lampu `#ffe7ab`, empat biru gunung `#4d7096`, `#3f618b`, `#2b4a76`, `#1b335e`, tinta `#0f2144`, hutan `#13302c`, putih `#f6f9f9`. Teks putih di biru paling muda punya kontras 4,9 banding 1.

## Huruf

Geologica, lisensi OFL 1.1, ditanam di `huruf/geologica.css`. Hanya huruf Latin, sumbu tebal dan ketajaman.
