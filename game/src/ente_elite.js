// Las élites. Una capa de peleas entre el monstruo normal y el jefe.
// Mecanismo común para las cuatro élites (El Mensajero, La Fluctuación, El Horno de Hoyle, La Gota Primordial). Cada una se registra con
// eliteRegistra(id, E) desde su archivo ente_<id>.js y este archivo hace el resto. Una élite por nivel como mucho, en una oleada al azar
// entre E.olas[0] y E.olas[1], con su rótulo de entrada, su placa arriba bajo la de la oleada y la oleada parada mientras pelea.
// E = { nivel, olas: [a, b], retraso (s dentro de la oleada), ritmo (lo que corre la máquina mientras está), entra() que la pone en la sala y devuelve su monstruo,
//       barra(m, El) que da { n, cifra, u, pips, col, titulo, sub } para la placa, col (color de la placa) }.
// La élite avisa al acabar con eliteFin(resultado), con resultado 'gana' (la mediste), 'escapa' (se fue sin premio) o 'sola' (se acabó sola).
// Prueba: window.__elite('mensajero') la lanza ya en la partida en curso, en cualquier nivel.
// Aquí vive también el árbitro común de los momentos épicos de todos los entes.
'use strict';
const ELITES = {};
function eliteRegistra(id, E) { E.id = id; E.olas = E.olas || [4, 6]; E.retraso = E.retraso === undefined ? 3 : E.retraso; E.ritmo = E.ritmo === undefined ? 0.4 : E.ritmo; ELITES[id] = E; return E; }
const eliteDeNivel = (L) => Object.values(ELITES).filter(E => E.nivel === L);
// La élite del nivel. Si hubiera más de una para el mismo nivel, sale una al azar. Se fija al empezar y no cambia
function eliteElige(L) {
  if (!G) return; G.elite = null; const lista = eliteDeNivel(L); if (!lista.length) return;
  const E = lista[Math.floor(azar() * lista.length)], [a, b] = E.olas;
  G.elite = { id: E.id, ola: a + Math.floor(azar() * (b - a + 1)), est: 'espera', tw: 0, t0: 0, m: null, res: null, tFin: 0 };
}
// La lanza. La máquina baja el ritmo y la oleada se queda quieta mientras pelea
function eliteLanza(El) {
  const E = ELITES[El.id]; if (!E) return; El.est = 'viva'; El.t0 = G.t; El.ritmo0 = G.ritmo || 1; G.ritmo = El.ritmo0 * E.ritmo;
  try { El.m = E.entra(El) || null; } catch (e) { console.warn('[elite ' + El.id + '] ' + e); El.est = 'hecha'; G.ritmo = El.ritmo0; return; }
  SON.aviso && SON.aviso(G.J.x, G.J.y); SON.hito && SON.hito(); tiembla(3);
}
// La élite se acaba. resultado 'gana', 'escapa' o 'sola'
function eliteFin(res) {
  const El = G && G.elite; if (!El || El.est !== 'viva') return; El.est = 'hecha'; El.res = res; El.tFin = G.t; G.ritmo = El.ritmo0 || 1;
  G.elitesHechas = (G.elitesHechas || 0) + 1; if (res === 'gana') G.elitesGanadas = (G.elitesGanadas || 0) + 1;
}
const eliteViva = () => !!(G && G.elite && G.elite.est === 'viva');

// ----- El árbitro de los momentos épicos -----
// Un solo momento épico a la vez en la sala. Nunca con jefe, jefe pendiente, Higgs ni élite viva, y con EPICO_HUECO s de calma entre dos.
// Cada momento pregunta epicoLibre(id) justo antes de salir y llama a epicoToma(id, dur, vivo) al salir. dur es lo que dura seguro.
// vivo() es opcional y dice si aún sigue (sus monstruos vivos, su marca puesta). Con vivo el momento dura hasta que acaba, EPICO_TOPE s como mucho.
// La élite espera a que acabe el momento en curso antes de entrar (elitePaso). Cada momento sigue con sus propias reglas (nivel, oleada, sala tranquila).
// G.epicos guarda la lista de los que salieron en la partida, { id, t, ola }, para las pruebas.
const EPICO_HUECO = 4, EPICO_TOPE = 25;
function epicoActivo() {
  const E = G && G.epico; if (!E) return null; let sigue = G.t < E.t0 + E.dur;
  if (!sigue && E.vivo && G.t < E.t0 + EPICO_TOPE) { try { sigue = !!E.vivo(); } catch (e) { sigue = false; } }
  if (sigue) return E; G.epico = null; G.epicoFin = G.t; return null;
}
function epicoLibre(id) {
  if (!G || G.fin || G.tutorial || G.jefe || G.jefePend || G.higgs || eliteViva()) return false;
  if (G.elite && G.elite.est === 'espera' && G.oleada === G.elite.ola) return false;      // la oleada de la élite es suya
  if (epicoActivo()) return false; return G.t - (G.epicoFin === undefined ? -99 : G.epicoFin) >= EPICO_HUECO;
}
// Los momentos del jefe y de la élite en su propia pelea. epicoLibre dice que no con jefe o élite, y es lo que
// tiene que decir a los monstruos de siempre. El jefe y la élite preguntan epicoLibreJefe(id), que dice que sí con jefe o élite viva y ningún otro momento
// en curso. Sin hueco de calma, porque la pelea es suya. Si dice que no, el momento espera y el dueño vuelve a preguntar en su paso. No se pierde ni se pisa.
// Los dos se apuntan igual con epicoToma. G.epicos guarda de quién fue (de 'jefe', 'elite' o 'ente') para las pruebas.
function epicoLibreJefe(id) {
  if (!G || G.fin || G.tutorial) return false; if (!(G.jefe || eliteViva())) return false;
  const E = epicoActivo(); return !E || E.id === id;
}
function epicoToma(id, dur, vivo) { if (!G) return; const de = G.jefe ? 'jefe' : eliteViva() ? 'elite' : 'ente'; G.epico = { id, t0: G.t, dur: dur || 1, vivo: vivo || null, de }; (G.epicos = G.epicos || []).push({ id, t: +G.t.toFixed(1), ola: G.oleada || 0, de }); }
// Cada paso de la oleada. Mira si toca y para el reloj de la oleada mientras la élite está
function elitePaso(dt, tO, oO) {
  const El = G.elite; if (!El || G.fin) return;
  if (El.est === 'espera') { if (G.oleada === El.ola && !G.jefe && !G.jefePend && G.oleada < NIV_OLAS) { El.tw += dt; if (El.tw >= ELITES[El.id].retraso && !epicoActivo()) eliteLanza(El);      /* espera a que acabe el momento épico en curso */ } else if (G.oleada > El.ola) El.est = 'perdida'; return; }
  if (El.est === 'viva') { if (G.oleada === oO) G.tOleada = Math.min(G.tOleada, tO); if (El.m && El.m.muerto && !El.m.eliteSigue) eliteFin('sola'); }
}
// Los enganches. empiezaNivel y nivOleada son de niveles.js, holeada de hud.js. Se envuelven sin tocar esos archivos
if (typeof empiezaNivel === 'function') { const _emp = empiezaNivel; empiezaNivel = function (L) { _emp(L); try { eliteElige(G.niv); } catch (e) { console.warn('eliteElige', e); } }; }
if (typeof nivOleada === 'function') { const _ola = nivOleada; nivOleada = function (dt) { const tO = G.tOleada, oO = G.oleada; _ola(dt); try { elitePaso(dt, tO, oO); } catch (e) { console.warn('elitePaso', e); } }; }
if (typeof holeada === 'function') { const _hol = holeada; holeada = function (ui) { const El = G && G.elite, tapa = El && (El.est === 'viva' || (El.est === 'hecha' && G.t - El.tFin < 2.5)); if (!tapa) _hol(ui); try { eliteHud(ui); } catch (e) { if (!eliteHud.err) { eliteHud.err = 1; console.warn('eliteHud', e); } } }; }
if (typeof window !== 'undefined') window.__elite = (id) => { if (!G || !ELITES[id]) return false; G.elite = { id, ola: G.oleada, est: 'espera', tw: 0, t0: 0, m: null, res: null }; eliteLanza(G.elite); return true; };

// ----- la placa y el rótulo de entrada -----
// La placa va bajo la de la oleada. El rótulo cruza la pantalla a media altura al entrar, con cinta de su color y el nombre grande.
const ELITE_RES = { gana: 'MEASURED', escapa: 'ESCAPED', sola: 'GONE' };
function eliteHud(ui) {
  const El = G && G.elite; if (!El || (El.est !== 'viva' && !(El.est === 'hecha' && G.t - El.tFin < 2.5))) return; const E = ELITES[El.id]; if (!E || !E.barra) return;
  const ctx = UI_CTX, t = G.t, info = E.barra(El.m, El) || {}, col = info.col || E.col || '#7fe8ff', w = 262, x = Math.round(VW / 2 - w / 2), y = 6, ed = t - El.t0;
  const al = El.est === 'hecha' ? Math.max(0, 1 - (t - El.tFin) / 2.5) : Math.min(1, ed / 0.4); ctx.save(); ctx.globalAlpha = al;
  hplaca(x, y, w, 32, col, { c: 4, relleno: 'rgba(6,12,34,0.9)' });
  ctx.fillStyle = col; ctx.fillRect(x + 6, y + 5, 30, 11); ptx('ELITE', x + 21, pcentro(y + 10, 16, 'Jersey'), 16, '#06102a', 'center');
  ptx(info.n || E.n || El.id, x + 42, pcentro(y + 10, 18, 'Jersey'), 18, K.crema, 'left');
  const cifra = El.est === 'hecha' ? ELITE_RES[El.res] || '' : info.cifra || ''; ptx(cifra, x + w - 8, pcentro(y + 10, 18, 'Jersey'), 18, El.est === 'hecha' ? (El.res === 'gana' ? '#9ff6a0' : '#ff9a8a') : (info.colCifra || H_C.amb), 'right');
  if (info.u !== undefined && info.u !== null) hbarra(x + 8, y + 21, w - 16 - (info.pips ? 34 : 0), 4, clamp(info.u, 0, 1), 1, { l: col, luz: '#ffffff', s: info.colS || '#1a5aa8', v: '#0a1030' });
  if (info.pips) info.pips.forEach((p, i) => { const px = x + w - 34 + i * 10; ctx.fillStyle = H_C.tinta; ctx.fillRect(px - 1, y + 19, 8, 8); ctx.fillStyle = p === 1 ? col : p === -1 ? '#ff5a4a' : p === 2 ? '#ffffff' : p === 3 ? '#6a7aa8' : '#2a3458'; ctx.fillRect(px, y + 20, 6, 6); });
  HUD_POS.oleada = [VW / 2, y + 16, w / 2 + 4, w, 32]; ctx.restore();
  // el rótulo de entrada, una franja de lado a lado con cinta de su color
  if (El.est === 'viva' && ed < 3.2) { const a2 = ed < 0.3 ? ed / 0.3 : ed > 2.6 ? Math.max(0, 1 - (ed - 2.6) / 0.6) : 1, yb = Math.round(VH * 0.62); ctx.save(); ctx.globalAlpha = a2;
    ctx.fillStyle = 'rgba(4,8,24,0.84)'; ctx.fillRect(0, yb, VW, 70); for (let i = 0; i < VW; i += 16) { ctx.fillStyle = Math.floor(i / 16 - t * 6) % 2 ? col : '#06102a'; ctx.fillRect(i, yb, 16, 3); ctx.fillRect(i, yb + 67, 16, 3); }
    const tx = Math.round((1 - Math.min(1, ed / 0.35)) * -60); ptx('ELITE', VW / 2 + tx, yb + 6, 16, col, 'center');
    ptx(info.titulo || (info.n || E.n || '').toUpperCase(), VW / 2 + tx, yb + 18, 36, col, 'center', { filo: '#020615', grueso: 4 }); ptx(info.sub || '', VW / 2, yb + 50, 16, K.crema, 'center'); ctx.restore(); }
}
