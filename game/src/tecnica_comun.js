'use strict';
// El armazón de las técnicas nuevas de la tecla Q. Cada técnica vive en su archivo tecnica_<id>.js y se registra con reg11.
// Este archivo carga antes que ellas porque el 0 va antes que las letras. Nada de aquí toca juego.js ni dibuja.js por dentro.
// Se envuelven armas9Paso y pintaArmas9 y danaJugador, para las defensas.

const T11 = { G: null }, TEC11 = {}, ORDEN11 = [];
function t11() { if (T11.G !== G) Object.assign(T11, { G, v: [], deb: [], n: 0 }); return T11; }
const COBRE11 = [1, 0.58, 0.28], ORO11 = [1, 0.84, 0.4], ACERO11 = [0.62, 0.7, 0.82], AZUL11 = [0.36, 0.6, 1], ROJO11 = [1, 0.3, 0.22];
const P3_11 = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };

// ---------- registro ----------
// D: n, c, d (la línea de la técnica), corto (la carta de la pausa), ficha, fis, lic, rar, cd, acc (escalón de ACCESO), radio { q, l },
// usa(J, E) devuelve el estado de la técnica, o false si no se puede (y entonces no gasta la recarga), paso(c, dt) devuelve si sigue, pinta(c, t, dtR, P3), guarda(c, d, ox, oy, fuente) para defensas, icono(q).
function reg11(id, D) {
  TEC11[id] = D; ORDEN11.push(id);
  TECNICAS[id] = { n: D.n, c: D.c, d: D.d, cd: D.cd };
  ARMAS9[id] = { id, tipo: 'tec', fam: 4, rar: D.rar, n: D.n, c: D.c, ficha: D.ficha, fis: D.fis, lic: D.lic || '', pz: 'x' + id };
  if (!MEJORAS.some(q => q.id === 'x' + id)) MEJORAS.push({ id: 'x' + id, fam: 4, n: D.n, tec: id, ops: [] });
  const esc = ACCESO[Math.min(ACCESO.length - 1, D.acc || 1)]; if (!esc.ids.includes('x' + id)) esc.ids.push('x' + id);      // sale al azar en la pausa de piezas, como las técnicas de serie
  TEC9[id] = function (J, E) {
    const c = D.usa(J, E || {}); if (!c) { J.tecCd = 0.4; return; }
    c.id = id; if (c.t0 === undefined) c.t0 = G.t; t11().v.push(c); radio11(id);
  };
}
queueMicrotask(() => { try { for (const id of ORDEN11) { const D = TEC11[id]; H_OBJ[id] = 'x' + id; CORTO[id] = D.corto; } } catch (e) { console.warn('tecnicas11 registro', e); } });

// ---------- la radio de la primera vez ----------
// La primera vez que alguien usa la técnica, Souto o Varela la explican en dos líneas como mucho. Se recuerda en el navegador.
function radio11(id) {
  const D = TEC11[id]; if (!D.radio || typeof UI === 'undefined' || !UI || UI.tutorial || UI.practica) return; const l0 = Array.isArray(D.radio.l) ? D.radio.l.join(' ') : D.radio.l; if (!l0 || !String(l0).trim()) return; let vistos = {};      
  try { vistos = JSON.parse(localStorage.getItem('coq_tec11') || '{}'); } catch (e) { }
  if (vistos[id] || T11['r' + id]) return; T11['r' + id] = 1; vistos[id] = 1; try { localStorage.setItem('coq_tec11', JSON.stringify(vistos)); } catch (e) { }
  const r = { txt: l0, t0: UI.t, dur: 6, quien: D.radio.q || 'souto' };
  if (UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur)) { UI.radioCola = (UI.radioCola || []).concat([r]).slice(-2); return; }
  UI.radio = r; if (SON && SON.radio) SON.radio();
}

// ---------- utilidades ----------
// Dónde apunta quien juega, recortado a la sala y a un alcance
function apunta11(J, E, alc) {
  const ax = E.apx !== undefined ? E.apx : E.tx !== undefined ? E.tx : J.x + J.fx * alc, ay = E.apy !== undefined ? E.apy : E.ty !== undefined ? E.ty : J.y + J.fy * alc;
  const dx = ax - J.x, dy = ay - J.y, d = Math.hypot(dx, dy) || 1, l = Math.min(d, alc);
  return { x: clamp(J.x + dx / d * l, -LIM.x + 1.2, LIM.x - 1.2), y: clamp(J.y + dy / d * l, LIM.y0 + 1.2, LIM.y1 - 1.2), ux: dx / d, uy: dy / d, d: l };
}
// Masa en protones. Las de verdad. Lo que no está en la tabla se estima por lo que es.
const MASA11 = { chispa: 0.000544, muon: 0.1126, tau: 1.894, pion: 0.1488, bengala: 0.1439, kaon: 0.526, proton: 1, neutron: 1.0014, lambda: 1.189, xi: 1.405, deuteron: 1.999, alfa: 3.97, neutronLento: 1.0014,
  jpsi: 3.3, ipsilon: 10.1, positronio: 0.00109, cascadaEM: 0.04, pentaquark: 4.7, tetraquark: 4.1, antihidrogeno: 1.0011, nucleo: 220.6, neutrino: 0 };
function masa11(m) { const k = m.var || m.t; if (MASA11[k] !== undefined) return MASA11[k]; const T = TIPOS[m.t] || {}; if (T.jefe || m.t === 'nucleo') return 200; return T.q === 3 ? 1 : 0.5; }
const vivo11 = (m) => !!m && !m.muerto && m.est !== 'nace' && !m.sale;
// Carga eléctrica de verdad. La tabla de la fuerza del fotón da algo al neutrón por su momento magnético, así que no vale para esto.
const NEUTRO11 = { neutron: 1, neutrino: 1, neutronLento: 1, lambda: 1, bengala: 1, positronio: 1, jpsi: 1, ipsilon: 1, indeciso: 1, antihidrogeno: 1, ahGas: 1 };
const cargado11 = (m) => { const k = m.var || m.t; if (NEUTRO11[k] || NEUTRO11[m.t]) return false; if (typeof CARGA !== 'undefined' && CARGA[m.t]) return true; return (TABLA[0][m.t] || 0) >= 0.4; };
const jefe11 = (m) => m.t === 'nucleo' || !!(TIPOS[m.t] && TIPOS[m.t].jefe);
// La grieta del suelo de cristal, como la de los choques de la máquina
function grieta11(x, y) { if (!G.calcos) return; G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x, y, t0: G.t, frio: false }); if (G.calcos.length > 30) G.calcos.shift(); }

// El impacto del kit de arte. Si no está, un golpe propio parecido.
function golpe11(x, y, o) { if (typeof fxGolpe === 'function') { fxGolpe(x, y, o); return; } o = o || {}; const f = o.f === undefined ? 1 : o.f, col = o.col || BLANCO;
  efecto({ k: 'luz', x, y, z: o.z || 0.8, dur: 0.25, col, r: 30 + 20 * f, fz: 2, lf: 0.8 }); efecto({ k: 'onda', x, y, z: o.z || 0.8, r0: 6, r1: 30 + 25 * f, dur: 0.35, col, gr: 3 }); if (o.para !== 0) G.parada = Math.max(G.parada, o.para || 0.012 * f + 0.008); if (o.tiembla !== 0) tiembla(o.tiembla || 0.6 + 1.1 * f); if (o.grieta) grieta11(x, y); estallido11(x, y, o.z || 0.8, 8 + 6 * f, BLANCO, col, 2, 7, 4, 0.7, 1.5, 0.4); }

// ---------- restos con física ----------
// Trozos y chispas en el mundo, en metros, con gravedad, rebote en el suelo y rozamiento. Se quedan un momento en el suelo antes de apagarse.
// x, y en el suelo, z la altura. rest es lo que conserva al rebotar. vida en segundos.
function resto11(x, y, z, vx, vy, vz, col0, col1, vida, tam, rest) {
  const T = t11(); if (T.deb.length > 420) T.deb.shift();
  T.deb.push({ x, y, z, vx, vy, vz, c0: col0, c1: col1 || col0, v: vida, t: 0, tam: tam || 1.5, rest: rest === undefined ? 0.45 : rest, quieto: 0 });
}
// Una explosión de restos alrededor de un punto
function estallido11(x, y, z, n, col0, col1, vmin, vmax, vz, vida, tam, rest) {
  for (let i = 0; i < n; i++) { const a = azarV() * 6.283, v = entV(vmin, vmax); resto11(x, y, z, Math.cos(a) * v, Math.sin(a) * v, entV(vz * 0.4, vz), col0, col1, vida * entV(0.6, 1), tam, rest); }
}
function pasoRestos11(dt) {
  const T = t11();
  for (const p of T.deb) { p.t += dt; p.vz -= 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.z <= 0) { p.z = 0; if (p.vz < -1.2) { p.vz = -p.vz * p.rest; p.vx *= 0.7; p.vy *= 0.7; } else { p.vz = 0; const f = Math.exp(-7 * dt); p.vx *= f; p.vy *= f; p.quieto += dt; } } }      // rebote y rozamiento con el suelo
  T.deb = T.deb.filter(p => p.t < p.v);
}
function pintaRestos11(P3) {
  for (const p of t11().deb) { const u = p.t / p.v, q = P3(p.x, p.y, p.z), col = mezcla(p.c0, p.c1, Math.min(1, u * 1.4)), al = u < 0.7 ? 1 : (1 - u) / 0.3;
    PIN.punto(q[0], q[1], col, al, p.tam); if (p.z > 0.05) { const s = P3(p.x, p.y, 0); PIN.punto(s[0], s[1], [0.05, 0.05, 0.08], 0.25 * al, p.tam); } else if (p.quieto < 0.4) PIN.mancha(q[0], q[1], 3, 2, p.c0, 0.3 * al, 1.6); }
}

// ---------- dibujo común ----------
// Una flecha gruesa con cuerpo y punta, para los vectores. De (x0, y0) a (x1, y1) en pantalla.
function flecha11(x0, y0, x1, y1, w, col, al) {
  if (al <= 0.01) return; const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, h = Math.min(L * 0.5, 7 + w * 2.4), bx = x1 - ux * h, by = y1 - uy * h, cl = mezcla(col, BLANCO, 0.5);
  if (typeof fxBanda === 'function') fxBanda(x0, y0, bx, by, w * 0.9, col, 0.9 * al); PIN.linea(x0, y0, bx, by, w, col, 0.85 * al, 1.6); PIN.linea(x0, y0, bx, by, Math.max(1.4, w * 0.4), cl, al, 1.2);
  for (let k = 0; k < 6; k++) { const f = k / 6, px = bx + ux * h * f, py = by + uy * h * f, hw = w * 1.5 * (1 - f) + 0.5; PIN.linea(px - nx * hw, py - ny * hw, px + nx * hw, py + ny * hw, h / 5 + 1.2, k < 3 ? col : cl, al, 1.4); }      // la punta, maciza
  PIN.mancha(x1 - ux * h * 0.4, y1 - uy * h * 0.4, w * 2.2, w * 2.2, col, 0.5 * al, 1.6);
}
// Una polilínea en el mundo con su halo
function traza11(pts, P3, w, col, al, z) { let p0 = null; for (const q of pts) { const p = P3(q[0], q[1], q[2] !== undefined ? q[2] : z || 0); if (p0) { PIN.linea(p0[0], p0[1], p[0], p[1], w, col, al, 2.4); } p0 = p; } }

// ---------- los enganches ----------
{ const _paso = armas9Paso; armas9Paso = function (dt, E) { _paso(dt, E); try { paso11(dt, E); } catch (e) { if (!T11.err) { T11.err = 1; console.warn('tecnicas11 paso', e); } } }; }
{ const _pinta = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bx, by) { _pinta(J, t, dtR, pj, bx, by); try { pinta11(J, t, dtR); } catch (e) { if (!T11.errP) { T11.errP = 1; console.warn('tecnicas11 pinta', e); } } }; }
{ const _dana = danaJugador; danaJugador = function (d, ox, oy, col, fuente) {
  const T = t11(), J = G.J; if (J.inv <= 0 && J.dash <= 0 && !G.fin) for (const c of T.v) { const D = TEC11[c.id]; if (D.guarda && D.guarda(c, d, ox, oy, fuente, col)) return false; }
  return _dana(d, ox, oy, col, fuente); }; }
function paso11(dt, E) {
  const T = t11(); T.E = E; if (G.fin && !G.gana) { for (const c of T.v) { const D = TEC11[c.id]; if (D.corta) D.corta(c); } T.v.length = 0; return; }
  T.v = T.v.filter(c => { const sigue = TEC11[c.id].paso(c, dt); if (!sigue && TEC11[c.id].corta) TEC11[c.id].corta(c); return sigue; });
  pasoRestos11(dt);
}
function pinta11(J, t, dtR) { const T = t11(); for (const c of T.v) TEC11[c.id].pinta(c, t, dtR, P3_11); pintaRestos11(P3_11); }

// ---------- iconos ----------
// Pixel art en código como los de armas9.js, con sus primitivas.
let ICONOS11 = false;
function extiendeIconos11() {
  if (ICONOS11 || typeof ICONOS9 === 'undefined' || !ICONOS9) return; let img = null, orden = null; try { img = PIEZAS_IMG; orden = PIEZA_ORDEN; } catch (e) { return; } if (!img || !orden || !img.width) return; ICONOS11 = true;
  const n0 = Math.round(img.width / 112), c = document.createElement('canvas'); c.width = (n0 + ORDEN11.length) * 112; c.height = 112; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const s = document.createElement('canvas'); s.width = s.height = 56; const q = s.getContext('2d');
  ORDEN11.forEach((id, i) => { q.clearRect(0, 0, 56, 56); try { TEC11[id].icono(q); } catch (e) { console.warn('icono11', id, e); } g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 56, 56, (n0 + i) * 112, 0, 112, 112); orden[n0 + i] = 'x' + id; });
  orden.length = n0 + ORDEN11.length; PIEZAS_IMG = c; try { for (const k in H_OBJ_C) delete H_OBJ_C[k]; } catch (e) { }
}
if (typeof window !== 'undefined') { const iv = setInterval(() => { extiendeIconos11(); if (ICONOS11) clearInterval(iv); }, 300); }

// ---------- sonido ----------
// Usa son9 de armas9.js, que sube la ganancia y calla si no hay contexto
const SON11 = {};

// ---------- modo de prueba ----------
// __tec('lorentz') pone la técnica y la deja lista. __tec11() lista las de este paquete.
if (typeof window !== 'undefined') { window.__tec = (id) => { if (!TECNICAS[id]) { console.warn('técnica desconocida', id); return false; } G.J.tec = id; G.J.tecCd = 0; return true; }; window.__tec11 = () => ORDEN11.slice(); }
