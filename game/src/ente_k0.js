// El kaón neutro.
// Una criatura violeta que es dos a la vez. Nace como dos cuerpos superpuestos y desenfocados, el kaón corto (pequeño y ágil) y el largo (grande y lento).
// Al poco se parte en sus dos vidas. La corta huye y revienta al segundo en dos piones espalda con espalda. La larga vuela en espiral
// y mucho después suelta un abanico de tres cuerpos, porque una regla de espejo (CP) le prohíbe los dos piones. Dos de cada mil veces
// la larga se rompe en dos piones de todos modos. Es la violación de CP de Cronin y Fitch, 1964, el momento épico.
// Este archivo tiene tres partes. El dibujo (k0Pinta, que usan la ficha y el horneado de los cuadros de la sala), la ficha ente2 y el monstruo de la sala (tipo kaon0).
'use strict';

// ===================== colores y cifras =====================
const K0 = {
  // la larga. Violeta hondo de la extrañeza. La corta, lila caliente casi blanco
  L: ['#120a2a', '#2a1660', '#4a2a9a', '#7a52d8', '#b292ff'],       // sombra, oscuro, medio, claro, filo
  A: ['#1c0e3c', '#3a1e78', '#5e38b8', '#8e6aee'],                   // el ala, membrana
  S: ['#3a2280', '#7a5ae0', '#b89cff', '#e2d4ff', '#ffffff'],       // la corta
  ojo: ['#05081c', '#ffffff', '#ffe8a0'],
  manchas: '#e0a8ff',                                                // las dos manchas del ala, que se encienden con la mecha
  // sala
  hpD: 40, hpS: 22, hpL: 60,
  tDual: 0.6,                               // lo que dura el desdoblamiento en la sala tras el vuelo del choque
  velS: 7.5, tHuye: 0.45, avisoS: 0.7,      // la corta. Sale disparada, frena y avisa. Revienta unos 1,15 s tras partirse
  danoS: 9, LS: 12, vBalaS: 16,             // dos piones, daño bajo
  velL: 1.5, vidaL: 13, vidaLmin: 7, vidaLmax: 26, avisoL: 1.0,      // la larga. Unas diez veces la corta (de verdad, 570)
  danoL: 15, LL: 11, vBalaL: 15, abL: 0.42, // abanico de tres cuerpos, daño medio
  avisoW: 0.45,                             // la W adelanta la ruptura
  golpeMon: 30,                             // lo que hacen los piones a los monstruos que pillan, como el cono del tauón
  cpPP: 0.001967, cpNN: 0.000864,           // K⁰ʟ → π⁺ π⁻ y π⁰ π⁰, PDG 2025
  VIO: [0.62, 0.4, 1], LIL: [0.86, 0.78, 1], ORO: [1, 0.85, 0.4], CIA: [0.35, 0.9, 1], MU: [0.7, 0.48, 1], GRI: [0.62, 0.66, 0.78], PI: [0.85, 0.55, 1],
};
// Los canales de la ficha. El kaón neutro es mitad corto y mitad largo, así que cada canal lleva la mitad de su fracción
const K0_DECAY = [
  { p: 0.3460, productos: ['pi+', 'pi-'], rot: 'K⁰ₛ → π⁺ π⁻', vida: 'S' },
  { p: 0.15345, productos: ['pi0', 'pi0'], rot: 'K⁰ₛ → π⁰ π⁰', vida: 'S' },
  { p: 0.20275, productos: ['pi+', 'e', 'anu_e'], rot: 'K⁰ʟ → π± e∓ ν', vida: 'L' },
  { p: 0.1352, productos: ['pi+', 'mu', 'anu_mu'], rot: 'K⁰ʟ → π± μ∓ ν', vida: 'L' },
  { p: 0.0976, productos: ['pi0', 'pi0', 'pi0'], rot: 'K⁰ʟ → π⁰ π⁰ π⁰', vida: 'L' },
  { p: 0.0627, productos: ['pi+', 'pi-', 'pi0'], rot: 'K⁰ʟ → π⁺ π⁻ π⁰', vida: 'L' },
  { p: 0.00098, productos: ['pi+', 'pi-'], rot: 'K⁰ʟ → π⁺ π⁻. CP violation', vida: 'L', cp: true },
  { p: 0.00043, productos: ['pi0', 'pi0'], rot: 'K⁰ʟ → π⁰ π⁰. CP violation', vida: 'L', cp: true },
];
// Los canales de la larga en la sala, entre ellos. Los de tres cuerpos con su fracción del PDG. Los de dos piones van aparte (K0.cpPP y K0.cpNN)
const K0_TRES = [
  { p: 0.4055, prods: ['pi', 'e', 'nu'], rot: 'K⁰ʟ → π e ν' },
  { p: 0.2704, prods: ['pi', 'mu', 'nu'], rot: 'K⁰ʟ → π μ ν' },
  { p: 0.1952, prods: ['pi0', 'pi0', 'pi0'], rot: 'K⁰ʟ → π⁰ π⁰ π⁰' },
  { p: 0.1254, prods: ['pi', 'pi', 'pi0'], rot: 'K⁰ʟ → π⁺ π⁻ π⁰' },
];
const k0Cl = (v, a, b) => Math.max(a, Math.min(b, v));
const k0Suave = (u) => { u = k0Cl(u, 0, 1); return u * u * (3 - 2 * u); };
const k0Mez = (a, b, k) => kitMezcla(a, b, k0Cl(k, 0, 1));
function k0Poli(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }

// ===================== el dibujo =====================
// Todo en texeles con el pie en (0, 0) y la cara a la derecha. El cuerpo vuela unos texeles por encima del pie.
// k0Larga pinta el kaón largo, una polilla manta de alas anchas con cola en espiral y dos cuernos de manta.
// k0Corta pinta el kaón corto, un vencejo de alas en flecha. Los dos llevan los dos núcleos con su cuerda, y la extrañeza en uno.
// P de cada uno. x, y (centro del cuerpo), rot, sx, sy, ala (de 0 abajo a 1 arriba), glow (manchas del ala), ojo, w (tinte de la W), flash, quema (rotura), tem (temblor)
function k0Tinte(col, P) { let q = col; if (P.w > 0) q = k0Mez(q, BIBLIA.debil, 0.5 * P.w); if (P.flash > 0) q = k0Mez(q, P.flashCol || '#ffffff', 0.55 * P.flash); if (P.blanco > 0) q = k0Mez(q, '#ffffff', P.blanco); return q; }
function k0Ojos(c, x, y, sep, P, mini) {
  const o = P.ojo || 'normal', t = P.t || 0, parpa = o === 'normal' && (t * 0.8) % 3.1 < 0.1, w = mini ? 2 : 3, h = mini ? 2 : 3, os = K0.ojo[0];
  for (const s of [0, 1]) { const ox = Math.round(x + s * sep), oy = Math.round(y);
    if (o === 'muere' || o === 'cierra' || parpa) { c.fillStyle = os; c.fillRect(ox, oy + h - 1, w, 1); continue; }
    const semi = o === 'mareo' || o === 'duele', hh = semi ? Math.max(1, h - 2) : h;
    c.fillStyle = o === 'avisa' ? K0.ojo[2] : K0.ojo[1]; c.fillRect(ox, oy + (h - hh), w, hh);
    c.fillStyle = os; if (!semi) c.fillRect(ox + w - 1 - (o === 'mareo' ? Math.round(0.5 + 0.5 * Math.sin(t * 12)) : 0), oy + (o === 'sorpresa' ? 0 : h - 2), 1, o === 'sorpresa' ? 1 : 2); else c.fillRect(ox, oy + h - 1, w, 1);
    if (o === 'enfado' || o === 'avisa') { c.fillRect(ox - (s ? 0 : 1), oy - 1 - (s ? 1 : 0), w + 1, 1); }
    if (o === 'duele') c.fillRect(ox, oy + (h - hh) - 1, w, 1); }
}
// El ala de la larga. Raíz en el hombro, punta arriba y atrás. a es el giro en el hombro (radianes), ey el escorzo
function k0Ala(c, P, lejos, a, ey) {
  c.save(); c.translate(lejos ? 3 : -1, lejos ? -3 : -3); c.rotate(a); c.scale(lejos ? 0.82 : 1, ey * (lejos ? 0.85 : 1));
  k0AlaForma(c, P, lejos); c.restore();
}
// El dibujo del ala en su plano, con la raíz en (0, 0), delante a la derecha y la punta arriba. La ficha lo pinta de lado y la sala lo proyecta en cada vista
function k0AlaForma(c, P, lejos) {
  const pts = [[0, 0], [5, -2], [2, -13], [-4, -21], [-11, -22], [-16, -16], [-13, -9], [-6, -3]], A = K0.A;
  c.fillStyle = k0Tinte(lejos ? A[0] : A[1], P); k0Poli(c, pts); c.fill();
  c.fillStyle = k0Tinte(lejos ? A[1] : A[2], P); k0Poli(c, [[0, -1], [4, -3], [1, -13], [-4, -19], [-9, -19], [-12, -14], [-8, -8], [-4, -4]]); c.fill();
  if (!lejos) {
    c.fillStyle = k0Tinte(A[3], P); k0Poli(c, [[5, -2], [2, -13], [-4, -21], [-2, -21], [4, -12], [6, -3]]); c.fill();      // el borde de ataque, con la luz
    c.strokeStyle = k0Tinte(A[0], P); c.lineWidth = 1; for (const [x, y] of [[-3, -18], [-10, -17], [-12, -11]]) { c.beginPath(); c.moveTo(1, -2); c.lineTo(x, y); c.stroke(); }      // las venas
    // las dos manchas, ojos de polilla. Se encienden con la mecha
    const g = P.glow || 0; for (const [x, y, r] of [[-6, -15, 2.6], [-10, -10, 1.8]]) { c.fillStyle = k0Tinte(k0Mez(A[0], K0.manchas, 0.25 + 0.75 * g), P); c.beginPath(); c.arc(x, y, r + 0.8, 0, 6.2832); c.fill(); c.fillStyle = k0Tinte(k0Mez(A[2], '#ffffff', 0.25 + 0.7 * g), P); c.beginPath(); c.arc(x - 0.4, y - 0.4, r * 0.5, 0, 6.2832); c.fill(); }
    // el borde de salida, festoneado
    c.fillStyle = k0Tinte(A[0], P); for (const [x, y] of [[-15, -14], [-12, -8], [-8, -4]]) c.fillRect(x, y, 2, 1);
  }
}
function k0Larga(c, P, F) {
  if (!P || P.oculto) return; if (P.vista !== undefined) { k0Larga3(c, P, F); return; } const L = K0.L, t = P.t || 0, tm = P.tem ? Math.round(Math.sin(t * 61) * P.tem) : 0;
  c.save(); c.translate(P.x + tm, P.y); c.rotate(P.rot || 0); c.scale((P.sx || 1) * 0.9, (P.sy || 1) * 0.9);
  const ala = P.ala === undefined ? 0.6 : P.ala, aGiro = 0.95 - 1.25 * ala, ey = 0.78 + 0.22 * Math.abs(ala * 2 - 1), q = P.quema || 0;
  // la cola, una espiral que se enrosca más cuanto más tensa
  { const en = P.cola === undefined ? 0.4 : P.cola, fa = t * 2.2, pts = []; for (let i = 0; i <= 14; i++) { const s = i / 14, ang = 3.14 + 0.35 * Math.sin(fa + s * 3) * s - en * 5.5 * s * s * s, r = 6 + 18 * s - en * 8 * s * s;
      pts.push([-5 + Math.cos(ang) * r * (1 - 0.15 * s), 4 + Math.sin(ang) * r * 0.55 + 3 * s]); }
    for (const [w, col] of [[3.2, L[0]], [2, L[2]]]) { c.strokeStyle = k0Tinte(col, P); c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 1; i < pts.length; i++) { c.lineWidth = Math.max(1, w * (1 - i / 16)); c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); } }
    const fin = pts[pts.length - 1]; c.fillStyle = k0Tinte(L[4], P); c.fillRect(Math.round(fin[0]) - 1, Math.round(fin[1]) - 1, 2, 2); }
  // el ala de lejos, detrás del cuerpo
  if (q < 0.5) k0Ala(c, P, true, aGiro + (P.desfase || 0.15), ey);
  // el cuerpo, un óvalo con vientre claro y lomo oscuro
  c.fillStyle = k0Tinte(L[0], P); c.beginPath(); c.ellipse(0, 0, 10.5, 6.8, -0.08, 0, 6.2832); c.fill();
  c.fillStyle = k0Tinte(L[2], P); c.beginPath(); c.ellipse(-0.5, -0.6, 9.4, 5.6, -0.08, 0, 6.2832); c.fill();
  c.fillStyle = k0Tinte(L[3], P); c.beginPath(); c.ellipse(-2, -2.6, 6, 2.6, -0.1, 0, 6.2832); c.fill();
  c.fillStyle = k0Tinte(L[1], P); c.beginPath(); c.ellipse(1, 3.6, 7.5, 2, 0, 0, 6.2832); c.fill();
  // la cabeza, con los dos cuernos de manta que se enroscan hacia delante
  c.fillStyle = k0Tinte(L[0], P); c.beginPath(); c.arc(9.5, -1.6, 6.2, 0, 6.2832); c.fill();
  c.fillStyle = k0Tinte(L[2], P); c.beginPath(); c.arc(9, -2.1, 5.2, 0, 6.2832); c.fill();
  c.fillStyle = k0Tinte(L[3], P); c.beginPath(); c.arc(7.8, -4, 2.4, 0, 6.2832); c.fill();
  c.fillStyle = k0Tinte(L[4], P); c.fillRect(6, -6, 2, 1);
  c.fillStyle = k0Tinte(L[1], P); c.fillRect(4, 0, 1, 4); c.fillRect(5, 3, 3, 1); c.fillStyle = k0Tinte(L[4], P); c.fillRect(-7, -4, 4, 1); c.fillRect(-3, -5, 3, 1);
  c.lineCap = 'round'; for (const [y0, k] of [[-5.5, 1], [1.5, -1]]) { for (const [w, col] of [[3, L[0]], [1.6, L[3]]]) { c.strokeStyle = k0Tinte(col, P); c.lineWidth = w; c.beginPath(); c.moveTo(13, y0); c.quadraticCurveTo(18, y0 - 3 * k, 18, y0 + 1.5 * k); c.quadraticCurveTo(17.5, y0 + 3.5 * k, 15.5, y0 + 2.2 * k); c.stroke(); } }
  k0Ojos(c, 8.5, -4.5, 4, P, false);
  // los dos núcleos en el costado con su cuerda de gluon. La extrañeza en uno, el anillo violeta del kit
  if (q < 0.6 && F) { c.save(); kitNucleos(c, F, -2.5, 1, 2.2, 7, t); c.restore(); }
  // el ala de cerca, delante
  if (q < 0.5) k0Ala(c, P, false, aGiro, ey);
  // la rotura. Grietas de luz que se abren antes de reventar
  if (q > 0) { c.strokeStyle = k0Tinte(k0Mez(K0.manchas, '#ffffff', 0.5), P); c.lineWidth = 1; for (const [a, l] of [[0.4, 9], [2.2, 8], [3.6, 10], [5.1, 7]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * l * q, Math.sin(a) * l * 0.7 * q); c.stroke(); } }
  c.restore();
}
function k0Corta(c, P, F) {
  if (!P || P.oculto) return; if (P.vista !== undefined) { k0Corta3(c, P, F); return; } const S = K0.S, t = P.t || 0, tm = P.tem ? Math.round(Math.sin(t * 71) * P.tem) : 0, b = P.bat === undefined ? Math.sin(t * 26) : P.bat;
  c.save(); c.translate(P.x + tm, P.y); c.rotate(P.rot || 0); c.scale(P.sx || 1, P.sy || 1);
  // estela de velocidad
  if (P.estela) { c.fillStyle = k0Tinte(S[3], P); for (const [y, l] of [[-2, 9], [1, 13], [3, 7]]) c.fillRect(Math.round(-12 - l * P.estela), y, Math.round(l * P.estela), 1); }
  // la cola en horquilla
  c.fillStyle = k0Tinte(S[0], P); k0Poli(c, [[-5, -1], [-13, -4], [-10, 0], [-13, 3], [-5, 1]]); c.fill();
  c.fillStyle = k0Tinte(S[1], P); k0Poli(c, [[-5, -1], [-11, -3], [-8, 0], [-5, 0]]); c.fill();
  // ala de lejos, en flecha hacia atrás y arriba
  const up = 6 + 4 * b, dn = 5 - 4 * b;
  c.fillStyle = k0Tinte(S[0], P); k0Poli(c, [[2, -2], [-4, -2 - up * 0.6], [-11, -3 - up], [-6, -3], [-2, -1]]); c.fill();
  // el cuerpo, una gota que apunta delante
  c.fillStyle = k0Tinte(S[0], P); k0Poli(c, [[11, 0], [7, -4], [1, -4.5], [-6, -1.5], [-6, 1.5], [1, 3.5], [7, 3]]); c.fill();
  c.fillStyle = k0Tinte(S[2], P); k0Poli(c, [[9.5, -0.2], [6.5, -3.2], [1, -3.6], [-5, -1], [1, 1.8], [7, 1.6]]); c.fill();
  c.fillStyle = k0Tinte(S[3], P); k0Poli(c, [[7, -3], [2, -3.4], [-3, -1.6], [2, -2], [7, -2]]); c.fill();
  c.fillStyle = k0Tinte(S[4], P); c.fillRect(4, -3, 3, 1);
  // los dos núcleos pequeños con su cuerda
  if (F && !P.sinNucleos) { c.save(); kitNucleos(c, F, -0.5, 0.8, 1.3, 4.4, t * 1.6); c.restore(); }
  // ala de cerca, en flecha hacia atrás y abajo
  c.fillStyle = k0Tinte(S[1], P); k0Poli(c, [[3, 0], [-3, 1 + dn * 0.5], [-12, 2 + dn], [-6, 0], [-1, -1]]); c.fill();
  c.fillStyle = k0Tinte(S[3], P); k0Poli(c, [[3, 0], [-3, 1 + dn * 0.5], [-7, 1 + dn * 0.7], [-1, 0]]); c.fill();
  k0Ojos(c, 6, -2.5, 3, P, true);
  c.restore();
}
// ===================== las cinco vistas de la sala =====================
// La ficha pinta de lado, como siempre. La sala pinta cada vida en cinco vistas (o.vista 0 de espaldas, 45, 90 de lado, 135 y 180 de frente)
// con la misma mano. Cada pieza vive en tres ejes, a lateral, d hacia donde mira y h la altura, y k0Vw la lleva a la pantalla.
// La cámara mira desde arriba, así lo que se acerca baja un poco en la pantalla (K0_KP, más en lo plano, K0_KPA). La vista de lado
// va girada 26 grados hacia ti, como el pión. Los cuerpos son elipsoides proyectados de verdad, las alas son planos (el mismo dibujo
// del ala de la ficha con una transformación afín) y todo se pinta de lejos a cerca.
const K0_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 }, K0_KP = 0.4, K0_KPA = 0.75;
function k0Vw(V) { const th = (K0_TH[V] !== undefined ? K0_TH[V] : 180 - V) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si, p: (a, d, h, k) => { const z = -a * si + d * co; return [a * co + d * si, -h + (k === undefined ? K0_KP : k) * z, z]; } }; }
// La elipse que deja en la pantalla un elipsoide de semiejes Ra, Rd y Rh. Devuelve rx, ry y el giro
function k0Elipse(Vw, Ra, Rd, Rh) { const { co, si } = Vw, k = K0_KP, s11 = (Ra * co) ** 2 + (Rd * si) ** 2, s22 = (k * Ra * si) ** 2 + (k * Rd * co) ** 2 + Rh * Rh, s12 = k * si * co * (Rd * Rd - Ra * Ra);
  const m = (s11 + s22) / 2, r = Math.sqrt(((s11 - s22) / 2) ** 2 + s12 * s12); return { rx: Math.sqrt(m + r), ry: Math.sqrt(Math.max(0.01, m - r)), g: 0.5 * Math.atan2(2 * s12, s11 - s22) }; }
const k0Elip = (c, x, y, E, kx, ky, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, Math.max(0.5, E.rx * kx), Math.max(0.5, E.ry * ky), E.g, 0, 6.2832); c.fill(); };
// Un ojo. look es hacia dónde mira la pupila en la pantalla (-1, 0 o 1). izq dice si es el de la izquierda, para la ceja. w el ancho (estrecho en el borde)
function k0Ojo(c, ox, oy, P, mini, look, izq, w) {
  const o = P.ojo || 'normal', t = P.t || 0, parpa = o === 'normal' && (t * 0.8) % 3.1 < 0.1, h = mini ? 2 : 3, os = K0.ojo[0]; ox = Math.round(ox); oy = Math.round(oy);
  if (o === 'muere' || o === 'cierra' || parpa) { c.fillStyle = os; c.fillRect(ox, oy + h - 1, w, 1); return; }
  const semi = o === 'mareo' || o === 'duele', hh = semi ? Math.max(1, h - 2) : h;
  c.fillStyle = o === 'avisa' ? K0.ojo[2] : K0.ojo[1]; c.fillRect(ox, oy + (h - hh), w, hh);
  const px = w === 1 ? ox : look > 0 ? ox + w - 1 : look < 0 ? ox : ox + Math.floor((w - 1) / 2);
  c.fillStyle = os; if (!semi) c.fillRect(px - (o === 'mareo' ? Math.round(0.5 + 0.5 * Math.sin(t * 12)) : 0), oy + (o === 'sorpresa' ? 0 : h - 2), 1, o === 'sorpresa' ? 1 : 2); else c.fillRect(ox, oy + h - 1, w, 1);
  if (o === 'enfado' || o === 'avisa') c.fillRect(ox - (izq ? 1 : 0), oy - 1 - (izq ? 0 : 1), w + 1, 1);
  if (o === 'duele') c.fillRect(ox, oy + (h - hh) - 1, w, 1);
}
// Dónde van los dos núcleos en cada vista (a, d, h). De lado en el costado como en la ficha, de frente y de espaldas sobre el lomo, que es lo que ve la cámara
const K0_NUCL = { 180: [0, -1, 5.8], 135: [-2.6, 0, 3.6], 90: [-3.8, 0.5, 1.4], 45: [-2, -1.5, 4.4], 0: [0, -2, 5.4] };
const K0_NUCS = { 180: [0, 2, 3.3], 135: [-1.6, 2, 2.2], 90: [-2.4, 1, 0.9], 45: [-1.4, 0, 2.7], 0: [0, -1, 3.2] };
// El ala de la larga en una vista. sg es el lado (-1 o 1). Gira en el hombro, de abajo (ala 0) a arriba (ala 1). De frente y de espaldas
// sube menos, porque un ala de pie vista de frente es un palo. Devuelve la transformación afín del plano del ala y su z
const k0Barre = (Vw, ala) => { const g = Math.abs(Vw.si); return g * 0.8 * (0.325 - (0.95 - 1.25 * ala)) * -1 + (1 - g) * 0.3 * (0.5 - ala); };
// Dirección de arte de las ocho direcciones. De tres cuartos las alas van casi tendidas y baten poco. Si suben como de lado, la de cerca
// queda de canto como un palo y la de lejos asoma alta y oscura. La de lejos además baja y se echa atrás, así asoma tras el cuerpo como un ala que se aleja
function k0AlaL3(Vw, sg, ala, swp) {
  const g = Math.abs(Vw.si), tres = g > 0.5 && g < 0.8, lejos = tres && Vw.p(sg, 0, 0)[2] < Vw.p(0, 0, 0)[2];
  const ph = tres ? (lejos ? -0.45 : -0.05) + 0.5 * ala : 0.1 + 1.2 * g + (0.6 - 0.17 * g) * ala, cf = Math.cos(ph), sf = Math.sin(ph), k = K0_KPA, { co, si } = Vw, R = Vw.p(sg * 2.6, 0.5, 3.2, k);
  const cz = Vw.p(sg * (2.6 + 12 * cf), -4.5, 3.2 + 12 * sf, k)[2];
  return { m: [si, k * co, -sg * cf * co, sf + k * sg * cf * si, R[0], R[1]], z: cz, swp: lejos ? swp - 0.5 : swp };
}
function k0Larga3(c, P, F) {
  const L = K0.L, t = P.t || 0, tm = P.tem ? Math.round(Math.sin(t * 61) * P.tem) : 0, Vw = k0Vw(P.vista), { co, si } = Vw, p = Vw.p, q = P.quema || 0, em = P.pase === 'emis';
  c.save(); c.translate(P.x + tm, P.y); c.rotate(P.rot || 0); c.scale((P.sx || 1) * 0.9, (P.sy || 1) * 0.9);
  const ala = P.ala === undefined ? 0.6 : P.ala, swp = k0Barre(Vw, ala), items = [];
  // la cola, la espiral de la ficha en un plano que baja y se abre hacia un lado, así se lee también de frente y de espaldas
  { const en = P.cola === undefined ? 0.4 : P.cola, fa = t * 2.2, pts = []; for (let i = 0; i <= 14; i++) { const s = i / 14, ang = 3.14 + 0.35 * Math.sin(fa + s * 3) * s - en * 5.5 * s * s * s, r = 6 + 18 * s - en * 8 * s * s;
      const X = -5 + Math.cos(ang) * r * (1 - 0.15 * s), Y = 4 + Math.sin(ang) * r * 0.55 + 3 * s; pts.push(p(-0.55 * (Y - 3), X, -0.85 * Y)); }
    const zc = pts.reduce((a, q2) => a + q2[2], 0) / pts.length;
    items.push({ z: zc - 2, f: () => { for (const [w, col] of [[3.2, L[0]], [2, L[2]]]) { c.strokeStyle = k0Tinte(col, P); c.lineCap = 'round'; c.lineJoin = 'round';
        for (let i = 1; i < pts.length; i++) { c.lineWidth = Math.max(1, w * (1 - i / 16)); c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); } }
      const fin = pts[pts.length - 1]; c.fillStyle = k0Tinte(L[4], P); c.fillRect(Math.round(fin[0]) - 1, Math.round(fin[1]) - 1, 2, 2); } }); }
  // las dos alas. La de lejos más oscura y sin dibujo, como en la ficha. De frente y de espaldas las dos se ven enteras
  if (q < 0.5) for (const sg of [-1, 1]) { const W = k0AlaL3(Vw, sg, ala, swp + (sg > 0 ? 0.12 : 0)), lejos = W.z < -3 && Math.abs(si) > 0.3;
    items.push({ z: W.z, f: () => { c.save(); c.transform(...W.m); c.rotate(W.swp - (lejos ? 0.3 : 0)); if (lejos) c.scale(0.86, 0.72); k0AlaForma(c, P, lejos); c.restore(); } }); }      /* la de lejos, un poco menor y más atrás, como en la ficha */
  // el cuerpo. Vientre claro y lomo oscuro. De espaldas, la raya del lomo
  const EB = k0Elipse(Vw, 7.2, 10.5, 6.8), kx = EB.rx / 10.5;
  items.push({ z: 0, f: () => {
    k0Elip(c, 0, 0, EB, 1, 1, k0Tinte(L[0], P)); k0Elip(c, -0.5, -0.6, EB, 0.895, 0.82, k0Tinte(L[2], P));
    k0Elip(c, -2 * kx, -2.6, EB, 0.57, 0.38, k0Tinte(L[3], P)); k0Elip(c, 1 * kx, 3.6, EB, 0.71, 0.29, k0Tinte(L[1], P));
    if (co < -0.2 && !em) { const a0 = p(0, -8, 6), a1 = p(0, 7, 6.2); c.save(); c.beginPath(); c.ellipse(-0.5, -0.6, EB.rx * 0.88, EB.ry * 0.8, EB.g, 0, 6.2832); c.clip(); c.strokeStyle = k0Tinte(L[1], P); c.lineWidth = 2; c.beginPath(); c.moveTo(a0[0], a0[1]); c.lineTo(a1[0], a1[1]); c.stroke();
      c.fillStyle = k0Tinte(L[3], P); for (const d of [-5, -1, 3]) { const m = p(0, d, 6.4); c.fillRect(Math.round(m[0]) - 2, Math.round(m[1]), 1, 1); c.fillRect(Math.round(m[0]) + 2, Math.round(m[1]), 1, 1); } c.restore(); }
    c.fillStyle = k0Tinte(L[4], P); c.fillRect(Math.round(-7 * kx), -4, Math.max(2, Math.round(4 * kx)), 1); c.fillRect(Math.round(-3 * kx), -5, Math.max(2, Math.round(3 * kx)), 1);
    if (si > 0.6 && co > 0) { c.fillStyle = k0Tinte(L[1], P); c.fillRect(4, 0, 1, 4); c.fillRect(5, 3, 3, 1); }
    // los dos núcleos con su cuerda. La extrañeza en uno, el anillo violeta del kit
    if (q < 0.6 && F) { const N = p(...(K0_NUCL[Vw.V] || K0_NUCL[90])); c.save(); kitNucleos(c, F, N[0], N[1], 2.2, 7, t); c.restore(); } } });
  // la cabeza, los ojos y los dos cuernos de manta
  const H = p(0, 9.5, 1.6);
  items.push({ z: H[2], f: () => { c.fillStyle = k0Tinte(L[0], P); c.beginPath(); c.arc(H[0], H[1], 6.2, 0, 6.2832); c.fill(); c.fillStyle = k0Tinte(L[2], P); c.beginPath(); c.arc(H[0] - 0.5, H[1] - 0.5, 5.2, 0, 6.2832); c.fill();
    c.fillStyle = k0Tinte(L[3], P); c.beginPath(); c.arc(H[0] - 1.7, H[1] - 2.4, 2.4, 0, 6.2832); c.fill(); c.fillStyle = k0Tinte(L[4], P); c.fillRect(Math.round(H[0] - 3.5), Math.round(H[1] - 4.4), 2, 1);
    if (co < -0.3 && !em) { c.fillStyle = k0Tinte(L[1], P); c.beginPath(); c.ellipse(H[0] + 1.5 * si, H[1] + 1.8, 3.4, 2.2, 0, 0, 6.2832); c.fill(); } } });      // de espaldas, la nuca
  const look = si > 0.3 ? 1 : si < -0.3 ? -1 : 0, ojos = [-1, 1].map(sg => { const n = [sg * 0.36, 0.64, 0.69], nz = -n[0] * si + n[1] * co; return { sg, nz, q: p(sg * 2.3, 13.6, 6) }; }).filter(o => o.nz > 0.06).sort((a2, b2) => a2.q[0] - b2.q[0]);
  if (ojos.length) items.push({ z: H[2] + 4, f: () => { ojos.forEach((o, i) => k0Ojo(c, o.q[0] - 1.5, o.q[1] - 1.5, P, false, look, i === 0 && ojos.length > 1, o.nz < 0.22 ? 1 : o.nz < 0.42 ? 2 : 3)); } });
  for (const sg of [-1, 1]) { const b0 = p(sg * 3.6, 13, 2.5), c1 = p(sg * 5.8, 18, 5), p1 = p(sg * 5.8, 18.2, 1.5), c2 = p(sg * 5.2, 17.8, -0.5), p2 = p(sg * 4.2, 15.7, 0.5);
    items.push({ z: p1[2] - 4, f: () => { c.lineCap = 'round'; for (const [w, col] of [[3, L[0]], [1.6, L[3]]]) { c.strokeStyle = k0Tinte(col, P); c.lineWidth = w; c.beginPath(); c.moveTo(b0[0], b0[1]); c.quadraticCurveTo(c1[0], c1[1], p1[0], p1[1]); c.quadraticCurveTo(c2[0], c2[1], p2[0], p2[1]); c.stroke(); } } }); }
  items.sort((a2, b2) => a2.z - b2.z).forEach(it => it.f());
  // la rotura. Grietas de luz que se abren antes de reventar
  if (q > 0) { c.strokeStyle = k0Tinte(k0Mez(K0.manchas, '#ffffff', 0.5), P); c.lineWidth = 1; for (const [a, l] of [[0.4, 9], [2.2, 8], [3.6, 10], [5.1, 7]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * l * q, Math.sin(a) * l * 0.7 * q); c.stroke(); } }
  c.restore();
}
// La corta, el vencejo, en una vista. Alas de hoz en un plano casi horizontal que bate arriba y abajo, cola en horquilla y cuerpo de gota
function k0Corta3(c, P, F) {
  const S = K0.S, t = P.t || 0, tm = P.tem ? Math.round(Math.sin(t * 71) * P.tem) : 0, b = P.bat === undefined ? Math.sin(t * 26) : P.bat, Vw = k0Vw(P.vista), { co, si } = Vw, p = Vw.p, k = K0_KPA;
  c.save(); c.translate(P.x + tm, P.y); c.rotate(P.rot || 0); c.scale(P.sx || 1, P.sy || 1);
  const items = [], poli = (pts, col) => { c.fillStyle = k0Tinte(col, P); k0Poli(c, pts); c.fill(); };
  // la estela de velocidad, por detrás en la pantalla
  if (P.estela) { const B = p(0, -7, 0.5), Fw = p(0, 1, 0), fx = Fw[0] - p(0, 0, 0)[0], fy = Fw[1] - p(0, 0, 0)[1], fl = Math.hypot(fx, fy) || 1, ux = fx / fl, uy = fy / fl;
    items.push({ z: -99, f: () => { c.fillStyle = k0Tinte(S[3], P); for (const [o, l] of [[-2, 9], [1, 13], [3, 7]]) { const n = Math.round(l * P.estela * (0.45 + 0.55 * fl)); for (let j = 0; j < n; j++) c.fillRect(Math.round(B[0] - uy * o - ux * (3 + j)), Math.round(B[1] + ux * o - uy * (3 + j)), 1, 1); } } }); }
  // la cola en horquilla, plana
  { const T = (pts) => pts.map(([d, a]) => p(a, d, 0.4 + 0.15 * (-d - 5), k)), o = T([[-5, -1], [-13, -4], [-10, 0], [-13, 4], [-5, 1]]), i2 = T([[-5, -1], [-11, -3], [-8, 0], [-5, 0]]);
    items.push({ z: p(0, -9, 0)[2], f: () => { poli(o, S[0]); poli(i2, S[1]); } }); }
  // las alas de hoz. Raíz en el hombro y punta muy atrás. Baten arriba y abajo
  const ps = 0.12 + 0.42 * b;
  const ga = 0.6 * Math.abs(si), cg = Math.cos(ga), sgg = Math.sin(ga);      // de lado las alas se echan atrás, como el pión, si no la de lejos sale de canto
  for (const sg of [-1, 1]) { const cf = Math.cos(ps), sf = Math.sin(ps), W = (pts) => pts.map(([s0, c0]) => { const s = s0 * cg + c0 * sgg, cc = c0 * cg - s0 * sgg; return p(sg * (1.2 + s * cf), 1 + cc, 0.9 + s * sf, k); });
    const o = W([[0, 2.6], [5, 2.2], [10, -1.5], [14.5, -8], [11, -5.5], [6, -2.8], [0, -2.2]]), l = W([[0, 2.6], [5, 2.2], [10, -1.5], [14.5, -8], [10, -3.2], [5, 0.5], [0, 0.8]]), z = p(sg * 8, -2, 0.9 + 7 * sf, k)[2], lejos = z < -1.5 && Math.abs(si) > 0.3;
    items.push({ z, f: () => { if (lejos) poli(o, S[0]); else { poli(o, S[1]); poli(l, S[3]); } } }); }
  // el cuerpo, una gota que apunta delante
  const EA = k0Elipse(Vw, 3.3, 7.6, 3.8), EBc = k0Elipse(Vw, 1.8, 3.6, 1.9), A0 = p(0, 3, 0.3), B0 = p(0, -3, 0.4);
  items.push({ z: 0, f: () => { k0Elip(c, B0[0], B0[1], EBc, 1, 1, k0Tinte(S[0], P)); k0Elip(c, A0[0], A0[1], EA, 1, 1, k0Tinte(S[0], P));
    k0Elip(c, B0[0] - 0.3, B0[1] - 0.4, EBc, 0.8, 0.75, k0Tinte(S[2], P)); k0Elip(c, A0[0] - 0.4, A0[1] - 0.5, EA, 0.85, 0.8, k0Tinte(S[2], P));
    k0Elip(c, A0[0] - 1.2, A0[1] - 1.6, EA, 0.52, 0.32, k0Tinte(S[3], P)); c.fillStyle = k0Tinte(S[4], P); c.fillRect(Math.round(A0[0] - 1.5), Math.round(A0[1] - 3), 3, 1);
    if (F && !P.sinNucleos) { const N = p(...(K0_NUCS[Vw.V] || K0_NUCS[90])); c.save(); kitNucleos(c, F, N[0], N[1], 1.3, 4.4, t * 1.6); c.restore(); } } });
  const look = si > 0.3 ? 1 : si < -0.3 ? -1 : 0, ojos = [-1, 1].map(sg => { const nz = -sg * 0.38 * si + 0.68 * co; return { sg, nz, q: p(sg * 1.5, 8.4, 2.4) }; }).filter(o => o.nz > 0.06).sort((a2, b2) => a2.q[0] - b2.q[0]);
  if (ojos.length) items.push({ z: 6, f: () => ojos.forEach((o, i) => k0Ojo(c, o.q[0] - 1, o.q[1] - 1, P, true, look, i === 0 && ojos.length > 1, o.nz < 0.25 ? 1 : 2)) });
  items.sort((a2, b2) => a2.z - b2.z).forEach(it => it.f());
  c.restore();
}
// Dónde caen en la pantalla las manchas del ala de la larga en cada vista, en texeles desde el pie (cuerpo en 0, -22, escala 0,9). Para la luz de la mecha
function k0ManchasVista(V) { const Vw = k0Vw(V), out = [];
  for (const sg of [-1, 1]) { const W = k0AlaL3(Vw, sg, 0.6, k0Barre(Vw, 0.6) + (sg > 0 ? 0.12 : 0)); if (W.z < -3 && Math.abs(Vw.si) > 0.3) continue; const [a, b, cc, d, e, f] = W.m, cs = Math.cos(W.swp), sn = Math.sin(W.swp), x = -6 * cs - (-15) * sn, y = -6 * sn + -15 * cs;
    out.push([0.9 * (a * x + cc * y + e), -22 + 0.9 * (b * x + d * y + f)]); }
  return out; }
// Una copia desenfocada. Se pinta aparte y se deja en damero, así se ve medio transparente en píxel duro
const K0_TMP = {};
function k0Lienzo(k, c) { if (typeof document === 'undefined') return null; let q = K0_TMP[k]; if (!q) q = K0_TMP[k] = document.createElement('canvas'); if (q.width !== c.canvas.width || q.height !== c.canvas.height) { q.width = c.canvas.width; q.height = c.canvas.height; } const x = q.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, q.width, q.height); x.imageSmoothingEnabled = false; return q; }
function k0Damero(q, fase) { const x = q.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000';
  for (let y = 0; y < q.height; y++) for (let i = (y + fase) % 2; i < q.width; i += 2) x.fillRect(i, y, 1, 1); x.globalCompositeOperation = 'source-over'; }
function k0Fantasma(c, pinta, dx, dy, fase) { const q = k0Lienzo('f', c); if (!q) return; const x = q.getContext('2d'); x.setTransform(c.getTransform()); pinta(x); k0Damero(q, fase); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q, Math.round(dx), Math.round(dy)); c.restore(); }
// Trozos de cuerpo que saltan al reventar. cx, cy centro, n trozos, k avance, col colores
function k0Trozos(c, cx, cy, n, k, cols, sem, R) { for (let i = 0; i < n; i++) { const a = sem + i * 6.2832 / n + Math.sin(i * 7.3) * 0.4, d = (R || 14) * k + 2, s = Math.max(1, Math.round(3 - 2 * k)); c.fillStyle = cols[i % cols.length]; c.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d * 0.75 + 6 * k * k), s + 1, s); } }
// Un pión que sale del estallido, en la ficha. Bola con estela. tipo 'pi' violeta, 'pi0' o 'g' dorado, 'e' cian, 'mu' violeta claro, 'nu' gris a trazos
function k0Bala(c, x0, y0, ang, d, tipo) { const x = x0 + Math.cos(ang) * d, y = y0 + Math.sin(ang) * d * 0.8, col = tipo === 'pi0' || tipo === 'g' ? '#ffd860' : tipo === 'e' ? BIBLIA.lepton.e : tipo === 'mu' ? BIBLIA.lepton.mu : tipo === 'nu' ? '#9aa0c0' : '#d8a4ff';
  for (let i = 1; i <= 5; i++) { if (tipo === 'nu' && i % 2) continue; const k = i * 2.2; c.fillStyle = k0Mez(col, '#05081c', i / 7); c.fillRect(Math.round(x - Math.cos(ang) * k), Math.round(y - Math.sin(ang) * k * 0.8), 2, 2); }
  c.fillStyle = col; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); c.fillStyle = '#ffffff'; c.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }

// Los parámetros de cada estado. Devuelve L (la larga), S (la corta), los fantasmas y lo que salta
const K0_CEN = { L: [-3, -21], S: [2, -26] };
function k0Params(e, te, u, o) {
  const X = (o && (o.extra || o)) || {}, t = (o && o.t !== undefined) ? o.t : te, bob = Math.sin(t * 2.4) * 1.2;
  const L = { x: K0_CEN.L[0], y: K0_CEN.L[1] + bob, ala: 0.5 + 0.5 * Math.sin(t * 4.2), glow: 0.25, ojo: 'normal', t, cola: 0.4 };
  const S = { x: K0_CEN.S[0] + 3, y: K0_CEN.S[1] - 6 + bob * 0.5, ojo: 'normal', t };
  const R = { L, S, fant: 0, dither: 0, balas: null, trozos: null };
  if (e === 'nace') {
    // la animación firma. Del destello sale un solo cuerpo borroso con los dos dibujos encima. Tiembla y se parte en sus dos vidas
    const v = k0Suave(u / 0.35), parte = k0Suave((u - 0.62) / 0.38), sc = 0.35 + 0.65 * v;
    L.sx = L.sy = sc; S.sx = S.sy = sc; L.blanco = 0.8 * (1 - v); S.blanco = 0.8 * (1 - v); L.x = -1 + (K0_CEN.L[0] + 1) * parte; L.y = -24 + (K0_CEN.L[1] + 24) * parte + bob * parte;
    S.x = -1 + 18 * parte; S.y = -24 - 10 * parte; S.estela = parte > 0.05 && parte < 0.95 ? 1 : 0; R.fant = 1 - 0.75 * parte; R.dither = u < 0.62 ? 1 : 0;
    L.tem = u > 0.3 && u < 0.62 ? 1 : 0; S.tem = L.tem; L.ojo = u < 0.3 ? 'cierra' : u < 0.62 ? 'sorpresa' : 'normal'; S.ojo = L.ojo; L.ala = 0.5 + 0.5 * Math.sin(t * 9); S.bat = Math.sin(t * 30);
  } else if (e === 'pose') {
    // los dos a la vez. Superpuestos, respiran juntos y se separan un poco y vuelven
    const sep = 0.5 + 0.5 * Math.sin(t * 2.6); S.x = K0_CEN.L[0] + 7 + 6 * sep; S.y = K0_CEN.L[1] - 7 - 2 * sep + bob * 0.6; R.dither = 0; R.fant = 0.45 + 0.4 * (1 - sep);
    L.ala = 0.5 + 0.5 * Math.sin(t * 3.1); L.glow = 0.3 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin(t * 3.1 - 1), 2); S.bat = Math.sin(t * 13);
  } else if (e === 'avanza') {
    // separados. La larga vuela despacio con su aleteo ancho, la corta da vueltas rápidas delante
    const f = (te / 1.4) % 1, a = te * 6.2832 / 0.7; L.ala = 0.5 + 0.5 * Math.sin(f * 6.2832); L.y = K0_CEN.L[1] - 2 * Math.sin(f * 6.2832 + 0.6); L.x = K0_CEN.L[0] - 5; L.cola = 0.35 + 0.15 * Math.sin(f * 6.2832);
    S.x = 17 + 7 * Math.cos(a); S.y = -30 + 5 * Math.sin(a * 2); S.rot = -0.25 * Math.sin(a * 2); S.estela = 0.6 + 0.4 * Math.abs(Math.cos(a)); S.bat = Math.sin(t * 34);
  } else if (e === 'avisa') {
    // la corta se para y se hincha, blanca de calor. La larga mira
    const v = k0Suave(u * 1.2); L.x = K0_CEN.L[0] - 5; S.x = 17; S.y = -31; S.sx = S.sy = 1 + 0.35 * v; S.blanco = 0.45 * v * (0.6 + 0.4 * Math.abs(Math.sin(te * 22))); S.tem = u > 0.5 ? 1 : 0; S.ojo = 'avisa'; S.bat = Math.sin(t * 50) * (1 - v);
    L.ojo = 'sorpresa'; L.glow = 0.4 + 0.3 * v;
  } else if (e === 'ataca') {
    // la corta revienta en dos piones espalda con espalda. La larga se encoge con el golpe
    L.x = K0_CEN.L[0] - 5; const k = k0Suave(u / 0.7); S.oculto = u > 0.12; if (!S.oculto) { S.x = 17; S.y = -31; S.sx = S.sy = 1.4; S.blanco = 1; }
    R.balas = { x: 17, y: -31, ang: [0.25, 0.25 + Math.PI], d: 4 + 34 * k, tipos: ['pi', 'pi'], al: u < 0.9 }; R.trozos = u < 0.5 ? { x: 17, y: -31, k: u / 0.5, n: 7 } : null; R.destello = u < 0.25 ? { x: 17, y: -31, k: u / 0.25 } : null;
    L.ojo = u < 0.5 ? 'duele' : 'enfado'; L.tem = u < 0.3 ? 1 : 0; L.rot = -0.12 * Math.sin(Math.min(1, u * 3) * Math.PI);
  } else if (e === 'recibe') {
    // la fuerza le da. Los dos se encogen y la corta sale despedida un poco
    const kk = Math.max(0, 1 - u * 1.6); L.x -= Math.round(5 * kk); S.x += 4 * kk; S.y -= 3 * kk; L.flash = kk; S.flash = kk; L.flashCol = '#fff2c0'; S.flashCol = '#fff2c0'; L.ojo = 'duele'; S.ojo = 'duele'; L.rot = 0.12 * kk; S.rot = -0.3 * kk; R.dither = 0; R.fant = 0.3 * kk; L.sx = 1 + 0.07 * kk; L.sy = 1 - 0.07 * kk;
  } else if (e === 'atraviesa') {
    // la fuerza pasa sin hacer nada. Ondula
    R.ondula = 2.2 * (1 - u); L.ojo = u < 0.5 ? 'sorpresa' : 'normal'; S.ojo = L.ojo; S.x = K0_CEN.L[0] + 9; S.y = K0_CEN.L[1] - 10; R.fant = 0.4;
  } else if (e === 'cortado') {
    // pierde el ataque. La corta se deshincha mareada y la larga se tambalea
    const kk = 1 - u; S.x = 17; S.y = -31 + 2 * kk; S.sx = S.sy = 1 + 0.25 * kk * (0.5 + 0.5 * Math.cos(te * 20)); S.rot = Math.sin(te * 15) * 0.4 * kk; S.ojo = 'mareo'; L.x = K0_CEN.L[0] - 5; L.rot = Math.sin(te * 11) * 0.12 * kk; L.ojo = 'mareo'; L.ala = 0.2; L.tem = kk > 0.6 ? 1 : 0;
  } else if (e === 'transforma') {
    // la W. Las dos vidas se tiñen de débil, la mecha de la larga corre, la cola se enrosca y la corta se calienta
    const v = Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.5); L.w = v; S.w = v; L.glow = 0.4 + 0.6 * u; L.cola = 0.4 + 0.6 * u; L.tem = u > 0.5 ? 1 : 0; S.tem = u > 0.3 ? 1 : 0; L.ojo = 'sorpresa'; S.ojo = 'sorpresa'; L.quema = u > 0.7 ? (u - 0.7) / 0.3 * 0.5 : 0;
    S.x = K0_CEN.L[0] + 8 + 6 * u; S.y = K0_CEN.L[1] - 9 - 3 * u; S.blanco = 0.3 * u; R.dither = 0;
  } else if (e === 'muere') {
    // se deshace en sus productos. La vida que decae revienta. La otra se desvanece, porque el kaón ya ha elegido
    const D = k0CanalVit(o), corto = D < 2, cp = D >= 6, k = k0Suave(Math.min(1, u * 1.3)), ida = k0Cl(u / 0.35, 0, 1);
    const V = corto ? S : L, O = corto ? L : S; V.blanco = Math.min(1, ida * 1.6); V.tem = ida < 1 ? 1 : 0; V.oculto = u > 0.2; O.ojo = 'sorpresa'; R.otraFuera = { quien: corto ? 'L' : 'S', k: ida };
    if (corto) { S.x = 10; S.y = -30; } else { L.quema = ida; }
    const cx = corto ? S.x : L.x, cy = corto ? S.y : L.y; R.trozos = u < 0.6 ? { x: cx, y: cy, k: u / 0.6, n: corto ? 7 : 12, cp } : null; R.destello = u < 0.3 ? { x: cx, y: cy, k: u / 0.3, cp } : null;
    const tipos = D === 0 ? ['pi', 'pi'] : D === 1 ? ['pi0', 'pi0'] : D === 2 ? ['pi', 'e', 'nu'] : D === 3 ? ['pi', 'mu', 'nu'] : D === 4 ? ['pi0', 'pi0', 'pi0'] : D === 5 ? ['pi', 'pi', 'pi0'] : D === 6 ? ['pi', 'pi'] : ['pi0', 'pi0'];
    R.balas = u > 0.08 && u < 0.85 ? { x: cx, y: cy, ang: tipos.length === 2 ? [0.2, 0.2 + Math.PI] : [-0.5, 0, 0.5], d: 3 + 30 * k, tipos, al: true } : null;
  }
  if (X.k0) Object.assign(R, X.k0);
  return R;
}
// El canal que enseña la vitrina en la muerte. Sale del ciclo del bucle, así el cuerpo que revienta es la vida que dice la reacción
const K0_VITC = { ciclo: -1, canal: 0 };
function k0CanalVit(o) { const X = (o && (o.extra || o)) || {}; if (X.canal !== undefined) return X.canal;
  try { const S = typeof VIT !== 'undefined' && VIT.est && VIT.est.kaon0; if (S) { const it = S.seq[S.i]; if (it && it.D) return it.D.canal; if (S.D) return S.D.canal;
    if (K0_VITC.ciclo !== S.ciclo) { K0_VITC.ciclo = S.ciclo; K0_VITC.canal = decayAnim('kaon0', { azar: vitAzar('kaon0', S.ciclo) }).canal; } return K0_VITC.canal; } } catch (err) { }
  return 0; }
// Lo que llama el kit. Pinta la escena de los dos cuerpos
function k0Escena(c, R, F, o) {
  const L = R.L, S = R.S, t = L.t, fase = Math.floor(t * 8) % 2;
  const pintaL = (x) => k0Larga(x, L, F), pintaS = (x) => k0Corta(x, S, F);
  // los fantasmas del desenfoque. Copias en damero que tiemblan alrededor de cada cuerpo
  if (R.fant > 0 && !L.oculto) { const j = Math.round(R.fant * 3); k0Fantasma(c, pintaL, (fase ? 1 : -1) * j, -Math.round(j / 2), fase); }
  if (R.fant > 0 && !S.oculto) { const j = Math.round(R.fant * 3); k0Fantasma(c, pintaS, (fase ? -1 : 1) * j, Math.round(j / 2), 1 - fase); }
  // la vida que se desvanece en la muerte, en damero y cada vez menos
  if (R.otraFuera) { const Q = R.otraFuera, quien = Q.quien === 'L' ? pintaL : pintaS; if (Q.k < 1) k0Fantasma(c, quien, 0, -Math.round(4 * Q.k), Math.floor(t * 14) % 2); }
  else if (!L.oculto) pintaL(c);
  // la corta, delante. Superpuesta a la larga va en damero, como si las dos fueran a la vez
  if (!S.oculto && !(R.otraFuera && R.otraFuera.quien === 'S')) { if (R.dither) k0Fantasma(c, pintaS, 0, 0, fase); else pintaS(c); }
  // el estallido
  if (R.destello) { const D = R.destello, r = 3 + 9 * D.k; c.fillStyle = D.cp ? '#ffe08a' : '#ffffff'; c.beginPath(); c.arc(D.x, D.y, r * (1 - 0.5 * D.k), 0, 6.2832); c.fill(); c.fillStyle = D.cp ? '#ffb030' : '#e2d4ff'; for (let i = 0; i < 8; i++) { const a = i * 0.785 + t * 3; c.fillRect(Math.round(D.x + Math.cos(a) * r), Math.round(D.y + Math.sin(a) * r * 0.8), 2, 2); } }
  if (R.trozos) { const Z = R.trozos; k0Trozos(c, Z.x, Z.y, Z.n, Z.k, Z.cp ? ['#ffd860', '#ffffff', K0.L[3]] : [K0.L[2], K0.L[3], K0.S[3], K0.A[2]], 0.4, 16); }
  if (R.balas && R.balas.al) { const B = R.balas; B.ang.forEach((a, i) => k0Bala(c, B.x, B.y, a, B.d, B.tipos[i])); }
}
// Lo que pide quien pinta. La ficha y el horneado viejo lo dan en o, el horneador de las vistas en o y en o.extra
const k0X = (o) => Object.assign({}, o, o && o.extra && typeof o.extra === 'object' ? o.extra : {});
function k0Pinta(c, e, te, caja, o) {
  const X = k0X(o);
  // el pase de emisión de los cuadros de la sala (ente_vistas.mjs).
  if (X.pase === 'emis') { const q = k0Lienzo('e', c); if (q) { const x = q.getContext('2d'); x.setTransform(c.getTransform()); k0PintaYa(x, e, te, caja, o);
    const im = x.getImageData(0, 0, q.width, q.height), d = im.data; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 110) { d[i + 3] = 0; continue; } const l = (d[i] * 0.3 + d[i + 1] * 0.55 + d[i + 2] * 0.15) / 255, v = l > 0.62 ? 255 : 0; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    x.putImageData(im, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(q, 0, 0); c.restore(); return; } }
  k0PintaYa(c, e, te, caja, o);
}
function k0PintaYa(c, e, te, caja, o) {
  const F = o.F || enteDatos('kaon0'), X = k0X(o), vista = X.vista;
  // los cuadros de la sala piden una sola vida o la pareja, con sus propios parámetros (juego/t2_k0_hornea.mjs)
  if (X.sala) { const Z = X.sala, R = { L: Object.assign({ x: 0, y: -22, t: o.t || 0, ojo: 'normal' }, Z.L || {}), S: Object.assign({ x: 0, y: -20, t: o.t || 0, ojo: 'normal' }, Z.S || {}), fant: Z.fant || 0, dither: Z.dither || 0 };
    if (!Z.L) R.L.oculto = true; if (!Z.S) R.S.oculto = true; if (vista !== undefined) { R.L.vista = R.S.vista = vista; R.L.pase = R.S.pase = X.pase; } if (Z.destello) R.destello = Z.destello; if (Z.trozos) R.trozos = Z.trozos; k0Escena(c, R, F, o); return; }
  const R = k0Params(e, te, o.u, o); if (vista !== undefined) { R.L.vista = R.S.vista = vista; R.L.pase = R.S.pase = X.pase; }
  if (!R.ondula) { k0Escena(c, R, F, o); return; }
  const T = c.getTransform(), W = c.canvas.width, H = c.canvas.height, q = k0Lienzo('o', c); if (!q) { k0Escena(c, R, F, o); return; }
  const x = q.getContext('2d'); x.setTransform(T); k0Escena(x, R, F, o);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H; y++) { const dx = Math.round(Math.sin(y * 0.5 - (o.t || te) * 30) * R.ondula); c.drawImage(q, 0, y, W, 1, dx, y, W, 1); } c.restore();
}

// ===================== las ocho direcciones en la sala =====================
// Cinco vistas dibujadas con k0Pinta (o.vista) y horneadas con juego/ente_vistas.mjs, las otras tres en espejo. Nombres k0_v<vista>_<estado><i>.
// Estados. La larga, m vuelo (8), a aviso de su abanico (4), t la W (4) y c cortada (3). La corta, s vuelo (6), sa aviso (4) y st la W (2).
// El doble del nacimiento, d (6), con la corta que se asoma y se separa. El golpe es por código (tinte y aplastado de m9Spr).
// El K̄⁰ solo se ve doble y lleva sus propios cuadros del doble (k0a_v<vista>_d<i>), con la extrañeza en el otro núcleo.
// Los trozos del estallido (k0_x, k0_sx) no tienen dirección y los retratos (kaon0_q, antikaon0_q) son de la ficha, se quedan.
const k0Sn = (i, n) => Math.sin(i / n * 6.2832);
function k0Hornea(v, st, i) {
  const Y = -22, H = (sala, t) => ({ e: 'pose', te: 0.1, t, extra: { sala } });
  if (st === 'm') return H({ L: { y: Y, ala: 0.5 + 0.5 * k0Sn(i, 8), cola: 0.35 + 0.15 * k0Sn(i, 8), glow: 0.25 } }, i * 0.17);
  if (st === 'a') return H({ L: { y: Y, ala: 1 - 0.1 * (i % 2), glow: 0.45 + 0.18 * i, cola: 0.5 + 0.15 * i, ojo: 'enfado', blanco: 0.08 * i, quema: i >= 2 ? 0.2 * (i - 1) : 0 } }, i * 0.1);
  if (st === 't') return H({ L: { y: Y, w: (i + 1) / 4, glow: 0.5 + 0.15 * i, cola: 0.5 + 0.15 * i, ojo: 'sorpresa', quema: 0.1 * i } }, i * 0.1);
  if (st === 'c') return H({ L: { y: Y, rot: [0.15, -0.12, 0.06][i], ojo: 'mareo', ala: 0.2 } }, i * 0.1);
  if (st === 's') return H({ S: { y: -20, bat: k0Sn(i, 6), estela: 0.7 } }, i * 0.05);
  if (st === 'sa') return H({ S: { y: -20, sx: 1 + 0.11 * i, sy: 1 + 0.11 * i, blanco: 0.13 * i, ojo: 'avisa', bat: 0.4 * (i % 2 ? 1 : -1) } }, i * 0.05);
  if (st === 'st') return H({ S: { y: -20, w: 0.6 + 0.4 * i, ojo: 'sorpresa', blanco: 0.15 * i } }, 0.1);
  if (st === 'd') { const k = i / 5; return H({ L: { x: -2, y: Y, ala: 0.5 + 0.5 * k0Sn(i, 3), ojo: i < 2 ? 'cierra' : 'sorpresa', tem: 0, blanco: 0.3 * (1 - k) }, S: { x: -1 + 7 * k, y: Y - 7 - 3 * k, bat: k0Sn(i, 2), ojo: i < 2 ? 'cierra' : 'sorpresa', blanco: 0.3 * (1 - k) }, fant: 1 - 0.6 * k, dither: i < 3 ? 1 : 0 }, i * 0.11); }
  return null; }
// otros, los cuadros sin dirección que se quedan al volver a hornear (trozos del estallido y retratos de la ficha y de la caída).
const K0_VISTAS = { pre: 'k0', v: [0, 45, 90, 135, 180], lado: 90, n: { m: 8, a: 4, t: 4, c: 3, s: 6, sa: 4, st: 2, d: 6 }, pases: ['color', 'emis'], hornea: k0Hornea,
  otros: Object.fromEntries(['antikaon0_q', 'kaon0_m0', 'kaon0_q', 'k0_sx0', 'k0_sx1', 'k0_sx2', 'k0_sx3', 'k0_x0', 'k0_x1', 'k0_x2', 'k0_x3', 'k0_x4', 'k0_x5'].map(k => [k, 't2k0_' + k])) };
const K0A_VISTAS = { pre: 'k0a', v: [0, 45, 90, 135, 180], lado: 90, n: { d: 6 }, pases: ['color', 'emis'], hornea: k0Hornea };

// ===================== la ficha =====================
const K0_FICHA = {
  familia: 'mesones', papel: 'normal', nivel: 3,
  n: 'Kaon Moth', real: 'Neutral kaon', simbolo: 'K⁰',      /* El pión es el único murciélago. El cuerpo es una polilla y un vencejo */
  carga: 0, masaMeV: 497.611, vidaS: 8.954e-11, vidaS2: 5.116e-8, quarks: ['d', 's̄'], sabor: 's',
  clase: 'pequeno', anti: false, gemelo: null, monstruo: 'kaon0', vuela: true, vistas: K0_VISTAS,
  vitrina: {
    pinta: k0Pinta,
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 1.2, avanza: 2.8, avisa: 0.8, ataca: 0.8, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1, muere: 1.4, pose: 2.4 },
  },
  pruebas: {
    foton: { efecto: 'poco', linea: 'Little damage. It has no overall charge. The Photon touches only the charged quarks inside.' },
    gluon: { efecto: 'doble', linea: 'Double damage. The strong force pulls its quark pair apart.' },
    w: { efecto: 'transforma', linea: 'The weak force makes it decay now, away from you.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: K0_DECAY.map(d => ({ p: d.p, productos: d.productos, rot: d.rot })),
  ficha: {
    lema: 'One particle with two different lifetimes.',
    que: 'A down quark and a strange antiquark. It travels as a mix of two kaons, a short one and a long one. The long one lives about 570 times longer.',
    dato: 'In 1964 the long kaon was seen breaking into two pions about twice in a thousand times. This showed that matter and antimatter do not behave exactly alike.',
    masaComp: 'half a proton',
    beat: { foton: 'Weak', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE K⁰ 12. NIGHT 3. HALL C.',
      vis: 'It left the tungsten target as one blurred shape, then pulled apart into a small fast one and a big slow one.',
      varela: 'Neutral kaon. It weighs about half a proton and has two lifetimes. The short kaon lasts 90 trillionths of a second, the long kaon 51 billionths. In 1964 James Cronin and Val Fitch saw the long one decay into two pions, two times in a thousand.',
      souto: 'The Kaon Moth. In the hall it splits into its two kaons. The small one runs off. Hit the big one before it bursts.',
      tu: (st) => (st.medidos || 0) + ' neutral kaons measured. ' + (st.decaidos ? st.decaidos + ' burst on their own. I count the long ones.' : 'None has burst on its own yet.'),
      frag: { n: 12, arco: 1, noche: 3, txt: 'In 1964 the kaon showed that matter and its mirror are not perfect copies. Varela underlined that in my notes. Swap matter for antimatter and left for right, and nature notices. Add a time flip and it never has.' },
    },
    physics: [
      ['What it is', 'A down quark and a strange antiquark. The weak force turns it into its antiparticle and back, so what flies is a blend of two kaons with different lives.'],
      ['Two lives', 'The short one lives 90 trillionths of a second and breaks into two pions. The long one lives 570 times more. A symmetry rule of nature forbids it from breaking into two pions, so it breaks into three particles.'],
    ],
    hall: [
      ['In the hall', 'A kaon and an antikaon leave each collision together. Each splits in two. The small one bursts a second later, two pions back to back. The big one circles, then fires a fan of three.'],
      ['How to fight it', 'The Gluon breaks it. The W makes either life burst at once, away from you.'],
    ],
    history: { fecha: '1964', quien: 'Cronin, Fitch and team', donde: 'Brookhaven', imagen: '45 two pion decays in 22,700.',
      txt: ['Rochester and Butler saw the first kaon in 1947, a V in a cloud chamber in Manchester. In 1964 a Princeton team at Brookhaven found 45 long kaons that broke into two pions among 22,700 decays. Cronin and Fitch shared the Nobel Prize in Physics in 1980.'] },
    rigour: {
      real: ['Its mass, its two lifetimes and the real shares of what it breaks into.', 'The long one still breaks into two charged pions about two times in a thousand. The symmetry rule is broken, and that was the 1964 discovery.'],
      game: ['The long one really lives 570 times longer. Here about ten times, or you would wait ten minutes.', 'A real kaon decays once, as the short one or the long one, half and half. Here you see both lives.', 'Real decays give no warning. The lanes are invented for the game.', 'GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), strange mesons.","G. D. Rochester and C. C. Butler, Nature 160, 855 (1947).",
    "J. H. Christenson, J. W. Cronin, V. L. Fitch and R. Turlay, Physical Review Letters 13, 138 (1964).", "Nobel Prize in Physics 1980, James W. Cronin and Val L. Fitch, nobelprize.org."],
};
ente2('kaon0', K0_FICHA);
// El antikaón neutro de la pareja. No sale en el bestiario. En la sala lleva las chispas de antimateria mientras aún es doble.
// Tiene el quark extraño y no el antiextraño, así que la extrañeza va en el otro núcleo. Al partirse da las mismas dos vidas que el kaón
ente2('antikaon0', {
  oculto: true, familia: 'antimateria', papel: 'normal', nivel: 3, n: 'Antikaon Moth', real: 'Neutral antikaon', simbolo: 'K̄⁰', carga: 0, masaMeV: 497.611, vidaS: 8.954e-11,
  quarks: ['s', 'd̄'], sabor: 's', clase: 'pequeno', anti: true, gemelo: 'kaon0', monstruo: 'antikaon0', cuenta: 'kaon0', vuela: true, vistas: K0A_VISTAS,      
  vitrina: { pinta: k0Pinta, dur: K0_FICHA.vitrina.dur }, pruebas: K0_FICHA.pruebas, decay: K0_FICHA.decay,
  tabs: { rigour: { real: ['The antiparticle of the neutral kaon. Same two lives.'], game: ['Hidden. It only gives the antikaon its colours in the hall.'] } }, fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), strange mesons."],
});

// ===================== en la sala =====================
// Tipo propio kaon0. Nace doble del choque, se parte en su parte corta y su parte larga (m.parte 'dual', 'corta', 'larga').
// Tabla de fuerzas Fotón poco (0,2, como el kaón de antes), Gluon el doble, W normal. Lo que mata una fuerza deja sus dos quarks, la ruta de siempre de juego.js
if (typeof m9Tipo === 'function') m9Tipo('kaon0', { hp: K0.hpD, r: 0.7, vel: K0.velL, rs: [13, 4], q: 2, alto: 36, vida: 0, cd: [2, 3] }, [0.2, 2, 1]);
const k0F = (f, otro) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : (M && M.frames && M.frames[otro]) ? otro : 'kaon_m0';
const K0_MANCHAS = {};
// Hacia dónde mira cada parte en la sala (ente_vistas.js)
function k0Rumbo(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90; const J = G.J, R = m.rompe;
  if (m.parte === 'dual' || !m.parte) return dirElige(m, { mira: J, ya: true });
  if (R) return R.por === 'w' || m.parte === 'larga' ? dirElige(m, { dx: Math.cos(R.ang), dy: Math.sin(R.ang), ya: true, hist: 6 }) : dirElige(m, { mira: J, ya: true, hist: 6 });
  if (m.parte === 'corta') return dirElige(m);
  if (m.tCorte && G.t - m.tCorte < 0.7) return m.d8 ? m.d8.g : 90;
  if (m.reloj !== undefined && m.reloj < K0.avisoL + 0.4) return m.d8 ? m.d8.g : 180;      // se queda quieta de cara justo antes de avisar, así el aviso no le hace ir y volver
  // vuela en espiral. Mira por la tangente de su vuelta (no por el paso de un cuadro, que tiembla con el centro que la sigue) y te mira de reojo.
  // Recién partida te mira más y el reojo baja poco a poco, así el giro al arrancar la espiral es uno solo
  const tx = -Math.sin(m.ph || 0) * (m.giro || 1), ty = Math.cos(m.ph || 0) * 0.75 * (m.giro || 1), tl = Math.hypot(tx, ty) || 1, hx = J.x - m.x, hy = J.y - m.y, hl = Math.hypot(hx, hy) || 1;
  const w = 0.5 + 2.5 * k0Cl(1 - (G.t - (m.tL0 || -9)) / 1.2, 0, 1);
  return dirElige(m, { dx: tx / tl + w * hx / hl, dy: ty / tl + w * hy / hl, hist: 16 });
}
const k0Libre = () => !G.jefe && !G.jefePend && !G.higgs && !(typeof eliteViva === 'function' && eliteViva());
const k0Ang = (a) => ((a % 6.2832) + 9.4248) % 6.2832 - 3.1416;
// Los piones de un estallido golpean a los monstruos que pillan en su línea, como el cono del tauón. Devuelve cuántos tocó
function k0PegaMon(x, y, a, L, de) { let n = 0; const nx = Math.cos(a), ny = Math.sin(a);
  for (const o of G.mon.slice()) { if (o === de || o.muerto || o.est === 'nace' || TIPOS[o.t].jefe) continue; const dx = o.x - x, dy = o.y - y, sl = dx * nx + dy * ny; if (sl > 0 && sl < L && Math.abs(dx * ny - dy * nx) < TIPOS[o.t].r + 0.45) { golpeBruto(o, K0.golpeMon, x, y); n++; } } return n; }
// El desdoblamiento. El doble se queda como la larga y suelta la corta, que sale disparada de lado
function k0Parte(m) {
  const t = G.t, J = G.J, an = !!m.anti, aj = Math.atan2(J.y - m.y, J.x - m.x), a = aj + (azar() < 0.5 ? 1 : -1) * (1.25 + 0.6 * azar());
  m.anti = false; m.vistoAnti = an;      // el corto y el largo no son ni materia ni antimateria. Los dos son mezcla de K⁰ y K̄⁰
  const n = engendra('kaon0', m.x, m.y);
  if (n.fantasma) {      // sin sitio en la sala. El kaón elige una sola vida, mitad y mitad, que es lo que hace de verdad
    if (azar() < 0.5) { k0HazCorta(m, a); texto(m.x, m.y + 2.4, (an ? 'K̄⁰' : 'K⁰') + ' → K⁰ₛ', K0.LIL); } else { k0HazLarga(m); texto(m.x, m.y + 2.4, (an ? 'K̄⁰' : 'K⁰') + ' → K⁰ʟ', K0.VIO); } return; }
  n.z = m.z; k0HazCorta(n, a); k0HazLarga(m);
  m.hp = K0.hpL * Math.max(0.3, m.hp / K0.hpD); m.hpAnt = m.hp;
  texto(m.x, m.y + 2.6, (an ? 'K̄⁰' : 'K⁰') + ' → K⁰ₛ + K⁰ʟ', K0.LIL); SON.cambia && SON.cambia(m.x, m.y);
  efecto({ k: 'onda', x: m.x, y: m.y, z: (m.z || 0) + 0.6, r0: 6, r1: 50, dur: 0.45, col: K0.LIL, gr: 2 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 1, dur: 0.3, col: K0.VIO, r: 40, fz: 1.8, lf: 0.6 });
  const p = pies(m.x, m.y, (m.z || 0) + 0.8); chispas(p[0], p[1], 14, BLANCO, K0.VIO, 40, 160, a, 0.8, 0, 0.4);
}
function k0HazCorta(m, a) { m.parte = 'corta'; m.anti = false; m.hp = Math.min(m.hp, K0.hpS); m.hpAnt = m.hp; m.tS = G.t; m.vx = Math.cos(a) * K0.velS; m.vy = Math.sin(a) * K0.velS; m.esp = m.vx < 0; m.rompe = null;
  if (typeof dirElige === 'function') { m.d8 = null; dirElige(m, { dx: m.vx, dy: m.vy, ya: true }); } }      /* sale ya mirando por donde huye */
function k0HazLarga(m) { m.tL0 = G.t; m.parte = 'larga'; m.anti = false; m.reloj0 = m.reloj = k0Cl(K0.vidaL * expo(), K0.vidaLmin, K0.vidaLmax); m.cx = m.x; m.cy = m.y; m.ph = azar() * 6.283; m.giro = azar() < 0.5 ? 1 : -1; m.rastro = []; m.rompe = null; }
// La corta empieza a romperse. Un eje por el cuerpo, con los dos pasillos marcados en el suelo
function k0RompeS(m, por, dur) {
  const J = G.J, aj = Math.atan2(J.y - m.y, J.x - m.x), ang = por === 'w' ? aj + Math.PI / 2 : aj;      // con la W el eje va de lado, lejos de ti
  m.rompe = { t0: G.t, t1: G.t + dur, por, ang, canal: azar() < 0.692 ? 'pp' : 'nn' }; SON.carga && SON.carga(dur, m.x, m.y);
}
// La larga empieza a romperse. Abanico de tres cuerpos, o los dos piones de la violación de CP
function k0RompeL(m, por, dur) {
  const J = G.J; let ang = Math.atan2(J.y - m.y, J.x - m.x);
  if (por === 'w') { let mejor = null, bd = 1e9; for (const o of G.mon) { if (o === m || o.muerto || o.est === 'nace' || TIPOS[o.t].jefe) continue; const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < bd && d < 12) { bd = d; mejor = o; } }
    ang = mejor ? Math.atan2(mejor.y - m.y, mejor.x - m.x) : ang + Math.PI; if (Math.abs(k0Ang(ang - Math.atan2(J.y - m.y, J.x - m.x))) < K0.abL + 0.35) ang += (azar() < 0.5 ? 1 : -1) * (K0.abL + 0.6); }
  let cp = null; const r = azar(), forzado = typeof window !== 'undefined' && window.__k0CP;
  if ((forzado || r < K0.cpPP + K0.cpNN) && k0Libre()) { cp = forzado ? 'pp' : r < K0.cpPP ? 'pp' : 'nn'; if (typeof window !== 'undefined') window.__k0CP = false; }
  let i = 0, a = 0; const rr = azar(); for (; i < K0_TRES.length - 1; i++) { a += K0_TRES[i].p; if (rr < a) break; }
  const prods = K0_TRES[i].prods.slice(); for (let k = prods.length - 1; k > 0; k--) { const j = Math.floor(azar() * (k + 1)), x = prods[k]; prods[k] = prods[j]; prods[j] = x; }
  m.rompe = { t0: G.t, t1: G.t + dur, por, ang, tres: i, prods, cp }; SON.carga && SON.carga(dur, m.x, m.y);
}
// Lo que sale. tipo 'pi' pión con carga, 'pi0' pión neutro (dos fotones), 'e' electrón, 'mu' muon, 'nu' neutrino (flecha que no pega)
const K0_PROD = { pi: { col: K0.PI, s: 'π' }, pi0: { col: K0.ORO, s: 'π⁰' }, e: { col: K0.CIA, s: 'e' }, mu: { col: K0.MU, s: 'μ' }, nu: { col: K0.GRI, s: 'ν' } };
function k0Sale(m, tipo, a, L, v, dano, s) {
  const x = m.x, y = m.y; if (tipo === 'nu') { flecha(x, y, a, null, false); return 0; }
  if (tipo === 'pi0') { m9Gamma(x, y, a - 0.04, L, m, dano, 'kaon0'); m9Gamma(x, y, a + 0.04, L, m, dano, 'kaon0'); SON.gamma && SON.gamma(x, y); }
  else m9Bala({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, dur: L / v, r: 0.5, dano, col: s === 'oro' ? K0.ORO : K0_PROD[tipo].col, traza: true, vidaTraza: 2.6, fuente: 'kaon0' });
  return tipo === 'pi0' ? 0 : k0PegaMon(x, y, a, L, m);
}
function k0Cuenta(m, por) { const k = clave(m); m.muerto = true; G.decaidos[k] = (G.decaidos[k] || 0) + 1; if (por === 'vida') G.decaen++; }
function k0Efecto(m, col, r) { const p = pies(m.x, m.y, (m.z || 0) + 0.8); SON.decae && SON.decae(m.x, m.y); tiembla(r > 60 ? 3 : 1.6); G.destello = Math.max(G.destello, r > 60 ? 0.18 : 0.08);
  efecto({ k: 'onda', x: m.x, y: m.y, z: (m.z || 0) + 0.6, r0: 6, r1: r, dur: 0.45, col, gr: 2 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 1, dur: 0.3, col, r: r * 0.6, fz: 2.2, lf: 0.8 }); chispas(p[0], p[1], 22, BLANCO, col, 50, 220, 0, Math.PI, 0, 0.5, 2); }
function k0RevientaS(m) {
  const R = m.rompe, w = R.por === 'w', d = w ? 0 : K0.danoS, pp = R.canal === 'pp'; k0Cuenta(m, R.por); k0Efecto(m, pp ? K0.VIO : K0.ORO, 55);
  let n = 0; for (const s of [0, 1]) n += k0Sale(m, pp ? 'pi' : 'pi0', R.ang + s * Math.PI, K0.LS, K0.vBalaS, d);
  if (w && n) { G.combos[2]++; for (let i = 0; i < Math.min(6, 2 * n); i++) evento(7, '*'); texto(m.x, m.y + 2.2, 'kaon pions', AMAR); SON.hito && SON.hito(); }
  texto(m.x, m.y + 1.8, pp ? 'K⁰ₛ → π⁺ π⁻' : 'K⁰ₛ → π⁰ π⁰', pp ? K0.LIL : K0.ORO);
  m12Fin({ t: 'kaon0', k: 'S', x: m.x, y: m.y, z: m.z || 0, dur: 1.1, angs: [R.ang, R.ang + Math.PI], prods: pp ? ['π⁺', 'π⁻'] : ['π⁰', 'π⁰'], v: pp ? K0.vBalaS : 30, L: K0.LS });
}
function k0RevientaL(m) {
  const R = m.rompe, w = R.por === 'w'; k0Cuenta(m, R.por); G.k0L = (G.k0L || 0) + 1;
  if (R.cp) { k0CP(m, R); return; }
  const T = K0_TRES[R.tres], d = w ? 0 : K0.danoL; k0Efecto(m, K0.VIO, 80); let n = 0;
  R.prods.forEach((tp, i) => { n += k0Sale(m, tp, R.ang + (i - 1) * K0.abL, K0.LL, K0.vBalaL, d); });
  if (w && n) { G.combos[2]++; for (let i = 0; i < Math.min(8, 2 * n); i++) evento(7, '*'); texto(m.x, m.y + 2.4, 'kaon pions', AMAR); SON.hito && SON.hito(); }
  texto(m.x, m.y + 2, T.rot, K0.LIL);
  m12Fin({ t: 'kaon0', k: 'L', x: m.x, y: m.y, z: m.z || 0, dur: 1.2, angs: R.prods.map((_, i) => R.ang + (i - 1) * K0.abL), prods: R.prods.map(q => K0_PROD[q].s), cols: R.prods.map(q => K0_PROD[q].col), v: K0.vBalaL, L: K0.LL });
}
// El momento épico. La larga se rompe en dos piones, como no debía. CP violation, Cronin y Fitch, 1964. No te hacen daño y traen premio
function k0CP(m, R) {
  const J = G.J, pp = R.cp === 'pp'; G.k0CP = (G.k0CP || 0) + 1; G.k0CPt = G.t;
  k0Efecto(m, K0.ORO, 140); tiembla(7); G.destello = Math.max(G.destello, 0.6); G.parada = Math.max(G.parada, 0.35); SON.hito && SON.hito(); SON.victoria && SON.victoria();
  for (const s of [0, 1]) k0Sale(m, pp ? 'pi' : 'pi0', R.ang + s * Math.PI, K0.LL + 3, K0.vBalaL, 0, 'oro');
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 10, r1: 200, dur: 0.9, col: K0.ORO, gr: 4 });
  // el premio. La Descarga lista, vida y sucesos de señal
  if (!G.descarga && !G.ulti) J.ulti = 1; J.hp = Math.min(100, J.hp + 25); for (let i = 0; i < 8; i++) evento(6, '*');
  texto(J.x, J.y - 1.4, 'Prize. Discharge ready, +25', AMAR);
  if (typeof m9Radio === 'function') m9Radio('Two pions from a long kaon. Write that down. Cronin and Fitch found 45 in 22,700. It won them a Nobel.', 'varela', 6.5);
  m12Fin({ t: 'kaon0', k: 'cp', x: m.x, y: m.y, z: m.z || 0, dur: 3.4, angs: [R.ang, R.ang + Math.PI], prods: pp ? ['π⁺', 'π⁻'] : ['π⁰', 'π⁰'], cols: [K0.ORO, K0.ORO], v: K0.vBalaL, L: K0.LL + 3, rot: pp ? 'K⁰ʟ → π⁺ π⁻' : 'K⁰ʟ → π⁰ π⁰', n: G.k0L });
}
// La pareja del choque. Un kaón y un antikaón, la extrañeza sale a pares
function k0Pareja(sq, c) { const a = azar() * 6.283; sq('kaon0', false, a); sq('kaon0', true, a + Math.PI); }
if (typeof NACE9 !== 'undefined') NACE9.par_k0 = k0Pareja;
if (typeof M9 !== 'undefined') M9.kaon0 = {
  alto0: 0.6,
  get frame0() { return k0F('k0_v180_d0', 'kaon0_q'); },
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J;
    if (!m.parte) { m.parte = 'dual'; m.tD0 = t; m.esp = ux < 0; }
    if (m.parte === 'dual') { m.z = 0.6 + 0.12 * Math.sin(t * 9 + m.id); m.x += Math.sin(t * 31 + m.id) * 0.4 * dt; if (t - m.tD0 >= K0.tDual) k0Parte(m); return; }
    if (m.parte === 'corta') {
      m.z = 0.7 + 0.15 * Math.sin(t * 7 + m.id);
      if (m.rompe) { m.vx *= 0.8; m.vy *= 0.8; m.x += m.vx * dt; m.y += m.vy * dt; if (t >= m.rompe.t1) k0RevientaS(m); return; }
      const f = Math.max(0, 1 - (t - m.tS) / K0.tHuye); m.x += m.vx * dt * (0.3 + 0.7 * f); m.y += m.vy * dt * (0.3 + 0.7 * f);
      if (m.x < -LIM.x + 1 || m.x > LIM.x - 1) m.vx = -m.vx; if (m.y < LIM.y0 + 1 || m.y > LIM.y1 - 1) m.vy = -m.vy; if (Math.abs(m.vx) > 0.5) m.esp = m.vx < 0;
      if (t - m.tS >= K0.tHuye) k0RompeS(m, 'vida', K0.avisoS); return; }
    // la larga. Vuela en espiral alrededor de un centro que se acerca despacio. Su mecha se consume y al final suelta el abanico
    m12Radio(m, 'kaon0', 'Neutral kaons. Each one is a short life and a long one in the same coat. The long one almost never makes two pions. Almost.', 'varela');
    m.z = 0.75 + 0.18 * Math.sin(t * 1.7 + m.id);
    if (m.rompe) { m.x += Math.sin(t * 40) * 0.6 * dt; if (t >= m.rompe.t1) k0RevientaL(m); return; }
    if (m.tCorte && t - m.tCorte < 0.7) return;
    m.reloj -= dt; if (m.reloj <= K0.avisoL) { k0RompeL(m, 'vida', K0.avisoL); return; }
    if (m.cx === undefined) k0HazLarga(m);
    const dc = Math.hypot(J.x - m.cx, J.y - m.cy) || 1, quiere = dc > 7 ? 1 : dc < 4.5 ? -0.6 : 0; m.cx += (J.x - m.cx) / dc * 0.9 * quiere * dt; m.cy += (J.y - m.cy) / dc * 0.9 * quiere * dt;
    m.cx = k0Cl(m.cx, -LIM.x + 3, LIM.x - 3); m.cy = k0Cl(m.cy, LIM.y0 + 2.5, LIM.y1 - 2.5);
    m.ph += m.giro * 0.95 * dt; const R = 2.4 + 1.1 * Math.sin(t * 0.45 + m.id), x1 = m.cx + Math.cos(m.ph) * R, y1 = m.cy + Math.sin(m.ph) * R * 0.75, vx = (x1 - m.x) / Math.max(dt, 1e-3);
    m.x += (x1 - m.x) * Math.min(1, dt * 3); m.y += (y1 - m.y) * Math.min(1, dt * 3); if (Math.abs(vx) > 0.2) m.esp = vx < 0;
    if (!m.rastro) m.rastro = []; if (!m.tR || t - m.tR > 0.09) { m.tR = t; m.rastro.push([m.x, m.y, m.z, t]); if (m.rastro.length > 16) m.rastro.shift(); }
  },
  // lo rompe una fuerza. Deja sus dos quarks, la ruta de siempre. El de la pareja deja de ser antimateria para que el cuaderno lo cuente como kaón neutro
  mata(m, fuerza) { if (m.parte === 'dual') m.anti = false; if (m.rompe) texto(m.x, m.y + 1.8, 'broken before it decayed', K0.LIL); return false; },
  W(m) { return m.parte === 'corta' || m.parte === 'larga' ? !(m.rompe && m.rompe.por === 'w') : false; },
  noW: 'still two at once',
  transforma(m) { m.wHecho = true; marcaW(m); mide(clave(m)); G.cambiados.kaon0 = (G.cambiados.kaon0 || 0) + 1; evento(2, '*'); texto(m.x, m.y + 1.6, 'the W makes it decay', VIOL); SON.cambia && SON.cambia(m.x, m.y);
    if (m.parte === 'corta') k0RompeS(m, 'w', K0.avisoW); else k0RompeL(m, 'w', K0.avisoW); return true; },
  botArma(m, d, alG, pol) { if (m.rompe) return 1; if (d < alG + 1) return 1; return m.parte === 'larga' && !(pol && pol.sinW) ? 2 : 0; },
  botMueve(m, J, huye, huyeRecta) { const R = m.rompe; if (!R) return [0, 0]; const L = m.parte === 'corta' ? K0.LS : K0.LL, angs = m.parte === 'corta' ? [R.ang, R.ang + Math.PI] : [-1, 0, 1].map(i => R.ang + i * K0.abL);
    angs.forEach((a, i) => { if (m.parte === 'larga' && R.prods && R.prods[i] === 'nu' && !R.cp) return; huyeRecta(m.x, m.y, m.x + Math.cos(a) * L, m.y + Math.sin(a) * L, 1.3, 6, G.t > R.t1 - 0.5); }); return [0, 0]; },
  // Ocho direcciones. El doble mira a quien juega, así se ve partirse de frente. La corta mira por donde huye y al avisar te mira
  // con el eje por el cuerpo. La larga vuela en espiral y te mira de reojo, y al avisar mira por el centro de su abanico. El golpe es por código
  dibuja(m, S, pon) {
    const t = G.t, z = m.z || 0, g = S(pies(m.x, m.y)), b = S(pies(m.x, m.y, z + 0.9)), lr = (m.d8 && m.d8.lr) || (m.esp ? -1 : 1); let C, dx = 0;
    const vista = (V, st, i) => typeof dirCuadro === 'function' ? dirCuadro(V, k0Rumbo(m), st, i, 'kaon0_q', (m.d8 && m.d8.lr) || lr) : { f: 'kaon0_q', esp: m.esp, v: 90 };
    if (m.parte === 'dual' || !m.parte) { const u = k0Cl((t - (m.tD0 || t)) / K0.tDual, 0, 0.999); C = vista(m.anti ? K0A_VISTAS : K0_VISTAS, 'd', Math.floor(u * 6)); dx = Math.round(Math.sin(t * 47 + m.id) * 1.5);
      foco(b[0] + CX, b[1] + CY, 40, K0.LIL, 1.1, 0.4); PIN.mancha(b[0], b[1], 30, 24, K0.VIO, 0.35 + 0.2 * Math.sin(t * 20), 1.5); m9Spr(pon, m, k0F(C.f, 'kaon0_q'), { z, dx, esp: C.esp }); return; }
    if (m.parte === 'corta') {
      const R = m.rompe;
      if (R) { const u = k0Cl((t - R.t0) / (R.t1 - R.t0), 0, 1), col = R.canal === 'pp' ? K0.PI : K0.ORO, w = R.por === 'w';
        C = w ? vista(K0_VISTAS, 'st', Math.min(1, Math.floor(u * 2))) : vista(K0_VISTAS, 'sa', Math.min(3, Math.floor(u * 4))); dx = Math.round(Math.sin(t * 60) * (1 + u));
        for (const s of [0, 1]) { const a = R.ang + s * Math.PI, e = S(pies(m.x + Math.cos(a) * K0.LS, m.y + Math.sin(a) * K0.LS)); fxCarril(g[0], g[1], e[0], e[1], 0.55 * M.PXM, u, w ? VIOL : col, 0.95); }
        fxZona(g[0], g[1], 1.1 * M.PXM, u, w ? VIOL : col, 0.8, { liso: true }); }
      else C = vista(K0_VISTAS, 's', Math.floor(t * 16 + m.id) % 6);
      foco(b[0] + CX, b[1] + CY, 26, K0.LIL, 0.9, 0.35); m9Spr(pon, m, k0F(C.f, 'kaon0_q'), { z, dx, esp: C.esp }); return; }
    // la larga. El rastro de su espiral, el abanico que avisa y la luz de la mecha
    if (m.rastro) m.rastro.forEach((r, i) => { const k = (i + 1) / m.rastro.length, q = S(pies(r[0], r[1], r[2] + 0.4)); PIN.mancha(q[0], q[1], 4 + 3 * k, 4 + 3 * k, K0.VIO, 0.12 + 0.3 * k * k, 1.3); });
    const R = m.rompe, mecha = m.reloj0 ? k0Cl(1 - m.reloj / m.reloj0, 0, 1) : 0;
    if (R) { const u = k0Cl((t - R.t0) / (R.t1 - R.t0), 0, 1), w = R.por === 'w'; C = vista(K0_VISTAS, w ? 't' : 'a', Math.min(3, Math.floor(u * 4))); dx = Math.round(Math.sin(t * 55) * (0.5 + u));
      R.prods.forEach((tp, i) => { const a = R.ang + (i - 1) * K0.abL, e = S(pies(m.x + Math.cos(a) * K0.LL, m.y + Math.sin(a) * K0.LL)), nu = tp === 'nu' && !R.cp; fxCarril(g[0], g[1], e[0], e[1], 0.5 * M.PXM, nu ? u * 0.5 : u, w ? VIOL : K0_PROD[tp].col, nu ? 0.35 : 0.95); });
      fxZona(g[0], g[1], 1.4 * M.PXM, u, w ? VIOL : K0.VIO, 0.8, { liso: true }); }
    else if (m.tCorte && t - m.tCorte < 0.7) C = vista(K0_VISTAS, 'c', Math.min(2, Math.floor((t - m.tCorte) / 0.7 * 3)));
    else C = vista(K0_VISTAS, 'm', Math.floor(t * 6.5 + m.id * 0.7) % 8);
    const late = 0.6 + 0.4 * Math.sin(t * (4 + 14 * mecha) + m.id); foco(b[0] + CX, b[1] + CY, 34 + 16 * mecha, K0.VIO, (0.6 + 1.2 * mecha) * late, 0.35);
    // las manchas del ala se encienden con la mecha. Van donde caen las manchas en su vista, con su espejo
    if (mecha > 0.55 && !R) { const p = S(pies(m.x, m.y, z)), V8 = C.v === null || C.v === undefined ? 90 : C.v, MV = K0_MANCHAS[V8] || (K0_MANCHAS[V8] = k0ManchasVista(V8));
      for (const q of MV) PIN.mancha(p[0] + q[0] * (C.esp ? -1 : 1), p[1] + q[1], 7, 7, [0.9, 0.66, 1], (mecha - 0.55) * 2 * late / Math.sqrt(MV.length), 1.4); }
    m9Spr(pon, m, k0F(C.f, 'kaon0_q'), { z, dx, esp: C.esp });
  },
  // lo que queda al reventar. Los trozos, el destello y el nombre de cada producto que vuela
  finD(f, S, pon) {
    if (G.t - f.t0 >= f.dur) return; const u = k0Cl((G.t - f.t0) / f.dur, 0, 1), e = G.t - f.t0, c = S(pies(f.x, f.y, f.z + 0.9)), cp = f.k === 'cp';
    if (u < 0.5) { const n = f.k === 'S' ? 4 : 6, i = Math.min(n - 1, Math.floor(u / 0.5 * n)), p = pies(f.x, f.y, f.z); pon({ f: k0F((f.k === 'S' ? 'k0_sx' : 'k0_x') + i, 'kaon0_q'), mx: p[0], my: p[1], alto: 30, ex: 1, ey: 1, alfa: 1, amb: AMB_S, rs: [12, 4], z: f.z, gx: f.x, gy: f.y, orden: pant(f.x, f.y)[1], tinte: cp ? [1, 0.85, 0.4, 0.5] : null }); }
    if (u < 0.3) { const k = 1 - u / 0.3; PIN.mancha(c[0], c[1], 40 * k + 8, 34 * k + 8, cp ? K0.ORO : K0.LIL, k, 1.5); PIN.anilloVivo(c[0], c[1], 8 + 60 * (1 - k), 2.4, cp ? K0.ORO : K0.VIO, k); }
    // el nombre de cada producto viaja con él
    f.angs.forEach((a, i) => { const d = Math.min(f.L, 1.4 + f.v * e), q = S(pies(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d, 1.6)), al = e < f.L / f.v + 0.25 ? 1 : 0; if (al && f.prods[i]) TXT_MUNDO.push({ s: f.prods[i], x: q[0], y: q[1] - 14, al: 0.95, col: kitHex(...(f.cols ? f.cols[i] : cp ? K0.ORO : K0.LIL).map(v => v * 255)), tam: 14, placa: true }); });
    if (cp) { const J = G.J, q = S(pies(J.x, J.y, 5.2)), al = u < 0.1 ? u / 0.1 : u > 0.85 ? (1 - u) / 0.15 : 1, sal = 1 + 0.25 * Math.max(0, 1 - e / 0.25);
      TXT_MUNDO.push({ s: 'CP VIOLATION', x: q[0], y: q[1] - 30, al, col: '#ffd860', tam: Math.round(34 * sal), placa: true });
      TXT_MUNDO.push({ s: f.rot + '. Cronin and Fitch, 1964', x: q[0], y: q[1] + 14, al, col: '#fff0c0', tam: 15, placa: true });
      TXT_MUNDO.push({ s: 'Long kaons tonight ' + f.n + '. Expected in two pions ' + (f.n * 0.0028).toFixed(2), x: q[0], y: q[1] + 36, al: al * 0.9, col: '#c8d0ec', tam: 13, placa: true });
      foco(c[0] + CX, c[1] + CY, 90, K0.ORO, 2 * (1 - u), 0.6); }
  },
};
// La extrañeza neutra también es lo que busca la noche de los kaones (el mesón B se ve por sus kaones, también los neutros, como B⁰ → J/ψ K⁰ₛ)
if (typeof evento === 'function' && !evento.k0) { const _ev = evento; evento = function (f, tipo) { return _ev(f, tipo === 'kaon0' && G && G.busca === 'kaon' && typeof BUSCA_IGUAL === 'undefined' ? 'kaon' : tipo); };      /* si el kaón con carga ya lo hace en evento() con BUSCA_IGUAL, este no hace nada */ evento.k0 = true; }
// El cuaderno cuenta lo que tiene en FICHAS (principal.js) y la práctica lee de ahí sus textos
if (typeof FICHAS !== 'undefined' && !FICHAS.kaon0) FICHAS.kaon0 = { n: 'Kaon Moth', real: 'Neutral kaon', spr: 'k0', cuadro: 'kaon0_q',
  practica: { fuerza: 1, n: 3, quien: 'varela',
    que: ['A neutral kaon is a down quark and a strange antiquark, two lives in one body.', 'The short life lasts 90 trillionths of a second. The long one, about 570 times more.'],
    ataca: ['It splits. The small one darts off and two lanes light up through it. Step out.', 'The big one circles, then fires a fan of three. One lane is only a neutrino.'],
    mata: ['Light barely touches it. The Gluon breaks it, double damage.', 'The W makes it burst at once, away from you. Run over the quarks to measure.'],
    meta: 'Your turn. Measure three neutral kaons.' } };
// Para probar. window.__k0(n) saca n parejas cerca de ti. window.__k0CP = true hace que la próxima larga se rompa en dos piones
if (typeof window !== 'undefined') window.__k0 = (n) => { const J = G.J; for (let i = 0; i < (n || 1); i++) { const c = { x: k0Cl(J.x + 6, -20, 20), y: k0Cl(J.y + (i - 0.5) * 3, -8, 8) }; k0Pareja((t, anti, a) => engendra(t, k0Cl(c.x + Math.cos(a) * 3, -25, 25), k0Cl(c.y + Math.sin(a) * 3, -12, 12), c, anti), c); } };
