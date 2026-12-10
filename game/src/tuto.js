// El turno de prácticas en pantalla. Una sola cosa a la vez y cada una en su sitio.
// Quien enseña habla en una caja con su cara. La caja busca hueco arriba o abajo, entre las piezas del marcador, y nunca encima de lo que se señala ni de quien juega.
// Cuando ya se ha leído lo que hay que hacer, la caja se recoge en una tira corta con el objetivo y la tecla, para dejar la sala libre.
// La ficha de lo nuevo es un momento aparte. Para el juego, ocupa el centro y lleva dentro lo que dice quien enseña, así no hay dos cajas pisándose.
// Los círculos se calculan al pintar, con la cámara de este mismo fotograma. Las piezas del marcador salen de HUD_POS, que publica el marcador.
'use strict';
// Lo que pinta el tutorial en cada fotograma, para que la prueba mire si algo se pisa o se corta.
let TUTO_CAJAS = { cajas: [], textos: [] }, TUTO_SITIO = null;
const TUTO_LH = (tam) => tamMin(tam) + 5;

// ----- dónde está cada pieza del marcador -----
// [x, y, radio] del centro de la pieza, tal como lo publica el marcador en HUD_POS este fotograma (src/hud.js). Si falta la pieza, no hay círculo.
// Las piezas anchas traen además ancho y alto, [x, y, radio, ancho, alto], y se rodean con un rectángulo de esquinas redondas.
function tutoHud(id, i) {
  if (typeof HUD_POS === 'undefined' || !HUD_POS) return null; let p = HUD_POS[id]; if (Array.isArray(p) && Array.isArray(p[0])) p = p[i || 0];
  return Array.isArray(p) && p.length >= 3 && isFinite(p[0]) && isFinite(p[1]) && isFinite(p[2]) ? p : null;
}
// Lo que ocupa el marcador, en rectángulos. La caja de quien habla no puede caer encima de nada de esto.
function tutoObstaculos(ui) {
  const o = [], cuad = (p, k) => { if (!p) return; if (p.length >= 5 && isFinite(p[3]) && isFinite(p[4])) { o.push({ x: p[0] - p[3] / 2 - 2, y: p[1] - p[4] / 2 - 2, w: p[3] + 4, h: p[4] + 4, k: k || 'hud' }); return; }      /* si el marcador da ancho y alto, la pieza ocupa justo eso */
    const hy = p[2] <= 36 ? p[2] : Math.min(p[2], p[1] < 44 ? p[1] + 2 : VH - p[1] < 44 ? VH - p[1] + 2 : 13); o.push({ x: p[0] - p[2], y: p[1] - hy, w: p[2] * 2, h: hy * 2, k: k || 'hud' }); };      /* el radio de HUD_POS es la mitad del ancho. Lo redondo ocupa su círculo. Lo ancho es una tira plana. Pegada a un borde llega hasta él, y suelta, como la etiqueta de BUSCAS, mide 26 de alto */
  if (typeof HUD_POS !== 'undefined' && HUD_POS) for (const k in HUD_POS) { const v = HUD_POS[k]; if (Array.isArray(v) && Array.isArray(v[0])) v.forEach(q => cuad(q)); else if (Array.isArray(v) && v.length >= 3) cuad(v); }      /* cada pieza del marcador, de HUD_POS */
  if (ui.dedos) { o.push({ x: 36, y: VH - 116, w: 76, h: 76, k: 'palo' });      // donde descansa el palo de mover
    if (G.t < 60) { const D = disposicion(true), cx = D.fz[2].x - D.fz[2].r - 90; o.push({ x: cx - 110, y: VH - 30, w: 220, h: 26, k: 'hud' }); } }      // la pista de apuntar que enseña el marcador el primer minuto
  if (ui.leccion) { const L = ui.leccion, cu = L.cuenta ? L.cuenta() : '', w = Math.max(kancho(tutoLeccionTxt(L), 11, 'Goldman') + kancho(L.t, 15, 'Goldman') + 40, cu ? kancho(cu, 13, 'ChakraB') + 30 : 0); o.push({ x: VW / 2 - w / 2 - 3, y: 2, w: w + 6, h: (cu ? 44 : 26) + 6, k: 'leccion' }); }
  return o;
}
// La etiqueta de la caja de arriba. LECCIÓN 2 DE 5 en el tutorial y PRACTICE en la práctica del bestiario.
function tutoLeccionTxt(L) { return L.practica ? 'PRACTICE' : 'LECCIÓN ' + L.n + ' DE ' + (L.de || 5); }
const tutoPisa = (a, b, m) => { m = m || 0; return Math.max(0, Math.min(a.x + a.w, b.x + b.w) + m - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) + m - Math.max(a.y, b.y)); };

// ----- lo que se señala -----
// d es una descripción: { mon }, { hud, i }, { grupo } o { mundo: [x, y, radio en metros] }. Devuelve el círculo en la pantalla o, si queda fuera, el borde por donde está.
function tutoFoco(d, ui) {
  if (!d) return null;
  if (d.hud) { const p = tutoHud(d.hud, d.i); if (!p) return null;
    if (p.length >= 5 && isFinite(p[3]) && isFinite(p[4])) { const m = p[4] < 20 ? 2 : 4, x0 = Math.max(3, p[0] - p[3] / 2 - m), y0 = Math.max(3, p[1] - p[4] / 2 - m), x1 = Math.min(VW - 3, p[0] + p[3] / 2 + m), y1 = Math.min(VH - 3, p[1] + p[4] / 2 + m); return { rr: [x0, y0, x1 - x0, y1 - y0], fino: p[4] < 20 }; }      /* lo ancho se abraza con un rectángulo con margen, sin salirse de la pantalla */
    return { c: [p[0], p[1], Math.max(20, p[2] + 5)] }; }      // un poco más grande que la pieza, para que el aro la rodee y no la tape
  let x, y, r;
  if (d.mon) { const m = d.mon; if (m.muerto) return null; const T = TIPOS[m.t], p = pies(m.x, m.y, m.z || 0); x = p[0] - CX; y = p[1] - CY - T.alto * 0.5; r = Math.max(T.alto * 0.55, T.r * M.PXM) + 9; }
  else if (d.grupo) { const g = d.grupo; if (g.fuera) return null; const p = pies(g.x, g.y, 0.6); x = p[0] - CX; y = p[1] - CY; r = 24; }
  else if (d.mundo) { const p = pies(d.mundo[0], d.mundo[1], 0.4); x = p[0] - CX; y = p[1] - CY; r = d.mundo[2] * M.PXM; }
  else return null;
  if (x > 10 && x < VW - 10 && y > 10 && y < VH - 10) return { c: [x, y, r] };
  const bx = clamp(x, 22, VW - 22), by = clamp(y, 22, VH - 22); return { borde: [bx, by, Math.atan2(y - by, x - bx)] };
}
// El aro que señala, con su flecha. La flecha viene del lado de la pantalla donde hay sitio.
function tutoAro(f, ui) {
  const ctx = UI_CTX;
  if (f.borde) { const [x, y, a] = f.borde, p = Math.sin(ui.t * 6) * 3; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.translate(p, 0); ctx.fillStyle = K.borde; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-8, -13); ctx.lineTo(-8, 13); ctx.closePath(); ctx.fill(); ctx.fillStyle = K.naranja; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-5, -9); ctx.lineTo(-5, 9); ctx.closePath(); ctx.fill(); ctx.restore(); return; }
  if (f.rr) {      /* el rectángulo no crece ni encoge, para no pisar lo que rodea. Late el color y se mueve la flecha */
    const [x, y, w, h] = f.rr, on = Math.floor(ui.t * 3) % 2, p = Math.round(Math.sin(ui.t * 5) * 2);
    tutoRR(x, y, w, h, Math.min(6, h / 2)); ctx.lineWidth = f.fino ? 3 : 4; ctx.strokeStyle = K.borde; ctx.stroke(); ctx.lineWidth = f.fino ? 1.5 : 2; ctx.strokeStyle = on ? K.naranja : K.amarillo; ctx.stroke();
    const fl = f.fl || tutoSitioFlecha(f, []); if (!fl.t) return; const [tx, ty, a] = fl.t;      /* la punta toca el borde del rectángulo por el lado donde no hay otra pieza */
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(a); ctx.translate(-p - 1, 0); ctx.fillStyle = K.borde; ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(-13, -10); ctx.lineTo(-13, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = K.naranja; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, -7); ctx.lineTo(-11, 7); ctx.closePath(); ctx.fill(); ctx.restore(); return; }
  const [fx, fy, fr] = f.c, p = Math.sin(ui.t * 5) * 2, r = fr + p;
  ctx.lineWidth = 5; ctx.strokeStyle = K.borde; ctx.beginPath(); ctx.arc(fx, fy, r, 0, 6.2832); ctx.stroke(); ctx.lineWidth = 2.5; ctx.strokeStyle = K.naranja; ctx.beginPath(); ctx.arc(fx, fy, r, 0, 6.2832); ctx.stroke();
  const abajo = fy - fr < 34, ay = abajo ? fy + r + 10 : fy - r - 10, s = abajo ? -1 : 1;
  ctx.fillStyle = K.borde; ctx.beginPath(); ctx.moveTo(fx - 10, ay - 13 * s); ctx.lineTo(fx + 10, ay - 13 * s); ctx.lineTo(fx, ay + 3 * s); ctx.fill();
  ctx.fillStyle = K.naranja; ctx.beginPath(); ctx.moveTo(fx - 7, ay - 11 * s); ctx.lineTo(fx + 7, ay - 11 * s); ctx.lineTo(fx, ay); ctx.fill();
}
// Camino de un rectángulo con las esquinas redondas.
function tutoRR(x, y, w, h, r) { const ctx = UI_CTX; ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
// Dónde va la flecha de un rectángulo. Debajo si es del marcador de arriba y encima si es del de abajo. Si ahí hay otra pieza, a un lado.
// t es la punta y hacia dónde mira. b es lo que ocupa la flecha con su vaivén.
function tutoSitioFlecha(f, obst) {
  const [x, y, w, h] = f.rr, cx = clamp(x + w / 2, 14, VW - 14), cy = y + h / 2, arriba = cy < VH / 2;
  const deb = { t: [cx, y + h + 3, -Math.PI / 2], b: { x: cx - 11, y: y + h + 1, w: 22, h: 20 } }, enc = { t: [cx, y - 3, Math.PI / 2], b: { x: cx - 11, y: y - 21, w: 22, h: 20 } };
  const der = { t: [x + w + 3, cy, Math.PI], b: { x: x + w + 1, y: cy - 11, w: 20, h: 22 } }, izq = { t: [x - 3, cy, 0], b: { x: x - 21, y: cy - 11, w: 20, h: 22 } };
  const orden = arriba ? [deb, der, izq, enc] : [enc, der, izq, deb], suya = (o) => o.x + o.w / 2 > x && o.x + o.w / 2 < x + w && o.y + o.h / 2 > y && o.y + o.h / 2 < y + h;
  return orden.find(q => q.b.x >= 0 && q.b.y >= 0 && q.b.x + q.b.w <= VW && q.b.y + q.b.h <= VH && !obst.some(o => !suya(o) && tutoPisa(o, q.b) > 0)) || { t: null, b: null };      /* si no hay hueco sin tapar otra pieza, sin flecha. El rectángulo ya señala */
}
// Lo que ocupa el aro con su flecha. La caja de quien habla no puede caer encima.
function tutoCajaFoco(f) {
  if (f && f.rr) { const [x, y, w, h] = f.rr, b = (f.fl || tutoSitioFlecha(f, [])).b || { x: x - 3, y: y - 3, w: w + 6, h: h + 6 }, x0 = Math.min(x - 3, b.x), y0 = Math.min(y - 3, b.y); return { x: x0, y: y0, w: Math.max(x + w + 3, b.x + b.w) - x0, h: Math.max(y + h + 3, b.y + b.h) - y0, k: 'foco' }; }
  return !f || !f.c ? null : { x: f.c[0] - f.c[2] - 6, y: f.c[1] - f.c[2] - (f.c[1] - f.c[2] < 34 ? 6 : 28), w: f.c[2] * 2 + 12, h: f.c[2] * 2 + 34, k: 'foco' }; }
function tutoJugador() { if (!G || !G.J || G.J.oculto) return null; const p = pies(G.J.x, G.J.y, 0); return { x: p[0] - CX - 16, y: p[1] - CY - 46, w: 32, h: 48, k: 'jugador' }; }      // el físico mide 44 de alto sobre sus pies

// ----- texto apuntado -----
function tutoTx(s, x, y, tam, col, al, fu, caja) {
  const w = kancho(s, tam, fu || 'ChakraB'); ktx(s, x, y, tam, col, al, fu || 'ChakraB'); const x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  TUTO_CAJAS.textos.push({ s, x0, x1: x0 + w, y0: y, y1: y + tamMin(typeof tam === 'object' ? tam.px : tam), caja }); return w;
}
const tutoApunta = (id, x, y, w, h, k) => { TUTO_CAJAS.cajas.push({ id, x, y, w, h, k }); };
const tutoQuien = (q) => PERSONAJES[q] || PERSONAJES.souto;
const tutoColor = (q) => (q === 'varela' ? '#9fd0a0' : 'naranja');

// ----- entrada única: la llama ucapa -----
function ututo(ui) {
  const c = ui.capa; TUTO_CAJAS = { cajas: [], textos: [] }; if (!c) return; const ctx = UI_CTX, ed = ui.t - c.t0;
  const obst = tutoObstaculos(ui); for (const o of obst) tutoApunta('hud', o.x, o.y, o.w, o.h, o.k);
  if (c.oculta) { tutoSaltar(ui, c, obst, []); return; }
  if (c.ficha) { tutoFicha(c, ui, ed); return; }
  const f = tutoFoco(c.foco, ui); if (f && f.rr) f.fl = tutoSitioFlecha(f, obst); const cf = tutoCajaFoco(f), cj = tutoJugador();
  if (c.oscuro) { ctx.fillStyle = 'rgba(4,6,20,0.72)'; if (f && f.rr) { const [x, y, w, h] = f.rr; tutoRR(x, y, w, h, Math.min(6, h / 2)); ctx.rect(0, 0, VW, VH); ctx.fill('evenodd'); }      /* el hueco es el mismo rectángulo del aro, así lo que se explica queda entero a la luz */
    else if (f && f.c) { ctx.beginPath(); ctx.rect(0, 0, VW, VH); ctx.arc(f.c[0], f.c[1], f.c[2] + 4, 0, 6.2832, true); ctx.fill('evenodd'); } else ctx.fillRect(0, 0, VW, VH); }
  if (f) { tutoAro(f, ui); if (cf) tutoApunta('foco', cf.x, cf.y, cf.w, cf.h, 'foco'); }
  if (cj && !c.oscuro) tutoApunta('jugador', cj.x, cj.y, cj.w, cj.h, 'jugador');
  if (cj) cj.jug = true; const crit = [cf, c.oscuro ? null : cj].filter(Boolean), ocupado = [];
  if (c.para && c.espera === 'sigue') uzona('capa', 0, 0, VW, VH, 'sigue_capa');      // con el juego parado se sigue tocando donde sea
  const sb = tutoSaltar(ui, c, obst, crit); if (sb) ocupado.push(sb);
  if (tutoRecogida(c, ui)) tutoTira(c, ui, obst.concat(ocupado), crit); else tutoDialogo(c, ui, ed, obst.concat(ocupado), crit);
}
// Lo que se lee y luego se hace: pasado el tiempo de leerlo, la caja grande se va y queda la tira con el objetivo.
function tutoRecogida(c, ui) { if (c.espera === 'sigue' || !c.txt) return false; const n = conNombre(c.txt).length, pal = c.txt.split(' ').length; return ui.t - c.t0 > n / 70 + 1.4 + pal * 0.28; }

// El botón de saltar, para quien ya hizo el tutorial. En táctil arriba a la izquierda, bajo la vida. Con ratón abajo a la izquierda, donde no hay nada.
function tutoSaltar(ui, c, obst, crit) {
  if (!ui.tutorial || !c.saltar || c.ficha || G.eleccion) return null;      /* la pantalla de piezas es suya entera */
  const T = ktoque(), w = 100;
  let x = 12, y; if (ui.dedos) { y = 62; for (const o of obst) if (o.k === 'hud' && o.x < x + w && o.x + o.w > x && o.y < VH / 2) y = Math.max(y, o.y + o.h + 6); } else y = VH - T - 12;
  const r = { x, y, w, h: T, k: 'saltar' }; if (crit.some(q => tutoPisa(q, r) > 0)) return null;      // si tapa lo que se señala, este fotograma no sale
  kboton('t_saltar', x, y, w, T, 'SALTAR', ui, { tam: 14, accion: 't_saltar', fantasma: true }); tutoApunta('saltar', x, y, w, T, 'saltar'); return r;
}

// ----- dónde va una caja -----
// Prueba arriba y abajo, centrada y a los lados, ancha y estrecha. Puntúa lo que tapa de la sala y descarta lo que pisa al marcador.
// Lo que se señala y quien juega pesan mucho. La caja se queda donde estaba mientras no tape nada importante, para que no salte de un lado a otro.
function tutoHueco(clave, anchos, medir, obst, crit, ui, soloArriba) {
  // Sitio fijo. La caja va siempre arriba en el centro, bajo el marcador, y no persigue a quien juega. Solo baja abajo si arriba tapa lo que se señala.
  const foco = crit.filter(q => !q.jug), sobre = 11; let arriba = null, abajo = null;
  for (const w of anchos) { const h = medir(w), x = Math.round(VW / 2 - w / 2); let yA = 14, yB = VH - 6;
    for (const o of obst) { if (o.x >= x + w + 4 || o.x + o.w <= x - 4) continue; if (o.y + o.h / 2 < VH / 2) yA = Math.max(yA, o.y + o.h + sobre + 4); else yB = Math.min(yB, o.y - 6); }
    yB -= h + 12; const prueba = (y, lado) => { if (y < sobre + 2 || y + h > VH - 4) return null; const r = { x, y: y - sobre, w, h: h + sobre + 12 }; if (obst.some(o => tutoPisa(o, r) > 0)) return null; return { k: lado + ':' + w, lado, x, y, w, h, malo: foco.reduce((a, q) => a + tutoPisa(q, r, 4), 0) }; };
    const pa = prueba(yA, 'arriba'), pb = !soloArriba && yB > yA + h ? prueba(yB, 'abajo') : null;      /* de todos los anchos, arriba el que acaba más arriba y abajo el que empieza más abajo, para dejar libre la sala. A 844x390 el botón Haz sube a media altura y la caja ancha caía en medio de la sala */
    if (pa && (!arriba || pa.y + pa.h < arriba.y + arriba.h - 2)) arriba = pa; if (pb && (!abajo || pb.y > abajo.y + 2)) abajo = pb; }
  const antes = TUTO_SITIO && TUTO_SITIO.clave === clave ? TUTO_SITIO.lado : null;
  let mejor = arriba && !arriba.malo ? arriba : abajo && !abajo.malo ? abajo : arriba || abajo; if (!mejor) return null;
  if (antes && antes !== mejor.lado) { const a = antes === 'arriba' ? arriba : abajo; if (a && !a.malo) mejor = a; }      /* dentro del mismo paso no cambia de sitio */
  TUTO_SITIO = { clave, k: mejor.k, x: mejor.x, lado: mejor.lado }; return mejor;
}

// ----- etiquetas sobre el canto de una caja -----
// La de la izquierda dice quién habla. La de la derecha dice qué tocar: azul si hay que hacer algo, apagada si solo es para seguir leyendo.
// Si las dos no caben en el canto de arriba, la de la derecha baja al canto de abajo. Devuelve si bajó.
function tutoEtiquetas(x, y, w, h, izq, colIzq, der, colDer, caja, ui, xi, abajo) {
  xi = xi || 12; const ctx = UI_CTX, wi = izq ? kancho(izq, KE.dato) + 20 : 0, wd = der ? kancho(der, KE.dato) + 20 : 0, baja = !!der && (abajo || tutoBaja(w, izq, der, xi)), yd = baja ? y + h - 10 : y - 10;
  if (izq) { ketiqueta(izq, x + xi, y - 10, colIzq); TUTO_CAJAS.textos.push({ s: izq, x0: x + xi, x1: x + xi + wi, y0: y - 10, y1: y + 10, caja }); }
  if (der) { const xd = x + w - 12 - wd, late = colDer === 'azul' && Math.floor(ui.t * 2.5) % 2; kpoli(xd - 1, yd - 1, wd + 2, 22, 4, 3); ctx.fillStyle = K.borde; ctx.fill(); kpoli(xd, yd, wd, 20, 4, 3); ctx.fillStyle = colDer === 'azul' ? (late ? K.azul2 : K.azul) : K.apagado; ctx.fill();
    ktx(der, xd + wd / 2, yd + 3, KE.dato, colDer === 'azul' ? '#ffffff' : K.hielo, 'center', 'Goldman'); TUTO_CAJAS.textos.push({ s: der, x0: xd, x1: xd + wd, y0: yd, y1: yd + 20, caja }); }
  return baja;
}
const tutoBaja = (w, izq, der, xi) => !!der && (xi || 12) + 2 + (izq ? kancho(izq, KE.dato) + 20 : 0) + 16 + kancho(der, KE.dato) + 20 > w - 10;

// ----- la caja de quien habla -----
// Baja de cara pequeña, texto a su lado y las etiquetas en los cantos, para que ocupe lo justo y quepa entre el marcador y quien juega.
function tutoDialogo(c, ui, ed, obst, crit) {
  if (!c.txt || !String(c.txt).trim()) return;      /* Sin texto no hay caja */
  const ctx = UI_CTX, q = c.quien || 'souto', P = tutoQuien(q), txt = conNombre(c.txt), tam = 14, lh = TUTO_LH(tam), izq = 60, vivo = c.espera === 'sigue' && !c.para;
  const eti = (P.n + ' · ' + P.cargo).toUpperCase(), der = c.espera !== 'sigue' ? c.pide : ui.dedos ? 'TOCA PARA SEGUIR' : 'ENTER PARA SEGUIR';
  const lineas = (w) => klineas(txt, w - izq - 14, tam, 'ChakraB'), medir = (w) => Math.max(58, 24 + lineas(w).length * lh) + (tutoBaja(w, eti, der, izq - 4) ? 11 : 0);      /* arriba queda sitio para la etiqueta del nombre */
  const anchos = [Math.min(640, VW - 24), Math.min(640, VW - 140), Math.min(540, VW - 40), Math.min(460, VW - 40), Math.min(380, VW - 40), 300];      /* VW - 140 cabe junto al botón de saltar. La de 300 es la estrecha que cabe a un lado de quien juega */
  const s = tutoHueco(c, anchos, medir, obst, crit, ui); if (!s) return;
  /* La caja se estrecha hasta su línea más larga, centrada en el sitio que eligió tutoHueco. Así no queda medio cuadro vacío a la derecha */
  let { x, y, w } = s; { const ls0 = lineas(w); ctx.font = kfu(tam, 'ChakraB'); const lw = Math.max(...ls0.map(l => ctx.measureText(l).width)), w2 = Math.round(Math.max(izq + lw + 14, (izq - 4) + kancho(eti, KE.dato) + 20 + 16 + (der ? kancho(der, KE.dato) + 20 + 12 : 0), 240));
    if (w2 < w && lineas(w2).length === ls0.length) { x += Math.round((w - w2) / 2); w = w2; } }
  const ls = lineas(w), baja = tutoBaja(w, eti, der, izq - 4), h = s.h - (baja ? 11 : 0), col = tutoColor(q), n = Math.floor(ed * 70), entero = n >= txt.length;
  kcaja(x, y, w, h, { col }); tutoApunta('dialogo', x, y - 11, w, h + 11 + (baja ? 11 : 0), 'dialogo');
  uretrato(q, x + 9, y + Math.round((h - 42) / 2), 42, !entero && Math.floor(ed * 7) % 2 === 0);
  const ty = y + Math.max(15, Math.round((h - ls.length * lh) / 2) + 3); let k = 0; ls.forEach((l, j) => { const parte = l.slice(0, Math.max(0, n - k)); if (parte) tutoTx(parte, x + izq, ty + j * lh, tam, '#ffffff', 'left', 'ChakraB', 'dialogo'); k += l.length + 1; });
  if (vivo && c.lectura) { const u = clamp(ed / c.lectura, 0, 1), bw = w - izq - 12; ctx.fillStyle = K.apagado; ctx.fillRect(x + izq, y + h - 5, bw, 2); ctx.fillStyle = col === 'naranja' ? K.naranja : col; ctx.fillRect(x + izq, y + h - 5, Math.round(bw * u), 2); }      // lo que falta para que siga sola
  tutoEtiquetas(x, y, w, h, eti, col, entero || c.espera !== 'sigue' ? der : null, c.espera !== 'sigue' ? 'azul' : 'apagado', 'dialogo', ui, izq - 4);
  if (c.espera === 'sigue' && !c.para && (!ui.dedos || s.lado === 'arriba')) uzona('capa', x, y - 10, w, h + 10, 'sigue_capa');      // en táctil solo recoge toques arriba, lejos de los pulgares
}

// ----- la tira del objetivo -----
function tutoTira(c, ui, obst, crit) {
  const obj = c.obj || c.txt, pide = c.pide, tam = 14, lh = TUTO_LH(tam), et = 'TU TURNO';
  const medir = (w) => 22 + klineas(obj, w - 24, tam, 'ChakraB').length * lh + (tutoBaja(w, et, pide) ? 11 : 0);
  const ancho = Math.min(VW - 40, Math.max(kancho(obj, tam, 'ChakraB') + 30, 14 + kancho(et, KE.dato) + 20 + 16 + (pide ? kancho(pide, KE.dato) + 20 : 0) + 12));
  const s = tutoHueco('tira:' + obj, [ancho, Math.min(ancho, 380)], medir, obst, crit, ui); if (!s) return;
  const { x, y, w } = s, baja = tutoBaja(w, et, pide), h = s.h - (baja ? 11 : 0); kcaja(x, y, w, h, { col: 'azul', c: 6 }); tutoApunta('tira', x, y - 11, w, h + 11 + (baja ? 11 : 0), 'tira');
  klineas(obj, w - 24, tam, 'ChakraB').forEach((l, j) => tutoTx(l, x + 12, y + 14 + j * lh, tam, '#ffffff', 'left', 'ChakraB', 'tira'));
  tutoEtiquetas(x, y, w, h, et, 'amarillo', pide, 'azul', 'tira', ui);
}

// ----- la ficha de lo nuevo -----
// El bicho en grande, su nombre de verdad y su apodo, qué es, cómo se le gana y un dato. Debajo, quien enseña lo comenta. Mide lo que necesita y nunca corta.
function tutoFicha(c, ui, ed) {
  /* La tarjeta mide lo que su texto. Aire de KM.pad a los cuatro lados, 4 más bajo cada etiqueta montada en el canto.
     Arriba la vitrina y el texto, centrados uno con otro. Abajo quien lo dice, su cara y su frase centradas en su fila. Sin raya de color junto a la cita.*/
  const F = FICHA_TUTO[c.ficha]; if (!F) return; const ctx = UI_CTX, u = clamp(ed / 0.25, 0, 1), q = c.quien || 'souto', P = KM.pad;
  ctx.save(); ctx.globalAlpha = u; ctx.fillStyle = 'rgba(4,6,20,0.8)'; ctx.fillRect(0, 0, VW, VH); ctx.restore();      // velo entero: la sala queda quieta detrás
  uzona('capa', 0, 0, VW, VH, 'sigue_capa');
  const wMax = Math.min(600, VW - 28), vw = wMax < 520 ? 100 : 118, tx0 = P + vw + P + 4, cu = KE.cuerpo, lc = TUTO_LH(13), lq = TUTO_LH(14), cara = 38;
  const nom = F.real.toUpperCase(), sig = ui.dedos ? 'TOCA PARA SEGUIR' : 'ENTER PARA SEGUIR', eti = 'NUEVO EN EL CUADERNO';
  const mide = (ls, tam) => { ctx.font = kfu(tam, 'ChakraB'); return ls.reduce((m, l) => Math.max(m, ctx.measureText(l).width), 0); };
  const parte = (tw) => { const cuerpo = []; for (const l of F.l) for (const ln of klineas(l, tw, 13, 'ChakraB')) cuerpo.push(ln); return { cuerpo, lore: klineas(F.lore, tw, cu) }; };
  let T = parte(wMax - tx0 - P); const nw = (typeof pancho === 'function' ? pancho(trK(nom), Math.round(tamMin(20) * 1.3)) : kancho(nom, 20, 'Goldman'));
  const tw = Math.ceil(Math.max(nw, kancho(F.apodo, 13, 'ChakraB'), mide(T.cuerpo, 13), mide(T.lore, cu)));
  const diceTxt = conNombre(c.txt || ''), diceUna = Math.ceil(kancho(diceTxt, 14, 'ChakraB'));
  const minEti = Math.max(kancho(eti, KE.dato) + 60, kancho(sig, KE.dato) + 60);
  const w = Math.round(Math.min(wMax, Math.max(tx0 + tw + P, P + cara + P + Math.min(diceUna, wMax - 2 * P - cara - P) + P, minEti)));
  T = parte(w - tx0 - P); const dice = klineas(diceTxt, w - 2 * P - cara - P, 14, 'ChakraB');
  const cabH = 24 + lc, textoH = cabH + KM.gap + T.cuerpo.length * lc + (T.lore.length ? 6 + T.lore.length * lc : 0) - 5, arribaH = Math.max(Math.round(vw * 0.9), textoH);
  const pieH = Math.max(cara, dice.length * lq - 5), h = P + 4 + arribaH + P + 1 + P + pieH + P + 4, x = Math.round(VW / 2 - w / 2), y = Math.round(Math.max(14, (VH - h) / 2) + (1 - u) * 16);
  ctx.save(); ctx.globalAlpha = u;
  kcaja(x, y, w, h, { col: 'azul' }); ketiqueta(eti, x + P, y - 10, 'azul'); tutoApunta('ficha', x, y - 11, w, h + 11, 'ficha'); TUTO_CAJAS.textos.push({ s: eti, x0: x + P, x1: x + P + kancho(eti, KE.dato) + 20, y0: y - 10, y1: y + 10, caja: 'ficha' });
  // la vitrina con el bicho, la misma sala de píxeles que el bestiario
  const vx = x + P, vy = y + P + 4, vh = arribaH; ctx.save(); kpoli(vx, vy, vw, vh, 6, 0); ctx.clip();
  if (typeof b17Fondo === 'function') b17Fondo(ctx, vx, vy, vw, vh, vy + Math.round(vh * 0.8), ui.t, '#19b4ff'); else { ctx.fillStyle = '#04071a'; ctx.fillRect(vx, vy, vw, vh); }
  const fr = ucuadroFicha(c.ficha) || (M.frames[c.ficha + '_q'] ? c.ficha + '_q' : c.ficha + '_m0'), fm = M.frames[fr]; if (fm) { const esc = Math.max(1, Math.min(4, Math.floor(Math.min((vw - 36) / fm.w, (vh * 0.8 - 14) / fm.h)))); ctx.imageSmoothingEnabled = false; usprite(fr, vx + vw / 2, vy + Math.round(vh * 0.8) + Math.round(Math.sin(ui.t * 2.4) * 2), esc); }
  ctx.restore(); kpoli(vx, vy, vw, vh, 6, 0); ctx.strokeStyle = K.azul3; ctx.lineWidth = 2; ctx.stroke();
  // nombre, apodo y lo que es, centrados en alto con la vitrina
  const tx = x + tx0; let yy = vy + Math.round((arribaH - textoH) / 2); const nw2 = krot(nom, tx, yy, 20, { col: 'azul' }) || nw; TUTO_CAJAS.textos.push({ s: nom, x0: tx, x1: tx + nw2, y0: yy, y1: yy + 20, caja: 'ficha' });
  tutoTx(F.apodo, tx, yy + 24, 13, K.gris, 'left', 'ChakraB', 'ficha'); yy += cabH + KM.gap;
  for (const ln of T.cuerpo) { tutoTx(ln, tx, yy, 13, K.hielo, 'left', 'ChakraB', 'ficha'); yy += lc; } if (T.lore.length) yy += 6; for (const ln of T.lore) { tutoTx(ln, tx, yy, cu, K.amarillo, 'left', 'ChakraB', 'ficha'); yy += lc; }
  // lo que dice quien enseña, en su fila, con la cara y la frase centradas en alto
  const fy = vy + arribaH + P; ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x + P, fy, w - 2 * P, 1);
  const f0 = fy + 1 + P; uretrato(q, x + P, f0 + Math.round((pieH - cara) / 2), cara, false); const qy = f0 + Math.round((pieH - (dice.length * lq - 5)) / 2) - 1;
  const n = Math.floor(Math.max(0, ed - 0.3) * 70); let k = 0; dice.forEach((l, j) => { const pa = l.slice(0, Math.max(0, n - k)); if (pa) tutoTx(pa, x + P + cara + P, qy + j * lq, 14, '#ffffff', 'left', 'ChakraB', 'ficha'); k += l.length + 1; });
  ctx.restore(); tutoEtiquetas(x, y, w, h, null, null, sig, 'apagado', 'ficha', ui, P, true);      /* la etiqueta de seguir va abajo a la derecha, montada en el canto */
  const ch = TUTO_CAJAS.cajas.find(q => q.k === 'ficha'); if (ch) ch.h += 11;
}
