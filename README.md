# Website perkenalan Candra

Kartu nama digital untuk perusahaan. Halaman statis (HTML, CSS, JS), tanpa proses build dan tanpa pustaka luar.

## Melihatnya di laptop

- Cepat: klik dua kali `index.html`.
- Lebih mirip hosting asli: di folder ini jalankan `py -m http.server 8000`, lalu buka http://localhost:8000. Tombol "Salin" hanya muncul lewat cara ini atau di https.

## Yang diubah kalau datanya berubah

| Data | Tempatnya |
| --- | --- |
| Email, WhatsApp, LinkedIn, GitHub, Instagram | Tiga tempat: sisi belakang kartu dan bagian `#kontak` di `index.html`, lalu `candra.vcf` |
| Semester dan pendidikan | Bagian `#tentang` di `index.html` |
| Isi proyek | `article.gunung` di `index.html` |
| Warna | Baris `:root` di `gaya.css` |

## Kalau alamat websitenya berganti

Alamat sekarang: https://candraasmarul.github.io/

1. Cari alamat lama di `index.html` dan `candra.vcf`, lalu ganti semuanya.
2. Buat ulang `foto/qr.svg`: `pip install segno`, lalu `segno "https://alamat-baru/" --error m --dark "#0f2144" --light "#f6f9f9" --border 0 -o foto/qr.svg`.

## Isi folder

- `gunung.js` berisi bentuk gunung, titik, dan hasil hitungan tiap ambang. Berkas ini dibuat oleh `alat/siapkan_data.py` dari data keempat proyek, jadi jangan diubah dengan tangan. Skrip itu berhenti sendiri kalau angkanya tidak cocok dengan hasil di proyek.
- `foto/langit.webp` adalah bentuk langit di foto. Nama besar hanya digambar di sana, sehingga gunung, awan, dan pohon tampak di depannya. Fotonya sendiri hanya dipotong dan diubah ukurannya.
- `foto/bagikan.jpg` adalah gambar yang muncul saat tautan website dikirim lewat WhatsApp atau LinkedIn.
- `dashboard/` adalah salinan dashboard dari proyek `penjualan-ecommerce`, ditambah tautan kembali ke halaman ini.
- `DESIGN.md` berisi alasan desain, gambar sumber, dan kredit komponen.
