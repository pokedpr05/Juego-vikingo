// ---------- Mundo ----------
OBJ_SPR.brokk = () => persona(LOOK.mercader, 0, 0);
ob('brokk', 'brokk', 'usa', { r: .4, usa: 'tienda', n: 'Brokk, el mercader', luz: 50 });
const W = 512, HS = 512, H = 944; // de HS a 608 están las criptas; de 608 en adelante, los reinos de Yggdrasil
const AGUA = 0, BAJA = 1, ARENA = 2, PASTO = 3, BOSQUE = 4, BARRO = 5, NIEVE = 6, LLANO = 7, ROCA = 8, CAMINO = 9, LABRADA = 10, LOSA = 11, MURO = 12, CIENAGA = 13, TIERRA = 14, VACIO = 15, LUZT = 16, GRUTA = 17, HIELOS = 18, CENIZA = 19, BASAL = 20, LAVA = 21, LAGO = 22, GJOLL = 23;
const LIQ = new Uint8Array(32); for (const t of [AGUA, BAJA, CIENAGA, LAVA, LAGO, GJOLL]) LIQ[t] = 1;
const G = { j: null, w: null, t: 0, ents: [], proy: [], zonas: [], part: [], sueltos: [], nums: [], caidos: [], modo: 'titulo' };
const idx = (x, y) => y * W + x;
const enMapa = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

function crearMundo(semilla) {
  const w = { semilla, ter: new Uint8Array(W * H), bio: new Uint8Array(W * H), ele: new Uint8Array(W * H), res: new Uint8Array(W * H), fijo: new Map(), camb: new Map(), pois: [], nidos: [], chunks: new Map(), terCamb: new Map() };
  let s = semillaTexto(String(semilla)), intento = 0;
  while (intento++ < 24) { generarTierra(w, s); if (ponerPois(w, s)) break; s = (s + 7919) >>> 0; w.res.fill(0); w.fijo.clear(); w.pois.length = 0; w.nidos.length = 0; }
  w.s = s; ponerGuaridas(w, s); crearReinos(w, s);
  return w;
}
function generarTierra(w, s) {
  const c = W / 2, { ter, bio, ele } = w; ter.fill(MURO, HS * W, 608 * W);
  for (let y = 0; y < HS; y++) for (let x = 0; x < W; x++) {
    const d = hyp(x - c, y - c), i = idx(x, y); let e = fbm(x / 62, y / 62, s, 5);
    e += .2 * (1 - suave(d / 62)) + .025; e -= suave((d - 196) / 52) * .62;
    ele[i] = clamp(e * 255, 0, 255);
    const n1 = fbm(x / 46 + 90, y / 46, s + 31, 3), n2 = fbm(x / 40, y / 40 + 70, s + 57, 3);
    let b, t;
    if (e < .405) { b = 0; t = AGUA; } else {
      if (d < 50 + n1 * 26) b = 1; else if (e > .635 && d > 78) b = 4; else if (e < .53 && n2 > .5 && d > 88) b = 3; else if (n1 > .5 && d > 128) b = 5; else if (n1 < .53 || d > 140) b = 2; else b = 1;
      if (e < .436) t = b === 3 ? CIENAGA : BAJA; else if (e < .46 && b !== 3 && b !== 4) t = ARENA; else t = [0, PASTO, BOSQUE, BARRO, NIEVE, LLANO][b];
      if (b === 3 && t === BARRO && fbm(x / 9, y / 9, s + 88, 2) > .6) t = CIENAGA;
      if (b === 4 && e < .65) t = ROCA;
    }
    ter[i] = t; bio[i] = b;
  }
  // tierra unida al inicio
  const uni = w.uni = new Uint8Array(W * HS), q = [idx(c, c)]; uni[q[0]] = 1;
  while (q.length) { const k = q.pop(), x = k % W; for (const n of [k - 1, k + 1, k - W, k + W]) if (n >= 0 && n < W * HS && Math.abs(n % W - x) < 2 && !uni[n] && ter[n] !== AGUA) { uni[n] = 1; q.push(n); } }
}
function ponerPois(w, s) {
  const r = rng(s + 5), c = W / 2, { ter, bio, res, uni } = w, puestos = [];
  const despeja = (x, y, R) => { for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) if (i * i + j * j <= R * R && enMapa(x + i, y + j)) res[idx(x + i, y + j)] = 1; };
  const busca = (b, dmin, dmax, R, union = true, sep = 16) => {
    for (let k = 0; k < 2600; k++) {
      const x = Math.floor(R + 2 + r() * (W - 2 * R - 4)), y = Math.floor(R + 2 + r() * (HS - 2 * R - 4)), d = hyp(x - c, y - c); if (d < dmin || d > dmax || bio[idx(x, y)] !== b || (union && !uni[idx(x, y)])) continue;
      let ok = true; for (const [i, j] of [[0, 0], [R, 0], [-R, 0], [0, R], [0, -R], [R * .7 | 0, R * .7 | 0], [-R * .7 | 0, R * .7 | 0], [R * .7 | 0, -R * .7 | 0], [-R * .7 | 0, -R * .7 | 0]]) { const t = ter[idx(x + i, y + j)]; if (t === AGUA || t === BAJA) { ok = false; break; } }
      if (!ok || puestos.some(p => hyp(p[0] - x, p[1] - y) < sep + R)) continue; puestos.push([x, y]); return [x, y];
    } return null;
  };
  const fijar = (x, y, t, v = 0, e) => { w.fijo.set(idx(x, y), Object.assign({ t, v }, e)); res[idx(x, y)] = 1; };
  // círculo inicial
  despeja(c, c, 7); for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const k = idx(c + i, c + j), d = hyp(i, j); if (d <= 6.4) { bio[k] = 1; ter[k] = d < 3.2 || (d > 4.4 && hash(i, j, s) > .35) ? TIERRA : PASTO; } }
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .72; fijar(Math.round(c + Math.cos(a) * 5), Math.round(c + Math.sin(a) * 4.4), 'menhir', i, { jefe: i + 1 }); }
  w.pois.push({ t: 'inicio', x: c, y: c }); puestos.push([c, c]);
  // altares
  const dist = [0, [32, 95], [62, 190], [90, 215], [80, 215], [128, 225]];
  for (let b = 1; b <= 5; b++) {
    const R = 6, p = busca(b, dist[b][0], dist[b][1], R, true, 14) || (b > 3 && busca(b, dist[b][0], dist[b][1], R, false, 14)) || (b === 4 && busca(b, 60, 225, 4, false, 10)); if (!p) return false;
    despeja(p[0], p[1], R + 2); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (hyp(i, j) < 4.6 + hash(i, j, s + b) * 1.2) ter[idx(p[0] + i, p[1] + j)] = TIERRA;
    fijar(p[0], p[1], 'altar', b - 1, { jefe: b }); w.pois.push({ t: 'altar', b, x: p[0], y: p[1] });
  }
  for (let b = 1; b <= 5; b++) for (let k = 0; k < (b === 1 ? 4 : 4); k++) { const p = busca(b, b === 1 ? 16 : 50, b === 1 ? 80 : 235, 2, false, 12); if (p) { despeja(p[0], p[1], 2); fijar(p[0], p[1], 'runa', 0, { jefe: b }); w.pois.push({ t: 'runa', b, x: p[0], y: p[1] }); } }
  // criptas
  let sl = 0; for (const [t, b, n] of [['cripta', 2, 6], ['criptaP', 3, 6]]) { let hechas = 0; for (let k = 0; k < n; k++) { const p = busca(b, 56, 235, 3, k < 4, 10); if (!p) continue; despeja(p[0], p[1], 3); const e = { t, b, x: p[0], y: p[1], sl: sl++ }; fijar(p[0], p[1], t, 0, { poi: w.pois.length }); w.pois.push(e); cavar(w, s, e); hechas++; } if (hechas < 2) return false; }
  // mercader
  { const p = busca(2, 60, 170, 5, true, 14) || busca(1, 60, 170, 5, true, 14); if (!p) return false; despeja(p[0], p[1], 6); for (let j = -3; j <= 4; j++) for (let i = -5; i <= 5; i++) if (hyp(i * .8, j) < 3.6 + hash(i, j, s) * .8) ter[idx(p[0] + i, p[1] + j)] = CAMINO; fijar(p[0], p[1] - 1, 'carro'); fijar(p[0] + 1, p[1] + 2, 'brokk'); w.pois.push({ t: 'mercader', x: p[0], y: p[1] }); }
  // ruinas con cofre y guardianes
  const guard = { 1: ['trasgo'], 2: ['esqueleto', 'tirador'], 3: ['draugr', 'draugrA'], 4: ['lobo'], 5: ['berserker', 'brujo'] };
  for (let b = 1; b <= 5; b++) for (let k = 0; k < [0, 6, 9, 7, 5, 8][b]; k++) {
    const p = busca(b, b === 1 ? 22 : 50, 235, 4, false, 9); if (!p) continue; despeja(p[0], p[1], 4); const a0 = r() * TAU, hueco = 1 + r();
    for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) if (Math.max(Math.abs(i), Math.abs(j)) === 3 && Math.abs(difAng(Math.atan2(j, i), a0)) > hueco * .5 && r() > .3) fijar(p[0] + i, p[1] + j, 'muroR', Math.floor(r() * 3));
    for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (r() > .4) ter[idx(p[0] + i, p[1] + j)] = CAMINO;
    fijar(p[0], p[1], 'cofreM', 0, { nv: b }); w.pois.push({ t: 'ruina', b, x: p[0], y: p[1] }); const n = 1 + Math.floor(r() * (b === 1 ? 2 : 3)); for (let q = 0; q < n; q++) w.nidos.push({ x: p[0] + (r() - .5) * 4, y: p[1] + 1 + r() * 2, t: guard[b][Math.floor(r() * guard[b].length)], resp: 1 });
  }
  let nau = 0; for (let k = 0; k < 4000 && nau < 7; k++) { const x = 5 + Math.floor(r() * (W - 10)), y = 5 + Math.floor(r() * (HS - 10)); if (ter[idx(x, y)] === ARENA && ter[idx(x, y + 3)] !== PASTO && !res[idx(x, y)] && !puestos.some(p => hyp(p[0] - x, p[1] - y) < 26)) { puestos.push([x, y]); despeja(x, y, 3); fijar(x, y, 'naufragio'); fijar(x + 2, y + 1, 'cofreM', 0, { nv: 2 }); nau++; } }
  return true;
}
const ranura = (n) => ({ x: (n % 8) * 64, y: HS + (n >> 3) * 48 });
function cavar(w, s, e) {
  const o = ranura(e.sl), r = rng(s + 991 * (e.sl + 3)), salas = [], pant = e.t === 'criptaP', { ter, bio } = w;
  for (let k = 0; k < 90 && salas.length < 9; k++) { const a = 5 + Math.floor(r() * 6), h = 4 + Math.floor(r() * 4), x = 3 + Math.floor(r() * (58 - a)), y = 4 + Math.floor(r() * (41 - h)); if (salas.some(q => x < q.x + q.a + 2 && x + a + 2 > q.x && y < q.y + q.h + 3 && y + h + 3 > q.y)) continue; salas.push({ x, y, a, h }); }
  salas.sort((p, q) => p.x - q.x || p.y - q.y); const suelo = (x, y, t = LOSA) => { const k = idx(o.x + x, o.y + y); if (ter[k] === MURO || t !== LOSA) ter[k] = t; bio[k] = pant ? 3 : 2; };
  for (const q of salas) for (let j = 0; j < q.h; j++) for (let i = 0; i < q.a; i++) suelo(q.x + i, q.y + j, pant && hash(q.x + i >> 1, q.y + j >> 1, s) > .62 ? CIENAGA : LOSA);
  for (let k = 1; k < salas.length; k++) { const a = salas[k - 1], b = salas[k]; let x = a.x + (a.a >> 1), y = a.y + (a.h >> 1); const X = b.x + (b.a >> 1), Y = b.y + (b.h >> 1); const paso = () => { suelo(x, y); suelo(x + 1, y); suelo(x, y + 1); suelo(x + 1, y + 1); }; while (x !== X) { paso(); x += Math.sign(X - x); } while (y !== Y) { paso(); y += Math.sign(Y - y); } paso(); }
  const f = (x, y, t, v = 0, ex) => w.fijo.set(idx(o.x + x, o.y + y), Object.assign({ t, v }, ex)), a = salas[0]; const sx = a.x + (a.a >> 1), sy = a.y; f(sx, sy, 'salida', 0, { vx: e.x, vy: e.y }); e.ex = o.x + sx + .5; e.ey = o.y + sy + 1.7;
  salas.forEach((q, k) => {
    if (!k) return; const cen = [q.x + (q.a >> 1), q.y + (q.h >> 1)];
    for (let n = 0; n < (pant ? 4 : 2); n++) { const x = q.x + Math.floor(r() * q.a), y = q.y + Math.floor(r() * q.h); if (hyp(x - cen[0], y - cen[1]) < 1.6 || w.fijo.has(idx(o.x + x, o.y + y))) continue; if (pant) { if (r() > .25) f(x, y, 'chatarraM'); } else if (r() > .35) f(x, y, 'nucleoS'); }
    if (r() > .5) f(q.x, q.y, 'cofreM', 0, { nv: pant ? 3 : 2 });
    const n = 1 + Math.floor(r() * 2.4); for (let m = 0; m < n; m++) w.nidos.push({ x: o.x + q.x + .5 + r() * (q.a - 1), y: o.y + q.y + 1 + r() * (q.h - 1.4), t: pant ? (r() > .72 ? 'babosa' : r() > .3 ? 'draugr' : 'draugrA') : (r() > .9 ? 'anima' : 'esqueleto'), resp: 0 });
  });
}

// ---------- Objetos por zona (deterministas + cambios) ----------
const TABLA = {
  1: [['haya', .17, 1], ['roble', .022, 1], ['rama', .04], ['piedraS', .034], ['frambuesas', .016], ['setaS', .012], ['dienteS', .007], ['roca', .008], ['panal', .0016]], 2: [['pino', .22, 1], ['abeto', .1, 1], ['cobre', .0055], ['roca', .013], ['rocaG', .004], ['arandanos', .02], ['setaS', .012], ['setaAzulS', .007], ['cardoS', .014], ['zanahoriaS', .008], ['rama', .02], ['piedraS', .02]],
  3: [['ancestral', .15, 1], ['cardoS', .012], ['naboS', .01], ['setaAzulS', .008], ['roca', .004], ['rama', .012]], 4: [['pinoNieve', .1, 1], ['rocaN', .03], ['plata', .0065], ['obsidiana', .008], ['cebollaS', .005], ['huevoS', .003]], 5: [['abedulO', .04, 1], ['rocaG', .006], ['roca', .006], ['moraS', .014], ['cebadaS', .01], ['linoS', .007], ['rama', .006]]
};
function objetoNatural(w, x, y) {
  const k = idx(x, y); if (w.res[k] || (y >= HS && y < RY)) return null; const t = w.ter[k], b = w.bio[k], s = w.s; if (t === AGUA || t === BAJA || t === CAMINO || t === TIERRA || t === LABRADA || t === VACIO || t === LAVA || t === LAGO || t === GJOLL) return null;
  const cx = x >> 1, cy = y >> 1, r = hash(x, y, s + 11);
  if (hashI(cx, cy, s + 7) % 4 === (x & 1) + (y & 1) * 2) {
    if (t === CIENAGA) return r < .05 ? ['ancestral', 0] : null;
    if (t === ARENA) { if (r < .05) return ['silexS', 0]; if (r < .06) return ['roca', hashI(x, y, 3) % 3]; if (b === 2 && r < .12) return ['estano', hashI(x, y, 3) % 2]; if (r < .13) return ['rama', 0]; return null; }
    if (t === ROCA) return r < .08 ? ['roca', hashI(x, y, 3) % 3] : r < .13 ? ['piedraS', 0] : null;
    const g = .25 + 1.9 * suave((ruido(x / 11, y / 11, s + 23) - .3) * 1.9); let a = 0; for (const [q, p, arb] of TABLA[b] || []) { a += arb ? p * g : p; if (r < a) return [q, hashI(x, y, 3) % (OB[q].v || 1)]; } return null;
  }
  if (t === PASTO) return r < .13 ? ['hierba', hashI(x, y, 3) % 4] : r < .155 ? ['florecita', hashI(x, y, 3) % 4] : r < .163 ? ['mataD', hashI(x, y, 3) % 2] : null; if (t === LLANO) return r < .3 ? ['hierbaP', hashI(x, y, 3) % 4] : null; if (t === BOSQUE) return r < .1 ? ['helecho', hashI(x, y, 3) % 2] : r < .11 ? ['mataD', 0] : null; if (t === BARRO || t === CIENAGA) return r < .08 ? ['junco', hashI(x, y, 3) % 3] : null; return null;
}
function objetoEn(w, x, y) {
  const k = idx(x, y), c = w.camb.get(k); let d;
  if (c) { if (c[1] && G.t > c[1]) w.camb.delete(k); else return c[0] ? { t: c[0], v: 0 } : null; }
  const f = w.fijo.get(k); if (f) return f.v2 && w.est && w.est.b.has(k) ? null : f; if ((d = objetoNatural(w, x, y))) return { t: d[0], v: d[1] }; return null;
}
function hazObj(w, x, y) { const d = objetoEn(w, x, y); if (!d) return null; const D = OB[d.t], k = idx(x, y), fijo = w.fijo.has(k); return { k, t: d.t, D, v: d.v || 0, x: x + .5 + (fijo ? 0 : (hash(x, y, 71) - .5) * .5), y: y + .62 + (fijo ? 0 : (hash(x, y, 72) - .5) * .4), hp: D.hp, d, tiem: 0 }; }
const claveCh = (x, y) => (y >> 4) * 64 + (x >> 4);
function chunk(w, cx, cy) {
  if (cx < 0 || cy < 0 || cx >= W / 16 || cy >= H / 16) return null; const k = cy * 64 + cx; let c = w.chunks.get(k); if (c) { c.uso = G.t; return c; }
  c = { cx, cy, uso: G.t, objs: new Map(), img: null, esp: null }; for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { const o = hazObj(w, cx * 16 + i, cy * 16 + j); if (o) c.objs.set(o.k, o); } w.chunks.set(k, c); return c;
}
const objEn = (x, y) => { if (!enMapa(x, y)) return null; const c = G.w.chunks.get(claveCh(x, y)); return c ? c.objs.get(idx(x, y)) : null; };
function cambiaObj(k, t, resp) { const w = G.w, x = k % W, y = Math.floor(k / W); w.camb.set(k, [t || '', resp ? G.t + resp : 0]); const c = w.chunks.get(claveCh(x, y)); if (c) { const o = hazObj(w, x, y); if (o) c.objs.set(k, o); else c.objs.delete(k); } }
function cambiaTer(x, y, t) { const w = G.w, k = idx(x, y); w.ter[k] = t; w.terCamb.set(k, t); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = w.chunks.get(claveCh(x + i, y + j)); if (c) c.img = null; } }
function limpiaChunks() { const w = G.w; if (w.chunks.size < 60) return; for (const [k, c] of w.chunks) if (G.t - c.uso > 12) w.chunks.delete(k); }

// ---------- Suelo pintado píxel a píxel ----------
const TXP = {
  [AGUA]: ['#173a5a', '#1a4163', '#1e496d', '#235277'], [BAJA]: ['#2d7392', '#34809d', '#3c8da8', '#479ab3'], [ARENA]: ['#c4a970', '#d0b67c', '#dbc48b', '#e7d29d'], [PASTO]: ['#4a8439', '#55913f', '#629f46', '#76b050'], [BOSQUE]: ['#2c5134', '#355e39', '#406c40', '#4f7b48'], [BARRO]: ['#383828', '#444331', '#514e39', '#5f5b43'], [NIEVE]: ['#bccddf', '#d0deea', '#e2ecf4', '#f4f9fc'], [LLANO]: ['#a58a3b', '#b59a45', '#c6ac52', '#d6be64'], [ROCA]: ['#666b73', '#767b83', '#868b92', '#989da2'], [CAMINO]: ['#7d6246', '#8d7152', '#9b8060', '#ab906f'], [LABRADA]: ['#4e3524', '#5c402b', '#6b4c34', '#7a593e'], [LOSA]: ['#33363f', '#3d414b', '#484c56', '#555a64'], [MURO]: ['#0b0a10', '#0e0d14', '#121119', '#16151e'], [CIENAGA]: ['#27352a', '#2e3f31', '#374a39', '#425a44'], [TIERRA]: ['#5b4c3e', '#69594a', '#776656', '#867464'], [VACIO]: ['#07060f', '#090813', '#0c0a19', '#110e22'], [LUZT]: ['#568f6e', '#67a67c', '#7dbd8c', '#a9dba8'], [GRUTA]: ['#3a3038', '#473b42', '#55474c', '#655458'], [HIELOS]: ['#7fb4d2', '#95c6df', '#acd6ea', '#cdeaf6'], [CENIZA]: ['#39393c', '#444547', '#505252', '#5e615e'], [BASAL]: ['#2a2022', '#35282a', '#413132', '#4f3b3a'], [LAVA]: ['#c2330e', '#e0521a', '#f5822a', '#ffc04a'], [LAGO]: ['#4f6fb8', '#6188cc', '#78a3dc', '#9cc4ec'], [GJOLL]: ['#132420', '#193029', '#204036', '#2c5546']
};
const TEX = []; let ALAB = null;
function prepTexturas() {
  const per = (x, y, p, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = suave(x - xi), fy = suave(y - yi), h = (a, b) => hash(((a % p) + p) % p, ((b % p) + p) % p, s); return lerp(lerp(h(xi, yi), h(xi + 1, yi), fx), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), fx), fy); };
  for (const t in TXP) {
    const P = TXP[t].map(col), b = new Uint8Array(4096), s = +t * 13 + 3; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { let v = per(x / 8, y / (t < 2 ? 4 : 8), 8, s) * (t < 2 ? .5 : .24) + per(x / 3.2, y / 3.2, 20, s + 1) * .42 + hash(x, y, s) * .3; if (+t === LABRADA) v = (y % 5) / 5 * .7 + v * .3; b[y * 64 + x] = v < .3 ? 0 : v < .56 ? 1 : v < .76 ? 2 : 3; }
    const vegetal = +t === PASTO || +t === BOSQUE || +t === LLANO || +t === LUZT; if (+t === VACIO) for (let i = 0; i < 20; i++) b[(hashI(i, 1, s) & 63) * 64 + (hashI(i, 2, s) & 63)] = 3; if (vegetal) for (let i = 0; i < 46; i++) { const x = hashI(i, 1, s) & 63, y = hashI(i, 2, s) & 63; b[y * 64 + x] = 3; b[((y + 1) & 63) * 64 + x] = 3; b[((y + 1) & 63) * 64 + ((x + 1) & 63)] = 0; }
    if (+t === ROCA || +t === TIERRA || +t === CAMINO || +t === GRUTA || +t === CENIZA || +t === BASAL) for (let i = 0; i < 30; i++) { const x = hashI(i, 1, s) & 63, y = hashI(i, 2, s) & 63; b[y * 64 + x] = 3; b[y * 64 + ((x + 1) & 63)] = 3; b[((y + 1) & 63) * 64 + x] = 0; b[((y + 1) & 63) * 64 + ((x + 1) & 63)] = 0; }
    TEX[t] = [-.2, -.09, 0, .09].map(d => { const u = new Uint32Array(4096), q = P.map(c => d < 0 ? mezcla(c, col('#15203a'), -d) : mezcla(c, col('#fff3c4'), d)); for (let i = 0; i < 4096; i++) u[i] = q[b[i]]; return u; });
  }
  ALAB = new Int8Array(128 * 128 * 2); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const i = (y * 128 + x) * 2; ALAB[i] = Math.round((per(x / 8, y / 8, 16, 1) - .5) * 15 + (per(x / 3.2, y / 3.2, 40, 3) - .5) * 5); ALAB[i + 1] = Math.round((per(x / 8, y / 8, 16, 2) - .5) * 15 + (per(x / 3.2, y / 3.2, 40, 4) - .5) * 5); }
}
const esAgua = t => LIQ[t] === 1;
const _M = 14, _S = 256 + _M * 2, _tb = new Uint8Array(_S * _S);
function pintaChunk(c) {
  const w = G.w, img = lienzo(256, 256), x2 = img.getContext('2d'), id = x2.createImageData(256, 256), d = new Uint32Array(id.data.buffer), X0 = c.cx * 256, Y0 = c.cy * 256, { ter, ele } = w; let hayAgua = false;
  if (c.cy * 16 >= HS && c.cy * 16 < RY) { pintaCripta(c, d, X0, Y0); x2.putImageData(id, 0, 0); c.img = img; return; }
  const rei = c.cy * 16 >= RY, tope = rei ? H : HS, fuera = rei ? VACIO : AGUA; for (let y = -_M; y < 256 + _M; y++) for (let x = -_M; x < 256 + _M; x++) { const X = X0 + x, Y = Y0 + y, a = ((Y & 127) * 128 + (X & 127)) * 2, tx = (X + ALAB[a]) >> 4, ty = (Y + ALAB[a + 1]) >> 4, t = tx < 0 || ty < 0 || tx >= W || ty >= tope ? fuera : ter[ty * W + tx]; _tb[(y + _M) * _S + x + _M] = t; if (LIQ[t]) hayAgua = true; }
  const E = (x, y) => ele[idx(clamp(x, 0, W - 1), clamp(y, 0, tope - 1))], pend = new Float32Array(18 * 18); for (let j = 0; j < 18; j++) for (let i = 0; i < 18; i++) { const x = c.cx * 16 + i, y = c.cy * 16 + j; pend[j * 18 + i] = (E(x + 1, y + 1) - E(x - 1, y - 1)) * .16 + (ruido(x / 5.3, y / 5.3, 77) - .5) * 1.1; }
  const fa = hayAgua ? new Uint32Array(65536) : null, fb = hayAgua ? new Uint32Array(65536) : null, esp = 0xffe8f0d8 | 0;
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const q = (y + _M) * _S + x + _M, t = _tb[q], ag = LIQ[t]; const fx = x / 16, fy = y / 16, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j; let k = 2;
    if (t === VACIO) { // borde de la isla: se ve la roca colgando sobre el vacío
      let h = 0; for (let n = 1; n <= 13; n++) if (_tb[q - _S * n] !== VACIO) { h = n; break; } const gr = hash((X0 + x) >> 2, 3, 8) * 5; if (h && h < 9 + gr) { const P = CANTIL[rei ? zonaReino(c.cx * 16 + (x >> 4), c.cy * 16 + (y >> 4)) : 6] || CANTIL[6]; d[y * 256 + x] = P[h < 2 ? 3 : h > 6 + gr * .7 ? 0 : hash((X0 + x) >> 1, (Y0 + y) >> 2, 6) > .5 ? 2 : 1]; } else d[y * 256 + x] = TEX[VACIO][2][((Y0 + y) & 63) * 64 + ((X0 + x) & 63)]; continue; }
    if (!ag) { const p = j * 18 + i, z = (pend[p] * (1 - u) + pend[p + 1] * u) * (1 - v) + (pend[p + 18] * (1 - u) + pend[p + 19] * u) * v + (bayer(x, y) - .5) * .9; k = z > 1.1 ? 0 : z > .45 ? 1 : z < -.75 ? 3 : 2; if (LIQ[_tb[q + _S]] || LIQ[_tb[q + _S * 2]] || _tb[q + _S] === VACIO) k = 0; else if (_tb[q - 1] === VACIO || _tb[q + 1] === VACIO || _tb[q - _S] === VACIO) k = 3; }
    else { const tierra = o => { return !LIQ[_tb[q + o]]; }, es2 = t === LAVA ? 0xff8ae8ff | 0 : t === GJOLL ? 0xff8ac89a | 0 : esp; if (tierra(-_S) || tierra(-_S * 2) || tierra(-_S * 3)) k = t === LAVA ? 1 : 0; else if (t !== CIENAGA) { if (tierra(2) || tierra(-2) || tierra(_S * 2)) fa[y * 256 + x] = es2; else if (tierra(5) || tierra(-5) || tierra(_S * 5) || tierra(-_S * 5)) fb[y * 256 + x] = es2; } }
    d[y * 256 + x] = TEX[t][k][((Y0 + y) & 63) * 64 + ((X0 + x) & 63)];
  }
  x2.putImageData(id, 0, 0); c.img = img; c.esp = null;
  if (hayAgua) c.esp = [fa, fb].map(f => { const l = lienzo(256, 256), z = l.getContext('2d'), m = z.createImageData(256, 256); new Uint32Array(m.data.buffer).set(f); z.putImageData(m, 0, 0); return l; });
}
function pintaCripta(c, d, X0, Y0) {
  const { ter, bio } = G.w; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
    const tx = (X0 + x) >> 4, ty = (Y0 + y) >> 4, t = ter[ty * W + tx], ab = ty + 1 < H ? ter[(ty + 1) * W + tx] : MURO, ar = ter[(ty - 1) * W + tx], px = x & 15, py = y & 15; let v;
    if (t === MURO) { if (ab !== MURO) { const f = (py >> 2), jx = (px + (f & 1) * 4) & 7, P = bio[(ty + 1) * W + tx] === 3 ? ['#1b241d', '#2b382c', '#3a4a39', '#4d5f48'] : ['#23252e', '#363a45', '#474c57', '#5c626c']; v = col(P[(py & 3) === 3 || jx === 7 ? 0 : (py & 3) === 0 ? 3 : 1 + (hash((X0 + x + (f & 1) * 4) >> 3, (Y0 + y) >> 2, 5) > .5 ? 1 : 0)]); if (py < 2) v = col('#6d737c'); } else v = TEX[MURO][2][((Y0 + y) & 63) * 64 + ((X0 + x) & 63)]; }
    else if (t === CIENAGA) v = TEX[CIENAGA][ar === MURO && py < 5 ? 0 : 2][((Y0 + y) & 63) * 64 + ((X0 + x) & 63)];
    else { v = TEX[LOSA][ar === MURO && py < 5 ? 0 : 2][((Y0 + y) & 63) * 64 + ((X0 + x) & 63)]; if (px === 15 || py === 15) v = mezcla(v, col('#0b0a10'), .45); else if (px === 0 || py === 0) v = mezcla(v, col('#8b919a'), .13); }
    d[y * 256 + x] = v;
  }
}
const CANTIL = {}; for (const [k, p] of [[6, ['#2a2b4a', '#3d3f68', '#565a8a', '#8f98c4']], [7, ['#1d1519', '#2c2126', '#3f3036', '#6b5157']], [8, ['#27465e', '#3a6480', '#5588a5', '#a5d0e4']], [9, ['#141a18', '#222a27', '#333d38', '#5c6b62']], [10, ['#1a0d0e', '#331615', '#5c211a', '#a8401e']]]) CANTIL[k] = p.map(col);
const COLMAPA = { [AGUA]: '#1a3d5c', [BAJA]: '#3a87a6', [ARENA]: '#dcc58c', [PASTO]: '#6aa64b', [BOSQUE]: '#356040', [BARRO]: '#5c573f', [NIEVE]: '#edf3f8', [LLANO]: '#cdb256', [ROCA]: '#858a91', [CAMINO]: '#a08664', [LABRADA]: '#6b4c34', [CIENAGA]: '#38503f', [TIERRA]: '#7d6b5a', [VACIO]: '#0b0a16', [LUZT]: '#7dbb9f', [GRUTA]: '#6a585e', [HIELOS]: '#a5d4ea', [CENIZA]: '#6a6d6a', [BASAL]: '#54403f', [LAVA]: '#f0702a', [LAGO]: '#86b0e4', [GJOLL]: '#2c5546' };
function pintaMapa(w) {
  const l = lienzo(W, HS), x2 = l.getContext('2d'), id = x2.createImageData(W, HS), d = new Uint32Array(id.data.buffer), C = {}; for (const k in COLMAPA) C[k] = col(COLMAPA[k]);
  for (let y = 0; y < HS; y++) for (let x = 0; x < W; x++) { const i = idx(x, y); let c = C[w.ter[i]] || C[AGUA]; const p = x && y ? w.ele[i] - w.ele[i - W - 1] : 0; if (!esAgua(w.ter[i])) { c = mezcla(c, col(p > 0 ? '#fff8dc' : '#10182a'), Math.min(.28, Math.abs(p) * .05)); if (w.bio[i] === 2 && (x + y * 3) % 5 === 0) c = mezcla(c, col('#12291f'), .5); } d[i] = c; }
  x2.putImageData(id, 0, 0); return l;
}
