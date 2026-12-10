// El marcador de la partida en píxeles. Vida, energía, esquiva, piezas, oleada, detector, objetivo,
// la barra de acción del teclado, los mandos de los dedos, el jefe, las piezas del suelo y la tira de lo nuevo.
// Usa el mismo idioma que el menú (pixel.js) pero con el píxel de la sala, una unidad del lienzo, para no comerse la pantalla.
// Cada pieza apunta dónde está en HUD_POS para que el tutorial la señale sin adivinar.
'use strict';
let HUD_POS = {};
const HP1 = 1;                                  // el píxel del marcador, el mismo que el de la sala
const H_C = { placa: 'rgba(6,9,28,0.84)', filo: '#26357e', tinta: '#050818', vida: '#ff4d4d', vidaL: '#ffa892', vidaS: '#a3162c', vidaV: '#2c0d1a', estela: '#f3ead6', ener: '#38d6ff', enerL: '#c8f8ff', enerS: '#146ca8', enerV: '#0c1838', amb: '#ffc45a', crema: '#f3ead6', gris: '#8a96c8' };
// Placa del marcador. Fondo oscuro que deja ver un poco la sala, borde de tinta, filo de color y un píxel de luz arriba.
function hplaca(x, y, w, h, col, o) { o = o || {}; pcaja(x, y, w, h, { P: HP1, col: col || H_C.filo, c: o.c === undefined ? 4 : o.c, sk: 0, sombra: o.sombra === undefined ? false : o.sombra, relleno: o.relleno || H_C.placa, tinta: H_C.tinta, borde: o.borde || HP1, luz: o.luz || 'rgba(255,255,255,0.12)' }); }

// ===== iconos de píxel =====
// Cada icono es un dibujo de pocos píxeles. x es el color, w un píxel de luz. Se guarda ya con su contorno de tinta y se escala sin suavizar.
const H_ICO = {
  corazon: ['.xx.xx.', 'xwxxxxx', 'xxxxxxx', '.xxxxx.', '..xxx..', '...x...'],
  rayo: ['...xxx', '..xxx.', '.xxx..', 'xxxxxx', '..xxx.', '.xxx..', '.xx...', 'x.....'],
  esquiva: ['x..x...', 'xx.xx..', '.xx.xx.', '..xx.xx', '.xx.xx.', 'xx.xx..', 'x..x...'],
  foton: ['..x.....x..', '.x.x...x.x.', 'x...x.x...x', '.....x.....'],
  gluon: ['.xx..xx..xx.', 'x..xx..xx..x', 'x..xx..xx..x', '.xx..xx..xx.'],
  w: ['...x...', '..x.x..', '.x...x.', 'x..w..x', '.x...x.', '..x.x..', '...x...'],
  fisico: ['..xxx..', '..xwx..', '...x...', '.xxxxx.', 'x.xxx.x', '..x.x..', '.xx.xx.'],
  lupa: ['.xxxx...', 'x....x..', 'x.ww.x..', 'x.w..x..', 'x....x..', '.xxxxx..', '.....xxx', '......xx'],
  suceso: ['x..x..x', '.x.x.x.', '..xxx..', 'xxxwxxx', '..xxx..', '.x.x.x.', 'x..x..x'],
  cruz: ['.xx.', 'xwxx', 'xxxx', '.xx.'],
  exclama: ['xx', 'xw', 'xx', 'xx', '..', 'xx'],
  candado: ['.xxx.', 'x...x', 'x...x', 'xxxxx', 'xx.xx', 'xxxxx'],
  haz: ['x.......x', '.x.....x.', '..x...x..', '...xwx...', '..x...x..', '.x.....x.', 'x.......x'],
  sigma: ['xxxxx', 'x....', '.x...', '..x..', '.x...', 'x....', 'xxxxx'],
};
const H_ICO_C = {};
function hico(nombre, col, luz) {
  const k = nombre + col + (luz || ''); if (H_ICO_C[k]) return H_ICO_C[k]; const b = H_ICO[nombre], h = b.length, w = b[0].length, c = document.createElement('canvas'); c.width = w + 2; c.height = h + 2; const q = c.getContext('2d');
  q.fillStyle = H_C.tinta; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (b[y][x] !== '.') q.fillRect(x, y, 3, 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = b[y][x]; if (v === '.') continue; q.fillStyle = v === 'w' ? (luz || '#ffffff') : col; q.fillRect(x + 1, y + 1, 1, 1); }
  return (H_ICO_C[k] = c);
}
// Pinta un icono centrado en (cx, cy) con s unidades por píxel.
function hicono(nombre, cx, cy, s, col, luz) { const c = hico(nombre, col, luz), ctx = UI_CTX, w = c.width * s, h = c.height * s; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h); ctx.restore(); return w; }
const H_FZ_ICO = ['foton', 'gluon', 'w', 'fisico'];
// Los objetos de las armas y las técnicas, sacados de su dibujo grande y pasados a píxel con contorno, a una unidad por píxel como la sala.
const H_OBJ = { emisor: 'iemi', latigo: 'ilat', lanzaW: 'ilan', laser: 'ilas', chorro: 'icho', canonZ: 'izzz', campo: 'tcam', colimador: 'tcol', tunel: 'ttun', liana: 'tlia' };
const H_OBJ_C = {};
function hobjeto(clave, lado) {
  const id = H_OBJ[clave], ix = id ? PIEZA_ORDEN.indexOf(id) : -1; if (ix < 0 || !PIEZAS_IMG) return null; const k = clave + lado; if (H_OBJ_C[k]) return H_OBJ_C[k];
  const c = document.createElement('canvas'), L = lado + 2; c.width = L; c.height = L; const q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(PIEZAS_IMG, ix * 112, 0, 112, 112, 1, 1, lado, lado);
  try { const d = q.getImageData(0, 0, L, L), a = d.data, on = new Uint8Array(L * L); for (let i = 0; i < L * L; i++) { if (a[i * 4 + 3] > 110) { on[i] = 1; a[i * 4] = a[i * 4] * 255 / a[i * 4 + 3]; a[i * 4 + 1] = a[i * 4 + 1] * 255 / a[i * 4 + 3]; a[i * 4 + 2] = a[i * 4 + 2] * 255 / a[i * 4 + 3]; a[i * 4 + 3] = 255; } else a[i * 4 + 3] = 0; }
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const i = y * L + x; if (on[i]) continue; if ((x > 0 && on[i - 1]) || (x < L - 1 && on[i + 1]) || (y > 0 && on[i - L]) || (y < L - 1 && on[i + L])) { a[i * 4] = 5; a[i * 4 + 1] = 8; a[i * 4 + 2] = 24; a[i * 4 + 3] = 255; } }
    q.putImageData(d, 0, 0); } catch (e) { }
  return (H_OBJ_C[k] = c);
}
function hobj(clave, cx, cy, lado, alfa) { const c = hobjeto(clave, lado); if (!c) return false; const ctx = UI_CTX; ctx.save(); ctx.imageSmoothingEnabled = false; if (alfa !== undefined) ctx.globalAlpha *= alfa; ctx.drawImage(c, Math.round(cx - c.width / 2), Math.round(cy - c.height / 2)); ctx.restore(); return true; }

// ===== formas redondas en píxeles, para los mandos =====
// Filas de una forma cualquiera dentro de una caja, a P unidades. Las que no cambian se guardan.
const H_FORMAS = {};
function hforma(clave, x0, y0, x1, y1, P, dentro) {
  if (clave && H_FORMAS[clave]) return H_FORMAS[clave]; const out = []; x0 = psn(x0, P); y0 = psn(y0, P);
  for (let y = y0; y < y1; y += P) { let a = null; for (let x = x0; x < x1 + P; x += P) { const si = x < x1 && dentro(x + P / 2, y + P / 2); if (si && a === null) a = x; else if (!si && a !== null) { out.push([y, a, x, P]); a = null; } } }
  if (clave) H_FORMAS[clave] = out; return out;
}
const hdisco = (cx, cy, r, P) => hforma('d' + cx + ',' + cy + ',' + r + ',' + P, cx - r - P, cy - r - P, cx + r + P, cy + r + P, P, (x, y) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
// Un trozo de anillo entre r0 y r1, del ángulo a0 al a1 contados como en el colegio, con la y hacia arriba.
const hsector = (cx, cy, r0, r1, a0, a1, P) => hforma('s' + [cx, cy, r0, r1, a0.toFixed(3), a1.toFixed(3), P].join(','), cx - r1 - P, cy - r1 - P, cx + r1 + P, cy + r1 + P, P, (x, y) => { const dx = x - cx, dy = cy - y, d = Math.hypot(dx, dy); if (d < r0 || d > r1) return false; let a = Math.atan2(dy, dx); if (a < a0 - 1e-6) a += 2 * Math.PI; return a >= a0 && a <= a1; });
// La carga de un botón redondo, de arriba en el sentido del reloj. Se guarda en 32 pasos.
function hcarga(cx, cy, r0, r1, u, P) { const n = Math.round(clamp(u, 0, 1) * 32); if (!n) return []; const tope = n / 32 * 2 * Math.PI + 1e-6;
  return hforma('c' + [cx, cy, r0, r1, n, P].join(','), cx - r1 - P, cy - r1 - P, cx + r1 + P, cy + r1 + P, P, (x, y) => { const dx = x - cx, dy = cy - y, d = Math.hypot(dx, dy); if (d < r0 || d > r1) return false; let a = Math.PI / 2 - Math.atan2(dy, dx); if (a < 0) a += 2 * Math.PI; return a <= tope; }); }

// ===== barras =====
// Barra en segmentos con un píxel de luz arriba y uno de sombra abajo. estela es lo que se acaba de perder, en crema.
function hbarra(x, y, w, h, u, n, c, estela) {
  const ctx = UI_CTX, sw = (w - (n - 1)) / n; u = clamp(u, 0, 1);
  ctx.fillStyle = H_C.tinta; ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
  for (let i = 0; i < n; i++) { const sx = Math.round(x + i * (sw + 1)), sx1 = Math.round(x + i * (sw + 1) + sw), ww = sx1 - sx, lo = i / n, hi = (i + 1) / n, f = clamp((u - lo) / (hi - lo), 0, 1), fe = estela !== undefined ? clamp((estela - lo) / (hi - lo), 0, 1) : 0;
    ctx.fillStyle = c.v; ctx.fillRect(sx, y, ww, h);
    if (fe > f) { ctx.fillStyle = H_C.estela; ctx.fillRect(sx, y, Math.round(ww * fe), h); }
    if (f > 0) { const fw = Math.max(1, Math.round(ww * f)); ctx.fillStyle = c.l; ctx.fillRect(sx, y, fw, h); if (h > 2) { ctx.fillStyle = c.luz; ctx.fillRect(sx, y, fw, 1); ctx.fillStyle = c.s; ctx.fillRect(sx, y + h - 1, fw, 1); } } }
}
const H_BV = { l: H_C.vida, luz: H_C.vidaL, s: H_C.vidaS, v: H_C.vidaV }, H_BB = { l: '#ffffff', luz: '#ffffff', s: '#ffd0c8', v: H_C.vidaV }, H_BL = { l: '#ff8a7a', luz: '#ffd0c0', s: '#c0303a', v: H_C.vidaV };
const H_BE = { l: H_C.ener, luz: H_C.enerL, s: H_C.enerS, v: H_C.enerV }, H_BEL = { l: '#ffffff', luz: '#ffffff', s: '#ffd23a', v: H_C.enerV }, H_BD = { l: '#7cecff', luz: '#e0fbff', s: '#2a8ab0', v: '#0c1838' };
// Una tecla de teclado de píxel con su letra. Cara clara arriba, canto oscuro abajo.
function htecla(x, y, letra, on) { const ctx = UI_CTX, w = 13, h = 14; x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = H_C.tinta; ctx.fillRect(x - 1, y - 1, w + 2, h + 2); ctx.fillStyle = on ? '#9aa8e0' : '#46507e'; ctx.fillRect(x, y, w, h); ctx.fillStyle = on ? '#f3f6ff' : '#8a94c0'; ctx.fillRect(x, y, w, h - 3); ctx.fillStyle = on ? '#ffffff' : '#a6b0d8'; ctx.fillRect(x + 1, y, w - 2, 1);
  ptx(letra, x + w / 2 + 0.5, pcentro(y + (h - 3) / 2, 16, 'Jersey'), 16, H_C.tinta, 'center', { filo: false }); }

// ===================== la ficha del físico, arriba a la izquierda =====================
// El retrato en su marco, y a su lado la vida, la energía de la descarga y la esquiva, cada una con su icono. Debajo, las piezas por fuerza.
let H_ANCHO = 176;
function hficha(ui) {
  const ctx = UI_CTX, J = G.J, t = G.t, golpe = J.golpe > 0, hp = clamp(J.hp / 100, 0, 1), bajo = J.hp < 30;
  hplaca(6, 6, 36, 38, golpe ? '#ff5a4a' : bajo && Math.floor(t * 4) % 2 ? '#ff5a4a' : '#3a5ad8', { c: 3, relleno: '#121838' });
  ctx.save(); ctx.beginPath(); ctx.rect(7, 7, 34, 36); ctx.clip(); ctx.fillStyle = '#1b2350'; ctx.fillRect(7, 30, 34, 13); usprite(conTraje('fisico_0_q'), 24, 60 + (golpe ? 1 : 0), 1); if (golpe) { ctx.fillStyle = 'rgba(255,90,74,0.35)'; ctx.fillRect(7, 7, 34, 36); } ctx.restore();
  hplaca(46, 6, 128, 38, H_C.filo);
  // vida
  HP_ESTELA = hp > HP_ESTELA ? hp : Math.max(hp, HP_ESTELA - 0.006);
  hicono('corazon', 55, 15, 1, bajo && Math.floor(t * 5) % 2 ? '#ffffff' : H_C.vida, '#ffd0c8');
  hbarra(63, 11, 69, 9, hp, 10, golpe ? H_BB : bajo && Math.floor(t * 5) % 2 ? H_BL : H_BV, HP_ESTELA);
  ptx(String(Math.ceil(J.hp)), 171, pcentro(14, 20, 'Jersey'), 20, golpe ? '#ffffff' : bajo ? '#ff8a7a' : H_C.crema, 'right');
  HUD_POS.vida = [111, 15, 42, 124, 14];      /* [x, y, radio, ancho, alto]. Ancho y alto son los de la pieza, centrada en x, y. El tutorial la rodea con un rectángulo */
  // energía de la descarga. Llena, late y se pone blanca
  const lista = J.ulti >= 1, pul = lista && Math.floor(t * 4) % 2;
  hicono('rayo', 55, 27, 1, lista ? (pul ? '#ffffff' : '#ffd23a') : H_C.ener);
  hbarra(63, 24, 69, 6, J.ulti, 4, lista && pul ? H_BEL : H_BE);
  if (lista) ptx('LISTA', 171, pcentro(27, 16, 'Jersey'), 16, pul ? '#ffd23a' : '#ffffff', 'right');
  HUD_POS.energia = [111, 28, 40, 124, 8];      /* El rectángulo del tutorial ya no corta por abajo la cifra de la vida */
  // esquiva
  const u = J.dashCd > 0 ? 1 - J.dashCd / (0.85 * J.m.dash) : 1;
  hicono('esquiva', 55, 37, 1, u >= 1 ? '#7cecff' : '#3a6a88');
  hbarra(63, 36, 40, 3, u, 1, H_BD);
  HUD_POS.esquiva = HUD_POS.esquiva || [77, 37, 22, 56, 8];
  if (G.jefe && !G.reintento && !(typeof m9Practica === 'function' && m9Practica())) { hicono('cruz', 110, 37, 1, H_C.amb); ptx('1 rescate', 117, pcentro(37, 16, 'Jersey'), 16, H_C.amb, 'left'); }
  // piezas que llevas, por fuerza
  const cuenta = [0, 0, 0, 0]; for (const q of ullevadas()) if (q.mej.fam < 4 && !q.mej.inst) cuenta[q.mej.fam]++;
  for (let f = 0; f < 4; f++) { const ix = 6 + f * 32, n = cuenta[f], c = n ? U_FAM[f] : '#4a5070'; hplaca(ix, 48, 28, 16, n ? c : '#2a3260', { c: 2, relleno: n ? 'rgba(10,14,40,0.88)' : 'rgba(6,9,28,0.7)' }); hicono(H_FZ_ICO[f], ix + (n ? 10 : 14), 56, 1, c); if (n) ptx(String(n), ix + 24, pcentro(56, 16, 'Jersey'), 16, H_C.crema, 'right'); }
  HUD_POS.piezas = [68, 56, 62, 126, 18];      /* la fila de piezas por familia, para que el tutorial no la pise */
  H_ANCHO = 176;
}

// ===================== la oleada, arriba en el centro =====================
function holeada(ui) {
  const av = clamp(G.niv ? nivAvance() : G.c9 ? (CURVA9.jefe(G.oleada) ? 0 : G.tOleada / CURVA9.dura(G.oleada)) : Math.max((G.sigmaMax - (G.sigOla || 0)) / SIGMA_OLEADA, G.tOleada / OLEADA_MAX), 0, 1), w = G.niv ? 204 : 156, x = Math.round(VW / 2 - w / 2), y = 6, ctx = UI_CTX;      /* la oleada avanza con la señal. La barra se llena con cada tercio de sigma, o con el reloj si la sala se atasca */
  hplaca(x, y, w, 28, '#3a5ad8', { c: 4 });
  ptx(G.niv ? 'LV ' + G.niv + '  WAVE ' + Math.min(G.oleada, NIV_OLAS) + '/' + NIV_OLAS : 'OLEADA ' + G.oleada, x + 8, pcentro(y + 11, 20, 'Jersey'), 20, K.hielo, 'left'); ptx(Math.round(av * 100) + ' %', x + w - 8, pcentro(y + 11, 20, 'Jersey'), 20, K.amarillo, 'right');
  hbarra(x + 8, y + 21, w - 16, 3, av, 3, { l: K.amarillo, luz: '#fff2a0', s: '#c08a10', v: '#1c2246' });
  HUD_POS.oleada = [VW / 2, y + 14, w / 2 + 4, w, 28];
}

// ===================== el detector, arriba a la derecha =====================
// Cada suceso cae en una barra del histograma. Lo gris es lo que daría el fondo solo, lo cian que asoma es la señal.
// La ventana de la señal lleva un corchete encima. A la derecha, la sigma en grande y la escala con las marcas de 3 y 5.
function udetector(x, y, ui) {
  const ctx = UI_CTX, w = 152, h = 50, s3 = G.sigma >= 3, s5 = G.sigma >= 5; x = Math.round(x);
  hplaca(x, y, w, h, s3 ? '#38d6ff' : '#3a5ad8', { c: 4 });
  const mx = Math.max(6, ...G.hist), hx = x + 6, hy = y + 6, HA = 22;
  ctx.fillStyle = '#0a0f2a'; ctx.fillRect(hx - 1, hy - 1, 98, HA + 2); ctx.fillStyle = '#141c44'; for (let k = 1; k < 4; k++) ctx.fillRect(hx, hy + Math.round(HA * k / 4), 96, 1);      // la rejilla de la pantalla
  for (let i = 0; i < 24; i++) {
    const a = Math.round(HA * G.hist[i] / mx), fondo = Math.round(HA * Math.min(G.hist[i], fondoBin(i)) / mx), ven = i >= 11 && i <= 15; if (!a) continue;      /* en gris lo que el fondo solo habría dado. Lo cian que asoma es la señal */
    ctx.fillStyle = ven ? '#9ff6ff' : '#38c8ee'; ctx.fillRect(hx + i * 4, hy + HA - a, 3, a); ctx.fillStyle = ven ? '#e0fbff' : '#a8eeff'; ctx.fillRect(hx + i * 4, hy + HA - a, 3, 1); ctx.fillStyle = '#4a5a88'; ctx.fillRect(hx + i * 4, hy + HA - fondo, 3, fondo);
  }
  ctx.fillStyle = s3 ? '#9ff6ff' : '#5a6aa8'; ctx.fillRect(hx + 44, hy - 1, 19, 1); ctx.fillRect(hx + 44, hy - 1, 1, 3); ctx.fillRect(hx + 62, hy - 1, 1, 3);      // el corchete de la ventana donde se busca
  // la escala de sigma, en cinco tramos, con las marcas de 3 y 5
  const ey = y + 33; hbarra(hx, ey, 96, 4, G.sigma / 5, 5, s3 ? { l: '#9ff6ff', luz: '#ffffff', s: '#1a8ab8', v: '#141c44' } : { l: '#5aa8d8', luz: '#a8d8ff', s: '#245a88', v: '#141c44' });
  ptx('3', hx + 57, ey + 4, 16, s3 ? '#9ff6ff' : H_C.gris, 'center'); ptx('5', hx + 95, ey + 4, 16, s5 ? '#9ff6ff' : H_C.gris, 'center');
  ctx.fillStyle = H_C.crema; ctx.fillRect(hx + 57, ey - 2, 1, 8); ctx.fillRect(hx + 95, ey - 2, 1, 8);
  // la sigma
  ptx(G.sigma.toFixed(1).replace('.', ','), x + w - 6, pcentro(y + 14, 30, 'Jersey'), 30, s3 ? '#9ff6ff' : H_C.crema, 'right');
  ptx('sigma', x + w - 6, pcentro(y + 31, 16, 'Jersey'), 16, H_C.gris, 'right');
  hicono('suceso', hx + 4, y + 43, 1, '#8a96c8'); ptx(String(G.eventos), hx + 11, pcentro(y + 43, 16, 'Jersey'), 16, H_C.gris, 'left');      // los sucesos que lleva la noche, con su chispa
  HUD_POS.sigma = [x + w / 2, y + h / 2, w / 2 + 2, w, h];      /* el panel entero. El tutorial lo rodea con un rectángulo que no se sale por la esquina */
  // lo que busca la noche. Parpadea en rojo si la sigma baja
  if (G.busca && !(G.niv && G.oleada >= NIV_OLAS)) { const n = 'BUSCAS ' + (NOMBRE_REAL[G.busca] || G.busca).toUpperCase(), baja = G.sigma < G.sigmaMax - 0.3 && !G.fin, rojo = baja && Math.floor(G.t * 3) % 2, w2 = Math.round(pancho(n, 20) + 32), xx = x + w - w2, yy = y + h + 4;
    hplaca(xx, yy, w2, 18, rojo ? '#ff6a5a' : '#ffd23a', { c: 3, relleno: rojo ? 'rgba(120,20,24,0.92)' : 'rgba(26,40,110,0.92)' }); hicono('lupa', xx + 11, yy + 9, 1, rojo ? '#ffd0c8' : '#ffd23a');
    ptx(n, xx + w2 - 7, pcentro(yy + 9, 20, 'Jersey'), 20, '#ffffff', 'right'); HUD_POS.objetivo = [xx + w2 / 2, yy + 9, w2 / 2 + 2, w2, 18]; }
}

// ===================== el jefe, arriba en el centro =====================
function ujefe(ui) {
  if (typeof m9Barra === 'function' && m9Barra(ui)) return;      
  const ctx = UI_CTX, B = G.jefe, m = B.m, t = G.t, w = 270, x = Math.round(VW / 2 - w / 2), y = 6, ed = t - B.t0, pl = m.je === 'plasma', ab = m.je === 'abierto', col = pl ? '#ff8a2a' : '#ffd940';
  hplaca(x, y, w, 36, col, { c: 5, relleno: 'rgba(24,14,10,0.88)' });
  ptx(pl ? 'Plasma de quarks y gluones' : 'Núcleo de ' + ELEMENTOS[m.elem], x + 8, pcentro(y + 11, 20, 'Jersey'), 20, K.crema, 'left');
  ptx(pl ? Math.ceil(clamp(m.temp, 0, 1) * T_PLASMA) + ' s' : 'Z ' + (82 - m.elem), x + w - 8, pcentro(y + 11, 20, 'Jersey'), 20, pl ? '#9ff6ff' : H_C.amb, 'right');
  const u = pl ? clamp(m.hp / (B.hpPlasma || 1), 0, 1) : clamp(m.hp / B.hpMax, 0, 1), bc = ab && Math.floor(t * 8) % 2 ? { l: '#ffffff', luz: '#ffffff', s: '#ffd940', v: '#2a1a10' } : { l: col, luz: '#fff2b0', s: pl ? '#a04010' : '#a07a10', v: '#2a1a10' };
  hbarra(x + 8, y + 21, w - 16, 5, u, 1, bc);
  if (!pl) { ctx.fillStyle = H_C.tinta; for (const q of [0.55, 0.25]) ctx.fillRect(x + 8 + Math.round((w - 16) * q), y + 19, 1, 9); }      // donde cambia de fase
  for (let i = 0; i < 3; i++) { const px = x + w / 2 - 13 + i * 10; ctx.fillStyle = H_C.tinta; ctx.fillRect(px - 1, y + 28, 8, 5); ctx.fillStyle = i < B.fase ? col : '#4a3f2a'; ctx.fillRect(px, y + 29, 6, 3); }
  HUD_POS.oleada = [VW / 2, y + 18, w / 2 + 4, w, 36];
  if (ed < 2.6) {      // el aviso de entrada, una franja de lado a lado
    const al = ed < 0.3 ? ed / 0.3 : ed > 2.1 ? Math.max(0, 1 - (ed - 2.1) / 0.5) : 1; ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = 'rgba(8,8,18,0.8)'; ctx.fillRect(0, 100, VW, 64);
    for (let i = 0; i < VW; i += 16) { ctx.fillStyle = Math.floor(i / 16 + t * 6) % 2 ? '#ffd940' : '#1a1408'; ctx.fillRect(i, 100, 16, 3); ctx.fillRect(i, 161, 16, 3); }      // cinta de peligro en píxeles
    ptx('NÚCLEO DE PLOMO', VW / 2, 108, 40, '#ffd940', 'center', { filo: '#3a1a04', grueso: 4 }); ptx('208 protones y neutrones. Carga más 82', VW / 2, 142, 16, K.crema, 'center'); ctx.restore();
  }
}

// ===================== la barra de acción del teclado, abajo en el centro =====================
// Una bandeja de píxel. A la izquierda la técnica con su Q, en medio las tres armas con su tecla, su objeto, su fuerza y su nombre,
// y a la derecha la descarga con su F, que se llena de abajo arriba.
function ubarraAccion(ui) {
  const ctx = UI_CTX, J = G.J, t = G.t, sw = 58, sh = 50, g = 4, cw = 54, tot = cw + 10 + sw * 3 + g * 2 + 10 + cw, x0 = Math.round(VW / 2 - tot / 2), y0 = VH - sh - 6;
  hplaca(x0 + cw + 4, y0 - 2, sw * 3 + g * 2 + 12, sh + 4, '#26357e', { c: 5, relleno: 'rgba(6,9,28,0.7)' });      // la bandeja de las tres armas
  // técnica
  { const x = x0, y = y0 + 4, h = sh - 4, T = J.tec ? TECNICAS[J.tec] : null, lista = T && J.tecCd <= 0, u = T ? clamp(1 - J.tecCd / (T.cd * J.m.tecCd), 0, 1) : 0;
    hplaca(x, y, cw, h, lista ? '#e0fbff' : '#3a4270', { c: 4, relleno: lista ? 'rgba(20,30,80,0.92)' : 'rgba(8,10,30,0.88)' });
    if (T) { hobj(J.tec, x + cw / 2, y + 17, 26, lista ? 1 : 0.45); if (!lista) { ctx.fillStyle = 'rgba(6,9,28,0.55)'; const hh = Math.round((h - 4) * (1 - u)); ctx.fillRect(x + 2, y + 2, cw - 4, hh); ctx.fillStyle = '#9ff6ff'; ctx.fillRect(x + 2, y + 2 + hh, cw - 4, 1); } }
    else hicono('candado', x + cw / 2, y + 17, 2, '#4a5070');
    ptx(T ? T.c : 'Técnica', x + cw / 2, pcentro(y + h - 9, 16, 'Jersey'), 16, T ? (lista ? '#ffffff' : H_C.gris) : '#5a6290', 'center');
    htecla(x - 4, y - 5, 'Q', lista); HUD_POS.tecnica = [x + cw / 2 - 2.5, y + h / 2 - 3, cw / 2 + 4, cw + 5, h + 6]; }      /* la pieza lleva dentro su tecla, que asoma arriba a la izquierda */
  // las tres armas
  FUERZAS.forEach((F, i) => {
    const x = x0 + cw + 10 + i * (sw + g), sel = i === J.fuerza, y = y0 - (sel ? 4 : 0), c = css(F.col), cO = css(F.col.map(v => v * 0.45)), ins = J.inst[i], late = i === 2 && !sel && !G.fin && Math.floor(t * 5) % 2 && G.mon.some(m => m.t === 'neutrino' && !m.sale && Math.hypot(m.x - J.x, m.y - J.y) < 8);
    hplaca(x, y, sw, sh, sel ? c : late ? c : cO, { c: 5, relleno: sel ? css(F.col.map(v => v * 0.32), 0.95) : 'rgba(10,13,36,0.92)', luz: sel ? 'rgba(255,255,255,0.35)' : undefined });
    if (sel) { ctx.fillStyle = css(F.col, 0.18); ctx.fillRect(x + 2, y + 2, sw - 4, 18); }
    hobj(ins, x + sw / 2, y + 19, 28, sel ? 1 : 0.7);
    hicono(H_FZ_ICO[i], x + sw - 11, y + 8, 1, sel ? '#ffffff' : c);
    ptx(unombreInst(i), x + sw / 2, pcentro(y + sh - 8, 16, 'Jersey'), 16, sel ? '#ffffff' : H_C.gris, 'center');
    if (sel && J.cd > 0) { ctx.fillStyle = c; ctx.fillRect(x + 3, y + sh - 3, Math.round((sw - 6) * (1 - clamp(J.cd / F.cad, 0, 1))), 1); }
    if (late) { ctx.fillStyle = c; ctx.fillRect(x, y - 3, sw, 1); ctx.fillRect(x, y + sh + 2, sw, 1); }      // el neutrino está cerca y solo lo nota la W
    htecla(x - 4, y - 5, F.tecla, sel);
    (HUD_POS.fuerza = HUD_POS.fuerza || [])[i] = [x + sw / 2 - 2.5, y + sh / 2 - 3, sw / 2 + 4, sw + 5, sh + 6];
  });
  // descarga
  { const x = x0 + cw + 10 + sw * 3 + g * 2 + 10, y = y0 + 4, h = sh - 4, lista = J.ulti >= 1, pul = lista && Math.floor(t * 4) % 2;
    hplaca(x, y, cw, h, lista ? (pul ? '#ffd23a' : '#ffffff') : '#3a4270', { c: 4, relleno: 'rgba(8,10,30,0.88)' });
    const hh = Math.round((h - 4) * clamp(J.ulti, 0, 1)); ctx.fillStyle = lista ? (pul ? 'rgba(255,210,58,0.35)' : 'rgba(56,214,255,0.35)') : 'rgba(56,214,255,0.22)'; ctx.fillRect(x + 2, y + h - 2 - hh, cw - 4, hh); if (hh && !lista) { ctx.fillStyle = H_C.ener; ctx.fillRect(x + 2, y + h - 2 - hh, cw - 4, 1); }
    if (!(typeof ultiIconoHud === 'function' && ultiIconoHud(UI_CTX, x + cw / 2, y + 16, 26, lista))) hicono('rayo', x + cw / 2, y + 16, 2, lista ? (pul ? '#ffd23a' : '#ffffff') : '#5a8ab0');      /* El dibujo y el nombre de la ulti que llevas */
    ptx(typeof ultiCorto === 'function' ? ultiCorto() : 'Descarga', x + cw / 2, pcentro(y + h - 9, 16, 'Jersey'), 16, lista ? '#ffffff' : H_C.gris, 'center');
    htecla(x - 4, y - 5, 'F', lista); HUD_POS.descarga = [x + cw / 2 - 2.5, y + h / 2 - 3, cw / 2 + 4, cw + 5, h + 6]; }
}

// ===================== los mandos de los dedos =====================
// La palanca a la izquierda y abajo, los mandos en arco junto al pulgar derecho, abajo a la derecha. Mismo sitio, ahora en píxeles.
function umandos(ui, D) {
  const ctx = UI_CTX, J = G.J, t = G.t, k = D.k || 1, P = 2, pulsado = (b) => ui.mando && ui.mando.b === b && performance.now() - ui.mando.t < 120;
  // la pausa
  { const p = D.pausa, on = false; hplaca(p.x, p.y, p.w, p.h, '#3a5ad8', { c: 4 }); const bw = Math.max(4, Math.round(p.w * 0.13)), bh = Math.round(p.h * 0.46), cx = Math.round(p.x + p.w / 2), cy = Math.round(p.y + p.h / 2 - bh / 2);
    for (const dx of [-bw - 2, 2]) { ctx.fillStyle = H_C.tinta; ctx.fillRect(cx + dx - 1, cy - 1, bw + 2, bh + 2); ctx.fillStyle = on ? '#ffffff' : K.hielo; ctx.fillRect(cx + dx, cy, bw, bh); ctx.fillStyle = '#9aa8e0'; ctx.fillRect(cx + dx, cy + bh - 2, bw, 2); }
    HUD_POS.pausa = [p.x + p.w / 2, p.y + p.h / 2, p.w / 2 + 4]; }
  if (G.fin) return;
  // la palanca de moverse
  const pm = ui.palos.mov, px0 = pm ? pm.x0 : 74, py0 = pm ? pm.y0 : VH - 78, al = pm ? 1 : 0.55;
  ctx.save(); ctx.globalAlpha *= al; pllena(hsector(Math.round(px0), Math.round(py0), 32, 36, -Math.PI, Math.PI, P), 'rgba(224,251,255,0.32)'); pllena(hdisco(Math.round(px0), Math.round(py0), 31, P), 'rgba(6,9,28,0.28)');
  const nx = Math.round(px0 + (pm ? pm.x * 34 : 0)), ny = Math.round(py0 + (pm ? pm.y * 34 : 0)); pllena(hdisco(0, 0, 15, P), H_C.tinta, nx, ny); pllena(hdisco(0, 0, 13, P), pm ? 'rgba(224,251,255,0.75)' : 'rgba(224,251,255,0.35)', nx, ny); pllena(hdisco(-3, -4, 5, P), 'rgba(255,255,255,0.5)', nx, ny); ctx.restore();
  // la palanca de apuntar
  const pt = ui.palos.tiro; if (pt && pt.vivo) { pllena(hsector(Math.round(pt.x0), Math.round(pt.y0), 32, 36, -Math.PI, Math.PI, P), 'rgba(255,196,90,0.4)'); const ax = Math.round(pt.x0 + pt.x * 34), ay = Math.round(pt.y0 + pt.y * 34); pllena(hdisco(0, 0, 13, P), 'rgba(255,196,90,0.55)', ax, ay);
    const q = pies(J.x, J.y, 0.9), x0 = q[0] - CX, y0 = q[1] - CY, l = Math.hypot(pt.x, pt.y) || 1; ctx.fillStyle = css(FUERZAS[J.fuerza].col, 0.85); for (let d = 14; d < 70; d += 8) ctx.fillRect(Math.round(x0 + pt.x / l * d) - 1, Math.round(y0 + pt.y / l * d) - 1, 3, 3); }      // apuntado a mano. Una línea corta de puntos desde el físico
  else if (ui.objetivo) { const m = G.mon.find(q => q.id === ui.objetivo && !q.muerto); if (m) { const p = pies(m.x, m.y, 0.5), x = Math.round(p[0] - CX), y = Math.round(p[1] - CY - TIPOS[m.t].alto * 0.5), r = Math.round(TIPOS[m.t].r * 12 + 10); ctx.fillStyle = css(FUERZAS[J.fuerza].col, 0.95);
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.fillRect(x + sx * r - (sx > 0 ? 1 : 0), y + sy * r - (sy > 0 ? 6 : 0), 2, 7); ctx.fillRect(x + sx * r - (sx > 0 ? 6 : 0), y + sy * r - (sy > 0 ? 1 : 0), 7, 2); } } }      // el blanco que ha elegido el apuntado
  if (!pt && G.t < 60 && !G.modulos.some(m => !m.off && !m.cogido)) ptx('arrastra aquí para apuntar', D.fz[2].x - D.fz[2].r - 90, VH - 24, 16, 'rgba(243,234,214,0.75)', 'center');      // el palo derecho se enseña
  // la peana del conjunto
  const cx = D.esq.x, cy = D.esq.y;
  pllena(hsector(cx, cy, 0, D.fz[0].r1 + 6 * k, Math.PI * 0.45, Math.PI * 1.1, P), 'rgba(3,5,16,0.34)');
  // las tres fuerzas, un anillo partido en tres. La elegida se llena de su color. Cada una lleva el dibujo de su fuerza, su arma y su nombre
  FUERZAS.forEach((F, i) => { const b = D.fz[i], sel = i === J.fuerza, col = css(F.col), late = i === 2 && !sel && Math.floor(t * 5) % 2 && G.mon.some(m => efectoW(m) && Math.hypot(m.x - J.x, m.y - J.y) < 8), apr = pulsado(b), d = apr ? 2 : 0, a0 = b.a0 + 0.035, a1 = b.a1 - 0.035;
    const rm = (b.r0 + b.r1) / 2, da = 2.5 / rm;
    pllena(hsector(cx, cy, b.r0 - 2 + d, b.r1 + 2 - d, a0 - 0.02, a1 + 0.02, P), H_C.tinta);
    pllena(hsector(cx, cy, b.r0 + d, b.r1 - d, a0, a1, P), sel ? '#ffffff' : css(F.col, late ? 1 : 0.62));      // el filo, de su color, o blanco si es la elegida
    pllena(hsector(cx, cy, b.r0 + 2 + d, b.r1 - 2 - d, a0 + da, a1 - da, P), sel ? col : late ? css(F.col.map(v => v * 0.45), 0.95) : 'rgba(8,12,34,0.9)');
    pllena(hsector(cx, cy, b.r1 - 2 - 4 * k - d, b.r1 - 2 - d, a0 + da, a1 - da, P), sel ? css(F.col.map(v => Math.min(1, v * 0.5 + 0.5))) : css(F.col, 0.8));      // canto de su color para reconocerla sin leer
    const ins = J.inst[i], nw = pancho(F.n, 16), iw = hico(H_FZ_ICO[i], col).width; hobj(ins, b.x, b.y - 8, Math.round(24 * k), sel ? 1 : 0.8);
    hicono(H_FZ_ICO[i], Math.round(b.x - (nw + iw + 2) / 2 + iw / 2), b.y + 12, 1, sel ? '#ffffff' : col);
    ptx(F.n, Math.round(b.x - (nw + iw + 2) / 2 + iw + 2), pcentro(b.y + 12, 16, 'Jersey'), 16, sel ? '#ffffff' : K.hielo, 'left', { filo: sel ? css(F.col.map(v => v * 0.3)) : P_TINTA });
    (HUD_POS.fuerza = HUD_POS.fuerza || [])[i] = [b.x, b.y, b.r]; });
  // el dash, el botón más usado, en la esquina y el más grande
  { const b = D.esq, lista = J.dashCd <= 0, apr = pulsado(b), r = b.r - (apr ? 2 : 0);
    pllena(hdisco(b.x, b.y, r + 3, P), H_C.tinta); pllena(hdisco(b.x, b.y, r, P), lista ? '#7cecff' : '#2a4a68'); pllena(hdisco(b.x, b.y, r - 3, P), lista ? '#0c3a52' : 'rgba(8,12,34,0.92)');
    if (!lista) pllena(hcarga(b.x, b.y, 0, r - 3, 1 - J.dashCd / (0.85 * J.m.dash), P), 'rgba(124,236,255,0.22)');
    else pllena(hsector(b.x, b.y, r - 6, r - 3, Math.PI * 0.55, Math.PI * 0.95, P), 'rgba(255,255,255,0.35)');      // un brillo de píxel arriba a la izquierda
    hicono('esquiva', b.x + 1, b.y, Math.max(2, Math.round(3 * k)), lista ? '#e0fbff' : '#5a8aa8');
    HUD_POS.esquiva = [b.x, b.y, b.r + 4]; }
  // los dos satélites, técnica y Haz, con su dibujo y su carga en el borde
  const sat = (b, clave, ico, txt, listo, carga, col, parpadea) => { const apr = pulsado(b), r = b.r - (apr ? 2 : 0), on = listo && parpadea && Math.floor(t * 4) % 2;
    pllena(hdisco(b.x, b.y, r + 3, P), H_C.tinta); pllena(hdisco(b.x, b.y, r, P), '#2a3260'); pllena(hcarga(b.x, b.y, r - 3, r, listo ? 1 : carga, P), listo ? (on ? '#ffd23a' : col) : '#5a7ab0'); pllena(hdisco(b.x, b.y, r - 3, P), listo ? 'rgba(20,28,70,0.96)' : 'rgba(8,12,34,0.92)');
    if (!(clave === '@ulti' ? typeof ultiIconoHud === 'function' && ultiIconoHud(UI_CTX, b.x, b.y - 6, Math.round(24 * k), listo) : clave && hobj(clave, b.x, b.y - 6, Math.round(22 * k), listo ? 1 : 0.5))) hicono(ico, b.x, b.y - 6, 2, listo ? (on ? '#ffd23a' : col) : '#5a7ab0');
    ptx(txt, b.x, pcentro(b.y + 12, 16, 'Jersey'), 16, listo ? '#ffffff' : H_C.gris, 'center'); };
  if (J.tec) { const T = TECNICAS[J.tec], l = J.tecCd <= 0; sat(D.tec, J.tec, 'candado', T.c, l, 1 - J.tecCd / (T.cd * J.m.tecCd), K.hielo, false); HUD_POS.tecnica = [D.tec.x, D.tec.y, D.tec.r + 4]; }
  sat(D.ulti, '@ulti', 'rayo', typeof ultiCorto === 'function' ? ultiCorto(true) : 'Haz', J.ulti >= 1, J.ulti, K.naranja, true); HUD_POS.descarga = [D.ulti.x, D.ulti.y, D.ulti.r + 4];
  if (ui.mando && performance.now() - ui.mando.t < 140) { const b = ui.mando.b, u = (performance.now() - ui.mando.t) / 140, r = Math.round(b.r + 6 * u + 2); pllena(hsector(b.x, b.y, r, r + 2, -Math.PI, Math.PI, P), 'rgba(255,255,255,' + (0.9 * (1 - u)).toFixed(2) + ')'); }      // respuesta al toque
}

// ===================== las piezas del suelo =====================
// Tarjetas abajo, entre la palanca y los mandos en táctil. La elegida se enciende. Una flecha de píxel señala la pieza si no se ve.
function upiezas(ui, tc) { if (G.eleccion) return;
  const ctx = UI_CTX, J = G.J, t = G.t, vivas = G.modulos.filter(mo => !mo.off && !mo.cogido && t - mo.t0 >= 0.35); if (!vivas.length || G.fin) return;
  let cerca = null, dc = 1e9; for (const mo of vivas) { const d = Math.hypot(J.x - mo.x, J.y - mo.y); if (d < dc) { dc = d; cerca = mo; } }
  const D = disposicion(true), izq = tc ? 116 : 20, der = tc ? D.fz[2].x - D.fz[2].r - 8 : VW - 20, cw = Math.min(170, Math.floor((der - izq) / 3) - 6), ch = 58, tot = vivas.length * (cw + 6) - 6, x0 = Math.round(izq + (der - izq - tot) / 2), y0 = VH - (tc ? 66 : 112);      /* en táctil las tarjetas caben entre el palo y los mandos */
  const resta = clamp((vivas[0].hasta - t) / 18, 0, 1);
  ptx('Elige una pieza', x0, pcentro(y0 - 10, 16, 'Jersey'), 16, H_C.amb, 'left'); hbarra(x0 + 92, y0 - 11, 60, 2, resta, 1, { l: H_C.amb, luz: H_C.amb, s: H_C.amb, v: '#3a2d1c' });
  vivas.forEach((mo, i) => {
    const x = x0 + i * (cw + 6), sel = mo === cerca && dc < 7, c = U_FAM[mo.mej.fam], p = pies(mo.x, mo.y);
    hplaca(x, y0, cw, ch, sel ? H_C.amb : c, { c: 4, relleno: sel ? 'rgba(40,30,70,0.95)' : 'rgba(10,12,34,0.92)' });      /* sin raya de color */
    utx(mo.mej.n, x + 9, y0 + 2, U_RAR[mo.rar], 16); utx(RAREZAS[mo.rar].n, x + cw - 6, y0 + 4, U_RAR[mo.rar], 12, 'right');
    uparrafo(utextoPieza(mo.mej, mo.rar), x + 9, y0 + 19, cw - 16, '#d8d0e4', 12, 12, 2); const ad = uantesDespues(mo.mej, mo.rar); if (ad) utx(ad, x + 9, y0 + ch - 14, U_AMBAR, 12);
    // nombre encima de la pieza en la sala, y una flecha de píxel en el borde si no se ve
    utx(mo.mej.n, Math.round(p[0] - CX), Math.round(p[1] - CY - 76), c, 12, 'center');
    const sx = p[0] - CX, sy = p[1] - CY - 40; if (sx < 8 || sx > VW - 8 || sy < 60 || sy > y0 - 20) { const ax = clamp(sx, 14, VW - 14), ay = clamp(sy, 64, y0 - 26); pllena(hdisco(0, 0, 6, 1), H_C.tinta, Math.round(ax), Math.round(ay)); pllena(hdisco(0, 0, 4, 1), c, Math.round(ax), Math.round(ay)); }
  });
}

// ===================== la tira de lo nuevo =====================
// Arriba durante 3 s. No para el juego ni oscurece. Un signo de admiración de píxel sale sobre el bicho nuevo.
function utira(ui) {
  const r = ui.tira; if (!r || ui.t - r.t0 > 3) return; const ctx = UI_CTX, ed = ui.t - r.t0, al = clamp(Math.min(ed / 0.15, (3 - ed) / 0.3), 0, 1), w = Math.min(380, VW - 330), ls = klineas(r.l, w - 24, 13, 'ChakraB').slice(0, 3),      /* A 16:9 la caja media 260 y con dos lineas la frase se quedaba a medias */ h = 30 + ls.length * 16, x = Math.round(VW / 2 - w / 2), y = (G.jefe || G.higgs) ? 84 : 70;      /* por debajo de la pausa y de la caja de la oleada */
  ctx.save(); ctx.globalAlpha = al; kcaja(x, y, w, h, { col: 'azul', sombra: false }); { const s0 = r.de + '. ' + r.t.toUpperCase(), s1 = tr(s0); ketiqueta(s1 === s0 && r.de === 'NUEVO' ? trHecho('NEW. ' + r.t.toUpperCase()) : s1, x + 12, y - 10, 'azul'); }      /* nombres nuevos sin lote salían como NUEVO. X */ ls.forEach((l, i) => ktx(l, x + 12, y + 13 + i * 16, 13, '#ffffff', 'left', 'ChakraB'));
  if (r.pide) ptx(r.pide, x + w - 12, pcentro(y + h - 11, 20, 'Jersey'), 20, K.amarillo, 'right');
  if (r.m) { const m = G.mon.find(q => q.id === r.m && !q.muerto); if (m) { const p = pies(m.x, m.y, 1); const sx = Math.round(p[0] - CX), sy = Math.round(p[1] - CY - TIPOS[m.t].alto - 16 + Math.round(Math.sin(ui.t * 6)) * 2); const syc = clamp(sy, 52, VH - 84), sy2 = (sx > x - 12 && sx < x + w + 12 && syc > y - 26 && syc < y + h + 6) ? y + h + 10 : syc; hicono('exclama', clamp(sx, 14, VW - 14), sy2, 3, K.amarillo, '#ffffff'); } }      /* no pisa el texto de la tira */
  ctx.restore();
}
