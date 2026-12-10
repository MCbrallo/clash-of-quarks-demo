// El tauón rehecho.
// Un ariete de lava negra de clase mediana. Corteza de placas de basalto con grietas naranjas que se encienden y crecen.
// Por la ventana del pecho se adivina lo que lleva dentro. Un enjambre de luces son piones, una luz sola es un electrón o un muon.
// Pisa fuerte y suelta una onda en anillo. Al final de su vida, o si lo rompes, o si la W lo toca, la cáscara revienta
// con las proporciones reales del PDG. Siempre deja la flecha de su neutrino tau. Nace a pares del Z, espalda con espalda,
// y la pareja comparte reloj, así que se rompen a la vez (el momento épico).
// Este archivo tiene tres partes. El dibujo (tauPinta, que usan la ficha y el horneado de cuadros del atlas), la ficha ente2 y el monstruo de la sala.
'use strict';

// ===================== colores y cifras =====================
const TAU = {
  R: ['#0c0a12', '#1a1620', '#2a2430', '#433a44', '#6e6066'],       // roca. Sombra honda, sombra, medio, luz, filo
  L: ['#6a1806', '#c43c0c', '#ff8a3a', '#ffc46a', '#fff2cc'],       // lava. El naranja del medio es la luz del tau (BIBLIA.lepton.tau)
  ojo: ['#5a0a06', '#ff2a14', '#ffb070'],
  cont: { e: '#5ae6ff', mu: '#b07aff', pi: '#d8a4ff', g: '#ffd860' },   // lo que se ve por la ventana
  // sala
  vel: 1.65, hp: 95, vida: 4.5, tel: 1.0, telDano: 0.55, telW: 0.5,
  pisa: { dur: 1.3, golpe: 0.56, R: 5.4, dano: 18 },                    // pisotón, daño medio
  abanico: { dano: 24, ab: 0.46, L: 9 },                                // ruptura en hadrones, daño alto
  NAR: [1, 0.54, 0.23], CAL: [1, 0.82, 0.45], VIO: [0.85, 0.64, 1], CIA: [0.35, 0.9, 1],
};
// Los canales del PDG 2025. La ficha y la sala usan la misma tabla
const TAU_DECAY = [
  { p: 0.1785, productos: ['e', 'anu_e', 'nu_tau'], rot: 'τ⁻ → e⁻ ν̄ₑ ντ', canal: 'e', pi0: 0, pic: 0 },
  { p: 0.1737, productos: ['mu', 'anu_mu', 'nu_tau'], rot: 'τ⁻ → μ⁻ ν̄μ ντ', canal: 'mu', pi0: 0, pic: 0 },
  { p: 0.1082, productos: ['pi-', 'nu_tau'], rot: 'τ⁻ → π⁻ ντ', canal: 'h', pi0: 0, pic: 1 },
  { p: 0.2549, productos: ['pi-', 'pi0', 'nu_tau'], rot: 'τ⁻ → π⁻ π⁰ ντ', canal: 'h', pi0: 1, pic: 1 },
  { p: 0.0926, productos: ['pi-', 'pi0', 'pi0', 'nu_tau'], rot: 'τ⁻ → π⁻ 2π⁰ ντ', canal: 'h', pi0: 2, pic: 1 },
  { p: 0.0902, productos: ['pi-', 'pi-', 'pi+', 'nu_tau'], rot: 'τ⁻ → π⁻ π⁻ π⁺ ντ', canal: 'h', pi0: 0, pic: 3 },
  { p: 0.0449, productos: ['pi-', 'pi-', 'pi+', 'pi0', 'nu_tau'], rot: 'τ⁻ → π⁻ π⁻ π⁺ π⁰ ντ', canal: 'h', pi0: 1, pic: 3 },
  { p: 0.0570, productos: ['hadrones', 'nu_tau'], rot: 'τ⁻ → other hadrons ντ', canal: 'h', pi0: 1, pic: 1 },
];
const tauCanalDe = (i) => (TAU_DECAY[i] || TAU_DECAY[3]).canal;
function tauSortea(r) { let a = 0; for (let i = 0; i < TAU_DECAY.length; i++) { a += TAU_DECAY[i].p; if (r < a) return i; } return TAU_DECAY.length - 1; }

// ===================== el dibujo =====================
// Todo en texeles con el pie en (0, 0) y la cara a la derecha. Lo usan la vitrina (cada cuadro) y el horneado de los cuadros de la sala.
// o.extra puede traer k (crecimiento de las grietas), canal ('h', 'e', 'mu'), vacia (ventana sin contenido, para la sala) y pase ('color', 'emis', 'nor').
const TAU_V = { A: [-26, -14], B: [-28, -24], C: [-25, -33], D: [-17, -41], E: [-6, -48], F: [5, -50], G: [13, -45], H: [18, -37], I: [20, -27], J: [18, -16], K: [11, -11], L: [0, -10], M: [-14, -10],
  N: [-14, -29], O: [-2, -37], P: [9, -29], Q: [-5, -21], Rr: [8, -19], S: [-17, -20] };
const TAU_PLACAS = [['A', 'B', 'C', 'N', 'S'], ['C', 'D', 'E', 'O', 'N'], ['E', 'F', 'G', 'H', 'P', 'O'], ['H', 'I', 'J', 'Rr', 'P'], ['J', 'K', 'L', 'Rr'], ['L', 'M', 'Q', 'Rr'], ['M', 'A', 'S', 'Q'], ['N', 'O', 'P', 'Rr', 'Q', 'S']];
// Las juntas entre placas, por orden de encendido. Primero las del pecho, alrededor de la ventana, y al final las de la grupa
const TAU_JUNTAS = [['P', 'O', 0.04], ['O', 'N', 0.1], ['Rr', 'P', 0.18], ['Rr', 'Q', 0.25], ['E', 'O', 0.33], ['H', 'P', 0.42], ['J', 'Rr', 0.5], ['L', 'Rr', 0.56], ['Q', 'S', 0.62], ['C', 'N', 0.68], ['N', 'S', 0.74], ['Q', 'M', 0.82], ['S', 'A', 0.88]];
// Grietas dentro de las placas, que salen cuando ya está muy roto. [placa, puntos, umbral]
const TAU_GRIETAS = [[2, [[-1, -45], [3, -42], [2, -39]], 0.5], [0, [[-24, -28], [-20, -26], [-21, -22]], 0.7], [7, [[-9, -30], [-6, -27], [-8, -24]], 0.6], [5, [[-3, -13], [1, -15]], 0.78], [1, [[-15, -37], [-11, -39]], 0.84]];
// Las púas de corteza del lomo. [placa, base 1, punta, base 2]
const TAU_PUAS = [[0, [-26, -31], [-30, -40], [-21, -37]], [1, [-17, -40], [-17, -50], [-10, -45]], [2, [-5, -48], [-1, -57], [3, -50]], [2, [6, -50], [12, -55], [12, -46]]];
const TAU_CABEZA = [[15, -37], [25, -38], [33, -35], [38, -28], [38, -18], [33, -12], [22, -11], [15, -18]];
const TAU_FRENTE = [[32, -36], [38, -31], [41, -23], [39, -14], [34, -12], [36, -24]];
const TAU_VENT = [0, -30];      // la ventana del pecho, donde se adivina lo que lleva dentro

const tauMez = kitMezcla;
const tauCl = (v, a, b) => Math.max(a, Math.min(b, v));
const tauSuave = (u) => { u = tauCl(u, 0, 1); return u * u * (3 - 2 * u); };
function tauPoli(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
function tauCentro(pts) { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; }
// Normal de una cara para el pase de normales. La placa mira hacia fuera desde el centro del cuerpo
function tauNor(cx, cy, ox, oy, R, k) { let nx = (cx - ox) / R * (k || 0.7), ny = -(cy - oy) / R * (k || 0.7); const l = Math.hypot(nx, ny); if (l > 0.85) { nx *= 0.85 / l; ny *= 0.85 / l; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return kitHex((nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255); }
const TAU_PLANA = '#8080ff';

// Los parámetros de cada estado. u va de 0 a 1 dentro del estado y te es el tiempo dentro de él
function tauParams(e, te, u, o) {
  const X = (o && o.extra) || {}, P = { ox: 0, oy: 0, rot: 0, sx: 1, sy: 1, k: 0.4, glow: 0.45, hot: 0, ojo: 'normal', burst: 0, molten: 0, ripple: 0, debris: 0, w: 0, flash: 0, lift: [0, 0, 0, 0], dxl: [0, 0, 0, 0], rear: 0, tiemb: 0, cabeza: 0, t: (o && o.t) || te };
  const pulso = 0.5 + 0.5 * Math.sin(P.t * 5.2);
  if (e === 'nace') { const v = tauSuave(u); P.molten = 1 - v; P.sx = 0.55 + 0.45 * v; P.sy = 0.4 + 0.6 * v + 0.12 * Math.sin(v * Math.PI); P.k = 0.06; P.glow = 1 - 0.55 * v; P.ojo = u < 0.55 ? 'cierra' : 'normal'; }
  else if (e === 'avanza') { const f = (te / 0.92) % 1, a = f * 6.2832; P.oy = -Math.round(Math.abs(Math.sin(a)) * 1.4); P.lift = [Math.max(0, Math.sin(a)) * 3, Math.max(0, -Math.sin(a)) * 3, Math.max(0, -Math.sin(a)) * 3, Math.max(0, Math.sin(a)) * 3];
    P.dxl = [Math.cos(a) * 2.5, -Math.cos(a) * 2.5, -Math.cos(a) * 2.5, Math.cos(a) * 2.5]; P.rot = Math.sin(a * 2) * 0.018; P.cabeza = Math.sin(a) * 0.8; P.k = 0.42; P.glow = 0.4 + 0.2 * pulso; }
  else if (e === 'avisa') { const v = tauSuave(u * 1.25); P.rear = v; P.rot = -0.3 * v; P.lift = [0, 0, 7 * v, 8 * v]; P.dxl = [0, 0, 3 * v, 4 * v]; P.k = 0.5 + 0.1 * u; P.glow = 0.55 + 0.4 * v * (0.6 + 0.4 * Math.abs(Math.sin(te * 22))); P.ojo = 'enfado'; P.cabeza = -1.5 * v; P.tiemb = u > 0.7 ? 1 : 0; }
  else if (e === 'ataca') { const baja = tauCl(u / 0.22, 0, 1), choque = tauCl((u - 0.22) / 0.25, 0, 1), vuelve = tauCl((u - 0.5) / 0.5, 0, 1); P.rot = -0.3 * (1 - baja) + 0.07 * Math.sin(choque * Math.PI) * (1 - vuelve);
    P.rear = 1 - baja; P.lift = [0, 0, 7 * (1 - baja), 8 * (1 - baja)]; P.dxl = [0, 0, 4 * (1 - baja), 5 * (1 - baja)]; P.sy = 1 - 0.13 * Math.sin(choque * Math.PI); P.sx = 1 + 0.08 * Math.sin(choque * Math.PI);
    P.debris = u >= 0.22 ? (u - 0.22) / 0.78 : 0; P.k = 0.62 + 0.08 * u; P.glow = u > 0.2 && u < 0.5 ? 1 : 0.6; P.hot = u > 0.2 && u < 0.4 ? 1 : 0; P.ojo = 'enfado'; }
  else if (e === 'recibe') { const kk = Math.max(0, 1 - u * 1.6); P.ox = -Math.round(5 * kk); P.rot = 0.09 * kk; P.flash = kk; P.k = 0.7; P.glow = 0.5 + 0.5 * kk; P.hot = kk > 0.5 ? 1 : 0; P.ojo = 'duele'; P.sx = 1 + 0.06 * kk; P.sy = 1 - 0.06 * kk; }
  else if (e === 'atraviesa') { P.ripple = 2.2 * (1 - u); P.k = 0.7; P.glow = 0.45; P.ojo = u < 0.5 ? 'sorpresa' : 'normal'; }
  else if (e === 'cortado') { const kk = 1 - u; P.rot = Math.sin(te * 15) * 0.13 * kk; P.ox = Math.round(Math.sin(te * 9) * 2 * kk); P.lift = [0, 0, 2 + 2 * Math.abs(Math.sin(te * 15)) * kk, 1]; P.k = 0.66; P.glow = 0.18 + 0.15 * u; P.ojo = 'mareo'; P.cabeza = 2 * kk; }
  else if (e === 'transforma') { P.k = 0.7 + 0.3 * u; P.w = Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.5); P.glow = 0.6 + 0.4 * u; P.hot = u > 0.6 ? 1 : 0; P.tiemb = u; P.burst = 0.07 * u * u; P.ojo = 'sorpresa'; P.sy = 1 + 0.05 * u; }
  else if (e === 'muere') { P.burst = tauSuave(Math.min(1, u * 1.15)); P.k = 1; P.glow = 1; P.hot = u < 0.4 ? 1 : 0; P.ojo = 'muere'; }
  else if (e === 'pose') { P.sy = 1 + 0.025 * Math.sin(te * 3.1); P.sx = 1 - 0.012 * Math.sin(te * 3.1); P.cabeza = Math.sin(te * 1.6) > 0.85 ? -1.5 : 0; P.k = 0.5; P.glow = 0.35 + 0.55 * Math.pow(0.5 + 0.5 * Math.sin(te * 3.1 - 1), 2); P.oy = Math.round(-0.6 * Math.sin(te * 3.1)); }
  P.grueso = X.grueso || 0; if (X.k !== undefined) P.k = X.k; if (X.w !== undefined) P.w = X.w; if (X.glow !== undefined) P.glow = X.glow; if (X.hot !== undefined) P.hot = X.hot;
  return P;
}
// El canal que enseña la vitrina. Sale del ciclo del bucle, así la ventana dice lo mismo que la muerte que viene
const TAU_VITC = { ciclo: -1, canal: 'h' };
function tauCanalVit(o) { const X = (o && o.extra) || {}; if (X.canal) return X.canal;
  try { const S = typeof VIT !== 'undefined' && VIT.est && VIT.est.tau; if (S) { const it = S.seq[S.i]; if (it && it.D) return tauCanalDe(it.D.canal); if (S.D) return tauCanalDe(S.D.canal);
    if (TAU_VITC.ciclo !== S.ciclo) { TAU_VITC.ciclo = S.ciclo; const D = decayAnim('tau', { azar: vitAzar('tau', S.ciclo) }); TAU_VITC.canal = tauCanalDe(D.canal); } return TAU_VITC.canal; } } catch (err) { }
  return 'h'; }

// Una pata. x es la cadera, lift lo que sube el pie, dx lo que se adelanta, osc si es la de detrás (más oscura)
function tauPata(c, x, yTop, lift, dx, osc, Pz, P) {
  const R = TAU.R, y1 = -lift + (osc ? -1 : 1), pase = P.pase, col = (v) => pase === 'emis' ? '#000000' : pase === 'nor' ? tauNor(x + dx + (v > 2 ? -3 : 3), (yTop + y1) / 2, x + dx, (yTop + y1) / 2, 8, 0.9) : v;
  const pts = [[x - 5, yTop], [x + 5, yTop], [x + 4 + dx, y1 - 4], [x + 6 + dx, y1], [x - 5 + dx, y1], [x - 4 + dx, y1 - 4]];
  c.fillStyle = col(osc ? R[1] : R[2]); tauPoli(c, pts); c.fill();
  c.fillStyle = col(osc ? R[2] : R[3]); tauPoli(c, [[x - 5, yTop], [x - 1, yTop], [x - 1 + dx, y1 - 4], [x - 4 + dx, y1 - 4]]); c.fill();      // el lado de la luz
  c.fillStyle = col(osc ? R[0] : R[1]); c.fillRect(Math.round(x - 5 + dx), Math.round(y1 - 2), 11, 2);                                   // la pezuña
  if (!osc && pase !== 'nor') { c.fillStyle = col(R[4]); c.fillRect(Math.round(x - 3 + dx * 0.5), Math.round(yTop + 2), 1, 3); }
  // grieta de la pata cuando ya está muy roto
  if (!osc && Pz.k > 0.6) { const f = tauCl((Pz.k - 0.6) / 0.25, 0, 1), cl = pase === 'emis' ? '#ffffff' : pase === 'nor' ? TAU_PLANA : tauMez(TAU.L[1], TAU.L[3], Pz.glow); c.strokeStyle = cl; c.lineWidth = 1; c.beginPath(); c.moveTo(x + 1, yTop + 2); c.lineTo(x + 1 + dx * 0.3, yTop + 2 + (y1 - yTop - 5) * f); c.stroke(); }
}
// El cuerpo entero. c es el lienzo pequeño. Pinta en el sistema del kit (pie en 0, 0)
function tauCuerpoPerfil(c, P, canal, vacia) {
  const R = TAU.R, L = TAU.L, V = TAU_V, pase = P.pase || 'color', em = pase === 'emis', nr = pase === 'nor', t = P.t;
  const roca = (col) => em ? '#000000' : col, lava = (col) => em ? '#ffffff' : nr ? TAU_PLANA : col;
  const brillo = (k) => tauMez(tauMez(L[1], L[3], P.glow), L[4], P.hot * 0.7 * k);
  const tinte = (col) => { let q = col; if (P.molten > 0) q = tauMez(q, P.molten > 0.6 ? L[3] : L[2], Math.min(1, P.molten * 1.15)); if (P.flash > 0) q = tauMez(q, '#ffe6a8', 0.45 * P.flash); return q; };
  const wcol = (col) => P.w > 0 ? tauMez(col, BIBLIA.debil, 0.55 * P.w) : col;
  const tm = P.tiemb ? Math.round(Math.sin(t * 61) * P.tiemb) : 0;
  c.save(); c.translate(P.ox + tm, P.oy);
  const B = P.burst, cen = [-3, -29], vuela = (cx, cy, i) => { if (!B) return [0, 0, 0, 1]; const dx = cx - cen[0], dy = cy - cen[1], l = Math.hypot(dx, dy) || 1, r = 4 + (i % 3) * 2;
    return [dx / l * (r + 20 * B), dy / l * (r + 14 * B) + 30 * B * B - 4 * B, (i % 2 ? 1 : -1) * (0.6 + 0.3 * (i % 3)) * B, Math.max(0.15, 1 - 0.7 * B)]; };
  // patas de detrás, fuera del giro del cuerpo
  if (B < 0.4) tauPata(c, -20, -13, P.lift[0], P.dxl[0], true, P, Object.assign({ pase }, P));
  // el cuerpo gira alrededor de la cadera de detrás
  c.save(); c.translate(-14, -11); c.rotate(P.rot); c.scale(P.sx, P.sy); c.translate(14, 11);
  if (B < 0.4) tauPata(c, 6, -14, P.lift[2], P.dxl[2], true, P, Object.assign({ pase }, P));
  // las juntas encendidas van debajo de las placas y asoman entre ellas
  const juntaLuz = (a, b, f, w) => { if (f <= 0) return; const pa = V[a], pb = V[b], x1 = pa[0] + (pb[0] - pa[0]) * f, y1 = pa[1] + (pb[1] - pa[1]) * f; c.strokeStyle = lava(wcol(tinte(brillo(1)))); c.lineWidth = w; c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(x1, y1); c.stroke(); };
  if (!B) { c.fillStyle = lava(tauMez(L[0], L[1], P.glow)); tauPoli(c, ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].map(k => V[k])); c.fill(); }      // la lava de debajo
  // las placas de basalto, cada una con su tono según mire a la luz
  TAU_PLACAS.forEach((pl, i) => {
    const pts0 = pl.map(k => V[k]), [cx, cy] = tauCentro(pts0), [dx, dy, gi, es] = vuela(cx, cy, i), luz = tauCl(0.55 - (cy + 29) / 42 - cx / 70, 0, 1);
    const pts = pts0.map(p => { const x = (p[0] - cx) * es, y = (p[1] - cy) * es, cs = Math.cos(gi), sn = Math.sin(gi); return [cx + dx + x * cs - y * sn, cy + dy + x * sn + y * cs]; });
    const base = luz > 0.62 ? R[3] : luz > 0.3 ? R[2] : R[1];
    c.save(); tauPoli(c, pts.map((p, j) => { const q = pts0[j], ex = (q[0] - cx), ey = (q[1] - cy), l = Math.hypot(ex, ey) || 1; return B ? p : [p[0] - ex / l * 0.55, p[1] - ey / l * 0.55]; }));      // un poco más pequeñas, así la junta respira
    c.fillStyle = nr ? tauNor(cx, cy, -3, -29, 26, 0.75) : roca(tinte(base)); c.fill(); c.clip();
    if (!nr && !em) {      // el canto de la luz arriba a la izquierda y la sombra abajo a la derecha
      for (let j = 0; j < pts.length; j++) { const a = pts[j], b = pts[(j + 1) % pts.length], nx = b[1] - a[1], ny = -(b[0] - a[0]), f = (-nx - ny) / (Math.hypot(nx, ny) || 1);
        c.strokeStyle = tinte(f > 0.35 ? (luz > 0.5 ? R[4] : R[3]) : f < -0.4 ? R[0] : base); c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      if (luz > 0.55) { c.fillStyle = tinte(R[4]); c.fillRect(Math.round(cx - 3 + dx), Math.round(cy - 3 + dy), 2, 1); } }
    c.restore();
  });
  // las púas de corteza del lomo, pegadas a su placa
  TAU_PUAS.forEach(([pl, b1, pk, b2], i) => { const [cx, cy] = tauCentro(TAU_PLACAS[pl].map(k => V[k])), [dx, dy, gi] = vuela(cx, cy, pl), m = (p) => { const x = p[0] - cx, y = p[1] - cy, cs = Math.cos(gi), sn = Math.sin(gi); return [cx + dx + x * cs - y * sn, cy + dy + x * sn + y * cs]; };
    const q1 = m(b1), q2 = m(pk), q3 = m(b2); c.fillStyle = nr ? tauNor(pk[0], pk[1], -3, -29, 30, 0.6) : roca(tinte(R[2])); tauPoli(c, [q1, q2, q3]); c.fill(); if (!nr && !em) { c.fillStyle = tinte(R[4]); tauPoli(c, [q1, q2, [(q1[0] + q2[0]) / 2 + 1, (q1[1] + q2[1]) / 2 + 1]]); c.fill(); } });
  // juntas y grietas
  if (!B) { for (const [a, b, th] of TAU_JUNTAS) { const f = tauCl((P.k - th) / 0.12, 0, 1); if (f > 0) { juntaLuz(a, b, f, Math.max(P.grueso, P.glow > 0.6 ? 2 : 1.4)); if (P.glow > 0.7 && !nr) { c.strokeStyle = lava(tinte(L[4])); c.lineWidth = 0.8; const pa = V[a], pb = V[b]; c.beginPath(); c.moveTo(pa[0], pa[1]); c.lineTo(pa[0] + (pb[0] - pa[0]) * f, pa[1] + (pb[1] - pa[1]) * f); c.stroke(); } } }
    for (const [pl, pts, th] of TAU_GRIETAS) { const f = tauCl((P.k - th) / 0.15, 0, 1); if (!f) continue; c.strokeStyle = lava(wcol(tinte(brillo(0.6)))); c.lineWidth = Math.max(1, P.grueso * 0.75); c.beginPath(); const n = Math.max(2, Math.ceil(pts.length * f)); for (let j = 0; j < n; j++) j ? c.lineTo(pts[j][0], pts[j][1]) : c.moveTo(pts[j][0], pts[j][1]); c.stroke(); } }
  // la ventana del pecho. Se abre con las grietas y deja ver lo que lleva dentro
  if (B < 0.25) { const ab = tauCl((P.k - 0.02) / 0.6, 0, 1), w = 2 + 8 * ab + (B ? 6 * B : 0), h = 2 + 6 * ab + (B ? 6 * B : 0), [vx, vy] = TAU_VENT;
    c.save(); c.translate(vx, vy); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, w / 2 + 0.6, h / 2 + 0.6, 0, 0, 6.2832); c.fillStyle = lava(wcol(tinte(L[1]))); c.fill();
    c.beginPath(); c.ellipse(0, 0, w / 2, h / 2, 0, 0, 6.2832); c.fillStyle = lava(wcol(tinte(tauMez(L[2], L[3], P.glow)))); c.fill(); c.clip();
    if (!vacia && !em && !nr && ab > 0.05) { const C = TAU.cont;      // el contenido. Enjambre de piones con chispas de fotón, o una sola luz
      if (canal === 'h') { for (let j = 0; j < 3; j++) { const a = t * 3.2 + j * 2.094, r = 1 + 1.6 * ab; c.fillStyle = C.pi; c.fillRect(Math.round(Math.cos(a) * r * 1.3) - 1, Math.round(Math.sin(a) * r) - 1, 2, 2); }
        if (Math.floor(t * 9) % 3) { c.fillStyle = C.g; c.fillRect(Math.round(Math.sin(t * 7.1) * 2), Math.round(Math.cos(t * 5.3) * 1.5), 1, 1); } }
      else { const col = canal === 'e' ? C.e : C.mu, by = Math.round(Math.sin(t * 4) * 0.8); c.fillStyle = tauMez(col, '#05081c', 0.25); c.fillRect(-2, -2 + by, 4, 4); c.fillStyle = col; c.fillRect(-1, -1 + by, 3, 3); c.fillStyle = '#ffffff'; c.fillRect(0, -1 + by, 1, 1); } }
    c.fillStyle = lava('#ffffff'); c.fillRect(-1, 0, 2, 1); c.restore(); }      // el núcleo puntual del leptón, blanco
  // la cabeza baja de ariete, con la frente de golpear, los cuernos enroscados y los ojos rojos
  { const [dx, dy, gi, es] = vuela(27, -25, 9), hy = P.cabeza; c.save(); c.translate(27 + dx, -25 + dy + hy); c.rotate(gi * 0.8); c.scale(es, es); c.translate(-27, 25);
    const HU = ['#2a201e', '#5e514c', '#8c7b70', '#b8a594'];      // el cuerno, piedra clara como hueso viejo
    // cuerno de detrás, asoma por encima de la cabeza
    c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [w, col] of [[5, HU[0]], [3.4, HU[1]]]) { c.strokeStyle = nr ? tauNor(27, -42, 26, -36, 8, 0.7) : roca(tinte(col)); c.lineWidth = w; c.beginPath(); c.moveTo(27, -36); c.quadraticCurveTo(29, -44, 24, -45); c.quadraticCurveTo(21, -45, 21, -42); c.stroke(); }
    c.fillStyle = nr ? tauNor(27, -25, 26, -25, 13, 0.6) : roca(tinte(R[2])); tauPoli(c, TAU_CABEZA); c.fill();
    if (!nr && !em) { c.fillStyle = tinte(R[1]); tauPoli(c, [[15, -18], [22, -11], [33, -12], [36, -16], [26, -17]]); c.fill(); c.fillStyle = tinte(R[3]); tauPoli(c, [[16, -36], [25, -37], [28, -33], [18, -32]]); c.fill(); }
    // la frente de ariete, lisa y clara de tanto golpear
    c.fillStyle = nr ? tauNor(39, -24, 30, -24, 10, 0.9) : roca(tinte(R[3])); tauPoli(c, TAU_FRENTE); c.fill();
    if (!nr && !em) { c.fillStyle = tinte(R[4]); c.fillRect(35, -33, 2, 9); c.fillRect(37, -30, 2, 4); c.fillStyle = tinte('#a89890'); c.fillRect(36, -32, 1, 3); c.fillStyle = tinte(R[1]); c.fillRect(35, -15, 5, 2); }
    // la nariz humea lava
    c.fillStyle = lava(tinte(brillo(0.5))); c.fillRect(37, -17, 2, 1);
    // el cuerno de delante. Sale de la coronilla, da la vuelta hacia atrás y se enrosca junto a la mejilla
    const cuerno = (q) => { q.beginPath(); q.moveTo(23, -36); q.bezierCurveTo(21, -47, 9, -47, 8, -37); q.bezierCurveTo(7, -28, 14, -23, 19, -26); q.quadraticCurveTo(22, -29, 19, -32); };
    for (const [w, col] of [[8, HU[0]], [6.2, HU[1]], [3.6, HU[2]]]) { c.strokeStyle = nr ? tauNor(12, -38, 15, -33, 7, 0.85) : roca(tinte(col)); c.lineWidth = w; cuerno(c); c.stroke(); }
    if (!nr && !em) { c.strokeStyle = tinte(HU[3]); c.lineWidth = 1.2; c.beginPath(); c.moveTo(21, -42); c.bezierCurveTo(16, -45, 11, -44, 10, -38); c.stroke();      // el brillo del lomo del cuerno
      c.strokeStyle = tinte(HU[0]); c.lineWidth = 1; for (const [x, y, a] of [[18, -44, 0.3], [13, -44, -0.3], [9, -40, -1], [9, -33, -1.9], [13, -27, -2.6]]) { c.beginPath(); c.moveTo(x + Math.cos(a) * -2.6, y + Math.sin(a) * -2.6); c.lineTo(x + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6); c.stroke(); } }      // los anillos del cuerno
    if (P.k > 0.4) { const f = tauCl((P.k - 0.4) / 0.3, 0, 1); c.strokeStyle = lava(wcol(tinte(brillo(0.8)))); c.lineWidth = 1; c.beginPath(); c.moveTo(23, -36); c.lineTo(23 - 2 * f, -36 - 5 * f); c.stroke(); c.beginPath(); c.moveTo(25, -20); c.lineTo(25 + 5 * f, -17 + f); c.stroke(); }
    // la ceja y los dos ojos rojos. Expresión por estado
    c.fillStyle = roca(tinte(R[0])); const ceja = P.ojo === 'enfado' ? 1 : P.ojo === 'sorpresa' ? -1 : 0; tauPoli(c, [[24, -32 + ceja], [35, -31 - ceja], [35, -29], [24, -30 + ceja]]); c.fill();
    const ojo = (x, y, w, h) => { const o = P.ojo, cerrado = o === 'muere' || o === 'cierra', semi = o === 'mareo' || o === 'duele';
      c.fillStyle = em ? (cerrado ? '#000000' : '#ffffff') : nr ? TAU_PLANA : TAU.ojo[0]; c.fillRect(x - 1, y - 1, w + 2, h + 2);
      if (cerrado) { c.fillStyle = em ? '#000000' : nr ? TAU_PLANA : TAU.ojo[1]; c.fillRect(x, y + h - 1, w, 1); return; }
      const hh = semi ? 1 : h; c.fillStyle = em ? '#ffffff' : nr ? TAU_PLANA : TAU.ojo[1]; c.fillRect(x, y + (h - hh), w, hh);
      if (!semi) { c.fillStyle = em ? '#ffffff' : nr ? TAU_PLANA : TAU.ojo[2]; c.fillRect(x + w - 1 - (o === 'mareo' ? Math.round(1 + Math.sin(t * 12)) : 0), y, 1, 1); } };
    ojo(26, -28, 3, 2); ojo(32, -28, 2, 2);
    c.restore(); }
  if (B < 0.4) tauPata(c, 13, -14, P.lift[3], P.dxl[3], false, P, Object.assign({ pase }, P));
  // trozos que saltan al pisar
  if (P.debris > 0 && P.debris < 1 && !nr) { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45, v = 10 + (i % 3) * 5, d = P.debris, x = 16 + Math.cos(a) * v * d * 1.6, y = 1 - Math.sin(-a) * v * d * 2 + 26 * d * d;
    c.fillStyle = em ? (i % 2 ? '#ffffff' : '#000000') : i % 2 ? L[2] : R[3]; c.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, 2); } }
  c.restore();
  if (B < 0.4) tauPata(c, -13, -12, P.lift[1], P.dxl[1], false, P, Object.assign({ pase }, P));
  c.restore();
}
// ===================== las cinco vistas (direcciones) =====================
// En la sala el ariete sale en cinco vistas dibujadas (0 de espaldas, 45, 90 de lado, 135 y 180 de frente) y tres en espejo.
// Es el mismo dibujo de la ficha llevado a tres ejes. a es lo lateral (la x de la vista de frente), d hacia donde mira (la x del perfil) y h la altura.
// El cuerpo es una bola con la forma del perfil. Cada punto de dentro del perfil se levanta al costado de su lado, así las placas, las juntas y las
// grietas del perfil viven en los dos costados y se juntan en el lomo y en la tripa. La cabeza es un bloque con la frente lisa delante, los cuernos son
// tubos que se enroscan junto a la mejilla y las patas son columnas. Lo que da a la cámara se pinta, lo que queda detrás no.
// La vista de lado va girada 26 grados hacia ti, como el pión. Lo que se acerca baja un poco en la pantalla (cámara cenital en tres cuartos).
const TAU_TH = { 180: 0, 135: 38, 90: 64, 45: 140, 0: 180 };      // hacia dónde mira, en grados desde la cámara
const TAU_RA = 15, TAU_C3 = [-3, 29];      // medio ancho del cuerpo y su centro (adelante, alto)
const TAU_SIL = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M'].map(k => [TAU_V[k][0], -TAU_V[k][1]]);
// Las ventanas del pecho, una a cada lado de la quijada. Bajas y adelantadas, así se leen de frente y de tres cuartos por debajo de los cuernos
const TAU_VENT3 = [13, 21];
// El lomo. La costura del espinazo y de la grupa, que solo se ve desde atrás y desde arriba. [punto, punto, umbral]
const TAU_LOMO = [['A', 'B', 0.4], ['B', 'C', 0.46], ['C', 'D', 0.52], ['D', 'E', 0.58], ['E', 'F', 0.66]];
// La cabeza. El perfil de siempre con su medio ancho en cada punto (la coronilla ancha, el hocico estrecho)
const TAU_CAB_W = [6.8, 6.8, 6, 5, 3.8, 3.2, 3.6, 5.6];
const TAU_FRE_W = 4.2;
function tauVista(V) { const th = (TAU_TH[V] !== undefined ? TAU_TH[V] : 180 - V) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th), kd = 0.22 * co * Math.abs(co);
  return { V, co, si, p: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si + kd * d, -a * si + d * co], v: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si + kd * d],
    cam: (n) => -n[0] * si + n[1] * co + 0.25 * n[2] }; }
// El radio del perfil desde el centro del cuerpo en el ángulo th (de 0 a 2π en el plano adelante y alto)
const TAU_RC = {};
function tauR(th) { const k = Math.round(th * 40); if (TAU_RC[k] !== undefined) return TAU_RC[k]; const ux = Math.cos(k / 40), uy = Math.sin(k / 40); let best = 1e9;
  for (let i = 0; i < TAU_SIL.length; i++) { const p = TAU_SIL[i], q = TAU_SIL[(i + 1) % TAU_SIL.length], ex = q[0] - p[0], ey = q[1] - p[1], den = ux * ey - uy * ex; if (Math.abs(den) < 1e-9) continue;
    const wx = p[0] - TAU_C3[0], wy = p[1] - TAU_C3[1], t = (wx * ey - wy * ex) / den, s = (wx * uy - wy * ux) / den; if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6 && t < best) best = t; }
  return (TAU_RC[k] = best < 1e8 ? best : 20); }
// Un punto del perfil (d, h) levantado al costado s (−1 o 1). Los del borde del perfil quedan en el plano del medio
function tauSup(d, h, s) { const dx = d - TAU_C3[0], dy = h - TAU_C3[1], r = tauR(Math.atan2(dy, dx)), q = Math.min(1, Math.hypot(dx, dy) / r); return [s * TAU_RA * Math.sqrt(1 - q * q), d, h]; }
function tauNorS(p) { const dx = p[1] - TAU_C3[0], dy = p[2] - TAU_C3[1], r = tauR(Math.atan2(dy, dx)), n = [p[0] / (TAU_RA * TAU_RA), dx / (r * r), dy / (r * r)], l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; }
const tauUni = (n) => { const l = Math.hypot(n[0], n[1], n[2]) || 1; return [n[0] / l, n[1] / l, n[2] / l]; };
// La pose del cuerpo (se alza al avisar, se aplasta al pisar). Gira y escala en el plano adelante y alto alrededor de la cadera de detrás, como el perfil
function tauPose(P) { const c = Math.cos(P.rot), s = Math.sin(P.rot);
  return { p: (q) => { const x1 = (q[1] + 14) * P.sx, y1 = (-q[2] + 11) * P.sy, x3 = x1 * c - y1 * s, y3 = x1 * s + y1 * c; return [q[0], x3 - 14, -(y3 - 11)]; },
    n: (n) => { const x = n[1], y = -n[2]; return [n[0], x * c - y * s, -(x * s + y * c)]; } }; }
// El tono de una cara según mire a la luz, que viene de arriba a la izquierda de la pantalla
function tauLuz(n, Vw) { const nx = n[0] * Vw.co + n[1] * Vw.si, nz = -n[0] * Vw.si + n[1] * Vw.co; return 0.5 + 0.5 * n[2] - 0.22 * nx + 0.05 * nz; }
function tauNorV(n, Vw) { let nx = (n[0] * Vw.co + n[1] * Vw.si) * 0.78, ny = n[2] * 0.78; const l = Math.hypot(nx, ny); if (l > 0.85) { nx *= 0.85 / l; ny *= 0.85 / l; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
  return kitHex((nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255); }
// El cuerno de un lado, en tres ejes. Sale de la coronilla, sube, se echa atrás, baja junto a la mejilla y se enrosca hacia dentro
function tauCuernoPts(s, w) {
  const bz = (p0, p1, p2, p3, u) => { const v = 1 - u; return [v * v * v * p0[0] + 3 * v * v * u * p1[0] + 3 * v * u * u * p2[0] + u * u * u * p3[0], v * v * v * p0[1] + 3 * v * v * u * p1[1] + 3 * v * u * u * p2[1] + u * u * u * p3[1]]; };
  // la espiral no va en un plano. Es una hélice que se abre hacia fuera, como la de un carnero. w elige cómo se abre según la vista (licencia de dibujo, cada vista se ve sola).
  // De frente y de espaldas (w 1) la espiral entera se abre hacia fuera y se ve su vuelta. De lado y de tres cuartos (w 0) el arco de arriba va pegado a la cabeza y solo
  // se abre la vuelta de abajo, así el cuerno de lejos no queda de canto como una chimenea
  const la0 = (d, u) => 4.4 + 3.9 * tauSuave(u / 0.45) + 4.6 * tauSuave((u - 0.35) / 0.4) - 2.2 * Math.max(0, (u - 0.8) / 0.2), la1 = (d, u) => 4.4 + (23 - d) * 0.42 + 5.2 * Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5);
  const out = [], la = (d, u) => la0(d, u) * (1 - w) + la1(d, u) * w, dd = (d) => 23 + (d - 23) * (0.9 - 0.04 * w);
  const segs = [[[23, 36], [21, 47], [9, 47], [8, 37]], [[8, 37], [7, 29], [13, 25.5], [18, 27.5]], [[18, 27.5], [21, 29.5], [21, 32], [18.5, 33]]];
  const N = [9, 7, 4], tot = 20; let k = 0;
  segs.forEach((S, j) => { for (let i = j ? 1 : 0; i <= N[j]; i++) { const q = bz(S[0], S[1], S[2], S[3], i / N[j]); out.push([s * la(q[0], k / tot), dd(q[0]), q[1]]); k++; } });
  return out;
}
const TAU_CUE = {}, tauCuerno3 = (s, Vw) => { const w = Math.round(tauCl((Math.abs(Vw.co) - 0.8) / 0.15, 0, 1) * 10) / 10, k = s + '_' + w; return TAU_CUE[k] || (TAU_CUE[k] = tauCuernoPts(s, w)); };
// Dónde caen las ventanas del pecho en cada vista y cuánto se ven, para la luz que pinta la sala. Texeles desde el pie, sin espejo
const TAU_VV = {};
function tauVentVista(V) { if (TAU_VV[V]) return TAU_VV[V]; const Vw = tauVista(V), out = [];
  for (const s of [-1, 1]) { const q = tauSup(TAU_VENT3[0], TAU_VENT3[1], s), n = tauNorS(q), ve = Math.max(0, Math.min(1, (Vw.cam(n) - 0.05) * 1.6)); if (ve > 0) { const p = Vw.p(q[0], q[1], q[2]); out.push({ x: p[0], y: p[1], ve }); } }
  return (TAU_VV[V] = out); }

// El cuerpo entero en una vista. Mismos colores, mismas placas, mismas juntas y mismos estados que tauCuerpo
function tauCuerpoV(c, P, canal, vacia) {
  const R = TAU.R, L = TAU.L, V = TAU_V, pase = P.pase || 'color', em = pase === 'emis', nr = pase === 'nor', t = P.t, Vw = tauVista(P.vista), Po = tauPose(P);
  const roca = (col) => em ? '#000000' : col, lava = (col) => em ? '#ffffff' : nr ? TAU_PLANA : col;
  const brillo = (k) => tauMez(tauMez(L[1], L[3], P.glow), L[4], P.hot * 0.7 * k);
  const tinte = (col) => { let q = col; if (P.molten > 0) q = tauMez(q, P.molten > 0.6 ? L[3] : L[2], Math.min(1, P.molten * 1.15)); if (P.flash > 0) q = tauMez(q, '#ffe6a8', 0.45 * P.flash); return q; };
  const wcol = (col) => P.w > 0 ? tauMez(col, BIBLIA.debil, 0.55 * P.w) : col;
  const tono = (n) => { const l = tauLuz(n, Vw); return l > 0.62 ? R[3] : l > 0.3 ? R[2] : R[1]; };
  const tm = P.tiemb ? Math.round(Math.sin(t * 61) * P.tiemb) : 0;
  const pr = (q) => Vw.p(q[0], q[1], q[2]), P3 = (q) => pr(Po.p(q)), N3 = (n) => tauUni(Po.n(n));
  const B = P.burst, cs = P3([0, TAU_C3[0], TAU_C3[1]]);
  // al reventar cada trozo sale volando desde el centro, como en el perfil
  const vuela = (cx, cy, i) => { if (!B) return [0, 0, 0, 1]; const dx = cx - cs[0], dy = cy - cs[1], l = Math.hypot(dx, dy) || 1, r = 4 + (i % 3) * 2;
    return [dx / l * (r + 20 * B), dy / l * (r + 14 * B) + 30 * B * B - 4 * B, (i % 2 ? 1 : -1) * (0.6 + 0.3 * (i % 3)) * B, Math.max(0.15, 1 - 0.7 * B)]; };
  const mueve = (pts, cx, cy, W) => { if (!B) return pts; const [dx, dy, gi, es] = W, cg = Math.cos(gi), sg = Math.sin(gi); return pts.map(p => { const x = (p[0] - cx) * es, y = (p[1] - cy) * es; return [cx + dx + x * cg - y * sg, cy + dy + x * sg + y * cg, p[2]]; }); };
  const poli = (pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  // el canto de la luz arriba a la izquierda y la sombra abajo a la derecha, dentro de la cara ya recortada
  const cantos = (pts, base, luz) => { for (let j = 0; j < pts.length; j++) { const a = pts[j], b = pts[(j + 1) % pts.length], nx = b[1] - a[1], ny = -(b[0] - a[0]), f = (-nx - ny) / (Math.hypot(nx, ny) || 1);
    c.strokeStyle = tinte(f > 0.35 ? (luz > 0.5 ? R[4] : R[3]) : f < -0.4 ? R[0] : base); c.lineWidth = 2; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } };
  // una cara de roca. n su normal ya puesta en pose. claro sube un tono (la frente)
  const cara = (pts, n, claro) => { let base = tono(n); if (claro) base = base === R[1] ? R[2] : R[3]; const l = tauLuz(n, Vw) + (claro ? 0.3 : 0);      // claro, la frente de golpear, siempre un tono más
    c.save(); poli(pts); c.fillStyle = nr ? tauNorV(n, Vw) : roca(tinte(base)); c.fill(); if (!nr && !em) { c.clip(); cantos(pts, base, l); } c.restore(); };
  c.save(); c.translate(P.ox + tm, P.oy);
  const piezas = [];
  // ---------- el cuerpo ----------
  piezas.push({ z: cs[2], f: () => {
    // la lava de debajo. La bola entera, que asoma por las juntas
    if (!B) { c.fillStyle = lava(tauMez(L[0], L[1], P.glow)); c.strokeStyle = c.fillStyle; c.lineWidth = 0.8; const NT = 30, NF = 8;
      for (let i = 0; i < NT; i++) for (let j = 0; j < NF; j++) { const q = []; for (const [ii, jj] of [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]]) { const th = ii / NT * 6.2832, f = -Math.PI / 2 + jj / NF * Math.PI, r = tauR(th) - 0.4;
          q.push(P3([TAU_RA * Math.sin(f) * 0.97, TAU_C3[0] + r * Math.cos(th) * Math.cos(f), TAU_C3[1] + r * Math.sin(th) * Math.cos(f)])); }
        c.beginPath(); c.moveTo(q[0][0], q[0][1]); for (let k = 1; k < 4; k++) c.lineTo(q[k][0], q[k][1]); c.closePath(); c.fill(); c.stroke(); } }      // cada trozo por su cuenta, así los de delante y los de detrás no se anulan
    // las placas de los dos costados y las púas del lomo, de atrás adelante
    const lista = [];
    for (const s of [-1, 1]) TAU_PLACAS.forEach((pl, i) => {
      const pts0 = pl.map(k => [V[k][0], -V[k][1]]), [cx, cy] = tauCentro(pts0), q0 = tauSup(cx, cy, s), n = N3(tauNorS(q0)), dot = Vw.cam(n); if (dot < (B ? 0.02 : -0.35)) return;      // al reventar solo vuelan las que se ven
      const pts = []; for (let j = 0; j < pts0.length; j++) { const a = pts0[j], b = pts0[(j + 1) % pts0.length]; for (let k = 0; k < 3; k++) { const u = k / 3; pts.push(P3(tauSup(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, s))); } }
      const pc = P3(q0); lista.push({ z: pc[2] + (dot < 0 ? -100 : 0), k: 'placa', pts, pc, n, i: i + (s > 0 ? 8 : 0) }); });
    TAU_PUAS.forEach(([pl, b1, pk, b2], i) => { const bm = [(b1[0] + b2[0]) / 2, -(b1[1] + b2[1]) / 2], q = [0, bm[0], bm[1]], pz = P3(q)[2]; lista.push({ z: pz + 0.5, k: 'pua', i, pl, b1, pk, b2, bm }); });
    lista.sort((a, b) => a.z - b.z);
    for (const it of lista) {
      if (it.k === 'placa') { const W = vuela(it.pc[0], it.pc[1], it.i); let pts = it.pts; if (!B) pts = pts.map(p => { const ex = p[0] - it.pc[0], ey = p[1] - it.pc[1], l = Math.hypot(ex, ey) || 1; return [p[0] - ex / l * 0.55, p[1] - ey / l * 0.55]; });      // un poco más pequeñas, así la junta respira
        pts = mueve(pts, it.pc[0], it.pc[1], W); cara(pts, it.n, false);
        if (!nr && !em && tauLuz(it.n, Vw) > 0.55) { c.fillStyle = tinte(R[4]); c.fillRect(Math.round(it.pc[0] - 3 + W[0]), Math.round(it.pc[1] - 3 + W[1]), 2, 1); } continue; }
      // una púa es un cono de corteza. De frente y de espaldas sigue siendo un pincho y no un palo
      const base = [[0, it.b1[0], -it.b1[1]], [0, it.b2[0], -it.b2[1]], [-2.6, it.bm[0], it.bm[1] - 0.6], [2.6, it.bm[0], it.bm[1] - 0.6]].map(P3), pk = P3([0, it.pk[0], -it.pk[1]]);
      const pc = P3([0, it.bm[0], it.bm[1]]), W = vuela(pc[0], pc[1], it.pl); let hull = tauEnvoltura(base.concat([pk])); hull = mueve(hull, pc[0], pc[1], W);
      c.fillStyle = nr ? tauNorV(tauUni([0, it.pk[0] - it.bm[0], -it.pk[1] - it.bm[1]]), Vw) : roca(tinte(R[2])); poli(hull); c.fill();
      if (!nr && !em) { const izq = base.reduce((a, b) => b[0] < a[0] ? b : a), lit = mueve([izq, pk, [(izq[0] + pk[0]) / 2 + 1, (izq[1] + pk[1]) / 2 + 1]], pc[0], pc[1], W); c.fillStyle = tinte(R[4]); poli(lit); c.fill(); } }
    // las juntas encendidas, por la superficie. Solo el trozo que da a la cámara
    const raya = (pts2, s, w, col, cuenta) => { let pen = false; c.beginPath(); for (const p of pts2) { const q = tauSup(p[0], p[1], s), n = N3(tauNorS(q)), ok = Vw.cam(n) > (cuenta || 0.02), sp = P3(q); if (!ok) { pen = false; continue; } pen ? c.lineTo(sp[0], sp[1]) : c.moveTo(sp[0], sp[1]); pen = true; } c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
    const tramo = (a, b, f, n) => { const out = []; for (let j = 0; j <= n; j++) { const u = f * j / n; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } return out; };
    if (!B) for (const s of [-1, 1]) {
      for (const [a, b, th] of TAU_JUNTAS) { const f = tauCl((P.k - th) / 0.12, 0, 1); if (f <= 0) continue; const pa = [V[a][0], -V[a][1]], pb = [V[b][0], -V[b][1]], pts2 = tramo(pa, pb, f, 7);
        raya(pts2, s, Math.max(P.grueso, P.glow > 0.6 ? 2 : 1.4), lava(wcol(tinte(brillo(1)))));
        if (P.glow > 0.7 && !nr) raya(pts2, s, 0.8, lava(tinte(L[4]))); }
      for (const [pl, pts, th] of TAU_GRIETAS) { const f = tauCl((P.k - th) / 0.15, 0, 1); if (!f) continue; const n2 = Math.max(2, Math.ceil(pts.length * f)), qq = []; for (let j = 0; j < n2 - 1; j++) qq.push(...tramo([pts[j][0], -pts[j][1]], [pts[j + 1][0], -pts[j + 1][1]], 1, 3).slice(j ? 1 : 0));
        raya(qq, s, Math.max(1, P.grueso * 0.75), lava(wcol(tinte(brillo(0.6))))); } }
    // la costura del lomo, de la grupa a la cruz. Se ve de espaldas y por arriba
    if (!B) for (const [a, b, th] of TAU_LOMO) { const f = tauCl((P.k - th) / 0.12, 0, 1); if (f <= 0) continue; const pts2 = tramo([V[a][0], -V[a][1]], [V[b][0], -V[b][1]], f, 6); let pen = false; c.beginPath();
      for (const p of pts2) { const q = [0, p[0], p[1]], n = N3(tauNorS(q)), sp = P3(q); if (Vw.cam(n) < 0.3) { pen = false; continue; } pen ? c.lineTo(sp[0], sp[1]) : c.moveTo(sp[0], sp[1]); pen = true; }
      c.strokeStyle = lava(wcol(tinte(brillo(1)))); c.lineWidth = Math.max(P.grueso, 1.4); c.stroke(); }
    // las ventanas del pecho. Se abren con las grietas y dejan ver lo que lleva dentro
    if (B < 0.25) for (const s of [-1, 1]) { const q = tauSup(TAU_VENT3[0], TAU_VENT3[1], s), n0 = tauNorS(q), n = N3(n0), dot = Vw.cam(n); if (dot < 0.06) continue;
      const ab = tauCl((P.k - 0.02) / 0.6, 0, 1), w = 2 + 7 * ab + (B ? 6 * B : 0), h = 2 + 5.5 * ab + (B ? 6 * B : 0), cen = P3(q);
      let t1 = [-n0[0] * n0[2], -n0[1] * n0[2], 1 - n0[2] * n0[2]]; t1 = tauUni(t1); let t2 = [n0[1] * t1[2] - n0[2] * t1[1], n0[2] * t1[0] - n0[0] * t1[2], n0[0] * t1[1] - n0[1] * t1[0]]; if (t2[1] < 0) t2 = t2.map(v => -v);
      const al = 0.35, E1 = [0, 1, 2].map(j => t2[j] * Math.cos(al) + t1[j] * Math.sin(al)), E2 = [0, 1, 2].map(j => -t2[j] * Math.sin(al) + t1[j] * Math.cos(al)), pv = (e) => { const r = Po.n(e); return Vw.v(r[0], r[1], r[2]); };
      const U = pv(E1), Vv = pv(E2), elip = (rx, ry) => { c.beginPath(); for (let j = 0; j < 18; j++) { const a = j / 18 * 6.2832, x = cen[0] + U[0] * Math.cos(a) * rx + Vv[0] * Math.sin(a) * ry, y = cen[1] + U[1] * Math.cos(a) * rx + Vv[1] * Math.sin(a) * ry; j ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); };
      const lo = (lx, ly) => [cen[0] + U[0] * lx - Vv[0] * ly, cen[1] + U[1] * lx - Vv[1] * ly];
      c.save(); elip(w / 2 + 0.7, h / 2 + 0.7); c.fillStyle = lava(wcol(tinte(L[1]))); c.fill();
      elip(w / 2, h / 2); c.fillStyle = lava(wcol(tinte(tauMez(L[2], L[3], P.glow)))); c.fill(); c.clip();
      if (!vacia && !em && !nr && ab > 0.05) { const C = TAU.cont;
        if (canal === 'h') { for (let j = 0; j < 3; j++) { const a = t * 3.2 + j * 2.094, r = 1 + 1.6 * ab, p = lo(Math.cos(a) * r * 1.3, Math.sin(a) * r); c.fillStyle = C.pi; c.fillRect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2); }
          if (Math.floor(t * 9) % 3) { const p = lo(Math.sin(t * 7.1) * 2, Math.cos(t * 5.3) * 1.5); c.fillStyle = C.g; c.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1); } }
        else { const col = canal === 'e' ? C.e : C.mu, by = Math.round(Math.sin(t * 4) * 0.8); c.fillStyle = tauMez(col, '#05081c', 0.25); c.fillRect(Math.round(cen[0]) - 2, Math.round(cen[1]) - 2 + by, 4, 4); c.fillStyle = col; c.fillRect(Math.round(cen[0]) - 1, Math.round(cen[1]) - 1 + by, 3, 3); c.fillStyle = '#ffffff'; c.fillRect(Math.round(cen[0]), Math.round(cen[1]) - 1 + by, 1, 1); } }
      c.fillStyle = lava('#ffffff'); c.fillRect(Math.round(cen[0]) - (dot > 0.45 ? 1 : 0), Math.round(cen[1]), dot > 0.45 ? 2 : 1, 1); c.restore(); }      // el núcleo puntual del leptón, blanco
  } });
  // ---------- la cola, un muñón de roca con la punta al rojo. Se ve de espaldas ----------
  { const q0 = [0, -27, 31], q1 = [0, -32.5, 27.5], z = P3(q0)[2]; piezas.push({ z, f: () => { const a = P3(q0), b = P3(q1), W = vuela(a[0], a[1], 5), [p, q] = mueve([a, b], a[0], a[1], W);
    c.lineCap = 'round'; c.strokeStyle = nr ? tauNorV([0, -0.6, 0.5], Vw) : roca(tinte(R[1])); c.lineWidth = 4.4; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
    if (!nr) { c.strokeStyle = roca(tinte(R[3])); c.lineWidth = 1.6; c.beginPath(); c.moveTo(p[0] - 0.8, p[1] - 0.8); c.lineTo(q[0] - 0.8, q[1] - 0.8); c.stroke(); }
    if (!B && P.k > 0.3) { c.fillStyle = lava(wcol(tinte(brillo(0.7)))); c.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 2, 2); } c.lineCap = 'butt'; } }); }
  // ---------- la cabeza, la frente y los cuernos ----------
  const hy = P.cabeza, HC = (q) => P3([q[0], q[1], q[2] - hy]), hc = HC([0, 27, 25]), WH = vuela(hc[0], hc[1], 9), WHg = [WH[0], WH[1], WH[2] * 0.8, WH[3]];
  const HM = (pts) => mueve(pts, hc[0], hc[1], WHg);
  const HU = ['#2a201e', '#5e514c', '#8c7b70', '#b8a594'];
  // un bloque extruido a los dos lados. pts el perfil (d, h), w el medio ancho de cada punto, cen el centro del perfil
  const bloque = (pts, w, cen, claro) => { const caras = [], n = pts.length;
    for (const s of [-1, 1]) { const nn = N3(tauUni([s, 0.12, 0.06])); caras.push({ q: pts.map((p, i) => [s * w[i], p[0], p[1]]), n: nn, tapa: s }); }
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], ed = b[0] - a[0], eh = b[1] - a[1]; let nd = eh, nh = -ed; const mx = (a[0] + b[0]) / 2 - cen[0], my = (a[1] + b[1]) / 2 - cen[1]; if (nd * mx + nh * my < 0) { nd = -nd; nh = -nh; }
      const wa = w[i], wb = w[(i + 1) % n]; caras.push({ q: [[-wa, a[0], a[1]], [-wb, b[0], b[1]], [wb, b[0], b[1]], [wa, a[0], a[1]]], n: N3(tauUni([0, nd, nh])) }); }
    return caras.filter(f => Vw.cam(f.n) > 0.01).map(f => ({ ...f, claro, pts: HM(f.q.map(HC)) })); };
  const CAB = TAU_CABEZA.map(p => [p[0], -p[1]]), FRE = TAU_FRENTE.map(p => [p[0], -p[1]]);
  const cabeza = () => {
    for (const f of bloque(CAB, TAU_CAB_W, [27, 25], false)) { cara(f.pts, f.n, false);
      if (f.tapa && !nr && !em) { const s = f.tapa, wAt = (h) => s * (h > 30 ? 6.4 : h > 20 ? 5.4 : 4.2), dec = (pp, col) => { c.fillStyle = tinte(col); poli(HM(pp.map(p => HC([wAt(p[1]), p[0], p[1]])))); c.fill(); };
        dec([[15, 18], [22, 11], [33, 12], [36, 16], [26, 17]], R[1]); dec([[16, 36], [25, 37], [28, 33], [18, 32]], R[3]);
        if (P.k > 0.4) { const f2 = tauCl((P.k - 0.4) / 0.3, 0, 1), a = HM([HC([wAt(20), 25, 20])])[0], b = HM([HC([wAt(17), 25 + 5 * f2, 17 - f2])])[0]; c.strokeStyle = lava(wcol(tinte(brillo(0.8)))); c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } } }
    // los ojos rojos. Van en la esquina de la mejilla y la frente, así se ven de frente y de lado. Expresión por estado
    for (const s of [-1, 1]) { const n = N3(tauUni([s * 0.72, 0.68, 0.1])), dot = Vw.cam(n); if (dot < 0.12) continue; const q = HM([HC([s * 5.2, 33.5, 27.5])])[0], w = dot > 0.62 ? 3 : 2, x = Math.round(q[0] - w / 2), y = Math.round(q[1] - 1), o = P.ojo;
      const ceja = o === 'enfado' ? 1 : o === 'sorpresa' ? -1 : 0, izq = Math.abs(Vw.si) > 0.5 ? Vw.si * Vw.co >= 0 : q[0] > hc[0];      // la ceja baja hacia dentro (hacia la frente) al enfadarse. izq dice si lo de dentro queda a la izquierda
      const hw2 = Math.ceil((w + 2) / 2), cI = ceja, cF = 0; c.fillStyle = roca(tinte(R[0])); c.fillRect(x - 1, y - 3 + (izq ? cI : cF), hw2, 1 + (izq ? Math.max(0, cI) : 0)); c.fillRect(x - 1 + hw2, y - 3 + (izq ? cF : cI), w + 2 - hw2, 1 + (izq ? 0 : Math.max(0, cI)));
      const cerrado = o === 'muere' || o === 'cierra', semi = o === 'mareo' || o === 'duele';
      c.fillStyle = em ? (cerrado ? '#000000' : '#ffffff') : nr ? TAU_PLANA : TAU.ojo[0]; c.fillRect(x - 1, y - 1, w + 2, 4);
      if (cerrado) { c.fillStyle = em ? '#000000' : nr ? TAU_PLANA : TAU.ojo[1]; c.fillRect(x, y + 1, w, 1); continue; }
      const hh = semi ? 1 : 2; c.fillStyle = em ? '#ffffff' : nr ? TAU_PLANA : TAU.ojo[1]; c.fillRect(x, y + (2 - hh), w, hh);
      if (!semi) { c.fillStyle = em ? '#ffffff' : nr ? TAU_PLANA : TAU.ojo[2]; c.fillRect(x + (Math.abs(Vw.si) > 0.5 ? (Vw.si * Vw.co >= 0 ? w - 1 : 0) : (izq ? 0 : w - 1)) - (o === 'mareo' ? Math.round(1 + Math.sin(t * 12)) : 0), y, 1, 1); } }
  };
  const frente = () => { for (const f of bloque(FRE, FRE.map(() => TAU_FRE_W), [37, 24], true)) cara(f.pts, f.n, true);
    // la nariz humea lava, dos ollares de frente y uno de lado
    const nn = N3([0, 1, 0]); if (Vw.cam(nn) > -0.2) for (const s of [-1, 1]) { const q = HM([HC([s * 1.6, 39.6, 16.5])])[0], n2 = N3(tauUni([s * 0.5, 0.85, 0])); if (Vw.cam(n2) < 0) continue; c.fillStyle = lava(tinte(brillo(0.5))); c.fillRect(Math.round(q[0]) - (Vw.co > 0.8 ? 0 : 1), Math.round(q[1]), Vw.co > 0.8 ? 1 : 2, 1); }
    // el brillo de la frente lisa de tanto golpear
    if (!nr && !em) { const a = HM([HC([-1.5, 38.6, 31]), HC([-1.5, 41.2, 24]), HC([1.5, 41.2, 24])]); c.strokeStyle = tinte(R[4]); c.lineWidth = 1.4; c.beginPath(); c.moveTo(a[0][0] - 0.5, a[0][1]); c.lineTo(a[1][0] - 0.5, a[1][1]); c.stroke(); } };
  const cuerno = (s) => () => { const pts = HM(tauCuerno3(s, Vw).map(HC)); c.lineCap = 'round'; c.lineJoin = 'round';
    for (const [w, col, nn] of [[8, HU[0], [s * 0.4, 0.2, 0.1]], [6.2, HU[1], [s * 0.4, 0.2, 0.6]], [3.6, HU[2], [s * 0.3, 0.1, 0.9]]]) { c.strokeStyle = nr ? tauNorV(tauUni(nn), Vw) : roca(tinte(col)); c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); }
    if (!nr && !em) { c.strokeStyle = tinte(HU[3]); c.lineWidth = 1.2; c.beginPath(); for (let i = 2; i <= 9; i++) { const p = pts[i]; i > 2 ? c.lineTo(p[0] - 0.9, p[1] - 1.1) : c.moveTo(p[0] - 0.9, p[1] - 1.1); } c.stroke();      // el brillo del lomo del cuerno
      c.strokeStyle = tinte(HU[0]); c.lineWidth = 1; for (const i of [3, 6, 9, 12, 15]) { const a = pts[i - 1], b = pts[i + 1], p = pts[i], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l * 2.6, ny = tx / l * 2.6; c.beginPath(); c.moveTo(p[0] - nx, p[1] - ny); c.lineTo(p[0] + nx, p[1] + ny); c.stroke(); } }      // los anillos del cuerno
    if (P.k > 0.4) { const f = tauCl((P.k - 0.4) / 0.3, 0, 1), a = pts[0], b = pts[Math.max(1, Math.round(3 * f))]; c.strokeStyle = lava(wcol(tinte(brillo(0.8)))); c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0] + (a[0] - b[0]) * 0.3, b[1] + (a[1] - b[1]) * 0.3); c.stroke(); }
    c.lineCap = 'butt'; c.lineJoin = 'miter'; };
  piezas.push({ z: hc[2], f: cabeza });
  piezas.push({ z: HC([0, 37, 24])[2] + (Vw.co > 0 ? 0.5 : -0.5), f: frente });
  for (const s of [-1, 1]) piezas.push({ z: HC([s * 4.6, 23, 36])[2], f: cuerno(s) });
  // ---------- las patas. Las de detrás no giran con el cuerpo, las de delante sí ----------
  const PATAS = [[1, -16.5, 13, 0, false], [-1, -16.5, 13, 1, false], [1, 9.5, 14, 2, true], [-1, 9.5, 14, 3, true]];
  for (const [s, d, h, i, gira] of PATAS) { const hip = [s * 7.5, d, h], H3 = gira ? P3(hip) : pr(hip);
    piezas.push({ z: H3[2] - 0.2, f: () => { if (B >= 0.4) return; const osc = H3[2] < cs[2] - 1, lift = P.lift[i], dxl = P.dxl[i], foot0 = gira ? Po.p([s * 7.5, d + dxl, lift]) : [s * 7.5, d + dxl, lift], F3 = pr(foot0);
      const hw = Math.round(5 * Math.abs(Vw.si) + 3.8 * Math.abs(Vw.co)), x = H3[0], yTop = H3[1], fx = F3[0], y1 = F3[1] + (osc ? -0.5 : 0.5), toe = Math.round(Vw.si * 1.4);
      const col = (v, lado) => pase === 'emis' ? '#000000' : pase === 'nor' ? tauNorV(tauUni([lado * 0.6 * Vw.co, lado * 0.6 * Vw.si, 0.2]), Vw) : v;
      c.fillStyle = col(osc ? R[1] : R[2], 1); poli([[x - hw, yTop], [x + hw, yTop], [fx + hw - 1, y1 - 4], [fx + hw + toe, y1], [fx - hw + Math.min(0, toe), y1], [fx - hw + 1, y1 - 4]]); c.fill();
      c.fillStyle = col(osc ? R[2] : R[3], -1); poli([[x - hw, yTop], [x - hw * 0.2, yTop], [fx - hw * 0.2, y1 - 4], [fx - hw + 1, y1 - 4]]); c.fill();      // el lado de la luz
      c.fillStyle = col(osc ? R[0] : R[1], 0); c.fillRect(Math.round(fx - hw + Math.min(0, toe)), Math.round(y1 - 2), 2 * hw + 1 + Math.abs(toe), 2);      // la pezuña
      if (!osc && pase !== 'nor') { c.fillStyle = col(R[4], 0); c.fillRect(Math.round(x - hw + 2 + (fx - x) * 0.5), Math.round(yTop + 2), 1, 3); }
      if (!osc && P.k > 0.6) { const f = tauCl((P.k - 0.6) / 0.25, 0, 1); c.strokeStyle = pase === 'emis' ? '#ffffff' : pase === 'nor' ? TAU_PLANA : tauMez(L[1], L[3], P.glow); c.lineWidth = 1; c.beginPath(); c.moveTo(x + 1, yTop + 2); c.lineTo(x + 1 + (fx - x) * 0.3, yTop + 2 + (y1 - yTop - 5) * f); c.stroke(); } } }); }
  piezas.sort((a, b) => a.z - b.z); for (const p of piezas) p.f();
  // trozos que saltan al pisar, desde las pezuñas de delante
  if (P.debris > 0 && P.debris < 1 && !nr) { const o = P3([0, 13, 0]); for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.45, v = 10 + (i % 3) * 5, d = P.debris, x = o[0] + Math.cos(a) * v * d * 1.6, y = o[1] + 1 - Math.sin(-a) * v * d * 2 + 26 * d * d;
    c.fillStyle = em ? (i % 2 ? '#ffffff' : '#000000') : i % 2 ? L[2] : R[3]; c.fillRect(Math.round(x), Math.round(y), i % 3 ? 2 : 3, 2); } }
  c.restore();
}
// La envoltura convexa de unos puntos de la pantalla (para las púas)
function tauEnvoltura(P) { const p = P.map(q => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (p.length < 3) return p; const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = []; for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1)); }
// Los cuadros de la sala en cinco vistas. Por vista quieto 1, andar 8 en cada uno de los tres grados de grietas (m, n y o),
// aviso del pisotón 4, pisotón 6, cortado 3, la W 4, ruptura 4 y reventón 6. El golpe es por código (tinte y aplastado de m9Spr).
// La ventana va vacía en los cuadros. Lo de dentro lo pinta la sala con la luz del canal (tauVentVista).
const TAU_VISTAS = { pre: 'tau', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 1, m: 8, n: 8, o: 8, v: 4, a: 6, c: 3, t: 4, r: 4, x: 6 },
  hornea(v, st, i) { const X = (o) => ({ extra: Object.assign({ vacia: true, canal: 'h', grueso: 2 }, o) });
    if (st === 'q') return { e: 'pose', te: 0.3, extra: X({ k: 0.08 }) };
    if (st === 'm' || st === 'n' || st === 'o') return { e: 'avanza', te: i * 0.92 / 8, extra: X({ glow: 0.72, k: { m: 0.18, n: 0.55, o: 0.9 }[st] }) };
    if (st === 'v') return { e: 'avisa', te: (i + 0.5) / 4 * 0.8, extra: X({}) };
    if (st === 'a') return { e: 'ataca', te: 0.9 * (0.16 + i * 0.84 / 6), extra: X({}) };
    if (st === 'c') return { e: 'cortado', te: i * 0.7 / 3, extra: X({}) };
    if (st === 't') return { e: 'transforma', te: (i + 0.5) / 4, extra: X({}) };
    if (st === 'r') return { e: 'transforma', te: (i + 0.5) / 4, extra: X({ w: 0 }) };
    if (st === 'x') return { e: 'muere', te: (i + 0.5) / 6 * 1.4 * 0.85, extra: X({}) };
    return null; } };
// Lo que llama el kit. Pinta en un lienzo aparte para poder ondular las filas cuando una fuerza lo atraviesa
function tauPinta(c, e, te, caja, o) {
  const P = tauParams(e, te, o.u, o), X = o.extra || {}; P.pase = X.pase || 'color'; const canal = tauCanalVit(o);
  if (o.vista !== undefined) P.vista = o.vista; const tauCuerpo = P.vista !== undefined ? tauCuerpoV : tauCuerpoPerfil;      // con o.vista, las vistas de la sala. Sin ella, la ficha de siempre
  if (!P.ripple) { tauCuerpo(c, P, canal, X.vacia); return; }
  const T = c.getTransform(), W = c.canvas.width, H = c.canvas.height, tmp = typeof document !== 'undefined' ? (TAU.tmp = TAU.tmp || document.createElement('canvas')) : null; if (!tmp) { tauCuerpo(c, P, canal, X.vacia); return; }
  tmp.width = W; tmp.height = H; const q = tmp.getContext('2d'); q.setTransform(T); q.imageSmoothingEnabled = false; tauCuerpo(q, P, canal, X.vacia);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H; y++) { const dx = Math.round(Math.sin(y * 0.45 - P.t * 32) * P.ripple); c.drawImage(tmp, 0, y, W, 1, dx, y, W, 1); } c.restore();
}

// ===================== la ficha =====================
const TAU_FICHA = { familia: 'leptones', papel: 'normal', nivel: 1,      /* sale ya en el nivel 1, cuando la W cambia un neutrino */
  n: 'Tauon Ram', real: 'Tau lepton', simbolo: 'τ⁻',
  carga: -1, masaMeV: 1776.93, vidaS: 2.903e-13, quarks: [], sabor: null, lepton: 'tau',
  clase: 'mediano', anti: false, gemelo: null, monstruo: 'tau', vistas: TAU_VISTAS,
  vitrina: {
    pinta: tauPinta,
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 0.7, avanza: 2.76, avisa: 0.8, ataca: 0.9, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1, muere: 1.4, pose: 2.4 },
  },
  pruebas: {
    foton: { efecto: 'normal', linea: 'Normal damage. It has electric charge, so the Photon can hit it.' },
    gluon: { efecto: 'atraviesa', linea: 'It passes through. The gluon acts only on quarks, and a tau has none.' },
    w: { efecto: 'transforma', linea: 'The W cracks it open. It decays on the spot.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: TAU_DECAY.map(d => ({ p: d.p, productos: d.productos, rot: d.rot })),
  ficha: {
    lema: 'The heavy cousin of the electron, heavy enough to break into pions.',
    que: 'A heavy cousin of the electron. It weighs almost two protons, enough to break into pions, small particles made of quarks. The electron and the muon are too light to do that.',
    dato: 'Two times in three it ends in particles made of quarks. It always also makes a tau neutrino, which no detector sees.',
    masaComp: '1.9 protons',
    beat: { foton: 'Normal', gluon: 'Immune', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE τ⁻ 04. NIGHT 4. HALL B.',
      vis: 'Two black rams came out of one flash, back to back. Their cracks lit up before they burst.',
      varela: 'Tau. It weighs almost twice a proton and lives less than a trillionth of a second. It is the only lepton heavy enough to break into particles made of quarks, which it does about two times in three.',
      souto: 'The Tauon Ram. Watch the cracks before it bursts. An orange glow inside means a fan of pions. Blue or violet means a single lepton comes out.',
      tu: (st) => (st.medidos || 0) + ' taus measured. ' + (st.decaidos ? 'I watched ' + st.decaidos + ' break on their own. The cracks never lied.' : 'None has broken on its own in front of me yet.'),
      frag: { n: 4, arco: 2, noche: 4, txt: 'Night 4. I searched the archive for any other bump at 2.6 and found run 0001, the first beam, December 2015. Its log has a start time, a signature and nothing else. The signature is Varela\'s.' },
    },
    physics: [
      ['What it is', 'The third and heaviest cousin of the electron, after the muon. It has the same negative charge and, as far as anyone can measure, no size. It weighs almost two protons, 3,477 times an electron.'],
      ['Why it breaks into hadrons', 'It lives 0.29 trillionths of a second. In that time light itself covers less than a tenth of a millimetre. 65 times in 100 it ends in particles made of quarks, 18 in an electron and 17 in a muon. A tau neutrino always carries some of the energy away.'],
    ],
    hall: [
      ['In the hall', 'Taus come in pairs from a Z, back to back. They walk slowly and every step shakes the floor. Get close and one stomps a ring of shock around it.'],
      ['How to fight it', 'The Photon hits it. The Gluon does nothing. Watch the window in its chest. A swarm of lights means a fan of pions, so step out of the cone. One light means an electron or a muon walks out.'],
    ],
    history: { fecha: '1975', quien: 'Martin Perl and his team at SLAC, California', donde: 'SPEAR, Stanford', imagen: 'One electron, one muon and missing energy.',
      txt: ['In 1975 Martin Perl found collisions that left one electron, one muon and nothing else to see. They were pairs of a new lepton. He shared the Nobel Prize in Physics in 1995. Its own neutrino was seen at Fermilab in 2000, the last of the three.'] },
    rigour: {
      real: ['Its mass, its lifetime and the real shares of what it breaks into.', 'Pairs from a Z, back to back. The tau neutrino always carries energy away.'],
      game: ['A real tau lives 0.29 trillionths of a second, not seconds.', 'Run 0001 and its empty log are invented.', 'Real decays give no warning. The cracks that show the products are a game licence.', 'The two taus of a pair share one clock here. Real ones each have their own.', 'A real tau has no rock or lava. The body is drawn for the fight.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), leptons.", 'M. L. Perl et al., Physical Review Letters 35, 1489 (1975).', "Nobel Prize in Physics 1995, Martin L. Perl, nobelprize.org.","DONUT Collaboration, K. Kodama et al., Physics Letters B 504, 218 (2001)."],
};
ente2('tau', TAU_FICHA);
// El antitauón de la pareja. No sale en el bestiario. Sirve para que en la sala lleve el borde de carga positiva, la paleta invertida y las chispas de antimateria
ente2('antitau', {
  oculto: true, familia: 'antimateria', papel: 'normal', nivel: 4, n: 'Antitauon Ram', real: 'Antitau', simbolo: 'τ⁺', carga: 1, masaMeV: 1776.93, vidaS: 2.903e-13, quarks: [], sabor: null, lepton: 'tau',
  clase: 'mediano', anti: true, gemelo: 'tau', monstruo: 'antitau', cuenta: 'tau', hue: [24, 40, 180], vistas: TAU_VISTAS,      
  vitrina: { dur: TAU_FICHA.vitrina.dur },
  pruebas: TAU_FICHA.pruebas,
  decay: TAU_DECAY.map(d => ({ p: d.p, productos: d.productos.map(k => ({ e: 'e+', anu_e: 'nu_e', nu_tau: 'nu', mu: 'mu+', anu_mu: 'nu_mu', 'pi-': 'pi+', 'pi+': 'pi-' })[k] || k), rot: d.rot.replace('τ⁻', 'τ⁺') })),
  tabs: { rigour: { real: ['The antiparticle of the tau.'], game: ['Hidden. It only gives the antitau its colours in the hall.'] } }, fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), leptons."],
});

// ===================== en la sala =====================
// Tipo propio. Ya no es una variante del muon ni usa su dibujo. La tabla de fuerzas es Fotón normal, Gluon nada, W normal
if (typeof m9Tipo === 'function') m9Tipo('tau', { hp: TAU.hp, r: 1.05, vel: TAU.vel, rs: [22, 7], q: 0, alto: 54, vida: TAU.vida, cd: [1.6, 2.6] }, [1, 0, 1]);
if (typeof CARGA !== 'undefined') CARGA.tau = -1;
const tauF = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : 'muon_m0';
// Cuánto se ha roto. Va de 0 al nacer a 1 cuando revienta. Las grietas del cuadro siguen a este número
const tauK = (m) => m.rompe ? 1 : m.reloj0 > 0 && m.reloj > 0 ? tauCl(1 - m.reloj / m.reloj0, 0, 1) : 0.35;
// Las ocho direcciones en la sala. El estado y el número de cuadro de su vista según lo que hace, y el temblor en x. Nombres tau_v<vista>_<estado><i>
function tauCuadro(m) {
  const t = G.t, k = tauK(m);
  if (m.rompe) { const u = clamp((t - m.rompe.t0) / Math.max(0.05, m.rompe.t1 - m.rompe.t0), 0, 1); return [m.rompe.por === 'w' ? 't' : 'r', Math.min(3, Math.floor(u * 4)), Math.round(Math.sin(t * 60) * (1 + 2 * u))]; }
  if (m.est === 'ataca') { const P = TAU.pisa, q = m.q / P.golpe; return m.q < P.golpe ? ['v', Math.min(3, Math.floor(q * 4)), m.q > 0.4 ? Math.round(Math.sin(t * 50)) : 0] : ['a', Math.min(5, Math.floor((m.q - P.golpe) / (1 - P.golpe) * 6)), 0]; }
  if (m.tCorte && t - m.tCorte < 0.7) return ['c', Math.min(2, Math.floor((t - m.tCorte) / 0.7 * 3)), 0];
  return [k < 0.34 ? 'm' : k < 0.67 ? 'n' : 'o', Math.floor(((m.dist || 0) / 0.38 + (m.fase || 0) * 8)) % 8, 0];      /* el golpe va por código, tinte y aplastado de m9Spr */
}
// Hacia dónde mira. Te mira siempre mientras anda (va a por ti y recula de cara, así enseña las ventanas del pecho). Al alzarse para pisar te busca
// y después no se gira hasta caer. Al romperse mira hacia donde revienta, así la pareja del Z queda espalda con espalda en cualquier dirección
function tauRumbo(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90;
  if (m.rompe) return dirElige(m, { dx: Math.cos(m.rompe.ang), dy: Math.sin(m.rompe.ang), ya: true, hist: 4 });
  if (m.est === 'ataca') return m.q < TAU.pisa.golpe * 0.35 ? dirElige(m, { mira: G.J, ya: true, hist: 6 }) : (m.d8 ? m.d8.g : dirElige(m, { mira: G.J }));
  if (m.tCorte && G.t - m.tCorte < 0.7) return m.d8 ? m.d8.g : 90;
  return dirElige(m, { mira: G.J });
}
// El paso de delante en el mundo según su rumbo, para las chispas de las pisadas y la grieta del pisotón
function tauDelante(m) { const g = m.d8 ? m.d8.g : (m.esp ? 270 : 90), r = g * Math.PI / 180; return [Math.sin(r), Math.cos(r)]; }
// Empieza la ruptura. dur es el aviso que queda. El cono de los piones se clava hacia donde mira
function tauRompe(m, por, dur) {
  if (m.rompe || m.muerto) return; if (m.canalI === undefined) m.canalI = tauSortea(azar());      /* dirección de arte. Un tau que se rompe antes de su primer paso */
  const J = G.J, D = TAU_DECAY[m.canalI], t1 = G.t + dur, o = m.par && por === 'vida' ? G.mon.find(q => q.id === m.par && !q.muerto) : null;
  const ang = o ? Math.atan2(m.y - o.y, m.x - o.x) : Math.atan2(J.y - m.y, J.x - m.x);      // la pareja revienta espalda con espalda, cada uno hacia donde volaba. El solo, hacia delante, que es hacia ti
  m.rompe = { t0: G.t, t1, por, ang }; m.est = 'vive'; m.q = 0; m.reloj = Math.max(0.001, dur); SON.carga && SON.carga(dur, m.x, m.y);
  if (D.canal === 'h') m9S().conos.push({ x: m.x, y: m.y, ang, ab: TAU.abanico.ab + (D.pic === 3 ? 0.12 : 0), L: TAU.abanico.L, t0: G.t, t1, col: TAU.CAL, tau: m.id,
    pega: (c) => { const J = G.J, dx = J.x - c.x, dy = J.y - c.y, d = Math.hypot(dx, dy), da = Math.abs(((Math.atan2(dy, dx) - c.ang) % 6.2832 + 9.4248) % 6.2832 - 3.1416); if (d < c.L && da < c.ab) danaJugador(TAU.abanico.dano, c.x, c.y, TAU.CAL, 'tau');
      for (const o of G.mon.slice()) { if (o.muerto || o.est === 'nace' || o.t === 'tau' || TIPOS[o.t].jefe) continue; const ex = o.x - c.x, ey = o.y - c.y, ed = Math.hypot(ex, ey), ea = Math.abs(((Math.atan2(ey, ex) - c.ang) % 6.2832 + 9.4248) % 6.2832 - 3.1416); if (ed < c.L && ea < c.ab) golpeBruto(o, 30, c.x, c.y); } } });
}
// La cáscara revienta. Salen los productos reales del canal que llevaba dentro desde que nació
function tauRevienta(m) {
  const D = TAU_DECAY[m.canalI], por = m.rompe.por, ang = m.rompe.ang, k = clave(m), J = G.J; m.muerto = true;
  if (por === 'dano') { const f = Math.min(3, m.fuerzaMata === undefined ? 0 : m.fuerzaMata); G.bajas[f]++; G.total++; mide(k); evento(f, 'tau'); }
  else if (por === 'vida') { G.decaidos[k] = (G.decaidos[k] || 0) + 1; G.decaen++; }
  else { G.decaidos[k] = (G.decaidos[k] || 0) + 1; }
  SON.decae && SON.decae(m.x, m.y); SON.muerte(true, m.x, m.y); tiembla(3.2); G.parada = Math.max(G.parada, 0.05); G.destello = Math.max(G.destello, 0.22);
  const p = pies(m.x, m.y, 1); chispas(p[0], p[1], 34, TAU.CAL, TAU.NAR, 60, 260, 0, Math.PI, 220, 0.55, 2); chispas(p[0], p[1] + 10, 16, [0.3, 0.27, 0.32], [0.1, 0.08, 0.12], 40, 200, -Math.PI / 2, 1.2, 420, 0.7, 2);
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 10, r1: 90, dur: 0.45, col: TAU.NAR, gr: 3 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 0.9, dur: 0.3, col: TAU.CAL, r: 60, fz: 2.4, lf: 0.9 });
  const anti = !!m.anti, rot = anti ? D.rot.replace('τ⁻', 'τ⁺').replace(/π⁻/g, '#').replace(/π⁺/g, 'π⁻').replace(/#/g, 'π⁺').replace('e⁻ ν̄ₑ', 'e⁺ νₑ').replace('μ⁻ ν̄μ', 'μ⁺ νμ').replace('ντ', 'ν̄τ') : D.rot;
  texto(m.x, m.y + 2.9, rot, D.canal === 'e' ? TAU.CIA : D.canal === 'mu' ? TAU.VIO : TAU.CAL);
  const hijo = (t, an, a) => { const n = engendra(t, clamp(m.x + Math.cos(a) * 1.2, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 1.2, LIM.y0, LIM.y1), null, an); if (n.fantasma) return n; n.deTau = G.t; n.kx = Math.cos(a) * 9; n.ky = Math.sin(a) * 9; n.cd = ent(1.4, 2.4); n.tCambio = G.t; if (por === 'w') { n.deW = G.t; n.wMarca = G.t; n.atur = 1.1 * J.m.atW; } return n; };
  // el neutrino tau siempre se va. Es la flecha de energía que falta
  flecha(m.x, m.y, ang + Math.PI + (azar() - 0.5) * 0.8, null, false);
  if (D.canal === 'e') { const e = hijo('chispa', anti, ang); flecha(m.x, m.y, ang + 2.2, e.fantasma ? null : e, !e.fantasma); }
  else if (D.canal === 'mu') { const u = hijo('muon', anti, ang); flecha(m.x, m.y, ang - 2.2, u.fantasma ? null : u, !u.fantasma); }
  else {      // hadrones. Un pión con carga sale vivo. Lo demás va en el abanico, con los fotones de cada pión neutro
    hijo('pion', !anti, ang + (azar() - 0.5) * 0.5);
    for (let i = 1; i < D.pic; i++) { const a = ang + (i === 1 ? 0.3 : -0.3); m9Bala({ x: m.x, y: m.y, vx: Math.cos(a) * 18, vy: Math.sin(a) * 18, dur: 0.5, r: 0.5, dano: 0, hecho: true, col: TAU.VIO, traza: true, vidaTraza: 2, fuente: 'tau' }); }
    for (let i = 0; i < D.pi0; i++) for (const s of [0, Math.PI]) { const a = ang + (azar() - 0.5) * 1.6 + s * 0.15; m9Gamma(m.x, m.y, s ? a + Math.PI * 0.85 : a, 7, m, 0, 'tau'); }
    if (D.pi0) SON.gamma(m.x, m.y); }
  m12Fin({ t: 'tau', x: m.x, y: m.y, dur: 1.1, ang, esp: m.esp, g: m.d8 ? m.d8.g : (m.esp ? 270 : 90), anti, canal: D.canal });
  // la pareja del Z que se rompe a la vez, espalda con espalda
  const otro = m.par ? G.mon.find(o => o.id === m.par) : null;
  if (otro && otro.rompe && Math.abs(otro.rompe.t1 - m.rompe.t1) < 0.05 && !G.tauEpico) { G.tauEpico = G.t; }
  if (G.tauEpico && G.t - G.tauEpico < 0.05 && !m.epicoDicho) { m.epicoDicho = true; if (otro) otro.epicoDicho = true; texto((m.x + (otro ? otro.x : m.x)) / 2, (m.y + (otro ? otro.y : m.y)) / 2 + 4.2, 'Z⁰ → τ⁺ τ⁻. Back to back', AMAR); tiembla(6); G.destello = Math.max(G.destello, 0.45); SON.hito && SON.hito(); }
  if (G.tauEpico && G.t - G.tauEpico > 0.2) G.tauEpico = 0;
}
// La pareja del Z. Los dos nacen espalda con espalda con el mismo reloj
function tauPareja(sq, c) {
  const a = azar() * 6.283, m1 = sq('tau', false, a), m2 = sq('tau', true, a + Math.PI); if (m1.fantasma || m2.fantasma) return;
  const r = Math.max(2.2, TAU.vida * expo()); m1.reloj = m2.reloj = r; m1.tFin = m2.tFin = G.t + r; m1.par = m2.id; m2.par = m1.id;      // la misma hora de ruptura para los dos, aunque tarden distinto en nacer
  if (epicoLibre('tau')) epicoToma('tau', r + 0.5, () => G.mon.some(o => !o.muerto && (o.id === m1.id || o.id === m2.id)));      /* árbitro común */
  else { const r2 = Math.max(2.2, TAU.vida * expo()); m2.reloj = r2; m2.tFin = G.t + r2; }      // con otro momento en la sala cada uno lleva su reloj y no se rompen a la vez
  if (typeof G !== 'undefined') G.pares++;      // la pareja cuenta como par, como la de par_e y par_p en juego.js
  texto(c.x, c.y + 2.4, 'Z⁰ → τ⁺ τ⁻', TAU.NAR);
}
if (typeof NACE9 !== 'undefined') NACE9.par_tau = tauPareja;
if (typeof M9 !== 'undefined') M9.tau = {
  get frame0() { return tauF('tau_v180_q'); },
  paso(m, dt, d, ux, uy) {
    const t = G.t, T = TIPOS.tau, J = G.J;
    if (m.canalI === undefined) { m.canalI = tauSortea(azar()); m.reloj0 = m.reloj > 0 ? m.reloj : 0; m.hpAnt = m.hp; m.fase = azar(); m.esp = ux < 0; }
    if (m.reloj0 === 0 && m.reloj > 0) m.reloj0 = m.reloj;      // la práctica le da el reloj cuando lo suelta
    m12Radio(m, 'tau', 'Taus. The electron\'s heavy cousin, out of a Z. Check the window in its chest. Lots of lights inside means a fan of pions.', 'varela');
    // la ruptura. Quieto, temblando, y al acabar revienta
    if (m.rompe) { m.x -= m.kx * dt * 0.7; m.y -= m.ky * dt * 0.7; if (t >= m.rompe.t1) tauRevienta(m); return; }
    if (m.reloj > 0) { m.reloj = m.tFin ? m.tFin - t : m.reloj - dt; if (m.reloj <= TAU.tel) { tauRompe(m, 'vida', Math.max(0.05, m.reloj)); return; } }
    // las ondas del pisotón
    if (m.onda) { const O = m.onda, u = (t - O.t0) / 0.42, r = O.r0 + (O.r1 - O.r0) * Math.min(1, u), dj = Math.hypot(J.x - O.x, J.y - O.y); if (!O.hecho && Math.abs(dj - r) < 0.75 && dj < O.r1 + 0.4) { O.hecho = true; danaJugador(TAU.pisa.dano, O.x, O.y, TAU.NAR, 'tau'); } if (u >= 1.3) m.onda = null; }
    if (m.est === 'ataca') { const P = TAU.pisa; m.q += dt / P.dur;
      if (!m.hecho && m.q >= P.golpe) { m.hecho = true; m.onda = { x: m.x, y: m.y, t0: t, r0: 1, r1: P.R, hecho: false }; SON.golpe(m.x, m.y); SON.aterriza && SON.aterriza(m.x, m.y); tiembla(d < 9 ? 4.5 : 1.5); G.parada = Math.max(G.parada, d < 6 ? 0.03 : 0);
        const p = pies(m.x, m.y); chispas(p[0], p[1], 18, [0.35, 0.31, 0.36], [0.12, 0.1, 0.14], 50, 220, -Math.PI / 2, 1.4, 500, 0.6, 2); chispas(p[0], p[1] - 6, 12, TAU.CAL, TAU.NAR, 60, 200, -Math.PI / 2, 1.2, 380, 0.45);
        if (G.calcos) { { const dv = tauDelante(m); G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x: m.x + dv[0], y: m.y + dv[1], t0: t, frio: false }); } if (G.calcos.length > 30) G.calcos.shift(); } }
      if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(T.cd[0], T.cd[1]); } return; }
    if (m.tCorte && t - m.tCorte < 0.7) return;      // cortado. Se tambalea y no anda
    // anda pesado hacia ti. Cada paso hace temblar el suelo
    const quiere = d > 3.4 ? 1 : d < 2.4 ? -0.4 : 0, v = T.vel * quiere; m.x += ux * v * dt; m.y += uy * v * dt; if (Math.abs(ux) > 0.15) m.esp = ux < 0;
    const antes = m.dist || 0; m.dist = antes + Math.abs(v) * dt; if (Math.floor(m.dist / 0.76) !== Math.floor(antes / 0.76)) { const dv = tauDelante(m), p = pies(m.x + dv[0] * 0.6, m.y + dv[1] * 0.6); chispas(p[0], p[1], 5, [0.33, 0.3, 0.34], [0.12, 0.1, 0.13], 20, 70, -Math.PI / 2, 1.2, 300, 0.4, 1); if (d < 8) tiembla(0.7); SON.pisada && SON.pisada(m.x, m.y); }
    if (m.cd <= 0 && d < TAU.pisa.R - 0.6) { m.est = 'ataca'; m.q = 0; m.hecho = false; SON.carga(TAU.pisa.dur * TAU.pisa.golpe, m.x, m.y); }
  },
  // lo rompes. La cáscara revienta un momento después, con su aviso
  mata(m, fuerza) { if (!m.rompe) { m.fuerzaMata = fuerza; tauRompe(m, 'dano', TAU.telDano); texto(m.x, m.y + 2.2, 'the shell breaks', TAU.CAL); } m.hp = 1; m.hpAnt = 1; return true; },
  W(m) { return !m.rompe; },
  transforma(m) { m.wHecho = true; marcaW(m); mide(clave(m)); G.cambiados.tau = (G.cambiados.tau || 0) + 1; evento(2, '*'); texto(m.x, m.y + 1.6, 'the W breaks it open', VIOL); SON.cambia(m.x, m.y); tauRompe(m, 'w', TAU.telW); return true; },
  botArma(m, d, alG) { return m.rompe ? 2 : 0; },
  botMueve(m, J, huye, huyeRecta) { if (m.est === 'ataca' && !m.hecho) huye(m.x, m.y, TAU.pisa.R + 0.8, 5, m.q > 0.25); if (m.onda) huye(m.x, m.y, TAU.pisa.R + 0.8, 4, true); if (m.rompe && TAU_DECAY[m.canalI].canal !== 'h') huye(m.x, m.y, 2.6, 3, true); return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, k = tauK(m), g = S(pies(m.x, m.y)), D = TAU_DECAY[m.canalI === undefined ? 3 : m.canalI];
    const cu = tauCuadro(m), C = typeof dirCuadro === 'function' ? dirCuadro(TAU_VISTAS, tauRumbo(m), cu[0], cu[1], 'tau_v90_m0', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: 'tau_v90_m0', esp: m.esp, v: 90 };
    const esp = !!C.esp, sg = esp ? -1 : 1; m.esp = esp; let dx = cu[2] || 0;
    // el aviso del pisotón. Un anillo que se llena hasta donde llega la onda
    if (m.est === 'ataca' && !m.hecho) { const kk = clamp(m.q / TAU.pisa.golpe, 0, 1); fxZona(g[0], g[1], TAU.pisa.R * M.PXM, kk, TAU.NAR, 0.95); }
    // la onda que corre por el suelo
    if (m.onda) { const O = m.onda, u = clamp((t - O.t0) / 0.42, 0, 1), r = (O.r0 + (O.r1 - O.r0) * u) * M.PXM, c = S(pies(O.x, O.y)), al = 1 - u * 0.7;
      PIN.anilloVivo(c[0], c[1], r, 3.2, TAU.CAL, al); PIN.anillo(c[0], c[1], r, 2.2, BLANCO, 0.7 * al); PIN.anillo(c[0], c[1], Math.max(2, r - 9), 1.5, TAU.NAR, 0.5 * al); PIN.sombra(c[0], c[1], r, r * M.SE, 0.18 * al); }
    // la ruptura de un leptón. Un anillo corto y la luz de su color
    if (m.rompe && D.canal !== 'h') { const u = clamp((t - m.rompe.t0) / Math.max(0.05, m.rompe.t1 - m.rompe.t0), 0, 1); fxZona(g[0], g[1], 2.4 * M.PXM, u, D.canal === 'e' ? TAU.CIA : TAU.VIO, 0.8, { liso: true }); }
    m9Spr(pon, m, tauF(C.f), { dx, esp });
    // la luz de las ventanas del pecho, donde caen en su vista (dos de frente, una de lado, ninguna de espaldas). El color dice lo que hay dentro
    const ab = 0.35 + 0.65 * k, late = 0.65 + 0.35 * Math.sin(t * (m.rompe ? 30 : 6) + m.id), col = D.canal === 'e' ? TAU.CIA : D.canal === 'mu' ? TAU.VIO : TAU.CAL;
    for (const W of tauVentVista(C.v === null || C.v === undefined ? 90 : C.v)) { const vx = g[0] + dx + sg * Math.round(W.x), vy = g[1] + Math.round(W.y) - (m.z || 0) * M.PXM, ve = W.ve, a2 = ab * (0.55 + 0.45 * ve);
      PIN.mancha(vx, vy, (5 + 8 * a2) * (0.6 + 0.4 * ve), 5 + 6 * a2, col, (0.45 + 0.5 * a2) * late * ve, 1.5); PIN.mancha(vx, vy, 2 + 2.5 * a2, 2 + 2.5 * a2, BLANCO, (0.5 + 0.4 * a2) * ve, 1.3);
      if (D.canal === 'h') { for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.094 + m.id; PIN.mancha(vx + Math.cos(a) * 2.4 * a2 * ve, vy + Math.sin(a) * 1.6 * a2, 2.2, 2.2, TAU.VIO, 0.8 * a2 * ve, 1.2); } if (Math.floor(t * 9 + m.id) % 3) PIN.mancha(vx + Math.sin(t * 7) * 2 * ve, vy, 1.8, 1.8, AMAR, 0.9 * a2 * ve, 1.2); }
      else PIN.mancha(vx, vy, 3, 3, BLANCO, 0.75 * a2 * late * ve, 1.2); }
    foco(g[0] + CX, g[1] + CY - 24, 34 + 30 * k, TAU.NAR, (0.6 + 1.1 * k) * late * (m.rompe ? 1.7 : 1), 0.35 + 0.3 * k);
    PIN.mancha(g[0], g[1] - 2, 26 + 10 * k, 9, TAU.NAR, 0.12 + 0.2 * k, 1.4);      // el suelo caliente bajo sus pies
  },
  // la cáscara que vuela al reventar, los trozos y el destello
  finD(f, S, pon) { const u = clamp((G.t - f.t0) / f.dur, 0, 1), p = pies(f.x, f.y), c = S(p); const Cx = typeof dirCuadro === 'function' ? dirCuadro(TAU_VISTAS, f.g === undefined ? 90 : f.g, 'x', Math.min(5, Math.floor(u / 0.75 * 6)), 'tau_v90_x0', f.esp ? -1 : 1) : { f: 'tau_v90_x0', esp: f.esp };
    if (u < 0.75) pon({ f: tauF(Cx.f), mx: p[0], my: p[1], alto: 54, ex: 1, ey: 1, esp: Cx.esp, alfa: 1, amb: AMB_S, rs: [22, 7], z: 0, gx: f.x, gy: f.y, orden: pant(f.x, f.y)[1], ente: { t: 'tau', anti: f.anti, est: 'muere', muerto: true } });
    if (u < 0.35) { const k = 1 - u / 0.35; PIN.mancha(c[0], c[1] - 26, 50 * k + 10, 40 * k + 8, TAU.CAL, k, 1.5); PIN.anilloVivo(c[0], c[1], 10 + 70 * (1 - k), 2.5, TAU.NAR, k); }
    PIN.mancha(c[0], c[1] - 2, 40, 12, TAU.NAR, 0.25 * (1 - u), 1.4); },
};
// La práctica del bestiario. Textos cortos en inglés (practica.js los lee de FICHAS.tau.practica)
if (typeof FICHAS !== 'undefined' && FICHAS.tau) { Object.assign(FICHAS.tau, { spr: 'tau', cuadro: 'tau_v135_n0', tinte: null,
  practica: { fuerza: 0, n: 3, quien: 'varela',
    que: ['The tau is a lepton like the electron, but almost two protons heavy.', 'It is the only lepton heavy enough to decay into pions.'],
    ataca: ['It rears up and a ring fills on the floor. Then it stomps and a shock ring runs out.', 'Get out of the ring before it fills, or dodge through the wave.'],
    mata: ['Light hits it. The Gluon does nothing, it has no quarks.', 'Watch the chest. A swarm of lights means a fan of pions. Step out of the cone.', 'One light means an electron or a muon walks out. The W breaks it open at once.'],
    meta: 'Your turn. Measure three taus.' } }); }
