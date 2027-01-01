// ---------- Utilidades ----------
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const suave = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const entero = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const elige = (l) => l[Math.floor(Math.random() * l.length)];
const difAng = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

function hashI(x, y, s) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return h >>> 0;
}
const hash = (x, y, s) => hashI(x, y, s) / 4294967296;
function rng(s) {
  let a = s >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function ruido(x, y, s) {
  const xi = Math.floor(x), yi = Math.floor(y);
  let fx = x - xi, fy = y - yi;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function fbm(x, y, s, o = 4) {
  let v = 0, a = .5, t = 0;
  for (let i = 0; i < o; i++) { v += a * ruido(x, y, s + i * 17); t += a; a *= .5; x *= 2.03; y *= 2.03; }
  return v / t;
}
function semillaTexto(t) {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h >>> 0;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
let SIN_TRAMA = 0; // en alta definición las tramas de puntos sobran
const bayer = (x, y) => SIN_TRAMA ? .47 : BAYER[(y & 3) * 4 + (x & 3)];

function b64Bytes(u8) { let s = ''; for (let i = 0; i < u8.length; i++) s += String.fromCharCode(u8[i]); return btoa(s); }
function bytesB64(t) { const s = atob(t), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }

// ---------- Guardado: en el APK usa archivos nativos, en la web el almacenamiento del navegador ----------
const Disco = {
  mem: {},
  leer(k) {
    try { if (window.Nativo) { const v = window.Nativo.leer(k); if (v) return v; } } catch (e) { }
    try { return localStorage.getItem('brumafjord.' + k) || this.mem[k] || null; } catch (e) { return this.mem[k] || null; }
  },
  poner(k, v) {
    this.mem[k] = v;
    let ok = false;
    try { if (window.Nativo) { window.Nativo.guardar(k, v); ok = true; } } catch (e) { }
    try { if (ok) localStorage.removeItem('brumafjord.' + k); else { localStorage.setItem('brumafjord.' + k, v); ok = true; } } catch (e) { }
    return ok;
  },
  copia(k) { try { const N = window.Nativo; return N && N.leerCopia ? N.leerCopia(k) || null : null; } catch (e) { return null; } },
  borrar(k) {
    delete this.mem[k];
    try { if (window.Nativo) window.Nativo.borrar(k); } catch (e) { }
    try { localStorage.removeItem('brumafjord.' + k); } catch (e) { }
  }
};
// algo que pasa un rato después, solo si sigues en la misma partida
const luego = (ms, f) => { const j = yo(), w = G.w; setTimeout(() => { if (G.w === w && yo() === j && G.modo !== 'titulo') f(); }, ms); };
function vibrar(ms) {
  if (!Ajustes.vibra || (G.j && G.j.rem)) return; if (Pad.vibra(ms)) return;
  try { if (window.Nativo) window.Nativo.vibrar(ms); else if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { }
}
const Ajustes = Object.assign({ musica: .5, efectos: .8, vibra: true, zoom: 0, zurdo: false, graf: 0, grafA: 3, g3A: 4 }, (() => {
  try { return JSON.parse(Disco.leer('ajustes') || '{}'); } catch (e) { return {}; }
})());
const guardarAjustes = () => Disco.poner('ajustes', JSON.stringify(Ajustes));

// ---------- Sonido sintetizado ----------
const Son = {
  c: null, fx: null, mus: null, ruidoB: null, prox: 0, paso: 0, modo: 'dia', amb: null,
  iniciar() {
    if (this.c) { if (this.c.state === 'suspended') this.c.resume().catch(() => { }); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      const c = this.c = new C();
      const comp = c.createDynamicsCompressor(); comp.connect(c.destination);
      this.fx = c.createGain(); this.fx.connect(comp);
      this.mus = c.createGain();
      const eco = c.createDelay(1); eco.delayTime.value = .38;
      const fb = c.createGain(); fb.gain.value = .38;
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1900;
      this.mus.connect(comp); this.mus.connect(eco); eco.connect(lp); lp.connect(fb); fb.connect(eco); lp.connect(comp);
      const n = c.sampleRate * 2, b = this.ruidoB = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      // ambiente: viento / lluvia / mar
      this.amb = {};
      for (const [k, f, q, tipo] of [['viento', 420, .7, 'bandpass'], ['lluvia', 2600, .4, 'highpass'], ['mar', 260, .5, 'lowpass']]) {
        const s = c.createBufferSource(); s.buffer = b; s.loop = true;
        const fl = c.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q;
        const g = c.createGain(); g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(this.fx); s.start();
        this.amb[k] = { g, fl };
      }
      this.volumen();
      this.prox = c.currentTime + 1;
    } catch (e) { this.c = null; }
  },
  volumen() { if (!this.c) return; this.fx.gain.value = Ajustes.efectos * .8; this.mus.gain.value = Ajustes.musica * .55; },
  nivel(k, v) { if (this.amb) this.amb[k].g.gain.setTargetAtTime(v, this.c.currentTime, 1.2); },
  tono(f, d, o = {}) {
    if (!this.c) return; const c = this.c, t = c.currentTime + (o.t || 0);
    const s = c.createOscillator(), g = c.createGain(); s.type = o.w || 'square';
    s.frequency.setValueAtTime(f, t); if (o.a) s.frequency.exponentialRampToValueAtTime(Math.max(20, o.a), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(o.v || .12, t + (o.at || .005)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(g); g.connect(o.m ? this.mus : this.fx); s.start(t); s.stop(t + d + .02);
  },
  golpe(f, d, v = .3, tipo = 'lowpass', o = {}) {
    if (!this.c) return; const c = this.c, t = c.currentTime + (o.t || 0);
    const s = c.createBufferSource(); s.buffer = this.ruidoB;
    const fl = c.createBiquadFilter(); fl.type = tipo; fl.frequency.setValueAtTime(f, t); fl.Q.value = o.q || 1;
    if (o.a) fl.frequency.exponentialRampToValueAtTime(o.a, t + d);
    const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(fl); fl.connect(g); g.connect(this.fx); s.start(t, Math.random()); s.stop(t + d + .02);
  },
  ult: {},
  fxs: {
    tajo: s => s.golpe(1800, .13, .16, 'bandpass', { a: 500, q: 2 }),
    talar: s => { s.golpe(900, .09, .4); s.tono(170, .09, { w: 'triangle', a: 90, v: .3 }); },
    minar: s => { s.tono(1500 + azar(400), .1, { w: 'triangle', v: .12 }); s.golpe(3000, .06, .22, 'highpass'); },
    arbol: s => { s.golpe(500, .7, .3, 'bandpass', { a: 140 }); s.golpe(180, .5, .7, 'lowpass', { t: .55 }); },
    impacto: s => { s.golpe(700, .1, .5); s.tono(130, .1, { w: 'sawtooth', a: 60, v: .14 }); },
    herido: s => { s.tono(210, .18, { w: 'sawtooth', a: 90, v: .16 }); s.golpe(600, .1, .35); },
    bloqueo: s => { s.tono(320, .12, { w: 'triangle', a: 180, v: .3 }); s.golpe(1400, .07, .3); },
    parada: s => { s.tono(1250, .3, { w: 'triangle', v: .22 }); s.tono(1880, .4, { w: 'sine', v: .16 }); s.golpe(4000, .05, .3, 'highpass'); },
    recoger: s => { s.tono(520, .06, { w: 'triangle', v: .14 }); s.tono(780, .07, { w: 'triangle', v: .12, t: .05 }); },
    fabricar: s => { for (let i = 0; i < 3; i++) { s.golpe(1000, .06, .35, 'bandpass', { t: i * .13 }); s.tono(400 + i * 70, .07, { w: 'triangle', v: .16, t: i * .13 }); } },
    construir: s => { s.golpe(600, .09, .5); s.tono(150, .1, { w: 'triangle', v: .3, a: 100 }); s.golpe(700, .07, .35, 'lowpass', { t: .11 }); },
    romper: s => { s.golpe(900, .25, .5, 'lowpass', { a: 200 }); },
    comer: s => { for (let i = 0; i < 3; i++) s.golpe(700 + azar(500), .05, .3, 'bandpass', { t: i * .12, q: 3 }); },
    beber: s => { for (let i = 0; i < 4; i++) s.tono(260 + i * 50, .07, { w: 'sine', v: .16, t: i * .11, a: 340 + i * 60 }); },
    nivel: s => { [392, 494, 587, 784].forEach((f, i) => s.tono(f, .3, { w: 'triangle', v: .16, t: i * .09 })); },
    logro: s => { [294, 440, 587, 740, 880].forEach((f, i) => s.tono(f, .5, { w: 'triangle', v: .15, t: i * .11 })); },
    arco: s => { s.tono(300, .1, { w: 'triangle', a: 90, v: .25 }); s.golpe(2500, .12, .14, 'bandpass', { a: 900 }); },
    rodar: s => s.golpe(500, .2, .22, 'bandpass', { a: 200 }),
    paso: s => s.golpe(260 + azar(120), .05, .07),
    agua: s => s.golpe(900, .16, .12, 'bandpass', { a: 400, q: 2 }),
    error: s => { s.tono(180, .1, { v: .08 }); s.tono(140, .13, { v: .08, t: .09 }); },
    toque: s => s.tono(600, .035, { w: 'triangle', v: .09 }),
    puerta: s => { s.tono(120, .18, { w: 'sawtooth', a: 170, v: .07 }); s.golpe(400, .1, .3, 'lowpass', { t: .1 }); },
    cuerno: s => { for (const f of [98, 147, 196]) s.tono(f, 1.9, { w: 'sawtooth', v: .07, at: .25 }); },
    rugido: s => { s.tono(95, .9, { w: 'sawtooth', a: 48, v: .28, at: .08 }); s.golpe(420, .9, .4, 'lowpass', { a: 120 }); },
    trueno: s => { s.golpe(300, 1.6, .7, 'lowpass', { a: 60 }); },
    fuego: s => s.golpe(700, .35, .3, 'bandpass', { a: 250 }),
    portal: s => { [220, 330, 440, 660].forEach((f, i) => s.tono(f, 1.1, { w: 'sine', v: .12, t: i * .08, a: f * 1.5 })); },
    muerte: s => { [294, 277, 220, 147].forEach((f, i) => s.tono(f, .8, { w: 'triangle', v: .2, t: i * .3 })); },
    dormir: s => { [392, 330, 294, 196].forEach((f, i) => s.tono(f, 1, { w: 'sine', v: .14, t: i * .3 })); }
  },
  oir(k, x, y) {
    if (G.j && G.j.rem && x === undefined) { Red.a(G.j, ['so', k]); return; } if (x !== undefined) Red.cos(['ol', k, r2(x), r2(y)], x, y);
    if (!this.c || !this.fxs[k]) return; const j = yo();
    if (x !== undefined && j && hyp(x - j.x, y - j.y) > 15) return;
    const t = this.c.currentTime; if (t - (this.ult[k] || -9) < .045) return; this.ult[k] = t;
    this.fxs[k](this);
  },
  // Música generativa: bordón grave y lira en modo dórico
  tic() {
    if (!this.c || !Ajustes.musica || this.c.state !== 'running') return;
    const c = this.c; if (c.currentTime < this.prox - .15) return;
    const m = this.modo, esc = m === 'jefe' ? [0, 1, 3, 5, 7, 8, 10] : m === 'noche' || m === 'cripta' ? [0, 2, 3, 5, 7, 8, 10] : [0, 2, 3, 5, 7, 9, 10];
    const base = m === 'jefe' ? 110 : m === 'noche' ? 98 : m === 'cripta' ? 82 : 123.5, bpm = m === 'jefe' ? 132 : 66;
    const paso = 60 / bpm / 2, p = this.paso++, at = Math.max(0, this.prox - c.currentTime);
    const nota = (g, o) => base * Math.pow(2, (esc[((g % 7) + 7) % 7] + 12 * Math.floor(g / 7)) / 12) * (o || 1);
    const frase = Math.floor(p / 32), acorde = [0, 0, 5, 3, 0, 6, 4, 0][(p >> 3) % 8 + (frase % 2 ? 0 : 0)];
    if (p % 16 === 0) { this.tono(nota(acorde, .5), paso * 16, { w: 'triangle', v: .13, at: 1.1, m: 1, t: at }); this.tono(nota(acorde + 4, .5), paso * 16, { w: 'sine', v: .1, at: 1.5, m: 1, t: at }); }
    const descanso = m !== 'jefe' && frase % 3 === 2;
    if (!descanso && Math.random() < (m === 'jefe' ? .75 : p % 2 ? .22 : .52)) {
      this.mel = clamp((this.mel || 7) + elige([-2, -1, -1, 1, 1, 2, 3, -3]), 4, 15);
      const g = p % 8 === 0 ? acorde + 7 : this.mel;
      this.tono(nota(g, 1), .9, { w: 'triangle', v: .1, m: 1, t: at }); this.tono(nota(g, 2), .35, { w: 'sine', v: .035, m: 1, t: at });
    }
    if (m === 'jefe' && p % 2 === 0) this.golpe(130, .16, p % 8 === 0 ? .5 : .25, 'lowpass', { t: at });
    this.prox = Math.max(this.prox + paso, c.currentTime);
  }
};
