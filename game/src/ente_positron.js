// El positrón, la antichispa de Souto.

// Es el gemelo del electrón (ente_chispa.js). La misma gota de plasma, en el rosa de aniquilación de la biblia, con contorno naranja de carga positiva
// y una cresta que es un rizo de luz, la traza de una carga en el imán de una cámara de niebla, que se enrosca al revés. Su firma es ese giro al revés.
// En la partida sigue siendo el tipo chispa con anti (así cuentan igual el cuaderno, la carga del choque, la W y la aniquilación dirigida),
// pero su paso, su dibujo, su muerte y su mundo viven aquí, con cinco enganches de una línea (juego.js y dibuja.js).
// Tres partes. El dibujo (po16Dibuja y po16Pinta, que usan la ficha y el horneado de las ocho vistas), la ficha ente2 y la sala.
'use strict';

// ===================== el cuerpo =====================
// Todo en texeles, con el pie en (0, 0) y la cara hacia la derecha. El cuerpo es el del electrón (ch15Forma, misma H y mismo R). Gemelo de verdad.
// sentido es hacia dónde se enrosca el rizo de la cresta. El electrón lleva un rayo en zigzag. El positrón gira al revés que él en todo lo que gira.
const PO16 = { H: 23, R: 9.5, fr: 0.42, sentido: -1 };
// Ocho vistas dibujadas, sin espejo. El rizo tiene sentido de giro, y en espejo se enroscaría al revés, como el de una carga negativa.
// th es hacia dónde mira la gota, en grados desde la cámara. 225, 270 y 315 son el otro lado de verdad, con la luz que sigue arriba a la izquierda.
const PO16_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180, 225: -44, 270: -64, 315: -136 };
function po16Vista(V) { const th = (PO16_TH[V] !== undefined ? PO16_TH[V] : 64) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si, p: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si, -a * si + d * co] }; }
// La paleta. El plasma es el rosa de aniquilación de la biblia (BIBLIA.aniq) en tres tonos y un brillo. Nada escrito a mano fuera de las mezclas
let PO16_PAL = null;
function po16Pal() { if (PO16_PAL) return PO16_PAL; const A = BIBLIA.aniq;
  return (PO16_PAL = { med: kitMezcla(A, '#9a0868', 0.42), osc: kitMezcla(A, '#24021e', 0.6), cla: kitMezcla(A, '#ffe0f4', 0.42), bri: '#fff2fb', halo: kitMezcla(A, '#ffffff', 0.72), luz: A }); }
const po16h = (n) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

// La cresta. Un rizo de luz que sale de la cabeza y se enrosca, como la traza de una carga en el imán de una cámara de niebla.
// Se enrosca siempre hacia la izquierda por arriba (sentido contrario a las agujas del reloj en la pantalla), en las ocho vistas. Por eso se dibujan las ocho y no hay espejo.
// Una gota de luz recorre el rizo de la base a la punta, como la partícula que va dejando su traza. Con la carga el rizo se aprieta, da más vueltas y se enciende.
// Devuelve los puntos en la pantalla, del pie del tallo a la punta, y dónde va la gota
function po16Rizo(P, H, t) {
  const ch = P.ch === undefined ? 6 : P.ch; if (ch < 0.6) return null;
  const k = Math.min(1.5, ch / 6), R0 = (P.hr === undefined ? 3.3 : P.hr + 0.2) * Math.min(1, 0.6 + 0.4 * k), vueltas = 0.92 + (P.vueltas || 0), lean = (P.lean || 0), y0 = -H + 1.2;
  const cx = 0.9 * PO16.sentido, cy = y0 - 0.35 * k - R0, f0 = -Math.PI / 2 + 0.25, span = vueltas * 6.2832, pts = [[0, y0]];
  // el tallo sube de la coronilla y entra en el rizo por abajo. Algo menos de una vuelta, con el centro abierto para que se lea
  for (let j = 0; j <= 24; j++) { const u = j / 24, f = f0 - PO16.sentido * u * span, r = R0 * (1 - 0.52 * u), x = cx + r * Math.cos(f), y = cy - r * Math.sin(f); pts.push([x, y]); }
  const sh = (x, y) => [x + lean * (y0 - y) * 0.22, y];
  const out = pts.map(q => sh(q[0], q[1])), g = ((P.gotaT === undefined ? t : P.gotaT) / 0.7) % 1;
  return { pts: out, gota: out[Math.min(out.length - 1, Math.floor(g * out.length))], tip: out[out.length - 1] };
}
// Pinta un positrón con los parámetros P. Lo usan la vitrina, los cuadros de la sala y el electrón de las escenas, que se pinta con ch15Dibuja.
// Con P.vista se pinta en su vista de la sala (las ocho). La gota es redonda. Lo que gira de verdad es lo de encima.
// La cara, el rizo que se echa hacia donde va, la punta que se queda atrás, la espalda con su surco de luz, y el núcleo.
function po16Dibuja(c, K, P) {
  const R = P.R || PO16.R, H = P.H || PO16.H, cy = -H + R, L = po16Pal(), t = P.t || 0, br = P.brillo || 0;
  const T = P.col ? { osc: K.mezcla(P.col, '#1a0218', 0.55), med: P.col, cla: K.mezcla(P.col, '#ffffff', 0.4), bri: '#ffffff' } : { osc: L.osc, med: L.med, cla: L.cla, bri: L.bri };
  const tono = (x) => br ? K.mezcla(x, '#ffffff', Math.min(1, br)) : x, Vw = P.vista !== undefined ? po16Vista(P.vista) : null, si = Vw ? Vw.si : 1, co = Vw ? Vw.co : 0, Vh = Vw || po16Vista(90);
  const dX = Vw ? (P.dx || 0) * si : (P.dx || 0), dY = (P.dy || 0) + (Vw ? -(P.dx || 0) * co * 0.25 : 0);
  c.save(); c.translate(dX, dY); c.translate(0, -H * 0.5); c.rotate((P.rot || 0) * si); c.scale((P.sx || 1) * (P.esc || 1), (P.sy || 1) * (P.esc || 1)); c.translate(0, H * 0.5);
  const tip = (P.tip || 0) * si;
  // el rizo. Se pinta encima de la cabeza, después del cuerpo. La carga (cresta) lo enciende
  const cr = P.cresta === undefined ? 0.25 : P.cresta, Rz = po16Rizo(Object.assign({}, P, { lean: (P.lean || 0) * si }), H, t);
  // el cuerpo en tres tonos y un brillo, con la luz arriba a la izquierda
  c.fillStyle = tono(T.osc); ch15Forma(c, R, H, tip); c.fill();
  c.save(); ch15Forma(c, R, H, tip); c.clip();
  c.fillStyle = tono(T.med); c.save(); c.translate(-0.9, -1); c.translate(0, cy); c.scale(0.86, 0.88); c.translate(0, -cy); ch15Forma(c, R, H, tip, 0.8); c.fill(); c.restore();
  c.fillStyle = tono(T.cla); c.beginPath(); c.arc(-R * 0.36, cy - R * 0.32, R * 0.5, 0, 6.2832); c.fill();
  // el plasma gira por dentro, al revés que el del electrón. Dos remolinos y un filamento que baja a la punta
  const sw = -(P.swirl === undefined ? t * 3.2 : P.swirl) * (co < -0.3 ? -1 : 1); c.lineWidth = 1; c.strokeStyle = tono(T.cla);
  c.beginPath(); c.arc(0.5, cy + 1.5, R * 0.62, sw, sw + 1.7); c.stroke(); c.strokeStyle = tono(K.mezcla(T.cla, '#ffffff', 0.4)); c.beginPath(); c.arc(0.5, cy + 1.5, R * 0.34, -sw * 1.6 + 2, -sw * 1.6 + 3.1); c.stroke();
  c.strokeStyle = tono(T.cla); c.beginPath(); c.moveTo(0, cy + R * 0.7); c.lineTo(tip * 0.5 + Math.round(Math.sin(t * 11) * 1.2), cy + R * 1.3); c.lineTo(tip, -1.5); c.stroke();
  // la espalda. El rizo baja por detrás como un surco de luz que se tuerce, y debajo la nuca más oscura
  if (Vw && co < -0.05) { const k = Math.min(1, -co * 1.4);
    c.fillStyle = tono(K.mezcla(T.med, T.osc, 0.55 * k)); c.beginPath(); c.ellipse(-R * si * 0.42, cy + R * 0.62, R * (0.42 + 0.3 * k), R * 0.24, 0, 0, 6.2832); c.fill();
    for (let j = 0; j <= 8; j++) { const ph = 0.1 + j * 0.16, tw = Math.sin(j * 0.7 + t * 2) * 1.2 * PO16.sentido, q = Vw.p(tw, -R * Math.sin(ph), -cy + R * Math.cos(ph)); if (q[2] < 0.4) continue; const an = k > 0.6 ? (j < 5 ? 2 : 1) : 1, x = Math.round(q[0] - an / 2);
      c.fillStyle = tono(T.osc); c.fillRect(x + an, Math.round(q[1]), 1, 2);
      c.fillStyle = tono(j < 4 ? K.mezcla(T.cla, '#ffffff', 0.35 + 0.4 * k) : T.cla); c.fillRect(x, Math.round(q[1]), an, 2); }
    if (k > 0.5) { c.fillStyle = tono(T.osc); for (const [a, h] of [[-4, -cy - 2], [4, -cy - 1], [-2.5, -cy + 4], [3, -cy + 5]]) { const d = -Math.sqrt(Math.max(0, R * R - a * a - (h + cy) * (h + cy))), q = Vw.p(a, d, h); if (q[2] > 1.5) c.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); } } }
  c.restore();
  c.fillStyle = tono(T.bri); c.fillRect(Math.round(-R * 0.6), Math.round(cy - R * 0.62), 2, 2); c.fillRect(Math.round(-R * 0.6) + 2, Math.round(cy - R * 0.62) - 1, 1, 1);
  // la punta parpadea como una llama, a veces suelta una gota
  if (P.gota !== false && po16h(Math.floor(t * 9)) < 0.3) { c.fillStyle = tono(T.cla); c.fillRect(Math.round(tip) - 1 + (po16h(Math.floor(t * 9) + 3) < 0.5 ? 0 : 1), -1, 1, 1); }
  // el núcleo, un punto blanco con su halo rosa. Elemental, sin piezas
  if (P.nucleo !== false && Vw && co < -0.3) { const ny = Math.round(cy + R * 0.68); c.fillStyle = T.cla; c.fillRect(-2, ny - 1, 4, 2); c.fillRect(-1, ny - 2, 2, 4); c.fillStyle = L.halo; c.fillRect(-1, ny - 1, 2, 2); }
  else if (P.nucleo !== false) { const ny = Math.round(cy + R * 0.68), lat = Math.floor(t * 7) % 3; c.fillStyle = T.cla;
    if (lat === 0) { c.fillRect(2, ny, 1, 1); c.fillRect(-3, ny - 1, 1, 1); c.fillRect(0, ny - 3, 1, 1); c.fillRect(-1, ny + 2, 1, 1); } else if (lat === 1) { c.fillRect(2, ny - 1, 1, 1); c.fillRect(-3, ny, 1, 1); c.fillRect(-1, ny - 3, 1, 1); c.fillRect(0, ny + 2, 1, 1); }
    c.fillStyle = L.halo; c.fillRect(-2, ny - 1, 4, 2); c.fillRect(-1, ny - 2, 2, 4); c.fillStyle = '#ffffff'; c.fillRect(-1, ny - 1, 2, 2); }
  // dos ojos grandes, los del electrón
  if (P.ojos !== false && !Vw) K.ojos(c, 1, Math.round(cy - 1.5), 8, 2.4, P.estado || 'pose', P.mira === undefined ? 1 : P.mira, t);
  else if (P.ojos !== false) { const mi = Math.max(-1, Math.min(1, si * 0.9 + (P.ojeo || 0) * (0.4 + 0.6 * Math.max(0, co))));
    for (const s of [-1, 1]) { const q = Vw.p(s * 4, 7, -cy + 1.5); if (q[2] < 1.2) continue; ch16Ojo(c, q[0], Math.round(cy - 1.5), 2.4, Math.min(1, 0.35 + q[2] / 6), P.estado || 'pose', mi, t, s); } }
  // el rizo, con el oscuro debajo, el tono medio y el filo claro, y la gota que lo recorre. Con la carga suelta chispas rosas por la punta
  if (Rz) { const Q = Rz.pts, linea = (col, w, d) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(Q[0][0] + d, Q[0][1] + d); for (let i = 1; i < Q.length; i++) c.lineTo(Q[i][0] + d, Q[i][1] + d); c.stroke(); };
    linea(tono(T.osc), 2.6, 0.3); linea(tono(T.med), 1.9, 0); linea(tono(K.mezcla(T.cla, '#ffffff', 0.25 + 0.6 * cr)), 0.9, -0.35);
    const px = Math.round(Rz.tip[0]), py = Math.round(Rz.tip[1]); c.fillStyle = cr > 0.55 ? '#ffffff' : tono(T.cla); c.fillRect(px - 1, py - 1, 2, 2);
    if (P.gota !== false && cr < 0.9) { const gx = Math.round(Rz.gota[0]), gy = Math.round(Rz.gota[1]); c.fillStyle = '#ffffff'; c.fillRect(gx - 1, gy - 1, 2, 2); }
    if (cr > 0.55) { c.fillStyle = K.mezcla(L.halo, '#ffffff', cr - 0.5); c.fillRect(px - 2, py - 1, 1, 2); c.fillRect(px + 1, py - 1, 1, 2); c.fillRect(px - 1, py - 2, 2, 1); c.fillRect(px - 1, py + 1, 2, 1); }
    for (let i = 0; i < (P.chispas || 0); i++) { const s = Math.floor(t * 24) * 7 + i * 13, a = po16h(s) * 6.283, d = 3 + po16h(s + 1) * 3; c.fillStyle = i % 2 ? '#ffffff' : L.halo; c.fillRect(Math.round(px + Math.cos(a) * d), Math.round(py + Math.sin(a) * d), 1, 1 + (i % 3 === 0 ? 1 : 0)); } }
  c.restore();
}
// Una traza de cámara de niebla. Gotas de dos texeles a lo largo de un arco que se enrosca. De (x0, y0), con rumbo a0 y curvatura w (radianes por texel).
// k de 0 a 1 es lo que ya se ha dibujado, como en la foto, que la traza se forma detrás de la partícula
function po16Traza(c, x0, y0, a0, w, L, k, col, paso) { paso = paso || 3; let x = x0, y = y0, a = a0; c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';      /* gruesa, para que el filo del kit no se coma el color */
  for (let s = 0; s < L * k; s += 1) { const xa = x, ya = y; x += Math.cos(a); y += Math.sin(a); a += w; if (Math.floor(s) % (paso + 2) < 2) { c.beginPath(); c.moveTo(xa, ya); c.lineTo(x, y); c.stroke(); } } return [x, y, a]; }
// La ondulación de cuando una fuerza lo atraviesa. Se pinta aparte y se copia por filas desplazadas
function po16Onda(c, K, P, amp, t) { const L = po16Onda.c || (po16Onda.c = document.createElement('canvas')); L.width = 96; L.height = 80; const q = L.getContext('2d'); q.clearRect(0, 0, 96, 80); q.save(); q.translate(48, 70); po16Dibuja(q, K, P); q.restore();
  for (let r = 0; r < 80; r += 2) c.drawImage(L, 0, r, 96, 2, -48 + Math.round(Math.sin(r * 0.5 - t * 24) * amp), r - 70, 96, 2); }
// Un antinucleón para la captura de la W. Bola de tres tonos con sus tres antiquarks, cian, magenta y amarillo
function po16Antinucleon(c, K, x, y, r, col, t) { K.bola(c, x, y, r, col); const Q = [K.BIBLIA.color.C, K.BIBLIA.color.M, K.BIBLIA.color.Y]; for (let i = 0; i < 3; i++) { const a = -1.57 + i * 2.094 - t * 2; c.fillStyle = Q[i]; c.fillRect(Math.round(x + Math.cos(a) * r * 0.45) - 1, Math.round(y + Math.sin(a) * r * 0.45) - 1, 2, 2); } }
// El electrón de las escenas, pequeño y algo apagado. Es el de ente_chispa.js, tal cual
function po16Electron(c, K, x, y, esc, t, mira, o) { if (typeof ch15Dibuja !== 'function') return; ch15Dibuja(c, K, Object.assign({ estado: 'avanza', t: t + 2.1, esc, mira, dx: x, dy: y, gota: false, ch: 4, cresta: 0.3 }, o || {})); }

// La vitrina. Diez estados. o.extra.sala pide el cuadro limpio para el atlas, sin el electrón de las escenas y sin trazas
const PO16_DUR = { nace: 1.1, avanza: 3, avisa: 0.8, ataca: 0.8, recibe: 0.55, atraviesa: 0.5, cortado: 0.7, transforma: 1.4, muere: 1.4, pose: 2.4 };
const po16Mira = (t, s) => { const v = po16h(Math.floor(t * 3.3) + (s || 0)); return v < 0.45 ? 1 : v < 0.7 ? -1 : 0.3; };
function po16Pinta(c, e, te, caja, o) {
  const K = o.kit, u = o.u, t = o.t, sala = o.sala, P = { estado: e, t, mira: 1, cresta: 0.22, ch: 6, vista: o.vista, ojeo: o.ojeo || 0 }, A = K.BIBLIA;
  const hop = (f, alto) => { const s = Math.sin(f * Math.PI); P.dy = -Math.round(s * alto); if (f < 0.1 || f > 0.92) { P.sy = 0.8; P.sx = 1.2; P.tip = 0; } else if (f < 0.3) { P.sy = 1.12; P.sx = 0.9; } else { P.sy = 1.03; P.sx = 0.98; } };
  if (e === 'nace') {
    // nace de un fotón que se convierte en un par. El fotón llega ondulando, en el vértice se parte y el electrón se enrosca hacia un lado y el positrón hacia el otro
    const vx = -2, vy = -14;
    if (u < 0.32 && !sala) { const k = u / 0.32, x1 = -46 + 44 * k; c.strokeStyle = A.fuerza.foton; c.lineWidth = 1.4; c.beginPath(); for (let x = -46; x <= x1; x += 1) { const y = vy + Math.sin(x * 0.7 - t * 30) * 2; x === -46 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
      c.fillStyle = '#fff6d0'; c.fillRect(Math.round(x1) - 1, vy - 1, 3, 3); return; }
    const k = sala ? u : (u - 0.32) / 0.68;
    if (!sala && k < 0.85) { const ke = Math.min(1, k / 0.85), a = 2.4 + ke * 3.2; po16Traza(c, vx, vy, -0.9, 0.09, 40, ke, '#2a7ab0', 3); po16Traza(c, vx, vy, -2.3, -0.09, 40, ke, K.mezcla(A.aniq, '#5a0a40', 0.3), 3);
      po16Electron(c, K, vx + Math.cos(a) * 18 * ke - 3, vy + 6 + Math.sin(a) * 9 * ke, 0.5 + 0.2 * (1 - ke), t, -1, { ojos: ke < 0.7 }); }
    const g = Math.min(1, k / 0.8), ob = 1 + 0.18 * Math.sin(Math.min(1, g) * Math.PI) * (g > 0.6 ? 1 : 0);
    P.esc = Math.max(0.12, (0.15 + 0.85 * (1 - Math.pow(1 - g, 3))) * ob); P.brillo = Math.max(0, 1 - k * 1.5); P.ch = k > 0.5 ? 6 * (k - 0.5) / 0.5 : 0; P.ojos = k > 0.45; P.mira = 0.3;
    if (!sala) { P.dx = Math.round(vx * (1 - g)); P.dy = Math.round((vy + 10) * (1 - g)) - Math.round(3 * (1 - g)); } else P.dy = -Math.round(4 * (1 - g)); }
  else if (e === 'avanza') { const f = sala ? o.fase : (te / PO16.fr) % 1; hop(f, 6); P.lean = sala ? 1 : Math.cos(te * 1.2) > 0 ? 1 : -1; P.rot = 0.1 * P.lean * Math.sin(f * Math.PI); P.mira = sala ? 1 : po16Mira(t); P.cresta = 0.2 + 0.1 * Math.sin(t * 9); P.tip = Math.round(-P.lean * Math.sin(f * Math.PI) * 2);
    // la firma en la ficha. La foto de un par en una cámara de niebla dentro de un imán. Las dos trazas salen del mismo punto y se curvan al revés.
    // La del electrón, azul, se va hacia arriba. La suya, rosa, baja y se enrosca hasta él
    if (!sala && te > 1.0 && te < 2.4) { const k = Math.min(1, (te - 1.0) / 0.7), x0 = -38, y0 = -12;
      c.strokeStyle = A.fuerza.foton; c.lineWidth = 1.2; c.beginPath(); for (let x = -48; x <= x0; x += 1) { const y = y0 + Math.sin(x * 0.8 - t * 30) * 1.5; x === -48 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
      po16Traza(c, x0, y0, -0.25, -0.05, 44, k, '#2a7ab0', 3); po16Traza(c, x0, y0, 0.4, -0.022, 44, k, K.mezcla(A.aniq, '#5a0a40', 0.3), 3); } }
  else if (e === 'avisa') { const k = sala ? o.carga : u; P.cresta = 0.35 + 0.65 * k; P.ch = 6 + 1.5 * k; P.vueltas = 0.2 * k; P.gotaT = t * (1 + 2.5 * k); P.chispas = Math.round(1 + 4 * k); P.dx = Math.round(Math.sin(t * 50) * (0.4 + k)); P.sy = 1 - 0.1 * k; P.sx = 1 + 0.07 * k; P.brillo = 0.18 * k;
    if (sala && o.lock !== undefined) { const L = o.lock; P.brillo = 0.15 + 0.55 * L; P.gotaT = t * (2 + 6 * L); P.vueltas = 0.25 * L; P.cresta = 1; P.chispas = 4; P.sx = 1 + 0.12 * Math.sin(L * 20); P.sy = 2 - P.sx; P.lean = 1.6 * L; P.rot = 0.12 * L; P.mira = 1; } }
  else if (e === 'ataca') { const k = sala ? o.carga : u;
    if (k < 0.22) { const a = k / 0.22; P.sy = 1 + 0.14 * a; P.sx = 1 - 0.08 * a; P.cresta = 1; P.ch = 7.5 + a; P.vueltas = 0.25; P.gotaT = t * 4; P.chispas = 5; P.brillo = 0.2 + 0.2 * a; }
    else if (k < 0.55) { const a = (k - 0.22) / 0.33; P.cresta = 1; P.ch = 8.5 - 2.5 * a; P.brillo = 0.5 * (1 - a); P.sy = 0.86 + 0.06 * a; P.sx = 1.14 - 0.06 * a; P.dx = -Math.round(3 * Math.sin(a * Math.PI)); P.chispas = 3;
      if (!sala) { const s = Math.floor(t * 30); ch15Rayo(c, 0, -PO16.H - 11, 44, -3, s, 2.4, po16Pal().halo); ch15Rayo(c, 0, -PO16.H - 11, 44, -3, s, 1, '#ffffff'); ch15Rayo(c, 0, -PO16.H - 11, 30, -18, s + 40, 1, A.aniq); } }
    else { const a = (k - 0.55) / 0.45; P.cresta = 0.1; P.ch = 4 + 2 * a; P.sy = 0.92 + 0.08 * a; P.sx = 1.08 - 0.08 * a; P.dx = -Math.round(2 * (1 - a)); if (a < 0.6) { c.fillStyle = '#b08aa8'; c.fillRect(Math.round(1 + a * 3), Math.round(-PO16.H - 8 - a * 8), 2, 2); c.fillRect(Math.round(-1 - a * 2), Math.round(-PO16.H - 11 - a * 7), 1, 1); } } }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.4); P.dx = -Math.round(11 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * (1 - u * 0.4)); P.dy = -Math.round(5 * Math.sin(Math.min(1, u * 1.6) * Math.PI)); P.rot = -0.45 * k; P.sx = 1 + 0.25 * k; P.sy = 1 - 0.2 * k; P.brillo = 0.55 * k; P.cresta = 0; P.ch = 4; P.mira = -1;
    for (let i = 0; i < 4 && u < 0.6; i++) { c.fillStyle = i % 2 ? '#ffffff' : po16Pal().halo; c.fillRect(Math.round(P.dx + 8 + u * 22 + i * 3), Math.round(-14 - (i - 1.5) * 4 - u * 8 * (i - 1.5)), 2, 1); } }
  else if (e === 'atraviesa') { P.mira = Math.floor(t * 4) % 2 ? 1 : -1; P.cresta = 0.3; po16Onda(c, K, P, 2.6 * (1 - u) + 0.6 * Math.sin(u * 9), t); return; }
  else if (e === 'cortado') { P.rot = Math.sin(te * 15) * 0.28 * (1 - 0.5 * u); P.cresta = 0; P.ch = Math.max(1, 7 - 7 * u); P.hr = 3.5 + 1 * u; P.sy = 0.94; P.mira = Math.sin(t * 10) > 0 ? 1 : -1;
    for (let i = 0; i < 3; i++) { const v = (u * 1.4 + i * 0.3) % 1; c.fillStyle = i === 1 ? '#906a88' : '#c4a4bc'; c.fillRect(Math.round(Math.sin(v * 6 + i) * 2 + i - 1), Math.round(-PO16.H - 6 - v * 12), v < 0.5 ? 2 : 1, v < 0.5 ? 2 : 1); } }
  else if (e === 'transforma') {
    // la W junta al positrón con un antiprotón. Sale un antineutrón y se va un antineutrino. Es la captura del electrón al revés
    const pr = u < 0.35 ? 40 - 26 * (u / 0.35) : 14, k = Math.max(0, Math.min(1, (u - 0.35) / 0.25)), deb = A.debil;
    if (u < 0.6) { P.lean = 1.5 * k; P.dx = Math.round(10 * k * k); P.esc = 1 - 0.75 * k; P.col = K.mezcla(po16Pal().med, deb, Math.min(1, k * 1.5)); P.sx = 1 + 0.6 * k; P.sy = 1 - 0.3 * k; P.mira = 1; P.cresta = 0.4 + 0.6 * k; P.ch = 6 - 5 * k; P.brillo = 0.3 * k; po16Dibuja(c, K, P); }
    const nuc = u < 0.6 ? K.invierte(A.nucleon.p) : K.mezcla('#ffffff', K.invierte(A.nucleon.n), Math.min(1, (u - 0.6) / 0.15));
    if (u > 0.5 && u < 0.72) { c.fillStyle = deb; const r = Math.round(4 + (u - 0.5) * 50); for (let i = 0; i < 8; i++) { const a = i * 0.785 - u * 3; c.fillRect(Math.round(pr + Math.cos(a) * r), Math.round(-8 + Math.sin(a) * r * 0.8), 2, 2); } }
    po16Antinucleon(c, K, pr, -7, 6.5, nuc, t); if (u >= 0.6) K.ojos(c, pr + 1, -9, 6, 1.6, 'pose', -1, t);
    if (u >= 0.6) { const v = (u - 0.6) / 0.4, nx = pr - 6 - v * 52, ny = -14 - v * 30; c.fillStyle = '#ffd8f0'; for (let i = 0; i < 4; i++) c.fillRect(Math.round(nx + i * 3), Math.round(ny + i * 1.8), 2, 1); c.fillRect(Math.round(nx - 1), Math.round(ny - 1), 2, 3); }
    return; }
  else if (e === 'muere') {
    // la aniquilación. Llega un electrón, los dos giran uno alrededor del otro cada vez más deprisa y se apagan en un punto blanco.
    // De ese punto salen los dos fotones de 511 keV espalda con espalda, que los pinta el kit con su nombre
    const Mx = 7, My = -11;
    if (u < 0.62) { let px = 0, py = 0, ex = 34, ey = -2;
      if (u < 0.3) { const k = u / 0.3, e2 = k * k * (3 - 2 * k); ex = 34 - 21 * e2; ey = -2 - 4 * Math.sin(k * Math.PI); px = Math.round(2 * e2); }
      else { const k = (u - 0.3) / 0.32, a = k * k * 7.5 + 0.2, r = 7 * (1 - k); px = Mx - Math.cos(a) * r; py = (My + 11) - Math.sin(a) * r * 0.45; ex = Mx + Math.cos(a) * r; ey = (My + 11) + Math.sin(a) * r * 0.45; }
      const k2 = Math.max(0, (u - 0.3) / 0.32), sh = 1 - 0.45 * k2;
      if (!sala) po16Electron(c, K, ex, ey, 0.8 * sh, t, -1, { brillo: 0.6 * k2, ojos: k2 < 0.6, estado: 'avisa', cresta: 0.6 });
      P.dx = Math.round(px); P.dy = Math.round(py); P.esc = sh; P.brillo = 0.7 * k2; P.cresta = 0.4 + 0.6 * k2; P.gotaT = t * (1 + 5 * k2); P.chispas = Math.round(4 * k2); P.ojos = k2 < 0.6; P.mira = 1; P.estado = 'avisa'; P.lean = 1;
      po16Dibuja(c, K, P); }
    if (u > 0.5 && u < 0.78) { const k = (u - 0.5) / 0.28, r = Math.round(2 + 8 * Math.sin(k * Math.PI)); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(Mx, My, r, 0, 6.2832); c.fill();
      c.fillStyle = po16Pal().halo; for (let i = 0; i < 6; i++) { const a = i * 1.047 + k * 2; c.fillRect(Math.round(Mx + Math.cos(a) * (r + 3)), Math.round(My + Math.sin(a) * (r + 3)), 2, 2); } }
    return; }
  else if (e === 'pose') { const f = te % 1.2, sal = f < 0.42 ? f / 0.42 : -1; if (sal >= 0) hop(sal, 4); else { P.sy = 1 + 0.03 * Math.sin(t * 5); P.sx = 2 - P.sy; } P.mira = po16Mira(t, 5); P.cresta = 0.25 + 0.25 * Math.max(0, Math.sin(t * 2.3)); P.chispas = Math.sin(t * 2.3) > 0.8 ? 2 : 0; P.ch = 6 + Math.round(Math.max(0, Math.sin(t * 2.3)) * 1.5); P.tip = Math.round(Math.sin(t * 4) * 1); }
  po16Dibuja(c, K, P);
}

// ===================== las ocho vistas de la sala =====================
// Ocho vistas dibujadas con po16Dibuja y horneadas con juego/ente_vistas.mjs, sin espejo, porque el rizo tiene sentido de giro.
// Por vista ocho de saltito (m), diez de la chispa (a, seis de aviso con el rizo que se aprieta y cuatro del rayo) y seis de la aniquilación
// (x, el positrón que se enciende y se enrosca mientras gira con su electrón). El golpe por código (tinte y aplastado de m9Spr).
// La muerte es el punto blanco y los dos fotones que pinta la sala. Nombres po16_v<vista>_<estado><i>, como po16_v270_m3. Todo es luz.
const PO16_OJEO = [0, 0, 1, 1, 0, -1, -1, 0];
const PO16_VISTAS = { pre: 'po16', v: [0, 45, 90, 135, 180, 225, 270, 315], lado: 90, n: { m: 8, a: 10, x: 6 }, pases: ['color'], emis: 'todo',
  hornea(v, st, i) {
    if (st === 'm') return { e: 'avanza', te: 0.1, t: 0.3 + i * 0.13, extra: { sala: 1, fase: i / 8, ojeo: PO16_OJEO[i] } };
    if (st === 'a') return i < 6 ? { e: 'avisa', te: 0.1, t: 0.3 + 0.07 * i, extra: { sala: 1, carga: i / 5 } } : { e: 'ataca', te: 0.1, t: 0.3 + 0.05 * (i - 6), extra: { sala: 1, carga: [0.3, 0.45, 0.65, 0.9][i - 6] } };
    if (st === 'x') return { e: 'avisa', te: 0.1, t: 0.31 + 0.037 * i, extra: { sala: 1, carga: 1, lock: i / 5 } };
    return null; } };

// ===================== la ficha =====================
ente2('positron', {
  familia: 'antimateria', papel: 'normal', nivel: 1,
  n: 'Antispark', real: 'Positron', simbolo: 'e⁺',
  carga: 1, masaMeV: 0.51099895, vidaS: Infinity, quarks: [], sabor: null, lepton: 'e',
  clase: 'diminuto', anti: true, gemelo: 'chispa', monstruo: 'antichispa', vistas: PO16_VISTAS,
  vitrina: { pinta: po16Pinta, dur: PO16_DUR, estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'] },
  pruebas: {
    foton: { efecto: 'doble', linea: 'Double damage, and it is thrown far. It has the small mass of an electron and the same charge with the sign flipped.' },
    gluon: { efecto: 'atraviesa', linea: 'It passes through. The gluon acts only on quarks, and a positron has none.' },
    w: { efecto: 'transforma', linea: 'Next to an antiproton the W fuses them. Out come an antineutron and an antineutrino.' },
    z: { efecto: 'normal', linea: 'The Z pushes it. It stays a positron.' },
  },
  decay: [], aniquila: ['gamma', 'gamma'],
  ficha: { lema: 'The first antiparticle ever found.', que: 'The electron with its charge flipped. When the two meet, both vanish into two flashes of light, flying apart in opposite directions.',
    dato: 'Hospital PET scanners use positrons. They catch the two photons from each meeting with an electron and draw a line between them. Many lines build an image of the body.', masaComp: '1/1836 of a proton',
    beat: { foton: 'Strong', gluon: 'Immune', w: 'Changes it', z: 'Normal' } },
  tabs: {
    caso: { cab: 'CASE FILE e⁺ 26. NIGHT 7. HALL D.', vis: 'Magenta drops hopping like Sparks, circling the other way. When one met a Spark, both turned into light.',
      varela: 'Positron. The same mass as the electron, 1/1836 of a proton, with one unit of positive charge. Paul Dirac predicted it from his equation. Carl Anderson saw one in 1932, curving the wrong way after crossing a lead plate.',
      souto: 'Antisparks. They move like Sparks but circle the other way. When one meets a Spark, step off the line between them.',
      tu: (st) => 'Seen ' + (st.vistos || 0) + '. Measured ' + (st.medidos || 0) + '. ' + ((st.cambiados || 0) ? 'The W fused ' + st.cambiados + ' with antiprotons. ' : '') + 'Every one I stopped ended as two photons.',
      frag: { n: 26, arco: 3, noche: 7, sala: 'D', txt: 'Night 7. Varela broke the seals on Hall D. Its counters work like a hospital PET scanner, drawing a line between two photons back to back. Tonight they drew me walking through Hall B, one second late.' } },
    physics: [['What it is', 'The antiparticle of the electron. Same mass, but positive charge. Alone it lasts forever. It only vanishes when it meets an electron.'],
      ['Why two photons', 'They meet almost at rest. All their mass becomes two flashes of light, back to back, so their pushes cancel.']],
    hall: [['In the hall', 'It hops and fires like a Spark, but circles you the other way. Opposite charges attract, so it drifts toward Sparks.'],
      ['The line', 'When the two lock, a white line crosses the hall. Two photons fly along it to the walls. Step off the line.']],
    history: { fecha: '1932', quien: 'Carl Anderson', donde: 'Caltech, Pasadena', imagen: 'A cloud chamber track bending through a lead plate',
      txt: ['Dirac\'s equation of 1928 had solutions with negative energy. In 1931 Dirac said they meant an antielectron.',
        'In August 1932 Anderson photographed cosmic rays in a cloud chamber inside a magnet. One track crossed a 6 mm lead plate and lost most of its energy there. It curled more tightly after the plate, which showed which way it was going. The bend said positive. Nobel Prize, 1936.'] },
    rigour: { real: ['Its mass, charge and stability come from the official particle tables. Its mass matches the electron to 8 parts in a billion.', 'When they wipe each other out, two flashes fly off in opposite directions. Hospital PET scanners draw a line through each pair.', 'Anderson saw it bend the wrong way through a lead plate in 1932.'],
      game: ['A real positron throws no lightning. Opposite charges do attract, but not this strongly over metres.', 'A real positron slows down first and often pairs up with an electron for a moment, forming an atom called positronium. Here it flies straight in and always gives two photons.', 'The white line warns half a second ahead, and a burst of three pairs is staged. Real photons give no notice.', 'No machine keeps what it measures. GALICERN, Varela and Souto are fictional.'] },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), leptons.","P. A. M. Dirac, Proceedings of the Royal Society A 117, 610 (1928).","P. A. M. Dirac, Proceedings of the Royal Society A 133, 60 (1931).","C. D. Anderson, Science 76, 238 (1932).","C. D. Anderson, Physical Review 43, 491 (1933).","Nobel Prize in Physics 1936, Carl D. Anderson, nobelprize.org.","S. D. Bass et al., Reviews of Modern Physics 95, 021002 (2023)."],
});
// El cuaderno y la práctica. La clave sigue siendo antichispa (FICHAS.antichispa y ORDEN_FICHAS), así quien ya tenía positrones vistos los conserva
if (typeof FICHAS !== 'undefined' && FICHAS.antichispa) Object.assign(FICHAS.antichispa, { n: 'Antispark', real: 'Positron', cuadro: 'po16_v135_m0', tinte: null, aviso: 'Antimatter. When it meets a Spark, two photons cross the hall. Step off the line.',
  practica: { fuerza: 0, n: 3, quien: 'varela',
    que: ['The magenta spark is a positron, the antielectron. Same mass, opposite charge.', 'Matter and antimatter are born in pairs. It comes with its electron.'],
    ataca: ['It fires a bolt like a Spark. Its curl turns the other way.', 'When it locks onto a Spark a white line crosses the hall. Step off it.'],
    mata: ['Charge and no quarks, so the Photon does double and pushes it far.', 'Push it into a Spark. The two photons fly out along the line, back to back.'],
    meta: 'Your turn. Get rid of three positrons. Electron crashes count.',
    sale: (x, y, desde) => { const a = azar() * 6.283; engendra('chispa', clamp(x - Math.cos(a) * 3.5, -22, 22), clamp(y - Math.sin(a) * 3.5, -9.5, 9.5), desde); return engendra('chispa', clamp(x + Math.cos(a) * 3.5, -22, 22), clamp(y + Math.sin(a) * 3.5, -9.5, 9.5), desde, true); },
    cuenta: (G) => (G.medidos.antichispa || 0) + (G.aniq || 0) } });
if (typeof CAUSAS !== 'undefined') CAUSAS.positron = CAUSAS.positron || ['A positron bolt got you', 'The ring on the floor marks where it lands. Step out of it.'];
if (typeof CAUSAS !== 'undefined') CAUSAS.par511 = CAUSAS.par511 || ['Two flashes of light got you', 'When a positron locks onto an electron, a white line crosses the hall. Step off it.'];

// ===================== en la sala =====================
// Cinco enganches de una línea con typeof. juego.js, en el paso de los monstruos (positronPaso), en mata (positronMuere) y en el mundo (positronMundo).
// dibuja.js, en los monstruos (positronSala) y en el mundo (positronDibujaMundo). El tipo sigue siendo chispa con anti.
// Movimiento. Salta como el electrón, entre 6 y 10 m de ti, y te rodea al revés que el electrón más cercano. Los positrones se repelen entre sí
// y a los electrones los atrae la carga opuesta (Coulomb, hasta 5,5 m). En un campo (la arma del campo) se curva al revés que el electrón.
// La chispa, con el mismo aviso y el mismo ritmo común que la del electrón (CH15S.ritmo), pero rosa.
// La aniquilación. Si un electrón queda a menos de 1,9 m, los dos se enganchan y giran juntos 0,75 s. Una línea blanca cruza la sala. Después
// salen los dos fotones de 511 keV espalda con espalda hasta las paredes, que se encienden como los contadores de un PET. Pegan a quien esté en la línea.
// Su muerte medida. Se para en el suelo, se aniquila con un electrón de la materia y dos fotones sin daño llegan a las paredes.
// El momento épico (nivel 3 en adelante, una vez). Un fotón se convierte en tres pares. Los electrones se enroscan hacia un lado y los positrones
// hacia el otro, después se buscan y se aniquilan en cadena. Tres líneas, una pasa por donde estás.
const PO16S = { atrae: 5.5, k: 9, capta: 1.9, gira: 0.75, dano: 16, danoEp: 14, danoN1: 12, cdN1: 1.8, danoMon: 18, toque: 16, rastro: 1.1, hit: 0.6, maxPares: 4,
  ep: { nivel: 3, ola: 5, cada: 12, pares: 3, sale: 1.1, paso: 0.6, vivos: 11 }, luz: [1, 0.36, 0.78], blanco: [1, 0.97, 0.93], fot: [1, 0.93, 0.78], pel: [1, 0.42, 0.3] };
const po16S = () => G.po16 || (G.po16 = { pares: [], fot: [], lor: [], muertes: [], ep: null, epHecho: false, tEp: 0, sentido: 1, tSent: -9 });
// Un electrón libre para engancharse. Vivo, sin marca de la W, ni en el anillo, ni ya enganchado
function po16Libre(o) { if (!o || o.muerto || o.t !== 'chispa' || o.anti || o.est !== 'vive' || o.sale || o.po16 || (typeof marcado === 'function' && marcado(o))) return false;
  const A = G.ch15 && G.ch15.anillo; return !(A && A.ids && A.ids.includes(o.id)); }
// El sentido en que te rodea. Al revés que el electrón más cercano, como dos cargas opuestas en el mismo imán. Si no hay ninguno, el que traía
function po16Sentido(m) { const S = po16S(); if (G.t - S.tSent > 0.5) { S.tSent = G.t; let mejor = null, bd = 16; for (const o of G.mon) { if (o.muerto || o.t !== 'chispa' || o.anti) continue; const d = Math.hypot(o.x - G.J.x, o.y - G.J.y); if (d < bd) { bd = d; mejor = o; } }
    if (mejor) S.sentido = -(mejor.lat || (mejor.id % 2 ? 1 : -1)); } return S.sentido; }
// El paso de un positrón. Devuelve true si lo ha hecho. Lo llama juego.js en el bucle de monstruos, tras el empujón
function positronPaso(m, dt) {
  const T = TIPOS.chispa, J = G.J, t = G.t, S = po16S();
  if (m.est === 'nace') { m.q += dt / m.dur; const u = Math.min(1, m.q); m.x = m.ox + (m.nx - m.ox) * u; m.y = m.oy + (m.ny - m.oy) * u; m.z = 1.0 * (1 - u) + 2.4 * 4 * u * (1 - u);
    if (u >= 1) { m.est = 'vive'; m.z = 0; m.cae = 0; const p = pies(m.x, m.y); chispas(p[0], p[1] - 2, 12, ROSA_P, ROSA, 30, 80, -Math.PI / 2, 1.5, 160, 0.3); efecto({ k: 'onda', x: m.x, y: m.y, z: 0, r0: 20, r1: 46, dur: 0.6, col: ROSA_P, gr: 2 }); }
    return true; }
  if (m.po16) { m.x = clamp(m.x, -LIM.x, LIM.x); m.y = clamp(m.y, LIM.y0, LIM.y1); return true; }      // enganchado a su electrón o en el par del momento épico. Lo mueve positronMundo
  if (m.atur > 0) { m.atur -= dt; m.x = clamp(m.x, -LIM.x, LIM.x); m.y = clamp(m.y, LIM.y0, LIM.y1); return true; }
  const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.001, ux = dx / d, uy = dy / d;
  // el rastro de la cámara de niebla, unas gotas detrás
  if (!m.po16tr) m.po16tr = []; if (t - (m.po16trT || -9) > 0.07) { m.po16trT = t; m.po16tr.push([m.x, m.y, t]); while (m.po16tr.length && t - m.po16tr[0][2] > PO16S.rastro) m.po16tr.shift(); }
  if (m.est === 'ataca') { m.q += dt / (m.durA || T.dur); po16Ataque(m, ux, uy); if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(T.cd[0], T.cd[1]) * (G.niv === 1 ? PO16S.cdN1 : 1); m.z = 0; }      /* en el nivel 1 dispara menos, que es la noche de aprender */ m.x = clamp(m.x, -LIM.x, LIM.x); m.y = clamp(m.y, LIM.y0, LIM.y1); return true; }
  // te toca a ti, que también eres materia. Se aniquila en tu cuerpo y los dos fotones salen de ti
  if (d < T.r + 0.55) { m.muerto = true; m.po16fin = 'toque'; const a = azar() * 6.283; po16Fotones(m.x, m.y, a, { dano: 0, deMon: m }); danaJugador(PO16S.toque, m.x, m.y, PO16S.blanco, 'aniquilación'); SON.gamma && SON.gamma(m.x, m.y); return true; }
  const fase = ((t / PO16.fr + m.id * 0.37) % 1), hop = Math.max(0, Math.sin(fase * Math.PI)), lat = po16Sentido(m);
  const s = d < 6 ? -1 : d > 10 ? 1 : 0; let vx = (ux * s - uy * lat * 0.85) * T.vel * hop, vy = (uy * s + ux * lat * 0.85) * T.vel * hop;
  // Coulomb. Los positrones se repelen y los electrones lo atraen. Al más cercano, si queda a menos de 1,9 m, se engancha
  let rx = 0, ry = 0, par = null, bp = PO16S.capta;
  for (const o of G.mon) { if (o === m || o.muerto || o.t !== 'chispa' || o.est === 'nace' || o.sale) continue; const ex = m.x - o.x, ey = m.y - o.y, dd = Math.hypot(ex, ey); if (dd < 0.01) continue;
    if (o.anti) { if (dd > 5.5) continue; const f = Math.min(7, PO16S.k / Math.max(0.6, dd * dd)); rx += ex / dd * f; ry += ey / dd * f; continue; }
    if (dd > PO16S.atrae || !po16Libre(o)) continue; const f = Math.min(9, PO16S.k / Math.max(0.5, dd * dd)); rx -= ex / dd * f; ry -= ey / dd * f;
    o.x += ex / dd * Math.min(2.2, f * 0.25) * dt; o.y += ey / dd * Math.min(2.2, f * 0.25) * dt; m.po16atr = o.id; m.po16atrT = t;      // el electrón también se acerca, despacio
    if (dd < bp) { bp = dd; par = o; } }
  if (par && S.pares.length < PO16S.maxPares) { po16Engancha(m, par, null); return true; }
  vx += rx * (0.5 + 0.5 * hop); vy += ry * (0.5 + 0.5 * hop);
  // la chispa, con el ritmo común de los electrones. Como mucho dos chispas a la vez en la sala
  const W = typeof ch15S === 'function' ? ch15S() : S, ritmo = typeof CH15S !== 'undefined' ? CH15S.ritmo : 1.4;
  if (m.cd <= 0 && d > 4 && d < 15 && t >= (W.ataG || 0) && !G.tutorial && G.mon.filter(o => o.t === 'chispa' && o.est === 'ataca' && !o.muerto).length < 2) { W.ataG = t + ritmo; m.durA = 0; empieza(m); }
  m.x += vx * dt; m.y += vy * dt; m.dist = (m.dist || 0) + Math.hypot(vx, vy) * dt; m.anda = Math.hypot(vx, vy) > 0.1; m.esp = dx < 0;
  // en el campo lo cargado gira. El positrón al revés que el electrón (GIRO.chispa)
  if (t < G.campo && typeof GIRO !== 'undefined' && GIRO.chispa) { const vg = GIRO.chispa; m.x += (-uy * vg - ux * vg * 0.35) * dt; m.y += (ux * vg - uy * vg * 0.35) * dt; m.dist += vg * dt; }
  m.x = clamp(m.x, -LIM.x, LIM.x); m.y = clamp(m.y, LIM.y0, LIM.y1);
  return true;
}
// La chispa. La misma que la del electrón (TIEMPOS.chispa). Fija donde estás y el rayo cae 0,6 s después. 12 de daño
function po16Ataque(m, ux, uy) {
  const J = G.J, q = m.q, TM = TIEMPOS.chispa;
  if (!m.fijo && q >= TM.fija) { m.fijo = true; m.bx = J.x; m.by = J.y; }
  if (!m.hecho && q >= TM.golpe) { m.hecho = true; SON.rayo && SON.rayo(m.bx, m.by); m.tRayo = G.t; tiembla(1.5); if (Math.hypot(J.x - m.bx, J.y - m.by) < 1.0 || distSeg(J.x, J.y, m.x, m.y, m.bx, m.by) < 0.4) danaJugador(12, m.x, m.y, PO16S.luz, 'positron');
    efecto({ k: 'luz', x: m.bx, y: m.by, z: 0.3, dur: 0.16, col: PO16S.luz, r: 30, fz: 2.2, lf: 0.9 }); const p = pies(m.bx, m.by); chispas(p[0], p[1] - 3, 16, [1, 0.9, 0.97], PO16S.luz, 50, 180, -Math.PI / 2, 1.4, 240, 0.25); efecto({ k: 'quema', x: m.bx, y: m.by, dur: 1.2 }); m.kx -= ux * 5; m.ky -= uy * 5; }
}
// Se engancha a su electrón. ep es el par del momento épico (con su ángulo y su daño)
function po16Engancha(p, e, ep) {
  const S = po16S(), cx = (p.x + e.x) / 2, cy = (p.y + e.y) / 2, r0 = Math.max(0.4, Math.hypot(p.x - e.x, p.y - e.y) / 2), a0 = Math.atan2(p.y - cy, p.x - cx);
  const ang = ep && ep.ang !== undefined ? ep.ang : azar() * 6.283;
  const P = { p, e, t0: G.t, dur: PO16S.gira, cx, cy, r0, a0, ang, ep: !!ep, dano: ep ? PO16S.danoEp : G.niv === 1 ? PO16S.danoN1 : PO16S.dano };
  p.po16 = P; e.po16 = P; p.est = 'vive'; p.q = 0; e.est = 'vive'; e.q = 0; e.fijo = false; e.atur = Math.max(e.atur || 0, PO16S.gira + 0.2); e.cd = Math.max(e.cd || 0, 2);
  S.pares.push(P); try { if (typeof SON !== 'undefined' && SON.carga) SON.carga(PO16S.gira, cx, cy); } catch (err) { }
  return P;
}
// La aniquilación. Bookkeeping de juego.js (aniquila) con el ángulo de su línea, la aniquilación dirigida, la cadena y los dos fotones
function po16Aniquila(P) {
  const a = P.p, b = P.e, x = P.cx, y = P.cy, J = G.J; a.po16 = null; b.po16 = null;
  const dirigida = [a, b].some(q => G.t - (q.empuje || -9) < 3.5) || Math.hypot(J.x - x, J.y - y) < 5;
  a.muerto = b.muerto = true; a.po16fin = 'par'; G.total += 2; G.aniq++; mide(clave(a)); mide(clave(b)); evento(5); if (dirigida && typeof combo === 'function') combo(1, x, y, 2);
  if (G.t - G.tAniq < 4) { G.cadena++; for (let i = 0; i < G.cadena; i++) evento(5, a.t); texto(x, y + 1.4, 'chain x' + (G.cadena + 1), BLANCO); } else G.cadena = 0; G.tAniq = G.t;
  po16Fotones(x, y, P.ang, { dano: P.dano, ep: P.ep, de: [a, b] });
  tiembla(P.ep ? 3 : 2.5); G.destello = Math.max(G.destello, 0.3); try { SON.gamma(x, y); } catch (err) { }
  efecto({ k: 'luz', x, y, z: 0.8, dur: 0.3, col: BLANCO, r: 40, fz: 2.4, lf: 0.9 }); efecto({ k: 'aniq', x, y, z: 0.8, dur: 0.5, r: 1.2 });
  const pp = pies(x, y, 0.8); chispas(pp[0], pp[1], 18, BLANCO, [1, 0.8, 0.95], 60, 220, 0, Math.PI, 0, 0.5);
}
// Hasta dónde llega una línea desde (x, y) por el ángulo a. Hasta la pared de la sala, que es el detector
function po16Pared(x, y, a) { const c = Math.cos(a), s = Math.sin(a); let L = 99; if (c > 1e-6) L = Math.min(L, (LIM.x - x) / c); if (c < -1e-6) L = Math.min(L, (-LIM.x - x) / c); if (s > 1e-6) L = Math.min(L, (LIM.y1 - y) / s); if (s < -1e-6) L = Math.min(L, (LIM.y0 - y) / s); return Math.max(0.5, L); }
// Los dos fotones de 511 keV, espalda con espalda, de (x, y) hasta las paredes. o.dano pega a quien esté en la línea, una vez.
// Con daño pegan también a lo que tiene carga en su línea, como los rayos gamma de juego.js. Sin daño solo se ven (la muerte medida)
function po16Fotones(x, y, a, o) {
  o = o || {}; const S = po16S(), J = G.J, L1 = po16Pared(x, y, a), L2 = po16Pared(x, y, a + Math.PI), c = Math.cos(a), s = Math.sin(a);
  const F = { x, y, a, L1, L2, t0: G.t, dano: o.dano || 0, ep: !!o.ep, suave: !o.dano && !o.deMon };
  if (o.dano) { const x1 = x + c * L1, y1 = y + s * L1, x2 = x - c * L2, y2 = y - s * L2;
    if (distSeg(J.x, J.y, x1, y1, x2, y2) < PO16S.hit) { if (danaJugador(o.dano, x, y, PO16S.blanco, 'par511')) F.pega = true; }
    for (const m of G.mon.slice()) { if (m.muerto || m.po16 || (o.de && o.de.includes(m)) || m.est === 'nace' || !TABLA[0][m.t] || (TIPOS[m.t] && TIPOS[m.t].jefe) || m.t === 'nucleo') continue;
      const ex = m.x - x, ey = m.y - y, sl = ex * c + ey * s, pe = Math.abs(ex * s - ey * c); if (sl < L1 && sl > -L2 && pe < (TIPOS[m.t].r || 0.5) + 0.35) danaMonstruo(m, 0, PO16S.danoMon * J.m.danF, x, y); } }
  S.fot.push(F); S.lor.push({ x1: x + c * L1, y1: y + s * L1, x2: x - c * L2, y2: y - s * L2, x, y, t0: G.t, suave: F.suave });
  while (S.lor.length > 14) S.lor.shift();
  return F;
}
// La muerte medida. Lo llama juego.js en mata. Se para, se aniquila con un electrón del suelo y salen dos fotones que no pegan
function positronMuere(m, fuerza) { if (!m || m.po16fin) return; const S = po16S(); m.po16fin = 'medido'; if (m.po16) { const P = m.po16; if (P.e && P.e !== m) { P.e.po16 = null; P.e.atur = 0.2; } if (P.p && P.p !== m) { P.p.po16 = null; } S.pares = S.pares.filter(q => q !== P); m.po16 = null; }
  S.muertes.push({ x: m.x, y: m.y, t0: G.t, a: azar() * 6.283, hecho: false }); }
// Una vez por paso. Los pares enganchados, los fotones, las líneas que se apagan y el momento épico
function positronMundo(dt) {
  const S = G.po16; if (!S && !po16Debe()) return; const W = po16S(), t = G.t;
  // los pares que giran juntos
  for (const P of W.pares.slice()) { const a = P.p, b = P.e;
    if (!a || !b || a.muerto || b.muerto) { if (a && !a.muerto) { a.po16 = null; } if (b && !b.muerto) { b.po16 = null; b.atur = 0.2; } W.pares = W.pares.filter(q => q !== P); continue; }
    const k = clamp((t - P.t0) / P.dur, 0, 1), th = P.a0 + PO16.sentido * (3 * k + 11 * k * k), r = Math.max(0.12, P.r0 * Math.pow(1 - k, 1.3));
    a.x = P.cx + Math.cos(th) * r; a.y = P.cy + Math.sin(th) * r * 0.8; b.x = P.cx - Math.cos(th) * r; b.y = P.cy - Math.sin(th) * r * 0.8; b.atur = Math.max(b.atur || 0, 0.1); a.z = 0.2 * k; b.z = 0.2 * k;
    if (k >= 1) { W.pares = W.pares.filter(q => q !== P); po16Aniquila(P); } }
  // la muerte medida, los dos fotones que no pegan
  for (const D of W.muertes) if (!D.hecho && t - D.t0 > 0.12) { D.hecho = true; po16Fotones(D.x, D.y, D.a, { dano: 0 }); try { SON.gamma(D.x, D.y); } catch (err) { } }
  W.muertes = W.muertes.filter(D => t - D.t0 < 0.6); W.fot = W.fot.filter(F => t - F.t0 < 0.6); W.lor = W.lor.filter(l => t - l.t0 < 3.2);
  po16Epico(dt);
}
const po16Debe = () => G.mon.some(m => m.t === 'chispa' && m.anti && !m.muerto) || (G.niv >= PO16S.ep.nivel);
// ----- el momento épico. Un fotón que se convierte en tres pares -----
function po16Epico(dt) {
  const W = po16S(), C = PO16S.ep, J = G.J, t = G.t;
  if (!W.ep) {
    if (W.epHecho || !(G.niv >= C.nivel) || (G.oleada || 0) < C.ola || G.oleada >= (typeof NIV_OLAS !== 'undefined' ? NIV_OLAS : 10) || G.tutorial || G.calma > 0) return;
    try { const UI = window.__coq && window.__coq.ui; if (UI && UI.practica) return; } catch (err) { }
    if (G.mon.filter(m => !m.muerto).length > C.vivos || azar() > dt / C.cada || typeof epicoLibre !== 'function' || !epicoLibre('pet')) return;
    po16EpicoSale(); return; }
  const E = W.ep, ed = t - E.t0;
  if (E.fase === 'sale') {      // los dos enjambres se enroscan al revés desde el vértice, como un par en una cámara de niebla
    for (const q of E.q) { const m = q.m; if (!m || m.muerto) continue; const sp = 10 * Math.max(0, 1 - ed / C.sale) + 0.8; q.a += q.w * dt * (0.6 + 1.6 * ed / C.sale); m.x = clamp(m.x + Math.cos(q.a) * sp * dt, -LIM.x + 0.5, LIM.x - 0.5); m.y = clamp(m.y + Math.sin(q.a) * sp * dt, LIM.y0 + 0.5, LIM.y1 - 0.5);
      if (!m.anti) m.atur = Math.max(m.atur || 0, 0.1); if (Math.hypot(m.x - q.pts[q.pts.length - 1][0], m.y - q.pts[q.pts.length - 1][1]) > 0.35) q.pts.push([m.x, m.y]); if (q.pts.length > 40) q.pts.shift(); }
    if (ed >= C.sale) { E.fase = 'busca'; E.t1 = t; } }
  else if (E.fase === 'busca') {      // se buscan en cadena, un par cada 0,6 s
    for (let i = 0; i < E.n; i++) { const p = E.q[i * 2 + 1].m, e = E.q[i * 2].m, P = E.pp[i]; if (P) continue; if (!p || !e || p.muerto || e.muerto) { E.pp[i] = 'roto'; for (const q of [p, e]) if (q && !q.muerto) { q.po16 = null; q.cd = Math.max(q.cd || 0, 2); q.atur = 0; } continue; }
      const sale = t - E.t1 >= C.paso * i, dd = Math.hypot(p.x - e.x, p.y - e.y);
      if (!sale) { e.atur = Math.max(e.atur || 0, 0.1); continue; }
      if (dd < 1.4) { p.po16 = null; e.po16 = null; const cx = (p.x + e.x) / 2, cy = (p.y + e.y) / 2, ang = i === 0 ? Math.atan2(J.y - cy, J.x - cx) : E.angs[i]; E.pp[i] = po16Engancha(p, e, { ang }); continue; }
      const v = 7 * dt / dd; p.x += (e.x - p.x) * v; p.y += (e.y - p.y) * v; e.x += (p.x - e.x) * v; e.y += (p.y - e.y) * v; e.atur = Math.max(e.atur || 0, 0.1); }
    if (E.pp.every(P => P) && !W.pares.some(P => P.ep)) { E.fase = 'fin'; E.t2 = t; } }
  if (E.fase === 'fin' && t - E.t2 > 0.6 || ed > 14) { for (const q of E.q) if (q.m && !q.m.muerto && q.m.po16 && q.m.po16.t0 === undefined) { q.m.po16 = null; q.m.cd = Math.max(q.m.cd || 0, 2); } W.ep = null; }
}
// Lo lanza. Tres pares desde un vértice a unos 7 m de ti, a un lado, dentro de la sala
function po16EpicoSale() {
  const W = po16S(), C = PO16S.ep, J = G.J; let V = null;
  for (let k = 0; k < 16 && !V; k++) { const a = (k % 2 ? Math.PI : 0) + (azar() - 0.5) * 1.1, x = J.x + Math.cos(a) * 7, y = J.y + Math.sin(a) * 7;      /* de lado, que en la pantalla cabe más a lo ancho */ if (Math.abs(x) < LIM.x - 6 && y > LIM.y0 + 4 && y < LIM.y1 - 4) V = { x, y }; }
  if (!V) return; const libres = 18 - G.mon.filter(m => !m.muerto).length, n = Math.min(C.pares, Math.floor(libres / 2)); if (n < 2) return;
  W.epHecho = true; const b = Math.atan2(J.y - V.y, J.x - V.x) + Math.PI / 2, q = [];
  for (let i = 0; i < n; i++) for (const an of [false, true]) { const m = engendra('chispa', V.x, V.y, null, an); if (m.fantasma) continue; m.cd = 3; m.kx = m.ky = 0; m.tCambio = G.t; m.po16 = { ep: true };
    const a = b + (an ? Math.PI : 0) + (i - (n - 1) / 2) * 0.55; q.push({ m, a, w: an ? -2.2 : 2.2, pts: [[V.x, V.y]] }); }
  const angs = [0]; for (let i = 1; i < n; i++) angs.push(azar() * 6.283);
  W.ep = { t0: G.t, fase: 'sale', V, n, q, pp: new Array(n).fill(null), angs };
  epicoToma('pet', C.sale + 2, () => !!W.ep);
  efecto({ k: 'luz', x: V.x, y: V.y, z: 0.6, dur: 0.35, col: PO16S.fot, r: 70, fz: 2.6, lf: 1 }); efecto({ k: 'onda', x: V.x, y: V.y, z: 0.4, r0: 6, r1: 90, dur: 0.5, col: BLANCO, gr: 2 }); tiembla(2.5); G.destello = Math.max(G.destello, 0.25);
  texto(V.x, V.y + 2.4, 'pair burst. Three pairs from one photon', PO16S.fot); try { SON.gamma(V.x, V.y); SON.aviso && SON.aviso(V.x, V.y); } catch (err) { }
  if (typeof m9Radio === 'function') m9Radio('One photon, two sparks, and one of them is anti. When they meet, get off the line.', 'souto', 4.5);
}
// Para las pruebas. Lo lanza ya en la partida en curso, si hay sitio
function po16EpicoPrueba() { const W = po16S(); W.epHecho = false; W.ep = null; po16EpicoSale(); return !!W.ep; }

// ----- lo que se pinta -----
// Hacia dónde mira. Salta de lado y te mira, como el electrón (peso 2). Al avisar te mira. Enganchado mira a su electrón
function po16Rumbo(m) {
  if (m.est === 'nace') return m.d8 ? m.d8.g : dirElige(m, { mira: G.J, ya: true });
  const P = m.po16; if (P && P.e && P.e !== m && !P.e.muerto) return dirElige(m, { mira: P.e, ya: true, hist: 6 });
  if (P && P.ep) return dirElige(m, { hist: 8 });
  if (m.est === 'ataca') return dirElige(m, { mira: G.J, ya: true, hist: 6 });
  return dirElige(m, { hacia: G.J, peso: 2, hist: 20 });
}
// El cuadro de cada momento, de las ocho vistas
function po16Cuadro(m, t) {
  let st = 'm', i = Math.floor(((t / PO16.fr + m.id * 0.37) % 1) * 8);
  const P = m.po16; if (P && P.t0 !== undefined) { st = 'x'; i = Math.min(5, Math.floor(clamp((t - P.t0) / P.dur, 0, 1) * 6)); }
  else if (m.est === 'ataca') { st = 'a'; i = Math.min(9, Math.floor(m.q * 10)); }
  else if (m.est === 'nace') i = Math.floor(t * 14) % 8;
  return [st, i];
}
// El positrón en la sala. Lo llama dibuja.js en vez del dibujo de siempre de la chispa con anti
function positronSala(m, S, pon, dtR) {
  const t = G.t, T = TIPOS.chispa, z = m.z || 0; let ex = 1, ey = 1, tinte = null, alfa = 1;
  const cu = po16Cuadro(m, t), C = typeof dirCuadro === 'function' ? dirCuadro(PO16_VISTAS, po16Rumbo(m), cu[0], cu[1], 'po16_v90_m0', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: 'po16_v90_m0', esp: m.esp, v: 90 };
  m.c8 = C; m.esp = C.esp;
  if (m.est === 'nace') { const u = Math.min(1, m.q); ex = ey = 0.4 + 0.6 * u; tinte = [ROSA_P[0], ROSA_P[1], ROSA_P[2], 0.85 - 0.5 * u]; const p = S(pies(m.x, m.y, z * 0.5)), c = S(pant(m.ox, m.oy, 1)); PIN.linea(c[0], c[1], p[0], p[1], 2 + 4 * u, ROSA_P, 0.25 + 0.3 * u, 2.5); }
  else if (m.cae < 0.9) { if (m.cae < 0.5) { ey = 1 - 0.22 * Math.exp(-m.cae / 0.09) * Math.cos(m.cae * 22); ex = 2 - ey; } tinte = [ROSA_P[0], ROSA_P[1], ROSA_P[2], 0.35 * (1 - m.cae / 0.9)]; }
  if (m.atur > 0) ex *= 1 + 0.04 * Math.sin(t * 30);
  const jit = m.est === 'ataca' && m.q < TIEMPOS.chispa.golpe ? (h1(Math.floor(t * 40), m.id) - 0.5) * 2 : 0;
  // el rastro de gotas de la cámara de niebla. Se ve que se enrosca al revés que el electrón
  if (m.po16tr && m.est === 'vive' && !m.po16) for (let i = 0; i < m.po16tr.length - 1; i++) { const r = m.po16tr[i], k = 1 - (t - r[2]) / PO16S.rastro; if (k <= 0) continue; const g = S(pies(r[0], r[1], 0.05)); PIN.mancha(g[0], g[1], 3, 2.4, PO16S.luz, 0.5 * k, 1.4); if (i % 2) PIN.mancha(g[0], g[1], 1.6, 1.4, BLANCO, 0.45 * k, 1.2); }
  m9Spr(pon, m, C.f, { esp: C.esp, ex, ey, tinte, alfa, z, dx: jit });
  const p = pies(m.x, m.y, z); po16Sobre(m, S, p, t, dtR, C);
  if (m.est === 'ataca') po16Aviso(m, S, S(pies(m.x, m.y)), t, dtR);
  // la línea de la carga. Un electrón que lo atrae se une con un hilo rosa y azul que se tensa al acercarse
  if (!m.po16 && m.po16atr && t - (m.po16atrT || -9) < 0.15) { const o = G.mon.find(q => q.id === m.po16atr && !q.muerto); if (o) { const a = S(pies(m.x, m.y, 0.8)), b = S(pies(o.x, o.y, 0.8)), dd = Math.hypot(o.x - m.x, o.y - m.y), k = clamp(1 - dd / PO16S.atrae, 0, 1);
      PIN.linea(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1 + 1.5 * k, PO16S.luz, 0.25 + 0.55 * k, 2 + 3 * k, 5, -t * 90); PIN.linea((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, b[0], b[1], 1 + 1.5 * k, [0.35, 0.9, 1], 0.25 + 0.55 * k, 2 + 3 * k, 5, -t * 90); } }
}
// Encima del cuerpo. El halo rosa, el núcleo que late y el rizo que se carga. Va con la vista, como el del electrón
function po16Sobre(m, S, p, t, dtR, C) {
  if (m.est === 'nace' && m.q < 0.3) return; const sp = S(p), fase = ((t / PO16.fr + m.id * 0.37) % 1), hop = m.est === 'vive' && !m.po16 ? Math.round(Math.sin(fase * Math.PI) * 6) : 0, L = PO16S.luz;
  PIN.mancha(sp[0], sp[1] - 14 - hop, 24, 22, L, 0.2, 1.6); foco(p[0], p[1] - 14 - hop, 24, L, 0.7, 0.3);
  const atras = C && (C.v === 0 || C.v === 45 || C.v === 315) ? (C.v === 0 ? 0.35 : 0.6) : 1;
  PIN.mancha(sp[0], sp[1] - 8 - hop, 5, 5, PO16S.blanco, (0.55 + 0.3 * Math.sin(t * 13 + m.id)) * atras, 1.3);
  if (m.est === 'ataca') { const fu = TIEMPOS.chispa.golpe, k = clamp(m.q / fu, 0, 1), cy = sp[1] - 36 - 4 * k;
    if (m.q < fu) { PIN.mancha(sp[0], cy, 6 + 12 * k, 6 + 12 * k, L, 0.4 + 0.5 * k, 1.5); PIN.mancha(sp[0], cy, 3 + 4 * k, 3 + 4 * k, BLANCO, 0.6 + 0.4 * k, 1.2); foco(p[0], p[1] - 36, 14 + 16 * k, L, 0.6 + 1.2 * k, 0.4); } }
  const P = m.po16; if (P && P.t0 !== undefined) { const k = clamp((t - P.t0) / P.dur, 0, 1); PIN.mancha(sp[0], sp[1] - 12, 10 + 18 * k, 10 + 18 * k, L, 0.3 + 0.6 * k, 1.5); PIN.mancha(sp[0], sp[1] - 12, 4 + 8 * k, 4 + 8 * k, BLANCO, 0.4 + 0.6 * k, 1.2); }
}
// El aviso de la chispa. Carril y aro rojos como los del electrón, y el rayo rosa
function po16Aviso(m, S, s, t, dtR) {
  const q = m.q, TM = TIEMPOS.chispa, PEL = PO16S.pel, L = PO16S.luz, fin = (u) => u > 0.82 && Math.floor(t * 20) % 2 ? 0.35 : 1;
  if (m.fijo && q < TM.golpe) { const k = clamp((q - TM.fija) / (TM.golpe - TM.fija), 0, 1), b = S(pies(m.bx, m.by)); fxCarril(s[0], s[1] - 34, b[0], b[1] - 3, 8, k, PEL, 0.9, { pasos: 6 }); fxZona(b[0], b[1], 19, k, PEL, fin(k)); }
  if (m.tRayo && t - m.tRayo < 0.16) { const k = 1 - (t - m.tRayo) / 0.16, b = S(pies(m.bx, m.by)), s6 = Math.floor(t * 60) * 7 + m.id, y0 = s[1] - 38;
    fxTubo(s[0], y0, b[0], b[1] - 3, 3 + 4 * k, L, Math.min(1, 0.4 + k), { luz: 1.4, colN: BLANCO, fil: 0 }); relampago(s[0], y0, b[0], b[1] - 3, s6, 6, 3.5, L, 0.6 + 0.4 * k, 0.6, 4); relampago(s[0], y0, b[0], b[1] - 3, s6 + 50, 9, 1.6, BLANCO, 0.9 * k, 0.4, 3);
    if (m.rayoV !== m.tRayo && SUENA) { m.rayoV = m.tRayo; fxGolpe(m.bx, m.by, { col: L, f: 1, z: 0.15, para: 0, tiembla: 1.2, grieta: true }); }
    PIN.mancha(b[0], b[1] - 3, 26, 26, L, 0.9 * k, 1.4); PIN.mancha(b[0], b[1] - 3, 9, 9, BLANCO, k, 1); }
}
// El mundo. Los pares que giran con su línea de aviso, los fotones, las paredes que se encienden, las líneas del PET que se apagan y el momento épico
function positronDibujaMundo(S, pon, dtR) {
  const W = G.po16; if (!W) return; const t = G.t, Fc = PO16S.fot, Lz = PO16S.luz, P2 = (x, y, z) => S(pies(x, y, z || 0));
  // las líneas del PET. Cada aniquilación deja la suya en el suelo, de pared a pared. Donde se cruzan estaba la antimateria
  for (const l of W.lor) { const u = (t - l.t0) / 3.2, k = (1 - u) * (l.suave ? 0.5 : 1); if (k <= 0) continue; const a = P2(l.x1, l.y1, 0.05), b = P2(l.x2, l.y2, 0.05), c = P2(l.x, l.y, 0.05);
    PIN.linea(a[0], a[1], b[0], b[1], 1, Fc, 0.3 * k, 2.2); PIN.linea(a[0], a[1], b[0], b[1], 1, Lz, 0.14 * k, 5, 6, 0); PIN.mancha(c[0], c[1], 7, 5, BLANCO, 0.55 * k, 1.4); PIN.anillo(c[0], c[1], 5 + 4 * (1 - k), 1, Lz, 0.5 * k); }
  // los pares que giran. El aviso es la línea por donde saldrán los fotones, de pared a pared. Se llena hacia fuera y late al final
  for (const P of W.pares) { const k = clamp((t - P.t0) / P.dur, 0, 1), c = P2(P.cx, P.cy), late = k > 0.82 && Math.floor(t * 20) % 2 ? 0.55 : 1, ca = Math.cos(P.ang), sa = Math.sin(P.ang), L1 = po16Pared(P.cx, P.cy, P.ang), L2 = po16Pared(P.cx, P.cy, P.ang + Math.PI);
    for (const [L, sg] of [[L1, 1], [L2, -1]]) { const b = P2(P.cx + ca * L * sg, P.cy + sa * L * sg); fxCarril(c[0], c[1], b[0], b[1], 6, k, Fc, 0.95 * late, { sinLuz: k < 0.5 }); }
    PIN.mancha(c[0], c[1] - 10, 12 + 22 * k, 12 + 22 * k, Lz, (0.3 + 0.5 * k) * late, 1.5); PIN.mancha(c[0], c[1] - 10, 5 + 10 * k, 5 + 10 * k, BLANCO, 0.5 + 0.5 * k, 1.2); PIN.anilloVivo(c[0], c[1], 6 + 16 * (1 - k), 1.4, BLANCO, 0.4 + 0.5 * k);
    foco(c[0] + CX, c[1] - 10 + CY, 20 + 20 * k, Lz, 0.6 + 1.4 * k, 0.4 * k);
    if (k > 0.25) ktxMundo('511', c[0], c[1] - 40, Math.min(1, (k - 0.25) * 3)); }
  // los fotones. Dos haces que salen espalda con espalda y llegan a la pared en un instante. Donde tocan, el contador se enciende con su cifra
  for (const F of W.fot) { const u = (t - F.t0) / 0.6, gr = Math.min(1, (t - F.t0) / 0.12), k = 1 - u, c = P2(F.x, F.y, 0.9), w = F.suave ? 0.55 : 1;
    for (const [L, sg] of [[F.L1, 1], [F.L2, -1]]) { const e = P2(F.x + Math.cos(F.a) * L * sg * gr, F.y + Math.sin(F.a) * L * sg * gr, 0.9), dx = e[0] - c[0], dy = e[1] - c[1], ll = Math.hypot(dx, dy) || 1, nx = -dy / ll, ny = dx / ll;
      fxTubo(c[0], c[1], e[0], e[1], (F.suave ? 2 : 4.5) + 5 * k * w, Fc, Math.min(1, (0.35 + k) * w), { luz: F.suave ? 0 : 1.4, colN: BLANCO, fil: 0, sem: F.t0 * 13 + sg });
      // la onda. Un fotón es luz, y su cuerpo ondula a lo largo del haz y corre hacia fuera
      { let px = c[0], py = c[1]; const n = Math.max(6, Math.round(ll / 5)), A = (F.suave ? 2 : 4) * Math.min(1, k * 1.5 + 0.2); for (let i = 1; i <= n; i++) { const q = i / n, o = Math.sin(q * ll / 7 - t * 40 * sg) * A * Math.min(1, q * 4), x = c[0] + dx * q + nx * o, y = c[1] + dy * q + ny * o; PIN.linea(px, py, x, y, 1.4, BLANCO, 0.85 * k * w, 1.6); px = x; py = y; } }
      if (gr < 1) { PIN.mancha(e[0], e[1], 16, 16, Fc, 1, 1.4); PIN.mancha(e[0], e[1], 6, 6, BLANCO, 1, 1.2); }
      else { const g = e, al = Math.min(1, k * 1.6) * w; PIN.mancha(g[0], g[1], 22 * w + 6, 22 * w + 6, Fc, 0.8 * al, 1.5); PIN.mancha(g[0], g[1], 7, 7, BLANCO, al, 1.2);
        for (let j = -2; j <= 2; j++) { const q = P2(F.x + Math.cos(F.a) * L * sg - Math.sin(F.a) * j * 0.6, F.y + Math.sin(F.a) * L * sg + Math.cos(F.a) * j * 0.6, 0.9); PIN.linea(q[0] - 3, q[1], q[0] + 3, q[1], 2, j ? Lz : BLANCO, al * (j ? 0.6 : 1), 1.6); }
        if (!F.suave || u < 0.5) ktxMundo('511 keV', g[0], g[1] - 18, al); } }
    if (u < 0.3) { PIN.mancha(c[0], c[1], 40 * (1 - u / 0.3) + 8, 40 * (1 - u / 0.3) + 8, BLANCO, 1 - u / 0.3, 1.3); PIN.anilloVivo(c[0], c[1], 6 + 50 * u / 0.3, 2, Lz, 1 - u / 0.3); foco(c[0] + CX, c[1] + CY, 40, Fc, 2 * (1 - u / 0.3), 0.6); } }
  // la muerte medida. Se para en un punto blanco antes de sus dos fotones
  for (const D of W.muertes) { const u = (t - D.t0) / 0.6, c = P2(D.x, D.y, 0.6); PIN.mancha(c[0], c[1], 14 * (1 - u) + 4, 14 * (1 - u) + 4, Lz, 0.8 * (1 - u), 1.4); PIN.mancha(c[0], c[1], 5, 5, BLANCO, 1 - u, 1.2); }
  // el momento épico. El vértice que se enciende y las trazas de los dos enjambres, que se enroscan al revés
  const E = W.ep; if (E) { const ed = t - E.t0, v = P2(E.V.x, E.V.y);
    if (ed < 1.4) { const k = 1 - ed / 1.4; PIN.mancha(v[0], v[1], 30 * k + 6, 24 * k + 5, Fc, 0.8 * k, 1.5); PIN.anilloVivo(v[0], v[1], 8 + 40 * (1 - k), 2, BLANCO, k); }
    for (const q of E.q) { if (!q.pts || q.pts.length < 2) continue; const col = q.m && q.m.anti ? Lz : [0.35, 0.9, 1], al = Math.max(0, 1 - Math.max(0, ed - E.q.length * 0) / 6);
      for (let i = 1; i < q.pts.length; i++) { const g = P2(q.pts[i][0], q.pts[i][1], 0.05); if (i % 2) { PIN.mancha(g[0], g[1], 5, 4, col, 0.75 * al, 1.4); PIN.mancha(g[0], g[1], 2, 2, BLANCO, 0.6 * al, 1.2); } } } }
}
// El par del nivel 3 desde su hueco de niveles.js (NIV_HUECOS.par_e). Un electrón y un positrón espalda con espalda desde el choque
if (typeof NACE9 !== 'undefined') NACE9.par_e = function (sq, c) { const a = azar() * 6.283; sq('chispa', false, a); sq('chispa', true, a + Math.PI); G.pares++; };
