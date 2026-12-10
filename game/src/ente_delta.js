// El Delta doble más, Δ⁺⁺.
// Tres quarks arriba iguales (uuu) con los tres espines hacia el mismo lado (espín 3/2). Sin otra carga, los tres serían idénticos en todo
// y el principio de Pauli lo prohíbe. Por eso en 1964 hubo que inventar la carga de color. Este archivo cuenta esa historia con el cuerpo.
// En la sala llegan tres gólems pequeños y blancos, idénticos, cada uno con un solo núcleo y una flecha de espín en la cabeza. Se buscan.
// Al primer roce se repelen, porque dos iguales no comparten estado (Pauli). Entonces cada uno se tiñe de un color, rojo, verde y azul,
// y ya pueden juntarse. Juntos son el Δ⁺⁺, un gólem grande de tres cabezas con contorno naranja doble (carga dos). Vive un segundo y medio,
// estalla en área y se deshace en un protón y un pión positivo, como de verdad (Δ⁺⁺ → p π⁺). Matar a uno de los tres antes evita la unión.
// Momento épico, dos uniones a la vez en lados opuestos de la sala.
// Tres partes. El dibujo (deltaPinta, para la ficha y el horneado de los cuadros), las fichas ente2 y los monstruos de la sala,
// deltaq (los tres trozos) y delta (el gólem unido). Se engancha solo con NACE9.delta (hueco del nivel 2 en niveles.js) y no toca otros archivos.
'use strict';

// ===================== colores y cifras =====================
const DL15 = {
  PIEDRA: ['#ffffff', '#e4e7f0', '#a9aec6', '#676c90', '#2f3256'],      // brillo, luz, medio, sombra, sombra honda. Piedra blanca, sin color. Sombras más hondas, como la piedra del protón y del neutrón
  JUNTA: '#14162a',      
  OJO: ['#14122a', '#fff1c0', '#ffffff'], GRIETA: '#fff4d2', CUENCA: '#2a2c48',
  // sala. Los trozos pegan flojo (7) y el gólem unido estalla fuerte (30), como un protón o un neutrón del nivel 2 (22 y 26)
  trozo: { hp: 42, r: 0.55, vel: 2.3, sale: 7.5, alto: 32, dano: 7, golpe: { dur: 0.62, pega: 0.68, alc: 1.45 }, ritmo: 0.9 },
  gran: { hp: 110, r: 1.05, vel: 0.85, alto: 54, vida: 1.5, slam: 0.36, R: 3.4, dano: 30 },
  pauli: { d: 1.6, kick: 7.5, dura: 0.45 }, color: { paso: 0.22, listo: 0.75 }, une: 1.9, desv: 1.0, tira: 0.35,
  epico: { off: 8.5, R: 5.5, p: 0.4, espera: 5 },
  // física. PDG 2026, Δ(1232). Masa de Breit y Wigner 1232 MeV, anchura 117 MeV, τ = ħ/Γ = 5.6 × 10⁻²⁴ s. En reposo p y π⁺ salen espalda con espalda con 229 MeV/c
  masa: 1232, anchura: 117, vida: 6.582e-22 / 117, pMeV: 229,
  ROJO: [1, 0.36, 0.36], VERDE: [0.42, 0.95, 0.5], AZUL: [0.42, 0.55, 1], BLANCO: [1, 1, 1], NAR: [1, 0.62, 0.22], GLUON: [0.55, 0.95, 0.65], AVISO: [1, 0.78, 0.5],
};
const DELTA_DECAY = [{ p: 1, productos: ['p', 'pi+'], rot: 'Δ⁺⁺ → p π⁺' }];      // carga dos. p γ no conserva la carga. Solo p π⁺
const dlCl = (v, a, b) => Math.max(a, Math.min(b, v));
const dlSuave = (u) => { u = dlCl(u, 0, 1); return u * u * (3 - 2 * u); };
const dlMez = (a, b, k) => kitMezcla(a, b, dlCl(k, 0, 1));
const dlHash = (a, b) => { let h = Math.imul(a * 73856093 ^ b * 19349663, 2654435761) >>> 0; return (h % 10000) / 10000; };
const DL_COL = () => [BIBLIA.color.R, BIBLIA.color.G, BIBLIA.color.B];      // los tres colores de los quarks, de la biblia
const DL_PLANA = '#8080ff';
function dlNor(nx, ny) { const l = Math.hypot(nx, ny); if (l > 0.85) { nx *= 0.85 / l; ny *= 0.85 / l; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return kitHex((nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255); }

// ===================== el espacio de tres ejes y las cinco vistas =====================
// Cada pieza del cuerpo vive en tres ejes. a es lo lateral (la x de la vista de frente), d hacia donde mira y h la altura sobre el pie.
// th es hacia dónde mira el gólem, en grados desde la cámara (0 de frente). La vista de lado va girada 26 grados hacia ti, como todos.
// La cámara mira un poco desde arriba. Lo que se acerca baja en la pantalla (0,28) y por eso se ven las caras de arriba de los bloques.
const DL_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 }, DL_CP = 0.96, DL_SP = 0.28;
const DL_LUZ = (() => { const v = [-0.62, 0.64, 0.46], l = Math.hypot(v[0], v[1], v[2]); return v.map(x => x / l); })();      // x a la derecha, h arriba, z hacia la cámara. Luz arriba a la izquierda
function dlVista(V) {
  const th = (DL_TH[V] !== undefined ? DL_TH[V] : 180 - V) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si,
    // un punto del cuerpo a la pantalla. Devuelve x, y (hacia abajo) y la hondura (mayor, más cerca)
    p(a, d, h) { const X = a * co + d * si, Z = -a * si + d * co; return [X, -h * DL_CP + Z * DL_SP, Z * DL_CP + h * DL_SP]; },
    // una dirección del cuerpo en la vista. x a la derecha, h arriba, z hacia la cámara
    n(na, nd, nh) { return [na * co + nd * si, nh, -na * si + nd * co]; } };
}
// Las seis caras de un bloque. n es su normal y q sus cuatro esquinas, arriba a la izquierda, arriba a la derecha, abajo a la derecha y abajo a la
// izquierda, vistas desde fuera, en múltiplos de su medio tamaño (a, d, h). Así cara(u, v) pinta encima de cualquier cara con la misma mano
const DL_CARAS = [
  { k: 'delante', n: [0, 1, 0], q: [[-1, 1, 1], [1, 1, 1], [1, 1, -1], [-1, 1, -1]] },
  { k: 'detras', n: [0, -1, 0], q: [[1, -1, 1], [-1, -1, 1], [-1, -1, -1], [1, -1, -1]] },
  { k: 'mas', n: [1, 0, 0], q: [[1, 1, 1], [1, -1, 1], [1, -1, -1], [1, 1, -1]] },
  { k: 'menos', n: [-1, 0, 0], q: [[-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]] },
  { k: 'arriba', n: [0, 0, 1], q: [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]] },
  { k: 'abajo', n: [0, 0, -1], q: [[-1, 1, -1], [1, 1, -1], [1, -1, -1], [-1, -1, -1]] },
];
// Un bloque de piedra. b = { a, d, h, sa, sd, sh, pit, piv: [d, h], T: tonos, em, id, cara(c, C) }. pit inclina el bloque hacia delante
// alrededor del eje lateral que pasa por piv (hombro, cadera). Devuelve la hondura de su centro para ordenarlo
function dlBloque(b, Vw, o) {
  const cp = Math.cos(b.pit || 0), sp = Math.sin(b.pit || 0), pd = b.piv ? b.piv[0] : b.d, ph = b.piv ? b.piv[1] : b.h, oa = o.oa || 0, od = o.od || 0;
  const mundo = (x, y, z) => { const a = b.a + x * b.sa, d0 = b.d + y * b.sd - pd, h0 = b.h + z * b.sh - ph; return [a + oa, pd + d0 * cp + h0 * sp + od, ph - d0 * sp + h0 * cp]; };
  const gira = (n) => [n[0], n[1] * cp + n[2] * sp, -n[1] * sp + n[2] * cp];
  const c0 = mundo(0, 0, 0); b._w = mundo; b._g = gira; b._z = Vw.p(c0[0], c0[1], c0[2])[2]; return b._z;
}
function dlPintaBloque(c, b, Vw, P) {
  const pase = P.pase, em = pase === 'emis', nr = pase === 'nor', T = b.T;
  for (const F of DL_CARAS) {
    const nw = b._g(F.n), nv = Vw.n(nw[0], nw[1], nw[2]), vis = nv[2] * DL_CP + nv[1] * DL_SP; if (vis <= 0.02) continue;
    const Q = F.q.map(q => { const w = b._w(q[0], q[1], q[2]); return Vw.p(w[0], w[1], w[2]); });
    const lz = nv[0] * DL_LUZ[0] + nv[1] * DL_LUZ[1] + nv[2] * DL_LUZ[2];
    const ti = lz > 0.6 ? 1 : lz > 0.18 ? 2 : lz > -0.22 ? 3 : 4, ny = nv[1] * DL_CP - nv[2] * DL_SP;
    const poli = (R) => { c.beginPath(); c.moveTo(R[0][0], R[0][1]); for (let i = 1; i < 4; i++) c.lineTo(R[i][0], R[i][1]); c.closePath(); c.fill(); };
    const area = Math.abs((Q[1][0] - Q[0][0]) * (Q[3][1] - Q[0][1]) - (Q[1][1] - Q[0][1]) * (Q[3][0] - Q[0][0]));
    if (em || nr || b.liso || area < 14) { c.fillStyle = em ? (b.em ? '#ffffff' : '#000000') : nr ? dlNor(nv[0], ny) : P.tinte(T[ti], b); poli(Q); }
    else {
      // bisel de píxel. La cara entera un tono más oscura, encima la misma cara metida un texel hacia arriba a la izquierda en su tono,
      // y el filo de arriba y de la izquierda un tono más claro. Así un bloque tiene volumen aunque solo se vea una cara
      const cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4;
      const Q2 = Q.map(q => { const dx = cx - q[0], dy = cy - q[1], l = Math.hypot(dx, dy) || 1, k = Math.min(1.15, l * 0.4); return [q[0] + dx / l * k - 0.45, q[1] + dy / l * k - 0.45]; });
      c.strokeStyle = DL15.JUNTA; c.lineWidth = 1.4; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(Q[0][0], Q[0][1]); for (let i = 1; i < 4; i++) c.lineTo(Q[i][0], Q[i][1]); c.closePath(); c.stroke();      // la junta
      c.fillStyle = P.tinte(T[Math.min(4, ti + 1)], b); poli(Q); c.fillStyle = P.tinte(T[ti], b); poli(Q2);
      c.strokeStyle = P.tinte(T[Math.max(0, ti - 1)], b); c.lineWidth = 1.05; c.beginPath(); c.moveTo(Q2[3][0], Q2[3][1]); c.lineTo(Q2[0][0], Q2[0][1]); c.lineTo(Q2[1][0], Q2[1][1]); c.stroke(); }
    const mapa = (u, v) => { const s = (u + 1) / 2, r = (v + 1) / 2, tx = Q[0][0] + (Q[1][0] - Q[0][0]) * s, ty = Q[0][1] + (Q[1][1] - Q[0][1]) * s, bx = Q[3][0] + (Q[2][0] - Q[3][0]) * s, by = Q[3][1] + (Q[2][1] - Q[3][1]) * s; return [tx + (bx - tx) * r, ty + (by - ty) * r]; };
    if (!em && !nr && !b.liso) {
      // unas motas oscuras en las caras grandes, la piedra
      if (area > 40) { c.fillStyle = P.tinte(T[Math.min(4, ti + 1)], b); const n = Math.min(4, Math.floor(area / 45)); for (let i = 0; i < n; i++) { const q = mapa(dlHash(b.id, i * 2 + F.n[0] * 7 + F.n[1] * 13) * 1.5 - 0.75, dlHash(b.id + 9, i * 3 + F.n[2] * 5) * 1.4 - 0.7); c.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); } }
    }
    if (b.cara) b.cara(c, { k: F.k, vis, mapa, Q, lz });
  }
}
// Pinta una lista de bloques de atrás adelante
function dlEscena(c, Vw, P, bloques, o) { for (const b of bloques) dlBloque(b, Vw, o || {}); bloques.sort((x, y) => x._z - y._z); for (const b of bloques) dlPintaBloque(c, b, Vw, P); }
// La flecha de espín. Siempre hacia arriba y siempre de cara (es una dirección del espacio, no una pieza). Tres flechas iguales son espín 3/2
function dlFlecha(c, x, y, s, col, P) {
  const em = P.pase === 'emis', nr = P.pase === 'nor', X = Math.round(x), Y = Math.round(y);
  c.fillStyle = em ? '#ffffff' : nr ? DL_PLANA : '#20223e';
  c.beginPath(); c.moveTo(X, Y - 5 * s - 1); c.lineTo(X + 3.6 * s + 1, Y - 1.4 * s + 0.6); c.lineTo(X + 1.3 * s + 0.6, Y - 1.4 * s + 0.6); c.lineTo(X + 1.3 * s + 0.6, Y + 2.2 * s + 1); c.lineTo(X - 1.3 * s - 0.6, Y + 2.2 * s + 1); c.lineTo(X - 1.3 * s - 0.6, Y - 1.4 * s + 0.6); c.lineTo(X - 3.6 * s - 1, Y - 1.4 * s + 0.6); c.closePath(); c.fill();
  if (nr) return; c.fillStyle = em ? '#ffffff' : col;
  c.beginPath(); c.moveTo(X, Y - 5 * s); c.lineTo(X + 3.6 * s, Y - 1.4 * s); c.lineTo(X + 1.3 * s, Y - 1.4 * s); c.lineTo(X + 1.3 * s, Y + 2.2 * s); c.lineTo(X - 1.3 * s, Y + 2.2 * s); c.lineTo(X - 1.3 * s, Y - 1.4 * s); c.lineTo(X - 3.6 * s, Y - 1.4 * s); c.closePath(); c.fill();
  if (!em) { c.fillStyle = '#ffffff'; c.fillRect(X - 1, Math.round(Y - 3.6 * s), 1, Math.max(1, Math.round(2 * s))); }
}
// Un núcleo de quark en la pantalla, con su color o blanco si aún no lo tiene. k es cuánto se ve (de canto se encoge)
function dlNucleo(c, x, y, r, col, k, P, luz) {
  if (k < 0.2) return; r = r * (0.55 + 0.45 * k); const em = P.pase === 'emis', nr = P.pase === 'nor';
  c.fillStyle = em ? '#000000' : nr ? DL_PLANA : DL15.CUENCA; c.beginPath(); c.arc(x, y, r + 1.1, 0, 6.2832); c.fill();
  if (em) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); return; }
  if (nr) { c.fillStyle = dlNor(-0.3, 0.4); c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); return; }
  kitBola(c, x, y, r, col || '#f4f6ff', { brillo: r >= 1.8 });
  if (luz > 0) { c.fillStyle = kitMezcla(col || '#ffffff', '#ffffff', 0.6); c.fillRect(Math.round(x - 0.5), Math.round(y - 0.5), 1, 1); }
}
// Dos ojos tallados en la cara de delante de una cabeza. Expresión por estado
function dlOjos(c, C, P, ojo, sep) {
  if (C.vis < 0.25) return; const em = P.pase === 'emis', nr = P.pase === 'nor', t = P.t || 0;
  for (const s of [-1, 1]) { const q = C.mapa(s * sep, -0.05), x = Math.round(q[0] - 1), y = Math.round(q[1] - 1), w = C.vis < 0.55 ? 1 : 2;
    if (nr) { c.fillStyle = DL_PLANA; c.fillRect(x, y, w, 2); continue; }
    c.fillStyle = em ? '#000000' : DL15.OJO[0]; c.fillRect(x - 1, y - 1, w + 2, 4);
    const cierra = ojo === 'cierra' || ojo === 'muere';
    if (cierra) { c.fillStyle = em ? '#ffffff' : DL15.OJO[1]; c.fillRect(x, y + 1, w, 1); continue; }
    if (ojo === 'mareo') { const k = Math.floor(t * 10 + (s > 0 ? 2 : 0)) % 4; c.fillStyle = em ? '#ffffff' : DL15.OJO[1]; c.fillRect(x, y, w, 2); c.fillStyle = DL15.OJO[0]; c.fillRect(x + (k % 2) * (w - 1), y + (k >> 1), 1, 1); continue; }
    if (ojo === 'duele') { c.fillStyle = em ? '#ffffff' : DL15.OJO[1]; c.fillRect(x, y + 1, w, 1); continue; }
    c.fillStyle = em ? '#ffffff' : DL15.OJO[1]; c.fillRect(x, y, w, 2); if (!em) { c.fillStyle = DL15.OJO[2]; c.fillRect(x + (w > 1 ? (s < 0 ? 0 : 1) : 0), y, 1, 1); }
    if (ojo === 'sorpresa') { c.fillStyle = em ? '#ffffff' : DL15.OJO[1]; c.fillRect(x, y - 1, w, 1); }
    if (ojo === 'enfado' && !em) { c.fillStyle = DL15.OJO[0]; c.fillRect(x - 1, y - 2 + (s < 0 ? 0 : 1), 2, 1); c.fillRect(x + w - 1, y - 2 + (s < 0 ? 1 : 0), 2, 1); } }
}

// ===================== un trozo, el gólem pequeño =====================
// Unos 32 texeles con la flecha. Bloques de piedra blanca, un solo núcleo en el pecho y la flecha de espín sobre la cabeza.
// est 'quieto', 'anda' (k es la fase del paso), 'golpe' (k de 0 a 1), 'pauli' (k de 0 a 1, el respingo al rozar a otro igual).
function dlTrozoP(est, k, o) {
  const P = { lI: 0, lD: 0, bI: 0.06, bD: 0.06, oy: 0, lean: 0.04, ojo: 'normal', molten: 0, flash: 0, col: null, colK: 0, nucleo: 1, t: (o && o.t) || 0, tiemb: 0, rot: 0, sx: 1, sy: 1 };
  if (est === 'anda') { const s = Math.sin(k * 6.2832); P.lI = 0.55 * s; P.lD = -0.55 * s; P.bI = -0.5 * s; P.bD = 0.5 * s; P.oy = -Math.round(Math.abs(Math.cos(k * 6.2832)) * 1.2); P.lean = 0.1; }
  else if (est === 'golpe') { if (k < 0.55) { const v = dlSuave(k / 0.55); P.bD = 1.9 * v; P.bI = -0.25 * v; P.lean = -0.14 * v; P.ojo = 'enfado'; P.lI = 0.2 * v; P.tiemb = k > 0.4 ? 1 : 0; }
    else { const v = dlSuave((k - 0.55) / 0.2); P.bD = 1.9 - 3.5 * v; P.bI = -0.25 + 0.6 * v; P.lean = 0.24 * v; P.lI = 0.35; P.lD = -0.3 * v; P.ojo = 'enfado'; P.oy = Math.round(v); } }
  else if (est === 'pauli') { const v = 1 - dlSuave(k); P.lean = -0.32 * v; P.bI = P.bD = -2.3 * v + 0.06; P.oy = -Math.round(1.5 * v); P.ojo = 'sorpresa'; P.flash = 0.7 * v; P.lI = 0.25 * v; P.lD = -0.25 * v; }
  return P;
}
function dlTrozo(c, Vw, P, o) {
  const T = DL15.PIEDRA, col = P.col, k = P.colK, id = o.id || 1;
  const tono = (x) => { let q = x; if (col && k > 0) q = dlMez(q, col, k * (x === T[4] ? 0.45 : x === T[3] ? 0.5 : 0.42)); if (P.molten > 0) q = dlMez(q, '#fff2fa', P.molten); if (P.flash > 0) q = dlMez(q, '#ffffff', 0.55 * P.flash); if (P.w > 0) q = dlMez(q, BIBLIA.debil, 0.45 * P.w); return q; };
  const PP = { pase: P.pase || 'color', t: P.t, tinte: (x) => tono(x) };
  const lean = P.lean, sh = 16;
  const raja = (cc, C, L) => { if (PP.pase !== 'color' || C.vis < 0.3) return; cc.strokeStyle = tono(T[4]); cc.lineWidth = 1; for (const r of L) { const a = C.mapa(r[0], r[1]), b = C.mapa(r[2], r[3]), d = C.mapa(r[4], r[5]); cc.beginPath(); cc.moveTo(a[0], a[1]); cc.lineTo(b[0], b[1]); cc.lineTo(d[0], d[1]); cc.stroke(); } };
  const nucleo = (cc, C) => { if (C.k === 'detras') { raja(cc, C, [[-0.1, -0.85, 0.05, -0.2, -0.2, 0.4], [0.6, 0.3, 0.3, 0.6, 0.45, 0.9]]); return; } if (C.k !== 'delante') return; raja(cc, C, [[-0.85, 0.55, -0.55, 0.75, -0.6, 0.95], [0.7, -0.75, 0.55, -0.45, 0.8, -0.2]]); const q = C.mapa(0, -0.08); dlNucleo(cc, q[0], q[1], 2.6, col && k > 0.5 ? col : null, C.vis, PP, P.nucleo); };
  const cabeza = (cc, C) => { if (C.k === 'delante') dlOjos(cc, C, PP, P.ojo, 0.42); };
  const B = [
    { id: id * 10 + 1, a: -3.4, d: 0, h: 3.4, sa: 2.4, sd: 2.6, sh: 3.4, pit: P.lI, piv: [0, 6.8], T },
    { id: id * 10 + 2, a: 3.4, d: 0, h: 3.4, sa: 2.4, sd: 2.6, sh: 3.4, pit: P.lD, piv: [0, 6.8], T },
    { id: id * 10 + 3, a: 0, d: 0, h: 12.1, sa: 6.6, sd: 5.2, sh: 5.4, pit: lean, piv: [0, 6.8], T, cara: nucleo },
    { id: id * 10 + 9, a: 0, d: 0.2, h: 17.9, sa: 2.6, sd: 2.4, sh: 0.9, pit: lean * 1.3, piv: [0, 6.8], T: [T[2], T[3], T[3], T[4], T[4]], liso: true },
    { id: id * 10 + 4, a: 0, d: 0.7, h: 21.2, sa: 3.6, sd: 3.3, sh: 2.7, pit: lean * 1.3, piv: [0, 6.8], T, cara: cabeza },
    { id: id * 10 + 5, a: -9, d: 0, h: 12.5, sa: 2, sd: 2.3, sh: 3.7, pit: P.bI + lean, piv: [0, sh], T },
    { id: id * 10 + 6, a: 9, d: 0, h: 12.5, sa: 2, sd: 2.3, sh: 3.7, pit: P.bD + lean, piv: [0, sh], T },
    { id: id * 10 + 7, a: -9.2, d: 0.2, h: 6.7, sa: 2.7, sd: 2.7, sh: 2.3, pit: P.bI + lean, piv: [0, sh], T },
    { id: id * 10 + 8, a: 9.2, d: 0.2, h: 6.7, sa: 2.7, sd: 2.7, sh: 2.3, pit: P.bD + lean, piv: [0, sh], T },
  ];
  dlEscena(c, Vw, PP, B, o);
  // la flecha de espín sobre la cabeza. Blanca hasta que llega el color
  const pr = 28.2 - 6.8, q = Vw.p(o.oa || 0, (o.od || 0) + Math.sin(lean * 1.3) * pr, 6.8 + Math.cos(lean * 1.3) * pr);      // la cabeza gira con el cuerpo alrededor de la cadera
  dlFlecha(c, q[0], q[1], 1, tono(col && k > 0.5 ? dlMez('#ffffff', col, 0.55) : T[1]), PP);
}

// ===================== el Δ⁺⁺, el gólem unido de tres cabezas =====================
// Unos 54 texeles. Tres torsos fundidos, el del centro más alto, cada uno con su cabeza, su flecha de espín y su núcleo de color.
// Las costuras entre torsos brillan en verde, el gluon que los ata. Cada parte guarda un poco del color de su núcleo, así se ve desde atrás.
// Los colores no se quedan quietos. Un gluon cambia el color de dos quarks a la vez, y siempre queda uno de cada (rojo, verde y azul).
const DL_CAMBIOS = [[0, 1], [1, 2], [0, 2], [1, 2], [0, 1], [0, 2]], DL_PER = 0.8;
function dlColores(t) { const n = Math.max(0, Math.floor(t / DL_PER)), C = [0, 1, 2]; for (let i = 0; i < n % 18; i++) { const [a, b] = DL_CAMBIOS[i % 6]; const x = C[a]; C[a] = C[b]; C[b] = x; }
  const ult = n % 18 > 0 ? DL_CAMBIOS[(n % 18 - 1) % 6] : null, u = (t % DL_PER) / DL_PER; return { C, par: ult, u }; }
function dlGranP(est, k, o) {
  const t = (o && o.t) || 0, P = { brazo: 0.1, lean: 0, oy: 0, sx: 1, sy: 1, ojo: 'normal', grieta: 0.25, flash: 0, molten: 0, w: 0, t, tiemb: 0, burst: 0, rot: 0, ox: 0, piernas: 0, tc: t };
  if (est === 'pose') { const r = Math.sin(t * 2.4); P.oy = -Math.round(r > 0.6 ? 1 : 0); P.brazo = 0.08 + 0.05 * r; P.ojo = (t % 2.4) > 2.22 ? 'cierra' : 'normal'; }
  else if (est === 'carga') { P.grieta = 0.3 + 0.7 * k; P.brazo = -0.35 * k; P.ojo = 'enfado'; P.tiemb = k > 0.55 ? 1 : 0; P.sx = 1 + 0.04 * k; P.sy = 1 + 0.03 * k; }
  else if (est === 'slam') { P.ojo = 'enfado'; P.grieta = 1;
    if (k < 0.45) { const v = dlSuave(k / 0.45); P.brazo = -0.35 - 2.4 * v; P.oy = -Math.round(2 * v); P.lean = -0.1 * v; P.sy = 1 + 0.05 * v; }
    else if (k < 0.62) { const v = dlSuave((k - 0.45) / 0.17); P.brazo = -2.75 + 2 * v; P.lean = 0.2 * v; P.sy = 1.05 - 0.15 * v; P.sx = 1 + 0.08 * v; P.oy = Math.round(v); }
    else { P.brazo = -0.75; P.lean = 0.2; P.sy = 0.9; P.sx = 1.08; P.oy = 1; P.flash = 0.6 * (1 - (k - 0.62) / 0.38); } }
  return P;
}
function dlGran(c, Vw, P, o) {
  const T = DL15.PIEDRA, Q = DL_COL(), cs = dlColores(P.tc), col = cs.C.map(i => Q[i]), k = 0.13 * (P.tinteK === undefined ? 1 : P.tinteK);
  const tono = (x, b) => { let q = x; const i = b && b.parte !== undefined ? b.parte : -1; if (i >= 0 && k > 0) q = dlMez(q, col[i], k * (x === T[4] ? 1.6 : x === T[3] ? 1.3 : 1)); if (P.bano) q = dlMez(q, P.bano[0], P.bano[1]); if (P.molten > 0) q = dlMez(q, '#fff2fa', P.molten); if (P.flash > 0) q = dlMez(q, '#ffffff', 0.5 * P.flash); if (P.w > 0) q = dlMez(q, BIBLIA.debil, 0.5 * P.w); return q; };
  const PP = { pase: P.pase || 'color', t: P.t, tinte: tono }, em = PP.pase === 'emis', nr = PP.pase === 'nor';
  const lean = P.lean, cad = 11, ms = 30, nucs = [];
  // las grietas que brillan sobre el pecho. Más vivas cuanto más se carga. Siempre las mismas, talladas
  const grietas = (cc, C, i) => { if (C.k !== 'delante' || C.vis < 0.2 || P.grieta <= 0.3 || nr) return; const g = P.grieta, L = [[-0.75, -0.6, -0.4, -0.15, -0.55, 0.35], [0.7, -0.5, 0.35, 0.05, 0.6, 0.55], [-0.1, 0.55, 0.2, 0.85, -0.25, 0.9]];
    cc.strokeStyle = em ? '#ffffff' : dlMez(DL15.PIEDRA[3], DL15.GRIETA, g); cc.lineWidth = 1.1; for (const s of L.slice(0, i === 1 ? 3 : 2)) { const a = C.mapa(s[0], s[1]), b = C.mapa(s[2], s[3]), d = C.mapa(s[4], s[5]); cc.beginPath(); cc.moveTo(a[0], a[1]); cc.lineTo(b[0], b[1]); cc.lineTo(d[0], d[1]); cc.stroke(); } };
  const pecho = (i, r) => (cc, C) => { grietas(cc, C, i); if (C.k !== 'delante') return; const q = C.mapa(0, -0.12); if (C.vis > 0.2) nucs[i] = [q[0], q[1], C.vis]; dlNucleo(cc, q[0], q[1], r, col[i], C.vis, PP, 1); };
  const cabeza = (cc, C) => { if (C.k === 'delante') dlOjos(cc, C, PP, P.ojo, 0.42); };
  const brazo = P.brazo + lean, bra = (a, i, id) => [
    { id: id, parte: i, a, d: 0, h: 23.2, sa: 3.1, sd: 3.3, sh: 6, pit: brazo, piv: [0, ms], T },
    { id: id + 1, parte: i, a: a * 1.02, d: 0.3, h: 13.6, sa: 3.9, sd: 3.9, sh: 3.6, pit: brazo, piv: [0, ms], T }];
  const B = [
    { id: 201, parte: 1, a: -6.4, d: 0, h: 5, sa: 3.4, sd: 3.3, sh: 5, pit: P.piernas, piv: [0, cad], T },
    { id: 202, parte: 1, a: 6.4, d: 0, h: 5, sa: 3.4, sd: 3.3, sh: 5, pit: -P.piernas, piv: [0, cad], T },
    { id: 203, parte: 1, a: 0, d: 0, h: 12.4, sa: 10.5, sd: 5, sh: 2.8, pit: lean * 0.4, piv: [0, cad], T },
    { id: 204, parte: 0, a: -10.6, d: -1.2, h: 21.5, sa: 5.6, sd: 4.8, sh: 7, pit: lean, piv: [0, cad], T, cara: pecho(0, 2.5) },
    { id: 205, parte: 2, a: 10.6, d: -1.2, h: 21.5, sa: 5.6, sd: 4.8, sh: 7, pit: lean, piv: [0, cad], T, cara: pecho(2, 2.5) },
    { id: 206, parte: 1, a: 0, d: 0.6, h: 27.2, sa: 6.8, sd: 5.4, sh: 9.6, pit: lean, piv: [0, cad], T, cara: pecho(1, 3) },
    { id: 207, parte: 0, a: -10.8, d: -1, h: 31.8, sa: 3.5, sd: 3.2, sh: 3.2, pit: lean * 1.2, piv: [0, cad], T, cara: cabeza },
    { id: 208, parte: 2, a: 10.8, d: -1, h: 31.8, sa: 3.5, sd: 3.2, sh: 3.2, pit: lean * 1.2, piv: [0, cad], T, cara: cabeza },
    { id: 209, parte: 1, a: 0, d: 1, h: 40.4, sa: 4.1, sd: 3.7, sh: 3.6, pit: lean * 1.2, piv: [0, cad], T, cara: cabeza },
    // las costuras de gluon, dos tiras verdes que brillan entre los torsos. Se ven desde todos los lados
    { id: 210, a: -5.2, d: -0.2, h: 22.5, sa: 0.9, sd: 4.2, sh: 6.4, pit: lean, piv: [0, cad], T: ['#ffffff', '#c8ffd6', '#7fe39a', '#4fb46c', '#2e7a46'], em: true, liso: true },
    { id: 211, a: 5.2, d: -0.2, h: 22.5, sa: 0.9, sd: 4.2, sh: 6.4, pit: lean, piv: [0, cad], T: ['#ffffff', '#c8ffd6', '#7fe39a', '#4fb46c', '#2e7a46'], em: true, liso: true },
  ].concat(bra(-19.2, 0, 220), bra(19.2, 2, 230)).filter(b => !P.solo || (b.parte !== undefined && P.solo.includes(b.parte)));
  const tm = P.tiemb ? Math.round(Math.sin(P.t * 61)) : 0;
  c.save(); c.translate(P.ox + tm, P.oy); c.translate(0, -20); c.rotate(P.rot); c.scale(P.sx, P.sy); c.translate(0, 20);
  dlEscena(c, Vw, PP, B, o);
  // las cuerdas de gluon entre los núcleos que se ven. El cambio de color corre por la cuerda como un pulso de luz
  if (!nr && Vw.co > 0.3) { const gl = BIBLIA.fuerza.gluon;
    for (const [i, j] of [[0, 1], [1, 2]]) { const A = nucs[i], Bq = nucs[j]; if (!A || !Bq || P.solo) continue; const pul = cs.par && ((cs.par[0] === i && cs.par[1] === j) || (cs.par[0] === j && cs.par[1] === i)) && cs.u < 0.3 ? 1 - cs.u / 0.3 : 0;
      c.strokeStyle = em ? (pul > 0.2 ? '#ffffff' : '#000000') : dlMez(gl, '#ffffff', 0.15 + 0.6 * pul); c.lineWidth = 1.3; c.beginPath();
      for (let s = 0; s <= 10; s++) { const v = s / 10, x = A[0] + (Bq[0] - A[0]) * v, y = A[1] + (Bq[1] - A[1]) * v + Math.sin(v * Math.PI) * Math.sin(v * 9 - P.t * 20) * (0.7 + 1.2 * pul); s ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      if (pul > 0 && !em) { const v = 1 - cs.u / 0.3, x = A[0] + (Bq[0] - A[0]) * v, y = A[1] + (Bq[1] - A[1]) * v; c.fillStyle = '#ffffff'; c.fillRect(Math.round(x - 1), Math.round(y - 1), 2, 2); } }
    for (const [i, r] of [[0, 2.5], [1, 3], [2, 2.5]]) if (nucs[i]) dlNucleo(c, nucs[i][0], nucs[i][1], r, col[i], nucs[i][2], PP, 1); }
  // las tres flechas de espín, paralelas. Espín 3/2
  for (const [a, d, h, i] of [[-10.8, -1, 35.2, 0], [0, 1, 44.2, 1], [10.8, -1, 35.2, 2]]) { if (P.solo && !P.solo.includes(i)) continue; const q = Vw.p(a + (o.oa || 0), d + (o.od || 0) + Math.sin(lean) * (h - cad), h + 4); dlFlecha(c, q[0], q[1], 0.95, tono(dlMez('#ffffff', col[i], 0.5)), PP); }
  // la muerte. La cuerda entre dos núcleos se estira y se rompe. En el corte nace un par d d̄ y salen un protón (u u d) y un pión (u d̄)
  if (P.burst > 0 && !nr) { const b = P.burst, x = 0, y = -26, r = 4 + 18 * Math.sin(Math.min(1, b * 1.2) * Math.PI); c.fillStyle = em ? '#ffffff' : dlMez('#ffffff', DL15.GRIETA, b); c.beginPath(); c.arc(x, y, Math.max(0.5, r * (1 - 0.5 * b)), 0, 6.2832); c.fill(); }
  c.restore();
}

// ===================== lo que llama el kit =====================
// La ficha se ve casi de frente, girada 18 grados (vista 162), así se leen las tres cabezas y los tres trozos en fila. La sala hornea cada cuerpo suelto en sus cinco vistas (o.cuerpo 'trozo' o 'gran').
// En la ficha cada estado cuenta un trozo de la historia. avanza, los tres trozos blancos e iguales. avisa, se rozan, se repelen, se tiñen
// de rojo, verde y azul y se funden. ataca, el gólem unido estalla. pose, el gólem quieto con los colores que se cambian sin parar.
const DL_TRIO = [[-17, -1.5], [0, 1.5], [17, -1.5]];      // dónde va cada trozo en la ficha, en a y d
function deltaPinta(c, e, te, caja, o) {
  const V = o.vista !== undefined ? o.vista : 162, Vw = dlVista(V), u = o.u, t = o.t !== undefined ? o.t : te, pase = o.pase || (o.extra && o.extra.pase) || 'color', Q = DL_COL();
  if (o.cuerpo === 'trozo') { const P = dlTrozoP(o.est || 'quieto', o.k || 0, { t }); P.pase = pase; if (o.molten) P.molten = o.molten; dlTrozo(c, Vw, P, {}); return; }
  if (o.cuerpo === 'gran') { const P = dlGranP(o.est || 'pose', o.k || 0, { t }); P.pase = pase; if (o.tc !== undefined) P.tc = o.tc; dlGran(c, Vw, P, {}); return; }
  const trio = (fn) => { const L = [0, 1, 2].map(i => ({ i, z: Vw.p(DL_TRIO[i][0], DL_TRIO[i][1], 0)[2] })).sort((a, b) => a.z - b.z); for (const q of L) fn(q.i); };
  const gran = (est, k, extra) => { const P = Object.assign(dlGranP(est, k, { t }), extra || {}); P.pase = pase; dlGran(c, Vw, P, {}); return P; };
  if (e === 'nace') { trio(i => { const v = dlSuave(u * 1.6 - i * 0.25), P = dlTrozoP('quieto', 0, { t }); P.pase = pase; P.molten = 1 - v; P.ojo = v < 0.6 ? 'cierra' : 'normal';
    c.save(); const q = Vw.p(DL_TRIO[i][0], DL_TRIO[i][1], 0); c.translate(q[0], q[1]); c.scale(0.3 + 0.7 * v, 0.3 + 0.7 * v); c.translate(-q[0], -q[1]); dlTrozo(c, Vw, P, { oa: DL_TRIO[i][0], od: DL_TRIO[i][1], id: i + 1 }); c.restore(); }); return; }
  if (e === 'avanza') { trio(i => { const P = dlTrozoP('anda', (te / 0.6 + i * 0.37) % 1, { t }); P.pase = pase; dlTrozo(c, Vw, P, { oa: DL_TRIO[i][0], od: DL_TRIO[i][1] + Math.sin(te * 2 + i * 2) * 1.2, id: i + 1 }); }); return; }
  if (e === 'avisa') {
    // 0 a 0,28 se acercan. 0,28 a 0,42 se rozan y Pauli los separa. 0,42 a 0,66 llega el color, uno a uno. 0,66 a 0,8 se juntan. Después el gólem unido
    if (u < 0.8) { trio(i => { const s = i - 1; let a = DL_TRIO[i][0], est = 'anda', k = (te / 0.6 + i * 0.37) % 1, mol = 0;
        if (u < 0.28) a = DL_TRIO[i][0] - s * 3.6 * dlSuave(u / 0.28);
        else if (u < 0.42) { const v = (u - 0.28) / 0.14; a = DL_TRIO[i][0] - s * 3.6 * (1 - 0.7 * dlSuave(v)); est = 'pauli'; k = v; }
        else if (u < 0.66) { a = DL_TRIO[i][0] - s * 1.1; est = 'quieto'; }
        else { const v = dlSuave((u - 0.66) / 0.14); a = DL_TRIO[i][0] * (1 - 0.62 * v); est = 'anda'; mol = v > 0.7 ? (v - 0.7) / 0.3 : 0; }
        const P = dlTrozoP(est, k, { t }); P.pase = pase; P.molten = mol; const ci = 0.44 + i * 0.06; if (u > ci) { P.col = Q[i]; P.colK = dlSuave((u - ci) / 0.08); P.flash = Math.max(P.flash, u < ci + 0.06 ? 1 - (u - ci) / 0.06 : 0); }
        dlTrozo(c, Vw, P, { oa: a, od: DL_TRIO[i][1] * (u > 0.66 ? 1 - dlSuave((u - 0.66) / 0.14) : 1), id: i + 1 }); });
      // el roce. Una chispa blanca entre cada pareja y el signo de distinto, que es lo que Pauli exige
      if (u > 0.27 && u < 0.46 && pase === 'color') { const v = (u - 0.27) / 0.19; for (const s of [-1, 1]) { const q = Vw.p(s * 6.5, 0.5, 13); c.strokeStyle = '#ffffff'; c.lineWidth = 1.4; const r = 2 + 6 * v; c.globalAlpha = 1 - v * 0.6; c.beginPath(); for (let j = 0; j < 6; j++) { const an = j * 1.047 + v; c.moveTo(q[0] + Math.cos(an) * r * 0.3, q[1] + Math.sin(an) * r * 0.3); c.lineTo(q[0] + Math.cos(an) * r, q[1] + Math.sin(an) * r); } c.stroke(); c.globalAlpha = 1;
        if (v < 0.75) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(q[0] - 3), Math.round(q[1] - 12), 7, 2); c.fillRect(Math.round(q[0] - 3), Math.round(q[1] - 8), 7, 2); c.fillRect(Math.round(q[0] + 1), Math.round(q[1] - 14), 2, 2); c.fillRect(Math.round(q[0]), Math.round(q[1] - 10), 2, 2); c.fillRect(Math.round(q[0] - 1), Math.round(q[1] - 6), 2, 2); } } }
      // el color que llega. Un aro de su color que se abre desde cada núcleo
      if (u > 0.43 && u < 0.66 && pase === 'color') for (let i = 0; i < 3; i++) { const ci = 0.44 + i * 0.06, v = (u - ci) / 0.1; if (v < 0 || v > 1) continue; const q = Vw.p(DL_TRIO[i][0] - (i - 1) * 1.1, DL_TRIO[i][1], 12.6); c.strokeStyle = Q[i]; c.lineWidth = 1.6; c.beginPath(); c.ellipse(q[0], q[1], 3 + 10 * v, 2 + 7 * v, 0, 0, 6.2832); c.stroke(); }
      return; }
    const v = (u - 0.8) / 0.2, P = gran('carga', v, { molten: Math.max(0, 1 - v * 2.5), tc: 0.1 }); return; }
  if (e === 'ataca') { gran('slam', u, { tc: 0.1 });
    // el pisotón levanta piedras del suelo y chispas de los tres colores, hacia fuera
    if (u > 0.56 && pase === 'color') { const v = (u - 0.56) / 0.44; for (let j = 0; j < 9; j++) { const a = j * 0.698 + 0.3, r = 16 + 46 * v * (0.8 + 0.3 * dlHash(j, 3)), y = Math.sin(a) * r * 0.34 - Math.sin(v * Math.PI) * (6 + 6 * dlHash(j, 7)), x = Math.cos(a) * r;
      c.fillStyle = j % 3 === 0 ? Q[j / 3 | 0] : DL15.PIEDRA[j % 2 ? 2 : 3]; const w = j % 3 === 0 ? 2 : 3; c.fillRect(Math.round(x), Math.round(y), w, w); } } return; }
  if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.7); gran('pose', 0, { flash: k, ox: -Math.round(3 * k), rot: -0.06 * k, ojo: 'duele', sx: 1 + 0.05 * k, sy: 1 - 0.05 * k }); return; }
  if (e === 'atraviesa') { const P = Object.assign(dlGranP('pose', 0, { t }), { ojo: u < 0.5 ? 'sorpresa' : 'normal' }); P.pase = pase; dlOndula(c, (q) => dlGran(q, Vw, P, {}), 2.2 * (1 - u), t); return; }
  if (e === 'cortado') { const k = 1 - u * 0.5; gran('pose', 0, { rot: Math.sin(te * 9) * 0.14 * k, ox: Math.round(Math.sin(te * 7) * 2), ojo: 'mareo', grieta: 0.1, brazo: 0.5 * Math.sin(te * 11), tinteK: 0.5 }); return; }
  if (e === 'transforma') { const w = u < 0.5 ? dlSuave(u / 0.5) : 1 - dlSuave((u - 0.5) / 0.5); gran('pose', 0, { w, ojo: u < 0.5 ? 'sorpresa' : 'normal', tiemb: u < 0.5 ? 1 : 0 }); return; }
  if (e === 'muere') {
    // la cuerda entre el núcleo del centro y el de la derecha se rompe. En el corte nace un par d d̄. A la izquierda queda u u d, un protón,
    // y a la derecha u d̄, un pión positivo. Salen espalda con espalda, como los pinta el kit debajo con sus nombres
    if (u < 0.3) { gran('carga', 1, { grieta: 1, flash: 0.5 * u / 0.3, tiemb: 1, ojo: 'enfado' }); return; }
    const v = dlSuave((u - 0.3) / 0.7), sc = 1 - 0.55 * v;
    const mitad = (dx, solo, col) => { c.save(); c.translate(dx, 0); c.scale(sc, sc); gran('carga', 1, { solo, bano: [col, 0.35 + 0.4 * v], ojo: 'muere', molten: 0.25 * v }); c.restore(); };
    mitad(-30 * v, [0, 1], BIBLIA.nucleon.p); mitad(38 * v, [2], '#c88cff');
    if (u < 0.5 && pase === 'color') { const k = 1 - (u - 0.3) / 0.2, x = 5 + 20 * v; c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x, -26, 1 + 5 * k, 0, 6.2832); c.fill(); c.fillStyle = BIBLIA.color.B; c.fillRect(Math.round(x - 5 * (1 - k)) - 1, -27, 2, 2); c.fillStyle = BIBLIA.color.Y; c.fillRect(Math.round(x + 5 * (1 - k)) - 1, -27, 2, 2); }
    return; }
  gran('pose', 0, {});      // pose
}
// Ondula las filas cuando una fuerza lo atraviesa. pinta(q) dibuja en un lienzo aparte con la misma transformación
function dlOndula(c, pinta, amp, t) {
  if (!amp || typeof document === 'undefined') { pinta(c); return; }
  const W = c.canvas.width, H = c.canvas.height, tmp = (DL15.tmp = DL15.tmp || document.createElement('canvas')); tmp.width = W; tmp.height = H; const q = tmp.getContext('2d'); q.setTransform(c.getTransform()); q.imageSmoothingEnabled = false; pinta(q);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H; y++) c.drawImage(tmp, 0, y, W, 1, Math.round(Math.sin(y * 0.5 - t * 32) * amp), y, W, 1); c.restore();
}

// ===================== las ocho direcciones en la sala =====================
// Cinco vistas dibujadas con deltaPinta y horneadas con juego/ente_vistas.mjs. Las otras tres en espejo. Por vista, el trozo quieto,
// seis de paso, cuatro de golpe (dos de carga y dos de puñetazo) y dos del respingo de Pauli. El gólem unido, cuatro de carga (los colores
// cambian de cuadro a cuadro, como cambian de verdad) y cuatro del pisotón. Nombres dl15_v<vista>_<estado><i>, como dl15_v135_m3 o dl15_v0_q.
const DELTA_VISTAS = { pre: 'dl15', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 1, m: 6, a: 4, p: 2, g: 4, x: 4 },
  hornea(v, st, i) {
    const tr = (est, k) => ({ cuerpo: 'trozo', est, k }), gr = (est, k, tc) => ({ cuerpo: 'gran', est, k, tc });
    if (st === 'q') return { e: 'avanza', te: 0, extra: tr('quieto', 0) };
    if (st === 'm') return { e: 'avanza', te: i * 0.1, extra: tr('anda', i / 6) };
    if (st === 'a') return { e: 'ataca', te: 0, extra: tr('golpe', [0.22, 0.5, 0.64, 0.86][i]) };
    if (st === 'p') return { e: 'avisa', te: 0, extra: tr('pauli', [0.08, 0.5][i]) };
    if (st === 'g') return { e: 'pose', te: i * 0.3, extra: gr('carga', (i + 0.5) / 4, i * DL_PER + 0.1) };
    if (st === 'x') return { e: 'ataca', te: 0.2, extra: gr('slam', [0.24, 0.44, 0.56, 0.8][i], 0.1) };
    return null; } };

// ===================== la ficha =====================
const DELTA_FICHA = {
  familia: 'bariones', papel: 'normal', nivel: 2,
  n: 'Triplet Golem', real: 'Delta double plus', simbolo: 'Δ⁺⁺',
  carga: 2, masaMeV: 1232, vidaS: DL15.vida, quarks: ['u', 'u', 'u'], sabor: null,
  clase: 'mediano', anti: false, gemelo: null, monstruo: 'delta', vistas: DELTA_VISTAS,
  vitrina: {
    pinta: deltaPinta,
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 0.9, avanza: 2.4, avisa: 2.4, ataca: 0.9, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1, muere: 1.4, pose: 2.4 },
  },
  pruebas: {
    foton: { efecto: 'normal', linea: 'Normal damage. It has twice the charge of a proton, so the Photon acts on it twice as strongly.' },
    gluon: { efecto: 'doble', linea: 'Double damage. The Gluon pulls on the three quarks the strong force holds.' },
    w: { efecto: 'normal', linea: 'Normal. It falls apart long before the W could change it. The W only hits it.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: DELTA_DECAY,
  ficha: {
    lema: 'The particle that showed quarks need a hidden charge called colour.',
    que: 'Three up quarks, all spinning the same way. Two identical quarks cannot be in the same state, so the three must differ in something. That something is colour charge, the charge of the strong force.',
    dato: 'It lives about as long as light takes to cross one proton, around 6 trillionths of a trillionth of a second.',
    masaComp: '1.3 protons',
    beat: { foton: 'Normal', gluon: 'Strong', w: 'Normal', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE Δ⁺⁺ 23. NIGHT 2. HALL B.',
      vis: 'Three small white golems came out of one collision, from three sides. They were alike down to the arrow on their heads.',
      varela: 'Delta double plus. It weighs about 1.3 protons, has two units of positive charge and is made of three up quarks. It lives about 6 × 10⁻²⁴ seconds. Enrico Fermi and his team saw it in 1952 by firing pions at protons.',
      souto: 'Three small white golems. Alone they are weak. When they join they form a delta that explodes in a ring. Kill one early.',
      tu: (st) => (st.medidos || 0) + ' deltas measured. ' + (st.decaidos ? 'I watched ' + st.decaidos + ' fuse and blow apart into a proton and a pion.' : 'None has fused in front of me yet.'),
      frag: { n: 23, arco: 1, noche: 2, sala: 'B', txt: 'Three identical quarks in one particle should be impossible, so physicists added a new charge to allow it, colour. Varela taped a note to the console. When the data breaks a rule, find the rule you are missing. Do not call it noise.' },
    },
    physics: [
      ['What it is', 'Three up quarks, all spinning the same way. It weighs a third more than a proton and has twice its charge.'],
      ['Why colour', 'Nature forbids two identical quarks from being in exactly the same state, and these three look identical. Colour gives each one a different value, so the rule holds.'],
      ['How it dies', 'Almost at once, into a proton and a positive pion, flying back to back.'],
    ],
    hall: [
      ['In the hall', 'Three white golems look for each other. When two touch they bounce. Then each glows red, green or blue and they join.'],
      ['How to fight it', 'Kill one before they meet. If they join, leave the ring or Gluon the big golem.'],
    ],
    history: { fecha: '1952', quien: 'Fermi\'s group, Chicago', donde: 'Chicago synchrocyclotron', imagen: 'The pion and proton collision rate climbs towards a peak.',
      txt: ['In 1952 Enrico Fermi\'s group fired positive pions at protons in Chicago. The collision rate climbed with energy, the first sign of a short lived state. Later data put its peak at 1232 MeV.',
        'In 1964 Oscar Greenberg saw the problem. Three identical quarks with their spins in line break Pauli\'s rule. He gave quarks a hidden quantity with three values. In 1965 Han and Nambu made it a charge. Today it is called colour.'] },
    rigour: {
      real: ['Three up quarks with twice the charge of a proton. It always breaks into a proton and a positive pion.', 'Without colour its quarks would be identical in every way, which a rule of nature called the Pauli principle forbids.', 'A gluon swaps the colours of two quarks. There is always one of each.'],
      game: ['A real delta lives about as long as light takes to cross a proton, not a second and a half.', 'Quarks never walk alone. The three golems and their bounce draw Pauli\'s rule.', 'Colour never switches on. Quarks always carry it, and real deltas form when a pion hits a proton.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), Δ(1232).",
    "H. L. Anderson, E. Fermi, E. A. Long and D. E. Nagle, Physical Review 85, 936 (1952).", "O. W. Greenberg, Physical Review Letters 13, 598 (1964).",
    "M. Y. Han and Y. Nambu, Physical Review 139, B1006 (1965).", "O. W. Greenberg, arXiv hep-ph/9301207 (1993)."],
};
ente2('delta', DELTA_FICHA);
// Un trozo suelto. No sale en el bestiario. Le da a cada trozo de la sala su contorno naranja simple (un quark u, carga 2/3) y su chapa u
// la primera vez. Suma en la ficha del delta (cuenta). El contorno doble es del Δ⁺⁺ entero, carga dos
ente2('deltaq', {
  oculto: true, familia: 'bariones', papel: 'normal', nivel: 2, n: 'Triplet Golem', real: 'Up quark of a delta', simbolo: 'u', carga: 2 / 3, masaMeV: 2.16, vidaS: Infinity, quarks: ['u'], sabor: null,
  clase: 'pequeno', anti: false, gemelo: null, monstruo: 'deltaq', cuenta: 'delta', vistas: DELTA_VISTAS,
  vitrina: { pinta: (c, e, te, caja, o) => deltaPinta(c, e, te, caja, Object.assign({}, o, { cuerpo: 'trozo', est: e === 'avanza' ? 'anda' : 'quieto', k: (te / 0.6) % 1 })), dur: DELTA_FICHA.vitrina.dur, estados: DELTA_FICHA.vitrina.estados },
  pruebas: DELTA_FICHA.pruebas,
  tabs: { rigour: { real: ['One of the three up quarks of a delta.'], game: ['Hidden. A quark never walks alone. It only gives each piece in the hall its outline.'] } }, fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), quarks."],
});

// ===================== en la sala =====================
// Dos tipos m9 desde este archivo. deltaq son los trozos, cada uno un quark u. delta es el gólem unido, el Δ⁺⁺ de verdad.
// Tabla de fuerzas Fotón 1, Gluon 2 y W 1 en los trozos. El unido Fotón 0,9 (pesa más), Gluon 2 y W 1. q 0, así su muerte la llevamos aquí.
// CARGA. Un trozo cuenta 2/3 en el choque, pero 2/3 no suma exacto en coma flotante. Por eso el primer trozo cuenta 2 y los otros 0.
if (typeof m9Tipo === 'function') {
  m9Tipo('deltaq', { hp: DL15.trozo.hp, r: DL15.trozo.r, vel: DL15.trozo.vel, rs: [10, 4], q: 0, alto: DL15.trozo.alto, an: 6, at: 5, dur: DL15.trozo.golpe.dur, cd: [1.3, 2.2] }, [1, 2, 1]);
  m9Tipo('delta', { hp: DL15.gran.hp, r: DL15.gran.r, vel: DL15.gran.vel, rs: [22, 7], q: 0, alto: DL15.gran.alto, an: 10, at: 10, dur: 1, cd: [9, 9] }, [0.9, 2, 1]);
  if (typeof CARGA !== 'undefined') { CARGA.deltaq = 0; CARGA.delta = 2; }
}
const dlF = (f, otro) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : (otro || 'proton_q');
// Lo común de todos los deltas de la partida. El ritmo de los puñetazos es compartido, y el momento épico va una vez por nivel
const dlS = () => { if (!G.dl15 || G.dl15.g !== G) G.dl15 = { g: G, sig: 0, epiNiv: -1, n: 0, labT: -9, dichoPauli: false, dichoColor: false }; return G.dl15; };
const dlColRGB = (i) => [DL15.ROJO, DL15.VERDE, DL15.AZUL][i] || DL15.BLANCO;
const dlVivos = (T) => G.mon.filter(o => o.trio === T && !o.muerto && !o.desv);
// El color de un trozo ahora. null si aún es blanco
function dlColorDe(m) { const T = m.trio; if (!T || !T.color) return null; const t0 = T.color + (m.iq || 0) * DL15.color.paso; return G.t >= t0 ? { i: m.iq || 0, k: dlSuave((G.t - t0) / 0.25), t0 } : null; }
// Dónde se encuentran. El centro de los tres, un poco hacia ti. En el momento épico, un sitio fijo a cada lado de la sala
function dlCita(T) { const V = dlVivos(T); if (!V.length) return { x: 0, y: 0 }; if (T.centro) return T.centro; let x = 0, y = 0; for (const o of V) { x += o.x; y += o.y; } x /= V.length; y /= V.length;
  const J = G.J, k = T.color ? 0.15 : DL15.tira; return { x: clamp(x + (J.x - x) * k, -LIM.x + 1.5, LIM.x - 1.5), y: clamp(y + (J.y - y) * k, LIM.y0 + 1.5, LIM.y1 - 1.5) }; }

// ---------- nacer ----------
// Del choque salen tres trozos en tres direcciones, a 120 grados. Si en la sala no caben tres, sale lo que había antes, un protón
function dlTrioNuevo() { const S = dlS(); S.n++; return { id: S.n, t0: G.t, pauli: 0, color: 0, roto: 0, unido: 0, par: null, centro: null }; }
function dlTrioSq(sq, a0, T, sitio, c) {
  // El delta es una sola partícula. Ocupa un hueco del choque, como el protón que sustituye. El primer trozo sale por sq (cuenta la carga dos
  // del Δ⁺⁺ y un hueco) y los otros dos salen con engendra, sin hueco ni carga. Si no hay choque (pruebas), los tres salen por sq
  const k0 = CARGA.deltaq, out = [];
  try { for (let i = 0; i < 3; i++) { const a = a0 + i * 2.0944; let m;
      if (i === 0 || !c) { CARGA.deltaq = i === 0 ? 2 : 0; m = sq('deltaq', false, a); }
      else m = engendra('deltaq', clamp(c.x + Math.cos(a) * 5.5, -25, 25), clamp(c.y + Math.sin(a) * 5.5, -12, 12), c, false);
      out.push(m); if (m.fantasma) continue;
      m.trio = T; m.iq = i; m.fase = azar(); if (!sitio && m.est === 'nace') { m.nx = clamp(m.ox + Math.cos(a) * DL15.trozo.sale, -LIM.x + 1, LIM.x - 1); m.ny = clamp(m.oy + Math.sin(a) * DL15.trozo.sale, LIM.y0 + 1, LIM.y1 - 1); }      // salen más lejos que lo demás, así hay tiempo de romper uno
      if (sitio) { m.nx = clamp(sitio.x + Math.cos(a) * DL15.epico.R, -LIM.x + 1, LIM.x - 1); m.ny = clamp(sitio.y + Math.sin(a) * DL15.epico.R * 0.8, LIM.y0 + 1, LIM.y1 - 1); } } }
  finally { CARGA.deltaq = k0; }
  return out;
}
function deltaNace(sq, c) {
  const vivos = m9Vivos();
  if (!G.estres && vivos + 3 > MAX_VIVOS) { sq('proton', false); return; }
  if (dlEpicoVale()) { dlEpico(sq, c); return; }
  const T = dlTrioNuevo(); dlTrioSq(sq, azar() * 6.2832, T, null, c);
}
if (typeof NACE9 !== 'undefined') NACE9.delta = deltaNace;      /* El hueco del nivel 2 (niveles.js, NIV_HUECOS) sale ya como delta */

// ---------- el trío ----------
// Lo lleva el primer trozo vivo de cada trío, una vez por paso. Pauli al primer roce, luego el color, luego la unión
function dlTrioPaso(T) {
  const V = dlVivos(T).filter(o => o.est !== 'nace'), t = G.t; if (V.length < 3 || T.unido || T.roto) return;
  if (!T.pauli) { for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) { const a = V[i], b = V[j]; if (Math.hypot(a.x - b.x, a.y - b.y) < DL15.pauli.d) { dlPauli(T, a, b); return; } }
    if (t - T.t0 > 14) { dlPauli(T, V[0], V[1]); } return; }      // si tardan mucho en rozarse (los empujan), el roce llega igual
  if (!T.color) { if (t >= T.pauli + 0.3) dlColor(T); return; }
  if (t < T.color + DL15.color.listo) return;
  const C = dlCita(T), cx = V.reduce((s, o) => s + o.x, 0) / 3, cy = V.reduce((s, o) => s + o.y, 0) / 3, junto = V.every(o => Math.hypot(o.x - cx, o.y - cy) < DL15.une);
  T.listo = junto; if (!junto) return;
  if (T.par && !T.par.unido && !T.par.roto && t < T.color + DL15.epico.espera && !T.par.listo) return;      // en el momento épico se esperan para unirse a la vez
  dlUne(T, { x: cx, y: cy }); if (T.par && T.par.listo && !T.par.unido && !T.par.roto) { const W = dlVivos(T.par); if (W.length === 3) dlUne(T.par, { x: W.reduce((s, o) => s + o.x, 0) / 3, y: W.reduce((s, o) => s + o.y, 0) / 3 }); }
}
// Dos trozos iguales se rozan y se separan. Iguales en todo (sabor, carga, espín) no pueden compartir estado. Es el principio de Pauli
function dlPauli(T, a, b) {
  const t = G.t, dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = dx / L, ny = dy / L, P = DL15.pauli;
  a.kx -= nx * P.kick; a.ky -= ny * P.kick; b.kx += nx * P.kick; b.ky += ny * P.kick; a.pauli = b.pauli = t + P.dura; T.pauli = t;
  for (const o of [a, b]) if (o.est === 'ataca') { o.est = 'vive'; o.q = 0; o.cd = Math.max(o.cd, 0.8); }
  const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, S = dlS(); m12Fin({ t: 'deltaq', k: 'pauli', x, y, a: Math.atan2(ny, nx), dur: 1.1 });
  if (!S.dichoPauli || t - S.labT > 6) { S.dichoPauli = true; S.labT = t; texto(x, y + 2.4, 'Identical. Pauli says no', BLANCO); }
  SON.golpe && SON.golpe(x, y); tiembla(1.2);
}
// Llega el color. Rojo, verde y azul, uno a uno. Ya no son idénticos y pueden juntarse
function dlColor(T) {
  T.color = G.t; const S = dlS(), C = dlCita(T); if (!S.dichoColor || G.t - S.labT > 6) { S.dichoColor = true; S.labT = G.t; texto(C.x, C.y + 2.6, 'Colour. Now they differ', AMAR); }
  SON.carga && SON.carga(DL15.color.listo, C.x, C.y);
}
// Se funden en el Δ⁺⁺. Los tres trozos se van sin contar como bajas y nace el gólem grande en el centro
function dlUne(T, C) {
  const t = G.t; T.unido = t; for (const o of dlVivos(T)) { o.muerto = true; o.usado = true; }
  const e0 = G.estres; G.estres = true; const m = engendra('delta', clamp(C.x, -LIM.x + 1, LIM.x - 1), clamp(C.y, LIM.y0 + 1, LIM.y1 - 1)); G.estres = e0;
  m.trio = T; m.tUne = t; m.tFin = t + DL15.gran.vida; m.cd = 99; m.esp = G.J.x < m.x;
  m12Fin({ t: 'delta', k: 'une', x: m.x, y: m.y, dur: 0.9 }); texto(m.x, m.y + 4.4, 'Δ⁺⁺. Three colours, one particle', AMAR);
  tiembla(2.5); G.destello = Math.max(G.destello, 0.12); SON.hito && SON.hito(); SON.carga && SON.carga(DL15.gran.vida, m.x, m.y);
  efecto({ k: 'luz', x: m.x, y: m.y, z: 1.2, dur: 0.35, col: BLANCO, r: 46, fz: 2.2, lf: 0.9 });
}
// Se rompe el trío. Matas a uno y los otros dos se apagan. Sin el tercero no hay delta
function dlRompe(T, x, y, f) {
  if (!T || T.roto || T.unido) return; T.roto = G.t; for (const o of dlVivos(T)) { o.desv = G.t; o.fin9 = true; if (o.est === 'ataca') { o.est = 'vive'; o.q = 0; } }
  mide('delta'); evento(f, 'delta'); texto(x, y + 2.4, 'No third quark. No delta', [0.85, 0.9, 1]);
}

// ---------- el trozo ----------
function dlGolpe(m, dt, d) {
  const J = G.J, P = DL15.trozo.golpe; m.q += dt / P.dur;
  if (!m.hecho && m.q >= P.pega) { m.hecho = true; SON.golpe && SON.golpe(m.x, m.y); const da = Math.hypot(J.x - m.x, J.y - m.y) < P.alc + 0.35; if (da) danaJugador(DL15.trozo.dano, m.x, m.y, BLANCO, 'delta'); tiembla(da ? 1.6 : 0.6); }
  if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(TIPOS.deltaq.cd[0], TIPOS.deltaq.cd[1]); }
}
function dlTrozoMuere(m, fuerza) {
  const f = Math.min(3, fuerza === undefined ? 3 : fuerza), T = m.trio, t = G.t; m.muerto = true; G.bajas[f]++; G.total++;
  if (!m.desv) { if (T && !T.unido) dlRompe(T, m.x, m.y, f); else if (!T) { mide('delta'); evento(f, 'delta'); } }
  SON.muerte && SON.muerte(false, m.x, m.y); G.parada = Math.max(G.parada, 0.033); tiembla(1.3);
  G.caidos.push({ t: m.t, anti: false, x: m.x, y: m.y, z: m.z || 0, esp: m.fUlt ? m.espUlt : m.esp, t0: t, q: 0, f: m.fUlt, hue: m.hueUlt, g: m.d8 ? m.d8.g : null });
  const p = pies(m.x, m.y, 0.9), c = dlColorDe(m), col = c ? dlColRGB(c.i) : BLANCO; chispas(p[0], p[1] - 14, 16, BLANCO, col, 40, 150, -Math.PI / 2, Math.PI, 260, 0.45, 1);
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.5, r0: 6, r1: 40, dur: 0.35, col: col, gr: 2 });
}
if (typeof M9 !== 'undefined') M9.deltaq = {
  get frame0() { return dlF('dl15_v180_q'); }, alto0: 0,
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J, T = m.trio, S = dlS();
    if (m.desv) { m.z = 0; if (t - m.desv >= DL15.desv) m.muerto = true; return; }      // se apaga. No es baja ni medida, ya contó el trío
    if (m.fase === undefined) m.fase = azar();
    m12Radio(m, 'delta', 'Three up quarks, all the same. Pauli wouldn\'t allow that. Watch them each take a colour.', 'varela');
    if (T && dlVivos(T)[0] === m) dlTrioPaso(T);
    if (m.muerto) return;
    if (m.est === 'ataca') { dlGolpe(m, dt, d); return; }
    if (m.pauli && t < m.pauli) { m.anda = false; return; }      // el respingo
    if (m.tCorte && t - m.tCorte < 0.55) { m.anda = false; return; }
    if (T && dlVivos(T).some(o => o.cd > 50)) { m.anda = false; return; }      // la práctica los tiene quietos mientras se explica
    // va hacia la cita. Sin trío (la práctica de uno, una prueba) va a por ti
    const C = T ? dlCita(T) : J, ex = C.x - m.x, ey = C.y - m.y, el = Math.hypot(ex, ey), v = TIPOS.deltaq.vel * (T && T.color ? 1.2 : 1);
    if (el > 0.2) { const k = Math.min(1, el / 0.8); m.x += ex / el * v * k * dt; m.y += ey / el * v * k * dt; m.dist = (m.dist || 0) + v * k * dt; m.anda = k > 0.25; } else m.anda = false;
    if (t < G.campo && GIRO) { m.x += -uy * 1.3 * dt; m.y += ux * 1.3 * dt; }      // en el campo de la técnica lo cargado se tuerce
    // el puñetazo, si lo tienes al lado. Ritmo común para todos los trozos de la sala
    if (m.cd <= 0 && d < DL15.trozo.golpe.alc + 0.5 && t >= S.sig) { S.sig = t + DL15.trozo.ritmo; m.est = 'ataca'; m.q = 0; m.hecho = false; m.gx = J.x; m.gy = J.y; SON.carga && SON.carga(DL15.trozo.golpe.dur * DL15.trozo.golpe.pega, m.x, m.y); }
  },
  mata(m, fuerza) { dlTrozoMuere(m, fuerza); return true; },
  W(m) { return false; }, noW: 'it decays by the strong force. The W only hits it',
  botArma(m, d, alG) { return d < alG + 1.2 ? 1 : 0; },
  botMueve(m, J, huye) { if (m.desv) return [0, 0]; huye(m.x, m.y, m.est === 'ataca' && !m.hecho ? 2.3 : 1.5, m.est === 'ataca' ? 4 : 1.5, m.est === 'ataca' && m.q > 0.3); return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, T = m.trio, P = DL15.trozo.golpe; let st = 'q', i = 0;
    if (m.est === 'ataca') { st = 'a'; i = m.q < P.pega * 0.55 ? 0 : m.q < P.pega ? 1 : m.q < P.pega + 0.12 ? 2 : 3; }
    else if ((m.pauli && t < m.pauli) || (m.tCorte && t - m.tCorte < 0.55)) { st = 'p'; const t0 = m.pauli && t < m.pauli ? m.pauli - DL15.pauli.dura : m.tCorte; i = t - t0 < 0.2 ? 0 : 1; }
    else if (m.anda) { st = 'm'; i = Math.floor(((m.dist || 0) / 1.6 + (m.fase || 0)) * 6) % 6; }
    const g = typeof dirElige !== 'function' ? (m.esp ? 270 : 90) : m.est === 'ataca' ? dirElige(m, { mira: { x: m.gx, y: m.gy }, ya: true, hist: 6 }) : m.desv || st === 'p' ? (m.d8 ? m.d8.g : 180) : dirElige(m, { hacia: G.J, peso: 0.35 });
    const C = typeof dirCuadro === 'function' ? dirCuadro(DELTA_VISTAS, g, st, i, 'proton_q', (m.d8 && m.d8.lr) || 1) : { f: 'proton_q', esp: m.esp, v: 180 };
    const col = dlColorDe(m); let tinte = null, alfa = 1, ex = 1, ey = 1;
    if (col) { const c = dlColRGB(col.i), fl = t - col.t0 < 0.3 ? 1 - (t - col.t0) / 0.3 : 0; tinte = [c[0] + (1 - c[0]) * fl, c[1] + (1 - c[1]) * fl, c[2] + (1 - c[2]) * fl, 0.58 * col.k + 0.35 * fl]; }
    if (m.desv) { const u = clamp((t - m.desv) / DL15.desv, 0, 1); alfa = 1 - u; ey = 1 - 0.5 * u; ex = 1 + 0.2 * u; tinte = [0.55, 0.6, 0.75, 0.6 * u]; }
    if (m.est === 'vive' && m.cae < 0.5) { ey *= 1 - 0.18 * Math.exp(-m.cae / 0.09) * Math.cos(m.cae * 22); ex *= 2 - ey; }
    // el aviso del puñetazo. Un abanico corto en el suelo hacia ti que se llena
    if (m.est === 'ataca' && m.q < P.pega) { const k = m.q / P.pega, a = S(pies(m.x, m.y)), b = S(pies(m.x + (m.gx - m.x) * 0.6, m.y + (m.gy - m.y) * 0.6)); fxZona(b[0], b[1], (P.alc + 0.35) * M.PXM * 0.55, k, DL15.AVISO, 1); PIN.linea(a[0], a[1], b[0], b[1], 2, DL15.AVISO, 0.4 + 0.4 * k, 2); }
    m9Spr(pon, m, dlF(C.f), { ex, ey, esp: C.esp, tinte, alfa });
    // el núcleo del pecho, blanco hasta que llega su color. Va donde cae el pecho en la vista y no se ve de espaldas
    const V8 = C.v === null || C.v === undefined ? 180 : C.v, PV = dlPechoVista(V8, 'trozo'), p = S(pies(m.x, m.y, m.z || 0)), px = p[0] + Math.round(PV[0][0] * (C.esp ? -1 : 1)), py = p[1] + PV[0][1];
    if (PV[0][2] > 0.2 && alfa > 0.3) { const c = col ? dlColRGB(col.i) : BLANCO; PIN.mancha(px, py, 8 + 3 * (col ? col.k : 0), 7 + 2 * (col ? col.k : 0), c, (0.35 + 0.4 * (col ? col.k : 0)) * PV[0][2] * alfa, 1.4); }
    // el trío. El primer trozo pinta en el suelo los hilos que los unen y la cita, el triángulo donde se encontrarán
    if (T && !T.unido && !T.roto && dlVivos(T)[0] === m) dlDibujaTrio(T, S);
  },
  finD(f, S) {
    const u = clamp((G.t - f.t0) / f.dur, 0, 1), p = S(pies(f.x, f.y, 1.1)), k = 1 - u;
    if (f.k === 'pauli') { PIN.mancha(p[0], p[1], 26 * k + 4, 22 * k + 4, BLANCO, 0.8 * k, 1.5); PIN.anilloVivo(p[0], p[1], 6 + 30 * u, 1.8 * k + 0.4, BLANCO, k);
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + u, r0 = 4 + 10 * u, r1 = r0 + 8 * k; PIN.linea(p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0 * 0.8, p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1 * 0.8, 1.6, BLANCO, k, 2); }
      if (u < 0.75) { const al = u < 0.1 ? u / 0.1 : 1 - (u - 0.1) / 0.65, y = p[1] - 26 - 6 * u; for (const dy of [-3, 3]) PIN.linea(p[0] - 7, y + dy, p[0] + 7, y + dy, 2.4, BLANCO, al, 2); PIN.linea(p[0] + 4, y - 8, p[0] - 4, y + 8, 2.4, BLANCO, al, 2); }      // el signo de distinto. Iguales no pueden
      return; }
  },
};
// Dónde cae en la pantalla el núcleo de cada pecho en cada vista, y cuánto se ve. Para la luz que pinta la sala encima del cuadro
const DL_PECHO = {};
function dlPechoVista(V, cuerpo) {
  const k = cuerpo + V; if (DL_PECHO[k]) return DL_PECHO[k]; const Vw = dlVista(V);
  const pts = cuerpo === 'trozo' ? [[0, 4.4, 12.9]] : [[-10.6, 3.6, 22], [0, 6, 28.4], [10.6, 3.6, 22]];
  return (DL_PECHO[k] = pts.map(([a, d, h]) => { const q = Vw.p(a, d, h), n = Vw.n(0, 1, 0), vis = n[2] * DL_CP + n[1] * DL_SP; return [Math.round(q[0]), Math.round(q[1]), Math.max(0, vis)]; }));
}
// Los hilos del trío en el suelo. Blancos y finos mientras se buscan. Verdes de gluon cuando ya tienen color. Y la cita, un triángulo que se llena
function dlDibujaTrio(T, S) {
  const V = dlVivos(T), t = G.t; if (V.length < 2) return; const C = dlCita(T), c = S(pies(C.x, C.y)), verde = !!T.color, col = verde ? DL15.GLUON : [0.85, 0.9, 1], late = 0.6 + 0.4 * Math.sin(t * 6);
  for (let i = 0; i < V.length; i++) { const a = V[i], b = V[(i + 1) % V.length]; if (V.length === 2 && i === 1) break; const pa = S(pies(a.x, a.y, 0.1)), pb = S(pies(b.x, b.y, 0.1)), L = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) || 1;
    for (let q = 6; q < L - 6; q += 9) { const x = pa[0] + (pb[0] - pa[0]) * q / L, y = pa[1] + (pb[1] - pa[1]) * q / L + (verde ? Math.sin(q * 0.3 - t * 14) * 2 : 0); PIN.mancha(x, y, 2.4, 2, col, (verde ? 0.75 : 0.4) * late, 1.3); } }
  const k = T.color ? clamp((t - T.color) / DL15.color.listo, 0, 1) : 0, R = 13;
  for (let i = 0; i < 3; i++) { const a0 = -Math.PI / 2 + i * 2.0944, a1 = a0 + 2.0944, x0 = c[0] + Math.cos(a0) * R, y0 = c[1] + Math.sin(a0) * R * 0.7, x1 = c[0] + Math.cos(a1) * R, y1 = c[1] + Math.sin(a1) * R * 0.7;
    PIN.linea(x0, y0, x1, y1, 2, T.color ? dlColRGB(i) : [0.8, 0.85, 1], (0.35 + 0.5 * k) * late, 2); }
  if (k > 0) PIN.disco(c[0], c[1], R * 0.8 * k, BLANCO, 0.12 * k);
}

// ---------- el gólem unido, el Δ⁺⁺ ----------
// Vive un segundo y medio. Un aro en el suelo se llena con los tres colores. Al llenarse pisa el suelo, estalla en área y se deshace
// en un protón y un pión positivo, espalda con espalda. Si lo rompes antes con el Gluon, no estalla y cuenta doble
function dlEstalla(m) {
  const J = G.J, R = DL15.gran.R, d = Math.hypot(J.x - m.x, J.y - m.y); m.estalla = true;
  if (d < R + 0.3) danaJugador(DL15.gran.dano, m.x, m.y, DL15.AVISO, 'delta');
  tiembla(d < R + 3 ? 5 : 2.5); G.destello = Math.max(G.destello, d < R + 3 ? 0.3 : 0.12); G.parada = Math.max(G.parada, d < R ? 0.06 : 0.02); SON.choque && SON.choque(m.x, m.y);
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.3, r0: 20, r1: R * M.PXM * 1.15, dur: 0.5, col: DL15.AVISO, gr: 3 });
  const p = pies(m.x, m.y, 0.5); chispas(p[0], p[1], 40, BLANCO, DL15.NAR, 80, 380, 0, Math.PI, 220, 0.6, 2);
  m12Fin({ t: 'delta', k: 'estalla', x: m.x, y: m.y, dur: 0.7 });
  dlDecae(m, 'vida');
}
function dlDecae(m, por) {
  if (m.muerto && m.decaido) return; m.muerto = true; m.decaido = true; const t = G.t;
  if (por === 'vida') { G.decaidos.delta = (G.decaidos.delta || 0) + 1; G.decaen++; }
  const a = azar() * 6.2832, ux = Math.cos(a), uy = Math.sin(a), lab = t - (dlS().labD || -9) > 1.4; if (lab) dlS().labD = t;
  const pr = engendra('proton', clamp(m.x + ux * 0.9, -LIM.x, LIM.x), clamp(m.y + uy * 0.9, LIM.y0, LIM.y1), null, false);
  const pi = engendra('pion', clamp(m.x - ux * 0.9, -LIM.x, LIM.x), clamp(m.y - uy * 0.9, LIM.y0, LIM.y1), null, false);
  // el mismo momento, 229 MeV/c, en sentidos opuestos. El pión, más ligero, sale más rápido
  if (!pr.fantasma) { pr.kx = ux * 5; pr.ky = uy * 5; pr.cd = ent(1.6, 2.6); pr.tCambio = t; pr.cae = 0; }
  if (!pi.fantasma) { pi.kx = -ux * 11; pi.ky = -uy * 11; pi.cd = ent(1.4, 2.2); pi.tCambio = t; }
  texto(m.x, m.y + 3.4, 'Δ⁺⁺ → p π⁺', AMAR); SON.decae && SON.decae(m.x, m.y);
  efecto({ k: 'luz', x: m.x, y: m.y, z: 1, dur: 0.3, col: BLANCO, r: 40, fz: 2, lf: 0.8 });
  m12Fin({ t: 'delta', k: 'decae', x: m.x, y: m.y, a, dur: 1.9, lab });
}
if (typeof M9 !== 'undefined') M9.delta = {
  get frame0() { return dlF('dl15_v180_g0'); }, alto0: 0,
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J; if (!m.tFin) { m.tUne = t; m.tFin = t + DL15.gran.vida; m.cd = 99; }      // nacido por otra vía (una prueba)
    m12Radio(m, 'delta2', 'Ai, meu Deus, they\'re holding hands. Out of the ring, or Gluon it fast.', 'souto');
    if (t >= m.tFin) { dlEstalla(m); return; }
    if (m.tFin - t > DL15.gran.slam && d > 1.6) { m.x += ux * TIPOS.delta.vel * dt; m.y += uy * TIPOS.delta.vel * dt; }      // se arrastra un poco hacia ti
  },
  mata(m, fuerza) {      // roto antes de estallar. Se ve su desintegración entera sin el golpe. Cuenta doble, como lo que se mide limpio
    const f = Math.min(3, fuerza === undefined ? 3 : fuerza); G.bajas[f]++; G.total++; mide('delta'); evento(f, 'delta'); evento(f, 'delta');
    SON.muerte && SON.muerte(true, m.x, m.y); G.parada = Math.max(G.parada, 0.066); tiembla(2.6); texto(m.x, m.y + 5, 'measured before it blew', AMAR);
    dlDecae(m, 'mata'); return true; },
  W(m) { return false; }, noW: 'it decays by the strong force. The W only hits it',
  botArma(m, d, alG) { return 1; },
  botMueve(m, J, huye) { const left = (m.tFin || 0) - G.t; huye(m.x, m.y, DL15.gran.R + 1.2, 6, left < 0.8); return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, left = (m.tFin || t + 1) - t, k = clamp((t - (m.tUne || t)) / DL15.gran.vida, 0, 1), g0 = S(pies(m.x, m.y)), Rp = DL15.gran.R * M.PXM, late = 0.65 + 0.35 * Math.sin(t * 18);
    // el aro. Se llena desde dentro con los tres colores. Cuando toca el borde, estalla
    fxZona(g0[0], g0[1], Rp, k, DL15.AVISO, 1); PIN.anillo(g0[0], g0[1], Rp, 2.4, DL15.AVISO, 0.6 + 0.35 * late, true);
    for (let i = 0; i < 3; i++) { const a0 = -Math.PI / 2 + i * 2.0944 + t * 1.4, n = 10; for (let j = 0; j < n; j++) { const b0 = a0 + j / n * 2.0944 * k, b1 = b0 + 2.0944 / n * k; PIN.linea(g0[0] + Math.cos(b0) * Rp * 0.92, g0[1] + Math.sin(b0) * Rp * 0.92 * M.SE, g0[0] + Math.cos(b1) * Rp * 0.92, g0[1] + Math.sin(b1) * Rp * 0.92 * M.SE, 3, dlColRGB(i), 0.85, 2.4); } }
    const st = left < DL15.gran.slam ? 'x' : 'g', i = st === 'x' ? Math.min(3, Math.floor((1 - left / DL15.gran.slam) * 4)) : Math.floor((t - (m.tUne || 0)) / 0.3) % 4;
    const g = typeof dirElige === 'function' ? dirElige(m, { mira: G.J, hist: 10 }) : 180, C = typeof dirCuadro === 'function' ? dirCuadro(DELTA_VISTAS, g, st, i, 'proton_q', (m.d8 && m.d8.lr) || 1) : { f: 'proton_q', esp: m.esp, v: 180 };
    let ex = 1 + 0.07 * k, ey = 1 + 0.05 * k; const u0 = t - (m.tUne || t); if (u0 < 0.25) { const v = u0 / 0.25; ex *= 0.7 + 0.3 * v; ey *= 0.7 + 0.3 * v; }
    const dx = k > 0.55 && st === 'g' ? Math.round(Math.sin(t * 70) * 1.2) : 0, tinte = u0 < 0.3 ? [1, 1, 1, 0.8 * (1 - u0 / 0.3)] : null;
    m9Spr(pon, m, dlF(C.f), { ex, ey, dx, esp: C.esp, tinte });
    // los tres núcleos, con la luz de su color. Su color cambia con los cuadros
    const V8 = C.v === null || C.v === undefined ? 180 : C.v, PV = dlPechoVista(V8, 'gran'), p = S(pies(m.x, m.y, m.z || 0)), cs = dlColores(st === 'g' ? i * DL_PER + 0.1 : 0.1).C;
    PV.forEach((q, j) => { if (q[2] < 0.2) return; PIN.mancha(p[0] + q[0] * (C.esp ? -1 : 1) * ex, p[1] + q[1] * ey, 8, 7, dlColRGB(cs[j]), (0.4 + 0.4 * k) * q[2], 1.4); });
    foco(p[0] + CX, p[1] + CY - 30, 40, [1, 0.9, 0.8], 0.6 + 1.2 * k, 0.4);
  },
  finD(f, S) {
    const u = clamp((G.t - f.t0) / f.dur, 0, 1), k = 1 - u;
    if (f.k === 'une') { const p = S(pies(f.x, f.y, 1.2)); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.0944 + u * 3, r = 40 * k; PIN.mancha(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.7, 12, 12, dlColRGB(i), k, 1.5); }
      PIN.mancha(p[0], p[1], 40 * u + 8, 34 * u + 8, BLANCO, 0.8 * k, 1.6); PIN.anilloVivo(p[0], p[1], 4 + 44 * u, 2 * k + 0.5, BLANCO, k); return; }
    if (f.k === 'estalla') { const p = S(pies(f.x, f.y)), R = DL15.gran.R * M.PXM * (0.3 + 0.9 * u); for (let i = 0; i < 3; i++) PIN.anilloVivo(p[0], p[1], R * (1 - i * 0.08), 3 * k + 0.5, dlColRGB(i), k); PIN.disco(p[0], p[1], R, BLANCO, 0.25 * k); return; }
    if (f.k === 'decae') {      // las dos trazas, espalda con espalda y del mismo largo. El mismo momento, 229 MeV/c
      const c = S(pies(f.x, f.y, 0.3)), L = 3.4, al = u < 0.12 ? u / 0.12 : 1 - Math.max(0, (u - 0.55) / 0.45), ux = Math.cos(f.a), uy = Math.sin(f.a), a1 = S(pies(f.x + ux * L, f.y + uy * L, 0.2)), b1 = S(pies(f.x - ux * L, f.y - uy * L, 0.2));
      PIN.linea(c[0], c[1], a1[0], a1[1], 2.6, DL15.NAR, 0.85 * al, 3); PIN.linea(c[0], c[1], b1[0], b1[1], 2.6, [0.78, 0.55, 1], 0.85 * al, 3); PIN.mancha(a1[0], a1[1], 6, 6, DL15.NAR, al, 1.3); PIN.mancha(b1[0], b1[1], 5, 5, [0.78, 0.55, 1], al, 1.3);
      if (u < 0.3) { const kk = 1 - u / 0.3; PIN.mancha(c[0], c[1], 30 * kk + 6, 26 * kk + 6, BLANCO, kk, 1.5); }
      { const nx = -(a1[1] - c[1]), ny = a1[0] - c[0], l = Math.hypot(nx, ny) || 1; for (const q of [a1, b1]) { const qx = (c[0] + q[0]) / 2, qy = (c[1] + q[1]) / 2; PIN.linea(qx - nx / l * 4, qy - ny / l * 4, qx + nx / l * 4, qy + ny / l * 4, 1.5, BLANCO, 0.6 * al, 2); } }
      if (f.lab && typeof TXT_MUNDO !== 'undefined' && al > 0.05) { TXT_MUNDO.push({ s: 'p 229 MeV/c', x: a1[0], y: a1[1] - 12, al, col: '#ffb060', tam: 12 }); TXT_MUNDO.push({ s: 'π⁺ 229 MeV/c', x: b1[0], y: b1[1] - 12, al, col: '#d8b4ff', tam: 12 }); }
      return; }
  },
};

// ===================== el momento épico. Dos uniones a la vez =====================
// Un choque grande da dos tríos, uno a cada lado de quien juega. Se buscan cada uno en su sitio y se esperan para unirse a la vez.
// Dos aros a los dos lados. El sitio seguro es el centro. Una vez por nivel, con la sala tranquila y sin otro momento épico
function dlEpicoVale() {
  const S = dlS(), t = G.t;
  return (G.niv || 0) >= 2 && S.epiNiv !== G.niv && !(G.calma > 0) && (G.oleada || 0) >= 5 && t > 40
    && m9Vivos() <= 8 && azar() < DL15.epico.p && epicoLibre('delta');      /* el árbitro común mira jefe, élite y los demás momentos */
}
function dlEpico(sq, c) {
  const S = dlS(), J = G.J, off = DL15.epico.off; S.epiNiv = G.niv; G.dlEpico = G.t;
  const lados = [-1, 1].map(s => ({ x: clamp(J.x + s * off, -LIM.x + 4, LIM.x - 4), y: clamp(J.y, LIM.y0 + 3.5, LIM.y1 - 3.5) }));
  const e0 = G.estres; G.estres = true; const A = dlTrioNuevo(), B = dlTrioNuevo(); A.centro = lados[0]; B.centro = lados[1]; A.par = B; B.par = A;
  epicoToma('delta', 3, () => dlVivos(A).length + dlVivos(B).length > 0);
  try { dlTrioSq(sq, azar() * 6.2832, A, lados[0], c); dlTrioSq(sq, azar() * 6.2832, B, lados[1], c); } finally { G.estres = e0; }
  texto(J.x, J.y + 4.2, 'Two deltas at once. Stay between them', AMAR); tiembla(3); G.destello = Math.max(G.destello, 0.25); SON.hito && SON.hito();
  if (typeof m9Radio === 'function') m9Radio('Two sets of triplets. Break one from each before they hold hands, or stand in the middle.', 'souto', 4.5);
}

// ===================== bestiario, cuaderno y práctica =====================
// FICHAS.delta mínimo, así el cuaderno lo cuenta (principal.js, vuelca). La práctica saca un trío y cuenta los medidos
if (typeof FICHAS !== 'undefined' && !FICHAS.delta) FICHAS.delta = { n: 'Triplet Golem', real: 'Delta double plus', spr: 'dl15', cuadro: 'dl15_v135_g0',
  practica: { fuerza: 1, n: 2, quien: 'varela',
    sale: (x, y, desde) => { const T = dlTrioNuevo(); let uno = null; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2.0944, m = engendra('deltaq', clamp(x + Math.cos(a) * 4, -22, 22), clamp(y + Math.sin(a) * 3, -9.5, 9.5), desde); if (m.fantasma) continue; m.trio = T; m.iq = i; m.fase = azar(); if (!uno) uno = m; } return uno; },
    que: ['Three up quarks with the same spin. Two identical quarks cannot share the same state.', 'So each quark takes a different colour charge. With three different colours they can join.'],
    ataca: ['Alone they punch weakly. Together they become a delta that blows up in a ring.', 'Leave the ring, or break the big golem with the Gluon before it fills.'],
    mata: ['Kill one of the three before they meet and the other two fade.', 'The Gluon does double. Light hits them too.'],
    meta: 'Your turn. Measure two deltas.' } };
// Para probar. window.__delta() saca un trío cerca de ti. window.__deltaEpico() saca el momento épico
if (typeof window !== 'undefined') {
  window.__delta = () => { const J = G.J, c = { x: clamp(J.x + 6, -20, 20), y: J.y }, e0 = G.estres; G.estres = true; const T = dlTrioNuevo(); dlTrioSq((t, an, a0) => engendra(t, clamp(c.x + Math.cos(a0) * 5.5, -25, 25), clamp(c.y + Math.sin(a0) * 5.5, -12, 12), c, an), azar() * 6.2832, T, null); G.estres = e0; return T; };
  window.__deltaEpico = () => { dlS().epiNiv = -1; const e0 = G.estres; G.estres = true; dlEpico((t, an, a0) => engendra(t, clamp(G.J.x + Math.cos(a0) * 5.5, -25, 25), clamp(G.J.y + Math.sin(a0) * 5.5, -12, 12), { x: G.J.x, y: G.J.y + 3 }, an), { x: G.J.x, y: G.J.y }); G.estres = e0; };
}
