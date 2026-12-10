// El electrón, la chispa de Souto.

// Aquí vive todo lo del electrón. El cuerpo (una gota invertida de plasma cian con su núcleo de un punto, su cresta y dos ojos nerviosos),
// su ficha ente2 y lo que hace en la sala. Enjambres que se repelen, la chispa con aviso, el abanico de sincrotrón y el anillo de cinco.
// La sala usa los cuadros chispa15_* del atlas, que salen de este mismo dibujo con juego/t1_chispa_cuadros.mjs. Así la ficha y la sala son el mismo bicho.
'use strict';

// ===================== el cuerpo =====================
// Todo en texeles, con el pie en (0, 0) y la cara hacia la derecha. H es el alto de la gota sin la cresta y R el radio de la cabeza.
const CH15 = { H: 23, R: 9.5, cian: '#1aa6dc', luz: '#5ae6ff', nucleo: '#ffffff', halo: '#c8fbff', marca: '#ffd23a', fr: 0.42 };
const ch15h = (n) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
// La silueta de la gota invertida. Cabeza redonda arriba y una punta abajo que toca el suelo
function ch15Forma(c, R, H, tip, k) { const cy = -H + R; k = k || 1; c.beginPath(); c.moveTo(tip, 0);
  c.bezierCurveTo(tip - R * 0.3 * k, -R * 0.4, -R * 1.04, cy + R * 0.95, -R, cy); c.arc(0, cy, R, Math.PI, 0); c.bezierCurveTo(R * 1.04, cy + R * 0.95, tip + R * 0.3 * k, -R * 0.4, tip, 0); c.closePath(); }
// Ocho direcciones. th es hacia dónde mira la gota, en grados desde la cámara. 0 de frente (vista 180)
// y 180 de espaldas (vista 0). La de lado va girada unos 25 grados hacia ti, como el pión. a es lo lateral, d hacia donde mira y h la altura.
const CH16_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
function ch16Vista(V) { const th = (CH16_TH[V] !== undefined ? CH16_TH[V] : 180 - V) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si, p: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si, -a * si + d * co] }; }
// Un ojo del kit, uno solo y con su ancho. w de 0 a 1 lo estrecha cuando el ojo se va al borde de la cabeza
function ch16Ojo(c, ox, y, r, w, estado, mira, t, s) { const cierra = estado === 'muere' ? 0.3 : estado === 'cortado' ? 0.5 : (Math.floor((t || 0) * 0.7) % 5 === 0 && ((t || 0) * 0.7) % 1 < 0.12) ? 0.15 : 1, rw = Math.max(0.5, r * w);
  c.fillStyle = '#ffffff'; c.fillRect(Math.round(ox - rw), Math.round(y - r * cierra), Math.max(1, Math.round(rw * 2)), Math.max(1, Math.round(r * 2 * cierra)));
  c.fillStyle = '#0a0e24'; const pr = Math.max(1, Math.round(r * 0.9 * Math.max(0.6, w))); c.fillRect(Math.round(ox - pr / 2 + mira * rw * 0.4), Math.round(y - pr / 2), pr, Math.max(1, Math.round(pr * cierra)));
  if (estado === 'avisa' || estado === 'ataca') { c.fillRect(Math.round(ox - rw - 1), Math.round(y - r - 2 + (s > 0 ? 0 : 1)), Math.round(rw * 2 + 2), 1); }
  if (estado === 'recibe') { c.fillRect(Math.round(ox - rw), Math.round(y), Math.max(1, Math.round(rw * 2)), 1); } }
// Pinta un electrón con los parámetros P. Lo usan la vitrina, los cuadros de la sala y el hermano del enjambre.
// Con P.vista se pinta en su vista de la sala (0, 45, 90, 135 o 180). La gota es redonda, así que el contorno casi no cambia. Lo que gira de verdad
// es lo de encima. La cara, la cresta que se echa hacia donde va, la punta que se queda atrás, la espalda con su raya de luz y la nuca, y el núcleo.
function ch15Dibuja(c, K, P) {
  const R = P.R || CH15.R, H = P.H || CH15.H, cy = -H + R, col = P.col || CH15.cian, T0 = K.tonos(col), T = { osc: K.mezcla(col, '#020a3a', 0.5), med: col, cla: K.mezcla(col, '#7af4ff', 0.75), bri: '#effeff' }, t = P.t || 0, br = P.brillo || 0;
  const tono = (x) => br ? K.mezcla(x, '#ffffff', br) : x, Vw = P.vista !== undefined ? ch16Vista(P.vista) : null, si = Vw ? Vw.si : 1, co = Vw ? Vw.co : 0;
  // lo que va hacia donde mira (el empujón, la inclinación, la punta y la cresta) se ve de lado entero, de tres cuartos menos y de frente nada
  const dX = Vw ? (P.dx || 0) * si : (P.dx || 0), dY = (P.dy || 0) + (Vw ? -(P.dx || 0) * co * 0.25 : 0);
  c.save(); c.translate(dX, dY); c.translate(0, -H * 0.5); c.rotate((P.rot || 0) * si); c.scale((P.sx || 1) * (P.esc || 1), (P.sy || 1) * (P.esc || 1)); c.translate(0, H * 0.5);
  const tip = (P.tip || 0) * si;
  // la cresta va detrás de la cabeza. Una antena de luz que se enciende cuando va a disparar
  const cr = P.cresta === undefined ? 0.25 : P.cresta, ch0 = P.ch === undefined ? 5 : P.ch, lean = (P.lean || 0) * si, ch = Vw ? ch0 * (1 - 0.12 * Math.abs(P.lean || 0) * Math.abs(co)) : ch0;      // inclinada hacia ti o de espaldas la cresta se acorta un poco
  if (ch > 0.5) { const tx = lean * ch * 0.35, ccol = K.mezcla(T.cla, '#ffffff', Math.min(1, cr)), y0 = -H + 1;
    c.strokeStyle = tono(T.med); c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, y0); c.lineTo(-1 + tx * 0.3, y0 - ch * 0.35); c.lineTo(1 + tx * 0.7, y0 - ch * 0.7); c.lineTo(tx, y0 - ch); c.stroke();
    c.strokeStyle = ccol; c.lineWidth = 1.4; c.beginPath(); c.moveTo(0, y0 - 1); c.lineTo(-1 + tx * 0.3, y0 - ch * 0.35); c.lineTo(1 + tx * 0.7, y0 - ch * 0.7); c.lineTo(tx, y0 - ch); c.stroke();
    const px = Math.round(tx), py = Math.round(y0 - ch); c.fillStyle = cr > 0.55 ? '#ffffff' : ccol; c.fillRect(px - 1, py - 1, 2, 2);
    if (cr > 0.55) { c.fillStyle = K.mezcla(CH15.halo, '#ffffff', cr - 0.5); c.fillRect(px - 2, py - 1, 1, 2); c.fillRect(px + 1, py - 1, 1, 2); c.fillRect(px - 1, py - 2, 2, 1); c.fillRect(px - 1, py + 1, 2, 1); }
    for (let i = 0; i < (P.chispas || 0); i++) { const s = Math.floor(t * 24) * 7 + i * 13, a = ch15h(s) * 6.283, d = 3 + ch15h(s + 1) * 3; c.fillStyle = i % 2 ? '#ffffff' : CH15.halo; c.fillRect(Math.round(px + Math.cos(a) * d), Math.round(py + Math.sin(a) * d), 1, 1 + (i % 3 === 0 ? 1 : 0)); } }
  // el cuerpo en tres tonos y un brillo, con la luz arriba a la izquierda
  c.fillStyle = tono(T.osc); ch15Forma(c, R, H, tip); c.fill();
  c.save(); ch15Forma(c, R, H, tip); c.clip();
  c.fillStyle = tono(T.med); c.save(); c.translate(-0.9, -1); c.translate(0, cy); c.scale(0.86, 0.88); c.translate(0, -cy); ch15Forma(c, R, H, tip, 0.8); c.fill(); c.restore();
  c.fillStyle = tono(T.cla); c.beginPath(); c.arc(-R * 0.36, cy - R * 0.32, R * 0.5, 0, 6.2832); c.fill();
  // el plasma gira por dentro. Dos remolinos y un filamento que baja a la punta
  const sw = (P.swirl === undefined ? t * 3.2 : P.swirl) * (co < -0.3 ? -1 : 1); c.lineWidth = 1; c.strokeStyle = tono(T.cla);      // de espaldas el remolino gira al revés, porque se ve desde el otro lado
  c.beginPath(); c.arc(0.5, cy + 1.5, R * 0.62, sw, sw + 1.7); c.stroke(); c.strokeStyle = tono(K.mezcla(T.cla, '#ffffff', 0.4)); c.beginPath(); c.arc(0.5, cy + 1.5, R * 0.34, -sw * 1.6 + 2, -sw * 1.6 + 3.1); c.stroke();
  c.strokeStyle = tono(T.cla); c.beginPath(); c.moveTo(0, cy + R * 0.7); c.lineTo(tip * 0.5 + Math.round(Math.sin(t * 11) * 1.2), cy + R * 1.3); c.lineTo(tip, -1.5); c.stroke();
  // la espalda. La cresta sigue por detrás como una raya de luz que baja por la cabeza, y debajo la nuca más oscura. Solo se ve de espaldas y de tres cuartos por detrás
  if (Vw && co < -0.05) { const k = Math.min(1, -co * 1.4);
    c.fillStyle = tono(K.mezcla(T.med, T.osc, 0.55 * k)); c.beginPath(); c.ellipse(-R * si * 0.42, cy + R * 0.62, R * (0.42 + 0.3 * k), R * 0.24, 0, 0, 6.2832); c.fill();
    for (let j = 0; j <= 8; j++) { const ph = 0.1 + j * 0.16, q = Vw.p(0, -R * Math.sin(ph), -cy + R * Math.cos(ph)); if (q[2] < 0.4) continue; const an = k > 0.6 ? (j < 5 ? 2 : 1) : 1, x = Math.round(q[0] - an / 2);
      c.fillStyle = tono(T.osc); c.fillRect(x + an, Math.round(q[1]), 1, 2);      // el surco a su lado, en sombra
      c.fillStyle = tono(j < 4 ? K.mezcla(T.cla, '#ffffff', 0.35 + 0.4 * k) : T.cla); c.fillRect(x, Math.round(q[1]), an, 2); }
    if (k > 0.5) { c.fillStyle = tono(T.osc); for (const [a, h] of [[-4, -cy - 2], [4, -cy - 1], [-2.5, -cy + 4], [3, -cy + 5]]) { const d = -Math.sqrt(Math.max(0, R * R - a * a - (h + cy) * (h + cy))), q = Vw.p(a, d, h); if (q[2] > 1.5) c.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); } } }      // poros de plasma por detrás
  c.restore();
  c.fillStyle = tono(T.bri); c.fillRect(Math.round(-R * 0.6), Math.round(cy - R * 0.62), 2, 2); c.fillRect(Math.round(-R * 0.6) + 2, Math.round(cy - R * 0.62) - 1, 1, 1);
  // la punta parpadea como una llama, a veces suelta una gota
  if (P.gota !== false && ch15h(Math.floor(t * 9)) < 0.3) { c.fillStyle = tono(T.cla); c.fillRect(Math.round(tip) - 1 + (ch15h(Math.floor(t * 9) + 3) < 0.5 ? 0 : 1), -1, 1, 1); }
  // el núcleo, un punto blanco. Elemental, sin piezas
  if (P.nucleo !== false && Vw && co < -0.3) { const ny = Math.round(cy + R * 0.68); c.fillStyle = T.cla; c.fillRect(-2, ny - 1, 4, 2); c.fillRect(-1, ny - 2, 2, 4); c.fillStyle = CH15.halo; c.fillRect(-1, ny - 1, 2, 2); }      // de espaldas el núcleo se ve por dentro del plasma, más apagado
  else if (P.nucleo !== false) { const nx = 0, ny = Math.round(cy + R * 0.68), lat = Math.floor(t * 7) % 3; c.fillStyle = T.cla;
    if (lat === 0) { c.fillRect(nx - 3, ny, 1, 1); c.fillRect(nx + 2, ny - 1, 1, 1); c.fillRect(nx - 1, ny - 3, 1, 1); c.fillRect(nx, ny + 2, 1, 1); } else if (lat === 1) { c.fillRect(nx - 3, ny - 1, 1, 1); c.fillRect(nx + 2, ny, 1, 1); c.fillRect(nx, ny - 3, 1, 1); c.fillRect(nx - 1, ny + 2, 1, 1); }
    c.fillStyle = CH15.halo; c.fillRect(nx - 2, ny - 1, 4, 2); c.fillRect(nx - 1, ny - 2, 2, 4); c.fillStyle = CH15.nucleo; c.fillRect(nx - 1, ny - 1, 2, 2); }
  // dos ojos grandes y nerviosos
  if (P.ojos !== false && !Vw) K.ojos(c, 1, Math.round(cy - 1.5), 8, 2.4, P.estado || 'pose', P.mira === undefined ? 1 : P.mira, t);
  else if (P.ojos !== false) { const mi = Math.max(-1, Math.min(1, si * 0.9 + (P.ojeo || 0) * (0.4 + 0.6 * Math.max(0, co))));      // de frente las pupilas te miran y saltan de un lado a otro
    for (const s of [-1, 1]) { const q = Vw.p(s * 4, 7, -cy + 1.5);      // la cara es más plana que la bola, así el ojo de lejos no se sale del borde de tres cuartos
      if (q[2] < 1.2) continue; ch16Ojo(c, q[0], Math.round(cy - 1.5), 2.4, Math.min(1, 0.35 + q[2] / 6), P.estado || 'pose', mi, t, s); } }
  c.restore();
}
// Los ojos que no paran. Miran a un lado y a otro a saltos
const ch15Mira = (t, s) => { const v = ch15h(Math.floor(t * 3.3) + (s || 0)); return v < 0.45 ? 1 : v < 0.7 ? -1 : 0.3; };
// La gota cae en una ondulación. Se pinta aparte y se copia por filas desplazadas
function ch15Onda(c, K, P, amp, t) { const L = ch15Onda.c || (ch15Onda.c = document.createElement('canvas')); L.width = 96; L.height = 80; const q = L.getContext('2d'); q.clearRect(0, 0, 96, 80); q.save(); q.translate(48, 70); ch15Dibuja(q, K, P); q.restore();
  for (let r = 0; r < 80; r += 2) c.drawImage(L, 0, r, 96, 2, -48 + Math.round(Math.sin(r * 0.5 - t * 24) * amp), r - 70, 96, 2); }
// Un rayo quebrado de píxeles, de (x0, y0) a (x1, y1)
function ch15Rayo(c, x0, y0, x1, y1, sem, ancho, col) { const n = 6; let px = x0, py = y0; c.strokeStyle = col; c.lineWidth = ancho; c.lineCap = 'round'; c.beginPath(); c.moveTo(px, py);
  for (let i = 1; i <= n; i++) { const u = i / n, j = i < n ? (ch15h(sem + i * 3.1) - 0.5) * 7 : 0; px = x0 + (x1 - x0) * u + j * 0.4; py = y0 + (y1 - y0) * u + j; c.lineTo(px, py); } c.stroke(); }
// Un protón pequeño o un neutrón, para la captura de la W. Bola de tres tonos con sus tres quarks
function ch15Nucleon(c, K, x, y, r, col, t) { K.bola(c, x, y, r, col); const Q = [K.BIBLIA.color.R, K.BIBLIA.color.G, K.BIBLIA.color.B]; for (let i = 0; i < 3; i++) { const a = -1.57 + i * 2.094 + t * 2; c.fillStyle = Q[i]; c.fillRect(Math.round(x + Math.cos(a) * r * 0.45) - 1, Math.round(y + Math.sin(a) * r * 0.45) - 1, 2, 2); } }

// La vitrina. Diez estados. o.extra.sala pide el cuadro limpio para el atlas, sin hermanos, sin rayo y sin deriva
const CH15_DUR = { nace: 0.7, avanza: 3, avisa: 0.8, ataca: 0.8, recibe: 0.55, atraviesa: 0.5, cortado: 0.7, transforma: 1.4, muere: 1.4, pose: 2.4 };
function ch15Pinta(c, e, te, caja, o) {
  const K = o.kit, u = o.u, t = o.t, sala = o.sala, P = { estado: e, t, mira: 1, cresta: 0.22, ch: 5, vista: o.vista, ojeo: o.ojeo || 0 };
  const hop = (f, alto) => { const s = Math.sin(f * Math.PI); P.dy = -Math.round(s * alto); if (f < 0.1 || f > 0.92) { P.sy = 0.8; P.sx = 1.2; P.tip = 0; } else if (f < 0.3) { P.sy = 1.12; P.sx = 0.9; } else { P.sy = 1.03; P.sx = 0.98; } };
  if (e === 'nace') { const k = Math.min(1, u / 0.85), ob = 1 + 0.18 * Math.sin(Math.min(1, k) * Math.PI) * (k > 0.6 ? 1 : 0); P.esc = Math.max(0.12, (0.15 + 0.85 * (1 - Math.pow(1 - k, 3))) * ob); P.brillo = Math.max(0, 1 - u * 1.6); P.ch = u > 0.6 ? 5 * (u - 0.6) / 0.4 : 0; P.ojos = u > 0.45; P.dy = -Math.round(4 * (1 - k)); P.mira = 0.3; }
  else if (e === 'avanza') { const f = sala ? o.fase : (te / CH15.fr) % 1; hop(f, 6); P.lean = sala ? 1 : Math.cos(te * 1.2) > 0 ? 1 : -1; P.rot = 0.1 * P.lean * Math.sin(f * Math.PI); P.mira = sala ? 1 : ch15Mira(t); P.cresta = 0.2 + 0.1 * Math.sin(t * 9); P.tip = Math.round(-P.lean * Math.sin(f * Math.PI) * 2); }
  else if (e === 'avisa') { const k = sala ? o.carga : u; P.cresta = 0.35 + 0.65 * k; P.ch = 5 + 4 * k; P.chispas = Math.round(1 + 4 * k); P.dx = Math.round(Math.sin(t * 50) * (0.4 + k)); P.sy = 1 - 0.1 * k; P.sx = 1 + 0.07 * k; P.brillo = 0.18 * k; P.lean = sala && o.adelante ? 2.2 * k : 0; P.rot = sala && o.adelante ? 0.22 * k : 0; }
  else if (e === 'ataca') { const k = sala ? o.carga : u;
    if (k < 0.22) { const a = k / 0.22; P.sy = 1 + 0.14 * a; P.sx = 1 - 0.08 * a; P.cresta = 1; P.ch = 9 + 2 * a; P.chispas = 5; P.brillo = 0.2 + 0.2 * a; }
    else if (k < 0.55) { const a = (k - 0.22) / 0.33; P.cresta = 1; P.ch = 11 - 5 * a; P.brillo = 0.5 * (1 - a); P.sy = 0.86 + 0.06 * a; P.sx = 1.14 - 0.06 * a; P.dx = -Math.round(3 * Math.sin(a * Math.PI)); P.chispas = 3;
      if (!sala) { const s = Math.floor(t * 30); ch15Rayo(c, 0, -CH15.H - 10, 44, -3, s, 2.4, CH15.halo); ch15Rayo(c, 0, -CH15.H - 10, 44, -3, s, 1, '#ffffff'); ch15Rayo(c, 0, -CH15.H - 10, 30, -18, s + 40, 1, CH15.cian); } }
    else { const a = (k - 0.55) / 0.45; P.cresta = 0.1; P.ch = 3 + 2 * a; P.sy = 0.92 + 0.08 * a; P.sx = 1.08 - 0.08 * a; P.dx = -Math.round(2 * (1 - a)); if (a < 0.6) { c.fillStyle = '#8a96b8'; c.fillRect(Math.round(1 + a * 3), Math.round(-CH15.H - 6 - a * 8), 2, 2); c.fillRect(Math.round(-1 - a * 2), Math.round(-CH15.H - 9 - a * 7), 1, 1); } }
    P.lean = sala && o.adelante ? 2.5 : 0; if (sala && o.adelante) P.rot = 0.18; }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.4); P.dx = -Math.round(11 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * (1 - u * 0.4)); P.dy = -Math.round(5 * Math.sin(Math.min(1, u * 1.6) * Math.PI)); P.rot = -0.45 * k; P.sx = 1 + 0.25 * k; P.sy = 1 - 0.2 * k; P.brillo = 0.55 * k; P.cresta = 0; P.ch = 3; P.mira = -1;
    for (let i = 0; i < 4 && u < 0.6; i++) { c.fillStyle = i % 2 ? '#ffffff' : CH15.halo; c.fillRect(Math.round(P.dx + 8 + u * 22 + i * 3), Math.round(-14 - (i - 1.5) * 4 - u * 8 * (i - 1.5)), 2, 1); } }
  else if (e === 'atraviesa') { P.mira = Math.floor(t * 4) % 2 ? 1 : -1; P.cresta = 0.3; ch15Onda(c, K, P, 2.6 * (1 - u) + 0.6 * Math.sin(u * 9), t); return; }
  else if (e === 'cortado') { P.rot = Math.sin(te * 15) * 0.28 * (1 - 0.5 * u); P.cresta = 0; P.ch = Math.max(1, 7 - 9 * u); P.sy = 0.94; P.mira = Math.sin(t * 10) > 0 ? 1 : -1;
    for (let i = 0; i < 3; i++) { const v = (u * 1.4 + i * 0.3) % 1; c.fillStyle = i === 1 ? '#6a7090' : '#9aa4c4'; c.fillRect(Math.round(Math.sin(v * 6 + i) * 2 + i - 1), Math.round(-CH15.H - 5 - v * 12), v < 0.5 ? 2 : 1, v < 0.5 ? 2 : 1); } }
  else if (e === 'transforma') {
    // la captura electrónica. La W junta al electrón con un protón y salen un neutrón y un neutrino
    const pr = u < 0.35 ? 40 - 26 * (u / 0.35) : 14, k = Math.max(0, Math.min(1, (u - 0.35) / 0.25)), deb = K.BIBLIA.debil;
    if (u < 0.6) { P.lean = 1.5 * k; P.dx = Math.round(10 * k * k); P.esc = 1 - 0.75 * k; P.col = K.mezcla(CH15.cian, deb, Math.min(1, k * 1.5)); P.sx = 1 + 0.6 * k; P.sy = 1 - 0.3 * k; P.mira = 1; P.cresta = 0.4 + 0.6 * k; P.ch = 5 - 4 * k; P.brillo = 0.3 * k; ch15Dibuja(c, K, P); }
    const nuc = u < 0.6 ? K.BIBLIA.nucleon.p : K.mezcla('#ffffff', K.BIBLIA.nucleon.n, Math.min(1, (u - 0.6) / 0.15));
    if (u > 0.5 && u < 0.72) { c.fillStyle = deb; const r = Math.round(4 + (u - 0.5) * 50); for (let i = 0; i < 8; i++) { const a = i * 0.785 + u * 3; c.fillRect(Math.round(pr + Math.cos(a) * r), Math.round(-8 + Math.sin(a) * r * 0.8), 2, 2); } }
    ch15Nucleon(c, K, pr, -7, 6.5, nuc, t); if (u >= 0.6) K.ojos(c, pr + 1, -9, 6, 1.6, 'pose', -1, t);
    if (u >= 0.6) { const v = (u - 0.6) / 0.4, nx = pr - 6 - v * 52, ny = -14 - v * 30; c.fillStyle = '#d8deff'; for (let i = 0; i < 4; i++) c.fillRect(Math.round(nx + i * 3), Math.round(ny + i * 1.8), 2, 1); c.fillRect(Math.round(nx - 1), Math.round(ny - 1), 2, 3); }
    return; }
  else if (e === 'muere') {
    if (u < 0.45) { const k = u / 0.45; P.esc = Math.max(0.1, 1 - k); P.rot = k * k * 9; P.brillo = Math.min(1, k * 1.4); P.cresta = 0; P.ch = 3 * (1 - k); P.ojos = k < 0.5; P.estado = 'muere'; ch15Dibuja(c, K, P); }
    // queda un punto de luz y el detector lo marca
    const k2 = Math.max(0, (u - 0.3) / 0.7), ny = -10, d = Math.round(10 - 6 * Math.min(1, k2 * 1.6)), lat = Math.floor(te * 10) % 2;
    if (u > 0.3 && (u < 0.82 || lat)) { c.fillStyle = CH15.halo; c.fillRect(-2, ny - 1, 4, 2); c.fillRect(-1, ny - 2, 2, 4); c.fillStyle = '#ffffff'; c.fillRect(-1, ny - 1, 2, 2);
      c.fillStyle = CH15.marca; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = sx * d, y = ny + sy * d; c.fillRect(Math.min(x, x - sx * 3), y, 4, 1); c.fillRect(x, Math.min(y, y - sy * 3), 1, 4); }
      if (k2 > 0.5) { c.fillRect(-d - 3, ny, 2, 1); c.fillRect(d + 2, ny, 2, 1); } }
    return; }
  else if (e === 'pose') { const f = te % 1.2, sal = f < 0.42 ? f / 0.42 : -1; if (sal >= 0) hop(sal, 4); else { P.sy = 1 + 0.03 * Math.sin(t * 5); P.sx = 2 - P.sy; } P.mira = ch15Mira(t, 5); P.cresta = 0.25 + 0.25 * Math.max(0, Math.sin(t * 2.3)); P.chispas = Math.sin(t * 2.3) > 0.8 ? 2 : 0; P.ch = 5 + Math.round(Math.max(0, Math.sin(t * 2.3)) * 2); P.tip = Math.round(Math.sin(t * 4) * 1); }
  ch15Dibuja(c, K, P);
  // la firma. Un hermano del enjambre se acerca demasiado, salta el arco y los dos se empujan. Cargas iguales se repelen
  if (e === 'avanza' && !sala && te > 0.9 && te < 2.5) { const v = te - 0.9, xs = v < 0.7 ? -46 + 26 * (v / 0.7) : v < 0.95 ? -20 + 3 * Math.sin((v - 0.7) * 40) : -20 - 34 * Math.min(1, (v - 0.95) / 0.5), f2 = (v / CH15.fr + 0.4) % 1;
    const Ps = { estado: 'avanza', t: t + 1.3, esc: 0.72, mira: v < 0.95 ? 1 : -1, cresta: v > 0.6 && v < 1.1 ? 0.9 : 0.25, ch: 4, dx: xs, dy: -Math.round(Math.sin(f2 * Math.PI) * 4) - 2, col: K.mezcla(CH15.cian, '#2a6a9a', 0.25), gota: false };
    ch15Dibuja(c, K, Ps);
    if (v > 0.6 && v < 1.1) { const s = Math.floor(t * 30); ch15Rayo(c, xs + 6, -14, -8, -15, s, 2, CH15.halo); ch15Rayo(c, xs + 6, -14, -8, -15, s + 9, 1, '#ffffff'); } }
}

// ===================== las cinco vistas de la sala =====================
// Cinco vistas dibujadas con ch15Dibuja y horneadas con juego/ente_vistas.mjs. Las otras tres en espejo. Por vista ocho de saltito (m),
// diez de la chispa (a, seis de aviso con la cresta que crece y cuatro del rayo) y seis del abanico (s, el aviso inclinado hacia su cono y el disparo).
// El golpe por código (tinte y aplastado). La muerte es el punto de luz que pinta la sala. Nombres ch16_v<vista>_<estado><i>, como ch16_v135_m3.
// Todo es luz, así que brilla entero y la normal es plana, como los cuadros de antes.
const CH16_OJEO = [0, 0, 1, 1, 0, -1, -1, 0];      // los ojos nerviosos, de frente se ve cómo saltan
const CH16_VISTAS = { pre: 'ch16', v: [0, 45, 90, 135, 180], lado: 90, n: { m: 8, a: 10, s: 6 }, pases: ['color'], emis: 'todo', otros: ['chispa_q'],
  hornea(v, st, i) {
    if (st === 'm') return { e: 'avanza', te: 0.1, t: 0.3 + i * 0.13, extra: { sala: 1, fase: i / 8, ojeo: CH16_OJEO[i] } };
    if (st === 'a') return i < 6 ? { e: 'avisa', te: 0.1, t: 0.3 + 0.07 * i, extra: { sala: 1, carga: i / 5 } } : { e: 'ataca', te: 0.1, t: 0.3 + 0.05 * (i - 6), extra: { sala: 1, carga: [0.3, 0.45, 0.65, 0.9][i - 6] } };
    if (st === 's') return i < 4 ? { e: 'avisa', te: 0.1, t: 0.3 + 0.09 * i, extra: { sala: 1, carga: 0.25 + i * 0.25, adelante: 1 } } : { e: 'ataca', te: 0.1, t: 0.4 + 0.1 * (i - 4), extra: { sala: 1, carga: [0.35, 0.7][i - 4], adelante: 1 } };
    return null; } };

// ===================== la ficha =====================
ente2('chispa', {
  familia: 'leptones', papel: 'normal', nivel: 1,
  n: 'Spark', real: 'Electron', simbolo: 'e⁻',
  carga: -1, masaMeV: 0.51099895, vidaS: Infinity, quarks: [], sabor: null, lepton: 'e',
  clase: 'diminuto', anti: false, gemelo: null, monstruo: 'chispa', vistas: CH16_VISTAS,
  vitrina: { pinta: ch15Pinta, dur: CH15_DUR, estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'] },
  pruebas: {
    foton: { efecto: 'doble', linea: 'Double damage, and it flies far. The Photon acts on electric charge, and the electron is the lightest charged particle, so it is easy to push.' },
    gluon: { efecto: 'atraviesa', linea: 'It passes through. The gluon acts only on quarks, and an electron has none.' },
    w: { efecto: 'transforma', linea: 'Next to a proton the W fuses them. Out come a neutron and a neutrino.' },
    z: { efecto: 'normal', linea: 'The Z pushes it. It stays an electron.' },
  },
  decay: [],
  ficha: { lema: 'The lightest particle with electric charge.', que: 'A basic particle with negative charge and nothing inside it. Electrons carry the current in every wire, and their moves between atoms make all of chemistry.',
    dato: 'When a magnet bends a fast electron, it loses energy as light. The less mass a particle has, the more it loses. At the same energy, an electron loses ten trillion times more than a proton. That is why the LHC uses protons.', masaComp: '1/1836 of a proton',
    beat: { foton: 'Strong', gluon: 'Immune', w: 'Changes it', z: 'Normal' } },
  tabs: {
    caso: { cab: 'CASE FILE e⁻ 01. NIGHT 1. HALL B.', vis: 'The first things out of the light after weld twelve. Cyan drops of plasma, hopping sideways in groups.',
      varela: 'Electron. One unit of negative charge, and a mass of 1/1836 of a proton. No experiment has ever seen one decay. Thomson found it in 1897. It was the first particle known to be smaller than an atom.',
      souto: 'Sparks. They keep apart from each other, because like charges repel. When the crest lights up, step out of the red ring. If five form a circle, leave through the gap.',
      tu: (st) => 'Seen ' + (st.vistos || 0) + '. Measured ' + (st.medidos || 0) + '. ' + ((st.cambiados || 0) ? 'The W fused ' + st.cambiados + ' into neutrons. ' : '') + 'Not one has decayed.',
      frag: { n: 1, arco: 1, noche: 1, txt: 'Night 1. At 2.6 sigma my hand was over the dump button, and I took it away. Weld twelve went before the thirty seconds were up. The first things out of the light were these, hopping sideways and keeping their distance.' } },
    physics: [['What it is', 'A basic particle with nothing inside. It has one unit of negative charge and is the lightest particle with charge. As far as anyone can measure, it has no size at all.'],
      ['Why they glow when they turn', 'A charge that changes direction gives off light forward, along its path. The lighter the particle, the more light it gives. This is called synchrotron light, after the machines where it was first seen.']],
    hall: [['In the hall', 'They come in swarms and push each other apart, because like charges repel. The crest lights up, a red ring marks the floor, and the bolt lands 0.6 seconds later.'],
      ['The fan', 'One that circles you for two seconds fires a fan of light. Step out of the red wedge. Five in a ring fire together.']],
    history: { fecha: '1897', quien: 'J. J. Thomson', donde: 'Cavendish Laboratory, Cambridge', imagen: 'A cathode ray tube bent by a magnet',
      txt: ['In 1897 Thomson bent cathode rays, the glow inside an empty glass tube, with electric and magnetic fields. He showed they were particles far lighter than any atom. Nobel Prize, 1906. In 1947 a team at General Electric first saw electrons glow inside a ring accelerator.'] },
    rigour: { real: ['Its mass, its charge, its stability and the forces it feels all come from the official particle tables (PDG 2026).', 'Like charges repel. A charge that changes direction gives off light, mostly straight ahead.', 'Real clouds of electrons build up inside the CERN beam pipes.'],
      game: ['A real electron throws no lightning.', 'Real light from a turning electron shoots straight ahead along its path. In the game the fan bends toward you.', 'A free electron and a free proton cannot make a neutron. The neutron is a little too heavy.', 'No machine keeps what it measures. GALICERN, Varela and Souto are fictional.'] },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), leptons.","C. A. de Coulomb, Histoire de l'Académie Royale des Sciences, 569 (1785).","J. J. Thomson, Philosophical Magazine 44, 293 (1897).","Nobel Prize in Physics 1906, J. J. Thomson, nobelprize.org.","F. R. Elder, A. M. Gurewitsch, R. V. Langmuir and H. C. Pollock, Physical Review 71, 829 (1947)."],
});

// ===================== en la sala =====================
// Se engancha con una línea por sitio en juego.js (estalla, el paso del monstruo, ataque, mata y el mundo) y en dibuja.js (cuadro, avisos, encima y mundo).
// El electrón sigue siendo el tipo chispa de TIPOS, con su vida, su velocidad y su chispa de siempre. Lo nuevo es esto.
// Enjambre. Del choque sale en grupos de 3 a 5, como la nube de electrones que la luz de sincrotrón arranca de la pared del tubo del LHC.
// Coulomb. Los del mismo signo se repelen con una fuerza que cae con el cuadrado de la distancia. Si se acercan demasiado salta un arco y se empujan.
// Sincrotrón. Una carga que gira radia luz hacia delante. Si da vueltas a tu alrededor más de dos segundos, suelta un abanico de luz.
// El anillo. Cinco del mismo enjambre te rodean, giran juntos y disparan sus cinco abanicos a la vez. Hay que buscar el hueco.
const CH15S = { ritmo: 1.4, fanG: 6, coulomb: 9, arco: 2.2, cerca: 6, lejos: 10, sinc: 2.0, cdF: [12, 16], cono: { ab: 0.2, L: 14, lead: 0.08, dano: 16, fija: 0.12, fuego: 0.66 },
  anillo: { R: 7.5, w: 0.85, gira: 2.3, dur: 1.65, fuego: 0.7, ab: 0.16, cada: 26, min: 5 }, luz: [0.35, 0.9, 1], blanco: [0.92, 1, 1], pel: [1, 0.42, 0.3] };
const ch15S = () => G.ch15 || (G.ch15 = { arcos: [], fans: [], marcas: [], anillo: null, tAnillo: -99, par: {} });
// Cuántos más salen con el primero. 0 los primeros 20 s, después 2 a 4 según la noche y la oleada
function chispaEnjambre(libres) { if (G.t < 20 || G.tutorial || libres <= 1) return 0; const nv = G.niv || 1, o = G.oleada || 1;
  const n = 3 + (o >= 4 || nv >= 3 ? 1 : 0) + (o >= 7 || nv >= 4 && o >= 3 ? 1 : 0); return Math.max(0, Math.min(n, n === 5 ? Math.max(libres, 3) + 2 : libres) - 1); }      // el de cinco puede pasarse en dos, para que el anillo llegue
const ch15Ang = (a) => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
// El paso de un electrón libre. Devuelve su velocidad [vx, vy]. Lo llama juego.js en vez del movimiento de siempre
function chispaMueve(m, dt, d, ux, uy, T) {
  const t = G.t, J = G.J, S = ch15S(), fase = ((t / CH15.fr + m.id * 0.37) % 1), hop = Math.max(0, Math.sin(fase * Math.PI)); let vx = 0, vy = 0;
  const A = S.anillo, slot = A && A.fase === 'gira' ? A.ids.indexOf(m.id) : -1;
  if (slot >= 0) { const a = A.a0 + slot * 6.2832 / A.ids.length + A.sg * CH15S.anillo.w * (t - A.t0), tx = J.x + Math.cos(a) * CH15S.anillo.R, ty = J.y + Math.sin(a) * CH15S.anillo.R * 0.8, ex = tx - m.x, ey = ty - m.y, el = Math.hypot(ex, ey) || 1;
    vx = ex / el * Math.min(10, el * 4); vy = ey / el * Math.min(10, el * 4); m.sinc = (m.sinc || 0) + dt; m.sincS = A.sg; m.th = Math.atan2(m.y - J.y, m.x - J.x); m.esp = J.x < m.x; return [vx, vy]; }
  // de lado y siempre de cara a ti, entre 6 y 10 metros
  const s = d < CH15S.cerca ? -1 : d > CH15S.lejos ? 1 : 0, lat = m.lat || (m.lat = m.id % 2 ? 1 : -1);
  vx = (ux * s - uy * lat * 0.85) * T.vel * hop; vy = (uy * s + ux * lat * 0.85) * T.vel * hop;
  // Coulomb. Cargas iguales se repelen
  let rx = 0, ry = 0; for (const o of G.mon) { if (o === m || o.muerto || o.t !== 'chispa' || !!o.anti !== !!m.anti || o.est === 'nace' || o.sale) continue; const ex = m.x - o.x, ey = m.y - o.y, dd = Math.hypot(ex, ey); if (dd > 5.5 || dd < 0.01) continue;
    const f = Math.min(7, CH15S.coulomb / Math.max(0.6, dd * dd)); rx += ex / dd * f; ry += ey / dd * f;
    if (dd < CH15S.arco && m.id < o.id) { const k = m.id + ':' + o.id; if (t - (S.par[k] || -9) > 0.55) { S.par[k] = t; S.arcos.push({ a: m.id, b: o.id, t0: t, sem: Math.floor(t * 97) }); m.kx += ex / dd * 4; m.ky += ey / dd * 4; o.kx -= ex / dd * 4; o.ky -= ey / dd * 4; if (typeof SON !== 'undefined' && SON.chisporroteo) SON.chisporroteo(m.x, m.y, 1.6); } } }
  vx += rx * (0.5 + 0.5 * hop); vy += ry * (0.5 + 0.5 * hop);
  // ¿está girando a tu alrededor? Lo mide el ángulo que barre
  const th = Math.atan2(m.y - J.y, m.x - J.x); if (m.th !== undefined && dt > 0) { const w = ch15Ang(th - m.th) / dt, k = 1 - Math.exp(-dt / 0.35); m.wv = (m.wv || 0) + (w - (m.wv || 0)) * k;
    const gira = d > 4 && d < 13 && Math.abs(m.wv) > 0.16 && (!m.sincS || Math.sign(m.wv) === m.sincS); if (gira) { m.sinc = (m.sinc || 0) + dt; m.sincS = Math.sign(m.wv); } else { m.sinc = Math.max(0, (m.sinc || 0) - dt * 1.5); if (!m.sinc) m.sincS = 0; } } m.th = th;
  // ataque. La chispa de siempre o, si lleva dos segundos girando, el abanico
  // dirección de arte. La sala entera de electrones empieza un ataque cada CH15S.ritmo segundos como mucho. El enjambre presiona sin multiplicar el daño
  const fanOk = (m.sinc || 0) >= CH15S.sinc && t >= (m.cdF || 0) && t >= (S.fanG || 0) && !G.tutorial;      // el que ya gira tiene preferencia, así el abanico sigue saliendo
  if (m.cd <= 0 && d > 4 && d < 15 && (t >= (S.ataG || 0) || fanOk) && !(A && A.ids.includes(m.id)) && G.mon.filter(o => o.t === 'chispa' && o.est === 'ataca' && !o.muerto).length < 2) {
    const fan = fanOk; S.ataG = t + CH15S.ritmo; if (fan) S.fanG = t + CH15S.fanG; m.modo = fan ? 'abanico' : 'chispa'; m.durA = 0; if (fan) { m.cdF = t + CH15S.cdF[0] + Math.random() * (CH15S.cdF[1] - CH15S.cdF[0]); m.sinc = 0; } empieza(m); }
  return [vx, vy];
}
// El ataque. Devuelve true si es el abanico o el anillo. La chispa de siempre sigue en juego.js
function chispaAtaque(m, T, dt, d, ux, uy) {
  if (m.modo !== 'abanico' && m.modo !== 'anillo') return false;
  const J = G.J, q = m.q, an = m.modo === 'anillo', fuego = an ? CH15S.anillo.fuego : CH15S.cono.fuego;
  if (!m.fijo && q >= CH15S.cono.fija) { m.fijo = true; m.cx = m.x; m.cy = m.y; const a = Math.atan2(J.y - m.y, J.x - m.x); m.ca = a + (an ? 0 : CH15S.cono.lead * (m.sincS || 1)); m.cab = an ? CH15S.anillo.ab : CH15S.cono.ab; m.cL = an ? CH15S.anillo.R * 1.6 : CH15S.cono.L; }
  if (m.fijo && !m.hecho && q >= fuego) { m.hecho = true; m.tFan = G.t; const dx = J.x - m.cx, dy = J.y - m.cy, dd = Math.hypot(dx, dy), da = Math.abs(ch15Ang(Math.atan2(dy, dx) - m.ca));
    if (dd < m.cL && da < m.cab + 0.35 / Math.max(1, dd)) danaJugador(G.niv === 1 && !an ? 12 : CH15S.cono.dano, m.cx, m.cy, CH15S.luz, 'chispa');      // en la noche 1 el abanico suelto pega como la chispa
    ch15S().fans.push({ x: m.cx, y: m.cy, a: m.ca, ab: m.cab, L: m.cL, t0: G.t, sem: m.id * 13, anti: !!m.anti }); m.kx -= Math.cos(m.ca) * 5; m.ky -= Math.sin(m.ca) * 5; tiembla(an ? 1.8 : 1.2);
    try { if (typeof SON !== 'undefined' && SON.c) { const p = SON.pan(m.cx, m.cy); SON.zap(0.3, 0.2, 6200, 1400, p, 0.5); SON.ruido({ dur: 0.4, vol: 0.25, f: [5200, 2400], q: 1.5, buf: 'crepita', pan: p, rev: 0.5 }); } } catch (e) { } }
  return true;
}
// Una vez por paso. El anillo de cinco y la limpieza de lo que se pinta
function chispaMundoPaso(dt) {
  const S = ch15S(), t = G.t, J = G.J, C = CH15S.anillo;
  S.arcos = S.arcos.filter(a => t - a.t0 < 0.32); S.fans = S.fans.filter(f => t - f.t0 < 0.45); S.marcas = S.marcas.filter(f => t - f.t0 < 1.1);
  const A = S.anillo;
  if (!A) { if (t - S.tAnillo < C.cada || G.calma > 0 || !epicoLibre('anillo')) return; const grupos = {};      /* el árbitro común mira jefe, élite y los demás momentos */
    for (const m of G.mon) { if (m.muerto || m.t !== 'chispa' || m.anti || m.est !== 'vive' || m.sale || m.atur > 0 || !m.enj) continue; const d = Math.hypot(m.x - J.x, m.y - J.y); if (d < 3 || d > 14) continue; (grupos[m.enj] = grupos[m.enj] || []).push(m); }
    const g = Object.values(grupos).find(l => l.length >= C.min); if (!g) return; const ms = g.slice(0, 5);
    S.anillo = { ids: ms.map(m => m.id), t0: t, fase: 'gira', sg: ms[0].lat || 1, a0: Math.atan2(ms[0].y - J.y, ms[0].x - J.x) }; S.tAnillo = t; for (const m of ms) m.cd = 99; epicoToma('anillo', C.gira, () => !!S.anillo && G.ch15 === S);
    texto(J.x, J.y + 3.2, 'synchrotron ring', CH15S.luz); try { if (typeof SON !== 'undefined' && SON.c) { SON.tono({ f: [180, 900], dur: C.gira, tipo: 'sawtooth', vol: 0.05, sucio: true, lp: [600, 5000], trem: 18, at: C.gira * 0.8 }); SON.aviso(J.x, J.y); } } catch (e) { } return; }
  const vivos = A.ids.map(id => G.mon.find(m => m.id === id && !m.muerto)).filter(Boolean);
  if (A.fase === 'gira') { if (vivos.length < 3) { for (const m of vivos) m.cd = 1.5; S.anillo = null; return; }
    if (t - A.t0 >= C.gira) { A.fase = 'fuego'; A.t1 = t; A.ids = vivos.map(m => m.id); for (const m of vivos) { m.est = 'ataca'; m.q = 0; m.fijo = false; m.hecho = false; m.sonado = false; m.modo = 'anillo'; m.durA = C.dur; m.atur = 0; }
      try { if (typeof SON !== 'undefined' && SON.c) SON.carga(C.dur * C.fuego, J.x, J.y); } catch (e) { } } }
  else if (t - A.t1 > C.dur + 0.1) { for (const m of vivos) { m.cd = 2 + Math.random(); m.durA = 0; m.sinc = 0; } S.anillo = null; }
}
// La muerte. Se queda en un punto de luz y el detector lo marca
function chispaMuere(m) { if (m.anti) return; ch15S().marcas.push({ x: m.x, y: m.y, z: m.z || 0, t0: G.t }); }

// ----- lo que se pinta -----
// El cuadro de cada momento. Los suyos salen del mismo dibujo de la ficha
// Devuelve el nombre del cuadro y deja en m.c8 su vista y su espejo, que pon lee por m.esp y chispaMira
function chispaCuadro(m, t, f) {
  /* Nunca devuelve los chispa_m viejos. El positrón se pinta con sus propias vistas po16 en ente_positron.js y no pasa por aquí */
  let st = 'm', i = Math.floor(((t / CH15.fr + m.id * 0.37) % 1) * 8);
  if (m.est === 'ataca') { if (m.modo === 'abanico' || m.modo === 'anillo') { const fu = m.modo === 'anillo' ? CH15S.anillo.fuego : CH15S.cono.fuego; st = 's'; i = m.q < fu ? Math.min(3, Math.floor(m.q / fu * 4)) : m.q < fu + 0.12 ? 4 : 5; } else { st = 'a'; i = Math.min(9, Math.floor(m.q * 10)); } }
  else if (m.est === 'nace') i = Math.floor(t * 14) % 8;
  if (typeof dirCuadro !== 'function') return f;
  const C = m.c8 = dirCuadro(CH16_VISTAS, chispaRumbo(m), st, i, f, (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)); m.esp = C.esp; return C.f;
}
// Hacia dónde mira. Salta de lado y siempre de cara a ti, así que la cara te busca y se tuerce un poco hacia su salto (peso 2).
// Al avisar la chispa te mira. El abanico mira por su cono en cuanto lo fija. En el anillo gira contigo y te sigue mirando
function chispaRumbo(m) {
  if (m.est === 'nace') return m.d8 ? m.d8.g : dirElige(m, { mira: G.J, ya: true });
  if (m.est === 'ataca') return (m.modo === 'abanico' || m.modo === 'anillo') && m.fijo ? dirElige(m, { dx: Math.cos(m.ca), dy: Math.sin(m.ca), ya: true, hist: 6 }) : dirElige(m, { mira: G.J, ya: true, hist: 6 });
  return dirElige(m, { hacia: G.J, peso: 2, hist: 20 });      // salta a tirones y los empujones de Coulomb lo tuercen, así que pide más para cambiar de vista
}
// Hacia dónde mira mientras ataca. Con ocho direcciones manda el espejo de su vista
function chispaMira(m) { if (m.c8) return m.c8.esp; if (m.modo === 'abanico' || m.modo === 'anillo') return m.fijo ? Math.cos(m.ca) < 0 : G.J.x < m.x; return G.J.x < m.x; }
// Encima del cuerpo. El halo, el núcleo que late, la cresta que se carga y la luz de sincrotrón cuando gira
function chispaSobre(m, S, p, t, dtR, z) {
  if (m.anti || m.est === 'nace' && m.q < 0.3) return; const sp = S(p), fase = ((t / CH15.fr + m.id * 0.37) % 1), hop = m.est === 'vive' ? Math.round(Math.sin(fase * Math.PI) * 6) : 0, L = CH15S.luz;
  PIN.mancha(sp[0], sp[1] - 14 - hop, 24, 22, L, 0.22, 1.6); foco(p[0], p[1] - 14 - hop, 24, L, 0.75, 0.3);
  const atras = m.c8 && (m.c8.v === 0 || m.c8.v === 45) ? (m.c8.v === 0 ? 0.35 : 0.6) : 1;      // de espaldas el núcleo se ve por dentro del plasma y luce menos
  PIN.mancha(sp[0], sp[1] - 8 - hop, 5, 5, CH15S.blanco, (0.55 + 0.3 * Math.sin(t * 13 + m.id)) * atras, 1.3);
  if (m.est === 'ataca') { const fu = m.modo === 'anillo' ? CH15S.anillo.fuego : m.modo === 'abanico' ? CH15S.cono.fuego : TIEMPOS.chispa.golpe, k = clamp(m.q / fu, 0, 1), cy = sp[1] - 34 - 4 * k;
    if (m.q < fu) { PIN.mancha(sp[0], cy, 6 + 12 * k, 6 + 12 * k, L, 0.4 + 0.5 * k, 1.5); PIN.mancha(sp[0], cy, 3 + 4 * k, 3 + 4 * k, BLANCO, 0.6 + 0.4 * k, 1.2); foco(p[0], p[1] - 34, 14 + 16 * k, L, 0.6 + 1.2 * k, 0.4);
      if (SUENA && azarV() < dtR * 40 * k) G.part.push({ x: sp[0] + CX + entV(-5, 5), y: cy + CY + entV(-5, 5), vx: entV(-50, 50), vy: entV(-70, 10), g: 160, v: 0.25, t: 0, c0: BLANCO, c1: L, tam: 1 }); } }
  // la luz de sincrotrón. Cuando gira, radia hacia delante, a lo largo de su camino. Avisa de que el abanico viene
  if (m.est === 'vive' && (m.sinc || 0) > 0.8 && m.sincS) { const J = G.J, k = clamp(((m.sinc || 0) - 0.8) / (CH15S.sinc - 0.8), 0, 1), rx = m.x - J.x, ry = m.y - J.y, rl = Math.hypot(rx, ry) || 1, tx = -ry / rl * m.sincS, ty = rx / rl * m.sincS;
    const a = S(pies(m.x, m.y, 0.6)), b = S(pies(m.x + tx * (2.5 + 3 * k), m.y + ty * (2.5 + 3 * k), 0.6)), dx = b[0] - a[0], dy = b[1] - a[1], ll = Math.hypot(dx, dy) || 1;
    fxConoRelleno(a[0], a[1], dx / ll, dy / ll, ll, 0.16, 0.9, L, (0.18 + 0.4 * k) * (0.8 + 0.2 * Math.sin(t * 30)));
    for (let i = 0; i < 2; i++) { const u = ((t * 2.4 + i * 0.5 + m.id * 0.13) % 1); PIN.mancha(a[0] + dx * u, a[1] + dy * u, 3, 3, BLANCO, 0.6 * k * (1 - u), 1.2); } }
}
// Los avisos. Devuelve true si los pinta. La chispa con su aro rojo y su rayo cian. El abanico con su cono rojo
function chispaAviso(m, S, s, t, dtR) {
  const q = m.q, TM = TIEMPOS.chispa, PEL = CH15S.pel, L = m.anti ? [1, 0.45, 0.85] : CH15S.luz, fin = (u) => u > 0.82 && Math.floor(t * 20) % 2 ? 0.35 : 1;
  if (m.modo === 'abanico' || m.modo === 'anillo') { const fu = m.modo === 'anillo' ? CH15S.anillo.fuego : CH15S.cono.fuego;
    if (m.fijo && q < fu) { const k = clamp((q - CH15S.cono.fija) / (fu - CH15S.cono.fija), 0, 1), o = S(pies(m.cx, m.cy)), Lm = m.cL || CH15S.cono.L, an = m.modo === 'anillo', e = S(pies(m.cx + Math.cos(m.ca) * Lm, m.cy + Math.sin(m.ca) * Lm)),
        e1 = S(pies(m.cx + Math.cos(m.ca + m.cab) * Lm, m.cy + Math.sin(m.ca + m.cab) * Lm)), e2 = S(pies(m.cx + Math.cos(m.ca - m.cab) * Lm, m.cy + Math.sin(m.ca - m.cab) * Lm)), ang = Math.atan2(e[1] - o[1], e[0] - o[0]), Lp = Math.hypot(e[0] - o[0], e[1] - o[1]);
      const ab = Math.abs(ch15Ang(Math.atan2(e1[1] - o[1], e1[0] - o[0]) - Math.atan2(e2[1] - o[1], e2[0] - o[0]))) / 2, ux = Math.cos(ang), uy = Math.sin(ang), f = fin(k);
      ch15Cuña(S, m.cx, m.cy, m.ca, m.cab, Lm, [0.02, 0.03, 0.08], 0.35 * f, 0.25 * f, false); ch15Cuña(S, m.cx, m.cy, m.ca, m.cab, Lm, PEL, (0.16 + 0.1 * k) * f, (0.08 + 0.06 * k) * f, true); ch15Cuña(S, m.cx, m.cy, m.ca, m.cab, Lm * Math.max(0.1, m9Suave(k)), mezcla(PEL, BLANCO, 0.3), (0.2 + 0.4 * k) * f, (0.12 + 0.25 * k) * f, true);
      for (const sg of [-1, 1]) { const ex = o[0] + Math.cos(ang + sg * ab) * Lp, ey = o[1] + Math.sin(ang + sg * ab) * Lp; PIN.linea(o[0], o[1], ex, ey, an ? 3 : 5, [0.02, 0.03, 0.08], 0.5 * f, 1); PIN.linea(o[0], o[1], ex, ey, an ? 1.6 : 2.5, PEL, (an ? 0.35 + 0.35 * k : 0.6 + 0.4 * k) * f, an ? 1.8 : 2.6); }
      PIN.mancha(o[0], o[1] - 30, 10 + 10 * k, 10 + 10 * k, CH15S.luz, 0.5 + 0.4 * k, 1.5); }
    return true; }
  if (m.fijo && q < TM.golpe) { const k = clamp((q - TM.fija) / (TM.golpe - TM.fija), 0, 1), b = S(pies(m.bx, m.by)); fxCarril(s[0], s[1] - 32, b[0], b[1] - 3, 8, k, PEL, 0.9, { pasos: 6 }); fxZona(b[0], b[1], 19, k, PEL, fin(k)); }
  if (m.tRayo && t - m.tRayo < 0.16) { const k = 1 - (t - m.tRayo) / 0.16, b = S(pies(m.bx, m.by)), s6 = Math.floor(t * 60) * 7 + m.id, y0 = s[1] - 36;
    fxTubo(s[0], y0, b[0], b[1] - 3, 3 + 4 * k, L, Math.min(1, 0.4 + k), { luz: 1.4, colN: BLANCO, fil: 0 }); relampago(s[0], y0, b[0], b[1] - 3, s6, 6, 3.5, L, 0.6 + 0.4 * k, 0.6, 4); relampago(s[0], y0, b[0], b[1] - 3, s6 + 50, 9, 1.6, BLANCO, 0.9 * k, 0.4, 3);
    if (m.rayoV !== m.tRayo && SUENA) { m.rayoV = m.tRayo; fxGolpe(m.bx, m.by, { col: L, f: 1, z: 0.15, para: 0, tiembla: 1.2, grieta: true }); }
    PIN.mancha(b[0], b[1] - 3, 26, 26, L, 0.9 * k, 1.4); PIN.mancha(b[0], b[1] - 3, 9, 9, BLANCO, k, 1); }
  return true;
}
// Una cuña en el suelo, del vértice (x, y) en el mundo, con ángulo a y medio ángulo ab. Triángulos de verdad, no una banda
function ch15Cuña(S, x, y, a, ab, L, col, a0, a1, luz) { const o = S(pies(x, y)), P = [o], C = [[col[0], col[1], col[2], a0]], n = 10;
  for (let i = 0; i <= n; i++) { const b = a - ab + 2 * ab * i / n; P.push(S(pies(x + Math.cos(b) * L, y + Math.sin(b) * L))); C.push([col[0], col[1], col[2], a1]); } PIN.abanico(P, C, -1e4, luz); }
// El mundo. Los arcos entre vecinos, los abanicos que salen, el anillo y las marcas del detector
function chispaMundo(S, dtR) {
  const W = G.ch15; if (!W) return; const t = G.t, L = CH15S.luz, de = (id) => G.mon.find(m => m.id === id && !m.muerto);
  for (const a of W.arcos) { const A = de(a.a), B = de(a.b); if (!A || !B) continue; const k = 1 - (t - a.t0) / 0.32, p = S(pies(A.x, A.y, 0.75)), q = S(pies(B.x, B.y, 0.75)), s = a.sem + Math.floor(t * 40) * 3;
    relampago(p[0], p[1], q[0], q[1], s, 5, 2.4, L, 0.9 * k, 0.5, 3.5); relampago(p[0], p[1], q[0], q[1], s + 31, 6, 1, BLANCO, k, 0, 2.2); for (const z of [p, q]) PIN.mancha(z[0], z[1], 10, 10, BLANCO, 0.6 * k, 1.3); foco((p[0] + q[0]) / 2 + CX, (p[1] + q[1]) / 2 + CY, 22, L, 1.1 * k, 0.4 * k); }
  for (const f of W.fans) { const u = (t - f.t0) / 0.45, k = 1 - u, col = f.anti ? [1, 0.5, 0.85] : L, o = S(pies(f.x, f.y, 0.7)), Lm = (f.L || CH15S.cono.L) * Math.min(1, u * 4);
    for (let i = -2; i <= 2; i++) { const a = f.a + f.ab * i / 2.2, e = S(pies(f.x + Math.cos(a) * Lm, f.y + Math.sin(a) * Lm, 0.7)); fxTubo(o[0], o[1], e[0], e[1], (i ? 2.2 : 3.4) * k + 0.6, col, k, { nucleo: 1, fil: 0, sem: f.sem + i, luz: i ? 0 : 1.6 }); }
    PIN.mancha(o[0], o[1], 26 * k + 8, 22 * k + 6, BLANCO, k, 1.3); }
  const A = W.anillo; if (A) { const J = G.J, g = S(pies(J.x, J.y)), R = CH15S.anillo.R * M.PXM, k = A.fase === 'gira' ? clamp((t - A.t0) / CH15S.anillo.gira, 0, 1) : 1, ms = A.ids.map(de).filter(Boolean);
    PIN.anillo(g[0], g[1], R, 2 + 2 * k, L, (0.25 + 0.45 * k) * (0.7 + 0.3 * Math.sin(t * 18)), true); PIN.anillo(g[0], g[1], R * 0.97, 1, BLANCO, 0.35 * k);
    if (A.fase === 'gira') for (let i = 0; i < ms.length; i++) { const P = ms[i], Q = ms[(i + 1) % ms.length], p = S(pies(P.x, P.y, 0.75)), q = S(pies(Q.x, Q.y, 0.75)); if (Math.floor(t * 9 + i) % 3 === 0) relampago(p[0], p[1], q[0], q[1], Math.floor(t * 30) * 5 + i, 7, 1.4, L, 0.45 * k, 0.3, 2.5); } }
  for (const f of W.marcas) { const u = (t - f.t0) / 1.1, p = S(pies(f.x, f.y, f.z + 0.5)), d = 22 - 12 * Math.min(1, u * 2.5), al = u > 0.75 ? (Math.floor(t * 16) % 2 ? 0.9 : 0.2) * (1 - u) * 4 : 1, Y = [1, 0.82, 0.23];
    PIN.mancha(p[0], p[1], 6, 6, BLANCO, al, 1.2); PIN.mancha(p[0], p[1], 14, 14, L, 0.5 * al, 1.5);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = p[0] + sx * d, y = p[1] + sy * d * 0.8; PIN.linea(x, y, x - sx * 7, y, 2, Y, al, 2.4); PIN.linea(x, y, x, y - sy * 7, 2, Y, al, 2.4); } }
}
// La tarjeta NUEVO EN EL CUADERNO del tutorial y los respaldos que leen FICHAS.chispa.cuadro piden un cuadro de las vistas ch16.
// Sin esto ucuadroFicha cogía el primer chispa_ del atlas, que es el electrón viejo.
if (typeof FICHAS !== 'undefined' && FICHAS.chispa) FICHAS.chispa.cuadro = 'ch16_v135_m0';
