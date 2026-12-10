// El Bosón Z rehecho, jefe del nivel 1.
// Antes era una bola morada con una cuerda que vibraba y una curva flotando encima. Ahora su cuerpo es el pico de resonancia.
// Una montaña de cristal violeta con la forma de la curva de Breit y Wigner que LEP midió alrededor de 91,19 GeV. Es un sólido de revolución,
// así que desde cualquier lado su silueta es la misma curva. En la cima tiene un solo ojo. En la base, tres ranuras del color de cada neutrino.
// Respira. Su pico se ensancha y se estrecha como una curva que se ajusta. Es neutro y sin color, así que el Fotón y el Gluon lo atraviesan. Solo la W le hace daño.
// Ataca deshaciéndose con las proporciones reales del PDG. Siete de cada diez en chorros de hadrones, dos de cada diez en neutrinos invisibles
// (sin luz, solo tiembla el suelo) y una de cada diez en un par de leptones espalda con espalda.
// Momento épico. Por debajo del 60 % cuenta neutrinos. Tres bandas fantasma barren la sala, una por sabor, y el monitor dibuja las curvas de LEP
// para dos, tres y cuatro neutrinos. Los datos caen en la de tres. Por debajo del 25 % el pico se estrecha y todo llega antes.
// Muere como murió en LEP millones de veces. Treinta desintegraciones con las fracciones del PDG y al final el par de electrones gigante que vio UA1 en 1983.
// Es el primer jefe que ve un jugador nuevo, así que avisa todo y pega poco.
// Tres partes. El dibujo (zPinta, que usan la ficha y el horneado), la ficha ente2 y el jefe en la sala. Todo con prefijo z o Z_ para no chocar con nadie.
// Usa las herramientas j1 de jefe_plomo.js (orbes, zonas, ondas, restos) y jm1 de jefe_higgs.js (golpe de la W y tope de ráfaga).
'use strict';

// ===================== la física =====================
// PDG 2026. Masa 91,1879 ± 0,0020 GeV, anchura 2,4955 ± 0,0023 GeV, invisible 499,3 MeV. Fracciones de la tabla resumen.
const Z_M = 91.1879, Z_G = 2.4955, Z_GNU = 0.4993 / 3;      // la anchura que pone cada neutrino ligero, unos 166 MeV
const zSigma = (E, G2) => { const g = G2 || Z_G; return (g * g / 4) / ((E - Z_M) * (E - Z_M) + g * g / 4); };
// La sección eficaz de hadrones con N neutrinos, relativa al pico con tres. El pico va como 1/Γ² y la forma como Breit y Wigner de anchura Γ_N
const zSigmaN = (E, N) => { const g = Z_G + (N - 3) * Z_GNU; return (Z_G * Z_G / 4) / ((E - Z_M) * (E - Z_M) + g * g / 4); };
const Z_BR = { had: 0.69911, inv: 0.20000, e: 0.033632, mu: 0.033662, tau: 0.033696 };      // suman 1,0001 por el redondeo del PDG
const Z_CANAL = [['jets', Z_BR.had], ['inv', Z_BR.inv], ['lep', Z_BR.e + Z_BR.mu + Z_BR.tau]];
const Z_SAB = ['e', 'mu', 'tau'];

// ===================== el cuerpo =====================
// Texeles. R es el radio de la base y H el alto del pico sobre ella. w es la media anchura de la curva (respira). El cuerpo flota lift sobre el suelo
// y tiene un zócalo de alto T donde van las tres ranuras. N caras de cristal. SIN y COS dan la cámara, un poco desde arriba, como los demás entes (0,28).
const ZB = { R: 56, H: 124, w: 20, lift: 14, T: 10, N: 8, SIN: 0.28, COS: 0.96, BW: 172, BH: 200, OX: 86, OY: 192, ojoH: 0.6, ranura: [-0.64, 0, 0.64] };
ZB.FONDO = ZB.R * ZB.SIN;      // lo que el centro de la base queda por encima del borde de delante, en texeles
// hacia dónde mira, en grados desde la cámara. 0 de frente (vista 180), 180 de espaldas (vista 0). La de lado va girada 26 grados hacia ti
const Z_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
const Z_FICHA_V = 155;      // la ficha y la carta miran a 25 grados, así se leen el ojo y las tres ranuras
const zTh = (V) => (Z_TH[V] !== undefined ? Z_TH[V] : 180 - V);
// la luz viene de arriba a la izquierda y algo de delante, en la pantalla
const Z_LUZ = (() => { const l = Math.hypot(0.72, 0.42, 0.55); return [-0.72 / l, 0.42 / l, 0.55 / l]; })();
// La paleta. Amatista. Del fondo de la sombra al filo blanco. La luz de dentro y las tres ranuras. Los sabores salen de BIBLIA al pintar
const Z_PAL = { som: [16, 6, 42], osc: [40, 16, 98], med: [74, 36, 162], cla: [118, 80, 226], luz: [170, 138, 255], bri: [234, 224, 255], dentro: [214, 186, 255],
  zocalo: [[14, 6, 34], [36, 16, 84], [70, 38, 150], [120, 92, 220]], ojo: { cuenca: [20, 6, 44], blanco: [244, 238, 255], iris: [124, 60, 255], pupila: [255, 255, 255] } };
const zCl = (v, a, b) => Math.max(a, Math.min(b, v));
const zSuave = (u) => { u = zCl(u, 0, 1); return u * u * (3 - 2 * u); };
const zMez = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
const zHx = (s) => { const n = parseInt(s.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const zRgb = (c) => 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')';
const zH = (s, k) => { const v = Math.sin(s * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const zWrap = (a) => { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; };
const zSabCol = (k) => zHx((typeof BIBLIA !== 'undefined' && BIBLIA.lepton[Z_SAB[k]]) || ['#5ae6ff', '#b07aff', '#ff8a3a'][k]);
function zNor(nx, ny, nz) { const l = Math.hypot(nx, ny, nz) || 1; return [(nx / l * 0.5 + 0.5) * 255, (ny / l * 0.5 + 0.5) * 255, (Math.max(0, nz / l) * 0.5 + 0.5) * 255]; }

// ===================== los estados =====================
const Z_DUR = { nace: 0.9, avanza: 2.4, avisa: 1.0, ataca: 0.6, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1.0, muere: 1.6, pose: 3.0 };
const Z_RESPIRA = 2.4;      // el ciclo de la respiración, en segundos
// P lleva todo lo que cambia con el estado. w la media anchura, H el alto, glow la luz de dentro, ojo la expresión, ran la luz de cada ranura,
// carga el pico que se aprieta antes de soltar, crack las grietas al morir, caida cuánto se ha derrumbado, ripple la onda de lo que lo atraviesa
function zParams(e, te, u, o) {
  const X = (o && o.extra) || {}, t = (o && o.t !== undefined) ? o.t : te, V = (X.vista !== undefined ? X.vista : (o && o.vista !== undefined ? o.vista : Z_FICHA_V));
  const P = { vista: V, th: zTh(V), t, H: ZB.H, w: ZB.w, R: ZB.R, lift: ZB.lift, glow: 0.45, pulso: 0.6, ojo: 'normal', ran: [0.5, 0.5, 0.5], carga: 0, flash: 0, wt: 0, crack: 0, caida: 0, ripple: 0, rot: 0, ox: 0, sx: 1, sy: 1, mira: 0 };
  const resp = (per, a) => { const f = Math.sin(te / per * 6.2832); P.w = ZB.w + a * f; P.H = ZB.H - a * 0.5 * f; };
  if (e === 'nace') { const v = zSuave(u / 0.8); P.H = 4 + (ZB.H - 4) * v; P.w = ZB.w * (1.6 - 0.6 * v); P.glow = 1; P.pulso = 1; P.ojo = u < 0.7 ? 'cierra' : 'normal'; P.ran = [v, v, v]; P.lift = ZB.lift * v; }
  else if (e === 'avanza') { resp(Z_RESPIRA, 2); P.lift = ZB.lift + Math.round(1.4 * Math.sin(te * 2.6)); P.glow = 0.45 + 0.1 * Math.sin(te * 2.6); }
  else if (e === 'avisa') { const v = zSuave(u / 0.85); P.carga = v; P.w = ZB.w - 4.5 * v; P.H = ZB.H + 7 * v; P.glow = 0.5 + 0.5 * v; P.pulso = 0.6 + 1.4 * v; P.ojo = 'enfado'; P.ran = [0.5 + 0.5 * v, 0.5 + 0.5 * v, 0.5 + 0.5 * v]; P.ox = u > 0.75 ? Math.round(Math.sin(te * 70)) : 0; }
  else if (e === 'ataca') { const ch = Math.sin(zCl(u / 0.35, 0, 1) * Math.PI), vuelve = zSuave((u - 0.3) / 0.7); P.w = ZB.w + 6 * ch * (1 - vuelve); P.H = ZB.H - 12 * ch * (1 - vuelve); P.flash = ch * (1 - vuelve); P.glow = 1 - 0.5 * vuelve; P.ojo = u < 0.5 ? 'enfado' : 'normal'; }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.6); P.wt = k; P.sx = 1 + 0.05 * k; P.sy = 1 - 0.05 * k; P.ox = -Math.round(3 * k); P.ojo = 'duele'; P.glow = 0.5 + 0.4 * k; }
  else if (e === 'atraviesa') { P.ripple = 2.4 * (1 - u); P.ojo = u < 0.5 ? 'sorpresa' : 'normal'; }
  else if (e === 'cortado') { const k = 1 - 0.5 * u; P.rot = Math.sin(te * 9) * 0.07 * k; P.ox = Math.round(Math.sin(te * 6) * 2 * k); P.ojo = 'mareo'; P.glow = 0.25; P.ran = [0.2, 0.2, 0.2]; }
  else if (e === 'transforma') { const k = Math.sin(u * Math.PI); P.wt = 0.8 * k; P.glow = 0.5 + 0.5 * k; P.ojo = u > 0.2 && u < 0.8 ? 'sorpresa' : 'normal'; P.w = ZB.w + 2 * k; }
  else if (e === 'muere') { P.crack = zSuave(u / 0.35); P.caida = zSuave((u - 0.3) / 0.7); P.glow = 0.7 + 0.3 * P.crack; P.ojo = 'muere'; P.H = ZB.H * (1 - 0.82 * P.caida); P.R = ZB.R * (1 + 0.22 * P.caida); P.w = ZB.w * (1 + 1.6 * P.caida); P.lift = ZB.lift * (1 - P.caida); P.ox = u < 0.3 ? Math.round(Math.sin(te * 60) * 1.4) : 0; }
  else if (e === 'pose') { resp(Z_RESPIRA * 1.25, 1.6); P.ojo = (te % 3) > 2.82 ? 'cierra' : 'normal'; const k = Math.floor(te / 0.75) % 4; P.ran = [0, 1, 2].map(i => (k > i ? 0.95 : 0.35)); P.glow = 0.4 + 0.15 * Math.sin(te * 2.1); }
  for (const k of ['ojo', 'glow', 'ran', 'pulso', 'carga', 'lift']) { if (X[k] !== undefined) P[k] = X[k]; else if (o && o[k] !== undefined) P[k] = o[k]; }      // lo que manda el horneado (hornea.extra llega a o y lo de extra.extra a o.extra)
  return P;
}

// ===================== el dibujo =====================
// Se pinta columna a columna, de delante hacia atrás, como un mapa de alturas (el terreno de los juegos de los noventa). Para cada columna de la pantalla
// se recorre el suelo desde lo más cercano a la cámara, se calcula el alto de la montaña en ese punto y se rellena lo que asoma por encima de lo ya pintado.
// La montaña es la curva de Breit y Wigner girada. Las caras de cristal salen de medir la distancia al eje según la cara (rf = r cos(θ − θc)),
// así las aristas quedan más altas que el centro de cada cara, como un cristal tallado. La luz de cada cara sale de su normal.
const Z_BUF = {};
function zBuf() { if (Z_BUF.c) return Z_BUF; const c = document.createElement('canvas'); c.width = ZB.BW; c.height = ZB.BH; Z_BUF.c = c; Z_BUF.x = c.getContext('2d', { willReadFrequently: true }); Z_BUF.img = Z_BUF.x.createImageData(ZB.BW, ZB.BH); return Z_BUF; }
// La curva y su pendiente. Alto 0 en el borde de la base
function zPerfil(P) { const w2 = P.w * P.w, L0 = 1 / (1 + P.R * P.R / w2), k = P.H / (1 - L0);
  return { f: (r) => k * (1 / (1 + r * r / w2) - L0), d: (r) => { const q = 1 + r * r / w2; return -k * 2 * r / (w2 * q * q); }, rDe: (h) => { const L = L0 + h / k; return L >= 1 ? 0 : P.w * Math.sqrt(1 / L - 1); }, k, L0 }; }
// De un punto del cuerpo (ox lateral, oy hacia donde mira, h alto) a la pantalla, con el pie en (0, 0). Devuelve x, y y z (mayor, más cerca)
// El pie del cuadro es el borde de delante de la base, lo más bajo del dibujo. El centro de la montaña queda R·SIN más arriba (ZB.FONDO)
function zProy(P, ox, oy, h) { const th = P.th * Math.PI / 180, co = Math.cos(th), si = Math.sin(th), u = ox * co + oy * si, s = -ox * si + oy * co; return [u * P.sx, (-h * ZB.COS + s * ZB.SIN - P.lift - ZB.FONDO) * P.sy, s]; }
function zRender(P, pase) {
  const B = zBuf(), D = B.img.data, W = ZB.BW, Hh = ZB.BH, OX = ZB.OX, OY = ZB.OY, em = pase === 'emis', nr = pase === 'nor';
  D.fill(0); const pf = zPerfil(P), th = P.th * Math.PI / 180, co = Math.cos(th), si = Math.sin(th), R = P.R, N = ZB.N, paso = 2 * Math.PI / N, PA = Z_PAL;
  const cs = [0, 1, 2].map(zSabCol), L = Z_LUZ, t = P.t, glowC = PA.dentro;
  const put = (x, y0, y1, c, a) => { for (let y = Math.max(0, y0); y < Math.min(Hh, y1); y++) { const i = (y * W + x) * 4; D[i] = c[0]; D[i + 1] = c[1]; D[i + 2] = c[2]; D[i + 3] = a === undefined ? 255 : a; } };
  // los anillos de luz que suben por dentro. pulso dice cuántos y cuánto brillan
  const sube = (h) => { let g = 0; for (let k = 0; k < 3; k++) { const hp = ((t * 0.42 * (0.7 + 0.5 * P.pulso) + k / 3) % 1) * P.H; g = Math.max(g, Math.max(0, 1 - Math.abs(h - hp) / 4.5)); } return g * Math.min(1, 0.35 + 0.5 * P.pulso); };
  // el color de un trozo de superficie. nX, nU y nV son la normal en la pantalla (derecha, arriba y hacia quien mira)
  const tono = (nX, nU, nV, h, rr, arista, vena, impar) => {
    const l = Math.hypot(nX, nU, nV) || 1, d = (nX * L[0] + nU * L[1] + nV * L[2]) / l;
    if (nr) return zNor(nX, nU, nV);
    const ancho = Math.max(1, pf.rDe(Math.max(0, h))), dentro = zCl(1 - rr / (ancho * 0.6), 0, 1) * (0.3 + 0.7 * zCl(h / P.H, 0, 1)) * P.glow, alma = zCl(1 - rr / Math.max(1.6, ancho * 0.16), 0, 1) * zCl(h / (P.H * ZB.ojoH * 0.9), 0, 1) * (0.5 + 0.5 * P.glow), g = Math.min(1, dentro * 1.1 + alma + sube(h) * (0.4 + 0.6 * dentro) + vena);      // alma es la columna de luz que sube por dentro hasta el ojo
    if (em) return g > 0.5 ? [255, 255, 255] : [0, 0, 0];
    let c = d > 0.7 ? PA.luz : d > 0.4 ? PA.cla : d > 0.08 ? PA.med : d > -0.3 ? PA.osc : PA.som;
    if (impar) c = zMez(c, PA.som, 0.16);      // las caras pares e impares no reflejan igual. Así se lee el cristal tallado
    if (arista && d > 0.4) c = d > 0.72 ? PA.bri : PA.luz;
    if (P.H > 20 && h > 2 && h % 20.5 < 0.85 && !arista && d > 0.05) c = zMez(c, PA.som, 0.22);      // líneas de nivel, como en un mapa de alturas. Dan el volumen sin degradados
    c = zMez(c, glowC, g * 0.72); if (P.flash) c = zMez(c, PA.bri, 0.6 * P.flash); if (P.wt) c = zMez(c, [199, 155, 255], 0.5 * P.wt);
    return c; };
  for (let x = 0; x < W; x++) {
    const u = (x + 0.5 - OX) / P.sx; if (Math.abs(u) >= R) continue; let yb = 1e9;
    const sF = Math.sqrt(R * R - u * u);
    // el zócalo de delante, con las tres ranuras
    { const ox = u * co - sF * si, oy = u * si + sF * co, az = Math.atan2(ox, oy), n = [Math.sin(az), Math.cos(az)], nu = n[0] * co + n[1] * si, ns = -n[0] * si + n[1] * co;
      const yT = Math.round((sF * ZB.SIN - P.lift - ZB.FONDO) * P.sy + OY), yB = Math.round((ZB.T * ZB.COS + sF * ZB.SIN - P.lift - ZB.FONDO) * P.sy + OY);
      for (let y = yT; y < yB; y++) { const hz = -(y - yT) / Math.max(1, yB - yT) * ZB.T; let c, a = 255;
        let k = -1; for (let j = 0; j < 3; j++) if (Math.abs(zWrap(az - ZB.ranura[j])) * R < 3.1 && hz < -1.6 && hz > -ZB.T + 1.6) k = j;
        if (k >= 0) { const I = P.ran[k]; c = nr ? zNor(0, 0, 1) : em ? (I > 0.3 ? [255, 255, 255] : [0, 0, 0]) : (I > 0.75 && Math.abs(hz + ZB.T / 2) < 1.2 ? zMez(cs[k], [255, 255, 255], 0.5) : zMez(PA.zocalo[0], cs[k], 0.45 + 0.55 * I)); }
        else { const l = Math.hypot(nu, ns * ZB.COS), d = (nu * L[0] + ns * ZB.COS * L[2]) / (l || 1); c = nr ? zNor(nu, -ns * ZB.SIN, ns * ZB.COS) : em ? [0, 0, 0] : y === yT ? PA.zocalo[3] : PA.zocalo[d > 0.35 ? 2 : d > -0.1 ? 1 : 0];
          if (!nr && !em && P.wt) c = zMez(c, [199, 155, 255], 0.5 * P.wt); }
        put(x, y, y + 1, c, a); }
      yb = yT; }
    // la montaña, de delante hacia atrás
    for (let s = sF; s > -sF; s -= 0.5) {
      const r = Math.hypot(u, s); if (r >= R) continue;
      const ox = u * co - s * si, oy = u * si + s * co, az = Math.atan2(ox, oy), tc = Math.round(az / paso) * paso, dl = zWrap(az - tc), rf = r * Math.cos(dl);
      let h = pf.f(rf); if (h < 0) h = 0;
      if (P.caida > 0) { const ro = zH(Math.round(az * 3), 7) * 0.5 + zH(Math.round(rf / 6), 3) * 0.5; h *= 1 - 0.25 * P.caida * ro; }      // al derrumbarse la montaña se hace escombro, desigual
      const yT = Math.round((-h * ZB.COS + s * ZB.SIN - P.lift - ZB.FONDO) * P.sy + OY); if (yT >= yb) continue;
      const fd = pf.d(rf), nox = -fd * Math.sin(tc), noy = -fd * Math.cos(tc), nh = 1, nu = nox * co + noy * si, ns = -nox * si + noy * co;
      const nX = nu, nU = -ns * ZB.SIN + nh * ZB.COS, nV = ns * ZB.COS + nh * ZB.SIN;
      const arista = r > 5 && h < P.H * 0.93 && (Math.PI / N - Math.abs(dl)) * r < 0.85;
      // las grietas de la muerte, venas de luz que bajan desde el ojo
      let vena = 0; if (P.crack > 0) { const q = Math.abs(zWrap(az * 1.0 + 0.35 * Math.sin(h * 0.21 + az * 3))), sal = zH(Math.round(az * 5 + 9), 2); if (q < 0.05 + 0.04 * P.crack && sal < 0.6 && h > P.H * (1 - P.crack)) vena = P.crack; if (Math.abs(zWrap(az * 2.5 + h * 0.08)) < 0.035 * P.crack) vena = Math.max(vena, P.crack * 0.8); }
      const c = tono(nX, nU, nV, h, Math.abs(u), arista, vena, Math.round(az / paso) % 2 !== 0);
      put(x, yT, yb, c); yb = yT;
    }
  }
  B.x.putImageData(B.img, 0, 0);
  return B.c;
}
// El ojo. Uno solo, en la cara de delante a siete décimas del alto. Una almendra de luz con el iris violeta y la pupila blanca, que es el polo de la curva.
// Se pinta encima del cuerpo, solo si da a la cámara, y se estrecha al girar. Encima, la ceja de cristal
function zOjoGeo(P) { const pf = zPerfil(P), h = P.H * ZB.ojoH, r = pf.rDe(h), fd = pf.d(r), th = P.th * Math.PI / 180, nV = (Math.cos(th) * -fd) * ZB.COS + 1 * ZB.SIN, l = Math.hypot(fd, 1);
  const c = zProy(P, 0, r, h), a = zProy(P, -Math.sin(0.62) * r, Math.cos(0.62) * r, h), b = zProy(P, Math.sin(0.62) * r, Math.cos(0.62) * r, h);
  return { c, a, b, ve: nV / l, ancho: Math.abs(b[0] - a[0]), h, r }; }
function zOjo(c, P, pase) {
  if (P.caida > 0.3) return; const O = zOjoGeo(P); if (O.ve < 0.12 || O.ancho < 2.5) return;
  const em = pase === 'emis', nr = pase === 'nor', PA = Z_PAL.ojo, o = P.ojo, x = O.c[0] + P.ox, y = O.c[1], hw = Math.max(1.5, O.ancho * 0.62), hh = 4.4, xi = x + zCl((O.b[0] - O.a[0]) > 0 ? 0 : 0, -1, 1);
  const alm = (k, ab) => { c.beginPath(); c.moveTo(x - hw * k, y); c.quadraticCurveTo(x, y - hh * k * ab * 1.7, x + hw * k, y); c.quadraticCurveTo(x, y + hh * k * 1.2, x - hw * k, y); c.closePath(); };
  if (nr) { c.fillStyle = 'rgb(128,128,255)'; alm(1.15, 1); c.fill(); return; }
  // la cuenca, un hueco oscuro tallado en el cristal
  if (!em) { c.fillStyle = zRgb(PA.cuenca); alm(1.32, 1.1); c.fill(); }
  if (o === 'cierra' || o === 'muere') { c.fillStyle = em ? (o === 'muere' ? '#fff' : '#000') : zRgb(o === 'muere' ? [255, 236, 255] : Z_PAL.luz); c.fillRect(Math.round(x - hw * 0.8), Math.round(y), Math.round(hw * 1.6), 1); return; }
  const ab = o === 'enfado' ? 0.55 : o === 'duele' ? 0.35 : o === 'sorpresa' ? 1.35 : 1;
  c.fillStyle = em ? '#fff' : zRgb(PA.blanco); alm(1, ab); c.fill();
  if (o === 'mareo') { const k = Math.floor(P.t * 10) % 4; c.fillStyle = em ? '#fff' : zRgb(PA.iris); c.fillRect(Math.round(x - 2 + (k % 2) * 3), Math.round(y - 1 + (k >> 1)), 2, 2); return; }
  // el iris mira un poco hacia donde mira el cuerpo, y la pupila blanca es lo que más brilla
  const ix = Math.round(x + P.mira * hw * 0.3), ir = Math.max(1.6, Math.min(3.4, hw * 0.42)) * (o === 'sorpresa' ? 0.8 : 1);
  c.save(); alm(1, ab); c.clip(); c.fillStyle = em ? '#fff' : zRgb(PA.iris); c.beginPath(); c.arc(ix, y + 0.3, ir, 0, 6.2832); c.fill(); c.restore();
  if (!em) { c.fillStyle = zRgb(PA.pupila); c.fillRect(ix - 1, Math.round(y - 1), 2, 2); c.fillStyle = zRgb(Z_PAL.bri); c.fillRect(ix + 1, Math.round(y - 2), 1, 1); }
  // la ceja, un saliente de cristal claro. Enfadado baja en V hacia el centro
  if (!em) { c.strokeStyle = zRgb(o === 'enfado' ? Z_PAL.bri : Z_PAL.luz); c.lineWidth = 1.2; c.beginPath(); const yc = y - hh * (o === 'sorpresa' ? 2.2 : 1.75); if (o === 'enfado') { c.moveTo(x - hw * 1.3, yc - 2); c.lineTo(x, yc + 1.5); c.lineTo(x + hw * 1.3, yc - 2); } else { c.moveTo(x - hw * 1.25, yc + 1); c.quadraticCurveTo(x, yc - 1.5, x + hw * 1.25, yc + 1); } c.stroke(); }
}
// Al derrumbarse saltan esquirlas de cristal. Triángulos, para que el contorno del kit no las vuelva cruces
function zEsquirlas(c, P, pase) {
  if (P.caida <= 0.22) return; const em = pase === 'emis', nr = pase === 'nor', k = (P.caida - 0.22) / 0.78;
  for (let i = 0; i < 16; i++) { const a = zH(i, 1) * 6.2832, sg = Math.cos(a) < 0 ? -1 : 1, v = 26 + zH(i, 2) * 40, h0 = ZB.H * (0.35 + 0.55 * zH(i, 3)), x = sg * (8 + 10 * zH(i, 6)) + Math.cos(a) * v * k * 1.3, y = -h0 * (1 - 0.6 * k) - Math.abs(Math.sin(a)) * 26 * k + 70 * k * k - ZB.lift - ZB.FONDO; s = 2.5 + zH(i, 4) * 3.5, g = zH(i, 5) * 6 + k * 9;
    c.fillStyle = nr ? 'rgb(100,170,230)' : em ? (i % 3 ? '#000' : '#fff') : zRgb(i % 3 ? (i % 2 ? Z_PAL.cla : Z_PAL.med) : Z_PAL.bri);
    c.beginPath(); c.moveTo(x + Math.cos(g) * s, y + Math.sin(g) * s); c.lineTo(x + Math.cos(g + 2.3) * s, y + Math.sin(g + 2.3) * s); c.lineTo(x + Math.cos(g + 4.1) * s * 0.7, y + Math.sin(g + 4.1) * s * 0.7); c.closePath(); c.fill(); }
}
// Destellos del cristal. Cuatro puntos fijos de la superficie que brillan por turnos en las caras de la luz. Una cruz pequeña de trazos, no un píxel suelto
const Z_BRILLOS = [[-0.85, 0.42], [-0.35, 0.72], [-1.3, 0.25], [0.5, 0.55]];
function zDestellos(c, P, pase) {
  if (pase === 'nor' || P.caida > 0.2) return; const pf = zPerfil(P), em = pase === 'emis';
  Z_BRILLOS.forEach(([az, hf], i) => { const k = Math.max(0, Math.sin(P.t * 2.3 + i * 1.9)); if (k < 0.55) return; const h = P.H * hf, r = pf.rDe(h) * 0.98, th = P.th * Math.PI / 180, ve = Math.cos(az + th); if (ve < 0.2) return;
    const q = zProy(P, Math.sin(az) * r, Math.cos(az) * r, h), x = Math.round(q[0] + P.ox), y = Math.round(q[1]), L = k > 0.85 ? 2 : 1; c.fillStyle = em ? '#ffffff' : zRgb(Z_PAL.bri); c.fillRect(x - L, y, 2 * L + 1, 1); c.fillRect(x, y - L, 1, 2 * L + 1); });
}
// Lo que llama el kit. c es el lienzo pequeño, con el pie en (0, 0)
function zPinta(c, e, te, caja, o) {
  const X = (o && o.extra) || {}, P = zParams(e, te, o.u, o), pase = X.pase || (X.extra && X.extra.pase) || 'color';
  const buf = zRender(P, pase);
  c.save(); c.translate(0, 0); c.rotate(P.rot);
  if (P.ripple) { for (let y = 0; y < ZB.BH; y++) { const dx = Math.round(Math.sin(y * 0.45 - P.t * 30) * P.ripple); c.drawImage(buf, 0, y, ZB.BW, 1, -ZB.OX + dx + P.ox, y - ZB.OY, ZB.BW, 1); } }
  else c.drawImage(buf, -ZB.OX + P.ox, -ZB.OY);
  zOjo(c, P, pase); zEsquirlas(c, P, pase); zDestellos(c, P, pase);
  c.restore();
}
// Dónde caen el ojo y las tres ranuras en cada vista, en texeles desde el pie y sin espejo, para la luz que pinta la sala encima
const Z_VV = {};
function zVistaPuntos(V) {
  if (Z_VV[V]) return Z_VV[V]; const P = zParams('avanza', 0, 0, { vista: V }), O = zOjoGeo(P), th = P.th * Math.PI / 180;
  const ran = ZB.ranura.map(a => { const ox = Math.sin(a) * ZB.R, oy = Math.cos(a) * ZB.R, q = zProy(P, ox, oy, -ZB.T / 2); return { x: q[0], y: q[1], ve: Math.cos(a + th) }; });
  return (Z_VV[V] = { ojo: { x: O.c[0], y: O.c[1], ve: O.ve }, ran, cima: zProy(P, 0, 0, P.H) });
}

// ===================== las ocho direcciones en la sala =====================
// Cinco vistas dibujadas con zPinta y horneadas con juego/ente_vistas.mjs. Las otras tres en espejo. Por vista, respira 4, aviso y suelta 6 y derrumbe 4.
// Flota y se desliza, así que respirar es su andar. El golpe de la W y la entrada van por código (tinte de m9Spr y escala). Nombres z15_v<vista>_<estado><i>.
const Z_VISTAS = { pre: 'z15', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 4, a: 6, r: 4 },
  hornea(v, st, i) {
    const fijo = { ojo: 'normal', ran: [0.45, 0.45, 0.45] };
    if (st === 'q') return { e: 'avanza', te: i / 4 * Z_RESPIRA, t: i * 0.33, extra: Object.assign({ lift: ZB.lift }, fijo) };
    if (st === 'a') return i < 4 ? { e: 'avisa', te: [0.18, 0.4, 0.62, 0.84][i] * Z_DUR.avisa, t: i * 0.25, extra: { ran: [0.8, 0.8, 0.8] } } : { e: 'ataca', te: [0.05, 0.2][i - 4] * Z_DUR.ataca, t: 1 };
    if (st === 'r') return { e: 'muere', te: [0.18, 0.42, 0.66, 0.92][i] * Z_DUR.muere, t: i * 0.3 };
    return null; } };

// ===================== la ficha =====================
const Z_FICHA = {
  familia: 'quarks', papel: 'jefe', nivel: 1,
  n: 'The Mountain', real: 'Z boson', simbolo: 'Z⁰',
  carga: 0, masaMeV: 91187.9, vidaS: 2.64e-25, quarks: [], sabor: null,
  clase: 'jefe', anti: false, gemelo: null, monstruo: 'jefeZ', vuela: true, vistas: Z_VISTAS,
  vitrina: { pinta: zPinta, estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'], dur: Z_DUR },
  pruebas: {
    foton: { efecto: 'inmune', linea: 'Immune. It has no electric charge, so the Photon goes straight through.' },
    gluon: { efecto: 'inmune', linea: 'Immune. It has no colour, so the Gluon has nothing to grab.' },
    w: { efecto: 'doble', linea: 'Strong. Only the weak force acts on it, and the W and the Z act on each other.' },
    z: { efecto: 'atraviesa', linea: 'It passes through. In the Standard Model a Z cannot act directly on another Z.' },
  },
  decay: [{ p: 0.69911, productos: ['q', 'qbar'], rot: 'Z → q q̄, hadrons' }, { p: 0.20000, productos: ['nu', 'anu'], rot: 'Z → ν ν̄, invisible' },
    { p: 0.033632, productos: ['e', 'e+'], rot: 'Z → e⁺ e⁻' }, { p: 0.033662, productos: ['mu', 'mu+'], rot: 'Z → μ⁺ μ⁻' }, { p: 0.033696, productos: ['tau', 'tau+'], rot: 'Z → τ⁺ τ⁻' }],
  ficha: {
    lema: 'The neutral carrier of the weak force.',
    que: 'It carries the weak force and has no charge. It weighs as much as 97 protons and breaks up almost at once.',
    dato: 'About one Z in five decays into neutrinos that no detector sees. Measuring how often this happens showed there are exactly three kinds of light neutrino.',
    masaComp: '97 protons',
    beat: { foton: 'Immune', gluon: 'Immune', w: 'Strong', z: 'Immune' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE Z⁰ 06. NIGHT 1. HALL B.',
      vis: 'At the end of the first night a mountain of violet glass rose out of the floor. It had one eye.',
      varela: 'Z boson. It weighs about 97 protons and lasts about 2.6 × 10⁻²⁵ seconds, less time than light takes to cross a proton. At CERN the LEP collider measured how wide its mass peak is. The width showed there are three kinds of light neutrino.',
      souto: 'The Mountain. Only the W hurts it. When the floor shakes and nothing glows, it is decaying into invisible neutrinos. Move off the cracks.',
      tu: (st) => (st.medidos || 0) ? 'Brought down ' + st.medidos + (st.medidos === 1 ? ' time' : ' times') + '. Three bands, three neutrinos, every time.' : 'Not measured yet. It only answers to the W.',
      frag: { n: 6, arco: 1, noche: 1, sala: 'B', txt: 'Dawn. Varela told the ministry it was a small fire. The ministry gave us ten nights of data, and if the bump is still a maybe after Night 10, GALICERN closes. Souto asked who ordered the full power run, and Varela did not answer.' },
    },
    physics: [
      ['What it is', 'The neutral carrier of the weak force. It weighs about 97 protons and has no electric charge and no colour charge, the charge of the strong force.'],
      ['How it decays', 'Seven times in ten it breaks into sprays of quark particles, two in ten into invisible neutrinos, and one in ten into an electron, muon or tau with its antiparticle.'],
      ['Counting neutrinos', 'Each kind of light neutrino makes the peak wider by a fixed amount. The width measured at CERN fits exactly three kinds.'],
    ],
    hall: [
      ['In the hall', 'The boss of level 1. A mountain of violet glass shaped like its own peak.'],
      ['How to fight it', 'Only the W hurts it. Orange cones are sprays of quark particles, coloured lanes a pair of electrons, muons or taus, and a shaking floor means invisible neutrinos. Below 60 % find the gap in each of the three bands.'],
    ],
    history: { fecha: '1983', quien: 'UA1 and UA2', donde: 'CERN, the SPS collider', imagen: 'An electron pair with the mass of the Z.',
      txt: ['In 1983 two experiments at CERN found the Z by crashing protons into antiprotons, a few months after the W. The first ones showed up as clean electron pairs.',
        'From 1989 the LEP collider made about 17 million Z bosons. Sweeping the beam across the peak, its four experiments counted three light neutrinos.'] },
    rigour: {
      real: ['Its mass, its width and the shape of its peak. No charge and no colour, so only the weak force touches it.', 'It breaks into quark particles 69.9 % of the time, into neutrinos 20.0 % and into each kind of electron, muon or tau pair 3.4 %. Its attacks follow those numbers.', 'From the width of this peak CERN counted 2.996 kinds of light neutrino, give or take 0.007.'],
      game: ['Neutrinos cross people without a trace. Here they hurt you, and the three bands are a picture of the count.', 'A real Z lasts less than the time light takes to cross a proton. A narrower peak would mean a longer life, not faster attacks. The rings of pressure are invented for the game too.', 'No machine keeps what it measures. GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), Z boson.","UA1 Collaboration, G. Arnison et al., Physics Letters B 126, 398 (1983).","UA2 Collaboration, P. Bagnaia et al., Physics Letters B 129, 130 (1983).",
    "ALEPH, DELPHI, L3, OPAL and SLD Collaborations, Physics Reports 427, 257 (2006).",
    "P. Janot and S. Jadach, Physics Letters B 803, 135319 (2020)."],
};
// jefe_z.js se carga antes que el kit (construye.py pone los jefe_* antes que los ente_*) y no usa nada del kit al cargar. La ficha se registra
// en ente_z.js, que va tras el kit. Es la regla de todos los jefes.

// ===================== en la sala =====================
// Cifras del jefe. Daño bajo para un primer jefe, todo avisado. dec es el intervalo entre desintegraciones en cada fase y av lo que avisa cada una
const ZF = { hp: 6200, entra: 5.2, r: 2.7, orbita: 8.2, vel: 1.4,
  dano: { chorro: 17, lep: 19, inv: 11, banda: 11, anillo: 16, toca: 18, tau: 10 },      /* Un 30 % más. Todo sigue avisado */      // medido con niveles_mide.mjs. Con 11, 13, 7, 7, 10, 12 y 7 el Z quitaba 20 de media, la mitad que el de antes
  av: [1.1, 1.1, 1.05, 0.88],      // aviso de cada desintegración por fase (la 0 no se usa)
  fase2: 0.6, fase3: 0.25,
  conteo: { aviso: 1.4, vel: 7.5, recorre: 30, hueco: 3.8, entre: 4.4, lejos: 15 },
  pico: { r: [[3.6, 5.8], [7.6, 10.2]], cada: [0, 0, 7, 5], aviso: [0, 0, 1.25, 1.05] },      /* Los anillos del pico llegan más a menudo (antes 9 y 7 s) */
  eco: 0.35 };      /* En la fase 3 cada desintegración trae otra detrás, girada 90 grados, con su propio aviso entero. eco es el respiro entre la primera y el aviso de la segunda */
m9Tipo('jefeZ', { hp: ZF.hp, r: ZF.r, vel: ZF.vel, rs: [58, 18], q: 0, alto: 150, jefe: true }, [0, 0, 1.6]);
JEFES9.jefeZ = {
  entra() { const J = G.J, x = clamp(J.x + (J.x > 0 ? -8 : 8), -LIM.x + 5, LIM.x - 5), y = clamp(J.y - 1, LIM.y0 + 3, LIM.y1 - 3), m = m9Jefe('jefeZ', x, y, ZF.hp, ZF.entra);
    Object.assign(m, { fo: 0, fo0: x > J.x ? 1.3 : -1.3, E: 84, armTxt: 'Neutral and colourless', dec: null, sigA: 0, cuenta: 0, conteo: null, datos: [], vistos: {}, d8: { g: 180, t: -9, lr: 1, vx: 0, vy: 0, px: x, py: y, pt: G.t } });
    j1Limpia(true); SON.hazCarga(2.6, x, y); if (typeof CINE !== 'undefined' && CINE && CINE.m9) { const p = pies(x, y, 4); CINE.cam = [p[0] - VW / 2, p[1] - VH * 0.48]; } G.jefe.entra = 4.2; return m; },
  reintento() { const r = m9Reintento([1, 0.6, 0.25]); if (r) { j1Limpia(); const m = G.jefe.m; m.dec = { t: G.t + 2.2 }; m.sigA = G.t + 6; if (m.conteo && !m.conteo.hecho) m.conteo = null; } return r; } };
// La energía del haz. En la fase 1 sube hacia el pico según le quitas vida. Desde la fase 2 está en el pico
function zEnergia(m) { const B = G.jefe; if (!B) return Z_M; if (m.e9 === 'entra') return 84 + (Z_M - 84) * m9Suave((m.jt - 0.4) / 2.6); if (m.e9 === 'muere') return Z_M; const u = clamp((1 - m.hp / B.hpMax) / (1 - ZF.fase2), 0, 1); return B.fase === 1 ? 88 + (Z_M - 88) * u : Z_M; }
function m9ZMide(o, fuerza) { }      // monstruos9.js la sigue llamando con lo que lleve deZ, y aquí no hace nada
const zCol = (k) => { const i = k === 'e' || k === 0 ? 0 : k === 'mu' || k === 1 ? 1 : 2, c = zSabCol(i); return [c[0] / 255, c[1] / 255, c[2] / 255]; };      // electrón cian, muon violeta, tau naranja, de BIBLIA      // la luz de cada sabor en la sala. Electrón azul, muon violeta, tau naranja
const zLepTipo = { e: 'chispa', mu: 'muon', tau: 'tau' };
// La primera vez que sale cada cosa se dice qué es, una sola vez por pelea. Enseña sin abrumar
function zDice(m, k, txt, col) { if (m.vistos[k]) return; m.vistos[k] = G.t; texto(m.x, m.y + 4.6, txt, col || [0.9, 0.85, 1]); }
// Un dato para el monitor. Cada desintegración es un suceso con la energía del haz de ese momento, como las medidas de LEP
function zDato(m) { const E = m.E || Z_M, s = zSigma(E) * (1 + 0.045 * (azar() + azar() + azar() - 1.5) * 2); m.datos.push([E + ent(-0.06, 0.06), s]); if (m.datos.length > 44) m.datos.shift(); }

// ----- las desintegraciones -----
// Un par de leptones del Z. Dos orbes del color de su sabor que salen espalda con espalda por sus pasillos. El tau se deshace al final en hadrones
function zLeptones(m, ang, lep, dano, crea, gigante) {
  const col = zCol(lep), v = gigante ? 30 : 24;
  for (const s of [0, 1]) { const a = ang + s * Math.PI; j1Orbe({ x: m.x + Math.cos(a) * 2.6, y: m.y + Math.sin(a) * 2.6, z: gigante ? 2 : 1.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, tam: gigante ? 14 : 7, col, col2: BLANCO, dano, r: 0.9, dur: gigante ? 1.4 : 0.48, fuente: 'jefeZ', luz: gigante ? 2.6 : 1.4, cola: gigante ? 34 : 14, lente: gigante ? 7 : 3,
    fin: (o) => { const p = m9Lejos(o.x, o.y); if (gigante) return; j1Impacto(p[0], p[1], col, 0.35, true);
      if (lep === 'tau') { j1Onda({ x: p[0], y: p[1], r0: 0.4, r1: 2.8, dur: 0.4, col: M9_TAU, gr: 9, dano: ZF.dano.tau, fuente: 'jefeZ', lente: 5 }); j1Trozos(p[0], p[1], 1, 6, 7, [M9_TAU, NARANJA], 4, 1.4); zDice(m, 'taud', 'the tau bursts into bits and a neutrino', M9_TAU); }
      else if (crea && m9Vivos() < 4) { const n = engendra(zLepTipo[lep], p[0], p[1], null, !!s); if (!n.fantasma) { n.cd = ent(2, 3); n.jefe9 = true; } } } }); }
}
// Un par de neutrinos. Casi no se ven. Una lente que dobla la luz y la flecha de la energía que falta
function zNeutrinos(m, ang, k) {
  for (const s of [0, 1]) { const a = ang + s * Math.PI; flecha(m.x, m.y, a, null, false); j1Orbe({ x: m.x + Math.cos(a) * 2.6, y: m.y + Math.sin(a) * 2.6, z: 1.2, vx: Math.cos(a) * 26, vy: Math.sin(a) * 26, tam: 4, col: [0.35, 0.75, 0.85], col2: zCol(k), dano: ZF.dano.inv, r: 0.85, dur: 0.62, fuente: 'jefeZ', luz: 0.35, cola: 18, lente: 7, marca: ['νe', 'νμ', 'ντ'][k] }); }
}
// Un chorro de hadrones. Lo que pilla el cono duele, sale un rociado de hadrones y a veces queda un pión vivo
function zChorro(m, c) {
  const J = G.J, dx = J.x - c.x, dy = J.y - c.y, sl = dx * Math.cos(c.ang) + dy * Math.sin(c.ang); if (sl > 0 && sl < c.L && Math.abs(dx * Math.sin(c.ang) - dy * Math.cos(c.ang)) < 0.5 + sl * Math.tan(c.ab)) { if (danaJugador(ZF.dano.chorro, c.x, c.y, NARANJA, 'jefeZ')) j1Empuja(Math.cos(c.ang) * 12, Math.sin(c.ang) * 12, 0.3); }
  const p = pies(c.x, c.y, 1.4); chispas(p[0], p[1], 40, [1, 0.9, 0.6], NARANJA, 160, 520, c.ang, c.ab, 0, 0.6, 2); G.parada = Math.max(G.parada, 0.04); tiembla(3);
  for (let i = 0; i < 9; i++) { const a = c.ang + ent(-c.ab, c.ab) * 0.85, v = ent(16, 30); j1Orbe({ x: c.x + Math.cos(a), y: c.y + Math.sin(a), z: 1.1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, tam: ent(3, 5.5), col: i % 3 ? NARANJA : [1, 0.75, 0.35], col2: [1, 0.95, 0.7], frena: 2.2, dur: ent(0.35, 0.55), luz: 0.6, cola: 8 }); }
  j1Resto(c.x + Math.cos(c.ang) * c.L * 0.5, c.y + Math.sin(c.ang) * c.L * 0.5, 2.4, NARANJA, 1.8, 'quema');
  if (m9Vivos() < 4 && azar() < 0.5) { const r = ent(3, 6), a = c.ang + ent(-c.ab, c.ab) * 0.7, q = m9Lejos(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r), n = engendra('pion', q[0], q[1], { x: c.x, y: c.y }, azar() < 0.5); if (!n.fantasma) { n.cd = ent(2, 3); n.jefe9 = true; } }
}
// El suelo tiembla donde van a pasar los neutrinos invisibles. Grietas finas, polvo y nada de luz de color
function zTiembla(m, x0, y0, ang, L) { const S = zS(); S.tiembla.push({ x: x0, y: y0, ang, L, t0: G.t, t1: G.t + m.dec.av }); }
// Elige el canal con su peso real y pinta su aviso. Sale av segundos antes
function zElige(m, B, dx, dy) {
  const t = G.t, D = m.dec, r = azar(); let ac = 0; D.canal = Z_CANAL.find(c => (ac += c[1]) >= r)[0]; if (m.forzar) { D.canal = m.forzar; m.forzar = null; }
  D.ang = D.eco ? D.angE : Math.atan2(dy, dx) + ent(-0.5, 0.5); D.n = D.canal === 'jets' && azar() < 0.25 ? 3 : 2; D.av = ZF.av[B.fase]; SON.carga(D.av, m.x, m.y); const t1 = t + D.av;
  if (D.canal === 'jets') for (let k = 0; k < D.n; k++) { const a = D.ang + k * Math.PI * 2 / D.n, o = 2.4; j1Zona({ k: 'cuna', x: m.x + Math.cos(a) * o, y: m.y + Math.sin(a) * o, ang: a, ab: 0.3, L: 9, t1, col: NARANJA, dura: 0.35, pega: (z) => zChorro(m, z) }); }
  if (D.canal === 'inv') { D.k = Math.floor(azar() * 3); for (const s of [0, Math.PI]) zTiembla(m, m.x + Math.cos(D.ang + s) * 2.6, m.y + Math.sin(D.ang + s) * 2.6, D.ang + s, 15); if (!m.vistos.invRadio) { m.vistos.invRadio = 1; m9Radio('Floor shaking and nothing glowing? | That\'s the invisible part. Move!', 'souto'); } }
  if (D.canal === 'lep') { const q = azar() * (Z_BR.e + Z_BR.mu + Z_BR.tau); D.lep = q < Z_BR.e ? 'e' : q < Z_BR.e + Z_BR.mu ? 'mu' : 'tau'; for (const s of [0, Math.PI]) j1Zona({ k: 'banda', x: m.x + Math.cos(D.ang + s) * 2.6, y: m.y + Math.sin(D.ang + s) * 2.6, ang: D.ang + s, L: 10, w: 1.7, t1, col: zCol(D.lep), dura: 0.1 }); }
}
function zSuelta(m, B) {
  const t = G.t, D = m.dec; m.tDec = t; tiembla(4); G.destello = Math.max(G.destello, 0.25); j1Onda({ x: m.x, y: m.y, r0: 2.4, r1: 7, dur: 0.4, col: Z_VIOL, gr: 9, lente: 8 }); zDato(m);
  if (D.canal === 'lep') { G.parada = Math.max(G.parada, 0.05); zLeptones(m, D.ang, D.lep, ZF.dano.lep, true); const s = { e: 'Z → e⁺e⁻', mu: 'Z → μ⁺μ⁻', tau: 'Z → τ⁺τ⁻' }[D.lep]; texto(m.x, m.y + 3.6, s, zCol(D.lep)); zDice(m, 'lep', 'a pair of electron cousins. Back to back, down their lanes', zCol(D.lep)); SON.rayo(m.x, m.y); }
  if (D.canal === 'inv') { zNeutrinos(m, D.ang, D.k); texto(m.x, m.y + 3.6, 'Z → ν ν̄. Missing energy', [0.6, 0.9, 1]); zDice(m, 'inv', 'invisible. Only the floor warned you', [0.6, 0.9, 1]); SON.toque(m.x, m.y); }
  if (D.canal === 'jets') { texto(m.x, m.y + 3.6, D.n === 3 ? 'Z → q q̄ g. Three jets' : 'Z → q q̄. Two jets', NARANJA); zDice(m, 'jets', 'quark jets. Step out of the cones', NARANJA); SON.choque(m.x, m.y); }
  const sg = zSigma(m.E), base = B.fase === 1 ? clamp(2.6 / Math.max(0.3, sg), 2.6, 4.6) : B.fase === 2 ? 2.5 : 1.9;      /* Antes 2,9 a 5,2, 3,0 y 2,3 */
  m.dec = B.fase === 3 && !D.eco ? { t: t + ZF.eco + ZF.av[3], eco: true, angE: D.ang + (azar() < 0.5 ? 1 : -1) * Math.PI / 2 } : { t: t + base };      /* El eco de la fase 3. Dos desintegraciones seguidas en cruz, cada una con su aviso */
}

// ----- el momento épico. El conteo de neutrinos -----
// Tres bandas fantasma barren la sala una tras otra, una por sabor. Cada una es una pared con un hueco, marcado por dos postes de su color.
// Avisa quieta en el borde de la sala y luego barre. Si te pilla fuera del hueco, pega poco. El monitor dibuja las curvas de dos, tres y cuatro neutrinos.
// Se engancha al árbitro común con la regla de los jefes. Pregunta epicoLibreJefe('conteo') en su paso y, cuando dice que sí, se apunta con epicoToma.
const zS = () => { if (!G.z15 || G.z15.g !== G) G.z15 = { g: G, tiembla: [], bandas: [] }; return G.z15; };
const Z_DIRS = [[1, 0], [0, -1], [-1, 0]];      // electrón desde la izquierda, muon desde arriba, tau desde la derecha
function zConteoEmpieza(m) {
  const t = G.t, C = ZF.conteo; m.conteo = { t0: t, n: 0, hecho: false, fin: 0 }; j1Limpia(); m.dec = null; m9S().b.length = 0;
  const S = zS(); S.bandas = [];
  for (let k = 0; k < 3; k++) { const d = Z_DIRS[k], p = [-d[1], d[0]]; S.bandas.push({ k, d, p, t0: t + 1.2 + k * C.entre, sale: 0, w0: 0, w: 0, hueco: 0, dado: false, paso: false }); }
  { if (typeof epicoToma === 'function') epicoToma('conteo', 1.2 + 2 * C.entre + C.aviso + C.recorre / C.vel + 0.5, () => !!(m.conteo && !m.conteo.hecho && !m.muerto)); }      /* árbitro común, ya preguntado en el paso */
  m9Radio('It\'s counting neutrinos. One band per kind. | Find the gap in each.', 'souto'); SON.hazCarga && SON.hazCarga(1.2, m.x, m.y);
}
function zConteoPaso(m, dt) {
  const t = G.t, J = G.J, C = ZF.conteo, S = zS(); let vivas = 0;
  for (const b of S.bandas) {
    if (t < b.t0) { vivas++; continue; }
    if (!b.sale) { b.sale = t; const jd = J.x * b.d[0] + J.y * b.d[1], jp = J.x * b.p[0] + J.y * b.p[1]; b.w0 = jd - C.lejos; b.w = b.w0; b.prev = b.w;
      b.hueco = jp + (azar() < 0.5 ? -1 : 1) * ent(3, 5.5); const lp = Math.abs(b.p[0]) ? LIM.x - 2 : LIM.y1 - 2; b.hueco = clamp(b.hueco, -lp, lp); m.ranLuz = b.k; SON.carga(C.aviso, m.x, m.y); }
    const ed = t - b.sale; if (ed < C.aviso) { vivas++; continue; }
    b.prev = b.w; b.w = b.w0 + (ed - C.aviso) * C.vel;
    const jd = J.x * b.d[0] + J.y * b.d[1], jp = J.x * b.p[0] + J.y * b.p[1];
    if (!b.dado && (jd - b.prev) * (jd - b.w) <= 0) { b.dado = true; if (Math.abs(jp - b.hueco) > C.hueco / 2) { if (danaJugador(ZF.dano.banda, J.x - b.d[0], J.y - b.d[1], zCol(b.k), 'jefeZ')) { tiembla(4); texto(J.x, J.y + 2.4, ['νe', 'νμ', 'ντ'][b.k], zCol(b.k)); } } else texto(J.x, J.y + 2.4, 'through the gap', [0.8, 1, 0.8]); }
    if (b.w - b.w0 < C.recorre) vivas++; else if (!b.paso) { b.paso = true; m.conteo.n++; SON.hito && SON.hito(); const nn = m.conteo.n; texto(m.x, m.y + 5, 'Nν = ' + nn, zCol(b.k)); tiembla(3); }
  }
  if (!vivas && !m.conteo.hecho) { m.conteo.hecho = true; m.conteo.fin = t; G.destello = Math.max(G.destello, 0.4); texto(m.x, m.y + 5.6, 'Three light neutrinos', AMAR); m9Radio('Three bands. Three kinds of neutrino. | CERN counted them from how often the Z vanished.', 'varela');
    m.dec = { t: t + 2.2 }; m.sigA = t + 5; }
}
function zConteoDibuja(S, t) {
  const C = ZF.conteo, Z = zS(); if (!Z.bandas.length) return; const PX = M.PXM;
  for (const b of Z.bandas) { if (!b.sale || b.paso && t - b.sale > C.aviso + C.recorre / C.vel + 0.6) continue;
    const ed = t - b.sale, av = ed < C.aviso, col = zCol(b.k), late = 0.7 + 0.3 * Math.sin(t * 18), lp = Math.abs(b.p[0]) ? LIM.x : LIM.y1 + 1, al = av ? 0.35 + 0.4 * (ed / C.aviso) * late : b.paso ? Math.max(0, 1 - (b.w - b.w0 - C.recorre) / 4) : 1;
    if (al <= 0.01) continue; const h0 = b.hueco - C.hueco / 2, h1 = b.hueco + C.hueco / 2, at = (a, z) => S(pies(b.d[0] * b.w + b.p[0] * a, b.d[1] * b.w + b.p[1] * a, z || 0));
    // Las bandas que barren de lado a lado se ven de canto con la cámara, como una columna de luz. Para leerlas
    // hay tres cosas en el suelo, que la cámara sí ve de frente. La estela detrás del frente, una sábana de su color que se apaga en 2,4 m y dice hacia
    // dónde va. El pasillo seguro, dos raíles a trazos desde el frente hasta donde acaba el barrido, con el suelo verde pálido entre ellos. Y la cortina
    // más baja en las de lado, que de pie se amontona en una línea blanca.
    const lado = Math.abs(b.d[0]) > 0.5, zk = lado ? 0.3 : 1, atw = (w, a) => S(pies(b.d[0] * w + b.p[0] * a, b.d[1] * w + b.p[1] * a, 0));
    { const wFin = Math.min(b.w0 + C.recorre, b.d[0] ? LIM.x : (b.d[1] < 0 ? -LIM.y0 : LIM.y1)), wIni = av ? b.w : b.w, k = av ? 0.55 + 0.45 * late : 1;
      if (!b.paso && wFin > wIni + 0.5) { const R0 = atw(wIni, b.hueco), R1 = atw(wFin, b.hueco), w0 = Math.abs(atw(wIni, h1)[lado ? 1 : 0] - atw(wIni, h0)[lado ? 1 : 0]);
        if (typeof fxRelleno === 'function') fxRelleno(R0[0], R0[1], R1[0], R1[1], w0 * 0.42, [0.8, 1, 0.85], 0.1 * al * k, 0);
        for (const a of [h0, h1]) { const q0 = atw(wIni, a), q1 = atw(wFin, a); PIN.linea(q0[0], q0[1], q1[0], q1[1], 2.2, [0.85, 1, 0.9], 0.75 * al * k, 1.6, 9, -t * 3); } }
      if (!av) for (let j = 1; j <= 6; j++) { const w = b.w - j * 0.4 * Math.sign(C.vel), f = (1 - j / 7) * (1 - j / 7);
        for (const [a0, a1] of [[-lp, h0], [h1, lp]]) { if (a1 - a0 < 0.3) continue; const A = atw(w, a0), Bq = atw(w, a1); PIN.linea(A[0], A[1], Bq[0], Bq[1], lado ? 8 : 3, col, (lado ? 0.5 : 0.34) * al * f, 1.3); } } }
    // la pared, dos tramos con el hueco en medio. Fantasma, de su color, con la cresta que tiembla
    for (const [a0, a1] of [[-lp, h0], [h1, lp]]) { if (a1 - a0 < 0.3) continue; const A = at(a0), Bq = at(a1), A2 = at(a0, 2.4 * zk), B2 = at(a1, 2.4 * zk);
      fxRelleno(A[0], A[1], Bq[0], Bq[1], 26, col, (av ? 0.1 : 0.18) * al, 0);      // poca capa, que la luz se suma y con muchas el color se vuelve blanco
      for (let a = a0 + 0.3; a < a1; a += 0.6) { const q = at(a, 0.05), q2 = at(a, 0.9), fl = 0.6 + 0.4 * Math.sin(a * 2.1 + t * 11); PIN.sombra(q[0], q[1], 16, 9, 0.25 * al); PIN.mancha(q[0], q[1], 22, 12, col, (av ? 0.12 : 0.26) * al * fl, 1.2); PIN.mancha(q2[0], q2[1], 14, 18, col, (av ? 0.06 : 0.14) * al * fl, 1.2); }      // un río de luz fantasma del color de su sabor, ancho en el suelo      // la banda en el suelo, con cuerpo. De lado en la pantalla la cortina se ve de canto y esto es lo que se lee
      // una cortina de luz de su color, columna a columna, con la cresta que ondula. Mientras avisa es baja y tenue
      for (let a = a0 + 0.35; a < a1; a += 0.7) { const ola = 0.5 + 0.5 * Math.sin(a * 1.3 - t * 7), hz = ((av ? 1.1 : 2.1) + 0.5 * ola) * zk, q0 = at(a), q1 = at(a, hz);
        PIN.linea(q0[0], q0[1], q1[0], q1[1], 8, col, (av ? 0.08 : 0.16) * al, 1.2); PIN.linea(q0[0], q0[1], q1[0], q1[1], 2, col, (av ? 0.16 : 0.32) * al, 1.6);
        if ((Math.floor(a / 0.7) + Math.floor(t * 8)) % 4 === 0) j1Bola(q1[0], q1[1], 2.4, BLANCO, 0.7 * al, 1.4); }
      j1Borde(A[0], A[1], Bq[0], Bq[1], col, 0.55 * al, 3); j1Borde(A2[0], A2[1], B2[0], B2[1], col, (av ? 0.2 : 0.4) * al, 2); }
    // los dos postes del hueco y su luz en el suelo, para encontrarlo de un vistazo
    for (const a of [h0, h1]) { const q = at(a), q2 = at(a, lado ? 0.9 : 3.2); PIN.linea(q[0], q[1], q2[0], q2[1], 4, BLANCO, 0.9 * al, 2.4); j1Bola(q2[0], q2[1], 5, col, al, 2.2); }
    { const g = at(b.hueco), q = at(b.hueco, 0.05); PIN.mancha(q[0], q[1], C.hueco * PX * 0.5, 9, [0.8, 1, 0.85], 0.35 * al * late, 1.4); ktxMundo(['νe', 'νμ', 'ντ'][b.k], g[0], g[1] - 70, al); }
    // mientras avisa, una flecha en el suelo dice hacia dónde va a barrer
    if (av) for (let i = 0; i < 3; i++) { const a = (i - 1) * lp * 0.6, q0 = at(a), q1 = S(pies(b.d[0] * (b.w + 2.4) + b.p[0] * a, b.d[1] * (b.w + 2.4) + b.p[1] * a)); j1Borde(q0[0], q0[1], q1[0], q1[1], col, 0.7 * al, 3); }
  }
}

// ----- los anillos del pico -----
// La resonancia suena. Dos anillos de presión y entre ellos un nodo donde no pasa nada. Licencia de juego, una onda estacionaria como imagen del pico
function zOndaPico(m, aviso) {
  const t = G.t, x = m.x, y = m.y, J = G.J; SON.carga(aviso, x, y); m.tPico = t; m.tPicoFin = t + aviso;
  for (const [r0, r1] of ZF.pico.r) j1Zona({ k: 'anillo', x, y, r0, r1, t1: t + aviso, col: Z_VIOL, dura: 0.3,
    pega: (z) => { const d = Math.hypot(J.x - z.x, J.y - z.y); j1Onda({ x: z.x, y: z.y, r0: z.r0, r1: z.r1, dur: 0.3, col: Z_VIOL, gr: (z.r1 - z.r0) * M.PXM * 0.5, lente: 10 }); if (d > z.r0 - 0.3 && d < z.r1 + 0.3) { if (danaJugador(ZF.dano.anillo, z.x, z.y, Z_VIOL, 'jefeZ')) j1Empuja((J.x - z.x) / (d || 1) * 10, (J.y - z.y) / (d || 1) * 10, 0.3); } } });
  zDice(m, 'pico', 'stand in the gap between the rings', [0.85, 0.75, 1]);
}
const Z_VIOL = [0.66, 0.45, 1];

// ----- entrada y muerte -----
function zEntrada(m, dt) {
  const t = m.jt; m.hpAnt = m.hp;
  if (t > 1.0 && t < 3.0 && Math.floor(t * 30) !== Math.floor((t - dt) * 30)) { const a = azar() * 6.283, r = ent(8, 16), p = pies(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, ent(0.5, 4)), q = pies(m.x, m.y, 2); chispas(p[0], p[1], 2, BLANCO, Z_VIOL, 120, 260, Math.atan2(q[1] - p[1], q[0] - p[0]), 0.08, 0, 0.5, 2); }
  if (t >= 3.0 && !m.flash) { m.flash = true; G.destello = 1; G.parada = 0.14; tiembla(10); SON.choque(m.x, m.y); SON.gamma(m.x, m.y); j1Onda({ x: m.x, y: m.y, r0: 1, r1: 28, dur: 1.0, col: Z_VIOL, gr: 16, lente: 18 }); j1Onda({ x: m.x, y: m.y, r0: 0.5, r1: 12, dur: 0.6, col: BLANCO, gr: 6 });
    efecto({ k: 'luz', x: m.x, y: m.y, z: 2, dur: 0.9, col: Z_VIOL, r: 200, fz: 4, lf: 2 }); const p = pies(m.x, m.y, 2); chispas(p[0], p[1], 80, BLANCO, Z_VIOL, 100, 480, 0, Math.PI, 0, 0.8, 2); j1Resto(m.x, m.y, 5, Z_VIOL, 3, 'brillo'); }
  if (t >= ZF.entra) { m9FinEntrada(m); m.dec = { t: G.t + 2.2 }; m.sigA = G.t + 99; m9Radio('The beam\'s tuned to make Zs. | No charge, nothing for gluons. Only the W touches it.', 'varela'); }
}
// Treinta desintegraciones con las fracciones del PDG (21 a hadrones, 6 invisibles y una de cada leptón cargado, que es 70, 20 y 3,3 %), y al final
// el par de electrones gigante que cruza la sala, como los primeros Z de UA1 en 1983
const Z_TREINTA = (() => { const L = []; for (let i = 0; i < 21; i++) L.push('had'); for (let i = 0; i < 6; i++) L.push('inv'); L.push('e', 'mu', 'tau'); return L; })();
function zMuerte(m, dt) {
  const t = m.jt, B = 1.2, P2 = 2.0;
  if (t < B) { if (Math.floor(t * 16) !== Math.floor((t - dt) * 16)) { tiembla(3 + 5 * t); const p = pies(m.x + ent(-2, 2), m.y + ent(-1, 1), ent(1, 6)); chispas(p[0], p[1], 6, BLANCO, Z_VIOL, 60, 220, -Math.PI / 2, 1.2, 300, 0.5, 2); } return; }
  if (!m.boom) { m.boom = true; G.destello = 1; tiembla(14); G.parada = 0.14; SON.choque(m.x, m.y); SON.gamma(m.x, m.y);
    const orden = Z_TREINTA.slice().sort(() => azar() - 0.5);
    orden.forEach((k, i) => { const a = i / 30 * 6.2832 + ent(-0.08, 0.08), v = k === 'inv' ? 30 : ent(16, 24), col = k === 'had' ? (i % 2 ? NARANJA : [1, 0.75, 0.35]) : k === 'inv' ? [0.5, 0.8, 0.9] : zCol(k);
      if (k === 'inv') { flecha(m.x, m.y, a, null, false); j1Orbe({ x: m.x, y: m.y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, tam: 3, col, col2: BLANCO, dur: 0.9, luz: 0.3, cola: 20, lente: 6 }); }
      else j1Orbe({ x: m.x, y: m.y, z: 2.2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, tam: k === 'had' ? 5 : 7, col, col2: BLANCO, dur: 0.85, luz: k === 'had' ? 0.7 : 1.2, cola: k === 'had' ? 10 : 18, frena: 1.4, fin: (o) => j1Resto(o.x, o.y, 1.2, o.col, 2.4, 'brillo') }); });
    j1Onda({ x: m.x, y: m.y, r0: 2, r1: 34, dur: 1.2, col: Z_VIOL, gr: 18, lente: 22 }); j1Onda({ x: m.x, y: m.y, r0: 1, r1: 16, dur: 0.7, col: BLANCO, gr: 7 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 2, dur: 1.2, col: Z_VIOL, r: 260, fz: 4, lf: 2 });
    j1Trozos(m.x, m.y, 3, 18, 10, [[0.55, 0.4, 0.95], [0.85, 0.75, 1], [0.35, 0.2, 0.7]], 6, 2.6);
    texto(m.x, m.y + 5.4, 'thirty decays. 21 to quarks, 6 invisible, one of each lepton', BLANCO); }
  if (t >= P2 && !m.par) { m.par = true; const a = Math.abs(G.J.y - m.y) < 3 ? Math.PI / 2 : 0; zLeptones(m, a, 'e', 0, false, true); G.destello = Math.max(G.destello, 0.6); tiembla(8); SON.rayo(m.x, m.y); texto(m.x, m.y + 4.4, 'Z → e⁺ e⁻. As UA1 saw it in 1983', M9_E); }
  if (t > m.durMuere) { (m9S().fin = m9S().fin || []).push({ t: 'jefeZ' }); m9Cierra(m, 'Z boson down. Three families'); m9S().fin = m9S().fin.filter(q => !q.fuera); }
}

// ----- el paso -----
M9.jefeZ = {
  paso(m, dt) {
    const J = G.J, B = G.jefe, t = G.t; m9Armadura(m); jm1Tope(m, B); m.tNo = G.t; m.jt += dt; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0; m.E = zEnergia(m); if (!m.vistos) m.vistos = {}; if (!m.datos) m.datos = [];
    if (m.e9 === 'entra') { zEntrada(m, dt); m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { zMuerte(m, dt); m.hpAnt = m.hp; return; }
    if (B.fase === 1 && m.hp > 0 && m.hp <= B.hpMax * ZF.fase2) { m9PonFase(m, 2, 'COUNTING NEUTRINOS', 'On the peak. Its width says how many there are'); m.conteoPend = t + 1.4; m.dec = null; j1Limpia(); }
    if (B.fase === 2 && m.hp > 0 && m.hp <= B.hpMax * ZF.fase3 && (!m.conteo || m.conteo.hecho)) { m9PonFase(m, 3, 'THE PEAK SHARPENS', 'Everything comes faster'); m9Radio('Its peak is getting sharper. | Everything comes faster now. Don\'t blink.', 'varela'); m.sigA = t + 4; m.dec = { t: t + 1.6 }; j1Limpia(); }
    if (m.hp <= 0) { m.hp = 0; m9Muere(m, 3.4); j1Limpia(); m.conteo = m.conteo && Object.assign(m.conteo, { hecho: true }); zS().bandas = []; m9Radio('CERN made about seventeen million of these. | Every one of them said three.', 'varela'); m.hpAnt = m.hp; return; }
    // el conteo, el momento épico. Espera a que no haya otro momento en curso (árbitro común)
    if (m.conteoPend && t >= m.conteoPend && (typeof epicoLibreJefe !== 'function' || epicoLibreJefe('conteo'))) { m.conteoPend = 0; zConteoEmpieza(m); }
    const cuenta = !!(m.conteoPend || (m.conteo && !m.conteo.hecho)); if (m.conteo && !m.conteo.hecho) zConteoPaso(m, dt);
    // Flota a unos ocho metros de ti y se desliza de un costado al otro pasando por delante, por abajo de la pantalla. Nunca se queda por encima de ti,
    // que con sus nueve metros de alto se saldría de la pantalla por arriba. Al pasar por delante va más lejos (elipse de 8,2 por 11 m), así no te tapa.
    // Mientras cuenta se queda quieto. En la fase 3 se desliza más deprisa
    const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01, ux = dx / d, uy = dy / d, vg = B.fase === 3 ? 1.5 : 1;
    if (!cuenta) { m.fo = (m.fo || 0) + dt * vg * 6.2832 / 22; const a = -Math.PI / 2 + (Math.PI / 2 + 0.05) * Math.sin(m.fo + (m.fo0 || 0)), R = ZF.orbita / Math.sqrt(Math.cos(a) * Math.cos(a) + Math.sin(a) * Math.sin(a) / 1.8);
      const tx = clamp(J.x + Math.cos(a) * R, -LIM.x + 4, LIM.x - 4), ty = clamp(J.y + Math.sin(a) * R, LIM.y0 + 3, LIM.y1 - 3), ex = tx - m.x, ey = ty - m.y, el = Math.hypot(ex, ey) || 1, v = Math.min(el * 1.4, ZF.vel * 2.4 * vg);
      m.x += ex / el * v * dt; m.y += ey / el * v * dt; }
    m.x = clamp(m.x, -LIM.x + 4, LIM.x - 4); m.y = clamp(m.y, LIM.y0 + 3, LIM.y1 - 3);
    if (d < ZF.r + 0.4 && G.t - (m.tToca || -9) > 1) { if (danaJugador(ZF.dano.toca, m.x, m.y, Z_VIOL, 'jefeZ')) { m.tToca = G.t; j1Empuja(ux * 16, uy * 16, 0.3); } }
    if (cuenta) { m.hpAnt = m.hp; return; }
    // en el pico la resonancia suena. Dos anillos de presión con un nodo entre ellos
    if (B.fase >= 2 && t >= m.sigA && !(m.dec && m.dec.canal && t > m.dec.t - 1.2)) { zOndaPico(m, ZF.pico.aviso[B.fase]); m.sigA = t + ZF.pico.cada[B.fase]; if (m.dec && m.dec.t < t + ZF.pico.aviso[B.fase] + 0.6) m.dec.t = t + ZF.pico.aviso[B.fase] + 0.6; }
    // las desintegraciones, con su peso real del PDG en todas las fases
    if (!m.dec) m.dec = { t: t + 2 };
    const D = m.dec; if (!D.canal && t >= D.t - ZF.av[B.fase]) zElige(m, B, dx, dy);
    if (D.canal && t >= D.t) zSuelta(m, B);
    m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive'; },
  transforma(m, s) { jm1GolpeW(m, s, 28, 'the W grabs the Z'); j1Onda({ x: m.x, y: m.y, r0: 2.4, r1: 6, dur: 0.4, col: VIOL, gr: 8, lente: 6 }); SON.cambia(m.x, m.y); return true; },
  // Neutro y sin color. El Fotón y el Gluon no le hacen nada de verdad. Lo dice el kit común de jefe_antihelio.js y la radio la primera vez
  inmune(m, f) { if (f === 2 || m.e9 !== 'vive') return null; return f === 0 ? { k: 'jefeZ0', rot: 'IMMUNE', porque: 'No electric charge. Light passes through', radio: 'No electric charge, so light goes straight through. | Use the W.', quien: 'varela', z: 6.4, R: 3.6 }
    : { k: 'jefeZ1', rot: 'IMMUNE', porque: 'No colour. The Gluon has nothing to grab', radio: 'No colour, so the Gluon has nothing to grab. | Only the weak force touches it. Use the W.', quien: 'varela', z: 6.4, R: 3.6 }; },
  botArma(m, d, alG, pol) { return 2; },
  mundo(m, dt) { j1Paso(dt); const S = zS(); S.tiembla = S.tiembla.filter(q => G.t < q.t1 + 0.4);
    for (const q of S.tiembla) if (G.t < q.t1 && azar() < dt * 14) { const d = azar() * q.L * clamp((G.t - q.t0) / Math.max(0.1, q.t1 - q.t0), 0.2, 1), p = pies(q.x + Math.cos(q.ang) * d, q.y + Math.sin(q.ang) * d, 0.1); chispas(p[0], p[1], 3, [0.7, 0.66, 0.6], [0.35, 0.3, 0.28], 20, 70, -Math.PI / 2, 0.6, 180, 0.45, 2); } },      // polvo gris que salta de las grietas, sin luz
  // el bot medio esquiva lo de j1 y en el conteo busca el hueco de la banda que viene
  botMueve(m, J, huye, huyeRecta) {
    const q = j1BotMueve(J, huye, huyeRecta); huye(m.x, m.y, ZF.r + 2.4, 4, false);
    for (const tb of zS().tiembla) if (G.t > tb.t1 - 0.7) huyeRecta(tb.x, tb.y, tb.x + Math.cos(tb.ang) * tb.L, tb.y + Math.sin(tb.ang) * tb.L, 1.6, 7, true);
    const C = ZF.conteo; for (const b of zS().bandas) { if (!b.sale || b.dado) continue; const jp = J.x * b.p[0] + J.y * b.p[1], fal = b.hueco - jp; if (Math.abs(fal) > C.hueco * 0.25) { q[0] += b.p[0] * Math.sign(fal) * 7; q[1] += b.p[1] * Math.sign(fal) * 7; } break; }
    return q; },
  dibuja(m, S, pon, dtR) { zDibuja(m, S, pon, dtR); },
  mundoD(m, S, pon) { zSala(m, S); zTemblor(S); j1Dibuja(S, pon); zConteoDibuja(S, G.t); if (typeof jmPintaInmune === 'function') jmPintaInmune(S); },
  finD(f, S, pon, dtR) { if (G.jefe) { f.fuera = true; return; } j1Paso(Math.min(0.05, dtR)); j1Dibuja(S, pon); if (!j1S().trozos.length && !j1S().restos.length && !j1S().orbes.length) f.fuera = true; },
  barra(m, B) { B.yRadio = 92; const E = m.E || Z_M, C = m.conteo, n = C ? Math.min(3, C.n) : 0;
    return { n: 'Z BOSON', cifra: B.fase === 1 ? '√s = ' + E.toFixed(2) + ' GeV' : C && C.hecho ? 'Nν = 3' : 'Nν = ' + (n || '?'), col: '#b48cff', colS: '#5a2aa0', cortes: [ZF.fase2, ZF.fase3], titulo: 'Z BOSON', sub: '91.19 GeV. The neutral carrier of the weak force',
      extra: (ctx, x, y, w) => zMonitor(m, B, ctx, x, y, w) }; },
};
// El monitor de la sala, bajo la barra. A la izquierda lo que hay que saber (solo la W). A la derecha la curva de LEP. Cada desintegración es un punto
// con la energía del haz de ese momento. Al contar neutrinos se dibujan las curvas de dos, tres y cuatro, y los datos caen en la de tres
function zMonitor(m, B, ctx, x, y, w) {
  const t = G.t, C = m.conteo, pw = 172, ph = 44, px = x + w - pw, E0 = 86.2, E1 = 96.2, sx = (E) => px + 8 + (E - E0) / (E1 - E0) * (pw - 16), sy = (s) => y + ph - 6 - s * (ph - 14);
  hplaca(px, y, pw, ph, '#b48cff', { c: 3, relleno: 'rgba(14,10,24,0.88)' });
  ctx.fillStyle = '#3a2a60'; ctx.fillRect(px + 8, sy(0), pw - 16, 1); ctx.fillRect(sx(Z_M), y + 4, 1, ph - 9);
  // las tres curvas, que se dibujan de una en una durante el conteo y se quedan después
  const curvas = C ? (C.hecho ? 3 : Math.min(3, C.n + (t - C.t0 > 1 ? 1 : 0))) : 0, cols = { 2: '#7de8ff', 3: '#ffffff', 4: '#ffb46a' };
  [2, 4, 3].forEach((N, j) => { const ord = N === 2 ? 1 : N === 3 ? 2 : 3; if (curvas < ord) return; const listo = C && C.hecho && N === 3;
    ctx.fillStyle = listo && Math.floor(t * 4) % 2 ? '#9ff6a0' : cols[N]; for (let i = 0; i <= 70; i++) { const E = E0 + (E1 - E0) * i / 70; if (N !== 3 && i % 3 === 2) continue; ctx.fillRect(Math.round(sx(E)), Math.round(sy(zSigmaN(E, N) * 0.86)), 1, 1); }
    const ex = sx(Z_M) + (N === 2 ? -11 : N === 4 ? 12 : 4), ey = sy(zSigmaN(Z_M, N) * 0.86) - (N === 2 ? 7 : N === 4 ? 0 : 3); ptx(String(N), ex, ey, 14, cols[N], 'center'); });
  // los datos, cada uno con su barra de error
  for (const [E, s] of m.datos || []) { const X = Math.round(sx(E)), Y = Math.round(sy(s * 0.86)); ctx.fillStyle = '#ffd23a'; ctx.fillRect(X, Y - 2, 1, 5); ctx.fillRect(X - 1, Y, 3, 1); }
  // la energía del haz
  const E = m.E || Z_M, bx = Math.round(sx(E)); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(bx, y + 4, 1, ph - 9);
  if (C && C.hecho) ptx('Nν = 3', px + 8, y + 8, 14, '#9ff6a0', 'left'); else ptx('√s', px + 8, y + 8, 14, '#9a8ac8', 'left');
  ptx('ONLY THE W HURTS IT', x + 8, y + 8, 14, '#cbb8ff', 'left');
  if (C && !C.hecho) ptx('COUNTING  ' + C.n + ' / 3', x + 8, y + 24, 14, ['#5ae6ff', '#c8a0ff', '#ff9a50'][Math.min(2, C.n)], 'left');
}
// El suelo que tiembla antes de los neutrinos invisibles. Grietas grises y polvo, sin luz de color
function zTemblor(S) {
  const t = G.t, Z = zS(); for (const q of Z.tiembla) { const k = clamp((t - q.t0) / Math.max(0.1, q.t1 - q.t0), 0, 1), al = t > q.t1 ? Math.max(0, 1 - (t - q.t1) / 0.4) : 0.4 + 0.6 * k, c = Math.cos(q.ang), s = Math.sin(q.ang);
    for (let d = 0.6; d < q.L * Math.max(0.2, k); d += 0.9) { const j = Math.sin(d * 3.1 + t * 40) * 0.25 * k, a = S(pies(q.x + c * d - s * j, q.y + s * d + c * j)), b = S(pies(q.x + c * (d + 0.7) + s * j, q.y + s * (d + 0.7) - c * j)); PIN.linea(a[0], a[1] + 1, b[0], b[1] + 1, 2, [0.55, 0.5, 0.48], 0.14 * al, 1); PIN.linea(a[0], a[1], b[0], b[1], 3, [0.08, 0.06, 0.1], 0.9 * al, 1); if (Math.floor(d * 7 + t * 20) % 4 === 0) PIN.mancha(b[0], b[1] - 4 * k, 7, 5, [0.62, 0.58, 0.55], 0.5 * al, 1.2); }
    if (k > 0.2 && Math.floor(t * 20) % 3 === 0) tiembla(0.8); }
}

// ----- el dibujo en la sala -----
// El rumbo. Te vigila siempre. Al avisar mira a la línea de su desintegración. Al morir no gira
function zRumbo(m) {
  if (typeof dirElige !== 'function') return 180; const D = m.dec;
  if (m.e9 === 'muere') return m.d8 ? m.d8.g : 180;
  if (D && D.canal && G.t < D.t) return dirElige(m, { dx: Math.cos(D.ang), dy: Math.sin(D.ang), ya: true, hist: 6 });
  return dirElige(m, { mira: G.J, hist: 14 });
}
function zCuadro(m) {
  const t = G.t, D = m.dec, q = t - (m.tDec || -9);
  if (m.e9 === 'muere') return ['r', Math.min(3, Math.floor(m.jt / 1.2 * 4))];
  if (D && D.canal && t < D.t) { const k = clamp(1 - (D.t - t) / (D.av || 1), 0, 0.999); return ['a', Math.floor(k * 4)]; }
  if (q < 0.4) return ['a', q < 0.18 ? 4 : 5];
  return ['q', Math.floor(t / Z_RESPIRA * 4) % 4];
}
function zDibuja(m, S, pon, dtR) {
  const t = G.t, e = m.e9, B = G.jefe, f3 = B && B.fase === 3, C = m.conteo && !m.conteo.hecho;
  if (e === 'entra' && m.jt < 3.0) { const k = clamp((m.jt - 0.8) / 2.2, 0, 1), c = S(pies(m.x, m.y, 4)), pm = pies(m.x, m.y, 4); j1Bola(c[0], c[1], 4 + 18 * k * k, Z_VIOL, 0.4 + 0.5 * k, 2.6); PIN.mancha(c[0], c[1], 70 * k, 60 * k, Z_VIOL, 0.6 * k, 1.5); foco(pm[0], pm[1], 40 + 140 * k, Z_VIOL, 2 * k, k); PIN.lente(c[0], c[1], 30 + 70 * k, 6 * k); return; }
  const g = zRumbo(m), cu = zCuadro(m), Cd = typeof dirCuadro === 'function' ? dirCuadro(Z_VISTAS, g, cu[0], cu[1], 'jefeZ_m0', (m.d8 && m.d8.lr) || 1) : { f: 'jefeZ_m0', esp: false, v: 180 };
  const nace = e === 'entra' ? zSuave((m.jt - 3.0) / 0.9) : 1, late = C ? 1 + 0.05 * Math.sin(t * 9) : 1, D = m.dec, carga = D && D.canal && t < D.t ? clamp(1 - (D.t - t) / (D.av || 1), 0, 1) : 0;
  const ex = (f3 ? 0.88 : 1) * late * (1 + 0.03 * carga) * (0.6 + 0.4 * nace), ey = (f3 ? 1.05 : 1) * (0.15 + 0.85 * nace), jit = carga > 0.75 ? (h1(Math.floor(t * 40), 2) - 0.5) * 2.4 : 0;
  const fr = M.frames && M.frames[Cd.f] ? Cd.f : 'jefeZ_m0';
  m9Spr(pon, m, fr, { ex, ey, z: 0, alfa: e === 'entra' ? Math.min(1, nace * 1.4) : 1, refl: false, dx: jit, dy: Math.round(ZB.FONDO * ey), esp: Cd.esp, rs: [58 * ex, 18], tinte: f3 && Math.floor(t * 3) % 2 ? [0.75, 0.6, 1, 0.18] : e === 'entra' ? [1, 1, 1, 0.6 * (1 - nace)] : null });
  // la luz de dentro, el ojo y las ranuras, donde caen en la vista que se pinta
  const VP = zVistaPuntos(Cd.v === null ? 180 : Cd.v), sg = Cd.esp ? -1 : 1, base = pies(m.x, m.y, 0), at = (q) => S([base[0] + q.x * sg * ex + jit, base[1] + (q.y + ZB.FONDO) * ey]);      // el pie del cuadro es el borde de delante, ZB.FONDO más abajo que el sitio del Z
  const cima = at({ x: VP.cima[0], y: VP.cima[1] }), mid = at({ x: 0, y: -60 }); PIN.mancha(mid[0], mid[1], 110 * ex, 90, Z_VIOL, (0.16 + 0.12 * carga) * nace, 1.6);
  if (e !== 'muere') { if (VP.ojo.ve > 0.15) { const o = at(VP.ojo); PIN.mancha(o[0], o[1], 12 + 10 * carga, 8 + 6 * carga, [0.9, 0.85, 1], (0.35 + 0.5 * carga) * VP.ojo.ve * nace, 1.6); }
    j1Bola(cima[0], cima[1] - 4, 3 + 3 * carga, BLANCO, (0.35 + 0.5 * carga) * nace, 1.8);
    for (let k = 0; k < 3; k++) { const R = VP.ran[k]; if (R.ve < 0.1) continue; const on = C ? (m.conteo.n > k ? 1 : m.ranLuz === k ? 0.6 + 0.4 * Math.sin(t * 14) : 0.15) : 0.25 + 0.2 * Math.sin(t * 2 + k * 2); const q = at(R); PIN.mancha(q[0], q[1], 7 + 9 * on, 6 + 6 * on, zCol(k), (0.3 + 0.7 * on) * R.ve * nace, 1.5); } }
  const pm = pies(m.x, m.y, 4); foco(pm[0], pm[1], 170, Z_VIOL, (1.2 + 1.2 * carga) * nace, 0.8 * nace);
  if (carga > 0) PIN.lente(cima[0], cima[1], 60, 5 * carga);
  if (e === 'muere' && m.jt > 1.4) { const k = clamp((m.jt - 1.4) / 0.5, 0, 1), c = S(pies(m.x, m.y, 4.2 + 1.2 * k)); ['νe', 'νμ', 'ντ'].forEach((s, i) => ktxMundo(s, c[0] + (i - 1) * 46, c[1] - 10 * k, k)); ktxMundo('Nν = 3', c[0], c[1] + 26, k); }
}
// La sala. Se apaga para la entrada, se tiñe de violeta en el pico y se oscurece al contar y en la fase 3. En el suelo, anillos que laten con el Z
function zSala(m, S) {
  const t = G.t, B = G.jefe, e = m.e9, c = S(pies(0, 0)), g = S(pies(m.x, m.y)), fase = B ? B.fase : 3, C = m.conteo && !m.conteo.hecho;
  const osc = e === 'entra' ? Math.min(1, m.jt / 0.6) * (m.jt > 3.6 ? Math.max(0.35, 1 - (m.jt - 3.6) / 1.2) : 1) : C ? 0.5 : fase === 3 ? 0.45 : e === 'muere' ? 0.4 : 0.18;
  for (let i = 0; i < 5; i++) PIN.sombra(c[0] + (i - 2) * 260, c[1], 300, 260, 0.36 * osc);
  const sg = zSigma(m.E || Z_M), tin = (fase >= 2 ? 0.1 : 0.04 + 0.05 * sg) * (e === 'entra' ? clamp((m.jt - 3) / 0.5, 0, 1) : 1); PIN.mancha(g[0], g[1], 600, 360, Z_VIOL, tin + 0.03 * Math.sin(t * 3), 1.3);
  if (e !== 'entra' || m.jt > 3) for (let i = 0; i < 4; i++) { const r = ((t * 70 * (0.6 + sg) + i * 90) % 360), a = (1 - r / 360) * (0.35 + 0.3 * sg); PIN.anillo(g[0], g[1], 60 + r, 3, Z_VIOL, 0.3 * a); }
}

// ===================== la ficha de siempre (práctica, cuaderno) =====================
m9Ficha('jefeZ', { n: 'The Mountain', real: 'Z boson', fam: 'Gauge boson of the weak force', carga: '0', masa: 97, masaTxt: '91.19 GeV, about 97 protons', comp: 'Nothing. It is elementary', quarks: [],
    vidaReal: '2.6 × 10⁻²⁵ s', siente: 'Weak only', ataca: 'It decays every few seconds with the real fractions. Jets, invisible neutrinos or a lepton pair.', truco: 'Only the W hurts it. The Photon and the Gluon pass straight through.',
    datoJuega: false, dato: 'The width of the Z peak at LEP showed there are exactly three light neutrinos.', fid: 'Simplificada', fidTxt: 'Mass, width, branching ratios and the three neutrinos are real. Neutrinos do not hurt anyone. Here they do, as licence.', cuadro: 'z15_v135_q0', aviso: '',
    practica: { que: ['The neutral partner of the W. The LEP collider at CERN made about 17 million.', 'How often it decays into invisible neutrinos shows there are three kinds.'], ataca: ['Orange cones are sprays of quark particles. Coloured lanes are pairs of leptons.', 'A shaking floor means invisible neutrinos. Move off the cracks.'], mata: ['It has no electric charge and no colour. Photon and Gluon do nothing.', 'Hit it with the W. The W and the Z act on each other, so it does real damage.'], fuerza: 2, n: 1, jefe: true, quien: 'varela', sale: () => window.__saca('jefeZ') } },
  { sala: [['What it is here', 0, 'The boss of level 1. A mountain of violet glass with the shape of its own resonance peak, one eye at the top and three slots at its base, one per neutrino. It floats eight metres from you.'],
      ['Phase one, below the peak', 0, 'As you wear it down the beam climbs toward 91.19 GeV and it decays more often. Seven in ten into quark jets, orange cones. Two in ten into invisible neutrinos, warned only by cracks in the floor. One in ten into a lepton pair down two coloured lanes.'],
      ['Phase two, counting neutrinos', 0, 'Below 60 % it stops and counts. Three ghost bands sweep the hall, one per flavour, each with a gap between two posts. The monitor draws the LEP curves for two, three and four neutrinos.', 'Then it rings. Two violet rings of pressure with a gap between them. Stand in the gap.'],
      ['Phase three, the peak sharpens', 0, 'Below 25 % its peak narrows and every decay comes sooner.']],
    rompe: [['*Only the W', 0, 'The Z is neutral and colourless. The Photon has no charge to push and the Gluon no colour to grab, so both pass through. A grey IMMUNE shield says so.', 'The W does touch it, because W and Z particles can grab each other. The W hits it hard.']],
    real: [['What it is', 2, 'The neutral carrier of the weak force. 91.19 GeV. It lives about 2.6 × 10⁻²⁵ s and decays to quarks 69.9 %, to each charged lepton 3.4 % and to neutrinos 20.0 %.'], ['How LEP measured it', 3, 'From 1989 to 1995 LEP swept the beam energy across the peak. The width, 2.4955 GeV, includes the invisible decays. Exactly three light neutrinos fit.'], ['History', 3, 'Found at CERN in 1983 by UA1 and UA2, a few months after the W.']],
    rigor: [['What is real', 0, 'Mass, width, peak shape, branching ratios, the W and Z grabbing each other, no photon or gluon grip, and three families.'], ['What the game simplifies', 0, 'Neutrinos pass through people without a trace. Here they hit you, as licence.', 'The two rings of pressure and the three sweeping bands are licence too. Pictures of a resonance and of the count, not something a Z does.']] },
  { espin: '1', decae: 'Quark pairs, lepton pairs or neutrinos', tam: 'A point', vida: '2.6 × 10⁻²⁵ s', observa: null });
