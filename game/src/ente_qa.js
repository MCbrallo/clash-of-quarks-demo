// Control de calidad de los entes. Lo usan juego/ente_qa.mjs y juego/ente_galeria.mjs desde el navegador.
// enteQA(id) mide las condiciones del listón que se pueden comprobar solas. enteHojaQA(id) pinta la hoja de calidad. enteGaleria(ids) pone a todos lado a lado.
// No pinta nada en la partida. Solo trabaja cuando se le llama.
'use strict';
const QA_ST = { vistos: 5, medidos: 3, decaidos: 1, cambiados: 1, nivel: 3, nombre: 'Alex' };
// Todo el texto de la ficha, para contar palabras y mirar el estilo
function qaTextos(F) { const T = F.tabs || {}, out = [], mete = (s) => { if (typeof s === 'string') out.push(s); else if (Array.isArray(s)) s.forEach(mete); else if (typeof s === 'function') { try { mete(s(QA_ST)); } catch (e) { } } else if (s && typeof s === 'object') Object.values(s).forEach(mete); };
  const C = T.caso || {}; for (const k of ['vis', 'varela', 'souto', 'tu']) mete(C[k]); if (C.frag) mete(C.frag.txt);
  mete(T.physics); mete(T.hall); if (T.history) mete(T.history.txt); if (T.rigour) { mete(T.rigour.real); mete(T.rigour.game); } return out; }
const qaPalabras = (ss) => ss.join(' ').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
// El estilo de siempre. Sin guiones entre palabras, sin rayas, sin dos puntos ni punto y coma en la prosa
function qaEstilo(F) { const out = [], todo = qaTextos(F).concat([F.n, F.real].filter(Boolean)).concat(Object.values(F.pruebas || {}).map(p => p.linea || ''));
  for (const s of todo) { if (/[—–]/.test(s)) out.push('raya en «' + s.slice(0, 50) + '»'); if (/[A-Za-z]-[A-Za-z]/.test(s)) out.push('guion entre palabras en «' + s.slice(0, 50) + '»'); if (/[;]/.test(s) || /[A-Za-z)]: /.test(s)) out.push('dos puntos o punto y coma en «' + s.slice(0, 50) + '»'); }
  return out; }
// La silueta de la pose en 24 por 24, para compararla con las demás
function qaSil(id) { const R = kitCrudo(id, 'pose', 0.3, { t: 0.3 }); if (!R || !R.bb) return null; const b = R.bb, c = document.createElement('canvas'); c.width = c.height = 24; const q = c.getContext('2d', { willReadFrequently: true }), w = b.x1 - b.x0, h = b.y1 - b.y0, k = 22 / Math.max(w, h);
  q.imageSmoothingEnabled = true; q.drawImage(R.c, b.x0 + R.B.ox, b.y0 + R.B.oy, w, h, 12 - w * k / 2, 12 - h * k / 2, w * k, h * k); const d = q.getImageData(0, 0, 24, 24).data, s = new Uint8Array(576); for (let i = 0; i < 576; i++) s[i] = d[i * 4 + 3] > 100 ? 1 : 0; return s; }
function qaIoU(a, b) { let i = 0, u = 0; for (let k = 0; k < a.length; k++) { i += a[k] & b[k]; u += a[k] | b[k]; } return u ? i / u : 0; }
// Cuántos cuadros distintos tiene un estado. Se muestrea su duración en 24 instantes y se cuentan los dibujos distintos
function qaCuadros(id, e) { const F = enteDatos(id), d = (F.vitrina.dur || {})[e] || BIBLIA.dur[e] || 1, vistos = new Set();
  for (let i = 0; i < 24; i++) { const te = d * i / 24, R = kitCrudo(id, e, te, { t: te }); if (!R) continue; const D = R.c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, R.B.W, R.B.H).data; let h = 2166136261; for (let k = 0; k < D.length; k += 4) if (D[k + 3]) { h = Math.imul(h ^ (k * 31 + D[k] * 7 + D[k + 1] * 3 + D[k + 2]), 16777619); } vistos.add(h >>> 0); }
  return vistos.size; }
// Las doce condiciones del listón (biblia). estado ok, falla, revisar (lo automático no basta) o a ojo (solo una persona puede decirlo)
function enteQA(id, o) {
  o = o || {};
  const F = enteDatos(id); if (!F) return { id, error: 'no existe' }; const C = [], pon = (n, nombre, estado, detalle) => C.push({ n, nombre, estado, detalle });
  const med = {}, R = kitCrudo(id, 'pose', 0.3, { t: 0.3 }); med.bb = R && R.bb; med.alto = R && R.bb ? R.bb.y1 - R.bb.y0 : 0; med.ancho = R && R.bb ? R.bb.x1 - R.bb.x0 : 0;
  // 1. silueta
  const s = qaSil(id); let peor = null, iou = 0; if (s) for (const k of enteTodos()) { if (k === id || (enteDatos(k) || {}).gemelo === id || F.gemelo === k) continue; const o = qaSil(k); if (!o) continue; const v = qaIoU(s, o); if (v > iou) { iou = v; peor = k; } }
  const llena = s ? s.reduce((a, b) => a + b, 0) / 576 : 0; med.silParecida = peor; med.silIoU = +iou.toFixed(2); med.silLlena = +llena.toFixed(2);
  pon(1, 'Silueta reconocible sola', !s ? 'falla' : iou > 0.82 ? 'revisar' : 'a ojo', s ? 'La más parecida es ' + peor + ' con IoU ' + iou.toFixed(2) + '. Mira la fila de siluetas.' : 'No pinta nada en pose.');
  // 2. familia, carga, sabor
  const p2 = []; if (!BIBLIA.familias[F.familia]) p2.push('familia rara'); const qq = kitCargaQuarks(F.quarks); if (F.quarks && F.quarks.length && qq !== null && Math.abs(qq - kitCargaNum(F)) > 0.01 && !F.cargaTxt) p2.push('los quarks suman ' + qq + ' y la carga es ' + kitCargaNum(F));
  const pesado = ['t', 'b', 'c', 's'].find(f => (F.quarks || []).some(x => kitQuark(x).f === f)) || null; if ((F.sabor || null) !== pesado && F.familia !== 'nucleos') p2.push('sabor ' + F.sabor + ' y sus quarks piden ' + pesado);
  if (F.familia === 'leptones' && !F.lepton) p2.push('leptón sin sabor de luz (lepton e, mu o tau)'); if (F.anti && !F.gemelo) p2.push('antimateria sin gemelo');
  pon(2, 'Forma de su familia, color de su carga, tinte de su sabor', p2.length ? 'falla' : 'ok', p2.length ? p2.join('. ') : 'Carga ' + (F.cargaTxt || kitCargaNum(F)) + ', contorno ' + (kitDoble(F) ? 'doble' : 'simple') + ', sabor ' + (F.sabor || 'ninguno') + '. La forma de la familia, a ojo.');
  // 3. tamaño
  const A = kitAltoClase(F.clase, F.A), cl = kitClaseDe(F.masaMeV, F.A, F.papel), libre = ['jefe', 'elite', 'sistema'].includes(F.clase);
  const p3 = []; if (!libre && cl !== F.clase && !(F.clase === 'diminuto' && cl === 'pequeno' && F.masaMeV < 0.12 * BIBLIA.MP)) p3.push('por masa le toca ' + cl + ' y dice ' + F.clase); if (med.alto < A.min - 1 || med.alto > A.max + 1) p3.push('mide ' + med.alto + ' de alto y su clase pide ' + A.min + ' a ' + A.max);
  pon(3, 'Tamaño de su clase por masa', p3.length ? 'falla' : 'ok', p3.length ? p3.join('. ') : 'Mide ' + med.alto + ' en ' + F.clase + ' (' + A.min + ' a ' + A.max + ').');
  // 4. los diez estados
  const cu = {}, p4 = []; for (const e of BIBLIA.estados) { cu[e] = qaCuadros(id, e); if (cu[e] < BIBLIA.cuadrosMin[e]) p4.push(e + ' ' + cu[e] + ' de ' + BIBLIA.cuadrosMin[e]); } med.cuadros = cu; med.cuadrosTotal = Object.values(cu).reduce((a, b) => a + b, 0);
  pon(4, 'Los diez estados con sus cuadros mínimos', p4.length ? 'falla' : 'ok', (p4.length ? 'Cortos ' + p4.join(', ') + '. ' : '') + med.cuadrosTotal + ' cuadros distintos en total.');
  pon(5, 'Animación firma que enseña su idea sin leer', 'a ojo', 'Mira la fila de estados y la pose.');
  // 6. muerte
  const ps = (F.decay || []).reduce((a, d) => a + d.p, 0), malos = [].concat(...(F.decay || []).map(d => (d.productos || []).filter(p => kitProducto(p).falta)));
  const p6 = []; if (F.vidaS !== Infinity && F.vidaS > 0 && !(F.decay || []).length) p6.push('inestable sin decay'); if ((F.decay || []).length && Math.abs(ps - 1) > 0.02) p6.push('las p suman ' + ps.toFixed(4)); if (malos.length) p6.push('productos sin ficha ' + malos.join(', '));
  pon(6, 'Muere en sus productos reales con proporciones reales', p6.length ? 'falla' : 'ok', p6.length ? p6.join('. ') : (F.decay || []).length ? (F.decay || []).map(d => d.rot + ' ' + kitPct(d.p)).join(' | ') : 'Estable. ' + (F.aniquila ? 'Se aniquila con la materia.' : 'No se deshace.'));
  // 7. pruebas de fuerza
  const Ph = kitPruebasFisica(F), p7 = [], ojo = []; for (const f of ['foton', 'gluon', 'w', 'z']) { const P = (F.pruebas || {})[f]; if (!P) { p7.push('falta ' + f); continue; } if (!BIBLIA.efectos.includes(P.efecto)) p7.push(f + ' efecto ' + P.efecto); if (!P.linea) p7.push(f + ' sin línea'); }
  const P = F.pruebas || {}; if (P.gluon && Ph.gluon.efecto === 'atraviesa' && !['atraviesa', 'inmune'].includes(P.gluon.efecto)) ojo.push('gluon le hace algo y no tiene quarks'); if (P.gluon && Ph.gluon.efecto !== 'atraviesa' && ['atraviesa'].includes(P.gluon.efecto)) ojo.push('gluon lo atraviesa y tiene quarks');
  if (P.foton && Ph.foton.efecto === 'atraviesa' && !['atraviesa', 'inmune'].includes(P.foton.efecto)) ojo.push('el fotón le hace algo y no tiene carga ni quarks'); if (P.foton && kitCargaNum(F) && P.foton.efecto === 'atraviesa') ojo.push('el fotón atraviesa algo con carga');
  pon(7, 'La prueba de fuerzas da el resultado físico correcto', p7.length ? 'falla' : ojo.length ? 'revisar' : 'ok', p7.concat(ojo).join('. ') || ['foton', 'gluon', 'w', 'z'].map(f => f + ' ' + P[f].efecto).join(', ') + '.');
  pon(8, 'Su idea cambia cómo se le pelea', 'a ojo', 'Se ve en la partida, no en la ficha.');
  // 9. palabras
  const tx = qaTextos(F), pal = qaPalabras(tx), faltan = ['caso', 'physics', 'hall', 'history', 'rigour'].filter(k => !(F.tabs || {})[k]); med.palabras = pal;
  pon(9, 'Ficha de 250 a 400 palabras en las cinco pestañas', faltan.length || pal < 250 || pal > 400 ? 'falla' : 'ok', pal + ' palabras.' + (faltan.length ? ' Faltan ' + faltan.join(', ') + '.' : ''));
  // 10. fuentes.
  { const nf = (F.fuentes || []).length, quita = (z) => String(z || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), busca = [id, F.real, F.n].filter(Boolean).map(quita), sec = o.secciones ? o.secciones.map(quita).find(l => busca.some(z => z.length > 2 && l.includes(z))) : null;
    pon(10, 'Cada cifra y fecha con su fuente', !nf ? 'falla' : !o.secciones ? 'revisar' : sec ? 'ok' : 'falla', nf + ' fuentes en la ficha. ' + (!o.secciones ? 'Sin leer ciencia_bestiario.md.' : sec ? 'Sección ' + sec.replace(/^#+\s*/, '') + '.' : 'No hay sección en ciencia_bestiario.md con ' + busca.join(' o ') + '.')); }
  // 11. expediente
  const K = (F.tabs || {}).caso || {}, f11 = ['cab', 'vis', 'varela', 'souto', 'tu'].filter(k => !K[k]); if (!K.frag || !K.frag.txt) f11.push('frag');
  pon(11, 'Expediente completo con sus voces y su fragmento', f11.length ? 'falla' : 'ok', f11.length ? 'Falta ' + f11.join(', ') + '.' : 'Cabecera ' + K.cab);
  // 12. rigour
  const Rg = (F.tabs || {}).rigour || {}; pon(12, 'Lo que es licencia está dicho en RIGOUR', (Rg.game || []).length ? 'ok' : 'falla', (Rg.game || []).length ? (Rg.game || []).length + ' párrafos de licencia.' : 'Falta rigour.game.');
  // 13. ocho direcciones en la sala. Cinco vistas dibujadas, o menos con su porque y lo que reacciona a la dirección
  if (typeof enteVistasQA === 'function' && !F.viejo) { const VQ = enteVistasQA(id); med.vistas = VQ.cuadros; pon(13, 'Ocho direcciones en la sala', VQ.estado, VQ.detalle); }
  const estilo = qaEstilo(F);
  return { id, n: F.n, real: F.real, simbolo: F.simbolo, familia: F.familia, papel: F.papel, clase: F.clase, nuevo: !!ENTES2[id], avisos: KIT_AVISOS[id] || [], condiciones: C, estilo, medidas: med,
    resumen: { ok: C.filter(c => c.estado === 'ok').length, falla: C.filter(c => c.estado === 'falla').length, revisar: C.filter(c => c.estado === 'revisar').length, ojo: C.filter(c => c.estado === 'a ojo').length } };
}
// ----- la hoja de calidad -----
const QA_COL = { ok: '#52e08a', falla: '#ff5a4a', revisar: '#ffd23a', 'a ojo': '#9ad8ff' };
function qaPanel(x, X, Y, W, H, tit) { x.fillStyle = '#0a1238'; x.fillRect(X, Y, W, H); x.strokeStyle = '#22307a'; x.lineWidth = 2; x.strokeRect(X + 1, Y + 1, W - 2, H - 2); if (tit) kitTx(x, tit, X + 10, Y + 20, 14, '#ffd23a', 'left', 'Goldman'); }
function enteHojaQA(id, Q) {
  const F = enteDatos(id); Q = Q || enteQA(id); const W = 1800, c = document.createElement('canvas'); c.width = W; c.height = 2090; const x = c.getContext('2d'); x.fillStyle = '#050818'; x.fillRect(0, 0, W, c.height);
  // cabecera
  kitTx(x, F.n.toUpperCase(), 20, 40, 30, '#ffffff', 'left', 'Goldman'); const nw = x.measureText(F.n.toUpperCase()).width; pintaChapa(x, id, 34 + nw, 16, 18);
  kitTx(x, F.real + '. ' + (BIBLIA.familias[F.familia] || {}).n + '. ' + F.papel + '. clase ' + F.clase + '. ' + kitMasaTxt(F.masaMeV) + '. ' + kitVidaTxt(F.vidaS) + '.', 20, 66, 15, '#c8d0ec');
  kitTx(x, 'QA ' + id + '   ok ' + Q.resumen.ok + '   falla ' + Q.resumen.falla + '   revisar ' + Q.resumen.revisar + '   a ojo ' + Q.resumen.ojo, W - 20, 40, 16, Q.resumen.falla ? '#ff5a4a' : '#52e08a', 'right', 'Goldman');
  // 1. silueta en negro a 844x390, a la escala de la sala y grande
  let Y = 84; x.fillStyle = '#d8dcea'; x.fillRect(20, Y, 844, 390); x.font = '14px Goldman, sans-serif'; x.textAlign = 'left'; x.fillStyle = '#05081c'; x.fillText('SILHOUETTE 844x390', 30, Y + 22);
  { const C = kitCuerpo(id, 'pose', 0.3, { sil: true, filo: '#000000', t: 0.3 }), sil = vitColor('qa', C.c, '#000000'); x.imageSmoothingEnabled = false; const e1 = 390 / 360;
    x.drawImage(sil, Math.round(200 - C.ox * e1), Math.round(Y + 300 - C.oy * e1), C.c.width * e1, C.c.height * e1); x.font = '13px ChakraB, sans-serif'; x.textAlign = 'center'; x.fillText('in the hall', 200, Y + 330);
    const e3 = Math.max(1, Math.floor(Math.min(300 / Math.max(20, Q.medidas.alto), 420 / Math.max(20, Q.medidas.ancho)))); x.drawImage(sil, Math.round(600 - C.ox * e3), Math.round(Y + 350 - C.oy * e3), C.c.width * e3, C.c.height * e3); x.imageSmoothingEnabled = true; }
  // la vitrina viva y el detector
  qaPanel(x, 884, Y, 520, 390, 'VITRINE'); vitrinaPinta(id, x, 888, Y + 28, 512, 358, 2.2, 'ficha', { estado: 'pose', te: 0.5 }); qaPanel(x, 1420, Y, 360, 390); vitrinaPinta(id, x, 1424, Y + 4, 352, 382, 2.6, 'detector');
  // los diez estados, seis instantes cada uno
  Y += 404; BIBLIA.estados.forEach((e, i) => { const col = i < 5 ? 0 : 1, fila = i % 5, X0 = 20 + col * 890, Y0 = Y + fila * 128, d = (F.vitrina.dur || {})[e] || 1; qaPanel(x, X0, Y0, 880, 122);
    const n = Q.medidas.cuadros[e], ok = n >= BIBLIA.cuadrosMin[e]; kitTx(x, e.toUpperCase(), X0 + 10, Y0 + 22, 14, '#ffffff', 'left', 'Goldman'); kitTx(x, n + ' / ' + BIBLIA.cuadrosMin[e] + ' frames', X0 + 10, Y0 + 42, 13, ok ? '#52e08a' : '#ff5a4a'); kitTx(x, d + ' s', X0 + 10, Y0 + 60, 13, '#9aa6d6');
    for (let k = 0; k < 6; k++) vitrinaPinta(id, x, X0 + 120 + k * 126, Y0 + 2, 122, 118, k * 0.1, 'carta', { estado: e, te: d * (k + 0.5) / 6, escalaMax: 3 }); });
  // las cuatro pruebas
  Y += 5 * 128 + 10; ['foton', 'gluon', 'w', 'z'].forEach((f, i) => { const X0 = 20 + i * 442, P = (F.pruebas || {})[f] || {}; qaPanel(x, X0, Y, 432, 300, f.toUpperCase() + '  ' + (P.efecto || '?'));
    const est = VIT_EST[P.efecto] || 'recibe'; vitrinaPinta(id, x, X0 + 4, Y + 28, 424, 220, 1, 'ficha', { estado: est, te: (F.vitrina.dur[est] || 0.5) * 0.3, f, rot: BIBLIA.rotulo[P.efecto] });
    vitLineas(x, P.linea || 'NO LINE', 412, 13).slice(0, 2).forEach((l, j) => kitTx(x, l, X0 + 10, Y + 268 + j * 17, 13, P.linea ? '#e0fbff' : '#ff5a4a')); });
  // la muerte, en tres instantes, y el segundo canal si lo hay
  Y += 310; const nD = (F.decay || []).length; [[0, 0.25], [0, 0.55], [0, 0.8], [1, 0.6]].forEach(([cn, u], i) => { const X0 = 20 + i * 442; qaPanel(x, X0, Y, 432, 260, i < 3 ? 'DEATH u ' + u : 'CHANNEL 2');
    if (i === 3 && nD < 2) { kitTx(x, nD ? 'Only one channel.' : 'Stable.', X0 + 216, Y + 140, 14, '#9aa6d6', 'center'); return; }
    vitrinaPinta(id, x, X0 + 4, Y + 28, 424, 228, 1, 'ficha', { estado: 'muere', te: (F.vitrina.dur.muere || 1.4) * u, canal: cn, muneco: false }); });
  // las condiciones
  Y += 270; qaPanel(x, 20, Y, W - 40, 2090 - Y - 10, 'THE BAR, ' + (Q.condiciones.length > 12 ? 'THIRTEEN' : 'TWELVE') + ' CONDITIONS'); Q.condiciones.forEach((q, i) => { const yy = Y + 46 + i * 21; kitTx(x, String(q.n).padStart(2, ' ') + '  ' + q.estado.toUpperCase(), 32, yy, 13, QA_COL[q.estado], 'left', 'Goldman'); kitTx(x, q.nombre + '. ' + q.detalle, 190, yy, 13, '#e0fbff'); });
  const yy = Y + 46 + Q.condiciones.length * 21 + 6; kitTx(x, 'Style ' + (Q.estilo.length ? Q.estilo.slice(0, 3).join(' | ') : 'clean') + '   Kit warnings ' + (Q.avisos.length ? Q.avisos.slice(0, 4).join(' | ') : 'none'), 32, yy, 13, Q.estilo.length || Q.avisos.length ? '#ffd23a' : '#52e08a');
  return c.toDataURL('image/png');
}
// ----- la galería de consistencia -----
// Todos a la misma escala, por familias, en pose y en silueta negra. o.escala, o.estado
function enteGaleria(ids, o) {
  o = o || {}; const e = o.escala || 2, cw = Math.max(170, Math.ceil(Math.max(...ids.map(k => vitMide(k).w)) * e + 24)), porFila = Math.max(3, Math.floor(1780 / cw)), filas = [];
  const fam = Object.keys(BIBLIA.familias); ids.slice().sort((a, b) => fam.indexOf(enteDatos(a).familia) - fam.indexOf(enteDatos(b).familia) || (enteDatos(a).masaMeV || 0) - (enteDatos(b).masaMeV || 0)).forEach((k, i) => { if (i % porFila === 0) filas.push([]); filas[filas.length - 1].push(k); });
  const altoFila = (fl) => Math.max(120, ...fl.map(k => Math.ceil(Math.max(vitMide(k).h, vitMide(k).bb ? -vitMide(k).bb.y0 : 0) * e / 0.8) + 60))      /* Cabe entero sobre la línea del pie (0,84) */, W = 20 + porFila * cw, H = 60 + filas.reduce((a, fl) => a + altoFila(fl) * 2 + 20, 0);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#050818'; x.fillRect(0, 0, W, H);
  kitTx(x, 'ENTES, SAME SCALE ' + e + ' PX PER TEXEL. ' + ids.length + ' ENTES', 20, 36, 18, '#ffffff', 'left', 'Goldman');
  let Y = 56; for (const fl of filas) { const h = altoFila(fl); fl.forEach((k, i) => { const F = enteDatos(k), X = 20 + i * cw, A = kitAltoClase(F.clase, F.A), m = vitMide(k), ok = m.h >= A.min - 1 && m.h <= A.max + 1;
      x.fillStyle = '#0a1238'; x.fillRect(X, Y, cw - 8, h - 6); vitrinaPinta(k, x, X, Y, cw - 8, h - 46, 1, 'carta', { escala: e, estado: o.estado || 'pose', te: 0.3 });
      kitTx(x, F.n, X + 6, Y + h - 28, 13, '#ffffff'); kitTx(x, F.clase + ' ' + m.h + ' (' + A.min + '-' + A.max + ')', X + 6, Y + h - 12, 13, ok ? '#52e08a' : '#ff5a4a');
      x.fillStyle = '#d8dcea'; x.fillRect(X, Y + h, cw - 8, h - 6); const C = kitCuerpo(k, 'pose', 0.3, { sil: true, filo: '#000000', t: 0.3 }), s = vitColor('qa', C.c, '#000000'); x.imageSmoothingEnabled = false; x.drawImage(s, Math.round(X + (cw - 8) / 2 - (C.ox + (m.bb ? (m.bb.x0 + m.bb.x1) / 2 : 0)) * e), Math.round(Y + h + (h - 46) * 0.84 - C.oy * e), C.c.width * e, C.c.height * e); x.imageSmoothingEnabled = true; });
    Y += h * 2 + 20; }
  return c.toDataURL('image/png');
}
