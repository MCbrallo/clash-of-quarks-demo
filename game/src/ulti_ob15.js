'use strict';

// Los iconos de las cuatro ultis de la demo (Beam Discharge, Quench, Bubble Chamber, Lead Collision) y de dos armas de cuerpo a cuerpo
// del azar (Z-Pinch Katana, Momentum Gauntlets), dibujados en píxel con la mano de los entes. Lienzo de 56 de lado, contorno de un texel,
// luz arriba a la izquierda, tres tonos y un brillo con sombra dura, y los colores sacados de BIBLIA, de INV_COL o de la paleta del efecto.
// Un solo camino. ob15Lienzo(id) da el lienzo de 56 y ob15Icono(ctx, id, x, y, s) lo pinta a cualquier tamaño. Lo usan los icono() de las
// ultis (taquilla, selector, ascenso, HUD y silueta de la demo) y DIBUJOMA de armas_melee.js (PIEZAS_IMG, con eso taquilla, premio, pausa y HUD).
// Además viven aquí los efectos nuevos de la sala de estos objetos. Todo se lee en marcha, nunca al cargar, porque BIBLIA, K e INV_COL
// cargan después que este archivo.

const OB15 = { L: 56, lz: {}, peq: {}, luz: [-0.55, -0.62, 0.56] };
{ const l = Math.hypot(...OB15.luz); OB15.luz = OB15.luz.map(v => v / l); }

// ---------- color ----------
function ob15RGB(c) { if (Array.isArray(c)) return c.length === 3 && c[0] <= 1 && c[1] <= 1 && c[2] <= 1 ? c.map(v => Math.round(v * 255)) : c.slice(0, 3); const h = String(c).replace('#', ''), n = parseInt(h.length === 3 ? h.split('').map(q => q + q).join('') : h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const ob15Mez = (a, b, k) => { const p = ob15RGB(a), q = ob15RGB(b); return [Math.round(p[0] + (q[0] - p[0]) * k), Math.round(p[1] + (q[1] - p[1]) * k), Math.round(p[2] + (q[2] - p[2]) * k)]; };
// Los tonos de un color, con la misma cuenta que kitTonos del kit de los entes. Tinta es el contorno, más oscuro que osc
function ob15Tonos(c) { return { tin: ob15Mez(c, '#05081c', 0.8), osc: ob15Mez(c, '#05081c', 0.45), med: ob15RGB(c), cla: ob15Mez(c, '#ffffff', 0.32), bri: ob15Mez(c, '#ffffff', 0.75) }; }
const OB15_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
// El tono según la luz. d es el producto con la luz. Bandas duras, como las sombras de los entes
function ob15Tono(T, d, x, y, dith) { const b = dith ? OB15_BAYER[(y & 3) * 4 + (x & 3)] * 0.18 : 0, v = d + b; return v > 0.86 ? T.bri : v > 0.42 ? T.cla : v > -0.05 ? T.med : T.osc; }
// Las fuentes de color. Se leen en marcha
const ob15Biblia = () => typeof BIBLIA !== 'undefined' ? BIBLIA : { carga: { neg: { luz: '#2fb8ff', osc: '#06266e' }, pos: { luz: '#ff9a2a', osc: '#6a2604' }, neu: { luz: '#b4bcd8', osc: '#262c48' } }, color: { R: '#ff4646', G: '#46e06a', B: '#4a78ff' }, sabor: { s: '#9a5cff' }, fuerza: { foton: '#ffc45a', gluon: '#7fe39a', w: '#c79bff', z: '#8c8cff' }, nucleon: { p: '#ff8a2a', n: '#9aa0b4' } };
const ob15Ulti = () => typeof INV_COL === 'function' ? INV_COL(4) : '#ffd23a';

// ---------- el lienzo de texeles ----------
// B.c guarda [r, g, b, a] o null. B.f marca lo que no lleva contorno (luz y halo)
function ob15Buf() { const n = OB15.L * OB15.L; return { c: new Array(n).fill(null), f: new Uint8Array(n) }; }
function ob15Pon(B, x, y, c, a, luz) { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= OB15.L || y >= OB15.L || !c) return; const i = y * OB15.L + x, q = ob15RGB(c), al = a === undefined ? 1 : a;
  if (al >= 1 || !B.c[i]) { B.c[i] = [q[0], q[1], q[2], al >= 1 ? 255 : Math.round(al * 255)]; B.f[i] = luz ? 1 : 0; return; }
  const o = B.c[i]; B.c[i] = [Math.round(o[0] + (q[0] - o[0]) * al), Math.round(o[1] + (q[1] - o[1]) * al), Math.round(o[2] + (q[2] - o[2]) * al), o[3]]; }
// Recorre los texeles de una caja y llama a f(x, y) en cada centro
function ob15Caja(x0, y0, x1, y1, f) { for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(OB15.L - 1, Math.ceil(y1)); y++) for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(OB15.L - 1, Math.ceil(x1)); x++) f(x, y); }
// Elipse rellena. col(x, y, nx, ny, nz) da el color del texel con su normal de esfera, o un color fijo
function ob15Elipse(B, cx, cy, rx, ry, col, o) { o = o || {};
  ob15Caja(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry, q = u * u + v * v; if (q > 1) return; if (o.mitad && (o.mitad < 0 ? v > 0 : v < 0)) return;
    const nz = Math.sqrt(Math.max(0, 1 - q)), c = typeof col === 'function' ? col(x, y, u, v, nz) : col; if (c) ob15Pon(B, x, y, c, o.a, o.luz); }); }
// Esfera sombreada con tres tonos y brillo
const ob15Esfera = (T, dith) => (x, y, u, v, nz) => ob15Tono(T, u * OB15.luz[0] + v * OB15.luz[1] + nz * OB15.luz[2], x, y, dith);
// Aro de elipse de grosor w
function ob15Aro(B, cx, cy, rx, ry, w, col, o) { o = o || {};
  ob15Caja(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, a = Math.atan2(dy / ry, dx / rx), r = Math.hypot(dx / rx, dy / ry), ex = Math.hypot(Math.cos(a) * rx, Math.sin(a) * ry), d = (1 - r) * ex;
    if (d < 0 || d >= w) return; if (o.de !== undefined && !o.de(a)) return; const c = typeof col === 'function' ? col(x, y, a, d / w) : col; if (c) ob15Pon(B, x, y, c, o.a, o.luz); }); }
// Polígono relleno, por el centro del texel
function ob15Poli(B, P, col, o) { o = o || {}; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
  ob15Caja(x0, y0, x1, y1, (x, y) => { const px = x + 0.5, py = y + 0.5; let dentro = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > py) !== (b[1] > py) && px < (b[0] - a[0]) * (py - a[1]) / (b[1] - a[1]) + a[0]) dentro = !dentro; }
    if (!dentro) return; const c = typeof col === 'function' ? col(x, y) : col; if (c) ob15Pon(B, x, y, c, o.a, o.luz); }); }
// Trazo grueso de a a b. col(x, y, s, t) con s a lo largo (0 a 1) y t a lo ancho (-1 a 1)
function ob15Trazo(B, ax, ay, bx, by, w, col, o) { o = o || {}; const dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, h = w / 2;
  ob15Caja(Math.min(ax, bx) - h - 1, Math.min(ay, by) - h - 1, Math.max(ax, bx) + h + 1, Math.max(ay, by) + h + 1, (x, y) => { const px = x + 0.5 - ax, py = y + 0.5 - ay, s = (px * dx + py * dy) / L2; if (s < (o.s0 || 0) - 0.001 || s > 1.001) return;
    const cx = px - dx * s, cy = py - dy * s, t = (cx * -dy + cy * dx) / Math.sqrt(L2); if (Math.abs(t) > h) return; const c = typeof col === 'function' ? col(x, y, s, t / h) : col; if (c) ob15Pon(B, x, y, c, o.a, o.luz); }); }
// Una curva de puntos (lista [x, y]) pintada con trazos
function ob15Curva(B, P, w, col, o) { for (let i = 1; i < P.length; i++) ob15Trazo(B, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], w, col, o); }
// Cilindro de a a b de radio r, sombreado a lo ancho
function ob15Cilindro(B, ax, ay, bx, by, r, T, o) { ob15Trazo(B, ax, ay, bx, by, r * 2, (x, y, s, t) => { const nz = Math.sqrt(Math.max(0, 1 - t * t)), L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L * t, ny = (bx - ax) / L * t;
  return ob15Tono(T, nx * OB15.luz[0] + ny * OB15.luz[1] + nz * OB15.luz[2], x, y); }, o); }
// El contorno de un texel alrededor de todo lo que no es luz. Como el borde de los entes
function ob15Contorno(B, tinta) { const L = OB15.L, add = []; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const i = y * L + x; if (B.c[i] && !B.f[i]) continue;
    let hay = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= L || Y >= L) continue; const j = Y * L + X; if (B.c[j] && !B.f[j]) { hay = true; break; } } if (hay) add.push(i); }
  const t = ob15RGB(tinta); for (const i of add) { B.c[i] = [t[0], t[1], t[2], 255]; B.f[i] = 0; } }
// El pedestal de la taquilla, como el de las armas pintadas. Disco oscuro con el canto de arriba del color del hueco
function ob15Base(B, filo, cx, ry) { const N = ob15Biblia().carga.neu, T = ob15Tonos(ob15Mez(N.osc, filo, 0.12)), X = cx || 28, R = ry || 6;
  ob15Elipse(B, X, 48, 22, R, (x, y, u, v) => v < -0.45 ? ob15Mez(T.cla, filo, 0.35) : v < 0.2 ? T.med : T.osc);
  ob15Aro(B, X, 48, 22, R, 1.2, ob15Mez(filo, '#ffffff', 0.15), { de: (a) => Math.sin(a) < -0.15 }); }
// La sombra dura de lo que está encima del pedestal
function ob15Sombra(B, cx, cy, rx, ry) { const N = ob15Biblia().carga.neu; ob15Elipse(B, cx, cy, rx, ry, ob15Mez(N.osc, '#000000', 0.55)); }

// ---------- los seis dibujos ----------
const OB15_DIBUJO = {
  // Beam Discharge. El bloque de volcado del LHC, un cilindro de acero con el núcleo de grafito, y el haz que entra y se barre en espiral
  descarga(B) { const BI = ob15Biblia(), ACE = ob15Tonos(BI.carga.neu.luz), GRA = ob15Tonos(BI.carga.neu.osc), H = ob15Tonos(BI.fuerza.foton), oro = ob15Ulti();
    ob15Base(B, oro); ob15Sombra(B, 32, 47, 17, 3.5);
    // el cuerpo, de la cara de delante hacia atrás. Dos aros de refuerzo
    ob15Trazo(B, 22, 30, 47, 27, 27, (x, y, s, t) => { const nz = Math.sqrt(Math.max(0, 1 - t * t)); let c = ob15Tono(ACE, t * OB15.luz[1] + nz * OB15.luz[2], x, y); if (Math.abs(s - 0.42) < 0.05 || Math.abs(s - 0.74) < 0.05) c = ob15Mez(c, GRA.osc, 0.6); else if (Math.abs(s - 0.47) < 0.03 || Math.abs(s - 0.79) < 0.03) c = ob15Mez(c, '#ffffff', 0.25); return c; });
    ob15Elipse(B, 47, 27, 4, 13.5, (x, y, u, v, nz) => u > 0 ? ob15Tono(ACE, v * OB15.luz[1] * 0.4 + 0.1, x, y) : null);
    // la cara: aro de acero, grafito y la espiral del barrido encendida
    ob15Elipse(B, 21, 30, 9, 13.5, (x, y, u, v) => ob15Tono(ACE, -u * 0.3 - v * 0.5 + 0.35, x, y));
    ob15Elipse(B, 21, 30, 6.6, 10.6, (x, y, u, v) => v < -0.55 ? GRA.cla : GRA.osc);
    const esp = []; for (let i = 0; i <= 60; i++) { const a = i / 60 * 2.3 * 6.2832 + 0.4, r = 0.14 + 0.86 * i / 60; esp.push([21 + Math.cos(a) * r * 5.6, 30 + Math.sin(a) * r * 9.2]); }
    ob15Curva(B, esp, 1.6, (x, y, s) => s > 0.5 ? H.bri : H.med);
    ob15Elipse(B, 21, 30, 1.6, 2.2, H.bri);
    // el haz que llega desde arriba a la izquierda y muere en la cara
    const fin = esp[esp.length - 1]; ob15Trazo(B, 2, 4, fin[0], fin[1], 7, H.med, { a: 0.3, luz: 1, s0: 0.35 }); ob15Trazo(B, 2, 4, fin[0], fin[1], 2.4, (x, y, s, t) => s < 0.3 ? (((x + y) & 1) ? null : H.med) : Math.abs(t) < 0.5 ? H.bri : H.cla, { luz: 1 });
    ob15Elipse(B, fin[0], fin[1], 3.2, 3.2, H.bri, { luz: 1 }); },

  // Quench. Ocho imanes de criostato azul en anillo, uno se calienta en naranja y el helio revienta hacia arriba en una nube con su copo
  quench(B) { const AZ = ob15Tonos(typeof QU !== 'undefined' ? QU.azul : [0.18, 0.42, 1]), CA = ob15Tonos(typeof QU !== 'undefined' ? QU.calor : [1, 0.55, 0.18]), HE = ob15Tonos(typeof QU !== 'undefined' ? QU.hielo : [0.82, 0.97, 1]), oro = ob15Ulti();
    ob15Base(B, oro); ob15Sombra(B, 28, 46, 19, 4);
    const cx = 28, cy = 36, Rx = 19.5, Ry = 10, imanes = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 8; imanes.push({ i, a, x: cx + Math.cos(a) * Rx, y: cy + Math.sin(a) * Ry, caliente: i === 1 }); }
    const iman = (I) => { const tx = -Math.sin(I.a) * Rx, ty = Math.cos(I.a) * Ry, l = Math.hypot(tx, ty), ux = tx / l * 3.9, uy = ty / l * 3.9; ob15Cilindro(B, I.x - ux, I.y - uy, I.x + ux, I.y + uy, 3.6, I.caliente ? CA : AZ);
      ob15Elipse(B, I.x - ux, I.y - uy, 1.6, 1.6, I.caliente ? CA.bri : AZ.cla); };
    for (const I of imanes) if (Math.sin(I.a) < 0) iman(I);
    // la nube de helio que sale del anillo
    const nube = [[28, 25, 8], [21.5, 21.5, 5.5], [34.5, 20.5, 6], [27.5, 14, 6.8], [33, 11.5, 4]]; for (const [x, y, r] of nube) ob15Elipse(B, x, y, r, r * 0.92, ob15Esfera(HE, true));
    for (const I of imanes) if (Math.sin(I.a) >= 0) iman(I);
    // el copo, en el azul del criostato, sobre la nube
    const fx = 28, fy = 19; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3 + Math.PI / 6, ex = fx + Math.cos(a) * 6.2, ey = fy + Math.sin(a) * 6.2; ob15Trazo(B, fx, fy, ex, ey, 1.7, AZ.med);
      for (const sg of [-1, 1]) { const mx = fx + Math.cos(a) * 3.8, my = fy + Math.sin(a) * 3.8; ob15Trazo(B, mx, my, mx + Math.cos(a + sg * 0.9) * 2.2, my + Math.sin(a + sg * 0.9) * 2.2, 1.2, AZ.med); } }
    ob15Elipse(B, fx, fy, 1.3, 1.3, AZ.osc);
    // el imán que se calienta brilla
    const I = imanes[1]; ob15Elipse(B, I.x, I.y - 1, 7, 5, CA.cla, { a: 0.35, luz: 1 }); },

  // Bubble Chamber. La ventana de la cámara con sus pernos, el hidrógeno líquido y las trazas. Una espiral negativa, un arco positivo y la V de una partícula extraña
  burbujas(B) { const BI = ob15Biblia(), ACE = ob15Tonos(BI.carga.neu.luz), LI = ob15Tonos(typeof BU !== 'undefined' ? BU.azul : [0.16, 0.36, 0.95]), NE = ob15Tonos(BI.carga.neg.luz), PO = ob15Tonos(BI.carga.pos.luz), S = ob15Tonos(BI.sabor.s), oro = ob15Ulti();
    ob15Base(B, oro); ob15Sombra(B, 28, 46, 13, 3.5);
    ob15Trazo(B, 28, 40, 28, 47, 7, (x, y, s, t) => ob15Tono(ACE, -t * 0.6 + 0.2, x, y));      // el pie
    const cx = 28, cy = 24, R = 20;
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 + Math.PI / 10; ob15Elipse(B, cx + Math.cos(a) * (R + 0.4), cy + Math.sin(a) * (R + 0.4), 2.3, 2.3, ob15Esfera(ACE)); }      // los pernos que asoman
    ob15Elipse(B, cx, cy, R, R, (x, y, u, v) => { const r = Math.hypot(u, v), k = (r - 0.82) / 0.18, nx = u / (r || 1) * (k * 2 - 1), ny = v / (r || 1) * (k * 2 - 1); return ob15Tono(ACE, nx * OB15.luz[0] + ny * OB15.luz[1] + 0.35, x, y); });
    ob15Elipse(B, cx, cy, R * 0.8, R * 0.8, (x, y, u, v) => v + u * 0.4 < -0.55 ? LI.med : v + u * 0.4 < 0.1 ? LI.osc : ob15Mez(LI.osc, '#05081c', 0.45));
    // las trazas. La espiral de un electrón que pierde energía, el arco de un positivo y la V de la lambda, que llegó sin dejar traza
    const esp = []; for (let i = 0; i <= 70; i++) { const a = -i / 70 * 2.4 * 6.2832 + 2.2, r = 9 * Math.exp(-i / 70 * 1.7); esp.push([cx - 4 + Math.cos(a) * r, cy + 4 + Math.sin(a) * r]); }
    ob15Curva(B, esp, 1.5, NE.cla); ob15Trazo(B, cx - 15, cy + 9, esp[0][0], esp[0][1], 1.5, NE.cla);
    const arc = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * 0.62 + i / 20 * 0.9; arc.push([cx + 13 + Math.cos(a) * 26, cy - 20 + Math.sin(a) * 26]); } ob15Curva(B, arc.filter(p => Math.hypot(p[0] - cx, p[1] - cy) < R * 0.78), 1.5, PO.cla);
    const vx = cx + 3, vy = cy - 6, b1 = [], b2 = []; for (let i = 0; i <= 12; i++) { const s = i / 12; b1.push([vx + s * 11, vy - s * 6 + s * s * 1.5]); b2.push([vx + s * 9, vy + s * 3 + s * s * 4]); }
    ob15Curva(B, b1, 1.5, PO.bri); ob15Curva(B, b2, 1.5, NE.bri); ob15Elipse(B, vx, vy, 1.6, 1.6, S.cla);
    for (let i = 1; i < 4; i++) ob15Pon(B, vx - i * 2.6, vy + i * 2.3, ob15Mez(LI.cla, '#05081c', 0.3));      // por donde vino la neutra, nada. Solo una pista de puntos muy tenue
    ob15Trazo(B, cx - 11, cy - 9, cx - 6, cy - 14, 1.6, LI.bri, { a: 0.75 }); ob15Trazo(B, cx - 13, cy - 4, cx - 11, cy - 6, 1.4, LI.bri, { a: 0.6 }); },      // el reflejo del vidrio

  // Lead Collision. Dos núcleos de plomo aplastados en lentes, a punto de tocarse, y la gota de plasma que nace entre ellos con la lengua de la Gota Primordial
  plomo(B) { const BI = ob15Biblia(), P = ob15Tonos(BI.nucleon.p), N = ob15Tonos(BI.nucleon.n), HZ = ob15Tonos(typeof PB !== 'undefined' ? PB.haz : [0.55, 0.9, 1]), oro = ob15Ulti();
    const PAL = (typeof GT_PAL !== 'undefined' ? GT_PAL : ['#3e0818', '#7a1222', '#bf2a1e', '#ec5a1a', '#ff8e26', '#ffc84a', '#fff0c4'].map(ob15RGB));
    ob15Base(B, oro); ob15Sombra(B, 28, 46, 21, 3.6);
    // la estela del haz detrás de cada núcleo
    for (const sg of [-1, 1]) for (let k = 0; k < 6; k++) { const y = 15 + k * 4.6, x0 = 28 + sg * (21 + (k % 2) * 2), x1 = 28 + sg * 27.5; ob15Trazo(B, x0, y, x1, y, 1, HZ.cla, { a: 0.7, luz: 1 }); }
    // la gota. El color de la Gota, más caliente en el centro, con su punteado y la luz arriba a la izquierda
    const cx = 28, cy = 28;
    ob15Elipse(B, cx, cy, 10.5, 11.5, (x, y, u, v, nz) => { const T = 1 - (u * u + v * v), d = u * OB15.luz[0] + v * OB15.luz[1] + nz * OB15.luz[2]; let k = Math.max(0, Math.min(6, T * 5.4 + 1.2 + OB15_BAYER[(y & 3) * 4 + (x & 3)] * 0.9)); let i = Math.floor(k); if (d > 0.7) i++; else if (d < -0.1) i--; return PAL[Math.max(0, Math.min(6, i))]; });
    ob15Pon(B, cx - 4, cy - 6, '#ffffff'); ob15Pon(B, cx - 3, cy - 6, '#ffffff'); ob15Pon(B, cx - 4, cy - 5, '#ffffff');
    // los quarks sueltos dentro, rojo, verde y azul, uno extraño con su anillo violeta, y un gluon que los une un momento
    ob15Trazo(B, cx - 4, cy + 3, cx + 3, cy - 1, 1, ob15Mez(BI.fuerza.gluon, '#ffffff', 0.3));
    for (const [x, y, c, s] of [[cx - 4, cy + 3, BI.color.R], [cx + 3, cy - 1, BI.color.G], [cx + 1, cy + 6, BI.color.B], [cx + 5, cy + 4, BI.color.R, 1]]) { if (s) ob15Elipse(B, x + 0.5, y + 0.5, 2.6, 2.6, BI.sabor.s); ob15Elipse(B, x + 0.5, y + 0.5, 1.6, 1.6, ob15Tonos(c).med); ob15Pon(B, x, y, ob15Tonos(c).bri); }
    // las dos lentes. 208 nucleones en un disco que Lorentz aplasta 2700 veces. Aquí, bolas de protón y de neutrón en dos columnas
    for (const sg of [-1, 1]) { const x0 = cx + sg * 15.5; ob15Elipse(B, x0, cy, 3.8, 17.5, ob15Mez(P.osc, '#05081c', 0.4));
      for (let j = 0; j < 7; j++) for (let i = 0; i < 2; i++) { const y = cy - 14.5 + j * 4.6 + i * 2.3, x = x0 - 1.4 + i * 2.8, n = (j * 2 + i + (sg > 0 ? 1 : 0)) % 5 === 2 || (j * 2 + i) % 7 === 4, T = n ? N : P, dy = Math.abs(y - cy) / 17.5; if (dy > 0.92) continue;
        ob15Elipse(B, x, y, 1.9, 1.9, ob15Esfera(T)); } } },

  // Z-Pinch Katana. La hoja curva de plasma con su lomo oscuro y su filo caliente, la guarda de cobre, el mango con su cinta y los aros del campo que la aprietan
  katana(B) { const BI = ob15Biblia(), fo = BI.fuerza.foton, HO = ob15Tonos(typeof KAT !== 'undefined' ? KAT.color(0.45) : [0.68, 0.35, 0.98]), KC = typeof KCOL !== 'undefined' ? KCOL : { mango: [0.14, 0.1, 0.2], cinta: [0.46, 0.34, 0.6], guarda: [0.26, 0.24, 0.33], cobre: [0.82, 0.5, 0.26], lomo: [0.12, 0.05, 0.26] };
    const CO = ob15Tonos(KC.cobre), GU = ob15Tonos(KC.guarda), CI = ob15Tonos(KC.cinta), MA = ob15Tonos(KC.mango), AR = ob15Tonos(typeof QB !== 'undefined' ? mezcla(mezcla(QB, KAT.color(0.45), 0.45), [1, 1, 1], 0.15) : [0.55, 0.62, 1]);
    ob15Base(B, fo); ob15Sombra(B, 30, 47, 16, 2.6);
    const gx = 19, gy = 35, tx = 50, ty = 6, L = Math.hypot(tx - gx, ty - gy), ux = (tx - gx) / L, uy = (ty - gy) / L, nx = uy, ny = -ux;      // n apunta al lomo, arriba a la izquierda
    const eje = (s) => { const cv = 0.11 * L * s * s; return [gx + ux * L * s - nx * cv * -1, gy + uy * L * s - ny * cv * -1]; };
    // los aros del campo, la mitad de atrás antes de la hoja
    const aros = [0.3, 0.5, 0.7], aro = (s) => { const c = eje(s), r = 4.4 - s * 1.3; ob15Trazo(B, c[0] - nx * r, c[1] - ny * r, c[0] + nx * r, c[1] + ny * r, 1.6, (x, y, q, t) => q < 0.3 || q > 0.7 ? AR.cla : AR.bri, { luz: 1 }); };
    // la hoja. Lomo oscuro, cuerpo de plasma, filo claro, punta que sube en curva
    for (let i = 0; i < 40; i++) { const s0 = i / 40, s1 = (i + 1) / 40, a = eje(s0), b = eje(s1), w = (3.7 - 1.3 * s0) * (s0 < 0.84 ? 1 : Math.max(0.15, (1 - s0) / 0.16));
      ob15Trazo(B, a[0], a[1], b[0], b[1], w * 2, (x, y, s, t) => t > 0.45 ? ob15Mez(HO.osc, KC.lomo, 0.5) : t > -0.2 ? HO.med : t > -0.7 ? HO.cla : HO.bri); }
    for (const s of aros) aro(s);
    // la guarda de canto, un disco de hierro con el aro de cobre
    for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.2832, cs = Math.cos(a), sn = Math.sin(a); for (let r = 0; r <= 7; r += 0.5) { const x = gx + nx * cs * r + ux * sn * r * 0.42, y = gy + ny * cs * r + uy * sn * r * 0.42; ob15Pon(B, x, y, r > 4.8 ? (cs > 0.2 ? CO.cla : cs < -0.4 ? CO.osc : CO.med) : (cs > 0.3 ? GU.cla : GU.med)); } }
    // el mango, con los rombos de la cinta, y el pomo de cobre
    const hx = gx - ux * 1.8, hy = gy - uy * 1.8, ex = gx - ux * 15, ey = gy - uy * 15;
    ob15Trazo(B, hx, hy, ex, ey, 5.6, (x, y, s, t) => { const d = (s * 5 + t * 0.9) % 1, e = (s * 5 - t * 0.9 + 10) % 1; return (d < 0.26 || e < 0.26) ? (t > 0.2 ? CI.med : CI.cla) : (t > 0.3 ? MA.osc : MA.med); });
    ob15Elipse(B, ex - ux * 1, ey - uy * 1, 3, 3, ob15Esfera(CO));
    // el filo brilla un poco más allá de la hoja
    for (let i = 4; i < 34; i += 2) { const p = eje(i / 40); ob15Pon(B, p[0] - nx * 4.8, p[1] - ny * 4.8, HO.cla, 0.35, 1); } },

  // Momentum Gauntlets. Un guantelete de placas con las juntas de luz del Gluon, que acaba de pasar su momento a una bola que sale disparada
  punos(B) { const BI = ob15Biblia(), gl = BI.fuerza.gluon, GL = ob15Tonos(gl), AC = ob15Tonos(ob15Mez(ob15Mez(BI.carga.neu.luz, BI.carga.neu.osc, 0.3), gl, 0.2)), BO = ob15Tonos(BI.carga.neu.luz);
    ob15Base(B, gl); ob15Sombra(B, 25, 47, 18, 3.2);
    // la manga del guantelete, acampanada, con su banda de luz del Gluon
    ob15Poli(B, [[2, 18], [12, 15], [14, 43], [3, 43]], (x, y) => ob15Tono(AC, (24 - y) / 22 * 0.7 + (x < 6 ? -0.3 : 0.15), x, y));
    ob15Trazo(B, 9.5, 17, 10.5, 42.5, 2, GL.cla);
    // el dorso, redondo
    ob15Elipse(B, 23, 29, 11.5, 13, ob15Esfera(AC));
    // los cuatro dedos cerrados por delante, cada uno con su junta oscura y el clavo de luz del nudillo
    for (let i = 0; i < 4; i++) { const y = 19.5 + i * 5.9, x = 33.5 - Math.abs(i - 1.4) * 0.8; ob15Elipse(B, x, y, 7, 3.7, (xx, yy, u, v, nz) => v > 0.62 ? AC.osc : ob15Tono(AC, u * OB15.luz[0] + v * OB15.luz[1] + nz * OB15.luz[2], xx, yy)); ob15Pon(B, x + 4, y - 1, GL.bri); ob15Pon(B, x + 3, y - 1, GL.cla); }
    // el pulgar, que cruza por delante de los dedos de abajo
    ob15Trazo(B, 18, 38, 32, 34, 5.8, (x, y, s, t) => t > 0.55 ? AC.osc : ob15Tono(AC, -t * 0.6 + 0.4, x, y));
    // la bola que sale con el momento. Estela, choque y la flecha p
    const bx = 50, by = 27; for (let k = 0; k < 3; k++) ob15Trazo(B, 43, 23 + k * 4, 46, 23 + k * 4, 1.1, GL.cla, { a: 0.85, luz: 1 });
    ob15Elipse(B, bx, by, 5, 5, ob15Esfera(BO));
    ob15Trazo(B, 42, 13, 51, 13, 2.2, GL.med); ob15Poli(B, [[50, 9.5], [54.5, 13], [50, 16.5]], GL.med);
    ob15Elipse(B, 42.5, 27, 1.6, 6.5, GL.bri, { a: 0.5, luz: 1 }); },
};

// ---------- el lienzo de cada icono y su pintura ----------
function ob15Lienzo(id) {
  if (OB15.lz[id]) return OB15.lz[id]; if (typeof document === 'undefined' || !OB15_DIBUJO[id]) return null;
  const B = ob15Buf(); OB15_DIBUJO[id](B); ob15Contorno(B, ob15Tonos(ob15Biblia().carga.neu.osc).tin);
  const c = document.createElement('canvas'); c.width = c.height = OB15.L; const q = c.getContext('2d'), img = q.createImageData(OB15.L, OB15.L);
  for (let i = 0; i < B.c.length; i++) { const v = B.c[i]; if (!v) continue; img.data.set(v, i * 4); }
  q.putImageData(img, 0, 0); return (OB15.lz[id] = c); }
// Pinta el icono centrado en (x, y) con s de lado. De 52 arriba sin suavizado. Por debajo se reduce una vez con buena calidad y se vuelve a
// dejar opaco, como los objetos del HUD, para que a 34 o a 24 píxeles el contorno no se pierda a trozos.
function ob15Icono(ctx, id, x, y, s) { const c = ob15Lienzo(id); if (!c) return false; s = Math.max(8, Math.round(s));
  let img = c, w = s; if (s < 52) { const k = id + ':' + s; img = OB15.peq[k];
    if (!img) { img = document.createElement('canvas'); img.width = img.height = s; const q = img.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, s, s);
      try { const d = q.getImageData(0, 0, s, s), a = d.data; for (let i = 0; i < s * s; i++) { const al = a[i * 4 + 3]; if (al > 100) { for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.min(255, a[i * 4 + j] * 255 / al); a[i * 4 + 3] = 255; } else a[i * 4 + 3] = 0; } q.putImageData(d, 0, 0); } catch (e) { }
      OB15.peq[k] = img; } }
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(img, 0, 0, img.width, img.height, Math.round(x - w / 2), Math.round(y - w / 2), w, w); ctx.restore(); return true; }
// Para armas_melee.js. Pinta el dibujo de 56 en el lienzo de 56 de DIBUJOMA
function ob15Pieza(q, id) { const c = ob15Lienzo(id); if (!c) return false; q.imageSmoothingEnabled = false; q.drawImage(c, 0, 0); return true; }
if (typeof window !== 'undefined') window.__ob15 = { lienzo: ob15Lienzo, icono: ob15Icono, ids: Object.keys(OB15_DIBUJO), borra() { OB15.lz = {}; OB15.peq = {}; } };

// ---------- Beam Discharge en la sala ----------
// En el LHC diez imanes de dilución barren el haz en bucles sobre la cara del bloque de carbono, para que ningún punto se funda.
// Aquí la pared de haz avanza como siempre y el punto del haz deja en el suelo una cadena de bucles al rojo que se enfría.
// Solo se ve. El daño, el alcance y la velocidad de la Descarga no cambian (juego.js).
const OB15D = { paso: 1.9, b: 1.15, cada: 0.11, vida: 3.2, max: 340 };
function ob15Descarga(t, dtR) {
  if (typeof G === 'undefined' || !G || typeof PIN === 'undefined') return; let S = G.ob15d; if (!S || S.g !== G) S = G.ob15d = { g: G, pts: [], D: null, s: 0 };
  const D = G.descarga; if (D && D !== S.D) { S.D = D; S.s = 0; S.o = [D.ox, D.oy, D.fx, D.fy]; S.pts = []; S.dicho = false;
    S.smax = 0; while (S.smax < 80 && corta(D.ox + D.fx * S.smax, D.oy + D.fy * S.smax, -D.fy, D.fx)) S.smax += 0.25; }      // hasta dónde llega la pared, como en juego.js
  // la cadena sale de la hora y no de los cuadros pintados, así es la misma con 60 cuadros por segundo o con uno
  if (S.D && t >= S.D.on) { const [ox, oy, fx, fy] = S.o, V = typeof V_DESCARGA === 'number' ? V_DESCARGA : 20, sAhora = Math.min(S.smax, (t - S.D.on) * V);
    while (S.s + OB15D.cada <= sAhora && S.pts.length < OB15D.max) { S.s += OB15D.cada; const u = S.s / OB15D.paso * 6.2832, al = S.s - OB15D.b * Math.sin(u), la = -OB15D.b * Math.cos(u) * 0.9;
      S.pts.push({ x: ox + fx * al - fy * la, y: oy + fy * al + fx * la, t: S.D.on + S.s / V }); } }
  const P = S.pts; if (!P.length) return; if (t - P[P.length - 1].t > OB15D.vida) { S.pts = []; return; }
  const AMB = [1, 0.72, 0.25], ROJO = [0.62, 0.12, 0.04], BL = [1, 0.97, 0.85];
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], age = t - b.t; if (age > OB15D.vida || age < 0) continue; const k = 1 - age / OB15D.vida, A = u11S(a.x, a.y, 0.02), Bp = u11S(b.x, b.y, 0.02);
    const col = age < 0.3 ? mezcla(BL, AMB, age / 0.3) : mezcla(AMB, ROJO, Math.min(1, (age - 0.3) / 1.4));
    PIN.linea(A[0], A[1], Bp[0], Bp[1], 9, col, 0.16 * k, 1.2); PIN.linea(A[0], A[1], Bp[0], Bp[1], 3.2, col, Math.min(1, 1.25 * Math.pow(k, 0.6)), age < 0.4 ? 1.6 : 1.1); }
  // el punto del haz en la cabeza de la cadena, mientras la Descarga sigue
  if (D && D === S.D && t >= D.on) { const q = P[P.length - 1], s = u11S(q.x, q.y, 0.05); PIN.mancha(s[0], s[1], 22, 16, AMB, 0.9, 1.6); PIN.mancha(s[0], s[1], 8, 7, BL, 1, 1.4); if (typeof foco === 'function') foco(s[0] + CX, s[1] + CY, 34, AMB, 1.4, 0.6);
    if (!S.dicho && D.s > 4) { S.dicho = true; texto(q.x, q.y + 2.2, 'beam spread over the block', AMB); } }
}
