# Portofolio Candra

Halaman statis (HTML, CSS, JS), tanpa proses build dan tanpa pustaka luar.

## Melihatnya di laptop

- Cepat: klik dua kali `index.html`.
- Lebih mirip hosting asli: di folder ini jalankan `py -m http.server 8000`, lalu buka http://localhost:8000.

## Menambah karya baru

Cara ini bisa dipakai untuk proyek apa pun, cukup dengan gambar:

1. Simpan dua gambar di folder `karya/`: layar laptop 1440 x 880 dan layar HP 640 x 1047. Di HP, halaman karyanya hanya menampilkan gambar HP.
2. Di `index.html`, salin satu `<li>` di daftar Website, tempel di bawahnya, lalu ganti `href="#nama"`, gambar, nama, dan kalimatnya. Ini kartu yang mengorbit bulan.
3. Salin seluruh `<article class="karya web" id="yolan">`, tempel di bawahnya, lalu ganti `id`-nya menjadi `nama`. Ganti juga judul, teks, tautan, dan gambarnya. Isi `data-alat` dengan tiga alat yang dipakai, karena itu nama kursor yang membangun judul, gambar laptop, dan gambar HP-nya. Untuk proyek data isinya empat: pembangun judul, grafik, kalimat hasil, dan sumbu.

Urutan `<article>` harus sama dengan urutan `<li>`. Letak kartu di orbit, panjang gulirannya, tombol "Lanjut ke", dan alamat seperti `candraasmarul.github.io/#nama` dibuat otomatis.

Supaya sebuah proyek data punya grafik titiknya sendiri:

1. Tambahkan datanya di `alat/siapkan_data.py`, lalu jalankan skrip itu.
2. Tulis aturan kalimatnya di `HASIL` di `situs.js`. Namanya sama dengan `id`-nya.
3. Salin `<li>` dan `<article>`-nya dari proyek `kredit`. Gambar kartunya 960 x 600, cukup potongan layar dari halaman karyanya.

Perubahan langsung tayang setelah di-push ke `main`. Kalau berkas `.css`, `.js`, atau `foto/bagikan.jpg` ikut berubah, naikkan angka di belakang `?v=` pada nama berkasnya di `index.html`, supaya browser pengunjung dan aplikasi pesan tidak memakai berkas lama yang masih tersimpan.

## Setelah naik semester

Bulan di bagian Tentang mengikuti semester. Di `index.html`, di bagian `id="tentang"`:

1. Ganti `data-semester="7"` menjadi `8`. Bulannya menjadi purnama.
2. Hapus `class="nanti"` di bulan kecil terakhir.
3. Ganti judul "Belum purnama" dan kalimat "Saya di semester 7 dari 8".

## Yang diubah kalau datanya berubah

| Data | Tempatnya |
| --- | --- |
| Email, LinkedIn, GitHub, Instagram | `#kontak` di `index.html`, lalu `candra.vcf`. Tautan profil juga ada di baris `ld+json` di kepala `index.html` |
| Status dan pendidikan (misalnya setelah lulus) | `index.html`: cari "Mahasiswa Teknik Informatika" dan "tingkat akhir". Lalu baris `TITLE` di `candra.vcf` dan gambar `foto/bagikan.jpg` |
| Warna | Baris `:root` di `gaya.css` |
| Foto | Siapkan foto dan topengnya (putih = orang), lalu jalankan `alat/siapkan_foto.py`. Foto pembuka harus persegi 1440 x 1440 dan dilanjutkan dengan `alat/siapkan_titik.py`. Cara pakainya tertulis di awal tiap berkas |

Skrip di `alat/` memakai Python dengan numpy, pandas, scipy, dan Pillow.

## Kalau alamat websitenya berganti

Alamat sekarang: https://candraasmarul.github.io/

1. Cari alamat lama di `index.html` dan `candra.vcf`, lalu ganti semuanya.
2. Buat ulang `foto/qr.svg`: `pip install segno`, lalu `segno "https://alamat-baru/" --error m --border 0 -o foto/qr.svg`.

## Isi folder

- `langit.js` menggambar bulan dan potret dari titik (WebGL). `situs.js` mengatur sisanya: pembuka, orbit, halaman karya, dan grafik.
- `titik-data.js` berisi letak 24.000 titik. Berkas ini dibuat oleh `alat/siapkan_titik.py`.
- `data.js` berisi titik grafik dan hasil hitungan tiap ambang. Berkas ini dibuat oleh `alat/siapkan_data.py` dari data kelima proyek, jadi jangan diubah dengan tangan. Skrip itu berhenti sendiri kalau angkanya tidak cocok dengan hasil di proyek.
- `foto/depan.webp`, `foto/samping.webp`, `foto/kawah.webp`, dan `foto/kontak.webp` adalah foto Candra yang dipotong dari latarnya. Selain foto pembuka, semuanya dibuat hitam putih. `foto/kabut.webp` adalah kabut di belakangnya pada foto Kawah Ratu. Wajah dan badannya tidak diubah.
- `foto/bagikan.jpg` adalah gambar yang muncul saat tautan website dikirim lewat WhatsApp atau LinkedIn.
- `karya/` berisi gambar kartu. Gambar kedua website diambil 22 Desember 2026. Ambil ulang kalau tampilan websitenya berubah.
- `dashboard/` adalah salinan dashboard dari proyek `penjualan-ecommerce`, ditambah tautan kembali ke halaman ini.
- `DESIGN.md` berisi alasan desain, video acuan, dan kredit komponen.
