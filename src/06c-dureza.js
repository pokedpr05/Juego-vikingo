// ---------- Dureza: combate castigador pero legible ----------
// Con el equipo de su etapa, cada golpe quita una parte fija de la vida: aquí se decide cuánta.
const REF = { arm: [0, 6, 27, 45, 63, 81, 99, 117, 138, 162, 192], armJ: [0, 9, 27, 45, 63, 81, 99, 117, 138, 162, 192], vida: [0, 55, 83, 133, 165, 193, 193, 228, 269, 281, 301], arma: [0, 20, 36, 56, 86, 98, 136, 154, 190, 226, 262] };
const PESOD = { cuervoG: .12, avispon: .12, murcielago: .14, hada: .16, sabueso: .22, lobo: .2, loboHielo: .2, trasgo: .22, tirador: .18, sanguijuela: .2, babosa: .26, chispa: .42, topo: .2, seidrona: .2, brujo: .22, brujoM: .24, elfo: .22, dvergrB: .24, guardiaHel: .24, draugrA: .2, draco: .26, espectro: .24, espectroN: .22 };
const VIDAG = { cuervoG: 1, avispon: 1, murcielago: 1.2, hada: 1.4, trasgo: 1.6, tirador: 1.4, lobo: 2, loboHielo: 2.1, sabueso: 2.2, chispa: 1.2, esqueleto: 2.2, sanguijuela: 1.6, babosa: 2, jabali: 1.2, ciervo: 0, ciervoLuz: 0 }, VJEFE = [0, 20, 26, 21, 36, 45, 42, 52, 58, 42, 52], VMINI = [0, 15, 25, 27, 33, 32, 35, 36, 36, 42, 42];
const AJUSTE = { jefe2: .85, jefe3: .68, jefe6: .88, jefe7: 1.22, jefe9: 1.5, jefe10: 1.1, mini1: 1.2, mini5: .76, mini7: .85, mini8: .92, mini9: 1.5, mini10: 1.2, golem: .82, draco: .85 };
const netoDe = (d, ar) => { let f = (d.c || 0) + (d.g || 0) + (d.p || 0); if (f > 0) f = ar < f / 2 ? f - ar : f * f / Math.max(.01, 4 * ar); return f + (d.l || 0) * .55 + (d.f || 0) + (d.h || 0) * .7 + (d.v || 0) + (d.r || 0) * .5; };
const ETAPA_C = {}; for (let b = 10; b > 0; b--) for (const q of [...(APAR[b].d || []), ...(APAR[b].n || [])]) ETAPA_C[q[0]] = b;
const _kd = {};
function dureza(t, b) { // multiplicadores de daño y vida de una criatura en una etapa
  const k = t + b; if (_kd[k]) return _kd[k]; const D = CR[t], jf = D.jefe && !D.mini, r = { d: 1, v: 1 }; if (D.dm && b > 0) { const V = jf || D.mini ? (b === 1 ? 77 : REF.vida[b]) : REF.vida[b], A = (jf || D.mini ? REF.armJ : REF.arm)[b], q = (jf ? .41 : D.mini ? .38 : PESOD[t] || (D.r >= .7 ? .4 : .27)) * (jf || D.mini ? 1 : b === 1 ? 1.06 : 1.25) * (AJUSTE[t] || 1) * V; let lo = .3, hi = 12; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, x = {}; for (const e in D.dm) x[e] = D.dm[e] * m; if (netoDe(x, A) > q) hi = m; else lo = m; } r.d = lo; }
  const g = jf ? VJEFE[b] : D.mini ? VMINI[b] : VIDAG[t] !== undefined ? VIDAG[t] : D.r >= .7 ? 7 : D.ia === 'tira' ? 2 : 2.9, gg = jf || D.mini || b === 1 ? 1 : 1.35; r.v = Math.max(1, gg * g * REF.arma[b] / D.hp); return _kd[k] = r;
}
const etapaDeC = (t, x, y) => { const D = CR[t]; if (D.jefe) return D.jefe > 100 ? D.jefe - 100 : D.jefe; return clamp(Math.max(ETAPA_C[t] || 1, biomaEn(x, y) || (D.mar ? 4 : 0)), 1, 10); };

// Frascos: curación limitada que se rellena al descansar
const maxFras = () => { const s = G.j.stats; return Math.min(7, 3 + Math.floor((Object.keys(s.jefes).length + Object.keys(s.mini).length) / 4)); };
function frasco() {
  const j = G.j; if (j.fra || j.rueda || j.atk || j.atur > 0 || j.nada || j.barco || j.durm || j.vida <= 0) return; if (!(j.stats.fras > 0)) { UI.pista('Sin frascos. Descansa junto a una fogata encendida.'); Son.oir('error'); return; } if (j.vida >= j.vidaM - 1) { UI.pista('Ya estás entero'); return; }
  j.fra = { t: 0 }; j.tensa = 0; j.gesto = { k: 'beber', t: 0, d: 1, ic: ['pocion', 'rojo'] }; if (Red.rol === 2) { Red.sal.push(['fr']); return; } provoca();
}
// beber delante de un enemigo lo invita a atacar
function provoca() {
  const j = G.j, B = jefeV(); if (B && !B.acc && !(B.aturd > 0) && B.cd > .1 && Math.random() < .65) B.cd = .08; else for (const e of G.ents) if (e.alerta && !e.dom && !e.jefe && !e.aq && hyp(e.x - j.x, e.y - j.y) < 4 && Math.random() < .4) e.cd = Math.min(e.cd, .1);
}
function pasoFrasco(dt) { const j = G.j, f = j.fra; if (!f) return; f.t += dt; if (!f.ok && f.t > .6) { f.ok = 1; j.stats.fras--; const c = Math.round(j.vidaM * .42); j.vida = Math.min(j.vidaM, j.vida + c); num(j.x, j.y - 1.6, '+' + c, '#8dff8a', 1); Son.oir('beber'); chispa(j.x, j.y - .5, 16, ['#ff8a7a', '#ffd9a0', '#fff'], { l: 1, g: -2, v: 1.6, t: .9 }); } if (f.t > .95) j.fra = null; }
const enPelea = () => !!jefeV() || G.ents.some(e => e.alerta && !e.dom && e.hp > 0 && hyp(e.x - G.j.x, e.y - G.j.y) < 15);
function descansar(s) {
  const j = G.j, w = G.w; if (enPelea() || w.inva) { UI.pista('No puedes descansar con enemigos cerca'); Son.oir('error'); return; } UI.fundido(() => { j.vida = j.vidaM; j.ag = j.agM; j.veneno = j.fuego = 0; j.stats.fras = maxFras(); if (Red.rol === 2) Red.sal.push(['desc']); else vuelven(); j.gesto = { k: 'leer', t: 0, d: 1.2, ic: ['antorcha'] }; if (s) chispa(s.x + .5, s.y + .3, 30, PAL.fuego, { l: 1, g: -3, v: 2, t: 1.2 }); Son.oir('logro'); UI.titular('Descansaste', 'Frascos llenos: ' + j.stats.fras + '. Los enemigos han vuelto.'); guardar(true); }, 620);
}
// Golpe crítico: el primer tajo a un enemigo aturdido
const critico = (e, m) => { if (!(e.aturd > 0) || e.crit || e.dom) return m; e.crit = 1; G.lenta = Math.max(G.lenta || 0, .22); G.temb = Math.max(G.temb || 0, .3); G.j.inv0 = Math.max(G.j.inv0, .5); num(e.x, e.y - e.r - 2.1, '¡Crítico!', '#ffcf4a', 1); Son.oir('parada'); vibrar(45); chispa(e.x, e.y - .6, 26, ['#fff', '#ffe36b', '#ff6a4a'], { v: 6, l: 1 }); return m * (e.jefe ? 2.2 : 3); };
const turnos = e => { let n = 0; for (const q of G.ents) if (q !== e && q.aq && !q.jefe && q.D.ia !== 'tira' && q.hp > 0) n++; return n; };

// al descansar, los enemigos de la zona vuelven a su sitio (en grupo, no los que pelean con otro)
function vuelven() { const j = G.j, w = G.w; if (!Red.on) { G.ents = G.ents.filter(e => e.dom); G.proy = []; G.zonas = []; w.nidoAct.clear(); } else { G.ents = G.ents.filter(e => e.dom || e.jefe || e.siervo || hyp(e.x - j.x, e.y - j.y) > 42 || todosJ().some(q => q !== j && q.vida > 0 && hyp(e.x - q.x, e.y - q.y) < 24)); } for (const [i] of [...w.nidoT]) if (w.nidos[i] && w.nidos[i].resp && (!Red.on || hyp(w.nidos[i].x - j.x, w.nidos[i].y - j.y) < 60)) w.nidoT.delete(i); }
