# Portofolio Candra

Halaman statis (HTML, CSS, JS), tanpa proses build dan tanpa pustaka luar.

## Melihatnya di laptop

- Cepat: klik dua kali `index.html`.
- Lebih mirip hosting asli: di folder ini jalankan `py -m http.server 8000`, lalu buka http://localhost:8000.

## Menambah karya baru

Cara ini bisa dipakai untuk proyek apa pun, cukup dengan gambar:

1. Simpan dua gambar di folder `karya/`: layar laptop 1440 x 880 dan layar HP 640 x 1047. Di HP, halaman karyanya hanya menampilkan gambar HP.
2. Di `index.html`, salin satu `<li class="bingkai web">` di pita film, tempel di bawahnya (di atas `bingkai kosong`), lalu ganti `href="#nama"`, gambar, nama, dan kalimatnya. Ini kotak yang terlihat sebelum ditekan.
3. Salin seluruh `<article class="karya web" id="yolan">`, tempel di bawahnya, lalu ganti `id`-nya menjadi `nama`. Ganti juga judul, teks, tautan, dan gambarnya. Ini halaman yang terbuka setelah ditekan.

Urutan `<article>` harus sama dengan urutan bingkainya. Nomor di atas bingkai, tombol "Lanjut ke", panjang gulungan film, dan alamat seperti `candraasmarul.github.io/#nama` dibuat otomatis.

Kelas `web` berarti kategori Website, pitanya hijau. Tanpa kelas itu, karyanya masuk kategori Proyek data, pitanya biru, dan tempatnya di atas bingkai website yang pertama.

Supaya sebuah proyek data punya gunungnya sendiri:

1. Tambahkan datanya di `alat/siapkan_data.py`, lalu jalankan skrip itu.
2. Tulis aturan kalimatnya di `HASIL` di `situs.js`, dan warna langitnya di `gaya.css` di dekat `#kredit{--langit`. Namanya sama dengan `id`-nya.
3. Salin `<article>`-nya dari `id="kredit"`. Gambar bingkainya cukup screenshot 1280 x 800 dari gunung itu.

Perubahan langsung tayang setelah di-push ke `main`. Kalau `gaya.css` atau `situs.js` ikut berubah, naikkan angka di belakang `?v=` pada nama berkasnya di `index.html`, supaya browser pengunjung tidak memakai berkas lama yang masih tersimpan.

## Yang diubah kalau datanya berubah

| Data | Tempatnya |
| --- | --- |
| Email, WhatsApp, LinkedIn, GitHub, Instagram | `#kontak` di `index.html`, lalu `candra.vcf`. Tautan profil juga ada di baris `ld+json` di kepala `index.html` |
| Status dan pendidikan (misalnya setelah lulus) | `index.html`: cari "Mahasiswa Teknik Informatika" dan "tingkat akhir". Lalu baris `TITLE` di `candra.vcf` dan gambar `foto/bagikan.jpg` |
| Warna | Baris `:root` di `gaya.css` |
| Foto pembuka | Ganti `foto/depan-1440.webp`, jalankan `alat/siapkan_foto.py`, lalu buat ulang topeng langitnya (`foto/langit.webp`: bagian langit tidak tembus pandang, sisanya tembus pandang) |

## Kalau alamat websitenya berganti

Alamat sekarang: https://candraasmarul.github.io/

1. Cari alamat lama di `index.html` dan `candra.vcf`, lalu ganti semuanya.
2. Buat ulang `foto/qr.svg`: `pip install segno`, lalu `segno "https://alamat-baru/" --error m --dark "#0f2144" --light "#f6f9f9" --border 0 -o foto/qr.svg`.

## Isi folder

- `piksel.js` berisi urutan membelah foto untuk animasi pembuka. Berkas ini dibuat oleh `alat/siapkan_foto.py`.
- `gunung.js` berisi bentuk gunung, titik, dan hasil hitungan tiap ambang. Berkas ini dibuat oleh `alat/siapkan_data.py` dari data keempat proyek, jadi jangan diubah dengan tangan. Skrip itu berhenti sendiri kalau angkanya tidak cocok dengan hasil di proyek.
- `foto/langit.webp` adalah bentuk langit di foto. Tulisan PORTOFOLIO hanya digambar di sana, sehingga gunung, awan, dan pohon tampak di depannya. Fotonya sendiri hanya dipotong dan diubah ukurannya.
- `foto/bagikan.jpg` adalah gambar yang muncul saat tautan website dikirim lewat WhatsApp atau LinkedIn.
- `karya/` berisi gambar bingkai. Gambar kedua website diambil 22 Desember 2026. Ambil ulang kalau tampilan websitenya berubah.
- `dashboard/` adalah salinan dashboard dari proyek `penjualan-ecommerce`, ditambah tautan kembali ke halaman ini.
- `DESIGN.md` berisi alasan desain, gambar sumber, dan kredit komponen.
