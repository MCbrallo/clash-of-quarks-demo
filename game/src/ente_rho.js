// El rho.
// No tiene cuerpo propio. Vive unos 4,5 × 10⁻²⁴ s y nadie lo ve. Lo que vuela por la sala son sus dos hijos, un π⁺ y un π⁻ del tipo pion
// (ente_pion.js), unidos por un hilo ámbar que vibra. Entre los dos, a veces, se intuye el fantasma de un mesón grande.
// Vuelan en espejo y atacan en tijera, los dos en picado a la vez cruzándose donde estás.
// La animación firma está en el monitor de la sala. Cada pareja que matas con menos de 1,5 s de diferencia suma un punto en la masa de
// los dos piones, que sale de la forma de Breit y Wigner del rho (775 MeV, 147 de ancho). Las parejas que no son rho caen en cualquier sitio.
// Ocho puntos completan el pico y el rho aparece entero un segundo sobre la sala. Es el objetivo de los niveles 1 y 10.
// Partes. Cifras, el dibujo (rhoPinta y rhoFantasma, que usan la ficha y el horneado), la ficha ente2, la sala y el monitor.
'use strict';

// ===================== cifras =====================
const RHO15 = {
  M0: 775.26, G0: 147.4, MPI: 139.57039, TAU: 4.47e-24,      // PDG 2025, ρ(770)⁰ en e⁺e⁻. τ = ħ/Γ
  BIN0: 775.26 - 13.5 * 38, DBIN: 38,                          // el monitor. Barra i de BIN0 + 38 i a BIN0 + 38 (i + 1). La 13 está centrada en 775
  VENT: 1.5, PICO: 8,                                          // la ventana de la pareja en segundos y los puntos que completan el pico
  NIV: { 1: 2, 10: 1 }, peso: { 1: 1.5, 10: 2 },                            // niveles donde el rho es el objetivo, oleada en que entra y su peso en la bolsa (1,5 da 3, como el pión, y 2 da 4)
  fondoK: 0.32,                                                // el fondo de la máquina en esos niveles.
  dano: 16, ritmo: 2.6, cd: [4.6, 6.6], cd0: [2.8, 4.0],
  orbita: 6.4, w: 0.42, sep: [1.55, 2.35], vel: 9,
  avisa: 0.95, pica: 0.42, sube: 0.55, largo: 3.2, hit: 0.95,
  AMB: [1, 0.7, 0.24], AMB_C: [1, 0.86, 0.55], GRIS: [0.62, 0.68, 0.8],
  TONO: ['#2a1238', '#5a2c58', '#a0603e', '#e89a44', '#ffd88a', '#fff4d8'],      // el fantasma. Sombra violeta y luz ámbar
};
const rhCl = (v, a, b) => Math.max(a, Math.min(b, v));
const rhSuave = (u) => { u = rhCl(u, 0, 1); return u * u * (3 - 2 * u); };
const rhHex = (c) => '#' + c.map(v => Math.round(rhCl(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
// La forma del pico. Breit y Wigner, sin la parte por debajo de dos piones
function rhoMasa(az) { const A = az || Math.random; for (let i = 0; i < 12; i++) { const m = RHO15.M0 + RHO15.G0 / 2 * Math.tan(Math.PI * (A() - 0.5)); if (m > 2 * RHO15.MPI + 4 && m < 1160) return m; } return RHO15.M0; }
// Lo que dan dos piones que no vienen del mismo rho. Sube desde el umbral, tiene su máximo hacia 550 y cae despacio
function rhoMasaFondo(az) { const A = az || Math.random; for (let i = 0; i < 12; i++) { const m = 2 * RHO15.MPI + 18 + 235 * (-Math.log(1 - A()) - Math.log(1 - A())); if (m < 1160) return m; } return 600; }
// El fondo de la máquina en el monitor. La misma forma que las parejas que no son rho, con lo que lleva de tiempo la noche
const rhoFondoForma = (i) => { const a = RHO15.BIN0 + i * RHO15.DBIN - (2 * RHO15.MPI + 18), b = a + RHO15.DBIN, F = (x) => x <= 0 ? 0 : 1 - Math.exp(-x / 235) * (1 + x / 235); return F(b) - F(a); };
const rhoBin = (m) => rhCl(Math.floor((m - RHO15.BIN0) / RHO15.DBIN), 0, 23);
// Lo que se espera en cada barra si n puntos son rho. Sirve para pintar la forma que hay que llenar
const rhoEspera = (i, n) => { const a = RHO15.BIN0 + i * RHO15.DBIN, b = a + RHO15.DBIN, g = RHO15.G0 / 2, F = (x) => Math.atan((x - RHO15.M0) / g) / Math.PI; return n * (F(b) - F(a)) / (F(1160) - F(2 * RHO15.MPI)); };

// ===================== el dibujo =====================
// En texeles, con el pie en (0, 0). Lo usan la ficha (rhoPinta) y el horneado de los cuadros del fantasma (rhoFantasma con pase).
// El fantasma del rho. Un mesón grande, de alas anchas, hecho de luz. En el pecho, un quark y su antiquark que parpadean entre
// arriba y antiarriba y abajo y antiabajo, porque el ρ⁰ es una mezcla de los dos, unidos por la cuerda ámbar.
const RHO_PI = { c: null, q: null };
function rhoFantasma(c, x, y, al, s, t, o) {
  o = o || {}; if (al <= 0.01) return; const pase = o.pase || 'color', em = pase === 'emis', nr = pase === 'nor', T = RHO15.TONO;
  const col = (k, nx, ny) => em ? '#ffffff' : nr ? (nx === undefined ? '#8080ff' : rhHex([nx * 0.5 + 0.5, ny * 0.5 + 0.5, 0.85])) : T[k];
  const poli = (pts, k, nx, ny) => { c.fillStyle = col(k, nx, ny); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  c.save(); c.translate(x, y); c.scale(s, s); c.globalAlpha = al;
  const aleta = o.ala === undefined ? Math.sin(t * 2.1) : o.ala, sub = aleta * 2.2;
  // las alas. Membrana con tres dedos de luz, el borde de abajo deshilachado como un fantasma
  for (const sg of [-1, 1]) {
    const X = (v) => sg * v, hom = [X(7), -42], mun = [X(17), -49 - sub * 0.6], pun = [X(45), -52 - sub], d1 = [X(41), -33 + sub * 0.4], d2 = [X(30), -24 + sub * 0.3], d3 = [X(18), -20], cad = [X(9), -24];
    const borde = [hom, mun, pun, [X(44), -44 - sub * 0.6], d1, [X(37), -32], [X(35), -28 + sub * 0.2], d2, [X(27), -25], [X(24), -21], d3, [X(15), -22], [X(12), -18], cad];
    poli(borde, 1, sg * 0.5, -0.2);
    poli([hom, mun, pun, [X(44), -46 - sub * 0.7], [X(36), -38], [X(26), -32], [X(16), -30], [X(9), -33]], 2, sg * 0.3, -0.5);
    if (!nr) poli([[X(9), -41], mun, pun, [X(43), -50 - sub * 0.9], [X(30), -47 - sub * 0.4], [X(16), -44]], sg < 0 ? 4 : 3);
    // las gotas que cuelgan del borde, el fantasma
    if (!nr) { c.fillStyle = col(1); for (const [px, py, h] of [[39, -33, 4], [33, -27, 5], [26, -24, 3], [21, -21, 4], [13, -19, 3]]) { const hh = h + Math.round(Math.sin(t * 3 + px) * 1.2); c.fillRect(Math.round(sg * px) - 1, Math.round(py + sub * 0.2), 2, hh); c.fillStyle = col(0); c.fillRect(Math.round(sg * px) - (sg < 0 ? 1 : 0), Math.round(py + sub * 0.2) + hh - 1, 1, 1); c.fillStyle = col(1); } }
    // los dedos de luz
    if (!nr) { c.strokeStyle = col(4); c.lineWidth = 1; c.beginPath(); for (const d of [pun, d1, d2, d3]) { c.moveTo(mun[0], mun[1]); c.lineTo(d[0], d[1]); } c.stroke();
      c.fillStyle = col(5); for (const d of [pun, d1, d2]) c.fillRect(Math.round(d[0]) - (sg < 0 ? 1 : 0), Math.round(d[1]), 1, 1); c.fillRect(Math.round(mun[0]) - 1, Math.round(mun[1]) - 1, 2, 2); }
  }
  // el manto. Ancho en los hombros, se estrecha y acaba en una cola que se enrosca
  const cola = Math.sin(t * 1.7) * 2.5;
  poli([[0, -58], [8, -54], [11, -42], [9, -30], [6, -18], [3 + cola * 0.4, -10], [cola, -4], [cola - 3, -1], [cola - 2, -5], [-3 + cola * 0.3, -11], [-6, -19], [-9, -30], [-11, -42], [-8, -54]], 1, 0.2, -0.3);
  poli([[-2, -57], [5, -53], [8, -42], [6, -30], [3, -18], [cola * 0.5, -8], [-2 + cola * 0.3, -12], [-5, -22], [-7, -34], [-8, -46], [-6, -54]], 2, -0.3, -0.4);
  if (!nr) { poli([[-3, -55], [1, -54], [-1, -44], [-3, -32], [-4, -22], [-6, -28], [-6, -42]], 3); c.fillStyle = col(4); c.fillRect(-5, -50, 1, 6); c.fillRect(-4, -40, 1, 4); }
  // los cuernos, largos y hacia atrás. Es el mesón grande
  for (const sg of [-1, 1]) { poli([[sg * 3, -55], [sg * 8, -60], [sg * 13, -67], [sg * 11, -61], [sg * 7, -55]], sg < 0 ? 3 : 2, sg * 0.4, -0.6); if (!nr) { c.fillStyle = col(4); c.fillRect(Math.round(sg * 12) - (sg < 0 ? 0 : 1), -66, 1, 2); } }
  // la cara, un hueco oscuro con dos ojos de luz
  if (!nr) { c.fillStyle = em ? '#000000' : T[0]; c.beginPath(); c.ellipse(0, -50, 5.5, 4, 0, 0, 6.2832); c.fill();
    const ab = o.ojo === 'abre'; for (const sg of [-1, 1]) { const ex = sg * 2.5; c.fillStyle = col(ab ? 5 : 4); c.fillRect(Math.round(ex) - 1, -51, 2, ab ? 2 : 1); if (ab && !em) { c.fillStyle = T[3]; c.fillRect(Math.round(ex) - 1, -49, 2, 1); } } }
  // el pecho. Ventana oscura, los dos núcleos y su cuerda ámbar. Parpadean entre u ū y d d̄, porque el ρ⁰ es mezcla de los dos
  if (!nr) {
    c.fillStyle = em ? '#000000' : T[0]; c.beginPath(); c.ellipse(0, -35, 7, 4.5, 0, 0, 6.2832); c.fill();
    const uu = Math.sin(t * 5.3) > 0, Q = typeof kitColoresQuarks === 'function' ? kitColoresQuarks(uu ? ['u', 'ū'] : ['d', 'd̄']) : [{ col: '#ff4a4a' }, { col: '#4af0ff' }], sep = 3.6 + 0.8 * Math.sin(t * 9);
    c.strokeStyle = em ? '#ffffff' : '#ffc860'; c.lineWidth = 1.4; c.beginPath(); for (let k = 0; k <= 8; k++) { const v = k / 8, xx = -sep + 2 * sep * v, yy = -35 + Math.sin(v * Math.PI) * Math.sin(t * 22) * 0.9; k ? c.lineTo(xx, yy) : c.moveTo(xx, yy); } c.stroke();
    for (const [xx, q] of [[-sep, Q[0]], [sep, Q[1]]]) { if (em) { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(xx, -35, 2, 0, 6.2832); c.fill(); } else if (typeof kitNucleo === 'function') kitNucleo(c, xx, -35, 2.1, { col: q.col, anti: false, sabor: null }); else { c.fillStyle = q.col; c.beginPath(); c.arc(xx, -35, 2, 0, 6.2832); c.fill(); } }
  }
  c.restore();
}
// El fantasma con píxel duro y luego translúcido. La ficha es suave para que el fantasma se intuya, pero el dibujo sigue siendo de texel entero
function rhoFantasmaDuro(c, x, y, al, s, t, o) {
  if (al <= 0.01 || typeof document === 'undefined') return; const W = 140, H = 100, ox = 70, oy = 90, P = RHO_PI.f || (RHO_PI.f = document.createElement('canvas')); P.width = W; P.height = H;
  const k = P.getContext('2d', { willReadFrequently: true }); k.imageSmoothingEnabled = false; rhoFantasma(k, ox, oy, 1, s, t, o);
  const img = k.getImageData(0, 0, W, H), d = img.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 110 ? 255 : 0; k.putImageData(img, 0, 0);
  c.save(); c.globalAlpha = Math.min(1, al); c.drawImage(P, Math.round(x - ox), Math.round(y - oy)); c.restore();
}
// Un pión de la pareja, con el dibujo del pión (pionPinta de ente_pion.js) y el filo del color de su carga. Píxel duro aunque la ficha sea suave

function rhoPion(c, x, y, e, te, u, q, t, o) {
  o = o || {}; if (typeof document === 'undefined') return; if (!RHO_PI.c) { RHO_PI.c = document.createElement('canvas'); RHO_PI.c.width = 72; RHO_PI.c.height = 60; RHO_PI.q = RHO_PI.c.getContext('2d', { willReadFrequently: true }); }
  const P = RHO_PI.c, k = RHO_PI.q, W = 72, H = 60, ox = 36, oy = 52; k.setTransform(1, 0, 0, 1, 0, 0); k.clearRect(0, 0, W, H); k.imageSmoothingEnabled = false; k.translate(ox, oy);
  if (typeof pionPinta === 'function') { try { pionPinta(k, e, te, null, { u: rhCl(u, 0, 1), t, extra: o.extra || {}, kit: typeof KIT_PIEZAS !== 'undefined' ? KIT_PIEZAS : null, mira: 1, vista: o.vista }); } catch (err) { } }
  else { k.fillStyle = '#6a3062'; k.beginPath(); k.ellipse(0, -14, 9, 11, 0, 0, 6.2832); k.fill(); }
  k.setTransform(1, 0, 0, 1, 0, 0);
  const img = k.getImageData(0, 0, W, H), d = img.data; for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 110 ? 255 : 0;
  // el filo de la carga, un texel por dentro del borde
  if (!o.sil && typeof kitCargaCol === 'function') { const CC = kitCargaCol({ carga: q }), L = CC.luz, rgb = [parseInt(L.slice(1, 3), 16), parseInt(L.slice(3, 5), 16), parseInt(L.slice(5, 7), 16)], dentro = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) dentro[i] = d[i * 4 + 3] ? 1 : 0;
    for (let yy = 1; yy < H - 1; yy++) for (let xx = 1; xx < W - 1; xx++) { const i = yy * W + xx; if (!dentro[i]) continue; if (dentro[i - 1] && dentro[i + 1] && dentro[i - W] && dentro[i + W]) continue; const j = i * 4, a = o.borde === undefined ? 0.75 : o.borde; d[j] = d[j] * (1 - a) + rgb[0] * a; d[j + 1] = d[j + 1] * (1 - a) + rgb[1] * a; d[j + 2] = d[j + 2] * (1 - a) + rgb[2] * a; } }
  k.putImageData(img, 0, 0);
  c.save(); c.translate(Math.round(x), Math.round(y)); if (o.flip) c.scale(-1, 1); if (o.al !== undefined) c.globalAlpha = o.al; c.drawImage(P, -ox, -oy); c.restore();
}
// El hilo ámbar entre los dos pechos. Una onda estacionaria: los nodos en los piones y la cresta en medio. tens de 0 a 1, cuelga si es negativa
function rhoHilo(c, x0, y0, x1, y1, t, tens, al, sil) {
  if (al <= 0.01) return; const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1.5) return; const nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = Math.max(6, Math.round(L / 3));
  const modo = 1 + (Math.floor(t * 0.9) % 2), A = tens < 0 ? 0 : 1.2 + 2.6 * tens, cuelga = tens < 0 ? -tens * L * 0.22 : 0;
  const pts = []; for (let k = 0; k <= n; k++) { const v = k / n, w = Math.sin(v * Math.PI * modo) * Math.sin(t * (18 + 10 * tens)) * A, h = Math.sin(v * Math.PI) * cuelga; pts.push([x0 + (x1 - x0) * v + nx * w, y0 + (y1 - y0) * v + ny * w + h]); }
  c.save(); c.globalAlpha = al; c.lineCap = 'round'; c.lineJoin = 'round';
  const traza = (wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
  if (sil) traza(2, '#000000'); else { traza(3, '#a0561c'); traza(1.6, tens > 0.7 ? '#fff0c0' : '#ffbe48'); }
  c.restore();
}
// Lo que llama el kit. Dos piones, el hilo y el fantasma, en cada uno de los diez estados
function rhoPinta(c, e, te, caja, o) {
  const u = o.u, t = o.t === undefined ? te : o.t, sil = !!o.sil, Y = -6, X = 30, ext = (o.extra && o.extra.extra) || {};
  // por defecto. Posición de cada pión, su estado y su u, el hilo y el fantasma
  let ax = -X, ay = Y, bx = X, by = Y, ea = 'avanza', eb = 'avanza', ua = u, ub = u, ta = t, tb = t + 0.16, tens = 0.35, hilo = 1, ga = 0, gs = 0.84, gy = 0, gRip = 0, anillo = -1, chispa = -1, cruce = 0, pistas = 0, flipA = false, flipB = true, ojo = null;
  const late = Math.pow(Math.max(0, Math.sin(t * 2.4 + 0.6)), 6);      // el fantasma se intuye a ratos
  if (e === 'pose') { ea = eb = 'pose'; ta = te; tb = te + 0.45; const s = X - 2 + 2 * Math.sin(te * 1.3); ax = -s; bx = s; ay = by = Y - Math.round(1 + Math.sin(te * 1.7)); ga = 0.16 + 0.5 * late; tens = 0.3 + 0.3 * late; ojo = late > 0.6 ? 'abre' : null; }
  else if (e === 'avanza') { ta = te; tb = te + 0.16; const sw = Math.round(5 * Math.sin(te * 1.4)), s = X + Math.round(3 * Math.sin(te * 1.3)); ax = -s + sw; bx = s + sw; ay = by = Y - Math.round(2 + 1.5 * Math.sin(te * 3)); ga = 0.14 + 0.45 * late; tens = 0.35 + 0.2 * Math.sin(te * 1.3); }
  else if (e === 'nace') { if (u < 0.32) { const v = u / 0.32; hilo = 0; ga = 1; gs = 0.5 + 0.34 * rhSuave(v); ea = eb = null; ojo = 'abre'; }
    else { const v = rhSuave((u - 0.32) / 0.68); ga = 1 - v; gs = 0.84 + 0.1 * v; ax = -X * v; bx = X * v; ay = by = Y - 6 * (1 - v); ea = eb = 'nace'; ua = ub = 0.3 + 0.7 * v; tens = 0.9 - 0.5 * v; } }
  else if (e === 'avisa') { const v = rhSuave(u / 0.7); ea = eb = 'avisa'; ax = -X - 6 * v; bx = X + 6 * v; ay = by = Y - 10 * v; tens = 0.6 + 0.4 * v; ga = 0.3 + 0.25 * v; pistas = 0.25 + 0.75 * u; tb = ta; }
  else if (e === 'ataca') { const S0 = X + 6, YA = Y - 10;
    if (u < 0.5) { const v = rhSuave(u / 0.5); ax = -S0 + 2 * S0 * v; bx = -ax; ay = by = YA + 14 * Math.sin(v * Math.PI); ea = eb = 'ataca'; ua = ub = v * 0.6; cruce = Math.max(0, 1 - Math.abs(v - 0.5) * 5); pistas = 1 - v; }
    else { const v = rhSuave((u - 0.5) / 0.5); ax = S0 - 6 * v; bx = -ax; ay = by = YA + 4 * v; ea = eb = 'ataca'; ua = ub = 0.6 + 0.4 * v; flipA = true; flipB = false; cruce = Math.max(0, 1 - v * 4) * 0.6; }
    tens = 0.9; ga = 0.2; tb = ta; }
  else if (e === 'recibe') { ea = 'avanza'; eb = 'recibe'; ub = u; const k = Math.max(0, 1 - u * 1.6); bx = X + Math.round(4 * k); tens = 0.4 + 0.6 * k; ga = 0.12; }
  else if (e === 'atraviesa') { gRip = 2.4 * (1 - u); ga = 0.55 * (1 - u * 0.6); ojo = 'abre'; }
  else if (e === 'cortado') { ea = eb = 'cortado'; ua = ub = u; ta = te; tb = te + 0.3; tens = -1; ga = 0; ay = by = Y + 2; }
  else if (e === 'transforma') { if (u < 0.55) { ea = 'transforma'; ua = u / 0.55; tens = 0.5 + 0.5 * u; } else { const v = (u - 0.55) / 0.45; ea = 'muere'; ua = Math.min(1, v * 1.4); hilo = Math.max(0, 1 - v * 3); anillo = 1 - v; tens = 1; } ga = 0.1; }
  else if (e === 'muere') { ea = 'muere'; ua = Math.min(1, u * 2.5); eb = 'muere'; ub = rhCl((u - 0.1) * 2.5, 0, 1); hilo = Math.max(0, 1 - u * 6); tens = 1;
    const g = u < 0.18 ? 0 : u < 0.4 ? (u - 0.18) / 0.22 : u < 0.62 ? 1 : Math.max(0, 1 - (u - 0.62) / 0.3); ga = g; gs = 0.84 + 0.06 * g; ojo = 'abre'; chispa = u > 0.55 ? (u - 0.55) / 0.45 : -1; }
  // el fantasma, detrás
  if (ga > 0.01) { const fx = (ax + bx) / 2, fy = gy;
    if (sil) rhoFantasmaDuro(c, fx, fy, Math.max(0.35, ga), gs, t, { ojo });
    else if (gRip > 0 && typeof document !== 'undefined') { const W = c.canvas.width, H = c.canvas.height, tmp = RHO_PI.r || (RHO_PI.r = document.createElement('canvas')); tmp.width = W; tmp.height = H; const q = tmp.getContext('2d'); q.setTransform(c.getTransform()); rhoFantasmaDuro(q, fx, fy, ga, gs, t, { ojo });
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let yy = 0; yy < H; yy++) c.drawImage(tmp, 0, yy, W, 1, Math.round(Math.sin(yy * 0.45 - t * 30) * gRip), yy, W, 1); c.restore(); }
    else rhoFantasmaDuro(c, fx, fy, ga, gs, t, { ojo }); }
  // las pistas de la tijera, dos franjas que se cruzan donde vas a estar
  if (pistas > 0 && !sil) { c.save(); c.globalAlpha = 0.18 + 0.35 * pistas; c.fillStyle = '#ffae3c'; for (const sg of [-1, 1]) { c.beginPath(); c.moveTo(sg * (X + 8), Y - 20); c.lineTo(sg * (X + 2), Y - 22); c.lineTo(-sg * (X + 8), Y + 4); c.lineTo(-sg * (X + 2), Y + 6); c.closePath(); c.fill(); } c.restore(); }
  // el hilo, de pecho a pecho
  if (hilo > 0.01 && ea && eb) rhoHilo(c, ax, ay - 10, bx, by - 10, t, tens, hilo, sil);
  else if (hilo > 0.01 && ea && !eb) { }
  // los dos piones. El π⁺ a la izquierda y el π⁻ a la derecha, en espejo. En la vitrina que gira cada pión sale en su vista
  if (ea) rhoPion(c, ax, ay, ea, ea === 'avanza' || ea === 'pose' ? ta : te, ua, 1, ta, { flip: flipA, sil, vista: o.vista });
  if (eb) rhoPion(c, bx, by, eb, eb === 'avanza' || eb === 'pose' ? tb : te, ub, -1, tb, { flip: flipB, sil, vista: o.vista });
  // el destello del cruce, el chasquido de la tijera
  if (cruce > 0 && !sil) { c.save(); c.globalAlpha = cruce; c.fillStyle = '#fff0c0'; c.beginPath(); c.arc(0, Y - 2, 3 + 5 * cruce, 0, 6.2832); c.fill(); c.fillStyle = '#ffae3c'; c.fillRect(-9 * cruce, Y - 3, 18 * cruce, 2); c.fillRect(-1, Y - 2 - 9 * cruce, 2, 18 * cruce); c.restore(); }
  // el reloj de la que queda. Segundo y medio para tumbarla
  if (anillo >= 0 && !sil) { const n = 12, on = Math.ceil(n * anillo); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i / n * 6.2832, px = bx + Math.cos(a) * 14, py = by - 14 + Math.sin(a) * 14; c.fillStyle = i < on ? (anillo < 0.35 && Math.floor(t * 12) % 2 ? '#ffffff' : '#ffb43c') : '#3a2a3a'; c.fillRect(Math.round(px) - 1, Math.round(py) - 1, 2, 2); } }
  // el punto que sube al monitor
  if (chispa >= 0 && !sil) { const py = -26 - 40 * rhSuave(chispa); c.save(); c.globalAlpha = 1 - chispa * 0.6; c.fillStyle = '#ffe6a0'; c.fillRect(-2, py - 2, 4, 4); c.fillStyle = '#ffae3c'; c.fillRect(-1, py + 2, 2, 5); c.restore(); }
}

// ===================== la ficha =====================
const RHO_DECAY = [
  { p: 0.98953, productos: ['pi+', 'pi-'], rot: 'ρ⁰ → π⁺ π⁻' },
  { p: 0.0099, productos: ['pi+', 'pi-', 'gamma'], rot: 'ρ⁰ → π⁺ π⁻ γ' },
  { p: 0.00047, productos: ['pi0', 'gamma'], rot: 'ρ⁰ → π⁰ γ' },
  { p: 0.0000472, productos: ['e+', 'e'], rot: 'ρ⁰ → e⁺ e⁻' },
];
const rhoVez = (n) => n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times';
ente2('rho', {
  familia: 'mesones', papel: 'especial', nivel: 1,
  n: 'The Scissors', real: 'Rho meson', simbolo: 'ρ⁰',
  carga: 0, masaMeV: RHO15.M0, vidaS: RHO15.TAU, quarks: ['u', 'ū'], sabor: null,
  clase: 'mediano', anti: false, gemelo: null, monstruo: 'rho', vuela: true,
  vistas: typeof PION_VISTAS !== 'undefined' ? { pre: PION_VISTAS.pre, v: PION_VISTAS.v, lado: PION_VISTAS.lado, n: PION_VISTAS.n } : undefined,      /* ocho direcciones. En la sala el rho son dos piones y usa sus cuadros (ente_pion.js). Aquí no se hornea nada */
  vitrina: {
    suave: true, pinta: rhoPinta,
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 1.0, avanza: 3, avisa: 0.95, ataca: 1.0, recibe: 0.5, atraviesa: 0.6, cortado: 0.7, transforma: 1.2, muere: 1.6, pose: 3 },
  },
  pruebas: {
    foton: { efecto: 'normal', linea: 'Normal damage to each pion. The pair has no charge as a whole, but the Photon grabs the charge of each pion.' },
    gluon: { efecto: 'doble', linea: 'Double damage to each pion. The Gluon pulls every quark from its antiquark.' },
    w: { efecto: 'transforma', linea: 'The W makes one pion decay early into a muon. You have a second and a half to kill the other.' },
    z: { efecto: 'normal', linea: 'The Z pushes and stuns each pion. The pair keeps flying.' },
  },
  decay: RHO_DECAY,
  ficha: {
    lema: 'Too short lived to see. It is found through its two pions.',
    que: 'A heavy cousin of the pion that lives almost no time. It breaks into two pions before it can leave a track.',
    dato: 'Its two pions together weigh about 83 % of a proton, the mass of the rho. That is how a rho is found.',
    masaComp: '5/6 of a proton',
    beat: { foton: 'Normal', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE ρ⁰ 10. NIGHT 1. HALL B.',
      vis: 'Two bats came out of one flash, back to back, tied by an amber thread. When both folded their wings they crossed exactly where I stood.',
      varela: 'Rho meson. It weighs about 83 % of a proton and lasts about 4 × 10⁻²⁴ seconds, roughly the time light takes to cross one proton. No detector sees a rho. You add up the mass of its two pions and they come to the mass of the rho. Because it lives so briefly, its measured mass is spread over a range about a fifth as wide as the mass itself.',
      souto: 'The Scissors. Two pion bats that fly as mirror images. Kill both within a second and a half and the monitor adds a point. When both fold their wings, they dive and cross where you stand. Step sideways.',
      tu: (st) => (st.medidos ? st.medidos + ' pairs went into the peak. ' + (st.decaidos ? 'I filled the peak ' + rhoVez(st.decaidos) + '.' : 'The peak is not full yet.') : 'Seen ' + (st.vistos || 0) + ' times. No pair in the peak yet.'),
      frag: { n: 10, arco: 1, noche: 1, sala: 'B', txt: 'Nobody ever sees a rho, only its two pions. Varela wrote under my entry that each pion is the other\'s antiparticle. Then one more line. Count the pairs.' },
    },
    physics: [
      ['What it is', 'A heavier cousin of the pion. The same up and down quarks, but spinning in step, which gives it more mass. It weighs 83 % of a proton.', 'It lives about as long as light takes to cross one proton. The strong force breaks it apart almost at once, nearly always into a positive and a negative pion.'],
      ['A resonance', 'It never leaves a track. Add up the mass of every pair of opposite pions. The pairs that came from a rho pile up at the same value, about 83 % of a proton. That pile is how the rho is seen.'],
    ],
    hall: [
      ['In the hall', 'A rho is born and dies in one flash. Out fly two pion bats tied by an amber thread. They dive together and cross where you stand.'],
      ['How to fight it', 'Kill both pions within a second and a half and the monitor adds a point at their mass. Pairs that are not a rho land anywhere. Eight points make the peak.'],
    ],
    history: { fecha: '1961', quien: 'Erwin, March, Walker and West', donde: 'Cosmotron, Brookhaven', imagen: 'A bubble chamber photograph. Two pion tracks start from one point.',
      txt: ['In 1961 a Wisconsin team led by Albert Erwin and William Walker fired pions at protons at the Cosmotron in Brookhaven. A bubble chamber photographed the tracks, and pairs of pions came out.',
        'They worked out the mass of every pair and many piled up in one peak. A particle too short lived to leave a track had been born there.'] },
    rigour: {
      real: ['Its mass and how spread out its mass is come from the official particle tables.', 'It breaks into a positive and a negative pion almost every time.', 'A short life means a wide peak. The shorter a particle lives, the less exact its mass can be. This is a rule of quantum physics.'],
      game: ['A real rho lives about as long as light takes to cross a proton. No pion pair flies around a hall.', 'Here a pair counts only if both die within a second and a half. Real physicists pair every positive pion with every negative one.', 'GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), light unflavored mesons.",
    "A. R. Erwin, R. March, W. D. Walker and E. West, Physical Review Letters 6, 628 (1961)."],
});
// Para que el cuaderno lo cuente (principal.js mira FICHAS) y para la práctica del bestiario
if (typeof FICHAS !== 'undefined' && !FICHAS.rho) FICHAS.rho = { n: 'The Scissors', real: 'Rho meson', spr: 'rho', cuadro: 'rho_g0',
  practica: { fuerza: 1, n: 2, quien: 'varela',
    que: ['A rho dies far too fast to see. You only see the two pions it becomes.', 'Two pions from one rho always weigh about 83 % of a proton. That is how it is found.'],
    ataca: ['They fly as mirror images. When both fold, two amber lanes cross on you.', 'They dive together and cross where you stand. One step sideways is enough.'],
    mata: ['The Gluon does double to each pion. It pulls quark from antiquark.', 'Kill both within a second and a half. Only then does the pair count.'],
    meta: 'Your turn. Two rhos, both pions within a second and a half.',
    sale: (x, y, desde) => rhoSale(x, y, desde), cuenta: (g) => (g.medidos.rho || 0) } };
if (typeof NOMBRE_REAL !== 'undefined') { NOMBRE_REAL.rho = 'rho'; PLURAL_REAL.rho = 'rhos'; }
// El cartel del objetivo, en inglés. El diccionario se escribe con empaqueta.mjs y no lo toco. La entrada se añade al cargar
try { if (typeof idiMapa === 'function' && typeof idiHuella === 'function') { const m = idiMapa('en'); if (m && m.set) { m.set(idiHuella('buscas rho'), 'SEEKING RHO'); } } } catch (e) { }
// El nivel de análisis se abre al completar el pico, como los piones al verlos decaer. OBSERVA está en interfaz.js, que va después
setTimeout(() => { try { if (typeof OBSERVA !== 'undefined' && !OBSERVA.rho) OBSERVA.rho = ['decaidos', 'Fill the peak on the monitor']; } catch (e) { } }, 0);

// ===================== en la sala =====================
// El estado de la partida. Una por G
function rhoS() { if (!G.rho15 || G.rho15.g !== G) G.rho15 = { g: G, init: false, activo: false, pares: [], vig: new Set(), muertes: [], sig: new Array(24).fill(0), par: new Array(24).fill(0), luzB: new Array(24).fill(-9), vuelos: [], fx: [], nId: 0, nP: 0, nPunto: 0, nFondo: 0, nTij: 0, nPerdidas: 0, pico: 0, epico: null, epicoT: null, sigT: 0 }; return G.rho15; }
// Nace una pareja. a es el π⁺ y b el π⁻. c es el choque, donde el rho vive y muere en el mismo destello
function rhoPareja(a, b, c) {
  const S = rhoS(); if (!a || !b || a.fantasma || b.fantasma || a.muerto || b.muerto) return null; const J = G.J, cx = c ? c.x : (a.x + b.x) / 2, cy = c ? c.y : (a.y + b.y) / 2;
  const R = { id: ++S.nId, a, b, t0: G.t, est: 'vuela', te: G.t, cx, cy, ang: Math.atan2(cy - J.y, cx - J.x), giro: azar() < 0.5 ? -1 : 1, lado: 1, vib: azar() * 6.28, fin: false };
  a.rho = b.rho = R; a.cd = ent(RHO15.cd0[0], RHO15.cd0[1]); b.cd = ent(RHO15.cd0[0], RHO15.cd0[1]); S.pares.push(R); S.nP++; G.vistos.rho = (G.vistos.rho || 0) + 1;
  S.fx.push({ k: 'nace', x: cx, y: cy, t0: G.t, dur: 0.6 }); if (S.nP <= 3) texto(cx, cy + 2.8, 'ρ⁰ → π⁺ π⁻', RHO15.AMB);
  return R;
}
// Nacimiento especial de un choque. Los dos piones salen espalda con espalda, como de un rho en reposo
if (typeof NACE9 !== 'undefined') NACE9.rho = function (sq, c) { const an = azar() * 6.2832, p = sq('pion', false, an), q = sq('pion', true, an + Math.PI); rhoPareja(p, q, c); };
// Para la práctica. Saca una pareja y devuelve el π⁺
function rhoSale(x, y, desde) { const a = engendra('pion', clamp(x - 1.6, -LIM.x, LIM.x), y, desde, false), b = engendra('pion', clamp(x + 1.6, -LIM.x, LIM.x), y, desde, true); rhoPareja(a, b, desde || { x, y }); return a; }
const rhoEpicoVale = () => epicoLibre('rho');      /* árbitro común. El pico espera a que la sala esté libre */
const rhoVivo = (m) => m && !m.muerto && !m.fantasma;
// Un punto en el monitor. evento() lleva las cuentas de siempre (sucesos, sigma, descarga) y luego el punto se mueve a la barra de su masa
function rhoApunta(masa, sen) {
  const S = rhoS(), b = rhoBin(masa); if (!S.activo || !G.hist) return b;
  const h0 = G.hist.slice(); evento(4, sen ? 'rho' : 'pionpar'); let k = -1; for (let i = 0; i < 24; i++) if (G.hist[i] > h0[i]) { k = i; break; }
  if (k >= 0 && k !== b) { G.hist[k]--; G.hist[b]++; } if (sen) { S.sig[b]++; G.senal++; sigmaAhora(); } return b;      /* la pareja cuenta en la sigma como sus dos piones, un punto en el monitor */
}
// La pareja buena. Los dos piones del mismo rho, muertos con menos de 1,5 s de diferencia
function rhoPunto(R, x, y, z) {
  const S = rhoS(), m = rhoMasa(azar), b = rhoApunta(m, true); S.nPunto++; mide('rho'); R.fin = true; R.tFin = G.t;
  S.fx.push({ k: 'muere', x, y, z, t0: G.t, dur: 1.0 }); S.vuelos.push({ x, y, z: z + 0.6, t0: G.t + 0.3, b, sen: true, masa: m });
  texto(x, y + 3.0, 'ρ⁰ found. π⁺π⁻ ' + Math.round(m) + ' MeV', RHO15.AMB_C); SON.decae && SON.decae(x, y);
  efecto({ k: 'luz', x, y, z: z + 0.6, dur: 0.6, col: RHO15.AMB, r: 70, fz: 2.2, lf: 0.9 }); efecto({ k: 'onda', x, y, z: z + 0.5, r0: 6, r1: 70, dur: 0.5, col: RHO15.AMB, gr: 3 });
  if (S.nPunto === 1) rhoRadio('rho_punto', 'One point at ' + Math.round(m) + ' MeV on the monitor. Random pairs land anywhere. Real rhos pile up in one place. Watch.', 'varela');
  if (S.nPunto >= RHO15.PICO && !S.pico) { S.pico = G.t; S.epicoPend = true; }
}
// Una pareja que no es un rho. Dos piones cualesquiera de carga opuesta muertos a la vez
function rhoFondo(x, y, z) {
  const S = rhoS(), m = rhoMasaFondo(azar), b = rhoApunta(m, false); S.nFondo++; S.par[b]++;
  S.vuelos.push({ x, y, z: z + 0.4, t0: G.t + 0.15, b, sen: false, masa: m }); texto(x, y + 2.4, 'π⁺π⁻ ' + Math.round(m) + ' MeV. Not a rho', RHO15.GRIS);
}
function rhoPierde(R) { const S = rhoS(); R.fin = true; R.tFin = G.t; S.nPerdidas++; const m = R.solo; if (m) { m.rhoViuda = null; if (rhoVivo(m)) texto(m.x, m.y + 2.2, 'too late. Just a pion now', RHO15.GRIS); } }
function rhoRadio(id, txt, quien) { if (typeof m12Radio === 'function') m12Radio({ est: 'vive', t0: -99 }, id, txt, quien); }
// Un pión ha muerto. Si es de una pareja viva, cuenta la pareja. Si no, puede formar fondo con otro de carga opuesta
function rhoMuerte(m) {
  const S = rhoS(), t = G.t, nat = !!(m.acerca && m.acerca.por === 'vida'), q = m.anti ? -1 : 1, R = m.rho || m.rhoViuda, z = m.z || 0;
  if (R && !R.fin) {
    if (m === R.a) R.ma = t; else R.mb = t; if (nat) R.nat = true;
    const otro = m === R.a ? R.b : R.a, tOtro = m === R.a ? R.mb : R.ma;
    if (tOtro !== undefined) { if (!R.nat && t - tOtro <= RHO15.VENT + 0.02) rhoPunto(R, (R.xm + m.x) / 2, (R.ym + m.y) / 2, (R.zm + z) / 2); else rhoPierde(R); return; }
    R.xm = m.x; R.ym = m.y; R.zm = z; R.solo = otro; R.tSolo = t; m.rho = null;
    if (rhoVivo(otro)) { otro.rho = null; otro.rhoViuda = R; otro.est = otro.est === 'ataca' ? 'vive' : otro.est; otro.q = 0; otro.cd = Math.max(otro.cd, 0.8); S.fx.push({ k: 'corta', x: m.x, y: m.y, z, o: otro, t0: t, dur: 0.45 }); }
    else if (!otro || otro.fantasma) rhoPierde(R);
    return; }
  if (nat) return;
  S.muertes = S.muertes.filter(d => t - d.t <= RHO15.VENT && !d.usada); const o = S.muertes.find(d => d.q === -q);
  if (o) { o.usada = true; rhoFondo((o.x + m.x) / 2, (o.y + m.y) / 2, (o.z + z) / 2); } else S.muertes.push({ t, q, x: m.x, y: m.y, z });
}
// La tijera se corta. Lo hace la buena (el Gluon) contra cualquiera de los dos, o la W
function rhoCorta(R, porW) {
  const t = G.t; R.est = 'corte'; R.te = t; for (const m of [R.a, R.b]) { if (!rhoVivo(m)) continue; if (m.est === 'ataca') m.est = 'vive'; m.q = 0; m.hecho = false; if (!porW && !m.acerca) m.tCorte = t; m.cd = Math.max(m.cd, 1.2); }
  if (!porW) texto((R.a.x + R.b.x) / 2, (R.a.y + R.b.y) / 2 + 2.4, 'scissors cut', BLANCO);
}
// Cada paso, antes de los monstruos. El objetivo del nivel, las muertes, el vuelo en espejo y la tijera
function rhoMundo(dt) {
  if (!G || !G.J) return; const S = rhoS(), J = G.J, t = G.t;
  if (!S.init) { S.init = true; const L = G.niv; if (L && RHO15.NIV[L] && G.busca === 'pion') { S.activo = true; G.busca = 'rho'; G.nivFondo = (G.nivFondo || 1) * RHO15.fondoK; const P = PROGRAMAS[G.programa]; if (P && P.orden && P.orden.indexOf('rho') < 0) { P.orden.push('rho'); if (P.entra) P.entra.push(RHO15.NIV[L]); if (P.peso) P.peso.rho = RHO15.peso[L] || 1; } } }
  // las muertes de todos los piones de la sala
  for (const m of G.mon) if (m.t === 'pion' && !m.var && !m._rv) { m._rv = 1; S.vig.add(m); }
  for (const m of S.vig) { if (m.muerto) { S.vig.delete(m); rhoMuerte(m); } else if (G.mon.indexOf(m) < 0) S.vig.delete(m); }
  // las parejas
  for (const R of S.pares) {
    if (R.fin) continue; const a = R.a, b = R.b;
    if (R.solo) { if (t - R.tSolo > RHO15.VENT + 0.05 || (rhoVivo(R.solo) && G.mon.indexOf(R.solo) < 0)) rhoPierde(R); continue; }
    if (!rhoVivo(a) || !rhoVivo(b)) continue;
    if (G.mon.indexOf(a) < 0 || G.mon.indexOf(b) < 0) { R.fin = true; R.tFin = t; a.rho = b.rho = null; continue; }      /* la sala se vació sin matarlos (práctica, reintento del jefe) */
    if (a.est === 'nace' || b.est === 'nace') { R.cx = (a.x + b.x) / 2; R.cy = (a.y + b.y) / 2; continue; }
    if (a.acerca || b.acerca) { if (R.est === 'avisa' || R.est === 'pica') rhoCorta(R, true); }
    if (!R.dicho && t - R.t0 > 1.2) { R.dicho = true; rhoRadio('rho', 'A rho. 775 MeV, gone in 4 × 10⁻²⁴ seconds. Nobody sees it. You only get its two pions. Drop both within a second and a half.', 'varela'); }
    // el centro gira despacio a tu alrededor
    R.ang += RHO15.w * dt * R.giro; const ox = J.x + Math.cos(R.ang) * RHO15.orbita, oy = J.y + Math.sin(R.ang) * RHO15.orbita * 0.78, kc = Math.min(1, dt * 1.4);
    if (R.est === 'vuela' || R.est === 'sube' || R.est === 'corte') { R.cx += (ox - R.cx) * kc; R.cy += (oy - R.cy) * kc; }
    R.cx = clamp(R.cx, -LIM.x + 2, LIM.x - 2); R.cy = clamp(R.cy, LIM.y0 + 1.5, LIM.y1 - 1.5);
    let ux = R.cx - J.x, uy = R.cy - J.y; const L0 = Math.hypot(ux, uy) || 1; ux /= L0; uy /= L0; const nx = -uy, ny = ux, sg = R.lado;
    const s = (RHO15.sep[0] + RHO15.sep[1]) / 2 + (RHO15.sep[1] - RHO15.sep[0]) / 2 * Math.sin(t * 1.3 + R.vib), zb = 1.0 + 0.15 * Math.sin(t * 3 + R.vib);
    const vuelo = () => { a.tx = R.cx + nx * s * sg; a.ty = R.cy + ny * s * sg; b.tx = R.cx - nx * s * sg; b.ty = R.cy - ny * s * sg; a.tz = b.tz = zb; };
    if (R.est === 'vuela') { vuelo(); a.pe = b.pe = 'vuela'; a.pu = b.pu = 0;
      const ataca = S.pares.some(o => o !== R && !o.fin && (o.est === 'avisa' || o.est === 'pica'));
      if (Math.max(a.cd, b.cd) <= 0 && L0 < 11 && t >= S.sigT && !ataca) {
        R.est = 'avisa'; R.te = t; R.X = { x: J.x, y: J.y }; R.dio = false; S.sigT = t + RHO15.ritmo; S.nTij++;
        for (const m of [a, b]) { const dx = R.X.x - m.x, dy = R.X.y - m.y, L = Math.hypot(dx, dy) || 1; m.lx0 = m.x - dx / L * 0.7; m.ly0 = m.y - dy / L * 0.7; m.lx1 = clamp(R.X.x + dx / L * RHO15.largo, -LIM.x, LIM.x); m.ly1 = clamp(R.X.y + dy / L * RHO15.largo, LIM.y0, LIM.y1); m.lk = L / (L + RHO15.largo);
          m.est = 'ataca'; m.q = 0; m.fijo = false; m.hecho = false; m.sonado = false; }
        SON.silbido && SON.silbido(a.x, a.y); if (S.nTij === 1) rhoRadio('rho_tij', 'Scissors! When both fold up, they cross right where you are. Sideways, not back.', 'souto'); } }
    else if (R.est === 'avisa') { const u = (t - R.te) / RHO15.avisa;
      for (const m of [a, b]) { m.tx = m.lx0; m.ty = m.ly0; m.tz = 1 + 1.3 * rhSuave(u); m.pe = 'avisa'; m.pu = u; m.q = 0.31 * Math.min(1, u); }
      if (a.est !== 'ataca' || b.est !== 'ataca') rhoCorta(R, false); else if (u >= 1) { R.est = 'pica'; R.te = t; SON.embiste && SON.embiste(R.X.x, R.X.y); } }
    else if (R.est === 'pica') { const u = Math.min(1, (t - R.te) / RHO15.pica), e = u * u * (3 - 2 * u);
      for (const m of [a, b]) { m.tx = m.lx0 + (m.lx1 - m.lx0) * e; m.ty = m.ly0 + (m.ly1 - m.ly0) * e; const d = Math.abs(e - m.lk); m.tz = 0.55 + 1.75 * Math.min(1, d / Math.max(0.2, m.lk)); m.directo = true; m.pe = 'pica'; m.pu = u; m.q = 0.32 + 0.29 * u;
        if (!R.dio && m.z < 1.5 && Math.hypot(J.x - m.x, J.y - m.y) < RHO15.hit) { R.dio = true; a.hecho = b.hecho = true; danaJugador(RHO15.dano, m.x, m.y, RHO15.AMB, 'rho'); } }
      if (!R.cruzo && e >= (a.lk + b.lk) / 2) { R.cruzo = true; S.fx.push({ k: 'cruce', x: R.X.x, y: R.X.y, t0: t, dur: 0.35 }); }
      if (a.est !== 'ataca' || b.est !== 'ataca') rhoCorta(R, false); else if (u >= 1) { R.est = 'sube'; R.te = t; R.lado = -R.lado; R.cruzo = false; R.cx = (a.x + b.x) / 2; R.cy = (a.y + b.y) / 2; } }
    else if (R.est === 'sube') { const u = (t - R.te) / RHO15.sube; vuelo(); for (const m of [a, b]) { m.tz = zb + 0.5 * (1 - u); m.pe = 'sube'; m.pu = u; m.q = 0.62 + 0.38 * Math.min(1, u); }
      if (u >= 1) { R.est = 'vuela'; for (const m of [a, b]) { m.est = 'vive'; m.q = 0; m.cd = ent(RHO15.cd[0], RHO15.cd[1]); } } }
    else if (R.est === 'corte') { for (const m of [a, b]) { m.tx = m.x; m.ty = m.y; m.tz = Math.max(0.5, (m.z || 1) - 0.4); m.pe = null; } if (t - R.te > 0.75) R.est = 'vuela'; }
  }
  S.pares = S.pares.filter(R => !R.fin || t - R.tFin < 2);
  S.fx = S.fx.filter(f => t - f.t0 < f.dur); S.vuelos = S.vuelos.filter(v => t - v.t0 < 1.4);
  // el pico completo. El rho entero un segundo sobre la sala
  if (S.epicoPend && rhoEpicoVale()) { S.epicoPend = false; S.epico = { t0: t }; S.epicoT = t; epicoToma('rho', 1.8); G.decaidos.rho = (G.decaidos.rho || 0) + 1;
    tiembla && tiembla(3); SON.hito && SON.hito(); texto(J.x, J.y + 4.2, 'ρ⁰. 775 MeV. Width 147 MeV', RHO15.AMB_C);
    rhoRadio('rho_pico', 'There it is. A peak at 775 MeV, 147 wide. The rho was never in the hall. Only its pions were.', 'varela'); }
  if (S.epico && t - S.epico.t0 > 1.8) S.epico = null;
}
// Lo que hace cada pión de la pareja. Lo llama la primera línea del paso del pión (ente_pion.js). Devuelve true si manda el rho
function rhoPaso(m, dt) {
  const R = m.rho; if (!R || R.fin || R.solo) { m.rho = null; return false; }
  if (m.acerca) return false;      // la W le adelanta la desintegración. Eso lo hace el pión
  if (m.tx === undefined) return true; const t = G.t;
  if (m.directo) { m.directo = false; m.x = m.tx; m.y = m.ty; m.z = m.tz; }
  else { const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy); if (d > 0.001) { const k = Math.min(1, Math.min(RHO15.vel, d * 5) * dt / d); m.x += dx * k; m.y += dy * k; } m.z += (m.tz - (m.z || 0)) * Math.min(1, dt * 8); }
  const otro = m === R.a ? R.b : R.a; m.esp = otro ? otro.x < m.x : false;
  if (m.pe) m.pose15 = { e: m.pe, u: rhCl(m.pu || 0, 0, 1), t }; else m.pose15 = null;
  return true;
}
// Hacia dónde mira cada pión de la pareja (ocho direcciones, ente_vistas.js). Volando en espejo los dos te miran, así la pareja sale en espejo
// (uno de tres cuartos a un lado y el otro al otro). Al avisar miran donde se cruzarán, al picar miran por su carril, al remontar siguen así y al volar otra vez te miran.
// El pión suelto que queda con su reloj vuelve a ser un pión de siempre
function rhoRumbo(m) {
  const R = m.rho; if (!R || R.fin || R.solo || m.acerca || typeof dirElige !== 'function') return null; const J = G.J;
  if (R.est === 'avisa' && R.X) return dirElige(m, { mira: R.X, ya: true, hist: 20 });
  if (R.est === 'pica' && m.lx1 !== undefined) return dirElige(m, { dx: m.lx1 - m.lx0, dy: m.ly1 - m.ly0, ya: true, hist: 20 });      // casi siempre la misma vista del aviso, el carril va hacia ti
  if (R.est === 'sube') return m.d8 ? m.d8.g : 180;      // al remontar sigue por su carril. Cambian de lado y pasan cerca de ti, así que mirarte aquí haría ir y volver la vista
  return dirElige(m, { mira: J, hist: 20 });      // vuelan rápido a su sitio en espejo y con menos holgura la vista iba y volvía al empezar la tijera
}
// El pión elige su vista con pionRumbo (ente_pion.js). Lo envuelvo desde aquí sin tocar su archivo, solo para los de una pareja viva. Los demás, como siempre
if (typeof pionRumbo === 'function' && !pionRumbo.rho) { const _pr = pionRumbo; pionRumbo = function (m) { const g = m && m.rho ? rhoRumbo(m) : null; return g === null ? _pr(m) : g; }; pionRumbo.rho = true; }
// Dónde nace el hilo en cada pión, en píxeles desde el centro de su cuerpo. Del pecho si se ve en su vista. De espaldas sale por el borde que da a su pareja
const RHO_PECHO = {};
function rhoPecho(m, otroX, mx) {
  if (!m.d8 || typeof dirVista !== 'function' || typeof pionPechoVista !== 'function') return 0; const dv = dirVista(m.d8.g), PV = RHO_PECHO[dv.v] || (RHO_PECHO[dv.v] = pionPechoVista(dv.v));
  const x = PV.x * (dv.esp ? -1 : 1), borde = Math.sign(otroX - mx) * 7; return x * PV.ve + borde * (1 - PV.ve);
}
// ===================== el dibujo en la sala =====================
const rhoF = (n) => (typeof M !== 'undefined' && M.frames && M.frames[n]) ? n : null;
// El fantasma en la sala. Un cuadro del atlas, con alfa y escala. Si el atlas aún no lo tiene, una mancha ámbar
function rhoSalaFantasma(S, pon, x, y, z, al, esc, t) {
  if (al <= 0.01) return; const f = rhoF('rho_g' + (Math.floor(t * 6) % 4)), p = pies(x, y, z), g = S(p);
  if (f) pon({ f, mx: p[0], my: p[1] + 10 * esc, alto: 56, ex: esc, ey: esc, alfa: Math.min(1, al), amb: [1.3, 1.2, 1.1], sinSombra: true, orden: pant(x, y)[1] + 0.5, tinte: [1, 0.86, 0.55, Math.min(0.55, 0.2 + 0.3 * al)] });
  PIN.mancha(g[0], g[1] - 22 * esc, 30 * esc, 26 * esc, RHO15.AMB, 0.28 * al, 1.6); if (!f) { PIN.mancha(g[0], g[1] - 22 * esc, 14 * esc, 18 * esc, RHO15.AMB_C, 0.5 * al, 1.3); }
  foco(p[0], p[1] - 22 * esc, 34 * esc, RHO15.AMB, 0.9 * al, 0.3 * al);
}
// El hilo en la sala. Onda estacionaria entre los dos pechos, con cuerpo y luz, nunca una raya fina
function rhoSalaHilo(x0, y0, x1, y1, t, tens, al, vib) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3 || al <= 0.01) return; const nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = Math.max(8, Math.round(L / 6)), modo = 1 + (Math.floor((t + vib) * 0.9) % 2), A = 2 + 4.5 * tens, w = Math.sin(t * (17 + 9 * tens) + vib);
  let px = x0, py = y0; const col = RHO15.AMB, cl = mezcla(col, BLANCO, 0.55);
  for (let k = 1; k <= n; k++) { const v = k / n, o = Math.sin(v * Math.PI * modo) * w * A, x = x0 + (x1 - x0) * v + nx * o, y = y0 + (y1 - y0) * v + ny * o;
    PIN.linea(px, py, x, y, 1, col, 0.4 * al, 4.2); PIN.linea(px, py, x, y, 2.2, tens > 0.75 ? cl : col, al, 1.8); px = x; py = y; }
  for (let k = 1; k < modo * 2; k += 2) { const v = k / (2 * modo), o = Math.sin(v * Math.PI * modo) * w * A; PIN.mancha(x0 + (x1 - x0) * v + nx * o, y0 + (y1 - y0) * v + ny * o, 5 + 3 * tens, 5 + 3 * tens, cl, 0.55 * al, 1.4); }
}
function rhoDibuja(S, pon, dtR) {
  if (!G || !G.rho15 || G.rho15.g !== G) return; const R0 = G.rho15, t = G.t, CHE = 11;
  for (const R of R0.pares) {
    const a = R.a, b = R.b;
    if (R.fin) continue;
    if (R.solo) { const m = R.solo; if (!rhoVivo(m)) continue; const k = 1 - (t - R.tSolo) / RHO15.VENT, p = S(pies(m.x, m.y, m.z || 0)), cy = p[1] - 16, n = 12, on = Math.ceil(n * k), fl = k < 0.35 && Math.floor(t * 12) % 2;
      for (let i = 0; i < n; i++) { const an = -Math.PI / 2 + i / n * 6.2832, x = p[0] + Math.cos(an) * 22, y = cy + Math.sin(an) * 22 * 0.9; PIN.mancha(x, y, 4.6, 4.6, i < on ? (fl ? BLANCO : RHO15.AMB) : [0.25, 0.2, 0.3], i < on ? 0.95 : 0.5, 1.2); }
      foco(p[0] + CX, cy + CY, 26, RHO15.AMB, 0.8 * k, 0.3 * k); continue; }
    if (!rhoVivo(a) || !rhoVivo(b)) continue;
    const pa = S(pies(a.x, a.y, a.z || 0)), pb = S(pies(b.x, b.y, b.z || 0)), avisa = R.est === 'avisa' ? rhCl((t - R.te) / RHO15.avisa, 0, 1) : 0, pica = R.est === 'pica';
    // las pistas de la tijera. Dos franjas que se cruzan donde estabas
    if (R.est === 'avisa' || pica) { const k = pica ? 1 : avisa, al = pica ? Math.max(0, 1 - (t - R.te) / RHO15.pica) : 1;
      for (const m of [a, b]) { const g0 = S(pies(m.lx0, m.ly0)), g1 = S(pies(m.lx1, m.ly1)); fxCarril(g0[0], g0[1], g1[0], g1[1], 7, k, RHO15.AMB, al); }
      const gx = S(pies(R.X.x, R.X.y)); fxZona(gx[0], gx[1], 15, k, RHO15.AMB, al, { liso: true }); }
    // la estela del picado
    if (pica) for (const m of [a, b]) { const p = S(pies(m.x, m.y, m.z || 0)), dx = m.lx1 - m.lx0, dy = (m.ly1 - m.ly0) * 0.8, L = Math.hypot(dx, dy) || 1; fxCometa(p[0], p[1] - 12, dx / L, -dy / L, 40, 5, RHO15.AMB, 0.8, { chispas: dtR * 30 }); }
    // el fantasma, a ratos. Más claro cuando el hilo se tensa
    const late = Math.pow(Math.max(0, Math.sin(t * 2.4 + R.vib)), 6), ga = 0.1 + 0.32 * late + 0.25 * avisa, tens = R.est === 'corte' ? 0 : 0.35 + 0.3 * late + 0.6 * avisa;
    if (!pica && R.est !== 'corte') rhoSalaFantasma(S, pon, (a.x + b.x) / 2, (a.y + b.y) / 2 + 0.05, ((a.z || 0) + (b.z || 0)) / 2 - 0.2, ga, 0.92, t + R.vib);
    // el hilo ámbar, de pecho a pecho
    const xa = pa[0] + rhoPecho(a, pb[0], pa[0]), xb = pb[0] + rhoPecho(b, pa[0], pb[0]);      /* el hilo sale del pecho en la vista de cada pión */
    if (R.est !== 'corte') rhoSalaHilo(xa, pa[1] - CHE, xb, pb[1] - CHE, t, tens, 0.95, R.vib);
    else { const mx = (xa + xb) / 2, my = Math.max(pa[1], pb[1]) - CHE + 12; PIN.linea(xa, pa[1] - CHE, mx, my, 2, [0.6, 0.4, 0.2], 0.8, 1.5); PIN.linea(mx, my, xb, pb[1] - CHE, 2, [0.6, 0.4, 0.2], 0.8, 1.5); }
  }
  // nacimientos, muertes, cruces y el hilo que se rompe
  for (const f of R0.fx) { const u = rhCl((t - f.t0) / f.dur, 0, 1), k = 1 - u;
    if (f.k === 'nace') rhoSalaFantasma(S, pon, f.x, f.y, 1, k * k * 1.2, 0.7 + 0.35 * u, t);
    else if (f.k === 'muere') { const g = u < 0.25 ? u / 0.25 : 1 - (u - 0.25) / 0.75; rhoSalaFantasma(S, pon, f.x, f.y, (f.z || 1) - 0.1, 1.15 * g, 1.05 + 0.1 * u, t); }
    else if (f.k === 'cruce') { const g = S(pies(f.x, f.y, 0.6)); PIN.mancha(g[0], g[1], 30 * k + 6, 22 * k + 5, RHO15.AMB_C, k, 1.5); PIN.anillo(g[0], g[1], 6 + 34 * u, 2.5, RHO15.AMB, k); fxRelleno(g[0] - 22 * k, g[1], g[0] + 22 * k, g[1], 3, BLANCO, k); }
    else if (f.k === 'corta' && rhoVivo(f.o)) { const g0 = S(pies(f.x, f.y, f.z || 1)), g1 = S(pies(f.o.x, f.o.y, f.o.z || 1)), e = rhSuave(u); PIN.linea(g1[0], g1[1] - CHE, g1[0] + (g0[0] - g1[0]) * (1 - e) * 0.6, g1[1] - CHE + (g0[1] - g1[1]) * (1 - e) * 0.6 + 14 * e, 2.2, RHO15.AMB, k, 1.6); } }
  // el pico completo. El rho entero, grande, un segundo sobre la sala
  if (R0.epico) { const u = (t - R0.epico.t0) / 1.8, al = u < 0.18 ? u / 0.18 : u < 0.62 ? 1 : Math.max(0, 1 - (u - 0.62) / 0.38), sx = VW / 2, sy = VH * 0.8, esc = 2.35 + 0.2 * u, f = rhoF('rho_g' + (Math.floor(t * 6) % 4)), cy = sy - 34 * esc;
    PIN.mancha(sx, cy, 150 * al + 30, 110 * al + 20, RHO15.AMB, 0.22 * al, 1.8); PIN.mancha(sx, cy, 50 * al + 10, 50 * al + 10, RHO15.AMB_C, 0.35 * al, 1.4);
    for (let i = 0; i < 12; i++) { const an = i * 0.5236 + t * 0.35, L = 90 + 40 * Math.sin(t * 3 + i); PIN.linea(sx, cy, sx + Math.cos(an) * L, cy + Math.sin(an) * L * 0.75, 3, RHO15.AMB_C, 0.22 * al, 3); }
    if (f) pon({ f, mx: sx + CX, my: sy + CY, alto: 56, ex: esc, ey: esc, alfa: al, amb: [1.3, 1.2, 1.1], sinSombra: true, orden: 1e7, tinte: [1, 0.86, 0.55, 0.45 * al] });
    foco(sx + CX, cy + CY, 120, RHO15.AMB, 1.4 * al, 0.5 * al); }
}
// ===================== el monitor =====================
// Lo llama interfaz.js tras pintar el detector de arriba a la derecha (hud.js). En los niveles del rho, el histograma pasa a ser la masa
// de las parejas π⁺π⁻. En gris lo que no es rho, en ámbar los puntos del rho. La forma punteada es lo que falta para completar el pico
function rhoMonitor(x, y, ui) {
  if (typeof G === 'undefined' || !G || !G.rho15 || G.rho15.g !== G || !G.rho15.activo || !G.hist) return; const S = G.rho15, ctx = UI_CTX, t = G.t; x = Math.round(x);
  const hx = x + 6, hy = y + 6, HA = 22, vu = new Array(24).fill(0), vs = new Array(24).fill(0);
  for (const v of S.vuelos) if (!v.llego) { vu[v.b]++; if (v.sen) vs[v.b]++; }
  const fon = G.bkgT * 0.02, gri = S.par.map((h, i) => Math.max(0, h - (vu[i] - vs[i])) + fon * rhoFondoForma(i)), sen = S.sig.map((h, i) => Math.max(0, h - vs[i])), tot = gri.map((g, i) => g + sen[i]), lleno = S.pico > 0;
  const esp = tot.map((_, i) => rhoEspera(i, RHO15.PICO)), mx = Math.max(3, ...tot, ...esp.map(e => e * 1.25));
  ctx.fillStyle = '#0a0f2a'; ctx.fillRect(hx - 1, hy - 1, 98, HA + 2); ctx.fillStyle = '#141c44'; for (let k = 1; k < 4; k++) ctx.fillRect(hx, hy + Math.round(HA * k / 4), 96, 1);
  const brilla = lleno ? 0.5 + 0.5 * Math.sin(t * 6) : 0;
  for (let i = 0; i < 24; i++) { const a = Math.round(HA * tot[i] / mx), s = Math.min(a, Math.round(HA * sen[i] / mx)), bx = hx + i * 4, luz = t - S.luzB[i] < 0.35;
    if (a > s) { ctx.fillStyle = '#4a5a88'; ctx.fillRect(bx, hy + HA - (a - s), 3, a - s); }
    if (s > 0) { ctx.fillStyle = lleno ? (brilla > 0.5 ? '#ffd27a' : '#ffb43c') : '#ffa832'; ctx.fillRect(bx, hy + HA - a, 3, s); ctx.fillStyle = '#ffe8b0'; ctx.fillRect(bx, hy + HA - a, 3, 1); }
    if (luz && a > 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(bx, hy + HA - a - 1, 3, 2); }
    // la forma que falta, a puntos
    if (!lleno && esp[i] > 0.08) { const e = Math.max(1, Math.round(HA * (esp[i] + gri[i]) / mx)); if (e > a) { ctx.fillStyle = (Math.floor(t * 3) + i) % 4 ? '#b07a30' : '#ffd08a'; ctx.fillRect(bx, hy + HA - e, 3, 1); } } }
  // la ventana del pico y su marca en 775
  ctx.fillStyle = lleno ? '#ffd27a' : '#c08a3a'; ctx.fillRect(hx + 44, hy - 1, 19, 1); ctx.fillRect(hx + 44, hy - 1, 1, 3); ctx.fillRect(hx + 62, hy - 1, 1, 3);
  ctx.fillStyle = '#ffb43c'; ctx.fillRect(hx + 52, hy + HA + 1, 3, 1); ctx.fillRect(hx + 53, hy + HA + 2, 1, 1);
  // los puntos que vuelan de la sala al monitor
  for (const v of S.vuelos) { const u = (t - v.t0) / 0.85; if (u < 0 || v.llego) continue; if (u >= 1) { v.llego = true; S.luzB[v.b] = t; continue; }
    const p = pies(v.x, v.y, v.z), sx = p[0] - CX, sy = p[1] - CY, ex = hx + v.b * 4 + 1.5, ey = hy + HA - Math.round(HA * (tot[v.b] + 1) / mx), cx2 = (sx + ex) / 2, cy2 = Math.min(sy, ey) - 40, e = u * u * (3 - 2 * u);
    for (let k = 3; k >= 0; k--) { const w = Math.max(0, e - k * 0.035), qx = (1 - w) * (1 - w) * sx + 2 * (1 - w) * w * cx2 + w * w * ex, qy = (1 - w) * (1 - w) * sy + 2 * (1 - w) * w * cy2 + w * w * ey, r = k ? 1 : 2;
      ctx.fillStyle = v.sen ? (k ? '#c07a2a' : '#ffe0a0') : (k ? '#4a5a88' : '#b8c4e8'); ctx.fillRect(Math.round(qx) - r, Math.round(qy) - r, r * 2 + 1, r * 2 + 1); } }
}
