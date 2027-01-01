// ---------- Niebla: cada bioma se abre al vencer al jefe del anterior ----------
// w.niv guarda la etapa que pide cada casilla (0 = mar, siempre libre). Los altares, runas, criptas
// y el mercader de cada etapa quedan siempre alcanzables: si otro bioma los encierra, se abre un sendero.
G.etapa = 1;
function trazaNiveles(w) {
  const { ter, bio } = w, n = w.niv = new Uint8Array(W * HS), N = W / 2; for (let i = 0; i < n.length; i++) n[i] = ter[i] === AGUA ? 0 : bio[i];
  const pm = w.pois.filter(p => p.y < HS), disco = (x, y, R, k) => { for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) if (a * a + b * b <= R * R + 1) { const X = x + a, Y = y + b; if (X >= 0 && Y >= 0 && X < W && Y < HS) { const i = idx(X, Y); if (n[i] > k) n[i] = k; } } };
  const RAD = { inicio: 9, altar: 12, runa: 4, cripta: 6, criptaP: 6, mercader: 9, guarida: 8, raizR: 6 }, et = p => p.t === 'inicio' ? 1 : p.t === 'mercader' ? 2 : p.b; for (const p of pm) if (RAD[p.t]) disco(p.x, p.y, RAD[p.t], et(p));
  const cos = new Int32Array(N * N), pad = new Int32Array(N * N);
  for (let k = 1; k <= 5; k++) {
    // camino más barato desde el inicio (cubetas de Dial, en celdas de 2x2)
    cos.fill(1e9); const cub = [], mete = (c, i) => (cub[c] || (cub[c] = [])).push(i), ini = (W >> 2) * N + (W >> 2); cos[ini] = 0; pad[ini] = -1; mete(0, ini);
    for (let c = 0; c < cub.length; c++) { const q = cub[c]; if (!q) continue; for (let h = 0; h < q.length; h++) { const i = q[h]; if (cos[i] !== c) continue; const x = i % N, y = (i / N) | 0; for (let d = 0; d < 4; d++) { const X = x + (d === 0) - (d === 1), Y = y + (d === 2) - (d === 3); if (X < 1 || Y < 1 || X >= N - 1 || Y >= N - 1) continue; const t = idx(X * 2, Y * 2), v = n[t], p = ter[t] === AGUA ? 34 : v <= k ? 1 : 22 + (v - k) * 6, j = Y * N + X; if (c + p < cos[j]) { cos[j] = c + p; pad[j] = i; mete(c + p, j); } } } cub[c] = null; }
    const celda = p => (p.y >> 1) * N + (p.x >> 1), cerca = (t, m) => pm.filter(p => p.t === t && et(p) === k).sort((a, b) => cos[celda(a)] - cos[celda(b)]).slice(0, m); const metas = [...cerca('altar', 1), ...cerca('guarida', 1), ...cerca('runa', 2), ...cerca('cripta', 3), ...cerca('criptaP', 3), ...cerca('mercader', 1)];
    for (const m of metas) for (let i = celda(m), v = 0; i >= 0 && v < 4000; i = pad[i], v++) { const x = (i % N) * 2, y = ((i / N) | 0) * 2; if (n[idx(x, y)] > k || n[idx(x + 1, y + 1)] > k) disco(x + 1, y + 1, 4, k); }
  }
}
const bloqueado = k => k < W * HS && G.w.niv && G.w.niv[k] > G.etapa;
const bloqEn = (x, y) => { x = Math.floor(x); y = Math.floor(y); return enMapa(x, y) && bloqueado(idx(x, y)); };
function etapaDe() { if (Red.rol === 2) return clamp(G.w.abierto || 1, 1, 10); const J = G.j.stats.jefes; let e = 1; while (e < 10 && J[e]) e++; return Math.max(e, G.w.abierto || 1); }
const guardian = e => CR['jefe' + (e - 1)].n;
function fijaEtapa() { G.etapa = etapaDe(); G.disp = null; G.velo = pintaVelo(); }
// al caer un jefe: la niebla se retira en una onda desde donde murió
function abreEtapa(x, y) { const a = G.etapa, e = etapaDe(); if (e <= a) return; G.etapa = e; if (e <= 5) { G.disp = { n: e, x, y, t: 0 }; G.velo = pintaVelo(); } UI.cola.length = 0; setTimeout(() => { if (G.modo !== 'juego') return; UI.titular('Se abre: ' + BIO[e], e <= 5 ? 'La niebla retrocede. Míralo en tu mapa.' : 'La Raíz de Yggdrasil, en el círculo inicial, ya te puede llevar.'); Son.oir('cuerno'); }, 3600); }
const NEBP = { 2: ['#5d7d76', '#7c9c92', '#9dbab0', '#c3d8cf'], 3: ['#6a6d52', '#87896a', '#a6a785', '#c8c7a6'], 4: ['#7c97b5', '#9db6ce', '#c1d5e5', '#e8f2f9'], 5: ['#98804a', '#b89d5e', '#d5bd80', '#eedfae'] };
function pintaVelo() { const l = lienzo(W, HS), x = l.getContext('2d'), d = x.createImageData(W, HS), u = new Uint32Array(d.data.buffer), n = G.w.niv; for (let i = 0; i < n.length; i++) if (n[i] > G.etapa) { const X = i % W, Y = (i / W) | 0; u[i] = (col(NEBP[n[i]][(X + Y) % 6 < 2 ? 2 : 1]) & 0xffffff) | (0xe0 << 24); } x.putImageData(d, 0, 0); return l; }
const sprNube = (e, v) => memo('nb' + e + v, () => spr(44, 34, p => { const P = NEBP[e], o = { r: .25, d: .35 }; p.e(22, 20, 17, 11, P, Object.assign({ s: v + 1 }, o)); p.e(12, 23, 10, 8, P, Object.assign({ s: v + 4 }, o)); p.e(33, 22, 9.5, 8, P, Object.assign({ s: v + 7 }, o)); p.e(20 + v * 3, 12, 10, 8, P, Object.assign({ s: v + 9, b: .06 }, o)); }, null));
let NB = null, NX = null;
function dibNiebla(X0, Y0) {
  const n = G.w.niv, D = G.disp; if (!n || Y0 >= HS * T) return; const x0 = (X0 >> 4) - 2, x1 = ((X0 + VW) >> 4) + 2, y0 = (Y0 >> 4) - 1, y1 = Math.min(HS - 1, ((Y0 + VH) >> 4) + 2); const v = (x, y) => { if (x < 0 || y < 0 || x >= W || y >= HS) return 0; const e = n[idx(x, y)]; return e > G.etapa || (D && e === D.n && hyp(x - D.x, y - D.y) > D.t * 11 - 2) ? e : 0; };
  let hay = false; for (let y = y0; y <= y1 && !hay; y++) for (let x = x0; x <= x1; x++) if (v(x, y)) { hay = true; break; } if (!hay) return;
  if (!NB || NB.width !== VW || NB.height !== VH) { NB = lienzo(VW, VH); NX = NB.getContext('2d'); NX.imageSmoothingEnabled = false; } NX.clearRect(0, 0, VW, VH); const puffs = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const e = v(x, y); if (!e) continue; const px = x * 16 - X0, py = y * 16 - Y0, dentro = v(x - 1, y) && v(x + 1, y) && v(x, y - 1) && v(x, y + 1); if (dentro) { NX.fillStyle = NEBP[e][1]; NX.fillRect(px, py, 16, 16); } const h = hash(x, y, 41); if (!dentro || h < .42) { const a = G.t * (.35 + h * .5) + h * 40; puffs.push(sprNube(e, Math.floor(h * 97) % 3), Math.round(px - 14 + Math.sin(a) * 5), Math.round(py - 13 + Math.cos(a * .8) * 3)); } }
  for (let i = 0; i < puffs.length; i += 3) NX.drawImage(puffs[i], puffs[i + 1], puffs[i + 2]); cx.globalAlpha = .95; cx.drawImage(NB, 0, 0); cx.globalAlpha = 1;
}
function tocaNiebla(a) { const j = G.j, x = j.x + Math.cos(a) * .7, y = j.y + Math.sin(a) * .7; if (!bloqEn(x, y)) return; const e = G.w.niv[idx(Math.floor(x), Math.floor(y))]; if (Math.random() < .3) chispa(x, y - .3, 1, NEBP[e].slice(1), { v: 1.4, g: -.5, vz: 1 }); if (G.t - (G.avN || -99) > 7) { G.avN = G.t; UI.titular('La niebla cubre: ' + BIO[e], 'Se abre al vencer a ' + guardian(e) + '.'); Son.oir('portal'); vibrar(30); } }
