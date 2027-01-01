// ---------- Inventario ----------
const UTIL = new Set(['cinturon', 'linterna', 'ojoLodo']);
const esEquipo = t => t === 'arma' || t === 'tool' || t === 'escudo' || t === 'casco' || t === 'pecho' || t === 'piernas' || t === 'capa';
// la ropa vive aparte: 32 espacios de mochila (los 8 primeros, el cinturón) y 4 de equipo
const MOCH = 32, CINTO = 8, ROPA = ['casco', 'pecho', 'piernas', 'capa'], esRopa = s => !!s && ROPA.includes(IT[s.id].t), iRopa = s => MOCH + ROPA.indexOf(IT[s.id].t);
const hueco = () => { const v = G.j.inv; for (let i = CINTO; i < MOCH; i++) if (!v[i]) return i; for (let i = 0; i < CINTO; i++) if (!v[i]) return i; return -1; };
const durMax = s => { const d = IT[s.id].dur; return d ? Math.round(d * (1 + .25 * ((s.q || 1) - 1))) : 0; };
const nuevo = (id, n = 1, q = 1) => { const s = { id, n }; if (IT[id].dur) { s.q = q; s.d = durMax(s); } return s; };
const cuenta = (id, inv = G.j.inv) => { let n = 0; for (const s of inv) if (s && s.id === id) n += s.n; return n; };
const lleva = id => G.j.inv.some(s => s && s.id === id);
// ----- Lo guardado en los cofres de tu casa también cuenta para fabricar y construir -----
const RCOF = 20, COF = { t: 0, k: '', m: {}, j: null };
const cofres = () => { const j = G.j; if (!G.w || enCripta()) return []; return G.w.ofi.filter(s => PZ[s.id].usa === 'cofre' && s.inv && hyp(s.x + .5 - j.x, s.y + .5 - j.y) <= RCOF && !Red.enUso(s)).sort((a, b) => hyp(a.x - j.x, a.y - j.y) - hyp(b.x - j.x, b.y - j.y)); };
function enCofres() { const n = performance.now(); if (COF.j === G.j && n < COF.t) return COF.m; const m = {}; for (const s of cofres()) for (const q of s.inv) if (q && apilable(q)) m[q.id] = (m[q.id] || 0) + q.n; COF.m = m; COF.j = G.j; COF.t = n + 150; COF.k = JSON.stringify(m); return m; }
const apilable = s => IT[s.id].st > 1;
const tengo = id => cuenta(id) + (enCofres()[id] || 0);
// gasta primero lo que llevas encima y después lo de los cofres, del más cercano al más lejano
function gastaMat(id, n) {
  const k = Math.min(n, cuenta(id)); if (k) quitar(id, k); n -= k; if (n > 0) for (const s of cofres()) { const c = Math.min(n, cuenta(id, s.inv)); if (!c || !IT[id] || IT[id].st < 2) continue; quitar(id, c, s.inv); n -= c; s.tie = .15; if (G.vuelos.length < 14) G.vuelos.push({ ic: IT[id].ic, x: s.x + .5, y: s.y + .4, t: -G.vuelos.length * .03 }); if (n <= 0) break; } COF.t = 0; G.j.sucio = 1;
}
// partidas de cuando cabían menos por casilla: junta lo repetido una sola vez
function junta(inv, eq = {}) { const usa = new Set(Object.values(eq)); for (let i = 0; i < inv.length; i++) { const a = inv[i]; if (!a || !apilable(a)) continue; for (let k = i + 1; k < inv.length && a.n < IT[a.id].st; k++) { const b = inv[k]; if (!b || b.id !== a.id || usa.has(b)) continue; const n = Math.min(b.n, IT[a.id].st - a.n); a.n += n; b.n -= n; if (!b.n) inv[k] = null; } } }
function meter(inv, s, max = inv.length) {
  const I = IT[s.id], mia = inv === G.j.inv || inv.mia; if (mia) max = MOCH; if (I.st > 1) for (const o of inv) if (o && o.id === s.id && o.n < I.st) { const k = Math.min(s.n, I.st - o.n); o.n += k; s.n -= k; if (!s.n) return true; }
  // las cosas nuevas van primero a la mochila y el equipo a la barra
  const orden = []; for (let i = 0; i < max; i++) orden.push(i); if (mia && ROPA.includes(I.t)) orden.splice(0, CINTO); else if (mia && !(esEquipo(I.t) || I.t === 'comida' || I.t === 'pocion')) orden.sort((a, b) => (a < 8) - (b < 8) || a - b);
  for (const i of orden) if (!inv[i]) { const k = Math.min(s.n, I.st); inv[i] = Object.assign({}, s, { n: k }); s.n -= k; if (!s.n) return true; } return false;
}
function dar(id, n = 1, o = {}) {
  const s = o.s ? Object.assign({}, o.s) : nuevo(id, n, o.q); const antes = s.n, ok = meter(G.j.inv, s), g = antes - s.n;
  if (g > 0) { const st = G.j.stats; st.rec[id] = (st.rec[id] || 0) + g; if (!o.mudo) UI.recoge(id, g); if (!st.visto[id]) { st.visto[id] = 1; descubre(); } }
  if (s.n > 0) { if (o.suelta !== false) soltar(s, G.j.x, G.j.y); return false; } G.j.sucio = 1; return ok;
}
function quitar(id, n, inv = G.j.inv) { for (let i = inv.length - 1; i >= 0 && n > 0; i--) { const s = inv[i]; if (s && s.id === id) { const k = Math.min(n, s.n); s.n -= k; n -= k; if (!s.n) { if (inv === G.j.inv) desequipa(s); inv[i] = null; } } } G.j.sucio = 1; }
function soltar(s, x, y, vx, vy, mio) { if (!s || !s.n) return; const o = { s: Object.assign({}, s), x, y, z: .5, vx: vx === undefined ? azar(-1.6, 1.6) : vx, vy: vy === undefined ? azar(-1.6, 1.6) : vy, vz: 2.6, t: 0 }; if (mio) { o.mio = 1; o.de = Red.id; } if (Red.rol === 2) Red.sal.push(['s', o]); else G.sueltos.push(o); }
const suelta = (id, n, x, y) => { while (n > 0) { const k = Math.min(n, IT[id].st, n > 6 ? Math.ceil(n / 3) : 1); soltar(nuevo(id, k), x + azar(-.3, .3), y + azar(-.2, .2)); n -= k; } };
const RANURA = { arma: 'arma', tool: 'arma', escudo: 'escudo', casco: 'casco', pecho: 'pecho', piernas: 'piernas', capa: 'capa', flecha: 'flecha' };
const equipado = s => { for (const k in G.j.eq) if (G.j.eq[k] === s) return k; return null; };
function desequipa(s) { const k = equipado(s); if (k) { G.j.eq[k] = null; G.j.aspecto = null; if (k === 'arma') { G.j.tensa = 0; UI.modoObra(); } } }
function sincroRopa() { const j = G.j; ROPA.forEach((k, i) => { const s = j.inv[MOCH + i], v = s && !(s.d <= 0) ? s : null; if (j.eq[k] !== v) { j.eq[k] = v; j.aspecto = null; } }); j.sucio = 1; }
function vestir(s) {
  const j = G.j, i = j.inv.indexOf(s), k = iRopa(s); if (i < 0) return; if (i >= MOCH) { let h = -1; for (let q = CINTO; q < MOCH && h < 0; q++) if (!j.inv[q]) h = q; if (h < 0) { UI.pista('Haz espacio en la mochila primero'); Son.oir('error'); return; } j.inv[h] = s; j.inv[i] = null; }
  else { if (s.d <= 0) { UI.aviso(IT[s.id].n + ' está roto. Repáralo en su estación.'); Son.oir('error'); return; } const v = j.inv[k]; j.inv[k] = s; j.inv[i] = v || null; if (i < CINTO && v) { const h = hueco(); if (h >= CINTO) { j.inv[h] = v; j.inv[i] = null; } } }
  sincroRopa(); calcula(); Son.oir('toque');
}
function equipa(s) {
  const j = G.j, I = IT[s.id], r = RANURA[I.t]; if (!r) return; if (esRopa(s)) { gesto('vestir', .7); return vestir(s); } if (equipado(s)) { desequipa(s); j.sucio = 1; return; }
  if (I.dur && s.d <= 0) { UI.aviso(I.n + ' está roto. Repáralo en su estación.'); Son.oir('error'); return; }
  if (I.dos) j.eq.escudo = null; if (r === 'escudo' && j.eq.arma && IT[j.eq.arma.id].dos) j.eq.arma = null; j.eq[r] = s; j.aspecto = null; j.tensa = 0; j.pesca = null; j.sucio = 1; Son.oir('toque'); if (r !== 'flecha') gesto('sacar', .34); if (r === 'arma') UI.modoObra();
}
function gasta(s, n = 1) { if (!s || s.d === undefined || (G.j.poder === 'oro' && G.j.poderT > 0)) return; s.d -= n; G.j.sucio = 1; if (s.d <= 0) { s.d = 0; UI.aviso(IT[s.id].n + ' se rompió'); Son.oir('romper'); desequipa(s); } }
// una acción con su animación (no corta un golpe ni otra acción recién empezada)
function gesto(k, d, ic) { const j = G.j; if (!j || G.demo || j.barco || j.nada || j.durm || j.fra || j.vida <= 0 || j.gesto && j.gesto.k !== k && j.gesto.t < j.gesto.d * .5) return; j.gesto = { k, t: 0, d, ic }; }
function usarItem(s) {
  const j = G.j, I = IT[s.id]; if (!s) return;
  if (I.t === 'comida') return comer(s); if (I.t === 'pocion') return beber(s); if (RANURA[I.t]) return equipa(s);
}
function comer(s) {
  const j = G.j, I = IT[s.id], y = j.com.find(c => c.id === s.id); if (y && y.t > I.s * .5) { UI.aviso('Todavía te dura ' + I.n.toLowerCase()); return; }
  if (!y && j.com.length >= 3) { const v = j.com.filter(c => c.t < IT[c.id].s * .5).sort((a, b) => a.t - b.t)[0]; if (!v) { UI.aviso('Estás lleno. Espera a que baje una comida.'); Son.oir('error'); return; } j.com.splice(j.com.indexOf(v), 1); }
  if (y) y.t = I.s; else j.com.push({ id: s.id, t: I.s }); if (!j.stats.comido[s.id]) { j.stats.comido[s.id] = 1; j.stats.comidas++; } j.gesto = { k: 'comer', t: 0, d: .75, ic: I.ic }; quitar(s.id, 1); Son.oir('comer'); calcula(); j.vida = Math.min(j.vidaM, j.vida + I.v * .4);
}
function beber(s) { const j = G.j, I = IT[s.id]; if (j.ef.saciado > 0) { UI.aviso('Espera ' + Math.ceil(j.ef.saciado) + ' s para beber otro hidromiel'); return; } if (I.cura) { j.vida = Math.min(j.vidaM, j.vida + I.cura); num(j.x, j.y - 1.6, '+' + I.cura, '#8dff8a'); } if (I.ag) j.ag = Math.min(j.agM, j.ag + I.ag); if (I.ef) { j.ef[I.ef] = I.dur; if (I.ef === 'rVeneno') j.veneno = 0; } else j.ef.saciado = 60; j.gesto = { k: 'beber', t: 0, d: .8, ic: I.ic }; quitar(s.id, 1); Son.oir('beber'); }

// ---------- Jugador ----------
function nuevoJugador(nombre, pelo, piel, barba) {
  return { nombre, pelo, piel, barba, x: W / 2 + .5, y: W / 2 + 1.5, r: .3, dir: 0, ang: Math.PI / 2, vx: 0, vy: 0, f: 0, vida: 25, vidaM: 25, ag: 75, agM: 75, inv: new Array(36).fill(null), eq: { arma: null, escudo: null, casco: null, pecho: null, piernas: null, capa: null, flecha: null }, com: [], ef: {}, hab: {}, mojado: 0, veneno: 0, fuego: 0, frio: 0, casa: null, atk: null, rueda: null, inv0: 0, tensa: 0, combo: 0, tCombo: 0, bloq: false, tBloq: 9, sig: false, dAg: 0, quieto: 0, confort: 0, poder: null, poderT: 0, poderC: 0, barco: null, tPulso: 0, stats: { andado: 0, rec: {}, hecho: {}, puesto: {}, comido: {}, visto: {}, nue: {}, arboles: 0, comidas: 0, descanso: 0, fras: 3, runas: 0, jefes: {}, caza: {}, mini: {}, reliq: {}, run: {}, cof: {}, mis: {}, como: {}, viajes: 0, domados: 0, poder: 0, muertes: 0, muertos: 0 }, meta: 0 };
}
const hab = h => (G.j.hab[h] || [0])[0];
function subir(h, x) {
  const j = G.j, s = j.hab[h] || (j.hab[h] = [0, 0]); if (s[0] >= 100) return; s[1] += x * 1.6 * (j.ef.descansado > 0 ? 1.5 : 1); const nec = Math.pow(s[0] + 1, 1.5) * .5 + .5;
  if (s[1] >= nec) { s[1] -= nec; s[0]++; j.sucio = 1; if (s[0] < 6 || s[0] % 5 === 0) { UI.aviso(HAB[h] + ' sube a ' + s[0]); Son.oir('nivel'); } }
}
function calcula() {
  const j = G.j; let v = 25, a = 75; for (const c of j.com) { const I = IT[c.id], k = Math.pow(clamp(c.t / I.s, 0, 1), .3); v += I.v * k; a += I.a * k; } j.vidaM = Math.round(v); j.agM = Math.round(a); j.vida = Math.min(j.vida, j.vidaM); j.ag = Math.min(j.ag, j.agM);
  let ar = 0; for (const k of ['casco', 'pecho', 'piernas', 'capa']) { const s = j.eq[k]; if (s) ar += IT[s.id].ar + (IT[s.id].ar > 1 ? 2 : 1) * ((s.q || 1) - 1); } j.arm = ar + (reliq('garm') ? 20 : 0) + (conSet('r7') >= 3 ? 20 : 0);
}
const conSet = n => ['casco', 'pecho', 'piernas', 'capa'].filter(k => G.j.eq[k] && IT[G.j.eq[k].id].set === n).length;
const resFrio = () => { const j = G.j; return j.ef.rFrio > 0 || reliq('bergel') || (j.poder === 'viento' && j.poderT > 0) || ['pecho', 'capa'].some(k => j.eq[k] && IT[j.eq[k].id].rFrio); };
const resCalor = () => { const j = G.j; return j.ef.rFuego > 0 || ['pecho', 'capa'].some(k => j.eq[k] && IT[j.eq[k].id].rCalor); };
const esNoche = () => { const h = hora(); return h < .23 || h > .78; };
const hora = () => G.horaI != null ? G.horaI : (G.t / DIA + .3) % 1;
const DIA = 840;
const enCripta = (y = G.j.y) => y >= HS && y < RY;
const biomaEn = (x, y) => { x |= 0; y |= 0; return enMapa(x, y) ? G.w.bio[idx(x, y)] : 0; };
const terEn = (x, y) => { x = Math.floor(x); y = Math.floor(y); return enMapa(x, y) ? G.w.ter[idx(x, y)] : AGUA; };
const estEn = (c, x, y) => G.w.est[c].get(idx(Math.floor(x), Math.floor(y)));

function solido(tx, ty, e) {
  if (!enMapa(tx, ty)) return true; const k = idx(tx, ty), t = G.w.ter[k]; if (t === MURO || bloqueado(k)) return true; if (e.D && e.D.vuela) return false; if (t === VACIO) return true;
  const b = G.w.est.b.get(k); if (b) { const P = PZ[b.id]; if (P.sol && !b.ab) return true; }
  if (e.esBarco || (e.D && e.D.mar)) return t !== AGUA && t !== BAJA; if (e.D && (t === AGUA || (t === LAVA && !(e.D.res && e.D.res.f === 0)))) return true; return false;
}
function mover(e, dx, dy) {
  const r = Math.min(e.r, .34), ry = r * .6; let choca = false; const libre = (x, y) => !solido(Math.floor(x - r), Math.floor(y - ry), e) && !solido(Math.floor(x + r), Math.floor(y - ry), e) && !solido(Math.floor(x - r), Math.floor(y + .1), e) && !solido(Math.floor(x + r), Math.floor(y + .1), e);
  const dentro = !libre(e.x, e.y);
  if (dx) { if (dentro || libre(e.x + dx, e.y)) e.x += dx; else choca = true; } if (dy) { if (dentro || libre(e.x, e.y + dy)) e.y += dy; else choca = true; }
  if (!(e.D && e.D.vuela) && !e.esBarco) for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const o = objEn(Math.floor(e.x) + i, Math.floor(e.y) + j); if (!o || !o.D.r) continue; const R = o.D.r + e.r * .6, ax = e.x - o.x, ay = (e.y - o.y) * 1.35, d = hyp(ax, ay); if (d < R) { const n = d || .01, px = ax / n * (R - d), py = ay / n * (R - d) / 1.35; if (libre(e.x + px, e.y)) e.x += px; if (libre(e.x, e.y + py)) e.y += py; choca = true; } }
  e.x = clamp(e.x, 1, W - 1); e.y = clamp(e.y, 1, H - 1); return choca;
}
const gastaAg = (n) => { const j = G.j; j.ag = Math.max(0, j.ag - n); j.dAg = .75; };
function num(x, y, t, c = '#fff', g) { Red.cos(['n', r2(x), r2(y), String(t), c, g ? 1 : 0], x, y); G.nums.push({ x: x + azar(-.2, .2), y, t: String(t), c, v: 0, g }); if (G.nums.length > 40) G.nums.shift(); }
function chispa(x, y, n, c, o = {}) { if (Red.fx) Red.cos(['c', r2(x), r2(y), Math.round(n), c, o], x, y); for (let i = 0; i < n && G.part.length < 420; i++) { const a = azar(TAU), v = azar(.4, 1) * (o.v || 2.5); G.part.push({ x: x + azar(-.2, .2) * (o.a || 1), y: y + azar(-.2, .2) * (o.a || 1), z: o.z === undefined ? .5 : o.z, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6, vz: azar(.5, 1) * (o.vz === undefined ? 3 : o.vz), g: o.g === undefined ? 9 : o.g, t: azar(.6, 1) * (o.t || .6), c: Array.isArray(c) ? elige(c) : c, s: o.s || 1, l: o.l }); } }

const TA = { cuchillo: { t: .28, al: 1.25, ar: 1, ag: 5, k: .5 }, espada: { t: .42, al: 1.75, ar: 1.25, ag: 8, k: 1 }, hacha: { t: .5, al: 1.6, ar: 1.1, ag: 9, k: 1.1 }, maza: { t: .52, al: 1.6, ar: 1.15, ag: 9, k: 1.8 }, lanza: { t: .44, al: 2.35, ar: .5, ag: 8, k: .9 }, pico: { t: .6, al: 1.6, ar: .8, ag: 9, k: .7 }, puno: { t: .32, al: 1.1, ar: 1, ag: 5, k: 1 }, dos: { t: .85, al: 2.4, ar: 1.7, ag: 16, k: 2 } };
const armaJ = () => { const s = G.j.eq.arma; return s ? IT[s.id] : null; };
const claseArma = I => !I ? 'puno' : I.dos && I.sk !== 'arco' ? 'dos' : I.sk || 'puno';
const enemigos = () => G.ents.filter(e => !e.dom && e.hp > 0);
function apunta(al, preferObj) {
  // ayuda de puntería: gira hacia el blanco más cercano al frente
  const j = G.j; if (Ent.apx || Ent.apy) return Math.atan2(Ent.apy, Ent.apx); let m = null, md = 1e9; const f = Ent.mx || Ent.my ? Math.atan2(Ent.my, Ent.mx) : j.ang;
  for (const e of G.ents) { if (e.dom || e.hp <= 0) continue; const d = hyp(e.x - j.x, e.y - j.y) - e.r, a = Math.abs(difAng(Math.atan2(e.y - j.y, e.x - j.x), f)); if (d > al + 1.3) continue; const p = d + a * .9; if (p < md) { md = p; m = e; } }
  if (m) return Math.atan2(m.y - .2 - j.y, m.x - j.x); if (preferObj) { const o = objAtacable(al + .5, f); if (o) return Math.atan2(o.y - .1 - j.y, o.x - j.x); } return f;
}
function objAtacable(al, f) {
  const j = G.j, I = armaJ(); let m = null, md = 1e9; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const o = objEn(Math.floor(j.x) + x, Math.floor(j.y) + y); if (!o || !(o.D.her === 'tala' || o.D.her === 'mina')) continue; const d = hyp(o.x - j.x, o.y - j.y) - o.D.r; if (d > al) continue; const a = Math.abs(difAng(Math.atan2(o.y - j.y, o.x - j.x), f)); const ap = I && ((o.D.her === 'tala' && I.tala) || (o.D.her === 'mina' && I.mina)); const p = d + a * .8 - (ap ? 1.5 : 0); if (a < 2.2 && p < md) { md = p; m = o; } } return m;
}
function atacar(esp) {
  const j = G.j; if (j.atk || j.rueda || j.barco || j.atur > 0 || j.fra) return; const I = armaJ();
  if (I && I.modo === 'pescar') { if (!esp) pescar(); return; } if (I && I.modo) { if (!esp) Obra.colocar(); return; } if (I && I.sk === 'arco') return;
  const cl = claseArma(I), A = TA[cl]; let ag = A.ag * (esp ? 2 : 1) * (1 - hab(I ? I.sk : 'puno') * .0033); if (j.ag < ag * .5) { UI.pulsoAg(); return; } gastaAg(ag); j.quieto = 0;
  if (esp && cl === 'lanza') { const a = apunta(9), s = j.eq.arma, dm = danoArma(1.6); j.ang = a; j.atk = { t: 0, d: .3, a, cl, lanzada: 1, hecho: 1 }; if (I.vuelve) { lanzaJ({ x: j.x, y: j.y - .5, vx: Math.cos(a) * 17, vy: Math.sin(a) * 17, dm: danoArma(1.7), de: 'j', t: .7, sk: 'lanza', icV: I.ic, rot: a, k: 1.6 }); gasta(s, 2); Son.oir('arco'); return; } lanzaJ({ x: j.x, y: j.y - .5, vx: Math.cos(a) * 14, vy: Math.sin(a) * 14, dm, de: 'j', t: .75, sk: 'lanza', ic: s, rot: a, k: 1.5 }); const i = j.inv.indexOf(s); desequipa(s); j.inv[i] = null; j.sucio = 1; Son.oir('arco'); return; }
  if (j.tCombo <= 0 || esp) j.combo = 0; const a = apunta(A.al, true); j.ang = a; j.dir = dirDe(a); j.atk = { t: 0, d: A.t * (esp ? 1.35 : 1), a, cl, esp, c: j.combo, hecho: 0 }; Son.oir('tajo');
  const em = esp ? 3 : 1.6; j.kx = Math.cos(a) * em; j.ky = Math.sin(a) * em; if (!esp) { j.combo = (j.combo + 1) % 3; j.tCombo = A.t + .55; }
}
function danoArma(mult = 1) {
  const j = G.j, s = j.eq.arma, I = s ? IT[s.id] : null, sk = I ? I.sk : 'puno', dm = {}; const b = I ? I.dm : { g: 5 + hab('puno') * .25 }; const k = mult * (.9 + hab(sk) * .008 + Math.random() * .2) * (j.poder === 'brasa' && j.poderT > 0 ? 1.4 : 1) * (j.poder === 'ragna' && j.poderT > 0 ? 1.8 : 1) * (reliq('hati') ? 1.08 : 1) * (lleva('cinturon') ? 1.1 : 1); for (const t in b) dm[t] = (b[t] + (s && s.q > 1 ? 4 * (s.q - 1) : 0)) * k; if (j.poder === 'brasa' && j.poderT > 0) dm.f = (dm.f || 0) + 14; if (reliq('sinmara')) { let t = 0; for (const q in dm) t += dm[q]; dm.f = (dm.f || 0) + 10 + t * .12; } return dm;
}
function golpea() {
  const j = G.j, A = j.atk, T0 = TA[A.cl], I = armaJ(), s = j.eq.arma; let al = T0.al, ar = T0.ar, m = A.c === 2 ? 1.5 : 1, k = T0.k * (A.c === 2 ? 1.6 : 1); if (A.esp) { m = 2.2; k *= 1.8; if (A.cl === 'espada') { al += .7; ar = .45; m = 2.6; } else if (A.cl === 'hacha' || A.cl === 'dos') { ar = Math.PI; m = 1.5; al += .2; } else if (A.cl === 'maza') { ar = Math.PI; m = 1.9; al += .6; chispa(j.x + Math.cos(A.a), j.y + Math.sin(A.a), 16, ['#8a7a63', '#b8a88c'], { v: 5, z: 0 }); G.temb = .25; Son.oir('romper'); } else if (A.cl === 'cuchillo') { m = 3; } }
  let dio = 0; for (const e of G.ents) { if (e.hp <= 0 || (e.dom && !(I && I.sk === 'cuchillo'))) continue; const dx = e.x - j.x, dy = e.y - .1 - j.y, d = hyp(dx, dy) - e.r; if (d > al || (d > .15 && Math.abs(difAng(Math.atan2(dy, dx), A.a)) > ar)) continue; if (!e.alerta && !e.jefe && !e.dom) { const b = ((I && I.esp) || 3) * (j.poder === 'velo' && j.poderT > 0 ? 2 : 1); herir(e, danoArma(m * b), { k, de: 'j', sk: I ? I.sk : 'puno', sig: 1 }); subir('sigilo', 2); } else herir(e, danoArma(critico(e, m)), { k, de: 'j', sk: I ? I.sk : 'puno', lento: I && I.lento }); dio++; }
  if (dio && I && I.rayo) { const m = G.ents.filter(e => !e.dom && hyp(e.x - j.x, e.y - j.y) < al + e.r + .6)[0]; if (m) encadena(m, 3); } if (dio && j.poder === 'ragna' && j.poderT > 0) zona({ x: j.x + Math.cos(A.a) * 1.3, y: j.y + Math.sin(A.a) * 1.3, r: 1.6, d: .01, ef: 'fuego', amigo: 1 }); if (dio) { gasta(s); subir(I ? I.sk : 'puno', 1.1); j.para = .05; }
  const o = objAtacable(al, A.a); if (o && !dio) { pegaObj(o, I, s, A, m); }
  // estructuras propias: se golpean solo si no hay otra cosa y con arma pesada
}
function pegaObj(o, I, s, A, m) {
  const D = o.D, j = G.j, tala = D.her === 'tala'; let p = tala ? (I && I.tala) || 0 : (I && I.mina) || 0; o.tiem = .22; const nv = tala ? (I && I.tt) : (I && I.mt);
  if (!p) { if (tala && D.hp <= 60 && !I) p = 3; else { UI.pista(tala ? 'Para esto necesitas un hacha' : 'Para esto necesitas un pico'); Son.oir('bloqueo'); chispa(o.x, o.y - .4, 3, '#ddd'); return; } }
  if ((nv || 0) < D.tt) { UI.pista('Tu herramienta es demasiado blanda para esto'); Son.oir('bloqueo'); chispa(o.x, o.y - .4, 4, '#fff3c4'); return; }
  const q = 1 + .12 * ((s && s.q || 1) - 1), cort = j.poder === 'corteza' && j.poderT > 0 ? 2 : 1; const d = p * q * m * cort * (1 + hab(tala ? 'tala' : 'pico') * .012) * azar(.9, 1.1); hiereObj(o, d, A.a); num(o.x, o.y - 1.3, Math.round(d), '#f3e6c4'); gasta(s); subir(tala ? 'tala' : 'pico', .8);
  if (tala) { Son.oir('talar'); chispa(o.x, o.y - .3, 7, PAL.madera.slice(2), { z: .8 }); if (D.arbol) for (let i = 0; i < 4; i++) G.part.push({ x: o.x + azar(-1, 1), y: o.y, z: azar(1.5, 3), vx: azar(-.5, .5), vy: 0, vz: 0, g: 1.2, t: 1.6, c: elige(D.s === 'abedulO' ? PAL.hojaA.slice(2) : PAL.hoja.slice(1)), s: 1 }); } else { Son.oir('minar'); chispa(o.x, o.y - .3, 8, [...PAL.piedra.slice(2), '#ffe9a8'], { z: .6 }); }
  if (o.hp <= 0) { if (Red.rol !== 2) rompeObj(o, A.a); } else if (D.her === 'mina' && D.dr.length && Math.random() < .3) { const q = D.dr[0]; suelta(q[0], 1, o.x + Math.cos(A.a + Math.PI) * D.r, o.y + .3); }
}
function hiereObj(o, d, a) { o.hp -= d; o.tiem = .22; if (Red.rol === 2) Red.sal.push(['oh', o.k, Math.round(d * 10) / 10, r2(a)]); else Red.emite(['oH', o.k, Math.round(o.hp)], o.x, o.y); }
function rompeObj(o, a) {
  const D = o.D, j = G.j; Red.emite(['or', o.k, r2(a)], o.x, o.y); if (D.arbol) { Red.a(j, ['st', 'arboles']); j.stats.arboles++; G.caidos.push({ o, t: 0, a: Math.cos(a) >= 0 ? 1 : -1, img: sprObj(D.s, o.v), dr: D.dr }); cambiaObj(o.k, 'tocon'); Son.oir('arbol'); vibrar(20); return; }
  for (const [id, a0, b, pr] of D.dr) { const n = entero(a0, b); if (n && (pr === undefined || Math.random() < pr)) suelta(id, n, o.x, o.y); } chispa(o.x, o.y - .3, 18, D.her === 'tala' ? PAL.madera : PAL.piedra, { v: 4 }); Son.oir('romper'); cambiaObj(o.k, '');
}
function recogeObj(o) { const D = o.D; for (const [id, a, b] of D.dr) { const n = entero(a, b); if (n) dar(id, n); } if (o.t === 'panal') { chispa(o.x, o.y - .5, 10, PAL.ambar); danarJ({ v: 6 }, null); UI.aviso('Las abejas silvestres te pican'); } Son.oir('recoger'); o.D.queda ? cambiaObj(o.k, o.D.queda === 'mata' ? 'mataD' : '', D.resp) : cambiaObj(o.k, '', D.resp); { const n = objEn(Math.floor(o.x), Math.floor(o.y)); if (n) n.tiem = .28; G.j.gesto = { k: 'coger', t: 0, d: .26 }; const q = D.dr[0]; if (q) G.vuelos.push({ ic: IT[q[0]].ic, x: o.x, y: o.y, t: 0 }); } if (o.t === 'nucleoS') chispa(o.x, o.y - .6, 14, PAL.fuego, { l: 1 }); }

function lanzaJ(p) { G.proy.push(p); if (Red.on) { const q = Object.assign({}, p, { vis: 1, x: r2(p.x), y: r2(p.y), vx: r2(p.vx), vy: r2(p.vy), rot: r2(p.rot) }); delete q.dm; if (p.ic) q.ic = { id: p.ic.id, n: 1 }; Red.mut(['pv', q]); } }
function disparar() {
  const j = G.j, I = armaJ(), k = j.tensa; j.tensa = 0; if (!I || I.sk !== 'arco' || k < .18) return; let fl = j.eq.flecha; if (!fl || !j.inv.includes(fl)) fl = j.inv.find(s => s && IT[s.id].t === 'flecha'); if (!fl) { UI.pista('No tienes flechas'); Son.oir('error'); return; } j.eq.flecha = fl;
  const a = j.ang, F = IT[fl.id], dm = danoArma(.3 + .7 * k); for (const t in F.dm) dm[t] = (dm[t] || 0) + F.dm[t] * (.4 + .6 * k); const v = 9 + 9 * k, dis = (1 - k) * .12; for (let i = 0; i < (I.multi || 1); i++) { const aa = a + azar(-dis, dis) + (I.multi ? (i - 1) * .14 : 0); lanzaJ({ x: j.x + Math.cos(a) * .4, y: j.y - .55 + Math.sin(a) * .3, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, dm: Object.assign({}, dm), de: 'j', t: .85, sk: 'arco', fl: fl.id, rot: aa, k: .8, gratis: i !== 0 }); } quitar(fl.id, 1); gasta(j.eq.arma); Son.oir('arco'); j.quieto = 0;
}
function rodar() { const j = G.j; if ((j.atk && j.atk.t < j.atk.d * .62) || j.fra || (j.rueda && j.rueda.t > .2) || j.atur > 0) { j.bufR = .35; if (!j.rueda) return; } if (j.rueda || j.barco || j.atur > 0 || j.nada) return; const c = 14 * (reliq('aguila') ? .67 : 1) * (j.poder === 'alas' && j.poderT > 0 ? 0 : 1) * (j.poder === 'embestida' && j.poderT > 0 ? .4 : 1) * (1 - hab('rodar') * .005); if (j.ag < c * .6) { UI.pulsoAg(); return; } gastaAg(c); const a = Ent.mx || Ent.my ? Math.atan2(Ent.my, Ent.mx) : j.ang; j.rueda = { t: 0, a }; j.atk = null; j.tensa = 0; j.quieto = 0; Son.oir('rodar'); subir('rodar', .4); chispa(j.x, j.y, 5, '#b8a88c', { z: 0, v: 1.5 }); }
function usarPoder() { const j = G.j; if (!j.poder) return; if (j.poderC > 0) { UI.aviso('El poder vuelve en ' + UI.reloj(j.poderC)); return; } j.poderT = 180; j.poderC = 720; gesto('poder', 1.1); Son.oir('cuerno'); chispa(j.x, j.y - .5, 40, ['#8affe0', '#fff3c4', '#ffcf4a'], { v: 4, l: 1, t: 1.2 }); UI.titular(PODER[j.poder].n, PODER[j.poder].d); }
function pescar() {
  const j = G.j; if (j.pesca) { const p = j.pesca; j.pesca = null; if (p.pica > 0) { const n = Math.random() < .15 + hab('pesca') * .004 ? 2 : 1; dar('pescado', n); subir('pesca', 5); Son.oir('agua'); chispa(p.x, p.y, 12, PAL.agua.slice(2), { v: 3 }); gasta(j.eq.arma, 2); if (Math.random() < .08) dar('ambar', 1); } else UI.pista('Recogiste el sedal'); return; }
  for (const d of [3.4, 2.6, 1.8]) { const a = apunta(0), x = j.x + Math.cos(a) * d, y = j.y + Math.sin(a) * d, t = terEn(x, y); if (t === AGUA || t === BAJA) { if (j.ag < 10) { UI.pulsoAg(); return; } gastaAg(8); j.ang = a; j.pesca = { x, y, t: azar(3, 9) * (1 - hab('pesca') * .004), pica: 0 }; Son.oir('agua'); return; } } UI.pista('Mira hacia el agua para lanzar el sedal');
}

function bloqueoJ() { const j = G.j, s = j.eq.escudo; if (s) { const I = IT[s.id]; return { p: (I.bl + 4 * ((s.q || 1) - 1)) * (1 + hab('bloqueo') * .006), par: I.par, s }; } const I = armaJ(); return { p: (I && I.dm ? 7 : 2) * (1 + hab('bloqueo') * .006), par: 1.6, s: j.eq.arma }; }
function parar(e, s0) { if (Red.rol === 2) { Red.sal.push(['par', e.id, r2(s0)]); if (!e.jefe) { e.aturd = 2; e.aq = null; } return; } if (e.jefe) { e.atq += e.hpM * .08; e.tAtq = G.t; } else { e.aturd = 2; e.crit = 0; cortaAtq(e); } empuja(e, s0, 4); }
function danarJ(dm, src, o = {}) {
  const j = G.j; if (j.rem) { const b = {}; for (const k in dm) b[k] = Math.round(dm[k] * 10) / 10; Red.a(j, ['d', b, src ? src.id || 0 : 0, o, src ? r2(src.x) : 0, src ? r2(src.y) : 0]); return; } if (j.vida <= 0 || G.modo !== 'juego') return; if (j.rueda && j.rueda.t < .34 && !o.fijo) { if (!j.rueda.ok) { j.rueda.ok = 1; j.ag = Math.min(j.agM, j.ag + 16); j.dAg = 0; num(j.x, j.y - 1.6, 'Esquivado', '#bfe8ff'); subir('rodar', 1); } return; } if (j.inv0 > 0 && !o.fijo) return;
  let f = (dm.c || 0) + (dm.g || 0) + (dm.p || 0); const el = Object.assign({}, dm); const s0 = src ? Math.atan2(src.y - j.y, src.x - j.x) : 0; j.quieto = 0; if (j.durm) j.durm = null;
  if (f > 0 && src && j.bloq && Math.abs(difAng(s0, j.ang)) < 1.5) {
    const B = bloqueoJ(), par = j.tBloq < .24, p = par ? (o.proy ? B.p * B.par * 2 : 1e9) : B.p * 1.5, c = par ? 4 : 8 + Math.min(38, f / j.vidaM * 42); gastaAg(c); gasta(B.s); subir('bloqueo', par ? 2 : 1); const q = Math.min(f, p); f -= q; chispa(j.x + Math.cos(s0) * .5, j.y - .5, par ? 14 : 6, ['#fff', '#ffe9a8'], { v: 4, l: par });
    if (par && src.D && !o.proy) { num(j.x, j.y - 1.7, '¡Parada!', '#ffe36b', 1); Son.oir('parada'); vibrar(30); j.ag = Math.min(j.agM, j.ag + 14); parar(src, s0); } else { Son.oir('bloqueo'); num(j.x, j.y - 1.6, 'Bloqueo', '#d9e4ea'); } if (f <= 0) { el.f = el.h = el.v = el.l = el.r = 0; } if (j.ag <= 0 && !par) { j.atur = .9; num(j.x, j.y - 1.9, 'Guardia rota', '#ffb35c'); }
  }
  const ar = j.arm * (j.lodo ? 1.2 : 1); if (f > 0) f = ar < f / 2 ? f - ar : f * f / Math.max(.01, 4 * ar); if (j.poder === 'lodo' && j.poderT > 0) f *= .5;
  if (el.l) f += el.l * .55; if (el.r) { f += el.r * .5; j.atur = Math.max(j.atur || 0, .2); } if (el.f) { if (j.ef.rFuego > 0) el.f *= .4; j.fuego = Math.max(j.fuego, el.f * .5); f += el.f * .5; } if (el.h) { const r = resFrio() ? .5 : 1; f += el.h * r * .7; j.lento = 3 * r; } if (el.v && !(j.ef.rVeneno > 0 && Math.random() < .75)) { j.veneno = Math.max(j.veneno, el.v * (j.ef.rVeneno > 0 ? .3 : 1)); }
  if (f > 0) { f = Math.max(1, Math.round(f)); j.vida -= f; j.inv0 = .5; num(j.x, j.y - 1.5, f, '#ff6a5a', f > j.vidaM * .3); if (j.fra && !j.fra.ok) { j.fra = null; j.gesto = null; } Son.oir('herido'); G.dolor = .35; G.temb = Math.max(G.temb || 0, Math.min(.35, f / j.vidaM)); vibrar(35); chispa(j.x, j.y - .5, 6, ['#c4252e', '#8e1622']); if (src) { j.kx = -Math.cos(s0) * 5; j.ky = -Math.sin(s0) * 5; } for (const k of ['casco', 'pecho', 'piernas']) if (j.eq[k]) gasta(j.eq[k], .5); if (f > j.vidaM * .45) j.atur = Math.max(j.atur || 0, .35); }
  if (o.emp) { j.kx += o.emp[0]; j.ky += o.emp[1]; } j.causa = src && src.D ? src.D.n : o.causa || j.causa; if (j.vida <= 0) morir();
}
function empuja(e, a, k) { if (e.jefe) k *= .1; else k /= Math.max(1, e.r * 1.7); e.kx = (e.kx || 0) - Math.cos(a) * -k; e.ky = (e.ky || 0) - Math.sin(a) * -k; }
function morir() {
  const j = G.j; if (reliq('bryn') && !(j.stats.brynT > G.t)) { j.stats.brynT = G.t + DIA; j.vida = Math.round(j.vidaM * .4); j.veneno = j.fuego = 0; j.inv0 = 2.4; G.lenta = .5; chispa(j.x, j.y - .6, 46, PAL.luz, { l: 1, v: 5, t: 1.3 }); Son.oir('logro'); UI.titular('El ala de Brynhild te levanta', 'No volverá a hacerlo hasta mañana.'); return; } j.vida = 0; j.tCae = G.t; j.nada0 = j.nada; G.modo = 'muerto'; j.stats.muertes++; Son.oir('muerte'); j.reto = G.jefe && G.jefe.hp > 0 && G.reto && hyp(G.jefe.x - j.x, G.jefe.y - j.y) < 30 ? G.reto : null; j.fra = null; j.barco = null; j.tensa = 0; j.pesca = null; j.sucio = 1; if (!Red.on) for (const e of G.ents) if (e.jefe) { e.hp = Math.min(e.hpM, e.hp + e.hpM * .3); }
  setTimeout(() => { if (G.modo === 'muerto' && G.j === j) UI.muerte(); }, Red.on ? 1100 : 2200);
}
function revivir(al) {
  const j = G.j, c = al && j.reto ? [j.reto.x - .5, j.reto.y + 2.9] : j.casa && estEn('b', j.casa[0], j.casa[1]) && PZ[estEn('b', j.casa[0], j.casa[1]).id].usa === 'cama' ? j.casa : [W / 2, W / 2 + 1]; j.x = c[0] + .5; j.y = c[1] + 1.2; j.stats.fras = maxFras(); j.fra = null; j.bufR = 0; j.ef = {}; j.veneno = j.fuego = j.mojado = 0; j.atur = 0; j.atk = j.rueda = null; calcula(); j.vida = j.vidaM; j.ag = j.agM; j.inv0 = 5; G.modo = 'juego'; if (!Red.on) { G.ents = G.ents.filter(e => e.dom); G.jefe = null; } if (!cuenta('antorcha')) dar('antorcha', 1, { mudo: 1 }); camaraYa(); guardar(true);
}
const diaN = () => Math.floor(G.t / DIA + .3) + 1;
const dirDe = a => { const c = Math.cos(a), s = Math.sin(a); return Math.abs(c) > Math.abs(s) * .9 ? (c > 0 ? 2 : 3) : s > 0 ? 0 : 1; };

function pasoJugador(dt) {
  const j = G.j, w = G.w; for (const k in j.ef) if (j.ef[k] > 0) { j.ef[k] -= dt; if (j.ef[k] <= 0) { delete j.ef[k]; j.sucio = 1; } }
  j.inv0 -= dt; j.atur = Math.max(0, (j.atur || 0) - dt); j.tCombo -= dt; j.dAg -= dt; j.lento = Math.max(0, (j.lento || 0) - dt); j.poderT = Math.max(0, j.poderT - dt); j.poderC = Math.max(0, j.poderC - dt); if (j.para > 0) { j.para -= dt; return; }
  pasoFrasco(dt); if (j.bufR > 0) { j.bufR -= dt; if (!j.rueda && !(j.atk && j.atk.t < j.atk.d * .62) && !j.fra && !(j.atur > 0)) { j.bufR = 0; rodar(); } } for (let i = j.com.length - 1; i >= 0; i--) { j.com[i].t -= dt; if (j.com[i].t <= 0) { UI.aviso('Se te pasó el efecto de ' + IT[j.com[i].id].n.toLowerCase()); j.com.splice(i, 1); } }
  j.tCal = (j.tCal || 0) - dt; if (j.tCal <= 0) { j.tCal = 1; calcula(); entorno(); }
  // estados continuos
  j.tPulso += dt; if (j.tPulso >= 1) {
    j.tPulso = 0; if (terEn(j.x, j.y) === LAVA && !j.rueda && !estEn('p', j.x, j.y)) { const d = resCalor() ? 8 : 26; j.vida -= d; j.fuego = Math.max(j.fuego, resCalor() ? 4 : 16); num(j.x, j.y - 1.4, d, '#ff9b3a'); Son.oir('herido'); G.dolor = .3; chispa(j.x, j.y, 12, PAL.ascua.slice(2), { l: 1, v: 3 }); if (j.vida <= 0) { j.causa = 'la lava de Muspelheim'; return morir(); } } if (j.veneno > 0) { const d = Math.min(j.veneno, Math.max(1, j.veneno * .16)); j.veneno -= d; if (j.veneno < .6) j.veneno = 0; j.vida -= d; num(j.x, j.y - 1.4, Math.ceil(d), '#a5e04a'); if (j.vida <= 0) { j.causa = 'el veneno'; return morir(); } } if (j.fuego > 0) { const d = Math.max(1, j.fuego * .3); j.fuego -= d; if (j.fuego < 1 || j.mojado > 0) j.fuego = 0; j.vida -= d; num(j.x, j.y - 1.4, Math.ceil(d), '#ff9b3a'); if (j.vida <= 0) { j.causa = 'el fuego'; return morir(); } }
    if (j.helado) { const hd = j.helado === 1 ? 2 : 5; j.vida -= hd; num(j.x, j.y - 1.4, hd, j.helado === 3 ? '#ff9b3a' : '#9fe6ff'); if (j.vida <= 0) { j.causa = j.helado === 3 ? 'el calor de Muspelheim' : 'el frío'; return morir(); } } else { let c = .1; for (const f of j.com) c += IT[f.id].c / 6; c *= (j.ef.descansado > 0 ? 1.5 : 1) * (j.frio ? .5 : 1) * (j.junto ? 1.4 : 1) + (j.poder === 'corteza' && j.poderT > 0 ? 2 : 0) + (reliq('dainn') ? 1.3 : 0); if (!j.veneno && !j.fuego) j.vida = Math.min(j.vidaM, j.vida + c); }
  }
  if (j.durm) { j.durm.t += dt; if (Red.on && j.durm.t > .8 && hyp(Ent.mx, Ent.my) > .5) j.durm = null; else return; }
  if (j.barco) return pasoBarco(dt);
  const t = terEn(j.x, j.y), I = armaJ(); if (j.sinL) j.sinL = Math.max(0, j.sinL - dt); const nada = t === AGUA && !estEn('p', j.x, j.y); if (nada && !j.nada) { Son.oir('agua'); chispa(j.x, j.y, 10, PAL.agua.slice(2), { z: 0 }); j.tensa = 0; } j.nada = nada; if (nada || t === BAJA) j.mojado = Math.max(j.mojado, nada ? 60 : 20);
  let mx = Ent.mx, my = Ent.my, m = Math.min(1, hyp(mx, my)); const cl = j.atk; j.bloq = Ent.bloq && !j.rueda && !cl && !nada && !(I && (I.modo || I.sk === 'arco')); j.tBloq = j.bloq ? j.tBloq + dt : 0; if (!Ent.bloq) j.tBloq = 0; if (j.atur > 0) m = 0;
  if (j.fra) j.bloq = false; let v = 3.5; const quiere = Ent.corre || m > .93; j.corre = quiere && m > .3 && j.ag > 0 && !j.bloq && !j.sig && !j.tensa && !nada && !cl && !j.agotado; if (j.ag <= 0) j.agotado = 1; if (j.ag > 18) j.agotado = 0;
  if (j.corre) { v = 5.5 * (1 + hab('correr') * .0025); gastaAg(6.5 * (1 - hab('correr') * .005) * (j.poder === 'embestida' && j.poderT > 0 ? .4 : 1) * (t === CAMINO ? .75 : 1) * dt); subir('correr', .1 * dt); } if (j.sig) { v = 1.9 + hab('sigilo') * .006; if (m > .2) { j.ag = Math.max(0, j.ag - 1.5 * dt * (conSet('trol') >= 3 ? .5 : 1)); subir('sigilo', .06 * dt); } } if (j.bloq) v *= .5; if (j.tensa) v *= .5; if (nada) { v = 2.2 + hab('nadar') * .012; if (m > .1) { if (!reliq('nykr')) gastaAg(4.6 * (1 - hab('nadar') * .005) * dt); else j.dAg = 0; subir('nadar', .1 * dt); } if (j.ag <= 0) { j.ahoga = (j.ahoga || 0) + dt; if (j.ahoga > 1) { j.ahoga = 0; danarJ({ g: j.arm * 0 + 6 + j.arm }, null, { fijo: 1, causa: 'el mar' }); if (j.vida <= 0) return; } } } if ((t === BAJA || t === CIENAGA || t === LAGO || t === GJOLL || t === LAVA) && !reliq('nykr') && !estEn('p', j.x, j.y)) v *= .7; v *= 1 + (reliq('rata') ? .06 : 0) + (j.poder === 'alas' && j.poderT > 0 ? .15 : 0) + (j.eq.capa && j.eq.capa.id === 'capa6' ? .05 : 0); if (j.lento) v *= .65; if (j.fra) v *= .35; if (cl) v *= .28; if (j.pesca && m > .3) { j.pesca = null; }
  const px = j.x, py = j.y; let dx = 0, dy = 0; if (m > .12) { const q = v * Math.min(1, m * 1.15) * dt / (hyp(mx, my) || 1); dx = mx * q; dy = my * q; j.quieto = 0; tocaNiebla(Math.atan2(my, mx)); if (!cl && !j.tensa) { j.ang = Math.atan2(my, mx); j.dir = dirDe(j.ang); } if (j.bloq) { const a = apunta(3); j.ang = a; j.dir = dirDe(a); } } else j.quieto += dt; { const k = 1 - Math.exp(-(t === HIELOS ? 2.6 : m > .12 ? 16 : 22) * dt); j.ux = lerp(j.ux || 0, dx / dt, k); j.uy = lerp(j.uy || 0, dy / dt, k); dx = Math.abs(j.ux) > .06 ? j.ux * dt : 0; dy = Math.abs(j.uy) > .06 ? j.uy * dt : 0; }
  if (j.rueda) { j.rueda.t += dt; const q = 7.6 * (1 - j.rueda.t / .52 * .5) * dt; dx = Math.cos(j.rueda.a) * q; dy = Math.sin(j.rueda.a) * q; j.ux = dx / dt; j.uy = dy / dt; if (j.rueda.t > .46) { j.rueda = null; chispa(j.x, j.y, 4, '#b8a88c', { z: 0, v: 1.6 }); } } if (j.gesto && (j.gesto.t += dt) > j.gesto.d) j.gesto = null;
  if (j.kx || j.ky) { dx += j.kx * dt; dy += j.ky * dt; const f = Math.exp(-9 * dt); j.kx *= f; j.ky *= f; if (hyp(j.kx, j.ky) < .1) j.kx = j.ky = 0; } if (dx || dy) mover(j, dx, dy); const an = hyp(j.x - px, j.y - py); j.stats.andado += an; j.mov = an / dt; j.f += an * 2.1; if (an > .001 && Math.floor(j.f) !== Math.floor(j.f - an * 2.1) && !nada) { Son.oir(LIQ[t] && t !== LAVA ? 'agua' : 'paso'); if (t === NIEVE || t === ARENA || t === CENIZA) G.huellas.push({ x: j.x + (Math.floor(j.f) % 2 ? .12 : -.12), y: j.y, t: 9, c: t === NIEVE ? '#8fa9c4' : t === CENIZA ? '#2a2a2d' : '#a88c54' }); if (G.huellas.length > 60) G.huellas.shift(); if (LIQ[t] && t !== LAVA) chispa(j.x, j.y, 3, t === GJOLL ? PAL.hel.slice(1) : PAL.agua.slice(2), { z: 0, v: 1.6 }); if (j.corre) chispa(j.x, j.y, 1, TXP[t] ? TXP[t][3] : '#aaa', { v: .8, z: 0, vz: 1.4 }); }
  // ataque
  if (cl) { cl.t += dt; if (!cl.hecho && cl.t > cl.d * .38) { cl.hecho = 1; golpea(); } if (cl.t >= cl.d) j.atk = null; } else if (Ent.atk && !(I && I.modo) && !(I && I.sk === 'arco')) atacar(false);
  if (I && I.sk === 'arco' && !nada) { if (Ent.atk && !j.rueda) { if (!j.tensa && !cuenta2flechas()) { if (Ent.nuevoAtk) { UI.pista('No tienes flechas'); Son.oir('error'); } } else if (j.ag > 0) { j.tensa = Math.min(1, (j.tensa || .01) + dt / (1.15 - hab('arco') * .006)); gastaAg(5 * dt); const a = apuntaArco(); j.ang = a; j.dir = dirDe(a); j.quieto = 0; } } else if (j.tensa) disparar(); } Ent.nuevoAtk = 0;
  if (j.pesca) { const p = j.pesca; if (p.pica > 0) { p.pica -= dt; if (p.pica <= 0) { UI.pista('Se escapó'); j.pesca = null; } } else if ((p.t -= dt) <= 0) { p.pica = 1.3; Son.oir('agua'); num(p.x, p.y - .6, '¡!', '#ffe36b', 1); vibrar(60); } }
  // aguante
  if (j.dAg <= 0 && !nada && !j.bloq) { let r = 13 * (conSet('r6') >= 3 ? 1.25 : 1) * (j.ef.descansado > 0 ? 1.8 : 1) * (j.mojado > 0 ? .85 : 1) * (j.frio ? .75 : 1); j.ag = clamp(j.ag + r * dt, 0, j.agM); } if (j.mojado > 0 && !nada) j.mojado -= dt * (j.junto ? 6 : 1);
}
const cuenta2flechas = () => G.j.inv.some(s => s && IT[s.id].t === 'flecha');
function apuntaArco() { const j = G.j; if (Ent.apx || Ent.apy) return Math.atan2(Ent.apy, Ent.apx); const f = Ent.mx || Ent.my ? Math.atan2(Ent.my, Ent.mx) : j.ang; let m = null, md = 1e9; for (const e of G.ents) { if (e.dom || e.hp <= 0) continue; const d = hyp(e.x - j.x, e.y - j.y), a = Math.abs(difAng(Math.atan2(e.y - j.y, e.x - j.x), f)); if (d > 11.5) continue; const p = d + a * 2.4; if (p < md) { md = p; m = e; } } if (!m) return f; const d = hyp(m.x - j.x, m.y - j.y), v = 9 + 9 * j.tensa, t = d / v; return Math.atan2(m.y + (m.vy || 0) * t - m.r * .4 + .35 - j.y, m.x + (m.vx || 0) * t - j.x); }

function entorno() {
  // calor, techo, comodidad y estado de descanso: una vez por segundo
  const j = G.j, E = G.w.est, x = Math.floor(j.x), y = Math.floor(j.y); j.techo = enCripta() || !!E.t.get(idx(x, y)) || !!E.t.get(idx(x, y - 1)); let fuego = false; const conf = new Set(); for (let b = -5; b <= 5; b++) for (let a = -5; a <= 5; a++) { const k = idx(x + a, y + b), s = E.b.get(k), p = E.p.get(k); if (s) { const P = PZ[s.id]; if (P.fuego && s.comb > 0 && hyp(a, b) < 3.6) fuego = true; if (P.conf) conf.add(P.id); } if (p && PZ[p.id].conf) conf.add(p.id); }
  j.junto = fuego; if (j.techo) j.mojado = Math.min(j.mojado, 40); const ll = G.w.clima.t === 'lluvia' || G.w.clima.t === 'tormenta'; if (ll && !j.techo && !enCripta()) j.mojado = Math.max(j.mojado, 90); const b = biomaEn(j.x, j.y), rf = resFrio(); j.helado = b === 4 && G.etapa >= 4 && !enCripta() && !fuego && !rf && !(j.techo && !esNoche()) ? 1 : b === 8 && !fuego && !rf ? 2 : b === 10 && !resCalor() ? 3 : 0; j.frio = !j.helado && !enReino() && !fuego && !rf && !j.techo && (esNoche() || j.mojado > 0);
  const seg = !G.ents.some(e => e.alerta && !e.dom && hyp(e.x - j.x, e.y - j.y) < 14); if (fuego && j.techo && j.quieto > 1.5 && seg) { j.desc = (j.desc || 0) + 1; j.confort = 2 + conf.size + (j.techo ? 1 : 0); if (j.desc === 1) UI.pista('Descansando…'); if (j.desc >= 6) { const d = 300 + j.confort * 60; if (!(j.ef.descansado > d - 3)) { if (!j.ef.descansado) { UI.titular('Descansado', 'Comodidad ' + j.confort + '. Recuperas aguante y vida más rápido por ' + Math.round(d / 60) + ' min.'); Son.oir('logro'); } j.ef.descansado = d; j.stats.descanso = 1; } } } else j.desc = 0;
  if (j.helado && !j.avHel) { j.avHel = 1; UI.titular(j.helado === 3 ? 'El calor te consume' : 'Te congelas', j.helado === 3 ? 'Ponte la capa de escarcha o bebe hidromiel de escarcha o vino de cebada.' : 'Busca fuego, un hidromiel contra el frío o una capa de lobo.'); } if (!j.helado) j.avHel = 0; if (lleva('ojoLodo') && b === 4) { let m = null, md = 14; for (let q = -14; q <= 14; q++) for (let p = -14; p <= 14; p++) { const o = objEn(x + p, y + q); if (o && o.t === 'plata' && hyp(p, q) < md) { md = hyp(p, q); m = o; } } if (m) { chispa(m.x, m.y - .5, 5, ['#fff', '#d3ef78'], { l: 1, g: 0, vz: 1.4, v: .6, t: 1.4 }); if (md < 8) { vibrar(md < 4 ? 40 : 15); num(m.x, m.y - 1, '*', '#d3ef78', 1); } } }
}

// ---------- Barco ----------
function pasoBarco(dt) {
  const j = G.j, b = j.barco, w = G.w; if (!w.barcos.includes(b)) { j.barco = null; return; } if (Red.on && (j.pas = Red.pasajero(b))) { j.x = b.x; j.y = b.y; j.ang = b.ang; j.dir = dirDe(b.ang); j.mov = 0; j.dAg <= 0 && (j.ag = Math.min(j.agM, j.ag + 10 * dt)); return; } const m = Math.min(1, hyp(Ent.mx, Ent.my)); if (m > .15) { const a = Math.atan2(Ent.my, Ent.mx), d = difAng(a, b.ang); b.ang += clamp(d, -1, 1) * dt * (b.t === 'barco' ? 1.5 : 1.1) * (1 - Math.min(.5, Math.abs(b.vel) * .06)); } let vt = 0; if (m > .15) { const fav = j.poder === 'viento' && j.poderT > 0, c = fav ? 1 : Math.cos(difAng(b.ang, w.viento)); const rem = 1.9; const vela = (b.t === 'barco' ? 7.6 : 3.4) * w.vfza * (fav ? 1.1 : clamp(.25 + .75 * (c + .5) / 1.5, .12, 1)); vt = Math.max(rem, vela * m); }
  b.vel += clamp(vt - b.vel, -1.4 * dt, 1.8 * dt); const ox = b.x, oy = b.y; b.r = .34; const ch = mover(b, Math.cos(b.ang) * b.vel * dt, Math.sin(b.ang) * b.vel * dt * .85); if (ch) { if (b.vel > 3.4) { b.hp -= b.vel * 6; Son.oir('romper'); G.temb = .2; chispa(b.x, b.y, 10, PAL.madera); } b.vel *= .3; } subir('navegar', .06 * dt * (b.vel > 1 ? 1 : 0)); if (b.vel > 1 && Math.random() < dt * 14) G.part.push({ x: b.x - Math.cos(b.ang) * 1.4 + azar(-.3, .3), y: b.y - Math.sin(b.ang) * 1.2 + azar(-.2, .2), z: 0, vx: 0, vy: 0, vz: 0, g: 0, t: 1.1, c: '#cfe9ee', s: 1 }); if (b.hp <= 0) { hundir(b); return; } j.x = b.x; j.y = b.y; j.ang = b.ang; j.dir = dirDe(b.ang); j.mov = 0; if (j.dAg <= 0) j.ag = Math.min(j.agM, j.ag + 10 * dt); j.stats.andado += hyp(b.x - ox, b.y - oy);
}
function hundir(b) { const w = G.w; w.barcos.splice(w.barcos.indexOf(b), 1); Red.mut(['b-', b.id]); if (G.j.barco === b) { G.j.barco = null; G.j.nada = 1; } for (const s of b.inv || []) if (s) soltar(s, b.x, b.y); const r = PZ[b.t].r; for (const k in r) suelta(k, Math.ceil(r[k] / 2), b.x, b.y); chispa(b.x, b.y, 24, PAL.madera, { v: 5 }); UI.aviso('Tu embarcación se hundió'); }
function bajarBarco() { const j = G.j, b = j.barco; for (let r = .8; r < 3.6; r += .4) for (let i = 0; i < 16; i++) { const a = j.ang + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * TAU / 16, x = b.x + Math.cos(a) * r, y = b.y + Math.sin(a) * r, t = terEn(x, y); if (t !== AGUA && t !== MURO && !solido(Math.floor(x), Math.floor(y), j)) { j.barco = null; b.vel = 0; j.x = x; j.y = y; return; } } j.barco = null; b.vel = 0; j.y += 1.2; }
