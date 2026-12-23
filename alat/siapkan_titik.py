"""Buat titik-data.js: potret Candra di depan bulan, disusun dari titik.

Pakai: python alat/siapkan_titik.py foto.png orang.png
  foto.png  : foto persegi (1440 x 1440)
  orang.png : topeng orangnya, putih = orang. Hanya untuk menentukan tempat titik, fotonya sendiri tidak diubah.

Satuannya satuan foto. Kanvasnya 2000 x 1500, mulai dari (-280, -60).
Tiap titik 3 byte: x 11 bit, y 11 bit, terang 2 bit.
"""
import sys, io, base64, json, pathlib
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, distance_transform_edt
from bulan import bulan
from tebar import tebar

X0, Y0, W, H, S = -280, -60, 2000, 1500, .5
BX, BY, BR = 975, 500, 540                     # letak dan jari-jari bulan
N_BULAN, N_ORANG = 13000, 11000
w, h, n = int(W*S), int(H*S), int(1440*S)

def tempel(berkas):
    k = np.zeros((h, w)); a = np.asarray(Image.open(berkas).convert('L').resize((n, n), Image.LANCZOS), float)/255
    x, y = int(-X0*S), int(-Y0*S); k[y:y+n, x:x+n] = a[:h-y]; return k

L, M = tempel(sys.argv[1]), tempel(sys.argv[2])
tegas = np.clip(L + 1.5*(L - gaussian_filter(L, 9)), 0, 1)                 # mata, senyum, dan lipatan lebih tegas
y = np.mgrid[0:h, 0:w][0]/S + Y0
orang = np.clip((tegas - .13)/.6, 0, 1)**1.25*M*(M > .5)*np.clip((1300 - y)/260, 0, 1)

A, ada, _ = bulan(int(2*BR*S)); q = A.shape[0]
penuh = np.zeros((h, w)); x0, y0 = int((BX-BR-X0)*S), int((BY-BR-Y0)*S); a0 = max(-y0, 0)
penuh[y0+a0:y0+q, x0:x0+q] = (np.clip((A - .4)/.6, 0, 1)**1.5*.9 + .1*ada)[a0:]
celah = np.clip((distance_transform_edt(M < .5)/S - 5)/7, 0, 1)            # celah gelap di sekeliling orang
tampak, lubang = penuh*celah, penuh*(1 - celah)

def titik(peta, banyak, benih): return tebar(peta, banyak, benih=benih)
B = titik(tampak, N_BULAN, 1)
O = titik(orang, N_ORANG, 2)
I = titik(lubang, round(N_BULAN*lubang.sum()/tampak.sum()), 3)              # mengisi bulan saat orangnya bubar

def hilbert(P, b=9):                                                        # titik yang berdekatan mendapat nomor berdekatan
    x, y = (np.clip(P, 0, None)/max(w, h)*(1 << b)).astype(int).T; d = np.zeros(len(P), int); s = 1 << b-1
    while s:
        rx, ry = (x & s) > 0, (y & s) > 0; d += s*s*((3*rx) ^ ry)
        balik = ~ry & rx; x, y = np.where(balik, s-1-(x & s-1), x & s-1), np.where(balik, s-1-(y & s-1), y & s-1)
        x, y = np.where(~ry, y, x), np.where(~ry, x, y); s >>= 1
    return d
assert len(I) < len(O)
pilih = np.random.default_rng(4).permutation(len(O)); isi, debu = O[pilih[:len(I)]], O[pilih[len(I):]]
isi, I = isi[np.argsort(hilbert(isi))], I[np.argsort(hilbert(I))]

def nilai(peta, P): return peta[np.clip(P[:, 1].astype(int), 0, h-1), np.clip(P[:, 0].astype(int), 0, w-1)]
def tingkat(v): return np.digitize(v, [.3, .5, .72])                        # 0 sampai 3
def bungkus(P, t):
    x, y = np.round(P[:, 0]/S).astype(np.uint32), np.round(P[:, 1]/S).astype(np.uint32)
    assert x.max() < 2048 and y.max() < 2048
    v = x << 13 | y << 2 | t.astype(np.uint32)
    return base64.b64encode(np.stack([v >> 16, v >> 8 & 255, v & 255], -1).astype(np.uint8).tobytes()).decode()

semua = np.concatenate([B, isi, debu]); terang = np.concatenate([tingkat(nilai(penuh, B)), tingkat(nilai(orang, isi)), tingkat(nilai(orang, debu))])
kecil = io.BytesIO(); Image.fromarray((np.clip(bulan(192)[0], 0, 1)*255).astype(np.uint8)).save(kecil, 'WEBP', quality=72)
hasil = {'kotak': [X0, Y0], 'cakram': [BX, BY, BR], 'bulan': len(B), 'isi': len(I), 'titik': bungkus(semua, terang), 'lubang': bungkus(I, tingkat(nilai(penuh, I))),
         'muka': 'data:image/webp;base64,' + base64.b64encode(kecil.getvalue()).decode()}
tujuan = pathlib.Path(__file__).resolve().parent.parent/'titik-data.js'
tujuan.write_text('window.TITIK=' + json.dumps(hasil, separators=(',', ':')) + ';\n')
print(len(B), 'bulan', len(isi), 'isi', len(debu), 'debu; total', len(semua), '|', tujuan.stat().st_size, 'byte, muka', len(hasil['muka']))
