// El chorro de quark.
// Souto lo llama The Comet. Un quark nunca sale solo. El choque lanza un quark y un antiquark espalda con espalda, atados por una cuerda verde de gluon.
// La cuerda se estira, se rompe en un par nuevo sacado del vacío y cada trozo se cierra en un hadrón que queda atrás, en un cono.
// Las roturas siguen la cuerda de Lund de verdad. Cada hadrón es el quark que viene más el antiquark del par nuevo, así la carga cuadra exacta
// entre los dos chorros de la pareja. El primer trozo se rompe en el centro, entre los dos. Los hadrones lentos salen primero y el más rápido,
// el que aún lleva el quark del choque, es el último. Por eso el núcleo acaba siendo el último hadrón, que es lo que pide el diseño.
// En la sala corre recto, frena, avisa con su carril y embiste. El Gluon en el núcleo lo frena, le corta la cuerda y le quita un hadrón.
// La W cambia el sabor de su quark (u en d, s en u) y su carga cambia de signo. El momento épico son tres chorros en estrella, quark, antiquark
// y gluon, como los de PETRA en 1979. El gluon sale con dos cuerdas y solo lo toca el Gluon.
// Tres partes. El dibujo (qjPinta, que usan la ficha y el horneado de las cinco vistas), la ficha ente2 y el monstruo de la sala (tipo quarkjet).
// El tipo no se llama chorro, que es un arma (INSTRUMENTOS.chorro), ni par_chorro, que es la clave del hueco de niveles.js.
'use strict';

// ===================== cifras =====================
const QJ = {
  hp: 70, hpG: 95, r: 0.72, alto: 30, z: 0.75,
  dano: 20, danoTraza: 8, danoKaon: 10,      // de 18 a 20
  vSale: 12, dSale: 9.5, vCorre: 15.5, Lcorre: 11, tApunta: 0.55, tApuntaE: 1.15, tAvisa: 0.85, tFrena: [1.3, 1.9], tCorta: 0.7, tAgota: 0.75, tW: 0.55,
  Lb: 4.8, Lcentro: 3.4, Lmax: 5.6,      // largo de cuerda al que se rompe, el del primer corte entre los dos y el que ya no da más
  ritmo: 0.9, aLaVez: 2,                 // de 1,1 a 0,9. Ritmo común de embestidas de todos los chorros de la sala
  vivosJet: 2, vivosTodos: 4,            // piones vivos que deja cada chorro y todos a la vez
  pS: 0.075,                             // sale un par s s̄ en cada rotura. Da un kaón por cada siete hadrones, como en LEP
  gloG: 1.15, golpeG: 0.55,
  AVISO: [1, 0.84, 0.45], VERDE: [0.5, 0.89, 0.6], VIO: [0.6, 0.36, 1], BLANCOV: [0.9, 1, 0.92],
};
// Los quarks de color de la biblia y el giro de tono que lleva el núcleo rojo horneado hasta cada uno (pinta.js, uHue)
const QJ_COL = ['R', 'G', 'B'], QJ_ANTI = { R: 'C', G: 'M', B: 'Y' }, QJ_GIRO = { R: 0, G: 133, B: 224, C: 185, M: 307, Y: 54 };
const QJ_CARGA = { u: 2 / 3, d: -1 / 3, s: -1 / 3 };
const QJ_LETRA = { u: 'u', d: 'd', s: 's' }, QJ_LETRA_A = { u: 'ū', d: 'd̄', s: 's̄' };
// Los hadrones que sabe hacer la cuerda. s es el símbolo, k la clave de PROD del kit, tipo lo que hace en la sala
const QJ_H = {
  'pi+': { s: 'π⁺', k: 'pi+', tipo: 'pion' }, 'pi-': { s: 'π⁻', k: 'pi-', tipo: 'pion' }, pi0: { s: 'π⁰', k: 'pi0', tipo: 'luz' },
  'K+': { s: 'K⁺', k: 'K+', tipo: 'kaon' }, 'K-': { s: 'K⁻', k: 'K-', tipo: 'kaon' }, K0: { s: 'K⁰', k: 'K0', tipo: 'neutro' }, K0bar: { s: 'K̄⁰', k: 'K0', tipo: 'neutro' }, phi: { s: 'φ', k: 'K+', tipo: 'luz' },
};
// Cuántos hadrones de cada clase salen de un chorro de verdad. Multiplicidades medias en las desintegraciones hadrónicas del Z, PDG.
// π± 17.03, π⁰ 9.76, K± 2.24, K⁰ 2.039 por suceso. La ficha enseña la parte de cada uno
const QJ_MULT = { 'pi+': 17.03, pi0: 9.76, 'K+': 2.24, K0: 2.039 }, QJ_MULT_T = 17.03 + 9.76 + 2.24 + 2.039;
const QJ_DECAY = [
  { p: 17.03 / QJ_MULT_T, productos: ['pi+'], rot: 'q → π⁺, the last hadron', canal: 'pi' },
  { p: 9.76 / QJ_MULT_T, productos: ['pi0'], rot: 'q → π⁰, the last hadron', canal: 'pi0' },
  { p: 2.24 / QJ_MULT_T, productos: ['K+'], rot: 'q → K⁺, the last hadron', canal: 'K' },
  { p: 2.039 / QJ_MULT_T, productos: ['K0'], rot: 'q → K⁰, the last hadron', canal: 'K0' },
];
const qjCl = (v, a, b) => Math.max(a, Math.min(b, v));
const qjSuave = (u) => { u = qjCl(u, 0, 1); return u * u * (3 - 2 * u); };
const qjMez = (a, b, k) => kitMezcla(a, b, qjCl(k, 0, 1));
const qjH = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };      // ruido fijo, la misma t da la misma imagen

// ===================== la cuerda de Lund =====================
// Un extremo es { f, a }, sabor y si es antiquark. La carga de un quark es la de su sabor y la del antiquark la contraria
const qjQ = (k) => (k.a ? -1 : 1) * QJ_CARGA[k.f];
const qjPop = () => { const r = azar(); return r < (1 - QJ.pS) / 2 ? 'u' : r < 1 - QJ.pS ? 'd' : 's'; };
// El hadrón de un quark y un antiquark. q es la carga entera y qs los dos extremos
function qjHadron(k1, k2) {
  const q = k1.a ? k2 : k1, aq = k1.a ? k1 : k2, X = q.f, Y = aq.f;
  const n = X === Y ? (X === 's' ? 'phi' : 'pi0') : X === 's' ? (Y === 'u' ? 'K-' : 'K0bar') : Y === 's' ? (X === 'u' ? 'K+' : 'K0') : X === 'u' ? 'pi+' : 'pi-';
  return { n, q: Math.round(qjQ(q) + qjQ(aq)), qs: [q, aq] };
}
// La cadena de un extremo de la cuerda. El hadrón 0 lleva el quark del choque y el último queda junto al centro.
// resto es el quark que sobra, que se cierra en el centro con el resto del otro extremo
function qjCadena(lead, n) { let cur = lead; const hs = []; for (let k = 0; k < n; k++) { const f = qjPop(), nuevo = { f, a: !lead.a }; hs.push(Object.assign(qjHadron(cur, nuevo), { par: nuevo })); cur = { f, a: lead.a }; } return { hs, resto: cur }; }
const qjTxtQ = (k) => (k.a ? QJ_LETRA_A : QJ_LETRA)[k.f];

// ===================== el dibujo =====================
// En texeles, con el pie en (0, 0). Sin o.vista es la ficha, el sistema entero de lado, el núcleo, la cuerda y el cono de hadrones.
// Con o.vista (0, 45, 90, 135 o 180) es solo la cabeza, el núcleo de color con su coma, para hornear las cinco vistas de la sala.
// La cuerda y los hadrones de la sala se pintan por código en el mundo, así salen bien en cualquier rumbo (ver el documento, Vistas de un cono).
const QJ_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
// La cámara de la cabeza. a es lo lateral, d hacia donde corre y h la altura. Lo que se aleja sube en la pantalla (0.5 del suelo)
function qjVista(V) { const th = (QJ_TH[V] !== undefined ? QJ_TH[V] : 180 - V) * Math.PI / 180, co = Math.cos(th), si = Math.sin(th);
  return { V, co, si, p: (a, d, h) => { const X = a * co + d * si, Yg = a * si - d * co; return [X, -h - 0.5 * Yg, -Yg]; } }; }
// Los parámetros de cada estado. u va de 0 a 1 dentro del estado y te es el tiempo en él
function qjParams(e, te, u, o) {
  const X = Object.assign({}, o || {}, (o && o.extra) || {}), t = (o && o.t !== undefined) ? o.t : te;      // el kit mete extra dentro de o y el horneado lo deja en o.extra
  const P = { t, fl: te / 0.42, coma: 1, ancho: 1, pulso: 0, tens: 0.45, bow: 0, ox: 0, oy: 0, rot: 0, sx: 1, sy: 1, flash: 0, w: 0, wq: 0, ripple: 0, esc: 1, apaga: 0, gluon: !!X.gluon,
    run: 0, rompe: -1, avanza: 1, tumba: 0, fin: 0, nace: 1 };
  if (e === 'nace') { P.nace = qjSuave(u); P.esc = 0.4 + 0.6 * P.nace; P.coma = 0.3 + 0.9 * P.nace; P.flash = 1 - u; P.run = 1; }
  else if (e === 'avanza') { P.run = 0.6; P.coma = 1.05 + 0.08 * Math.sin(te * 9); }
  else if (e === 'avisa') { const v = qjSuave(u / 0.7); P.tens = 0.45 + 0.55 * v; P.coma = 1 - 0.45 * v; P.ancho = 1 - 0.35 * v; P.pulso = v * (0.5 + 0.5 * Math.abs(Math.sin(te * 22))); P.ox = -Math.round(2 * v); P.oy = Math.round(Math.sin(te * 40) * v); P.avanza = 0.2; }
  else if (e === 'ataca') { const v = u < 0.25 ? qjSuave(u / 0.25) : 1 - qjSuave((u - 0.7) / 0.3) * 0.6; P.run = 1; P.coma = 1.2 + 0.7 * v; P.ancho = 0.75; P.sx = 1 + 0.12 * v; P.sy = 1 - 0.1 * v; P.bow = v; P.ox = Math.round(10 * Math.sin(Math.min(1, u * 1.6) * Math.PI)); P.tens = 0.9; P.avanza = 2.2; }
  else if (e === 'recibe') { const kk = Math.max(0, 1 - u * 1.7); P.flash = kk; P.ox = -Math.round(4 * kk); P.sx = 1 + 0.12 * kk; P.sy = 1 - 0.1 * kk; P.coma = 0.7 + 0.3 * u; P.avanza = 0.3; }
  else if (e === 'atraviesa') { P.ripple = 2.4 * (1 - u); P.run = 0.4; }
  else if (e === 'cortado') { const kk = 1 - u * 0.5; P.rot = Math.sin(te * 11) * 0.35 * kk; P.ox = Math.round(Math.sin(te * 7) * 2); P.oy = Math.round(Math.abs(Math.sin(te * 9)) * 2); P.coma = 0.45 + 0.2 * Math.sin(te * 17); P.ancho = 1.4; P.tumba = kk; P.apaga = 0.35; P.avanza = 0; P.rompe = 0; }
  else if (e === 'transforma') { const v = qjSuave(u); P.w = Math.sin(v * Math.PI); P.wq = v; P.pulso = 0.6 * Math.abs(Math.sin(te * 18)); P.coma = 0.85; P.avanza = 0.2; }
  else if (e === 'muere') { const v = qjSuave(Math.min(1, u * 1.15)); P.fin = v; P.esc = 1 - 0.55 * v; P.coma = Math.max(0, 1 - v * 1.4); P.avanza = 0; P.apaga = 0.2 * v; }
  else if (e === 'pose') { P.coma = 1 + 0.1 * Math.sin(te * 5.3); P.pulso = 0.15 + 0.15 * Math.sin(te * 3.1); P.oy = Math.round(Math.sin(te * 2.2) * 1.2); P.avanza = 0.35; }
  for (const k of ['coma', 'ancho', 'pulso', 'tens', 'bow', 'run', 'fl']) if (X[k] !== undefined) P[k] = X[k];
  return P;
}
// La cabeza. Un núcleo de color con su centro blanco y una coma de campo de color que se arrastra detrás en tres lenguas.
// Todo se ordena por profundidad, así de frente la coma sube por detrás y de espaldas cae por delante del núcleo.
function qjCabeza(c, P, Vw, cx, cy, col, col2) {
  const gl = P.gluon, T = kitTonos(col), R = (gl ? 8.5 : 9) * P.esc, H = 15, Lc = 26 * P.coma, Tg = col2 ? kitTonos(col2) : null, ap = P.apaga;
  const pts = [];      // [x, y, z, r, color]
  const p = (a, d, h) => { const q = Vw.p(a, d, h); return [cx + q[0], cy + q[1], q[2]]; };
  // la coma. Una lengua central y dos que se abren y se enroscan. Cada bola más pequeña y más oscura hacia la cola
  const nL = gl ? 4 : 3;
  for (let j = 0; j < nL; j++) { const sg = gl ? [-1.3, -0.45, 0.45, 1.3][j] : [-1, 0, 1][j], n = 9;
    for (let i = 0; i < n; i++) { const s = (i + 1) / n, fl = P.fl + j * 0.37 + i * 0.11, wig = Math.sin(fl * 6.2832 + i * 0.9) * (0.8 + 1.8 * s);
      const a = sg * (1.6 + 3.2 * s) * P.ancho + wig * (sg === 0 ? 1 : 0.6), d = -(R * 0.55 + s * Lc * (sg === 0 ? 1 : 0.82)), h = H + (sg === 0 ? 0.6 : -0.6) * s * 3 + Math.cos(fl * 6.2832) * 0.8 * s;
      const r = Math.max(0.8, R * (sg === 0 ? 0.82 : 0.6) * (1 - 0.72 * s) * (0.9 + 0.12 * Math.sin(fl * 12.5))), tono = s < 0.22 ? 'cla' : s < 0.55 ? 'med' : 'osc';
      const cc = gl ? (j === 0 || j === 3 ? (j ? Tg : T)[tono] : qjMez('#e8fff0', BIBLIA.fuerza.gluon, s)) : T[tono]; pts.push([...p(a, d, h), r, ap ? qjMez(cc, '#20263c', ap) : cc]); } }
  // chispas de la cola que se sueltan
  for (let i = 0; i < 4; i++) { const s = (qjH(i, Math.floor(P.fl * 3)) * 0.6 + 0.55), a = (qjH(i + 9, Math.floor(P.fl * 3)) - 0.5) * 9 * P.ancho, d = -(R + s * Lc * 1.1), h = H + (qjH(i + 3, Math.floor(P.fl * 3)) - 0.5) * 6;
    pts.push([...p(a, d, h), 0.75, gl ? '#e8fff0' : T.bri]); }
  // el núcleo. Un borde de su color oscuro, el cuerpo y el centro blanco. El gluon lleva dos, su color y su anticolor, que giran
  const ga = 0.5 + 0.35 * Math.sin(P.fl * 2.1), nucleos = gl ? [[-Math.cos(ga) * 5, Math.sin(ga) * 1.6, T], [Math.cos(ga) * 5, -Math.sin(ga) * 1.6, Tg]] : [[0, 0, T]];
  const zc = p(0, 0, H)[2];
  pts.sort((A, B) => A[2] - B[2]);
  const pinta = (q) => { c.fillStyle = q[4]; c.beginPath(); c.arc(Math.round(q[0]), Math.round(q[1]), q[3], 0, 6.2832); c.fill(); };
  for (const q of pts) if (q[2] < zc) pinta(q);
  for (const [na, nh, Tn] of nucleos) { const q = p(na, 0, H + nh), r = gl ? R * 0.74 : R, k = P.pulso;
    c.fillStyle = qjMez(Tn.osc, '#1a0c18', ap); c.beginPath(); c.arc(q[0], q[1], r + 1, 0, 6.2832); c.fill();
    c.fillStyle = qjMez(qjMez(Tn.med, Tn.cla, k * 0.6), '#30364e', ap); c.beginPath(); c.arc(q[0], q[1], r, 0, 6.2832); c.fill();
    c.fillStyle = qjMez(Tn.cla, Tn.bri, k); c.beginPath(); c.arc(q[0] - r * 0.22, q[1] - r * 0.25, r * 0.62, 0, 6.2832); c.fill();
    c.fillStyle = ap > 0.3 ? Tn.cla : '#ffffff'; c.beginPath(); c.arc(q[0] - r * 0.12, q[1] - r * 0.1, Math.max(1.2, r * (0.3 + 0.15 * k)), 0, 6.2832); c.fill();
    c.fillStyle = '#ffffff'; c.fillRect(Math.round(q[0] - r * 0.55), Math.round(q[1] - r * 0.6), 2, 2); }
  for (const q of pts) if (q[2] >= zc) pinta(q);
  // la proa. Un arco claro delante cuando embiste, solo donde se ve de costado
  if (P.bow > 0.05 && Math.abs(Vw.si) > 0.4) { c.fillStyle = qjMez(T.bri, '#ffffff', 0.5); for (let i = -4; i <= 4; i++) { const f = i / 4 * 1.1, q = p(Math.sin(f) * R * 1.25, R + 1.6 + (1 - Math.cos(f)) * -2.4, H + Math.cos(f) * 0.3 * R); if (Math.abs(i) < 4 || P.bow > 0.6) c.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1 + (Math.abs(i) < 2 ? 1 : 0)); } }
  // la W. Un anillo violeta y, dentro, el borde de la carga que pasa del naranja al azul cuando su quark cambia de sabor
  if (P.w > 0.02) { const q = p(0, 0, H); c.strokeStyle = qjMez('#ffffff', BIBLIA.debil, 0.4); c.lineWidth = 1.4; c.beginPath(); c.arc(q[0], q[1], R + 3 + 2 * P.w, 0, 6.2832); c.stroke();
    c.strokeStyle = qjMez(BIBLIA.carga.pos.luz, BIBLIA.carga.neg.luz, P.wq); c.lineWidth = 1.2; c.beginPath(); c.arc(q[0], q[1], R + 0.6, 0, 6.2832); c.stroke(); }
  if (P.flash > 0.05) { const q = p(0, 0, H); c.fillStyle = 'rgba(255,255,240,' + (0.75 * P.flash).toFixed(3) + ')'; c.beginPath(); c.arc(q[0], q[1], R + 1.5, 0, 6.2832); c.fill(); }
  return p(0, 0, H);
}
// Un hadrón pequeño de la ficha. Una bola del color de su clase con sus dos núcleos, el quark y el antiquark
function qjHadronPinta(c, x, y, r, h, al) {
  if (al <= 0.05) return; const I = QJ_H[h.n] || QJ_H.pi0, base = I.tipo === 'kaon' || I.tipo === 'neutro' ? BIBLIA.sabor.s : h.n === 'pi0' ? '#b8b4cc' : '#9a5a8e', T = kitTonos(base);
  c.globalAlpha = al; c.fillStyle = T.osc; c.beginPath(); c.arc(x, y, r + 0.6, 0, 6.2832); c.fill(); c.fillStyle = T.med; c.beginPath(); c.arc(x - 0.3, y - 0.3, r, 0, 6.2832); c.fill();
  c.fillStyle = T.cla; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.5, 0, 6.2832); c.fill();
  if (r >= 2.6) { const c1 = BIBLIA.color.R, c2 = BIBLIA.color.C; c.fillStyle = c1; c.fillRect(Math.round(x - r * 0.55), Math.round(y), 1, 1); c.fillStyle = c2; c.fillRect(Math.round(x + r * 0.35), Math.round(y), 1, 1);
    c.fillStyle = BIBLIA.fuerza.gluon; c.fillRect(Math.round(x - r * 0.3), Math.round(y), Math.max(1, Math.round(r * 0.6)), 1); }
  c.globalAlpha = 1;
}
// Una cuerda de la ficha. Dos hebras que se enroscan, verde de gluon y del color del quark, más gruesas y rectas cuanto más tensas
function qjCuerdaPinta(c, x0, y0, x1, y1, tens, t, col, al) {
  if (al <= 0.05) return; const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, n = Math.max(4, Math.round(L / 2)), A = 2.2 * (1 - 0.65 * tens), fr = 0.5 + 0.6 * tens;
  c.globalAlpha = al; const P2 = [];
  for (let h = 0; h < 2; h++) for (let k = 0; k <= n; k++) { const s = k / n, off = Math.sin(s * L * fr * 0.35 - t * (14 + 20 * tens) + h * 3.1) * A * Math.sin(Math.PI * s); P2.push([h, x0 + (x1 - x0) * s + nx * off, y0 + (y1 - y0) * s + ny * off]); }
  c.fillStyle = '#0c2a18'; for (const [h, x, y] of P2) c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3);
  for (const [h, x, y] of P2) { c.fillStyle = h ? qjMez(col, '#ffffff', 0.25) : (tens > 0.85 && Math.floor(t * 30) % 2 ? '#eaffef' : BIBLIA.fuerza.gluon); c.fillRect(Math.round(x), Math.round(y), 2, tens > 0.6 ? 2 : 1); }
  c.globalAlpha = 1;
}
// El sistema entero de la ficha. La cabeza corre hacia la derecha, la cuerda se estira detrás y se rompe cada Tb segundos.
// De cada rotura sale un par nuevo y el trozo de atrás se cierra en un hadrón que se queda atrás, cada vez más abierto, en un cono.
// Todo sale del tiempo te del estado, así la misma t da la misma imagen
const QJ_FICHA_H = [{ n: 'pi+', q: 1, qs: [] }, { n: 'pi0', q: 0, qs: [] }, { n: 'pi-', q: -1, qs: [] }, { n: 'pi+', q: 1, qs: [] }, { n: 'K-', q: -1, qs: [] }, { n: 'pi0', q: 0, qs: [] }, { n: 'pi-', q: -1, qs: [] }, { n: 'K0', q: 0, qs: [] }];
function qjSistema(c, e, te, P, o) {
  const col = BIBLIA.color.R, t = P.t, Tb = 0.66, hx = 14 + P.ox, hy = -1 + P.oy, Vw = qjVista(90);
  // los hadrones que ya salieron. En avanza corren hacia atrás. En pose y en los demás se quedan casi quietos
  const nH = 6, lados = [0.9, -0.85, 0.3, -0.5, 0.65, -0.15];
  const ciclo = e === 'avanza' ? te : e === 'pose' ? te * 0.6 : te * 0.3, k0 = Math.floor(ciclo / Tb);
  const ancla = (s) => hx - 12 - 28 * qjCl(s, 0, 1);      // dónde queda el ancla de la cuerda según lo que lleva estirada
  const sRot = (ciclo % Tb) / Tb;      // lo estirada que va la cuerda, de 0 a 1. En 1 se rompe
  const hads = [];
  const ab = 0.36, cyH = hy - 15;
  for (let k = 0; k < nH; k++) { const i = k0 - k, edad = k + sRot, h = QJ_FICHA_H[((i % 8) + 8) % 8], lado = lados[((i % 6) + 6) % 6];
    const dist = 22 + edad * 16, x = hx - dist * Math.cos(ab * lado), y = cyH + dist * Math.sin(ab * lado) * 0.85, al = qjCl(1.6 - edad * 0.3, 0, 1) * (1 - P.fin);
    if (x < -86) continue; hads.push([x, y, h, al, edad]); }
  // los bordes del cono, punteados. Así se lee el chorro como lo dibuja un detector
  if (P.fin < 0.6 && P.rompe !== 0) { c.fillStyle = '#d8e4ff'; for (const sg of [-1, 1]) for (let dd = 20; dd < 104; dd++) { if (dd % 8 > 4) continue; const x = hx - dd * Math.cos(ab * 1.12), y = cyH + sg * dd * Math.sin(ab * 1.12) * 0.85; if (x > -88) c.fillRect(Math.round(x), Math.round(y), 1, 1); } }      // trazos de cinco texeles y no puntos sueltos, que con el contorno se leían como crucecitas
  // el destello de la rotura más reciente y el par nuevo que se separa
  const sr = ancla(1) + 4;
  if (P.rompe !== 0) for (const [x, y, h, al, edad] of hads) qjHadronPinta(c, Math.round(x), Math.round(y), edad < 0.4 ? 2.8 + edad * 3 : 4, h, al);
  // la cuerda, del ancla a la cabeza
  const tens = e === 'avisa' ? P.tens : e === 'cortado' ? 0 : 0.25 + 0.7 * sRot, ax = e === 'cortado' ? hx - 14 + 8 * Math.sin(te * 9) : e === 'muere' ? hx - 10 - 26 * sRot * (1 - P.fin) : ancla(e === 'avisa' ? 0.9 : sRot);
  const ay = hy - 15 + (e === 'cortado' ? 6 * Math.sin(te * 13) : 0);
  if (P.fin < 0.98) qjCuerdaPinta(c, ax, ay, hx - 4, hy - 15, tens, t, col, 1 - P.fin);
  if (e === 'avanza' && sRot < 0.18) { const k = 1 - sRot / 0.18; c.fillStyle = '#ffffff'; c.globalAlpha = k; c.beginPath(); c.arc(sr - 2, hy - 15, 2 + 3 * k, 0, 6.2832); c.fill(); c.globalAlpha = 1;
    c.fillStyle = BIBLIA.color.G; c.fillRect(Math.round(sr - 2 - 4 * (1 - k)), hy - 16, 2, 2); c.fillStyle = BIBLIA.color.M; c.fillRect(Math.round(sr - 2 + 4 * (1 - k)), hy - 16, 2, 2); }
  // la cabeza, de lado, y al morir se cierra en el último hadrón
  if (P.fin > 0.55) { const k = (P.fin - 0.55) / 0.45; qjCabeza(c, Object.assign({}, P, { esc: Math.max(0.2, P.esc * (1 - k)) }), Vw, hx, hy, col); qjHadronPinta(c, hx, hy - 15, 2 + 3.5 * k, { n: 'pi+', q: 1, qs: [] }, k); }
  else qjCabeza(c, P, Vw, hx, hy, col);
}
// Lo que llama el kit. Ondula las filas cuando una fuerza lo atraviesa
function qjPinta(c, e, te, caja, o) {
  const P = qjParams(e, te, o.u, o), X = o.extra || {}, vista = X.vista !== undefined ? X.vista : o.vista;
  const dibuja = (q) => { q.save(); q.translate(0, 0); if (P.rot) { q.translate(0, -12); q.rotate(P.rot); q.translate(0, 12); } if (P.sx !== 1 || P.sy !== 1) q.scale(P.sx, P.sy);
    if (vista !== undefined && vista !== null) qjCabeza(q, P, qjVista(vista), P.ox * 0.5, P.oy, BIBLIA.color.R, P.gluon ? BIBLIA.color.M : null);
    else qjSistema(q, e, te, P, o);
    q.restore(); };
  if (!P.ripple) { dibuja(c); return; }
  const T = c.getTransform(), W = c.canvas.width, H = c.canvas.height, tmp = typeof document !== 'undefined' ? (QJ.tmp = QJ.tmp || document.createElement('canvas')) : null; if (!tmp) { dibuja(c); return; }
  tmp.width = W; tmp.height = H; const q = tmp.getContext('2d'); q.setTransform(T); q.imageSmoothingEnabled = false; dibuja(q);
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H; y++) { const dx = Math.round(Math.sin(y * 0.5 - P.t * 32) * P.ripple); c.drawImage(tmp, 0, y, W, 1, dx, y, W, 1); } c.restore();
}

// ===================== las cinco vistas de la sala =====================
// Solo la cabeza se hornea. Por vista, quieto 1, corre suelto 6, aviso 4, embestida 4, cortado 3, la W 3 y el gluon 6.
// El núcleo se hornea rojo y la sala lo gira al color de cada quark con uHue (verde, azul, o los anticolores cian, magenta y amarillo).
// El gluon no gira, lleva su color y su anticolor horneados.
const QJ_VISTAS = { pre: 'qj15', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 1, m: 6, a: 4, k: 4, c: 3, t: 3, g: 6 }, pases: ['color'], emis: 'todo',
  hornea(v, st, i) {
    if (st === 'q') return { e: 'pose', te: 0.21 };
    if (st === 'm') return { e: 'avanza', te: i * 0.07 };
    if (st === 'a') return { e: 'avisa', te: (i + 0.5) / 4 * 0.8 };
    if (st === 'k') return { e: 'ataca', te: 0.3 + i * 0.07, extra: { fl: i / 4, bow: 1 } };
    if (st === 'c') return { e: 'cortado', te: 0.05 + i * 0.22 };
    if (st === 't') return { e: 'transforma', te: (i + 0.5) / 3 };
    if (st === 'g') return { e: 'avanza', te: i * 0.07, extra: { gluon: true } };
    return null; } };

// ===================== la ficha =====================
const QJ_FICHA = {
  familia: 'detector', papel: 'normal', nivel: 2,
  n: 'Quark Comet', real: 'Quark jet', simbolo: 'q',
  carga: 2 / 3, cargaTxt: '±1/3 or ±2/3', masaMeV: null, vidaS: 3.3e-24, quarks: [], sabor: null,
  clase: 'sistema', anti: false, gemelo: null, monstruo: 'quarkjet', vuela: true, vistas: QJ_VISTAS,
  vitrina: {
    pinta: qjPinta,
    estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 0.7, avanza: 2.64, avisa: 0.8, ataca: 0.7, recibe: 0.5, atraviesa: 0.5, cortado: 0.8, transforma: 1, muere: 1.4, pose: 2.6 },
  },
  pruebas: {
    foton: { efecto: 'normal', linea: 'Normal damage. Its quark has electric charge, so the Photon can push it.' },
    gluon: { efecto: 'doble', linea: 'Double damage. The Gluon grabs its quark, brakes it and cuts the string, so it drops fewer pions.' },
    w: { efecto: 'transforma', linea: 'Changes its quark. The W swaps an up quark for a down, so its charge flips and so does its outline.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: QJ_DECAY.map(d => ({ p: d.p, productos: d.productos, rot: d.rot })),
  ficha: {
    lema: 'A spray of particles made by one fast quark.',
    que: 'A quark knocked out of a collision. It pulls new quark pairs out of empty space and leaves as a cone of particles.',
    dato: 'The slowest particles of the jet form first. The fastest one, which still holds the original quark, forms last.',
    masaComp: 'Set by its energy',
    beat: { foton: 'Normal', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE q 43. NIGHT 2. HALL B.',
      vis: 'Two glowing heads shot apart from a collision. The green string between them snapped, and a hadron dropped where it broke.',
      varela: 'Quark jet. A quark cannot exist alone. As it flies off, the energy of the strong force turns into new quark pairs, and it leaves as a narrow spray of particles. At SLAC in California, jets were first seen in 1975, two at a time and back to back.',
      souto: 'The Comet. It runs straight and drops pions behind it. Hit its head with the Gluon and it drops fewer.',
      tu: (st) => (st.medidos || 0) + ' jets measured. ' + (st.decaidos ? st.decaidos + ' ran out of energy and became their last hadron.' : 'None has run out of energy in front of me yet.'),
      frag: { n: 43, arco: 1, noche: 2, sala: 'B', txt: 'Jets always leave back to back, so their momentum adds up to zero. Charge balances too, and so does energy. I keep a ledger of every creature measured since Night 1, and the antimatter column is empty. Somewhere the other half is waiting.' },
    },
    physics: [
      ['What it is', 'A quark knocked out of a collision. The strong force holds it, so a gluon string stretches behind it and snaps into new quark pairs. Each piece becomes a particle.'],
      ['How it ends', 'Slow particles form first, near the collision. The fastest one keeps the first quark and forms last. About one in seven is a kaon.'],
    ],
    hall: [
      ['In the hall', 'Jets leave a collision in pairs, back to back. A yellow lane shows each dash. Each snap drops a pion, a kaon track or two photons.'],
      ['How to fight it', 'Step off the lane. The Gluon on its head does double and cuts the string. The W flips its charge.'],
    ],
    history: { fecha: '1975', quien: 'Hanson and the SLAC LBL team', donde: 'SPEAR, Stanford', imagen: 'Two sprays of tracks, back to back, from one collision.',
      txt: ['In 1975 a Stanford machine crashed electrons into positrons. The particles came out in two narrow sprays in opposite directions, each spray made by one quark on its way out.',
        'In June 1979 Bjørn Wiik showed a collision recorded at the PETRA collider in Hamburg. It had three sprays, and the third came from a gluon.'] },
    rigour: {
      real: ['A quark is never seen alone. It leaves as a narrow spray of particles.', 'Jets come in pairs, back to back, and their charges balance exactly.', 'Slow particles form first, and three sprays at once showed the gluon in 1979.'],
      game: ['A real jet forms in about the time light takes to cross a proton and never turns to chase you.', 'Here the slow particles stay to fight, and each jet makes four or five, like at Stanford.', 'The string here only makes pions and kaons, and the three jet star is drawn perfect. GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: [
    "Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), average particle multiplicities in hadronic Z decays.","G. Hanson et al., Physical Review Letters 35, 1609 (1975).",
    "B. Andersson, G. Gustafson, G. Ingelman and T. Sjöstrand, Physics Reports 97, 31 (1983).","DESY, the discovery of the gluon, desy.de.",
    "T. Sjöstrand et al., Computer Physics Communications 191, 159 (2015)."
  ],
};
ente2('chorro', QJ_FICHA);
// El chorro negativo. No sale en el bestiario. En la sala le da el contorno azul y suma en la ficha del chorro
ente2('chorromenos', {
  oculto: true, familia: 'detector', papel: 'normal', nivel: 2, n: 'Quark Comet', real: 'Quark jet, negative', simbolo: 'q', carga: -1 / 3, cargaTxt: '±1/3 or ±2/3', masaMeV: null, vidaS: 3.3e-24, quarks: [], sabor: null,
  clase: 'sistema', anti: false, gemelo: null, monstruo: 'antiquarkjet', cuenta: 'quarkjet', vuela: true, vistas: QJ_VISTAS,
  vitrina: { pinta: qjPinta, dur: QJ_FICHA.vitrina.dur, estados: QJ_FICHA.vitrina.estados }, pruebas: QJ_FICHA.pruebas, decay: QJ_FICHA.decay,
  tabs: { rigour: { real: ['A jet led by a negative quark or antiquark.'], game: ['Hidden. It only gives the negative jet its blue outline in the hall.'] } }, fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), quarks."],
});

// ===================== en la sala =====================
// Tipo m9 propio. Fotón 1, Gluon 2, W 1. q 2, roto a golpes deja los dos quarks atados de su último hadrón (la ruta de mata de juego.js).
if (typeof m9Tipo === 'function') m9Tipo('quarkjet', { hp: QJ.hp, r: QJ.r, vel: 3, rs: [12, 4], q: 2, alto: QJ.alto, an: 6, at: 6, dur: 1, cd: [1, 2] }, [1, 2, 1]);
if (typeof VUELA !== 'undefined') VUELA.quarkjet = 1;
const qjF = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : (M.frames && M.frames['qj15_v90_m0'] ? 'qj15_v90_m0' : 'pion_m0');
const qjS = () => { if (!G.qj15 || G.qj15.g !== G) G.qj15 = { g: G, sig: 0, niv: G.niv, estrella: null, estrellaNiv: -1, pares: 0, labT: -9, ledT: -9, id: 0 };
  if (G.qj15.niv !== G.niv) { G.qj15.niv = G.niv; G.qj15.pares = 0; } return G.qj15; };
const qjVivosDe = () => G.mon.reduce((n, o) => n + (!o.muerto && o.deJet ? 1 : 0), 0);
const qjColRGB = (cc) => kitF(BIBLIA.color[cc]);
const qjDentro = (x, y, m) => Math.abs(x) <= LIM.x - (m || 0) && y >= LIM.y0 + (m || 0) && y <= LIM.y1 - (m || 0);
// Arma un chorro. lead es su quark { f, a }, hs sus hadrones en el orden en que saldrán (el último es el que lleva lead), cc su color
function qjArma(m, lead, hs, cc, P, o) {
  o = o || {}; const q = qjQ(lead);
  m.est = 'vive'; m.z = QJ.z; m.anti = q < 0; m.hp = m.hpAnt = o.gluon ? QJ.hpG : QJ.hp; m.reloj = 0; m.cd = 9;
  m.qj = { lead, hs, i: 0, n0: hs.length, cc, cc2: o.cc2 || null, gluon: !!o.gluon, P, modo: 'apunta', t0: G.t, tm: G.t, dur: o.tApunta || QJ.tApunta, dir: o.dir || 0, v: 0, anclas: o.anclas || [null], vivos: 0, recorrido: 0, L: 0, golpeo: false, wQ: 0, lane: null, fase: azar() };
  const x = o.x !== undefined ? o.x : m.x, y = o.y !== undefined ? o.y : m.y; m.x = x; m.y = y; m.ox = m.nx = x; m.oy = m.ny = y;
  m.esp = Math.cos(m.qj.dir) < 0;
  if (typeof dirElige === 'function') dirElige(m, { dx: Math.cos(m.qj.dir), dy: Math.sin(m.qj.dir), ya: true });
  return m;
}
// Lo que queda de cadena cuando un chorro sale sin choque (la práctica o la prueba). Sin pareja la carga sigue cuadrando dentro del chorro
function qjSuelto(m) {
  if (m.qj) return m; const f = azar() < 0.5 ? 'u' : azar() < 0.8 ? 'd' : 's', lead = { f, a: !!m.anti === (QJ_CARGA[f] > 0) }, C = qjCadena(lead, 4 + (azar() < 0.5 ? 1 : 0));
  qjArma(m, lead, C.hs.slice().reverse(), QJ_COL[Math.floor(azar() * 3)], null, { dir: azar() * 6.2832, x: m.x, y: m.y });
  if (lead.a) m.qj.cc = QJ_ANTI[m.qj.cc]; m.qj.anclas = [{ x: m.x, y: m.y }]; return m;
}
// ---------- la pareja que sale de un choque ----------
// El quark y el antiquark del mismo sabor, espalda con espalda. Una sola cuerda entre los dos, que se rompe primero en el centro
function qjPareja(sq, c) {
  const S = qjS(), r = azar(), f = r < 0.5 ? 'u' : r < 0.9 ? 'd' : 's', A = { f, a: false }, B = { f, a: true }, nA = 4 + (azar() < 0.5 ? 1 : 0), nB = 4 + (azar() < 0.5 ? 1 : 0);
  const cA = qjCadena(A, nA), cB = qjCadena(B, nB), centro = qjHadron(cA.resto, cB.resto), a = azar() * 6.2832, cc = QJ_COL[Math.floor(azar() * 3)];
  const mA = sq('quarkjet', qjQ(A) < 0, a), mB = sq('quarkjet', qjQ(B) < 0, a + Math.PI); if (mA.fantasma || mB.fantasma) { if (!mA.fantasma) mA.muerto = true; if (!mB.fantasma) mB.muerto = true; return; }
  const P = { id: ++S.id, c: { x: c.x, y: c.y }, js: [mA, mB], cuerdas: [], t0: G.t, w: 0, dicho: false };
  qjArma(mA, A, cA.hs.slice().reverse(), cc, P, { dir: a, x: c.x, y: c.y }); qjArma(mB, B, cB.hs.slice().reverse(), QJ_ANTI[cc], P, { dir: a + Math.PI, x: c.x, y: c.y });
  P.cuerdas.push({ a: mA, b: mB, ia: 0, ib: 0, centro, roto: false });
  S.pares++; G.pares++;
}
// ---------- el momento épico. Tres chorros en estrella, como los de PETRA en 1979 ----------
// Un quark, un antiquark y un gluon a 120 grados. La cuerda va del quark al gluon y del gluon al antiquark, así el gluon lleva dos cuerdas.
// El flujo de color es el de verdad. El quark es verde, el gluon rojo y antiverde (magenta) y el antiquark antirrojo (cian).
// Primero salen en estrella con sus carriles y luego los tres vuelven a la vez hacia ti. Una vez por nivel, con la sala tranquila.
function qjEstrellaVale(S) {
  if (!G.niv || G.niv < 2 || S.estrellaNiv === G.niv || (G.calma > 0) || !epicoLibre('chorros')) return false;      /* el árbitro común mira jefe, élite y los demás momentos */
  try { const UI = window.__coq && window.__coq.ui; if (UI && UI.practica) return false; } catch (err) { }
  if (G.mon.filter(q => !q.muerto).length > 9 || G.t < 30) return false;
  return (G.oleada || 0) >= 7 || S.pares >= 2;
}
function qjEstrella(sq, c) {
  const S = qjS(), J = G.J, fq = azar() < 0.5 ? 'u' : 'd', fg = qjPop() === 's' ? 'u' : (azar() < 0.5 ? 'u' : 'd'), A = { f: fq, a: false }, B = { f: fq, a: true }, gq = { f: fg, a: false }, ga = { f: fg, a: true };
  const cA = qjCadena(A, 4), cB = qjCadena(B, 4), cGa = qjCadena(ga, 3), cGq = qjCadena(gq, 3), centro1 = qjHadron(cA.resto, cGa.resto), centro2 = qjHadron(cGq.resto, cB.resto);
  const a0 = Math.atan2(J.y - c.y, J.x - c.x) + Math.PI / 3 + (azar() - 0.5) * 0.3, e0 = G.estres; G.estres = true;
  const mA = sq('quarkjet', qjQ(A) < 0, a0), mG = sq('quarkjet', false, a0 + 2.0944), mB = sq('quarkjet', qjQ(B) < 0, a0 + 4.1888); G.estres = e0;
  if (mA.fantasma || mB.fantasma || mG.fantasma) { for (const q of [mA, mB, mG]) if (!q.fantasma) q.muerto = true; return; }
  // el gluon suelta sus hadrones de las dos cuerdas por turnos. Al final se rompe en los dos que llevan sus dos extremos
  const hg = []; const ra = cGa.hs.slice().reverse(), rq = cGq.hs.slice().reverse(); for (let i = 0; i < Math.max(ra.length, rq.length); i++) { if (ra[i]) hg.push(ra[i]); if (rq[i]) hg.push(rq[i]); }
  const P = { id: ++S.id, c: { x: c.x, y: c.y }, js: [mA, mG, mB], cuerdas: [], t0: G.t, w: 0, dicho: false, estrella: true };
  qjArma(mA, A, cA.hs.slice().reverse(), 'G', P, { dir: a0, x: c.x, y: c.y, tApunta: QJ.tApuntaE });
  qjArma(mG, gq, hg, 'R', P, { dir: a0 + 2.0944, x: c.x, y: c.y, tApunta: QJ.tApuntaE, gluon: true, cc2: 'M', anclas: [null, null] }); mG.anti = false;
  qjArma(mB, B, cB.hs.slice().reverse(), 'C', P, { dir: a0 + 4.1888, x: c.x, y: c.y, tApunta: QJ.tApuntaE });
  P.cuerdas.push({ a: mA, b: mG, ia: 0, ib: 0, centro: centro1, roto: false }, { a: mG, b: mB, ia: 1, ib: 0, centro: centro2, roto: false });
  S.estrellaNiv = G.niv; S.estrella = { t0: G.t, P, junta: false }; G.qjEpico = G.t; epicoToma('chorros', 3, () => P.js.some(j => !j.muerto)); S.pares++; G.pares++;
  m12Fin({ t: 'quarkjet', k: 'estrella', x: c.x, y: c.y, a0, dur: 2.6 });
  texto(c.x, c.y + 4.4, 'Three jets. A quark, an antiquark and a gluon', AMAR); tiembla(3); G.destello = Math.max(G.destello, 0.3); SON.hito && SON.hito();
  if (typeof m9Radio === 'function') m9Radio('Three jets. The third one\'s a gluon. PETRA saw that in 1979. First good look at a gluon.', 'varela', 4);
}
if (typeof NACE9 !== 'undefined') NACE9.par_chorro = function (sq, c) { const S = qjS(); if (qjEstrellaVale(S) && (azar() < 0.45 || (G.oleada || 0) >= 8)) qjEstrella(sq, c); else qjPareja(sq, c); };
// ---------- los hadrones que suelta ----------
// Un hadrón que cae de una rotura en (x, y). ang es hacia dónde sale, en el cono de detrás del chorro. Un pión con carga sigue la pelea si cabe.
// Si no, o si es un kaón, sale como una traza que se curva por su carga y se va. Un π⁰ o un φ se ven como dos fotones espalda con espalda.
function qjSuelta(m, h, x, y, ang, como) {
  const S = qjS(), I = QJ_H[h.n] || QJ_H.pi0, lab = G.t - S.labT > 0.35; if (lab) S.labT = G.t;
  m12Fin({ t: 'quarkjet', k: como || 'rompe', x, y, z: QJ.z, a: ang, n: h.n, q: h.q, cc: m.qj.cc, gl: m.qj.gluon, lab, dur: 1.3 });
  if (como === 'atrapa') { evento(1, 'quarkjet'); return null; }      // el Gluon se lo quedó. Es un hadrón medido, no sigue la pelea
  const cabe = m.qj.vivos < (como === 'ultimo' ? QJ.vivosJet : 1) && qjVivosDe() < QJ.vivosTodos && m9Vivos() < MAX_VIVOS - 2 && !G.jefe && !G.jefePend;
  if (I.tipo === 'pion' && cabe) { const d = 1.4 + azar() * 0.8, nx = clamp(x + Math.cos(ang) * d, -LIM.x + 0.5, LIM.x - 0.5), ny = clamp(y + Math.sin(ang) * d, LIM.y0 + 0.5, LIM.y1 - 0.5);
    const n = engendra('pion', nx, ny, { x, y }, h.q < 0); if (!n.fantasma) { n.deJet = m.id; n.cd = ent(1.6, 2.6); m.qj.vivos++; return n; } }
  const v = 14 + azar() * 3, w = h.q * (I.tipo === 'kaon' ? 1.8 : 2.6);
  if (h.q !== 0) { m9Bala({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, r: 0.55, dano: I.tipo === 'kaon' ? QJ.danoKaon : QJ.danoTraza, col: I.tipo === 'kaon' ? QJ.VIO : (h.q > 0 ? kitF(BIBLIA.carga.pos.luz) : kitF(BIBLIA.carga.neg.luz)), fuente: 'quarkjet', dur: 1.3, traza: true, vidaTraza: 2.5, w, para: true }); return null; }
  if (h.n === 'phi') { for (const sg of [1, -1]) m9Bala({ x, y, vx: Math.cos(ang + sg * 0.5) * 12, vy: Math.sin(ang + sg * 0.5) * 12, r: 0.5, dano: QJ.danoKaon, col: QJ.VIO, fuente: 'quarkjet', dur: 1.2, traza: true, vidaTraza: 2.5, w: sg * 1.8, para: true }); return null; }
  if (I.tipo === 'luz') { const b = ang + Math.PI / 2 + (azar() - 0.5) * 0.6; m9S().rayos.push({ x, y, ang: b, L: 1.8, t0: G.t }); m9S().rayos.push({ x, y, ang: b + Math.PI, L: 1.8, t0: G.t }); return null; }
  m9Bala({ x, y, vx: Math.cos(ang) * v * 0.8, vy: Math.sin(ang) * v * 0.8, r: 0, dano: 0, col: QJ.VIO, fuente: 'quarkjet', dur: 0.9, traza: false });      // el K⁰ no tiene carga. Se ve su luz pero no deja traza
  return null;
}
// El punto del ancla j de un chorro. Mientras la cuerda del centro no se ha roto, el ancla es la otra cabeza
function qjAncla(m, j) { const A = m.qj.anclas[j]; if (A) return A; const P = m.qj.P; if (!P) return { x: m.x, y: m.y };
  for (const C of P.cuerdas) { if (C.roto) continue; if (C.a === m && C.ia === j) return C.b; if (C.b === m && C.ib === j) return C.a; } return { x: m.x, y: m.y }; }
// Lo que le queda. El último hadrón es el que lleva su quark y solo sale al final
const qjQuedan = (m) => m.qj.hs.length - m.qj.i - (m.qj.gluon ? 2 : 1);
// Las cuerdas de la pareja que aún no se han roto. Se rompen por el centro cuando las cabezas se separan
function qjCentros(m) {
  const P = m.qj.P; if (!P) return;
  for (const C of P.cuerdas) { if (C.roto || C.a !== m) continue; if (C.a.muerto || C.b.muerto || Math.hypot(C.a.x - C.b.x, C.a.y - C.b.y) > QJ.Lcentro) {
    const x = (C.a.x + C.b.x) / 2, y = (C.a.y + C.b.y) / 2, ang = Math.atan2(C.b.y - C.a.y, C.b.x - C.a.x) + Math.PI / 2 * (azar() < 0.5 ? 1 : -1); C.roto = true;
    C.a.qj.anclas[C.ia] = { x: x + (C.a.x - x) * 0.08, y: y + (C.a.y - y) * 0.08 }; C.b.qj.anclas[C.ib] = { x: x + (C.b.x - x) * 0.08, y: y + (C.b.y - y) * 0.08 };
    qjSuelta(m, C.centro, x, y, ang, 'centro'); } }
}
// Las roturas de un chorro suelto. Si una de sus cuerdas pasa del largo de rotura y aún tiene energía, se rompe y suelta el hadrón siguiente
function qjRoturas(m) {
  const Q = m.qj; for (let j = 0; j < Q.anclas.length; j++) { const A = Q.anclas[j]; if (!A) continue; const L = Math.hypot(m.x - A.x, m.y - A.y);
    if (L > QJ.Lb && qjQuedan(m) > 0 && (Q.modo === 'sale' || Q.modo === 'corre') && (Q.rotos || 0) < 1) { Q.rotos = (Q.rotos || 0) + 1; const s = 0.45, x = A.x + (m.x - A.x) * s, y = A.y + (m.y - A.y) * s, back = Math.atan2(A.y - m.y, A.x - m.x), lado = (Q.i % 2 ? 1 : -1) * (0.45 + 0.35 * azar());
      const h = Q.hs[Q.i++]; Q.anclas[j] = { x: A.x + (m.x - A.x) * 0.55, y: A.y + (m.y - A.y) * 0.55 }; qjSuelta(m, h, x, y, back + lado); SON.chispa && SON.chispa(x, y); } }
}
// Se acabó la energía. El núcleo se convierte en el último hadrón, que sigue su camino. Es su muerte natural
function qjAgota(m) {
  const Q = m.qj, k = clave(m); m.muerto = true; G.decaidos[k] = (G.decaidos[k] || 0) + 1; G.decaen++;
  const ult = Q.hs.slice(Q.i); for (const h of ult) qjSuelta(m, h, m.x, m.y, Q.dir + (azar() - 0.5) * 0.5, 'ultimo');
  m12Fin({ t: 'quarkjet', k: 'agota', x: m.x, y: m.y, z: QJ.z, cc: Q.cc, gl: Q.gluon, ns: ult.map(h => h.n), dur: 1.6 });
  SON.decae && SON.decae(m.x, m.y); qjLibro(m);
}
// El libro de la pareja. Cuando sus chorros acaban, la carga de todo lo que soltaron cuadra con cero, salvo lo que se llevó la W
function qjLibro(m) {
  const P = m.qj.P, S = qjS(); if (!P || P.dicho) return; if (P.js.some(o => o !== m && !o.muerto)) return; P.dicho = true;
  if (G.t - S.ledT < 14) return; S.ledT = G.t;
  texto(P.c.x, P.c.y + 3, P.w ? 'The W carried the difference. Charge balances' : (P.estrella ? 'Three jets. Charge in, charge out, zero' : 'Back to back. Charge in, charge out, zero'), AMAR);
}
// El Gluon en el núcleo. Lo frena, corta su ataque y le corta la cuerda. El hadrón que iba a salir se lo queda el Gluon y cuenta como medido
function qjGluon(m) {
  const Q = m.qj, t = G.t; if (t - (Q.tG || -9) < QJ.golpeG) return; Q.tG = t;
  if (Q.modo === 'avisa' || Q.modo === 'corre' || Q.modo === 'sale' || Q.modo === 'apunta') { Q.modo = 'cortado'; Q.tm = t; Q.dur = QJ.tCorta; Q.v = 0; m.tCorte = t; texto(m.x, m.y + 1.8, 'string cut', QJ.VERDE); }
  m.kx *= 0.3; m.ky *= 0.3;
  if (qjQuedan(m) > 0) { const h = Q.hs[Q.i++], j = Q.anclas.findIndex(A => !!A); if (j >= 0) Q.anclas[j] = { x: m.x - Math.cos(Q.dir) * 0.5, y: m.y - Math.sin(Q.dir) * 0.5 }; qjSuelta(m, h, m.x, m.y, Q.dir + Math.PI, 'atrapa'); }
}
// La W cambia el sabor de su quark. u en d, d en u, s en u, y lo mismo con los antiquarks. Su carga cambia de signo y su último hadrón también
const QJ_WF = { u: 'd', d: 'u', s: 'u' };
function qjW(m) {
  const Q = m.qj, ant = Q.lead, nuevo = { f: QJ_WF[ant.f], a: ant.a }, dq = qjQ(nuevo) - qjQ(ant); Q.lead = nuevo; Q.wQ += dq; if (Q.P) Q.P.w++;
  const L = Q.hs[Q.hs.length - 1]; if (L && L.par) Q.hs[Q.hs.length - 1] = Object.assign(qjHadron(nuevo, L.par), { par: L.par });
  m.anti = qjQ(nuevo) < 0; Q.tW = G.t; m.wHecho = true; marcaW(m); G.cambios++; G.cambiados[clave(m)] = (G.cambiados[clave(m)] || 0) + 1; evento(2, '*');
  texto(m.x, m.y + 1.6, qjTxtQ(ant) + ' → ' + qjTxtQ(nuevo) + '. The W changed its quark', VIOL); SON.cambia && SON.cambia(m.x, m.y);
  if (Q.modo === 'avisa' || Q.modo === 'corre') { Q.modo = 'frena'; Q.tm = G.t; Q.dur = 1; Q.v = Math.min(Q.v, 4); } m.atur = 0.5 * G.J.m.atW;
  return true;
}
// La embestida. Se pone en el carril y corre por él. Pega una vez si pasa por encima de ti
function qjCorre(m, dt, v) {
  const Q = m.qj, J = G.J, dx = Math.cos(Q.dir), dy = Math.sin(Q.dir), paso = v * dt; m.x += dx * paso; m.y += dy * paso; Q.recorrido += paso;
  if (!Q.golpeo && Math.hypot(J.x - m.x, J.y - m.y) < QJ.r + 0.35) { if (danaJugador(QJ.dano, m.x, m.y, qjColRGB(Q.cc), 'quarkjet')) Q.golpeo = true; }
  return Q.recorrido >= Q.L || !qjDentro(m.x, m.y, 0.6);
}
// El rumbo y el cuadro. Cada modo pide su estado de la vista
function qjRumbo(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90; const Q = m.qj;
  if (Q.modo === 'agota' || Q.modo === 'cortado') return m.d8 ? m.d8.g : 90;
  if (Q.modo === 'avisa') return Q.lane ? dirElige(m, { dx: Math.cos(Q.dir), dy: Math.sin(Q.dir), ya: true, hist: 6 }) : dirElige(m, { mira: G.J, ya: true, hist: 6 });
  if (Q.modo === 'apunta' || Q.modo === 'sale' || Q.modo === 'corre') return dirElige(m, { dx: Math.cos(Q.dir), dy: Math.sin(Q.dir), ya: true, hist: 5 });
  return dirElige(m, { hacia: G.J, peso: 0.4 });
}
function qjCuadro(m) {
  const Q = m.qj, t = G.t, u = qjCl((t - Q.tm) / Math.max(0.05, Q.dur), 0, 0.999);
  if (Q.gluon) return ['g', Math.floor((t * 14 + Q.fase * 6)) % 6];
  if (Q.tW && t - Q.tW < QJ.tW) return ['t', Math.min(2, Math.floor((t - Q.tW) / QJ.tW * 3))];
  if (Q.modo === 'cortado') return ['c', Math.min(2, Math.floor(u * 3))];
  if (Q.modo === 'avisa') return ['a', Math.min(3, Math.floor(u * 4))];
  if (Q.modo === 'apunta') return ['a', Math.floor(t * 12) % 4];
  if (Q.modo === 'sale' || Q.modo === 'corre') return ['k', Math.floor(t * 16 + Q.fase * 4) % 4];
  return ['m', Math.floor(t * 12 + Q.fase * 6) % 6];
}
if (typeof M9 !== 'undefined') M9.quarkjet = {
  get frame0() { return qjF('qj15_v180_q'); }, alto0: QJ.z,
  paso(m, dt, d, ux, uy) {
    if (!m.qj) qjSuelto(m); const Q = m.qj, t = G.t, J = G.J, S = qjS();
    m12Radio(m, 'quarkjet', 'Quark jets. A quark can\'t leave on its own, so they come in pairs, back to back.', 'varela');
    if (typeof M12_DICHO !== 'undefined' && M12_DICHO.quarkjet) { if (S.tV === undefined) S.tV = t; else if (t - S.tV > 14) m12Radio(m, 'quarkjet2', 'The Comet. Gluon the head and it drops fewer pions. Less mess.', 'souto'); }
    // golpes de la fuerza que importa. El Gluon corta la cuerda. Al gluon la luz no le hace nada, no tiene carga
    if (m.hpAnt !== undefined && m.hp < m.hpAnt) { if (Q.gluon && J.fuerza === 0) { m.hp = m.hpAnt; if (t - (Q.tLuz || -9) > 1.2) { Q.tLuz = t; texto(m.x, m.y + 2, 'Light ignores a gluon', M9_GRIS); } } else if (J.fuerza === 1) qjGluon(m); }
    m.hpAnt = m.hp;
    qjCentros(m); if (m.muerto) return;
    const u = (t - Q.tm) / Math.max(0.05, Q.dur);
    if (Q.modo === 'agota') { m.z = QJ.z * (1 - 0.4 * qjCl(u, 0, 1)); if (u >= 1) qjAgota(m); return; }
    if (Q.modo === 'apunta') { Q.lane = { x0: m.x, y0: m.y, x1: m.x + Math.cos(Q.dir) * QJ.dSale, y1: m.y + Math.sin(Q.dir) * QJ.dSale };
      if (u >= 1) { Q.modo = 'sale'; Q.tm = t; Q.dur = QJ.dSale / QJ.vSale; Q.recorrido = 0; Q.rotos = 0; Q.L = QJ.dSale; Q.golpeo = false; Q.v = QJ.vSale; SON.embiste && SON.embiste(m.x, m.y); } return; }
    if (Q.modo === 'sale' || Q.modo === 'corre') { const v = Q.modo === 'sale' ? QJ.vSale : QJ.vCorre; Q.v = v; if (qjCorre(m, dt, v)) { if (!Q.rotos && Q.recorrido > 4) { const A = Q.anclas.find(A => !!A); if (A && Math.hypot(m.x - A.x, m.y - A.y) > QJ.Lb * 0.7) { const Lb = QJ.Lb; QJ.Lb = 0; qjRoturas(m); QJ.Lb = Lb; } } Q.modo = 'frena'; Q.tm = t; Q.dur = ent(QJ.tFrena[0], QJ.tFrena[1]); Q.lane = null; } qjRoturas(m); return; }
    if (Q.modo === 'cortado') { m.x += Math.cos(Q.dir) * 1.2 * dt * (1 - u); m.y += Math.sin(Q.dir) * 1.2 * dt * (1 - u); if (u >= 1) { Q.modo = 'frena'; Q.tm = t; Q.dur = 0.9; Q.v = 0; } return; }
    if (Q.modo === 'avisa') {
      if (u < 0.35) { const dx = J.x - m.x, dy = J.y - m.y; Q.dir = Math.atan2(dy, dx); }      // apunta a ti y luego fija la línea
      let L = Math.min(QJ.Lcorre, Math.hypot(J.x - m.x, J.y - m.y) + 3); while (L > 3 && !qjDentro(m.x + Math.cos(Q.dir) * L, m.y + Math.sin(Q.dir) * L, 0.6)) L -= 0.5;
      Q.L = L; Q.lane = { x0: m.x, y0: m.y, x1: m.x + Math.cos(Q.dir) * L, y1: m.y + Math.sin(Q.dir) * L };
      if (u >= 1) { Q.modo = 'corre'; Q.tm = t; Q.dur = L / QJ.vCorre; Q.recorrido = 0; Q.rotos = 0; Q.golpeo = false; SON.embiste && SON.embiste(m.x, m.y); }
      m.x -= Math.cos(Q.dir) * 0.6 * dt; m.y -= Math.sin(Q.dir) * 0.6 * dt; return; }      // se echa un poco atrás y la cuerda se tensa
    // frena y flota. Se queda a su distancia de ti, curvando, y espera turno para la siguiente embestida
    Q.v = Math.max(0.8, Q.v - dt * 22); const dj = Math.hypot(J.x - m.x, J.y - m.y), want = 7.5, sg = Q.fase < 0.5 ? 1 : -1;
    let vx = Math.cos(Q.dir) * Q.v, vy = Math.sin(Q.dir) * Q.v; if (Q.v < 3) { const rx = (m.x - J.x) / (dj || 1), ry = (m.y - J.y) / (dj || 1), k = (want - dj) * 0.6; vx = rx * k - ry * sg * 1.6; vy = ry * k + rx * sg * 1.6; }
    m.x += vx * dt; m.y += vy * dt; for (const A of Q.anclas) if (A) { const L = Math.hypot(m.x - A.x, m.y - A.y); if (L > 1.2) { const k = Math.max(0.9, (L - QJ.Lb * 0.8) * 2) * dt; A.x += (m.x - A.x) / L * k; A.y += (m.y - A.y) / L * k; } }      // flotando la cuerda se afloja y no se rompe. Las roturas salen en las embestidas
    if (!qjDentro(m.x, m.y, 0.8)) { Q.dir = Math.atan2(-m.y, -m.x); Q.v = Math.min(Q.v, 2); }
    // la estrella. Los tres vuelven a la vez hacia ti
    const E = S.estrella; if (E && Q.P === E.P && !E.junta && u >= 1) { if (E.P.js.every(o => o.muerto || (o.qj.modo === 'frena' && G.t - o.qj.tm >= o.qj.dur))) { E.junta = true; for (const o of E.P.js) if (!o.muerto) { o.qj.modo = 'avisa'; o.qj.tm = t; o.qj.dur = QJ.tAvisa * 1.25; o.qj.lane = null; } S.sig = t + QJ.ritmo * 2; if (typeof m9Radio === 'function') m9Radio('All three are turning round. Out of the middle, now!', 'souto', 3); } return; }
    if (u < 1) return;
    if (qjQuedan(m) <= 0) { if (Q.anclas.every(A => !A || Math.hypot(m.x - A.x, m.y - A.y) > QJ.Lb * 0.6)) { Q.modo = 'agota'; Q.tm = t; Q.dur = QJ.tAgota; } return; }
    const atacan = G.mon.reduce((n, o) => n + (o.t === 'quarkjet' && !o.muerto && o.qj && (o.qj.modo === 'avisa' || o.qj.modo === 'corre') ? 1 : 0), 0);
    if (dj < 17 && t >= S.sig && atacan < QJ.aLaVez) { S.sig = t + QJ.ritmo; Q.modo = 'avisa'; Q.tm = t; Q.dur = QJ.tAvisa; Q.lane = null; SON.carga && SON.carga(QJ.tAvisa, m.x, m.y); }
  },
  // roto a golpes. La cuerda se recoge en el núcleo, que se cierra en su último hadrón, y deja sus dos quarks atados (mata de juego.js)
  mata(m, fuerza) {
    if (!m.qj) qjSuelto(m); const Q = m.qj;
    if (Q.gluon && fuerza === 0) { m.hp = Math.max(1, m.hpAnt || 10); return true; }      // la luz no lo mata, no tiene carga
    const ult = Q.hs.slice(Q.i).map(h => h.n); m12Fin({ t: 'quarkjet', k: 'muere', x: m.x, y: m.y, z: QJ.z, cc: Q.cc, gl: Q.gluon, ns: ult, anclas: Q.anclas.map((A, j) => { const P = qjAncla(m, j); return P ? { x: P.x, y: P.y } : null; }), dur: 1.4 });
    if (Q.P) for (const C of Q.P.cuerdas) if (!C.roto && (C.a === m || C.b === m)) { C.roto = true; const o = C.a === m ? C.b : C.a, j = C.a === m ? C.ib : C.ia; if (!o.muerto) o.qj.anclas[j] = { x: (o.x + m.x) / 2, y: (o.y + m.y) / 2 }; }
    qjLibro(m);
    return false;
  },
  W(m) { if (!m.qj) qjSuelto(m); return !m.qj.gluon && m.qj.modo !== 'agota'; },
  noW: 'A gluon has no flavour. The W cannot change it',
  transforma(m) { return qjW(m); },
  botArma(m, d) { return m.qj && m.qj.gluon ? 1 : d < 5.5 ? 1 : 0; },
  botMueve(m, J, huye, huyeRecta) { const Q = m.qj; if (Q && Q.lane && (Q.modo === 'avisa' || Q.modo === 'corre' || Q.modo === 'apunta' || Q.modo === 'sale')) huyeRecta(Q.lane.x0, Q.lane.y0, Q.lane.x1, Q.lane.y1, 2.3, 7, true); if (Q && Q.modo !== 'frena') huye(m.x, m.y, 1.6, 3); return [0, 0]; },
  dibuja(m, S, pon) {
    if (!m.qj) qjSuelto(m); const Q = m.qj, t = G.t, z = m.z || QJ.z, col = qjColRGB(Q.cc), u = qjCl((t - Q.tm) / Math.max(0.05, Q.dur), 0, 1), E = Q.n0 ? (qjQuedan(m) + 1) / Q.n0 : 1;
    // el carril. Una franja amarilla del núcleo al final, que acaba en la boca de un cono, el chorro que viene
    if (Q.lane && (Q.modo === 'avisa' || Q.modo === 'apunta')) { const k = Q.modo === 'avisa' ? u : u * 0.8, a = S(pies(Q.lane.x0, Q.lane.y0)), b = S(pies(Q.lane.x1, Q.lane.y1));
      fxCarril(a[0], a[1], b[0], b[1], 7, k, QJ.AVISO, 1); const an = Math.atan2(b[1] - a[1], b[0] - a[0]); if (typeof fxCono === 'function') fxCono(b[0], b[1], an, 0.42, 26, k, QJ.AVISO, 0.75); }
    // las cuerdas, de cada ancla a la cabeza. La del centro, entre las dos cabezas, la pinta una sola de las dos
    const H = S(pies(m.x, m.y, z + 0.55));
    for (let j = 0; j < Q.anclas.length; j++) { const A = qjAncla(m, j); if (!A || A === m) continue; const otra = !Q.anclas[j];
      if (otra && Q.P) { const Cj = Q.P.cuerdas.find(C => !C.roto && ((C.a === m && C.ia === j) || (C.b === m && C.ib === j))); if (Cj && Cj.b === m) continue; }
      const az = otra ? (A.z || QJ.z) + 0.55 : z + 0.1, P0 = S(pies(A.x, A.y, az)), L = Math.hypot(m.x - A.x, m.y - A.y), tens = qjCl(L / (otra ? QJ.Lcentro : QJ.Lb), 0, 1.3);
      qjCuerdaSala(P0[0], P0[1], H[0], H[1], tens, t, col, Q.gluon, m.id * 7 + j, Q.modo === 'avisa' ? u : 0, (pies(A.x, A.y, 0)[1] + pies(m.x, m.y, 0)[1]) / 2); }
    // el núcleo
    const cu = qjCuadro(m), C = typeof dirCuadro === 'function' ? dirCuadro(QJ_VISTAS, qjRumbo(m), cu[0], cu[1], 'qj15_v90_m0', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: 'qj15_v90_m0', esp: m.esp, v: 90 };
    let ex = 1.25 * (0.82 + 0.18 * E), ey = ex; if (Q.modo === 'agota') { ex *= 1 - 0.55 * u; ey *= 1 - 0.55 * u; } if (Q.modo === 'avisa') { const k = 1 + 0.1 * Math.sin(t * 40) * u; ex *= k; ey *= 2 - k; }
    const hue = Q.gluon ? null : QJ_GIRO[Q.cc] ? [0, 40, QJ_GIRO[Q.cc]] : null, borde = Q.gluon ? [...kitF(BIBLIA.carga.neu.luz), 0.6] : undefined;
    const o = { z, esp: C.esp, ex, ey }; if (hue) o.hue = hue; if (borde) o.borde = borde;
    m9Spr(pon, m, qjF(C.f), o);
    const g = S(pies(m.x, m.y, z)), late = 0.75 + 0.25 * Math.sin(t * 13 + m.id), cy = g[1] - 12;
    PIN.mancha(g[0], cy, 22 * ex, 18 * ey, col, 0.32 * late * (0.6 + 0.4 * E), 1.5); foco(g[0] + CX, cy + CY, 26 + 10 * E, col, 0.9 * late, 0.35);
    if (Q.gluon) PIN.mancha(g[0] + 4, cy, 14, 12, qjColRGB('M'), 0.3 * late, 1.5);
    if (Q.lead.f === 's' && !Q.gluon) PIN.anillo(g[0], cy, 9, 1.6, kitF(BIBLIA.sabor.s), 0.85);      // la extrañeza, un anillo violeta
    if (Q.modo === 'sale' || Q.modo === 'corre') { const b = S(pies(m.x - Math.cos(Q.dir) * 1.5, m.y - Math.sin(Q.dir) * 1.5, z)), Lp = Math.hypot(g[0] - b[0], g[1] - b[1]) || 1; fxCometa(g[0], cy, (g[0] - b[0]) / Lp, (g[1] - b[1]) / Lp, 26, 4, col, 0.38, { chispas: 0.4, colC: col }); }
  },
  finD(f, S, pon) {
    const u = qjCl((G.t - f.t0) / f.dur, 0, 1), col = qjColRGB(f.cc || 'R');
    if (f.k === 'rompe' || f.k === 'centro' || f.k === 'atrapa' || f.k === 'ultimo') { const c = S(pies(f.x, f.y, (f.z || 0.7) + 0.5)), I = QJ_H[f.n] || QJ_H.pi0, big = f.k === 'centro' ? 1.4 : 1;
      if (u < 0.25) { const k = 1 - u / 0.25; PIN.mancha(c[0], c[1], (18 * k + 6) * big, (16 * k + 6) * big, f.k === 'atrapa' ? QJ.VERDE : BLANCO, k, 1.4); PIN.anilloVivo(c[0], c[1], 4 + 26 * (1 - k) * big, 2, f.k === 'atrapa' ? QJ.VERDE : col, k);
        // el par nuevo. Un quark y su antiquark que salen del vacío y se separan por la cuerda
        const ax = Math.cos(f.a + Math.PI / 2), ay = Math.sin(f.a + Math.PI / 2), d = 0.3 + 1.2 * (1 - k), p1 = S(pies(f.x + ax * d, f.y + ay * d, (f.z || 0.7) + 0.5)), p2 = S(pies(f.x - ax * d, f.y - ay * d, (f.z || 0.7) + 0.5));
        PIN.mancha(p1[0], p1[1], 5, 5, col, k, 1.3); PIN.mancha(p2[0], p2[1], 5, 5, mezcla(BLANCO, col, 0.4), k, 1.3); }
      if (f.lab && typeof TXT_MUNDO !== 'undefined' && u > 0.08 && u < 0.85) { const al = u < 0.2 ? (u - 0.08) / 0.12 : u > 0.65 ? (0.85 - u) / 0.2 : 1, cq = f.q > 0 ? BIBLIA.carga.pos.luz : f.q < 0 ? BIBLIA.carga.neg.luz : BIBLIA.carga.neu.luz;
        TXT_MUNDO.push({ s: f.k === 'atrapa' ? I.s + ' caught' : f.k === 'ultimo' ? I.s + ' last' : I.s, x: c[0], y: c[1] - 16 - 10 * u, al: Math.max(0, al), col: f.k === 'atrapa' ? '#9ff0b4' : cq, tam: f.k === 'centro' ? 15 : 13 }); }
      return; }
    if (f.k === 'muere' || f.k === 'agota') { const c = S(pies(f.x, f.y, (f.z || 0.7) + 0.55));
      // la cuerda se recoge hacia el núcleo
      if (f.anclas) for (const A of f.anclas) { if (!A) continue; const k = 1 - qjSuave(u / 0.35); if (k <= 0) continue; const a = S(pies(f.x + (A.x - f.x) * k, f.y + (A.y - f.y) * k, (f.z || 0.7) + 0.4)); qjCuerdaSala(a[0], a[1], c[0], c[1], 0.3, G.t, col, f.gl, 3, 0); }
      if (u < 0.3) { const k = 1 - u / 0.3; PIN.mancha(c[0], c[1], 30 * k + 8, 26 * k + 8, col, k, 1.5); PIN.mancha(c[0], c[1], 10 * k + 3, 10 * k + 3, BLANCO, k, 1.2); PIN.anilloVivo(c[0], c[1], 6 + 34 * (1 - k), 2, col, k); }
      if (typeof TXT_MUNDO !== 'undefined' && u > 0.1 && u < 0.9 && f.ns && f.ns.length) { const al = u < 0.25 ? (u - 0.1) / 0.15 : u > 0.7 ? (0.9 - u) / 0.2 : 1;
        TXT_MUNDO.push({ s: f.ns.map(n => (QJ_H[n] || QJ_H.pi0).s).join(' ') + (f.k === 'agota' ? ', its last hadron' : ', the last hadron'), x: c[0], y: c[1] - 22, al: Math.max(0, al), col: '#ffe9a8', tam: 13 }); }
      return; }
    if (f.k === 'estrella') { const c = S(pies(f.x, f.y, 0.1)), al = (u < 0.1 ? u / 0.1 : 1) * (1 - Math.max(0, (u - 0.6) / 0.4));
      PIN.anillo(c[0], c[1], 30 + 60 * qjSuave(u), 2, AMAR, 0.6 * al); for (let i = 0; i < 3; i++) { const a = f.a0 + i * 2.0944, b = S(pies(f.x + Math.cos(a) * 6, f.y + Math.sin(a) * 6, 0.1)); PIN.linea(c[0], c[1], b[0], b[1], 2.5, i === 1 ? QJ.VERDE : AMAR, 0.7 * al, 2.2); }
      return; }
  },
};
// La cuerda de la sala. Dos hebras que se enroscan, verde de gluon y del color del quark. Más tensa, más recta, más gruesa y más rápida.
// A punto de romperse parpadea en blanco y suelta chispas, que es el aviso de que va a salir un hadrón. El gluon lleva dos cuerdas pegadas
function qjCuerdaSala(x0, y0, x1, y1, tens, t, col, doble, sem, aviso, ord) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 2) return; const ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, T = Math.min(1, tens), n = Math.max(6, Math.min(34, Math.round(L / 6))), A = 5 * (1 - 0.6 * T), w = 1.4 + 1.2 * T, casi = tens > 0.82 || aviso > 0.5;
  const VO = [0.05, 0.2, 0.1], VE = [0.42, 0.92, 0.52], VC = [0.75, 1, 0.8], cq = mezcla(col, BLANCO, 0.1), orden = ord === undefined ? y1 + CY : ord;
  fxBanda(x0, y0, x1, y1, 3 + 2 * T, VE, 0.08 + 0.08 * T);      // el campo de color, un halo verde muy suave
  // una hebra como cinta sólida con su borde oscuro. Así se lee como cuerda y no como rayo de luz
  const cinta = (P, ww, c0, c1, al) => { const A2 = [], B2 = [], ca = [], cb = []; for (let k = 0; k < P.length; k++) { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ox = -(b[1] - a[1]) / l * ww, oy = (b[0] - a[0]) / l * ww;
    A2.push([P[k][0] + ox, P[k][1] + oy]); B2.push([P[k][0] - ox, P[k][1] - oy]); ca.push([c0[0], c0[1], c0[2], al]); cb.push([c1[0], c1[1], c1[2], al]); } PIN.tira(A2, B2, ca, cb, orden, 0); };
  for (const off0 of doble ? [-3.5, 3.5] : [0]) {
    const pts = [[], []]; for (let h = 0; h < 2; h++) for (let k = 0; k <= n; k++) { const s = k / n, e = Math.sin(Math.PI * s), off = off0 * e + Math.sin(s * L * 0.1 - t * (10 + 22 * T) + h * Math.PI + sem) * A * e; pts[h].push([x0 + (x1 - x0) * s + nx * off, y0 + (y1 - y0) * s + ny * off]); }
    for (let h = 0; h < 2; h++) cinta(pts[h], w + 1.2, VO, VO, 0.85);
    cinta(pts[1], w * 0.8, mezcla(cq, BLANCO, 0.3), mezcla(cq, VO, 0.35), 1); cinta(pts[0], w, casi && Math.floor(t * 24 + sem) % 2 ? VC : mezcla(VE, BLANCO, 0.25), mezcla(VE, VO, 0.35), 1);
    // los nudos que corren por la cuerda, para que se lea trenzada
    const paso = 16, f0 = ((t * (40 + 90 * T) + sem * 13) % paso + paso) % paso; for (let q = f0; q < L; q += paso) { const s = q / L, e = Math.sin(Math.PI * s), x = x0 + ux * q + nx * off0 * e, y = y0 + uy * q + ny * off0 * e; PIN.mancha(x, y, 3, 3, VE, 0.35 * e, 1.2); } }
  // a punto de romperse late en blanco solo donde va a romper y suelta chispas. Es el aviso del hadrón que viene
  if (casi) { const s = 0.45, x = x0 + (x1 - x0) * s, y = y0 + (y1 - y0) * s, k = 0.5 + 0.5 * Math.sin(t * 30 + sem); PIN.mancha(x, y, 6 + 4 * k, 6 + 4 * k, VC, 0.3 + 0.3 * k, 1.3);
    if (SUENA && azarV() < 0.3) G.part.push({ x: x + CX, y: y + CY, vx: entV(-60, 60), vy: entV(-60, 30), g: 80, v: entV(0.15, 0.3), t: 0, c0: BLANCO, c1: VE, tam: 1 }); }
}
// lo que sale en la pantalla final si te tumba
if (typeof CAUSAS !== 'undefined') Object.assign(CAUSAS, { quarkjet: ['A quark jet ran you over', 'A yellow lane lights up before each dash. Step sideways. The Gluon on its head brakes it.'] });
// Para el cuaderno y la práctica. principal.js cuenta lo que tiene en FICHAS
if (typeof FICHAS !== 'undefined' && !FICHAS.quarkjet) FICHAS.quarkjet = { n: 'Quark Comet', real: 'Quark jet', spr: 'qj15', cuadro: 'qj15_v135_m0',
  practica: { fuerza: 1, n: 3, quien: 'varela',
    que: ['A quark knocked out of a collision. It cannot leave alone.', 'Its string snaps into new quark pairs, and each piece becomes a new particle.'],
    ataca: ['A yellow lane shows its dash. Step sideways, not back along it.', 'Every snap of the string drops a pion, a kaon track or two photons.'],
    mata: ['The Gluon on its head does double and cuts the string. It drops fewer pions.', 'Broken, it leaves the two quarks of its last hadron. Run over them to measure it.'],
    meta: 'Your turn. Measure three quark jets.',
    sale: (x, y, desde) => { const c = desde || { x, y }; let uno = null; qjPareja((t, anti, a) => { const n = engendra(t, x, y, null, anti); if (!uno) uno = n; return n; }, c); return uno; } } };
// Para probar. window.__qj(n) saca n parejas cerca de ti. window.__qjE() saca la estrella
if (typeof window !== 'undefined') { window.__qj = (n) => { const J = G.J; for (let i = 0; i < (n || 1); i++) { const c = { x: clamp(J.x + 6, -20, 20), y: clamp(J.y + (i - 0.5) * 3, -9, 9) }; qjPareja((t, anti) => engendra(t, c.x, c.y, null, anti), c); } };
  window.__qjE = () => { const J = G.J, c = { x: clamp(J.x + 7, -18, 18), y: clamp(J.y, -8, 8) }; qjS().estrellaNiv = -1; qjEstrella((t, anti) => engendra(t, c.x, c.y, null, anti), c); }; }
