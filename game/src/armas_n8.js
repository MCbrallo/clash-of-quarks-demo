'use strict';
// Las armas aprobadas del nivel 8, los rayos cósmicos.
// Este archivo trae además el núcleo que comparten armas_n8.js y armas_n9.js: estado propio A89, restos con física, avisos en el suelo,
// la primera frase de radio de cada arma y el enganche, que envuelve armas9Paso y pintaArmas9 (las dos líneas que ya existen en juego.js y dibuja.js).



const A89 = { G: null };
function a89() {
  if (A89.G !== G) Object.assign(A89, { G, ent: [], deb: [], carga: null, niebla: null, gotas: [], disp: null, aviso: {}, uso: {} });
  return A89;
}
const P389 = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };
const CIAN89 = [0.55, 0.92, 1], MU89 = [0.45, 0.85, 1], VERDE89 = [0.35, 1, 0.55], ORO89 = [1, 0.8, 0.3], GRIS89 = [0.6, 0.66, 0.75];
// Lo que pasa y lo que se pinta de cada cosa propia, por su clase k. paso devuelve false cuando se acaba.
const PASO89 = {}, PINTA89 = {};
// Con carga de verdad. El neutrón y el kaón neutro tienen un poco de luz en la tabla (su momento magnético), pero no dejan traza
const cargado89 = (m) => (TABLA[0][m.t] || 0) >= 0.3;
const ent89 = (o) => { o.t0 = o.t0 === undefined ? G.t : o.t0; a89().ent.push(o); return o; };

// ---------- restos con física ----------
// En metros del mundo, con altura z. Caen con gravedad, botan en el cristal con rozamiento y se quedan un momento antes de apagarse.
// tipo 'brasa' brilla y se enfría de col a col2. 'roca' es un trozo opaco con sombra. 'gota' es agua o vapor que se queda en el suelo.
function resto89(x, y, z, vx, vy, vz, o) {
  const A = a89(); if (A.deb.length > 460) A.deb.splice(0, A.deb.length - 460);
  A.deb.push(Object.assign({ x, y, z, vx, vy, vz, t0: G.t, vida: 1, col: BLANCO, col2: BLANCO, tam: 3, tipo: 'brasa', g: 22, reb: 0.42 }, o || {}));
}
function salpica89(x, y, z, n, v0, v1, vz0, vz1, o) { for (let i = 0; i < n; i++) { const a = azarV() * 6.283, v = v0 + azarV() * (v1 - v0); resto89(x, y, z, Math.cos(a) * v, Math.sin(a) * v * 0.85, vz0 + azarV() * (vz1 - vz0), o); } }
function pasoRestos89(dt) {
  const A = a89(), t = G.t;
  for (const d of A.deb) { d.vz -= d.g * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt;
    if (d.z < 0) { d.z = 0; if (Math.abs(d.vz) > 1.2) { d.vz = -d.vz * d.reb; d.vx *= 0.62; d.vy *= 0.62; } else { d.vz = 0; d.vx *= 0.8; d.vy *= 0.8; } }
    if (d.fr) { const k = Math.exp(-d.fr * dt); d.vx *= k; d.vy *= k; } }
  A.deb = A.deb.filter(d => t - d.t0 < d.vida);
}
function pintaRestos89(t) {
  const A = a89();
  for (const d of A.deb) { const u = clamp((t - d.t0) / d.vida, 0, 1), k = 1 - u * u, p = P389(d.x, d.y, d.z);
    if (d.z > 0.15 && d.tipo !== 'brasa') { const s = P389(d.x, d.y, 0); PIN.sombra(s[0], s[1], d.tam * 1.3, d.tam * 0.5, 0.35 * k); }
    if (d.tipo === 'roca') { PIN.disco(p[0], p[1], d.tam, d.col, k); PIN.punto(p[0] - 1, p[1] - 1, mezcla(d.col, BLANCO, 0.5), k, 1); }
    else if (d.tipo === 'gota') { PIN.mancha(p[0], p[1], d.tam + 2, d.tam + 1, d.col, 0.5 * k, 1.6); PIN.punto(p[0], p[1], BLANCO, 0.8 * k, d.tam > 2 ? 2 : 1); }
    else if (d.tipo === 'esquirla') { const c = mezcla(d.col, d.col2, u), a = t * 9 + d.t0 * 7, l = d.tam; PIN.linea(p[0] - Math.cos(a) * l, p[1] - Math.sin(a) * l * 0.6, p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * 0.6, 2.4, c, k, 2); }
    else { const c = mezcla(d.col, d.col2, u), sp = Math.hypot(d.vx, d.vy, d.vz);
      if (sp > 3) { const q = P389(d.x - d.vx * 0.025, d.y - d.vy * 0.025, d.z - d.vz * 0.025); PIN.linea(q[0], q[1], p[0], p[1], d.tam * 0.8, c, k, 2.2); }
      PIN.mancha(p[0], p[1], d.tam + 2, d.tam + 2, c, 0.8 * k, 1.5); PIN.punto(p[0], p[1], mezcla(c, BLANCO, 0.6), k, d.tam > 3 ? 2 : 1); } }
}
// El cristal se marca donde golpea fuerte. Usa las grietas del juego, que se enfrían de naranja a gris.
function marca89(x, y, frio) { G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x, y, t0: G.t, frio: !!frio }); if (G.calcos.length > 30) G.calcos.shift(); }
// Golpe con peso: parada, temblor y destello medidos en un solo sitio
function golpe89(parada, temblor, destello) { G.parada = Math.max(G.parada, parada); tiembla(temblor); if (destello) G.destello = Math.max(G.destello, destello); }
// Un disco y un aro de pie, no tumbados en el suelo como los del pintor
function discoV89(x, y, r, col, al) { PIN.efecto(false, x, y, r, r, col, al, 2, 1); }
function aroV89(x, y, r, g, col, al) { const R = r + g + 2; PIN.efecto(false, x, y, R, R, col, al, 1, r / R, g / R, 0); }
// Aviso en el suelo con forma y volumen: disco tenue, borde que late, aros que se cierran hacia el centro y marcas que giran. u va de 0 a 1 hasta el golpe.
function aviso89(x, y, R, col, u, t) {
  const g = P389(x, y, 0), Rp = R * M.PXM, lat = 0.6 + 0.4 * Math.sin(t * (10 + 26 * u));
  PIN.disco(g[0], g[1], Rp, col, 0.1 + 0.16 * u); PIN.anillo(g[0], g[1], Rp, 2.5, col, (0.5 + 0.45 * u) * lat); PIN.anillo(g[0], g[1], Rp - 3, 1, BLANCO, 0.35 * u);
  for (let i = 0; i < 3; i++) { const ph = ((u * 2.2 + i / 3) % 1); PIN.anillo(g[0], g[1], Rp * (1.6 - 0.6 * ph), 1.5, col, 0.5 * ph * (1 - u * 0.3)); }
  for (let i = 0; i < 6; i++) { const a = t * 1.6 + i * 1.047, c = Math.cos(a), s = Math.sin(a) * M.SE; PIN.linea(g[0] + c * (Rp + 2), g[1] + s * (Rp + 2), g[0] + c * (Rp + 9), g[1] + s * (Rp + 9), 3, col, 0.8 * lat, 2); }
  PIN.mancha(g[0], g[1], Rp * 0.9, Rp * 0.55, col, 0.18 * u, 1.4);
}
// Un número o nombre que sube y se apaga, en el color propio
const dice89 = (x, y, txt, col) => texto(x, y, txt, col);

// ---------- la primera frase de radio de cada arma ----------
// La dice Souto o Varela la primera vez que el arma sale en partida (se guarda en conocidos). Dos líneas como mucho, separadas por |.
const RADIO89 = {};
function radio89(id) {
  const A = a89(); if (A.uso[id]) return; A.uso[id] = 1; const R = RADIO89[id]; if (!R) return;
  try { const C = typeof window !== 'undefined' && window.__coq; if (!C || !C.ui) return; const UI = C.ui, GU = C.guarda(); if (UI.tutorial || UI.practica) return;
    const k = 'r89_' + id; if (GU.conocidos[k]) return; GU.conocidos[k] = true;
    if (!R[1] || !String(R[1]).trim()) return; const r = { txt: R[1], t0: UI.t, dur: 6, quien: R[0] };
    if (UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur)) { UI.radioCola = (UI.radioCola || []).concat([r]).slice(-2); return; }
    UI.radio = r; SON.radio && SON.radio(); } catch (e) { }
}

// ---------- registro común ----------
// Ficha en ARMAS9, orden de iconos, fila en MEJORAS y el instrumento o la técnica. armas9.js rellena la taquilla y los nombres cortos al acabar de cargar.
function registra89(id, ficha, inst, dibujo) {
  ARMAS9[id] = Object.assign({ id, pz: 'x' + id, lic: '' }, ficha); if (!ORDEN9.includes(id)) ORDEN9.push(id); DIBUJO9[id] = dibujo;
  if (ficha.tipo === 'tec') TECNICAS[id] = inst; else INSTRUMENTOS[id] = Object.assign({ a9: 1, a89: 1 }, inst);
  const A = ARMAS9[id], fam = A.tipo === 'tec' ? 4 : A.fam; if (!MEJORAS.some(q => q.id === A.pz)) MEJORAS.push(A.tipo === 'tec' ? { id: A.pz, fam, n: A.n, tec: id, ops: [] } : { id: A.pz, fam, n: A.n, inst: id, ops: [] });
}
// El color del fogonazo en la boca de cada arma propia
const BOCA89 = {};

// ---------- sonido ----------
const SON89 = {
  sube: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [80, 900], dur: 0.45, tipo: 'sawtooth', vol: 0.05, lp: [400, 3000], at: 0.35, sos: 0.8, pan: p }); }),
  cielo: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.6, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [300, 60], dur: 0.5, vol: 0.25, pan: p, rev: 0.7 }); S.zap(0.25, 0.08, 4000, 800, p, 0.6); }),
  lluvia: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 1.0, vol: 0.32, f: [2500, 7000], q: 1.2, buf: 'crepita', at: 0.3, sos: 0.6, pan: p, rev: 0.4 }); S.granos(14, 0.9, 0.18, 1800, 6000, p, 0.3); S.tono({ f: [55, 40], dur: 1, vol: 0.18, pan: p, at: 0.2, sos: 0.7 }); }),
  gota: (x, y) => son9(S => { if (!S.puede('mug89', 0.045)) return; const p = S.pan(x, y); S.tono({ f: [2200 + Math.random() * 900, 900], dur: 0.05, tipo: 'square', vol: 0.02, pan: p }); }),
  tic: (k) => son9(S => { if (!S.puede('tic89', 0.07)) return; S.tono({ f: [3000 - k * 1600, 2800 - k * 1500], dur: 0.025, tipo: 'square', vol: 0.025 }); }),
  muon: (x, y, g) => son9(S => { const p = S.pan(x, y); S.tono({ f: [260 + g * 40, 120], dur: 0.35 + g * 0.05, tipo: 'triangle', vol: 0.08, pan: p, rev: 0.4 }); S.zap(0.2, 0.06, 5000, 1500, p, 0.5); }),
  decae: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.6, f: [9000, 6000], tipo: 'highpass', pan: p }); S.ruido({ dur: 0.35, vol: 0.35, f: [6000, 900], buf: 'crepita', pan: p, rev: 0.4 }); S.tono({ f: [140, 45], dur: 0.3, vol: 0.35, pan: p }); }),
  piston: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [90, 50], dur: 0.25, vol: 0.3, pan: p }); S.ruido({ dur: 0.7, vol: 0.4, f: [5000, 600], tipo: 'lowpass', at: 0.08, sos: 0.4, pan: p, rev: 0.5 }); }),
  siseo: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 2.5, vol: 0.06, f: [7000, 5000], tipo: 'highpass', at: 0.4, sos: 0.7, pan: p, rev: 0.5 }); }),
  traza: (x, y) => son9(S => { if (!S.puede('tr89', 0.12)) return; const p = S.pan(x, y); S.tono({ f: [1500, 2400], dur: 0.08, vol: 0.03, pan: p }); }),
  lento: () => son9(S => { S.tono({ f: [110, 36], dur: 1.6, tipo: 'sawtooth', vol: 0.1, lp: [700, 150], pan: 0, rev: 0.6 }); S.ruido({ dur: 0.012, vol: 0.5, f: [9000, 6000], tipo: 'highpass' }); }),
  marca: (x, y, i) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.02, vol: 0.4, f: [6000, 4000], tipo: 'highpass', pan: p }); S.tono({ f: [880 + i * 110, 880 + i * 110], dur: 0.07, tipo: 'square', vol: 0.03, pan: p }); }),
  acepta: () => son9(S => { S.ruido({ dur: 0.015, vol: 0.7, f: [9000, 7000], tipo: 'highpass' }); S.tono({ f: [70, 24], dur: 0.8, vol: 0.7 }); S.ruido({ dur: 0.9, vol: 0.4, f: [3000, 200], buf: 'crepita', rev: 0.5 }); [523, 784, 1047].forEach((f, i) => S.tono({ f: [f, f], dur: 0.3, vol: 0.04, ret: i * 0.04, rev: 0.7 })); }),
};

// =====================================================================
// W11. Lluvia de muones. Un protón cósmico choca arriba con el aire y suelta piones. Los piones se deshacen por la débil en muones
// que caen en lluvia sobre la zona marcada. El muon tiene carga: daña lo que tiene carga y cruza lo neutro sin tocarlo.
const ZAP89 = 6.2, T_PRIM89 = 0.42, T_LL0 = 0.62, T_LL1 = 1.42, N_MU89 = 36;
DISPARA.lluviaMuones = function (J, I, bx, by) {
  const A9_ = a9(), ax = A9_.E ? A9_.E.apx : J.x + J.fx * 8, ay = A9_.E ? A9_.E.apy : J.y + J.fy * 8, dx = ax - J.x, dy = ay - J.y, d = Math.hypot(dx, dy) || 1, l = Math.min(d, I.alcance);
  const x = clamp(J.x + dx / d * l, -LIM.x + 1, LIM.x - 1), y = clamp(J.y + dy / d * l, LIM.y0 + 1, LIM.y1 - 1), R = 2.8 * J.m.radW;
  const mus = []; for (let i = 0; i < N_MU89; i++) { const a = azar() * 6.283, r = R * Math.sqrt(azar()) * (0.35 + 0.65 * azar()); mus.push({ ti: T_LL0 + (T_LL1 - T_LL0) * (i / N_MU89) + azar() * 0.03, x: x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.85, ox: Math.cos(a) * r * 0.22, oy: Math.sin(a) * r * 0.2, hecho: false }); }
  const pis = []; for (let i = 0; i < 12; i++) { const a = i * 0.524 + azarV() * 0.3; pis.push({ a, v: 1.6 + azarV() * 1.4, vida: 0.12 + azarV() * 0.16 }); }
  ent89({ k: 'lluvia', x, y, R, mus, pis, n: 0, neutro: false, bx, by });
  SON89.sube(bx, by); radio89('lluviaMuones');
  efecto({ k: 'luz', x: bx, y: by, z: 0.9, dur: 0.12, col: CIAN89, r: 26, fz: 1.4, lf: 0.6 });
};
PASO89.lluvia = function (e, dt) {
  const ed = G.t - e.t0;
  if (!e.prim && ed >= T_PRIM89) { e.prim = true; SON89.cielo(e.x, e.y); tiembla(1.6); }
  if (!e.ll && ed >= T_LL0 - 0.05) { e.ll = true; SON89.lluvia(e.x, e.y); }
  for (const m of e.mus) { if (m.hecho || ed < m.ti) continue; m.hecho = true; e.n++;
    if (e.n === 1) golpe89(0.05, 2.2, 0.12);
    tiembla(1.1); SON89.gota(m.x, m.y);
    let toca = false;
    for (const o of G.mon) { if (!vivo9(o)) continue; if (Math.hypot(o.x - m.x, o.y - m.y) > R9(o) + 0.75) continue; toca = true;
      if (carga9(o)) { pega9(o, 0, INSTRUMENTOS.lluviaMuones.dano * (jefe9(o) ? 0.45 : 1), m.x, m.y + 0.4); ent89({ k: 'brillo', id: o.id, col: MU89, dur: 0.14, ax: m.x, ay: m.y }); const dx = o.x - m.x, dy = o.y - m.y, L = Math.hypot(dx, dy) || 1; o.kx += dx / L * 1.8; o.ky += dy / L * 1.8; frena9(o, 0.55, 0.25); }
      else if (!e.neutro) { e.neutro = true; dice89(o.x, o.y + 1.4, 'no charge. It passes', GRIS89); } }
    salpica89(m.x, m.y, 0.05, 3, 1.5, 4, 2.5, 5.5, { col: BLANCO, col2: MU89, tam: 1.6, vida: 0.45 });
    fxGolpe(m.x, m.y, { col: MU89, r: 0.55, f: 0.6, z: 0.1, para: 0, tiembla: 0, grieta: e.n % 6 === 1 }); }
  return ed < T_LL1 + 0.8;
};
PINTA89.lluvia = function (e, t, dtR) {
  const ed = t - e.t0, g = P389(e.x, e.y, 0), ap = P389(e.x, e.y, ZAP89), Rp = e.R * M.PXM, fin = clamp(1 - (ed - T_LL1 - 0.2) / 0.6, 0, 1);
  // el aviso en el suelo hasta que empieza a llover
  if (ed < T_LL0 + 0.1) aviso89(e.x, e.y, e.R, MU89, clamp(ed / T_LL0, 0, 1), t);
  // el protón cósmico baja del cielo como una brasa que se acelera
  if (ed < T_PRIM89) { const u = ed / T_PRIM89, z = 26 - (26 - ZAP89) * u * u; for (let i = 0; i < 7; i++) { const zz = z + i * (0.5 + 1.6 * u), p = P389(e.x, e.y, zz); PIN.mancha(p[0], p[1], 9 - i, 9 - i, mezcla(BLANCO, [1, 0.6, 0.8], i / 7), (1 - i / 7) * 0.9, 1.5); }
    const p = P389(e.x, e.y, z); PIN.punto(p[0], p[1], BLANCO, 1, 3); foco(p[0] + CX, p[1] + CY, 26, [1, 0.7, 0.9], 1.2, 0.2); }
  // el primer choque arriba: destello y piones que salen en cono hacia abajo
  if (ed >= T_PRIM89 && ed < T_PRIM89 + 0.4) { const u = (ed - T_PRIM89) / 0.4, k = 1 - u; PIN.mancha(ap[0], ap[1], 46 * k + 8, 40 * k + 8, [1, 0.75, 0.9], k, 1.4); PIN.mancha(ap[0], ap[1], 14 * k, 14 * k, BLANCO, k, 1.2); aroV89(ap[0], ap[1], 8 + 80 * u, 3 * k + 1, ROSA, k * 0.85); aroV89(ap[0], ap[1], 4 + 46 * u, 1.5, BLANCO, k * 0.6); foco(ap[0] + CX, ap[1] + CY, 70, ROSA, 2 * k, 0.4 * k); }
  for (const p of e.pis) { const q = ed - T_PRIM89; if (q < 0 || q > p.vida + 0.12) continue; const r = p.v * q * 3.2, z = ZAP89 - 9 * q, P = P389(e.x + Math.cos(p.a) * r, e.y + Math.sin(p.a) * r * 0.7, z), pi = q < p.vida, col = pi ? ROSA : MU89;
    const Q = P389(e.x + Math.cos(p.a) * r * 0.55, e.y + Math.sin(p.a) * r * 0.4, z + 2.6 * q); PIN.linea(Q[0], Q[1], P[0], P[1], 5, col, 0.75, 2.5); PIN.mancha(P[0], P[1], 11, 11, col, 0.95, 1.4); discoV89(P[0], P[1], 2.5, BLANCO, 1);
    if (!pi && q < p.vida + 0.1) { const v = (q - p.vida) / 0.1; PIN.linea(P[0], P[1], P[0] + Math.cos(p.a) * 16 * v, P[1] - 6 * v, 2, GRIS89, 0.6 * (1 - v), 1.5); } }      // el pión pasa a muon y suelta su neutrino
  // el cono de la cascada, con volumen: haces anchos y tenues del vértice al borde de la zona
  if (ed > T_PRIM89) { const k = clamp((ed - T_PRIM89) / 0.25, 0, 1) * fin, viva = ed > T_LL0 && ed < T_LL1 ? 1 : 0.5;
    for (let i = 0; i <= 6; i++) { const w = i / 6 * 2 - 1, b = [g[0] + w * Rp, g[1] + Math.sqrt(1 - w * w) * Rp * M.SE * (i % 2 ? 1 : -1) * 0.6]; PIN.linea(ap[0], ap[1], b[0], b[1], 14, MU89, 0.035 * k * viva, 1.2); }
    for (const sg of [-1, 1]) { PIN.linea(ap[0], ap[1], g[0] + sg * Rp, g[1], 3.5, MU89, 0.5 * k * viva, 2.5); PIN.linea(ap[0], ap[1], g[0] + sg * Rp, g[1], 1, BLANCO, 0.5 * k * viva, 1.2); }
    PIN.mancha((ap[0] + g[0]) / 2, (ap[1] + g[1]) / 2, Rp * 0.6, (g[1] - ap[1]) * 0.5, MU89, 0.12 * k * viva, 1.3);
    PIN.mancha(ap[0], ap[1], 18, 18, ROSA, 0.7 * k, 1.5); discoV89(ap[0], ap[1], 4, [1, 0.9, 0.97], k);
    if (viva > 0.9) for (let i = 0; i < 5; i++) { const y = ap[1] + (g[1] - ap[1]) * (i + 0.5) / 5, w = Rp * (0.25 + 0.75 * (i + 0.5) / 5); PIN.mancha(g[0], y, w, (g[1] - ap[1]) / 5, [0.7, 0.93, 1], 0.13 * k * (0.75 + 0.25 * Math.sin(t * 37 + i)), 1.2); } }
  // los muones que caen: cápsulas brillantes con estela corta, núcleo blanco y halo
  for (const m of e.mus) { const q = ed - (m.ti - 0.22); if (q < 0 || q > 0.22) continue; const u = q / 0.22, z = ZAP89 * (1 - u) - 0.4, xx = e.x + m.ox + (m.x - e.x - m.ox) * u, yy = e.y + m.oy + (m.y - e.y - m.oy) * u;
    const H = P389(xx, yy, Math.max(0, z)), T = P389(xx - (m.x - e.x - m.ox) * 0.12, yy - (m.y - e.y - m.oy) * 0.12, Math.max(0, z) + ZAP89 * 0.18);
    const G0 = P389(m.x, m.y, 0); PIN.sombra(G0[0], G0[1], 4 + 9 * u, 2 + 4 * u, 0.5 * u); PIN.anillo(G0[0], G0[1], 14 - 9 * u, 1.5, MU89, 0.7 * u);      // su sombra en el suelo crece antes de que caiga
    const Lp = Math.hypot(H[0] - T[0], H[1] - T[1]) || 1; fxCometa(H[0], H[1], (H[0] - T[0]) / Lp, (H[1] - T[1]) / Lp, Lp + 10, 4.5, MU89, 1, { colC: BLANCO, chispas: 0.25 }); }
  // los impactos: aro que se abre, destello y la corona de la gota
  for (const m of e.mus) { const q = ed - m.ti; if (q < 0 || q > 0.32) continue; const u = q / 0.32, k = 1 - u, p = P389(m.x, m.y, 0);
    PIN.anillo(p[0], p[1], 6 + 34 * u, 3 * k + 1, MU89, k); PIN.anillo(p[0], p[1], 3 + 18 * u, 1.5, BLANCO, k * 0.8); if (u < 0.4) { const v = 1 - u / 0.4; PIN.mancha(p[0], p[1] - 4, 28 * v + 6, 16 * v + 4, [0.8, 0.97, 1], v, 1.4); PIN.linea(p[0], p[1], p[0], p[1] - 26 * v, 6, MU89, v, 2.2); PIN.linea(p[0], p[1], p[0], p[1] - 22 * v, 2, BLANCO, v, 1.2); } }
  // la luz de la lluvia sobre el suelo y sobre los que están cerca
  if (ed > T_LL0 - 0.1) { const viva = clamp(1 - Math.abs(ed - (T_LL0 + T_LL1) / 2) / ((T_LL1 - T_LL0) / 2 + 0.2), 0, 1) * (0.8 + 0.2 * Math.sin(t * 40)); PIN.mancha(g[0], g[1], Rp * 1.3, Rp * 0.8, MU89, 0.35 * viva, 1.4); foco(g[0] + CX, g[1] + CY, Rp * 1.6, MU89, 2.2 * viva, 0.8 * viva); }
  if (ed > T_LL1 && fin > 0) { PIN.anillo(g[0], g[1], Rp * (1 + (1 - fin) * 0.3), 1.5, MU89, 0.5 * fin); if (SUENA && azarV() < dtR * 30 * fin) { const a = azarV() * 6.283, r = azarV() * Rp; G.part.push({ x: g[0] + CX + Math.cos(a) * r, y: g[1] + CY + Math.sin(a) * r * M.SE, vx: entV(-5, 5), vy: entV(-26, -12), g: -6, v: entV(0.6, 1.1), t: 0, c0: [0.85, 0.95, 1], c1: [0.3, 0.4, 0.55], tam: 2 }); } }
};

// =====================================================================
// W6. Reloj de muones. Mantienes y el muon acelera. Cuanto más rápido va, más despacio corre su reloj y más lejos llega antes de deshacerse.
// γ = 1/√(1−β²). Vida propia τ = 0,095 s del juego. En la sala vive γτ y llega a βvγτ. Al morir sale un electrón en abanico y dos neutrinos.
// El reloj del muon da una sola vuelta en toda su vida, porque esa es su vida propia. El del físico da γ vueltas en el mismo tiempo.
const TAU89 = 0.095, VMU89 = 27.2, T_RE89 = 1.2, GMAX89 = 12;
const gamma89 = (u) => 1.15 + (GMAX89 - 1.15) * Math.pow(clamp(u, 0, 1), 1.3);
const beta89 = (g) => Math.sqrt(1 - 1 / (g * g));
DISPARA.relojMuones = function (J) { const A = a89(); if (A.carga) return; A.carga = { k: 'reloj', t0: G.t, tic: 0 }; J.cd = 99; J.tTiro = -9; SON9.carga(T_RE89); radio89('relojMuones'); };
function pasoCargaReloj89(dt) {
  const A = a89(), J = G.J, c = A.carga; if (!c || c.k !== 'reloj') return;
  if (G.fin || J.fuerza !== 2 || J.inst[2] !== 'relojMuones') { A.carga = null; J.cd = Math.min(J.cd, 0.15); return; }
  const u = clamp((G.t - c.t0) / T_RE89, 0, 1), gm = gamma89(u); if (Math.floor((G.t - c.t0) * (4 + 10 * u)) !== c.tic) { c.tic = Math.floor((G.t - c.t0) * (4 + 10 * u)); SON89.tic(u); }
  if (J.apreta) return;
  A.carga = null; const b = boca9(J), be = beta89(gm), v = VMU89 * be, T = gm * TAU89;
  ent89({ k: 'muR', x0: b[0], y0: b[1], x: b[0], y: b[1], ux: J.fx, uy: J.fy, v, T, gm, dado: new Set(), cam: [] });
  J.cd = 0.4 * J.m.cadW; J.tTiro = G.t; J.kTiro = 2; J.retro = 1; J.patada = 1 + gm * 0.3; SON89.muon(b[0], b[1], gm); tiembla(0.8 + gm * 0.15);
}
PASO89.muR = function (e, dt) {
  const ed = G.t - e.t0; if (e.dec) return ed < e.dec + 0.9;
  const nx = e.x + e.ux * e.v * dt, ny = e.y + e.uy * e.v * dt;
  for (const m of G.mon) { if (!vivo9(m) || e.dado.has(m.id) || !carga9(m)) continue; if (distSeg(m.x, m.y, e.x, e.y, nx, ny) < R9(m) + 0.35) { e.dado.add(m.id); pega9(m, 0, 40, e.x, e.y); m.kx += e.ux * 3; m.ky += e.uy * 3;      // el muon ioniza al pasar y sigue: casi nada lo para
      salpica89(m.x, m.y, 0.9, 3, 2, 5, 1, 4, { col: BLANCO, col2: MU89, tam: 1.5, vida: 0.35 }); } }
  e.x = nx; e.y = ny; e.cam.push([e.x, e.y]); if (e.cam.length > 18) e.cam.shift();
  const pared = Math.abs(e.x) > LIM.x + 0.8 || e.y < LIM.y0 - 1.5 || e.y > LIM.y1 + 0.6;
  if (ed >= e.T || pared) { e.dec = ed; decaeMuon89(e); }
  return true;
};
function decaeMuon89(e) {
  const x = clamp(e.x, -LIM.x, LIM.x), y = clamp(e.y, LIM.y0, LIM.y1), an = Math.atan2(e.uy, e.ux); e.x = x; e.y = y;
  golpe89(0.07, 3.5, 0.22); SON89.decae(x, y); marca89(x, y);
  efecto({ k: 'onda', x, y, z: 0.9, r0: 6, r1: 60, dur: 0.4, col: AMAR, gr: 2 }); efecto({ k: 'luz', x, y, z: 0.9, dur: 0.25, col: AMAR, r: 46, fz: 2.2, lf: 0.8 });
  // el electrón sale hacia delante y se lleva casi toda la energía: daña lo que tiene carga en un abanico
  for (const m of G.mon) { if (!vivo9(m) || !carga9(m)) continue; const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy); if (d > 6.5 + R9(m)) continue; let da = Math.abs(Math.atan2(dy, dx) - an); if (da > Math.PI) da = 6.283 - da; if (da > 0.6 && d > 1.2 + R9(m)) continue; pega9(m, 0, 110, x, y); m.kx += Math.cos(an) * 5; m.ky += Math.sin(an) * 5; }
  for (let i = 0; i < 12; i++) { const a = an + (azarV() - 0.5) * 1.1, v = 9 + azarV() * 9; resto89(x, y, 0.9, Math.cos(a) * v, Math.sin(a) * v * 0.85, 1 + azarV() * 3, { col: BLANCO, col2: AMAR, tam: 3.5, vida: 0.6, g: 6, fr: 3.5 }); }
  dice89(x, y + 1.6, 'μ → e ν ν', AMAR);
  for (const sg of [-1, 1]) e['nu' + sg] = an + Math.PI + sg * (0.9 + azarV() * 0.6);      // los dos neutrinos se van por detrás, sin tocar nada
}
// Un reloj de pie: esfera, doce marcas y la aguja
function reloj89(x, y, r, ang, col, al) {
  discoV89(x, y, r + 1.5, [0.03, 0.05, 0.1], 0.85 * al); aroV89(x, y, r, 1.6, col, al);
  for (let i = 0; i < 12; i++) { const a = i * 0.5236; PIN.punto(x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78, i % 3 ? col : BLANCO, al, i % 3 ? 1 : 2); }
  const a = ang - Math.PI / 2; PIN.linea(x, y, x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82, 2, BLANCO, al, 1.6); PIN.punto(x - 1, y - 1, col, al, 3);
}
function pintaCargaReloj89(J, t, bocaS) {
  const A = a89(), c = A.carga; if (!c || c.k !== 'reloj') return; const ed = t - c.t0, u = clamp(ed / T_RE89, 0, 1), gm = gamma89(u), be = beta89(gm), L = VMU89 * be * gm * TAU89, Lc = VMU89 * be * TAU89;
  const b = boca9(J), ux = J.fx, uy = J.fy, end = [clamp(b[0] + ux * L, -LIM.x, LIM.x), clamp(b[1] + uy * L, LIM.y0, LIM.y1)];
  // en el suelo: la banda por donde irá, galones que corren a su velocidad y el abanico del electrón donde se deshará
  const g0 = P389(b[0], b[1], 0), g1 = P389(end[0], end[1], 0); fxCarril(g0[0], g0[1], g1[0], g1[1], 9, u, MU89, 1);
  const q1 = P389(end[0] + ux, end[1] + uy, 0); fxCono(g1[0], g1[1], Math.atan2(q1[1] - g1[1], q1[0] - g1[0]), 0.55, 6.5 * M.PXM, u, AMAR, 0.9); aviso89(end[0], end[1], 1.1, AMAR, u, t);
  // sin dilatación llegaría solo hasta aquí: la marca roja
  const gc = P389(b[0] + ux * Lc, b[1] + uy * Lc, 0); PIN.linea(gc[0] - 9, gc[1] - 6, gc[0] + 9, gc[1] + 6, 4, ROJO9, 0.9, 2); PIN.linea(gc[0] - 9, gc[1] + 6, gc[0] + 9, gc[1] - 6, 4, ROJO9, 0.9, 2); PIN.anillo(gc[0], gc[1], 12, 1.5, ROJO9, 0.5);
  if (u > 0.25) rotulo9('rcl', b[0] + ux * Lc, b[1] + uy * Lc - 3.4, 'no relativity: dies here', ROJO9);
  // en la boca: el muon que gira cada vez más rápido y su reloj encima
  const A0 = bocaS, sp = t * (6 + 40 * u); PIN.mancha(A0[0], A0[1], 16 + 16 * u, 16 + 16 * u, MU89, 0.7 + 0.3 * u, 1.6); discoV89(A0[0], A0[1], 4 + 3 * u, [0.85, 0.97, 1], 1);
  for (let i = 0; i < 3; i++) { const a = sp + i * 2.094; for (let j = 0; j < 4; j++) { const aa = a - j * 0.18; PIN.mancha(A0[0] + Math.cos(aa) * (16 + 6 * u), A0[1] + Math.sin(aa) * (10 + 4 * u), 4 - j * 0.7, 4 - j * 0.7, BLANCO, 0.9 - j * 0.2, 1.4); } }
  aroV89(A0[0], A0[1], 18 + 10 * u, 2.5, MU89, 0.5 + 0.5 * Math.sin(t * 30)); foco(A0[0] + CX, A0[1] + CY, 30 + 40 * u, MU89, 0.8 + u * 1.6, 0.4 * u);
  const jp = P389(J.x, J.y, 3.3); reloj89(jp[0] + 30, jp[1] - 4, 13, (ed / TAU89) * 6.283, [1, 0.85, 0.5], 1);
  rotulo9('rg', J.x, J.y - 2.2, 'γ ' + gm.toFixed(1) + '   v = ' + be.toFixed(3) + ' c', MU89);
}
PINTA89.muR = function (e, t) {
  const ed = t - e.t0, H = P389(e.x, e.y, 0.9);
  if (!e.dec) {
    // la estela de ionización: gotas que se quedan un instante
    for (let i = 0; i < e.cam.length; i++) { const q = P389(e.cam[i][0], e.cam[i][1], 0.9), k = i / e.cam.length; PIN.mancha(q[0], q[1], 5 + 9 * k, 5 + 9 * k, MU89, 0.5 * k, 1.5); PIN.punto(q[0] + (h1(i, e.t0) - 0.5) * 8, q[1] + (h1(i, 3) - 0.5) * 6, BLANCO, 0.7 * k, 2); }
    // el campo aplastado: el muon rápido se ve como una torta perpendicular a su vuelo
    const sl = Math.hypot(e.ux, e.uy * M.SE) || 1, px = -e.uy * M.SE / sl, py = -e.ux / sl, fl = Math.max(0.2, 1 / e.gm);
    for (let i = -4; i <= 4; i++) { const s = i * 6 * Math.min(1.8, 0.6 + e.gm * 0.1); PIN.mancha(H[0] + px * s, H[1] + py * s, 14 * (0.45 + fl), 14 * (0.45 + fl), MU89, (0.6 - Math.abs(i) * 0.11), 1.5); }
    { const T0 = P389(e.x - e.ux, e.y - e.uy, 0.9), Ln = Math.hypot(H[0] - T0[0], H[1] - T0[1]) || 1; fxCometa(H[0], H[1], (H[0] - T0[0]) / Ln, (H[1] - T0[1]) / Ln, 30 + 9 * e.gm, 10, MU89, 1, { chispas: 0.6 }); }      // la estela se estira con γ
    PIN.mancha(H[0], H[1], 34, 34, MU89, 0.95, 1.7); discoV89(H[0], H[1], 10, [0.75, 0.94, 1], 1); discoV89(H[0] - 2, H[1] - 2, 3.5, BLANCO, 1); foco(H[0] + CX, H[1] + CY, 50, MU89, 2, 0.8);
    // su reloj: una vuelta en toda su vida propia. El del físico da γ vueltas
    PIN.linea(H[0], H[1] - 10, H[0], H[1] - 30, 1.5, MU89, 0.6, 1.5); reloj89(H[0], H[1] - 42, 13, (ed / e.T) * 6.283, MU89, 1); rotulo9('mt' + e.t0, e.x, e.y + 4.4, 'muon clock', MU89);
    const J = G.J, jp = P389(J.x, J.y, 3.4); reloj89(jp[0] + 30, jp[1] - 4, 13, (ed / TAU89) * 6.283, [1, 0.85, 0.5], 1); rotulo9('lt', J.x + 1.8, J.y + 5.2, 'your clock x' + Math.floor(ed / TAU89 + 1), [1, 0.85, 0.5]);
  } else {
    const q = ed - e.dec, k = clamp(1 - q / 0.9, 0, 1);
    if (q < 0.3) { const u = q / 0.3; PIN.mancha(H[0], H[1], 80 * (1 - u) + 14, 66 * (1 - u) + 10, AMAR, 1 - u, 1.4); PIN.mancha(H[0], H[1], 28 * (1 - u), 28 * (1 - u), BLANCO, 1 - u, 1.1); aroV89(H[0], H[1], 8 + 60 * u, 3 * (1 - u) + 1, AMAR, 1 - u); PIN.lente(H[0], H[1], 50, 8 * (1 - u)); foco(H[0] + CX, H[1] + CY, 80, AMAR, 2.4 * (1 - u), 1 - u); }
    // el abanico del electrón, ancho y con cuerpo
    const an = Math.atan2(e.uy, e.ux); if (q < 0.4) { const u = q / 0.4, l = 6.5 * Math.min(1, u * 3); for (let i = -4; i <= 4; i++) { const a = an + i * 0.13, Q = P389(e.x + Math.cos(a) * l, e.y + Math.sin(a) * l, 0.9); PIN.linea(H[0], H[1], Q[0], Q[1], i ? 6 : 12, AMAR, (1 - u) * (i ? 0.4 : 0.65), 2.5); PIN.linea(H[0], H[1], Q[0], Q[1], i ? 1.5 : 3, BLANCO, (1 - u) * 0.6, 1.2); } }
    // los dos neutrinos: fantasmas de puntos que se van por la pared
    for (const sg of [-1, 1]) { const a = e['nu' + sg], l = q * 16; for (let i = 0; i < 5; i++) { const ll = l - i * 0.9; if (ll < 0) continue; const Q = P389(e.x + Math.cos(a) * ll, e.y + Math.sin(a) * ll, 0.9); PIN.mancha(Q[0], Q[1], 9 - i, 9 - i, VIOL, 0.6 * k * (1 - i / 5), 1.5); if (!i) discoV89(Q[0], Q[1], 2.5, [0.85, 0.8, 1], k); } }
  }
};

// =====================================================================
// T7. Cámara de niebla. Un pistón baja la presión de golpe y el aire queda sobresaturado. Todo lo que tiene carga deja una fila de gotas:
// gruesa si pesa, fina si es ligero. Lo neutro no deja nada. La estela se alarga hacia delante: así se ve por dónde va. Tus golpes a lo que deja traza son críticos.
const DUR_NB89 = 10, RN89 = 13;
TEC9_89();
function TEC9_89() {
  TEC9.camaraNiebla = function (J) { const A = a89(); A.niebla = { t0: G.t, x: J.x, y: J.y, dur: DUR_NB89, vel: new Map(), tic: G.t, exp: false }; A.gotas = []; SON89.piston(J.x, J.y); radio89('camaraNiebla'); };
  TEC9.disparador = function (J) { const A = a89(); A.disp = { t0: G.t, marcas: [], vistos: 0, ok: false, ev: 4470000 + Math.floor(azarV() * 9000), x: J.x, y: J.y }; SON89.lento(); golpe89(0.06, 2, 0.25); radio89('disparador'); };
}
function pasoNiebla89(dt) {
  const A = a89(), N = A.niebla; if (!N) return; const ed = G.t - N.t0;
  if (!N.exp && ed >= 0.28) { N.exp = true; golpe89(0.04, 2.5, 0.2); SON89.siseo(N.x, N.y); salpica89(N.x, N.y, 0.3, 16, 4, 9, 0.5, 2.5, { tipo: 'gota', col: [0.85, 0.92, 1], tam: 2, vida: 0.9, g: 3, fr: 2.5 }); }
  if (ed > N.dur + 1.2) { A.niebla = null; return; }
  if (!N.exp || ed > N.dur) return;
  const fr = Math.min(RN89, (ed - 0.28) / 0.7 * RN89);
  if (G.t - N.tic >= 0.035) { N.tic = G.t;
    for (const m of G.mon) { if (!vivo9(m) || Math.hypot(m.x - N.x, m.y - N.y) > fr) continue; if (!cargado89(m)) { if (!N.neutro) { N.neutro = true; dice89(m.x, m.y + 2.2, 'neutral. No track', GRIS89); } continue; }
      const p = N.vel.get(m.id), vx = p ? (m.x - p[0]) / 0.035 : 0, vy = p ? (m.y - p[1]) / 0.035 : 0, q = p ? [m.x, m.y, p[2] * 0.7 + vx * 0.3, p[3] * 0.7 + vy * 0.3] : [m.x, m.y, 0, 0]; N.vel.set(m.id, q);
      const pesado = R9(m) >= 1 || jefe9(m), sp = Math.hypot(q[2], q[3]) || 1, nx = -q[3] / sp, ny = q[2] / sp;
      if (p) for (let i = pesado ? -1 : 0; i <= (pesado ? 1 : 0); i++) A.gotas.push({ x: m.x + nx * i * 0.26 + (azarV() - 0.5) * 0.08, y: m.y + ny * i * 0.22 + (azarV() - 0.5) * 0.08, t0: G.t, g: pesado ? 2 : 1, id: m.id, c: i === 0 }); }
    if (A.gotas.length > 900) A.gotas.splice(0, A.gotas.length - 900); }
  A.gotas = A.gotas.filter(q => G.t - q.t0 < 2.6);
}
// Golpe crítico a lo que deja traza, y el ionizado por el Rayo duro recibe más de la luz. Envuelve danaMonstruo sin cambiar nada más.
{ const _dm89 = danaMonstruo; danaMonstruo = function (m, fuerza, base, ox, oy) {
    const A = A89.G === G ? A89 : null; let k = 1;
    if (A && A.niebla && A.niebla.exp && G.t - A.niebla.t0 < A.niebla.dur && fuerza < 3 && m && cargado89(m) && Math.hypot(m.x - A.niebla.x, m.y - A.niebla.y) < RN89) { k *= 2; if (G.t - (m.tCrit89 || -9) > 0.6) { m.tCrit89 = G.t; texto(m.x + 0.6, m.y + 2.2, 'TRACKED', AMAR); A.ent.push({ k: 'crit', x: m.x, y: m.y, t0: G.t }); } }
    if (m && m.ion89 && G.t < m.ion89 && fuerza === 0) k *= 1.3;
    return _dm89(m, fuerza, base * k, ox, oy); }; }
PASO89.crit = (e) => G.t - e.t0 < 0.3;
PINTA89.crit = (e, t) => { const u = (t - e.t0) / 0.3, p = P389(e.x, e.y, 1.2), L = 16 * (1 - u * 0.5); for (let i = 0; i < 4; i++) { const a = i * 0.785; PIN.linea(p[0] - Math.cos(a) * L, p[1] - Math.sin(a) * L, p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L, i % 2 ? 1.5 : 3, AMAR, 1 - u, 2.5); } PIN.mancha(p[0], p[1], 10, 10, BLANCO, 1 - u, 1.3); };
// Un monstruo golpeado brilla del color del arma y, si viene de un punto, salta un arco desde allí
PASO89.brillo = (e) => G.t - e.t0 < e.dur;
PINTA89.brillo = (e, t) => { const m = G.mon.find(o => o.id === e.id); if (!m) return; const k = 1 - (t - e.t0) / e.dur, c = P389(m.x, m.y, (m.z || 0) + 1), r = R9(m) * M.PXM; PIN.mancha(c[0], c[1], r * 1.6 + 8, r * 1.6 + 8, e.col, 0.7 * k, 1.5);
  if (e.ax !== undefined) { const a = P389(e.ax, e.ay, 0.1); relampago(a[0], a[1], c[0], c[1], Math.floor(e.t0 * 97) % 50, 5, 1.6, mezcla(e.col, BLANCO, 0.4), k, 0.3, 2.2); } };
// Las nubes de la niebla, fijas en la sala para que no bailen
const NUBES89 = Array.from({ length: 64 }, (_, i) => ({ x: (h1(i, 1) - 0.5) * 2 * LIM.x, y: LIM.y0 + h1(i, 2) * (LIM.y1 - LIM.y0), v: 0.3 + h1(i, 3) * 0.6, s: 0.7 + h1(i, 4) * 0.8 }));
function pintaNiebla89(t, dtR) {
  const A = a89(), N = A.niebla; if (!N) return; const ed = t - N.t0, fin = clamp((N.dur + 1.2 - ed) / 1.2, 0, 1), J = G.J;
  // el pistón: se comprime a los pies y luego estalla la expansión
  if (ed < 0.28) { const u = ed / 0.28, g = P389(N.x, N.y, 0); PIN.anillo(g[0], g[1], 50 * (1 - u) + 8, 3, HIELO9, 0.4 + 0.6 * u); PIN.mancha(g[0], g[1], 20, 10, HIELO9, 0.5 * u, 1.4); return; }
  const fr = Math.min(RN89, (ed - 0.28) / 0.7 * RN89), g = P389(N.x, N.y, 0), Rp = fr * M.PXM;
  if (ed < 1.0) { const u = (ed - 0.28) / 0.72, R = fr * M.PXM; PIN.anillo(g[0], g[1], R, 6 * (1 - u) + 1, [0.85, 0.92, 1], 0.7 * (1 - u)); for (let i = 0; i < 14; i++) { const a = i * 0.449 + h1(i, 7), p = [g[0] + Math.cos(a) * R, g[1] + Math.sin(a) * R * M.SE]; PIN.mancha(p[0], p[1] - 6, 26, 12, [0.85, 0.92, 1], 0.25 * (1 - u), 1.3); } }
  // la niebla baja: nubes anchas y tenues que derivan a ras de suelo
  PIN.disco(g[0], g[1], Rp, [0.7, 0.8, 0.92], 0.08 * fin); PIN.mancha(g[0], g[1], Rp, Rp * M.SE, [0.75, 0.85, 0.97], 0.14 * fin, 0.8);
  for (const [i, q] of NUBES89.entries()) { const capa = i % 2 ? 1 : -1, a = h1(i, 9) * 6.283 + capa * t * 0.05 * q.v, r = fr * Math.sqrt(h1(i, 8)) * 0.95, x = N.x + Math.cos(a) * r, y = N.y + Math.sin(a) * r * 0.9, p = P389(x, y, capa > 0 ? 0.15 : 0.45); PIN.mancha(p[0], p[1], 70 * q.s, 16 * q.s, capa > 0 ? [0.8, 0.88, 0.98] : [0.9, 0.95, 1], 0.12 * fin, 1.1); }
  for (let i = 0; i < 28; i++) { const a = i * 0.2244 + Math.sin(t * 0.7 + i) * 0.05, p = [g[0] + Math.cos(a) * Rp, g[1] + Math.sin(a) * Rp * M.SE]; PIN.mancha(p[0], p[1] - 5, 26 + 6 * Math.sin(t * 2 + i), 11, [0.88, 0.94, 1], 0.2 * fin, 1.2); }      // el borde de la cámara, más espeso
  PIN.anillo(g[0], g[1], Rp, 9, [0.6, 0.75, 0.95], 0.22 * fin); PIN.anillo(g[0], g[1], Rp, 2.6, [0.8, 0.9, 1], 0.4 * fin); PIN.anilloVivo(g[0], g[1], Rp - 10, 1.4, [0.7, 0.85, 1], 0.18 * fin);      // la pared de la cámara es un borde de vaho grueso, sin el aro blanco de puntos
  // cada traza es una cinta de vaho continua. Gruesa y doble si lo que pasa es pesado, fina y recta si es ligero. Encima van las gotas
  { const porId = new Map(); for (const d of A.gotas) { if (!d.c) continue; let L = porId.get(d.id); if (!L) porId.set(d.id, L = []); L.push(d); }
    for (const L of porId.values()) for (let i = 1; i < L.length; i++) { const a = L[i - 1], b = L[i]; if (b.t0 - a.t0 > 0.09 || Math.hypot(b.x - a.x, b.y - a.y) > 1.6) continue; const u = (t - b.t0) / 2.6, al = (1 - u) * fin; if (al <= 0.02) continue;
      const pa = P389(a.x, a.y, 0.8 - 0.5 * u), pb = P389(b.x, b.y, 0.8 - 0.5 * u), dx = pb[0] - pa[0], dy = pb[1] - pa[1], l = Math.hypot(dx, dy) || 1, w = (b.g === 2 ? 8.5 : 4.6) * (1 + 0.7 * u);
      if (PIN.efectoR) { PIN.efectoR((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, dx / l, dy / l, l / 2 + w * 0.5, w, [0.66, 0.8, 1], 0.55 * al, 7, 0.05, 0.6, 0); if (b.g === 2) PIN.efectoR((pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, dx / l, dy / l, l / 2 + w, w * 2.2, [0.6, 0.75, 1], 0.12 * al, 7, 0.05, 1.4, 0); } } }
  // las gotas de cada traza: se hinchan y caen un poco con el tiempo
  for (const d of A.gotas) { const u = (t - d.t0) / 2.6, p = P389(d.x, d.y, 0.8 - 0.5 * u), a = (1 - u) * fin; const sw = 1 + 0.5 * u; if (d.g === 2) { PIN.mancha(p[0], p[1], 9 * sw, 7 * sw, [0.85, 0.92, 1], 0.55 * a, 1.6); discoV89(p[0], p[1], 2.2 * sw, [0.95, 0.98, 1], a); } else { PIN.mancha(p[0], p[1], 6 * sw, 5 * sw, [0.75, 0.86, 1], 0.4 * a, 1.6); PIN.punto(p[0], p[1], [0.85, 0.92, 1], 0.6 * a, 2); } }
  // por dónde va a ir: la traza se prolonga por delante en gotas que aún no han caído
  if (ed < N.dur) for (const m of G.mon) { if (!vivo9(m) || !cargado89(m) || Math.hypot(m.x - N.x, m.y - N.y) > fr) continue; const q = N.vel.get(m.id); if (!q) continue; const sp = Math.hypot(q[2], q[3]); if (sp < 0.4) continue;
    for (let i = 1; i <= 6; i++) { const p = P389(m.x + q[2] * i * 0.17, m.y + q[3] * i * 0.17, 0.8); PIN.mancha(p[0], p[1], 5, 5, AMAR, 0.45 * (1 - i / 7) * fin, 1.5); PIN.punto(p[0], p[1], [1, 0.95, 0.7], 0.6 * (1 - i / 7) * fin, 1); }
    const p = P389(m.x, m.y, 0); PIN.anillo(p[0], p[1], R9(m) * M.PXM + 3, 1.5, AMAR, 0.4 * fin); }
  if (ed < N.dur) rotulo9('nb', J.x, J.y + 3.2, 'cloud chamber ' + Math.ceil(N.dur - ed) + ' s', HIELO9);
}

// =====================================================================
// T15. Disparador. El LHC cruza sus haces cuarenta millones de veces por segundo y solo puede guardar unos mil sucesos.
// Dos segundos de tiempo muy lento. Los que pasan por tu mira se marcan, cinco como mucho. Si faltan, el disparador de primer nivel
// elige los de más energía. Al aceptar, los cinco reciben el golpe a la vez y se ve cada suceso como en la pantalla de un detector.
const T_DISP89 = 2.0, N_DISP89 = 5;
function pasoDisp89(dt) {
  const A = a89(), D = A.disp; if (!D) return; const ed = G.t - D.t0;
  if (!D.ok) {
    for (const m of G.mon) if (vivo9(m) && !jefe9(m)) frena9(m, 0.08, 0.12);
    D.vistos = G.mon.filter(vivo9).length;
    const E = a9().E; if (E && D.marcas.length < N_DISP89) for (const m of G.mon) { if (!vivo9(m) || D.marcas.some(q => q.id === m.id)) continue; if (Math.hypot(m.x - E.apx, m.y - E.apy) - R9(m) < 2.6) { D.marcas.push({ id: m.id, t0: G.t, n: D.ev + D.marcas.length * 137 + Math.floor(azarV() * 99), x: m.x, y: m.y }); SON89.marca(m.x, m.y, D.marcas.length); if (D.marcas.length >= N_DISP89) break; } }
    if (ed >= 1.55 && D.marcas.length < N_DISP89 && !D.auto) { D.auto = true; const J = G.J, otros = G.mon.filter(m => vivo9(m) && !D.marcas.some(q => q.id === m.id) && Math.hypot(m.x - J.x, m.y - J.y) < 20).sort((a, b) => b.hp - a.hp);
      for (const m of otros) { if (D.marcas.length >= N_DISP89) break; D.marcas.push({ id: m.id, t0: G.t, n: D.ev + D.marcas.length * 137, x: m.x, y: m.y, auto: true }); SON89.marca(m.x, m.y, D.marcas.length); } }
    for (const q of D.marcas) { const m = G.mon.find(o => o.id === q.id); if (m && !m.muerto) { q.x = m.x; q.y = m.y; } }
    if (ed >= T_DISP89) { D.ok = G.t; SON89.acepta(); golpe89(0.12, 6, 0.55);
      for (const q of D.marcas) { const m = G.mon.find(o => o.id === q.id && !o.muerto); q.hit = !!m; if (m) { danaMonstruo(m, 2, 85, m.x, m.y - 1); m.kx += (azarV() - 0.5) * 4; m.ky += (azarV() - 0.5) * 4; }
        marca89(q.x, q.y); efecto({ k: 'onda', x: q.x, y: q.y, z: 0.9, r0: 6, r1: 64, dur: 0.45, col: VERDE89, gr: 2 });
        salpica89(q.x, q.y, 1, 10, 4, 10, 2, 6, { col: BLANCO, col2: VERDE89, tam: 2, vida: 0.7 }); }
      dice89(G.J.x, G.J.y + 3.6, 'TRIGGER ACCEPT  ' + D.marcas.length + ' of ' + D.vistos, VERDE89); }
  }
  if (D.ok && G.t - D.ok > 0.9) A.disp = null;
}
function pintaDisp89(t) {
  const A = a89(), D = A.disp; if (!D) return; const ed = t - D.t0;
  if (!D.ok) {
    // el mundo se apaga y se enfría. Barridos de lectura que bajan por la pantalla
    const ent = clamp(ed / 0.15, 0, 1), sal = clamp((T_DISP89 - ed) / 0.15, 0, 1), k = ent * sal;
    PIN.efecto(true, VW / 2, VH / 2, VW * 0.95, VH * 0.95, [0, 0, 0], 0.7 * k, 0, 0.25);
    for (let i = 0; i < 4; i++) { const y = ((t * 0.5 + i / 4) % 1) * VH; PIN.linea(0, y, VW, y, 6, [0.4, 0.9, 0.55], 0.05 * k, 1); PIN.linea(0, y, VW, y, 1, [0.6, 1, 0.7], 0.12 * k, 1); }
    if (ed < 0.4) { const u = ed / 0.4, y = -20 + (VH + 40) * u; fxBanda(0, y, VW, y, 16, VERDE89, 0.5 * (1 - u * 0.5)); PIN.linea(0, y, VW, y, 2, BLANCO, 0.8 * (1 - u), 1.4); }      // el barrido de lectura que congela la sala
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = VW / 2 + sx * (VW / 2 - 14), y = VH / 2 + sy * (VH / 2 - 14); fxBanda(x, y, x - sx * 40, y, 3, VERDE89, 0.7 * k); fxBanda(x, y, x, y - sy * 30, 3, VERDE89, 0.7 * k); }      // el visor del disparador en las esquinas
    const J = G.J; rotulo9('dt1', J.x, J.y + 4.2, 'L1 TRIGGER  40 MHz', VERDE89); rotulo9('dt2', J.x, J.y + 3.4, 'kept ' + D.marcas.length + ' of ' + D.vistos + '   ' + (T_DISP89 - ed).toFixed(1) + ' s', [0.75, 1, 0.8]);
    // lo que se descarta: una cruz roja tenue
    for (const m of G.mon) { if (!vivo9(m) || D.marcas.some(q => q.id === m.id)) continue; const p = P389(m.x, m.y, 1.1); PIN.linea(p[0] - 4, p[1] - 4, p[0] + 4, p[1] + 4, 1.5, ROJO9, 0.35 * k, 1.5); PIN.linea(p[0] - 4, p[1] + 4, p[0] + 4, p[1] - 4, 1.5, ROJO9, 0.35 * k, 1.5); }
    // la mira del disparador
    const E = a9().E; if (E) { const p = P389(E.apx, E.apy, 0); PIN.anillo(p[0], p[1], 2.6 * M.PXM, 1.5, VERDE89, 0.5 * k, true); }
  }
  // las cajas de cada suceso guardado, con su número
  for (const q of D.marcas) { const m = G.mon.find(o => o.id === q.id), r = (m ? R9(m) : 0.8) * M.PXM + 6, c = P389(q.x, q.y, 1), u = clamp((t - q.t0) / 0.14, 0, 1), s = r * (1.8 - 0.8 * u), ok = D.ok ? clamp(1 - (t - D.ok) / 0.5, 0, 1) : 1; if (ok <= 0) continue;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const x = c[0] + sx * s, y = c[1] + sy * s * 0.9; PIN.linea(x, y, x - sx * 10, y, 4, VERDE89, ok, 2); PIN.linea(x, y, x, y - sy * 10, 4, VERDE89, ok, 2); }
    PIN.mancha(c[0], c[1], s, s * 0.9, VERDE89, 0.12 * ok, 1.2);
    if (!D.ok) rotulo9('ev' + q.id, q.x, q.y + 2.4, 'evt ' + q.n, VERDE89); }
  // al aceptar: cada suceso se dibuja como en el detector, trazas curvas por el imán y torres de calorímetro
  if (D.ok) { const q = t - D.ok, u = clamp(q / 0.7, 0, 1), k = 1 - u;
    for (const s of D.marcas) { const c = P389(s.x, s.y, 1), sem = s.n % 97;
      if (q < 0.18) { PIN.mancha(c[0], c[1], 40, 40, VERDE89, 1 - q / 0.18, 1.3); PIN.mancha(c[0], c[1], 14, 14, BLANCO, 1 - q / 0.18, 1.1); }
      if (q < 0.45) fxTubo(c[0], c[1] - 240, c[0], c[1], 9 * (1 - q / 0.45) + 2, VERDE89, 1 - q / 0.45, { luz: 1.2, sem: sem });      // la columna del suceso aceptado
      for (let i = 0; i < 9; i++) { const a0 = h1(sem, i) * 6.283, cur = (h1(sem, i + 20) - 0.5) * 0.14, col = [VERDE89, AMAR, CIAN, ROJO9][i % 4], l = Math.min(1, q * 5) * (30 + 40 * h1(sem, i + 40)); let p0 = c, a = a0;
        for (let j = 1; j <= 7; j++) { a += cur * 2.4; const p1 = [p0[0] + Math.cos(a) * l / 7, p0[1] + Math.sin(a) * l / 7 * 0.8]; PIN.linea(p0[0], p0[1], p1[0], p1[1], 2.5, col, k, 2.2); p0 = p1; } }
      for (let i = 0; i < 14; i++) { const a = i * 0.449, h = (6 + 20 * h1(sem, i + 60)) * Math.min(1, q * 4), r0 = 26, x0 = c[0] + Math.cos(a) * r0, y0 = c[1] + Math.sin(a) * r0 * 0.8; PIN.linea(x0, y0, x0 + Math.cos(a) * h, y0 + Math.sin(a) * h * 0.8, 5, i % 3 ? NARANJA : AZUL9, 0.85 * k, 1.5); }
      aroV89(c[0], c[1], 24, 1.2, [0.6, 0.7, 0.8], 0.6 * k); foco(c[0] + CX, c[1] + CY, 50, VERDE89, 1.6 * k, 0.6 * k); } }
}

// ---------- fichas, registro e iconos del nivel 8 ----------
registra89('lluviaMuones', { tipo: 'inst', fam: 2, rar: 3, n: 'Muon Shower', c: 'Shower', ficha: 'Mark a spot and a cosmic ray hits the sky above it. A second later its muons rain down and hit everything with charge.', fis: 'A cosmic proton hits the upper air and makes pions. They decay by the weak force into muons. About one passes through your thumbnail every minute.', lic: 'You choose where it falls and it falls in a second. Real showers land at random over hundreds of metres.' },
  { fuerza: 2, n: 'Muon Shower', d: 'A rain of cosmic muons on the spot you aim at', cad: 1.4, dano: 17, dispara: 'lluviaMuones', alcance: 16, patada: 1.2 },
  (q) => { base9(q); brilla9(q, 28, 12, 14, 'rgba(255,140,220,0.8)'); punto9(q, 28, 10, 3, '#ffd0f0'); for (let i = 0; i < 7; i++) { const x = 10 + i * 6, y = 20 + (i * 7) % 13; raya9(q, 28 + (x - 28) * 0.3, 12, x, y + 10, 1.2, 'rgba(140,220,255,0.5)'); raya9(q, x, y + 2, x, y + 10, 3, '#5ad0ff'); raya9(q, x, y + 4, x, y + 10, 1.2, '#ffffff'); } ic9(q, elip9(28, 44, 18, 5), '#2a8cc0', '#1a5a80', '#9fe8ff'); });
registra89('relojMuones', { tipo: 'inst', fam: 2, rar: 2, n: 'Muon Clock', c: 'Muon Clock', ficha: 'Hold to speed up a muon. The faster it goes the slower its clock runs and the further it flies before it decays into an electron fan.', fis: 'A muon lives 2.2 microseconds. Cosmic muons still cross 15 km of air because at nearly light speed their clock runs slow. Time dilation.', lic: 'Real muons live microseconds. Here the clock is stretched to a tenth of a second.' },
  { fuerza: 2, n: 'Muon Clock', d: 'Hold to charge. Faster muons live longer and fly further', cad: 0.2, dano: 42, dispara: 'relojMuones', patada: 2 },
  (q) => { base9(q); brilla9(q, 22, 30, 16, 'rgba(90,200,255,0.7)'); ic9(q, circ9(22, 30, 9), '#3aa8e0', '#1d6a9a', '#c8f4ff'); ic9(q, circ9(40, 18, 10), '#1a2030', null, null); q.strokeStyle = '#9fe8ff'; q.lineWidth = 1.6; q.beginPath(); q.arc(40, 18, 9, 0, 6.2832); q.stroke(); raya9(q, 40, 18, 40, 11, 2, '#ffffff'); raya9(q, 40, 18, 45, 20, 1.5, '#9fe8ff'); for (let i = 0; i < 4; i++) raya9(q, 4 + i * 3, 30, 10 + i * 3, 30, 1, 'rgba(160,230,255,' + (0.3 + i * 0.15) + ')'); });
registra89('camaraNiebla', { tipo: 'tec', fam: 4, rar: 2, n: 'Cloud Chamber', c: 'Cloud', ficha: 'Ten seconds of fog. Everything with charge leaves a trail of droplets that shows where it is going. Your hits on tracked things are critical.', fis: 'In air full of vapour, a charged particle leaves a trail of droplets. Thick means heavy. The positron and the muon were both found this way.', lic: 'Critical hits on tracked monsters are a game rule.' },
  { n: 'Cloud Chamber', c: 'Cloud', d: 'Fog where charged things leave tracks. Hits on them are critical', cd: 15 },
  (q) => { base9(q, '#4a5868'); ic9(q, rect9(8, 18, 40, 26), 'rgba(170,200,230,0.5)', 'rgba(90,110,140,0.5)', 'rgba(240,250,255,0.6)'); for (let i = 0; i < 12; i++) punto9(q, 12 + i * 3, 38 - Math.pow(i / 11, 2) * 16, 1.6, '#ffffff'); for (let i = 0; i < 9; i++) punto9(q, 14 + i * 4, 26 + Math.sin(i * 0.7) * 4, 1, '#d8ecff'); ic9(q, rect9(24, 6, 8, 12), '#7d8894', '#4a5160', '#c9ced8'); });
registra89('disparador', { tipo: 'tec', fam: 4, rar: 3, n: 'Trigger', c: 'Trigger', ficha: 'Time nearly stops for two seconds. Sweep your aim over up to five monsters to keep them. Then all five are hit at once.', fis: 'The LHC makes 40 million bunch crossings a second and can store about a thousand events. The trigger decides in microseconds which to keep.', lic: 'Slowing time down is how the game shows a decision that takes microseconds.' },
  { n: 'Trigger', c: 'Trigger', d: 'Slow time, keep five events, hit them all at once', cd: 24 },
  (q) => { base9(q); ic9(q, rect9(8, 12, 40, 30), '#14261c', '#0a140e', '#2f5a3e'); for (const [x, y] of [[16, 22], [36, 30]]) { q.strokeStyle = '#5aff8c'; q.lineWidth = 2; q.strokeRect(x - 5, y - 5, 10, 10); } for (let i = 0; i < 5; i++) raya9(q, 26, 26, 26 + Math.cos(i * 1.3) * 12, 26 + Math.sin(i * 1.3) * 9, 1.4, ['#ffd84a', '#5aff8c', '#9fe8ff', '#ff6a50', '#ffd84a'][i]); raya9(q, 8, 16, 48, 16, 1, 'rgba(120,255,160,0.5)'); });
Object.assign(BOCA89, { lluviaMuones: MU89, relojMuones: MU89 });
Object.assign(RADIO89, {
  lluviaMuones: ['souto', 'Cosmic protons hit the air up high and make pions. | The pions decay into muons, and the muons rain down here.'],
  relojMuones: ['varela', 'Varela here. A muon lives two microseconds. | Fast enough, its clock runs slow and it flies much further.'],
  camaraNiebla: ['souto', 'Air full of vapour. Anything with charge leaves droplets. | Thick track, heavy thing. Neutrals leave nothing at all.'],
  disparador: ['varela', 'Varela here. Forty million crossings a second, room for a thousand. | The trigger picks what to keep. You pick five.'],
});

// ---------- el enganche ----------
// Se envuelven las dos funciones que ya llaman juego.js (al final de paso) y dibuja.js (antes de las partículas).
let MAL89 = 0;
function paso89(dt, E) {
  const A = a89(); pasoCargaReloj89(dt); pasoNiebla89(dt); pasoDisp89(dt); if (typeof pasoCarga89b === 'function') pasoCarga89b(dt);
  const viejos = A.ent; A.ent = []; A.ent = viejos.filter(e => PASO89[e.k] ? PASO89[e.k](e, dt) : false).concat(A.ent);
  pasoRestos89(dt);
}
function pinta89(J, t, dtR, pj, bocaX, bocaY) {
  const A = a89(); if (A.G !== G) return; const bocaS = [pj[0] + bocaX - CX, pj[1] + bocaY - CY];
  pintaNiebla89(t, dtR); pintaRestos89(t);
  for (const e of A.ent) if (PINTA89[e.k]) PINTA89[e.k](e, t, dtR);
  pintaCargaReloj89(J, t, bocaS); if (typeof pintaCarga89b === 'function') pintaCarga89b(J, t, bocaS);
  pintaDisp89(t);
  const id = J.inst[J.kTiro], I0 = INSTRUMENTOS[id], eT = t - J.tTiro; if (I0 && I0.a89 && eT >= 0 && eT < 0.14 && !G.fin) { const k = 1 - eT / 0.14, col = (typeof BOCA89[id] === 'function' ? BOCA89[id]() : BOCA89[id]) || AMBAR;
    PIN.mancha(bocaS[0], bocaS[1], 16 + 12 * k, 16 + 12 * k, col, 0.85 * k, 1.8); aroV89(bocaS[0], bocaS[1], 4 + 16 * (1 - k), 1.5, col, k); foco(bocaS[0] + CX, bocaS[1] + CY, 24, col, 1.4 * k, 0.5 * k); }
}
{ const _p9 = armas9Paso; armas9Paso = function (dt, E) { _p9(dt, E); try { paso89(dt, E); } catch (e) { if (MAL89++ < 3) console.warn('armas89 paso', e); } }; }
{ const _d9 = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bocaX, bocaY) { _d9(J, t, dtR, pj, bocaX, bocaY); try { pinta89(J, t, dtR, pj, bocaX, bocaY); } catch (e) { if (MAL89++ < 3) console.warn('armas89 pinta', e); } }; }
// equipa9 corta la carga del FEL. Aquí se corta también la del Reloj y la del Rayo duro al cambiar de arma
{ const _eq89 = equipa9; equipa9 = function (id) { const r = _eq89(id); if (r && A89.G === G) A89.carga = null; return r; }; }
