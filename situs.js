const angka = new Intl.NumberFormat('id-ID');
const persen = n => (n * 100).toLocaleString('id-ID', {maximumFractionDigits: 1}) + '%';
const juta = n => '$' + n.toLocaleString('id-ID', {minimumFractionDigits: 1, maximumFractionDigits: 1}) + ' juta';
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const akar = document.documentElement, satu = (s, el = document) => el.querySelector(s), semua = (s, el = document) => [...el.querySelectorAll(s)];
const jepit = (n, a, b) => Math.min(Math.max(n, a), b);
const landai = t => t * t * (3 - 2 * t);                               // mulai pelan, berhenti pelan
const tahap = (n, a, b) => landai(jepit((n - a) / (b - a), 0, 1));     // 0 sebelum a, 1 sesudah b
const campur = (a, b, t) => a + (b - a) * t;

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

/* ---------- Bulan kecil: empat huruf O dan penanda di kepala halaman ---------- */

/* Arah cahaya dari sisi (x, y). fase: 0 purnama, setengah putaran bulan baru */
const cahaya = (x, y, fase) => {
  const p = Math.hypot(x, y) || 1;
  return [x / p * Math.sin(fase), y / p * Math.sin(fase), Math.cos(fase)];
};

const muka = new Image(), piksel = {};   // piksel[lebar] = [nomor, x, y, z, terang permukaan] tiap piksel di cakram bulan
function siapkanMuka(n) {
  const c = Object.assign(document.createElement('canvas'), {width: n, height: n}).getContext('2d'), daftar = [];
  c.drawImage(muka, 0, 0, n, n);
  const warna = c.getImageData(0, 0, n, n).data;
  for (let i = 0; i < n * n; i++) {
    const x = (i % n + .5) / n * 2 - 1, y = (Math.floor(i / n) + .5) / n * 2 - 1, z = 1.04 - x * x - y * y;   // 1,04: tepinya dirapikan oleh border-radius
    if (z > 0) daftar.push(i * 4, x, y, Math.sqrt(z), .72 + .28 * jepit((warna[i * 4] - 90) / 140, 0, 1));
  }
  return new Float32Array(daftar);
}
function sinari(kanvas, [lx, ly, lz]) {
  const n = kanvas.width, p = piksel[n] ??= siapkanMuka(n), c = kanvas.getContext('2d'), g = kanvas.gambar ??= c.createImageData(n, n), d = g.data;
  for (let i = 0; i < p.length; i += 5) {
    const m = p[i + 1] * lx + p[i + 2] * ly + p[i + 3] * lz, s = m <= 0 ? 0 : Math.min(2 * m / (m + p[i + 3]), 1), j = p[i], a = p[i + 4];
    d[j] = 27 + (238 * a - 27) * s;
    d[j + 1] = 33 + (240 * a - 33) * s;
    d[j + 2] = 48 + (244 * a - 48) * s;
    d[j + 3] = 255;
  }
  c.putImageData(g, 0, 0);
}

/* ---------- Langit: bulan dan potret dari titik ---------- */

const bagian = ['.awal', '.pilih', '.tentang', '.kawah', '.kontak'].map(s => satu(s)), tempat = bagian.map(b => satu('.tempat', b));
const panggung = satu('.panggung'), foto = satu('.foto'), potret = satu('.foto img'), cakram = satu('.cakram');
const langit = siapkanLangit(satu('#langit'), TITIK);
const huruf = semua('.o').map(o => o.appendChild(Object.assign(document.createElement('canvas'), {width: 176, height: 176})));
const penanda = satu('.ke-awal canvas');
const kata = semua('.utama')[0];
kata.innerHTML = kata.textContent.split(' ').map(k => `<span>${k}</span>`).join(' ');
const FASE = Math.acos(2 * bagian[2].dataset.semester / 8 - 1);   // semester 7 dari 8: tujuh perdelapan bulan terang

const s = {buka: 1, lahir: 1, kursor: null, x: 0, y: 0, lensa: 0, buka_lensa: false, pos: 0, sorot: null, gulir: 0, turun: false};
let jadwal = 0, lalu = 0;
const segarkan = () => { jadwal ||= requestAnimationFrame(lukis); };
const kotakBulan = el => { const k = el.getBoundingClientRect(); return [k.left + k.width / 2, k.top + k.height / 2, k.width / 2]; };

function lukis(kini) {
  jadwal = 0;
  if (akar.classList.contains('tertutup')) return;   // halaman karya sedang menutupi semuanya
  const dt = jepit((kini - lalu) / 1000, .001, .05), L = akar.clientWidth, T = innerHeight;
  const dekati = (a, b, cepat) => Math.abs(b - a) < .0008 ? b : a + (b - a) * (1 - Math.exp(-dt * cepat));
  lalu = kini;

  // Bulan berpindah dari satu bagian ke bagian berikutnya selama bagian itu masuk layar
  const masuk = bagian.map(b => jepit(1 - b.getBoundingClientRect().top / T, 0, 1)), i = masuk[4] > 0 ? 3 : masuk[3] > 0 ? 2 : masuk[2] > 0 ? 1 : 0, t = masuk[i + 1], e = landai(t);
  const a = kotakBulan(tempat[i]), b = kotakBulan(tempat[i + 1]);
  let bulan, tampak = 1;
  if (tenang) {
    bulan = t < .5 ? a : b;
    tampak = Math.abs(2 * t - 1);
  } else {
    const r = a[2] * (b[2] / a[2]) ** (i === 3 ? e ** 1.6 : e);
    bulan = [campur(a[0], b[0], e), i === 3 ? campur(a[1] - a[2], b[1] - b[2], e) + r : campur(a[1], b[1], e), r];   // menuju kontak, tepi atasnya yang dijaga supaya bulannya tampak mendekat
  }

  // Matahari: kursor, atau titik di kanan yang bergeser ke kiri selama halaman digulir
  const k = satu('.judul').getBoundingClientRect(), tuju = s.kursor ?? [L * campur(.97, -.2, i ? 1 : t), k.top + k.height * .4];
  s.x = s.x ? dekati(s.x, tuju[0], 9) : tuju[0];
  s.y = s.y ? dekati(s.y, tuju[1], 9) : tuju[1];
  const surya = (x, y, jauh, fase) => cahaya(s.x - x, s.y - y, jepit(Math.hypot(s.x - x, s.y - y) / jauh, 0, 1) * fase);

  // Orbit
  let gerakLagi = s.x !== tuju[0] || s.y !== tuju[1];
  if (akar.classList.contains('edar')) {
    const q = jepit((scrollY - bagian[1].offsetTop) / (LANGKAH * panggung.clientHeight), 0, kartu.length - 1), n = Math.min(Math.floor(q), kartu.length - 2);
    let arah = n + landai(q - n);
    if (s.sorot !== null) arah = s.sorot;
    arah += kartu.length * Math.round((s.pos - arah) / kartu.length);   // lewat jalan terpendek
    s.pos = dekati(s.pos, arah, 7);
    gerakLagi ||= s.pos !== arah;
    if (masuk[1] > .3 && masuk[2] < 1) edarkan(i ? 1 : tahap(t, .42, 1), i ? 1 - tahap(t, .1, .6) : 1, bulan, i ? 0 : 1 - t);
  }

  const sinar = [
    () => surya(bulan[0], bulan[1], T * 1.2, 1.05),
    () => cahaya(-1, -.3, campur(1.45, .1, jepit(s.pos, 0, 5) / 5)),
    () => cahaya(-1, -.25, FASE),
    () => [0, 0, 1],
    () => [0, 0, 1],
  ];
  const ujung = sinar[i + 1](), arahSinar = sinar[i]().map((v, j) => campur(v, ujung[j], e)), panjang = Math.hypot(...arahSinar) || 1;
  const suria = arahSinar.map(v => v / panjang);

  // Potret, kursor yang membuka foto asli, dan empat huruf O
  const f = foto.getBoundingClientRect(), diPotret = !i && t < .35 && s.buka >= 1;
  const jari = Math.min(f.width * .2, T * .2), tujuLensa = diPotret && s.kursor && s.buka_lensa ? 1 : 0;
  s.lensa = dekati(s.lensa, tujuLensa, 9);
  gerakLagi ||= s.lensa !== tujuLensa;
  if (!i) {
    potret.style.setProperty('--lensa', jari * s.lensa + 'px');
    potret.style.setProperty('--mx', s.x - f.left + 'px');
    potret.style.setProperty('--my', s.y - f.top + 'px');
    if (muka.complete && t < 1) huruf.forEach(h => {
      const o = h.parentNode.getBoundingClientRect(), x = o.left + o.width / 2, y = o.top + o.height / 2;
      sinari(h, s.lahir < 1 ? cahaya(-1, -.2, Math.PI * (1 - s.lahir)) : surya(x, y, L * .88, 2.6));
    });
  }
  // Menu mengalah saat kata PORTOFOLIO lewat, dan saat teks di bagian Tentang atau Kontak digulir ke bawahnya
  if (Math.abs(scrollY - s.gulir) > 2) [s.turun, s.gulir] = [scrollY > s.gulir, scrollY];
  const bawah = [['.cerita h2', '.alat'], ['.kawah p', '.kawah p'], ['.muka h2', '.simpan']].some(([a, z]) => { const c = satu(a).getBoundingClientRect(); return c.top < 60 && satu(z).getBoundingClientRect().bottom > 0 && c.right > satu('.kepala nav').getBoundingClientRect().left; });
  const c = satu('.rentang').getBoundingClientRect(), kabut = c.top < 50 && c.bottom > 0;   // menu tidak terbaca di atas kabut yang abu-abu
  satu('.kepala').classList.toggle('sembunyi', kabut || !i && k.top < 60 && bagian[0].getBoundingClientRect().bottom > 30 || bawah && s.turun);
  const jalan = scrollY / Math.max(akar.scrollHeight - T, 1);
  if (muka.complete) sinari(penanda, cahaya(-1, 0, Math.PI * .8 * (1 - jepit(jalan, 0, 1))));

  // Kalimat pembuka di bagian Tentang menyala kata demi kata
  if (!tenang) {
    const y = kata.getBoundingClientRect(), nyala = (T * .86 - y.top) / (T * .42);
    [...kata.children].forEach((w, n, w_) => w.classList.toggle('redup', nyala < (n + 1) / w_.length));
  }

  // Di Kawah Ratu bulannya berubah menjadi foto kabut, lalu kembali menjadi titik sebelum mendekat ke Kontak
  if (langit) satu('.kabut').style.opacity = i < 2 ? 0 : i === 2 ? tahap(t, .8, 1) : 1 - tahap(t, 0, .16);

  langit?.gambar({
    foto: [f.left, f.top, f.width / 1440],
    tempat: bulan,
    suria,
    kursor: [s.x, s.y, jari, s.lensa],
    gerak: [s.buka, tenang ? 0 : i ? 1 : tahap(t, .02, .92), scrollY / T * .5 + s.pos * .5, i > 1 ? 0 : i ? 1 - tahap(t, 0, .7) : 1],
    besar: i === 3 ? .00284 * campur(1, 1.9, e) : .00284,
    tampak: tampak * (i === 3 ? 1 - tahap(t, .8, 1) : 1),
  });
  if (gerakLagi || s.buka < 1 || s.lahir < 1) segarkan();
}

/* ---------- Kartu karya mengorbit bulan ---------- */

const kartu = semua('.daftar li'), gambarKartu = kartu.map(k => satu('.gambar', k));
const LANGKAH = .5, JARAK = 2.57, PANDANG = 3.34, MIRING = .25;   // gulir tiap karya (tinggi layar), jari-jari orbit (jari-jari bulan), jarak mata (jari-jari orbit), miringnya orbit
let depan = 0;
bagian[1].style.setProperty('--banyak', kartu.length);

function edarkan(mekar, tampak, [x, y, r], ulir) {
  const p = panggung.getBoundingClientRect(), R = r * JARAK * mekar, X = x - p.left, Y = y - p.top;
  const dasar = kotakBulan(tempat[1]), diam = tampak < 1;   // saat keluar layar, kartunya ikut tergulir dan tidak mengejar bulan
  const [cx, cy, cr] = diam ? [dasar[0] - p.left, dasar[1] - p.top, dasar[2] * JARAK] : [X, Y, R];
  gambarKartu.forEach((g, n) => {
    const sudut = (n - s.pos + ulir * 1.6) * 2 * Math.PI / kartu.length, sn = Math.sin(sudut), cs = Math.cos(sudut), besar = PANDANG / (PANDANG - cs * mekar);
    g.style.transform = `translate(${cx + sn * cr * besar}px,${cy + cs * cr * MIRING * besar}px) translate(-50%,-50%) perspective(900px) rotateY(${sn * 40}deg) scale(${besar * campur(.3, 1, mekar)})`;
    g.style.zIndex = cs > 0 ? 21 + Math.round(cs * 9) : 1 + Math.round((1 + cs) * 9);
    g.style.opacity = Math.min(mekar * 2.5, 1) * tampak;
    g.style.visibility = mekar * tampak > .01 ? 'visible' : 'hidden';
    g.style.setProperty('--gelap', (1 - cs) * .38);
  });
  cakram.style.transform = `translate(${X}px,${Y}px) scale(${r / 100})`;
  cakram.style.visibility = tampak === 1 && mekar > 0 ? 'visible' : 'hidden';
  panggung.style.setProperty('--mekar', diam ? tampak : tahap(mekar, .8, 1));
  tandai(((Math.round(s.pos) % kartu.length) + kartu.length) % kartu.length);
}

function tandai(i) {
  depan = i;
  kartu.forEach((k, j) => k.classList.toggle('kini', i === j));
}

/* Bawa karya ke-i ke depan bulan */
function ke(i, behavior = 'smooth') {
  i = jepit(i, 0, kartu.length - 1);
  if (akar.classList.contains('edar')) scrollTo({top: bagian[1].offsetTop + i * LANGKAH * panggung.clientHeight, behavior});
  else kartu[i].scrollIntoView({block: 'center', behavior});
}

const cukup = matchMedia('(min-height:480px)');
function pasang() {
  akar.classList.toggle('edar', cukup.matches && !tenang && !!langit);
  if (!akar.classList.contains('edar')) gambarKartu.forEach(g => g.removeAttribute('style'));
  langit?.ukur();
  segarkan();
}
cukup.addEventListener('change', pasang);
new ResizeObserver(pasang).observe(satu('#langit'));
addEventListener('scroll', segarkan, {passive: true});
addEventListener('resize', segarkan);
if (langit) akar.classList.add('hidup');
satu('#langit').addEventListener('webglcontextlost', () => akar.classList.remove('hidup', 'edar'));

kartu.forEach((k, i) => {
  const a = satu('a', k), nama = satu('b', k);
  nama.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { s.sorot = i; segarkan(); } });
  nama.addEventListener('pointerleave', () => { s.sorot = null; segarkan(); });
  a.addEventListener('focus', () => { if (a.matches(':focus-visible')) ke(i); });
});
panggung.addEventListener('keydown', e => {
  const geser = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
  const i = kartu.findIndex(k => k.contains(document.activeElement));
  if (!geser || i < 0) return;
  e.preventDefault();
  satu('a', kartu[jepit(i + geser, 0, kartu.length - 1)]).focus({preventScroll: true});
});

/* Orbitnya juga bisa diputar dengan menarik kartu, atau menggeser jari ke samping */
let tarik = null;
panggung.addEventListener('dragstart', e => e.preventDefault());
panggung.addEventListener('pointerdown', e => {
  if (akar.classList.contains('edar') && e.button === 0 && e.target.closest('.gambar')) tarik = {x: e.clientX, y: scrollY, jauh: 0};
});
addEventListener('pointermove', e => {
  if (!tarik) return;
  const geser = tarik.x - e.clientX;
  tarik.jauh = Math.max(tarik.jauh, Math.abs(geser));
  if (tarik.jauh > 6) scrollTo({top: tarik.y + geser / (panggung.clientWidth * .3) * LANGKAH * panggung.clientHeight, behavior: 'instant'});
});
const lepas = () => {
  if (!tarik) return;
  const {jauh} = tarik;
  tarik = null;
  if (jauh <= 6) return;
  panggung.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); }, {capture: true, once: true});
  setTimeout(() => ke(depan));
};
addEventListener('pointerup', lepas);
addEventListener('pointercancel', () => { tarik = null; });

/* ---------- Kursor: matahari, dan jendela ke foto aslinya ---------- */

addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  s.kursor = [e.clientX, e.clientY];
  s.buka_lensa = true;
  segarkan();
}, {passive: true});
akar.addEventListener('pointerleave', () => { s.buka_lensa = false; segarkan(); });
bagian[0].addEventListener('click', e => {   // di HP: sentuh untuk membuka, sentuh lagi untuk menutup
  if (matchMedia('(hover: hover)').matches || e.target.closest('a')) return;
  s.buka_lensa = !s.buka_lensa;
  s.kursor = s.buka_lensa ? [e.clientX, e.clientY] : s.kursor;
  segarkan();
});
addEventListener('scroll', () => { if (matchMedia('(hover: none)').matches && s.buka_lensa) { s.buka_lensa = false; s.kursor = null; } }, {passive: true});

/* ---------- Pembuka: satu titik menjadi bulan, bulannya menjadi empat huruf O, huruf lain beterbangan, lalu debu menjadi potret ---------- */

// Arah datang tiap huruf, dalam lebar dan tinggi layar
const DATANG = [[-.3, -.5], [.05, .62], [-.12, -.7], [.1, .6], [.2, -.55], [.34, .3]];
let akhiri = () => {};

function bukaLayar() {
  const T = innerHeight, L = akar.clientWidth, jalan = [];
  const animasi = (el, kunci, opsi) => jalan.push(el.animate(kunci, {fill: 'backwards', ...opsi}));
  let hidup = true;
  s.buka = s.lahir = 0;
  semua('.o').forEach((o, i) => {
    const k = o.getBoundingClientRect(), pusat = `translate(${L / 2 - k.left - k.width / 2}px,${T * .46 - k.top - k.height / 2}px)`, besar = Math.min(T * .34, L * .5) / k.width;
    animasi(o, [
      {transform: `${pusat} scale(.03)`, opacity: i ? 0 : 1, easing: 'cubic-bezier(.3,.6,.2,1)'},
      {transform: `${pusat} scale(${besar})`, opacity: i ? 0 : 1, offset: .5, easing: 'linear'},
      {transform: `${pusat} scale(${besar})`, opacity: 1, offset: .54, easing: 'cubic-bezier(.6,0,.1,1)'},
      {transform: 'none', opacity: 1},
    ], {duration: 1750, delay: 0});
  });
  gerak(1000, t => { s.lahir = t; }, () => hidup, t => landai(t));
  semua('.judul b').forEach((b, i) => {
    const [x, y] = DATANG[i], putar = (i % 2 ? 1 : -1) * (40 + i * 13 % 50);
    animasi(b, [
      {transform: `translate(${x * L}px,${y * T}px) rotate(${putar}deg) scale(.5)`, opacity: 0, easing: 'cubic-bezier(.25,.3,.5,1)'},
      {transform: `translate(${(x * .3 - y * .12) * L}px,${(y * .3 + x * .2) * T}px) rotate(${-putar * .5}deg) scale(.9)`, opacity: 1, offset: .5, easing: 'cubic-bezier(.3,.2,.2,1)'},
      {transform: 'none', opacity: 1},
    ], {duration: 1150, delay: 1050 + i * 95});
  });
  gerak(3500, t => { s.buka = tahap(t, .3, 1) === 1 ? 1 : jepit((t - .3) / .7, 0, 1); }, () => hidup, t => t);
  for (const el of [satu('.kepala'), satu('.identitas'), satu('.ajakan')]) animasi(el, {opacity: [0, 1]}, {duration: 600, delay: 2900});
  segarkan();
  akhiri = () => {
    hidup = false;
    s.buka = s.lahir = 1;
    jalan.forEach(j => j.finish());
    segarkan();
  };
}

muka.src = TITIK.muka;
Promise.all([muka.decode(), document.fonts.ready]).finally(() => {
  if (akar.classList.contains('mulai')) {
    akar.classList.remove('mulai');
    if (!scrollY && !document.hidden && langit) {
      bukaLayar();
      for (const e of ['wheel', 'touchmove', 'pointerdown', 'keydown']) addEventListener(e, () => akhiri(), {passive: true, once: true});
    }
  }
  segarkan();
});

/* ---------- Grafik titik ---------- */

/* Tiap digit adalah roda 0 sampai 9 yang bergulir ke angka barunya. Teks utuhnya tetap ada untuk pembaca layar. */
const pena = document.createElement('canvas').getContext('2d');
function tulisAngka(b, teks) {
  pena.font = '600 100px Gantari';
  const pola = teks.replace(/\d/g, '0');
  if (b.dataset.pola !== pola) {
    b.dataset.pola = pola;
    b.innerHTML = '<span class="samar"></span>' + teks.replace(/\d|\D+/g, h => /\d/.test(h)
      ? '<span class="roda" aria-hidden="true"><span>0\n1\n2\n3\n4\n5\n6\n7\n8\n9</span></span>'
      : `<span aria-hidden="true">${h}</span>`);
  }
  b.firstChild.textContent = teks;
  const digit = teks.match(/\d/g);
  semua('.roda', b).forEach((r, i) => {
    r.style.setProperty('--d', digit[i]);
    r.style.width = pena.measureText(digit[i]).width / 100 + 'em';
  });
}

/* Kalimat hasil untuk tiap posisi garis. sisi: true berarti semua titik di kanan garis yang dipilih, false berarti hanya pekan itu.
   sel: banyaknya nilai bulat di sumbu (skor atau pekan). Tanpa sel, sumbunya dianggap menerus. */
const HASIL = {
  hoaks: {min: -8, maks: 8, sisi: true, isi: (d, v) => {
    const [benar, lolos, tuduh] = d.ambang[v];
    return {benar, lolos, tuduh};
  }},
  churn: {min: 2, maks: 85, sisi: true, isi: (d, v) => {
    const [hubungi, kena, uang] = d.ambang[v];
    return {batas: v + '%', hubungi, kena, uang: (uang < 0 ? '-$' : '$') + angka.format(Math.abs(uang))};
  }},
  kredit: {min: 430, maks: 650, sisi: true, sel: 370, isi: (d, v) => {
    const [tolak, macet, uang] = d.ambang[v];
    return {batas: v, tolak: persen(tolak), macet: persen(macet), uang: juta(uang)};
  }},
  penjualan: {min: 0, maks: 86, sisi: false, sel: 87, isi: (d, v) => {
    const [pesanan, telat] = d.pekan[v];
    const tanggal = new Date(Date.UTC(2017, 0, 2 + 7 * v));
    return {pekan: tanggal.toLocaleDateString('id-ID', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'}),
      pesanan, telat: pesanan ? Math.round(telat / pesanan * 100) + '%' : '0%'};
  }},
};

/* Acak yang selalu sama, supaya susunan titiknya tidak berubah saat digambar ulang */
function acak(benih) {
  return () => {
    benih = benih + 0x6D2B79F5 | 0;
    let t = Math.imul(benih ^ benih >>> 15, 1 | benih);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const bola = ['#000', '#c9300f'].map(warna => {
  const k = Object.assign(document.createElement('canvas'), {width: 40, height: 40}), c = k.getContext('2d');
  c.fillStyle = warna;
  c.arc(20, 20, 19, 0, 7);
  c.fill();
  return k;
});

/* Grafik satu karya. Titiknya mula-mula tercampur di satu cakram, lalu masing-masing jatuh ke kolomnya di sumbu. */
function siapkanBagan(kanvas, data, aturan, pilihan) {
  const r = acak(7), titik = [...data.merah.map(x => [x, 1]), ...data.hitam.map(x => [x, 0])], N = titik.length;   // merah dulu, jadi merah berada di dasar kolom
  const urut = titik.map(() => r()).map((v, i) => [v, i]).sort((a, b) => a[0] - b[0]);
  const nomor = [];
  urut.forEach(([, i], j) => { nomor[i] = j; });
  const c = kanvas.getContext('2d'), {sel = 1000, sisi} = aturan;
  let w, h, d, letak = [], jariCakram, bercampur = 1;

  function ukur() {
    const k = Math.min(devicePixelRatio || 1, 2);
    w = kanvas.clientWidth;
    h = kanvas.clientHeight;
    kanvas.width = Math.round(w * k);
    kanvas.height = Math.round(h * k);
    c.setTransform(k, 0, 0, k, 0, 0);
    // Satu kolom berisi n sel yang utuh, supaya tingginya tidak belang. Dipilih titik terbesar yang masih muat tanpa celah lebar antarkolom.
    let n, lebar, isi;
    const tumpuk = n => { isi = new Array(Math.ceil(sel / n)).fill(0); for (const [x] of titik) isi[Math.floor(x / n)]++; return Math.max(...isi); };
    d = 0;
    for (let a = 1; a <= (sisi ? 60 : 1); a++) {
      const puncak = tumpuk(a);
      for (const b of sisi ? [3] : [1, 2, 3, 4]) {
        const penuh = a * w / sel / b, muat = Math.min(penuh, (h - 6) / Math.ceil(puncak / b));
        if (muat > d && (!sisi || muat > .88 * penuh)) [d, n, lebar] = [muat, a, b];
      }
    }
    isi = [];
    jariCakram = Math.min(h * .97, w * .44);
    letak = titik.map(([x], i) => {
      const k = Math.floor(x / n), ke = isi[k] ??= 0, a = nomor[i] * 2.39996323, q = jariCakram * Math.sqrt((nomor[i] + .5) / N);
      isi[k]++;
      return [w / 2 + q * Math.cos(a), h + q * Math.sin(a), (k + .5) * n * w / sel + (ke % lebar - (lebar - 1) / 2) * d, h - (Math.floor(ke / lebar) + .5) * d];
    });
  }

  function gambar(t = bercampur) {
    bercampur = t;
    if (!w) return;
    const garis = pilihan(), besar = d * .43, awal = jariCakram * Math.sqrt(Math.PI / N) * .43, dekat = (garis * (sel - 1) + .5) / sel;
    c.clearRect(0, 0, w, h);
    for (const terpilih of [false, true]) {
      titik.forEach(([, m], i) => {
        const [x0, y0, x1, y1] = letak[i], kena = t < 1 || (sisi ? x1 / w >= garis : Math.abs(x1 / w - dekat) < .5 / sel);
        if (kena !== terpilih) return;
        const u = landai(jepit(t * 1.9 - x1 / w * .9, 0, 1)), j = campur(awal, besar, u);
        c.globalAlpha = kena ? 1 : m ? .55 : .3;
        c.drawImage(bola[m], campur(x0, x1, u) - j, campur(y0, y1, u) - Math.sin(Math.PI * u) * h * .12 - j, 2 * j, 2 * j);
      });
    }
    c.globalAlpha = 1;
    if (t >= 1 && sisi) c.fillRect(garis * w - 1, 12, 2, h);
  }
  new ResizeObserver(() => { if (kanvas.clientWidth) { ukur(); gambar(); } }).observe(kanvas);
  return gambar;
}

/* ---------- Satu karya, dibuka dari kartunya ---------- */

const karya = semua('.karya'), layar = document.createElement('dialog'), bagan = {};
let giliran = 0;
layar.className = 'layar';
layar.innerHTML = '<p class="bilah"><button class="tombol" type="button">Kembali</button></p>';
layar.append(...karya);
satu('.kumpulan').remove();
document.body.append(layar);

karya.forEach((el, nomor) => {
  const nama = el.id, data = window.DATA?.[nama], aturan = HASIL[nama], n = (nomor + 1) % karya.length;
  Object.assign(satu('h3', el), {id: 'judul-' + nama, tabIndex: -1});
  el.insertAdjacentHTML('beforeend', `<p class="lanjut"><a href="#${karya[n].id}"><span>Lanjut ke</span>${satu('b', kartu[n]).textContent}</a></p>`);
  if (!data) return satu('.bagan', el)?.remove();   // website, atau data.js gagal dimuat

  const geser = satu('input', el), hasil = satu('.hasil', el);
  bagan[nama] = siapkanBagan(satu('canvas', el), data, aturan, () => (geser.value - geser.min) / (geser.max - geser.min));
  const kalimat = [...hasil.childNodes].map(k => k.dataset?.a ?? k);
  function tulis() {
    const v = jepit(+geser.value, aturan.min, aturan.maks);   // garis dijaga di rentang yang dihitung
    if (v !== +geser.value) geser.value = v;
    const isi = aturan.isi(data, v);
    for (const k in isi) {
      isi[k] = typeof isi[k] === 'number' ? angka.format(isi[k]) : isi[k];
      tulisAngka(satu(`[data-a=${k}]`, hasil), isi[k]);
    }
    geser.setAttribute('aria-valuetext', kalimat.map(k => isi[k] ?? k.data).join(''));
    bagan[nama]();
  }
  geser.addEventListener('input', tulis);
  tulis();
  document.fonts.ready.then(tulis);   // lebar angkanya baru pasti setelah hurufnya dimuat
});

/* Tiga kursor, masing-masing bernama alat yang dipakai di karya itu, membangun judul, grafik, dan hasilnya */
function bangun(el, berlaku) {
  const alat = el.dataset.alat.split(','), dasar = el.getBoundingClientRect();
  const sasaran = [satu('.kata', el), satu('canvas, .papan', el), satu('.hasil', el)];
  [[0, 520], [180, 1000], [420, 620]].forEach(([tunda, lama], i) => {
    const t = sasaran[i];
    if (!t) return;
    const k = t.getBoundingClientRect(), x = k.left - dasar.left - 8, y = k.top - dasar.top - 6, w = k.width + 16, h = Math.min(k.height, layar.clientHeight - k.top) + 12;
    const kotak = Object.assign(document.createElement('div'), {className: 'seleksi'}), tangan = Object.assign(document.createElement('div'), {className: 'penunjuk'});
    tangan.innerHTML = `<svg viewBox="0 0 20 22"><path d="M2 1l15 8.2-6.6 1.7L7 17z" fill="currentColor" stroke="#fff" stroke-width="1.4" stroke-linejoin="round"/></svg><span>${alat[i]}</span>`;
    Object.assign(kotak.style, {left: x + 'px', top: y + 'px'});
    el.append(kotak, tangan);
    const datang = 260, pergi = 340, total = tunda + datang + lama + pergi, dari = [[-.1, .7], [1.05, .9], [.8, 1.1]][i], ke_ = [[.3, -.2], [1.1, .4], [1.08, -.1]][i];
    const titik = ([a, b]) => `translate(${a * dasar.width}px,${b * layar.clientHeight}px)`, sudut = `translate(${x}px,${y}px)`, ujung = `translate(${x + w}px,${y + h}px)`;
    tangan.animate([
      {transform: titik(dari), opacity: 1, easing: 'cubic-bezier(.3,.7,.3,1)'},
      {transform: sudut, opacity: 1, offset: datang / (total - tunda), easing: 'cubic-bezier(.4,0,.2,1)'},
      {transform: ujung, opacity: 1, offset: (datang + lama) / (total - tunda), easing: 'cubic-bezier(.6,0,.9,.6)'},
      {transform: titik(ke_), opacity: 0},
    ], {duration: total - tunda, delay: tunda, fill: 'both'}).onfinish = () => { tangan.remove(); kotak.remove(); };
    kotak.animate([
      {width: 0, height: 0, opacity: 0}, {width: 0, height: 0, opacity: 1, offset: datang / (total - tunda), easing: 'cubic-bezier(.4,0,.2,1)'},
      {width: w + 'px', height: h + 'px', opacity: 1, offset: (datang + lama) / (total - tunda)}, {width: w + 'px', height: h + 'px', opacity: 0},
    ], {duration: total - tunda, delay: tunda, fill: 'both'});
    if (i === 2) t.animate({clipPath: ['inset(0 100% 100% 0)', 'inset(0 -20px -20px 0)']}, {duration: lama, delay: tunda + datang, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards'});
  });
  if (bagan[el.id]) setTimeout(() => gerak(1150, t => bagan[el.id](t), berlaku, t => t), 440);
}

/* Kartu membesar menjadi satu halaman penuh, atau mengecil kembali ke orbitnya */
function jendela(i, arah) {
  const k = gambarKartu[i].getBoundingClientRect(), skala = k.width / layar.clientWidth;
  return layar.animate({
    transform: [`translate(${k.left}px,${k.top}px) scale(${skala})`, 'none'],
    clipPath: [`inset(0 0 ${Math.max(layar.clientHeight - k.height / skala, 0)}px)`, 'inset(0)'],
    opacity: [0, 1, 1, 1, 1],
  }, {duration: tenang ? 0 : 600, easing: 'cubic-bezier(.6,0,.2,1)', direction: arah, fill: 'both'});
}

function rute() {
  const i = karya.findIndex(k => '#' + k.id === location.hash), ini = ++giliran, berlaku = () => ini === giliran;
  if (i < 0) return layar.open && tutup();
  const el = karya[i];
  karya.forEach((k, j) => { k.hidden = i !== j; });
  semua('.seleksi,.penunjuk', layar).forEach(x => x.remove());
  layar.setAttribute('aria-labelledby', 'judul-' + el.id);
  layar.scrollTop = 0;
  const mulai = () => {
    if (!berlaku()) return;
    layar.classList.add('penuh');
    akar.classList.add('tertutup');
    ke(i, 'instant');   // supaya saat ditutup, kartunya sudah berada di depan bulan
    s.pos = i;
    if (tenang) bagan[el.id]?.(1);
    else bangun(el, berlaku);
  };
  if (!tenang) bagan[el.id]?.(0);
  if (layar.open) {   // karya berikutnya naik dari bawah
    el.animate({transform: ['translateY(100%)', 'none']}, {duration: tenang ? 0 : 480, easing: 'cubic-bezier(.3,0,.1,1)'}).onfinish = mulai;
    satu('h3', el).focus({preventScroll: true});
  } else {
    layar.showModal();
    if (document.readyState !== 'complete') mulai();
    else jendela(i, 'normal').onfinish = e => { e.target.cancel(); mulai(); };
  }
}

function tutup() {
  giliran++;
  layar.getAnimations().forEach(a => a.cancel());   // ditutup sebelum selesai membuka
  layar.classList.remove('penuh');
  akar.classList.remove('tertutup');
  lukis(performance.now());
  jendela(karya.findIndex(k => !k.hidden), 'reverse').onfinish = e => { layar.close(); e.target.cancel(); };
}
layar.addEventListener('close', () => {
  layar.classList.remove('penuh');
  akar.classList.remove('tertutup');
  segarkan();
  const i = karya.findIndex(k => !k.hidden);
  if (location.hash.slice(1) === karya[i].id) history.replaceState(null, '', location.pathname + location.search);
  satu('a', kartu[i]).focus({preventScroll: true});
});
satu('.bilah button', layar).addEventListener('click', tutup);
layar.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
addEventListener('hashchange', rute);
tandai(0);
pasang();
rute();

/* ---------- Kontak ---------- */

/* Salin email: huruf alamatnya berbalik satu per satu menjadi "Tersalin", lalu kembali */
function balikHuruf(el, menjadi) {
  const dari = [...el.textContent];
  el.replaceChildren(...Array.from({length: Math.max(dari.length, menjadi.length)}, (_, i) => {
    const h = document.createElement('span');
    h.className = 'huruf';
    h.textContent = dari[i] ?? '';
    setTimeout(() => { h.textContent = menjadi[i] ?? ''; }, i * 16 + 120);
    if (!tenang) h.animate({transform: ['none', 'rotateX(90deg)', 'rotateX(-90deg)', 'none'], offset: [0, .499, .5, 1]}, {duration: 240, delay: i * 16});
    return h;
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
