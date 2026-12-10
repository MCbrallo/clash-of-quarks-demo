// El neutrino, el Fantasma de Souto.
// Su idea es la oscilación de sabor. Nace con el sabor del leptón que lo acompaña y, según la distancia que recorre, su color fluye
// del cian (electrón) al violeta (muon) y al naranja (tau). La W lo detecta como el leptón de su color en ese instante, con la
// probabilidad de cada sabor en ese punto. Fotón y Gluon lo atraviesan con una onda. El Z lo empuja y lo deja igual. No muere, se va.
// En la sala pasa a ser un tipo m9 (monstruos9.js), así su paso, su dibujo y su W viven aquí sin tocar juego.js.
// Momento épico. Un haz de diez neutrinos cruza la sala de pared a pared, todos con la misma fase, como el haz CNGS de CERN a Gran Sasso.
'use strict';

// ===================== la física del sabor =====================
// Fase en vueltas. 0 electrón, 1/3 muon, 2/3 tau. Una vuelta son NU15.LC metros recorridos (licencia, ver RIGOUR).
const NU15 = {
  LC: 18, F0: { e: 0, mu: 1 / 3, tau: 2 / 3 }, giro: [0, 75, 195],            // giro de tono desde el cian del atlas hasta el violeta y el naranja de la biblia
  sim: ['νₑ', 'νμ', 'ντ'], nom: ['electron', 'muon', 'tau'],
  HAZ: { n: 10, vel: 6, aviso: 1.6, ola: 4, prob: 0.35 },                     // el haz. Diez, como los diez ντ de OPERA en el haz CNGS
};
const NU15_HEX = () => [BIBLIA.lepton.e, BIBLIA.lepton.mu, BIBLIA.lepton.tau];
const NU15_F = () => NU15.F || (NU15.F = NU15_HEX().map(kitF));
// Probabilidad de cada sabor en la fase f. Picos limpios y cambios cortos. Suman 1
function nuProb(f) { const w = [0, 1, 2].map(k => Math.pow(Math.cos(Math.PI * (f - k / 3)), 8)), s = w[0] + w[1] + w[2] || 1; return [w[0] / s, w[1] / s, w[2] / s]; }
const nuDom = (P) => P[0] >= P[1] && P[0] >= P[2] ? 0 : P[1] >= P[2] ? 1 : 2;
const nuSegundo = (P, k) => { let b = -1, v = -1; for (let i = 0; i < 3; i++) if (i !== k && P[i] > v) { v = P[i]; b = i; } return b; };
function nuMezcla(P) { const F = NU15_F(); return [0, 1, 2].map(c => P[0] * F[0][c] + P[1] * F[1][c] + P[2] * F[2][c]); }
// La fase de un neutrino de la sala. Depende de la distancia recorrida, no del tiempo
function nuFase(m) { if (m.haz && G.nuHaz) return nuFaseHaz(G.nuHaz, m.nuHx); return (m.nuF0 || 0) + (m.nuL || 0) / NU15.LC; }
// En el haz la fase sale de la distancia a la pared por la que entra. Las franjas de color quedan quietas en la sala y el haz pasa por ellas
function nuFaseHaz(H, x) { return NU15.F0.mu + Math.max(0, (H.lado * LIM.x - x) * H.lado) / NU15.LC; }

// ===================== el cuerpo, pintado por código =====================
// Un fantasma de luz de 28 texeles. Cabeza redonda, dos bracitos, cola que ondula y un solo núcleo puntual en el pecho, porque es elemental.
// El color va por filas. La fase de cada fila adelanta un poco hacia la cola, así el sabor nuevo entra por abajo y sube por el cuerpo.
// o.atlas lo pinta opaco, en cian y sin flotar, para sacar los cuadros de la sala (juego/nu15_cuadros.mjs).
// Ocho direcciones. th es hacia dónde mira el fantasma, en grados desde la cámara. 0 de frente (vista 180) y 180 de espaldas
// (vista 0). La de lado va girada unos 25 grados hacia ti, como el pión. a es lo lateral, d hacia donde mira. Los cortes del cuerpo son redondos, así que
// el contorno casi no cambia. Lo que gira es la cola, que se curva hacia atrás, la cara, el núcleo del pecho y la espalda con su pliegue.
const NU16_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
function nu16Vista(V) { const th = (NU16_TH[V] !== undefined ? NU16_TH[V] : 180 - V) * Math.PI / 180; return { V, co: Math.cos(th), si: Math.sin(th) }; }
// Un ojo de los del kit, uno solo y con su ancho (w de 0 a 1), para el que se va al borde de la cabeza
function nu16Ojo(c, ox, y, r, w, estado, mira, t, s) { const cierra = estado === 'muere' ? 0.3 : estado === 'cortado' ? 0.5 : (Math.floor((t || 0) * 0.7) % 5 === 0 && ((t || 0) * 0.7) % 1 < 0.12) ? 0.15 : 1, rw = Math.max(0.5, r * w);
  c.fillStyle = '#ffffff'; c.fillRect(Math.round(ox - rw), Math.round(y - r * cierra), Math.max(1, Math.round(rw * 2)), Math.max(1, Math.round(r * 2 * cierra)));
  c.fillStyle = '#0a0e24'; const pr = Math.max(1, Math.round(r * 0.9 * Math.max(0.6, w))); c.fillRect(Math.round(ox - pr / 2 + mira * rw * 0.4), Math.round(y - pr / 2), pr, Math.max(1, Math.round(pr * cierra)));
  if (estado === 'avisa' || estado === 'ataca') c.fillRect(Math.round(ox - rw - 1), Math.round(y - r - 2 + (s > 0 ? 0 : 1)), Math.round(rw * 2 + 2), 1);
  if (estado === 'recibe') c.fillRect(Math.round(ox - rw), Math.round(y), Math.max(1, Math.round(rw * 2)), 1); }
function nuPinta(c, e, te, caja, o) {
  const K = o.kit, u = o.u, t = o.t, atlas = !!o.atlas, HX = NU15_HEX(), T3 = HX.map(K.tonos), Vw = o.vista !== undefined ? nu16Vista(o.vista) : null, si = Vw ? Vw.si : 1, co = Vw ? Vw.co : 0;
  const fase = atlas ? 0 : t / 6;
  let lift = atlas ? 0 : 5 + Math.round(Math.sin(t * 2.4) * 1.5), sx = 1, sy = 1, dx = 0, alfa = atlas ? 1 : 0.88, onda = 0, blanco = 0, gris = 0, rot = 0, wav = 1, brazo = 0, boca = 'o', estela = 0, condensa = 0, aro = 0, flecha = 0, zflash = 0;
  const ease = (v) => 1 - Math.pow(1 - Math.max(0, Math.min(1, v)), 3);
  if (e === 'nace') { const s = 0.3 + 0.7 * ease(u * 1.2); sx = sy = s; blanco = Math.max(0, 1 - u * 1.4); alfa = 0.45 + 0.35 * u; lift = Math.round(lift * u); }
  else if (e === 'avanza') { wav = 1.8; dx = Math.round(Math.sin(te * 3) * 1.5); rot = 0.06; brazo = Math.sin(te * 6) * 1.5; }
  else if (e === 'avisa') { alfa = 0.8 + 0.2 * u; blanco = 0.12 + 0.25 * Math.abs(Math.sin(te * 14)); dx = u > 0.35 ? Math.round(Math.sin(te * 55)) : 0; sy = 1 - 0.1 * u; sx = 1 + 0.08 * u; boca = 'O'; brazo = -2 * u; }
  else if (e === 'ataca') { const k = Math.sin(u * Math.PI); dx = Math.round(k * 9); sx = 1 + 0.32 * k; sy = 1 - 0.16 * k; alfa = 1; estela = k; boca = 'O'; blanco = 0.2 * k; rot = 0.12 * k; brazo = -2.5 * k; }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.6); dx = -Math.round(7 * Math.sin(Math.min(1, u * 2) * Math.PI / 2) * (1 - u)); sx = 1 - 0.18 * k; sy = 1 + 0.12 * k; zflash = k; boca = 'o'; rot = -0.15 * k; }
  else if (e === 'atraviesa') { onda = 1 - 0.7 * u; alfa = 0.55 + 0.25 * u; boca = 'O'; }
  else if (e === 'cortado') { rot = Math.sin(te * 13) * 0.28 * (1 - 0.5 * u); gris = 0.45 * (1 - 0.4 * u); boca = '-'; lift = Math.round(lift * 0.6); }
  else if (e === 'transforma') { aro = u < 0.4 ? u / 0.4 : 0; condensa = u < 0.3 ? 0 : (u - 0.3) / 0.7; }
  else if (e === 'muere') { dx = Math.round(u * u * 42); sx = 1 + 0.7 * u; sy = 1 - 0.45 * u; alfa = 0.8 * (1 - u * 0.85); flecha = Math.min(1, u * 1.6); estela = 0.6 * (1 - u); }
  else if (e === 'pose') { brazo = Math.sin(te * 3.1) * 2.5; wav = 1.2; }
  if (o.sil) { alfa = 1; onda = 0; }
  const ci = atlas && o.ciclo !== undefined ? o.ciclo * 6.2832 : null;          // los cuadros de la sala se sacan en un ciclo cerrado
  if (ci !== null && e === 'avanza') { dx = 0; brazo = Math.sin(ci) * 1.6; }
  // la fase de la escena. En transforma se congela en el sabor que la W ve
  const fz = e === 'transforma' ? Math.round((t - te) / 6 * 3) / 3 : fase;
  const kRow = (ly) => nuDom(nuProb(fz + 0.06 * (ly + 28) / 28));
  // el contorno del cuerpo en coordenadas propias (punta de la cola en 0, cabeza arriba en −28). Cúpula, cuerpo y una cola que se curva hacia atrás
  const hc = -19.5, R = 8.5, cola = (s) => { const cv = -4.2 * Math.pow(s, 2.2), wv = Math.sin((ci !== null ? ci : t * 3.2 * wav) - s * 4) * 2.2 * s * s; return Vw ? cv * si + wv * co : cv + wv; };      // la curva va hacia atrás (d) y la onda de lado (a)
  const fila = (ly) => { if (ly < -28.5 || ly > 0.5) return null; if (ly <= hc) { const d = ly - hc, w = Math.sqrt(Math.max(0, R * R - d * d)); return w < 1.6 ? null : [0, w]; } const s = (ly - hc) / -hc;
    const w = s < 0.5 ? R * (1 - 0.16 * s / 0.5) : R * 0.84 * (1 - Math.pow((s - 0.5) / 0.5, 1.25)); return [cola(s), w + 0.5 + 0.7 * s * Math.sin(ly * 0.9 - (ci !== null ? ci * 2 : t * 6))]; };
  const brazos = [[-1, -13 + brazo * 0.6], [1, -14 - brazo]];
  const dentro = (lx, ly) => { const F = fila(ly); if (F && Math.abs(lx - F[0]) <= F[1]) return F; for (const [sg, by] of brazos) { const ax = sg * 9.3, d = Math.hypot((lx - ax) * 0.9, ly - by); if (d <= 2.3) return [0, R]; } return null; };
  const cs = Math.max(0, 1 - condensa * 1.6);                                   // al condensarse el fantasma se encoge hasta desaparecer en el orbe
  const S0 = sx * (condensa ? Math.max(0.05, cs) : 1), S1 = sy * (condensa ? Math.max(0.05, cs) : 1), cr = Math.cos(rot), sr = Math.sin(rot), py = -14;
  const local = (X, Y) => { let x = X - dx, y = Y + lift - py; const x2 = x * cr + y * sr, y2 = -x * sr + y * cr; return [x2 / S0, (y2 + py) / S1]; };
  const aCanvas = (lx, ly) => { const x = lx * S0, y = (ly - py) * S1; return [Math.round(x * cr - y * sr + dx), Math.round(x * sr + y * cr + py - lift)]; };
  const px = (x, y, col, a) => { c.globalAlpha = a; c.fillStyle = col; c.fillRect(x, y, 1, 1); };
  const tinta = (col) => { let r = col; if (blanco) r = K.mezcla(r, '#ffffff', blanco); if (gris) r = K.mezcla(r, '#7a84a8', gris); return r; };
  // la estela de la embestida y de la salida. Rayas del color de su fila hacia atrás
  // con vista la estela sale por detrás de donde mira. De lado hacia atrás, de frente hacia arriba (lo que se aleja de la cámara sube en la pantalla) y de espaldas hacia abajo
  const eX = Vw ? -si : -1, eY = Vw ? -co * 0.55 : 0, eL = Math.hypot(eX, eY) || 1;
  if (estela > 0.05 && !o.sil) for (let ly = -26; ly <= -3; ly += 3) { const k = kRow(ly), F = fila(ly), r0 = F ? F[1] : 6, lat = Vw ? [-0.8, 0, 0.8][((Math.round(ly / 3) % 3) + 3) % 3] * r0 * Math.abs(co) : 0, [x0, y0] = aCanvas((F ? F[0] : 0) + (Vw ? eX * r0 + lat : -6 - (F ? F[0] : 0)), ly), L = Math.round((6 + (ly % 2 ? 4 : 0)) * estela * 1.6) * (Vw ? 0.5 + 0.5 * eL : 1);
    for (let i = 0; i < L; i++) if ((i + ly) % 4 !== 3) px(Math.round(x0 + (Vw ? eX / eL : -1) * (2 + i)), Math.round(y0 + (Vw ? eY / eL : 0) * (2 + i)), T3[k].cla, 0.6 * (1 - i / Math.max(1, L)) * estela); }
  // la flecha de la energía que falta, a trazos, al irse por la pared
  if (flecha > 0 && !o.sil) { const [xa, ya] = [-14, -12 - lift], xb = Math.round(-14 + (dx + 2) * flecha); for (let x = xa; x < xb; x++) if (((x - xa) >> 1) % 2 === 0) px(x, ya, '#c8d0ec', 0.85); if (flecha > 0.5) for (let i = 0; i < 4; i++) { px(xb - i, ya - i, '#c8d0ec', 0.9); px(xb - i, ya + i, '#c8d0ec', 0.9); } }
  // el cuerpo, texel a texel. Un filo de luz opaco y el interior translúcido, como una medusa de luz
  if (cs > 0.04) for (let Y = -48; Y <= 2; Y++) for (let X = -30; X <= 46; X++) {
    let [lx, ly] = local(X, Y); if (onda) lx += Math.sin(ly * 0.7 - te * 28) * 2.4 * onda;
    const F = dentro(lx, ly); if (!F) continue;
    const k = kRow(ly), T = T3[k], rel = (lx - F[0]) / Math.max(1, F[1]);
    const iz = !dentro(lx - 1 / S0, ly), de = !dentro(lx + 1 / S0, ly), ar = !dentro(lx, ly - 1 / S1), ab = !dentro(lx, ly + 1 / S1), borde = iz || de || ar || ab;
    let col, a = alfa;
    if (borde) { col = (iz || ar) && !(de || ab) ? T.bri : (de || ab) && !(iz || ar) ? T.med : T.cla; a = Math.min(1, alfa + 0.25); }
    else { const dl = Math.hypot(lx + 3.2, ly + 23.5); col = dl < 3.2 ? T.cla : rel > 0.55 || ly > -4 ? K.mezcla(T.med, T.osc, 0.5) : T.med; a = alfa * 0.94; }
    if (k !== kRow(ly - 1.2)) { col = T.bri; a = Math.min(1, alfa + 0.2); }    // el frente del sabor que sube brilla
    if (zflash && rel < -0.4) col = K.mezcla(col, BIBLIA.fuerza.z, 0.6 * zflash);  // el empujón del Z le da de frente
    px(X, Y, tinta(col), a);
  }
  // la espalda. Sin cara. Un pliegue de luz baja por el medio de la espalda, la nuca es más oscura y abajo el borde de la cola, que se curva hacia ti, brilla
  if (Vw && co < -0.05 && cs > 0.5 && !o.sil) { const k = Math.min(1, -co * 1.4);
    for (let ly = -26; ly <= -4; ly++) { const F = fila(ly); if (!F) continue; const [x, y] = aCanvas(F[0] - F[1] * si * 0.92, ly), Tk = T3[kRow(ly)];      // el espinazo, por donde la espalda da a la cámara
      if (ly < -21) { px(x, y, tinta(K.mezcla(Tk.med, Tk.osc, 0.5 * k)), alfa); px(x - 1, y, tinta(K.mezcla(Tk.med, Tk.osc, 0.35 * k)), alfa); px(x + 1, y, tinta(K.mezcla(Tk.med, Tk.osc, 0.35 * k)), alfa); }      // la nuca
      else if (ly % 3 !== 0) { px(x, y, tinta(Tk.cla), Math.min(1, alfa + 0.15)); if (k > 0.6) px(x + 1, y, tinta(K.mezcla(Tk.med, Tk.osc, 0.6)), alfa); } }
    { const F = fila(-5); if (F) { const Tk = T3[kRow(-5)], n = Math.max(2, Math.round(F[1] * 0.8 * k)); for (let j = -n; j <= n; j++) { const v = j / n, [x, y] = aCanvas(F[0] + j, -6.5 + 2.6 * v * v);      // el labio de la cola que se curva hacia la cámara, un arco de luz con su sombra debajo
      px(x, y, tinta(Tk.bri), Math.min(1, alfa + 0.15)); px(x, y + 1, tinta(K.mezcla(Tk.med, Tk.osc, 0.7)), alfa); } } } }
  // chispas de luz que suben por dentro, el sabor fluye
  if (cs > 0.4 && !o.sil) for (let i = 0; i < 3; i++) { const ly = -3 - ((t * 11 + i * 8.3) % 22), F = fila(ly); if (!F) continue; const [x, y] = aCanvas(F[0] + Math.sin(t * 5 + i * 2) * F[1] * 0.4, ly); px(x, y, '#ffffff', 0.7 * alfa); }
  // el bri arriba a la izquierda de la cabeza
  if (cs > 0.5 && !o.sil) { const [x, y] = aCanvas(-5, -24.5); px(x, y, tinta(T3[kRow(-24)].bri), 1); px(x + 1, y, tinta(T3[kRow(-24)].bri), 1); px(x, y + 1, tinta(T3[kRow(-24)].bri), 1); }
  // el núcleo puntual, blanco y latiendo. Un solo punto, porque es elemental
  if (cs > 0.3 && Vw && co < -0.3 && !o.sil) { const [x, y] = aCanvas(fila(-10.5)[0], -10.5); c.globalAlpha = 1; c.fillStyle = tinta(T3[kRow(-10)].bri); c.fillRect(x - 1, y - 1, 2, 2); }      // de espaldas el núcleo se ve por dentro de la luz, sin destello
  else if (cs > 0.3) { const [x, y] = aCanvas(Vw ? fila(-10.5)[0] + 0.5 * co + 3 * si : 0.5, -10.5), late = Math.floor(t * 6) % 2; c.globalAlpha = 1; c.fillStyle = '#ffffff'; c.fillRect(x - 1, y - 1, 2, 2); if (late && !o.sil) { c.fillStyle = tinta(T3[kRow(-10)].bri); c.fillRect(x - 2, y - 1, 1, 2); c.fillRect(x + 1, y - 1, 1, 2); c.fillRect(x - 1, y - 2, 2, 1); c.fillRect(x - 1, y + 1, 2, 1); } }
  // la cara. Ojos del kit con su expresión y una boca que cambia
  if (cs > 0.5 && !o.sil && !Vw) { const [ex, ey] = aCanvas(1.5, -20); c.globalAlpha = 1; K.ojos(c, ex, ey, 7, Math.max(1, Math.round(2 * Math.min(S0, S1))), e === 'transforma' ? 'avisa' : e, o.mira, t);
    const [mx, my] = aCanvas(2, -15); c.fillStyle = '#0a0e24'; if (boca === 'O') c.fillRect(mx - 1, my - 1, 3, 3); else if (boca === '-') c.fillRect(mx - 1, my, 3, 1); else c.fillRect(mx, my, 2, 2); }
  else if (cs > 0.5 && !o.sil) { c.globalAlpha = 1; const r = Math.max(1, Math.round(2 * Math.min(S0, S1))), mi = Math.max(-1, Math.min(1, si * 0.9 + (o.ojeo || 0) * Math.max(0, co)));      // la cara en su vista. De frente te mira, de lado un ojo y de espaldas nada
    for (const sg of [-1, 1]) { const z = -sg * 3.5 * si + 6.5 * co; if (z < 1.2) continue; const [ex, ey] = aCanvas(fila(-20)[0] + sg * 3.5 * co + 6.5 * si, -20); nu16Ojo(c, ex, ey, r, Math.min(1, 0.35 + z / 6), e === 'transforma' ? 'avisa' : e, mi, t, sg); }
    if (co * 7 - 0.5 * si > 1) { const [mx, my] = aCanvas(fila(-15)[0] + 0.5 * co + 7 * si, -15); c.fillStyle = '#0a0e24'; if (boca === 'O') c.fillRect(mx - 1, my - 1, co > 0.6 ? 3 : 2, 3); else if (boca === '-') c.fillRect(mx - 1, my, co > 0.6 ? 3 : 2, 1); else c.fillRect(mx, my, co > 0.6 ? 2 : 1, 2); } }
  // transforma. La W cierra un aro violeta y el fantasma se condensa en el leptón cargado de su color, con su borde azul de carga negativa
  if (aro > 0 && !o.sil) { const r = 15 - 8 * aro; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832 + t * 3; if (i % 3 === 2) continue; px(Math.round(Math.cos(a) * r), Math.round(-14 - lift + Math.sin(a) * r * 0.9), BIBLIA.debil, 0.95); } }
  if (condensa > 0) { const k = nuDom(nuProb(fz)), T = T3[k], r = Math.round(2 + 5 * Math.min(1, condensa * 1.5)), cy = -12 - lift;
    c.globalAlpha = 1; c.fillStyle = BIBLIA.carga.neg.luz; c.beginPath(); c.arc(0, cy, r + 1.5, 0, 6.2832); c.fill(); K.bola(c, 0, cy, r, T.med); c.fillStyle = '#ffffff'; c.fillRect(-1, cy - 1, 2, 2);
    if (condensa > 0.6) { const n = Math.floor((te * 10) % 4); c.fillStyle = T.bri; c.fillRect(-1, cy - r - 3 - n, 2, 2); c.fillRect(-1, cy + r + 2 + n, 2, 2); c.fillRect(-r - 3 - n, cy - 1, 2, 2); c.fillRect(r + 2 + n, cy - 1, 2, 2); }
    if (condensa > 0.5) K.ojos(c, 1, cy - 1, 5, 1, 'pose', o.mira, t); }
  c.globalAlpha = 1;
}

// ===================== las cinco vistas de la sala =====================
// Cinco vistas dibujadas con nuPinta (o.atlas, opaco y en cian, el color del sabor lo pone el giro de tono de la sala) y horneadas con juego/ente_vistas.mjs.
// Las otras tres en espejo. Por vista ocho de flotar (m), seis del aviso y la embestida con su estela (a) y tres de la onda cuando una fuerza lo atraviesa (o).
// Es luz, así que brilla entero y la normal es plana, como los cuadros de antes. Nombres nu16_v<vista>_<estado><i>, como nu16_v135_a3.
const NU16_A = [['avisa', 0.2], ['avisa', 0.7], ['ataca', 0.3], ['ataca', 0.5], ['ataca', 0.75], ['avisa', 0.95]], NU16_OJEO = [0, 0, 1, 0, 0, -1, 0, 0];
const NU16_VISTAS = { pre: 'nu16', v: [0, 45, 90, 135, 180], lado: 90, n: { m: 8, a: 6, o: 3 }, pases: ['color'], emis: 'todo',
  hornea(v, st, i) {
    if (st === 'm') return { e: 'avanza', te: 0.3, t: 2 + i / 8, extra: { atlas: true, ciclo: i / 8, ojeo: NU16_OJEO[i] } };
    if (st === 'a') return { e: NU16_A[i][0], te: NU16_A[i][1] * 0.8, t: 2.3 + i * 0.1, extra: { atlas: true } };
    if (st === 'o') return { e: 'atraviesa', te: [0.1, 0.3, 0.5][i] * 0.5, t: 2.5, extra: { atlas: true } };
    return null; } };
// Hacia dónde mira. Flota recto hacia ti, así que va de cara. El haz cruza de lado. Al embestir mira por su línea. Al irse da la espalda a la sala
function nuRumbo(m) {
  if (m.haz && G.nuHaz) return dirElige(m, { dx: -G.nuHaz.lado, dy: 0, ya: true });
  if (m.est === 'ataca') return m.fijo ? dirElige(m, { dx: m.bx - m.sx, dy: m.by - m.sy, ya: true, hist: 6 }) : dirElige(m, { mira: G.J, ya: true, hist: 6 });
  return dirElige(m, { hacia: G.J, peso: m.sale ? 0 : 0.3 });
}

// ===================== en la sala =====================
const NU15_FR = (s, i, n, viejo) => { const k = 'nu15_' + s + (i === null ? '' : i); return (typeof M !== 'undefined' && M.frames && M.frames[k]) ? k : viejo; };
function nuIni(m) { if (m.nuIni) return; m.nuIni = true; const s = m.sabor === 'mu' ? 'mu' : m.sabor === 'tau' ? 'tau' : 'e'; m.nuNace = s === 'e' ? 0 : s === 'mu' ? 1 : 2; if (m.nuF0 === undefined) m.nuF0 = NU15.F0[s]; m.nuL = m.nuL || 0; m.nuR = []; m.nuPx = m.x; m.nuPy = m.y; }
const nuOculto = (m) => !!(m.haz && (G.t < (G.nuHaz ? G.nuHaz.t0 + NU15.HAZ.aviso : 0) || Math.abs(m.nuHx) > LIM.x - 0.05));
// Fotón y Gluon lo atraviesan. Se nota por la onda del color de la fuerza que lo cruza (danaMonstruo marca m.tNo y no hace nada más)
function nuOnda(m, col) { if (G.t - ((m.nuOnda && m.nuOnda.t0) || -9) < 0.3) return; m.nuOnda = { t0: G.t, col }; efecto({ k: 'onda', x: m.x, y: m.y, z: (m.z || 0) + 0.7, r0: 6, r1: 30, dur: 0.35, col, gr: 2 }); }
function nuQueFuerza(m) {
  if ((G.latigos || []).some(l => G.t - l.t0 < 0.06) || (G.chorros || []).some(c => G.t - c.t0 < 0.08)) return kitF(BIBLIA.fuerza.gluon);
  return kitF(BIBLIA.fuerza.foton); }
// El haz. Diez neutrinos de muon en dos filas, de pared a pared, todos con la misma fase
function nuHazLanza() {
  const J = G.J, lado = J.x > 0 ? -1 : 1, y = clamp(J.y + ent(-1.2, 1.2), LIM.y0 + 2, LIM.y1 - 2), H = G.nuHaz = { t0: G.t, lado, y, conv: 0, tau: 0, vistos: 0 };
  const e0 = G.estres; G.estres = true;
  for (let i = 0; i < NU15.HAZ.n; i++) { const col = i % 5, fil = Math.floor(i / 5), hx = lado * (LIM.x - 0.2 + col * 1.3 + fil * 0.65), hy = y + (fil ? 0.85 : -0.85);
    const n = engendra('neutrino', clamp(hx, -LIM.x, LIM.x), hy); if (n.fantasma) continue; n.sabor = 'mu'; n.anti = false; n.haz = { i }; n.nuHx = hx; n.nuHy = hy; n.reloj = 999; n.esp = lado > 0; n.cd = 99; }
  G.estres = e0; epicoToma('haz', NU15.HAZ.aviso + 1, () => G.mon.some(o => o.haz && !o.muerto && o.t === 'neutrino'));
  texto(0, y + 2.8, 'NEUTRINO BEAM', kitF(BIBLIA.debil)); if (SON.hito) SON.hito();
  if (typeof m9Radio === 'function') m9Radio('Neutrino beam. Ten of them, marching in step. You get one catch. Make it an orange one.', 'varela', 6);
}
const NU15_M = {
  alto0: 0.3, get frame0() { return M.frames && M.frames.nu16_v180_m0 ? 'nu16_v180_m0' : 'neutrino_m0'; },
  paso(m, dt, d, ux, uy) {
    nuIni(m); const T = TIPOS.neutrino, J = G.J, t = G.t;
    if (m.nuPx !== undefined) { m.nuL += Math.hypot(m.x - m.nuPx, m.y - m.nuPy); } m.nuPx = m.x; m.nuPy = m.y;
    const R = m.nuR, ul = R[R.length - 1]; if (!ul || Math.hypot(m.x - ul.x, m.y - ul.y) > 0.4) { R.push({ x: m.x, y: m.y, f: nuFase(m) }); if (R.length > 36) R.shift(); }
    if (m.tNo !== m.nuTNo) { if (m.tNo !== undefined) nuOnda(m, nuQueFuerza(m)); m.nuTNo = m.tNo; }      // le pasó una fuerza que no siente
    { const L = G.laser; if (L && G.t - L.t < 0.06 && L.x1 !== undefined && distSeg(m.x, m.y, L.x0, L.y0, L.x1, L.y1) < 0.6) nuOnda(m, kitF(BIBLIA.fuerza.foton)); }
    // el haz cruza recto y no ataca
    if (m.haz) { const H = G.nuHaz; m.reloj = 999; if (!H) { m.muerto = true; return; } if (t < H.t0 + NU15.HAZ.aviso) return;
      m.nuHx -= H.lado * NU15.HAZ.vel * dt; m.x = clamp(m.nuHx, -LIM.x, LIM.x); m.y = m.nuHy + 0.15 * Math.sin(t * 3 + m.haz.i); m.z = 0.35 + 0.1 * Math.sin(t * 2.4 + m.haz.i); m.esp = H.lado > 0;
      if (!m.nuPasa && Math.hypot(J.x - m.x, J.y - m.y) < 0.9) { m.nuPasa = true; nuOnda(m, kitF(BIBLIA.lepton.mu)); if (!H.pasa) { H.pasa = true; texto(J.x, J.y + 2.4, 'it passes through you', kitF(BIBLIA.debil)); } }
      if (Math.sign(m.nuHx) === -H.lado && Math.abs(m.nuHx) > LIM.x + 0.8) { m.muerto = true; G.escapan = (G.escapan || 0) + 1; }
      return; }
    if (!m.nuVisto) { m.nuVisto = true; if (!G.nuHaz && (G.oleada || 0) >= NU15.HAZ.ola && azar() < NU15.HAZ.prob && epicoLibre('haz')) nuHazLanza();      /* árbitro común */ }
    // se va por la pared. Nada lo retiene
    if (m.sale) { const ax = LIM.x - Math.abs(m.x), ay = Math.min(m.y - LIM.y0, LIM.y1 - m.y), sx = ax < ay ? Math.sign(m.x || 1) : 0, sy = ax < ay ? 0 : (m.y - LIM.y0 < LIM.y1 - m.y ? -1 : 1);
      m.x += sx * 7 * dt; m.y += sy * 7 * dt; m.sal = (m.sal || 0) + dt; m.est = 'vive';
      if (Math.min(LIM.x - Math.abs(m.x), m.y - LIM.y0, LIM.y1 - m.y) < 0.1) m.nuMuro = (m.nuMuro || 0) + dt;
      if (m.nuMuro > 0.45 || m.sal > 2.5) { m.muerto = true; G.escapan = (G.escapan || 0) + 1; flecha(clamp(m.x, -LIM.x, LIM.x), clamp(m.y, LIM.y0, LIM.y1), Math.atan2(sy, sx), null, false); }
      return; }
    if (m.reloj > 0) { m.reloj -= dt; if (m.reloj <= 0) { m.sale = true; m.est = 'vive'; return; } }
    if (m.est === 'ataca') { m.q += dt / T.dur; nuAtaque(m, ux, uy); if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(T.cd[0], T.cd[1]); } }
    else { m.esp = J.x - m.x < 0; m.x += ux * T.vel * dt; m.y += uy * T.vel * dt; m.dist += T.vel * dt; m.anda = true; m.z = 0.3 + 0.12 * Math.sin(t * 2.4 + m.id); if (m.cd <= 0 && d < 1.5) empieza(m); }
  },
  W(m) { return !nuOculto(m) && !(m.haz && G.nuHaz && G.nuHaz.conv >= 1); },      /* el haz da una sola captura. Lo pide el diseño, solo tienes una W */
  noW: 'one beam, one catch. The rest fly on',
  transforma(m, s) { return nuDetecta(m); },
  dibuja(m, S, pon) { nuDibuja(m, S, pon); },
};
// Interacción débil. No avisa en el suelo, se vuelve sólido, te atraviesa y deja una flecha de energía que falta. No hace daño
function nuAtaque(m, ux, uy) {
  const J = G.J, q = m.q, TM = TIEMPOS.neutrino;
  if (!m.fijo && q >= TM.fija) { m.fijo = true; m.sx = m.x; m.sy = m.y; m.bx = J.x; m.by = J.y; }
  if (m.fijo && q < TM.fin) { const u = (q - TM.fija) / (TM.fin - TM.fija) * 1.4; m.x = m.sx + (m.bx - m.sx) * u; m.y = m.sy + (m.by - m.sy) * u;
    if (!m.hecho && Math.hypot(J.x - m.x, J.y - m.y) < 0.9) { m.hecho = true; if (J.inv <= 0 && J.dash <= 0) { J.inv = 0.3; texto(J.x, J.y + 2.4, 'it passes through you', kitF(BIBLIA.debil)); flecha(J.x, J.y, Math.atan2(uy, ux), null, false); SON.toque(m.x, m.y);
      const P = nuProb(nuFase(m)), col = nuMezcla(P); efecto({ k: 'onda', x: J.x, y: J.y, z: 0.9, r0: 8, r1: 44, dur: 0.35, col, gr: 2 }); } } }
  m.z = 0.3 + 0.12 * Math.sin(G.t * 2.4 + m.id);
}
// La W. Ve el neutrino como el leptón de un sabor, con la probabilidad de cada sabor en ese punto del camino. Corriente con carga
function nuDetecta(m) {
  const f = nuFase(m), P = nuProb(f), r = azar(); let k = r < P[0] ? 0 : r < P[0] + P[1] ? 1 : 2;
  const tauT = typeof TIPOS !== 'undefined' && TIPOS.tau && TIPOS.tau.m9;      /* dirección de arte. Si no está, la variante vieja */
  if (k === 2 && !tauT && !(typeof VARIANTES !== 'undefined' && VARIANTES.tau)) k = 1;
  const p = pies(m.x, m.y, (m.z || 0) + 0.8), col = NU15_F()[k], c0 = clave(m), haz = m.haz && G.nuHaz;
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 5, r1: 36, dur: 0.4, col: VIOL, gr: 2 }); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.7, r0: 10, r1: 70, dur: 0.6, col, gr: 3 });
  efecto({ k: 'luz', x: m.x, y: m.y, z: 0.8, dur: 0.3, col, r: 40, fz: 2, lf: 0.8 }); chispas(p[0], p[1], 18, BLANCO, col, 30, 150, 0, Math.PI, 0, 0.45);
  G.cambios++; G.cambiados[c0] = (G.cambiados[c0] || 0) + 1; mide(c0);
  if (k !== m.nuNace) G.oscila = (G.oscila || 0) + 1;
  const t = k === 0 ? 'chispa' : 'muon'; m.t = t; m.haz = null; m.sale = false;
  if (k === 2 && tauT) { m.t = 'tau'; m.var = undefined; m.hp = TIPOS.tau.hp; m.reloj = Math.max(2.2, TIPOS.tau.vida * expo()); m.canalI = typeof tauSortea === 'function' ? tauSortea(azar()) : undefined; m.reloj0 = m.reloj; m.rompe = null; m.tFin = undefined; m.par = undefined; }
  else if (k === 2) { const V = VARIANTES.tau; m.var = 'tau'; m.hp = V.hp; m.reloj = V.vida * expo(); } else { m.var = undefined; m.hp = TIPOS[t].hp; m.reloj = vidaDe(t); }
  m.est = 'vive'; m.q = 0; m.z = 0; m.cd = ent(TIPOS[m.t].cd[0], TIPOS[m.t].cd[1]); m.atur = 2 * G.J.m.atW; m.fijo = false; m.hecho = false; m.wHecho = true; marcaW(m);
  const c1 = clave(m); G.vistos[c1] = (G.vistos[c1] || 0) + 1;
  { const tp = (m.var || t) === G.busca ? '*' : 'neutrino'; evento(2, tp); evento(2, tp); evento(2, tp); }
  const pct = Math.round(P[k] * 100);
  texto(m.x, m.y + 2.3, NU15.sim[k] + ' ' + pct + '%. A' + (k === 0 ? 'n ' : ' ') + NU15.nom[k] + ' appears', col); texto(m.x, m.y + 1.2, 'neutrino detected +3', VIOL);
  if (haz) { haz.conv++; if (k === 2) { haz.tau++; evento(2, '*'); evento(2, '*'); texto(m.x, m.y + 3.4, 'tau appearance. Like OPERA', col); } }
  efecto({ k: 'w', x: m.x, y: m.y, t0: G.t, dur: 0.8 }); SON.cambia(m.x, m.y); return true;
}
function nuDibuja(m, S, pon) {
  nuIni(m); const t = G.t, H = G.nuHaz;
  if (m.haz && H && G.mon.find(o => o.haz && !o.muerto) === m) nuHazAviso(H, S);      // el primero que queda del haz pinta el pasillo
  if (nuOculto(m)) return;
  const f = nuFase(m), P = nuProb(f), k = nuDom(P), z = m.z || 0, p = pies(m.x, m.y, z), sp = [p[0] - CX, p[1] - CY], g = S(pies(m.x, m.y)), col = nuMezcla(P), F3 = NU15_F();
  let alfa = 0.64 + 0.08 * Math.sin(t * 3.1 + m.id), ex = 1, ey = 1, sol = 0, st = 'm', si8 = Math.floor(((t / 0.9 + m.id * 0.2) % 1) * 8), fr = 'neutrino_m' + Math.floor(((t / 0.9 + m.id * 0.2) % 1) * 4);
  if (m.est === 'ataca') { const TN = TIEMPOS.neutrino; sol = m.q < TN.fija ? m.q / TN.fija : m.q < TN.fin ? 1 : 1 - (m.q - TN.fin) / (1 - TN.fin); st = 'a'; si8 = Math.min(5, Math.floor(m.q * 6)); fr = 'neutrino_a' + Math.min(9, Math.floor(m.q * 10)); }
  const O = m.nuOnda, uo = O ? (t - O.t0) / 0.45 : 9; if (uo < 1) { st = 'o'; si8 = Math.floor(uo * 3) % 3; ex *= 1 + 0.14 * Math.sin(uo * 26) * (1 - uo); ey *= 1 - 0.1 * Math.sin(uo * 26 + 1) * (1 - uo); alfa *= 0.85; }
  const C = typeof dirCuadro === 'function' ? dirCuadro(NU16_VISTAS, nuRumbo(m), st, si8, fr, (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: fr, esp: m.esp }; fr = C.f; m.esp = C.esp;      /* ocho direcciones */
  alfa = alfa + (1 - alfa) * sol; if (m.sale) alfa *= Math.max(0.05, 1 - (m.sal || 0) / 1.4 - (m.nuMuro || 0) / 0.5);
  // el rastro en el suelo. Cada punto con el sabor que tenía allí. Se lee la oscilación como una cinta de colores
  const R = m.nuR || []; for (let i = 0; i < R.length; i++) { const a = (i + 1) / R.length, q = S(pies(R[i].x, R[i].y, 0.04)), c = nuMezcla(nuProb(R[i].f)); PIN.mancha(q[0], q[1], 5 + 5 * a, 2.5 + 2.5 * a, c, 0.95 * a * Math.min(1, alfa * 1.4), 1.2); if (i % 3 === 0) PIN.mancha(q[0], q[1], 2, 1.2, BLANCO, 0.5 * a, 1.2); }
  // su luz en el suelo y el halo del color que lleva
  PIN.mancha(g[0], g[1], 18, 8, col, 0.6 * alfa, 1.4); PIN.mancha(sp[0], sp[1] - 14, 30, 30, col, 0.6 * alfa, 1.35); PIN.mancha(sp[0], sp[1] - 12, 9, 9, mezcla(col, BLANCO, 0.5), 0.35 * alfa, 1.4); foco(p[0], p[1] - 14, 34, col, 1.4 * alfa, 0.5 * alfa);
  if (sol > 0.05) { const gz = S(pies(m.x, m.y)); fxZona(gz[0], gz[1], 1.5 * M.PXM, sol, VIOL, 0.85, { liso: true }); PIN.mancha(sp[0], sp[1] - 14, 18 * sol, 18 * sol, col, 0.6 * sol, 1.5); }      /* D905c: el que se vuelve sólido avisa con su zona violeta */
  m9Spr(pon, m, fr, { alfa, ex, ey, z, esp: C.esp, hue: [0, 180, NU15.giro[k]], tinte: sol > 0.05 ? [col[0], col[1], col[2], 0.25 * sol] : null });
  // el cambio de sabor. Una franja del color que llega sube de la cola a la cabeza
  const k2 = nuSegundo(P, k), pin = P[k2]; if (pin > 0.06) { const sube = k2 === nuDom(nuProb(f + 0.02)) || P[k2] > 0.5 ? pin : 1 - pin, by = sp[1] - 3 - 24 * sube, cIn = F3[k2];
    PIN.mancha(sp[0], by, 13 * ex, 4, cIn, 0.9 * alfa * Math.min(1, pin * 4), 1.6); PIN.linea(sp[0] - 8, by, sp[0] + 8, by, 1.5, mezcla(cIn, BLANCO, 0.5), 0.8 * Math.min(1, pin * 4), 2); }
  if (uo < 1) { PIN.anillo(sp[0], sp[1] - 14, 5 + 20 * uo, 2, O.col, 0.85 * (1 - uo)); PIN.mancha(sp[0], sp[1] - 14, 16, 16, O.col, 0.35 * (1 - uo), 1.5); }
}
// El pasillo del haz. Una banda de pared a pared pintada con el sabor que tendrá el haz en cada punto. Se lee dónde será naranja
function nuHazAviso(H, S) {
  const t = G.t, ta = t - H.t0, A = NU15.HAZ.aviso, k = clamp(ta / A, 0, 1), late = 0.75 + 0.25 * Math.sin(t * 14), dir = -H.lado, al = ta < A ? (0.3 + 0.7 * k) * late : 0.55;
  for (let x = -LIM.x; x <= LIM.x; x += 0.5) { const d = (H.lado * LIM.x - x) * H.lado, ver = ta < A ? d < k * 2 * LIM.x : true; if (!ver) continue; const c = nuMezcla(nuProb(nuFaseHaz(H, x))), q = S(pies(x, H.y, 0.02));
    PIN.mancha(q[0], q[1], 10, 22, c, 0.5 * al, 1.15); if (Math.round(x * 2) % 2 === 0) PIN.mancha(q[0], q[1] - 13, 3, 2, c, 0.75 * al, 1.3), PIN.mancha(q[0], q[1] + 13, 3, 2, c, 0.75 * al, 1.3); }
  if (ta < A + 1) { const am = ta < A ? al : Math.max(0, 1 - (ta - A)); for (let x = -LIM.x + ((t * 9 * dir) % 3 + 3) % 3; x < LIM.x; x += 3) { const c = S(pies(x, H.y)); PIN.linea(c[0] - dir * 7, c[1] - 7, c[0], c[1], 2.5, BLANCO, 0.8 * am, 2); PIN.linea(c[0] - dir * 7, c[1] + 7, c[0], c[1], 2.5, BLANCO, 0.8 * am, 2); } }
  if (ta < A + 0.6) { const e = S(pies(H.lado * LIM.x, H.y, 0.8)), cm = kitF(BIBLIA.lepton.mu), kk = ta < A ? k : 1 - (ta - A) / 0.6; PIN.mancha(e[0], e[1], 40 * kk, 40 * kk, cm, 0.8 * late, 1.6); PIN.mancha(e[0], e[1], 12 * kk, 12 * kk, BLANCO, kk, 1.3); foco(e[0] + CX, e[1] + CY, 60, cm, 1.6 * kk, 0.6 * kk); }
}
if (typeof TIPOS !== 'undefined' && TIPOS.neutrino && typeof M9 !== 'undefined') { TIPOS.neutrino.m9 = true; M9.neutrino = NU15_M; }

// ===================== la ficha =====================
ente2('neutrino', {
  familia: 'leptones', papel: 'normal', nivel: 1,
  n: 'Ghost', real: 'Neutrino', simbolo: 'ν', carga: 0, masaMeV: NEUTRINO_MEV, vidaS: Infinity, quarks: [], sabor: null, lepton: 'e',
  clase: 'diminuto', anti: false, gemelo: null, monstruo: 'neutrino', vuela: true, vistas: NU16_VISTAS,
  vitrina: { suave: true, pinta: nuPinta },
  pruebas: {
    foton: { efecto: 'atraviesa', linea: 'It passes through. Light acts on electric charge, and a neutrino has none.' },
    gluon: { efecto: 'atraviesa', linea: 'It passes through. The gluon acts only on quarks, and a neutrino has none.' },
    w: { efecto: 'transforma', linea: 'The W turns it into the electron, muon or tau it matches right then.' },
    z: { efecto: 'poco', linea: 'Little damage. The Z pushes it away, and it stays a neutrino.' },
  },
  decay: [], estableTxt: 'It never decays. It leaves through the wall, and only the missing energy shows where it went.',
  ficha: {
    lema: 'A particle that changes type as it travels.',
    que: 'No charge and almost no mass. It feels only the weak force, and on its way it keeps switching between three types.',
    dato: 'About 65 billion from the Sun cross each square centimetre of you every second.',
    masaComp: 'Too small to measure yet',
    beat: { foton: 'Immune', gluon: 'Immune', w: 'Changes it', z: 'Weak' },
  },
  tabs: {
    caso: { cab: 'CASE FILE ν 03. NIGHT 1. HALL B.',
      vis: 'It came out of the first collision beside an electron and drifted towards me. On the way it changed colour. Cyan, violet, orange.',
      varela: 'Neutrino. No electric charge. Its mass is less than a millionth of an electron, so small that nobody has measured it yet. About 65 billion from the Sun cross every square centimetre of you each second.',
      souto: 'The Ghost. It passes through walls and through you. Its colour shows its type. Wait for the type you want, then hit it with the W.',
      tu: (st) => (st.medidos ? 'Detected ' + st.medidos + ' of ' + st.vistos + ' seen.' : 'Seen ' + (st.vistos || 0) + ' times. None detected yet.') ,
      frag: { n: 3, arco: 1, txt: 'One went through me and out through the east wall of Hall B. I followed it with the torch. At knee height someone had written 2.6 in pencil. The paint around it is years old, and nobody ever painted over it.' } },
    physics: [
      ['Why it changes colour', 'A neutrino is born as one type. While it travels it is a mix of three slightly different masses, and that mix shifts as it flies. So the type you catch depends on how far it has gone.', 'This can only happen if neutrinos have some mass.'],
      ['How it is seen', 'Almost never. Once in a great while one hits a nucleus and leaves the electron, muon or tau of its type.'],
    ],
    hall: [
      ['In the hall', 'It floats at you at two metres a second and leaves through the wall after 24 seconds. Photon and Gluon ripple through it. The W turns it into the electron, muon or tau of its colour.', 'Late in a level ten may cross at once in a beam, all in step. Only one can be caught.'],
    ],
    history: { fecha: '1956', quien: 'Clyde Cowan and Frederick Reines', donde: 'Savannah River reactor, USA', imagen: 'Tanks of water and cadmium between rows of light sensors, beside a reactor.',
      txt: ['In 1930 Wolfgang Pauli guessed that an invisible particle carried off the energy missing in radioactivity. He called it a desperate remedy.',
        'In 1956 Cowan and Reines put tanks of water beside a reactor. An antineutrino hit a proton and left a positron and a neutron. Reines won the Nobel Prize in 1995.',
        'In 1998 a detector in Japan saw neutrinos made in the air change type while crossing the Earth. In 2018 a lab in Italy caught ten tau neutrinos in a beam that left CERN as muon neutrinos, 730 km away.'] },
    rigour: {
      real: ['It feels only the weak force. Photon and Gluon pass through.', 'The W turns it into the electron, muon or tau of its type. The Z only pushes it.', 'The type changes with the distance travelled. A hit halfway through a change has an even chance of giving either type.'],
      game: ['A real neutrino flies at almost the speed of light and never rushes at anyone.', 'Here a full cycle takes 18 metres. Real ones take kilometres and never come back this clean.', 'A real one almost never hits anything. Here every W that touches it counts.'] },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), neutrino properties.","W. Pauli, open letter to the Tübingen meeting, 4 December 1930, CERN Pauli Archive.","J. N. Bahcall, A. M. Serenelli and S. Basu, Astrophysical Journal 621, L85 (2005).","F. Reines and C. L. Cowan, Nature 178, 446 (1956).","F. J. Hasert et al., Physics Letters B 46, 138 (1973).","Super-Kamiokande Collaboration, Y. Fukuda et al., Physical Review Letters 81, 1562 (1998).","Nobel Prize in Physics 2015, Takaaki Kajita and Arthur B. McDonald, nobelprize.org.","OPERA Collaboration, Physical Review Letters 120, 211801 (2018).","KATRIN Collaboration, Science 388, 180 (2025)."],
});
