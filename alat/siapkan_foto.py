"""Potong orang dari latarnya untuk halaman pembuka dan bagian Tentang.

Pakai: python alat/siapkan_foto.py depan.png topeng-depan.png samping.png topeng-samping.png
Fotonya hanya dipotong dan dikecilkan. Foto samping dibuat hitam putih.
"""
import sys, pathlib
import numpy as np
from PIL import Image

FOTO = pathlib.Path(__file__).resolve().parent.parent/'foto'

def potong(foto, topeng, abu=False):
    a = Image.open(foto).convert('L' if abu else 'RGB').convert('RGB'); m = Image.open(topeng).convert('L').resize(a.size, Image.LANCZOS)
    m = Image.fromarray((np.clip((np.asarray(m, float) - 20)/215, 0, 1)*255).astype(np.uint8))      # tepinya sedikit ditarik ke dalam supaya latar lama tidak ikut
    a.putalpha(m); return a

depan = potong(sys.argv[1], sys.argv[2]); depan.save(FOTO/'depan.webp', quality=82, alpha_quality=80, method=6)
samping = potong(sys.argv[3], sys.argv[4], abu=True); k = samping.getchannel('A').point(lambda v: 255*(v > 40)).getbbox()
samping = samping.crop(k); print('samping', k, samping.size); samping.save(FOTO/'samping.webp', quality=80, alpha_quality=80, method=6)
