'use strict';

// Los objetos de las armas, las ultis y las habilidades tienen la misma calidad de dibujo que los entes.
// Objetos de este archivo. Stochastic Cooling (enfriamiento, premio del nivel 1), Penning Trap (penning, premio del nivel 2) y tres técnicas
// de la categoría al azar que caen en la demo, Magnetic Field (campo), Collimator (colimador) y Tunnel (tunel).
// Tres partes, todo aquí. Fuera de este archivo solo hay una línea en dibuja.js.
//   1. Los iconos. Texel a texel en un lienzo de 56, con la mano de los entes. Cada texel lleva su normal y sale en tres tonos y un brillo con
//      la luz arriba a la izquierda, contorno de un texel, borde de luz del color de la técnica (INV_COL) y sombra dura en el suelo.
//      Un solo camino. Se pintan en la casilla de 112 de PIEZAS_IMG, de donde leen la taquilla, el inventario, el selector, el premio,
//      la pausa de piezas, el HUD y la silueta de la demo. Los cuadros de la sala (la trampa, el pickup y el kicker) salen del mismo dibujo.
//   2. Los efectos en partida. Se cambian por su nombre pintaFrio, pintaTrampa, pintaPbar y aniquila9 (armas9.js) y se pinta lo demás desde
//      una envoltura de pintaArmas9. El daño, la cadencia, la recarga y el alcance no cambian. Solo se mueve lo que se ve.
//   3. Las fichas en inglés con la voz nueva, puestas en marcha sobre las tablas de siempre, y una frase de radio
//      la primera vez que se usa cada una.
// Sin ventana (los bots de node) no se envuelve nada, así sus medidas no cambian.

// ===================== 1. el pincel de texeles =====================
const TQO = { lz: {}, ic: {}, celdas: {}, ultimo: null, tun: [], rastro: new Map(), radio: {} };
const TQO_LUZ = (() => { const v = [-0.5, -0.72, 0.55], n = Math.hypot(...v); return v.map(x => x / n); })();
const TQO_NOCHE = '#05081c';      // el oscuro del kit (kitTonos), para el contorno y la sombra del suelo
const tqoCl = (v, a, b) => v < a ? a : v > b ? b : v;
function tqoRGB(h) { if (Array.isArray(h)) return h; h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function tqoMez(a, b, k) { const p = tqoRGB(a), q = tqoRGB(b); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }
const tqoF = (h) => tqoRGB(h).map(v => v / 255);      // en 0..1, para PIN
// Los tonos de un color, como kitTonos del kit. osc, med, cla y bri
function tqoTonos(col) { return [tqoMez(col, TQO_NOCHE, 0.45), tqoRGB(col), tqoMez(col, '#ffffff', 0.32), tqoMez(col, '#ffffff', 0.75)]; }
// El tono de un texel con su normal. Tres tonos y un brillo, sin degradados
function tqoTono(T, nx, ny, nz) { const d = nx * TQO_LUZ[0] + ny * TQO_LUZ[1] + nz * TQO_LUZ[2]; return d < 0.2 ? T[0] : d < 0.62 ? T[1] : d < 0.9 ? T[2] : T[3]; }

// Colores. Fuerzas, cargas y antimateria de BIBLIA, la técnica de INV_COL (K.hielo). Si el kit aún no corrió se usan los mismos valores
function tqoB() { try { if (typeof BIBLIA !== 'undefined') return BIBLIA; } catch (e) { }
  return { carga: { neg: { luz: '#2fb8ff', osc: '#06266e' }, pos: { luz: '#ff9a2a', osc: '#6a2604' }, neu: { luz: '#b4bcd8', osc: '#262c48' } }, aniq: '#ff5ac8', fuerza: { foton: '#ffc45a' } }; }
function tqoK() { try { if (typeof K !== 'undefined' && K.hielo) return K; } catch (e) { } return { hielo: '#e0fbff', azul: '#19b4ff', naranja: '#ff9a1f', amarillo: '#ffd23a' }; }
const tqoTec = () => tqoK().hielo;      // INV_COL(3), el color de la técnica
// Materiales, los mismos en los cinco y en la sala
const TQO_MAT = { acero: '#8c97ab', hierro: '#45506e', cobre: '#d98a3c', wolf: '#727c92', cable: '#2c3350', losa: '#4e5678', hueco: '#121838' };

// El lienzo de texeles. Cada texel guarda su color y si es luz (1 luz con contorno, 2 luz suelta sin contorno)
function tqoLienzo(w, h) { return { w, h, c: new Array(w * h).fill(null), luz: new Uint8Array(w * h), som: new Uint8Array(w * h) }; }
function tqoPon(L, x, y, c, luz) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= L.w || y >= L.h) return; const i = y * L.w + x; L.c[i] = c; L.luz[i] = luz || 0; }
function tqoCaja2(L, x0, y0, x1, y1, f) { for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) f(x, y, x + 0.5, y + 0.5); }
// Una bola con su luz
function tqoEsfera(L, cx, cy, r, col, luz) { const T = tqoTonos(col); tqoCaja2(L, cx - r, cy - r, cx + r, cy + r, (x, y, px, py) => { const dx = (px - cx) / r, dy = (py - cy) / r, q = dx * dx + dy * dy; if (q > 1) return; tqoPon(L, x, y, luz ? (q < 0.3 ? T[3] : q < 0.7 ? T[2] : T[1]) : tqoTono(T, dx, dy, Math.sqrt(1 - q)), luz); }); }
// Un cilindro de pie visto desde arriba en tres cuartos. y0 es el centro de la tapa, y1 el de la base
function tqoCil(L, cx, y0, y1, rx, ry, col, o) { o = o || {}; const T = tqoTonos(col);
  tqoCaja2(L, cx - rx, y0, cx + rx, y1 + ry, (x, y, px, py) => { const u = (px - cx) / rx; if (Math.abs(u) > 1) return; const e = ry * Math.sqrt(1 - u * u); if (py < y0 || py > y1 + e) return; tqoPon(L, x, y, tqoTono(T, u * 0.98, 0.12, Math.sqrt(Math.max(0, 1 - u * u)))); });
  if (o.sinTapa) return;
  tqoCaja2(L, cx - rx, y0 - ry, cx + rx, y0 + ry, (x, y, px, py) => { const u = (px - cx) / rx, v = (py - y0) / ry, q = u * u + v * v; if (q > 1) return; tqoPon(L, x, y, q > 0.62 && v > 0 ? T[3] : o.tapa ? tqoRGB(o.tapa) : T[2]); }); }
// Una caja vista en tres cuartos. Tapa arriba de alto d y cara delante. Luz a la izquierda, sombra a la derecha y abajo
function tqoCaja(L, x, y, w, h, d, col, o) { o = o || {}; const T = tqoTonos(col), xr = x + w - 1, yb = y + h - 1;
  for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) tqoPon(L, x + i, y - d + j, i === 0 || j === 0 ? T[3] : i === w - 1 ? T[1] : T[2]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) tqoPon(L, x + i, y + j, j === 0 ? T[3] : i === 0 ? T[2] : i === w - 1 || j === h - 1 ? T[0] : o.cara ? tqoRGB(o.cara) : T[1]);
  return { xr, yb }; }
// Un aro visto en tres cuartos. R el radio, k lo que se aplasta, r el grueso. mitad 'atras' o 'delante' para que pase por detrás de lo de dentro
function tqoToro(L, cx, cy, R, k, r, col, mitad) { const T = tqoTonos(col);
  tqoCaja2(L, cx - R - r, cy - R * k - r, cx + R + r, cy + R * k + r, (x, y, px, py) => { const X = px - cx, Y = py - cy, a = Math.atan2(Y / k, X), s = Math.sin(a);
    if (mitad === 'atras' && s > 0.05) return; if (mitad === 'delante' && s <= 0.05) return;
    const dx = X - R * Math.cos(a), dy = Y - R * k * s, d = Math.hypot(dx, dy); if (d > r) return; tqoPon(L, x, y, tqoTono(T, dx / r, dy / r, Math.sqrt(Math.max(0, 1 - (d / r) ** 2)))); }); }
// Un tubo por una línea quebrada, con la luz de través
function tqoTubo(L, pts, r, col, luz) { const T = tqoTonos(col); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
  tqoCaja2(L, x0 - r - 1, y0 - r - 1, x1 + r + 1, y1 + r + 1, (x, y, px, py) => { let best = 1e9, s = 0, nx = 0, ny = 1;
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], ex = b[0] - a[0], ey = b[1] - a[1], l2 = ex * ex + ey * ey || 1, t = tqoCl(((px - a[0]) * ex + (py - a[1]) * ey) / l2, 0, 1), qx = a[0] + ex * t, qy = a[1] + ey * t, d = Math.hypot(px - qx, py - qy);
      if (d < best) { best = d; const l = Math.sqrt(l2); nx = -ey / l; ny = ex / l; s = (px - a[0]) * nx + (py - a[1]) * ny; } }
    if (best > r) return; const sv = tqoCl(s / r, -1, 1), n = Math.sqrt(1 - sv * sv); tqoPon(L, x, y, luz ? (Math.abs(sv) < 0.45 ? T[3] : T[2]) : tqoTono(T, nx * sv, ny * sv, n), luz); }); }
// Una raya de un texel
function tqoRaya(L, x0, y0, x1, y1, col, luz) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), c = tqoRGB(col); for (let i = 0; i <= n; i++) tqoPon(L, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, luz); }
function tqoSombraSuelo(L, cx, cy, rx, ry) { tqoCaja2(L, cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => { if (((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1 && x >= 0 && y >= 0 && x < L.w && y < L.h) L.som[y * L.w + x] = 1; }); }
function tqoLz(k, w, h) { if (typeof document === 'undefined') return null; let c = TQO.lz[k]; if (!c) c = TQO.lz[k] = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
const TQO_8 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
// El acabado de los entes. Contorno de un texel, borde de luz arriba a la izquierda del color de la técnica, sombra abajo a la derecha
// y la sombra dura del suelo. o.cel deja solo el cuerpo (para el atlas, que pone su propio contorno). Devuelve el lienzo y la máscara de luz
function tqoAcaba(L, o) { o = o || {}; const W = L.w, H = L.h, c = tqoLz(o.lienzo || 'ic', W, H); if (!c) return null; const q = c.getContext('2d'), im = q.createImageData(W, H), D = im.data;
  const cuerpo = (x, y) => x >= 0 && y >= 0 && x < W && y < H && L.c[y * W + x] && L.luz[y * W + x] !== 2, solido = (x, y) => cuerpo(x, y) && !L.luz[y * W + x];
  const borde = tqoRGB(o.borde || TQO_NOCHE), luz = tqoRGB(o.luz || tqoTec()), som = tqoRGB(TQO_NOCHE), emis = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, j = i * 4;
    if (!L.c[i]) { if (o.cel) continue; let b = false; for (const [ax, ay] of TQO_8) if (cuerpo(x + ax, y + ay)) { b = true; break; }
      if (b) { D[j] = borde[0]; D[j + 1] = borde[1]; D[j + 2] = borde[2]; D[j + 3] = 255; } else if (L.som[i]) { D[j] = som[0]; D[j + 1] = som[1]; D[j + 2] = som[2]; D[j + 3] = 150; } continue; }
    let [r, g, b] = L.c[i];
    if (L.luz[i]) emis[i] = 1;
    else if (!solido(x - 1, y) || !solido(x, y - 1)) { r += (luz[0] - r) * 0.5; g += (luz[1] - g) * 0.5; b += (luz[2] - b) * 0.5; }      // el borde de la luz, arriba a la izquierda
    else if (!solido(x + 1, y) || !solido(x, y + 1)) { r *= 0.74; g *= 0.74; b *= 0.8; }                                                     // y el de la sombra, abajo a la derecha
    D[j] = r; D[j + 1] = g; D[j + 2] = b; D[j + 3] = 255; }
  q.putImageData(im, 0, 0); return { c, emis }; }

// ===================== los cinco iconos y los cuadros de la sala =====================
// Stochastic Cooling. El anillo con el pickup a un lado y el kicker al otro, el cable que corta por dentro y llega antes que el haz,
// y la nube de puntos del haz que se estrecha del pickup al kicker por la mitad de delante del anillo (van der Meer, conferencia Nobel)
function tqoDibujaFrio(L) { const B = tqoB(), Kk = tqoK();
  tqoSombraSuelo(L, 28, 46, 25, 6);
  tqoToro(L, 28, 31, 20, 0.42, 3.6, TQO_MAT.acero, 'atras');
  tqoTubo(L, [[9, 24], [14, 15], [22, 10.5], [34, 10.5], [42, 15], [47, 24]], 1.9, TQO_MAT.cable);      // el atajo de la señal, por encima del anillo
  for (const [x, y, c] of [[16, 15, Kk.azul], [22, 12, Kk.azul], [28, 11, Kk.hielo], [34, 12, Kk.naranja], [40, 15, Kk.naranja]]) tqoEsfera(L, x, y - 0.4, 1.2, c, 1);
  tqoToro(L, 28, 31, 20, 0.42, 3.6, TQO_MAT.acero, 'delante');
  // el haz por la mitad de delante. Ancho y revuelto al salir del pickup, en fila al llegar al kicker
  for (let i = 0; i <= 16; i++) { const u = i / 16, a = Math.PI * (0.98 - 0.96 * u), x = 28 + 20 * Math.cos(a), y = 31 + 20 * 0.42 * Math.sin(a), ab = 3.4 * (1 - u) * (1 - u), s = [0.9, -0.7, 0.2, -1, 0.6, 1, -0.4][i % 7];
    tqoPon(L, x, y + s * ab, i > 11 ? tqoRGB('#ffffff') : tqoRGB(Kk.hielo), 2); if (i % 3 === 0 && u < 0.7) tqoPon(L, x + 1, y - s * ab * 0.8, tqoRGB(Kk.hielo), 2); }
  tqoCaja(L, 3, 25, 10, 10, 3, Kk.azul); for (const y of [27, 31]) tqoRaya(L, 5, y, 10, y, tqoMez(Kk.azul, '#ffffff', 0.6)); tqoRaya(L, 5, 29, 10, 29, tqoMez(Kk.azul, TQO_NOCHE, 0.55));      // el pickup, dos electrodos que miden
  tqoCaja(L, 43, 25, 10, 10, 3, Kk.naranja); for (let i = 0; i < 3; i++) tqoRaya(L, 46 + i * 2, 28, 45 + i * 2, 32, tqoMez(Kk.naranja, '#ffffff', 0.55));      // el kicker, con sus galones de empujar
}
// Penning Trap. Dos tapas de acero y el anillo de en medio abierto como una ventana, dos bobinas de cobre arriba y abajo, y dentro un
// punto rosa de antimateria con su órbita (Dehmelt, Nobel 1989). o.sala deja la ventana vacía para pintar las órbitas en vivo
function tqoDibujaTrampa(L, o) { o = o || {}; const B = tqoB(), dy = o.dy || 0;
  if (!o.sala) tqoSombraSuelo(L, 28, 49 + dy, 17, 5);
  tqoCil(L, 28, 39 + dy, 43 + dy, 15, 4.6, TQO_MAT.cobre);
  for (let i = 0; i < 4; i++) tqoRaya(L, 14 + i * 0.3, 41 + dy + i, 42 - i * 0.3, 41 + dy + i, tqoMez(TQO_MAT.cobre, TQO_NOCHE, 0.35 + 0.1 * (i % 2)));      // las espiras
  tqoCil(L, 28, 33 + dy, 38 + dy, 9.5, 3.6, TQO_MAT.acero);
  tqoCil(L, 28, 21 + dy, 33 + dy, 9.5, 3.6, TQO_MAT.hueco, { sinTapa: true });
  // la ventana del anillo de en medio. Dentro, el antiprotón en su órbita
  tqoCaja2(L, 20, 23 + dy, 36, 32 + dy, (x, y, px, py) => { const u = (px - 28) / 8, v = (py - 27.5 - dy) / 4.6; if (u * u + v * v <= 1) tqoPon(L, x, y, tqoMez(TQO_MAT.hueco, '#2a1840', 0.5 + 0.5 * (1 - u * u - v * v))); });
  if (!o.sala) { for (let i = 0; i < 22; i++) { const a = i / 22 * Math.PI * 2, x = 28 + Math.cos(a) * 6, y = 27.5 + dy + Math.sin(a) * 2.4; if (i % 2 === 0) tqoPon(L, x, y, tqoMez(B.aniq, '#ffffff', 0.45), 2); }
    tqoEsfera(L, 30.5, 27 + dy, 2.3, B.aniq, 1); tqoPon(L, 24, 28 + dy, tqoRGB(B.aniq), 2); }
  tqoCil(L, 28, 15 + dy, 21 + dy, 9.5, 3.6, TQO_MAT.acero, { sinTapa: false });
  tqoCil(L, 28, 11 + dy, 16 + dy, 15, 4.6, TQO_MAT.cobre);
  for (let i = 0; i < 4; i++) tqoRaya(L, 14 + i * 0.3, 13 + dy + i, 42 - i * 0.3, 13 + dy + i, tqoMez(TQO_MAT.cobre, TQO_NOCHE, 0.35 + 0.1 * (i % 2)));
  tqoCil(L, 28, 8 + dy, 10 + dy, 5, 2, TQO_MAT.acero);      // la toma de la tapa de arriba
}
// Magnetic Field. Un dipolo en C de hierro con sus dos bobinas de cobre. Entre los polos, dos trazas que nacen de un vértice y giran
// cada una a su lado, la positiva naranja y la negativa azul (BIBLIA.carga). La fuerza de Lorentz sin leer
function tqoDibujaCampo(L) { const B = tqoB(), pos = B.carga.pos.luz, neg = B.carga.neg.luz;
  tqoSombraSuelo(L, 26, 50, 23, 5);
  tqoCaja(L, 3, 8, 9, 40, 3, TQO_MAT.hierro);      // el lomo de la C
  tqoCaja(L, 3, 6, 30, 8, 3, TQO_MAT.hierro); tqoCaja(L, 3, 41, 30, 7, 3, TQO_MAT.hierro);
  tqoCaja(L, 22, 14, 11, 3, 0, TQO_MAT.acero); tqoCaja(L, 22, 38, 11, 3, 3, TQO_MAT.acero);      // las caras de los polos
  for (const [y0, h0] of [[3, 13], [38, 12]]) { tqoCaja(L, 12, y0, 10, h0, 3, TQO_MAT.cobre); for (let j = 2; j < h0 - 1; j += 2) tqoRaya(L, 13, y0 + j, 20, y0 + j, tqoMez(TQO_MAT.cobre, TQO_NOCHE, 0.4)); }      // las bobinas, con sus espiras
  // las trazas, en el plano de en medio. Las dos salen del mismo vértice y se enroscan al revés
  const espiral = (sg) => { const p = []; let a = sg > 0 ? -Math.PI / 2 : Math.PI / 2, r = 8.5; const cx = 40, cy = 28 + sg * 8.5 * 0.7; for (let i = 0; i < 40; i++) { p.push([cx + Math.cos(a) * r * 1.3, cy + Math.sin(a) * r * 0.7]); a += sg * 0.27; r *= 0.955; } return p; };
  tqoTubo(L, espiral(1), 1.05, pos, 1); tqoTubo(L, espiral(-1), 1.05, neg, 1);
  tqoTubo(L, [[13, 28], [40, 28]], 0.7, tqoK().hielo, 1); tqoEsfera(L, 40, 28, 1.7, '#ffffff', 1);      // lo que entra y el vértice
}
// Collimator. Dos mordazas de wolframio con un hueco estrecho. El halo ancho llega por la izquierda, choca con las caras y salta en chispas,
// y por la derecha sale solo el núcleo fino del haz
function tqoDibujaColimador(L) { const Kk = tqoK(), h = Kk.hielo;
  tqoSombraSuelo(L, 28, 49, 24, 5);
  for (let i = 0; i < 18; i++) { const x = 1 + i * 1.2, a = [3.6, -4.2, 2.1, -1.4, 4.6, -3, 0.8, -4.8, 3][i % 9]; tqoPon(L, x, 29.5 + a, tqoRGB(h), 2); }      // el halo
  tqoTubo(L, [[0, 29.5], [22, 29.5]], 1.6, h, 1);
  tqoCil(L, 28, 3, 9, 2.5, 1.2, TQO_MAT.acero); tqoCil(L, 28, 44, 50, 2.5, 1.2, TQO_MAT.acero);      // los ejes que acercan las mordazas
  tqoCaja(L, 19, 13, 18, 13, 4, TQO_MAT.wolf, { cara: tqoMez(TQO_MAT.wolf, '#ffffff', 0.08) });
  tqoCaja(L, 19, 36, 18, 10, 4, TQO_MAT.wolf);
  for (let i = 0; i < 18; i++) { tqoPon(L, 19 + i, 25, tqoMez(h, '#ffffff', 0.4), 1); tqoPon(L, 19 + i, 33, tqoMez(h, '#ffffff', 0.2), 1); }      // los cantos de dentro, encendidos
  for (const [x, y] of [[18, 23], [17, 25], [19, 35], [17, 36], [16, 22]]) tqoPon(L, x, y, tqoRGB(tqoK().amarillo), 2);      // el halo que choca
  tqoTubo(L, [[37, 29.5], [55, 29.5]], 0.75, '#ffffff', 1);
}
// Tunnel. Una losa que no se puede saltar. La onda llega grande por la izquierda, se apaga dentro de la losa como una exponencial
// y sale pequeña por la derecha, con la misma longitud de onda
function tqoDibujaTunel(L) { const h = tqoTec(), cian = tqoK().azul;
  tqoSombraSuelo(L, 30, 49, 15, 4.5);
  const onda = (x0, x1, A, f0) => { const p = []; for (let x = x0; x <= x1; x += 0.5) p.push([x, 30 + A(x) * Math.sin(x * 0.42 + 1.2)]); return p; };
  tqoTubo(L, onda(1, 23.5, () => 7), 1.05, h, 1);
  tqoCaja(L, 23, 9, 12, 38, 4, TQO_MAT.losa, { cara: tqoMez(TQO_MAT.losa, '#9a8cff', 0.12) });
  const kap = 0.17; tqoTubo(L, onda(24, 34.5, (x) => 7 * Math.exp(-kap * (x - 23.5))), 1.0, tqoMez(cian, '#ffffff', 0.25), 1);      // dentro se apaga
  const A1 = 7 * Math.exp(-kap * 11); tqoTubo(L, onda(35, 55, () => Math.max(1.4, A1)), 0.95, h, 1);
}
// Los cuadros de la sala. El pickup y el kicker son un poste con su caja arriba
function tqoDibujaPoste(L, col) { tqoCil(L, 9, 14, 30, 2.2, 1.2, TQO_MAT.acero); tqoCil(L, 9, 30, 31, 5, 2, TQO_MAT.hierro);
  tqoCaja(L, 2, 6, 14, 9, 3, col); tqoPon(L, 6, 9, tqoRGB('#ffffff'), 1); tqoPon(L, 11, 9, tqoRGB('#ffffff'), 1); }
const TQO_ICONOS = { enfriamiento: tqoDibujaFrio, penning: tqoDibujaTrampa, campo: tqoDibujaCampo, colimador: tqoDibujaColimador, tunel: tqoDibujaTunel };
// El icono acabado de 56. Se guarda la primera vez
function tqoIcono(id) { if (TQO.ic[id]) return TQO.ic[id]; const L = tqoLienzo(56, 56); TQO_ICONOS[id](L); const r = tqoAcaba(L, { lienzo: 'ic_' + id }); if (!r) return null; return (TQO.ic[id] = r.c); }
// Lo que va al atlas. Cuerpo sin contorno ni sombra, la máscara de luz y el pie
const TQO_CUADROS = {
  tq_trampa: () => { const L = tqoLienzo(56, 56); tqoDibujaTrampa(L, { sala: true }); return { L, pie: 48 }; },
  tq_pickup: () => { const L = tqoLienzo(18, 36); tqoDibujaPoste(L, tqoK().azul); return { L, pie: 33 }; },
  tq_kicker: () => { const L = tqoLienzo(18, 36); tqoDibujaPoste(L, tqoK().naranja); for (let i = 0; i < 3; i++) tqoRaya(L, 5 + i * 3, 10, 4 + i * 3, 13, tqoMez(tqoK().naranja, '#ffffff', 0.55)); return { L, pie: 33 }; },
};
// Para el horneado (juego/tq_hornea.mjs). Devuelve cada cuadro en PNG con su máscara de luz y su pie
function tqoHornea() { const out = {}; for (const k in TQO_CUADROS) { const { L, pie } = TQO_CUADROS[k](), r = tqoAcaba(L, { cel: true, lienzo: 'h_' + k }), e = tqoLz('he_' + k, L.w, L.h), q = e.getContext('2d'), im = q.createImageData(L.w, L.h);
  for (let i = 0; i < L.w * L.h; i++) { const v = r.emis[i] ? 255 : 0; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; } q.putImageData(im, 0, 0);
  out[k] = { cel: r.c.toDataURL('image/png'), emis: e.toDataURL('image/png'), w: L.w, h: L.h, pie }; } return out; }

// Las casillas de PIEZAS_IMG. Las dos técnicas de ARMAS9 se dibujan desde DIBUJO9 al extender la tira. Las tres de la categoría al azar
// vienen del dibujo de Blender (tcam, tcol, ttun) y se repintan cada vez que PIEZAS_IMG cambia de lienzo
const TQO_PZ = { campo: 'tcam', colimador: 'tcol', tunel: 'ttun' };
if (typeof DIBUJO9 !== 'undefined') { DIBUJO9.enfriamiento = (q) => { const c = tqoIcono('enfriamiento'); if (c) q.drawImage(c, 0, 0); }; DIBUJO9.penning = (q) => { const c = tqoIcono('penning'); if (c) q.drawImage(c, 0, 0); }; }
function tqoCeldas() {
  if (typeof PIEZAS_IMG === 'undefined' || !PIEZAS_IMG || typeof PIEZAS_IMG.getContext !== 'function' || PIEZAS_IMG === TQO.ultimo || typeof PIEZA_ORDEN === 'undefined') return;
  const g = PIEZAS_IMG.getContext('2d'); g.imageSmoothingEnabled = false;
  for (const id in TQO_PZ) { const ix = PIEZA_ORDEN.indexOf(TQO_PZ[id]); if (ix < 0) continue; const c = tqoIcono(id); if (!c) continue; g.clearRect(ix * 112, 0, 112, 112); g.drawImage(c, 0, 0, 56, 56, ix * 112, 0, 112, 112); }
  TQO.ultimo = PIEZAS_IMG; try { for (const k in H_OBJ_C) delete H_OBJ_C[k]; } catch (e) { } }
if (typeof window !== 'undefined') setInterval(tqoCeldas, 250);
// Una hoja con los cinco iconos a 112, 56 y 34 y en silueta, para las capturas (juego/tq_hoja.mjs)
function tqoHojaIconos(fondo) { const ids = Object.keys(TQO_ICONOS), c = document.createElement('canvas'); c.width = 20 + ids.length * 250; c.height = 330; const q = c.getContext('2d'); q.fillStyle = fondo || '#0a1238'; q.fillRect(0, 0, c.width, c.height); q.imageSmoothingEnabled = false;
  ids.forEach((id, i) => { const ic = tqoIcono(id), x = 20 + i * 250; q.drawImage(ic, x, 10, 112, 112); q.drawImage(ic, x + 125, 10, 56, 56); q.imageSmoothingEnabled = true; q.drawImage(ic, x + 125, 80, 34, 34); q.imageSmoothingEnabled = false;
    const s = document.createElement('canvas'); s.width = s.height = 56; const sq = s.getContext('2d'); sq.drawImage(ic, 0, 0); sq.globalCompositeOperation = 'source-in'; sq.fillStyle = '#3d4b8c'; sq.fillRect(0, 0, 56, 56);
    q.drawImage(s, x, 140, 112, 112); q.imageSmoothingEnabled = true; q.drawImage(s, x + 125, 140, 34, 34); q.imageSmoothingEnabled = false; q.fillStyle = '#fff'; q.font = '16px sans-serif'; q.fillText(id, x, 290); });
  return c.toDataURL('image/png'); }

// ===================== 2. los efectos en partida =====================
// Un cuadro del atlas en la sala, ordenado con los personajes por su pie. Si el cuadro aún no está, devuelve false y se pinta lo de antes
function tqoSprite(f, x, y, z, o) { o = o || {}; if (typeof M === 'undefined' || !M.frames || !M.frames[f]) return false; const p = pies(x, y, z || 0), g = pies(x, y, 0), e = o.e || 1;
  PIN.sprites.push({ f, x: p[0] - CX, y: p[1] - CY, ex: e, ey: e, alfa: o.alfa === undefined ? 1 : o.alfa, tinte: o.tinte || null, amb: AMB_S, luces: luces(p[0], p[1], o.alto || 30), calor: calor(p[0], p[1]), orden: g[1] + (o.orden || 0) }); return true; }
// Un arco del suelo en elipse, de a0 a a1 (vueltas), para los relojes de carga
function tqoArco(cx, cy, R, a0, a1, w, col, al) { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * 40)), SE = M.SE; let px = null, py = null;
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * 6.2832 - Math.PI / 2, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * SE; if (px !== null) PIN.linea(px, py, x, y, w, col, al, 1.6); px = x; py = y; } }
const tqoCarga = (m) => { let q = 0; try { const F = typeof enteDe === 'function' ? enteDe(m.t, m.anti) : null; q = F && typeof kitCargaNum === 'function' ? kitCargaNum(F) : 0; } catch (e) { } if (!q) q = m.t === 'chispa' || m.t === 'muon' ? (m.anti ? 1 : -1) : (m.anti ? -1 : 1); return q; };
const tqoCol = (q) => tqoF(q < 0 ? tqoB().carga.neg.luz : tqoB().carga.pos.luz);

// ----- Stochastic Cooling. El pickup y el kicker son cuadros de la sala con su nombre. Tres pasadas que se cuentan con tres marcas
// en el kicker. La señal corre por el cable y llega antes que el haz.
function tqoPintaFrio(c, t, P3) {
  const ed = t - c.t0, k = ed < 1.7 ? 1 : tqoCl(1 - (ed - 1.7) / 0.4, 0, 1), up = tqoCl(ed / 0.2, 0, 1), nx = -c.uy, ny = c.ux, Kk = tqoK(), cian = tqoF(Kk.azul), nar = tqoF(Kk.naranja);
  const poste = (x, y, f, col, nombre, ix) => { const g = P3(x, y, 0); PIN.sombra(g[0], g[1], 12, 5, 0.45 * k); const z = 1.4 * (1 - up);
    if (!tqoSprite(f, x, y, z, { alfa: k, alto: 34, e: 1.35 })) { const h = P3(x, y, 1.6); PIN.linea(g[0], g[1], h[0], h[1], 6, col, 0.6 * k, 1); }
    if (up >= 1 && ed < 0.4) PIN.anillo(g[0], g[1], 6 + 30 * (ed - 0.2), 1.5, col, 1 - (ed - 0.2) / 0.2);
    const h = P3(x, y, 2.3); foco(h[0] + CX, h[1] + CY, 16, col, 0.7 * k, 0.25);
    if (k > 0.3 && ed > 0.15 && typeof TXT_MUNDO !== 'undefined') { const q = P3(x, y, 2.75); TXT_MUNDO.push({ s: nombre, x: q[0], y: q[1] - 8, al: k, col: ix ? Kk.naranja : Kk.azul, tam: 12, placa: true }); } };
  poste(c.sx, c.sy, 'tq_pickup', cian, 'PICKUP', 0); poste(c.kx, c.ky, 'tq_kicker', nar, 'KICKER', 1);
  // el cable, por encima, de caja a caja. La señal corre por él en cada pasada
  const ca = P3(c.sx, c.sy, 2.2), cb = P3(c.kx, c.ky, 2.2), cm = [(ca[0] + cb[0]) / 2, Math.min(ca[1], cb[1]) - 14], cab = (u) => { const v = 1 - u; return [v * v * ca[0] + 2 * v * u * cm[0] + u * u * cb[0], v * v * ca[1] + 2 * v * u * cm[1] + u * u * cb[1]]; };
  if (up >= 1) { let p0 = cab(0); for (let i = 1; i <= 14; i++) { const p1 = cab(i / 14); PIN.linea(p0[0], p0[1], p1[0], p1[1], 3, [0.2, 0.24, 0.38], 0.9 * k, 1); PIN.linea(p0[0], p0[1] - 1, p1[0], p1[1] - 1, 1, [0.55, 0.62, 0.8], 0.6 * k, 1); p0 = p1; } }
  for (let i = 0; i < c.pas; i++) { const ep = ed - PASADAS9[i]; if (ep < 0 || ep > 0.35) continue; const u = ep / 0.12;
    if (u < 1) { const p = cab(u), cc = mezcla(cian, nar, u); PIN.mancha(p[0], p[1], 9, 9, cc, 1, 1.5); PIN.mancha(p[0], p[1], 3, 3, BLANCO, 1, 1.2); foco(p[0] + CX, p[1] + CY, 14, cc, 1, 0.2); }      // la señal llega antes que el haz
    const ch = tqoCl(ep / 0.3, 0, 1);      // la ola de galones del kicker barre hacia atrás
    for (let q = 0; q < 8; q++) { const s = 22 - (22 + 2) * ch + q * 0.6 - 3, a = P3(c.x + c.ux * s - nx * 4, c.y + c.uy * s - ny * 4, 0.4), b = P3(c.x + c.ux * (s - 0.8), c.y + c.uy * (s - 0.8), 0.4), d2 = P3(c.x + c.ux * s + nx * 4, c.y + c.uy * s + ny * 4, 0.4); if (s < 0 || s > 22) continue; fxBanda(a[0], a[1], b[0], b[1], 3, NARANJA, 0.6 * (1 - ch)); fxBanda(d2[0], d2[1], b[0], b[1], 3, NARANJA, 0.6 * (1 - ch)); }
    if (ep < 0.2) for (const id of c.ids) { const m = G.mon.find(q => q.id === id); if (!m) continue; const la = (m.x - c.x) * nx + (m.y - c.y) * ny, p = P3(m.x, m.y, 0.6), e = P3(m.x - nx * la, m.y - ny * la, 0.6); fxRelleno(p[0], p[1], e[0], e[1], 3.2, CIAN, 0.75 * (1 - ep / 0.2), 0); } }
  // las tres marcas de las pasadas sobre el kicker. Se encienden de una en una
  { const h = P3(c.kx, c.ky, 3.2); for (let i = 0; i < 3; i++) { const x = h[0] + (i - 1) * 11, on = c.pas > i, fl = on ? tqoCl(1 - (ed - PASADAS9[i]) / 0.3, 0, 1) : 0; PIN.mancha(x, h[1], 4.5 + 4 * fl, 4.5 + 4 * fl, on ? nar : [0.3, 0.34, 0.5], (on ? 1 : 0.7) * k, 1.4); PIN.mancha(x, h[1], 1.6, 1.6, on ? BLANCO : [0.5, 0.55, 0.7], k, 1.1); } }
  // la anchura del haz, que se cierra pasada a pasada
  const w = 8.5 * Math.pow(0.42, c.pas) + 0.5, a0 = P3(c.x, c.y, 0.1), a1 = P3(c.x + c.ux * 22, c.y + c.uy * 22, 0.1);
  for (const sg of [-1, 1]) { const p0 = P3(c.x + nx * w * sg, c.y + ny * w * sg, 0.1), p1 = P3(c.x + c.ux * 22 + nx * w * sg, c.y + c.uy * 22 + ny * w * sg, 0.1); fxRelleno(p0[0], p0[1], p1[0], p1[1], 3.6, HIELO9, 0.5 * k * up, 0); }
  { const wp = Math.max(2, w * M.PXM * 0.85); fxRelleno(a0[0], a0[1], a1[0], a1[1], wp, [0.55, 0.8, 1], (0.3 + 0.12 * c.pas) * k * up, 30); }
  if (c.pas === 3) { const u = tqoCl((ed - PASADAS9[2]) / 0.25, 0, 1); fxRelleno(a0[0], a0[1], a1[0], a1[1], 3.2 + 6 * (1 - u), [0.85, 0.95, 1], (0.7 + 0.3 * (1 - u)) * k, 0); }      // la fila, una raya clara
}

// ----- Penning Trap. La trampa es un cuadro grande de la sala. Encima, una burbuja de aumento con los antiprotones en sus órbitas
// (un círculo lento y otro rápido, como de verdad en una trampa de Penning) y en el suelo un reloj rosa que se llena en dos segundos.
// Al abrirse salen cuatro estelas rosas que buscan nucleones. Cada toque es una aniquilación con piones de las dos cargas y un π⁰ que da
// dos fotones espalda con espalda. El canal 2π⁺ 2π⁻ π⁰ es uno de los que más salen en reposo (una vez de cada cinco)
const TQO_PEN = { e: 1.05, ventana: 20.5 * 1.05 / 17.09 };      // la ventana cae 20,5 texeles sobre el pie del cuadro
function tqoPintaTrampa(c, t, P3) {
  const ed = t - c.t0, cae = tqoCl(ed / 0.25, 0, 1), z = 2.4 * (1 - cae * cae), k = ed < 2.1 ? 1 : tqoCl(1 - (ed - 2.1) / 0.4, 0, 1), g = P3(c.x, c.y, 0), lleno = tqoCl(ed / 2, 0, 1), rosa = tqoF(tqoB().aniq), n = Math.min(N_PBAR, Math.floor(lleno * N_PBAR + 0.999));
  PIN.sombra(g[0], g[1], 20, 7, 0.45 * k); if (cae >= 1 && ed < 0.45) PIN.anillo(g[0], g[1], 10 + 50 * (ed - 0.25), 2, HIELO9, 1 - (ed - 0.25) / 0.2);
  // el reloj del suelo. Se ve de lejos cuánto le falta
  const R = 1.9 * M.PXM, avisa = !c.suelta && ed > 1.5 ? 0.5 + 0.5 * Math.sin(t * 30) : 0;
  if (!c.suelta && cae >= 1) { PIN.anillo(g[0], g[1], R, 1.5, [0.5, 0.55, 0.8], 0.5 * k, true); tqoArco(g[0], g[1], R, 0, lleno, 5, rosa, 1); tqoArco(g[0], g[1], R, 0, lleno, 1.5, ROSA_P, 1); if (avisa) PIN.anillo(g[0], g[1], R + 4, 2, rosa, avisa); }
  const dib = tqoSprite('tq_trampa', c.x, c.y, z, { e: TQO_PEN.e, alfa: k, alto: 40, tinte: c.suelta ? [1, 0.75, 0.95, 0.4 * k] : null });
  if (!dib) { const b = P3(c.x, c.y, z), tp = P3(c.x, c.y, z + 1.5); PIN.linea(b[0], b[1], tp[0], tp[1], 16, [0.35, 0.5, 0.7], 0.5 * k, 1); }
  // la ventana del anillo, encendida por dentro
  const W = P3(c.x, c.y, z + TQO_PEN.ventana); if (!c.suelta) { PIN.mancha(W[0], W[1], 9, 5, rosa, (0.35 + 0.5 * lleno) * k, 1.4);
    for (let i = 0; i < n; i++) { const a = t * 2.2 + i * 1.571, b2 = t * 17 + i * 2.1; PIN.punto(W[0] + Math.cos(a) * 4.5 + Math.cos(b2) * 1.2, W[1] + Math.sin(a) * 2 + Math.sin(b2) * 0.8, ROSA_P, k, 1.5); } }
  foco(W[0] + CX, W[1] + CY, 18 + 14 * lleno, rosa, (0.5 + 0.9 * lleno + avisa) * k, 0.3);
  if (SUENA && azarV() < 0.25 && k > 0.5) G.part.push({ x: W[0] + CX + entV(-10, 10), y: W[1] + CY - entV(0, 22), vx: entV(-6, 6), vy: entV(5, 20), g: 20, v: 0.6, t: 0, c0: BLANCO, c1: HIELO9, tam: 1 });      // escarcha, que está fría
  if (!c.suelta && ed > 0.25) { const L = P3(c.x, c.y, z + 4.4), RB = 30;      // la burbuja de aumento
    PIN.linea(W[0], W[1] - 8, L[0], L[1] + RB, 1.5, rosa, 0.6, 1.5); PIN.disco(L[0], L[1], RB, [0.05, 0.04, 0.12], 0.82); PIN.anillo(L[0], L[1], RB, 2, rosa, 0.9 + 0.1 * avisa); PIN.anillo(L[0], L[1], RB - 4, 1, [0.5, 0.55, 0.8], 0.35);
    for (let i = 0; i < n; i++) { const tr = (s) => { const w1 = s * 1.4 + i * 1.571, w2 = s * 12 + i * 1.7; return [L[0] + Math.cos(w1) * 14 + Math.cos(w2) * 5, L[1] + (Math.sin(w1) * 14 + Math.sin(w2) * 5) * 0.62]; };
      let a = tr(t - 0.3); for (let j = 1; j <= 10; j++) { const b2 = tr(t - 0.3 + j * 0.03); PIN.linea(a[0], a[1], b2[0], b2[1], 1.4, rosa, 0.15 + 0.07 * j, 1.4); a = b2; }      // su rastro en la órbita
      PIN.mancha(a[0], a[1], 4.5, 4.5, rosa, 1, 1.3); PIN.punto(a[0], a[1], BLANCO, 1, 1.5); }
    if (typeof TXT_MUNDO !== 'undefined') TXT_MUNDO.push({ s: n + ' / ' + N_PBAR + ' p̄', x: L[0], y: L[1] - RB - 16, al: 1, col: tqoB().aniq, tam: 14, placa: true }); foco(L[0] + CX, L[1] + CY, 26, rosa, 0.6 + 0.6 * lleno, 0.15); }
  if (c.suelta && ed < 2.4) { const u = (ed - 2) / 0.4; PIN.anillo(W[0], W[1], 6 + 60 * u, 3, rosa, 1 - u); PIN.mancha(W[0], W[1], 30 * (1 - u), 30 * (1 - u), BLANCO, 1 - u, 1.6); }      // se abre
}
function tqoPintaPbar(p, t, P3) { const rosa = tqoF(tqoB().aniq), neg = tqoCol(-1); let a = null;
  for (let i = 0; i < p.cam.length; i++) { const b = P3(p.cam[i][0], p.cam[i][1], 0.9); if (a) { const w = i / p.cam.length; fxBanda(a[0], a[1], b[0], b[1], 1.5 + 4 * w, rosa, 0.85 * w); PIN.linea(a[0], a[1], b[0], b[1], 1 + w, ROSA_P, w, 1.6); } a = b; }
  const H = P3(p.x, p.y, 0.9); PIN.mancha(H[0], H[1], 13, 13, rosa, 1, 1.5); PIN.mancha(H[0], H[1], 4, 4, BLANCO, 1, 1.2); PIN.anillo(H[0], H[1], 6 + Math.sin(t * 25 + p.x), 1.4, neg, 0.85);      // el antiprotón. Carga negativa, aro azul
  foco(H[0] + CX, H[1] + CY, 18, rosa, 0.8, 0.3); }
// La aniquilación. Mismo daño, mismas cuatro líneas y mismo azar que antes. Cambia lo que se ve
function tqoAniquila(x, y, an) {
  const A = a9(), pos = tqoCol(1), neg = tqoCol(-1); SON9.aniq(x, y); tiembla(2); efecto({ k: 'aniq', x, y, z: 0.9, dur: 0.4, r: 1.1 }); efecto({ k: 'luz', x, y, z: 0.9, dur: 0.25, col: ROSA_P, r: 40, fz: 2.4, lf: 0.8 });
  for (let i = 0; i < 4; i++) { const a = an + (i - 1.5) * 0.7 + (azarV() - 0.5) * 0.3, ux = Math.cos(a), uy = Math.sin(a); A.fx.push({ k: 'traza', x0: x, y0: y, x1: x + ux * 3.2, y1: y + uy * 3.2, col: i % 2 ? neg : pos, w: 2.2, t0: G.t, dur: 0.45 });
    enLinea9(x, y, ux, uy, 3.2, 0.4, (m) => { if (hadron9(m)) pega9(m, 1, 8, x, y); }); }      // los piones de la aniquilación, dos π⁺ y dos π⁻
  const g = Math.random() * 6.2832; for (const sg of [-1, 1]) A.fx.push({ k: 'traza', x0: x, y0: y, x1: x + Math.cos(g) * 2.4 * sg, y1: y + Math.sin(g) * 2.4 * sg, col: AMAR, w: 1.2, t0: G.t, dur: 0.3 });      // el π⁰, dos fotones espalda con espalda. Solo se ven
}

// ----- Magnetic Field. Sin cruces en el suelo. Lo que tiene carga deja su traza curva, como en una cámara de burbujas, del color de su
// carga, y se ve cómo las de signo contrario giran al revés. A tus pies, el reloj de los seis segundos
const TQO_GIRA = { pion: 1, proton: 1, delta: 1, deltaq: 1 };
function tqoCampoPinta(J, t, P3) {
  const vivo = t < G.campo, fin = vivo ? 0 : tqoCl(1 - (t - G.campo) / 0.8, 0, 1); if (!vivo && !TQO.rastro.size) return;
  const k = vivo ? Math.min(1, (G.campo - t) / 0.6, (t - J.tTec) / 0.3) : fin, dur = (TECNICAS.campo && TECNICAS.campo.dur) || 6;
  if (vivo) { const g = P3(J.x, J.y, 0), R = 1.3 * M.PXM, h = tqoF(tqoTec()); PIN.anillo(g[0], g[1], R, 1.2, h, 0.35 * k, true); tqoArco(g[0], g[1], R, 0, (G.campo - t) / dur, 2.5, CIAN, 0.8 * k); }
  for (const [id, r] of TQO.rastro) { if (r.p.length < 2) continue; const col = tqoCol(r.q), n = r.p.length; let a = null;
    for (let i = 0; i < n; i++) { const q = r.p[i], b = P3(q[0], q[1], 0.25), w = i / n; if (a) { PIN.linea(a[0], a[1], b[0], b[1], 2.4, col, (0.25 + 0.75 * w) * k, 2.2); } if (i % 3 === 0) PIN.punto(b[0], b[1], mezcla(col, BLANCO, 0.5), 0.8 * k * w, 2); a = b; } }
}
// Las trazas se apuntan en el paso de la partida, no al pintar, para que salgan igual a cualquier ritmo de cuadros
function tqoCampoPaso() { const t = G.t, vivo = t < G.campo; if (!vivo) { if (TQO.rastro.size && t - G.campo > 0.8) TQO.rastro.clear(); return; }
  for (const m of G.mon) { if (m.muerto || m.est === 'nace' || !(GIRO[m.t] || TQO_GIRA[m.t])) continue;
    let r = TQO.rastro.get(m.id); if (!r) { r = { p: [], q: tqoCarga(m), tt: -9 }; TQO.rastro.set(m.id, r); }
    if (t - r.tt >= 0.05) { r.tt = t; r.p.push([m.x, m.y, m.z || 0]); if (r.p.length > 48) r.p.shift(); } }
  if (TQO.rastro.size > 40) for (const id of [...TQO.rastro.keys()]) if (!G.mon.some(m => m.id === id && !m.muerto)) TQO.rastro.delete(id); }

// ----- Tunnel. Del sitio de salida al de llegada se levanta una losa. La onda llega grande, se apaga dentro de la losa como una
// exponencial y sale pequeña al otro lado, con la misma longitud de onda. Donde estabas queda tu figura fría un momento
const TQO_TUN = { dur: 0.75, alto: 2.1, ancho: 1.7, A0: 0.42, lam: 1.1 };
function tqoTunelPinta(t, P3) {
  TQO.tun = TQO.tun.filter(g => t - g.t0 < TQO_TUN.dur && t >= g.t0 - 0.05);
  for (const g of TQO.tun) { const e = t - g.t0, dx = g.x1 - g.x0, dy = g.y1 - g.y0, L = Math.hypot(dx, dy) || 1e-3, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, k = tqoCl(e / 0.06, 0, 1) * (e < 0.5 ? 1 : tqoCl(1 - (e - 0.5) / 0.25, 0, 1));
    const h = tqoF(tqoTec()), cian = tqoF(tqoK().azul), losa = tqoF(TQO_MAT.losa), wb = Math.min(1.3, L * 0.22), sm = L / 2, s0 = sm - wb / 2, s1 = sm + wb / 2;
    // la figura fría donde estabas
    if (g.f && e < 0.4) tqoSprite(g.f, g.x0, g.y0, 0, { alfa: 0.55 * (1 - e / 0.4), tinte: [0.55, 0.95, 1, 0.75], alto: 44 });
    if (L > 1.6) {      // la losa, de pie en el suelo, cruzada en el camino
      const cx = g.x0 + ux * sm, cy = g.y0 + uy * sm, hw = TQO_TUN.ancho / 2, esq = [];
      for (const sd of [-1, 1]) for (const sn of [-1, 1]) esq.push([cx + ux * sd * wb / 2 + nx * sn * hw, cy + uy * sd * wb / 2 + ny * sn * hw]);
      for (let i = 0; i <= 6; i++) for (let j = 0; j <= 16; j++) { const sd = -1 + i / 3, sn = -1 + j / 8, x = cx + ux * sd * wb / 2 + nx * sn * hw, y = cy + uy * sd * wb / 2 + ny * sn * hw, a = P3(x, y, 0), b = P3(x, y, TQO_TUN.alto); PIN.linea(a[0], a[1], b[0], b[1], 3, mezcla(losa, h, 0.35), 0.13 * k, 1); }      // el bloque entero, se vea por donde se vea
      for (const q of esq) { const a = P3(q[0], q[1], 0), b = P3(q[0], q[1], TQO_TUN.alto); PIN.linea(a[0], a[1], b[0], b[1], 1.5, h, 0.7 * k, 1.5); }
      for (const [i, j] of [[0, 1], [2, 3], [0, 2], [1, 3]]) { const a = P3(esq[i][0], esq[i][1], TQO_TUN.alto), b = P3(esq[j][0], esq[j][1], TQO_TUN.alto); PIN.linea(a[0], a[1], b[0], b[1], 1.5, h, 0.7 * k, 1.5); const c2 = P3(esq[i][0], esq[i][1], 0), d2 = P3(esq[j][0], esq[j][1], 0); PIN.linea(c2[0], c2[1], d2[0], d2[1], 1.5, h, 0.4 * k, 1.5); }
      PIN.sombraR && (() => { const s = P3(cx, cy, 0), s2 = P3(cx + nx, cy + ny, 0), l = Math.hypot(s2[0] - s[0], s2[1] - s[1]) || 1; PIN.sombraR(s[0], s[1], (s2[0] - s[0]) / l, (s2[1] - s[1]) / l, hw * M.PXM, wb * M.PXM * 0.5 + 2, 0.4 * k, 0.1, 0.6); })();
      // la onda. Grande antes, exponencial dentro, pequeña después
      const kap = Math.log(1 / 0.28) / wb, frente = L * tqoCl(e / 0.22, 0, 1), kw = 6.2832 / TQO_TUN.lam; let a = null, dentroA = null;
      for (let s = 0; s <= frente + 1e-6; s += 0.07) { const A = s < s0 ? TQO_TUN.A0 : s < s1 ? TQO_TUN.A0 * Math.exp(-kap * (s - s0)) : TQO_TUN.A0 * 0.28, z = 0.9 + A * Math.sin(kw * s - e * 24), b = P3(g.x0 + ux * s, g.y0 + uy * s, z), dentro = s >= s0 && s < s1;
        if (a) { PIN.linea(a[0], a[1], b[0], b[1], dentro ? 2.6 : 2.2, dentro ? mezcla(cian, BLANCO, 0.4) : h, (dentro ? 1 : 0.9) * k, dentro ? 2.6 : 2); } a = b; }
      if (a && frente < L) { PIN.mancha(a[0], a[1], 7, 7, h, k, 1.4); } }
    const b = P3(g.x1, g.y1, 0.9), u = tqoCl(e / 0.45, 0, 1); for (let i = 0; i < 3; i++) PIN.anillo(b[0], b[1], Math.max(1, 34 - 10 * i - 30 * u), 2.4, h, (1 - u) * (1 - i * 0.3)); PIN.mancha(b[0], b[1], 22, 28, h, 0.5 * (1 - u), 1.6);
    if (e < 0.3) PIN.lente(b[0], b[1], 30, 5 * (1 - e / 0.3)); }
}

// ----- los enganches -----
if (typeof window !== 'undefined') {
  if (typeof pintaFrio === 'function') pintaFrio = tqoPintaFrio;
  if (typeof pintaTrampa === 'function') pintaTrampa = tqoPintaTrampa;
  if (typeof pintaPbar === 'function') pintaPbar = tqoPintaPbar;
  if (typeof aniquila9 === 'function') aniquila9 = tqoAniquila;
  if (typeof pintaArmas9 === 'function') { const _tqP = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bx, by) { _tqP(J, t, dtR, pj, bx, by);
    try { const P3 = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; }; tqoCampoPinta(J, t, P3); tqoTunelPinta(t, P3); } catch (e) { if (!TQO.errP) { TQO.errP = 1; console.warn('tecnica_zobj pinta', e); } } }; }
  if (typeof armas9Paso === 'function') { const _tqoA = armas9Paso; armas9Paso = function (dt, E) { _tqoA(dt, E); try { tqoCampoPaso(); } catch (e) { if (!TQO.errA) { TQO.errA = 1; console.warn('tecnica_zobj paso', e); } } }; }
  if (typeof usaTecnica === 'function') { const _tqU = usaTecnica; usaTecnica = function (E) { const J = G.J, id = J && J.tec, n0 = G.tuneles ? G.tuneles.length : 0; const r = _tqU(E);
    try { if (id === 'tunel' && G.tuneles && G.tuneles.length > n0) { const g = G.tuneles.pop(), g8 = ((Math.round(Math.atan2(J.fx, -J.fy) * 180 / Math.PI / 45) * 45) % 360 + 360) % 360;      // la dibuja este archivo, no dibuja.js
        TQO.tun.push(Object.assign({}, g, { f: typeof conTraje === 'function' ? conTraje('fisico_' + g8 + '_q') : null })); }
      if (id === 'campo') TQO.rastro.clear(); tqoRadio(id); } catch (e) { console.warn('tecnica_zobj usa', e); } return r; }; }
}

// ===================== 3. fichas y radio =====================
// Inglés con la voz nueva. d es la línea corta de la pausa y de la taquilla, ficha lo que hace, fis el dato real con su fuente en
// Los nombres son los del plan de armas
const TQO_FICHA = {
  enfriamiento: { n: 'Stochastic Cooling', c: 'Cooling', d: 'Three passes line up everything charged ahead. Then one shot goes through the lot',
    ficha: 'A sensor measures how far each thing strays. A magnet across the ring shoves it back. After three passes everything charged ahead stands in one line.',
    fis: 'Simon van der Meer cooled antiprotons this way at CERN. That beam found the W and the Z in 1983. Nobel Prize 1984.' },
  penning: { n: 'Penning Trap', c: 'Penning', d: 'Fills with antiprotons for two seconds. Then they hunt protons and neutrons',
    ficha: 'Drop the trap and give it two seconds to fill. Then four antiprotons go hunting protons and neutrons, and every touch wipes both out.',
    fis: 'Magnets and electric fields hold a charge without touching it. CERN kept antiprotons in one for 405 days.' },
  campo: { n: 'Magnetic Field', c: 'Field', d: 'Six seconds of field. Anything charged bends off course. Light ones bend most',
    ficha: 'Six seconds of field across the hall. Anything with charge bends off its path, opposite charges the opposite way. Neutral things walk straight on.',
    fis: 'Magnets bend moving charges. At the same speed the lighter one turns tighter. CERN steers its protons with 1232 giant magnets.' },
  colimador: { n: 'Collimator', c: 'Collim.', d: 'Two jaws slam shut on a corridor ahead. Neutrinos slip through',
    ficha: 'Two jaws close on a corridor in front of you and squeeze whatever is inside into the middle. Then they slam. Neutrinos slip through.',
    fis: 'Metal jaws scrape stray particles off the edge of a beam before they hit anything that matters. CERN has 54 per beam.' },
  tunel: { n: 'Tunnel', c: 'Tunnel', d: 'You come out the other side, up to nine metres away',
    ficha: 'You vanish and come out up to nine metres away, whatever is in between. A particle is also a wave. The wave fades inside a wall, but a small part reaches the other side.',
    fis: 'Quantum tunnelling. A particle can cross a barrier it has no energy to climb. In 1928 Gamow used this to explain alpha radioactivity, where a piece of a nucleus escapes.' },
};
// La primera vez que se usa en una partida de verdad. Una vez por guardado.
const TQO_RADIO = {
  enfriamiento: ['Stochastic cooling. Van der Meer\'s trick. | Measure the strays on one side, kick them on the other. That\'s how we got enough antiprotons for the W.', 'varela'],
  penning: ['Antiprotons in a tin. | Two seconds to fill, then they go looking for golems. Don\'t stand in the way.', 'souto'],
  campo: ['Field on. Charges bend, opposite ones the opposite way. | Neutral things don\'t care.', 'varela'],
  colimador: ['Jaws. Anything in that corridor gets flattened. | Except neutrinos. Neutrinos don\'t care about anything.', 'souto'],
  tunel: ['Tunnelling. You can\'t climb the wall, so you leak through it. | Gamow, 1928. Don\'t ask me how it feels.', 'varela'],
};
function tqoRadio(id) { const R = TQO_RADIO[id]; if (!R || TQO.radio[id]) return; TQO.radio[id] = 1;
  try { const C = window.__coq; if (!C || !C.ui || C.ui.tutorial || C.ui.practica || typeof window.radioJuego !== 'function') return; const GU = C.guarda(); GU.conocidos = GU.conocidos || {}; if (GU.conocidos['tq_' + id]) return; GU.conocidos['tq_' + id] = true;
    setTimeout(() => { try { window.radioJuego(R[0], 6.5, R[1]); } catch (e) { } }, 300); } catch (e) { } }
// Puesto en marcha cuando el guion entero ha corrido (FIS_SERIE vive en niveles.js, CORTO en interfaz.js)
function tqoFichas() {
  for (const id in TQO_FICHA) { const F = TQO_FICHA[id];
    if (typeof TECNICAS !== 'undefined' && TECNICAS[id]) Object.assign(TECNICAS[id], { n: F.n, c: F.c, d: F.d });
    if (typeof ARMAS9 !== 'undefined' && ARMAS9[id]) Object.assign(ARMAS9[id], { n: F.n, c: F.c, ficha: F.ficha, fis: F.fis });
    else { try { if (typeof FIS_SERIE !== 'undefined') FIS_SERIE[id] = F.fis; } catch (e) { } }
    try { if (typeof CORTO !== 'undefined') CORTO[id] = F.d; } catch (e) { }
    if (typeof MEJORAS !== 'undefined') for (const q of MEJORAS) if (q.tec === id) q.n = F.n; }
}
queueMicrotask(() => { try { tqoFichas();
  // la ficha larga de las tres de la categoría al azar, que en la tabla vieja solo tenían la línea corta. Si la demo la oculta, se queda oculta
  if (typeof fichaArma === 'function' && typeof window !== 'undefined') { const _tqF = fichaArma; fichaArma = function (id) { const F = _tqF(id), T = TQO_FICHA[id];
    if (!F || !T || (typeof ARMAS9 !== 'undefined' && ARMAS9[id]) || F.n === '???' || F.fam === -1) return F; return Object.assign({}, F, { n: T.n, ficha: T.ficha, fis: T.fis }); }; }
} catch (e) { console.warn('tecnica_zobj fichas', e); } });
