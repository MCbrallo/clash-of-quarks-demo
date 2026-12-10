// El kaón con carga.
// Un galgo de luz violeta, alargado y bajo, con cola de estela. Dos núcleos en el lomo, el de abajo de color y el antiextraño con su anillo violeta.
// El contorno lo pone el kit por carga, naranja el K⁺ y azul el K⁻. Corre de pared a pared muy deprisa. Su ataque es su muerte.
// Corre hacia ti, una chispa marca un punto del suelo, al llegar quiebra en ángulo y de ahí sale un muon de verdad (el de ente_muon.js)
// que sigue la carrera por un carril avisado. La flecha del neutrino se va sin verse. Así se veía en las cámaras de burbujas.
// Este archivo tiene tres partes. El dibujo (kcPinta, que usan la ficha y el horneado de los cuadros del atlas), la ficha ente2 y el monstruo de la sala.
// El tipo kaon de TIPOS pasa a ser tipo m9 desde aquí (m9Tipo), así bots.sh, que no carga los ente_*, sigue con el de antes.
'use strict';

// ===================== colores y cifras =====================
// La luz del cuerpo sale del violeta de la extrañeza de la biblia. Más clara que la carne de un gólem, porque es luz
const KCV = (() => { const s = BIBLIA.sabor.s; return { hondo: kitMezcla(s, '#05081c', 0.7), osc: kitMezcla(s, '#0a0630', 0.42), med: kitMezcla(s, '#ffffff', 0.06), cla: kitMezcla(s, '#ffffff', 0.45), bri: kitMezcla(s, '#ffffff', 0.86) }; })();
const KC_CHISPA = ['#fff7d0', '#ffe27a', '#ffb43a'];      // la chispa del suelo, del amarillo de los avisos
const KC_NU = '#c8d0ec';                                  // la flecha del neutrino, como la del kit
// Los canales del PDG 2025. Los dos grandes tal cual. El resto agrupado, con la suma real
const KC_DECAY = [
  { p: 0.6356, productos: ['mu+', 'nu_mu'], rot: 'K⁺ → μ⁺ νμ', canal: 'mu' },
  { p: 0.2067, productos: ['pi+', 'pi0'], rot: 'K⁺ → π⁺ π⁰', canal: 'pp0' },
  { p: 0.0842, productos: ['pi0', 'e+', 'nu_e'], rot: 'K⁺ → π⁰ e⁺ νₑ or π⁰ μ⁺ νμ', canal: 'l3' },
  { p: 0.0734, productos: ['pi+', 'pi+', 'pi-'], rot: 'K⁺ → three pions', canal: 'p3' },
];
function kcSortea(r) { let a = 0; for (let i = 0; i < KC_DECAY.length; i++) { a += KC_DECAY[i].p; if (r < a) return i; } return 0; }
const kcCl = (v, a, b) => Math.max(a, Math.min(b, v));
const kcSuave = (u) => { u = kcCl(u, 0, 1); return u * u * (3 - 2 * u); };
const kcH = (a, b) => { const v = Math.sin(a * 12.9898 + (b || 0) * 78.233) * 43758.5453; return v - Math.floor(v); };

// ===================== el dibujo =====================
// Todo en texeles con el pie en (0, 0) y el hocico a la derecha. Alto de unos 33 texeles, clase pequeño (493,7 MeV, 0,53 protones).
// Los puntos del cuerpo. top marca los del lomo, que se arquean al recoger las patas en el galope
const KCB = {
  cuerpo: [[-21, -17], [-19.5, -21.5, 1], [-15, -23.5, 1], [-7, -25, 1], [3, -24, 1], [8, -24.5, 1], [11.5, -27.5], [16.5, -21], [16.5, -16], [12, -10], [5, -9.5], [0, -11.5], [-6, -17.5], [-10, -19], [-12, -16.5], [-15, -11.5], [-19, -13]],
  cabeza: [[11.5, -27.5], [15, -31.5], [20.5, -33.5], [25, -32], [31.5, -29], [35, -27.2], [34, -25.2], [25.5, -24.5], [19, -22.5], [16.5, -21]],
  oreja: [[18.5, -32.5], [14, -35], [12, -32], [15.5, -31]],
  lomo: [[-18.5, -21.5], [-15, -23], [-7, -24.4], [3, -23.4], [8, -23.9], [11, -26.5], [8, -21.5], [-6, -22], [-15, -20.5]],
  hombro: [8.5, -15.5], hombroL: [6.5, -15.5], cadera: [-14.5, -15.5], caderaL: [-16.5, -15.5], raiz: [-19.5, -19.5], nuc: [-3, -28.2], cuello: [12, -24],
};
// Transforma un punto del cuerpo con la pose. sx estira, arch arquea el lomo, crouch baja el pecho y sube la grupa, bend dobla la mitad de delante (el quiebro)
function kcTr(P) { const sx = P.sx || 1, ar = P.arch || 0, cr = P.crouch || 0, be = P.bend || 0, cb = P.cabeza || 0, cbs = Math.cos(be), sbe = Math.sin(be), pv = [-3, -17];
  return (x, y, top, cab) => { let X = x * sx, Y = y;
    if (top) Y -= ar * 2.2 * Math.max(0, 1 - ((x + 4) / 15) ** 2);
    Y += cr * (x > 0 ? 3.6 * Math.min(1, x / 16) : -2.6 * Math.min(1, -x / 18));
    if (cab && cb) { const ox = 12 * sx, oy = -24 + cr * 2.7, dx = X - ox, dy = Y - oy, c = Math.cos(cb), s = Math.sin(cb); X = ox + dx * c - dy * s; Y = oy + dx * s + dy * c; }
    if (be) { const k = kcSuave((x + 8) / 20), a = be * k, dx = X - pv[0], dy = Y - pv[1], c = Math.cos(a), s = Math.sin(a); X = pv[0] + dx * c - dy * s; Y = pv[1] + dx * s + dy * c; }
    return [X, Y]; }; }
function kcPoli(c, pts) { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
// Una pata en dos tramos. a1 el muslo o el brazo desde la vertical (positivo hacia delante), a2 lo que dobla el segundo tramo
function kcPata(c, j, a1, a2, L1, L2, w, col, pie, trasera) {
  const p1 = [j[0] + L1 * Math.sin(a1), j[1] + L1 * Math.cos(a1)], p2 = [p1[0] + L2 * Math.sin(a1 + a2), p1[1] + L2 * Math.cos(a1 + a2)];
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col;
  if (trasera) { c.lineWidth = w + 2.2; c.beginPath(); c.moveTo(j[0], j[1] - 1); c.lineTo(p1[0], p1[1]); c.stroke(); }      // el muslo, fuerte
  c.lineWidth = w; c.beginPath(); c.moveTo(j[0], j[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
  c.fillStyle = pie; c.fillRect(Math.round(p2[0] - 1), Math.round(p2[1] - 1), 3, 2);      // la pata, hacia delante
  return p2; }
// El galope de doble suspensión del galgo. f de 0 a 1. A 0 va estirado en el aire, a 0,5 recogido en el aire
function kcGalope(f) { const w = 6.2832 * f, s = Math.cos(w);
  const fa = (ph) => { const q = w + ph; return [1.0 * Math.cos(q), 0.2 + 1.2 * Math.max(0, -Math.sin(q))]; };
  const ha = (ph) => { const q = w + 0.4 + ph; return [-1.0 * Math.cos(q) + 0.25, -(0.35 + 1.1 * Math.max(0, Math.sin(q)))]; };
  return { sx: 1 + 0.08 * s, arch: -s * 1.1, bob: -0.6 - 1.3 * Math.cos(2 * w), fd: fa(0), ff: fa(-0.5), hd: ha(0), hf: ha(-0.5), cola: 0.95, sway: Math.sin(w) * 0.12, cabeza: -0.05 * s }; }
const KC_QUIETO = { fd: [0.05, 0.05], ff: [-0.08, 0.1], hd: [0.38, -0.6], hf: [0.25, -0.5], cola: 0.15, bob: 0 };
// Los dos ojos con su expresión. Grandes y oscuros como los de un galgo, con el brillo de la luz
function kcOjos(c, x, y, ojo, t) {
  const ojoUno = (ox, oy, w, h) => { const cerr = ojo === 'cierra' || ojo === 'muere', semi = ojo === 'enfado' || ojo === 'mareo';
    c.fillStyle = '#ffffff'; if (cerr) { c.fillRect(ox, oy + h - 1, w, 1); return; } const hh = semi ? Math.max(1, h - 1) : ojo === 'susto' ? h + 1 : h; c.fillRect(ox, oy + (h - hh), w, hh);
    c.fillStyle = '#14082e'; const px = ojo === 'mareo' ? Math.round(Math.sin(t * 12) + 0.5) : ojo === 'atras' ? 0 : w - 1; c.fillRect(ox + Math.max(0, Math.min(w - 1, px)), oy + (h - hh) + (semi ? 0 : 1), 1, Math.max(1, hh - (semi ? 0 : 1))); };
  ojoUno(x, y, 3, 3); ojoUno(x + 4, y + 1, 2, 2);
  if (ojo === 'enfado') { c.fillStyle = KCV.hondo; c.fillRect(x - 1, y - 1, 4, 1); c.fillRect(x + 3, y - 2, 3, 1); }      // la ceja baja, hacia el hocico
  if (ojo === 'susto') { c.fillStyle = KCV.bri; c.fillRect(x - 1, y - 2, 3, 1); } }
// La chispa del suelo. Marca dónde va a quebrar. k de 0 a 1 es lo que ha crecido
function kcChispa(c, x, y, k, t) { const r = Math.round(1 + 4 * k), lat = Math.floor(t * 18) % 2, R = r + (lat ? 1 : 0);
  c.fillStyle = KC_CHISPA[2]; c.fillRect(x - R, y - 1, 2 * R + 1, 1); c.fillRect(x, y - 1 - R, 1, 2 * R + 1);
  c.fillStyle = KC_CHISPA[1]; c.fillRect(x - r + 1, y - 1, 2 * r - 1, 1); c.fillRect(x, y - r, 1, 2 * r - 1);
  if (k > 0.4) { const d = Math.round(r * 0.6); c.fillStyle = KC_CHISPA[1]; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) c.fillRect(x + a * d, y - 1 + b * d, 1, 1); }
  c.fillStyle = KC_CHISPA[0]; c.fillRect(x - 1, y - 2, 3, 2); }
// Una traza de burbujas, de puntos, como en las placas de las cámaras de burbujas
function kcTraza(c, x0, y0, x1, y1, col, paso, des) { const L = Math.hypot(x1 - x0, y1 - y0); if (L < 1) return; c.fillStyle = col; for (let s = (des || 0) % paso; s <= L; s += paso) c.fillRect(Math.round(x0 + (x1 - x0) * s / L), Math.round(y0 + (y1 - y0) * s / L), 1, 1); }
// La flecha a trazos del neutrino, que no se ve en el detector
function kcFlechaNu(c, x0, y0, ang, L, k) { const ux = Math.cos(ang), uy = Math.sin(ang), l = L * k; c.fillStyle = KC_NU; for (let s = 0; s < l; s += 1) if (Math.floor(s / 3) % 2 === 0) c.fillRect(Math.round(x0 + ux * s), Math.round(y0 + uy * s), 1, 1);
  if (k > 0.2) { const hx = x0 + ux * l, hy = y0 + uy * l; for (const sg of [-1, 1]) for (let s = 1; s <= 3; s++) c.fillRect(Math.round(hx - ux * s + -uy * sg * s * 0.8), Math.round(hy - uy * s + ux * sg * s * 0.8), 1, 1); } }
// Borra texeles a voluntad, para que el cuerpo se deshaga en luz. k de 0 (entero) a 1 (nada)
function kcDeshace(c, k, sem) { if (k <= 0) return; for (let y = -66; y < 16; y += 2) for (let x = -52; x < 52; x += 2) if (kcH(x + sem * 0.13, y) < k) c.clearRect(x, y, 2, 2); }

// El galgo entero. P trae la pose. Pinta en el sistema del kit
function kcCuerpo(c, K, P) { return kcCuerpoLado(c, K, P); }
function kcCuerpoLado(c, K, P) {
  const t = P.t || 0, br = P.brillo || 0, deb = P.debil || 0, tono = (x) => { let q = deb ? kitMezcla(x, BIBLIA.debil, 0.55 * deb) : x; return br ? kitMezcla(q, '#ffffff', br) : q; };
  const T = kcTr(P), L = P.patas || KC_QUIETO, bob = P.bob === undefined ? (L.bob || 0) : P.bob;
  c.save(); c.translate(P.dx || 0, (P.dy || 0) + bob);
  if (P.enc !== undefined) { const e0 = P.ec || [20, -26]; c.translate(e0[0], e0[1]); c.scale(Math.max(0.05, P.enc), Math.max(0.05, P.enc)); c.translate(-e0[0], -e0[1]); }      // se encoge hacia el punto del quiebro
  if (P.rot) { c.translate(0, -16); c.rotate(P.rot); c.translate(0, 16); }
  const pts = (A, cab) => A.map(p => T(p[0], p[1], p[2], cab));
  // patas de detrás de la vista, más oscuras
  kcPata(c, T(...KCB.hombroL), L.ff[0], L.ff[1], 7.5, 7.5, 1.8, tono(KCV.osc), tono(KCV.osc));
  kcPata(c, T(...KCB.caderaL), L.hf[0], L.hf[1], 7.5, 8, 1.8, tono(KCV.osc), tono(KCV.osc), true);
  // la cola, fina, que cae y se curva. Corriendo va recta hacia atrás
  { const r = T(...KCB.raiz), cl = P.cola === undefined ? (L.cola || 0.15) : P.cola, sw = (P.sway || L.sway || 0), a = 1.35 - 1.2 * cl + sw, a2 = a - 0.9 + 0.5 * cl, m = [r[0] - Math.sin(a) * 6.5, r[1] + Math.cos(a) * 6.5], e = [m[0] - Math.sin(a2) * 6, m[1] + Math.cos(a2) * 6];
    c.lineCap = 'round'; c.strokeStyle = tono(KCV.med); c.lineWidth = 2; c.beginPath(); c.moveTo(r[0], r[1]); c.quadraticCurveTo(m[0], m[1], e[0], e[1]); c.stroke();
    c.fillStyle = tono(KCV.bri); c.fillRect(Math.round(e[0]) - 1, Math.round(e[1]) - 1, 2, 2);
    // la estela que sale de la punta de la cola
    const es = P.estela || 0; if (es > 0) { const n = Math.round(3 + 6 * es); for (let i = 1; i <= n; i++) { const q = i / n, x = e[0] - i * 3.2 * (0.6 + es), y = e[1] + Math.sin(t * 9 + i * 1.3) * 1.2 * q, s = q < 0.3 ? 2 : 1; if (kcH(i, Math.floor(t * 12)) < 0.15 + 0.2 * q) continue; c.fillStyle = q < 0.45 ? tono(KCV.bri) : tono(KCV.cla); c.fillRect(Math.round(x) - 1, Math.round(y), s + 2, 1); } } }
  // el cuerpo en tres tonos y un brillo, la luz arriba a la izquierda
  const cu = pts(KCB.cuerpo), ca = pts(KCB.cabeza, 1);
  c.fillStyle = tono(KCV.osc); kcPoli(c, cu); c.fill(); kcPoli(c, ca); c.fill();
  c.save(); kcPoli(c, cu); c.clip(); c.fillStyle = tono(KCV.med); c.translate(-0.8, -1.1); kcPoli(c, pts([[-19, -17], [-18, -21, 1], [-14.5, -22.6, 1], [-7, -24, 1], [3, -23, 1], [8, -23.4, 1], [11, -26], [14.5, -20.5], [14.5, -16], [11, -11.5], [5, -11], [0, -13], [-6, -18.6], [-10, -20], [-12.5, -18], [-15, -13.5], [-18.5, -14.5]])); c.fill(); c.restore();
  c.fillStyle = tono(KCV.cla); kcPoli(c, pts(KCB.lomo)); c.fill();
  // la luz que corre por dentro, de delante atrás. Es energía, no carne
  { c.save(); kcPoli(c, cu); c.clip(); c.fillStyle = tono(KCV.bri); for (let k = 0; k < 3; k++) { const v = P.flujo === undefined ? t * 38 : P.flujo, x = 14 - ((v + k * 11) % 33), y = -19.5 + k * 2.6 - (k === 2 ? 0.5 : 0), q = T(x, y); c.fillRect(Math.round(q[0]), Math.round(q[1]), 4 - (k % 2), 1); } c.restore(); }
  // la cabeza
  c.save(); kcPoli(c, ca); c.clip(); c.fillStyle = tono(KCV.med); c.translate(-0.7, -0.9); kcPoli(c, pts([[12.5, -27], [15.5, -30.6], [20.5, -32.6], [25, -31.2], [31, -28.4], [33.5, -27], [32.5, -26], [25.5, -25.6], [19, -23.6], [16.5, -22.5]], 1)); c.fill(); c.restore();
  c.fillStyle = tono(KCV.cla); kcPoli(c, pts([[15.6, -31.2], [20.5, -33.1], [25, -31.6], [29.5, -29.4], [24.5, -30], [20.5, -31.4], [16.6, -30.2]], 1)); c.fill();
  { const q = T(19.5, -32.4, 0, 1); c.fillStyle = tono(KCV.bri); c.fillRect(Math.round(q[0]), Math.round(q[1]), 2, 1); }
  { const q = T(34.8, -27.3, 0, 1); c.fillStyle = KCV.hondo; c.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 2, 2); }      // la nariz
  { const a = T(26, -25.3, 0, 1), b = T(33, -25.8, 0, 1); c.strokeStyle = tono(KCV.osc); c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }      // la boca
  c.fillStyle = tono(KCV.osc); kcPoli(c, pts(KCB.oreja, 1)); c.fill(); { const q = T(15.5, -33, 0, 1); c.fillStyle = tono(KCV.med); c.fillRect(Math.round(q[0]), Math.round(q[1]), 2, 1); }
  // los dos ojos
  if (P.ojos !== false) { const q = T(21.5, -30.8, 0, 1); kcOjos(c, Math.round(q[0]), Math.round(q[1]), P.ojo || 'normal', t); }
  // los dos núcleos en el lomo. El quark de color y el antiextraño con su anillo violeta, atados por la cuerda verde del gluon
  if (P.nucleos !== false) { const n = T(KCB.nuc[0], KCB.nuc[1], 1), F = P.F || { quarks: ['u', 's̄'] }; const sep = 10 + (P.tension || 0) * 3; K.nucleos(c, F, Math.round(n[0]), Math.round(n[1]), 2.5, sep, t * (P.vibra || 1));
    if (P.latido) { c.fillStyle = '#ffffff'; for (const s of [-1, 1]) c.fillRect(Math.round(n[0] + s * sep / 2) - (s < 0 ? 1 : 0), Math.round(n[1]) - 1, 1, 1); } }
  // patas de delante de la vista
  kcPata(c, T(...KCB.hombro), L.fd[0], L.fd[1], 7.5, 7.5, 2.4, tono(KCV.med), tono(KCV.cla));
  kcPata(c, T(...KCB.cadera), L.hd[0], L.hd[1], 7.5, 8, 2.4, tono(KCV.med), tono(KCV.cla), true);
  { const q = T(-14.5, -16.5); c.fillStyle = tono(KCV.cla); c.fillRect(Math.round(q[0]) - 2, Math.round(q[1]) - 2, 3, 1); }      // el brillo del muslo
  c.restore();
}

// Los parámetros de cada estado de la vitrina y de los cuadros de la sala
function kcPose(e, te, u, t, X) {
  const P = { t, ojo: 'normal', patas: KC_QUIETO };
  if (e === 'pose') { const f = te % 2.4;
    if (f < 1.3) { P.cola = 0.15 + 0.2 * Math.sin(t * 7); P.cabeza = f > 0.5 && f < 1.0 ? -0.12 : 0; P.bob = Math.round(-0.6 * Math.sin(t * 3)); P.latido = Math.floor(t * 6) % 6 === 0; }
    else if (f < 2.0) { const k = kcSuave((f - 1.3) / 0.25) * (1 - kcSuave((f - 1.75) / 0.25)); P.crouch = 0.9 * k; P.patas = { fd: [0.55 * k, 0.45 * k], ff: [0.4 * k, 0.5 * k], hd: [0.38, -0.6], hf: [0.25, -0.5] }; P.cola = 0.15 + 0.9 * k + 0.2 * Math.sin(t * 16) * k; P.ojo = k > 0.5 ? 'atras' : 'normal'; P.cabeza = 0.1 * k; }
    else { P.cola = 0.2 + 0.15 * Math.sin(t * 9); P.ojo = Math.floor(t * 0.7) % 3 === 0 && (t * 0.7) % 1 < 0.15 ? 'cierra' : 'normal'; P.bob = Math.round(-0.6 * Math.sin(t * 3)); } }
  else if (e === 'avanza') { const g = kcGalope(X && X.fase !== undefined ? X.fase : (te / 0.38) % 1); P.patas = g; P.sx = g.sx; P.arch = g.arch; P.bob = g.bob; P.cola = g.cola; P.sway = g.sway; P.cabeza = g.cabeza; P.estela = 0.7; P.ojo = 'normal'; }
  else if (e === 'avisa') { const k = kcSuave(Math.min(1, u * 1.5)); P.crouch = 0.95 * k; P.patas = { fd: [0.6 * k, 0.55 * k], ff: [0.45 * k, 0.6 * k], hd: [0.38 + 0.5 * k, -0.6 - 0.5 * k], hf: [0.25 + 0.5 * k, -0.5 - 0.5 * k] }; P.cola = 0.15 - 0.55 * k + 0.12 * Math.sin(t * 30) * k;
    P.ojo = 'enfado'; P.cabeza = 0.12 * k; P.dx = Math.round(Math.sin(t * 55) * 0.8 * k); P.tension = 0.5 * k; P.vibra = 1 + 2 * k; P.brillo = 0.12 * k * (0.5 + 0.5 * Math.sin(t * 20)); }
  else if (e === 'ataca' || e === 'corre') { const g = kcGalope(X && X.fase !== undefined ? X.fase : (te / 0.24) % 1); P.patas = { fd: [g.fd[0] * 1.2, g.fd[1]], ff: [g.ff[0] * 1.2, g.ff[1]], hd: [g.hd[0] * 1.15, g.hd[1]], hf: [g.hf[0] * 1.15, g.hf[1]] }; P.sx = g.sx * 1.12; P.arch = g.arch; P.bob = g.bob; P.cola = 1.05; P.estela = 1.2; P.ojo = 'enfado'; P.cabeza = 0.06; P.tension = 0.3; }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.5); P.dx = -Math.round(6 * Math.sin(Math.min(1, u * 2.2) * Math.PI / 2) * (1 - u * 0.5)); P.sx = 1 - 0.08 * k; P.rot = -0.12 * k; P.brillo = 0.6 * k; P.ojo = 'susto'; P.patas = { fd: [0.5 * k, 0.6], ff: [0.3, 0.7], hd: [0.38 + 0.3 * k, -0.9], hf: [0.25, -0.7] }; P.cola = 0.6 * k; P.cabeza = -0.2 * k; P.tension = 0.8 * k; P.vibra = 3; }
  else if (e === 'cortado') { const k = 1 - 0.6 * u; P.rot = Math.sin(te * 14) * 0.2 * k; P.dx = Math.round(Math.sin(te * 9) * 2 * k); P.crouch = 0.35; P.patas = { fd: [-0.45 + 0.2 * Math.sin(te * 14), 0.5], ff: [0.5, 0.3], hd: [0.95, -0.4], hf: [0.1, -0.9] }; P.cola = -0.2; P.ojo = 'mareo'; P.cabeza = 0.25 * Math.sin(te * 7); P.tension = 0; }
  else if (e === 'quiebro') { const k = X && X.k !== undefined ? X.k : u; P.bend = -0.62 * kcSuave(k * 2.5); P.sx = 1.12 - 0.12 * k; P.brillo = Math.max(0, 0.9 - k); P.patas = { fd: [0.9, 0.5], ff: [0.7, 0.7], hd: [-0.6, -0.4], hf: [-0.4, -0.5] }; P.cola = 1.1; P.estela = 1.5 * (1 - k); P.ojo = 'susto'; P.tension = 1; P.vibra = 4; }
  return P;
}

// La vitrina. Diez estados. Con o.cuadro pinta un cuadro limpio de la sala para el atlas (lo pide juego/t2_kaon_cuadros.mjs)
const KC_DUR = { nace: 0.8, avanza: 2.28, avisa: 0.8, ataca: 1.1, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1.2, muere: 1.4, pose: 2.4 };
function kcPinta(c, e, te, caja, o) {
  const K = o.kit, u = o.u, t = o.t;
  // En la vitrina que gira (o.vista) el cuerpo sale en su vista, el mismo que hornea los cuadros de la sala
  const kcCuerpo = (cc, KK, P) => (o.vista !== undefined && KC_TH[o.vista] !== undefined ? kcCuerpo3(cc, KK, P, o.vista) : kcCuerpoLado(cc, KK, P));
  if (o.cuadro) return kcCuadro(c, K, o);
  const pinta = (P) => { P.F = o.F; kcCuerpo(c, K, P); };
  if (e === 'nace') {      // sale del destello como una raya de luz que se encoge hasta ser galgo
    const k = kcSuave(u / 0.75), L = Math.round(70 * (1 - k)), y = -16;
    if (u < 0.7) { const al = 1 - u / 0.7; c.fillStyle = KCV.cla; c.fillRect(-Math.round(L / 2) - 4, y - 1, L + 8, 3); c.fillStyle = KCV.bri; c.fillRect(-Math.round(L / 2), y, L, 1); for (let i = 0; i < 6; i++) if (kcH(i, Math.floor(t * 20)) < al) { c.fillStyle = i % 2 ? KCV.bri : KCV.med; c.fillRect(Math.round((kcH(i, 7) - 0.5) * (L + 20)), y - 4 + Math.round(kcH(i, 3) * 8), 2, 1); } }
    if (u > 0.3) { const P = kcPose('pose', 0.2, 0, t); P.sx = 1 + 1.2 * (1 - kcSuave((u - 0.3) / 0.55)); P.brillo = Math.max(0, 1 - (u - 0.3) / 0.6); P.ojo = u > 0.75 ? 'normal' : 'cierra'; pinta(P); if (u < 0.55) kcDeshace(c, 0.45 - (u - 0.3) * 1.6, 3); }
    return; }
  if (e === 'atraviesa') {      // nada de lo que tienes lo atraviesa, pero el estado existe. Una onda de luz le cruza el cuerpo
    const L2 = kcPinta.l || (kcPinta.l = document.createElement('canvas')); L2.width = 104; L2.height = 64; const q = L2.getContext('2d'); q.clearRect(0, 0, 104, 64); q.save(); q.translate(52, 56); kcCuerpo(q, K, Object.assign(kcPose('pose', te, u, t), { F: o.F, ojo: 'susto' })); q.restore();
    const amp = 2.4 * (1 - u) + 0.5; for (let r = 0; r < 64; r += 2) c.drawImage(L2, 0, r, 104, 2, -52 + Math.round(Math.sin(r * 0.5 - t * 26) * amp), r - 56, 104, 2); return; }
  if (e === 'avisa') { pinta(kcPose('avisa', te, u, t)); kcChispa(c, 44, 0, kcSuave(u * 1.3), t); return; }
  if (e === 'ataca' || e === 'transforma' || e === 'muere') { kcQuiebroVit(c, K, e, te, u, t, o); return; }
  const P = kcPose(e, te, u, t); pinta(P);
  if (e === 'cortado') { for (let i = 0; i < 3; i++) { const a = te * 8 + i * 2.094, x = Math.round(23 + Math.cos(a) * 6), y = Math.round(-38 + Math.sin(a) * 2); c.fillStyle = i === 1 ? KC_CHISPA[0] : KC_CHISPA[1]; c.fillRect(x, y, 2, 2); } }
}
// El quiebro de la vitrina. En ataca corre hasta la chispa, quiebra y el muon sigue hacia delante. En transforma la W lo hace quebrar ya y el muon se va hacia atrás.
// En muere quiebra en el centro y los productos con su nombre los pone el kit encima
function kcQuiebroVit(c, K, e, te, u, t, o) {
  const at = e === 'ataca', tr = e === 'transforma', uq = at ? 0.4 : tr ? 0.32 : 0.26;      // cuando quiebra
  const kx = at ? 12 : 0, ky = -15, x0 = at ? -34 : tr ? 0 : -30;      // el punto del quiebro y de dónde viene
  const ang = at ? -0.62 : tr ? Math.PI + 0.55 : -0.7, ux = Math.cos(ang), uy = Math.sin(ang);      // hacia dónde sale el muon
  if (u < uq) {      // corre hasta el punto, o en transforma tiembla mientras la W lo envuelve
    if (tr) { const k = u / uq, P = kcPose('pose', te, u, t); P.debil = 0.4 + 0.6 * k; P.ojo = 'susto'; P.dx = Math.round(Math.sin(t * 60) * k); P.tension = k; P.vibra = 1 + 4 * k; kcCuerpo(c, K, Object.assign(P, { F: o.F }));
      c.fillStyle = BIBLIA.debil; const r = Math.round(26 - 10 * k); for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 4; c.fillRect(Math.round(Math.cos(a) * r), Math.round(-16 + Math.sin(a) * r * 0.6), 2, 2); } return; }
    const k = u / uq, P = kcPose('ataca', te, u, t); P.dx = Math.round(x0 + (kx - x0) * k) - 6; P.F = o.F; kcCuerpo(c, K, P);
    kcTraza(c, x0 - 18, ky + 1, P.dx - 16, ky + 1, KCV.cla, 3, 0); if (at) kcChispa(c, kx + 2, 0, 1, t);
    if (at) for (let i = 0; i < 4; i++) { c.fillStyle = KCV.cla; const y = -8 - i * 6, l = 5 + ((i * 5 + Math.floor(t * 30)) % 7); c.fillRect(P.dx - 30 - l, y, l, 1); }
    return; }
  const v = (u - uq) / (1 - uq);      // después del quiebro
  // la traza del kaón hasta el punto y la del muon desde él. El quiebro seco se ve en el suelo de puntos
  const al = v < 0.75 ? 1 : (1 - v) / 0.25, mx = kx + ux * 60 * kcSuave(v * 1.25), my = ky + uy * 60 * kcSuave(v * 1.25);
  if (al > 0.3 && !tr) kcTraza(c, x0 - 18, ky + 1, kx, ky + 1, KCV.cla, 3, 0);
  if (al > 0.3 && e !== 'muere') kcTraza(c, kx, ky, mx, my, BIBLIA.lepton.mu, 2, 0);
  // el cuerpo se dobla y se deshace en el punto
  if (v < 0.36) { const k = v / 0.36, P = kcPose('quiebro', te, k, t, { k }); P.dx = kx - 6; P.F = o.F; P.enc = 1 - kcSuave(k); P.ec = [6, -15]; P.brillo = 0.35 + 0.65 * k; if (tr) { P.bend = 0.7 * kcSuave(k * 2); P.debil = 1 - k; } kcCuerpo(c, K, P); }
  // el destello seco del quiebro
  if (v < 0.22) { const r = Math.round(3 + 18 * v), cx = kx, cy = ky; c.fillStyle = '#ffffff'; c.fillRect(cx - r, cy, 2 * r + 1, 1); c.fillRect(cx, cy - r, 1, 2 * r + 1); c.fillStyle = KC_CHISPA[0]; c.fillRect(cx - 2, cy - 2, 5, 5); c.fillStyle = tr ? BIBLIA.debil : KC_CHISPA[1]; for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, d = r * 0.7; c.fillRect(Math.round(cx + Math.cos(a) * d), Math.round(cy + Math.sin(a) * d), 1, 1); } }
  if (at && v < 0.4) kcChispa(c, kx + 2, 0, 1 - v * 2.5, t);
  if (e === 'muere') return;      // en la muerte los productos con su nombre los pinta el kit
  // el muon que sigue la carrera, pequeño, con su estela violeta, y la flecha del neutrino que se va por el otro lado
  if (v < 0.85 && typeof vitCuadro === 'function' && typeof M !== 'undefined' && M && M.frames && M.frames.mu15_a3) {
    c.save(); c.translate(Math.round(mx), Math.round(my) + 9); if (ux < 0) c.scale(-1, 1); vitCuadro(c, 'mu15_a' + (3 + Math.floor(t * 16) % 2), 0, 0, 0.62, 0.62, tr ? [0.78, 0.6, 1, 0.3] : null); c.restore(); }
  else if (v < 0.85) { c.fillStyle = BIBLIA.lepton.mu; c.fillRect(Math.round(mx) - 3, Math.round(my) - 3, 6, 6); c.fillStyle = '#ffffff'; c.fillRect(Math.round(mx) - 1, Math.round(my) - 1, 2, 2); }
  kcFlechaNu(c, kx, ky, at ? 0.55 : 0.55, 34, kcSuave(v * 1.6));
}
// Un cuadro limpio de la sala. o.cuadro dice cuál y o.fase, o.giro (grados, morro arriba positivo) y o.k sus parámetros
function kcCuadro(c, K, o) {
  const t = o.t || 0, q = o.cuadro, gi = (o.giro || 0) * Math.PI / 180; let P;
  if (q === 'corre') { P = kcPose('corre', 0, 0, t, { fase: o.fase }); P.estela = 0; P.flujo = o.fase * 33; }
  else if (q === 'quieto') { P = kcPose('pose', 0.2, 0, t); P.cola = 0.15 + 0.25 * Math.sin(o.fase * 6.2832); P.bob = o.fase > 0.5 ? -1 : 0; P.flujo = o.fase * 33; P.latido = o.fase > 0.5; }
  else if (q === 'avisa') { P = kcPose('avisa', 0, o.k, t); P.dx = 0; P.brillo = 0.1 * o.k; }
  else if (q === 'golpe') { P = kcPose('recibe', 0, 0.1, t); P.dx = 0; }
  else if (q === 'mareo') { P = kcPose('cortado', o.fase * 0.45, 0.3, t); P.dx = 0; }
  else if (q === 'quiebro') { P = kcPose('quiebro', 0, o.k, t, { k: o.k }); P.enc = 1 - 0.85 * kcSuave(o.k); P.ec = [8, -16]; P.brillo = 0.3 + 0.6 * o.k; if (o.otro) P.bend = -P.bend; }
  else if (q === 'rompe') { P = kcPose('recibe', 0, 0.05, t); P.dx = 0; P.brillo = 0.4 + 0.6 * o.k; P.nucleos = o.k < 0.3; P.ojo = 'cierra'; }
  else P = kcPose('pose', 0, 0, t);
  P.F = o.F; c.save(); if (o.alza) c.translate(0, -o.alza); if (gi) { c.translate(0, -16); c.rotate(-gi); c.translate(0, 16); }
  if (o.vista !== undefined && KC_TH[o.vista] !== undefined) kcCuerpo3(c, K, P, o.vista); else kcCuerpo(c, K, P);
  c.restore();
  if (q === 'rompe') kcDeshace(c, 0.25 + 0.7 * o.k, 5);
}

// ===================== las cinco vistas en la sala =====================
// El mismo galgo en tres ejes. a es lo lateral (positivo su costado izquierdo), d hacia donde mira (la x de la vista de lado de la ficha) y h la altura.
// th es hacia dónde mira, en grados desde la cámara. 0 de frente (vista 180), 180 de espaldas (vista 0). La de lado va girada 24 grados hacia ti,
// así se ven los dos ojos y el lomo. td inclina el largo del cuerpo en la pantalla, porque la cámara mira desde arriba. Corriendo hacia ti
// la cabeza queda abajo y la grupa arriba, y alejándose al revés. Así de frente y de espaldas se ve el lomo entero con sus dos núcleos.
// Dirección de arte. La de lado a 64, como todos los entes. De frente y de espaldas va girado 30 grados (ladea en KC_VISTAS,
// la sala lo pone en espejo según el lado por el que venía) y el largo se inclina más en la pantalla (td 0,55), así se lee el galgo entero y no un ovillo
const KC_TH = { 180: 30, 135: 48, 90: 64, 45: 132, 0: 150 };
const KC_TD = { 180: 0.55, 135: 0.26, 90: 0.05, 45: -0.26, 0: -0.5 };
function kcVista(V) { const th = KC_TH[V] * Math.PI / 180, co = Math.cos(th), si = Math.sin(th), td = KC_TD[V];
  return { V, co, si, td, p: (a, d, h) => [a * co + d * si, -h - 0.28 * a * si + td * d, -a * si + d * co] }; }      // x, y y z (z mayor, más cerca)
// El perfil del cuerpo y de la cabeza, sacado del dibujo de la ficha (KCB). Arriba, abajo y medio ancho a cada largo
const KC3 = {
  top: [[-21, 17.5], [-19.5, 21.5], [-15, 23.5], [-7, 25], [3, 24], [8, 24.5], [12, 25.5], [16.5, 22]],
  bot: [[-21, 16.5], [-19, 13.5], [-15, 11.5], [-12.5, 15.5], [-10, 18.8], [-6, 17.5], [0, 12], [5, 9.8], [12, 10.5], [15, 13], [16.5, 17]],
  ra: [[-21, 2], [-19, 4], [-15, 5.2], [-11, 3.2], [-7, 3.4], [0, 4.6], [6, 4.8], [12, 4], [16.5, 2.8]],
  htop: [[11, 25.5], [13, 28.5], [15, 31.5], [18, 33.2], [20.5, 33.6], [23, 32.9], [25, 32], [31.5, 29], [35, 27.4]],
  hbot: [[11, 21], [16.5, 21], [19, 22.5], [25.5, 24.4], [33, 25], [35, 26.4]],
  hra: [[11, 2.6], [15, 2.9], [18, 3.5], [21.5, 3.7], [24, 2.8], [28, 2], [32, 1.5], [35, 1]],
};
const kcLerp = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const a = T[i - 1], b = T[i]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
// La pose en tres ejes, con las mismas cifras que kcTr. El quiebro dobla la mitad de delante de lado (sobre el suelo, que es como se ve en una traza) y alza un poco la cabeza, como en la ficha
function kcTr3(P) { const sx = P.sx || 1, ar = P.arch || 0, cr = P.crouch || 0, be = P.bend || 0, cb = P.cabeza || 0;
  return (a, d, h, top, cab) => { const d0 = d; d *= sx;
    if (top) h += ar * 2.2 * Math.max(0, 1 - ((d0 + 4) / 15) ** 2);
    h -= cr * (d0 > 0 ? 3.6 * Math.min(1, d0 / 16) : -2.6 * Math.min(1, -d0 / 18));
    if (cab && cb) { const od = 12 * sx, oh = 24 - cr * 2.7, dd = d - od, dh = h - oh, c = Math.cos(cb), s = Math.sin(cb); d = od + dd * c + dh * s; h = oh - dd * s + dh * c; }
    if (be) { const k = kcSuave((d0 + 8) / 20), y = be * 1.05 * k, pi = be * 0.45 * k, dd = d + 3, c = Math.cos(y), s = Math.sin(y); const a2 = a * c - dd * s, d2 = -3 + a * s + dd * c; a = a2; d = d2;
      const e = d + 3, f = h - 17, cp = Math.cos(pi), sp = Math.sin(pi); d = -3 + e * cp + f * sp; h = 17 - e * sp + f * cp; }
    return [a, d, h]; }; }
// Un tubo de rodajas. Cada rodaja es una elipse en el plano lateral y alto, con su eje lateral girado si el quiebro la tuerce
function kcRodajas(T, Vw, d0, d1, top, bot, ra, cab) { const R = [];
  for (let d = d0; d <= d1 + 1e-6; d += 0.5) { const t = top(d), b = bot(d), r = ra(d); if (t - b < 0.3) continue;
    const A = T(0, d, t, true, cab), B = T(0, d, b, false, cab), Lp = T(1, d, (t + b) / 2, false, cab), C = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2];
    const pc = Vw.p(C[0], C[1], C[2]), pl = Vw.p(Lp[0], Lp[1], Lp[2]), rh = Math.max(0.4, (A[2] - B[2]) / 2);
    R.push({ cx: pc[0], cy: pc[1], z: pc[2], ax: [(pl[0] - pc[0]) * r, (pl[1] - pc[1]) * r], rh, d }); }
  return R; }
// Añade al camino las elipses de las rodajas. k escala, ox y oy mueven, up sube el centro (en partes del alto)
function kcRodPath(c, R, k, ox, oy, up, kh) { kh = kh === undefined ? k : kh;
  for (const s of R) { const cx = s.cx + ox, cy = s.cy + oy - s.rh * (up || 0); c.moveTo(cx + s.ax[0] * k, cy + s.ax[1] * k);
    for (let i = 1; i < 14; i++) { const f = i / 14 * 6.2832, co = Math.cos(f), si = Math.sin(f); c.lineTo(cx + s.ax[0] * k * co, cy + s.ax[1] * k * co - s.rh * kh * si); } c.closePath(); } }
// Un tubo con tres tonos y su luz arriba a la izquierda. Devuelve el camino para recortar
function kcTubo(c, R, tono, cla) {
  c.fillStyle = tono(KCV.osc); c.beginPath(); kcRodPath(c, R, 1, 0, 0, 0); c.fill();
  c.save(); c.beginPath(); kcRodPath(c, R, 1, 0, 0, 0); c.clip();
  c.fillStyle = tono(KCV.med); c.beginPath(); kcRodPath(c, R, 0.84, -0.8, -1.1, 0); c.fill();
  if (cla) { c.fillStyle = tono(KCV.cla); c.beginPath(); kcRodPath(c, R, 0.6, -0.7, -0.4, 0.62, 0.3); c.fill(); }
  c.restore(); }
// Una pata en tres ejes. a1 y a2 como en kcPata, en el plano del largo y el alto
function kcPata3(c, Vw, T, j, a1, a2, L1, L2, w, col, pie, trasera) {
  const J = T(j[0], j[1], j[2]), P1 = [J[0], J[1] + L1 * Math.sin(a1), J[2] - L1 * Math.cos(a1)], P2 = [P1[0], P1[1] + L2 * Math.sin(a1 + a2), P1[2] - L2 * Math.cos(a1 + a2)];
  const q0 = Vw.p(...J), q1 = Vw.p(...P1), q2 = Vw.p(...P2);
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = col;
  if (trasera) { c.lineWidth = w + 2.2; c.beginPath(); c.moveTo(q0[0], q0[1] - 1); c.lineTo(q1[0], q1[1]); c.stroke(); }
  c.lineWidth = w; c.beginPath(); c.moveTo(q0[0], q0[1]); c.lineTo(q1[0], q1[1]); c.lineTo(q2[0], q2[1]); c.stroke();
  const fw = Math.abs(Vw.si) > 0.5 ? 3 : 2; c.fillStyle = pie; c.fillRect(Math.round(q2[0] - (fw === 3 ? 1 : 1)), Math.round(q2[1] - 1), fw, 2); }
// Un ojo. w y h su tamaño, mira hacia dónde va la pupila (1 adelante a la derecha, -1 a la izquierda, 0 al centro)
function kcOjo3(c, ox, oy, w, h, ojo, t, mira) { const cerr = ojo === 'cierra' || ojo === 'muere', semi = ojo === 'enfado' || ojo === 'mareo';
  c.fillStyle = '#ffffff'; if (cerr) { c.fillRect(ox, oy + h - 1, w, 1); return; } const hh = semi ? Math.max(1, h - 1) : ojo === 'susto' ? h + 1 : h; c.fillRect(ox, oy + (h - hh), w, hh);
  c.fillStyle = '#14082e'; const px = ojo === 'mareo' ? Math.round(Math.sin(t * 12) + 0.5) : ojo === 'atras' ? (mira > 0 ? 0 : w - 1) : mira > 0 ? w - 1 : mira < 0 ? 0 : Math.floor((w - 1) / 2);
  c.fillRect(ox + Math.max(0, Math.min(w - 1, px)), oy + (h - hh) + (semi ? 0 : 1), 1, Math.max(1, hh - (semi ? 0 : 1))); }
// El galgo entero en la vista V (0, 45, 90, 135 o 180). Mismo P que kcCuerpo
function kcCuerpo3(c, K, P, V) {
  const t = P.t || 0, br = P.brillo || 0, deb = P.debil || 0, tono = (x) => { let q = deb ? kitMezcla(x, BIBLIA.debil, 0.55 * deb) : x; return br ? kitMezcla(q, '#ffffff', br) : q; };
  const Vw = kcVista(V), co = Vw.co, si = Vw.si, T = kcTr3(P), L = P.patas || KC_QUIETO, bob = P.bob === undefined ? (L.bob || 0) : P.bob, lado = si > 0.25 ? 1 : 0;      // lado, si se ve de costado (el derecho del galgo da a la cámara)
  c.save(); c.translate(P.dx || 0, (P.dy || 0) + bob);
  if (P.enc !== undefined) { const ec = P.ec || [20, -26], e0 = Vw.p(...T(0, ec[0], -ec[1])); c.translate(e0[0], e0[1]); c.scale(Math.max(0.05, P.enc), Math.max(0.05, P.enc)); c.translate(-e0[0], -e0[1]); }
  if (P.rot) { c.translate(0, -16); c.rotate(P.rot); c.translate(0, 16); }
  const pp = (a, d, h, top, cab) => Vw.p(...T(a, d, h, top, cab));
  const cuerpo = kcRodajas(T, Vw, -21, 16.5, (d) => kcLerp(KC3.top, d), (d) => kcLerp(KC3.bot, d), (d) => kcLerp(KC3.ra, d), false);
  const cabeza = kcRodajas(T, Vw, 11, 35, (d) => kcLerp(KC3.htop, d), (d) => kcLerp(KC3.hbot, d), (d) => kcLerp(KC3.hra, d), true);
  const partes = [];
  // las cuatro patas. Delante del cuerpo las de su costado que da a ti y, de frente o de espaldas, las que quedan más cerca
  const pata = (sg, del) => { const a = sg * (del ? 2 : 2.6), d = del ? 8.5 : -14.5, sc = -a * si * 2 + (d + 3) * co * 0.3, cerca = sc >= 0, ang = del ? (sg < 0 ? L.fd : L.ff) : (sg < 0 ? L.hd : L.hf);
    partes.push({ z: sc, pinta: () => kcPata3(c, Vw, T, [a, d, 15.5], ang[0], ang[1], 7.5, del ? 7.5 : 8, cerca ? 2.4 : 1.8, tono(cerca ? KCV.med : KCV.osc), tono(cerca ? KCV.cla : KCV.osc), !del) }); };
  pata(-1, true); pata(1, true); pata(-1, false); pata(1, false);
  // la cola, fina, que cae y se curva. Corriendo va recta hacia atrás. Con su vaivén de lado y la estela que sale de la punta
  partes.push({ z: co < -0.1 ? 3 : -3, pinta: () => { const r = pp(0, -19.5, 19.5), cl = P.cola === undefined ? (L.cola || 0.15) : P.cola, sw = (P.sway || L.sway || 0), a = 1.35 - 1.2 * cl, a2 = a - 0.9 + 0.5 * cl;
    const R0 = T(0, -19.5, 19.5), m3 = [R0[0] + sw * 5, R0[1] - Math.sin(a) * 6.5, R0[2] - Math.cos(a) * 6.5], e3 = [m3[0] + sw * 6, m3[1] - Math.sin(a2) * 6, m3[2] - Math.cos(a2) * 6], m = Vw.p(...m3), e = Vw.p(...e3);
    c.lineCap = 'round'; c.strokeStyle = tono(KCV.med); c.lineWidth = 2; c.beginPath(); c.moveTo(r[0], r[1]); c.quadraticCurveTo(m[0], m[1], e[0], e[1]); c.stroke();
    c.fillStyle = tono(KCV.bri); c.fillRect(Math.round(e[0]) - 1, Math.round(e[1]) - 1, 2, 2);
    const es = P.estela || 0; if (es > 0) { const n = Math.round(3 + 6 * es); for (let i = 1; i <= n; i++) { const q = i / n, w = Vw.p(e3[0], e3[1] - i * 3.2 * (0.6 + es), e3[2] + Math.sin(t * 9 + i * 1.3) * 1.2 * q), s = q < 0.3 ? 2 : 1; if (kcH(i, Math.floor(t * 12)) < 0.15 + 0.2 * q) continue; c.fillStyle = q < 0.45 ? tono(KCV.bri) : tono(KCV.cla); c.fillRect(Math.round(w[0]) - 1, Math.round(w[1]), s + (lado ? 2 : 0), lado ? 1 : 2); } } } });
  // el cuerpo, un tubo de luz con tres tonos, y la luz que corre por dentro de delante atrás
  partes.push({ z: 0, pinta: () => { kcTubo(c, cuerpo, tono, true);
    c.save(); c.beginPath(); kcRodPath(c, cuerpo, 1, 0, 0, 0); c.clip(); c.fillStyle = tono(KCV.bri);
    for (let k = 0; k < 3; k++) { const v = P.flujo === undefined ? t * 38 : P.flujo, d = 14 - ((v + k * 11) % 33), h = 19.5 - k * 2.6 + (k === 2 ? 0.5 : 0), a = lado ? -kcLerp(KC3.ra, d) * 0.5 : (k - 1) * 1.2;
      const n = 4 - (k % 2); for (let s = 0; s < n; s++) { const q = pp(a, d - s * 0.9, h); c.fillRect(Math.round(q[0]), Math.round(q[1]), 1, 1); } }
    { const q = pp(-kcLerp(KC3.ra, -14.5) * (lado ? 0.6 : 0), -14.5, 16.5); c.fillStyle = tono(KCV.cla); c.fillRect(Math.round(q[0]) - 2, Math.round(q[1]) - 2, lado ? 3 : 2, 1); }      // el brillo del muslo
    c.restore(); } });
  // la cabeza. El hocico largo, la oreja doblada hacia atrás, la nariz y los ojos
  partes.push({ z: co > -0.2 ? (co > 0.5 ? 6 : 1.5) : -6, pinta: () => {
    const oreja = (s) => { const pts = [[18.5, 32.5], [14, 35], [12, 32], [15.5, 31]].map(([d, h]) => pp(s * (2.4 + (d < 15 ? 1.2 : 0.4)), d, h - (d < 15 ? 0.6 : 0), false, true)); c.fillStyle = tono(KCV.osc); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill();
      const m = pp(s * 2.6, 15.5, 33, false, true); c.fillStyle = tono(KCV.med); c.fillRect(Math.round(m[0]), Math.round(m[1]), 2, 1); };
    const orejaLejos = (s) => -s * si * 3 + (15 - 22) * co * 0.4 < 0;
    for (const s of [-1, 1]) if (orejaLejos(s)) oreja(s);
    kcTubo(c, cabeza, tono, true);
    { const q = pp(0, 19.5, 33, false, true); c.fillStyle = tono(KCV.bri); c.fillRect(Math.round(q[0]) - (lado ? 0 : 1), Math.round(q[1]), 2, 1); }
    if (co > -0.35) { const q = pp(0, 35, 27.3, false, true); c.fillStyle = KCV.hondo; c.fillRect(Math.round(q[0]) - 1, Math.round(q[1]) - 1, 2, 2); }      // la nariz
    if (lado) { const a = pp(-1.4, 26, 25.3, false, true), b = pp(-1.1, 33, 25.8, false, true); c.strokeStyle = tono(KCV.osc); c.lineWidth = 1; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }      // la boca
    else if (co > 0.3) { const a = pp(-1.1, 33.5, 25.4, false, true), b = pp(1.1, 33.5, 25.4, false, true); c.fillStyle = tono(KCV.osc); c.fillRect(Math.round(Math.min(a[0], b[0])), Math.round(a[1]) + 1, Math.max(2, Math.round(Math.abs(b[0] - a[0]))), 1); }
    if (P.ojos !== false) for (const s of [-1, 1]) { const zn = -s * 0.55 * si + 0.83 * co; if (zn < -0.18) continue; const q = pp(s * 2.4, 22, 30.8, false, true), w = zn > 0.55 && lado ? 3 : zn > 0.15 ? 2 : 1, h = w === 3 ? 3 : 2, mira = lado ? 1 : -s;
      kcOjo3(c, Math.round(q[0]) - (w === 3 ? 1 : w === 2 ? 1 : 0), Math.round(q[1]) - 1, w, h, P.ojo || 'normal', t, mira);
      if (P.ojo === 'enfado' && w > 1) { c.fillStyle = KCV.hondo; c.fillRect(Math.round(q[0]) - 2, Math.round(q[1]) - 2, w + 1, 1); }      // la ceja baja
      if (P.ojo === 'susto' && w > 1) { c.fillStyle = KCV.bri; c.fillRect(Math.round(q[0]) - 2, Math.round(q[1]) - 3, 3, 1); } }
    for (const s of [-1, 1]) if (!orejaLejos(s)) oreja(s); } });
  partes.sort((a, b) => a.z - b.z).forEach(q => q.pinta());
  // los dos núcleos en el lomo, encima de todo porque son lo que brilla. El quark de color detrás y el antiextraño delante, con la cuerda verde del gluon.
  // Van un poco cruzados en el lomo, así de frente y de espaldas no se tapan uno al otro
  if (P.nucleos !== false) { const F = P.F || { quarks: ['u', 's̄'] }, Q = kitColoresQuarks(F.quarks), te = (P.tension || 0) * 1.5, n0 = pp(2.2, -8 - te, 28.2, true), n1 = pp(-2.2, 2 + te, 28.2, true), vb = t * (P.vibra || 1);
    kitCuerda(c, n0[0], n0[1], n1[0], n1[1], vb, 0.3); const pon = (n, q) => kitNucleo(c, n[0], n[1], 2.5, q);
    if (n0[2] < n1[2]) { pon(n0, Q[0]); pon(n1, Q[1]); } else { pon(n1, Q[1]); pon(n0, Q[0]); }
    if (P.latido) { c.fillStyle = '#ffffff'; for (const n of [n0, n1]) c.fillRect(Math.round(n[0]), Math.round(n[1]) - 1, 1, 1); } }
  c.restore();
}

// Lo que se hornea en cada vista con juego/ente_vistas.mjs. Por vista, quieto 2, galope 8, aviso 4 (se agacha), cortado 3, quiebro 4 (se dobla
// y se encoge en el punto) y roto 4. El golpe es por código (tinte y aplastado de m9Spr). Nombres kc15_v<vista>_<estado><i>, como kc15_v135_m3.
// El cuerpo es luz que brilla sola, así que todo el cuadro es emisivo y la normal es plana, como los cuadros de antes.
// El instante t es el mismo en las cinco vistas, así la cuerda y la luz de dentro no saltan al cambiar de vista
const KC_HT = { q: 0, m: 2, a: 10, c: 14, k: 17, kd: 17, x: 21 };
// El quiebro se dobla hacia el costado izquierdo del galgo (k) o hacia el derecho. La sala elige el que va hacia donde sale el muon, con el espejo en cuenta
const KC_VISTAS = { pre: 'kc15', v: [0, 45, 90, 135, 180], lado: 90, ladea: true, n: { q: 2, m: 8, a: 4, c: 3, k: 4, kd: 4, x: 4 }, pases: ['color'], emis: 'todo',
  hornea(v, st, i) { const t = 0.4 + 0.13 * (KC_HT[st] + i), X = (ex) => ({ e: 'pose', te: 0.3, t, extra: ex });
    if (st === 'q') return X({ cuadro: 'quieto', fase: i ? 0.6 : 0 });
    if (st === 'm') return X({ cuadro: 'corre', fase: i / 8 });
    if (st === 'a') return X({ cuadro: 'avisa', k: 0.25 + i * 0.25 });
    if (st === 'c') return X({ cuadro: 'mareo', fase: i / 3 });
    if (st === 'k' || st === 'kd') return X({ cuadro: 'quiebro', k: 0.1 + i * 0.25, otro: st === 'kd' });
    if (st === 'x') return X({ cuadro: 'rompe', k: i / 3 });
    return null; } };

// ===================== la ficha =====================
const KC_FICHA = {
  familia: 'mesones', papel: 'normal', nivel: 3,
  n: 'Kaon Greyhound', real: 'Charged kaon', simbolo: 'K⁺',
  carga: 1, cargaTxt: '+1 or −1', masaMeV: 493.677, vidaS: 1.2380e-8, quarks: ['u', 's̄'], sabor: 's',
  clase: 'pequeno', anti: false, gemelo: null, monstruo: 'kaon', vuela: true, vistas: KC_VISTAS,
  vitrina: { pinta: kcPinta, dur: KC_DUR, estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'] },
  pruebas: {
    foton: { efecto: 'normal', linea: 'Normal damage. It has electric charge, so the Photon can hit it.' },
    gluon: { efecto: 'doble', linea: 'Double damage. It is made of quarks, and the Gluon grabs them.' },
    w: { efecto: 'transforma', linea: 'It decays at once, far from you. A kaon can only decay through the weak force.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: KC_DECAY.map(d => ({ p: d.p, productos: d.productos, rot: d.rot })),
  ficha: {
    lema: 'A particle with a strange quark. Its track suddenly bends when it turns into a muon.',
    que: 'An up quark bound to a strange antiquark. Two times in three it ends as a muon and a neutrino, which no detector sees.',
    dato: 'Kaons that broke into two pions or into three looked like two different particles. Solving that puzzle led in 1957 to the discovery that the weak force treats left and right differently.',
    masaComp: 'half a proton',
    beat: { foton: 'Normal', gluon: 'Strong', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE K⁺ 13. NIGHT 3. HALL C.',
      vis: 'A violet greyhound of light crossed Hall C in under a second. At a spark on the floor its track broke, and a muon ran on.',
      varela: 'Charged kaon. It weighs about half a proton and lives 12 billionths of a second. Almost two times in three it becomes a muon and a neutrino. In a bubble chamber that shows as a track with a sudden kink.',
      souto: 'The Greyhound. Watch the spark on the floor. That is where it decays and the muon runs on. Three at once draw a star. Stand in the middle.',
      tu: (st) => (st.decaidos ? 'I watched ' + st.decaidos + ' kink on their own. ' : 'None has kinked in front of me yet. ') + (st.medidos ? 'Measured ' + st.medidos + '. ' : '') + 'The muon always came out of the spark.',
      frag: { n: 13, arco: 1, noche: 3, sala: 'C', txt: 'Tonight they reached Hall C, the target hall, along the beam pipe. Their tracks kinked at the tungsten target like the bubble chamber photos in Varela\'s office. They are spreading out from Hall B.' },
    },
    physics: [
      ['What it is', 'An up quark and a strange antiquark, about half a proton. Only the weak force can change a strange quark, so it lives 12 billionths of a second.'],
      ['Why the track kinks', 'Most of the time it becomes a muon and a muon neutrino. The neutrino leaves no track, so the charged track seems to turn on its own. At rest the muon always leaves at the same speed.'],
    ],
    hall: [
      ['In the hall', 'It sprints wall to wall. When it turns on you, a spark marks the floor and a yellow lane runs at you. At the spark it kinks and a muon charges down the lane.'],
      ['How to fight it', 'The Gluon does double and cuts the run. The W makes it kink at once, away from you.'],
    ],
    history: { fecha: '1947', quien: 'George Rochester and Clifford Butler', donde: 'University of Manchester', imagen: 'A cloud chamber track that breaks in two',
      txt: ['In 1947 Rochester and Butler found two strange forks among cosmic rays. In one a charged track broke sharply in two. It was a charged kaon.',
        'In 1949 Rosemary Brown saw one split into three pions. Others split into two. In 1956 Lee and Yang guessed why. The weak force can tell left from right, and Wu proved it in 1957.'] },
    rigour: {
      real: ['Its mass, its lifetime and the shares of what it breaks into come from the official particle tables (PDG 2026).', 'The kink is the muon taking the track while the neutrino leaves unseen.', 'Heavy particles called B mesons often break into kaons. Experiments at CERN find them that way.'],
      game: ['It lives seconds here, not 12 billionths of a second. In the game the star always gives three muons. With real kaons that happens only about one time in four.', 'A real kaon does not aim. The spark and the lane are warnings no real decay gives.', 'GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), strange mesons.","G. D. Rochester and C. C. Butler, Nature 160, 855 (1947).","R. Brown, U. Camerini, P. H. Fowler, H. Muirhead, C. F. Powell and D. M. Ritson, Nature 163, 82 (1949).","T. D. Lee and C. N. Yang, Physical Review 104, 254 (1956).","C. S. Wu, E. Ambler, R. W. Hayward, D. D. Hoppes and R. P. Hudson, Physical Review 105, 1413 (1957)."],
};
ente2('kaon', KC_FICHA);
// El K⁻ de la pareja. No sale en el bestiario. Solo da a la sala su borde azul. No lleva marcas de antimateria, como el π⁻ del pión
ente2('kaonmenos', {
  oculto: true, familia: 'mesones', papel: 'normal', nivel: 3, n: 'Kaon Greyhound', real: 'Negative kaon', simbolo: 'K⁻', carga: -1, masaMeV: 493.677, vidaS: 1.2380e-8, quarks: ['s', 'ū'], sabor: 's',
  clase: 'pequeno', anti: false, gemelo: null, monstruo: 'antikaon', cuenta: 'kaon', vuela: true, vistas: KC_VISTAS,      
  vitrina: { pinta: kcPinta, dur: KC_DUR },
  pruebas: KC_FICHA.pruebas,
  decay: KC_DECAY.map(d => ({ p: d.p, productos: d.productos.map(k => ({ 'mu+': 'mu', nu_mu: 'anu_mu', 'pi+': 'pi-', 'pi-': 'pi+', 'e+': 'e', nu_e: 'anu_e' })[k] || k), rot: d.rot.replace('K⁺', 'K⁻').replace('μ⁺ νμ', 'μ⁻ ν̄μ').replace('π⁺ π⁰', 'π⁻ π⁰').replace('π⁰ e⁺ νₑ or π⁰ μ⁺ νμ', 'π⁰ e⁻ ν̄ₑ or π⁰ μ⁻ ν̄μ') })),
  tabs: { rigour: { real: ['The antiparticle of the K⁺, a strange quark and an anti up.'], game: ['Hidden. It only gives the K⁻ its colours in the hall.'] } }, fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), strange mesons."],
});

// ===================== en la sala =====================
// Lo que cuenta como señal cuando la noche busca otra cosa. LHCb busca el mesón B por sus kaones, con carga (B⁺ → J/ψ K⁺) y neutros (B⁰ → J/ψ K⁰ₛ). Lo lee evento() de juego.js
var BUSCA_IGUAL = (typeof BUSCA_IGUAL !== 'undefined' && BUSCA_IGUAL) || {}; BUSCA_IGUAL.kaon0 = 'kaon';
// Tipo propio m9. Fotón normal, Gluon doble, W normal (y la W lo hace quebrar ya). Corre a saltos de pared a pared y su ataque es su muerte.
// vida 5,5 s de media, más corta que la del pión (6), como en la realidad (12,4 ns contra 26 ns). La escala del juego, no la real.
const KCS = { vx: 13, vy: 7, hp: 45, vel: 15, velQ: 17, vida: 5.5, avisa: 0.55, avisaN: 0.4, Lm: 5.5, danoK: 10, danoB: 16, ritmo: 1.6, tel: 0.7, R: 2.2, vS: 20,
  VIO: [0.68, 0.45, 1], CLA: [0.85, 0.75, 1], CH: [1, 0.9, 0.5], PI: [0.85, 0.55, 1], ELE: [0.35, 0.9, 1], MU: [0.69, 0.48, 1] };
if (typeof m9Tipo === 'function') m9Tipo('kaon', { hp: KCS.hp, r: 0.62, vel: KCS.vel, rs: [16, 4], q: 2, alto: 34, an: 4, at: 10, vida: KCS.vida, cd: [1.4, 2.4] }, [1, 2, 1]);
if (typeof CARGA !== 'undefined') CARGA.kaon = 1;
const kcF = (f) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : 'kc15_v90_q0';
// Hacia dónde mira (direcciones). Corriendo y en el quiebro, por su línea. Al avisar, por la línea que va a correr hasta la chispa.
// Parado en la pared te mira a ti, así se le ve la cara entre carrera y carrera. Cortado se queda como estaba
function kcMira(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90;
  if ((m.modo === 'corre' || m.modo === 'quiebro') && m.dir) return dirElige(m, { dx: m.dir[0], dy: m.dir[1], ya: true, hist: 6 });
  if (m.modo === 'avisa' && m.Q) return dirElige(m, { dx: m.Q.P[0] - m.x, dy: m.Q.P[1] - m.y, ya: true, hist: 6 });
  if (m.modo === 'espera') return dirElige(m, { mira: G.J });
  return m.d8 ? m.d8.g : 180; }
// El estado y el número de cuadro en la sala
function kcEstado(m) { const t = G.t;
  if (m.modo === 'cortado') return ['c', Math.floor(t * 7) % 3];
  if (m.modo === 'avisa' && m.Q) return ['a', Math.min(3, Math.floor(clamp((t - m.Q.t0) / Math.max(0.2, Math.min(m.Q.avisa, 0.6)), 0, 0.999) * 4))];
  if ((m.modo === 'corre' || m.modo === 'quiebro') && m.dir) return ['m', Math.floor((((m.dist || 0) / 3.4 + (m.fase || 0)) % 1) * 8)];
  return ['q', Math.floor(t * 2.4 + m.id) % 2]; }
const kcC = (m, st, i, g) => { const C = dirCuadro(KC_VISTAS, g, st, i, 'kc15_v90_q0', (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)); C.f = kcF(C.f); return C; };
const kcS = () => { if (!G.kc15 || G.kc15.g !== G) G.kc15 = { g: G, tQ: -9, estrella: null, hecha: false, nivel: G.niv }; if (G.kc15.nivel !== G.niv) { G.kc15.nivel = G.niv; G.kc15.hecha = false; } return G.kc15; };
const kcRot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
const kcUn = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
const kcDentro = (x, y, mg) => Math.abs(x) < LIM.x - mg && y > LIM.y0 + mg && y < LIM.y1 - mg;
// La traza de lo que corre se guarda para dibujar el quiebro en el suelo, como una foto de cámara de burbujas
function kcRumbo(m, x, y, v) { m.corridas = (m.corridas || 0) + 1; m.modo = 'corre'; m.tm = G.t; m.dest = [x, y]; m.vm = v || KCS.vel; m.dir = kcUn(x - m.x, y - m.y); m.est = 'vive'; }
// Una carrera recta hasta otra pared. Que no te pase por encima, que para eso está el quiebro
function kcCorre(m) { const J = G.J; let mejor = null;
  // la pared es la de lo que ves. La sala es más grande que la pantalla, así que corre de lado a lado de tu vista, sin salirse de ella
  const X0 = Math.max(-LIM.x + 1.5, J.x - KCS.vx), X1 = Math.min(LIM.x - 1.5, J.x + KCS.vx), Y0 = Math.max(LIM.y0 + 1.5, J.y - KCS.vy), Y1 = Math.min(LIM.y1 - 1.5, J.y + KCS.vy);
  for (let i = 0; i < 12; i++) { const lado = azar() < 0.7 ? (m.x > J.x ? 0 : 1) : Math.floor(azar() * 4), x = lado < 2 ? (lado ? X1 : X0) : ent(X0, X1), y = lado < 2 ? ent(Y0, Y1) : (lado === 2 ? Y0 : Y1), L = Math.hypot(x - m.x, y - m.y);
    if (L < (m.corridas ? 8 : 6) || L > (m.corridas ? 30 : 16)) continue; const lejos = distSeg(J.x, J.y, m.x, m.y, x, y); if (lejos < 2.8) continue; mejor = [x, y]; break; }
  if (!mejor) mejor = [m.x > J.x ? X0 : X1, clamp(m.y + ent(-4, 4), Y0, Y1)];
  kcRumbo(m, mejor[0], mejor[1]); }
// El plan del quiebro contra ti. La chispa P a 5,5 m de ti, para que el muon que sale de P te pase por encima. El quiebro de entre 17 y 63 grados
function kcPlan(m) { const J = G.J, S = [m.x, m.y], w = kcUn(J.x - S[0], J.y - S[1]), s0 = azar() < 0.5 ? 1 : -1;
  for (const a of [0.6, 0.8, 0.45, 0.95]) for (const sg of [s0, -s0]) { const b = kcRot([-w[0], -w[1]], sg * a), P = [J.x + b[0] * KCS.Lm, J.y + b[1] * KCS.Lm];
    if (!kcDentro(P[0], P[1], 1.2)) continue; const L = Math.hypot(P[0] - S[0], P[1] - S[1]); if (L < 4.5) continue;
    const d = kcUn(P[0] - S[0], P[1] - S[1]), e = kcUn(J.x - P[0], J.y - P[1]), qu = Math.acos(clamp(d[0] * e[0] + d[1] * e[1], -1, 1)); if (qu < 0.3 || qu > 1.1) continue;
    return { S, P, e, d, ataque: true }; }
  return null; }
// Empieza el aviso. La chispa sale en el suelo, y los dos carriles, el suyo y el del muon
function kcAvisa(m, Q, dur) { m.Q = Object.assign(Q, { t0: G.t, avisa: dur }); m.modo = 'avisa'; m.tm = G.t; m.est = 'ataca'; m.hecho = false; m.q = 0; m.esp = Q.d[0] < 0;
  if (Q.ataque) { kcS().tQ = G.t; SON.carga && SON.carga(dur + 0.3, m.x, m.y); } }
// Su vida se acaba donde esté. Quiebra un poco más allá, hacia donde iba. El muon sale hacia el lado que te queda más lejos
function kcNatural(m) { const J = G.J, d = m.dir || kcUn(azar() - 0.5, azar() - 0.5); let L = 4.5; while (L > 0.6 && !kcDentro(m.x + d[0] * L, m.y + d[1] * L, 1)) L -= 0.5;
  const P = [m.x + d[0] * L, m.y + d[1] * L], cand = [kcRot(d, 0.65), kcRot(d, -0.65)], lejos = (e) => distSeg(J.x, J.y, P[0], P[1], P[0] + e[0] * 14, P[1] + e[1] * 14), e = lejos(cand[0]) > lejos(cand[1]) ? cand[0] : cand[1];
  kcAvisa(m, { S: [m.x, m.y], P, e, d, ataque: false }, KCS.avisaN); }

// El quiebro. La muerte de verdad del kaón, con sus proporciones. por es 'ataque', 'vida', 'w' o 'estrella'
function kcQuiebra(m, por) {
  if (m.muerto) return; const J = G.J, t = G.t, anti = !!m.anti, k = clave(m), P = [m.x, m.y], St = kcS();
  if (m.canalI === undefined) m.canalI = kcSortea(azar());
  let e = m.Q ? m.Q.e : kcUn(J.x - m.x, J.y - m.y), dK = m.Q ? m.Q.d : (m.dir || [1, 0]);
  if (por === 'w') { const lejos = kcUn(m.x - J.x, m.y - J.y); e = kcRot(lejos, (azar() - 0.5) * 0.8); dK = m.dir || kcRot(e, 0.7); }
  m.muerto = true; G.decaidos[k] = (G.decaidos[k] || 0) + 1; G.decaen++;
  if (por === 'w') { marcaW(m); mide(k); G.cambiados[k] = (G.cambiados[k] || 0) + 1; evento(2, '*'); SON.cambia && SON.cambia(m.x, m.y); }
  const D = KC_DECAY[por === 'estrella' ? 0 : m.canalI], cuenta = por === 'w';
  // el destello seco del quiebro
  SON.decae && SON.decae(m.x, m.y); SON.firma && SON.firma('kaon', m.x, m.y); tiembla(por === 'ataque' || por === 'estrella' ? 2 : 1.2); G.destello = Math.max(G.destello, 0.08);
  const p = pies(m.x, m.y, 0.5); chispas(p[0], p[1] - 4, 22, [1, 0.97, 0.8], KCS.CH, 50, 220, Math.atan2(-e[1] * M.SE, e[0]), 0.9, 120, 0.35, 2);
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.4, r0: 4, r1: 46, dur: 0.3, col: KCS.CH, gr: 2 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 0.5, dur: 0.22, col: [1, 0.95, 0.8], r: 36, fz: 2, lf: 0.7 });
  const ele = D.canal === 'l3' && azar() < 0.6;      // de los semileptónicos, 5,07 con electrón y 3,35 con muon
  const rot = D.canal === 'l3' ? (ele ? 'K⁺ → π⁰ e⁺ νₑ' : 'K⁺ → π⁰ μ⁺ νμ') : D.rot, rotS = anti ? rot.replace('K⁺', 'K⁻').replace('μ⁺ νμ', 'μ⁻ ν̄μ').replace('e⁺ νₑ', 'e⁻ ν̄ₑ').replace('π⁺ π⁰', 'π⁻ π⁰') : rot;
  texto(m.x, m.y + 2.6, rotS, D.canal === 'mu' ? KCS.MU : ele ? KCS.ELE : KCS.PI);
  // el neutrino se lleva lo que falta. La flecha sale hacia el otro lado del quiebro
  const nu = por === 'w' ? [-e[0], -e[1]] : kcUn(dK[0] * 1.15 - e[0], dK[1] * 1.15 - e[1]), angNu = Math.atan2(nu[1], nu[0]);
  const sale = (x, y) => [clamp(x, -LIM.x, LIM.x), clamp(y, LIM.y0, LIM.y1)];
  // un muon de verdad que sigue la carrera por el carril avisado. Con la W sale aturdido y lejos de ti
  const muon = () => { const n = engendra('muon', P[0], P[1], null, !anti); if (n.fantasma) return null; n.techo = 0; n.deKaon = t; n.tCambio = t;
    if (por === 'w') { n.atur = 1.1 * J.m.atW; n.deW = t; n.wMarca = t; n.kx = e[0] * 7; n.ky = e[1] * 7; }
    else { n.est = 'ataca'; n.q = TIEMPOS.muon.sale; n.fijo = true; n.dx = e[0]; n.dy = e[1]; n.sx = n.x; n.sy = n.y; n.hecho = false; n.sonado = false; n.cono = null; n.esp = e[0] < 0; n.cd = 2.5; }
    return n; };
  // una traza cargada que sale por el carril y al final es un monstruo vivo (un pión o un positrón)
  const traza = (tipo, an, col, a, dano) => m9Bala({ x: P[0], y: P[1], vx: Math.cos(a) * 24, vy: Math.sin(a) * 24, dur: 0.5, r: 0.9, dano: dano && por !== 'w' ? dano : 0, hecho: !dano || por === 'w', col, traza: true, vidaTraza: 3.5, fuente: 'kaon',
    fin: tipo ? (b) => { const q = sale(b.x, b.y), n = engendra(tipo, q[0], q[1], null, an); if (!n.fantasma) { n.cd = ent(1.4, 2.2); n.tCambio = G.t; if (por === 'w') { n.atur = 1.1 * J.m.atW; n.deW = G.t; } } } : null });
  const fotones = () => { const a = angNu + Math.PI / 2 + (azar() - 0.5) * 0.6; m9Gamma(P[0], P[1], a, 7, null, 0, 'kaon'); m9Gamma(P[0], P[1], a + Math.PI, 7, null, 0, 'kaon'); SON.gamma && SON.gamma(P[0], P[1]); };
  const ae = Math.atan2(e[1], e[0]); let mu = null;
  if (D.canal === 'mu') mu = muon();
  else if (D.canal === 'pp0') { traza('pion', anti, KCS.PI, ae, KCS.danoB); fotones(); }
  else if (D.canal === 'l3') { if (ele) traza('chispa', !anti, KCS.ELE, ae, KCS.danoB - 2); else mu = muon(); fotones(); }
  else { traza('pion', anti, KCS.PI, ae, KCS.danoB); traza(null, !anti, KCS.PI, ae + 0.5, 0); traza(null, anti, KCS.PI, ae - 0.5, 0); }
  flecha(P[0], P[1], angNu, mu, !!mu);
  m12Fin({ t: 'kaon', tipo: 'quiebro', x: P[0], y: P[1], S: m.Q ? m.Q.S : [m.x - dK[0] * 4, m.y - dK[1] * 4], e, dK, mu: mu ? mu.id : 0, canal: D.canal, anti, por, esp: dK[0] < 0, dur: 4, pts: [], g: typeof dirElige === 'function' ? (por === 'ataque' || por === 'estrella' ? dirElige(m, { dx: dK[0], dy: dK[1], ya: true }) : (m.d8 ? m.d8.g : 90)) : 90, d8: m.d8 ? { lr: m.d8.lr } : null });
  if (por === 'estrella' && St.estrella) { St.estrella.n++; if (St.estrella.n === 1) St.estrella.t1 = t;
    if (St.estrella.n >= 2 && t - St.estrella.t1 < 0.15 && !St.estrella.dicho) { St.estrella.dicho = true; const C = St.estrella.C; texto(C[0], C[1] + 4.6, 'Three kinks at once. A star.', AMAR); tiembla(5); G.destello = Math.max(G.destello, 0.4); SON.hito && SON.hito(); } }
}

// La estrella. Tres kaones entran por las paredes, pasan a 2,2 m de ti, quiebran a la vez y sus muones vuelven a pasar a 2,2 m por el otro lado.
// Las seis trazas son los lados de un hexágono alargados, una estrella de seis puntas. En el centro no te toca nada
function kcEstrellaPrueba(dt) {
  const St = kcS(), J = G.J, t = G.t; if (St.hecha || St.estrella) return;
  if (!G.niv || G.niv < 3 || (G.oleada || 0) < 2 || t < 30 || (G.calma > 0) || !epicoLibre('estrella')) return;      /* árbitro común */
  try { const UI = window.__coq && window.__coq.ui; if (UI && UI.practica) return; } catch (err) { }
  if (G.mon.filter(q => !q.muerto).length > 10 || !kcDentro(J.x, J.y, 6.5) || azar() > dt * 0.06) return;
  const C = [J.x, J.y], R = KCS.R, rho = R / Math.cos(Math.PI / 6), b0 = azar() * 6.2832, tk = t + 1.7, planes = [];
  for (let i = 0; i < 3; i++) { const b = b0 + i * 2.0944, r = [Math.cos(b), Math.sin(b)], V = [C[0] + r[0] * rho, C[1] + r[1] * rho], d = kcRot(r, Math.PI / 3), e = kcRot(r, 2 * Math.PI / 3);
    let L = 6; while (L < 12 && kcDentro(V[0] - d[0] * (L + 0.5), V[1] - d[1] * (L + 0.5), 1)) L += 0.5; if (L < 7) return;
    planes.push({ S: [V[0] - d[0] * L, V[1] - d[1] * L], P: V, d, e, L }); }
  St.estrella = { t0: t, tk, C, n: 0, dicho: false }; St.hecha = true; epicoToma('estrella', tk - t + 2.5); const es = G.estres; G.estres = true;
  planes.forEach((Q, i) => { const n = engendra('kaon', Q.S[0], Q.S[1], null, i === 1); if (n.fantasma) return; n.canalI = 0; n.reloj0 = n.reloj = 0; n.estrella = true; n.z = 0.3; n.fase = azar();
    const v = Math.max(KCS.vS, Q.L / Math.max(0.4, tk - t - 1.0)); kcAvisa(n, Object.assign(Q, { ataque: true, v, estrella: true }), Math.max(0, tk - t - Q.L / v)); n.cd = 99; });
  G.estres = es; tiembla(2.5); SON.aviso && SON.aviso(J.x, J.y);
  if (typeof m9Radio === 'function') m9Radio('Three greyhounds. They draw a star. Stand in the middle, it\'s the only quiet spot.', 'souto', 3.5);
}

if (typeof M9 !== 'undefined') M9.kaon = {
  alto0: 0.3,
  get frame0() { return kcF('kc15_v180_q0'); },
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J, St = kcS();
    if (m.canalI === undefined) { m.canalI = kcSortea(azar()); m.reloj0 = m.reloj > 0 ? m.reloj : 0; m.fase = azar(); kcCorre(m); }
    if (m.reloj0 === 0 && m.reloj > 0) m.reloj0 = m.reloj;      // la práctica le da el reloj cuando lo suelta
    m12Radio(m, 'kaon', 'Greyhounds. Watch the spark on the floor. That\'s where it turns and lets a muon go.', 'souto');
    kcEstrellaPrueba(dt);
    m.z = 0.3 + 0.07 * Math.sin(t * 7 + m.id);
    // la fuerza buena le corta la carrera (danaMonstruo le quita el ataque). Se tambalea y pierde el quiebro
    if ((m.modo === 'avisa' || m.modo === 'quiebro') && m.est !== 'ataca') { m.modo = 'cortado'; m.tm = t; m.Q = null; m.estrella = false; m.cd = Math.max(m.cd, 1.6); m.est = 'vive'; }
    if (m.modo === 'cortado') { if (t - m.tm < 0.7) return; kcCorre(m); }
    // el reloj propio, que corre a 1/γ con la luz del juego, como el de todos
    if (m.reloj > 0 && !m.estrella && m.modo !== 'avisa' && m.modo !== 'quiebro') { const v = m.modo === 'corre' ? m.vm || KCS.vel : 0; m.reloj -= dt * Math.sqrt(1 - Math.min(0.97, v * v / (C_LUZ * C_LUZ))); if (m.reloj <= KCS.tel) { kcNatural(m); return; } }
    if (m.modo === 'corre') { const dx = m.dest[0] - m.x, dy = m.dest[1] - m.y, L = Math.hypot(dx, dy), s = Math.min(L, m.vm * dt); m.x += dx / (L || 1) * s; m.y += dy / (L || 1) * s; m.dist = (m.dist || 0) + s; m.esp = m.dir[0] < 0;
      if (L < 0.3) { m.modo = 'espera'; m.tm = t; m.dur = ent(0.35, 0.8); } return; }
    if (m.modo === 'espera') { m.esp = J.x < m.x;
      if (t - m.tm < m.dur) return;
      const libre = !G.mon.some(o => o !== m && !o.muerto && o.t === 'kaon' && (o.modo === 'avisa' || o.modo === 'quiebro'));
      if ((m.cd <= 0 || (m.reloj > 0 && m.reloj < 2.6)) && libre && t - St.tQ > KCS.ritmo && d > 7.5 && d < 24 && (m.reloj <= 0 || m.reloj > 1.3) && !G.fin) { const Q = kcPlan(m); if (Q) { kcAvisa(m, Q, KCS.avisa); return; } }
      kcCorre(m); return; }
    if (m.modo === 'avisa') { if (t - m.Q.t0 >= m.Q.avisa) { m.modo = 'quiebro'; m.tm = t; m.dir = m.Q.d; m.esp = m.Q.d[0] < 0; SON.embiste ? SON.embiste(m.x, m.y) : SON.silbido && SON.silbido(m.x, m.y); } return; }
    if (m.modo === 'quiebro') { const Q = m.Q, dx = Q.P[0] - m.x, dy = Q.P[1] - m.y, L = Math.hypot(dx, dy), v = Q.v || (Q.ataque ? KCS.velQ : KCS.vel), s = Math.min(L, v * dt), x0 = m.x, y0 = m.y;
      m.x += dx / (L || 1) * s; m.y += dy / (L || 1) * s; m.dist = (m.dist || 0) + s;
      if (!m.hecho && distSeg(J.x, J.y, x0, y0, m.x, m.y) < 0.9) { m.hecho = true; danaJugador(KCS.danoK, x0, y0, KCS.VIO, 'kaon'); }
      if (L - s < 0.05) kcQuiebra(m, Q.estrella ? 'estrella' : Q.ataque ? 'ataque' : 'vida'); }
  },
  // lo rompes. Deja sus dos quarks atados, como todo hadrón (la ruta de mata de juego.js, aquí con su propio dibujo)
  mata(m, fuerza) {
    if (fuerza < 2 && (marcado(m) || (m.deW && G.t - m.deW < MARCA_W))) combo(0, m.x, m.y, 1);
    const f = Math.min(3, fuerza === undefined ? 3 : fuerza); m.muerto = true; G.bajas[f]++; G.total++; SON.muerte(false, m.x, m.y); SON.firma && SON.firma('kaon', m.x, m.y);
    if (f < 3) { G.parada = Math.max(G.parada, 0.033); tiembla(1.3); }
    const p = pies(m.x, m.y, m.z || 0); chispas(p[0], p[1] - 16, 16, KCS.CLA, KCS.VIO, 40, 150, -Math.PI / 2, Math.PI, 260, 0.5, 1);
    efecto({ k: 'onda', x: m.x, y: m.y, z: 0.5, r0: 7, r1: 46, dur: 0.35, col: KCS.CLA, gr: 2 });
    const c1 = [QR, QG, QB][Math.floor(azar() * 3)], cols = [c1, ANTI(c1)];
    G.grupos.push({ id: G.id++, f, t: 'kaon', v: undefined, anti: m.anti, x: m.x, y: m.y, t0: G.t, dur: (TABLA[f] && TABLA[f].kaon >= 2 ? 9 : 6.5) + G.J.m.tRec, a0: azar() * 6.283, cog: G.atrae ? G.t : -1, qs: cols.map((c, i) => ({ col: c, anti: !!m.anti || i === 1 })) });
    m12Fin({ t: 'kaon', tipo: 'rompe', x: m.x, y: m.y, z: m.z || 0, esp: !!m.esp, anti: !!m.anti, dur: 0.55, g: m.d8 ? m.d8.g : 180, d8: m.d8 ? { lr: m.d8.lr } : null });
    return true; },
  W(m) { return !m.muerto; },
  transforma(m) { texto(m.x, m.y + 1.8, 'the W makes it kink now', VIOL); kcQuiebra(m, 'w'); return true; },
  botArma() { return 1; },
  botMueve(m, J, huye, huyeRecta) { const Q = m.Q; if (Q && (m.modo === 'avisa' || m.modo === 'quiebro')) { huyeRecta(Q.P[0], Q.P[1], Q.P[0] + Q.e[0] * 14, Q.P[1] + Q.e[1] * 14, 1.9, 6, true); huyeRecta(m.x, m.y, Q.P[0], Q.P[1], 1.3, 3); } return [0, 0]; },
  dibuja(m, S, pon) {
    const t = G.t, g = S(pies(m.x, m.y)), z = m.z || 0;
    const corre = m.modo === 'corre' || m.modo === 'quiebro', E = kcEstado(m), C = kcC(m, E[0], E[1], kcMira(m));      /* las ocho direcciones. El golpe lo pone m9Spr con su tinte */
    // la estela de luz detrás, en la carrera
    if (corre && m.dir) { const a = S(pies(m.x, m.y, z + 0.9)), b = S(pies(m.x - m.dir[0] * 5, m.y - m.dir[1] * 5, z + 0.9)), Lp = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, vx = (a[0] - b[0]) / Lp, vy = (a[1] - b[1]) / Lp, r0 = [a[0] - vx * 26, a[1] - vy * 26];
      fxCapsula(r0[0], r0[1], vx, vy, Lp + (m.modo === 'quiebro' ? 30 : 10), 4, KCS.VIO, m.modo === 'quiebro' ? 0.7 : 0.45, 0.3); foco(a[0] + CX, a[1] + CY, 20, KCS.VIO, 0.9, 0.4, b[0] + CX, b[1] + CY); }
    PIN.mancha(g[0], g[1] - 1, 18, 6, KCS.VIO, 0.22, 1.4);      // su luz en el suelo
    m9Spr(pon, m, C.f, { z, esp: C.esp });
    // la chispa del suelo y los dos carriles. El del kaón a trazos violeta, el del muon amarillo como todos los avisos que pegan
    if (m.modo === 'avisa' || m.modo === 'quiebro') { const Q = m.Q, k = m.modo === 'quiebro' ? 1 : clamp((t - Q.t0) / Math.max(0.2, Q.avisa), 0, 1), P = S(pies(Q.P[0], Q.P[1])), A = S(pies(m.x, m.y)), B = S(pies(Q.P[0] + Q.e[0] * 14, Q.P[1] + Q.e[1] * 14));
      const n = S(pies(Q.P[0] - Q.e[1] * 1.15, Q.P[1] + Q.e[0] * 1.15)), w = Math.hypot(n[0] - P[0], n[1] - P[1]);
      PIN.linea(A[0], A[1], P[0], P[1], 2, KCS.CLA, 0.55 + 0.3 * k, 2, 5, -t * 80);
      fxCarril(P[0], P[1], B[0], B[1], w, Math.max(0.15, k), AMAR, 1);
      kcChispaSala(P, Math.max(0.3, k), t);
      if (Q.estrella && kcS().estrella) { const C = S(pies(kcS().estrella.C[0], kcS().estrella.C[1])); PIN.anillo(C[0], C[1], 0.9 * M.PXM, 1.6, [0.5, 1, 0.6], 0.35 + 0.25 * Math.sin(t * 8)); } }
  },
  // el quiebro en el suelo. Las dos trazas de burbujas con su ángulo, el destello y el cuerpo que se deshace. Y el kaón roto
  finD(f, S, pon) {
    const t = G.t, u = clamp((t - f.t0) / f.dur, 0, 1), P = S(pies(f.x, f.y, 0.05));
    if (f.tipo === 'rompe') { const v = clamp((t - f.t0) / 0.5, 0, 1), p = pies(f.x, f.y, f.z); const C = kcC(f, 'x', Math.min(3, Math.floor(v * 4)), f.g === undefined ? 180 : f.g); if (v < 1) pon({ f: C.f, mx: p[0], my: p[1], alto: 34, ex: 1, ey: 1, esp: C.esp, alfa: 1 - v * 0.6, amb: AMB_S, rs: [16, 4], z: f.z, gx: f.x, gy: f.y, orden: pant(f.x, f.y)[1], ente: { t: 'kaon', anti: f.anti } });
      if (v < 0.4) PIN.mancha(P[0], P[1] - 18, 30 * (1 - v), 24 * (1 - v), KCS.CLA, 1 - v * 2.5, 1.5); return; }
    const al = u < 0.7 ? 1 : (1 - u) / 0.3;
    // la traza del kaón, de puntos, y la del muon que sigue mientras vuela
    const pun = (x0, y0, x1, y1, col, paso, a) => { const L = Math.hypot(x1 - x0, y1 - y0); for (let q = 0; q <= L; q += paso) { const b = S(pies(x0 + (x1 - x0) * q / L, y0 + (y1 - y0) * q / L, 0.05)); PIN.mancha(b[0], b[1], 3.2, 3.2, col, 0.6 * a, 1.4); if (Math.floor(q / paso) % 2) PIN.mancha(b[0], b[1], 1.8, 1.8, BLANCO, 0.5 * a, 1.2); } };
    pun(f.S[0], f.S[1], f.x, f.y, KCS.VIO, 0.5, al);
    if (f.mu) { const n = G.mon.find(o => o.id === f.mu); if (n && !n.muerto && t - f.t0 < 0.7) { f.mx = n.x; f.my = n.y; } }
    else if (f.mx === undefined && f.por !== 'w') { f.mx = f.x + f.e[0] * 6; f.my = f.y + f.e[1] * 6; }
    if (f.mx !== undefined) pun(f.x, f.y, f.mx, f.my, f.canal === 'mu' || f.canal === 'l3' ? KCS.MU : KCS.PI, 0.45, al);
    // el destello seco. Una estrella de luz amarilla que se abre
    if (t - f.t0 < 0.35) { const k = 1 - (t - f.t0) / 0.35, r = 10 + 28 * (1 - k); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.2; PIN.linea(P[0] - Math.cos(a) * r, P[1] - 10 - Math.sin(a) * r * 0.8, P[0] + Math.cos(a) * r, P[1] - 10 + Math.sin(a) * r * 0.8, i % 2 ? 1.4 : 2.2, i % 2 ? KCS.CH : BLANCO, k, 2.2); }
      PIN.mancha(P[0], P[1] - 10, 26 * k + 6, 22 * k + 6, KCS.CH, k, 1.5); foco(P[0] + CX, P[1] + CY - 10, 40, KCS.CH, 1.6 * k, 0.6 * k); }
    // el cuerpo doblado que se deshace en luz
    // el quiebro baja hacia el costado por el que sale el muon. k dobla hacia la izquierda del galgo y en espejo hacia la derecha
    const v = (t - f.t0) / 0.45; if (v < 1) { const p = pies(f.x, f.y, 0.3), iq = Math.min(3, Math.floor(v * 4)), g8 = f.g === undefined ? 90 : f.g, izq = f.dK && f.e ? f.dK[0] * f.e[1] - f.dK[1] * f.e[0] > 0 : true;
      let C = kcC(f, 'k', iq, g8); if (izq === C.esp) C = kcC(f, 'kd', iq, g8); pon({ f: C.f, mx: p[0], my: p[1], alto: 34, ex: 1, ey: 1, esp: C.esp, alfa: 1 - v * 0.5, tinte: f.por === 'w' ? [VIOL[0], VIOL[1], VIOL[2], 0.6 * (1 - v)] : [1, 0.95, 0.8, 0.5 * (1 - v)], amb: AMB_S, rs: [16, 4], z: 0.3, gx: f.x, gy: f.y, orden: pant(f.x, f.y)[1], ente: { t: 'kaon', anti: f.anti } }); }
    // la chispa del suelo se apaga
    if (u < 0.25) kcChispaSala(P, 1 - u * 4, t);
  },
};
// La chispa del suelo en la sala. P en pantalla
function kcChispaSala(P, k, t) { const lat = 0.7 + 0.3 * Math.sin(t * 30), r = (8 + 10 * k) * lat;
  PIN.sombra(P[0], P[1], 16, 7, 0.3 * k); PIN.mancha(P[0], P[1] - 2, 22 * k + 6, 12 * k + 4, KCS.CH, 0.55 * k, 1.5);
  PIN.linea(P[0] - r, P[1] - 2, P[0] + r, P[1] - 2, 2, BLANCO, k, 2.4); PIN.linea(P[0], P[1] - 2 - r * 0.8, P[0], P[1] - 2 + r * 0.5, 2, BLANCO, k, 2.4);
  for (const s of [-1, 1]) PIN.linea(P[0] - r * 0.45, P[1] - 2 - r * 0.35 * s, P[0] + r * 0.45, P[1] - 2 + r * 0.35 * s, 1.2, KCS.CH, 0.8 * k, 2);
  PIN.anillo(P[0], P[1], 10 + 6 * k, 1.4, KCS.CH, 0.5 * k); foco(P[0] + CX, P[1] + CY - 4, 26, KCS.CH, 1.1 * k, 0.4 * k); }

// La ficha vieja del cuaderno sigue con la clave kaon, así el guardado de quien ya vio kaones sigue contando. Textos en inglés para el aviso y la práctica
if (typeof FICHAS !== 'undefined' && FICHAS.kaon) { Object.assign(FICHAS.kaon, { n: 'Kaon Greyhound', real: 'Charged kaon', spr: 'kc15_v135', cuadro: 'kc15_v135_q0', tinte: null, carga: '+1 or -1',
  aviso: 'A spark on the floor marks where it kinks. A muon runs on down the lane. Gluon.',
  practica: { fuerza: 1, n: 3, quien: 'varela',
    que: ['The greyhound is a charged kaon. An up quark bound to a strange antiquark.', 'Two times in three it ends as a muon and a neutrino you never see.'],
    ataca: ['A spark marks the floor and a yellow lane runs at you. Its track bends there.', 'A muon charges down the lane. Step out of it sideways.'],
    mata: ['It is made of quarks. The Gluon does double and cuts its run.', 'The W makes it break at once, away from you.'],
    meta: 'Your turn. Measure three kaons. Run over their quarks.' } }); }
