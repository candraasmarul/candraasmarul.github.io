"""Potong orang dari latarnya untuk halaman pembuka, bagian Tentang, foto Kawah Ratu, dan bagian Kontak.

Pakai: python alat/siapkan_foto.py depan|samping|kontak|kawah foto.png topeng.png
Fotonya hanya dipotong dan dikecilkan. Selain foto pembuka, semuanya dibuat hitam putih.
kawah juga menghasilkan kabut.webp: lingkaran latar di belakangnya, tanpa pendaki lain yang ada di bawahnya.
"""
import sys, pathlib
import numpy as np
from PIL import Image

FOTO = pathlib.Path(__file__).resolve().parent.parent/'foto'

def potong(foto, topeng, abu=False):
    a = Image.open(foto).convert('L' if abu else 'RGB').convert('RGB'); m = Image.open(topeng).convert('L').resize(a.size, Image.LANCZOS)
    m = Image.fromarray((np.clip((np.asarray(m, float) - 20)/215, 0, 1)*255).astype(np.uint8))      # tepinya sedikit ditarik ke dalam supaya latar lama tidak ikut
    a.putalpha(m); return a

nama = sys.argv[1]
if nama == 'kawah': Image.open(sys.argv[2]).convert('L').crop((192, 0, 904, 712)).save(FOTO/'kabut.webp', quality=80, method=6)
foto = potong(*sys.argv[2:4], abu=nama != 'depan')
if nama != 'depan': foto = foto.crop(foto.getchannel('A').point(lambda v: 255*(v > 40)).getbbox())
print(nama, foto.size); foto.save(FOTO/f'{nama}.webp', quality=82, alpha_quality=80, method=6)
