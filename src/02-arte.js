// ---------- Arte: todo el pixel art se dibuja por código ----------
const T = 16;
const _col = {};
function col(h) {
  if (typeof h === 'number') return h;
  let c = _col[h]; if (c !== undefined) return c;
  let s = h.slice(1); if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const n = parseInt(s, 16);
  return _col[h] = ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
}
const mezcla = (c, d, t) => {
  const r = lerp(c & 255, d & 255, t), g = lerp((c >> 8) & 255, (d >> 8) & 255, t), b = lerp((c >> 16) & 255, (d >> 16) & 255, t);
  return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
};
const PAL = {
  madera: ['#3b2417', '#5c3a21', '#7d5330', '#a47443', '#c99a63'],
  maderaO: ['#24180f', '#3c281a', '#573c26', '#735236', '#906a48'],
  corteza: ['#2d1f1a', '#46322a', '#5f473a', '#7a604d', '#97806a'],
  abedul: ['#6d6a63', '#a19c90', '#cfc9b9', '#ece6d4', '#fbf7ea'],
  hoja: ['#1d3b26', '#2b5a30', '#437c39', '#68a043', '#9cc659'],
  hojaO: ['#142a24', '#1d4032', '#2c5a3d', '#427746', '#639453'],
  hojaA: ['#5c2f1a', '#93491f', '#c26d25', '#e39a35', '#f6c95a'],
  pino: ['#10261f', '#19392d', '#25523a', '#377048', '#559058'],
  nieve: ['#7f95b5', '#a9bed6', '#cfdeec', '#ecf4fa', '#ffffff'],
  pantano: ['#1a1d17', '#2b3024', '#414733', '#5a6143', '#787f57'],
  piedra: ['#30343c', '#4a505a', '#6b737c', '#8f989e', '#b8c0c2'],
  piedraC: ['#4b4a50', '#6c6b70', '#908f90', '#b4b3ae', '#d5d4ca'],
  silex: ['#2c2f38', '#454b58', '#66707f', '#93a0ab', '#cbd6d9'],
  cobre: ['#4b2217', '#7c3a22', '#b05a30', '#d98549', '#f7b87a'],
  estano: ['#454b52', '#6b737b', '#99a2a7', '#c3cac9', '#e8ece5'],
  bronce: ['#4e2f12', '#7d5019', '#b27a28', '#dda645', '#f8d985'],
  hierro: ['#2f343d', '#4d545f', '#737c87', '#a0aab1', '#d2dadb'],
  plata: ['#4c5a72', '#7588a1', '#a6bacb', '#d2e1e8', '#fbffff'],
  negro: ['#14171c', '#252a31', '#3b4349', '#5a6864', '#8ba48c'],
  oro: ['#6b430f', '#a86f16', '#dea127', '#f6cf4d', '#fff3a3'],
  piel: ['#8c4f38', '#bd7650', '#e3a477', '#f6c99b', '#ffe3bd'],
  jabali: ['#2b1a17', '#4a2f26', '#6b4736', '#8c634a', '#ac8464'],
  ciervo: ['#4a2918', '#744425', '#9c6335', '#c08850', '#dcb07c'],
  lobo: ['#39404d', '#586273', '#808b9a', '#aeb8c0', '#dfe5e5'],
  uro: ['#1f1614', '#382825', '#544039', '#725b50', '#957c6b'],
  trasgo: ['#1f2f27', '#31493a', '#4a6a4e', '#6b8c60', '#95b07c'],
  trol: ['#1d2f45', '#2c4a66', '#43698a', '#658fac', '#93b8cb'],
  hueso: ['#6a5d4c', '#97886d', '#c5b694', '#e6dab9', '#fbf5de'],
  muerto: ['#20291f', '#364331', '#526048', '#728164', '#98a487'],
  hielo: ['#2c5080', '#4680b0', '#76b4d8', '#aedcf0', '#e6fbff'],
  fuego: ['#7d1b12', '#c43a15', '#f0761c', '#fdb83a', '#fff2a0'],
  carne: ['#5e1c21', '#8f2f30', '#bd4c43', '#dd7a66', '#f3ae95'],
  cuero: ['#3a2217', '#5d3a24', '#855735', '#ab7a4c', '#cda06c'],
  lana: ['#8a7f73', '#b0a596', '#d1c8b6', '#ebe4d2', '#fffbee'],
  rojo: ['#4d1420', '#7b1f2a', '#ab3334', '#d15746', '#ee8d6d'],
  azul: ['#1b2850', '#28407a', '#3c62a4', '#5f8ecb', '#94bfe6'],
  verde: ['#1b3a2a', '#28563a', '#3a7750', '#5b9a68', '#8dbf87'],
  morado: ['#2c1c45', '#46306b', '#664a93', '#8c70b8', '#bba4da'],
  bruma: ['#3e6f7a', '#5fa0a5', '#8accc7', '#bbeae0', '#eefff8'],
  veneno: ['#26401c', '#40671f', '#669527', '#97c53b', '#d3ef78'],
  paja: ['#5b3f1c', '#87632a', '#b28b3e', '#d6b35a', '#f0d98a'],
  agua: ['#143152', '#1d4a72', '#2c6a92', '#4a90b2', '#86c1d1'],
  barro: ['#2a211c', '#40332a', '#5a493a', '#76614c', '#947d62'],
  ambar: ['#7a3a0c', '#b8620f', '#e8941f', '#fbc44c', '#fff0a8'],
  savia: ['#4f6a1a', '#7b9a22', '#acc638', '#d3e567', '#f5fbb0']
};
const NEGRO = '#17131c';

// Densidad del arte: cuántos píxeles reales hay por cada píxel lógico (1 clásico, 2 alta, 3 máxima)
let HD = 2;
// Las hojas de sprites guardan su tamaño lógico; el dibujo fino vive en .hd y drawImage lo usa solo
{ const C = CanvasRenderingContext2D.prototype, dr = C.drawImage; C.drawImage = function (i, a, b, c, d, e, f, g, h) { const H = i.hd; if (!H) return dr.apply(this, arguments); const n = arguments.length; if (n === 3) return dr.call(this, H, a, b, i.width, i.height); if (n === 5) return dr.call(this, H, a, b, c, d); const k = H.width / i.width; return dr.call(this, H, a * k, b * k, c * k, d * k, e, f, g, h); }; }
// rampa continua: entre tono y tono de la paleta hay 8 pasos intermedios
const _ramp = new WeakMap();
function rampa(pal) { let r = _ramp.get(pal); if (r) return r; const n = pal.length, P = pal.map(col), N = n * 8; r = new Uint32Array(N); for (let i = 0; i < N; i++) { const f = clamp((i + .5) / 8 - .5, 0, n - 1), a = Math.min(n - 1, Math.floor(f)), b = Math.min(n - 1, a + 1); r[i] = mezcla(P[a], P[b], suave(f - a)); } _ramp.set(pal, r); return r; }
const _osc = new Map();
function oscura(c) { let o = _osc.get(c); if (o === undefined) { o = mezcla(mezcla(c, col('#1a1030'), .62), 0xff000000, .3); _osc.set(c, o); } return o; }
const grano = (c, X, Y) => { const g = ruido(X / 2.3, Y / 2.3, 17) * .6 + hash(X, Y, 18) * .4 - .5; return g > 0 ? mezcla(c, 0xffd0f0ff, g * .2) : mezcla(c, 0xff20101a, -g * .3); };
class Px {
  constructor(w, h, k = HD) { this.k = k; this.lw = w; this.lh = h; this.w = w * k; this.h = h * k; this.d = new Uint32Array(this.w * this.h); }
  p(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.lw || y >= this.lh) return this; const v = col(c), k = this.k; if (k === 1) { this.d[y * this.w + x] = v; return this; } const i = y * k * this.w + x * k; for (let b = 0; b < k; b++) for (let a = 0; a < k; a++) this.d[i + b * this.w + a] = v; return this; }
  f(X, Y, v) { if (X >= 0 && Y >= 0 && X < this.w && Y < this.h) this.d[Y * this.w + X] = v; }
  g(x, y) { x |= 0; y |= 0; return x >= 0 && y >= 0 && x < this.lw && y < this.lh ? this.d[(y * this.k + (this.k >> 1)) * this.w + x * this.k + (this.k >> 1)] : 0; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  // recorre los píxeles finos de un rectángulo lógico; fn(x, y) recibe decimales y devuelve color o nada
  fino(x0, y0, x1, y1, fn) { const k = this.k; for (let Y = Math.max(0, Math.floor(y0 * k)); Y < Math.min(this.h, y1 * k); Y++) for (let X = Math.max(0, Math.floor(x0 * k)); X < Math.min(this.w, x1 * k); X++) { const c = fn((X + .5) / k, (Y + .5) / k); if (c) this.d[Y * this.w + X] = typeof c === 'number' ? c : col(c); } return this; }
  // rectángulo sombreado de izquierda (claro) a derecha (oscuro)
  rs(x, y, w, h, p) { const R = rampa(p); return this.fino(x, y, x + w, y + h, (a, b) => R[clamp(Math.floor((.74 - (a - x) / w * .5 + (hash(a * 3 | 0, b * .8 | 0, 7) - .5) * .1) * R.length), 0, R.length - 1)]); }
  l(x1, y1, x2, y2, c) {
    if (this.k === 1) { const n = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1), 1); for (let i = 0; i <= n; i++) this.p(Math.round(lerp(x1, x2, i / n)), Math.round(lerp(y1, y2, i / n)), c); return this; }
    const k = this.k, v = col(c), ax = (Math.round(x1) + .5) * k, ay = (Math.round(y1) + .5) * k, bx = (Math.round(x2) + .5) * k, by = (Math.round(y2) + .5) * k, dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1, R = k * .5;
    for (let Y = Math.floor(Math.min(ay, by) - R); Y <= Math.max(ay, by) + R; Y++) for (let X = Math.floor(Math.min(ax, bx) - R); X <= Math.max(ax, bx) + R; X++) { const t = clamp(((X + .5 - ax) * dx + (Y + .5 - ay) * dy) / L, 0, 1); if (hyp(X + .5 - ax - dx * t, Y + .5 - ay - dy * t) <= R) this.f(X, Y, v); } return this;
  }
  // brizna: hoja fina que se afila y se aclara hacia la punta
  br(x, y, L, c, w, pal) { const k = this.k, R = rampa(pal), N = R.length, n = Math.ceil(L * k * 1.2), b0 = .3 + hash(x * 7 | 0, L * 9 | 0, 3) * .15; for (let i = 0; i <= n; i++) { const t = i / n, X = (x + c * t * t) * k, Y = (y - L * t * (1 - Math.abs(c) * .02 * t)) * k, g = Math.max(1, Math.round(w * (1 - t * .75) * k)), v = R[clamp(Math.floor((b0 + t * .5) * N), 0, N - 1)]; for (let a = 0; a < g; a++) this.f(Math.round(X - g / 2 + a), Math.floor(Y), v); } return this; }
  // elipse con volumen
  e(cx, cy, rx, ry, pal, o = {}) {
    const k = this.k, RA = rampa(pal), N = RA.length, rug = o.r || 0, s = o.s || 1, dt = k > 1 ? .05 : o.d === undefined ? .22 : o.d;
    for (let Y = Math.floor((cy - ry - 2) * k); Y <= (cy + ry + 2) * k; Y++) for (let X = Math.floor((cx - rx - 2) * k); X <= (cx + rx + 2) * k; X++) {
      const x = (X + .5) / k, y = (Y + .5) / k, nx = (x - cx) / rx, ny = (y - cy) / ry; let q = nx * nx + ny * ny; if (q > 1.6) continue;
      if (rug) q += (ruido(x / 2.6, y / 2.6, s) - .5) * rug + (k > 1 ? (ruido(x / 1.1, y / 1.1, s + 3) - .5) * rug * .35 : 0);
      if (q > 1) continue;
      if (o.solo && !(X >= 0 && Y >= 0 && X < this.w && Y < this.h && this.d[Y * this.w + X])) continue;
      const nz = Math.sqrt(Math.max(0, 1 - q)); let l = -nx * .5 - ny * .66 + nz * .55;
      if (rug) { l += (ruido(x / 1.9, y / 1.9, s + 5) - .5) * rug * 1.5; if (k > 1) l += (ruido(x / .85, y / .85, s + 8) - .5) * rug * 1.1; }
      l = l * .5 + .46 + (bayer(X, Y) - .5) * dt + (o.b || 0);
      this.f(X, Y, k === 1 ? col(pal[clamp(Math.floor(l * pal.length), 0, pal.length - 1)]) : RA[clamp(Math.floor(l * N), 0, N - 1)]);
    }
    return this;
  }
  // extremidad: cápsula con volumen
  m(x1, y1, x2, y2, r1, r2, pal, o = {}) {
    const k = this.k, RA = rampa(pal), N = RA.length, dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, R = Math.max(r1, r2);
    for (let Y = Math.floor((Math.min(y1, y2) - R - 1) * k); Y <= (Math.max(y1, y2) + R + 1) * k; Y++) for (let X = Math.floor((Math.min(x1, x2) - R - 1) * k); X <= (Math.max(x1, x2) + R + 1) * k; X++) {
      const x = (X + .5) / k, y = (Y + .5) / k, t = clamp(((x - x1) * dx + (y - y1) * dy) / L, 0, 1), r = lerp(r1, r2, t), ax = x - x1 - dx * t, ay = y - y1 - dy * t, q = hyp(ax, ay) / r;
      if (q > 1) continue;
      let l = (-ax * .7 - ay * .4) / r * .5 + .5 + (bayer(X, Y) - .5) * (k > 1 ? .05 : .2) + (o.b || 0);
      if (o.t) l += (hash(x * (k > 1 ? 1.5 : 1) | 0, y * .5 | 0, 9) - .5) * o.t + (k > 1 ? (hash(X, Y >> 2, 4) - .5) * o.t * .5 : 0);
      this.f(X, Y, k === 1 ? col(pal[clamp(Math.floor(l * pal.length), 0, pal.length - 1)]) : RA[clamp(Math.floor(l * N), 0, N - 1)]);
    }
    return this;
  }
  poli(pts, c) {
    const k = this.k, fn = typeof c === 'function', v0 = fn ? 0 : col(c); let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    SIN_TRAMA = k > 1 ? 1 : 0; for (let Y = Math.floor(y0 * k); Y <= y1 * k; Y++) {
      const xs = [], y = (Y + .5) / k;
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if ((a[1] <= y) !== (b[1] <= y)) xs.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) for (let X = Math.round(xs[i] * k); X < Math.round(xs[i + 1] * k); X++) { const v = fn ? c(Math.floor(X / k), Math.floor(Y / k)) : v0; if (v) this.f(X, Y, fn ? k > 1 ? grano(col(v), X, Y) : col(v) : v); }
    }
    SIN_TRAMA = 0; return this;
  }
  borde(c = NEGRO) {
    const o = this.d.slice(), w = this.w, h = this.h, k = this.k, n = col(c), fijo = c !== NEGRO || k === 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (o[i]) continue; const v = (y < h - 1 && o[i + w]) || (y && o[i - w]) || (x && o[i - 1]) || (x < w - 1 && o[i + 1]); if (v) this.d[i] = fijo ? n : oscura(v);
    }
    if (k > 1 && !fijo) { // luz de canto arriba a la izquierda y sombra de contacto abajo
      const A = this.d; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, v = o[i]; if (!v) continue; const ar = y ? o[i - w] : 0, iz = x ? o[i - 1] : 0, ab = y < h - 1 ? o[i + w] : 0, de = x < w - 1 ? o[i + 1] : 0; if (!ar || !iz) A[i] = mezcla(v, 0xffd8f0ff, ar ? .1 : .2); else if (!ab || !de) A[i] = mezcla(v, 0xff301828, .22); }
    }
    return this;
  }
  espejo() { for (let y = 0; y < this.h; y++) { const f = this.d.subarray(y * this.w, (y + 1) * this.w); f.reverse(); } return this; }
  lienzo() {
    const c = lienzo(this.w, this.h), x = c.getContext('2d'), im = x.createImageData(this.w, this.h);
    new Uint32Array(im.data.buffer).set(this.d); x.putImageData(im, 0, 0); if (this.k === 1) return c; const o = lienzo(this.lw, this.lh); o.hd = c; return o;
  }
}
function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// lienzo lógico con hoja fina detrás; devuelve [lienzo, contexto ya escalado]
function lienzoHD(w, h) { const c = lienzo(w, h); if (HD === 1) return [c, c.getContext('2d')]; c.hd = lienzo(w * HD, h * HD); const x = c.hd.getContext('2d'); x.scale(HD, HD); return [c, x]; }
function spr(w, h, f, borde = NEGRO) { const p = new Px(w, h); f(p); if (borde) p.borde(borde); return p.lienzo(); }
function silueta(c, color) {
  const k = 's' + color; if (c[k]) return c[k]; if (c.hd) { const o = lienzo(c.width, c.height); o.hd = silueta(c.hd, color); return c[k] = o; }
  const o = lienzo(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, o.width, o.height);
  return c[k] = o;
}
const _cache = {};
const memo = (k, f) => _cache[k] || (_cache[k] = f());

// ---------- Personas ----------
// dir: 0 abajo, 1 arriba, 2 derecha. f: 0 quieto, 1-4 pasos
const OJO = ['#cfd6dc', '#ffffff'], PUPILA = ['#141220', '#2a2740'];
// mechones finos que siguen la curva del cráneo
function mechones(p, cx, cy, rx, ry, pal, d) { for (let i = 0; i < 9; i++) { const t = i / 8 * 2 - 1, x = cx + t * rx * .92, a = d === 1 ? -.5 : 0; p.m(cx + t * rx * .25 + a * 2, cy - ry * .82, x + a, cy + ry * (d === 2 ? .75 : .55) * Math.sqrt(1 - t * t * .8), .22, .3, pal, { b: i % 2 ? .2 : -.24 }); } }
// ribetes, pliegues y vendas
function ropaFina(p, cx, y, rx, tun, d) { if (p.k === 1) return; for (const q of [-.55, .05, .6]) p.m(cx + q * rx, 22.2 + y, cx + q * rx * 1.15, 24 + y, .28, .32, tun, { b: -.28 }); p.fino(cx - rx, 23.2 + y, cx + rx, 24.3 + y, (a, b) => p.g(a, b) ? (((a * 2.2 | 0) + (b * 2 | 0)) % 3 ? PAL.oro[2] : PAL.maderaO[2]) : 0); if (d === 0) { p.m(cx - 2.2, 14.6 + y, cx, 17.4 + y, .4, .35, PAL.oro, { b: -.1 }); p.m(cx + 2.2, 14.6 + y, cx, 17.4 + y, .4, .35, PAL.oro, { b: -.1 }); } }
// placas y remaches
function mallaFina(p, cx, cy, rx, ry, m) { if (p.k === 1) return; const R = rampa(m), N = R.length; p.fino(cx - rx, cy - ry, cx + rx, cy + ry, (a, b) => { const u = (a - cx) / rx, v = (b - cy) / ry; if (u * u + v * v > .86) return 0; const fi = Math.floor(b / 1.2), q = ((a + (fi & 1) * .7) % 1.4) / 1.4 - .5, w = b / 1.2 % 1; return R[clamp(Math.floor((.6 - u * .22 - v * .2 + (w < .3 ? .16 : w > .72 ? -.2 : 0) - Math.abs(q) * .24) * N), 0, N - 1)]; }); p.m(cx - rx * .9, cy + ry * .78, cx + rx * .9, cy + ry * .78, .45, .45, m, { b: .18 }); }
function persona(L, dir, f) {
  // f: 0 quieto, 1-8 ciclo completo de paso
  return spr(26, 32, p => {
    const fa = (f - 1) / 8 * TAU, sn = f ? Math.sin(fa) : 0, cs = f ? Math.cos(fa) : 0, bob = f && Math.abs(sn) > .6 ? 1 : 0, y = 2 + bob;
    const piel = L.piel || PAL.piel, tun = L.tunica || PAL.cuero, pan = L.pantalon || PAL.barro, bota = L.botas || PAL.maderaO, pelo = L.pelo || PAL.ambar;
    const capa = L.capa;
    if (dir === 2) {
      const a = sn * 3.6, l1 = Math.max(0, cs) * 2.2, l2 = Math.max(0, -cs) * 2.2; // una pierna se apoya mientras la otra avanza en el aire
      if (capa) { p.m(10, 16 + y, 7 - Math.abs(sn) * 1.6 - (f ? 1 : 0), 25 + y - Math.abs(cs) * (f ? 1.2 : 0), 3, 3.4, capa, { b: -.1 }); if (p.k > 1) { const ex = 7 - Math.abs(sn) * 1.6 - (f ? 1 : 0), ey = 25 + y - Math.abs(cs) * (f ? 1.2 : 0); for (let i = -1; i < 2; i++) p.m(10 + i * 1.1, 16 + y, ex + i * 1.9, ey + 1, .35, .5, capa, { b: i ? .2 : -.3 }); } }
      const pierna = (d, l, o, t) => { const rx = 12.5 + d * .5 + l * .7; p.m(12.5, 22 + y, rx, 24.6 - l * .4, 1.9, 1.8, pan, o); p.m(rx, 24.6 - l * .4, 12.5 + d, 27 - l, 1.8, 1.7, pan, o); p.r(Math.round(11.4 + d), Math.round(27 - l), 4, 2, bota[t]); };
      pierna(-a, l2, { b: -.2 }, 1); p.m(13, 17 + y, 13 + a * .8, 22 + y, 1.5, 1.4, L.pecho || tun, { b: -.2 }); pierna(a, l1, {}, 2);
      p.e(13, 19 + y, 4.6, 5.4, tun); ropaFina(p, 13, y, 4.3, tun, 1); p.r(9, 21 + y, 8, 1, PAL.maderaO[1]); p.p(15, 21 + y, PAL.bronce[3]);
      if (L.pecho) { p.e(13, 17.5 + y, 4.4, 3.8, L.pecho); mallaFina(p, 13, 17.5 + y, 4.2, 3.5, L.pecho); }
      p.m(12, 17 + y, 12 - a * .8, 22 + y - Math.abs(a) * .25, 1.7, 1.5, L.pecho || tun, { b: .08 }); if (L.pecho) p.e(12.4, 15.8 + y, 2.5, 2, L.pecho, { b: .1 }); p.r(Math.round(11 - a * .8), Math.round(22 + y - Math.abs(a) * .25), 2, 2, piel[3]);
      p.e(14, 9 + y, 5.4, 5.2, piel);
      if (p.k > 1) { p.e(17.3, 10 + y, 1, 1.15, OJO); p.e(17.7, 10.1 + y, .6, .9, PUPILA); p.m(16.2, 8.4 + y, 18.6, 8.6 + y, .35, .3, L.pelo || piel, { b: -.3 }); p.e(19.3, 11.2 + y, .9, .8, piel); } else { p.r(17, 9 + y, 1, 2, '#1c1a26'); p.p(19, 11 + y, piel[2]); }
      if (L.pelo !== null) {
        p.e(12.2, 5.8 + y, 5.6, 3.4, pelo); p.e(9.6 - (f ? .5 : 0), 10 + y - Math.abs(cs) * (f ? .8 : 0), 2.4, 4.4, pelo, { b: -.08 }); if (p.k > 1) { p.m(14.5, 5.6 + y, 17.6, 7 + y, 1.5, .8, pelo, { b: .05 }); mechones(p, 12.2, 5.8 + y, 5.4, 3.3, pelo, 1); const q = Math.abs(cs) * (f ? .8 : 0); for (let i = 0; i < 3; i++) p.m(8.6 + i * .9, 8 + y, 8.2 + i * .8 - (f ? .6 : 0), 13.4 + y - q, .3, .2, pelo, { b: i % 2 ? .25 : -.25 }); } else p.r(15, 6 + y, 3, 1, pelo[2]);
        if (L.barba) { p.e(16, 14.4 + y, 2.9, 2.6, pelo, { b: .05 }); if (p.k > 1) { p.m(17, 15.6 + y, 17.2 - (f ? .6 : 0), 19 + y, 1, .55, pelo); p.e(17.1 - (f ? .5 : 0), 18 + y, .75, .55, PAL.oro); for (let i = 0; i < 4; i++) p.m(14.6 + i, 13 + y, 14.9 + i * .8, 16.2 + y, .25, .15, pelo, { b: i % 2 ? .22 : -.25 }); p.m(16.4, 12.3 + y, 19, 12.5 + y, .5, .3, pelo, { b: -.12 }); } else p.r(17, 12 + y, 2, 1, pelo[1]); }
      }
    } else {
      const at = dir === 1;
      if (capa && !at) { p.r(7, 16 + y, 12, 9, capa[1]); }
      for (const s of [-1, 1]) {
        const k = Math.max(0, sn * s) * 3, cx = 13 + s * 2.6, base = 28 - k;
        p.m(cx, 22 + y, cx - s * k * .2, base - 2, 1.9, 1.8, pan); p.r(Math.round(cx - 2 - s * k * .2), Math.round(base - 1), 4, 2, bota[k > 1 ? 3 : 2]);
      }
      const gi = Math.round(sn * .7);
      p.e(13, 19 + y, 5.4, 5.4, tun); ropaFina(p, 13, y, 5.1, tun, at ? 2 : 0); p.r(8, 21 + y, 10, 1, PAL.maderaO[1]); if (!at) p.r(12 + gi, 21 + y, 2, 1, PAL.bronce[3]);
      if (L.pecho) { p.e(13, 17.6 + y, 5.3, 4, L.pecho); mallaFina(p, 13, 17.6 + y, 5.1, 3.7, L.pecho); if (!at) p.r(13 + gi, 15 + y, 1, 5, L.pecho[1]); }
      for (const s of [-1, 1]) { const k = sn * s * 1.8; p.m(13 + s * 5.4, 16.5 + y, 13 + s * (6.2 - Math.abs(k) * .3), 21 + y + k, 1.7, 1.5, L.pecho || tun, { b: s < 0 ? .1 : -.08 }); if (L.pecho) p.e(13 + s * 5, 15.9 + y, 2.5, 1.9, L.pecho, { b: s < 0 ? .12 : 0 }); p.r(Math.round(12 + s * (6.2 - Math.abs(k) * .3)), Math.round(21.5 + y + k), 2, 2, piel[3]); }
      if (capa && at) { const on = Math.round(sn * 1.2); p.e(13, 16 + y, 6, 3, capa); p.poli([[7, 16 + y], [19, 16 + y], [20 + on, 26 + y - (f ? Math.abs(cs) : 0)], [6 + on, 26 + y - (f ? Math.abs(cs) : 0)]], (x, yy) => capa[clamp(3 - Math.floor((x - 6) / 5) + ((x + on + (yy >> 2)) % 5 === 0 ? -1 : 0), 0, 4)]); }
      p.e(13, 9 + y, 5.8, 5.2, piel);
      if (!at) {
        if (p.k > 1) { for (const q of [-1, 1]) { p.e(13 + q * 2.6, 10 + y, 1.15, 1.2, OJO); p.e(13 + q * 2.45, 10.15 + y, .7, .95, PUPILA); p.m(13 + q * 1.4, 8.7 + y, 13 + q * 3.8, 8.3 + y, .4, .3, L.pelo || piel, { b: -.3 }); } p.e(13, 11.3 + y, .95, .9, piel, { b: .06 }); p.e(9, 11.6 + y, 1, .6, PAL.carne, { b: .25 }); p.e(17, 11.6 + y, 1, .6, PAL.carne, { b: .15 }); } else { p.r(10, 9 + y, 1, 2, '#1c1a26'); p.r(15, 9 + y, 1, 2, '#1c1a26'); p.p(13, 11 + y, piel[1]); }
        if (L.pelo !== null) {
          p.e(13, 5.6 + y, 6.2, 3.6, pelo); if (p.k > 1) { p.m(8, 6.5 + y, 7.7, 12.4 + y, 1.1, .8, pelo); p.m(18, 6.5 + y, 18.3, 12.4 + y, 1.1, .8, pelo, { b: -.15 }); mechones(p, 13, 5.6 + y, 6, 3.5, pelo, 0); } else p.r(7, 6 + y, 2, 6, pelo[2]).r(17, 6 + y, 2, 6, pelo[1]);
          if (L.barba) { p.e(13, 14 + y, 4.6, 3.4, pelo, { b: .05 }); if (p.k > 1) { for (let i = 0; i < 7; i++) p.m(9.8 + i * 1.07, 13 + y, 10.6 + i * .8, 16.6 + y - Math.abs(i - 3) * .3, .25, .15, pelo, { b: i % 2 ? .22 : -.24 }); p.m(11, 12.5 + y, 15, 12.5 + y, .6, .6, pelo, { b: -.1 }); p.m(12.2, 13.5 + y, 13.8, 13.5 + y, .35, .35, PAL.carne, { b: -.3 }); for (const q of [-1, 1]) { p.m(13 + q * 1.5, 16 + y, 13 + q * 1.7 + gi * .5, 19.6 + y, .95, .5, pelo, { b: q < 0 ? .08 : -.05 }); p.e(13 + q * 1.65 + gi * .4, 18.4 + y, .8, .6, PAL.oro); } } else { p.r(11, 12 + y, 4, 1, pelo[1]); p.r(12 + gi, 17 + y, 2, 2, pelo[2]); } }
        }
      } else if (L.pelo !== null) { p.e(13, 8 + y, 6.3, 5.8, pelo); if (p.k > 1) { mechones(p, 13, 8 + y, 6, 5.6, pelo, 2); for (let i = 0; i < 4; i++) p.e(13 + gi * i * .3, 13 + y + i * 1.5, 1.35 - i * .12, 1.05, pelo, { b: i % 2 ? .08 : -.06 }); } else p.r(12 + gi, 12 + y, 2, 5, pelo[2]); p.p(12 + gi, 17 + y, PAL.oro[3]); }
    }
    if (L.orejas && dir !== 1) { if (dir === 2) p.poli([[11, 9 + y], [13, 11 + y], [7, 6 + y]], piel[3]); else { p.poli([[7, 9 + y], [8, 12 + y], [3, 7 + y]], piel[3]); p.poli([[18, 9 + y], [18, 12 + y], [23, 7 + y]], piel[2]); } }
    if (L.ojos) { const c = L.ojos; if (dir === 2) p.r(17, 9 + y, 2, 1, c); else if (!dir) { p.r(9, 9 + y, 2, 1, c); p.r(15, 9 + y, 2, 1, c); } }
    if (L.calavera && dir !== 1) { const cx = dir === 2 ? 16 : 13; p.r(cx - (dir ? 1 : 3), 13 + y, dir ? 4 : 6, 1, PAL.hueso[0]); for (let i = 0; i < 3; i++) p.r(9, 16 + i * 2 + y, 8, 1, PAL.hueso[1]); }
    if (L.casco) casco(p, L.casco, L.cascoT, dir, y);
    // en modo zurdo o derecho el arma se dibuja aparte
  }).valueOf();
}
function casco(p, m, tipo, dir, y) {
  const cx = dir === 2 ? 13.4 : 13;
  if (tipo === 'capucha') { p.e(cx, 6.6 + y, 6.6, 5, m); if (dir !== 1) p.r(dir === 2 ? 15 : 9, 8 + y, dir === 2 ? 4 : 8, 2, m[0]); if (dir === 0) p.r(9, 9 + y, 8, 2, PAL.piel[2]).r(10, 9 + y, 1, 2, '#1c1a26').r(15, 9 + y, 1, 2, '#1c1a26'); return; }
  if (tipo === 'lobo') {
    p.e(cx, 5.8 + y, 6.6, 4.4, m); for (const s of dir === 2 ? [-.5] : [-1, 1]) p.poli([[cx + s * 4 - 2, 3 + y], [cx + s * 4 + 2, 3 + y], [cx + s * 5, -1 + y]], m[2]);
    p.r(8, 8 + y, dir === 2 ? 11 : 10, 1, m[4]); return;
  }
  p.e(cx, 5.6 + y, 6.2, 4.4, m); if (p.k > 1) { p.m(7.4, 8 + y, dir === 2 ? 19.4 : 18.6, 8 + y, 1.05, 1.05, m, { b: -.18 }); for (let i = 0; i < 6; i++) p.e(8 + i * 2.05, 8 + y, .42, .42, PAL.oro); for (const q of [-.55, .55]) p.m(cx + q * 2, 1.9 + y, cx + q * 8, 6.8 + y, .28, .28, m, { b: q < 0 ? .25 : -.3 }); } else { p.r(7, 7 + y, dir === 2 ? 13 : 12, 2, m[1]); for (let i = 0; i < 4; i++) p.p(8 + i * 3, 7 + y, m[4]); }
  if (dir === 0) p.r(12, 8 + y, 2, 4, m[2]); if (dir === 2) p.r(18, 8 + y, 1, 3, m[2]);
  p.r(cx, 1 + y, 1, 5, m[4]); if (tipo === 'cuernos' && p.k > 1) { for (const s of dir === 2 ? [-.3] : [-1, 1]) { const X = cx + s * 5.6; p.m(X, 6.4 + y, X + s * 2.6, 4.6 + y, 1.25, 1, PAL.hueso); p.m(X + s * 2.6, 4.6 + y, X + s * 3, .6 + y, 1, .35, PAL.hueso, { b: .08 }); p.e(X, 6.4 + y, 1.1, 1.2, PAL.oro); } return; }
  if (tipo === 'cuernos') for (const s of dir === 2 ? [0] : [-1, 1]) { const X = cx + s * 6; p.l(X, 6 + y, X + s * 2, 4 + y, PAL.hueso[3]); p.l(X + s * 2, 4 + y, X + s * 2, 1 + y, PAL.hueso[4]); p.l(X + s, 5 + y, X + s, 3 + y, PAL.hueso[2]); }
}
// ---------- Cuadrúpedos ----------
// ps: 0 normal, 1 agazapado o pastando, 2 muerde/embiste, 3 encabritado, 4 herido
function cuadrupedo(o, f, ps = 0) {
  const W = o.w || 34, H = o.h || 26;
  return spr(W, H, p => {
    const P = o.pal, an = f / 8 * TAU, s = Math.sin(an) * (o.paso || 2.4) * 1.25, l1 = f ? Math.max(0, Math.cos(an)) * (o.paso || 2.4) * .6 : 0, l2 = f ? Math.max(0, -Math.cos(an)) * (o.paso || 2.4) * .6 : 0, b = f && Math.abs(Math.sin(an)) < .5 ? Math.max(1, Math.round((o.alto || 5) / 9)) : 0, cab = f ? Math.round(Math.sin(an * 2) * (o.alto || 5) / 9) : 0, cy = o.cy || H - 13, cx = W / 2 - 1, kA = (o.alto || 5) / 5, hx = [0, -2, 3, -1, -3][ps] * kA, hy = [0, 3.4, .6, -5, -2][ps] * kA, del_ = ps === 2 ? 3 * kA : ps === 3 ? 5 * kA : 0, sub = ps === 2 ? 2.4 * kA : ps === 3 ? 7 * kA : 0, L = o.largo || 9, A = o.alto || 5, base = H - 2, g = o.pata || 1.6;
    const px = L * .68;
    p.m(cx - px + 1, cy + 2, cx - px + 1 + s, base - l1, g + .5, g, P, { b: -.28 }); p.m(cx + px - 1, cy + 2 - sub * .3, cx + px - 1 - s + del_ * .6, base - l2 - sub * .8, g + .5, g, P, { b: -.28 });
    if (o.cola) o.cola(p, cx - L, cy - b, P, f >> 1);
    p.e(cx, cy - b + (ps === 1 ? 1 : 0), L, A, P, { r: o.rug || 0 }); if (ps === 3) p.e(cx + L * .5, cy - b - 2.4 * kA, L * .55, A * .9, P, { r: o.rug || 0 });
    if (o.panza) p.e(cx - 1, cy + A * .55 - b, L * .7, A * .4, o.panza, { solo: 1 });
    if (o.lomo) o.lomo(p, cx, cy - b, L, A, f >> 1);
    p.m(cx - px, cy + 2, cx - px - s, base - l2, g + .7, g, P); p.m(cx + px, cy + 2 - sub * .3, cx + px + s + del_, base - l1 - sub, g + .7, g, P);
    for (const [q, r, l] of [[-px, -s, l2], [px, s + del_, l1 + sub]]) p.r(Math.round(cx + q + r - g), Math.round(base - 1 - l), Math.round(g * 2), 2, o.pezuna || P[0]);
    o.cab(p, Math.round(cx + L + hx), Math.round(cy - b + cab + hy), P, f >> 1, ps); if (ps === 2 && o.boca) { const X = Math.round(cx + L + hx + o.boca[0]), Y = Math.round(cy - b + cab + hy + o.boca[1]), q = o.boca[2] || 3; p.poli([[X - q, Y], [X + q, Y - q * .5], [X + q, Y + q]], '#5c0f1a'); p.p(X + q - 1, Y - q * .4, '#fff').p(X + q - 1, Y + q - 1, '#fff').p(X, Y, '#fff'); }
  });
}
const CUAD = {
  jabali: {
    boca: [6, 5, 2], pal: PAL.jabali, w: 34, h: 25, largo: 9.5, alto: 6, cola: (p, x, y) => p.l(x, y - 2, x - 3, y - 4, PAL.jabali[3]),
    lomo: (p, x, y, L, A) => { for (let i = -8; i < 8; i += .55) { const t = y - A * Math.sqrt(1 - (i / 9.6) ** 2) + 1.4; p.br(x + i, t, 3 + hash(i * 9 | 0, 3, 1) * 1.8 * (1 - Math.abs(i) / 14), -1.3, 1, ['#170d0c', '#2b1a17', '#46291f', '#6b4332']); } },
    cab: (p, x, y, P) => { p.e(x, y + 1, 5.4, 4.6, P); p.e(x + 4.5, y + 3, 2.8, 2.3, PAL.carne, { b: -.1 }); p.poli([[x - 3, y - 3], [x, y - 3], [x - 3, y - 7]], P[1]); p.l(x + 3, y + 4, x + 5, y, PAL.hueso[4]); p.p(x + 4, y + 4, PAL.hueso[3]); p.p(x + 1, y - 1, '#ffd0a0'); }
  },
  ciervo: {
    pal: PAL.ciervo, w: 36, h: 38, largo: 8.5, alto: 4.6, cy: 22, pata: 1.1, paso: 3.4, panza: PAL.hueso, cola: (p, x, y) => p.e(x, y - 2, 1.8, 2.2, PAL.hueso),
    cab: (p, x, y, P) => {
      p.m(x - 1, y - 1, x + 3, y - 8, 3, 2, P); p.e(x + 4.5, y - 9.5, 3.6, 2.6, P); p.r(x + 7, y - 10, 2, 2, P[1]); p.p(x + 4, y - 10, NEGRO); p.l(x + 1, y - 11, x - 1, y - 12, P[3]);
      const h = PAL.hueso; for (const d of [0, 3]) { p.l(x + 2 + d, y - 12, x + d, y - 17, h[2 + (d ? 1 : 0)]); p.l(x + d, y - 17, x + 2 + d, y - 20, h[3]); p.l(x + 1 + d, y - 15, x + 4 + d, y - 17, h[3]); }
    }
  },
  lobo: {
    boca: [6, 0, 3], pal: PAL.lobo, w: 38, h: 27, largo: 9, alto: 4.7, pata: 1.4, paso: 3.4, panza: PAL.nieve, rug: .35, cola: (p, x, y, P, f) => p.m(x + 1, y - 1, x - 6, y - 3 + (f % 2) * 2, 2.6, 1.2, P),
    lomo: (p, x, y, L) => p.e(x + L * .55, y - 1.5, 5.4, 5.2, PAL.lobo, { r: .4 }),
    cab: (p, x, y, P) => { p.e(x + 2, y - 3, 4, 3.6, P); p.m(x + 4, y - 2, x + 8, y - 1.4, 2, 1.2, P, { b: .1 }); p.r(x + 8, y - 3, 2, 1, NEGRO); p.poli([[x - 1, y - 5], [x + 2, y - 5], [x, y - 10]], P[1]); p.poli([[x + 2, y - 5], [x + 5, y - 5], [x + 3, y - 10]], P[2]); p.r(x + 4, y - 4, 2, 1, '#ffd23e'); }
  },
  uro: {
    boca: [7, 8, 2], pal: PAL.uro, w: 52, h: 38, largo: 15, alto: 9, cy: 20, pata: 2.6, paso: 2.6, rug: .3, cola: (p, x, y, P) => { p.l(x, y - 3, x - 3, y + 4, P[1]); p.e(x - 3, y + 6, 1.6, 2.4, P); },
    lomo: (p, x, y, L) => { p.e(x + L * .5, y - 3, 10, 9, PAL.uro, { r: .5 }); for (let i = 0; i < 16; i++) p.l(x + i, y + 4, x + i, y + 7 + hash(i, 2, 2) * 5, PAL.uro[1 + (i % 2)]); },
    cab: (p, x, y, P) => { p.e(x + 2, y + 2, 6.4, 6.6, P, { r: .2 }); p.e(x + 6, y + 6, 3.6, 3, PAL.cuero); p.p(x + 8, y + 5, NEGRO); p.r(x + 4, y + 1, 1, 2, '#ffe6b0'); const h = PAL.hueso; p.m(x + 1, y - 3, x + 7, y - 5, 1.7, 1.4, h); p.m(x + 7, y - 5, x + 9, y - 11, 1.4, .8, h); p.m(x - 3, y - 3, x - 5, y - 9, 1.4, .8, h, { b: -.15 }); }
  },
  jefeJabali: {
    boca: [11, 13, 5], pal: ['#2a2a2c', '#47443f', '#6c665a', '#938b78', '#bdb59b'], w: 82, h: 60, largo: 25, alto: 15.5, cy: 33, pata: 4.6, paso: 4, rug: .35,
    cola: (p, x, y) => p.m(x, y - 6, x - 6, y - 11, 1.6, 1, PAL.piedra),
    lomo: (p, x, y, L, A) => { for (let i = 0; i < 9; i++) { const X = x - 21 + i * 5.2, h = 7 + hash(i, 1, 4) * 7; p.poli([[X - 3, y - A + 5], [X + 4, y - A + 5], [X - 1, y - A - h + 3]], (a, b) => PAL.piedraC[a < X ? 3 : 1]); } for (let i = 0; i < 26; i++) p.p(x - 20 + hash(i, 2, 4) * 40, y - 12 + hash(i, 3, 4) * 9, PAL.hoja[2 + (i % 3)]); p.l(x - 8, y - 4, x - 2, y + 2, '#ffb347').l(x - 2, y + 2, x + 6, y - 1, '#ff8a2a').l(x + 1, y + 1, x + 2, y + 8, '#ffb347'); },
    cab: (p, x, y, P) => { p.e(x - 1, y + 3, 13, 12, P, { r: .25 }); p.e(x + 9, y + 8, 6.4, 5.6, PAL.barro); p.p(x + 12, y + 7, NEGRO).p(x + 12, y + 10, NEGRO); p.poli([[x - 9, y - 6], [x - 2, y - 7], [x - 8, y - 17]], P[1]); p.m(x + 4, y + 13, x + 11, y + 10, 2.2, 1.8, PAL.hueso); p.m(x + 11, y + 10, x + 14, y, 1.8, .9, PAL.hueso); p.m(x - 1, y + 13, x + 2, y + 6, 1.8, 1, PAL.hueso, { b: -.1 }); p.r(x + 2, y - 2, 3, 2, '#ffd23e'); p.r(x + 1, y - 4, 5, 1, P[0]); }
  },
  jefeOso: {
    boca: [12, 7, 6], pal: ['#1d221c', '#333a2c', '#505840', '#717a58', '#979e76'], w: 86, h: 66, largo: 25, alto: 16, cy: 36, pata: 5.4, paso: 5, rug: .55,
    cola: (p, x, y, P) => p.e(x + 1, y - 5, 4, 4, P),
    lomo: (p, x, y, L, A) => { p.e(x + 12, y - 5, 17, 16, ['#1d221c', '#333a2c', '#505840', '#717a58', '#979e76'], { r: .5 }); p.e(x - 3, y + 2, 9.5, 7.6, ['#0b0a10', '#0b0a10', '#17131c']); for (let i = 0; i < 5; i++) p.m(x - 11 + i * 4.2, y - 5, x - 10 + i * 4.2, y + 9, 1, 1, PAL.hueso); p.e(x - 3, y + 2, 2.6, 2.6, PAL.bruma); for (let i = 0; i < 40; i++) p.p(x - 18 + hash(i, 2, 7) * 40, y - 17 + hash(i, 3, 7) * 13, PAL.hoja[1 + (i % 4)]); for (const [a, b] of [[-8, -15], [4, -20], [16, -20]]) { p.r(x + a, y + b, 2, 4, PAL.hueso[2]); p.e(x + a + 1, y + b, 3.4, 2, PAL.rojo); p.p(x + a, y + b - 1, '#fff'); } },
    cab: (p, x, y, P) => { p.e(x + 2, y - 4, 11, 10, PAL.hueso, { r: .1 }); p.m(x + 8, y, x + 15, y + 2, 5, 3.4, PAL.hueso); p.r(x + 15, y - 1, 4, 3, NEGRO); p.r(x + 5, y - 6, 4, 4, NEGRO); p.r(x + 6, y - 5, 2, 2, '#8affe0'); p.e(x - 5, y - 13, 4, 4, P); p.e(x + 4, y - 14, 4, 4, P, { b: .05 }); for (let i = 0; i < 5; i++) p.r(x + 8 + i * 2, y + 5, 1, 3, PAL.hueso[4]); p.e(x - 5, y - 3, 7, 10, P, { r: .5 }); }
  }
};
// ---------- Gigantes y humanoides de bultos ----------
// ps: 1 brazos en alto, 2 golpe abajo, 3 conjuro con los brazos abiertos, 4 herido
function coloso(o, f, ps = 0) {
  const k = o.k || 1, W = Math.ceil((o.w || 40) * k), H = Math.ceil((o.h || 48) * k);
  return spr(W, H, p => {
    const P = o.pal, c = W / 2, an = f / 8 * TAU, s = Math.sin(an) * 3.4 * k, l1 = f ? Math.max(0, Math.cos(an)) * 2.6 * k : 0, l2 = f ? Math.max(0, -Math.cos(an)) * 2.6 * k : 0, b = f && Math.abs(Math.sin(an)) < .5 ? k : 0, base = H - 2, E = (x, y, a, d, q, z) => p.e(c + x * k, base - y * k - b, a * k, d * k, q || P, Object.assign({ r: o.rug || 0 }, z)), M = (x1, y1, x2, y2, a, d, q, z) => p.m(c + x1 * k, base - y1 * k - b, c + x2 * k, base - y2 * k - b, a * k, d * k, q || P, z);
    const lg = o.pierna || 12;
    if (o.tras) o.tras(p, c, base - b, k, E, M, f >> 1);
    p.m(c - 4 * k, base - lg * k - b, c - 5 * k + s, base - 2 * k - l1, 3.4 * k, 3 * k, P, { b: -.18 }); p.m(c + 4 * k, base - lg * k - b, c + 5 * k - s, base - 2 * k - l2, 3.4 * k, 3 * k, P);
    if (ps === 3) M(-9, lg + 15, -14, lg + 20, 3, 2.7, P, { b: -.15 }); else if (ps === 1 && o.dosM) M(-9, lg + 15, -7, lg + 25, 3, 2.7, P, { b: -.15 }); else M(-9, lg + 15, -12 - s / k * .6, lg + 1 + Math.abs(s / k) * .4, 3, 2.7, P, { b: -.15 });
    E(0, lg + 9, o.ancho || 9.5, 10.5); if (o.panza) E(1, lg + 6, 6, 6, o.panza, { r: 0 });
    if (o.ropa) { p.e(c, base - (lg - 1) * k - b, 9 * k, 4.6 * k, o.ropa); for (let i = -7; i < 8; i++) p.r(c + i * k, base - (lg - 3) * k - b, Math.ceil(k), (2 + hash(i, 1, 8) * 3) * k, o.ropa[1 + (i & 1)]); }
    E(3, lg + (o.cabY || 21), o.cabR || 6, (o.cabR || 6) * .95);
    if (o.cara) o.cara(p, c + 3 * k, base - (lg + (o.cabY || 21)) * k - b, k, E, M);
    const bx = ps === 1 ? 12 : ps === 2 ? 15 : ps === 3 ? 14 : 12 + s / k * .6, by = ps === 1 ? lg + 12 : ps === 2 ? lg - 1 : ps === 3 ? lg + 19 : lg + 1 + Math.abs(s / k) * .3; M(9, lg + 15, bx, by, 3.3, 3, P, { b: .06 });
    if (o.mano) o.mano(p, c + bx * k, base - (by - 1) * k - b, k, M, ps);
    if (o.extra) o.extra(p, c, base - b, k, E, M, f >> 1);
  });
}
const COL = {
  trasgo: { pal: PAL.trasgo, k: .55, w: 40, h: 46, pierna: 8, cabR: 8.4, cabY: 20, ropa: PAL.cuero, cara: (p, x, y, k) => { p.r(x + 1, y - 1, 2, 2, '#ffe14d'); p.r(x - 2, y - 1, 1, 2, '#ffe14d'); p.poli([[x - 4, y - 2], [x - 4, y + 2], [x - 9, y - 4]], PAL.trasgo[2]); p.poli([[x + 4, y - 2], [x + 4, y + 2], [x + 9, y - 4]], PAL.trasgo[3]); p.r(x - 1, y + 3, 4, 1, PAL.trasgo[0]); } },
  bruto: { pal: PAL.trasgo, k: .86, w: 42, h: 48, pierna: 9, ancho: 11.5, cabR: 6.4, ropa: PAL.maderaO, cara: (p, x, y) => { p.r(x + 2, y - 1, 2, 2, '#ffb52e'); p.r(x - 2, y - 1, 2, 2, '#ffb52e'); p.poli([[x + 5, y - 2], [x + 5, y + 2], [x + 11, y - 5]], PAL.trasgo[3]); p.poli([[x - 5, y - 2], [x - 5, y + 2], [x - 10, y - 5]], PAL.trasgo[1]); p.r(x - 1, y + 3, 5, 1, NEGRO); p.p(x, y + 2, '#fff').p(x + 3, y + 2, '#fff'); }, mano: (p, x, y, k, M) => { p.m(x, y + 2, x + 6, y - 13, 1.6, 3.8, PAL.madera); } },
  trol: { pal: PAL.trol, k: 1.36, w: 44, h: 50, pierna: 10, ancho: 11.5, panza: ['#43698a', '#658fac', '#7fa8c0', '#93b8cb', '#b4d0dc'], ropa: PAL.barro, cabR: 6.2, cabY: 20, cara: (p, x, y, k) => { p.e(x + 5, y + 2, 3.6, 3, PAL.trol, { b: .1 }); p.r(x + 1, y - 2, 2, 2, '#ffe14d'); p.r(x - 4, y - 2, 2, 2, '#ffe14d'); p.r(x - 5, y - 4, 10, 1, PAL.trol[0]); p.r(x - 3, y + 5, 8, 2, NEGRO); p.r(x - 2, y + 4, 2, 3, PAL.hueso[4]); p.r(x + 4, y + 4, 2, 3, PAL.hueso[4]); for (let i = 0; i < 9; i++) p.l(x - 5 + i, y - 7, x - 7 + i, y - 11 - hash(i, 1, 1) * 3, PAL.maderaO[1 + (i % 2)]); }, mano: (p, x, y, k) => { p.m(x, y + 6, x + 5, y - 26, 2.4, 5.4, PAL.corteza, { t: .5 }); } },
  golem: { pal: ['#2f3c52', '#4c6078', '#758aa0', '#a3b8c6', '#dcebf0'], k: 1.2, w: 46, h: 50, rug: .35, pierna: 9, ancho: 12, cabR: 5.4, cabY: 19, cara: (p, x, y) => { p.r(x - 1, y - 1, 2, 2, '#7ff0ff'); p.r(x + 4, y - 1, 2, 2, '#7ff0ff'); }, extra: (p, c, b, k) => { for (const [x, y, h] of [[-9, 24, 13], [-4, 27, 12], [10, 23, 12]]) p.poli([[c + (x - 3) * k, b - y * k], [c + (x + 3) * k, b - y * k], [c + x * k, b - (y + h) * k]], (a) => PAL.hielo[a < c + x * k ? 4 : 2]); } },
  bruja: {
    pal: PAL.muerto, k: 1.5, w: 44, h: 52, pierna: 6, ancho: 10, cabR: 6, cabY: 23, ropa: PAL.pantano,
    tras: (p, c, b, k, E) => { E(0, 12, 14, 13, ['#120f16', '#221d29', '#362f3f', '#4b4456', '#655d70'], { r: .4 }); },
    cara: (p, x, y, k) => { for (let i = -9; i < 7; i++) p.l(x + i, y - 6 + Math.abs(i) * .5, x + i * 1.5 - 1, y + 12 + hash(i, 4, 4) * 9, PAL.pantano[1 + (Math.abs(i) % 3)]); p.e(x + 1, y, 6, 6.6, PAL.muerto); p.r(x - 2, y - 1, 3, 2, '#c8ff4a'); p.r(x + 4, y - 1, 3, 2, '#c8ff4a'); p.m(x + 3, y + 1, x + 8, y + 4, 1.6, .8, PAL.muerto, { b: .1 }); p.r(x - 1, y + 5, 6, 1, NEGRO); p.poli([[x - 12, y - 4], [x + 13, y - 4], [x + 5, y - 9], [x - 1, y - 26], [x - 6, y - 9]], (a, d) => ['#120f16', '#221d29', '#362f3f'][clamp(Math.floor((x + 8 - a) / 7), 0, 2)]); p.r(x - 6, y - 10, 12, 2, PAL.veneno[3]); },
    mano: (p, x, y, k) => { p.m(x + 1, y + 12, x + 1, y - 34, 1.6, 1.4, PAL.maderaO); p.e(x + 1, y - 36, 4.6, 4.6, PAL.veneno); }
  },
  jotun: {
    pal: ['#24406a', '#3a6292', '#5f8fb8', '#93bfd8', '#d2eef6'], k: 1.95, w: 46, h: 52, pierna: 11, ancho: 11, cabR: 5.8, cabY: 21, ropa: PAL.lobo,
    cara: (p, x, y, k) => { p.r(x - 3, y - 2, 3, 2, '#fff'); p.r(x + 4, y - 2, 3, 2, '#fff'); p.r(x - 4, y - 4, 12, 1, PAL.hielo[0]); for (let i = -9; i < 10; i++) p.l(x + i, y + 4 + Math.abs(i) * -.2, x + i * .7, y + 14 + (9 - Math.abs(i)) + hash(i, 1, 2) * 3, PAL.nieve[1 + (Math.abs(i) % 4)]); p.r(x - 1, y + 7, 6, 1, NEGRO); for (const s of [-1, 1]) { p.m(x + s * 9, y - 7, x + s * 16, y - 11, 3, 2.2, PAL.hielo); p.m(x + s * 16, y - 11, x + s * 17, y - 21, 2.2, .9, PAL.hielo); } p.e(x, y - 9, 10, 4, PAL.lobo, { r: .4 }); },
    mano: (p, x, y) => { p.m(x + 1, y + 14, x + 8, y - 44, 2.4, 2.4, PAL.maderaO); p.poli([[x + 2, y - 48], [x + 22, y - 54], [x + 25, y - 38], [x + 17, y - 30], [x + 6, y - 34]], (a, b) => PAL.hielo[clamp(4 - Math.floor((a - x) / 6), 0, 4)]); }
  },
  rey: {
    pal: ['#1c1216', '#38201f', '#5c2f26', '#86472f', '#b4693f'], k: 2, w: 48, h: 56, pierna: 11, ancho: 10.5, cabR: 5.4, cabY: 21, ropa: PAL.rojo,
    tras: (p, c, b, k, E) => { p.poli([[c - 14 * k, b - 32 * k], [c + 8 * k, b - 32 * k], [c + 6 * k, b - 3 * k], [c - 20 * k, b - 4 * k]], (a, d) => PAL.rojo[(a >> 2) % 3]); },
    cara: (p, x, y, k) => { p.r(x - 3, y - 2, 3, 3, '#ffe46b'); p.r(x + 4, y - 2, 3, 3, '#ffe46b'); p.r(x - 2, y + 4, 8, 3, '#ff9b2d'); for (let i = 0; i < 4; i++) p.r(x - 1 + i * 2, y + 4, 1, 3, PAL.negro[0]); p.r(x - 10, y - 9, 21, 4, PAL.oro[2]); for (let i = 0; i < 5; i++) p.poli([[x - 10 + i * 4.4, y - 8], [x - 6 + i * 4.4, y - 8], [x - 8 + i * 4.4, y - 18 - (i === 2 ? 5 : 0)]], (a) => PAL.oro[a < x - 8 + i * 4.4 ? 4 : 2]); p.p(x, y - 8, '#7fe0ff').p(x + 1, y - 8, '#7fe0ff'); },
    extra: (p, c, b, k, E) => { E(-9, 28, 5, 4, PAL.negro); E(10, 28, 5, 4, PAL.negro); p.l(c - 6, b - 44, c + 2, b - 36, '#ff9b2d').l(c + 2, b - 36, c - 3, b - 28, '#ffcf4a').l(c + 6, b - 46, c + 4, b - 38, '#ff9b2d'); },
    mano: (p, x, y) => { p.m(x, y + 8, x + 2, y - 4, 2, 2, PAL.maderaO); p.r(x - 7, y - 7, 18, 4, PAL.oro[2]); p.poli([[x - 3, y - 7], [x + 7, y - 7], [x + 8, y - 48], [x + 4, y - 58], [x - 1, y - 48]], (a, b) => PAL.fuego[clamp(Math.floor((a - x + 4) / 2.6 + bayer(a, b)), 1, 4)]); }
  }
};
// ---------- Criaturas sueltas ----------
const CRI_SPR = {
  sanguijuela: f => spr(34, 18, p => { for (let i = 9; i >= 0; i--) p.e(4 + i * 2.8, 11 + Math.sin(i * .8 + f * 1.57) * 2.4, 2 + Math.min(i, 9 - i * .3) * .5, 2 + Math.min(i, 5) * .55, ['#1c0f1c', '#35182c', '#58283d', '#7f4150', '#aa6b6b']); p.e(31, 11 + Math.sin(7.2 + f * 1.57) * 2.4, 2, 2.6, PAL.carne); }),
  avispon: f => spr(26, 22, p => { for (const [s, o] of [[-1, 0], [1, 2]]) p.e(12 + o, (f * 2 | 0) % 2 ? 6 : 10, 5, (f * 2 | 0) % 2 ? 5 : 2.4, ['#8fb0c4', '#b8d2de', '#e2f2f5']); p.e(8, 13, 5.6, 3.6, PAL.ambar); p.r(5, 10, 2, 7, NEGRO); p.r(9, 10, 2, 7, NEGRO); p.e(15, 12, 3.6, 3.2, PAL.maderaO); p.e(19, 12, 2.6, 2.6, PAL.ambar); p.p(20, 11, '#d6381f'); p.l(3, 14, 0, 16, NEGRO); }),
  anima: f => spr(22, 28, p => { p.e(11, 11, 6.5, 7.5, PAL.bruma, { r: .3, s: f + 1 }); for (let i = 0; i < 5; i++) p.l(6 + i * 2.5, 16, 5 + i * 2.5 + Math.sin(f * 1.57 + i) * 2, 21 + hash(i, f, 1) * 5, PAL.bruma[1 + (i % 3)]); p.r(8, 9, 2, 3, '#10303a'); p.r(13, 9, 2, 3, '#10303a'); p.r(10, 14, 3, 2, '#10303a'); }, null),
  draco: f => spr(48, 38, p => { const a = Math.round(-2 - Math.cos(f * 1.57) * 7), P = PAL.hielo; p.poli([[22, 18], [30, 17], [16, 17 + a - 5], [4, 19 + a]], P[1]); p.m(10, 25, 2, 30, 2, .8, P); p.e(20, 21, 10.5, 5.4, P); p.m(28, 19, 36, 12, 3.4, 2.4, P); p.e(38, 11, 4.8, 3.6, P); p.m(40, 12, 45, 13, 2, 1.2, P); p.r(40, 9, 2, 2, '#ffd23e'); p.l(35, 8, 31, 4, PAL.hueso[4]); p.poli([[18, 19], [28, 19], [20, 18 + a - 9], [8, 12 + a * 1.4], [12, 17 + a * .6]], (x, y) => P[x > 20 ? 3 : 2]); }),
  serpiente: f => spr(64, 40, p => { const P = PAL.verde; for (let k = 0; k < 2; k++) { const X = 12 + k * 18, h = 10 + Math.sin(f * 1.57 + k * 2) * 3; for (let a = 0; a <= 12; a++) { const t = a / 12 * Math.PI; p.e(X + Math.cos(t) * 8, 34 - Math.sin(t) * h, 4 - k * .2, 4, P); } } p.m(46, 34, 49, 16, 4.6, 4, P); p.e(53, 12, 7, 5, P); p.m(55, 14, 62, 15, 3, 2, P); p.r(54, 9, 2, 2, '#ffd23e'); p.poli([[46, 16], [47, 26], [40, 20]], PAL.rojo[3]); p.r(0, 34, 64, 6, 0); for (let y = 34; y < 40; y++) for (let x = 0; x < 64; x++) p.d[y * 64 + x] = 0; }),
  cuervo: f => spr(18, 16, p => { const P = ['#0e0e16', '#1b1d2b', '#2c3147', '#454e6b', '#6a7796']; p.e(8, 9, 5, 3.4, P); p.e(12, 6, 2.8, 2.6, P); p.r(15, 6, 2, 1, PAL.paja[3]); p.p(13, 5, '#8affe0'); p.poli([[1, 8], [5, 8], [5, 11], [0, 12]], P[1]); if ((f | 0) % 2) p.poli([[5, 8], [11, 8], [6, 0]], P[2]); p.l(8, 12, 8, 14, PAL.paja[1]); }),
  cria: f => null
};
const LOOK = {
  esqueleto: { piel: PAL.hueso, tunica: PAL.hueso, pantalon: PAL.hueso, botas: PAL.hueso, pelo: null, ojos: '#ff6a3c', calavera: 1 },
  draugr: { piel: PAL.muerto, tunica: PAL.barro, pantalon: PAL.maderaO, botas: PAL.maderaO, pelo: PAL.pantano, barba: 1, ojos: '#8dff6a' },
  berserker: { piel: ['#3a2430', '#5e3a43', '#875658', '#ad786f', '#d2a18f'], tunica: PAL.negro, pantalon: PAL.rojo, botas: PAL.negro, pelo: PAL.rojo, barba: 1, ojos: '#ffd23e', casco: PAL.negro, cascoT: 'cuernos', pecho: PAL.negro },
  mercader: { tunica: PAL.morado, pantalon: PAL.maderaO, botas: PAL.cuero, pelo: PAL.lana, barba: 1, casco: PAL.morado, cascoT: 'capucha', capa: PAL.verde }
};
function sprCriatura(tipo, dir, f, ps = 0) {
  return memo('c' + tipo + dir + f + '_' + ps, () => {
    if (CUAD[tipo]) return cuadrupedo(CUAD[tipo], f, ps);
    if (COL[tipo]) return coloso(COL[tipo], f, ps);
    if (LOOK[tipo]) return persona(LOOK[tipo], dir, f ? f : 0);
    return CRI_SPR[tipo](f / 2, ps);
  });
}

// ---------- Árboles, rocas y plantas ----------
function conifera(p, cx, yb0, n, paso, w0, dw, h, pal, s, nev) { // ramas en capas, con agujas
  const R = rampa(pal), N = rampa(PAL.nieve); for (let t = 0; t < n; t++) { const yb = yb0 - t * paso, w = w0 - t * dw; p.fino(cx - w - 2, yb - h, cx + w + 2, yb + 3, (x, y) => { const q = (y - yb + h) / h, W = w * q + 1, d = x - cx, a = Math.abs(d); const pu = (hash(x * 1.1 | 0, t, s) * .6 + ruido(x / 1.6, t * 3, s + 2) * .6) * 6.5 * q; if (q < 0 || a > W * (1 - ruido(y / 1.3, t + s, 6) * .16) || y > yb + 1.5 - pu - a / w * 1.5) return; const ag = ruido(d * .9 + y * .55 * Math.sign(d), y * .5 - a * .3, s + t); let l = .55 - d / w * .34 - q * .34 + (ag - .5) * .5 + (hash(x * 2 | 0, y * 2 | 0, s) - .5) * .1; if (y > yb - pu - a / w * 1.5) l -= .12; if (nev && ag + (1 - q) * .55 - d / w * .2 > .74) return N[clamp(Math.floor((l + .35) * N.length), 8, N.length - 1)]; return R[clamp(Math.floor(l * R.length), 0, R.length - 1)]; }); } }
const ARB = {
  haya: s => spr(46, 60, p => { const L = PAL.hoja; p.m(23, 58, 22, 30, 3.2, 2.2, PAL.abedul, { t: .4 }); p.m(20, 57, 17, 59, 1.6, 1, PAL.abedul); for (let i = 0; i < 6; i++) p.r(21 + hash(i, s, 1) * 3, 34 + i * 4, 2, 1, PAL.abedul[0]); p.e(23, 32, 13, 9, L, { r: .5, s, b: -.12 }); p.e(13, 24, 11, 10, L, { r: .6, s: s + 1, b: -.04 }); p.e(33, 23, 11, 10, L, { r: .6, s: s + 2, b: -.06 }); p.e(23, 14, 14, 12, L, { r: .6, s: s + 3, b: .03 }); }),
  roble: s => spr(66, 72, p => { const L = PAL.hoja; p.m(33, 70, 33, 38, 5.4, 4, PAL.corteza, { t: .5 }); p.m(29, 69, 24, 71, 2.4, 1, PAL.corteza); p.m(37, 69, 42, 71, 2.4, 1, PAL.corteza); p.m(33, 46, 20, 36, 2.6, 1.8, PAL.corteza); p.e(33, 40, 21, 11, L, { r: .5, s, b: -.14 }); p.e(16, 30, 15, 13, L, { r: .6, s: s + 1, b: -.05 }); p.e(50, 30, 15, 13, L, { r: .6, s: s + 2, b: -.08 }); p.e(27, 17, 17, 15, L, { r: .6, s: s + 3, b: .03 }); p.e(43, 18, 15, 13, L, { r: .6, s: s + 4 }); }),
  pino: (s, nev) => spr(42, 70, p => { p.m(21, 68, 21, 46, 2.8, 2.2, PAL.corteza, { t: .5 }); conifera(p, 21, 58, 5, 11, 18, 2.9, 20, PAL.pino, s, nev); }),
  abeto: s => spr(54, 92, p => { p.m(27, 90, 27, 60, 4.6, 3.2, PAL.corteza, { t: .5 }); p.m(23, 89, 19, 91, 2, 1, PAL.corteza); conifera(p, 27, 76, 6, 13, 24, 3.4, 25, PAL.hojaO, s, 0); }),
  ancestral: s => spr(64, 86, p => {
    const P = PAL.pantano; for (const [x, w] of [[14, 2.4], [22, 3], [40, 3], [50, 2.4]]) p.m(32 + (x - 32) * .3, 68, x, 84, 4, w * .6, P); p.m(32, 80, 30, 36, 8, 5, P, { t: .4 }); p.m(31, 44, 12, 26, 3.6, 1.4, P); p.m(31, 40, 52, 22, 3.6, 1.4, P); p.m(30, 38, 32, 12, 3.4, 1.2, P); p.e(29, 58, 3, 5, ['#08090a', '#101210', '#1a1d17']);
    const H = ['#1a2a1c', '#2b3f25', '#435a30', '#62783d', '#87994f']; p.e(13, 22, 12, 7, H, { r: .7, s }); p.e(51, 18, 12, 7, H, { r: .7, s: s + 1 }); p.e(32, 11, 15, 9, H, { r: .7, s: s + 2, b: .04 });
    for (let i = 0; i < 18; i++) { const x = 5 + hash(i, s, 3) * 54, y = 22 + hash(i, s, 4) * 6; if (p.g(x, y - 1)) p.l(x, y, x, y + 5 + hash(i, s, 5) * 10, H[1 + (i % 3)]); }
  }),
  abedulO: s => spr(46, 64, p => { const L = PAL.hojaA; p.m(23, 62, 24, 28, 2.8, 1.8, PAL.abedul, { t: .4 }); for (let i = 0; i < 7; i++) p.r(21 + hash(i, s, 1) * 3, 32 + i * 4, 3, 1, PAL.abedul[0]); p.e(23, 34, 11, 8, L, { r: .6, s, b: -.12 }); p.e(14, 25, 10, 9, L, { r: .7, s: s + 1 }); p.e(33, 24, 10, 10, L, { r: .7, s: s + 2, b: -.05 }); p.e(24, 13, 12, 12, L, { r: .7, s: s + 3, b: .04 }); })
};
const roca = (w, h, pal, s, ex) => spr(w, h, p => { p.e(w * .42, h * .62, w * .36, h * .36, pal, { r: .3, s }); p.e(w * .68, h * .72, w * .26, h * .25, pal, { r: .3, s: s + 1, b: -.06 }); p.e(w * .36, h * .4, w * .22, h * .24, pal, { r: .3, s: s + 2, b: .08 }); if (ex) ex(p, w, h); p.d.fill(0, (h - 1) * p.k * p.w); });
const vetas = (pal, n, s) => (p, w, h) => { for (let i = 0; i < n; i++) { const x = w * (.15 + hash(i, s, 1) * .7), y = h * (.25 + hash(i, s, 2) * .6); if (p.g(x, y) && p.g(x + 2, y + 1)) p.e(x, y, 2.4 + hash(i, s, 3) * 1.6, 1.6, pal, { b: .1 }); } };
const mata = (pal, frutas, o = {}) => s => spr(22, 20, p => { p.e(11, 12, 9, 7, pal, { r: .6, s }); if (frutas) for (let i = 0; i < 9; i++) { const x = 4 + hash(i, s, 6) * 14, y = 6 + hash(i, s, 7) * 11; if (p.g(x, y)) { p.r(x, y, 2, 2, frutas[2]); p.p(x, y, frutas[4]); } } });
const flor = (tallo, f) => spr(12, 14, p => { p.l(6, 12, 5, 6, tallo[2]); p.l(6, 11, 9, 9, tallo[3]); p.l(6, 12, 3, 10, tallo[2]); f(p); });
const OBJ_SPR = {
  haya: s => ARB.haya(s * 7 + 1), roble: s => ARB.roble(s * 5 + 2), pino: s => ARB.pino(s * 3 + 1), pinoNieve: s => ARB.pino(s * 3 + 1, 1), abeto: s => ARB.abeto(s + 3), ancestral: s => ARB.ancestral(s + 4), abedulO: s => ARB.abedulO(s + 5),
  tocon: () => spr(16, 13, p => { p.m(8, 10, 8, 6, 5, 4.6, PAL.corteza); p.e(8, 5, 5, 2.8, PAL.madera, { d: 0, b: .1 }); p.e(8, 5, 2.4, 1.2, [PAL.madera[1], PAL.madera[2]]); }),
  brote: () => spr(12, 14, p => { p.l(6, 12, 6, 6, PAL.corteza[2]); p.e(4, 6, 2.6, 2, PAL.hoja); p.e(8.5, 4.6, 2.8, 2.2, PAL.hoja, { b: .1 }); }),
  roca: s => roca(34, 28, PAL.piedra, s + 1), rocaG: s => roca(54, 46, PAL.piedra, s + 9), rocaN: s => roca(40, 36, PAL.piedra, s + 4, (p, w, h) => { for (let x = 0; x < w; x++) { let y = 0; while (y < h && !p.g(x, y)) y++; if (y < h * .7) for (let k = 0; k < 3 + hash(x >> 1, s, 2) * 4; k++) p.p(x, y + k, PAL.nieve[k < 2 ? 4 : 2]); } }),
  cobre: s => roca(50, 40, PAL.piedra, s + 2, (p, w, h) => { vetas(PAL.cobre, 13, s)(p, w, h); for (let i = 0; i < 9; i++) { const x = w * hash(i, s, 8), y = h * hash(i, s, 9); if (p.g(x, y)) p.r(x, y, 2, 1, PAL.bruma[1]); } }),
  estano: s => roca(24, 20, PAL.piedraC, s + 5, vetas(PAL.estano, 7, s)), plata: s => roca(46, 40, ['#3a4252', '#556074', '#7a869a', '#a5b1c0', '#d5dee4'], s + 3, vetas(PAL.plata, 14, s)),
  chatarra: s => roca(30, 26, PAL.barro, s + 6, (p, w, h) => { vetas(PAL.cobre, 5, s)(p, w, h); vetas(PAL.hierro, 6, s + 3)(p, w, h); p.m(8, 10, 19, 4, 1, 1, PAL.hierro); }),
  obsidiana: s => spr(30, 34, p => { const O = ['#0d0b14', '#1c1828', '#322b45', '#574b72', '#a08fc0']; for (const [x, h, w] of [[9, 19, 5], [20, 16, 5], [15, 28, 6]]) p.poli([[x - w, 32], [x + w, 32], [x + 1, 32 - h], [x - 2, 34 - h]], (a, b) => O[a < x - 1 ? 3 : a > x + 2 ? 1 : (b % 7 ? 2 : 4)]); }),
  piedra: s => spr(12, 10, p => { p.e(6, 5.6, 3.8, 3, PAL.piedraC, { r: .2, s }); }), rama: s => spr(18, 10, p => { p.m(3, 7, 14, 4, 1.1, .9, PAL.madera); p.l(9, 5, 12, 2, PAL.madera[2]); p.l(6, 6, 7, 8, PAL.madera[1]); }), silex: () => spr(12, 10, p => { p.poli([[2, 7], [5, 2], [10, 4], [9, 8]], (x) => PAL.silex[x < 6 ? 4 : 2]); }),
  frambuesa: mata(PAL.hoja, PAL.rojo), arandano: mata(PAL.hojaO, PAL.azul), mata: mata(PAL.hoja), mataO: mata(PAL.hojaO), mataP: mata(PAL.paja),
  seta: () => spr(12, 13, p => { p.m(6, 11, 6, 7, 1.4, 1.2, PAL.lana); p.e(6, 5, 4.6, 3.2, PAL.rojo); p.p(4, 4, '#fff').p(7, 3, '#fff').p(8, 6, '#fff'); }), setaAzul: () => spr(12, 13, p => { p.m(6, 11, 6, 7, 1.4, 1.2, PAL.lana); p.e(6, 5, 4.6, 3.2, PAL.bruma); p.p(4, 4, '#fff').p(8, 5, '#fff'); }),
  diente: () => flor(PAL.hoja, p => { p.e(5.5, 4.5, 2.6, 2.4, PAL.oro); }), cardo: () => flor(PAL.pino, p => { p.e(5.5, 5, 2.4, 2.2, PAL.azul); p.r(4, 2, 1, 2, PAL.azul[4]).r(6, 2, 1, 2, PAL.azul[4]); }), zanahoriaS: () => flor(PAL.hoja, p => { p.e(3.5, 4, 2, 1.6, PAL.lana); p.e(8, 4, 2, 1.6, PAL.lana); }), naboS: () => flor(PAL.pantano, p => { p.e(4, 4, 2, 1.6, PAL.oro); p.e(8, 4.6, 2, 1.6, PAL.paja); }), cebollaS: () => flor(PAL.pino, p => { p.e(5.5, 4, 2.8, 2.6, PAL.morado); }),
  moraArtica: mata(['#3e4b2c', '#5c6b38', '#7f8d49', '#a3ae62', '#c8cf87'], PAL.ambar), cebadaS: () => spr(20, 22, p => { for (let i = 0; i < 7; i++) { const x = 3 + i * 2.2; p.l(x + 1, 20, x, 8, PAL.paja[2]); p.e(x, 6 + (i % 3), 1.2, 3.2, PAL.paja, { b: .1 }); } }), linoS: () => spr(20, 22, p => { for (let i = 0; i < 7; i++) { const x = 3 + i * 2.2; p.l(x + 1, 20, x, 7, PAL.pino[3]); p.r(x - 1, 5 + (i % 3), 2, 2, PAL.azul[4]); } }),
  junco: s => spr(18, 24, p => { for (let i = 0; i < 9; i++) { const x = 3 + i * 1.5, h = 10 + hash(i, s, 2) * 10; p.br(x, 23, h, (hash(i, s, 4) - .5) * 5, .9, PAL.pantano); if (i % 3 === 1) { p.m(x, 23 - h, x, 20 - h * .86, .9, .9, PAL.cuero); } } }),
  hierba: s => spr(16, 13, p => { for (let i = 0; i < 13; i++) p.br(3 + i * .8, 12.6, 4 + hash(i, s, 2) * 7, (i - 6) * .5 + (hash(i, s, 3) - .5) * 3, .95, PAL.hoja); }, null), hierbaP: s => spr(18, 16, p => { for (let i = 0; i < 14; i++) { const h = 6 + hash(i, s, 2) * 8, c = (i - 7) * .5 + (hash(i, s, 3) - .5) * 3, x = 4 + i * .8; p.br(x, 15.6, h, c, .8, PAL.paja); if (i % 2) p.m(x + c, 15.6 - h, x + c * .8, 17.4 - h, .5, .6, PAL.paja, { b: .2 }); } }, null), florecita: s => spr(8, 7, p => { p.p(4, 5, PAL.hoja[3]); p.r(3, 2, 2, 2, [PAL.oro[4], '#fff', PAL.rojo[4], PAL.azul[4]][s % 4]); p.p(4, 4, PAL.hoja[2]); }, null), helecho: s => spr(18, 12, p => { for (const a of [-7, -4, 0, 4, 7]) { p.l(9, 11, 9 + a, 4 + Math.abs(a) * .5, PAL.hojaO[3]); p.l(9 + a * .5, 8, 9 + a * .5 + 2, 6, PAL.hojaO[4]); } }, null),
  geiser: () => roca(26, 18, PAL.barro, 3),
  // puntos de interés
  menhir: s => spr(26, 50, p => { p.poli([[4, 48], [22, 48], [20, 10], [14, 3], [7, 9]], (x, y) => PAL.piedra[clamp(Math.floor(4.2 - (x - 4) / 5 + (bayer(x, y) - .5) + (ruido(x / 3, y / 3, s) - .5) * 1.6), 0, 4)]); const R = '#8affe0'; const y = 17; [[12, y, 12, y + 14], [12, y, 16, y + 4], [12, y + 6, 16, y + 2], [12, y + 9, 9, y + 5], [12, y + 13, 16, y + 10]].slice(0, 3 + s % 3).forEach(l => p.l(...l, R)); for (let i = 0; i < 14; i++) p.p(5 + hash(i, s, 1) * 16, 38 + hash(i, s, 2) * 9, PAL.hoja[1 + i % 3]); }),
  runa: s => spr(24, 34, p => { p.poli([[3, 32], [21, 32], [20, 8], [12, 2], [4, 8]], (x, y) => PAL.piedraC[clamp(Math.floor(3.8 - (x - 3) / 5 + (bayer(x, y) - .5)), 0, 4)]); const R = '#ff9b4a'; p.l(8, 10, 8, 26, R).l(8, 10, 13, 13, R).l(13, 13, 8, 17, R).l(16, 10, 16, 26, R).l(16, 18, 12, 22, R); }),
  altar: s => spr(48, 34, p => { p.e(24, 25, 21, 7.5, PAL.piedra, { r: .1 }); p.e(24, 20, 17, 6, PAL.piedraC, { r: .1 }); p.e(24, 18, 12, 4, PAL.piedra, { b: -.1 }); const c = ['#ffb347', '#8affe0', '#c8ff4a', '#9fe6ff', '#ff6a3c', '#d9b8ff', '#ffd94a', '#bfeaff', '#9dffb0', '#ff5a2a'][s]; p.e(24, 18, 7, 2.2, [c, c]); for (const x of [5, 43]) p.m(x, 28, x, 10, 2.6, 1.6, PAL.piedra); p.e(5, 9, 2.4, 2.6, [c, '#fff']); p.e(43, 9, 2.4, 2.6, [c, '#fff']); }),
  cripta: () => spr(56, 50, p => { p.e(28, 32, 27, 20, PAL.pino, { r: .3, s: 3 }); p.poli([[13, 48], [43, 48], [41, 20], [28, 13], [15, 20]], (x, y) => PAL.piedra[clamp(Math.floor(3.6 - (x - 13) / 9 + ((y % 6 === 0 || (x + (y / 6 | 0) * 4) % 8 === 0) ? -1.2 : 0)), 0, 4)]); p.poli([[20, 48], [36, 48], [36, 28], [28, 22], [20, 28]], '#0a0910'); p.r(20, 45, 16, 1, PAL.piedra[1]).r(21, 41, 14, 1, PAL.piedra[0]); p.p(28, 17, '#8affe0').r(27, 18, 3, 1, '#8affe0'); }),
  criptaP: () => spr(56, 52, p => { p.e(28, 36, 27, 17, PAL.pantano, { r: .3, s: 5 }); p.poli([[12, 50], [44, 50], [40, 14], [16, 14]], (x, y) => PAL.muerto[clamp(Math.floor(3.2 - (x - 12) / 9 + ((y % 7 === 0 || (x + (y / 7 | 0) * 5) % 10 === 0) ? -1.2 : 0)), 0, 4)]); p.r(20, 24, 16, 26, PAL.negro[1]); for (let x = 21; x < 36; x += 3) p.r(x, 24, 1, 26, PAL.cobre[1]); p.r(20, 34, 16, 2, PAL.cobre[1]); p.r(27, 34, 3, 4, PAL.oro[3]); for (let i = 0; i < 26; i++) { const x = 10 + hash(i, 1, 1) * 36; p.l(x, 14, x, 16 + hash(i, 1, 2) * 12, PAL.pantano[2 + i % 3]); } }),
  salida: () => spr(24, 34, p => { p.r(2, 0, 20, 33, PAL.piedra[1]); p.r(5, 4, 14, 29, '#cfeaff'); p.r(7, 7, 10, 26, '#f4fdff'); for (let i = 0; i < 4; i++) p.r(5, 29 - i * 3, 14, 1, PAL.piedra[2]); }),
  muroR: s => spr(18, 30, p => { p.poli([[1, 29], [17, 29], [17, 8 + s * 3], [11, 3 + s * 4], [1, 7]], (x, y) => PAL.piedraC[clamp(Math.floor(3.4 - (x - 1) / 7 + ((y % 6 === 0 || (x + (y / 6 | 0) * 4) % 8 === 0) ? -1.4 : 0)), 0, 4)]); for (let i = 0; i < 7; i++) p.p(2 + hash(i, s, 1) * 14, 10 + hash(i, s, 2) * 17, PAL.hoja[2]); }),
  cofreM: () => sprCofre(PAL.maderaO, PAL.bronce), cofreA: () => sprCofre(PAL.maderaO, PAL.bronce, 1),
  nucleo: () => spr(16, 24, p => { p.r(4, 14, 8, 9, PAL.piedra[1]); p.r(3, 13, 10, 2, PAL.piedra[3]); p.e(8, 7, 4.6, 5, PAL.fuego, { b: .12 }); }),
  tumba: () => spr(18, 20, p => { p.poli([[2, 19], [16, 19], [15, 7], [9, 2], [3, 7]], (x) => PAL.piedraC[clamp(4 - Math.floor((x - 2) / 4), 0, 4)]); p.r(8, 6, 2, 8, PAL.piedra[0]).r(5, 8, 8, 2, PAL.piedra[0]); }),
  carro: () => spr(58, 48, p => { p.e(28, 30, 22, 13, PAL.morado, { d: .1 }); for (let i = 0; i < 6; i++) p.r(8 + i * 8, 20, 3, 14, PAL.oro[2]); p.r(4, 33, 48, 8, PAL.madera[2]); p.r(4, 33, 48, 2, PAL.madera[4]); for (const x of [12, 42]) { p.e(x, 41, 6, 6, PAL.maderaO); p.e(x, 41, 3.4, 3.4, PAL.madera); } p.e(29, 31, 8, 7, ['#241832', '#33224a']); p.e(50, 26, 2.4, 3, PAL.fuego, { b: .2 }); }),
  naufragio: () => spr(70, 40, p => { p.poli([[2, 20], [12, 34], [58, 38], [68, 26], [60, 27], [14, 25]], (x, y) => PAL.maderaO[clamp(3 - (y % 4 === 0 ? 2 : 0) + (x % 13 === 0 ? -1 : 0), 0, 4)]); p.m(3, 20, 1, 8, 2, 1.6, PAL.maderaO); p.m(34, 30, 44, 4, 1.8, 1.2, PAL.maderaO); p.poli([[43, 6], [58, 14], [40, 18]], PAL.lana[2]); for (let i = 0; i < 5; i++) p.m(18 + i * 9, 30, 16 + i * 9, 18 + (i % 2) * 4, 1.4, 1, PAL.maderaO); })
};
function sprCofre(w, m, abierto) { return spr(18, 16, p => { p.r(1, 6, 16, 9, w[2]); p.r(1, 14, 16, 1, w[1]); if (abierto) { p.r(1, 1, 16, 4, w[1]); p.r(2, 5, 14, 3, '#0c0a0e'); } else { p.r(1, 2, 16, 5, w[3]); p.r(1, 2, 16, 1, w[4]); p.r(1, 7, 16, 1, w[0]); p.r(7, 6, 4, 4, m[3]); p.p(8, 8, m[0]); } p.r(1, 2, 2, 13, m[1]); p.r(15, 2, 2, 13, m[1]); }); }
// disolver en píxeles: n de 0 (entero) a 7 (casi nada)
function disuelto(c, n) { const k = 'd' + n; if (c[k]) return c[k]; if (c.hd) { const o = lienzo(c.width, c.height); o.hd = disuelto(c.hd, n); return c[k] = o; } const o = lienzo(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); const d = x.getImageData(0, 0, c.width, c.height), u = new Uint32Array(d.data.buffer); for (let i = 0; i < u.length; i++) if (hash((i % c.width) >> 0, (i / c.width) | 0, 31) * .6 + bayer(i % c.width, (i / c.width) | 0) * .4 < (n + .5) / 8) u[i] = 0; x.putImageData(d, 0, 0); return c[k] = o; }
const sprObj = (k, v) => memo('o' + k + v, () => OBJ_SPR[k](v));

// ---------- Iconos de objetos 16x16 ----------
const IC = {
  espada: (p, m) => { p.m(5.4, 10.6, 14.6, 1.4, 1.25, .5, m, { b: .12 }); p.m(5.6, 10.4, 13.6, 2.4, .28, .2, m, { b: -.3 }); p.m(2.2, 13.8, 5, 11, .75, .75, PAL.cuero); p.m(3.2, 8.4, 7.6, 12.8, .75, .75, PAL.oro); p.e(2, 14, 1.15, 1.15, PAL.oro, { b: .1 }); },
  cuchillo: (p, m) => { p.m(6.6, 9.4, 12.6, 3.4, 1.2, .35, m, { b: .12 }); p.m(7, 9.4, 12, 4.4, .25, .15, m, { b: -.3 }); p.m(2.6, 13.4, 5.8, 10.2, .9, .85, PAL.cuero); p.m(5, 8.6, 7.4, 11, .6, .6, m, { b: -.15 }); },
  hacha: (p, m) => { p.m(3, 13, 11, 4, .9, .9, PAL.madera); p.poli([[7, 3], [12, 2], [15, 6], [13, 10], [9, 6]], (x, y) => m[clamp(x - y > 5 ? 2 : 3, 0, 4)]); p.l(14, 5, 13, 10, m[4]); },
  hachaG: (p, m) => { p.m(2, 14, 11, 4, .9, .9, PAL.maderaO); p.poli([[5, 1], [12, 1], [15, 5], [15, 11], [9, 6]], (x, y) => m[x - y > 5 ? 2 : 3]); p.l(15, 4, 14, 11, m[4]); p.l(5, 1, 10, 0, m[4]); },
  pico: (p, m) => { p.m(3, 13, 11, 4, .9, .9, PAL.madera); p.m(5, 3, 11, 4, .8, 1.4, m); p.m(11, 4, 13, 11, 1.4, .8, m); },
  maza: (p, m) => { p.m(2, 13, 9, 6, .9, .9, PAL.madera); p.e(11, 4.5, 3.8, 3.8, m); p.p(7, 3, m[4]).p(14, 8, m[3]).p(11, 0, m[4]).p(15, 3, m[3]); },
  garrote: (p, m) => { p.m(2, 13, 12, 3, 1, 2.6, PAL.madera); p.p(11, 5, PAL.madera[0]); },
  martillo: (p, m) => { p.m(3, 13, 9, 6, .9, .9, PAL.madera); p.poli([[6, 4], [10, 0], [15, 5], [11, 9]], (x, y) => m[x - y > 5 ? 2 : 3]); },
  azada: (p, m) => { p.m(3, 13, 11, 4, .9, .9, PAL.madera); p.poli([[9, 1], [15, 6], [13, 9], [11, 5]], m[3]); },
  lanza: (p, m) => { p.m(2, 14, 11, 5, .8, .8, PAL.madera); p.poli([[10, 7], [9, 4], [15, 0], [12, 7]], (x, y) => m[x + y > 15 ? 2 : 4]); },
  arco: (p, m) => { for (let a = -1.2; a <= 1.2; a += .05) { const r = 8; p.p(5 + Math.cos(a - .78) * r - 1, 11 + Math.sin(a - .78) * r - 1, m[3]); p.p(5 + Math.cos(a - .78) * (r - 1) - 1, 11 + Math.sin(a - .78) * (r - 1) - 1, m[1]); } p.l(3, 2, 13, 12, PAL.lana[3]); },
  flecha: (p, m) => { p.l(3, 13, 11, 5, PAL.madera[3]); p.poli([[10, 6], [10, 2], [14, 2], [14, 6]], (x, y) => x - y > 8 ? m[4] : x - y > 5 ? m[3] : 0); p.p(13, 3, m[4]).p(12, 4, m[3]).p(12, 3, m[4]).p(13, 4, m[2]).p(11, 5, m[2]); p.l(1, 13, 3, 11, '#e8e4da'); p.l(3, 15, 5, 13, '#c9c3b4'); },
  escudo: (p, m, b) => { p.e(8, 8, 7, 7, m, { d: .1 }); p.e(8, 8, 5.2, 5.2, b || PAL.rojo, { d: .1 }); p.r(8, 3, 1, 11, m[1]).r(3, 8, 11, 1, m[1]); p.e(8.5, 8.5, 2, 2, m, { b: .2 }); },
  casco: (p, m, t) => { p.e(8, 7.5, 6, 5.5, m); p.r(2, 8, 12, 2, m[1]); p.r(7, 8, 2, 5, m[3]); p.r(3, 10, 2, 3, m[2]).r(11, 10, 2, 3, m[1]); if (t) { p.l(2, 7, 0, 3, PAL.hueso[4]).l(13, 7, 15, 3, PAL.hueso[3]); } },
  pecho: (p, m) => { p.poli([[3, 2], [6, 2], [8, 4], [10, 2], [13, 2], [15, 6], [12, 7], [12, 14], [4, 14], [4, 7], [1, 6]], (x, y) => m[clamp(4 - Math.floor((x - 1) / 3.6), 1, 4)]); p.r(4, 11, 8, 1, m[0]); },
  piernas: (p, m) => { p.poli([[3, 2], [13, 2], [13, 14], [9, 14], [8, 7], [7, 14], [3, 14]], (x, y) => m[clamp(4 - Math.floor((x - 2) / 3.2), 1, 4)]); p.r(3, 2, 10, 2, m[0]); },
  capa: (p, m) => { p.poli([[5, 1], [11, 1], [14, 14], [2, 14]], (x, y) => m[clamp(3 - ((x + (y >> 2)) % 4 === 0 ? 2 : 0) - (x > 10 ? 1 : 0), 0, 4)]); p.r(5, 1, 6, 2, PAL.oro[2]); },
  madera: (p, m) => { p.m(3, 11, 11, 7, 2.6, 2.6, m); p.e(12, 6.8, 2.2, 2.6, PAL.paja, { d: 0 }); p.m(4, 7, 9, 4, 1.8, 1.8, m, { b: .05 }); p.e(10, 3.6, 1.6, 1.8, PAL.paja, { d: 0 }); },
  mineral: (p, m) => { p.e(7, 9, 6, 5, PAL.piedra, { r: .3 }); for (const [x, y] of [[4, 7], [8, 6], [10, 10], [6, 11]]) p.e(x, y, 2, 1.6, m, { b: .15 }); },
  piedra: (p, m) => { p.e(7.5, 8.5, 6, 5, m, { r: .25, s: 4 }); }, lingote: (p, m) => { p.poli([[3, 6], [11, 4], [15, 8], [6, 11]], m[4]); p.poli([[3, 6], [6, 11], [6, 14], [2, 9]], m[2]); p.poli([[6, 11], [15, 8], [15, 11], [6, 14]], m[3]); },
  resina: (p, m) => { p.e(8, 9, 5, 5, m); p.e(6, 6, 2, 1.6, ['#fff', m[4]]); }, piel: (p, m) => { p.poli([[2, 3], [6, 4], [10, 4], [14, 2], [12, 8], [14, 13], [9, 12], [6, 13], [2, 14], [4, 8]], (x, y) => m[clamp(3 - Math.floor((x - 2) / 5) + (bayer(x, y) > .7 ? 1 : 0), 0, 4)]); },
  hueso: (p, m) => { p.m(4, 11, 11, 4, 1.2, 1.2, m); p.e(3.5, 10, 1.8, 1.8, m).e(5, 12.5, 1.8, 1.8, m).e(10.5, 3, 1.8, 1.8, m).e(12.6, 5, 1.8, 1.8, m); },
  carbon: (p) => { p.e(6, 10, 4.6, 3.8, PAL.negro, { r: .4, s: 2 }); p.e(11, 8, 3.6, 3.4, PAL.negro, { r: .4, s: 3 }); p.p(5, 8, '#8a929e').p(11, 6, '#8a929e'); }, baya: (p, m) => { p.e(5, 9, 3, 3, m).e(10.5, 9.5, 3, 3, m).e(8, 5.5, 2.8, 2.8, m, { b: .06 }); p.l(8, 3, 10, 1, PAL.hoja[3]); p.r(10, 1, 3, 2, PAL.hoja[3]); },
  seta: (p, m) => { p.m(8, 13, 8, 8, 2, 1.8, PAL.lana); p.e(8, 6, 6, 4, m); p.p(5, 5, '#fff').p(8, 3, '#fff').p(11, 6, '#fff'); }, carne: (p, m) => { p.e(8, 8, 6, 4.8, m); p.e(6, 7, 2.2, 1.6, PAL.hueso); p.m(12, 11, 14, 13, 1, 1.2, PAL.hueso); }, pez: (p, m) => { p.e(7.5, 8, 5.6, 3.4, m); p.poli([[12, 8], [16, 4], [16, 12]], m[2]); p.p(4, 7, NEGRO); p.l(6, 5, 7, 11, m[1]); },
  zanahoria: (p) => { p.m(11, 5, 4, 12, 2.4, .8, PAL.fuego); p.l(11, 4, 11, 1, PAL.hoja[3]).l(12, 4, 14, 1, PAL.hoja[4]).l(12, 5, 15, 4, PAL.hoja[2]); }, nabo: (p) => { p.e(7.5, 9, 4.6, 4.4, PAL.morado); p.e(7.5, 11, 3.4, 2.4, PAL.lana); p.l(8, 5, 6, 1, PAL.hoja[3]).l(8, 5, 10, 1, PAL.hoja[4]); }, cebolla: (p) => { p.e(8, 9, 5, 4.6, PAL.ambar); p.l(8, 5, 8, 1, PAL.pino[4]); p.l(6, 6, 5, 12, PAL.ambar[1]).l(10, 6, 11, 12, PAL.ambar[1]); },
  semilla: (p, m) => { for (const [x, y] of [[4, 6], [9, 4], [7, 9], [12, 9], [5, 12], [10, 13]]) p.e(x, y, 1.4, 1.8, m); }, espiga: (p, m) => { p.l(4, 14, 9, 7, m[2]); for (let i = 0; i < 4; i++) { p.e(9 + i, 8 - i * 1.7, 1.4, 1.4, m); p.e(11 + i, 8 - i * 1.7, 1.2, 1.2, m); } }, lino: (p) => { p.l(5, 14, 8, 4, PAL.pino[3]).l(10, 14, 11, 6, PAL.pino[2]); p.e(8, 4, 2.4, 2.2, PAL.azul).e(12, 6, 2, 1.8, PAL.azul); },
  tazon: (p, m) => { p.e(8, 7, 6.4, 2.8, m, { b: .1 }); p.poli([[1, 7], [15, 7], [12, 13], [4, 13]], (x, y) => y < 8 && x > 2 && x < 14 ? 0 : PAL.madera[x < 6 ? 3 : 2]); p.e(8, 6.6, 5.4, 2, m, { b: .1 }); }, pan: (p) => { p.e(8, 9, 6.4, 4, PAL.paja); p.l(5, 7, 6, 9, PAL.paja[1]).l(8, 6, 9, 9, PAL.paja[1]).l(11, 7, 12, 9, PAL.paja[1]); }, salchicha: (p) => { p.m(3, 10, 12, 6, 2.4, 2.4, PAL.carne); p.m(4, 13, 13, 9, 1.8, 1.8, PAL.carne, { b: -.1 }); }, pastel: (p) => { p.e(8, 7, 6.6, 3.4, PAL.paja, { b: .06 }); p.poli([[1, 7], [15, 7], [13, 13], [3, 13]], (x) => PAL.madera[(x % 3) + 1]); p.e(8, 6.6, 5.6, 2.4, PAL.paja, { b: .1 }); p.l(5, 6, 11, 6, PAL.carne[2]); }, brocheta: (p, m) => { p.l(2, 14, 14, 2, PAL.madera[3]); p.e(6, 10, 2.6, 2.4, m).e(10, 6, 2.6, 2.4, m); p.e(8, 8, 1.4, 1.4, PAL.hoja); },
  pocion: (p, m) => { p.r(6, 1, 4, 2, PAL.madera[3]); p.r(6, 3, 4, 3, PAL.bruma[3]); p.e(8, 10, 5, 4.8, m); p.e(6, 8.6, 1.2, 1.6, ['#fff', '#fff']); }, barril: (p, m) => { p.e(8, 8, 5.6, 6.4, PAL.madera); p.r(2, 5, 12, 1, m[2]).r(2, 11, 12, 1, m[2]); }, tarro: (p) => { p.e(8, 9.5, 5, 4.6, PAL.ambar); p.r(4, 3, 8, 2, PAL.madera[3]); p.r(5, 5, 6, 1, PAL.lana[3]); },
  nucleo: (p) => { p.e(8, 8, 5.6, 5.6, PAL.fuego, { b: .08 }); p.r(2, 7, 2, 3, PAL.negro[2]).r(12, 7, 2, 3, PAL.negro[2]).r(7, 1, 3, 2, PAL.negro[2]); }, moneda: (p) => { p.e(6, 10, 4, 3.4, PAL.oro).e(10, 6, 4, 3.4, PAL.oro, { b: .08 }); p.r(9, 5, 2, 2, PAL.oro[1]); }, gema: (p, m) => { p.poli([[8, 1], [13, 6], [8, 14], [3, 6]], (x, y) => m[y < 6 ? (x < 8 ? 4 : 3) : (x < 8 ? 3 : 1)]); }, colmillo: (p, m) => { p.m(4, 12, 10, 8, 2.6, 2, m); p.m(10, 8, 12, 2, 2, .7, m); },
  llave: (p, m) => { p.e(5, 5, 3.6, 3.6, m); p.e(5, 5, 1.6, 1.6, [NEGRO, NEGRO]); p.m(7, 7, 13, 13, .9, .9, m); p.l(11, 13, 13, 11, m[3]).l(9, 11, 11, 9, m[2]); }, ojo: (p, m) => { p.e(8, 8, 6.4, 5, PAL.lana); p.e(8, 8, 3.2, 3.4, m); p.r(8, 6, 1, 5, NEGRO); }, cabeza: (p, m, c) => { p.e(8, 8, 5.6, 5.4, m); p.r(5, 7, 2, 2, c || '#ffd23e').r(10, 7, 2, 2, c || '#ffd23e'); p.r(6, 11, 5, 1, m[0]); p.poli([[2, 5], [5, 3], [2, 0]], m[3]); p.poli([[14, 5], [11, 3], [14, 0]], m[2]); },
  hilo: (p) => { p.r(4, 2, 8, 2, PAL.madera[3]).r(4, 12, 8, 2, PAL.madera[2]); p.e(8, 8, 4.4, 4.4, PAL.lana); for (let i = 0; i < 4; i++) p.l(4, 5 + i * 2, 11, 6 + i * 2, PAL.lana[1]); }, saco: (p, m) => { p.e(8, 10, 5.4, 4.8, m); p.r(6, 3, 5, 3, m[3]); p.r(6, 5, 5, 1, PAL.maderaO[1]); }, aguja: (p) => { p.m(3, 13, 13, 3, 2, .6, PAL.ambar); }, antorcha: (p) => { p.m(4, 14, 9, 7, 1.1, 1.3, PAL.madera); p.e(10.5, 5, 3.4, 4, PAL.fuego, { b: .12 }); }, cana: (p) => { p.m(2, 14, 13, 2, .9, .5, PAL.madera); p.l(13, 2, 14, 11, PAL.lana[3]); p.p(14, 12, PAL.rojo[3]).p(14, 11, '#fff'); }, linterna: (p) => { p.r(5, 4, 6, 9, PAL.hierro[2]); p.r(6, 5, 4, 7, PAL.fuego[4]); p.r(4, 3, 8, 1, PAL.hierro[3]).r(4, 13, 8, 1, PAL.hierro[1]).l(6, 2, 9, 2, PAL.hierro[3]); }, cinturon: (p, m) => { p.r(1, 6, 14, 4, m[2]); p.r(1, 6, 14, 1, m[4]); p.r(6, 5, 5, 6, PAL.oro[3]); p.r(7, 6, 3, 4, m[1]); }, manos: (p) => { p.e(8, 9, 4.6, 4.6, PAL.piel); p.r(4, 4, 2, 5, PAL.piel[3]).r(6, 3, 2, 5, PAL.piel[3]).r(9, 3, 2, 5, PAL.piel[2]).r(11, 5, 2, 4, PAL.piel[2]); }, runa: (p, m) => { p.poli([[3, 14], [13, 14], [13, 5], [8, 1], [3, 5]], PAL.piedraC[2]); p.l(7, 4, 7, 12, m[3]).l(7, 5, 10, 7, m[3]).l(10, 7, 7, 9, m[3]); }
};
const iconoDe = (e) => memo('i' + e.join(), () => spr(16, 16, p => { const a = e.slice(1).map(v => PAL[v] || v); IC[e[0]](p, ...a); }));
const _url = {};
const urlDe = (c, k) => _url[k] || (_url[k] = (c.hd || c).toDataURL());

// ---------- Letra de píxeles para el mundo ----------
const GL = {}; {
  const src = 'A:69F99,B:E9E9E,C:78887,D:E999E,E:F8E8F,F:F8E88,G:78B97,H:99F99,I:E444E,J:71196,K:9ACA9,L:8888F,M:9FF99,N:9DB99,O:69996,P:E9E88,Q:699A5,R:E9EA9,S:7861E,T:E4444,U:99996,V:99966,W:99FF9,X:99699,Y:AA444,Z:F168F,0:69996,1:4C44E,2:E168F,3:E161E,4:99F11,5:F8E1E,6:78E96,7:F1244,8:69696,9:6971E,+:04E40,-:00E00,!:44404,?:E1604,.:00004,%:91249,/:11248,*:4EA00,Ñ:F09DB';
  for (const g of src.split(',')) { const i = g.indexOf(':'); GL[g.slice(0, i)] = g.slice(i + 1).split('').map(h => parseInt(h, 16)); }
}
const _txt = new Map(); // los números de daño cambian siempre: se guardan solo los últimos
function texto(t, color) {
  const k = color + HD + t, v = _txt.get(k); if (v) return v; if (_txt.size > 160) { let n = 0; for (const q of _txt.keys()) { _txt.delete(q); if (++n > 60) break; } } const c = (() => {
    const s = t.toUpperCase().normalize('NFD').replace(/N\u0303/g, 'Ñ').replace(/[\u0300-\u036f]/g, ''); let w = 2; for (const c of s) w += c === ' ' ? 3 : (GL[c] && GL[c].every(b => !(b & 1)) ? 4 : 5);
    return spr(w, 7, p => { let x = 1; for (const c of s) { const g = GL[c]; if (g) g.forEach((b, j) => { for (let i = 0; i < 4; i++) if (b & (8 >> i)) p.p(x + i, 1 + j, color); }); x += c === ' ' ? 3 : (g && g.every(b => !(b & 1)) ? 4 : 5); } });
  })(); _txt.set(k, c); return c;
}
const luz = (r, c) => memo('l' + r + c, () => { if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const k = lienzo(r * 2, r * 2), x = k.getContext('2d'), g = x.createRadialGradient(r, r, 0, r, r, r); g.addColorStop(0, c); g.addColorStop(.35, c + 'aa'); g.addColorStop(.7, c + '38'); g.addColorStop(1, c + '00'); x.fillStyle = g; x.fillRect(0, 0, r * 2, r * 2); return k; });
