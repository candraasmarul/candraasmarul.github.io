"""Urutan membelah foto untuk animasi pembuka. Jalankan dari folder website: py alat/siapkan_foto.py

Foto dimulai sebagai satu kotak. Setiap langkah membelah kotak yang isinya paling beragam
(jumlah kuadrat selisih warna dari rata-ratanya paling besar) menjadi empat kotak yang sama besar.
Pohon regresi memilih belahan dengan ukuran yang sama. Hasilnya ditulis ke piksel.js."""
import base64
import heapq
from pathlib import Path

import numpy as np
from PIL import Image

LEBAR, BELAHAN = 256, 3500
akar = Path(__file__).resolve().parent.parent
foto = Image.open(akar / "foto/depan-1440.webp").convert("RGB").resize((LEBAR, LEBAR), Image.BOX)
piksel = np.asarray(foto, float)

# Tabel jumlah kumulatif, supaya keragaman kotak mana pun dihitung sekali baca
nol = lambda a: np.pad(a.cumsum(0).cumsum(1), ((1, 0), (1, 0), (0, 0)))
S, S2 = nol(piksel), nol(piksel**2)


def beragam(tingkat, x, y):
    """Jumlah kuadrat selisih warna di kotak (x, y) saat foto dibagi 2^tingkat x 2^tingkat."""
    s = LEBAR >> tingkat
    a, b, c, d = y * s, y * s + s, x * s, x * s + s
    jumlah = lambda T: T[b, d] - T[a, d] - T[b, c] + T[a, c]
    return float((jumlah(S2) - jumlah(S) ** 2 / s**2).sum())


antre, urutan = [(-beragam(0, 0, 0), 0, 0, 0)], []
while len(urutan) < BELAHAN:
    _, t, x, y = heapq.heappop(antre)
    urutan.append((4**t - 1) // 3 + (y << t) + x)   # nomor kotak: semua tingkat di atasnya dulu, lalu baris, lalu kolom
    if t < 7:
        for i in range(4):
            anak = t + 1, 2 * x + i % 2, 2 * y + i // 2
            heapq.heappush(antre, (-beragam(*anak), *anak))

assert urutan[0] == 0 and len(set(urutan)) == BELAHAN
isi = base64.b64encode(np.array(urutan, "<u2").tobytes()).decode()
(akar / "piksel.js").write_text(f'/* Dibuat oleh alat/siapkan_foto.py. Urutan membelah foto pembuka. */\nwindow.BELAH="{isi}";\n')
print(BELAHAN, "belahan,", 1 + 3 * BELAHAN, "kotak,", (akar / "piksel.js").stat().st_size, "byte")
