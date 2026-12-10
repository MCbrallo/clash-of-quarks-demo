'use strict';
// Lo que el físico lleva en la mano.
// Los cuadros del físico (fisico_<rumbo>_<pose>, con sus atuendos) traen el emisor de fotones pintado en la mano. Con cualquier otra arma
// se pinta encima, en píxel y con sólidos, la pieza de esa arma, del ancho justo para tapar el cañón del cuadro. La mano y la pose son las del cuadro.
// El cañón de cada rumbo se midió en el atlas (de la mano a la tapa amarilla) y la pose lo mueve a lo largo, como se mueve en el cuadro.
// Enganche. dibuja.js llama a mano15Pose al elegir el cuadro y pintaArmas9 se envuelve para pintar la pieza. Los guantes también traen aquí su puño (mano15Puno).

const MANO15 = { f: null, pose: 'q', g8: 90, t: -9 };
// Rumbo de ocho: [mano, punta] en píxeles del cuadro desde los pies (el punto de pon), con la pose de reposo
const MANO15_G = { 0: [[0, -18], [-1, 2]], 45: [[5, -18], [22, -5]], 90: [[6, -20], [30, -19]], 135: [[4, -15], [20, -35]], 180: [[-1, -30], [-1, -40]], 225: [[-4, -15], [-21, -35]], 270: [[-6, -20], [-31, -19]], 315: [[-5, -18], [-23, -5]] };
// Cuánto se mueve el cañón a lo largo con la pose. Retroceso del Fotón hacia atrás, embestida hacia delante
const MANO15_POSE = { q: 0, c: 0, d0: 0.5, d1: -7, d2: -2, d3: -2, d4: 5, d5: 3, r: -6, l: 6 };
const M15_O = [0.07, 0.05, 0.12];      // el contorno del píxel, el de los entes y el físico

function mano15Pose(J, t, g8, fjd, fj) {
  const f = String(fjd || fj || ''), base = f.split('.')[0].split('_')[2] || 'q', c = base[0];
  MANO15.f = f; MANO15.g8 = g8; MANO15.t = t; MANO15.pose = c === 'c' || c === 'r' || c === 'l' ? c : base;
  return fjd;
}
// ---------- las piezas. Cada parte es [s0, s1, w0, w1, color, luz, desvío]. s a lo largo desde la mano (L es la punta), w medio ancho, desvío de lado ----------
const M15_MEZ = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const M15_MET = [0.42, 0.46, 0.55], M15_OSC = [0.18, 0.17, 0.26], M15_LAT = [0.86, 0.62, 0.3];
const M15_FUERZA = [[1, 0.74, 0.28], [0.27, 1, 0.4], [0.72, 0.5, 1]];
const MANO15_PIEZAS = {
  // Fotón
  laser: (L, t) => [[0, L - 4, 3, 3, M15_MET], [L * 0.22, L * 0.7, 1.4, 1.4, [1, 0.2, 0.25], 1], [L - 4.5, L, 3.6, 3.6, M15_OSC], [L - 1, L + 0.8, 1.6, 1.6, [1, 0.35, 0.35], 1]],
  pares: (L) => [[0, L - 6, 2.6, 2.6, [0.55, 0.38, 0.18]], [L * 0.2, L * 0.45, 2.8, 2.8, M15_LAT], [L - 7, L + 1, 4.2, 4.2, [0.46, 0.48, 0.56]], [L - 6, L + 0.5, 1, 1, [1, 0.8, 0.35], 1]],
  katana: (L, t, o) => { const b = Math.max(6, Math.min(L, o.lb || L * 0.65)), P = []; for (let i = 0; i < 4; i++) P.push([b * i / 4, b * (i + 1) / 4, 2.2, 2.2, i % 2 ? [0.14, 0.1, 0.2] : [0.46, 0.34, 0.6]]);
    P.push([-1.5, 0.5, 2.6, 2.6, [0.82, 0.5, 0.26]]); P.push([b, L + 0.5, 2.4, 1.2, [0.66, 0.36, 1], 1]); return P; },
  bragg: (L) => [[0, L - 2, 1.4, 1.4, M15_MET], [L * 0.15, L * 0.3, 2.2, 2.2, M15_OSC], [L - 3, L + 5, 3, 0.4, [0.5, 0.85, 1], 1]],
  coulomb: (L) => [[0, L - 5, 3.2, 3.2, [0.5, 0.36, 0.16]], [L * 0.3, L * 0.5, 3.4, 3.4, M15_OSC], [L - 6, L + 1, 4.2, 4.2, [1, 0.88, 0.25], 1], [L - 4.5, L - 0.5, 0.8, 0.8, [1, 1, 0.9], 1]],
  // Gluon
  latigo: (L, t) => { const h = Math.min(11, L * 0.45), P = [[0, h, 2.6, 2.6, [0.16, 0.36, 0.22]], [h * 0.3, h * 0.45, 2.8, 2.8, M15_LAT], [-1.5, 0.5, 2.8, 2.8, M15_LAT]];
    [[1, 0.27, 0.22], [0.27, 1, 0.4], [0.28, 0.52, 1]].forEach((c, i) => P.push([h, L + 1, 1, 0.8, c, 1, (i - 1) * 2 + 0.4 * Math.sin(t * 7 + i * 2.1)])); return P; },
  chorro: (L) => [[0, L * 0.5, 2.6, 2.6, [0.2, 0.32, 0.26]], [L * 0.45, L, 2.6, 4.6, [0.62, 0.2, 0.46]], [L - 1.5, L + 0.5, 4.6, 4.6, [1, 0.36, 0.7], 1], [L * 0.55, L - 1.5, 1, 2.6, [1, 0.6, 0.85], 1]],
  cuerda: (L) => [[0, 8, 2.4, 2.4, [0.16, 0.36, 0.22]], [8, 14, 4, 4, [0.55, 0.36, 0.2]], [9, 13, 4.4, 4.4, M15_LAT], [14, L * 0.6 + 6, 1.5, 1.5, [1, 0.27, 0.22], 1], [L * 0.6 + 6, L * 0.8 + 4, 1.5, 1.5, [0.27, 1, 0.4], 1], [L * 0.8 + 4, L + 1, 1.5, 1.2, [0.28, 0.52, 1], 1]],
  plasmaG: (L, t) => [[0, 5, 3, 3, M15_MET], [5, L - 3, 3.6, 3.6, [0.75, 0.3, 0.1]], [6, L - 4, 2.4, 2.4, [1, 0.5 + 0.1 * Math.sin(t * 9), 0.15], 1], [L - 3, L + 0.5, 3.6, 2.6, M15_MET]],
  granada: (L) => [[0, L - 2, 3.4, 3.4, [0.3, 0.4, 0.28]], [L * 0.35, L * 0.5, 3.6, 3.6, M15_OSC], [L - 2.5, L + 0.5, 3.8, 3.8, M15_OSC], [L - 2, L + 2.5, 2.4, 2.4, [1, 0.62, 0.25], 1]],
  punos: (L, t, o) => { const P = [[0, L - 7, 3, 3.6, [0.4, 0.45, 0.52]], [L * 0.15, L * 0.55, 1, 1, [0.27, 1, 0.4], 1], [L * 0.6, L - 7, 3.8, 3.8, M15_OSC]];
    if (!o.sinPuno) P.push([L - 8, L + 1, 4.6, 4.6, [0.62, 0.66, 0.74]], [L - 1.5, L + 1, 4.2, 4.2, [0.8, 0.84, 0.9]], [L - 0.5, L + 1, 0.8, 3, [0.27, 1, 0.4], 1]); return P; },
  ciclotron: (L) => [[0, L - 5, 1.5, 1.5, M15_MET], [L * 0.1, L * 0.3, 2.2, 2.2, M15_OSC], [L - 7, L - 1.2, 5.4, 5.4, [0.5, 0.32, 0.12]], [L - 0.8, L + 4.5, 5.4, 5.4, [0.5, 0.32, 0.12]], [L - 6, L - 1.8, 3.4, 3.4, [1, 0.62, 0.22], 1], [L - 0.2, L + 3.6, 3.4, 3.4, [1, 0.62, 0.22], 1]],
  // Débil
  lanzaW: (L) => [[0, L - 5, 3.4, 4, [0.3, 0.2, 0.45]], [L * 0.3, L * 0.42, 4.2, 4.2, [0.72, 0.5, 1], 1], [L - 5.5, L + 1, 4.8, 5, M15_OSC], [L - 0.5, L + 1, 2.6, 2.6, [0.85, 0.7, 1], 1]],
  oscilador: (L, t) => { const C = [[0.28, 0.52, 1], [0.72, 0.5, 1], [0.55, 0.94, 1]], k = Math.floor(t * 3); return [[0, L, 3, 3, [0.2, 0.24, 0.36]], ...[0.35, 0.55, 0.75].map((s, i) => [L * s, L * s + 2, 3.4, 3.4, C[(i + k) % 3], 1]), [L - 1, L + 0.8, 2, 2, [0.9, 0.95, 1], 1]]; },
  kaonDos: (L) => [[0, L * 0.45, 3, 3, [0.2, 0.22, 0.32]], [L * 0.45, L * 0.6, 3.6, 3.6, [0.55, 0.94, 1], 1], [L * 0.6, L * 0.64, 3, 3, M15_OSC], [L * 0.64, L + 0.5, 3.6, 3.6, [0.55, 0.5, 0.95], 1]],
  canonZ: (L) => [[0, L - 5, 4, 4, [0.8, 0.82, 0.9]], [L * 0.28, L * 0.36, 4.4, 4.4, [0.66, 0.45, 1], 1], [L * 0.5, L * 0.58, 4.4, 4.4, [0.66, 0.45, 1], 1], [L - 5.5, L + 1, 5, 5, [0.55, 0.57, 0.66]], [L - 0.5, L + 1, 2.6, 2.6, M15_OSC]],
  decaimiento: (L) => [[0, L - 6, 3, 3, [0.3, 0.2, 0.45]], [L - 6.5, L - 1, 4, 4, M15_OSC], [L - 2, L + 2, 1.4, 1.4, [0.72, 0.5, 1], 1, -2.6], [L - 1, L + 3, 1.4, 1.4, [1, 0.6, 0.85], 1, 0], [L - 2, L + 2, 1.4, 1.4, [0.55, 0.94, 1], 1, 2.6]],
};
// Lo que no tiene pieza propia (fuera de la demo) lleva un tubo del color de su fuerza. El emisor de serie es el del cuadro y no se tapa
function mano15Generica(f) { const c = M15_FUERZA[f] || M15_FUERZA[0]; return (L) => [[0, L - 3, 3, 3, M15_MEZ(c, M15_OSC, 0.6)], [L * 0.3, L * 0.5, 3.2, 3.2, c, 1], [L - 3.5, L + 0.8, 3.4, 3.4, M15_OSC], [L - 0.5, L + 0.8, 1.8, 1.8, c, 1]]; }

// Pinta una lista de partes entre H y T (píxeles internos). Primero todos los contornos, luego los cuerpos con su luz arriba y su sombra abajo
function mano15Partes(H, T, partes, ord, al) {
  if (typeof PIN === 'undefined' || !PIN.solido) return;
  const dx = T[0] - H[0], dy = T[1] - H[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; let nx = -uy, ny = ux; if (ny > 0.05 || (Math.abs(ny) <= 0.05 && nx > 0)) { nx = -nx; ny = -ny; }      // n hacia arriba en la pantalla
  const P = (s, w) => [Math.round((H[0] + ux * s + nx * w) * 2) / 2, Math.round((H[1] + uy * s + ny * w) * 2) / 2];
  const quad = (it, s0, s1, a0, b0, a1, b1, c, a) => { const p0 = P(s0, a0), p1 = P(s1, a1), q0 = P(s0, b0), q1 = P(s1, b1); PIN.tri(it, p0[0], p0[1], c, a, p1[0], p1[1], c, a, q0[0], q0[1], c, a); PIN.tri(it, q0[0], q0[1], c, a, p1[0], p1[1], c, a, q1[0], q1[1], c, a); };
  const it0 = PIN.solido(ord, 0);
  for (const p of partes) { const [s0, s1, w0, w1, , , o] = p, d = o || 0; quad(it0, s0 - 1, s1 + 1, d + w0 + 1, d - w0 - 1, d + w1 + 1, d - w1 - 1, M15_O, 0.95 * al); }
  for (const p of partes) { const [s0, s1, w0, w1, c, luz, o] = p, d = o || 0, it = luz ? PIN.solido(ord + 0.01, 1) : PIN.solido(ord + 0.005, 0);
    quad(it, s0, s1, d + w0, d - w0, d + w1, d - w1, c, al);
    if (!luz) { quad(it, s0, s1, d + w0, d + w0 * 0.4, d + w1, d + w1 * 0.4, M15_MEZ(c, [1, 1, 1], 0.3), al); quad(it, s0, s1, d - w0 * 0.45, d - w0, d - w1 * 0.45, d - w1, M15_MEZ(c, M15_O, 0.4), al); }
    else quad(it, s0, s1, d + w0 * 0.35, d - w0 * 0.1, d + w1 * 0.35, d - w1 * 0.1, M15_MEZ(c, [1, 1, 1], 0.45), al); }
}
// El cañón del cuadro que se ve, en píxeles internos: [mano, punta, largo hasta la boca de BOCA8]
function mano15Canon(pj, bocaX, bocaY) {
  const g = MANO15_G[MANO15.g8] || MANO15_G[90], dp = MANO15_POSE[MANO15.pose] || 0, bx = pj[0] - CX, by = pj[1] - CY;
  let H = [bx + g[0][0], by + g[0][1]], T = [bx + g[1][0], by + g[1][1]]; const dx = T[0] - H[0], dy = T[1] - H[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, k = MANO15.g8 === 0 || MANO15.g8 === 180 ? 0.6 : 1;
  H = [H[0] + ux * dp * k, H[1] + uy * dp * k]; T = [T[0] + ux * dp * k, T[1] + uy * dp * k];
  const lb = bocaX === undefined ? L * 0.7 : (bx + bocaX - H[0]) * ux + (by + bocaY - H[1]) * uy; return { H, T, L, lb, ux, uy };
}
function mano15Pinta(J, t, dtR, pj, bocaX, bocaY) {
  if (!G || !J || J.oculto || (G.fin && !G.gana) || MANO15.t !== t) return; const id = J.inst && J.inst[J.fuerza]; if (!id || id === 'emisor') return;
  const I = typeof INSTRUMENTOS !== 'undefined' && INSTRUMENTOS[id]; if (!I) return;
  const C = mano15Canon(pj, bocaX, bocaY), al = J.inv > 0 && J.golpe <= 0 && Math.floor(t * 16) % 2 ? 0.45 : 1, atras = MANO15.g8 === 180, ord = pj[1] + (atras ? -0.6 : 0.45);
  const A = typeof mMA === 'function' ? mMA() : null, puno = id === 'punos' && A && A.puno && t - A.puno.t0 < 0.27;      // con el golpe fuera el puño está en el golpe, no aquí
  const f = MANO15_PIEZAS[id] || mano15Generica(I.fuerza === undefined ? J.fuerza : I.fuerza);
  mano15Partes(C.H, C.T, f(C.L, t, { lb: C.lb, sinPuno: puno }), ord, al);
}
{ const _m15 = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bocaX, bocaY) { const r = _m15(J, t, dtR, pj, bocaX, bocaY); try { mano15Pinta(J, t, dtR, pj, bocaX, bocaY); } catch (e) { if (!MANO15.mal) { MANO15.mal = 1; console.warn('mano15', e); } } return r; }; }

// ---------- el puño de los guantes, en píxel. F es donde está el puño, e la dirección del golpe, T el tamaño, k cuánto queda ----------
// Placas de acero con los nudillos verdes del Gluon, como el icono. Detrás, dos sombras del puño que se quedan atrás: lo que se movió en este instante
function mano15Puno(F, ex, ey, T, k, ord, lado) {
  if (typeof PIN === 'undefined' || !PIN.solido || k <= 0.02) return; const s = Math.max(0.8, T);
  const H = [F[0] - ex * 9 * s, F[1] - ey * 9 * s], Tp = [F[0] + ex * 2 * s, F[1] + ey * 2 * s], L = Math.hypot(Tp[0] - H[0], Tp[1] - H[1]);
  for (let i = 2; i >= 1; i--) { const o = i * 7 * s, Hs = [H[0] - ex * o, H[1] - ey * o], Ts = [Tp[0] - ex * o, Tp[1] - ey * o]; mano15Partes(Hs, Ts, [[0, L, 3 * s, 4.4 * s, [0.27, 1, 0.4], 1]], ord - 0.02 * i, 0.25 * k / i); }
  mano15Partes(H, Tp, [[0, L * 0.45, 3.2 * s, 3.6 * s, [0.4, 0.45, 0.52]], [L * 0.4, L, 4.6 * s, 4.6 * s, [0.62, 0.66, 0.74]], [L - 2.2 * s, L, 4.2 * s, 4.2 * s, [0.8, 0.84, 0.9]], [L - 1.2 * s, L + 0.3, 0.8, 3 * s, [0.27, 1, 0.4], 1], [L * 0.45, L * 0.8, 1.6 * s, 1.6 * s, [0.62, 0.66, 0.74], 0, 4.6 * s * (lado || 1)]], ord, Math.min(1, k * 1.4));
}
// El impacto del puño: corto y seco, en el punto de contacto. Estrella de cuatro puntas blanca y verde, un aro que no pasa de un palmo y polvo. 0,13 s
function mano15Impacto(p, d, T, u, ord) {
  if (typeof PIN === 'undefined' || !PIN.solido) return; const k = 1 - u, it = PIN.solido(ord, 1), r = (6 + 10 * Math.sqrt(u)) * T, w = 2.4 * T * k + 0.5, G2 = [0.27, 1, 0.4], W = [1, 1, 0.92];
  for (let i = 0; i < 4; i++) { const a = d + i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), sn = Math.sin(a) * 0.8, ri = (i % 2 ? 0.7 : 1) * r;
    PIN.tri(it, p[0] - sn * w, p[1] + c * w, W, k, p[0] + sn * w, p[1] - c * w, W, k, p[0] + c * ri, p[1] + sn * ri, G2, 0.6 * k); }
  if (u < 0.5) { const c = 1 - u / 0.5; PIN.disco(p[0], p[1], 4 * T * c, W, 0.95 * c); }
  PIN.anillo(p[0], p[1], 4 + 9 * T * u, 1 + 1.5 * k, G2, 0.7 * k); if (typeof foco === 'function') foco(p[0] + CX, p[1] + CY, 18 * T, G2, 1.2 * k, 0.4 * k);
}
