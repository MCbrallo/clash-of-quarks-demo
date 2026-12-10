// La Gota Primordial, élite del nivel 3.
// El plasma de quarks y gluones. Cuando dos núcleos pesados chocan de frente, sus protones y neutrones se funden unos 10⁻²³ s y los quarks
// y los gluones quedan sueltos, como en las primeras millonésimas de segundo del universo. En 2005 RHIC dijo que fluye como un líquido casi perfecto.
// Souto la llama The Primordial Drop. Es la segunda élite del juego y usa el mecanismo común de ente_elite.js, como El Mensajero.
// Las tres señales del plasma de verdad se juegan, y la placa las cuenta en sus tres casillas.
//   1. El apagado de chorros. Lo que cruza el núcleo caliente pierde su energía, más cuanto más largo es el camino (BDMPS, ΔE ∝ L²).
//      Los tiros que rozan el borde frío dan entero. La luz atraviesa, el Gluon se lo traga. Y cuanto más fría está la gota, menos apaga.
//   2. El exceso de extrañeza. Dentro se crean pares s s̄ y al enfriarse el borde suelta kaones y lambdas más a menudo que un choque normal.
//   3. El flujo. A media vida se expande hasta ocupar media sala y la luz cambia, como el universo enfriándose.
// La barra es su temperatura en MeV. Empieza en 300 y se congela en hadrones al llegar a 155. Se enfría sola y se enfría más con tus golpes.
// Tres partes. El dibujo (una gota en tres dimensiones pintada píxel a píxel, gtPinta, que usan la ficha y el horneado de las cinco vistas),
// la ficha ente2 y la élite en la sala (tipo gota). Todo vive en este archivo. No toca juego.js, dibuja.js, niveles.js ni interfaz.js.
'use strict';

// ===================== cifras =====================
const GT = {
  hp: 1150, r: 3.0, alto: 104,      // de 1300 a 1150 tras medir
  T0: 300, Tf: 155,                    // MeV. Sale a unos 300 (ALICE, fotones directos) y se congela a unos 155 (HotQCD, ALICE)
  solo: 1 / 80,                        // parte de su energía que pierde cada segundo sola, por su propia expansión
  mio: 0.35,                            // parte del enfriamiento que tiene que ser tuyo para que cuente como medida
  entra: { dur: 3.4, choque: 1.3, R: 3.4, dano: 14 },
  ola: { aviso: 0.85, avisoX: 0.72, sube: 0.3, baja: 0.55, L: 10, ancho: 1.7, dano: 12 },      // de 18 a 12 tras medir
  frio: { aviso: 0.9, n: 5, abre: 0.85, dano: { pi: 6, K: 7, p: 7 }, calor: 0.35, dur: 2.6 },
  flujo: { crece: 2.2, queda: 3.4, vuelve: 1.6, R: 11, dano: 10, enfria: 0.06 },
  contacto: { dano: 6, cada: 0.7 },
  ritmo: [2.6, 3.4], vel: 1.7, dist: 8.2,
  apaga: { k: 0.95, Rh: 0.72, borde: 0.25 },      // la fuerza del apagado, el radio del núcleo caliente y lo que pesa el borde frío
  vivos: 2,                            // hadrones vivos de la gota a la vez
  // colores de la sala, en 0..1
  NAR: [1, 0.55, 0.2], ROJO: [1, 0.25, 0.12], BLANCO: [1, 0.96, 0.82], CRIM: [0.55, 0.06, 0.12], AVISO: [1, 0.42, 0.18], FRIO: [0.36, 0.12, 0.1],
};
// La paleta de la gota, de lo más frío a lo más caliente. Carmesí, rojo, naranja, amarillo y blanco
const GT_PAL = ['#3e0818', '#7a1222', '#bf2a1e', '#ec5a1a', '#ff8e26', '#ffc84a', '#fff0c4'].map(h => kitRGB(h));
const GT_COSTRA = [kitRGB('#2a0e0c'), kitRGB('#6a2a16'), kitRGB('#b0562a')];
const GT_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
const gtCl = (v, a, b) => v < a ? a : v > b ? b : v;
const gtSuave = (u) => { u = gtCl(u, 0, 1); return u * u * (3 - 2 * u); };
const GT_W0 = 2 * Math.PI / 2.4;      // el hervor se repite cada 2,4 s, así los ocho cuadros de fluir dan la vuelta sin salto
const gtH = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };      // ruido fijo, la misma t da la misma imagen

// ===================== la gota en tres dimensiones =====================
// a es lo lateral, d hacia donde fluye y h la altura, en texeles. La cámara de las vistas gira a y d.
// La pantalla sale como en el pión y el chorro. X = a co + d si, la profundidad Yg = a si − d co (crece hacia el fondo) e Y = −h − 0,28 Yg.
const GT_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
const GT_FICHA = 30;      // la ficha mira a 30 grados, entre de frente y de tres cuartos, para que se lean los dos ojos y el labio que avanza
function gtCam(th) { const r = th * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), L = [-0.55 * co - 0.45 * si, -0.55 * si + 0.45 * co, 0.7], V = [-si, co, 0.28], lv = Math.hypot(...V);
  const v = V.map(x => x / lv), l = Math.hypot(...L), Ln = L.map(x => x / l), Hm = [Ln[0] + v[0], Ln[1] + v[1], Ln[2] + v[2]], hl = Math.hypot(...Hm);
  return { co, si, L: Ln, V: v, H: Hm.map(x => x / hl),
    p: (a, d, h) => { const X = a * co + d * si, Yg = a * si - d * co; return [X, -h - 0.28 * Yg, Yg]; } }; }
// Las bolas del campo. Cada una { c: [a, d, h], r: [ra, rd, rh], w }. El cuerpo, el labio que avanza, la estela fría detrás, la cúpula y las que hierven
function gtBolas(P) {
  const t = P.t, B = [], sq = P.aplasta || 0, L = P.labio, ond = P.ondula === undefined ? 1 : P.ondula;
  const ra = 71 * (1 + 0.1 * sq) * (P.sx || 1), rd = 69 * (1 + 0.06 * sq) * (P.sx || 1), rh = 52 * (1 - 0.3 * sq) * (P.sy || 1);
  B.push({ c: [0, -2 + P.avanza * 4, 36 * (1 - 0.25 * sq) * (P.sy || 1)], r: [ra, rd, rh], w: 1 });
  B.push({ c: [0, 34 + 9 * L, 10], r: [44 + 6 * L, 30 + 11 * L, 17], w: 0.55 + 0.5 * L });      // el labio que fluye por delante
  B.push({ c: [0, -39 - 4 * P.avanza, 16], r: [39, 25, 19], w: 0.5 });                       // la estela, más fría
  const w = GT_W0;
  B.push({ c: [3 * Math.sin(t * w), 2 + 4 * Math.sin(t * w + 1), 68 * (1 - 0.3 * sq) * (P.sy || 1) + 3 * Math.sin(t * 2 * w) * ond], r: [25, 25, 18], w: 0.42 + 0.1 * Math.sin(t * w + 2) * ond });
  // lo que hierve. Bultos que se mecen por la superficie y laten
  for (let i = 0; i < 4; i++) { const a0 = i * 1.5708 + 0.4 + 0.35 * Math.sin(t * w + i * 1.7) * ond, el = 0.75 + 0.35 * Math.sin(t * w * (1 + (i % 2)) + i * 2), R = 51;
    B.push({ c: [Math.cos(a0) * R * Math.cos(el), Math.sin(a0) * R * Math.cos(el) + 2, 36 + Math.sin(el) * 34 * (1 - 0.3 * sq) * (P.sy || 1)], r: [18, 18, 15], w: (0.2 + 0.1 * Math.sin(t * w * (2 + (i % 2)) + i)) * ond }); }
  // la lengua de la ola. Una cadena de bolas que corre por el suelo hacia delante
  if (P.lengua > 0.01) { const k = P.lengua; for (let i = 1; i <= 4; i++) { const s = i / 4, dd = 44 + 34 * k * s; B.push({ c: [Math.sin(t * 9 + i) * 3, dd, 9 + 4 * (1 - s)], r: [28 - 9 * s, 24, 14 - 3 * s], w: 0.85 * Math.min(1, k * 1.6) }); } }
  for (const b of B) { b.i = [1 / (b.r[0] * b.r[0]), 1 / (b.r[1] * b.r[1]), 1 / (b.r[2] * b.r[2])]; b.R = Math.max(b.r[0], b.r[1], b.r[2]); }
  return B;
}
const GT_UMBRAL = 0.2;
function gtCampo(B, a, d, h, g) {
  let f = 0, ga = 0, gd = 0, gh = 0;
  for (const b of B) { const x = a - b.c[0], y = d - b.c[1], z = h - b.c[2]; if (x > b.R || x < -b.R || y > b.R || y < -b.R || z > b.R || z < -b.R) continue;
    const q = x * x * b.i[0] + y * y * b.i[1] + z * z * b.i[2]; if (q >= 1) continue; const u = 1 - q; f += b.w * u * u;
    if (g) { const k = -4 * b.w * u; ga += k * x * b.i[0]; gd += k * y * b.i[1]; gh += k * z * b.i[2]; } }
  if (g) { g[0] = ga; g[1] = gd; g[2] = gh; }
  return f;
}
// El lienzo de trabajo de la gota
const GT_LZ = {};
function gtLienzo(k, w, h) { let c = GT_LZ[k]; if (!c) { if (typeof document === 'undefined') return null; c = GT_LZ[k] = document.createElement('canvas'); } if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
// La gota píxel a píxel. Para cada texel de la pantalla se recorre el rayo de la cámara por dentro del campo. La luz que sale es la suma de la
// temperatura a lo largo del camino, así el centro, grueso y caliente, sale blanco y el borde, delgado y frío, sale carmesí. Es la misma cuenta
// que el apagado de chorros de la sala. Encima, el brillo de líquido arriba a la izquierda. Devuelve la profundidad de cada texel y dónde cae
function gtCuerpo(c, P, C) {
  const B = gtBolas(P), X0 = -96, Y0 = -160, W = 192, H = 182, prof = new Float32Array(W * H).fill(1e9), cal = new Float32Array(W * H);
  const lz = gtLienzo('cuerpo', W, H); if (!lz) return null; const q = lz.getContext('2d'), img = q.createImageData(W, H), D = img.data, g = [0, 0, 0];
  const hc = [0, 11 + 7 * P.avanza, 33], Rc = [51 * P.calor + 7, 48 * P.calor + 7, 35 * P.calor + 7], frio = P.frio || 0, bl = P.blanco || 0, br = P.brillo === undefined ? 1 : P.brillo;
  // la caja de la pantalla que pueden ocupar las bolas
  let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const b of B) { const p = C.p(b.c[0], b.c[1], b.c[2]), ex = Math.abs(b.r[0] * C.co) + Math.abs(b.r[1] * C.si), ey = b.r[2] + 0.28 * (Math.abs(b.r[0] * C.si) + Math.abs(b.r[1] * C.co)); xa = Math.min(xa, p[0] - ex); xb = Math.max(xb, p[0] + ex); ya = Math.min(ya, p[1] - ey); yb = Math.max(yb, p[1] + ey); }
  const ix0 = Math.max(0, Math.floor(xa - X0) - 1), ix1 = Math.min(W - 1, Math.ceil(xb - X0) + 1), iy0 = Math.max(0, Math.floor(ya - Y0) - 1), iy1 = Math.min(H - 1, Math.ceil(yb - Y0) + 1);
  const PASO = 2.5, YM = 92;
  for (let iy = iy0; iy <= iy1; iy++) for (let ix = ix0; ix <= ix1; ix++) {
    const X = ix + X0 + 0.5, Y = iy + Y0 + 0.5; let e = 0, dentro = false, ent = 0, ultimo = false;
    for (let Yg = -YM; Yg <= YM; Yg += PASO) { const h = -Y - 0.28 * Yg; if (h < 0) { if (dentro) break; continue; }      // el suelo corta la gota por abajo
      const a = X * C.co + Yg * C.si, d = X * C.si - Yg * C.co, f = gtCampo(B, a, d, h, dentro ? null : g);
      if (f >= GT_UMBRAL) { if (!dentro) { dentro = true; ent = Yg; prof[iy * W + ix] = Yg; const n = Math.hypot(g[0], g[1], g[2]) || 1, nx = -g[0] / n, ny = -g[1] / n, nz = -g[2] / n;
          const b0 = B[0], mx = (a - b0.c[0]) * b0.i[0], my = (d - b0.c[1]) * b0.i[1], mz = (h - b0.c[2]) * b0.i[2], mn = Math.hypot(mx, my, mz) || 1;      // la normal del cuerpo entero, para un solo brillo de líquido
          const sx = 0.6 * mx / mn + 0.4 * nx, sy = 0.6 * my / mn + 0.4 * ny, sz = 0.6 * mz / mn + 0.4 * nz, sn = Math.hypot(sx, sy, sz) || 1;
          cal[iy * W + ix] = 0; P._n = [nx, ny, nz]; P._s = [sx / sn, sy / sn, sz / sn]; }
        const x = (a - hc[0]) / Rc[0], y = (d - hc[1]) / Rc[1], z = (h - hc[2]) / Rc[2], T = Math.max(0, 1 - (x * x + y * y + z * z)); e += (0.1 + 1.55 * T * T) * PASO; }
      else if (dentro) { ultimo = true; break; } }
    if (!dentro) continue;
    const n = P._n, ns = P._s, dif = n[0] * C.L[0] + n[1] * C.L[1] + n[2] * C.L[2], sp = Math.max(0, ns[0] * C.H[0] + ns[1] * C.H[1] + ns[2] * C.H[2]), fr = 1 - Math.abs(n[0] * C.V[0] + n[1] * C.V[1] + n[2] * C.V[2]);
    let E = Math.pow(e / 52, 0.8) * br * (1 - 0.55 * frio); cal[iy * W + ix] = E;
    let k = gtCl(E * 6.2 + GT_BAYER[(iy & 3) * 4 + (ix & 3)] * 0.55, 0, 6); let idx = Math.floor(k); if (dif > 0.62 || (fr > 0.7 && dif > 0.2)) idx++; else if (dif < -0.25) idx--; idx = gtCl(idx, 0, 6);
    let col = GT_PAL[idx];
    // la costra de hadrones que se forma donde la gota es delgada y fría. Guijarros oscuros con su lado claro
    if (frio > 0.02 && E < 0.3 + 0.3 * frio) { const cx = Math.floor((X + 200) / 6), cy = Math.floor((Y + 200) / 6), hh = gtH(cx, cy);
      if (hh < 0.12 + 0.5 * frio) { const ox = cx * 6 + 1.5 + 3 * gtH(cy, cx), oy = cy * 6 + 1.5 + 3 * gtH(cx + 7, cy), rr = 1.6 + 0.9 * gtH(cx, cy + 3), dx = X + 200 - ox, dy = Y + 200 - oy, dd = dx * dx + dy * dy;
        if (dd < rr * rr) col = dx + dy < -rr * 0.6 ? GT_COSTRA[2] : dx + dy > rr * 0.5 ? GT_COSTRA[0] : GT_COSTRA[1]; } }
    if (frio < 0.6) { const hl = sp > 0.985 ? 0.9 : sp > 0.955 ? 0.45 : 0; if (hl) col = [col[0] + (255 - col[0]) * hl, col[1] + (255 - col[1]) * hl, col[2] + (250 - col[2]) * hl]; }      // el brillo de líquido, uno solo, arriba a la izquierda
    if (bl > 0) col = [col[0] + (255 - col[0]) * bl, col[1] + (250 - col[1]) * bl, col[2] + (235 - col[2]) * bl];
    const o = (iy * W + ix) * 4; D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255; }
  q.putImageData(img, 0, 0); c.drawImage(lz, X0, Y0);
  return { B, X0, Y0, W, H, prof, cal, C };
}
// La superficie de delante en (a, h). Busca d desde fuera hacia dentro. Devuelve el punto, su normal y si da a la cámara
function gtSuperficie(R, a, h, frente) {
  const g = [0, 0, 0]; for (let d = 120 * frente; Math.abs(d) > 0; d -= 2 * frente) { const f = gtCampo(R.B, a, d, h, g); if (f >= GT_UMBRAL) { const n = Math.hypot(...g) || 1, N = [-g[0] / n, -g[1] / n, -g[2] / n], C = R.C, v = N[0] * C.V[0] + N[1] * C.V[1] + N[2] * C.V[2], p = C.p(a, d, h);
    const ix = Math.round(p[0] - R.X0), iy = Math.round(p[1] - R.Y0), tapa = ix >= 0 && iy >= 0 && ix < R.W && iy < R.H && R.prof[iy * R.W + ix] < p[2] - 6; return { p, N, v, tapa, d }; } }
  return null;
}
// Los ojos. Dos burbujas en la cara de delante, con su borde oscuro, el hueco claro, la pupila hacia donde mira y un brillo.
// Solo si dan a la cámara y no caen en la silueta. Con expresión por estado. Avisa entorna, ataca abre, recibe cierra, cortado da vueltas
function gtOjos(c, R, P) {
  if (P.ojos === false) return; const e = P.e, cerr = P.parpa || 0, OSC = '#2a0610';
  const dentro = (x, y) => { const ix = Math.round(x - R.X0), iy = Math.round(y - R.Y0); return ix >= 0 && iy >= 0 && ix < R.W && iy < R.H && R.prof[iy * R.W + ix] < 1e8; };
  for (const sg of [-1, 1]) { const S = gtSuperficie(R, sg * 15, 56 * (P.sy || 1), 1); if (!S || S.v < 0.3 || S.tapa) continue;
    const x = Math.round(S.p[0]), y = Math.round(S.p[1]), r = e === 'ataca' ? 7 : e === 'avisa' ? 5 : 6, k = gtCl((S.v - 0.3) / 0.4, 0, 1), rx = Math.max(2, Math.round(r * (0.5 + 0.5 * k)));
    if (!dentro(x - rx - 3, y) || !dentro(x + rx + 3, y) || !dentro(x, y - r - 3)) continue;      // un ojo que caería en la silueta no se pinta
    c.fillStyle = OSC; c.beginPath(); c.ellipse(x, y, rx + 1.2, r + 1.2, 0, 0, 6.2832); c.fill();
    c.fillStyle = e === 'muere' ? '#9a6a58' : '#fff6dc'; c.beginPath(); c.ellipse(x, y, rx, r, 0, 0, 6.2832); c.fill();
    c.fillStyle = e === 'muere' ? '#7a3a2a' : '#ffd9a0'; c.beginPath(); c.ellipse(x + 0.6, y + 1.2, Math.max(1, rx - 1.5), r - 2, 0, 0, 6.2832); c.fill();      // la burbuja, más oscura abajo a la derecha
    if (cerr > 0.5 || e === 'recibe') { c.fillStyle = OSC; c.fillRect(x - rx, y - 1, rx * 2 + 1, 2); continue; }
    if (e === 'cortado') { c.fillStyle = OSC; const a0 = P.t * 9; for (let i = 0; i < 9; i++) c.fillRect(Math.round(x + Math.cos(a0 + i * 0.8) * i * 0.45), Math.round(y + Math.sin(a0 + i * 0.8) * i * 0.45), 1, 1); continue; }
    const mx = gtCl(P.mira === undefined ? 0 : P.mira, -1, 1), pw = e === 'avisa' ? 2 : 3, ph = e === 'avisa' ? 3 : 4, px = Math.round(x + mx * (rx - pw) * 0.6 - pw / 2), py = Math.round(y - ph / 2 + 1);
    c.fillStyle = OSC; c.fillRect(px, py, Math.min(pw, rx), ph);
    c.fillStyle = '#ffffff'; c.fillRect(Math.round(x - rx * 0.55), Math.round(y - r * 0.6), 2, 2);
    if (e === 'avisa') { c.fillStyle = '#5a0c18'; c.fillRect(x - rx - 1, y - r - 1, rx * 2 + 3, 2); }      // el párpado de líquido, entornado
    if (e === 'ataca') { c.fillStyle = '#fff6dc'; c.fillRect(x - 1, y - r - 2, 3, 1); } }
}
// Las burbujas que hierven en la superficie y revientan arriba
function gtBurbujas(c, R, P) {
  const t = P.t, n = P.hierve === undefined ? 5 : P.hierve; if (n <= 0) return;
  for (let i = 0; i < n; i++) { const vr = (1 + (i % 2)) / 2.4, ph = (t * vr + i * 0.37) % 1, a = (gtH(i, Math.floor(t * vr + i * 0.37) % 2) - 0.5) * 70, h = 26 + ph * 44, S = gtSuperficie(R, a, h, 1);
    if (!S || S.v < 0.2 || S.tapa) continue; const x = Math.round(S.p[0]), y = Math.round(S.p[1]), r = 1 + Math.round(ph * 3);
    if (ph < 0.85) { c.fillStyle = '#fff4d6'; for (let k = 0; k < 8; k++) { const an = k * 0.785; c.fillRect(Math.round(x + Math.cos(an) * r), Math.round(y + Math.sin(an) * r * 0.85), 1, 1); } c.fillStyle = '#ff9a3a'; c.fillRect(x, y, 1, 1); }
    else { c.fillStyle = '#ffd890'; for (let k = 0; k < 4; k++) { const an = k * 1.571 + 0.4; c.fillRect(Math.round(x + Math.cos(an) * (r + 2)), Math.round(y + Math.sin(an) * (r + 2) - 2), 1, 1); } } }
}
// Los quarks sueltos y los gluones, la firma. Nadan dentro y se ven a través del líquido. Rojo, verde y azul y sus anticolores.
// Los extraños llevan el anillo violeta de la biblia. Los gluones son hilos verdes que unen dos quarks un momento y se rompen
const GT_Q = [['R', 0], ['G', 0], ['B', 0], ['C', 0], ['M', 0], ['Y', 0], ['R', 1], ['C', 1], ['G', 0], ['B', 0], ['Y', 0], ['M', 1], ['B', 0], ['R', 0]];
function gtQuarkPos(i, t, esc) { const s = i * 1.731, w = 0.35 + 0.08 * (i % 5); return [Math.sin(t * w + s) * 34 * esc, Math.sin(t * w * 1.37 + s * 2.1) * 30 * esc + 6, 30 + Math.sin(t * w * 0.83 + s * 0.7) * 20 * esc]; }
function gtQuarks(c, R, P) {
  if (P.quarks === false) return; const t = P.t, nS = P.nS === undefined ? 3 : P.nS, pts = [], esc = P.qesc || 1;
  for (let i = 0; i < GT_Q.length; i++) { const q = gtQuarkPos(i, t, esc), p = R.C.p(q[0], q[1], q[2]), ix = Math.round(p[0] - R.X0), iy = Math.round(p[1] - R.Y0); if (ix < 0 || iy < 0 || ix >= R.W || iy >= R.H) continue;
    const pr = R.prof[iy * R.W + ix]; if (pr > 1e8) continue; const hondo = gtCl((p[2] - pr) / 70, 0, 1); pts.push([Math.round(p[0]), Math.round(p[1]), GT_Q[i][0], GT_Q[i][1] || i < nS, hondo]); }
  // los gluones. Un hilo entre dos quarks cercanos, que aparece y se rompe
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const A = pts[i], B2 = pts[j], dd = Math.hypot(A[0] - B2[0], A[1] - B2[1]); if (dd > 22 || gtH(i * 7 + j, Math.floor(t * 2.3)) > 0.45) continue;
    const n = Math.round(dd); for (let k = 1; k < n; k++) { if (k % 2 && dd > 10) continue; const s = k / n, ox = Math.sin(s * 9 + t * 14 + i) * 1.4; c.fillStyle = k % 3 ? '#b8ffc4' : '#5ae07a'; c.fillRect(Math.round(A[0] + (B2[0] - A[0]) * s + ox * (B2[1] - A[1]) / n), Math.round(A[1] + (B2[1] - A[1]) * s - ox * (B2[0] - A[0]) / n), 1, 1); } }
  for (const [x, y, cc, s, hondo] of pts) { const col = BIBLIA.color[cc], T = kitTonos(col), m = (h) => kitMezcla(h, '#ff8a3a', hondo * 0.55);
    if (s) { c.fillStyle = m(BIBLIA.sabor.s); c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = m('#2a1050'); c.fillRect(x - 1, y - 1, 3, 3); }      // el anillo violeta de la extrañeza
    c.fillStyle = m(T.med); c.fillRect(x - 1, y - 1, 3, 3); c.fillStyle = m(T.bri); c.fillRect(x - 1, y - 1, 1, 1); if (hondo < 0.4) { c.fillStyle = '#ffffff'; c.fillRect(x, y, 1, 1); } }
}

// ===================== los estados =====================
// Los parámetros de cada estado. u va de 0 a 1 dentro del estado y te es el tiempo en él
function gtParams(e, te, u, o) {
  const X = Object.assign({}, o || {}, (o && o.extra) || {}), t = X.t !== undefined ? X.t : te;
  const P = { e, t, u, labio: 0.5 + 0.2 * Math.sin(t * 1.7), avanza: 0, aplasta: 0, sx: 1, sy: 1, lengua: 0, calor: GT.apaga.Rh, frio: 0, blanco: 0, brillo: 1, ojos: true, parpa: 0, mira: 1, hierve: 5, quarks: X.quarks !== false, nS: 3, ondula: 1, ox: 0, oy: 0, rot: 0, qesc: 1 };
  if (e === 'pose') { P.parpa = (t % 3.1) < 0.12 ? 1 : 0; P.labio = 1.1 + 0.15 * Math.sin(t * 1.4); P.aplasta = 0.22; P.lengua = 0.32 + 0.06 * Math.sin(t * 1.4); P.gotas = true; }      // en pose se derrama hacia delante y suelta gotas al hervir, su silueta
  else if (e === 'avanza') { const f = Math.sin(te / 2.4 * 6.2832); P.labio = 0.55 + 0.45 * f; P.avanza = 0.5 + 0.5 * f; P.aplasta = 0.12 * (0.5 - 0.5 * f); P.ox = Math.round(2 * f); }
  else if (e === 'avisa') { const k = gtSuave(u / 0.8); P.labio = 0.2 * (1 - k); P.avanza = -0.6 * k; P.sy = 1 + 0.12 * k; P.sx = 1 - 0.05 * k; P.calor = GT.apaga.Rh + 0.05 * k; P.brillo = 1 + 0.06 * k; P.ox = -Math.round(3 * k) + Math.round(Math.sin(te * 40) * k * 0.8); P.hierve = 7; }
  else if (e === 'ataca') { const k = u < 0.4 ? gtSuave(u / 0.4) : 1 - gtSuave((u - 0.55) / 0.45); P.lengua = k; P.labio = 1 + 0.6 * k; P.avanza = 1.2 * k; P.aplasta = 0.3 * k; P.sx = 1 + 0.06 * k; P.ox = Math.round(6 * k); }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.6); P.aplasta = 0.15 * k; P.brillo = 1 + 0.25 * k; P.ox = -Math.round(3 * k); P.ondula = 1 + 2 * k; }
  else if (e === 'atraviesa') { P.ondula = 1.6; }
  else if (e === 'cortado') { P.ox = Math.round(Math.sin(te * 15) * 4 * (1 - u * 0.5)); P.aplasta = 0.2 * Math.abs(Math.sin(te * 15)); P.ondula = 2.2; }
  else if (e === 'transforma') { P.ondula = 1.3; }
  else if (e === 'muere') { const k = gtSuave(u / 0.6); P.frio = k; P.brillo = 1 - 0.45 * k; P.hierve = Math.round(5 * (1 - k)); P.ondula = 1 - k; P.calor = GT.apaga.Rh * (1 - 0.7 * k) + 0.05; P.aplasta = 0.15 * k; }
  else if (e === 'nace') { P.labio = 0; }
  else if (e === 'enfria') { const k = X.frio === undefined ? u : X.frio; P.frio = 0.75 * k; P.calor = GT.apaga.Rh - 0.35 * k; P.brillo = 1 - 0.12 * k; P.hierve = Math.round(5 - 3 * k); }
  for (const k of ['labio', 'avanza', 'aplasta', 'lengua', 'calor', 'brillo', 'nS', 'mira']) if (X[k] !== undefined) P[k] = X[k];
  return P;
}
// La gota entera en una vista. th es hacia dónde mira, en grados desde la cámara
function gtGota(c, P, th) {
  const C = gtCam(th); c.save(); if (P.ox || P.oy) c.translate(P.ox, P.oy); const R = gtCuerpo(c, P, C); if (!R) { c.restore(); return null; }
  gtQuarks(c, R, P); gtBurbujas(c, R, P); gtOjos(c, R, P);
  if (P.gotas) { const top = R.C.p(0, 0, 78 * (P.sy || 1)); for (let i = 0; i < 3; i++) { const ph = (P.t * (0.5 + 0.2 * i) + i * 0.33) % 1, x = Math.round(top[0] + (i - 1) * 16 + Math.sin(ph * 6 + i) * 2), y = Math.round(top[1] - 4 - ph * 20), r = Math.max(1, Math.round(3 - ph * 2));      // gotas que salta al hervir
    c.fillStyle = '#ffb048'; c.beginPath(); c.arc(x, y, r + 0.5, 0, 6.2832); c.fill(); c.fillStyle = '#fff0c4'; c.fillRect(x - 1, y - 1, 1, 1); } }
  c.restore(); return R;
}
// Dos núcleos de plomo aplastados que se acercan. En la ficha corren de lado a lado. Son discos finísimos, Lorentz los aplasta
function gtPlomo(c, x, y, al) {
  if (al <= 0.02) return; c.globalAlpha = al; c.fillStyle = '#2a2c3a'; c.fillRect(Math.round(x) - 3, y - 46, 6, 46);
  for (let i = 0; i < 14; i++) { const yy = y - 4 - i * 3, col = i % 3 === 1 ? BIBLIA.nucleon.n : BIBLIA.nucleon.p; c.fillStyle = col; c.fillRect(Math.round(x) - 2, yy - 2, 4, 3); c.fillStyle = kitMezcla(col, '#ffffff', 0.4); c.fillRect(Math.round(x) - 2, yy - 2, 1, 1); }
  c.globalAlpha = 1;
}
// El nacimiento. Dos discos de plomo que chocan, un destello, la almendra caliente que se da la vuelta (el flujo elíptico) y la gota que crece
function gtNace(c, te, u, o) {
  if (u < 0.32) { const k = u / 0.32, x = 84 * (1 - k * k); gtPlomo(c, -x, -26, 1); gtPlomo(c, x, -26, 1);
    c.fillStyle = '#c8d4ff'; for (const sg of [-1, 1]) for (let i = 0; i < 6; i++) c.fillRect(Math.round(sg * (x + 6 + i * 7)), -48 + i * 7, 6, 1); return; }
  if (u < 0.42) { const k = (u - 0.32) / 0.1, r = Math.round(6 + 40 * k); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(0, -28, r, r * 0.9, 0, 0, 6.2832); c.fill(); c.fillStyle = '#fff0b0'; c.fillRect(-r - 30, -29, 2 * r + 60, 2); c.fillRect(-1, -28 - r - 20, 2, 2 * r + 30); return; }
  // la almendra. Primero alargada en vertical, la presión la empuja más por su lado corto y se da la vuelta
  const k = gtSuave((u - 0.42) / 0.3), P = gtParams('pose', te, u, o);
  if (u < 0.72) { const ax = 14 + 30 * k, ay = 34 - 16 * k; c.fillStyle = '#7a1222'; c.beginPath(); c.ellipse(0, -30, ax + 2, ay + 2, 0, 0, 6.2832); c.fill(); c.fillStyle = '#ff8e26'; c.beginPath(); c.ellipse(0, -30, ax, ay, 0, 0, 6.2832); c.fill(); c.fillStyle = '#fff0c4'; c.beginPath(); c.ellipse(-2, -32, ax * 0.55, ay * 0.55, 0, 0, 6.2832); c.fill();
    c.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) { const a = i * 0.628 + te * 3; c.fillRect(Math.round(Math.cos(a) * (ax + 6)), Math.round(-30 + Math.sin(a) * (ay + 6)), 2, 1); } return; }
  const g = gtSuave((u - 0.72) / 0.28); P.sx = 0.55 + 0.45 * g; P.sy = 0.45 + 0.55 * g; P.blanco = 0.6 * (1 - g); P.ojos = g > 0.6; P.hierve = Math.round(5 * g); P.nS = 0; gtGota(c, P, GT_FICHA);
}
// La muerte de la ficha. Se enfría, se le forma la costra de hadrones y revienta en una lluvia de hadrones pequeños, cada uno con sus quarks atados
function gtCongela(c, te, u, o) {
  if (u < 0.62) { const P = gtParams('muere', te, u, o); gtGota(c, P, GT_FICHA); if (u > 0.45) { const k = (u - 0.45) / 0.17; c.fillStyle = '#ffe0a0'; for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3; for (let s = 0; s < 30 * k; s += 2) c.fillRect(Math.round(Math.cos(a) * s), Math.round(-34 + Math.sin(a) * s * 0.8), 1, 1); } } return; }
  const k = (u - 0.62) / 0.38; c.fillStyle = 'rgba(255,240,200,' + (0.9 * (1 - k)).toFixed(3) + ')'; c.beginPath(); c.arc(0, -34, 20 + 20 * k, 0, 6.2832); c.fill();
  for (let i = 0; i < 26; i++) { const a = i * 0.2417 + 0.2, d = 14 + 82 * k * (0.6 + 0.4 * gtH(i, 1)), x = Math.round(Math.cos(a) * d), y = Math.round(-34 + Math.sin(a) * d * 0.7 + 26 * k * k), s = i % 5 === 0 || i % 7 === 0, bar = i % 9 === 4;
    const base = s ? BIBLIA.sabor.s : bar ? BIBLIA.nucleon.p : '#c06a8e'; c.fillStyle = kitTonos(base).osc; c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = base; c.fillRect(x - 2, y - 2, 4, 4); c.fillStyle = kitTonos(base).bri; c.fillRect(x - 1, y - 1, 1, 1);
    const q = bar ? ['R', 'G', 'B'] : ['R', 'C']; q.forEach((cc, j) => { c.fillStyle = BIBLIA.color[cc]; c.fillRect(x - 1 + j, y + 1, 1, 1); }); }
}
// Lo que llama el kit. Sin o.vista es la ficha. Con o.vista es la sala, horneada en sus cinco vistas
function gtPinta(c, e, te, caja, o) {
  const X = o.extra || {}, vista = X.vista !== undefined ? X.vista : o.vista, th = vista !== undefined && vista !== null ? (GT_TH[vista] !== undefined ? GT_TH[vista] : 0) : GT_FICHA;
  if (e === 'nace' && (vista === undefined || vista === null)) { gtNace(c, te, o.u, o); return; }
  if (e === 'muere' && (vista === undefined || vista === null)) { gtCongela(c, te, o.u, o); return; }
  const P = gtParams(e, te, o.u, o); if (vista !== undefined && vista !== null) { P.quarks = X.quarks === true; P.mira = 0; }
  gtGota(c, P, th);
  // lo que pasa encima en la ficha. El golpe que entra y se apaga, la luz que cruza, la W que no llega a tiempo
  if (vista !== undefined && vista !== null) return;
  if (e === 'recibe') { const k = gtCl(o.u * 2.2, 0, 1), x0 = 80 - 70 * k; c.fillStyle = '#7fe39a'; for (let s = 0; s < 22; s++) { const al = 1 - s / 22 - k * 0.6; if (al <= 0) break; c.globalAlpha = Math.max(0, al); c.fillRect(Math.round(x0 + s), -36 + ((s % 3) - 1), 2, 2); } c.globalAlpha = 1;
    if (k > 0.5) { c.fillStyle = '#e8fff0'; c.beginPath(); c.arc(4, -34, 4 + 8 * (k - 0.5), 0, 6.2832); c.fill(); } }
  if (e === 'atraviesa') { const x = -90 + 190 * o.u; c.fillStyle = '#ffd890'; for (let s = 0; s < 34; s++) c.fillRect(Math.round(x - s), -38, 1, s < 4 ? 2 : 1); c.fillStyle = '#ffffff'; c.fillRect(Math.round(x), -39, 3, 3); }
  if (e === 'transforma') { const k = o.u, r = 58 + 8 * Math.sin(te * 6); c.fillStyle = BIBLIA.debil; for (let i = 0; i < 28; i++) { const a = i * 0.2244 + te * 2.2; if (gtH(i, Math.floor(te * 6)) < 0.3 + 0.5 * k) continue; c.fillRect(Math.round(Math.cos(a) * r), Math.round(-34 + Math.sin(a) * r * 0.75), 2, 2); }
    c.fillStyle = '#e8d8ff'; c.fillRect(-2 + Math.round(40 * k), -96 - Math.round(10 * k), 3, 3); }
  if (e === 'ataca' || e === 'avisa') { const k = e === 'avisa' ? o.u : 1 - Math.abs(o.u - 0.45) * 2; c.fillStyle = '#ff6a2a'; for (let x = 50; x < 68; x += 3) if ((x + Math.floor(te * 20)) % 6 < 3) c.fillRect(x, 6, 2, 1); if (e === 'avisa') { c.fillStyle = 'rgba(255,90,40,' + (0.5 * k).toFixed(3) + ')'; c.fillRect(48, 2, 20, 6); } }      /* la marca del suelo llega a 68 y no a 92. Con 92 ensanchaba la caja de la ficha y la gota salía pequeña */
}
// La vitrina pinta además el suelo de la sala del momento. Nada encima del ente. El resto lo hace el kit

// ===================== las cinco vistas de la sala =====================
// Sin los quarks, que la sala pinta encima en su sitio, vivos y a 60 cuadros por segundo.
// Una gota es casi redonda, pero reacciona a la dirección. El labio que fluye va delante, la estela fría detrás, el núcleo caliente se adelanta,
// los ojos están en la cara de delante y de espaldas no se ven. Es luz, así que brilla entera y la normal va plana.
const GT_VISTAS = { pre: 'gt15', v: [0, 45, 90, 135, 180], lado: 90, n: { m: 8, a: 4, k: 4, f: 4 }, pases: ['color'], emis: 'todo',
  hornea(v, st, i) {
    if (st === 'm') return { e: 'avanza', te: i * 0.3, extra: { quarks: false } };
    if (st === 'a') return { e: 'avisa', te: (i + 0.5) / 4 * 0.85, extra: { quarks: false } };
    if (st === 'k') return { e: 'ataca', te: [0.12, 0.22, 0.32, 0.42][i], extra: { quarks: false } };
    if (st === 'f') return { e: 'enfria', te: (i + 0.5) / 4, t: 0.6 + i * 0.3, extra: { quarks: false, frio: 0.2 + 0.2 * i } };
    return null; } };

// ===================== la ficha =====================
// Las proporciones de la muerte son las de lo que sale de verdad. dN/dy de ALICE en los choques de plomo más centrales, 2,76 TeV.
// π⁺ 733, π⁻ 732, K⁺ 109, K⁻ 109, p 34, p̄ 33 (PRC 88, 044910) y Λ 26 (PRL 111, 222301). π⁰ como los cargados, K⁰ y neutrones como sus pares.
// 2198 piones, 438 kaones, 134 nucleones y 52 lambdas de 2822.
const GT_DECAY = [
  { p: 2198 / 2822, productos: ['pi+', 'pi-', 'pi0'], rot: 'QGP freezes into pions' },
  { p: 438 / 2822, productos: ['K+', 'K-', 'K0'], rot: 'QGP freezes into kaons' },
  { p: 134 / 2822, productos: ['p', 'pbar'], rot: 'QGP freezes into nucleons and antinucleons' },
  { p: 52 / 2822, productos: ['Lambda', 'K+'], rot: 'QGP freezes into a Λ and its K⁺' },
];
const GT_FICHA_E = {
  familia: 'cosmos', papel: 'elite', nivel: 3,
  n: 'The Primordial Drop', real: 'Quark gluon plasma', simbolo: 'QGP',
  carga: 0, cargaTxt: 'Neutral overall', masaMeV: null, vidaS: 3.3e-23, quarks: [], sabor: null,
  clase: 'elite', anti: false, gemelo: null, monstruo: 'gota', vistas: GT_VISTAS,
  vitrina: {
    pinta: gtPinta,
    destello: false,      // su nacimiento es el choque de los dos discos de plomo. El destello del kit lo tapaba
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 1.5, avanza: 2.4, avisa: 0.85, ataca: 0.9, recibe: 0.6, atraviesa: 0.6, cortado: 0.8, transforma: 1.0, muere: 2.0, pose: 3.1 },
  },
  pruebas: {
    foton: { efecto: 'atraviesa', linea: 'Mostly passes through. The Photon crosses the hot core almost untouched. Only the cold rim stops it.' },
    gluon: { efecto: 'poco', linea: 'Little damage. In the hot core a gluon quickly loses its energy. Physicists call this jet quenching. Only the cold rim feels it.' },
    w: { efecto: 'inmune', linea: 'Immune. The weak force acts far more slowly than the drop lasts.' },
    z: { efecto: 'poco', linea: 'Little damage. The Z moves a few quarks and the liquid flows around them.' },
  },
  decay: GT_DECAY,
  ficha: {
    lema: 'Matter as it was a millionth of a second after the Big Bang.',
    que: 'Two lead nuclei collide and melt for an instant. Quarks and gluons flow free, as an almost perfect liquid.',
    dato: 'At about 5.5 trillion degrees it is the hottest thing ever made, and it flows almost without friction.',
    masaComp: 'Two lead nuclei',
    beat: { foton: 'Weak', gluon: 'Weak', w: 'Immune', z: 'Weak' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE QGP 46. NIGHT 3. HALL B.',
      vis: 'Two flattened discs of lead crossed the hall and met head on. What was left boiled red and white, and it looked at me with two bubbles.',
      varela: 'Quark gluon plasma. Quarks and gluons moving freely, as they did a few millionths of a second after the Big Bang. In 2005 the RHIC collider in New York found it flows like an almost perfect liquid. When it cools below about 1.8 trillion degrees, the quarks join again into particles.',
      souto: 'The Primordial Drop. Its hot centre absorbs your shots. Hit the cold edges.',
      tu: (st) => (st.decaidos ? 'Frozen ' + st.decaidos + (st.decaidos === 1 ? ' time. ' : ' times. ') : 'Seen ' + (st.vistos || 0) + (st.vistos === 1 ? ' time. ' : ' times. ')) + (st.medidos ? 'I cooled it myself ' + st.medidos + (st.medidos === 1 ? ' time.' : ' times.') : 'It always cooled before I could measure it.'),
      frag: { n: 46, arco: 1, noche: 3, sala: 'B', txt: 'The drop swallowed my shots and kept their energy. Varela says the universe was like this for its first microseconds, with almost as much antimatter as matter. Almost. About one extra particle in a billion survived, and everything I am is made of it.' },
    },
    physics: [
      ['What it is', 'When two heavy nuclei collide head on, their protons and neutrons melt for an instant, shorter than the time light takes to cross ten protons. Quarks and gluons flow free, as they did in the first millionths of a second of the universe.'],
      ['Three signs', 'Fast quarks lose their energy crossing it. Extra strange quarks appear, so kaons and lambdas come out more often. And it flows like a liquid with almost no internal friction.'],
    ],
    hall: [
      ['In the hall', 'It flows toward you and surges in a wave. Its rim cools and throws particles, many of them strange.'],
      ['How to fight it', 'Shots through the hot core lose their energy. Hit the cold rim, or wait until it expands and cools.'],
    ],
    history: { fecha: '18 April 2005', quien: 'BRAHMS, PHENIX, PHOBOS and STAR', donde: 'RHIC, Brookhaven', imagen: 'Gold nuclei collide head on and the fireball flows like a liquid.',
      txt: ['On 18 April 2005 the four experiments of RHIC told the American Physical Society in Tampa that the matter they made flowed like an almost perfect liquid.',
        'In 2010 CERN saw quark sprays lose their energy in lead crashes. In 2012 CERN measured about 5.5 trillion degrees.'] },
    rigour: {
      real: ['Lead and gold collisions really melt protons and neutrons into a hot soup of free quarks and gluons.', 'Fast quarks lose energy crossing it, and the loss grows with the square of the distance crossed.', 'It freezes near 1.8 trillion degrees, with extra strange particles.'],
      game: ['A real drop lasts a tiny instant and is far smaller than an atom. Here it fights for a minute.', 'Light really escapes it. Here the cold rim still stops light, because the rim is made of quark particles.', 'Its eyes, its waves and the extra kaons of its rim are game. GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: [
    "J. Rafelski and B. Müller, Physical Review Letters 48, 1066 (1982).","R. Baier, Y. L. Dokshitzer, A. H. Mueller, S. Peigné and D. Schiff, Nuclear Physics B 483, 291 (1997).","Brookhaven National Laboratory, news release, 18 April 2005.",
    "ATLAS Collaboration, Physical Review Letters 105, 252303 (2010).",
    "Nature News Blog, 13 August 2012.","ALICE Collaboration, Physical Review C 88, 044910 (2013).","ALICE Collaboration, Physical Review Letters 111, 222301 (2013).","ALICE Collaboration, Nature Physics 13, 535 (2017).",
    "A. Andronic, P. Braun-Munzinger, K. Redlich and J. Stachel, Nature 561, 321 (2018)."
  ],
};
ente2('gota', GT_FICHA_E);
// La ficha vieja de KIT28 (plasma) es este mismo ente. Un ente2 oculto con monstruo plasma la quita del bestiario, así no sale dos veces.
// La fase de plasma del plomo sigue contando en su clave de siempre
ente2('plasma', { oculto: true, familia: 'cosmos', papel: 'elite', nivel: 3, n: 'The Primordial Drop', real: 'Quark gluon plasma', simbolo: 'QGP', carga: 0, masaMeV: null, vidaS: 3.3e-23, quarks: [], sabor: null,
  clase: 'elite', anti: false, gemelo: null, monstruo: 'plasma', vitrina: { pinta: gtPinta, dur: GT_FICHA_E.vitrina.dur, estados: GT_FICHA_E.vitrina.estados }, pruebas: GT_FICHA_E.pruebas, decay: GT_DECAY,
  tabs: { rigour: { real: ['Quark gluon plasma.'], game: ['Hidden. The old card of the plasma is the Primordial Drop now.'] } }, fuentes: ["ALICE Collaboration, Physical Review C 88, 044910 (2013)."] });

// El bestiario viejo lista sus fichas por ORDEN_FICHAS (datos.js). La gota ocupa el sitio de plasma, así el índice no la enseña dos veces
if (typeof ORDEN_FICHAS !== 'undefined') { const i = ORDEN_FICHAS.indexOf('plasma'); if (i >= 0) ORDEN_FICHAS.splice(i, 1, 'gota'); else if (!ORDEN_FICHAS.includes('gota')) ORDEN_FICHAS.push('gota'); }

// ===================== la élite en la sala =====================
// Tipo m9 propio. Fotón 1, Gluon 1,4 (el borde frío son hadrones), W nada. Sin quarks que atar al romperse, se congela entera.
if (typeof m9Tipo === 'function') m9Tipo('gota', { hp: GT.hp, r: GT.r, vel: GT.vel, rs: [96, 30], q: 0, alto: GT.alto, an: 8, at: 8, dur: 1, cd: [2, 3] }, [1, 1.4, 0]);
if (typeof FICHAS !== 'undefined' && !FICHAS.gota) FICHAS.gota = { n: 'The Primordial Drop', real: 'Quark gluon plasma', spr: 'gt15', cuadro: 'gt15_v135_m0' };      /* para que el cuaderno la cuente (principal.js mira FICHAS) */
if (typeof CAUSAS !== 'undefined') Object.assign(CAUSAS, { gota: ['The Primordial Drop burned you', 'Its wave shows on the floor first. Step sideways. Hit the cold rim, not the white core.'] });
setTimeout(() => { try { if (typeof OBSERVA !== 'undefined' && !OBSERVA.gota) OBSERVA.gota = ['decaidos', 'Watch it freeze into particles']; } catch (e) { } }, 0);      /* medida y vista congelarse, analizada */
const gtF = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : null;
const gtT = (m) => GT.Tf + (GT.T0 - GT.Tf) * gtCl(m.hp / (m.hpMax || GT.hp), 0, 1);
const gtU = (m) => gtCl(m.hp / (m.hpMax || GT.hp), 0, 1);
// El estado de la élite en la partida. Los golpes que se pintan, lo que ya se dijo y las tres señales
const gtS = () => { if (!G.gt15 || G.gt15.g !== G) G.gt15 = { g: G, golpes: [], fin: [], dicho: {}, senal: [0, 0, 0], tTxt: {}, nuevos: [] }; return G.gt15; };
function gtTexto(k, cada, x, y, txt, col) { const S = gtS(); if (G.t - (S.tTxt[k] || -99) < cada) return; S.tTxt[k] = G.t; texto(x, y, txt, col); }
// La radio, una vez cada frase y solo si está libre, para que no llegue tarde a otro momento
function gtRadioLibre() { const UI = typeof window !== 'undefined' && window.__coq && window.__coq.ui; if (!UI) return true; return !(UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur) || UI.radioCola && UI.radioCola.length); }
function gtRadio(k, txt, quien, dur, forzar) { const S = gtS(); if (S.dicho[k] || typeof m9Radio !== 'function') return false; if (!forzar && !gtRadioLibre()) return false; S.dicho[k] = 1; m9Radio(txt, quien, dur); return true; }
function gtSenal(i, txt) { const S = gtS(); if (S.senal[i]) return; S.senal[i] = 1; const m = gtVive(); if (m) texto(m.x, m.y + 6.4, 'Sign ' + (i + 1) + ' of 3. ' + txt, AMAR); SON.hito && SON.hito(); }
const gtVive = () => G.mon.find(q => !q.muerto && q.t === 'gota') || null;
// El radio en el mundo, que crece al fluir y al expandirse
const gtRadioM = (m) => GT.r * (m.flujo ? 1 + 0.15 * (m.flujo.k || 0) : 1);

// ---------- el apagado de chorros ----------
// Lo que pierde un tiro que cruza la gota por la recta (x0, y0) + s (ux, uy). b es la distancia de la recta al centro.
// El núcleo caliente tiene radio Rh = R calor. El camino caliente Lh y el total Lt. La pérdida crece con el cuadrado del camino (BDMPS)
// y con el cubo de la temperatura (q̂ ∝ T³). Devuelve q, lo que pasa a dar, y los puntos de entrada y salida.
function gtApaga(m, x0, y0, ux, uy) {
  const R = GT.r, dx = m.x - x0, dy = m.y - y0, s0 = dx * ux + dy * uy, b = Math.min(R, Math.abs(dx * uy - dy * ux)), dentro = Math.hypot(dx, dy) < R * 0.9, Rh = R * (m.calor || GT.apaga.Rh);
  const Lh = 2 * Math.sqrt(Math.max(0, Rh * Rh - b * b)), Lt = 2 * Math.sqrt(Math.max(0, R * R - b * b)), L = (dentro ? 0.5 : 1) * (Lh + GT.apaga.borde * (Lt - Lh));
  const tau = Math.pow(gtT(m) / GT.T0, 3), pierde = 1 - Math.exp(-GT.apaga.k * tau * (L / R) * (L / R)), sE = s0 - Lt / 2, sS = s0 + Lt / 2;
  return { q: 1 - pierde, b, L, Lt, ex: x0 + ux * sE, ey: y0 + uy * sE, sx: x0 + ux * sS, sy: y0 + uy * sS };
}
// La recta del golpe. El perno del Fotón que está tocando, si lo hay. Si no, la línea del físico a donde apunta (látigo, chorro y las armas nuevas)
function gtLinea(m, f) {
  if (f === 0) { let mejor = null, bd = 1e9; for (const s of G.tiros) { if (s.k !== 0 || s.v <= 0 || (s.no && s.no[m.id])) continue; const d = distSeg(m.x, m.y, s.x, s.y, s.x + s.vx * PASO, s.y + s.vy * PASO); if (d < GT.r + 0.3 && d < bd) { bd = d; mejor = s; } }
    if (mejor) { const v = Math.hypot(mejor.vx, mejor.vy) || 1; return { x0: mejor.x, y0: mejor.y, ux: mejor.vx / v, uy: mejor.vy / v, perno: mejor }; } }
  const J = G.J; return { x0: J.x, y0: J.y, ux: J.fx, uy: J.fy, perno: null };
}
// Un golpe que entra. Apunta lo que se pinta, lo dice, enciende la primera señal y, con la luz, saca el fotón que cruza por el otro lado
function gtGolpe(m, f, Lr, A) {
  const S = gtS(), t = G.t; S.golpes.push({ t0: t, f, q: A.q, ex: A.ex, ey: A.ey, sx: A.sx, sy: A.sy, ux: Lr.ux, uy: Lr.uy }); if (S.golpes.length > 24) S.golpes.shift();
  if (A.q < 0.4) { gtTexto('apaga', 1.1, A.ex, A.ey + 3.2, 'quenched ' + Math.round((1 - A.q) * 100) + '%', M9_GRIS); m.nApaga = (m.nApaga || 0) + 1;
    if (m.nApaga >= 2) { gtSenal(0, 'Jet quenching'); gtRadio('apaga', 'It eats your shots in the middle. Hit the cold edges. Like soup.', 'souto', 4.5); } }
  else if (A.q > 0.78) gtTexto('borde', 1.0, A.ex, A.ey + 3.2, 'cold rim', AMAR);
  if (f === 1 && A.q < 0.6) { m.calorExtra = (m.calorExtra || 0) + 1; m.tTraga = t; }      // el Gluon se lo traga. Su energía se queda dentro y la calienta un poco
  if (f === 0 && Lr.perno && A.q < 0.75) { const p = Lr.perno, v = Math.hypot(p.vx, p.vy) || 34, resto = p.v - A.Lt / v;      // la luz cruza. Un fotón sale por el otro lado con la energía que no dejó
    if (resto > 0.08) S.nuevos.push({ k: 0, x: A.sx + Lr.ux * 0.3, y: A.sy + Lr.uy * 0.3, x0: A.sx, y0: A.sy, vx: p.vx, vy: p.vy, v: resto, no: { [m.id]: 1 }, reb: 0, f: (p.f || 1) * (1 - A.q), d: p.d, deGota: 1 });
    gtTexto('luz', 3, A.sx, A.sy + 3, 'light passes through', [1, 0.86, 0.55]); }
}
// ---------- moverse, la ola y el enfriamiento ----------
const gtDentro = (x, y, mg) => Math.abs(x) <= LIM.x - mg && y >= LIM.y0 + mg && y <= LIM.y1 - mg;
// La lengua de la ola en el mundo. Sale del borde por ang y llega a L. Devuelve el largo que cabe en la sala
function gtLargo(m, ang) { let L = GT.ola.L; while (L > 3 && !gtDentro(m.x + Math.cos(ang) * (GT.r + L), m.y + Math.sin(ang) * (GT.r + L), 0.3)) L -= 0.5; return L; }
const gtAncho = (s) => GT.ola.ancho * (0.62 + 0.55 * Math.sin(Math.PI * Math.min(1, s * 0.85 + 0.12)));      // la lengua, más gorda en medio
function gtOla(m) {
  const J = G.J, a0 = Math.atan2(J.y - m.y, J.x - m.x), dos = !!m.flujoHecho && azar() < 0.55;
  m.ola = { t0: G.t, fase: 'aviso', dur: m.flujoHecho ? GT.ola.avisoX : GT.ola.aviso, angs: dos ? [a0 - 0.42, a0 + 0.42] : [a0], hecho: [], L: [], k: 0, dos };
  m.ola.L = m.ola.angs.map(a => gtLargo(m, a)); SON.carga && SON.carga(m.ola.dur, m.x, m.y);
}
function gtOlaPaso(m, dt) {
  const O = m.ola, J = G.J, u = (G.t - O.t0) / O.dur;
  if (O.fase === 'aviso') { if (u < 0.55) { const a0 = Math.atan2(J.y - m.y, J.x - m.x); O.angs = O.dos ? [a0 - 0.42, a0 + 0.42] : [a0]; O.L = O.angs.map(a => gtLargo(m, a)); }      // te sigue y luego fija la línea
    if (u >= 1) { O.fase = 'sube'; O.t0 = G.t; O.dur = GT.ola.sube; SON.embiste && SON.embiste(m.x, m.y); tiembla(2.2); if (typeof SON9 !== 'undefined' && SON9.gota) SON9.gota(m.x, m.y); } return; }
  if (O.fase === 'sube') { O.k = gtSuave(u);
    O.angs.forEach((a, i) => { if (O.hecho[i]) return; const ux = Math.cos(a), uy = Math.sin(a), bx = m.x + ux * GT.r * 0.8, by = m.y + uy * GT.r * 0.8, L = O.L[i] * O.k + GT.r * 0.2, sl = (J.x - bx) * ux + (J.y - by) * uy, la = Math.abs((J.x - bx) * -uy + (J.y - by) * ux);
      if (sl > -0.5 && sl < L + 0.4 && la < gtAncho(sl / (O.L[i] + 0.1)) + 0.35) { if (danaJugador(GT.ola.dano, J.x - ux, J.y - uy, GT.NAR, 'gota')) O.hecho[i] = true; } });
    if (u >= 1) { O.fase = 'baja'; O.t0 = G.t; O.dur = GT.ola.baja; } return; }
  if (O.fase === 'baja') { O.k = 1 - gtSuave(u); if (u >= 1) { m.ola = null; m.cd = ent(GT.ritmo[0], GT.ritmo[1]) * (m.flujoHecho ? 0.85 : 1); } }
}
// El enfriamiento. Un sector del borde se apaga, se le forman los hadrones y salen disparados. Muchos son extraños
function gtFrio(m) { const J = G.J, a0 = Math.atan2(J.y - m.y, J.x - m.x) + (azar() - 0.5) * 0.7; m.frio = { t0: G.t, fase: 'aviso', ang: a0 }; m.nFrio = (m.nFrio || 0) + 1; SON.carga && SON.carga(GT.frio.aviso, m.x, m.y); }
// Lo que sale de cada trozo de borde. Proporciones del juego con extrañeza de más (ver RIGOUR). π 60 %, K 28 %, p 12 %
function gtHadron() { const r = azar(), q = azar() < 0.5 ? 1 : -1; return r < 0.6 ? { n: q > 0 ? 'π⁺' : 'π⁻', k: 'pi', q } : r < 0.88 ? { n: q > 0 ? 'K⁺' : 'K⁻', k: 'K', q } : { n: q > 0 ? 'p' : 'p̄', k: 'p', q }; }
function gtFrioPaso(m, dt) {
  const F = m.frio, u = (G.t - F.t0) / GT.frio.aviso;
  if (F.fase === 'aviso') { m.calorObj = GT.frio.calor; if (u < 1) return; F.fase = 'suelta'; F.t1 = G.t;
    const n = GT.frio.n, S = gtS(); let extr = 0;
    for (let i = 0; i < n; i++) { const a = F.ang + (i - (n - 1) / 2) / ((n - 1) / 2) * GT.frio.abre * (0.85 + 0.3 * azar()), h = gtHadron(), x = m.x + Math.cos(a) * GT.r * 0.95, y = m.y + Math.sin(a) * GT.r * 0.95, v = h.k === 'p' ? 9 : 12 + azar() * 1.6;
      const col = h.k === 'K' ? kitF(BIBLIA.sabor.s) : h.k === 'p' ? kitF(BIBLIA.nucleon.p) : kitF(h.q > 0 ? BIBLIA.carga.pos.luz : BIBLIA.carga.neg.luz); if (h.k === 'K') extr++;
      m9Bala({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: h.k === 'p' ? 0.65 : 0.55, dano: GT.frio.dano[h.k], col, fuente: 'gota', dur: 1.3, traza: true, vidaTraza: 2.4, w: h.q * (h.k === 'pi' ? 2.4 : h.k === 'K' ? 1.6 : 0.8), para: true });
      S.fin.push({ k: 'lab', t0: G.t, x, y, a, s: h.n, col: h.k === 'K' ? '#c9a2ff' : h.q > 0 ? '#ffc890' : '#9ad8ff' }); }
    // a veces un hadrón extraño se queda a pelear. La extrañeza sale a pares, s y s̄
    if (m.nFrio % 2 === 0 && gtVivosDe(m) < GT.vivos && m9Vivos() < MAX_VIVOS - 3) { gtSuelta(m, F.ang, 1); extr += 2; }
    if (extr) { gtSenal(1, 'Strangeness enhancement'); gtRadio('extr', 'Kaons. A plasma cooks up extra strange quarks.', 'varela', 4.5); gtTexto('extr', 4, m.x, m.y + 5.4, 'extra strange hadrons', [0.75, 0.6, 1]); }
    SON.rayo && SON.rayo(m.x, m.y); tiembla(1.6); return; }
  if (G.t - F.t1 > 0.4) { m.frio = null; m.calorFin = G.t + GT.frio.dur; m.cd = ent(GT.ritmo[0], GT.ritmo[1]); }
}
const gtVivosDe = (m) => G.mon.reduce((n, o) => n + (!o.muerto && o.deGota === m.id ? 1 : 0), 0);
// Hadrones vivos que siguen la pelea. n veces una pareja con la extrañeza que cuadra. K⁺ K⁻, Λ con su K⁺ o K⁰ K̄⁰
function gtSuelta(m, ang, n, todos) {
  const lista = []; for (let i = 0; i < n; i++) { const r = azar(), a = ang + (i - (n - 1) / 2) * 1.1, x = m.x + Math.cos(a) * (GT.r + 0.6), y = m.y + Math.sin(a) * (GT.r + 0.6), c = { x: clamp(x, -LIM.x + 1, LIM.x - 1), y: clamp(y, LIM.y0 + 1, LIM.y1 - 1) };
    const sq = (t, anti, a2) => { const aa = a2 === undefined ? a + (azar() - 0.5) : a2, d = 2.2, n2 = engendra(t, clamp(c.x + Math.cos(aa) * d, -LIM.x + 1, LIM.x - 1), clamp(c.y + Math.sin(aa) * d, LIM.y0 + 1, LIM.y1 - 1), { x: m.x, y: m.y }, anti); if (!n2.fantasma) { n2.deGota = m.id; lista.push(n2); } return n2; };
    if (r < 0.45 || !TIPOS.lambda && !TIPOS.kaon0) { sq('kaon', false, a - 0.5); sq('kaon', true, a + 0.5); }
    else if (r < 0.75 && TIPOS.lambda && typeof NACE9 !== 'undefined' && NACE9.lambda) NACE9.lambda(sq, c);
    else if (TIPOS.kaon0 && typeof NACE9 !== 'undefined' && NACE9.par_k0) NACE9.par_k0(sq, c);
    else { sq('kaon', false, a - 0.5); sq('kaon', true, a + 0.5); } }
  return lista;
}
// ---------- el flujo, el momento épico de media vida ----------
function gtFlujo(m) { m.flujo = { t0: G.t, fase: 'crece', k: 0, Rp: GT.r, hecho: false, enf: 0 }; m.flujoHecho = true; m.ola = null; m.frio = null;
  if (typeof epicoToma === 'function') epicoToma('gota_flujo', GT.flujo.crece + GT.flujo.queda + GT.flujo.vuelve);
  tiembla(5); SON.hito && SON.hito(); G.destello = Math.max(G.destello, 0.25); gtSenal(2, 'Flow, like a perfect liquid');
  gtRadio('flujo', 'It expands and cools. Like the universe did.', 'varela', 4.5, true); texto(m.x, m.y + 6, 'It expands like a perfect liquid', AMAR); }
function gtFlujoPaso(m, dt) {
  const Fl = m.flujo, J = G.J, F = GT.flujo, e = G.t - Fl.t0;
  if (Fl.fase === 'crece') { const u = gtCl(e / F.crece, 0, 1), k = 1 - Math.pow(1 - u, 2.2), R0 = Fl.Rp; Fl.Rp = GT.r + (F.R - GT.r) * k; Fl.k = k; m.calorObj = 0.18;
      const enf = F.enfria * m.hpMax * k; m.hp -= enf - Fl.enf; m.porSolo = (m.porSolo || 0) + enf - Fl.enf; Fl.enf = enf;      // al expandirse se enfría sola
      const dj = Math.hypot(J.x - m.x, J.y - m.y); if (!Fl.hecho && dj > R0 - 0.6 && dj < Fl.Rp + 0.5 && J.dash <= 0) { if (danaJugador(F.dano, m.x, m.y, GT.NAR, 'gota')) Fl.hecho = true; }      // el frente que avanza. Se salta con la esquiva
      if (u >= 1) { Fl.fase = 'queda'; Fl.t1 = G.t; } return; }
  if (Fl.fase === 'queda') { m.calorObj = 0.18; if (G.t - Fl.t1 >= F.queda) { Fl.fase = 'vuelve'; Fl.t2 = G.t; } return; }
  if (Fl.fase === 'vuelve') { const u = gtCl((G.t - Fl.t2) / F.vuelve, 0, 1); Fl.k = 1 - gtSuave(u); Fl.Rp = GT.r + (F.R - GT.r) * Fl.k; if (u >= 1) { m.flujo = null; m.cd = 1.2; m.calorFin = G.t + 1.5; } }
}
// ---------- la entrada, el momento grande ----------
// Dos núcleos de plomo cruzan la sala por la línea del haz, aplastados como monedas, y chocan de frente en P. Little Bang.
// Sale la almendra caliente, que se da la vuelta (el flujo elíptico) y se recoge en la gota
function gtEntra() {
  const J = G.J; let P = null; for (let k = 0; k < 24 && !P; k++) { const a = azar() * 6.2832, d = 6.5 + azar() * 1.5, x = J.x + Math.cos(a) * d, y = J.y + Math.sin(a) * d * 0.55; if (gtDentro(x, y, GT.r + 1.4)) P = { x, y }; }
  if (!P) P = { x: clamp(-J.x * 0.4, -LIM.x + 5, LIM.x - 5), y: clamp(-J.y * 0.4, LIM.y0 + 5, LIM.y1 - 5) };
  const e0 = G.estres; G.estres = true; const m = engendra('gota', P.x, P.y); G.estres = e0;
  gtArma(m, 'entra'); m.P = P;
  gtMundo();      // lo que se pinta en el suelo y en el aire, sea cual sea el estado del monstruo
  if (typeof epicoToma === 'function') epicoToma('gota', GT.entra.dur);      /* árbitro común, regla de jefes y élites. eliteLanza ya esperó a que no hubiera otro en curso, así que epicoLibreJefe('gota') es siempre sí aquí */
  gtRadio('entra', 'Lead on lead. For an instant the quarks are free. It doesn\'t last.', 'varela', 4.5, true);
  SON.hazCarga && SON.hazCarga(GT.entra.choque, P.x, P.y);
  if (typeof CINE !== 'undefined' && !CINE) { const p = pies((P.x + J.x) / 2, (P.y + J.y) / 2, 1); CINE = { cam: [p[0] - VW / 2, p[1] - VH * 0.55], vel: 2.4, gota: true }; }      // la cámara mira el choque entre los dos, como la entrada de un jefe
  return m;
}
function gtEntraPaso(m) {
  const e = G.t - m.t0g, J = G.J, P = m.P; m.x = P.x; m.y = P.y; m.hp = m.hpFin = m.hpMax;
  if (!m.chocado && e >= GT.entra.choque) { m.chocado = true; G.destello = Math.max(G.destello, 0.9); tiembla(10); G.parada = Math.max(G.parada, 0.12); SON.choque && SON.choque(P.x, P.y); SON.gamma && SON.gamma(P.x, P.y);
    efecto({ k: 'onda', x: P.x, y: P.y, z: 0.6, r0: 20, r1: 260, dur: 0.7, col: [1, 0.9, 0.7], gr: 4 }); efecto({ k: 'luz', x: P.x, y: P.y, z: 1, dur: 0.4, col: [1, 0.95, 0.8], r: 120, fz: 3, lf: 1.4 });
    if (Math.hypot(J.x - P.x, J.y - P.y) < GT.entra.R) danaJugador(GT.entra.dano, P.x, P.y, BLANCO, 'gota');
    texto(P.x, P.y + 6, 'Little Bang. Quark gluon plasma', AMAR); }
  if (e >= GT.entra.dur - 0.5 && typeof CINE !== 'undefined' && CINE && CINE.gota) CINE = null;
  if (e >= GT.entra.dur) { m.fase = 'vive'; m.cd = 1.2; }
}
// Los campos de una gota nueva
function gtArma(m, fase) {
  Object.defineProperty(m, 'atur', { get() { return 0; }, set(v) { if (v > 0.05) m.aturZ = G.t; }, configurable: true });      // un líquido no se aturde. El Z solo empuja un par de quarks
  Object.assign(m, { fase, q: 0, t0g: G.t, P: { x: m.x, y: m.y }, hpMax: GT.hp, hp: GT.hp, hpFin: GT.hp, porJ: 0, porSolo: 0, calor: GT.apaga.Rh, calorObj: GT.apaga.Rh, cd: 1.4, eliteSigue: true, z: 0, ola: null, frio: null, flujo: null, nS: 2, tS: G.t, fase0: azar() * 6 });
  if (fase !== 'entra') gtMundo(); return m;
}
// ---------- la muerte. Se congela entera en hadrones ----------
function gtCongelaYa(m) {
  if (m.fase === 'muere') return; if (m.fase !== 'entra' && m.hpFin !== undefined && m.hp < m.hpFin) { m.porJ = (m.porJ || 0) + m.hpFin - Math.max(0, m.hp); m.hpFin = m.hp; }      // el golpe que la congela es tuyo
  const mio = (m.porJ || 0) / Math.max(1, (m.porJ || 0) + (m.porSolo || 0)); m.fase = 'muere'; m.tM = G.t; m.gana = mio >= GT.mio; m.mio = mio; m.ola = null; m.frio = null; m.flujo = null; m.hp = 1;
  SON.decae && SON.decae(m.x, m.y); tiembla(4); texto(m.x, m.y + 6, 'Freeze out. 155 MeV', AMAR);
}
// La entrada del mundo de la gota en m9S().fin. Pinta lo de la gota en el suelo y en el aire mientras haga falta
function gtMundo() { const L = m9S().fin || []; if (!L.some(f => f.t === 'gota' && f.dur > 0)) m12Fin({ t: 'gota', k: 'mundo', dur: 1e9 }); }
function gtCongelaFin(m) {
  const J = G.J, S = gtS(); m.muerto = true; G.decaidos.gota = (G.decaidos.gota || 0) + 1; G.decaen = (G.decaen || 0) + 1; G.bajas[3]++; G.total++;
  G.destello = Math.max(G.destello, 0.6); tiembla(8); G.parada = Math.max(G.parada, 0.08); SON.choque && SON.choque(m.x, m.y); SON.muerte && SON.muerte(true, m.x, m.y);
  S.fin.push({ k: 'congela', t0: G.t, x: m.x, y: m.y, todas: S.senal.every(Boolean) });
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 30, r1: 300, dur: 0.8, col: GT.NAR, gr: 4 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 1, dur: 0.5, col: [1, 0.85, 0.6], r: 140, fz: 3, lf: 1.2 });
  // la lluvia de hadrones. Los que se quedan a pelear son extraños de más, la última señal
  gtSuelta(m, Math.atan2(J.y - m.y, J.x - m.x) + Math.PI, m.gana ? 1 : 2, true);
  if (S.senal.every(Boolean)) texto(m.x, m.y + 7.2, 'Three signs of a quark gluon plasma', AMAR);
  if (m.gana) { mide('gota'); for (let i = 0; i < 10; i++) evento(6, '*'); J.hp = Math.min(100, J.hp + 20); texto(J.x, J.y + 4, 'You cooled ' + Math.round(m.mio * 100) + '% of it. Measured', AMAR); SON.victoria && SON.victoria();
    gtRadio('gana', 'Frozen and measured. Full of strange quarks, like this lab.', 'varela', 5, true); eliteFin('gana');
    if (!G.fin && typeof ofrece === 'function') { ofrece(2); G.eleccion = { lote: G.oleada, t0: G.t, minRar: 2 }; } }
  else { for (let i = 0; i < 4; i++) evento(2, 'gota'); texto(J.x, J.y + 4, 'It cooled on its own. Not measured', [1, 0.7, 0.6]); gtRadio('sola', 'It froze on its own. Next time cool it faster. Hit the edges.', 'souto', 4.5, true); eliteFin('sola'); }
}

// ---------- el monstruo ----------
if (typeof M9 !== 'undefined') M9.gota = {
  get frame0() { return gtF('gt15_v180_m0') || 'pion_m0'; },
  paso(m, dt, d, ux, uy) {
    if (m.fase === undefined) gtArma(m, 'vive');      // una gota sacada sin la élite (pruebas, práctica) arranca ya formada
    const t = G.t, J = G.J, S = gtS();
    // lo que bajó la vida desde el último paso es tuyo. El láser pega a pelo, sin pasar por danaMonstruo, así que su apagado va aquí
    if (G.laser && G.laser.obj === m.id && G.laser.t === t && G.laser.da) { const L = G.laser, I = INSTRUMENTOS.laser, dd = I.dano * J.m.danF * (1 + 2 * L.k) * TABLA[0].gota, l = Math.hypot(L.x1 - L.x0, L.y1 - L.y0) || 1;
      const A = gtApaga(m, L.x0, L.y0, (L.x1 - L.x0) / l, (L.y1 - L.y0) / l); m.hp += dd * (1 - A.q); if (m.hp > m.hpFin) m.hp = m.hpFin; if (A.q < 0.4 && t - (m.tLz || -9) > 0.6) { m.tLz = t; gtGolpe(m, 0, { ux: (L.x1 - L.x0) / l, uy: (L.y1 - L.y0) / l, perno: null }, A); } }
    if (m.hpFin !== undefined && m.hp < m.hpFin && m.fase !== 'entra' && m.fase !== 'muere') m.porJ += m.hpFin - m.hp;
    m.kx = 0; m.ky = 0;      // ni el Fotón la empuja ni el Gluon la arrastra. Es un líquido de diez mil kilos de energía
    for (const s of S.nuevos) G.tiros.push(s); S.nuevos.length = 0;
    if (m.aturZ && t - m.aturZ < 0.1) { m.aturZ = 0; gtTexto('z', 2, m.x, m.y + 4, 'barely. The liquid flows around it', M9_GRIS); }
    if (m.fase === 'entra') { gtEntraPaso(m); m.hpFin = m.hp; return; }
    if (typeof CINE !== 'undefined' && CINE && CINE.gota) CINE = null;
    if (m.fase === 'muere') { m.hp = 1; if (t - m.tM >= 2.0) gtCongelaFin(m); return; }
    // su calor. El núcleo caliente se encoge cuando el borde se enfría o se expande, y vuelve despacio. Lo que se traga del Gluon la calienta un poco
    if (!m.frio && !m.flujo && t > (m.calorFin || 0)) m.calorObj = GT.apaga.Rh;
    m.calor += ((m.calorObj || GT.apaga.Rh) - m.calor) * Math.min(1, dt * 3);
    if (m.calorExtra) { m.hp = Math.min(m.hpMax, m.hp + m.calorExtra * 2.5); m.calorExtra = 0; }
    // se enfría sola, como cualquier gota que se expande
    const solo = GT.solo * m.hpMax * dt; m.hp -= solo; m.porSolo += solo;
    m.hpFin = m.hp;      // desde aquí lo que baje en este paso es suyo, y lo que baje antes del paso siguiente es tuyo
    // la extrañeza dentro. Cada pocos segundos un gluon se parte en un par s s̄, hasta diez
    if (t - m.tS > 3.4 && m.nS < 10) { m.tS = t; m.nS += 2; S.fin.push({ k: 'par', t0: t }); }
    if (m.hp <= 0) { gtCongelaYa(m); m.hpFin = m.hp; return; }
    // el flujo a media vida, cuando está libre
    if (!m.flujoHecho && !m.ola && !m.frio && gtU(m) <= 0.5 && (typeof epicoLibreJefe !== 'function' || epicoLibreJefe('gota_flujo'))) gtFlujo(m);      /* regla de jefes y élites del árbitro */
    if (m.flujo) { gtFlujoPaso(m, dt); m.hpFin = m.hp; if (m.hp <= 0) gtCongelaYa(m); return; }
    // el contacto quema
    if (d < GT.r * 0.82 && t - (m.tToca || -9) > GT.contacto.cada) { m.tToca = t; danaJugador(GT.contacto.dano, m.x, m.y, GT.NAR, 'gota'); }
    if (m.ola) { gtOlaPaso(m, dt); m.hpFin = m.hp; return; }
    if (m.frio) { gtFrioPaso(m, dt); m.hpFin = m.hp; return; }
    // fluye hacia su distancia y se mece de lado, sin viscosidad casi, con un deslizar suave
    const want = GT.dist, k = gtCl((d - want) / 3, -1, 1), lat = Math.sin(t * 0.55 + m.fase0) * 0.55, vx = (ux * k - uy * lat) * GT.vel, vy = (uy * k + ux * lat) * GT.vel;
    m.vx = (m.vx || 0) + (vx - (m.vx || 0)) * Math.min(1, dt * 2.5); m.vy = (m.vy || 0) + (vy - (m.vy || 0)) * Math.min(1, dt * 2.5);
    m.x += m.vx * dt; m.y += m.vy * dt; m.x = clamp(m.x, -LIM.x + GT.r + 0.4, LIM.x - GT.r - 0.4); m.y = clamp(m.y, LIM.y0 + GT.r + 0.4, LIM.y1 - GT.r - 0.4);
    if (m.cd <= 0 && d < 18) { m.nAt = (m.nAt || 0) + 1; if (m.nAt % 3 === 0) gtFrio(m); else gtOla(m); }
    m.hpFin = m.hp;
  },
  // rota a golpes no deja quarks atados. Se congela entera, que es su muerte de verdad
  mata(m) { if (m.fase === 'entra') { m.hp = m.hpMax; return true; } gtCongelaYa(m); return true; },
  // el apagado de chorros, golpe a golpe. Lo llama el envoltorio común de danaMonstruo (jefe_antihelio.js, M9[tipo].multF)
  multF(m, f) {
    if (m.fase === 'entra' || m.fase === 'muere') return 0; if (f > 1) return 1;
    const Lr = gtLinea(m, f), A = gtApaga(m, Lr.x0, Lr.y0, Lr.ux, Lr.uy); gtGolpe(m, f, Lr, A); if (A.q < 0.35) m.golpe = 0.03; return A.q;
  },
  W() { return false; },
  noW: 'Too slow. The weak force needs far longer than it lives',
  transforma() { return false; },
  botArma(m, d, alG) { return d < alG + GT.r ? 1 : 0; },
  botMueve(m, J, huye, huyeRecta) {
    if (m.fase === 'entra') { huye(m.P.x, m.P.y, GT.entra.R + 2, 8, G.t - m.t0g > GT.entra.choque - 0.6); return [0, 0]; }
    huye(m.x, m.y, GT.r + 2.6, 3, false);
    if (m.ola) m.ola.angs.forEach((a, i) => { const ux = Math.cos(a), uy = Math.sin(a), bx = m.x + ux * GT.r, by = m.y + uy * GT.r; huyeRecta(bx, by, bx + ux * m.ola.L[i], by + uy * m.ola.L[i], GT.ola.ancho + 1.4, 7, m.ola.fase !== 'aviso' || G.t - m.ola.t0 > m.ola.dur * 0.4); });
    if (m.flujo && m.flujo.fase === 'crece') huye(m.x, m.y, GT.flujo.R + 2, 9, true);
    return [0, 0]; },
  dibuja(m, S, pon) { gtDibuja(m, S, pon); },
  finD(f, S, pon) { gtDibujaMundo(f, S, pon); },
};

// ===================== el dibujo en la sala =====================
// El rumbo. Te vigila mientras fluye. Al avisar y en la ola mira por su lengua. Al enfriarse, al sector que va a soltar. Quieta al expandirse y al morir
function gtRumbo(m) {
  if (typeof dirElige !== 'function') return 180; if (m.fase === 'muere' || m.flujo) return m.d8 ? m.d8.g : 180;
  if (m.fase === 'entra') return dirElige(m, { mira: G.J, ya: true });
  if (m.ola) { const a = m.ola.angs.length > 1 ? (m.ola.angs[0] + m.ola.angs[1]) / 2 : m.ola.angs[0]; return dirElige(m, { dx: Math.cos(a), dy: Math.sin(a), ya: true, hist: 5 }); }
  if (m.frio) return dirElige(m, { dx: Math.cos(m.frio.ang), dy: Math.sin(m.frio.ang), ya: true, hist: 6 });
  return dirElige(m, { mira: G.J, hist: 10 });
}
function gtCuadro(m) {
  const t = G.t; if (m.ola) { const O = m.ola, u = gtCl((t - O.t0) / O.dur, 0, 0.999); if (O.fase === 'aviso') return ['a', Math.floor(u * 4)]; if (O.fase === 'sube') return ['k', Math.min(3, Math.floor(u * 4))]; return ['k', 3 - Math.min(3, Math.floor(u * 4))]; }
  if (m.frio) { const u = gtCl((t - m.frio.t0) / GT.frio.aviso, 0, 0.999); return ['f', m.frio.fase === 'aviso' ? Math.floor(u * 4) : 3]; }
  if (m.fase === 'muere') return ['f', Math.min(3, Math.floor((t - m.tM) / 0.4))];
  if (m.calorFin && t < m.calorFin) return ['f', Math.min(3, Math.floor((m.calorFin - t) / GT.frio.dur * 4))];
  return ['m', Math.floor(t * 4.2 + m.fase0) % 8];
}
// La proyección de la sala para lo que pinta el código encima del cuadro (quarks, labio, ojos). La misma cuenta que el horneado
function gtProy(v, esp) { const C = gtCam(GT_TH[v] !== undefined ? GT_TH[v] : 0); return (a, d, h) => { const p = C.p(a, d, h); return [esp ? -p[0] : p[0], p[1], p[2]]; }; }
function gtDibuja(m, S, pon) {
  const t = G.t, g = S(pies(m.x, m.y)), T = gtT(m), u = gtU(m), Fl = m.flujo, e = m.fase;
  if (e === 'entra') { gtDibujaEntra(m, S, pon); if (t - m.t0g < GT.entra.choque + 0.15) return; }
  const nace = e === 'entra' ? gtSuave((t - m.t0g - GT.entra.choque - 0.4) / 1.6) : 1, muere = e === 'muere' ? gtCl((t - m.tM) / 2.0, 0, 1) : 0;
  const kf = Fl ? Fl.k : 0, ex = (0.3 + 0.7 * nace) * (1 + 0.25 * kf) * (1 + 0.1 * muere), ey = (0.3 + 0.7 * nace) * (1 - 0.32 * kf) * (1 - 0.25 * muere * muere);
  // la luz que da. Más blanca y fuerte cuanto más caliente, y se enrojece al enfriarse
  const calorK = (T - GT.Tf) / (GT.T0 - GT.Tf), luz = mezcla(GT.ROJO, GT.BLANCO, 0.25 + 0.6 * calorK), c = S(pies(m.x, m.y, 2.6 * ey));
  PIN.sombra(g[0], g[1], 60 * ex, 20 * ex, 0.5 * nace); PIN.mancha(g[0], g[1] - 4, 90 * ex, 34 * ex, GT.NAR, (0.35 + 0.25 * calorK) * nace * (1 - muere), 1.6);
  foco(c[0] + CX, c[1] + CY, 150 + 60 * kf, luz, (1.6 + 1.6 * calorK) * nace * (1 - 0.7 * muere), 1.1);
  if (e === 'entra' && nace <= 0) return;
  // el cuerpo, en su vista
  const cu = gtCuadro(m), C = typeof dirCuadro === 'function' ? dirCuadro(GT_VISTAS, gtRumbo(m), cu[0], cu[1], 'gt15_v90_m0', (m.d8 && m.d8.lr) || 1) : { f: 'gt15_v90_m0', esp: false, v: 90 };
  const fr = gtF(C.f) || gtF('gt15_v90_m0'); let tinte = null;
  if (e === 'entra' && nace < 1) tinte = [1, 0.97, 0.88, 0.85 * (1 - nace)]; else if (muere > 0) tinte = [0.4, 0.16, 0.12, 0.6 * gtSuave(muere * 1.4)]; else if (m.tTraga && t - m.tTraga < 0.3) tinte = [1, 0.95, 0.75, 0.35 * (1 - (t - m.tTraga) / 0.3)];
  if (fr) m9Spr(pon, m, fr, { ex, ey, esp: C.esp, tinte, alfa: muere > 0.85 ? (1 - muere) / 0.15 : 1, rs: [0, 0] });
  else { PIN.mancha(c[0], c[1], 60, 50, GT.NAR, 0.9, 1.4); PIN.mancha(c[0], c[1], 30, 26, GT.BLANCO, 0.9, 1.2); }
  // la firma. Los quarks sueltos nadan por dentro, los gluones los unen un instante, los extraños llevan su anillo violeta
  if (fr && muere < 0.7) gtQuarksSala(m, g, C, ex, ey, kf, muere);
}
// Los quarks de la sala. Sólidos con luz, encima del cuerpo, en su sitio de la vista. Se reparten por la piscina cuando se expande
function gtQuarksSala(m, g, C, ex, ey, kf, muere) {
  const t = G.t, pr = gtProy(C.v || 90, C.esp), ord = pant(m.x, m.y)[1] + 0.02, pts = [], nS = m.nS || 2, esc = 1 + 2.4 * kf;
  for (let i = 0; i < GT_Q.length; i++) { const q = gtQuarkPos(i, t * 1.3, 1), p = pr(q[0] * esc, q[1] * esc, q[2] * (1 - 0.6 * kf)), x = g[0] + p[0] * (kf ? 1 : ex), y = g[1] + p[1] * (kf ? 1 : ey); pts.push([x, y, GT_Q[i][0], GT_Q[i][1] || i < nS]); }
  const al = 1 - muere;
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const A = pts[i], B = pts[j], dd = Math.hypot(A[0] - B[0], A[1] - B[1]); if (dd > 24 || gtH(i * 7 + j, Math.floor(t * 2.3)) > 0.4) continue; PIN.linea(A[0], A[1], B[0], B[1], 1, [0.55, 1, 0.65], 0.55 * al, 1.6, 1, -t * 40); }
  for (const [x, y, cc, s] of pts) { const col = kitF(BIBLIA.color[cc]), it = PIN.solido(ord, true), r = 1.8, pts8 = [[x, y]], cs = [[1, 1, 1, al]];
    if (s) PIN.anillo(x, y, 3, 1, kitF(BIBLIA.sabor.s), 0.95 * al);
    for (let k = 0; k <= 8; k++) { const a = k * 0.785; pts8.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); cs.push([col[0], col[1], col[2], al]); }
    for (let k = 1; k < pts8.length - 1; k++) PIN.tri(it, pts8[0][0], pts8[0][1], cs[0], cs[0][3], pts8[k][0], pts8[k][1], cs[k], cs[k][3], pts8[k + 1][0], pts8[k + 1][1], cs[k + 1], cs[k + 1][3]); }
}
// La entrada. Raíles del haz desde las dos paredes, el punto del choque marcado y los dos discos de plomo que llegan aplastados.
// Al chocar, destello, los trozos que no chocan siguen por el haz y sale la almendra que se da la vuelta
function gtDibujaEntra(m, S, pon) {
  const t = G.t, e = t - m.t0g, P = m.P, ch = GT.entra.choque, kAv = gtCl(e / ch, 0, 1), a = S(pies(-LIM.x - 1, P.y)), b = S(pies(LIM.x + 1, P.y)), c = S(pies(P.x, P.y));
  PIN.oscuro(0.45, 0.5, 0.75, 0.5 * gtCl(1 - (e - ch - 1.2) / 1, 0, 1));
  if (e < ch) { fxCarril(a[0], a[1], c[0], c[1], 10, kAv, [0.7, 0.8, 1], 0.8); fxCarril(b[0], b[1], c[0], c[1], 10, kAv, [0.7, 0.8, 1], 0.8); fxZona(c[0], c[1], GT.entra.R * M.PXM, kAv, GT.AVISO, 1);
    for (const sg of [-1, 1]) { const k = Math.pow(kAv, 2.5), x = P.x + sg * (LIM.x + 2 - P.x * sg) * (1 - k), p = S(pies(x, P.y, 1.4)), q = S(pies(x - sg * 6, P.y, 1.4));
      fxCometa(p[0], p[1], sg > 0 ? -1 : 1, 0, Math.abs(p[0] - q[0]) + 10, 6, [0.8, 0.85, 1], 0.8, { chispas: 0.6 }); gtDisco(p[0], p[1], pant(x, P.y)[1]); } return; }
  const k = gtCl((e - ch) / 0.9, 0, 1);
  // los espectadores, lo que no chocó, sigue por el haz
  for (const sg of [-1, 1]) { const x = P.x + sg * 30 * k, p = S(pies(x, P.y, 1.4)); if (k < 1) gtDisco(p[0], p[1], pant(x, P.y)[1], 0.45 * (1 - k), true); }
  // la almendra. Alargada a lo ancho del haz y la presión la da la vuelta (flujo elíptico)
  const kk = gtSuave((e - ch) / 1.3), rx = (16 + 52 * kk) * (1 - 0.3 * gtSuave((e - ch - 1.3) / 0.8)), ry = (46 - 22 * kk) * (1 - 0.3 * gtSuave((e - ch - 1.3) / 0.8)), al = gtCl(1 - (e - ch - 1.6) / 0.8, 0, 1);
  if (al > 0) { PIN.mancha(c[0], c[1] - 10, rx * 1.5, ry * 1.2, GT.NAR, 0.9 * al, 1.4); PIN.mancha(c[0], c[1] - 10, rx, ry * 0.8, GT.BLANCO, al, 1.2); PIN.anilloVivo(c[0], c[1], 20 + 200 * k, 3 * (1 - k) + 1, [1, 0.85, 0.6], 1 - k); }
  if (e - ch < 0.25) { const q = 1 - (e - ch) / 0.25; PIN.mancha(c[0], c[1] - 10, 120 * q + 20, 100 * q + 20, BLANCO, q, 1.2); }
}
// Un disco de plomo aplastado por la velocidad, con sus protones naranjas y neutrones grises, de canto hacia la cámara
function gtDisco(x, y, orden, al, roto) {
  al = al === undefined ? 1 : al; const it = PIN.solido(orden + 0.01, false), H = 44, W = 5, n = roto ? 8 : 16;
  const C1 = [0.16, 0.17, 0.22, 0.95 * al]; PIN.tri(it, x - W, y - H, C1, C1[3], x + W, y - H, C1, C1[3], x - W, y + H * 0.3, C1, C1[3]); PIN.tri(it, x + W, y - H, C1, C1[3], x + W, y + H * 0.3, C1, C1[3], x - W, y + H * 0.3, C1, C1[3]);
  for (let i = 0; i < n; i++) { const yy = y - H + 3 + i * (H * 1.25 / n), col = kitF(i % 3 === 1 ? BIBLIA.nucleon.n : BIBLIA.nucleon.p), cc = [col[0], col[1], col[2], al]; PIN.tri(it, x - 3, yy, cc, al, x + 3, yy, cc, al, x, yy + 3, cc, al); }
  PIN.mancha(x, y - H * 0.35, 14, 40, [0.85, 0.9, 1], 0.6 * al, 1.5);
}
// Lo de la gota en el suelo y en el aire. La ola, el borde que se enfría, la piscina del flujo, los golpes que entran y la congelación
function gtDibujaMundo(f, S, pon) {
  const m = gtVive(), St = gtS(), t = G.t; St.fin = St.fin.filter(q => t - q.t0 < (q.k === 'congela' ? 3 : q.k === 'lab' ? 1.1 : 1.2));
  if (!m && !St.fin.length && !St.golpes.some(q => t - q.t0 < 0.5)) { f.dur = 0; return; }
  if (m) { const T = gtT(m), calorK = (T - GT.Tf) / (GT.T0 - GT.Tf);
    // la luz de la sala. Se enrojece y baja según se enfría, y mucho más en el flujo, como el universo enfriándose
    const kF = m.flujo ? m.flujo.k : 0; if (m.fase !== 'entra') PIN.oscuro(1, 0.62 - 0.12 * kF, 0.45 - 0.1 * kF, 0.14 + 0.18 * (1 - calorK) + 0.45 * kF);
    if (m.ola) gtDibujaOla(m, S); if (m.frio) gtDibujaFrio(m, S); if (m.flujo) gtDibujaFlujo(m, S); }
  for (const q of St.golpes) gtDibujaGolpe(q, S);
  for (const q of St.fin) { if (q.k === 'congela') gtDibujaCongela(q, S); else if (q.k === 'lab' && typeof TXT_MUNDO !== 'undefined') { const u = (t - q.t0) / 1.1, p = S(pies(q.x + Math.cos(q.a) * 12 * u, q.y + Math.sin(q.a) * 12 * u, 1.2)); TXT_MUNDO.push({ s: q.s, x: p[0], y: p[1] - 14, al: Math.max(0, 1 - u), col: q.col, tam: 13 }); }
    else if (q.k === 'par' && m) { const u = (t - q.t0) / 1.2, c = S(pies(m.x, m.y, 2.4)); if (u < 0.5) { const k = 1 - u / 0.5; PIN.mancha(c[0] + 10, c[1] - 6, 10 * k + 4, 10 * k + 4, [0.8, 0.6, 1], k, 1.3); PIN.anilloVivo(c[0] + 10, c[1] - 6, 4 + 14 * (1 - k), 1.5, [0.75, 0.55, 1], k); } } }
}
// La lengua de la ola. Aviso, una franja roja en el suelo con el borde que late. Sube, líquido al rojo blanco. Baja, se recoge sin dejar nada
function gtLengua(m, a, L, s0, s1, w) { const ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, A = [], B = [], n = 12;
  for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n, x = m.x + ux * (GT.r * 0.8 + s), y = m.y + uy * (GT.r * 0.8 + s), ww = w * gtAncho(s / (L + 0.1)) * (i === n ? 0.35 : 1); A.push([x + nx * ww, y + ny * ww]); B.push([x - nx * ww, y - ny * ww]); }
  return [A, B]; }
function gtDibujaOla(m, S) {
  const O = m.ola, t = G.t, u = gtCl((t - O.t0) / O.dur, 0, 1), ord = -1e6;
  O.angs.forEach((a, i) => { const L = O.L[i];
    if (O.fase === 'aviso') { const [A, B] = gtLengua(m, a, L, 0, L, 1), late = 0.65 + 0.35 * Math.sin(t * 22), PA = A.map(p => S(pies(p[0], p[1], 0.02))), PB = B.map(p => S(pies(p[0], p[1], 0.02))), c0 = [...GT.AVISO, 0.3 + 0.3 * u], c1 = [...GT.ROJO, 0.35 + 0.3 * u];
      PIN.tira(PA, PB, PA.map(() => c0), PB.map(() => c1), ord, false);
      for (const P of [PA, PB]) for (let k = 1; k < P.length; k++) PIN.linea(P[k - 1][0], P[k - 1][1], P[k][0], P[k][1], 1.6, GT.AVISO, (0.5 + 0.5 * u) * late, 2.2);
      const tip = S(pies(m.x + Math.cos(a) * (GT.r * 0.8 + L * u), m.y + Math.sin(a) * (GT.r * 0.8 + L * u), 0.05)); PIN.mancha(tip[0], tip[1], 16, 10, GT.AVISO, 0.8 * late, 1.4); return; }
    const k = O.k, [A, B] = gtLengua(m, a, L, 0, L * k + 0.3, 1 + 0.15 * Math.sin(t * 30)), PA = A.map(p => S(pies(p[0], p[1], 0.05))), PB = B.map(p => S(pies(p[0], p[1], 0.05)));
    const cA = PA.map((_, j) => { const s = j / (PA.length - 1); return [...mezcla(GT.BLANCO, GT.ROJO, s * 0.9), 0.85]; }), cB = PB.map((_, j) => { const s = j / (PB.length - 1); return [...mezcla(GT.NAR, GT.CRIM, s), 0.85]; });
    PIN.tira(PA, PB, cA, cB, ord + 1, true);
    for (let j = 0; j < PA.length; j += 2) { const x = (PA[j][0] + PB[j][0]) / 2, y = (PA[j][1] + PB[j][1]) / 2; PIN.mancha(x, y, 30, 18, mezcla(GT.BLANCO, GT.NAR, j / PA.length), 0.55, 1.4); }
    const tip = S(pies(m.x + Math.cos(a) * (GT.r * 0.8 + L * k), m.y + Math.sin(a) * (GT.r * 0.8 + L * k), 0.3)); PIN.mancha(tip[0], tip[1], 40, 28, GT.BLANCO, 0.9 * k, 1.3); foco(tip[0] + CX, tip[1] + CY, 70, GT.NAR, 1.6 * k, 0.6); });
}
// El borde que se enfría. Un arco oscuro con los hadrones que se forman, guijarros con sus quarks atados, y chispas
function gtDibujaFrio(m, S) {
  const F = m.frio, t = G.t, u = gtCl((t - F.t0) / GT.frio.aviso, 0, 1), ab = GT.frio.abre, n = 9, ord = pant(m.x, m.y)[1] + 0.03;
  for (let i = 0; i < n; i++) { const a = F.ang + (i / (n - 1) - 0.5) * 2 * ab, R = GT.r * (1.02 + 0.06 * Math.sin(t * 10 + i)), p = S(pies(m.x + Math.cos(a) * R, m.y + Math.sin(a) * R, 0.9 + 0.5 * Math.sin(i * 1.7)));
    const k = gtCl(u * 1.4 - Math.abs(i / (n - 1) - 0.5), 0, 1); if (k <= 0) continue; const it = PIN.solido(ord, false), r = 3 + 2 * k, c1 = [0.22, 0.07, 0.07, 0.95 * k];
    PIN.tri(it, p[0] - r, p[1], c1, c1[3], p[0], p[1] - r, c1, c1[3], p[0] + r, p[1], c1, c1[3]); PIN.tri(it, p[0] - r, p[1], c1, c1[3], p[0] + r, p[1], c1, c1[3], p[0], p[1] + r, c1, c1[3]);
    const q = i % 3 === 0 ? kitF(BIBLIA.sabor.s) : kitF(BIBLIA.color[['R', 'G', 'B'][i % 3]]); PIN.mancha(p[0], p[1], 6 * k, 6 * k, q, 0.9 * k, 1.2); if (u > 0.6 && Math.floor(t * 20 + i) % 3 === 0) PIN.mancha(p[0], p[1] - 3, 4, 4, BLANCO, 0.8, 1.1); }
  if (F.fase === 'aviso') { const c = S(pies(m.x, m.y, 0.05)), b = S(pies(m.x + Math.cos(F.ang) * (GT.r + 6), m.y + Math.sin(F.ang) * (GT.r + 6), 0.05)); if (typeof fxCono === 'function') fxCono(c[0], c[1], Math.atan2(b[1] - c[1], b[0] - c[0]), GT.frio.abre * 0.8, 120, u, [0.8, 0.55, 1], 0.6); }
}
// La piscina del flujo. Un disco de líquido que se abre por el suelo con su frente al rojo blanco, los quarks repartidos y la luz que cambia
function gtDibujaFlujo(m, S) {
  const Fl = m.flujo, t = G.t, R = Fl.Rp, c = S(pies(m.x, m.y, 0.03)), n = 28, P = [[c[0], c[1]]], C = [[...GT.BLANCO, 0.55]], fr = Fl.fase === 'crece';
  for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, w = 1 + 0.05 * Math.sin(a * 5 + t * 3) + 0.03 * Math.sin(a * 9 - t * 5), p = S(pies(m.x + Math.cos(a) * R * w, m.y + Math.sin(a) * R * w, 0.03)); P.push(p); C.push([...GT.ROJO, 0.45]); }
  PIN.abanico(P, C, -1e6, true);
  const Rpx = R * M.PXM; PIN.mancha(c[0], c[1], Rpx * 1.05, Rpx * M.SE * 1.05, GT.NAR, 0.35, 1.8); PIN.anilloVivo(c[0], c[1], Rpx, fr ? 5 : 2.5, fr ? GT.BLANCO : GT.NAR, fr ? 1 : 0.6);
  if (fr) PIN.anillo(c[0], c[1], Rpx + 6, 2, GT.AVISO, 0.8, true);
  for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 0.4, rr = R * (0.35 + 0.55 * gtH(i, 3)), p = S(pies(m.x + Math.cos(a) * rr, m.y + Math.sin(a) * rr, 0.2)); PIN.mancha(p[0], p[1], 7, 5, kitF(BIBLIA.color[['R', 'G', 'B', 'C', 'M', 'Y'][i % 6]]), 0.85, 1.2); }
  foco(c[0] + CX, c[1] + CY, Rpx * 1.1, GT.NAR, 1.8, 0.8);
}
// Un golpe que entra. La chispa del borde y, si se apaga, la traza que se hunde y se oscurece por dentro
function gtDibujaGolpe(q, S) {
  const u = (G.t - q.t0) / 0.45; if (u >= 1) return; const k = 1 - u, col = q.f === 1 ? [0.55, 1, 0.62] : [1, 0.85, 0.45], a = S(pies(q.ex, q.ey, 1.2));
  if (q.q < 0.6) { const s = 0.75 - 0.5 * q.q, b = S(pies(q.ex + (q.sx - q.ex) * s, q.ey + (q.sy - q.ey) * s, 1.2)); PIN.linea(a[0], a[1], b[0], b[1], 2.5, col, 0.9 * k, 2.2, 1, -G.t * 60); PIN.mancha(b[0], b[1], 14 * k + 4, 12 * k + 4, q.f === 1 ? [0.75, 1, 0.8] : GT.BLANCO, 0.6 * k, 1.3);
    if (q.f === 0 && q.q < 0.75) { const c = S(pies(q.sx, q.sy, 1.2)); PIN.mancha(c[0], c[1], 10 * k, 10 * k, [1, 0.9, 0.6], 0.7 * k, 1.3); } }
  else { for (let i = 0; i < 6; i++) { const an = Math.atan2(-q.uy, -q.ux) + (i - 2.5) * 0.35, d = 6 + 26 * u; PIN.mancha(a[0] + Math.cos(an) * d, a[1] + Math.sin(an) * d * 0.8, 3, 3, i % 2 ? AMAR : GT.NAR, k, 1.2); } }
  PIN.mancha(a[0], a[1], 16 * k + 4, 16 * k + 4, col, k * (0.5 + 0.5 * q.q), 1.3);
}
// La congelación en la sala. Destello, anillo, y una lluvia de hadrones pequeños con sus quarks atados. Los extraños, violetas
function gtDibujaCongela(q, S) {
  const u = gtCl((G.t - q.t0) / 3, 0, 1), c = S(pies(q.x, q.y, 1.6)), ord = pant(q.x, q.y)[1];
  if (u < 0.15) { const k = 1 - u / 0.15; PIN.mancha(c[0], c[1], 160 * k + 40, 130 * k + 30, [1, 0.9, 0.7], k, 1.2); }
  for (let i = 0; i < 40; i++) { const a = i * 0.157 + gtH(i, 2), d = (20 + 230 * gtH(i, 5)) * (1 - Math.pow(1 - Math.min(1, u * 1.6), 2)), x = c[0] + Math.cos(a) * d, y = c[1] + Math.sin(a) * d * 0.7 + 60 * u * u, al = gtCl(1.4 - u * 1.4, 0, 1); if (al <= 0) continue;
    const s = i % 4 === 0, b = i % 11 === 3, base = s ? kitF(BIBLIA.sabor.s) : b ? kitF(BIBLIA.nucleon.p) : [0.76, 0.42, 0.56], it = PIN.solido(ord + 0.05, false), r = 4, cc = [base[0], base[1], base[2], al], co = [base[0] * 0.4, base[1] * 0.4, base[2] * 0.5, al];
    PIN.tri(it, x - r - 1, y, co, al, x, y - r - 1, co, al, x + r + 1, y, co, al); PIN.tri(it, x - r - 1, y, co, al, x + r + 1, y, co, al, x, y + r + 1, co, al);
    PIN.tri(it, x - r, y, cc, al, x, y - r, cc, al, x + r, y, cc, al); PIN.tri(it, x - r, y, cc, al, x + r, y, cc, al, x, y + r, cc, al);
    const qs = b ? ['R', 'G', 'B'] : ['R', 'C']; qs.forEach((k2, j) => PIN.mancha(x - 2 + j * 2, y + 1, 2.2, 2.2, kitF(BIBLIA.color[k2]), al, 1)); }
  if (typeof TXT_MUNDO !== 'undefined' && u > 0.08 && u < 0.6) { const al = u < 0.15 ? (u - 0.08) / 0.07 : u > 0.45 ? (0.6 - u) / 0.15 : 1; TXT_MUNDO.push({ s: 'π⁺ π⁻ K⁺ K⁻ Λ p', x: c[0], y: c[1] - 70, al, col: '#ffe0a8', tam: 15 });
    TXT_MUNDO.push({ s: 'Ω⁻, three strange quarks, more than anywhere', x: c[0], y: c[1] - 52, al: al * 0.85, col: '#c9a2ff', tam: 12 }); }
}

// ===================== la élite =====================
eliteRegistra('gota', { nivel: 3, olas: (typeof NIVS !== 'undefined' && NIVS[3] && NIVS[3].elite) ? NIVS[3].elite.olas : [5, 7], retraso: 3, ritmo: 0.2, col: '#ff8a3a', n: 'The Primordial Drop',
  entra: () => gtEntra(),
  barra(m, El) { if (!m) return { n: 'The Primordial Drop' }; const S = gtS(), T = gtT(m);
    return { n: 'The Primordial Drop', cifra: Math.round(T) + ' MeV', u: (T - GT.Tf) / (GT.T0 - GT.Tf), pips: S.senal.map(x => x ? 1 : 0), col: '#ff8a3a', colS: '#8a1a10', colCifra: T < 200 ? '#ffb0a0' : '#ffe9b0',
      titulo: 'THE PRIMORDIAL DROP', sub: 'Quark gluon plasma. The universe a millionth of a second old' }; },
});
// La rareza del diseño. Una gota pequeña que hierve y se enfría en hadrones sin pelear. La puede llamar el plomo del nivel 2 con typeof
function gotaAdelanto(x, y) { if (typeof G === 'undefined' || !G) return; const S = gtS(); gtMundo(); S.fin.push({ k: 'congela', t0: G.t, x, y }); texto(x, y + 4, 'A drop of plasma. A taste of Night 3', [1, 0.7, 0.4]); }
// Para probar. window.__gota() la lanza ya, window.__gotaFlujo() salta a media vida
if (typeof window !== 'undefined') { window.__gota = () => typeof window.__elite === 'function' && window.__elite('gota');
  window.__gotaFlujo = () => { const m = gtVive(); if (m) { m.hp = m.hpMax * 0.5; m.hpFin = m.hp; } }; }
