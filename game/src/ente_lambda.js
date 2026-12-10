// La lambda.
// Un gólem de aire doblado. Tiene la forma de un gólem de piedra, hombros anchos, puños grandes y cabeza hundida, pero es un velo violeta
// que deforma lo que hay detrás como una lente. Por dentro se ven las líneas del fondo dobladas y en el pecho tres núcleos, arriba, abajo y extraño.
// Abajo no tiene piernas. Es un velo que ondea y flota, porque una lambda vuela recta unos centímetros antes de deshacerse.
// En la sala casi no se ve. Nace junto a un kaón (producción asociada, la extrañeza se conserva), vuela recto, se para, alza los brazos en V
// y se rompe a lo largo de una V dibujada en el suelo. Un brazo naranja y grueso, el protón. Otro azul y fino, el pión negativo.
// Los dos se curvan al revés, como dos cargas opuestas en el imán de una cámara de burbujas. Al final de cada brazo queda el monstruo vivo.
// Una de cada tres veces no hay V. Neutrón y π⁰, que no dejan traza. Así se veían las V que salían de la nada en las cámaras de niebla.
// Este archivo tiene tres partes. El dibujo (lbCuerpo en tres ejes, que usan la ficha y el horneado de los cuadros), la ficha ente2 y el monstruo de la sala.
// El tipo lambda de TIPOS es tipo m9 desde aquí (m9Tipo). bots.sh no carga los ente_* y allí la lambda no sale.
'use strict';

// ===================== colores y cifras =====================
// El vidrio sale del violeta de la extrañeza de la biblia. Oscuro y frío por dentro, con filos claros. Es aire doblado, no piedra
const LBV = (() => { const s = BIBLIA.sabor.s, osc = kitMezcla(s, '#04051a', 0.84);
  return { s, hondo: kitMezcla(s, '#02030f', 0.92), osc, med: kitMezcla(s, '#090a26', 0.73), lin: kitMezcla(osc, '#b8a6ff', 0.4), linC: kitMezcla(osc, '#e6dcff', 0.62), lr: kitMezcla(s, '#ffffff', 0.08),
    cla: kitMezcla(s, '#ffffff', 0.5), bri: kitMezcla(s, '#ffffff', 0.88), ceja: kitMezcla(s, '#010208', 0.92) }; })();
const LB_P = BIBLIA.carga.pos.luz, LB_PI = BIBLIA.carga.neg.luz, LB_AV = '#ffd23a';      // el brazo del protón, el del pión y el amarillo de los avisos que pegan
// Los canales del PDG 2025. Los dos que suman el 99,8 %. Los raros (n γ, p π⁻ γ, p e⁻ ν̄) no llegan al 0,2 %
const LB_DECAY = [
  { p: 0.641, productos: ['p', 'pi-'], rot: 'Λ → p π⁻', canal: 'ppi' },
  { p: 0.359, productos: ['n', 'pi0'], rot: 'Λ → n π⁰', canal: 'npi0' },
];
const lbCl = (v, a, b) => Math.max(a, Math.min(b, v));
const lbSuave = (u) => { u = lbCl(u, 0, 1); return u * u * (3 - 2 * u); };
const lbMix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const lbH = (a, b) => { const v = Math.sin(a * 12.9898 + (b || 0) * 78.233) * 43758.5453; return v - Math.floor(v); };
const lbF3 = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

// ===================== el dibujo =====================
// Todo en texeles con el pie en (0, 0). Tres ejes, como el pión y el galgo. a es lo lateral (positivo su costado izquierdo), d hacia donde mira y h la altura.
// th es hacia dónde mira en grados desde la cámara, con la norma de dirección de arte (lado a 64, tres cuartos a 44 y 136).
// La ficha usa la vista de lado (90), como todas. Alto de unos 55 texeles, clase mediano (1115,7 MeV, 1,19 protones)
const LB_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
function lbVista(V) { const th = LB_TH[V] * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si, p: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si, -a * si + d * co] }; }      // x, y y z (z mayor, más cerca)
const LB_ESC = 1.04;
// Las piezas del gólem. Centro (a, d, h), radios (lateral, adelante, alto) y lo cuadradas que son (n, 2 es una elipse, 3 un bloque redondeado).
// Un gólem de bloques, con hombreras, brazos de dos tramos y puños grandes. Los brazos y los puños van a los dos lados
const LB_B = {
  cabeza: [0, 3.4, 47.2, 5.7, 5.4, 5.2, 3], torso: [0, 0, 34.6, 13, 8.2, 11.4, 2.7], cintura: [0, -0.5, 25, 9.8, 7, 5.6, 2.4],
  hombro: [12.2, 0.2, 41, 6.6, 6.4, 5.4, 2.6], brazo: [15.6, 0.4, 33, 4.5, 4.5, 5.8, 2.3], ante: [16.4, 1.4, 25.4, 4.7, 4.7, 5.2, 2.3], puno: [16.6, 2.6, 18.4, 5.9, 5.7, 5.2, 3],
};
// Con los brazos en alto (el aviso). El brazo, el antebrazo y el puño forman la V
const LB_ALZA = { brazo: [16, 1, 46], ante: [18.8, 1.4, 52.6], puno: [21.2, 1.8, 58.6] };
// Lo que se mueve con la pose. alza sube los brazos en V, tras los echa atrás al volar, abre separa los puños, inclina adelanta la cabeza
function lbPiezas(P) {
  const al = P.alza || 0, tr = P.tras || 0, ab = P.abre || 0, inc = P.inclina || 0, sw = P.balanceo || 0, out = [], L = (k, x, y) => x + (y - x) * k;
  const pz = (k, B, s, c) => out.push({ k, s: s || 0, c, r: B.slice(3, 6), n: B[6] });
  pz('torso', LB_B.torso, 0, [0, LB_B.torso[1] + 0.6 * inc, LB_B.torso[2]]);
  pz('cintura', LB_B.cintura, 0, [0, LB_B.cintura[1], LB_B.cintura[2]]);
  pz('cabeza', LB_B.cabeza, 0, [0, LB_B.cabeza[1] + 2 * inc, LB_B.cabeza[2] + 0.8 * al - 0.6 * inc]);
  for (const s of [1, -1]) { const sb = s * sw;
    pz('hombro', LB_B.hombro, s, [s * LB_B.hombro[0], LB_B.hombro[1] + 1.1 * inc, LB_B.hombro[2] + 1.4 * al]);
    for (const k of ['brazo', 'ante', 'puno']) { const B = LB_B[k], A = LB_ALZA[k], f = k === 'brazo' ? 0.45 : k === 'ante' ? 0.75 : 1;
      pz(k, B, s, [s * (L(al, B[0], A[0]) + 2.6 * ab * f), L(al, B[1], A[1]) - 3 * tr * f + sb * 2.2 * f, L(al, B[2], A[2]) + 1.6 * tr * f + 1.2 * ab * f]); } }
  return out;
}
// La forma de pantalla de una pieza
function lbElipse(Vw, pz) { const [a, d, h] = pz.c, [ra, rd, rh] = pz.r, q = Vw.p(a, d, h);
  return { k: pz.k, s: pz.s, n: pz.n || 2, x: q[0], y: q[1], z: q[2], rx: Math.sqrt((ra * Vw.co) ** 2 + (rd * Vw.si) ** 2), ry: Math.sqrt(rh * rh + (0.28 * ra * Vw.si) ** 2), pz }; }
// El velo de abajo. Anillos de la cintura al borde, que se abren como una tela, se echan atrás al volar y ondean.
// Devuelve el polígono en pantalla, en el mismo sentido que las piezas
function lbFalda(Vw, P) {
  const t = P.t || 0, tr = P.tras || 0, on = P.ondas === undefined ? t * 6 : P.ondas, h0 = 26, h1 = 6.4, izq = [], der = [];
  for (let h = h0; h >= h1 - 0.01; h -= 1) { const k = (h0 - h) / (h0 - h1), ra = 9.8 + 2.2 * k * k, rd = 7 + 1.4 * k * k, dd = -tr * 7.5 * Math.pow(k, 1.5) + Math.sin(on * 0.8 + h * 0.35) * 0.6 * k;
    const q = Vw.p(0, dd, h), hw = Math.sqrt((ra * Vw.co) ** 2 + (rd * Vw.si) ** 2) + 0.45 * Math.sin(on + h * 0.5) * k; izq.push([q[0] - hw, q[1]]); der.push([q[0] + hw, q[1]]); }
  // el borde, cinco jirones que ondean. Al volar, los de detrás más largos
  const a0 = izq[izq.length - 1], b0 = der[der.length - 1], borde = [], n = 30, atrasIzq = Vw.si > 0.3 ? 1 : Vw.si < -0.3 ? 0 : 0.5;
  for (let i = 0; i <= n; i++) { const f = i / n, x = a0[0] + (b0[0] - a0[0]) * f, y0 = a0[1] + (b0[1] - a0[1]) * f, tat = Math.pow(0.5 + 0.5 * Math.cos(f * 5 * 6.2832 + on * 1.1), 2), atras = tr * (atrasIzq * (1 - f) + (1 - atrasIzq) * f) * 2.4;
    borde.push([x, y0 + (0.6 + 4.2 * tat + atras) * (0.55 + 0.45 * Math.sin(f * 3.1416))]); }
  const pol = [...der, ...borde.reverse(), ...izq.reverse()];
  let ar = 0; for (let i = 0; i < pol.length; i++) { const p = pol[i], q = pol[(i + 1) % pol.length]; ar += p[0] * q[1] - q[0] * p[1]; }
  return ar < 0 ? pol.reverse() : pol;      // las piezas van en el sentido de las agujas del reloj (área positiva con y hacia abajo)
}
const lbPoli = (c, pts) => { pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
// Un bloque redondeado (superelipse). n 2 es una elipse y 3 casi un cuadrado de esquinas romas. Con k se encoge y con ox, oy se mueve
const lbEl = (c, e, k, ox, oy) => { const x = e.x + (ox || 0), y = e.y + (oy || 0), rx = Math.max(0.3, e.rx * (k || 1)), ry = Math.max(0.3, e.ry * (k || 1)), q = 2 / (e.n || 2);
  for (let i = 0; i <= 32; i++) { const a = i / 32 * 6.2832, ca = Math.cos(a), sa = Math.sin(a), px = x + rx * Math.sign(ca) * Math.pow(Math.abs(ca), q), py = y + ry * Math.sign(sa) * Math.pow(Math.abs(sa), q); i ? c.lineTo(px, py) : c.moveTo(px, py); } c.closePath(); };

// Lo que se ve a través del velo. Tres líneas del suelo de detrás, abombadas por la lente como en una lupa, y dos reflejos en diagonal,
// como en un cristal. off los corre al volar. Así un cuerpo oscuro con filos claros se lee como aire doblado y no como piedra
function lbLente(c, R, P, col, colR) {
  const t = P.t || 0, off = P.fondo || 0, mag = 0.55 * (P.lupa === undefined ? 1 : P.lupa), cx = R.cx, cy = R.cy, hw = R.hw, hh = R.hh; c.fillStyle = col;
  for (const f of [-0.62, -0.08, 0.46]) { const y0 = cy + f * hh + ((off * 0.5) % 4); for (let x = Math.floor(R.x0); x <= R.x1; x++) {
    const u = (x - cx) / hw; if (u * u >= 1) continue; const b = 1 - u * u, y = y0 + (y0 - cy) * mag * b + Math.sin(x * 0.4 + t * 2.4 + f * 5) * 0.8 * b;
    if (lbH(x, Math.round(f * 10)) < 0.1) continue; c.fillRect(x, Math.round(y), 1, 1); } }
  // los reflejos, dos franjas paralelas que suben a la derecha por la parte de la luz
  c.fillStyle = colR; const dx = 1, dy = -1.35, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, sx = -(((off * 0.6) % 14) + 14) % 14;
  for (const [o, w] of [[-0.42, 2], [-0.22, 1]]) { const x0 = cx + o * hw * 2 + sx * 0.3, y0 = cy + hh * 0.5; for (let s = 0; s < hh * 2.4; s += 0.7) { const x = x0 + ux * s, y = y0 + uy * s; c.fillRect(Math.round(x), Math.round(y), w, 1); } }
}
// Un ojo de gólem. Una rendija clara bajo la ceja, con la pupila hacia donde mira
function lbOjo(c, x, y, w, ojo, t, mira) { const cerr = ojo === 'cierra' || ojo === 'muere', semi = ojo === 'enfado' || ojo === 'mareo';
  c.fillStyle = '#f4f0ff'; if (cerr) { c.fillRect(x, y + 1, w, 1); return; } const h = ojo === 'susto' ? 2 : 1; c.fillRect(x, y + 1, w, h);
  c.fillStyle = '#16083a'; const px = ojo === 'mareo' ? Math.round((Math.sin(t * 12) + 1) / 2 * (w - 1)) : mira > 0 ? w - 1 : mira < 0 ? 0 : Math.floor((w - 1) / 2); if (!semi) c.fillRect(x + px, y + 1 + (h > 1 ? 1 : 0), 1, 1); }

// El gólem entero en la vista V (0, 45, 90, 135 o 180). P trae la pose. Pinta en el sistema del kit.
// El vidrio se lee por sus filos. Toda la silueta lleva un filo claro arriba a la izquierda y uno violeta abajo a la derecha, como un vidrio grueso,
// y dentro va oscura, con las líneas del fondo dobladas por la lente, el volumen de cada bloque y los núcleos
function lbCuerpo(c, K, P, V) {
  V = V === undefined ? 90 : V; const Vw = lbVista(V), co = Vw.co, si = Vw.si, t = P.t || 0, br = P.brillo || 0, deb = P.debil || 0, vela = P.vela === undefined ? 1 : lbCl(P.vela, 0, 1);
  const tono = (x) => { let q = deb ? kitMezcla(x, BIBLIA.debil, 0.55 * deb) : x; return br ? kitMezcla(q, '#ffffff', br) : q; };
  const F = P.F || { quarks: ['u', 'd', 's'] };
  c.save(); c.translate(P.dx || 0, -(P.bob || 0));
  if (P.esc !== undefined && P.esc !== 1) { const e0 = P.ec || [0, -30]; c.translate(e0[0], e0[1]); c.scale(Math.max(0.04, P.esc), Math.max(0.04, P.esc)); c.translate(-e0[0], -e0[1]); }
  if (P.rot) { c.translate(0, -26); c.rotate(P.rot); c.translate(0, 26); }
  c.scale(LB_ESC, LB_ESC);
  const els = lbPiezas(P).map(pz => lbElipse(Vw, pz)), falda = lbFalda(Vw, P), tor = els.find(e => e.k === 'torso'), cuerpo = (e) => e.k === 'torso' || e.k === 'cintura';
  // el orden de detrás adelante. Lo del costado de lejos primero, después el velo, el cuerpo, la cabeza y lo de cerca
  const orden = els.slice().sort((a, b) => (a.z + (cuerpo(a) ? 0.01 : 0)) - (b.z + (cuerpo(b) ? 0.01 : 0)));
  const silueta = (ox, oy) => { c.beginPath(); lbPoli(c, falda.map(p => [p[0] + (ox || 0), p[1] + (oy || 0)])); for (const e of els) lbEl(c, e, 1, ox, oy); };
  const fil = 0.25 + 0.75 * vela;      // casi invisible, los filos también se apagan
  // 1. los filos. Todo del violeta de abajo a la derecha, encima el claro de arriba a la izquierda y dentro el vidrio
  c.save(); silueta(); c.clip('nonzero');
  c.fillStyle = tono(kitMezcla(LBV.hondo, LBV.lr, fil)); c.fillRect(-90, -100, 180, 130);
  c.save(); silueta(-1, -1); c.clip('nonzero'); c.fillStyle = tono(kitMezcla(LBV.osc, LBV.cla, fil)); c.fillRect(-90, -100, 180, 130);
  c.save(); silueta(1.3, 1.5); c.clip('nonzero'); c.fillStyle = tono(kitMezcla(LBV.hondo, LBV.osc, vela)); c.fillRect(-90, -100, 180, 130);
  // 2. el volumen de cada bloque, un tono más claro hacia la luz. Lo que va delante de otro bloque enseña su filo, como un vidrio sobre otro
  const vol = tono(kitMezcla(LBV.hondo, LBV.med, vela));
  // el velo de abajo es más fino que el gólem. Más hondo, con un volumen tenue y pliegues que ondean de la cintura al borde
  c.fillStyle = tono(kitMezcla(LBV.hondo, LBV.osc, 0.45 * vela)); c.beginPath(); lbPoli(c, falda); c.fill();
  c.fillStyle = tono(kitMezcla(LBV.hondo, LBV.med, 0.55 * vela)); c.beginPath(); { const n = falda.length, fx = falda.reduce((s, p) => s + p[0], 0) / n, fy = falda.reduce((s, p) => s + p[1], 0) / n; lbPoli(c, falda.map(p => [fx + (p[0] - fx) * 0.5 - 2, fy + (p[1] - fy) * 0.7 - 2])); } c.fill();
  { const on = P.ondas === undefined ? t * 6 : P.ondas, tr = P.tras || 0, y0 = Vw.p(0, 0, 24)[1], y1 = Vw.p(0, 0, 4)[1], wx = Vw.p(0, 0, 14)[0]; c.strokeStyle = tono(kitMezcla(LBV.osc, LBV.lin, 0.8)); c.lineWidth = 1;
    for (const f of [-0.55, -0.1, 0.4]) { c.beginPath(); for (let k = 0; k <= 10; k++) { const v = k / 10, y = y0 + (y1 - y0) * v, x = wx + f * (9 + 3 * v * v) * (0.5 + 0.5 * Math.abs(si) + 0.5 * Math.abs(co)) + Math.sin(on + v * 3 + f * 4) * 1.2 * v - tr * 6 * v * v * si; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } }
  for (const e of orden) { c.fillStyle = vol; c.beginPath(); lbEl(c, e, 0.72, -e.rx * 0.16, -e.ry * 0.18); c.fill();
    if (!cuerpo(e) && e.z > (tor ? tor.z + 1.5 : 0)) { c.strokeStyle = tono(kitMezcla(LBV.osc, LBV.cla, 0.25 + 0.4 * vela)); c.lineWidth = 1; c.beginPath(); lbEl(c, e, 1, 0, 0); c.stroke(); } }
  // 3. las líneas del fondo, dobladas por la lente. Con vela baja se ven más, porque se ve más lo de detrás
  { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const e of els) { x0 = Math.min(x0, e.x - e.rx); x1 = Math.max(x1, e.x + e.rx); y0 = Math.min(y0, e.y - e.ry); y1 = Math.max(y1, e.y + e.ry); } for (const p of falda) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    lbLente(c, { x0, x1, y0, y1, cx: tor.x, cy: tor.y + 2, hw: (x1 - x0) / 2 + 2, hh: (y1 - y0) / 2 + 2 }, P, tono(kitMezcla(LBV.lin, LBV.linC, 1 - vela)), tono(kitMezcla(LBV.osc, LBV.linC, 0.35 + 0.25 * vela))); }
  // 4. la luz que la lente junta, un arco brillante abajo a la derecha dentro de los bloques grandes
  c.strokeStyle = tono(kitMezcla(LBV.osc, LBV.cla, 0.6 * fil)); c.lineWidth = 1;
  for (const e of orden) { if (e.k === 'cintura' || e.k === 'brazo' || e.k === 'ante' || e.rx < 3) continue; c.beginPath(); c.ellipse(e.x + 0.4, e.y + 0.4, Math.max(0.5, e.rx * 0.66), Math.max(0.5, e.ry * 0.66), 0, 0.3, 1.3); c.stroke(); }
  // la onda de un golpe que cruza el vidrio
  if (P.onda) { const o = P.onda; c.strokeStyle = tono(LBV.bri); c.lineWidth = 1.2; for (const r of [o.r, o.r * 0.6]) if (r > 1) { c.beginPath(); c.ellipse(o.x, o.y, r, r * 0.9, 0, 0, 6.2832); c.stroke(); } }
  c.restore(); c.restore(); c.restore();
  // 5. los brillos. Uno pequeño en la cabeza, los hombros, los puños y el pecho, de donde viene la luz
  c.fillStyle = tono(kitMezcla(LBV.cla, LBV.bri, fil));
  for (const e of orden) if (e.k === 'cabeza' || e.k === 'puno' || (e.k === 'hombro' && e.z >= -1) || e.k === 'torso') c.fillRect(Math.round(e.x - e.rx * 0.55), Math.round(e.y - e.ry * 0.62), e.rx > 8 ? 2 : 1, 1);
  // 6. de espaldas, la cresta del espinazo y los omóplatos. Una arista de vidrio de la nuca a la cintura
  if (co < -0.3) { const a = Vw.p(0, -5.6, 44), b = Vw.p(0, -7.4, 27); c.strokeStyle = tono(kitMezcla(LBV.osc, LBV.cla, 0.8 * fil)); c.lineWidth = 1.2; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2 - 1.5 * si, (a[1] + b[1]) / 2, b[0], b[1]); c.stroke();
    c.strokeStyle = tono(kitMezcla(LBV.osc, LBV.cla, 0.45 * fil)); c.lineWidth = 1; for (const s of [1, -1]) { const q = Vw.p(s * 3, -7.4, 41), r = Vw.p(s * 9.4, -5.2, 36), w = Vw.p(s * 5, -7.6, 32); c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(r[0], r[1]); c.lineTo(w[0], w[1]); c.stroke(); } }
  // 7. la V del pecho. Antes de romperse se le enciende dentro la V que va a dibujar. Se ve de frente y, más tenue, a través del vidrio
  const vg = P.vgrieta || 0, fr = co > -0.2 ? 1 : 0.5;
  if (vg > 0) { const O = Vw.p(0, 7.2, 27.4), ext = 0.25 + 0.75 * lbSuave(vg); c.lineCap = 'round';
    for (const s of [1, -1]) { const E = Vw.p(s * 7.6, 6.4, 41.5), X = O[0] + (E[0] - O[0]) * ext, Y = O[1] + (E[1] - O[1]) * ext;
      c.strokeStyle = tono(kitMezcla(LBV.cla, s > 0 ? LB_P : LB_PI, 0.6 * fr)); c.lineWidth = 2.2; c.beginPath(); c.moveTo(O[0], O[1]); c.lineTo(X, Y); c.stroke();
      c.strokeStyle = fr > 0.6 ? '#ffffff' : LBV.cla; c.lineWidth = 1; c.beginPath(); c.moveTo(O[0], O[1]); c.lineTo(X, Y); c.stroke(); }
    c.fillStyle = '#ffffff'; c.fillRect(Math.round(O[0]) - 1, Math.round(O[1]) - 1, 2, 2); }
  // 8. los tres núcleos del pecho, arriba, abajo y extraño, atados por la cuerda verde. De espaldas se ven a través del vidrio, más pequeños y apagados
  if (P.nucleos !== false) { const Q = kitColoresQuarks(P.cambia ? ['u', 'd', 'u'] : F.quarks), te = P.tension || 0, rr = 3.1 * (1 + 0.45 * te), giro = (P.giro === undefined ? t * 0.9 : P.giro), cerca = co > 0.15;
    const pts = Q.map((_, i) => { const an = -1.5708 + i * 2.0944 + giro, j = te ? Math.sin(t * 40 + i * 2) * 0.6 * te : 0; return Vw.p(Math.cos(an) * rr + j, 6.8, 35 + Math.sin(an) * rr * 0.95); });
    for (let i = 0; i < 3; i++) { const a = pts[i], b = pts[(i + 1) % 3]; kitCuerda(c, a[0], a[1], b[0], b[1], t * (P.vibra || 1), 0.3 + 0.5 * te); }
    const ord = [0, 1, 2].sort((i, j) => pts[i][2] - pts[j][2]);
    for (const i of ord) { const q = Q[i], r = cerca ? 1.9 : 1.5, apaga = cerca ? 0 : 0.45, s = q.sabor && P.cambia && i === 2 ? null : q.sabor;
      kitNucleo(c, pts[i][0], pts[i][1], r, { col: kitMezcla(q.col, LBV.osc, apaga), sabor: s ? kitMezcla(s, LBV.osc, apaga) : null, anti: q.anti });
      if (P.latido && cerca) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(pts[i][0]), Math.round(pts[i][1]) - 1, 1, 1); } } }
  // 9. la cabeza. La ceja de gólem, una raya oscura sobre dos rendijas claras. Enfadado baja hacia el centro
  { const ce = els.find(e => e.k === 'cabeza'), inc = P.inclina || 0, alz = P.alza || 0, ojo = P.ojo || 'normal';
    if (ce && P.ojos !== false) for (const s of [1, -1]) { const zn = -s * 0.42 * si + 0.9 * co; if (zn < 0.12) continue; const q = Vw.p(s * 2.4, 8.4 + 2 * inc, 47.4 + 0.8 * alz - 0.6 * inc), w = 2, mira = si > 0.35 ? 1 : 0, x = Math.round(q[0]) - 1, y = Math.round(q[1]) - 1;
      lbOjo(c, x, y, w, ojo, t, mira); c.fillStyle = tono(LBV.ceja); const ib = ojo === 'enfado' ? 1 : 0;
      for (let i = 0; i < w + 1; i++) { const hacia = s > 0 ? w - i : i, baja = ib && hacia > w / 2 ? 1 : 0; c.fillRect(x - (s > 0 ? 0 : 1) + i, y - 2 + baja, 1, 1); } } }
  c.restore();
}

// Los parámetros de cada estado de la vitrina y de los cuadros de la sala
function lbPose(e, te, u, t, X) {
  const P = { t, ojo: 'normal', bob: 1.4 + 1.3 * Math.sin(t * 2.2), vela: 1 };
  if (e === 'pose') { const f = te % 3.2;
    P.tras = 0.15; P.balanceo = 0.3 * Math.sin(t * 1.6); P.fondo = t * 1.5;
    if (f > 2.0 && f < 2.9) { const k = Math.sin((f - 2.0) / 0.9 * Math.PI); P.vela = 1 - 0.88 * k; P.ojo = k > 0.6 ? 'cierra' : 'normal'; }      // se vuelve casi invisible y vuelve
    else P.ojo = Math.floor(t * 0.7) % 4 === 0 && (t * 0.7) % 1 < 0.14 ? 'cierra' : 'normal';
    P.latido = Math.floor(t * 5) % 7 === 0; }
  else if (e === 'avanza' || e === 'vuela') { const ph = X && X.fase !== undefined ? X.fase : (te / 0.6) % 1; P.tras = 1; P.inclina = 0.6; P.balanceo = 0.5 * Math.sin(ph * 6.2832);
    P.ondas = ph * 6.2832 * 2; P.fondo = X && X.fase !== undefined ? X.fase * 8 : te * 14; P.bob = 1.4 + 1.1 * Math.sin(ph * 6.2832); }
  else if (e === 'avisa') { const k = lbSuave(Math.min(1, u * 1.25)); P.alza = k; P.abre = 0.35 * k; P.vgrieta = k; P.tension = 0.6 * k; P.vibra = 1 + 3 * k; P.ojo = 'enfado'; P.dx = Math.round(Math.sin(t * 50) * 0.7 * k); P.brillo = 0.12 * k * (0.5 + 0.5 * Math.sin(t * 22)); P.bob = 1.4 + 1.6 * k; P.lupa = 1 + 0.6 * k; }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.5); P.dx = -Math.round(5 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * (1 - u * 0.5)); P.brillo = 0.45 * k; P.ojo = 'susto'; P.tension = 0.8 * k; P.vibra = 3; P.abre = 0.4 * k; P.onda = { x: -8 + 2, y: -34, r: 3 + 22 * u }; P.lupa = 1 + 1.2 * k; }
  else if (e === 'cortado') { const k = 1 - 0.6 * u; P.rot = Math.sin(te * 14) * 0.17 * k; P.dx = Math.round(Math.sin(te * 9) * 2 * k); P.ojo = 'mareo'; P.tension = 1; P.vibra = 4; P.balanceo = Math.sin(te * 11) * 1.2; P.abre = 0.3 + 0.2 * Math.sin(te * 8); P.vela = 0.75 + 0.25 * Math.sin(te * 20); P.ondas = te * 18; }
  else if (e === 'mareo') { const ph = X && X.fase !== undefined ? X.fase : 0; P.rot = Math.sin(ph * 6.2832) * 0.14; P.ojo = 'mareo'; P.tension = 1; P.balanceo = Math.sin(ph * 6.2832) * 1.2; P.abre = 0.35; P.ondas = ph * 14; P.t = ph * 0.45; }
  return P;
}

// Las franjas de la V en el suelo de la vitrina. Del pie hacia la derecha. k lo que han crecido. lleno el relleno amarillo del aviso
function lbVSuelo(c, k, t, o) { const O = o.O || [6, -2], ar = [{ a: -0.1, L: 58, w: 3, col: LB_P, cur: 0.006 }, { a: -0.62, L: 54, w: 2, col: LB_PI, cur: -0.016 }];
  for (const A of ar) { const n = Math.max(1, Math.round(A.L * k / 1.5)); let x = O[0], y = O[1], an = A.a;
    for (let i = 0; i < n; i++) { const nx = x + Math.cos(an) * 1.5, ny = y + Math.sin(an) * 1.5 * 0.55; an += A.cur * 1.5;
      if (o.lleno) { c.fillStyle = (i + Math.floor(t * 30)) % 6 < 3 ? LB_AV : kitMezcla(LB_AV, '#ffffff', 0.3); c.fillRect(Math.round(nx) - 1, Math.round(ny) - A.w + 1, 2, A.w * 2 - 1); c.fillStyle = A.col; c.fillRect(Math.round(nx), Math.round(ny), 1, 1); }
      else if (o.traza) { if (lbH(i, A.w) < (A.w > 2 ? 0.85 : 0.5)) { c.fillStyle = i % 3 ? A.col : '#ffffff'; c.fillRect(Math.round(nx), Math.round(ny) - (A.w > 2 && i % 2 ? 1 : 0), A.w > 2 ? 2 : 1, A.w > 2 ? 2 : 1); } }
      else { c.fillStyle = i % 2 ? '#ffffff' : A.col; c.fillRect(Math.round(nx) - 1, Math.round(ny) - (A.w > 2 ? 1 : 0), A.w > 2 ? 3 : 2, A.w > 2 ? 3 : 2); }
      x = nx; y = ny; }
    A.fin = [x, y]; }
  return ar; }

// La vitrina. Diez estados. Con o.cuadro pinta un cuadro limpio de la sala para el atlas (lo pide juego/ente_vistas.mjs con o.vista)
const LB_DUR = { nace: 0.9, avanza: 2.4, avisa: 0.9, ataca: 1.2, recibe: 0.5, atraviesa: 0.5, cortado: 0.75, transforma: 1.2, muere: 1.5, pose: 3.2 };
function lbPinta(c, e, te, caja, o) {
  const K = o.kit, u = o.u, t = o.t, V = o.vista;
  if (o.cuadro) return lbCuadro(c, K, o);
  const pinta = (P) => { P.F = o.F; lbCuerpo(c, K, P, V); };
  if (e === 'nace') {      // un punto violeta del choque, unos anillos de aire doblado y el velo que aparece de dentro afuera
    const y = -36; if (u < 0.55) { const k = u / 0.55; c.strokeStyle = LBV.cla; c.lineWidth = 1; for (let i = 0; i < 3; i++) { const r = (k * 30 + i * 9) % 30 + 2; c.globalAlpha = 1; c.beginPath(); c.ellipse(0, y, r, r * 0.8, 0, 0, 6.2832); if ((i + Math.floor(t * 20)) % 2 === 0) c.stroke(); }
      c.fillStyle = '#ffffff'; const r = Math.round(2 + 4 * (1 - k)); c.fillRect(-r, y, 2 * r + 1, 1); c.fillRect(0, y - r, 1, 2 * r + 1); c.fillStyle = LBV.bri; c.fillRect(-1, y - 1, 3, 3); }
    if (u > 0.22) { const k = lbSuave((u - 0.22) / 0.62), P = lbPose('pose', 0.3, 0, t); P.esc = 0.5 + 0.5 * k; P.ec = [0, y]; P.vela = k; P.brillo = 0.5 * (1 - k); P.ojo = u > 0.7 ? 'normal' : 'cierra'; pinta(P); }
    return; }
  if (e === 'atraviesa') {      // la luz le cruza y el aire doblado tiembla. En la ficha casi no sale, porque al Fotón lo siente un poco
    const L2 = lbPinta.l || (lbPinta.l = document.createElement('canvas')); L2.width = 120; L2.height = 84; const q = L2.getContext('2d'); q.clearRect(0, 0, 120, 84); q.save(); q.translate(60, 78); lbCuerpo(q, K, Object.assign(lbPose('pose', te, u, t), { F: o.F, ojo: 'susto', vela: 0.6 + 0.4 * u, lupa: 1.6 }), V); q.restore();
    const amp = 2.6 * (1 - u) + 0.5; for (let r = 0; r < 84; r += 2) c.drawImage(L2, 0, r, 120, 2, -60 + Math.round(Math.sin(r * 0.45 - t * 26) * amp), r - 78, 120, 2); return; }
  if (e === 'avisa') { lbVSuelo(c, lbSuave(u * 1.15), t, { lleno: true }); pinta(lbPose('avisa', te, u, t)); return; }
  if (e === 'ataca' || e === 'transforma' || e === 'muere') { lbRompeVit(c, K, e, te, u, t, o); return; }
  const P = lbPose(e, te, u, t); pinta(P);
  if (e === 'cortado') { for (let i = 0; i < 3; i++) { const a = te * 8 + i * 2.094, x = Math.round(Math.cos(a) * 8), y = Math.round(-62 + Math.sin(a) * 2); c.fillStyle = i === 1 ? '#ffffff' : LBV.cla; c.fillRect(x, y, 2, 2); } }
}
// La V de la vitrina. En ataca alza los brazos, se encoge en un punto y de ahí salen de golpe los dos brazos de luz por el suelo.
// En transforma la W le cambia el quark extraño en uno de arriba y la V sale ya. En muere se deshace en el punto y los productos con su nombre los pone el kit
function lbRompeVit(c, K, e, te, u, t, o) {
  const at = e === 'ataca', tr = e === 'transforma', V = o.vista, uq = at ? 0.26 : tr ? 0.5 : 0.34, Vy = -28;      // cuándo se rompe y la altura del punto
  if (u < uq) { const k = u / uq, P = lbPose(at ? 'avisa' : 'pose', te, at ? 0.75 + 0.25 * k : 0.4, t); P.F = o.F;
    if (tr) { P.debil = 0.35 + 0.65 * Math.sin(k * Math.PI * 0.9); P.cambia = k > 0.55; P.vgrieta = k; P.alza = 0.6 * k; P.ojo = 'susto'; P.tension = k; P.vibra = 1 + 4 * k;
      c.fillStyle = BIBLIA.debil; const r = Math.round(30 - 12 * k); for (let i = 0; i < 12; i++) { const a = i * 0.524 + t * 4; c.fillRect(Math.round(Math.cos(a) * r), Math.round(-30 + Math.sin(a) * r * 0.75), 2, 2); } }
    else { P.vgrieta = 1; P.brillo = 0.15 + 0.55 * k; P.esc = 1 - 0.35 * lbSuave(k); P.ec = [0, Vy]; }
    lbCuerpo(c, K, P, V); if (at) lbVSuelo(c, 1, t, { lleno: true }); return; }
  const v = (u - uq) / (1 - uq);
  // el cuerpo se encoge en el punto de la V y se apaga
  if (v < 0.4) { const k = v / 0.4, P = lbPose('avisa', te, 1, t); P.F = o.F; P.vgrieta = 1; P.esc = Math.max(0.05, 0.65 * (1 - lbSuave(k))); P.ec = [0, Vy]; P.brillo = 0.6 + 0.4 * k; P.vela = 1 - k; if (tr) { P.debil = 1 - k; P.cambia = true; } lbCuerpo(c, K, P, V); }
  // el destello seco en el punto
  if (v < 0.25) { const r = Math.round(4 + 22 * v); c.fillStyle = '#ffffff'; c.fillRect(-r, Vy, 2 * r + 1, 1); c.fillRect(0, Vy - r, 1, 2 * r + 1); c.fillStyle = LBV.bri; c.fillRect(-2, Vy - 2, 5, 5); c.fillStyle = tr ? BIBLIA.debil : LB_AV; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, d = r * 0.7; c.fillRect(Math.round(Math.cos(a) * d), Math.round(Vy + Math.sin(a) * d), 1, 1); } }
  if (e === 'muere') return;
  // los dos brazos de luz por el suelo, de golpe, y después sus trazas de burbujas. Con la W salen hacia el otro lado, lejos del muñeco
  c.save(); if (tr) c.scale(-1, 1);
  if (v < 0.3) { const k = 1 - v / 0.3, ar = lbVSuelo(c, 1, t, {}); c.strokeStyle = '#ffffff'; c.lineWidth = 1; for (const A of ar) { c.beginPath(); c.moveTo(6, -2); c.lineTo(6 + (A.fin[0] - 6) * (0.4 + 0.6 * (1 - k)), -2 + (A.fin[1] + 2) * (0.4 + 0.6 * (1 - k))); c.stroke(); } }
  const ar = lbVSuelo(c, 1, t, { traza: true });
  // al final de cada brazo, lo que sigue la pelea. Un gólem protón pequeño y un pión negativo
  if (v > 0.35) { const k = lbSuave((v - 0.35) / 0.3), P = ar[0].fin, Pi = ar[1].fin; kitBola(c, P[0] + 3, P[1] - 5 * k, 3.4 * k + 0.5, LB_P); if (k > 0.6) { const Q = kitColoresQuarks(['u', 'u', 'd']); for (let i = 0; i < 3; i++) { c.fillStyle = Q[i].col; c.fillRect(Math.round(P[0] + 2 + i * 1.2), Math.round(P[1] - 5 * k), 1, 1); } }
    kitBola(c, Pi[0] + 2, Pi[1] - 4 * k, 2.4 * k + 0.4, LB_PI); }
  c.restore();
}
// Un cuadro limpio de la sala. o.cuadro dice cuál y o.fase y o.k sus parámetros
function lbCuadro(c, K, o) {
  const t = o.t || 0, q = o.cuadro; let P;
  if (q === 'vuela') P = lbPose('vuela', 0, 0, t, { fase: o.fase });
  else if (q === 'quieto') { P = lbPose('pose', 0.3, 0, t); P.bob = 1.4 + 1.2 * Math.sin(o.fase * 6.2832); P.balanceo = 0.3 * Math.sin(o.fase * 6.2832); P.latido = o.fase > 0.4; P.ondas = o.fase * 6.2832; P.giro = 0.5 + o.fase * 0.6; P.vela = 1; }
  else if (q === 'avisa') { P = lbPose('avisa', 0, o.k, t); P.dx = 0; P.brillo = 0.12 * o.k; P.giro = 0.5; }
  else if (q === 'mareo') { P = lbPose('mareo', 0, 0, t, { fase: o.fase }); }
  else if (q === 'rompe') { P = lbPose('avisa', 0, 1, t); P.dx = 0; P.vgrieta = 1; P.esc = Math.max(0.12, 1 - 0.85 * lbSuave(o.k)); P.ec = [0, -28]; P.brillo = 0.15 + 0.45 * o.k; P.vela = 1 - 0.5 * o.k; P.giro = 0.5; }
  else P = lbPose('pose', 0, 0, t);
  P.F = o.F; lbCuerpo(c, K, P, o.vista === undefined ? 90 : o.vista);
}

// Lo que se hornea en cada vista con juego/ente_vistas.mjs. Por vista, quieto 2, vuelo 6, aviso 4 (alza los brazos en V), cortado 3 y la rotura 4.
// El golpe es por código (tinte y aplastado de m9Spr). Nombres lb15_v<vista>_<estado><i>, como lb15_v135_m3.
// Es aire doblado y en la sala va medio transparente, así que el cuadro brilla entero y la normal es plana, como los de luz.
// El instante t es el mismo en las cinco vistas, así la cuerda y las líneas de dentro no saltan al cambiar de vista
const LB_HT = { q: 0, m: 2, a: 8, c: 12, x: 15 };
const LB_VISTAS = { pre: 'lb15', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 2, m: 6, a: 4, c: 3, x: 4 }, pases: ['color'], emis: 'todo',
  hornea(v, st, i) { const t = 0.4 + 0.13 * (LB_HT[st] + i), X = (ex) => ({ e: 'pose', te: 0.3, t, extra: ex });
    if (st === 'q') return X({ cuadro: 'quieto', fase: i ? 0.5 : 0 });
    if (st === 'm') return X({ cuadro: 'vuela', fase: i / 6 });
    if (st === 'a') return X({ cuadro: 'avisa', k: 0.22 + i * 0.26 });
    if (st === 'c') return X({ cuadro: 'mareo', fase: i / 3 });
    if (st === 'x') return X({ cuadro: 'rompe', k: i / 3 });
    return null; } };

// ===================== la ficha =====================
const LB_FICHA = {
  familia: 'bariones', papel: 'normal', nivel: 3,
  n: 'Veil Golem', real: 'Lambda', simbolo: 'Λ',
  carga: 0, masaMeV: 1115.683, vidaS: 2.617e-10, quarks: ['u', 'd', 's'], sabor: 's',
  clase: 'mediano', anti: false, gemelo: null, monstruo: 'lambda', vuela: true, vistas: LB_VISTAS,
  vitrina: { pinta: lbPinta, dur: LB_DUR, estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'] },
  pruebas: {
    foton: { efecto: 'poco', linea: 'Little damage. It has no overall charge. The Photon touches only the charged quarks inside.' },
    gluon: { efecto: 'doble', linea: 'Double damage. The Gluon acts on its three quarks and stops its attack.' },
    w: { efecto: 'transforma', linea: 'It decays now, away from you. The W turns its strange quark into an up quark.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: LB_DECAY.map(d => ({ p: d.p, productos: d.productos, rot: d.rot })),
  ficha: {
    lema: 'A neutral particle seen only when it decays into a V.',
    que: 'Up, down and strange quarks with no charge, so it leaves no track. It only shows itself when it breaks into a V.',
    dato: 'In 2017 lambdas showed that the hot soup of quarks and gluons made when heavy atoms collide is the fastest spinning fluid ever measured.',
    masaComp: '1.19 protons',
    beat: { foton: 'Weak', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE Λ 22. NIGHT 3. HALL C.',
      vis: 'Nothing on the cameras, only air that bent the floor lines. Then a V of light snapped open where it had been.',
      varela: 'Lambda. It weighs about 1.19 protons and is made of an up, a down and a strange quark. It lives 262 trillionths of a second. Two times in three it splits into a proton and a pion, whose tracks form a V.',
      souto: 'The Lambda Veil. It is hard to see. Watch for the air bending. When it raises its arms, step out of the V on the floor.',
      tu: (st) => (st.decaidos ? 'I saw ' + st.decaidos + ' break into their V. ' : 'None has broken in front of me yet. ') + (st.medidos ? 'Measured ' + st.medidos + '. ' : '') + 'The gap inside the V was always safe.',
      frag: { n: 22, arco: 1, noche: 3, sala: 'C', txt: 'A lambda draws its V out of nothing. Tonight both arms of one pointed at the door to Hall D. The sign says CRYOGENIC FAULT, SEALED 2015. Souto says nobody has opened it since, and changed the subject.' },
    },
    physics: [
      ['What it is', 'A particle of three different quarks, up, down and strange. No charge, so it leaves no track.'],
      ['The V', 'Only the weak force can change a strange quark, so it lives a quarter of a billionth of a second and flies about 8 centimetres. Then it becomes a proton and a negative pion, curving opposite ways in a magnet.'],
      ['Born in pairs', 'A collision makes a strange quark only with an antistrange one. So a lambda comes out next to a kaon.'],
    ],
    hall: [
      ['In the hall', 'It glides almost invisible. It stops, raises its arms and two yellow stripes mark a V on the floor.'],
      ['How to fight it', 'Step into the gap of the V. The Gluon does double and cuts the warning. The W makes it break now, away from you.'],
    ],
    history: { fecha: '1950', quien: 'Victor Hopper and S. Biswas', donde: 'University of Melbourne', imagen: 'A V that opens out of nothing in a photographic plate',
      txt: ['In 1950 Hopper and Biswas flew photographic plates on a balloon to 21 kilometres. In one, a V opened out of nothing and one arm was a proton.',
        'In 1954, at the Cosmotron in Brookhaven, a cloud chamber caught a lambda and a kaon made together by one pion. Strange quarks are always made in pairs, a strange and an antistrange.'] },
    rigour: {
      real: ['Its mass, its lifetime and the shares of what it breaks into come from the official particle tables (PDG 2026).', 'A neutral lambda leaves no track. Only its V shows where it was.', 'Its kaon carries the antistrange quark away.'],
      game: ['It lives seconds here, not a blink, and waits for you. A real one breaks at a random moment.', 'The stripes and the aimed arm are warnings no real decay gives. In the photo all three draw a V. With real lambdas that would happen about one time in four.', 'GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), Λ baryon.","V. D. Hopper and S. Biswas, Physical Review 80, 1099 (1950).","A. Pais, Physical Review 86, 663 (1952).","W. B. Fowler, R. P. Shutt, A. M. Thorndike and W. L. Whittemore, Physical Review 93, 861 (1954).","STAR Collaboration, Nature 548, 62 (2017)."],
};
ente2('lambda', LB_FICHA);

// ===================== en la sala =====================
// Tipo propio m9. Fotón 0,2 como el neutrón (no tiene carga), Gluon doble, W normal (y la W adelanta su V).
// Vuela recto desde el choque, casi invisible, se para, alza los brazos y se rompe a lo largo de una V avisada en el suelo.
// Vive unos segundos y no 262 picosegundos. La escala del juego, no la real. Su reloj es el vuelo (m.vuelo), no el reloj común
const LBS = { hp: 70, vel: 3.2, vuelo0: 1.5, vuelo1: 1.1, vueloMax: 4.2, cerca: 5.4, avisa: 0.8, avisaN: 0.7, avisaW: 0.18, ritmo: 1.6, dano: 15, vB: 26,
  Lp: 8, Lpi: 9, Rp: 26, Rpi: 8.5, abP: 0.24, abPi: 0.62, rP: 0.62, rPi: 0.46, foto: { R: 5.4, sep: 4.2, lado: 2.8 },
  VIO: lbF3(BIBLIA.sabor.s), CLA: lbF3(kitMezcla(BIBLIA.sabor.s, '#ffffff', 0.5)), P3: lbF3(LB_P), PI3: lbF3(LB_PI), AV: lbF3(LB_AV), GR: [0.72, 0.76, 0.86] };
if (typeof m9Tipo === 'function') m9Tipo('lambda', { hp: LBS.hp, r: 0.9, vel: LBS.vel, rs: [20, 6], q: 3, alto: 56, an: 8, at: 12, cd: [2, 3] }, [0.2, 2, 1]);
// La variante vieja choca con el tipo nuevo. Fuera, sin tocar juego.js. La clave KL la hace NACE9.KL
if (typeof VARIANTES !== 'undefined' && VARIANTES.lambda) delete VARIANTES.lambda;
// Se ve decaer para analizarla, como el pión y el kaón. OBSERVA vive en interfaz.js, que va después
setTimeout(() => { try { if (typeof OBSERVA !== 'undefined' && !OBSERVA.lambda) OBSERVA.lambda = ['decaidos', 'Míralo decaer en la sala']; } catch (e) { } }, 0);
const lbFr = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : 'lb15_v90_q0';
const lbS = () => { if (!G.lb15 || G.lb15.g !== G) G.lb15 = { g: G, tV: -9, foto: null, hecha: false, nivel: G.niv }; if (G.lb15.nivel !== G.niv) { G.lb15.nivel = G.niv; G.lb15.hecha = false; } return G.lb15; };
const lbUn = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const lbDentro = (x, y, mg) => Math.abs(x) < LIM.x - mg && y > LIM.y0 + mg && y < LIM.y1 - mg;
const lbPractica = () => { try { const UI = window.__coq && window.__coq.ui; return !!(UI && UI.practica); } catch (e) { return false; } };
// Un arco de circunferencia en el suelo. Una carga en el campo de la cámara de burbujas. k es la curvatura con signo (positiva gira a la izquierda)
function lbArco(O, f0, k, L, paso) { const out = []; for (let s = 0; s <= L + 1e-6; s += paso || 0.35) { const f = f0 + k * s; out.push(Math.abs(k) < 1e-6 ? [O[0] + Math.cos(f0) * s, O[1] + Math.sin(f0) * s] : [O[0] + (Math.sin(f) - Math.sin(f0)) / k, O[1] - (Math.cos(f) - Math.cos(f0)) / k]); } return out; }
// La V entera. b es la bisectriz, sp el lado del protón. El protón se curva a la derecha y el pión negativo a la izquierda (cargas opuestas, mismo imán)
function lbV(O, b, sp, neutro) { const kp = -1 / LBS.Rp, kpi = 1 / LBS.Rpi, fp = b + sp * LBS.abP, fpi = b - sp * LBS.abPi;
  return { O, b, sp, neutro: !!neutro, brazos: [
    { tipo: 'p', f0: fp, k: kp, L: LBS.Lp, r: LBS.rP, col: LBS.P3, pts: lbArco(O, fp, kp, LBS.Lp) },
    { tipo: 'pi', f0: fpi, k: kpi, L: LBS.Lpi, r: LBS.rPi, col: LBS.PI3, pts: lbArco(O, fpi, kpi, LBS.Lpi) }] }; }
// Lo cerca que pasa un brazo de un punto
const lbDistBrazo = (B, x, y) => { let d = 1e9; for (let i = 1; i < B.pts.length; i++) d = Math.min(d, distSeg(x, y, B.pts[i - 1][0], B.pts[i - 1][1], B.pts[i][0], B.pts[i][1])); return d; };
// El plan de la V. Si le toca y estás a tiro, un brazo te pasa por encima (la V abre hacia donde volaba, girada lo justo). Si no, abre hacia donde volaba
function lbPlan(m, apunta) {
  const J = G.J, O = [m.x, m.y], dir = m.dir || [1, 0], h = Math.atan2(dir[1], dir[0]), neutro = m.canal === 'npi0', sp0 = azar() < 0.5 ? 1 : -1;
  if (apunta && !neutro) { const dP = Math.hypot(J.x - O[0], J.y - O[1]), psi = Math.atan2(J.y - O[1], J.x - O[0]);
    for (const tipo of azar() < 0.5 ? ['p', 'pi'] : ['pi', 'p']) for (const sp of [sp0, -sp0]) {
      const k = tipo === 'p' ? -1 / LBS.Rp : 1 / LBS.Rpi, L = tipo === 'p' ? LBS.Lp : LBS.Lpi, x = k * dP / 2; if (Math.abs(x) >= 0.98) continue; const s = 2 * Math.asin(x) / k; if (s > L - 2.4 || s < 1.2) continue;
      const f0 = psi - k * s / 2, b = tipo === 'p' ? f0 - sp * LBS.abP : f0 + sp * LBS.abPi, giro = Math.abs(((b - h) % 6.2832 + 9.4248) % 6.2832 - 3.1416); if (giro > 1.25) continue;
      const V = lbV(O, b, sp, false); V.aim = tipo; return V; } }
  return lbV(O, h + (azar() - 0.5) * 0.5, sp0, neutro);
}
// Empieza el aviso. Se para, alza los brazos y la V se dibuja en el suelo
function lbAvisa(m, V, dur) { m.V = Object.assign(V, { t0: G.t, dur }); m.modo = 'avisa'; m.tm = G.t; m.est = 'ataca'; m.hecho = false; m.q = 0;
  if (V.aim) lbS().tV = G.t; SON.carga && SON.carga(dur + 0.2, m.x, m.y); }
// La rotura. La muerte de verdad de la lambda, con sus proporciones. por es 'vida', 'w' o 'foto'
function lbRompe(m, por) {
  if (m.muerto) return; const J = G.J, t = G.t, k = clave(m), St = lbS(), pr = lbPractica();
  if (m.canal === undefined) m.canal = azar() < LB_DECAY[0].p ? 'ppi' : 'npi0';
  let V = m.V; if (por === 'w' || !V) { const lejos = lbUn(m.x - J.x, m.y - J.y); m.dir = por === 'w' ? lejos : (m.dir || lejos); V = lbV([m.x, m.y], Math.atan2(m.dir[1], m.dir[0]), azar() < 0.5 ? 1 : -1, m.canal === 'npi0'); }
  m.muerto = true; G.decaidos[k] = (G.decaidos[k] || 0) + 1; G.decaen++;
  if (por === 'w') { marcaW(m); mide(k); G.cambiados[k] = (G.cambiados[k] || 0) + 1; evento(2, '*'); SON.cambia && SON.cambia(m.x, m.y); }
  const O = V.O, D = m.canal === 'npi0' ? LB_DECAY[1] : LB_DECAY[0];
  // la V de luz que aparece de golpe. Destello seco en el punto
  SON.decae && SON.decae(O[0], O[1]); tiembla(por === 'foto' ? 2.4 : 1.4); G.destello = Math.max(G.destello, 0.06);
  const p = pies(O[0], O[1], 0.6); chispas(p[0], p[1] - 6, 18, [1, 0.97, 0.9], LBS.CLA, 50, 200, -Math.PI / 2, Math.PI, 120, 0.35, 2);
  efecto({ k: 'onda', x: O[0], y: O[1], z: 0.4, r0: 4, r1: 54, dur: 0.32, col: LBS.CLA, gr: 2 }); efecto({ k: 'luz', x: O[0], y: O[1], z: 0.6, dur: 0.2, col: [1, 0.95, 1], r: 40, fz: 2, lf: 0.7 });
  texto(O[0], O[1] + 2.8, D.rot, D.canal === 'ppi' ? [1, 0.82, 0.6] : LBS.GR);
  const sale = (x, y) => [lbCl(x, -LIM.x + 0.5, LIM.x - 0.5), lbCl(y, LIM.y0 + 0.5, LIM.y1 - 0.5)];
  if (D.canal === 'ppi') {
    // los dos brazos. Una bala que sigue su arco a 26 m/s, pega si te pilla y al final es el monstruo vivo. En la foto los dos se van de la sala
    for (const B of V.brazos) { const vx = Math.cos(B.f0) * LBS.vB, vy = Math.sin(B.f0) * LBS.vB, dano = por === 'w' ? 0 : LBS.dano;
      m9Bala({ x: O[0], y: O[1], vx, vy, w: B.k * LBS.vB, dur: B.L / LBS.vB, r: B.r, dano, hecho: !dano, col: B.col, fuente: 'lambda',
        fin: (b, fuera) => { if (por === 'foto' || pr || fuera) return; const u0 = lbUn(b.vx, b.vy); let q = sale(b.x, b.y); for (let i = 0; i < 8 && Math.hypot(q[0] - J.x, q[1] - J.y) < 2.4; i++) q = sale(q[0] + u0[0] * 0.5, q[1] + u0[1] * 0.5); const n = engendra(B.tipo === 'p' ? 'proton' : 'pion', q[0], q[1], null, B.tipo !== 'p'); if (n.fantasma) return;
          n.cd = ent(1.6, 2.4); n.tCambio = G.t; n.deLambda = G.t; const u = lbUn(b.vx, b.vy); n.kx = u[0] * 4; n.ky = u[1] * 4; if (por === 'w') { n.atur = 1.1 * J.m.atW; n.deW = G.t; } } }); }
  } else if (!pr) {
    // sin V. Neutrón y π⁰ no dejan traza. El neutrón sigue hacia donde volaba y el farol revienta pronto en sus dos fotones, con su aviso
    const u = m.dir || [1, 0], qn = sale(O[0] + u[0] * 1.2, O[1] + u[1] * 1.2), n = engendra('neutron', qn[0], qn[1], null, false);
    if (!n.fantasma) { n.cd = ent(2, 3); n.tCambio = t; n.deLambda = t; n.kx = u[0] * 5; n.ky = u[1] * 5; if (por === 'w') { n.atur = 1.1 * J.m.atW; n.deW = t; } }
    const q0 = sale(O[0] - u[1] * 1.3, O[1] + u[0] * 1.3), f = engendra('bengala', q0[0], q0[1], null, false); if (!f.fantasma) { f.vida9 = por === 'w' ? 2.5 : 0.1 + 0.3 * azar(); f.deLambda = t; f.tCambio = t; }
  }
  m12Fin({ t: 'lambda', tipo: 'v', x: O[0], y: O[1], V, canal: D.canal, por, dur: por === 'foto' ? 6 : 4.5, g: m.d8 ? m.d8.g : 90, d8: m.d8 ? { lr: m.d8.lr } : null, esp: !!m.esp });
  if (por === 'foto' && St.foto) { St.foto.n++; if (St.foto.n === 1) St.foto.t1r = t;
    if (St.foto.n >= 3 && t - St.foto.t1r < 0.2 && !St.foto.dicho) { St.foto.dicho = true; const C = St.foto.C; texto(C[0], C[1] + 4.8, 'Three Vs at once. A bubble chamber photo.', AMAR); tiembla(5); G.destello = Math.max(G.destello, 0.35); SON.hito && SON.hito(); } }
}

// El momento épico. La foto de cámara de burbujas. Un haz de kaones negativos de la sala C cruza a tu lado. En tres puntos del haz un K⁻ choca con un protón
// y saca una lambda (K⁻ p → Λ π⁰, la extrañeza la trae el haz). Las tres vuelan un instante y se rompen a la vez. Seis brazos, uno te pasa por encima. Busca el hueco
function lbFotoPrueba(dt) {
  const St = lbS(), J = G.J, t = G.t; if (St.hecha || St.foto) return;
  if (!G.niv || G.niv < 3 || (G.oleada || 0) < 4 || t < 40 || (G.calma > 0) || lbPractica() || !epicoLibre('foto')) return;      /* el árbitro común mira jefe, élite y los demás momentos */
  if (G.mon.filter(q => !q.muerto).length > 10 || !lbDentro(J.x, J.y, 6.5) || azar() > dt * 0.05) return;
  // el haz pasa a lado de ti. Tres vértices en él, separados 4,2 m. Cada V abre hacia delante en el haz. Se prueban lados hasta que haya un hueco a menos de 2,6 m de ti
  const F = LBS.foto, a = azar() * 6.2832, u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], lado = azar() < 0.5 ? 1 : -1, B0 = [J.x + n[0] * F.lado * lado, J.y + n[1] * F.lado * lado];
  const vs = [-1, 0, 1].map(i => [B0[0] + u[0] * F.sep * i - u[0] * 1.5, B0[1] + u[1] * F.sep * i - u[1] * 1.5]); if (!vs.every(v => lbDentro(v[0], v[1], 1.5))) return;
  let mejor = null;
  for (let prueba = 0; prueba < 12 && !mejor; prueba++) {
    const Vs = vs.map((O, i) => lbV(O, a + (azar() - 0.5) * 0.3, azar() < 0.5 ? 1 : -1, false));
    const pega = (x, y, m) => Vs.some(V => V.brazos.some(B => lbDistBrazo(B, x, y) < B.r + m));
    if (!pega(J.x, J.y, -0.1)) continue;      // uno de los brazos te pasa por encima, así quedarse quieto no vale
    let hueco = null; for (let r = 1.2; r <= 2.6 && !hueco; r += 0.35) for (let k = 0; k < 12 && !hueco; k++) { const an = k * 0.5236, x = J.x + Math.cos(an) * r, y = J.y + Math.sin(an) * r; if (lbDentro(x, y, 1) && !pega(x, y, 0.45)) hueco = [x, y]; }
    if (hueco) mejor = { Vs, hueco }; }
  if (!mejor) return;
  const t1 = t + 1.9, es = G.estres; G.estres = true; St.foto = { t0: t, t1, C: [J.x, J.y], n: 0, dicho: false, haz: { a, B0, u }, hueco: mejor.hueco }; St.hecha = true; epicoToma('foto', t1 - t + 1, () => G.mon.some(o => !o.muerto && o.t === 'lambda' && o.foto));
  mejor.Vs.forEach((V) => { const q = engendra('lambda', V.O[0], V.O[1], null, false); if (q.fantasma) return; q.canal = 'ppi'; q.dir = u.slice(); q.foto = true; q.vuelo = q.vuelo0 = 9; q.visto = t; q.cd = 99; lbAvisa(q, V, t1 - t); q.V.foto = true; });
  G.estres = es; tiembla(2); SON.aviso && SON.aviso(J.x, J.y);
  m12Fin({ t: 'lambda', tipo: 'haz', x: B0[0], y: B0[1], a, dur: 3.2 });
  texto(B0[0], B0[1] + 3.4, 'K⁻ p → Λ π⁰', LBS.CLA);
  if (typeof m9Radio === 'function') m9Radio('Kaon beam from Hall C. Three veils at once. Read the stripes and find the gap.', 'souto', 3.5);
}

// La producción asociada. De un choque sale la lambda con su pareja de extrañeza, espalda con espalda. La lambda es u d s, extrañeza −1.
// La pareja lleva el antiextraño. Un K⁺ (u s̄) tres de cada cuatro, o un K⁰ (d s̄) como en el π⁻ p → Λ K⁰ de 1954. Nunca un K⁻, que también es extraño
function lbNace(sq, c) {
  const J = G.J, aJ = Math.atan2(J.y - c.y, J.x - c.x), a = aJ + (azar() < 0.5 ? 1 : -1) * (0.25 + 0.5 * azar()), k0 = typeof TIPOS !== 'undefined' && TIPOS.kaon0 && azar() < 0.25;
  sq(k0 ? 'kaon0' : 'kaon', false, a + Math.PI);
  const L = sq('lambda', false, a); if (L && !L.fantasma) L.dir = [Math.cos(a), Math.sin(a)];
}
if (typeof NACE9 !== 'undefined') { NACE9.lambda = lbNace; NACE9.KL = lbNace; }

// Hacia dónde mira (direcciones). Volando, por donde va con un reojo hacia ti. Al avisar, por la bisectriz de su V. Cortado se queda como estaba
function lbMira(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90;
  if (m.modo === 'avisa' && m.V) return dirElige(m, { dx: Math.cos(m.V.b), dy: Math.sin(m.V.b), ya: true, hist: 6 });
  if (m.modo === 'vuela' && m.dir) return dirElige(m, { dx: m.dir[0], dy: m.dir[1], hist: 8 });
  return m.d8 ? m.d8.g : 180; }
function lbEstado(m) { const t = G.t;
  if (m.modo === 'cortado') return ['c', Math.floor(t * 7) % 3];
  if (m.modo === 'avisa' && m.V) return ['a', Math.min(3, Math.floor(lbCl((t - m.V.t0) / Math.max(0.2, m.V.dur), 0, 0.999) * 4))];
  if (m.modo === 'vuela') return ['m', Math.floor((((m.dist || 0) / 1.9 + (m.fase || 0)) % 1) * 6)];
  return ['q', Math.floor(t * 1.6 + m.id) % 2]; }
const lbC = (m, st, i, g) => { const C = dirCuadro(LB_VISTAS, g, st, i, 'lb15_v90_q0', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)); C.f = lbFr(C.f); return C; };
// Lo que se ve. Casi nada de lejos, el vidrio y los núcleos de cerca. Al avisar se enciende entero. Un golpe la destapa un momento
function lbAlfa(m) { const J = G.J, t = G.t, d = Math.hypot(J.x - m.x, J.y - m.y), cerca = lbCl(1 - (d - 3.2) / 6.5, 0, 1); let al = 0.26 + 0.6 * cerca;
  if (m.modo === 'avisa' && m.V) al = Math.max(al, 0.55 + 0.45 * lbCl((t - m.V.t0) / m.V.dur, 0, 1));
  if (m.visto !== undefined) al = Math.max(al, 1 - (t - m.visto) / 1.4);
  return lbCl(al, 0.2, 1); }

if (typeof M9 !== 'undefined') M9.lambda = {
  alto0: 0.55,
  get frame0() { return lbFr('lb15_v180_q0'); },
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J, St = lbS();
    if (!m.dir) { const a = Math.atan2(J.y - m.y, J.x - m.x) + (azar() - 0.5) * 1.2; m.dir = [Math.cos(a), Math.sin(a)]; }
    if (m.canal === undefined) m.canal = azar() < LB_DECAY[0].p ? 'ppi' : 'npi0';
    if (m.vuelo === undefined) { m.vuelo0 = m.vuelo = Math.min(LBS.vueloMax, LBS.vuelo0 + LBS.vuelo1 * expo()); m.modo = 'vuela'; m.fase = azar(); m.dist = 0; m.esp = m.dir[0] < 0; }
    if (m.golpe > 0.05) m.visto = t;      // el golpe la destapa
    m12Radio(m, 'lambda', 'Lambdas. You\'ll barely see them. When the air goes wobbly and two stripes draw a V, stand in the gap.', 'souto');
    lbFotoPrueba(dt);
    m.z = 0.55 + 0.12 * Math.sin(t * 2.2 + m.id);
    // la fuerza buena le corta el aviso (danaMonstruo le quita el ataque). Tiembla y vuelve a volar un poco
    if (m.modo === 'avisa' && m.est !== 'ataca') { m.modo = 'cortado'; m.tm = t; if (m.V && m.V.aim) St.tV = t - LBS.ritmo + 0.6; m.V = null; m.foto = false; m.est = 'vive'; m.visto = t; }
    if (m.modo === 'cortado') { if (t - m.tm < 0.75) return; m.modo = 'vuela'; m.vuelo = Math.max(m.vuelo, 0.9); m.vuelo0 = Math.max(m.vuelo0, m.vuelo * 2); }
    if (m.modo === 'vuela') { const v = LBS.vel, x0 = m.x, y0 = m.y; m.x += m.dir[0] * v * dt; m.y += m.dir[1] * v * dt; m.dist += v * dt; m.vuelo -= dt; m.esp = m.dir[0] < 0;
      const pared = !lbDentro(m.x, m.y, 1.2), aTiro = d < LBS.cerca && m.vuelo < m.vuelo0 * 0.6;
      if (pared) { m.x = x0; m.y = y0; }
      if (m.vuelo <= 0 || aTiro || pared) { const ap = !G.fin && t - St.tV > LBS.ritmo && d < 7.6 && !G.mon.some(o => o !== m && !o.muerto && o.t === 'lambda' && o.modo === 'avisa' && o.V && o.V.aim);
        const V = lbPlan(m, ap); lbAvisa(m, V, V.aim ? LBS.avisa : LBS.avisaN); }
      return; }
    if (m.modo === 'avisa') { if (t - m.V.t0 >= m.V.dur) lbRompe(m, m.V.foto ? 'foto' : 'vida'); return; }
  },
  // la rompes a golpes. Deja sus tres quarks atados, uno de ellos extraño, por la ruta de mata de juego.js (q 3)
  mata(m) { m.visto = G.t; return false; },
  W(m) { return !m.muerto; },
  transforma(m) { texto(m.x, m.y + 1.8, 'the W turns its strange quark. Its V comes now', VIOL); lbRompe(m, 'w'); return true; },
  botArma() { return 1; },
  botMueve(m, J, huye, huyeRecta) { const V = m.V; if (V && m.modo === 'avisa' && !V.neutro) for (const B of V.brazos) { const P = B.pts; for (let i = 3; i < P.length; i += 3) huyeRecta(P[i - 3][0], P[i - 3][1], P[i][0], P[i][1], B.r + 1.2, 6, true); } return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, g = S(pies(m.x, m.y)), z = m.z || 0, al = lbAlfa(m);
    const E = lbEstado(m), C = lbC(m, E[0], E[1], lbMira(m));      /* las ocho direcciones. El golpe lo pone m9Spr con su tinte */
    // el aire doblado alrededor. Un anillo tenue que late, y al volar una estela que tiembla detrás
    const c0 = S(pies(m.x, m.y, z + 1.4)); PIN.anilloVivo(c0[0], c0[1], 26 + 3 * Math.sin(t * 3 + m.id), 1.2, LBS.CLA, 0.1 + 0.2 * al);
    if (m.modo === 'vuela' && m.dir) for (let i = 1; i <= 3; i++) { const q = S(pies(m.x - m.dir[0] * i * 0.9, m.y - m.dir[1] * i * 0.9, z + 1.3)); PIN.anilloVivo(q[0], q[1], 14 + 4 * i, 0.8, LBS.VIO, (0.16 - i * 0.04) * (0.4 + al)); }
    PIN.mancha(g[0], g[1] - 1, 20, 6, LBS.VIO, 0.1 + 0.14 * al, 1.4);
    m9Spr(pon, m, C.f, { z, esp: C.esp, alfa: al });
    if (m.modo === 'avisa' && m.V) lbDibujaV(m.V, S, lbCl((t - m.V.t0) / Math.max(0.15, m.V.dur), 0, 1), t);
  },
  // la V que queda en el suelo. Las dos trazas de burbujas con su grosor, el destello de los brazos y el cuerpo que se encoge en el punto. Y el haz de la foto
  finD(f, S, pon) {
    const t = G.t, u = lbCl((t - f.t0) / f.dur, 0, 1);
    if (f.tipo === 'haz') { const al = u < 0.1 ? u / 0.1 : 1 - Math.max(0, (u - 0.7) / 0.3), ux = Math.cos(f.a), uy = Math.sin(f.a), A = S(pies(f.x - ux * 40, f.y - uy * 40, 0.05)), B = S(pies(f.x + ux * 40, f.y + uy * 40, 0.05));
      PIN.linea(A[0], A[1], B[0], B[1], 1.6, LBS.CLA, 0.55 * al, 2, 6, -t * 160); fxBanda(A[0], A[1], B[0], B[1], 3, LBS.VIO, 0.25 * al); return; }
    lbDibujaTraza(f, S, pon, u, t);
  },
};
// Las franjas de la V en la sala. k de 0 a 1, lo que ha crecido el relleno. Amarillo como todos los avisos que pegan, con el color de su carga en el centro.
// La V neutra no pega y casi no se ve, a trazos grises. Neutrón y π⁰ no dejan traza
function lbDibujaV(V, S, k, t) {
  const O = S(pies(V.O[0], V.O[1])), f = k > 0.82 && Math.floor(t * 20) % 2 ? 0.55 : 1;
  PIN.mancha(O[0], O[1] - 3, 10 + 10 * k, 6 + 6 * k, V.neutro ? LBS.GR : BLANCO, 0.3 + 0.5 * k, 1.5);
  for (const B of V.brazos) { const P = B.pts.map(p => S(pies(p[0], p[1]))), n = P.length - 1, w = (B.r + 0.22) * M.PXM, e = m9Suave(k), hasta = Math.max(1, Math.round(n * e));
    if (V.neutro) { for (let i = 1; i <= n; i += 2) PIN.linea(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], 1.4, LBS.GR, 0.35 + 0.3 * k, 1.4); continue; }
    for (let i = 1; i <= n; i += 2) PIN.sombra(P[i][0], P[i][1], w * 1.3, w * 0.9, (0.24 + 0.16 * k));      // el suelo se oscurece debajo
    for (let i = 1; i <= n; i++) { const a = P[i - 1], b = P[i]; PIN.linea(a[0], a[1], b[0], b[1], 1, LBS.AV, (0.16 + 0.14 * k) * f, w * 2); }      // el área entera, tenue
    for (let i = 1; i <= hasta; i++) { const a = P[i - 1], b = P[i]; fxRelleno(a[0], a[1], b[0], b[1], w * 0.95, LBS.AV, (0.42 + 0.45 * k) * f, 0); PIN.linea(a[0], a[1], b[0], b[1], Math.max(1.4, w * 0.4), B.col, (0.5 + 0.5 * k) * f, 1.6); }
    for (const s of [-1, 1]) { let px = null, py = null; for (let i = 0; i <= n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, x = P[i][0] - dy / L * w * s, y = P[i][1] + dx / L * w * s * M.SE; if (px !== null) PIN.linea(px, py, x, y, 1.4, LBS.AV, (0.5 + 0.4 * k) * f, 1.8); px = x; py = y; } }      // los bordes
    const fin = P[hasta]; PIN.mancha(fin[0], fin[1], 9, 6, B.col, 0.7 * k, 1.5); }
  foco(O[0] + CX, O[1] + CY, 30, LBS.VIO, 0.5 + 0.8 * k, 0.3 * k);
}
// Lo que queda tras romperse. La V de luz de golpe y después las dos trazas de burbujas. La del protón gruesa y apretada, porque ioniza más,
// y la del pión fina y suelta. Así de distintas se ven en las placas. En la foto siguen hasta la pared. Sin V en el canal neutro, solo el destello y la V gris que se apaga
function lbDibujaTraza(f, S, pon, u, t) {
  const V = f.V, ed = t - f.t0, al = u < 0.7 ? 1 : (1 - u) / 0.3, O = S(pies(f.x, f.y, 0.05));
  if (V && !V.neutro) for (const B of V.brazos) {
    let P = B.pts; if (f.por === 'foto') { if (!B.ext) { const L = 30, q = lbArco(V.O, B.f0, B.k, L, 0.35); let c = q.length; for (let i = 0; i < q.length; i++) if (!lbDentro(q[i][0], q[i][1], -0.5)) { c = i; break; } B.ext = q.slice(0, c); } P = B.ext; }
    const vis = Math.min(P.length, Math.ceil(P.length * lbCl(ed / (f.por === 'foto' ? 0.8 : 0.26), 0, 1))), gr = B.tipo === 'p';
    for (let i = 1; i < vis; i++) { const a = S(pies(P[i][0], P[i][1], 0.05)); if (lbH(i, gr ? 3 : 7) > (gr ? 0.9 : 0.55)) continue; PIN.mancha(a[0], a[1], gr ? 4 : 2.6, gr ? 4 : 2.6, B.col, (gr ? 0.75 : 0.55) * al, 1.4); if (gr && i % 2) PIN.mancha(a[0], a[1], 1.8, 1.8, [0.15, 0.08, 0.02], 0.6 * al, 1.2); else if (i % 3 === 0) PIN.mancha(a[0], a[1], 1.6, 1.6, BLANCO, 0.5 * al, 1.2); }
    if (ed < 0.3) { const k = 1 - ed / 0.3; for (let i = 1; i < vis; i++) { const a = S(pies(P[i - 1][0], P[i - 1][1], 0.3)), b = S(pies(P[i][0], P[i][1], 0.3)); PIN.linea(a[0], a[1], b[0], b[1], gr ? 3 : 2, BLANCO, k, 2.4); PIN.linea(a[0], a[1], b[0], b[1], 1, B.col, k, 1.4, 0, 0); } } }      // la V de luz que aparece de golpe
  else if (V && ed < 1.2) { const k = 1 - ed / 1.2; for (const B of V.brazos) { const P = B.pts.map(p => S(pies(p[0], p[1]))); for (let i = 1; i < P.length; i += 2) PIN.linea(P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], 1.2, LBS.GR, 0.4 * k, 1.3); } }
  // el destello seco en el punto, una estrella blanca y violeta
  if (ed < 0.35) { const k = 1 - ed / 0.35, r = 10 + 30 * (1 - k); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.2; PIN.linea(O[0] - Math.cos(a) * r, O[1] - 12 - Math.sin(a) * r * 0.8, O[0] + Math.cos(a) * r, O[1] - 12 + Math.sin(a) * r * 0.8, i % 2 ? 1.4 : 2.2, i % 2 ? LBS.CLA : BLANCO, k, 2.2); }
    PIN.mancha(O[0], O[1] - 12, 26 * k + 6, 22 * k + 6, LBS.VIO, k, 1.5); foco(O[0] + CX, O[1] + CY - 12, 44, LBS.CLA, 1.6 * k, 0.6 * k); }
  // el cuerpo que se encoge en el punto de la V
  const v = ed / 0.4; if (v < 1) { const p = pies(f.x, f.y, 0.55), C = lbC(f, 'x', Math.min(3, Math.floor(v * 4)), f.g === undefined ? 90 : f.g);
    pon({ f: C.f, mx: p[0], my: p[1], alto: 56, ex: 1, ey: 1, esp: C.esp, alfa: 1 - v * 0.6, tinte: f.por === 'w' ? [VIOL[0], VIOL[1], VIOL[2], 0.6 * (1 - v)] : [1, 0.97, 1, 0.45 * (1 - v)], amb: AMB_S, rs: [20, 6], z: 0.55, gx: f.x, gy: f.y, orden: pant(f.x, f.y)[1], ente: { t: 'lambda', anti: false } }); }
}

// La ficha vieja del cuaderno sigue con la clave lambda, así el guardado de quien ya vio lambdas sigue contando. Textos en inglés para el aviso y la práctica
if (typeof FICHAS !== 'undefined' && FICHAS.lambda) { Object.assign(FICHAS.lambda, { n: 'Veil Golem', real: 'Lambda', spr: 'lb15_v135', cuadro: 'lb15_v135_q0', tinte: null, carga: '0',
  aviso: 'Almost invisible. Two yellow stripes mark its V on the floor. Step into the gap. Gluon.',
  practica: { fuerza: 1, n: 3, quien: 'varela',
    que: ['The veil is a lambda. Up, down and strange quarks, and no charge at all.', 'With no charge it leaves no track. You see it only when it breaks.'],
    ataca: ['It stops and raises its arms. Two yellow stripes draw a V on the floor.', 'The V snaps open along them. Step into the gap between the arms.'],
    mata: ['Three quarks, so the Gluon does double and cuts the warning.', 'The W turns its strange quark and makes it break at once, away from you.'],
    meta: 'Your turn. Measure three lambdas. Run over their quarks.' } }); }
