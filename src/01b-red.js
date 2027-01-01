// ---------- Partida por wifi ----------
// El anfitrión (rol 1) lleva el mundo, los enemigos y los objetos del suelo. Cada teléfono lleva a su
// propio jugador y decide los golpes que recibe, para que esquivar y parar responda al instante.
// Los invitados (rol 2) ven a los enemigos como títeres y mandan al anfitrión lo que hacen.
const r2 = v => Math.round(v * 100) / 100;
const yo = () => Red.yo || G.j;
function conJ(p, f) { const a = G.j; if (a === p) return f(); G.j = p; try { return f(); } finally { G.j = a; } }
const vivoJ = p => p.vida > 0 && !p.aus && (!p.rem || p.listo) && (p.rem || G.modo === 'juego');
const todosJ = () => Red.on ? [Red.yo, ...[...Red.J.values()].filter(p => p.listo)] : [G.j];
const jugadores = () => Red.rol === 1 ? todosJ().filter(vivoJ) : [G.j];
const enJuego = () => Red.rol === 1 ? vivoJ(G.j) : G.modo === 'juego';
const jefeV = () => { const B = G.jefe, j = G.j; return B && B.hp > 0 && (!Red.on || hyp(B.x - j.x, B.y - j.y) < 48) ? B : null; };
const hayJefe = () => !!(G.jefe && G.jefe.hp > 0) || !!Red.otroJefe;
const mia = e => !Red.on || (e.due || 0) === Red.id;
const plano = o => { const q = Object.assign({}, o); q.src = o.src ? o.src.id || 0 : 0; if (o.sigue) q.sigue = 1; for (const k of ['x', 'y', 'vx', 'vy', 'a', 'rot', 'r', 'r0', 'd', 'kd']) if (typeof q[k] === 'number') q[k] = r2(q[k]); if (q.dm) { q.dm = {}; for (const k in o.dm) q.dm[k] = Math.round(o.dm[k] * 10) / 10; } return q; };
const limpioE = s => { const q = Object.assign({}, s); for (const k of ['av', 'tie', 'nac', 'cq']) delete q[k]; return q; };
const COLJ = ['#7fdcc8', '#ffb35c', '#c5a4ff', '#a6e36b'];

const Red = {
  VER: 1, MAX: 4, rol: 0, on: false, yo: null, id: 0, J: new Map(), sal: [], fx: 0, aplica: 0, quien: -1, otroJefe: 0, entra: null, clima: null, u: {}, tS: 0, gap: 45, ultR: 0, err: 0,
  get nat() { const n = window.Nativo; return n && n.redAbrir ? n : null; },
  nid: () => Math.random().toString(36).slice(2, 9),
  // ----- mensajes que salen -----
  // a un jugador concreto
  a(p, m) { if (p && p.rem && p.v && this.rol === 1) p.v.push(m); },
  // del anfitrión a todos los que estén cerca (sin x, a todos)
  emite(m, x, y, R = 40) { if (this.rol !== 1 || this.aplica) return; for (const p of this.J.values()) if (p.enMundo && p.id !== this.quien && (x === undefined || R > 1e6 || hyp(p.x - x, p.y - y) < R || !p.listo)) p.v.push(m); },
  // cambios del mundo: valen para todos, los haga quien los haga
  mut(m) { if (!this.on || this.aplica) return; if (this.rol === 1) this.emite(m); else this.sal.push(m); },
  // chispas, números y sonidos: solo adorno
  cos(m, x, y) { if (!this.fx || this.rol !== 1 || this.aplica) return; for (const p of this.J.values()) if (p.listo && hyp(p.x - x, p.y - y) < 24) p.v.push(m); },
  solo(f) { const a = this.aplica, b = this.fx; this.aplica = 1; this.fx = 0; try { return f(); } finally { this.aplica = a; this.fx = b; } },
  anuncia(k, ...a) { conJ(yo(), () => UI[k](...a)); this.emite(['ui', k, ...a]); },
  zona(z) { if (this.rol === 1) this.emite(['z', plano(z)], z.x, z.y); else if (z.amigo && !this.aplica) this.sal.push(['z', plano(z)]); },
  // ----- preguntas del juego -----
  cuantos(x, y) { if (!this.on) return 1; let n = 0; for (const p of todosJ()) if (!p.aus && hyp(p.x - x, p.y - y) < 60) n++; return Math.max(1, n); },
  cercaDe(x, y, R) { if (!this.on) return false; for (const p of todosJ()) if (p !== G.j && p.vida > 0 && hyp(p.x - x, p.y - y) < R) return true; return false; },
  choca(p) { for (const q of this.J.values()) if (q.listo && q.vida > 0 && !(q.rueda && q.rueda.t < .34) && hyp(q.x - p.x, (q.y - .5 - p.y) * .9) < .45 * (p.gr || 1)) return true; return false; },
  clave: s => s.esBarco ? 'b' + s.id : 'e' + idx(s.x, s.y),
  enUso(s) { if (this.on) { const k = this.clave(s); for (const p of this.J.values()) if (p.usa === k && !p.aus) return true; } return false; },
  ocupado(s) { if (!this.on) return false; const k = this.clave(s); for (const p of this.J.values()) if (p.usa === k && !p.aus) { UI.pista('Lo está usando ' + p.nombre); Son.oir('error'); return true; } return false; },
  pasajero(b) { const C = []; for (const p of this.J.values()) if (p.listo && p.barco === b && !p.pas) C.push(p); if (!C.length || (this.cap === b && !C.some(p => p.id < this.id))) { this.cap = b; return 0; } this.cap = null; return 1; },
  sigue(e, de = this.id) { if (this.rol === 2) this.sal.push(['dom', e.id]); e.sigue = !e.sigue; e.due = de; e.casa = [e.x, e.y]; },
  levanta(p) { if (p.vida > 0) return; if (G.t - (p.tL || -9) > 1.2) p.lev = 0; p.tL = G.t; p.lev = (p.lev || 0) + .3; G.j.gesto = { k: 'coger', t: 0, d: .3 }; num(p.x, p.y - 1.5, Math.min(99, Math.round(p.lev / 1.8 * 100)) + '%', '#8affe0'); if (p.lev < 1.8) return; p.lev = 0; Son.oir('logro'); if (this.rol === 2) this.sal.push(['lev', p.id]); else this.a(p, ['lev', 0]); },
  levantado(id) { const j = this.yo, q = id === this.id ? j : this.J.get(id) || j; if (G.modo !== 'muerto') return; if (UI.panel === 'muerte') UI.cerrar(); j.vida = Math.max(1, Math.round(j.vidaM * .4)); j.veneno = j.fuego = 0; j.ag = j.agM * .6; j.inv0 = 2.5; j.atur = 0; j.atk = j.rueda = null; G.modo = 'juego'; chispa(j.x, j.y - .4, 36, ['#8affe0', '#fff'], { l: 1, v: 3, g: -2, t: 1 }); Son.oir('logro'); UI.titular(q.nombre + ' te levantó', ''); }
};
