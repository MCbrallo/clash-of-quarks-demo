'use strict';
// Las armas del nivel 6, el del quark top. chorroB, conoMuerto y kaonDos son los premios del jefe y tresChorros la exclusiva de cinco sigma.
// Este archivo trae además la base que comparte con armas_n7.js. Estado propio, restos con física, marcas en el suelo, golpe con peso, radio y enganches.
// No hay líneas nuevas en juego.js ni en dibuja.js. Se envuelven armas9Paso y pintaArmas9, que ya se llaman desde allí.


const ORO67 = [1, 0.8, 0.3], AMAR67 = [1, 0.92, 0.32], CORAL67 = [1, 0.46, 0.3], NAR67 = [1, 0.55, 0.16], KS67 = [1, 0.58, 0.18], KL67 = [0.66, 0.42, 1], ROSA67 = [1, 0.42, 0.66];
const A67 = { G: null };
function a67() {
  if (A67.G !== G || (A67.tUlt !== undefined && G.t < A67.tUlt - 0.5)) Object.assign(A67, { G, tiros: [], fx: [], rest: [], marcas: [], tecs: [], E: null, lor: [] });      /* partida nueva, aunque reutilice el mismo G */
  A67.tUlt = G.t; return A67;
}
const PASOS67 = [], PINTAS67 = [];      // cada archivo añade aquí lo suyo
// El punto al que apunta el ratón, o d metros delante si no hay
function mira67(J, d) { const A = a67(); return A.E ? [A.E.apx, A.E.apy] : [J.x + J.fx * d, J.y + J.fy * d]; }
// El cono de un chorro. Lo que cae dentro, con la distancia s a lo largo del eje
function cono67(x, y, an, L, abre, w0, cb) { const ux = Math.cos(an), uy = Math.sin(an), ta = Math.tan(abre);
  for (const m of G.mon) { if (!vivo9(m)) continue; const dx = m.x - x, dy = m.y - y, s = dx * ux + dy * uy, r = R9(m); if (s < 0.2 || s > L + r) continue; if (Math.abs(dx * uy - dy * ux) > w0 + s * ta + r * 0.6) continue; cb(m, s); } }
// La carga con su signo. La de serie del juego y, para lo que no la tiene, el signo de la antimateria
const MASA67 = { chispa: 0.511, muon: 105.7, pion: 139.6, kaon: 493.7, proton: 938.3, neutron: 939.6 };
const NEUTRO67 = { neutron: 1, neutrino: 1, neutronLento: 1, jpsi: 1, ipsilon: 1, antihidrogeno: 1, positronio: 1 };      /* sin carga aunque la tabla de serie les deje algo de daño de Fotón, como el neutrón por su momento magnético */
function signo67(m) { const c = typeof carga === 'function' ? carga(m.t, m.anti) : 0; if (c) return c; if (NEUTRO67[m.t] || NEUTRO67[m.var] || (TIPOS[m.t] && TIPOS[m.t].neutro)) return 0; return (TABLA[0][m.t] || 0) > 0 ? (m.anti ? -1 : 1) : 0; }
function masa67(m) { return MASA67[m.t] || (TIPOS[m.t] && TIPOS[m.t].q === 3 ? 1000 : TIPOS[m.t] && TIPOS[m.t].q === 2 ? 500 : 100); }

// ---------- el golpe con peso ----------
// par es la parada de golpe, des el destello, tie el temblor. grieta raja el cristal y marca deja una quemadura que se enfría.
function golpe67(x, y, o) {
  if (o.par) G.parada = Math.max(G.parada, o.par); if (o.des) G.destello = Math.max(G.destello, o.des); if (o.tie) tiembla(o.tie);
  const r = o.r || 50; efecto({ k: 'luz', x, y, z: 0.9, dur: 0.28, col: o.col, r, fz: 2.2, lf: 0.35 });      /* poca luz sobre los personajes, para que no se quemen en blanco */
  if (typeof fxGolpe === 'function') fxGolpe(x, y, { col: o.col, r: r / 40, f: o.f === undefined ? 2 : o.f, para: 0, tiembla: 0, ang: o.ang, z: 0.9 });
  else efecto({ k: 'onda', x, y, z: 0.1, r0: 8, r1: r * 1.7, dur: 0.5, col: o.col, gr: 3 });
  if (o.grieta) { G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x, y, t0: G.t, frio: false }); while (G.calcos.length > 30) G.calcos.shift(); }
  if (o.marca) a67().marcas.push({ x, y, r: o.marca, col: o.col, t0: G.t, dur: 3.2 });
}
// Daño callado para lo secundario (rebotes, placas, fotones de una aniquilación). Pasa por la tabla de fuerzas y las piezas, pero no saca el aviso de fuerza mala,
// que con tantos golpes pequeños llenaría la pantalla de texto.
function dano67(m, f, d) {
  if (!m || m.muerto || m.est === 'nace') return false; const tb = TABLA[f]; if (!tb || !tb[m.t]) return false; const J = G.J;
  let v = d * tb[m.t] * (f === 0 ? J.m.danF : f === 1 ? J.m.danG : 1); if (m.t === 'nucleo' && typeof jefeArm === 'function') v *= jefeArm(m, f, v);
  m.hp -= v; m.golpe = 0.09; numero(m, v, tb[m.t] >= 2 ? AMAR : BLANCO); if (m.hp <= 0 && !m.muerto) mata(m, f); return true;
}
// Restos con física de verdad. Caen con gravedad, rebotan en el cristal y se frenan por rozamiento. Solo se ven.
function resto67(x, y, z, vx, vy, vz, col, tam, vida, reb) { const A = a67(); if (A.rest.length > 280) A.rest.shift(); A.rest.push({ x, y, z, vx, vy, vz, col, tam, vida, t0: G.t, reb: reb === undefined ? 0.45 : reb }); }
function estalla67(x, y, z, n, col, vmin, vmax, an, abre, vz, tam, vida) {
  for (let i = 0; i < n; i++) { const a = an + (azarV() - 0.5) * 2 * abre, v = vmin + azarV() * (vmax - vmin); resto67(x, y, z, Math.cos(a) * v, Math.sin(a) * v, vz * (0.4 + azarV() * 0.8), col, tam * (0.6 + azarV() * 0.8), vida * (0.6 + azarV() * 0.6)); } }
function pintaRestos67(t, dtR, P3) {
  const A = a67(), dt = Math.min(dtR, 0.05);
  for (const r of A.rest) { r.vz -= 24 * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt;
    if (r.z < 0) { r.z = 0; if (r.vz < -1.5) { r.vz = -r.vz * r.reb; r.vx *= 0.72; r.vy *= 0.72; } else { r.vz = 0; const f = Math.exp(-6 * dt); r.vx *= f; r.vy *= f; } }
    const u = (t - r.t0) / r.vida; if (u >= 1) { r.fin = 1; continue; } const k = 1 - u * u, p = P3(r.x, r.y, r.z), g = P3(r.x, r.y, 0), c = mezcla(BLANCO, r.col, Math.min(1, u * 3));
    PIN.sombra(g[0], g[1], r.tam * 1.3, r.tam * 0.55, 0.3 * k); PIN.mancha(p[0], p[1], r.tam * 2.6, r.tam * 2.6, r.col, 0.55 * k, 1.6); PIN.punto(p[0], p[1], c, k, r.tam > 2.2 ? 2 : 1); }
  A.rest = A.rest.filter(r => !r.fin);
}
function pintaMarcas67(t, P3) {
  const A = a67();
  for (const q of A.marcas) { const u = (t - q.t0) / q.dur; if (u >= 1) { q.fin = 1; continue; } const g = P3(q.x, q.y, 0), R = q.r * M.PXM, k = 1 - u;
    PIN.sombra(g[0], g[1], R, R * M.SE, 0.32 * k); PIN.anillo(g[0], g[1], R * 0.8, 2, q.col, 0.5 * k * k, true); PIN.mancha(g[0], g[1], R * 0.7, R * 0.4, q.col, 0.35 * k * k * k, 1.5);
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + q.t0, b = 0.5 + 0.5 * Math.sin(t * 9 + i * 2); PIN.punto(g[0] + Math.cos(a) * R * 0.6, g[1] + Math.sin(a) * R * 0.6 * M.SE, mezcla(q.col, BLANCO, 0.3), b * k * k, 1); } }
  A.marcas = A.marcas.filter(q => !q.fin);
}
// Un haz con volumen entre dos puntos de pantalla. Cuerpo sólido de w píxeles, halo, núcleo blanco y nudos que corren.
// o: { fil (hebras que se enroscan), luz (fuerza del foco), v (px/s de los nudos), nucleo (0..1) }
function haz67(a, b, w, col, al, o) {
  if (al <= 0.01) return; o = o || {}; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, t = G.t, cl = mezcla(col, BLANCO, 0.5);
  PIN.linea(a[0], a[1], b[0], b[1], w * 2, col, 0.16 * al, 3);      // halo
  PIN.linea(a[0], a[1], b[0], b[1], w, col, 0.62 * al, 1.6);        // cuerpo. Con poca opacidad, porque la luz se suma y lo de color acaba blanco
  if (o.nucleo !== 0) PIN.linea(a[0], a[1], b[0], b[1], Math.max(1.2, w * 0.32 * (o.nucleo || 1)), mezcla(col, BLANCO, 0.45), 0.8 * al, 1.3);      // núcleo caliente
  const pz = Math.max(9, w * 3), v = o.v === undefined ? 240 : o.v; for (let q = ((t * v) % pz + pz) % pz; q < L; q += pz) { const e = 1 - Math.pow(Math.abs(2 * q / L - 1), 6); PIN.mancha(a[0] + ux * q, a[1] + uy * q, w * 1.1, w * 1.1, cl, 0.4 * al * e, 1.6); }
  for (let h = 0; h < (o.fil || 0); h++) { let px = a[0], py = a[1]; const n = Math.min(18, Math.max(4, Math.round(L / 8))); for (let k = 1; k <= n; k++) { const sv = k / n, off = Math.sin(sv * L * 0.12 - t * 26 + h * 3.1) * w * 0.9 * Math.min(1, Math.sin(sv * Math.PI) * 3), x = a[0] + dx * sv + nx * off, y = a[1] + dy * sv + ny * off; PIN.linea(px, py, x, y, 1.4, cl, 0.7 * al, 1.4); px = x; py = y; } }
  if (o.luz) foco(a[0] + CX, a[1] + CY, w * 3 + 10, col, o.luz * al, 0.25 * al, b[0] + CX, b[1] + CY);
}
// Algo que vuela, con cabeza y cola que se afila. De C (cola) a H (cabeza), en pantalla. r es el radio de la cabeza
function cometa67(C, H, r, col, al, o) {
  if (al <= 0.01) return; o = o || {}; const n = 5, cl = mezcla(col, BLANCO, 0.6);
  for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n, a = [H[0] + (C[0] - H[0]) * u0, H[1] + (C[1] - H[1]) * u0], b = [H[0] + (C[0] - H[0]) * u1, H[1] + (C[1] - H[1]) * u1], w = r * 1.5 * (1 - u0 * 0.85), k = 1 - u0 * 0.8;
    PIN.linea(a[0], a[1], b[0], b[1], w * 1.8, col, 0.15 * al * k, 3); PIN.linea(a[0], a[1], b[0], b[1], w, col, 0.6 * al * k, 1.6); if (i < 2) PIN.linea(a[0], a[1], b[0], b[1], Math.max(1.2, w * 0.3), cl, 0.75 * al * k, 1.3); }
  PIN.mancha(H[0], H[1], r * 2.4, r * 2.4, col, 0.4 * al, 1.6); PIN.mancha(H[0], H[1], r * 1.1, r * 1.1, col, 0.75 * al, 1.8); PIN.disco(H[0], H[1], r * 0.4, cl, 0.85 * al); if (r < 6) PIN.punto(H[0], H[1], BLANCO, al, 2);
  if (o.chispas && SUENA && azarV() < o.chispas) { const dx = H[0] - C[0], dy = H[1] - C[1], L = Math.hypot(dx, dy) || 1; G.part.push({ x: H[0] + CX + entV(-r, r), y: H[1] + CY + entV(-r, r), vx: -dx / L * entV(20, 70) + entV(-30, 30), vy: -dy / L * entV(20, 70) + entV(-30, 30), g: 60, v: entV(0.2, 0.4), t: 0, c0: cl, c1: col, tam: azarV() < 0.3 ? 2 : 1 }); }
}
// Un cono lleno de luz, sin contorno de alambre. Vértice a, ángulo ang y largo Lp en pantalla, medio ángulo ab
function conoLuz67(a, ang, ab, Lp, col, al) {      // un cono relleno de un solo trazo y manchas suaves. Antes ocho manchas sumadas dejaban el centro en blanco
  if (typeof fxConoRelleno === 'function') fxConoRelleno(a[0], a[1], Math.cos(ang), Math.sin(ang), Lp, Math.max(ab, 0.12), 1.2, col, 0.55 * Math.min(1, al));
  for (let i = 1; i <= 6; i++) { const r = Lp * i / 6.5, w = Math.max(4, Math.tan(ab) * r); PIN.mancha(a[0] + Math.cos(ang) * r, a[1] + Math.sin(ang) * r, w * 1.25, w, col, 0.13 * al, 1.2); } }
// Una bola con núcleo y halo
function bola67(p, r, col, al) { PIN.mancha(p[0], p[1], r * 2.4, r * 2.4, col, 0.35 * al, 1.5); PIN.mancha(p[0], p[1], r, r, col, 0.8 * al, 1.7); PIN.disco(p[0], p[1], r * 0.42, mezcla(col, BLANCO, 0.45), 0.9 * al); }

// ---------- la radio: la primera vez que sale cada cosa, una frase de física ----------
const RADIO67 = {};
const OIDO67 = {};
function habla67(id) {
  if (OIDO67[id]) return; OIDO67[id] = 1; const R = RADIO67[id]; if (!R || typeof window === 'undefined' || !window.radioJuego) return;
  let g = null; try { g = window.__coq && __coq.guarda && __coq.guarda(); } catch (e) { } if (g) { g.oido67 = g.oido67 || {}; if (g.oido67[id]) return; g.oido67[id] = 1; }
  setTimeout(() => { try { window.radioJuego(R[0], 6.5, R[1]); } catch (e) { } }, 350);
}

// ---------- sonido ----------
const SON67 = {
  jet: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.22, vol: 0.32, f: [600, 3400, 900], q: 1.4, buf: 'rosa', pan: p }); S.tono({ f: [140, 60], dur: 0.2, vol: 0.28, pan: p }); }),
  sv: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.6, f: [8000, 5000], tipo: 'highpass', pan: p }); S.tono({ f: [120, 38], dur: 0.45, vol: 0.5, pan: p }); S.ruido({ dur: 0.4, vol: 0.3, f: [2600, 300], buf: 'crepita', pan: p, rev: 0.4 }); S.granos(4, 0.25, 0.2, 700, 2600, p, 0.3); }),
  zumbaB: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [880, 1320], dur: 0.2, tipo: 'triangle', vol: 0.03, pan: p, rev: 0.5 }); }),
  cono: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.8, vol: 0.28, f: [300, 1400, 200], q: 3, tipo: 'bandpass', pan: p, rev: 0.5 }); S.tono({ f: [95, 70], dur: 0.7, tipo: 'sawtooth', vol: 0.06, lp: [500, 200], pan: p }); }),
  gluon: (x, y) => son9(S => { if (!S.puede('glu67', 0.07)) return; const p = S.pan(x, y); S.ruido({ dur: 0.06, vol: 0.08, f: [2000, 4000], q: 3, buf: 'crepita', pan: p }); }),
  rosco: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [70, 30], dur: 0.6, vol: 0.55, pan: p }); S.ruido({ dur: 0.5, vol: 0.35, f: [1200, 120], tipo: 'lowpass', pan: p, rev: 0.5 }); S.ruido({ dur: 0.012, vol: 0.5, f: [7000, 5000], tipo: 'highpass', pan: p }); }),
  kaon: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [660, 660], dur: 0.18, tipo: 'square', vol: 0.025, trem: 24, pan: p }); S.tono({ f: [440, 440], dur: 0.18, tipo: 'square', vol: 0.025, trem: 24, pan: p, ret: 0.02 }); }),
  decide: (x, y, largo) => son9(S => { const p = S.pan(x, y); S.tono({ f: largo ? [440, 400] : [660, 700], dur: 0.25, vol: 0.06, pan: p, rev: 0.6 }); }),
  kaonPum: (x, y, largo) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.6, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: largo ? [100, 30] : [160, 50], dur: 0.4, vol: 0.45, pan: p }); S.ruido({ dur: 0.35, vol: 0.3, f: [3000, 500], buf: 'crepita', pan: p }); S.zap(0.2, 0.08, 2600, 700, p, 0.4); }),
  haces: (x, y) => son9(S => { const p = S.pan(x, y); S.zap(0.22, 0.1, 600, 3200, p - 0.4, 0.3); S.zap(0.22, 0.1, 620, 3300, p + 0.4, 0.3); }),
  tres: (x, y) => son9(S => { const p = S.pan(x, y); for (let i = 0; i < 3; i++) S.tono({ f: [150 - i * 20, 40], dur: 0.35, vol: 0.4, pan: p + (i - 1) * 0.3, ret: i * 0.035 }); S.ruido({ dur: 0.015, vol: 0.7, f: [9000, 6000], tipo: 'highpass', pan: p }); S.ruido({ dur: 1.1, vol: 0.35, f: [5000, 300], buf: 'crepita', pan: p, rev: 0.6 }); }),
};
// El tiro de serie de cada fuerza calla con estas armas, que traen su propio sonido
{ const _tiro67 = Sonido.prototype.tiro; Sonido.prototype.tiro = function (k) { try { const I = INSTRUMENTOS[G.J.inst[k]]; if (I && I.a67) return; } catch (e) { } return _tiro67.call(this, k); }; }

// ---------- registro ----------
// Las fichas van en ARMAS9 y los ids en ORDEN9. Así niveles.js las encuentra, y armas9.js les pone el icono y las mete en la taquilla y en el HUD.
function registra67(id, ficha, fila, dibujo, radio) {
  ARMAS9[id] = Object.assign({ id, pz: 'x' + id }, ficha); if (!ORDEN9.includes(id)) ORDEN9.push(id); DIBUJO9[id] = dibujo; RADIO67[id] = radio;
  if (ficha.tipo === 'tec') TECNICAS[id] = fila; else INSTRUMENTOS[id] = fila;
  const fam = ficha.tipo === 'tec' ? 4 : ficha.fam; if (!MEJORAS.some(q => q.id === 'x' + id)) MEJORAS.push(ficha.tipo === 'tec' ? { id: 'x' + id, fam, n: ficha.n, tec: id, ops: [] } : { id: 'x' + id, fam, n: ficha.n, inst: id, ops: [] });
}

// ---------- los enganches ----------
{ let roto = false; const _paso9 = armas9Paso; armas9Paso = function (dt, E) { _paso9(dt, E); const A = a67(); if (E) A.E = { apx: E.apx, apy: E.apy };
    for (const f of PASOS67) { try { f(dt, E); } catch (e) { if (!roto) { roto = true; console.warn('armas67 paso', e); } } } };
  const _pinta9 = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bocaX, bocaY) { _pinta9(J, t, dtR, pj, bocaX, bocaY); if (A67.G !== G) return;
    const P3 = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; }, bocaS = [pj[0] + bocaX - CX, pj[1] + bocaY - CY];
    try { pintaMarcas67(t, P3); for (const f of PINTAS67) f(J, t, dtR, P3, bocaS); pintaRestos67(t, dtR, P3); } catch (e) { if (!roto) { roto = true; console.warn('armas67 pinta', e); } } }; }
// Los tiros y efectos propios. Cada uno es { k } y se pasa con PASO67[k] y se pinta con PINTA67[k].
const PASO67 = {}, PINTA67 = {};
PASOS67.push((dt) => { const A = a67(), viejos = A.tiros; A.tiros = []; A.tiros = viejos.filter(s => PASO67[s.k] ? PASO67[s.k](s, dt) : false).concat(A.tiros); A.fx = A.fx.filter(f => G.t - f.t0 < f.dur + 0.05); });
PINTAS67.push((J, t, dtR, P3, bocaS) => { const A = a67(); for (const s of A.tiros) if (PINTA67[s.k]) PINTA67[s.k](s, t, dtR, P3); for (const f of A.fx) { const u = (t - f.t0) / f.dur; if (u >= 0 && u <= 1 && PINTA67[f.k]) PINTA67[f.k](f, t, dtR, P3, u); }
  // el fogonazo propio de la boca, del color de cada arma
  const I0 = INSTRUMENTOS[J.inst[J.kTiro]], eT = t - J.tTiro; if (I0 && I0.a67 && I0.boca && eT >= 0 && eT < 0.14 && !G.fin) { const k = 1 - eT / 0.14; PIN.mancha(bocaS[0], bocaS[1], 16 + 12 * k, 16 + 12 * k, I0.boca, 0.85 * k, 1.8); PIN.anillo(bocaS[0], bocaS[1], 4 + 16 * (1 - k), 2, I0.boca, k); foco(bocaS[0] + CX, bocaS[1] + CY, 26, I0.boca, 1.5 * k, 0.6 * k); } });

// =====================================================================
// G12. Chorro b. El chorro de hadrones sale del vértice primario. Lleva dentro un mesón B que vive 1,5 picosegundos, pero va casi a la luz
// y vuela un trecho antes de deshacerse. Ese segundo punto, el vértice desplazado, es como los detectores reconocen el quark fondo.
const VUELO_B = 3.6;
DISPARA.chorroB = function (J, I, bx, by) {
  const A = a67(), ux = J.fx, uy = J.fy, an = Math.atan2(uy, ux), L = I.alcance * J.m.alcG; let s1 = L, hay = false;
  cono67(bx, by, an, L, 0.2, 0.45, (m, s) => { if (!hadron9(m)) return; pega9(m, 1, I.dano, bx, by); m.kx += ux * 3; m.ky += uy * 3; if (s < s1) { s1 = s; hay = true; } });
  const sv = Math.max(2, Math.min(s1 + VUELO_B * J.m.alcG, pared9(bx, by, ux, uy) - 0.4));
  A.tiros.push({ k: 'jetB', x0: bx, y0: by, ux, uy, L, t0: G.t, sem: azarV() * 99, hit: hay ? s1 : 0, dur: 0.4 });
  A.tiros.push({ k: 'mesB', x0: bx, y0: by, ux, uy, s: 0, sv, t0: G.t, v: 19 });
  SON67.jet(bx, by); tiembla(1.8); habla67('chorroB');
};
PASO67.jetB = (s) => G.t - s.t0 < s.dur;
PASO67.mesB = (b, dt) => {
  b.s = Math.min(b.sv, b.s + b.v * dt); b.x = b.x0 + b.ux * b.s; b.y = b.y0 + b.uy * b.s; if (b.s < b.sv) return true;
  const A = a67(), x = b.x, y = b.y, an = Math.atan2(b.uy, b.ux);
  // el B se deshace en el vértice desplazado. Sale un D y piones, todos hacia delante porque el B iba muy deprisa
  for (const m of G.mon) { if (!vivo9(m) || !hadron9(m)) continue; const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy) || 0.1; if (d < 2.4 + R9(m)) { pega9(m, 1, 40, x, y); m.kx += dx / d * 6; m.ky += dy / d * 6; } }
  const tr = []; for (let i = 0; i < 4; i++) { const a = an + (i - 1.5) * 0.4 + (azar() - 0.5) * 0.12, ux = Math.cos(a), uy = Math.sin(a), l = 3 + azar() * 1.2; tr.push([a, l]); enLinea9(x, y, ux, uy, l, 0.55, (m) => { if (hadron9(m)) pega9(m, 1, 15, x, y); }); }
  A.fx.push({ k: 'svB', x, y, x0: b.x0, y0: b.y0, an, tr, t0: G.t, dur: 0.9 });
  golpe67(x, y, { par: 0.065, tie: 3.6, col: AMAR67, r: 50, grieta: true, marca: 1.6, ang: an, f: 1.2 });
  estalla67(x, y, 0.9, 16, AMAR67, 4, 13, an, 1.2, 7, 2.2, 1.1); texto(x, y + 2.2, 'displaced vertex', ORO67); SON67.sv(x, y);
  return false;
};
PINTA67.jetB = (s, t, dtR, P3) => {
  const ed = t - s.t0, u = clamp(ed / 0.1, 0, 1), k = ed < 0.12 ? 1 : clamp(1 - (ed - 0.12) / 0.28, 0, 1), L = s.L * (1 - Math.pow(1 - u, 3));
  const a = P3(s.x0, s.y0, 0.9), e = P3(s.x0 + s.ux * L, s.y0 + s.uy * L, 0.9), Lp = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, ang = Math.atan2(e[1] - a[1], e[0] - a[0]);
  // el cuerpo del chorro: un cono de hadrones con volumen, color brasa
  conoLuz67(a, ang, 0.22, Lp, [0.95, 0.28, 0.2], 1.15 * k);      /* brasa más honda y sin núcleo blanco. Las capas suman luz y el coral claro acababa en blanco en el centro */
  haz67(a, e, 5 * k + 1.5, [1, 0.34, 0.22], 0.34 * k, { fil: 2, luz: 0.6, nucleo: 0 });
  // pocos hadrones gordos, cada uno con su cola
  for (let i = 0; i < 6; i++) { const da = (h1(i, s.sem) - 0.5) * 0.38, v = 0.75 + 0.4 * h1(i, s.sem + 3), d = Math.min(L, s.L * v * Math.min(1, ed / 0.16)), an = Math.atan2(s.uy, s.ux) + da, ux = Math.cos(an), uy = Math.sin(an);
    const H = P3(s.x0 + ux * d, s.y0 + uy * d, 0.9), T = P3(s.x0 + ux * Math.max(0, d - 2), s.y0 + uy * Math.max(0, d - 2), 0.9); cometa67(T, H, 4.5, [CORAL67, NAR67, ROSA_P][i % 3], 0.95 * k); }
  PIN.mancha(a[0], a[1], 18 * k, 14 * k, [1, 0.32, 0.2], 0.5 * k, 1.5);
  if (ed < 0.9) { const g = P3(s.x0, s.y0, 0); PIN.anillo(g[0], g[1], 10 + 4 * Math.sin(t * 20), 2.5, AMAR67, 0.7 * (1 - ed / 0.9)); }      // el vértice primario
};
PINTA67.mesB = (b, t, dtR, P3) => {
  const g0 = P3(b.x0, b.y0, 0), g1 = P3(b.x, b.y, 0), gs = P3(b.x0 + b.ux * b.sv, b.y0 + b.uy * b.sv, 0), H = P3(b.x, b.y, 0.9), u = b.s / b.sv;
  if (typeof fxRelleno === 'function') { const lq = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]) || 1; if (PIN.sombraR) PIN.sombraR((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, (g1[0] - g0[0]) / lq, (g1[1] - g0[1]) / lq, lq / 2 + 6, 9, 0.3, 0.2, 0.8); fxRelleno(g0[0], g0[1], g1[0], g1[1], 4, AMAR67, 0.45); } else PIN.linea(g0[0], g0[1], g1[0], g1[1], 2.5, AMAR67, 0.55, 2.2, 7, t * 40);      // la traza del B en el suelo: el hueco entre los dos vértices. banda rellena, no raya de puntos
  // el aviso del vértice desplazado: una cruz amarilla en el suelo dentro de una zona que se llena mientras el B llega
  const R = 2.2 * M.PXM; if (typeof fxZona === 'function') fxZona(gs[0], gs[1], R, u, AMAR67, 0.9); else PIN.anillo(gs[0], gs[1], R, 2.5, AMAR67, 0.8);
  for (const sg of [-1, 1]) { const c = R * 0.7; if (typeof fxBanda === 'function') fxBanda(gs[0] - c, gs[1] - c * M.SE * sg, gs[0] + c, gs[1] + c * M.SE * sg, 3 + 2 * u, AMAR67, 0.5 + 0.5 * u); }
  const C = P3(b.x - b.ux * 2, b.y - b.uy * 2, 0.9); cometa67(C, H, 6, ORO67, 1, { chispas: 0.6 }); PIN.anilloVivo(H[0], H[1], 10 + 3 * Math.sin(t * 40), 1.6, AMAR67, 0.9);
  foco(H[0] + CX, H[1] + CY, 26, ORO67, 1.4, 0.3); rotulo9('b' + b.t0, b.x, b.y + 1.4, 'B', AMAR67);
};
PINTA67.svB = (f, t, dtR, P3, u) => {
  const k = 1 - u, P = P3(f.x, f.y, 0.9), e = Math.min(1, u * 5), g = P3(f.x, f.y, 0);
  if (u < 0.25) { const q = 1 - u / 0.25; PIN.mancha(P[0], P[1], 44 * q + 14, 36 * q + 12, AMAR67, 0.7 * q, 1.4); PIN.mancha(P[0], P[1], 14 * q, 12 * q, BLANCO, 0.8 * q, 1.2); }
  // la cruz del vértice desplazado se queda marcada en el suelo
  for (const sg of [-1, 1]) { const c = 1.6 * M.PXM; if (typeof fxBanda === 'function') fxBanda(g[0] - c, g[1] - c * M.SE * sg, g[0] + c, g[1] + c * M.SE * sg, 4 * k + 1, AMAR67, 0.8 * k); }
  for (const [a, l] of f.tr) { const ux = Math.cos(a), uy = Math.sin(a), d = l * Math.min(1, u * 3), H = P3(f.x + ux * d, f.y + uy * d, 0.9), T = P3(f.x + ux * Math.max(0, d - 2.2), f.y + uy * Math.max(0, d - 2.2), 0.9); haz67(P, H, 3, AMAR67, 0.45 * k); cometa67(T, H, 5.5, AMAR67, k);
    // cada traza, prolongada hacia atrás, no pasa por el vértice primario. Así se reconoce el B
    const B = P3(f.x - ux * 3.4, f.y - uy * 3.4, 0.9); PIN.linea(P[0], P[1], B[0], B[1], 1.6, AMAR67, 0.6 * k, 1.6, 4, 0); }
  const g0 = P3(f.x0, f.y0, 0.9); PIN.anillo(g0[0], g0[1], 8, 2.5, BLANCO, 0.7 * k);
  foco(P[0] + CX, P[1] + CY, 60, AMAR67, 1.6 * k, 0.3 * k);
};

// =====================================================================
// G13. Cono muerto. Un quark pesado no puede soltar gluones dentro de un ángulo m/E alrededor de su camino.
// La bola naranja suelta gluones solo hacia los lados. Al frenar, E baja y el cono se abre. Al final se deshace en un anillo con el hueco delante.
DISPARA.conoMuerto = function (J, I, bx, by) {
  a67().tiros.push({ k: 'cq', x0: bx, y0: by, x: bx, y: by, ux: J.fx, uy: J.fy, v0: 17, v: 17, s: 0, t0: G.t, tE: G.t, L: I.alcance * J.m.alcG, th: 0.25, glu: 0 });
  SON67.cono(bx, by); tiembla(2.2); habla67('conoMuerto');
};
const thCono = (v, v0) => 0.25 + 0.55 * (1 - v / v0);      // el ángulo del cono crece al frenar, porque es la masa partida por la energía
PASO67.cq = (c, dt) => {
  const A = a67(), q = G.t - c.t0; c.v = c.v0 * Math.exp(-0.75 * q); c.s += c.v * dt; c.x = c.x0 + c.ux * c.s; c.y = c.y0 + c.uy * c.s; c.th = thCono(c.v, c.v0);
  const fin = c.s >= c.L || q > 1.25 || Math.abs(c.x) > LIM.x + 0.3 || c.y < LIM.y0 - 0.6 || c.y > LIM.y1 + 0.3;
  if (!fin && G.t - c.tE >= 0.065) { c.tE = G.t; const an = Math.atan2(c.uy, c.ux);
    for (const sg of [-1, 1]) { const a = an + sg * (c.th + 0.08 + azar() * 0.5); A.tiros.push({ k: 'glu', x: c.x, y: c.y, a, sg, v: 15, t0: G.t, cam: [], no: {} }); } c.glu += 2; SON67.gluon(c.x, c.y); }
  if (!fin) return true;
  // se deshace: un anillo de gluones por todas partes menos dentro del cono de delante
  const x = clamp(c.x, -LIM.x, LIM.x), y = clamp(c.y, LIM.y0, LIM.y1), an = Math.atan2(c.uy, c.ux);
  for (const m of G.mon) { if (!vivo9(m) || !hadron9(m)) continue; const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy) || 0.1; if (d < 1 || d > 4.2 + R9(m)) continue; let da = Math.abs(Math.atan2(dy, dx) - an); if (da > Math.PI) da = 6.283 - da; if (da < c.th) continue; pega9(m, 1, jefe9(m) ? 14 : 24, x, y); m.kx += dx / d * 7; m.ky += dy / d * 7; }
  A.fx.push({ k: 'rosco', x, y, an, th: c.th, t0: G.t, dur: 0.75 }); golpe67(x, y, { par: 0.06, tie: 4, col: QG, r: 56, grieta: true, marca: 2, f: 1.5 });
  for (let i = 0; i < 18; i++) { const a = an + c.th + (i / 18) * (6.283 - 2 * c.th); resto67(x, y, 0.9, Math.cos(a) * (7 + azarV() * 6), Math.sin(a) * (7 + azarV() * 6), 5 + azarV() * 5, i % 2 ? QG : NAR67, 2.2, 1.1); }
  SON67.rosco(x, y);
  return false;
};
PASO67.glu = (g, dt) => {
  const q = G.t - g.t0; g.a += g.sg * 1.2 * dt; g.x += Math.cos(g.a) * g.v * dt; g.y += Math.sin(g.a) * g.v * dt; g.cam.push([g.x, g.y]); if (g.cam.length > 9) g.cam.shift();
  for (const m of G.mon) { if (!vivo9(m) || g.no[m.id] || !hadron9(m)) continue; if (Math.hypot(m.x - g.x, m.y - g.y) < R9(m) + 0.45) { g.no[m.id] = 1; pega9(m, 1, INSTRUMENTOS.conoMuerto.dano * (jefe9(m) ? 0.3 : 0.7), g.x - Math.cos(g.a), g.y - Math.sin(g.a)); efecto({ k: 'impG', x: m.x, y: m.y, z: (m.z || 0) + 0.8, dur: 0.22, ang: g.a }); return false; } }
  return q < 0.3;
};
// El vacío del cono, una cuña de suelo oscuro de verdad delante de (x, y) en la dirección an, con medio ángulo th y largo L metros
function vacio67(x, y, an, th, L, al, P3) {
  for (let i = 1; i <= 7; i++) { const f = i / 7.4, c = P3(x + Math.cos(an) * L * f, y + Math.sin(an) * L * f, 0.05), r = Math.max(5, L * f * Math.tan(th) * M.PXM); PIN.sombra(c[0], c[1], r * 1.1, r * 0.85, 0.7 * al); }
  const H = P3(x, y, 0.05); for (const sg of [-1, 1]) { const E = P3(x + Math.cos(an + sg * th) * L, y + Math.sin(an + sg * th) * L, 0.05); if (typeof fxBanda === 'function') fxBanda(H[0], H[1], E[0], E[1], 2.4, QG, 0.75 * al); PIN.mancha(E[0], E[1], 6, 5, QG, 0.7 * al, 1.4); }
}
PINTA67.cq = (c, t, dtR, P3) => {
  const H = P3(c.x, c.y, 0.9), an = Math.atan2(c.uy, c.ux);
  vacio67(c.x, c.y, an, c.th, 3.6, 1, P3);      // el cono muerto: delante no hay gluones, el suelo se queda a oscuras
  rotulo9('cm' + c.t0, c.x + c.ux * 2.4, c.y + c.uy * 2.4 + 1.4, 'θ = m / E', [0.75, 1, 0.8]);
  // la corona de gluones que sale hacia los lados, nunca hacia delante
  for (let i = 0; i < 6; i++) { const sg = i % 2 ? 1 : -1, a = an + sg * (c.th + 0.15 + 0.55 * h1(i, Math.floor(t * 14))), l = 1.3 + 0.6 * h1(i, 5), E = P3(c.x + Math.cos(a) * l, c.y + Math.sin(a) * l, 0.9); haz67(H, E, 3, QG, 0.75, { nucleo: 0.6 }); }
  const C = P3(c.x - c.ux * 2.4, c.y - c.uy * 2.4, 0.9); cometa67(C, H, 9, NAR67, 1, { chispas: 0.5 }); PIN.lente(H[0], H[1], 24, 3);
  for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.094; PIN.mancha(H[0] + Math.cos(a) * 11, H[1] + Math.sin(a) * 7, 4.5, 4.5, [QR, QG, QB][i], 1, 1.3); }      // su carga de color
  foco(H[0] + CX, H[1] + CY, 40, NAR67, 1.6, 0.3); const g = P3(c.x, c.y, 0); PIN.sombra(g[0], g[1], 14, 6, 0.45);
};
PINTA67.glu = (g, t, dtR, P3) => {
  const n = g.cam.length; if (n < 2) return; const k = clamp(1 - (t - g.t0) / 0.3, 0, 1), T = P3(g.cam[0][0], g.cam[0][1], 0.9), H = P3(g.x, g.y, 0.9);
  haz67(T, H, 3.4, QG, k, { fil: 3, nucleo: 0.7 });      // el gluon es un muelle: el tubo verde lleva sus hebras enroscadas
  PIN.mancha(H[0], H[1], 9, 9, QG, k, 1.5); PIN.mancha(H[0], H[1], 4, 4, BLANCO, k, 1.2);
};
PINTA67.rosco = (f, t, dtR, P3, u) => {
  const k = 1 - u, g = P3(f.x, f.y, 0), P = P3(f.x, f.y, 0.9), e = 1 - Math.pow(1 - Math.min(1, u * 5), 2), Rm = 0.8 + 3.4 * e;
  vacio67(f.x, f.y, f.an, f.th, Rm + 0.6, k, P3);      // el hueco del cono, oscuro, en medio del anillo
  if (u < 0.2) { const q = 1 - u / 0.2; PIN.mancha(P[0], P[1], 56 * q + 12, 46 * q + 10, QG, q, 1.4); PIN.mancha(P[0], P[1], 18 * q, 16 * q, BLANCO, q, 1.2); }
  // el dónut: siete chorros gordos alrededor, ninguno dentro del cono
  const n = 7; for (let i = 0; i < n; i++) { const a = f.an + f.th + (i + 0.5) / n * (6.283 - 2 * f.th), r0 = P3(f.x + Math.cos(a) * 0.9, f.y + Math.sin(a) * 0.9, 0.9), r1 = P3(f.x + Math.cos(a) * Rm, f.y + Math.sin(a) * Rm, 0.9); haz67(r0, r1, 6, i % 2 ? QG : [0.6, 1, 0.5], k, { fil: 2 }); PIN.mancha(r1[0], r1[1], 12, 10, QG, k, 1.5); }
  PIN.anilloVivo(g[0], g[1], Rm * M.PXM, 2.4 * k + 0.6, QG, 0.8 * k); foco(P[0] + CX, P[1] + CY, Rm * M.PXM, QG, 1.6 * k, 0.3 * k);
};

// =====================================================================
// W7. Kaón de dos vidas. El kaón neutro nace siendo dos estados a la vez. El corto se deshace enseguida en dos piones.
// El largo vive unas 570 veces más y da tres. Mientras vuela se ven los dos futuros en el suelo. Al decidirse, uno se apaga.
const T_KS = 0.17;
DISPARA.kaonDos = function (J, I, bx, by) {
  const largo = azar() < 0.5, v = I.vel;
  a67().tiros.push({ k: 'k0', x0: bx, y0: by, x: bx, y: by, ux: J.fx, uy: J.fy, v, t0: G.t, largo, sab: false, tL: 0.85, dL: Math.min(v * 0.85, pared9(bx, by, J.fx, J.fy) - 0.4), dS: v * T_KS });
  SON67.kaon(bx, by); tiembla(1.4); habla67('kaonDos');
};
PASO67.k0 = (k, dt) => {
  const q = G.t - k.t0; k.x += k.ux * k.v * dt; k.y += k.uy * k.v * dt;
  if (!k.sab && q >= T_KS) { k.sab = true; if (!k.largo) return kaonDecae(k, null); SON67.decide(k.x, k.y, true); efecto({ k: 'onda', x: k.x, y: k.y, z: 0.9, r0: 6, r1: 40, dur: 0.3, col: KL67, gr: 3 }); }
  let hit = null; for (const m of G.mon) { if (!vivo9(m)) continue; if (Math.hypot(m.x - k.x, m.y - k.y) < R9(m) + 0.4) { hit = m; break; } }
  if (hit) return kaonDecae(k, hit);
  if (q >= k.tL || Math.abs(k.x) > LIM.x + 0.3 || k.y < LIM.y0 - 0.6 || k.y > LIM.y1 + 0.3) return kaonDecae(k, null);
  return true;
};
function kaonDecae(k, hit) {
  const A = a67(), x = clamp(k.x, -LIM.x, LIM.x), y = clamp(k.y, LIM.y0, LIM.y1), an = Math.atan2(k.uy, k.ux), largo = k.largo, col = largo ? KL67 : KS67;
  if (!k.sab) { k.sab = true; SON67.decide(x, y, largo); }
  // la desintegración es débil. Cambia lo que toca y la W pega a lo que está al lado
  if (hit && efectoW(hit)) transforma(hit, { x, y });
  for (const m of G.mon) { if (!vivo9(m) || m === hit) continue; if (Math.hypot(m.x - x, m.y - y) < (largo ? 2.6 : 2.2) + R9(m) && TABLA[2][m.t] !== undefined) danaMonstruo(m, 2, largo ? 10 : 13, x, y); }
  const ang = largo ? [-0.55, 0, 0.55] : [-0.38, 0.38], L = largo ? 6 : 5, tr = [];
  for (const da of ang) { const a = an + da + (azar() - 0.5) * 0.1, ux = Math.cos(a), uy = Math.sin(a); tr.push(a); enLinea9(x, y, ux, uy, L, 0.5, (m) => { if (hadron9(m)) pega9(m, 1, largo ? 9 : 12, x, y); }); }
  A.fx.push({ k: 'kPum', x, y, tr, L, largo, t0: G.t, dur: 0.8 }); efecto({ k: 'w', x, y, dur: 0.8 });
  golpe67(x, y, { par: largo ? 0.07 : 0.05, tie: largo ? 3.6 : 2.8, col, r: largo ? 64 : 50, grieta: largo, marca: largo ? 1.7 : 1.2 });
  estalla67(x, y, 0.9, largo ? 14 : 10, col, 4, 12, an, largo ? 0.8 : 0.6, 6, 2, 1); texto(x, y + 2.5, largo ? 'K long → πππ' : 'K short → ππ', col); SON67.kaonPum(x, y, largo);
  return false;
}
// Las dos siluetas. El corto es una estrella naranja compacta que tiembla, porque se va a romper ya. El largo, una cápsula morada con dos anillos, tranquila
function kCorto67(H, al, t) { bola67(H, 7, KS67, al); for (let i = 0; i < 4; i++) { const a = t * 14 + i * 1.571, E = [H[0] + Math.cos(a) * 15, H[1] + Math.sin(a) * 11]; if (typeof fxBanda === 'function') fxBanda(H[0], H[1], E[0], E[1], 3, KS67, al); PIN.mancha(E[0], E[1], 4, 4, [1, 0.85, 0.5], al, 1.3); } }
function kLargo67(H, ux, uy, al, t) { const o = 7; for (const sg of [-1, 1]) PIN.mancha(H[0] + ux * o * sg, H[1] + uy * o * sg, 9, 9, KL67, 0.9 * al, 1.6); bola67(H, 6, KL67, al); for (let i = 0; i < 2; i++) PIN.anilloVivo(H[0] + ux * (i ? 5 : -5), H[1] + uy * (i ? 5 : -5), 9 + Math.sin(t * 12 + i * 3) * 1.5, 1.2, [0.85, 0.7, 1], 0.8 * al); }
PINTA67.k0 = (k, t, dtR, P3) => {
  const q = t - k.t0, H = P3(k.x, k.y, 0.9), m = !k.sab, C = P3(k.x - k.ux * 2.2, k.y - k.uy * 2.2, 0.9), dx = H[0] - C[0], dy = H[1] - C[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  // los dos futuros en el suelo. Cerca el corto, lejos el largo. Al decidirse se apaga el que no fue
  const fut = (d, col, kk, al) => { const g = P3(k.x0 + k.ux * d, k.y0 + k.uy * d, 0); if (typeof fxZona === 'function') fxZona(g[0], g[1], 1.3 * M.PXM, kk, col, al); else PIN.anillo(g[0], g[1], 1.3 * M.PXM, 2.5, col, al); };
  if (m) { fut(k.dS, KS67, clamp(q / T_KS, 0, 1), 0.85); fut(k.dL, KL67, clamp(q / 0.85, 0, 1), 0.6); } else if (k.largo) fut(k.dL, KL67, clamp(q / 0.85, 0, 1), 0.95);
  if (m) { const w = Math.sin(q * 50) * 0.5 + 0.5;      // superposición: las dos siluetas a la vez, laten una contra otra
    cometa67(C, H, 6, mezcla(KS67, KL67, w), 0.8); kCorto67([H[0] - uy * 5, H[1] + ux * 5], 0.35 + 0.65 * w, t); kLargo67([H[0] + uy * 5, H[1] - ux * 5], ux, uy, 1 - 0.65 * w, t); }
  else { cometa67(C, H, 7, KL67, 1, { chispas: 0.4 }); kLargo67(H, ux, uy, 1, t); }
  foco(H[0] + CX, H[1] + CY, 28, k.sab ? KL67 : mezcla(KS67, KL67, 0.5), 1.4, 0.3);
};
PINTA67.kPum = (f, t, dtR, P3, u) => {
  const k = 1 - u, col = f.largo ? KL67 : KS67, P = P3(f.x, f.y, 0.9), e = Math.min(1, u * 6), g = P3(f.x, f.y, 0);
  if (u < 0.22) { const q = 1 - u / 0.22; PIN.mancha(P[0], P[1], 56 * q + 14, 48 * q + 12, col, q, 1.4); PIN.mancha(P[0], P[1], 20 * q, 18 * q, BLANCO, q, 1.2); }
  // el corto se abre en V y el largo en tridente. Piones gordos con su cabeza
  for (const a of f.tr) { const H = P3(f.x + Math.cos(a) * f.L * e, f.y + Math.sin(a) * f.L * e, 0.9); haz67(P, H, f.largo ? 4.5 : 5.5, ROSA67, k, { fil: 1 }); PIN.mancha(H[0], H[1], 10, 10, ROSA_P, k, 1.5); PIN.punto(H[0], H[1], BLANCO, k, 2); }
  PIN.anilloVivo(P[0], P[1], 10 + 46 * u, 2.6 * k + 0.6, col, k); PIN.anillo(g[0], g[1], (1 + 2.4 * e) * M.PXM, 2.5, VIOL, 0.6 * k);      // el aro de la W, en el aire y en el suelo
  foco(P[0] + CX, P[1] + CY, 60, col, 1.6 * k, 0.3 * k);
};

// =====================================================================
// G4. Tres chorros (exclusiva). En PETRA, en 1979, un electrón y un positrón chocaban y a veces salían tres chorros en estrella.
// Dos son de quarks. El tercero, más ancho, es un gluon. Fue la primera vez que se vio uno. Los dos haces vienen de los lados y se juntan donde apuntas.
DISPARA.tresChorros = function (J, I, bx, by) {
  const A = a67(), [ax, ay] = mira67(J, 8), dx = ax - J.x, dy = ay - J.y, d = Math.hypot(dx, dy) || 1, l = clamp(d, 2.5, I.alcance * J.m.alcG);
  const x = clamp(J.x + dx / d * l, -LIM.x + 0.5, LIM.x - 0.5), y = clamp(J.y + dy / d * l, LIM.y0 + 0.5, LIM.y1 - 0.5);
  A.tiros.push({ k: 'pet', x, y, nx: -dy / d, ny: dx / d, t0: G.t, a0: azar() * 6.283, gi: Math.floor(azar() * 3), hecho: false });
  SON67.haces(x, y); tiembla(1.4); habla67('tresChorros');
};
const T_PET = 0.24;
PASO67.pet = (s) => {
  const ed = G.t - s.t0; if (ed < T_PET) return true; if (s.hecho) return ed < T_PET + 1.3; s.hecho = true;
  const I = INSTRUMENTOS.tresChorros, x = s.x, y = s.y;
  for (let j = 0; j < 3; j++) { const a = s.a0 + j * 2.094, glu = j === s.gi, L = (glu ? 5.6 : 6.6) * G.J.m.alcG;
    cono67(x, y, a, L, glu ? 0.36 : 0.2, 0.6, (m) => { if (!hadron9(m)) return; pega9(m, 1, (glu ? I.dano * 0.85 : I.dano) * 0.78, x, y); m.kx += Math.cos(a) * 7; m.ky += Math.sin(a) * 7; });
    a67().marcas.push({ x: x + Math.cos(a) * L * 0.55, y: y + Math.sin(a) * L * 0.55, r: 1.3, col: glu ? QG : ROSA67, t0: G.t, dur: 3 }); }
  for (const m of G.mon) { if (!vivo9(m) || !hadron9(m)) continue; if (Math.hypot(m.x - x, m.y - y) < 1.4 + R9(m)) pega9(m, 1, 20, x, y); }
  golpe67(x, y, { par: 0.08, des: 0.12, tie: 5.5, col: [1, 0.6, 0.85], r: 70, grieta: true, f: 2 });
  G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x: x + 2, y: y - 1, t0: G.t, frio: false });
  for (let j = 0; j < 3; j++) estalla67(x, y, 0.9, 9, j === s.gi ? QG : ROSA67, 6, 16, s.a0 + j * 2.094, j === s.gi ? 0.4 : 0.22, 7, 2.4, 1.2);
  SON67.tres(x, y);
  return true;
};
PINTA67.pet = (s, t, dtR, P3) => {
  const ed = t - s.t0, P = P3(s.x, s.y, 0.9), g = P3(s.x, s.y, 0);
  if (ed < T_PET) { const u = ed / T_PET, e = 1 - Math.pow(1 - u, 2);
    // el aviso: la zona del choque se llena en el suelo mientras llegan los dos haces
    if (typeof fxZona === 'function') fxZona(g[0], g[1], 3.2 * M.PXM, u, [0.85, 0.85, 1], 0.9); else PIN.anillo(g[0], g[1], 3.2 * M.PXM, 2.5, BLANCO, 0.7);
    for (const [sg, col] of [[-1, [0.45, 0.7, 1]], [1, [1, 0.38, 0.32]]]) { const d = 5 * (1 - e), H = P3(s.x + s.nx * sg * d, s.y + s.ny * sg * d, 0.9), C = P3(s.x + s.nx * sg * (d + 3), s.y + s.ny * sg * (d + 3), 0.9); cometa67(C, H, 6, col, 1, { chispas: 0.8 }); }
    foco(P[0] + CX, P[1] + CY, 50, BLANCO, 0.5 + u, 0.2); return; }
  const q = ed - T_PET, k = clamp(1 - (q - 0.35) / 0.9, 0, 1), e = Math.min(1, q / 0.12), rot = q * 0.35;
  if (q < 0.16) { const w = 1 - q / 0.16; PIN.mancha(P[0], P[1], 60 * w + 16, 50 * w + 12, [1, 0.75, 0.9], 0.6 * w, 1.3); PIN.mancha(P[0], P[1], 16 * w, 14 * w, BLANCO, 0.8 * w, 1.1); PIN.lente(P[0], P[1], 90, 12 * w); }
  for (let i = 1; i <= 2; i++) PIN.anillo(g[0], g[1], i * 2.2 * M.PXM, 1.5, [0.75, 0.8, 1], 0.3 * k);      // los anillos del detector, como en las fotos de JADE
  for (let j = 0; j < 3; j++) { const a = s.a0 + j * 2.094 + rot, glu = j === s.gi, L = (glu ? 5.6 : 6.6) * e, E = P3(s.x + Math.cos(a) * L, s.y + Math.sin(a) * L, 0.9), ang = Math.atan2(E[1] - P[1], E[0] - P[0]), Lp = Math.hypot(E[0] - P[0], E[1] - P[1]);
    if (glu) {      // el chorro del gluon: ancho, verde, con hebras que se abren
      conoLuz67(P, ang, 0.36, Lp, QG, 1.2 * k);
      for (let i = 0; i < 4; i++) { const da = (i / 3 - 0.5) * 0.55, H = P3(s.x + Math.cos(a + da) * L * 0.95, s.y + Math.sin(a + da) * L * 0.95, 0.9); haz67(P, H, 3.6, i % 2 ? QG : [0.65, 1, 0.55], k, { fil: 2 }); PIN.mancha(H[0], H[1], 9, 9, QG, k, 1.5); }
      if (q < 1) rotulo9('g' + s.t0, s.x + Math.cos(a) * (L + 1.3), s.y + Math.sin(a) * (L + 1.3), 'gluon', QG); }
    else {      // los dos de quark: estrechos y rectos, magenta
      haz67(P, E, 7, ROSA67, k, { fil: 2, luz: 1 }); for (let i = 0; i < 2; i++) { const da = (i ? 1 : -1) * 0.11, H = P3(s.x + Math.cos(a + da) * L * 0.85, s.y + Math.sin(a + da) * L * 0.85, 0.9); haz67(P, H, 3, ROSA_P, 0.8 * k); } PIN.mancha(E[0], E[1], 12, 11, ROSA67, k, 1.5); }
    foco(P[0] + CX, P[1] + CY, 30, glu ? QG : ROSA67, 1.3 * k, 0.25 * k, E[0] + CX, E[1] + CY); }
  bola67(P, 7 * k + 2, [1, 0.8, 0.95], k); PIN.anilloVivo(P[0], P[1], 10 + 110 * Math.min(1, q * 2), 2.5 * k + 0.5, [1, 0.85, 0.95], k * 0.8);
};

// ---------- registro de las cuatro ----------
// cad es el tiempo entre disparos y dano el golpe base, que luego pasa por la tabla de fuerzas y las piezas.
registra67('chorroB', { tipo: 'inst', fam: 1, rar: 2, n: 'B Jet', c: 'B Jet', ficha: 'A jet of hadrons. Its B meson flies on past the first thing it hits and bursts a second time further away.', fis: 'A b quark turns into a B meson that lives 1.5 trillionths of a second. Near light speed it still flies far enough to leave a displaced vertex.', lic: 'Real B mesons fly millimetres. Here they fly metres.' },
  { fuerza: 1, n: 'B Jet', d: 'A jet whose B meson bursts again further on', cad: 0.55, dano: 22, dispara: 'chorroB', alcance: 7.5, patada: 2.6, a67: 1, boca: ROSA67 },
  (q) => { base9(q); brilla9(q, 22, 30, 16, 'rgba(255,110,170,0.55)'); ic9(q, poli9([6, 30, 30, 18, 30, 42]), '#ff6aa8', '#b03c72', '#ffd0e4'); raya9(q, 30, 30, 44, 22, 2.5, '#ffb03a'); ic9(q, circ9(45, 21, 6), '#ff9a2a', '#b85a10', '#ffe0a0'); for (const [x, y] of [[50, 12], [53, 20], [50, 29]]) raya9(q, 45, 21, x, y, 1.6, '#ffd0e4'); punto9(q, 6, 30, 2.5, '#ffffff'); },
  ['Varela here. The B meson lives a trillionth of a second, yet flies far enough to burst twice.', 'varela']);
registra67('conoMuerto', { tipo: 'inst', fam: 1, rar: 2, n: 'Dead Cone', c: 'Dead Cone', ficha: 'A heavy quark that sheds gluons only to its sides. It hits what flanks the shot, keeps the line ahead clear and ends in a ring.', fis: 'A heavy quark cannot radiate gluons inside an angle of mass over energy around its path. ALICE at CERN saw this dead cone directly in 2022.', lic: 'The cone is drawn far wider than for a real charm quark.' },
  { fuerza: 1, n: 'Dead Cone', d: 'Hits only to the sides of its path, then bursts in a ring', cad: 0.8, dano: 14, dispara: 'conoMuerto', alcance: 13, patada: 3, a67: 1, boca: NAR67 },
  (q) => { base9(q); q.fillStyle = 'rgba(10,14,20,0.8)'; q.beginPath(); q.moveTo(28, 28); q.lineTo(54, 14); q.lineTo(54, 42); q.closePath(); q.fill(); raya9(q, 28, 28, 54, 14, 1.5, '#7ff0a0'); raya9(q, 28, 28, 54, 42, 1.5, '#7ff0a0'); for (const [x, y] of [[12, 8], [6, 22], [6, 36], [12, 48], [22, 6], [22, 50]]) raya9(q, 28, 28, x, y, 2.4, '#4fd070'); brilla9(q, 28, 28, 14, 'rgba(255,150,40,0.7)'); ic9(q, circ9(28, 28, 8), '#ff8a26', '#b8501a', '#ffd9a0'); },
  ['A heavy quark cannot throw gluons straight ahead. See that empty cone in front of it?', 'souto']);
registra67('kaonDos', { tipo: 'inst', fam: 2, rar: 1, n: 'Two-Lived Kaon', c: 'Kaon', ficha: 'Each shot is a coin. Short, it bursts close into two pions. Long, it flies far and bursts into three. The floor shows both futures.', fis: 'A neutral kaon is a mix of a short lived and a long lived state. The short one decays into two pions. The long one lives about 570 times longer and gives three.', lic: 'Real lifetimes are 0.09 and 51 nanoseconds. Here they are a fifth of a second and the rest of the flight.' },
  { fuerza: 2, n: 'Two-Lived Kaon', d: 'Short bursts close into two pions. Long flies far into three', cad: 0.75, dano: 0, dispara: 'kaonDos', vel: 16, patada: 2.8, a67: 1, boca: KL67 },
  (q) => { base9(q); brilla9(q, 26, 26, 18, 'rgba(200,130,255,0.5)'); ic9(q, circ9(22, 26, 9), '#ff9a2a', '#b85a10', '#ffe0a0'); ic9(q, circ9(32, 26, 9), '#a070ff', '#5a38a8', '#e0d0ff'); for (const a of [-0.4, 0.4]) raya9(q, 10, 46, 10 + Math.cos(a - 1.2) * 12, 46 + Math.sin(a - 1.2) * 12, 2, '#ff6aa8'); for (const a of [-0.5, 0, 0.5]) raya9(q, 44, 46, 44 + Math.cos(a - 1.6) * 12, 46 + Math.sin(a - 1.6) * 12, 2, '#ff6aa8'); },
  ['Varela here. A neutral kaon is two particles at once. The short one bursts near, the long one flies far.', 'varela']);
registra67('tresChorros', { tipo: 'inst', fam: 1, rar: 3, n: 'Three Jets', c: 'Jets', ficha: 'An electron and a positron collide where you aim. Three jets burst out in a star. The wide green one is a gluon.', fis: 'In 1979 PETRA at DESY saw collisions with three jets. The third jet was a gluon, the first ever seen. Gluon jets are wider than quark jets.', lic: '' },
  { fuerza: 1, n: 'Three Jets', d: 'Two beams meet where you aim. A star of three jets', cad: 1.15, dano: 42, dispara: 'tresChorros', alcance: 11, patada: 4, a67: 1, boca: [1, 0.85, 0.95] },
  (q) => { base9(q); brilla9(q, 28, 28, 24, 'rgba(255,220,240,0.6)'); for (const [a, c, w] of [[-1.571, '#4fd070', 9], [0.524, '#ff6aa8', 6], [2.618, '#ff6aa8', 6]]) ic9(q, poli9([28, 28, 28 + Math.cos(a - 0.03 * w) * 22, 28 + Math.sin(a - 0.03 * w) * 22, 28 + Math.cos(a + 0.03 * w) * 22, 28 + Math.sin(a + 0.03 * w) * 22]), c, '#7a2a50', '#ffffff'); punto9(q, 28, 28, 4, '#ffffff'); },
  ['Varela here. Three jets in a star, and the wide one is a gluon. DESY found it exactly like this in 1979.', 'varela']);
