'use strict';
// Armas de cuerpo a cuerpo y núcleo común con armas_area.js.
// No toca archivos comunes. Se engancha envolviendo armas9Paso y pintaArmas9 (armas9.js), que ya tienen su línea en juego.js y dibuja.js,
// y envolviendo ofrece (juego.js) para que estas armas salgan al azar en las pausas de los niveles. armas_area.js carga antes que este archivo,
// así que su registro va en una microtarea que llama a registraMA cuando ya ha corrido todo el guion.
// Prueba en consola con __arma('katana') y __mMA() para la lista.

const MMA = { G: null };
function mMA() { if (MMA.G !== G || G.t < (MMA.tVisto || 0) - 0.5) Object.assign(MMA, { G, fx: [], cortes: [], tiros: [], zonas: [], restos: [], marcas: [], quemas: [], combo: { n: 0, t: -9 }, carga: null, giro: null, tajo: null, pend: [], E: null, prev: null, lento: 0, dicho: {}, lanza: null, pct: null, rot: {}, puno: null, iaido: null }); MMA.tVisto = G.t; return MMA; }
// ---------- utilidades ----------
const RMA = (m) => (TIPOS[m.t] || { r: 0.6 }).r;
const vivoMA = (m) => !!m && !m.muerto && m.est !== 'nace' && !m.sale && (m.z || 0) <= 2.4;
const jefeMA = (m) => m.t === 'nucleo' || !!(TIPOS[m.t] && TIPOS[m.t].jefe);
const cargaMA = (m) => (TABLA[0][m.t] || 0) > 0;
const hadronMA = (m) => (TABLA[1][m.t] || 0) > 0;
const suaveMA = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const saleMA = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
const angMA = (a) => { while (a > Math.PI) a -= 6.2832; while (a < -Math.PI) a += 6.2832; return a; };
const PMA = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };
// Daño con la tabla de fuerzas y las piezas de esa fuerza. Lo que la tabla no conoce no se toca.
function pegaMA(m, f, d, ox, oy) {
  if (!m || m.muerto || m.est === 'nace') return false; const tb = TABLA[f]; if (!tb || tb[m.t] === undefined) return false;
  const J = G.J; return danaMonstruo(m, f, d * (f === 0 ? J.m.danF : f === 1 ? J.m.danG : 1), ox === undefined ? J.x : ox, oy === undefined ? J.y : oy);
}
// Metros hasta el muro de la sala en esa dirección
function paredMA(x, y, ux, uy) { let w = 80; if (ux > 1e-6) w = Math.min(w, (LIM.x - x) / ux); else if (ux < -1e-6) w = Math.min(w, (-LIM.x - x) / ux); if (uy > 1e-6) w = Math.min(w, (LIM.y1 - y) / uy); else if (uy < -1e-6) w = Math.min(w, (LIM.y0 - y) / uy); return Math.max(0, w); }
function dentroMA(x, y) { return [clamp(x, -LIM.x + 0.6, LIM.x - 0.6), clamp(y, LIM.y0 + 0.6, LIM.y1 - 0.6)]; }
// Un monstruo da un salto atrás. v en metros por segundo del juego (kx se apaga un 14 % por paso, así que recorre 0,12 s de v)
function empujaMA(m, ux, uy, v) { if (!m || m.muerto || jefeMA(m)) return; m.kx += ux * v; m.ky += uy * v; }
// La radio, con la misma cola que la de principal.js. Solo la primera vez que el arma sale, y se recuerda en el guardado (hechos).
function radioMA(id, txt, quien) {
  const A = mMA(); if (A.dicho[id]) return; A.dicho[id] = true;
  try { const gu = UI && UI.guarda; if (gu) { gu.hechos = gu.hechos || {}; if (gu.hechos['r11_' + id]) return; gu.hechos['r11_' + id] = true; } } catch (e) { }
  if (typeof UI === 'undefined' || !UI || UI.tutorial || !txt || !String(txt).trim()) return; const r = { txt, t0: UI.t, dur: 6, quien: quien || 'souto' };
  if (UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur)) { UI.radioCola = (UI.radioCola || []).concat([r]).slice(-2); return; } UI.radio = r; SON.radio && SON.radio();
}
// ---------- sonido ----------
function sonMA(f) { if (typeof SON === 'undefined' || !SON || !SON.c) return; try { SON.g = 1.4; f(SON); } catch (e) { } SON.g = 1; }
const SONMA = {
  tajo: (x, y, k) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.13, vol: 0.32, f: [900 + k * 400, 5200], q: 1.6, pan: p }); S.tono({ f: [1300 + k * 300, 500], dur: 0.12, tipo: 'sawtooth', vol: 0.04, lp: [4000, 900], pan: p }); }),
  zumbido: (dur) => sonMA(S => { S.tono({ f: [70, 140], dur, tipo: 'sawtooth', vol: 0.05, lp: [300, 2600], at: dur * 0.8, sos: 0.9 }); S.tono({ f: [1400, 4200], dur, tipo: 'triangle', vol: 0.012, at: dur * 0.9, sos: 0.9, trem: 30 }); }),
  iaido: (x, y) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.7, f: [9000, 7000], tipo: 'highpass', pan: p }); S.ruido({ dur: 0.35, vol: 0.45, f: [7000, 600], q: 1.2, pan: p, rev: 0.4 }); S.tono({ f: [2600, 300], dur: 0.3, tipo: 'sawtooth', vol: 0.06, lp: [6000, 500], pan: p }); }),
  corte: (x, y) => sonMA(S => { if (!S.puede('corteMA', 0.03)) return; const p = S.pan(x, y); S.ruido({ dur: 0.01, vol: 0.6, f: [8000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [140, 45], dur: 0.25, vol: 0.45, pan: p }); S.ruido({ dur: 0.2, vol: 0.3, f: [3000, 400], buf: 'crepita', pan: p }); }),
  puno: (x, y, k) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.05, vol: 0.35 + 0.2 * k, f: [2600, 400], pan: p }); S.tono({ f: [120 - 30 * k, 40], dur: 0.14 + 0.1 * k, vol: 0.45 + 0.3 * k, pan: p }); }),
  silba: (x, y) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.07, vol: 0.12, f: [1200, 3600], q: 2, pan: p }); }),
  rebota: (x, y) => sonMA(S => { const p = S.pan(x, y); S.tono({ f: [420, 380], dur: 0.25, tipo: 'square', vol: 0.05, lp: [2400, 800], pan: p, rev: 0.5 }); S.tono({ f: [80, 40], dur: 0.2, vol: 0.4, pan: p }); }),
  cuna: (x, y) => sonMA(S => { const p = S.pan(x, y); [0, 0.04, 0.08].forEach((r, i) => S.tono({ f: [2100 - i * 200, 2100 - i * 200], dur: 0.06, tipo: 'triangle', vol: 0.06, ret: r, pan: p, rev: 0.4 })); }),
  lanza: (x, y) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.09, vol: 0.3, f: [3000, 8000], q: 2, tipo: 'bandpass', pan: p }); S.tono({ f: [600, 2400], dur: 0.12, tipo: 'sawtooth', vol: 0.04, lp: [2000, 7000], pan: p }); }),
  pico: (x, y) => sonMA(S => { const p = S.pan(x, y); S.tono({ f: [180, 60], dur: 0.22, vol: 0.4, pan: p }); S.ruido({ dur: 0.012, vol: 0.5, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [3200, 3000], dur: 0.15, vol: 0.04, pan: p, rev: 0.6 }); }),
  rf: (x, y, i) => sonMA(S => { if (!S.puede('rfMA', 0.12)) return; const p = S.pan(x, y); S.tono({ f: [300 + i * 25, 320 + i * 25], dur: 0.06, tipo: 'square', vol: 0.025, lp: [1800, 1800], pan: p }); }),
  extrae: (x, y) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.25, vol: 0.4, f: [800, 6000], q: 1.4, pan: p }); S.tono({ f: [400, 1800], dur: 0.2, tipo: 'sawtooth', vol: 0.05, lp: [2000, 8000], pan: p }); }),
};
// Las armas nuevas traen su sonido: el tiro de serie calla con ellas.
{ const _tiroMA = Sonido.prototype.tiro; Sonido.prototype.tiro = function (k) { try { const I = INSTRUMENTOS[G.J.inst[k]]; if (I && I.mMA) return; } catch (e) { } return _tiroMA.call(this, k); }; }

// ---------- fichas ----------
// tipo inst, fam es la fuerza (la ranura), rar la rareza al salir. ficha es lo que hace, fis la física en dos líneas y lic la licencia.
// radio es la frase de la primera vez, quien la dice.
const FICHASMA = {};
const ORDENMA = [];
function registraMA(fichas, instrumentos) {
  for (const id in fichas) { const F = fichas[id]; F.id = id; F.pz = 'y' + id; F.tipo = 'inst'; FICHASMA[id] = F; if (!ORDENMA.includes(id)) ORDENMA.push(id);
    if (!MEJORAS.some(q => q.id === F.pz)) MEJORAS.push({ id: F.pz, fam: F.fam, n: F.n, inst: id, ops: [] });
    if (typeof ARMAS9 !== 'undefined' && !ARMAS9[id]) ARMAS9[id] = F;      // así fichaArma la encuentra para el premio y la taquilla si se hacen premio
    try { NOMBRE_CORTO[id] = F.c; INFO_ARMA[id] = F.ficha; CORTO[id] = F.corto || F.ficha; H_OBJ[id] = F.pz; } catch (e) { } }
  for (const id in instrumentos) INSTRUMENTOS[id] = Object.assign({ mMA: 1 }, instrumentos[id]);
}
const MELEEMA = {
  katana: { fam: 0, rar: 2, n: 'Z-Pinch Katana', c: 'Katana', corto: 'Tap for a three cut combo. Hold, then release to dash through everything in line',
    ficha: 'Tap for a three cut combo. Hold to pinch the blade and release to dash through everything in line. Dodge while charged to draw in that direction.',
    fis: 'Current through plasma makes a magnetic field that squeezes it thin and hot. Willard Bennett worked out that balance in 1934. The effect is called a pinch.',
    lic: 'A real pinch lasts a millionth of a second inside a machine. Here it holds as long as you hold.', radio: 'That blade is plasma squeezed by its own current. Hold it longer and it gets thinner and meaner.', quien: 'souto' },
  punos: { fam: 1, rar: 1, n: 'Momentum Gauntlets', c: 'Gauntlets', corto: 'Three punch combo. Light things fly, equal masses stop dead, heavy ones bounce you',
    ficha: 'Three punch combo. Light things fly, things of your mass stop dead, heavy things bounce you back. Punch right after a dodge to carry its momentum.',
    fis: 'Momentum is conserved. Hit something your own mass and it takes all your speed. Chadwick found the neutron in 1932 because it did this to protons.',
    lic: 'Your fist hits with the mass of one proton. A heavy punch on something heavy hits a single quark inside, as electrons did at Stanford in 1968. Out of reach they lash with gluon strings, weaker than the whip except on a boss.', radio: 'Varela here. Hit something your own mass and it takes all your speed, {n}. Hit lead and you bounce.', quien: 'varela' },
  bragg: { fam: 0, rar: 1, n: 'Bragg Lance', c: 'Bragg', corto: 'A proton spear that hits hardest right at its tip. Running pushes the tip deeper',
    ficha: 'A proton spear that dumps most of its energy at the tip and then stops. Keep your distance so the tip lands. Running or dodging pushes the peak deeper.',
    fis: 'Protons lose more energy the slower they go, so they give most of it just before stopping. This is the Bragg peak. Proton therapy aims it at tumours.',
    lic: '', radio: 'The proton therapy trick. The beam does almost nothing on the way in and everything at the end.', quien: 'souto' },
  ciclotron: { fam: 1, rar: 2, n: 'Cyclotron Glaive', c: 'Cyclotron', corto: 'Hold to spin two proton bunches outwards. Release and one leaves at your aim',
    ficha: 'Hold to spin two proton bunches that spiral outwards. Every lap takes the same time, so the outer edge hits harder. Release and a bunch leaves at your aim.',
    fis: 'In a magnetic field a charge circles in the same time at any speed. A cyclotron kicks it every half turn and it spirals out. The first one, by Ernest Lawrence, worked in 1931.',
    lic: 'A real cyclotron needs a magnet the size of a room.', radio: 'Varela here. Lawrence\'s cyclotron. Every lap takes the same time, so the outside runs fastest.', quien: 'varela' },
};
registraMA(MELEEMA, {
  katana: { fuerza: 0, n: 'Z-Pinch Katana', d: MELEEMA.katana.corto, cad: 0.26, dano: 16, dispara: 'katana', alcance: 2.8, patada: -2.5 },
  punos: { fuerza: 1, n: 'Momentum Gauntlets', d: MELEEMA.punos.corto, cad: 0.2, dano: 14, dispara: 'punos', alcance: 2.3, patada: -3 },
  bragg: { fuerza: 0, n: 'Bragg Lance', d: MELEEMA.bragg.corto, cad: 0.45, dano: 96, dispara: 'bragg', alcance: 5.4, patada: -2.6 },
  ciclotron: { fuerza: 1, n: 'Cyclotron Glaive', d: MELEEMA.ciclotron.corto, cad: 0.3, dano: 16, dispara: 'ciclotron', alcance: 4.4, patada: 1 },
});
// Lo que está en interfaz.js y hud.js, que cargan después, se rellena cuando ha corrido el guion entero.
queueMicrotask(() => { try { for (const id of ORDENMA) { const F = FICHASMA[id]; NOMBRE_CORTO[id] = F.c; INFO_ARMA[id] = F.ficha; CORTO[id] = F.corto || F.ficha; H_OBJ[id] = F.pz; } } catch (e) { console.warn('armasMA registro', e); } });
if (typeof window !== 'undefined') window.__melee = () => ORDENMA.slice();

// ---------- salen al azar en las pausas de los niveles ----------
// Después de las tres piezas de siempre, con cierta suerte una de ellas pasa a ser un arma de esta ola para su fuerza. Solo dentro de un nivel.
// Las armas de serie siguen saliendo igual. Si ya salía un arma de serie, a veces se cambia por una de estas.
{ const _ofreceMA = ofrece; ofrece = function (minRar) { _ofreceMA(minRar); try { truecaMA(minRar); } catch (e) { console.warn('truecaMA', e); } }; }
function truecaMA(minRar) {
  if (!G || !G.niv || !ORDENMA.length) return; const J = G.J, lote = G.modulos.filter(mo => mo.lote === G.oleada && !mo.off && !mo.cogido); if (!lote.length) return;
  const o = G.oleada || 1, prob = Math.min(0.55, 0.22 + 0.04 * o) + (minRar >= 2 ? 0.25 : 0); if (azar() > prob) return;
  const huecos = lote.filter(mo => mo.mej.fam < 3 && !mo.mej.tec && (mo.mej.inst ? azar() < 0.5 : true)); if (!huecos.length) return;
  const mo = huecos[Math.floor(azar() * huecos.length)], f = mo.mej.fam, ya = new Set(lote.map(q => q.mej.inst).filter(Boolean)), cand = ORDENMA.filter(id => FICHASMA[id].fam === f && J.inst[f] !== id && !ya.has(id) && !FICHASMA[id].soloExcl && (typeof demoCae !== 'function' || demoCae(id))); if (!cand.length) return;      /* En la demo solo cae al azar lo de DEMO_AZAR (armas_demo.js) */
  const id = cand[Math.floor(azar() * cand.length)], mej = MEJORAS.find(q => q.id === FICHASMA[id].pz); if (!mej) return; mo.mej = mej; mo.rar = Math.max(mo.rar, FICHASMA[id].rar);
}

// ---------- enganches: se envuelven los de armas9.js ----------
{ const _pasoMA = armas9Paso; armas9Paso = function (dt, E) { _pasoMA(dt, E); try { pasoMA(dt, E); } catch (e) { console.warn('pasoMA', e); } }; }
{ const _pintaMA = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bocaX, bocaY) { _pintaMA(J, t, dtR, pj, bocaX, bocaY); try { pintaMA(J, t, dtR, pj, bocaX, bocaY); } catch (e) { console.warn('pintaMA', e); } }; }
const PASOMA = [], PINTAMA = [], PINTAMA_ANTES = [];      // cada arma apunta aquí su paso y su pintor. armas_area.js también
function pasoMA(dt, E) {
  const A = mMA(), J = G.J; if (E) A.E = { apx: E.apx, apy: E.apy };
  // la carga frena: lo que se movió en este paso se queda en la fracción que toca
  if (A.prev && A.lento > 0 && !(J.dash > 0)) { J.x = A.prev[0] + (J.x - A.prev[0]) * A.lento; J.y = A.prev[1] + (J.y - A.prev[1]) * A.lento; }
  A.lento = 0;
  for (const f of PASOMA) f(dt, E, A, J);
  A.pend = A.pend.filter(p => { if (G.t < p.t) return true; p.f(); return false; });
  A.fx = A.fx.filter(f => G.t - f.t0 < f.dur + 0.05);
  // las armas que salen por primera vez lo dicen por radio
  if (!G.fin) for (let k = 0; k < 3; k++) { const id = J.inst[k], F = FICHASMA[id]; if (F && F.radio && !A.dicho[id]) radioMA(id, F.radio, F.quien); }
  A.prev = [J.x, J.y];
}
function pintaMA(J, t, dtR, pj, bocaX, bocaY) {
  const A = mMA(); if (A.G !== G) return; extiendeIconosMA();
  const bocaS = [pj[0] + bocaX - CX, pj[1] + bocaY - CY]; A.pj = pj;      /* el orden de quien juega, para pintar la katana delante o detrás */
  for (const f of PINTAMA_ANTES) f(J, t, dtR, A, bocaS);
  for (const f of PINTAMA) f(J, t, dtR, A, bocaS);
  pintaFxMA(t, dtR, A);
}
// Una tarea para dentro de un rato, en tiempo de juego
const luegoMA = (dt, f) => mMA().pend.push({ t: G.t + dt, f });

// ---------- primitivas de dibujo con volumen ----------
// Un tajo en forma de media luna sobre el plano del suelo a la altura z. a0 a a1 son ángulos del mundo. u es el avance del filo (0 a 1).
// El cuerpo se rellena con radios gruesos de luz y el borde lleva núcleo blanco. Va de grueso en el centro a fino en las puntas.
function tajoMA(cx, cy, z, r0, r1, a0, a1, u, col, k, cola) {
  if (k <= 0) return; const cab = clamp(u, 0, 1), col0 = Math.max(0, cab - (cola || 0.8)), n = 26; if (cab - col0 < 0.02) return;
  const O = [], I = [], W = [];
  for (let i = 0; i <= n; i++) { const w = i / n, s = col0 + (cab - col0) * w, a = a0 + (a1 - a0) * s, gr = Math.pow(Math.sin(Math.PI * clamp(s, 0.02, 0.98)), 0.55) * (0.2 + 0.8 * Math.pow(w, 0.7)), ri = r1 - (r1 - r0) * gr;
    O.push(PMA(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, z)); I.push(PMA(cx + Math.cos(a) * ri, cy + Math.sin(a) * ri, z)); W.push(gr); }
  // el cuerpo: cinco capas paralelas al filo, del borde de dentro al de fuera, más claras hacia fuera. Así la media luna es maciza y no un peine
  const capas = [[0.1, 0.18], [0.3, 0.26], [0.5, 0.34], [0.7, 0.44], [0.88, 0.6]];
  for (const [f, al0] of capas) for (let i = 1; i <= n; i++) { const w = i / n, al = k * al0 * (0.12 + 0.88 * w), pa = [I[i - 1][0] + (O[i - 1][0] - I[i - 1][0]) * f, I[i - 1][1] + (O[i - 1][1] - I[i - 1][1]) * f], pb = [I[i][0] + (O[i][0] - I[i][0]) * f, I[i][1] + (O[i][1] - I[i][1]) * f], gros = Math.hypot(O[i][0] - I[i][0], O[i][1] - I[i][1]);
    if (typeof fxBanda === 'function') fxBanda(pa[0], pa[1], pb[0], pb[1], Math.max(1.5, gros * 0.2), mezcla(col, BLANCO, f * f * 0.25), al * 0.9); else PIN.linea(pa[0], pa[1], pb[0], pb[1], Math.max(2, gros * 0.32), col, al, 1.15); }
  for (let i = 1; i <= n; i++) { const w = i / n, al = k * (0.15 + 0.85 * w), gr = W[i];
    PIN.linea(O[i - 1][0], O[i - 1][1], O[i][0], O[i][1], 5 + 9 * gr, col, 0.5 * al, 3);                    // el resplandor del filo
    PIN.linea(O[i - 1][0], O[i - 1][1], O[i][0], O[i][1], 1.5 + 3 * gr, mezcla(col, BLANCO, 0.6), 0.95 * al, 1.3);             // el filo. claro pero del color de la hoja
    if (i % 4 === 0 && w > 0.4) PIN.linea(I[i][0], I[i][1], O[i][0], O[i][1], 1.5, BLANCO, 0.25 * al, 1.5); }      // rayas de velocidad
  const a = a0 + (a1 - a0) * cab, H = O[n], H2 = PMA(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, z);
  if (u < 1.05) { PIN.linea(H2[0], H2[1], H[0], H[1], 5, mezcla(col, BLANCO, 0.5), k, 2.5); PIN.mancha(H[0], H[1], 16, 13, col, 0.85 * k, 1.5); }
  const c = PMA(cx + Math.cos((a0 + a1) / 2) * r1 * 0.7, cy + Math.sin((a0 + a1) / 2) * r1 * 0.7, z); foco(c[0] + CX, c[1] + CY, r1 * M.PXM * 0.9, col, 1.5 * k, 0.6 * k);
  const g = PMA(cx + Math.cos(a) * r1 * 0.8, cy + Math.sin(a) * r1 * 0.8, 0); PIN.mancha(g[0], g[1], 24, 9, col, 0.25 * k, 1.5);      // la luz del tajo en el suelo
}
// Un destello de golpe: disco blanco, aro grueso que se abre, rayas cortas hacia fuera y chispas con gravedad. Es el fotograma de impacto.
function impactoMA(x, y, z, col, tam, sem, ang, at) {
  mMA().fx.push({ k: 'imp', x, y, z, col, tam: tam || 1, t0: G.t, dur: 0.24, sem: sem || G.t, at: at || 1 });
  if (typeof fxGolpe === 'function') fxGolpe(x, y, { col, z, f: Math.min(3, 1.4 * (tam || 1)), r: 0.5 + 0.4 * (tam || 1), grieta: (tam || 1) >= 1.2, ang, tiembla: 0, para: (tam || 1) >= 1.2 ? 0.06 : 0, at: at || 1 });
  else { const p = pies(x, y, z); chispas(p[0], p[1], Math.round(10 * (tam || 1)), BLANCO, col, 70, 260 * (tam || 1), -Math.PI / 2, Math.PI, 420, 0.4, 2); }
}
// Una flecha de momento: raya gruesa con punta, en el suelo, de x,y en la dirección ux,uy
function flechaMA(x, y, ux, uy, L, col, txt) { mMA().fx.push({ k: 'flecha', x, y, ux, uy, L, col, txt, t0: G.t, dur: 0.55 }); }
function pintaFxMA(t, dtR, A) {
  for (const f of A.fx) { const u = (t - f.t0) / f.dur; if (u < 0 || u > 1) continue; const k = 1 - u;
    if (f.k === 'kcorte' || f.k === 'kimp') { pintaFxKat(f, u, k); continue; }      
    if (f.k === 'imp') { const p = PMA(f.x, f.y, f.z), T = f.tam, e = saleMA(u);
      const at = f.at || 1; if (u < 0.22) { PIN.mancha(p[0], p[1], 30 * T, 26 * T, mezcla(f.col, BLANCO, 0.3 * at), 0.7 * at * (1 - u / 0.22), 1.3); PIN.disco(p[0], p[1], 5 * T * (1 - u / 0.22), mezcla(f.col, BLANCO, 0.4 + 0.5 * at), 0.9 * at); }      /* el fotograma del golpe va del color del arma, no en blanco que quema al monstruo */
      { const r = 6 + 34 * T * e, n = 18; let q0 = null; for (let i = 0; i <= n; i++) { const a = i / n * 6.283, q = [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.62]; if (q0) { PIN.linea(q0[0], q0[1], q[0], q[1], 1, f.col, 1.2 * k, 3 + 4 * k); PIN.linea(q0[0], q0[1], q[0], q[1], 1.5 + 2 * k, mezcla(f.col, BLANCO, 0.5), 0.8 * k, 1.3); } q0 = q; } }      // la onda de choque, encima de los sprites
      PIN.anillo(p[0], p[1], 4 + 22 * T * e, 1.5, mezcla(f.col, BLANCO, 0.4 + 0.5 * at), 0.8 * k);
      for (let i = 0; i < 8; i++) { const a = h1(i, f.sem) * 6.283, r0 = 10 * T + 26 * T * e, r1 = r0 + 14 * T * k; PIN.linea(p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0 * 0.75, p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1 * 0.75, 2.5 * k + 0.5, f.col, k, 2); }
      foco(p[0] + CX, p[1] + CY, 40 * T, f.col, 2 * k, 0.8 * k); }
    else if (f.k === 'flecha') { const L = f.L * Math.min(1, u * 5), a = PMA(f.x, f.y, 0.15), b = PMA(f.x + f.ux * L, f.y + f.uy * L, 0.15), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      PIN.linea(a[0], a[1], b[0], b[1], 4, f.col, 0.75 * k, 2.2); PIN.linea(a[0], a[1], b[0], b[1], 1.5, BLANCO, k, 1.2);
      PIN.linea(b[0], b[1], b[0] - dx / l * 9 + nx * 6, b[1] - dy / l * 9 + ny * 6, 3, f.col, k, 1.6); PIN.linea(b[0], b[1], b[0] - dx / l * 9 - nx * 6, b[1] - dy / l * 9 - ny * 6, 3, f.col, k, 1.6);
      if (f.txt && typeof ktxMundo === 'function') ktxMundo(f.txt, b[0] + dx / l * 10, b[1] + dy / l * 10 - 4, k);      
      if (f.txt && u < 0.9) rotuloMA('fl' + f.t0, f.x + f.ux * L * 0.5, f.y + f.uy * L * 0.5 + 0.9, f.txt, f.col); }
    else if (f.k === 'corte') {      // la raya del corte sobre el monstruo, que se abre en dos labios de luz
      const p = PMA(f.x, f.y, 1), c = Math.cos(f.an), s = Math.sin(f.an) * 0.8, L = 38 * f.tam, ab = 5 * f.tam * saleMA(u / 0.5);
      const at = f.at || 1, cs = mezcla(f.col, [0.25, 0.1, 0.6], 0.25);      /* el corte es color de hoja saturado sobre una sombra, con el filo claro y no blanco */
      if (PIN.sombraR) PIN.sombraR(p[0], p[1], c, s, L * 1.05, 9 * f.tam, 0.35 * k, 0.3, 0.8);
      if (u < 0.1) PIN.mancha(p[0], p[1], 26 * f.tam, 20 * f.tam, f.col, 0.65 * at * (1 - u / 0.1), 1.4);
      for (const sg of [-1, 1]) { const ox = -s * ab * sg, oy = c * ab * sg, hx = c, hy = s;
        if (PIN.efectoR) { PIN.efectoR(p[0] + ox, p[1] + oy, hx, hy, L, 5 * k + 2.5, cs, 0.85 * k, 6, 0.35, 1, 0); PIN.efectoR(p[0] + ox, p[1] + oy, hx, hy, L * 0.9, 1.4 * k + 0.8, mezcla(f.col, BLANCO, 0.5), 0.9 * k, 6, 0.4, 1.2, 0); }
        else { PIN.linea(p[0] - c * L + ox, p[1] - s * L + oy, p[0] + c * L + ox, p[1] + s * L + oy, 7 * k + 2, f.col, k, 2.6); PIN.linea(p[0] - c * L * 0.9 + ox, p[1] - s * L * 0.9 + oy, p[0] + c * L * 0.9 + ox, p[1] + s * L * 0.9 + oy, 2.5 * k + 1, BLANCO, k, 1.2); } }
      PIN.mancha(p[0], p[1], L * 0.9, 10 * f.tam, cs, 0.3 * k, 1.5);
      foco(p[0] + CX, p[1] + CY, 36, f.col, 1.8 * k, 0.6 * k); }
    else if (f.k === 'grieta') { const g = PMA(f.x, f.y, 0); for (let i = 0; i < 7; i++) { const a = h1(i, f.sem) * 6.283, l = (12 + 22 * h1(i, f.sem + 1)) * f.tam, m = [g[0] + Math.cos(a) * l * 0.5, g[1] + Math.sin(a) * l * 0.5 * M.SE + (h1(i, 4) - 0.5) * 4], e = [g[0] + Math.cos(a) * l, g[1] + Math.sin(a) * l * M.SE];
        PIN.linea(g[0], g[1], m[0], m[1], 2, f.col, 0.7 * k, 2); PIN.linea(m[0], m[1], e[0], e[1], 1.5, f.col, 0.5 * k, 2); } PIN.sombra(g[0], g[1], 20 * f.tam, 7 * f.tam, 0.45 * k); } }
}
function rotuloMA(k, x, y, txt, col) { const A = mMA(); A.rot = A.rot || {}; let r = A.rot[k]; if (!r || !G.textos.includes(r)) { r = { x, y, txt, col, t0: G.t }; G.textos.push(r); A.rot[k] = r; } r.x = x; r.y = y; r.txt = txt; r.col = col; r.t0 = G.t - 0.04; }

// =====================================================================
// Katana de pinzamiento Z. Una columna de plasma por la que pasa corriente. La corriente hace un campo magnético que la rodea y la aprieta.
// Toque corto, tres tajos. Mantener sube la corriente: la hoja adelgaza y se calienta (rojo, violeta, blanco azulado). Al soltar, carrera que corta todo.
// La estela de la carrera se rompe en cuentas, la inestabilidad de salchicha (m = 0) de los pinzamientos de verdad.
const KAT = { R: 2.8, toque: 0.2, lleno: 1.05, color: (k) => k < 0.5 ? mezcla([0.95, 0.3, 0.75], [0.66, 0.36, 1], k * 2) : mezcla([0.66, 0.36, 1], [0.34, 0.6, 1], (k - 0.5) * 2) };      // magenta, violeta, azul eléctrico. Antes empezaba en rojo rosado y no casaba con los tajos
const COL_KAT = [0.8, 0.38, 1];
DISPARA.katana = function (J) { const A = mMA(); if (A.carga) return; A.carga = { k: 'katana', t0: G.t, son: false, fx: J.fx, fy: J.fy }; J.cd = 99; J.tTiro = -9; };
function cargaKatMA(k0) { return clamp((k0 - KAT.toque) / (KAT.lleno - KAT.toque), 0, 1); }
PASOMA.push(function pasoKatana(dt, E, A, J) {
  const c = A.carga; if (c && c.k === 'katana') {
    const ed = G.t - c.t0, k = cargaKatMA(ed), suelta = !J.apreta || J.fuerza !== 0 || J.inst[0] !== 'katana' || G.fin;
    if (ed > KAT.toque && !c.son) { c.son = true; SONMA.zumbido(KAT.lleno - KAT.toque); }
    if (!suelta && ed > KAT.toque) A.lento = 0.45;      // en guardia se anda despacio
    // esquivar con la hoja cargada desenvaina en esa dirección
    if (J.tDash === G.t && k >= 0.3 && J.inst[0] === 'katana') { const ux = J.ddx, uy = J.ddy; J.dash = 0; A.carga = null; iaidoMA(J, ux, uy, k); return; }
    if (suelta) { A.carga = null; if (G.fin || J.inst[0] !== 'katana') { J.cd = 0.1; return; } if (ed < KAT.toque + 0.06) tajoKatMA(J); else iaidoMA(J, J.fx, J.fy, k); return; }
    if (k >= 1 && ed > KAT.lleno + 0.6) { A.carga = null; iaidoMA(J, J.fx, J.fy, 1); }      // con el táctil el dedo no suelta: al rato se suelta sola
  }
  const T = A.tajo; if (T) pasoTajoMA(T, dt, J);
  const D = A.iaido; if (D) pasoIaidoMA(D, dt, J);
});
// Los tres tajos del combo. Cada uno barre un arco y pega a lo que el filo cruza en ese paso.
function tajoKatMA(J) {
  const A = mMA(), n = G.t - A.combo.t < 0.6 && A.combo.w === 'katana' ? (A.combo.n + 1) % 3 : 0; A.combo = { n, t: G.t, w: 'katana' };
  const an = Math.atan2(J.fy, J.fx), ab = n === 2 ? 2 : 1.25, sg = n === 1 ? -1 : 1, R = n === 2 ? KAT.R + 0.4 : KAT.R;
  A.tajo = { t0: G.t, dur: n === 2 ? 0.13 : 0.09, a0: an - ab * sg, a1: an + ab * sg, R, n, x: J.x, y: J.y, hechos: new Set(), d: n === 2 ? 50 : 32 };
  J.cd = n === 2 ? 0.42 : INSTRUMENTOS.katana.cad; J.tTiro = G.t; J.kTiro = 1; J.retro = 1; J.patada = -2.5; J.vx += J.fx * (n === 2 ? 9 : 5); J.vy += J.fy * (n === 2 ? 9 : 5);
  SONMA.tajo(J.x, J.y, n); tiembla(0.6 + n * 0.4);
}
function pasoTajoMA(T, dt, J) {
  const A = mMA(), ed = G.t - T.t0, u0 = clamp((ed - dt) / T.dur, 0, 1), u1 = clamp(ed / T.dur, 0, 1); T.x = J.x; T.y = J.y;
  if (u1 > u0) for (const m of G.mon) { if (!vivoMA(m) || T.hechos.has(m.id)) continue; const dx = m.x - J.x, dy = m.y - J.y, d = Math.hypot(dx, dy), r = RMA(m); if (d > T.R + r || d < 0.2) continue;
    const s = angMA(Math.atan2(dy, dx) - T.a0) / (T.a1 - T.a0); if (s < u0 - 0.15 || s > u1 + 0.05) continue; T.hechos.add(m.id);
    if (pegaMA(m, 0, T.d, J.x, J.y)) { G.parada = Math.max(G.parada, T.n === 2 ? 0.07 : 0.045); tiembla(T.n === 2 ? 3 : 1.8); SONMA.corte(m.x, m.y); empujaMA(m, dx / (d || 1), dy / (d || 1), T.n === 2 ? 12 : 6);
      A.fx.push({ k: 'kcorte', x: m.x, y: m.y, an: Math.atan2(T.a1 - T.a0 > 0 ? dx : -dx, T.a1 - T.a0 > 0 ? -dy : dy), col: T.n === 2 ? COL_KAT3 : COL_KAT, tam: T.n === 2 ? 1.3 : 1, t0: G.t, dur: 0.3 }); golpeKatMA(m.x, m.y, T.n === 2 ? COL_KAT3 : COL_KAT, T.n === 2 ? 1.2 : 0.8, Math.atan2(dy, dx)); }      /* corte y golpe con sólidos */ }
  if (ed > T.dur + 0.18) A.tajo = null;
}
// La carrera. Se mueve con la esquiva del juego (J.dash), así hereda la estela y la invulnerabilidad. Los cortes se cobran todos juntos al final.
function iaidoMA(J, ux, uy, k) {
  const A = mMA(), L0 = 3.6 + 4.4 * k, Lp = paredMA(J.x, J.y, ux, uy), L = Math.min(L0, Lp), v = 42, dur = L / v;
  A.iaido = { t0: G.t, x0: J.x, y0: J.y, ux, uy, L, s: 0, dur, k, ids: [], col: KAT.color(k), fin: false, tFin: 0 };
  J.dash = dur + 0.02; J.ddx = ux; J.ddy = uy; J.inv = Math.max(J.inv, dur + 0.25); J.cd = 0.55; J.tTiro = G.t; J.kTiro = 1; J.retro = 1; J.patada = -5; J.fx = ux; J.fy = uy;
  G.parada = Math.max(G.parada, 0.04); tiembla(2 + 3 * k); SONMA.iaido(J.x, J.y); G.destello = Math.max(G.destello, 0.05 + 0.05 * k);      /* antes 0,15 a 0,35, blanqueaba la pantalla entera */
}
function pasoIaidoMA(D, dt, J) {
  const A = mMA(), ed = G.t - D.t0;
  if (!D.fin) { const s1 = Math.min(D.L, 42 * ed); let bloq = false;
    for (const o of G.objetos) { if (o.fuera) continue; const dx = o.x - D.x0, dy = o.y - D.y0, sl = dx * D.ux + dy * D.uy; if (sl > D.s - 0.2 && sl < s1 + 1.25 && Math.abs(dx * D.uy - dy * D.ux) < 1.2) { D.L = Math.max(D.s, sl - 1.3); bloq = true; o.golpe = G.t; } }
    const s0 = D.s; D.s = Math.min(D.L, s1); const p = dentroMA(D.x0 + D.ux * D.s, D.y0 + D.uy * D.s); J.x = p[0]; J.y = p[1]; J.vx = D.ux * 23; J.vy = D.uy * 23;
    for (const m of G.mon) { if (!vivoMA(m) || D.ids.includes(m.id)) continue; const dx = m.x - D.x0, dy = m.y - D.y0, sl = dx * D.ux + dy * D.uy; if (sl < s0 - 1.5 || sl > D.s + 1.2) continue; if (Math.abs(dx * D.uy - dy * D.ux) < RMA(m) + 1.25) { D.ids.push(m.id); m.atur = Math.max(m.atur || 0, 0.35); } }
    if (D.s >= D.L - 1e-3) { D.fin = true; D.tFin = G.t; J.dash = 0; J.vx = D.ux * 4; J.vy = D.uy * 4; if (bloq) { SONMA.rebota(J.x, J.y); tiembla(3); }
      luegoMA(0.11, () => cobraIaidoMA(D)); } }
  if (D.fin && G.t - D.tFin > 0.9) A.iaido = null;
}
function cobraIaidoMA(D) {
  const A = mMA(), d = 60 + 110 * D.k; let n = 0;
  for (const id of D.ids) { const m = G.mon.find(q => q.id === id); if (!m || m.muerto) continue; n++;
    if (pegaMA(m, 0, d, m.x - D.ux, m.y - D.uy)) empujaMA(m, -D.uy * (n % 2 ? 1 : -1), D.ux * (n % 2 ? 1 : -1), 9);
    if (!D.nV) D.nV = D.ids.filter(q => { const o = G.mon.find(w => w.id === q); return o && !o.muerto; }).length;      /* con varios cortes a la vez cada destello pesa menos, para que la suma no queme en blanco */
    A.fx.push({ k: 'kcorte', x: m.x, y: m.y, an: Math.atan2(-D.uy, D.ux) + (n % 2 ? 0.5 : -0.5), col: D.col, tam: 1.5, t0: G.t + (n - 1) * 0.035, dur: 0.45, at: 1 / Math.sqrt(D.nV) }); golpeKatMA(m.x, m.y, D.col, n === 1 ? 1.2 : 1, Math.atan2(D.uy, D.ux), 1 / Math.sqrt(D.nV)); }      
  D.tCobro = G.t; D.nCortes = n;
  if (n) { G.parada = Math.max(G.parada, 0.06 + 0.02 * Math.min(n, 3)); tiembla(4 + Math.min(n, 4)); G.destello = Math.max(G.destello, 0.04); SONMA.corte(D.x0 + D.ux * D.L * 0.5, D.y0 + D.uy * D.L * 0.5); }
}
// la katana con cuerpo ----------
// Antes la hoja era un chorro de luz que salía de la boca del emisor, se quemaba en blanco y medía más que el golpe. Ahora es una katana de verdad
// hecha de plasma, con su curva, su filo, su guarda y su mango, pintada con sólidos que no se queman en blanco y que se pintan
// delante o detrás de quien juega y de los monstruos según su sitio en el suelo. La punta llega justo a KAT.R, que es lo que pega.
const KCOL = { borde: [0.07, 0.04, 0.12], mango: [0.14, 0.1, 0.2], cinta: [0.46, 0.34, 0.6], guarda: [0.26, 0.24, 0.33], cobre: [0.82, 0.5, 0.26], lomo: [0.12, 0.05, 0.26] };
const COL_KAT3 = [0.88, 0.55, 1];      // el tercer tajo del combo, algo más claro y más gordo
const ca4K = (c, a) => [c[0], c[1], c[2], a];
const solK = () => typeof PIN !== 'undefined' && !!PIN.tira;
const ordK = (x, y) => pies(x, y, 0)[1];      // el orden de un sólido es la y de su sitio en el suelo, como la de los personajes
const g8K = (fx, fy) => ((Math.round(Math.atan2(fx, -fy) * 180 / Math.PI / 45) * 45) % 360 + 360) % 360;
// La hoja de B (la guarda, en la mano) a T (la punta), en píxeles internos. o: col, w (medio ancho en la base), orden, brillo (el filo, 0 a 1), lado, al, mango
function hojaKat(B, T, o) {
  if (!solK()) return; const col = o.col, al = o.al === undefined ? 1 : o.al, w = o.w || 2.6, N = 12, br = clamp(o.brillo || 0, 0, 1.2);
  const dx = T[0] - B[0], dy = T[1] - B[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; let nx = -uy, ny = ux;
  if (!(Math.abs(ny) > 0.25 ? ny < 0 : nx * (o.lado || -1) > 0)) { nx = -nx; ny = -ny; }      // n apunta al lomo, hacia arriba en la pantalla. El filo va abajo
  const sori = 0.13 * L, Sp = [], Md = [], Ed = [], Ei = [], So = [], Eo = [];
  for (let i = 0; i <= N; i++) { const s = i / N, cv = sori * s * s, cx = B[0] + ux * L * s + nx * cv, cy = B[1] + uy * L * s + ny * cv, W = w * (1 - 0.3 * s);
    const a = W * 0.8 * (s < 0.86 ? 1 : Math.max(0, (1 - s) / 0.14)), b = W * (s < 0.72 ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow((s - 0.72) / 0.28, 2)))), ex = i === N ? 1.4 : 0;      // la punta (kissaki): el filo sube en curva hasta el lomo
    Sp.push([cx + nx * a, cy + ny * a]); Md.push([cx + nx * a * 0.1, cy + ny * a * 0.1]); Ed.push([cx - nx * b, cy - ny * b]); Ei.push([cx - nx * Math.max(0, b - 1.3), cy - ny * Math.max(0, b - 1.3)]);
    So.push([cx + nx * (a + 1) + ux * ex, cy + ny * (a + 1) + uy * ex]); Eo.push([cx - nx * (b + 1) + ux * ex, cy - ny * (b + 1) + uy * ex]); }
  const n1 = N + 1, rep = (c, a) => Array.from({ length: n1 }, () => ca4K(c, a)), cE = mezcla(col, BLANCO, 0.38), cL = mezcla(col, KCOL.lomo, 0.55);
  // el mango: cinta cruzada, rombos claros sobre oscuro, y el pomo
  if (o.mango !== false) { const hl = 10, hw = 2.1, pM = (d, e) => [B[0] - ux * d + nx * e, B[1] - uy * d + ny * e];
    PIN.tira([pM(1, hw + 1), pM(hl + 1.2, hw + 1)], [pM(1, -hw - 1), pM(hl + 1.2, -hw - 1)], [ca4K(KCOL.borde, 0.92 * al), ca4K(KCOL.borde, 0.92 * al)], [ca4K(KCOL.borde, 0.92 * al), ca4K(KCOL.borde, 0.92 * al)], o.orden, 0);
    for (let j = 0; j < 4; j++) { const d0 = 1.2 + j * (hl - 1.2) / 4, d1 = d0 + (hl - 1.2) / 4, c = j % 2 ? KCOL.mango : KCOL.cinta;
      PIN.tira([pM(d0, hw), pM(d1, hw)], [pM(d0, -hw), pM(d1, -hw)], [ca4K(c, al), ca4K(c, al)], [ca4K(mezcla(c, KCOL.borde, 0.4), al), ca4K(mezcla(c, KCOL.borde, 0.4), al)], o.orden, 0); }
    const pm = pM(hl + 0.6, 0), P = [pm], C = [ca4K(KCOL.cobre, al)]; for (let i = 0; i <= 8; i++) { const a = i / 8 * 6.2832; P.push([pm[0] + Math.cos(a) * 1.7, pm[1] + Math.sin(a) * 1.7]); C.push(ca4K(mezcla(KCOL.cobre, KCOL.borde, 0.5), al)); } PIN.abanico(P, C, o.orden, 0); }
  // la hoja: contorno oscuro de pixel art, lomo oscuro, cuerpo del color del plasma y filo caliente, del color de la hoja y nunca blanco
  PIN.tira(So, Eo, rep(KCOL.borde, 0.88 * al), rep(KCOL.borde, 0.88 * al), o.orden, 0);
  PIN.tira(Sp, Md, rep(cL, al), rep(mezcla(col, KCOL.lomo, 0.25), al), o.orden, 0);
  PIN.tira(Md, Ed, rep(col, al), rep(cE, al), o.orden, 0);
  if (br > 0.02) PIN.tira(Ed, Ei, rep(mezcla(col, BLANCO, 0.3), Math.min(1, 0.85 * br) * al), rep(col, 0), o.orden, 1);      // el filo que brilla, más con más corriente
  // la guarda (tsuba): un disco de canto, de hierro oscuro con el aro de cobre
  { const P0 = [B], P1 = [B], P2 = [B], C0 = [ca4K(KCOL.borde, 0.95 * al)], C1 = [ca4K(KCOL.cobre, al)], C2 = [ca4K(KCOL.guarda, al)];
    for (let i = 0; i <= 14; i++) { const a = i / 14 * 6.2832, c = Math.cos(a), s = Math.sin(a), q = (rn, ru) => [B[0] + nx * c * rn + ux * s * ru, B[1] + ny * c * rn + uy * s * ru];
      P0.push(q(5.2 + 1, 1.9 + 1)); C0.push(ca4K(KCOL.borde, 0.95 * al)); P1.push(q(5.2, 1.9)); C1.push(ca4K(mezcla(KCOL.cobre, KCOL.borde, 0.35 * (1 - c)), al)); P2.push(q(3.2, 1.1)); C2.push(ca4K(KCOL.guarda, al)); }
    PIN.abanico(P0, C0, o.orden, 0); PIN.abanico(P1, C1, o.orden, 0); PIN.abanico(P2, C2, o.orden, 0); }
  // luz del plasma en el suelo y en quien está cerca. Va debajo de los personajes, así que no tapa
  const m = [(B[0] + T[0]) / 2, (B[1] + T[1]) / 2]; PIN.mancha(m[0], m[1], L * 0.6, 7 + 4 * br, col, (0.12 + 0.25 * br) * al, 1.6);
  foco(m[0] + CX, m[1] + CY, 14 + L * 0.4, col, (0.35 + 0.9 * br) * al, (0.15 + 0.35 * br) * al, T[0] + CX, T[1] + CY);
}
// Un aro de campo alrededor de la hoja, de canto: elipse con su eje mayor a lo ancho de la hoja
function aroKat(c, ux, uy, rr, col, al, orden) {
  if (!solK() || al <= 0.02) return; const nx = -uy, ny = ux, A = [], B = [], CA = [], CB = [], g = Math.min(2.2, rr * 0.45);
  for (let i = 0; i <= 18; i++) { const a = i / 18 * 6.2832, cs = Math.cos(a), sn = Math.sin(a), f = 0.55 + 0.45 * Math.max(0, -sn);      // la mitad de delante más clara
    A.push([c[0] + nx * cs * rr + ux * sn * rr * 0.38, c[1] + ny * cs * rr + uy * sn * rr * 0.38]); B.push([c[0] + nx * cs * (rr - g) + ux * sn * (rr - g) * 0.38, c[1] + ny * cs * (rr - g) + uy * sn * (rr - g) * 0.38]); CA.push(ca4K(col, al * f)); CB.push(ca4K(col, al * f * 0.5)); }
  PIN.tira(A, B, CA, CB, orden, 1);
}
// La media luna rellena de un tajo, en el plano a la altura z, de a0 a a1 (ángulos del mundo). u es el avance (0 a 1), k la fuerza, cola el trozo que se ve detrás del filo.
// Cuerpo macizo de dentro (transparente) a fuera (color pleno), contorno oscuro por fuera y el canto caliente del color de la hoja. Cada tramo lleva su orden.
function tajoKat(cx, cy, z, r0, r1, a0, a1, u, col, k, cola) {
  if (!solK() || k <= 0) return; const cab = clamp(u, 0, 1), c0 = Math.max(0, cab - (cola || 0.8)), N = 24; if (cab - c0 < 0.02) return;
  const In = [], Mi = [], Ou = [], Ol = [], Oi = [], Ci = [], Cm = [], Co = [], Cl = [], Cl0 = [], Ch = [], Ch0 = [], ords = [], ctr = PMA(cx, cy, z), cE = mezcla(col, BLANCO, 0.3);
  for (let i = 0; i <= N; i++) { const w = i / N, s = c0 + (cab - c0) * w, a = a0 + (a1 - a0) * s, gr = Math.pow(Math.sin(Math.PI * clamp(s, 0.02, 0.98)), 0.8) * (0.25 + 0.75 * Math.pow(w, 0.5)), ri = r1 - (r1 - r0) * gr, rm = r1 - (r1 - r0) * gr * 0.5;
    const P = (r) => PMA(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z), o = P(r1), dx = o[0] - ctr[0], dy = o[1] - ctr[1], l = Math.hypot(dx, dy) || 1, fa = k * (0.15 + 0.85 * Math.pow(w, 0.8));
    In.push(P(ri)); Mi.push(P(rm)); Ou.push(o); Ol.push([o[0] + dx / l * 1.3, o[1] + dy / l * 1.3]); Oi.push([o[0] - dx / l * 1.6, o[1] - dy / l * 1.6]);
    Ci.push(ca4K(col, 0.3 * fa)); Cm.push(ca4K(col, 0.8 * fa)); Co.push(ca4K(cE, 0.95 * fa)); Cl.push(ca4K(KCOL.borde, 0.6 * fa)); Cl0.push(ca4K(KCOL.borde, 0)); Ch.push(ca4K(cE, 0.55 * fa)); Ch0.push(ca4K(cE, 0));
    ords.push(ordK(cx + Math.cos(a) * r1 * 0.8, cy + Math.sin(a) * r1 * 0.8)); }
  const ord = (i) => (ords[i - 1] + ords[i]) / 2;
  PIN.tira(In, Mi, Ci, Cm, ord, 0); PIN.tira(Mi, Ou, Cm, Co, ord, 0); PIN.tira(Ou, Ol, Cl, Cl0, ord, 0); PIN.tira(Ou, Oi, Ch, Ch0, ord, 1);
  const am = a0 + (a1 - a0) * (c0 + cab) / 2, g = PMA(cx + Math.cos(am) * r1 * 0.7, cy + Math.sin(am) * r1 * 0.7, 0); PIN.mancha(g[0], g[1], r1 * M.PXM * 0.7, r1 * M.PXM * 0.3, col, 0.22 * k, 1.5);      // la luz del tajo en el suelo
  foco(g[0] + CX, g[1] + CY, r1 * M.PXM * 0.9, col, 1.1 * k, 0.45 * k);
}
// El golpe de la katana en un monstruo. La parada, el temblor, la grieta y los restos son los de impactoMA (fxGolpe), pero se pinta con sólidos de color.
function golpeKatMA(x, y, col, tam, ang, at) {
  mMA().fx.push({ k: 'kimp', x, y, col, tam: tam || 1, t0: G.t, dur: 0.2, ang: ang === undefined ? azarV() * 6.283 : ang, at: at || 1, sem: azarV() * 99 });
  if (typeof fxGolpe === 'function') fxGolpe(x, y, { col, z: 1, f: Math.min(3, 1.4 * (tam || 1)), r: 0.5 + 0.4 * (tam || 1), grieta: (tam || 1) >= 1.2, ang, tiembla: 0, para: (tam || 1) >= 1.2 ? 0.06 : 0, at: at || 1, sinDibujo: true, c0: mezcla(col, BLANCO, 0.25) });
}
// Los dos fx de la katana: el corte sobre el monstruo (una raja que se dibuja de punta a punta y se abre en dos labios con luz dentro) y el golpe (púas de color)
function pintaFxKat(f, u, k) {
  if (!solK()) return; const at = f.at || 1;
  if (f.k === 'kcorte') { const p = PMA(f.x, f.y, 1), ord = ordK(f.x, f.y) + 3; let ux = Math.cos(f.an), uy = Math.sin(f.an) * 0.8; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; const nx = -uy, ny = ux;
    const L = 17 * f.tam, g = clamp(u / 0.16, 0, 1), ab = u < 0.16 ? 0 : 2.4 * f.tam * saleMA(clamp((u - 0.16) / 0.35, 0, 1)), kk = u < 0.55 ? 1 : clamp(1 - (u - 0.55) / 0.45, 0, 1), hw = 1.8 * f.tam * (ab > 0 ? 0.62 : 1), N = 10, cO = mezcla(f.col, KCOL.borde, 0.35), cC = mezcla(f.col, BLANCO, 0.3);
    const lab = (sg) => { const T = [], C = [], Bo = [], CT = [], CC = [], CB = []; for (let i = 0; i <= N; i++) { const tt = -1 + 2 * g * i / N, h = hw * (1 - tt * tt) + 0.4, cx = p[0] + ux * L * tt + nx * ab * sg, cy = p[1] + uy * L * tt + ny * ab * sg;
      T.push([cx + nx * h, cy + ny * h]); C.push([cx, cy]); Bo.push([cx - nx * h, cy - ny * h]); CT.push(ca4K(cO, 0.95 * kk)); CC.push(ca4K(cC, 0.95 * kk)); CB.push(ca4K(cO, 0.95 * kk)); }
      PIN.tira(T, C, CT, CC, ord, 0); PIN.tira(C, Bo, CC, CB, ord, 0); return { T, Bo }; };
    if (ab > 0) { const a = lab(1), b = lab(-1), CA = a.Bo.map(() => ca4K(cC, 0.6 * kk * at)), CB = b.T.map(() => ca4K(f.col, 0.3 * kk * at)); PIN.tira(a.Bo, b.T, CA, CB, ord, 1); } else lab(0);      // la luz entre los labios, del color de la hoja
    if (PIN.sombraR) PIN.sombraR(p[0], p[1] + 15, ux, uy * 0.5, L * 1.05, 6 * f.tam, 0.3 * kk, 0.3, 0.8);
    PIN.mancha(p[0], p[1], 20 * f.tam, 14 * f.tam, f.col, 0.3 * kk * at, 1.5); foco(p[0] + CX, p[1] + CY, 30, f.col, 1.2 * kk * at, 0.45 * kk); }
  else if (f.k === 'kimp') { const p = PMA(f.x, f.y, 1), ord = ordK(f.x, f.y) + 2.5, T = f.tam, e = saleMA(u), d = Math.atan2(-Math.sin(f.ang) * M.SE, Math.cos(f.ang)), cP = mezcla(f.col, BLANCO, 0.25), it = PIN.solido(ord, 1);
    for (let i = 0; i < 6; i++) { const a = d + (h1(i, f.sem) - 0.5) * 2.2 + (i === 5 ? Math.PI : 0), r0 = 3 * T + 9 * T * e, r1 = r0 + (7 + 9 * h1(i, f.sem + 1)) * T * k, wb = 2.1 * T * k + 0.4, c = Math.cos(a), s = Math.sin(a) * 0.85;
      PIN.tri(it, p[0] + c * r0 - s * wb, p[1] + s * r0 + c * wb, cP, 0.9 * k * at, p[0] + c * r0 + s * wb, p[1] + s * r0 - c * wb, cP, 0.9 * k * at, p[0] + c * r1, p[1] + s * r1, f.col, 0); }      // púas que salen hacia donde va el golpe
    if (u < 0.35) { const c = 1 - u / 0.35, P = [p], C = [ca4K(cP, 0.55 * c * at)]; for (let i = 0; i <= 10; i++) { const a = i / 10 * 6.2832; P.push([p[0] + Math.cos(a) * 5 * T * c, p[1] + Math.sin(a) * 4 * T * c]); C.push(ca4K(f.col, 0)); } PIN.abanico(P, C, ord, 1); }
    PIN.anilloVivo(p[0], p[1], 3 + 15 * T * e, 1 + 1.2 * k, f.col, 0.35 * k * at); foco(p[0] + CX, p[1] + CY, 26 * T, f.col, 1.3 * k * at, 0.5 * k); }
}
// El pasillo de la carrera en el suelo, del ancho que corta de verdad (1,25 m a cada lado del camino). Se rellena con la carga
function carrilKat(J, ux, uy, Lc, k, col) {
  if (!solK()) return; const w = 1.25, nx = -uy, ny = ux, s0 = 0.6, N = 10, A = [], B = [], CA = [], CB = [], Ai = [], Bi = [], CE = [], CE0 = [], f = k > 0.98 && Math.floor(G.t * 10) % 2 ? 0.8 : 1;
  for (let i = 0; i <= N; i++) { const s = s0 + (Lc - s0) * i / N, fe = (s - s0) <= (Lc - s0) * k + 1e-3 ? 1 : 0.3, a = PMA(J.x + ux * s + nx * w, J.y + uy * s + ny * w, 0), b = PMA(J.x + ux * s - nx * w, J.y + uy * s - ny * w, 0), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    A.push(a); B.push(b); CA.push(ca4K(col, (0.08 + 0.2 * k) * fe * f)); CB.push(ca4K(col, (0.08 + 0.2 * k) * fe * f)); Ai.push([a[0] + dx / l * 1.5, a[1] + dy / l * 1.5]); Bi.push([b[0] - dx / l * 1.5, b[1] - dy / l * 1.5]); CE.push(ca4K(col, (0.45 + 0.4 * k) * f)); CE0.push(ca4K(col, 0.1)); }
  PIN.tira(A, B, CA, CB, -1e9, 1); PIN.tira(A, Ai, CE, CE0, -1e9, 1); PIN.tira(B, Bi, CE, CE0, -1e9, 1);
  const g0 = PMA(J.x + ux * s0, J.y + uy * s0, 0), g1 = PMA(J.x + ux * Lc, J.y + uy * Lc, 0), dx = g1[0] - g0[0], dy = g1[1] - g0[1], l = Math.hypot(dx, dy) || 1;
  if (PIN.sombraR) PIN.sombraR((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, dx / l, dy / l, l / 2 + 4, Math.abs(A[0][1] - B[0][1]) / 2 + Math.abs(A[0][0] - B[0][0]) / 2 + 3, 0.22 + 0.15 * k, 0.15, 0.6);
  PIN.mancha(g1[0], g1[1], 14, 10, col, (0.2 + 0.4 * k) * f, 1.5);
}
PINTAMA.push(function pintaKatana(J, t, dtR, A, bocaS) {
  const act = J.inst[J.fuerza] === 'katana' && !G.fin, c = A.carga && A.carga.k === 'katana' ? A.carga : null, ed = c ? t - c.t0 : 0, k = c ? cargaKatMA(ed) : 0, enGuardia = c && ed > KAT.toque;
  if (!enGuardia && A.rot && A.rot.kat && G.t - A.rot.kat.t0 < 0.7) A.rot.kat.t0 = G.t - 0.69;      /* el rótulo pinched se va al soltar, no se queda flotando donde empezó la carrera */
  const ux = J.fx, uy = J.fy, B = bocaS, g8 = g8K(ux, uy), atras = g8 >= 135 && g8 <= 225, ordJ = A.pj ? A.pj[1] : ordK(J.x, J.y), lado = g8 > 180 || g8 === 0 ? -1 : 1;
  // la katana en la mano. La guarda en la mano (la boca del emisor en el sprite que se ve, BOCA8) y la punta justo a KAT.R, a la altura de la mano.
  // Con la carga la hoja adelgaza y el filo se calienta (magenta, violeta, azul eléctrico) y la aprietan los aros del campo. No se alarga, porque el tajo no llega más lejos
  if (act && !(A.iaido && !A.iaido.fin)) {
    const col = KAT.color(k), ep = t - (A.tajo ? A.tajo.t0 : -9), oculta = ep < 0.16;      // durante el tajo la hoja está en el arco, no aquí
    if (!oculta) { const ord = ordJ + (atras ? -0.5 : 0.5), sw = c ? 0 : Math.sin(t * 2.6) * 0.06, vib = c ? (0.3 + 0.9 * k) * Math.sin(t * 47) : 0;
      const an = Math.atan2(uy, ux) + sw, T0 = PMA(J.x + Math.cos(an) * KAT.R, J.y + Math.sin(an) * KAT.R, 1.05), T = [T0[0] + vib, T0[1] - vib * 0.5];
      const pul = k >= 1 ? 0.15 * Math.sin(t * 18) : 0; hojaKat(B, T, { col, w: 2.7 - 1.1 * k, orden: ord, brillo: 0.3 + 0.7 * k + pul, lado });
      if (enGuardia) { const dx = T[0] - B[0], dy = T[1] - B[1], L = Math.hypot(dx, dy) || 1, vx = dx / L, vy = dy / L;
        // el campo que la aprieta: aros que se cierran sobre la hoja mientras sube la corriente
        for (let i = 0; i < 4; i++) { const s = 0.2 + i * 0.22, ph = ((t * (1.2 + 2.6 * k) + i * 0.25) % 1), rr = (13 - 8 * ph) * (1 - 0.25 * k), al = (0.75 + 0.25 * k) * Math.sin(ph * Math.PI);
          aroKat([B[0] + dx * s, B[1] + dy * s], vx, vy, rr, mezcla(mezcla(QB, col, 0.45), BLANCO, 0.15), al, ord + 0.1); }
        // la energía que se junta: un aro en el suelo que se cierra y chispas de color que caen hacia la hoja
        const g = PMA(J.x, J.y, 0), Rg = 52 - 26 * k; PIN.anillo(g[0], g[1], Rg, 1.5 + 1.5 * k, col, 0.35 + 0.45 * k); PIN.disco(g[0], g[1], Rg, col, 0.05 + 0.1 * k);      /* aro liso, sin dientes */
        if (SUENA && azarV() < dtR * (30 + 90 * k)) { const s = azarV(), a = azarV() * 6.283, cx = B[0] + dx * s, cy = B[1] + dy * s, r = 22 + 22 * azarV(); G.part.push({ x: cx + CX + Math.cos(a) * r, y: cy + CY + Math.sin(a) * r, vx: -Math.cos(a) * r * 5, vy: -Math.sin(a) * r * 5, g: 0, v: 0.2, t: 0, c0: mezcla(col, BLANCO, 0.3), c1: col, tam: 2 }); }
        // la carrera que viene, en el suelo, del ancho y el largo que corta
        carrilKat(J, ux, uy, Math.min(3.6 + 4.4 * k, paredMA(J.x, J.y, ux, uy)), k, col);
        if (k >= 1) { const fl = (t * 2.5) % 1; PIN.anillo(B[0], B[1], 5 + 18 * fl, 1.6 * (1 - fl) + 0.5, mezcla(col, BLANCO, 0.25), 0.8 * (1 - fl)); rotuloMA('kat', J.x, J.y + 3.3, 'pinched', col); } } } }
  // el tajo del combo: media luna rellena y la katana en el filo
  const T = A.tajo; if (T) { const ed = t - T.t0, u = ed / T.dur, kk = ed < T.dur ? 1 : clamp(1 - (ed - T.dur) / 0.18, 0, 1), z = 0.9, colT = T.n === 2 ? COL_KAT3 : COL_KAT;
    tajoKat(J.x, J.y, z, T.R * (T.n === 2 ? 0.42 : 0.52), T.R, T.a0, T.a1, saleMA(u), colT, kk, T.n === 2 ? 1 : 0.85);
    if (ed < 0.16) { const a = T.a0 + (T.a1 - T.a0) * saleMA(Math.min(1, u)), ca = Math.cos(a), sa = Math.sin(a);
      hojaKat(B, PMA(J.x + ca * T.R, J.y + sa * T.R, z), { col: mezcla(colT, BLANCO, 0.2), w: 2.5, orden: ordK(J.x + ca * T.R * 0.6, J.y + sa * T.R * 0.6), brillo: 0.85, lado: Math.cos(a) < 0 ? -1 : 1 }); }
    if (u < 1 && SUENA && azarV() < dtR * 120) { const a = T.a0 + (T.a1 - T.a0) * saleMA(u), p = pies(J.x + Math.cos(a) * T.R, J.y + Math.sin(a) * T.R, z), tg = a + 1.57 * Math.sign(T.a1 - T.a0); chispas(p[0], p[1], 2, mezcla(colT, BLANCO, 0.3), colT, 60, 200, Math.atan2(-Math.sin(tg) * 0.8, Math.cos(tg)), 0.5, 300, 0.3, 2); } }
  // la carrera: la hoja barre una media luna delante mientras avanzas y el corte se queda abierto en el aire, dos labios con luz dentro.
  // Luego el corte se estrangula en cuentas, la inestabilidad de salchicha, y se apaga
  const D = A.iaido; if (D) { const sNow = D.fin ? D.L : D.s, col = D.col, tf = D.fin ? t - D.tFin : 0, an = Math.atan2(D.uy, D.ux), pt = (s, z) => PMA(D.x0 + D.ux * s, D.y0 + D.uy * s, z);
    if (!D.fin) { const f = clamp(D.s / Math.max(0.1, D.L), 0, 1), uu = 0.25 + 0.75 * f, a = an + 1.75 - 3.5 * uu, ca = Math.cos(a), sa = Math.sin(a);
      tajoKat(J.x, J.y, 0.9, 0.45, 1.9, an + 1.75, an - 1.75, uu, col, 1, 0.9);      // 1,9 m a cada lado, lo que corta la carrera (1,25 m más el cuerpo del monstruo)
      hojaKat(PMA(J.x + ca * 0.6, J.y + sa * 0.6, 1.05), PMA(J.x + ca * 1.9, J.y + sa * 1.9, 0.9), { col, w: 2.4, orden: ordK(J.x + ca * 1.2, J.y + sa * 1.2), brillo: 1, lado: ca < 0 ? -1 : 1 });
      const b = pt(sNow, 0.9); foco(b[0] + CX, b[1] + CY, 44, col, 1.5, 0.7);
      if (SUENA) chispas(b[0] + CX, b[1] + CY, 2, mezcla(col, BLANCO, 0.3), col, 80, 240, Math.atan2(D.uy * M.SE, -D.ux), 0.6, 300, 0.3, 2); }
    // el corte en el aire: dos labios rellenos que se separan, con la luz del plasma entre ellos
    const ab = D.fin ? (tf < 0.1 ? saleMA(tf / 0.1) : tf < 0.4 ? 1 : clamp(1 - (tf - 0.4) / 0.45, 0, 1)) : 0.35, tb = D.fin ? clamp((tf - 0.3) / 0.4, 0, 1) : 0, n = 22;
    if (ab > 0 && solK() && sNow > 0.2) { const a0 = pt(0, 0.9), a1 = pt(sNow, 0.9), dx = a1[0] - a0[0], dy = a1[1] - a0[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, cO = mezcla(col, KCOL.borde, 0.3), cC = mezcla(col, BLANCO, 0.28);
      const ord = (i) => ordK(D.x0 + D.ux * sNow * (i - 0.5) / n, D.y0 + D.uy * sNow * (i - 0.5) / n) + 4, bead = (s) => 1 - tb * 0.88 * (0.5 + 0.5 * Math.cos(s * 6 * 6.283));
      const Li = { 1: [[], [], [], []], '-1': [[], [], [], []] }, Cc = [], Co = [], Cg = [], Cg2 = [];
      for (let i = 0; i <= n; i++) { const s = i / n, sb = Math.sin(Math.PI * s), sag = sb * 8 * ab * bead(s) + 0.5, lt = (1.2 + 1.3 * ab) * (0.35 + 0.65 * sb), bx = a0[0] + dx * s, by = a0[1] + dy * s;
        for (const sg of [1, -1]) { const q = Li[sg]; q[0].push([bx + nx * (sag + lt) * sg, by + ny * (sag + lt) * sg]); q[1].push([bx + nx * sag * sg, by + ny * sag * sg]); }
        Co.push(ca4K(cO, 0.9 * ab)); Cc.push(ca4K(cC, 0.95 * ab)); Cg.push(ca4K(cC, 0.6 * ab * bead(s))); Cg2.push(ca4K(col, 0.35 * ab * bead(s))); }
      PIN.tira(Li[1][1], Li[-1][1], Cg, Cg2, ord, 1);      // la luz entre los labios
      for (const sg of [1, -1]) PIN.tira(Li[sg][0], Li[sg][1], Co, Cc, ord, 0);      // los labios, con cuerpo
      if (tb > 0) for (let i = 0; i < 6; i++) { const s = (i + 0.5) / 6, q = [a0[0] + dx * s, a0[1] + dy * s], r = (2.5 + 3.5 * tb) * ab, P = [q], C = [ca4K(mezcla(col, BLANCO, 0.4), 0.9 * ab)];      // las cuentas de la salchicha
        for (let j = 0; j <= 10; j++) { const a = j / 10 * 6.2832; P.push([q[0] + Math.cos(a) * r * 1.3, q[1] + Math.sin(a) * r]); C.push(ca4K(col, 0.15 * ab)); } PIN.abanico(P, C, ord(Math.round(s * n)) + 0.1, 1); }
      foco((a0[0] + a1[0]) / 2 + CX, (a0[1] + a1[1]) / 2 + CY, 36, col, 1.2 * ab, 0.5 * ab, a1[0] + CX, a1[1] + CY); }
    // la raya quemada en el cristal: oscura, con un poco de color
    const kq = D.fin ? clamp(1 - tf / 0.9, 0, 1) : 1, g0 = pt(0, 0), g1 = pt(sNow, 0), gx = g1[0] - g0[0], gy = g1[1] - g0[1], gl = Math.hypot(gx, gy) || 1;
    if (PIN.sombraR && gl > 2) PIN.sombraR((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, gx / gl, gy / gl, gl / 2, 3.5, 0.45 * kq, 0.2, 0.7); PIN.mancha((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2, gl / 2 + 4, 4, col, 0.2 * kq, 1.6);
    if (D.tCobro && t - D.tCobro < 0.6 && D.nCortes > 1) rotuloMA('ia' + D.t0, D.x0 + D.ux * D.L * 0.5, D.y0 + D.uy * D.L * 0.5 + 2.2, D.nCortes + ' cuts', col);
    if (tb > 0.1 && tb < 1) rotuloMA('ib' + D.t0, D.x0 + D.ux * D.L * 0.5, D.y0 + D.uy * D.L * 0.5 - 1.4, 'sausage instability', col); }
});

// =====================================================================
// Guanteletes de momento. El puño pega con la masa de un protón (licencia). El choque conserva el momento:
// el monstruo sale con v = 2M/(M+m) u, tú sigues con (M-m)/(M+m) u, y la energía que le pasas es 4Mm/(M+m)^2. Con masas iguales te paras en seco.
// El tercer golpe, si hay una fila de monstruos pegados, hace la cuna de Newton: el primero se queda y sale disparado el último.
const MASAMA = { chispa: 0.511, muon: 105.7, pion: 139.6, kaon: 493.7, proton: 938.3, neutron: 939.6, neutrino: 0, nucleo: 193700 };
const M_PUNO = 938.3, U_PUNO = 9;
const PMA_GL = () => { const c = typeof BIBLIA !== 'undefined' ? BIBLIA.fuerza.gluon : '#7fe39a', n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };      
function masaMA(m) { if (MASAMA[m.t] !== undefined) return MASAMA[m.t]; const T = TIPOS[m.t] || {}; if (T.jefe) return 150000; if (T.masa) return T.masa; return T.q === 3 ? 940 * (T.nucleones || 1) : T.q === 2 ? 500 : 100 * (T.r || 0.6); }
DISPARA.punos = function (J) {
  const A = mMA(), n = G.t - A.combo.t < 0.55 && A.combo.w === 'punos' ? (A.combo.n + 1) % 3 : 0, dash = G.t - (J.tDash || -9) < 0.32; A.combo = { n, t: G.t, w: 'punos' };
  const pesado = n === 2, al = 2.3 + (dash ? 0.8 : 0), an = Math.atan2(J.fy, J.fx), u = U_PUNO * (dash ? 1.7 : 1) * (pesado ? 1.25 : 1), base = (pesado ? 50 : n === 1 ? 28 : 24) * (dash ? 1.6 : 1);
  if (pesado) J.cd = 0.45; J.kTiro = 1; J.patada = pesado ? -4 : -3; const lado = n === 1 ? -1 : 1;
  // a quién: en el cono delante, el más cercano. El pesado, todos los del cono
  const enCono = G.mon.filter(m => { if (!vivoMA(m)) return false; const dx = m.x - J.x, dy = m.y - J.y, d = Math.hypot(dx, dy); if (d > al + RMA(m)) return false; let da = Math.abs(angMA(Math.atan2(dy, dx) - an)); return da < 0.75 || d < RMA(m) + 0.8; }).sort((a, b) => Math.hypot(a.x - J.x, a.y - J.y) - Math.hypot(b.x - J.x, b.y - J.y));
  const blancos = pesado ? enCono.slice(0, 4) : enCono.slice(0, 1), tgt = blancos[0], alc = tgt ? Math.max(0.8, Math.hypot(tgt.x - J.x, tgt.y - J.y) - RMA(tgt) * 0.6) : al * 0.85;
  A.puno = { t0: G.t, n, lado, an, al: alc, dash, pesado, dio: !!tgt, col: dash ? [1, 0.85, 0.4] : pesado ? [1, 0.75, 0.35] : n === 1 ? [1, 0.55, 0.3] : [0.5, 0.75, 1] };
  SONMA.silba(J.x, J.y); if (!tgt) { A.puno.aire = true; return; }      /* Sin nadie al alcance el puño golpea el aire y vuelve. Antes lanzaba las cuerdas del Látigo y el golpe se leía como el látigo. Al jefe se le pega de cerca, con su física */
  let retro = 0; const ux = Math.cos(an), uy = Math.sin(an);
  for (const m of blancos) { const dx = m.x - J.x, dy = m.y - J.y, d = Math.hypot(dx, dy) || 1, mx = dx / d, my = dy / d, mm = masaMA(m), fr = 4 * M_PUNO * mm / Math.pow(M_PUNO + mm, 2), v2 = 2 * M_PUNO / (M_PUNO + mm) * u, v1 = (M_PUNO - mm) / (M_PUNO + mm) * u;
    const ix = m.x - mx * RMA(m) * 0.8, iy = m.y - my * RMA(m) * 0.8, chain = pesado ? cunaMA(m, mx, my) : null;
    const dis12 = (pesado || dash) && mm > 3 * M_PUNO && hadronMA(m);      // el golpe fuerte contra algo pesado da en un solo quark de dentro (dispersión inelástica profunda)
    if (dis12) { danaMonstruo(m, 1, base * 1.1 * G.J.m.danG, J.x, J.y); if (!A.dicho.dis) { A.dicho.dis = true; A.pct = { x: m.x, y: m.y, t0: G.t, txt: 'Deep inelastic. You hit one quark inside', col: AMAR }; } }
    else golpeBruto(m, base * (0.35 + 0.65 * Math.pow(fr, 0.25)), J.x, J.y); if ((fr > 0.5 || dis12) && typeof corta12 === 'function') corta12(m);      // con masas parecidas se para en seco y la carga se corta
    if (chain && chain.length > 1) { const ult = chain[chain.length - 1]; for (const o of chain.slice(1)) golpeBruto(o, base * 0.6, m.x, m.y); empujaMA(ult, mx, my, v2 * 2.4); m.kx *= 0.2; m.ky *= 0.2;
      A.fx.push({ k: 'cuna', ids: chain.map(q => q.id), t0: G.t, dur: 0.5, col: A.puno.col }); SONMA.cuna(m.x, m.y); if (!A.dicho.cuna) { A.dicho.cuna = true; A.pct = { x: ult.x, y: ult.y, t0: G.t, txt: 'Newton\'s cradle. The last one flies', col: AMAR }; } flechaMA(ult.x, ult.y, mx, my, 2.4, AMAR, ''); }
    else { empujaMA(m, mx, my, v2 * (pesado ? 1.8 : 1.1)); flechaMA(m.x, m.y, mx, my, clamp(v2 / U_PUNO, 0.2, 2) * (pesado || dash ? 1.6 : 1.1), mezcla(A.puno.col, PMA_GL(), 0.55), 'p'); }      /* Cada golpe enseña el momento que pasa, largo según la masa, con su p */
    if (m === tgt) { retro = v1; A.fx.push({ k: 'pimp', x: ix, y: iy, t0: G.t + 0.05, dur: 0.13, tam: pesado ? 1.5 : dash ? 1.3 : 1, ang: an });      /* Golpe corto y seco donde llega el puño, cuando llega */
      if (typeof fxGolpe === 'function') fxGolpe(ix, iy, { col: [0.27, 1, 0.4], z: 0.95, f: pesado ? 1.6 : 1, r: pesado ? 0.55 : 0.4, grieta: false, ang: an, tiembla: 0, para: 0, at: 0.6, sinDibujo: true, c0: [0.8, 1, 0.85] }); m.atur = Math.max(m.atur || 0, pesado ? 0.4 : 0.15);
      if ((pesado || dash) && !A.dicho['pct' + m.t]) { A.dicho['pct' + m.t] = true; const pc = fr * 100; A.pct = { x: m.x, y: m.y, t0: G.t, txt: (pc >= 10 ? Math.round(pc) : pc >= 1 ? pc.toFixed(1) : pc.toFixed(2)) + '% of your energy went in', col: fr > 0.8 ? AMAR : [0.75, 0.82, 1] }; }
      if (pesado) A.fx.push({ k: 'grieta', x: m.x, y: m.y, t0: G.t, dur: 1.2, col: A.puno.col, tam: 1.2, sem: G.t }); } }
  // tú: con masas iguales te paras en seco. Contra algo más pesado sales rebotado
  if (retro < -0.5) { J.vx = ux * retro * 1.1; J.vy = uy * retro * 1.1; SONMA.rebota(J.x, J.y); flechaMA(J.x, J.y, ux, uy, clamp(-retro / U_PUNO, 0.3, 1.2) * -1.4, [1, 0.6, 0.5], 'p');      /* El momento que vuelve, hacia ti */ if (!A.dicho.rebote) { A.dicho.rebote = true; A.pct = { x: J.x, y: J.y, t0: G.t, txt: 'Heavier than your fist. You bounce', col: [1, 0.6, 0.5] }; } }
  else if (Math.abs(retro) < 1.2 && (pesado || dash)) { J.vx = 0; J.vy = 0; }
  else { J.vx += ux * retro * 0.5; J.vy += uy * retro * 0.5; }
  G.parada = Math.max(G.parada, pesado ? 0.085 : dash ? 0.07 : 0.045); tiembla(pesado ? 4.5 : dash ? 3.5 : 2); SONMA.puno(tgt.x, tgt.y, pesado ? 1 : dash ? 0.7 : 0.2); if (pesado || dash) G.destello = Math.max(G.destello, 0.12);
};
// La fila de monstruos que se tocan delante del golpeado, como las bolas de la cuna
function cunaMA(m, ux, uy) { const fila = [m]; let cur = m;
  for (let i = 0; i < 4; i++) { let nx = null, bd = 1e9; for (const o of G.mon) { if (!vivoMA(o) || fila.includes(o)) continue; const dx = o.x - cur.x, dy = o.y - cur.y, d = Math.hypot(dx, dy); if (d > RMA(o) + RMA(cur) + 0.9 || (dx * ux + dy * uy) / (d || 1) < 0.35) continue; if (d < bd) { bd = d; nx = o; } } if (!nx) break; fila.push(nx); cur = nx; }
  return fila; }
PINTAMA.push(function pintaPunos(J, t, dtR, A, bocaS) {
  const P = A.puno;
  // El puño es el guante de la mano, en píxel, que sale recto desde la boca del cañón hasta el golpe y vuelve. Sin arcos ni brazo de luz
  if (P) { const ed = t - P.t0, ida = 0.055, vuelta = 0.17, k = ed < ida ? 1 : clamp(1 - (ed - ida) / vuelta, 0, 1); if (ed > ida + vuelta + 0.05) A.puno = null;
    else { const ext = ed < ida ? saleMA(ed / ida) : 1 - suaveMA((ed - ida) / vuelta), ux = Math.cos(P.an), uy = Math.sin(P.an), B = bocaS || PMA(J.x, J.y, 0.95), al = P.aire ? Math.min(P.al, 1.3) : P.al;
      const F0 = PMA(J.x + ux * al, J.y + uy * al, 0.95), F = [B[0] + (F0[0] - B[0]) * ext, B[1] + (F0[1] - B[1]) * ext], dxs = F0[0] - B[0], dys = F0[1] - B[1], ls = Math.hypot(dxs, dys) || 1, ex = dxs / ls, ey = dys / ls, T = P.pesado ? 1.35 : P.dash ? 1.2 : 1;
      const ord = (A.pj ? A.pj[1] : pies(J.x, J.y)[1]) + (Math.sin(P.an) > 0.4 ? -0.7 : 0.7);
      if (typeof mano15Puno === 'function') mano15Puno(F, ex, ey, T, k, ord, P.lado);
      if (ed < ida + 0.04) for (let i = -1; i <= 1; i++) { const o = i * 4 * T, q0 = [F[0] - ex * (16 + Math.abs(i) * 4) * T - ey * o, F[1] - ey * (16 + Math.abs(i) * 4) * T + ex * o], q1 = [F[0] - ex * 8 * T - ey * o, F[1] - ey * 8 * T + ex * o]; PIN.linea(q0[0], q0[1], q1[0], q1[1], 1.5, [0.85, 1, 0.9], 0.6 * k, 1.2); }      // tres rayas cortas de velocidad
      if (P.aire && ed >= ida && ed < ida + 0.1) { const u = (ed - ida) / 0.1; PIN.anillo(F0[0], F0[1], 3 + 8 * u, 1.2, [0.85, 1, 0.9], 0.5 * (1 - u)); } } }      // al aire: solo un soplo
  for (const f of A.fx) { if (f.k !== 'pimp') continue; const u = (t - f.t0) / f.dur; if (u < 0 || u > 1) continue; const p = PMA(f.x, f.y, 0.95), d = Math.atan2(Math.sin(f.ang) * -M.SE, Math.cos(f.ang)); if (typeof mano15Impacto === 'function') mano15Impacto(p, d, f.tam, u, ordK(f.x, f.y) + 3); }
  // la física se cuenta una vez, en un rótulo limpio encima de la pelea
  if (A.pct && t - A.pct.t0 < 1.6) rotuloMA('pct', A.pct.x, A.pct.y + 4.4, A.pct.txt, A.pct.col);
  // la cuna de Newton: el pulso que cruza la fila de bola en bola
  for (const f of A.fx) { if (f.k !== 'cuna') continue; const u = (t - f.t0) / f.dur; if (u < 0 || u > 1) continue; const ms = f.ids.map(id => G.mon.find(q => q.id === id)).filter(Boolean); if (ms.length < 2) continue; const pos = clamp(u / 0.35, 0, 1) * (ms.length - 1), i = Math.min(ms.length - 2, Math.floor(pos)), s = pos - i;
    for (let j = 0; j < ms.length - 1; j++) { const a = PMA(ms[j].x, ms[j].y, 1), b = PMA(ms[j + 1].x, ms[j + 1].y, 1); PIN.linea(a[0], a[1], b[0], b[1], 2, f.col, 0.5 * (1 - u), 2, 4, t * 80); }
    if (u < 0.4) { const a = PMA(ms[i].x, ms[i].y, 1), b = PMA(ms[i + 1].x, ms[i + 1].y, 1), x = a[0] + (b[0] - a[0]) * s, y = a[1] + (b[1] - a[1]) * s; PIN.mancha(x, y, 16, 14, f.col, 1, 1.4); PIN.disco(x, y, 4, BLANCO, 1); foco(x + CX, y + CY, 26, f.col, 1.6, 0.6); }
    for (const m of ms) { const g = PMA(m.x, m.y, 0); PIN.anillo(g[0], g[1], RMA(m) * M.PXM + 2, 2, f.col, 0.6 * (1 - u)); } }
});

// =====================================================================
// Lanza de Bragg. Un haz de protones que apenas deja energía al entrar y la suelta casi toda justo antes de pararse.
// La profundidad del pico crece con la energía: corriendo hacia delante o justo después de esquivar llega más lejos.
// Daña lo que tiene carga (pierden energía ionizando). Atraviesa. Más allá del pico no hay nada.
function picoBraggMA(J) { const vf = (J.vx * J.fx + J.vy * J.fy) / 6.4, dash = G.t - (J.tDash || -9) < 0.35; return clamp(3.2 + 1.3 * clamp(vf, 0, 1) + (dash ? 1.2 : 0), 3.2, 5.6); }
function dosisMA(s, sp) { if (s > sp + 0.55) return 0; if (s > sp - 0.85) return 1; return 0.18 + 0.22 * Math.pow(clamp(s / sp, 0, 1), 3); }      // meseta baja, sube al final, pico y nada
DISPARA.bragg = function (J, I, bx, by) {
  const A = mMA(), sp = picoBraggMA(J), ux = J.fx, uy = J.fy; A.lanza = { t0: G.t, x0: J.x, y0: J.y, ux, uy, sp, dio: [] }; J.kTiro = 1; J.patada = -2.6; J.vx += ux * 3; J.vy += uy * 3;
  SONMA.lanza(J.x, J.y); let enPico = 0;
  for (const m of G.mon) { if (!vivoMA(m)) continue; const dx = m.x - J.x, dy = m.y - J.y, s = dx * ux + dy * uy, r = RMA(m); if (s < 0 || s > sp + 0.55 + r) continue; if (Math.abs(dx * uy - dy * ux) > r + 0.5) continue;
    const ds = dosisMA(Math.max(0, s - r * 0.7), sp), pico = ds >= 1; if (ds <= 0) continue;
    if (pegaMA(m, 0, I.dano * ds, m.x - ux, m.y - uy)) { A.lanza.dio.push({ id: m.id, pico }); if (pico) { enPico++; impactoMA(m.x, m.y, 0.95, CIAN, 1.2, m.id); empujaMA(m, ux, uy, 10); } else empujaMA(m, ux, uy, 3); } }
  if (enPico) { G.parada = Math.max(G.parada, 0.07); tiembla(3.5); SONMA.pico(J.x + ux * sp, J.y + uy * sp); G.destello = Math.max(G.destello, 0.1); } else tiembla(1);
};
const COL_BRAGG = [0.5, 0.85, 1];
PINTAMA.push(function pintaBragg(J, t, dtR, A, bocaS) {
  // con la lanza en la mano, la mira en el suelo dice dónde cae el pico ahora mismo
  if (J.inst[J.fuerza] === 'bragg' && !G.fin) { const sp = picoBraggMA(J), g = PMA(J.x + J.fx * sp, J.y + J.fy * sp, 0), b = 0.5 + 0.5 * Math.sin(t * 6);
    PIN.anillo(g[0], g[1], 9, 1.5, COL_BRAGG, 0.45 + 0.25 * b); PIN.anillo(g[0], g[1], 3, 1, BLANCO, 0.6); const g0 = PMA(J.x + J.fx * 1, J.y + J.fy * 1, 0); PIN.linea(g0[0], g0[1], g[0], g[1], 1, COL_BRAGG, 0.25, 1.4, 3, -t * 30); }
  const L = A.lanza; if (!L) return; const ed = t - L.t0, sale = saleMA(ed / 0.05), k = ed < 0.09 ? 1 : clamp(1 - (ed - 0.09) / 0.32, 0, 1); if (ed > 0.6) { A.lanza = null; return; }
  const ux = L.ux, uy = L.uy, x0 = J.x + ux * 0.8, y0 = J.y + uy * 0.8, sp = L.sp * sale, n = 14, a0 = PMA(x0, y0, 0.95);
  // el asta: casi nada al principio y cada vez más gorda y blanca hacia el pico, como la curva de dosis
  let p0 = a0; for (let i = 1; i <= n; i++) { const s = i / n * sp, ds = dosisMA(s + 0.8, L.sp + 0.8), p = PMA(x0 + ux * s, y0 + uy * s, 0.95), w = 2 + 10 * ds * ds; if (typeof fxBanda === 'function') fxBanda(p0[0], p0[1], p[0], p[1], (2 + 9 * ds * ds) * k, COL_BRAGG, (0.35 + 0.5 * ds) * k); else PIN.linea(p0[0], p0[1], p[0], p[1], w * k, COL_BRAGG, 0.45 * k, 2.2); PIN.linea(p0[0], p0[1], p[0], p[1], Math.max(1.5, w * 0.35) * k, BLANCO, (0.4 + 0.6 * ds) * k, 1.2); p0 = p; }
  const P = PMA(x0 + ux * sp, y0 + uy * sp, 0.95); PIN.mancha(P[0], P[1], 30 * k, 26 * k, COL_BRAGG, 0.7 * k, 1.4); PIN.disco(P[0], P[1], 5 * k, BLANCO, k);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + ed * 4, l = 14 + 18 * k; PIN.linea(P[0], P[1], P[0] + Math.cos(a) * l, P[1] + Math.sin(a) * l * 0.7, 1, COL_BRAGG, 1.2 * k, 4); }
  if (ed < 0.06) PIN.lente(P[0], P[1], 30, 6); foco(P[0] + CX, P[1] + CY, 50, COL_BRAGG, 2.4 * k, 0.9 * k, a0[0] + CX, a0[1] + CY);
  // la curva de Bragg dibujada encima, a lo largo del asta: dosis contra profundidad
  if (ed > 0.03) { const kk = clamp(1 - (ed - 0.25) / 0.3, 0, 1) * clamp((ed - 0.03) / 0.08, 0, 1), sl = Math.hypot(ux, uy * M.SE) || 1, nyS = -26; let q0 = null;
    for (let i = 0; i <= 24; i++) { const s = i / 24 * (L.sp + 0.9), ds = dosisMA(s, L.sp) * (s > L.sp - 0.85 && s < L.sp + 0.55 ? 1 - 0.35 * Math.abs(s - (L.sp - 0.15)) : 1), p = PMA(x0 + ux * s, y0 + uy * s, 0.95), q = [p[0], p[1] + nyS - 34 * ds];
      if (q0) PIN.linea(q0[0], q0[1], q[0], q[1], 2, ds > 0.9 ? BLANCO : COL_BRAGG, 0.85 * kk, 2); q0 = q; }
    const b0 = PMA(x0, y0, 0.95), b1 = PMA(x0 + ux * (L.sp + 0.9), y0 + uy * (L.sp + 0.9), 0.95); PIN.linea(b0[0], b0[1] + nyS, b1[0], b1[1] + nyS, 1, [0.6, 0.7, 0.85], 0.5 * kk, 1);
    rotuloMA('br' + L.t0, x0 + ux * L.sp, y0 + uy * L.sp + 2.3, 'Bragg peak', CIAN); }
  const g = PMA(x0 + ux * L.sp, y0 + uy * L.sp, 0); PIN.anillo(g[0], g[1], 6 + 30 * saleMA(ed / 0.3), 2, COL_BRAGG, k * 0.8); PIN.sombra(g[0], g[1], 14, 5, 0.3 * k);
});

// =====================================================================
// Guja de ciclotrón. Mantener: dos paquetes de protones giran a tu alrededor. En el campo magnético la vuelta dura lo mismo a cualquier radio,
// y en cada media vuelta el hueco entre las dos des les da un empujón, así que salen en espiral. Lo de fuera va más deprisa (v = ωr) y pega más.
// Soltar: el paquete espera a pasar por el septo y sale tangente, recto hacia donde apuntas. La fuerte: solo hadrones.
const CIC = { w: 7, r0: 0.9, r1: 4, tSub: 1.5 };
const COL_CIC = [1, 0.62, 0.22];
DISPARA.ciclotron = function (J) { const A = mMA(); if (A.giro) return; A.giro = { t0: G.t, ang: Math.atan2(J.fy, J.fx), r: CIC.r0, dado: {}, rastro: [[], []], suelta: false, medias: 0 }; J.cd = 99; J.tTiro = -9; };
PASOMA.push(function pasoCiclotron(dt, E, A, J) {
  const C = A.giro; if (C) { const ed = G.t - C.t0, ya = J.inst[1] !== 'ciclotron' || G.fin;
    if (ya) { A.giro = null; J.cd = 0.1; }
    else { const a0 = C.ang; C.ang += CIC.w * dt; C.r = CIC.r0 + (CIC.r1 - CIC.r0) * Math.sqrt(clamp(ed / CIC.tSub, 0, 1));      // r crece como la raíz de la energía, que sube lo mismo en cada vuelta
      const m0 = Math.floor((a0 - Math.atan2(J.fy, J.fx)) / Math.PI), m1 = Math.floor((C.ang - Math.atan2(J.fy, J.fx)) / Math.PI); if (m1 !== m0) { C.medias++; C.tGap = G.t; SONMA.rf(J.x, J.y, C.medias % 8); }
      if (!J.apreta || J.fuerza !== 1 || ed > 3) C.suelta = true;
      for (let b = 0; b < 2; b++) { const a = C.ang + b * Math.PI, x = J.x + Math.cos(a) * C.r, y = J.y + Math.sin(a) * C.r; C.rastro[b].push([a, C.r]); if (C.rastro[b].length > 40) C.rastro[b].shift();
        for (const m of G.mon) { if (!vivoMA(m) || !hadronMA(m)) continue; if (Math.hypot(m.x - x, m.y - y) > RMA(m) + 0.6 || G.t - (C.dado[m.id] || -9) < 0.22) continue; C.dado[m.id] = G.t;
          const kv = C.r / CIC.r1; if (pegaMA(m, 1, 9 + 14 * kv, J.x, J.y)) { empujaMA(m, -Math.sin(a), Math.cos(a), 4 + 6 * kv); A.fx.push({ k: 'imp', x: m.x, y: m.y, z: 0.9, col: COL_CIC, tam: 0.6 + 0.5 * kv, t0: G.t, dur: 0.2, sem: m.id }); G.parada = Math.max(G.parada, 0.025); tiembla(1.2); } } }
      // la salida: el septo está a 90 grados de la mira, donde la tangente apunta a la mira
      if (C.suelta) { const sep = Math.atan2(J.fy, J.fx) - Math.PI / 2; for (let b = 0; b < 2; b++) { const a = C.ang + b * Math.PI, d0 = angMA(a - CIC.w * dt - sep), d1 = angMA(a - sep); if ((d0 < 0 && d1 >= 0 && Math.abs(d1) < 1) || ed > 3.5) { extraeMA(J, C, a); A.giro = null; break; } } } } }
  for (const s of A.tiros) if (s.k === 'cic') pasoExtraMA(s, dt);
  A.tiros = A.tiros.filter(s => !s.fin);
});
function extraeMA(J, C, a) {
  const A = mMA(), x = J.x + Math.cos(a) * C.r, y = J.y + Math.sin(a) * C.r, ux = -Math.sin(a), uy = Math.cos(a), kv = C.r / CIC.r1, v = Math.max(14, CIC.w * C.r);
  A.tiros.push({ k: 'cic', x, y, x0: x, y0: y, ux, uy, v, t0: G.t, dano: 40 + 50 * kv, kv, no: {}, fin: false, L: 0 });
  J.cd = 0.35; J.tTiro = G.t; J.kTiro = 1; J.retro = 1; J.patada = 2; SONMA.extrae(x, y); tiembla(2.5); G.parada = Math.max(G.parada, 0.03);
  A.fx.push({ k: 'imp', x, y, z: 0.9, col: COL_CIC, tam: 1, t0: G.t, dur: 0.22, sem: G.t });
}
function pasoExtraMA(s, dt) {
  const nx = s.x + s.ux * s.v * dt, ny = s.y + s.uy * s.v * dt;
  for (const m of G.mon) { if (!vivoMA(m) || s.no[m.id] || !hadronMA(m)) continue; if (distSeg(m.x, m.y, s.x, s.y, nx, ny) < RMA(m) + 0.55) { s.no[m.id] = 1; if (pegaMA(m, 1, s.dano, s.x, s.y)) { empujaMA(m, s.ux, s.uy, 10); impactoMA(m.x, m.y, 0.9, COL_CIC, 1, m.id); G.parada = Math.max(G.parada, 0.05); tiembla(2.5); SONMA.corte(m.x, m.y); } } }
  for (const o of G.objetos) { if (!o.fuera && distSeg(o.x, o.y, s.x, s.y, nx, ny) < 0.9) { o.golpe = G.t; impactoMA(s.x, s.y, 0.9, COL_CIC, 1, G.t); s.fin = true; return; } }
  s.x = nx; s.y = ny; s.L += s.v * dt; if (s.L > 13 || Math.abs(s.x) > LIM.x + 0.5 || s.y < LIM.y0 - 0.5 || s.y > LIM.y1 + 0.5) { s.fin = true; A_finMA(s); }
}
function A_finMA(s) { mMA().fx.push({ k: 'imp', x: clamp(s.x, -LIM.x, LIM.x), y: clamp(s.y, LIM.y0, LIM.y1), z: 0.9, col: COL_CIC, tam: 0.7, t0: G.t, dur: 0.2, sem: G.t }); }
PINTAMA_ANTES.push(function pintaDes(J, t, dtR, A) {
  const C = A.giro; if (!C) return; const ed = t - C.t0, k = clamp(ed / 0.15, 0, 1), R = 4.4, g = PMA(J.x, J.y, 0), base = Math.atan2(J.fy, J.fx);
  // las dos des en el suelo, como hologramas, y el hueco entre ellas que se enciende al empujar
  for (const sg of [0, 1]) { let p0 = null; for (let i = 0; i <= 12; i++) { const a = base + sg * Math.PI + i / 12 * Math.PI, p = PMA(J.x + Math.cos(a) * R, J.y + Math.sin(a) * R, 0); if (p0) PIN.linea(p0[0], p0[1], p[0], p[1], 1.5, COL_CIC, 0.35 * k, 1.6); p0 = p; } }
  const gl = clamp(1 - (t - (C.tGap || -9)) / 0.12, 0, 1), q0 = PMA(J.x + Math.cos(base) * R, J.y + Math.sin(base) * R, 0), q1 = PMA(J.x - Math.cos(base) * R, J.y - Math.sin(base) * R, 0);
  PIN.linea(q0[0], q0[1], q1[0], q1[1], 2 + 6 * gl, mezcla(COL_CIC, BLANCO, gl), 0.3 + 0.6 * gl, 2); PIN.disco(g[0], g[1], R * M.PXM, COL_CIC, 0.05 * k);
  // el septo, donde saldrá
  const sep = base - Math.PI / 2, s0 = PMA(J.x + Math.cos(sep) * (C.r - 0.4), J.y + Math.sin(sep) * (C.r - 0.4), 0.9), s1 = PMA(J.x + Math.cos(sep) * (C.r + 0.5), J.y + Math.sin(sep) * (C.r + 0.5), 0.9);
  PIN.linea(s0[0], s0[1], s1[0], s1[1], 3, C.suelta ? BLANCO : [0.9, 0.9, 1], 0.7, 2); const sx = PMA(J.x + Math.cos(sep) * C.r + J.fx * 2, J.y + Math.sin(sep) * C.r + J.fy * 2, 0.9); PIN.linea(s1[0], s1[1], sx[0], sx[1], 1, COL_CIC, 0.4, 1.4, 3, -t * 50);
});
PINTAMA.push(function pintaCiclotron(J, t, dtR, A) {
  const C = A.giro;
  if (C) { const kv = C.r / CIC.r1;
    for (let b = 0; b < 2; b++) { const ras = C.rastro[b];      // la espiral que dejan, de su radio de hace un momento al de ahora
      let p0 = null; for (let i = 0; i < ras.length; i++) { const [a, r] = ras[i], p = PMA(J.x + Math.cos(a) * r, J.y + Math.sin(a) * r, 0.9), w = i / ras.length; if (p0) PIN.linea(p0[0], p0[1], p[0], p[1], 2 + 5 * w, COL_CIC, 0.5 * w, 2.2); p0 = p; }
      const a = C.ang + b * Math.PI; tajoMA(J.x, J.y, 0.9, C.r - 0.5 - 0.6 * kv, C.r + 0.4, a - 0.9 - 0.4 * kv, a, 1, mezcla(COL_CIC, [1, 0.9, 0.6], kv), 0.85, 1);
      const H = PMA(J.x + Math.cos(a) * C.r, J.y + Math.sin(a) * C.r, 0.9); PIN.mancha(H[0], H[1], 14 + 8 * kv, 12 + 6 * kv, COL_CIC, 0.9, 1.5); PIN.disco(H[0], H[1], 4 + 2 * kv, BLANCO, 1);
      if (SUENA && azarV() < dtR * 50 * kv) { const p = pies(J.x + Math.cos(a) * C.r, J.y + Math.sin(a) * C.r, 0.9); chispas(p[0], p[1], 1, BLANCO, COL_CIC, 80, 220, Math.atan2(-Math.cos(a) * 0.8, -Math.sin(a)), 0.25, 200, 0.35); } }
    const g = PMA(J.x, J.y, 0); PIN.anillo(g[0], g[1], C.r * M.PXM, 1.5, COL_CIC, 0.35); foco(g[0] + CX, g[1] + CY - 20, C.r * M.PXM + 10, COL_CIC, 0.8 + kv, 0.4);
    rotuloMA('cic', J.x, J.y + 3.2, 'same lap time', [1, 0.8, 0.5]); }
  for (const s of A.tiros) { if (s.k !== 'cic') continue; const H = PMA(s.x, s.y, 0.9), an = Math.atan2(s.uy, s.ux);
    tajoMA(s.x - s.ux * 0.4, s.y - s.uy * 0.4, 0.9, 0.3, 1.2 + 0.4 * s.kv, an - 1.6 + (G.t - s.t0) * 30, an + 0.2 + (G.t - s.t0) * 30, 1, COL_CIC, 0.9, 0.9);
    const sl = Math.hypot(s.ux, s.uy * M.SE) || 1; if (typeof fxCometa === 'function') fxCometa(H[0], H[1], s.ux / sl, -s.uy * M.SE / sl, 70, 7, COL_CIC, 0.9, { chispas: 0.6 }); else { const C0 = PMA(s.x - s.ux * 3, s.y - s.uy * 3, 0.9); PIN.linea(C0[0], C0[1], H[0], H[1], 10, COL_CIC, 0.3, 2); } PIN.mancha(H[0], H[1], 18, 15, COL_CIC, 0.9, 1.5); PIN.disco(H[0], H[1], 5, BLANCO, 1); foco(H[0] + CX, H[1] + CY, 30, COL_CIC, 1.6, 0.6); }
});

// ---------- iconos para la taquilla, el HUD y la pausa de piezas ----------
// Pixel art en código como los de armas9.js, a 56 px agrandados al doble. Se añaden detrás de los que ya haya, cuando armas9 ha puesto los suyos.
const DIBUJOMA = {};
let ICONOSMA = false;
function extiendeIconosMA() {
  if (ICONOSMA || !ORDENMA.length) return; let img = null, orden = null; try { img = PIEZAS_IMG; orden = PIEZA_ORDEN; } catch (e) { return; } if (!img || !orden || !img.width) return;
  if (typeof ICONOS9 !== 'undefined' && !ICONOS9) return; if (img.complete === false) return; if (orden.indexOf('y' + ORDENMA[0]) >= 0) { ICONOSMA = true; return; }
  ICONOSMA = true; const n0 = Math.round(img.width / 112), c = document.createElement('canvas'); c.width = (n0 + ORDENMA.length) * 112; c.height = 112; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const s = document.createElement('canvas'); s.width = s.height = 56; const q = s.getContext('2d');
  ORDENMA.forEach((id, i) => { q.clearRect(0, 0, 56, 56); try { if (DIBUJOMA[id]) DIBUJOMA[id](q); } catch (e) { console.warn('iconoMA', id, e); } g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 56, 56, (n0 + i) * 112, 0, 112, 112); orden[n0 + i] = FICHASMA[id].pz; });
  orden.length = n0 + ORDENMA.length; PIEZAS_IMG = c; try { for (const k in H_OBJ_C) delete H_OBJ_C[k]; } catch (e) { }
}
if (typeof window !== 'undefined') { const ivMA = setInterval(() => { extiendeIconosMA(); if (ICONOSMA) clearInterval(ivMA); }, 350); }
function icMA(q, f, fill, sombra, brillo) { if (typeof ic9 === 'function') return ic9(q, f, fill, sombra, brillo); q.beginPath(); f(q); q.fillStyle = fill; q.fill(); q.lineWidth = 1.5; q.strokeStyle = '#11141a'; q.stroke(); }
function brillaMA(q, x, y, r, col) { const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); }
function rayaMA(q, x0, y0, x1, y1, w, col) { q.strokeStyle = col; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); }
function puntoMA(q, x, y, r, col) { q.fillStyle = col; q.beginPath(); q.arc(x, y, r, 0, 6.2832); q.fill(); }
const poliMA = (pts) => (q) => { q.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) q.lineTo(pts[i], pts[i + 1]); q.closePath(); };
const elipMA = (x, y, rx, ry, a) => (q) => q.ellipse(x, y, rx, ry, a || 0, 0, 6.2832);
function baseMA(q, col) { icMA(q, elipMA(28, 47, 21, 6), col || '#3a4250', '#242a33', null); }
Object.assign(DIBUJOMA, {
  katana(q) { if (typeof ob15Pieza === 'function' && ob15Pieza(q, 'katana')) return;      
    baseMA(q); icMA(q, poliMA([10, 44, 15, 39, 19, 43, 14, 48]), '#5a4a6a', '#3a2c48', '#9a86b0'); icMA(q, poliMA([12, 40, 18, 37, 20, 41, 14, 44]), '#d9a93a', '#8f6a1a', '#ffe9a0');
    brillaMA(q, 32, 24, 20, 'rgba(190,140,255,0.75)'); rayaMA(q, 17, 40, 48, 8, 7, 'rgba(170,120,255,0.55)'); rayaMA(q, 17, 40, 48, 8, 3.5, '#c9a8ff'); rayaMA(q, 17, 40, 48, 8, 1.4, '#ffffff');
    for (let i = 0; i < 4; i++) { const x = 22 + i * 6.5, y = 35 - i * 6.8; q.strokeStyle = 'rgba(120,170,255,0.9)'; q.lineWidth = 1; q.beginPath(); q.ellipse(x, y, 4, 2, -0.8, 0, 6.2832); q.stroke(); } },
  punos(q) { if (typeof ob15Pieza === 'function' && ob15Pieza(q, 'punos')) return;      
    baseMA(q); brillaMA(q, 30, 26, 22, 'rgba(255,170,80,0.55)'); icMA(q, poliMA([14, 40, 14, 22, 20, 16, 40, 16, 44, 22, 44, 36, 38, 42, 20, 42]), '#c8743a', '#7e4320', '#ffcf94');
    for (let i = 0; i < 4; i++) icMA(q, elipMA(19 + i * 7, 17, 3.6, 4), '#e29a5a', '#9a5422', '#fff0c0'); icMA(q, elipMA(12, 30, 5, 7, -0.3), '#c8743a', '#7e4320', '#ffcf94'); rayaMA(q, 47, 20, 54, 18, 2, '#ffe9a0'); rayaMA(q, 47, 28, 55, 28, 2, '#ffe9a0'); rayaMA(q, 47, 36, 54, 38, 2, '#ffe9a0'); },
  bragg(q) { baseMA(q); brillaMA(q, 44, 20, 14, 'rgba(140,220,255,0.85)'); icMA(q, poliMA([8, 44, 11, 41, 42, 22, 44, 24]), '#7d8894', '#4a5160', '#d0d6e0'); rayaMA(q, 12, 41, 44, 21, 1.4, '#9fe8ff');
    q.strokeStyle = '#ffffff'; q.lineWidth = 1.6; q.beginPath(); for (let i = 0; i <= 20; i++) { const s = i / 20, y = 52 - (s < 0.8 ? 6 + 6 * s * s * s : s < 0.9 ? 30 : 4); q.lineTo(6 + s * 46, y - 4); } q.stroke(); puntoMA(q, 44, 21, 4, '#bff0ff'); puntoMA(q, 44, 21, 1.8, '#ffffff'); },
  ciclotron(q) { baseMA(q); icMA(q, poliMA([8, 30, 8, 28, 26, 10, 27, 10, 27, 50, 26, 50]), '#59636f', '#3a404c', '#9aa6b2'); icMA(q, poliMA([29, 10, 30, 10, 48, 28, 48, 30, 30, 50, 29, 50]), '#59636f', '#3a404c', '#9aa6b2');
    q.strokeStyle = '#ffae4a'; q.lineWidth = 1.8; q.beginPath(); for (let i = 0; i < 80; i++) { const a = i * 0.24, r = 1.5 + i * 0.22; q.lineTo(28 + Math.cos(a) * r, 30 + Math.sin(a) * r); } q.stroke(); brillaMA(q, 44, 18, 10, 'rgba(255,190,90,0.9)'); puntoMA(q, 44, 18, 2.5, '#ffffff'); rayaMA(q, 44, 18, 54, 6, 2, '#ffe0a0'); },
});
