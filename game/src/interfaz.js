// Todo lo que se pinta en el lienzo 2D: marcador, menús, cuaderno, pausa, final y la capa del tutorial.
// Cada fotograma se apuntan en UIZ las zonas que se pueden pulsar. principal.js las consulta.
'use strict';
const UIZ = [];
let ATLAS_IMG = null, ATLAS_IMGS = [], ATLAS_COMPLETO = false, UI_CTX = null, UI_T = 0;
// La imagen de la página del atlas donde vive el cuadro f. Sin p es la 0, que es ATLAS_IMG. Null si esa página aún no ha llegado.
function atlasImg(f) { return f && f.p ? ATLAS_IMGS[f.p] || null : ATLAS_IMG; }
const U_AMBAR = '#ffc45a';
const U_FAM = ['#ffc45a', '#7fe39a', '#c79bff', '#9fb4c8', '#9fe8ff'], U_RAR = ['#c9c2d6', '#8fd0ff', '#d59bff', '#ffd966'];
const css = (c, a) => 'rgba(' + c.map(v => Math.round(v * 255)).join(',') + ',' + (a === undefined ? 1 : a) + ')';

// ----- dónde está cada mando. Lo usan el dibujo y las entradas -----
function disposicion(dedos) {
  if (!dedos) return { esq: null, fz: null, tec: null, ulti: null, pausa: null };
  /* Mandos del pulgar derecho. Un solo conjunto alrededor del dash. El dash en la esquina, las tres fuerzas en un anillo partido en tres
     a su alrededor, y la técnica y el Haz como dos satélites en los extremos del anillo. k mantiene los tamaños en CSS en pantallas pequeñas */
  const k = Math.max(1, 1.08 / (window.ESC_CSS || 1.08)), ex = VW - Math.round(60 * k), ey = VH - Math.round(56 * k), r0 = Math.round(46 * k), r1 = Math.round(108 * k), rS = Math.round(156 * k);
  const pol = (ang, r) => ({ x: Math.round(ex + Math.cos(ang) * r), y: Math.round(ey - Math.sin(ang) * r) }), G_ = Math.PI / 180;
  const fz = [[90, 123], [125.5, 158.5], [161, 194]].map(([a0, a1]) => Object.assign(pol((a0 + a1) / 2 * G_, (r0 + r1) / 2), { r: Math.round(26 * k), cx: ex, cy: ey, r0, r1, a0: a0 * G_, a1: a1 * G_ }));
  return { esq: { x: ex, y: ey, r: Math.round(36 * k) }, fz, tec: Object.assign(pol(158 * G_, rS), { r: Math.round(25 * k) }), ulti: Object.assign(pol(112 * G_, rS), { r: Math.round(25 * k) }), pausa: { x: 182, y: 4, w: Math.round(48 * k), h: Math.round(48 * k * 0.92) }, k };      /* la pausa, justo a la derecha de la ficha del físico */
}
// ¿Cae el punto dentro de un mando? Los del anillo se miran por ángulo y radio.
function enMando(b, x, y, m) { if (b.a0 === undefined) return Math.hypot(x - b.x, y - b.y) < b.r + (m || 8); const dx = x - b.cx, dy = b.cy - y, d = Math.hypot(dx, dy); let a = Math.atan2(dy, dx); if (a < -Math.PI / 2) a += 2 * Math.PI; const ma = (m || 0) / Math.max(d, 1); return d > b.r0 - (m || 0) && d < b.r1 + (m || 0) && a > b.a0 - ma && a < b.a1 + ma; }

// ----- utilidades de dibujo -----
// El marcador usa el mismo kit que los menús. Estas cuatro se quedan como atajos con la letra y la caja del kit.
// utx pinta con filo marino para leerse encima de la sala. Goldman para cifras y rótulos, Chakra para frases.
function utx(s, x, y, c, tam, al, titulo) { ktxF(s, x, y, tam || 13, c || K.hielo, al, titulo || /^[0-9.,:/ +-]*$/.test(s) ? 'Goldman' : 'ChakraB'); }
// Parte un texto en líneas que quepan en w. Devuelve las líneas.
function ulineas(s, w, tam) { return klineas(s, w, tam || 13, 'ChakraB'); }
function uparrafo(s, x, y, w, c, tam, alto, max) {
  const ls = ulineas(s, w, tam); let n = 0;
  for (const l of ls) { if (max && n >= max) break; utx(l, x, y + n * (alto || (tam || 13) + 3), c, tam); n++; }
  return y + n * (alto || (tam || 13) + 3);
}
function uzona(id, x, y, w, h, accion) { UIZ.push({ id, x, y, w, h, accion }); }
// Un cuadro del atlas en el lienzo 2D. Centrado abajo en (x, y). Con silueta se pinta en negro.
const SIL = {};
function usprite(nombre, x, y, esc, silueta, alfa) {
  const f = M.frames[nombre]; if (!f || !atlasImg(f)) return; const ctx = UI_CTX, w = f.w * esc, h = f.h * esc; ctx.globalAlpha = alfa === undefined ? 1 : alfa;
  if (silueta) {
    let c = SIL[nombre]; if (!c) { c = SIL[nombre] = document.createElement('canvas'); c.width = f.w; c.height = f.h; const q = c.getContext('2d'); q.drawImage(atlasImg(f), f.x, f.y, f.w, f.h, 0, 0, f.w, f.h); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#0c0914'; q.fillRect(0, 0, f.w, f.h); }
    ctx.drawImage(c, 0, 0, f.w, f.h, Math.round(x - w / 2), Math.round(y - h), w, h);
  } else ctx.drawImage(atlasImg(f), f.x, f.y, f.w, f.h, Math.round(x - w / 2), Math.round(y - h), w, h);
  ctx.globalAlpha = 1;
}
// El dibujo de cada fuerza. Forma además de color, para quien no distingue el ámbar del verde.
function uiconoFuerza(i, x, y, col, inst) {
  const ctx = UI_CTX; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1.5; ctx.beginPath();
  if (i === 0) { for (let q = 0; q <= 12; q++) { const px = x - 6 + q, py = y + Math.sin(q * 1.05) * 3; if (q) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); }
  else if (i === 1) { for (const dx of [-4, 0, 4]) { ctx.moveTo(x + dx + 3, y); ctx.arc(x + dx, y, 3, 0, 6.2832); } ctx.stroke(); }
  else { ctx.moveTo(x, y - 5); ctx.lineTo(x + 5, y); ctx.lineTo(x, y + 5); ctx.lineTo(x - 5, y); ctx.closePath(); ctx.stroke(); ctx.fillRect(x - 1, y - 1, 2, 2); }
}
const NOMBRE_CORTO = { emisor: 'Emitter', latigo: 'Whip', lanzaW: 'W launcher', laser: 'Laser', chorro: 'Jet', canonZ: 'Z cannon' };
function unombreInst(i) { return NOMBRE_CORTO[G.J.inst[i]] || ''; }
const CORTO = { laser: 'A continuous ray that grows on the same target', chorro: 'A long cone that chains. It doesn\'t bring the quarks', canonZ: 'It pushes and stuns. It doesn\'t transform', campo: 'Charged things drift in a circle for a few seconds', colimador: 'Two jaws crush a lane', tunel: 'You reappear nine metres further on', liana: 'The hook pulls you to a heavy hadron' };
function utextoPieza(mej, rar) { return mej.inst ? CORTO[mej.inst] : mej.tec ? CORTO[mej.tec] : textoMejora(mej, rar); }
function ullevadas() { return G.mejoras.map(q => ({ mej: MEJORAS.find(z => z.id === q.slice(0, -1)), rar: +q.slice(-1) })).filter(q => q.mej); }
function ureloj(seg) { seg = Math.max(0, Math.floor(seg)); return Math.floor(seg / 60) + ':' + String(seg % 60).padStart(2, '0'); }

// ===================== el marcador de la partida =====================
let HP_ESTELA = 1;
// La radio busca sitio sin tapar al jefe. Arriba en el centro es su sitio de siempre. Si el cuerpo del jefe cae debajo, porque quien juega
// está abajo y el jefe arriba, prueba abajo en el centro, a la izquierda y a la derecha, y se queda donde menos tape al jefe y a quien juega.
// Decide al empezar cada parte del mensaje y solo cambia a mitad si de verdad tapa al jefe, para no bailar.
function radioCajasJefe() {
  const R = []; if (!G.jefe) return R; const PX = M.PXM || 20;
  for (const m of G.mon) { if (m.muerto || !TIPOS[m.t] || !TIPOS[m.t].jefe) continue; const T = TIPOS[m.t], p = pies(m.x, m.y, 0), sx = p[0] - CX, sy = p[1] - CY, e = m.esc || 1, H = Math.max(60, (T.alto || 80) * e * 1.25 + (m.z || 0) * PX), Rr = Math.max((T.r || 2) * PX * 1.35, H * 0.55);
    R.push([sx - Rr, sy - H, Rr * 2, H + Rr * 0.35]); }
  return R;
}
function radioSitio(ui, w, tc) {
  const r = ui.radio, h = 56, y0 = G.jefe ? Math.max(64, G.jefe.yRadio || 0) : G.higgs ? 64 : 54; if (!r) return { x: Math.round(VW / 2 - w / 2), y: y0 };
  if (!G.jefe) return { x: Math.round(VW / 2 - w / 2), y: y0 };
  const abajo = VH - 66 - h, medio = Math.round(VH * 0.42);
  const cand = [{ k: 'arriba', x: VW / 2 - w / 2, y: y0 }, { k: 'abajo', x: VW / 2 - w / 2, y: abajo }, { k: 'izq', x: 8, y: medio }, { k: 'der', x: VW - w - 8, y: medio }];
  const jefe = radioCajasJefe(), pj = pies(G.J.x, G.J.y, 0), J = [pj[0] - CX - 26, pj[1] - CY - 70, 52, 80];
  const B = G.jefe, cartel = B && B.t0 !== undefined && G.t - B.t0 < (B.entra || 0) + 0.6 ? [0, VH - 150, VW, 64] : null;      /* el cartel con el nombre del jefe mientras entra (monstruos9.js) */
  const mundo = (typeof TXT_MUNDO !== 'undefined' ? TXT_MUNDO : []).filter(q => q.s && q.al > 0.05).map(q => { const tq = q.tam || 22, w2 = kancho(q.s, tq, 'Goldman') + 18; return [q.x - w2 / 2, q.y - 3, w2, tq + 8]; });
  const tapa = (a, b) => Math.max(0, Math.min(a[0] + a[2], b[0] + b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[1] + a[3], b[1] + b[3]) - Math.max(a[1], b[1]));
  const nota = (c) => { const q = [c.x, c.y - 12, w, h + 12]; let n = c.k === 'arriba' ? 0 : c.k === 'abajo' ? 900 : 1600; for (const b of jefe) n += 4 * tapa(q, b); for (const b of mundo) n += 3 * tapa(q, b); if (cartel) n += 5 * tapa(q, cartel); n += 2 * tapa(q, J); if (tc && c.k === 'der') n += 1e5; return n; };      /* en táctil la derecha es de los mandos */
  const parte = r.partes ? (() => { let ed = ui.t - r.t0, i = 0; while (i < r.partes.length - 1 && ed >= r.partes[i].d) { ed -= r.partes[i].d; i++; } return i; })() : 0;
  let S = r.sitio, cs = cand.map(c => [c, nota(c)]).sort((a, b) => a[1] - b[1]);
  if (!S || S.parte !== parte) S = r.sitio = { k: cs[0][0].k, parte, t: ui.t };
  else { const ya = cs.find(z => z[0].k === S.k); if (ya && ya[1] > 6000 && cs[0][1] < ya[1] * 0.5 && ui.t - S.t > 0.6) { S.k = cs[0][0].k; S.t = ui.t; } }
  const c = cand.find(z => z.k === S.k) || cand[0]; return { x: Math.round(c.x), y: Math.round(c.y), k: c.k };
}
function umarcador(ui) {
  const ctx = UI_CTX, J = G.J, t = G.t, D = disposicion(ui.dedos), tc = ui.dedos; HUD_POS = { fuerza: [] };      /* dónde está cada pieza este fotograma, para el tutorial */
  if (G.eleccion && !G.fin) { ueleccion(ui); return; }      /* la pausa de piezas es su propia pantalla: el marcador no asoma detrás */
  if (G.tramo && !G.fin) { const k = G.tramo, g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.35, VW / 2, VH / 2, VW * 0.72), rojo = k >= 3 ? 0.08 + 0.07 * Math.max(0, Math.sin(t * 2.2)) : 0;      // la sala se apaga por tramos de sigma y desde 3 late la luz de emergencia
    g.addColorStop(0, 'rgba(2,3,10,0)'); g.addColorStop(1, 'rgba(' + Math.round(40 * rojo / 0.15) + ',3,10,' + (0.1 * k + rojo).toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    if (t - (G.tTramo || -9) < 0.6) { ctx.fillStyle = 'rgba(0,0,0,' + (0.5 * (1 - (t - G.tTramo) / 0.6)).toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); } }      // apagón corto al cambiar de tramo
  // --- arriba a la izquierda: retrato, vida, energía, esquiva y piezas. El dibujo está en hud.js ---
  hficha(ui);
  // --- arriba en el centro: oleada o jefe ---
  if (ui.tutorial && ui.leccion) { const L = ui.leccion, cu = L.cuenta ? L.cuenta() : '', et = tutoLeccionTxt(L), w = Math.max(kancho(et, 11, 'Goldman') + kancho(L.t, 15, 'Goldman') + 40, cu ? kancho(cu, 13, 'ChakraB') + 30 : 0), x = Math.round(VW / 2 - w / 2);      // en el turno de prácticas manda la lección, no la oleada
    kcaja(x, 5, w, cu ? 44 : 26, { col: 'naranja', c: 6 }); ktx(et, x + 12, 10, 11, K.naranja, 'left', 'Goldman'); ktx(L.t, x + w - 12, 9, 15, '#ffffff', 'right', 'Goldman');
    if (cu) ktx(cu, VW / 2, 29, 13, K.amarillo, 'center', 'ChakraB'); }
  else if (G.higgs && G.higgs.tipo === 'cosmica') { const H = G.higgs, tw = kancho('COSMIC SHOWER', 12, 'Goldman'), w = Math.min(VW - 340, Math.round(tw + 30 + COSMICA_MEDIDAS * 8)), x = Math.round(VW / 2 - w / 2); kcaja(x, 5, w, 30, { col: 'naranja', c: 6 }); ktx('COSMIC SHOWER', x + 10, 9, 12, K.amarillo, 'left', 'Goldman');      // los muones de la lluvia se miden uno a uno
    for (let k = 0; k < COSMICA_MEDIDAS; k++) { kpoli(x + w - 10 - (COSMICA_MEDIDAS - k) * 8, 11, 6, 10, 2, 2); ctx.fillStyle = k < H.prog ? '#8fd8ff' : K.apagado; ctx.fill(); }
    ctx.fillStyle = K.naranja; ctx.fillRect(x + 10, 28, Math.round((w - 20) * (1 - (G.t - H.t0) / COSMICA_VENTANA)), 2); }
  else if (G.higgs) { const H = G.higgs, w = Math.round(kancho('HIGGS BOSON', 12, 'Goldman') + 34 + HIGGS_MEDIDAS * 16), x = Math.round(VW / 2 - w / 2); kcaja(x, 5, w, 30, { col: 'naranja', c: 6 }); ktx('HIGGS BOSON', x + 10, 9, 12, K.amarillo, 'left', 'Goldman');      // el Higgs se mide, no se mata
    for (let k = 0; k < HIGGS_MEDIDAS; k++) { kpoli(x + w - 14 - (HIGGS_MEDIDAS - k) * 16, 11, 12, 10, 2, 2); ctx.fillStyle = k < H.prog ? K.amarillo : K.apagado; ctx.fill(); }
    ctx.fillStyle = K.naranja; ctx.fillRect(x + 10, 28, Math.round((w - 20) * (1 - (G.t - H.t0) / HIGGS_VENTANA)), 2); }
  else if (G.jefe) ujefe(ui); else holeada(ui);      /* la oleada y cuánto falta para la siguiente, en hud.js */
  // --- arriba a la derecha: el detector ---
  udetector(VW - 158, 6, ui);
  if (typeof rhoMonitor === 'function') rhoMonitor(VW - 158, 6, ui);      
  // --- la radio: habla un jefe con su retrato ---
  if (ui.radio && (Array.isArray(ui.radio.txt) ? !ui.radio.txt.join('').trim() : !ui.radio.txt || !String(ui.radio.txt).trim())) ui.radio = null;      /* Una radio sin texto no abre caja */
  if (!ui.radio && ui.radioLuego && ui.radioLuego.length && G.radioOla !== G.oleada && !G.eleccion) { while (ui.radioLuego.length && ui.t - ui.radioLuego[0].t0 > 25) ui.radioLuego.shift(); const rl = ui.radioLuego.shift(); if (rl) { rl.t0 = ui.t; ui.radio = rl; } }
  if (ui.radio && !ui.radio.visto) { const k = (Array.isArray(ui.radio.txt) ? ui.radio.txt.join(' ') : String(ui.radio.txt)).replace(/\s+/g, ' ').trim();      /* en una partida ninguna línea de radio sale dos veces, venga de donde venga */
    if (!ui.tutorial && ui.radioDicho && ui.radioDicho.has(k)) ui.radio = null; else { if (ui.radioDicho) ui.radioDicho.add(k); ui.radio.visto = true; } }
  if (ui.radio && !ui.radio.partes && !ui.radio.pasa) { if (uradioCabe(ui.radio, ui)) ui.radio.pasa = true; else { (ui.radioLuego = ui.radioLuego || []).push(ui.radio); if (ui.radioLuego.length > 3) ui.radioLuego.shift(); ui.radio = null; } }
  if (ui.radio && !ui.radio.partes) { if (Array.isArray(ui.radio.txt)) ui.radio.txt = ui.radio.txt.join(' '); uradioPartes(ui.radio, Math.min(VW - 330, 360)); if (ui.radio.desde && ui.radio.partes.length) { ui.radio.partes = ui.radio.partes.slice(Math.min(ui.radio.desde, ui.radio.partes.length - 1)); ui.radio.dur = ui.radio.partes.reduce((a, q) => a + q.d, 0); }      /* la radio que corto un aviso sigue por donde iba (principal.js) */ if (!ui.radio.partes.length) ui.radio = null; }
  const rotJ = !!(G.jefe && G.jefe.rot && G.t - G.jefe.rot.t0 < 1.6); if (ui.radio && ui.radio.partes) { if (rotJ || G.eleccion) {      /* y mientras se elige pieza tambien espera. La radio no se pinta sobre la eleccion y antes el reloj seguia, asi que se perdian frases */ if (ui.radio.pausa === undefined) ui.radio.pausa = ui.t - ui.radio.t0; ui.radio.t0 = ui.t - ui.radio.pausa; } else ui.radio.pausa = undefined; }      /* mientras sale el rótulo de fase del jefe la radio espera, para no taparlo */
  // --- textos que flotan en la sala ---
  // los textos de la sala no se pisan ni tapan la radio ni la barra del jefe. Los números se agrupan, los rótulos salen una vez en un sitio limpio
  // y durante una ulti solo quedan los números. Primero se reservan la barra y la radio, luego los números, luego los rótulos y al final los avisos de principiante.
  { const ocup = [], enUlti = !!(G.ulti || G.uPrueba), RV = G.rotVisto || (G.rotVisto = {}), fu = (s) => /^[0-9.,:/ +-]*$/.test(s) ? 'Goldman' : 'ChakraB';
    const cabe = (r) => r[1] > 44 && r[1] + r[3] < VH - 50 && r[0] > 2 && r[0] + r[2] < VW - 2 && !ocup.some(o => r[0] < o[0] + o[2] && r[0] + r[2] > o[0] && r[1] < o[1] + o[3] && r[1] + r[3] > o[1]);
    const sitio = (s, x0, y, tam, siempre) => { const w = kancho(s, tam, fu(s)) + 8, h = tam + 4, x = clamp(x0, w / 2 + 4, VW - w / 2 - 4); for (const dy of [0, -15, 15, -30, 30, -45, 45]) { const r = [x - w / 2, y + dy - 2, w, h]; if (cabe(r)) { ocup.push(r); return [x - x0, dy]; } } if (siempre) ocup.push([x - w / 2, y - 2, w, h]); return siempre ? [x - x0, 0] : null; };
    if (G.jefe) ocup.push([VW / 2 - 165, 0, 330, Math.max(50, (G.jefe.yRadio || 0) - 4)]); if (!tc) ocup.push([VW / 2 - 200, VH - 62, 400, 62]); const duros = [[VW - 162, 0, 162, 82], [0, 0, 182, 66]]; { const rt = ui.tira; if (rt && ui.t - rt.t0 <= 3) { const tw = Math.min(380, VW - 330); duros.push([VW / 2 - tw / 2 - 4, ((G.jefe || G.higgs) ? 84 : 70) - 14, tw + 8, 96]); } } for (const q of duros) ocup.push(q);      /* La sigma con su cartel SEEKING, la vida y el aviso NEW */      /* los rotulos de la sala no caen debajo de la barra de armas */
    if (ui.radio && ui.radio.partes && ui.t - ui.radio.t0 < ui.radio.dur && !G.eleccion) { const w = Math.min(VW - 330, 360); const RS = radioSitio(ui, w, tc); const nl = Math.max(...ui.radio.partes.map(P => klineas(conNombre(P.t), w - 66, 13, 'ChakraB').length)); ocup.push([RS.x - 8, RS.y - 24, w + 16, 24 + Math.max(46, nl * 18 + 17) + 10]); }      /* se reserva la caja entera de la radio, con todas sus líneas. Antes se reservaba solo la primera y los rótulos caían sobre la segunda */
    // los rótulos que ya tienen sitio lo reservan antes que nadie. No suben: salen quietos en su sitio limpio y se apagan
    const rot = []; for (const x of G.textos) { if (/^[0-9]+$/.test(x.txt)) continue;
      if (x.ok === undefined) { const v = RV[x.txt]; x.ok = !(v && v.o !== x && (t - v.t < 12 || x.txt.length > 18)); if (x.ok) RV[x.txt] = { o: x, t }; else if (v && G.textos.includes(v.o) && v.o.ok) { v.o.t0 = Math.max(v.o.t0, x.t0); v.t = t; } }      /* si se repite mientras sigue en pantalla, el que ya está dura más */
      if (!x.ok || enUlti) continue; const p = pies(x.x, x.y, 2.2), w = kancho(x.txt, 14, fu(x.txt)) + 8; rot.push({ x, sx: p[0] - CX, sy: p[1] - CY, w });
      if (x.dy !== undefined) ocup.push([p[0] - CX + x.dx - w / 2, p[1] - CY + x.dy - 2, w, 18]); }
    // números de daño: los que caen juntos en pantalla se suman en uno más grande
    const cl = []; for (const x of G.textos) { if (!/^[0-9]+$/.test(x.txt)) continue; const p = pies(x.x, x.y, 2.2), sx = p[0] - CX, sy = p[1] - CY, v = x.n !== undefined ? x.n : +x.txt, c = cl.find(c => Math.abs(c.x - sx) < 50 && Math.abs(c.y - sy) < 30);
      if (c) { c.v += v; c.n++; if (x.t0 > c.t0) { c.t0 = x.t0; c.col = x.col; c.x = sx; c.y = sy; } } else cl.push({ x: sx, y: sy, v, t0: x.t0, col: x.col, n: 1 }); }
    if (!(ui.guarda && !ui.guarda.ajustes.numeros)) for (const c of cl) { const u = clamp((t - c.t0) / 0.7, 0, 1), tam = c.n > 1 || c.v >= 100 ? 19 : 16, txt = String(Math.round(c.v)), y = c.y - 16 * u, d = sitio(txt, c.x, y, tam, true); utx(txt, Math.round(c.x + d[0]), Math.round(y + d[1]), css(c.col, (1 - u * u).toFixed(2)), tam, 'center'); }
    // los rótulos nuevos buscan un sitio limpio. Si no lo hay, no salen. Cuatro como mucho a la vez
    let nr = 0; for (const R of rot) { const x = R.x; if (nr >= 4) break; if (x.dy === undefined) { const d = sitio(x.txt, R.sx, R.sy - 8, 14, false); if (d === null) { x.ok = false; continue; } x.dx = d[0]; x.dy = d[1] - 8; }
      const u = clamp((t - x.t0) / 0.7, 0, 1); { const rx = clamp(R.sx + x.dx, R.w / 2 + 4, VW - R.w / 2 - 4), ry = R.sy + x.dy; if (duros.some(o => rx - R.w / 2 < o[0] + o[2] && rx + R.w / 2 > o[0] && ry - 2 < o[1] + o[3] && ry + 16 > o[1])) continue; utx(x.txt, Math.round(rx), Math.round(ry), css(x.col, Math.min(1, 1.6 * (1 - u * u)).toFixed(2)), 14, 'center'); } nr++; }
    // avisos de principiante. Nunca en una ulti ni en la Descarga ni en los 4 s que siguen, cuando la sala se llena de quarks sueltos.
    // Cada grupo lo lleva solo en sus 3 primeros segundos. Con tres o más grupos sueltos sale uno solo, el más cercano a quien juega, y si no, dos como mucho
    if (enUlti || G.descarga || (G.ultis || 0) !== (G.ultisAviso || 0)) { G.ultisAviso = G.ultis || 0; G.tAvisoCalla = t; }      /* también si la ulti empezó y acabó entre dos fotogramas */
    if (G.quarks < 9 && !G.fin && !enUlti && !G.descarga && t - (G.tAvisoCalla || -99) > 4) { const sueltos = G.grupos.filter(g => g.cog < 0 && !g.fuera), tope = sueltos.length >= 3 ? 1 : 2;
      const nuevos = sueltos.filter(g => t - g.t0 < 3).sort((a, b) => Math.hypot(a.x - J.x, a.y - J.y) - Math.hypot(b.x - J.x, b.y - J.y)); let na = 0;
      for (const g of nuevos) { if (na >= tope) break; const p = pies(g.x, g.y, 1.6), sx = p[0] - CX, sy = p[1] - CY - 10, d = sitio('measure them', sx, sy, 12, false); if (d === null) continue; utx('measure them', Math.round(sx + d[0]), Math.round(sy + d[1]), css(Math.floor(t * 4) % 2 ? [0.72, 1, 0.8] : [0.5, 0.84, 0.6], clamp((3 - (t - g.t0)) / 0.5, 0, 1).toFixed(2)), 12, 'center'); na++; } } }
  // Lo que ataca desde fuera de la pantalla deja una marca en el borde.
  for (const m of G.mon) { if (m.muerto || m.est !== 'ataca' || m.t === 'nucleo') continue; const p = pies(m.x, m.y, 1), x = p[0] - CX, y = p[1] - CY; if (x > 4 && x < VW - 4 && y > 4 && y < VH - 4) continue;
    const ex = clamp(x, 14, VW - 14), ey = clamp(y, 14, VH - 14), an = Math.atan2(y - ey, x - ex), c = m.t === 'proton' || m.t === 'chispa' || m.t === 'muon' ? '#ffd23a' : m.t === 'neutron' ? '#c8cce0' : '#ff5aa0', ctx2 = UI_CTX;
    ctx2.save(); ctx2.translate(ex, ey); ctx2.rotate(an); ctx2.fillStyle = '#050818'; ctx2.beginPath(); ctx2.moveTo(12, 0); ctx2.lineTo(-6, -9); ctx2.lineTo(-6, 9); ctx2.closePath(); ctx2.fill(); ctx2.fillStyle = Math.floor(G.t * 10) % 2 ? c : '#ffffff'; ctx2.beginPath(); ctx2.moveTo(9, 0); ctx2.lineTo(-4, -6); ctx2.lineTo(-4, 6); ctx2.closePath(); ctx2.fill(); ctx2.restore(); }
  for (const q of TXT_MUNDO) { if (q.col) { ctx.save(); ctx.globalAlpha = clamp(q.al, 0, 1); const tq = q.tam || 22; if (q.placa) { ctx.font = kfu(tq, 'Goldman'); const pw = Math.round(String(q.s).length ? ctx.measureText(String(q.s)).width : 0) + 18; kpoli(Math.round(q.x - pw / 2), Math.round(q.y - 3), pw, tq + 8, 4, 0); ctx.fillStyle = 'rgba(6,8,22,0.82)'; ctx.fill(); } ktxF(q.s, Math.round(q.x), Math.round(q.y), tq, q.col, 'center', 'Goldman'); ctx.restore(); } else ktx(q.s, Math.round(q.x), Math.round(q.y), 22, 'rgba(199,155,255,' + clamp(q.al, 0, 1).toFixed(2) + ')', 'center', 'Goldman'); }      /* texto del mundo con color y tamaño propios (rótulo IMMUNE de los jefes) */
  // la radio va encima de los rótulos del mundo. Antes un rótulo de fase del jefe podía pintarse sobre su texto
  if (ui.radio && ui.t - ui.radio.t0 < ui.radio.dur && !G.eleccion && !rotJ) { const r = ui.radio, w = Math.min(VW - 330, 360); let ed = ui.t - r.t0, i = 0; while (i < r.partes.length - 1 && ed >= r.partes[i].d) { ed -= r.partes[i].d; i++; }
    const P = r.partes[i], al = (i > 0 ? clamp(ed / 0.2, 0, 1) : 1) * clamp((P.d - ed) / 0.3, 0, 1);
    const RS = radioSitio(ui, w, tc); ctx.save(); ctx.globalAlpha = al; uchat(RS.x, RS.y, w, r.quien || 'souto', P.t, ed, { l: 34, tam: 13 }); ctx.restore(); }
  if (!G.eleccion) utira(ui); upiezas(ui, tc);
  if (G.eleccion && !G.fin) { ueleccion(ui); return; }      /* en la pausa de piezas no se pintan los mandos */
  // --- abajo: fuerzas, técnica y descarga ---
  if (!tc) ubarraAccion(ui); else umandos(ui, D);
}

// Las tres piezas entre oleadas: tres tarjetas para comparar y una flecha a cada una.
// Antes y después de coger una pieza, con números que se notan en la mano.
const ANTES = { cadF: [(v) => 1 / (0.19 * v), 'shots/s', 1], danF: [(v) => 10 * v, 'damage', 0], rebote: [(v) => v, 'bounces', 0], alcG: [(v) => 4.8 * v, 'm', 1], danG: [(v) => 26 * v, 'damage', 0], tRec: [(v) => 9 + v, 's', 0], radW: [(v) => 1.5 * v, 'm', 1], cadW: [(v) => 1 / (0.7 * v), 'W/s', 1], atW: [(v) => 2 * v, 's frozen', 1], plomo: [(v) => 100 * Math.max(0.5, v), '% of the damage', 0], dash: [(v) => 0.85 * v, 's cooldown', 2], calor: [(v) => v, 'vida', 1] };
function uantesDespues(mej, rar) { if (mej.inst || mej.tec || !mej.ops.length) return ''; const op = mej.ops[0], A = ANTES[op[0]]; if (!A) return ''; const v0 = G.J.m[op[0]], vv = valorMejora(op, rarK(rar)), v1 = op[1] === 'add' ? v0 + (op[0] === 'rebote' ? Math.round(vv) : vv) : v0 * vv, f = (x) => String(+A[0](x).toFixed(A[2]));
  return f(v0) + ' → ' + f(v1) + ' ' + A[1]; }
// La pausa entre oleadas. Tres ventanas en la pantalla, cada una con el objeto de su pieza bien grande.
// Nada cae en la sala. Cada ventana es una escotilla de inspección con su vitrina, la familia arriba y la rareza en la palabra y los rombos.
// Tocar una la marca. Coger, o tocarla otra vez, te la llevas.
let PIEZAS_IMG = null;
const FAM_N = ['Photon', 'Gluon', 'W', 'Physicist', 'Skill'], PIEZA_ORDEN = 'lum gam com cue aco tra sec par vid plo cri cal ilas icho izzz tcam tcol ttun tlia iemi ilat ilan'.split(' ');
function ueleccion(ui) {
  const ctx = UI_CTX, E = G.eleccion; if (!E) return; const lote = G.modulos.filter(mo => mo.lote === E.lote && !mo.off && !mo.cogido); if (!lote.length) return;
  if (ui.eligeLote !== E.lote) { ui.eligeLote = E.lote; ui.eligeT0 = ui.t; ui.eligeSel = 0; ui.eligeW = null; }
  const n = lote.length, sel = clamp(ui.eligeSel || 0, 0, n - 1), ed = ui.t - ui.eligeT0, T = ktoque();
  ctx.fillStyle = 'rgba(3,5,16,0.76)'; ctx.fillRect(0, 0, VW, VH);                      // la sala se queda quieta detrás, oscura
  ktx(E.minRar >= 2 ? 'Boss beaten. Take one' : ui.tutorial ? 'Take one' : G.niv ? 'Waves ' + Math.max(1, E.lote - 2) + ' and ' + Math.max(1, E.lote - 1) + ' done. Take one' : 'Wave ' + Math.max(1, E.lote - 1) + ' cleared. Take one', VW / 2, 10, KE.titulo, K.hielo, 'center');
  /* la elegida se abre y las otras se quedan estrechas, con su objeto y su nombre. Así no son tres cartas iguales en fila y se lee solo una cosa */
  const gap = 10, av = VW - 24, wSel = n > 1 ? Math.min(330, Math.round(av * 0.46)) : Math.min(330, av), wOtra = n > 1 ? Math.floor((av - wSel - gap * (n - 1)) / (n - 1)) : 0, y0 = 36, hA = VH - y0 - T - 18;
  const meta = lote.map((_, i) => (i === sel ? wSel : wOtra)), dt = clamp(ui.t - (ui.eligeWt || ui.t), 0, 0.1); ui.eligeWt = ui.t;
  if (!ui.eligeW || ui.eligeW.length !== n) ui.eligeW = meta.slice(); ui.eligeW = ui.eligeW.map((w, i) => w + (meta[i] - w) * Math.min(1, dt * 16));
  const tot = ui.eligeW.reduce((a, b) => a + b, 0) + gap * (n - 1); let xx = Math.round((VW - tot) / 2);
  lote.forEach((mo, i) => {
    const w = Math.round(ui.eligeW[i]), x = xx; xx += w + gap; const u = clamp((ed - i * 0.06) / 0.2, 0, 1), en = 1 - Math.pow(1 - u, 3); if (u <= 0) return;      // entran una detrás de otra en 200 ms
    const es = i === sel, abierta = w > (wSel + wOtra) / 2, y = y0 + Math.round((1 - en) * 36), f = mo.mej.fam, c = U_FAM[f], cr = U_RAR[mo.rar], arma = !!mo.mej.inst, nomL = kcabe(klineas(mo.mej.n, w - 24, ke('titulo', 15)), 2, w - 24), desL = abierta ? [] : kcabe(klineas(utextoPieza(mo.mej, mo.rar), w - 24, KE.cuerpo), 4, w - 24), vhC = Math.min(desL.length ? 96 : 128, w - 30), h = abierta ? hA : Math.min(hA, 32 + vhC + 12 + nomL.length * 19 + 14 + (desL.length ? desL.length * 15 + 2 : 0));      /* Las cartas cerradas tambien dicen lo que hacen, para comparar sin ir pasando por las tres */      /* la cerrada solo enseña objeto y nombre, y mide lo que necesita */
    ctx.save(); ctx.globalAlpha *= en;
    kpoli(x + 4, y + 5, w, h, 12, 0); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fill();
    kpoli(x - 2, y - 2, w + 4, h + 4, 13, 0); ctx.fillStyle = es ? c : K.apagado; ctx.fill();
    kpoli(x, y, w, h, 12, 0); const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, es ? '#18245a' : '#121a40'); g.addColorStop(1, '#090e2a'); ctx.fillStyle = g; ctx.fill();
    /* Sin filo de color abajo. La rareza va en la palabra y en los rombos */
    const fam = (arma && abierta ? 'New ' + FAM_N[f] + ' weapon' : FAM_N[f]).toUpperCase(); ktx(fam, x + 12, y + 10, KE.dato, c, 'left');      /* Sin raya de color, el color va en la palabra */
    if (abierta) ktx(RAREZAS[mo.rar].n, x + w - 14, y + 10, KE.cuerpo, cr, 'right');
    const sin = sinergiaCon(mo.mej.id), otra = sin ? MEJORAS.find(q => q.id === (sin.a === mo.mej.id ? sin.b : sin.a)) : null;
    let lineas = abierta ? kcabe(klineas(utextoPieza(mo.mej, mo.rar), w - 28, KE.cuerpo), 3, w - 28) : [], sinL = abierta && sin ? kcabe(klineas((otra ? 'With ' + String(otra.n) + ' it makes ' : 'It makes ') + String(sin.n), w - 28, KE.cuerpo), 2, w - 28) : []; const ad = abierta ? uantesDespues(mo.mej, mo.rar) : '';
    const pieH = abierta ? T + 14 : 8, fijo = 34 + nomL.length * 19 + 6 + (ad ? 18 : 0) + pieH;
    while (h - fijo - (lineas.length + sinL.length) * 16 < 70 && (sinL.length || lineas.length > 1)) { if (sinL.length) sinL.pop(); else lineas.pop(); }
    const vx = x + 10, vy = y + 32, vw = w - 20, vh = abierta ? clamp(h - fijo - (lineas.length + sinL.length) * 16, 60, 128) : vhC;
    ctx.save(); kpoli(vx, vy, vw, vh, 8, 0); ctx.fillStyle = '#04071a'; ctx.fill(); ctx.clip();      // la vitrina
    const rg = ctx.createRadialGradient(vx + vw / 2, vy + vh * 0.78, 4, vx + vw / 2, vy + vh * 0.7, vw * 0.62); rg.addColorStop(0, c + (es ? '66' : '40')); rg.addColorStop(1, c + '00'); ctx.fillStyle = rg; ctx.fillRect(vx, vy, vw, vh);
    ctx.strokeStyle = c + '55'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(vx + vw / 2, vy + vh - 14, Math.min(vw * 0.34, vh * 0.5), 6, 0, 0, 6.2832); ctx.stroke();      // el aro del pedestal
    const lado = Math.min(112, vh - 8, vw - 10), bob = es ? Math.round(Math.sin(ui.t * 2.6) * 2) : 0, ix = PIEZA_ORDEN.indexOf(mo.mej.id);
    if (PIEZAS_IMG && ix >= 0) { ctx.imageSmoothingEnabled = lado < 112; ctx.drawImage(PIEZAS_IMG, ix * 112, 0, 112, 112, Math.round(vx + (vw - lado) / 2), Math.round(vy + (vh - lado) / 2) - 2 + bob, lado, lado); ctx.imageSmoothingEnabled = false; }
    for (let yy = vy + 1; yy < vy + vh; yy += 3) { ctx.fillStyle = 'rgba(160,220,255,0.035)'; ctx.fillRect(vx, yy, vw, 1); }      // cristal con rayas
    if (es) { const br = ((ui.t * 0.35) % 1.6) - 0.3; ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(vx + br * vw, vy); ctx.lineTo(vx + br * vw + 26, vy); ctx.lineTo(vx + br * vw - 14, vy + vh); ctx.lineTo(vx + br * vw - 40, vy + vh); ctx.fill(); }      // el brillo solo cruza la elegida
    ctx.restore(); kpoli(vx, vy, vw, vh, 8, 0); ctx.strokeStyle = es ? c + 'aa' : '#1c2550'; ctx.lineWidth = 2; ctx.stroke();
    for (let r = 0; r <= mo.rar; r++) { const px = vx + vw - 12 - r * 10, py = vy + 9; ctx.fillStyle = cr; ctx.beginPath(); ctx.moveTo(px, py - 4); ctx.lineTo(px + 4, py); ctx.lineTo(px, py + 4); ctx.lineTo(px - 4, py); ctx.fill(); }      // un rombo por grado de rareza
    let ty = vy + vh + 8; for (const l of nomL) { ktx(l, x + 12, ty, ke('titulo', 15), '#ffffff', 'left'); ty += 19; } ty += 4;
    for (const l of lineas) { ktx(l, x + 12, ty, KE.cuerpo, K.hielo, 'left'); ty += 16; } for (const l of desL) { ktx(l, x + 12, ty - 2, KE.cuerpo, K.gris, 'left'); ty += 15; }
    if (ad) { ktx(ad, x + 12, ty + 1, KE.cuerpo, K.amarillo, 'left'); ty += 18; }
    for (const l of sinL) { ktx(l, x + 12, ty, KE.cuerpo, '#ffb347', 'left'); ty += 16; }      // si completa una sinergia lo dice
    ctx.restore();
    if (es && u >= 1) { kboton('coger', x + 12, y + h - T - 12, w - 24, T, 'TAKE', ui, { primario: true, tam: 16, accion: 'coger', fijo: true }); uzona('elige:' + i, x, y, w, h - T - 16, 'elige:' + i); }
    else uzona('elige:' + i, x, y, w, h, 'elige:' + i);
  });
  if (!E.relanzado && ed > 0.4) kboton('relanza', VW / 2 - 110, VH - T - 8, 220, T, 'REROLL ONCE', ui, { tam: 13, fantasma: true });      // otras tres piezas, una vez por pausa
}

// ===================== cuaderno: niveles =====================
function univel(k, g) {
  const c = g.cuaderno, v = c.vistos[k] || 0, m = c.medidos[k] || 0; if (!v) return 0;
  if (k === 'nucleo') return m >= 1 ? 3 : 1; if (k === 'plasma') return (c.medidos.nucleo || 0) >= 1 ? 3 : 1;
  const O = OBSERVA[k]; if (O) return m >= 1 && (c[O[0]][k] || 0) >= 1 ? 3 : m >= 1 ? 2 : 1;      /* cada nivel se abre por una observación concreta, no por recuento */
  return m >= UMBRAL_ANALIZADO ? 3 : m >= UMBRAL_MEDIDO ? 2 : 1;
}
const OBSERVA = { pion: ['decaidos', 'Watch it decay in the hall'], muon: ['decaidos', 'Watch it decay in the hall'], kaon: ['decaidos', 'Watch it decay in the hall'], neutron: ['decaidos', 'Make it decay with the W'],
  neutrino: ['cambiados', 'Convert it with the W'], chispa: ['cambiados', 'Capture it with a proton using the W'], proton: ['cambiados', 'Make it capture an electron with the W'] };
function ucuadroFicha(k) { const F = FICHAS[k]; if (F.cuadro && M.frames[F.cuadro]) return F.cuadro; const p = Object.keys(M.frames).find(q => q.startsWith(k + '_')); return p || null; }
function uplasmaIcono(x, y, r) {
  const ctx = UI_CTX; ctx.fillStyle = '#b8431a'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(x, y, r * 0.36, 0, 6.2832); ctx.fill();
  const cs = ['#ff4538', '#45ff66', '#4785ff', '#38f0ff', '#ff45e0', '#ffe045']; for (let i = 0; i < 9; i++) { const a = i * 2.4 + UI_T * (0.4 + (i % 3) * 0.3), q = r * (0.3 + 0.5 * ((i * 37) % 10) / 10); ctx.fillStyle = cs[i % 6]; ctx.fillRect(Math.round(x + Math.cos(a) * q) - 1, Math.round(y + Math.sin(a) * q * 0.8) - 1, 2, 2); }
}

// ===================== menús al estilo del logo =====================
const VIDA_CORTA = { tau: '0.29 ps', lambda: '0.26 ns', chispa: 'Stable', proton: 'Stable', neutrino: 'Stable', pion: '26 ns', neutron: '15 min', muon: '2.2 µs', kaon: '0.09 ns and 51 ns', antichispa: 'Stable', antiproton: 'Stable', antineutron: '15 min', nucleo: 'Stable', plasma: 'An instant' };
// Vaivén del monstruo: va y vuelve solo. Si lo arrastras, se queda donde lo dejas un rato.
function ugiro(ui) { const n = 11; if (ui.giroMan !== undefined && ui.giroMan !== null && ui.t - (ui.tGiro || 0) < 4) return ui.giroMan; return (n - 1) / 2 + Math.sin(ui.t * 0.8) * (n - 1) / 2; }

// El botón de pantalla completa. Cuatro esquinas que se abren si estás en ventana y se cierran si ya estás a pantalla completa.
// Solo sale donde el navegador deja (el iPhone no). La acción 'pantalla' la atiende principal.js.
const uhayPC = () => { try { const R = document.documentElement; return !!(R.requestFullscreen || R.webkitRequestFullscreen); } catch (e) { return false; } };
const uenPC = () => { try { return !!(document.fullscreenElement || document.webkitFullscreenElement); } catch (e) { return false; } };
function ubotonPC(ui, x, y, s) {
  if (!uhayPC()) return; const ctx = UI_CTX, on = uenPC(), pul = ui.pulsado && ui.pulsado.id === 'pantalla', foco = pul || (ui.foco === 'pantalla' && !ui.dedos);
  kcaja(x, y, s, s, { col: foco ? K.azul : K.azul3, c: 5, sk: 0, arriba: foco ? '#1c7cf0' : K.panel, abajo: foco ? '#0a4ec8' : K.panel2 });
  const m = Math.round(s * 0.27), l = Math.max(4, Math.round(s * 0.2)), g = 2, x0 = x + m, y0 = y + m, x1 = x + s - m, y1 = y + s - m; ctx.fillStyle = foco ? '#ffffff' : K.hielo;
  for (const [px, py, sx, sy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {      // (px, py) es la esquina y (sx, sy) apunta hacia el centro
    const vx = on ? px + sx * l : px, vy = on ? py + sy * l : py, hx = on ? -sx : sx, hy = on ? -sy : sy;      // en ventana el vértice va en la esquina. A pantalla completa va hacia dentro y los brazos miran hacia fuera
    ctx.fillRect(Math.min(vx, vx + hx * l), hy > 0 ? vy : vy - g, l, g); ctx.fillRect(hx > 0 ? vx : vx - g, Math.min(vy, vy + hy * l), g, l); }
  kzona('pantalla', x, y, s, s, 'pantalla');
}
// Menú principal en una sola columna centrada. Arriba el logo grande, debajo su chapa y los botones, todo sobre el mismo eje.
// Antes el logo iba arriba a la izquierda y los botones a la derecha, y con 640 de ancho no cabían lado a lado, así que quedaban descolocados.
// Lo que llevas hecho va arriba a la izquierda, en pequeño, y el botón de pantalla completa arriba a la derecha.
function umenu(ui) {
  const ctx = UI_CTX, g = ui.guarda, r = g.records, T = ktoque(), HJ = 54, RW = 300, cx = Math.round(VW / 2), bx = cx - RW / 2;
  if (!uvideo(window.VID && VID.menu)) kfondo(ui);      // de fondo, la película del colisionador en bucle.
  { const q = ctx.createLinearGradient(cx - 310, 0, cx + 310, 0); [[0, 0], [0.2, 0.3], [0.36, 0.62], [0.64, 0.62], [0.8, 0.3], [1, 0]].forEach(([u, a]) => q.addColorStop(u, 'rgba(3,5,16,' + a + ')')); ctx.fillStyle = q; ctx.fillRect(cx - 310, 0, 620, VH);
    const p = ctx.createLinearGradient(0, VH * 0.6, 0, VH); p.addColorStop(0, 'rgba(3,5,16,0)'); p.addColorStop(1, 'rgba(3,5,16,0.55)'); ctx.fillStyle = p; ctx.fillRect(0, VH * 0.6, VW, VH * 0.4); }      // la sala se apaga solo detrás de la columna, con una sombra suave que se abre hacia los lados
  const resto = [['tutorial', 'TUTORIAL'], ['cuaderno', 'BESTIARY']], filas = Math.ceil(resto.length / 2);
  // las medidas de la columna: logo, chapa que asoma por debajo, aire y botones. El logo encoge lo justo si los botones son de dedo
  const HB = HJ + 10 + T + 12 + filas * T + (filas - 1) * 8, CH = 16, lh = Math.min(149, VH - 24 - CH - 10 - HB), lw = Math.round(lh * 1418 / 622), ly = Math.max(10, Math.round((VH - (lh + CH + 10 + HB)) / 2)), lx = cx - lw / 2;
  if (typeof plogo === 'function') { plogo(LOGO_IMG, lx, ly + (Math.sin(ui.t * 1.4) > 0.35 ? -PXU : 0), lw, lh, ui.t); umenuArena(0, ly + lh - 6, cx); }      /* el logo en píxeles, con su sombra dura y un brillo que lo cruza */
  else { kimagen(LOGO_IMG, lx, ly + Math.sin(ui.t * 1.4) * 1.5, lw, lh); ktx('Arena', cx, ly + lh + 4, KE.dato, K.gris, 'center'); }
  // arriba a la izquierda, lo que llevas hecho: el rango con su barra y la mejor noche
  let ys = 12;
  if (r.partidas && typeof carreraDe === 'function' && typeof RANGOS !== 'undefined') { const c = carreraDe(g), rg = carreraRango(c.xp), R = RANGOS[rg], sig = RANGOS[rg + 1], u = sig ? clamp((c.xp - R.xp) / (sig.xp - R.xp), 0, 1) : 1;      /* El rango en el menú */
    ketiqueta(R.n.toUpperCase(), 14, ys, R.col); ys += 25; ctx.fillStyle = 'rgba(3,5,16,0.7)'; ctx.fillRect(14, ys, 110, 7); ctx.fillStyle = R.col; ctx.fillRect(15, ys + 1, Math.round(108 * u), 5); ys += 16; }
  if (r.partidas) { ketiqueta('BEST NIGHT', 14, ys, 'azul'); ys += 25; ktx(r.mejorSigma.toFixed(1) + ' sigma' + (r.victorias ? '   ' + r.victorias + (r.victorias === 1 ? ' win' : ' wins') : ''), 14, ys, KE.cuerpo, K.hielo, 'left'); }
  { let yb = VH - 4; const ww = Math.max(150, bx - 26);      // abajo a la izquierda, los avisos del guardado
    for (const [si, t, col] of [[ui.almacen === 'memoria', 'This viewer doesn\'t save. Close it and your progress is lost.', 'naranja'], [ui.roto, 'The save was broken. There\'s a separate copy.', 'rojo']]) { if (!si) continue;
      const ls = kcabe(klineas(t, ww - 24, KE.cuerpo), 4, ww - 24), h = ls.length * 17 + 12; yb -= h + 10; kcaja(12, yb, ww, h, { col, sombra: false }); ls.forEach((l, i) => ktx(l, 24, yb + 7 + i * 17, KE.cuerpo, K.crema, 'left')); } }
  // la columna de botones
  let y = ly + lh + CH + 10;
  kboton('jugar', bx, y, RW, HJ, 'PLAY', ui, { primario: true, tam: 30, sk: 6 }); y += HJ + 10;
  kboton('personaje', bx, y, RW, T, 'CHARACTER', ui, { tam: 15, izq: true, der: (ATUENDOS.find(q => q.id === g.atuendo) || ATUENDOS[0]).n });
  if (utaquillaNueva(g)) { if (typeof pjoya === 'function') pjoya(bx + RW - 4, y + 4, K.amarillo, ui.t); else { ctx.fillStyle = K.amarillo; ctx.beginPath(); ctx.arc(bx + RW - 4, y + 4, 5, 0, 6.2832); ctx.fill(); } }
  y += T;
  y += 12; const bw = Math.floor((RW - 8) / 2), BC = ubestCuenta(g), vistas = BC[0];
  resto.forEach(([id, n], i) => kboton(id, bx + (i % 2) * (bw + 8), y + Math.floor(i / 2) * (T + 8), bw, T, n, ui, { tam: 14 }));
  if (vistas && typeof pcaja === 'function') { const s = vistas + ' / ' + BC[1], w = Math.round(pancho(s, 20) + 16), x = bx + 2 * bw + 8 - w - 4, yy = y - 12; pcaja(x, yy, w, 18, { col: K.azul, relleno: K.azul2, c: 4, sk: 2, sombra: false }); ptx(s, x + w / 2, pcentro(yy + 9, 20, 'Jersey'), 20, '#ffffff', 'center'); }
  else if (vistas) { const s = vistas + ' / ' + BC[1], w = kancho(s, KE.dato) + 14, x = bx + 2 * bw + 8 - w - 4, yy = y - 11; kpoli(x, yy, w, 18, 4, 2); ctx.fillStyle = K.azul2; ctx.fill(); ktx(s, x + w / 2, yy + 2, KE.dato, '#ffffff', 'center'); }      // cuántas fichas llevas, como una chapa sobre el botón
  ubotonPC(ui, VW - 12 - 30, 12, 30); ubotonSon(ui, VW - 12 - 30 - (uhayPC() ? 36 : 0), 12, 30); ubotonAj(ui, VW - 12 - 30 - (uhayPC() ? 36 : 0) - 36, 12, 30); }
// ===================== la taquilla del personaje =====================
// A la izquierda, el físico de pie en el vestuario, a escala entera y girando. A la derecha, tres pestañas: ropa, armas y carnet.
// La cuarta, TURNO (SHIFT), con la especialidad, se quitó. La especialidad ya no se aplica al empezar (principal.js).
const TABS_PJ = ['OUTFIT', 'INVENTORY', 'ID CARD'];
const INFO_ARMA = { canonZ: 'It pushes and stuns without transforming, the neutrino too. Careful, without the W there are no decays and the sigma climbs much more slowly.', emisor: 'It fires light in a straight line. It hurts anything with charge.', latigo: 'Three colour strings grab the quarks of whatever is in front of you and pull.', lanzaW: 'A slow sphere that doesn\'t break things. It turns each particle into its partner.' };
// Deja n líneas y, si sobraba texto, la última acaba en puntos suspensivos dentro del ancho
const UI_GU = () => (window.UI && UI.guarda) || { records: {}, armas: {}, inventario: ['emisor', 'latigo', 'lanzaW'], vistoTaquilla: {} };
// Hay algo nuevo en la taquilla: un atuendo o un arma abiertos que aún no has mirado
function utaquillaNueva(g) { const r = window.abiertosTaquilla ? abiertosTaquilla() : g.records, v = g.vistoTaquilla || {};
  return ATUENDOS.some(A => A.id !== 'bata' && A.abre(r) && !v['t_' + A.id]) || uinvHayNuevo(g); }      /* Lo nuevo de cualquier hueco, también las armas de cuerpo a cuerpo y las técnicas */
// El vestuario: taquillas al fondo, un foco desde arriba y polvo en la luz
function uvestuario(x, y, w, h, pie, cx, t) { const ctx = UI_CTX;
  ctx.save(); kpoli(x + 2, y + 2, w - 4, h - 4, 7, 0); ctx.clip();
  let g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0c1338'); g.addColorStop(1, '#03050f'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const n = 4, dw = Math.ceil(w / n), dt = y + 30, db = pie - 6;
  for (let i = 0; i < n; i++) { const dx = x + i * dw + 3, ww = dw - 6; g = ctx.createLinearGradient(dx, 0, dx + ww, 0); g.addColorStop(0, '#18214e'); g.addColorStop(0.5, '#1f2a5e'); g.addColorStop(1, '#141c44'); ctx.fillStyle = g; ctx.fillRect(dx, dt, ww, db - dt);
    ctx.fillStyle = '#0a0f2c'; ctx.fillRect(dx, dt, ww, 2); ctx.fillRect(dx + ww - 2, dt, 2, db - dt);
    for (let k = 0; k < 5; k++) { ctx.fillStyle = '#080c26'; ctx.fillRect(dx + 8, dt + 12 + k * 6, ww - 16, 2); ctx.fillStyle = 'rgba(120,150,255,0.12)'; ctx.fillRect(dx + 8, dt + 14 + k * 6, ww - 16, 1); }
    ctx.fillStyle = '#c9a24a'; ctx.fillRect(dx + ww / 2 - 8, dt + 50, 16, 9);
    ctx.fillStyle = '#8a95b8'; ctx.fillRect(dx + ww - 10, dt + (db - dt) * 0.5, 3, 16); }
  g = ctx.createLinearGradient(0, pie - 30, 0, y + h); g.addColorStop(0, '#0b1030'); g.addColorStop(1, '#05081a'); ctx.fillStyle = g; ctx.fillRect(x, pie - 4, w, y + h - pie + 4);      // el suelo
  /* Sin la franja amarilla del borde */
  const top = y + 4, a = 0.16 + 0.03 * Math.sin(t * 2.3); g = ctx.createLinearGradient(0, top, 0, pie + 10); g.addColorStop(0, 'rgba(190,225,255,' + (a * 1.6).toFixed(3) + ')'); g.addColorStop(1, 'rgba(160,210,255,' + (a * 0.4).toFixed(3) + ')');
  { const P = PXU, y0 = psn(top), y1 = psn(pie + 8), n = Math.max(1, (y1 - y0) / P), cxs = psn(cx); for (let j = 0; j < n; j++) { const u = j / n, hw = psn(14 + 78 * u), b = Math.round((a * 1.6 - a * 1.2 * u) * 40) / 40;      /* El foco en filas de píxel, ancho en la rejilla y luz en escalones */
      ctx.fillStyle = 'rgba(180,220,255,' + b.toFixed(3) + ')'; ctx.fillRect(cxs - hw, y0 + j * P, 2 * hw, P); } }      // el foco
  for (const [r, al] of [[104, 0.06], [76, 0.07], [48, 0.08]]) kelipsePx(cx, pie, r, 'rgba(190,225,255,' + al + ')', 99);      /* el charco de luz en tres escalones de píxel */
  for (let k = 0; k < 16; k++) { const u = ((k * 0.137 + t * 0.03 * (1 + k % 3)) % 1), px = cx + Math.sin(k * 2.7 + t * 0.4) * (14 + 70 * u), py = top + (pie - top) * u; ctx.fillStyle = 'rgba(220,240,255,' + (0.35 * Math.sin(u * Math.PI)).toFixed(3) + ')'; ctx.fillRect(psn(px), psn(py), PXU, PXU); }      // polvo en la luz, un píxel de la rejilla
  ctx.fillStyle = '#e8eef4'; ctx.fillRect(cx - 16, top - 2, 32, 4);      // la lámpara
  ctx.restore(); }
// Character con la idea de la ficha simple. Arriba VOLVER y las cuatro pestañas, como el bestiario.
// A la izquierda el escenario con quien juega, su nombre, su ropa y las tres poses. A la derecha la pestaña, con KM.pad a los cuatro lados.
// Las dos columnas acaban a la misma altura. Fuera el rótulo de la taquilla y las tres casillas de armas del escenario, que ya están en INVENTORY.
function upjGeo() { const T = ktoque(), M = 8, top = M + T + 10, bot = VH - M, lw = clamp(Math.round(VW * 0.34), 210, 280), qx = M + lw + 14; return { T, M, top, bot, lw, lx: M, qx, qw: VW - M - qx }; }
function upersonaje(ui) {
  const ctx = UI_CTX, g = ui.guarda, r = window.abiertosTaquilla ? abiertosTaquilla() : g.records, t = ui.t, tab = clamp(ui.tabP || 0, 0, TABS_PJ.length - 1), Q = upjGeo(), T = Q.T, P = KM.pad;
  kfondo(ui, 'foco');
  kboton('volver', Q.M, Q.M, 76, T, 'BACK', ui, { tam: 14, accion: 'volver' });
  const S = b15Seg(TABS_PJ, tab, Q.M + 76 + 12, Q.M, VW - Q.M - (Q.M + 76 + 12), T, ui, 'tab_pj', 'set:tabP:');
  if (utaquillaNueva(g) && S) { const nt = ATUENDOS.some(A => A.id !== 'bata' && A.abre(r) && !(g.vistoTaquilla || {})['t_' + A.id]) ? 0 : 1; if (nt !== tab) uinvPunto(S.xs[nt] + S.ws[nt] - 10, Q.M + 10); }
  // ----- el escenario -----
  const top = Q.top, bot = Q.bot, lw = Q.lw, lx = Q.lx, cx = lx + Math.round(lw / 2), pw = Math.floor((lw - 2 * P - 8) / 3), pie = bot - P - T - 46;
  kcaja(lx, top, lw, bot - top, { col: 'azul3', c: 8 });
  uvestuario(lx, top, lw, bot - top, pie, cx, t);
  const ver = tab === 0 ? (ui.trajeSel || g.atuendo || 'bata') : (g.atuendo || 'bata'), A = ATUENDOS.find(q => q.id === ver) || ATUENDOS[0], abierto = A.abre(r), suf = A.id === 'bata' ? '' : '.' + A.id;
  { let tam = 20; const nom = (g.nombre || 'Student').toUpperCase(); while (tam > 15 && kancho(nom, tam, 'Goldman') + tam * 0.4 > lw - 2 * P) tam--; krot(nom, cx, top + P, tam, { al: 'center', col: 'azul' }); }
  ketiqueta(A.n.toUpperCase(), cx, top + P + 30, abierto ? (A.id === 'cinco' ? 'amarillo' : 'azul') : 'gris', 'center');
  kpeana(cx, pie, Math.min(lw / 2 - 34, 66), t, K.hielo);
  const quieto = t - (ui.tPj || -9) > 3, ang = (ui.pjAng || 0) + (quieto ? (t - Math.max(ui.tPj || -9, (ui.tEntraPj || 0))) * 0.55 : 0), i8 = ((Math.round(ang / (Math.PI / 4)) % 8) + 8) % 8, g8 = i8 * 45, pose = ui.pose || 0;
  const k6 = Math.floor(t * (pose === 1 ? 10 : 7)) % 6, base = 'fisico_' + g8 + (pose === 1 ? '_c' + k6 : pose === 2 ? '_d' + [0, 1, 2, 2, 4, 5][k6] : '_q'), fr = M.frames[base + suf] ? base + suf : base;
  const f = M.frames[fr]; if (f) { const hueco = pie - (top + P + 56), e = clamp(Math.floor(Math.min(hueco / 54, (lw - 30) / 46)), 2, 4); ksprite(fr, cx, pie, e, { sombra: !abierto, apunta: true });
    if (!abierto) { kcandado(cx - 5, pie - 58 * e / 2 - 6, K.gris); }
    const ep = t - (ui.tPonte || -9); if (ep < 0.7) { const u = ep / 0.7; ctx.save(); ctx.globalAlpha = 1 - u; kelipsePx(cx, pie, 30 + 90 * u, K.amarillo, 2); ctx.fillStyle = 'rgba(255,250,220,' + (0.5 * (1 - u)).toFixed(2) + ')'; ctx.fillRect(lx, top, lw, bot - top); ctx.restore(); } }      // al ponértelo, destello y onda
  kzona('giraPj', lx + 8, top + 50, lw - 16, pie - top - 40, 'giraPj');
  ktx(tab === 2 ? 'Grab the ID card and flip it over' : UI_TACTIL ? 'Drag to spin' : 'Drag to turn it', cx, pie + 24, KE.cuerpo, K.tenue, 'center');
  ['IDLE', 'RUN', 'SHOOT'].forEach((n, i) => kboton('pose_' + i, lx + P + i * (pw + 4), bot - P - T, pw, T, n, ui, { tam: 13, sk: 2, sel: pose === i, accion: 'pose:' + i }));
  // ----- la pestaña -----
  const qx = Q.qx, qw = Q.qw, qh = bot - top, ix = qx + P, iw = qw - 2 * P, y0 = top + P, fondo = bot - P;
  kcaja(qx, top, qw, qh, { col: 'azul2' });
  if (tab === 2) upjCarnet(ui, qx, top, qw, qh, T); else if (tab === 0) upjAtuendo(ui, g, r, ix, y0, iw, fondo, T, t); else upjArmas(ui, g, ix, y0, iw, fondo, T, t);
}
// Una percha de madera colgada de la barra. El gancho de acero abraza el tubo y los hombros apoyan sobre el borde de la ficha.
function upercha(hx, by, cy, cw, ab) { const ctx = UI_CTX, ox = Math.round(hx), sh = Math.min(cw / 2 - 4, 22), ty = cy + 3;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1a1f33'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.arc(ox, by + 3.5, 4, Math.PI * 0.95, Math.PI * 2.05); ctx.lineTo(ox, ty - 3); ctx.stroke();      // el gancho, primero el filo oscuro
  ctx.strokeStyle = ab ? '#d7deea' : '#7a849c'; ctx.lineWidth = 1.6; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(ox, by + 3.5, 4, Math.PI * 1.25, Math.PI * 1.6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox - sh, ty + 2); ctx.quadraticCurveTo(ox - sh * 0.45, ty - 4, ox, ty - 5); ctx.quadraticCurveTo(ox + sh * 0.45, ty - 4, ox + sh, ty + 2);      // los hombros
  ctx.strokeStyle = '#1a1208'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = ab ? '#b07a42' : '#5e4a36'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = ab ? 'rgba(255,214,150,0.75)' : 'rgba(200,180,150,0.3)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(ox - sh + 2, ty); ctx.quadraticCurveTo(ox - sh * 0.45, ty - 5.5, ox, ty - 6.3); ctx.quadraticCurveTo(ox + sh * 0.45, ty - 5.5, ox + sh - 2, ty); ctx.stroke();
  ctx.fillStyle = '#1a1208'; ctx.fillRect(ox - 2, ty - 7, 4, 4); ctx.fillStyle = ab ? '#c9d2dc' : '#7a849c'; ctx.fillRect(ox - 1, ty - 6, 2, 2);      // el tornillo del gancho
  ctx.lineCap = 'butt'; }
// Ropa: siete perchas en una barra. Debajo, lo que es y cómo se consigue
function upjAtuendo(ui, g, r, x, y, w, fondo, T, t) { const ctx = UI_CTX, n = ATUENDOS.length, gap = 6, cw = Math.floor((w - gap * (n - 1)) / n), ch = 64, sel = ui.trajeSel || g.atuendo || 'bata', lh = 16;
  /* Barra con las perchas y, debajo, la ropa que miras. Se reserva el alto de la ficha más larga, así nada salta al cambiar de percha,
     y el conjunto se centra en alto en la pestaña. Nombre y estado en una fila, lo que es en frases enteras, cómo se consigue si está cerrada y el botón */
  const ficha = (A) => { const ab = A.abre(r), puesto = A.id === (g.atuendo || 'bata'), d = A.d ? klineas(A.d, w, KE.cuerpo) : [], pide = !ab && A.pide ? klineas(A.pide, w - (A.prog ? 130 : 0), KE.cuerpo) : [];
    return { A, ab, puesto, d, pide, h: 20 + (d.length ? KM.gap + d.length * lh - 3 : 0) + (pide.length ? KM.gap + 4 + 18 + pide.length * lh - 3 : 0) + (ab ? KM.gap + 4 + (puesto ? 15 : T) : 0) }; };
  const todas = ATUENDOS.map(ficha), Fs = todas.find(q => q.A.id === sel) || todas[0], dH = Math.max(...todas.map(q => q.h)), bloque = 12 + ch + 2 * KM.gap + dH, y1 = y + Math.max(0, Math.floor((fondo - y - bloque) / 2));
  ctx.fillStyle = '#2a3150'; ctx.fillRect(x - 6, y1, 4, 10); ctx.fillRect(x + w + 2, y1, 4, 10);      // los soportes de la barra
  ctx.fillStyle = '#3c4562'; ctx.fillRect(x - 4, y1 + 1, w + 8, 5); ctx.fillStyle = '#9aa6c6'; ctx.fillRect(x - 4, y1 + 2, w + 8, 2); ctx.fillStyle = '#e6ecff'; ctx.fillRect(x - 4, y1 + 2, w + 8, 1);      // la barra, un tubo cromado
  ATUENDOS.forEach((A, i) => { const cx = x + i * (cw + gap), es = A.id === sel, ab = A.abre(r), puesto = A.id === (g.atuendo || 'bata'), cy = y1 + 12 + (es ? -3 : 0), sw = Math.sin(t * 2 + i) * (es ? 0 : 0.6);
    kcaja(cx, cy, cw, ch, { col: es ? 'naranja' : puesto ? 'verde' : ab ? 'azul2' : 'apagado', c: 5, sombra: es, arriba: es ? '#2a3a8a' : K.panel, abajo: K.panel2 });
    upercha(cx + cw / 2, y1, cy, cw, ab);
    ctx.save(); kpoli(cx + 2, cy + 2, cw - 4, ch - 4, 4); ctx.clip(); const fr = A.id === 'bata' ? 'fisico_45_q' : 'fisico_45_q.' + A.id; if (M.frames[fr]) { ctx.translate(sw, 0); ksprite(fr, cx + cw / 2, cy + ch - 5, 1, { sombra: !ab }); } ctx.restore();
    if (!ab) kcandado(cx + cw / 2 - 5, cy + ch / 2 - 10, K.gris);
    if (puesto) { kpoli(cx + 3, cy + ch - 15, 18, 12, 3, 0); ctx.fillStyle = K.verde; ctx.fill(); ctx.strokeStyle = K.borde; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx + 7, cy + ch - 9); ctx.lineTo(cx + 11, cy + ch - 6); ctx.lineTo(cx + 17, cy + ch - 12); ctx.stroke(); }
    if (ab && A.id !== 'bata' && !(g.vistoTaquilla || {})['t_' + A.id]) uinvPunto(cx + cw - 6, cy + 6);
    kzona('traje_' + A.id, cx, y1, cw + (i < n - 1 ? gap : 0), ch + 16, 'traje:' + A.id); });
  const { A, ab, puesto } = Fs; let yy = y1 + 12 + ch + 2 * KM.gap;
  { const et = puesto ? 'WORN' : ab ? 'IN THE LOCKER' : 'CLOSED', ew = Math.ceil(kancho(et, KE.dato)) + 14, sw = w - ew - 10; let tam = KE.titulo.px; while (tam > 13 && kancho(A.n, tam, 'Goldman') > sw) tam--;
    ktx(A.n, x, yy + Math.round((18 - tam) / 2), tam, '#ffffff', 'left', 'Goldman'); kpoli(x + w - ew, yy, ew, 18, 3, 2); ctx.fillStyle = puesto ? K.verde : ab ? K.azul2 : K.apagado; ctx.fill(); ktx(et, x + w - ew / 2, yy + 2, KE.dato, puesto ? K.borde : K.hielo, 'center'); }
  yy += 20; if (Fs.d.length) { yy += KM.gap; Fs.d.forEach((l, i) => ktx(l, x, yy + i * lh, KE.cuerpo, K.hielo, 'left')); yy += Fs.d.length * lh - 3; }
  if (Fs.pide.length) { yy += KM.gap + 4; const p = A.prog ? A.prog(r) : null; ktx('HOW TO GET IT', x, yy, KE.dato, K.amarillo, 'left');
    if (p) { const bw = 110, u = clamp(p[0] / p[1], 0, 1); kpoli(x + w - bw, yy + 3, bw, 10, 3, 2); ctx.fillStyle = K.apagado; ctx.fill(); if (u > 0) { kpoli(x + w - bw, yy + 3, Math.max(8, bw * u), 10, 3, 2); ctx.fillStyle = K.amarillo; ctx.fill(); } ktx(String(+p[0].toFixed(1)) + ' of ' + p[1], x + w - bw - 8, yy, KE.dato, K.gris, 'right'); }
    yy += 18; Fs.pide.forEach((l, i) => ktx(l, x, yy + i * lh, KE.cuerpo, K.hielo, 'left')); yy += Fs.pide.length * lh - 3; }
  if (ab) { yy += KM.gap + 4; if (!puesto) kboton('ponte', x + w - 190, yy, 190, T, 'WEAR IT', ui, { primario: true, tam: 15 }); else ktx('You\'re wearing it tonight', x, yy, KE.cuerpo, K.verde, 'left'); }
}
// INVENTORY, los huecos que usas =====================
// Se ven los huecos que puedes usar, y al pulsar uno salen sus opciones, también las bloqueadas.
// La vista principal son cinco huecos grandes con lo que llevas en cada uno. Al tocar uno se abre su selector con todo lo que cabe ahí.
// Lo abierto se pone con un toque. Lo cerrado lleva candado y, al tocarlo, dice cómo se abre.
function upjArmas(ui, g, x, y, w, fondo, T, t) { if (ui.invT0 !== TR.t0) { ui.invT0 = TR.t0; ui.invH = -1; }      /* al volver a la taquilla se ve otra vez la vista de huecos */
  const h = typeof ui.invH === 'number' ? clamp(ui.invH, -1, 4) : -1; if (h >= 0) uinvSelector(ui, g, h, x, y, w, fondo, T, t); else uinvHuecos(ui, g, x, y, w, fondo, T, t); }
const INV_HUECOS = [{ n: 'PHOTON', k: '1' }, { n: 'GLUON', k: '2' }, { n: 'W', k: '3' }, { n: 'SKILL', k: 'Q' }, { n: 'ULTIMATE', k: 'F' }];      /* El hueco de la débil se llama W, como en la ficha */
const INV_COL = (k) => k < 3 ? K_FZ[k] : k === 3 ? K.hielo : K.amarillo;
// Lo poco que no tenía ya una línea corta en inglés
const INV_LINEA = { emisor: 'Fires light in a straight line. It hurts what has charge.', latigo: 'Three colour strings grab the quarks ahead and pull.', lanzaW: 'A slow sphere that swaps each particle for its partner.', libre: 'No technique. You pick one at the first pause of the run.',
  decaimiento: 'Unstable nuclei that go off one by one, with no warning.', beta: 'A neutron rich core. It throws electrons of every energy.' };
// De dónde sale cada cosa. serie, jefe (premio del jefe del nivel L), cinco (exclusiva de cinco sigma del nivel L), azar (solo cae dentro de un nivel) o rango (ulti de la carrera)
function uinvFuente(id) {
  if (TAQUILLA.some(T => T.ops[0].inst === id)) return { k: 'serie' };
  for (let L = 1; L < NIVS.length; L++) { const N = NIVS[L]; if (N.premios.some(p => nivArma(p) === id)) return { k: 'jefe', L }; if (nivArma(N.excl) === id) return { k: 'cinco', L }; }
  const M = MEJORAS.find(q => q.inst === id || q.tec === id); if ((M && ACCESO.some(n => n.ids.includes(M.id))) || (typeof ORDENMA !== 'undefined' && ORDENMA.includes(id) && !FICHASMA[id].soloExcl)) return { k: 'azar' };
  return null; }      /* lo que no sale por ningún lado (el activador y la técnica quench) no se enseña */
let INV_CAT = null;
function uinvCatalogo() { if (INV_CAT) return INV_CAT; const orden = (F) => F.k === 'serie' ? 0 : F.k === 'azar' ? 999 : F.L * 2 + (F.k === 'cinco' ? 1 : 0);
  const cat = [0, 1, 2].map(f => Object.keys(INSTRUMENTOS).filter(id => INSTRUMENTOS[id].fuerza === f).map(id => ({ id, F: uinvFuente(id) })).filter(o => o.F));
  cat.push([{ id: 'libre', F: { k: 'serie' } }].concat(Object.keys(TECNICAS).filter(id => !INSTRUMENTOS[id]).map(id => ({ id, F: uinvFuente(id) })).filter(o => o.F)));
  cat.forEach(l => l.sort((a, b) => orden(a.F) - orden(b.F)));      /* de serie, luego por nivel, y lo que solo cae al azar al final */
  cat.push((typeof ultiLista === 'function' ? ultiLista() : []).map(u => ({ id: u.id, F: { k: 'rango', R: u.rango } })));
  return (INV_CAT = cat); }
function uinvTiene(k, id, g) { if (k < 3) return window.armaLista ? armaLista(id) : TAQUILLA[k].ops[0].inst === id; if (k === 3) return id === 'libre' || !!(g.tecs && g.tecs[id]);
  const R = typeof ultiDe === 'function' && ultiDe(id); return !!R && R.rango <= carreraRango(carreraDe(g).xp); }
function uinvPuesto(k, g) { if (k < 3) return (g.inventario || ['emisor', 'latigo', 'lanzaW'])[k]; if (k === 3) return g.tecnica && g.tecs && g.tecs[g.tecnica] ? g.tecnica : 'libre'; return typeof carreraUltiPuesta === 'function' ? carreraUltiPuesta(g) : 'descarga'; }
function uinvNuevo(k, o, g) { const v = g.vistoTaquilla || {}; if (o.F.k === 'serie') return false; return uinvTiene(k, o.id, g) && !v[(k === 4 ? 'u_' : 'a_') + o.id]; }
function uinvHayNuevo(g, k) { const cat = uinvCatalogo(); return (k === undefined ? [0, 1, 2, 3] : [k]).some(q => cat[q].some(o => uinvNuevo(q, o, g))); }
function uinvNombre(k, id, corto) { if (id === 'libre') return 'Empty';
  if (k === 4) { const R = ultiDe(id); return !R ? id : !corto ? R.n : id === 'descarga' ? 'Discharge' : R.nc || R.n; }
  const A = typeof ARMAS9 !== 'undefined' && ARMAS9[id], I = INSTRUMENTOS[id], Q = TECNICAS[id];
  return corto ? NOMBRE_CORTO[id] || (A && A.c) || (I ? I.n : Q ? Q.n : id) : (A && A.n) || (I ? I.n : Q ? Q.n : id); }
function uinvLinea(k, id) { if (INV_LINEA[id]) return INV_LINEA[id]; if (k === 4) { const R = ultiDe(id); return (R && (R.lema || (R.ficha || [])[0])) || ''; }
  const A = typeof ARMAS9 !== 'undefined' && ARMAS9[id]; return (A && A.corto) || (INSTRUMENTOS[id] ? INSTRUMENTOS[id].d : TECNICAS[id] ? TECNICAS[id].d : '') || ''; }
function uinvComo(o) { const F = o.F; return (F.k === 'jefe' ? 'Beat the boss of level ' + F.L + ' and choose it' : F.k === 'cinco' ? 'Reach five sigma in level ' + F.L : F.k === 'rango' ? 'Reach rank ' + F.R + ', ' + RANGOS[F.R].n : F.k === 'azar' ? 'Only drops at random inside a level' : ''); }
// Frases enteras que caben en n líneas. Nunca se corta a media frase.
function uinvFrases(s, w, n, tam) { s = String(s || '').trim(); if (!s) return []; if (!/[.!?]$/.test(s)) s += '.'; const fr = s.split(/(?<=[.!?])\s+/); let acc = '';
  for (const f of fr) { const c = acc ? acc + ' ' + f : f; if (klineas(c, w, tam).length <= n) acc = c; else break; }
  if (!acc) return kcabe(klineas(s, w, tam), n, w);
  return klineas(acc, w, tam); }
// El dibujo de una opción, centrado en (cx, cy) y de lado l
function uinvIcono(k, id, cx, cy, l, alfa) { const ctx = UI_CTX;
  if (id === 'libre') { ctx.save(); ctx.globalAlpha *= 0.7 * (alfa === undefined ? 1 : alfa); ctx.strokeStyle = K.gris; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); const q = Math.round(l * 0.56); ctx.strokeRect(Math.round(cx - q / 2) + 0.5, Math.round(cy - q / 2) + 0.5, q, q); ctx.restore(); return; }
  if (k === 4) { const R = ultiDe(id); if (!R) return; ctx.save(); if (alfa !== undefined) ctx.globalAlpha *= alfa; ultiIcono(ctx, R, cx, cy, l); ctx.restore(); return; }
  udibujaArma(id, Math.round(cx - l / 2), Math.round(cy - l / 2), Math.round(l), alfa); }
// La etiqueta del nivel que lo abre, en la esquina de una opción cerrada. L3 premio del jefe, L3 en oro la de cinco sigma, R4 rango de la carrera
function uinvMarca(o, x, y) { const F = o.F; if (!F.L && !F.R) return; const s = (F.R ? 'R' : 'L') + (F.R || F.L), w = kancho(s, KE.dato) + 8, ctx = UI_CTX; kpoli(x - w, y, w, 16, 3, 0); ctx.fillStyle = F.k === 'cinco' ? K.amarillo : F.k === 'rango' ? '#e0b232' : K.azul3; ctx.fill(); ktx(s, x - w / 2, y + 1, KE.dato, F.k === 'jefe' ? K.hielo : K.borde, 'center'); }
function uinvPunto(x, y) { const ctx = UI_CTX; ctx.fillStyle = K.borde; ctx.beginPath(); ctx.arc(x, y, 5.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = K.amarillo; ctx.beginPath(); ctx.arc(x, y, 4, 0, 6.2832); ctx.fill(); }
// ----- la vista de huecos. Arriba las tres armas, abajo la técnica y la ulti -----
function uinvHuecos(ui, g, x, y, w, fondo, T, t) { const cat = uinvCatalogo(), gap = 8, H = fondo - y, h1 = Math.round((H - gap) * 0.56), h2 = H - gap - h1, w1 = Math.floor((w - 2 * gap) / 3), w2 = Math.floor((w - gap) / 2);
  for (let k = 0; k < 5; k++) { const ar = k < 3, cx = ar ? x + k * (w1 + gap) : x + (k - 3) * (w2 + gap), cw = ar ? (k === 2 ? x + w - cx : w1) : (k === 4 ? x + w - cx : w2);
    uinvHueco(ui, g, k, cat[k], cx, ar ? y : y + h1 + gap, cw, ar ? h1 : h2, t); } }
function uinvHueco(ui, g, k, ops, x, y, w, h, t) { const ctx = UI_CTX, col = INV_COL(k), id = uinvPuesto(k, g), zid = 'inv_hueco' + k, foco = ui.foco === zid && !ui.dedos, pul = ui.pulsado && ui.pulsado.id === zid, en = kentra(k * 0.035), hh = 22, vacio = id === 'libre';
  ctx.save(); if (en < 1) { ctx.globalAlpha *= en; ctx.translate(0, Math.round((1 - en) * 12)); }
  if (pul) { ctx.translate(x + w / 2, y + h / 2); ctx.scale(0.96, 0.96); ctx.translate(-x - w / 2, -y - h / 2); }
  kcaja(x, y, w, h, { col: foco ? 'azul' : 'azul3', c: 7, arriba: foco ? '#1c3486' : K.panel, abajo: K.panel2 });
  /* Sin franja de color. El color va en la tecla y en el nombre del hueco */
  let tx = x + 10; if (!UI_TACTIL) { const kw = 18; kpoli(tx, y + 5, kw, 15, 3, 0); ctx.fillStyle = col; ctx.fill(); ktx(INV_HUECOS[k].k, tx + kw / 2, y + 6, KE.dato, K.borde, 'center'); tx += kw + 6; }      // la tecla, solo con teclado
  { const n = INV_HUECOS[k].n, sobra = x + w - 8 - tx; ktx(kancho(n, KE.dato) <= sobra ? n : k === 4 ? 'ULT' : k === 3 ? 'Q' : n, tx, y + 6, KE.dato, col, 'left'); }
  const nAb = ops.filter(o => uinvTiene(k, o.id, g)).length, cuenta = nAb + '/' + ops.filter(o => uinvCuenta(k, o.id)).length, ar = k < 3, nom = uinvNombre(k, id, true), bob = Math.round(Math.sin(t * 2.2 + k) * 1.5);
  const eq = t - (ui.tPuesto || -9) < 0.6 && ui.tPuestoK === k ? 1 - (t - ui.tPuesto) / 0.6 : 0;      // el destello de lo recién puesto
  if (ar) { const l = Math.max(28, Math.min(64, w - 24, h - hh - 46)), cy = y + hh + 8 + l / 2;
    const gr = ctx.createRadialGradient(x + w / 2, cy, 2, x + w / 2, cy, l * 0.75); gr.addColorStop(0, uinvAlfa(col, 0.28 + 0.4 * eq)); gr.addColorStop(1, uinvAlfa(col, 0)); ctx.fillStyle = gr; ctx.fillRect(x + 4, cy - l, w - 8, l * 2);
    uinvIcono(k, id, x + w / 2, cy + bob, l);
    let tam = KE.titulo.px; while (tam > 13 && kancho(nom, tam, 'Goldman') > w - 12) tam--; const ny = y + hh + 8 + l + 6;
    ktx(klineas(nom, w - 10, tam, 'Goldman')[0], x + w / 2, ny, tam, vacio ? K.tenue : '#ffffff', 'center', 'Goldman');
    ktx(cuenta, x + w / 2, Math.min(y + h - 18, ny + tam + 5), KE.dato, K.tenue, 'center'); }
  else { const l = Math.max(28, Math.min(56, h - hh - 14)), cy = y + hh + 4 + (h - hh - 4) / 2, ix = x + 10 + l / 2;
    const gr = ctx.createRadialGradient(ix, cy, 2, ix, cy, l * 0.75); gr.addColorStop(0, uinvAlfa(col, 0.24 + 0.4 * eq)); gr.addColorStop(1, uinvAlfa(col, 0)); ctx.fillStyle = gr; ctx.fillRect(x + 4, cy - l, l * 2 + 12, l * 2);
    uinvIcono(k, id, ix, cy + bob, l); const tx2 = x + 10 + l + 10, sw = x + w - 10 - tx2;
    let tam = KE.titulo.px; while (tam > 13 && kancho(nom, tam, 'Goldman') > sw) tam--; ktx(klineas(nom, sw, tam, 'Goldman')[0], tx2, cy - tam + 1, tam, vacio ? K.tenue : '#ffffff', 'left', 'Goldman');
    ktx(cuenta, tx2, cy + 5, KE.dato, K.tenue, 'left'); }
  if (ops.some(o => uinvNuevo(k, o, g))) uinvPunto(x + w - 9, y + hh + 11);
  ctx.restore(); kzona(zid, x, y, w, h, 'inv:h:' + k); }
function uinvAlfa(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; }
// ----- el selector de un hueco. Todas las opciones en casillas y, debajo, la que miras con qué hace y cómo se abre -----
function uinvRejilla(n, w, h, min) { let mejor = null; for (let s = 76; s >= min; s -= 2) { const g = s >= 56 ? 8 : 6, c = Math.max(1, Math.floor((w + g) / (s + g))), r = Math.max(1, Math.floor((h + g) / (s + g))); if (c * r >= n) return { s, g, c, r, pags: 1 }; if (s === min || s - 2 < min) mejor = { s, g, c, r }; }
  const q = mejor || { s: min, g: 6, c: Math.max(1, Math.floor((w + 6) / (min + 6))), r: 1 }; q.pags = Math.ceil(n / (q.c * q.r)); return q; }
function uinvSelector(ui, g, k, x, y, w, fondo, T, t) { const ctx = UI_CTX, ops = uinvCatalogo()[k], col = INV_COL(k), puesto = uinvPuesto(k, g), hb = UI_TACTIL ? 38 : 34;
  ui.invVer = ui.invVer || {}; const ver = ops.find(o => o.id === ui.invVer[k]) || ops.find(o => o.id === puesto) || ops[0];
  // la cabecera. Atrás, el hueco con su tecla y cuántas tienes
  { const bw = 44 + (UI_TACTIL ? 0 : 26) + Math.ceil(kancho(INV_HUECOS[k].n, KE.titulo)) + 12, pul = ui.pulsado && ui.pulsado.id === 'inv_cierra', av = ui.foco === 'inv_cierra' && !ui.dedos ? 3 : 0;      /* atrás es el propio nombre del hueco, con su flecha. Así no hay dos VOLVER en pantalla */
    kboton('inv_cierra', x, y, bw, hb, '', ui, { accion: 'inv:x', fijo: true, sk: 3 }); const ox = av + (pul ? 1 : 0), cy = y + hb / 2;
    ctx.fillStyle = K.hielo; ctx.beginPath(); ctx.moveTo(x + 24 + ox, cy - 7); ctx.lineTo(x + 15 + ox, cy); ctx.lineTo(x + 24 + ox, cy + 7); ctx.lineTo(x + 27 + ox, cy + 4.5); ctx.lineTo(x + 21.5 + ox, cy); ctx.lineTo(x + 27 + ox, cy - 4.5); ctx.closePath(); ctx.fill();
    let kx = x + 38 + ox; if (!UI_TACTIL) { kpoli(kx, y + Math.round((hb - 17) / 2), 20, 17, 3, 0); ctx.fillStyle = col; ctx.fill(); ktx(INV_HUECOS[k].k, kx + 10, y + Math.round((hb - 17) / 2) + 2, KE.dato, K.borde, 'center'); kx += 26; }
    ktx(INV_HUECOS[k].n, kx, y + Math.round((hb - KE.titulo.px) / 2), KE.titulo, col, 'left'); }
  let tx = x + 44 + (UI_TACTIL ? 0 : 26) + Math.ceil(kancho(INV_HUECOS[k].n, KE.titulo)) + 24;
  const nAb = ops.filter(o => uinvTiene(k, o.id, g)).length;
  // las casillas
  const dh = 35 + (fondo - y >= 220 ? 3 : 2) * 16, ty = y + hb + 6,      /* la ficha de abajo mide lo que pide el texto más largo, así las casillas no saltan al tocar */ ah = fondo - dh - 8 - ty, R = uinvRejilla(ops.length, w, ah, UI_TACTIL ? Math.max(40, ktoque() - 4) : 34), per = R.c * R.r;
  ui.invPag = ui.invPag || {}; const pag = clamp(ui.invPag[k] === null || ui.invPag[k] === undefined ? Math.floor((ui.invPagDe || 0) / per) : ui.invPag[k], 0, R.pags - 1); ui.invPag[k] = pag; const vis = ops.slice(pag * per, pag * per + per);
  { let rx = x + w; if (R.pags > 1) { kboton('inv_mas', rx - 40, y, 40, hb, '>', ui, { tam: 16, sk: 0, accion: 'inv:p:1', apagado: pag >= R.pags - 1, fijo: true }); rx -= 46; ktx((pag + 1) + '/' + R.pags, rx - 6, y + Math.round((hb - 13) / 2), KE.dato, K.gris, 'right'); rx -= kancho('9/9', KE.dato) + 12; kboton('inv_menos', rx - 40, y, 40, hb, '<', ui, { tam: 16, sk: 0, accion: 'inv:p:-1', apagado: pag <= 0, fijo: true }); rx -= 50; }
    const s = nAb + '/' + ops.filter(o => uinvCuenta(k, o.id)).length; if (rx - kancho(s, KE.dato) - 18 > tx) { ktx(s, rx - 4, y + Math.round((hb - 13) / 2), KE.dato, K.tenue, 'right'); kcandado(rx - kancho(s, KE.dato) - 20, y + Math.round((hb - 13) / 2) - 1, K.tenue); } }
  const gw = R.c * (R.s + R.g) - R.g, gx = x + Math.max(0, Math.floor((w - gw) / 2)), nom = R.s >= 66, ed = t - (ui.tInv || -9);
  vis.forEach((o, i) => { const c = i % R.c, r = Math.floor(i / R.c), sx = gx + c * (R.s + R.g), sy = ty + r * (R.s + R.g), tiene = uinvTiene(k, o.id, g), pu = o.id === puesto, es = o.id === ver.id, zid = 'inv_op_' + o.id;
    const en = clamp((ed - i * 0.018) / 0.16, 0, 1), sac = es && !tiene && t - (ui.tNo || -9) < 0.35 ? Math.round(Math.sin((t - ui.tNo) * 60) * 3 * (1 - (t - ui.tNo) / 0.35)) : 0, foco = ui.foco === zid && !ui.dedos;
    ctx.save(); if (en < 1) { ctx.globalAlpha *= en; ctx.translate(0, Math.round((1 - en) * 8)); } ctx.translate(sac, 0);
    kcaja(sx, sy, R.s, R.s, { col: es ? 'naranja' : pu ? 'verde' : foco ? 'azul' : tiene ? 'azul3' : 'apagado', c: 5, sombra: es, arriba: pu ? '#123a3a' : tiene ? K.panel : '#0a0f30', abajo: K.panel2 });
    const l = nom ? R.s - 26 : R.s - 10, cy = sy + 5 + l / 2; uinvIcono(k, o.id, sx + R.s / 2, cy, l, tiene ? 1 : 0.42);
    if (nom) { const nm = uinvNombre(k, o.id, true); let tam = 13; ktx(klineas(nm, R.s - 6, tam)[0], sx + R.s / 2, sy + R.s - 18, tam, tiene ? K.hielo : K.tenue, 'center'); }
    if (!tiene) { kcandado(sx + 4, sy + 3, K.gris); uinvMarca(o, sx + R.s - 2, sy + R.s - 17); }      /* candado arriba y nivel abajo, el dibujo se sigue viendo */
    if (pu) { kpoli(sx + R.s - 17, sy + 4, 13, 9, 2, 0); ctx.fillStyle = K.verde; ctx.fill(); ctx.strokeStyle = K.borde; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(sx + R.s - 14, sy + 8.5); ctx.lineTo(sx + R.s - 11.5, sy + 11); ctx.lineTo(sx + R.s - 7, sy + 6); ctx.stroke(); }
    if (uinvNuevo(k, o, g)) uinvPunto(sx + 6, sy + 6);
    ctx.restore(); kzona(zid, sx, sy, R.s, R.s, 'inv:o:' + k + ':' + o.id); });
  // la que miras. Nombre y si la llevas, qué hace en frases enteras y, si está cerrada, cómo se abre
  const dy = fondo - dh, tiene = uinvTiene(k, ver.id, g), pu = ver.id === puesto; kplaca(x, dy, w, dh, tiene ? (pu ? 'verde' : 'azul3') : 'apagado');
  const px = x + 10, pw = w - 20, et = pu ? 'IN USE' : tiene ? 'READY' : 'LOCKED', ew = kancho(et, KE.dato) + 14;
  kpoli(x + w - 8 - ew, dy + 7, ew, 18, 3, 2); ctx.fillStyle = pu ? K.verde : tiene ? K.azul2 : K.apagado; ctx.fill(); ktx(et, x + w - 8 - ew / 2, dy + 9, KE.dato, pu ? K.borde : K.hielo, 'center');
  { const nm = uinvNombre(k, ver.id, false), sw = pw - ew - 10; let tam = KE.titulo.px; while (tam > 13 && kancho(nm, tam, 'Goldman') > sw) tam--; ktx(kancho(nm, tam, 'Goldman') <= sw ? nm : uinvNombre(k, ver.id, true), px, dy + 8, tam, '#ffffff', 'left', 'Goldman'); }
  const nl = Math.max(1, Math.floor((dh - 30) / 16)), como = tiene ? '' : uinvComo(ver), ls = uinvFrases(uinvLinea(k, ver.id), pw, como ? Math.max(1, nl - 1) : nl, KE.cuerpo);
  ls.forEach((l, i) => ktx(l, px, dy + 29 + i * 16, KE.cuerpo, K.hielo, 'left'));
  if (como) { const cy = dy + 29 + ls.length * 16, fl = t - (ui.tNo || -9) < 0.5 ? 1 : 0; kcandado(px, cy + 1, K.amarillo); ktx(como, px + 16, cy, KE.cuerpo, fl ? '#ffffff' : K.amarillo, 'left'); } }
// Los toques del inventario. Va delante de carreraAccion, que es lo primero que mira principal.js
function uinvAccion(a, ui, g, guarda) {
  if (a === 'volver' && ui.modo === 'personaje' && (ui.tabP || 0) === 1 && ui.invH >= 0) { ui.foco = 'inv_hueco' + ui.invH; ui.invH = -1; return true; }      /* atrás primero cierra el selector */
  if (typeof a !== 'string' || !a.startsWith('inv:')) return false; const q = a.split(':'), cat = uinvCatalogo(); ui.invVer = ui.invVer || {}; ui.invPag = ui.invPag || {};
  if (q[1] === 'h') { const k = clamp(+q[2] || 0, 0, 4), pu = uinvPuesto(k, g), i = Math.max(0, cat[k].findIndex(o => o.id === pu)); ui.invH = k; ui.tInv = ui.t; ui.invVer[k] = pu; g.vistoTaquilla = g.vistoTaquilla || {}; g.vistoTaquilla[(k === 4 ? 'u_' : 'a_') + pu] = true; ui.invPag[k] = null; ui.invPagDe = i; ui.foco = 'inv_op_' + pu; return true; }
  if (q[1] === 'x') { if (ui.invH >= 0) ui.foco = 'inv_hueco' + ui.invH; ui.invH = -1; return true; }
  if (q[1] === 'p') { const k = ui.invH; if (k >= 0) { ui.invPag[k] = Math.max(0, (ui.invPag[k] || 0) + (+q[2] || 0)); ui.tInv = ui.t; } return true; }
  if (q[1] === 'o') { const k = clamp(+q[2] || 0, 0, 4), id = q.slice(3).join(':'), o = cat[k].find(z => z.id === id); if (!o) return true; ui.invVer[k] = id; ui.foco = 'inv_op_' + id;
    if (!uinvTiene(k, id, g)) { ui.tNo = ui.t; return true; }
    g.vistoTaquilla = g.vistoTaquilla || {}; g.vistoTaquilla[(k === 4 ? 'u_' : 'a_') + id] = true; const antes = uinvPuesto(k, g);
    if (k < 3) { g.inventario = g.inventario || ['emisor', 'latigo', 'lanzaW']; g.inventario[k] = id; ui.armaSel = id; }
    else if (k === 3) g.tecnica = id === 'libre' ? null : id; else carreraDe(g).ulti = id;
    if (antes !== id) { ui.tArma = ui.t; ui.tPuesto = ui.t; ui.tPuestoK = k; } guarda(); return true; }
  return true; }
if (typeof carreraAccion === 'function') { const _carreraAccion = carreraAccion; carreraAccion = function (a, ui, g, guarda) { return uinvAccion(a, ui, g, guarda) || _carreraAccion(a, ui, g, guarda); }; }
// Carnet: el mismo carnet colgado del primer día. Por detrás, el expediente
function upjCarnet(ui, x, y, w, h, T) { const t = ui.t, cw = Math.min(w - 2 * KM.pad, 360, Math.round((h - 2 * KM.pad - 24) / 0.62)), ch = Math.round(cw * 0.62), cy = y + Math.round(h / 2) + 12;      /* Las pestañas ya no van en el panel. El carnet cuelga centrado */      /* deja ver el marco de píxel de abajo. Lo de arriba que queda bajo las pestañas es solo el blanco de la funda */
  if (!CAR.vivo || CAR.modo !== 'pj' || CAR.VW !== VW || CAR.VH !== VH || Math.abs(CAR.C.cw - cw) > 0.5) carnetNuevo({ cx: x + w / 2, cy, cw, ay: y + 12, modo: 'pj' });
  const Q = CAR; { Q.acu = (Q.acu || 0) + (Q.t === null ? 0 : Math.min(0.05, Math.max(0, t - Q.t))); Q.t = t; while (Q.acu >= 1 / 120) { carnetPaso(1 / 120); Q.acu -= 1 / 120; } }
  Q.alza += ((Q.coge ? 1 : 0) - Q.alza) * 0.2; ucarnetVivo(ui, 9, t); }
// El dorso del carnet en la taquilla: el expediente del turno
function ucarnetExpediente(ui, C) { const ctx = UI_CTX, g = ui.guarda, r = g.records, BC = ubestCuenta(g), vistas = BC[0];
  ctx.fillStyle = '#1b2136'; ctx.fillRect(C.x, C.y + 18, C.cw, 22); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(C.x, C.y + 20, C.cw, 3);
  ktx('SHIFT RECORD', C.x + 18, C.y + 50, KE.dato, '#1d3f84', 'left');
  const cw2 = Math.floor((C.cw - 36) / 2), filas = [['NIGHTS', String(r.partidas || 0)], ['BEST', (r.mejorSigma || 0).toFixed(1) + ' σ'], ['DISCOVERIES', String(r.victorias || 0)], ['BOSSES', String(r.jefes || 0)], ['ENTRIES', vistas + ' / ' + BC[1]], ['FACTS', String(Object.keys(g.hechos || {}).length)]];
  filas.forEach(([a, b], k) => { const col = Math.floor(k / 3), fx = C.x + 18 + col * (cw2 + 4), fy = C.y + 72 + (k % 3) * 18; ktx(a, fx, fy, KE.dato, '#5a6478', 'left'); ktx(b, fx + cw2 - 10, fy, KE.dato, '#1b2136', 'right'); ctx.fillStyle = '#d4d9e2'; ctx.fillRect(fx, fy + 15, cw2 - 10, 1); });
  ctx.fillStyle = '#b8c0cc'; ctx.fillRect(C.x + 18, C.y + C.ch - 26, 150, 1); ktx('Signature', C.x + 18, C.y + C.ch - 22, KE.dato, '#5a6478', 'left');
  const nom = g.nombre || ''; if (nom) { ctx.save(); ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#1d2c6e'; ctx.textAlign = 'left'; ctx.translate(C.x + 24, C.y + C.ch - 34); ctx.rotate(-0.06); ctx.fillText(nom, 0, 0); ctx.restore(); }
  ktx('Emergencies ext. 4401', C.x + C.cw - 14, C.y + C.ch - 22, KE.cuerpo, '#b8382c', 'right'); if (typeof carreraDorso === 'function') carreraDorso(ui, C); }      /* La carrera en el expediente */
// ===================== bestiario =====================
// Índice por familias y ficha con el retrato grande.
function ucuaderno(ui) { bCuaderno(ui); }
// Qué cuadros de la sala usa cada ficha y cómo se apoya. Tauón y lambda usan el dibujo de su pariente con su tinte.
const U_FMON = { chispa: 0.1, neutrino: 0.2, proton: 0.12, neutron: 0.12, muon: 0.14, pion: 0.07, kaon: 0.085, nucleo: 0.16 }, U_FRC = {};
function ufmon(k) { const pre = FICHAS[k] && FICHAS[k].spr || k, base = pre.replace('anti', ''); return { pre, per: U_FMON[base] || 0.12, flota: base === 'pion' || base === 'kaon' }; }
function ufrMon(k) { const pre = ufmon(k).pre; if (U_FRC[pre]) return U_FRC[pre]; let l = Object.keys(M.frames).filter(q => q.startsWith(pre + '_m')).sort((a, b) => +a.split('_m')[1] - +b.split('_m')[1]); if (!l.length && M.frames[pre + '_q']) l = [pre + '_q']; return (U_FRC[pre] = l); }
// Vídeo a pantalla completa, recortado para cubrir y sin suavizar, que es píxel. Devuelve si había fotograma.
function uvideo(v) { if (!v || v.readyState < 2 || !v.videoWidth) return false; const ctx = UI_CTX, k = Math.max(VW / v.videoWidth, VH / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(v, Math.round((VW - w) / 2), Math.round((VH - h) / 2), Math.round(w), Math.round(h)); ctx.restore(); return true; }
let RETRATOS_IMG = null, UI_NOMBRE = 'Student';
const conNombre = (s) => String(s).replace(/\{n\}/g, UI_NOMBRE);
// El retrato de quien habla. Los jefes mueven la máscara mientras hablan.
function uretrato(q, x, y, l, habla) { const ctx = UI_CTX, P = PERSONAJES[q] || PERSONAJES.souto; kpoli(x - 2, y - 2, l + 4, l + 4, 5, 0); ctx.fillStyle = P.col; ctx.fill(); kpoli(x, y, l, l, 4, 0); ctx.fillStyle = '#060a20'; ctx.fill();
  if (RETRATOS_IMG && P.ix >= 0) { ctx.save(); kpoli(x, y, l, l, 4, 0); ctx.clip(); ctx.imageSmoothingEnabled = l < 96; ctx.drawImage(RETRATOS_IMG, (P.ix + (habla && q !== 'estudiante' ? 1 : 0)) * 128, 0, 128, 128, x, y, l, l); ctx.restore(); }
  else { ctx.fillStyle = P.col; ctx.beginPath(); ctx.arc(x + l / 2, y + l * 0.42, l * 0.2, 0, 6.2832); ctx.fill(); ctx.fillRect(x + l * 0.22, y + l * 0.68, l * 0.56, l * 0.32); } }
// La radio nunca enseña más de dos líneas. El mensaje se corta por ' | ' y por frases, se junta en trozos de dos líneas como mucho y cada trozo dura lo que se tarda en escribirlo y leerlo.
// ===================== Ayudas nuevas =====================
// La radio en plena pelea. El saludo, lo marcado como vital, el jefe y la elite pasan siempre. De lo demas, una frase por oleada. La que no cabe espera a la oleada siguiente
function uradioCabe(r, ui) { if (!G || !G.niv || ui.tutorial || ui.practica || G.fin) return true; if (r.vital || r.saludo || r.desde || G.jefe || G.elite || G.oleada >= NIV_OLAS) return true; if (G.radioOla === G.oleada) return false; G.radioOla = G.oleada; return true; }
// Cuantas fichas del bestiario llevas y de cuantas. Las mismas cuentas que hace el bestiario por dentro
function ubestCuenta(g) { try { if (typeof b15Lista === 'function' && typeof b17Cuentan === 'function') { const L = b17Cuentan(b15Lista(), g); return [L.filter(F => bNivelE(F, g) > 0).length, L.length]; } } catch (e) { } return [ORDEN_FICHAS.filter(k => univel(k, g) > 0).length, ORDEN_FICHAS.length]; }
// En la demo la taquilla solo cuenta lo que la demo deja conseguir
const uinvCuenta = (k, id) => typeof demoActiva !== 'function' || !demoActiva() || typeof demoDe !== 'function' || demoDe(k, id).ver === 'demo';
// El boton del sonido del menu. Con los ajustes escondidos no habia forma de quitarlo en movil
// La rueda de los ajustes. Arriba a la derecha del menu, junto al sonido y a la pantalla completa, con su misma caja.
// Una rueda dentada de pixel en una rejilla de once por once: ocho dientes con su hueco entre uno y otro, y el agujero en el centro.
const AJ_RUEDA = ['....###....', '.##.###.##.', '.#########.', '..#######..', '####...####', '####...####', '####...####', '..#######..', '.#########.', '.##.###.##.', '....###....'];

function ubotonAj(ui, x, y, s) {
  const ctx = UI_CTX, pul = ui.pulsado && ui.pulsado.id === 'ajustes', foco = pul || (ui.foco === 'ajustes' && !ui.dedos);
  kcaja(x, y, s, s, { col: foco ? K.azul : K.azul3, c: 5, sk: 0, arriba: foco ? '#1c7cf0' : K.panel, abajo: foco ? '#0a4ec8' : K.panel2 });
  const u = Math.max(1, Math.floor((s - 6) / 11)), gx = x + Math.round((s - 11 * u) / 2), gy = y + Math.round((s - 11 * u) / 2);
  ctx.fillStyle = foco ? '#ffffff' : K.hielo;
  AJ_RUEDA.forEach((fila, f) => { for (let c = 0; c < 11; c++) { if (fila[c] !== '#') continue; let w = 1; while (c + w < 11 && fila[c + w] === '#') w++; ctx.fillRect(gx + c * u, gy + f * u, w * u, u); c += w - 1; } });
  kzona('ajustes', x, y, s, s, 'ajustes');
}
function ubotonSon(ui, x, y, s) { const ctx = UI_CTX, on = !!(ui.guarda && ui.guarda.ajustes && ui.guarda.ajustes.sonido), pul = ui.pulsado && ui.pulsado.id === 'sonido', foco = pul || (ui.foco === 'sonido' && !ui.dedos);
  kcaja(x, y, s, s, { col: foco ? K.azul : K.azul3, c: 5, sk: 0, arriba: foco ? '#1c7cf0' : K.panel, abajo: foco ? '#0a4ec8' : K.panel2 });
  const u = Math.max(2, Math.round(s / 15)), cx = x + Math.round(s / 2) - 3 * u, cy = y + Math.round(s / 2); ctx.fillStyle = foco ? '#ffffff' : K.hielo;
  ctx.fillRect(cx - 2 * u, cy - u, 2 * u, 2 * u); ctx.fillRect(cx, cy - 2 * u, u, 4 * u); ctx.fillRect(cx + u, cy - 3 * u, u, 6 * u);
  if (on) { ctx.fillRect(cx + 3 * u, cy - u, u, 2 * u); ctx.fillRect(cx + 5 * u, cy - 2 * u, u, 4 * u); }
  else { ctx.fillStyle = '#ff6a5a'; for (let i = 0; i < 4; i++) { ctx.fillRect(cx + (3 + i) * u, cy - 2 * u + i * u, u, u); ctx.fillRect(cx + (6 - i) * u, cy - 2 * u + i * u, u, u); } }
  kzona('sonido', x, y, s, s, 'aj_sonido'); }
// La pantalla de fin de demo. Sale al ganar el último nivel de la demo, desde el botón DEMO COMPLETE. Da las gracias y ofrece volver a jugar.
function udemoFin(ui) { const ctx = UI_CTX, T = ktoque(), cx = Math.round(VW / 2), cy = Math.round(VH / 2);
  ctx.fillStyle = '#050818'; ctx.fillRect(0, 0, VW, VH); kfondo(ui, 'foco');
  krot('THANK YOU', cx, cy - 74, 34, { al: 'center', col: 'azul' });
  ktx('Thanks for playing the Clash of Quarks demo.', cx, cy - 18, KE.cuerpo, K.hielo, 'center');
  kboton('f_niveles', cx - 110, cy + 22, 220, T, 'PLAY AGAIN', ui, { primario: true, tam: 16 }); }
function uradioPartes(r, w) { const t = conNombre(r.txt), ancho = w - 52 - 14, cabe = (s) => klineas(s, ancho, 13, 'ChakraB').length <= 2, partes = [];
  for (const bloque of t.split(/\s*\|\s*/)) { let cur = '';
    for (const fr of bloque.split(/(?<=[.!?])\s+(?=\S)/)) { const j = cur ? cur + ' ' + fr : fr; if (cabe(j)) { cur = j; continue; } if (cur) partes.push(cur);
      if (cabe(fr)) { cur = fr; continue; } const pals = fr.split(' '); let n = 1, c2 = ''; for (const pal of pals) { const k = c2 ? c2 + ' ' + pal : pal; if (cabe(k)) c2 = k; else { n++; c2 = pal; } }      /* una frase sola que no cabe se corta por palabras en trozos parejos, para que no quede una palabra suelta */
      const meta = fr.length / n, trozos = []; c2 = ''; for (const pal of pals) { const k = c2 ? c2 + ' ' + pal : pal; if (c2 && (!cabe(k) || c2.length >= meta * 0.92 && trozos.length < n - 1 || /,$/.test(c2) && c2.length >= meta * 0.6 && trozos.length < n - 1)) { trozos.push(c2); c2 = pal; } else c2 = k; } trozos.push(c2); partes.push(...trozos.slice(0, -1)); cur = trozos[trozos.length - 1]; }
    if (cur) partes.push(cur); }
  r.partes = partes.filter(s => s && s.trim()).map(s => ({ t: s, d: 1.2 + s.length / 55 + s.length / 16 })); r.dur = r.partes.reduce((a, q) => a + q.d, 0); }
// Un mensaje con retrato a la izquierda y el texto al lado, como un chat. Devuelve la altura.
function uchat(x, y, w, q, txt, ed, o) { o = o || {}; const ctx = UI_CTX, P = PERSONAJES[q] || PERSONAJES.souto, t = conNombre(txt), l = o.l || 52, tam = o.tam || 14, hayR = P.ix >= 0, pd = 10, izq = hayR ? pd + l + pd : pd + 2, ls = klineas(t, w - izq - pd - 2, tam, 'ChakraB');      /* Aire de 10 alrededor de la cara y del texto */
  /* la caja se ajusta al texto: ancho de la línea más larga y alto justo, con el texto centrado en vertical junto a la cara */
  ctx.font = kfu(tam, 'ChakraB'); const tw = Math.max(...ls.map(ln => ctx.measureText(ln).width)), nom = q === 'estudiante' ? UI_NOMBRE : P.n, eti = nom ? (nom + (P.cargo && q !== 'estudiante' ? ' · ' + P.cargo : '')).toUpperCase() : '';
  ctx.font = kfu(KE.dato); const ew = eti ? ctx.measureText(eti).width + 34 : 0, wb = Math.round(Math.min(w, Math.max(izq + tw + pd + 2, izq + ew, 150))); x = Math.round(x + (w - wb) / 2);
  const th = ls.length * (tam + 5) - 5, h = Math.max(hayR ? l + 2 * pd + 4 : 0, th + 2 * pd + 10); if (o.fondo !== undefined) y = o.fondo - h; const tx = x + izq, ty = y + Math.round((h - th) / 2) + 3;      /* la etiqueta del nombre asoma 10 por arriba, el texto baja 3 */
  const n = Math.floor(ed * 55), habla = n < t.length && Math.floor(ed * 7) % 2 === 0;
  kcaja(x, y, wb, h, { col: q === 'estudiante' ? 'azul' : q === 'narrador' ? 'apagado' : 'naranja', c: 7 }); if (hayR) uretrato(q, x + pd, y + Math.round((h - l) / 2) + 2, l, habla);
  if (eti) ketiqueta(eti, tx, y - 10, q === 'estudiante' ? 'azul' : 'naranja');
  let c = 0; ls.forEach((ln, j) => { const parte = ln.slice(0, Math.max(0, n - c)); if (parte) ktx(parte, tx, ty + j * (tam + 5), tam, q === 'narrador' ? K.gris : '#ffffff', 'left', 'ChakraB'); c += ln.length + 1; }); return h; }
// Primer día. El carnet de acceso con tu foto, tu nombre y que estás de prácticas. El nombre se escribe en el propio carnet.
function geoCarnet(o) { o = o || {}; const cw = o.cw || Math.min(360, VW - 60), ch = Math.round(cw * 0.62), x = Math.round((o.cx || VW / 2) - cw / 2), y = Math.round((o.cy || VH / 2 - 8) - ch / 2), ph = Math.round(ch * 0.56), pw = Math.round(ph * 0.8);
  return { x, y, cw, ch, pw, ph, px: x + 16, py: y + 52, nx: x + 16 + pw + 16, ny: y + 70, nw: cw - pw - 48, nh: 30 }; }
// ===================== el carnet colgado =====================
// Un carnet de verdad colgado de una cinta. La cinta son dos tiras de partículas (verlet) que salen del cuello, se juntan en una grapa de metal
// y un mosquetón la une a la ranura del carnet. El carnet es un sólido rígido: pesa, se balancea, se coge por donde lo pilles y se le da la vuelta.
const CAR = { vivo: false };
const CAR_N = 11, CAR_G = 1500, CAR_CLIP = 17;
function carnetRot(x, y, a) { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; }
function carnetNuevo(o) { const C = geoCarnet(o), cx = C.x + C.cw / 2, cy = C.y + C.ch / 2, kx = cx, ky = C.y - CAR_CLIP + 6, tiras = [];
  for (const sx of [-1, 1]) { const ax = cx + sx * Math.min(92, C.cw * 0.26), ay = o && o.ay !== undefined ? o.ay : -34, p = []; for (let i = 0; i <= CAR_N; i++) { const u = i / CAR_N, x = ax + (kx + sx * 5 - ax) * u, y = ay + (ky - ay) * u; p.push({ x, y, px: x, py: y }); }
    tiras.push({ ax, ay, p, l: Math.hypot(kx + sx * 5 - ax, ky - ay) * 1.03 / CAR_N, sx }); }
  Object.assign(CAR, { vivo: true, modo: o && o.modo || 'nombre', VW, VH, C, cx, cy, vx: 0, vy: 0, a: 0, w: 0, ry: 0, wy: 0, pcx: cx, pcy: cy, pa: 0, k: { x: kx, y: ky, px: kx, py: ky }, tiras, coge: null, alza: 0, t: null, toques: 0 });
  for (let i = 0; i < 240; i++) carnetPaso(1 / 120); CAR.vx = CAR.vy = CAR.w = 0; }
function carnetAgujero() { const h = carnetRot(0, -CAR.C.ch / 2 + 9, CAR.a); return [CAR.cx + h[0], CAR.cy + h[1], h[0], h[1]]; }
function carnetPaso(dt) { const Q = CAR, C = Q.C, I = (C.cw * C.cw + C.ch * C.ch) / 12, wm = 1, wI = 1 / I;
  /* fuerzas: peso, aire y la mano que lo coge */
  Q.vy += CAR_G * dt; Q.vx *= 1 - 0.9 * dt; Q.vy *= 1 - 0.9 * dt; Q.w *= 1 - 2.2 * dt;
  if (Q.coge) { const r = carnetRot(Q.coge.lx, Q.coge.ly, Q.a), gx = Q.cx + r[0], gy = Q.cy + r[1], vgx = Q.vx - Q.w * r[1], vgy = Q.vy + Q.w * r[0];
    const fx = 260 * (Q.coge.x - gx) - 26 * vgx, fy = 260 * (Q.coge.y - gy) - 26 * vgy; Q.vx += fx * wm * dt; Q.vy += (fy - CAR_G * 0.85) * wm * dt; Q.w += (r[0] * fy - r[1] * fx) * wI * dt; }
  Q.pcx = Q.cx; Q.pcy = Q.cy; Q.pa = Q.a; Q.cx += Q.vx * dt; Q.cy += Q.vy * dt; Q.a += Q.w * dt;
  /* la vuelta: el carnet se queda de cara o de espaldas, nunca de canto */
  Q.wy += (-34 * Math.sin(2 * Q.ry) - 3.2 * Q.wy) * dt; Q.ry += Q.wy * dt;
  /* la cinta: partículas ligeras con gravedad */
  const K = Q.k; for (const T of Q.tiras) for (let i = 1; i <= CAR_N; i++) { const p = T.p[i], vx = (p.x - p.px) * 0.985, vy = (p.y - p.py) * 0.985; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + CAR_G * 0.35 * dt * dt; }
  { const vx = (K.x - K.px) * 0.985, vy = (K.y - K.py) * 0.985; K.px = K.x; K.py = K.y; K.x += vx; K.y += vy + CAR_G * dt * dt; }
  for (let it = 0; it < 14; it++) {
    for (const T of Q.tiras) { T.p[0].x = T.ax; T.p[0].y = T.ay; const fin = T.p[CAR_N]; fin.x = K.x + T.sx * 3; fin.y = K.y;
      for (let i = 0; i < CAR_N; i++) { const a = T.p[i], b = T.p[i + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-6, e = (d - T.l) / d;
        if (i === 0) { b.x -= dx * e; b.y -= dy * e; } else if (i === CAR_N - 1) { a.x += dx * e; a.y += dy * e; const tx = dx * e * 0.35, ty = dy * e * 0.35; K.x -= tx; K.y -= ty; } else { a.x += dx * e * 0.5; a.y += dy * e * 0.5; b.x -= dx * e * 0.5; b.y -= dy * e * 0.5; } } }
    /* el mosquetón: barra rígida entre la grapa y la ranura del carnet */
    const h = carnetAgujero(), dx = h[0] - K.x, dy = h[1] - K.y, d = Math.hypot(dx, dy) || 1e-6, nx = dx / d, ny = dy / d, c = d - CAR_CLIP;
    if (Math.abs(c) > 0.01) { const rn = h[2] * ny - h[3] * nx, wc = wm + rn * rn * wI, wk = 2.2, l = c / (wc + wk);
      K.x += nx * l * wk; K.y += ny * l * wk; Q.cx -= nx * l * wm; Q.cy -= ny * l * wm; Q.a -= rn * l * wI; } }
  Q.vx = (Q.cx - Q.pcx) / dt; Q.vy = (Q.cy - Q.pcy) / dt; Q.w = (Q.a - Q.pa) / dt; }
function carnetLocal(x, y) { const Q = CAR, r = carnetRot(x - Q.cx, y - Q.cy, -Q.a), s = Math.max(0.15, Math.abs(Math.cos(Q.ry))) * (1 + 0.05 * Q.alza); return [r[0] / s, r[1] / (1 + 0.05 * Q.alza)]; }
function carnetAgarra(x, y, t) { if (!CAR.vivo) return false; const l = carnetLocal(x, y); if (Math.abs(l[0]) > CAR.C.cw / 2 + 6 || Math.abs(l[1]) > CAR.C.ch / 2 + 6) return false;
  const r = carnetRot(x - CAR.cx, y - CAR.cy, -CAR.a); CAR.coge = { lx: r[0], ly: r[1], x, y, x0: x, y0: y, t0: t, lejos: 0 }; return true; }
function carnetMueve(x, y) { const G_ = CAR.coge; if (!G_) return; G_.lejos = Math.max(G_.lejos, Math.hypot(x - G_.x0, y - G_.y0)); G_.x = x; G_.y = y; }
function carnetSuelta(t) { const G_ = CAR.coge; if (!G_) return; CAR.coge = null;
  if (G_.lejos < 6 && t - G_.t0 < 0.3) { CAR.wy += (Math.cos(CAR.ry) >= 0 ? 1 : -1) * 15; CAR.toques++; CAR.w += (Math.random() - 0.5) * 2; }      // un toque corto le da la vuelta
  else CAR.wy += clamp(CAR.vx * 0.012, -9, 9); }      // si lo sueltas con fuerza de lado, gira sobre la cinta
/* dónde cae la línea del nombre en la pantalla, para poner encima el campo de texto invisible */
function carnetCampo() { if (!CAR.vivo) { const C = geoCarnet(); return { x: C.nx, y: C.ny, w: C.nw, h: C.nh, vale: true }; }
  const Q = CAR, C = Q.C, s = Math.abs(Math.cos(Q.ry)), ls = [[C.nx, C.ny], [C.nx + C.nw, C.ny], [C.nx, C.ny + C.nh], [C.nx + C.nw, C.ny + C.nh]].map(([x, y]) => { const r = carnetRot((x - (C.x + C.cw / 2)) * s, y - (C.y + C.ch / 2), Q.a); return [Q.cx + r[0], Q.cy + r[1]]; });
  const xs = ls.map(p => p[0]), ys = ls.map(p => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys), vale: !Q.coge && Math.cos(Q.ry) > 0.85 }; }
// La cinta: una tira plana de tela que se tuerce. Se pinta por tramos con su luz, las costuras de los bordes y el logo impreso
function ucinta(T, K) { const ctx = UI_CTX, p = T.p.map(q => [q.x, q.y]); p[p.length - 1] = [K.x + T.sx * 3, K.y]; const n = p.length, W = 14, nor = [];
  for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1; nor.push([-dy / d, dx / d]); }
  const tw = p.map((q, i) => { const giro = Math.cos(i * 0.42 + T.sx * 0.8 + (nor[i][0] - 0.0) * 1.6); return 0.42 + 0.58 * Math.abs(giro); });      // cuánto mira a cámara cada trozo
  const borde = (s, k) => p.map((q, i) => [q[0] + nor[i][0] * s * W / 2 * tw[i] * k, q[1] + nor[i][1] * s * W / 2 * tw[i] * k]);
  const L = borde(-1, 1), R = borde(1, 1);
  for (let i = 0; i < n - 1; i++) { const f = (tw[i] + tw[i + 1]) / 2, luz = 0.55 + 0.45 * f + 0.12 * nor[i][0] * T.sx; ctx.beginPath(); ctx.moveTo(L[i][0], L[i][1]); ctx.lineTo(L[i + 1][0], L[i + 1][1]); ctx.lineTo(R[i + 1][0], R[i + 1][1]); ctx.lineTo(R[i][0], R[i][1]); ctx.closePath();
    ctx.fillStyle = 'rgb(' + Math.round(clamp(200 * luz, 0, 255)) + ',' + Math.round(clamp(18 * luz, 0, 255)) + ',' + Math.round(clamp(34 * luz, 0, 255)) + ')'; ctx.fill(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 0.6; ctx.stroke(); }
  ctx.save(); ctx.setLineDash([2, 2]); ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(70,0,8,0.85)';
  for (const k of [-0.72, 0.72]) { const b = borde(Math.sign(k), Math.abs(k)); ctx.beginPath(); b.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); }      // las costuras
  ctx.restore();
  let acum = 0, sig = 18 + 9 * T.sx; for (let i = 0; i < n - 1; i++) { const d = Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); while (acum + d >= sig) { const u = (sig - acum) / d, x = p[i][0] + (p[i + 1][0] - p[i][0]) * u, y = p[i][1] + (p[i + 1][1] - p[i][1]) * u, f = tw[i];      // el logo del anillo impreso cada 22 px
      if (f > 0.55) { const dx = p[i + 1][0] - p[i][0], dy = p[i + 1][1] - p[i][1]; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(1, f); ctx.fillStyle = 'rgba(255,236,236,' + (0.55 + 0.35 * f).toFixed(2) + ')';      // la serigrafía de la cinta: letras de molde que se leen como palabra a esta distancia
        for (let j = 0; j < 9; j++) { const w = [2, 1.4, 2, 2, 1.4, 2, 1.4, 2, 2][j], hh = j % 3 === 1 ? 4 : 5; ctx.fillRect(-12 + j * 2.8, -hh / 2, w, hh); } ctx.fillStyle = '#ffd36a'; ctx.fillRect(15, -1.5, 3, 3); ctx.restore(); } sig += 40; } acum += d; } }
// La grapa que junta las dos tiras y el mosquetón que baja a la ranura. Metal con su brillo
function uherraje(K, h) { const ctx = UI_CTX, a = Math.atan2(h[1] - K.y, h[0] - K.x) - Math.PI / 2;
  ctx.save(); ctx.translate(K.x, K.y); ctx.rotate(a);
  const mg = ctx.createLinearGradient(-8, 0, 8, 0); mg.addColorStop(0, '#5d6772'); mg.addColorStop(0.45, '#e8eef4'); mg.addColorStop(0.6, '#aeb8c3'); mg.addColorStop(1, '#4a535e');
  ctx.fillStyle = mg; kpoli(-8, -6, 16, 8, 2, 0); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(-8, -1, 16, 1);      // la grapa
  ctx.strokeStyle = mg; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 4, 3, 0, 6.2832); ctx.stroke();      // el giratorio
  ctx.beginPath(); ctx.ellipse(0, 11, 3.6, 5.6, 0, 0, 6.2832); ctx.lineWidth = 2.2; ctx.stroke(); ctx.strokeStyle = 'rgba(30,36,44,0.8)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2.2, 8); ctx.lineTo(3.2, 13); ctx.stroke();      // el mosquetón con su gatillo
  ctx.restore(); }
function uanilla(h, a) { const ctx = UI_CTX; ctx.save(); ctx.translate(h[0], h[1] - 3); ctx.rotate(a); ctx.strokeStyle = '#c9d2dc'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.ellipse(0, 0, 5, 3.4, 0, Math.PI * 0.95, Math.PI * 2.05); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.ellipse(0, -0.6, 4.2, 2.6, 0, Math.PI * 1.15, Math.PI * 1.6); ctx.stroke(); ctx.restore(); }
// La cara del carnet. Se pinta en el sitio de reposo (C) y la transformación del cuerpo rígido la lleva a donde esté
function ucarnetCara(ui, C, ok, t) { const ctx = UI_CTX;
  ctx.fillStyle = '#1d3f84'; ctx.fillRect(C.x, C.y + 13, C.cw, 34); ctx.fillStyle = '#2a5fbe'; ctx.fillRect(C.x, C.y + 47, C.cw, 2);      // banda del laboratorio, por debajo de la ranura
  ktx('GALICERN', C.x + 16, C.y + 15, KE.dato, '#ffffff', 'left'); ktx('Access  ·  Main ring', C.x + 16, C.y + 31, KE.cuerpo, '#9fe8ff', 'left');      /* letra de 13 como poco */      // la empresa (nota de Michael)
  ctx.globalAlpha = 0.06; for (let k = 0; k < 10; k++) { ctx.beginPath(); ctx.arc(C.x + C.cw - 40, C.y + C.ch - 30, 14 + k * 9, 0, 6.2832); ctx.lineWidth = 1; ctx.strokeStyle = '#1d3f84'; ctx.stroke(); } ctx.globalAlpha = 1;      // guilloché de fondo
  ctx.fillStyle = '#1b2136'; ctx.fillRect(C.px - 2, C.py - 2, C.pw + 4, C.ph + 4); const fg = ctx.createLinearGradient(0, C.py, 0, C.py + C.ph); fg.addColorStop(0, '#5a7fb8'); fg.addColorStop(1, '#22345e'); ctx.fillStyle = fg; ctx.fillRect(C.px, C.py, C.pw, C.ph);      // la foto
  if (RETRATOS_IMG) { ctx.save(); ctx.beginPath(); ctx.rect(C.px, C.py, C.pw, C.ph); ctx.clip(); ctx.imageSmoothingEnabled = false; const l = C.ph * 1.1; ctx.drawImage(RETRATOS_IMG, 4 * 128, 0, 128, 128, C.px + C.pw / 2 - l / 2, C.py + C.ph - l + 6, l, l); ctx.restore(); }
  const hx = C.px + C.pw - 16, hy = C.py + C.ph - 16, hg = ctx.createLinearGradient(hx, hy, hx + 14, hy + 14); for (let k = 0; k < 5; k++) hg.addColorStop(k / 4, ['#ff6ad5', '#c774e8', '#94d0ff', '#8affc1', '#fffb96'][(((k + Math.floor(t * 3 + CAR.ry * 3 + CAR.a * 8)) % 5) + 5) % 5]); ctx.globalAlpha = 0.75; ctx.fillStyle = hg; ctx.fillRect(hx, hy, 14, 14); ctx.globalAlpha = 1;      // holograma: cambia con la luz al moverlo
  ktx('NAME', C.nx, C.ny - 15, KE.dato, '#5a6478', 'left'); ctx.fillStyle = ok < 0 ? '#19b4ff' : '#b8c0cc'; ctx.fillRect(C.nx, C.ny + C.nh, C.nw, ok < 0 ? 2 : 1);
  if (ok < 0) { ctx.fillStyle = 'rgba(25,180,255,0.08)'; ctx.fillRect(C.nx, C.ny, C.nw, C.nh); }
  const nom = ok >= 0 ? ui.carnetNombre : (ui.carnetVivo || ''); ctx.font = kfu(18, 'Goldman'); let tam = 18; while (tam > 13 && ctx.measureText(nom).width > C.nw - 10) { tam--; ctx.font = kfu(tam, 'Goldman'); }
  if (nom) ktx(nom, C.nx + 4, C.ny + 6 + (18 - tam) / 2, tam, '#0b1232', 'left', 'Goldman'); else if (ok < 0) ktx('Your name', C.nx + 4, C.ny + 6, 18, '#9aa6b8', 'left', 'Goldman');
  if (ok < 0 && ui.carnetFoco && Math.floor(t * 2) % 2 === 0) { ctx.font = kfu(tam, 'Goldman'); ctx.fillStyle = '#c8101e'; ctx.fillRect(C.nx + 5 + (nom ? ctx.measureText(nom).width : 0), C.ny + 6, 2, tam + 2); }      // el cursor, en el carnet
  let dB = 0; if (CAR.modo === 'pj' && typeof carreraBanda === 'function') dB = carreraBanda(C, ui); else { kpoli(C.nx, C.ny + C.nh + 10, C.nw, 20, 4, 0); ctx.fillStyle = '#e0b232'; ctx.fill(); ktx('INTERN', C.nx + C.nw / 2, C.ny + C.nh + 13, KE.dato, '#2a1c00', 'center'); }      /* En la taquilla la banda dice tu rango */
  const id = 'P-' + String(300 + (Math.abs((ui.carnetNombre || ui.carnetVivo || 'x').split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % 700)).padStart(4, '0');
  { const fs = [['SHIFT', 'Night'], ['ACCESS', 'Collision hall'], ['N.º', id]].slice(dB > 0 ? 1 : 0), ew = Math.max(66, ...fs.map(f => Math.ceil(kancho(f[0], KE.dato)) + 8));      /* la columna de rótulos crece si en otro idioma no cabe */
    fs.forEach(([a, b], k) => { ktx(a, C.nx, C.ny + C.nh + 36 + dB + k * 17, KE.dato, '#5a6478', 'left'); ktx(b, C.nx + ew, C.ny + C.nh + 36 + dB + k * 17, KE.cuerpo, '#1b2136', 'left'); }); }
  for (let k = 0; k < 60; k++) { const w = 1 + ((k * 7 + 3) % 3); ctx.fillStyle = '#1b2136'; ctx.fillRect(C.px + k * 2.9, C.y + C.ch - 18, w * 0.9, 12); }      // código de barras
  ktx('Life insurance in force', C.x + C.cw - 14, C.y + C.ch - 17, KE.cuerpo, '#b8382c', 'right');
  { const u = ok >= 0 ? clamp(ok / 0.25, 0, 1) : 0, e = ok >= 0 ? 1.7 - 0.7 * u : 1; ctx.save(); ctx.translate(C.x + C.cw - 66, C.y + 30); ctx.scale(e, e); kpoli(-56, -10, 112, 20, 4, 0); ctx.fillStyle = ok >= 0 ? 'rgba(47,138,92,' + u.toFixed(2) + ')' : 'rgba(255,255,255,0.12)'; ctx.fill();      // el estado del carnet en la banda. Al firmar entra de golpe como un sello
    ctx.fillStyle = ok >= 0 ? '#ffffff' : '#9fb4d8'; ctx.beginPath(); ctx.arc(-46, 0, 3, 0, 6.2832); ctx.fill(); ktx(ok >= 0 ? 'ACTIVATED' : 'UNSIGNED', 7, -7, KE.dato, ok >= 0 ? '#ffffff' : '#9fb4d8', 'center'); ctx.restore(); } }
// El dorso: banda magnética, las normas del turno de noche y la firma
function ucarnetDorso(ui, C, ok) { const ctx = UI_CTX;
  ctx.fillStyle = '#1b2136'; ctx.fillRect(C.x, C.y + 18, C.cw, 26); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(C.x, C.y + 20, C.cw, 3);      // banda magnética
  ktx('NIGHT SHIFT RULES', C.x + 18, C.y + 54, KE.dato, '#1d3f84', 'left');
  { const dx = C.x + C.cw - 74, dy = C.y + 58; kpoli(dx, dy, 56, 62, 5, 0); ctx.fillStyle = '#c9d0da'; ctx.fill(); ctx.fillStyle = '#1b2136'; ctx.fillRect(dx + 8, dy + 8, 40, 30); const dg = ctx.createLinearGradient(dx + 8, 0, dx + 48, 0); dg.addColorStop(0, '#2f8a5c'); dg.addColorStop(0.6, '#e0b232'); dg.addColorStop(1, '#b8382c'); ctx.fillStyle = dg; ctx.fillRect(dx + 10, dy + 28, 36, 6); ctx.fillStyle = '#ffffff'; ctx.fillRect(dx + 13, dy + 25, 2, 12); ktx('DOSIMETER', dx + 28, dy + 44, KE.dato, '#3a4250', 'center'); }      // la ventana del dosímetro, aún en verde
  ktx('Emergencies  ·  Building B  ·  ext. 4401', C.x + 18, C.y + 150, KE.cuerpo, '#b8382c', 'left');
  ['1. Don\'t touch the ring. Ever.', '2. Whatever comes out of the pipe gets measured.', '3. If something bites you, incident report B 12.', '4. The control room coffee isn\'t yours.'].forEach((l, k) => ktx(l, C.x + 18, C.y + 74 + k * 18, KE.cuerpo, '#1b2136', 'left'));
  ctx.fillStyle = '#b8c0cc'; ctx.fillRect(C.x + 18, C.y + C.ch - 30, 150, 1); ktx('Signature', C.x + 18, C.y + C.ch - 26, KE.dato, '#5a6478', 'left');
  const nom = ok >= 0 ? ui.carnetNombre : ''; if (nom) { ctx.save(); ctx.font = 'italic 17px Georgia, serif'; ctx.fillStyle = '#1d2c6e'; ctx.textAlign = 'left'; ctx.translate(C.x + 24, C.y + C.ch - 52); ctx.rotate(-0.06); ctx.fillText(nom, 0, 0); ctx.restore(); }
  ktx('If found, return to building B.', C.x + C.cw - 14, C.y + C.ch - 17, KE.cuerpo, '#5a6478', 'right'); }
// El carnet colgado entero: sombra, cinta, herraje, canto, cara o dorso y el brillo de la funda. Lo usan el primer día y la taquilla
function ucarnetVivo(ui, ok, t) { const ctx = UI_CTX, Q = CAR, C = Q.C;
  const cy = Math.cos(Q.ry), sx = Math.max(0.02, Math.abs(cy)), es = 1 + 0.05 * Q.alza, h = carnetAgujero(), cuerpo = () => { ctx.translate(Q.cx, Q.cy); ctx.rotate(Q.a); ctx.transform(sx * es, 0.07 * Math.sin(Q.ry) * Math.sign(cy || 1), 0, es, 0, 0); ctx.translate(-(C.x + C.cw / 2), -(C.y + C.ch / 2)); };
  /* la sombra en la pared: más lejos y más blanda cuando lo levantas */
  ctx.save(); ctx.translate(6 + 10 * Q.alza, 8 + 12 * Q.alza); cuerpo(); kpoli(C.x, C.y, C.cw, C.ch, 12, 0); ctx.fillStyle = 'rgba(0,0,0,' + (0.5 - 0.15 * Q.alza).toFixed(2) + ')'; ctx.fill(); ctx.restore();
  for (const T of Q.tiras) ucinta(T, Q.k);
  uherraje(Q.k, h);
  /* el canto del carnet cuando gira */
  if (sx < 0.995) { ctx.save(); ctx.translate(Math.sign(Math.sin(Q.ry)) * Math.sqrt(1 - sx * sx) * 3.5, 0); cuerpo(); kpoli(C.x, C.y, C.cw, C.ch, 12, 0); ctx.fillStyle = '#8a95a3'; ctx.fill(); ctx.restore(); }
  ctx.save(); cuerpo();
  kpoli(C.x, C.y, C.cw, C.ch, 12, 0); const g = ctx.createLinearGradient(C.x, C.y, C.x + C.cw, C.y + C.ch); g.addColorStop(0, '#f4f6f8'); g.addColorStop(1, '#d9dee6'); ctx.fillStyle = g; ctx.fill();
  ctx.save(); kpoli(C.x, C.y, C.cw, C.ch, 12, 0); ctx.clip();
  if (cy >= 0) ucarnetCara(ui, C, ok, t); else if (Q.modo === 'pj') ucarnetExpediente(ui, C); else ucarnetDorso(ui, C, ok);
  const brillo = 0.5 + 0.9 * Math.sin(Q.ry) + 1.4 * Q.a, bx = C.x + C.cw * brillo, bg = ctx.createLinearGradient(bx - 90, C.y, bx + 90, C.y + C.ch);      // el brillo de la funda de plástico
  bg.addColorStop(0, 'rgba(255,255,255,0)'); bg.addColorStop(0.5, 'rgba(255,255,255,' + (0.1 + 0.12 * Q.alza).toFixed(2) + ')'); bg.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = bg; ctx.fillRect(C.x, C.y, C.cw, C.ch);
  ctx.fillStyle = 'rgba(10,14,30,0.85)'; kpoli(C.x + C.cw / 2 - 14, C.y + 6, 28, 6, 2, 0); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(C.x + C.cw / 2 - 12, C.y + 11, 24, 1);      // la ranura troquelada
  ctx.restore(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1; kpoli(C.x + 0.5, C.y + 0.5, C.cw - 1, C.ch - 1, 12, 0); ctx.stroke(); ctx.restore();
  uanilla(h, Q.a);
}
function unombre(ui) { const ctx = UI_CTX, t = ui.t, ok = ui.carnetOk ? t - ui.carnetOk : -1;
  if (!CAR.vivo || CAR.modo !== 'nombre' || CAR.VW !== VW || CAR.VH !== VH) carnetNuevo();
  const Q = CAR, C = Q.C; { Q.acu = (Q.acu || 0) + (Q.t === null ? 0 : Math.min(0.05, Math.max(0, t - Q.t))); Q.t = t; while (Q.acu >= 1 / 120) { carnetPaso(1 / 120); Q.acu -= 1 / 120; } }      /* paso fijo: la cinta es verlet y no admite pasos de distinto tamaño */
  Q.alza += ((Q.coge ? 1 : 0) - Q.alza) * 0.2;
  if (!uvideo(window.VID && VID.menu)) kfondo(ui, 'foco'); ctx.fillStyle = 'rgba(3,5,16,0.8)'; ctx.fillRect(0, 0, VW, VH);
  krot('FIRST DAY', 24, 16, 22, { col: 'azul' }); ktx('Fill in your access card', 26, 46, KE.cuerpo, K.hielo, 'left');
  if (Q.toques === 0 && ok < 0) (UI_TACTIL ? ['Drag it with your finger', 'Tap it and it flips over'] : ['Drag it with the mouse', 'One click and it flips over']).forEach((l, k) => ktx(l, 22, VH - 50 + k * 18, KE.cuerpo, K.gris, 'left'));      /* abajo a la izquierda: arriba pisaban el carnet en pantallas estrechas */
  ucarnetVivo(ui, ok, t);
  if (ok < 0) { const T = ktoque(); ktx('That\'s what they\'ll call you on the radio', VW / 2, C.y + C.ch + 8, KE.cuerpo, K.gris, 'center'); kboton('nombre_ok', VW / 2 - 80, VH - T - 6, 160, T, 'SIGN', ui, { primario: true, tam: 17 }); } }
// El prólogo. Franjas de cine, rótulos que se escriben solos y la sala detrás haciendo lo que se cuenta.
function ucabecera(ui, titulo, col) { const T = ktoque(); kboton('volver', 14, 10, 112, T, 'BACK', ui, { tam: 14, accion: 'volver' }); krot(titulo, VW / 2, 10 + Math.round((T - 24) / 2), 24, { al: 'center', col }); }
// Ajustes. Tres pestañas a la izquierda para que cada fila quepa con letra de leer y botones de dedo. Interruptores que dicen SÍ y NO y tres volúmenes.
const AJ_TABS = ['SOUND', 'GAME', 'DATA'];      /* sin pestaña de idioma. El juego es solo en inglés */
function uajustes(ui) {
  const ctx = UI_CTX, a = ui.guarda.ajustes, T = ktoque(), tab = clamp(ui.ajTab || 0, 0, AJ_TABS.length - 1);
  if (ui.vuelve === 'pausa') { ctx.fillStyle = 'rgba(5,8,24,0.86)'; ctx.fillRect(0, 0, VW, VH); } else kfondo(ui);
  ucabecera(ui, 'SETTINGS', 'azul');
  const x = 20, y = 22 + T, w = VW - 40, h = VH - y - 14, tw = 150; kcaja(x, y, w, h, { col: 'azul2' });
  AJ_TABS.forEach((n, i) => kboton('aj_tab' + i, x + 14, y + 16 + i * (T + 8), tw, T, n, ui, { tam: 14, izq: true, sel: i === tab, accion: 'set:ajTab:' + i }));
  const rx = x + 14 + tw + 22, rw = x + w - 16 - rx, cw = Math.min(290, rw - 130); let ry = y + 16;
  const fila = (n, pinta) => { ktx(n, rx, ry + Math.round((T - 15) / 2), 15, K.hielo, 'left', 'ChakraB'); pinta(rx + rw - cw, ry); ry += T + 12; };
  const vol = (v, def) => Math.round(10 * (v === undefined ? def : v));
  if (tab === 0) {
    fila('Sound', (cx, cy) => kinterruptor('aj_sonido', cx + cw - 124, cy, 124, T, a.sonido, ui));
    fila('Master volume', (cx, cy) => kdeslizador('general', cx, cy, cw, T, a.volumen, ui));
    fila('Effects', (cx, cy) => kdeslizador('efectos', cx, cy, cw, T, vol(a.volEfectos, 1), ui));
    fila('Music', (cx, cy) => kdeslizador('musica', cx, cy, cw, T, vol(a.volMusica, 0.6), ui));
  } else if (tab === 1) {
    fila('Screen shake', (cx, cy) => kinterruptor('aj_sacude', cx + cw - 124, cy, 124, T, a.sacude, ui));
    fila('Damage numbers', (cx, cy) => kinterruptor('aj_numeros', cx + cw - 124, cy, 124, T, a.numeros, ui));
    fila('Flag new things', (cx, cy) => kinterruptor('aj_avisos', cx + cw - 124, cy, 124, T, a.avisos, ui));
    if (ui.ahorro) kparrafo('It was running slowly, so quality has been lowered to keep it smooth.', rx, ry + 4, rw, KE.cuerpo, K.naranja, 17, 2);
  } else {
    const t = { ambos: 'It\'s saved to your account and to this browser.', nube: 'It\'s saved to your account.', local: 'It\'s saved to this browser.', memoria: 'This viewer saves nothing. Close it and your progress is lost.', mirando: 'Checking where it can be saved.' }[ui.almacen] || '';
    ry = kparrafo(t, rx, ry + 4, rw, KE.cuerpo, K.hielo, 17, 2) + 16;
    kboton('creditos', rx, ry, 210, T, 'CREDITS', ui, { tam: 14 }); ry += T + 12;
    kboton('aj_borrar', rx, ry, 210, T, 'DELETE DATA', ui, { tam: 14, fantasma: true }); ktx('Asks for confirmation', rx + 222, ry + Math.round((T - 13) / 2), KE.cuerpo, K.tenue, 'left'); ry += T + 12; { const bw = Math.floor((rw - 12) / 2); kboton('aj_copia', rx, ry, bw, T, 'COPY SAVE CODE', ui, { tam: 13 }); kboton('aj_pega', rx + bw + 12, ry, bw, T, 'LOAD SAVE CODE', ui, { tam: 13, fantasma: true }); const mj = ui.ajMsg && ui.t - ui.ajMsg.t < 6 ? ui.ajMsg : null; ktx(mj ? mj.txt : 'A text code with your whole save, to move it or keep it safe.', rx, ry + T + 8, KE.cuerpo, mj ? (mj.mal ? K.naranja : K.amarillo) : K.tenue, 'left'); }      /* El guardado como codigo */ }
}
function ucreditos(ui) {
  const ctx = UI_CTX, T = ktoque(); if (ui.vuelve === 'pausa') { ctx.fillStyle = 'rgba(5,8,24,0.86)'; ctx.fillRect(0, 0, VW, VH); } else kfondo(ui);
  ucabecera(ui, 'CREDITS', 'rojo');
  const x = 20, y = 22 + T, w = VW - 40, h = VH - y - 14, c1 = Math.round(w * 0.52); kcaja(x, y, w, h, { col: 'rojo2' });
  let yy = y + 18; const par = (p, q) => { if (p) ktx(p, x + 20, yy, KE.dato, K.gris, 'left'); ktx(q, x + 20, yy + 17, 15, K.hielo, 'left', 'ChakraB'); yy += 42; };      // el rótulo encima del nombre: así nada se pisa
  par('IDEA AND DIRECTION', 'Michael Cebral'); par('MODELLING', 'Blender'); par('FONTS', 'Goldman and Chakra Petch. Jersey 10');
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(x + c1, y + 16, 1, h - 32);
  ktx('THE PHYSICS', x + c1 + 20, y + 18, KE.dato, K.amarillo, 'left'); kparrafo('Each bestiary entry says whether its physics is exact, simplified or artistic licence, and lists its sources. The numbers come from CERN and the Particle Data Group.', x + c1 + 20, y + 40, w - c1 - 40, KE.cuerpo, K.hielo, 18, 8);
}
// Pausa: opciones a la izquierda y el equipo a la derecha. De cada pieza solo el nombre. Al tocarla, qué hace.
function upausa(ui) {
  const ctx = UI_CTX, J = G.J, T = ktoque(); ctx.fillStyle = 'rgba(5,8,24,0.82)'; ctx.fillRect(0, 0, VW, VH);
  krot('PAUSE', 22, 14, 26, {}); ktx('Wave ' + G.oleada + '  ·  ' + G.sigma.toFixed(1) + ' sigma  ·  ' + ureloj(G.t), 24, 52, KE.cuerpo, K.gris, 'left');
  let by = 80; [['seguir', 'RESUME'], ['cuaderno', 'BESTIARY'], ['ajustes', 'SETTINGS'], ['pantalla', 'FULL SCREEN'], ['salir', 'QUIT']].filter(q => (q[0] !== 'pantalla' || uhayPC())).forEach(([id, n], i) => { const h = i ? T : T + 8; kboton('p_' + id, 24, by, 166, h, n, ui, { primario: !i, tam: i ? 14 : 18, izq: !!i, der: id === 'pantalla' ? (uenPC() ? 'ON' : 'OFF') : id === 'sonido' ? (ui.guarda.ajustes.sonido ? 'ON' : 'OFF') : undefined }); by += h + 8; });      /* FULL SCREEN entra y sale de pantalla completa */
  // a la derecha, el equipo y las mejoras en dos pestañas. Pestaña propia tabPa, así lo elegido en Character no abre aquí otra pestaña
  const tab = clamp(ui.tabPa || 0, 0, 1), x = 212, y = 14, w = VW - x - 14, P = KM.pad, ps = ullevadas().filter(q => !q.mej.inst && !q.mej.tec), y0 = y + P + T + 14;
  // las cuatro cartas. Cada una con el dibujo de verdad, el mismo de taquilla, selector y HUD (PIEZAS_IMG por uiconoArma), a 56, que es la mitad justa de la casilla de 112
  const cw = Math.floor((w - 2 * P - 18) / 4), car = [0, 1, 2, 3].map(i => { const id = i < 3 ? J.inst[i] : J.tec, I = i < 3 ? INSTRUMENTOS[id] : null; return { id, nom: i < 3 ? (NOMBRE_CORTO[id] || (I && I.n) || '') : id ? TECNICAS[id].n : 'None' }; });
  car.forEach(c => { c.ls = kcabe(klineas(c.nom, cw - 8, KE.cuerpo), 2, cw - 8); });
  const dos = car.some(c => c.ls.length > 1), ch = dos ? 120 : 104;      /* si un nombre pide dos líneas crece la fila entera y el dibujo no encoge */
  const gy = y0 + 24, M = tab === 1 && ps.length ? upausaRejilla(ps, w, P, gy, y + VH - 28 - P) : null, filasM = M ? Math.ceil(ps.length / M.cols) : 0;      /* UPGRADES mide lo que lleva si cabe en una página */
  const h = tab === 0 ? P + T + 14 + ch + 18 + 54 + 15 + P : !ps.length ? gy + 54 + P - y : M && ps.length <= M.por ? gy + filasM * (M.rh + KM.chico) - KM.chico + P - y : VH - 28; kcaja(x, y, w, h, { col: 'azul2' });
  kpestanas(['GEAR', 'UPGRADES  ' + ps.length], tab, x + P, y + P, Math.min(320, w - 2 * P - 2 * T - 16), T, 'set:tabPa:', ui);
  if (tab === 0) {
    for (let i = 0; i < 4; i++) {
      const tx = x + P + i * (cw + 6), { id, ls } = car[i], col = i < 3 ? K_FZ[i] : K.hielo, l = 56;
      kcaja(tx, y0, cw, ch, { col: i < 3 ? 'azul3' : 'apagado', c: 6, sombra: false, arriba: '#16205a', abajo: '#0d1438' });
      ktx(i < 3 ? FUERZAS[i].n.toUpperCase() : 'SKILL', tx + cw / 2, y0 + 8, KE.dato, col, 'center');
      if (!(id && upausaIcono(id, Math.round(tx + cw / 2 - l / 2), y0 + 23, l)) && i < 3) uiconoFuerza(i, tx + cw / 2, y0 + 51, col);
      ls.forEach((t, j) => ktx(t, tx + cw / 2, y0 + 84 + j * 16, KE.cuerpo, i < 3 || id ? K.hielo : K.tenue, 'center'));
      if (!UI_TACTIL) ktx(i < 3 ? String(i + 1) : 'Q', tx + cw - 7, y0 + 30, KE.dato, K.tenue, 'right');      // la tecla solo con teclado
    }
    const vy = y0 + ch + 18; ktx('LIFE', x + P, vy, KE.dato, K.gris, 'left'); kpips(x + 96, vy, Math.ceil(J.hp / 10), 10, K.rojo, 11, 12);
    ktx('ENERGY', x + P, vy + 26, KE.dato, K.gris, 'left'); kpips(x + 96, vy + 26, Math.floor(clamp(J.ulti, 0, 1) * 10), 10, K.azul, 11, 12);
    ktx(G.quarks + ' quarks measured  ·  ' + G.eventos + ' events', x + P, vy + 54, KE.cuerpo, K.gris, 'left');
    return;
  }
  // UPGRADES. Lo que te has llevado de la pausa entre oleadas. Cada carta con su dibujo, su nombre y lo que hace, en frases enteras
  const sub = 'Picked between waves. They last until the level ends.'; ktx(sub, x + P, y0, KE.cuerpo, K.gris, 'left');
  if (!ps.length) { kparrafo('No upgrades yet. After each wave the lab sends three and you keep one. Weapons and your skill are in GEAR.', x + P, gy, w - 2 * P, KE.cuerpo, K.hielo, 18, 3); return; }
  if (!M) return; const { cols, pcw, dat, rh, por } = M, gap = KM.chico, li = 28, tw = M.tw, pags = Math.ceil(dat.length / por), pag = clamp(ui.pagP || 0, 0, pags - 1);
  if (pags > 1) { kboton('p_pag0', x + w - P - 2 * T - 8, y + P, T, T, '<', ui, { tam: 16, sk: 0, accion: 'set:pagP:' + Math.max(0, pag - 1), apagado: pag === 0 }); kboton('p_pag1', x + w - P - T, y + P, T, T, '>', ui, { tam: 16, sk: 0, accion: 'set:pagP:' + Math.min(pags - 1, pag + 1), apagado: pag === pags - 1 }); }
  dat.slice(pag * por, pag * por + por).forEach((d, j) => { const tx = x + P + (j % cols) * (pcw + gap), ty = gy + Math.floor(j / cols) * (rh + gap), mej = d.q.mej, ix = PIEZA_ORDEN.indexOf(mej.id);
    kcaja(tx, ty, pcw, rh, { col: 'azul3', c: 6, sombra: false, arriba: '#16205a', abajo: '#0d1438' });
    if (PIEZAS_IMG && ix >= 0) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(PIEZAS_IMG, ix * 112, 0, 112, 112, tx + KM.chico + 2, ty + Math.round((rh - li) / 2), li, li); ctx.restore(); }
    else { ctx.fillStyle = U_FAM[mej.fam]; ctx.fillRect(tx + KM.chico + 2 + li / 2 - 5, ty + rh / 2 - 5, 10, 10); }
    const ex = tx + KM.chico + li + 12, bloque = 15 + d.ef.length * 15, ey = ty + Math.round((rh - bloque) / 2);      // nombre y efecto centrados en alto
    ktx(klineas(mej.n, tw, KE.cuerpo)[0], ex, ey, KE.dato, U_FAM[mej.fam], 'left');
    d.ef.forEach((t, k) => ktx(t, ex, ey + 15 + k * 15, KE.cuerpo, K.hielo, 'left')); });
}
// La rejilla de UPGRADES. Cuántas columnas. Se prueba con una, dos y tres y se queda la primera que lo enseña todo en una página. Si ninguna, la que más enseña.
// Todas las filas igual de altas, lo justo para la más larga. El efecto en frases enteras, hasta tres líneas
function upausaRejilla(ps, w, P, gy, fondo) {
  const gap = KM.chico, li = 28, mide = (cols) => { const pcw = Math.floor((w - 2 * P - (cols - 1) * gap) / cols), tw = pcw - 2 * KM.chico - li - 10; if (tw < 120) return null;
    const dat = ps.map(q => ({ q, ef: uinvFrases(textoMejora(q.mej, q.rar), tw, 3, KE.cuerpo) })), rh = KM.chico * 2 + Math.max(li, 15 + Math.max(...dat.map(d => d.ef.length)) * 15), filas = Math.max(1, Math.floor((fondo - gy + gap) / (rh + gap)));
    return { cols, pcw, tw, dat, rh, por: cols * filas }; };
  let M = null; for (const c of [1, 2, 3]) { const m = mide(c); if (!m) continue; if (!M || m.por > M.por) M = m; if (m.por >= ps.length) { M = m; break; } }
  return M; }
// El dibujo de lo que llevas puesto en la pausa. El mismo camino que udibujaArma (uiconoArma y PIEZAS_IMG sin suavizar), pero sin el candado de la demo,
// porque lo que tienes en la mano siempre se ve, también lo que cae al azar
function upausaIcono(id, x, y, l) { const ix = uiconoArma(id); if (!PIEZAS_IMG || ix < 0) return false; const ctx = UI_CTX; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(PIEZAS_IMG, ix * 112, 0, 112, 112, Math.round(x), Math.round(y), l, l); ctx.restore(); return true; }
// Final: el veredicto en grande, el pico, cuatro cifras y nada más.
function ufin(ui) {
  const ctx = UI_CTX, u = clamp((G.t - G.tFin) / 0.8, 0, 1), T = ktoque(); ctx.fillStyle = 'rgba(5,8,24,' + (0.88 * u).toFixed(2) + ')'; ctx.fillRect(0, 0, VW, VH); if (u < 1) return; if (ui.demoFin) { udemoFin(ui); return; } const cx = Math.round(VW / 2), causa = CAUSAS[G.causa], gana = G.gana, CW = Math.min(VW - 28, 640), x0 = cx - CW / 2;
  const NF = G.niv && ui.nivFin && ui.nivFin.L === G.niv ? ui.nivFin : null;      /* El final dice el nivel y la oleada, y si se ganó, el jefe y lo conseguido */
  krot(G.niv ? (gana ? 'LEVEL ' + G.niv + ' CLEARED' : 'LEVEL ' + G.niv + ' FAILED') : gana ? 'FIVE SIGMA' : 'END OF SHIFT', cx, 8, 30, { al: 'center', col: gana ? 'azul' : 'rojo' });
  ktx(G.niv ? (gana ? NIV_TXT[G.niv].jefe + ' defeated.' + (G.cinco ? ' And five sigma on the way.' : '') : (causa ? causa[0] + '. ' : '') + 'The level starts again from wave 1.') : gana ? 'The background alone would make a bump like that once in 3.5 million.' : causa ? causa[0] : 'You ran out of health', cx, 46, KE.cuerpo, K.hielo, 'center');
  const jefe = G.jefeGanado ? 'boss measured' : G.jefeFrio ? 'the boss cooled down' : G.jefes ? 'the boss was still alive' : 'no boss';
  ktx(G.niv ? ureloj(G.tFin) + '  ·  level ' + G.niv + '  ·  wave ' + Math.min(G.oleada, NIV_OLAS) + ' of ' + NIV_OLAS + '  ·  ' + G.quarks + ' quarks' + (G.cinco ? '  ·  5 sigma' : '') : ureloj(G.tFin) + '  ·  wave ' + G.oleada + '  ·  ' + G.quarks + ' quarks  ·  ' + jefe, cx, 64, KE.cuerpo, G.cinco ? K.amarillo : K.gris, 'center');      // las cifras en una línea
  // la sigma grande a la izquierda y el histograma a la derecha
  const by = 96, bh = 104, sw = 176; kcaja(x0, by, sw, bh, { col: gana ? 'azul' : 'rojo2' }); ketiqueta(ui.record ? 'YOUR BEST NIGHT' : 'SIGNAL', x0 + 12, by - 10, gana ? 'azul' : 'naranja');
  ktx(G.sigma.toFixed(1), x0 + sw / 2, by + 16, ke('rotulo', 46), gana ? K.hielo : K.crema, 'center'); ktx('SIGMA OF 5', x0 + sw / 2, by + 66, KE.dato, K.gris, 'center'); kpips(x0 + 22, by + 87, Math.floor(clamp(G.sigma / 5, 0, 1) * 10 + 0.001), 10, gana ? K.azul : K.naranja, 10, 7);
  const hx = x0 + sw + 12, hw = CW - sw - 12; kcaja(hx, by, hw, bh, { col: 'azul2' }); ketiqueta('WHAT THE DETECTOR SAW', hx + 12, by - 10, 'azul');
  const HA = 58, bw = Math.floor((hw - 28) / 24), mx = Math.max(6, ...G.hist), ox = hx + 14, oy = by + 18;
  for (let i = 0; i < 24; i++) { const a = Math.round(HA * G.hist[i] / mx), fondo = Math.round(HA * Math.min(G.hist[i], fondoBin(i)) / mx); if (!a) continue; ctx.fillStyle = K.azul; ctx.fillRect(ox + i * bw, oy + HA - a, bw - 2, a - fondo); ctx.fillStyle = K.tenue; ctx.fillRect(ox + i * bw, oy + HA - fondo, bw - 2, fondo); }
  ctx.fillStyle = K.apagado; ctx.fillRect(ox - 2, oy + HA, 24 * bw + 2, 1); ctx.fillStyle = K.azul; ctx.fillRect(ox, by + 87, 9, 6); ktx('signal', ox + 14, by + 82, KE.cuerpo, K.gris, 'left'); ctx.fillStyle = K.tenue; ctx.fillRect(ox + 70, by + 87, 9, 6); ktx('background', ox + 84, by + 82, KE.cuerpo, K.gris, 'left');
  // segunda fila: primero habla el jefe y luego quedan los tres hechos de la noche. Nunca las dos cosas a la vez
  const ry = 216, ec = ui.chiste && ui.tChiste !== undefined ? ui.t - ui.tChiste : 99;
  if (ec < 7) { const e = ec - 0.9; if (e > 0) { ctx.save(); ctx.globalAlpha = clamp((7 - ec) / 0.4, 0, 1) * clamp(e / 0.25, 0, 1); uchat(x0, ry, CW, ui.chiste.q, ui.chiste.l, e, { l: 40, tam: 14 }); ctx.restore(); } }      /* el jefe comenta cómo te ha ido */
  else if (ui.hechos && ui.hechos.length) { const nh = Math.min(3, ui.hechos.length), hw3 = Math.floor((CW - (nh - 1) * KM.chico) / nh);      /* Las cartas se reparten el ancho que hay y el texto va centrado en alto */
    ui.hechos.slice(0, 3).forEach((h, i) => { const tx = x0 + i * (hw3 + KM.chico), ls = kcabe(klineas(h.t, hw3 - 2 * KM.pad, KE.cuerpo), 3, hw3 - 2 * KM.pad); kcaja(tx, ry + 2, hw3, 60, { col: h.nuevo ? 'naranja' : 'apagado', c: 6, sombra: false });      // lo nuevo lleva el filo naranja
      ls.forEach((l, j) => ktx(l, tx + KM.pad, ry + 2 + Math.round((60 - (ls.length * 14 - 1)) / 2) + j * 14, KE.cuerpo, h.nuevo ? '#ffffff' : K.hielo, 'left')); });
    ketiqueta('WHAT YOU SAW TONIGHT  ·  BOARD ' + (ui.hechosN || 0) + ' OF ' + HECHOS.length, x0 + 12, ry - 12, 'azul'); }
  // tercera fila: lo que se ha abierto, o el consejo
  const cy = 282;
  if (NF && (NF.premio || NF.excl || NF.abre)) { let x = x0; const chip = (et, col, id, n) => { const ew = ketiqueta(et, x, cy + 4, col); x += ew + 8; if (id && udibujaArma(id, x, cy - 2, 30)) x += 34; if (n) { ktx(n, x, cy + 7, KE.cuerpo, K.hielo, 'left'); x += kancho(n, KE.cuerpo) + 16; } };      /* lo conseguido en este nivel */
    if (NF.premio) chip('PRIZE', 'naranja', NF.premio, fichaArma(NF.premio).n); if (NF.excl) chip('5 SIGMA', 'amarillo', NF.excl, NF.exclNueva ? fichaArma(NF.excl).n : null); if (NF.abre && x + 120 < x0 + CW) chip('LEVEL ' + NF.abre + ' OPEN', 'azul'); }
  else if (ui.desbloqueo && !G.niv) { const D = ui.desbloqueo, ew = ketiqueta('NEW IN THE LAB', x0, cy + 4, 'azul'); let x = x0 + ew + 12;      // lo que esta partida ha abierto, con su objeto
    for (const id of D.ids) { const mej = MEJORAS.find(q => q.id === id), ix = PIEZA_ORDEN.indexOf(id), n = mej ? mej.n : id; if (x + 40 + kancho(n, KE.cuerpo) > x0 + CW) break; if (PIEZAS_IMG && ix >= 0) { ctx.imageSmoothingEnabled = true; ctx.drawImage(PIEZAS_IMG, ix * 112, 0, 112, 112, x, cy - 2, 32, 32); ctx.imageSmoothingEnabled = false; } ktx(n, x + 34, cy + 7, KE.cuerpo, U_FAM[mej ? mej.fam : 4], 'left'); x += 46 + kancho(n, KE.cuerpo); }
    if (D.rar > 0 && x + kancho('at ' + RAREZAS[D.rar].n + ' rarity', KE.cuerpo) < x0 + CW) ktx('at ' + RAREZAS[D.rar].n + ' rarity', x, cy + 7, KE.cuerpo, U_RAR[D.rar], 'left'); }
  else if (!gana && causa) { const ew = ketiqueta('FOR NEXT TIME', x0, cy - 1, 'naranja'); kparrafo(causa[1], x0 + ew + 14, cy + 2, CW - ew - 14, KE.cuerpo, K.hielo, 15, 2); }
  else if (ui.nuevas) ktx(ui.nuevas + (ui.nuevas === 1 ? ' new entry' : ' new entries') + ' in the bestiary', cx, cy + 6, KE.cuerpo, K.amarillo, 'center');
  const yb = VH - T - 4, w1 = 210, w2 = 150, w3 = 120, bx = Math.round(cx - (w1 + w2 + w3 + 24) / 2);
  if (G.niv) { const finD = gana && typeof demoNivelFuera === 'function' && demoNivelFuera(G.niv + 1), sig = gana && G.niv < NIV_N && !finD; if (finD && ui.foco === 'f_sig') ui.foco = 'f_demo';      /* al ganar el ultimo nivel de la demo el boton lleva a su pantalla de cierre. Antes decia NEXT LEVEL y volvia a empezar el mismo nivel */ kboton(finD ? 'f_demo' : sig ? 'f_sig' : 'f_otra', bx, yb, w1, T, finD ? 'DEMO COMPLETE' : sig ? 'NEXT LEVEL' : gana ? 'PLAY AGAIN' : 'TRY AGAIN', ui, { primario: true, tam: 16 }); kboton('f_niveles', bx + w1 + 12, yb, w2, T, 'LEVELS', ui, { tam: 14 }); kboton('f_menu', bx + w1 + w2 + 24, yb, w3, T, 'MENU', ui, { tam: 14 }); }
  else { kboton('f_otra', bx, yb, w1, T, 'PLAY AGAIN', ui, { primario: true, tam: 16 }); kboton('f_cuaderno', bx + w1 + 12, yb, w2, T, 'BESTIARY', ui, { tam: 14 }); kboton('f_menu', bx + w1 + w2 + 24, yb, w3, T, 'MENU', ui, { tam: 14 }); }
}
// La capa del turno de prácticas. Todo lo que dibuja está en src/tuto.js: la caja de quien habla, la tira del objetivo, la ficha de lo nuevo y los círculos.
function ucapa(ui) { if (ui.capa) ututo(ui); }
// Aviso con dos salidas.
function udialogo(ui) {
  const ctx = UI_CTX, d = ui.dialogo; if (!d) return; UIZ.length = 0; const T = ktoque(), en = kentra(0); ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * en; ctx.fillStyle = 'rgba(4,6,20,0.74)'; ctx.fillRect(0, 0, VW, VH);      // modal: UIZ se vacía y detrás no se puede pulsar nada
  const w = Math.min(420, VW - 40), ls = klineas(d.l, w - 48, KE.cuerpo), h = 52 + ls.length * 18 + T + 18, x = Math.round(VW / 2 - w / 2), y = Math.round(VH / 2 - h / 2 + 10 + (1 - en) * 12);
  kcaja(x, y, w, h, { col: d.peligro ? 'rojo2' : 'azul' }); krot(d.t.toUpperCase(), VW / 2, y - 14, 22, { al: 'center', col: d.peligro ? 'rojo' : 'azul' });
  ls.forEach((l, i) => ktx(l, VW / 2, y + 30 + i * 18, KE.cuerpo, K.hielo, 'center')); ctx.restore();
  const n = d.ops.length, bw = Math.floor((w - 48 - (n - 1) * 12) / n); d.ops.forEach(([id, t], i) => kboton(id, x + 24 + i * (bw + 12), y + h - T - 16, bw, T, t.toUpperCase(), ui, { accion: id, primario: i === 0, tam: 15 }));
}
// Mapa de niveles y premio del jefe =====================
const NIV_TXT = {
  1: { jefe: 'Z boson', nuevo: 'Electrons, muons, neutrinos, pions, the rho' }, 2: { jefe: 'Lead nucleus', nuevo: 'Protons, neutrons, deltas and quark jets' },      /* Z y plomo cambian de nivel */
  3: { jefe: 'Omega minus', nuevo: 'Kaons, the neutral pion, lambdas, positrons' }, 4: { jefe: 'Higgs boson', nuevo: 'Positronium, EM showers and the tau' },
  5: { jefe: 'Uranium 235', nuevo: 'Deuterons, alphas and slow neutrons' }, 6: { jefe: 'Top quark', nuevo: 'J/psi, upsilon and an undecided one' },
  7: { jefe: 'Antihelium', nuevo: 'Antihydrogen and antiparticles' }, 8: { jefe: 'Air shower', nuevo: 'Blue cones, spinners and pile up' },
  9: { jefe: 'Kilonova', nuevo: 'Pentaquarks, tetraquarks and the xi' }, 10: { jefe: 'Your antimatter twin', nuevo: 'Everything. With your own weapons' },
};
const ICONO_SERIE = { emisor: 'iemi', latigo: 'ilat', lanzaW: 'ilan', laser: 'ilas', chorro: 'icho', canonZ: 'izzz', campo: 'tcam', colimador: 'tcol', tunel: 'ttun', liana: 'tlia' };
function uiconoArma(id) { if (typeof iconoArma9 === 'function' && typeof ARMAS9 !== 'undefined' && ARMAS9[id]) { const i = iconoArma9(id); if (i >= 0) return i; } return PIEZA_ORDEN.indexOf(ICONO_SERIE[id] || ''); }
function udibujaArma(id, x, y, l, alfa) { const ix = uiconoArma(id); if (!PIEZAS_IMG || ix < 0) return false; const ctx = UI_CTX; ctx.save(); if (alfa !== undefined) ctx.globalAlpha *= alfa; ctx.imageSmoothingEnabled = false; ctx.drawImage(PIEZAS_IMG, ix * 112, 0, 112, 112, Math.round(x), Math.round(y), l, l); ctx.restore(); return true; }
const FAM_EN = ['PHOTON', 'GLUON', 'WEAK', 'PHYSICIST', 'TECHNIQUE'];
// Las casillas van en serpiente. Del 1 al 5 de izquierda a derecha y del 6 al 10 de vuelta, como un camino.
function univeles(ui) {
  const ctx = UI_CTX, g = ui.guarda, T = ktoque(); kfondo(ui, 'foco'); ucabecera(ui, 'LEVELS');
  const DM = typeof demoActiva === 'function' && demoActiva() && typeof DEMO === 'object' ? DEMO.nivMax : 0, NV = DM || NIV_N;      /* En la demo salen sus tres niveles en grande y una casilla cerrada detrás */
  const gap = 12, cw = DM ? Math.floor((VW - 28 - DM * gap) / (DM + 1)) : Math.floor((VW - 28 - 4 * gap) / 5), y1 = 22 + T, ch = DM ? Math.max(96, Math.min(132, VH - y1 - 150)) : Math.max(74, Math.min(96, Math.floor((VH - y1 - 116 - gap) / 2))), y2 = DM ? y1 : y1 + ch + gap, pos = (L) => { if (DM) return [14 + (L - 1) * (cw + gap), y1]; const r = L <= 5 ? 0 : 1, c = r ? 10 - L : L - 1; return [14 + c * (cw + gap), r ? y2 : y1]; };
  const verF = /^nivel_(\d+)$/.exec(ui.foco || ''); if (verF && +verF[1] !== ui.nivelVer) { ui.nivelVer = +verF[1]; ui.tNivVer = ui.t; }      /* lo enfocado queda elegido, con el ratón encima o con las flechas */
  const sel = clamp(ui.nivelVer || ui.nivelSel || nivMasAlto(g), 1, NV); for (let L = 1; L < NV + (DM ? 1 : 0); L++) { const [ax, ay] = pos(L), [bx, by] = pos(L + 1), on = nivEstado(L + 1, g).abierto; ctx.fillStyle = on ? K.amarillo : K.apagado;      // el camino entre casillas
    if (!DM && L === 5) { ctx.fillRect(ax + cw / 2 - 2, ay + ch, 4, by - ay - ch); } else { const x0 = Math.min(ax, bx) + cw - 2, x1 = Math.max(ax, bx) + 2; ctx.fillRect(x0, ay + ch / 2 - 2, x1 - x0, 4); } }
  if (DM) { const [x, y] = pos(DM + 1); kcaja(x, y, cw, ch, { col: 'apagado', c: 6, sombra: false, arriba: '#0b1030', abajo: K.panel2 }); ctx.save(); ctx.translate(Math.round(x + cw / 2 - 10), Math.round(y + ch / 2 - 13)); ctx.scale(2, 2); kcandado(0, 0, K.tenue); ctx.restore(); }      /* lo que viene después, cerrado y sin nada que contar */
  for (let L = 1; L <= NV; L++) { const [x, y] = pos(L), E = nivEstado(L, g), es = L === sel, en = kentra(Math.min(L, 9) * 0.03);
    ctx.save(); ctx.globalAlpha *= en; kcaja(x, y, cw, ch, { col: es ? 'naranja' : E.ganado ? 'verde' : E.abierto ? 'azul2' : 'apagado', c: 6, sombra: es, arriba: es ? '#2a3a8a' : E.abierto ? K.panel : '#0b1030', abajo: K.panel2 });
    ptx(String(L), x + 9, pcentro(y + 16, 30, 'Jersey'), 30, E.abierto ? '#ffffff' : K.tenue, 'left');
    if (!E.abierto) kcandado(x + cw - 20, y + 9, K.tenue); else if (E.ganado) { ctx.strokeStyle = K.verde; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + cw - 24, y + 15); ctx.lineTo(x + cw - 18, y + 21); ctx.lineTo(x + cw - 9, y + 9); ctx.stroke(); }
    const ls = kcabe(klineas(NIV_TXT[L].jefe, cw - 16, KE.cuerpo), 2, cw - 16); ls.forEach((l, i) => ktx(l, x + 9, y + 32 + i * 15, KE.cuerpo, E.abierto ? K.hielo : K.tenue, 'left'));
    const py = y + ch - 16; kpips(x + 9, py, E.premios, NIVS[L].premios.length, K.amarillo, 9, 8);      /* Los niveles de la demo dan dos premios */
    { const s = '5σ', w = Math.round(kancho(s, KE.dato) + 10), bx = x + cw - w - 8; kpoli(bx, py - 4, w, 16, 3, 2); ctx.fillStyle = E.cinco ? K.amarillo : K.apagado; ctx.fill(); ktx(s, bx + w / 2, py - 3, KE.dato, E.cinco ? K.borde : K.tenue, 'center'); }
    ctx.restore(); kzona('nivel_' + L, x, y, cw, ch, 'nivver:' + L); }
  // abajo, lo que trae el nivel que miras y el botón de jugar
  const dy = y2 + ch + 12, dh = VH - 8 - dy, E = nivEstado(sel, g), N = NIVS[sel], bw = Math.min(190, Math.round(VW * 0.27)), tw = VW - 28 - bw - 12;
  kcaja(14, dy, VW - 28, dh, { col: 'azul3', c: 6, sombra: false });
  ktx(('Level ' + sel + (typeof demoNivelFuera === 'function' && demoNivelFuera(sel) ? '' : '  ·  ' + N.nom)).toUpperCase(), 26, dy + 9, KE.titulo, E.abierto ? K.amarillo : K.gris, 'left');      /* Sin nombre de nivel fuera de la demo */
  const filas = E.abierto ? [['BOSS', NIV_TXT[sel].jefe + (E.ganado ? '. Defeated' : '')], ['NEW', NIV_TXT[sel].nuevo], ['PRIZES', E.premios + ' of ' + N.premios.length + (E.premios < N.premios.length ? '. Beat the boss to choose one' : '. All yours')], ['5 SIGMA', E.cinco ? 'Got it. ' + fichaArma(nivArma(N.excl)).n : 'Unlocks a weapon only this level gives']]
    : typeof demoNivelFuera === 'function' && demoNivelFuera(sel) ? [['LOCKED', 'Not in this demo']] : [['LOCKED', 'Beat the boss of level ' + (sel - 1) + ' to open it'], ['BOSS', NIV_TXT[sel].jefe]];      /* Los niveles de fuera de la demo, con candado y sin nombre */
  const fh = Math.max(15, Math.min(18, Math.floor((dh - 34) / filas.length))), ew = Math.max(...filas.map(f => kancho(f[0], KE.dato))) + 12;
  filas.forEach(([a, b], i) => { const fy = dy + 30 + i * fh; if (fy + 14 > dy + dh) return; ktx(a, 26, fy, KE.dato, K.gris, 'left'); ktx(klineas(b, tw - ew - 20, KE.cuerpo)[0], 26 + ew, fy, KE.cuerpo, K.hielo, 'left'); });
  kboton('jugar_nivel', VW - 14 - bw - 10, dy + Math.round((dh - Math.max(T, 44)) / 2), bw, Math.max(T, 44), E.abierto ? (E.ganado ? 'REPLAY' : 'PLAY') : 'LOCKED', ui, { primario: E.abierto, apagado: !E.abierto, tam: 22, accion: 'nivel:' + sel });
}
// El gag de la radio tras el jefe. Varela pone el dato y Souto mete baza. Dos líneas como mucho cada uno.
const PREMIO_RADIO = [
  ['Research built this out of your data. Overnight. Don\'t ask.', 'Built overnight. The safety review is tomorrow. Probably.'],
  ['Your data went straight to research. They made you a present.', 'It comes with a warranty. The warranty is me shrugging.'],
  ['Research turned your numbers into hardware. Pick one.', 'Three prototypes, one box. Choose before legal wakes up.'],
  ['The team read every event you logged. This came out.', 'Last time they did this, the coffee machine learnt to talk.'],
  ['Your data paid off. Research has new toys for you.', 'It passed every test. We ran one test.'],
  ['Good measurements buy good kit. Here\'s yours.', 'Don\'t point it at the canteen. Again.'],
];
const PREMIO_LLENO = ['Research has nothing new from this level. You\'ve got all three.', 'They asked for a holiday. I said paperwork first.'];
function upremio(ui) {
  const ctx = UI_CTX, P = ui.premio, T = ktoque(); if (!P) return; ctx.fillStyle = 'rgba(5,8,24,0.86)'; ctx.fillRect(0, 0, VW, VH);
  const cx = Math.round(VW / 2), ed = ui.t - P.t0, CW = Math.min(VW - 24, 700), x0 = cx - CW / 2, lleno = !P.faltan.length, R = lleno ? PREMIO_LLENO : PREMIO_RADIO[(P.L - 1) % PREMIO_RADIO.length];
  krot('BOSS DEFEATED', cx, 6, 24, { al: 'center', col: 'azul' }); ktx('Level ' + P.L + '  ·  ' + NIV_TXT[P.L].jefe, cx, 36, KE.cuerpo, K.gris, 'center');
  let y = 66; const hw = Math.floor((CW - 10) / 2); let h1 = 0, h2 = 0;      /* Varela y Souto lado a lado, dos líneas como mucho cada uno, así queda sitio para las fichas */
  if (ed > 0.3) h1 = uchat(x0, y, hw, 'varela', R[0], ed - 0.3, { l: 34, tam: 13 });
  if (ed > 1.9) h2 = uchat(x0 + hw + 10, y, hw, 'souto', R[1], ed - 1.9, { l: 34, tam: 13 });
  y += Math.max(h1, h2, 46) + 12;
  const listo = ed > 3.2 || P.hecho, yb = VH - T - 6;
  if (!listo) { kzona('premio_salta', 0, 0, VW, VH, 'premio_salta'); return; }
  if (lleno) { ktx('You already have every prize from this level.', cx, y + 10, KE.cuerpo, K.hielo, 'center'); kboton('premio_ok', cx - 100, yb, 200, T, 'CONTINUE', ui, { primario: true, tam: 16 }); return; }
  /* Las tres cartas miden lo mismo, lo justo para la más larga, y se centran en el sitio que queda. KM.pad a los cuatro lados.
     Arriba el arma, su nombre y su fuerza, centrados con el dibujo. Debajo lo que hace, en frases enteras. La física solo si cabe entera. Nada acaba en puntos */
  const n = P.faltan.length, gap = KM.sep, w = Math.floor((CW - (n - 1) * gap) / Math.max(n, 1)), Pd = KM.pad, hMax = yb - KM.sep - y, l = 44, tw = w - 2 * Pd, frases = (t) => String(t || '').match(/[^.!?]+[.!?]+(\s|$)/g) || (t ? [t] : []);
  const C = P.faltan.map((q) => { const id = nivArma(q.p), F = fichaArma(id), nw = w - 2 * Pd - l - 10, grande = kancho(F.n, KE.titulo) <= nw, nl = grande ? [F.n] : kcabe(klineas(F.n, nw, KE.cuerpo), 2, nw);
    return { q, id, F, nl, grande, cabH: Math.max(l, (grande ? 18 : nl.length * 14) + 4 + 15), fi: klineas(F.ficha || '', tw, KE.cuerpo), fs: klineas(F.fis || '', tw, KE.cuerpo) }; });
  const alto = (c, fs) => Pd + c.cabH + KM.gap + c.fi.length * 15 + (fs ? 6 + c.fs.length * 15 : 0) - 2 + Pd;
  for (const c of C) { while (alto(c, false) > hMax) { const fr = frases(c.fi.join(' ')); if (fr.length < 2) break; fr.pop(); c.fi = klineas(fr.join('').trim(), tw, KE.cuerpo); } }
  const conFis = C.every(c => c.fs.length && alto(c, true) <= hMax), h = Math.min(hMax, Math.max(...C.map(c => alto(c, conFis)))), y1 = y + Math.max(0, Math.floor((hMax - h) / 2));
  C.forEach((c, i) => { const { q, id, F } = c, x = x0 + i * (w + gap), es = (P.hecho ? P.cogido === q.p.id : (P.sel || 0) === i), apag = P.hecho && !es, col = U_FAM[F.fam] || K.hielo;
    kcaja(x, y1, w, h, { col: es ? 'naranja' : apag ? 'apagado' : 'azul2', c: 6, sombra: es, arriba: es ? '#2a3a8a' : K.panel, abajo: K.panel2 });
    udibujaArma(id, x + Pd, y1 + Pd + Math.round((c.cabH - l) / 2), l, apag ? 0.35 : 1);
    const nx = x + Pd + l + 10, blo = (c.grande ? 18 : c.nl.length * 14) + 4 + 15; let ny = y1 + Pd + Math.round((c.cabH - blo) / 2);
    c.nl.forEach((ln, k) => ktx(ln, nx, ny + k * 14, c.grande ? KE.titulo : KE.cuerpo, apag ? K.tenue : '#ffffff', 'left')); ny += (c.grande ? 18 : c.nl.length * 14) + 4; ktx(FAM_EN[F.fam] || '', nx, ny, KE.dato, col, 'left');
    let ty = y1 + Pd + c.cabH + KM.gap; c.fi.forEach((ln) => { ktx(ln, x + Pd, ty, KE.cuerpo, apag ? K.tenue : K.hielo, 'left'); ty += 15; });
    if (conFis) { ty += 6; c.fs.forEach((ln) => { ktx(ln, x + Pd, ty, KE.cuerpo, apag ? K.tenue : K.amarillo, 'left'); ty += 15; }); }
    if (q.p.s && !armaExiste(q.p.id)) ktx('stand in', x + w - Pd, y1 + Pd, KE.dato, K.tenue, 'right');      /* provisional hasta que el arma de verdad exista */
    if (!P.hecho) kzona('premio_' + i, x, y1, w, h, 'premio:' + i); });
  if (P.hecho) { const F = fichaArma(nivArma(P.faltan.find(q => q.p.id === P.cogido).p)); ktx('In your locker. You start the next level with it.', x0, yb + Math.round((T - 13) / 2), KE.cuerpo, K.verde, 'left'); kboton('premio_ok', x0 + CW - 200, yb, 200, T, 'CONTINUE', ui, { primario: true, tam: 16 }); }
  else kboton('premio_ok', cx - 110, yb, 220, T, 'CHOOSE', ui, { primario: true, tam: 16 });
}
// ===================== entrada única =====================
function interfaz(ctx, k, ui) {
  UI_CTX = ctx; UI_T = ui.t || 0; UI_NOMBRE = (ui.guarda && ui.guarda.nombre) || 'Student'; if (UI_NOMBRE === 'Estudiante') UI_NOMBRE = 'Student';      /* partidas guardadas antes de que el juego fuera solo en inglés */ UI_TACTIL = !!(ui.tactil || ui.dedos);
  const m = ui.modo, acabada = m === 'juego' && G.fin && !ui.tutorial, verFin = acabada && G.t - G.tFin >= 1.1;
  kcambio(ctx, ui, m + (m === 'juego' ? (G.eleccion ? ':el' + G.eleccion.lote : '') + (verFin ? ':fin' : '') : ''), ui.dialogo ? ui.dialogo.t : '');      /* entrada y salida de cada pantalla */
  UIZ.length = 0; ctx.setTransform(k, 0, 0, k, 0, 0); ctx.clearRect(0, 0, VW, VH); ctx.imageSmoothingEnabled = false; ctx.textBaseline = 'top'; UI_MIN13 = true; UI_NB = 0; UI_ED = ui.t - TR.t0;
  ctx.save(); ctx.globalAlpha = 0.25 + 0.75 * kentra(0);
  if (m === 'juego') { if (typeof ultiArriba === 'function') ultiArriba(ui); if (!acabada || G.t - G.tFin < 1.1) umarcador(ui); if (verFin) ufin(ui); ucapa(ui); }
  else if (m === 'pausa') upausa(ui); else if (m === 'menu') umenu(ui); else if (m === 'nombre') unombre(ui); else if (m === 'cuaderno') ucuaderno(ui); else if (m === 'personaje') upersonaje(ui); else if (m === 'ajustes') uajustes(ui); else if (m === 'creditos') ucreditos(ui); else if (m === 'niveles') univeles(ui); else if (m === 'premio') upremio(ui);
  ctx.restore(); if (typeof uascenso === 'function') uascenso(ui);      /* La escena de ascenso, encima del final */ UI_NB = 0; UI_ED = ui.t - TR.tD; udialogo(ui);
  if (ui.error && ui.t - ui.error.t < 6) { const ctx2 = UI_CTX; ctx2.fillStyle = 'rgba(5,8,24,0.92)'; ctx2.fillRect(0, VH - 22, VW, 22); ktx('Something went wrong and the game kept going. ' + ui.error.msg, 8, VH - 18, KE.cuerpo, K.naranja, 'left'); }      
  kfotoSale(ctx, ui);
}
