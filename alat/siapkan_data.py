"""Ubah data lima proyek menjadi data.js: titik di grafik dan hasil tiap ambang.

Jalankan: python alat/siapkan_data.py <folder data>
Folder data berisi: uji_luar_indobert.csv, skor_risiko_pelanggan_uji.csv, Telco-Customer-Churn.csv,
oot.csv (skor, gagal_bayar, uang_bersih, loan_amnt pinjaman 2015), data_dashboard.csv,
cek-harga-pangan/ (salinan repo cek-harga-pangan: harga.py dan data/harga.csv.gz).
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

DATA = Path(sys.argv[1])
KELUARAN = Path(__file__).parent.parent / 'data.js'
acak = np.random.default_rng(42)


def titik(nilai, merah, awal, akhir, sel=1000, tiap=1):
    """Tiap titik: nomor selnya di sumbu yang dibagi menjadi sejumlah sel. Skor dan pekan memakai satu sel tiap nilai bulat.
    tiap: satu titik mewakili sekian baris. Barisnya diurutkan lalu diambil tiap sekian, jadi bentuk sebarannya tetap."""
    x = np.clip((np.asarray(nilai, float) - awal) * sel / (akhir - awal), 0, sel - 1).astype(int)   # dikali dulu, supaya nilai bulat tidak turun satu karena pembulatan
    t = np.asarray(merah).astype(bool)
    return {'hitam': np.sort(x[~t])[tiap // 2::tiap].tolist(), 'merah': np.sort(x[t])[tiap // 2::tiap].tolist()}


hasil = {}

# 1. Hoaks: 1.000 teks 2024-2026, sumbu = log-odds tebakan IndoBERT supaya dua kelompok tidak menumpuk di tepi.
h = pd.read_csv(DATA / 'uji_luar_indobert.csv')
h = h[h['uji'].str.startswith('A.')]
p = h['peluang_hoaks']
logodds = np.log(p / (1 - p))
# Peluang di berkasnya dibulatkan 4 angka, jadi titik disebar di dalam rentang pembulatan itu supaya tidak berbaris.
q = p + acak.uniform(-5e-5, 5e-5, len(p))
sebar = np.log(q / (1 - q))
salah = int((h['IndoBERT'] != h['label']).sum())
assert (len(h), salah) == (1000, 47)
hoaks = h['label'] == 1


def tebak(batas):
    sebut = logodds >= batas
    return [int((sebut == hoaks).sum()), int((~sebut & hoaks).sum()), int((sebut & ~hoaks).sum())]


assert tebak(0) == [953, 25, 22]
hasil['hoaks'] = {**titik(sebar, hoaks, -9.5, 9.5),
                  'ambang': {f'{a:g}': tebak(a) for a in np.arange(-8, 8.01, 0.25)}}

# 2. Churn: 1.409 pelanggan uji. Hitungan uangnya sama dengan notebook: $5 + gratis 1 bulan, sukses 30%, nilai 12 bulan.
c = pd.read_csv(DATA / 'skor_risiko_pelanggan_uji.csv').merge(
    pd.read_csv(DATA / 'Telco-Customer-Churn.csv')[['customerID', 'Churn', 'MonthlyCharges']])
berhenti = c['Churn'] == 'Yes'


def kampanye(ambang):
    hubungi = c['peluang_churn'] >= ambang / 100
    manfaat = ((hubungi & berhenti) * 0.3 * 12 * c['MonthlyCharges']).sum() - (hubungi * (c['MonthlyCharges'] + 5)).sum()
    return [int(hubungi.sum()), int((hubungi & berhenti).sum()), round(float(manfaat))]


assert kampanye(30) == [543, 288, 34536]
hasil['churn'] = {**titik(c['peluang_churn'], berhenti, 0, 1),
                  'ambang': {a: kampanye(a) for a in range(2, 86)}, 'jumlah': len(c), 'berhenti': int(berhenti.sum())}

# 3. Kredit: 50.000 pinjaman 2015, 1 titik = 25 pinjaman. Laba setelah biaya 5% dari pokok, sama dengan notebook.
k = pd.read_csv(DATA / 'oot.csv')
laba = k['uang_bersih'] - 0.05 * k['loan_amnt']


def setujui(skor):
    ya = k['skor'] >= skor
    return [round(float(1 - ya.mean()), 5), round(float(k.loc[ya, 'gagal_bayar'].mean()), 5), round(float(laba[ya].sum() / 1e6), 2)]


assert setujui(526) == [0.13008, 0.12649, 10.96]
hasil['kredit'] = {**titik(k['skor'], k['gagal_bayar'], 400, 770, 370, 25),
                   'ambang': {int(s): setujui(s) for s in range(430, 651, 2)}, 'semua': setujui(0)}

# 4. Penjualan: 96.202 pesanan, 1 titik = 50 pesanan, sumbu = pekan.
o = pd.read_csv(DATA / 'data_dashboard.csv', parse_dates=['tanggal_beli'])
assert (len(o), int(o['telat'].sum())) == (96202, 6530)
nomor = (o['tanggal_beli'] - pd.Timestamp('2017-01-02')).dt.days // 7   # pekan ke-0 mulai Senin, 2 Januari 2017
pekan = o.groupby(nomor).agg(n=('telat', 'size'), telat=('telat', 'sum'))
assert pekan.loc[46].tolist() == [2915, 503]
hasil['penjualan'] = {**titik(nomor, o['telat'], 0, 87, 87, 50),
                      'pekan': [[int(a), int(b)] for a, b in pekan.reindex(range(87), fill_value=0).to_numpy()]}

# 5. Harga pangan: bawang merah, 21 bulan uji mundur, 1 titik = satu kota di satu bulan.
# Sumbu = urutan kota di bulan itu, paling kanan yang harganya paling jauh di bawah harga biasa.
sys.path.insert(0, str(DATA / 'cek-harga-pangan'))
import harga as pangan
g = pd.read_csv(DATA / 'cek-harga-pangan' / 'data' / 'harga.csv.gz')
g['bulan'] = pd.PeriodIndex(g['bulan'], freq='M')
u = pangan.uji_mundur(pangan.tabel(g, 'bawang merah'))
urutan = u.groupby('bulan')['posisi'].rank(method='first').astype(int)
KOTA = int(urutan.max())


def tandai(n):
    ya = urutan <= n
    return [int(ya.sum()), int(u.loc[ya, 'naik'].sum())]


assert (len(u), u['bulan'].nunique(), KOTA, tandai(20)) == (2231, 21, 111, [420, 191])
assert round(u.groupby('bulan')['naik'].mean().mean(), 2) == 0.27
hasil['harga'] = {**titik(KOTA - urutan, u['naik'], 0, KOTA, KOTA), 'tanda': [tandai(n) for n in range(KOTA + 1)]}

x = np.arange(370) + 400
assert titik(x, x < 0, 400, 770, 370)['hitam'] == list(range(370))   # tiap skor masuk selnya sendiri
KELUARAN.write_text('window.DATA=' + json.dumps(hasil, separators=(',', ':')) + ';\n', encoding='utf-8')
print(KELUARAN.stat().st_size // 1024, 'KB', {n: (len(v['hitam']), len(v['merah'])) for n, v in hasil.items()})
