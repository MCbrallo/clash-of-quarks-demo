'use strict';

// Cuatro objetos al nivel de los entes. W launcher (de serie), Two-Lived Kaon (premio del nivel 3), Neutrino Oscillator (exclusiva de
// cinco sigma del nivel 1) y Faraday Cage (técnica de la categoría al azar).
// Todo vive aquí. No se toca armas9.js, armas_n6.js ni tecnica_faraday.js. Se cambia por su nombre lo que hace falta y se guarda lo viejo.
// 1. objPixel y objCelda. Iconos en píxel con la mano de los entes (contorno oscuro, luz arriba a la izquierda, tres tonos y un brillo,
//    sombra dura) a 56 texeles, que el juego agranda al doble sin suavizar. Un solo camino. Todo sale de la casilla de PIEZAS_IMG,
//    así la taquilla, el inventario, el selector, el premio, el HUD y la pausa pintan lo mismo.
// 2. Los efectos en partida. Solo dibujo. Daño, cadencia, recarga y alcance son los de siempre.
// 3. Las fichas en inglés con la voz nueva.

// ===================== 1. el píxel de los objetos =====================
const OBJ = { lz: {}, celdas: {}, ultimo: null, fx: [], cpP: 1 / 50 };
const OBJ_NOCHE = '#05081c';      // el oscuro del kit (kitTonos), para el contorno y las sombras
function objLz(k, w, h) { let c = OBJ.lz[k]; if (!c) c = OBJ.lz[k] = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
// Tres tonos y un brillo, como kitTonos, más uno hondo para las juntas
function objTonos(col) { return { hon: kitMezcla(col, OBJ_NOCHE, 0.68), osc: kitMezcla(col, OBJ_NOCHE, 0.42), med: col, cla: kitMezcla(col, '#ffffff', 0.32), bri: kitMezcla(col, '#ffffff', 0.78) }; }
// Las primitivas, en texeles enteros sobre un lienzo de 56
function objPrim(r) {
  const P = {
    r,
    px(x, y, col) { r.fillStyle = col; r.fillRect(Math.round(x), Math.round(y), 1, 1); },
    rect(x, y, w, h, col) { r.fillStyle = col; r.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    // una bola con luz arriba a la izquierda. T son los tonos. f(x, y) opcional decide si ese texel va (para partirla)
    bola(cx, cy, R, T, f) { for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
      const nx = (x + 0.5 - cx) / R, ny = (y + 0.5 - cy) / R, d2 = nx * nx + ny * ny; if (d2 > 1) continue; if (f && !f(x, y, nx, ny)) continue;
      const nz = Math.sqrt(1 - d2), l = -0.55 * nx - 0.62 * ny + 0.56 * nz, br = (nx + 0.42) ** 2 + (ny + 0.46) ** 2;
      P.px(x, y, br < 0.035 ? T.bri : l > 0.62 ? T.cla : l > 0.1 ? T.med : l > -0.25 ? T.osc : T.hon); } },
    // una caja vista de tres cuartos. Cara de arriba clara, lado izquierdo claro, abajo y derecha oscuros
    caja(x, y, w, h, T, o) { o = o || {}; P.rect(x, y, w, h, T.med); P.rect(x, y, w, Math.max(1, o.tapa || 2), T.cla); P.rect(x, y, 1, h, T.cla); P.rect(x + w - 1, y + 1, 1, h - 1, T.osc); P.rect(x + 1, y + h - 1, w - 1, 1, T.osc); P.px(x, y, T.bri); },
    // un tubo tumbado. Luz arriba, una fila de brillo, sombra abajo
    tubo(x, y, w, h, T, mate) { for (let j = 0; j < h; j++) { const v = (j + 0.5) / h; P.rect(x, y + j, w, 1, v < 0.2 ? T.cla : v < 0.34 ? (mate ? kitMezcla(T.cla, T.bri, 0.35) : T.bri) : v < 0.66 ? T.med : v < 0.86 ? T.osc : T.hon); } },
    // una raya con pincel cuadrado
    linea(x0, y0, x1, y1, col, w) { w = w || 1; const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; P.rect(x - (w - 1) / 2, y - (w - 1) / 2, w, w, col); } },
    poli(pts, col) { r.fillStyle = col; r.beginPath(); r.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) r.lineTo(pts[i], pts[i + 1]); r.closePath(); r.fill(); },
    elipse(cx, cy, rx, ry, col, hueco) { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) { const v = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2; if (v <= 1 && (!hueco || v >= hueco)) P.px(x, y, col); } },
  };
  return P;
}
// El icono acabado. pinta(P) dibuja el cuerpo. o.luz es el brillo del borde (el color de su fuerza o de INV_COL), o.borde el contorno,
// o.sombra [cx, cy, rx, ry] la sombra dura del suelo. Devuelve un lienzo de 56 con el icono.
function objPixel(pinta, o) {
  o = o || {}; const N = 56, raw = objLz('raw', N, N), r = raw.getContext('2d', { willReadFrequently: true });
  r.setTransform(1, 0, 0, 1, 0, 0); r.globalAlpha = 1; r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, N, N); r.imageSmoothingEnabled = false;
  try { pinta(objPrim(r)); } catch (e) { console.warn('objPixel', e); }
  const im = r.getImageData(0, 0, N, N), d = im.data, M = new Uint8Array(N * N);
  for (let i = 0; i < N * N; i++) { if (d[i * 4 + 3] >= 110) { d[i * 4 + 3] = 255; M[i] = 1; } else d[i * 4 + 3] = 0; }      // píxel duro
  const sal = objLz(o.lienzo || 'icono', N, N), q = sal.getContext('2d'), out = q.createImageData(N, N), D = out.data;
  const borde = kitRGB(o.borde || OBJ_NOCHE), luz = kitRGB(o.luz || '#ffffff'), som = kitRGB(OBJ_NOCHE), en = (x, y) => x >= 0 && y >= 0 && x < N && y < N && M[y * N + x];
  if (o.sombra !== false) { const [sx, sy, rx, ry] = o.sombra || [28, 49, 19, 4]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (((x + 0.5 - sx) / rx) ** 2 + ((y + 0.5 - sy) / ry) ** 2 > 1) continue; const j = (y * N + x) * 4; D[j] = som[0]; D[j + 1] = som[1]; D[j + 2] = som[2]; D[j + 3] = 150; } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, j = i * 4;
    if (!M[i]) { let b = false; for (const [ax, ay] of VIT_8) if (en(x + ax, y + ay)) { b = true; break; } if (b) { D[j] = borde[0]; D[j + 1] = borde[1]; D[j + 2] = borde[2]; D[j + 3] = 255; } continue; }
    let c0 = d[j], c1 = d[j + 1], c2 = d[j + 2];
    if (!en(x - 1, y) || !en(x, y - 1)) { c0 = c0 + (luz[0] - c0) * 0.55; c1 = c1 + (luz[1] - c1) * 0.55; c2 = c2 + (luz[2] - c2) * 0.55; }      // el borde de la luz, arriba a la izquierda
    else if (!en(x + 1, y) || !en(x, y + 1)) { c0 *= 0.72; c1 *= 0.72; c2 *= 0.78; }                                                         // y el de la sombra, abajo a la derecha
    D[j] = c0; D[j + 1] = c1; D[j + 2] = c2; D[j + 3] = 255; }
  q.putImageData(out, 0, 0); return sal;
}
// Repinta una casilla de 112 de PIEZAS_IMG (las de serie que vienen del dibujo de Blender) cada vez que PIEZAS_IMG cambia de lienzo.
// Las demás casillas se dibujan desde DIBUJO9 o TEC11.icono, que ya cambiamos al cargar.
function objCelda(pz, pinta56) { OBJ.celdas[pz] = pinta56; OBJ.ultimo = null; }
function objCeldas() {
  if (typeof PIEZAS_IMG === 'undefined' || !PIEZAS_IMG || typeof PIEZAS_IMG.getContext !== 'function' || PIEZAS_IMG === OBJ.ultimo) return;
  const g = PIEZAS_IMG.getContext('2d'); g.imageSmoothingEnabled = false;
  for (const pz in OBJ.celdas) { const ix = PIEZA_ORDEN.indexOf(pz); if (ix < 0) continue; let c = null; try { c = OBJ.celdas[pz](); } catch (e) { console.warn('objCelda', pz, e); } if (!c) continue;
    g.clearRect(ix * 112, 0, 112, 112); g.drawImage(c, 0, 0, 56, 56, ix * 112, 0, 112, 112); }
  OBJ.ultimo = PIEZAS_IMG; try { for (const k in H_OBJ_C) delete H_OBJ_C[k]; } catch (e) { }
}
if (typeof window !== 'undefined') setInterval(objCeldas, 250);

// ===================== los cuatro iconos =====================
// Colores. W de BIBLIA.fuerza.w, técnica de INV_COL(3), sabores de BIBLIA.lepton, kaón de la paleta K0 del kaón neutro de la sala,
// cargas de BIBLIA.carga y el cobre de la jaula de su efecto (COBRE11). El acero es el gris neutro de BIBLIA hacia el violeta de la W.
const objHex = (f) => kitHex(f[0] * 255, f[1] * 255, f[2] * 255);
const objW = () => BIBLIA.fuerza.w;
const objAcero = () => kitMezcla(BIBLIA.carga.neu.osc, BIBLIA.fuerza.w, 0.3);

// W launcher. Lo que ya se leía del dibujo pintado (un lanzador oscuro con una esfera violeta delante) en la lengua de los entes.
// La esfera es el W. Lleva sus dos cargas de compañeras, la que entra y la que sale, porque cambia cada partícula por su pareja.
function objIconoW() { return objPixel((P) => {
  const W = objTonos(objW()), A = objTonos(kitMezcla(objAcero(), OBJ_NOCHE, 0.15)), O = objTonos(kitMezcla(objAcero(), OBJ_NOCHE, 0.45));
  P.caja(3, 21, 10, 13, O, { tapa: 2 }); P.rect(5, 25, 6, 1, O.hon); P.rect(5, 28, 6, 1, O.hon);      // la culata con sus ranuras
  P.caja(15, 12, 13, 5, O, { tapa: 1 }); P.rect(17, 11, 3, 1, O.cla);                                  // el riel de arriba
  P.tubo(11, 17, 25, 16, A, true);                                                                            // el cañón
  P.rect(19, 22, 9, 4, W.osc); for (let x = 20; x < 27; x += 2) P.px(x, 23, W.bri); P.rect(19, 25, 9, 1, W.med);      // la ventana con la carga dentro
  for (const x of [14, 29]) P.tubo(x, 15, 3, 20, objTonos(kitMezcla(objW(), OBJ_NOCHE, 0.2)), true);                                                    // dos aros de la W
  P.poli([16, 32, 24, 32, 22, 44, 14, 44], O.med); P.rect(14, 43, 8, 1, O.hon); P.linea(16, 33, 15, 42, O.cla, 1);     // la empuñadura
  P.poli([34, 14, 40, 11, 40, 39, 34, 36], A.osc); P.linea(35, 14, 39, 12, A.cla, 1); P.linea(35, 15, 35, 35, A.med, 1);  // la boca
  P.bola(46, 25, 9.5, W);                                                                               // el W
  P.bola(42, 17, 2.8, objTonos(BIBLIA.carga.neg.luz)); P.bola(51, 34, 2.8, objTonos(BIBLIA.carga.neu.luz));      // la pareja que cambia
}, { luz: objW(), sombra: [27, 48, 22, 4] }); }

// Neutrino Oscillator. Un emisor pequeño de la familia W con un cristal largo en bandas de sabor. Sale violeta (neutrino muónico),
// pasa a naranja (tau) y acaba en cian (electrón). Son los colores del neutrino de la sala.
function objIconoOsc() { return objPixel((P) => {
  const A = objTonos(objAcero()), W = objTonos(objW()), S = [BIBLIA.lepton.mu, BIBLIA.lepton.tau, BIBLIA.lepton.e].map(objTonos);
  // el cristal. Prisma de seis caras visto en diagonal, de la base (13, 40) a la punta (49, 8)
  const x0 = 14, y0 = 39, x1 = 49, y1 = 8, L = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, an = 5.2, pu = 7;
  for (let y = 0; y < 56; y++) for (let x = 0; x < 56; x++) { const px = x + 0.5 - x0, py = y + 0.5 - y0, a = px * ux + py * uy, s = px * nx + py * ny; if (a < -1 || a > L) continue;
    const ancho = a > L - pu ? an * (L - a) / pu : an; if (Math.abs(s) > ancho) continue;
    const u = a / L, b = u < 0.36 ? 0 : u < 0.7 ? 1 : 2, T = S[b], cara = s / an, junta = Math.abs(u - 0.36) < 0.02 || Math.abs(u - 0.7) < 0.02;
    P.px(x, y, junta ? T.hon : cara < -0.55 ? T.bri : cara < -0.1 ? T.cla : cara < 0.5 ? T.med : T.osc); }
  P.linea(x0 + nx * -3 + ux * 2, y0 + ny * -3 + uy * 2, x1 + nx * -1.2 - ux * 6, y1 + ny * -1.2 - uy * 6, '#ffffff', 1);      // el filo de luz de la cara de arriba
  P.px(x1 - 1, y1 + 1, '#ffffff');
  // el emisor. Un zócalo con su aro de la W que muerde el cristal
  P.caja(6, 35, 18, 9, A, { tapa: 2 }); P.tubo(9, 31, 12, 5, W); P.rect(6, 43, 18, 1, A.hon);
}, { luz: objW(), sombra: [20, 48, 17, 3.5] }); }

// Two-Lived Kaon. Un mismo cuerpo partido en dos mitades. La de atrás es la larga, violeta honda con su estela larga. La de delante es la corta,
// lila casi blanca, que se deshace en sus dos piones (π⁺ naranja y π⁻ azul). Vuela hacia la derecha.
function objIconoKaon() { return objPixel((P) => {
  const L = { hon: K0.L[0], osc: K0.L[1], med: K0.L[2], cla: K0.L[3], bri: K0.L[4] }, S = { hon: K0.S[0], osc: K0.S[1], med: K0.S[2], cla: K0.S[3], bri: K0.S[4] };
  const cx = 29, cy = 26, R = 14, corte = (x, y) => (x + 0.5 - cx) + (y + 0.5 - cy) * 0.3;
  // la estela de la larga. Tres rayas que se afilan hacia atrás y se deshacen
  for (const [dy, x0, w] of [[-7, 8, 2], [0, 3, 3], [7, 9, 2]]) for (let x = x0; x < cx - 11 + Math.abs(dy) * 0.3; x++) { const v = (x - x0) / (cx - 11 - x0); if (v < 0.3 && (x % 2)) continue; const h = v < 0.5 ? 1 : w; P.rect(x, cy + dy - Math.floor(h / 2), 1, h, v > 0.6 ? L.cla : L.med); }
  P.bola(cx, cy, R, L, (x, y) => corte(x, y) < -1);                                              // la mitad larga
  P.bola(cx + 2, cy - 1, R, S, (x, y, nx) => corte(x - 2, y + 1) > 1 && !(nx > 0.5 && (x + y) % 2 === 0) && !(nx > 0.78));      // la corta, que ya se deshace
  for (const [x, y] of [[45, 16], [46, 34], [46, 24], [44, 29], [44, 20]]) P.rect(x, y, 2, 2, S.cla);        // migas de la corta
  P.bola(51, 12, 3.4, objTonos(BIBLIA.carga.pos.luz)); P.bola(51, 40, 3.4, objTonos(BIBLIA.carga.neg.luz));      // sus dos piones, π⁺ y π⁻
}, { luz: K0.L[4], sombra: [28, 49, 17, 3.5] }); }

// Faraday Cage. Cúpula de barras de cobre sobre su anillo de tierra. Un rayo del color de la técnica pega por fuera y baja por la barra.
function objIconoFaraday() { return objPixel((P) => {
  const C = objTonos(objHex(COBRE11)), I = INV_COL(3), cx = 28, gy = 45, rx = 20, ry = 5, alto = 35, top = gy - alto;
  const pt = (a, h) => [cx + rx * Math.cos(a) * Math.cos(h * 1.5708), gy + ry * Math.sin(a) * Math.cos(h * 1.5708) - alto * Math.sin(h * 1.5708)];
  const meri = (a, col, w) => { let p0 = pt(a, 0); for (let i = 1; i <= 16; i++) { const p1 = pt(a, i / 16); P.linea(p0[0], p0[1], p1[0], p1[1], col, w); p0 = p1; } };
  const para = (h, col, frente) => { for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283, p = pt(a, h); if ((Math.sin(a) > 0) === frente) P.rect(p[0], p[1], 1, 2, col); } };
  // detrás: la mitad lejana del anillo, barras y paralelos más oscuros
  para(0, C.osc, false); for (const a of [-2.5, -1.57, -0.64]) meri(a, C.osc, 1); para(0.45, C.osc, false);
  // delante
  for (const a of [0.15, 0.95, 1.57, 2.2, 3.0]) meri(a, a < 1.6 ? C.cla : C.med, 2);
  para(0.45, C.cla, true); para(0, C.med, true); P.elipse(cx, gy + 1, rx + 1, ry + 1.2, C.osc, 0.72);
  P.bola(cx, top, 3.2, objTonos(objHex(ORO11)));
  // el rayo, que llega de fuera a la derecha y se queda en la barra
  P.poli([53, 2, 45, 13, 49, 14, 40, 26, 43, 16, 39, 15, 47, 3], I); P.linea(51, 3, 44, 13, '#ffffff', 1); P.linea(47, 14, 41, 24, '#ffffff', 1);
  for (const [x, y] of [[41, 31], [42, 36], [43, 41]]) P.rect(x, y, 2, 2, I);
}, { luz: INV_COL(3), sombra: [28, 50, 21, 3.5] }); }

// Cada icono se cambia en su camino de siempre
if (typeof DIBUJO9 !== 'undefined') { DIBUJO9.oscilador = (q) => q.drawImage(objIconoOsc(), 0, 0); if (ARMAS9.kaonDos) DIBUJO9.kaonDos = (q) => q.drawImage(objIconoKaon(), 0, 0); }
objCelda('ilan', objIconoW);

// ===================== 2. los efectos =====================
const objP3 = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };
const objSab = () => [kitF(BIBLIA.lepton.e), kitF(BIBLIA.lepton.mu), kitF(BIBLIA.lepton.tau)];
const objMezclaSab = (P) => { const C = objSab(); return [0, 1, 2].map(i => C[0][i] * P[0] + C[1][i] * P[1] + C[2][i] * P[2]); };

// Formas sólidas (no se suman a la luz). Un abanico de PIN.tira. a0 y a1 en radianes de pantalla, sy aplasta en alto
function objAbanico(cx, cy, r, a0, a1, col, al, orden, sy) { const n = 12, A = [], B = [], ca = [], cb = [], c4 = [col[0], col[1], col[2], al]; sy = sy || 1;
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; A.push([cx, cy]); B.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * sy]); ca.push(c4); cb.push(c4); } PIN.tira(A, B, ca, cb, orden, false); }
const objDisco = (cx, cy, r, col, al, orden, sy) => objAbanico(cx, cy, r, 0, 6.2832, col, al, orden, sy);
// Una cinta en el suelo de (x0, y0) hacia (ux, uy), de d0 a d1 metros, ancho w metros, con color por punto
function objCinta(x0, y0, ux, uy, d0, d1, w, colDe, al) { const nx = -uy, ny = ux, A = [], B = [], ca = [], cb = [], n = Math.max(2, Math.ceil((d1 - d0) / 0.35));
  for (let i = 0; i <= n; i++) { const d = d0 + (d1 - d0) * i / n, c = colDe(d), x = x0 + ux * d, y = y0 + uy * d; A.push(objP3(x + nx * w, y + ny * w, 0.02)); B.push(objP3(x - nx * w, y - ny * w, 0.02)); ca.push([c[0], c[1], c[2], al]); cb.push([c[0], c[1], c[2], al]); }
  PIN.tira(A, B, ca, cb, -1e6, false); return [A, B]; }

// ---------- W launcher ----------
// La esfera lleva a la pareja. Dos cargas que giran y se cambian el sitio por dentro del W, una azul (la que entra) y una gris (la que sale).
// Al cambiar algo, sobre el monstruo se cruzan dos flechas, el signo de cambiar uno por su pareja.
function objOrbes(t) {
  const W = kitF(objW()), NEG = kitF(BIBLIA.carga.neg.luz), NEU = kitF(BIBLIA.carga.neu.luz);
  for (const s of G.tiros) { if (s.k !== 2) continue; const p = objP3(s.x, s.y, 0.9), R = 8.5 * ((G.J.m && G.J.m.radW) || 1) + 22, f = ((t - (s.t0 || 0)) * 1.6) % 1, a = (t - (s.t0 || 0)) * 7;
    const cruza = Math.min(1, Math.abs(f - 0.5) * 6), ca = Math.cos(a), sa = Math.sin(a) * 0.55;
    const A = [p[0] + ca * R * cruza, p[1] + sa * R * cruza], B = [p[0] - ca * R * cruza, p[1] - sa * R * cruza];
    PIN.linea(A[0], A[1], B[0], B[1], 1.4, mezcla(W, BLANCO, 0.4), 0.35 + 0.4 * (1 - cruza), 2);
    for (const [Q, c] of [[A, f < 0.5 ? NEG : NEU], [B, f < 0.5 ? NEU : NEG]]) { PIN.mancha(Q[0], Q[1], 12, 12, c, 0.6, 1.6); objDisco(Q[0], Q[1], 5.5, [0.02, 0.03, 0.11], 0.95, s.y + 0.2); objDisco(Q[0], Q[1], 4, c, 1, s.y + 0.21); objDisco(Q[0] - 1.2, Q[1] - 1.2, 1.6, mezcla(c, BLANCO, 0.7), 1, s.y + 0.22); }
    if (cruza < 0.5) PIN.mancha(p[0], p[1], 16, 16, BLANCO, 0.5 * (1 - cruza * 2), 1.4); }
}
function objCambio(m) { if (!m || typeof G === 'undefined' || !G) return; OBJ.fx.push({ k: 'cambio', x: m.x, y: m.y, z: (m.z || 0) + 1.1, r: (typeof R9 === 'function' ? R9(m) : 1) + 0.5, t0: G.t, dur: 0.6, g: G }); }
function objPintaCambio(f, t, u) {
  const W = kitF(objW()), p = objP3(f.x, f.y, f.z), R = f.r * M.PXM, k = 1 - u, e = 1 - Math.pow(1 - Math.min(1, u * 2.2), 3);
  for (let i = 0; i < 2; i++) { const s = i ? -1 : 1, a0 = i ? 0 : Math.PI, a1 = a0 + Math.PI * e; let q0 = null;
    for (let j = 0; j <= 10; j++) { const a = a0 + (a1 - a0) * j / 10, q = [p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R * 0.6 - s * 2]; if (q0) PIN.linea(q0[0], q0[1], q[0], q[1], 2.4, j > 7 ? BLANCO : W, k, 2); q0 = q; }
    const ah = a1, h = [p[0] + Math.cos(ah) * R, p[1] + Math.sin(ah) * R * 0.6 - s * 2], tx = -Math.sin(ah), ty = Math.cos(ah) * 0.6;      // la punta de la flecha
    PIN.linea(h[0], h[1], h[0] - tx * 7 - ty * 4, h[1] - ty * 7 + tx * 4, 2.2, W, k, 2); PIN.linea(h[0], h[1], h[0] - tx * 7 + ty * 4, h[1] - ty * 7 - tx * 4, 2.2, W, k, 2); }
  PIN.mancha(p[0], p[1], R * 0.9, R * 0.6, W, 0.3 * k, 1.5);
}
if (typeof transforma === 'function') { const _objTr = transforma; transforma = function (m, s) { const r = _objTr(m, s); try { if (r && s && s.k === 2 && G.tiros.includes(s)) objCambio(m); } catch (e) { } return r; }; }

// ---------- Neutrino Oscillator ----------
// El tiro pinta en el suelo el mismo pasillo de colores que deja el neutrino de la sala (cian electrón, violeta muon, naranja tau), con el sabor
// que tendrá en cada punto. Al llegar, el color del punto decide. La lógica es la de pasoNu de armas9.js, con los mismos números.
function objPasilloNu(s, t, alfa, hasta) {
  const L = s.L, ux = s.ux, uy = s.uy, h = Math.min(L, hasta + 0.3);
  // la cinta del suelo. Lo ya recorrido fuerte, lo que falta más flojo. Cada punto con el sabor que tendrá allí
  const [A, B] = objCinta(s.x0, s.y0, ux, uy, 0.6, h, 0.62, (d) => objMezclaSab(sabores9(d)), 0.55 * alfa);
  if (h < L) objCinta(s.x0, s.y0, ux, uy, h, L, 0.62, (d) => objMezclaSab(sabores9(d)), 0.22 * alfa);
  for (const P of [A, B]) for (let k = 1; k < P.length; k++) { const c = objMezclaSab(sabores9(0.6 + (h - 0.6) * k / (P.length - 1))); PIN.linea(P[k - 1][0], P[k - 1][1], P[k][0], P[k][1], 1.5, mezcla(c, BLANCO, 0.35), 0.8 * alfa, 1.6); }
  // el punto de llegada. Un aro del color del final y tres arcos con la probabilidad de cada sabor
  const P = sabores9(L), C = objSab(), g = objP3(s.x0 + ux * L, s.y0 + uy * L, 0.02), R = 1.2 * M.PXM; let a0 = -1.5708;
  PIN.anillo(g[0], g[1], R, 2, objMezclaSab(P), 0.7 * alfa);
  for (let f = 0; f < 3; f++) { if (P[f] < 0.01) continue; const a1 = a0 + P[f] * 6.283; let q0 = null; for (let j = 0; j <= 12; j++) { const a = a0 + (a1 - a0) * j / 12, q = [g[0] + Math.cos(a) * (R + 5), g[1] + Math.sin(a) * (R + 5) * 0.5]; if (q0) PIN.linea(q0[0], q0[1], q[0], q[1], 3, C[f], 0.95 * alfa, 1.6); q0 = q; } a0 = a1; }
}
function objPintaNu(s, t, P3) {
  const v = INSTRUMENTOS.oscilador.vel, d = Math.min(s.L, (t - s.t0) * v), P = sabores9(d), C = objSab(), H = P3(s.x, s.y, 0.9), tl = Math.max(0, d - 5), T0 = P3(s.x0 + s.ux * tl, s.y0 + s.uy * tl, 0.9);
  const L = Math.hypot(H[0] - T0[0], H[1] - T0[1]) || 1, ux = (H[0] - T0[0]) / L, uy = (H[1] - T0[1]) / L, nx = -uy, ny = ux, cm = objMezclaSab(P), dom = C[P.indexOf(Math.max(...P))];
  objPasilloNu(s, t, Math.min(1, (t - s.t0) * 8), d);
  { const g0 = P3(s.x0 + s.ux * tl, s.y0 + s.uy * tl, 0), g1 = P3(s.x, s.y, 0); for (let u = 0; u <= 1.001; u += 0.2) PIN.sombra(g0[0] + (g1[0] - g0[0]) * u, g0[1] + (g1[1] - g0[1]) * u, 9 + 5 * u, 4 + 2 * u, 0.28); }
  fxRelleno(T0[0], T0[1], H[0], H[1], 8, cm, 0.5, L / 4);      // la envolvente
  for (let f = 0; f < 3; f++) { if (P[f] < 0.02) continue; let p0 = null; for (let q = 0; q <= L + 0.1; q += 5) { const env = Math.pow(Math.sin(Math.PI * Math.min(1, q / L) * 0.5 + 0.0001), 0.6), o = Math.sin(q * 0.16 - t * 16 + f * 2.094) * 7 * env, p = [T0[0] + ux * q + nx * o, T0[1] + uy * q + ny * o];
      if (p0) { const lx = p[0] - p0[0], ly = p[1] - p0[1], ll = Math.hypot(lx, ly) || 1; PIN.efectoR((p0[0] + p[0]) / 2, (p0[1] + p[1]) / 2, lx / ll, ly / ll, ll / 2 + 1.2, 1.3 + 3.6 * P[f], C[f], (0.45 + 0.55 * P[f]) * Math.min(1, q / 14), 6, 0.2, 0.7, 0); }
      p0 = p; } }      // el grosor de cada cinta es la probabilidad de ese sabor
  fxCometa(H[0], H[1], ux, uy, Math.min(L, 50), 9, cm, 1, { chispas: 0.5 }); PIN.anilloVivo(H[0], H[1], 10 + 2 * Math.sin(t * 20), 1.6, mezcla(dom, BLANCO, 0.3), 0.85);
  PIN.mancha(H[0], H[1], 18, 18, dom, 0.5, 1.6); PIN.mancha(H[0], H[1], 5, 5, BLANCO, 0.9, 1.2); foco(H[0] + CX, H[1] + CY, 24, cm, 1.1, 0.35, T0[0] + CX, T0[1] + CY);
  const w = 30, y = H[1] - 20; let x = H[0] - w / 2; PIN.linea(x - 2, y, x + w + 2, y, 7, [0.04, 0.05, 0.09], 0.8, 1); for (let f = 0; f < 3; f++) { const l = w * P[f]; if (l > 0.5) PIN.linea(x, y, x + l, y, 4, C[f], 1, 1.6); x += l; }
}
const OBJ_NU_TXT = ['electron shower', 'muon goes through', 'tau bursts'], OBJ_NU_SIM = ['νₑ', 'νμ', 'ντ'];
function objPasoNu(s, dt) {
  const t = G.t, v = INSTRUMENTOS.oscilador.vel, d = Math.min(s.L, (t - s.t0) * v); s.x = s.x0 + s.ux * d; s.y = s.y0 + s.uy * d;
  for (const m of G.mon) { if (m.muerto || m.id === s.tg || s.vistos[m.id]) continue; if (Math.hypot(m.x - s.x, m.y - s.y) < R9(m) + 0.2) { s.vistos[m.id] = 1; efecto({ k: 'onda', x: m.x, y: m.y, z: 0.9, r0: 3, r1: 14, dur: 0.25, col: GRIS, gr: 1 }); } }      // lo atraviesa todo sin tocarlo
  if (d < s.L) return true;
  OBJ.fx.push({ k: 'nuFin', s: { x0: s.x0, y0: s.y0, ux: s.ux, uy: s.uy, L: s.L }, t0: G.t, dur: 0.7, g: G });
  const C = objSab();
  let m = G.mon.find(q => q.id === s.tg && !q.muerto); if (m && Math.hypot(m.x - s.x, m.y - s.y) > 2.4 + R9(m)) m = null; if (!m) m = cerca9(s.x, s.y, 1.4, (q) => !q.muerto);
  if (!m) { efecto({ k: 'onda', x: s.x, y: s.y, z: 0.9, r0: 2, r1: 16, dur: 0.3, col: objMezclaSab(sabores9(s.L)), gr: 1 }); texto(s.x, s.y + 0.6, 'passed through', [0.6, 0.66, 0.75]); return false; }
  const P = sabores9(s.L), r = azar(), sab = r < P[0] ? 0 : r < P[0] + P[1] ? 1 : 2; G.parada = Math.max(G.parada, 0.07); tiembla(2.6);
  efecto({ k: 'w', x: m.x, y: m.y, dur: 0.8 }); texto(m.x, m.y + 2.2, OBJ_NU_SIM[sab] + ' ' + Math.round(P[sab] * 100) + '%. ' + OBJ_NU_TXT[sab], C[sab]); SON9.sabor(m.x, m.y, sab);
  if (efectoW(m)) transforma(m, { x: s.x, y: s.y });
  const x = m.x, y = m.y, A = a9();
  if (sab === 0) {      // el electrón da una cascada corta
    for (const o of G.mon) { if (!vivo9(o) || !carga9(o)) continue; if (Math.hypot(o.x - x, o.y - y) < 3 + R9(o)) pega9(o, 0, 34, x, y); }
    for (let i = 0; i < 9; i++) { const a = Math.atan2(s.uy, s.ux) + (i - 4) * 0.22 + (azarV() - 0.5) * 0.2, l = 1.5 + azarV() * 2; A.fx.push({ k: 'traza', x0: x, y0: y, x1: x + Math.cos(a) * l, y1: y + Math.sin(a) * l, col: C[0], w: 1.5, t0: G.t, dur: 0.4 }); }
    efecto({ k: 'onda', x, y, z: 0.9, r0: 6, r1: 3 * M.PXM, dur: 0.35, col: C[0], gr: 2 }); }
  else if (sab === 1) {      // el muon atraviesa la sala en línea recta
    const L = pared9(x, y, s.ux, s.uy); enLinea9(x, y, s.ux, s.uy, L, 0.5, (o) => { if (carga9(o)) pega9(o, 0, 40, x, y); });
    A.fx.push({ k: 'traza', x0: x, y0: y, x1: x + s.ux * L, y1: y + s.uy * L, col: C[1], w: 2.5, t0: G.t, dur: 0.55 }); }
  else {      // el tau vuela un palmo y se rompe en piones
    const ex = x + s.ux * 3, ey = y + s.uy * 3; A.fx.push({ k: 'traza', x0: x, y0: y, x1: ex, y1: ey, col: C[2], w: 2.5, t0: G.t, dur: 0.5 });
    for (let i = -1; i <= 1; i++) { const a = Math.atan2(s.uy, s.ux) + i * 0.45, ux = Math.cos(a), uy = Math.sin(a); A.fx.push({ k: 'traza', x0: ex, y0: ey, x1: ex + ux * 5, y1: ey + uy * 5, col: mezcla(C[2], BLANCO, 0.45), w: 1.6, t0: G.t + 0.08, dur: 0.45 });
      enLinea9(ex, ey, ux, uy, 5, 0.5, (o) => { if (hadron9(o)) pega9(o, 1, 26, ex, ey); }); }
    efecto({ k: 'luz', x: ex, y: ey, z: 0.9, dur: 0.2, col: C[2], r: 30, fz: 1.6, lf: 0.6 }); }
  return false;
}
if (typeof pasoNu === 'function') { pasoNu = objPasoNu; pintaNu = objPintaNu; }

// ---------- Two-Lived Kaon ----------
// Mientras no se decide, el tiro es la moneda partida del icono. Las dos mitades laten una contra otra, lila la corta y violeta la larga.
// La corta revienta enseguida en π⁺ π⁻ con una estela corta. Si sale la larga, la mitad lila se cae y se apaga y la violeta sigue con una estela
// larga que deja su raya en el suelo. Revienta en tres piones, y una vez de cada cincuenta en dos, con su rótulo CP.
const objKS = () => kitF(K0.S[2]), objKL = () => kitF(K0.L[3]);
const objPion = (q) => kitF(q > 0 ? BIBLIA.carga.pos.luz : q < 0 ? BIBLIA.carga.neg.luz : BIBLIA.carga.neu.luz);
function objMoneda(H, ux, uy, R, aS, aL, sep, orden) {      // dos mitades de la misma bola, partidas a lo ancho. Atrás la larga, delante la corta
  const an = Math.atan2(uy, ux), S = kitF(K0.S[2]), Sc = kitF(K0.S[3]), L = kitF(K0.L[3]), Lc = kitF(K0.L[4]), O = kitF(K0.L[0]);
  for (const [sg, c, cc, a] of [[-1, L, Lc, aL], [1, S, Sc, aS]]) { if (a < 0.02) continue; const cx = H[0] + ux * sep * sg, cy = H[1] + uy * sep * sg, a0 = an - sg * 1.5708, a1 = a0 + 3.1416;
    objAbanico(cx, cy, R + 1.6, a0, a1, O, 0.95 * a, orden); objAbanico(cx, cy, R, a0, a1, c, a, orden + 0.001); objAbanico(cx - 2, cy - 2.5, R * 0.45, a0, a1, cc, a, orden + 0.002); }
}
function objPintaK0(k, t, dtR, P3) {
  const q = t - k.t0, H = P3(k.x, k.y, 0.9), dec = !!k.sab, sp = Math.hypot(k.ux, k.uy) || 1, h2 = P3(k.x + k.ux / sp, k.y + k.uy / sp, 0.9), lx = h2[0] - H[0], ly = h2[1] - H[1], ll = Math.hypot(lx, ly) || 1, ux = lx / ll, uy = ly / ll;
  const cS = objKS(), cL = objKL(), dS = Math.min(k.dS, Math.hypot(k.x - k.x0, k.y - k.y0)), rec = Math.hypot(k.x - k.x0, k.y - k.y0);
  if (!dec) { const w = Math.sin(q * 50) * 0.5 + 0.5, C = P3(k.x - k.ux / sp * Math.min(1.6, rec), k.y - k.uy / sp * Math.min(1.6, rec), 0.9);
    cometa67(C, H, 4, mezcla(cS, cL, 0.5), 0.45); objMoneda(H, ux, uy, 11, 0.7 + 0.3 * w, 1 - 0.3 * w, 1.6 + 1.2 * Math.sin(q * 30), k.y + 0.5);
    // los dos futuros en el suelo, cerca el de la corta y lejos el de la larga
    for (const [dd, c, kk] of [[k.dS, cS, clamp(q / T_KS, 0, 1)], [k.dL, cL, clamp(q / 0.85, 0, 1)]]) { const g = P3(k.x0 + k.ux / sp * dd, k.y0 + k.uy / sp * dd, 0); if (typeof fxZona === 'function') fxZona(g[0], g[1], 1.2 * M.PXM, kk, c, 0.6); else PIN.anillo(g[0], g[1], 1.2 * M.PXM, 2.5, c, 0.6); } }
  else {      // la larga, decidida. Estela larga desde donde se partió y su raya en el suelo
    objCinta(k.x0, k.y0, k.ux / sp, k.uy / sp, dS, Math.max(dS + 0.1, rec - 0.6), 0.22, () => cL, 0.6);
    const C = P3(k.x0 + k.ux / sp * dS, k.y0 + k.uy / sp * dS, 0.9); cometa67(C, H, 5, cL, 0.55, { chispas: 0.3 }); objMoneda(H, ux, uy, 11, 0, 1, 1.6, k.y + 0.5);
    const g = P3(k.x0 + k.ux / sp * k.dL, k.y0 + k.uy / sp * k.dL, 0); if (typeof fxZona === 'function') fxZona(g[0], g[1], 1.2 * M.PXM, 1, cL, 0.7); }
  foco(H[0] + CX, H[1] + CY, 28, dec ? cL : mezcla(cS, cL, 0.5), 0.9, 0.2);
}
function objPintaKPum(f, t, dtR, P3, u) {
  const k = 1 - u, col = f.largo ? objKL() : objKS(), P = P3(f.x, f.y, 0.9), e = Math.min(1, u * 6), g = P3(f.x, f.y, 0), cols = f.cols || f.tr.map(() => ROSA67);
  if (u < 0.22) { const q = 1 - u / 0.22; PIN.mancha(P[0], P[1], 56 * q + 14, 48 * q + 12, f.cp ? K0.ORO : col, q, 1.4); PIN.mancha(P[0], P[1], 20 * q, 18 * q, BLANCO, q, 1.2); }
  f.tr.forEach((a, i) => { const H = P3(f.x + Math.cos(a) * f.L * e, f.y + Math.sin(a) * f.L * e, 0.9), c = cols[i]; haz67(P, H, f.largo && !f.cp ? 4.5 : 5.5, c, k, { fil: 1 }); PIN.mancha(H[0], H[1], 14, 14, c, 0.8 * k, 1.5); if (u > 0.08) { objDisco(H[0], H[1], 6, [0.02, 0.03, 0.11], 0.9 * k, f.y + 0.3); objDisco(H[0], H[1], 4.5, c, k, f.y + 0.31); objDisco(H[0] - 1.2, H[1] - 1.4, 1.8, mezcla(c, BLANCO, 0.7), k, f.y + 0.32); } });
  PIN.anilloVivo(P[0], P[1], 10 + 46 * u, 2.6 * k + 0.6, col, k); PIN.anillo(g[0], g[1], (1 + 2.4 * e) * M.PXM, 2.5, kitF(objW()), 0.6 * k);
  if (f.cp) { PIN.anilloVivo(P[0], P[1], 16 + 70 * u, 2, K0.ORO, k); PIN.anillo(P[0], P[1], 24 + 30 * u, 1.4, K0.ORO, 0.7 * k); }
  foco(P[0] + CX, P[1] + CY, 60, col, 1.6 * k, 0.3 * k);
}
// La lógica es la de kaonDecae de armas_n6.js con las mismas cifras. Cambia el color, el rótulo y la rareza CP (dos piones en vez de tres)
function objKaonDecae(k, hit) {
  const A = a67(), x = clamp(k.x, -LIM.x, LIM.x), y = clamp(k.y, LIM.y0, LIM.y1), an = Math.atan2(k.uy, k.ux), largo = k.largo, col = largo ? objKL() : objKS();
  if (!k.sab) { k.sab = true; SON67.decide(x, y, largo); }
  if (hit && efectoW(hit)) transforma(hit, { x, y });
  for (const m of G.mon) { if (!vivo9(m) || m === hit) continue; if (Math.hypot(m.x - x, m.y - y) < (largo ? 2.6 : 2.2) + R9(m) && TABLA[2][m.t] !== undefined) danaMonstruo(m, 2, largo ? 10 : 13, x, y); }
  const cp = largo && azarV() < OBJ.cpP, ang = largo && !cp ? [-0.55, 0, 0.55] : [-0.38, 0.38], L = largo ? 6 : 5, tr = [];
  for (const da of ang) { const a = an + da + (azar() - 0.5) * 0.1, ux = Math.cos(a), uy = Math.sin(a); tr.push(a); enLinea9(x, y, ux, uy, L, 0.5, (m) => { if (hadron9(m)) pega9(m, 1, largo ? 9 : 12, x, y); }); }
  const cols = ang.length === 3 ? [objPion(1), objPion(0), objPion(-1)] : [objPion(1), objPion(-1)];
  A.fx.push({ k: 'kPum', x, y, tr, L, largo, cp, cols, t0: G.t, dur: 0.8 }); efecto({ k: 'w', x, y, dur: 0.8 });
  golpe67(x, y, { par: largo ? 0.07 : 0.05, tie: largo ? 3.6 : 2.8, col, r: largo ? 64 : 50, grieta: largo, marca: largo ? 1.7 : 1.2 });
  estalla67(x, y, 0.9, largo ? 14 : 10, col, 4, 12, an, largo ? 0.8 : 0.6, 6, 2, 1);
  texto(x, y + 2.5, cp ? 'long kaon, two pions' : largo ? 'long kaon, three pions' : 'short kaon, two pions', col); if (cp) { texto(x, y + 3.9, 'CP violation', K0.ORO); G.parada = Math.max(G.parada, 0.12); tiembla(3); }
  SON67.kaonPum(x, y, largo);
  return false;
}
// La mitad corta que se cae cuando sale la larga
function objPintaCaida(f, t, u) { const p = objP3(f.x, f.y, 0.9 - 0.7 * u), k = 1 - u, c = objKS(); PIN.mancha(p[0] + f.nx * 10 * u, p[1] + f.ny * 10 * u + 14 * u * u, 8 * k + 2, 8 * k + 2, c, 0.8 * k, 1.5); for (let i = 0; i < 4; i++) PIN.punto(p[0] + f.nx * (6 + 12 * u) + Math.cos(i * 1.7) * 10 * u, p[1] + f.ny * 6 + Math.sin(i * 1.7) * 6 * u + 20 * u * u, mezcla(c, BLANCO, 0.4), k, 1.6); }
if (typeof PASO67 !== 'undefined' && PASO67.k0) { const _objPaso = PASO67.k0; PASO67.k0 = (k, dt) => { const antes = k.sab, r = _objPaso(k, dt); if (!antes && k.sab && k.largo) { const sp = Math.hypot(k.ux, k.uy) || 1; OBJ.fx.push({ k: 'caida', x: k.x, y: k.y, nx: -k.uy / sp, ny: k.ux / sp, t0: G.t, dur: 0.45, g: G }); } return r; }; }
if (typeof PINTA67 !== 'undefined') { PINTA67.k0 = objPintaK0; PINTA67.kPum = objPintaKPum; }
if (typeof kaonDecae === 'function') kaonDecae = objKaonDecae;

// ---------- Faraday Cage ----------
// Lo que ya hacía bien (la cúpula que sube, el rayo que baja por la barra y la marca en el suelo) se queda. Se añade la física sin leer.
// Las cargas de cada golpe corren por fuera del metal y se reparten por todo el anillo, y dentro el suelo queda en calma, del color de la técnica.
function objFaraday(c, t, dtR, P3) {
  const ed = t - c.t0, J = G.J, R = (typeof R_FAR !== 'undefined' ? R_FAR : 1.8), D = (typeof DUR_FAR !== 'undefined' ? DUR_FAR : 4.5), k = ed > D ? clamp(1 - (ed - D) / 0.5, 0, 1) : clamp(ed / 0.3, 0, 1), I = kitF(INV_COL(3));
  const g = P3(J.x, J.y, 0.03), golpe = (c.arcos || []).reduce((v, q) => Math.max(v, 1 - (t - q.t) / 0.6), 0);
  PIN.mancha(g[0], g[1], R * M.PXM * 0.82, R * M.PXM * 0.4, I, (0.12 + 0.22 * golpe) * k, 1.2);      // dentro, calma
  for (const q of (c.arcos || [])) { const u = (t - q.t) / 0.6; if (u < 0 || u > 1) continue; const w = 1 - u, e = 1 - Math.pow(1 - u, 2), sg = q.toca ? 1 : -1;
    for (let i = 0; i < 10; i++) { const lado = i % 2 ? 1 : -1, a = q.a + lado * (0.25 + (i >> 1) * 0.62) * e, th = 0.06 + 0.5 * (1 - e) * ((i >> 1) % 2), p = P3(J.x + Math.cos(a) * R * Math.cos(th), J.y + Math.sin(a) * R * Math.cos(th), 2.9 * Math.sin(th)), col = objPion(i % 2 ? sg : -sg);
      const o = J.y + Math.sin(a) * R + 0.4; PIN.mancha(p[0], p[1], 9, 9, col, 0.7 * w, 1.5); objDisco(p[0], p[1], 4.2, [0.02, 0.03, 0.11], 0.9 * w, o); objDisco(p[0], p[1], 3, col, w, o + 0.001); objDisco(p[0] - 1, p[1] - 1, 1.2, mezcla(col, BLANCO, 0.7), w, o + 0.002); } }
}
if (typeof queueMicrotask === 'function') queueMicrotask(() => { try {
  if (typeof TEC11 !== 'undefined' && TEC11.faraday) { const F = TEC11.faraday, _p = F.pinta; F.icono = (q) => q.drawImage(objIconoFaraday(), 0, 0); F.pinta = function (c, t, dtR, P3) { _p.call(this, c, t, dtR, P3); try { objFaraday(c, t, dtR, P3); } catch (e) { if (!OBJ.errF) { OBJ.errF = 1; console.warn('objFaraday', e); } } }; }
  objFichas(); } catch (e) { console.warn('objdebil', e); } });

// ---------- la capa común ----------
if (typeof pintaArmas9 === 'function') { const _objP = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bx, by) { _objP(J, t, dtR, pj, bx, by);
  try { objOrbes(t); OBJ.fx = OBJ.fx.filter(f => f.g === G && t - f.t0 < f.dur + 0.05);
    for (const f of OBJ.fx) { const u = (t - f.t0) / f.dur; if (u < 0 || u > 1) continue; if (f.k === 'cambio') objPintaCambio(f, t, u); else if (f.k === 'nuFin') objPasilloNu(f.s, t, 1 - u, f.s.L); else if (f.k === 'caida') objPintaCaida(f, t, u); } }
  catch (e) { if (!OBJ.err) { OBJ.err = 1; console.warn('objdebil pinta', e); } } }; }

// ===================== 3. las fichas =====================
// Inglés con la voz nueva.
function objFichas() {
  if (typeof INV_LINEA !== 'undefined') INV_LINEA.lanzaW = 'A slow W boson. It swaps what it touches for its partner, a neutron for a proton.';
  if (typeof FIS_SERIE !== 'undefined') FIS_SERIE.lanzaW = 'The weak force. CERN found the W in 1983. It weighs about 86 protons.';
  if (typeof INSTRUMENTOS !== 'undefined' && INSTRUMENTOS.lanzaW) INSTRUMENTOS.lanzaW.n = 'W launcher';
  if (typeof INFO_ARMA !== 'undefined') INFO_ARMA.lanzaW = 'A slow W boson. It does not break things. It swaps each particle for its partner.';
  if (typeof NOMBRE_CORTO !== 'undefined') NOMBRE_CORTO.lanzaW = 'W launcher';
  const O = typeof ARMAS9 !== 'undefined' && ARMAS9.oscilador; if (O) Object.assign(O, {
    ficha: 'A muon neutrino that slips through everything and only hits what you aim at. The floor shows its type on the way. Cyan showers, violet goes through, orange bursts.',
    corto: 'Hits only your target. The floor colour there picks the type.',
    fis: 'Neutrinos change type as they fly. A detector in Japan saw it in 1998 and one in Canada in 2001. Nobel Prize 2015.',
    lic: 'Real neutrinos need hundreds of kilometres to change type. Here it takes 18 metres, and electron type comes up more often.' });
  const K = typeof ARMAS9 !== 'undefined' && ARMAS9.kaonDos; if (K) Object.assign(K, {
    ficha: 'Every shot is a coin toss. The short half bursts close into two pions. The long half flies on with a long tail and breaks into three.',
    corto: 'Short bursts close in two. Long flies far, then three.',
    fis: 'A neutral kaon has two forms, a short lived one and a long lived one. The short one lives 90 trillionths of a second, the long one 570 times longer. In 1964 the long one made two pions, so matter and antimatter are not perfect twins.',
    lic: 'Here the short one lasts a fifth of a second. The long one makes two pions once in fifty. Really it is about three in a thousand.' });
  if (typeof RADIO67 !== 'undefined') RADIO67.kaonDos = ['Varela here. A neutral kaon is two lives in one coat. The short one pops at once. The long one lasts 570 times longer.', 'varela'];
  const F = typeof TEC11 !== 'undefined' && TEC11.faraday; if (F) Object.assign(F, {
    ficha: 'A copper cage closes round you for a few seconds. Electric hits run over the bars into the floor, and charged monsters that touch it get a shock. Gamma rays, muons and neutrons still get in.',
    fis: 'Charge on a closed metal shell runs to the outside, so inside the field cancels. In 1836 Michael Faraday stood inside a cube of wire and foil, about 3.7 metres a side, while sparks hit the outside. His instruments inside measured nothing.',
    lic: 'Which attacks count as electric is a game rule. A real cage stops radio and sparks, not gamma rays.',
    radio: { q: 'souto', l: 'Copper cage. Sparks run round the outside and into the floor. | Inside, nothing. Planes get hit by lightning all the time, same trick.' } });
}
