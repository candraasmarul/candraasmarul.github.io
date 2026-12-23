/* Potret dan bulan dari 24.000 titik, digambar dengan WebGL. Tempat tiap titik dihitung di kartu grafis,
   jadi halaman hanya mengirim beberapa angka tiap kali ada yang bergerak. Titiknya dibuat oleh alat/siapkan_titik.py. */
window.siapkanLangit = (kanvas, {kotak, cakram, bulan, isi, titik, lubang}) => {
  const gl = kanvas.getContext('webgl', {antialias: false, depth: false, powerPreference: 'low-power'});
  if (!gl) return null;

  const TITIK = `
precision highp float;
attribute vec4 a;      // xy: tempat di potret (satuan foto) atau di bulan (jari-jari = 1). zw: tujuan saat potretnya bubar
attribute vec4 b;      // jenis (0 bulan, 1 pengisi bulan, 2 debu orbit), terang, terang di bulan, acak
uniform vec3 layar;    // lebar, tinggi, kerapatan piksel
uniform vec3 foto;     // sudut kiri atas foto, piksel per satuan foto
uniform vec3 tempat;   // tengah bulan, jari-jari
uniform vec3 suria;    // arah cahaya
uniform vec4 kursor;   // tempat, jari-jari, kuat
uniform vec4 gerak;    // buka, bubar, putaran orbit, terang orbit
uniform vec2 bentuk;   // besar titik, tampak
varying float terang, jari;
float acak(float n) { return fract(sin(n * 91.17 + 3.1) * 43758.547); }
float sinar(vec2 q) {  // hukum Lommel-Seeliger: bulan purnama terang merata sampai ke tepinya
  float z = sqrt(max(0., 1. - dot(q, q))), m = dot(vec3(q, z), suria);
  return m <= 0. ? 0. : 2. * m / (m + z);
}
void main() {
  float r = b.w, r2 = acak(r), r3 = acak(r + 7.), potret = step(.5, b.x);
  vec2 q = potret > .5 ? a.zw : a.xy, p;
  float diBulan = mix(.07, .42 + .58 * (potret > .5 ? b.z : b.y), min(sinar(q), 1.));
  jari = tempat.z * bentuk.x;
  p = tempat.xy + q * tempat.z;
  terang = diBulan;

  if (potret > .5) {
    float t = smoothstep(r * .5, r * .5 + .5, gerak.y);
    vec2 awal = foto.xy + a.xy * foto.z;
    if (b.x > 1.5) {   // debu: a.zw = sudut dan jarak di orbit
      float s = a.z + gerak.z * (.6 + .5 / a.w), x = cos(s) * a.w, z = sin(s) * a.w;
      q = vec2(x, z * .25);
      p = tempat.xy + q * tempat.z;
      terang = gerak.w * (.3 + .5 * b.y) * (.62 + .38 * z / a.w) * (z < 0. && dot(q, q) < 1. ? 0. : 1.);
    }
    vec2 d = p - awal;
    p = mix(awal, p, t) + (vec2(-d.y, d.x) * (r2 - .5) * .7 + vec2(r2 - .5, r3 - .6) * layar.y * .3) * sin(3.1416 * t);
    terang = mix(.5 + .5 * b.y, terang, t);
    jari = mix(foto.z * 540. * bentuk.x, jari, t);
    terang *= mix(1., smoothstep(kursor.z * .62, kursor.z * .98, distance(p, kursor.xy)), kursor.w * (1. - t));
  }

  if (gerak.x < 1.) {   // pembuka: debu memenuhi layar, lalu berkumpul. Bulan lebih dulu, potretnya menyusul.
    float mulai = potret * .26 + r * .2, t = smoothstep(mulai, mulai + .54, gerak.x);
    vec2 debu = vec2(r2, r3) * layar.xy * 1.1 - layar.xy * .05, d = p - debu;
    p = mix(debu, p, t) + vec2(-d.y, d.x) * (r - .5) * .55 * sin(3.1416 * t);
    terang = mix(.25 + .65 * r, terang, t) * smoothstep(0., .1, gerak.x - r3 * .08);
  }

  vec2 jauh = p - kursor.xy;   // titik menyibak pelan dari tepi lingkaran kursor
  float e = length(jauh) / max(kursor.z, 1.);
  p += jauh / max(length(jauh), 1.) * kursor.w * kursor.z * .16 * smoothstep(1.5, 1., e) * smoothstep(.3, 1., e);

  terang *= bentuk.y * mix(.2, 1., smoothstep(16., 92., p.y));   // memudar di belakang menu
  jari = max(jari, .62);
  gl_Position = vec4(p.x / layar.x * 2. - 1., 1. - p.y / layar.y * 2., 0., 1.);
  gl_PointSize = (jari * layar.z + 1.) * 2.;
  if (terang < .01) gl_Position = vec4(2., 2., 0., 1.);
}`, WARNA = `
precision highp float;
uniform vec3 layar;
varying float terang, jari;
void main() {
  float s = jari * layar.z, d = length(gl_PointCoord - .5) * (s + 1.) * 2.;
  gl_FragColor = vec4(.902, .91, .925, 1.) * terang * clamp(s + .5 - d, 0., 1.);
}`;

  const program = gl.createProgram();
  for (const [jenis, isiKode] of [[gl.VERTEX_SHADER, TITIK], [gl.FRAGMENT_SHADER, WARNA]]) {
    const s = gl.createShader(jenis);
    gl.shaderSource(s, isiKode);
    gl.compileShader(s);
    gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // Tiap titik disimpan dalam 3 byte: x 11 bit, y 11 bit, terang 2 bit
  const buka = teks => {
    const s = atob(teks);
    return Array.from({length: s.length / 3}, (_, i) => {
      const v = s.charCodeAt(3 * i) << 16 | s.charCodeAt(3 * i + 1) << 8 | s.charCodeAt(3 * i + 2);
      return [(v >> 13) + kotak[0], (v >> 2 & 2047) + kotak[1], (v & 3) / 3];
    });
  };
  const diCakram = ([x, y]) => [(x - cakram[0]) / cakram[2], (y - cakram[1]) / cakram[2]];
  const semua = buka(titik), pengisi = buka(lubang), banyak = semua.length, data = new Float32Array(banyak * 8);
  semua.forEach((t, i) => {
    const jenis = i < bulan ? 0 : i < bulan + isi ? 1 : 2, r = Math.random();
    const asal = jenis ? t.slice(0, 2) : diCakram(t);
    const tuju = jenis === 0 ? [0, 0] : jenis === 1 ? diCakram(pengisi[i - bulan]) : [Math.random() * 2 * Math.PI, 1.45 + 1.5 * Math.random() ** .62];
    data.set([...asal, ...tuju, jenis, t[2], jenis === 1 ? pengisi[i - bulan][2] : 0, r], i * 8);
  });
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  ['a', 'b'].forEach((nama, i) => {
    const l = gl.getAttribLocation(program, nama);
    gl.enableVertexAttribArray(l);
    gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 32, 16 * i);
  });
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const u = Object.fromEntries(['layar', 'foto', 'tempat', 'suria', 'kursor', 'gerak', 'bentuk'].map(n => [n, gl.getUniformLocation(program, n)]));

  let ukuran = [1, 1, 1];
  const langit = {
    ukur() {
      const w = kanvas.clientWidth, h = kanvas.clientHeight, s = Math.min(devicePixelRatio || 1, 2);
      kanvas.width = Math.round(w * s);
      kanvas.height = Math.round(h * s);
      ukuran = [w, h, s];
      gl.viewport(0, 0, kanvas.width, kanvas.height);
    },
    gambar({foto, tempat, suria, kursor, gerak, besar = .00284, tampak = 1}) {
      gl.uniform3fv(u.layar, ukuran);
      gl.uniform3fv(u.foto, foto);
      gl.uniform3fv(u.tempat, tempat);
      gl.uniform3fv(u.suria, suria);
      gl.uniform4fv(u.kursor, kursor);
      gl.uniform4fv(u.gerak, gerak);
      gl.uniform2f(u.bentuk, besar, tampak);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.POINTS, 0, banyak);
    },
  };
  langit.ukur();
  return langit;
};
