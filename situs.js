const angka = new Intl.NumberFormat('id-ID');
const persen = n => (n * 100).toLocaleString('id-ID', {maximumFractionDigits: 1}) + '%';
const juta = n => '$' + n.toLocaleString('id-ID', {minimumFractionDigits: 1, maximumFractionDigits: 1}) + ' juta';
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Kartu nama: dibalik lewat tombol, sedikit miring mengikuti kursor */
const kartu = document.querySelector('.kartu');
kartu.addEventListener('click', e => {
  if (!e.target.closest('.balik')) return;
  const ke = kartu.dataset.sisi === 'depan' ? 'belakang' : 'depan';
  kartu.dataset.sisi = ke;
  kartu.querySelectorAll('.sisi').forEach(s => { s.inert = !s.classList.contains(ke); });
  kartu.querySelector(`.${ke} .balik`).focus({preventScroll: true});
});
if (!tenang && matchMedia('(hover: hover)').matches) {
  const wadah = kartu.parentElement;
  wadah.addEventListener('pointermove', e => {
    const k = wadah.getBoundingClientRect();
    kartu.classList.add('ikut');
    kartu.style.setProperty('--ry', ((e.clientX - k.left) / k.width - .5) * 5 + 'deg');
    kartu.style.setProperty('--rx', (.5 - (e.clientY - k.top) / k.height) * 4 + 'deg');
  });
  wadah.addEventListener('pointerleave', () => {
    kartu.classList.remove('ikut');
    kartu.style.removeProperty('--ry');
    kartu.style.removeProperty('--rx');
  });
}

/* Salin email: huruf alamatnya berbalik satu per satu menjadi "Tersalin", lalu kembali */
function balikHuruf(el, ke) {
  const dari = [...el.textContent];
  el.replaceChildren(...Array.from({length: Math.max(dari.length, ke.length)}, (_, i) => {
    const huruf = document.createElement('span');
    huruf.className = 'huruf';
    huruf.textContent = dari[i] ?? '';
    setTimeout(() => { huruf.textContent = ke[i] ?? ''; }, i * 16 + 120);
    if (!tenang) huruf.animate({transform: ['none', 'rotateX(90deg)', 'rotateX(-90deg)', 'none'], offset: [0, .499, .5, 1]}, {duration: 240, delay: i * 16});
    return huruf;
  }));
}
document.querySelectorAll('.salin').forEach(tombol => {
  if (!navigator.clipboard) return;   // hanya ada di https dan localhost
  tombol.hidden = false;
  const alamat = tombol.previousElementSibling, email = alamat.textContent, asli = alamat.innerHTML;
  tombol.addEventListener('click', async () => {
    if (alamat.textContent !== email) return;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      getSelection().selectAllChildren(alamat);   // izin ditolak: alamat disorot supaya bisa disalin sendiri
      return;
    }
    document.querySelector('#kabar').textContent = 'Alamat email tersalin';
    balikHuruf(alamat, 'Tersalin');
    setTimeout(() => balikHuruf(alamat, email), 1700);
    setTimeout(() => { alamat.innerHTML = asli; }, 2500);
  });
});

/* Tiap digit adalah roda 0 sampai 9 yang bergulir ke angka barunya. Teks utuhnya tetap ada untuk pembaca layar. */
function tulisAngka(b, teks) {
  const pola = teks.replace(/\d/g, '0');
  if (b.dataset.pola !== pola) {
    b.dataset.pola = pola;
    b.innerHTML = '<span class="samar"></span>' + teks.replace(/\d|\D+/g, h => /\d/.test(h)
      ? '<span class="roda" aria-hidden="true"><span>0\n1\n2\n3\n4\n5\n6\n7\n8\n9</span></span>'
      : `<span aria-hidden="true">${h}</span>`);
  }
  b.firstChild.textContent = teks;
  const digit = teks.match(/\d/g);
  b.querySelectorAll('.roda>span').forEach((r, i) => r.style.setProperty('--d', digit[i]));
}

/* Kalimat hasil untuk tiap posisi garis. Batas bawah dan atas menjaga garis tetap di rentang yang dihitung. */
const HASIL = {
  hoaks: {min: -8, maks: 8, sisi: 1, isi: (d, v) => {
    const [benar, lolos, tuduh] = d.ambang[v];
    return {benar, lolos, tuduh};
  }},
  churn: {min: 2, maks: 85, sisi: 1, isi: (d, v) => {
    const [hubungi, kena, uang] = d.ambang[v];
    return {batas: v + '%', hubungi, kena, uang: (uang < 0 ? '-$' : '$') + angka.format(Math.abs(uang))};
  }},
  kredit: {min: 430, maks: 650, sisi: -1, isi: (d, v) => {
    const [tolak, macet, uang] = d.ambang[v];
    return {batas: v, tolak: persen(tolak), macet: persen(macet), uang: juta(uang)};
  }},
  penjualan: {min: 0, maks: 86, sisi: 0, isi: (d, v) => {
    const [pesanan, telat] = d.pekan[v];
    const tanggal = new Date(Date.UTC(2017, 0, 2 + 7 * v));
    return {pekan: tanggal.toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}),
      pesanan, telat: pesanan ? Math.round(telat / pesanan * 100) + '%' : '0%'};
  }},
};

/* Acak yang selalu sama, supaya titik tidak melompat saat digambar ulang */
function acak(benih) {
  return () => {
    benih = benih + 0x6D2B79F5 | 0;
    let t = Math.imul(benih ^ benih >>> 15, 1 | benih);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Titik tiap gunung: posisi 0-1 di sumbu, tinggi acak di dalam gunung, dan apakah titik itu terang */
const TITIK = Object.fromEntries(Object.entries(GUNUNG).map(([nama, d], nomor) => {
  const r = acak(nomor + 7);
  return [nama, [...d.redup.map(x => [x / 999, r(), 0]), ...d.terang.map(x => [x / 999, r(), 1])]];
}));

function tinggi(garis, x) {
  const i = x * (garis.length - 1), a = Math.floor(i), b = Math.min(a + 1, garis.length - 1);
  return garis[a] + (garis[b] - garis[a]) * (i - a);
}

function siapkan(kanvas) {
  const w = kanvas.clientWidth, h = kanvas.clientHeight, s = Math.min(devicePixelRatio || 1, 2);
  kanvas.width = Math.round(w * s);
  kanvas.height = Math.round(h * s);
  const c = kanvas.getContext('2d');
  c.scale(s, s);
  return [c, w, h];
}

/* Satu gunung berdiri di dasar kanvas. kena(x): apakah titik di posisi itu termasuk yang dipilih garis. */
function lukis(c, nama, lebar, dasar, puncak, warna, jari, kena = () => true) {
  const {garis} = GUNUNG[nama];
  c.fillStyle = warna;
  c.beginPath();
  c.moveTo(0, dasar + 1);
  garis.forEach((v, i) => c.lineTo(i / (garis.length - 1) * lebar, dasar - v * puncak));
  c.lineTo(lebar, dasar + 1);
  c.fill();
  for (const terang of [0, 1]) for (const [x, u, t] of TITIK[nama]) {
    if (t !== terang) continue;
    c.fillStyle = t ? `rgba(255,231,171,${kena(x) ? 1 : .5})` : `rgba(255,255,255,${kena(x) ? .42 : .2})`;
    c.beginPath();
    c.arc(x * lebar, dasar - 3 - u * Math.max(tinggi(garis, x) * puncak - 6, 0), t ? jari * 1.25 : jari, 0, 7);
    c.fill();
  }
}

document.querySelectorAll('.gunung').forEach(el => {
  const nama = el.dataset.gunung, data = GUNUNG[nama], aturan = HASIL[nama];
  const kanvas = el.querySelector('canvas'), geser = el.querySelector('input'), hasil = el.querySelector('.hasil');
  const kalimat = [...hasil.childNodes].map(n => n.dataset?.a ?? n);
  const warna = getComputedStyle(el).getPropertyValue('--warna');
  let tumbuh = tenang ? 1 : 0;

  function gambar() {
    const [c, w, h] = siapkan(kanvas);
    const garis = (geser.value - geser.min) / (geser.max - geser.min), puncak = (h - 10) * tumbuh;
    lukis(c, nama, w, h, puncak, warna, w < 700 ? .95 : 1.35, x => !aturan.sisi || (x - garis) * aturan.sisi >= 0);
    c.fillStyle = 'rgba(255,231,171,.95)';
    c.fillRect(garis * w - 1, h - Math.max(tinggi(data.garis, garis) * puncak + 22, 64), 2, h);
  }

  function tulis() {
    const v = Math.min(Math.max(+geser.value, aturan.min), aturan.maks);
    if (v !== +geser.value) geser.value = v;
    const isi = aturan.isi(data, v);
    for (const k in isi) {
      isi[k] = typeof isi[k] === 'number' ? angka.format(isi[k]) : isi[k];
      tulisAngka(hasil.querySelector(`[data-a=${k}]`), isi[k]);
    }
    geser.setAttribute('aria-valuetext', kalimat.map(k => isi[k] ?? k.data).join(''));
    gambar();
  }

  geser.addEventListener('input', tulis);
  new ResizeObserver(gambar).observe(kanvas);
  tulis();

  /* Gunung tumbuh sekali dari tanah datar saat pertama terlihat */
  if (!tenang) new IntersectionObserver((lihat, pengamat) => {
    if (!lihat[0].isIntersecting) return;
    pengamat.disconnect();
    const mulai = performance.now();
    requestAnimationFrame(function langkah(kini) {
      const t = Math.min((kini - mulai) / 1100, 1);
      tumbuh = 1 - (1 - t) ** 4;
      gambar();
      if (t < 1) requestAnimationFrame(langkah);
    });
  }, {threshold: .35}).observe(kanvas);
});

/* Sisi belakang kartu: keempat gunung bertumpuk, makin jauh makin berkabut */
const punggung = document.querySelector('.punggung');
new ResizeObserver(() => {
  const [c, w, h] = siapkan(punggung), jari = w < 700 ? .7 : 1.1, samar = () => false;
  lukis(c, 'hoaks', w, h, h - 6, '#a9bacb', jari, samar);
  lukis(c, 'churn', w, h, h * .84, '#7f99b3', jari, samar);
  lukis(c, 'kredit', w, h, h * .66, '#456690', jari, samar);
  lukis(c, 'penjualan', w, h, h * .46, '#1b335e', jari, samar);
}).observe(punggung);
