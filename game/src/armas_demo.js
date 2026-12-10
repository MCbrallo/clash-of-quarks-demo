'use strict';

// La demo publica los tres primeros niveles. Las armas y habilidades que no se desbloquean antes del nivel 3 salen bloqueadas y
// sin información, y las que solo caen al azar en una partida tienen su propia categoría y no se desbloquean por nivel.
//
// Qué hace este archivo.
// 1. Dice qué entra en la demo. demoVer(k, id) da 'demo' (igual que siempre), 'oculta' (fuera de la demo, silueta y candado y ningún texto)
//    o 'azar' (lo que solo cae al azar dentro de una partida, categoría propia, que en la taquilla tampoco enseña nada).
//    k es el hueco. 0, 1 y 2 las fuerzas, 3 la técnica, 4 la ulti, 5 el atuendo. demoDe(k, id) da además de dónde sale (k, L, R).
// 2. En partida, dentro de la demo solo cae al azar lo de DEMO_AZAR. Lo demás de esa categoría no sale en las pausas ni en las sorpresas.
// 3. Envuelve, sin tocar sus archivos, las funciones de datos de la taquilla, del premio, del final y de la carrera para que lo oculto
//    no enseñe ni nombre ni línea ni cómo se abre, y para que un guardado con cosas de fuera de la demo siga cargando igual.
//    El guardado no se toca. Lo que tenías sigue en GU y vuelve a verse cuando la demo se apague (DEMO.activa false).
// Todo se lee en marcha, nunca al cargar, porque este archivo carga antes que niveles.js, carrera.js e interfaz.js.
// Sin ventana (los bots de node) la demo no se aplica, así sus medidas del juego entero no cambian.

const DEMO = { activa: true, nivMax: 3 };
// Lo que puede caer al azar en una partida de la demo. Los ocho primeros son lo de diseño más avanzado. Con solo esos las victorias del bot
// medio bajaban de 94, 83 y 72 % a 84, 74 y 69 %. Coordinación pidió compensar desde la lista y no desde los jefes, así que entran
// también las seis técnicas y las tres armas de área que más pesan en la pelea.
// Se quedan fuera lo de movilidad y efecto pobre (Lorentz Boost, Townsend Avalanche, Bragg Mirror, Elastic Collision) y dos de cuerpo a cuerpo.
const DEMO_AZAR = ['canonZ', 'campo', 'tunel', 'colimador', 'liana', 'faraday', 'katana', 'punos',
  'ip', 'rf', 'absorbente', 'ciclotronQ', 'vandegraaff', 'zeno', 'granada', 'coulomb', 'decaimiento'];
// Por nivel, medido con 300 partidas del bot medio por nivel. El 1 necesita toda la categoría para volver al 94 %. El 2 con la lista
// entera sobraba (87 %) y con solo técnicas faltaba (77 %), así que lleva DEMO_AZAR sin Coulomb Bomb. El 3 lleva DEMO_AZAR. Lo que no está en DEMO_NIV usa DEMO_AZAR.
const DEMO_NIV = {
  1: DEMO_AZAR.concat(['lorentz', 'avalancha', 'espejoBragg', 'elastico', 'bragg', 'ciclotron']),
  2: DEMO_AZAR.filter(id => id !== 'coulomb'),
};
const demoLista = () => (typeof G !== 'undefined' && G && G.niv && DEMO_NIV[G.niv]) || DEMO_AZAR;
// Atuendos que se abren jugando los niveles 1 a 3 (el de Criogenia pide el Higgs del nivel 4 y el de rayos cósmicos el nivel 8)
const DEMO_ATUENDOS = ['bata', 'noche', 'limpia', 'plomo', 'cinco'];
const DEMO_SERIE = { emisor: 1, latigo: 1, lanzaW: 1, libre: 1, descarga: 1, bata: 1 };
const DEMO_NOMBRE = '???';
function demoActiva() { return !!DEMO.activa && typeof window !== 'undefined' && !globalThis.__demoNo; }
// El nivel que lo da, como premio del jefe o como exclusiva de cinco sigma
function demoNivel(id) {
  if (typeof NIVS === 'undefined' || typeof nivArma !== 'function') return null;
  for (let L = 1; L < NIVS.length; L++) { const N = NIVS[L]; if (N.premios.some(p => nivArma(p) === id)) return { k: 'jefe', L }; if (N.excl && nivArma(N.excl) === id) return { k: 'cinco', L }; }
  return null; }
// Lo que solo llega al azar dentro de una partida. Armas de cuerpo a cuerpo y de área, y las piezas de instrumento y técnica de la pausa
function demoEsAzar(id) {
  if (typeof ORDENMA !== 'undefined' && ORDENMA.includes(id) && !(FICHASMA[id] || {}).soloExcl) return true;
  if (typeof MEJORAS === 'undefined' || typeof ACCESO === 'undefined') return false;
  const M = MEJORAS.find(q => q.inst === id || q.tec === id); return !!(M && ACCESO.some(n => n.ids.includes(M.id))); }
// El hueco de un id cuando no se sabe. 0 a 2 la fuerza, 3 técnica, 4 ulti, 5 atuendo
function demoHueco(id) {
  if (typeof INSTRUMENTOS !== 'undefined' && INSTRUMENTOS[id]) return INSTRUMENTOS[id].fuerza;
  if (typeof TECNICAS !== 'undefined' && TECNICAS[id]) return 3;
  if (typeof ultiDe === 'function' && ultiDe(id)) return 4;
  if (typeof ATUENDOS !== 'undefined' && ATUENDOS.some(a => a.id === id)) return 5;
  return 0; }
function demoDe(k, id) {
  if (k === undefined || k === null) k = demoHueco(id); const on = demoActiva();
  if (DEMO_SERIE[id]) return { ver: 'demo', k: 'serie' };
  if (k === 4) { const R = typeof ultiDe === 'function' ? ultiDe(id) : null, R0 = R ? R.rango : 99; return { ver: !on || R0 <= DEMO.nivMax + 1 ? 'demo' : 'oculta', k: 'rango', R: R0, L: R0 - 1 }; }
  if (k === 5) return { ver: !on || DEMO_ATUENDOS.includes(id) ? 'demo' : 'oculta', k: 'atuendo' };
  const N = demoNivel(id); if (N) return { ver: !on || N.L <= DEMO.nivMax ? 'demo' : 'oculta', k: N.k, L: N.L };
  if (demoEsAzar(id)) return { ver: on ? 'azar' : 'demo', k: 'azar', cae: !on || DEMO_AZAR.includes(id) };
  return { ver: on ? 'oculta' : 'demo', k: 'nada' }; }
function demoVer(k, id) { return demoDe(k, id).ver; }
const demoVale = (k, id) => demoVer(k, id) === 'demo';
// Los niveles de fuera de la demo. Cerrados aunque el guardado los tenga ganados, con candado y sin nombre en el mapa
function demoNivelFuera(L) { return demoActiva() && L > DEMO.nivMax; }
// Si puede caer al azar en esta partida. Fuera de la demo, todo
function demoCae(id) { return !demoActiva() || demoLista().includes(id); }
// Lo de serie de cada hueco, para cuando lo puesto en el guardado no entra en la demo
function demoSerie(k) { return k === 0 ? 'emisor' : k === 1 ? 'latigo' : k === 2 ? 'lanzaW' : k === 3 ? 'libre' : k === 4 ? 'descarga' : 'bata'; }

// ---------- la silueta ----------
// Pinta el dibujo de algo oculto como una sombra plana y fría. Nada del dibujo se distingue salvo el contorno.
let DEMO_LIENZO = null;
function demoSilueta(ctx, pinta, cx, cy, l, alfa) {
  if (typeof document === 'undefined') return; const s = Math.max(8, Math.ceil(l * 1.3)), c = DEMO_LIENZO || (DEMO_LIENZO = document.createElement('canvas'));
  if (c.width < s || c.height < s) { c.width = Math.max(c.width, s); c.height = Math.max(c.height, s); }
  const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, c.width, c.height); q.imageSmoothingEnabled = false;
  try { pinta(q, s / 2, s / 2, l); } catch (e) { }
  q.globalCompositeOperation = 'source-in'; q.fillStyle = '#3d4b8c'; q.fillRect(0, 0, s, s); q.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.globalAlpha *= 0.85 * (alfa === undefined ? 1 : Math.max(0.7, alfa)); ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, s, s, Math.round(cx - s / 2), Math.round(cy - s / 2), s, s); ctx.restore(); }
// El dibujo de un arma o técnica (cuadro de 112 en PIEZAS_IMG) en un contexto cualquiera, centrado
function demoPintaPieza(id) { return (q, cx, cy, l) => { const ix = typeof uiconoArma === 'function' ? uiconoArma(id) : -1; if (ix < 0 || !PIEZAS_IMG) return; q.drawImage(PIEZAS_IMG, ix * 112, 0, 112, 112, Math.round(cx - l / 2), Math.round(cy - l / 2), l, l); }; }
// Para la maquetación nueva. Pinta el icono de cualquier cosa del catálogo, en silueta si no entra en la demo. candado true añade el candado en medio
function demoIcono(ctx, k, id, cx, cy, l, alfa, candado) {
  if (demoVale(k, id)) return false;
  if (k === 4) { const R = typeof ultiDe === 'function' && ultiDe(id); if (R) demoSilueta(ctx, (q, x, y, s) => DEMO_ORIG.ultiIcono(q, R, x, y, s), cx, cy, l, alfa); }
  else demoSilueta(ctx, demoPintaPieza(id), cx, cy, l, alfa);
  if (candado && typeof kcandado === 'function' && ctx === UI_CTX && l >= 26) kcandado(Math.round(cx - 5), Math.round(cy - 7), '#8f9bc4');
  return true; }

// ---------- las envolturas ----------
// Cada una guarda la vieja y la llama siempre. Si la función no existe (la maquetación cambió de nombre), no se envuelve y se avisa en la consola.
// Se asigna por su nombre, una a una, porque el guion entero es un solo script con todas las funciones arriba. Así sobrevive a la minificación.
const DEMO_ORIG = {};
const DEMO_ENV = {
  // en partida. Las pausas no ofrecen lo de la categoría al azar que no entra en la demo, ni lo que ya es premio de nivel
  abiertas(a) { const r = DEMO_ORIG.abiertas(a); if (!demoActiva() || typeof G === 'undefined' || !G || !G.niv) return r;
    const ids = new Set(); r.ids.forEach(pz => { const M = MEJORAS.find(q => q.id === pz), id = M && (M.inst || M.tec); if (!id || demoCae(id)) ids.add(pz); }); return { ids, rar: r.rar }; },
  // al empezar un nivel no se pone nada que no entre en la demo. Se lleva lo de serie y el guardado no cambia
  nivEquipa(id) { if (demoActiva() && !demoVale(null, id)) return; return DEMO_ORIG.nivEquipa(id); },
  carreraUltiPuesta(g) { const id = DEMO_ORIG.carreraUltiPuesta(g); return demoVale(4, id) ? id : 'descarga'; },
  // la escena de ascenso solo presenta ultis de la demo. Si no hay, dice que la siguiente sigue en el taller y no la nombra
  carreraCierra(g, G_, ui) { const F = DEMO_ORIG.carreraCierra(g, G_, ui); if (ui && ui.ascenso && ui.ascenso.nuevas) ui.ascenso.nuevas = ui.ascenso.nuevas.filter(u => demoVale(4, u.id)); return F; },
  ultiIcono(ctx, R, x, y, s) { if (R && !demoVale(4, R.id)) { demoSilueta(ctx, (q, a, b, l) => DEMO_ORIG.ultiIcono(q, R, a, b, l), x, y, s); return; } return DEMO_ORIG.ultiIcono(ctx, R, x, y, s); },
  // la ficha del premio, del final y del selector de niveles
  fichaArma(id) { const F = DEMO_ORIG.fichaArma(id); if (!F || demoVale(null, id)) return F; return Object.assign({}, F, { n: DEMO_NOMBRE, c: DEMO_NOMBRE, ficha: '', fis: '', lic: '', corto: '', fam: -1 }); },      /* sin fuerza, para que la carta no diga ni PHOTON */
  udibujaArma(id, x, y, l, alfa) { if (demoVale(null, id)) return DEMO_ORIG.udibujaArma(id, x, y, l, alfa); demoIcono(UI_CTX, null, id, x + l / 2, y + l / 2, l, alfa, true); return true; },
  // la taquilla
  uinvTiene(k, id, g) { if (!demoVale(k, id)) return false; return DEMO_ORIG.uinvTiene(k, id, g); },
  uinvPuesto(k, g) { const id = DEMO_ORIG.uinvPuesto(k, g); return demoVale(k, id) ? id : demoSerie(k); },
  uinvNuevo(k, o, g) { if (!demoVale(k, o.id)) return false; return DEMO_ORIG.uinvNuevo(k, o, g); },
  uinvNombre(k, id, corto) { if (!demoVale(k, id)) return DEMO_NOMBRE; return DEMO_ORIG.uinvNombre(k, id, corto); },
  uinvLinea(k, id) { if (!demoVale(k, id)) return ''; return DEMO_ORIG.uinvLinea(k, id); },
  uinvComo(o) { const k = o && o.F && o.F.k === 'rango' ? 4 : null; if (o && !demoVale(k, o.id)) return ''; return DEMO_ORIG.uinvComo(o); },
  uinvMarca(o, x, y) { const k = o && o.F && o.F.k === 'rango' ? 4 : null; if (o && !demoVale(k, o.id)) return; return DEMO_ORIG.uinvMarca(o, x, y); },
  uinvIcono(k, id, cx, cy, l, alfa) { if (id !== 'libre' && demoIcono(UI_CTX, k, id, cx, cy, l, alfa)) return; return DEMO_ORIG.uinvIcono(k, id, cx, cy, l, alfa); },
};
// El atuendo. Lo de fuera de la demo no se abre aunque el guardado traiga el récord (se pone la bata en partida) y, mientras se pinta
// la interfaz, quien lo llevaba puesto se ve con la bata. El guardado no cambia.
if (typeof ATUENDOS !== 'undefined') for (const A of ATUENDOS) { const abre = A.abre; A.abre = function (r) { return demoActiva() && !DEMO_ATUENDOS.includes(A.id) ? false : abre.call(this, r); }; }
// Mientras se pinta la interfaz, los atuendos de fuera de la demo no tienen nombre, ni texto, ni cómo se consiguen (vestuario, carnet y menú).
DEMO_ENV.interfaz = function (ctx, k, ui) { if (!demoActiva() || typeof ATUENDOS === 'undefined') return DEMO_ORIG.interfaz(ctx, k, ui);
  const g = ui && ui.guarda, at = g && g.atuendo, quita = at && !demoVale(5, at), guarda = [];
  for (const A of ATUENDOS) if (!demoVale(5, A.id)) { guarda.push([A, { n: A.n, d: A.d, pide: A.pide, prog: A.prog }]); Object.assign(A, { n: DEMO_NOMBRE, d: '', pide: '', prog: undefined }); }
  if (quita) g.atuendo = undefined;
  const txt = []; if (typeof NIV_TXT !== 'undefined') for (const L in NIV_TXT) if (+L > DEMO.nivMax) { txt.push([NIV_TXT[L], NIV_TXT[L].jefe, NIV_TXT[L].nuevo]); NIV_TXT[L].jefe = ''; NIV_TXT[L].nuevo = ''; }
  if (ui && ui.nivFin && ui.nivFin.abre > DEMO.nivMax) ui.nivFin.abre = 0;      /* al ganar el nivel 3 no se anuncia el 4 */
  try { return DEMO_ORIG.interfaz(ctx, k, ui); } finally { if (quita) g.atuendo = at; for (const [A, v] of guarda) Object.assign(A, v); for (const [T, j, n] of txt) { T.jefe = j; T.nuevo = n; } } };
DEMO_ENV.nivEstado = function (L, gu) { const r = DEMO_ORIG.nivEstado(L, gu); return demoNivelFuera(L) ? Object.assign({}, r, { abierto: false, ganado: false, cinco: false, premios: 0 }) : r; };
{ const no = (n, e) => { if (typeof console !== 'undefined') console.warn('demo, no se envuelve', n, e || ''); };
  try { if (typeof nivEstado === 'function') { DEMO_ORIG.nivEstado = nivEstado; nivEstado = DEMO_ENV.nivEstado; } else no('nivEstado'); } catch (e) { no('nivEstado', e); }
  try { if (typeof abiertas === 'function') { DEMO_ORIG.abiertas = abiertas; abiertas = DEMO_ENV.abiertas; } else no('abiertas'); } catch (e) { no('abiertas', e); }
  try { if (typeof nivEquipa === 'function') { DEMO_ORIG.nivEquipa = nivEquipa; nivEquipa = DEMO_ENV.nivEquipa; } else no('nivEquipa'); } catch (e) { no('nivEquipa', e); }
  try { if (typeof carreraUltiPuesta === 'function') { DEMO_ORIG.carreraUltiPuesta = carreraUltiPuesta; carreraUltiPuesta = DEMO_ENV.carreraUltiPuesta; } else no('carreraUltiPuesta'); } catch (e) { no('carreraUltiPuesta', e); }
  try { if (typeof carreraCierra === 'function') { DEMO_ORIG.carreraCierra = carreraCierra; carreraCierra = DEMO_ENV.carreraCierra; } else no('carreraCierra'); } catch (e) { no('carreraCierra', e); }
  try { if (typeof ultiIcono === 'function') { DEMO_ORIG.ultiIcono = ultiIcono; ultiIcono = DEMO_ENV.ultiIcono; } else no('ultiIcono'); } catch (e) { no('ultiIcono', e); }
  try { if (typeof fichaArma === 'function') { DEMO_ORIG.fichaArma = fichaArma; fichaArma = DEMO_ENV.fichaArma; } else no('fichaArma'); } catch (e) { no('fichaArma', e); }
  try { if (typeof udibujaArma === 'function') { DEMO_ORIG.udibujaArma = udibujaArma; udibujaArma = DEMO_ENV.udibujaArma; } else no('udibujaArma'); } catch (e) { no('udibujaArma', e); }
  try { if (typeof uinvTiene === 'function') { DEMO_ORIG.uinvTiene = uinvTiene; uinvTiene = DEMO_ENV.uinvTiene; } else no('uinvTiene'); } catch (e) { no('uinvTiene', e); }
  try { if (typeof uinvPuesto === 'function') { DEMO_ORIG.uinvPuesto = uinvPuesto; uinvPuesto = DEMO_ENV.uinvPuesto; } else no('uinvPuesto'); } catch (e) { no('uinvPuesto', e); }
  try { if (typeof uinvNuevo === 'function') { DEMO_ORIG.uinvNuevo = uinvNuevo; uinvNuevo = DEMO_ENV.uinvNuevo; } else no('uinvNuevo'); } catch (e) { no('uinvNuevo', e); }
  try { if (typeof uinvNombre === 'function') { DEMO_ORIG.uinvNombre = uinvNombre; uinvNombre = DEMO_ENV.uinvNombre; } else no('uinvNombre'); } catch (e) { no('uinvNombre', e); }
  try { if (typeof uinvLinea === 'function') { DEMO_ORIG.uinvLinea = uinvLinea; uinvLinea = DEMO_ENV.uinvLinea; } else no('uinvLinea'); } catch (e) { no('uinvLinea', e); }
  try { if (typeof uinvComo === 'function') { DEMO_ORIG.uinvComo = uinvComo; uinvComo = DEMO_ENV.uinvComo; } else no('uinvComo'); } catch (e) { no('uinvComo', e); }
  try { if (typeof uinvMarca === 'function') { DEMO_ORIG.uinvMarca = uinvMarca; uinvMarca = DEMO_ENV.uinvMarca; } else no('uinvMarca'); } catch (e) { no('uinvMarca', e); }
  try { if (typeof uinvIcono === 'function') { DEMO_ORIG.uinvIcono = uinvIcono; uinvIcono = DEMO_ENV.uinvIcono; } else no('uinvIcono'); } catch (e) { no('uinvIcono', e); }
  try { if (typeof interfaz === 'function') { DEMO_ORIG.interfaz = interfaz; interfaz = DEMO_ENV.interfaz; } else no('interfaz'); } catch (e) { no('interfaz', e); }
}
// Para probar. window.__demo(false) apaga la demo y window.__demo(true) la enciende
if (typeof window !== 'undefined') window.__demo = (on) => { if (on !== undefined) DEMO.activa = !!on; if (typeof INV_CAT !== 'undefined') { try { INV_CAT = null; } catch (e) { } } return DEMO.activa; };
