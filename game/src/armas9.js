'use strict';

// Todo vive aquí. Fuera solo hay dos líneas de enganche, una al final de paso() en juego.js y otra antes de las partículas en dibuja.js.
// Las armas se registran en INSTRUMENTOS y DISPARA y las técnicas en TECNICAS y en usaTecnica, que se envuelve.
// El estado propio va en A9 y se vacía solo cuando empieza una partida nueva (G cambia). Lo que solo se ve tira de azarV.


const AZUL9 = [0.4, 0.66, 1], AZULB9 = [0.7, 0.88, 1], ROJO9 = [1, 0.36, 0.3], ORO9 = [1, 0.82, 0.32], HIELO9 = [0.84, 0.95, 1], COBRE9 = [1, 0.55, 0.22];
const A9 = { G: null };
function a9() {
  if (A9.G !== G) Object.assign(A9, { G, tiros: [], fx: [], zonas: [], cuerdas: [], marcas: [], burb: [], lentos: new Map(), pos: new Map(), carga: null, fel: null, orb: 0, cual: 0, fis: 0, tFis: -9, nH: 0, tecs: [], E: null, rotulos: {}, nucleo: null });
  return A9;
}
// ---------- utilidades ----------
const R9 = (m) => (TIPOS[m.t] || { r: 0.6 }).r;
const vivo9 = (m) => !!m && !m.muerto && m.est !== 'nace' && !m.sale && (m.z || 0) <= 2.2;
const carga9 = (m) => (TABLA[0][m.t] || 0) > 0;
const hadron9 = (m) => (TABLA[1][m.t] || 0) > 0;
const jefe9 = (m) => m.t === 'nucleo' || !!(TIPOS[m.t] && TIPOS[m.t].jefe);
const fisil9 = (m) => m.t === 'nucleo' || /uranio/i.test(m.t) || !!(TIPOS[m.t] && TIPOS[m.t].fisil);      // núcleos pesados que se pueden partir
const nucleon9 = (m) => !m.anti && ((TIPOS[m.t] || {}).q === 3 || (jefe9(m) && hadron9(m)) || !!(TIPOS[m.t] && TIPOS[m.t].nucleones));
const convierte9 = (m) => carga9(m) && (m.t === 'proton' || jefe9(m) || R9(m) >= 1.1);      // algo con carga y masa al lado del que un gamma se parte en un par
const dir9 = (a) => [Math.cos(a), Math.sin(a)];
// Daño con la tabla de fuerzas y las piezas de su fuerza. Lo que la tabla no conoce no se toca.
function pega9(m, f, d, ox, oy) {
  if (!m || m.muerto || m.est === 'nace') return false; const tb = TABLA[f]; if (!tb || tb[m.t] === undefined) return false;
  const J = G.J; return danaMonstruo(m, f, d * (f === 0 ? J.m.danF : f === 1 ? J.m.danG : 1), ox === undefined ? J.x : ox, oy === undefined ? J.y : oy);
}
// Metros hasta el muro de la sala en esa dirección
function pared9(x, y, ux, uy) { let w = 80; if (ux > 1e-6) w = Math.min(w, (LIM.x + 1 - x) / ux); else if (ux < -1e-6) w = Math.min(w, (-LIM.x - 1 - x) / ux); if (uy > 1e-6) w = Math.min(w, (LIM.y1 + 0.8 - y) / uy); else if (uy < -1e-6) w = Math.min(w, (LIM.y0 - 1.8 - y) / uy); return Math.max(0, w); }
// El primer objeto macizo (plomo o tungsteno) en la línea
function bloque9(x, y, ux, uy, L) { let o = null, s = L; for (const q of G.objetos) { if (q.fuera) continue; const dx = q.x - x, dy = q.y - y, sl = dx * ux + dy * uy; if (sl > 0 && sl < s && Math.abs(dx * uy - dy * ux) < 0.85) { s = sl; o = q; } } return { o, s }; }
function cerca9(x, y, rmax, filtro, salvo) { let best = null, bd = rmax; for (const m of G.mon) { if (!vivo9(m) || m === salvo || (salvo && salvo.has && salvo.has(m.id)) || (filtro && !filtro(m))) continue; const d = Math.hypot(m.x - x, m.y - y) - R9(m); if (d < bd) { bd = d; best = m; } } return best; }
function enLinea9(x0, y0, ux, uy, L, w, cb) { for (const m of G.mon) { if (!vivo9(m)) continue; const dx = m.x - x0, dy = m.y - y0, s = dx * ux + dy * uy, r = R9(m); if (s < -r || s > L + r) continue; if (Math.abs(dx * uy - dy * ux) < r + w) cb(m, s); } }
const boca9 = (J) => [J.x + J.fx * 1.79, J.y + J.fy * 1.41];
// Un letrero quieto en el mundo. Usa los textos del juego, que ya se traducen y llevan sombra. Mientras se refresca no sube ni se apaga.
function rotulo9(k, x, y, txt, col) { const A = a9(); let r = A.rotulos[k]; if (!r || !G.textos.includes(r)) { r = { x, y, txt, col, t0: G.t }; G.textos.push(r); A.rotulos[k] = r; } r.x = x; r.y = y; r.txt = txt; r.col = col; r.t0 = G.t - 0.04; }
// Frena a un monstruo un rato. k es lo que le queda de velocidad. El paso de A9 lo aplica sobre lo que se movió en el fotograma.
function frena9(m, k, dur) { if (!m || jefe9(m)) return; const A = a9(), q = A.lentos.get(m.id); if (!q || q.k > k || q.hasta < G.t + dur) A.lentos.set(m.id, { k: q ? Math.min(q.k, k) : k, hasta: G.t + dur }); }

// ---------- sonido: recetas propias con el mismo sintetizador ----------
function son9(f) { if (typeof SON === 'undefined' || !SON || !SON.c) return; try { SON.g = 1.4; f(SON); } catch (e) { } SON.g = 1; }
const SON9 = {
  cherenkov: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.02, vol: 0.5, f: [8000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [1800, 600], dur: 0.5, tipo: 'triangle', vol: 0.07, pan: p, rev: 0.6 }); S.tono({ f: [2700, 900], dur: 0.35, vol: 0.03, pan: p, rev: 0.7, ret: 0.02 }); }),
  umbral: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [700, 520], dur: 0.18, tipo: 'triangle', vol: 0.05, pan: p, rev: 0.6 }); }),
  agarra: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.12, vol: 0.2, f: [400, 2600], q: 2.5, buf: 'rosa', pan: p }); S.tono({ f: [220, 330], dur: 0.2, tipo: 'sawtooth', vol: 0.06, lp: [600, 1800], pan: p }); }),
  tension: (x, y, k) => son9(S => { if (!S.puede('tens9', 0.18)) return; const p = S.pan(x, y); S.ruido({ dur: 0.16, vol: 0.06 + 0.12 * k, f: [300 + 1500 * k, 900 + 2500 * k], q: 4, buf: 'crepita', pan: p }); }),
  rompe: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.6, f: [7000, 5000], tipo: 'highpass', pan: p }); S.tono({ f: [160, 50], dur: 0.25, vol: 0.4, pan: p }); S.ruido({ dur: 0.3, vol: 0.4, f: [3000, 400], buf: 'crepita', pan: p, rev: 0.4 }); S.granos(5, 0.3, 0.2, 900, 3000, p, 0.4); }),
  gamma: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [220, 90], dur: 0.4, tipo: 'sawtooth', vol: 0.09, lp: [1200, 300], pan: p }); S.tono({ f: [1300, 1300], dur: 0.06, tipo: 'square', vol: 0.03, pan: p }); }),
  par: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.2, vol: 0.25, f: [2000, 300], pan: p }); S.tono({ f: [900, 2600], dur: 1.2, vol: 0.04, pan: p - 0.3, rev: 0.5 }); S.tono({ f: [800, 2400], dur: 1.2, vol: 0.04, pan: p + 0.3, rev: 0.5, ret: 0.02 }); }),
  ping: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [1022, 1022], dur: 0.5, vol: 0.08, pan: p, rev: 0.8 }); S.tono({ f: [2044, 2044], dur: 0.25, vol: 0.03, pan: p, rev: 0.8 }); }),
  neutrino: (x, y) => son9(S => { const p = S.pan(x, y); [523, 659, 784].forEach((f, i) => S.tono({ f: [f, f * 1.01], dur: 0.5, vol: 0.04, vib: [7 + i * 3, 5], pan: p, rev: 0.7 })); }),
  sabor: (x, y, s) => son9(S => { const p = S.pan(x, y); if (s === 0) { S.ruido({ dur: 0.35, vol: 0.3, f: [5000, 600], buf: 'crepita', pan: p }); S.tono({ f: [1500, 300], dur: 0.3, tipo: 'square', vol: 0.05, pan: p }); } else if (s === 1) { S.tono({ f: [1320, 1300], dur: 0.6, vol: 0.06, trem: 18, pan: p, rev: 0.7 }); S.zap(0.3, 0.1, 3000, 1000, p, 0.4); } else { S.ruido({ dur: 0.1, vol: 0.4, f: [3000, 800], pan: p }); S.granos(4, 0.2, 0.25, 600, 2400, p, 0.3); } }),
  mide: (x, y, i) => son9(S => { const p = S.pan(x, y); S.tono({ f: [1600 + i * 200, 1600 + i * 200], dur: 0.05, tipo: 'square', vol: 0.03, pan: p }); }),
  patada: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.08, vol: 0.3, f: [5000, 1500], q: 2, pan: p }); S.tono({ f: [90, 40], dur: 0.2, vol: 0.3, pan: p }); }),
  frio: (x, y) => son9(S => { const p = S.pan(x, y); [784, 1047, 1568].forEach((f, i) => S.tono({ f: [f, f], dur: 0.3, vol: 0.05, ret: i * 0.07, pan: p, rev: 0.8 })); }),
  trampa: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [80, 640], dur: 2, tipo: 'sawtooth', vol: 0.05, lp: [300, 2400], at: 1.2, sos: 0.9, pan: p, rev: 0.4 }); S.ruido({ dur: 0.3, vol: 0.2, f: [900, 200], tipo: 'lowpass', pan: p }); }),
  abre: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.5, vol: 0.3, f: [7000, 2000], tipo: 'highpass', at: 0.02, sos: 0.4, pan: p }); }),
  aniq: (x, y) => son9(S => { if (!S.puede('aniq9', 0.05)) return; const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.5, f: [9000, 7000], tipo: 'highpass', pan: p }); S.tono({ f: [180, 45], dur: 0.25, vol: 0.4, pan: p }); S.tono({ f: [2400, 4800], dur: 0.1, vol: 0.06, pan: p, rev: 0.6 }); }),
  neutron: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [260, 180], dur: 0.12, tipo: 'triangle', vol: 0.08, pan: p }); S.ruido({ dur: 0.06, vol: 0.12, f: [1200, 500], q: 2, pan: p }); }),
  fision: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [70, 22], dur: 0.9, vol: 0.9, pan: p }); S.ruido({ dur: 0.8, vol: 0.6, f: [1600, 60], tipo: 'lowpass', pan: p, rev: 0.5 }); S.ruido({ dur: 0.014, vol: 0.6, f: [8000, 5000], tipo: 'highpass', pan: p }); S.zap(0.2, 0.12, 3000, 400, p, 0.5); }),
  carga: (dur) => son9(S => { S.tono({ f: [180, 2400], dur, tipo: 'sawtooth', vol: 0.03, lp: [800, 6000], at: dur * 0.7, sos: 0.9, rev: 0.3 }); S.tono({ f: [90, 1200], dur, tipo: 'square', vol: 0.012, at: dur * 0.8, sos: 0.9 }); }),
  iman: (i) => son9(S => { S.tono({ f: [500 + i * 70, 520 + i * 70], dur: 0.05, tipo: 'square', vol: 0.025 }); }),
  fel: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.7, vol: 0.6, f: [900, 80], tipo: 'lowpass', pan: p, rev: 0.6 }); S.tono({ f: [110, 35], dur: 0.6, tipo: 'sawtooth', vol: 0.25, lp: [2000, 200], pan: p }); S.ruido({ dur: 0.015, vol: 0.7, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [3200, 1600], dur: 0.4, vol: 0.05, pan: p, rev: 0.7 }); }),
  corta: () => son9(S => { S.tono({ f: [600, 200], dur: 0.15, tipo: 'triangle', vol: 0.04 }); }),
  clic: (x, y) => son9(S => { if (!S.puede('clic9', 0.06)) return; const p = S.pan(x, y); S.tono({ f: [2600, 2200], dur: 0.03, vol: 0.025, pan: p }); }),
  gota: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.5, vol: 0.3, f: [600, 3000, 400], q: 2, buf: 'fuego', pan: p }); S.tono({ f: [300, 90], dur: 0.25, vol: 0.2, pan: p }); }),
  burbuja: (x, y) => son9(S => { if (!S.puede('burb9', 0.25)) return; const p = S.pan(x, y); S.ruido({ dur: 0.2, vol: 0.05, f: [1800, 2600], q: 3, buf: 'crepita', pan: p }); }),
  quench: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [400, 2200], dur: 0.7, tipo: 'square', vol: 0.03, at: 0.6, sos: 0.9, pan: p }); }),
  revienta: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.7, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [90, 25], dur: 0.8, vol: 0.8, pan: p }); S.ruido({ dur: 2.2, vol: 0.3, f: [7000, 1500], q: 0.8, at: 0.05, sos: 0.5, pan: p, rev: 0.6 }); }),
  higgsNace: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [110, 108], dur: 1.4, vol: 0.3, at: 0.02, sos: 0.6, pan: p, rev: 0.8 }); S.tono({ f: [165, 164], dur: 1.2, tipo: 'triangle', vol: 0.08, pan: p, rev: 0.8 }); }),
  silbidos: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [700, 1400], dur: 0.35, vol: 0.04, pan: p - 0.3 }); S.tono({ f: [1400, 1400], dur: 0.35, vol: 0.04, pan: p + 0.3 }); }),
  higgsMuere: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.6, f: [9000, 7000], tipo: 'highpass', pan: p }); S.tono({ f: [2400, 5200], dur: 0.15, vol: 0.12, pan: p - 0.5, rev: 0.7 }); S.tono({ f: [2400, 5200], dur: 0.15, vol: 0.12, pan: p + 0.5, rev: 0.7, ret: 0.01 }); }),
  alfa: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.16, vol: 0.4, f: [1400, 200], tipo: 'lowpass', pan: p }); S.tono({ f: [140, 60], dur: 0.12, vol: 0.2, pan: p }); }),
  geiger: (x, y) => son9(S => { if (!S.puede('geig9', 0.035)) return; const p = S.pan(x, y); S.ruido({ dur: 0.006, vol: 0.35, f: [4000, 3000], q: 1, pan: p }); }),
  activa: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [740, 370], dur: 0.25, vol: 0.08, pan: p, rev: 0.5 }); S.ruido({ dur: 0.2, vol: 0.2, f: [3000, 600], q: 1.5, pan: p }); }),
  agua: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.9, vol: 0.2, f: [500, 2200, 700], q: 2, buf: 'fuego', at: 0.1, sos: 0.5, pan: p, rev: 0.4 }); }),
  reactor: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [55, 55], dur: 1.2, tipo: 'sawtooth', vol: 0.06, lp: [200, 400], at: 0.4, sos: 0.8, pan: p }); S.tono({ f: [880, 884], dur: 1, vol: 0.02, trem: 6, at: 0.3, pan: p, rev: 0.6 }); }),
  scram: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [440, 220], dur: 0.3, tipo: 'square', vol: 0.04, lp: [1600, 600], pan: p }); }),
};
// El tiro de serie de cada fuerza calla con las armas nuevas, que traen su propio sonido.
{ const _tiro9 = Sonido.prototype.tiro; Sonido.prototype.tiro = function (k) { try { const I = INSTRUMENTOS[G.J.inst[k]]; if (I && I.a9) return; } catch (e) { } return _tiro9.call(this, k); }; }

// ---------- fichas ----------
// tipo inst va en la ranura de su fuerza. tipo tec en la de técnica. rar es la rareza, de común a legendaria.
const ARMAS9 = {
  cherenkov: { tipo: 'inst', fam: 0, rar: 2, n: 'Cherenkov Cannon', c: 'Cherenkov', ficha: 'Fires an electron faster than light can travel in the glass floor. Its blue cone hits what is beside the shot.', fis: 'A charged particle that outruns light inside a material leaves a cone of blue light, like the wake of a boat. Super Kamiokande sees neutrinos this way.', lic: '' },
  cuerda: { tipo: 'inst', fam: 1, rar: 2, n: 'Colour String', c: 'String', ficha: 'Ties the hadron you grab to its nearest neighbour. The further apart they get, the more it hurts. Stretch it too far and it snaps into pions.', fis: 'Between quarks the colour field squeezes into a tube of fixed width, so the energy grows with distance. About 1 GeV for every fermi. The Lund string model.', lic: '' },
  pares: { tipo: 'inst', fam: 0, rar: 2, n: 'Pair Production', c: 'Pairs', ficha: 'A gamma ray that does nothing until it brushes something heavy with charge. Then it splits into an electron and a positron that spiral and hit.', fis: 'A photon above 1.022 MeV next to a nucleus becomes an electron and a positron. In the magnet they curl opposite ways. The positron ends as two 511 keV photons.', lic: 'Next to a lone proton this is far rarer than next to lead. The game allows it.' },
  oscilador: { tipo: 'inst', fam: 2, rar: 3, n: 'Neutrino Oscillator', c: 'Oscillator', ficha: 'A muon neutrino that passes through everything and acts only on what you aim at. Its flavour changes with distance. Electron showers, muon pierces, tau bursts.', fis: 'Neutrinos change flavour as they travel. Nobel Prize 2015 for Super Kamiokande and SNO.', lic: 'Real oscillations need hundreds of kilometres. Here they need metres, and the electron share is boosted.' },
  enfriamiento: { tipo: 'tec', fam: 4, rar: 2, n: 'Stochastic Cooling', c: 'Cooling', ficha: 'Plants a pickup and a kicker. In three passes everything charged ahead is pushed into one line. Then one shot goes through them all.', fis: 'Simon van der Meer measured how far each beam strayed and kicked it back on track. Nobel Prize 1984. It made the W and Z discovery possible.', lic: '' },
  penning: { tipo: 'tec', fam: 4, rar: 2, n: 'Penning Trap', c: 'Penning', ficha: 'Plants a trap that fills with antiprotons for two seconds. Then it opens and they hunt protons and neutrons. Each touch is an annihilation.', fis: 'A magnetic and an electric field hold charged particles without touching them. BASE at CERN has kept antiprotons like this for more than a year.', lic: '' },
  fision: { tipo: 'inst', fam: 1, rar: 2, n: 'Chain Fission', c: 'Fission', ficha: 'A slow neutron that splits heavy nuclei and starts a chain. Against anything else it punches through up to three hadrons.', fis: 'A neutron makes a heavy nucleus wobble, pinch and split into two charged fragments and two or three new neutrons.', lic: 'Lead only splits with very fast neutrons. Here every neutron can do it.' },
  fel: { tipo: 'inst', fam: 0, rar: 3, n: 'Free Electron Laser', c: 'FEL', ficha: 'Hold to build the undulator magnet by magnet. When it is full it fires an X ray beam across the hall through everything with charge.', fis: 'Electrons wiggle between alternating magnets, bunch into thin slices and emit all together. The European XFEL in Hamburg works like this.', lic: '' },
  sincrotron: { tipo: 'inst', fam: 0, rar: 1, n: 'Synchrotron Ring', c: 'Synchrotron', ficha: 'Three electrons orbit you. Hold fire and each one flashes light along its path, all around you. It does not aim.', fis: 'A circling electron shines light forward, always tangent to its orbit. That is the light of ALBA and the ESRF.', lic: '' },
  plasmaG: { tipo: 'inst', fam: 1, rar: 2, n: 'Plasma Pool', c: 'Plasma', ficha: 'Lobs a drop of quark gluon plasma that leaves a burning pool. Hadrons inside slow down and melt.', fis: 'In lead collisions at the LHC protons and neutrons melt for an instant into a soup of quarks and gluons.', lic: 'The real plasma lasts a tiny fraction of a second. Here it lasts seconds.' },
  quench: { tipo: 'tec', fam: 4, rar: 1, n: 'Quench', c: 'Quench', ficha: 'Emergency. A magnet loses superconductivity and a wave of cold helium slows everything around you. Then the technique stays locked a long while.', fis: 'A superconducting magnet that warms at one spot turns normal, dumps its energy and boils its helium. The LHC had one in 2008.', lic: 'Cold slowing the monsters is a game rule.' },
  gluones: { tipo: 'inst', fam: 1, rar: 3, n: 'Gluon Fusion', c: 'Fusion', ficha: 'Two gluon strings meet where you aim and make a Higgs boson. It melts what is close, then decays into two photons that cross the hall.', fis: 'At the LHC most Higgs bosons come from two gluons fusing through a top quark loop. It was found in 2012 as a bump at 125 GeV in two photons.', lic: 'A real Higgs vanishes almost at once and rarely gives two photons. Here it lives half a second and always does.' },
  fuenteAlfa: { tipo: 'inst', fam: 0, rar: 0, n: 'Alpha Source', c: 'Alpha', ficha: 'A short burst of helium nuclei. Huge damage up close. A sheet of paper would stop it, so stay near.', fis: 'Alpha particles are helium nuclei. They leave a lot of energy but stop within a few centimetres of air.', lic: '' },
  activador: { tipo: 'inst', fam: 1, rar: 0, n: 'Neutron Activator', c: 'Activator', ficha: 'Fast neutrons that mark hadrons. Each marked one turns radioactive and bursts a few seconds later. Leptons have no nucleus to catch them.', fis: 'A nucleus that captures a neutron becomes unstable and later decays by the weak force. Hospital isotopes are made this way.', lic: '' },
  moderador: { tipo: 'tec', fam: 4, rar: 0, n: 'Moderator', c: 'Moderator', ficha: 'A cloud of water where neutrons slow right down. Your own neutrons slow too, split nuclei better and hit harder.', fis: 'Water slows neutrons because they bounce off hydrogen nuclei, which weigh the same.', lic: '' },
  reactor: { tipo: 'inst', fam: 1, rar: 3, n: 'Critical Reactor', c: 'Reactor', ficha: 'Plants a reactor core that fires neutrons by itself. Each fission gives exactly one more. A new core shuts the old one down.', fis: 'With slowed neutrons each fission triggers just one more and the chain holds steady. The blue glow is Cherenkov light in the water.', lic: '' },
};
for (const id in ARMAS9) { ARMAS9[id].id = id; ARMAS9[id].pz = 'x' + id; }
const ORDEN9 = ['cherenkov', 'cuerda', 'pares', 'oscilador', 'enfriamiento', 'penning', 'fision', 'fel', 'sincrotron', 'plasmaG', 'quench', 'gluones', 'fuenteAlfa', 'activador', 'moderador', 'reactor'];

// ---------- registro ----------
// cad es el tiempo entre disparos. dano el golpe base, que luego pasa por la tabla de fuerzas y las piezas.
Object.assign(INSTRUMENTOS, {
  cherenkov: { fuerza: 0, n: 'Cherenkov Cannon', d: 'Its blue cone hits what is beside the shot', cad: 0.55, dano: 19, dispara: 'cherenkov', patada: 1.6, a9: 1 },
  pares: { fuerza: 0, n: 'Pair Production', d: 'Splits near heavy charged things into two spirals', cad: 0.6, dano: 60, dispara: 'pares', patada: 2.2, a9: 1 },
  fel: { fuerza: 0, n: 'Free Electron Laser', d: 'Hold to charge. A beam through everything with charge', cad: 0.2, dano: 190, dispara: 'fel', patada: 6, a9: 1 },
  sincrotron: { fuerza: 0, n: 'Synchrotron Ring', d: 'Three orbiting electrons flash all around you', cad: 0.11, dano: 32, dispara: 'sincrotron', patada: 0.15, a9: 1 },
  fuenteAlfa: { fuerza: 0, n: 'Alpha Source', d: 'Short range burst that hits very hard', cad: 0.42, dano: 13, dispara: 'fuenteAlfa', alcance: 3.9, patada: 3, a9: 1 },
  cuerda: { fuerza: 1, n: 'Colour String', d: 'Ties two hadrons. The further apart, the more it hurts', cad: 0.75, dano: 44, dispara: 'cuerda', alcance: 5.5, patada: -2, a9: 1 },
  fision: { fuerza: 1, n: 'Chain Fission', d: 'Splits heavy nuclei. Pierces three hadrons', cad: 0.7, dano: 40, dispara: 'fision', alcance: 12, patada: 2, a9: 1 },
  plasmaG: { fuerza: 1, n: 'Plasma Pool', d: 'A pool that melts and slows hadrons', cad: 1.0, dano: 13, dispara: 'plasmaG', alcance: 11, patada: 1.5, a9: 1 },
  gluones: { fuerza: 1, n: 'Gluon Fusion', d: 'Makes a Higgs that decays into two photons', cad: 2.0, dano: 85, dispara: 'gluones', alcance: 14, patada: 3, a9: 1 },
  activador: { fuerza: 1, n: 'Neutron Activator', d: 'Marks hadrons that burst a few seconds later', cad: 0.28, dano: 90, dispara: 'activador', alcance: 14, patada: 0.6, a9: 1 },
  reactor: { fuerza: 1, n: 'Critical Reactor', d: 'A core that fires neutrons by itself', cad: 1.0, dano: 46, dispara: 'reactor', alcance: 9, patada: 1.5, a9: 1 },
  oscilador: { fuerza: 2, n: 'Neutrino Oscillator', d: 'Acts only on your target. Flavour depends on distance', cad: 0.95, dano: 0, dispara: 'oscilador', vel: 30, patada: 2.4, a9: 1 },
});
Object.assign(TECNICAS, {
  enfriamiento: { n: 'Stochastic Cooling', c: 'Cooling', d: 'Three passes push everything charged ahead into one line', cd: 11 },
  penning: { n: 'Penning Trap', c: 'Penning', d: 'A trap fills with antiprotons that hunt nucleons', cd: 16 },
  quench: { n: 'Quench', c: 'Quench', d: 'Cold helium slows everything around you. Long lock', cd: 26 },
  moderador: { n: 'Moderator', c: 'Moderator', d: 'Water that slows neutrons, yours included', cd: 9 },
});
// Filas en MEJORAS para que aplicaMejora y la pausa de piezas sepan ponerlas. No van en ACCESO. Solo llegan como premio o exclusiva.
for (const id of ORDEN9) { const A = ARMAS9[id], fam = A.tipo === 'tec' ? 4 : A.fam; if (!MEJORAS.some(q => q.id === A.pz)) MEJORAS.push(A.tipo === 'tec' ? { id: A.pz, fam, n: A.n, tec: id, ops: [] } : { id: A.pz, fam, n: A.n, inst: id, ops: [] }); }
// Ponerse un arma o una técnica en la partida en curso. Vale con las nuevas y con las de serie.
function equipa9(id) {
  if (typeof G === 'undefined' || !G || !G.J) return false; const J = G.J;
  if (INSTRUMENTOS[id]) { const f = INSTRUMENTOS[id].fuerza; J.inst[f] = id; J.cd = Math.min(J.cd, 0.1); if (a9().carga) A9.carga = null; return true; }
  if (TECNICAS[id]) { J.tec = id; J.tecCd = 0; return true; }
  return false;
}
function iconoArma9(id) { const A = ARMAS9[id]; return A && typeof PIEZA_ORDEN !== 'undefined' ? PIEZA_ORDEN.indexOf(A.pz) : -1; }
if (typeof window !== 'undefined') window.__arma = (id) => { const ok = equipa9(id); if (ok && INSTRUMENTOS[id]) { const f = INSTRUMENTOS[id].fuerza; G.J.fuerza = f; for (const ty of ['keydown', 'keyup']) window.dispatchEvent(new KeyboardEvent(ty, { key: String(f + 1) })); }      /* la fuerza elegida vive en principal.js: se cambia como con el teclado */ if (!ok) console.warn('arma desconocida', id, Object.keys(ARMAS9).join(' ')); return ok; };
// Lo que está en archivos que cargan después (interfaz.js y hud.js) se rellena cuando el guion entero ha corrido.
queueMicrotask(() => { try {
  for (const id of ORDEN9) { const A = ARMAS9[id];
    if (A.tipo === 'inst') { NOMBRE_CORTO[id] = A.c; INFO_ARMA[id] = A.ficha; if (!TAQUILLA[A.fam].ops.some(o => o.inst === id)) TAQUILLA[A.fam].ops.push({ inst: id, pz: A.pz }); }
    H_OBJ[id] = A.pz; }
} catch (e) { console.warn('armas9 registro', e); } });

// ---------- técnicas: se envuelve usaTecnica ----------
const TEC9 = {};
{ const _usa9 = usaTecnica; usaTecnica = function (E) { const J = G.J; if (TEC9[J.tec]) { const T = TECNICAS[J.tec]; J.tecCd = T.cd * J.m.tecCd; J.tTec = G.t; TEC9[J.tec](J, E || {}); return; } return _usa9(E); }; }

// =====================================================================
// F2. Cañón Cherenkov. Un electrón con β = 0,97 frena en el cristal. Mientras va más deprisa que la luz en el cristal (c/n, n = 1,5)
// deja una onda en cada punto, y la envolvente de las ondas es el cono. Daña lo que la envolvente toca. Se calcula con las ondas de verdad.
const CN9 = () => C_LUZ / 1.5, V0_CH = 33, K_CH = 0.75, RMAX_CH = 8;
DISPARA.cherenkov = function (J, I, bx, by) {
  a9().tiros.push({ k: 'cher', x0: bx, y0: by, ux: J.fx, uy: J.fy, t0: G.t, s: 0, x: bx, y: by, v: V0_CH, ond: [], dado: new Set(), umbral: 0, fin: false });
  SON9.cherenkov(bx, by); tiembla(0.8); efecto({ k: 'luz', x: bx, y: by, z: 0.9, dur: 0.12, col: AZULB9, r: 22, fz: 1.4, lf: 0.6 });
};
function pasoCher(c, dt) {
  const t = G.t, q = t - c.t0, cn = CN9();
  if (!c.fin) { c.v = V0_CH * Math.exp(-K_CH * q); c.s = V0_CH * (1 - Math.exp(-K_CH * q)) / K_CH; c.x = c.x0 + c.ux * c.s; c.y = c.y0 + c.uy * c.s;
    if (Math.abs(c.x) > LIM.x + 0.5 || c.y < LIM.y0 - 1 || c.y > LIM.y1 + 0.5 || c.v < 4) c.fin = true; }
  const sobre = !c.fin && c.v > cn;
  if (sobre) { const u = c.ond[c.ond.length - 1]; if (!u || t - u.t >= 0.025) c.ond.push({ x: c.x, y: c.y, t }); }
  else if (!c.umbral) { c.umbral = t; c.xu = c.x; c.yu = c.y; if (c.ond.length) { efecto({ k: 'onda', x: c.x, y: c.y, z: 0.9, r0: 3, r1: 26, dur: 0.4, col: AZUL9, gr: 1 }); texto(c.x, c.y + 0.6, 'too weak to make a pair', AZULB9); SON9.umbral(c.x, c.y); } }
  // la luz ya emitida sigue su camino aunque el electrón haya bajado del umbral
  for (const m of G.mon) { if (!vivo9(m) || c.dado.has(m.id)) continue; const r = R9(m);
    for (const o of c.ond) { const R = cn * (t - o.t); if (R > RMAX_CH + r) continue; if (Math.hypot(m.x - o.x, m.y - o.y) <= R + r * 0.8) { c.dado.add(m.id); pega9(m, 0, INSTRUMENTOS.cherenkov.dano, o.x, o.y); break; } } }
  return !(c.umbral && t - c.umbral > 0.5);
}
function pintaCher(c, t, dtR, P3) {
  const cn = CN9(), fade = c.umbral ? clamp(1 - (t - c.umbral) / 0.45, 0, 1) : 1;
  for (let i = 0; i < c.ond.length; i += 2) { const o = c.ond[i], R = cn * (t - o.t); if (R > RMAX_CH || R < 0.2) continue; const p = P3(o.x, o.y, 0.9); PIN.anillo(p[0], p[1], R * M.PXM, 1.4, AZUL9, 0.3 * (1 - R / RMAX_CH)); }
  const Ex = c.umbral ? c.xu : c.x, Ey = c.umbral ? c.yu : c.y, E = P3(Ex, Ey, 0.9);
  // el cono: las dos rectas tangentes desde el electrón a la onda más vieja que aún se ve
  let o0 = null; for (const o of c.ond) { if (cn * (t - o.t) <= RMAX_CH) { o0 = o; break; } }
  if (o0 && fade > 0) { const D = Math.hypot(Ex - o0.x, Ey - o0.y), R0 = cn * (t - o0.t);
    if (D > R0 + 0.3) { const al = Math.asin(R0 / D), Lt = Math.sqrt(D * D - R0 * R0), ba = Math.atan2(-c.uy, -c.ux), puntas = [];
      for (const sg of [-1, 1]) { const a = ba + sg * al, Q = P3(Ex + Math.cos(a) * Lt, Ey + Math.sin(a) * Lt, 0.9); puntas.push(Q);
        fxBanda(E[0], E[1], Q[0], Q[1], 6, AZUL9, 0.7 * fade); PIN.linea(E[0], E[1], Q[0], Q[1], 2.4, [0.6, 0.85, 1], 0.95 * fade, 2);      /* el frente de onda de Cherenkov es una pared de luz, no un trazo */
        if (SUENA && azarV() < dtR * 70 * fade) { const u = azarV(), px = E[0] + (Q[0] - E[0]) * u, py = E[1] + (Q[1] - E[1]) * u, ln = Math.hypot(Q[0] - E[0], Q[1] - E[1]) || 1, nx = -(Q[1] - E[1]) / ln * sg, ny = (Q[0] - E[0]) / ln * sg, ang = Math.atan2(ny, nx) * 1;
          G.part.push({ x: px + CX, y: py + CY, vx: Math.cos(ang) * 120 - (Q[0] - E[0]) / ln * 40, vy: Math.sin(ang) * 120 - (Q[1] - E[1]) / ln * 40, g: 0, v: 0.28, t: 0, c0: BLANCO, c1: AZUL9, tam: 1 }); } }
      for (let k = 1; k <= 4; k++) { const w = k / 5, a = ba + (w * 2 - 1) * al * 0.9, Q = P3(Ex + Math.cos(a) * Lt * 0.92, Ey + Math.sin(a) * Lt * 0.92, 0.9); PIN.linea(E[0], E[1], Q[0], Q[1], 1, AZUL9, 0.4 * fade, 9); }
      { const qx = (puntas[0][0] + puntas[1][0]) / 2, qy = (puntas[0][1] + puntas[1][1]) / 2, Lc = Math.hypot(qx - E[0], qy - E[1]) || 1, hw = Math.hypot(puntas[0][0] - puntas[1][0], puntas[0][1] - puntas[1][1]) / 2; fxConoRelleno(E[0], E[1], (qx - E[0]) / Lc, (qy - E[1]) / Lc, Lc, Math.atan2(hw, Lc), -1, AZUL9, 0.85 * fade); fxConoRelleno(E[0], E[1], (qx - E[0]) / Lc, (qy - E[1]) / Lc, Lc * 0.9, Math.atan2(hw, Lc) * 0.8, -1, [0.6, 0.85, 1], 0.35 * fade); }      // D914b: el cono de Cherenkov es luz azul rellena, con el borde más vivo
      const mx = (puntas[0][0] + puntas[1][0] + E[0]) / 3, my = (puntas[0][1] + puntas[1][1] + E[1]) / 3; PIN.mancha(mx, my, 30, 24, AZUL9, 0.18 * fade, 1.6); foco(mx + CX, my + CY, 40, AZUL9, 0.9 * fade, 0.35 * fade); } }
  if (!c.fin || !c.umbral) { const vis = clamp(c.v / 30, 0.3, 1), cola = P3(c.x - c.ux * 1.6 * vis, c.y - c.uy * 1.6 * vis, 0.9);
    { const L = Math.hypot(E[0] - cola[0], E[1] - cola[1]) || 1; fxCometa(E[0], E[1], (E[0] - cola[0]) / L, (E[1] - cola[1]) / L, L + 6, 4.5, AZULB9, 0.9, { chispas: 0.4 }); } PIN.mancha(E[0], E[1], 14, 12, AZUL9, 0.95, 1.8);      /* el electrón con cuerpo */ foco(E[0] + CX, E[1] + CY, 22, AZUL9, 1.1, 0.4); }
  else if (fade > 0) PIN.mancha(E[0], E[1], 6, 5, AZUL9, 0.6 * fade, 1.6);
}

// =====================================================================
// G1. Cuerda de color. El primer hadrón que agarras queda atado al hadrón más cercano. La cuerda tira con fuerza constante, como el tubo de color,
// y duele más cuanto más larga. Si pasa del tope o del tiempo, se rompe y nace un par de quark y antiquark: dos chorros de piones.
const MAX_CUERDA = 9.5;
DISPARA.cuerda = function (J, I, bx, by) {
  const A = a9(), al = I.alcance * J.m.alcG, an = Math.atan2(J.fy, J.fx); let a = null, bd = 1e9;
  for (const m of G.mon) { if (!vivo9(m) || !hadron9(m)) continue; const dx = m.x - J.x, dy = m.y - J.y, d = Math.hypot(dx, dy) || 0.01; if (d > al + R9(m)) continue; let da = Math.abs(Math.atan2(dy, dx) - an); if (da > Math.PI) da = 6.283 - da; if (da > 0.65 && d > 1.4) continue; const v = d + da * 3; if (v < bd) { bd = v; a = m; } }
  SON9.agarra(J.x, J.y);
  if (!a) { G.latigos.push({ t0: G.t, fx: J.fx, fy: J.fy, al, obj: [] }); return; }
  const usados = new Set(); for (const c of A.cuerdas) { usados.add(c.a); usados.add(c.b); }
  const b = cerca9(a.x, a.y, 8, (m) => hadron9(m) && !usados.has(m.id), a);
  G.latigos.push({ t0: G.t, fx: J.fx, fy: J.fy, al, obj: [{ x: a.x, y: a.y, z: a.z || 0, n: TIPOS[a.t].q || 3, mata: false }] });
  pega9(a, 1, I.dano * 0.5, J.x, J.y); tiembla(1.2);
  if (!b || a.muerto) { if (!a.muerto) texto(a.x, a.y + 1.6, 'nothing to tie it to', [0.6, 0.66, 0.75]); return; }
  if (A.cuerdas.length >= 2) A.cuerdas.shift().fin = true;
  A.cuerdas.push({ a: a.id, b: b.id, t0: G.t, tick: G.t, xa: a.x, ya: a.y, xb: b.x, yb: b.y, tens: 0 });
  efecto({ k: 'onda', x: a.x, y: a.y, z: 0.9, r0: 4, r1: 22, dur: 0.3, col: QG, gr: 2 }); efecto({ k: 'onda', x: b.x, y: b.y, z: 0.9, r0: 4, r1: 22, dur: 0.3, col: QG, gr: 2 });
};
function pasoCuerdas(dt) {
  const A = a9(), t = G.t, J = G.J;
  for (const c of A.cuerdas) { if (c.fin) continue; const a = G.mon.find(m => m.id === c.a), b = G.mon.find(m => m.id === c.b);
    if (!a || !b || a.muerto || b.muerto) { c.fin = true; c.suelta = t; if (a) { c.xa = a.x; c.ya = a.y; } if (b) { c.xb = b.x; c.yb = b.y; } continue; }
    let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01; const ux = dx / d, uy = dy / d, ed = t - c.t0;
    c.tens = clamp(d / MAX_CUERDA, 0, 1);
    // tira con fuerza constante: los dos se acercan a 1,6 m/s, y no más cerca que tocarse
    if (d > R9(a) + R9(b) + 0.3) { const v = 1.6 * dt; if (!jefe9(a)) { a.x += ux * v; a.y += uy * v; } if (!jefe9(b)) { b.x -= ux * v; b.y -= uy * v; } }
    c.xa = a.x; c.ya = a.y; c.xb = b.x; c.yb = b.y;
    if (t - c.tick >= 0.2) { c.tick = t; const dps = 14 + 6 * d; pega9(a, 1, dps * 0.2, b.x, b.y); pega9(b, 1, dps * 0.2, a.x, a.y); SON9.tension((a.x + b.x) / 2, (a.y + b.y) / 2, c.tens); }
    if (d > MAX_CUERDA || ed > 3.2) rompeCuerda(c, a, b); }
  A.cuerdas = A.cuerdas.filter(c => !c.fin || (c.suelta && t - c.suelta < 0.25));
}
function rompeCuerda(c, a, b) {
  const A = a9(), x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, an = Math.atan2(b.y - a.y, b.x - a.x); c.fin = true; c.rota = G.t;
  G.parada = Math.max(G.parada, 0.08); tiembla(3); SON9.rompe(x, y);
  A.fx.push({ k: 'rompe', x, y, an, t0: G.t, dur: 0.6, xa: a.x, ya: a.y, xb: b.x, yb: b.y });
  efecto({ k: 'luz', x, y, z: 0.9, dur: 0.25, col: [0.8, 1, 0.85], r: 40, fz: 2.2, lf: 0.8 }); efecto({ k: 'onda', x, y, z: 0.9, r0: 6, r1: 70, dur: 0.45, col: QG, gr: 3 });
  // nace un quark y un antiquark donde se rompe: salen piones hacia los dos lados
  for (const sg of [-1, 1]) { const ux = Math.cos(an) * sg, uy = Math.sin(an) * sg;
    for (const m of G.mon) { if (!vivo9(m) || !hadron9(m)) continue; const dx = m.x - x, dy = m.y - y, s = dx * ux + dy * uy; if (s < 0 || s > 7.5) continue; if (Math.abs(dx * uy - dy * ux) > R9(m) + 0.6 + s * 0.25) continue; pega9(m, 1, 22, x, y); m.kx += ux * 6; m.ky += uy * 6; } }
}
function pintaCuerdas(t, dtR, P3) {
  const A = a9();
  for (const c of A.cuerdas) { const a = P3(c.xa, c.ya, 0.9), b = P3(c.xb, c.yb, 0.9), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, ed = t - c.t0;
    const sale = clamp(ed / 0.12, 0, 1), k = c.suelta ? clamp(1 - (t - c.suelta) / 0.25, 0, 1) : 1, te = c.tens, amp = 0.5 + 3.2 * te * te, n = 12;
    const pt = (u) => { const o = Math.sin(u * Math.PI) * Math.sin(u * 13 - t * (30 + 50 * te)) * amp; return [a[0] + (b[0] - a[0]) * u * sale + nx * o, a[1] + (b[1] - a[1]) * u * sale + ny * o]; };
    { const e = pt(1); fxRelleno(a[0], a[1], e[0], e[1], 11 + 3 * te, QG, (0.55 + 0.35 * te) * k); }      // D913b: el tubo de color relleno, de grosor fijo
    let p0 = pt(0); for (let i = 1; i <= n; i++) { const p1 = pt(i / n); fxBanda(p0[0], p0[1], p1[0], p1[1], 7 + 2 * te, QG, (0.75 + 0.35 * te) * k); PIN.linea(p0[0], p0[1], p1[0], p1[1], 2.6 + te, [0.85, 1, 0.9], k, 1.8); for (const sg of [-1, 1]) PIN.linea(p0[0] + nx * 7 * sg, p0[1] + ny * 7 * sg, p1[0] + nx * 7 * sg, p1[1] + ny * 7 * sg, 1, mezcla(QG, BLANCO, 0.3), (0.35 + 0.4 * te) * k, 2); p0 = p1; }      // el tubo de color tiene grosor fijo y paredes. No adelgaza al estirarse, por eso su energía crece con el largo
    for (let i = 0; i < 6; i++) { const u = ((t * (1.2 + te) + i / 6) % 1), uu = i % 2 ? 1 - u : u, p = pt(uu * sale), col = [QR, QG, QB][i % 3]; PIN.mancha(p[0], p[1], 8, 8, col, 0.9 * k, 1.4); PIN.mancha(p[0], p[1], 3, 3, BLANCO, 0.9 * k, 1.2); }
    for (const q of [a, b]) { PIN.mancha(q[0], q[1], 9 + 6 * te, 9 + 6 * te, QG, 0.5 * k, 1.6); PIN.anillo(q[0], q[1], 6 + 3 * Math.sin(t * 20), 1.2, [0.8, 1, 0.85], 0.7 * k); }
    foco((a[0] + b[0]) / 2 + CX, (a[1] + b[1]) / 2 + CY, 14 + 10 * te, QG, (0.6 + 0.8 * te) * k, 0.3, b[0] + CX, b[1] + CY);
    // el medidor de tensión, de verde a rojo
    if (!c.suelta) { const mx = (a[0] + b[0]) / 2, my = Math.min(a[1], b[1]) - 30, w = 26, col = mezcla(QG, ROJO9, te); PIN.linea(mx - w / 2, my, mx + w / 2, my, 4, [0.05, 0.06, 0.1], 0.8, 1); PIN.linea(mx - w / 2, my, mx - w / 2 + w * te, my, 2.5, col, 1, 2.2);
      if (SUENA && te > 0.55 && azarV() < dtR * 40 * te) { const p = pt(azarV()); chispas(p[0] + CX, p[1] + CY, 1, BLANCO, QG, 40, 120, -Math.PI / 2, 1.5, 120, 0.3); } } }
}

// =====================================================================
// F3. Producción de pares. Un fotón por encima de 1,022 MeV pasa junto a algo con carga y masa y se parte en electrón y positrón.
// En el imán del detector giran a lados contrarios, cada vez más cerrado porque frenan (r = p / qB). El positrón acaba en dos fotones de 511 keV.
DISPARA.pares = function (J, I, bx, by) {
  a9().tiros.push({ k: 'gam', x0: bx, y0: by, x: bx, y: by, ux: J.fx, uy: J.fy, t0: G.t, vida: 0.85 });
  SON9.gamma(bx, by); tiembla(0.6);
};
function pasoGam(s, dt) {
  const t = G.t, v = C_LUZ, nx = s.x + s.ux * v * dt, ny = s.y + s.uy * v * dt;
  let hit = null; for (const m of G.mon) { if (!vivo9(m) || !convierte9(m)) continue; if (distSeg(m.x, m.y, s.x, s.y, nx, ny) < R9(m) + 0.7) { hit = m; break; } }
  let obj = null; if (!hit) for (const o of G.objetos) { if (o.fuera) continue; if (distSeg(o.x, o.y, s.x, s.y, nx, ny) < 1.1) { obj = o; break; } }
  s.x = nx; s.y = ny;
  if (hit || obj) { const cx = hit ? hit.x - s.ux * R9(hit) * 0.6 : s.x, cy = hit ? hit.y - s.uy * R9(hit) * 0.6 : s.y; convierte(cx, cy, Math.atan2(s.uy, s.ux)); if (hit) pega9(hit, 0, 28, cx, cy); else obj.golpe = t; return false; }
  if (t - s.t0 > s.vida || Math.abs(s.x) > LIM.x + 1 || s.y < LIM.y0 - 1.5 || s.y > LIM.y1 + 1) { efecto({ k: 'onda', x: s.x, y: s.y, z: 0.9, r0: 2, r1: 12, dur: 0.25, col: AMBAR, gr: 1 }); return false; }
  return true;
}
function convierte(x, y, ang) {
  const A = a9(); G.parada = Math.max(G.parada, 0.06); G.destello = Math.max(G.destello, 0.35); tiembla(2.4); SON9.par(x, y);
  A.fx.push({ k: 'estrella', x, y, z: 0.9, t0: G.t, dur: 0.28, col: BLANCO, L: 18 }); A.fx.push({ k: 'campo', x, y, t0: G.t, dur: 2.6 });
  efecto({ k: 'onda', x, y, z: 0.9, r0: 3, r1: 44, dur: 0.45, col: [1, 0.85, 0.5], gr: 2 }); efecto({ k: 'luz', x, y, z: 0.9, dur: 0.2, col: AMBAR, r: 36, fz: 2, lf: 0.7 });
  for (const sg of [1, -1]) A.tiros.push({ k: 'lep', sg, x, y, a: ang + sg * 0.18, v0: 15, v: 15, t0: G.t, col: sg > 0 ? [0.45, 0.7, 1] : [1, 0.38, 0.32], dado: {}, cam: [], tb: 0 });
}
function pasoLep(p, dt) {
  const t = G.t, q = t - p.t0, A = a9(); p.v = p.v0 * Math.exp(-1.1 * q); const w = 2.2 + 7 * (1 - p.v / p.v0);      // menos impulso, radio más pequeño, gira más deprisa
  p.a += p.sg * w * dt; p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt; p.x = clamp(p.x, -LIM.x, LIM.x); p.y = clamp(p.y, LIM.y0, LIM.y1);
  p.cam.push([p.x, p.y]); if (p.cam.length > 26) p.cam.shift();
  if (t - p.tb > 0.035) { p.tb = t; A.burb.push({ x: p.x, y: p.y, t0: t, col: p.col, g: (A.burb.length % 3) ? 1 : 2 }); }
  for (const m of G.mon) { if (!vivo9(m) || !carga9(m)) continue; if (Math.hypot(m.x - p.x, m.y - p.y) < R9(m) + 0.4 && t - (p.dado[m.id] || -9) > 0.45) { p.dado[m.id] = t; pega9(m, 0, INSTRUMENTOS.pares.dano * (jefe9(m) ? 0.35 : 1), p.x - Math.cos(p.a), p.y - Math.sin(p.a)); } }
  if (p.v < 1.6) { if (p.sg < 0) { const an = azar() * 6.283; rayosGamma(p.x, p.y, Math.cos(an), Math.sin(an), null); SON9.ping(p.x, p.y); efecto({ k: 'aniq', x: p.x, y: p.y, z: 0.9, dur: 0.45, r: 1 }); texto(p.x, p.y + 0.8, 'two flashes of light', BLANCO); tiembla(1.5); }
    else efecto({ k: 'onda', x: p.x, y: p.y, z: 0.9, r0: 2, r1: 12, dur: 0.3, col: p.col, gr: 1 }); return false; }
  return true;
}
function pintaGam(s, t, P3) {
  const d = (t - s.t0) * C_LUZ, tl = Math.max(0, d - 4.5), H = P3(s.x, s.y, 0.9), T0 = P3(s.x0 + s.ux * tl, s.y0 + s.uy * tl, 0.9), L = Math.hypot(H[0] - T0[0], H[1] - T0[1]) || 1, ux = (H[0] - T0[0]) / L, uy = (H[1] - T0[1]) / L;
  let p0 = null; for (let q = 0; q <= L; q += 2) { const o = Math.sin(q / 11 * 6.283 - t * 45) * 4.5 * Math.min(1, q / 8, (L - q) / 6 + 0.3), p = [T0[0] + ux * q - uy * o, T0[1] + uy * q + ux * o]; if (p0) { PIN.linea(p0[0], p0[1], p[0], p[1], 2.4, [1, 0.9, 0.6], 0.95, 2.4); } p0 = p; }      // un fotón dibujado como onda, la forma de los diagramas de Feynman
  fxCometa(H[0], H[1], ux, uy, L, 4.5, AMBAR, 0.7, { chispas: 0.3 }); PIN.mancha(H[0], H[1], 14, 13, AMBAR, 0.9, 1.8); PIN.mancha(H[0], H[1], 5, 5, BLANCO, 1, 1.2); foco(H[0] + CX, H[1] + CY, 30, AMBAR, 1.1, 0.45, T0[0] + CX, T0[1] + CY);      /* el fotón gamma con cuerpo y onda gruesa */
}
function pintaLep(p, t, P3) {
  const n = p.cam.length; let a = null; for (let i = Math.max(0, n - 22); i < n; i++) { const b = P3(p.cam[i][0], p.cam[i][1], 0.9); if (a) { const w = (i - n + 22) / 22; fxBanda(a[0], a[1], b[0], b[1], 1.5 + 4.5 * w, p.col, 0.85 * w); PIN.linea(a[0], a[1], b[0], b[1], 1 + 1.2 * w, mezcla(p.col, BLANCO, 0.5), w, 1.6); } a = b; }      /* la espiral del electrón y del positrón con cuerpo que se afila hacia atrás */
  const H = P3(p.x, p.y, 0.9); PIN.mancha(H[0], H[1], 16, 15, p.col, 1, 1.6); PIN.mancha(H[0], H[1], 5, 5, BLANCO, 1, 1.2); foco(H[0] + CX, H[1] + CY, 26, p.col, 1.1, 0.45);
}

// =====================================================================
// W1. Oscilador de neutrinos. Sale como neutrino muónico, como en un haz de acelerador, y cambia de sabor con la distancia.
// Pμ = cos²φ y el resto se reparte entre tau y electrón, con φ = π L / 18 m. Al chocar se elige el sabor al azar con esas probabilidades.
const LOSC9 = 18;
function sabores9(L) { const s2 = Math.sin(Math.PI * L / LOSC9) ** 2; return [0.2 * s2, 1 - s2, 0.8 * s2]; }      // electrón, muon, tau
DISPARA.oscilador = function (J, I, bx, by) {
  const A = a9(), ax = A.E ? A.E.apx : J.x + J.fx * 8, ay = A.E ? A.E.apy : J.y + J.fy * 8, tg = cerca9(ax, ay, 2.6, (m) => !m.muerto);
  let tx = tg ? tg.x : ax, ty = tg ? tg.y : ay; const d = Math.hypot(tx - bx, ty - by) || 1; if (d < 1.5) { tx = bx + J.fx * 2; ty = by + J.fy * 2; }
  const L = Math.hypot(tx - bx, ty - by) || 1;
  A.tiros.push({ k: 'nu', x0: bx, y0: by, x: bx, y: by, ux: (tx - bx) / L, uy: (ty - by) / L, L, tx, ty, tg: tg ? tg.id : 0, t0: G.t, vistos: {} });
  SON9.neutrino(bx, by);
};
function pasoNu(s, dt) {
  const t = G.t, v = INSTRUMENTOS.oscilador.vel, d = Math.min(s.L, (t - s.t0) * v); s.x = s.x0 + s.ux * d; s.y = s.y0 + s.uy * d;
  for (const m of G.mon) { if (m.muerto || m.id === s.tg || s.vistos[m.id]) continue; if (Math.hypot(m.x - s.x, m.y - s.y) < R9(m) + 0.2) { s.vistos[m.id] = 1; efecto({ k: 'onda', x: m.x, y: m.y, z: 0.9, r0: 3, r1: 14, dur: 0.25, col: GRIS, gr: 1 }); } }      // lo atraviesa todo sin tocarlo
  if (d < s.L) return true;
  let m = G.mon.find(q => q.id === s.tg && !q.muerto); if (m && Math.hypot(m.x - s.x, m.y - s.y) > 2.4 + R9(m)) m = null; if (!m) m = cerca9(s.x, s.y, 1.4, (q) => !q.muerto);
  if (!m) { efecto({ k: 'onda', x: s.x, y: s.y, z: 0.9, r0: 2, r1: 16, dur: 0.3, col: VIOL, gr: 1 }); texto(s.x, s.y + 0.6, 'passed through', [0.6, 0.66, 0.75]); return false; }
  const P = sabores9(s.L), r = azar(), sab = r < P[0] ? 0 : r < P[0] + P[1] ? 1 : 2; G.parada = Math.max(G.parada, 0.07); tiembla(2.6);
  efecto({ k: 'w', x: m.x, y: m.y, dur: 0.8 }); texto(m.x, m.y + 2.2, ['electron type', 'muon type', 'tau type'][sab], [CIAN, AMAR, ROSA][sab]); SON9.sabor(m.x, m.y, sab);
  if (efectoW(m)) transforma(m, { x: s.x, y: s.y });
  const x = m.x, y = m.y, A = a9();
  if (sab === 0) {      // el electrón da una cascada corta
    for (const o of G.mon) { if (!vivo9(o) || !carga9(o)) continue; if (Math.hypot(o.x - x, o.y - y) < 3 + R9(o)) pega9(o, 0, 34, x, y); }
    for (let i = 0; i < 9; i++) { const a = Math.atan2(s.uy, s.ux) + (i - 4) * 0.22 + (azarV() - 0.5) * 0.2, l = 1.5 + azarV() * 2; A.fx.push({ k: 'traza', x0: x, y0: y, x1: x + Math.cos(a) * l, y1: y + Math.sin(a) * l, col: CIAN, w: 1.5, t0: G.t, dur: 0.4 }); }
    efecto({ k: 'onda', x, y, z: 0.9, r0: 6, r1: 3 * M.PXM, dur: 0.35, col: CIAN, gr: 2 }); }
  else if (sab === 1) {      // el muon atraviesa la sala en línea recta
    const L = pared9(x, y, s.ux, s.uy); enLinea9(x, y, s.ux, s.uy, L, 0.5, (o) => { if (carga9(o)) pega9(o, 0, 40, x, y); });
    A.fx.push({ k: 'traza', x0: x, y0: y, x1: x + s.ux * L, y1: y + s.uy * L, col: AMAR, w: 2.5, t0: G.t, dur: 0.55 }); }
  else {      // el tau vuela un palmo y se rompe en piones
    const ex = x + s.ux * 3, ey = y + s.uy * 3; A.fx.push({ k: 'traza', x0: x, y0: y, x1: ex, y1: ey, col: ROSA, w: 2.5, t0: G.t, dur: 0.5 });
    for (let i = -1; i <= 1; i++) { const a = Math.atan2(s.uy, s.ux) + i * 0.45, ux = Math.cos(a), uy = Math.sin(a); A.fx.push({ k: 'traza', x0: ex, y0: ey, x1: ex + ux * 5, y1: ey + uy * 5, col: ROSA_P, w: 1.6, t0: G.t + 0.08, dur: 0.45 });
      enLinea9(ex, ey, ux, uy, 5, 0.5, (o) => { if (hadron9(o)) pega9(o, 1, 26, ex, ey); }); }
    efecto({ k: 'luz', x: ex, y: ey, z: 0.9, dur: 0.2, col: ROSA, r: 30, fz: 1.6, lf: 0.6 }); }
  return false;
}
function pintaNu(s, t, P3) {      // un paquete de onda con cuerpo. Envolvente rellena del color de la mezcla, tres cintas de sabor cuyo grosor es su probabilidad, cabeza y luz en el suelo
  const d = Math.min(s.L, (t - s.t0) * INSTRUMENTOS.oscilador.vel), P = sabores9(d), H = P3(s.x, s.y, 0.9), tl = Math.max(0, d - 5), T0 = P3(s.x0 + s.ux * tl, s.y0 + s.uy * tl, 0.9), L = Math.hypot(H[0] - T0[0], H[1] - T0[1]) || 1, ux = (H[0] - T0[0]) / L, uy = (H[1] - T0[1]) / L, nx = -uy, ny = ux;
  const COL = [CIAN, AMAR, ROSA], cm = [0, 1, 2].map(i => CIAN[i] * P[0] + AMAR[i] * P[1] + ROSA[i] * P[2]), dom = COL[P.indexOf(Math.max(...P))];
  { const g0 = P3(s.x0 + s.ux * tl, s.y0 + s.uy * tl, 0), g1 = P3(s.x, s.y, 0); for (let u = 0; u <= 1.001; u += 0.2) PIN.sombra(g0[0] + (g1[0] - g0[0]) * u, g0[1] + (g1[1] - g0[1]) * u, 9 + 5 * u, 4 + 2 * u, 0.28); }
  fxRelleno(T0[0], T0[1], H[0], H[1], 8, cm, 0.5, L / 4);      // la envolvente
  for (let f = 0; f < 3; f++) { if (P[f] < 0.02) continue; let p0 = null; for (let q = 0; q <= L + 0.1; q += 5) { const env = Math.pow(Math.sin(Math.PI * Math.min(1, q / L) * 0.5 + 0.0001), 0.6), o = Math.sin(q * 0.16 - t * 16 + f * 2.094) * 7 * env, p = [T0[0] + ux * q + nx * o, T0[1] + uy * q + ny * o];
      if (p0) { const lx = p[0] - p0[0], ly = p[1] - p0[1], ll = Math.hypot(lx, ly) || 1; PIN.efectoR((p0[0] + p[0]) / 2, (p0[1] + p[1]) / 2, lx / ll, ly / ll, ll / 2 + 1.2, 1.3 + 3.6 * P[f], COL[f], (0.45 + 0.55 * P[f]) * Math.min(1, q / 14), 6, 0.2, 0.7, 0); }
      p0 = p; } }      // el grosor de cada cinta es la probabilidad de ese sabor
  fxCometa(H[0], H[1], ux, uy, Math.min(L, 50), 9, cm, 1, { chispas: 0.5 }); PIN.anilloVivo(H[0], H[1], 10 + 2 * Math.sin(t * 20), 1.6, mezcla(dom, BLANCO, 0.3), 0.85);
  PIN.mancha(H[0], H[1], 18, 18, dom, 0.45, 1.6); foco(H[0] + CX, H[1] + CY, 24, cm, 1.1, 0.35, T0[0] + CX, T0[1] + CY);
  // la barrita de sabores
  const w = 30, y = H[1] - 20; let x = H[0] - w / 2; PIN.linea(x - 2, y, x + w + 2, y, 7, [0.04, 0.05, 0.09], 0.8, 1); for (let f = 0; f < 3; f++) { const l = w * P[f]; if (l > 0.5) PIN.linea(x, y, x + l, y, 4, COL[f], 1, 1.6); x += l; }
}

// =====================================================================
// G3. Fisión en cadena. Un neutrón lento. Contra un núcleo pesado lo parte en dos trozos con carga que se repelen y suelta dos o tres neutrones nuevos.
// Contra un hadrón cualquiera es un golpe de la fuerte que atraviesa hasta tres. Con el moderador los neutrones van lentos y parten mejor.
DISPARA.fision = function (J, I, bx, by) { a9().tiros.push(neutron9(bx, by, J.fx, J.fy, 11, 1.9, 0, 'arma')); SON9.neutron(bx, by); tiembla(0.7); };
function neutron9(x, y, ux, uy, v, vida, gen, de) { return { k: 'neu', x, y, ux, uy, v, vida, gen, de, t0: G.t, pasa: de === 'arma' ? 3 : 1, no: {}, fase: azarV() * 6, termico: false }; }
function pasoNeu(s, dt) {
  const t = G.t; for (const z of a9().zonas) if (z.k === 'agua' && Math.hypot(s.x - z.x, s.y - z.y) < z.r) { if (!s.termico) { s.termico = true; s.v = Math.min(s.v, 4.5); s.vida += 1.5; } }      // el agua lo frena: neutrón térmico
  const nx = s.x + s.ux * s.v * dt, ny = s.y + s.uy * s.v * dt;
  for (const m of G.mon) { if (!vivo9(m) || s.no[m.id] || !hadron9(m)) continue; if (distSeg(m.x, m.y, s.x, s.y, nx, ny) < R9(m) + 0.3) { s.no[m.id] = 1;
      if (fisil9(m) && s.de !== 'activa') { parte9(m, s); return false; }
      if (s.de === 'activa') { activa9(m, s); return false; }
      pega9(m, 1, (s.de === 'reactor' ? INSTRUMENTOS.reactor.dano : INSTRUMENTOS.fision.dano) * (s.termico ? 1.4 : 1), s.x, s.y); m.kx += s.ux * 4; m.ky += s.uy * 4; if (--s.pasa <= 0) return false; } }
  s.x = nx; s.y = ny; if (t - s.t0 > s.vida || Math.abs(s.x) > LIM.x + 1 || s.y < LIM.y0 - 1.5 || s.y > LIM.y1 + 1) return false;
  return true;
}
function parte9(m, s) {
  const A = a9(), x = m.x, y = m.y, an = Math.atan2(s.uy, s.ux) + Math.PI / 2 + (azar() - 0.5) * 0.6;
  pega9(m, 1, 85 * (s.termico ? 1.25 : 1), s.x, s.y); A.fis = G.t - A.tFis < 2.5 ? A.fis + 1 : 1; A.tFis = G.t;
  G.parada = Math.max(G.parada, 0.07); G.destello = Math.max(G.destello, 0.45); tiembla(4); SON9.fision(x, y);
  A.fx.push({ k: 'fis', x, y, an, t0: G.t, dur: 0.6, r: R9(m) }); efecto({ k: 'onda', x, y, z: 0.9, r0: 10, r1: 120, dur: 0.5, col: [0.75, 1, 0.8], gr: 3 }); efecto({ k: 'luz', x, y, z: 1, dur: 0.3, col: [0.8, 1, 0.85], r: 70, fz: 2.6, lf: 0.9 });
  texto(x, y + 3, A.fis > 1 ? 'fission x' + A.fis : 'fission', [0.75, 1, 0.8]);
  for (const sg of [-1, 1]) A.tiros.push({ k: 'frag', x: x + Math.cos(an) * sg * 1.2, y: y + Math.sin(an) * sg * 1.2, ux: Math.cos(an) * sg, uy: Math.sin(an) * sg, v: 15, t0: G.t, no: { [m.id]: 1 } });      // los dos trozos se repelen por su carga
  if (s.gen < 4) { const n = 2 + (azar() < 0.5 ? 1 : 0), usados = new Set([m.id]);
    for (let i = 0; i < n; i++) { const o = cerca9(x, y, 14, (q) => fisil9(q) || hadron9(q), usados); let a = azar() * 6.283; if (o) { usados.add(o.id); a = Math.atan2(o.y - y, o.x - x); }
      const nn = neutron9(x + Math.cos(a) * (R9(m) + 0.4), y + Math.sin(a) * (R9(m) + 0.4), Math.cos(a), Math.sin(a), 12, 1.4, s.gen + 1, 'cadena'); nn.no[m.id] = 1; A.tiros.push(nn); } }
}
function pasoFrag(f, dt) {
  const t = G.t, q = t - f.t0; f.v = 15 * Math.exp(-2.4 * q); f.x += f.ux * f.v * dt; f.y += f.uy * f.v * dt;
  for (const m of G.mon) { if (!vivo9(m) || f.no[m.id]) continue; if (Math.hypot(m.x - f.x, m.y - f.y) < R9(m) + 0.5) { f.no[m.id] = 1; golpeBruto(m, 30, f.x - f.ux, f.y - f.uy); } }
  return q < 1.2;
}
function pintaNeu(s, t, P3) {
  const w = Math.sin((t - s.t0) * 14 + s.fase) * 0.2, H = P3(s.x - s.uy * w, s.y + s.ux * w, 0.9), C = P3(s.x - s.ux * 1.2, s.y - s.uy * 1.2, 0.9), r = s.de === 'activa' ? 4 : 6;
  { const L = Math.hypot(H[0] - C[0], H[1] - C[1]) || 1; fxCometa(H[0], H[1], (H[0] - C[0]) / L, (H[1] - C[1]) / L, L, r * 0.8, [0.45, 1, 0.55], s.termico ? 0.35 : 0.6); }      /* el neutrón es una bola gris sin carga con estela verde de la fuerte */
  PIN.mancha(H[0], H[1], r + 8, r + 7, [0.45, 1, 0.55], s.termico ? 0.3 : 0.5, 1.8); PIN.sombra(H[0], H[1] + 14, r + 2, 3, 0.35); PIN.disco(H[0], H[1], r * 0.9, [0.6, 0.62, 0.68], 1); PIN.mancha(H[0] - 1.5, H[1] - 2, 3, 3, BLANCO, 0.9, 1.2);
  if (s.termico) PIN.anillo(H[0], H[1], r + 3, 1, AZULB9, 0.6);
}
function pintaFrag(f, t, P3) { const k = clamp((t - f.t0) / 1.2, 0, 1), H = P3(f.x, f.y, 0.9), C = P3(f.x - f.ux * 2.2, f.y - f.uy * 2.2, 0.9), col = mezcla([1, 0.95, 0.7], [0.75, 0.2, 0.08], k);
  { const L = Math.hypot(H[0] - C[0], H[1] - C[1]) || 1; fxCometa(H[0], H[1], (H[0] - C[0]) / L, (H[1] - C[1]) / L, L, 6, col, 0.9 * (1 - k * 0.5), { chispas: 0.5 * (1 - k) }); }      /* los trozos de la fisión salen al rojo y se enfrían */
  PIN.mancha(H[0], H[1], 16, 14, col, 0.9 * (1 - k * 0.6), 1.6); PIN.disco(H[0], H[1], 5, col, 1); foco(H[0] + CX, H[1] + CY, 20, NARANJA, 1.2 * (1 - k), 0.4); }

// =====================================================================
// F1. Láser de electrones libres. Mantienes y el ondulador se monta delante, imán a imán. Los electrones ondulan, se juntan en rodajas
// y la ganancia crece como una exponencial. A los 1,1 s sale el rayo de rayos X a la velocidad de la luz del juego y atraviesa todo lo que tiene carga.
const T_FEL = 0.5, N_IMAN = 10;
DISPARA.fel = function (J) { const A = a9(); if (A.carga) return; A.carga = { k: 'fel', t0: G.t, sonado: 0 }; J.cd = 99; J.tTiro = -9; SON9.carga(T_FEL); };
function pasoCarga(dt, E) {
  const A = a9(), J = G.J, c = A.carga; if (!c) return;
  if (G.fin || !J.apreta || J.fuerza !== 0 || J.inst[0] !== 'fel') { A.carga = null; J.cd = Math.min(J.cd, 0.15); if (!G.fin) SON9.corta(); return; }
  const ed = G.t - c.t0; while (c.sonado < N_IMAN && ed > 0.06 + c.sonado * 0.05) { SON9.iman(c.sonado); c.sonado++; }
  if (ed >= T_FEL) { A.carga = null; const b = boca9(J); disparaFel(J, b[0], b[1]); J.cd = 0.35; J.tTiro = G.t; J.kTiro = 0; J.retro = 1; J.patada = 6; }
}
function disparaFel(J, bx, by) {
  const A = a9(), ux = J.fx, uy = J.fy, Lp = pared9(bx, by, ux, uy), B = bloque9(bx, by, ux, uy, Lp), L = B.s;
  A.fel = { t0: G.t, x0: bx, y0: by, ux, uy, L, o: B.o, s: 0, no: {}, golpe: false, quema: true };
  G.parada = Math.max(G.parada, 0.09); G.destello = Math.max(G.destello, 0.5); tiembla(5); SON9.fel(bx, by);
}
function pasoFel(dt) {
  const A = a9(), F = A.fel; if (!F) return; const s0 = F.s; F.s = Math.min(F.L, F.s + C_LUZ * dt * 1.6);
  for (const m of G.mon) { if (!vivo9(m) || F.no[m.id] || !carga9(m)) continue; const dx = m.x - F.x0, dy = m.y - F.y0, s = dx * F.ux + dy * F.uy; if (s < s0 - R9(m) || s > F.s + R9(m)) continue; if (Math.abs(dx * F.uy - dy * F.ux) > R9(m) + 0.5) continue;
    F.no[m.id] = 1; pega9(m, 0, INSTRUMENTOS.fel.dano * (jefe9(m) ? 0.55 : 1), m.x - F.ux, m.y - F.uy); A.fx.push({ k: 'estrella', x: m.x - F.ux * R9(m) * 0.6, y: m.y - F.uy * R9(m) * 0.6, z: 0.9, t0: G.t, dur: 0.3, col: [1, 0.85, 0.5], L: 22 }); }
  if (F.s >= F.L && !F.golpe) { F.golpe = true; if (F.o) { if (F.o.k === 'blanco') golpeObjeto(F.o, 60 * G.J.m.danF, F.ux, F.uy); else desgasta(F.o); } }
  if (G.t - F.t0 > F.L / (C_LUZ * 1.6) + 0.5) A.fel = null;
}
function pintaFel(J, t, dtR, P3, bocaS) {
  const A = a9(), c = A.carga, F = A.fel;
  if (c) { const ed = t - c.t0, ux = J.fx, uy = J.fy, b = boca9(J), A0 = bocaS, sl = Math.hypot(ux, uy * M.SE) || 1, vx = ux / sl, vy = -uy * M.SE / sl, nx = -vy, ny = vx, P = 7.5;
    const n = Math.min(N_IMAN, Math.floor((ed - 0.06) / 0.05) + 1), X1 = 8 + (N_IMAN - 1) * P;
    for (let i = 0; i < n; i++) { const up = clamp((ed - 0.06 - i * 0.05) / 0.12, 0, 1), cx = A0[0] + vx * (8 + i * P), cy = A0[1] + vy * (8 + i * P), o = 10 - 3 * up, col1 = i % 2 ? [1, 0.25, 0.2] : [0.15, 0.6, 1], col2 = i % 2 ? [0.15, 0.6, 1] : [1, 0.25, 0.2];
      PIN.mancha(cx + nx * o, cy + ny * o, 4.5, 3, col1, 0.95, 1.1); PIN.mancha(cx - nx * o, cy - ny * o, 4.5, 3, col2, 0.95, 1.1); PIN.punto(cx + nx * o, cy + ny * o, col1, 1, 2); PIN.punto(cx - nx * o, cy - ny * o, col2, 1, 2);
      if (up < 1) PIN.anillo(cx, cy, 2 + 8 * up, 1, i % 2 ? QR : QB, 1 - up); }
    if (ed > 0.4) { const gk = Math.exp(4.5 * (ed - T_FEL)); for (let j = 0; j < 14; j++) { const q = ((ed * 1.7 + j / 14) % 1) * X1, bunch = clamp((ed - 0.4) / 0.7, 0, 1), qq = q - bunch * 2.4 * Math.sin(q / P * 3.1416), y = 3 * Math.sin(qq / P * 3.1416); PIN.mancha(A0[0] + vx * qq + nx * y, A0[1] + vy * qq + ny * y, 3, 3, CIAN, 0.45, 1.4); PIN.punto(A0[0] + vx * qq + nx * y, A0[1] + vy * qq + ny * y, BLANCO, 0.9, 1); }
      PIN.linea(A0[0], A0[1], A0[0] + vx * X1, A0[1] + vy * X1, 1 + 2 * gk, AMBAR, 0.1 + 0.8 * gk * gk, 2); PIN.mancha(A0[0] + vx * X1, A0[1] + vy * X1, 6 + 14 * gk, 6 + 14 * gk, AMBAR, 0.4 + 0.6 * gk, 1.7); }
    const u = clamp(ed / T_FEL, 0, 1); PIN.mancha(A0[0], A0[1], 6 + 10 * u, 6 + 10 * u, AMBAR, 0.5 + 0.5 * u, 1.8); foco(A0[0] + CX, A0[1] + CY, 20 + 30 * u, AMBAR, 0.6 + u, 0.3 * u); }
  if (F) { const ed = t - F.t0, tv = F.L / (C_LUZ * 1.6), wv = Math.min(1, ed / 0.035) * (ed > tv + 0.25 ? Math.max(0, 1 - (ed - tv - 0.25) / 0.25) : 1), a = P3(F.x0, F.y0, 0.9), b = P3(F.x0 + F.ux * F.s, F.y0 + F.uy * F.s, 0.9), Ln = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, vx = (b[0] - a[0]) / Ln, vy = (b[1] - a[1]) / Ln, nx = -vy, ny = vx, j = 1 + 0.12 * Math.sin(t * 95);
    if (wv > 0) { PIN.linea(a[0], a[1], b[0], b[1], 1, AMBAR, 1.4 * wv, 16 * j); fxTubo(a[0], a[1], b[0], b[1], 9 * wv * j, [1, 0.72, 0.3], wv, { v: 1800, paso: 22, fil: 3, colN: BLANCO, nucleo: 1.3 });      /* el pulso de rayos X con cuerpo, núcleo blanco y textura que corre */
      PIN.linea(a[0] + nx * 6, a[1] + ny * 6, b[0] + nx * 6, b[1] + ny * 6, 1, ROJO9, 0.6 * wv, 1.6); PIN.linea(a[0] - nx * 6, a[1] - ny * 6, b[0] - nx * 6, b[1] - ny * 6, 1, [0.4, 0.7, 1], 0.6 * wv, 1.6);
      for (let q = 0; q < 6; q++) { const s = ((ed * 900 + q * 64) % Ln); PIN.mancha(a[0] + vx * s, a[1] + vy * s, 11, 5, BLANCO, 0.55 * wv, 1.5); }
      PIN.mancha(a[0], a[1], 22 * wv, 18 * wv, BLANCO, 0.8 * wv, 1.6); PIN.mancha(b[0], b[1], 26, 26, AMBAR, wv, 1.7); foco(a[0] + CX, a[1] + CY, 30, AMBAR, 1.6 * wv, 0.6 * wv, b[0] + CX, b[1] + CY);
      if (ed < 0.2) PIN.lente(a[0] + vx * 30, a[1] + vy * 30, 30, 8 * (1 - ed / 0.2));
      if (SUENA && azarV() < dtR * 60) chispas(b[0] + CX, b[1] + CY, 2, BLANCO, NARANJA, 80, 260, Math.atan2(-vy, -vx), 1.4, 200, 0.4); }
    const g0 = P3(F.x0, F.y0, 0), g1 = P3(F.x0 + F.ux * F.s, F.y0 + F.uy * F.s, 0), qk = Math.max(0, 1 - ed / 2); if (qk > 0) { fxBanda(g0[0], g0[1], g1[0], g1[1], 5 * qk + 1, NARANJA, 0.4 * qk); PIN.linea(g0[0], g0[1], g1[0], g1[1], 1.5, [1, 0.8, 0.4], 0.5 * qk, 2); for (let q = 0, Lg = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]); q < Lg; q += 12) PIN.sombra(g0[0] + (g1[0] - g0[0]) * q / Lg, g0[1] + (g1[1] - g0[1]) * q / Lg, 8, 3, 0.3 * qk); }      // la quemadura en el suelo
    if (ed < 0.9) { const n = N_IMAN; for (let i = 0; i < n; i++) { const k = clamp(1 - (ed - 0.05 * (n - 1 - i)) / 0.25, 0, 1); if (k <= 0) continue; const cx = a[0] + vx * (8 + i * 7.5), cy = a[1] + vy * (8 + i * 7.5); PIN.linea(cx - vx * 2.6 + nx * 7, cy - vy * 2.6 + ny * 7, cx + vx * 2.6 + nx * 7, cy + vy * 2.6 + ny * 7, 4, [1, 0.85, 0.6], k, 1.6); PIN.linea(cx - vx * 2.6 - nx * 7, cy - vy * 2.6 - ny * 7, cx + vx * 2.6 - nx * 7, cy + vy * 2.6 - ny * 7, 4, [1, 0.85, 0.6], k, 1.6); } } }
}

// =====================================================================
// T1. Enfriamiento estocástico. El sensor mide cuánto se aparta cada uno del eje, la señal va por un atajo y el pateador lo corrige.
// Tres pasadas. En cada una lo que queda de desvío baja a menos de la mitad. No daña. Ordena.
TEC9.enfriamiento = function (J) {
  const A = a9(), ux = J.fx, uy = J.fy, nx = -uy, ny = ux, x = J.x + ux * 1.2, y = J.y + uy * 1.2;
  A.tecs.push({ k: 'frio', x, y, ux, uy, t0: G.t, pas: 0, ids: [], sx: x - nx * 1.4, sy: y - ny * 1.4, kx: x + nx * 1.4 + ux * 3, ky: y + ny * 1.4 + uy * 3 });
  SON9.patada(x, y); efecto({ k: 'onda', x, y, z: 0.1, r0: 4, r1: 40, dur: 0.4, col: HIELO9, gr: 2 });
};
const PASADAS9 = [0.45, 0.85, 1.25];
function pasoFrio(c, dt) {
  const t = G.t, ed = t - c.t0, nx = -c.uy, ny = c.ux;
  if (c.pas < 3 && ed >= PASADAS9[c.pas]) { c.pas++; c.ids = []; SON9.patada(c.kx, c.ky); for (let i = 0; i < 4; i++) setTimeout(() => SON9.mide(c.sx, c.sy, i), i * 30);
    for (const m of G.mon) { if (!vivo9(m) || jefe9(m) || (typeof cargado11 === 'function' && !cargado11(m))) continue; const dx = m.x - c.x, dy = m.y - c.y, s = dx * c.ux + dy * c.uy, la = dx * nx + dy * ny; if (s < -1 || s > 24 || Math.abs(la) > 8.5) continue;      /* El pickup y el kicker son eléctricos. Solo enfrían lo que tiene carga */
      c.ids.push(m.id); m.fr9 = { de: la, a: la * 0.42, t0: t, nx, ny }; m.atur = Math.max(m.atur || 0, 0.45); if (m.est === 'ataca' && !jefe9(m)) { m.est = 'vive'; m.q = 0; m.cd = Math.max(m.cd, 0.8); if (!VUELA[m.t]) m.z = 0; } }
    if (c.pas === 3) { texto(c.x + c.ux * 6, c.y + c.uy * 6 + 1.5, 'BEAM COOLED', HIELO9); SON9.frio(c.x, c.y); } else texto(c.x + c.ux * 5, c.y + c.uy * 5 + 1, 'pass ' + c.pas, HIELO9); }
  for (const m of G.mon) { const f = m.fr9; if (!f || m.muerto) continue; const u = clamp((t - f.t0) / 0.16, 0, 1), cur = (m.x - c.x) * f.nx + (m.y - c.y) * f.ny, want = f.de + (f.a - f.de) * (1 - (1 - u) * (1 - u)); m.x += f.nx * (want - cur); m.y += f.ny * (want - cur); if (u >= 1) m.fr9 = null; }
  return ed < 2.1;
}
function pintaFrio(c, t, P3) {
  const ed = t - c.t0, k = ed < 1.7 ? 1 : clamp(1 - (ed - 1.7) / 0.4, 0, 1), up = clamp(ed / 0.2, 0, 1), nx = -c.uy, ny = c.ux;
  const poste = (x, y, col) => { const g = P3(x, y, 0), h = P3(x, y, 1.6 * up), l = Math.hypot(h[0] - g[0], h[1] - g[1]) || 1; PIN.sombra(g[0], g[1], 12, 5, 0.4 * k); if (PIN.efectoR) { PIN.efectoR((g[0] + h[0]) / 2, (g[1] + h[1]) / 2, (h[0] - g[0]) / l, (h[1] - g[1]) / l, l / 2 + 2, 5, mezcla(col, [0.1, 0.12, 0.2], 0.35), 0.75 * k, 7, 0.1, 0.5, 0); PIN.efectoR((g[0] + h[0]) / 2 - 2, (g[1] + h[1]) / 2, (h[0] - g[0]) / l, (h[1] - g[1]) / l, l / 2, 1.6, mezcla(col, BLANCO, 0.4), 0.8 * k, 7, 0.1, 1, 0); } else PIN.linea(g[0], g[1], h[0], h[1], 6, col, 0.16 * k, 1);      /* el poste es un cuerpo relleno con su brillo, no tres hilos */ PIN.mancha(h[0], h[1], 7, 7, col, 0.9 * k, 1.6); PIN.anillo(g[0], g[1], 6 + 10 * (1 - up), 1.5, col, k); foco(h[0] + CX, h[1] + CY, 14, col, 0.8 * k, 0.3); };
  poste(c.sx, c.sy, CIAN); poste(c.kx, c.ky, NARANJA);
  const g0 = P3(c.sx, c.sy, 0), g1 = P3(c.kx, c.ky, 0); fxRelleno(g0[0], g0[1], g1[0], g1[1], 3.5, [0.5, 0.65, 0.9], 0.55 * k, 8);      /* el atajo de la señal con cuerpo */
  for (let i = 0; i < c.pas; i++) { const ep = ed - PASADAS9[i]; if (ep < 0 || ep > 0.35) continue; const u = ep / 0.12; if (u < 1) { const L = Math.hypot(g1[0] - g0[0], g1[1] - g0[1]) || 1; fxCometa(g0[0] + (g1[0] - g0[0]) * u, g0[1] + (g1[1] - g0[1]) * u, (g1[0] - g0[0]) / L, (g1[1] - g0[1]) / L, Math.min(30, L * u), 4, CIAN, 1); }      // la señal corre por el atajo y llega antes que el haz
    const ch = clamp(ep / 0.3, 0, 1);      // la ola de galones del pateador barre hacia atrás
    for (let q = 0; q < 8; q++) { const s = 22 - (22 + 2) * ch + q * 0.6 - 3, a = P3(c.x + c.ux * s - nx * 4, c.y + c.uy * s - ny * 4, 0.4), b = P3(c.x + c.ux * (s - 0.8), c.y + c.uy * (s - 0.8), 0.4), d2 = P3(c.x + c.ux * s + nx * 4, c.y + c.uy * s + ny * 4, 0.4); if (s < 0 || s > 22) continue; fxBanda(a[0], a[1], b[0], b[1], 3, NARANJA, 0.6 * (1 - ch)); fxBanda(d2[0], d2[1], b[0], b[1], 3, NARANJA, 0.6 * (1 - ch)); PIN.linea(a[0], a[1], b[0], b[1], 1.8, [1, 0.8, 0.5], 0.8 * (1 - ch), 2); PIN.linea(d2[0], d2[1], b[0], b[1], 1.8, [1, 0.8, 0.5], 0.8 * (1 - ch), 2); }
    if (ep < 0.2) for (const id of c.ids) { const m = G.mon.find(q => q.id === id); if (!m) continue; const la = (m.x - c.x) * nx + (m.y - c.y) * ny, p = P3(m.x, m.y, 0.6), e = P3(m.x - nx * la, m.y - ny * la, 0.6); fxRelleno(p[0], p[1], e[0], e[1], 3.2, CIAN, 0.75 * (1 - ep / 0.2), 0); } }
  // la anchura del haz, que se cierra pasada a pasada
  const w = 8.5 * Math.pow(0.42, c.pas) + 0.5, a0 = P3(c.x, c.y, 0.1), a1 = P3(c.x + c.ux * 22, c.y + c.uy * 22, 0.1);
  for (const sg of [-1, 1]) { const p0 = P3(c.x + nx * w * sg, c.y + ny * w * sg, 0.1), p1 = P3(c.x + c.ux * 22 + nx * w * sg, c.y + c.uy * 22 + ny * w * sg, 0.1); fxRelleno(p0[0], p0[1], p1[0], p1[1], 3.6, HIELO9, 0.5 * k * up, 0); }      /* paredes del haz rellenas, que a 844x390 no sean hilos */      // D916b: las paredes del haz son bandas, no trazos
  { const wp = Math.max(2, w * M.PXM * 0.85); fxRelleno(a0[0], a0[1], a1[0], a1[1], wp, [0.55, 0.8, 1], (0.35 + 0.12 * c.pas) * k * up, 30); for (let q = (t * 120) % 26; q < Math.hypot(a1[0] - a0[0], a1[1] - a0[1]); q += 26) { const L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]); PIN.mancha(a0[0] + (a1[0] - a0[0]) * q / L, a0[1] + (a1[1] - a0[1]) * q / L, 6, Math.min(wp, 20), HIELO9, 0.25 * k * up, 1.5); } }      // el haz se ve. Pasada a pasada se estrecha, que es lo que hace el enfriamiento
  if (c.pas === 3) fxRelleno(a0[0], a0[1], a1[0], a1[1], 3.2, [0.7, 0.88, 1], 0.6 * k, 0);
}

// =====================================================================
// T2. Trampa de Penning. Se llena dos segundos y suelta antiprotones que buscan nucleones. Cada contacto es una aniquilación:
// el nucleón y el antiprotón desaparecen y salen piones. Daño bruto, porque no es una fuerza que se elija, es materia contra antimateria.
const N_PBAR = 4;
TEC9.penning = function (J) {
  const A = a9(), x = clamp(J.x + J.fx * 1.6, -LIM.x + 1, LIM.x - 1), y = clamp(J.y + J.fy * 1.6, LIM.y0 + 1, LIM.y1 - 1);
  A.tecs.push({ k: 'trampa', x, y, t0: G.t, ux: J.fx, uy: J.fy, suelta: false }); SON9.trampa(x, y); tiembla(1.5);
};
function pasoTrampa(c, dt) {
  const A = a9(), ed = G.t - c.t0;
  if (!c.suelta && ed >= 2) { c.suelta = true; G.parada = Math.max(G.parada, 0.06); tiembla(3); SON9.abre(c.x, c.y); const ba = Math.atan2(c.uy, c.ux);
    efecto({ k: 'onda', x: c.x, y: c.y, z: 1.6, r0: 6, r1: 50, dur: 0.35, col: CIAN, gr: 2 }); efecto({ k: 'luz', x: c.x, y: c.y, z: 1.6, dur: 0.25, col: CIAN, r: 40, fz: 2, lf: 0.7 });
    for (let i = 0; i < N_PBAR; i++) { const a = ba + (i - (N_PBAR - 1) / 2) * 0.32; A.tiros.push({ k: 'pbar', x: c.x, y: c.y, a, v: 15, t0: G.t, cam: [] }); } }
  return ed < 2.5;
}
function pasoPbar(p, dt) {
  const t = G.t, q = t - p.t0, o = q > 0.18 ? cerca9(p.x, p.y, 30, nucleon9) : null;
  if (o) { const want = Math.atan2(o.y - p.y, o.x - p.x); let da = want - p.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; p.a += clamp(da, -6 * dt, 6 * dt); }
  p.x += Math.cos(p.a) * p.v * dt; p.y += Math.sin(p.a) * p.v * dt; p.cam.push([p.x, p.y]); if (p.cam.length > 14) p.cam.shift();
  const pared = Math.abs(p.x) > LIM.x + 0.5 || p.y < LIM.y0 - 1 || p.y > LIM.y1 + 0.5;
  for (const m of G.mon) { if (!vivo9(m) || !nucleon9(m)) continue; if (Math.hypot(m.x - p.x, m.y - p.y) < R9(m) + 0.35) { aniquila9(p.x, p.y, Math.atan2(m.y - p.y, m.x - p.x)); golpeBruto(m, 22, p.x, p.y); return false; } }
  if (pared || q > 3.2) { aniquila9(clamp(p.x, -LIM.x, LIM.x), clamp(p.y, LIM.y0, LIM.y1), p.a); return false; }      // la pared también es materia
  return true;
}
function aniquila9(x, y, an) {
  const A = a9(); SON9.aniq(x, y); tiembla(2); efecto({ k: 'aniq', x, y, z: 0.9, dur: 0.4, r: 1.1 }); efecto({ k: 'luz', x, y, z: 0.9, dur: 0.2, col: BLANCO, r: 34, fz: 2.2, lf: 0.8 });
  for (let i = 0; i < 4; i++) { const a = an + (i - 1.5) * 0.7 + (azarV() - 0.5) * 0.3, ux = Math.cos(a), uy = Math.sin(a); A.fx.push({ k: 'traza', x0: x, y0: y, x1: x + ux * 3.2, y1: y + uy * 3.2, col: ROSA, w: 1.6, t0: G.t, dur: 0.3 });
    enLinea9(x, y, ux, uy, 3.2, 0.4, (m) => { if (hadron9(m)) pega9(m, 1, 8, x, y); }); }      // los piones de la aniquilación
}
function pintaTrampa(c, t, P3) {
  const ed = t - c.t0, cae = clamp(ed / 0.25, 0, 1), z = 2.4 * (1 - cae * cae) + (cae >= 1 ? 0 : 0), k = ed < 2.1 ? 1 : clamp(1 - (ed - 2.1) / 0.4, 0, 1), g = P3(c.x, c.y, 0), lleno = clamp(ed / 2, 0, 1);
  PIN.sombra(g[0], g[1], 12, 5, 0.4 * k); if (cae >= 1 && ed < 0.4) PIN.anillo(g[0], g[1], 8 + 40 * (ed - 0.25), 1.5, HIELO9, 1 - (ed - 0.25) / 0.15);
  const b = P3(c.x, c.y, z), tp = P3(c.x, c.y, z + 1.5); PIN.linea(b[0], b[1], tp[0], tp[1], 16, [0.35, 0.5, 0.7], 0.14 * k, 1); PIN.linea(b[0] - 8, b[1], tp[0] - 8, tp[1], 1, [0.7, 0.85, 1], 0.8 * k, 1); PIN.linea(b[0] + 8, b[1], tp[0] + 8, tp[1], 1, [0.7, 0.85, 1], 0.45 * k, 1);
  for (let i = 0; i < 3; i++) { const r = P3(c.x, c.y, z + 0.35 + i * 0.45); PIN.linea(r[0] - 9, r[1], r[0] + 9, r[1], 2.5, ORO9, 0.75 * k, 1.1); }
  PIN.anillo(tp[0], tp[1], 7, 1, c.suelta ? BLANCO : HIELO9, 0.8 * k);
  if (SUENA && azarV() < 0.3 && k > 0.5) G.part.push({ x: b[0] + CX + entV(-8, 8), y: b[1] + CY - entV(0, 20), vx: entV(-6, 6), vy: entV(5, 20), g: 20, v: 0.6, t: 0, c0: BLANCO, c1: HIELO9, tam: 1 });      // escarcha
  if (!c.suelta && ed > 0.25) { const L = P3(c.x, c.y, z + 3.4), R = 15, n = Math.floor(lleno * N_PBAR);      // la burbuja de aumento: dentro, los antiprotones bailan en epiciclos
    PIN.linea(tp[0], tp[1], L[0], L[1] + R, 1, CIAN, 0.5, 1.5); PIN.disco(L[0], L[1], R, [0.04, 0.08, 0.14], 0.75); PIN.anillo(L[0], L[1], R, 1.5, CIAN, 0.9);
    for (let i = 0; i < n; i++) { const w1 = t * 1.3 + i * 0.785, w2 = t * 11 + i * 1.7, x = L[0] + Math.cos(w1) * 8 + Math.cos(w2) * 3, y = L[1] + (Math.sin(w1) * 8 + Math.sin(w2) * 3) * 0.6; PIN.mancha(x, y, 3, 3, CIAN, 0.9, 1.3); PIN.punto(x, y, BLANCO, 1, 1); }
    rotulo9('pen' + c.t0, c.x, c.y + 1.2, n + ' / ' + N_PBAR, CIAN); foco(L[0] + CX, L[1] + CY, 22, CIAN, 0.7, 0.2); }
}
function pintaPbar(p, t, P3) { let a = null; for (let i = 0; i < p.cam.length; i++) { const b = P3(p.cam[i][0], p.cam[i][1], 0.9); if (a) { const w = i / p.cam.length; fxBanda(a[0], a[1], b[0], b[1], 1 + 3.5 * w, CIAN, 0.8 * w); PIN.linea(a[0], a[1], b[0], b[1], 1 + w, [0.8, 1, 1], w, 1.6); } a = b; } const H = P3(p.x, p.y, 0.9); PIN.mancha(H[0], H[1], 12, 12, CIAN, 1, 1.5); PIN.mancha(H[0], H[1], 4, 4, BLANCO, 1, 1.2); PIN.anillo(H[0], H[1], 6 + Math.sin(t * 25 + p.x), 1.2, [1, 0.5, 0.9], 0.7);      /* el antiprotón con cuerpo y su aro de antimateria */ foco(H[0] + CX, H[1] + CY, 16, CIAN, 0.7, 0.3); }

// =====================================================================
// F4. Anillo de sincrotrón. Tres electrones giran alrededor. Cada disparo saca un destello tangente a la órbita de uno de ellos.
// El destello es un fotón de verdad (el perno del juego), así que hereda Rayo gamma, Luminosidad y Compton.
const R_SINC = 2.2, W_SINC = 6.283 / 1.1;
DISPARA.sincrotron = function (J, I) {
  const A = a9(), i = A.cual++ % 3, a = A.orb + i * 2.094, x = J.x + Math.cos(a) * R_SINC, y = J.y + Math.sin(a) * R_SINC * 0.85, tx = -Math.sin(a), ty = Math.cos(a) * 0.85, l = Math.hypot(tx, ty) || 1;
  G.tiros.push({ k: 0, x, y, x0: x, y0: y, vx: tx / l * 34, vy: ty / l * 34, v: 0.5, no: {}, reb: J.m.rebote, f: 1, d: I.dano });
  A.fx.push({ k: 'abanico', x, y, an: Math.atan2(ty, tx), t0: G.t, dur: 0.14 }); J.tTiro = -9; SON9.clic(x, y);
};
function pasoSinc(dt) {
  const A = a9(), J = G.J; if (J.inst[0] !== 'sincrotron') return; A.orb += W_SINC * dt;
  if (Math.floor(G.t / 0.25) === Math.floor((G.t - dt) / 0.25)) return;
  for (let i = 0; i < 3; i++) { const a = A.orb + i * 2.094, x = J.x + Math.cos(a) * R_SINC, y = J.y + Math.sin(a) * R_SINC * 0.85; for (const m of G.mon) if (vivo9(m) && carga9(m) && Math.hypot(m.x - x, m.y - y) < R9(m) + 0.45) { pega9(m, 0, 22, J.x, J.y); G.parada = Math.max(G.parada, 0.018); tiembla(0.9); } }
}
function pintaSinc(J, t, P3) {
  const A = a9(); if (J.inst[0] !== 'sincrotron' || G.fin) return; const act = J.fuerza === 0 ? 1 : 0.35, c = P3(J.x, J.y, 0.9);
  PIN.anillo(c[0], c[1] + 1, R_SINC * M.PXM, 1.6, CIAN, 0.3 * act); PIN.mancha(c[0], c[1] + 1, R_SINC * M.PXM * 1.1, R_SINC * M.PXM * M.SE, CIAN, 0.06 * act, 1); const g = P3(J.x, J.y, 0); PIN.anillo(g[0], g[1], R_SINC * M.PXM, 1, CIAN, 0.12 * act, true);
  for (let i = 0; i < 3; i++) { let p0 = null; for (let k = 0; k <= 6; k++) { const a = A.orb + i * 2.094 - k * 0.09, p = P3(J.x + Math.cos(a) * R_SINC, J.y + Math.sin(a) * R_SINC * 0.85, 0.9); if (p0) { fxBanda(p0[0], p0[1], p[0], p[1], 4.5 * (1 - k / 7), CIAN, 0.85 * (1 - k / 6) * act); PIN.linea(p0[0], p0[1], p[0], p[1], 1.6, [0.8, 1, 1], (1 - k / 6) * act, 1.6); } p0 = p; }      /* estela gruesa en la órbita */
    const a = A.orb + i * 2.094, p = P3(J.x + Math.cos(a) * R_SINC, J.y + Math.sin(a) * R_SINC * 0.85, 0.9); PIN.mancha(p[0], p[1], 12, 12, CIAN, 0.9 * act, 1.5); PIN.mancha(p[0], p[1], 4, 4, BLANCO, act, 1.2); const ta = a + Math.PI / 2; for (let j = 1; j <= 3; j++) { const ex = p[0] + Math.cos(ta) * 6 * j, ey = p[1] + Math.sin(ta) * 5 * j; PIN.mancha(ex, ey, 5 - j, 5 - j, [0.8, 0.95, 1], 0.35 * act / j, 1.4); } }      // la luz de sincrotrón sale hacia delante del giro, en un cono estrecho
  if (act === 1) foco(c[0] + CX, c[1] + CY, 40, CIAN, 0.5, 0.2);
}

// =====================================================================
// G5. Charco de plasma. Una gota que cae donde apuntas y deja un charco de quarks y gluones sueltos unos segundos.
// Los hadrones que entran se deshacen poco a poco y van más lentos. Lo que no está hecho de quarks lo cruza sin más.
DISPARA.plasmaG = function (J, I, bx, by) {
  const A = a9(), ax = A.E ? A.E.apx : J.x + J.fx * 8, ay = A.E ? A.E.apy : J.y + J.fy * 8, dx = ax - bx, dy = ay - by, d = Math.hypot(dx, dy) || 1, l = Math.min(d, I.alcance * J.m.alcG);
  A.tiros.push({ k: 'gota', x0: bx, y0: by, x1: clamp(bx + dx / d * l, -LIM.x, LIM.x), y1: clamp(by + dy / d * l, LIM.y0, LIM.y1), t0: G.t, dur: 0.45 }); SON9.agarra(bx, by);
};
function pasoGota(g) {
  if (G.t - g.t0 < g.dur) return true; const A = a9(); if (A.zonas.filter(z => z.k === 'qgp').length >= 3) A.zonas.splice(A.zonas.findIndex(z => z.k === 'qgp'), 1);
  A.zonas.push({ k: 'qgp', x: g.x1, y: g.y1, r: 2.8, t0: G.t, dur: 4.5, tick: G.t }); SON9.gota(g.x1, g.y1); tiembla(1.5);
  efecto({ k: 'onda', x: g.x1, y: g.y1, z: 0.1, r0: 8, r1: 60, dur: 0.4, col: NARANJA, gr: 2 }); const p = pies(g.x1, g.y1, 0.2); chispas(p[0], p[1], 18, [1, 0.9, 0.6], NARANJA, 60, 200, -Math.PI / 2, 1.3, 300, 0.5, 2);
  return false;
}
function pasoQgp(z, dt) {
  const t = G.t; if (t - z.tick >= 0.25) { z.tick = t; for (const m of G.mon) { if (!vivo9(m) || !hadron9(m) || (m.z || 0) > 1.6) continue; if (Math.hypot(m.x - z.x, m.y - z.y) < z.r + R9(m) * 0.6) { pega9(m, 1, INSTRUMENTOS.plasmaG.dano, z.x, z.y); frena9(m, 0.5, 0.35); } } SON9.burbuja(z.x, z.y); }
  return t - z.t0 < z.dur;
}
function pintaQgp(z, t, dtR, P3) {
  const ed = t - z.t0, k = Math.min(1, ed / 0.2) * clamp((z.dur - ed) / 0.6, 0, 1), g = P3(z.x, z.y, 0), R = z.r * M.PXM, lat = 0.9 + 0.1 * Math.sin(t * 7), SE = M.SE;
  PIN.disco(g[0], g[1], R, NARANJA, 0.3 * k); PIN.anillo(g[0], g[1], R, 2, [1, 0.6, 0.2], 0.95 * k, true); PIN.anillo(g[0], g[1], R * (0.92 + 0.05 * Math.sin(t * 6)), 1, [1, 0.85, 0.5], 0.5 * k);
  PIN.mancha(g[0], g[1], R * 1.2, R * 0.85, [1, 0.32, 0.08], 0.95 * k * lat, 1.4); PIN.mancha(g[0], g[1], R * 0.8, R * 0.55, [1, 0.62, 0.25], 0.9 * k, 1.6); PIN.mancha(g[0], g[1], R * 0.35, R * 0.24, [1, 0.95, 0.8], 0.5 * k, 1.8);
  for (let i = 0; i < 4; i++) { const a = t * 0.9 + i * 1.57, rr = R * 0.45; PIN.mancha(g[0] + Math.cos(a) * rr, g[1] + Math.sin(a) * rr * SE, R * 0.35, R * 0.22, [1, 0.45, 0.12], 0.45 * k, 1.5); }
  for (let i = 0; i < 18; i++) { const a = i * 2.4 + t * (0.6 + h1(i, 1) * 1.6) * (i % 2 ? 1 : -1), rad = R * 0.85 * Math.sqrt(h1(i, 3)), x = g[0] + Math.cos(a) * rad, y = g[1] + Math.sin(a) * rad * SE, c = [QR, QG, QB][i % 3];
    if (i % 2) PIN.efecto(false, x, y, 3.5, 3.5, ANTI(c), 0.9 * k, 1, 0.72, 0.28, 0); else PIN.efecto(false, x, y, 2.8, 2.8, c, 0.95 * k, 2, 1); }
  PIN.lente(g[0], g[1] - 4, R * 0.8, 3 * k); foco(g[0] + CX, g[1] + CY, R * 1.1, NARANJA, 1.6 * k * lat, 0.6 * k);
  if (SUENA && azarV() < dtR * 18 * k) { const a = entV(0, 6.283); chispas(g[0] + CX + Math.cos(a) * R * 0.7, g[1] + CY + Math.sin(a) * R * 0.7 * SE, 1, [1, 0.9, 0.6], NARANJA, 20, 80, -Math.PI / 2, 0.8, -40, 0.6); }
}
function pintaGota(gt, t, P3) { const u = clamp((t - gt.t0) / gt.dur, 0, 1), x = gt.x0 + (gt.x1 - gt.x0) * u, y = gt.y0 + (gt.y1 - gt.y0) * u, z = 0.9 + 3.2 * 4 * u * (1 - u) - 0.9 * u, p = P3(x, y, z), s = P3(x, y, 0);
  PIN.sombra(s[0], s[1], 6 + 6 * u, 3 + 2 * u, 0.4); { const q = P3(gt.x0 + (gt.x1 - gt.x0) * Math.max(0, u - 0.12), gt.y0 + (gt.y1 - gt.y0) * Math.max(0, u - 0.12), 0.9 + 3.2 * 4 * Math.max(0, u - 0.12) * (1 - Math.max(0, u - 0.12)) - 0.9 * Math.max(0, u - 0.12)), L = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; fxCometa(p[0], p[1], (p[0] - q[0]) / L, (p[1] - q[1]) / L, L + 4, 6, NARANJA, 0.9, { chispas: 0.6 }); } PIN.mancha(p[0], p[1], 18, 18, NARANJA, 0.9, 1.6); PIN.disco(p[0], p[1], 6, [1, 0.85, 0.5], 1); for (let i = 0; i < 3; i++) { const a = t * 14 + i * 2.094; PIN.disco(p[0] + Math.cos(a) * 3, p[1] + Math.sin(a) * 3, 1.6, [QR, QG, QB][i], 1); }      /* la gota de plasma con cola y sus quarks dentro */ foco(p[0] + CX, p[1] + CY, 20, NARANJA, 1.2, 0.4); }

// =====================================================================
// T3. Quench. Cae un trozo de dipolo a 1,9 K. La zona normal se extiende de un punto hacia los lados, el imán suelta su energía y el helio escapa.
// La ola de helio frío deja a todo lo que pilla lento cuatro segundos. Licencia de juego. El precio es la recarga larga, que se ve con el candado.
TEC9.quench = function (J) { const A = a9(); A.tecs.push({ k: 'quench', x: J.x + J.fx * 0.6, y: J.y + J.fy * 0.6, t0: G.t, boom: false, cris: [] }); SON9.quench(J.x, J.y); };
function pasoQuench(c, dt) {
  const ed = G.t - c.t0, R = 9;
  if (!c.boom && ed >= 0.9) { c.boom = true; G.parada = Math.max(G.parada, 0.11); G.destello = Math.max(G.destello, 0.8); tiembla(7); SON9.revienta(c.x, c.y); G.J.inv = Math.max(G.J.inv, 0.35);
    for (let i = 0; i < 26; i++) { const a = azar() * 6.283, r = Math.sqrt(azar()) * R; c.cris.push({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r * 0.85, s: 0.4 + azar() * 0.6, d: r / R }); } }
  if (c.boom) { const fr = Math.min(R, (ed - 0.9) / 0.6 * R); for (const m of G.mon) { if (!vivo9(m) || m.q9 === c.t0) continue; if (Math.hypot(m.x - c.x, m.y - c.y) < fr + R9(m)) { m.q9 = c.t0; frena9(m, 0.3, 4); m.atur = Math.max(m.atur || 0, 0.4); const dx = m.x - c.x, dy = m.y - c.y, d = Math.hypot(dx, dy) || 1; m.kx += dx / d * 5; m.ky += dy / d * 5; } } }
  return ed < 4.5;
}
function pintaQuench(c, t, dtR, P3) {
  const ed = t - c.t0, cae = clamp(ed / 0.22, 0, 1), z = 2 * (1 - cae * cae), ap = ed < 3.6 ? 1 : clamp(1 - (ed - 3.6) / 0.9, 0, 1), J = G.J;
  // los cristales de hielo de seis brazos
  if (c.boom) { const fr = Math.min(1, (ed - 0.9) / 0.6); for (const q of c.cris) { if (q.d > fr) continue; const g = P3(q.x, q.y, 0), L = 5 * q.s * Math.min(1, (fr - q.d) * 6); PIN.mancha(g[0], g[1], L * 1.6, L, AZULB9, 0.3 * ap, 1.4); for (let i = 0; i < 3; i++) { const a = i * 1.047; PIN.linea(g[0] - Math.cos(a) * L, g[1] - Math.sin(a) * L * 0.6, g[0] + Math.cos(a) * L, g[1] + Math.sin(a) * L * 0.6, 1.8, HIELO9, 0.85 * ap, 2.2); } } }      /* cristales de hielo con cuerpo y escarcha */
  if (ed < 1.5 || !c.boom) { const k = c.boom ? clamp(1 - (ed - 0.9) / 0.6, 0, 1) : 1, a = P3(c.x - 0.9, c.y, z + 0.5), b = P3(c.x + 0.9, c.y, z + 0.5), g = P3(c.x, c.y, 0);
    PIN.sombra(g[0], g[1], 20, 6, 0.4 * k); PIN.linea(a[0], a[1], b[0], b[1], 13, [0.2, 0.4, 0.9], 0.3 * k, 1); PIN.linea(a[0], a[1] - 7, b[0], b[1] - 7, 1, [0.5, 0.7, 1], 0.9 * k, 1); PIN.linea(a[0], a[1] + 7, b[0], b[1] + 7, 1, [0.5, 0.7, 1], 0.6 * k, 1);
    const cal = clamp((ed - 0.25) / 0.6, 0, 1), m = P3(c.x, c.y, z + 0.5); PIN.linea(m[0] - 9, m[1], m[0] + 9, m[1], 5, COBRE9, 0.5 * k, 1.1);      // la ventana de la bobina, de cobre a blanco desde el centro
    if (cal > 0) { const w = 9 * cal; PIN.linea(m[0] - w, m[1], m[0] + w, m[1], 6, mezcla([1, 0.6, 0.2], BLANCO, cal), k, 3); foco(m[0] + CX, m[1] + CY, 20 + 20 * cal, mezcla(NARANJA, BLANCO, cal), 1.5 * cal * k, 0.5 * cal); }
    if (!c.boom) { rotulo9('qu' + c.t0, c.x, c.y + 0.2, cal < 0.3 ? '1.9 K' : 'QUENCH', cal < 0.3 ? HIELO9 : [1, 0.5, 0.4]); if (cal > 0.2 && SUENA) { const s = Math.floor(t * 20) * 7; relampago(m[0] + (h1(s, 1) - 0.5) * 18, m[1], m[0] + (h1(s, 2) - 0.5) * 50, g[1] + 4, s, 4, 1.2, [0.7, 0.9, 1], 0.8 * cal, 0.3, 3); } } }
  if (c.boom) { const u = (ed - 0.9), fr = Math.min(1, u / 0.6), g = P3(c.x, c.y, 0), R = 9 * M.PXM * fr, k = clamp(1 - u / 2.5, 0, 1);
    if (u < 0.25) { PIN.mancha(g[0], g[1] - 10, 60, 60, AZULB9, 1 - u / 0.25, 1.4); PIN.mancha(g[0], g[1] - 10, 20, 20, BLANCO, 1 - u / 0.25, 1.1); }
    PIN.sombra(g[0], g[1], R * 0.9, R * 0.9 * M.SE, 0.15 * k); PIN.anilloVivo(g[0], g[1], R, 2.6, HIELO9, 0.9 * k); PIN.anillo(g[0], g[1], R * 0.9, 1.5, BLANCO, 0.6 * k); PIN.mancha(g[0], g[1], R, R * M.SE, AZULB9, 0.16 * k, 1.1); if (fr < 1) PIN.mancha(g[0], g[1] - 6, R * 1.05, R * 0.4, [0.9, 0.96, 1], 0.35 * (1 - fr), 1.3);      /* el frente de helio frío es una pared de niebla, no un aro */
    for (let i = 0; i < 20; i++) { const a = i * 0.314 + h1(i, 2), r = R * (0.75 + 0.25 * h1(i, 4)); PIN.mancha(g[0] + Math.cos(a) * r, g[1] + Math.sin(a) * r * M.SE - 4, 14, 8, [0.85, 0.92, 1], 0.28 * k, 1.3); }
    if (u < 1.4) { const h = P3(c.x, c.y, 1 + 6 * Math.min(1, u / 0.3)); fxTubo(g[0], g[1] - 8, h[0], h[1], 9 * (1 - u / 1.4) + 1, [0.85, 0.93, 1], 0.8 * (1 - u / 1.4), { v: -400, fil: 1, nucleo: 1.3 }); }      // el chorro de helio por la válvula
    foco(g[0] + CX, g[1] + CY, R + 20, AZULB9, 1.4 * k, 0.6 * k); }
  // los que pilló van azulados: escarcha a sus pies
  for (const m of G.mon) { if (m.q9 !== c.t0 || m.muerto) continue; const q = a9().lentos.get(m.id); if (!q || q.hasta < t) continue; const g = P3(m.x, m.y, 0); PIN.anillo(g[0], g[1], R9(m) * M.PXM + 2, 2, HIELO9, 0.6 * ap); PIN.mancha(g[0], g[1] - 10, R9(m) * M.PXM, 14, [0.6, 0.85, 1], 0.25 * ap, 1.5); }
  if (ed < 4 && J.tec === 'quench' && J.tecCd > 0) { const p = P3(J.x, J.y, 3.3); PIN.mancha(p[0], p[1], 8, 8, [1, 0.3, 0.25], 0.5 * ap, 1.6); }
}

// =====================================================================
// G2. Fusión de gluones. Dos cuerdas salen en arco y se juntan donde apuntas. Allí nace un Higgs por un lazo de quark cima.
// Medio segundo después se deshace en dos fotones opuestos que cruzan la sala. La dirección es al azar, como en un detector de verdad.
DISPARA.gluones = function (J, I, bx, by) {
  const A = a9(), ax = A.E ? A.E.apx : J.x + J.fx * 8, ay = A.E ? A.E.apy : J.y + J.fy * 8, dx = ax - bx, dy = ay - by, d = Math.hypot(dx, dy) || 1, l = Math.min(d, I.alcance * J.m.alcG);
  A.tiros.push({ k: 'higgs', x0: bx, y0: by, x: clamp(bx + dx / d * l, -LIM.x, LIM.x), y: clamp(by + dy / d * l, LIM.y0, LIM.y1), t0: G.t, fase: 0 }); SON9.silbidos(bx, by);
};
const T_HV = 0.35, T_HN = 0.47, T_HD = 0.97;
function pasoHiggs9(h) {
  const A = a9(), ed = G.t - h.t0, x = h.x, y = h.y;
  if (h.fase === 0 && ed >= T_HV) { h.fase = 1; G.parada = Math.max(G.parada, 0.07); tiembla(3); }
  if (h.fase === 1 && ed >= T_HN) { h.fase = 2; SON9.higgsNace(x, y); A.nH++; tiembla(4);
    for (const m of G.mon) { if (!vivo9(m)) continue; const d = Math.hypot(m.x - x, m.y - y); if (d < 3.6 + R9(m)) { if (hadron9(m)) pega9(m, 1, INSTRUMENTOS.gluones.dano, x, y); const e = d || 1; m.kx += (m.x - x) / e * 7; m.ky += (m.y - y) / e * 7; } } }
  if (h.fase === 2 && ed >= T_HD) { h.fase = 3; const an = azar() * 3.1416; h.an = an; G.parada = Math.max(G.parada, 0.08); G.destello = Math.max(G.destello, 0.7); tiembla(6); SON9.higgsMuere(x, y);
    for (const sg of [-1, 1]) { const ux = Math.cos(an) * sg, uy = Math.sin(an) * sg, L = pared9(x, y, ux, uy); h['L' + sg] = L; enLinea9(x, y, ux, uy, L, 0.8, (m) => pega9(m, 0, 110, x, y)); }
    A.fx.push({ k: 'estrella', x, y, z: 1.2, t0: G.t, dur: 0.3, col: BLANCO, L: 30 }); efecto({ k: 'luz', x, y, z: 1.2, dur: 0.3, col: BLANCO, r: 60, fz: 3, lf: 1 }); }
  return ed < T_HD + 1.6;
}
function pintaHiggs9(h, t, P3) {
  const ed = t - h.t0, J = G.J, b = P3(h.x0, h.y0, 0.9), P = P3(h.x, h.y, 1.2);
  if (ed < T_HN + 0.1) { const u = clamp(ed / T_HV, 0, 1), k = ed > T_HV ? clamp(1 - (ed - T_HV) / 0.2, 0, 1) : 1, L = Math.hypot(P[0] - b[0], P[1] - b[1]) || 1, nx = -(P[1] - b[1]) / L, ny = (P[0] - b[0]) / L;
    for (const sg of [-1, 1]) { let p0 = b; for (let i = 1; i <= 14; i++) { const s = i / 14 * u, arco = Math.sin(s * Math.PI) * L * 0.35 * sg, ex = b[0] + (P[0] - b[0]) * s + nx * arco, ey = b[1] + (P[1] - b[1]) * s + ny * arco, o = Math.sin(i * 1.6 - t * 50) * 1.5;
        fxBanda(p0[0], p0[1], ex + nx * o, ey + ny * o, 5, QG, 0.85 * k); PIN.linea(p0[0], p0[1], ex + nx * o, ey + ny * o, 2.2, [0.8, 1, 0.85], k, 1.8); PIN.linea(p0[0], p0[1], ex, ey, 1.4, [QR, QB][(i + (sg > 0 ? 0 : 1)) % 2], k, 2); p0 = [ex + nx * o, ey + ny * o]; }      /* los dos gluones con cuerpo */
      if (u < 1) { PIN.mancha(p0[0], p0[1], 12, 12, QG, 0.8, 1.5); PIN.mancha(p0[0], p0[1], 5, 5, BLANCO, 0.9, 1.3); } } }
  if (ed >= T_HV && ed < T_HD) { const u = clamp((ed - T_HV) / 0.12, 0, 1), rot = t * 6;      // el triángulo del lazo de quark cima
    for (let i = 0; i < 3; i++) { const a0 = rot + i * 2.094, a1 = a0 + 2.094, r = 7 + 3 * u; fxBanda(P[0] + Math.cos(a0) * r, P[1] + Math.sin(a0) * r, P[0] + Math.cos(a1) * r, P[1] + Math.sin(a1) * r, 3.5, NARANJA, 0.8); PIN.linea(P[0] + Math.cos(a0) * r, P[1] + Math.sin(a0) * r, P[0] + Math.cos(a1) * r, P[1] + Math.sin(a1) * r, 2, [1, 0.8, 0.5], 0.95, 2); } }
  if (ed >= T_HN && ed < T_HD) { const u = (ed - T_HN) / (T_HD - T_HN), R = 30 * Math.min(1, u * 4) * (1 + 0.08 * Math.sin(t * 30)), g = P3(h.x, h.y, 0);
    PIN.mancha(P[0], P[1], R * 1.8, R * 1.8, ORO9, 0.55, 1.6); PIN.mancha(P[0], P[1], R, R, [1, 0.92, 0.6], 0.95, 1.5); PIN.disco(P[0], P[1], R * 0.55, [1, 0.97, 0.85], 0.9); PIN.anillo(P[0], P[1], R * (1.1 + 0.2 * Math.sin(t * 18)), 1.5, ORO9, 0.9); PIN.lente(P[0], P[1], R * 2, 9);
    for (let i = 0; i < 6; i++) { const a = t * 5 + i * 1.047, r = R * 1.35; PIN.punto(P[0] + Math.cos(a) * r, P[1] + Math.sin(a) * r * 0.7, BLANCO, 1, 2); }
    for (let i = 0; i < 3; i++) { const ph = ((u * 2 + i / 3) % 1); PIN.anillo(g[0], g[1], 6 + 90 * ph, 1.2, ORO9, 0.5 * (1 - ph)); }
    foco(P[0] + CX, P[1] + CY, 60, ORO9, 2.4, 0.9); }
  if (h.fase === 3) { const u = (ed - T_HD) / 0.4, k = clamp(1 - u, 0, 1);
    if (k > 0) for (const sg of [-1, 1]) { const L = h['L' + sg] || 20, e = P3(h.x + Math.cos(h.an) * sg * L, h.y + Math.sin(h.an) * sg * L, 1.2), ln = Math.hypot(e[0] - P[0], e[1] - P[1]) || 1, nx = -(e[1] - P[1]) / ln, ny = (e[0] - P[0]) / ln;
      PIN.linea(P[0], P[1], e[0], e[1], 1, AMBAR, 1.5 * k, 18); fxTubo(P[0], P[1], e[0], e[1], 8 * k + 2, [1, 0.75, 0.3], k, { v: 1500, paso: 20, colN: BLANCO, nucleo: 1.2, sem: sg * 3 });      /* los dos fotones del Higgs son rayos con cuerpo */
      PIN.linea(P[0] + nx * 5, P[1] + ny * 5, e[0] + nx * 5, e[1] + ny * 5, 1, ROJO9, 0.6 * k, 1.5); PIN.linea(P[0] - nx * 5, P[1] - ny * 5, e[0] - nx * 5, e[1] - ny * 5, 1, [0.4, 0.7, 1], 0.6 * k, 1.5); foco(P[0] + CX, P[1] + CY, 20, AMBAR, 1.5 * k, 0.7 * k, e[0] + CX, e[1] + CY); }
    // el histograma de mγγ con su pico en 125
    const hk = clamp(1 - (ed - T_HD - 1.1) / 0.5, 0, 1); if (hk > 0) { const x0 = P[0] - 30, y0 = P[1] - 44, A = a9(); PIN.linea(x0 - 3, y0 + 1, x0 + 63, y0 + 1, 22, [0.03, 0.04, 0.08], 0.7 * hk, 1);
      for (let i = 0; i < 11; i++) { const hgt = 3 + 6 * Math.exp(-i * 0.12) + (i === 5 ? Math.min(12, 3 + A.nH * 1.5) * clamp((ed - T_HD) / 0.4, 0, 1) : 0); PIN.linea(x0 + i * 5.6, y0 + 10, x0 + i * 5.6, y0 + 10 - hgt, 3.5, i === 5 ? ORO9 : [0.55, 0.6, 0.75], hk, 1.2); }
      rotulo9('hg' + h.t0, h.x, h.y + 3.9, '125 GeV', ORO9); } }
}

// =====================================================================
// Fuente alfa. Cinco núcleos de helio en abanico que frenan en unos metros y se paran en lo primero con carga que tocan.
DISPARA.fuenteAlfa = function (J, I, bx, by) {
  const A = a9(), an = Math.atan2(J.fy, J.fx); for (let i = 0; i < 5; i++) { const a = an + (i - 2) * 0.14 + (azar() - 0.5) * 0.06; A.tiros.push({ k: 'alfa', x: bx, y: by, ux: Math.cos(a), uy: Math.sin(a), t0: G.t, v0: 26, T: 0.3 }); }
  SON9.alfa(bx, by); tiembla(1.4); efecto({ k: 'luz', x: bx, y: by, z: 0.9, dur: 0.1, col: NARANJA, r: 30, fz: 1.8, lf: 0.7 });
};
function pasoAlfa(s, dt) {
  const q = G.t - s.t0, v = s.v0 * Math.max(0, 1 - q / s.T); if (v <= 0.5) { humo9(s.x, s.y, 2); return false; }
  const nx = s.x + s.ux * v * dt, ny = s.y + s.uy * v * dt;
  for (const m of G.mon) { if (!vivo9(m) || !carga9(m)) continue; if (distSeg(m.x, m.y, s.x, s.y, nx, ny) < R9(m) + 0.25) { pega9(m, 0, INSTRUMENTOS.fuenteAlfa.dano, s.x, s.y); humo9(s.x, s.y, 3); return false; } }
  for (const o of G.objetos) { if (!o.fuera && distSeg(o.x, o.y, s.x, s.y, nx, ny) < 0.85) { o.golpe = G.t; humo9(s.x, s.y, 2); return false; } }
  s.x = nx; s.y = ny; s.v = v; return true;
}
function humo9(x, y, n) { const p = pies(x, y, 0.9); for (let i = 0; i < n; i++) G.part.push({ x: p[0] + entV(-3, 3), y: p[1] + entV(-3, 3), vx: entV(-10, 10), vy: entV(-26, -10), g: -10, v: entV(0.5, 0.8), t: 0, c0: [0.75, 0.7, 0.62], c1: [0.15, 0.15, 0.18], tam: 2 }); }
function pintaAlfa(s, t, P3) { const v = s.v || s.v0, H = P3(s.x, s.y, 0.9), C = P3(s.x - s.ux * v * 0.035, s.y - s.uy * v * 0.035, 0.9); const L = Math.hypot(H[0] - C[0], H[1] - C[1]) || 1; fxCometa(H[0], H[1], (H[0] - C[0]) / L, (H[1] - C[1]) / L, L + 4, 4.5, NARANJA, 0.9, { chispas: 0.4 }); PIN.mancha(H[0], H[1], 12, 12, [1, 0.6, 0.25], 0.9, 1.5); for (let i = 0; i < 4; i++) { const a = t * 9 + i * 1.571 + s.t0 * 7; PIN.disco(H[0] + Math.cos(a) * 2.2, H[1] + Math.sin(a) * 1.8, 1.8, i % 2 ? [0.7, 0.72, 0.78] : [1, 0.5, 0.35], 1); } }      /* el núcleo de helio se ve: dos protones y dos neutrones, con su cola */

// =====================================================================
// G10. Activador de neutrones. El neutrón se queda en un núcleo y lo deja inestable. A los 2,4 s ese núcleo se desintegra por la débil
// y revienta. Los leptones no tienen núcleo y el neutrón pasa a través. Como mucho tres marcas por blanco.
DISPARA.activador = function (J, I, bx, by) { const s = neutron9(bx, by, J.fx, J.fy, 24, 0.8, 9, 'activa'); a9().tiros.push(s); SON9.clic(bx, by); };
function activa9(m, s) {
  const A = a9(), n = A.marcas.filter(q => q.id === m.id).length; pega9(m, 1, 6, s.x, s.y);
  if (n >= 3) return; A.marcas.push({ id: m.id, t0: G.t, dur: 1.8, x: m.x, y: m.y, tic: G.t }); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.9, r0: 3, r1: 16, dur: 0.25, col: [0.45, 1, 0.55], gr: 1 });
}
function pasoMarcas() {
  const A = a9(), t = G.t;
  for (const q of A.marcas) { const m = G.mon.find(o => o.id === q.id); if (!m || m.muerto) { q.fin = true; continue; } q.x = m.x; q.y = m.y; const u = (t - q.t0) / q.dur, iv = 0.42 * (1 - u) + 0.04;
    if (t - q.tic > iv) { q.tic = t; SON9.geiger(m.x, m.y); }
    if (u >= 1) { q.fin = true; const d = INSTRUMENTOS.activador.dano; if (TABLA[2][m.t] !== undefined) danaMonstruo(m, 2, d * (jefe9(m) ? 0.6 : 1), m.x, m.y - 1); SON9.activa(m.x, m.y); G.parada = Math.max(G.parada, 0.035); tiembla(1.8);
      efecto({ k: 'onda', x: m.x, y: m.y, z: 0.9, r0: 6, r1: 50, dur: 0.4, col: VIOL, gr: 2 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 0.9, dur: 0.22, col: VIOL, r: 34, fz: 2, lf: 0.8 }); const p = pies(m.x, m.y, 1); chispas(p[0], p[1], 12, BLANCO, VIOL, 40, 150, 0, Math.PI, 0, 0.35); } }
  A.marcas = A.marcas.filter(q => !q.fin);
}
function pintaMarcas(t, P3) { const A = a9(), por = {}; for (const q of A.marcas) { const u = clamp((t - q.t0) / q.dur, 0, 1), n = (por[q.id] = (por[q.id] || 0) + 1), m = G.mon.find(o => o.id === q.id); if (!m) continue;
  const g = P3(m.x, m.y, 0), r = R9(m) * M.PXM + 3 + n * 3, f = 2 + 14 * u * u, br = 0.5 + 0.5 * Math.sin((t - q.t0) * f * 6.283); PIN.anillo(g[0], g[1] - 2, r, 2.4, mezcla([0.45, 1, 0.55], VIOL, u), 0.45 + 0.55 * br); PIN.mancha(g[0], g[1] - 2, r * 1.1, r * 0.5, mezcla([0.45, 1, 0.55], VIOL, u), 0.15 + 0.2 * br, 1.3);
  if (n === 1) { const c = P3(m.x, m.y, 1); PIN.mancha(c[0], c[1], 18, 18, [0.45, 1, 0.55], 0.12 + 0.2 * br * u, 1.6); } } }

// =====================================================================
// T18. Moderador. Una nube de agua donde apuntas. Los neutrones que entran chocan con el hidrógeno, que pesa lo mismo, y frenan mucho.
// Lo neutro más pesado frena algo. Al neutrino no le hace nada. Tus neutrones también frenan y así parten mejor los núcleos.
TEC9.moderador = function (J, E) { const A = a9(), ax = E && E.apx !== undefined ? E.apx : J.x + J.fx * 6, ay = E && E.apy !== undefined ? E.apy : J.y + J.fy * 6, dx = ax - J.x, dy = ay - J.y, d = Math.hypot(dx, dy) || 1, l = Math.min(d, 10);
  const x = clamp(J.x + dx / d * l, -LIM.x + 1, LIM.x - 1), y = clamp(J.y + dy / d * l, LIM.y0 + 1, LIM.y1 - 1); A.zonas = A.zonas.filter(z => z.k !== 'agua'); A.zonas.push({ k: 'agua', x, y, r: 4.2, t0: G.t, dur: 6 }); SON9.agua(x, y); efecto({ k: 'onda', x, y, z: 0.1, r0: 10, r1: 4.2 * M.PXM, dur: 0.5, col: AZULB9, gr: 2 }); };
function pasoAgua(z) { for (const m of G.mon) { if (!vivo9(m) || carga9(m) || m.t === 'neutrino') continue; if (Math.hypot(m.x - z.x, m.y - z.y) < z.r) frena9(m, /neutron/i.test(m.t) || m.var === 'lambda' ? 0.25 : 0.6, 0.3); } return G.t - z.t0 < z.dur; }
function pintaAgua(z, t, dtR, P3) {
  const ed = t - z.t0, k = Math.min(1, ed / 0.3) * clamp((z.dur - ed) / 0.6, 0, 1), g = P3(z.x, z.y, 0), R = z.r * M.PXM;
  PIN.disco(g[0], g[1], R, [0.25, 0.5, 0.9], 0.16 * k); PIN.anillo(g[0], g[1], R, 1.5, AZULB9, 0.6 * k, true); for (let i = 0; i < 3; i++) { const ph = ((t * 0.6 + i / 3) % 1); PIN.anillo(g[0], g[1], R * ph, 1, AZULB9, 0.35 * (1 - ph) * k); }
  PIN.mancha(g[0], g[1] - 8, R * 0.9, R * 0.5, [0.7, 0.85, 1], 0.18 * k, 1.4);
  const b = P3(z.x, z.y, 0.1), tp = P3(z.x, z.y, 1.1); PIN.linea(b[0], b[1], tp[0], tp[1], 14, [0.25, 0.5, 0.95], 0.25 * k, 1); PIN.anillo(tp[0], tp[1], 7, 1, [0.75, 0.9, 1], 0.8 * k); PIN.linea(b[0] - 7, b[1], tp[0] - 7, tp[1], 1, [0.6, 0.8, 1], 0.8 * k, 1); PIN.linea(b[0] + 7, b[1], tp[0] + 7, tp[1], 1, [0.6, 0.8, 1], 0.5 * k, 1);
  if (SUENA && azarV() < dtR * 16 * k) { const a = entV(0, 6.283), r = Math.sqrt(azarV()) * R; G.part.push({ x: g[0] + CX + Math.cos(a) * r, y: g[1] + CY + Math.sin(a) * r * M.SE, vx: entV(-6, 6), vy: entV(-30, -14), g: -8, v: entV(0.8, 1.4), t: 0, c0: [0.9, 0.95, 1], c1: [0.3, 0.45, 0.6], tam: 2 }); }      // vapor
  for (const m of G.mon) { if (m.muerto || !/neutron/i.test(m.t) || Math.hypot(m.x - z.x, m.y - z.y) > z.r) continue; const p = P3(m.x, m.y, 0.4), s = Math.floor(t * 8) + m.id; { let px = p[0], py = p[1]; for (let j = 1; j <= 4; j++) { const x = p[0] + (h1(s, j) - 0.5) * 24, y = p[1] + (h1(s, j + 9) - 0.5) * 12; PIN.linea(px, py, x, y, 1.6, AZULB9, 0.8 * k, 2.2); PIN.mancha(x, y, 4, 4, BLANCO, 0.6 * k, 1.3); px = x; py = y; } } }      // zigzag de choques con el hidrógeno, cada choque con su destello      // zigzag de choques con el hidrógeno
}

// =====================================================================
// E9. Reactor crítico. Un núcleo de reactor en una piscina. Con el agua cada fisión provoca justo otra: dispara un neutrón cada medio segundo al hadrón más cercano.
// Brilla azul por la luz de Cherenkov de los electrones en el agua. Uno a la vez. Plantar otro apaga el viejo.
DISPARA.reactor = function (J, I, bx, by) {
  const A = a9(), ax = A.E ? A.E.apx : J.x + J.fx * 5, ay = A.E ? A.E.apy : J.y + J.fy * 5, dx = ax - J.x, dy = ay - J.y, d = Math.hypot(dx, dy) || 1, l = Math.min(d, I.alcance * J.m.alcG);
  if (A.nucleo) { SON9.scram(A.nucleo.x, A.nucleo.y); A.fx.push({ k: 'scram', x: A.nucleo.x, y: A.nucleo.y, t0: G.t, dur: 0.6 }); }
  A.nucleo = { x: clamp(J.x + dx / d * l, -LIM.x + 1, LIM.x - 1), y: clamp(J.y + dy / d * l, LIM.y0 + 1, LIM.y1 - 1), t0: G.t, dur: 7, tick: G.t + 0.4 }; SON9.reactor(A.nucleo.x, A.nucleo.y);
  efecto({ k: 'onda', x: A.nucleo.x, y: A.nucleo.y, z: 0.1, r0: 6, r1: 50, dur: 0.4, col: AZUL9, gr: 2 }); texto(A.nucleo.x, A.nucleo.y + 2.4, 'critical', AZULB9);
};
function pasoReactor() {
  const A = a9(), N = A.nucleo; if (!N) return; if (G.t - N.t0 > N.dur) { A.nucleo = null; return; }
  if (G.t >= N.tick) { N.tick = G.t + 0.5; const o = cerca9(N.x, N.y, 10, (m) => hadron9(m)); if (o) { const a = Math.atan2(o.y - N.y, o.x - N.x), s = neutron9(N.x + Math.cos(a) * 0.9, N.y + Math.sin(a) * 0.9, Math.cos(a), Math.sin(a), 14, 1.1, 3, 'reactor'); s.termico = true; A.tiros.push(s); N.ult = G.t; SON9.neutron(N.x, N.y); } }
}
function pintaReactor(t, dtR, P3) {
  const A = a9(), N = A.nucleo; for (const f of A.fx) if (f.k === 'scram') { const u = (t - f.t0) / f.dur, g = P3(f.x, f.y, 0); PIN.anillo(g[0], g[1], 1.6 * M.PXM * (1 - u), 1.5, AZUL9, 1 - u); }
  if (!N) return; const ed = t - N.t0, k = Math.min(1, ed / 0.3) * clamp((N.dur - ed) / 0.5, 0, 1), g = P3(N.x, N.y, 0), R = 1.7 * M.PXM, lat = 0.75 + 0.25 * Math.sin(t * 9) + (N.ult && t - N.ult < 0.12 ? 0.5 : 0);
  PIN.disco(g[0], g[1], R, [0.15, 0.35, 0.75], 0.5 * k); PIN.anillo(g[0], g[1], R, 2, [0.5, 0.6, 0.7], k); PIN.mancha(g[0], g[1] - 3, R * 1.3, R * 0.9, AZUL9, 0.55 * k * lat, 1.5); PIN.mancha(g[0], g[1] - 3, R * 0.6, R * 0.4, AZULB9, 0.7 * k * lat, 1.6);
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = P3(N.x + i * 0.5, N.y + j * 0.42, 0), b = P3(N.x + i * 0.5, N.y + j * 0.42, 0.7); PIN.linea(a[0], a[1], b[0], b[1], 2, [0.35, 0.55, 0.9], 0.45 * k, 1); PIN.punto(b[0], b[1], AZULB9, k * lat, 2); }
  foco(g[0] + CX, g[1] + CY, R * 1.6, AZUL9, 1.8 * k * lat, 0.7 * k); rotulo9('re' + N.t0, N.x, N.y + 1.1, 'k = 1.00', AZULB9);
}

// ---------- efectos sueltos ----------
function pintaFx(t, dtR, P3) {
  const A = a9();
  for (const f of A.fx) { const u = (t - f.t0) / f.dur; if (u < 0 || u > 1) continue; const k = 1 - u;
    if (f.k === 'estrella') { const p = P3(f.x, f.y, f.z), L = f.L * (0.6 + 0.4 * k); for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.2; const x0 = p[0] - Math.cos(a) * L, y0 = p[1] - Math.sin(a) * L * 0.7, x1 = p[0] + Math.cos(a) * L, y1 = p[1] + Math.sin(a) * L * 0.7; fxBanda(x0, y0, x1, y1, (i % 2 ? 2 : 4) * k + 1, f.col, 0.8 * k); PIN.linea(x0, y0, x1, y1, i % 2 ? 1.4 : 2.6, f.col, k, 2); } PIN.mancha(p[0], p[1], 24, 24, BLANCO, k, 1.3); PIN.anilloVivo(p[0], p[1], 6 + 26 * (1 - k), 2 * k + 0.5, f.col, k); foco(p[0] + CX, p[1] + CY, 26, f.col, 1.6 * k, 0.6 * k); }
    else if (f.k === 'traza') { const a = P3(f.x0, f.y0, 0.9), b = P3(f.x1, f.y1, 0.9), e = Math.min(1, u * 4), ex = a[0] + (b[0] - a[0]) * e, ey = a[1] + (b[1] - a[1]) * e, l = Math.hypot(ex - a[0], ey - a[1]) || 1, r = 1.6 + f.w * 1.5;      /* la traza es una cinta rellena con halo y núcleo, con cabeza mientras crece y luz en el suelo */
      fxRelleno(a[0], a[1], ex, ey, r * (0.55 + 0.45 * k), f.col, Math.min(1, k * 1.3), l / 5); if (e < 1) fxCometa(ex, ey, (ex - a[0]) / l, (ey - a[1]) / l, Math.min(40, l), r * 0.9, f.col, 1); else PIN.mancha(ex, ey, r * 2.2 * k, r * 2.2 * k, mezcla(f.col, BLANCO, 0.4), k, 1.5);
      foco(a[0] + CX, a[1] + CY, r * 3 + 6, f.col, 0.9 * k, 0.25 * k, ex + CX, ey + CY); }
    else if (f.k === 'abanico') { const p = P3(f.x, f.y, 0.9), d = dir9(f.an); for (let i = -1; i <= 1; i++) { const a = Math.atan2(-d[1] * M.SE, d[0]) + i * 0.22, l = 8 + 14 * u; fxBanda(p[0], p[1], p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, (i ? 2 : 3.5) * k + 0.5, AMBAR, 0.8 * k); PIN.linea(p[0], p[1], p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l, i ? 1.4 : 2.4, i ? AMBAR : BLANCO, k, 2); } PIN.mancha(p[0], p[1], 14, 14, BLANCO, k, 1.4); }
    else if (f.k === 'campo') { const kk = Math.min(1, u * 8) * k; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) { if (i * i + j * j > 6) continue; const p = P3(f.x + i * 2.4, f.y + j * 2.4, 0); PIN.linea(p[0] - 4, p[1] - 3, p[0] + 4, p[1] + 3, 1.6, CIAN, 0.55 * kk, 2.2); PIN.linea(p[0] - 4, p[1] + 3, p[0] + 4, p[1] - 3, 1.6, CIAN, 0.55 * kk, 2.2); PIN.mancha(p[0], p[1], 6, 4, CIAN, 0.25 * kk, 1.5); } }
    else if (f.k === 'rompe') { const p = P3(f.x, f.y, 0.9), d = dir9(f.an), sx = d[0], sy = -d[1] * M.SE;
      if (u < 0.3) { PIN.mancha(p[0], p[1], 40, 40, [0.8, 1, 0.85], (1 - u / 0.3), 1.5); PIN.mancha(p[0], p[1], 12, 12, BLANCO, 1 - u / 0.3, 1.1); }
      PIN.mancha(p[0] - sx * 8 * u, p[1] - sy * 8 * u, 5, 5, QR, k, 1.3); PIN.mancha(p[0] + sx * 8 * u, p[1] + sy * 8 * u, 5, 5, ANTI(QR), k, 1.3);      // el quark y el antiquark que nacen donde se rompe
      for (const sg of [-1, 1]) { const a = P3(f.x + (sg < 0 ? f.xa - f.x : f.xb - f.x) * (0.5 + 0.5 * u), f.y + (sg < 0 ? f.ya - f.y : f.yb - f.y) * (0.5 + 0.5 * u), 0.9); PIN.linea(p[0] + sx * sg * 8, p[1] + sy * sg * 8, a[0], a[1], 4 * k, QG, k, 3);
        for (let i = 0; i < 6; i++) { const ang = Math.atan2(sy * sg, sx * sg) + (h1(i, f.t0 + sg) - 0.5) * 0.7, l = (12 + 70 * u) * (0.6 + 0.4 * h1(i, 3)); PIN.mancha(p[0] + Math.cos(ang) * l, p[1] + Math.sin(ang) * l, 4, 4, ROSA, k, 1.4); } } }
    else if (f.k === 'fis') { const p = P3(f.x, f.y, 1.4), d = dir9(f.an), sx = d[0], sy = -d[1] * M.SE, R = f.r * M.PXM * 0.7;
      if (u < 0.3) { const e = u / 0.3, sep = R * 0.6 * e; for (const sg of [-1, 1]) { PIN.mancha(p[0] + sx * sep * sg, p[1] + sy * sep * sg, R * (1 - 0.25 * e), R * (1 - 0.25 * e), [1, 0.55, 0.25], 0.8, 1.4); } PIN.mancha(p[0], p[1], R * 0.6 * (1 - e), R * 0.6 * (1 - e), [0.7, 0.7, 0.75], 0.9, 1.3); }
      else { const v = (u - 0.3) / 0.7; PIN.mancha(p[0], p[1], 80 * (1 - v) + 10, 80 * (1 - v) + 10, [0.8, 1, 0.85], 0.8 * (1 - v), 1.5); PIN.mancha(p[0], p[1], 24 * (1 - v), 24 * (1 - v), BLANCO, 1 - v, 1.1); PIN.lente(p[0], p[1], 50, 8 * (1 - v)); } } }
  A.fx = A.fx.filter(f => t - f.t0 < f.dur + 0.05);
}

// ---------- los enganches ----------
// Al final de paso(). dt es el paso fijo. Mueve todo lo propio, aplica la lentitud y apunta a dónde mira el ratón.
function armas9Paso(dt, E) {
  const A = a9(), t = G.t; if (E) A.E = { apx: E.apx, apy: E.apy };
  // la lentitud: deshace parte de lo que se movió en este paso
  if (A.lentos.size) for (const m of G.mon) { const q = A.lentos.get(m.id); if (!q) continue; if (q.hasta < t || m.muerto) { A.lentos.delete(m.id); continue; } const p = A.pos.get(m.id); if (p && m.est !== 'nace' && !m.sale) { m.x = p[0] + (m.x - p[0]) * q.k; m.y = p[1] + (m.y - p[1]) * q.k; if (m.est === 'ataca' && TIPOS[m.t] && TIPOS[m.t].dur) m.q -= (1 - q.k) * dt / TIPOS[m.t].dur; else m.cd += (1 - q.k) * dt; } }
  pasoCarga(dt, E); pasoFel(dt); pasoSinc(dt); pasoCuerdas(dt); pasoMarcas(); pasoReactor();
  const viejos = A.tiros; A.tiros = [];      // lo que nace en este paso (pares, neutrones, trozos) entra en la lista nueva y no se pierde
  A.tiros = viejos.filter(s => s.k === 'cher' ? pasoCher(s, dt) : s.k === 'gam' ? pasoGam(s, dt) : s.k === 'lep' ? pasoLep(s, dt) : s.k === 'nu' ? pasoNu(s, dt) : s.k === 'neu' ? pasoNeu(s, dt) : s.k === 'frag' ? pasoFrag(s, dt) : s.k === 'pbar' ? pasoPbar(s, dt) : s.k === 'gota' ? pasoGota(s) : s.k === 'higgs' ? pasoHiggs9(s) : s.k === 'alfa' ? pasoAlfa(s, dt) : false).concat(A.tiros);
  A.zonas = A.zonas.filter(z => z.k === 'qgp' ? pasoQgp(z, dt) : z.k === 'agua' ? pasoAgua(z) : false);
  A.tecs = A.tecs.filter(c => c.k === 'frio' ? pasoFrio(c, dt) : c.k === 'trampa' ? pasoTrampa(c, dt) : c.k === 'quench' ? pasoQuench(c, dt) : false);
  if (A.burb.length) A.burb = A.burb.filter(b => t - b.t0 < 2.2); if (A.burb.length > 500) A.burb.splice(0, A.burb.length - 500);
  A.pos.clear(); if (A.lentos.size) for (const m of G.mon) if (A.lentos.has(m.id)) A.pos.set(m.id, [m.x, m.y]);
}
// En dibuja(), antes de las partículas. Pinta todo lo propio encima del suelo y de los personajes, como los disparos del juego.
function pintaArmas9(J, t, dtR, pj, bocaX, bocaY) {
  extiendeIconos9(); const A = a9(); if (A.G !== G) return;
  const P3 = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; }, bocaS = [pj[0] + bocaX - CX, pj[1] + bocaY - CY];
  for (const b of A.burb) { const p = P3(b.x, b.y, 0.9), a = clamp(1 - (t - b.t0) / 2.2, 0, 1); PIN.punto(p[0], p[1], mezcla(b.col, BLANCO, 0.3), a, b.g + 1); }      // las burbujas que dejan las espirales, como en una cámara de burbujas
  for (const z of A.zonas) { if (z.k === 'qgp') pintaQgp(z, t, dtR, P3); else if (z.k === 'agua') pintaAgua(z, t, dtR, P3); }
  pintaReactor(t, dtR, P3); pintaMarcas(t, P3);
  for (const c of A.tecs) { if (c.k === 'frio') pintaFrio(c, t, P3); else if (c.k === 'trampa') pintaTrampa(c, t, P3); else if (c.k === 'quench') pintaQuench(c, t, dtR, P3); }
  pintaCuerdas(t, dtR, P3); pintaSinc(J, t, P3); pintaFel(J, t, dtR, P3, bocaS);
  for (const s of A.tiros) { if (s.k === 'cher') pintaCher(s, t, dtR, P3); else if (s.k === 'gam') pintaGam(s, t, P3); else if (s.k === 'lep') pintaLep(s, t, P3); else if (s.k === 'nu') pintaNu(s, t, P3); else if (s.k === 'neu') pintaNeu(s, t, P3); else if (s.k === 'frag') pintaFrag(s, t, P3); else if (s.k === 'pbar') pintaPbar(s, t, P3); else if (s.k === 'gota') pintaGota(s, t, P3); else if (s.k === 'higgs') pintaHiggs9(s, t, P3); else if (s.k === 'alfa') pintaAlfa(s, t, P3); }
  pintaFx(t, dtR, P3);
  // la boca propia de cada arma nueva al disparar: un fogonazo de su color sobre el de su fuerza
  const I0 = INSTRUMENTOS[J.inst[J.kTiro]], eT = t - J.tTiro; if (I0 && I0.a9 && eT >= 0 && eT < 0.12 && !G.fin) { const k = 1 - eT / 0.12, col = { cherenkov: AZUL9, oscilador: VIOL, fision: [0.5, 1, 0.6], activador: [0.5, 1, 0.6], fuenteAlfa: NARANJA, gluones: QG, cuerda: QG, plasmaG: NARANJA, reactor: AZUL9, pares: AMBAR, fel: BLANCO }[J.inst[J.kTiro]] || AMBAR;
    PIN.mancha(bocaS[0], bocaS[1], 14 + 10 * k, 14 + 10 * k, col, 0.8 * k, 1.8); PIN.anillo(bocaS[0], bocaS[1], 4 + 14 * (1 - k), 1.2, col, k); foco(bocaS[0] + CX, bocaS[1] + CY, 20, col, 1.3 * k, 0.5 * k); }
}

// ---------- iconos para la taquilla, el HUD y la pausa de piezas ----------
// Pixel art en código, a 56 px y agrandado al doble sin suavizar, con línea oscura y tres tonos como las piezas de Blender.
let ICONOS9 = false;
function extiendeIconos9() {
  if (ICONOS9) return; let img = null, orden = null; try { img = PIEZAS_IMG; orden = PIEZA_ORDEN; } catch (e) { return; } if (!img || !orden || !img.width) return;
  if (img.complete === false) return; ICONOS9 = true;
  const n0 = Math.round(img.width / 112), c = document.createElement('canvas'); c.width = (n0 + ORDEN9.length) * 112; c.height = 112; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const s = document.createElement('canvas'); s.width = s.height = 56; const q = s.getContext('2d');
  ORDEN9.forEach((id, i) => { q.clearRect(0, 0, 56, 56); try { DIBUJO9[id](q); } catch (e) { console.warn('icono', id, e); } g.imageSmoothingEnabled = false; g.drawImage(s, 0, 0, 56, 56, (n0 + i) * 112, 0, 112, 112); orden[n0 + i] = ARMAS9[id].pz; });
  orden.length = n0 + ORDEN9.length; PIEZAS_IMG = c;
}
if (typeof window !== 'undefined') { const iv = setInterval(() => { extiendeIconos9(); if (ICONOS9) clearInterval(iv); }, 300); }
// Primitivas de los iconos. Todo con borde de 1 px oscuro, relleno, sombra abajo y brillo arriba.
const LIN9 = '#11141a';
function ic9(q, f, fill, sombra, brillo) {
  q.save(); q.beginPath(); f(q); q.fillStyle = fill; q.fill();
  for (const [col, dx, dy, al] of [[sombra, -3, -4, 0.75], [brillo, 2, 3, 0.55]]) { if (!col) continue; q.save(); q.beginPath(); f(q); q.clip(); q.globalAlpha = al; q.fillStyle = col; q.beginPath(); q.rect(0, 0, 56, 56); q.save(); q.translate(dx, dy); f(q); q.restore(); q.fill('evenodd'); q.restore(); }      // sombra abajo a la derecha y brillo arriba a la izquierda
  q.lineWidth = 1.5; q.strokeStyle = LIN9; q.beginPath(); f(q); q.stroke(); q.restore(); }
const rect9 = (x, y, w, h) => (q) => q.rect(x, y, w, h), elip9 = (x, y, rx, ry) => (q) => q.ellipse(x, y, rx, ry, 0, 0, 6.2832), circ9 = (x, y, r) => elip9(x, y, r, r);
const poli9 = (pts) => (q) => { q.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) q.lineTo(pts[i], pts[i + 1]); q.closePath(); };
function base9(q, col) { ic9(q, elip9(28, 47, 21, 6), col || '#3a4250', '#242a33', null); }
function brilla9(q, x, y, r, col) { const g = q.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = g; q.fillRect(x - r, y - r, r * 2, r * 2); }
function raya9(q, x0, y0, x1, y1, w, col) { q.strokeStyle = col; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); }
function punto9(q, x, y, r, col) { q.fillStyle = col; q.beginPath(); q.arc(x, y, r, 0, 6.2832); q.fill(); }
const DIBUJO9 = {
  cherenkov(q) { base9(q); ic9(q, poli9([10, 40, 30, 28, 48, 34, 28, 46]), '#6fb9d9', '#3d7d9e', '#bfeaff'); brilla9(q, 34, 30, 16, 'rgba(90,160,255,0.75)'); raya9(q, 44, 18, 20, 30, 2.5, '#5aa8ff'); raya9(q, 44, 18, 26, 40, 2.5, '#5aa8ff'); raya9(q, 44, 18, 20, 30, 1, '#e8f4ff'); raya9(q, 44, 18, 26, 40, 1, '#e8f4ff'); punto9(q, 44, 18, 3.5, '#9fd6ff'); punto9(q, 44, 18, 1.5, '#ffffff'); },
  cuerda(q) { base9(q); ic9(q, circ9(14, 30, 8), '#e08a3a', '#9a5422', '#ffd9a0'); ic9(q, circ9(42, 26, 8), '#e08a3a', '#9a5422', '#ffd9a0'); brilla9(q, 28, 28, 14, 'rgba(120,255,150,0.6)'); raya9(q, 20, 29, 36, 27, 5, '#2f8a5c'); raya9(q, 20, 29, 36, 27, 2, '#9cffb8'); punto9(q, 24, 28.5, 1.6, '#ff5a40'); punto9(q, 28, 28, 1.6, '#7ff0a0'); punto9(q, 32, 27.5, 1.6, '#5aa8ff'); },
  pares(q) { base9(q); ic9(q, rect9(8, 30, 16, 14), '#6e7684', '#4a5160', '#a9b2c0'); q.strokeStyle = '#ffcf6a'; q.lineWidth = 1.6; q.beginPath(); for (let x = 2; x <= 18; x++) q.lineTo(x, 22 + Math.sin(x * 1.1) * 2.5); q.stroke(); for (const [sg, col] of [[1, '#5aa8ff'], [-1, '#ff5a40']]) { q.strokeStyle = col; q.lineWidth = 1.8; q.beginPath(); let a = sg > 0 ? -0.6 : 0.6, r = 12, x = 22, y = 24; q.moveTo(x, y); for (let i = 0; i < 40; i++) { a += sg * 0.22; r *= 0.955; x += Math.cos(a) * r * 0.18; y += Math.sin(a) * r * 0.18; q.lineTo(x, y); } q.stroke(); } punto9(q, 22, 24, 2.5, '#ffffff'); },
  oscilador(q) { base9(q); ic9(q, rect9(8, 28, 16, 14), '#6b4fa8', '#3e2c6a', '#c79bff'); for (const [f, col] of [[0, '#9fe8ff'], [2.1, '#ffd84a'], [4.2, '#ff72b6']]) { q.strokeStyle = col; q.lineWidth = 2; q.beginPath(); for (let x = 22; x <= 52; x++) q.lineTo(x, 30 + Math.sin(x * 0.35 + f) * 4); q.stroke(); } punto9(q, 52, 30, 2.5, '#ffffff'); },
  enfriamiento(q) { base9(q); ic9(q, rect9(13, 14, 7, 30), '#4fb4cf', '#2a6f85', '#c8f4ff'); ic9(q, rect9(36, 14, 7, 30), '#e08a3a', '#9a5422', '#ffd9a0'); raya9(q, 16, 46, 40, 46, 1.4, '#e8f4ff'); punto9(q, 16.5, 12, 3, '#9fe8ff'); punto9(q, 39.5, 12, 3, '#ffb070'); for (let i = 0; i < 3; i++) { raya9(q, 24 + i * 3, 24, 21 + i * 3, 28, 1.4, '#ffb070'); raya9(q, 21 + i * 3, 28, 24 + i * 3, 32, 1.4, '#ffb070'); } },
  penning(q) { base9(q); ic9(q, rect9(17, 12, 22, 32), '#596170', '#3a404c', '#b4c0c9'); for (let i = 0; i < 3; i++) ic9(q, rect9(15, 17 + i * 9, 26, 4), '#d9a93a', '#8f6a1a', '#ffe9a0'); ic9(q, elip9(28, 12, 11, 4), '#dff6ff', '#9fc8d6', null); brilla9(q, 28, 28, 10, 'rgba(120,230,255,0.5)'); for (let i = 0; i < 5; i++) punto9(q, 22 + i * 3, 30 + Math.sin(i * 2) * 3, 1.3, '#9fe8ff'); },
  fision(q) { base9(q); brilla9(q, 28, 28, 22, 'rgba(140,255,160,0.55)'); ic9(q, circ9(20, 28, 10), '#e08a3a', '#9a5422', '#ffd9a0'); ic9(q, circ9(37, 28, 10), '#8a8f9c', '#5a5f6c', '#d0d6e0'); for (const [x, y, c] of [[16, 24, '#ff7a4a'], [22, 31, '#8a8f9c'], [18, 33, '#ff7a4a'], [34, 23, '#8a8f9c'], [40, 30, '#ff7a4a'], [36, 34, '#8a8f9c']]) punto9(q, x, y, 2.2, c); punto9(q, 8, 12, 2.5, '#c9ced8'); raya9(q, 8, 12, 15, 20, 1, '#9cffb8'); },
  fel(q) { base9(q); for (let i = 0; i < 6; i++) { ic9(q, rect9(6 + i * 7, 18, 6, 5), i % 2 ? '#ff3a2a' : '#19b4ff', null, '#ffffff'); ic9(q, rect9(6 + i * 7, 33, 6, 5), i % 2 ? '#19b4ff' : '#ff3a2a', null, '#ffffff'); } brilla9(q, 44, 28, 12, 'rgba(255,200,90,0.7)'); raya9(q, 4, 28, 54, 28, 4, '#ffb03a'); raya9(q, 4, 28, 54, 28, 1.5, '#ffffff'); },
  sincrotron(q) { base9(q); q.strokeStyle = '#11141a'; q.lineWidth = 6; q.beginPath(); q.ellipse(28, 30, 18, 12, 0, 0, 6.2832); q.stroke(); q.strokeStyle = '#7d8894'; q.lineWidth = 4; q.stroke(); q.strokeStyle = '#9fe8ff'; q.lineWidth = 1; q.stroke(); for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5, x = 28 + Math.cos(a) * 18, y = 30 + Math.sin(a) * 12; punto9(q, x, y, 3, '#9fe8ff'); punto9(q, x, y, 1.2, '#ffffff'); if (i === 0) { raya9(q, x, y, x - Math.sin(a) * 14, y + Math.cos(a) * 9, 2, '#ffe9a0'); } } },
  plasmaG(q) { brilla9(q, 28, 38, 24, 'rgba(255,120,40,0.7)'); ic9(q, elip9(28, 40, 22, 9), '#ff7a26', '#b8401a', '#ffd9a0'); for (let i = 0; i < 9; i++) punto9(q, 14 + (i * 7) % 28, 37 + (i * 5) % 7, 1.8, ['#ff5a40', '#7ff0a0', '#5aa8ff'][i % 3]); ic9(q, circ9(28, 16, 6), '#ffb070', '#e06a20', '#ffffff'); },
  quench(q) { base9(q, '#5a6a80'); ic9(q, rect9(8, 20, 40, 16), '#2c62c4', '#1d3f84', '#8fb8ff'); ic9(q, rect9(20, 24, 16, 8), '#ff9a40', '#c27a3e', '#fff0c0'); for (const [x, y] of [[10, 18], [44, 40], [16, 42]]) { raya9(q, x - 3, y, x + 3, y, 1, '#e8fbff'); raya9(q, x, y - 3, x, y + 3, 1, '#e8fbff'); } raya9(q, 40, 20, 46, 6, 2, '#e8fbff'); },
  gluones(q) { base9(q); brilla9(q, 28, 26, 20, 'rgba(255,210,90,0.8)'); ic9(q, circ9(28, 26, 10), '#ffd25a', '#c8902a', '#fff6d0'); q.strokeStyle = '#7ff0a0'; q.lineWidth = 2; q.beginPath(); q.moveTo(4, 44); q.quadraticCurveTo(8, 18, 20, 24); q.stroke(); q.beginPath(); q.moveTo(52, 44); q.quadraticCurveTo(48, 18, 36, 24); q.stroke(); q.strokeStyle = '#ff7a26'; q.lineWidth = 1.5; q.beginPath(); q.moveTo(28, 20); q.lineTo(33, 29); q.lineTo(23, 29); q.closePath(); q.stroke(); },
  fuenteAlfa(q) { base9(q); ic9(q, rect9(10, 22, 18, 22), '#59636f', '#3a404c', '#9aa6b2'); ic9(q, elip9(19, 22, 9, 3), '#7d8894', null, null); brilla9(q, 36, 26, 14, 'rgba(255,150,60,0.6)'); for (let i = 0; i < 5; i++) { const a = -0.5 + i * 0.25; punto9(q, 30 + Math.cos(a) * (8 + i % 2 * 6), 26 + Math.sin(a) * 14, 2.6, '#ff8a3a'); } },
  activador(q) { base9(q); ic9(q, rect9(30, 14, 8, 30), '#d5dbe0', '#8a95a2', '#ffffff'); ic9(q, rect9(31, 10, 6, 5), '#242a33', null, null); brilla9(q, 16, 28, 12, 'rgba(120,255,140,0.7)'); ic9(q, circ9(16, 28, 6), '#9aa0ab', '#5a5f6c', '#e0e4ea'); for (let i = 0; i < 3; i++) { q.strokeStyle = 'rgba(140,255,160,' + (0.9 - i * 0.25) + ')'; q.lineWidth = 1; q.beginPath(); q.arc(16, 28, 9 + i * 4, 0, 6.2832); q.stroke(); } },
  moderador(q) { base9(q); ic9(q, rect9(14, 16, 28, 28), '#2c62c4', '#1d3f84', '#8fb8ff'); ic9(q, elip9(28, 16, 14, 4), '#bfe6ff', '#7fb0d6', null); for (let i = 0; i < 4; i++) punto9(q, 20 + i * 5, 10 - (i % 2) * 3, 2, 'rgba(230,245,255,0.9)'); for (let i = 0; i < 3; i++) raya9(q, 18 + i * 8, 30, 22 + i * 8, 34, 1, '#9fe8ff'); },
  reactor(q) { brilla9(q, 28, 36, 24, 'rgba(70,140,255,0.85)'); ic9(q, elip9(28, 40, 22, 9), '#2050a8', '#123070', '#7fb4ff'); for (let i = -1; i <= 1; i++) for (let j = 0; j <= 1; j++) ic9(q, rect9(24 + i * 9, 18 + j * 6, 5, 18), '#59636f', '#3a404c', '#b4c0c9'); for (let i = -1; i <= 1; i++) punto9(q, 26.5 + i * 9, 18, 1.8, '#bfe6ff'); },
};
