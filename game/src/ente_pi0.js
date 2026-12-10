// El pión neutro rehecho, el farolillo de Souto.

// Un farolillo de papel blanco con tapas de latón dorado, sin alas, que flota y sube y baja despacio. Por el papel se ven sus dos núcleos,
// un quark y su antiquark unidos por una cuerda de gluon. Parpadean entre arriba y antiarriba y abajo y antiabajo, porque el π⁰ es una mezcla de los dos.
// Al acabar su vida se hincha 0,8 s, dos franjas marcan el suelo en línea y revienta en dos fotones espalda con espalda. Esa es su muerte.
// Una vez de cada 85 (el 1,174 % del PDG) uno de los fotones sale como un par de electrón y positrón, el par de Dalitz.
// Si lo revientas tú, el estallido sigue la línea del disparo y un fotón entra en tu detector en vez de en ti. El otro sigue y pega a lo que tenga carga.
// El tipo de la partida sigue llamándose bengala, así los guardados, la práctica y las tablas de técnicas siguen valiendo.
// Tres partes. El dibujo (p0Pinta, que usan la ficha y el horneado de los cuadros del atlas), la ficha ente2 y el monstruo de la sala.
'use strict';

// ===================== colores y cifras =====================
const P0 = {
  pap: ['#7a5a2e', '#dcc08a', '#f7ecd2', '#fffaf0', '#ffffff'],      // papel. Sombra honda, sombra, medio, luz de dentro, brillo
  oro: ['#3a1f06', '#8a5412', '#d0962a', '#ffd458', '#fff3b8'],      // latón de las tapas, el asa y la borla
  cost: '#a9803e', calor: '#ffe7a0', tinta: '#2a1708',
  // sala
  hp: 32, vel: 1.7, R: 6, vida0: 3.4, vida1: 2.6, hinche: 0.8, L: 9, dano: 15, ancho: 0.55, sep: 0.6, dalitz: 0.01174,
  ORO: [1, 0.84, 0.45], LUZ: [1, 0.95, 0.78], CIA: [0.35, 0.9, 1], ROS: [1, 0.42, 0.85],
};
// Los canales del PDG 2025. El doble Dalitz (3,3 en cien mil) y el resto se dejan fuera, suman menos de una en diez mil
const P0_DECAY = [{ p: 0.98823, productos: ['gamma', 'gamma'], rot: 'π⁰ → γ γ' }, { p: 0.01174, productos: ['gamma', 'e', 'e+'], rot: 'π⁰ → γ e⁺ e⁻' }];
// El parpadeo de los núcleos. El sabor va y viene entre u ū y d d̄ y el color pasa por los tres, porque un mesón lleva todos a la vez
const P0_PAR = [['u', 'R'], ['d', 'G'], ['u', 'B'], ['d', 'R'], ['u', 'G'], ['d', 'B']], P0_ANTI = { R: 'C', G: 'M', B: 'Y' };
const P0_LETRA = { u: ['101', '101', '111'], d: ['001', '111', '101', '111'] };
// La casilla del parpadeo en el instante t. Duran de 0,2 a 0,48 s, sin ritmo fijo. f es lo que lleva de casilla. Al empezar, un instante con los dos a la vez
function p0Slot(t) { const s = t * 3.1 + 0.6 * Math.sin(t * 1.7), k = Math.floor(s); return { i: ((k % 6) + 6) % 6, f: s - k }; }
const p0ColPar = (i) => { const [f, c] = P0_PAR[i], C = BIBLIA.color; return { f, q: C[c], a: C[P0_ANTI[c]] }; };

const p0Cl = (v, a, b) => Math.max(a, Math.min(b, v));
const p0Suave = (u) => { u = p0Cl(u, 0, 1); return u * u * (3 - 2 * u); };
const p0h = (n) => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };

// ===================== el dibujo =====================
// Ocho direcciones. th es hacia dónde mira el farol, en grados desde la cámara. 0 de frente (vista 180) y 180 de espaldas
// (vista 0). La de lado va girada unos 25 grados hacia ti, como el pión. a es lo lateral, d hacia donde mira y h la altura. El papel es redondo y no cambia.
// Lo que gira es la cara pintada, el asa de alambre (de frente un arco, de lado casi un aro de canto), la borla que se queda atrás, la costura de la espalda
// y los dos núcleos, que giran dentro del papel y se ven en todas las vistas.
const P0_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
function p0Vista(V) { const th = (P0_TH[V] !== undefined ? P0_TH[V] : 180 - V) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si, p: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si, -a * si + d * co] }; }
// Dónde caen los dos núcleos dentro del papel. giro los hace girar en el plano del suelo (a, d) y lo que se acerca a la cámara baja un poco
function p0NucPos(Vw, sep, g0, yN) { const co = Vw ? Vw.co : 1, si = Vw ? Vw.si : 0;
  return [-1, 1].map(s => { const a = s * Math.cos(g0) * sep, d = s * Math.sin(g0) * sep; return [a * co + d * si, yN + 0.45 * (-a * si + d * co), -a * si + d * co]; }); }
// La normal de un punto como color, x a la derecha e y hacia arriba
const p0Nor = (nx, ny) => { const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny)), h = (v) => ('0' + Math.round(p0Cl(v * 0.5 + 0.5, 0, 1) * 255).toString(16)).slice(-2); return '#' + h(nx) + h(ny) + h(nz); };
// Todo en texeles, con el pie (la punta de la borla) en (0, 0). El centro del papel va a 19 texeles del suelo.
// P trae la forma del momento. sx y sy hinchan el papel, calor lo enciende, sepN y giro mueven los núcleos, grietas abre costuras de luz.
// Con P.vista se pinta en su vista de la sala. Sin ella es la ficha de siempre.
function p0Cuerpo(c, K, P) {
  const pase = P.pase || 'color', em = pase === 'emis', nr = pase === 'nor', t = P.t || 0, mz = kitMezcla, Vw = P.vista !== undefined ? p0Vista(P.vista) : null, co = Vw ? Vw.co : 1, si = Vw ? Vw.si : 0;
  const papel = (col) => em ? '#ffffff' : nr ? '#8080ff' : col, metal = (col, ny) => em ? '#000000' : nr ? (Vw ? p0Nor(0, ny === undefined ? 0.2 : ny) : '#8080ff') : col;
  const calor = (col) => P.calor > 0 ? mz(col, mz(P0.calor, '#ffffff', P.calor * 0.7), Math.min(1, P.calor * 0.75)) : col;
  const rx = 12 * (P.sx || 1), ry = 9.5 * (P.sy || 1), O = P0.oro;
  c.save(); c.translate(Math.round((P.dx || 0) * (Vw ? si : 1)), Math.round(-19 + (P.dy || 0))); if (P.rot) c.rotate(P.rot * (Vw ? si : 1));
  const el = (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, Math.max(0.5, a), Math.max(0.5, b), 0, 0, 6.2832); };
  // el asa de alambre, detrás de la tapa
  if (!P.sinTapa && !Vw) { c.strokeStyle = metal(O[1]); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-2.5, -ry - 1.5); c.quadraticCurveTo(0, -ry - 6.5, 2.5, -ry - 1.5); c.stroke();
    if (!em && !nr) { c.strokeStyle = O[3]; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2, -ry - 2.5); c.quadraticCurveTo(-1, -ry - 5.2, 0.6, -ry - 5); c.stroke(); } }
  else if (!P.sinTapa) {      // el asa gira con el farol. De frente un arco, de lado un aro de canto que deja ver su hueco
    const w = Math.max(0.9, 2.5 * Math.abs(co)), tl = 0.28 * 2.5 * si * Math.sign(co || 1), y0 = -ry - 1.5;
    c.strokeStyle = metal(O[1], 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-w, y0 + tl); c.quadraticCurveTo(0, y0 - 5, w, y0 - tl); c.stroke();
    if (!em && !nr) { c.strokeStyle = O[co > -0.05 ? 3 : 2]; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-w * 0.8, y0 - 1 + tl * 0.8); c.quadraticCurveTo(-w * 0.4, y0 - 3.7, w * 0.25, y0 - 3.5); c.stroke(); } }
  // la tapa de arriba, un aro de latón
  const tapa = (y0, y1, wa, wb, arriba) => { if (P.sinTapa) return; c.fillStyle = metal(O[2], arriba ? 0.6 : -0.5); c.beginPath(); c.moveTo(-wa, y0); c.lineTo(wa, y0); c.lineTo(wb, y1); c.lineTo(-wb, y1); c.closePath(); c.fill();
    if (em || nr) return; c.fillStyle = O[3]; c.fillRect(Math.round(-wa), Math.round(y0), Math.round(wa * 2 * 0.55), 1); c.fillStyle = O[4]; c.fillRect(Math.round(-wa + 1), Math.round(y0), 2, 1);
    c.fillStyle = O[1]; c.fillRect(Math.round(wa * 0.25), Math.round(y1) - 1, Math.round(wb - wa * 0.25), 1); c.fillStyle = O[1]; c.fillRect(Math.round(arriba ? -wb : -wa), Math.round(arriba ? y1 - 1 : y0 + 1), 1, 1); };
  tapa(-ry - 1.8, -ry + 0.7, 4.2, 5.6, true);
  // el papel. Sombra, medio, la luz de dentro alrededor de los núcleos y el brillo de la sala arriba a la izquierda
  const T = P0.pap.map(calor);
  if (nr && Vw) for (let y = Math.floor(-ry); y <= Math.ceil(ry); y++) for (let x = Math.floor(-rx); x <= Math.ceil(rx); x++) { const nx = (x + 0.5) / rx, ny = (y + 0.5) / ry; if (nx * nx + ny * ny > 1) continue; c.fillStyle = p0Nor(nx * 0.8, -ny * 0.8); c.fillRect(x, y, 1, 1); }      // la normal de una bola de papel
  else { c.fillStyle = papel(T[1]); el(0, 0, rx, ry); c.fill(); }
  if (!(nr && Vw)) {
  c.fillStyle = papel(T[2]); el(-0.7, -0.9, rx - 1.4, ry - 1.4); c.fill();
  c.fillStyle = papel(T[3]); el(0, ry * 0.22, rx * 0.62, ry * 0.48); c.fill();
  if (P.calor > 0.55 && !nr) { c.fillStyle = papel(mz(T[3], '#ffffff', (P.calor - 0.55) * 2)); el(0, ry * 0.16, rx * 0.42, ry * 0.34); c.fill(); }
  c.fillStyle = papel(T[4]); el(-rx * 0.5, -ry * 0.55, rx * 0.2, ry * 0.13); c.fill(); }
  // la espalda. La costura donde se pega el papel baja por detrás, de tapa a tapa, con su solapa más clara y su borde en sombra. Se curva con el papel al girar
  if (Vw && co < -0.05 && !nr && !em) { const k = Math.min(1, -co * 1.5);
    for (let y = Math.round(-ry + 1); y <= Math.round(ry - 1); y++) { const f = Math.sqrt(Math.max(0, 1 - (y / ry) * (y / ry))), d = -rx * f * 0.97, x = Math.round(d * si); if (d * co < 0.5) continue;
      c.fillStyle = mz(T[3], '#ffffff', 0.3); c.fillRect(x, y, k > 0.6 ? 2 : 1, 1); c.fillStyle = mz(T[1], P0.cost, 0.4); c.fillRect(x + (k > 0.6 ? 2 : 1), y, 1, 1); }
    c.fillStyle = mz(T[1], P0.tinta, 0.25); for (const y of [-Math.round(ry * 0.45), Math.round(ry * 0.3)]) { const f = Math.sqrt(1 - (y / ry) * (y / ry)), x = Math.round(-rx * f * 0.97 * si); c.fillRect(x - 1, y, 1, 1); c.fillRect(x + 3, y, 1, 1); } }      // dos puntadas de hilo
  // las costillas de bambú, aros que se ven de un poco arriba y se curvan hacia abajo
  if (!nr) { c.strokeStyle = papel(mz(T[1], P0.cost, 0.55)); c.lineWidth = 1;
    for (const f of [-0.72, -0.42, -0.13, 0.17, 0.47, 0.76]) { const y = f * ry, hw = rx * Math.sqrt(1 - f * f) - 0.7, bow = 0.9 + 0.6 * f; c.beginPath(); c.moveTo(-hw, y); c.quadraticCurveTo(0, y + bow * 1.6, hw, y); c.stroke(); } }
  // las costuras de luz al hincharse. El papel se abre entre las costillas
  if (P.grietas > 0) { c.strokeStyle = em ? '#ffffff' : nr ? '#8080ff' : mz(O[3], '#ffffff', 0.4 + 0.6 * P.grietas); c.lineWidth = 1.2;
    for (const [x, f0, f1, th] of [[-0.48, -0.42, 0.17, 0], [0.42, -0.13, 0.47, 0.2], [-0.1, -0.72, -0.13, 0.4], [0.12, 0.17, 0.76, 0.55], [0.7, -0.42, -0.13, 0.7]]) { const g = p0Cl((P.grietas - th) / 0.3, 0, 1); if (!g) continue;
      const y0 = f0 * ry + 1, y1 = y0 + (f1 * ry - y0) * g, xx = x * rx; c.beginPath(); c.moveTo(xx, y0); c.lineTo(xx + 0.7, (y0 + y1) / 2); c.lineTo(xx, y1); c.stroke(); } }
  // los dos núcleos que se ven por el papel, con su cuerda de gluon. En la sala los pinta la luz de encima (sinNucleos)
  const yN = ry * 0.24 + 0.5, sep = P.sepN === undefined ? 4.6 : P.sepN, g0 = P.giro || 0, eN = P.escN === undefined ? 1 : P.escN;
  const pos = p0NucPos(Vw, sep, g0, yN);
  if (eN > 0.05) {
    if (P.sinNucleos || em || nr) { for (const [x, y] of pos) { c.fillStyle = papel('#ffffff'); el(x, y, 3.2 * eN, 3 * eN); c.fill(); } }
    else {
      const S = P.slot || { i: 0, f: 0.5 }, A = p0ColPar(S.i), B = p0ColPar((S.i + 5) % 6), sup = S.f < 0.13;
      // la cuerda, un muelle verde que tiembla
      const ga = K.BIBLIA.fuerza.gluon, [ax, ay] = pos[0], [bx, by] = pos[1], n = 5; c.strokeStyle = mz(ga, '#ffffff', P.calor * 0.6); c.lineWidth = 1; c.beginPath();
      for (let i = 0; i <= n; i++) { const u = i / n, x = ax + (bx - ax) * u, y = ay + (by - ay) * u + (i % 2 ? -1 : 1) * (i && i < n ? 1.1 + 0.4 * Math.sin(t * 30) : 0); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      const nucleo = (x, y, col, col0, letra, anti, k) => { const r = 2.8 * eN;
        c.fillStyle = mz(T[3], col, 0.4); el(x, y, r + 1.8, r + 1.5); c.fill();      // el papel se tiñe de su luz
        const Tn = K.tonos(col); c.fillStyle = Tn.osc; el(x, y, r, r); c.fill(); c.fillStyle = Tn.med; el(x - 0.4, y - 0.4, r * 0.8, r * 0.8); c.fill();
        if (col0) { c.save(); c.beginPath(); c.rect(x, y - r - 3, r + 2, 2 * r + 6); c.clip(); const T0 = K.tonos(col0); c.fillStyle = T0.osc; el(x, y, r, r); c.fill(); c.fillStyle = T0.med; el(x - 0.4, y - 0.4, r * 0.8, r * 0.8); c.fill(); c.restore(); }      // a mitad de cambio, medio y medio
        c.fillStyle = Tn.bri; c.fillRect(Math.round(x - r * 0.6), Math.round(y - r * 0.65), 1, 1);
        if (eN > 0.7 && k) { const L = P0_LETRA[letra], h = L.length, ox = Math.round(x) - 1, oy = Math.round(y) - (h === 4 ? 2 : 1); c.fillStyle = mz(col, '#05081c', 0.72);
          for (let j = 0; j < h; j++) for (let i = 0; i < 3; i++) if (L[j][i] === '1') c.fillRect(ox + i, oy + j, 1, 1); }
        if (anti) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(x - r * 0.6), Math.round(y - r - 2), Math.max(2, Math.round(r * 1.2)), 1); } };
      const q0 = () => nucleo(pos[0][0], pos[0][1], A.q, sup ? B.q : null, A.f, false, !sup), q1 = () => nucleo(pos[1][0], pos[1][1], A.a, sup ? B.a : null, A.f, true, !sup);
      if (pos[0][2] > pos[1][2]) { q1(); q0(); } else { q0(); q1(); }      // el de lejos primero, así de lado el de cerca lo tapa
    }
  }
  // los ojos, dos óvalos de tinta en el papel con un punto de luz de dentro. La expresión cambia la forma
  if (P.ojos !== false) { const yo = Math.round(-ry * 0.47), sp = Math.round(8 * Math.min(1.15, P.sx || 1)), o = P.ojo || 'pose', ink = em ? '#000000' : nr ? '#8080ff' : P0.tinta, mi = P.mira === undefined ? 1 : P.mira;
    const parpa = o === 'pose' && Math.floor(t * 0.7) % 5 === 0 && (t * 0.7) % 1 < 0.12;
    for (const s of [-1, 1]) { let x = Math.round(s * sp / 2 + mi * 0.5), w = 1;
      if (Vw) { const a = s * sp / 2, z = -a * si + 8 * co; if (z < 1.2) continue; x = Math.round(a * co + 8 * si + mi * 0.5 * co); w = Math.min(1, 0.4 + z / 6); }      // en su vista, el ojo del borde se estrecha y el de detrás no se ve
      c.save(); if (w < 1) { c.translate(x, 0); c.scale(w, 1); c.translate(-x, 0); }
      c.fillStyle = ink;
      if (o === 'cierra' || o === 'muere' || parpa) { c.fillRect(x - 2, yo, 4, 1); c.fillRect(x - 1, yo + 1, 2, 1); c.restore(); continue; }
      if (o === 'recibe') { for (let j = 0; j < 3; j++) { c.fillRect(x + s * (j - 1) * -1 - (s < 0 ? 0 : 0), yo - 1 + j, 1, 1); c.fillRect(x - s * (1 - Math.abs(j - 1)), yo - 1 + j, 1, 1); } c.restore(); continue; }
      if (o === 'mareo') { c.fillRect(x - 1, yo - 2, 3, 1); c.fillRect(x + 1, yo - 1, 1, 2); c.fillRect(x - 1, yo + 1, 3, 1); c.fillRect(x - 1, yo, 1, 1); c.restore(); continue; }
      const h = o === 'cortado' ? 2 : 4; c.beginPath(); c.ellipse(x, yo + (4 - h) / 2, 1.7, h / 2 + 0.4, 0, 0, 6.2832); c.fill();
      if (o === 'avisa' || o === 'ataca') { c.fillRect(x - 2 + (s < 0 ? 0 : 1), yo - 3 - (s < 0 ? 0 : 0), 3, 1); c.fillStyle = papel(T[2]); c.fillRect(s < 0 ? x : x - 2, yo - 2, 2, 1); }
      if (!em && !nr) { c.fillStyle = mz(P0.calor, '#ffffff', 0.5 + 0.5 * (P.calor || 0)); c.fillRect(x + (mi > 0 ? 0 : -1), yo - 1, 1, P.sinNucleos ? 2 : 1); } c.restore(); } }
  // la tapa de abajo y la borla, que se mece
  tapa(ry - 0.7, ry + 1.8, 5.2, 3.8, false);
  if (!P.sinTapa) { const b0 = P.borla || 0, b = Vw ? b0 * 0.6 * co + (-1.4 + b0 * 0.5) * si : b0, y0 = ry + 1.8; c.fillStyle = metal(O[3], -0.3); c.fillRect(-1, Math.round(y0), 3, 2); c.fillStyle = metal(O[1], -0.3); c.fillRect(1, Math.round(y0) + 1, 1, 1);      // en su vista la borla se mece de lado y se queda un poco atrás de donde va
    for (let i = -2; i <= 2; i++) { c.strokeStyle = metal(i === -1 ? O[4] : i % 2 ? O[3] : O[2], -0.5); c.lineWidth = 1; c.beginPath(); c.moveTo(i * 0.7 + 0.5, y0 + 2); c.quadraticCurveTo(i * 0.9 + b * 0.4 + 0.5, y0 + 4.5, i * 1.1 + b + 0.5, y0 + 7 - Math.abs(i) * 0.5); c.stroke(); } }
  c.restore();
}

// Los dos fotones que salen espalda con espalda en la vitrina. Onda dorada con su cabeza blanca. L en texeles desde el centro
function p0Fotones(c, L, k, t, y, em) {
  const col = em ? '#ffffff' : '#ffd86a', cl = em ? '#ffffff' : '#fff8d8';
  for (const s of [-1, 1]) { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); for (let x = 2; x <= L; x += 1) { const yy = y + Math.sin(x * 0.55 - t * 40) * 2.2; x === 2 ? c.moveTo(s * x, yy) : c.lineTo(s * x, yy); } c.stroke();
    c.strokeStyle = cl; c.lineWidth = 1; c.beginPath(); for (let x = 2; x <= L; x += 1) { const yy = y + Math.sin(x * 0.55 - t * 40) * 2.2; x === 2 ? c.moveTo(s * x, yy) : c.lineTo(s * x, yy); } c.stroke();
    c.fillStyle = cl; c.beginPath(); c.ellipse(s * L, y + Math.sin(L * 0.55 - t * 40) * 2.2, 3 * k + 1, 3 * k + 1, 0, 0, 6.2832); c.fill(); } }
// Los trozos de papel y de latón que vuelan al reventar. v de 0 a 1
function p0Trozos(c, v, t, em) {
  for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.3, r = 4 + v * (14 + (i % 3) * 5), x = Math.cos(a) * r, y = -19 + Math.sin(a) * r * 0.8 + v * v * 14, s = Math.max(1, Math.round((3 - (i % 2)) * (1 - v * 0.7)));
    c.fillStyle = em ? '#ffffff' : i % 4 === 0 ? P0.oro[2] : i % 2 ? P0.pap[3] : P0.pap[2]; c.save(); c.translate(Math.round(x), Math.round(y)); c.rotate(v * (i % 2 ? 6 : -5)); c.fillRect(-s, -1, s * 2, 2); c.restore(); }
  if (v < 0.85) { const ty = -36 - v * 18, by = -4 + v * 10; c.fillStyle = em ? '#000000' : P0.oro[2]; c.fillRect(-4, Math.round(ty), 8, 2); c.fillRect(-3, Math.round(by), 6, 2); c.fillStyle = em ? '#000000' : P0.oro[3]; c.fillRect(-4, Math.round(ty), 4, 1); } }

// Los parámetros de cada estado. u va de 0 a 1 dentro del estado, te es el tiempo dentro de él y t el reloj de la vitrina
function p0Params(e, te, u, o) {
  const X = (o && o.extra) || {}, t = (o && o.t) || te, P = { t, sx: 1, sy: 1, dx: 0, dy: 0, rot: 0, calor: 0.12, ojo: 'pose', mira: 1, borla: 0, sepN: 4.6, giro: 0, escN: 1, grietas: 0, slot: p0Slot(t + (X.semilla || 0)) };
  if (e === 'nace') { const k = p0Suave(u / 0.85); P.sy = 0.14 + 0.86 * k + 0.12 * Math.sin(k * Math.PI) * (k > 0.5 ? 1 : 0); P.sx = 1.3 - 0.3 * k; P.calor = 1 - 0.88 * k; P.escN = p0Cl((u - 0.35) / 0.4, 0, 1); P.ojo = u < 0.6 ? 'cierra' : 'pose'; P.dy = Math.round(-3 * (1 - k)); P.borla = 2 * Math.sin(te * 14) * (1 - k); }
  else if (e === 'avanza') { const f = te * 3.9; P.dy = Math.round(Math.sin(te * 3.93) * 2.2); P.rot = 0.05 + 0.03 * Math.sin(te * 1.9); P.borla = -2.2 - 0.8 * Math.sin(f); P.mira = 1; }
  else if (e === 'pose') { P.dy = Math.round(Math.sin(te * 2.4) * 1.6); P.rot = 0.04 * Math.sin(te * 1.3); P.borla = 1.6 * Math.sin(te * 2.4 - 1.2); P.mira = Math.sin(te * 0.9) > 0.6 ? -1 : 1; }
  else if (e === 'avisa') { const k = X.k !== undefined ? X.k : u; P.sx = 1 + 0.25 * Math.pow(k, 1.2) + (X.k === undefined ? 0.03 * Math.sin(te * 40) * k : 0); P.sy = 1 + 0.2 * k; P.calor = 0.2 + 0.8 * k; P.sepN = 4.6 - 2.4 * k; P.giro = X.k !== undefined ? k * 3 : te * (3 + 12 * k); P.grietas = p0Cl((k - 0.4) / 0.6, 0, 1); P.ojo = 'avisa';
    P.dx = X.k !== undefined ? 0 : Math.round(Math.sin(te * 55) * k * 1.2); P.borla = Math.sin(te * 9) * 0.8; }
  else if (e === 'ataca') { if (u < 0.15) { P.sx = 1.27; P.sy = 1.21; P.calor = 1; P.grietas = 1; P.sepN = 1.8; P.giro = te * 18; P.ojo = 'ataca'; P.dx = Math.round(Math.sin(te * 70)); }
    else if (u < 0.5) { const v = (u - 0.15) / 0.35; P.sx = 1.27 - 0.42 * v; P.sy = 1.21 - 0.36 * v; P.calor = 1 - 0.8 * v; P.grietas = 1 - v; P.sepN = 1.8 + 2 * v; P.ojo = 'ataca'; P.fot = 1 - v * 0.3; }
    else { const v = (u - 0.5) / 0.5, w = p0Suave((v - 0.35) / 0.65); P.sx = 0.85 + 0.15 * w; P.sy = 0.85 + 0.15 * w; P.calor = 0.05 + 0.07 * w; P.sepN = 3.8 + 0.8 * w; P.ojo = v < 0.4 ? 'cortado' : 'pose'; P.humo = 1 - v; P.dy = Math.round(2 * (1 - w)); } }
  else if (e === 'recibe') { const kk = Math.max(0, 1 - u * 1.6); P.dx = -Math.round(5 * kk); P.sx = 1 + 0.12 * kk; P.sy = 1 - 0.12 * kk; P.rot = 0.14 * kk; P.ojo = 'recibe'; P.calor = 0.12 + 0.45 * kk; P.giro = Math.sin(te * 30) * 0.6 * kk; P.borla = 3 * kk; }
  else if (e === 'atraviesa') { P.onda = 2.4 * (1 - u); P.mira = Math.floor(te * 6) % 2 ? 1 : -1; P.dy = Math.round(Math.sin(te * 2.4) * 1.2); }
  else if (e === 'cortado') { const k = 1 - u, on = Math.floor(te * 14) % 2; P.sx = 1.12 * k + (1 - k) * 1 - 0.04 * on * k; P.sy = 1.08 * k + (1 - k) * 0.95; P.calor = (on ? 0.55 : 0.08) * k + 0.08; P.rot = Math.sin(te * 14) * 0.2 * (1 - 0.5 * u); P.ojo = 'mareo'; P.humo = 0.4 + 0.6 * u; P.sepN = 3 + 1.6 * u; P.dy = Math.round(1.5 * u); }
  else if (e === 'muere') { if (u < 0.22) { const k = u / 0.22; P.sx = 1 + 0.32 * k; P.sy = 1 + 0.26 * k; P.calor = 0.4 + 0.6 * k; P.grietas = k; P.sepN = 4.6 - 4 * k; P.giro = te * 30; P.ojo = 'ataca'; P.dx = Math.round(Math.sin(te * 80) * k); } else { P.romper = (u - 0.22) / 0.78; } }
  if (X.calor !== undefined) P.calor = X.calor; if (X.borla !== undefined) P.borla = X.borla; if (X.ojo) P.ojo = X.ojo; if (X.mira !== undefined) P.mira = X.mira;
  return P;
}
// Lo que llama el kit. o.extra.sala pide el cuadro limpio para el atlas (sin núcleos, sin fotones), o.extra.pase 'emis' la máscara de luz
function p0Pinta(c, e, te, caja, o) {
  const K = o.kit, X = o.extra || {}, P = p0Params(e, te, o.u, o), em = X.pase === 'emis', t = P.t; P.pase = X.pase; P.sinNucleos = !!X.sala; P.vista = o.vista;
  if (e === 'transforma') {      // la mezcla al descubierto. Medio farol u ū y medio d d̄ se separan y se vuelven a juntar
    const off = Math.round(7 * Math.sin(Math.min(1, o.u * 1.15) * Math.PI)), seam = off > 1;
    for (const [s, i] of [[-1, 0], [1, 1]]) { c.save(); c.beginPath(); c.rect(s < 0 ? -40 : 0, -60, 40, 70); c.translate(s * off, 0); c.clip(); p0Cuerpo(c, K, Object.assign({}, P, { slot: { i, f: 0.5 }, calor: 0.25 + 0.3 * Math.sin(o.u * Math.PI), dy: Math.round(Math.sin(te * 6 + s) * 1.5), ojo: 'pose', mira: s })); c.restore(); }
    if (seam) { c.fillStyle = em ? '#ffffff' : '#fff3c4'; c.fillRect(-1, -30, 2, 22); c.fillStyle = em ? '#ffffff' : K.BIBLIA.debil; for (let j = 0; j < 4; j++) c.fillRect(Math.round(Math.sin(te * 20 + j) * 1.5) - 1, -28 + j * 6, 2, 1); }
    return; }
  if (P.romper !== undefined) {      // revienta. Los núcleos se aniquilan en un punto, el papel se rompe en trozos y las tapas salen volando. Los fotones los pinta el kit con su nombre
    const v = P.romper; if (v < 0.18) { const k = v / 0.18; c.fillStyle = em ? '#ffffff' : '#fffbe8'; c.beginPath(); c.ellipse(0, -19, 15 + 8 * k, 13 + 7 * k, 0, 0, 6.2832); c.fill(); }
    else p0Trozos(c, (v - 0.18) / 0.82, t, em);
    if (v < 0.4) { c.fillStyle = '#ffffff'; c.fillRect(-2, -21, 4, 4); }
    return; }
  if (P.onda && typeof document !== 'undefined') {      // la W lo atraviesa. Se ondula por filas
    const T = c.getTransform(), W = c.canvas.width, H = c.canvas.height, tmp = P0.tmp || (P0.tmp = document.createElement('canvas')); tmp.width = W; tmp.height = H; const q = tmp.getContext('2d'); q.setTransform(T); q.imageSmoothingEnabled = false; p0Cuerpo(q, K, P);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H; y++) c.drawImage(tmp, 0, y, W, 1, Math.round(Math.sin(y * 0.45 - t * 32) * P.onda), y, W, 1); c.restore(); return; }
  p0Cuerpo(c, K, P);
  if (P.humo) { for (let i = 0; i < 3; i++) { const v = ((te * 1.3 + i * 0.33) % 1), x = Math.round(Math.sin(v * 5 + i * 2) * 2 + (i - 1)), y = Math.round(-35 - v * 12); c.fillStyle = em ? '#000000' : i === 1 ? '#7a7484' : '#a8a2b4'; const s = v < 0.5 ? 2 : 1; c.fillRect(x, y, s, s); } }
  if (P.fot && !X.sala) p0Fotones(c, 50, P.fot, t, -19, em);
}

// ===================== las cinco vistas de la sala =====================
// Cinco vistas dibujadas con p0Cuerpo y horneadas con juego/ente_vistas.mjs. Las otras tres en espejo. Por vista cuatro de flotar con la borla
// que se mece (f), uno de parpadeo (b), cinco de hincharse (s), dos de golpe (h) y tres de cortado (c). Los núcleos van pintados
// en el cuadro, en su sitio de cada vista, y la sala pinta encima su luz que parpadea entre u ū y d d̄ en el mismo sitio (p0NucPos).
// La muerte son los trozos de papel de siempre (p0_x*), que duran 0,8 s. Nombres lt16_v<vista>_<estado><i>, como lt16_v135_s2.
// Lo que lee p0Params va en extra.extra, que es como el horneador pasa o.extra (con el pase dentro). El papel y los ojos brillan, el latón coge la luz de la sala con sus normales (tapa de arriba hacia arriba, la de abajo hacia abajo y el papel como una bola).
const P0_BORLA = [-1.6, -0.5, 1.0, 1.8];      // los de flotar van en t 0,5 y no en 0, que en 0 la pose parpadea
const P0_VISTAS = { pre: 'lt16', v: [0, 45, 90, 135, 180], lado: 90, n: { f: 4, b: 1, s: 5, h: 2, c: 3 }, otros: ['p0_x0', 'p0_x1', 'p0_x2', 'p0_x3'],
  hornea(v, st, i) { const mira = v === 180 ? 0 : 1;
    if (st === 'f') return { e: 'pose', te: 0, t: 0.5 + i * 0.1, extra: { extra: { borla: P0_BORLA[i], mira, calor: 0.15 } } };
    if (st === 'b') return { e: 'pose', te: 0, t: 0, extra: { extra: { borla: 0, mira, calor: 0.15, ojo: 'cierra' } } };
    if (st === 's') return { e: 'avisa', te: 0, t: 0, extra: { extra: { k: [0.1, 0.3, 0.5, 0.7, 0.9][i], borla: 0 } } };
    if (st === 'h') return { e: 'recibe', te: [0.05, 0.2][i], t: [0.05, 0.2][i], extra: { extra: {} } };
    if (st === 'c') return { e: 'cortado', te: [0.1, 0.3, 0.55][i], t: [0.1, 0.3, 0.55][i], extra: { extra: {} } };
    return null; } };

// ===================== la ficha =====================
const P0_FICHA = {
  familia: 'mesones', papel: 'normal', nivel: 3,
  n: 'Lantern', real: 'Neutral pion', simbolo: 'π⁰',
  carga: 0, masaMeV: 134.9768, vidaS: 8.43e-17, quarks: ['u', 'ū'], sabor: null,
  clase: 'pequeno', anti: false, gemelo: null, monstruo: 'bengala', vuela: true, vistas: P0_VISTAS,
  vitrina: {
    pinta: p0Pinta,
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 0.7, avanza: 3.2, avisa: 0.8, ataca: 1.0, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1.2, muere: 1.4, pose: 2.6 },
  },
  pruebas: {
    foton: { efecto: 'poco', linea: 'Little damage. Its charges cancel out, so the Photon only barely touches the quarks inside.' },
    gluon: { efecto: 'doble', linea: 'Double damage. The strong force pulls on its quark and antiquark.' },
    w: { efecto: 'atraviesa', linea: 'It passes through. It turns into light long before the weak force can act.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: P0_DECAY,
  ficha: {
    lema: 'The particle that bursts into light.',
    que: 'A quark and its own antiquark, a mix of up and down. They wipe each other out almost at once and leave two flashes of light, two photons.',
    dato: 'It lives 84 billionths of a billionth of a second. In that time light travels about 25 millionths of a millimetre, the size of a very small virus.',
    masaComp: '1/7 of a proton',
    beat: { foton: 'Weak', gluon: 'Strong', w: 'Immune', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE π⁰ 11. NIGHT 3. HALL C.',
      vis: 'White paper lanterns drifted in from the target hall. Each one swelled, lit two stripes on the floor and burst into light.',
      varela: 'Neutral pion. It weighs about a seventh of a proton and lives 84 billionths of a billionth of a second. In 98.8 % of cases it becomes two photons. It was found at Berkeley in California in 1950.',
      souto: 'The Lantern. When it swells, two stripes light up on the floor. The photons fly along them, so step off both. If you break it first, one photon flies away from you.',
      tu: (st) => (st.medidos || 0) + ' lanterns measured. ' + (st.decaidos ? st.decaidos + ' burst on their own, and every time the two flashes went opposite ways.' : 'None has burst on its own in front of me yet.'),
      frag: { n: 11, arco: 1, noche: 3, sala: 'C', txt: 'Night 3. The neutral pion bursts into two photons back to back. I checked which channel our bump lives in. It is the same one, pairs of photons where nothing should be.' },
    },
    physics: [
      ['What it is', 'The lightest particle made of a quark and an antiquark. It is a mix of up with anti up and down with anti down. It has no charge and weighs a seventh of a proton.'],
      ['Why it ends in light', 'Quark and antiquark wipe each other out through the electric force, so it is gone almost at once. When it is at rest, the two photons fly off in opposite directions with equal energy. About once in 85, one of them comes out as an electron and a positron.'],
    ],
    hall: [
      ['In the hall', 'It drifts at head height and bobs slowly. When its time is up it swells for 0.8 seconds and two stripes light the floor. Then it bursts along them.'],
      ['How to fight it', 'The Gluon grips its quarks and does double. The Photon barely touches it and the W passes through. Pop it yourself and one photon flies into your detector instead of into you.'],
    ],
    history: { fecha: '1950', quien: 'Bjorklund and Steinberger groups', donde: 'Radiation Laboratory, Berkeley', imagen: 'Two gamma rays in coincidence',
      txt: ['In 1950 a Berkeley team found photons too energetic to explain, made when cyclotron protons hit a target. Then Steinberger, Panofsky and Steller caught the two photons of each decay flying out together. In 1951 Dalitz explained the rare electron and positron pair.'] },
    rigour: {
      real: ['Its mass and its life of 84 billionths of a billionth of a second come from the official particle tables (PDG 2026).', 'Two photons 98.8 percent of the time. The other 1.2 percent, one photon plus an electron and a positron, called the Dalitz pair.', 'Seen from the pion itself, the two photons fly off in opposite directions with equal energy.'],
      game: ['A real neutral pion lives a tiny blink, not seconds. Here its two quark mixes take turns. A real one is both at once.', 'A fast π⁰ throws its photons forward in a narrow V. Here they always fly in one line.', 'Your first neutral pion always gives the Dalitz pair, then one in 85. The Omega throws three of them, where the real chain gives one.', 'GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), light unflavored mesons.","R. Bjorklund, W. E. Crandall, B. J. Moyer and H. F. York, Physical Review 77, 213 (1950).","J. Steinberger, W. K. H. Panofsky and J. Steller, Physical Review 78, 802 (1950).", "R. H. Dalitz, Proceedings of the Physical Society A 64, 667 (1951)."],
};
ente2('pi0', P0_FICHA);

// ===================== en la sala =====================
// El tipo bengala de siempre, con otra tabla y otro cuerpo. Fotón poco, Gluon el doble, la W lo atraviesa
if (typeof m9Tipo === 'function') m9Tipo('bengala', { hp: P0.hp, r: 0.6, vel: P0.vel, rs: [10, 3], q: 2, alto: 34 }, [0.2, 2, 0]);
const p0F = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : (M && M.frames && M.frames['bengala_m0'] ? 'bengala_m0' : f);
// Hacia dónde mira. Flota dando la vuelta a tu alrededor y te mira, torcido un poco hacia donde va (peso 1,5). Al hincharse te mira de frente.
// Los tres de la cascada del Omega te miran mientras esperan
function p0Rumbo(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90;
  if (m.est === 'ataca' || m.trio) return dirElige(m, { mira: G.J, ya: m.est === 'ataca', hist: 8 });
  if (m.tCorte && G.t - m.tCorte < 0.7) return m.d8 ? m.d8.g : 180;
  return dirElige(m, { hacia: G.J, peso: 1.5 });
}
const p0S = () => G.p0 || (G.p0 = { sig: 0, trio: null, dalitz: 0, n: 0 });
// Hacia dónde reventará. Más de la mitad de las veces hacia ti, con un poco de error. Si no, al azar
function p0Eje(m) { const J = G.J; return azar() < 0.58 ? Math.atan2(J.y - m.y, J.x - m.x) + (azar() - 0.5) * 0.6 : azar() * Math.PI; }
// Empieza a hincharse. Las franjas del suelo salen ya con su línea
function p0Hincha(m, eje) { m.est = 'ataca'; m.q = 0; m.hecho = false; m.dang = eje === undefined ? p0Eje(m) : eje; m.tHincha = G.t; p0S().sig = G.t + 0.55; SON.carga(P0.hinche, m.x, m.y); }
// Un fotón que no hace daño, solo luz. El que entra en tu detector
const p0Rayo = (x, y, ang, L) => { m9S().rayos.push({ x, y, ang, L, t0: G.t }); };
// Revienta. por 'vida' (su vida se acabó, pega a todo lo que pille) o 'dano' (lo rompiste tú, sigue tu disparo y no te pega a ti)
function p0Revienta(m, por, fuerza) {
  if (m.muerto) return; m.muerto = true; const J = G.J, t = G.t, S = p0S(), x = m.x, y = m.y, z = m.z || 0;
  const tuyo = por === 'dano', ang = tuyo ? Math.atan2(y - J.y, x - J.x) : (m.dang === undefined ? p0Eje(m) : m.dang), dj = Math.hypot(J.x - x, J.y - y);
  if (tuyo) { const f = Math.min(3, fuerza === undefined ? 3 : fuerza); G.bajas[f]++; G.total++; mide('bengala'); evento(f, 'bengala'); }
  else { G.decaidos.bengala = (G.decaidos.bengala || 0) + 1; G.decaen = (G.decaen || 0) + 1; mide('bengala'); }
  const dal = azar() < P0.dalitz || S.fuerzaDalitz || p0PrimerDalitz(); if (S.fuerzaDalitz) S.fuerzaDalitz = 0; const lado = tuyo || azar() < 0.5 ? 0 : 1;      /* Si lo revientas tú, el par sale por el fotón que sigue, no por el que entra en tu detector */
  for (const s of [0, 1]) { const a = ang + s * Math.PI;
    if (tuyo && s === 1) { p0Rayo(x, y, a, Math.max(0.5, dj - 0.4)); continue; }      // el que vuelve por tu línea entra en tu detector
    if (dal && s === lado) {      // el par de Dalitz. Un electrón y un positrón que se abren un poco y se curvan en sentidos opuestos
      for (const [col, sg] of [[P0.CIA, 1], [P0.ROS, -1]]) { const aa = a + sg * 0.1; m9Bala({ x, y, vx: Math.cos(aa) * 17, vy: Math.sin(aa) * 17, w: sg * 0.9, dur: 0.6, r: 0.5, dano: tuyo ? 0 : Math.round(P0.dano * 0.55), hecho: tuyo, col, traza: true, vidaTraza: 3.5, fuente: 'bengala' }); }
      continue; }
    m9Gamma(x, y, a, P0.L, m, tuyo ? 0 : P0.dano, 'bengala'); if (!tuyo) m9S().quemas.push({ x0: x, y0: y, x1: x + Math.cos(a) * P0.L, y1: y + Math.sin(a) * P0.L, t0: t }); }
  SON.gamma(x, y); SON.muerte && SON.muerte(false, x, y); tiembla(tuyo ? 1.6 : 2.6); G.destello = Math.max(G.destello, tuyo ? 0.12 : 0.22);
  const p = pies(x, y, z + 0.6); chispas(p[0], p[1] - 19, 18, BLANCO, P0.ORO, 80, 260, 0, Math.PI, 40, 0.4); efecto({ k: 'luz', x, y, z: z + 0.6, dur: 0.28, col: BLANCO, r: 46, fz: 2.6, lf: 0.9 });
  if (dal) { S.dalitz++; texto(x, y + 2.4, 'π⁰ → γ e⁺ e⁻. Dalitz pair, 1.2%', P0.ROS); if (S.dalitz === 1) m9Radio('A Dalitz pair. One of its photons came out as an electron and a positron. 1.2 percent of the time.', 'varela'); }
  else texto(x, y + 2.2, tuyo ? 'π⁰ → γγ. One γ in your detector' : 'π⁰ → γγ. Back to back', tuyo ? P0.ORO : BLANCO);
  if (tuyo) { const q = pies(J.x, J.y, 1); chispas(q[0], q[1] - 20, 10, BLANCO, P0.ORO, 40, 140, 0, Math.PI, 0, 0.3); }
  m12Fin({ t: 'bengala', x, y, z, dur: 0.8, ang, esp: m.esp });
  // el momento épico. Los tres de la cascada del Omega revientan a la vez y cruzan seis haces
  const T3 = S.trio; if (m.trio && T3 && !T3.dicho) { T3.rotos = (T3.rotos || 0) + 1; if (!tuyo) T3.vida = (T3.vida || 0) + 1;      // si reventaste alguno antes, los que quedan cuentan igual
    if (T3.vida >= 2 && T3.rotos === T3.ids.length && t - T3.t1 - P0.hinche < 0.25) { T3.dicho = true; texto(T3.cx, T3.cy + 3, T3.vida + ' π⁰ → ' + 2 * T3.vida + ' γ. ' + (T3.vida === 3 ? 'Six beams' : 'Back to back'), AMAR); tiembla(7); G.destello = Math.max(G.destello, 0.5); G.parada = Math.max(G.parada, 0.08); SON.hito && SON.hito(); } }
}
// El primer π⁰ que estalla en la vida del cuaderno sale como par de Dalitz, una sola vez, para que se vea.
// Después es una vez de cada 85, como de verdad. Dicho en RIGOUR
function p0PrimerDalitz() { const S = p0S(); if (S.primero) return false; S.primero = true; if (S.dalitz) return false;
  try { const C = typeof window !== 'undefined' && window.__coq, GU = C && C.guarda && C.guarda(), cu = GU && GU.cuaderno; if (!cu) return false; return !((cu.medidos && cu.medidos.bengala) || (cu.decaidos && cu.decaidos.bengala)); } catch (e) { return false; } }
// El momento épico. La cascada del Omega suelta tres π⁰ a la vez alrededor de ti. Sus ejes se cruzan cerca de donde estás y dejan huecos
function pi0Trio(om) {
  const J = G.J, a0 = azar() * 6.2832, R = 4.4, t1 = G.t + 1.7, giro = 1.2, S = p0S(); S.trio = { t0: G.t, t1, cx: J.x, cy: J.y, ids: [], rotos: 0, vida: 0 };
  for (let i = 0; i < 3; i++) { const a = a0 + i * 2.0944, q = m9Lejos(J.x + Math.cos(a) * R, J.y + Math.sin(a) * R * 0.8), n = engendra('bengala', q[0], q[1], { x: om.x, y: om.y }); if (n.fantasma) continue;
    n.jefe9 = true; n.trio = t1; n.vida9 = 99; n.eje = a + Math.PI / 2 + giro; S.trio.ids.push(n.id); }
  texto(om.x, om.y + 4.6, 'Ξ⁰ → Λ π⁰. Three lanterns', BLANCO); SON.decae && SON.decae(om.x, om.y);
  m9Radio('Three lanterns at once. Six photons, in back to back pairs. Find the gap.', 'souto');
}
if (typeof M9 !== 'undefined') M9.bengala = { alto0: 1.0,
  get frame0() { return p0F('lt16_v180_f0'); },
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J, S = p0S();
    if (m.vida9 === undefined) m.vida9 = P0.vida0 + P0.vida1 * expo();
    if (m.fase === undefined) { m.fase = azar() * 6.2832; m.orb = azar() < 0.5 ? 1 : -1; m.ang = Math.atan2(m.y - J.y, m.x - J.x); }
    m12Radio(m, 'bengala', 'Lanterns. When one swells up, two stripes light the floor. Don\'t stand on either.', 'souto');
    m.z = 1.0 + 0.38 * Math.sin(t * 1.25 + m.fase) + (m.est === 'ataca' ? 0.25 * m.q : 0);      // sube y baja despacio, como un farol
    if (m.est === 'ataca') { m.q += dt / P0.hinche; if (m.q >= 1) p0Revienta(m, 'vida'); return; }
    if (m.tCorte && t - m.tCorte < 0.7) return;      // cortado. Se tambalea y no anda
    m.vida9 -= dt;
    if (m.trio) { if (t >= m.trio) p0Hincha(m, m.eje); return; }      // los tres de la cascada se quedan quietos y revientan a la vez
    // flota a unos seis metros, dando la vuelta muy despacio
    m.ang += dt * 0.3 * m.orb; const tx = J.x + Math.cos(m.ang) * P0.R, ty = J.y + Math.sin(m.ang) * P0.R * 0.75, ex = tx - m.x, ey = ty - m.y, el = Math.hypot(ex, ey) || 1, v = Math.min(TIPOS.bengala.vel, el * 1.2);
    m.x += ex / el * v * dt; m.y += ey / el * v * dt; m.esp = J.x < m.x; m.anda = true;
    if (m.vida9 <= 0 && (t >= S.sig || m.vida9 < -1.5)) p0Hincha(m);      // los que vienen juntos no se hinchan a la vez
  },
  mata(m, fuerza) { p0Revienta(m, 'dano', fuerza); return true; },
  W() { return false; },
  noW: 'neutral pion. It turns into light, not by the W',
  botArma(m, d, alG) { return d < alG + 0.5 ? 1 : 0; },
  botMueve(m, J, huye, huyeRecta) { if (m.est === 'ataca' && m.dang !== undefined) for (const s of [0, Math.PI]) huyeRecta(m.x, m.y, m.x + Math.cos(m.dang + s) * P0.L, m.y + Math.sin(m.dang + s) * P0.L, P0.ancho + 1.1, 7, m.q > 0.3); return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, at = m.est === 'ataca', k = at ? p0Cl(m.q, 0, 1) : 0, corte = m.tCorte && t - m.tCorte < 0.7, g = S(pies(m.x, m.y)), z = m.z || 0;
    let st, i = 0; if (at) { st = 's'; i = Math.min(4, Math.floor(k * 5)); } else if (corte) { st = 'c'; i = Math.min(2, Math.floor((t - m.tCorte) / 0.7 * 3)); }
    else if (m.golpe > 0 || (m.tGolpe && t - m.tGolpe < 0.2)) { if (m.golpe > 0 && !(m.tGolpe && t - m.tGolpe < 0.2)) m.tGolpe = t; st = 'h'; i = Math.min(1, Math.floor((t - m.tGolpe) / 0.2 * 2)); }
    else { const pa = (t * 1.6 + m.fase) % 4; if (Math.floor(t * 0.7 + m.id) % 6 === 0 && (t * 0.7) % 1 < 0.1) st = 'b'; else { st = 'f'; i = Math.floor(pa); } }
    const C = typeof dirCuadro === 'function' ? dirCuadro(P0_VISTAS, p0Rumbo(m), st, i, 'bengala_m0', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: 'bengala_m0', esp: m.esp, v: null }, f = C.f; m.esp = C.esp;      /* ocho direcciones */
    // las dos franjas del suelo. Se llenan desde el farol hacia fuera mientras se hincha
    if (at && m.dang !== undefined) { const o = S(pies(m.x, m.y)), w = (P0.ancho + 0.15) * M.PXM, fin = m9Fin(k);
      for (const s of [0, Math.PI]) { const a = m.dang + s, e = S(pies(m.x + Math.cos(a) * P0.L, m.y + Math.sin(a) * P0.L)); fxCarril(o[0], o[1], e[0], e[1], w, k, P0.ORO, 0.95 * fin); }
      PIN.mancha(o[0], o[1], 12 + 10 * k, 7 + 6 * k, P0.LUZ, 0.4 + 0.5 * k, 1.4); }
    const dx = at ? Math.round(Math.sin(t * 55) * k * 1.2) : 0; m9Spr(pon, m, p0F(f), { dx, esp: C.esp });
    // los núcleos y su luz por encima del papel. Parpadean entre u ū y d d̄
    const ry = 9.5 * (at ? 1 + 0.2 * k : 1), sep = (at ? 4.6 - 2.4 * k : corte ? 3.4 : 4.6), cy = g[1] - z * M.PXM - 19 + ry * 0.24 + 0.5, cx = g[0] + dx, sl = p0Slot(t + m.id * 0.37), A = p0ColPar(sl.i), giro = at ? k * 3 + t * (3 + 12 * k) : 0;
    const NP = p0NucPos(C.v === null || C.v === undefined ? null : p0Vista(C.v), sep, giro, 0), sx = C.esp ? -1 : 1;      // los núcleos giran con el farol. De espaldas el quark y el antiquark cambian de lado
    const pa = [cx + NP[0][0] * sx, cy + NP[0][1]], pb = [cx + NP[1][0] * sx, cy + NP[1][1]], qa = kitF(A.q), qb = kitF(A.a), cal = 0.55 + 0.45 * k;
    PIN.mancha(cx, cy, 13 + 8 * k, 11 + 7 * k, P0.ORO, 0.12 + 0.5 * k, 1.6);
    PIN.linea(pa[0], pa[1], pb[0], pb[1], 0.9, mezcla([0.5, 0.89, 0.6], BLANCO, k * 0.6), 0.75, 1.2);
    for (const [q, col] of [[pa, qa], [pb, qb]]) { PIN.mancha(q[0], q[1], 4.6, 4.2, col, 0.35 * cal, 1.5); PIN.mancha(q[0], q[1], 2.5, 2.5, col, 1, 1.0); PIN.mancha(q[0] - 0.7, q[1] - 0.7, 0.9, 0.9, BLANCO, 0.9, 1.0); }
    foco(g[0] + CX, g[1] + CY - 19 - z * M.PXM, 30 + 30 * k, P0.ORO, 0.9 + 1.4 * k, 0.4 + 0.3 * k);
    PIN.mancha(g[0], g[1] - 1, 18 + 8 * k, 6, P0.ORO, 0.1 + 0.18 * k, 1.4);      // el charco de luz en el suelo, bajo el farol
  },
  // el papel que se rompe y vuela, con el destello del centro
  finD(f, S, pon) { const u = p0Cl((G.t - f.t0) / f.dur, 0, 1), p = pies(f.x, f.y, f.z), c = S(p);
    if (u < 0.8) pon({ f: p0F('p0_x' + Math.min(3, Math.floor(u / 0.8 * 4))), mx: p[0], my: p[1], alto: 34, ex: 1, ey: 1, esp: f.esp, alfa: 1, amb: AMB_S, rs: [10, 3], z: f.z, gx: f.x, gy: f.y, orden: pant(f.x, f.y)[1], ente: { t: 'bengala', est: 'muere', muerto: true } });
    if (u < 0.35) { const k = 1 - u / 0.35; PIN.mancha(c[0], c[1] - 19, 34 * k + 8, 30 * k + 8, P0.LUZ, k, 1.4); PIN.anilloVivo(c[0], c[1] - 19, 8 + 46 * (1 - k), 2.2, P0.ORO, k); } },
};
// La práctica del bestiario y los textos de la sala (practica.js los lee de FICHAS.bengala)
if (typeof FICHAS !== 'undefined' && FICHAS.bengala) { Object.assign(FICHAS.bengala, { n: 'Lantern', real: 'Neutral pion π⁰', cuadro: 'lt16_v180_f0', aviso: 'Neutral pion. It swells and bursts into two photons. Step off both stripes.',
  practica: { fuerza: 1, n: 3, quien: 'varela',
    que: ['A quark and its own antiquark, half up and half down. No charge.', 'It is gone almost at once and turns into two photons, back to back.'],
    ataca: ['It swells for 0.8 seconds. Two stripes light the floor in one line.', 'The photons fly along them. Step off both.'],
    mata: ['The Gluon grips its quarks and does double. Light barely touches it.', 'Pop it yourself and one photon flies into your detector, not into you.'],
    meta: 'Your turn. Measure three neutral pions.' } }); }
