// ---------- Taller: dibuja criaturas en otro hilo para no frenar el juego ----------
// El hilo usa el mismo código de dibujo de esta página. Si el navegador no lo permite, todo se dibuja aquí como siempre.
const Taller = {
  w: null, ok: 0, cola: [], vuelo: 0, ped: new Map(), n: 0, hechos: 0,
  abre() {
    try {
      const t = (document.currentScript || [...document.scripts].pop()).textContent, A = '/*<AR' + 'TE>*/', B = '/*</AR' + 'TE>*/', L = []; let i = 0; while ((i = t.indexOf(A, i)) >= 0) { const k = t.indexOf(B, i); if (k < 0) break; L.push(t.slice(i, k)); i = k; } if (L.length < 2) return;
      const src = '"use strict";\n' + L.join('\n') + "\nPx.prototype.lienzo = function () { return this; }; onmessage = e => { const m = e.data; let p = null; try { HD = m.k; p = m.L ? persona(m.L, m.dir, m.f) : ARTE[m.t] ? ARTE[m.t](m.f, m.ps) : persona(LOOK[m.t], m.dir, m.f); } catch (x) { postMessage({ id: m.id, mal: String(x) }); return; } postMessage({ id: m.id, w: p.w, h: p.h, lw: p.lw, lh: p.lh, d: p.d.buffer }, [p.d.buffer]); }; postMessage({ listo: 1 });";
      const w = this.w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); w.onerror = e => { if (e && e.preventDefault) e.preventDefault(); this.cierra(); }; w.onmessage = e => this.llega(e.data);
    } catch (e) { this.cierra(); }
  },
  cierra() { this.ok = 0; try { if (this.w) this.w.terminate(); } catch (e) { } this.w = null; this.ped.clear(); this.cola.length = 0; this.vuelo = 0; },
  llega(m) { if (m.listo) { this.ok = 1; this.sigue(); return; } this.vuelo--; const q = this.ped.get(m.id); this.ped.delete(m.id); if (q) { q.fue = 1; if (m.mal) { console.error('taller', m.mal); q.da(null); } else { const c = lienzo(m.w, m.h); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(m.d), m.w, m.h), 0, 0); let o = c; if (m.w !== m.lw) { o = lienzo(m.lw, m.lh); o.hd = c; } this.hechos++; q.da(o); } } this.sigue(); },
  // ya: pasa adelante de lo que se está preparando por si acaso
  pide(k, m, da, ya) { for (const q of this.ped.values()) if (q.k === k) return; const i = this.cola.findIndex(q => q.k === k); if (i >= 0) { if (ya && i) this.cola.unshift(this.cola.splice(i, 1)[0]); return; } const q = { k, m, da }; ya ? this.cola.unshift(q) : this.cola.push(q); this.sigue(); },
  olvida(p) { this.cola = this.cola.filter(q => !q.k.startsWith(p)); }, // lo que ya nadie va a mirar
  sigue() { while (this.ok && this.vuelo < 2 && this.cola.length) { const q = this.cola.shift(); q.m.id = ++this.n; this.ped.set(q.m.id, q); this.vuelo++; this.w.postMessage(q.m); } }
};
Taller.abre();
const _tipos = new Map(); // tipo -> claves guardadas, para prestar un cuadro parecido mientras llega el pedido y para soltar lo que no se usa
const kCri = t => { const k = detalle(); return GRANDES.has(t) ? Math.min(2, k) : k; };
function guardaCri(t, k, c) { _cache[k] = c; let m = _tipos.get(t); if (!m) _tipos.set(t, m = new Map()); m.set(k, c); return c; }
function sprCriatura(t, dir, f, ps = 0, ya) {
  const k = 'c' + t + dir + f + '_' + ps, c = _cache[k]; let m = _tipos.get(t); if (m) m.u = performance.now(); if (c) return c; if (!Taller.ok) return guardaCri(t, k, pintaCri(t, dir, f, ps)); if (ya) return memo('u' + k, () => conHD(Math.min(2, kCri(t)), () => ARTE[t] ? ARTE[t](f, ps) : persona(LOOK[t], dir, f)));
  Taller.pide(k, { t, dir, f, ps, k: kCri(t) }, o => { if (o) guardaCri(t, k, o); }, 1); const p = 'c' + t + dir; return _cache[p + '0_' + ps] || _cache[p + f + '_0'] || _cache[p + '0_0'] || (m && m.values().next().value) || memo('v' + k, () => conHD(1, () => ARTE[t] ? ARTE[t](f, ps) : persona(LOOK[t], dir, f)));
}
const preparaCri = (t, dir, f, ps) => { const k = 'c' + t + dir + f + '_' + ps; if (_cache[k]) return; if (Taller.ok) Taller.pide(k, { t, dir, f, ps, k: kCri(t) }, o => { if (o) guardaCri(t, k, o); }); else sprCriatura(t, dir, f, ps); };
function sueltaCri(seg) { const n = performance.now(), L = []; for (const [t, m] of _tipos) if (n - (m.u || 0) > seg * 1000) { for (const k of m.keys()) delete _cache[k]; _tipos.delete(t); L.push(t); } return L; }
