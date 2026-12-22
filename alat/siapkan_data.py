"""Ubah data empat proyek menjadi gunung.js: bentuk gunung, titik, dan hasil tiap ambang.

Jalankan: python alat/siapkan_data.py <folder data>
Folder data berisi: uji_luar_indobert.csv, skor_risiko_pelanggan_uji.csv, Telco-Customer-Churn.csv,
oot.csv (skor, gagal_bayar, uang_bersih, loan_amnt pinjaman 2015), data_dashboard.csv.
"""
import json
import sys
from pathlib import Path

import numpy as np
import pandas as pd

DATA = Path(sys.argv[1])
KELUARAN = Path(__file__).parent.parent / 'gunung.js'
TITIK_KURVA = 241
acak = np.random.default_rng(42)


def gunung(nilai, awal, akhir, lebar, cermin=False):
    """Kepadatan data (KDE Gauss) di TITIK_KURVA posisi, puncaknya 1. cermin: tepi kiri adalah batas asli, misalnya risiko 0%."""
    x = np.linspace(awal, akhir, TITIK_KURVA)
    tepi = np.linspace(awal, akhir, 2001)
    isi, _ = np.histogram(nilai, tepi)
    tengah = (tepi[1:] + tepi[:-1]) / 2
    inti = np.exp(-0.5 * ((x[:, None] - tengah) / lebar) ** 2)
    if cermin:
        inti += np.exp(-0.5 * ((x[:, None] - (2 * awal - tengah)) / lebar) ** 2)
    y = inti @ isi
    return [round(float(v), 3) for v in y / y.max()]


def titik(nilai, terang, awal, akhir, jumlah=None):
    """Tiap titik: posisi 0-999 di sumbu, dan apakah titik itu terang. jumlah: ambil contoh acak sebanyak itu."""
    i = np.arange(len(nilai)) if jumlah is None else acak.choice(len(nilai), jumlah, replace=False)
    x = np.clip((np.asarray(nilai, float)[i] - awal) / (akhir - awal) * 999, 0, 999).round().astype(int)
    t = np.asarray(terang)[i].astype(bool)
    return {'redup': sorted(x[~t].tolist()), 'terang': sorted(x[t].tolist())}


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
hasil['hoaks'] = {'garis': gunung(sebar, -9.5, 9.5, 0.4), **titik(sebar, hoaks, -9.5, 9.5),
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
hasil['churn'] = {'garis': gunung(c['peluang_churn'], 0, 1, 0.018, cermin=True), **titik(c['peluang_churn'], berhenti, 0, 1),
                  'ambang': {a: kampanye(a) for a in range(2, 86)}, 'jumlah': len(c), 'berhenti': int(berhenti.sum())}

# 3. Kredit: 50.000 pinjaman 2015, 1 titik = 10 pinjaman. Laba setelah biaya 5% dari pokok, sama dengan notebook.
k = pd.read_csv(DATA / 'oot.csv')
laba = k['uang_bersih'] - 0.05 * k['loan_amnt']


def setujui(skor):
    ya = k['skor'] >= skor
    return [round(float(1 - ya.mean()), 5), round(float(k.loc[ya, 'gagal_bayar'].mean()), 5), round(float(laba[ya].sum() / 1e6), 2)]


assert setujui(526) == [0.13008, 0.12649, 10.96]
hasil['kredit'] = {'garis': gunung(k['skor'], 400, 770, 2.6), **titik(k['skor'], k['gagal_bayar'], 400, 770, 5000),
                   'ambang': {int(s): setujui(s) for s in range(430, 651, 2)}, 'semua': setujui(0)}

# 4. Penjualan: 96.202 pesanan, 1 titik = 25 pesanan, sumbu = hari.
o = pd.read_csv(DATA / 'data_dashboard.csv', parse_dates=['tanggal_beli'])
assert (len(o), int(o['telat'].sum())) == (96202, 6530)
awal, akhir = pd.Timestamp('2017-01-01'), pd.Timestamp('2018-09-01')
hari = (o['tanggal_beli'] - awal).dt.days
panjang = (akhir - awal).days
pekan = o.groupby((hari - 1) // 7).agg(n=('telat', 'size'), telat=('telat', 'sum'))
assert pekan.loc[46].tolist() == [2915, 503]
hasil['penjualan'] = {'garis': gunung(hari + 0.5, 0, panjang, 1.7), **titik(hari + acak.random(len(hari)), o['telat'], 0, panjang, 3848),
                      'pekan': [[int(a), int(b)] for a, b in pekan.reindex(range(87), fill_value=0).to_numpy()]}   # pekan ke-0 mulai Senin, 2 Januari 2017

KELUARAN.write_text('window.GUNUNG=' + json.dumps(hasil, separators=(',', ':')) + ';\n', encoding='utf-8')
print(KELUARAN.stat().st_size // 1024, 'KB', {n: (len(v['redup']), len(v['terang'])) for n, v in hasil.items()})
