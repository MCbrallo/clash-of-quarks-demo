'use strict';

// Nueve objetos de la categoría al azar que entran en la demo para el equilibrio. Interaction Point, RF Buckets, Iron Absorber, Cyclotron,
// Van de Graaff, Quantum Zeno, Hadron Shower Launcher, Coulomb Bomb y Decay Cluster.
// Todo vive aquí. No se toca armas_area.js ni tecnica_*.js. Se cambia por su nombre lo que solo pinta y se llama siempre a lo viejo.
// 1. Iconos en píxel con objPixel de armas_objdebil.js (contorno, luz arriba a la izquierda, sombra dura) por su camino de siempre,
//    DIBUJO_AR para las armas de área y TEC11[id].icono para las técnicas. El de la granada es del grupo gluon (armas_obj_gluon.js).
// 2. Efectos. El Van de Graaff (TEC11.vandegraaff.pinta) y el aviso del suelo de la granada. La cascada y la bala son las de armas_area.js.
//    Solo dibujo. Daño, cadencia, recarga y alcance son los de siempre.

// ===================== utilidades de dibujo sólido =====================
// Sólidos de PIN (no se suman a la luz), como los entes. orden es la y del suelo en el mapa.
const AZ15 = { vg: {} };
const az15F = (h) => kitF(h);
const az15C = (c, a) => [c[0], c[1], c[2], a];
function az15Lin(a, b, w, col, al, orden) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2, c = az15C(col, al);
  PIN.tira([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny]], [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny]], [c, c], [c, c], orden, false); }
// Una raya con contorno oscuro y filo de luz, en la lengua de los entes
function az15Raya(a, b, w, col, al, orden) { const N = [0.02, 0.03, 0.11]; az15Lin(a, b, w + 3, N, al, orden); az15Lin(a, b, w, col, al, orden + 0.001); if (w >= 2.5) az15Lin([a[0] - 0.6, a[1] - 0.8], [b[0] - 0.6, b[1] - 0.8], Math.max(1, w * 0.35), mezcla(col, BLANCO, 0.6), al, orden + 0.002); }
function az15Disco(cx, cy, r, col, al, orden, sy) { const n = 14, P = [[cx, cy]], C = [az15C(col, al)]; sy = sy || 1;
  for (let i = 0; i <= n; i++) { const a = i / n * 6.2832; P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy]); C.push(az15C(col, al)); } PIN.abanico(P, C, orden, false); }
// Una bola con contorno, tono medio, cara de luz y brillo, como las de los entes
function az15Bola(cx, cy, r, col, al, orden) { const N = [0.02, 0.03, 0.11];
  az15Disco(cx, cy, r + 1.5, N, al, orden); az15Disco(cx, cy, r, mezcla(col, N, 0.35), al, orden + 0.001); az15Disco(cx - r * 0.18, cy - r * 0.22, r * 0.72, col, al, orden + 0.002);
  az15Disco(cx - r * 0.38, cy - r * 0.42, Math.max(1, r * 0.26), mezcla(col, BLANCO, 0.75), al, orden + 0.003); }
// Una estrella dura de puntas, para el estallido
function az15Estrella(cx, cy, r0, r1, n, gira, col, al, orden, sy) { const P = [[cx, cy]], C = [az15C(col, al)];
  for (let i = 0; i <= n * 2; i++) { const a = gira + i / (n * 2) * 6.2832, r = i % 2 ? r0 : r1 * (0.8 + 0.2 * h1(i, n)); P.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * (sy || 1)]); C.push(az15C(col, al)); } PIN.abanico(P, C, orden, false); }
// Un abanico en el suelo, de (x, y) hacia el ángulo a con apertura ab y largo L metros
function az15Cono(x, y, a, ab, L, col, al, P3) { const n = 10, P = [P3(x, y, 0.02)], C = [az15C(col, al)];
  for (let i = 0; i <= n; i++) { const b = a - ab / 2 + ab * i / n; P.push(P3(x + Math.cos(b) * L, y + Math.sin(b) * L, 0.02)); C.push(az15C(col, al * 0.15)); } PIN.abanico(P, C, -1e6, false); }

// ===================== 1. los iconos =====================
// Colores. Técnicas en INV_COL(3), Coulomb en el Fotón y Decay en la W (su fuerza, FAM_COL de AREA_AR), cargas de BIBLIA.carga,
// protones de BIBLIA.nucleon.p, cobre de COBRE11 (el de las cavidades), hierro y acero del gris neutro de BIBLIA.
const az15Hex = (f) => kitHex(f[0] * 255, f[1] * 255, f[2] * 255);
const az15Tec = () => (typeof INV_COL === 'function' ? INV_COL(3) : '#9fe8ff');
const az15Hierro = () => kitMezcla(BIBLIA.carga.neu.osc, BIBLIA.carga.neu.luz, 0.45);
const AZ15_ICONOS = {
  // Interaction Point. Dos haces que llegan de los lados y se encuentran en un punto de luz con su estrella de restos
  ip() { return objPixel((P) => {
    const A = objTonos(BIBLIA.carga.neg.luz), B = objTonos(BIBLIA.carga.pos.luz), L = objTonos(az15Tec());
    for (const [x0, T, s] of [[3, A, 1], [53, B, -1]]) { for (let i = 0; i < 18; i++) { const x = x0 + s * i, y = 16 + i * 0.62; P.rect(x, y - 2, 1, 5, i < 3 ? T.osc : T.med); P.rect(x, y - 2, 1, 1, T.cla); P.rect(x, y + 2, 1, 1, T.osc); }
      P.poli([x0 + s * 17, 23, x0 + s * 24, 27, x0 + s * 17, 32], T.cla); P.poli([x0 + s * 17, 28, x0 + s * 24, 27, x0 + s * 17, 32], T.med); }      // las dos flechas
    P.elipse(28, 28, 9, 9, L.med); P.elipse(28, 28, 6, 6, L.cla); P.elipse(28, 28, 3, 3, '#ffffff');
    for (const [dx, dy, l] of [[0, -1, 13], [0, 1, 13], [-1, 0, 4], [1, 0, 4], [0.7, -0.7, 9], [-0.7, -0.7, 9], [0.7, 0.7, 9], [-0.7, 0.7, 9]]) P.linea(28 + dx * 7, 28 + dy * 7, 28 + dx * (7 + l), 28 + dy * (7 + l), Math.abs(dx) && Math.abs(dy) ? L.cla : '#ffffff', 2);
    for (const [x, y, T] of [[14, 44, A], [42, 44, B], [28, 48, L], [20, 10, L]]) P.bola(x, y, 2.4, T);
  }, { luz: az15Tec(), sombra: [28, 50, 16, 3] }); },
  // RF Buckets. La cavidad de cobre con su onda de radiofrecuencia y tres paquetes del haz en las crestas que empujan
  rf() { return objPixel((P) => {
    const C = objTonos(az15Hex(COBRE11)), O = objTonos(az15Hex(ORO11)), H = objTonos(BIBLIA.nucleon.p), L = objTonos(az15Tec());
    P.tubo(2, 14, 13, 28, C); P.rect(2, 26, 13, 4, C.hon); P.rect(4, 27, 9, 2, L.cla);       // la cavidad, con su boca encendida
    P.elipse(8.5, 14, 6.5, 2.5, C.cla); P.elipse(8.5, 14, 4, 1.4, C.hon);
    for (let x = 15; x < 55; x++) { const y = 29 - Math.sin((x - 15) * 0.235) * 9; P.rect(x, y - 1, 1, 3, L.med); P.px(x, y - 1, '#ffffff'); }      // la onda
    for (const x of [22, 48.5]) P.bola(x, 21.5, 5.2, H);                                                 // los paquetes, de los protones del haz, en fase
    P.bola(35, 37, 4, objTonos(kitMezcla(BIBLIA.nucleon.p, OBJ_NOCHE, 0.4)));                          // el que llega tarde, que la onda frena
    P.rect(16, 46, 38, 2, O.osc); for (let x = 18; x < 54; x += 6) P.rect(x, 45, 2, 4, O.med);         // la regla de las fases
  }, { luz: az15Tec(), sombra: [28, 51, 22, 3] }); },
  // Iron Absorber. Tres placas de hierro en tres cuartos. La cascada naranja muere dentro y el muon cian sale por detrás
  absorbente() { return objPixel((P) => {
    const F = objTonos(az15Hierro()), M = objTonos(BIBLIA.lepton.mu), N = objTonos(BIBLIA.nucleon.p);
    for (let i = 2; i >= 0; i--) { const x = 14 + i * 11, y = 10 + i * 2; P.caja(x, y, 9, 34, F, { tapa: 3 }); P.rect(x + 2, y + 6, 5, 1, F.hon); P.rect(x + 2, y + 26, 5, 1, F.hon); P.px(x + 2, y + 5, F.bri); }
    P.linea(2, 26, 14, 26, N.med, 3); P.linea(2, 25, 14, 25, N.bri, 1);                                          // lo que entra
    for (const [x, y] of [[15, 22], [16, 30], [18, 19], [20, 33], [17, 26], [26, 24], [27, 29]]) P.rect(x, y, 2, 2, N.cla);      // la cascada, que se apaga en el hierro
    P.linea(2, 30, 54, 30, M.med, 2); P.linea(2, 29, 54, 29, '#ffffff', 1);      // el muon, que cruza
    P.poli([49, 26, 55, 30, 49, 34], M.cla);
  }, { luz: az15Tec(), sombra: [30, 50, 22, 3.5] }); },
  // Cyclotron. Las dos des de cobre vistas desde arriba, el hueco con su chispa de RF, la espiral del protón y el protón que sale
  ciclotronQ() { return objPixel((P) => {
    const C = objTonos(az15Hex(COBRE11)), H = objTonos(BIBLIA.nucleon.p), L = objTonos(az15Tec()), cx = 26, cy = 27;
    for (let y = 0; y < 56; y++) for (let x = 0; x < 56; x++) { const nx = (x + 0.5 - cx) / 21, ny = (y + 0.5 - cy) / 17, d = nx * nx + ny * ny; if (d > 1 || Math.abs(x + 0.5 - cx) < 1.6) continue;
      P.px(x, y, d > 0.82 ? (ny < 0 ? C.cla : C.osc) : ny < -0.45 ? C.cla : C.med); }
    P.rect(cx - 1, 9, 2, 36, L.med); P.rect(cx - 0.5, 12, 1, 30, '#ffffff');      // el hueco, donde la RF da el empujón
    let a = 0, x0 = cx, y0 = cy; for (let i = 0; i < 90; i++) { a += 0.2; const r = 1.2 + a * 1.25, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8; if (r > 18) break; P.linea(x0, y0, x, y, H.cla, 1); x0 = x; y0 = y; }
    P.linea(x0, y0, 52, 8, H.med, 2); P.bola(50, 9, 3.6, H);
  }, { luz: az15Tec(), sombra: [27, 49, 20, 3.5] }); },
  // Van de Graaff. La columna con su correa, la cúpula de metal cargada y el rayo que salta, grande y blanco
  vandegraaff() { return objPixel((P) => {
    const A = objTonos(az15Hierro()), K = objTonos(kitMezcla(az15Hex(ORO11), '#b8a080', 0.5)), D = objTonos(kitMezcla(BIBLIA.carga.neu.luz, BIBLIA.carga.neg.luz, 0.25)), L = objTonos(BIBLIA.carga.neg.luz);
    P.caja(10, 42, 26, 6, A, { tapa: 2 }); P.tubo(17, 24, 12, 19, K, true); P.rect(19, 24, 2, 19, K.bri); P.rect(26, 24, 2, 19, K.osc);      // base y columna con la correa
    for (const y of [28, 33, 38]) P.rect(19, y, 2, 2, L.cla);      // la carga que sube
    P.bola(23, 16, 12, D);
    for (const [x, y] of [[13, 9], [12, 18], [18, 5]]) P.rect(x, y, 2, 2, L.cla);      // carga en la piel
    P.poli([34, 11, 45, 17, 41, 20, 54, 31, 39, 22, 43, 19, 33, 14], L.cla); P.linea(36, 13, 44, 17, '#ffffff', 1); P.linea(42, 21, 52, 30, '#ffffff', 1);      // el rayo
    P.bola(52, 33, 2.6, objTonos(BIBLIA.carga.pos.luz));
  }, { luz: BIBLIA.carga.neg.luz, sombra: [26, 50, 17, 3] }); },
  // Quantum Zeno. Un ojo que mira una partícula quieta entre cuatro marcos de medida
  zeno() { return objPixel((P) => {
    const W = objTonos(BIBLIA.fuerza.w), L = objTonos(az15Tec()), E = objTonos('#e8ecf6');
    for (let y = 0; y < 56; y++) for (let x = 0; x < 56; x++) { const nx = (x + 0.5 - 28) / 22, ny = (y + 0.5 - 22) / 11; if (Math.abs(ny) > Math.pow(1 - Math.min(1, nx * nx), 0.9)) continue; P.px(x, y, ny < -0.55 ? E.cla : ny > 0.6 ? E.osc : E.med); }
    P.bola(28, 22, 8.5, objTonos(az15Tec())); P.elipse(28, 22, 4, 4, OBJ_NOCHE); P.rect(25, 18, 2, 2, '#ffffff');      // el iris y la pupila
    P.linea(6, 22, 16, 13, E.hon, 1); P.linea(40, 13, 50, 22, E.hon, 1);
    const cx = 28, cy = 44; P.bola(cx, cy, 4.5, W);      // la partícula medida
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = cx + sx * 10, y = cy + sy * 7; P.rect(x - (sx > 0 ? 3 : 0), y, 4, 1, L.cla); P.rect(x, y - (sy > 0 ? 3 : 0), 1, 4, L.cla); }
    for (const y of [33, 35]) P.rect(27, y, 2, 1, L.med);      // la mirada que baja
  }, { luz: az15Tec(), sombra: [28, 52, 14, 2.5] }); },
  // Coulomb Bomb. Núcleos desnudos, todos positivos, que se empujan. Flechas hacia fuera y dos electrones que ya se van
  coulomb() { return objPixel((P) => {
    const F = objTonos(BIBLIA.fuerza.foton), N = objTonos(BIBLIA.nucleon.p), E = objTonos(BIBLIA.carga.neg.luz), cx = 28, cy = 27;
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.5, x = cx + Math.cos(a) * 16, y = cy + Math.sin(a) * 14; P.linea(cx + Math.cos(a) * 7, cy + Math.sin(a) * 6, x, y, F.med, 2);
      P.poli([x + Math.cos(a) * 5, y + Math.sin(a) * 5, x + Math.cos(a + 2.2) * 4, y + Math.sin(a + 2.2) * 4, x + Math.cos(a - 2.2) * 4, y + Math.sin(a - 2.2) * 4], F.cla); }
    for (const [dx, dy] of [[0, 0], [-6, -4], [6, -4], [-6, 5], [6, 5], [0, -8], [0, 9]]) P.bola(cx + dx, cy + dy, 4.2, N);
    for (const [dx, dy] of [[0, 0], [-6, -4], [6, -4], [-6, 5], [6, 5]]) { P.rect(cx + dx - 2, cy + dy - 0.5, 4, 1, '#ffffff'); P.rect(cx + dx - 0.5, cy + dy - 2, 1, 4, '#ffffff'); }
    P.bola(6, 8, 2.4, E); P.bola(50, 47, 2.4, E);
  }, { luz: BIBLIA.fuerza.foton, sombra: [28, 50, 18, 3] }); },
  // Decay Cluster. Un racimo de núcleos inestables. Uno ya se va, con su electrón y la estela del neutrino, y otro lleva su reloj
  decaimiento() { return objPixel((P) => {
    const W = objTonos(BIBLIA.fuerza.w), N = objTonos(kitMezcla(BIBLIA.fuerza.w, BIBLIA.nucleon.p, 0.3)), E = objTonos(BIBLIA.carga.neg.luz), cx = 24, cy = 31;
    for (const [dx, dy, r] of [[-9, 4, 6], [0, -6, 6.5], [8, 5, 6], [-2, 9, 5.5], [-11, -6, 5]]) P.bola(cx + dx, cy + dy, r, dx === 0 && dy === -6 ? W : N);
    // el reloj de uno, un arco que se acaba
    for (let i = 0; i < 20; i++) { const a = -1.57 + i * 0.24; if (i > 15) break; P.rect(cx - 11 + Math.cos(a) * 8, cy - 6 + Math.sin(a) * 8, 1, 1, i > 12 ? '#ffffff' : W.cla); }
    // el que se va. Se parte, suelta el electrón que se curva y el neutrino que no se ve más que como raya fina
    P.bola(44, 17, 5, W, (x, y) => (x + y) % 5 !== 0);
    let x0 = 44, y0 = 17; for (let i = 1; i < 12; i++) { const x = 44 + i * 0.8, y = 17 - i * 1.3 + i * i * 0.07; P.linea(x0, y0, x, y, E.med, 2); x0 = x; y0 = y; } P.bola(x0, y0, 2.4, E);
    for (let i = 0; i < 9; i += 2) P.rect(46 + i, 22 + i * 0.6, 1, 1, '#d8dcef');
  }, { luz: BIBLIA.fuerza.w, sombra: [26, 50, 20, 3] }); },
};
const AZ15_AREA = ['coulomb', 'decaimiento'], AZ15_TEC = ['ip', 'rf', 'absorbente', 'ciclotronQ', 'vandegraaff', 'zeno'];
function az15Icono(id, q) { const f = AZ15_ICONOS[id]; if (!f || typeof objPixel !== 'function') return false; q.clearRect(0, 0, 56, 56); q.drawImage(f(), 0, 0); return true; }
// Las armas de área copian DIBUJO_AR en DIBUJOMA en su microtarea, que corre después de cargar todo
if (typeof DIBUJO_AR !== 'undefined') for (const id of AZ15_AREA) { const viejo = DIBUJO_AR[id]; DIBUJO_AR[id] = (q) => { if (!az15Icono(id, q) && viejo) viejo(q); }; }
// Las técnicas cargan después que las armas, así que su icono se cambia en una microtarea, antes de que extiendeIconos11 los pinte
queueMicrotask(() => { try { if (typeof TEC11 === 'undefined') return; for (const id of AZ15_TEC) { const D = TEC11[id]; if (!D) continue; const viejo = D.icono; D.icono = (q) => { if (!az15Icono(id, q) && viejo) viejo(q); }; }
  if (TEC11.vandegraaff) { AZ15.vgPinta = TEC11.vandegraaff.pinta; TEC11.vandegraaff.pinta = az15VG; } } catch (e) { console.warn('az15 técnicas', e); } });

// ===================== 2. la granada (Hadron Shower Launcher) =====================
// Se vuelve al efecto de antes. La cascada al estallar (pintaBoomAR) y la bala en vuelo son otra vez las de armas_area.js.
// Lo nuevo del pase 6b que queda es solo el aviso del suelo. Tras el primer rebote, un abanico naranja que parpadea con la luz de la bala
// marca hacia dónde irá la cascada. Se pinta encima de lo viejo, sin tocarlo. El icono sigue siendo el de Gluon (armas_obj_gluon.js).
function az15Aviso(s, t) {
  if (!(s.bot >= 1)) return; const ed = t - s.t0, pr = 0.32 - 0.22 * clamp(ed / s.fuse, 0, 1), on = (ed % pr) < pr * 0.4, a = Math.atan2(s.uy || 0, s.ux || 1);
  az15Cono(s.x, s.y, a, 1.25, 4.6, az15F(BIBLIA.carga.pos.luz), on ? 0.3 : 0.18, PMA); }
if (typeof pintaAreaAR === 'function') { const viejo = pintaAreaAR; pintaAreaAR = function (J, t, dtR, A) { viejo(J, t, dtR, A);
  try { for (const s of (A && A.tiros) || []) if (s.k === 'lob' && s.w === 'granada' && !s.fin) az15Aviso(s, t); } catch (e) { if (!AZ15.eA) { AZ15.eA = 1; console.warn('az15 aviso', e); } } }; }

const AZ15_N = [0.02, 0.03, 0.11];      // contorno oscuro, lo usa el Van de Graaff

// ===================== 3. el Van de Graaff =====================
// El rayo casi no se veía. Ahora la máquina es sólida (base, columna con la correa y la cúpula de metal con su luz), con el voltaje que sube,
// un aviso antes de saltar (una raya de puntos de la cúpula al blanco y un anillo bajo sus pies) y el rayo con contorno oscuro, ancho y blanco,
// que deja el canal encendido un momento. La chispa, su blanco y su daño son los de tecnica_vandegraaff.js.
function az15Rayo(a, b, sem, w, col, al, orden, segs) { const pts = [a]; segs = segs || 9; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  for (let i = 1; i < segs; i++) { const u = i / segs, o = (h1(i, sem) - 0.5) * Math.min(26, L * 0.22) * Math.sin(u * Math.PI); pts.push([a[0] + dx * u + nx * o, a[1] + dy * u + ny * o]); } pts.push(b);
  for (let i = 1; i < pts.length; i++) az15Lin(pts[i - 1], pts[i], w + 4, AZ15_N, al, orden); for (let i = 1; i < pts.length; i++) az15Lin(pts[i - 1], pts[i], w, col, al, orden + 0.001);
  for (let i = 1; i < pts.length; i++) az15Lin(pts[i - 1], pts[i], Math.max(1, w * 0.35), BLANCO, al, orden + 0.002); return pts; }
function az15VG(c, t, dtR, P3) {
  try {
    const ed = t - c.t0, cae = clamp(ed / c.cae, 0, 1), z = 4 * (1 - cae * cae), k = ed > VG_DUR ? clamp(1 - (ed - VG_DUR) / 0.5, 0, 1) : 1, x = c.x, y = c.y, q = c.q;
    const g = P3(x, y, 0), base = P3(x, y, z + 0.1), top = P3(x, y, z + VG_H - VG_R), cup = P3(x, y, z + VG_H - VG_R * 0.4), o = y + 0.3;
    const AZ = az15F(BIBLIA.carga.neg.luz), ME = az15F(kitMezcla(BIBLIA.carga.neu.luz, BIBLIA.carga.neg.luz, 0.2)), GO = az15F(kitMezcla(az15Hex(ORO11), '#b8a080', 0.5)), FE = az15F(az15Hierro());
    PIN.sombra(g[0], g[1], 20 * (1 - z / 8), 8, 0.5 * k);
    // base y columna aislante, con la correa y la carga que sube
    az15Disco(base[0], base[1], 15.5, AZ15_N, k, o, 0.5); az15Disco(base[0], base[1], 14, FE, k, o + 0.001, 0.5); az15Disco(base[0] - 2, base[1] - 1.5, 9, mezcla(FE, BLANCO, 0.25), k, o + 0.002, 0.5);
    az15Raya(base, top, 12, GO, k, o + 0.003); az15Lin([base[0] - 3.5, base[1]], [top[0] - 3.5, top[1]], 2, mezcla(GO, BLANCO, 0.5), k, o + 0.004); az15Lin([base[0] + 3.5, base[1]], [top[0] + 3.5, top[1]], 2, mezcla(GO, AZ15_N, 0.4), k, o + 0.004);
    for (let i = 0; i < 4; i++) { const u = ((t * 1.6 + i / 4) % 1), px = base[0] - 3.5 + (top[0] - base[0]) * u, py = base[1] + (top[1] - base[1]) * u; az15Disco(px, py, 2, mezcla(AZ, BLANCO, 0.5), k, o + 0.005, 1); }
    // la cúpula, una bola de metal que se tiñe de azul con la carga
    const R = VG_R * M.PXM * 1.25; az15Bola(cup[0], cup[1], R, mezcla(ME, AZ, 0.55 * q), k, o + 0.01);
    if (q > 0.3) { PIN.mancha(cup[0], cup[1], R * (1.4 + 0.5 * q), R * (1.3 + 0.5 * q), AZ, 0.35 * q * q * k, 1.6); foco(cup[0] + CX, cup[1] + CY, 40 + 40 * q, AZ, (0.5 + 2 * q * q) * k, 0.6 * q * k); }
    const nc = Math.floor(q * q * 5); for (let i = 0; i < nc; i++) { const a = h1(i, Math.floor(t * 14)) * 6.283, l = 5 + 9 * q * h1(i + 3, Math.floor(t * 14)), p0 = [cup[0] + Math.cos(a) * R, cup[1] + Math.sin(a) * R * 0.9]; az15Rayo(p0, [p0[0] + Math.cos(a) * l, p0[1] + Math.sin(a) * l], i * 7 + Math.floor(t * 30), 1.2, mezcla(AZ, BLANCO, 0.5), 0.9 * k, o + 0.02, 3); }
    if (ed < VG_DUR) rotulo9('vg' + c.t0, x, y + VG_H + 1.2, Math.round(q * 3) + ' MV', az15F(BIBLIA.carga.neg.luz));
    // el aviso. Con la cúpula casi llena, una raya de puntos al blanco que va a recibir y un anillo bajo sus pies
    if (q > 0.55 && ed < VG_DUR && typeof cerca9 === 'function') { const m = cerca9(x, y, VG_ALC, (mm) => cargado11(mm)); if (m) { const d = P3(m.x, m.y, 0), dm = P3(m.x, m.y, 0.9), v = (q - 0.55) / 0.45, b = 0.5 + 0.5 * Math.sin(t * 18);
      PIN.anillo(d[0], d[1], 16 + 6 * (1 - v), 2, AZ, (0.45 + 0.4 * b) * v * k, true); PIN.linea(cup[0], cup[1], dm[0], dm[1], 1.4, AZ, 0.55 * v * k, 1.4, 1, t * 30); } }
    // el rayo. Se guarda aquí para que el canal siga encendido después de que la técnica lo suelte
    const V = AZ15.vg[c.t0] || (AZ15.vg[c.t0] = []);
    for (const a of c.arcos) if (!V.some(b => b.t === a.t)) V.push(Object.assign({}, a));
    for (let i = V.length - 1; i >= 0; i--) { const a = V[i], u = (t - a.t) / 0.75; if (u > 1) { V.splice(i, 1); continue; } const w = 1 - u, m = G.mon.find(mm => mm.id === a.id), tx = m && !m.muerto ? m.x : a.x, ty = m && !m.muerto ? m.y : a.y, d = P3(tx, ty, a.z);
      const fase = u < 0.35 ? Math.floor(t * 30) : Math.floor(a.t * 30);      // al principio el rayo baila, luego queda el canal quieto
      az15Rayo(cup, d, a.sem + fase, u < 0.35 ? 6 : 3 * w + 1, u < 0.35 ? mezcla(AZ, BLANCO, 0.55) : AZ, u < 0.35 ? 1 : w, Math.max(o, ty) + 0.5, 10);
      if (u < 0.35) { PIN.mancha(d[0], d[1], 30, 30, AZ, 0.8, 1.4); az15Estrella(d[0], d[1], 6, 16, 6, a.sem, mezcla(AZ, BLANCO, 0.6), 1 - u / 0.35, ty + 0.6, 0.8); foco(d[0] + CX, d[1] + CY, 60, AZ, 2.4 * w, w, cup[0] + CX, cup[1] + CY); } }
    if (ed > VG_DUR + 0.45) delete AZ15.vg[c.t0];
  } catch (e) { if (!AZ15.eV) { AZ15.eV = 1; console.warn('az15 vdg', e); } if (AZ15.vgPinta) AZ15.vgPinta(c, t, dtR, P3); }
}
