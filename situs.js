const angka = new Intl.NumberFormat('id-ID');
const persen = n => (n * 100).toLocaleString('id-ID', {maximumFractionDigits: 1}) + '%';
const juta = n => '$' + n.toLocaleString('id-ID', {minimumFractionDigits: 1, maximumFractionDigits: 1}) + ' juta';
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const akar = document.documentElement, satu = s => document.querySelector(s), semua = s => [...document.querySelectorAll(s)];
const jepit = (n, a, b) => Math.min(Math.max(n, a), b);
const landai = t => t * t * (3 - 2 * t);   // mulai pelan, berhenti pelan

/* Jalankan langkah(0 sampai 1) selama lama milidetik, selama berlaku() */
function gerak(lama, langkah, berlaku = () => true, irama = t => 1 - (1 - t) ** 4) {
  const mulai = performance.now();
  requestAnimationFrame(function maju(kini) {
    if (!berlaku()) return;
    const t = tenang ? 1 : jepit((kini - mulai) / lama, 0, 1);
    langkah(irama(t));
    if (t < 1) requestAnimationFrame(maju);
  });
}

/* ---------- Pembuka: foto terbentuk dari kotak, huruf PORTOFOLIO beterbangan ke langit ---------- */

const foto = satu('.foto img'), kotak = satu('.foto canvas'), catatan = satu('.catatan');
// Arah datang tiap huruf, dihitung dari tempat duduknya, dalam satuan foto (lebarnya 1440)
const DATANG = [[-330, 60], [-90, 300], [-150, -330], [60, 280], [40, -380], [-60, 300], [150, -340], [-50, 320], [240, -260], [340, 40]];
let akhiri = () => {};

/* BELAH berisi urutan membelah foto (lihat alat/siapkan_foto.py). Tiap nomor adalah satu kotak yang diganti empat kotak
   lebih kecil. Mengembalikan jumlah belahan dan fungsi yang menggambar sampai belahan ke-n. */
function siapkanKotak() {
  const isi = atob(BELAH), c = kotak.getContext('2d'), kecil = [];
  for (let t = 8, dari = foto; t >= 0; t--) {   // dikecilkan separuh demi separuh, jadi satu piksel = rata-rata satu kotak
    const k = kecil[t] = document.createElement('canvas');
    k.width = k.height = 1 << t;
    const d = k.getContext('2d');
    d.imageSmoothingQuality = 'high';
    d.drawImage(dari, 0, 0, k.width, k.width);
    dari = k;
  }
  c.imageSmoothingEnabled = false;
  let n = 0;
  return [isi.length / 2, sampai => {
    for (; n < sampai; n++) {
      let nomor = isi.charCodeAt(2 * n) | isi.charCodeAt(2 * n + 1) << 8, t = 0;
      while (nomor >= 4 ** t) nomor -= 4 ** t++;
      const x = nomor % (1 << t), y = nomor >> t, s = 256 >> t;
      c.drawImage(kecil[t + 1], 2 * x, 2 * y, 2, 2, x * s, y * s, s, s);
    }
  }];
}

function bukaLayar() {
  akhiri();
  const [banyak, belah] = siapkanKotak(), hitung = catatan.querySelector('b'), gerakan = [];
  const animasi = (el, kunci, opsi) => gerakan.push(el.animate(kunci, {fill: 'backwards', ...opsi}));
  let hidup = true;
  const sampai = n => { belah(n); hitung.textContent = angka.format(1 + 3 * n); };
  kotak.style.opacity = 1;
  gerak(1900, t => {
    sampai(Math.round(banyak ** t));
    if (t === 1) kotak.style.opacity = 0;   // memudar lewat transisi di CSS, sisanya foto asli
  }, () => hidup, t => t);
  semua('.judul text').forEach((huruf, i) => {
    const [x, y] = DATANG[i], putar = (i % 2 ? 1 : -1) * (24 + i * 5 % 22);
    animasi(huruf, [
      {transform: `translate(${x}px,${y}px) rotate(${putar}deg) scale(.2)`, opacity: 0, easing: 'cubic-bezier(.3,0,.6,1)'},
      {transform: `translate(${x * .42 - y * .22}px,${y * .42 + x * .22}px) rotate(${-putar * .6}deg) scale(.8)`, opacity: 1, offset: .48, easing: 'cubic-bezier(.3,.4,.3,1)'},
      {transform: 'none', opacity: 1},
    ], {duration: 1250, delay: 500 + i * 110});
  });
  for (const el of [satu('.atas'), satu('.identitas'), catatan]) animasi(el, {opacity: [0, 1]}, {duration: 600, delay: 2100});
  akhiri = () => {
    hidup = false;
    sampai(banyak);
    kotak.style.opacity = 0;
    gerakan.forEach(g => g.finish());
  };
}

if (akar.classList.contains('mulai')) {
  const mulai = () => { akar.classList.remove('mulai'); scrollY || bukaLayar(); };
  Promise.all([foto.decode(), document.fonts.ready]).then(mulai, () => akar.classList.remove('mulai'));
  const lagi = catatan.querySelector('button');
  lagi.hidden = false;
  lagi.addEventListener('click', bukaLayar);
  for (const e of ['wheel', 'touchmove', 'pointerdown', 'keydown']) addEventListener(e, () => akhiri(), {passive: true});
}

/* ---------- Pita film ---------- */

const rol = satu('.rol'), panggung = satu('.panggung'), adegan = satu('.adegan'), film = satu('.film');
const bingkai = semua('.bingkai:not(.kosong)'), tanya = satu('.tanya'), identitas = satu('.identitas');
const kelompok = semua('.kelompok button'), maju = semua('.maju button');
const mendatar = matchMedia('(min-width:900px) and (min-height:480px) and (orientation:landscape)');
const AWAL = [0, bingkai.findIndex(b => b.classList.contains('web'))];   // bingkai pertama tiap kelompok
const MUNDUR = .9, MAJU = .5;   // panjang gulir untuk kamera mundur dan untuk tiap bingkai, dalam tinggi layar
let kini = 0;

function tandai(i) {
  kini = i;
  bingkai.forEach((b, j) => b.classList.toggle('kini', i === j));
  kelompok.forEach((k, j) => k.setAttribute('aria-pressed', i >= AWAL[j] && !(i >= AWAL[j + 1])));
  maju[0].disabled = i === 0;
  maju[1].disabled = i === bingkai.length - 1;
}

/* Bawa bingkai ke-i ke tengah layar */
function ke(i, behavior = 'smooth') {
  i = jepit(i, 0, bingkai.length - 1);
  if (akar.classList.contains('gulung')) scrollTo({top: rol.offsetTop + (MUNDUR + i * MAJU) * panggung.clientHeight, behavior});
  else bingkai[i].scrollIntoView({block: mendatar.matches ? 'end' : 'center', inline: 'center', behavior});
}

/* Foto pembuka adalah bingkai nol. Kamera mundur darinya, lalu film maju satu bingkai demi satu, berhenti sebentar di tiap bingkai. */
function atur() {
  const L = panggung.clientWidth, T = panggung.clientHeight, y = (scrollY - rol.offsetTop) / T;
  const p = jepit(y / MUNDUR, 0, 1), q = jepit((y - MUNDUR) / MAJU, 0, bingkai.length - 1), i = Math.min(Math.floor(q), bingkai.length - 2);
  const ukur = (el, sisi) => parseFloat(getComputedStyle(el)[sisi]), gambar = bingkai[0].querySelector('.gambar');   // offsetWidth dan sejenisnya dibulatkan, dan selisihnya terlihat
  const jarak = ukur(bingkai[0], 'width'), lebar = ukur(gambar, 'width'), skala = lebar / L, z = (1 / skala) ** (1 - landai(p));
  const tengah = (landai(jepit((p - .3) / .7, 0, 1)) + i + landai(q - i) + .5) * jarak;   // titik film yang berada di tengah layar
  const atas = ukur(bingkai[0], 'paddingTop'), separuh = atas + ukur(gambar, 'height') / 2;
  const turun = T / 2 + (tanya.offsetTop + tanya.offsetHeight + 8 + separuh - T / 2) * landai(p);
  const X = L / 2 - tengah * z, Y = turun - separuh * z;
  film.style.transform = `translate(${X}px,${Y}px) scale(${z})`;
  adegan.style.transform = `translate(${X + (jarak - lebar) / 2 * z}px,${Y + atas * z}px) scale(${skala * z})`;
  const tampak = (el, o) => { el.style.opacity = jepit(o, 0, 1); el.style.visibility = o > 0 ? '' : 'hidden'; };
  for (const el of [identitas, catatan]) tampak(el, 1 - p / .35);
  for (const el of [tanya, satu('.maju')]) tampak(el, (p - .85) / .15);
  tampak(satu('.atas'), Math.max(1 - p / .15, (p - .7) / .2));   // menghilang selama pita film lewat di belakangnya
  adegan.style.setProperty('--redup', landai(jepit((p - .5) * 2, 0, 1)));
  tandai(p < 1 ? 0 : Math.round(q));
  panggung.classList.toggle('sampai', p > .85);
}

let menunggu = 0;
const jadwalkan = () => { menunggu ||= requestAnimationFrame(() => { menunggu = 0; if (akar.classList.contains('gulung')) atur(); }); };
let pengamat;
function pasang() {
  const gulung = mendatar.matches && !tenang;
  akar.classList.toggle('gulung', gulung);
  pengamat?.disconnect();
  rol.style.height = gulung ? (1 + MUNDUR + (bingkai.length - 1) * MAJU + .25) * 100 + 'svh' : '';   // 0,25 layar terakhir: berhenti sebentar sebelum halaman lanjut
  if (gulung) return atur();
  for (const el of [film, adegan, identitas, catatan, tanya, satu('.maju'), satu('.atas')]) el.removeAttribute('style');
  pengamat = new IntersectionObserver(lihat => lihat.forEach(l => l.isIntersecting && tandai(bingkai.indexOf(l.target))),
    {rootMargin: mendatar.matches ? '0px -45%' : '-45% 0px'});
  bingkai.forEach(b => pengamat.observe(b));
}
mendatar.addEventListener('change', pasang);
addEventListener('resize', jadwalkan);
addEventListener('scroll', jadwalkan, {passive: true});
tandai(0);
pasang();

satu('.kelompok').hidden = satu('.maju').hidden = false;
kelompok.forEach((k, j) => k.addEventListener('click', () => ke(AWAL[j])));
maju.forEach(m => m.addEventListener('click', () => ke(kini + +m.dataset.geser)));
film.addEventListener('focusin', e => {
  const i = bingkai.indexOf(e.target.closest('.bingkai'));
  if (i >= 0 && akar.classList.contains('gulung') && e.target.matches(':focus-visible')) ke(i);
});

/* Film juga bisa ditarik dengan kursor atau digeser ke samping di touchpad */
let tarik = null;
film.addEventListener('dragstart', e => e.preventDefault());
film.addEventListener('pointerdown', e => { if (akar.classList.contains('gulung') && e.button === 0) tarik = {x: e.clientX, y: scrollY, jauh: 0}; });
addEventListener('pointermove', e => {
  if (!tarik) return;
  const geser = tarik.x - e.clientX;
  tarik.jauh = Math.max(tarik.jauh, Math.abs(geser));
  scrollTo({top: tarik.y + geser * MAJU * panggung.clientHeight / bingkai[0].offsetWidth, behavior: 'instant'});
});
addEventListener('pointerup', () => { if (tarik) { const {jauh} = tarik; tarik = null; if (jauh > 6) { film.addEventListener('click', e => e.preventDefault(), {capture: true, once: true}); setTimeout(() => ke(kini)); } } });
film.addEventListener('wheel', e => { if (akar.classList.contains('gulung') && Math.abs(e.deltaX) > Math.abs(e.deltaY)) scrollBy({top: e.deltaX * .6, behavior: 'instant'}); }, {passive: true});

/* ---------- Gunung data ---------- */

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
function lukis(c, nama, lebar, dasar, puncak, warna, jari, kena) {
  const {garis} = GUNUNG[nama];
  c.fillStyle = warna;
  c.beginPath();
  c.moveTo(0, dasar + 1);
  garis.forEach((v, i) => c.lineTo(i / (garis.length - 1) * lebar, dasar - v * puncak));
  c.lineTo(lebar, dasar + 1);
  c.fill();
  for (const [x, u, t] of TITIK[nama]) {
    c.fillStyle = t ? `rgba(255,231,171,${kena(x) ? 1 : .5})` : `rgba(255,255,255,${kena(x) ? .42 : .2})`;
    c.beginPath();
    c.arc(x * lebar, dasar - 3 - u * Math.max(tinggi(garis, x) * puncak - 6, 0), t ? jari * 1.25 : jari, 0, 7);
    c.fill();
  }
}

/* ---------- Satu karya, dibuka dari bingkainya ---------- */

const karya = semua('.karya'), layar = document.createElement('dialog'), gambar = {};
let tumbuh = 1, giliran = 0;
layar.className = 'layar';
layar.innerHTML = '<p class="bilah"><button class="tombol" type="button">Kembali ke semua karya</button></p>';
layar.append(...karya);
satu('.kumpulan').remove();
document.body.append(layar);

karya.forEach((el, nomor) => {
  const nama = el.id, data = GUNUNG[nama], aturan = HASIL[nama], sesudah = karya[(nomor + 1) % karya.length];
  Object.assign(el.querySelector('h3'), {id: 'judul-' + nama, tabIndex: -1});
  el.querySelector('.badan').insertAdjacentHTML('beforeend',
    `<p class="lanjut"><a class="tombol tipis" href="#${sesudah.id}">Lanjut ke ${bingkai[(nomor + 1) % karya.length].querySelector('b').textContent}</a></p>`);
  if (!data) return;

  const kanvas = el.querySelector('canvas'), geser = el.querySelector('input'), hasil = el.querySelector('.hasil');
  gambar[nama] = () => {
    const [c, w, h] = siapkan(kanvas), garis = (geser.value - geser.min) / (geser.max - geser.min);
    const kena = x => !aturan.sisi || (x - garis) * aturan.sisi >= 0, puncak = h * .56 * tumbuh;
    lukis(c, nama, w, h, puncak, getComputedStyle(el).getPropertyValue('--tanah'), w < 700 ? .95 : 1.35, kena);
    c.fillStyle = 'rgba(255,231,171,.95)';
    c.fillRect(garis * w - 1, h - Math.max(tinggi(data.garis, garis) * puncak + 22, 64), 2, h);
  };
  new ResizeObserver(() => kanvas.clientWidth && gambar[nama]()).observe(kanvas);

  const kalimat = [...hasil.childNodes].map(n => n.dataset?.a ?? n);
  function tulis() {
    const v = jepit(+geser.value, aturan.min, aturan.maks);
    if (v !== +geser.value) geser.value = v;
    const isi = aturan.isi(data, v);
    for (const k in isi) {
      isi[k] = typeof isi[k] === 'number' ? angka.format(isi[k]) : isi[k];
      tulisAngka(hasil.querySelector(`[data-a=${k}]`), isi[k]);
    }
    geser.setAttribute('aria-valuetext', kalimat.map(k => isi[k] ?? k.data).join(''));
    if (kanvas.clientWidth) gambar[nama]();
  }
  geser.addEventListener('input', tulis);
  tulis();
});

/* Bingkai membesar menjadi satu halaman penuh, atau mengecil kembali ke pitanya */
function jendela(i, arah) {
  const k = bingkai[i].querySelector('.gambar').getBoundingClientRect(), skala = k.width / layar.clientWidth;
  return layar.animate({
    transform: [`translate(${k.left}px,${k.top}px) scale(${skala})`, 'none'],
    clipPath: [`inset(0 0 ${layar.clientHeight - k.height / skala}px)`, 'inset(0)'],
    opacity: [0, 1, 1, 1, 1],
  }, {duration: tenang ? 0 : 560, easing: 'cubic-bezier(.6,0,.2,1)', direction: arah, fill: 'both'});
}

function rute() {
  const i = karya.findIndex(k => '#' + k.id === location.hash), dari = karya.findIndex(k => !k.hidden), ini = ++giliran;
  if (i < 0) return layar.open && tutup();
  karya.forEach((k, j) => { k.hidden = i !== j; });
  layar.setAttribute('aria-labelledby', 'judul-' + karya[i].id);
  layar.scrollTop = 0;
  if (layar.open) {   // film maju atau mundur satu bingkai
    karya[i].animate({transform: [`translateX(${i > dari ? 100 : -100}%)`, 'none']}, {duration: tenang ? 0 : 480, easing: 'cubic-bezier(.3,0,.1,1)'});
    karya[i].querySelector('h3').focus({preventScroll: true});
  } else {
    layar.showModal();
    const penuh = () => layar.classList.add('penuh');
    if (document.readyState !== 'complete') penuh();
    else jendela(i, 'normal').onfinish = e => { e.target.cancel(); penuh(); };
  }
  ke(i, 'instant');   // supaya saat ditutup, film sudah berada di karya yang terakhir dibaca
  if (gambar[karya[i].id]) gerak(1100, t => { tumbuh = t; gambar[karya[i].id](); }, () => ini === giliran);
}

function tutup() {
  giliran++;
  layar.getAnimations().forEach(a => a.cancel());   // ditutup sebelum selesai membuka
  layar.classList.remove('penuh');
  jendela(karya.findIndex(k => !k.hidden), 'reverse').onfinish = e => { layar.close(); e.target.cancel(); };
}
layar.addEventListener('close', () => {
  layar.classList.remove('penuh');
  const i = karya.findIndex(k => !k.hidden);
  if (location.hash.slice(1) === karya[i].id) history.replaceState(null, '', location.pathname + location.search);
  bingkai[i].querySelector('a').focus({preventScroll: true});
});
layar.querySelector('.bilah button').addEventListener('click', tutup);
layar.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
addEventListener('hashchange', rute);
rute();

document.addEventListener('click', e => {
  if (!e.target.closest('a[href="#portofolio"]') || !akar.classList.contains('gulung')) return;
  e.preventDefault();
  ke(0);
});

/* ---------- Kartu nama ---------- */

const punggung = satu('.punggung');
new ResizeObserver(() => {
  const [c, w, h] = siapkan(punggung), jari = w < 700 ? .7 : 1.1, samar = () => false;
  lukis(c, 'hoaks', w, h, h - 6, '#a9bacb', jari, samar);
  lukis(c, 'churn', w, h, h * .84, '#7f99b3', jari, samar);
  lukis(c, 'kredit', w, h, h * .66, '#456690', jari, samar);
  lukis(c, 'penjualan', w, h, h * .46, '#1b335e', jari, samar);
}).observe(punggung);

/* Salin email: huruf alamatnya berbalik satu per satu menjadi "Tersalin", lalu kembali */
function balikHuruf(el, menjadi) {
  const dari = [...el.textContent];
  el.replaceChildren(...Array.from({length: Math.max(dari.length, menjadi.length)}, (_, i) => {
    const huruf = document.createElement('span');
    huruf.className = 'huruf';
    huruf.textContent = dari[i] ?? '';
    setTimeout(() => { huruf.textContent = menjadi[i] ?? ''; }, i * 16 + 120);
    if (!tenang) huruf.animate({transform: ['none', 'rotateX(90deg)', 'rotateX(-90deg)', 'none'], offset: [0, .499, .5, 1]}, {duration: 240, delay: i * 16});
    return huruf;
  }));
}
semua('.salin').forEach(tombol => {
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
    satu('#kabar').textContent = 'Alamat email tersalin';
    balikHuruf(alamat, 'Tersalin');
    setTimeout(() => balikHuruf(alamat, email), 1700);
    setTimeout(() => { alamat.innerHTML = asli; }, 2500);
  });
});
