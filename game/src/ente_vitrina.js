// La vitrina del bestiario nuevo. Un escenario pequeño con suelo, sombra y muñeco del becario
// donde un ente corre su bucle de diez estados sin tocar la partida. Aquí están también las pruebas de fuerza, la muerte con nombre
// y porcentaje (decayAnim) y el modo DETECTOR. Todo pinta en el ctx que se le pase, nunca en UI_CTX, y solo depende del reloj t.
'use strict';

// ===================== el cuerpo: lienzo pequeño, contorno y borde por carga =====================
// El ente pinta su cuerpo a un texel por píxel con el pie en (0, 0). El kit lo pasa a píxel duro, le pone el contorno oscuro
// de un texel, el brillo del borde del color de su carga (doble si la carga es dos), las chispas de la antimateria y la silueta.
const VIT = { c: {}, est: {}, med: {} };
function vitLienzo(k, w, h) { let c = VIT.c[k]; if (!c) { c = VIT.c[k] = document.createElement('canvas'); if (k === 'crudo') c.getContext('2d', { willReadFrequently: true }); } if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }
function vitCaja(F) { const a = kitAltoClase(F.clase, F.A).max, W = Math.max(96, Math.ceil(a * 2.6 / 2) * 2), H = Math.max(80, Math.ceil(a * 1.55) + 16); return { W, H, ox: W / 2, oy: H - 10, alto: a }; }
// El cuerpo crudo de un ente en un estado y un instante. Devuelve el lienzo y dónde cae el pie
function kitCrudo(id, estado, te, o) {
  o = o || {}; const F = enteDatos(id); if (!F) return null; const B = vitCaja(F), c = vitLienzo('crudo', B.W, B.H), q = c.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, B.W, B.H); q.imageSmoothingEnabled = false;
  const V = F.vitrina || {}, dur = (V.dur && V.dur[estado]) || BIBLIA.dur[estado] || 1;
  let pinta = V.pinta, inv = false; if (!pinta && F.anti && F.gemelo) { const G2 = enteDatos(F.gemelo); if (G2 && G2.vitrina && G2.vitrina.pinta) { pinta = G2.vitrina.pinta; inv = true; } }
  const op = Object.assign({ sil: !!o.sil, esc: 1, anti: !!F.anti, u: Math.max(0, Math.min(1, te / dur)), dur, t: o.t === undefined ? te : o.t, mira: 1, F, kit: KIT_PIEZAS }, o.extra || {});
  // o.g es un rumbo de ocho (0 de espaldas, 90 a la derecha, 180 de frente), como en la sala. La vitrina del bestiario lo pasa para que
  // el ente gire por sus ocho direcciones. El dibujo recibe o.vista y las vistas en espejo se pintan volteadas, como hace dirCuadro en la sala
  const VG = o.g === undefined || o.g === null ? null : vitVista(F, o.g, o.lr); if (VG) op.vista = VG.v;
  q.save(); q.translate(B.ox, B.oy); if (VG && VG.esp) q.scale(-1, 1);
  try { if (pinta) pinta.call(V, q, estado, te, { w: B.W, h: B.H, cx: 0, pie: 0, alto: kitAltoClase(F.clase, F.A).ideal }, op); else if (F.viejo) vitPinta28(q, F, estado, te, op); }
  catch (e) { if (!VIT.err) { VIT.err = 1; console.warn('[vitrina ' + id + '] ' + e); } }
  q.restore();
  const img = q.getImageData(0, 0, B.W, B.H), d = img.data, borde = []; let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
  if (!V.suave) for (let i = 3; i < d.length; i += 4) d[i] = d[i] >= 110 ? 255 : 0;      // píxel duro. Lo que es medio transparente o es cuerpo o no es
  if (inv || F.hue) { const h = inv ? [0, 180, 180] : F.hue; vitGira(d, h[0] / 360, h[1] / 360, h[2] / 360); }
  for (let y = 0; y < B.H; y++) for (let x = 0; x < B.W; x++) { const i = (y * B.W + x) * 4 + 3; if (!d[i]) continue; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    if (F.anti && (x === 0 || y === 0 || x === B.W - 1 || y === B.H - 1 || !d[i - 4] || !d[i + 4] || !d[i - B.W * 4] || !d[i + B.W * 4])) borde.push(x, y); }
  q.putImageData(img, 0, 0);
  return { c, B, bb: x1 < 0 ? null : { x0: x0 - B.ox, x1: x1 - B.ox + 1, y0: y0 - B.oy, y1: y1 - B.oy + 1 }, borde, F };
}
// La vista dibujada y el espejo de un rumbo g para la vitrina, con las mismas reglas que dirCuadro (ente_vistas.js). La antimateria sin vistas
// propias usa las de su gemelo, como en la sala. Sin vistas devuelve null y el ente sale como siempre
function vitVista(F, g, lr) { const V = F.vistas || (F.gemelo && enteDatos(F.gemelo) && enteDatos(F.gemelo).vistas); if (!V || typeof dirVista !== 'function') return null;
  const g8 = dir45(g), lista = V.v || VISTAS; let { v, esp } = dirVista(g8); lr = lr || (g8 > 180 ? -1 : 1);
  if (esp && lista.includes(g8)) { v = g8; esp = false; }
  if (!lista.includes(v)) { let m = lista[0]; for (const w of lista) if (Math.abs(w - v) < Math.abs(m - v) || (Math.abs(w - v) === Math.abs(m - v) && w === 90)) m = w; v = m; }
  if (V.ladea && (v === 0 || v === 180)) esp = lr < 0;
  return { v, esp }; }
// Gira el tono de los píxeles cuyo tono está a menos de ancho del centro. Todo en vueltas. Con ancho media vuelta gira todo
function vitGira(d, centro, ancho, giro) { for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const [h, s, v] = kitHSV(d[i], d[i + 1], d[i + 2]); if (s < 0.12) continue;
  let dh = Math.abs(h - centro); if (dh > 0.5) dh = 1 - dh; if (ancho < 0.5 && dh > ancho) continue; const c = kitRGB(kitDeHSV((h + giro) % 1, s, v)); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; } }
// Un lienzo con la forma de otro, toda de un color
function vitColor(k, src, col) { const c = vitLienzo(k, src.width, src.height), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.drawImage(src, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over'; return c; }
const VIT_8 = [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1]];
// El cuerpo acabado. o.sil lo deja en silueta con filo o.filo. Devuelve el lienzo (con 4 texeles de margen), el pie y la caja
function kitCuerpo(id, estado, te, o) {
  o = o || {}; const lz = 'cuerpo' + (o.lienzo || '') + '|' + id, F0 = enteDatos(id), q15 = (v) => Math.floor((v || 0) * 15), clave = [estado, q15(te), q15(o.t === undefined ? te : o.t), o.sil ? 1 : 0, o.filo || '', o.g === undefined ? '' : o.g, o.lr || ''].join('|');
  if (o.lienzo && VIT.c[lz] && VIT.c[lz].clave === clave && F0) { const P0 = VIT.c[lz]; return P0.res; }      // la misma imagen hasta el siguiente cuadro, a 15 por segundo
  const R = kitCrudo(id, estado, te, o); if (!R) return null; const { c, B, F } = R, M4 = 4, W = B.W + 2 * M4, H = B.H + 2 * M4, P = vitLienzo(o.lienzo ? lz : 'cuerpo', W, H), q = P.getContext('2d');
  q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, W, H); q.imageSmoothingEnabled = false; q.globalAlpha = 1;
  if (o.sil) { const fi = vitColor('t1', c, o.filo || '#19b4ff'); q.globalAlpha = BIBLIA.sil.halo; for (const [x, y] of VIT_8) q.drawImage(fi, M4 + 2 * x, M4 + 2 * y); q.globalAlpha = 1; for (const [x, y] of VIT_8.slice(0, 4)) q.drawImage(fi, M4 + x, M4 + y); q.drawImage(vitColor('t2', c, BIBLIA.sil.cuerpo), M4, M4); }
  else {
    const CC = kitCargaCol(F), osc = vitColor('t1', c, CC.osc);
    if (kitDoble(F)) { const luz = vitColor('t2', c, CC.luz); for (const [x, y] of VIT_8) q.drawImage(osc, M4 + 3 * x, M4 + 3 * y); for (const [x, y] of VIT_8) q.drawImage(luz, M4 + 2 * x, M4 + 2 * y); }      // contorno doble: la carga es dos
    for (const [x, y] of VIT_8) q.drawImage(osc, M4 + x, M4 + y);
    q.drawImage(c, M4, M4);
    // el brillo del borde: lo de dentro del cuerpo que toca fuera, del color de la carga. Más vivo arriba a la izquierda, de donde viene la luz
    const er = vitLienzo('t3', c.width, c.height), qe = er.getContext('2d'); qe.setTransform(1, 0, 0, 1, 0, 0); qe.globalCompositeOperation = 'source-over'; qe.clearRect(0, 0, er.width, er.height); qe.drawImage(c, 0, 0);
    qe.globalCompositeOperation = 'destination-in'; for (const [x, y] of VIT_8.slice(0, 4)) qe.drawImage(c, x, y); qe.globalCompositeOperation = 'source-over';
    const an = vitLienzo('t4', c.width, c.height), qa = an.getContext('2d'); qa.setTransform(1, 0, 0, 1, 0, 0); qa.globalCompositeOperation = 'source-over'; qa.clearRect(0, 0, an.width, an.height); qa.drawImage(c, 0, 0);
    qa.globalCompositeOperation = 'destination-out'; qa.drawImage(er, 0, 0); qa.globalCompositeOperation = 'source-in'; qa.fillStyle = CC.luz; qa.fillRect(0, 0, an.width, an.height); qa.globalCompositeOperation = 'source-over';
    q.globalAlpha = kitCargaNum(F) ? 0.85 : 0.6; q.drawImage(an, M4, M4); q.globalAlpha = 1;
    if (F.anti && R.borde.length) { const n = R.borde.length / 2, k = Math.floor((o.t === undefined ? te : o.t) * 10); q.fillStyle = BIBLIA.aniq;      // chispas rosas de aniquilación en el borde
      for (let i = 0; i < Math.min(7, Math.ceil(n / 30)); i++) { const j = (Math.abs(Math.sin((k + i * 7.3) * 12.9898) * 43758.5) | 0) % n, x = R.borde[j * 2] + M4, y = R.borde[j * 2 + 1] + M4; q.fillRect(x - 1, y, 3, 1); q.fillRect(x, y - 1, 1, 3); if ((k + i) % 3 === 0) { q.fillStyle = '#ffd0f0'; q.fillRect(x, y, 1, 1); q.fillStyle = BIBLIA.aniq; } } }
  }
  const res = { c: P, ox: B.ox + M4, oy: B.oy + M4, bb: R.bb, F, B }; if (o.lienzo) { P.clave = clave; P.res = res; } return res;
}

// ===================== los 28 de hoy en la vitrina =====================
// Sus cuadros del atlas, con un bucle por defecto. Andar, ataque _a si existe, golpe y muerte genérica.
const VIT28 = {};
function vitSpec28(F) { if (VIT28[F.id]) return VIT28[F.id]; const id = F.id, R = F.fr || {}, FI = (typeof FICHAS !== 'undefined' && FICHAS[id]) || {}, pre = FI.spr || id, fr = M.frames;
  const lista = (p) => Object.keys(fr).filter(k => k.startsWith(p) && /^\d+$/.test(k.slice(p.length))).sort((a, b) => +a.slice(p.length) - +b.slice(p.length));
  let anda = R.fr ? R.fr.filter(k => fr[k]) : lista(pre + '_m'); if (!anda.length && fr[pre + '_q']) anda = [pre + '_q'];
  const S = { anda, ataca: R.fr ? [] : lista(pre + '_a'), quieto: fr[pre + '_q'] ? pre + '_q' : anda[0], per: R.per || 0.13, flota: !!R.flota || (pre === 'pion' || pre === 'kaon' || pre === 'neutrino'), tinte: R.tinte || FI.tinte, proc: R.proc,
    piezas: R.piezas ? R.piezas.map(p => [p[0].filter(k => fr[k]), p[1], p[2]]).filter(p => p[0].length) : null };
  return (VIT28[id] = S); }
// Un cuadro del atlas con el pie en (x, y). El pie es su fila más baja con color (kpie de kit.js)
function vitCuadro(q, n, x, y, ex, ey, tinte) { const f = M.frames[n]; if (!f || !ATLAS_IMG) return; const pie = typeof kpie === 'function' ? kpie(n) : f.h; ex = ex || 1; ey = ey || 1;
  const src = tinte && typeof kcuadro === 'function' ? kcuadro(n, tinte) : null; q.save(); q.translate(Math.round(x), Math.round(y)); q.scale(ex, ey);
  if (src) q.drawImage(src, -Math.round(f.px), -pie); else q.drawImage(atlasImg(f), f.x, f.y, f.w, f.h, -Math.round(f.px), -pie, f.w, f.h); q.restore(); }
function vitPinta28(q, F, e, te, o) {
  const S = vitSpec28(F), u = o.u, t = o.t; if (S.proc === 'plasma') return vitPlasma(q, e, te, o);
  const piezas = S.piezas || [[S.anda, 0, 0]], per = e === 'pose' ? S.per * 1.7 : S.per, alto = S.flota ? 10 + Math.round(Math.sin(t * 3) * 1.5) : 0;
  let ex = 1, ey = 1, dx = 0, rot = 0, tinte = S.tinte || null, alfa = 1, onda = 0;
  const fr = (lst, k) => lst[((k % lst.length) + lst.length) % lst.length];
  let usa = (lst) => fr(lst, Math.floor(te / per));
  if (e === 'nace') { ex = ey = 0.3 + 0.7 * u; tinte = [1, 0.55, 0.85, 0.85 * (1 - u)]; }
  else if (e === 'avisa') { dx = Math.round(Math.sin(te * 60) * (0.5 + u)); const c = kitF(kitCargaCol(F).luz); tinte = [c[0], c[1], c[2], 0.25 + 0.3 * Math.abs(Math.sin(te * 14))]; usa = (lst) => lst === S.anda ? S.quieto : lst[0]; ey = 1 - 0.06 * u; ex = 1 + 0.04 * u; }
  else if (e === 'ataca') { if (S.ataca.length) usa = () => S.ataca[Math.min(S.ataca.length - 1, Math.floor(u * S.ataca.length))]; else { dx = Math.round(Math.sin(u * Math.PI) * 8); ex = 1 + 0.12 * Math.sin(u * Math.PI); ey = 2 - ex; } }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.6); ex = 1 + 0.16 * k; ey = 1 - 0.14 * k; dx = -Math.round(6 * Math.sin(Math.min(1, u * 2) * Math.PI / 2) * (1 - u)); tinte = [1, 0.97, 0.85, 0.75 * k]; usa = (lst) => lst === S.anda ? S.quieto : lst[0]; }
  else if (e === 'atraviesa') { onda = 1 - u; alfa = 0.8 + 0.2 * u; }
  else if (e === 'cortado') { rot = Math.sin(te * 16) * 0.16 * (1 - u * 0.6); tinte = [0.55, 0.6, 0.75, 0.35]; usa = (lst) => lst === S.anda ? S.quieto : lst[0]; ey = 0.94; }
  else if (e === 'transforma') { const k = Math.sin(u * Math.PI); tinte = [0.78, 0.6, 1, 0.75 * k]; ex = 1 + 0.1 * Math.sin(te * 20) * k; ey = 2 - ex; }
  else if (e === 'muere') { ey = Math.max(0.05, 1 - u * 1.2); ex = 1 + 0.5 * u; tinte = [1, 1, 1, Math.min(1, u * 2)]; alfa = u > 0.7 ? (1 - u) / 0.3 : 1; }
  else if (e === 'pose') { ey = 1 + 0.03 * Math.sin(te * 4); ex = 2 - ey; }
  q.save(); q.globalAlpha = alfa; if (rot) { q.translate(0, -12); q.rotate(rot); q.translate(0, 12); }
  for (const [lst, px, py] of piezas.slice().sort((a, b) => a[2] - b[2])) {
    const n = usa(lst); if (!onda) { vitCuadro(q, n, dx + px, py - alto, ex, ey, tinte); continue; }
    const f = M.frames[n]; if (!f) continue; const pie = kpie(n); for (let r = 0; r < f.h; r += 2) { const ox = Math.round(Math.sin(r * 0.45 - te * 22) * 2.2 * onda); q.drawImage(atlasImg(f), f.x, f.y + r, f.w, 2, Math.round(dx + px - f.px + ox), Math.round(py - alto - pie + r), f.w, 2); } }
  q.restore();
}
// La gota de plasma de hoy, que no tiene cuadro. Fluido rojo y naranja con quarks sueltos de todos los colores
function vitPlasma(q, e, te, o) { const u = o.u, s = e === 'nace' ? 0.3 + 0.7 * u : e === 'muere' ? 1 + 0.4 * u : 1, r = 20 * s, y = -22, t = o.t;
  q.save(); if (e === 'muere') q.globalAlpha = 1 - u; for (let i = 0; i < 9; i++) { const a = i * 0.7 + t * 0.8, rr = r * (0.82 + 0.12 * Math.sin(t * 3 + i * 1.7)); kitBola(q, Math.cos(a) * rr * 0.35, y + Math.sin(a) * rr * 0.3, rr * 0.75, i % 3 ? '#ff5a1a' : '#ff8a2a', { brillo: false }); }
  kitBola(q, 0, y, r * 0.62, '#ffb04a'); const C = BIBLIA.color, cs = [C.R, C.G, C.B, C.C, C.M, C.Y];
  for (let i = 0; i < 10; i++) { const a = i * 2.4 + t * (0.6 + (i % 3) * 0.4) * (i % 2 ? 1 : -1), rr = r * 0.7 * Math.sqrt(((i * 37) % 10) / 10 + 0.1); q.fillStyle = cs[i % 6]; q.fillRect(Math.round(Math.cos(a) * rr) - 1, Math.round(y + Math.sin(a) * rr * 0.8) - 1, 2, 2); }
  kitOjos(q, 0, y - 4, 10, 2, e, 1, t); q.restore(); }

// ===================== la escena de la vitrina =====================
// Bucle por defecto, sacado de la biblia. Nace, pose, avanza, avisa y ataca contra el muñeco, le llega la fuerza que le duele y la que no,
// lo cortan, la W lo transforma si puede, y muere en sus productos. Luego vuelve a nacer del destello.
function vitFuerzas(F) { const P = F.pruebas || {}, orden = ['doble', 'normal', 'poco'], fs = ['foton', 'gluon', 'w', 'z'];
  const duele = fs.filter(f => P[f] && orden.includes(P[f].efecto)).sort((a, b) => orden.indexOf(P[a].efecto) - orden.indexOf(P[b].efecto))[0] || null;
  const pasa = fs.find(f => P[f] && (P[f].efecto === 'atraviesa' || P[f].efecto === 'inmune')) || null, cambia = fs.find(f => P[f] && P[f].efecto === 'transforma') || null; return { duele, pasa, cambia }; }
const VIT_EST = { doble: 'recibe', normal: 'recibe', poco: 'recibe', atraviesa: 'atraviesa', inmune: 'atraviesa', transforma: 'transforma' };
function vitBucle(F) { const { duele, pasa, cambia } = vitFuerzas(F), P = F.pruebas || {}, s = [{ e: 'nace', fx: 'nace' }, { e: 'pose' }, { e: 'avanza' }, { e: 'avisa', fx: 'aviso' }, { e: 'ataca', fx: 'golpe' }];
  if (duele) s.push({ e: 'pose', fx: 'lanza', f: duele, d: 0.4 }, { e: 'recibe', fx: 'impacto', f: duele, rot: BIBLIA.rotulo[P[duele].efecto] });
  if (pasa) s.push({ e: 'pose', fx: 'lanza', f: pasa, d: 0.4 }, { e: 'atraviesa', fx: 'cruza', f: pasa, rot: BIBLIA.rotulo[P[pasa].efecto] });
  if (duele) s.push({ e: 'avisa', fx: 'aviso', d: 0.35 }, { e: 'avisa', fx: 'lanza', f: duele, d: 0.3 }, { e: 'cortado', fx: 'impacto', f: duele, rot: 'INTERRUPTED' });
  if (cambia) s.push({ e: 'pose', fx: 'lanza', f: cambia, d: 0.4 }, { e: 'transforma', fx: 'impacto', f: cambia, rot: 'TRANSFORMS' });
  s.push({ e: 'muere', fx: 'decay' }, { e: null, d: 0.5 }); return s; }
function vitAccion(F, que, R) { const P = F.pruebas || {};
  if (que === 'avanza') return [{ e: 'avanza' }];
  if (que === 'ataca') return [{ e: 'avisa', fx: 'aviso' }, { e: 'ataca', fx: 'golpe' }];
  if (que === 'decay') return [{ e: 'muere', fx: 'decay', D: R.D }, { e: null, d: 0.4 }, { e: 'nace', fx: 'nace' }];
  if (P[que]) { const ef = P[que].efecto; return [{ e: 'pose', fx: 'lanza', f: que, d: 0.4 }, { e: VIT_EST[ef] || 'recibe', fx: ef === 'atraviesa' || ef === 'inmune' ? 'cruza' : 'impacto', f: que, rot: BIBLIA.rotulo[ef] }]; }
  return [{ e: 'pose' }]; }
// Dónde está el ente en su bucle. Todo sale del reloj t, así la captura de una prueba se repite igual
function vitPaso(id, F, t) {
  let S = VIT.est[id]; if (!S) S = VIT.est[id] = { seq: vitBucle(F), i: 0, t0: t, ciclo: 0, bucle: true };
  if (S.pend) { const A = S.pend; S.pend = null; S.seq = A.seq; S.i = 0; S.t0 = t; S.bucle = false; }
  if (t < S.t0 || t - S.t0 > 60) { S.t0 = t; }
  const dur = (it) => it.d || (it.e && F.vitrina && F.vitrina.dur && F.vitrina.dur[it.e]) || BIBLIA.dur[it.e] || 0.5;
  for (let n = 0; n < 40 && t - S.t0 >= dur(S.seq[S.i]); n++) { S.t0 += dur(S.seq[S.i]); S.i++;
    if (S.i >= S.seq.length) { if (!S.bucle) { S.seq = vitBucle(F); S.i = 1; S.bucle = true; } else { S.i = 0; S.ciclo++; S.D = null; } } }
  const it = S.seq[S.i]; if (it.fx === 'decay' && !it.D && !S.D) S.D = decayAnim(id, { azar: vitAzar(id, S.ciclo) });
  return { it, te: t - S.t0, d: dur(it), D: it.D || S.D };
}
const vitAzar = (id, n) => { let h = 2166136261; for (const ch of id + ':' + n) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return ((h >>> 0) % 100000) / 100000; };
// Lo que llaman los botones de la ficha. Lanza la acción y devuelve la línea de resultado, en inglés
function vitrinaPrueba(id, que) {
  const F = enteDatos(id); if (!F) return { linea: '' }; const S = VIT.est[id] || (VIT.est[id] = { seq: vitBucle(F), i: 0, t0: 0, ciclo: 0, bucle: true }), R = {};
  if (que === 'decay') { R.D = decayAnim(id); S.pend = { seq: vitAccion(F, que, R) }; const D = R.D;
    return { linea: D.estable ? D.rot : D.rot + '. ' + kitPct(D.p) + ' of the time.', rotulo: D.estable ? 'STABLE' : 'DECAY', efecto: 'decay', fuerza: null, dur: (F.vitrina.dur.muere || 1.4) + 1, canal: D.canal, productos: D.productos.map(p => p.s) }; }
  S.pend = { seq: vitAccion(F, que, R) }; const P = (F.pruebas || {})[que];
  if (P) return { linea: P.linea, rotulo: BIBLIA.rotulo[P.efecto], efecto: P.efecto, fuerza: que, dur: 0.4 + (F.vitrina.dur[VIT_EST[P.efecto]] || 0.5) };
  return { linea: '', rotulo: '', efecto: que, fuerza: null, dur: que === 'ataca' ? (F.vitrina.dur.avisa + F.vitrina.dur.ataca) : F.vitrina.dur.avanza };
}
// Vuelve al bucle desde el principio. Para la ficha al cambiar de ente
function vitrinaReinicia(id) { if (id) delete VIT.est[id]; else VIT.est = {}; }
const kitPct = (p) => p >= 0.9995 ? '100%' : p >= 0.1 ? (p * 100).toFixed(1).replace(/\.0$/, '') + '%' : p >= 1e-6 ? (p * 100).toPrecision(2) + '%' : '1 in ' + Math.round(1 / p).toLocaleString('en');      /* 0.012% y no 1.2e-2% */

// La escala del cuerpo en la vitrina. 'llena' llena el hueco, 'clase' pone a todos a la misma escala para comparar tamaños
function vitMide(id) { if (VIT.med[id]) return VIT.med[id]; const R = kitCrudo(id, 'pose', 0.3, { t: 0.3 }), F = enteDatos(id), A = kitAltoClase(F.clase, F.A);
  const bb = R && R.bb || { x0: -A.ideal / 2, x1: A.ideal / 2, y0: -A.ideal, y1: 0 }; return (VIT.med[id] = { w: bb.x1 - bb.x0, h: bb.y1 - bb.y0, bb }); }
function vitEscala(e) { return e >= 2 ? Math.floor(e) : e >= 1 ? Math.floor(e * 2) / 2 : Math.max(0.25, e); }

// vitrinaPinta(id, ctx, x, y, w, h, t, modo). modo 'ficha', 'carta', 'detector' o 'sil'. o es opcional
// o.estado y o.te fuerzan un estado (para la hoja de calidad). o.escala fija la escala. o.muneco false quita el muñeco
// o.g es el rumbo de ocho en que se ve el ente (o.lr el lado de los que ladean). Sin o.g, el retrato de siempre
function vitrinaPinta(id, ctx, x, y, w, h, t, modo, o) {
  o = o || {}; modo = modo || 'ficha'; const F = enteDatos(id); if (!F || !ctx) return null;
  if (modo === 'detector') return vitDetector(F, ctx, x, y, w, h, t, o);
  const sil = modo === 'sil', carta = modo === 'carta' || sil, muneco = !carta && o.muneco !== false && w >= 200;
  let it, te, d, D; if (o.estado) { it = { e: o.estado, fx: o.fx || ({ nace: 'nace', avisa: 'aviso', ataca: 'golpe', muere: 'decay', recibe: 'impacto', cortado: 'impacto', transforma: 'impacto', atraviesa: 'cruza' })[o.estado], f: o.f, rot: o.rot }; te = o.te || 0; d = (F.vitrina.dur || {})[o.estado] || 1; if (it.fx === 'decay') D = o.D || decayAnim(id, { canal: o.canal === undefined ? 0 : o.canal });
    if (!it.f && (it.fx === 'impacto' || it.fx === 'cruza')) { const Q = vitFuerzas(F); it.f = o.estado === 'atraviesa' ? Q.pasa : o.estado === 'transforma' ? (Q.cambia || 'w') : Q.duele; } }
  else if (carta) { it = { e: 'pose' }; te = t; d = 1e9; } else ({ it, te, d, D } = vitPaso(id, F, t));
  const u = Math.max(0, Math.min(1, te / d)), md = vitMide(id), pieY = y + Math.round(h * (carta ? 0.84 : 0.8));
  let e = o.escala || vitEscala(Math.min((h * (carta ? 0.7 : 0.58)) / Math.max(20, md.h), (w * (muneco ? 0.5 : 0.86)) / Math.max(20, md.w))); if (o.escalaMax) e = Math.min(e, o.escalaMax);
  // dirección de arte. Se centra el cuerpo y no el pie. Un cuerpo con cola larga (El Mensajero) ya no se sale de su caja
  const exX = x + Math.round(w * (muneco ? 0.36 : 0.5)) - Math.round((md.bb ? (md.bb.x0 + md.bb.x1) / 2 : 0) * e);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  if (!carta && o.suelo !== false) vitSuelo(ctx, x, y, w, h, pieY, t);
  const flota = F.vuela || (F.viejo && vitSpec28(F).flota), CC = kitCargaCol(F), luzF = F.lepton ? BIBLIA.lepton[F.lepton] : CC.luz;
  // la sombra. Más pequeña y separada si vuela
  if (it.e && !(it.e === 'muere' && u > 0.7)) { ctx.fillStyle = sil ? 'rgba(2,4,14,0.4)' : 'rgba(2,4,14,0.55)'; ctx.beginPath(); ctx.ellipse(exX, pieY + 1, Math.max(5, md.w * e * (flota ? 0.26 : 0.36)), Math.max(2, e * (flota ? 2 : 3)), 0, 0, 6.2832); ctx.fill(); }
  // el halo de los diminutos y de los bosones
  if (it.e && !sil && (F.clase === 'diminuto' || F.familia === 'quarks' && F.papel === 'jefe') && it.e !== 'muere') kitHalo(ctx, exX, pieY - md.h * e * 0.55, md.h * e * 0.95, F.familia === 'quarks' ? BIBLIA.debil : luzF, 0.55);
  const lanzaX0 = x + Math.round(w * 0.82), cuerpoY = pieY - md.h * e * 0.5;
  const altoEnte = md.h * e, hueco = pieY - y - 8, eM = vitEscala(Math.min(hueco * 0.5, Math.max(altoEnte * 1.05, hueco * 0.3)) / 48);      /* el muñeco cabe entero y nunca pasa de media escena */
  if (muneco) vitMuneco(ctx, lanzaX0, pieY, eM, it, u, t);
  // el cuerpo
  let dx = 0; if (it.e === 'avanza') dx = Math.round(Math.sin(te * 1.2) * w * 0.05); if (it.e === 'ataca') dx = Math.round(Math.sin(u * Math.PI) * w * 0.06);
  if (it.e) { const C = kitCuerpo(id, it.e, te, { sil, filo: o.filo || BIBLIA.familias[F.familia] && BIBLIA.familias[F.familia].col, t, lienzo: modo, g: o.g, lr: o.lr }); if (C) { ctx.imageSmoothingEnabled = e < 1; ctx.drawImage(C.c, Math.round(exX + dx - C.ox * e), Math.round(pieY - C.oy * e), Math.round(C.c.width * e), Math.round(C.c.height * e)); ctx.imageSmoothingEnabled = true; } }
  // lo que pone el kit encima: el destello del choque, el aviso, la fuerza que llega, la muerte con nombre
  if (!sil) {
    if (it.fx === 'nace' && (F.vitrina || {}).destello !== false) vitDestello(ctx, exX, cuerpoY, md.h * e, u, CC.luz);      /* vitrina.destello false, el ente pinta su propio nacimiento */
    if (it.fx === 'aviso' && muneco) { const k = 0.5 + 0.5 * Math.sin(te * 18); ctx.strokeStyle = kitRGBA('#ff3a2a', 0.5 + 0.4 * k); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(lanzaX0, pieY, 14 + 6 * u, 5 + 2 * u, 0, 0, 6.2832); ctx.stroke(); }
    if (it.fx === 'golpe' && muneco && u > 0.45 && u < 0.85) vitDestello(ctx, lanzaX0, pieY - 22 * eM, 12 + 10 * eM, (u - 0.45) / 0.4, '#ffffff');
    if (it.fx === 'lanza' && it.f) vitFuerza(ctx, it.f, lanzaX0 - 16 * eM, pieY - 22 * eM, exX, cuerpoY, u, false, x);
    if (it.fx === 'cruza' && it.f) vitFuerza(ctx, it.f, lanzaX0 - 16 * eM, pieY - 22 * eM, exX, cuerpoY, 1, true, x, u);
    if (it.fx === 'impacto' && it.f && u < 0.5) vitDestello(ctx, exX, cuerpoY, md.h * e * 0.8, u * 2, BIBLIA.fuerza[it.f]);
    if (it.rot && !carta) vitRotulo(ctx, it.rot, exX, Math.max(y + 18, pieY - md.h * e - 22), it.f ? BIBLIA.fuerza[it.f] : '#ffffff', u);
    if (it.fx === 'decay' && D) D.pinta(ctx, exX, cuerpoY, Math.max(1, e), u, { x, y, w, h, carta });
  }
  ctx.restore();
  return { estado: it.e, te, u, escala: e, rot: it.rot || null, x: exX, pie: pieY };
}
// El suelo de la sala. Baldosas en perspectiva y la luz del foco sobre la peana
function vitSuelo(ctx, x, y, w, h, pieY, t) { ctx.fillStyle = '#070b22'; ctx.fillRect(x, pieY - 6, w, y + h - pieY + 6); const g = ctx.createLinearGradient(0, pieY - 6, 0, y + h); g.addColorStop(0, 'rgba(25,120,255,0.16)'); g.addColorStop(1, 'rgba(25,120,255,0)'); ctx.fillStyle = g; ctx.fillRect(x, pieY - 6, w, y + h - pieY + 6);
  ctx.strokeStyle = 'rgba(120,170,255,0.13)'; ctx.lineWidth = 1; for (let i = -8; i <= 8; i++) { const bx = x + w / 2 + i * w * 0.09; ctx.beginPath(); ctx.moveTo(x + w / 2 + i * w * 0.05, pieY - 6); ctx.lineTo(bx + i * w * 0.08, y + h); ctx.stroke(); }
  for (let k = 0; k < 4; k++) { const yy = pieY - 6 + Math.pow(k / 4, 1.6) * (y + h - pieY + 6) + 4; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  ctx.fillStyle = 'rgba(160,210,255,0.35)'; ctx.fillRect(x, pieY - 7, w, 1); }
// El muñeco del becario. El físico de la sala en gris, de pie en su peana, que se sacude cuando le pegan
function vitMuneco(ctx, x, pie, e, it, u, t) { const n = 'fisico_270_q', f = M.frames[n]; if (!f || typeof kcuadro !== 'function') return; const ee = Math.max(0.5, e);
  const tiembla = it.fx === 'golpe' && u > 0.45 ? Math.round(Math.sin(t * 50) * 2 * (1 - u)) : 0, img = kcuadro(n, [0.55, 0.62, 0.8, 0.55]);
  ctx.fillStyle = '#1a2250'; ctx.fillRect(Math.round(x - 10 * ee), Math.round(pie - 2 * ee), Math.round(20 * ee), Math.round(3 * ee));
  ctx.imageSmoothingEnabled = false; ctx.drawImage(img, Math.round(x + tiembla - f.px * ee), Math.round(pie - 2 * ee - kpie(n) * ee), f.w * ee, f.h * ee); ctx.imageSmoothingEnabled = true;
  ctx.fillStyle = 'rgba(255,58,42,0.8)'; ctx.beginPath(); ctx.arc(Math.round(x + tiembla), Math.round(pie - 2 * ee - kpie(n) * ee * 0.55), Math.max(2, ee * 1.6), 0, 6.2832); ctx.fill(); }
// El destello del choque, del color de su carga
function vitDestello(ctx, x, y, r, u, col) { const k = 1 - u; if (k <= 0) return; kitHalo(ctx, x, y, r * (0.6 + u), col, k); ctx.strokeStyle = kitRGBA('#ffffff', 0.8 * k); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * (0.2 + 0.9 * u), 0, 6.2832); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, r0 = r * (0.25 + 0.6 * u), r1 = r0 + r * 0.3 * k; ctx.strokeStyle = kitRGBA(col, 0.9 * k); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); } }
// El rótulo del resultado, con su placa oscura
function vitRotulo(ctx, s, x, y, col, u) { const al = u < 0.15 ? u / 0.15 : 1; ctx.save(); ctx.globalAlpha = al; ctx.font = '15px Goldman, sans-serif'; ctx.textAlign = 'center'; const w = ctx.measureText(s).width + 16;
  ctx.fillStyle = 'rgba(5,8,24,0.86)'; ctx.fillRect(Math.round(x - w / 2), Math.round(y - 2), Math.round(w), 22); ctx.fillStyle = col; ctx.fillText(s, Math.round(x), Math.round(y + 14)); ctx.restore(); }
// Texto del kit en cualquier ctx. Chakra para leer, Goldman para rótulos. Nunca baja de 13 px
function kitTx(ctx, s, x, y, px, col, al, fu) { ctx.font = Math.max(13, px) + 'px ' + (fu || 'ChakraB') + ', sans-serif'; ctx.textAlign = al || 'left'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(5,8,24,0.9)'; ctx.strokeText(s, x, y); ctx.fillStyle = col || '#e0fbff'; ctx.fillText(s, x, y); return ctx.measureText(s).width; }
// La fuerza que sale del muñeco hacia el ente. foton onda dorada, gluon muelle verde, w rayo violeta, z anillo que avanza.
// pasa la deja seguir de largo, ondulando, hasta el borde, porque atraviesa sin hacer daño
function vitFuerza(ctx, f, x0, y0, x1, y1, u, pasa, xBorde, u2) {
  const col = BIBLIA.fuerza[f] || '#ffffff', fin = pasa ? xBorde : x1, L = x0 - fin, hx = x0 - L * Math.min(1, pasa ? u2 * 1.4 : u), al = pasa ? Math.max(0, 1 - Math.max(0, u2 - 0.6) / 0.4) : 1;
  const yAt = (xx) => y0 + (y1 - y0) * Math.min(1, (x0 - xx) / Math.max(1, x0 - x1));
  ctx.save(); ctx.globalAlpha = al; ctx.lineCap = 'round';
  const traza = (fn, ancho, c) => { ctx.strokeStyle = c; ctx.lineWidth = ancho; ctx.beginPath(); for (let xx = x0; xx >= hx; xx -= 2) { const p = fn(xx); xx === x0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke(); };
  if (f === 'foton') { const fn = (xx) => [xx, yAt(xx) + Math.sin((x0 - xx) * 0.18 - u * 20) * 5]; traza(fn, 6, kitRGBA(col, 0.3)); traza(fn, 2.5, col); }
  else if (f === 'gluon') { const fn = (xx) => { const s = (x0 - xx) * 0.32; return [xx + Math.cos(s) * 4, yAt(xx) + Math.sin(s) * 6]; }; traza(fn, 5, kitRGBA(col, 0.3)); traza(fn, 2, col); }
  else if (f === 'w') { const fn = (xx) => [xx, yAt(xx) + (Math.floor((x0 - xx) / 7) % 2 ? 6 : -6)]; traza(fn, 7, kitRGBA(col, 0.35)); traza(fn, 3, col); }
  else { for (let k = 0; k < 3; k++) { const xx = hx + k * 14; if (xx > x0) continue; ctx.strokeStyle = kitRGBA(col, 0.9 - k * 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(xx, yAt(xx), 5, 11, 0, 0, 6.2832); ctx.stroke(); } }
  kitHalo(ctx, hx, yAt(hx), 16, col, 1); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx, yAt(hx), 3, 0, 6.2832); ctx.fill();
  if (pasa && u2 > 0.1 && u2 < 0.8) { ctx.strokeStyle = kitRGBA(col, 0.6 * (1 - u2)); ctx.lineWidth = 2; for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(x1, y1, 10 + 30 * u2 + k * 8, 6 + 18 * u2 + k * 5, 0, 0, 6.2832); ctx.stroke(); } }
  ctx.restore(); }

// ===================== la muerte con nombre y porcentaje =====================
// decayAnim(id, o) elige un canal según decay[].p (o.canal lo fija, o.azar da el número de 0 a 1) y devuelve cómo pintarlo.
// Cada producto sale con su nombre. Arriba va la reacción con su porcentaje real. Un estable lo dice y no se rompe.
// F.estableTxt, opcional, manda sobre la frase del estable (el neutrino no se para en ningún detector).
function decayAnim(id, o) {
  o = o || {}; const F = enteDatos(id); if (!F) return null; const L = F.decay || [];
  if (!L.length) { const an = F.aniquila || null, P = an ? an.map(kitProducto) : [];
    return { id, estable: true, canal: -1, p: 1, rot: an ? 'Stable. It only dies when it meets matter. ' + (F.simbolo || '') + ' → ' + P.map(q => q.s).join(' ') : F.estableTxt ? String(F.estableTxt) : F.vidaS === Infinity ? 'Stable. It does not decay. The detector marks where it stops.' : 'It does not decay. It ends as a whole system.', productos: P, pinta: (ctx, cx, cy, e, u, c) => decayPinta(ctx, cx, cy, e, u, c, P, an ? 'ANNIHILATION' : 'STABLE', null, F) }; }
  let i = o.canal; if (i === undefined) { const r = o.azar === undefined ? Math.random() : o.azar; let a = 0; i = L.length - 1; for (let k = 0; k < L.length; k++) { a += L[k].p; if (r < a) { i = k; break; } } }
  i = Math.max(0, Math.min(L.length - 1, i)); const C = L[i], P = (C.productos || []).map(kitProducto);
  return { id, estable: false, canal: i, p: C.p, rot: C.rot || (F.simbolo + ' → ' + P.map(q => q.s).join(' ')), productos: P, pinta: (ctx, cx, cy, e, u, c) => decayPinta(ctx, cx, cy, e, u, c, P, (C.rot || '') + '   ' + kitPct(C.p), C, F) };
}
function decayPinta(ctx, cx, cy, e, u, c, P, cab, C, F) {
  c = c || {}; const n = P.length, k = 1 - Math.pow(1 - Math.min(1, u * 1.25), 2), al = u > 0.88 ? (1 - u) / 0.12 : 1, s = Math.max(4, Math.min(9, 2.5 * e + 2));
  // Dos cuerpos salen espalda con espalda, como en reposo. La cabeza va al final de la traza curva.
  // El largo baja lo justo para que cada cabeza y su nombre quepan en la caja, y es el mismo para todos los productos
  const curvaDe = (q) => q.tipo === 'traza' || q.tipo === 'hadron' ? (q.q > 0 ? 1 : q.q < 0 ? -1 : 0) * 0.25 : 0;
  const angDe = (j) => n === 1 ? -1.3 : n === 2 ? (j ? 0 : Math.PI) : -Math.PI / 2 + (j + 0.5) * 2 * Math.PI / n + 0.35;
  let R = Math.min((c.w || 300) * 0.4, (c.h || 200) * 0.42);
  if (c.w && c.h) { ctx.save(); ctx.font = '15px Goldman, sans-serif'; const x0 = c.x + 4, x1 = c.x + c.w - 4, y0 = c.y + (cab && !c.carta ? 30 : 4), y1 = c.y + c.h - 4;
    P.forEach((q, j) => { const af = angDe(j) + curvaDe(q), ca = Math.cos(af), sa = Math.sin(af) * 0.75, lw = ctx.measureText(q.s).width, ox = ca * (s + 6), oy = Math.sin(af) * (s + 6) + 5;
      const lx0 = ca < -0.3 ? ox - lw : ca > 0.3 ? ox : ox - lw / 2, rx0 = Math.min(-s - 2, lx0), rx1 = Math.max(s + 2, lx0 + lw), ry0 = Math.min(-s - 2, oy - 13), ry1 = Math.max(s + 2, oy + 3);
      if (ca > 0.01) R = Math.min(R, (x1 - cx - rx1) / ca); else if (ca < -0.01) R = Math.min(R, (x0 - cx - rx0) / ca);
      if (sa > 0.01) R = Math.min(R, (y1 - cy - ry1) / sa); else if (sa < -0.01) R = Math.min(R, (y0 - cy - ry0) / sa); });
    ctx.restore(); R = Math.max(R, Math.min(18, (c.w || 300) * 0.1)); }
  ctx.save(); ctx.globalAlpha = al;
  if (u < 0.35) vitDestello(ctx, cx, cy, 40, u / 0.35, '#ffffff');
  P.forEach((q, j) => { const a = angDe(j), curva = curvaDe(q), af = a + curva, d = R * k, hx = cx + Math.cos(af) * d, hy = cy + Math.sin(af) * d * 0.75;
    const col = q.col || '#ffffff';
    // la traza desde el vértice. Las cargadas se curvan, la luz ondula, el neutrino es una flecha a trazos de energía que falta
    ctx.lineWidth = 2; ctx.strokeStyle = kitRGBA(col, 0.85); ctx.setLineDash(q.tipo === 'nu' ? [5, 4] : []); ctx.beginPath(); ctx.moveTo(cx, cy);
    for (let st = 1; st <= 12; st++) { const v = st / 12, aa = a + curva * v, dd = d * v; let px = cx + Math.cos(aa) * dd, py = cy + Math.sin(aa) * dd * 0.75; if (q.tipo === 'foton' && st < 12) { px += -Math.sin(a) * Math.sin(v * 18) * 3; py += Math.cos(a) * Math.sin(v * 18) * 3; } ctx.lineTo(px, py); } ctx.stroke(); ctx.setLineDash([]);
    if (q.tipo === 'nu') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(hx + Math.cos(af) * s, hy + Math.sin(af) * s); ctx.lineTo(hx + Math.cos(af + 2.5) * s, hy + Math.sin(af + 2.5) * s); ctx.lineTo(hx + Math.cos(af - 2.5) * s, hy + Math.sin(af - 2.5) * s); ctx.fill(); }
    else if (q.tipo === 'chorro') { for (let m = -2; m <= 2; m++) { const aa = af + m * 0.12; ctx.strokeStyle = kitRGBA(col, 0.7); ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(aa) * s * 2.2, hy + Math.sin(aa) * s * 2.2); ctx.stroke(); } kitHalo(ctx, hx, hy, s * 2, col, 0.9); }
    else if (q.tipo === 'foton') { kitHalo(ctx, hx, hy, s * 2.2, col, 1); ctx.fillStyle = '#fff6d0'; ctx.beginPath(); ctx.arc(hx, hy, s * 0.6, 0, 6.2832); ctx.fill(); }
    else if (q.tipo === 'nucleo') { for (let m = 0; m < 4; m++) { ctx.fillStyle = m % 2 ? BIBLIA.nucleon.n : BIBLIA.nucleon.p; ctx.beginPath(); ctx.arc(hx + (m % 2 ? s * 0.5 : -s * 0.5), hy + (m < 2 ? -s * 0.4 : s * 0.4), s * 0.6, 0, 6.2832); ctx.fill(); } }
    else { const cc = q.q ? (q.q > 0 ? BIBLIA.carga.pos : BIBLIA.carga.neg) : BIBLIA.carga.neu; ctx.fillStyle = cc.osc; ctx.beginPath(); ctx.arc(hx, hy, s + 1.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = cc.luz; ctx.beginPath(); ctx.arc(hx, hy, s + 0.5, 0, 6.2832); ctx.fill(); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(hx, hy, s - 1, 0, 6.2832); ctx.fill();
      if (q.qs) kitColoresQuarks(q.qs).forEach((Q, m, A) => { const b = m * 6.2832 / A.length; ctx.fillStyle = Q.col; ctx.fillRect(Math.round(hx + Math.cos(b) * s * 0.45) - 1, Math.round(hy + Math.sin(b) * s * 0.45) - 1, 3, 3); }); }
    if (k > 0.35) { const ca = Math.cos(af), lx = hx + ca * (s + 6), ly = hy + Math.sin(af) * (s + 6) + 5; kitTx(ctx, q.s, Math.round(lx), Math.round(ly), 15, q.tipo === 'nu' ? '#c8d0ec' : '#ffffff', ca < -0.3 ? 'right' : ca > 0.3 ? 'left' : 'center', 'Goldman'); } });
  if (cab && !c.carta) { const y = (c.y || cy - R) + 16; kitTx(ctx, cab, Math.round(c.x !== undefined ? c.x + c.w / 2 : cx), Math.round(y), 15, '#ffd23a', 'center', 'Goldman'); }
  ctx.restore();
}

// ===================== el modo DETECTOR =====================
// Un corte del detector, como los de ATLAS y CMS. Trazador, calorímetro electromagnético, calorímetro de hadrones, imán y cámaras de muones.
// Cada cosa deja su firma. Lo cargado traza curva, el electrón y la luz se paran en el electromagnético, los hadrones en el de hadrones,
// el muon lo cruza todo y el neutrino no deja nada, solo la flecha de la energía que falta. Un ente puede traer su propio vitrina.detector.
const DET_CAPAS = { tubo: 0.05, traz: [0.07, 0.36], ecal: [0.39, 0.52], hcal: [0.55, 0.75], iman: 0.78, mu: [0.82, 0.98] };
function vitDetector(F, ctx, x, y, w, h, t, o) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.fillStyle = '#03050f'; ctx.fillRect(x, y, w, h);
  // la escena se reparte. Ancha, el detector a la izquierda y la frase a la derecha. Alta, la frase debajo. Nunca se pisan
  const ancha = w > h * 1.55, tw = ancha ? Math.max(120, Math.round(w * 0.42)) : w - 24, zona = ancha ? { x: x, y: y + 26, w: w - tw - 16, h: h - 30 } : { x: x, y: y + 26, w: w, h: h - 26 - 3 * 16 - 10 };
  const cx = zona.x + zona.w / 2, cy = zona.y + zona.h / 2, R = Math.max(20, Math.min(zona.w, zona.h) / 2 - 4), C = DET_CAPAS;
  const anillo = (r0, r1, col, n) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, R * r1, 0, 6.2832); ctx.arc(cx, cy, R * r0, 0, 6.2832, true); ctx.fill(); if (n) { ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1; for (let i = 0; i < n; i++) { const a = i * 6.2832 / n; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * R * r0, cy + Math.sin(a) * R * r0); ctx.lineTo(cx + Math.cos(a) * R * r1, cy + Math.sin(a) * R * r1); ctx.stroke(); } } };
  for (let i = 0; i < 4; i++) { const r = C.traz[0] + (C.traz[1] - C.traz[0]) * (i + 0.5) / 4; ctx.strokeStyle = 'rgba(120,160,255,0.22)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(cx, cy, R * r, 0, 6.2832); ctx.stroke(); }
  anillo(C.ecal[0], C.ecal[1], 'rgba(60,170,110,0.22)', 48); anillo(C.hcal[0], C.hcal[1], 'rgba(210,120,50,0.18)', 32);
  ctx.strokeStyle = 'rgba(220,230,255,0.4)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R * C.iman, 0, 6.2832); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; ctx.strokeStyle = 'rgba(255,90,90,0.28)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, R * (C.mu[0] + 0.05), a + 0.06, a + 0.46); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R * (C.mu[1] - 0.04), a + 0.06, a + 0.46); ctx.stroke(); }
  ctx.fillStyle = '#0b1440'; ctx.beginPath(); ctx.arc(cx, cy, R * C.tubo, 0, 6.2832); ctx.fill();
  const ciclo = 3.2, u = ((t % ciclo) / ciclo) * 1.35, V = F.vitrina || {};
  let txt = '';
  if (typeof V.detector === 'function') txt = V.detector(ctx, cx, cy, R, u, t, DET_CAPAS) || '';
  else {
    // ¿llega a las capas o se rompe antes? Con cτ de más de unos centímetros llega. Si no, se ve su vértice y sus hijos
    const ctau = F.vidaS === Infinity ? Infinity : (F.vidaS || 0) * 3e10, sist = F.familia === 'detector' || F.familia === 'cosmos';
    if (sist && !(F.decay && F.decay.length)) { for (let i = 0; i < 14; i++) { const a = vitAzar(F.id, i) * 6.2832; detFirma(ctx, cx, cy + (vitAzar(F.id, i + 50) - 0.5) * R * 0.08, R, a, { tipo: i % 3 ? 'hadron' : 'traza', q: i % 2 ? 1 : -1, col: '#ffb070' }, u, 1); } txt = 'Many tracks at once. A system, not one particle.'; }
    else if (ctau > 50 || !(F.decay && F.decay.length)) { const qn = kitCargaNum(F), lep = F.familia === 'leptones' || !!F.lepton;      // la antimateria es de su familia y no de los leptones. El antimuon y el positrón miran F.lepton
      const q = { tipo: lep ? (qn ? (F.lepton === 'mu' ? 'muon' : F.lepton === 'e' ? 'electron' : 'traza') : 'nu') : F.A >= 2 ? 'nucleo' : qn ? 'hadron' : 'neutro', q: qn, col: kitCargaCol(F).luz };
      detFirma(ctx, cx, cy, R, -0.6, q, u, F.masaMeV || 1000); txt = DET_TXT[q.tipo + (qn > 0 && lep ? '+' : '')] || DET_TXT[q.tipo] || ''; }
    else { const D = decayAnim(F.id, { canal: 0 }), lejos = Math.min(0.3, Math.max(0, Math.log10(Math.max(1e-6, ctau) / 1e-4) / 4 * 0.3)), vx = cx + Math.cos(-0.6) * R * lejos, vy = cy + Math.sin(-0.6) * R * lejos;
      if (lejos > 0.01) { ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(200,210,255,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(vx, vy); ctx.stroke(); ctx.setLineDash([]); }
      ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.arc(vx, vy, 3, 0, 6.2832); ctx.fill();
      D.productos.forEach((q, j) => { const a = -0.6 + (j - (D.productos.length - 1) / 2) * 1.1 + (j % 2 ? 0.25 : 0); const qq = Object.assign({}, q); if (q.k === 'mu' || q.k === 'mu+') qq.tipo = 'muon'; if (q.k === 'e' || q.k === 'e+') qq.tipo = 'electron'; detFirma(ctx, vx, vy, R, a, qq, u, 500, cx, cy); });
      txt = (lejos > 0.01 ? 'Displaced vertex. ' : 'It decays at once. ') + D.rot + '.'; }
  }
  ctx.font = '14px Goldman, sans-serif'; const tit = ctx.measureText('DETECTOR VIEW').width <= tw ? 'DETECTOR VIEW' : ctx.measureText('TRACKS').width <= tw ? 'TRACKS' : '';
  if (ancha) kitTx(ctx, tit, x + w - tw - 8, y + Math.max(26, Math.round(h * 0.22)), 14, '#e0fbff', 'left', 'Goldman'); else kitTx(ctx, tit, x + w - 10, y + 20, 14, '#e0fbff', 'right', 'Goldman');      /* arriba a la izquierda la ficha pone sus sellos */
  if (txt) { let px = 14, ls = vitLineas(ctx, txt, tw, px); const max = ancha ? Math.max(2, Math.floor((h - 40) / 17)) : 3; while (ls.length > max && px > 13) ls = vitLineas(ctx, txt, tw, --px);
    if (ls.length > max) { ls = ls.slice(0, max); let l = ls[max - 1]; while (l && ctx.measureText(l + '…').width > tw) l = l.split(' ').slice(0, -1).join(' '); ls[max - 1] = l + '…'; }      // si aun así no cabe, corta por palabra entera
    const y0 = ancha ? Math.round(y + h / 2 - ls.length * 8.5 + 12) : Math.round(y + h - 10 - (ls.length - 1) * 16), x0 = ancha ? x + w - tw - 8 : x + 12;
    ls.forEach((l, i) => kitTx(ctx, l, x0, y0 + i * (ancha ? 17 : 16), px, '#c8d0ec', 'left')); }
  ctx.restore(); return { txt };
}
const DET_TXT = { electron: 'A curved track that stops in the electromagnetic calorimeter. An electron.', 'electron+': 'The same track as an electron, but it bends the other way in the magnet. A positron.',
  'muon+': 'A track that crosses everything, bending the other way from a muon. An antimuon.', traza: 'A curved track. Charge bends it in the magnet.', muon: 'A track that crosses everything and reaches the muon chambers.',
  nu: 'Nothing. Only missing energy, the dashed arrow.', hadron: 'A track that stops in the hadron calorimeter.', neutro: 'No track. Only a deposit in the hadron calorimeter.', nucleo: 'A thick, short track. Heavy charge loses energy fast.' };
function vitLineas(ctx, s, w, px) { ctx.font = Math.max(13, px) + 'px ChakraB, sans-serif'; const out = []; let l = ''; for (const p of String(s).split(' ')) { const q = l ? l + ' ' + p : p; if (ctx.measureText(q).width > w && l) { out.push(l); l = p; } else l = q; } if (l) out.push(l); return out; }
// La firma de una partícula desde (x0, y0) en la dirección a. u crece con el tiempo. masa endurece la curva
function detFirma(ctx, x0, y0, R, a, q, u, masa, cx, cy) {
  cx = cx === undefined ? x0 : cx; cy = cy === undefined ? y0 : cy; const C = DET_CAPAS; let tipo = q.tipo === 'traza' && q.k && /^e/.test(q.k) ? 'electron' : q.tipo;
  if (tipo === 'hadron' && !q.q) tipo = q.k === 'pi0' ? 'foton' : 'neutro';      // lo neutro no deja traza. El π⁰ son dos fotones al instante y se para en el electromagnético
  const hasta = tipo === 'muon' ? C.mu[1] : tipo === 'electron' || tipo === 'foton' ? C.ecal[0] + 0.06 : tipo === 'hadron' || tipo === 'neutro' || tipo === 'chorro' ? C.hcal[0] + 0.1 : tipo === 'nucleo' ? 0.2 : tipo === 'boson' ? 0.04 : C.mu[1] + 0.2;
  const L = hasta * R * Math.min(1, u), curva = (q.q > 0 ? 1 : q.q < 0 ? -1 : 0) * (tipo === 'nucleo' ? 0.1 : 0.5) / Math.max(0.3, Math.log10(Math.max(2, masa || 2)));
  const pt = (d) => { const v = d / Math.max(1, hasta * R), aa = a + curva * v * v; return [x0 + Math.cos(aa) * d, y0 + Math.sin(aa) * d]; };
  if (tipo === 'chorro') { for (let i = 0; i < 5; i++) detFirma(ctx, x0, y0, R, a + (i - 2) * 0.07, { tipo: i === 2 ? 'neutro' : 'hadron', q: i % 2 ? 1 : -1, col: q.col, s: i === 2 ? q.s : null }, u, 300, cx, cy); return; }
  ctx.lineCap = 'round';
  if (tipo === 'nu') { ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(200,210,240,0.7)'; ctx.lineWidth = 2; const e = pt(Math.min(L, R * 0.95)); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(e[0], e[1]); ctx.stroke(); ctx.setLineDash([]); return; }
  if (tipo === 'foton' || tipo === 'neutro') { ctx.setLineDash([2, 5]); ctx.strokeStyle = 'rgba(255,230,160,0.35)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x0, y0); const e = pt(L); ctx.lineTo(e[0], e[1]); ctx.stroke(); ctx.setLineDash([]); }
  else { ctx.strokeStyle = q.col || '#ffd23a'; ctx.lineWidth = tipo === 'nucleo' ? 4 : 2; ctx.beginPath(); ctx.moveTo(x0, y0); for (let d = 0; d <= L; d += 4) { const p = pt(d); ctx.lineTo(p[0], p[1]); } ctx.stroke(); }
  if (u >= 1) { const p = pt(hasta * R), dep = (r0, r1, col) => { const aa = Math.atan2(p[1] - cy, p[0] - cx); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, R * (r0 + r1) / 2, aa - 0.07, aa + 0.07); ctx.stroke(); };
    if (tipo === 'electron' || tipo === 'foton') dep(C.ecal[0], C.ecal[1], 'rgba(255,220,80,0.95)');
    if (tipo === 'hadron' || tipo === 'neutro' || tipo === 'chorro') dep(C.hcal[0], C.hcal[1], 'rgba(80,170,255,0.95)');
    if (tipo === 'muon') { const aa = Math.atan2(p[1] - cy, p[0] - cx); ctx.fillStyle = '#ff5a5a'; for (const r of [C.mu[0] + 0.05, C.mu[1] - 0.04]) ctx.fillRect(cx + Math.cos(aa) * R * r - 3, cy + Math.sin(aa) * R * r - 3, 6, 6); } }
  if (u > 0.8 && q.s) { const p = pt(Math.min(L, R * 0.62)); kitTx(ctx, q.s, Math.round(p[0] + 6), Math.round(p[1] - 6), 14, '#ffffff', 'left', 'Goldman'); }
}

// ===================== las reglas pintadas =====================
// pintaRegla(ctx, 'masa' o 'vida', x, y, w, idSel, ids). Las marcas de las unidades, los entes vistos en gris y el elegido con su chapa
function pintaRegla(ctx, tipo, x, y, w, idSel, ids) {
  const val = (F) => tipo === 'masa' ? reglaMasa(F.masaMeV) : reglaVida(F.vidaS); ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x, y, w, 4); ctx.fillStyle = tipo === 'masa' ? '#ff9a1f' : '#19b4ff'; ctx.fillRect(x, y, Math.round(w * 0.002) + 2, 4);
  for (const [p, s] of REGLA_MARCAS[tipo]) { if (p === null) continue; const px = Math.round(x + p * w); ctx.fillStyle = 'rgba(224,251,255,0.5)'; ctx.fillRect(px, y - 3, 1, 10); kitTx(ctx, s, px, y + 22, 13, '#9aa6d6', 'center'); }
  for (const k of ids || []) { const F = enteDatos(k); if (!F || k === idSel) continue; const p = val(F); if (p === null) continue; ctx.fillStyle = kitCargaCol(F).luz; ctx.globalAlpha = 0.6; ctx.fillRect(Math.round(x + p * w) - 2, y - 2, 4, 8); ctx.globalAlpha = 1; }
  const F = idSel && enteDatos(idSel); if (F) { const p = val(F); if (p !== null) { const px = Math.round(x + p * w), s = F.simbolo || '', c = kitCargaCol(F);
    ctx.font = '13px Goldman, sans-serif'; const cw = ctx.measureText(s).width + 10; ctx.fillStyle = c.osc; ctx.fillRect(Math.round(px - cw / 2), y - 26, Math.round(cw), 20); ctx.fillStyle = c.luz; ctx.fillRect(Math.round(px - cw / 2), y - 8, Math.round(cw), 2);
    kitTx(ctx, s, px, y - 11, 13, '#ffffff', 'center', 'Goldman'); ctx.fillStyle = '#ffffff'; ctx.fillRect(px - 1, y - 6, 3, 14);
    if (F.fueraRegla) kitTx(ctx, '→ off the scale', Math.min(x + w, px + 8), y - 30, 13, '#ffd23a', 'right'); }
    else kitTx(ctx, tipo === 'masa' ? 'no single mass' : 'no single lifetime', x + w / 2, y - 10, 13, '#9aa6d6', 'center'); }
  ctx.restore(); }

// ===================== la chapa del símbolo =====================
// pintaChapa(ctx, id, x, y, px). La chapa con el símbolo, el fondo del color oscuro de su carga, filo de su luz y marca rosa si es antimateria
function pintaChapa(ctx, id, x, y, px, al) { const F = enteDatos(id); if (!F) return 0; px = Math.max(13, px || 16); const c = kitCargaCol(F), s = F.simbolo || '?'; ctx.save(); ctx.font = px + 'px Goldman, sans-serif'; const w = Math.round(ctx.measureText(s).width + px * 0.9), h = Math.round(px * 1.5), x0 = Math.round(al === 'center' ? x - w / 2 : al === 'right' ? x - w : x);
  ctx.fillStyle = '#00124e'; ctx.fillRect(x0 - 2, y - 2, w + 4, h + 4); ctx.fillStyle = c.osc; ctx.fillRect(x0, y, w, h); ctx.fillStyle = c.luz; ctx.fillRect(x0, y, w, 2); ctx.fillRect(x0, y + h - 2, w, 2); if (kitDoble(F)) { ctx.fillRect(x0, y + 4, w, 1); ctx.fillRect(x0, y + h - 5, w, 1); }
  if (F.anti) { ctx.fillStyle = BIBLIA.aniq; ctx.fillRect(x0 + w - 5, y + 3, 3, 3); }
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff'; ctx.fillText(s, x0 + w / 2, y + Math.round(h * 0.72)); ctx.restore(); return w; }
// Las fichas de los quarks, en fila. pintaQuarks(ctx, id, x, y, r). Devuelve el ancho
function pintaQuarks(ctx, id, x, y, r) { const F = enteDatos(id); if (!F) return 0; const Q = kitColoresQuarks(F.quarks); r = r || 9; ctx.save();
  Q.forEach((q, i) => { const cx = x + r + i * (r * 2 + 6); if (q.sabor) { ctx.fillStyle = q.sabor; ctx.beginPath(); ctx.arc(cx, y, r + 3, 0, 6.2832); ctx.fill(); } ctx.fillStyle = '#05081c'; ctx.beginPath(); ctx.arc(cx, y, r + 1, 0, 6.2832); ctx.fill(); ctx.fillStyle = q.col; ctx.beginPath(); ctx.arc(cx, y, r, 0, 6.2832); ctx.fill();
    ctx.font = Math.max(13, Math.round(r * 1.3)) + 'px Goldman, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#05081c'; ctx.fillText(q.f, cx, y + Math.round(r * 0.45)); if (q.anti) { ctx.fillStyle = '#05081c'; ctx.fillRect(cx - 4, y - 7, 8, 2); } });
  ctx.restore(); return Q.length * (r * 2 + 6); }
const KIT_PIEZAS = { bola: kitBola, nucleo: kitNucleo, nucleos: kitNucleos, cuerda: kitCuerda, ojos: kitOjos, tonos: kitTonos, invierte: kitInvierte, mezcla: kitMezcla, colores: kitColoresQuarks, BIBLIA };
