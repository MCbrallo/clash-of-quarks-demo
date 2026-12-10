// El neutrón rehecho.
// Un gólem de piedra gris, hermano del protón, con tres núcleos en el pecho (arriba, abajo, abajo) atados por cuerdas de gluon
// y un reloj de arena en el hombro derecho. La arena cae mientras vive. Un neutrón suelto dura de media 878 segundos (PDG 2026).
// Cuando la arena se acaba, una d del pecho suelta un W⁻, las grietas de la piedra se encienden en naranja y el gólem gris se vuelve
// protón delante de ti. Sale un electrón vivo y la flecha del antineutrino (n → p e⁻ ν̄ₑ). La W adelanta ese momento.
// Ataca con una embestida corta con el hombro izquierdo, que es el que no lleva el reloj. Lo protege.
// Este archivo tiene tres partes. El dibujo (neutronPinta, que usan la ficha y el horneado de los cuadros del atlas),
// la ficha ente2 y el monstruo de la sala (M9.neutron). El antineutrón usa el mismo dibujo con su paleta y la arena que sube.
'use strict';

// ===================== cifras =====================
const NEU = {
  vel: 2.0, hp: 110,                      // anda un poco más despacio que el protón (2,5)
  vida: 22,                               // media de su reloj en la sala, en segundos. El de verdad, 878,3 s
  carga: { dmin: 2.2, dmax: 7.2, aviso: 0.78, fija: 0.56, dash: 0.34, v: 16, recupera: 0.46, dano: 20, ancho: 0.8, cd: [3.0, 4.6], ritmo: 1.0 },      // dano de 18 a 20 y ritmo de 1,3 a 1,0
  ign: { vida: 1.35, w: 0.7, aviso: 2.6 },  // la ignición cuando se acaba la arena, la de la W y los segundos de tic tac antes
  fin: 1.1,                               // lo que dura el brillo naranja que deja al volverse protón
};
const NEU_S = { g: null, ultima: -9, epico: -1, epicoNiv: -1 };      // ritmo común de las embestidas y el momento épico de cada nivel

// ===================== colores =====================
// La piedra sale del gris de los neutrones de la biblia y el naranja del de los protones. Cinco tonos, luz arriba a la izquierda
const neuHexRGB = (h) => kitRGB(h);
// La misma receta que la roca del protón (protonPaleta en ente_proton.js, cinco tonos de la junta al filo), con las sombras frías del gris
function neuPaleta(base, oscuro, calido) { const B = oscuro ? kitMezcla(base, '#121424', 0.55) : base, S = calido ? ['#10030a', '#2a0806', '#5a1c08', '#ffd8a8', '#fff0d0'] : ['#04060f', '#0c1022', '#1e2438', '#eef0ff', '#f8f9ff'];
  return [kitMezcla(B, S[0], 0.84), kitMezcla(B, S[1], 0.62), kitMezcla(B, S[2], 0.36), kitMezcla(B, S[3], 0.08), kitMezcla(B, S[4], 0.5)].map(neuHexRGB); }
const NEU_PAL = {
  roca: neuPaleta(BIBLIA.nucleon.n), rocaA: neuPaleta(BIBLIA.nucleon.n, true),
  fuego: neuPaleta(BIBLIA.nucleon.p, false, true), fuegoA: neuPaleta(BIBLIA.nucleon.p, true, true),
  laton: ['#3a2410', '#6a4418', '#a8722c', '#dcae55', '#fff0b8'].map(neuHexRGB),
  vidrio: ['#0e1626', '#1b2a42', '#2c4466', '#4d7398', '#d8f2ff'].map(neuHexRGB),
  arena: ['#6a4416', '#a8722a', '#d9a24c', '#f5cf82', '#fff1c8'].map(neuHexRGB),
  lava: neuHexRGB('#ff9a3a'), lavaC: neuHexRGB('#ffe7a8'), blanco: [255, 255, 255], pupila: neuHexRGB('#0a0e24'),
  debil: neuHexRGB(BIBLIA.debil), hueco: neuHexRGB('#2a1e3a'),
};
NEU_PAL.gluon = [kitMezcla(BIBLIA.fuerza.gluon, '#05081c', 0.3), BIBLIA.fuerza.gluon, BIBLIA.fuerza.gluon, kitMezcla(BIBLIA.fuerza.gluon, '#ffffff', 0.4), kitMezcla(BIBLIA.fuerza.gluon, '#ffffff', 0.7)].map(neuHexRGB);
const NEU_Q = kitColoresQuarks(['u', 'd', 'd']);      // rojo arriba, verde y azul abajo, los de la biblia
function neuPalQ(col) { const T = kitTonos(col); return [T.osc, T.osc, T.med, T.cla, T.bri].map(neuHexRGB); }

// ===================== utilidades =====================
const neuCl = (v, a, b) => Math.max(a, Math.min(b, v));
const neuSu = (u) => { u = neuCl(u, 0, 1); return u * u * (3 - 2 * u); };
const neuH = (i, j) => { const x = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return x - Math.floor(x); };
const neuLerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const nv = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cruz: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  uni: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mez: (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] };

// ===================== el modelo en tres ejes =====================
// Todo en texeles. a es lo lateral (más a es el lado izquierdo del gólem), d hacia donde mira y h la altura desde el suelo.
// El gólem es un montón de piedras, cada una un elipsoide con su centro, sus tres ejes y sus tres radios. La piedra se talla en caras
// (facetas fijas en cada piedra, así gira con el cuerpo y sale igual en todas las vistas) y las juntas entre caras son las grietas.
// Las grietas se encienden en naranja cuando el neutrón se vuelve protón. Es la misma piedra, la misma pieza del juego, que cambia de sabor.
// Giros del tronco alrededor de la pelvis. roll baja el hombro izquierdo, twist adelanta el izquierdo, lean echa el tronco adelante
function neuGiro(p, P, piv) { let a = p[0] - piv[0], d = p[1] - piv[1], h = p[2] - piv[2];
  if (P.roll) { const c = Math.cos(P.roll), s = Math.sin(P.roll), a2 = a * c + h * s; h = h * c - a * s; a = a2; }
  if (P.twist) { const c = Math.cos(P.twist), s = Math.sin(P.twist), a2 = a * c - d * s; d = a * s + d * c; a = a2; }
  if (P.lean) { const c = Math.cos(P.lean), s = Math.sin(P.lean), d2 = d * c + h * s; h = h * c - d * s; d = d2; }
  return [a + piv[0], d + piv[1], h + piv[2]]; }
const NEU_PIV = [0, -1, 15];
// Los tres ejes de una piedra que va con el tronco
function neuEjes(P, giro) { const o = [0, 0, 0], f = (v) => nv.sub(neuGiro(v, P, o), o); return giro ? [f([1, 0, 0]), f([0, 1, 0]), f([0, 0, 1])] : [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; }
// Una piedra a lo largo de un hueso, de A a B, con su grosor
function neuHueso(A, B, rw, extra) { const u3 = nv.uni(nv.sub(B, A)), ref = Math.abs(u3[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1], u1 = nv.uni(nv.cruz(ref, u3)), u2 = nv.cruz(u3, u1);
  return { c: nv.mul(nv.add(A, B), 0.5), u: [u1, u2, u3], r: [rw, rw, Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) / 2 + (extra || 0)] }; }
// El reloj de arena del hombro derecho. Devuelve sus piezas y su eje
function neuRelojPiezas(P, ejes, S) {
  const t0 = 0.2 + (P.relojTilt || 0), up0 = nv.uni([-Math.sin(t0), 0.05, Math.cos(t0)]), up = nv.uni(nv.sub(neuGiro(up0, P, [0, 0, 0]), [0, 0, 0])), side = nv.uni(nv.cruz([0, 1, 0], up)), fr = nv.cruz(up, side);
  const base = nv.add(S, nv.mul(up, 5.9)), at = (k) => nv.add(base, nv.mul(up, k)), u = [side, fr, up], L = [];
  L.push({ n: 'tapa0', c: at(0.7), u, r: [4.1, 4.1, 1.3], m: 'laton', N: 8 });
  L.push({ n: 'bulbo0', c: at(4.15), u, r: [3.4, 3.4, 3.3], m: 'vidrio', bulbo: 0 });
  L.push({ n: 'bulbo1', c: at(9.85), u, r: [3.4, 3.4, 3.3], m: 'vidrio', bulbo: 1 });
  L.push({ n: 'tapa1', c: at(13.3), u, r: [4.1, 4.1, 1.3], m: 'laton', N: 8 });
  for (let i = 0; i < 3; i++) { const an = i * 2.094 + 0.5, off = nv.add(nv.mul(side, Math.cos(an) * 3.75), nv.mul(fr, Math.sin(an) * 3.75)); L.push({ n: 'poste' + i, c: nv.add(at(7.0), off), u, r: [0.85, 0.85, 6.3], m: 'laton', N: 4 }); }
  return { L, base, up, side, fr, b0: at(4.15), b1: at(9.85), cuello: at(7.0), rb: 3.4 };
}
// El cuerpo entero en la pose P. Devuelve la lista de piedras y las piezas del reloj
function neuModelo(P) {
  const L = [], G0 = neuEjes(P, true), up = (p) => neuGiro(p, P, NEU_PIV), push = (o) => { L.push(o); return o; };
  const legP = Object.assign({}, P, { lean: (P.lean || 0) * 0.25, twist: (P.twist || 0) * 0.3, roll: 0 }), pel = (p) => neuGiro(p, legP, NEU_PIV);
  // piernas. Cadera, rodilla y pie. El pie pisa el suelo y se levanta al andar
  for (const s of [-1, 1]) { const g = (P.legs || [])[s < 0 ? 0 : 1] || {}, sp = g.sp || 0;
    const H = pel([s * 7.6, -1.5, 14]), F = [s * (8.8 + sp), (g.f || 0) + 0.5, 2.6 + (g.lift || 0)], K = nv.add(nv.mul(nv.add(H, F), 0.5), [s * 0.8, 2.6, 0]);
    push(Object.assign(neuHueso(H, K, 5.6, 1.5), { n: 'muslo' + s, m: 'roca', N: 7 })); push(Object.assign(neuHueso(K, nv.add(F, [0, -0.5, 1.5]), 5.0, 1.2), { n: 'tibia' + s, m: 'roca', N: 6 }));
    push({ n: 'pie' + s, c: nv.add(F, [0, 1.6, -0.6]), u: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], r: [5.6, 7.2, 3.0], m: 'roca', N: 6 }); }
  // la pelvis y el tronco
  push({ n: 'pelvis', c: pel([0, -1.5, 17]), u: neuEjes(legP, true), r: [11.5, 8.6, 7.2], m: 'roca', N: 9 });
  const TR = push({ n: 'tronco', c: up([0, 1.5, 29]), u: G0, r: [14.5, 10.5, 12.5], m: 'roca', N: 13, pecho: true });
  // los tres núcleos del pecho, bolas de verdad medio hundidas en el hueco, y las cuerdas de gluon que los atan y vibran
  { const C = NEU_DEC.pecho || (NEU_DEC.pecho = neuPechoLocal()), aCuerpo = (pl) => nv.add(TR.c, nv.add(nv.mul(G0[0], pl[0]), nv.add(nv.mul(G0[1], pl[1]), nv.mul(G0[2], pl[2])))), Nq = [];
    for (let i = 0; i < 3; i++) { const pl = C.n[i], nn = nv.uni([pl[0] / 14.5 / 14.5, pl[1] / 10.5 / 10.5, pl[2] / 12.5 / 12.5]), k = (P.nucleoK && P.nucleoK[i]) || 0, ce = aCuerpo(nv.sub(pl, nv.mul(nn, 0.5)));
      Nq.push(aCuerpo(nv.add(pl, nv.mul(nn, 0.6)))); push({ n: 'nucleo' + i, c: ce, u: G0, r: [2.75 + k, 2.75 + k, 2.75 + k], m: 'q' + i }); }
    for (let i = 0; i < 3; i++) { const A = Nq[i], B = Nq[(i + 1) % 3], M = nv.add(nv.mul(nv.add(A, B), 0.5), nv.mul(G0[2], Math.sin((P.t || 0) * 16 + i * 2.1) * 0.9));
      push(Object.assign(neuHueso(A, M, 0.62, 0.2), { n: 'cuerda' + i + 'a', m: 'gluon' })); push(Object.assign(neuHueso(M, B, 0.62, 0.2), { n: 'cuerda' + i + 'b', m: 'gluon' })); } }
  push({ n: 'joroba', c: up([0, -4.2, 35.5]), u: G0, r: [12.2, 8.2, 9.2], m: 'roca', N: 10 });
  for (const [i, p, r] of [[0, [0, -11.6, 30.5], 3.4], [1, [0, -10.4, 37.6], 3.7], [2, [0, -6.8, 43], 3.2]]) push({ n: 'pua' + i, c: up(p), u: G0, r: [r * 1.2, r, r * 1.05], m: 'roca', N: 5 });
  // hombros. El derecho lleva el reloj
  const SH = {}; for (const s of [-1, 1]) { SH[s] = up([s * 15.6, 0, 37]); push({ n: 'hombro' + s, c: SH[s], u: G0, r: [8.6, 8.1, 7.6], m: 'roca', N: 9 }); }
  // brazos. El puño va al suelo como un gorila o se recoge delante del pecho para la embestida
  for (const s of [-1, 1]) { const g = (P.arms || [])[s < 0 ? 0 : 1] || {}, S = nv.add(SH[s], up([s * 2.8, 0, -2]).map((v, i) => v - up([0, 0, 0])[i]));
    const Fs = [s * 20.5, 5.5 + (g.f || 0), 5.6 + (g.up || 0)], Ft = up([s * 9.5, 13.5, 24]), F = nv.mez(Fs, Ft, neuCl(g.tuck || 0, 0, 1));
    const E = nv.add(nv.mul(nv.add(S, F), 0.5), [s * (3.6 - 2.2 * (g.tuck || 0)), -2.2, (g.tuck || 0) * -3]);
    push(Object.assign(neuHueso(S, E, 5.4, 1.2), { n: 'brazo' + s, m: 'roca', N: 6 })); push(Object.assign(neuHueso(E, F, 5.8, 1.0), { n: 'antebrazo' + s, m: 'roca', N: 6 }));
    push({ n: 'puno' + s, c: nv.add(F, [0, 0.8, 0.2]), u: G0, r: [6.6, 7.0, 5.7], m: 'roca', N: 8 }); }
  // la cabeza, hundida entre los hombros. Gira en el cuello
  { const nk = [0, 7, 33], hp = Object.assign({}, P, { lean: (P.headTilt || 0), twist: (P.headTurn || 0), roll: 0 }), hd = (p) => up(neuGiro(p, hp, nk)), HE = neuEjes(Object.assign({}, P, { lean: (P.lean || 0) + (P.headTilt || 0), twist: (P.twist || 0) + (P.headTurn || 0) }), true);
    push({ n: 'cabeza', c: hd([0, 9.6, 35.4]), u: HE, r: [6.6, 6.1, 6.5], m: 'roca', N: 8, cara: true });
    push({ n: 'ceja', c: hd([0, 12.3, 39.0]), u: HE, r: [7.0, 3.1, 2.2], m: 'roca', N: 4 });
    push({ n: 'mandibula', c: hd([0, 11.6, 31.6]), u: HE, r: [5.2, 3.6, 2.6], m: 'roca', N: 4, boca: true }); }
  const R = neuRelojPiezas(P, G0, SH[-1]); for (const q of R.L) push(q);
  // la escala (al nacer y al morir), el aplastado y el temblor
  const esc = P.esc === undefined ? 1 : P.esc, sq = P.sq || 1, bob = P.bob || 0, sx = P.sx || 0;
  for (const q of L) { q.c = [q.c[0] * esc + sx, q.c[1] * esc, (q.c[2] + bob) * esc * sq]; q.r = q.r.map(v => v * esc); if (sq !== 1) q.r = [q.r[0], q.r[1], q.r[2] * sq]; }
  return { L, R };
}

// ===================== la cámara de cada vista =====================

const NEU_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180, 225: -44, 270: -64, 315: -136 }, NEU_EL = 0.28;      // la cámara mira un poco desde arriba. 225, 270 y 315 son el otro lado de verdad
function neuCam(V) { const th = (NEU_TH[V] !== undefined ? NEU_TH[V] : 44) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th), ce = Math.cos(NEU_EL), se = Math.sin(NEU_EL);
  // del cuerpo a la cámara. x a la derecha de la pantalla, y hacia arriba, z hacia quien mira
  const aCam = (p) => { const X = p[0] * co + p[1] * si, Zw = -p[0] * si + p[1] * co; return [X, p[2] * ce - Zw * se, Zw * ce + p[2] * se]; };
  return { V, co, si, ce, se, aCam, dir: [-ce * si, ce * co, se], orig: (X, Yc) => [X * co + se * Yc * si, X * si - se * Yc * co, ce * Yc] }; }
// La luz de la sala en la cámara, arriba a la izquierda y algo de frente
const NEU_LUZ = nv.uni([-0.52, 0.6, 0.62]);

// ===================== las caras talladas =====================
// Cada piedra tiene sus caras en direcciones fijas sobre la esfera unidad (Fibonacci con algo de azar por piedra)
const NEU_FAC = {};
function neuFacetas(n, N) { const k = n + '|' + N; if (NEU_FAC[k]) return NEU_FAC[k]; let s = 0; for (const ch of n) s = s * 31 + ch.charCodeAt(0) & 0xffff;
  const out = []; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996 + s; const j = [(neuH(s, i) - 0.5) * 0.5, (neuH(i, s + 3) - 0.5) * 0.5, (neuH(s + 7, i) - 0.5) * 0.5];
    out.push(nv.uni([Math.cos(a) * r + j[0], y + j[1], Math.sin(a) * r + j[2]])); }
  return (NEU_FAC[k] = out); }

// ===================== el pintor por rayos =====================
// Para cada píxel, el rayo de la cámara toca la piedra más cercana. La cara tallada da la luz en cinco tonos y la junta da la grieta.
// Encima van las calcomanías de la superficie (núcleos, cuerdas, ojos, boca y arena), que giran solas con su piedra.
const NEU_RX = { x0: -40, x1: 40, y0: -72, y1: 6 };
function neuPintaRayos(c, P, V, pase) {
  const cam = neuCam(V), M = neuModelo(P), L = M.L, W = NEU_RX.x1 - NEU_RX.x0, H = NEU_RX.y1 - NEU_RX.y0, n = W * H;
  const zb = new Float32Array(n).fill(-1e9), id = new Int16Array(n).fill(-1), col = new Uint8ClampedArray(n * 4), em = new Uint8Array(n), nor = new Float32Array(n * 3), tono = new Int8Array(n), mat = [];
  // cada piedra a la cámara. Matriz local, dirección del rayo en local y caja en la pantalla
  { const tc = L.find(q => q.n === 'tronco'), cc = cam.aCam(tc.c); P._pechoX = cc[0]; P._pechoY = -cc[1]; }
  const D = cam.dir, pr = L.map((q, i) => { const Mi = q.u.map((u, j) => nv.mul(u, 1 / q.r[j])), cc = cam.aCam(q.c), R = Math.max(q.r[0], q.r[1], q.r[2]);
    mat[i] = q.m; return { q, Mi, qd: Mi.map(m => nv.dot(m, D)), bx0: cc[0] - R - 1, bx1: cc[0] + R + 1, by0: -cc[1] - R - 1, by1: -cc[1] + R + 1, F: q.N ? neuFacetas(q.n, q.N) : null }; });
  for (let py = 0; py < H; py++) { const sy = NEU_RX.y0 + py + 0.5, Yc = -sy;
    for (let px = 0; px < W; px++) { const sx = NEU_RX.x0 + px + 0.5, O = cam.orig(sx, Yc); let best = -1e9, bi = -1, bq = null;
      for (let i = 0; i < pr.length; i++) { const p = pr[i]; if (sx < p.bx0 || sx > p.bx1 || sy < p.by0 || sy > p.by1) continue;
        const o = nv.sub(O, p.q.c), q0 = [nv.dot(p.Mi[0], o), nv.dot(p.Mi[1], o), nv.dot(p.Mi[2], o)], qd = p.qd, A = qd[0] * qd[0] + qd[1] * qd[1] + qd[2] * qd[2], B = q0[0] * qd[0] + q0[1] * qd[1] + q0[2] * qd[2], C = q0[0] * q0[0] + q0[1] * q0[1] + q0[2] * q0[2] - 1, dis = B * B - A * C;
        if (dis < 0) continue; const t = (-B + Math.sqrt(dis)) / A; if (t > best) { best = t; bi = i; bq = [q0[0] + qd[0] * t, q0[1] + qd[1] * t, q0[2] + qd[2] * t]; } }
      if (bi < 0) continue; const k = py * W + px; zb[k] = best; id[k] = bi; neuSombrea(k, pr[bi], bq, P, cam, col, em, nor, tono, sx, sy); } }
  // la línea de dentro. Lo que queda justo detrás del borde de otra piedra se oscurece, como en el píxel
  if (pase !== 'nor') for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) { const k = py * W + px; if (id[k] < 0 || em[k] || tono[k] === 0) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = px + dx, y = py + dy; if (x < 0 || y < 0 || x >= W || y >= H) continue; const j = y * W + x; if (id[j] >= 0 && id[j] !== id[k] && zb[j] > zb[k] + 2.2 && !/^(poste|cuerda|nucleo)/.test(pr[id[j]].q.n)) { const Pl = neuPal(pr[id[k]].q, P); col[k * 4] = Pl[0][0]; col[k * 4 + 1] = Pl[0][1]; col[k * 4 + 2] = Pl[0][2]; tono[k] = 0; break; } } }
  // al lienzo, con el pase que pide el horneado
  const img = new ImageData(W, H), d = img.data;
  for (let k = 0; k < n; k++) { if (id[k] < 0) continue; const i = k * 4; d[i + 3] = 255;
    if (pase === 'emis') { const e = em[k] ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = e; }
    else if (pase === 'nor') { let x = nor[k * 3] * 0.78, y = nor[k * 3 + 1] * 0.78; const l = Math.hypot(x, y); if (l > 0.85) { x *= 0.85 / l; y *= 0.85 / l; } const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)); d[i] = (x * 0.5 + 0.5) * 255; d[i + 1] = (y * 0.5 + 0.5) * 255; d[i + 2] = (z * 0.5 + 0.5) * 255; }
    else { const f = P.flash || 0; d[i] = col[i] + (255 - col[i]) * f; d[i + 1] = col[i + 1] + (255 - col[i + 1]) * f; d[i + 2] = col[i + 2] + (255 - col[i + 2]) * f; } }
  const tmp = neuLienzo(W, H); tmp.getContext('2d').putImageData(img, 0, 0);
  if (P.ripple) { c.save(); for (let y = 0; y < H; y++) { const dx = Math.round(Math.sin(y * 0.45 - (P.t || 0) * 32) * P.ripple); c.drawImage(tmp, 0, y, W, 1, NEU_RX.x0 + dx, NEU_RX.y0 + y, W, 1); } c.restore(); }
  else c.drawImage(tmp, NEU_RX.x0, NEU_RX.y0);
  return M;
}
const NEU_LZ = {}; function neuLienzo(w, h) { let c = NEU_LZ.c; if (!c) c = NEU_LZ.c = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
// La paleta de una piedra según su material, la ignición y la antimateria
function neuPal(q, P) { if (q.m[0] === 'q' && q.m.length === 2) { const i = +q.m[1], w = P.wQ === i ? neuCl(P.wSpark || 0, 0, 1) : 0, k = i + '|' + Math.round(w * 6); NEU_DEC.pq = NEU_DEC.pq || {}; return NEU_DEC.pq[k] || (NEU_DEC.pq[k] = neuPalQ(w ? kitMezcla(NEU_Q[i].col, BIBLIA.debil, w) : NEU_Q[i].col)); }
  if (q.m === 'roca') { const a = P.anti ? NEU_PAL.rocaA : NEU_PAL.roca, b = P.anti ? NEU_PAL.fuegoA : NEU_PAL.fuego, k = neuSu(((P.ign || 0) - 0.5) / 0.32); return k <= 0 ? a : k >= 1 ? b : a.map((c, i) => neuLerp(c, b[i], k)); } return NEU_PAL[q.m] || NEU_PAL.roca; }
// La luz de un píxel. La cara tallada, la grieta, la ignición y las calcomanías
function neuSombrea(k, p, q, P, cam, col, em, nor, tono, sx, sy) {
  const Q = p.q, Pl = neuPal(Q, P), rm = (Q.r[0] + Q.r[1] + Q.r[2]) / 3, s = nv.uni(q);
  let nl = q, grieta = 0, fi = 0;
  if (p.F) { let d1 = -2, d2 = -2, i1 = 0; for (let i = 0; i < p.F.length; i++) { const v = nv.dot(s, p.F[i]); if (v > d1) { d2 = d1; d1 = v; i1 = i; } else if (v > d2) d2 = v; }
    fi = i1; nl = nv.mez(p.F[i1], s, 0.3); const sep = 3.5 / Math.sqrt(p.F.length), w = 0.5 * sep / rm; if (d1 - d2 < w) grieta = 1; }
  // la normal en el cuerpo y en la cámara
  const nb = nv.uni([Q.u[0][0] * nl[0] / Q.r[0] + Q.u[1][0] * nl[1] / Q.r[1] + Q.u[2][0] * nl[2] / Q.r[2], Q.u[0][1] * nl[0] / Q.r[0] + Q.u[1][1] * nl[1] / Q.r[1] + Q.u[2][1] * nl[2] / Q.r[2], Q.u[0][2] * nl[0] / Q.r[0] + Q.u[1][2] * nl[1] / Q.r[1] + Q.u[2][2] * nl[2] / Q.r[2]]);
  const nc = nv.uni(cam.aCam(nb)); let l = nv.dot(nc, NEU_LUZ) + (p.F ? (neuH(fi, rm * 13) - 0.5) * 0.08 : 0);
  let t = l < -0.08 ? 0 : l < 0.28 ? 1 : l < 0.6 ? 2 : l < 0.86 ? 3 : 4; if (Q.m === 'roca' && t === 4 && l < 0.93) t = 3;
  let c = Pl[t], e = (Q.m === 'gluon' || (Q.m[0] === 'q' && Q.m.length === 2)) ? 1 : 0;
  // la grieta. Oscura en la piedra fría, de lava cuando se enciende. Se enciende desde el pecho hacia fuera
  if (grieta && Q.m === 'roca') { const dist = Math.hypot(sx - (P._pechoX || 0), sy - (P._pechoY || -28)) / 30 + neuH(fi + rm * 7, 3) * 0.35, ig = P.ign || 0, g = neuCl((ig * 1.75 - dist) / 0.2, 0, 1) * (1 - 0.55 * neuSu((ig - 0.82) / 0.18));
    if (g > 0.05) { c = neuLerp(NEU_PAL.lava, NEU_PAL.lavaC, neuCl(g - 0.5, 0, 1) * 1.6); e = g > 0.35 ? 1 : 0; t = 4; } else { c = Pl[Math.max(0, t - 2)]; t = Math.max(0, t - 2); } }
  // las calcomanías
  const dc = neuCalco(Q, q, P, sx, sy); if (dc) { c = dc.c; e = dc.e ? 1 : e; t = dc.t === undefined ? t : dc.t; if (dc.n) { const n2 = nv.uni(cam.aCam(dc.n)); nc[0] = n2[0]; nc[1] = n2[1]; nc[2] = n2[2]; } }
  col[k * 4] = c[0]; col[k * 4 + 1] = c[1]; col[k * 4 + 2] = c[2]; em[k] = e; tono[k] = t; nor[k * 3] = nc[0]; nor[k * 3 + 1] = nc[1]; nor[k * 3 + 2] = nc[2];
}
// Lo que va pintado sobre la piedra. q son las coordenadas locales de la piedra (en la esfera unidad multiplicada por sus radios se mide en texeles)
const NEU_DEC = {};
function neuCalco(Q, q, P, sx, sy) {
  if (Q.m === 'vidrio') return neuArena(Q, q, P);
  const tex = (v) => [v[0] * Q.r[0], v[1] * Q.r[1], v[2] * Q.r[2]];
  if (Q.pecho) {      // el hueco del pecho donde van los tres núcleos. Oscuro por dentro, con el borde de piedra más claro
    const C = NEU_DEC.pecho || (NEU_DEC.pecho = neuPechoLocal()), p = tex(q), dz = Math.hypot(p[0] - C.c[0], p[1] - C.c[1], p[2] - C.c[2]);
    if (dz > 9.4 || q[1] < 0.2) return null; const Pl = neuPal(Q, P);
    if (dz > 8.2) { const lado = (p[0] - C.c[0]) * 0.6 - (p[2] - C.c[2]) * 0.8; return { c: Pl[lado > 0 ? 1 : 3], t: lado > 0 ? 1 : 3 }; }      // el bisel, claro arriba a la izquierda
    const brillo = P.ign > 0.05 ? neuLerp(Pl[0], NEU_PAL.lava, Math.min(1, P.ign * 1.4) * 0.8) : neuLerp(Pl[0], NEU_PAL.hueco, dz < 6.5 ? 0.55 : 0.25); return { c: brillo, t: 0, e: P.ign > 0.4 ? 1 : 0 };
  }
  if (Q.cara) {      // los ojos, hundidos bajo la ceja. Blancos con su pupila, que mira a donde mira el gólem
    const E = NEU_DEC.ojos || (NEU_DEC.ojos = neuOjosLocal()), p = tex(q), est = P.ojos || 'normal';
    for (const s of [0, 1]) { const O = E[s], dx = p[0] - O[0], dy = p[2] - O[2]; if (Math.abs(p[1] - O[1]) > 2.5 || Math.abs(dx) > 2.2 || Math.abs(dy) > 2.4) continue;
      const cierra = est === 'muere' ? 0.25 : est === 'cortado' ? 0.5 : est === 'recibe' ? 0.35 : P.parpadeo ? 0.2 : 1, enf = est === 'avisa' || est === 'ataca';
      const arriba = (enf ? 0.45 - (s ? -1 : 1) * dx * 0.35 : 1.05) * (cierra < 1 ? cierra : 1), abajo = (enf ? -0.8 : -1.05) * cierra;      // con enfado el párpado baja hacia dentro
      if (Math.abs(dx) <= 1.45 && dy <= arriba && dy >= abajo) { const mx = (P.miraX || 0) * 0.6; if (cierra > 0.4 && Math.abs(dx - mx) < 0.75 && dy < 0.25) return { c: NEU_PAL.pupila, t: 0 }; return { c: P.ojosCol || NEU_PAL.blanco, e: 1, t: 4 }; } }
    return null; }
  if (Q.boca) { const p = tex(q); if ((P.ojos === 'ataca' || P.ojos === 'avisa') && q[1] > 0.6 && Math.abs(p[0]) < 2.2 && Math.abs(p[2] + 0.3) < 0.75) return { c: NEU_PAL.pupila, t: 0 }; return null; }      // ruge al embestir
  return null;
}
// Dónde caen los núcleos y el hueco del pecho en la piedra del tronco, en texeles locales
function neuPechoLocal() { const r = [14.5, 10.5, 12.5], sup = (a, h) => { const x = a / r[0], z = h / r[2], y = Math.sqrt(Math.max(0.05, 1 - x * x - z * z)); return [a, y * r[1], h]; };
  return { c: sup(0, -4.0), n: [sup(-4.2, -1.3), sup(4.2, -1.3), sup(0, -7.4)] }; }
function neuOjosLocal() { const r = [6.6, 6.1, 6.5], sup = (a, h) => { const x = a / r[0], z = h / r[2], y = Math.sqrt(Math.max(0.05, 1 - x * x - z * z)); return [a, y * r[1], h]; }; return [sup(-2.9, 0.6), sup(2.9, 0.6)]; }
// La arena del reloj. P.arena es lo que queda arriba (de 1 a 0). Con P.vacia el vidrio va sin arena (la sala la pinta encima)
function neuArena(Q, q, P) {
  if (P.vacia || P.arena === undefined) return null; const f = neuCl(P.arena, 0, 1), rho = Math.hypot(q[0], q[1]), y = q[2], anti = !!P.anti;
  const hTop = Math.pow(f, 0.62) * 0.92, hBot = Math.pow(1 - f, 0.62) * 0.92, flujo = f > 0.002 && f < 0.998;
  let es = false;
  if (!anti) { if (Q.bulbo === 1) es = y < -1 + 2 * hTop - 0.28 * (1 - rho * rho) * (flujo ? 1 : 0); else es = y < -1 + 2 * hBot + 0.32 * (1 - rho) * (hBot > 0.05 ? 1 : 0) || (flujo && rho < 0.2 && y < 0.95); }
  else { if (Q.bulbo === 1) es = y > 1 - 2 * hBot + 0 || (flujo && rho < 0.2 && y > -0.95); else es = y > 1 - 2 * hTop; }      // al revés. Empieza abajo y sube
  if (!es) return null; const l = -q[0] * 0.55 + q[2] * 0.4 + 0.2, t = l > 0.55 ? 3 : l > 0.05 ? 2 : 1; return { c: NEU_PAL.arena[t], e: f < 0.15 && !anti ? 1 : 0, t };
}

// ===================== los estados =====================
// Lo que llega de fuera. El horneado y la hoja de vistas lo ponen arriba en o, la sala y las pruebas en o.extra
function neuX(o) { const X = {}; if (!o) return X; for (const k of ['vacia', 'arena', 'ign', 'vista', 'pase']) { if (o.extra && o.extra[k] !== undefined) X[k] = o.extra[k]; if (o[k] !== undefined) X[k] = o[k]; } return X; }
// La pose de cada estado. u va de 0 a 1 dentro del estado y te es el tiempo dentro de él
function neuParams(e, te, u, o) {
  const X = neuX(o), t = (o && o.t !== undefined) ? o.t : te;
  const P = { t: te, lean: 0.14, twist: 0, roll: 0, bob: 0, sq: 1, esc: 1, headTurn: 0, headTilt: 0, arms: [{}, {}], legs: [{}, {}], ign: 0, flash: 0, ojos: 'normal', anti: !!(o && o.anti), wQ: 2 };
  P.parpadeo = (Math.floor(t * 0.7) % 5 === 0 && (t * 0.7) % 1 < 0.1);
  // la arena de la vitrina. Se vacía poco a poco en el bucle de la ficha. En la sala la pinta el juego encima
  P.arena = X.arena !== undefined ? X.arena : 1 - ((t / 11) % 1) * 0.85; P.vacia = !!X.vacia;
  const anda = (ph, k) => { const s = Math.sin(ph * 6.2832), c = Math.cos(ph * 6.2832); k = k === undefined ? 1 : k;
    P.legs = [{ f: 3.6 * s * k, lift: Math.max(0, c) * 2.2 * k }, { f: -3.6 * s * k, lift: Math.max(0, -c) * 2.2 * k }];
    P.arms = [{ f: -4.6 * s * k, up: Math.max(0, -s) * 2.6 * k }, { f: 4.6 * s * k, up: Math.max(0, s) * 2.6 * k }];
    P.bob = (Math.abs(c) * 1.2 - 0.6) * k; P.twist = 0.07 * s * k; P.roll = 0.035 * s * k; };
  if (e === 'nace') { const k = neuSu(u); P.esc = 0.35 + 0.65 * k; P.flash = 0.85 * (1 - k); P.lean = 0.14 + 0.3 * (1 - k); P.headTilt = -0.2 * (1 - k); }
  else if (e === 'pose') { const ph = (te % 2.4) / 2.4, mira = neuSu((ph - 0.18) / 0.14) * (1 - neuSu((ph - 0.7) / 0.14));
    P.bob = 0.55 * Math.sin(te * 2.6); P.headTurn = 0.62 * mira; P.headTilt = 0.18 * mira; P.roll = 0.1 * mira; P.miraX = -mira; P.arms[0].up = 1.2 * mira; P.lean = 0.12 + 0.02 * Math.sin(te * 2.6); }
  else if (e === 'avanza') { anda((te % 1.15) / 1.15); P.lean = 0.17; }
  else if (e === 'avisa') { const k = neuSu(u / 0.85); P.lean = 0.16 + 0.3 * k; P.twist = 0.4 * k; P.roll = 0.17 * k; P.headTilt = -0.12 * k; P.legs = [{ f: -3.2 * k, sp: 1 * k }, { f: 2.6 * k, sp: 0.6 * k }]; P.arms = [{ tuck: 0.55 * k, up: 1.5 * k }, { tuck: 0.85 * k }]; P.ojos = 'avisa'; if (u > 0.55) P.sx = (Math.floor(te * 40) % 2 ? 0.6 : -0.6); }
  else if (e === 'ataca') { if (u < 0.45) { const k = neuSu(u / 0.15); P.lean = 0.46 + 0.12 * k; P.twist = 0.4 + 0.12 * k; P.roll = 0.17 + 0.06 * k; P.legs = [{ f: -5 * k, lift: 1.5 * k }, { f: 4.8 * k, sp: 0.6 }]; P.arms = [{ tuck: 0.6, up: 1.5, f: -3 }, { tuck: 1 }]; P.headTilt = -0.15; P.ojos = 'ataca'; P.sq = 1 - 0.04 * k; }
    else { const k = neuSu((u - 0.45) / 0.55), w = 1 - k; P.lean = 0.14 + 0.44 * w + 0.06 * Math.sin(k * 7) * w; P.twist = 0.52 * w; P.roll = 0.23 * w; P.legs = [{ f: -5 * w }, { f: 4.8 * w }]; P.arms = [{ tuck: 0.6 * w, f: -3 * w }, { tuck: w }]; P.bob = -1.2 * Math.sin(k * 3.14); P.ojos = k < 0.5 ? 'ataca' : 'normal'; } }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.6); P.lean = 0.14 - 0.3 * k; P.sq = 1 - 0.07 * k; P.sx = Math.round(-2.5 * k); P.ojos = 'recibe'; P.headTilt = 0.25 * k; }
  else if (e === 'atraviesa') { P.ripple = 1.4 * (1 - u); P.ojos = 'normal'; }
  else if (e === 'cortado') { const w = 1 - 0.45 * u; P.twist = 0.26 * Math.sin(te * 9) * w; P.roll = 0.12 * Math.sin(te * 7 + 1) * w; P.lean = 0.06; P.headTilt = -0.28; P.headTurn = 0.2 * Math.sin(te * 5); P.arms = [{ up: 2.5, f: -2 }, { up: 2.5, f: -2 }]; P.ojos = 'cortado'; P.sx = Math.round(Math.sin(te * 14) * 1.2); }
  else if (e === 'transforma') { const k = neuSu(u / 0.8); P.ign = neuSu((u - 0.12) / 0.78); P.wSpark = neuCl(1 - Math.abs(u - 0.32) / 0.16, 0, 1); P.lean = 0.14 - 0.18 * k; P.headTilt = 0.32 * k; P.arms = [{ up: 5 * k, f: 2 * k }, { up: 5 * k, f: 2 * k }]; P.arena = 0; P.sx = u < 0.9 ? (Math.floor(te * 36) % 2 ? 1 : -1) * Math.round(0.4 + 0.8 * k) : 0; P.flash = u > 0.86 ? (u - 0.86) / 0.14 * 0.55 : 0; P.ojosCol = kitHexRGB(P.ign > 0.6 ? '#ffe2a0' : '#ffffff'); }
  else if (e === 'muere') { P.ign = neuSu(u / 0.42); P.wSpark = neuCl(1 - Math.abs(u - 0.16) / 0.12, 0, 1); P.arena = 0; P.esc = u < 0.5 ? 1 : 1 - 0.85 * neuSu((u - 0.5) / 0.5); P.flash = u < 0.5 ? 0.15 * P.ign : 0.4 + 0.6 * neuSu((u - 0.5) / 0.4); P.ojos = 'muere'; P.headTilt = 0.3 * P.ign; P.arms = [{ up: 4 * P.ign }, { up: 4 * P.ign }]; }
  if (X.ign !== undefined) P.ign = X.ign;
  return P;
}
const kitHexRGB = (h) => kitRGB(h);

// Lo que llama el kit. Con o.vista pinta una de las cinco vistas de la sala. Sin ella, la ficha, de tres cuartos de frente
function neutronPinta(c, e, te, caja, o) {
  const P = neuParams(e, te, o.u, o), X = neuX(o), pase = X.pase || 'color', V = X.vista !== undefined ? X.vista : 135;
  neuPintaRayos(c, P, V, pase);
}

// ===================== las vistas de la sala =====================
// Ocho vistas dibujadas (0 de espaldas, 45, 90 de lado mirando a la derecha, 135, 180 de frente, 225, 270 de lado mirando a la izquierda y 315).
// Las tres últimas no son el espejo de otras. El reloj de arena está en el hombro derecho y en espejo saltaba al izquierdo.
// Por vista quieto 1, andar 8, aviso de la embestida 4, embestida 4, recuperarse 3, cortado 3 y la ignición 6. El golpe va por código (m9Spr).
// El vidrio del reloj va vacío en los cuadros. La arena la pinta la sala encima, porque cae con el reloj de cada neutrón.
const NEU_DUR = { nace: 0.7, avanza: 2.3, avisa: 0.78, ataca: 0.8, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1.2, muere: 1.4, pose: 2.4 };
const NEU_VISTAS = { pre: 'nt15', v: [0, 45, 90, 135, 180, 225, 270, 315], lado: 90,      // ocho vistas dibujadas, sin espejo. El reloj va siempre en el hombro derecho
  n: { q: 1, m: 8, v: 4, a: 4, r: 3, c: 3, t: 6 },
  hornea(v, st, i) { const X = { vacia: true };
    if (st === 'q') return { e: 'pose', te: 0.12, t: 0.5, extra: X };
    if (st === 'm') return { e: 'avanza', te: i * 1.15 / 8, t: 0.5, extra: X };
    if (st === 'v') return { e: 'avisa', te: (i + 0.5) / 4 * NEU_DUR.avisa, t: 0.5, extra: X };
    if (st === 'a') return { e: 'ataca', te: (i + 0.5) / 4 * 0.36, t: 0.5, extra: X };
    if (st === 'r') return { e: 'ataca', te: NEU_DUR.ataca * (0.52 + i * 0.16), t: 0.5, extra: X };
    if (st === 'c') return { e: 'cortado', te: 0.05 + i * 0.7 / 3, t: 0.5, extra: X };
    if (st === 't') return { e: 'transforma', te: (i + 0.5) / 6 * NEU_DUR.transforma * 0.92, t: 0.5, extra: X };
    return null; } };

// ===================== la ficha =====================
const NEUTRON_FICHA = {
  familia: 'bariones', papel: 'normal', nivel: 2,
  n: 'Grey Golem', real: 'Neutron', simbolo: 'n',
  carga: 0, masaMeV: 939.5654219, vidaS: 878.3, quarks: ['u', 'd', 'd'], sabor: null,
  clase: 'mediano', anti: false, gemelo: null, monstruo: 'neutron', vistas: NEU_VISTAS,
  vitrina: { pinta: neutronPinta, estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'], dur: NEU_DUR },
  pruebas: {
    foton: { efecto: 'poco', linea: 'Little damage. It has no overall charge. The Photon touches only a little the charged quarks inside it.' },
    gluon: { efecto: 'doble', linea: 'Double damage. The strong force pulls on its three quarks.' },
    w: { efecto: 'transforma', linea: 'Changes it. A down quark becomes an up, and out come a proton, an electron and an antineutrino.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: [{ p: 1, productos: ['p', 'e', 'anu_e'], rot: 'n → p e⁻ ν̄ₑ' }],
  ficha: {
    lema: 'Free, it lasts about fifteen minutes.',
    que: 'One up quark and two down quarks, with no net charge. Inside a nucleus it can last forever, but alone it turns into a proton.',
    dato: 'Its lifetime depends on how it is measured. Neutrons kept in a bottle live 878 seconds on average. Neutrons counted in a beam seem to live about 888. Nobody knows why yet.',
    masaComp: 'just over a proton',
    beat: { foton: 'Weak', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE n 20. NIGHT 2. HALL B.',
      vis: 'A grey golem walked out of the flash with an hourglass on its shoulder, the sand already falling.',
      varela: 'Neutron. It weighs a little more than a proton, by about 0.14 %. Inside a nucleus it can last forever. Free, it lasts about 15 minutes on average, then becomes a proton, an electron and an antineutrino. James Chadwick found it in 1932.',
      souto: 'The Grey Golem. Watch the hourglass. When the sand runs out it decays and becomes an orange proton golem. It charges leading with the other shoulder.',
      tu: (st) => 'Seen ' + (st.vistos || 0) + '. Measured ' + (st.medidos || 0) + '. ' + ((st.decaidos || 0) ? 'I watched ' + st.decaidos + ' run out of sand and turn orange.' : 'I have not seen the sand run out yet.'),
      frag: { n: 20, arco: 1, noche: 2, sala: 'B', txt: 'Weld twelve reads normal every morning. At midnight its resistance climbs again, along the same curve as Night 1, to the same decimal. Nobody has touched it. The repair crew says it is as if the weld remembers.' },
    },
    physics: [
      ['What it is', 'One up quark and two down quarks. No charge, and a hair heavier than the proton.'],
      ['Why it decays', 'It weighs a tiny bit more than a proton. Alone, a down quark turns into an up and gives off a W, which becomes an electron and an antineutrino. In most nuclei there is no energy to spare.'],
    ],
    hall: [
      ['In the hall', 'Each neutron carries an hourglass. When the sand runs out, the grey golem glows orange and becomes a proton.'],
      ['How to fight it', 'The Photon barely touches it. The Gluon does double damage. When it drops its left shoulder, step off the grey lane.'],
    ],
    history: { fecha: '1932', quien: 'James Chadwick', donde: 'Cavendish Laboratory, Cambridge', imagen: 'Polonium, beryllium and a block of paraffin wax.',
      txt: ['In February 1932 James Chadwick hit beryllium with alpha particles from polonium. The beryllium gave off unknown rays, which he aimed at paraffin wax. They knocked out protons far harder than light could. It had to be a neutral particle about as heavy as a proton. He needed about two weeks and won the Nobel Prize in 1935.',
        'In 1951 John Robson at Chalk River caught free neutrons turning into protons and timed them. Half were gone in about 13 minutes.'] },
    rigour: {
      real: ['Its mass, its quarks, its average life of 878 seconds, almost 15 minutes, and its decay into a proton, an electron and an antineutrino.', 'Bottle and beam timings really disagree by about ten seconds.'],
      game: ['A real free neutron lives about fifteen minutes. Here the hourglass runs about forty times fast.', 'A real decay gives no warning. Each neutron goes at a random moment. The sand that shows when is invented for the game.', 'A neutron has no stone, no face and no hourglass. GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), baryons.", "J. Chadwick, Nature 129, 312 (1932).","Nobel Prize in Physics 1935, James Chadwick, nobelprize.org.",
    "J. M. Robson, Physical Review 83, 349 (1951).", "A. T. Yue et al., Physical Review Letters 111, 222501 (2013).", "F. M. Gonzalez et al., Physical Review Letters 127, 162501 (2021)."],
};
ente2('neutron', NEUTRON_FICHA);

// ===================== en la sala =====================
// Tipo propio m9 desde este archivo (como el tauón y el kaón). bots.sh no carga los ente_* y allí sigue el neutrón de siempre.
// Tabla de fuerzas Fotón 0,2, Gluon 2 y W 1, como hoy. q 3 para que, roto a golpes, deje sus tres quarks atados por la ruta de mata de juego.js
if (typeof m9Tipo === 'function') m9Tipo('neutron', { hp: NEU.hp, r: 1.15, vel: NEU.vel, rs: [24, 8], q: 3, alto: 58, an: 8, at: 16, dur: 1, cd: NEU.carga.cd, vida: NEU.vida }, [0.2, 2, 1]);
const neuF = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : M && M.frames && M.frames['nt15_v90_q'] ? 'nt15_v90_q' : 'neutron_q';
const neuLibre = () => epicoLibre('beta');      /* árbitro común */
// Lo que queda de arena arriba, de 1 al nacer a 0 cuando empieza la ignición
function neuArenaDe(m) { if (m.ign) return 0; const r0 = Math.max(0.01, (m.reloj0 || 0) - NEU.ign.vida); return m.reloj > 0 && m.reloj0 > 0 ? neuCl((m.reloj - NEU.ign.vida) / r0, 0, 1) : 1; }
// La primera vez que el paso lo ve. Sirve también para el neutrón que sale de la captura del protón o de una lambda (traen estado de otro tipo)
function neuInicia(m) {
  m.n15 = { fase: null, t0: G.t }; m.ign = m.ign || null; m.dist = m.dist || 0; m.hpAnt = m.hp; m.fase = azar(); if (m.est === 'ataca') { m.est = 'vive'; m.q = 0; }
  if (!(m.reloj > 0)) m.reloj = vidaDe('neutron'); m.reloj0 = Math.max(m.reloj, NEU.ign.vida + 0.5); if (m.reloj < NEU.ign.vida + 0.5) m.reloj = m.reloj0;
}
// La ignición. La arena se ha acabado (por = 'vida') o la W la adelanta (por = 'w'). dur segundos de grietas encendidas antes de ser protón
function neuEnciende(m, por, dur) {
  if (m.ign || m.muerto) return; if (!m.n15) neuInicia(m); m.ign = { t0: G.t, t1: G.t + dur, por, dur }; m.est = 'vive'; m.q = 0; if (m.n15) m.n15.fase = null;
  const p = pies(m.x, m.y, 1.4); chispas(p[0], p[1], 10, NEU_PAL.lava.map(v => v / 255), [1, 0.5, 0.15], 30, 110, -Math.PI / 2, 1.4, 120, 0.4);
  if (por === 'vida') { SON.carga && SON.carga(dur, m.x, m.y); texto(m.x, m.y + 3.6, 'the sand ran out', [1, 0.7, 0.35]); }
}
// El neutrón se vuelve protón en el mismo monstruo, como antes en juego.js. El paso del protón (ente_proton.js) lo recoge solo
function neuVuelveProton(m) {
  const I = m.ign, por = I ? I.por : 'vida', k = clave(m), anti = !!m.anti, J = G.J, x = m.x, y = m.y, capt = !!m.capt;
  if (por === 'vida') { G.decaidos[k] = (G.decaidos[k] || 0) + 1; G.decaen++; }
  const f = m.hp / NEU.hp; m.t = 'proton'; m.hp = Math.max(1, (TIPOS.proton ? TIPOS.proton.hp : 90) * f); m.hpAnt = m.hp; m.reloj = 0; m.reloj0 = 0; m.est = 'vive'; m.q = 0; m.z = 0; m.cd = ent(2, 3); m.capt = false; m.deNeutron = G.t;
  m.n15 = null; m.ign = null; if (por === 'w') { m.tCambio = G.t; m.wMarca = G.t; }
  // el electrón sale vivo y el antineutrino es la flecha de la energía que falta. Salen hacia lados distintos
  const a = azar() * 6.283, e = engendra('chispa', clamp(x + Math.cos(a) * 1.3, -LIM.x, LIM.x), clamp(y + Math.sin(a) * 1.3, LIM.y0, LIM.y1), null, anti);
  if (!e.fantasma) { e.kx = Math.cos(a) * 9; e.ky = Math.sin(a) * 9; e.cd = ent(1.4, 2.4); e.tCambio = G.t; e.deNeutron = G.t; if (por === 'w') { e.deW = G.t; e.wMarca = G.t; e.atur = 1.1 * J.m.atW; } }
  flecha(x, y, a + Math.PI + (azar() - 0.5) * 1.2, e.fantasma ? null : e, !capt);
  texto(x, y + 3.2, anti ? 'n̄ → p̄ e⁺ νₑ' : 'n → p e⁻ ν̄ₑ', [1, 0.72, 0.38]);
  SON.decae && SON.decae(x, y); SON.golpe && SON.golpe(x, y); tiembla(2.4); G.destello = Math.max(G.destello, 0.18);
  const p = pies(x, y, 1.3); chispas(p[0], p[1], 30, [1, 0.85, 0.5], [1, 0.45, 0.1], 60, 240, 0, Math.PI, 200, 0.55, 2); chispas(p[0], p[1] + 12, 14, [0.6, 0.62, 0.7], [0.25, 0.26, 0.32], 40, 170, -Math.PI / 2, 1.2, 400, 0.6, 2);
  efecto({ k: 'onda', x, y, z: 0.6, r0: 8, r1: 80, dur: 0.45, col: [1, 0.6, 0.25], gr: 2 }); efecto({ k: 'luz', x, y, z: 1.2, dur: 0.35, col: [1, 0.7, 0.35], r: 60, fz: 2.4, lf: 0.9 });
  m12Fin({ t: 'neutron', id: m.id, x, y, dur: NEU.fin, anti });
  // el momento épico. El primero del nivel que se apaga solo, sin jefe ni élite, se ve en grande y Varela da la cifra
  if (por === 'vida' && neuLibre() && NEU_S.epicoNiv !== (G.niv || 0)) { NEU_S.epicoNiv = G.niv || 0; NEU_S.epico = G.t; epicoToma('beta', 2.2); tiembla(5.5); G.destello = Math.max(G.destello, 0.45); G.parada = Math.max(G.parada, 0.08); SON.hito && SON.hito();
    efecto({ k: 'onda', x, y, z: 0.4, r0: 20, r1: 190, dur: 0.7, col: [1, 0.65, 0.3], gr: 3 }); texto(x, y + 5, 'BETA DECAY', AMAR);
    if (typeof m9Radio === 'function') m9Radio('Varela here. 878 seconds, on average. That one\'s time is up. Grab the electron.', 'varela', 6); }
}
// La embestida. Fase avisa (planta los pies y baja el hombro izquierdo, el carril gris se llena), dash (corre el carril) y recupera
function neuEmpieza(m, ux, uy) { const C = NEU.carga; m.est = 'ataca'; m.q = 0; m.hecho = false; m.n15.fase = 'avisa'; m.n15.t0 = G.t; m.lux = ux; m.luy = uy; m.n15.fijo = false; NEU_S.ultima = G.t; SON.carga && SON.carga(C.aviso, m.x, m.y); }
function neuCarril(m) { const C = NEU.carga, L = C.v * C.dash; return [m.lx0 === undefined ? m.x : m.lx0, m.ly0 === undefined ? m.y : m.ly0, (m.lx0 === undefined ? m.x : m.lx0) + m.lux * L, (m.ly0 === undefined ? m.y : m.ly0) + m.luy * L]; }
function neuAtaca(m, dt, d, ux, uy) {
  const C = NEU.carga, N = m.n15, t = G.t, J = G.J, e = t - N.t0;
  if (N.fase === 'avisa') {
    if (!N.fijo) { m.lux = ux; m.luy = uy; m.lx0 = m.x; m.ly0 = m.y; if (e >= C.fija) { N.fijo = true; } }      // apunta hasta fijar y después ya no
    if (e >= C.aviso) { N.fase = 'dash'; N.t0 = t; m.hecho = true; m.lx0 = m.x; m.ly0 = m.y; SON.embiste && SON.embiste(m.x, m.y); tiembla(1.2); }
    return; }
  if (N.fase === 'dash') {
    const x0 = m.x, y0 = m.y; m.x = clamp(m.x + m.lux * C.v * dt, -LIM.x, LIM.x); m.y = clamp(m.y + m.luy * C.v * dt, LIM.y0, LIM.y1); m.dist = (m.dist || 0) + C.v * dt;
    if (Math.floor(e * 18) !== Math.floor((e - dt) * 18)) { const p = pies(m.x, m.y); chispas(p[0], p[1], 4, [0.62, 0.64, 0.72], [0.24, 0.25, 0.32], 20, 90, -Math.PI / 2, 1.3, 300, 0.45, 1); }
    if (!N.pego && distSeg(J.x, J.y, x0, y0, m.x, m.y) < C.ancho + 0.45) { N.pego = true; if (danaJugador(C.dano, m.x, m.y, [0.75, 0.78, 0.9], 'neutron')) { G.parada = Math.max(G.parada, 0.05); tiembla(4); SON.golpe && SON.golpe(m.x, m.y); } N.fase = 'recupera'; N.t0 = t; return; }
    const pared = Math.abs(m.x) >= LIM.x - 0.01 || m.y <= LIM.y0 + 0.01 || m.y >= LIM.y1 - 0.01;
    if (e >= C.dash || pared) { N.fase = 'recupera'; N.t0 = t; if (pared) { tiembla(2); SON.aterriza && SON.aterriza(m.x, m.y); } }
    return; }
  if (N.fase === 'recupera') { if (e >= C.recupera) { m.est = 'vive'; m.q = 0; N.fase = null; N.pego = false; m.cd = ent(C.cd[0], C.cd[1]); } return; }
  m.est = 'vive'; m.q = 0;
}
// El antineutrón busca la materia, como hacía en juego.js. Si toca un neutrón, los dos se aniquilan. Si te toca a ti, también
function neuAnti(m, dt, d) {
  const T = TIPOS.neutron; if (d < T.r + 0.55) { m.muerto = true; const an = azar() * 6.283; G.gammas.push({ x: m.x, y: m.y, nx: Math.cos(an), ny: Math.sin(an), t0: G.t }); efecto({ k: 'aniq', x: m.x, y: m.y, z: 0.8, dur: 0.5, r: 1.2 }); SON.gamma(m.x, m.y); danaJugador(22, m.x, m.y, BLANCO, 'aniquilación'); return true; }
  let bd = 2.2, par = null; for (const o of G.mon) { if (o.muerto || o.anti || o.t !== 'neutron' || o.est === 'nace' || o.sale || o.ign) continue; const dd = Math.hypot(o.x - m.x, o.y - m.y); if (dd < bd) { bd = dd; par = o; } }
  if (!par) return false; if (bd < T.r * 2 + 0.25) { aniquila(m, par); return true; }
  const k = T.vel * 1.7 / bd; m.x += (par.x - m.x) * k * dt; m.y += (par.y - m.y) * k * dt; par.x += (m.x - par.x) / bd * 1.2 * dt; par.y += (m.y - par.y) / bd * 1.2 * dt; m.dist = (m.dist || 0) + T.vel * 1.7 * dt; return true;
}
// La lambda vieja de VARIANTES (de: 'neutron'). Si algo aún la saca, anda, pasa su reloj y se deshace con desintegra de juego.js, como antes
function neuLambdaPaso(m, dt, d, ux, uy) { if (m.reloj > 0) { m.reloj -= dt; if (m.reloj <= 0) { desintegra(m, false); return; } } if (d > 3) { m.x += ux * NEU.vel * dt; m.y += uy * NEU.vel * dt; m.dist = (m.dist || 0) + NEU.vel * dt; } }

// Las ocho direcciones. El estado y el número de cuadro de su vista según lo que hace, y el temblor en x
function neuCuadro(m) {
  const t = G.t, N = m.n15 || {};
  if (m.ign) { const u = clamp((t - m.ign.t0) / m.ign.dur, 0, 0.999); return ['t', Math.floor(u * 6), Math.round(Math.sin(t * 60) * (0.5 + u))]; }
  if (m.est === 'ataca' && N.fase === 'avisa') { const e = t - N.t0; return ['v', Math.min(3, Math.floor(e / NEU.carga.aviso * 4)), e > NEU.carga.fija ? Math.round(Math.sin(t * 50) * 0.8) : 0]; }
  if (m.est === 'ataca' && N.fase === 'dash') return ['a', Math.min(3, Math.floor((t - N.t0) / NEU.carga.dash * 4)), 0];
  if (m.est === 'ataca' && N.fase === 'recupera') return ['r', Math.min(2, Math.floor((t - N.t0) / NEU.carga.recupera * 3)), 0];
  if (m.tCorte && t - m.tCorte < 0.7) return ['c', Math.min(2, Math.floor((t - m.tCorte) / 0.7 * 3)), 0];
  if (m.anda) return ['m', Math.floor(((m.dist || 0) / (1.15 * NEU.vel) + (m.fase || 0)) * 8) % 8, 0];
  return ['q', 0, 0];
}
// Hacia dónde mira. Andando va a por ti y te mira de reojo. Al avisar te mira, al fijar mira su carril y no se gira hasta acabar.
// Cortado o encendiéndose no gira
function neuRumbo(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90; const N = m.n15 || {}, g = m.d8 ? m.d8.g : 180;
  if (m.ign || (m.tCorte && G.t - m.tCorte < 0.7)) return g;
  if (m.est === 'ataca' && N.fase === 'avisa' && !N.fijo) return dirElige(m, { mira: G.J, ya: true, hist: 6 });
  if (m.est === 'ataca' && (N.fase === 'avisa' || N.fase === 'dash')) return dirElige(m, { dx: m.lux, dy: m.luy, ya: true, hist: 5 });
  if (m.est === 'ataca') return g;
  return m.anda ? dirElige(m, { hacia: G.J, peso: 0.8 }) : dirElige(m, { mira: G.J });
}
// Dónde cae el reloj en cada cuadro, para pintar la arena encima. Texeles desde el pie, sin espejo. Se calcula una vez por cuadro
const NEU_ANC = {};
function neuAncla(V, st, i) {
  const k = V + st + i; if (NEU_ANC[k] !== undefined) return NEU_ANC[k];
  const h = NEU_VISTAS.hornea(V, st, i); if (!h) return (NEU_ANC[k] = null); const P = neuParams(h.e, h.te, h.te / (NEU_DUR[h.e] || 1), { t: h.t, extra: h.extra }), M = neuModelo(P), cam = neuCam(V);
  const b = [0, 1].map(j => M.L.find(q => q.n === 'bulbo' + j)), c = b.map(q => cam.aCam(q.c)), pt = c.map(v => [v[0], -v[1]]);
  // si algo del cuerpo tapa el centro de un bulbo, ese bulbo no se ve
  const ve = c.map((cc, j) => { const O = cam.orig(cc[0], cc[1]), D = cam.dir; let tope = -1e9; for (const q of M.L) { if (/^(bulbo|tapa|poste)/.test(q.n)) continue; const Mi = q.u.map((u, jj) => nv.mul(u, 1 / q.r[jj])), o = nv.sub(O, q.c), q0 = Mi.map(r => nv.dot(r, o)), qd = Mi.map(r => nv.dot(r, D)), A = nv.dot(qd, qd), B = nv.dot(q0, qd), C = nv.dot(q0, q0) - 1, dis = B * B - A * C; if (dis >= 0) tope = Math.max(tope, (-B + Math.sqrt(dis)) / A); } return tope > cc[2] + 1.5 ? 0 : 1; });
  const ax = [pt[1][0] - pt[0][0], pt[1][1] - pt[0][1]], L = Math.hypot(ax[0], ax[1]) || 1;
  return (NEU_ANC[k] = { b0: pt[0], b1: pt[1], ax: [ax[0] / L, ax[1] / L], rb: 3.4 * (P.esc || 1), ve }); }
// La arena en la sala. Un trozo de círculo en cada bulbo y el hilo que cae. f es lo que queda en el bulbo de salida.
// El antineutrón la tiene al revés. La arena se pega arriba de cada bulbo y sube del de abajo al de arriba
function neuArenaSala(bx, by, A, esp, ex, ey, f, anti, orden, glow) {
  const sg = esp ? -1 : 1, P = (p) => [bx + sg * p[0] * ex, by + p[1] * ey], ax = [sg * A.ax[0], A.ax[1]], sd = [-ax[1], ax[0]], r = A.rb - 0.7, hS = Math.pow(f, 0.62) * 0.92, hD = Math.pow(1 - f, 0.62) * 0.92;
  const colA = [0.85, 0.64, 0.3, 1], colB = [0.98, 0.84, 0.52, 1], colC = [1, 0.95, 0.75, 1];
  const loc = (c, x, y) => [c[0] + (sd[0] * x + ax[0] * y) * r, c[1] + (sd[1] * x + ax[1] * y) * r];      // x de lado, y hacia arriba del reloj, en radios
  // el trozo de bulbo por debajo (o por encima, si arriba) de la cuerda y = yl, con un pico de arena en medio si pico
  const trozo = (c, yl, arriba, pico) => { const ya = neuCl(yl, -1, 1); if (arriba ? ya > 0.94 : ya < -0.94) return; const x0 = Math.sqrt(Math.max(0, 1 - ya * ya)), a0 = Math.atan2(ya, x0), a1 = Math.PI - a0;
    const pts = [loc(c, 0, (ya + (arriba ? 1 : -1)) / 2)], cols = [colB], span = arriba ? a1 - a0 : -(2 * Math.PI - (a1 - a0));
    for (let i = 0; i <= 12; i++) { const a = a0 + span * i / 12; pts.push(loc(c, Math.cos(a), Math.sin(a))); cols.push(Math.sin(a) * (arriba ? -1 : 1) > 0.3 ? colA : colB); }
    if (pico) { pts.push(loc(c, 0, ya + (arriba ? -0.32 : 0.32))); cols.push(colC); }
    pts.push(pts[1]); cols.push(cols[1]); PIN.abanico(pts, cols, orden + 0.002, false); };
  const B0 = P(A.b0), B1 = P(A.b1), fluye = f > 0.003 && f < 0.997 && A.ve[0] && A.ve[1];
  if (!anti) { if (A.ve[1]) trozo(B1, -1 + 2 * hS, false, false); if (A.ve[0]) trozo(B0, -1 + 2 * hD, false, hD > 0.05);
    if (fluye) { const a = loc(B1, 0, -0.95), b = loc(B0, 0, -1 + 2 * hD + 0.3); PIN.linea(a[0], a[1], b[0], b[1], 1, colC, 0.95, 1); } }
  else { if (A.ve[0]) trozo(B0, 1 - 2 * hS, true, false); if (A.ve[1]) trozo(B1, 1 - 2 * hD, true, hD > 0.05);
    if (fluye) { const a = loc(B0, 0, 0.95), b = loc(B1, 0, 1 - 2 * hD - 0.3); PIN.linea(a[0], a[1], b[0], b[1], 1, colC, 0.95, 1); } }
  if (glow > 0.01) { const m = [(B0[0] + B1[0]) / 2, (B0[1] + B1[1]) / 2]; PIN.mancha(m[0], m[1], 8 + 6 * glow, 11 + 6 * glow, [1, 0.75, 0.35], 0.5 * glow, 1.5); foco(m[0] + CX, m[1] + CY, 16, [1, 0.75, 0.35], 0.9 * glow, 0.2 * glow); }
}
if (typeof M9 !== 'undefined') M9.neutron = {
  get frame0() { return neuF('nt15_v180_q'); },
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J, C = NEU.carga;
    if (NEU_S.g !== G) { NEU_S.g = G; NEU_S.epicoNiv = -1; NEU_S.ultima = -9; }      // una partida nueva empieza sin momento épico y sin ritmo pendiente
    if (m.var) { neuLambdaPaso(m, dt, d, ux, uy); return; }
    if (!m.n15) neuInicia(m);
    m12Radio(m, 'neutron', 'Grey Golem. See the hourglass on its shoulder? When the sand runs out, you\'ve got a proton. Surprise.', 'souto');
    // la ignición. Quieto, temblando, y al acabar es un protón
    if (m.ign) { m.kx *= 0.7; m.ky *= 0.7; if (t >= m.ign.t1) neuVuelveProton(m); return; }
    // su reloj. Corre a 1/γ como todo en la sala, así en la embestida la arena cae algo más despacio
    if (m.reloj > 0) { const v = m.ux15 === undefined ? 0 : Math.hypot(m.x - m.ux15, m.y - m.uy15) / Math.max(dt, 1e-4); m.ux15 = m.x; m.uy15 = m.y; m.reloj -= dt * Math.sqrt(1 - Math.min(0.97, v * v / (C_LUZ * C_LUZ)));
      if (!m.n15.tic && m.reloj - NEU.ign.vida < NEU.ign.aviso) { m.n15.tic = true; SON.carga && SON.carga(Math.max(0.3, m.reloj - NEU.ign.vida), m.x, m.y); }
      if (m.reloj <= NEU.ign.vida) { neuEnciende(m, 'vida', Math.max(0.3, m.reloj)); return; } }
    if (m.anti && m.est !== 'ataca' && neuAnti(m, dt, d)) { m.anda = true; return; }
    if (m.est === 'ataca') { neuAtaca(m, dt, d, ux, uy); m.anda = false; return; }
    if (m.tCorte && t - m.tCorte < 0.7) { m.anda = false; return; }      // cortado. Se tambalea y no anda
    // anda pesado hacia ti y se planta a unos dos metros y medio
    const quiere = d > 2.6 ? 1 : 0, v = NEU.vel * quiere; m.x += ux * v * dt; m.y += uy * v * dt; m.anda = v > 0; if (Math.abs(ux) > 0.15) m.esp = ux < 0;
    const antes = m.dist || 0; m.dist = antes + v * dt; if (Math.floor(m.dist / 1.15) !== Math.floor(antes / 1.15)) { const p = pies(m.x, m.y); chispas(p[0], p[1], 4, [0.6, 0.62, 0.7], [0.22, 0.23, 0.3], 16, 60, -Math.PI / 2, 1.2, 300, 0.35, 1); if (d < 7) tiembla(0.5); SON.pisada && SON.pisada(m.x, m.y); }
    // la embestida, con ritmo común para todos los neutrones de la sala
    if (m.cd <= 0 && d > C.dmin && d < C.dmax && t - NEU_S.ultima > C.ritmo && !G.mon.some(o => o !== m && o.t === 'neutron' && !o.muerto && o.est === 'ataca')) neuEmpieza(m, ux, uy);
  },
  // roto a golpes deja sus tres quarks atados, por la ruta de siempre de juego.js
  mata() { return false; },
  W(m) { return !m.ign && !m.capt && !m.wHecho; },
  noW: 'just captured',
  transforma(m) { const k = clave(m); m.wHecho = true; marcaW(m); G.cambios++; G.cambiados[k] = (G.cambiados[k] || 0) + 1; texto(m.x, m.y + 1.2, '+1', VIOL); SON.cambia && SON.cambia(m.x, m.y);
    if (m.var) { desintegra(m, true); evento(2, '*'); return true; }
    G.decaidos[k] = (G.decaidos[k] || 0) + 1; G.decaen++; evento(2, '*'); neuEnciende(m, 'w', NEU.ign.w); return true; },
  botMueve(m, J, huye, huyeRecta) { const N = m.n15; if (N && m.est === 'ataca' && (N.fase === 'avisa' || N.fase === 'dash')) { const L = neuCarril(m); huyeRecta(L[0], L[1], L[2], L[3], NEU.carga.ancho + 1.3, 6, N.fase === 'dash' || G.t - N.t0 > NEU.carga.fija * 0.6); } return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, N = m.n15 || {}, g = S(pies(m.x, m.y)), orden = pant(m.x, m.y)[1];
    const cu = neuCuadro(m), C = typeof dirCuadro === 'function' ? dirCuadro(NEU_VISTAS, neuRumbo(m), cu[0], cu[1], 'neutron_m0', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: 'nt15_v90_q', esp: m.esp, v: 90 };
    const esp = !!C.esp; m.esp = esp; const dx = cu[2] || 0;
    // el aviso. Un carril gris que se llena desde sus pies hasta donde llegará
    if (m.est === 'ataca' && (N.fase === 'avisa' || N.fase === 'dash')) { const L = neuCarril(m), a = S(pies(L[0], L[1])), b = S(pies(L[2], L[3])), k = N.fase === 'dash' ? 1 : clamp((t - N.t0) / NEU.carga.aviso, 0, 1);
      if (typeof fxCarril === 'function') fxCarril(a[0], a[1], b[0], b[1], NEU.carga.ancho * M.PXM, k, [0.78, 0.82, 0.95], N.fase === 'dash' ? 0.5 : 0.95); }
    // el aro violeta de lo inestable, como todos
    if (m.reloj > 0 && !m.ign && m.est !== 'nace') { const rx = 30, ry = rx * 0.42, al = 0.45 + 0.2 * Math.sin(t * 5 + m.id), gi = t * 1.4 + m.id; for (let i = 0; i < 10; i++) { const a0 = gi + 6.2832 * i / 10, a1 = a0 + 0.3; PIN.linea(g[0] + Math.cos(a0) * rx, g[1] + Math.sin(a0) * ry, g[0] + Math.cos(a1) * rx, g[1] + Math.sin(a1) * ry, 1.4, VIOL, al, 2); } }
    // el cuerpo. La lambda vieja con su tinte, el antineutrón con media vuelta de tono y la piedra más oscura
    const o = { dx, esp }; if (m.var === 'lambda' && typeof VARIANTES !== 'undefined' && VARIANTES.lambda) { o.tinte = VARIANTES.lambda.tinte; o.ex = o.ey = VARIANTES.lambda.esc; } else if (m.anti) { o.hue = [0, 180, 180]; o.tinte = [0.05, 0.04, 0.1, 0.32]; }
    m9Spr(pon, m, neuF(C.f), o);
    // la arena del reloj, en su sitio de la vista y con el mismo aplastado que el golpe
    const A = C.v !== null && C.v !== undefined && !m.var ? neuAncla(C.v, cu[0], cu[1]) : null;
    if (A) { let ex = o.ex || 1, ey = o.ey || 1; if (m.golpe > 0) { const gk = Math.min(1, m.golpe / 0.09) * (typeof golpeFl === 'function' ? golpeFl(m, t) : 1); ex *= 1 + 0.14 * gk; ey *= 1 - 0.12 * gk; }
      const p = pies(m.x, m.y, m.z || 0), f = neuArenaDe(m), bajo = !m.ign && f < 0.18 ? (0.5 + 0.5 * Math.sin(t * (10 + 30 * (0.18 - f)))) * (1 - f / 0.18) : 0;
      neuArenaSala(p[0] + dx - CX, p[1] - CY, A, esp, ex, ey, f, !!m.anti, orden, bajo); }
    // la ignición. La luz naranja que crece desde el pecho y la chispa violeta del W⁻ que sale de una d
    if (m.ign) { const u = clamp((t - m.ign.t0) / m.ign.dur, 0, 1), late = 0.7 + 0.3 * Math.sin(t * 40);
      foco(g[0] + CX, g[1] + CY - 30, 40 + 50 * u, [1, 0.6, 0.25], (0.6 + 1.8 * u) * late, 0.4 + 0.5 * u); PIN.mancha(g[0], g[1] - 26, 24 + 20 * u, 26 + 18 * u, [1, 0.6, 0.25], 0.25 + 0.45 * u, 1.5);
      if (u > 0.2 && u < 0.6) { const w = 1 - Math.abs(u - 0.4) / 0.2; PIN.mancha(g[0], g[1] - 22, 10, 10, VIOL, 0.8 * w, 1.4); PIN.anilloVivo(g[0], g[1] - 22, 4 + 22 * (u - 0.2) / 0.4, 1.5, VIOL, w); } }
  },
  // el brillo naranja que deja al volverse protón. Sigue al monstruo, que ya es el protón
  finD(f, S) { const u = clamp((G.t - f.t0) / f.dur, 0, 1), o = G.mon.find(q => q.id === f.id && !q.muerto), x = o ? o.x : f.x, y = o ? o.y : f.y, c = S(pies(x, y)), k = 1 - u;
    PIN.mancha(c[0], c[1] - 26, 30 * k + 8, 34 * k + 8, [1, 0.62, 0.28], 0.55 * k, 1.5); PIN.anilloVivo(c[0], c[1], 10 + 60 * u, 2.2 * k + 0.4, [1, 0.6, 0.25], k); foco(c[0] + CX, c[1] + CY - 24, 50 * k + 10, [1, 0.6, 0.25], 1.4 * k, 0.5 * k); },
};
// La práctica del bestiario. Textos cortos en inglés (practica.js los lee de FICHAS.neutron.practica)
if (typeof FICHAS !== 'undefined' && FICHAS.neutron) { Object.assign(FICHAS.neutron, { spr: 'nt15', cuadro: 'nt15_v135_q', tinte: null,
  practica: { fuerza: 1, n: 3, quien: 'souto',
    que: ['The grey golem is a neutron. One up quark and two down. No net charge.', 'Free, it lasts about 15 minutes. Watch the sand in its hourglass.'],
    ataca: ['It plants its feet and drops its left shoulder. A grey lane fills toward you.', 'Then it charges down the lane. Step sideways, never back.'],
    mata: ['Light barely touches it. The Gluon does double damage and stops the charge.', 'The W turns it into a proton, an electron and an antineutrino. Real radioactivity.', 'Broken, it leaves three tied quarks. Run over them before the string snaps.'],
    meta: 'Your turn. Break three neutrons and measure their quarks.' } }); }
