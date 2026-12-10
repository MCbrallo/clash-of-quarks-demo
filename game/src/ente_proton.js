// El protón rehecho.
// Un gólem de piedra naranja de clase mediana, hecho de rocas apiladas. En el pecho lleva una ventana donde se ven sus tres quarks,
// rojo, verde y azul, atados en Y por la cuerda del gluon. No paran quietos. Un protón por dentro es un sitio muy ajetreado,
// y casi toda su masa es esa energía que se mueve, no lo que pesan los quarks. Por eso las vetas doradas entre las rocas laten con ellos.
// Camina derecho hacia ti, se planta a dos metros y medio y golpea el suelo con los dos puños. Un aro amarillo se llena y pega.
// El Gluon le hace el doble y corta el golpe. La W con un electrón cerca los junta en un neutrón y un neutrino (captura electrónica).
// Roto a golpes deja sus tres quarks atados, como todo hadrón, y si la cuerda se estira demasiado sale un pión (juego.js).
// Momento épico. Tres gólems se ponen en fila y golpean en cadena con los aros solapados. Hay que salir de lado.
// El antiprotón (la pareja par_p) usa este mismo tipo con anti. En la sala lleva estas vistas con media vuelta de tono, borde azul y chispas de antimateria.
// Este archivo tiene tres partes. El dibujo (protonPinta, que usan la ficha y el horneado de cuadros), la ficha ente2 y el monstruo de la sala.
'use strict';

// ===================== cifras =====================
const PR15 = { hp: 90, r: 1.15, vel: 2.9,      /* De 2,5 a 2,9. En el nivel 2 no llegaba a pegar */ alto: 56,
  // el golpe al suelo. Mismas cifras que el gólem de siempre (TIEMPOS.proton y juego.js), daño alto
  golpe: { dur: 1.05, golpe: 0.54, R: 3.6, dano: 22, para: 3.1, planta: 2.6 },
  ritmo: 0.5, aLaVez: 2,          // ritmo común. Un golpe nuevo cada 0,5 s como mucho entre todos los gólems y dos a la vez como mucho
  corte: 0.7,                     // lo que dura tambaleándose cuando el Gluon le corta el golpe
  paso: 2.4,                      // metros por ciclo de andar (ocho cuadros)
  cad: { sep: 4.3, off: 2, escalon: 0.3, ola: 3, t0: 40, vivos: 10, cerca: 14, junta: 2.6, vel: 4.2 },      // la cadena de tres. Separación de los aros, tiempo entre golpes
  K: 1.08,                        // escala del dibujo, para que el gólem quede en su clase (mediano, 48 a 60)
  quarks: ['u', 'u', 'd'],
  AMAR: [1, 0.85, 0.3], ORO: [1, 0.78, 0.36], VIO: [0.78, 0.6, 1],
};
const PR_HUE_ANTI = [0, 180, 180];      // el antiprotón en la sala. Media vuelta de tono, como su ficha del bestiario (el kit gira igual al gemelo)

// ===================== utilidades =====================
const prCl = (v, a, b) => Math.max(a, Math.min(b, v));
const prSuave = (u) => { u = prCl(u, 0, 1); return u * u * (3 - 2 * u); };
const prMez = (a, b, k) => kitMezcla(a, b, prCl(k, 0, 1));
const prLerp = (a, b, k) => a + (b - a) * k;
const prL3 = (p, q, k) => [prLerp(p[0], q[0], k), prLerp(p[1], q[1], k), prLerp(p[2], q[2], k)];
const prH = (s, k) => { const v = Math.sin(s * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };      // un azar fijo por roca, igual en cada cuadro
const PR_PLANA = '#8080ff';
function prNor(nx, ny) { const l = Math.hypot(nx, ny); if (l > 0.85) { nx *= 0.85 / l; ny *= 0.85 / l; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return kitHex((nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255); }

// ===================== la paleta =====================
// La piedra sale del naranja del protón de BIBLIA (nucleon.p). Cinco tonos de roca, de la sombra honda al filo, y las vetas de energía.
// Otra paleta (o.extra.paleta) pinta el mismo gólem con otra piedra, por ejemplo la gris del neutrón.
function protonPaleta(base, veta) {
  base = base || BIBLIA.nucleon.p; veta = veta || '#ffc84a';
  return { R: [prMez(base, '#10030a', 0.86), prMez(base, '#2a0806', 0.64), prMez(base, '#5a1c08', 0.4), prMez(base, '#ffd8a8', 0.08), prMez(base, '#fff0d0', 0.55)],
    P: [prMez(base, '#1a0306', 0.78), prMez(base, '#3a0806', 0.58), prMez(base, '#6a1c0c', 0.42)],      // púas del lomo, más oscuras y rojizas
    V: [prMez(veta, '#7a2a04', 0.55), veta, prMez(veta, '#fff4c8', 0.55), '#fffbea'],                  // vetas. Del fondo de la grieta a la luz blanca
    hueco: ['#1a0402', '#3a0c04', '#6a1e06'],                                                             // el fondo de la ventana del pecho
    ojo: ['#5a1a02', '#ffd24a', '#fff8d8'] };
}
const PR_PAL = {};
const prPal = (o) => { const X = (o && o.extra) || {}; if (X.paleta && typeof X.paleta === 'object') return X.paleta; const k = X.paleta || 'p'; return PR_PAL[k] || (PR_PAL[k] = protonPaleta(k === 'p' ? null : k)); };

// ===================== los estados =====================
// u va de 0 a 1 dentro del estado y te es el tiempo dentro de él. Todo sale de t, la misma t da la misma imagen
const PR_DUR = { nace: 0.6, avanza: 2.76, avisa: 0.6, ataca: 0.7, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1.1, muere: 1.4, pose: 2.4 };
const PR_ANDA = 0.92;      // el ciclo de andar de la vitrina, en segundos
// La pose de los brazos. r sube los puños por encima de la cabeza, sl los estrella contra el suelo delante, sw los balancea al andar (de -1 a 1)
function prParams(e, te, u, o) {
  const X = (o && o.extra) || {}, t = (o && o.t !== undefined) ? o.t : te;
  const P = { vista: (o && o.vista !== undefined) ? o.vista : PR_FICHA_V, t, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1, bob: 0, lean: 0,
    brazo: [{ r: 0, sl: 0, sw: 0, fl: 0 }, { r: 0, sl: 0, sw: 0, fl: 0 }], pierna: [{ l: 0, d: 0 }, { l: 0, d: 0 }],
    glow: 0.45, ag: 0.5, ojo: 'normal', boca: 0, flash: 0, w: 0, gris: 0, molten: 0, burst: 0, grieta: 0, ripple: 0, tiemb: 0, debris: 0, elec: -1, cab: 0 };
  const anda = (f, k) => { const a = f * 6.2832, s = Math.sin(a), c = Math.cos(a); k = k === undefined ? 1 : k;
    P.pierna[0] = { l: Math.max(0, s) * 2.6 * k, d: c * 3.2 * k }; P.pierna[1] = { l: Math.max(0, -s) * 2.6 * k, d: -c * 3.2 * k };
    P.brazo[0].sw = -c * k; P.brazo[1].sw = c * k; P.brazo[0].fl = Math.max(0, -s) * 2.2 * k; P.brazo[1].fl = Math.max(0, s) * 2.2 * k;
    P.bob = -Math.abs(s) * 1.1 * k; P.rot = s * 0.035 * k; P.lean = 1.2 * k; };
  const pulso = 0.5 + 0.5 * Math.sin(t * 4.4);
  if (e === 'nace') { const v = prSuave(u); P.molten = 1 - v; P.sx = 0.5 + 0.5 * v; P.sy = 0.3 + 0.7 * v + 0.1 * Math.sin(v * Math.PI); P.glow = 1; P.ag = 1; P.ojo = u < 0.55 ? 'cierra' : 'normal'; }
  else if (e === 'avanza') { anda((te / PR_ANDA) % 1); P.glow = 0.4 + 0.2 * pulso; P.ag = 0.55; }
  else if (e === 'avisa') { const v = prSuave(u / 0.75); for (const b of P.brazo) b.r = v; P.lean = -2.2 * v; P.bob = 1.2 * v; P.ojo = 'enfado'; P.boca = u > 0.2 ? 1 : 0; P.glow = 0.55 + 0.45 * v; P.ag = 0.6 + 0.4 * v; P.tiemb = u > 0.72 ? 1 : 0; P.sy = 1 + 0.04 * v; }
  else if (e === 'ataca') { const baja = prSuave(u / 0.12), vuelve = prSuave((u - 0.45) / 0.55), ch = Math.sin(prCl(u / 0.3, 0, 1) * Math.PI);
    for (const b of P.brazo) { b.r = 1 - baja; b.sl = baja * (1 - vuelve); } P.lean = prLerp(-2.2, 3.6, baja) * (1 - vuelve) + 1.2 * vuelve; P.bob = -2 * ch * (1 - vuelve);
    P.sy = 1 - 0.1 * ch; P.sx = 1 + 0.07 * ch; P.debris = u > 0.08 ? (u - 0.08) / 0.92 : 0; P.glow = u < 0.35 ? 1 : 0.7; P.ag = 1; P.ojo = 'enfado'; P.boca = u < 0.35 ? 1 : 0; }
  else if (e === 'recibe') { const kk = Math.max(0, 1 - u * 1.6); P.flash = kk; P.ox = -Math.round(4 * kk); P.rot = -0.07 * kk; P.lean = -1.5 * kk; P.ojo = 'duele'; P.sx = 1 + 0.05 * kk; P.sy = 1 - 0.05 * kk; P.ag = 0.8; P.glow = 0.5 + 0.4 * kk; }
  else if (e === 'atraviesa') { P.ripple = 2 * (1 - u); P.ojo = u < 0.5 ? 'sorpresa' : 'normal'; P.ag = 0.5; }
  else if (e === 'cortado') { const kk = 1 - 0.5 * u; P.rot = Math.sin(te * 11) * 0.12 * kk; P.ox = Math.round(Math.sin(te * 7) * 2 * kk); P.lean = -0.8; P.bob = -1.2;
    P.brazo[0].sw = Math.sin(te * 11) * 0.8; P.brazo[1].sw = -Math.sin(te * 11) * 0.8; P.pierna[0].l = Math.max(0, Math.sin(te * 11)) * 1.5; P.ojo = 'mareo'; P.glow = 0.22; P.ag = 0.3; }
  else if (e === 'transforma') { P.elec = prCl(u / 0.4, 0, 1); const v = prSuave((u - 0.38) / 0.45); P.w = Math.sin(prCl((u - 0.3) / 0.6, 0, 1) * Math.PI); P.gris = v; P.ag = 0.6 + 0.4 * (1 - v); P.glow = 0.5 + 0.5 * P.w; P.tiemb = u > 0.3 && u < 0.6 ? 1 : 0; P.ojo = u > 0.3 && u < 0.75 ? 'sorpresa' : 'normal'; }
  else if (e === 'muere') { P.grieta = prSuave(u / 0.22); P.burst = prSuave((u - 0.16) / 0.84); P.glow = 1; P.ag = 1; P.ojo = 'muere'; P.tiemb = u < 0.2 ? 1 : 0; }
  else if (e === 'pose') { const f = (te / 1.6) % 1, a = f * 6.2832; P.sy = 1 + 0.02 * Math.sin(a); P.sx = 1 - 0.01 * Math.sin(a); P.bob = Math.round(-0.6 * Math.sin(a)); P.lean = 0.6;
    P.brazo[0].sw = 0.25 * Math.sin(a); P.brazo[1].sw = -0.25 * Math.sin(a); P.glow = 0.35 + 0.5 * Math.pow(0.5 + 0.5 * Math.sin(a - 1), 2); P.ag = 0.5; P.ojo = (te % 2.4) > 2.28 ? 'cierra' : 'normal'; P.cab = Math.sin(te * 0.9) > 0.8 ? 1 : 0; }
  for (const k of ['glow', 'ag', 'ojo', 'gris', 'w', 'grieta']) if (X[k] !== undefined) P[k] = X[k];
  return P;
}

// ===================== las cinco vistas =====================
// th es hacia dónde mira el gólem, en grados desde la cámara. 0 de frente (vista 180), 180 de espaldas (vista 0). La de lado va girada 26 grados hacia ti.
// p(a, d, h) lleva un punto del cuerpo a la pantalla. a es lo lateral (la x de la vista de frente), d hacia donde mira y h la altura sobre el pie.
// Lo que se acerca de lado baja un poco en la pantalla (cámara cenital en tres cuartos). cam es hacia dónde queda la cámara, para saber qué cara se ve.
const PR_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
// La ficha y la carta del índice miran algo más de frente que la vista 135 de la sala (25 grados y no 44). Así se leen los dos ojos y la ventana del pecho
const PR_FICHA_V = 155;
function prVista(V) { const th = (PR_TH[V] !== undefined ? PR_TH[V] : 180 - V) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th), K = PR15.K, l = Math.hypot(si, co, 0.32);
  return { V, co, si, cam: [-si / l, co / l, 0.32 / l], p: (a, d, h) => [(a * co + d * si) * K, (-h - 0.28 * a * si) * K, -a * si + d * co] }; }
// Un punto de la superficie de una roca (centro c y radios r) en el acimut f (0 delante, positivo hacia +a) y la altura g, con su normal
const prSup = (R, f, g) => { const cf = Math.cos(f), sf = Math.sin(f), cg = Math.cos(g), sg = Math.sin(g); return { q: [R.c[0] + R.r[0] * sf * cg, R.c[1] + R.r[1] * cf * cg, R.c[2] + R.r[2] * sg], n: [sf * cg / R.r[0], cf * cg / R.r[1], sg / R.r[2]] }; };
const prVe = (Vw, n) => { const l = Math.hypot(n[0], n[1], n[2]) || 1; return (n[0] * Vw.cam[0] + n[1] * Vw.cam[1] + n[2] * Vw.cam[2]) / l; };

// ===================== el esqueleto =====================
// El gólem son rocas. Cada roca es un elipsoide con centro c (a, d, h) y radios r. El cuerpo se arma con la pose de cada estado.
const PR_BRAZO = { // las tres poses de un brazo (lado s = 1). Codo y puño
  abajo: { E: [19, 1.5, 21.5], F: [20, 3.5, 7] }, arriba: { E: [12.5, 3.5, 43], F: [5, 5.5, 52.5] }, golpe: { E: [15, 8, 17], F: [8.5, 11.5, 4.8] } };
// Las púas de roca del lomo. Base (a, d, h) y punta. Desde delante asoman por encima de los hombros
const PR_PUAS = [[-9, -6.5, 39, -11, -10.5, 46.5], [9, -6.5, 39, 11, -10.5, 46.5], [0, -7.8, 41, 0, -11.5, 50], [-16, -3.5, 37.5, -19.5, -6.5, 44], [16, -3.5, 37.5, 19.5, -6.5, 44], [-4.5, -9.5, 32, -5.5, -14, 36.5], [4.5, -9.5, 32, 5.5, -14, 36.5]];
// Las vetas de energía en la roca del pecho, en acimut y altura. Delante el cuello y los costados. Detrás la grieta del espinazo con sus ramas
const PR_VETAS = [
  [[0.66, 0.05], [0.86, 0.13], [0.98, 0.0], [1.2, 0.07]], [[-0.66, 0.08], [-0.85, 0.0], [-1.0, 0.13], [-1.22, 0.05]], [[0.24, 0.42], [0.33, 0.62], [0.52, 0.72]], [[-0.22, 0.42], [-0.36, 0.6], [-0.3, 0.8]],
  [[0.16, -0.42], [0.07, -0.62], [0.2, -0.82]], [[-0.4, -0.36], [-0.56, -0.58], [-0.5, -0.78]],
  [[1.2, 0.42], [1.3, 0.1], [1.18, -0.25], [1.32, -0.55]], [[-1.2, 0.42], [-1.3, 0.1], [-1.18, -0.25], [-1.32, -0.55]],
  [[3.14, 0.82], [3.22, 0.45], [3.08, 0.12], [3.2, -0.2], [3.1, -0.6]],
  [[3.21, 0.4], [3.6, 0.28], [3.95, 0.42]], [[3.09, 0.1], [2.68, -0.02], [2.35, 0.15]], [[3.19, -0.24], [3.55, -0.42], [3.8, -0.36]],
  [[0.62, -0.62], [0.35, -0.75], [0, -0.7]], [[-0.62, -0.62], [-0.9, -0.72]],
];
// La ventana del pecho. Acimut y altura de su centro y medio tamaño
const PR_VENT = { f: 0, g: -0.03, w: 0.6, h: 0.36 };
function prEsqueleto(P) {
  const L = P.lean, b = P.bob, rocas = [];
  const roca = (id, c, r, o) => { const R = Object.assign({ id, c, r }, o || {}); rocas.push(R); return R; };
  const pecho = roca('pecho', [0, 1 + L, 27 + b - Math.max(0, L) * 0.3], [14, 10, 11.5], { grande: 1 });
  roca('vientre', [0, 0.4 + L * 0.5, 15 + b * 0.8], [10.5, 7.8, 6.4]);
  for (const s of [-1, 1]) roca('cadera' + s, [s * 6, -0.2 + L * 0.3, 10.5 + b * 0.6], [5.4, 5.6, 4.2]);
  const hombros = [-1, 1].map(s => roca('hombro' + s, [s * 14.4, 0.4 + L * 0.9, 33.6 + b], [7.2, 7.2, 6.6], { grande: 1 }));
  const cabeza = roca('cabeza', [0, 5.6 + L * 1.25, 38.2 + b - Math.max(0, L) * 0.7 - P.cab * 0.6], [7, 6.4, 5.9]);
  roca('mandibula', [0, 7.6 + L * 1.25, 34.2 + b - Math.max(0, L) * 0.7], [5.4, 4.6, 3.1]);
  // las piernas, columnas cortas de dos rocas
  [-1, 1].forEach((s, i) => { const G2 = P.pierna[i]; roca('muslo' + s, [s * 6.4, G2.d * 0.5, 7.2 + G2.l * 0.6], [5.3, 5.3, 5]); roca('pie' + s, [s * 6.7, G2.d + 1.5, 2.7 + G2.l], [5.2, 6.2, 2.8], { pie: 1 }); });
  // los brazos. Dos rocas de brazo, el codo, el antebrazo y el puño, que es lo más grande
  [-1, 1].forEach((s, i) => { const B = P.brazo[i], H = hombros[i].c, A = PR_BRAZO, sv = (v) => [v[0] * s, v[1], v[2]];
    let E = prL3(sv(A.abajo.E), sv(A.arriba.E), B.r), F = prL3(sv(A.abajo.F), sv(A.arriba.F), B.r);
    E = prL3(E, sv(A.golpe.E), B.sl); F = prL3(F, sv(A.golpe.F), B.sl);
    const sw = B.sw * (1 - B.r) * (1 - B.sl); E = [E[0], E[1] + sw * 1.6 + L * 0.6, E[2] + b]; F = [F[0], F[1] + sw * 3.8 + L * 0.4, F[2] + B.fl + b * 0.3];
    const S0 = [H[0] + s * 1.5, H[1], H[2] - 2];
    roca('brazo' + s, prL3(S0, E, 0.55), [5.4, 5.4, 5.6]); roca('ante' + s, prL3(E, F, 0.45), [5.6, 5.6, 5.8]); roca('puno' + s, F, [7, 6.8, 6.2], { puno: s, grande: 1 }); });
  return { rocas, pecho, cabeza, hombros };
}

// ===================== las piezas de dibujo =====================
// Una roca vista. Polígono de siete lados con su azar fijo, tallado en caras como una piedra. Cada cara toma su tono según mire a la luz,
// que viene de arriba a la izquierda, y arriba queda la cara plana más clara. Entre roca y roca, la junta oscura.
// lejos la oscurece un tono (lo que queda al otro lado del cuerpo). pal la paleta. mv la mueve y encoge (al reventar)
function prRocaPinta(c, R, Vw, P, pal, lejos, mv) {
  const pase = P.pase, em = pase === 'emis', nr = pase === 'nor', q = Vw.p(R.c[0], R.c[1], R.c[2]), K = PR15.K;
  let x = q[0], y = q[1], w = Math.sqrt(Math.pow(R.r[0] * Vw.co, 2) + Math.pow(R.r[1] * Vw.si, 2)) * K, h = R.r[2] * K * 1.02;
  if (mv) { x += mv[0]; y += mv[1]; w *= mv[2]; h *= mv[2]; }
  const N = 7, sd = R.id.length * 7.31 + R.id.charCodeAt(0) + R.id.charCodeAt(R.id.length - 1) * 0.37, giro = prH(sd, 99) * 6.2832;
  const V = []; for (let k = 0; k < N; k++) { const a = giro + (k + (prH(sd, k + 50) - 0.5) * 0.5) * 6.2832 / N, f = 0.9 + prH(sd, k) * 0.2; V.push([Math.cos(a) * w * f, Math.sin(a) * h * f]); }
  const at = (p, s, ox, oy) => [x + ox + p[0] * s, y + oy + p[1] * s];
  const poli = (ps) => { c.beginPath(); ps.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const base = V.map(p => at(p, 1, 0, 0));
  if (em) { c.fillStyle = '#000000'; poli(base); c.fill(); return { x, y, w, h, pts: base }; }
  const T = pal.R, sh = lejos ? 1 : 0, ton = (i) => prTinte(T[prCl(i - sh, 0, 4)], P);
  // la junta
  c.fillStyle = nr ? prNor(0.5, -0.5) : ton(0); poli(base); c.fill();
  // las caras. Van del borde a la cumbre, que queda arriba a la izquierda del centro
  const cx = x - w * 0.2, cy = y - h * 0.26, sc = 0.93;
  for (let k = 0; k < N; k++) { const p0 = at(V[k], sc, -w * 0.02, -h * 0.03), p1 = at(V[(k + 1) % N], sc, -w * 0.02, -h * 0.03), mx = (V[k][0] + V[(k + 1) % N][0]) / 2, my = (V[k][1] + V[(k + 1) % N][1]) / 2, l = Math.hypot(mx / Math.max(1, w), my / Math.max(1, h)) || 1,
      ux = mx / Math.max(1, w) / l, uy = my / Math.max(1, h) / l, L = -(ux * 0.62 + uy * 0.78);
    c.fillStyle = nr ? prNor(ux * 0.7, -uy * 0.7) : ton(L > 0.55 ? 3 : L > 0.05 ? 2 : L > -0.55 ? 1 : 1);
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.closePath(); c.fill(); }
  // la cara de arriba, plana y clara, y el filo de luz
  const top = V.map(p => at(p, 0.42, -w * 0.2, -h * 0.27)); c.fillStyle = nr ? prNor(-0.2, 0.3) : ton(3); poli(top); c.fill();
  if (!nr && w > 3) { c.fillStyle = ton(4); const k0 = V.reduce((b, p, i) => (p[0] * 0.6 + p[1] * 0.8 < V[b][0] * 0.6 + V[b][1] * 0.8 ? i : b), 0), e0 = at(V[k0], 0.9, 0, 0), e1 = at(V[(k0 + 1) % N], 0.9, 0, 0); c.strokeStyle = ton(4); c.lineWidth = 1; c.beginPath(); c.moveTo(e0[0], e0[1]); c.lineTo(e1[0], e1[1]); c.stroke(); }
  // una grieta oscura que da piedra a las rocas grandes
  if (R.grande && w > 5 && !lejos && !nr) { const a0 = prH(sd, 40) * 6.2832; c.strokeStyle = ton(0); c.lineWidth = 1; c.beginPath(); c.moveTo(x + Math.cos(a0) * w * 0.12, y + Math.sin(a0) * h * 0.12); c.lineTo(x + Math.cos(a0 + 0.5) * w * 0.5, y + Math.sin(a0 + 0.5) * h * 0.48); c.lineTo(x + Math.cos(a0 + 0.2) * w * 0.8, y + Math.sin(a0 + 0.2) * h * 0.78); c.stroke(); }
  return { x, y, w, h, pts: base };
}
// El color con los tintes del estado. Nace al rojo blanco, el destello del golpe, el violeta de la W y el gris del neutrón que deja la captura
function prTinte(col, P) { let q = col; if (P.gris > 0) q = prMez(q, prMez(BIBLIA.nucleon.n, '#1a1c2a', 0.25 + 0.6 * (1 - kitRGB(col)[0] / 255)), 0.85 * P.gris);
  if (P.molten > 0) q = prMez(q, P.molten > 0.6 ? '#fff0b0' : '#ffb040', Math.min(1, P.molten * 1.1)); if (P.flash > 0) q = prMez(q, '#fff0d0', 0.5 * P.flash); if (P.w > 0) q = prMez(q, BIBLIA.debil, 0.45 * P.w); return q; }
// La luz de las vetas y de lo que brilla. En emisión es blanco, en normales plano
const prLuz = (P, col) => P.pase === 'emis' ? '#ffffff' : P.pase === 'nor' ? PR_PLANA : prTinte(col, Object.assign({}, P, { gris: P.gris * 0.6 }));
// Una línea por la superficie de una roca, solo donde da a la cámara
function prLineaSup(c, R, pts, Vw, P, col, ancho, mv) {
  let pen = false; c.strokeStyle = col; c.lineWidth = ancho; c.lineCap = 'round'; c.beginPath();
  for (let i = 0; i < pts.length; i++) { const s = prSup(R, pts[i][0], pts[i][1]), ve = prVe(Vw, s.n); if (ve < 0.08) { pen = false; continue; } const p = Vw.p(s.q[0], s.q[1], s.q[2]), x = p[0] + (mv ? mv[0] : 0), y = p[1] + (mv ? mv[1] : 0);
    pen ? c.lineTo(x, y) : c.moveTo(x, y); pen = true; }
  c.stroke(); c.lineCap = 'butt';
}
// Las vetas del pecho. Laten con los quarks. En la vista de lado y de espaldas son lo que más brilla
function prVetas(c, R, Vw, P, pal, mv) {
  const k = prCl(0.35 + 0.65 * P.glow + P.grieta, 0, 1.6), col = prLuz(P, k > 1 ? pal.V[3] : prMez(pal.V[1], pal.V[2], k)), oscuro = P.pase === 'color' ? prTinte(pal.V[0], P) : null;
  for (const v of PR_VETAS) { if (oscuro) prLineaSup(c, R, v, Vw, P, oscuro, 2.6, mv); prLineaSup(c, R, v, Vw, P, col, 1.3, mv); }
  if (P.grieta > 0) for (const v of PR_VETAS) prLineaSup(c, R, v.map(q => [q[0] * 1.1 + 0.05, q[1] * 1.2]), Vw, P, prLuz(P, pal.V[3]), 1.2, mv);
}
// Las posiciones de los tres quarks dentro de la ventana, en unidades de la ventana (de -1 a 1). No paran quietos.
// Giran despacio en Y y tiemblan con frecuencias que no se repiten. ag es cuánto se agitan
function prQuarks(t, ag) {
  const out = [], gi = t * 0.7;
  for (let i = 0; i < 3; i++) { const a = -1.5708 + i * 2.0944 + gi + 0.35 * Math.sin(t * (3.1 + i * 0.7) + i), r = 0.5 + 0.12 * Math.sin(t * (5.3 + i * 1.3) + i * 2) * ag;
    out.push([Math.cos(a) * r + 0.16 * ag * Math.sin(t * (11.3 + i * 2.9) + i * 1.7), Math.sin(a) * r * 0.9 + 0.18 * ag * Math.sin(t * (13.7 + i * 3.3) + i * 0.9)]); }
  return out;
}
// La ventana del pecho con sus tres quarks atados en Y. Va sobre la roca del pecho, así de tres cuartos se ve de lado y de espaldas no se ve.
// La cuerda va en Y porque entre tres quarks el campo del gluon hace una Y (QCD en el retículo). Puntos del mar de quarks y gluones parpadean dentro
function prVentana(c, R, Vw, P, pal, mv) {
  const W = PR_VENT, cen = prSup(R, W.f, W.g), ve = prVe(Vw, cen.n); if (ve < 0.12) return null;
  const em = P.pase === 'emis', nr = P.pase === 'nor', t = P.t, sx = mv ? mv[0] : 0, sy = mv ? mv[1] : 0;
  // los límites que se ven, para que la ventana no se doble detrás del pecho
  let f0 = W.f - W.w, f1 = W.f + W.w; for (let i = 0; i < 40; i++) { if (prVe(Vw, prSup(R, f0, W.g).n) < 0.1) f0 += 0.03; if (prVe(Vw, prSup(R, f1, W.g).n) < 0.1) f1 -= 0.03; }
  if (f1 - f0 < 0.15) return null;
  const fc = (f0 + f1) / 2, fw = (f1 - f0) / 2, at = (qx, qy) => { const s = prSup(R, fc + qx * fw, W.g + qy * W.h); const p = Vw.p(s.q[0], s.q[1], s.q[2]); return [p[0] + sx, p[1] + sy]; };
  const borde = (k) => { const o = []; for (let i = 0; i < 16; i++) { const a = i * 6.2832 / 16; o.push(at(Math.cos(a) * k, Math.sin(a) * k)); } return o; };
  const poli = (ps) => { c.beginPath(); ps.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  // el canto de piedra de la ventana, claro arriba a la izquierda y oscuro abajo a la derecha
  if (!em) { c.fillStyle = nr ? prNor(-0.3, 0.4) : prTinte(pal.R[4], P); poli(borde(1.12)); c.fill(); c.fillStyle = nr ? prNor(0.4, -0.4) : prTinte(pal.R[0], P); c.save(); poli(borde(1.12)); c.clip(); poli(borde(1.12).map(p => [p[0] + 1.2, p[1] + 1.3])); c.fill(); c.restore(); }
  // el hueco, caliente por dentro
  const k = 0.6 + 0.4 * P.glow;
  c.fillStyle = em ? '#ffffff' : nr ? PR_PLANA : prTinte(pal.hueco[0], P); poli(borde(1)); c.fill();
  if (!nr) { c.fillStyle = em ? '#ffffff' : prTinte(prMez(pal.hueco[1], pal.hueco[2], k), P); poli(borde(0.72)); c.fill(); }
  c.save(); poli(borde(1)); c.clip();
  // el mar. Pares de quarks y gluones que salen y se van. Cada punto vive un instante
  if (!nr) for (let i = 0; i < 7; i++) { const s = Math.floor(t * 9 + i * 0.37), hx = prH(s, i) * 1.8 - 0.9, hy = prH(s, i + 9) * 1.6 - 0.8, p = at(hx, hy), cs = [BIBLIA.color.R, BIBLIA.color.G, BIBLIA.color.B, BIBLIA.color.C, BIBLIA.color.M, BIBLIA.color.Y, BIBLIA.fuerza.gluon];
    if (prH(s, i + 20) < 0.25 + 0.5 * P.ag) { c.fillStyle = em ? '#ffffff' : cs[Math.floor(prH(s, i + 30) * 7)]; c.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1); } }
  // la Y de la cuerda y los tres quarks
  const Q = prQuarks(t, P.ag), cols = kitColoresQuarks(PR15.quarks), qp = Q.map(q => at(q[0], q[1])), j = at((Q[0][0] + Q[1][0] + Q[2][0]) / 3, (Q[0][1] + Q[1][1] + Q[2][1]) / 3);
  const gl = em ? '#ffffff' : nr ? PR_PLANA : prMez(BIBLIA.fuerza.gluon, '#ffffff', 0.2 + 0.3 * P.ag * P.glow);
  c.strokeStyle = gl; c.lineWidth = 1.2;
  for (let i = 0; i < 3; i++) { const a = j, b = qp[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, amp = 0.35 + 0.8 * P.ag;
    c.beginPath(); for (let s = 0; s <= 6; s++) { const u = s / 6, o = Math.sin(u * Math.PI) * Math.sin(u * 8 - t * 22 + i * 2) * amp; const x = a[0] + (b[0] - a[0]) * u + nx * o, y = a[1] + (b[1] - a[1]) * u + ny * o; s ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  if (!nr) { c.fillStyle = em ? '#ffffff' : prMez(BIBLIA.fuerza.gluon, '#ffffff', 0.6); c.fillRect(Math.round(j[0]), Math.round(j[1]), 1, 1); }
  const r = ve > 0.45 ? 2.4 : 1.8;
  for (let i = 0; i < 3; i++) { const p = qp[i]; if (em) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(p[0], p[1], r, 0, 6.2832); c.fill(); } else if (nr) { c.fillStyle = prNor(-0.3, 0.4); c.beginPath(); c.arc(p[0], p[1], r, 0, 6.2832); c.fill(); }
    else kitNucleo(c, p[0], p[1], r, { col: P.w > 0 ? prMez(cols[i].col, BIBLIA.debil, 0.35 * P.w) : cols[i].col, anti: false, sabor: null }); }
  c.restore();
  return { x: (at(0, 0)[0]), y: at(0, 0)[1], ve };
}
// Los ojos y la boca, en la roca de la cabeza y en la mandíbula. Brillan como las vetas. Solo los que dan a la cámara
function prCara(c, Rc, Rm, Vw, P, pal, mv) {
  const em = P.pase === 'emis', nr = P.pase === 'nor', t = P.t, sx = mv ? mv[0] : 0, sy = mv ? mv[1] : 0, O = pal.ojo, o = P.ojo;
  const pon = (s) => { const S = prSup(Rc, s * 0.5, 0.1), ve = prVe(Vw, S.n); if (ve < 0.2) return; const p = Vw.p(S.q[0], S.q[1], S.q[2]), x = Math.round(p[0] + sx - 1), y = Math.round(p[1] + sy - 1), w = ve < 0.3 ? 1 : 2;      // ojos de 2 en casi todas las vistas, que se lean en la carta pequeña
    if (nr) { c.fillStyle = PR_PLANA; c.fillRect(x, y, w, 2); return; }
    if (!em) { c.fillStyle = prTinte(pal.R[0], P); c.fillRect(x - 1, y - 2, w + 2, 5); }      // la cuenca, honda bajo la ceja
    const cerr = o === 'muere' || o === 'cierra', semi = o === 'duele' || o === 'enfado';
    if (cerr) { c.fillStyle = em ? '#000000' : prTinte(O[0], P); c.fillRect(x, y + 1, w, 1); return; }
    if (o === 'mareo') { const kk = Math.floor(t * 10 + (s > 0 ? 2 : 0)) % 4; c.fillStyle = em ? '#ffffff' : O[1]; c.fillRect(x + (kk % 2) * (w - 1), y + (kk >> 1), 1, 1); return; }
    c.fillStyle = em ? '#ffffff' : prTinte(O[1], P); c.fillRect(x, y + (semi ? 1 : 0), w, semi ? 1 : 2);
    if (!semi && !em) { c.fillStyle = O[2]; c.fillRect(x + (w > 1 && s > 0 ? 1 : 0), y, 1, 1); if (w > 1) c.fillRect(x + (s > 0 ? 0 : 1), y + 1, 1, 1); }      // brillo en diagonal, el ojo se enciende
    if (o === 'sorpresa') { c.fillStyle = em ? '#ffffff' : O[1]; c.fillRect(x, y - 1, w, 1); }
    if (o === 'enfado' && !em) { c.fillStyle = prTinte(pal.R[0], P); c.fillRect(x - 1, y - 1 + (s < 0 ? 0 : 1), 2, 1); c.fillRect(x + w - 1, y - 1 + (s < 0 ? 1 : 0), 2, 1); } };
  pon(-1); pon(1);
  // la ceja de piedra, encima de los ojos
  if (!em) { const a = prSup(Rc, -0.75, 0.42), b = prSup(Rc, 0.75, 0.42), m = prSup(Rc, 0, 0.52); if (prVe(Vw, m.n) > 0.15) prLineaSup(c, Rc, [[-0.75, 0.42], [-0.2, 0.5], [0.2, 0.5], [0.75, 0.42]], Vw, P, nr ? prNor(0, 0.6) : prTinte(pal.R[3], P), 1.4, mv); }
  // la boca. Una raja oscura, o abierta y encendida cuando ruge antes del golpe
  const M = prSup(Rm, 0, 0.25), vm = prVe(Vw, M.n); if (vm < 0.25) return;
  const p = Vw.p(M.q[0], M.q[1], M.q[2]), x = Math.round(p[0] + sx), y = Math.round(p[1] + sy), w = vm > 0.6 ? 4 : 2;
  if (nr) { c.fillStyle = PR_PLANA; c.fillRect(x - (w >> 1), y, w, P.boca ? 2 : 1); return; }
  if (P.boca) { c.fillStyle = em ? '#000000' : prTinte(pal.R[0], P); c.fillRect(x - (w >> 1) - 1, y - 1, w + 2, 4); c.fillStyle = em ? '#ffffff' : prTinte(pal.V[2], P); c.fillRect(x - (w >> 1), y, w, 2); }
  else if (!em) { c.fillStyle = prTinte(pal.R[0], P); c.fillRect(x - (w >> 1), y, w, 1); }
}
// Una púa del lomo, una pirámide de base cuadrada con su punta. Se pinta la cara de la luz y la de la sombra
function prPua(c, U, Vw, P, pal, mv) {
  const em = P.pase === 'emis', nr = P.pase === 'nor', sx = mv ? mv[0] : 0, sy = mv ? mv[1] : 0, B = [U[0], U[1], U[2]], T = [U[3], U[4], U[5]], r = 2;
  const pr = (q) => { const p = Vw.p(q[0], q[1], q[2]); return [p[0] + sx, p[1] + sy]; };
  const base = [[B[0] - r, B[1], B[2]], [B[0], B[1] + r, B[2]], [B[0] + r, B[1], B[2]], [B[0], B[1] - r, B[2]]].map(pr), tip = pr(T);
  const todos = base.concat([tip]); let hull = [], ini = 0; for (let i = 1; i < todos.length; i++) if (todos[i][0] < todos[ini][0]) ini = i;      // el contorno de la púa vista, envolvente de cinco puntos
  let p = ini; for (let n = 0; n < 6; n++) { hull.push(todos[p]); let q = (p + 1) % todos.length; for (let i = 0; i < todos.length; i++) { const cr = (todos[q][0] - todos[p][0]) * (todos[i][1] - todos[p][1]) - (todos[q][1] - todos[p][1]) * (todos[i][0] - todos[p][0]); if (cr < 0) q = i; } p = q; if (p === ini) break; }
  const poli = (ps) => { c.beginPath(); ps.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };
  if (em) { c.fillStyle = '#000000'; poli(hull); c.fill(); return; }
  c.fillStyle = nr ? prNor(0.5, 0.1) : prTinte(pal.P[0], P); poli(hull); c.fill();
  const cx = base.reduce((s, q) => s + q[0], 0) / 4, cy = base.reduce((s, q) => s + q[1], 0) / 4;
  c.fillStyle = nr ? prNor(-0.5, 0.4) : prTinte(pal.P[2], P); c.beginPath(); c.moveTo(tip[0], tip[1]); c.lineTo(cx - 1.6, cy); c.lineTo(cx, cy + 0.5); c.closePath(); c.fill();
}

// ===================== el cuerpo entero =====================
function protonCuerpo(c, P, pal) {
  const Vw = prVista(P.vista), Sk = prEsqueleto(P), em = P.pase === 'emis', nr = P.pase === 'nor', t = P.t, B = P.burst;
  const tm = P.tiemb ? Math.round(Math.sin(t * 61) * P.tiemb) : 0;
  c.save(); c.translate(P.ox + tm, P.oy); c.translate(0, -20); c.rotate(P.rot); c.translate(0, 20); c.scale(P.sx, P.sy);
  // al reventar cada roca sale volando desde el centro del pecho, cae y se encoge
  const cen = Vw.p(Sk.pecho.c[0], Sk.pecho.c[1], Sk.pecho.c[2]);
  const vuela = (q, i) => { if (!B) return null; const dx = q[0] - cen[0], dy = q[1] - cen[1], l = Math.hypot(dx, dy) || 1, r = 4 + (i % 4) * 2.5;
    return [dx / l * (r + 11 * B) * (0.6 + 0.4 * prH(i, 3)), (dy > 0 ? 0.3 : 1) * dy / l * (r + 7 * B) - 8 * B + 20 * B * B, Math.max(0.12, 1 - 0.75 * B)]; };
  const piezas = [];
  Sk.rocas.forEach((R, i) => { const q = Vw.p(R.c[0], R.c[1], R.c[2]); piezas.push({ z: q[2] + (R.pie ? -0.5 : 0), f: () => {
    const mv = vuela(q, i), lejos = q[2] < -6 && !R.grande ? 1 : q[2] < -9 ? 1 : 0; prRocaPinta(c, R, Vw, P, pal, lejos, mv);
    if (R.id === 'pecho') { if (B < 0.3) { prVetas(c, R, Vw, P, pal, mv); prVentana(c, R, Vw, P, pal, mv); } }
    if (R.id.startsWith('hombro') && B < 0.3) { const sg = R.c[0] > 0 ? 1 : -1, v = [[-0.3 * sg, 0.15], [0.25 * sg, 0.38], [0.7 * sg, 0.2]], col = prLuz(P, prMez(pal.V[1], pal.V[2], prCl(0.35 + 0.65 * P.glow + P.grieta, 0, 1))); if (P.pase === 'color') prLineaSup(c, R, v, Vw, P, prTinte(pal.V[0], P), 2.4, mv); prLineaSup(c, R, v, Vw, P, col, 1.2, mv); }
    if (R.id === 'cabeza') prCara(c, R, Sk.rocas.find(x => x.id === 'mandibula'), Vw, P, pal, mv);
    if (R.puno && !em) { const g = [[[-0.3, 0.1], [-0.25, 0.55]], [[0.05, 0.1], [0.05, 0.6]], [[0.38, 0.1], [0.32, 0.55]]]; for (const l of g) prLineaSup(c, R, l, Vw, P, nr ? prNor(0.3, -0.3) : prTinte(pal.R[0], P), 1, mv); }      // los surcos de los nudillos
  } }); });
  PR_PUAS.forEach((U, i) => { const q = Vw.p(U[0], U[1] + P.lean, U[2] + P.bob); piezas.push({ z: q[2], f: () => prPua(c, [U[0], U[1] + P.lean, U[2] + P.bob, U[3], U[4] + P.lean, U[5] + P.bob], Vw, P, pal, vuela(q, i + 30)) }); });
  piezas.sort((a, b) => a.z - b.z); for (const q of piezas) q.f();
  // al reventar quedan los tres quarks atados en Y, solos y encendidos, donde estaba el pecho
  if (B > 0.25) { const k = prCl((B - 0.25) / 0.3, 0, 1), Q = prQuarks(t, 1), cols = kitColoresQuarks(PR15.quarks), cx = cen[0], cy = cen[1] - 2, s = 6 + 4 * k, qp = Q.map(q => [cx + q[0] * s, cy + q[1] * s]), j = [(qp[0][0] + qp[1][0] + qp[2][0]) / 3, (qp[0][1] + qp[1][1] + qp[2][1]) / 3];
    c.strokeStyle = em ? '#ffffff' : nr ? PR_PLANA : prMez(BIBLIA.fuerza.gluon, '#ffffff', 0.4); c.lineWidth = 1.6; for (let i = 0; i < 3; i++) { const q = qp[i], L = Math.hypot(q[0] - j[0], q[1] - j[1]) || 1, nx = -(q[1] - j[1]) / L, ny = (q[0] - j[0]) / L; c.beginPath(); for (let u = 0; u <= 6; u++) { const v = u / 6, o = Math.sin(v * Math.PI) * Math.sin(v * 8 - t * 24 + i * 2) * 1.1, x = j[0] + (q[0] - j[0]) * v + nx * o, y = j[1] + (q[1] - j[1]) * v + ny * o; u ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    for (let i = 0; i < 3; i++) { if (em || nr) { c.fillStyle = em ? '#ffffff' : prNor(-0.3, 0.4); c.beginPath(); c.arc(qp[i][0], qp[i][1], 2.9, 0, 6.2832); c.fill(); } else kitNucleo(c, qp[i][0], qp[i][1], 2.9, { col: cols[i].col, anti: false, sabor: null }); } }
  // el electrón que entra en la captura (la W lo junta con el protón). Una bola de luz cian que llega al pecho
  if (P.elec >= 0 && P.elec < 1 && !nr) { const W = PR_VENT, s = prSup(Sk.pecho, W.f, W.g), p = Vw.p(s.q[0], s.q[1], s.q[2]), u = prSuave(P.elec), x = prLerp(34, p[0], u), y = prLerp(-30, p[1], u) - Math.sin(u * Math.PI) * 6;
    c.fillStyle = em ? '#ffffff' : BIBLIA.lepton.e; c.beginPath(); c.arc(x, y, 2.4, 0, 6.2832); c.fill(); if (!em) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(x - 1), Math.round(y - 1), 1, 1); } }
  // el polvo del golpe, piedras pequeñas que saltan delante de los puños
  if (P.debris > 0 && P.debris < 1 && !nr) { const u = P.debris; for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, a = prH(i, 5) * 2.2 + 0.4, v = 10 + prH(i, 6) * 14, q = Vw.p(s * (6 + prH(i, 7) * 6), 11, 1), x = q[0] + Math.cos(a) * v * u * s, y = q[1] - Math.sin(a) * v * u * 1.4 + 26 * u * u;
    c.fillStyle = em ? '#000000' : prTinte(i % 3 ? pal.R[2] : pal.R[4], P); c.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 1, i % 3 ? 2 : 1); } }
  c.restore();
}
// Lo que llama el kit. Ondula las filas cuando una fuerza lo atraviesa
function protonPinta(c, e, te, caja, o) {
  const P = protonParams(e, te, o), pal = prPal(o);
  if (!P.ripple) { protonCuerpo(c, P, pal); return; }
  const T = c.getTransform(), W = c.canvas.width, H = c.canvas.height, tmp = typeof document !== 'undefined' ? (PR15.tmp = PR15.tmp || document.createElement('canvas')) : null; if (!tmp) { protonCuerpo(c, P, pal); return; }
  tmp.width = W; tmp.height = H; const q = tmp.getContext('2d'); q.setTransform(T); q.imageSmoothingEnabled = false; protonCuerpo(q, P, pal);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H; y++) { const dx = Math.round(Math.sin(y * 0.5 - P.t * 32) * P.ripple); c.drawImage(tmp, 0, y, W, 1, dx, y, W, 1); } c.restore();
}
function protonParams(e, te, o) { const P = prParams(e, te, o.u, o), X = o.extra || {}; P.pase = X.pase || (X.extra && X.extra.pase) || 'color'; return P; }
// Dónde cae la ventana del pecho en cada vista y cuánto se ve, para la luz que pinta la sala. Texeles desde el pie, sin espejo
const PR_VV = {};
function protonVentVista(V) { if (PR_VV[V]) return PR_VV[V]; const P = prParams('avanza', 0, 0, { vista: V }), Sk = prEsqueleto(P), Vw = prVista(V), s = prSup(Sk.pecho, PR_VENT.f, PR_VENT.g), p = Vw.p(s.q[0], s.q[1], s.q[2]);
  return (PR_VV[V] = { x: p[0], y: p[1], ve: Math.max(0, prVe(Vw, s.n)) }); }

// ===================== las ocho direcciones en la sala =====================
// Cinco vistas dibujadas con protonPinta y horneadas con juego/ente_vistas.mjs. Las otras tres en espejo. Por vista, quieto 4 (respira y los quarks se mueven),
// andar 8, golpe 8 (cuatro de aviso con los puños arriba, el impacto, el polvo y dos de vuelta), cortado 3 y rotura 2 (las vetas se abren antes de caer).
// El daño recibido es por código (tinte y aplastado de m9Spr). Nombres pr15_v<vista>_<estado><i>, como pr15_v135_m3.
const PR_VISTAS = { pre: 'pr15', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 4, m: 8, a: 8, c: 3, r: 2 },
  hornea(v, st, i) {
    if (st === 'q') return { e: 'pose', te: i * 0.4 };
    if (st === 'm') return { e: 'avanza', te: i / 8 * PR_ANDA };
    if (st === 'a') return i < 4 ? { e: 'avisa', te: [0.12, 0.28, 0.44, 0.57][i] } : { e: 'ataca', te: [0.035, 0.12, 0.36, 0.52][i - 4] };
    if (st === 'c') return { e: 'cortado', te: 0.05 + i * 0.22 };
    if (st === 'r') return { e: 'muere', te: [0.12, 0.28][i] };
    return null; } };

// ===================== la ficha =====================
const PROTON_FICHA = {
  familia: 'bariones', papel: 'normal', nivel: 2,
  n: 'Proton Golem', real: 'Proton', simbolo: 'p',
  carga: 1, masaMeV: 938.27208943, vidaS: Infinity, quarks: PR15.quarks, sabor: null,
  clase: 'mediano', anti: false, gemelo: null, monstruo: 'proton', vistas: PR_VISTAS,
  vitrina: {
    pinta: protonPinta,
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: PR_DUR,
  },
  pruebas: {
    foton: { efecto: 'poco', linea: 'Less than half damage. It has electric charge, but it is heavy, so the Photon moves it very little.' },
    gluon: { efecto: 'doble', linea: 'Double damage. The Gluon pulls on the strings that tie its three quarks.' },
    w: { efecto: 'transforma', linea: 'With an electron beside it, the W fuses them. Out come a neutron and a neutrino.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: [], estableTxt: 'Stable. No proton has ever been seen to decay. If it ever does, it lasts at least 10³⁴ years, far longer than the age of the universe.',
  ficha: {
    lema: 'Almost all of its mass comes from energy inside it.',
    que: 'Two up quarks and one down quark, tied by gluons. Every atom has protons at its heart.',
    dato: 'Its three quarks make only about 1 % of its mass. The rest is the energy of the quarks and gluons moving inside it.',
    masaComp: '1836 electrons',
    beat: { foton: 'Weak', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE p 19. NIGHT 2. HALL B.',
      vis: 'Golems of orange stone walked out of the beam pipe. In each chest, three coloured lights would not keep still.',
      varela: 'Proton. It weighs 1836 times an electron. No experiment has ever seen one decay. If it does decay, it lasts more than 10³⁴ years on average. Its three quarks make about one percent of its mass. The rest is the energy of the quarks and gluons moving inside.',
      souto: 'Golems. They are slow and plant their feet before they punch. Hit them with the Gluon before the yellow ring fills. If three line up, step away from the line.',
      tu: (st) => (st.medidos || 0) + ' protons measured. ' + (st.cambiados ? 'The W joined ' + st.cambiados + ' to an electron. Each walked on as a neutron.' : 'The W alone does nothing. It needs an electron beside it.'),
      frag: { n: 19, arco: 1, noche: 2, sala: 'B', txt: 'The mug on the console shook before every golem came out. Nothing else on the desk moved. Souto says the floor hums when the magnets ramp. The magnets were not ramping.' },
    },
    physics: [
      ['What it is', 'Two up quarks and one down, held by the strong force. Charge plus one. It weighs as much as 1836 electrons.'],
      ['Where the mass comes from', 'Its three quarks are only one percent of it. The rest is the energy of the quarks and gluons moving inside.'],
    ],
    hall: [
      ['In the hall', 'Golems walk straight at you and stop two and a half metres away. A window in the chest shows three quarks that never keep still.'],
      ['How to fight it', 'It raises both fists and a yellow ring fills on the floor. Step out before it fills. The Gluon does double damage and cuts the punch.'],
    ],
    history: { fecha: '1919', quien: 'Ernest Rutherford', donde: 'Manchester', imagen: 'Alpha particles, the cores of helium atoms, knock hydrogen cores out of nitrogen.',
      txt: ['In 1919 Ernest Rutherford fired alpha particles into nitrogen in Manchester and knocked out hydrogen nuclei. He had found a piece of every nucleus, and in 1920 he called it the proton.',
        'In 1968 electrons fired at protons at SLAC bounced back from hard points inside. They were quarks. Friedman, Kendall and Taylor won the 1990 Nobel Prize.'] },
    rigour: {
      real: ['Its mass, its charge and its three quarks, two up and one down.', 'Its quarks never stop moving. That motion and the energy of the gluons that hold them make 99 percent of its mass.', 'Between three quarks the strong force field takes a Y shape, as computer simulations of the strong force show.'],
      game: ['A free proton and a free electron cannot make a neutron. The neutron is a little too heavy.', 'Protons do not walk, punch or line up in threes. Nobody can see inside one.', 'No machine keeps what it measures. GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), physical constants.","Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), quarks.", "E. Rutherford, Philosophical Magazine 37, 581 (1919).",
    "Nobel Prize in Physics 1990, Jerome I. Friedman, Henry W. Kendall and Richard E. Taylor, nobelprize.org.","T. T. Takahashi, H. Matsufuru, Y. Nemoto and H. Suganuma, Physical Review Letters 86, 18 (2001).","Super-Kamiokande Collaboration, Physical Review D 102, 112011 (2020)."],
};
ente2('proton', PROTON_FICHA);

// ===================== en la sala =====================
// Tipo m9 desde este archivo. Sin este archivo (bots.sh) el gólem de siempre sigue en juego.js. Misma tabla Fotón 0,45, Gluon 2, W 1,
// mismos hp, radio, velocidad y golpe. q 3 hace que, roto a golpes, deje sus tres quarks atados como todo hadrón (la ruta de mata de juego.js).
if (typeof m9Tipo === 'function') m9Tipo('proton', { hp: PR15.hp, r: PR15.r, vel: PR15.vel, rs: [24, 8], q: 3, alto: PR15.alto, an: 8, at: 8, dur: PR15.golpe.dur, cd: [1.8, 2.8] }, [0.45, 2, 1]);
const prF = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : 'proton_q';
// Lo común de todos los gólems de la partida. El ritmo de los golpes y la cadena de tres, una vez por nivel
const prS = () => { if (!G.pr15 || G.pr15.g !== G) G.pr15 = { g: G, sig: 0, cadNiv: -1, cad: null, tPaso: -1, tMira: 0, llama: false, niv: G.niv }; if (G.pr15.niv !== G.niv) { G.pr15.niv = G.niv; G.pr15.llama = false; } return G.pr15; };
const prAtacando = () => G.mon.reduce((n, o) => n + (o.t === 'proton' && o.est === 'ataca' && !o.muerto ? 1 : 0), 0);
function prEmpieza(m) { m.est = 'ataca'; m.q = 0; m.hecho = false; m.fijo = false; m.prAt = true; SON.carga && SON.carga(PR15.golpe.dur * 0.5, m.x, m.y); }
// El golpe al suelo. Las mismas cifras y los mismos efectos que el gólem de siempre. En la cadena solo pega un aro
function prGolpe(m, dt, d) {
  const GP = PR15.golpe, J = G.J, S = prS(); m.q += dt / GP.dur;
  if (!m.hecho && m.q >= GP.golpe) { m.hecho = true; SON.golpe && SON.golpe(m.x, m.y); const da = Math.hypot(J.x - m.x, J.y - m.y) < GP.R; tiembla(da ? 3 : 1);
    if (da && !(m.cad && S.cad && S.cad.dado)) { G.parada = Math.max(G.parada, 0.04); if (danaJugador(GP.dano, m.x, m.y, AMAR, 'proton') && m.cad && S.cad) S.cad.dado = true; }
    efecto({ k: 'anilloE', x: m.x, y: m.y, dur: 0.45, r: GP.R }); efecto({ k: 'luz', x: m.x, y: m.y, z: 0.3, dur: 0.4, col: m.anti ? [0.5, 0.85, 1] : AMAR, r: 60, fz: 2.4, lf: 1.0 });
    const p = pies(m.x, m.y); chispas(p[0], p[1] - 6, 26, [1, 1, 0.9], m.anti ? [0.5, 0.85, 1] : AMAR, 60, 230, -Math.PI / 2, Math.PI, 260, 0.4);
    G.calcos.push({ f: 'grieta_' + Math.floor(azar() * 4), x: m.x, y: m.y, t0: G.t - 9, frio: true }); if (G.calcos.length > 30) G.calcos.shift(); }      // el suelo se raja donde pega
  if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.prAt = false; m.cd = ent(TIPOS.proton.cd[0], TIPOS.proton.cd[1]); if (m.cad) m.cad.hecho = true; }
}
// El antiprotón busca la materia. Lo de siempre de juego.js, ahora aquí. Si te toca se aniquila contigo. Si hay un protón cerca va a por él y lo arrastra
function prAnti(m, dt, d) {
  const T = TIPOS.proton;
  if (d < T.r + 0.55) { m.muerto = true; const an = azar() * 6.283; G.gammas.push({ x: m.x, y: m.y, nx: Math.cos(an), ny: Math.sin(an), t0: G.t }); efecto({ k: 'aniq', x: m.x, y: m.y, z: 0.8, dur: 0.5, r: 1.2 }); SON.gamma && SON.gamma(m.x, m.y); danaJugador(22, m.x, m.y, BLANCO, 'aniquilación'); return true; }      // el físico también es materia
  let bd = 2.2, par = null; for (const o of G.mon) { if (o.muerto || o.anti || o.t !== m.t || o.est === 'nace' || o.sale) continue; const dd = Math.hypot(o.x - m.x, o.y - m.y); if (dd < bd) { bd = dd; par = o; } }
  m.par = par ? par.id : 0; if (!par) return false;
  if (bd < T.r * 2 + 0.25) { aniquila(m, par); return true; }
  const k = T.vel * 1.7 / bd, vx = (par.x - m.x) * k, vy = (par.y - m.y) * k; par.x += (m.x - par.x) / bd * 1.2 * dt; par.y += (m.y - par.y) / bd * 1.2 * dt;
  m.x += vx * dt; m.y += vy * dt; m.dist = (m.dist || 0) + Math.hypot(vx, vy) * dt; m.anda = true; return true;
}
// La captura electrónica. La W junta el protón con el electrón más cercano y salen un neutrón y un neutrino. Lo de siempre de juego.js
function prCaptura(m) {
  const e = pareja(m); if (!e) return false; const pr = m;
  const p = pies(m.x, m.y, (m.z || 0) + 0.8); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 5, r1: 36, dur: 0.4, col: VIOL, gr: 2 }); chispas(p[0], p[1], 12, BLANCO, VIOL, 30, 120, 0, Math.PI, 0, 0.35); G.cambios++;
  G.cambiados[clave(m)] = (G.cambiados[clave(m)] || 0) + 1;
  const x = (pr.x * 2 + e.x) / 3, y = (pr.y * 2 + e.y) / 3; e.muerto = true; mide(clave(e)); G.capturas = (G.capturas || 0) + 1;
  efecto({ k: 'captura', x0: e.x, y0: e.y, x1: pr.x, y1: pr.y, dur: 0.2 }); pr.t = 'neutron'; pr.hp = TIPOS.neutron.hp * pr.hp / TIPOS.proton.hp; pr.x = x; pr.y = y; pr.capt = true; pr.reloj = vidaDe('neutron'); pr.est = 'vive'; pr.q = 0; pr.atur = 0.8; pr.cd = ent(2, 3); pr.prAt = false; pr.cad = null; marcaW(pr);
  const nu = engendra('neutrino', x, y); nu.sabor = 'e'; nu.anti = !!pr.anti; nu.sale = true; nu.est = 'vive'; G.vistos.neutrino = (G.vistos.neutrino || 0) + 1;
  evento(2, 'chispa'); texto(x, y + 1.6, pr.anti ? 'positron capture' : 'electron capture', VIOL); SON.captura && SON.captura(x, y); return true;
}
// ===================== el momento épico. La cadena de tres =====================
// Tres gólems se ponen en fila junto a ti y golpean uno tras otro, con los aros solapados. La fila pasa por donde estabas. Por un lado quedan
// dos metros hasta salir y por el otro cinco. Una vez por nivel como mucho, con la sala tranquila. No sale con jefe, élite ni otro momento épico.
function prCadenaVale(S) {
  if ((G.niv || 0) < 2 || S.cadNiv === G.niv || (G.calma > 0) || (G.oleada || 0) < PR15.cad.ola || G.t < PR15.cad.t0) return false;
  return G.mon.reduce((n, q) => n + (q.muerto ? 0 : 1), 0) <= PR15.cad.vivos && epicoLibre('cadena');      /* el árbitro común mira jefe, élite y los demás momentos */
}
function prCadenaMundo(S) {
  const t = G.t, J = G.J, C = S.cad;
  if (C) {
    const ms = C.ids.map(id => G.mon.find(o => o.id === id && !o.muerto && o.t === 'proton' && o.cad));
    const fin = () => { for (const m of ms) if (m) { m.cad = null; if (m.est === 'ataca' && !m.prAt) m.est = 'vive'; } S.cad = null; G.prCadena = null; };
    if (G.jefe || G.jefePend || G.fin) return fin();
    if (C.fase === 'junta') { if (ms.some(m => !m)) return fin(); if (t - C.t0 > PR15.cad.junta || ms.every(m => m.cad.llega)) { C.fase = 'golpe'; C.t1 = t; ms.forEach((m, i) => { m.cad.tg = t + 0.15 + i * PR15.cad.escalon; }); } }
    else if (t - C.t1 > 2.4 || ms.every(m => !m || m.cad.hecho)) return fin();
    return;
  }
  if (t < S.tMira) return; S.tMira = t + 1; if (!prCadenaVale(S) || azar() > 0.3) return;
  const cand = G.mon.filter(o => o.t === 'proton' && !o.anti && !o.muerto && o.est === 'vive' && !o.cad && !(o.tCorte && t - o.tCorte < 1) && Math.hypot(o.x - J.x, o.y - J.y) < PR15.cad.cerca);
  // con dos cerca, el tercero entra del haz. Así la cadena sale una vez por nivel aunque la sala no tenga tres gólems a la vez
  if (cand.length === 2 && !S.llama) { const a = azar() * 6.2832, x = clamp(J.x + Math.cos(a) * 9, -LIM.x + 1, LIM.x - 1), y = clamp(J.y + Math.sin(a) * 6, LIM.y0 + 1, LIM.y1 - 1), e0 = G.estres; G.estres = true;
    const n = engendra('proton', x, y, { x: clamp(x + Math.cos(a) * 4, -LIM.x, LIM.x), y: clamp(y + Math.sin(a) * 3, LIM.y0, LIM.y1) }); G.estres = e0; if (!n.fantasma) { S.llama = true; S.tMira = t + 0.8; } return; }
  if (cand.length < 3) return;
  cand.sort((a, b) => Math.hypot(a.x - J.x, a.y - J.y) - Math.hypot(b.x - J.x, b.y - J.y)); const tres = cand.slice(0, 3);
  // la fila va de lado a lado de la pantalla, que es como mejor se lee, a 2 m de ti por el lado de donde vienen. Hacia ese lado quedan 5,6 m hasta salir y hacia el otro 1,6
  const cx = (tres[0].x + tres[1].x + tres[2].x) / 3, cy = (tres[0].y + tres[1].y + tres[2].y) / 3, ny = cy >= J.y ? 1 : -1, nx = 0, x0 = clamp(J.x, -LIM.x + 1 + PR15.cad.sep, LIM.x - 1 - PR15.cad.sep);
  const slots = [-1, 0, 1].map(k => ({ x: x0 + k * PR15.cad.sep, y: clamp(J.y + ny * PR15.cad.off, LIM.y0 + 1, LIM.y1 - 1) }));
  const libres = tres.slice(), orden = [];
  for (const s of slots) { libres.sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y)); orden.push(libres.shift()); }
  orden.forEach((m, i) => { m.cad = { i, x: slots[i].x, y: slots[i].y, llega: false, hecho: false, tg: 1e9 }; });
  S.cad = { ids: orden.map(m => m.id), slots, t0: t, fase: 'junta', dado: false, nx, ny }; S.cadNiv = G.niv; G.prCadena = S.cad; epicoToma('cadena', 1, () => !!G.prCadena);
  texto(J.x, J.y + 4.2, 'Three golems in a chain', AMAR); SON.aviso && SON.aviso(J.x, J.y);
  if (typeof m9Radio === 'function') m9Radio('Three golems in a row. Their rings chain up. Get off the line, the short way.', 'souto', 4.5);
}
// Un gólem de la cadena. Va a su sitio deprisa, se planta mirándote y golpea a su hora. Devuelve true mientras manda la cadena
function prCadenaPaso(m, dt, d, S) {
  const C = m.cad; if (!C || C.hecho || !S.cad) { m.cad = null; return false; }
  if (S.cad.fase === 'golpe' && G.t >= C.tg) { if (m.est !== 'ataca') prEmpieza(m); return true; }
  const dx = C.x - m.x, dy = C.y - m.y, L = Math.hypot(dx, dy);
  if (L > 0.35) { const v = Math.min(PR15.cad.vel, L / dt); m.x += dx / L * v * dt; m.y += dy / L * v * dt; m.dist = (m.dist || 0) + v * dt; m.anda = true; }
  else { C.llega = true; m.anda = false; }
  return true;
}
// ===================== el monstruo =====================
// El cuadro de la sala según lo que hace. Devuelve el estado y el número de su vista
function prCuadro(m) {
  const t = G.t, GP = PR15.golpe;
  if (m.est === 'ataca') { const q = m.q; return ['a', q < GP.golpe ? Math.min(3, Math.floor(q / GP.golpe * 4)) : q < 0.62 ? 4 : q < 0.74 ? 5 : q < 0.87 ? 6 : 7]; }
  if (m.tCorte && t - m.tCorte < PR15.corte) return ['c', Math.min(2, Math.floor((t - m.tCorte) / PR15.corte * 3))];
  if (m.anda) return ['m', Math.floor(((m.dist || 0) / PR15.paso) * 8) % 8];
  return ['q', Math.floor(t / 0.4 + m.id * 0.7) % 4];
}
// Hacia dónde mira. Anda hacia ti, así que mira por donde va con un poco de reojo hacia ti. Plantado te mira. Al avisar te mira y al golpear ya no gira
function prRumbo(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90;
  if (m.est === 'ataca') return m.hecho ? (m.d8 ? m.d8.g : 180) : dirElige(m, { mira: G.J, ya: true, hist: 6 });
  if (m.tCorte && G.t - m.tCorte < PR15.corte) return m.d8 ? m.d8.g : 180;
  if (m.cad && m.cad.llega) return dirElige(m, { mira: G.J, ya: true, hist: 8 });
  if (!m.anda) return dirElige(m, { mira: G.J, hist: 14 });
  return dirElige(m, { hacia: G.J, peso: 0.35 });
}
if (typeof M9 !== 'undefined') M9.proton = {
  get frame0() { return prF('pr15_v180_q0'); }, alto0: 0,
  paso(m, dt, d, ux, uy) {
    const t = G.t, T = TIPOS.proton, GP = PR15.golpe, S = prS();
    if (m.est === 'ataca' && !m.prAt) { m.est = 'vive'; m.q = 0; }      // otro tipo que pasa a protón en el sitio (el neutrón que decae) trae su estado. Se recoge aquí
    if (m.dist === undefined) m.dist = 0;
    if (S.tPaso !== t) { S.tPaso = t; prCadenaMundo(S); }
    if (!m.anti) m12Radio(m, 'proton', 'Golems. Slow as a Monday. They plant their feet before they punch. Gluon them before the yellow ring fills.', 'souto');
    if (m.est === 'ataca') { prGolpe(m, dt, d); return; }
    if (m.tCorte && t - m.tCorte < PR15.corte * 0.43) { m.anda = false; return; }      // cortado. Se tambalea un momento y no anda
    if (m.anti && prAnti(m, dt, d)) return;
    if (m.cad && prCadenaPaso(m, dt, d, S)) return;
    let vx = 0, vy = 0; if (d > GP.planta) { vx = ux * T.vel; vy = uy * T.vel; }
    m.x += vx * dt; m.y += vy * dt; m.dist += Math.hypot(vx, vy) * dt; m.anda = Math.hypot(vx, vy) > 0.1; m.esp = ux < 0;
    if (t < G.campo && typeof GIRO !== 'undefined' && GIRO.proton) { const sg = m.anti ? -1 : 1, vg = GIRO.proton; m.x += (-uy * sg * vg - ux * vg * 0.35) * dt; m.y += (ux * sg * vg - uy * vg * 0.35) * dt; m.dist += vg * dt; }      // en el campo lo cargado gira
    // el golpe. Ritmo común para todos los gólems de la sala
    if (m.cd <= 0 && d < GP.para && t >= S.sig && prAtacando() < PR15.aLaVez) { S.sig = t + PR15.ritmo; prEmpieza(m); }
  },
  // roto a golpes deja sus tres quarks atados (mata de juego.js). Antes, la caída lleva su cuadro de rotura en su vista y quedan las piedras
  mata(m, fuerza) {
    if (typeof dirCuadro === 'function' && m.d8 && typeof M !== 'undefined' && M.frames) { const C = dirCuadro(PR_VISTAS, m.d8.g, 'r', 1, m.fUlt || 'proton_q', m.d8.lr || 1); if (M.frames[C.f]) { m.fUlt = C.f; m.espUlt = C.esp; m.hueUlt = m.anti ? PR_HUE_ANTI : undefined; } }
    if (typeof m12Fin === 'function') m12Fin({ t: 'proton', k: 'rotura', x: m.x, y: m.y, dur: 1.1, anti: !!m.anti, sem: m.id });
    m.prAt = false; m.cad = null; return false;
  },
  W(m) { return !marcado(m) && !!pareja(m); },
  noW: 'needs an electron beside it',
  transforma(m) { return prCaptura(m); },
  botArma(m, d, alG, pol) {
    if (m.anti && !pol.sinCombo) { const g = G.mon.find(o => !o.muerto && !o.anti && o.t === m.t && Math.hypot(o.x - m.x, o.y - m.y) < 10 && ((m.x - G.J.x) * (o.x - m.x) + (m.y - G.J.y) * (o.y - m.y)) / ((d || 1) * (Math.hypot(o.x - m.x, o.y - m.y) || 1)) > 0.2); if (g) return 0; }      // antimateria con su gemela detrás, el Fotón para empujarla contra ella
    return d < alG ? 1 : 0; },
  botMueve(m, J, huye) { const S = prS(); if (m.cad && m.cad.i === 0 && S.cad) for (const s of S.cad.slots) huye(s.x, s.y, PR15.golpe.R + 1, 4, S.cad.fase === 'golpe'); return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, GP = PR15.golpe, cu = prCuadro(m), C = typeof dirCuadro === 'function' ? dirCuadro(PR_VISTAS, prRumbo(m), cu[0], cu[1], 'proton_q', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: 'proton_q', esp: m.esp, v: 135 }, z = m.z || 0;
    let dx = 0, ex = 1, ey = 1; const ACOL = m.anti ? [0.5, 0.85, 1] : AMAR;
    // el aviso. El aro amarillo del suelo se llena hasta el borde y cuando toca el borde pega. Es el área exacta del golpe
    if (m.est === 'ataca' && m.q < GP.golpe) { const s = S(pies(m.x, m.y)), k = m.q / GP.golpe; fxZona(s[0], s[1], GP.R * M.PXM, k, ACOL, 1); if (k > 0.55) dx = (h1(Math.floor(t * 40), m.id) - 0.5) * 2; }
    // la cadena. Mientras se juntan, los tres sitios marcados en el suelo y unidos
    if (m.cad && m.cad.i === 0 && G.pr15 && G.pr15.cad && G.pr15.cad.fase === 'junta') { const Cd = G.pr15.cad, k = clamp((t - Cd.t0) / PR15.cad.junta, 0, 1), late = 0.55 + 0.45 * Math.sin(t * 14);
      Cd.slots.forEach((s, i) => { const p = S(pies(s.x, s.y)), R = GP.R * M.PXM; PIN.sombra(p[0], p[1], R * 0.95, R * M.SE * 0.95, 0.2 + 0.15 * k); PIN.anillo(p[0], p[1], R, 2.4, AMAR, (0.35 + 0.45 * k) * late); PIN.anillo(p[0], p[1], R * (0.2 + 0.8 * k), 1.2, BLANCO, 0.35 * late); PIN.mancha(p[0], p[1], R, R * M.SE, AMAR, 0.12 + 0.14 * k, 1.1);
        if (i) { const q = S(pies(Cd.slots[i - 1].x, Cd.slots[i - 1].y)); PIN.linea(q[0], q[1], p[0], p[1], 2.5, AMAR, 0.6 * late, 3, 6, -t * 60); } }); }
    if (m.atur > 0) ex *= 1 + 0.04 * Math.sin(t * 30);
    if (m.tVuelve && t - m.tVuelve < 0.5) { const u = (t - m.tVuelve) / 0.5; ex *= 0.55 + 0.45 * u; ey *= 0.55 + 0.45 * u; }
    if (m.est === 'vive' && m.cae < 0.5) { ey *= 1 - 0.18 * Math.exp(-m.cae / 0.09) * Math.cos(m.cae * 22); ex *= 2 - ey; }
    m9Spr(pon, m, prF(C.f), { dx, ex, ey, z, esp: C.esp, hue: m.anti ? PR_HUE_ANTI : undefined });
    // la luz de la ventana del pecho, donde cae en su vista. Late con los quarks y casi se apaga de lado
    const V8 = C.v === null || C.v === undefined ? 135 : C.v, PV = protonVentVista(V8);
    if (PV.ve > 0.15) { const p = S(pies(m.x, m.y, z)), px = p[0] + dx + PV.x * (C.esp ? -1 : 1), py = p[1] + PV.y, late = 0.6 + 0.4 * Math.sin(t * 9 + m.id * 1.7) * Math.sin(t * 5.3 + m.id), at = m.est === 'ataca' && m.q < GP.golpe ? 0.35 : 0;
      PIN.mancha(px, py, 8 * PV.ve + 3, 6, m.anti ? [0.4, 0.75, 1] : PR15.ORO, (0.16 + 0.14 * late + at) * PV.ve, 1.4); }
    // el antiprotón que va a por su protón. La línea de la carga los une y se cierra al acercarse
    if (m.anti && m.par) { const o = G.mon.find(q => q.id === m.par); if (o && !o.muerto) { const a = S(pies(m.x, m.y, 0.8)), b = S(pies(o.x, o.y, 0.8)), dd = Math.hypot(o.x - m.x, o.y - m.y), k = clamp(1 - dd / 6, 0, 1);
      PIN.linea(a[0], a[1], b[0], b[1], 1 + 1.5 * k, AMAR, 0.35 + 0.6 * k, 3 + 3 * k, 5, -t * 90); PIN.linea(b[0], b[1], a[0], a[1], 1, BLANCO, 0.25 + 0.5 * k, 2, 5, -t * 90); for (const q of [a, b]) PIN.anillo(q[0], q[1], 7 + 5 * (1 - k) + 2 * Math.sin(t * 12), 1, AMAR, 0.4 + 0.5 * k); } }
  },
  // lo que queda tras romperlo. Piedras que saltan y ruedan y una nube de polvo. Los tres quarks atados los pinta juego.js
  finD(f, S) {
    const u = clamp((G.t - f.t0) / f.dur, 0, 1), c = S(pies(f.x, f.y)), al = 1 - Math.max(0, (u - 0.6) / 0.4), pal = prPal({ extra: {} }), cs = f.anti ? [[0.2, 0.32, 0.42], [0.3, 0.55, 0.7]] : [kitF(pal.R[1]), kitF(pal.R[3])];
    PIN.sombra(c[0], c[1], 26 * (0.6 + 0.4 * u), 9, 0.3 * al); PIN.mancha(c[0], c[1] - 8 - 6 * u, 22 + 16 * u, 12 + 6 * u, f.anti ? [0.4, 0.5, 0.6] : [0.55, 0.36, 0.24], 0.35 * al * (1 - u), 1.2);
    for (let i = 0; i < 9; i++) { const a = prH(f.sem, i) * 6.2832, v = 16 + prH(f.sem, i + 9) * 22, uu = Math.min(u, 0.55) / 0.55, x = c[0] + Math.cos(a) * v * uu, y = c[1] - 18 - Math.sin(a) * v * 0.5 * uu - 30 * (1 - Math.pow(1 - uu, 2)) * (0.5 + prH(f.sem, i + 3)) + 34 * uu * uu, r = 2 + (i % 3);
      PIN.disco(x, Math.min(y, c[1] + 4 + (i % 3) * 2), r, cs[i % 2], al); }
  },
};
// Para el bestiario y la práctica
if (typeof FICHAS !== 'undefined' && FICHAS.proton) Object.assign(FICHAS.proton, { n: 'Proton Golem', cuadro: 'pr15_v135_q0', aviso: 'Held by the strong force. The Gluon is what breaks it.' });
