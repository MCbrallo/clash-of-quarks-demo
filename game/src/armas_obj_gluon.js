'use strict';

// Los objetos de las armas, las ultis y las habilidades tienen la misma calidad de dibujo que los entes.
// Objetos de este archivo. Gluon whip (latigo, de serie), Jet (chorro, premio del nivel 2), Plasma Pool (plasmaG, premio del nivel 3),
// Colour String (cuerda, cinco sigma del nivel 3), Vine (liana, técnica de la categoría al azar) y el icono del Hadron Shower Launcher
// (granada), que en la demo solo sale en silueta pero se ve.
// Tres partes, todo aquí y sin tocar archivos compartidos.
//   1. Los iconos. Píxel a píxel en un lienzo de 56, con la mano de los entes (contorno de un texel, luz arriba a la izquierda, tres tonos
//      y un brillo, sombra dura en el suelo) y los colores de BIBLIA. Un solo camino. Se pintan en la casilla de 112 de PIEZAS_IMG, que es de
//      donde leen la taquilla, el inventario, el selector, el premio, la pausa de piezas, el HUD y la silueta de la demo.
//   2. Los efectos en partida. Se pintan desde una envoltura de pintaArmas9 y reemplazando por su nombre pintaQgp, pintaGota, pintaCuerdas
//      y trenzaLiana. El daño, la cadencia, la recarga y el alcance no cambian. Solo se mueve lo que se ve.
//   3. Las fichas en inglés con la voz nueva, puestas en marcha sobre las tablas de siempre.
// Sin ventana (los bots de node) no se envuelve nada, así sus medidas no cambian.

// ===================== 1. los iconos =====================
const GL15 = { L: (() => { const v = [-0.55, -0.68, 0.62], n = Math.hypot(...v); return v.map(x => x / n); })(), LIN: '#080a18' };
const gl15Cl = (v, a, b) => v < a ? a : v > b ? b : v;
const gl15H = (a, b) => { const v = Math.sin(a * 12.9898 + (b || 0) * 78.233) * 43758.5453; return v - Math.floor(v); };
function gl15RGB(h) { h = String(h).replace('#', ''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function gl15Mez(a, b, k) { const p = typeof a === 'string' ? gl15RGB(a) : a, q = typeof b === 'string' ? gl15RGB(b) : b; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; }
// Los tonos de un color, como kitTonos del kit, más la línea oscura teñida
function gl15Tonos(col) { return { lin: gl15Mez(col, GL15.LIN, 0.82), osc: gl15Mez(col, '#05081c', 0.45), med: gl15RGB(col), cla: gl15Mez(col, '#ffffff', 0.32), bri: gl15Mez(col, '#ffffff', 0.75) }; }
// Colores de la biblia. Nada escrito a mano. Si el kit aún no está (no pasa en partida) se usan los mismos valores
const gl15B = () => (typeof BIBLIA !== 'undefined' ? BIBLIA : { color: { R: '#ff4646', G: '#46e06a', B: '#4a78ff', C: '#46f0ff', M: '#ff4ae8', Y: '#ffe84a' }, sabor: { s: '#9a5cff' }, fuerza: { gluon: '#7fe39a' }, nucleon: { p: '#ff8a2a', n: '#9aa0b4' }, carga: { pos: { luz: '#ff9a2a' }, neg: { luz: '#2fb8ff' }, neu: { luz: '#b4bcd8' } }, familias: { mesones: { col: '#b68cff' } } });
const gl15Tec = () => (typeof K !== 'undefined' && K.hielo) || '#e0fbff';      // INV_COL de la técnica
const GL15_GOTA = ['#3e0818', '#7a1222', '#bf2a1e', '#ec5a1a', '#ff8e26', '#ffc84a', '#fff0c4'];      // la paleta de la Gota Primordial (GT_PAL de ente_gota.js)
const gl15Gota = () => (typeof GT_PAL !== 'undefined' ? GT_PAL.map(c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('')) : GL15_GOTA);
const GL15_ACERO = '#8c97ab';

// Un lienzo de 56 texeles. px guarda el color de cada texel, som la sombra del suelo aparte
function gl15Lz() { return { W: 56, px: new Array(56 * 56).fill(null), som: new Uint8Array(56 * 56) }; }
// Una forma. dentro(x, y) dice si el centro del texel cae dentro. o.normal(x, y) da la normal para sombrear como un volumen. Sin normal,
// bisel de píxel (luz en el filo de arriba a la izquierda y sombra en el de abajo a la derecha). o.borde pinta su propio filo con la línea
// oscura, así cada pieza se separa de la de detrás como en los entes. o.tono(x, y, T) puede mandar el tono de un texel. o.alfa para lo
// translúcido, que se guarda como color con alfa.
function gl15Forma(Z, caja, dentro, col, o) {
  o = o || {}; const T = typeof col === 'string' ? gl15Tonos(col) : col, W = Z.W, x0 = Math.max(0, Math.floor(caja[0])), y0 = Math.max(0, Math.floor(caja[1])), x1 = Math.min(W - 1, Math.ceil(caja[2])), y1 = Math.min(W - 1, Math.ceil(caja[3]));
  const bw = x1 - x0 + 3, bh = y1 - y0 + 3, m = new Uint8Array(bw * bh), en = (x, y) => { const i = (y - y0 + 1) * bw + (x - x0 + 1); return x >= x0 - 1 && y >= y0 - 1 && x <= x1 + 1 && y <= y1 + 1 && m[i] === 1; };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (dentro(x + 0.5, y + 0.5)) m[(y - y0 + 1) * bw + (x - x0 + 1)] = 1;
  const borde = o.borde !== false, d = borde ? 2 : 1, L = GL15.L;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!en(x, y)) continue; let t;
    if (borde && (!en(x - 1, y) || !en(x + 1, y) || !en(x, y - 1) || !en(x, y + 1))) t = 'lin';
    else if (o.tono) t = o.tono(x + 0.5, y + 0.5, T);
    if (!t && o.normal) { const n = o.normal(x + 0.5, y + 0.5), k = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]; t = k > 0.9 && o.brillo !== false ? 'bri' : k > 0.58 ? 'cla' : k > 0.02 ? 'med' : 'osc'; }
    if (!t) { const ul = !en(x - d, y) || !en(x, y - d), dr = !en(x + d, y) || !en(x, y + d); t = ul && !dr ? 'cla' : dr && !ul ? 'osc' : 'med'; }
    const c = Array.isArray(t) ? t : T[t]; if (!c) continue; const al = o.alfaF ? o.alfaF(x + 0.5, y + 0.5) : o.alfa; Z.px[y * W + x] = al !== undefined ? [c[0], c[1], c[2], al] : c; }
}
// Formas de siempre
function gl15Bola(Z, cx, cy, r, col, o) { o = o || {}; gl15Forma(Z, [cx - r - 1, cy - r - 1, cx + r + 1, cy + r + 1], (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r, col, Object.assign({ normal: (x, y) => { const nx = (x - cx) / r, ny = (y - cy) / r; return [nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))]; } }, o)); }
function gl15Elipse(Z, cx, cy, rx, ry, col, o) { o = o || {}; gl15Forma(Z, [cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1], (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, col, Object.assign({ normal: (x, y) => { const nx = (x - cx) / rx, ny = (y - cy) / ry; return [nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))]; } }, o)); }
// Distancia de un punto a un tramo, con el lado y el parámetro
function gl15Seg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1, s = gl15Cl(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1), qx = ax + dx * s, qy = ay + dy * s; return { d: Math.hypot(px - qx, py - qy), ox: px - qx, oy: py - qy, s }; }
// Un tubo por una línea de puntos [x, y, ...], de radio r (o r(s) a lo largo). Sombreado como un cilindro
function gl15Tubo(Z, P, r, col, o) {
  o = o || {}; const rf = typeof r === 'function' ? r : () => r; let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9, R = 0; for (let i = 0; i < P.length; i += 2) { xa = Math.min(xa, P[i]); xb = Math.max(xb, P[i]); ya = Math.min(ya, P[i + 1]); yb = Math.max(yb, P[i + 1]); }
  for (let i = 0; i <= 10; i++) R = Math.max(R, rf(i / 10));
  const n = P.length / 2 - 1, cerca = (x, y) => { let b = null; for (let i = 0; i < n; i++) { const q = gl15Seg(x, y, P[i * 2], P[i * 2 + 1], P[i * 2 + 2], P[i * 2 + 3]); q.u = (i + q.s) / n; q.rr = rf(q.u); if (!b || q.d - q.rr < b.d - b.rr) b = q; } return b; };
  gl15Forma(Z, [xa - R - 1, ya - R - 1, xb + R + 1, yb + R + 1], (x, y) => { const q = cerca(x, y); return q.d <= q.rr; }, col, Object.assign({ normal: (x, y) => { const q = cerca(x, y), k = q.d / (q.rr || 1), nx = q.ox / (q.d || 1) * k, ny = q.oy / (q.d || 1) * k; return [nx, ny, Math.sqrt(Math.max(0, 1 - k * k))]; } }, o));
}
// Un tubo con un aro de otro color entre s0 y s1 a lo largo, para los aros del Gluon en los cuerpos
function gl15TuboAro(Z, x0, y0, x1, y1, r, col, aro, s0, s1) { const T = gl15Tonos(aro), dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy;
  gl15Tubo(Z, [x0, y0, x1, y1], r, col, { tono: (x, y) => { const s = ((x - x0) * dx + (y - y0) * dy) / l2; if (s < s0 || s > s1) return null; const n = gl15Seg(x, y, x0, y0, x1, y1), k = (n.ox * -0.6 + n.oy * -0.8) / r; return k > 0.35 ? T.cla : k < -0.35 ? T.osc : T.med; } }); }
function gl15Poli(Z, pts, col, o) { let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9; for (let i = 0; i < pts.length; i += 2) { xa = Math.min(xa, pts[i]); xb = Math.max(xb, pts[i]); ya = Math.min(ya, pts[i + 1]); yb = Math.max(yb, pts[i + 1]); }
  const dentro = (x, y) => { let c = false; for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) { const xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  gl15Forma(Z, [xa, ya, xb, yb], dentro, col, o); }
function gl15Pon(Z, x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < Z.W && y < Z.W) Z.px[y * Z.W + x] = typeof c === 'string' ? gl15RGB(c) : c; }
// Un quark. Bola pequeña del color de su carga de color, con su brillo. Los anticolores para el antiquark
function gl15Quark(Z, x, y, r, cc) { gl15Bola(Z, x, y, r, gl15B().color[cc]); }
// La sombra del suelo, dura, en elipse. Se pinta debajo de todo
function gl15Sombra(Z, cx, cy, rx, ry) { for (let y = 0; y < Z.W; y++) for (let x = 0; x < Z.W; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) Z.som[y * Z.W + x] = ((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 0.45 ? 2 : 1; }
// El contorno de fuera. Todo texel vacío pegado a uno lleno se vuelve la línea oscura. Es lo que da la silueta limpia
function gl15Contorno(Z) { const W = Z.W, on = Z.px.map(c => !!c && (c[3] === undefined || c[3] > 0.5)), lin = gl15RGB(GL15.LIN);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (on[i]) continue; if ((x > 0 && on[i - 1]) || (x < W - 1 && on[i + 1]) || (y > 0 && on[i - W]) || (y < W - 1 && on[i + W])) Z.px[i] = lin; } }
// Vuelca el lienzo en un contexto de 56
function gl15Vuelca(Z, q) { const W = Z.W, img = q.createImageData(W, W), D = img.data;
  for (let i = 0; i < W * W; i++) { const c = Z.px[i], o = i * 4; if (c) { const a = c[3] === undefined ? 1 : c[3]; D[o] = c[0]; D[o + 1] = c[1]; D[o + 2] = c[2]; D[o + 3] = Math.round(255 * a); } else if (Z.som[i]) { D[o] = 6; D[o + 1] = 8; D[o + 2] = 22; D[o + 3] = Z.som[i] === 2 ? 170 : 110; } }
  q.putImageData(img, 0, 0); }

// ----- los seis dibujos -----
const GL15_ICONOS = {
  // Gluon whip. Un mango con el color del Gluon y tres cuerdas de color, roja, verde y azul, trenzadas sobre su tubo de flujo. Acaba en tres
  // garras de color que agarran un quark. La silueta es un mango y un latigazo en S
  latigo(Z) { const B = gl15B(), g = B.fuerza.gluon, C = B.color;
    gl15Sombra(Z, 28, 49, 22, 5);
    const K = [21, 34, 30, 33, 39, 29, 43, 20, 38, 12, 30, 13, 27, 21, 34, 27, 44, 24, 51, 12], P = [];      // un lazo y el latigazo
    const cur = (s) => { const n = K.length / 2 - 1, f = Math.min(n - 1e-6, s * n), i = Math.floor(f), u = f - i, p0 = [K[Math.max(0, i - 1) * 2], K[Math.max(0, i - 1) * 2 + 1]], p1 = [K[i * 2], K[i * 2 + 1]], p2 = [K[i * 2 + 2], K[i * 2 + 3]], p3 = [K[Math.min(n, i + 2) * 2], K[Math.min(n, i + 2) * 2 + 1]];
      const cr = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u); return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])]; };
    for (let i = 0; i <= 40; i++) { const p = cur(i / 40); P.push(p[0], p[1]); }
    gl15Tubo(Z, P, (s) => 4.6 - 1.8 * s, '#2f6a44', { borde: true });                                               // el tubo de flujo, debajo de las cuerdas
    ['R', 'G', 'B'].forEach((cc, h) => { const Q = []; for (let i = 0; i <= 60; i++) { const s = i / 60, p = cur(s), q = cur(Math.min(1, s + 0.01)), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l, ny = (q[0] - p[0]) / l, o = Math.sin(s * 30 + h * 2.094) * (2.7 - 1.5 * s); Q.push(p[0] + nx * o, p[1] + ny * o); }
      gl15Tubo(Z, Q, 1.35, C[cc], { borde: false, brillo: false }); });
    const e = cur(1); [[-1.9, 'R'], [-0.9, 'G'], [0.1, 'B']].forEach(([a, cc]) => { const x = e[0] + Math.cos(a) * 4.5, y = e[1] + Math.sin(a) * 4.5; gl15Bola(Z, x, y, 2.6, C[cc]); });      // tres garras de color
    gl15Tubo(Z, [5, 48, 16, 38], 5, '#3b4458');                                                                      // el mango
    for (const s of [0.2, 0.5, 0.8]) { const x = 5 + 11 * s, y = 48 - 10 * s; gl15Tubo(Z, [x - 2, y - 2.2, x + 2, y + 2.2], 1.3, g, { borde: false }); }      // los anillos verdes del agarre
    gl15Bola(Z, 19, 35, 6, g);                                                                                       // la boca
    gl15Bola(Z, 19.5, 34.5, 2.6, '#f2fff4', { brillo: false });
    gl15Contorno(Z); },
  // Jet. Un emisor corto y del cono sale el chorro de quark como el ente del nivel 2. La cabeza roja del quark va delante, los hadrones se
  // quedan atrás en el cono, los lentos primero, y los filos del cono van a trazos de cinco texeles
  chorro(Z) { const B = gl15B(), g = B.fuerza.gluon;
    gl15Sombra(Z, 27, 49, 23, 5);
    const ax = 22, ay = 33, ang = -0.42, ab = 0.4, L = 34, pt = (s, w) => [ax + Math.cos(ang) * s - Math.sin(ang) * w, ay + Math.sin(ang) * s + Math.cos(ang) * w];
    for (const sg of [-1, 1]) for (let s = 4; s < L + 1; s += 1) { if (Math.floor(s / 5) % 2) continue; const p = pt(s, sg * Math.tan(ab) * s); gl15Forma(Z, [p[0] - 2, p[1] - 2, p[0] + 2, p[1] + 2], (x, y) => Math.hypot(x - p[0], y - p[1]) <= 1.3, '#ffb070', { borde: false, tono: () => 'med' }); }      // los filos a trazos de cinco texeles, como el ente
    const H = [[0.38, 0.25, 'mes', 1], [0.55, -0.55, 'gris', -1], [0.66, 0.45, 'mes', -1], [0.82, -0.1, 'mes', 1], [0.95, 0.62, 'k', 1], [0.96, -0.7, 'mes', -1]];      // los hadrones, los lentos atrás. Las cargas suman cero
    const bolas = []; for (const [f, w, k, q] of H) { const d = L * f, p = pt(d, w * Math.tan(ab) * d), col = k === 'k' ? B.sabor.s : k === 'gris' ? B.nucleon.n : B.familias.mesones.col;
      gl15Tubo(Z, [ax + 4, ay - 1.5, p[0], p[1]], 0.85, '#ff9ab0', { borde: false, tono: (x, y) => Math.hypot(x - ax, y - ay) < d * 0.55 ? 'cla' : 'med' });      // la traza de cada hadrón, como en el detector
      bolas.push([p, col, q]); }
    for (const [p, col, q] of bolas) { gl15Bola(Z, p[0], p[1], 3.2, col); gl15Pon(Z, p[0] + 1, p[1] + 1, q > 0 ? B.carga.pos.luz : B.carga.neg.luz); }
    gl15TuboAro(Z, 5, 45, 17, 37.5, 6, '#4a5368', g, 0.3, 0.5);                                                       // el cuerpo con el aro del Gluon
    gl15Bola(Z, 21, 33.5, 6.5, '#ff4a5a');                                                                            // la cabeza del quark, roja y caliente
    gl15Bola(Z, 20, 32.5, 2.6, '#fff4e8', { brillo: false });
    gl15Contorno(Z); },
  // Colour String. Un quark rojo y su antiquark cian atados por el tubo de color, recto y tenso, de ancho fijo como el de verdad. Brilla más
  // cerca de la rotura y tiene la marca de rotura en medio, con el par nuevo que asoma
  cuerda(Z) { const B = gl15B(), g = B.fuerza.gluon, C = B.color;
    gl15Sombra(Z, 28, 48, 23, 4.5);
    const ya = 28, xa = 11, xb = 45;
    gl15Tubo(Z, [xa, ya, 25, ya - 0.5], 5, g); gl15Tubo(Z, [31, ya - 0.5, xb, ya], 5, g);                                                   // el tubo, partido en la rotura
    for (let x = xa + 6; x <= xb - 6; x++) { if (x > 24 && x < 32) continue; gl15Pon(Z, x, ya - 1, x % 3 ? '#e4ffe8' : '#ffffff'); gl15Pon(Z, x, ya, '#c8ffd4'); }      // el núcleo caliente
    for (let x = xa + 8; x <= xb - 8; x += 4) { if (x > 22 && x < 34) continue; gl15Pon(Z, x, ya - 6, '#b8f5c8'); gl15Pon(Z, x + 1, ya + 6, '#b8f5c8'); }      // la vibración de la cuerda tensa
    // la rotura. Un chispazo blanco en zigzag y el par nuevo, un quark verde y su antiquark magenta
    for (const [x, y] of [[27, 22], [28, 23], [27, 24], [28, 25], [29, 26], [28, 27], [29, 28], [28, 29], [29, 30], [30, 31], [29, 32], [30, 33], [29, 34]]) gl15Pon(Z, x, y, '#fffbe0');
    gl15Quark(Z, 25, 28.5, 2.6, 'G'); gl15Quark(Z, 32, 27.5, 2.6, 'M');
    gl15Bola(Z, xa, ya + 1, 8.5, C.R); gl15Bola(Z, xb, ya, 8.5, C.C);                                                                       // el quark y el antiquark
    gl15Contorno(Z); },
  // Plasma Pool. La Gota Primordial en pequeño. Una gota caliente, blanca en el centro y carmesí en el borde, con los quarks sueltos dentro,
  // un gluon que los une un momento y el brillo de líquido arriba a la izquierda. Debajo, el charco que deja
  plasmaG(Z) { const P = gl15Gota(), B = gl15B(), C = B.color;
    gl15Sombra(Z, 28, 49, 23, 4.5);
    const zona = (r, n) => r > 0.93 ? 1 : r > 0.78 ? 2 : r > 0.6 ? 3 : r > 0.4 ? 4 : r > 0.2 ? 5 : 6;
    gl15Elipse(Z, 28, 45, 23, 6.5, '#ec5a1a', { tono: (x, y) => { const r = Math.hypot((x - 26) / 23, (y - 44.5) / 6.5); return gl15RGB(P[Math.max(1, zona(r) - 1)]); } });      // el charco
    const cx = 28, cy = 28, R = 12.5, dentro = (x, y) => { if ((x - cx) ** 2 + (y - cy) ** 2 <= R * R) return true; const k = (cy - y) / 17; return y < cy && y > cy - 19 && Math.abs(x - cx - 1.5 * k) <= R * (1 - k) * Math.sqrt(Math.max(0, 1 - k * 0.2)); };
    gl15Forma(Z, [cx - R - 2, cy - 21, cx + R + 2, cy + R + 2], dentro, '#ec5a1a', { tono: (x, y) => { const r = Math.hypot(x - cx + 2.5, y - cy + 2) / (R + 3); let i = zona(r); const b = gl15Seg(x, y, cx - 5, cy - 8, cx - 3, cy - 12).d; if (b < 1.6) return [255, 255, 250]; return gl15RGB(P[i]); } });
    // los quarks sueltos y un gluon que une dos
    const Q = [[22, 31, 'R'], [33, 26, 'G'], [27, 35, 'B'], [31, 33, 'C'], [24, 24, 'Y'], [35, 31, 'M']];
    for (let s = 0; s <= 1; s += 0.12) gl15Pon(Z, 22 + (31 - 22) * s, 31 + (33 - 31) * s + Math.sin(s * 9) * 0.8, s * 10 % 2 < 1 ? '#5ae07a' : '#b8ffc4');
    for (const [x, y, cc] of Q) { gl15Forma(Z, [x - 2, y - 2, x + 2, y + 2], (px, py) => Math.abs(px - x) <= 1.6 && Math.abs(py - y) <= 1.6, C[cc], { borde: true }); }
    gl15Pon(Z, 34, 26, gl15B().sabor.s);
    for (const [x, y] of [[20, 12], [36, 15], [17, 39], [41, 41]]) { gl15Pon(Z, x, y, '#ffd890'); gl15Pon(Z, x + 1, y, '#ff9a3a'); }      // gotas que saltan al hervir
    gl15Contorno(Z); },
  // Vine. El mango de la técnica, en el color de la técnica, y una cuerda trenzada de color tensa hasta un hadrón pesado. La garra lo agarra
  // y las flechas dicen quién se mueve, tú hacia él
  liana(Z) { const B = gl15B(), C = B.color, tec = gl15Tec();
    gl15Sombra(Z, 27, 49, 23, 5);
    const ax = 12, ay = 42, hx = 31, hy = 25, cx = 42, cy = 15, R = 11;
    gl15Tubo(Z, [ax, ay, hx, hy], 3.6, '#24323e', { borde: true });                                                                       // el tubo de la cuerda
    ['R', 'G', 'B'].forEach((cc, h) => { const Q = []; for (let i = 0; i <= 30; i++) { const s = i / 30, o = Math.sin(s * 18 + h * 2.094) * 2.1, nx = 0.67, ny = 0.74; Q.push(ax + (hx - ax) * s + o * nx, ay + (hy - ay) * s + o * ny); } gl15Tubo(Z, Q, 1.2, C[cc], { borde: false, brillo: false }); });
    gl15Bola(Z, cx, cy, R, B.nucleon.p);                                                                                                // lo pesado, un barión con sus tres quarks
    gl15Quark(Z, 39, 11, 2.2, 'R'); gl15Quark(Z, 46, 13, 2.2, 'G'); gl15Quark(Z, 42, 19, 2.2, 'B');
    for (const a of [1.75, 2.36, 2.97]) { const x0 = cx + Math.cos(a) * (R + 1.2), y0 = cy + Math.sin(a) * (R + 1.2), x1 = cx + Math.cos(a + (a - 2.36) * 0.9 + 0.0) * (R - 3), y1 = cy + Math.sin(a + (a - 2.36) * 0.9) * (R - 3);
      gl15Tubo(Z, [hx, hy, x0, y0, x0 + (x1 - x0) * 0.5, y0 + (y1 - y0) * 0.5], 1.8, tec); }      // la garra de tres dedos
    gl15Bola(Z, hx, hy, 3.2, tec);
    gl15Tubo(Z, [4, 49, 12, 42], 4.6, tec);                                                                                             // el mango
    gl15Tubo(Z, [6, 47.3, 8, 45.5], 4.8, '#5a6a80', { borde: true });
    gl15Contorno(Z); },
  // Hadron Shower Launcher (granada). La bala de wolframio y la cascada de hadrones que sale de ella y crece hacia delante, de una en dos,
  // de dos en cuatro y de cuatro en ocho, como en un calorímetro. Un tercio son fotones, en amarillo
  granada(Z) { const B = gl15B(), g = B.fuerza.gluon;
    gl15Sombra(Z, 27, 49, 23, 5);
    const ramas = [], h = (i) => gl15H(i, 3.1); let n = 0;
    const rama = (x, y, a, l, d) => { const x1 = x + Math.cos(a) * l, y1 = y + Math.sin(a) * l; ramas.push([x, y, x1, y1, d]); if (d < 3) { rama(x1, y1, a - 0.42 + 0.1 * (h(n++) - 0.5), l * 0.86, d + 1); rama(x1, y1, a + 0.42 + 0.1 * (h(n++) - 0.5), l * 0.86, d + 1); } };
    rama(23, 32, -0.72, 8.5, 0);
    for (const [x0, y0, x1, y1, d] of ramas) gl15Tubo(Z, [x0, y0, x1, y1], 3 - d * 0.5, d === 0 ? '#ffd9a0' : d === 1 ? '#ffb060' : '#ff9a4a', { borde: true });
    ramas.filter(r => r[4] === 3).forEach((r, i) => { const col = i % 3 === 2 ? '#ffe84a' : i % 2 ? B.familias.mesones.col : B.nucleon.p; gl15Bola(Z, r[2], r[3], 2.8, col); });      // un tercio son fotones, en amarillo
    gl15TuboAro(Z, 6, 44, 19, 34, 6.5, '#4f5668', g, 0.38, 0.52);                                                          // la bala de wolframio, con su aro del Gluon
    gl15Bola(Z, 21, 33, 4, '#fff0c4', { brillo: false });
    gl15Contorno(Z); },
};
// El dibujo de un objeto en un contexto de 56, para las tablas de dibujos de armas9.js y de las armas de área
function gl15Icono(id, q) { const f = GL15_ICONOS[id]; if (!f) return false; const Z = gl15Lz(); f(Z); gl15Vuelca(Z, q); return true; }
// Los pinta en su casilla de 112 de PIEZAS_IMG, al doble y sin suavizar. Cada vez que alguien cambia la tira (armas9, armas de cuerpo a
// cuerpo y técnicas la rehacen al cargar) se vuelve a pintar. La pieza pintada de Blender del látigo, el chorro y la liana queda debajo
const GL15_IDS = ['latigo', 'chorro', 'liana', 'cuerda', 'plasmaG', 'granada'];
const GL15_PINTADA = new WeakSet();
function gl15Tira() {
  let img = null; try { img = PIEZAS_IMG; } catch (e) { return; } if (!img || typeof img.getContext !== 'function' || GL15_PINTADA.has(img) || typeof H_OBJ === 'undefined') return;
  const g = img.getContext('2d'), s = document.createElement('canvas'); s.width = s.height = 56; const q = s.getContext('2d');
  for (const id of GL15_IDS) { const ix = PIEZA_ORDEN.indexOf(H_OBJ[id] || ''); if (ix < 0) continue; q.clearRect(0, 0, 56, 56); if (!gl15Icono(id, q)) continue; g.clearRect(ix * 112, 0, 112, 112); g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 56, 56, ix * 112, 0, 112, 112); }
  GL15_PINTADA.add(img); try { for (const k in H_OBJ_C) if (GL15_IDS.some(id => k.startsWith(id))) delete H_OBJ_C[k]; } catch (e) { }
}
if (typeof window !== 'undefined') {
  if (typeof DIBUJO9 !== 'undefined') { DIBUJO9.cuerda = (q) => gl15Icono('cuerda', q); DIBUJO9.plasmaG = (q) => gl15Icono('plasmaG', q); }
  if (typeof DIBUJO_AR !== 'undefined') DIBUJO_AR.granada = (q) => gl15Icono('granada', q);
  setInterval(gl15Tira, 400);
}

// ===================== 2. los efectos en partida =====================
const GL15_FX = { chorros: [], G: null, dur: 0.5, crece: 0.16 };
const gl15S = () => { if (GL15_FX.G !== G) { GL15_FX.G = G; GL15_FX.chorros = []; } return GL15_FX; };
const gl15F = (h) => gl15RGB(h).map(v => v / 255);
const gl15P3 = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };

// ----- Jet -----
// El disparo es el de siempre (DISPARA.chorro hace el daño en el acto). Lo que deja para pintar se pasa a esta lista, que se pinta aquí
// con la lengua del Chorro de quark. El cono mide lo que pega de verdad (medio ancho 0,5 + 0,18 s, como en juego.js). Cada rotura abre un
// cono nuevo desde lo que rompió, con su destello y dos ramas, y deja hadrones pequeños que siguen hacia delante. La carga de cada pareja
// suma cero y uno de cada siete es un kaón, como los del ente (QJ_MULT, multiplicidades del Z del PDG)
function gl15Chorro(J, I) {
  const n0 = G.chorros.length; GL15_ORIG.chorro.call(DISPARA, J, I); const S = gl15S(), nuevos = G.chorros.splice(n0);
  for (const c of nuevos) { const n = Math.max(0, Math.round((c.t0 - G.t) / 0.07)); S.chorros.push({ x: c.x, y: c.y, an: c.an, l: c.l, t0: c.t0, n, sem: (c.t0 * 97.3 + n * 13.1) % 1000 }); }
}
function gl15PintaChorros(t) {
  const S = gl15S(), B = gl15B(), kK = typeof QJ_MULT !== 'undefined' ? (QJ_MULT['K+'] + QJ_MULT.K0) / QJ_MULT_T : 0.14, mes = gl15F(B.familias.mesones.col), kao = gl15F(B.sabor.s), pos = gl15F(B.carga.pos.luz), neg = gl15F(B.carga.neg.luz), filo = [1, 0.62, 0.36], cab = [1, 0.3, 0.38];
  S.chorros = S.chorros.filter(c => t - c.t0 < GL15_FX.dur);
  for (const c of S.chorros) { const u = (t - c.t0) / GL15_FX.dur; if (u < 0) continue; const k = u < 0.6 ? 1 : 1 - (u - 0.6) / 0.4, e = gl15Cl((t - c.t0) / GL15_FX.crece, 0, 1), sale = 1 - (1 - e) * (1 - e);
    const ux = Math.cos(c.an), uy = Math.sin(c.an), nx = -uy, ny = ux, ramas = c.n ? [-0.09, 0.09] : [0];
    const W = (s) => 0.5 + 0.18 * s;      // medio ancho de lo que pega, en metros
    for (const dA of ramas) { const a = c.an + dA, vx = Math.cos(a), vy = Math.sin(a), L = c.l * sale, o = gl15P3(c.x, c.y, 0.9), f = gl15P3(c.x + vx * L, c.y + vy * L, 0.9), ls = Math.hypot(f[0] - o[0], f[1] - o[1]) || 1;
      if (L > 0.3) { const w1 = gl15P3(c.x + vx * L - vy * W(L) / ramas.length, c.y + vy * L + vx * W(L) / ramas.length, 0.9), ws = Math.hypot(w1[0] - f[0], w1[1] - f[1]);
        for (let j = 1; j <= 9; j++) { const sj = L * j / 9.5, q = gl15P3(c.x + vx * sj, c.y + vy * sj, 0.9), wq = gl15P3(c.x + vx * sj - vy * W(sj) / ramas.length, c.y + vy * sj + vx * W(sj) / ramas.length, 0.9), wr = Math.hypot(wq[0] - q[0], wq[1] - q[1]); PIN.mancha(q[0], q[1], wr * 1.05, wr * 1.05, j < 4 ? [1, 0.3, 0.4] : [0.85, 0.3, 0.55], (0.3 - 0.018 * j) * k, 1.3); }      // el cono, del ancho de lo que pega
        for (const sg of [-1, 1]) { const p0 = gl15P3(c.x + vx * 0.3 - vy * sg * W(0.3) / ramas.length, c.y + vy * 0.3 + vx * sg * W(0.3) / ramas.length, 0.9), p1 = gl15P3(c.x + vx * L - vy * sg * W(L) / ramas.length, c.y + vy * L + vx * sg * W(L) / ramas.length, 0.9);
          PIN.linea(p0[0], p0[1], p1[0], p1[1], 2, filo, 0.75 * k, 1.1, 5, t * 40); } }      // los filos a trazos, como el ente
      // la cabeza del quark delante, que al llegar al final se cierra en el último hadrón
      if (e < 1 || u < 0.45) { const hk = e < 1 ? 1 : 1 - (u - GL15_FX.crece / GL15_FX.dur) / (0.45 - GL15_FX.crece / GL15_FX.dur); if (hk > 0) { fxCometa(f[0], f[1], (f[0] - o[0]) / ls, (f[1] - o[1]) / ls, Math.min(ls, 46), 5, cab, hk * k, { chispas: 0.4 }); foco(f[0] + CX, f[1] + CY, 20, cab, 1.1 * hk * k, 0.4); } } }
    // los hadrones. Nacen cuando la cabeza pasa y siguen hacia delante, los primeros más lentos
    const nh = c.n ? 4 : 7;
    for (let i = 0; i < nh; i++) { const si = c.l * (i + 1) / (nh + 1), ti = c.t0 + GL15_FX.crece * si / c.l; if (t < ti) continue; const h = gl15H(i, c.sem), ra = ramas[i % ramas.length], v = 1.2 + 5 * (i / nh) + 1.5 * h, s = si + v * (t - ti), lat = (gl15H(i, c.sem + 3) * 2 - 1) * W(si) * 0.7 / ramas.length + ra * s;
      const p = gl15P3(c.x + ux * s + nx * lat, c.y + uy * s + ny * lat, 0.9), kaon = gl15H(i, c.sem + 7) < kK, q = i % 2 ? -1 : 1, nace = gl15Cl((t - ti) / 0.08, 0, 1), al = k * nace;
      PIN.mancha(p[0], p[1], 11, 11, kaon ? kao : mes, 0.8 * al, 1.6); PIN.disco(p[0], p[1], 4.2, kaon ? kao : mes, al); PIN.anillo(p[0], p[1], 4.2, 1.4, q > 0 ? pos : neg, al); PIN.punto(p[0] - 1, p[1] - 1, BLANCO, al, 1.6);
      if (nace < 1) PIN.mancha(p[0], p[1], 10, 10, [1, 0.9, 0.95], (1 - nace) * k, 1.4); }      // cada hadrón sale con un chispazo, donde se rompe la cuerda
    // la boca o la rotura
    const o = gl15P3(c.x, c.y, 0.9); if (u < 0.35) { const kk = 1 - u / 0.35;
      if (c.n) { PIN.mancha(o[0], o[1], 26 * kk + 6, 26 * kk + 6, [0.85, 1, 0.9], 0.9 * kk, 1.4); PIN.anilloVivo(o[0], o[1], 4 + 18 * (1 - kk), 2, QG, kk); for (const sg of [-1, 1]) { const b = gl15P3(c.x - uy * sg * 0.9, c.y + ux * sg * 0.9, 0.9); fxBanda(o[0], o[1], b[0], b[1], 3 * kk, QG, kk); } }      // la cuerda que se rompe y da el par nuevo
      else { PIN.mancha(o[0], o[1], 24 * kk + 8, 24 * kk + 8, cab, 0.85 * kk, 1.7); PIN.mancha(o[0], o[1], 9, 9, BLANCO, kk, 1.2); }
      foco(o[0] + CX, o[1] + CY, 24, c.n ? QG : cab, 1.5 * kk, 0.5); }
  }
}

// ----- Plasma Pool -----
// La gota que vuela y el charco hablan la lengua de la Gota Primordial. Paleta de GT_PAL, del carmesí del borde frío al blanco del centro
// caliente. La superficie respira con el hervor de la Gota (2,4 s). Los quarks sueltos nadan y un gluon une dos un momento. Al final se
// enfría y le sale la costra oscura de hadrones. El aviso es el filo del charco, que se lee siempre, y el anillo de donde va a caer
function gl15PintaGota(gt, t, P3) {
  const Pg = gl15Gota().map(gl15F), C = gl15B().color, u = gl15Cl((t - gt.t0) / gt.dur, 0, 1), x = gt.x0 + (gt.x1 - gt.x0) * u, y = gt.y0 + (gt.y1 - gt.y0) * u, z = 0.9 + 3.2 * 4 * u * (1 - u) - 0.9 * u, p = P3(x, y, z), s = P3(x, y, 0), d = P3(gt.x1, gt.y1, 0);
  const R = 2.8 * M.PXM; PIN.sombra(d[0], d[1], R * 0.9, R * 0.9 * M.SE, 0.25 * u); PIN.anillo(d[0], d[1], R * (1.15 - 0.15 * u), 1.6, Pg[4], 0.35 + 0.5 * u, true);      // donde va a caer, en el suelo
  PIN.sombra(s[0], s[1], 6 + 6 * u, 3 + 2 * u, 0.4);
  { const w = Math.max(0, u - 0.12), q = P3(gt.x0 + (gt.x1 - gt.x0) * w, gt.y0 + (gt.y1 - gt.y0) * w, 0.9 + 3.2 * 4 * w * (1 - w) - 0.9 * w), L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; fxCometa(p[0], p[1], (p[0] - q[0]) / L, (p[1] - q[1]) / L, L + 4, 5, Pg[3], 0.9, { chispas: 0.6, colC: Pg[6] }); }
  PIN.mancha(p[0], p[1], 15, 15, Pg[2], 0.95, 1.6); PIN.disco(p[0], p[1], 7.5, Pg[3], 1); PIN.disco(p[0] - 0.8, p[1] - 0.8, 5, Pg[5], 1); PIN.disco(p[0] - 1.5, p[1] - 1.6, 2.4, Pg[6], 1);
  for (let i = 0; i < 3; i++) { const a = t * 14 + i * 2.094; PIN.disco(p[0] + Math.cos(a) * 3.6, p[1] + Math.sin(a) * 3.6, 1.5, gl15F(C['RGB'[i]]), 1); }
  foco(p[0] + CX, p[1] + CY, 20, Pg[4], 1.2, 0.4);
}
function gl15PintaQgp(z, t, dtR, P3) {
  const Pg = gl15Gota().map(gl15F), B = gl15B(), C = B.color, ed = t - z.t0, entra = Math.min(1, ed / 0.2), fin = gl15Cl((z.dur - ed) / 0.6, 0, 1), k = entra * fin, frio = 1 - gl15Cl((z.dur - ed) / 1.1, 0, 1), g = P3(z.x, z.y, 0), SE = M.SE;
  const res = 1 + 0.045 * Math.sin(t * 2 * Math.PI / 2.4), R = z.r * M.PXM * (0.55 + 0.45 * entra) * res;      // respira como la Gota
  PIN.sombra(g[0], g[1], R * 1.02, R * SE * 1.02, 0.45 * k);
  // las bandas de calor, del borde al centro. El centro caliente se mece
  const hx = Math.sin(t * 1.3) * R * 0.12, hy = Math.cos(t * 1.1) * R * 0.08 * SE, BAN = [[1, 2], [0.84, 3], [0.66, 4], [0.46, 5], [0.24, 6]];
  for (const [f, i] of BAN) { const j = Math.max(1, Math.round(i - frio * 4.5)), cx = g[0] + hx * (1 - f), cy = g[1] + hy * (1 - f), al = (i === 2 ? 0.4 : i === 6 ? 0.45 : 0.6) * k * (1 - 0.25 * frio);
    for (let q = 0; q < 3; q++) { const a = q * 2.094 + t * (0.7 + 0.2 * i) * (i % 2 ? 1 : -1), w = R * f * (i === 1 ? 0.03 : 0.09); PIN.disco(cx + Math.cos(a) * w, cy + Math.sin(a) * w * SE, R * f * (q ? 0.94 : 1), Pg[j], q ? al * 0.5 : al); } }      // bandas que no son círculos perfectos, el líquido se mueve
  // los bultos que hierven por la superficie
  for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.4 + 0.35 * Math.sin(t * 2.6 + i * 1.7), rr = R * (0.55 + 0.12 * Math.sin(t * 3.1 + i)), x = g[0] + Math.cos(a) * rr, y = g[1] + Math.sin(a) * rr * SE, w = R * (0.2 + 0.05 * Math.sin(t * 5 + i * 2));
    PIN.mancha(x, y, w, w * SE, Pg[Math.max(2, 5 - Math.round(frio * 3))], 0.55 * k, 1.5); }
  PIN.anillo(g[0], g[1], R, 2.8, Pg[1], 0.95 * k); PIN.anillo(g[0], g[1], R - 3, 1.4, Pg[5], (0.7 - 0.3 * frio) * k);      // el filo del charco, que es su aviso
  // los quarks sueltos, de color y anticolor, y un gluon que une dos un momento y se rompe
  const pts = []; for (let i = 0; i < 12; i++) { const w = 0.5 + 0.08 * (i % 5), s = i * 1.731, rad = R * 0.78 * Math.sqrt(gl15H(i, 3) * 0.7 + 0.3 * (0.5 + 0.5 * Math.sin(t * w + s))), a = i * 2.4 + t * w * (i % 2 ? 1 : -1); pts.push([g[0] + Math.cos(a) * rad, g[1] + Math.sin(a) * rad * SE, 'RGBCMY'[i % 6]]); }
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const A = pts[i], Bp = pts[j]; if (Math.hypot(A[0] - Bp[0], A[1] - Bp[1]) > 22 || gl15H(i * 7 + j, Math.floor(t * 2.3)) > 0.35) continue; PIN.linea(A[0], A[1], Bp[0], Bp[1], 1.3, [0.55, 1, 0.65], 0.85 * k * (1 - frio), 1.6, 2, t * 30); }
  for (const [x, y, cc] of pts) { PIN.mancha(x, y, 7, 7, gl15F(C[cc]), 0.6 * k * (1 - 0.6 * frio), 1.5); PIN.disco(x, y, 3, gl15F(C[cc]), k * (1 - 0.6 * frio)); PIN.punto(x - 0.6, y - 0.6, BLANCO, 0.8 * k * (1 - frio), 1.2); }
  // la costra de hadrones al enfriarse. Guijarros oscuros
  if (frio > 0) for (let i = 0; i < 18; i++) { if (gl15H(i, 5) > frio * 1.3) continue; const a = i * 2.39, rr = R * (0.3 + 0.6 * gl15H(i, 9)), x = g[0] + Math.cos(a) * rr, y = g[1] + Math.sin(a) * rr * SE; PIN.disco(x, y, 2.6, [0.16, 0.06, 0.05], 0.9 * k); PIN.punto(x - 0.7, y - 0.7, [0.7, 0.35, 0.18], k, 1.2); }
  // el brillo de líquido, uno solo, arriba a la izquierda, y burbujas que revientan
  PIN.mancha(g[0] - R * 0.32, g[1] - R * 0.32 * SE, R * 0.22, R * 0.1, [1, 1, 0.95], 0.55 * k * (1 - frio), 1.5);
  for (let i = 0; i < 3; i++) { const ph = (t * (0.7 + 0.25 * i) + i * 0.37) % 1, a = gl15H(i, Math.floor(t * (0.7 + 0.25 * i) + i * 0.37)) * 6.283, rr = R * 0.6 * gl15H(i + 4, Math.floor(t * (0.7 + 0.25 * i) + i * 0.37)), x = g[0] + Math.cos(a) * rr, y = g[1] + Math.sin(a) * rr * SE - ph * 10;
    PIN.anillo(x, y, 1 + 3 * ph, 1, Pg[6], (1 - ph) * 0.9 * k * (1 - frio)); }
  // lo que entra se tiñe del plasma y suelta quarks de colores, que es como se deshace
  for (const m of G.mon) { if (!vivo9(m) || !hadron9(m) || (m.z || 0) > 1.6 || Math.hypot(m.x - z.x, m.y - z.y) >= z.r + R9(m) * 0.6) continue; const p = P3(m.x, m.y, 0.8), r = R9(m) * M.PXM;
    PIN.mancha(p[0], p[1], r * 1.6 + 8, r * 1.6 + 8, Pg[4], 0.55 * k, 1.5); PIN.anilloVivo(p[0], p[1], r + 4 + 3 * Math.sin(t * 9 + m.id), 1.4, Pg[5], 0.6 * k);
    if (SUENA && azarV() < dtR * 14 * k) { const cc = 'RGBCMY'[Math.floor(azarV() * 6)], c = gl15F(C[cc]), a = entV(-Math.PI * 0.9, -Math.PI * 0.1); G.part.push({ x: p[0] + CX + entV(-r, r), y: p[1] + CY + entV(-r * 0.6, r * 0.3), vx: Math.cos(a) * entV(20, 60), vy: Math.sin(a) * entV(40, 90), g: 60, v: entV(0.35, 0.6), t: 0, c0: gl15Mez(c.map(v => v * 255), '#ffffff', 0.4).map(v => v / 255), c1: c, tam: 2, ro: 2 }); } }
  foco(g[0] + CX, g[1] + CY, R * 1.1, Pg[4], 1.5 * k * (1 - 0.6 * frio), 0.6 * k);
  if (SUENA && azarV() < dtR * 14 * k * (1 - frio)) { const a = entV(0, 6.283); chispas(g[0] + CX + Math.cos(a) * R * 0.7, g[1] + CY + Math.sin(a) * R * 0.7 * SE, 1, [1, 0.9, 0.6], Pg[4], 20, 80, -Math.PI / 2, 0.8, -40, 0.6); }
}

// ----- Colour String -----
// El tubo de color tiene ancho fijo, como el de verdad, así su energía crece con el largo. La tensión se ve en que la cuerda se endereza,
// vibra más deprisa y se enciende de verde a blanco caliente. En cada punta el quark de su color y el antiquark de su anticolor. Cerca
// del tope chisporrotea y el medidor avisa. Al romperse nace un par nuevo en el corte y salen piones a los dos lados. Uno de cada siete
// hadrones es un kaón, con su anillo violeta y su rótulo, porque un par extraño sale menos que uno ligero
function gl15PintaCuerdas(t, dtR, P3) {
  const A = a9(), B = gl15B(), C = B.color;
  for (const c of A.cuerdas) { const a = P3(c.xa, c.ya, 0.9), b = P3(c.xb, c.yb, 0.9), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, ed = t - c.t0;
    const sale = gl15Cl(ed / 0.12, 0, 1), k = c.suelta ? gl15Cl(1 - (t - c.suelta) / 0.25, 0, 1) : 1, te = c.tens, amp = 5.5 * (1 - te) * (1 - te) + 0.6, fr = 22 + 90 * te, n = 14;
    const pt = (u) => { const o = Math.sin(u * Math.PI) * (Math.sin(u * 9 - t * fr) * amp + Math.sin(u * 3.1) * amp * 0.6); return [a[0] + (b[0] - a[0]) * u * sale + nx * o, a[1] + (b[1] - a[1]) * u * sale + ny * o]; };
    const hot = gl15Mez([70, 255, 102], [255, 252, 220], te * te).map(v => v / 255), core = mezcla(hot, BLANCO, 0.5);
    { const e = pt(1); fxRelleno(a[0], a[1], e[0], e[1], 10, QG, (0.4 + 0.3 * te) * k); }      // el tubo de flujo, de grosor fijo
    let p0 = pt(0); for (let i = 1; i <= n; i++) { const p1 = pt(i / n); fxBanda(p0[0], p0[1], p1[0], p1[1], 6.5, mezcla(QG, hot, te), (0.7 + 0.3 * te) * k); PIN.linea(p0[0], p0[1], p1[0], p1[1], 2.2 + 1.2 * te, core, k, 1.6 + te); for (const sg of [-1, 1]) PIN.linea(p0[0] + nx * 8 * sg, p0[1] + ny * 8 * sg, p1[0] + nx * 8 * sg, p1[1] + ny * 8 * sg, 1, mezcla(QG, BLANCO, 0.3), (0.3 + 0.3 * te) * k, 2); p0 = p1; }
    for (let i = 0; i < 6; i++) { const uu = ((t * (1.2 + 2 * te) + i / 6) % 1), p = pt((i % 2 ? 1 - uu : uu) * sale); PIN.mancha(p[0], p[1], 6, 6, BLANCO, 0.35 * k, 1.4); }      // la energía que corre por el tubo
    // los extremos. Un quark de color y su antiquark
    const ca = C['RGB'[c.a % 3]], cb = C['CMY'[c.a % 3]];
    for (const [q, col] of [[a, ca], [b, cb]]) { const f = gl15F(col); PIN.mancha(q[0], q[1], 10 + 6 * te, 10 + 6 * te, f, 0.6 * k, 1.6); PIN.disco(q[0], q[1], 4, f, k); PIN.punto(q[0] - 1, q[1] - 1, BLANCO, k, 1.6); PIN.anillo(q[0], q[1], 6 + 2 * Math.sin(t * 20), 1.2, mezcla(f, BLANCO, 0.4), 0.7 * k); }
    foco((a[0] + b[0]) / 2 + CX, (a[1] + b[1]) / 2 + CY, 14 + 12 * te, hot, (0.6 + 1.2 * te) * k, 0.3, b[0] + CX, b[1] + CY);
    if (!c.suelta) { const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 30, w = 28, col = mezcla(QG, ROJO9, te), cerca = te > 0.78 && Math.floor(t * 14) % 2;      // el medidor de tensión, que parpadea cerca del tope
      PIN.linea(mx - w / 2, my, mx + w / 2, my, 4, [0.05, 0.06, 0.1], 0.85, 1); PIN.linea(mx - w / 2, my, mx - w / 2 + w * te, my, 2.5, cerca ? BLANCO : col, 1, 2.2);
      if (SUENA && te > 0.5 && azarV() < dtR * 50 * te) { const p = pt(0.3 + 0.4 * azarV()); chispas(p[0] + CX, p[1] + CY, 1, BLANCO, hot, 40, 130, -Math.PI / 2, 1.5, 120, 0.3); } } }
  // las roturas. El par nuevo en el corte y los hadrones que salen a los dos lados
  const kK = typeof QJ_MULT !== 'undefined' ? (QJ_MULT['K+'] + QJ_MULT.K0) / QJ_MULT_T : 0.14, mes = gl15F(B.familias.mesones.col), kao = gl15F(B.sabor.s), pos = gl15F(B.carga.pos.luz), neg = gl15F(B.carga.neg.luz);
  for (const f of A.fx) { if (f.k !== 'rompe') continue; const u = (t - f.t0) / f.dur; if (u < 0 || u > 1) continue; const kk = 1 - u, p = P3(f.x, f.y, 0.9), sem = f.t0 * 31.7 % 997, ux = Math.cos(f.an), uy = Math.sin(f.an);
    if (u < 0.35) { const q = u / 0.35, cc = 'RGB'[Math.floor(gl15H(1, sem) * 3)], an = { R: 'C', G: 'M', B: 'Y' }[cc]; for (const [sg, c2] of [[-1, cc], [1, an]]) { const o = P3(f.x + ux * sg * 0.35 * (0.3 + q), f.y + uy * sg * 0.35 * (0.3 + q), 0.9); PIN.disco(o[0], o[1], 3.5, gl15F(C[c2]), 1 - q); PIN.punto(o[0], o[1], BLANCO, 1 - q, 1.5); } }      // el par nuevo, sacado del vacío
    for (let i = 0; i < 4; i++) { const sg = i % 2 ? 1 : -1, d = 0.6 + (1.4 + 2.2 * gl15H(i, sem + 2)) * Math.min(1, u * 2.4), lat = (gl15H(i, sem + 5) - 0.5) * 1.2 * u, x = f.x + ux * sg * d - uy * lat, y = f.y + uy * sg * d + ux * lat, o = P3(x, y, 0.9), kaon = gl15H(i, sem + 7) < kK, q = (i >> 1) % 2 ? -sg : sg;
      PIN.mancha(o[0], o[1], 7, 7, kaon ? kao : mes, 0.8 * kk, 1.6); PIN.disco(o[0], o[1], 2.8, kaon ? kao : mes, kk); PIN.anillo(o[0], o[1], 2.8, 1, kaon ? kao : q > 0 ? pos : neg, kk); PIN.punto(o[0], o[1], BLANCO, kk, 1.5);
      if (kaon && !f['gl15k' + i] && typeof texto === 'function') { f['gl15k' + i] = 1; texto(x, y + 1.2, 'kaon, it carries a strange quark', VIOL); } } }
}

// ----- Vine -----
// La cuerda trenzada de color se tensa hacia lo pesado. Al agarrar las hebras van flojas y en un cuarto de segundo se enderezan, el tubo se
// enciende y las flechas corren hacia lo que agarras, que es hacia donde vas tú. Lo pesado lleva su anillo. Con la técnica lista, el hadrón
// que agarraría ya lleva una marca en el suelo, así se sabe antes de pulsar
function gl15Trenza(a, b, t) {
  const L0 = typeof G !== 'undefined' && G.J && G.J.liana, k = L0 ? gl15Cl((t - L0.t0) / 0.25, 0, 1) : 1, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(6, Math.min(18, Math.round(L / 14))), tec = gl15F(gl15Tec());
  fxRelleno(a[0], a[1], b[0], b[1], 5 + 2 * k, [0.75, 0.75, 0.85], 0.2 + 0.25 * k, 0);
  [QR, QG, QB].forEach((c, h) => { let p0 = null; for (let i = 0; i <= n; i++) { const s = i / n, o = Math.sin(s * L * 0.09 - t * (14 + 30 * k) + h * 2.094) * (5.5 - 3.6 * k) * Math.min(1, Math.sin(Math.PI * s) * 4 + 0.15), sag = (1 - k) * Math.sin(Math.PI * s) * 10, p = [a[0] + dx * s + nx * o, a[1] + dy * s + ny * o + sag]; if (p0) { const l = Math.hypot(p[0] - p0[0], p[1] - p0[1]) || 1; PIN.efectoR((p0[0] + p[0]) / 2, (p0[1] + p[1]) / 2, (p[0] - p0[0]) / l, (p[1] - p0[1]) / l, l / 2 + 1.5, 2.8, c, 0.95, 7, 0.05, 0.6, 0); } p0 = p; } });
  if (k > 0.5) { const pz = 22; for (let q = (t * 260) % pz + 8; q < L - 8; q += pz) { const px = a[0] + dx * q / L, py = a[1] + dy * q / L, ux = dx / L, uy = dy / L; for (const sg of [-1, 1]) PIN.linea(px, py, px - ux * 6 + nx * 5 * sg, py - uy * 6 + ny * 5 * sg, 1.6, BLANCO, 0.8 * (k - 0.5) * 2, 1.6); } }      // las flechas, hacia lo pesado
  PIN.mancha(b[0], b[1], 14, 12, BLANCO, 0.7, 1.5); PIN.mancha(b[0], b[1], 26, 20, QG, 0.35, 1.5); PIN.anilloVivo(b[0], b[1], 10 + 6 * (1 - k), 1.6, tec, 0.8);
}
// La marca de lo que agarraría la técnica, con la misma regla de juego.js (lo de tres quarks entre 2,5 y 13 m, mejor si está delante)
function gl15ApuntaLiana(J, t) {
  if (!J || J.tec !== 'liana' || J.tecCd > 0 || J.liana || G.fin) return; let obj = null, bd = 1e9;
  for (const m of G.mon) { if (m.muerto || m.est === 'nace' || !TIPOS[m.t] || TIPOS[m.t].q !== 3) continue; const dx = m.x - J.x, dy = m.y - J.y, dd = Math.hypot(dx, dy) || 1, v = dd - 4 * (dx * J.fx + dy * J.fy) / dd; if (dd > 2.5 && dd < 13 && v < bd) { bd = v; obj = m; } }
  if (!obj) return; const g = gl15P3(obj.x, obj.y, 0), r = (TIPOS[obj.t].r || 1) * M.PXM, tec = gl15F(gl15Tec()), ph = (t * 1.6) % 1;
  PIN.sombra(g[0], g[1], r + 8, (r + 8) * M.SE, 0.25); PIN.anillo(g[0], g[1], r + 6, 2.4, tec, 0.9, true); PIN.anillo(g[0], g[1], r + 6 + 10 * (1 - ph), 1.6, tec, 0.6 * ph);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + t * 1.2, x = g[0] + Math.cos(a) * (r + 6), y = g[1] + Math.sin(a) * (r + 6) * M.SE; PIN.mancha(x, y, 9, 9, [QR, QG, QB][i], 0.7, 1.5); PIN.disco(x, y, 3.2, [QR, QG, QB][i], 1); PIN.punto(x, y, BLANCO, 0.9, 1.4); }      // tres puntos de color, las tres hebras que lo agarrarían
}

// ----- las envolturas -----
const GL15_ORIG = {};
function gl15Pinta(J, t, dtR, pj, bocaX, bocaY) {
  GL15_ORIG.pintaArmas9(J, t, dtR, pj, bocaX, bocaY);
  try { gl15PintaChorros(t); gl15ApuntaLiana(J, t); } catch (e) { if (!GL15_FX.aviso) { GL15_FX.aviso = 1; console.warn('gl15', e); } }
}
if (typeof window !== 'undefined') {
  const no = (n) => console.warn('gluon, no se envuelve', n);
  try { if (typeof DISPARA !== 'undefined' && DISPARA.chorro) { GL15_ORIG.chorro = DISPARA.chorro; DISPARA.chorro = gl15Chorro; } else no('DISPARA.chorro'); } catch (e) { no('DISPARA.chorro'); }
  try { if (typeof pintaArmas9 === 'function') { GL15_ORIG.pintaArmas9 = pintaArmas9; pintaArmas9 = gl15Pinta; } else no('pintaArmas9'); } catch (e) { no('pintaArmas9'); }
  try { if (typeof pintaQgp === 'function') { GL15_ORIG.pintaQgp = pintaQgp; pintaQgp = gl15PintaQgp; } else no('pintaQgp'); } catch (e) { no('pintaQgp'); }
  try { if (typeof pintaGota === 'function') { GL15_ORIG.pintaGota = pintaGota; pintaGota = gl15PintaGota; } else no('pintaGota'); } catch (e) { no('pintaGota'); }
  try { if (typeof pintaCuerdas === 'function') { GL15_ORIG.pintaCuerdas = pintaCuerdas; pintaCuerdas = gl15PintaCuerdas; } else no('pintaCuerdas'); } catch (e) { no('pintaCuerdas'); }
  try { if (typeof trenzaLiana === 'function') { GL15_ORIG.trenzaLiana = trenzaLiana; trenzaLiana = gl15Trenza; } else no('trenzaLiana'); } catch (e) { no('trenzaLiana'); }
}

// ===================== 3. las fichas =====================
// Nombre, una o dos frases claras y un dato real. En inglés con la voz nueva.
const GL15_FICHAS = {
  latigo: { n: 'Gluon Whip', c: 'Whip', d: 'Three colour strings grab the quarks in front of you and pull. No quarks, nothing to grab.',
    fis: 'Eight kinds of gluon glue every proton together. Each carries the strong charge itself, so gluons grab each other too.' },
  chorro: { n: 'Jet', c: 'Jet', d: 'A long, narrow jet. Whatever it breaks starts a new jet from where it broke.',
    fis: 'A quark knocked loose drags out a spray of new particles. Stanford saw two sprays back to back in 1975.' },
  liana: { n: 'Vine', c: 'Vine', d: 'Three colour strings hook something heavy made of three quarks, then reel you in.',
    fis: 'The strong force pulls both ways. If the thing you grab is heavier than you, you are the one who moves.' },
  cuerda: { ficha: 'Ties the particle you grab to its nearest neighbour. The further apart, the more it hurts. Stretch it too far and it snaps into new particles.',
    fis: 'The pull between quarks squeezes into a tube that never thins, so it pulls just as hard however far you stretch it. The pull equals the weight of about 16 tonnes.' },
  plasmaG: { ficha: 'Lobs a drop of quark soup that leaves a boiling pool. Particles inside slow down and melt into quarks.',
    fis: 'Near 1.8 trillion degrees, protons and neutrons melt into free quarks and gluons. CERN makes it by smashing lead.' },
};
function gl15Fichas() {
  const F = GL15_FICHAS;
  try { for (const id of ['latigo', 'chorro']) { if (INSTRUMENTOS[id]) { INSTRUMENTOS[id].n = F[id].n; INSTRUMENTOS[id].d = F[id].d; } } } catch (e) { }
  try { if (TECNICAS.liana) { TECNICAS.liana.n = F.liana.n; TECNICAS.liana.c = F.liana.c; TECNICAS.liana.d = F.liana.d; } } catch (e) { }
  try { for (const id of ['latigo', 'chorro', 'liana']) { if (typeof NOMBRE_CORTO !== 'undefined') NOMBRE_CORTO[id] = F[id].c; if (typeof INV_LINEA !== 'undefined') INV_LINEA[id] = F[id].d; if (typeof INFO_ARMA !== 'undefined' && INFO_ARMA[id]) INFO_ARMA[id] = F[id].d; if (typeof CORTO !== 'undefined' && CORTO[id]) CORTO[id] = F[id].d; if (typeof FIS_SERIE !== 'undefined') FIS_SERIE[id] = F[id].fis; } } catch (e) { }
  try { if (typeof MEJORAS !== 'undefined') for (const M0 of MEJORAS) { if (M0.inst === 'chorro') M0.n = F.chorro.n; if (M0.tec === 'liana') M0.n = F.liana.n; } } catch (e) { }
  try { for (const id of ['cuerda', 'plasmaG']) if (ARMAS9[id]) Object.assign(ARMAS9[id], F[id]); } catch (e) { }
}
if (typeof queueMicrotask === 'function') queueMicrotask(gl15Fichas); else setTimeout(gl15Fichas, 0);
