// Jefe del nivel 7, el antinúcleo de antihelio.
// Arriba van las piezas comunes de mis dos jefes (partículas con física, orbes con volumen, zonas de aviso, ayuda al bot). jefe_ducha.js las usa,

// Prueba en la consola: window.__saca('jefeAntihelio'). Física en la ficha. Lo que es licencia se dice en RIGOR.

// ================= PIEZAS COMUNES DE JEFES 3 =================
const J3_TINTA = [0.02, 0.03, 0.08];
const j3W = () => { const S9 = m9S(); return S9.j3 || (S9.j3 = { p: [], o: [], z: [], marcas: [], tanques: [] }); };
// Una partícula del mundo con física de verdad. Cae con gravedad, rebota en el suelo perdiendo energía y roza al arrastrarse. Se pinta con su resplandor.
function j3Part(x, y, z, vx, vy, vz, o) { const W = j3W(); if (W.p.length > 700) W.p.splice(0, W.p.length - 700); const p = Object.assign({ x, y, z, vx, vy, vz, g: 18, reb: 0.45, roza: 0.82, vida: 1, t: 0, c0: BLANCO, c1: GRIS, tam: 1.5, luz: 0, suelo: 0 }, o || {}); W.p.push(p); return p; }
function j3Chorro(x, y, z, n, c0, c1, v0, v1, vz0, vz1, vida, o) { for (let i = 0; i < n; i++) { const a = azar() * 6.283, v = ent(v0, v1); j3Part(x, y, z, Math.cos(a) * v, Math.sin(a) * v, ent(vz0, vz1), Object.assign({ c0, c1, vida: vida * ent(0.6, 1.1) }, o || {})); } }
function j3PasoPart(dt) {
  const W = j3W();
  for (const p of W.p) { p.t += dt; if (p.atrae) { const dx = p.atrae[0] - p.x, dy = p.atrae[1] - p.y, d = Math.hypot(dx, dy) || 0.01; p.vx += dx / d * p.atrae[2] * dt; p.vy += dy / d * p.atrae[2] * dt; }
    if (p.giro) { const c = Math.cos(p.giro * dt), s = Math.sin(p.giro * dt), vx = p.vx * c - p.vy * s; p.vy = p.vx * s + p.vy * c; p.vx = vx; }
    p.vz -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.z < 0) { p.z = 0; if (p.vz < -1.2) { p.vz = -p.vz * p.reb; p.suelo++; } else p.vz = 0; p.vx *= p.roza; p.vy *= p.roza; }
    if (Math.abs(p.x) > LIM.x + 2) { p.x = Math.sign(p.x) * (LIM.x + 2); p.vx *= -0.5; } if (p.y < LIM.y0 - 2 || p.y > LIM.y1 + 2) { p.y = clamp(p.y, LIM.y0 - 2, LIM.y1 + 2); p.vy *= -0.5; } }
  W.p = W.p.filter(p => p.t < p.vida);
}
function j3PintaPart(S) {
  const W = j3W(); let nl = 0;
  for (const p of W.p) { const u = p.t / p.vida, k = 1 - u * u, c = mezcla(p.c0, p.c1, u), q = S(pies(p.x, p.y, p.z));
    if (p.tam >= 2.5) { const g = S(pies(p.x, p.y, 0)); PIN.sombra(g[0], g[1], p.tam * 1.2, p.tam * 0.6, 0.35 * k); }
    PIN.punto(q[0], q[1], c, k, p.tam); if (p.tam >= 2) PIN.mancha(q[0], q[1], p.tam * 2.6, p.tam * 2.6, c, 0.45 * k, 1.6);
    if (p.luz && nl < 6 && k > 0.4) { nl++; foco(q[0] + CX, q[1] + CY, 22 * p.luz, c, 0.8 * k * p.luz, 0.3 * k); } }
}
// Un orbe con cuerpo. Núcleo blanco, halo de su color, cola que se deshace y luz que alumbra el suelo. w es su giro en el campo magnético (una carga se curva).
function j3Orbe(o) { o.t0 = G.t; o.tr = []; o.vida = o.vida || 3; o.r = o.r || 0.45; j3W().o.push(o); return o; }
function j3PasoOrbes(dt, dentro) {
  const W = j3W(), J = G.J, t = G.t;
  for (const o of W.o) { if (o.fin) continue;
    if (o.w) { const c = Math.cos(o.w * dt), s = Math.sin(o.w * dt), vx = o.vx * c - o.vy * s; o.vy = o.vx * s + o.vy * c; o.vx = vx; }
    const x0 = o.x, y0 = o.y; o.x += o.vx * dt; o.y += o.vy * dt; o.tr.push([o.x, o.y]); if (o.tr.length > 14) o.tr.shift();
    if (o.dano && !o.hecho && distSeg(J.x, J.y, x0, y0, o.x, o.y) < o.r + 0.4) { if (danaJugador(o.dano, x0, y0, o.col, o.fuente || 'jefe')) { o.hecho = true; o.fin = t; j3Chispa(o.x, o.y, o.col, 14); } }
    const fuera = Math.abs(o.x) > LIM.x + 0.5 || o.y < LIM.y0 - 0.5 || o.y > LIM.y1 + 0.5 || (dentro && !dentro(o.x, o.y));
    if (!o.fin && (fuera || t - o.t0 > o.vida)) { o.fin = t; j3Chispa(o.x, o.y, o.col, 10); if (o.alFin) o.alFin(o, fuera); } }
  W.o = W.o.filter(o => !o.fin || t - o.fin < 0.35);
}
function j3PintaOrbes(S) {
  const W = j3W(), t = G.t; let nl = 0;
  for (const o of W.o) { const R = o.r * M.PXM, k = o.fin ? Math.max(0, 1 - (t - o.fin) / 0.35) : Math.min(1, (t - o.t0) / 0.12), n = o.tr.length;
    for (let i = 0; i < n; i++) { const u = (i + 1) / n, q = S(pies(o.tr[i][0], o.tr[i][1], o.z || 0.9)); PIN.mancha(q[0], q[1], R * (0.6 + 1.1 * u), R * (0.6 + 1.1 * u), o.col, 0.32 * u * k, 1.5); }
    if (o.fin) { const q = S(pies(o.x, o.y, o.z || 0.9)), u = (t - o.fin) / 0.35; PIN.anillo(q[0], q[1], R * (1 + 3 * u), 2, o.col, k); PIN.mancha(q[0], q[1], R * 3, R * 3, BLANCO, k * k, 1.5); continue; }
    const p = S(pies(o.x, o.y, o.z || 0.9)), g = S(pies(o.x, o.y, 0)), late = 0.85 + 0.15 * Math.sin(t * 30 + o.t0 * 7);
    PIN.sombra(g[0], g[1], R * 1.1, R * 0.5, 0.4 * k); PIN.mancha(g[0], g[1], R * 2.6, R * 1.3, o.col, 0.35 * k, 1.6);      // la luz que deja en el suelo
    PIN.mancha(p[0], p[1], R * 3.2 * late, R * 3.2 * late, o.col, 0.75 * k, 1.8); PIN.mancha(p[0], p[1], R * 1.1, R * 1.1, BLANCO, k, 1.2); PIN.anillo(p[0], p[1], R * 1.5, 1.5, mezcla(o.col, BLANCO, 0.4), 0.8 * k);
    if (o.marca) o.marca(o, p, k);
    if (nl < 10) { nl++; foco(p[0] + CX, p[1] + CY, 26 + R, o.col, 1.1 * k, 0.45 * k); } }
}
function j3Chispa(x, y, col, n) { j3Chorro(x, y, 0.9, n || 10, BLANCO, col, 3, 9, 2, 7, 0.6, { tam: 1.5, reb: 0.4 }); }
// Una zona de aviso en el suelo. Se llena, su borde late y un aro se cierra hacia el centro. Al llegar a t1 golpea y deja su marca.
function j3Zona(z) { z.t0 = z.t0 === undefined ? G.t : z.t0; j3W().z.push(z); return z; }
function j3PasoZonas() { const W = j3W(), t = G.t; for (const z of W.z) if (!z.hecho && t >= z.t1) { z.hecho = true; if (z.pega) z.pega(z); } W.z = W.z.filter(z => !z.hecho || t - z.t1 < (z.resto || 0.5)); }
function j3PintaZona(S, z) {
  const t = G.t, p = S(pies(z.x, z.y)), R = z.r * M.PXM, col = z.col;
  if (!z.hecho) { const k = clamp((t - z.t0) / (z.t1 - z.t0), 0, 1), late = 0.6 + 0.4 * Math.sin(t * (14 + 20 * k)), fin = k > 0.8 && Math.floor(t * 20) % 2 ? 0.55 : 1;
    PIN.sombra(p[0], p[1], R, R * M.SE, 0.25 + 0.3 * k);
    PIN.disco(p[0], p[1], R * k, col, (0.12 + 0.2 * k) * fin); PIN.anillo(p[0], p[1], R, 5, J3_TINTA, 0.5 * fin); PIN.anillo(p[0], p[1], R, 3, col, (0.5 + 0.5 * k) * late * fin);
    PIN.anillo(p[0], p[1], R * (1 - k) + 2, 2.5, BLANCO, 0.7 * k * fin); PIN.mancha(p[0], p[1], R * 1.2, R * M.SE * 1.2, col, 0.25 + 0.35 * k, 2);
    foco(p[0] + CX, p[1] + CY, R * 1.1, col, (0.4 + 1.2 * k) * fin, 0.4 * k); if (z.dibuja) z.dibuja(z, p, k); return; }
  const u = (t - z.t1) / (z.resto || 0.5), k = 1 - u; PIN.disco(p[0], p[1], R * (0.6 + 0.5 * u), BLANCO, 0.5 * k * k); PIN.anillo(p[0], p[1], R * (0.9 + 0.8 * u), 3, col, k); PIN.mancha(p[0], p[1], R * 2, R * 1.6, col, 0.7 * k, 1.6); foco(p[0] + CX, p[1] + CY, R * 1.6, col, 2.4 * k, 0.8 * k);
}
// Un pasillo de embestida en el suelo, con volumen. Bordes gruesos, relleno que avanza, flechas que corren hacia donde va a ir y el aro donde acaba.
function j3Pasillo(S, x0, y0, x1, y1, w, col, k) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * w / 2, ny = ux * w / 2, t = G.t, fin = k > 0.82 && Math.floor(t * 20) % 2 ? 0.5 : 1, al = (0.45 + 0.5 * k) * fin;
  for (const sg of [-1, 1]) { const a = S(pies(x0 + nx * sg, y0 + ny * sg)), b = S(pies(x1 + nx * sg, y1 + ny * sg)); PIN.linea(a[0], a[1], b[0], b[1], 8, J3_TINTA, 0.6 * al, 1); PIN.linea(a[0], a[1], b[0], b[1], 4, col, al, 2.2); }
  const n = Math.max(2, Math.floor(L / 0.9)); for (let i = 0; i <= n; i++) { const s = i / n * L, q = S(pies(x0 + ux * s, y0 + uy * s)), dentro = s <= L * k; PIN.sombra(q[0], q[1], w * M.PXM * 0.5, w * M.PXM * 0.28, 0.16 * al); if (dentro) PIN.mancha(q[0], q[1], w * M.PXM * 0.62, w * M.PXM * 0.36, col, 0.55 * al, 1.15); }
  const paso = 2.2, off = (t * 9) % paso; for (let s = off; s < L * k; s += paso) { const c = S(pies(x0 + ux * s, y0 + uy * s)), a = S(pies(x0 + ux * (s - 0.9) + nx * 0.7, y0 + uy * (s - 0.9) + ny * 0.7)), b = S(pies(x0 + ux * (s - 0.9) - nx * 0.7, y0 + uy * (s - 0.9) - ny * 0.7)); PIN.linea(a[0], a[1], c[0], c[1], 4, BLANCO, 0.7 * al, 2.5); PIN.linea(b[0], b[1], c[0], c[1], 4, BLANCO, 0.7 * al, 2.5); }
  const e = S(pies(x1, y1)); PIN.anilloVivo(e[0], e[1], w * M.PXM * 0.7, 1.5, col, al); PIN.disco(e[0], e[1], w * M.PXM * 0.7 * k, col, 0.2 * al);
}
// Una estrella de aniquilación: un punto que se come la luz, rayos gruesos que salen, aros y una lente que deforma el aire.
function j3Estrella(S, x, y, z, R, u, col, rayos) {
  const p = S(pies(x, y, z)), k = 1 - u, e = 1 - Math.pow(1 - u, 3);
  PIN.mancha(p[0], p[1], R * (1.4 - 0.6 * e), R * (1.4 - 0.6 * e), BLANCO, k, 1.2); PIN.mancha(p[0], p[1], R * 2.6, R * 2.2, col, 0.7 * k, 1.8); PIN.lente(p[0], p[1], R * (0.8 + 1.4 * e), 10 * k);
  for (let i = 0; i < (rayos || 8); i++) { const a = i * 6.283 / (rayos || 8) + 0.2, l = R * (0.8 + 2.6 * e) * (i % 2 ? 0.7 : 1); PIN.linea(p[0], p[1], p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * 0.8, (i % 2 ? 2.5 : 4.5) * k + 0.5, i % 2 ? col : BLANCO, k, 4); }
  PIN.anillo(p[0], p[1], R * (0.5 + 2.2 * e), 3 * k + 0.5, BLANCO, k); PIN.anillo(p[0], p[1], R * (0.3 + 1.5 * e), 2, col, 0.8 * k); foco(p[0] + CX, p[1] + CY, R * 2.6, col, 3 * k, 0.9 * k);
}
// Golpe que se siente: parada de unos fotogramas, temblor medido y destello.
function j3Golpe(fz) { G.parada = Math.max(G.parada || 0, 0.03 + 0.05 * fz); tiembla(3 + 9 * fz); G.destello = Math.max(G.destello, 0.25 * fz); }
// Lo que le enseña al bot de bots.js. Uso los enganches genéricos que ya tiene (M9[t].botNo, botArma y botMueve), sin tocar bots.js.
const J3BOT = {};
function j3Mueve(J, huye, huyeRecta) {
  if (!G.m9 || !G.m9.j3) return; const W = j3W(), t = G.t;
  for (const o of W.o) if (!o.fin && o.dano) huyeRecta(o.x, o.y, o.x + o.vx * 0.5, o.y + o.vy * 0.5, 1.9, 6, true);
  for (const z of W.z) if (!z.hecho && z.dano) huye(z.x, z.y, z.r + 1.2, 7, t > z.t1 - 0.5);
}
function j3Bot(t) { const B = J3BOT[t], F = M9[t]; if (!B || !F) return; F.botNo = (m) => B.no(m); if (B.arma) F.botArma = (m, d, alG, pol) => B.arma(m, d, alG, pol);
  if (B.mueve) F.botMueve = (m, J, huye, huyeRecta, E, pol) => { j3Mueve(J, huye, huyeRecta); return B.mueve(m, J, G.mon.filter(o => !o.muerto), huye, huyeRecta, E, pol) || [0, 0]; }; }

// ================= INMUNIDADES CON SU PORQUÉ =================
// Un jefe recibe daño solo de las armas que tienen sentido contra él. M9[tipo].inmune(m, fuerza) devuelve el porqué si esa fuerza no le hace nada,
// y M9[tipo].multF(m, fuerza) un multiplicador que cambia con la fase. Se mira en el golpe mismo, con la fuerza del golpe, así vale para todas las armas.
// Quien juega lo ve. Escudo gris sobre el jefe, IMMUNE en grande con el porqué debajo, chispas que rebotan y una frase de radio la primera vez.
// Lo puede usar cualquier jefe. Este archivo se carga antes que los otros jefe_*.js.
if (typeof danaMonstruo === 'function' && !danaMonstruo.jm) { const viejo = danaMonstruo;
  danaMonstruo = function (m, fuerza, base, ox, oy) { const F = m && M9[m.t];
    if (F && !m.muerto) { if (F.inmune) { const r = F.inmune(m, fuerza); if (r) { jmInmune(m, r, fuerza); return false; } } if (F.multF) base *= F.multF(m, fuerza); }
    return viejo(m, fuerza, base, ox, oy); }; danaMonstruo.jm = true; }
if (typeof m9Transforma === 'function' && !m9Transforma.jm) { const viejoW = m9Transforma;      // la W entra por aquí, no por danaMonstruo
  m9Transforma = function (m, s) { const F = M9[m.t]; if (F && F.inmune && !m.muerto && m.est !== 'nace') { const r = F.inmune(m, 2); if (r) { jmInmune(m, r, 2); return false; } } return viejoW(m, s); }; m9Transforma.jm = true; }
const JM_GRIS = [0.62, 0.7, 0.82];
function jmInmune(m, r, fuerza) {
  const t = G.t, L = G.jmInm || (G.jmInm = []); let q = L.find(o => o.m === m && o.r.k === r.k);
  if (!q) { q = { m, r, t0: t, tz: r.z || 3.2 }; L.push(q); } else if (t - q.t0 > 0.75) q.t0 = t; else return;
  const p = pies(m.x, m.y, (r.z || 2) * 0.6), col = fuerza === 0 ? AMBAR : fuerza === 1 ? QG : VIOL; SON.nopuede && SON.nopuede(m.x, m.y);
  efecto({ k: 'onda', x: m.x, y: m.y, z: (r.z || 2) * 0.6, r0: 10, r1: 70, dur: 0.35, col: JM_GRIS, gr: 3 }); chispas(p[0], p[1], 14, BLANCO, col, 60, 220, 0, Math.PI * 2, 200, 0.4, 2);
  const D = G.jmDichos || (G.jmDichos = {}), UI = window.__coq && window.__coq.ui, ocupada = UI && (UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur) || UI.radioCola && UI.radioCola.length);
  if (r.radio && !D[r.k] && !ocupada) { D[r.k] = 1; m9Radio(r.radio, r.quien || 'varela'); } }      // la radio solo si está libre, para que no llegue tarde a otra fase. Si no, lo dirá al siguiente golpe
// Se pinta desde el mundo de cada jefe. Escudo de seis lados que tiembla, placa oscura y las dos líneas de texto
function jmPintaInmune(S) {
  const L = G.jmInm; if (!L || !L.length) return; const t = G.t;
  for (const q of L) { const u = (t - q.t0) / 1.25; if (u >= 1 || q.m.muerto) continue; const k = u < 0.75 ? 1 : (1 - u) / 0.25, m = q.m, c = S(pies(m.x, m.y, (q.r.z || 2) * 0.6)), R = (q.r.R || 2.4) * M.PXM * (1 + 0.08 * Math.sin(u * 30) * (1 - u));
    for (let i = 0; i < 6; i++) { const a0 = i * 1.0472 + 0.52, a1 = a0 + 1.0472, x0 = c[0] + Math.cos(a0) * R, y0 = c[1] + Math.sin(a0) * R * 0.8, x1 = c[0] + Math.cos(a1) * R, y1 = c[1] + Math.sin(a1) * R * 0.8; PIN.linea(x0, y0, x1, y1, 9, J3_TINTA, 0.45 * k, 1); PIN.linea(x0, y0, x1, y1, 5, JM_GRIS, 0.85 * k, 2.2); }
    PIN.mancha(c[0], c[1], R * 1.05, R * 0.85, JM_GRIS, 0.22 * k, 1.3); foco(c[0] + CX, c[1] + CY, R * 1.3, JM_GRIS, 1.1 * k, 0.4 * k);
    let e = S(pies(m.x, m.y, q.tz)); const B = G.jefe, yR = (B && B.yRadio || 64) + 84, rotOn = B && B.rot && t - B.rot.t0 < 1.6;
    if (e[1] - 30 < yR || rotOn && Math.abs(e[1] - VH * 0.3 - 20) < 70) { const g = S(pies(m.x, m.y)); e = [g[0], g[1] + 46]; if (rotOn) e[1] = Math.max(e[1], VH * 0.3 + 96); }      // el rótulo no se mete bajo la radio ni encima del rótulo de fase
    TXT_MUNDO.push({ s: q.r.rot || 'IMMUNE', x: e[0], y: e[1] - 30, al: k, col: '#ffffff', tam: 24, placa: true }); TXT_MUNDO.push({ s: q.r.porque, x: e[0], y: e[1], al: k, col: '#cfe0ff', tam: 14, placa: true }); }
  G.jmInm = L.filter(q => t - q.t0 < 1.25 && !q.m.muerto); }

// ================= JEFE NIVEL 7. EL ANTINÚCLEO DE ANTIHELIO =================
// Dos antiprotones y dos antineutrones. STAR, en el colisionador RHIC, vio dieciocho en 2011. Es el antinúcleo más pesado que se ha visto.
// Tiene la misma masa que el helio 4, 3,73 GeV, y la carga al revés, menos dos. Si toca materia se aniquila. Su masa entera se vuelve energía, sobre todo piones.
// Aquí vive en una trampa magnética, como los antiprotones de CERN. Una carga no puede salir del campo. Algo neutro, sí.
// Lo que le quita vida. El Fotón por su carga (doble con carga menos dos, normal como antideuterón), el Gluon por sus antiquarks, chocar con la pared
// de la trampa y comerse un átomo del gas que queda en el vacío. Cada fase pierde un antinucleón. Antihelio 4, antihelio 3 y antideuterón.
const AH = { R: 3.2, rx: 20.5, ry: 11.2, comp: ['p', 'n', 'p', 'n'], vel: [2.0, 2.8, 4.0], av: [1.05, 0.85, 0.62], cada: [4.6, 3.6, 2.5], gas: [7.5, 5.2, 0], pared: 0.04, come: 0.04, pos: [0, 7.5, 9] };
const AH_ROSA = [1, 0.32, 0.62], AH_CIAN = [0.15, 0.85, 1], AH_PI = [[1, 0.42, 0.72], [0.45, 0.62, 1]];
m9Tipo('jefeAntihelio', { hp: 9000, r: 1.8, vel: 2.2, rs: [40, 14], q: 0, alto: 84, jefe: true }, [2, 1, 0]);
m9Tipo('ahGas', { hp: 9999, r: 0.9, vel: 0.8, rs: [12, 4], q: 0, alto: 30 }, [1, 1, 1]);      // nada le hace daño, pero lo dice el rótulo de inmune y no el texto gris
const ahT = () => { const W = j3W(); return W.trap || (W.trap = { rx: AH.rx, ry: AH.ry, k: 1, roto: {}, on: 0 }); };
const ahE = (x, y) => { const T = ahT(); return (x / T.rx) * (x / T.rx) + (y / T.ry) * (y / T.ry); };
const ahAng = (x, y) => { const T = ahT(); return Math.atan2(y / T.ry, x / T.rx); };
const ahBorde = (a, f) => { const T = ahT(); return [Math.cos(a) * T.rx * (f || 1), Math.sin(a) * T.ry * (f || 1)]; };
function ahRayo(x, y, ux, uy) { const T = ahT(), A = (ux / T.rx) ** 2 + (uy / T.ry) ** 2, B = 2 * (x * ux / T.rx ** 2 + y * uy / T.ry ** 2), C = (x / T.rx) ** 2 + (y / T.ry) ** 2 - 1; return (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A); }
JEFES9.jefeAntihelio = {
  entra() { const m = m9Jefe('jefeAntihelio', 0, 0, 15000, 4.4);      // 9000 a 15000, en el nivel entero caía en 47 s const W = j3W(); W.trap = null; ahT(); if (typeof CINE !== 'undefined' && CINE && CINE.m9) CINE.cam[1] += VH * 0.2;
    Object.assign(m, { n: 4, comp: AH.comp.slice(), rot: 0, vx: 0, vy: 0, st: 'flota', sj: 0, cd: 2.2, sigGas: G.t + 7, armTxt: 'it does not go in', tPared: -9, dichos: {}, tNace: G.t, cuenta: { pared: 0, gas: 0, emb: 0, z: 0 } });
    TABLA[0].jefeAntihelio = 2; TABLA[1].jefeAntihelio = 1; TABLA[2].jefeAntihelio = 1; m.z = 0; G.J.x = clamp(G.J.x, -12, 12); G.J.y = clamp(G.J.y, -6, -3); return m; },
  reintento() { const B = G.jefe; if (!B || G.reintento) return false; const m = B.m, r = m9Reintento([1, 0.66, 0.33]); if (r) { m.st = 'flota'; m.cd = 2.5; m.vx = m.vy = 0; m.x = 0; m.y = 0; for (const o of G.mon) if (o.t === 'ahGas') o.muerto = true; j3W().o.length = 0; j3W().z.length = 0; } return r; } };
function ahRadio(m, clave, txt, quien) { if (m.dichos[clave]) return; m.dichos[clave] = true; m9Radio(txt, quien); }
// La aniquilación. Un antinucleón y un nucleón se vuelven, de media, cinco piones. Los cargados se curvan en el campo de la trampa, cada signo a un lado.
// El pión neutro da dos fotones al momento, que aquí son dos destellos.
function ahAniquila(x, y, fz, dueno, conPiones) {
  const J = G.J, W = j3W(); W.marcas.push({ x, y, t0: G.t, R: (1.2 + fz) * M.PXM * 0.9, col: AH_ROSA }); j3Golpe(Math.min(1, 0.4 + fz * 0.4)); SON.gamma(x, y); SON.choque(x, y);
  efecto({ k: 'onda', x, y, z: 0.5, r0: 8, r1: AH.R * M.PXM * 1.5, dur: 0.5, col: AH_ROSA, gr: 3 }); efecto({ k: 'onda', x, y, z: 0.5, r0: 4, r1: AH.R * M.PXM, dur: 0.35, col: BLANCO, gr: 2 });
  j3Chorro(x, y, 1, 26 + 20 * fz, BLANCO, AH_ROSA, 4, 14, 3, 11, 0.9, { tam: 2, luz: 0.5, reb: 0.5 }); j3Chorro(x, y, 0.4, 14, [1, 0.8, 0.9], [0.5, 0.2, 0.4], 2, 6, 1, 4, 1.6, { tam: 3, reb: 0.3, roza: 0.7 });
  if (Math.hypot(J.x - x, J.y - y) < AH.R) danaJugador(18, x, y, AH_ROSA, 'jefeAntihelio');
  if (conPiones) { const n = conPiones, a0 = azar() * 6.283; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, a = a0 + i * 6.283 / n, v = ent(9, 12); j3Orbe({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 1.4 * s, r: 0.42, dano: 10, col: AH_PI[i % 2], vida: 2.4, fuente: 'jefeAntihelio', z: 0.8, pion: s, marca: ahMarcaPion }); }
    texto(x, y + 3, 'p̄ p → π⁺ π⁻ π⁰ ...', AH_ROSA); }
  if (dueno) { dueno.hp -= G.jefe.hpMax * fz * (dueno.e9 === 'vive' ? 1 : 0); dueno.golpe = 0.12; numero(dueno, G.jefe.hpMax * fz, AH_ROSA); }
}
function ahMarcaPion(o, p, k) { const s = o.pion > 0 ? '+' : '−'; ktxMundo && ktxMundo('π' + s, p[0], p[1] - 16, 0.8 * k); }
function ahPared(m, x, y) {      // choca con la pared de la trampa, que es materia
  const t = G.t, T = ahT(), a = ahAng(x, y), b = ahBorde(a, 0.99); if (t - m.tPared < 1.3) return; m.tPared = t; m.cuenta.pared++; T.roto[Math.round(a * 8)] = t;
  ahAniquila(b[0], b[1], AH.pared, m, 4); texto(b[0], b[1] + 2.6, 'annihilated on the trap wall', AH_ROSA); for (const s of [-0.18, 0.18]) { const c = ahBorde(a + s, 0.99); W9Chisp(c); }
  const d = Math.hypot(m.x, m.y) || 1; m.vx = -m.x / d * 9; m.vy = -m.y / d * 9; m.st = 'recobra'; m.sj = t;
  ahRadio(m, 'pared', 'It hit the trap wall. The wall is matter. | Push it there and keep clear.', 'souto');
}
function W9Chisp(c) { j3Chorro(c[0], c[1], 1.4, 10, BLANCO, AH_CIAN, 2, 7, 2, 8, 0.7, { tam: 1.5 }); }
function ahPierde(m, cual) {      // se le cae un antinucleón. Si es neutro, la trampa no lo sujeta y se va recto. Si tiene carga, gira en el campo
  const i = m.comp.lastIndexOf(cual); if (i < 0) return; m.comp.splice(i, 1); m.n = m.comp.length; const J = G.J, a = Math.atan2(m.y - J.y, m.x - J.x) + ent(-0.6, 0.6);
  j3Golpe(1); G.destello = Math.max(G.destello, 0.6); SON.decae(m.x, m.y); efecto({ k: 'onda', x: m.x, y: m.y, z: 1, r0: 10, r1: 220, dur: 0.7, col: AH_ROSA, gr: 3 });
  if (cual === 'n') { j3Orbe({ x: m.x, y: m.y, vx: Math.cos(a) * 11, vy: Math.sin(a) * 11, r: 0.7, dano: 0, col: [0.75, 0.78, 0.95], vida: 6, z: 1.1, marca: (o, p, k) => ktxMundo && ktxMundo('n̄', p[0], p[1] - 18, k),
      alFin: (o) => { const b = ahBorde(ahAng(o.x, o.y), 0.99); ahAniquila(b[0], b[1], 0, null, 4); texto(b[0], b[1] + 2.6, 'neutral. The trap could not hold it', [0.8, 0.85, 1]); } }); }
  else { const e = G.estres; G.estres = true; const q = engendra('proton', m.x + Math.cos(a) * 2, m.y + Math.sin(a) * 2, null, true); G.estres = e; q.jefe9 = true; q.cd = 2.5; q.kx = Math.cos(a) * 10; q.ky = Math.sin(a) * 10; texto(m.x, m.y + 4, 'a free antiproton', AH_ROSA); }
}
function ahPositrones(m) { const k = Math.floor(azar() * 4), a = k * Math.PI / 2 + Math.PI / 4, b = ahBorde(a, 0.9); SON.carga(0.8, b[0], b[1]); efecto({ k: 'onda', x: b[0], y: b[1], z: 1, r0: 6, r1: 90, dur: 0.5, col: [1, 0.85, 0.3], gr: 3 });
  j3Chorro(b[0], b[1], 2.4, 20, BLANCO, [1, 0.85, 0.3], 3, 9, 1, 6, 0.7, { tam: 2, luz: 0.3 }); texto(b[0], b[1] + 3, 'positron injection', [1, 0.85, 0.3]);
  for (let i = 0; i < 3; i++) { const e = G.estres; G.estres = true; const q = engendra('chispa', b[0] - Math.cos(a) * (1.5 + i), b[1] - Math.sin(a) * (1.5 + i) * 0.6, { x: b[0], y: b[1] }, true); G.estres = e; q.jefe9 = true; q.ahPos = true; q.cd = ent(1.5, 2.5); }
  ahRadio(m, 'pos', 'At CERN they mix antiprotons with positrons to make antihydrogen. Here come positrons.', 'varela'); }
// El átomo de gas que se cuela en el vacío. Es materia y el jefe va a por él. El Cañón Z lo empuja. Nada más le hace nada.
function ahGasNace() { const T = ahT(), a = Math.floor(azar() * 4) * Math.PI / 2 + Math.PI / 4, b = ahBorde(a, 0.86), e = G.estres; G.estres = true; const g = engendra('ahGas', b[0], b[1]); G.estres = e;
  Object.assign(g, { est: 'vive', z: 0, jefe9: true, vida9: G.t, ang: a + Math.PI, coil: a }); SON.carga(0.6, b[0], b[1]); j3Chorro(b[0], b[1], 2.4, 16, BLANCO, [0.7, 0.75, 0.85], 2, 6, 1, 5, 0.9, { tam: 2 }); texto(b[0], b[1] + 3, 'vacuum leak. A gas atom', [0.8, 0.85, 0.95]); return g; }
M9.ahGas = { frame0: 'chispa_m0',
  paso(m, dt) { const t = G.t; m.x += Math.cos(m.ang) * 0.9 * dt; m.y += Math.sin(m.ang) * 0.6 * dt; m.ang += Math.sin(t * 0.7 + m.id) * 0.4 * dt; if (ahE(m.x, m.y) > 0.9) m.ang = Math.atan2(-m.y, -m.x);
    if (t - m.vida9 > 18) { m.muerto = true; texto(m.x, m.y + 2, 'pumped away', GRIS); } },
  mata() { return false; }, noW: 'a hydrogen atom. Nothing for the W here', W() { return true; },
  inmune() { return { k: 'ahGas', rot: 'IMMUNE', porque: 'One neutral atom. Only the Z pushes it', z: 1.4, R: 1.1 }; },
  dibuja(m, S) { const t = G.t, p = S(pies(m.x, m.y, 0.9)), g = S(pies(m.x, m.y)), B = G.jefe && G.jefe.m, cerca = B ? clamp(1 - (Math.hypot(B.x - m.x, B.y - m.y) - 2) / 7, 0, 1) : 0;
    PIN.sombra(g[0], g[1], 14, 6, 0.3); for (let i = 0; i < 5; i++) { const a = t * 0.8 + i * 1.26, r = 8 + 3 * Math.sin(t * 2 + i); PIN.mancha(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.6, 12, 10, [0.62, 0.68, 0.8], 0.28, 1.4); }
    PIN.mancha(p[0], p[1], 6, 6, mezcla([1, 0.75, 0.5], AH_ROSA, cerca), 0.9, 1.3); PIN.anillo(p[0], p[1], 11, 1.2, [0.75, 0.85, 1], 0.6);
    const a = t * 6, e = [p[0] + Math.cos(a) * 11, p[1] + Math.sin(a) * 11 * 0.55]; PIN.mancha(e[0], e[1], 3, 3, [0.5, 0.75, 1], 1, 1.2); ktxMundo && ktxMundo('H', p[0], p[1] - 20, 0.7);
    if (cerca > 0) { const R = AH.R * M.PXM; PIN.anilloVivo(g[0], g[1], R, 1.4, AH_ROSA, 0.25 + 0.6 * cerca * (0.6 + 0.4 * Math.sin(t * 20))); PIN.disco(g[0], g[1], R * cerca, AH_ROSA, 0.1 * cerca); } }
};
M9.jefeAntihelio = {
  paso(m, dt) {
    const J = G.J, B = G.jefe, t = G.t, T = ahT(), W = j3W(); m9Armadura(m); m.jt += dt; m.golpe -= dt; m.atur = 0;
    m.rot += dt * (m.st === 'embiste' ? 7 : 1.6 + (3 - (B ? 0 : 0)) * 0.2 * (4 - m.n));
    if (m.e9 === 'entra') { ahEntradaPaso(m, dt); m.hpAnt = m.hp; m.kx = m.ky = 0; return; }
    if (m.e9 === 'muere') { ahMuertePaso(m, dt); m.hpAnt = m.hp; return; }
    const f = B.fase;
    // fases. Cada una pierde un antinucleón
    if (f === 1 && m.hp <= B.hpMax * 0.66) { m9PonFase(m, 2, 'ANTIHELIUM 3', 'An antineutron escaped. Still charge −2'); ahPierde(m, 'n'); m.st = 'recobra'; m.sj = t; m.sigGas = t + 2;
      ahRadio(m, 'f2', 'It lost an antineutron. No charge, so the magnetic trap cannot hold it.', 'varela'); }
    if (f === 2 && m.hp <= B.hpMax * 0.33) { m9PonFase(m, 3, 'ANTIDEUTERON', 'One antiproton, one antineutron. Charge −1'); ahPierde(m, 'p'); TABLA[0].jefeAntihelio = 1; m.st = 'recobra'; m.sj = t; T.aprieta = t;
      ahRadio(m, 'f3', 'Antideuteron now. Charge minus one, so the Photon bites half as hard.', 'varela'); }
    if (m.hp <= 0) { m9Muere(m, 3.6); m.hp = 0; m.mt = 0; W.o.length = 0; W.z.length = 0; for (const o of G.mon) if (o.t === 'ahGas') o.muerto = true; ahRadio(m, 'fin', 'All of its mass became energy. | Pions and light. E equals m c squared.', 'varela'); return; }
    // la trampa se aprieta en la fase 3
    if (T.aprieta) { const u = clamp((t - T.aprieta) / 6, 0, 1); T.k = 1 - 0.3 * m9Suave(u); T.rx = AH.rx * T.k; T.ry = AH.ry * (1 - 0.22 * m9Suave(u)); if (u > 0.4) ahRadio(m, 'aprieta', 'They are squeezing the trap. | Now it has nowhere to go but you.', 'souto'); }
    // el gas
    if (AH.gas[f - 1] && t >= m.sigGas) { m.sigGas = t + AH.gas[f - 1] * ent(0.85, 1.15); if (G.mon.filter(o => o.t === 'ahGas' && !o.muerto).length < 2) ahGasNace(); }
    // positrones. ALPHA mezcla antiprotones con una nube de positrones para fabricar antihidrógeno. Aquí la trampa los inyecta y te buscan
    if (AH.pos[f - 1] && t >= (m.sigPos || (m.sigPos = t + 3))) { m.sigPos = t + AH.pos[f - 1] * ent(0.85, 1.15); if (G.mon.filter(o => o.ahPos && !o.muerto).length < 4) ahPositrones(m); }
    // a qué va. La materia más cercana. Tú eres materia
    let obj = null, od = Math.hypot(J.x - m.x, J.y - m.y) * (f === 3 ? 0.5 : 1.25); for (const o of G.mon) if (o.t === 'ahGas' && !o.muerto) { const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < od) { od = d; obj = o; } }
    const tx = obj ? obj.x : J.x, ty = obj ? obj.y : J.y, dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy) || 0.01; m.obj = obj; m.esp = dx < 0;
    if (obj && d < 1.9 + TIPOS.ahGas.r) { obj.muerto = true; m.cuenta.gas++; ahAniquila(obj.x, obj.y, AH.come, m, 5); texto(m.x, m.y + 4.2, 'it ate a gas atom', AH_ROSA); ahRadio(m, 'gas', 'One stray gas atom and it annihilates. | That is why traps need such a vacuum.', 'varela'); m.st = 'recobra'; m.sj = t; }
    { const dx0 = (m.kx || 0) - (m.kx0 || 0), dy0 = (m.ky || 0) - (m.ky0 || 0); if (Math.hypot(dx0, dy0) < 10) { m.kx = (m.kx0 || 0) + dx0 * 0.06; m.ky = (m.ky0 || 0) + dy0 * 0.06; } else { m.cuenta.z++; texto(m.x, m.y + 4, 'Z push', VIOL); } }      // 3,7 GeV no se mueve con un fotón. El empujón del Cañón Z, sí
    m.x += (m.kx || 0) * dt; m.y += (m.ky || 0) * dt; m.kx = (m.kx || 0) * Math.pow(0.08, dt); m.ky = (m.ky || 0) * Math.pow(0.08, dt); m.kx0 = m.kx; m.ky0 = m.ky;
    if (m.st === 'flota' || m.st === 'recobra') { const v = AH.vel[f - 1] * (m.st === 'recobra' ? 0.4 : 1); m.vx += (dx / d * v - m.vx) * Math.min(1, dt * 2.2); m.vy += (dy / d * v - m.vy) * Math.min(1, dt * 2.2);
      const e = ahE(m.x, m.y); if (e > 0.72) { m.vx -= m.x / T.rx * 6 * dt * (e - 0.72) * 8; m.vy -= m.y / T.ry * 6 * dt * (e - 0.72) * 8; }
      m.x += m.vx * dt; m.y += m.vy * dt; if (m.st === 'recobra' && t - m.sj > 1.1) { m.st = 'flota'; m.cd = Math.min(m.cd, 1.4); }
      m.cd -= dt; if (m.st === 'flota' && m.cd <= 0 && !obj) { m.st = 'apunta'; m.sj = t; m.serie = f === 1 ? 1 : f === 2 ? 2 : 3; ahApunta(m); } }
    else if (m.st === 'apunta') { m.x += m.vx * dt * 0.2; m.y += m.vy * dt * 0.2; m.vx *= 0.9; m.vy *= 0.9; if (t - m.sj >= m.av) { m.cuenta.emb++; m.st = 'embiste'; m.sj = t; SON.embiste(m.x, m.y); m.hecho = false; tiembla(3); } }
    else if (m.st === 'embiste') { const x0 = m.x, y0 = m.y, sp = 21 + 3 * f; m.x += m.dx * sp * dt; m.y += m.dy * sp * dt; if (azar() < dt * 50) j3Part(m.x, m.y, ent(0.3, 2), -m.dx * ent(2, 6) + ent(-2, 2), -m.dy * ent(2, 6) + ent(-2, 2), ent(0, 3), { c0: BLANCO, c1: AH_ROSA, vida: 0.5, tam: 2, g: 6 });
      if (!m.hecho && distSeg(J.x, J.y, x0, y0, m.x, m.y) < 2.3) { if (danaJugador(22, m.x, m.y, AH_ROSA, 'jefeAntihelio')) { m.hecho = true; j3Golpe(0.6); efecto({ k: 'aniq', x: J.x, y: J.y, z: 0.8, dur: 0.4, r: 1.2 }); } }
      const pas = ((m.x - m.sx) * m.dx + (m.y - m.sy) * m.dy); if (ahE(m.x, m.y) >= 0.97) { ahPared(m, m.x, m.y); m.serie = 0; }
      else if (pas >= m.L) { m.serie--; if (m.serie > 0) { m.st = 'apunta'; m.sj = t; m.av = AH.av[f - 1] * 0.6; ahApunta(m, true); } else { m.st = 'recobra'; m.sj = t; m.vx = m.dx * 3; m.vy = m.dy * 3; m.cd = AH.cada[f - 1] * ent(0.85, 1.15); } } }
    if (m.st !== 'embiste') { const e = ahE(m.x, m.y); if (e >= 1) { ahPared(m, m.x, m.y); } }
    m.x = clamp(m.x, -T.rx, T.rx); m.y = clamp(m.y, -T.ry, T.ry);
    if (m.st !== 'embiste' && Math.hypot(J.x - m.x, J.y - m.y) < 2.2) { if (danaJugador(12, m.x, m.y, AH_ROSA, 'jefeAntihelio')) { efecto({ k: 'aniq', x: (J.x + m.x) / 2, y: (J.y + m.y) / 2, z: 0.8, dur: 0.35, r: 0.8 }); SON.gamma(J.x, J.y); } }
    m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive'; }, noW: 'it is stable. The weak force has nothing to decay',
  // la W no le hace nada. Es estable, como el helio. La débil no encuentra nada que desintegrar. El Fotón y el Gluon sí
  inmune(m, f) { return f === 2 && m.e9 === 'vive' ? { k: 'ahW', rot: 'IMMUNE', porque: 'Stable. Nothing for the W to decay', radio: 'Antihelium is as stable as helium. | The W finds nothing to decay. Photon or Gluon.', quien: 'varela', z: 3, R: 2.8 } : null; },
  mundo(m, dt) { const J = G.J, T = ahT(), t = G.t; j3PasoPart(dt); j3PasoOrbes(dt, (x, y) => ahE(x, y) < 1.02); j3PasoZonas(); const W = j3W(); W.marcas = W.marcas.filter(q => t - q.t0 < 0.9);
    if (m.e9 === 'vive' || m.e9 === 'entra') { const e = ahE(J.x, J.y); if (e > 0.94) { const s = Math.sqrt(0.94 / e); J.x *= s; J.y *= s; if (t - (T.tToca || -9) > 0.6) { T.tToca = t; const b = ahBorde(ahAng(J.x, J.y), 1); W9Chisp(b); SON.toque && SON.toque(b[0], b[1]); } } }
    for (const o of G.mon) if (o.t === 'proton' && o.anti && o.jefe9 && !o.muerto) { const e = ahE(o.x, o.y); if (e > 0.9) { const s = Math.sqrt(0.9 / e); o.x *= s; o.y *= s; o.kx = -o.kx; o.ky = -o.ky; } } },
  dibuja(m, S, pon) { ahCuerpo(m, S, pon); },
  finD(f, S, pon, dtR) { if (G.t - f.t0 > 3.5) return; j3PasoPart(dtR); j3PintaPart(S); ahPintaPiones(S, dtR); },
  mundoD(m, S, pon, dtR) { ahTrampa(m, S, pon); const W = j3W(), t = G.t; for (const z of W.z) j3PintaZona(S, z);
    if (m.e9 === 'vive' && m.st === 'apunta') j3Pasillo(S, m.x, m.y, m.bx, m.by, 3.4, AH_ROSA, clamp((t - m.sj) / m.av, 0, 1));
    if (m.e9 === 'vive' && m.st === 'apunta' && m.pegaPared) { const p = S(pies(m.bx, m.by)), k = clamp((t - m.sj) / m.av, 0, 1), R = AH.R * M.PXM; PIN.disco(p[0], p[1], R * k, AH_ROSA, 0.14); PIN.anilloVivo(p[0], p[1], R, 1.4, AH_ROSA, 0.4 + 0.5 * k); }
    if (m.e9 === 'vive' && m.obj && !m.obj.muerto) { const a = S(pies(m.x, m.y, 1.2)), b = S(pies(m.obj.x, m.obj.y, 0.9)), d = Math.hypot(m.obj.x - m.x, m.obj.y - m.y), k = clamp(1 - (d - 2) / 9, 0, 1); if (k > 0) { PIN.linea(a[0], a[1], b[0], b[1], 2 + 4 * k, AH_ROSA, (0.25 + 0.6 * k) * (0.6 + 0.4 * Math.sin(t * 24)), 4, 7, -t * 60); } }
    for (const q of W.marcas) { const u = (t - q.t0) / 0.9; j3Estrella(S, q.x, q.y, 1, q.R, u, q.col, 8); }
    j3PintaPart(S); j3PintaOrbes(S); ahPintaPiones(S, dtR || 0); jmPintaInmune(S); },
  barra(m, B) { B.yRadio = 70; const nom = m.n >= 4 ? 'ANTIHELIUM 4' : m.n === 3 ? 'ANTIHELIUM 3' : 'ANTIDEUTERON', q = m.comp.filter(c => c === 'p').length;
    return { n: nom, cifra: 'A = −' + m.n + '  Q = −' + q, col: '#ff5aa0', colS: '#7a1a50', titulo: 'ANTIHELIUM 4', sub: 'Two antiprotons, two antineutrons. STAR saw 18 in 2011', cortes: [0.66, 0.33],
      extra: (ctx, x, y, w) => { hplaca(x, y, w, 16, '#ff5aa0', { c: 2, relleno: 'rgba(14,10,24,0.85)' }); for (let i = 0; i < 4; i++) { const c = AH.comp[i], vivo = i < m.comp.length, px = x + 8 + i * 15; ctx.fillStyle = vivo ? (m.comp[i] === 'p' ? '#ff5aa0' : '#9aa6c8') : '#2a2438'; ctx.fillRect(px, y + 4, 10, 8); ctx.fillStyle = H_C.tinta; ctx.fillRect(px + 3, y + 7, 4, 2); }
        ptx('Photon ×' + TABLA[0].jefeAntihelio + '  Gluon ×1  W ×0', x + w - 8, pcentro(y + 2, 12, 'Jersey'), 12, K.crema, 'right'); } }; },
};
function ahApunta(m, segunda) {      // apunta al físico y pinta el pasillo hasta la pared o un poco más allá de ti
  const J = G.J, B = G.jefe, px = J.x + (J.vx || 0) * 0.35, py = J.y + (J.vy || 0) * 0.35, a = Math.atan2(py - m.y, px - m.x); m.dx = Math.cos(a); m.dy = Math.sin(a); m.sx = m.x; m.sy = m.y; m.av = segunda ? AH.av[B.fase - 1] * 0.6 : AH.av[B.fase - 1];
  const hasta = ahRayo(m.x, m.y, m.dx, m.dy), quiero = Math.hypot(J.x - m.x, J.y - m.y) + 7; m.L = Math.min(hasta, quiero); m.pegaPared = hasta <= quiero; m.bx = m.x + m.dx * m.L; m.by = m.y + m.dy * m.L; SON.carga(m.av, m.x, m.y);
}
// ---------- la trampa, el suelo y la entrada ----------
function ahTrampa(m, S, pon) {
  const t = G.t, T = ahT(), B = G.jefe, f = B ? B.fase : 1, ent0 = m.e9 === 'entra' ? m.jt : 99, forma = clamp((ent0 - 1.25) / 0.6, 0, 1), muere = m.e9 === 'muere' ? clamp((m.jt - 0.9) / 2.4, 0, 1) : 0;
  const col = f === 3 ? mezcla(AH_CIAN, AH_ROSA, 0.65) : f === 2 ? mezcla(AH_CIAN, [0.75, 0.5, 1], 0.4) : AH_CIAN, vivo = (1 - muere) * (m.e9 === 'muere' && Math.floor(t * 18) % 3 === 0 ? 0.3 : 1);
  // el vacío de dentro, un poco más oscuro, y la rejilla del suelo con el campo
  if (forma > 0) { const c = S(pies(0, 0)); for (let i = 0; i < 3; i++) PIN.sombra(c[0], c[1], T.rx * M.PXM * (1 - i * 0.18), T.ry * M.PXM * M.SE * (1 - i * 0.18), 0.12 * forma * vivo); }
  const ba = m.e9 === 'vive' ? ahAng(m.x, m.y) : 0, be = m.e9 === 'vive' ? ahE(m.x, m.y) : 0, cal = clamp((be - 0.55) / 0.4, 0, 1);
  const N = 72, tope = forma * N; let pa = null;
  for (let i = 0; i <= tope; i++) { const a = i / N * 6.283 - Math.PI / 2, b = ahBorde(a), q = S(pies(b[0], b[1])), da = Math.abs(((a - ba) % 6.283 + 9.425) % 6.283 - 3.1416), hot = cal * clamp(1 - da / 0.55, 0, 1), roto = T.roto[Math.round(((a % 6.283) + 6.283) % 6.283 * 8)] || T.roto[Math.round(a * 8)];
    const rq = roto && t - roto < 3 ? 1 - (t - roto) / 3 : 0, c2 = mezcla(col, [1, 0.2, 0.25], Math.max(hot, rq)), al = vivo * (0.55 + 0.3 * Math.sin(t * 3 + i * 0.5) + 0.4 * hot) * (rq ? 0.4 + 0.6 * (Math.floor(t * 24 + i) % 2) : 1);
    if (pa) { PIN.linea(pa[0], pa[1], q[0], q[1], 7, J3_TINTA, 0.55 * vivo, 1); PIN.linea(pa[0], pa[1], q[0], q[1], 2 + hot, c2, 0.9 * al, 5); PIN.mancha(q[0], q[1], 16 + 12 * hot, 8 + 6 * hot, mezcla(c2, [0, 0.4, 1], 0.35), 0.5 * al, 1.4); }
    if (i % 2 === 0) { for (const hz of [0.5, 1.1, 1.7]) { const h = S(pies(b[0], b[1], hz + 0.15 * Math.sin(t * 3 + i + hz))); PIN.mancha(h[0], h[1], 5 + 3 * hot, 11, c2, (0.2 + 0.25 * hot) * al * (1.9 - hz) / 1.4, 1.5); } const h = S(pies(b[0], b[1], 2.1 + 0.2 * Math.sin(t * 2 + i))); PIN.mancha(h[0], h[1], 4, 4, mezcla(c2, BLANCO, 0.5), 0.7 * al, 1.3); }      // la cortina del campo, con altura
    if (hot > 0.3 && i % 2 === 0) foco(q[0] + CX, q[1] + CY, 26, [1, 0.25, 0.3], 1.2 * hot, 0.3);
    pa = q; }
  // líneas del campo que corren entre bobinas
  if (forma >= 1 && vivo > 0.2) for (let k = 0; k < 4; k++) { const a0 = k * Math.PI / 2 + Math.PI / 4, u = ((t * 0.5 + k * 0.25) % 1), a = a0 + u * Math.PI / 2, b = ahBorde(a, 0.96), q = S(pies(b[0], b[1], 0.7)); PIN.mancha(q[0], q[1], 10, 8, col, 0.6 * vivo, 1.4); foco(q[0] + CX, q[1] + CY, 24, col, 0.7 * vivo, 0.2); }
  // las cuatro bobinas. Bajan del techo en la entrada y se encogen hacia dentro cuando la trampa aprieta
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4, b = ahBorde(a, 1.09), cae = clamp((ent0 - 0.2 - k * 0.22) / 0.45, 0, 1), z = (1 - cae * cae) * 16, apaga = muere > 0 ? clamp((m.jt - 1.2 - k * 0.35) / 0.3, 0, 1) : 0;
    if (cae <= 0) continue; const g = S(pies(b[0], b[1])); PIN.sombra(g[0], g[1], 18 * cae, 8 * cae, 0.5);
    pon({ f: 'ah_bob', mx: pies(b[0], b[1], z)[0], my: pies(b[0], b[1], z)[1], alto: 88, ex: 1, ey: 1, amb: AMB_S, rs: [14, 5], z, gx: b[0], gy: b[1], orden: pant(b[0], b[1])[1], tinte: apaga ? [0.2, 0.2, 0.3, 0.5 * apaga] : null });
    const top = S(pies(b[0], b[1], z + 3.1)), lat = 0.7 + 0.3 * Math.sin(t * 9 + k); if (apaga < 1) { PIN.mancha(top[0], top[1], 22, 18, col, 0.7 * lat * (1 - apaga), 1.6); foco(top[0] + CX, top[1] + CY, 70, col, 1.3 * lat * (1 - apaga), 0.5); }
    if (f >= 2 && m.e9 === 'vive' && (k === 1 || k === 3 || f === 3) && azar() < 0.06) { j3Chorro(b[0], b[1], 3, 5, BLANCO, col, 1, 4, 0, 5, 0.5, { tam: 1.5 }); }
    if (f === 3 && m.e9 === 'vive') { const c2 = ahBorde(a + Math.PI / 2, 1.09), q2 = S(pies(c2[0], c2[1], 3)); relampago(top[0], top[1], q2[0], q2[1], Math.floor(t * 20) * 7 + k, 9, 5, mezcla(col, BLANCO, 0.3), 0.6, 0.3, 6); PIN.mancha((top[0] + q2[0]) / 2, (top[1] + q2[1]) / 2, 60, 30, col, 0.12, 1.8); } }
  if (m.e9 === 'entra') ahEntradaD(m, S);
}
function ahEntradaPaso(m, dt) {
  const j = m.jt, W = j3W(), T = ahT();
  for (let k = 0; k < 4; k++) { const tk = 0.2 + k * 0.22 + 0.45; if (j - dt < tk && j >= tk) { const b = ahBorde(k * Math.PI / 2 + Math.PI / 4, 1.09); j3Golpe(0.45); SON.choque(b[0], b[1]); efecto({ k: 'polvo', x: b[0], y: b[1], dur: 0.6, r: 2.6 }); j3Chorro(b[0], b[1], 0.2, 22, [0.75, 0.75, 0.8], [0.35, 0.35, 0.4], 3, 9, 2, 6, 1.2, { tam: 2.5, reb: 0.35, roza: 0.6 }); j3Chorro(b[0], b[1], 3, 12, BLANCO, AH_CIAN, 2, 8, 0, 8, 0.6, { tam: 1.5 }); } }
  if (j > 1.9 && j < 2.85) for (let i = 0; i < 3; i++) { const a = azar() * 6.283, r = ent(5, 9); j3Part(Math.cos(a) * r, Math.sin(a) * r * 0.7, ent(0.5, 3), 0, 0, 0, { atrae: [0, 0, 60], g: 0, c0: AH_ROSA, c1: BLANCO, vida: 0.6, tam: 2, roza: 1 }); }
  if (j - dt < 2.85 && j >= 2.85) { G.destello = 0.8; j3Golpe(0.9); SON.gamma(0, 0); efecto({ k: 'onda', x: 0, y: 0, z: 1, r0: 10, r1: 260, dur: 0.8, col: AH_ROSA, gr: 3 }); efecto({ k: 'onda', x: 0, y: 0, z: 1, r0: 6, r1: 140, dur: 0.6, col: BLANCO, gr: 2 }); j3Chorro(0, 0, 1.2, 40, BLANCO, AH_ROSA, 3, 12, 2, 10, 1.0, { tam: 2, luz: 0.4 }); }
  if (j >= 4.4) { m9FinEntrada(m); m.arm = 1; m9Radio('Do not let it touch anything. | Including you.', 'souto'); m.cd = 1.8; }
}
function ahEntradaD(m, S) {
  const j = m.jt, c = S(pies(0, 0, 1.2)), g = S(pies(0, 0));
  if (j > 1.85 && j < 3.1) { const u = clamp((j - 1.85) / 1.0, 0, 1), k = j < 2.85 ? 1 : 1 - (j - 2.85) / 0.25; PIN.sombra(g[0], g[1], 40 * u, 18 * u, 0.7 * k); PIN.anilloVivo(c[0], c[1], 30 * u + 4, 1.6, AH_ROSA, 0.9 * k); PIN.lente(c[0], c[1], 60 * u, -8 * u * k); PIN.mancha(c[0], c[1], 50 * u, 50 * u, AH_ROSA, 0.4 * k, 1.8); foco(c[0] + CX, c[1] + CY, 90, AH_ROSA, 1.6 * u * k, 0.5); }
  if (j > 1.2 && j < 1.9) { const u = (j - 1.2) / 0.7; for (let k = 0; k < 4; k++) { const a0 = k * Math.PI / 2 + Math.PI / 4, b0 = ahBorde(a0, 1.09), b1 = ahBorde(a0 + Math.PI / 2 * u, 1.0), p0 = S(pies(b0[0], b0[1], 3)), p1 = S(pies(b1[0], b1[1], 0.4)); relampago(p0[0], p0[1], p1[0], p1[1], Math.floor(G.t * 24) * 3 + k, 9, 1.6, AH_CIAN, 0.8, 0.3, 3); } }
}
// ---------- el cuerpo: cuatro bolas en negativo que giran ----------
const AH_POS = { 4: [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]], 3: [[1, 0, 0.35], [-0.5, 0.87, -0.35], [-0.5, -0.87, 0.2]], 2: [[1, 0, 0.2], [-1, 0, -0.2]], 1: [[0, 0, 0]] };
function ahCuerpo(m, S, pon) {
  const t = G.t, n = m.e9 === 'muere' ? m.comp.length : m.n, base = AH_POS[Math.max(1, n)] || AH_POS[4], lista = [];
  let esc = 1.45, temb = 0, blanco = 0, vis = 1;
  if (m.e9 === 'entra') { if (m.jt < 2.85) return; }
  if (m.e9 === 'muere') { temb = clamp(m.jt / 0.9, 0, 1); blanco = temb; if (m.jt > 0.92) return; }
  const sep = 1.22 * (m.e9 === 'muere' ? 1 - 0.6 * temb : 1) * (m.st === 'apunta' ? 0.85 : 1), r1 = m.rot, r2 = 0.35 + 0.2 * Math.sin(t * 0.7);
  const cs = Math.cos(r1), sn = Math.sin(r1), c2 = Math.cos(r2), s2 = Math.sin(r2), zc = 2.0 + 0.2 * Math.sin(t * 2.2);
  base.forEach((v, i) => { const L = Math.hypot(...v) || 1; let x = v[0] / L, y = v[1] / L, z = v[2] / L; const x1 = x * cs - y * sn, y1 = x * sn + y * cs; const y2 = y1 * c2 - z * s2, z2 = y1 * s2 + z * c2;
    let pop = 1; if (m.e9 === 'entra') { const tk = 2.85 + i * 0.15; pop = clamp((m.jt - tk) / 0.3, 0, 1); pop = pop < 1 ? Math.sin(pop * Math.PI * 0.75) / Math.sin(Math.PI * 0.75) : 1; }
    const jx = temb ? ent(-0.15, 0.15) * temb : 0; lista.push({ x: m.x + x1 * sep + jx, y: m.y + y2 * sep * 0.8, z: zc + z2 * sep, c: m.comp[i] || 'n', pop }); });
  lista.sort((a, b) => b.y - a.y);
  const g = S(pies(m.x, m.y)), cc = S(pies(m.x, m.y, zc)), late = 0.75 + 0.25 * Math.sin(t * 6);
  PIN.sombra(g[0], g[1], 60, 24, 0.6); PIN.mancha(g[0], g[1], 96, 40, AH_ROSA, 0.32 * late, 1.8); PIN.anillo(g[0], g[1], 48, 3, AH_ROSA, 0.5 * late); PIN.anillo(g[0], g[1], 30 + 18 * ((t * 1.5) % 1), 2, AH_ROSA, 0.5 * (1 - (t * 1.5) % 1));      // el suelo se tiñe de su luz
  PIN.lente(cc[0], cc[1], 64, -4 - 2 * Math.sin(t * 4)); PIN.mancha(cc[0], cc[1], 90, 80, AH_ROSA, 0.36 + 0.2 * blanco, 1.7); PIN.anillo(cc[0], cc[1], 60 + 4 * Math.sin(t * 5), 2, mezcla(AH_ROSA, BLANCO, 0.3), 0.4 * late);
  const fr = Math.floor(t * 3 + m.id) % 2, golpe = m.golpe > 0;
  for (const b of lista) { const p = pies(b.x, b.y, b.z), f = 'ah_' + b.c + (golpe ? 'g' : fr);
    pon({ f, mx: p[0], my: p[1], alto: 40, ex: b.pop * esc, ey: b.pop * esc, amb: [0.85, 0.8, 1], refl: false, rs: [12, 4], z: b.z, gx: b.x, gy: b.y, orden: pant(m.x, m.y)[1] + (m.y - b.y) * 4,
      tinte: blanco > 0 ? [1, 0.9, 0.95, 0.85 * blanco] : golpe ? [1, 0.75, 0.9, 0.8 * Math.min(1, m.golpe / 0.09)] : null, luces: [] });
    const q = S(p); for (let k = 0; k < 3; k++) { const ph = t * (5 + k * 1.3) + b.y * 3 + k * 2.1, r = 7 * b.pop, qx = q[0] + Math.cos(ph) * r, qy = q[1] - 26 * b.pop + Math.sin(ph * 1.3) * r * 0.6; PIN.punto(qx, qy, [ANTI(QR), ANTI(QG), ANTI(QB)][k], 0.95, 3); PIN.punto(qx, qy, BLANCO, 0.6, 1.5); }      // los tres antiquarks se mueven dentro de cada bola
    PIN.mancha(q[0], q[1] - 22, 34 * b.pop, 34 * b.pop, b.c === 'p' ? AH_ROSA : [0.6, 0.65, 0.95], 0.35, 1.7); }
  for (let i = 0; i < 6; i++) { const a = t * (2 + i * 0.3) + i * 1.05, r = 46 + 10 * Math.sin(t * 3 + i), q = [cc[0] + Math.cos(a) * r, cc[1] + Math.sin(a) * r * 0.55], col = [ANTI(QR), ANTI(QG), ANTI(QB)][i % 3]; PIN.mancha(q[0], q[1], 4, 4, col, 0.9, 1.3); PIN.mancha(q[0], q[1], 10, 10, col, 0.3, 1.6); }      // antiquarks que orbitan, en anticolor
  foco(cc[0] + CX, cc[1] + CY, 110, AH_ROSA, 1.3 + 0.3 * late + 2 * blanco, 0.7);
  if (m.st === 'embiste') { for (let i = 1; i <= 5; i++) { const q = S(pies(m.x - m.dx * i * 0.8, m.y - m.dy * i * 0.8, zc)); PIN.mancha(q[0], q[1], 60 - i * 7, 48 - i * 6, AH_ROSA, 0.4 - i * 0.06, 1.6); } }
}
// ---------- la muerte: aniquilación total ----------
// los piones de la aniquilación. Los cargados se curvan en el campo de la trampa, cada signo a su lado. El neutro sigue recto y da dos fotones.
// Rebotan en el cristal perdiendo energía. Contorno de tinta, cuerpo de su color y núcleo blanco, para que no se pierdan en el resplandor rosa.
const AH_PIC = { 1: [1, 0.55, 0.05], '-1': [0.1, 0.6, 1], 0: [1, 1, 0.75] };
function ahPintaPiones(S) {
  const W = j3W(), L = W.pim; if (!L || !L.length) return; const dt = clamp(G.t - (W.pimT || G.t), 0, 0.1); W.pimT = G.t;
  for (const p of L) { p.t += dt; if (p.s) { const w = 2.2 * p.s * dt, c = Math.cos(w), s = Math.sin(w), vx = p.vx * c - p.vy * s; p.vy = p.vx * s + p.vy * c; p.vx = vx; }
    p.vz -= 22 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vz = Math.abs(p.vz) > 2 ? -p.vz * 0.55 : 0; p.vx *= 0.86; p.vy *= 0.86; }
    if (ahE(p.x, p.y) > 0.97) { const a = ahAng(p.x, p.y), nx = Math.cos(a) / ahT().rx, ny = Math.sin(a) / ahT().ry, nl = Math.hypot(nx, ny), ux = nx / nl, uy = ny / nl, d = p.vx * ux + p.vy * uy; if (d > 0) { p.vx -= 1.6 * d * ux; p.vy -= 1.6 * d * uy; } }
    if ((p.tr.length === 0 || G.t - p.tr[p.tr.length - 1][3] > 0.03)) { p.tr.push([p.x, p.y, p.z, G.t]); if (p.tr.length > 8) p.tr.shift(); } }
  W.pim = L.filter(p => p.t < p.vida);
  for (const p of W.pim) { const u = p.t / p.vida, k = u > 0.75 ? (1 - u) / 0.25 : 1, col = AH_PIC[p.s], c = S(pies(p.x, p.y, p.z + 0.5)), g = S(pies(p.x, p.y)), R = 9;
    for (let i = 0; i < p.tr.length; i++) { const q = S(pies(p.tr[i][0], p.tr[i][1], p.tr[i][2] + 0.5)), v = (i + 1) / p.tr.length; PIN.mancha(q[0], q[1], R * (0.5 + 0.6 * v), R * (0.5 + 0.6 * v), col, 0.35 * v * k, 1.5); }
    PIN.sombra(g[0], g[1], R * 1.2, R * 0.5, 0.5 * k); PIN.mancha(g[0], g[1], R * 2.4, R * 1.1, col, 0.25 * k, 1.6);
    PIN.disco(c[0], c[1], R + 4, J3_TINTA, 0.95 * k); PIN.disco(c[0], c[1], R, col, k); PIN.disco(c[0], c[1], R * 0.7, mezcla(col, BLANCO, 0.25), k); PIN.mancha(c[0], c[1], R * 0.55, R * 0.55, BLANCO, 0.95 * k, 1.2); PIN.anillo(c[0], c[1], R + 1, 1.5, mezcla(col, BLANCO, 0.6), k);
    foco(c[0] + CX, c[1] + CY, 34, col, 1.2 * k, 0.4 * k); if (p.eti && k > 0.5) ktxMundo(p.s > 0 ? 'π⁺' : p.s < 0 ? 'π⁻' : 'π⁰', c[0], c[1] - 30, 0.9 * k); } }
function ahMuertePaso(m, dt) {
  const j = m.jt, W = j3W();
  if (j < 0.9 && azar() < dt * 40) { const a = azar() * 6.283, r = ent(4, 10); j3Part(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.7, ent(0.5, 3), 0, 0, 0, { atrae: [m.x, m.y, 70], g: 0, c0: BLANCO, c1: AH_ROSA, vida: 0.5, tam: 2, roza: 1 }); }
  if (j < 0.9) tiembla(2 + 4 * j);
  if (j - dt < 0.9 && j >= 0.9) { G.destello = 1; G.parada = Math.max(G.parada || 0, 0.18); tiembla(16); SON.gamma(m.x, m.y); SON.choque(m.x, m.y); SON.victoria && SON.victoria();
    for (const [r1, d, c] of [[340, 0.9, AH_ROSA], [220, 0.7, BLANCO], [480, 1.2, [0.6, 0.4, 1]]]) efecto({ k: 'onda', x: m.x, y: m.y, z: 1, r0: 10, r1, dur: d, col: c, gr: 3 });
    W.marcas.push({ x: m.x, y: m.y, t0: G.t, R: 3.6 * M.PXM, col: AH_ROSA }); W.muerte = G.t;
    W.pim = []; for (let i = 0; i < 16; i++) { const a = i * 6.283 / 16 + ent(-0.12, 0.12), v = ent(8, 13), s = i % 4 === 3 ? 0 : i % 2 ? 1 : -1; W.pim.push({ x: m.x, y: m.y, z: 1.4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: ent(5, 10), s, t: 0, vida: ent(2.6, 3.4), tr: [], eti: i < 4 }); }      // dieciséis piones gordos con contorno, que se ven sobre el resplandor
    j3Chorro(m.x, m.y, 1.4, 40, BLANCO, [0.75, 0.55, 0.7], 4, 16, 2, 12, 1.0, { tam: 1.6, reb: 0.5 }); m9Rotulo('ANNIHILATED', '3.7 GeV of antimatter became pions and light'); }
  if (j > 1.2 && j < 1.9) G.destello = Math.max(G.destello, 0.15);
  if (j >= m.durMuere) { (m9S().fin = m9S().fin || []).push({ t: 'jefeAntihelio', t0: G.t }); m9Cierra(m, 'Antihelium annihilated'); }
}

// ================= FICHAS, PRÁCTICA Y BOT =================
m9Ficha('jefeAntihelio', { n: 'Antihelium', real: 'Antihelium 4 nucleus', fam: 'Antimatter nucleus', carga: '-2', masa: 4, masaTxt: '3.73 GeV, like helium 4', comp: 'Two antiprotons and two antineutrons', quarks: [],
    vidaReal: 'Stable, until it touches matter', siente: 'All three', ataca: 'It drifts to the nearest matter and charges along a pink corridor. Gas atoms and walls make it annihilate into pions.', truco: 'Photon, double while its charge is −2, and Gluon. Immune to the W, it is stable. The trap wall hurts it too.',
    datoJuega: false, dato: 'STAR at RHIC found 18 antihelium 4 nuclei in 2011, among a billion collisions of gold. It is the heaviest antinucleus seen.', fid: 'Simplificada', fidTxt: 'Its parts, charge, mass, annihilation into pions and the trap that holds only charges are real. Seeking matter is a game rule.', cuadro: 'ah_p0', aviso: '',
    practica: { que: ['Two antiprotons and two antineutrons. Same mass as helium, opposite charge.', 'If it touches matter, all of its mass turns into energy.'], ataca: ['A pink corridor fills, then it charges along it. Step out sideways.', 'When it eats a gas atom, pions spiral out. Keep your distance.'], mata: ['Photon, double while its charge is minus two. Gluon too.', 'The W does nothing. It is stable, like helium.'], fuerza: 0, n: 1, jefe: true, quien: 'varela', sale: () => window.__saca('jefeAntihelio') } },
  { sala: [['What it is here', 0, 'The boss of level 7. Four dark spheres with pink rims, drawn as a photographic negative. Four coils fall and close a magnetic trap around the room.'], ['Phase one, antihelium 4', 0, 'It drifts to the nearest matter. A pink corridor fills and it charges. Gas atoms leak in through the coils. If it reaches one, they annihilate into pions that curl in the field, each sign to its side.'],
      ['Phase two, antihelium 3', 0, 'An antineutron breaks off. It has no charge, so the trap cannot hold it and it annihilates on the wall. More leaks, double charges.'], ['Phase three, antideuteron', 0, 'An antiproton breaks off and hunts you. The charge drops to −1 and the Photon does half. The trap squeezes and it charges you three times in a row.']],
    rompe: [['What hurts it', 0, 'The Photon, by its charge, double at −2. The Gluon, by its antiquarks. The trap wall and gas atoms, by annihilation.', '*Immune to the W. Antihelium 4 is stable, there is nothing to decay.']],
    real: [['What it is', 2, 'The antimatter twin of the alpha particle. 3.73 GeV, charge −2, spin 0. It is as stable as helium, as long as it touches nothing.'], ['How it was found', 3, 'STAR at the RHIC collider in New York sifted a billion gold collisions and found 18 in 2011. ALICE at CERN has measured antihelium 3 and antitritium.'], ['Annihilation', 2, 'An antiproton and a proton turn into about five pions on average. Charged pions curve in a magnetic field, each sign to its side.']],
    rigor: [['What is real', 0, 'The parts, the charge, the mass, annihilation into pions, the trap that holds charges and not neutral things, and the need for a near perfect vacuum.'], ['What the game simplifies', 0, 'It seeks matter, which is a game rule. A real one would annihilate whole at the first touch. Here it loses a slice each time. Traps hold antiprotons and antihydrogen, never a whole antihelium.']] },
  { espin: '0', decae: 'Nothing. It annihilates with matter', tam: 'About 3.4 femtometres', vida: 'Stable', observa: null });
m9Ficha('ahGas', { n: 'Gas Atom', real: 'Residual hydrogen in the vacuum', fam: 'Atom', carga: '0', masa: 1, masaTxt: 'One proton and one electron', comp: 'A proton and an electron', quarks: ['R', 'G', 'B'],
    vidaReal: 'Stable', siente: 'All three, weakly', ataca: 'It does not attack. It drifts in from a leaking coil.', truco: 'Nothing hurts it. The Z cannon pushes it. The antinucleus goes for it.',
    datoJuega: false, dato: 'Antimatter traps keep a vacuum so good that one gas atom per cubic centimetre is a lot. Any atom left is a bomb for the antimatter.', fid: 'Simplificada', fidTxt: 'A real leak lets in billions of atoms. Here it is one at a time so you can see each annihilation.', cuadro: 'chispa_m0', aviso: '' },
  { sala: [['What it is here', 0, 'A grey puff with a single electron. It leaks in through a coil during the antihelium fight and drifts. The antinucleus goes for it.']], rompe: [['What hurts it', 0, 'Nothing. It shows IMMUNE. The Z cannon pushes it.']], rigor: [['What the game simplifies', 0, 'One atom at a time.']] },
  { espin: '1/2', decae: 'Nothing. It is stable', tam: 'About 0.1 nanometres', vida: 'Stable', observa: null });
J3BOT.jefeAntihelio = {
  no(m) { return m.e9 !== 'vive'; }, arma() { return 0; },
  mueve(m, J, vivos, huye, huyeRecta) { if (m.e9 !== 'vive') return [0, 0]; let mx = 0, my = 0;
    huye(m.x, m.y, m.st === 'flota' ? 6.5 : 5, 5, Math.hypot(J.x - m.x, J.y - m.y) < 3.2);
    if (m.st === 'apunta' || m.st === 'embiste') { huyeRecta(m.x, m.y, m.bx, m.by, 3.6, 10, true); if (m.pegaPared) huye(m.bx, m.by, AH.R + 1.4, 7, true); }
    for (const o of vivos) if (o.t === 'ahGas') { const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < 9) huye(o.x, o.y, AH.R + 2, 6, d < 4); }
    const e = ahE(J.x, J.y); if (e > 0.6) { mx -= J.x / ahT().rx * 1.5; my -= J.y / ahT().ry * 1.5; }
    return [mx, my]; } };
J3BOT.ahGas = { no() { return true; } };
j3Bot('jefeAntihelio'); j3Bot('ahGas');
