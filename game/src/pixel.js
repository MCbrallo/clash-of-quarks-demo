// Píxel. El fondo del menú y la sala son pixel art, así que las cajas, los botones y el logo también.
// Todo cae en una rejilla de PXU unidades del lienzo. Las esquinas van en escalera, los bordes son de un píxel y el relleno es de paleta corta.
// kpoli y kcaja del kit pasan por aquí, así que cada pantalla que usa el kit habla ya el mismo idioma.
'use strict';
let PXU = 2;                                    // un píxel del arte en unidades del lienzo. El del fondo del menú mide entre 1,6 y 1,9
const P_TINTA = '#050818';
const psn = (v, P) => Math.round(v / (P || PXU)) * (P || PXU);
// Las filas de una caja de esquinas cortadas, ya en la rejilla. Cada fila es [y, izquierda, derecha, alto].
// Como kpoli. sk inclina los lados como las letras del logo y c corta la esquina de arriba a la izquierda y la de abajo a la derecha.
// Las otras dos esquinas pierden un píxel, que es lo que hace que una caja de píxeles no parezca un rectángulo.
function pfilas(x, y, w, h, c, sk, P) {
  P = P || PXU; c = Math.min(c === undefined ? 6 : c, h / 2, w / 2); sk = h < 18 ? 0 : sk || 0;      /* lo pequeño no se inclina, que en escalera parece roto */
  const x0 = psn(x, P), y0 = psn(y, P), x1 = Math.max(x0 + P, psn(x + w, P)), y1 = Math.max(y0 + P, psn(y + h, P)), n = Math.round((y1 - y0) / P), out = [];
  for (let j = 0; j < n; j++) {
    const s = sk * (1 - 2 * (j + 0.5) / n), ya = (j + 0.5) * P, yb = (n - j - 0.5) * P; let L = x0 + s, R = x1 + s;
    if (ya < c) L += c - ya; if (yb < c) R -= c - yb;
    if (c >= P && n > 2) { if (j === 0) R -= P; if (j === n - 1) L += P; }
    L = psn(L, P); R = psn(R, P); if (R <= L) R = L + P;
    const u = out[out.length - 1]; if (u && u[1] === L && u[2] === R) u[3] += P; else out.push([y0 + j * P, L, R, P]);
  }
  return out;
}
// El camino de esas filas, para rellenar, recortar o trazar igual que con kpoli.
function ppoli(x, y, w, h, c, sk, P) {
  const ctx = UI_CTX, f = pfilas(x, y, w, h, c, sk, P); ctx.beginPath(); if (!f.length) return;
  ctx.moveTo(f[0][1], f[0][0]); for (const r of f) { ctx.lineTo(r[1], r[0]); ctx.lineTo(r[1], r[0] + r[3]); }
  for (let i = f.length - 1; i >= 0; i--) { const r = f[i]; ctx.lineTo(r[2], r[0] + r[3]); ctx.lineTo(r[2], r[0]); }
  ctx.closePath();
}
// Rellena las filas con rectángulos, sin camino. Para lo que se pinta cada fotograma en la partida.
function pllena(f, col, dx, dy) { const ctx = UI_CTX; ctx.fillStyle = col; dx = dx || 0; dy = dy || 0; for (const r of f) ctx.fillRect(r[1] + dx, r[0] + dy, r[2] - r[1], r[3]); }
// Una fila de tablero de ajedrez entre dos colores. Es el tramado del pixel art, la única manera de degradar sin salir de la paleta.
function ptrama(x, y, w, col, P) { const ctx = UI_CTX; P = P || PXU; ctx.fillStyle = col; for (let i = 0; i * P < w; i += 2) ctx.fillRect(x + i * P, y, Math.min(P, w - i * P), P); }
// La caja de píxeles. Sombra dura, borde de tinta de un píxel, filo de color de un píxel, relleno en dos tonos con una fila tramada,
// luz de un píxel arriba y sombra de un píxel abajo. o como en kcaja: col, c, sk, arriba, abajo, relleno, sombra, P.
function pcaja(x, y, w, h, o) {
  o = o || {}; const ctx = UI_CTX, P = o.P || PXU, col = K[o.col || 'azul'] || o.col, c = o.c === undefined ? 8 : o.c, sk = o.sk || 0, b = o.borde || P;
  if (o.sombra !== false) pllena(pfilas(x, y, w, h, c, sk, P), 'rgba(2,4,14,0.6)', P, P * 2);
  pllena(pfilas(x - b, y - b, w + 2 * b, h + 2 * b, c + b / 2, sk, P), o.tinta || K.borde);
  pllena(pfilas(x, y, w, h, c, sk, P), col);
  const f = pfilas(x + P, y + P, w - 2 * P, h - 2 * P, Math.max(0, c - P / 2), sk, P); if (!f.length) return;
  if (o.relleno) pllena(f, o.relleno);
  else {
    const arriba = o.arriba || K.panel, abajo = o.abajo || K.panel2, fy0 = f[0][0], fy1 = f[f.length - 1][0] + f[f.length - 1][3], corte = psn(fy0 + Math.min((fy1 - fy0) * 0.5, 14), P);
    for (const r of f) { for (let yy = r[0]; yy < r[0] + r[3]; yy += P) { ctx.fillStyle = yy < corte ? arriba : abajo; ctx.fillRect(r[1], yy, r[2] - r[1], P); if (yy === corte && r[2] - r[1] > 4 * P) { ptrama(r[1] + ((yy / P) % 2 ? P : 0), yy, r[2] - r[1] - P, arriba, P); } } }
  }
  if (o.bisel !== false && f.length) { const a = f[0], z = f[f.length - 1]; ctx.fillStyle = o.luz || 'rgba(255,255,255,0.2)'; ctx.fillRect(a[1], a[0], a[2] - a[1], P); ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(z[1], z[0] + z[3] - P, z[2] - z[1], P); }
}
// Medida vertical de una letra con la línea base arriba. Sirve para centrar de verdad una palabra en un botón, que cada fuente cae a su altura.
const P_MIDE = {};
function pmide(px, fu) { const k = px + fu; if (P_MIDE[k]) return P_MIDE[k]; const ctx = UI_CTX; ctx.save(); ctx.font = px + 'px ' + fu + ', sans-serif'; ctx.textBaseline = 'top'; const m = ctx.measureText('HÁgy0'), n = ctx.measureText('H'); ctx.restore();
  return (P_MIDE[k] = { arriba: -n.actualBoundingBoxAscent, abajo: n.actualBoundingBoxDescent }); }
// La y con la que una palabra en mayúsculas queda centrada en cy.
function pcentro(cy, px, fu) { const m = pmide(px, fu); return Math.round(cy - (m.arriba + m.abajo) / 2); }
// Letra de píxel con contorno duro. Jersey es una fuente de píxel y a múltiplos de 10 cae en la misma rejilla que las cajas.
// El contorno es un trazo con esquinas en inglete, que no redondea, y se mide como un solo texto.
function ptx(s, x, y, tam, col, al, o) {
  o = o || {}; s = trK(s); const ctx = UI_CTX, px = tamMin(tam), fu = o.fu || 'Jersey';      /* pasa por la puerta de los idiomas */ ctx.font = px + 'px ' + fu + ', sans-serif'; ctx.textAlign = al || 'left';
  if (o.filo !== false) { ctx.lineJoin = 'miter'; ctx.miterLimit = 2; ctx.strokeStyle = o.filo || P_TINTA; ctx.lineWidth = o.grueso || Math.max(2, Math.round(px / 7)); ctx.strokeText(s, x, y); }
  ctx.fillStyle = col || K.hielo; ctx.fillText(s, x, y); return ctx.measureText(s).width;
}
function pancho(s, tam, fu) { return kancho(s, tam, fu || 'Jersey'); }
// Flecha de píxel que señala el botón elegido.
function pflecha(x, y, col, P) { const ctx = UI_CTX; P = P || PXU; ctx.fillStyle = P_TINTA; ctx.fillRect(x - P, y - 4 * P, 2 * P, 9 * P); ctx.fillRect(x + P, y - 3 * P, P, 7 * P); ctx.fillRect(x + 2 * P, y - 2 * P, P, 5 * P); ctx.fillRect(x + 3 * P, y - P, P, 3 * P);
  ctx.fillStyle = col; for (let i = 0; i < 4; i++) ctx.fillRect(x + i * P - P, y - (3 - i) * P, P, (7 - 2 * i) * P); }

// ===== el logo en píxeles =====
// El rótulo oficial es vectorial. Se pinta una vez a la resolución del arte, cada píxel se lleva al color más cercano de la paleta del logo,
// se le pone un contorno de tinta de un píxel y una sombra dura, y luego se escala sin suavizar a PXU unidades por píxel.
const P_LOGO_PAL = ['#00124e', '#00239c', '#0036a9', '#016fcd', '#01bafd', '#71dafe', '#e1fafe', '#60010a', '#c00214', '#e2061b', '#f04f1e', '#fe9721', '#fdc980', '#fdf1b2', '#fcfbde'].map(h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]);
const P_LOGOS = {};
function plogoLienzo(img, aw, ah) {
  const k = aw + 'x' + ah + (img && img.src ? img.src.length : 0); if (P_LOGOS[k]) return P_LOGOS[k]; const m = 3, W = aw + 2 * m, H = ah + 2 * m;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(img, m, m, aw, ah);
  const luz = document.createElement('canvas'); luz.width = W; luz.height = H;
  try {
    const d = q.getImageData(0, 0, W, H), a = d.data, lleno = new Uint8Array(W * H);
    for (let i = 0; i < W * H; i++) { const o = i * 4; if (a[o + 3] < 120) { a[o + 3] = 0; continue; } let best = 0, bd = 1e9; const r = a[o] * 255 / a[o + 3], g = a[o + 1] * 255 / a[o + 3], b = a[o + 2] * 255 / a[o + 3];
      for (let p = 0; p < P_LOGO_PAL.length; p++) { const C = P_LOGO_PAL[p], dd = (r - C[0]) ** 2 + (g - C[1]) ** 2 * 1.3 + (b - C[2]) ** 2; if (dd < bd) { bd = dd; best = p; } }
      const C = P_LOGO_PAL[best]; a[o] = C[0]; a[o + 1] = C[1]; a[o + 2] = C[2]; a[o + 3] = 255; lleno[i] = 1; }
    const fin = new ImageData(W, H), f = fin.data, L = new ImageData(W, H), l = L.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, o = i * 4;
      if (lleno[i]) { f[o] = a[o]; f[o + 1] = a[o + 1]; f[o + 2] = a[o + 2]; f[o + 3] = 255; l[o] = l[o + 1] = l[o + 2] = 255; l[o + 3] = 255; continue; }
      let borde = false; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < W && yy < H && lleno[yy * W + xx]) { borde = true; break; } }
      if (borde) { f[o] = 5; f[o + 1] = 8; f[o + 2] = 24; f[o + 3] = 255; }
      else { const xs = x - 1, ys = y - 2; if (xs >= 0 && ys >= 0 && lleno[ys * W + xs]) { f[o] = 2; f[o + 1] = 4; f[o + 2] = 14; f[o + 3] = 150; } } }
    q.putImageData(fin, 0, 0); luz.getContext('2d').putImageData(L, 0, 0);
  } catch (e) { }                              // si el navegador no deja leer la imagen se queda la versión a baja resolución, que ya sale en píxeles
  return (P_LOGOS[k] = { c, luz, m });
}
// Pinta el logo en (x, y) con ancho w. Cada pocos segundos le cruza un brillo en diagonal, en escalones de píxel.
function plogo(img, x, y, w, h, t) {
  if (!img) return; const ctx = UI_CTX, P = PXU, aw = Math.round(w / P), ah = Math.round(h / P), L = plogoLienzo(img, aw, ah), X = psn(x) - L.m * P, Y = psn(y) - L.m * P, W = L.c.width * P, H = L.c.height * P;
  ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(L.c, X, Y, W, H);
  const u = ((t || 0) % 6) / 1.2; if (u < 1) { const bx = X + (u * 1.4 - 0.2) * W; ctx.beginPath(); for (let j = 0; j * P < H; j++) { const xx = psn(bx - j * P * 0.6); ctx.rect(xx, Y + j * P, 7 * P, P); } ctx.clip(); ctx.globalAlpha = 0.55; ctx.drawImage(L.luz, X, Y, W, H); }
  ctx.restore();
}
// La chapa de ARENA bajo el logo, a la derecha, como un sello del mismo naranja que JUGAR.
// El rótulo dice ARENA DEMO, con la misma letra y la misma caja de antes
function umenuArena(xr, y, cx) { const s = typeof demoActiva !== 'function' || demoActiva() ? 'ARENA DEMO' : 'ARENA', w = Math.round(pancho(s, 20) + 26), x = psn(cx !== undefined ? cx - w / 2 : xr - w - 10);      /* con cx va centrada en ese eje (menú del 18 nov) */ pcaja(x, psn(y), w, 22, { col: 'naranja', c: 6, sk: 3, arriba: '#ff8a1a', abajo: '#d83a18' }); ptx(s, x + w / 2, pcentro(psn(y) + 11, 20, 'Jersey'), 20, K.crema, 'center', { filo: '#7a1408', grueso: 3 }); }
// Rótulo de cada pantalla en píxeles. Las mismas tres capas del logo, tinta, color oscuro y color claro, pero con esquinas en inglete y sin inclinar,
// que la letra de píxel inclinada deja de ser de píxel. Ocupa lo mismo de alto que el de Goldman y algo menos de ancho.
function prot(s, x, y, tam, al, c1, c2, c3) {
  s = trK(s); const ctx = UI_CTX, px = Math.round(tam * 1.3), w = pancho(s, px), ox = al === 'center' ? -w / 2 : al === 'right' ? -w : 0, yy = Math.round(y + tam * 0.5 - (pmide(px, 'Jersey').arriba + pmide(px, 'Jersey').abajo) / 2), xx = Math.round(x + ox);
  ctx.save(); ctx.font = px + 'px Jersey, sans-serif'; ctx.textAlign = 'left'; ctx.lineJoin = 'miter'; ctx.miterLimit = 2;
  const g = PXU; ctx.strokeStyle = K.borde; ctx.lineWidth = g * 3; ctx.strokeText(s, xx + PXU, yy + PXU); ctx.strokeText(s, xx, yy);
  ctx.strokeStyle = c1; ctx.lineWidth = g * 2; ctx.strokeText(s, xx, yy); ctx.strokeStyle = c2; ctx.lineWidth = g; ctx.strokeText(s, xx, yy);
  ctx.fillStyle = c3; ctx.fillText(s, xx, yy); ctx.restore(); return w;
}
// Una joya de píxel que late, para decir que hay algo nuevo.
function pjoya(x, y, col, t) { const ctx = UI_CTX, P = PXU, cx = psn(x), cy = psn(y), on = Math.floor((t || 0) * 2.5) % 2;
  ctx.fillStyle = P_TINTA; ctx.fillRect(cx - 2 * P, cy - P, 5 * P, 3 * P); ctx.fillRect(cx - P, cy - 2 * P, 3 * P, 5 * P);
  ctx.fillStyle = col; ctx.fillRect(cx - P, cy, 3 * P, P); ctx.fillRect(cx, cy - P, P, 3 * P); if (on) { ctx.fillStyle = '#ffffff'; ctx.fillRect(cx, cy - P, P, P); } }
