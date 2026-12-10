// El Omega menos, jefe del nivel 3.
// El cuerpo, la ficha y los cuadros. La pelea de la sala vive en jefe_omega.js, que va antes del kit en la construcción.
// Tres quarks extraños. Gell-Mann ordenó los bariones pesados en un triángulo de diez y en 1962 dio la carga, la masa y la extrañeza del que faltaba abajo.
// Brookhaven lo encontró en febrero de 1964 en una foto de cámara de burbujas entre unas cien mil. Se deshace por la débil, un quark extraño cada vez.
// El cuerpo. Un coloso de amatista, un gólem de cristal violeta (el violeta de la extrañeza de la biblia) con tres núcleos en el pecho y tres agujas
// grandes en la espalda, una por quark extraño. De frente su silueta es una Ω, hombros en arco y puños hacia fuera como los pies de la letra.
// La cascada se ve en el cuerpo. Ω⁻ (s s s) es cristal opaco con contorno azul de carga negativa. Ξ⁰ (u s s) pierde una aguja y se vuelve vidrio neutro.

// En la sala hay un campo magnético que sale de la pantalla. Lo que tiene carga se curva, negativas a la izquierda y positivas a la derecha,
// y si pierde energía se enrosca. Lo neutro no deja traza. Este archivo tiene tres partes. El dibujo (omCuerpo en tres ejes, que usan la ficha y
// el horneado de los cuadros), la ficha ente2 'omega' (monstruo jefeOmega) y los colores de la sala sacados de BIBLIA. Prefijo om, como jefe_omega.js.
'use strict';

// ===================== colores y cifras =====================
// Cristal de amatista desde el violeta de la extrañeza de la biblia, cinco tonos del fondo al filo. El vidrio de las fases neutras es más frío y apagado,

const OMC = (() => { const s = BIBLIA.sabor.s, M = kitMezcla;
  return { s, cri: [M(s, '#060118', 0.84), M(s, '#0e0530', 0.6), M(s, '#1c0a48', 0.24), M(s, '#ffffff', 0.28), M(s, '#ffffff', 0.78)],
    vid: ['#120c30', '#2a2462', '#463f8e', '#aa9fe4', '#f2eeff'], vena: M(s, '#ffffff', 0.62), ceja: '#0a0418', ojo: '#fff6ff', hueco: '#07021a' }; })();
const OM_NEG = BIBLIA.carga.neg.luz, OM_POSI = BIBLIA.carga.pos.luz, OM_NEU = BIBLIA.carga.neu.luz;
// Los canales del PDG 2025. Suman 1
const OM_DECAY = [
  { p: 0.678, productos: ['Lambda', 'K-'], rot: 'Ω⁻ → Λ K⁻' },
  { p: 0.236, productos: ['Xi0', 'pi-'], rot: 'Ω⁻ → Ξ⁰ π⁻' },
  { p: 0.086, productos: ['Xi-', 'pi0'], rot: 'Ω⁻ → Ξ⁻ π⁰' },
];
// Los quarks de cada paso de la cascada. Una aguja por quark extraño
const OM_QK = [['s', 's', 's'], ['u', 's', 's'], ['u', 'd', 's']];
const omCl = (v, a, b) => Math.max(a, Math.min(b, v));
const omSuave = (u) => { u = omCl(u, 0, 1); return u * u * (3 - 2 * u); };
const omH = (a, b) => { const v = Math.sin(a * 12.9898 + (b || 0) * 78.233) * 43758.5453; return v - Math.floor(v); };
const omL = (a, b, k) => a + (b - a) * k;

// ===================== el dibujo =====================
// Todo en texeles con el pie en (0, 0). Tres ejes, como el pión, el galgo y la lambda. a es lo lateral (positivo su costado izquierdo),
// d hacia donde mira y h la altura. th es hacia dónde mira en grados desde la cámara, la norma de dirección de arte (lado 64, tres cuartos 44 y 136).
// Alto de unos 125 texeles con las agujas, clase jefe (120 a 200). La ficha usa la vista de 135, que enseña la cara, el pecho y las agujas a la vez
const OM_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
function omVista(V) { const th = OM_TH[V] * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si, p: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si, -a * si + d * co] }; }      // x, y y z (z mayor, más cerca)
const OM_FICHA_V = 135;
// Las piezas del coloso. Centro (a, d, h), radios (lateral, adelante, alto) y lo cuadradas que son (2 una elipse, 3 un bloque).
// Piernas cortas y gruesas, torso enorme, cabeza hundida entre los hombros y brazos largos con los puños hacia fuera. De frente es una Ω
const OM_B = {
  pie: [13.5, 3, 6, 10.5, 12.5, 6, 3], pierna: [12.5, 0, 21, 10.5, 10, 14, 2.6], cadera: [0, -1, 38, 21, 14, 10.5, 2.6],
  torso: [0, 0, 62, 27, 17, 25, 2.3], cabeza: [0, 8, 91, 10.5, 9.5, 9.5, 2.7],
  hombro: [30, 0, 82, 15, 14, 13, 2.4], brazo: [37, 1, 65, 10.5, 10, 13.5, 2.3], ante: [41, 3, 46.5, 11.5, 11, 12.5, 2.3], puno: [44.5, 5, 27, 14, 13, 11.5, 3],
};
// El brazo derecho (s = -1, el de cerca en la vista de lado) en alto con el puño cargado, y en el golpe contra el suelo
const OM_ALZA = { brazo: [30, 6, 92], ante: [26, 9, 110], puno: [22, 11, 126] };
const OM_GOLPE = { brazo: [34, 12, 66], ante: [30, 20, 44], puno: [26, 24, 14] };
// Las agujas de cristal. pieza a la que van pegadas, desde su centro (a, d, h), hacia dónde crecen, largo y radio.
// Las tres grandes de la espalda son los tres quarks extraños (k 0, 1 y 2). Las pequeñas son la drusa de la amatista
const OM_AG = [
  { pz: 'torso', s: 0, o: [-11, -10, 26], v: [-0.36, -0.42, 0.83], L: 30, r: 4.6, q: 0 },
  { pz: 'torso', s: 0, o: [0, -12, 30], v: [0, -0.4, 0.92], L: 34, r: 5.2, q: 1 },
  { pz: 'torso', s: 0, o: [11, -10, 26], v: [0.36, -0.42, 0.83], L: 30, r: 4.6, q: 2 },
  { pz: 'hombro', s: 1, o: [1, -4, 10], v: [0.55, -0.3, 0.78], L: 15, r: 3.4 }, { pz: 'hombro', s: -1, o: [-1, -4, 10], v: [-0.55, -0.3, 0.78], L: 15, r: 3.4 },
  { pz: 'hombro', s: 1, o: [-6, -6, 9], v: [0.15, -0.55, 0.82], L: 11, r: 2.8 }, { pz: 'hombro', s: -1, o: [6, -6, 9], v: [-0.15, -0.55, 0.82], L: 11, r: 2.8 },
  { pz: 'ante', s: 1, o: [5, -4, 3], v: [0.75, -0.35, 0.55], L: 9, r: 2.4 }, { pz: 'ante', s: -1, o: [-5, -4, 3], v: [-0.75, -0.35, 0.55], L: 9, r: 2.4 },
  { pz: 'cadera', s: 0, o: [17, -9, 3], v: [0.6, -0.5, 0.6], L: 9, r: 2.4 }, { pz: 'cadera', s: 0, o: [-17, -9, 3], v: [-0.6, -0.5, 0.6], L: 9, r: 2.4 },
];
// Las piezas con la pose. paso es el ciclo de andar (0 a 1), alza sube el puño derecho, golpe lo baja al suelo, abre separa los brazos,
// inclina echa el cuerpo adelante, flota quita las piernas (la Λ con su velo)
function omPiezas(P) {
  const out = [], al = P.alza || 0, go = P.golpe || 0, ab = P.abre || 0, inc = P.inclina || 0, ph = P.paso, anda = ph !== undefined, sw = anda ? Math.sin(ph * 6.2832) : 0, bob = anda ? Math.abs(Math.cos(ph * 6.2832)) : 0;
  const pz = (k, B, s, c) => out.push({ k, s, c, r: B.slice(3, 6), n: B[6] }), h0 = anda ? -1.6 * bob : 0;
  if (!P.flota) for (const s of [1, -1]) { const ad = anda ? s * sw * 6 : 0, up = anda ? Math.max(0, s * sw) * 4 : 0;
    pz('pie', OM_B.pie, s, [s * OM_B.pie[0], OM_B.pie[1] + ad, OM_B.pie[2] + up]); pz('pierna', OM_B.pierna, s, [s * OM_B.pierna[0], OM_B.pierna[1] + ad * 0.6, OM_B.pierna[2] + up * 0.6 + h0 * 0.5]); }
  pz('cadera', OM_B.cadera, 0, [0, OM_B.cadera[1], OM_B.cadera[2] + h0]);
  pz('torso', OM_B.torso, 0, [0, OM_B.torso[1] + 2 * inc, OM_B.torso[2] + h0]);
  pz('cabeza', OM_B.cabeza, 0, [0, OM_B.cabeza[1] + 3.5 * inc, OM_B.cabeza[2] + h0 - 1.5 * inc + 1.2 * al]);
  for (const s of [1, -1]) { const der = s < 0, kA = der ? al : 0, kG = der ? go : 0, bal = anda ? -s * sw * 4 : 0;
    pz('hombro', OM_B.hombro, s, [s * (OM_B.hombro[0] + 1.5 * ab), OM_B.hombro[1] + 2 * inc, OM_B.hombro[2] + h0 + 2 * kA]);
    for (const k of ['brazo', 'ante', 'puno']) { const B = OM_B[k], f = k === 'brazo' ? 0.4 : k === 'ante' ? 0.75 : 1;
      let a = B[0] + 7 * ab * f, d = B[1] + bal * f, h = B[2] + h0 + 3 * ab * f;
      if (kA) { const A = OM_ALZA[k]; a = omL(a, A[0], kA); d = omL(d, A[1], kA); h = omL(h, A[2], kA); }
      if (kG) { const A = OM_GOLPE[k]; a = omL(a, A[0], kG); d = omL(d, A[1], kG); h = omL(h, A[2], kG); }
      pz(k, B, s, [s * a, d, h]); } }
  return out;
}
// La forma de pantalla de una pieza
function omElipse(Vw, pz) { const [a, d, h] = pz.c, [ra, rd, rh] = pz.r, q = Vw.p(a, d, h);
  return { k: pz.k, s: pz.s, n: pz.n || 2, x: q[0], y: q[1], z: q[2], rx: Math.sqrt((ra * Vw.co) ** 2 + (rd * Vw.si) ** 2), ry: Math.sqrt(rh * rh + (0.28 * ra * Vw.si) ** 2), pz }; }
const omPoli = (c, pts) => { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
// Los vértices de un bloque tallado. Una superelipse de ocho caras, girada un poco según la pieza para que no salgan todas iguales
function omVerts(e, k, n) { const N = n || 7, off = 0.39 + omH(e.k.length, e.s) * 0.5, q = 2 / (e.n || 2), out = [];
  for (let i = 0; i < N; i++) { const a = off + i * 6.2832 / N, ca = Math.cos(a), sa = Math.sin(a); out.push([e.x + e.rx * (k || 1) * Math.sign(ca) * Math.pow(Math.abs(ca), q), e.y + e.ry * (k || 1) * Math.sign(sa) * Math.pow(Math.abs(sa), q), a]); }
  return out; }
// Un bloque de cristal tallado. Cada cara toma su tono según mire a la luz (arriba a la izquierda), con una mesa en el centro y filo claro en las caras de luz.
// T(i) da el tono i de cinco (0 el fondo, 4 el filo). lejos oscurece lo del costado de detrás
function omGema(c, e, T, lejos) {
  const V = omVerts(e), N = V.length, tx = e.x - 0.2 * e.rx, ty = e.y - 0.24 * e.ry, M = V.map(v => [tx + (v[0] - e.x) * 0.4, ty + (v[1] - e.y) * 0.4]), ld = lejos ? 1 : 0;
  c.fillStyle = T(0); c.beginPath(); omPoli(c, V); c.fill();
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = (V[i][2] + V[j][2] + (j === 0 ? 6.2832 : 0)) / 2, b = -0.6 * Math.cos(a) - 0.8 * Math.sin(a), lv = b > 0.5 ? 3 : b > -0.05 ? 2 : b > -0.55 ? 1 : 0;
    c.fillStyle = T(Math.max(0, lv - ld)); c.beginPath(); omPoli(c, [M[i], V[i], V[j], M[j]]); c.fill(); }
  c.fillStyle = T(Math.max(1, 2 - ld)); c.beginPath(); omPoli(c, M); c.fill();
  // el filo de las caras de luz y una raya oscura en la junta de abajo a la derecha
  c.lineWidth = 1;
  for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = (V[i][2] + V[j][2] + (j === 0 ? 6.2832 : 0)) / 2, b = -0.6 * Math.cos(a) - 0.8 * Math.sin(a);
    if (b > 0.5 && !ld) { c.strokeStyle = T(4); c.beginPath(); c.moveTo(V[i][0] + 0.5, V[i][1] + 0.5); c.lineTo(V[j][0] + 0.5, V[j][1] + 0.5); c.stroke(); }
    else if (b < -0.1) { c.strokeStyle = T(0); c.beginPath(); c.moveTo(V[i][0] - 0.5, V[i][1] - 0.5); c.lineTo(V[j][0] - 0.5, V[j][1] - 0.5); c.stroke(); if (b < -0.6) { c.beginPath(); c.moveTo(M[i][0], M[i][1]); c.lineTo(V[i][0], V[i][1]); c.stroke(); } } }
  // el brillo del cristal. Dos rayas finas en diagonal sobre la mesa, como en una gema
  if (e.rx > 7 && !ld) { c.save(); c.beginPath(); omPoli(c, M); c.clip(); c.strokeStyle = T(4); c.lineWidth = 1; for (const [o, al] of [[-0.25, 1], [0.05, 0.55]]) { c.globalAlpha = al; c.beginPath(); c.moveTo(tx + o * e.rx * 2 - e.rx * 0.5, ty + e.ry * 0.6); c.lineTo(tx + o * e.rx * 2 + e.rx * 0.4, ty - e.ry * 0.6); c.stroke(); } c.restore(); c.globalAlpha = 1; }
}
// Una aguja de cristal, un prisma de seis caras que acaba en punta. Media aguja a la luz y media a la sombra con la arista clara entre las dos.
// rota es la que perdió su quark extraño, un muñón con la punta quebrada
function omAguja(c, B, Tp, r, T, rota, brillo) {
  const dx = Tp[0] - B[0], dy = Tp[1] - B[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, px = -uy, py = ux, luzIzq = (-0.6 * px - 0.8 * py) > 0 ? 1 : -1;
  const k = rota ? 0.3 : 0.74, Q = [B[0] + dx * k, B[1] + dy * k], bl = [B[0] + px * r, B[1] + py * r], br = [B[0] - px * r, B[1] - py * r], ql = [Q[0] + px * r * 0.9, Q[1] + py * r * 0.9], qr = [Q[0] - px * r * 0.9, Q[1] - py * r * 0.9];
  const ladoL = luzIzq > 0 ? 3 : 1, ladoR = luzIzq > 0 ? 1 : 3;
  if (rota) { const J = [ql, [Q[0] + px * r * 0.3 + ux * 2, Q[1] + py * r * 0.3 + uy * 2], [Q[0] - px * 0.2 - ux * 1, Q[1] - py * 0.2 - uy * 1], [Q[0] - px * r * 0.5 + ux * 1.6, Q[1] - py * r * 0.5 + uy * 1.6], qr];
    c.fillStyle = T(ladoL); c.beginPath(); omPoli(c, [bl, ...J.slice(0, 3), B]); c.fill(); c.fillStyle = T(ladoR); c.beginPath(); omPoli(c, [B, ...J.slice(2), br]); c.fill();
    c.fillStyle = T(4); c.fillRect(Math.round(J[1][0]), Math.round(J[1][1]), 1, 1); c.fillStyle = T(0); c.fillRect(Math.round(J[2][0]), Math.round(J[2][1]), 1, 1); return; }
  const mid = [B[0] + dx * 0.02, B[1] + dy * 0.02];
  c.fillStyle = T(ladoL); c.beginPath(); omPoli(c, [bl, ql, Tp, mid]); c.fill();
  c.fillStyle = T(ladoR); c.beginPath(); omPoli(c, [mid, Tp, qr, br]); c.fill();
  c.strokeStyle = T(4); c.lineWidth = 1; c.beginPath(); c.moveTo(B[0] + px * r * 0.15 * luzIzq, B[1] + py * r * 0.15 * luzIzq); c.lineTo(Tp[0], Tp[1]); c.stroke();
  c.strokeStyle = T(0); c.beginPath(); c.moveTo(Q[0], Q[1]); c.lineTo(Q[0] + (luzIzq > 0 ? -px : px) * r * 0.9, Q[1] + (luzIzq > 0 ? -py : py) * r * 0.9); c.stroke();
  if (brillo) { c.fillStyle = brillo; c.fillRect(Math.round(Tp[0] - ux * 2) - 1, Math.round(Tp[1] - uy * 2) - 1, 2, 2); }
}

// El coloso entero en la vista V (0, 45, 90, 135 o 180). P trae la pose. Pinta en el sistema del kit.
// P.fase es el paso de la cascada (0 Ω⁻, 1 Ξ⁰, 2 Λ), P.vidrio lo que tiene de vidrio neutro, P.pase 'emis' pinta solo lo que brilla
function omCuerpo(c, K, P, V) {
  V = V === undefined ? OM_FICHA_V : V; const Vw = omVista(V), co = Vw.co, si = Vw.si, t = P.t || 0, fa = P.fase || 0, vid = omCl(P.vidrio === undefined ? Math.min(1, fa) : P.vidrio, 0, 1), emis = P.pase === 'emis';
  const br = P.brillo || 0, deb = P.debil || 0;
  // los cinco tonos. Del cristal al vidrio, con el violeta de la W y el blanco del golpe encima. En la emisión todo el cuerpo es negro
  const T = (i) => { if (emis) return '#000000'; let q = kitMezcla(OMC.cri[i], OMC.vid[i], vid); if (deb) q = kitMezcla(q, BIBLIA.debil, 0.5 * deb); return br ? kitMezcla(q, '#ffffff', br) : q; };
  const luz = (col) => emis ? '#ffffff' : col;
  c.save(); c.translate(P.dx || 0, -(P.bob || 0));
  const esc = (P.esc === undefined ? 1 : P.esc) * (fa >= 1.5 ? 0.9 : 1);
  if (esc !== 1) { const e0 = P.ec || [0, 0]; c.translate(e0[0], e0[1]); c.scale(Math.max(0.03, esc), Math.max(0.03, esc)); c.translate(-e0[0], -e0[1]); }
  if (P.rot) { c.translate(0, -50); c.rotate(P.rot); c.translate(0, 50); }
  const flota = P.flota !== undefined ? P.flota : fa >= 1.5, pzs = omPiezas(Object.assign({}, P, { flota })), els = pzs.map(pz => omElipse(Vw, pz)), porK = {}; for (const e of els) porK[e.k + (e.s || 0)] = e;
  const tor = porK.torso0;
  // las agujas, pegadas a su pieza. Cuántas grandes quedan dice la extrañeza que le queda
  const sQ = OM_QK[Math.min(2, Math.round(fa))].filter(q => q === 's').length, agujas = [];
  for (const A of OM_AG) { const base = pzs.find(p => p.k === A.pz && (A.s === 0 || p.s === A.s)); if (!base) continue; if (flota && A.pz === 'cadera') continue;
    const b3 = [base.c[0] + A.o[0], base.c[1] + A.o[1], base.c[2] + A.o[2]], cae = P.cae && A.q === P.cae.q ? P.cae.u : 0, tip3 = [b3[0] + A.v[0] * A.L, b3[1] + A.v[1] * A.L, b3[2] + A.v[2] * A.L];
    const rota = A.q !== undefined && (A.q === 1 ? sQ < 3 : A.q === 0 ? sQ < 2 : sQ < 1) && !cae;
    const B = Vw.p(b3[0], b3[1], b3[2]), Tp = Vw.p(tip3[0], tip3[1], tip3[2] + cae * 6);
    if (cae) { Tp[0] += cae * 18 * (A.v[0] >= 0 ? 1 : -1); Tp[1] += cae * cae * 40; B[1] += cae * cae * 40; B[0] += cae * 14; }
    agujas.push({ k: 'aguja', z: B[2] - 0.5, B, Tp, r: A.r, rota, q: A.q, cae }); }
  // de detrás adelante. Lo del costado de lejos primero, después el cuerpo, la cabeza y lo de cerca. Las agujas de la espalda van detrás del torso salvo de espaldas
  const todo = els.concat(agujas).sort((a, b) => a.z - b.z);
  // el velo de la Λ. Si flota, una tela de vidrio de la cadera al suelo que se abre y ondea, como el Veil Golem
  if (flota) { const on = P.ondas === undefined ? t * 5 : P.ondas, izq = [], der = [];
    for (let h = 34; h >= 4; h -= 2) { const k = (34 - h) / 30, ra = 17 + 6 * k * k, rd = 11 + 3 * k * k, dd = -(P.tras || 0) * 10 * Math.pow(k, 1.5) + Math.sin(on + h * 0.3) * 1.2 * k;
      const q = Vw.p(0, dd, h), hw = Math.sqrt((ra * co) ** 2 + (rd * si) ** 2) + 0.8 * Math.sin(on + h * 0.5) * k; izq.push([q[0] - hw, q[1]]); der.push([q[0] + hw, q[1]]); }
    const a0 = izq[izq.length - 1], b0 = der[der.length - 1], borde = []; for (let i = 0; i <= 24; i++) { const f = i / 24, tat = Math.pow(0.5 + 0.5 * Math.cos(f * 5 * 6.2832 + on * 1.1), 2); borde.push([a0[0] + (b0[0] - a0[0]) * f, a0[1] + (b0[1] - a0[1]) * f + (1 + 6 * tat) * (0.5 + 0.5 * Math.sin(f * 3.1416))]); }
    const pol = [...der, ...borde.reverse(), ...izq.reverse()]; c.fillStyle = T(0); c.beginPath(); omPoli(c, pol); c.fill();
    c.fillStyle = T(1); c.beginPath(); omPoli(c, pol.map(p => [p[0] * 0.78 - 2, p[1] - 1])); c.fill();
    c.strokeStyle = T(2); c.lineWidth = 1; for (const f of [-0.5, -0.05, 0.4]) { c.beginPath(); for (let k = 0; k <= 8; k++) { const v = k / 8, y = Vw.p(0, 0, 32 - 26 * v)[1], x = f * (16 + 6 * v) * (0.6 + 0.4 * Math.abs(co)) + Math.sin(on + v * 3 + f * 4) * 1.6 * v; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } }
  for (const e of todo) { if (e.k === 'aguja') { omAguja(c, e.B, e.Tp, e.r, T, e.rota, e.q !== undefined && !emis ? kitMezcla(OMC.vena, '#ffffff', 0.4) : null); continue; }
    omGema(c, e, T, e.z < (tor ? tor.z - 6 : -99) && e.k !== 'cabeza'); }
  // el vidrio. En las fases neutras se ven a través del cuerpo las líneas del suelo de detrás, dobladas como en una lupa (la misma lengua que el Veil Golem)
  if (vid > 0.25 && tor && !emis) { c.save(); c.beginPath(); omPoli(c, omVerts(tor, 0.92)); c.clip(); c.fillStyle = T(3);
    for (const f of [-0.55, 0, 0.5]) { const y0 = tor.y + f * tor.ry; for (let x = Math.floor(tor.x - tor.rx); x <= tor.x + tor.rx; x++) { const u = (x - tor.x) / tor.rx; if (u * u >= 1 || omH(x, f * 10) < 0.25) continue; const b = 1 - u * u; c.fillRect(x, Math.round(y0 + f * 6 * b + Math.sin(x * 0.3 + t * 2) * b), 1, 1); } }
    c.restore(); }
  // las venas de luz del pecho. La extrañeza brilla por dentro del cristal. Se apagan con cada paso de la cascada
  if (tor) { const kv = (P.vena === undefined ? 1 : P.vena) * (1 - 0.35 * fa), vc = luz(kitMezcla(OMC.vena, '#ffffff', 0.2 * (P.carga || 0))); if (kv > 0.05 && co > -0.6) { c.strokeStyle = vc; c.lineWidth = 1; c.globalAlpha = Math.min(1, kv + (emis ? 0 : 0.2));
    for (const [a0, h0, a1, h1, a2, h2] of [[-6, 70, -14, 62, -19, 52], [6, 70, 15, 63, 18, 50], [-3, 52, -9, 45, -6, 40], [4, 52, 10, 44, 7, 41]]) { const p0 = Vw.p(a0, 15.5, h0), p1 = Vw.p(a1, 15, h1), p2 = Vw.p(a2, 13, h2); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke(); }
    c.globalAlpha = 1; } }
  // el pecho. Una ventana honda en el cristal con los tres núcleos atados por la cuerda verde. De espaldas se ven a través del cristal, pequeños y apagados
  if (P.nucleos !== false && tor) { const Q = kitColoresQuarks(OM_QK[Math.min(2, Math.round(fa))]), cerca = co > 0.1, giro = P.giro === undefined ? t * 0.9 : P.giro, te = P.tension || 0, rr = 5.4 * (1 + 0.3 * te);
    const cen = Vw.p(0, 15.5, 64), pts = Q.map((_, i) => { const an = -1.5708 + i * 2.0944 + giro, j = te ? Math.sin(t * 40 + i * 2) * 0.7 * te : 0; return Vw.p(Math.cos(an) * rr + j, 15.5, 64 + Math.sin(an) * rr * 0.95); });
    if (cerca && !emis) { const w = 9.5 * Math.max(0.35, co) + 2, h = 9; c.fillStyle = OMC.hueco; c.beginPath(); c.ellipse(cen[0], cen[1], w, h, 0, 0, 6.2832); c.fill(); c.strokeStyle = T(4); c.lineWidth = 1; c.beginPath(); c.ellipse(cen[0], cen[1], w, h, 0, 3.4, 5.2); c.stroke(); c.strokeStyle = T(0); c.beginPath(); c.ellipse(cen[0], cen[1], w + 1, h + 1, 0, 0.2, 1.9); c.stroke(); }
    if (!emis) for (let i = 0; i < 3; i++) { const a = pts[i], b = pts[(i + 1) % 3]; kitCuerda(c, a[0], a[1], b[0], b[1], t * (P.vibra || 1), 0.3 + 0.5 * te); }
    const ord = [0, 1, 2].sort((i, j) => pts[i][2] - pts[j][2]);
    for (const i of ord) { const q = Q[i], r = cerca ? 2.6 : 1.8, apaga = cerca ? 0 : 0.5;
      if (emis) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(pts[i][0], pts[i][1], r + (q.sabor ? 1.4 : 0), 0, 6.2832); c.fill(); continue; }
      kitNucleo(c, pts[i][0], pts[i][1], r, { col: kitMezcla(q.col, OMC.hueco, apaga), sabor: q.sabor ? kitMezcla(q.sabor, OMC.hueco, apaga) : null, anti: q.anti }); } }
  // la cabeza. La ceja de gólem sobre dos ojos de dos texeles con brillo, que se leen en la carta. Enfadado baja hacia el centro
  { const ce = porK.cabeza0, inc = P.inclina || 0, al = P.alza || 0, ojo = P.ojo || 'normal';
    if (ce && P.ojos !== false) for (const s of [1, -1]) { const zn = -s * 0.5 * si + 0.9 * co; if (zn < 0.1) continue; const q = Vw.p(s * 3.6, 15.5 + 3.5 * inc, 91 - 1.5 * inc + 1.2 * al), x = Math.round(q[0]) - 1, y = Math.round(q[1]) - 1;
      const cerr = ojo === 'cierra' || ojo === 'muere';
      c.fillStyle = luz(OMC.ojo); if (cerr) c.fillRect(x, y + 1, 3, 1); else { c.fillRect(x, y, 3, ojo === 'susto' ? 3 : 2);
        if (!emis) { c.fillStyle = '#1a0838'; const px = ojo === 'mareo' ? Math.round((Math.sin(t * 12) + 1)) : si > 0.35 ? 2 : 1; c.fillRect(x + px, y + (ojo === 'susto' ? 1 : 0), 1, 2); c.fillStyle = '#ffffff'; c.fillRect(x + (px === 2 ? 1 : 2), y, 1, 1); } }
      if (!emis) { c.fillStyle = OMC.ceja; const ib = ojo === 'enfado' ? 1 : 0; for (let i = 0; i < 5; i++) { const hacia = s > 0 ? 4 - i : i, baja = ib && hacia > 2 ? 1 : 0; c.fillRect(x - 1 + i, y - 2 + baja, 1, 1); } } } }
  // la carga del puño. Una estrella violeta en el puño alzado, que avisa del golpe
  if (P.carga) { const pu = porK['puno-1']; if (pu) { const r = 3 + 6 * P.carga, cx = pu.x, cy = pu.y; c.fillStyle = luz(kitMezcla(OMC.vena, '#ffffff', 0.5)); c.fillRect(Math.round(cx - r), Math.round(cy), Math.round(2 * r), 1); c.fillRect(Math.round(cx), Math.round(cy - r), 1, Math.round(2 * r));
    c.fillStyle = luz('#ffffff'); c.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 3, 3); } }
  // la emisión. Las puntas de las agujas grandes que quedan
  if (emis) for (const A of agujas) if (A.q !== undefined && !A.rota) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(A.Tp[0]) - 2, Math.round(A.Tp[1]) - 1, 3, 3); }
  // la onda de un golpe que cruza el cristal
  if (P.onda && !emis) { const o = P.onda; c.strokeStyle = T(4); c.lineWidth = 1.2; for (const r of [o.r, o.r * 0.6]) if (r > 1) { c.beginPath(); c.ellipse(o.x, o.y, r, r * 0.9, 0, 0, 6.2832); c.stroke(); } }
  c.restore();
}

// Los parámetros de cada estado de la vitrina y de los cuadros de la sala. X.fase es el paso de la cascada
function omPose(e, te, u, t, X) {
  X = X || {}; const fa = X.fase || 0, P = { t, fase: fa, ojo: 'normal', bob: 0, giro: t * 0.9 };
  if (fa >= 1.5) P.bob = 3 + 1.5 * Math.sin(t * 2.2);
  if (e === 'pose') { P.ojo = Math.floor(t * 0.7) % 4 === 0 && (t * 0.7) % 1 < 0.14 ? 'cierra' : 'normal'; P.vena = 0.7 + 0.3 * Math.sin(t * 2.4); P.abre = 0.1 + 0.08 * Math.sin(t * 1.3); if (fa < 1.5) P.bob = Math.round(Math.sin(t * 1.3)); }
  else if (e === 'avanza') { const ph = X.ph !== undefined ? X.ph : (te / 1.25) % 1; if (fa < 1.5) P.paso = ph; else { P.tras = 1; P.ondas = ph * 12.57; P.bob = 3 + 1.5 * Math.sin(ph * 6.2832); } P.inclina = 0.35; P.ojo = 'enfado'; }
  else if (e === 'avisa') { const k = omSuave(Math.min(1, u * 1.3)); P.alza = k; P.carga = k; P.inclina = -0.2 * k; P.ojo = 'enfado'; P.tension = 0.5 * k; P.vibra = 1 + 3 * k; P.dx = Math.round(Math.sin(t * 40) * 0.8 * k); P.vena = 1; }
  else if (e === 'ataca') { const k = omSuave(Math.min(1, u * 3.2)); P.alza = 1 - k; P.golpe = k; P.inclina = 0.7 * k; P.ojo = 'enfado'; P.tension = 0.6; P.vena = 1; P.dx = u > 0.3 && u < 0.5 ? Math.round(Math.sin(t * 60) * 1.5) : 0; }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.5); P.dx = -Math.round(6 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * (1 - u * 0.5)); P.brillo = 0.45 * k; P.ojo = 'susto'; P.tension = 0.8 * k; P.vibra = 3; P.abre = 0.4 * k; P.onda = { x: -4, y: -64, r: 3 + 30 * u }; }
  else if (e === 'cortado') { const k = 1 - 0.6 * u; P.rot = Math.sin(te * 12) * 0.08 * k; P.dx = Math.round(Math.sin(te * 9) * 2 * k); P.ojo = 'mareo'; P.tension = 1; P.vibra = 4; P.abre = 0.3 + 0.2 * Math.sin(te * 8); }
  else if (e === 'mareo') { const ph = X.ph || 0; P.rot = Math.sin(ph * 6.2832) * 0.06; P.ojo = 'mareo'; P.tension = 1; P.abre = 0.35; }
  return P;
}

// La vitrina. Diez estados. Con o.cuadro pinta un cuadro limpio de la sala para el atlas (lo pide juego/ente_vistas.mjs con o.vista)
const OM_DUR = { nace: 1.4, avanza: 2.5, avisa: 0.9, ataca: 0.8, recibe: 0.5, atraviesa: 0.5, cortado: 0.8, transforma: 1.6, muere: 2.2, pose: 3.6 };
function omPinta(c, e, te, caja, o) {
  const K = o.kit, u = o.u, t = o.t, V = o.vista, X = { fase: o.fase || 0 };
  if (o.cuadro) return omCuadro(c, K, o);
  const pinta = (P) => { P.pase = o.pase; omCuerpo(c, K, P, V); };
  if (e === 'nace') {      // cae del techo al hueco vacío del decuplete. El hueco de tiza, el haz que baja y el cristal que se asienta
    if (u < 0.75) { const k = u / 0.75; c.strokeStyle = '#e6eaff'; c.lineWidth = 1; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; if ((i + Math.floor(t * 12)) % 2) c.beginPath(), c.moveTo(Math.cos(a) * 30, -2 + Math.sin(a) * 9), c.lineTo(Math.cos(a + 0.2) * 30, -2 + Math.sin(a + 0.2) * 9), c.stroke(); }
      c.fillStyle = kitMezcla(OMC.s, '#ffffff', 0.4); c.fillRect(-2, -150, 4, Math.round(150 * k)); c.fillStyle = '#ffffff'; c.fillRect(-1, -150, 2, Math.round(150 * k)); }
    if (u > 0.35) { const k = omSuave((u - 0.35) / 0.45), P = omPose('pose', 0.3, 0, t, X); P.dx = 0; c.save(); c.translate(0, -Math.round(120 * (1 - k))); P.brillo = 0.6 * (1 - k); P.ojo = u > 0.85 ? 'normal' : 'cierra'; pinta(P); c.restore();
      if (k >= 1 && u < 0.95) { const r = Math.round(20 + 60 * (u - 0.8) / 0.15); c.strokeStyle = OMC.vena; c.beginPath(); c.ellipse(0, -2, r, r * 0.3, 0, 0, 6.2832); c.stroke(); } }
    return; }
  if (e === 'atraviesa') {      // una fuerza que no le hace nada le cruza y el cristal vibra en franjas
    const L2 = omPinta.l || (omPinta.l = document.createElement('canvas')); L2.width = 200; L2.height = 160; const q = L2.getContext('2d'); q.clearRect(0, 0, 200, 160); q.save(); q.translate(100, 150); omCuerpo(q, K, Object.assign(omPose('pose', te, u, t, X), { ojo: 'susto', pase: o.pase }), V); q.restore();
    const amp = 3 * (1 - u) + 0.5; for (let r = 0; r < 160; r += 2) c.drawImage(L2, 0, r, 200, 2, -100 + Math.round(Math.sin(r * 0.3 - t * 26) * amp), r - 150, 200, 2); return; }
  if (e === 'ataca') { const P = omPose('ataca', te, u, t, X); pinta(P);
    if (u > 0.28) { const k = (u - 0.28) / 0.72, r = 10 + 70 * k; c.strokeStyle = kitMezcla(OMC.vena, '#ffffff', 0.3 * (1 - k)); c.lineWidth = 2; c.beginPath(); c.ellipse(28, -2, r, r * 0.28, 0, 0, 6.2832); c.stroke();
      c.fillStyle = OMC.vena; for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.2, d = r * (0.6 + 0.3 * omH(i, 3)); c.fillRect(Math.round(28 + Math.cos(a) * d), Math.round(-2 + Math.sin(a) * d * 0.28 - 6 * (1 - k)), 2, 2); } }
    return; }
  if (e === 'transforma') { omCascadaVit(c, K, te, u, t, o, false); return; }
  if (e === 'muere') { omCascadaVit(c, K, te, u, t, o, true); return; }
  const P = omPose(e, te, u, t, X); pinta(P);
  if (e === 'cortado') for (let i = 0; i < 3; i++) { const a = te * 7 + i * 2.094, x = Math.round(Math.cos(a) * 12), y = Math.round(-128 + Math.sin(a) * 3); c.fillStyle = i === 1 ? '#ffffff' : OMC.vena; c.fillRect(x, y, 2, 2); }
  if (e === 'avisa') { const k = omSuave(u); c.fillStyle = '#ffd23a'; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.2832; if ((i + Math.floor(t * 16)) % 3) c.fillRect(Math.round(28 + Math.cos(a) * 34 * k), Math.round(-2 + Math.sin(a) * 9 * k), 2, 1); } }
}
// La W y la muerte en la vitrina. La W cambia un quark extraño en uno de arriba. La aguja de ese quark se quiebra y cae, el cristal se vuelve vidrio y es un Ξ⁰.
// La muerte es la cascada entera deprisa. Ξ⁰, después Λ (las piernas se hacen velo) y al final se rompe en un punto. Los productos con su nombre los pone el kit
function omCascadaVit(c, K, te, u, t, o, muere) {
  const V = o.vista, P0 = (fa, k) => { const P = omPose('pose', te, 0, t, { fase: fa }); P.pase = o.pase; return P; }, rayo = (k) => { c.fillStyle = BIBLIA.debil; const r = Math.round(60 - 30 * k); for (let i = 0; i < 16; i++) { const a = i * 0.393 + t * 4; c.fillRect(Math.round(Math.cos(a) * r), Math.round(-64 + Math.sin(a) * r * 0.7), 2, 2); } };
  if (!muere) { const k = omCl(u / 0.8, 0, 1), P = P0(0); P.debil = Math.sin(Math.min(1, k * 1.4) * Math.PI) * 0.8; P.vidrio = omSuave((k - 0.4) / 0.5); P.ojo = 'susto'; P.tension = k; P.vibra = 4;
    if (k > 0.35) { P.fase = 1; P.cae = { q: 1, u: omSuave((k - 0.35) / 0.65) }; P.vidrio = Math.max(P.vidrio, 0.2); } omCuerpo(c, K, P, V); if (k < 0.7) rayo(k); return; }
  // la cascada. Cada paso un destello y una aguja menos
  const pasos = [0.18, 0.4], fa = u < pasos[0] ? 0 : u < pasos[1] ? 1 : 2, k = u < 0.62 ? 0 : omSuave((u - 0.62) / 0.3);
  const P = P0(fa); P.ojo = u > 0.62 ? 'cierra' : 'susto'; P.tension = 1; P.vibra = 5; P.brillo = 0.15 + 0.6 * k;
  for (const p of pasos) if (u > p && u < p + 0.08) P.brillo = Math.max(P.brillo, 0.8 * (1 - (u - p) / 0.08));
  if (u >= pasos[0] && u < pasos[1]) P.cae = { q: 1, u: omSuave((u - pasos[0]) / 0.18) };
  if (u >= pasos[1] && u < 0.62) P.cae = { q: 0, u: omSuave((u - pasos[1]) / 0.18) };
  if (k > 0) { P.esc = Math.max(0.05, 1 - k); P.ec = [0, -50]; }
  if (k < 1) omCuerpo(c, K, P, V);
  if (u > 0.85) { const v = (u - 0.85) / 0.15, r = Math.round(4 + 30 * v); c.fillStyle = '#ffffff'; c.fillRect(-r, -50, 2 * r + 1, 1); c.fillRect(0, -50 - r, 1, 2 * r + 1); c.fillStyle = OMC.vena; c.fillRect(-2, -52, 5, 5); }
}
// Un cuadro limpio de la sala. o.cuadro dice cuál, o.fase su paso de la cascada y o.ph y o.k sus parámetros
function omCuadro(c, K, o) {
  const t = o.t || 0, q = o.cuadro, X = { fase: o.fase || 0, ph: o.ph }; let P;
  if (q === 'quieto') { P = omPose('pose', 0.3, 0, t, X); P.bob = X.fase >= 1.5 ? 3 : 0; P.ojo = 'normal'; P.vena = 0.9; P.giro = 0.4; P.abre = 0.12; }
  else if (q === 'anda') { P = omPose('avanza', 0, 0, t, X); P.giro = 0.4 + (o.ph || 0) * 0.8; P.ojo = 'enfado'; }
  else if (q === 'alza') { P = omPose('avisa', 0, o.k, t, X); P.dx = 0; P.giro = 0.4; }
  else if (q === 'golpe') { P = omPose('ataca', 0, o.k, t, X); P.dx = 0; P.giro = 0.4; }
  else if (q === 'abre') { P = omPose('pose', 0.3, 0, t, X); P.abre = 0.4 + 0.5 * o.k; P.alza = 0; P.ojo = 'enfado'; P.vena = 1; P.tension = 0.6 * o.k; P.giro = 0.4; P.bob = X.fase >= 1.5 ? 3 : 0; }
  else if (q === 'agacha') { P = omPose('pose', 0.3, 0, t, X); P.bob = 0; P.inclina = 0.6; P.ojo = 'enfado'; P.esc = 1; P.abre = 0.25; P.tras = -0.4; P.ondas = 1; P.rot = 0; P.alza = 0; P.giro = 0.4; P.dx = 0; P.ec = [0, 0]; P.esc = 0.96; }
  else if (q === 'salta') { P = omPose('pose', 0.3, 0, t, X); P.bob = 6; P.alza = 0.55; P.abre = 0.5; P.tras = 1.2; P.ondas = 2.5; P.ojo = 'enfado'; P.giro = 0.4; }
  else if (q === 'cae') { P = omPose('pose', 0.3, 0, t, X); P.bob = 0; P.inclina = 0.8; P.abre = 0.7; P.tras = -0.6; P.ondas = 4; P.ojo = 'enfado'; P.brillo = 0.12; P.giro = 0.4; }
  else P = omPose('pose', 0, 0, t, X);
  P.pase = o.pase; omCuerpo(c, K, P, o.vista === undefined ? OM_FICHA_V : o.vista);
}

// Lo que se hornea en cada vista con juego/ente_vistas.mjs. Tres cuerpos, uno por paso de la cascada, en cinco vistas.
// Ω⁻ quieto 1, anda 4 y ataque 3 (alza el puño, lo carga y golpea). Ξ⁰ flota 1, se desliza 2 y abre los brazos 2. Λ quieto 1, velo 2 y salto 3.
// El golpe es por código (tinte y aplastado de m9Spr). Nombres om15_v<vista>_<estado><i>. Emisión de núcleos, ojos, venas y puntas
const OM_HT = { q: 0, m: 1, a: 5, n: 8, f: 9, b: 11, l: 13, k: 14, s: 16 };
const OM_VISTAS = { pre: 'om15', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 1, m: 4, a: 3, n: 1, f: 2, b: 2, l: 1, k: 2, s: 3 }, pases: ['color', 'emis'],
  hornea(v, st, i) { const t = 0.4 + 0.17 * (OM_HT[st] + i), X = (ex) => ({ e: 'pose', te: 0.3, t, extra: ex });
    if (st === 'q') return X({ cuadro: 'quieto', fase: 0 });
    if (st === 'm') return X({ cuadro: 'anda', fase: 0, ph: i / 4 });
    if (st === 'a') return X(i < 2 ? { cuadro: 'alza', fase: 0, k: i ? 1 : 0.45 } : { cuadro: 'golpe', fase: 0, k: 0.9 });
    if (st === 'n') return X({ cuadro: 'quieto', fase: 1 });
    if (st === 'f') return X({ cuadro: 'anda', fase: 1, ph: i / 2 + 0.25 });
    if (st === 'b') return X({ cuadro: 'abre', fase: 1, k: i ? 1 : 0.4 });
    if (st === 'l') return X({ cuadro: 'quieto', fase: 2 });
    if (st === 'k') return X({ cuadro: 'anda', fase: 2, ph: i / 2 });
    if (st === 's') return X({ cuadro: ['agacha', 'salta', 'cae'][i], fase: 2 });
    return null; } };

// ===================== la ficha =====================
const OM_FICHA = {
  familia: 'bariones', papel: 'jefe', nivel: 3,
  n: 'Amethyst Colossus', real: 'Omega minus', simbolo: 'Ω⁻',
  carga: -1, masaMeV: 1672.45, vidaS: 8.21e-11, quarks: ['s', 's', 's'], sabor: 's',
  clase: 'jefe', anti: false, gemelo: null, monstruo: 'jefeOmega', vistas: OM_VISTAS,
  vitrina: { pinta: omPinta, dur: OM_DUR, estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'] },
  pruebas: {
    foton: { efecto: 'normal', linea: 'Normal damage while it has charge. Once it turns neutral the Photon passes through.' },
    gluon: { efecto: 'doble', linea: 'Double damage. Three quarks for the Gluon to grip, at every step down.' },
    w: { efecto: 'transforma', linea: 'One step down its chain of decays. The W turns a strange quark into an up quark.' },
    z: { efecto: 'normal', linea: 'The Z hits it without changing it.' },
  },
  decay: OM_DECAY.map(d => ({ p: d.p, productos: d.productos, rot: d.rot })),
  ficha: {
    lema: 'A particle predicted before anyone saw it.',
    que: 'Three strange quarks and nothing else. It breaks down step by step, one strange quark at a time.',
    dato: 'Murray Gell-Mann predicted its mass in 1962. Two years later one photo confirmed it, within 1 % of his number.',
    masaComp: '1.78 protons',
    beat: { foton: 'Normal', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE Ω⁻ 24. NIGHT 3. HALL C.',
      vis: 'It dropped from the ceiling into the one empty box of a chalk triangle on the floor. Then the whole hall turned into a bubble chamber.',
      varela: 'Omega minus. It weighs about 1.78 protons, is made of three strange quarks and lives 82 trillionths of a second. Murray Gell-Mann predicted its mass in 1962. Brookhaven found it in February 1964, in a single bubble chamber photo.',
      souto: 'Hit it with the Gluon at every step down. The Photon only works while it still has charge.',
      tu: (st) => (st.medidos ? 'Measured ' + st.medidos + '. ' : 'Not measured yet. ') + 'I counted its spikes. Three, then two, then one. One strange quark each.',
      frag: { n: 24, arco: 1, noche: 3, sala: 'C', txt: 'In 1964 one photo out of a hundred thousand filled Gell-Mann\'s empty box. When it came up on the monitor, Varela went quiet for a whole minute. Then Varela asked whether Souto remembered the first beam. Souto hung up.' },
    },
    physics: [
      ['What it is', 'Three strange quarks and nothing else. Charge minus one, and nearly twice a proton.'],
      ['One quark at a time', 'Only the weak force can change a strange quark, so it lives under a tenth of a billionth of a second. Each step turns one strange quark into a lighter one. Two times in three it becomes a lambda and a kaon.'],
      ['The empty box', 'Gell-Mann sorted ten heavy particles into a triangle. Nine were known. The last corner needed three strange quarks, charge minus one and a weight he guessed.'],
    ],
    hall: [
      ['In the hall', 'A crystal colossus. The room turns into a bubble chamber. Charged tracks curve, negative ones to the left, and their path boils on the floor first.'],
      ['How to fight it', 'The Photon works while it still has charge. In its next two forms it has no charge, so only the Gluon and the W hurt it. Every landing of the lambda draws its V.'],
    ],
    history: { fecha: '1964', quien: 'Samios, Shutt and 31 others', donde: 'Brookhaven, AGS', imagen: 'One bubble chamber photo with the whole cascade in it',
      txt: ['In July 1962, at a conference at CERN, Gell-Mann predicted the missing particle, with its charge, its mass and a strangeness of minus three. In today\'s words, three strange quarks.',
        'A New York lab fired kaons into a two metre bubble chamber. In about 100,000 photos one showed the whole chain, and both photons of a neutral pion turned into electron and positron pairs, which made the photo complete. The paper came out in February 1964.'] },
    rigour: {
      real: ['Its mass, its lifetime and the shares of what it breaks into come from the official particle tables.', 'The 1964 chain is the real event. The omega became a xi and a pion, the xi became a lambda and a neutral pion, and the lambda became a proton and a pion.', 'Two omegas in three really decay to a lambda and a kaon.'],
      game: ['It lives minutes here, not a blink. The cascade waits for your hits.', 'The beam makes extra omegas, the lambda jumps and three neutral pions burst at once. In 1964 there was one omega in about 100,000 photos.', 'GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), Ω baryon.","M. Gell-Mann, Proceedings of the International Conference on High Energy Physics, CERN, 805 (1962).","V. E. Barnes et al., Physical Review Letters 12, 204 (1964).", "Physics Today 17 (4), Omega minus, theory and fact (April 1964)."],
};
ente2('omega', OM_FICHA);

// Los colores de la sala desde BIBLIA (jefe_omega.js va antes del kit y trae cifras de respaldo). Kaón y pión negativos en azul, protón y positrón
// en naranja, lo neutro en gris y la extrañeza en violeta
(function omColoresSala() { OM_K = kitF(OM_NEG); OM_PIM = kitF(kitMezcla(OM_NEG, '#ffffff', 0.25)); OM_PROT = kitF(OM_POSI); OM_POS = kitF(kitMezcla(OM_POSI, '#ffffff', 0.3));
  OM_VIO = kitF(kitMezcla(BIBLIA.sabor.s, '#ffffff', 0.25)); OM_GRIS = kitF(OM_NEU); })();
if (typeof FICHAS !== 'undefined' && FICHAS.jefeOmega) FICHAS.jefeOmega.cuadro = 'om15_v135_q';
