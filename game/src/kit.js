// El material de los menús, sacado del logo oficial: esquinas cortadas, trazos gordos en capas, letra inclinada,
// azul a un lado y rojo al otro sobre marino. Todo es vectorial y se pinta a la resolución de la pantalla.
'use strict';
let LOGO_IMG = null, SIMBOLO_IMG = null, GIRA_IMG = null;
const K = {
  marino: '#050818', fondo: '#0a1238', panel: '#111a48', panel2: '#0b1232', borde: '#00124e',
  azul: '#19b4ff', azul2: '#0a62e6', azul3: '#06348f', hielo: '#e0fbff',
  rojo: '#ff3a2a', rojo2: '#c8101e', naranja: '#ff9a1f', crema: '#fffbe0',
  gris: '#9aa6d6', tenue: '#5a66a0', apagado: '#2a3470', amarillo: '#ffd23a', verde: '#52e08a', violeta: '#b68cff',
};
const K_FZ = ['#ffc45a', '#7fe39a', '#c79bff'];
// Un solo sistema de márgenes para todos los paneles, en unidades del lienzo (640 o unos 780 de ancho por 360 de alto).
// pad es el aire entre el filo de una caja y lo que lleva dentro, el mismo a los cuatro lados. gap separa bloques dentro de una caja. sep separa cajas.
// eti es lo que asoma por arriba una etiqueta montada en el canto (ketiqueta mide 20 y va 10 fuera). Las cajas miden lo que lleva su contenido más dos pad.
const KM = { pad: 12, gap: 8, sep: 10, eti: 10, chico: 8 };
// El alto de un bloque de n líneas de texto de cuerpo, sin el aire de debajo de la última. lh es la distancia entre líneas.
const kaltoTxt = (n, lh, tam) => n > 0 ? (n - 1) * lh + (tam || 13) + 2 : 0;
// Rectángulo de esquinas cortadas. sk inclina los lados, como las letras del logo.

function kpoli(x, y, w, h, c, sk) {
  if (typeof ppoli === 'function' && PXU > 0) return ppoli(x, y, w, h, c, sk);
  const ctx = UI_CTX; c = Math.min(c === undefined ? 6 : c, h / 2, w / 2); sk = sk || 0; ctx.beginPath();
  ctx.moveTo(x + c + sk, y); ctx.lineTo(x + w + sk, y); ctx.lineTo(x + w + sk * (1 - 2 * (h - c) / h), y + h - c); ctx.lineTo(x + w - c - sk, y + h); ctx.lineTo(x - sk, y + h); ctx.lineTo(x - sk * (1 - 2 * (h - c) / h) + 0, y + c); ctx.closePath();
}
// Caja del kit: sombra dura, borde marino, filo de color y relleno en degradado.
function kcaja(x, y, w, h, o) {
  if (typeof pcaja === 'function' && PXU > 0) return pcaja(x, y, w, h, o);      /* la caja de píxeles de pixel.js */
  o = o || {}; const ctx = UI_CTX, col = K[o.col || 'azul'] || o.col, c = o.c === undefined ? 8 : o.c, sk = o.sk || 0;
  if (o.sombra !== false) { kpoli(x + 3, y + 4, w, h, c, sk); ctx.fillStyle = 'rgba(2,4,14,0.55)'; ctx.fill(); }
  kpoli(x - 2, y - 2, w + 4, h + 4, c + 1, sk); ctx.fillStyle = K.borde; ctx.fill();
  kpoli(x, y, w, h, c, sk); ctx.fillStyle = col; ctx.fill();
  kpoli(x + 2, y + 2, w - 4, h - 4, Math.max(0, c - 1), sk);
  if (o.relleno) ctx.fillStyle = o.relleno; else { const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, o.arriba || K.panel); g.addColorStop(1, o.abajo || K.panel2); ctx.fillStyle = g; }
  ctx.fill();
  if (o.brillo !== false) { ctx.save(); kpoli(x + 2, y + 2, w - 4, h - 4, Math.max(0, c - 1), sk); ctx.clip(); ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x - 10, y + 2, w + 20, Math.min(10, h * 0.35)); ctx.restore(); }
}
// Letra. Cuatro estilos con nombre para marcador y menús. px es el tamaño en px CSS a escala 1, la del móvil en horizontal,
// que es también su tamaño en unidades del lienzo. En una pantalla mayor el lienzo entero crece por igual.
// rótulo para el título de cada pantalla, título para nombres y botones, cuerpo para leer y dato para etiquetas y cifras.
const KE = { rotulo: { px: 24, fu: 'Goldman' }, titulo: { px: 16, fu: 'Goldman' }, cuerpo: { px: 13, fu: 'ChakraB' }, dato: { px: 13, fu: 'Goldman' } };
const ke = (n, px) => ({ px: px || KE[n].px, fu: KE[n].fu });      // el mismo estilo a otro tamaño, solo hacia arriba. Para la cifra grande del final
let UI_MIN13 = true, UI_TACTIL = false;
const tamMin = (tam) => Math.max(tam || 13, Math.ceil(13 / (window.ESC_CSS || 1)));      // ninguna letra baja de 13 px CSS, ni en partida ni en los menús
// El lado mínimo de lo que se toca. 44 px CSS con dedos. Con ratón basta menos y la pantalla respira.
const ktoque = () => UI_TACTIL ? Math.max(44, Math.ceil(44 / (window.ESC_CSS || 1))) : 36;
function kfu(tam, fu) { if (tam && typeof tam === 'object') { fu = fu || tam.fu; tam = tam.px; } return tamMin(tam) + 'px ' + (fu || 'Chakra') + ', sans-serif'; }
// Todo texto pasa por tr() de idiomas.js antes de medirse o pintarse. En español sale tal cual.
let K_CRUDO = false;      /* lo que escribe quien juega, como su nombre en el carnet, se pinta sin pasar por la puerta */
const trK = (s) => typeof tr === 'function' && !K_CRUDO ? tr(s) : s;
function ktx(s, x, y, tam, col, al, fu) { const ctx = UI_CTX; s = trK(s); ctx.font = kfu(tam, fu); ctx.textAlign = al || 'left'; ctx.fillStyle = col || K.hielo; ctx.fillText(s, x, y); return ctx.measureText(s).width; }
function kancho(s, tam, fu) { const ctx = UI_CTX; s = trK(s); ctx.font = kfu(tam, fu); return ctx.measureText(s).width; }
function klineas(s, w, tam, fu) {
  const pal = String(trK(s)).split(' '), out = [], ctx = UI_CTX; let l = ''; ctx.font = kfu(tam, fu);      /* se corta el texto ya traducido y se mide sin volver a la puerta */
  for (const p of pal) { const q = l ? l + ' ' + p : p; if (ctx.measureText(q).width > w && l) { out.push(l); l = p; } else l = q; }
  if (l) out.push(l); return typeof trLineas === 'function' ? trLineas(out) : out;
}
function kparrafo(s, x, y, w, tam, col, alto, max, fu) {
  const ls = klineas(s, w, tam, fu); let n = 0;
  for (const l of ls) { if (max && n >= max) break; ktx(l, x, y + n * alto, tam, col, 'left', fu); n++; }
  return y + n * alto;
}
// Rótulo al estilo del logo: inclinado, con tres trazos en capas y relleno claro. col: 'azul' o 'rojo'.
function krot(s, x, y, tam, o) {
  o = o || {}; s = trK(s); const ctx = UI_CTX, rojo = o.col === 'rojo', c1 = rojo ? K.rojo2 : K.azul2, c2 = rojo ? K.naranja : K.azul, c3 = rojo ? K.crema : K.hielo; tam = tamMin(tam && typeof tam === 'object' ? tam.px : tam || KE.rotulo.px);
  if (typeof prot === 'function') return prot(s, x, y, tam, o.al, c1, c2, c3);      /* el rótulo en letra de píxel, con los mismos colores del logo */
  ctx.save(); ctx.font = kfu(tam, 'Goldman'); const w = ctx.measureText(s).width, ox = o.al === 'center' ? -w / 2 : o.al === 'right' ? -w : 0;
  ctx.translate(x + ox + tam * 0.16, y); ctx.transform(1, 0, -0.16, 1, 0, 0); ctx.textAlign = 'left'; ctx.lineJoin = 'miter'; ctx.miterLimit = 3;
  ctx.strokeStyle = K.borde; ctx.lineWidth = tam * 0.42; ctx.strokeText(s, -tam * 0.06, tam * 0.1); ctx.strokeText(s, 0, 0);
  ctx.strokeStyle = c1; ctx.lineWidth = tam * 0.27; ctx.strokeText(s, 0, 0); ctx.strokeStyle = c2; ctx.lineWidth = tam * 0.12; ctx.strokeText(s, 0, 0);
  ctx.fillStyle = c3; ctx.fillText(s, 0, 0); ctx.restore(); return w;
}
// Etiqueta inclinada de color lleno: para nombrar quién habla o qué es una caja. Letra dato, 20 de alto.
function ketiqueta(s, x, y, col, al) {
  const ctx = UI_CTX, c = K[col || 'naranja'] || col;
  if (typeof pcaja === 'function') { const w = Math.round(pancho(s, 20) + 20), ox = al === 'center' ? -w / 2 : al === 'right' ? -w : 0; pcaja(x + ox, y, w, 20, { col: c, relleno: c, c: 4, sk: 3, sombra: false });      /* en píxeles y con la letra de píxel */
    ptx(s, x + ox + w / 2, pcentro(y + 10, 20, 'Jersey'), 20, K.borde, 'center', { filo: false }); return w; }
  const w = kancho(s, KE.dato) + 20, ox = al === 'center' ? -w / 2 : al === 'right' ? -w : 0;
  kpoli(x + ox - 1, y - 1, w + 2, 22, 4, 3); ctx.fillStyle = K.borde; ctx.fill(); kpoli(x + ox, y, w, 20, 4, 3); ctx.fillStyle = c; ctx.fill();
  ktx(s, x + ox + w / 2, y + 3, KE.dato, K.borde, 'center'); return w;
}
// Entrada de cada pantalla. UI_ED es el tiempo desde que entró. Cada botón entra 35 ms después del anterior y tarda 200 ms.
let UI_ED = 9, UI_NB = 0;
function kentra(retraso) { const u = clamp((UI_ED - (retraso || 0)) / 0.2, 0, 1); return 1 - Math.pow(1 - u, 3); }
// Zona de toque. Nunca menor que ktoque() de lado: si el dibujo es más pequeño, la zona crece alrededor.
function kzona(id, x, y, w, h, accion) { const m = ktoque(); if (w < m) { x -= (m - w) / 2; w = m; } if (h < m) { y -= (m - h) / 2; h = m; } uzona(id, x, y, w, h, accion); }
// Botón. primario va lleno de naranja. El elegido se enciende y se adelanta. apagado no se puede usar ahora. Apunta su zona, que es el propio botón.
function kboton(id, x, y, w, h, texto, ui, o) {
  o = o || {}; const ctx = UI_CTX, pul = ui.pulsado && ui.pulsado.id === id, foco = !o.apagado && (o.sel || ui.foco === id && (!ui.dedos || pul)), tam = tamMin(o.tam || 15), av = foco ? 4 : 0, sk = o.sk === undefined ? 4 : o.sk, en = o.fijo ? 1 : kentra(Math.min(UI_NB++, 9) * 0.035);
  if (en < 1) { ctx.save(); ctx.globalAlpha *= en; ctx.translate(-(1 - en) * 22, 0); }
  if (pul) { ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(0.94, 0.94); ctx.translate(-x - w / 2, -y - h / 2); }      // pulsado: baja mientras el dedo o el ratón siguen encima y actúa al soltar
  const lleno = o.primario || foco, c1 = o.primario ? K.naranja : foco ? K.azul : (o.fantasma || o.apagado ? K.apagado : K.azul3);
  kcaja(x + av, y, w, h, { col: c1, c: Math.min(8, h / 3), sk, arriba: o.primario ? (foco ? '#ffb347' : '#ff8a1a') : foco ? '#1c7cf0' : K.panel, abajo: o.primario ? (foco ? '#f0502a' : '#d83a18') : foco ? '#0a4ec8' : K.panel2 });
  if (foco && !ui.dedos && ui.teclado) { if (typeof pflecha === 'function') pflecha(Math.max(6, Math.round(x - 12 + Math.round(Math.sin(ui.t * 7)) * 2)), Math.round(y + h / 2), o.primario ? K.crema : K.hielo); else { ctx.fillStyle = o.primario ? K.crema : K.hielo; ctx.beginPath(); const tx = x - 9 + Math.sin(ui.t * 7) * 2, ty = y + h / 2; ctx.moveTo(tx, ty - 5); ctx.lineTo(tx + 7, ty); ctx.lineTo(tx, ty + 5); ctx.fill(); } }
  const col = lleno ? (o.primario ? K.crema : '#ffffff') : (o.apagado ? K.tenue : o.fantasma ? K.gris : K.hielo), tx = o.izq ? x + av + 16 : x + av + w / 2;
  if (typeof ptx === 'function') { const jt = Math.round(tam * 1.34); ptx(texto, tx, pcentro(y + h / 2, tamMin(jt), 'Jersey'), jt, col, o.izq ? 'left' : 'center', { filo: o.primario ? '#7a1408' : P_TINTA, grueso: o.primario ? Math.max(3, Math.round(jt / 6)) : undefined }); }      /* la letra de píxel de los botones */
  else { const ty = y + Math.round((h - tam) / 2); if (o.primario) { ctx.save(); ctx.font = kfu(tam, 'Goldman'); ctx.textAlign = o.izq ? 'left' : 'center'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#7a1408'; ctx.lineWidth = tam * 0.22; ctx.strokeText(texto, tx, ty); ctx.restore(); }
    ktx(texto, tx, ty, tam, col, o.izq ? 'left' : 'center', 'Goldman'); }
  if (o.der) ktx(o.der, x + av + w - 12, y + Math.round((h - 13) / 2), KE.cuerpo, lleno ? '#ffffff' : K.gris, 'right');
  if (pul) { kpoli(x, y, w, h, Math.min(8, h / 3), sk); ctx.fillStyle = 'rgba(2,4,14,0.35)'; ctx.fill(); ctx.restore(); }
  if (en < 1) ctx.restore();
  kzona(id, x, y, w, h, o.accion || id);
}
// Puntos de medida: n de tot encendidos.
function kpips(x, y, n, tot, col, w, h) {
  const ctx = UI_CTX; w = w || 9; h = h || 8;
  for (let i = 0; i < tot; i++) { kpoli(x + i * (w + 3), y, w, h, 2, 2); ctx.fillStyle = i < n ? col : K.apagado; ctx.fill(); }
  return tot * (w + 3);
}
// Fondo de los menús: marino, con el azul entrando por un lado y el rojo por el otro, como los dos haces.
function kfondo(ui, tipo) {
  const ctx = UI_CTX; let g = ctx.createLinearGradient(0, 0, 0, VH); g.addColorStop(0, '#0b1440'); g.addColorStop(1, K.marino); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
  const luz = (x, y, r, c) => { const q = ctx.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = q; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  if (tipo === 'foco') { luz(VW / 2, VH * 0.52, 250, 'rgba(25,120,255,0.34)'); luz(VW / 2, VH * 0.2, 170, 'rgba(120,200,255,0.16)'); }
  else { luz(VW * 0.12, VH * 0.3, 330, 'rgba(10,98,230,0.42)'); luz(VW * 0.9, VH * 0.62, 320, 'rgba(232,24,30,0.36)'); }
  ctx.save(); ctx.globalAlpha = 0.045; ctx.fillStyle = '#ffffff'; const d = (ui.t * 5) % 56;
  for (let i = -4; i < 22; i++) { const x = i * 56 + d; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 16, 0); ctx.lineTo(x + 16 - 110, VH); ctx.lineTo(x - 110, VH); ctx.fill(); }
  ctx.restore();
  g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.45, VW / 2, VH / 2, VW * 0.72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(2,3,10,0.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
}
// Pinta una imagen vectorial (logo, símbolo) con suavizado y lo deja como estaba.
function kimagen(img, x, y, w, h, alfa) { if (!img) return; const ctx = UI_CTX; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (alfa !== undefined) ctx.globalAlpha = alfa; ctx.drawImage(img, x, y, w, h); ctx.restore(); }
// Un monstruo girado. i va de 0 a n-1, de un lado al otro. Se apoya en (cx, pie). silueta lo deja en sombra.
let K_SIL = null;
function kgira(nombre, cx, pie, alto, i, silueta, tope) {
  const m = GIRA[nombre]; if (!m || !GIRA_IMG) return 0; const ctx = UI_CTX, e = Math.min(alto / m.h, tope || 1.4), w = m.w * e, h = m.h * e; i = clamp(Math.round(i), 0, m.n - 1);
  const dx = Math.round(cx - m.px * e), dy = Math.round(pie - h);
  if (silueta) {
    if (!K_SIL) K_SIL = document.createElement('canvas'); K_SIL.width = m.w; K_SIL.height = m.h; const q = K_SIL.getContext('2d'); q.clearRect(0, 0, m.w, m.h); q.drawImage(GIRA_IMG, i * m.w, m.y, m.w, m.h, 0, 0, m.w, m.h);
    q.globalCompositeOperation = 'source-in'; q.fillStyle = '#060a22'; q.fillRect(0, 0, m.w, m.h); q.globalCompositeOperation = 'source-over'; ctx.save(); ctx.imageSmoothingEnabled = true; ctx.drawImage(K_SIL, dx, dy, w, h); ctx.restore();
  } else { ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(GIRA_IMG, i * m.w, m.y, m.w, m.h, dx, dy, w, h); ctx.restore(); }
  return h;
}
// Peana: el anillo del colisionador visto en perspectiva, con dos paquetes dando vueltas en sentidos contrarios.
function kpeana(cx, cy, rx, t, col) {
  /* La peana en píxel con la misma mano que las cajas. Un píxel del arte mide PXU, sin suavizado, contorno de tinta de un píxel
     por fuera y por dentro, la mitad azul y la mitad roja con su fila de luz arriba, y los dos puntos que giran en la rejilla. El anillo se pinta una vez en un lienzo pequeño */
  const ctx = UI_CTX, P = typeof PXU === 'number' ? PXU : 2, A = Math.max(8, Math.round(rx / P)), B = Math.max(3, Math.round(A * 0.3)), ox = Math.round(cx / P) * P, oy = Math.round(cy / P) * P;
  const c = kpeanaLienzo(A, B, col || K.hielo); ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, ox - (A + 3) * P, oy - (B + 3) * P, c.width * P, c.height * P);
  for (const [s, cc] of [[1, K.azul], [-1, K.naranja]]) { const a = s * t * 1.7 + (s > 0 ? 0 : 3.1416), px = ox + Math.round(Math.cos(a) * A) * P, py = oy + Math.round(Math.sin(a) * B) * P;
    ctx.fillStyle = K.marino; ctx.fillRect(px - 2 * P, py - P, 4 * P, 2 * P); ctx.fillRect(px - P, py - 2 * P, 2 * P, 4 * P);      // la bola, 2x2 con su contorno en cruz
    ctx.fillStyle = cc; ctx.fillRect(px - P, py - P, 2 * P, 2 * P); ctx.fillStyle = '#ffffff'; ctx.fillRect(px - P, py - P, P, P); }
  ctx.restore();
}
const K_PEANA = {};
function kpeanaLienzo(A, B, col) {
  const k = A + ':' + B + ':' + col; if (K_PEANA[k]) return K_PEANA[k];
  const W = 2 * A + 6, H = 2 * B + 6, c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d');
  const dentro = (x, y, d) => { const a = A + d, b = B + d; return a > 0 && b > 0 && (x * x) / (a * a) + (y * y) / (b * b) <= 1; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = i - (A + 3) + 0.5, y = j - (B + 3) + 0.5; let f = null;
    if (dentro(x, y - 1, -Math.round(A * 0.28)) && !dentro(x, y, -1)) f = 'rgba(2,4,14,0.6)';      // la sombra de la peana, plana y un píxel más abajo
    if (dentro(x, y, 2) && !dentro(x, y, -2)) {
      if (!dentro(x, y, 1) || dentro(x, y, -1)) f = K.borde;      // tinta por fuera y por dentro
      else { const az = x < 0; f = y < 0 && !dentro(x, y, 0) ? (az ? K.azul : K.rojo) : (az ? K.azul2 : K.rojo2); }      // la fila de luz va arriba y por fuera
    }
    if (f) { q.fillStyle = f; q.fillRect(i, j, 1, 1); } }
  // el filo claro del color de quien la pisa, solo en la fila de luz de atrás, como el brillo del original
  q.fillStyle = col; q.globalAlpha = 0.55; for (let i = 0; i < W; i++) { const x = i - (A + 3) + 0.5; if (Math.abs(x) > A * 0.55) continue; for (let j = 0; j < H; j++) { const y = j - (B + 3) + 0.5; if (y < 0 && dentro(x, y, 1) && !dentro(x, y, 0)) { q.fillRect(i, j, 1, 1); break; } } }
  return (K_PEANA[k] = c);
}
// Un aro de píxeles en perspectiva, de g píxeles de grueso, para la onda al ponerse un atuendo
function kelipsePx(cx, cy, rx, col, g) { const ctx = UI_CTX, P = typeof PXU === 'number' ? PXU : 2, A = Math.max(2, Math.round(rx / P)), B = Math.max(1, Math.round(A * 0.3)), ox = Math.round(cx / P) * P, oy = Math.round(cy / P) * P; g = g || 1; ctx.fillStyle = col;
  for (let y = -B; y <= B; y++) { const v = (y + (y < 0 ? 0.5 : -0.5)) / B, xo = Math.round(A * Math.sqrt(Math.max(0, 1 - v * v))), bi = B - g, ai = A - g, w = bi > 0 && Math.abs(y) < bi ? Math.round(ai * Math.sqrt(Math.max(0, 1 - Math.pow((y + (y < 0 ? 0.5 : -0.5)) / bi, 2)))) : 0, xi = Math.min(xo - 1, w);
    ctx.fillRect(ox - xo * P, oy + y * P, (xo - xi) * P, P); ctx.fillRect(ox + xi * P, oy + y * P, (xo - xi) * P, P); } }
// Candado pequeño para lo que aún no se sabe.
function kcandado(x, y, col) { const ctx = UI_CTX; ctx.fillStyle = col || K.tenue; ctx.fillRect(x, y + 5, 10, 8); ctx.strokeStyle = col || K.tenue; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x + 5, y + 5, 3.2, 3.1416, 0); ctx.stroke(); }
// Interruptor de los ajustes. Dice SÍ y NO, y la mitad encendida es la que vale. Toda la pieza es una zona que cambia el valor.
function kinterruptor(id, x, y, w, h, on, ui) {
  const ctx = UI_CTX, en = kentra(Math.min(UI_NB++, 9) * 0.035), mw = Math.round(w / 2);
  ctx.save(); ctx.globalAlpha *= en; kcaja(x, y, w, h, { col: ui.foco === id ? 'azul' : 'azul3', c: 6, sk: 3, sombra: false });
  kpoli(on ? x + 3 : x + mw, y + 3, mw - 3, h - 6, 5, 3); ctx.fillStyle = on ? K.azul2 : '#3a2440'; ctx.fill();
  ktx('SÍ', x + mw / 2 + 1, y + Math.round((h - 15) / 2), 15, on ? '#ffffff' : K.tenue, 'center', 'Goldman'); ktx('NO', x + mw + mw / 2 - 2, y + Math.round((h - 15) / 2), 15, on ? K.tenue : K.crema, 'center', 'Goldman');
  ctx.restore(); kzona(id, x, y, w, h, id);
}
// Deslizador de volumen. Menos y más a los lados, diez puntos en medio y la cifra. Nunca da la vuelta: en 0 y en 10 se queda.
function kdeslizador(clave, x, y, w, h, v, ui) {
  const ctx = UI_CTX; kboton('vol_' + clave + '_m', x, y, h, h, '−', ui, { tam: 20, sk: 0, accion: 'vol:' + clave + ':-1', apagado: v <= 0 }); kboton('vol_' + clave + '_p', x + w - h, y, h, h, '+', ui, { tam: 20, sk: 0, accion: 'vol:' + clave + ':1', apagado: v >= 10 });
  const tx = x + h + 10, tw = w - 2 * h - 20 - 28, pw = Math.floor((tw - 9 * 3) / 10); for (let i = 0; i < 10; i++) { kpoli(tx + i * (pw + 3), y + h / 2 - 7, pw, 14, 2, 2); ctx.fillStyle = i < v ? K.azul : K.apagado; ctx.fill(); }
  ktx(String(v), x + w - h - 10, y + Math.round((h - 15) / 2), 15, v ? K.hielo : K.tenue, 'right', 'Goldman');
}
// Pestañas iguales en una fila. La elegida se llena de hielo. Cada una es una zona que lleva a accion + índice.
function kpestanas(nombres, sel, x, y, w, h, accion, ui, col) {
  const ctx = UI_CTX, n = nombres.length, tw = Math.floor((w - (n - 1) * 4) / n);
  nombres.forEach((s, i) => { const on = i === sel, tx = x + i * (tw + 4), foco = ui.foco === 'tab_' + accion + i; kpoli(tx, y, tw, h, 5, 3); ctx.fillStyle = on ? K.hielo : foco ? '#1c3c9a' : 'rgba(10,18,56,0.92)'; ctx.fill();      /* Sin raya de color en las apagadas. La activa ya va llena. col se acepta y no se usa */
    let tam = KE.dato.px; while (tam > 13 && kancho(s, tam, 'Goldman') > tw - 10) tam--; ktx(s, tx + tw / 2, y + Math.round((h - tam) / 2), tam, on ? K.borde : K.hielo, 'center', 'Goldman'); uzona('tab_' + accion + i, tx, y, tw + (i < n - 1 ? 4 : 0), h, accion + i); });
}
// Placa del marcador: la misma caja de los menús, más fina y sin sombra, para que marcador y menús sean un solo material.
function kplaca(x, y, w, h, col, relleno) { kcaja(x, y, w, h, { col: col || 'azul3', c: Math.min(5, h / 3), sombra: false, brillo: false, arriba: relleno || 'rgba(17,26,72,0.9)', abajo: relleno || 'rgba(8,12,38,0.9)' }); }
// Texto del marcador sobre la sala: el del kit con un filo marino para que se lea encima de cualquier cosa.
function ktxF(s, x, y, tam, col, al, fu) { const ctx = UI_CTX; s = trK(s); ctx.font = kfu(tam, fu || 'Goldman'); ctx.textAlign = al || 'left'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(5,8,24,0.9)'; ctx.lineWidth = 3; ctx.strokeText(s, x, y); return ktx(s, x, y, tam, col, al, fu || 'Goldman'); }

// ===== monstruos de la sala en la ficha =====
// El mismo sprite que anda por la sala, a escala entera y sin suavizar, con un contorno marino de un texel.
// Se apoya por la fila más baja que tiene color, así el pie toca el anillo en cada cuadro del paso. Los que flotan se apoyan por su sombra.
const K_PIE = {}, K_SILC = {}, K_TIN = {};
function kcuadro(nombre, tinte) { const f = M.frames[nombre]; if (!f || !ATLAS_IMG) return null; const k = nombre + (tinte ? '|' + tinte.join(',') : '');
  if (!K_TIN[k]) { const c = document.createElement('canvas'); c.width = f.w; c.height = f.h; const q = c.getContext('2d'); q.drawImage(atlasImg(f), f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    if (tinte) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = 'rgba(' + tinte.slice(0, 3).map(v => Math.round(v * 255)).join(',') + ',' + tinte[3] + ')'; q.fillRect(0, 0, f.w, f.h); }      // el mismo tinte que en la sala
    K_TIN[k] = c; }
  return K_TIN[k]; }
function kpie(nombre) { if (K_PIE[nombre] !== undefined) return K_PIE[nombre]; const f = M.frames[nombre], c = kcuadro(nombre); if (!c) return 0; let fila = f.h;
  try { const d = c.getContext('2d').getImageData(0, 0, f.w, f.h).data; fila = 0; for (let y = f.h - 1; y >= 0 && !fila; y--) for (let x = 0; x < f.w; x++) if (d[(y * f.w + x) * 4 + 3] > 40) { fila = y + 1; break; } } catch (e) { fila = f.h; }
  return (K_PIE[nombre] = fila || f.h); }
function ksilueta(nombre, col) { const k = nombre + col; if (K_SILC[k]) return K_SILC[k]; const f = M.frames[nombre], c0 = kcuadro(nombre); if (!c0) return null; const c = document.createElement('canvas'); c.width = f.w; c.height = f.h; const q = c.getContext('2d'); q.drawImage(c0, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, f.w, f.h); return (K_SILC[k] = c); }
// Pinta el cuadro con el pie en (cx, pie). o.flota apoya por el ancla de la sala. o.sombra lo deja en negro. Devuelve dónde ha caído, y lo apunta para la prueba.
function ksprite(nombre, cx, pie, esc, o) {
  o = o || {}; const f = M.frames[nombre]; if (!f || !ATLAS_IMG) return null; const ctx = UI_CTX, w = f.w * esc, h = f.h * esc, base = o.flota ? f.py : kpie(nombre), ax = o.esp ? f.w - f.px : f.px;
  const dx = Math.round(cx - ax * esc), dy = Math.round(pie - base * esc), img = o.sombra ? ksilueta(nombre, '#060a22') : kcuadro(nombre, o.tinte), cont = ksilueta(nombre, K.borde);
  ctx.save(); ctx.imageSmoothingEnabled = false; if (o.esp) { ctx.translate(dx * 2 + w, 0); ctx.scale(-1, 1); }
  if (cont && !o.sinContorno) for (const [ox, oy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.drawImage(cont, dx + ox * esc, dy + oy * esc, w, h);
  ctx.drawImage(img, dx, dy, w, h); ctx.restore();
  const r = { f: nombre, dx, dy, esc, w, h, pie, flota: !!o.flota }; if (o.apunta) window.__kmon = r; return r; }

// ===== entrada y salida de cada pantalla =====
// Al cambiar de pantalla se guarda una foto del último fotograma y se funde encima en 120 ms mientras la nueva entra en 200 ms.
const TR = { clave: null, dlg: null, t0: -9, tD: -9, tF: -9, foto: null };
function kcambio(ctx, ui, clave, dlg) { if (clave === TR.clave && dlg === TR.dlg) return;
  if (TR.clave !== null) { const c = ctx.canvas; if (!TR.foto) TR.foto = document.createElement('canvas'); if (TR.foto.width !== c.width || TR.foto.height !== c.height) { TR.foto.width = c.width; TR.foto.height = c.height; } const q = TR.foto.getContext('2d'); q.clearRect(0, 0, c.width, c.height); q.drawImage(c, 0, 0); TR.tF = ui.t; }
  if (clave !== TR.clave) TR.t0 = ui.t; if (dlg !== TR.dlg) TR.tD = ui.t; TR.clave = clave; TR.dlg = dlg; }
function kfotoSale(ctx, ui) { const u = (ui.t - TR.tF) / 0.12; if (!TR.foto || u >= 1 || u < 0) return; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - u * u; ctx.drawImage(TR.foto, 0, Math.round(-u * 10 * ctx.canvas.height / VH)); ctx.restore(); }

