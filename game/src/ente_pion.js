// El pión rehecho.
// El murciélago, el único del juego. En el pecho lleva sus dos núcleos, un quark y un antiquark, unidos por una cuerda verde de gluon
// que se estira con cada bajada de las alas y se encoge con cada subida. Contorno naranja el π⁺ y azul el π⁻ (lo pone el kit por la carga).
// Revolotea en círculos y, como en el imán de un detector, el positivo gira hacia un lado y el negativo hacia el otro.
// Pica por una línea corta con aviso. El Gluon le hace el doble, el Fotón normal y la W adelanta su desintegración.
// Muere casi siempre en un muon pequeño y la flecha de su neutrino, que salen espalda con espalda con el mismo momento, 29.8 MeV.
// Momento épico, la nube de ocho piones de un choque grande, en dos círculos que se cruzan.
// Tres partes. El dibujo (pionPinta, que usan la ficha y el horneado de los cuadros), la ficha ente2 y el monstruo de la sala.
'use strict';

// ===================== colores y cifras =====================
const PI15 = {
  PIEL: ['#1c0c22', '#3e1a40', '#6a3062', '#9a5a8e', '#d49ac0'],      // pelo. Sombra honda, sombra, medio, luz, brillo
  ALA: ['#14081a', '#4a2252', '#5e2e66', '#7c4686', '#9c64a4'],        // membrana de las alas
  HUESO: ['#1e0c24', '#2e1434', '#d0a2c2'],
  OREJA: '#c0608e', HOCICO: '#b87aa8',
  OJO: ['#2a1204', '#ffb21e', '#fff2b0'],
  PECHO: ['#0c0614', '#1e0e2a', '#3a1c4a'],
  BOCA: '#12040e', COLMILLO: '#f4ece8',
  // sala
  hp: 30, vel: 5.5, vida: 6, dano: 14, r: 0.62, alto: 34,
  pica: { dur: 1.5, fija: 0.1, sube: 0.32, fin: 0.62, L: 8.5, hit: 0.9 },      // aviso hasta 0.32, picado hasta 0.62, remonta hasta 1
  ritmo: 0.55, aLaVez: 2, telW: 0.45, telVida: 0.4,
  ROSA: [1, 0.35, 0.62], VERDE: [0.5, 0.89, 0.6], VIO: [0.78, 0.6, 1], NAR: [1, 0.6, 0.17], AZU: [0.18, 0.72, 1],
  // cinemática real de π → μ ν en reposo. Momento 29.79 MeV, el muon se lleva 109.78 MeV y el neutrino 29.79
  pMeV: 29.79, eMu: 109.78, eNu: 29.79, beta: 0.2714,
};
// Los canales del PDG 2025. La ficha y la sala usan la misma tabla
const PION_DECAY = [
  { p: 0.999877, productos: ['mu+', 'nu_mu'], rot: 'π⁺ → μ⁺ νμ', canal: 'mu' },
  { p: 0.000123, productos: ['e+', 'nu_e'], rot: 'π⁺ → e⁺ νₑ', canal: 'e' },
];
const piCl = (v, a, b) => Math.max(a, Math.min(b, v));
const piSuave = (u) => { u = piCl(u, 0, 1); return u * u * (3 - 2 * u); };
const piMez = (a, b, k) => kitMezcla(a, b, piCl(k, 0, 1));
const PI_PLANA = '#8080ff';
// normal de una cara para el pase de normales
function piNor(nx, ny) { const l = Math.hypot(nx, ny); if (l > 0.85) { nx *= 0.85 / l; ny *= 0.85 / l; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return kitHex((nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255); }

// ===================== el dibujo =====================
// En texeles, con el pie en (0, 0). En la ficha se ve de frente. En la sala sale en sus cinco vistas, con la misma mano.
// El aleteo. f es la fase de 0 a 1. Las alas arriba en 0, abajo en 0.5. La cuerda se estira al bajar y se encoge al subir
const piAlaE = (f) => Math.cos(f * 6.2832);
const piSep = (e) => 3 + 3 * (1 - e) / 2;
// Los parámetros de cada estado. u va de 0 a 1 dentro del estado y te es el tiempo dentro de él
function pionParams(e, te, u, o) {
  const X = (o && o.extra) || {}, t = (o && o.t !== undefined) ? o.t : te;
  const P = { vista: (o && o.vista !== undefined) ? o.vista : 180, eL: 1, eR: 1, fold: 0, s: 3.5, tens: 0.3, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1, boca: 0, ojo: 'normal', flash: 0, w: 0, ripple: 0, burst: 0, molten: 0, glow: 0.5, t, tiemb: 0, cab: 0, ondas: 0 };
  const aleteo = (per, fase) => { const f = ((te / per) + (fase || 0)) % 1, ee = piAlaE(f); P.eL = P.eR = ee; P.s = piSep(ee); P.tens = (1 - ee) / 2; P.oy = -Math.round((1 - ee) * 0.9); P.f = f; };
  if (e === 'nace') { const v = piSuave(u); P.fold = 1 - v; P.eL = P.eR = 0.6; P.sx = P.sy = 0.35 + 0.65 * v; P.molten = 1 - v; P.s = 1 + 2.5 * v; P.tens = 0.8 * (1 - v); P.ojo = u < 0.5 ? 'cierra' : 'normal'; P.glow = 1 - 0.5 * v; }
  else if (e === 'avanza') aleteo(0.32);
  else if (e === 'avisa') { const v = piSuave(u / 0.6); P.fold = v; P.eL = P.eR = 1; P.oy = -Math.round(3 * v); P.boca = u > 0.15 ? 1 : 0; P.ojo = 'enfado'; P.s = 2.6 + 2.6 * v; P.tens = 0.4 + 0.6 * v; P.tiemb = u > 0.7 ? 1 : 0; P.ondas = u > 0.15 ? (u - 0.15) / 0.85 : 0; P.cab = -1; P.glow = 0.6 + 0.4 * v; }
  else if (e === 'ataca') { if (u < 0.6) { P.fold = 1; P.eL = P.eR = 1; P.rot = 0.12 * Math.sin(u / 0.6 * Math.PI); P.sy = 1.1; P.sx = 0.9; P.s = 5; P.tens = 1; P.ojo = 'enfado'; P.boca = 1; P.oy = Math.round(2 * u / 0.6); }
    else { const v = piSuave((u - 0.6) / 0.4), ee = 1 - 2 * Math.sin(v * Math.PI * 0.5); P.fold = 1 - v; P.eL = P.eR = ee; P.s = piSep(ee); P.tens = 0.6; P.ojo = 'normal'; P.oy = Math.round(2 * (1 - v)); P.sy = 1 + 0.1 * (1 - v); } }
  else if (e === 'recibe') { const kk = Math.max(0, 1 - u * 1.7); P.flash = kk; P.ox = -Math.round(3 * kk); P.oy = -Math.round(2 * kk); P.eL = P.eR = 0.9; P.s = 4.8; P.tens = 1; P.ojo = 'duele'; P.sx = 1 + 0.08 * kk; P.sy = 1 - 0.08 * kk; P.rot = -0.12 * kk; }
  else if (e === 'atraviesa') { aleteo(0.32); P.ripple = 2.2 * (1 - u); P.ojo = u < 0.5 ? 'sorpresa' : 'normal'; }
  else if (e === 'cortado') { const kk = 1 - u * 0.5; P.eL = Math.sin(te * 13) > 0 ? 1 : -0.3; P.eR = -P.eL * 0.7; P.rot = Math.sin(te * 9) * 0.28 * kk; P.ox = Math.round(Math.sin(te * 7) * 2); P.oy = Math.round(2 + Math.abs(Math.sin(te * 9)) * 2); P.s = 2; P.tens = 0; P.ojo = 'mareo'; P.glow = 0.25; }
  else if (e === 'transforma') { const v = piSuave(u); aleteo(0.2); P.w = Math.min(1, u * 1.4); P.s = Math.max(0.6, 4.6 * (1 - v)); P.tens = 0.5 + 0.5 * v; P.tiemb = v; P.ojo = 'sorpresa'; P.glow = 0.6 + 0.4 * v; }
  else if (e === 'muere') { const v = piSuave(Math.min(1, u * 1.25)); P.burst = v; P.fold = Math.min(1, v * 1.6); P.eL = P.eR = 1; P.s = Math.max(0, 2 * (1 - v * 2)); P.sx = P.sy = Math.max(0.05, 1 - v); P.w = 1; P.ojo = 'muere'; P.glow = 1; }
  else if (e === 'pose') { const per = 0.9, f = (te / per) % 1, ee = f < 0.55 ? piAlaE(f / 0.55 * 0.5) : piAlaE(0.5 + (f - 0.55) / 0.45 * 0.5); P.eL = P.eR = 0.15 + 0.85 * ee; P.s = piSep(ee); P.tens = (1 - ee) / 2; P.oy = -Math.round((1 - ee) * 1.2); P.cab = Math.sin(te * 1.3) > 0.7 ? 1 : 0; P.ojo = (te % 2.4) > 2.25 ? 'cierra' : 'normal'; P.glow = 0.4 + 0.3 * (1 - ee) / 2; }
  if (X.e !== undefined) { P.eL = P.eR = X.e; P.s = piSep(X.e); P.tens = (1 - X.e) / 2; }
  for (const k of ['fold', 's', 'tens', 'w', 'glow', 'boca', 'ojo', 'rot', 'sx', 'sy', 'oy']) if (X[k] !== undefined) P[k] = X[k];
  return P;
}
// ===================== las cinco vistas =====================
// th es hacia dónde mira el murciélago, en grados desde la cámara. 0 de frente (vista 180) y 180 de espalda (vista 0). La vista de lado
// va girada 22 grados hacia ti, como el muon, para que se vea el borde del pecho y un ojo. p(a, d, h) lleva un punto del cuerpo a la pantalla.
// a es lo lateral (la x de la vista de frente), d hacia donde mira y h la altura sobre el pie. Lo que se acerca de lado baja un poco en la pantalla.
const PI_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
function piVista(V) { const th = (PI_TH[V] !== undefined ? PI_TH[V] : 180 - V) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si, p: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si, -a * si + d * co], pa: (a, d, h) => [a * co + d * si, -h - 0.5 * a * si, -a * si + d * co] }; }      // pa, las alas. Son planas y casi horizontales, así que desde arriba se abren más hacia la cámara
// Cuánto se echan atrás las alas en cada vista, en radianes. De lado mucho, así las dos alas van detrás como en vuelo. De tres cuartos poco, así el ala de lejos no se ve de canto
const PI_GA = { 180: 0, 135: 0.18, 90: 1.0, 45: 0.18, 0: 0 };
const PI_RC = 8.5, PI_HC = 9.5;      // el radio y la altura del centro del cuerpo
// Un ala. sg es -1 la izquierda y 1 la derecha (de la vista de frente). e la elevación de -1 (abajo) a 1 (arriba). fold la recoge.
// El ala vive en el plano lateral y alto, como siempre, con los dedos barridos hacia atrás. Así de lado se ve su cuerda y de frente es la de antes
function piAlaPts(sg, ee, fold, Vw) {
  // el ala de siempre, en el plano de la vista de frente (x lateral, y hacia abajo), con el pie en (0, 0)
  const al = 0.22 + 0.85 * ee, a = al + (1.4 - al) * fold, L = 11 * (1 - 0.42 * fold);
  const S = [sg * 4.5, -16.5], W = [S[0] + sg * Math.cos(a) * L, S[1] - Math.sin(a) * L];
  const rel = [-0.22, -0.98, -1.72].map(r => r * (1 - 0.78 * fold)), lens = [13.5, 12, 9.5].map(l => l * (1 - 0.6 * fold));
  const T = rel.map((r, i) => [W[0] + sg * Math.cos(a + r) * lens[i], W[1] - Math.sin(a + r) * lens[i]]), Hc = [sg * 5, -6.5], C = [[W[0] + sg * 0.6, W[1] - 2.6], [W[0] + sg * 1.8, W[1] - 2.2]];
  // y en tres dimensiones. Cuanto más de lado se ve, más se echa el ala hacia atrás girando en el hombro, como en vuelo. De frente y de espaldas no gira
  const ga = PI_GA[Vw.V] !== undefined ? PI_GA[Vw.V] : 0, cg = Math.cos(ga), sgg = Math.sin(ga), P = (q) => { const r = q[0] - S[0]; return Vw.pa(S[0] + r * cg, -Math.abs(r) * sgg, -q[1]); };
  const Wp = P(W), Tp = T.map(P);
  return { S: P(S), W: Wp, T: Tp, Hc: P(Hc), C: C.map(P), z: (Wp[2] + Tp[0][2] + Tp[1][2] + Tp[2][2]) / 4 };
}
function piAla(c, sg, ee, fold, P, Vw) {
  const pase = P.pase, em = pase === 'emis', nr = pase === 'nor', A = PI15.ALA, H = PI15.HUESO, Q = piAlaPts(sg, ee, fold, Vw), S = Q.S, W = Q.W, tips = Q.T, Hc = Q.Hc;
  const lado = Math.sign(W[0] - S[0]) || sg;      // hacia qué lado de la pantalla se abre
  const col = (v, nx, ny) => em ? '#000000' : nr ? piNor(nx, ny) : piTinte(v, P);
  // la membrana, con los bordes en festón entre dedo y dedo
  const fest = (p, q, k) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; return [mx + (W[0] - mx) * k, my + (W[1] - my) * k]; };
  const memb = () => { c.beginPath(); c.moveTo(S[0], S[1] - 0.5); c.lineTo(W[0], W[1]); c.lineTo(tips[0][0], tips[0][1]);
    let p = tips[0]; for (const q of [tips[1], tips[2], Hc]) { const m = fest(p, q, 0.32); c.quadraticCurveTo(m[0], m[1], q[0], q[1]); p = q; } c.closePath(); };
  const luz = W[0] < 0, lejos = Q.z < -3 && Math.abs(Vw.si) > 0.3;      // la luz viene de arriba a la izquierda. El ala del otro lado va un tono en sombra
  const k = lejos ? -1 : 0, tono = (i) => A[Math.max(1, i + k)];
  c.fillStyle = col(luz ? tono(2) : tono(1), lado * 0.45, 0.1); memb(); c.fill();
  // la parte de la membrana pegada al brazo, más clara
  c.save(); memb(); c.clip(); c.fillStyle = col(luz ? tono(3) : tono(2), lado * 0.3, 0.45);
  c.beginPath(); c.moveTo(S[0], S[1] - 1); c.lineTo(W[0], W[1] - 1); c.lineTo(tips[0][0], tips[0][1]); c.lineTo((tips[0][0] + W[0]) / 2, (tips[0][1] + W[1]) / 2 + 3); c.lineTo(S[0], S[1] + 3); c.closePath(); c.fill();
  c.restore();
  // los huesos. El brazo grueso y los dedos finos
  c.lineCap = 'round'; c.strokeStyle = col(luz ? H[1] : H[0], lado * 0.5, 0.5); c.lineWidth = 2.2; c.beginPath(); c.moveTo(S[0], S[1]); c.lineTo(W[0], W[1]); c.stroke();
  c.lineWidth = 1.1; for (const q of tips) { c.beginPath(); c.moveTo(W[0], W[1]); c.lineTo(q[0], q[1]); c.stroke(); }
  if (!nr && !em) { c.fillStyle = piTinte(H[2], P); c.fillRect(Math.round((S[0] + W[0]) / 2 - 0.5), Math.round((S[1] + W[1]) / 2 - 1), 1, 1); }
  // la garra del pulgar, un gancho hacia arriba en la muñeca
  c.strokeStyle = col(H[2], lado * 0.3, 0.8); c.lineWidth = 1.2; c.beginPath(); c.moveTo(W[0], W[1]); c.lineTo(Q.C[0][0], Q.C[0][1]); c.lineTo(Q.C[1][0], Q.C[1][1]); c.stroke();
  c.lineCap = 'butt';
  return W;
}
// El color con los tintes del estado. Nace al rojo blanco, el destello del golpe y el violeta de la W
function piTinte(col, P) { let q = col; if (P.molten > 0) q = piMez(q, '#ffd8f0', Math.min(1, P.molten * 1.1)); if (P.flash > 0) q = piMez(q, '#fff0d0', 0.5 * P.flash); if (P.w > 0) q = piMez(q, BIBLIA.debil, 0.45 * P.w); return q; }
// Dónde cae en la pantalla un punto del pecho (sobre la bola del cuerpo) a una distancia lateral a. Devuelve [x, z]
const piPecho = (Vw, a) => { const d = Math.sqrt(Math.max(0, PI_RC * PI_RC - a * a)); return [a * Vw.co + d * Vw.si, -a * Vw.si + d * Vw.co]; };
// El borde visible de una franja del pecho de -w a w. Lo que se va detrás se queda en el contorno de la bola
const piFranja = (Vw, w) => { const L = piPecho(Vw, -w), R = piPecho(Vw, w), lim = PI_RC - 0.3; return [L[1] < 0 ? -lim * Math.sign(Vw.si || 1) : L[0], R[1] < 0 ? lim * Math.sign(Vw.si || 1) : R[0]]; };
// El centro del pecho en la pantalla y cuánto se ve, para la luz de la cuerda que pinta la sala
function pionPechoVista(V) { const Vw = piVista(V), f = piFranja(Vw, 7.6); return { x: (f[0] + f[1]) / 2, ve: Math.max(0, Math.min(1, (f[1] - f[0]) / 15.2 * 1.15)) * (Vw.co > -0.05 ? 1 : 0) }; }
// El cuerpo entero
function pionCuerpo(c, P) {
  const pase = P.pase || 'color', em = pase === 'emis', nr = pase === 'nor', t = P.t, F = PI15.PIEL, Vw = piVista(P.vista === undefined ? 180 : P.vista), pr = Vw.p, co = Vw.co, si = Vw.si;
  const pelo = (v, nx, ny) => em ? '#000000' : nr ? piNor(nx, ny) : piTinte(v, P), luzE = (v) => em ? '#ffffff' : nr ? PI_PLANA : v;
  const tm = P.tiemb ? Math.round(Math.sin(t * 61) * P.tiemb) : 0;
  c.save(); c.translate(P.ox + tm, P.oy); c.translate(0, -11); c.rotate(P.rot); c.scale(P.sx, P.sy); c.translate(0, 11);
  if (P.burst < 0.85) {
    // las alas. La que queda al otro lado del cuerpo va antes, la de tu lado después
    const alas = [-1, 1].map(sg => ({ sg, e: sg < 0 ? P.eL : P.eR, z: piAlaPts(sg, sg < 0 ? P.eL : P.eR, P.fold, Vw).z }));
    const delante = alas.filter(q => q.z > 0), detras = alas.filter(q => q.z <= 0);
    for (const q of detras) piAla(c, q.sg, q.e, P.fold, P, Vw);
    // el cuerpo, una bola de pelo con tres tonos y la luz arriba a la izquierda
    const bola = (cx, cy, rx, ry, cols) => { c.fillStyle = pelo(cols[0], 0.3, -0.4); c.beginPath(); c.ellipse(cx, cy, rx, ry, 0, 0, 6.2832); c.fill(); if (nr) { c.fillStyle = piNor(-0.4, 0.4); c.beginPath(); c.ellipse(cx - rx * 0.35, cy - ry * 0.35, rx * 0.5, ry * 0.5, 0, 0, 6.2832); c.fill(); return; }
      c.fillStyle = pelo(cols[1]); c.beginPath(); c.ellipse(cx - rx * 0.12, cy - ry * 0.12, rx * 0.84, ry * 0.84, 0, 0, 6.2832); c.fill(); c.fillStyle = pelo(cols[2]); c.beginPath(); c.ellipse(cx - rx * 0.33, cy - ry * 0.36, rx * 0.45, ry * 0.42, 0, 0, 6.2832); c.fill(); };
    // la membrana de la cola, entre las patas. Solo se ve de espaldas
    if (co < 0.2 && !em) { const a = pr(-3.2, -1.5, 2), b = pr(3.2, -1.5, 2), q = pr(0, -4.5, -0.5), m = pr(0, -2.5, 1.2); c.fillStyle = nr ? piNor(0, 0.3) : piTinte(PI15.ALA[1], P); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(q[0], q[1]); c.lineTo(b[0], b[1]); c.quadraticCurveTo(m[0], m[1], a[0], a[1]); c.fill(); }
    bola(0, -PI_HC, PI_RC, PI_RC, [F[1], F[2], F[3]]);
    // mechones de pelo en el borde de abajo
    if (!nr && !em) { c.fillStyle = piTinte(F[1], P); for (const x of [-5, -2, 1, 4]) c.fillRect(x, -3 + (x % 2 ? 0 : 1), 2, 1); c.fillStyle = piTinte(F[0], P); c.fillRect(-7, -9, 1, 3); c.fillRect(6, -10, 1, 4); }
    // la espalda. Una raya de pelo oscuro por el espinazo y mechones claros a los lados. Se ve de espaldas y de tres cuartos por detrás
    if (co < -0.05 && !em) { const bx = pr(0, -PI_RC, PI_HC)[0], w = 1.2 + 1.8 * Math.abs(co), k = Math.min(1, -co * 1.6);
      c.save(); c.beginPath(); c.ellipse(0, -PI_HC, PI_RC - 0.6, PI_RC - 0.6, 0, 0, 6.2832); c.clip();
      c.fillStyle = nr ? piNor(0, -0.2) : piTinte(piMez(F[2], F[0], 0.55 * k), P); c.beginPath(); c.ellipse(bx, -PI_HC + 0.5, w, 6.5, 0, 0, 6.2832); c.fill();
      if (!nr) { c.fillStyle = piTinte(F[3], P); for (const [dx, dy] of [[-3, -14], [2.5, -12], [-2.5, -7], [3, -5]]) if (Math.abs(bx + dx * Math.abs(co)) < 7) c.fillRect(Math.round(bx + dx * Math.max(0.5, Math.abs(co))), dy, 1, 2); }
      c.restore(); }
    // las patas, dos garras pequeñas que asoman por debajo del pelo
    for (const s of [-1, 1]) { const fx = Math.round(pr(s * 3, 0.5, 1)[0]); c.fillStyle = pelo(PI15.HUESO[1], 0, -0.6); c.fillRect(fx - 1, -2, 2, 2); c.fillStyle = pelo(PI15.HUESO[2], 0, -0.6); c.fillRect(fx - (s < 0 ? 2 : -1), -1, 1, 1); c.fillRect(fx - 1 + (s < 0 ? 1 : 0), 0, 1, 1); }
    // el pecho. Una ventana oscura donde brillan los dos núcleos y su cuerda. Sobre la bola, así de tres cuartos se ve de lado y de espaldas no se ve
    const sep = P.s, cy = -9;
    if (co > -0.05) {
      const f1 = piFranja(Vw, 7.6), f2 = piFranja(Vw, 6.8), f3 = piFranja(Vw, 5);
      c.fillStyle = em ? '#000000' : nr ? PI_PLANA : piTinte(PI15.PECHO[1], P); c.beginPath(); c.ellipse((f1[0] + f1[1]) / 2, cy, Math.max(0.6, (f1[1] - f1[0]) / 2), 4.2, 0, 0, 6.2832); c.fill();
      c.fillStyle = em ? '#000000' : nr ? PI_PLANA : piTinte(PI15.PECHO[0], P); c.beginPath(); c.ellipse((f2[0] + f2[1]) / 2, cy + 0.5, Math.max(0.5, (f2[1] - f2[0]) / 2), 3.4, 0, 0, 6.2832); c.fill();
      if (!nr && !em) { c.fillStyle = piTinte(PI15.PECHO[2], P); c.fillRect(Math.round(f3[0]), cy - 4, Math.max(1, Math.round(f3[1] - f3[0])), 1); }
      const Q = kitColoresQuarks(['u', 'd̄']), gl = BIBLIA.fuerza.gluon, x0 = -sep, x1 = sep, k0 = piPecho(Vw, x0), k1 = piPecho(Vw, x1);
      // la cuerda de gluon. Cuanto más se estira, más vibra y más brilla. Va por la bola, así la parte que se esconde detrás no se pinta
      if (sep > 0.4) { const L = x1 - x0, amp = 0.3 + 1.3 * P.tens; c.lineWidth = 1.7; c.strokeStyle = luzE(piMez(gl, '#ffffff', 0.15 + 0.35 * P.tens * P.glow));
        c.beginPath(); let pen = false; for (let k = 0; k <= 12; k++) { const v = k / 12, oy = Math.sin(v * Math.PI) * Math.sin(v * 10 - t * 26) * amp, q = piPecho(Vw, x0 + L * v); if (q[1] < 0.3) { pen = false; continue; } pen ? c.lineTo(q[0], cy + oy) : c.moveTo(q[0], cy + oy); pen = true; } c.stroke();
        if (P.tens > 0.7 && !nr) { const q = piPecho(Vw, Math.sin(t * 17) * L * 0.3); if (q[1] > 0.3) { c.fillStyle = luzE('#e8fff0'); c.fillRect(Math.round(q[0]), cy, 1, 1); } } }
      // los dos núcleos, el quark y su antiquark. El del borde se encoge un poco antes de esconderse
      const nuc = (q, Qc) => { if (q[1] < 0.6) return; const r = q[1] < 2.5 ? 1.7 : 2.3; if (em) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(q[0], cy, r - 0.1, 0, 6.2832); c.fill(); return; } if (nr) { c.fillStyle = piNor(-0.3, 0.4); c.beginPath(); c.arc(q[0], cy, r - 0.1, 0, 6.2832); c.fill(); return; }
        kitNucleo(c, q[0], cy, r, { col: P.w > 0 ? piMez(Qc.col, BIBLIA.debil, 0.35 * P.w) : Qc.col, anti: false, sabor: null }); };      // el anticolor ya dice que es el antiquark
      if (sep > 0.4) { nuc(k0, Q[0]); nuc(k1, Q[1]); }
      else { const q = piPecho(Vw, 0); c.fillStyle = luzE('#ffffff'); c.beginPath(); c.arc(q[0], cy, 2.4, 0, 6.2832); c.fill(); }      // se tocan. El quark y su antiquark se aniquilan en una W
    }
    // la cabeza
    const Hh = 21 - P.cab * 0.5, hc = pr(0, 1, Hh), hx = hc[0], hy = -Hh;
    // las orejas, grandes y puntiagudas. De frente se ve el rosa de dentro, de espaldas el dorso
    for (const s of [-1, 1]) { const tH = Hh + 13 - (P.ojo === 'duele' ? 2 : 0), b0 = pr(s * 1.8, 3.2, Hh + 5), tip = pr(s * (8.5 + (P.fold > 0.5 ? -1 : 0)), -0.6, tH), b1 = pr(s * 6.6, -1.8, Hh + 2);      // la oreja tiene ancho de delante a atrás, así de lado es un triángulo
      const lit = tip[0] < hx; c.fillStyle = pelo(lit ? F[2] : F[1], (tip[0] < hx ? -0.4 : 0.4), 0.5); c.beginPath(); c.moveTo(b0[0], b0[1]); c.lineTo(tip[0], tip[1]); c.lineTo(b1[0], b1[1]); c.closePath(); c.fill();
      if (!nr && !em && co > 0.05) { const i0 = pr(s * 3.2, 2.9, Hh + 4.6), i1 = pr(s * (7.1 + (P.fold > 0.5 ? -1 : 0)), 0, tH - 3), i2 = pr(s * 5.6, -0.6, Hh + 3); c.fillStyle = piTinte(co > 0.5 ? PI15.OREJA : piMez(PI15.OREJA, F[1], 0.35), P); c.beginPath(); c.moveTo(i0[0], i0[1]); c.lineTo(i1[0], i1[1]); c.lineTo(i2[0], i2[1]); c.closePath(); c.fill(); }
      else if (!nr && !em && co < -0.3) { c.fillStyle = piTinte(F[0], P); const m0 = pr(s * 4.6, 0, Hh + 6), m1 = pr(s * 7.2, -0.4, tH - 2.5); c.fillRect(Math.round((m0[0] + m1[0]) / 2), Math.round((m0[1] + m1[1]) / 2), 1, 2); } }
    bola(hx, hy, 6.6, 6, [F[1], F[2], F[3]]);
    if (!nr && !em) { c.fillStyle = piTinte(F[4], P); c.fillRect(Math.round(hx) - 4, hy - 4, 2, 1); c.fillStyle = piTinte(F[3], P); c.fillRect(Math.round(hx) - 1, hy - 6, 2, 1); c.fillRect(Math.round(hx), hy - 7, 1, 1); }      // brillo y el mechón de la coronilla
    // de espaldas, la nuca con el pelo más oscuro
    if (co < -0.3 && !em && !nr) { c.fillStyle = piTinte(F[1], P); c.beginPath(); c.ellipse(hx - 4.2 * si * 0.6, hy + 2.2, 3.4, 2.2, 0, 0, 6.2832); c.fill(); }
    // el hocico, la nariz y la boca con sus dos colmillos. Delante de la cara, así de lado sale de perfil
    if (co > -0.25) { const sn = pr(0, 6.1, Hh - 2.6), sx = sn[0], sy = hy + 2.6, rxs = Math.max(1.6, 3.2 * Math.abs(co) + 1.8 * Math.abs(si)), cw = Math.max(0.4, co), fwd = si * 0.9;
      c.fillStyle = em ? '#000000' : nr ? piNor(si * 0.5, -0.2) : piTinte(PI15.HOCICO, P); c.beginPath(); c.ellipse(sx, sy, rxs, 2.2, 0, 0, 6.2832); c.fill();
      if (!nr) { const X = (a) => Math.round(sx + a * cw + fwd); c.fillStyle = em ? '#000000' : piTinte(PI15.PIEL[0], P);
        if (co > 0.6) { c.fillRect(X(-1), hy + 1, 1, 1); c.fillRect(X(1), hy + 1, 1, 1); } else c.fillRect(X(0.6), hy + 1, 1, 1);
        if (P.boca > 0) { const a0 = X(-2), a1 = X(3); c.fillStyle = em ? '#000000' : PI15.BOCA; c.fillRect(a0, hy + 3, Math.max(2, a1 - a0), 3); c.fillStyle = em ? '#000000' : PI15.COLMILLO; if (co > 0.6) c.fillRect(a0, hy + 3, 1, 2); c.fillRect(Math.max(a0 + 1, a1 - 1), hy + 3, 1, 2); }
        else { const a0 = X(-1), a1 = X(2); c.fillStyle = em ? '#000000' : PI15.BOCA; c.fillRect(a0, hy + 3, Math.max(2, a1 - a0), 1); c.fillStyle = em ? '#000000' : PI15.COLMILLO; if (co > 0.6) c.fillRect(X(-1), hy + 4, 1, 1); c.fillRect(X(1), hy + 4, 1, 1); } } }
    // los ojos, ámbar como los de un murciélago de noche. Expresión por estado. Solo los que dan a la cámara, el del borde más estrecho
    const ojo = (s) => { const q = pr(s * 3, 6.4, Hh); if (q[2] < 0.5) return; const x = Math.round(q[0] - 1), estrecho = q[2] < 2.2, o = P.ojo, y = hy - 1, cerr = o === 'muere' || o === 'cierra', semi = o === 'duele', w = estrecho ? 1 : 2;
      if (em) { c.fillStyle = cerr ? '#000000' : '#ffffff'; c.fillRect(x, y, w, 2); return; } if (nr) { c.fillStyle = PI_PLANA; c.fillRect(x, y, w, 2); return; }
      c.fillStyle = PI15.OJO[0]; c.fillRect(x - 1, y - 1, w + 2, 4);
      if (cerr) { c.fillStyle = PI15.OJO[1]; c.fillRect(x, y + 1, w, 1); return; }
      if (o === 'mareo') { const k = Math.floor(t * 10 + (s > 0 ? 2 : 0)) % 4; c.fillStyle = PI15.OJO[1]; c.fillRect(x, y, w, 2); c.fillStyle = PI15.OJO[0]; c.fillRect(x + (k % 2) * (w - 1), y + (k >> 1), 1, 1); return; }
      c.fillStyle = PI15.OJO[1]; c.fillRect(x, y + (semi ? 1 : 0), w, semi ? 1 : 2); if (!semi) { c.fillStyle = PI15.OJO[2]; c.fillRect(x + (s < 0 || w === 1 ? 0 : 1), y, 1, 1); }
      if (o === 'sorpresa') { c.fillStyle = PI15.OJO[1]; c.fillRect(x, y - 1, w, 1); }
      if (o === 'enfado') { c.fillStyle = PI15.PIEL[0]; c.fillRect(x - 1, y - 2 + (s < 0 ? 0 : 1), 2, 1); c.fillRect(x + w - 1, y - 2 + (s < 0 ? 1 : 0), 2, 1); } };
    ojo(-1); ojo(1);
    for (const q of delante) piAla(c, q.sg, q.e, P.fold, P, Vw);
  }
  // la muerte. El quark y el antiquark se juntan y se aniquilan en una W, que es la luz violeta que lo deshace todo
  if (P.burst > 0) { const B = P.burst, r = 2 + 9 * Math.sin(Math.min(1, B * 1.3) * Math.PI); c.fillStyle = luzE(piMez('#ffffff', BIBLIA.debil, B)); c.beginPath(); c.arc(0, -10, Math.max(0.5, r * (1 - B * 0.6)), 0, 6.2832); c.fill();
    if (!nr && B < 0.9) { c.fillStyle = luzE('#ffffff'); c.beginPath(); c.arc(0, -10, Math.max(0.5, r * 0.45 * (1 - B)), 0, 6.2832); c.fill(); } }
  c.restore();
  // las ondas del chillido delante de la cara, antes de picar. Salen hacia donde mira
  if (P.ondas > 0 && !nr && co > -0.3) { const am = Math.atan2(co, si), cx = pr(0, 4, 16)[0] * 0.6; c.strokeStyle = em ? '#ffffff' : '#ffd0ea'; c.lineWidth = 1; for (let i = 0; i < 2; i++) { const k = (P.ondas * 2 + i * 0.5) % 1, rr = 4 + 8 * k; if (k > 0.85) continue; c.beginPath(); c.arc(cx, -16 + P.oy, rr, am - 0.15 * Math.PI, am + 0.15 * Math.PI); c.stroke(); } }
}
// Lo que llama el kit. Ondula las filas cuando una fuerza lo atraviesa
function pionPinta(c, e, te, caja, o) {
  const P = pionParams(e, te, o.u, o), X = o.extra || {}; P.pase = X.pase || 'color';
  if (!P.ripple) { pionCuerpo(c, P); return; }
  const T = c.getTransform(), W = c.canvas.width, H = c.canvas.height, tmp = typeof document !== 'undefined' ? (PI15.tmp = PI15.tmp || document.createElement('canvas')) : null; if (!tmp) { pionCuerpo(c, P); return; }
  tmp.width = W; tmp.height = H; const q = tmp.getContext('2d'); q.setTransform(T); q.imageSmoothingEnabled = false; pionCuerpo(q, P);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H; y++) { const dx = Math.round(Math.sin(y * 0.5 - P.t * 32) * P.ripple); c.drawImage(tmp, 0, y, W, 1, dx, y, W, 1); } c.restore();
}

// ===================== las ocho direcciones en la sala =====================
// Cinco vistas dibujadas con pionPinta y horneadas con juego/ente_vistas.mjs. Las otras tres en espejo. Por vista, quieto, ocho de aleteo
// (la cuerda se estira con cada bajada), diez de ataque (cuatro de aviso, cuatro de picado y dos de remonte), tres de cortado y cuatro de su final.
// El golpe es por código (tinte y aplastado de m9Spr). Nombres pi15_v<vista>_<estado><i>, como pi15_v135_m3 o pi15_v0_q.
const PION_VISTAS = { pre: 'pi15', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 1, m: 8, a: 10, c: 3, t: 4 },
  hornea(v, st, i) {
    if (st === 'q') return { e: 'avanza', te: 0.12 };
    if (st === 'm') return { e: 'avanza', te: i * 0.04 };
    if (st === 'a') return i < 4 ? { e: 'avisa', te: (i + 0.5) / 4 * 0.8 } : i < 8 ? { e: 'ataca', te: (i - 4 + 0.5) / 4 * 0.6 * 0.8 } : { e: 'ataca', te: i === 8 ? 0.56 : 0.72 };
    if (st === 'c') return { e: 'cortado', te: 0.05 + i * 0.22 };
    if (st === 't') return { e: 'transforma', te: (i + 0.5) / 4 };
    return null; } };
// ===================== la ficha =====================
const PION_FICHA = {
  familia: 'mesones', papel: 'normal', nivel: 1,
  n: 'Pion Bat', real: 'Charged pion', simbolo: 'π⁺',
  carga: 1, cargaTxt: '+1 or −1', masaMeV: 139.57039, vidaS: 2.6033e-8, quarks: ['u', 'd̄'], sabor: null,
  clase: 'pequeno', anti: false, gemelo: null, monstruo: 'pion', vuela: true, vistas: PION_VISTAS,
  vitrina: {
    pinta: pionPinta,
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 0.6, avanza: 2.56, avisa: 0.8, ataca: 0.8, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1, muere: 1.4, pose: 2.7 },
  },
  pruebas: {
    foton: { efecto: 'normal', linea: 'Normal damage. It has electric charge, so the Photon can hit it.' },
    gluon: { efecto: 'doble', linea: 'Double damage. The Gluon pulls its quark and antiquark apart.' },
    w: { efecto: 'transforma', linea: 'The W makes it break up early. Quark and antiquark meet, and out comes a muon.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: PION_DECAY.map(d => ({ p: d.p, productos: d.productos, rot: d.rot })),
  ficha: {
    lema: 'The particle that helps hold nuclei together.',
    que: 'A quark and an antiquark tied by a gluon string. Pions carry the force that holds a nucleus together.',
    dato: 'When a pion stops and breaks up, its muon always travels the same short distance. That only happens if exactly one other particle flies off the other way, unseen. That particle is a neutrino.',
    masaComp: '1/7 of a proton',
    beat: { foton: 'Normal', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE π⁺ 09. NIGHT 1. HALL B.',
      vis: 'Bats came out of every collision, two glowing beads on each chest. The green thread between them stretched with every wingbeat.',
      varela: 'Charged pion. It weighs about a seventh of a proton and is made of an up quark and a down antiquark. It lives 26 billionths of a second. Hideki Yukawa predicted it in 1935. Cecil Powell and his team found it in 1947 in photographic plates carried up mountains.',
      souto: 'Pion Bats. They keep moving. Their shadow on the floor shows where they will land. When one folds its wings and screams, it is about to dive. Step off its line.',
      tu: (st) => (st.medidos || 0) + ' pions measured. ' + (st.decaidos ? 'I saw ' + st.decaidos + ' turn into a muon on their own. The muon always flew off the same short way.' : 'None has decayed in front of me yet.'),
      frag: { n: 9, arco: 1, noche: 1, txt: 'Before the quench the bump touched 3.0. Since then it reads 2.6 and will not move. I fed it twice the data. A real particle should climb and a fluke should sink, and ours does neither.' },
    },
    physics: [
      ['What it is', 'The lightest charged particle made of quarks. An up quark and an anti down quark, held together by the strong force. It weighs about a seventh of a proton.'],
      ['How it dies', 'It lives 26 billionths of a second. It almost always becomes a muon and a neutrino, which fly apart in opposite directions with the same push. About one in 8,000 gives an electron instead.'],
    ],
    hall: [
      ['In the hall', 'Bats come out of every collision. Positive ones circle one way and negative ones the other, like tracks in a magnet.'],
      ['How to fight it', 'It folds its wings, screams and dives along a short line. Step sideways. The Gluon does double. The W makes it decay early.'],
    ],
    history: { fecha: '1947', quien: 'Powell\'s group, Bristol', donde: 'Pic du Midi', imagen: 'A pion stops in a photographic plate and a short muon track leaves it.',
      txt: ['In 1935 Hideki Yukawa proposed a particle that carries the nuclear force, about 200 electrons heavy. In 1947 Powell\'s group in Bristol found it in photographic plates left high on mountains. Each pion ended in a muon whose track always had the same length. Yukawa won the Nobel Prize in 1949 and Powell in 1950.'] },
    rigour: {
      real: ['Its mass, its lifetime and the real shares of the two ways it breaks up.', 'The muon and the neutrino fly apart in opposite directions with the same push.', 'Opposite charges curl opposite ways in a magnetic field.'],
      game: ['A real pion lives 26 billionths of a second, not seconds.', 'Real pions do not circle you. The circles borrow the look of tracks in a magnet.', 'The cores do not drift together before a real decay. That warning is invented for the game.', 'A bump that never moves is a game device. GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), light unflavored mesons.","H. Yukawa, Proceedings of the Physico-Mathematical Society of Japan 17, 48 (1935).","C. M. G. Lattes, H. Muirhead, G. P. S. Occhialini and C. F. Powell, Nature 159, 694 (1947).", "Nobel Prize in Physics 1949, Hideki Yukawa, nobelprize.org.","Nobel Prize in Physics 1950, Cecil F. Powell, nobelprize.org."],
};
ente2('pion', PION_FICHA);
// El π⁻. No sale en el bestiario. Le da en la sala el contorno azul de la carga negativa. No lleva marcas de antimateria, porque π⁺ y π⁻ son la antipartícula uno del otro
ente2('pionmenos', {
  oculto: true, familia: 'mesones', papel: 'normal', nivel: 1, n: 'Pion Bat', real: 'Negative pion', simbolo: 'π⁻', carga: -1, masaMeV: 139.57039, vidaS: 2.6033e-8, quarks: ['d', 'ū'], sabor: null,
  clase: 'pequeno', anti: false, gemelo: null, monstruo: 'antipion', cuenta: 'pion', vuela: true, vistas: PION_VISTAS,      
  vitrina: { pinta: pionPinta, dur: PION_FICHA.vitrina.dur, estados: PION_FICHA.vitrina.estados },
  pruebas: PION_FICHA.pruebas,
  decay: [{ p: 0.999877, productos: ['mu', 'anu_mu'], rot: 'π⁻ → μ⁻ ν̄μ' }, { p: 0.000123, productos: ['e', 'anu_e'], rot: 'π⁻ → e⁻ ν̄ₑ' }],
  tabs: { rigour: { real: ['The negative pion, the antiparticle of the positive one.'], game: ['Hidden. It only gives the negative pion its blue outline in the hall.'] } }, fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), light unflavored mesons."],
});

// ===================== en la sala =====================
// Tipo m9 desde este archivo. Sin este archivo (bots.sh) el pión de siempre sigue en juego.js. Tabla de fuerzas Fotón 1, Gluon 2, W 1.
// q 2 hace que, roto a golpes, deje sus dos quarks atados como todo hadrón (la ruta de mata de juego.js).
if (typeof m9Tipo === 'function') m9Tipo('pion', { hp: PI15.hp, r: PI15.r, vel: PI15.vel, rs: [13, 4], q: 2, alto: PI15.alto, an: 8, at: 6, dur: PI15.pica.dur, cd: [2.4, 3.6], vida: PI15.vida }, [1, 2, 1]);
const piF = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : 'pion_m0';
const p0x = (S, m, z) => S(pies(m.x, m.y, z))[0];
// Lo común de todos los piones de la partida. El ritmo de los picados es compartido, así un grupo no pega más por ser grupo
const piS = () => { if (!G.pi15 || G.pi15.g !== G) G.pi15 = { g: G, sig: 0, nube: 0, nubeNiv: -1, dichoNube: false }; return G.pi15; };
const piSg = (m) => m.anti ? -1 : 1;      // el π⁺ (sin anti) gira a un lado y el π⁻ al otro, como en el imán de un detector
// La pose que manda otro (el rho, por ejemplo). m.pose15 = { e, u, t }
const piPoseAjena = (m) => m.pose15 && G.t - m.pose15.t < 0.05 ? m.pose15 : null;
// Empieza el final. por es 'vida' o 'w'. dur es lo que tardan el quark y el antiquark en juntarse
function pionAcerca(m, por, dur) { if (m.acerca || m.muerto) return; m.acerca = { t0: G.t, t1: G.t + dur, por }; if (m.est === 'ataca') { m.est = 'vive'; m.q = 0; } SON.carga && SON.carga(dur, m.x, m.y); }
// La desintegración. π⁺ → μ⁺ ν casi siempre. El muon y el neutrino salen espalda con espalda con el mismo momento
function pionDecae(m, porW) {
  if (m.muerto) return; const k = clave(m), anti = !!m.anti, J = G.J; m.muerto = true; G.decaidos[k] = (G.decaidos[k] || 0) + 1; G.decaen++;
  const r = azar(), canal = r < PION_DECAY[0].p ? 'mu' : 'e', a = azar() * 6.2832, vMu = PI15.beta * (typeof C_LUZ !== 'undefined' ? C_LUZ : 34);
  const n = engendra(canal === 'mu' ? 'muon' : 'chispa', clamp(m.x + Math.cos(a) * 0.5, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 0.5, LIM.y0, LIM.y1), null, !anti);      // π⁺ (sin anti) da μ⁺ (con anti)
  if (!n.fantasma) { n.kx = Math.cos(a) * vMu; n.ky = Math.sin(a) * vMu; n.cd = ent(1.4, 2.2); n.tCambio = G.t; n.dePion = G.t;
    if (canal === 'mu') { n.esc = 0.72; n.hp = Math.round(TIPOS.muon.hp * 0.5); n.reloj = 1.6 + 2 * azar(); }      // el muon pequeño, lento (4 MeV de movimiento) y de vida corta. Sigue la pelea un momento
    if (porW) { n.deW = G.t; n.wMarca = G.t; n.atur = 1.1 * J.m.atW; } }
  flecha(m.x, m.y, a + Math.PI, n.fantasma ? null : n, !n.fantasma);      // la flecha del neutrino, espalda con espalda con el muon
  SON.decae && SON.decae(m.x, m.y); const p = pies(m.x, m.y, (m.z || 0) + 0.5);
  efecto({ k: 'onda', x: m.x, y: m.y, z: (m.z || 0) + 0.5, r0: 4, r1: 44, dur: 0.4, col: VIOL, gr: 2 }); efecto({ k: 'luz', x: m.x, y: m.y, z: (m.z || 0) + 0.6, dur: 0.25, col: VIOL, r: 30, fz: 2, lf: 0.8 });
  chispas(p[0], p[1] - 14, 16, BLANCO, VIOL, 40, 150, 0, Math.PI, 0, 0.4);
  const rot = canal === 'mu' ? (anti ? 'π⁻ → μ⁻ ν̄' : 'π⁺ → μ⁺ ν') : (anti ? 'π⁻ → e⁻ ν̄. 1 in 8000' : 'π⁺ → e⁺ ν. 1 in 8000');
  texto(m.x, m.y + 2.2, rot, canal === 'mu' ? PI15.VIO : AMAR);
  const S = piS(), lab = G.t - (S.labT || -9) > 1.6 && !(m.nube && G.t < m.nube.hasta); if (lab) S.labT = G.t;      // las cifras, de una en una para no llenar la sala
  m12Fin({ t: 'pion', k: 'decae', x: m.x, y: m.y, z: m.z || 0, a, dur: 1.7, anti, canal, lab });
}
// El picado. Pliega las alas, chilla, y se lanza por una línea corta. Al pasar por donde estás pega, daño bajo
function pionPica(m, dt, d, ux, uy) {
  const J = G.J, P = PI15.pica, q = m.q;
  m.q += dt / P.dur;
  if (!m.fijo && q >= P.fija) { m.fijo = true; m.sx = m.x; m.sy = m.y; const dx = J.x - m.x, dy = J.y - m.y, L = Math.hypot(dx, dy) || 1, Lp = Math.min(P.L, L * 1.3 + 0.8); m.bx = clamp(m.x + dx / L * Lp, -LIM.x, LIM.x); m.by = clamp(m.y + dy / L * Lp, LIM.y0, LIM.y1); }
  if (q < P.sube) m.z = 1.0 + 1.5 * Math.pow(q / P.sube, 0.7);      // sube y chilla
  else if (q < P.fin && m.fijo) { const u = (q - P.sube) / (P.fin - P.sube), e = u * u * (3 - 2 * u); m.x = m.sx + (m.bx - m.sx) * e; m.y = m.sy + (m.by - m.sy) * e; m.z = 2.5 - 2.0 * Math.min(1, u / 0.7) + (u > 0.7 ? 0.5 * (u - 0.7) / 0.3 : 0);
    if (!m.sonado) { m.sonado = true; SON.embiste && SON.embiste(m.x, m.y); }
    if (m.z < 1.3 && !m.hecho && Math.hypot(J.x - m.x, J.y - m.y) < P.hit) { m.hecho = true; danaJugador(PI15.dano, m.x, m.y, PI15.ROSA, 'pion'); } }
  else m.z = 1.0 + 0.5 * (q - P.fin) / (1 - P.fin);      // remonta
  if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(TIPOS.pion.cd[0], TIPOS.pion.cd[1]); }
}
// El cuadro de la sala según lo que hace. Devuelve el estado y el número de su vista. El aleteo lleva fase || 0
function pionCuadro(m) {
  const t = G.t, P = PI15.pica, pa = piPoseAjena(m), fl = Math.floor((((t / 0.32) + (m.fase || 0)) % 1) * 8);
  if (m.acerca) { const u = clamp((t - m.acerca.t0) / Math.max(0.05, m.acerca.t1 - m.acerca.t0), 0, 1); return ['t', Math.min(3, Math.floor(u * 4))]; }
  if (pa) { const u = clamp(pa.u, 0, 0.999); return pa.e === 'avisa' ? ['a', Math.floor(u * 4)] : pa.e === 'pica' ? ['a', 4 + Math.floor(u * 4)] : pa.e === 'sube' ? ['a', 8 + Math.floor(u * 2)] : ['m', fl]; }
  if (m.est === 'ataca') { const q = m.q; return q < P.sube ? ['a', Math.min(3, Math.floor(q / P.sube * 4))] : q < P.fin ? ['a', 4 + Math.min(3, Math.floor((q - P.sube) / (P.fin - P.sube) * 4))] : ['a', 8 + Math.min(1, Math.floor((q - P.fin) / (1 - P.fin) * 2))]; }
  if (m.tCorte && t - m.tCorte < 0.7) return ['c', Math.min(2, Math.floor((t - m.tCorte) / 0.7 * 3))];
  return ['m', fl];
}
// Hacia dónde mira. Al avisar mira a quien juega, al picar y remontar mira por su línea. Si no, hacia donde vuela torcido hacia ti, con histéresis (ente_vistas.js)
function pionRumbo(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90;
  if (m.acerca) return m.d8 ? m.d8.g : 180;
  if (m.est === 'ataca') return m.fijo ? dirElige(m, { dx: m.bx - m.sx, dy: m.by - m.sy, ya: true, hist: 6 }) : dirElige(m, { mira: G.J, ya: true, hist: 6 });
  return dirElige(m, { hacia: G.J, peso: 0.6 });      // vuela en círculos y te mira de reojo, así se ve más su pecho
}
const PI_PECHO = {};      // dónde cae la luz de la cuerda en cada vista
if (typeof M9 !== 'undefined') M9.pion = {
  get frame0() { return piF('pi15_v180_q'); }, alto0: 1,
  paso(m, dt, d, ux, uy) {
    const t = G.t, T = TIPOS.pion, J = G.J, S = piS();
    // el final. El quark y el antiquark se juntan y se aniquilan en una W
    if (m.acerca) { m.z = 1 + 0.15 * Math.sin(t * 20); if (t >= m.acerca.t1) pionDecae(m, m.acerca.por === 'w'); return; }      /* antes que el rho, así la W acaba siempre en su muon */
    if (m.rho && typeof rhoPaso === 'function' && rhoPaso(m, dt)) return;      /* el rho manda en su pareja (ente_rho.js) */
    if (m.fase === undefined) { m.fase = azar(); m.R = 5 + 2 * azar(); m.ang = Math.atan2(m.y - J.y, m.x - J.x); }
    m12Radio(m, 'pion', 'Pions. Collisions make more of these than anything else. They circle, fold up and dive. Gluon hurts them double.', 'varela');
    if (m.reloj > 0) { const v = m.ux === undefined ? 0 : Math.hypot(m.x - m.ux, m.y - m.uy) / Math.max(dt, 1e-4); m.ux = m.x; m.uy = m.y; m.reloj -= dt * Math.sqrt(1 - Math.min(0.97, v * v / (C_LUZ * C_LUZ)));      // su reloj va a 1/γ, como el de todos
      if (m.reloj <= PI15.telVida) { pionAcerca(m, 'vida', Math.max(0.05, m.reloj)); return; } }
    if (m.est === 'ataca') { pionPica(m, dt, d, ux, uy); return; }
    if (m.tCorte && t - m.tCorte < 0.7) { m.z = Math.max(0.5, (m.z || 1) - dt * 0.8); return; }      // cortado. Cae un poco y se tambalea
    // revolotea en círculos alrededor de ti, a 5 o 7 metros y a un metro del suelo. Nunca se queda quieto
    const nb = m.nube && t < m.nube.hasta ? m.nube : null; if (m.nube && !nb) m.nube = null;
    const sg = piSg(m), R = nb ? nb.R : m.R, w = (nb ? 1.15 : 1) * T.vel / R;
    m.ang += sg * w * dt;
    let cx = J.x, cy = J.y; if (nb) { const ox = Math.cos(nb.eje), oy = Math.sin(nb.eje); cx += ox * nb.off * sg; cy += oy * nb.off * sg; }      // la nube, dos círculos que se cruzan donde estás
    const tx = cx + Math.cos(m.ang) * R, ty = cy + Math.sin(m.ang) * R * 0.78, ex = tx - m.x, ey = ty - m.y, el = Math.hypot(ex, ey) || 1, vv = Math.min(T.vel * 1.3, el * 3);
    m.x += ex / el * vv * dt; m.y += ey / el * vv * dt; m.esp = ex < 0; m.z = 1.0 + 0.15 * Math.sin(t * 3 + m.id);
    if (t < G.campo && GIRO && GIRO.pion) { const g = GIRO.pion * sg; m.x += -uy * g * dt; m.y += ux * g * dt; }      // en el campo de la técnica lo cargado se tuerce, cada carga a su lado
    // el picado. Ritmo común para todos los piones de la sala
    if (m.cd <= 0 && d < 8.5 && t >= S.sig && G.mon.reduce((n, o) => n + (o.t === 'pion' && o.est === 'ataca' && !o.muerto ? 1 : 0), 0) < PI15.aLaVez) {
      S.sig = t + (nb ? PI15.ritmo * 0.8 : PI15.ritmo); m.est = 'ataca'; m.q = 0; m.fijo = false; m.hecho = false; m.sonado = false; SON.silbido && SON.silbido(m.x, m.y); }
  },
  // roto a golpes deja sus dos quarks atados, como todo hadrón. Eso lo hace mata de juego.js
  mata(m, fuerza) { return false; },
  W(m) { return !m.acerca; },
  transforma(m) { m.wHecho = true; m.wDecae = G.t; marcaW(m); G.cambios++; G.cambiados[clave(m)] = (G.cambiados[clave(m)] || 0) + 1; evento(2, '*'); texto(m.x, m.y + 1.6, 'the W brings its decay forward', VIOL); SON.cambia && SON.cambia(m.x, m.y); pionAcerca(m, 'w', PI15.telW); return true; },
  botArma(m, d) { return d < 7 ? 1 : 0; },
  botMueve(m, J, huye) { if (m.est === 'ataca' && m.fijo && m.q < PI15.pica.fin) huye(m.bx, m.by, 1.6, 5, true); return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, P = PI15.pica, cu = pionCuadro(m), C = typeof dirCuadro === 'function' ? dirCuadro(PION_VISTAS, pionRumbo(m), cu[0], cu[1], 'pion_m0', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: 'pion_m0', esp: m.esp, v: 180 }, g = S(pies(m.x, m.y)), z = m.z || 0;
    let dx = 0, ex = 1, ey = 1; if (m.acerca) dx = Math.round(Math.sin(t * 60) * 1.5); if (m.atur > 0) ex *= 1 + 0.05 * Math.sin(t * 30);
    if (m.tVuelve && t - m.tVuelve < 0.5) { const u = (t - m.tVuelve) / 0.5; ex *= 0.55 + 0.45 * u; ey *= 0.55 + 0.45 * u; }      // las cuerdas lo acaban de cerrar
    if (m.est === 'vive' && m.cae < 0.5) { ey *= 1 - 0.2 * Math.exp(-m.cae / 0.09) * Math.cos(m.cae * 22); ex *= 2 - ey; }
    // el aviso del picado. La línea corta por el suelo, la zona donde cae y su sombra que corre
    if (m.est === 'ataca' && m.fijo && m.q < P.sube + (P.fin - P.sube) * 0.5) { const k = clamp((m.q - P.fija) / (P.sube + (P.fin - P.sube) * 0.5 - P.fija), 0, 1), g0 = S(pies(m.sx, m.sy)), g1 = S(pies(m.bx, m.by)), a = S(pies(m.sx, m.sy, 1)), b = S(pies(m.bx, m.by, 0.6)), ck = PI15.ROSA;
      fxRelleno(g0[0], g0[1], g0[0] + (g1[0] - g0[0]) * Math.max(0.15, k), g0[1] + (g1[1] - g0[1]) * Math.max(0.15, k), 5, ck, 0.22 + 0.25 * k, 0);
      for (let u = 0; u <= 1; u += 0.14) PIN.sombra(g0[0] + (g1[0] - g0[0]) * u, g0[1] + (g1[1] - g0[1]) * u, 9, 4, 0.25 * k);
      fxCarril(a[0], a[1], b[0], b[1] + 2, 8, k, ck, 1); fxZona(g1[0], g1[1], 17, k, ck, 1); PIN.disco(g1[0], g1[1], 17 * m9Suave(k), mezcla(ck, BLANCO, 0.3), 0.18 * k); }
    if (m.est === 'ataca' && m.q > P.sube && m.q < P.fin && m.fijo) { const p2 = S(pies(m.x, m.y, z)), tx = -(m.bx - m.sx), ty = (m.by - m.sy) * 0.8, L = Math.hypot(tx, ty) || 1;
      fxCometa(p2[0], p2[1] - 12, -tx / L, -ty / L, Math.min(60, L * 6), 6, PI15.ROSA, 0.8, {}); PIN.sombra(g[0], g[1], 14, 5, 0.4); }
    // el chillido. Dos ondas delante de la cara
    if (m.est === 'ataca' && m.q < P.sube) { const p2 = S(pies(m.x, m.y, z)), k = m.q / P.sube; for (let i = 0; i < 2; i++) { const u = (k * 2.2 + i * 0.5) % 1; PIN.anillo(p2[0], p2[1] - 20, 6 + 16 * u, 1.5, [1, 0.8, 0.92], 0.7 * (1 - u)); } }
    m9Spr(pon, m, piF(C.f), { dx, ex, ey, z, esp: C.esp });
    // la luz del pecho. Verde de la cuerda, más viva cuanto más estirada. Violeta cuando se acerca el final
    const V8 = C.v === null || C.v === undefined ? 180 : C.v, PV = PI_PECHO[V8] || (PI_PECHO[V8] = pionPechoVista(V8)), px = p0x(S, m, z) + Math.round(PV.x * (C.esp ? -1 : 1)), p = S(pies(m.x, m.y, z)), late = 0.6 + 0.4 * Math.cos(((t / 0.32) + (m.fase || 0)) * 6.2832 + Math.PI), cy = p[1] - 10;      /* la luz va donde se ve el pecho en su vista y casi se apaga de espaldas */
    if (m.acerca) { const u = clamp((t - m.acerca.t0) / Math.max(0.05, m.acerca.t1 - m.acerca.t0), 0, 1); PIN.mancha(px, cy, 8 + 14 * u, 7 + 10 * u, VIOL, 0.5 + 0.5 * u, 1.4); PIN.mancha(px, cy, 3 + 4 * u, 3 + 4 * u, BLANCO, 0.6 + 0.4 * u, 1.2); }
    else PIN.mancha(px, cy, 9 * (0.45 + 0.55 * PV.ve), 6, PI15.VERDE, (0.18 + 0.22 * late) * Math.max(0.12, PV.ve), 1.4);
  },
  // lo que queda en la sala tras morir. La desintegración con sus dos trazas espalda con espalda, y la nube
  finD(f, S, pon) {
    const u = clamp((G.t - f.t0) / f.dur, 0, 1);
    if (f.k === 'decae') { const c = S(pies(f.x, f.y, f.z + 0.4)), L = 3.2, al = u < 0.15 ? u / 0.15 : 1 - Math.max(0, (u - 0.55) / 0.45);
      if (u < 0.3) { const k = 1 - u / 0.3; PIN.mancha(c[0], c[1], 30 * k + 6, 26 * k + 6, VIOL, k, 1.5); PIN.mancha(c[0], c[1], 10 * k + 2, 10 * k + 2, BLANCO, k, 1.2); PIN.anilloVivo(c[0], c[1], 6 + 40 * (1 - k), 2, VIOL, k); }
      // la traza del muon, del mismo largo que la flecha del neutrino. El mismo momento, 29.8 MeV, en sentidos opuestos
      const ux = Math.cos(f.a), uy = Math.sin(f.a), m1 = S(pies(f.x + ux * L, f.y + uy * L, 0.2)), o = S(pies(f.x, f.y, 0.2)), n1 = S(pies(f.x - ux * L, f.y - uy * L, 0.2)), col = f.canal === 'mu' ? PI15.VIO : AMAR;
      PIN.linea(o[0], o[1], m1[0], m1[1], 2.5, col, 0.85 * al, 3); PIN.mancha(m1[0], m1[1], 5, 5, col, al, 1.3);
      const ms = f.canal === 'mu' ? (f.anti ? 'μ⁻' : 'μ⁺') + ' 110 MeV' : (f.anti ? 'e⁻' : 'e⁺') + ' 70 MeV', ns = 'ν ' + (f.canal === 'mu' ? '30' : '70') + ' MeV';
      if (f.lab && typeof TXT_MUNDO !== 'undefined' && al > 0.05) { TXT_MUNDO.push({ s: ms, x: m1[0], y: m1[1] - 12, al, col: kitHex(col[0] * 255, col[1] * 255, col[2] * 255), tam: 12 }); TXT_MUNDO.push({ s: ns, x: n1[0], y: n1[1] - 12, al, col: '#d8c4ff', tam: 12 }); }
      // una marca igual a media traza en las dos. El mismo momento, 29.8 MeV, en sentidos opuestos
      { const nx = -(m1[1] - o[1]), ny = m1[0] - o[0], l = Math.hypot(nx, ny) || 1; for (const q of [m1, n1]) { const qx = (o[0] + q[0]) / 2, qy = (o[1] + q[1]) / 2; PIN.linea(qx - nx / l * 4, qy - ny / l * 4, qx + nx / l * 4, qy + ny / l * 4, 1.5, BLANCO, 0.6 * al, 2); } }
      return; }
    if (f.k === 'nube') { const J = G.J, al = (u < 0.1 ? u / 0.1 : 1) * (1 - Math.max(0, (u - 0.6) / 0.4));
      for (const sg of [1, -1]) { const cx = J.x + Math.cos(f.eje) * f.off * sg, cy = J.y + Math.sin(f.eje) * f.off * sg, col = sg > 0 ? PI15.NAR : PI15.AZU, n = 28;
        for (let i = 0; i < n; i++) { if (i % 2) continue; const a0 = i / n * 6.2832 + sg * G.t * 0.9, a1 = a0 + 6.2832 / n, p0 = S(pies(cx + Math.cos(a0) * f.R, cy + Math.sin(a0) * f.R * 0.78)), p1 = S(pies(cx + Math.cos(a1) * f.R, cy + Math.sin(a1) * f.R * 0.78)); PIN.linea(p0[0], p0[1], p1[0], p1[1], 2.5, col, 0.6 * al, 3); } }
      return; }
  },
};
// Para el bestiario y la práctica. La práctica lee FICHAS.pion.practica
if (typeof FICHAS !== 'undefined' && FICHAS.pion) { Object.assign(FICHAS.pion, { spr: 'pion', cuadro: 'pi15_v180_m0',
  practica: { fuerza: 1, n: 3, quien: 'varela',
    que: ['The bat is a pion, a quark and an antiquark tied by a gluon string.', 'Watch its chest. The green string stretches every time the wings go down.'],
    ataca: ['It folds its wings and screams. A pink line on the floor shows its dive.', 'The dive is short. Step sideways, not back along the line.'],
    mata: ['The Gluon pulls its quarks apart, double damage. Light hurts it too.', 'Broken, it leaves two tied quarks. Run over them to measure it.', 'The W makes it break early into a small muon. Finish the muon too.'],
    meta: 'Your turn. Measure three pions.' } }); }
// ===================== el momento épico. La nube de ocho piones =====================
// Tras un choque grande salen ocho piones, cuatro de cada carga para que la carga se conserve. Vuelan en dos círculos que se cruzan donde estás,
// el π⁺ hacia un lado y el π⁻ hacia el otro, como las trazas de un chorro en el imán de un detector. Una vez por nivel como mucho, con la sala tranquila.
// La llama juego.js en cada paso, con una línea tras muonMundo.
function pionMundo(dt) {
  if (typeof G === 'undefined' || !G || !G.choques || G.fin) return; const S = piS();
  for (const c of G.choques) { if (!c.hecho || c.pi15) continue; c.pi15 = true; if (pionNubeVale(S) && azar() < 0.3) pionNube(c, S); }
}
function pionNubeVale(S) {
  return (G.niv || 0) >= 1 && S.nubeNiv !== G.niv && !(G.calma > 0) && (G.oleada || 0) >= 3 && G.t > 30
    && G.mon.reduce((n, q) => n + (q.muerto ? 0 : 1), 0) <= 6 && epicoLibre('nube');      /* el árbitro común mira jefe, élite y los demás momentos */
}
function pionNube(c, S) {
  const J = G.J, eje = Math.atan2(c.y - J.y, c.x - J.x) + Math.PI / 2, R = 5.6, off = 2.4, hasta = G.t + 11, e0 = G.estres; S.nubeNiv = G.niv; S.nube = G.t; G.estres = true; epicoToma('nube', 4.5, () => G.mon.some(o => !o.muerto && o.nube && G.t < o.nube.hasta));
  for (let i = 0; i < 8; i++) { const anti = i % 2 === 1, sg = anti ? -1 : 1, a = (Math.floor(i / 2) / 4) * 6.2832 + (anti ? Math.PI / 4 : 0), cx = J.x + Math.cos(eje) * off * sg, cy = J.y + Math.sin(eje) * off * sg;
    const m = engendra('pion', clamp(cx + Math.cos(a) * R, -LIM.x, LIM.x), clamp(cy + Math.sin(a) * R * 0.78, LIM.y0, LIM.y1), c, anti); if (m.fantasma) continue;
    m.nube = { R, off, eje, hasta }; m.ang = a; m.fase = i / 8; m.cd = 1.2 + i * 0.35; }
  G.estres = e0; m12Fin({ t: 'pion', k: 'nube', x: c.x, y: c.y, eje, R, off, dur: 4.5 });
  texto(J.x, J.y + 4.2, 'Eight pions. Two rings that cross', AMAR); tiembla(3); G.destello = Math.max(G.destello, 0.3); SON.hito && SON.hito();
  if (typeof m9Radio === 'function') m9Radio('Ai, meu Deus. A whole cloud of bats. Plus ones go one way, minus ones the other. Keep moving and watch the dives.', 'souto', 4.5);
}
