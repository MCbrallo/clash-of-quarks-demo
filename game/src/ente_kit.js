// Kit de entes. El motor común de los 50 entes del bestiario nuevo.
// Aquí viven la biblia en código, el registro ente2, la tabla física de los 28 de hoy (KIT28), los productos de desintegración,
// las reglas logarítmicas de masa y vida y lo que el kit pone en la sala (borde por carga, giro de color y chapa del símbolo).
// La vitrina, las pruebas de fuerza, la muerte con nombre y el modo detector están en ente_vitrina.js.
// Los entes nuevos van cada uno en su archivo ente_<id>.js y llaman a ente2(id, F). Ver ente_ejemplo.js.
'use strict';

// ===================== la biblia en código =====================
// Todos los colores salen de aquí. Un ente nunca escribe a mano el color de su carga, de su sabor o de sus quarks.
const BIBLIA = {
  // carga eléctrica. Contorno y brillo del borde. luz es el brillo, osc el contorno oscuro
  carga: { neg: { luz: '#2fb8ff', osc: '#06266e' }, pos: { luz: '#ff9a2a', osc: '#6a2604' }, neu: { luz: '#b4bcd8', osc: '#262c48' } },
  // carga de color de los quarks. La antimateria lleva los anticolores
  color: { R: '#ff4646', G: '#46e06a', B: '#4a78ff', C: '#46f0ff', M: '#ff4ae8', Y: '#ffe84a' },
  // sabor. Tinte del cuerpo y anillo del núcleo de ese quark
  sabor: { s: '#9a5cff', c: '#22c4a8', b: '#2440b0', t: '#ffc23a' },
  // luz de los leptones por sabor
  lepton: { e: '#5ae6ff', mu: '#b07aff', tau: '#ff8a3a' },
  // las fuerzas, con los colores de las armas del juego (K_FZ) y la Z
  fuerza: { foton: '#ffc45a', gluon: '#7fe39a', w: '#c79bff', z: '#8c8cff' },
  debil: '#c79bff',            // halo de la fuerza débil y de sus bosones, como el arma W
  aniq: '#ff5ac8',             // chispas rosas de aniquilación en el borde de la antimateria
  nucleon: { p: '#ff8a2a', n: '#9aa0b4' },      // núcleos. Protones naranjas, neutrones grises
  sil: { cuerpo: '#0e1540', halo: 0.32 },        
  // las ocho familias nuevas, con su color de filo y su nombre de pantalla
  familias: {
    leptones: { n: 'LEPTONS', col: '#19b4ff' }, quarks: { n: 'QUARKS & FORCES', col: '#ffd23a' }, mesones: { n: 'MESONS', col: '#b68cff' }, bariones: { n: 'BARYONS', col: '#ff9a1f' },
    antimateria: { n: 'ANTIMATTER', col: '#ff5a8a' }, nucleos: { n: 'NUCLEI & ATOMS', col: '#52e08a' }, detector: { n: 'IN THE DETECTOR', col: '#e0fbff' }, cosmos: { n: 'IN THE COSMOS', col: '#ff7a4a' },
  },
  papeles: ['normal', 'elite', 'jefe', 'especial', 'arma'],
  // clases de tamaño. Alto en texeles del atlas. masa en protones
  clases: {
    diminuto: { min: 26, max: 30, masa: [0, 0.1], halo: true }, pequeno: { min: 32, max: 40, masa: [0.1, 0.7] }, mediano: { min: 48, max: 60, masa: [0.7, 2] },
    grande: { min: 60, max: 72, masa: [2, 10] }, nucleo: { min: 40, max: 110 }, elite: { min: 72, max: 140 }, jefe: { min: 120, max: 200 }, sistema: { min: 40, max: 140 },
  },
  estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
  cuadrosMin: { nace: 4, avanza: 8, avisa: 4, ataca: 6, recibe: 3, atraviesa: 2, cortado: 3, transforma: 4, muere: 8, pose: 12 },
  dur: { nace: 0.6, avanza: 3, avisa: 0.8, ataca: 0.8, recibe: 0.5, atraviesa: 0.5, cortado: 0.6, transforma: 1, muere: 1.4, pose: 2 },
  efectos: ['doble', 'normal', 'poco', 'atraviesa', 'transforma', 'inmune'],
  rotulo: { doble: 'DOUBLE DAMAGE', normal: 'HIT', poco: 'BARELY', atraviesa: 'PASSES THROUGH', transforma: 'TRANSFORMS', inmune: 'IMMUNE' },
  MP: 938.272,                 // la masa del protón en MeV, la vara de las clases
};
const KIT_CLASE_ALIAS = { 'pequeño': 'pequeno', 'núcleo': 'nucleo', 'élite': 'elite' };

// ----- colores -----
const kitRGB = (h) => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const kitHex = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const kitMezcla = (a, b, k) => { const p = kitRGB(a), q = kitRGB(b); return kitHex(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k); };
const kitRGBA = (h, a) => { const c = kitRGB(h); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (+a).toFixed(3) + ')'; };
const kitF = (h) => kitRGB(h).map(v => v / 255);      // en 0..1, para PIN
// Los tres tonos y el brillo de un color, con la luz arriba a la izquierda. Sin degradados suaves (biblia, acabado)
function kitTonos(col) { return { osc: kitMezcla(col, '#05081c', 0.45), med: col, cla: kitMezcla(col, '#ffffff', 0.32), bri: kitMezcla(col, '#ffffff', 0.75) }; }
// Paleta invertida de la antimateria. Gira el tono media vuelta y deja la luz igual. Rojo, verde y azul pasan a cian, magenta y amarillo
function kitInvierte(col) { const [r, g, b] = kitRGB(col), h = kitHSV(r, g, b); return kitDeHSV((h[0] + 0.5) % 1, h[1], h[2]); }
function kitHSV(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h /= 6; if (h < 0) h += 1; } return [h, mx ? d / mx : 0, mx]; }
function kitDeHSV(h, s, v) { const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s); const [r, g, b] = [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][((i % 6) + 6) % 6]; return kitHex(r * 255, g * 255, b * 255); }

// ----- carga -----
// La carga es un número. Las mixtas o de color van en cargaTxt y el número dice cuál manda en el contorno.
function kitCargaNum(F) { if (!F) return 0; if (typeof F.carga === 'number') return F.carga; const s = String(F.carga === undefined ? '' : F.carga).replace('−', '-'); const n = parseFloat(s); return isFinite(n) ? n : 0; }
function kitCargaCol(F) { const q = kitCargaNum(F); return q < 0 ? BIBLIA.carga.neg : q > 0 ? BIBLIA.carga.pos : BIBLIA.carga.neu; }
const kitDoble = (F) => Math.abs(kitCargaNum(F)) >= 2 && Math.abs(kitCargaNum(F)) < 10;      // carga dos, contorno doble. Los núcleos grandes no

// ----- quarks -----
// 'u', 'd', 's', 'c', 'b', 't', con su anti como 'ū' (u y la raya U+0304) o 'anti u'. Devuelve { f: sabor, anti }
const KIT_QQ = { u: 2 / 3, d: -1 / 3, s: -1 / 3, c: 2 / 3, b: -1 / 3, t: 2 / 3 };
function kitQuark(q) { const s = String(q).normalize('NFD').trim(); const anti = /̄|^anti|bar$/i.test(s); const f = s.replace(/anti\s*/i, '').replace(/̄/g, '').replace(/bar$/i, '').trim().charAt(0).toLowerCase(); return { f, anti }; }
function kitCargaQuarks(qs) { let q = 0; for (const x of qs || []) { const k = kitQuark(x); if (KIT_QQ[k.f] === undefined) return null; q += (k.anti ? -1 : 1) * KIT_QQ[k.f]; } return Math.round(q * 3) / 3; }
// Los colores de los núcleos. Barión rojo, verde y azul. Antibarión cian, magenta y amarillo. Mesón un color y su anticolor
function kitColoresQuarks(qs) { const C = BIBLIA.color, col = ['R', 'G', 'B'], anti = { R: 'C', G: 'M', B: 'Y' }; let iq = 0, ia = 0;
  return (qs || []).map(x => { const k = kitQuark(x), sab = BIBLIA.sabor[k.f] || null; if (!k.anti) { const c = col[iq++ % 3]; return { col: C[c], letra: c, anti: false, sabor: sab, f: k.f }; } const c = anti[col[ia++ % 3]]; return { col: C[c], letra: c, anti: true, sabor: sab, f: k.f }; }); }

// ===================== las clases de tamaño =====================
function kitClaseDe(masaMeV, A, papel) { if (papel === 'jefe') return 'jefe'; if (papel === 'elite') return 'elite'; if (A >= 2) return 'nucleo'; if (!(masaMeV > 0)) return 'sistema'; const p = masaMeV / BIBLIA.MP;
  return p < 0.1 ? 'diminuto' : p < 0.7 ? 'pequeno' : p < 2 ? 'mediano' : 'grande'; }
// El alto que le toca. Los núcleos crecen con la raíz cúbica de A, de 40 con 2 nucleones a 110 con 235
function kitAltoClase(clase, A) { clase = KIT_CLASE_ALIAS[clase] || clase; const C = BIBLIA.clases[clase] || BIBLIA.clases.mediano;
  if (clase === 'nucleo' && A >= 2) { const u = (Math.cbrt(A) - Math.cbrt(2)) / (Math.cbrt(235) - Math.cbrt(2)); return { min: Math.round(40 + 70 * u) - 4, max: Math.round(40 + 70 * u) + 4, ideal: Math.round(40 + 70 * u) }; }
  return { min: C.min, max: C.max, ideal: Math.round((C.min + C.max) / 2) }; }

// ===================== reglas logarítmicas =====================
// Masa de 10⁻⁷ MeV (neutrino) a 2·10⁵ MeV (plomo). Vida de 10⁻²⁵ s a estable. Devuelven la posición de 0 a 1 en la regla.
const REGLA = { masa: [1e-7, 2e5], vida: [1e-25, 1e18], estable: 1, finVida: 0.9 };
function reglaMasa(mev) { if (!(mev > 0)) return null; const [a, b] = REGLA.masa; return Math.max(0, Math.min(1, Math.log10(mev / a) / Math.log10(b / a))); }
function reglaVida(s) { if (s === Infinity || s === 'estable') return REGLA.estable; if (!(s > 0)) return null; const [a, b] = REGLA.vida; return Math.max(0, Math.min(1, Math.log10(s / a) / Math.log10(b / a))) * REGLA.finVida; }
// Marcas para pintar cada regla. [posición, texto]
const REGLA_MARCAS = {
  masa: [[1e-6, 'eV'], [1e-3, 'keV'], [1, 'MeV'], [1e3, 'GeV'], [1e5, '100 GeV']].map(([v, s]) => [reglaMasa(v), s]),
  vida: [[1e-24, 'ys'], [1e-21, 'zs'], [1e-18, 'as'], [1e-15, 'fs'], [1e-12, 'ps'], [1e-9, 'ns'], [1e-6, 'µs'], [1e-3, 'ms'], [1, 's'], [3.156e7, 'yr'], [3.156e16, 'Gyr']].map(([v, s]) => [reglaVida(v), s]).concat([[1, 'stable']]),
};
// Cifra corta para la regla. 0.511 MeV, 105.7 MeV, 125 GeV, 2.2 µs, stable
function kitMasaTxt(mev) { if (!(mev > 0)) return '?'; const u = [[1e3, 'GeV'], [1, 'MeV'], [1e-3, 'keV'], [1e-6, 'eV']].find(([k]) => mev >= k) || [1e-6, 'eV']; const v = mev / u[0]; return (v >= 100 ? Math.round(v) : v >= 10 ? v.toFixed(1) : +v.toPrecision(3)) + ' ' + u[1]; }
function kitVidaTxt(s) { if (s === Infinity) return 'stable'; if (!(s > 0)) return '?'; if (s >= 3.156e7) { const y = s / 3.156e7; return (y >= 1e9 ? +(y / 1e9).toPrecision(2) + ' Gyr' : y >= 1e6 ? +(y / 1e6).toPrecision(2) + ' Myr' : +y.toPrecision(2) + ' yr'); }
  const u = [[1, 's'], [1e-3, 'ms'], [1e-6, 'µs'], [1e-9, 'ns'], [1e-12, 'ps'], [1e-15, 'fs'], [1e-18, 'as'], [1e-21, 'zs'], [1e-24, 'ys'], [1e-27, 'ys']].find(([k]) => s >= k); const v = s / u[0]; return (v >= 100 ? Math.round(v) : +v.toPrecision(2)) + ' ' + u[1]; }      // de 100 arriba, la cifra entera

// ===================== los productos de la desintegración =====================
// s es lo que se pinta, n el nombre en inglés, q la carga y tipo cómo se ve (traza, foton, nu, hadron, nucleo, chorro, boson).
// Un producto también puede ser el id de un ente2 o de los 28. Entonces se lee de su ficha (kitProducto).
const PROD = {
  e: { s: 'e⁻', n: 'electron', q: -1, tipo: 'traza', col: BIBLIA.lepton.e }, 'e+': { s: 'e⁺', n: 'positron', q: 1, tipo: 'traza', col: '#ff6ad8', anti: true },
  mu: { s: 'μ⁻', n: 'muon', q: -1, tipo: 'traza', col: BIBLIA.lepton.mu }, 'mu+': { s: 'μ⁺', n: 'antimuon', q: 1, tipo: 'traza', col: BIBLIA.lepton.mu, anti: true },
  tau: { s: 'τ⁻', n: 'tau', q: -1, tipo: 'traza', col: BIBLIA.lepton.tau }, 'tau+': { s: 'τ⁺', n: 'antitau', q: 1, tipo: 'traza', col: BIBLIA.lepton.tau, anti: true },
  nu_e: { s: 'νₑ', n: 'electron neutrino', q: 0, tipo: 'nu', col: BIBLIA.lepton.e }, anu_e: { s: 'ν̄ₑ', n: 'electron antineutrino', q: 0, tipo: 'nu', col: BIBLIA.lepton.e, anti: true },
  nu_mu: { s: 'νμ', n: 'muon neutrino', q: 0, tipo: 'nu', col: BIBLIA.lepton.mu }, anu_mu: { s: 'ν̄μ', n: 'muon antineutrino', q: 0, tipo: 'nu', col: BIBLIA.lepton.mu, anti: true },
  nu_tau: { s: 'ντ', n: 'tau neutrino', q: 0, tipo: 'nu', col: BIBLIA.lepton.tau }, nu: { s: 'ν', n: 'neutrino', q: 0, tipo: 'nu', col: '#b4bcd8' }, anu: { s: 'ν̄', n: 'antineutrino', q: 0, tipo: 'nu', col: '#b4bcd8', anti: true },
  gamma: { s: 'γ', n: 'photon', q: 0, tipo: 'foton', col: BIBLIA.fuerza.foton }, g: { s: 'g', n: 'gluon', q: 0, tipo: 'chorro', col: BIBLIA.fuerza.gluon },
  'pi+': { s: 'π⁺', n: 'pion', q: 1, tipo: 'hadron', col: '#c88cff', qs: ['u', 'd̄'] }, 'pi-': { s: 'π⁻', n: 'pion', q: -1, tipo: 'hadron', col: '#c88cff', qs: ['d', 'ū'] }, pi0: { s: 'π⁰', n: 'neutral pion', q: 0, tipo: 'hadron', col: '#fff0c0', qs: ['u', 'ū'] },
  'K+': { s: 'K⁺', n: 'kaon', q: 1, tipo: 'hadron', col: BIBLIA.sabor.s, qs: ['u', 's̄'] }, 'K-': { s: 'K⁻', n: 'kaon', q: -1, tipo: 'hadron', col: BIBLIA.sabor.s, qs: ['s', 'ū'] }, K0: { s: 'K⁰', n: 'neutral kaon', q: 0, tipo: 'hadron', col: BIBLIA.sabor.s, qs: ['d', 's̄'] },
  p: { s: 'p', n: 'proton', q: 1, tipo: 'hadron', col: BIBLIA.nucleon.p, qs: ['u', 'u', 'd'] }, pbar: { s: 'p̄', n: 'antiproton', q: -1, tipo: 'hadron', col: '#5a3a30', qs: ['ū', 'ū', 'd̄'], anti: true },
  n: { s: 'n', n: 'neutron', q: 0, tipo: 'hadron', col: BIBLIA.nucleon.n, qs: ['u', 'd', 'd'] }, nbar: { s: 'n̄', n: 'antineutron', q: 0, tipo: 'hadron', col: '#3a3a48', qs: ['ū', 'd̄', 'd̄'], anti: true },
  Lambda: { s: 'Λ', n: 'lambda', q: 0, tipo: 'hadron', col: BIBLIA.sabor.s, qs: ['u', 'd', 's'] }, Xi0: { s: 'Ξ⁰', n: 'xi', q: 0, tipo: 'hadron', col: BIBLIA.sabor.s, qs: ['u', 's', 's'] }, 'Xi-': { s: 'Ξ⁻', n: 'xi', q: -1, tipo: 'hadron', col: BIBLIA.sabor.s, qs: ['d', 's', 's'] },
  D0: { s: 'D⁰', n: 'D meson', q: 0, tipo: 'hadron', col: BIBLIA.sabor.c, qs: ['c', 'ū'] }, 'D+': { s: 'D⁺', n: 'D meson', q: 1, tipo: 'hadron', col: BIBLIA.sabor.c, qs: ['c', 'd̄'] },
  Jpsi: { s: 'J/ψ', n: 'J/psi', q: 0, tipo: 'hadron', col: BIBLIA.sabor.c, qs: ['c', 'c̄'] },
  'W+': { s: 'W⁺', n: 'W boson', q: 1, tipo: 'boson', col: BIBLIA.debil }, 'W-': { s: 'W⁻', n: 'W boson', q: -1, tipo: 'boson', col: BIBLIA.debil }, Z: { s: 'Z⁰', n: 'Z boson', q: 0, tipo: 'boson', col: BIBLIA.fuerza.z },
  b: { s: 'b', n: 'bottom quark', q: -1 / 3, tipo: 'chorro', col: BIBLIA.sabor.b }, bbar: { s: 'b̄', n: 'antibottom', q: 1 / 3, tipo: 'chorro', col: BIBLIA.sabor.b, anti: true },
  c: { s: 'c', n: 'charm quark', q: 2 / 3, tipo: 'chorro', col: BIBLIA.sabor.c }, cbar: { s: 'c̄', n: 'anticharm', q: -2 / 3, tipo: 'chorro', col: BIBLIA.sabor.c, anti: true },
  q: { s: 'q', n: 'quark', q: 0, tipo: 'chorro', col: '#ff9a6a' }, qbar: { s: 'q̄', n: 'antiquark', q: 0, tipo: 'chorro', col: '#6ac8ff', anti: true },
  hadrones: { s: 'hadrons', n: 'hadrons', q: 0, tipo: 'chorro', col: '#ff9a6a' },
  alfa: { s: 'α', n: 'alpha', q: 2, tipo: 'nucleo', col: BIBLIA.nucleon.p, A: 4 }, th231: { s: '²³¹Th', n: 'thorium 231', q: 90, tipo: 'nucleo', col: '#9aa0b4', A: 231 },
  in130: { s: '¹³⁰In', n: 'indium 130', q: 49, tipo: 'nucleo', col: '#b8c0d0', A: 130 },
};
// Lo que vale como producto aunque no esté en PROD.
const PROD_ALIAS = { electron: 'e', positron: 'e+', muon: 'mu', antimuon: 'mu+', tauon: 'tau', foton: 'gamma', photon: 'gamma', gluon: 'g', proton: 'p', neutron: 'n', antiproton: 'pbar', antineutron: 'nbar',
  pion: 'pi+', pion_mas: 'pi+', pion_menos: 'pi-', pi_mas: 'pi+', pi_menos: 'pi-', 'π⁰': 'pi0', kaon: 'K0', lambda: 'Lambda', chispa: 'e', antichispa: 'e+', neutrino: 'nu', jpsi: 'Jpsi', 'J/ψ': 'Jpsi', alpha: 'alfa' };
function kitProducto(k) { const a = PROD_ALIAS[k] || k; if (PROD[a]) return Object.assign({ k: a }, PROD[a]);
  const F = enteDatos(k); if (F) return { k, s: F.simbolo || k, n: (F.real || k).toLowerCase(), q: kitCargaNum(F), tipo: F.familia === 'leptones' ? (kitCargaNum(F) ? 'traza' : 'nu') : F.familia === 'nucleos' ? 'nucleo' : 'hadron', col: kitCargaCol(F).luz, ente: k };
  return { k, s: String(k), n: String(k), q: 0, tipo: 'hadron', col: '#c0c8e0', falta: true }; }

// ===================== el registro =====================
// ENTES2[id] es la ficha tal cual se escribió, con lo que el kit rellena por defecto. Manda sobre los 28 de hoy.
const ENTES2 = {}, KIT_AVISOS = {};
const KIT_FAM = Object.keys(BIBLIA.familias);
function ente2(id, F) {
  if (!id || !F) return null;
  const V = F.vitrina = F.vitrina || {}; V.estados = V.estados || BIBLIA.estados.slice(); V.dur = Object.assign({}, BIBLIA.dur, V.dur || {});
  F.id = id; F.clase = KIT_CLASE_ALIAS[F.clase] || F.clase || kitClaseDe(F.masaMeV, F.A, F.papel);
  F.decay = F.decay || []; F.pruebas = F.pruebas || {}; F.fuentes = F.fuentes || []; F.quarks = F.quarks || []; F.tabs = F.tabs || {};
  ENTES2[id] = F; KIT_AVISOS[id] = enteValida(id, F);
  if (KIT_AVISOS[id].length && typeof console !== 'undefined') console.warn('[ente2 ' + id + '] ' + KIT_AVISOS[id].join(' | '));
  return F;
}
// Lo que falta o no cuadra. Lo mismo que mira ente_qa.mjs, en corto
function enteValida(id, F) {
  const out = [], V = F.vitrina || {};
  for (const k of ['familia', 'papel', 'n', 'real', 'simbolo']) if (!F[k]) out.push('falta ' + k);
  if (F.familia && !KIT_FAM.includes(F.familia)) out.push('familia desconocida ' + F.familia);
  if (F.papel && !BIBLIA.papeles.includes(F.papel)) out.push('papel desconocido ' + F.papel);
  if (F.carga === undefined) out.push('falta carga');
  if (F.papel !== 'arma' && F.familia !== 'detector' && F.familia !== 'cosmos' && !(F.masaMeV > 0)) out.push('falta masaMeV');
  if (F.vidaS === undefined && F.papel !== 'arma') out.push('falta vidaS (Infinity si es estable)');
  if (!BIBLIA.clases[F.clase]) out.push('clase desconocida ' + F.clase);
  if (typeof V.pinta !== 'function' && !(F.gemelo && F.anti)) out.push('falta vitrina.pinta');
  for (const e of BIBLIA.estados) if (!(V.estados || []).includes(e)) out.push('falta el estado ' + e);
  for (const f of ['foton', 'gluon', 'w', 'z']) { const P = (F.pruebas || {})[f]; if (!P) out.push('falta la prueba ' + f); else if (!BIBLIA.efectos.includes(P.efecto)) out.push('efecto raro en ' + f); else if (!P.linea) out.push('falta la línea de ' + f); }
  const ps = (F.decay || []).reduce((a, d) => a + (d.p || 0), 0); if (F.decay && F.decay.length && Math.abs(ps - 1) > 0.02) out.push('las p de decay suman ' + ps.toFixed(4));
  if (F.vidaS !== Infinity && F.vidaS > 0 && !(F.decay || []).length) out.push('es inestable y no tiene decay');
  for (const d of F.decay || []) for (const p of d.productos || []) if (kitProducto(p).falta) out.push('producto desconocido ' + p);
  const qq = kitCargaQuarks(F.quarks); if (F.quarks && F.quarks.length && qq !== null && typeof F.carga === 'number' && Math.abs(qq - F.carga) > 0.01) out.push('los quarks suman carga ' + qq + ' y la ficha dice ' + F.carga);
  return out;
}
// Lista de los ente2 que salen en el bestiario. Los ocultos, como ente_zejemplo, no salen
function enteLista() { return Object.keys(ENTES2).filter(k => !ENTES2[k].oculto); }

// ===================== los 28 de hoy (KIT28) =====================
// Física de los entes que aún no se han rehecho. Cifras del PDG 2024 y de NNDC.
// fr dice cómo se pinta con el atlas de hoy. pre es el prefijo de sus cuadros. piezas junta varios cuadros. proc se pinta a mano.
const NEUTRINO_MEV = 1e-7;      // sin masa medida. El plan fija 10⁻⁷ MeV como el extremo de la regla
const KIT28 = {
  chispa: { simbolo: 'e⁻', real: 'Electron', familia: 'leptones', papel: 'normal', nivel: 1, carga: -1, masaMeV: 0.51099895, vidaS: Infinity, quarks: [], sabor: null, lepton: 'e', decay: [], gemelo: null },
  neutrino: { simbolo: 'ν', real: 'Neutrino', familia: 'leptones', papel: 'normal', nivel: 1, carga: 0, masaMeV: NEUTRINO_MEV, vidaS: Infinity, quarks: [], lepton: 'e', decay: [], fr: { flota: true } },
  muon: { simbolo: 'μ⁻', real: 'Muon', familia: 'leptones', papel: 'normal', nivel: 1, carga: -1, masaMeV: 105.6583755, vidaS: 2.1969811e-6, quarks: [], lepton: 'mu', decay: [{ p: 1, productos: ['e', 'anu_e', 'nu_mu'], rot: 'μ⁻ → e⁻ ν̄ₑ νμ' }] },
  jefeZ: { simbolo: 'Z⁰', real: 'Z boson', familia: 'quarks', papel: 'jefe', nivel: 1, carga: 0, masaMeV: 91187.6, vidaS: 2.64e-25, quarks: [],
    decay: [{ p: 0.6991, productos: ['q', 'qbar'], rot: 'Z → q q̄, hadrons' }, { p: 0.2000, productos: ['nu', 'anu'], rot: 'Z → ν ν̄, invisible' }, { p: 0.0337, productos: ['e', 'e+'], rot: 'Z → e⁺ e⁻' }, { p: 0.0337, productos: ['mu', 'mu+'], rot: 'Z → μ⁺ μ⁻' }, { p: 0.0335, productos: ['tau', 'tau+'], rot: 'Z → τ⁺ τ⁻' }] },
  jefeHiggs: { simbolo: 'H⁰', real: 'Higgs boson', familia: 'quarks', papel: 'jefe', nivel: 4, carga: 0, masaMeV: 125200, vidaS: 1.6e-22, quarks: [], fr: { flota: true },
    decay: [{ p: 0.582, productos: ['b', 'bbar'], rot: 'H → b b̄' }, { p: 0.214, productos: ['W+', 'W-'], rot: 'H → W W*' }, { p: 0.082, productos: ['g', 'g'], rot: 'H → g g' }, { p: 0.063, productos: ['tau', 'tau+'], rot: 'H → τ⁺ τ⁻' },
      { p: 0.029, productos: ['c', 'cbar'], rot: 'H → c c̄' }, { p: 0.026, productos: ['Z', 'Z'], rot: 'H → Z Z*' }, { p: 0.0023, productos: ['gamma', 'gamma'], rot: 'H → γ γ' }, { p: 0.0017, productos: ['Z', 'gamma'], rot: 'H → Z γ' }, { p: 0.0002, productos: ['mu', 'mu+'], rot: 'H → μ⁺ μ⁻' }] },
  jefeTop: { debil: true, simbolo: 't', real: 'Top quark', familia: 'quarks', papel: 'jefe', nivel: 6, carga: 2 / 3, cargaTxt: '+2/3', masaMeV: 172570, vidaS: 4.6e-25, quarks: ['t'], sabor: 't', decay: [{ p: 1, productos: ['W+', 'b'], rot: 't → W⁺ b' }],
    fr: { fr: ['jefeTop0_m0', 'jefeTop0_m1'], per: 0.2 } },
  pion: { simbolo: 'π⁺', real: 'Charged pion', familia: 'mesones', papel: 'normal', nivel: 1, carga: 1, cargaTxt: '+1 or −1', masaMeV: 139.57039, vidaS: 2.6033e-8, quarks: ['u', 'd̄'],
    decay: [{ p: 0.999877, productos: ['mu+', 'nu_mu'], rot: 'π⁺ → μ⁺ νμ' }, { p: 0.000123, productos: ['e+', 'nu_e'], rot: 'π⁺ → e⁺ νₑ' }], fr: { flota: true } },
  kaon: { simbolo: 'K⁰', real: 'Neutral kaon', familia: 'mesones', papel: 'normal', nivel: 3, carga: 0, masaMeV: 497.611, vidaS: 8.954e-11, vidaS2: 5.116e-8, quarks: ['d', 's̄'], sabor: 's',
    decay: [{ p: 0.3460, productos: ['pi+', 'pi-'], rot: 'K⁰ₛ → π⁺ π⁻' }, { p: 0.1535, productos: ['pi0', 'pi0'], rot: 'K⁰ₛ → π⁰ π⁰' }, { p: 0.2028, productos: ['pi+', 'e', 'anu_e'], rot: 'K⁰ʟ → π e ν' },
      { p: 0.1352, productos: ['pi+', 'mu', 'anu_mu'], rot: 'K⁰ʟ → π μ ν' }, { p: 0.0976, productos: ['pi0', 'pi0', 'pi0'], rot: 'K⁰ʟ → 3π⁰' }, { p: 0.0627, productos: ['pi+', 'pi-', 'pi0'], rot: 'K⁰ʟ → π⁺ π⁻ π⁰' }, { p: 0.0010, productos: ['pi+', 'pi-'], rot: 'K⁰ʟ → π⁺ π⁻, CP violation' }],
    fr: { flota: true } },
  jpsi: { simbolo: 'J/ψ', real: 'J/psi meson', familia: 'mesones', papel: 'normal', nivel: 6, carga: 0, masaMeV: 3096.9, vidaS: 7.1e-21, quarks: ['c', 'c̄'], sabor: 'c',
    decay: [{ p: 0.877, productos: ['hadrones'], rot: 'J/ψ → hadrons' }, { p: 0.0597, productos: ['e', 'e+'], rot: 'J/ψ → e⁺ e⁻' }, { p: 0.0596, productos: ['mu', 'mu+'], rot: 'J/ψ → μ⁺ μ⁻' }, { p: 0.0037, productos: ['gamma', 'hadrones'], rot: 'J/ψ → γ + hadrons' }] },
  tetraquark: { simbolo: 'Tcc⁺', real: 'Tetraquark Tcc⁺', familia: 'mesones', papel: 'normal', nivel: 9, carga: 1, masaMeV: 3875.1, vidaS: 1.4e-20, quarks: ['c', 'c', 'ū', 'd̄'], sabor: 'c',
    decay: [{ p: 1, productos: ['D0', 'D0', 'pi+'], rot: 'Tcc⁺ → D⁰ D⁰ π⁺' }] },
  proton: { simbolo: 'p', real: 'Proton', familia: 'bariones', papel: 'normal', nivel: 2, carga: 1, masaMeV: 938.27208816, vidaS: Infinity, quarks: ['u', 'u', 'd'], decay: [], gemelo: null },
  neutron: { simbolo: 'n', real: 'Neutron', familia: 'bariones', papel: 'normal', nivel: 2, carga: 0, masaMeV: 939.56542052, vidaS: 878.4, quarks: ['u', 'd', 'd'], decay: [{ p: 1, productos: ['p', 'e', 'anu_e'], rot: 'n → p e⁻ ν̄ₑ' }] },
  neutronLento: { simbolo: 'n', real: 'Thermal neutron', familia: 'bariones', papel: 'normal', nivel: 5, carga: 0, masaMeV: 939.56542052, vidaS: 878.4, quarks: ['u', 'd', 'd'], decay: [{ p: 1, productos: ['p', 'e', 'anu_e'], rot: 'n → p e⁻ ν̄ₑ' }] },
  jefeOmega: { simbolo: 'Ω⁻', real: 'Omega baryon', familia: 'bariones', papel: 'jefe', nivel: 3, carga: -1, masaMeV: 1672.45, vidaS: 8.21e-11, quarks: ['s', 's', 's'], sabor: 's',
    decay: [{ p: 0.678, productos: ['Lambda', 'K-'], rot: 'Ω⁻ → Λ K⁻' }, { p: 0.236, productos: ['Xi0', 'pi-'], rot: 'Ω⁻ → Ξ⁰ π⁻' }, { p: 0.086, productos: ['Xi-', 'pi0'], rot: 'Ω⁻ → Ξ⁻ π⁰' }], hue: [155, 45, 115] },
  pentaquark: { simbolo: 'Pc⁺', real: 'Pentaquark Pc(4440)⁺', familia: 'bariones', papel: 'normal', nivel: 9, carga: 1, masaMeV: 4440.3, vidaS: 3.2e-23, quarks: ['u', 'u', 'd', 'c', 'c̄'], sabor: 'c',
    decay: [{ p: 1, productos: ['Jpsi', 'p'], rot: 'Pc⁺ → J/ψ p' }] },
  antichispa: { simbolo: 'e⁺', real: 'Positron', familia: 'antimateria', papel: 'normal', nivel: 1, carga: 1, masaMeV: 0.51099895, vidaS: Infinity, quarks: [], anti: true, gemelo: 'chispa', lepton: 'e', decay: [], aniquila: ['gamma', 'gamma'] },
  antiproton: { simbolo: 'p̄', real: 'Antiproton', familia: 'antimateria', papel: 'normal', nivel: 7, carga: -1, masaMeV: 938.27208816, vidaS: Infinity, quarks: ['ū', 'ū', 'd̄'], anti: true, gemelo: 'proton', decay: [], aniquila: ['pi+', 'pi-', 'pi0', 'pi+', 'pi-'] },
  antineutron: { simbolo: 'n̄', real: 'Antineutron', familia: 'antimateria', papel: 'normal', nivel: 7, carga: 0, masaMeV: 939.56542052, vidaS: 878.4, quarks: ['ū', 'd̄', 'd̄'], anti: true, gemelo: 'neutron', decay: [{ p: 1, productos: ['pbar', 'e+', 'nu_e'], rot: 'n̄ → p̄ e⁺ νₑ' }] },
  jefeAntihelio: { simbolo: '⁴H̄e', real: 'Antihelium 4', familia: 'antimateria', papel: 'jefe', nivel: 7, carga: -2, masaMeV: 3727.379, vidaS: Infinity, A: 4, quarks: [], anti: true, gemelo: 'alfa', decay: [], aniquila: ['pi+', 'pi-', 'pi0', 'pi+', 'pi-', 'pi0'],
    fr: { piezas: [[['ah_n0'], -12, -15], [['ah_p0'], 12, -15], [['ah_p0'], -12, 2], [['ah_n0'], 12, 2]] } },
  jefeGemelo: { simbolo: 'CPT', real: 'Your antimatter twin', familia: 'antimateria', papel: 'jefe', nivel: 10, carga: 0, masaMeV: 3.9e31, vidaS: Infinity, quarks: [], anti: true, decay: [], aniquila: ['gamma', 'gamma'], fueraRegla: true,
    fr: { fr: ['fisico_0_q'], tinte: [0.16, 0.03, 0.3, 0.42] } },
  alfa: { simbolo: 'α', real: 'Alpha particle', familia: 'nucleos', papel: 'normal', nivel: 5, carga: 2, masaMeV: 3727.379, vidaS: Infinity, A: 4, quarks: [], decay: [] },
  nucleoR: { simbolo: '¹³⁰Cd', real: 'r process nucleus', familia: 'nucleos', papel: 'normal', nivel: 9, carga: 48, masaMeV: 121009, vidaS: 0.234, A: 130, quarks: [], decay: [{ p: 1, productos: ['in130', 'e', 'anu_e'], rot: '¹³⁰Cd → ¹³⁰In e⁻ ν̄ₑ' }],
    fr: { fr: ['kn_nuc3_m0', 'kn_nuc3_m1'], per: 0.3 } },
  nucleo: { simbolo: '²⁰⁸Pb', real: 'Lead 208 nucleus', familia: 'nucleos', papel: 'jefe', nivel: 2, carga: 82, masaMeV: 193687, vidaS: Infinity, A: 208, quarks: [], decay: [] },
  jefeUranio: { debil: false, simbolo: '²³⁵U', real: 'Uranium 235 nucleus', familia: 'nucleos', papel: 'jefe', nivel: 5, carga: 92, masaMeV: 218895, vidaS: 3.21e16, A: 235, quarks: [], decay: [{ p: 1, productos: ['th231', 'alfa'], rot: '²³⁵U → ²³¹Th α' }] },
  apilamiento: { simbolo: 'PU', real: 'Pile up', familia: 'detector', papel: 'normal', nivel: 8, carga: 0, masaMeV: null, vidaS: null, quarks: [], decay: [] },
  jefeDucha: { simbolo: '⁵⁶Fe', real: 'Cosmic ray air shower', familia: 'cosmos', papel: 'jefe', nivel: 8, carga: 26, masaMeV: 52090, vidaS: Infinity, A: 56, quarks: [], decay: [],
    fr: { fr: ['du_lider0', 'du_lider1', 'du_lider2'], per: 0.16 } },
  plasma: { simbolo: 'QGP', real: 'Quark gluon plasma', familia: 'cosmos', papel: 'elite', nivel: 3, carga: 0, masaMeV: null, vidaS: 3.3e-23, quarks: [],
    decay: [{ p: 0.80, productos: ['pi+', 'pi-', 'pi0'], rot: 'QGP → pions' }, { p: 0.14, productos: ['K+', 'K-'], rot: 'QGP → kaons' }, { p: 0.06, productos: ['p', 'pbar'], rot: 'QGP → protons' }], fr: { proc: 'plasma' } },
  jefeKilonova: { simbolo: 'GW', real: 'Binary neutron star merger', familia: 'cosmos', papel: 'jefe', nivel: 9, carga: 0, masaMeV: null, vidaS: null, quarks: [], decay: [],
    fr: { piezas: [[['kn_estrella_m0', 'kn_estrella_m1', 'kn_estrella_m2', 'kn_estrella_m3'], -27, -5], [['kn_estrella_m2', 'kn_estrella_m3', 'kn_estrella_m0', 'kn_estrella_m1'], 27, 0]], per: 0.14 } },
};
// Las pruebas de fuerza que salen de la física, para los 28 y como comprobación de los nuevos (condición 7 del listón)
function kitPruebasFisica(F) {
  const q = kitCargaNum(F), qs = (F.quarks || []).length || (F.familia === 'bariones' || F.familia === 'mesones' || F.familia === 'nucleos' || F.A ? 1 : 0), lep = F.familia === 'leptones' || F.lepton, ligero = F.masaMeV > 0 && F.masaMeV < 1;
  const P = {};
  P.foton = q ? (ligero ? { efecto: 'doble', linea: 'Double damage. It is the lightest thing with charge.' } : qs ? { efecto: 'normal', linea: 'It has charge, so light can push it.' } : { efecto: 'normal', linea: 'It has charge, so light can push it.' })
    : qs ? { efecto: 'poco', linea: 'Barely. No net charge, but charged quarks inside.' } : { efecto: 'atraviesa', linea: 'Passes through. No charge for light to grab.' };
  P.gluon = qs ? { efecto: 'doble', linea: 'Double damage. The strong force pulls on its quarks.' } : { efecto: 'atraviesa', linea: 'Passes through. No quarks for the strong force to hold.' };
  // La W adelanta lo que hace la débil. Lo que se deshace por la débil vive más de 10⁻¹⁴ s (el tau, 3·10⁻¹³). Lo fuerte y lo electromagnético, mucho menos
  const D0 = (F.decay || [])[0], debil = F.debil !== undefined ? F.debil : F.vidaS > 1e-14 && F.vidaS !== Infinity && !!D0;
  P.w = debil ? { efecto: 'transforma', linea: 'The weak force makes it decay now. ' + (D0 && D0.rot ? D0.rot + '.' : '') }
    : F.vidaS === Infinity ? { efecto: 'normal', linea: 'Stable. The W hits it but cannot change it alone.' } : { efecto: 'normal', linea: 'It decays by the strong force, not the weak one. The W only hits it.' };
  P.z = { efecto: 'normal', linea: 'The Z pushes it without changing it. A neutral current.' };
  if (F.familia === 'detector' || F.familia === 'cosmos') { P.foton = { efecto: 'normal', linea: 'Many charged pieces. Light hits them all.' }; P.gluon = { efecto: 'normal', linea: 'Hadrons inside. The strong force bites.' }; P.w = { efecto: 'normal', linea: 'Weak, but it reaches every piece.' }; }
  return P;
}
// Algunas pruebas de los 28 no salen de la regla general. Van a mano, en inglés y con la física del juego de hoy
const KIT28_PRUEBAS = {
  neutrino: { w: { efecto: 'transforma', linea: 'The W turns it into the lepton of its flavour. That is how detectors catch it.' }, z: { efecto: 'normal', linea: 'The Z pushes it without changing it. A neutral current, seen in 1973.' } },
  chispa: { w: { efecto: 'poco', linea: 'Alone it does not change. Next to a proton the W makes a neutron and a neutrino.' } },
  antichispa: { w: { efecto: 'transforma', linea: 'Next to an antiproton the W fuses them. Out come an antineutron and an antineutrino.' } },      // como el electrón, su gemelo, y lo que hace la partida
  proton: { foton: { efecto: 'poco', linea: 'It has charge, but it is heavy. Light barely moves it. Less than half.' }, w: { efecto: 'poco', linea: 'Stable alone. Next to an electron the W makes a neutron and a neutrino.' } },
  antiproton: { foton: { efecto: 'poco', linea: 'Charge, but heavy. Light barely moves it.' }, w: { efecto: 'transforma', linea: 'With a positron beside it, the W fuses them. Out come an antineutron and an antineutrino.' } },      // como el protón y lo que hace la partida
  neutron: { foton: { efecto: 'poco', linea: 'Barely. No net charge, only charged quarks inside.' } },
  neutronLento: { foton: { efecto: 'poco', linea: 'Barely. No net charge, only charged quarks inside.' } },
  jefeZ: { foton: { efecto: 'inmune', linea: 'Immune. No charge. The Z only feels the weak force.' }, gluon: { efecto: 'inmune', linea: 'Immune. No colour charge.' }, w: { efecto: 'normal', linea: 'Only the weak force hurts it. The Z and the W talk to each other.' }, z: { efecto: 'atraviesa', linea: 'Passes through. There is no Z Z Z vertex. A Z cannot push a Z.' } },
  jefeHiggs: { foton: { efecto: 'poco', linea: 'No charge. Light reaches it only through a loop, and that is how it was found.' }, gluon: { efecto: 'poco', linea: 'No colour. Gluons reach it through a top quark loop. That is how the LHC makes it.' }, w: { efecto: 'normal', linea: 'It couples to the W directly. H → W W is its second decay.' }, z: { efecto: 'normal', linea: 'It couples to the Z directly. H → Z Z gave the four lepton peak.' } },
  jefeTop: { gluon: { efecto: 'poco', linea: 'It decays before the strong force can bind it.' }, w: { efecto: 'transforma', linea: 'It decays by the weak force before anything else. t → W⁺ b.' } },
  jpsi: { foton: { efecto: 'poco', linea: 'No net charge. Light barely touches it.' }, gluon: { efecto: 'doble', linea: 'The strong force breaks it. It decays into hadrons almost always.' } },
  kaon: { foton: { efecto: 'poco', linea: 'No net charge. Light barely touches it.' } },
  jefeOmega: { w: { efecto: 'transforma', linea: 'The W changes one strange quark. Ω⁻ → Λ K⁻ or Ξ π.' } },
  alfa: { foton: { efecto: 'poco', linea: 'Charge two, but heavy and tightly bound. Light barely moves it.' }, gluon: { efecto: 'normal', linea: 'Normal. It is very tightly bound, doubly magic.' } },
  nucleo: { foton: { efecto: 'poco', linea: 'Closed, it shrugs it off. Crash it first.' }, gluon: { efecto: 'doble', linea: 'Open, the Gluon tears nucleons off. Spallation.' }, w: { efecto: 'normal', linea: 'Open, the W swaps a neutron for a proton inside.' } },
  jefeUranio: { w: { efecto: 'normal', linea: 'It decays by alpha, not by the weak force. The W only hits it.' } },
  nucleoR: { w: { efecto: 'transforma', linea: 'The W triggers its beta decay. A neutron becomes a proton.' } },
  plasma: { foton: { efecto: 'atraviesa', linea: 'Light crosses the plasma almost untouched. Direct photons escape it.' }, gluon: { efecto: 'poco', linea: 'It swallows coloured energy. Jets lose their energy inside.' }, w: { efecto: 'normal', linea: 'The weak force barely matters at this scale. It only hits.' } },
  jefeGemelo: { foton: { efecto: 'normal', linea: 'Everything hits it, as everything hits you.' }, gluon: { efecto: 'normal', linea: 'Everything hits it, as everything hits you.' }, w: { efecto: 'normal', linea: 'Everything hits it, as everything hits you.' } },
  jefeAntihelio: { foton: { efecto: 'poco', linea: 'Charge minus two, but heavy and tightly bound, like its twin. Light barely moves it.' }, gluon: { efecto: 'normal', linea: 'Normal. Bound as tightly as the alpha, its matter twin.' } },
};
// La ficha unificada de cualquier id. Si hay ente2 manda ese. Si no, se arma desde KIT28, FICHAS y BESTIARIO
const KIT_DATOS = {};
function enteDatos(id) {
  if (ENTES2[id]) return ENTES2[id]; if (KIT_DATOS[id]) return KIT_DATOS[id];
  const B = KIT28[id]; if (!B) return null; const FI = (typeof FICHAS !== 'undefined' && FICHAS[id]) || {};
  const F = Object.assign({ id, viejo: true, n: FI.n || id, real: B.real, monstruo: id, anti: !!B.anti, quarks: [] }, B);
  F.clase = kitClaseDe(F.masaMeV, F.A, F.papel); if (id === 'apilamiento') F.clase = 'sistema';
  F.pruebas = Object.assign(kitPruebasFisica(F), KIT28_PRUEBAS[id] || {});
  F.vitrina = { estados: BIBLIA.estados.slice(), dur: Object.assign({}, BIBLIA.dur) };
  return (KIT_DATOS[id] = F);
}
// La clave del cuaderno donde cuenta un tipo que no tiene ficha propia.
// Un ente2 oculto con cuenta: 'pion' hace que su monstruo (antipion, el π⁻) sume en la ficha del pión. Lo usan π⁻, K⁻ y K̄⁰
function enteCuenta(k) { for (const id in ENTES2) { const F = ENTES2[id]; if (F.cuenta && F.monstruo === k) return F.cuenta; } return null; }
// Todos los ids que el kit sabe pintar: los ente2 visibles y los 28 que no tienen aún su ente2
function enteTodos() { const v = enteLista(); return v.concat(Object.keys(KIT28).filter(k => !v.includes(k) && !Object.values(ENTES2).some(F => F.monstruo === k))); }

// ===================== en la sala =====================
// El borde por carga para el pintor de sprites (pinta.js, uBorde). [r, g, b, modo]. modo 1 brillo del borde, 2 contorno doble
const KIT_BORDE = {};
function kitBordeSala(m) {
  if (!m || !m.t) return null; const k = (m.anti ? 'anti' : '') + m.t; if (KIT_BORDE[k] !== undefined) return KIT_BORDE[k];
  const F = enteDe(m.t, m.anti); if (!F || F.papel === 'jefe' && F.sinBorde) return (KIT_BORDE[k] = null);
  const c = kitF(kitCargaCol(F).luz); return (KIT_BORDE[k] = [c[0], c[1], c[2], kitDoble(F) ? 2 : kitCargaNum(F) ? 1 : 0.6]); }
// El giro de color del sprite (pinta.js, uHue). [centro en grados, ancho, giro]. Lo usa el Omega para pasar de verde a violeta
function kitHueSala(m) { if (!m || !m.t) return null; const F = enteDe(m.t, m.anti); return F && F.hue ? F.hue : null; }
// Qué ficha tiene un tipo de la partida. Primero el ente2 que lo encarna, después los 28. Con la antimateria de los pares, su anti
const KIT_TIPO = {};
function enteDe(tipo, anti) { const k = (anti ? 'anti' : '') + tipo; if (KIT_TIPO[k] !== undefined) return KIT_TIPO[k];
  let F = Object.values(ENTES2).find(E => E.monstruo === k) || ENTES2[k] || enteDatos(k); if (!F && anti) F = enteDatos(tipo);
  return (KIT_TIPO[k] = F || null); }
// La chapa del símbolo sobre el monstruo la primera vez que se ve en la vida del cuaderno (biblia, acabado). Dura 4 s
const KIT_CHAPA = { visto: null, t0: {} };
function kitChapaSala(m, S) {
  if (!m || m.est === 'nace' || m.muerto || typeof G === 'undefined' || !G || G.tutorial) return; const k = (m.anti ? 'anti' : '') + m.t;
  if (KIT_CHAPA.g !== G) { KIT_CHAPA.g = G; KIT_CHAPA.t0 = {}; KIT_CHAPA.visto = {}; }
  if (KIT_CHAPA.visto[k] === undefined) { let nuevo = false; try { const C = window.__coq && window.__coq.guarda().cuaderno; nuevo = !!C && (!!(C.nuevos && C.nuevos[k]) || (C.vistos[k] || 0) <= (G.vistos && G.vistos[k] || 0)); } catch (e) { } KIT_CHAPA.visto[k] = !nuevo; }      /* nueva para el cuaderno: todo lo visto es de esta partida */
  if (KIT_CHAPA.visto[k]) return; if (KIT_CHAPA.t0[k] === undefined) KIT_CHAPA.t0[k] = G.t; const u = (G.t - KIT_CHAPA.t0[k]) / 4; if (u > 1) return;
  const F = enteDe(m.t, m.anti); if (!F || !F.simbolo) return; const T = TIPOS[m.t] || {}, p = S(pies(m.x, m.y, (m.z || 0) + (T.alto || 30) / M.PXM + 0.5));
  TXT_MUNDO.push({ s: F.simbolo, x: p[0], y: p[1] - 22, al: u < 0.85 ? 1 : (1 - u) / 0.15, col: kitCargaCol(F).luz, tam: 16, placa: true }); }

// ===================== piezas de dibujo para los entes =====================
// Todas pintan en el lienzo pequeño de la vitrina, a un texel por píxel, con el pie en (0, 0). El kit pasa después el contorno y el borde.
// Una bola con tres tonos y un brillo, luz arriba a la izquierda. r en texeles
function kitBola(c, x, y, r, col, o) { o = o || {}; const T = kitTonos(col); c.fillStyle = T.osc; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
  c.fillStyle = T.med; c.beginPath(); c.arc(x - r * 0.14, y - r * 0.14, r * 0.82, 0, 6.2832); c.fill(); c.fillStyle = T.cla; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.32, r * 0.48, 0, 6.2832); c.fill();
  if (o.brillo !== false) { c.fillStyle = T.bri; c.fillRect(Math.round(x - r * 0.5), Math.round(y - r * 0.55), Math.max(1, Math.round(r * 0.22)), Math.max(1, Math.round(r * 0.22))); } }
// Un núcleo de quark con su color, su anillo de sabor si es pesado o extraño y la marca de anti
function kitNucleo(c, x, y, r, Q) { if (Q.sabor) { c.fillStyle = Q.sabor; c.beginPath(); c.arc(x, y, r + 1.4, 0, 6.2832); c.fill(); } kitBola(c, x, y, r, Q.col, { brillo: r >= 2 });
  if (Q.anti) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(x - r * 0.6), Math.round(y - r - 2), Math.max(2, Math.round(r * 1.2)), 1); } }
// Los núcleos de una ficha, en fila o en triángulo, con sus colores. Para el pecho de un gólem o el lomo de un mesón
function kitNucleos(c, F, x, y, r, sep, t) { const Q = kitColoresQuarks(F.quarks), n = Q.length; if (!n) return [];
  const pts = n === 2 ? [[-sep / 2, 0], [sep / 2, 0]] : Q.map((_, i) => { const a = -1.5708 + i * 6.2832 / n + (t || 0) * 0.9; return [Math.cos(a) * sep * 0.6, Math.sin(a) * sep * 0.6]; });
  for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; if (n > 2 || i === 0) kitCuerda(c, x + a[0], y + a[1], x + b[0], y + b[1], t || 0, 0.3); }
  Q.forEach((q, i) => kitNucleo(c, x + pts[i][0], y + pts[i][1], r, q)); return pts.map(p => [x + p[0], y + p[1]]); }
// La cuerda de gluon entre dos núcleos. tens de 0 a 1, cuanto más tensa más vibra
function kitCuerda(c, x0, y0, x1, y1, t, tens) { const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L, amp = 0.6 + 1.6 * (tens || 0);
  c.strokeStyle = BIBLIA.fuerza.gluon; c.lineWidth = 1.2; c.beginPath(); for (let k = 0; k <= 8; k++) { const u = k / 8, o = Math.sin(u * Math.PI) * Math.sin(u * 9 - t * 18) * amp; const x = x0 + (x1 - x0) * u + nx * o, y = y0 + (y1 - y0) * u + ny * o; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
// Dos ojos con expresión por estado. mira es -1 o 1. Todas las partículas llevan dos ojos (biblia, acabado)
function kitOjos(c, x, y, sep, r, estado, mira, t) { mira = mira || 1; const cierra = estado === 'muere' ? 0.3 : estado === 'cortado' ? 0.5 : (Math.floor((t || 0) * 0.7) % 5 === 0 && ((t || 0) * 0.7) % 1 < 0.12) ? 0.15 : 1;
  for (const s of [-1, 1]) { const ox = x + s * sep / 2; c.fillStyle = '#ffffff'; c.fillRect(Math.round(ox - r), Math.round(y - r * cierra), Math.round(r * 2), Math.max(1, Math.round(r * 2 * cierra)));
    c.fillStyle = '#0a0e24'; const pr = Math.max(1, Math.round(r * 0.9)); c.fillRect(Math.round(ox - pr / 2 + mira * r * 0.4), Math.round(y - pr / 2), pr, Math.max(1, Math.round(pr * cierra)));
    if (estado === 'avisa' || estado === 'ataca') { c.fillStyle = '#0a0e24'; c.fillRect(Math.round(ox - r - 1), Math.round(y - r - 2 + (s === mira ? 0 : 1)), Math.round(r * 2 + 2), 1); }      // cejas de enfado
    if (estado === 'recibe') { c.fillStyle = '#0a0e24'; c.fillRect(Math.round(ox - r), Math.round(y), Math.round(r * 2), 1); } } }      // ojos apretados al recibir
// El halo de campo de los bosones y de la fuerza débil. Se pinta en el lienzo grande, no en el pequeño, porque es luz
function kitHalo(ctx, x, y, r, col, al) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, kitRGBA(col, 0.55 * (al === undefined ? 1 : al))); g.addColorStop(1, kitRGBA(col, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); }
// Las chispas rosas de aniquilación en el borde de la antimateria, también en la sala. Una cada 0,12 s más o menos, en el filo del sprite
function kitAntiSala(m, o, sx, sy) { if (!m || !SUENA || typeof G === 'undefined' || !G || !G.part) return; const F = enteDe(m.t, m.anti); if (!F || !F.anti) return; const f = M.frames[o.f]; if (!f || azarV() > 0.16) return;
  const a = azarV() * 6.2832, ex = o.ex || 1, ey = o.ey || 1, rx = f.w * ex * 0.46, ry = f.h * ey * 0.46, cx = sx + (f.w / 2 - f.px) * ex * (o.esp ? -1 : 1), cy = sy - f.py * ey + f.h * ey / 2;
  G.part.push({ x: cx + Math.cos(a) * rx + CX, y: cy + Math.sin(a) * ry + CY, vx: Math.cos(a) * 18, vy: Math.sin(a) * 18 - 10, g: 0, v: 0.28, t: 0, c0: [1, 0.85, 0.95], c1: kitF(BIBLIA.aniq), tam: 1 }); }
