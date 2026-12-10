'use strict';
// Objetos del grupo fotón.
// Photon emitter (serie), Laser (premio del nivel 1), Pair Production (cinco sigma del nivel 2) y Z Cannon (categoría al azar).
//
// Qué hace este archivo, sin tocar ningún archivo compartido salvo una línea de dibuja.js (las mitades del Z).
// 1. Iconos. Pixel art pintado por código en una rejilla de 56, con contorno de un píxel, luz arriba a la izquierda, tres tonos y un brillo
//    (kitTonos) y sombra dura en el suelo, como los entes. Colores de BIBLIA (fuerza, carga, nucleón). Se pegan en su cuadro de 112
//    de PIEZAS_IMG, que es el único camino de todos los sitios (taquilla, selector, premio, HUD, pausa y silueta de la demo).
// 2. Efectos en partida. Se envuelven por su nombre pintaArmas9 y armas9Paso (los enganches de armas9.js, guardando y llamando siempre
//    los viejos), pintaLaser de dibuja.js y pintaGam, pintaLep y convierte de armas9.js. Ninguna cifra de daño, cadencia ni alcance cambia.
// 3. Se ponen en las tablas de datos al cargar, como hace armas_melee.js.
// Todo lo de dibujo se lee en marcha, nunca al cargar. Sin ventana (los bots de node) solo quedan las funciones, que nadie llama.

// =====================================================================
// 1. El pintor de píxeles
// Una rejilla de 56 por 56. Cada pieza rellena sus celdas con un tono de su paleta según la luz. Luego un contorno oscuro por fuera
// y una línea oscura donde una pieza tapa a otra que va detrás. Nada de degradados.
const F15_L = 56;
const F15_LUZ = (() => { const v = [-0.55, -0.68, 0.48], n = Math.hypot(v[0], v[1], v[2]); return v.map(q => q / n); })();
function f15RGB(h) { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function f15Mez(a, b, k) { const p = f15RGB(a), q = f15RGB(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
// Los cuatro tonos de un color, con la misma receta que kitTonos del kit de entes (sombra, medio, claro y brillo) y el contorno
function f15Tonos(col) { const T = typeof kitTonos === 'function' ? kitTonos(col) : { osc: f15Mez(col, '#05081c', 0.45), med: col, cla: f15Mez(col, '#ffffff', 0.32), bri: f15Mez(col, '#ffffff', 0.75) };
  return { osc: T.osc, med: T.med, cla: T.cla, bri: T.bri, lin: f15Mez(col, '#05081c', 0.8) }; }
function f15Rejilla() { return { c: new Array(F15_L * F15_L).fill(null), p: new Int16Array(F15_L * F15_L).fill(-1), lin: new Array(64).fill(null), sinLin: new Array(64).fill(false), n: 0, sombra: [] }; }
// Pone una pieza. dentro(x, y) dice si el centro de la celda es suyo. luz(x, y) da de 0 a 1 lo iluminada que está. Con tono(x, y) manda el tono a mano
function f15Pieza(R, T, dentro, luz, o) { o = o || {}; const id = R.n++; R.lin[id] = o.lin || T.lin; R.sinLin[id] = !!o.sinLin;
  for (let y = 0; y < F15_L; y++) for (let x = 0; x < F15_L; x++) { const cx = x + 0.5, cy = y + 0.5; if (!dentro(cx, cy)) continue;
    let col; if (o.tono) col = o.tono(cx, cy); else { const l = luz ? luz(cx, cy) : 0.5; col = l > (o.uBri || 0.88) ? T.bri : l > 0.62 ? T.cla : l > 0.3 ? T.med : T.osc; }
    if (!col) continue; R.c[y * F15_L + x] = col; R.p[y * F15_L + x] = id; }
  return id; }
// Luz de una esfera o de un cilindro, con la misma luz para todas las piezas
const f15LuzEsf = (cx, cy, r) => (x, y) => { const nx = (x - cx) / r, ny = (y - cy) / r, z2 = 1 - nx * nx - ny * ny; const nz = Math.sqrt(Math.max(0, z2)); return clamp15(nx * F15_LUZ[0] + ny * F15_LUZ[1] + nz * F15_LUZ[2], 0, 1); };
const f15LuzCil = (x0, y0, x1, y1, r) => { const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux;
  return (x, y) => { const d = ((x - x0) * nx + (y - y0) * ny) / r, nz = Math.sqrt(Math.max(0, 1 - d * d)); return clamp15(d * (nx * F15_LUZ[0] + ny * F15_LUZ[1]) + nz * F15_LUZ[2], 0, 1); }; };
const clamp15 = (v, a, b) => v < a ? a : v > b ? b : v;
// Formas
const f15Elip = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const f15Disco = (cx, cy, r) => f15Elip(cx, cy, r, r);
const f15Caja = (x0, y0, x1, y1) => (x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const f15Seg = (x0, y0, x1, y1, r) => (x, y) => { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, u = clamp15(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1); return Math.hypot(x - x0 - dx * u, y - y0 - dy * u) <= r; };
const f15Poli = (pts) => (x, y) => { let d = false; for (let i = 0, j = pts.length / 2 - 1; i < pts.length / 2; j = i++) { const xi = pts[i * 2], yi = pts[i * 2 + 1], xj = pts[j * 2], yj = pts[j * 2 + 1]; if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) d = !d; } return d; };
// Una barra de extremos planos, para aros y bobinas
const f15Barra = (x0, y0, x1, y1, r) => (x, y) => { const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, u = ((x - x0) * dx + (y - y0) * dy) / L2; if (u < 0 || u > 1) return false; return Math.abs((x - x0) * dy - (y - y0) * dx) / Math.sqrt(L2) <= r; };
// Un trazo grueso a lo largo de una lista de puntos
const f15Camino = (pts, r) => (x, y) => { for (let i = 0; i + 1 < pts.length; i++) if (f15Seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r)(x, y)) return true; return false; };
// La sombra dura en el suelo. Se pinta antes que nada, translúcida y sin contorno
function f15Sombra(R, cx, cy, rx, ry, al) { R.sombra.push([cx, cy, rx, ry, al === undefined ? 0.5 : al]); }
// De la rejilla a RGBA. Contorno por fuera, línea donde una pieza delantera toca a una de detrás, y sombra por debajo
function f15Pixeles(R) {
  const L = F15_L, out = new Uint8ClampedArray(L * L * 4), C = R.c.slice();
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const i = y * L + x, a = R.p[i]; if (a < 0 || R.sinLin[a]) continue;      // línea interior. Lo de delante se cierra con su propio oscuro
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= L || yy >= L) continue; const b = R.p[yy * L + xx]; if (b >= 0 && b < a && !R.sinLin[b]) { C[i] = R.lin[a]; break; } } }
  const borde = new Array(L * L).fill(null);
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const i = y * L + x; if (R.p[i] >= 0) continue; let best = -1;
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= L || yy >= L) continue; const b = R.p[yy * L + xx]; if (b >= 0 && !R.sinLin[b] && b > best) best = b; }
    if (best >= 0) borde[i] = R.lin[best]; }
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const i = y * L + x, o = i * 4; let col = C[i] || borde[i], al = 255;
    if (!col) { for (const [cx, cy, rx, ry, a] of R.sombra) if (f15Elip(cx, cy, rx, ry)(x + 0.5, y + 0.5)) { col = '#05070f'; al = Math.round(a * 255); break; } }
    if (!col) continue; let rgb, aa = al; if (typeof col === 'string' && col[0] === '#') rgb = f15RGB(col); else { rgb = col.slice(0, 3); aa = Math.round((col[3] === undefined ? 1 : col[3]) * 255); }
    out[o] = rgb[0]; out[o + 1] = rgb[1]; out[o + 2] = rgb[2]; out[o + 3] = aa; }
  return out; }

// ---------- los colores, siempre de BIBLIA ----------
function f15Col() { const B = typeof BIBLIA !== 'undefined' ? BIBLIA : { fuerza: { foton: '#ffc45a', z: '#8c8cff' }, carga: { neg: { luz: '#2fb8ff', osc: '#06266e' }, pos: { luz: '#ff9a2a', osc: '#6a2604' }, neu: { luz: '#b4bcd8', osc: '#262c48' } }, lepton: { e: '#5ae6ff' }, nucleon: { p: '#ff8a2a', n: '#9aa0b4' } };
  return { foton: B.fuerza.foton, z: B.fuerza.z, neg: B.carga.neg, pos: B.carga.pos, neu: B.carga.neu, e: B.lepton.e, p: B.nucleon.p, n: B.nucleon.n,
    acero: '#7f8aa6', hueso: '#e9e3d2', rubi: '#e8303e', espejo: '#cfe2f2' }; }

// ---------- los cuatro iconos ----------
const ICO15 = {
  // El emisor de serie. Pistola de mano con cuerpo de hueso, placa y tres bobinas del color del Fotón y una lente que brilla.
  // De la boca sale un fotón dibujado como onda, la forma de los diagramas de Feynman.
  emisor(R, K) {
    const Fo = f15Tonos(K.foton), Hu = f15Tonos(K.hueso), Ne = f15Tonos('#3c4566'), Ac = f15Tonos(K.acero);
    f15Sombra(R, 27, 51, 23, 4);
    f15Pieza(R, Ne, f15Poli([10, 30, 22, 30, 20, 49, 7, 47]), (x, y) => x < 12 ? 0.7 : x > 17 ? 0.2 : 0.45);      // la empuñadura
    f15Pieza(R, Ne, f15Poli([21, 31, 26, 31, 26, 38, 21, 37]), () => 0.35);      // el gatillo
    f15Pieza(R, Ac, f15Seg(28, 22, 44, 22, 7.5), f15LuzCil(28, 22, 44, 22, 7.5));      // el cañón de acero
    for (const x0 of [28, 33.5, 39]) f15Pieza(R, Fo, f15Barra(x0, 22, x0 + 3.5, 22, 9.2), f15LuzCil(x0, 22, x0 + 3.5, 22, 9.2), { uBri: 0.84 });      // las bobinas
    f15Pieza(R, Hu, (x, y) => f15Caja(3, 12, 30, 32)(x, y) && !(x < 5 && y < 14) && !(x < 5 && y > 30), (x, y) => y < 14.5 ? 0.9 : y < 19 ? 0.7 : y > 29 ? 0.25 : 0.5);      // el cuerpo
    f15Pieza(R, Fo, f15Caja(7, 8.5, 25, 13.5), (x, y) => y < 10 ? 0.92 : 0.66);      // la placa de arriba
    f15Pieza(R, Fo, f15Caja(7, 19, 15, 23), () => 0.5);      // el piloto del costado
    f15Pieza(R, f15Tonos('#fff4d0'), f15Elip(46, 22, 3.4, 7), f15LuzEsf(45, 20, 7), { lin: f15Mez(K.foton, '#05081c', 0.55) });      // la lente
    const onda = []; for (let x = 49.5; x <= 55.9; x += 0.2) onda.push([x, 22 - Math.sin((x - 49.5) * 0.98) * 4]);
    f15Pieza(R, Fo, f15Camino(onda, 1.35), null, { tono: (x, y) => Math.abs(y - 22 + Math.sin((x - 49.5) * 0.98) * 4) < 0.7 ? '#ffffff' : Fo.bri, lin: f15Mez(K.foton, '#05081c', 0.6) });      // el fotón que sale
  },
  // El láser de rubí de Maiman, 1960. Un tubo con una ventana donde se ve la barra de rubí con la lámpara de destello enrollada.
  // A la izquierda el espejo entero, plateado. A la derecha el semitransparente, por donde sale el haz fino y recto.
  laser(R, K) {
    const Fo = f15Tonos(K.foton), Ac = f15Tonos(K.acero), Ru = f15Tonos(K.rubi), Es = f15Tonos(K.espejo), Ne = f15Tonos('#2c3350');
    f15Sombra(R, 24, 51, 21, 4);
    f15Pieza(R, Ne, f15Poli([10, 48, 38, 48, 35, 41, 13, 41]), (x, y) => y < 42.5 ? 0.7 : 0.35);      // el pie
    f15Pieza(R, Ac, f15Caja(20, 32, 28, 42), (x) => x < 22 ? 0.7 : x > 26 ? 0.25 : 0.45);      // el poste
    f15Pieza(R, Ac, (x, y) => f15Barra(4.5, 21, 42.5, 21, 11)(x, y) || f15Elip(4.5, 21, 3, 11)(x, y), f15LuzCil(4.5, 21, 42.5, 21, 11));      // el tubo
    f15Pieza(R, Ne, f15Caja(10, 14, 36, 28), () => 0.12, { tono: () => '#141a30' });      // la ventana, oscura por dentro
    f15Pieza(R, Ru, f15Seg(9, 21, 38, 21, 4.4), f15LuzCil(9, 21, 38, 21, 4.4), { uBri: 0.8 });      // la barra de rubí
    for (let x0 = 10.5; x0 <= 33; x0 += 4.6) f15Pieza(R, Fo, f15Seg(x0, 27.4, x0 + 3, 14.6, 1), (x, y) => y < 20 ? 0.9 : 0.55);      // la lámpara enrollada, del color del Fotón
    f15Pieza(R, Es, f15Elip(3.5, 21, 2.2, 8.5), (x, y) => y < 17 ? 0.95 : y < 25 ? 0.66 : 0.4);      // el espejo entero, en la tapa de atrás
    const id = f15Pieza(R, Es, () => false); for (let y = 0; y < F15_L; y++) for (let x = 0; x < F15_L; x++) { const i = y * F15_L + x; if (f15Elip(43, 21, 2.8, 10.5)(x + 0.5, y + 0.5)) { R.c[i] = [207, 236, 255, (x + y) % 2 ? 0.95 : 0.55]; R.p[i] = id; } }      // el semitransparente, tramado
    for (let x = 45; x < 56; x++) for (let y = 18; y <= 24; y++) { const i = y * F15_L + x, d = Math.abs(y - 21); if (R.p[i] >= 0) continue; R.c[i] = d === 0 ? '#ffffff' : d === 1 ? Fo.bri : d === 2 ? Fo.cla : [255, 196, 90, 0.4]; R.p[i] = 63; }      // el haz
    R.sinLin[63] = true; R.lin[63] = null;
  },
  // La producción de pares. Un fotón llega ondulando, roza un núcleo pesado y se abre en una V. El electrón se enrosca a un lado
  // y el positrón al otro, cada uno con el color de su carga, cada vez más cerrado porque frena.
  pares(R, K) {
    const Fo = f15Tonos(K.foton), Pr = f15Tonos(K.p), Nn = f15Tonos(K.n), Ee = f15Tonos(K.e), Po = f15Tonos(K.pos.luz);
    Ee.lin = K.neg.osc; Po.lin = K.pos.osc;
    f15Sombra(R, 11, 51, 12, 3.2);
    const N = [11, 40], bolas = [[0, -6, Nn], [-5.2, -3, Pr], [5.2, -3, Nn], [-5.2, 3, Nn], [5.2, 3, Pr], [0, 6, Pr], [0, 0, Nn]];
    for (const [dx, dy, T] of bolas) f15Pieza(R, T, f15Disco(N[0] + dx, N[1] + dy, 4.2), f15LuzEsf(N[0] + dx - 1.3, N[1] + dy - 1.3, 4.9));      // el núcleo, protones naranjas y neutrones grises
    const V = [24.5, 27.5], espiral = (sg) => { const pts = [V.slice()]; let x = V[0], y = V[1], a = sg * 0.42;      // r = r0 e^(-kθ). Pierde radio porque frena
      for (let th = 0; th < 8.6; th += 0.025) { const r = 13.2 * Math.exp(-0.25 * th), ds = r * 0.025; a += sg * 0.025; x += Math.cos(a) * ds; y += Math.sin(a) * ds; pts.push([x, y]); } return pts; };
    const tono = (pts, T) => (x, y) => { let best = 9; for (let i = 0; i < pts.length; i += 2) { const d = Math.hypot(x - pts[i][0], y - pts[i][1]); if (d < best) best = d; } return best < 0.75 ? T.bri : T.cla; };
    const e = espiral(-1), p = espiral(1);
    f15Pieza(R, Ee, f15Camino(e, 1.75), null, { tono: tono(e, Ee) });      // el electrón, que se enrosca hacia arriba
    f15Pieza(R, Po, f15Camino(p, 1.75), null, { tono: tono(p, Po) });      // el positrón, hacia abajo
    const onda = []; for (let s = 0; s <= 1; s += 0.008) { const x = 1 + (V[0] - 1) * s, y = 16 + (V[1] - 16) * s, o = Math.sin(s * 13) * 2.4 * Math.min(1, (1 - s) * 5); onda.push([x + o * 0.4, y - o * 0.92]); }
    f15Pieza(R, Fo, f15Camino(onda, 1.2), null, { tono: () => Fo.cla, lin: f15Mez(K.foton, '#05081c', 0.62) });      // el fotón que llega
    f15Pieza(R, f15Tonos('#ffffff'), f15Disco(V[0], V[1], 2.4), null, { tono: () => '#ffffff', lin: f15Mez(K.foton, '#05081c', 0.5) });      // el vértice
  },
  // El cañón Z. El cañón de siempre, con rueda, en el color del Z. El orbe ya ha salido y se parte en dos mitades opuestas que se separan
  // a lo ancho del tiro, una con el borde de carga negativa y otra con el de positiva. El Z es neutro y se deshace en partícula y antipartícula.
  canonZ(R, K) {
    const Z = f15Tonos(K.z), Ac = f15Tonos('#56607c'), Ma = f15Tonos('#a8743e');
    f15Sombra(R, 21, 49, 18, 3.8);
    const a = 0, ux = Math.cos(a), uy = Math.sin(a), x0 = 6, y0 = 33.5, x1 = x0 + ux * 24, y1 = y0 + uy * 24;
    f15Pieza(R, Ac, f15Disco(x0, y0, 5.4), f15LuzEsf(x0, y0, 5.4));      // la culata
    f15Pieza(R, f15Tonos(f15Mez(K.z, '#1c1f48', 0.42)), f15Barra(x0, y0, x1, y1, 5), f15LuzCil(x0, y0, x1, y1, 5));      // el cañón, del color del Z en oscuro
    for (const s of [6.5, 13.5]) { const cx = x0 + ux * s, cy = y0 + uy * s; f15Pieza(R, Z, f15Barra(cx, cy, cx + ux * 2.4, cy + uy * 2.4, 5.7), f15LuzCil(cx, cy, cx + ux * 2.4, cy + uy * 2.4, 5.7)); }      // los aros
    f15Pieza(R, Z, f15Barra(x1 - ux * 3.6, y1 - uy * 3.6, x1, y1, 6.8), f15LuzCil(x1 - ux * 3.6, y1 - uy * 3.6, x1, y1, 6.8));      // la boca
    const W = [14.5, 40], rw = 8.2;
    f15Pieza(R, Ma, (x, y) => f15Disco(W[0], W[1], rw)(x, y) && !f15Disco(W[0], W[1], rw - 2.1)(x, y), f15LuzEsf(W[0], W[1], rw));      // la rueda
    for (let i = 0; i < 4; i++) { const b = i * 0.785 + 0.3; f15Pieza(R, Ma, f15Seg(W[0] - Math.cos(b) * 6.3, W[1] - Math.sin(b) * 6.3, W[0] + Math.cos(b) * 6.3, W[1] + Math.sin(b) * 6.3, 0.8), () => 0.45, { sinLin: true }); }      // los radios
    f15Pieza(R, Ac, f15Disco(W[0], W[1], 2.2), f15LuzEsf(W[0], W[1], 2.2));      // el cubo
    // las dos mitades. n es el ancho del tiro. Cada una es media esfera con la cara plana hacia la otra
    const C = [x1 + ux * 12.5, y1 + uy * 12.5], nx = -uy, ny = ux, sep = 4.2, rr = 7.6;
    for (const [sg, Q] of [[-1, K.neg], [1, K.pos]]) { const cx = C[0] + nx * sg * sep, cy = C[1] + ny * sg * sep, T = f15Tonos(K.z); T.lin = Q.osc;
      f15Pieza(R, T, (x, y) => f15Disco(cx, cy, rr)(x, y) && ((x - cx) * nx + (y - cy) * ny) * sg >= 0, null, { tono: (x, y) => { const d = Math.hypot(x - cx, y - cy), l = f15LuzEsf(cx - 1, cy - 1, rr)(x, y); return d > rr - 1.5 ? Q.luz : l > 0.86 ? T.bri : l > 0.6 ? T.cla : l > 0.3 ? T.med : T.osc; } });
      for (const k of [-0.55, 0, 0.55]) { const bx = cx + nx * sg * (rr + 2) + ux * k * 5.5, by = cy + ny * sg * (rr + 2) + uy * k * 5.5; f15Pieza(R, T, f15Seg(bx, by, bx + nx * sg * 2.2, by + ny * sg * 2.2, 0.6), null, { tono: () => Q.luz, sinLin: true }); } }      // rayas de que se separan
    for (let s = -6.5; s <= 6.5; s += 0.5) { const x = C[0] + ux * s, y = C[1] + uy * s, i = Math.floor(y) * F15_L + Math.floor(x); if (i >= 0 && i < F15_L * F15_L && R.p[i] < 0) { R.c[i] = Math.abs(s) < 4 ? '#ffffff' : [200, 200, 255, 0.75]; R.p[i] = 62; } }      // la grieta de luz entre las dos
    R.sinLin[62] = true;
  },
};
// La rejilla de un icono en RGBA, guardada
const ICO15_HECHO = {};
function ico15Pixeles(id) { if (ICO15_HECHO[id]) return ICO15_HECHO[id]; const R = f15Rejilla(); ICO15[id](R, f15Col()); return (ICO15_HECHO[id] = f15Pixeles(R)); }

// =====================================================================
// 2. Los iconos en su cuadro de 112 de PIEZAS_IMG
// Pair Production ya pasa por DIBUJO9 (armas9.js), así que se cambia su dibujo ahí. Los otros tres son cuadros de piezas.png y se pintan
// encima de su cuadro cada vez que PIEZAS_IMG cambia de lienzo (armas9, las técnicas y el cuerpo a cuerpo lo rehacen copiando el anterior).
const F15_CLAVE = { emisor: 'iemi', laser: 'ilas', canonZ: 'izzz', pares: 'xpares' };
const F15_CUADRO = {};
let F15_LIENZO = null;
function f15Cuadro(id) {
  if (F15_CUADRO[id]) return F15_CUADRO[id]; const s = document.createElement('canvas'); s.width = s.height = F15_L; s.getContext('2d').putImageData(new ImageData(ico15Pixeles(id), F15_L, F15_L), 0, 0);
  const c = document.createElement('canvas'); c.width = c.height = 112; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, F15_L, F15_L, 0, 0, 112, 112); return (F15_CUADRO[id] = c); }
function f15Pega() {
  if (typeof document === 'undefined') return; let img = null, orden = null; try { img = PIEZAS_IMG; orden = PIEZA_ORDEN; } catch (e) { return; }
  if (!img || !orden || !img.width || img === F15_LIENZO) return; try { if (!ICONOS9) return; } catch (e) { }      // primero que armas9 ponga sus cuadros
  let c = img; if (!(typeof HTMLCanvasElement !== 'undefined' && img instanceof HTMLCanvasElement)) { c = document.createElement('canvas'); c.width = img.width; c.height = img.height; c.getContext('2d').drawImage(img, 0, 0); PIEZAS_IMG = c; }
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  for (const id in F15_CLAVE) { const ix = orden.indexOf(F15_CLAVE[id]); if (ix < 0) continue; g.clearRect(ix * 112, 0, 112, 112); g.drawImage(f15Cuadro(id), ix * 112, 0); }
  F15_LIENZO = c; try { for (const k in H_OBJ_C) delete H_OBJ_C[k]; } catch (e) { } }
if (typeof DIBUJO9 !== 'undefined') DIBUJO9.pares = (q) => { if (typeof ImageData !== 'undefined') q.putImageData(new ImageData(ico15Pixeles('pares'), F15_L, F15_L), 0, 0); };
if (typeof window !== 'undefined') setInterval(() => { try { f15Pega(); } catch (e) { } }, 400);

// =====================================================================
// 3. Los efectos en partida. Estado propio, que se vacía al empezar partida
const F15 = { G: null };
function f15S() { if (F15.G !== G) Object.assign(F15, { G, pernos: new Map(), fx: [], lz: { k: 0, n: 0, obj: -1, pop: -9, popN: 0, fino: -9 } }); return F15; }
const f15F = (h) => f15RGB(h).map(v => v / 255);
function f15Carga(m) { try { const F = typeof enteDe === 'function' ? enteDe(m.t, m.anti) : null, n = F && typeof kitCargaNum === 'function' ? kitCargaNum(F) : 0; return n < 0 ? -1 : n > 0 ? 1 : 0; } catch (e) { return 0; } }
function f15ColCarga(q) { const K = f15Col(); return f15F(q < 0 ? K.neg.luz : q > 0 ? K.pos.luz : K.neu.luz); }

// ---------- Photon emitter. La luz solo toca lo que tiene carga ----------
// Se mira cada perno del Fotón paso a paso. Si muere con v = -1 es que pegó, y lo que tocó se enciende con el color de su carga y su signo.
// Si añade a su lista no un bicho neutro, lo atravesó, y por dentro pasa la onda sin hacerle nada.
function f15Pernos() {
  const S = f15S(), t = G.t, vivos = new Set();
  for (const s of G.tiros) { if (s.k !== 0) continue; vivos.add(s); let q = S.pernos.get(s); if (!q) { S.pernos.set(s, { no: new Set(Object.keys(s.no || {})), x: s.x, y: s.y, vx: s.vx, vy: s.vy }); continue; }
    for (const k of Object.keys(s.no || {})) { if (q.no.has(k)) continue; q.no.add(k); const m = G.mon.find(o => String(o.id) === k); if (m && TABLA[0][m.t] === 0 && S.fx.length < 40) S.fx.push({ k: 'pasa', m, x: m.x, y: m.y, t0: t, vx: s.vx, vy: s.vy }); }
    q.x = s.x; q.y = s.y; q.vx = s.vx; q.vy = s.vy; }
  for (const [s, q] of S.pernos) { if (vivos.has(s)) continue; S.pernos.delete(s); if (s.v !== -1) continue;
    let best = null, bd = 1e9; for (const m of G.mon) { if (!m || (m.est === 'nace') || !TABLA[0][m.t]) continue; const d = Math.hypot(m.x - s.x, m.y - s.y) - TIPOS[m.t].r; if (d < bd && d < 1.2) { bd = d; best = m; } }
    if (best && S.fx.length < 40) S.fx.push({ k: 'toca', m: best, x: best.x, y: best.y, t0: t, q: f15Carga(best), vx: q.vx, vy: q.vy }); } }
// Dónde está el cuerpo de un bicho en la pantalla, a media altura
function f15Cuerpo(m, x, y) { const T = TIPOS[m.t] || { alto: 30, rs: [12, 4] }, p = pies(m.muerto ? x : m.x, m.muerto ? y : m.y, m.z || 0); return { x: p[0] - CX, y: p[1] - CY - T.alto * 0.48, rx: Math.max(8, (T.rs ? T.rs[0] : 12) * 1.25), ry: Math.max(10, T.alto * 0.56) }; }
function f15PintaPernos(t) {
  const S = f15S(); S.fx = S.fx.filter(f => t - f.t0 < (f.k === 'toca' ? 0.42 : f.k === 'vertice' ? 0.5 : 0.32));
  for (const f of S.fx) { if ((f.k !== 'toca' && f.k !== 'pasa') || !f.m || !TIPOS[f.m.t]) continue; const u = (t - f.t0) / (f.k === 'toca' ? 0.42 : 0.32), k = 1 - u, B = f15Cuerpo(f.m, f.x, f.y), vl = Math.hypot(f.vx, f.vy) || 1;
    const sx = f.vx / vl, sy = -f.vy / vl * 0.8, sl = Math.hypot(sx, sy) || 1, dx = sx / sl, dy = sy / sl;      // el rumbo del fotón en la pantalla
    if (f.k === 'toca') { const c = f15ColCarga(f.q), e = 1 - (1 - u) * (1 - u), R = 1 + 0.45 * e;
      PIN.efecto(false, B.x, B.y, B.rx * R + 6, B.ry * R + 6, c, 1.15 * k, 1, 0.82, 0.14);      // el filo del bicho se enciende con el color de su carga
      PIN.mancha(B.x - dx * B.rx * 0.6, B.y - dy * B.ry * 0.5, 16 * k + 6, 16 * k + 6, c, 0.7 * k, 1.8);
      for (let i = 0; i < 6; i++) { const a = Math.atan2(-dy, -dx) + (i - 2.5) * 0.42, r0 = B.rx * 0.7 + 4 + 14 * e, r1 = r0 + 7 * k; PIN.linea(B.x + Math.cos(a) * r0, B.y + Math.sin(a) * r0 * 0.8, B.x + Math.cos(a) * r1, B.y + Math.sin(a) * r1 * 0.8, 1.5, c, k, 2); }
      // su signo encima de la cabeza. Menos para lo negativo, más para lo positivo. Con eso se ve qué carga tocó la luz
      if (f.q) { const gx = B.x, gy = B.y - B.ry - 10 - 6 * e, w = 5; PIN.linea(gx - w, gy, gx + w, gy, 2.2, c, k, 1.6); if (f.q > 0) PIN.linea(gx, gy - w, gx, gy + w, 2.2, c, k, 1.6); }
      foco(B.x + CX, B.y + CY, 18, c, 1.1 * k, 0.4 * k); }
    else { const c = f15ColCarga(0), L = B.rx * 2.4 + 12; let px = null, py = null;      // la onda pasa por dentro sin tocarlo
      for (let i = 0; i <= 14; i++) { const s = -L / 2 + L * i / 14, o = Math.sin(s * 0.55 - t * 40) * 3.5, x = B.x + dx * s - dy * o, y = B.y + dy * s + dx * o; if (px !== null) PIN.linea(px, py, x, y, 1.6, [1, 0.94, 0.78], 0.85 * k, 2); px = x; py = y; }
      PIN.efecto(false, B.x, B.y, B.rx + 5 + 8 * u, B.ry + 5 + 8 * u, c, 0.9 * k, 1, 0.84, 0.12, 1); } } }

// ---------- Laser. Engorda en tres escalones y adelgaza de golpe ----------
// El daño sigue siendo el de juego.js, que crece seguido con L.k. Lo que se ve va a saltos de un tercio, y al cambiar de blanco vuelve a fino en el acto.
const F15_LZ = [0, 0.38, 0.7, 1];
function f15LaserAntes(t) {
  const S = f15S(), Z = S.lz, L = G.laser; if (!L) return; const n = L.da ? (L.k >= 0.999 ? 3 : L.k >= 2 / 3 ? 2 : L.k >= 1 / 3 ? 1 : 0) : 0;
  if (L.obj !== Z.obj) { if (Z.n > 0) Z.fino = t; Z.obj = L.obj; Z.n = 0; Z.k = 0; }
  if (n > Z.n) { Z.pop = t; Z.popN = n; } if (n < Z.n) Z.k = F15_LZ[n]; Z.n = n;
  const obj = F15_LZ[n]; Z.k = Z.k < obj ? Math.min(obj, Z.k + 0.06) : obj; LZV.k = Z.k; }
// La recta del rayo en la pantalla, la misma que mira pintaLaser
function f15LaserGeo(J, pj, bocaX, bocaY) {
  const ux = J.fx, uy = J.fy, bx = J.x + ux * 1.79, by = J.y + uy * 1.41, R = laserMira(bx, by, ux, uy, INSTRUMENTOS.laser.alcance, true), sv = R.o ? Math.max(0, R.s - 0.95) : R.s;
  const A = [pj[0] + bocaX - CX, pj[1] + bocaY - CY], E = pies(bx + ux * sv, by + uy * sv, 0.9); let Bx = E[0] - CX, By = E[1] - CY;
  if (R.m) { const T = TIPOS[R.m.t], s2 = Math.max(0, R.s - T.r * 0.8), E2 = pies(bx + ux * s2, by + uy * s2, 0.9); Bx = E2[0] - CX; By = E2[1] - CY; }
  return { A, B: [Bx, By], m: R.m }; }
function f15LaserDespues(J, t, dtR, pj, bocaX, bocaY) {
  const S = f15S(), Z = S.lz; if (!LZV.on) return; const g = f15LaserGeo(J, pj, bocaX, bocaY), A = g.A, B = g.B, Ln = Math.hypot(B[0] - A[0], B[1] - A[1]); if (Ln < 8) return;
  const vx = (B[0] - A[0]) / Ln, vy = (B[1] - A[1]) / Ln, sube = clamp((t - LZV.t0) / 0.08, 0, 1), q1 = Ln * sube, w = 3 + 4 * Z.k, Fo = f15F(f15Col().foton);
  if (Z.n > 0) PIN.linea(A[0], A[1], A[0] + vx * q1, A[1] + vy * q1, 1.2 + 1.3 * Z.n, [1, 0.8, 0.42], 0.22 + 0.12 * Z.n, 1.6 + 0.5 * Z.n);      // un cuerpo más por escalón, para que el salto se vea
  // los anillos de fase. Frentes de onda que avanzan juntos, todos en fase. Más y más vivos en cada escalón
  const sp = [34, 26, 20, 16][Z.n], v = 34 * Math.hypot(J.fx * M.PXM, J.fy * M.SE * M.PXM);
  for (let q = (t * v) % sp + 6; q < q1 - 4; q += sp) { const x = A[0] + vx * q, y = A[1] + vy * q, al = (0.35 + 0.2 * Z.n) * Math.min(1, (q1 - q) / 30);
    PIN.efectoR(x, y, vx, vy, 2.6, w + 5, [1, 0.95, 0.8], al, 1, 0.78, 0.22); }
  // cada escalón se ve. Un pulso blanco corre del emisor al blanco y el punto de impacto da un golpe de luz
  const e = t - Z.pop; if (e >= 0 && e < 0.22 && Z.popN > 0) { const u = e / 0.22, q = Math.min(q1, Ln * Math.min(1, u * 2.4)), x = A[0] + vx * q, y = A[1] + vy * q, k = 1 - u;
    PIN.mancha(x, y, 12 + 6 * Z.popN, 12 + 6 * Z.popN, BLANCO, 0.9 * k, 1.5); PIN.linea(A[0], A[1], x, y, 1, BLANCO, 0.7 * k, w * 0.9);
    if (u > 0.4) { const kk = (u - 0.4) / 0.6; PIN.anilloVivo(B[0], B[1], 6 + 26 * kk, 1.4 + 0.6 * Z.popN, Fo, (1 - kk) * 0.95); }
    if (e < 0.03) tiembla(0.4 + 0.4 * Z.popN); }
  // los tres escalones también como tres marcas junto a la boca, que se llenan
  for (let i = 0; i < 3; i++) { const q = 13 + i * 6, x = A[0] + vx * q - vy * (w + 7), y = A[1] + vy * q + vx * (w + 7), on = Z.n > i; PIN.mancha(x, y, on ? 3.4 : 2.4, on ? 3.4 : 2.4, on ? [1, 0.95, 0.75] : Fo, on ? 1 : 0.35, 1.2); } }

// ---------- Pair Production ----------
// El gamma no deja traza. Va como una raya discontinua sin color, con la cabeza de oro del Fotón. Al rozar algo pesado con carga se abre en una V.
// El electrón se enrosca con su azul y el positrón con su naranja, los colores de carga de la biblia. El positrón acaba en dos fotones de 511 keV, como ya hacía.
function f15PintaGam(s, t, P3) {
  const d = (t - s.t0) * C_LUZ, tl = Math.max(0, d - 6), H = P3(s.x, s.y, 0.9), T0 = P3(s.x0 + s.ux * tl, s.y0 + s.uy * tl, 0.9), L = Math.hypot(H[0] - T0[0], H[1] - T0[1]) || 1, ux = (H[0] - T0[0]) / L, uy = (H[1] - T0[1]) / L, Fo = f15F(f15Col().foton);
  for (let q = L - ((t * 260) % 13); q > 0; q -= 13) { const a = Math.max(0, q - 7), al = 0.25 + 0.65 * (q / L); PIN.linea(T0[0] + ux * a, T0[1] + uy * a, T0[0] + ux * q, T0[1] + uy * q, 2, [0.93, 0.95, 1], al, 1.5); }
  PIN.linea(H[0] - ux * 6, H[1] - uy * 6, H[0], H[1], 2.4, [0.93, 0.95, 1], 1, 1.6); PIN.mancha(H[0], H[1], 10, 10, Fo, 0.85, 1.8); PIN.mancha(H[0], H[1], 4, 4, BLANCO, 1, 1.2); foco(H[0] + CX, H[1] + CY, 18, Fo, 0.8, 0.3); }
function f15Convierte(x, y, ang) { const S = f15S(); if (S.fx.length < 40) S.fx.push({ k: 'vertice', x, y, t0: G.t, ang }); }
function f15PintaVertices(t, P3) {
  for (const f of f15S().fx) { if (f.k !== 'vertice') continue; const u = (t - f.t0) / 0.5; if (u < 0 || u > 1) continue; const k = 1 - u, p = P3(f.x, f.y, 0.9), K = f15Col();
    PIN.mancha(p[0], p[1], 22 * k + 6, 22 * k + 6, BLANCO, k, 1.6); PIN.anilloVivo(p[0], p[1], 5 + 30 * u, 2, f15F(K.foton), k);
    const ux = Math.cos(f.ang), uy = -Math.sin(f.ang) * 0.8, n = Math.hypot(ux, uy) || 1;      // la V que se abre, una pata por carga
    for (const [sg, c] of [[1, f15F(K.e)], [-1, f15F(K.pos.luz)]]) { const a = Math.atan2(uy / n, ux / n) - sg * 0.38, L = 10 + 26 * Math.min(1, u * 3); PIN.linea(p[0], p[1], p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L, 2.4, c, k, 2.2); } } }

// ---------- Z Cannon ----------
// En vuelo, la zona que va a empujar pintada en el suelo debajo del orbe, a trazos, y la grieta por donde se partirá, a lo ancho del tiro.
// Al estallar, las dos mitades se ven como dos medias esferas que se separan, con el filo de carga negativa una y positiva la otra.
// Una de cada cinco son neutrinos (en el LEP el Z se deshace en neutrinos el 20 % de las veces) y solo queda su contorno a trazos.
function f15PintaOrbesZ(t, P3) {
  const K = f15Col(), Zc = f15F(K.z), neg = f15F(K.neg.luz), pos = f15F(K.pos.luz);
  for (const s of G.tiros) { if (s.k !== 3) continue; const g = P3(s.x, s.y, 0), p = P3(s.x, s.y, 0.9), r = s.r * M.PXM, vida = clamp(s.v / 0.3, 0, 1), late = s.v < 0.3 ? 0.6 + 0.4 * Math.sin(t * 40) : 1;
    PIN.anillo(g[0], g[1], r, 1.6, Zc, (0.5 + 0.3 * (1 - vida)) * late, true); PIN.anillo(g[0], g[1], r, 5, Zc, 0.1 * late);      // la zona en el suelo
    const vl = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / vl, uy = -s.vy / vl * 0.8, n = Math.hypot(ux, uy) || 1, dx = ux / n, dy = uy / n, nx = -dy, ny = dx, R = 8.5 * G.J.m.radW;
    PIN.linea(p[0] - dx * (R + 9), p[1] - dy * (R + 9), p[0] + dx * (R + 9), p[1] + dy * (R + 9), 1.6, BLANCO, 0.9, 1.6);      // la grieta, a lo largo del tiro: las mitades salen a lo ancho
    for (const [sg, c] of [[-1, neg], [1, pos]]) { let px = null, py = null; for (let i = 0; i <= 8; i++) { const a = Math.atan2(dy, dx) + sg * (0.25 + 2.64 * i / 8), x = p[0] + Math.cos(a) * (R + 6), y = p[1] + Math.sin(a) * (R + 6); if (px !== null) PIN.linea(px, py, x, y, 2.2, c, 0.95, 2); px = x; py = y; } } } }
// Llamada desde el bucle de las mitades de dibuja.js. Devuelve true si la pintó, así la línea vieja no se pinta encima
function zMitad15(h, S, t) {
  try { const u = (t - h.t0) / 0.45; if (u < 0 || u > 1) return true; if (h.f15q === undefined) { const par = G.mitades.filter(q => q.t0 === h.t0); h.f15q = par.indexOf(h) === 0 ? -1 : 1; }
    const K = f15Col(), p = S(pies(h.x, h.y, 0.8)), q = S(pies(h.x - h.vx * 0.05, h.y - h.vy * 0.05, 0.8)), L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, dx = (p[0] - q[0]) / L, dy = (p[1] - q[1]) / L;
    const k = 1 - u * u * u, R = 15 - 3 * u, c = f15F(h.f15q < 0 ? K.neg.luz : K.pos.luz), Zc = f15F(K.z), a0 = Math.atan2(dy, dx), orden = pies(h.x, h.y, 0)[1];
    if (h.ve) { const P = [p], C = [[Zc[0] * 0.9 + 0.1, Zc[1] * 0.9 + 0.1, Zc[2] * 0.9 + 0.1, 0.95 * k]];      // la media esfera, con la cara plana hacia atrás
      for (let i = 0; i <= 12; i++) { const a = a0 - Math.PI / 2 + Math.PI * i / 12; P.push([p[0] + Math.cos(a) * R, p[1] + Math.sin(a) * R]); const l = clamp(0.5 - 0.5 * (Math.cos(a) * 0.55 + Math.sin(a) * 0.7), 0, 1); C.push([Zc[0] * (0.45 + 0.55 * l), Zc[1] * (0.45 + 0.55 * l), Zc[2] * (0.5 + 0.5 * l), 0.95 * k]); }
      PIN.abanico(P, C, orden, 0);
      for (let i = 0; i < 12; i++) { const a = P[i + 1], b = P[i + 2]; PIN.linea(a[0], a[1], b[0], b[1], 2.6, c, k, 2.6); }      // el filo de su carga
      PIN.linea(P[1][0], P[1][1], P[13][0], P[13][1], 1.6, BLANCO, k, 2);      // la cara del corte
      fxCometa(p[0] - dx * R * 0.3, p[1] - dy * R * 0.3, dx, dy, 26 * (1 - u * 0.5), 5, c, 0.7 * k); foco(p[0] + CX, p[1] + CY, 16, c, 1.1 * k, 0.4); }
    else { let px = null, py = null; for (let i = 0; i <= 12; i++) { const a = a0 - Math.PI / 2 + Math.PI * i / 12, x = p[0] + Math.cos(a) * R, y = p[1] + Math.sin(a) * R; if (px !== null && i % 2) PIN.linea(px, py, x, y, 1, [0.66, 0.7, 0.82], 0.6 * k, 1.5); px = x; py = y; }      // neutrinos. Nada que ver, solo el hueco
      PIN.linea(p[0] - dy * R, p[1] + dx * R, p[0] + dy * R, p[1] - dx * R, 1, [0.66, 0.7, 0.82], 0.5 * k, 1.5, 3, t * 80); }
    return true; } catch (e) { return false; } }

// ---------- los enganches, envolviendo por su nombre y llamando siempre a lo viejo ----------
{ const no = (n, e) => { if (typeof console !== 'undefined') console.warn('foton15, no se envuelve', n, e || ''); };
  try { if (typeof armas9Paso === 'function') { const v = armas9Paso; armas9Paso = function (dt, E) { const r = v(dt, E); try { f15Pernos(); } catch (e) { } return r; }; } else no('armas9Paso'); } catch (e) { no('armas9Paso', e); }
  try { if (typeof pintaArmas9 === 'function') { const v = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bocaX, bocaY) { const r = v(J, t, dtR, pj, bocaX, bocaY);
    const P3 = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; }, mal = (e) => { if (!F15.err) { F15.err = 1; console.warn('foton15', e); } };
    try { f15Pega(); } catch (e) { mal(e); } try { f15PintaPernos(t); } catch (e) { mal(e); } try { f15PintaVertices(t, P3); } catch (e) { mal(e); } try { f15PintaOrbesZ(t, P3); } catch (e) { mal(e); } return r; }; } else no('pintaArmas9'); } catch (e) { no('pintaArmas9', e); }
  try { if (typeof pintaLaser === 'function') { const v = pintaLaser; pintaLaser = function (J, t, dtR, pj, bocaX, bocaY) { try { f15LaserAntes(t); } catch (e) { } v(J, t, dtR, pj, bocaX, bocaY); try { f15LaserDespues(J, t, dtR, pj, bocaX, bocaY); } catch (e) { } }; } else no('pintaLaser'); } catch (e) { no('pintaLaser', e); }
  try { if (typeof pintaGam === 'function') { const v = pintaGam; pintaGam = function (s, t, P3) { try { f15PintaGam(s, t, P3); } catch (e) { v(s, t, P3); } }; } else no('pintaGam'); } catch (e) { no('pintaGam', e); }
  try { if (typeof convierte === 'function') { const v = convierte; convierte = function (x, y, ang) { const A = a9(), n0 = A.tiros.length; v(x, y, ang); try { const K = f15Col(); for (const s of A.tiros.slice(n0)) if (s.k === 'lep') s.col = f15F(s.sg > 0 ? K.e : K.pos.luz); f15Convierte(x, y, ang); } catch (e) { } }; } else no('convierte'); } catch (e) { no('convierte', e); } }

// =====================================================================
// 4. Las fichas, en inglés y con la voz nueva.
const FICHA15 = {
  emisor: { d: 'Fires packets of light. They only hit things with electric charge, so anything neutral lets them straight through.',
    fis: 'Einstein, 1905. Light comes in packets called photons, and a photon only talks to electric charge.' },
  laser: { d: 'Keep it on one target and the beam gets fatter in three steps. Switch targets and it goes thin again.', corto: 'Fattens in three steps on the same target',
    fis: 'One photon makes an atom spit out an exact twin, in step with it. Maiman built the first laser in 1960, from a ruby rod.' },
  pares: { d: 'Splits next to heavy charged things into an electron and a positron', corto: 'Does nothing until it brushes something heavy with charge. Then it splits into an electron and a positron that curl away from each other.',
    ficha: 'A burst of hard light that ignores everything until it brushes something heavy with charge. Then it splits into an electron and a positron that curl away from each other.',
    fis: 'A strong enough photon passing a nucleus can turn into an electron and a positron. Double the nucleus charge and the odds grow four times. That is why lead is used to make pairs.',
    lic: 'Next to a single proton this almost never happens. Here it does.' },
  canonZ: { d: 'A heavy neutral orb that shoves and stuns without changing anything. Then it splits in two, one half each way.', corto: 'Shoves and stuns. Changes nothing',
    fis: 'The Z pushes a particle without changing it. CERN first saw this in 1973. One Z in five ends as two neutrinos, which no detector sees.' },
};
function f15Fichas() {
  for (const id in FICHA15) { const F = FICHA15[id];
    try { if (INSTRUMENTOS[id] && F.d) INSTRUMENTOS[id].d = F.d; } catch (e) { }
    try { if (F.fis && typeof FIS_SERIE !== 'undefined' && id !== 'pares') FIS_SERIE[id] = F.fis; } catch (e) { }
    try { if (typeof INFO_ARMA !== 'undefined') INFO_ARMA[id] = F.ficha || F.d; } catch (e) { }
    try { if (typeof CORTO !== 'undefined' && F.corto && id !== 'pares') CORTO[id] = F.corto; } catch (e) { } }
  try { INV_LINEA.emisor = FICHA15.emisor.d; } catch (e) { }
  try { const A = ARMAS9.pares, F = FICHA15.pares; A.ficha = F.ficha; A.fis = F.fis; A.lic = F.lic; A.corto = F.corto; } catch (e) { } }
if (typeof queueMicrotask === 'function') queueMicrotask(() => { try { f15Fichas(); } catch (e) { if (typeof console !== 'undefined') console.warn('foton15 fichas', e); } });
