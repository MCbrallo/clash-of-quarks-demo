'use strict';
// La carrera del físico. Rangos, experiencia, escena de ascenso, elección de ulti y el registro común de ultis.
// Los rangos van de interno a interno premium, interno con paga, interno con nombre en un paper, asociado y más. Cada rango
// desbloquea una ulti.

//
// El registro. Cada ulti_*.js hace a nivel superior (globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({ ... }).
// Los ulti_*.js se cargan antes que este archivo, así que aquí solo se lee el registro en marcha, nunca al cargar.
// Campos. id, rango (1 a 10), n, nc (corto, opcional), ficha (1 o 2 líneas), lic (opcional), radio { quien, l }, col [r, g, b],
// icono(ctx, x, y, s) opcional, usa(J) que devuelve el estado U o null, paso(U, dt) que devuelve false al acabar,
// pinta(U, t, dtR) con PIN debajo de los personajes, pintaArriba(U, t) opcional encima de todo en el lienzo de la interfaz.
// usa y paso no tocan la pantalla, porque los bots corren juego.js en node.

(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'descarga', rango: 1, n: 'Beam Discharge', nc: 'Descarga', col: [1, 0.72, 0.25],
  ficha: ['Fifteen fast magnets throw the whole beam out of the CERN ring in one lap.', 'Ten more magnets sweep it in loops over a carbon block almost 8 metres long, so no spot melts.'],      
  lic: 'The real beam dump is a block in its own tunnel, not in the hall.',
  radio: null,
  icono(ctx, x, y, s) { if (typeof ob15Icono === 'function' && ob15Icono(ctx, 'descarga', x, y, s)) return; u11IconoRayo(ctx, x, y, s); },      
});

// ---------- los rangos ----------
// xp es lo que hace falta acumulado. La curva da un rango por nivel ganado a la primera, más o menos.
// Umbrales medidos con bots que juegan la carrera entera (juego/poderes12_sim.js xp). Ganar el nivel L da el rango L + 1 hasta el 9, y el Nobel llega con el gemelo.
// esc es la escena de ascenso. Dos mensajes de dos líneas como mucho, con quien lo dice.
const RANGOS = [null,
  { n: 'Intern', xp: 0, col: '#e0b232', tin: '#2a1c00' },
  { n: 'Premium Intern', xp: 450, col: '#f2c94c', tin: '#2a1c00', esc: [['varela', 'HR made you a Premium Intern. I signed it without reading. Well done.'], ['souto', 'Premium means your chair has all four wheels. Don\'t get used to it.']] },
  { n: 'Paid Intern', xp: 1000, col: '#7fd36a', tin: '#0d2a08', esc: [['varela', 'Good news. From this month you\'re a Paid Intern. Try not to spend it all.'], ['souto', 'Paid in what, exactly, is still being discussed. Bring a sandwich.']] },
  { n: 'Intern With a Name on a Paper', xp: 1450, col: '#52d6c4', tin: '#04261f', esc: [['varela', 'Your name is on a paper. Author 2,847 of 2,912. I checked twice.'], ['souto', 'Your mum will look for it. Give her a week and a magnifying glass.']] },
  { n: 'Research Associate', xp: 1950, col: '#5aa8ff', tin: '#04163a', esc: [['varela', 'The committee said yes. Research Associate. Nobody was awake.'], ['souto', 'You get a desk. It\'s in the corridor, but it\'s a desk.']] },
  { n: 'Postdoc', xp: 2550, col: '#8f8cff', tin: '#100c3a', esc: [['varela', 'Thesis defended. Doctor. You\'re a Postdoc now.'], ['souto', 'Two year contract. Start the next application tonight.']] },
  { n: 'Postdoc Again', xp: 3250, col: '#b68cff', tin: '#1e0c3a', esc: [['varela', 'Your contract ran out, so we hired you as a Postdoc again.'], ['souto', 'Same desk, new badge, same coffee. Welcome back.']] },
  { n: 'Staff Scientist', xp: 4000, col: '#ff8fd0', tin: '#3a0c26', esc: [['varela', 'A permanent job. You\'re a Staff Scientist. No running away now.'], ['souto', 'Permanent means every meeting. Every single one. Forever.']] },
  { n: 'Principal Investigator', xp: 5000, col: '#ff9a4a', tin: '#3a1604', esc: [['varela', 'You won the grant. Principal Investigator. Now you\'re the one I nag.'], ['souto', 'Now you stop doing science and write reports about science.']] },
  { n: 'Nobel Laureate', xp: 6900, col: '#ffe066', tin: '#3a2a00', esc: [['varela', 'Stockholm rang. They said yes. Nobel Laureate. I\'m only a bit jealous.'], ['souto', 'Still no parking space. I asked.']] },
];
const RANGO_MAX = RANGOS.length - 1;
function carreraRango(xp) { let r = 1; for (let i = 1; i <= RANGO_MAX; i++) if (xp >= RANGOS[i].xp) r = i; return r; }

// ---------- el registro de ultis ----------
let ULTI_MAPA = null, ULTI_N = -1;
function ultiTodas() { const R = (typeof globalThis !== 'undefined' && globalThis.ULTIS_REG) || [];
  if (R.length !== ULTI_N) { ULTI_MAPA = {}; for (const u of R) if (u && typeof u.id === 'string' && u.rango >= 1) ULTI_MAPA[u.id] = u; ULTI_N = R.length; }
  return ULTI_MAPA; }
function ultiDe(id) { return ultiTodas()[id] || null; }
// En orden de rango. Si dos comparten rango, primero la que se registró antes
function ultiLista() { return Object.values(ultiTodas()).sort((a, b) => a.rango - b.rango); }
function ultiAbierta(id, rango) { const U = ultiDe(id); return !!U && U.rango <= rango; }

// ---------- el guardado ----------
// GU.carrera = { xp, visto, ulti, oidas }. visto es el rango más alto que ya se celebró con su escena. oidas, las ultis cuya frase de radio ya sonó.
// Nadie empieza de cero ni pierde nada.
const XP_NIVEL = (L) => 1 + 0.15 * (clamp(L, 1, 10) - 1);
function carreraDeAntes(b) { let xp = 0; const n = (b && b.niveles) || {};
  for (let L = 1; L <= 10; L++) { const q = n[L]; if (!q) continue; xp += XP_NIVEL(L) * (8 * Math.min(10, +q.mejorOla || 0) + (q.jefe ? 150 : 0) + (q.cinco ? 100 : 0)); }
  const med = (b && b.cuaderno && b.cuaderno.medidos) || {}; let esp = 0, tot = 0; for (const k in med) { if (med[k] > 0) { esp++; tot += +med[k] || 0; } }
  xp += esp * 20 + Math.min(400, tot) + Math.min(30, (b && b.records && b.records.partidas) || 0) * 6; return Math.floor(xp); }
function carreraLimpia(c, b) {
  const o = { xp: 0, visto: 1, ulti: 'descarga', oidas: {} };
  if (c && typeof c === 'object') { o.xp = Math.max(0, Math.floor(+c.xp || 0)); o.visto = clamp(Math.floor(+c.visto || 1), 1, carreraRango(o.xp)); o.ulti = typeof c.ulti === 'string' ? c.ulti.slice(0, 32) : 'descarga'; if (c.oidas && typeof c.oidas === 'object') for (const k in c.oidas) if (c.oidas[k]) o.oidas[k] = true; }
  else { o.xp = carreraDeAntes(b); o.visto = carreraRango(o.xp); }      // los rangos que ya tenía no se celebran de golpe. Las ultis abiertas salen marcadas como nuevas en la taquilla
  return o; }
// Dos guardados se juntan con el máximo y la unión. La ulti elegida, la del más nuevo
function carreraJunta(a, b, aNuevo) { const ca = carreraLimpia(a, null), cb = carreraLimpia(b, null), n = aNuevo ? ca : cb;
  return { xp: Math.max(ca.xp, cb.xp), visto: Math.max(ca.visto, cb.visto), ulti: n.ulti, oidas: Object.assign({}, ca.oidas, cb.oidas) }; }
function carreraDe(g) { if (!g) return carreraLimpia(null, null); if (!g.carrera || typeof g.carrera !== 'object') g.carrera = carreraLimpia(null, g); return g.carrera; }
// La ulti que se lleva. Si la elegida no existe todavía o el rango no llega, la Descarga
function carreraUltiPuesta(g) { const c = carreraDe(g), r = carreraRango(c.xp); return ultiAbierta(c.ulti, r) ? c.ulti : 'descarga'; }

// ---------- la experiencia de una partida ----------
// Jugar un nivel da por cada oleada a la que llegas, derrotar al jefe, llegar a cinco sigma y medir monstruos.
// La primera vez vale más que las siguientes y los niveles altos multiplican.
function carreraCuenta(g, G_) { const L = G_.niv || 1, k = XP_NIVEL(L), q = (g.niveles || {})[L] || {}, partes = [];
  const olas = Math.min(G_.oleada || 1, 10); partes.push(['Waves reached', Math.round(8 * olas * k)]);
  if (G_.gana) partes.push([q.jefe ? 'Boss again' : 'Boss defeated', Math.round((q.jefe ? 60 : 150) * k)]);
  if (G_.cinco) partes.push([q.cinco ? 'Five sigma again' : 'Five sigma', Math.round((q.cinco ? 40 : 100) * k)]);
  let nm = 0, nuevos = 0; const med = G_.medidos || {}, cu = (g.cuaderno && g.cuaderno.medidos) || {};
  for (const t in med) { const v = +med[t] || 0; if (!v) continue; nm += v; if ((cu[t] || 0) <= v) nuevos++; }      // vuelca ya pasó lo de esta noche al cuaderno. Si el cuaderno no tiene más que esto, es la primera vez
  if (nm) partes.push(['Monsters measured', Math.round(Math.min(60, nm * 2) * k)]);
  if (nuevos) partes.push(['New species measured', Math.round(nuevos * 20 * k)]);
  return partes; }
// Desde cierraPartida, antes de cierraNivel, así los niveles aún dicen si era la primera vez
function carreraCierra(g, G_, ui) {
  if (!g || !G_ || !G_.niv || (ui && (ui.tutorial || ui.practica))) return null;
  const c = carreraDe(g), xp0 = c.xp, r0 = carreraRango(xp0), partes = carreraCuenta(g, G_), suma = partes.reduce((a, p) => a + p[1], 0);
  c.xp = xp0 + suma; const r1 = carreraRango(c.xp);
  const F = { xp0, xp1: c.xp, suma, partes, r0, r1, t0: ui ? ui.t : 0 }; if (ui) ui.carreraFin = F;
  if (r1 > c.visto) { const nuevas = ultiLista().filter(u => u.rango > c.visto && u.rango <= r1); if (ui) ui.ascenso = { de: c.visto, a: r1, nuevas, t0: null }; c.visto = r1; }
  return F; }
// Al empezar un nivel. Lleva la ulti elegida si se puede
function carreraEquipa(g) { if (typeof G === 'undefined' || !G) return; G.ultiId = carreraUltiPuesta(g); }

// ---------- en la sala (juego.js llama a esto) ----------
function ultiLanza(E) {
  if (E) G.ultiE = { apx: E.apx, apy: E.apy, tx: E.tx, ty: E.ty };      // hacia dónde apunta al apretar F, para las ultis que caen en un punto
  const J = G.J, id = G.ultiId || 'descarga', R = ultiDe(id);
  if (!R || id === 'descarga' || typeof R.usa !== 'function') { usaUlti(); return; }
  let U = null; try { U = R.usa(J); } catch (e) { ultiFallo(e); U = null; }
  if (!U) return;
  U.id = id; U.t0 = G.t; G.ulti = U; J.ulti = 0; G.ultis++; ultiRadio(R);
}
function ultiPaso(dt) { const U = G.ulti; if (!U) return; const R = ultiDe(U.id); let sigue = false;
  try { sigue = !!R && R.paso(U, dt) !== false; } catch (e) { ultiFallo(e); sigue = false; }
  if (!sigue || G.t - U.t0 > 15) G.ulti = null; }
// Lo que cuesta llenar la barra en un nivel. Medido con bots, con 100 sucesos la ulti salía cada 25 a 45 s de pelea.
// Con el precio base (1,6) sale cada 50 a 70 s, y las ultis de rango alto, que llevan su propio precio (carga, de 1,1 a 1,4), cada 60 a 90 s.
// Fuera de los niveles (tutorial, práctica, partida libre) el precio es 1 y nada cambia.
const ULTI_PRECIO_BASE = 1.6;
function ultiPrecio() { if (typeof G === 'undefined' || !G || !G.niv) return 1; const R = ultiDe(G.ultiId || 'descarga'); return ULTI_PRECIO_BASE * ((R && R.carga) || 1); }
function ultiFallo(e) { try { if (typeof console !== 'undefined') console.error('ulti', e); } catch (q) { } }
// La primera vez que sale en partida, su frase de física por radio
function ultiRadio(R) {
  if (!R.radio || typeof window === 'undefined' || !window.UI || !UI.guarda || UI.tutorial) return; const c = carreraDe(UI.guarda); if (c.oidas[R.id]) return; c.oidas[R.id] = true;
  if (typeof window.radioJuego === 'function') window.radioJuego(R.radio.l.join(' '), 7, String(R.radio.quien || 'souto').toLowerCase()); }
// Desde dibuja.js, donde se pinta la Descarga
function ultiPinta(t, dtR) { const U = G.ulti; if (!U) return; const R = ultiDe(U.id); if (!R || typeof R.pinta !== 'function') return; try { R.pinta(U, t, dtR); } catch (e) { ultiFallo(e); } }
// Desde interfaz.js, encima de la sala y debajo del marcador
function ultiArriba(ui) { if (typeof G === 'undefined' || !G || !G.ulti) return; const R = ultiDe(G.ulti.id); if (!R || typeof R.pintaArriba !== 'function') return; try { UI_CTX.save(); R.pintaArriba(G.ulti, G.t); } catch (e) { ultiFallo(e); } UI_CTX.restore(); }
// El nombre del botón de la F. La Descarga sigue usando su clave en español para que la traduzca el diccionario
function ultiCorto(tactil) { const id = (typeof G !== 'undefined' && G && G.ultiId) || 'descarga'; if (id === 'descarga') return tactil ? 'Haz' : 'Descarga'; const R = ultiDe(id); return R ? (R.nc || R.n) : 'Descarga'; }
function ultiIconoHud(ctx, x, y, s, lista) { const id = (typeof G !== 'undefined' && G && G.ultiId) || 'descarga'; if (id === 'descarga' && typeof ob15Icono !== 'function') return false; const R = ultiDe(id);      /* La Descarga también lleva su dibujo en el HUD y no el rayo genérico */ if (!R) return false;
  ctx.save(); if (!lista) ctx.globalAlpha *= 0.55; ultiIcono(ctx, R, x, y, s); ctx.restore(); return true; }
function ultiIcono(ctx, R, x, y, s) { if (R && typeof R.icono === 'function') { try { R.icono(ctx, x, y, s); return; } catch (e) { ultiFallo(e); } }
  const c = R ? R.col : [0.6, 0.7, 1]; ctx.fillStyle = css(c); ctx.beginPath(); ctx.arc(x, y, s * 0.42, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#050818'; ctx.font = kfu(Math.round(s * 0.5), 'Goldman'); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText((R ? R.n : '?')[0], x, y + 1); ctx.textBaseline = 'top'; }
// El icono de la Descarga, un rayo ámbar en un aro
function u11IconoRayo(ctx, x, y, s) { const k = s / 32; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.fillStyle = '#3a1a04'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.2832); ctx.fill(); ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, 13, 0, 6.2832); ctx.stroke();
  ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.moveTo(3, -12); ctx.lineTo(-7, 2); ctx.lineTo(-1, 2); ctx.lineTo(-4, 12); ctx.lineTo(7, -3); ctx.lineTo(1, -3); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(-1, -8, 2, 6); ctx.restore(); }

// ---------- ayudas comunes para quien escribe ultis ----------
// En pantalla, en píxeles internos, desde metros del suelo
function u11S(x, y, z) { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; }
const u11R = (m) => (TIPOS[m.t] || { r: 0.6 }).r;
const u11Vivo = (m) => !!m && !m.muerto && m.est !== 'nace' && !m.sale;
// Contra un jefe la ulti pega ULTI_JEFE_K veces más, porque es un blanco enorme y se lleva casi toda la energía.
// Así casi todas llegan a su tope (capJefe, del 10 al 14 % de la barra por lanzamiento) y la ulti gira la pelea sin borrar al jefe.
// El tope cuenta la barra entera (G.jefe.hpMax) y todos los cuerpos juntos, que el top tiene dos y el uranio se parte.
const ULTI_JEFE_K = 3;
function ultiVidaJefe(m) { const B = typeof G !== 'undefined' && G && G.jefe; return (B && B.hpMax) || m.hpMax || (TIPOS[m.t] || {}).hp || 1000; }
const u11Jefe = (m) => m.t === 'nucleo' || !!(TIPOS[m.t] && TIPOS[m.t].jefe);
// La carga eléctrica de verdad, de su ficha del bestiario. El antimonstruo la tiene al revés. Si no hay ficha, la tabla del Fotón
function u11Carga(m) { const k = (m.anti ? 'anti' : '') + m.t, F = (typeof FICHAS !== 'undefined') && (FICHAS[k] || FICHAS[m.t]);
  if (F && F.carga !== undefined) { const v = parseFloat(String(F.carga).replace('−', '-').replace('+', '')); if (isFinite(v)) return FICHAS[k] || !m.anti ? v : -v; }
  const s = { chispa: -1, muon: -1, proton: 1, pion: 1, nucleo: 82 }[m.t]; if (s) return m.anti ? -s : s; return (TABLA[0][m.t] || 0) >= 0.45 ? (m.anti ? -1 : 1) : 0; }
const u11Hadron = (m) => (TABLA[1][m.t] || 0) > 0 || !!(TIPOS[m.t] && (TIPOS[m.t].q >= 2 || TIPOS[m.t].nucleones));
// Para el ataque en seco: si estaba atacando, lo corta
function u11Corta(m) { if (m.est === 'ataca') { m.est = 'vive'; m.q = 0; m.cd = Math.max(m.cd || 0, 1); if (!(typeof VUELA !== 'undefined' && VUELA[m.t])) m.z = 0; } }
// Daño de ulti. Al neutrino no lo para casi nada, así que cada ulti dice si le llega (U.aNeutrino). A un jefe le quita como mucho
// una parte de su vida por lanzamiento (U.capJefe, 12 por ciento si no dice), para que sea un golpe gordo y no un atajo
// Lo que una ulti no toca. Sin carga ni color solo siente la débil, salvo que la ulti la lleve (aNeutrino, la Supernova)
const u11Pasa = (U, m) => !U.aNeutrino && (m.t === 'neutrino' || (typeof soloDebil === 'function' && soloDebil(m)));
function u11Dana(U, m, d, col, f) { if (!u11Vivo(m) || !(d > 0)) return 0; let q = d;
  if (u11Pasa(U, m)) { if (G.t - (m.tNo || -9) > 0.6) { m.tNo = G.t; texto(m.x, m.y + 0.6, 'lo atraviesa', [0.6, 0.66, 0.75]); } return 0; }      /* Neutrino, mensajero y Z. Sin carga ni color solo lo toca la débil */
  if (u11Jefe(m)) { q *= ULTI_JEFE_K; const mx = ultiVidaJefe(m), cap = mx * (U.capJefe || 0.12); U.dJ = U.dJ || {}; const ya = U.dJ.jefe || 0; q = Math.min(q, cap - ya); if (q <= 0) return 0; U.dJ.jefe = ya + q; }      /* El tope es de la barra entera del jefe, sume los cuerpos que sume */
  m.hp -= q; if (q >= 4) m.golpe = 0.12; if (typeof numero === 'function') numero(m, q, col || BLANCO); else texto(m.x, m.y, String(Math.round(q)), col || BLANCO);
  if (m.hp <= 0 && !m.muerto) mata(m, f === undefined ? 3 : f); return q; }
// Empuje en metros por segundo, que el monstruo suelta poco a poco (kx se frena un 14 por ciento por paso). Los jefes casi no se mueven
function u11Empuja(m, ux, uy, v) { const k = u11Jefe(m) ? 0.08 : 1; m.kx += ux * v * k; m.ky += uy * v * k; }
// Un tinte sobre el dibujo del monstruo hasta un momento (lo lee dibuja.js)
function u11Tinte(m, c, hasta) { m.tU = { c, hasta }; }
function u11Son(f) { try { if (typeof SON !== 'undefined' && SON && SON.c) f(SON); } catch (e) { } }
// Partículas con física en metros. Gravedad, rebote en el suelo con pérdida y rozamiento. Solo se ven, así que viven en el estado visual de la ulti
function u11Chispa(arr, o) { arr.push(Object.assign({ x: 0, y: 0, z: 0.5, vx: 0, vy: 0, vz: 0, g: 18, reb: 0.42, roz: 0.7, aire: 0.4, t: 0, v: 1, c0: [1, 1, 1], c1: [0.5, 0.5, 0.5], tam: 2, al: 1, glow: 0 }, o)); }
function u11Chispas(arr, dt) { for (const p of arr) { p.t += dt; const a = Math.exp(-p.aire * dt); p.vx *= a; p.vy *= a; p.vz -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (p.z < 0) { p.z = 0; if (p.vz < -1.2) { p.vz = -p.vz * p.reb; p.vx *= p.roz; p.vy *= p.roz; } else { p.vz = 0; p.vx *= Math.exp(-6 * dt); p.vy *= Math.exp(-6 * dt); } } }
  for (let i = arr.length - 1; i >= 0; i--) if (arr[i].t >= arr[i].v) arr.splice(i, 1); }
function u11PintaChispas(arr) { for (const p of arr) { const u = p.t / p.v, s = u11S(p.x, p.y, p.z), c = mezcla(p.c0, p.c1, u), al = p.al * (1 - u * u);
    if (p.glow) PIN.mancha(s[0], s[1], p.glow, p.glow, c, 0.35 * al, 1.6); PIN.punto(s[0] - p.tam / 2, s[1] - p.tam / 2, c, al, p.tam);
    if (p.z < 0.05 && p.glow) PIN.mancha(s[0], s[1] + 1, p.glow * 1.4, p.glow * 0.5, c, 0.15 * al, 2); } }
const u11Suave = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const u11Sale = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
// Dónde cae algo a d metros delante del físico, dentro de la sala
function u11Delante(J, d) { return [clamp(J.x + J.fx * d, -LIM.x + 2, LIM.x - 2), clamp(J.y + J.fy * d, LIM.y0 + 2, LIM.y1 - 2)]; }

// ---------- la interfaz ----------
// El rango en la banda amarilla del carnet de la taquilla. Si no cabe en una línea, en dos con la banda más alta. Devuelve cuánto creció la banda
function carreraBanda(C, ui) { const ctx = UI_CTX, g = (ui && ui.guarda) || UI_GU(), c = carreraDe(g), r = carreraRango(c.xp), R = RANGOS[r], s = R.n.toUpperCase();
  let ls = [s], fu = 'Goldman'; if (kancho(s, KE.dato.px, 'Goldman') > C.nw - 12) { fu = 'ChakraB'; if (kancho(s, KE.cuerpo.px, 'ChakraB') > C.nw - 12) ls = klineas(s, C.nw - 12, KE.cuerpo); }
  const h = 20 + (ls.length - 1) * 14; kpoli(C.nx, C.ny + C.nh + 10, C.nw, h, 4, 0); ctx.fillStyle = R.col; ctx.fill();
  if (r >= RANGO_MAX) { ctx.fillStyle = 'rgba(255,255,255,0.45)'; const u = (UI_T * 0.6) % 1.6 - 0.3; ctx.fillRect(C.nx + C.nw * u, C.ny + C.nh + 10, 8, h); }      // el Nobel brilla
  ls.forEach((l, i) => ktx(l, C.nx + C.nw / 2, C.ny + C.nh + 13 + i * 14, 13, R.tin, 'center', fu));
  return h - 20; }
// El dorso del carnet, el expediente. Debajo de las cifras, la carrera con su barra
function carreraDorso(ui, C) { const ctx = UI_CTX, c = carreraDe(ui.guarda), r = carreraRango(c.xp), R = RANGOS[r], sig = RANGOS[r + 1], y = C.y + 128;
  ktx('CAREER', C.x + 18, y, KE.dato, '#1d3f84', 'left'); ktx('Rank ' + r + ' of ' + RANGO_MAX, C.x + C.cw - 18, y, KE.dato, '#5a6478', 'right');
  const bw = C.cw - 36, u = sig ? clamp((c.xp - R.xp) / (sig.xp - R.xp), 0, 1) : 1; ctx.fillStyle = '#d4d9e2'; ctx.fillRect(C.x + 18, y + 18, bw, 8); ctx.fillStyle = R.col; ctx.fillRect(C.x + 18, y + 18, Math.round(bw * u), 8); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(C.x + 18, y + 25, Math.round(bw * u), 1);
  ktx(sig ? 'Next ' + sig.n + ' in ' + (sig.xp - c.xp) + ' XP' : 'Top of the ladder. ' + c.xp + ' XP', C.x + 18, y + 31, KE.cuerpo, '#1b2136', 'left'); }
// En el menú, encima de la mejor noche
function carreraMenu(g, x, yb, w) { const c = carreraDe(g), r = carreraRango(c.xp), R = RANGOS[r], sig = RANGOS[r + 1], ctx = UI_CTX; yb -= 24;
  const ew = ketiqueta(R.n.toUpperCase(), x + 2, yb, R.col); const bx = x + ew + 14, bw = Math.max(40, Math.min(110, w - ew - 20)), u = sig ? clamp((c.xp - R.xp) / (sig.xp - R.xp), 0, 1) : 1;
  ctx.fillStyle = 'rgba(3,5,16,0.7)'; ctx.fillRect(bx, yb + 7, bw, 7); ctx.fillStyle = R.col; ctx.fillRect(bx + 1, yb + 8, Math.round((bw - 2) * u), 5);
  return yb; }
// La fila de la ulti en INVENTORY. Las abiertas y la siguiente cerrada como pista
function carreraFila(g) { const c = carreraDe(g), r = carreraRango(c.xp), L = ultiLista(), ab = L.filter(u => u.rango <= r), sig = L.find(u => u.rango > r); const ops = ab.map(u => u.id); if (sig) ops.push(sig.id);
  return { f: 5, n: 'ULTIMATE', ops, ulti: true, pinta: (x, ry, w, rh, lw, gap, sel, t) => carreraPintaFila(g, ops, r, x, ry, w, rh, lw, gap, sel, t) }; }
function carreraPintaFila(g, ops, r, x, ry, w, rh, lw, gap, sel, t) { const ctx = UI_CTX, puesta = carreraUltiPuesta(g), n = ops.length, sw = Math.floor((w - lw - gap) / Math.max(2, n)), corto = sw < 120, vis = g.vistoTaquilla || {};
  ktx(kancho('ULTIMATE', KE.dato) <= lw - 4 ? 'ULTIMATE' : 'ULT', x, ry + 6, KE.dato, K.amarillo, 'left'); if (!UI_TACTIL && rh >= 40) ktx('Tecla F', x, ry + 26, KE.dato, K.tenue, 'left');
  ops.forEach((id, k) => { const R = ultiDe(id), sx = x + lw + k * sw, lista = R.rango <= r, es = sel === 'U:' + id, pu = puesta === id, cw = sw - gap / 2;
    kcaja(sx, ry, cw, rh, { col: es ? 'naranja' : pu ? 'verde' : lista ? 'azul3' : 'apagado', c: 6, sombra: es, arriba: pu ? '#123a3a' : K.panel, abajo: K.panel2 });
    const l = Math.min(rh - 10, cw - 10), ix = sx + (corto ? Math.round(cw / 2) : 5 + l / 2), iy = ry + 5 + l / 2 + (pu ? Math.round(Math.sin(t * 3) * 1.5) : 0);
    ctx.save(); if (!lista) ctx.globalAlpha *= 0.25; ultiIcono(ctx, R, ix, iy, l); ctx.restore(); if (!lista) kcandado(ix - 5, iy - 7, K.gris);
    if (!corto) { const tx = sx + l + 10, nm = R.nc && kancho(R.n, KE.cuerpo) > sx + cw - 8 - tx ? R.nc : R.n; ktx(klineas(lista ? (nm === 'Descarga' ? 'Discharge' : nm) : 'Rank ' + R.rango, sx + cw - 8 - tx, KE.cuerpo)[0], tx, ry + Math.round((rh - 13) / 2), KE.cuerpo, lista ? '#ffffff' : K.tenue, 'left'); }
    if (pu) { kpoli(sx + cw - 16, ry + 5, 11, 8, 2, 0); ctx.fillStyle = K.verde; ctx.fill(); }
    if (lista && id !== 'descarga' && !vis['u_' + id]) { ctx.fillStyle = K.amarillo; ctx.beginPath(); ctx.arc(sx + cw - 5, ry + rh - 6, 4, 0, 6.2832); ctx.fill(); }
    kzona('ulti_' + id, sx, ry, sw, rh, 'ulti:' + id); }); }
// La línea de abajo cuando miras una ulti. Devuelve true si la pintó
function carreraInfo(sel, x, yy, w, fondo, nf) { if (typeof sel !== 'string' || !sel.startsWith('U:')) return false; const R = ultiDe(sel.slice(2)); if (!R) return false; const g = UI_GU(), r = carreraRango(carreraDe(g).xp);
  const nl = Math.max(1, Math.min(2, Math.floor((fondo - yy) / 16))), txt = (R.id === 'descarga' ? 'Beam Discharge' : R.n) + '. ' + (R.ficha || []).join(' ') + (R.rango > r ? ' Unlocks at rank ' + R.rango + ', ' + RANGOS[R.rango].n + '.' : '');
  klineas(txt, w, KE.cuerpo).slice(0, nl).forEach((l, i) => ktx(l, x, yy + i * 16, KE.cuerpo, i === 0 ? K.hielo : K.gris, 'left')); return true; }
// Los botones de la carrera. Devuelve true si la acción era suya
function carreraAccion(a, ui, g, guarda) {
  if (ui.ascenso && /^f_/.test(a)) return true;      // con la escena delante, el final no se toca
  if (a.startsWith('ulti:')) { const id = a.slice(5), R = ultiDe(id); if (!R) return true; ui.armaSel = 'U:' + id; g.vistoTaquilla = g.vistoTaquilla || {}; g.vistoTaquilla['u_' + id] = true; const c = carreraDe(g);
    if (R.rango <= carreraRango(c.xp) && c.ulti !== id) { c.ulti = id; ui.tArma = ui.t; } guarda(); return true; }
  if (a === 'asc_salta') { const A = ui.ascenso; if (A && A.t0 !== null) A.t0 = Math.min(A.t0, ui.t - 3.9); return true; }
  if (a === 'asc_pon') { const A = ui.ascenso; if (A && A.nuevas.length) { const u = A.nuevas[A.nuevas.length - 1], c = carreraDe(g); c.ulti = u.id; g.vistoTaquilla = g.vistoTaquilla || {}; g.vistoTaquilla['u_' + u.id] = true; guarda(); } ui.ascenso = null; ui.foco = 'f_sig'; return true; }
  if (a === 'asc_no') { ui.ascenso = null; ui.foco = 'f_sig'; return true; }
  return false; }

// ---------- la escena de ascenso y la cifra de experiencia del final ----------
// Encima de la pantalla final. Primero el sello con el rango nuevo, luego Varela y Souto, luego la ulti que abre con su física.
function uascenso(ui) {
  if (ui.modo !== 'juego' || typeof G === 'undefined' || !G || !G.fin || ui.tutorial || G.t - G.tFin < 1.1) { if (ui.carreraFin) ui.carreraFin.tv = null; return; }
  const F0 = ui.carreraFin; if (F0 && !F0.tv) F0.tv = ui.t; if (F0 && ui.t - F0.tv < 0.7) return;      // el mundo se para al acabar, así que se cuenta con el reloj de la interfaz
  const A = ui.ascenso; if (!A) { if (F0) ucarreraChip(ui); return; }
  const ctx = UI_CTX, T = ktoque(); UIZ.length = 0; if (A.t0 === null) { A.t0 = ui.t; A.listo = false; u11Son(S => { S.hito && S.hito(); }); }
  const ed = ui.t - A.t0, cx = Math.round(VW / 2), R0 = RANGOS[A.de], R1 = RANGOS[A.a], en = u11Sale(ed / 0.35);
  ctx.save(); ctx.fillStyle = 'rgba(4,6,20,' + (0.96 * en).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH);
  // rayos de luz detrás del sello, que giran despacio
  { const k = clamp((ed - 0.45) / 0.4, 0, 1), cy0 = 62; if (k > 0) { ctx.save(); ctx.translate(cx, cy0); ctx.rotate(ed * 0.25); ctx.globalAlpha = 0.16 * k; ctx.fillStyle = R1.col; for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-22, -VW); ctx.lineTo(22, -VW); ctx.closePath(); ctx.fill(); } ctx.restore(); } }
  krot('PROMOTED', cx, 6 - Math.round((1 - en) * 20), 26, { al: 'center', col: 'azul' });
  // el rango de antes, tachado, y el nuevo que cae como un sello
  ktx(R0.n, cx, 38, KE.cuerpo, K.tenue, 'center'); { const w = kancho(R0.n, KE.cuerpo); ctx.fillStyle = K.rojo; ctx.fillRect(cx - w / 2 - 3, 44, w + 6, 2); }
  if (ed > 0.45) { const u = clamp((ed - 0.45) / 0.22, 0, 1), e = 2.2 - 1.2 * u * u, s = R1.n.toUpperCase(), tam = kancho(s, 22, 'Goldman') > VW - 60 ? 16 : 22, w = kancho(s, tam, 'Goldman') + 34, h = tam + 16;
    if (!A.sono && u >= 1) { A.sono = true; u11Son(S => { S.tono({ f: [180, 60], dur: 0.35, vol: 0.5 }); S.ruido({ dur: 0.18, vol: 0.4, f: [1800, 300], tipo: 'lowpass' }); S.mejora && S.mejora(0, 0); }); }
    const sh = u >= 1 ? Math.max(0, 1 - (ed - 0.67) / 0.25) * 3 * Math.sin(ed * 90) : 0;
    ctx.save(); ctx.translate(cx + sh, 72); ctx.rotate(-0.04); ctx.scale(e, e); ctx.globalAlpha *= u;
    kpoli(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, 6, 3); ctx.fillStyle = K.borde; ctx.fill(); kpoli(-w / 2, -h / 2, w, h, 5, 3); ctx.fillStyle = R1.col; ctx.fill();
    ctx.strokeStyle = R1.tin; ctx.lineWidth = 2; kpoli(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 3, 3); ctx.stroke(); ktx(s, 0, -tam / 2 - 1, tam, R1.tin, 'center', 'Goldman'); ctx.restore();
    if (u >= 1 && ed < 1.3) { const q = (ed - 0.67) / 0.6; ctx.save(); ctx.globalAlpha = Math.max(0, 1 - q); for (let i = 0; i < 18; i++) { const a = i * 0.349 + 0.2, r = 30 + 160 * q, px = cx + Math.cos(a) * r * 1.4, py = 72 + Math.sin(a) * r * 0.6; ctx.fillStyle = i % 3 ? R1.col : '#ffffff'; ctx.fillRect(Math.round(px), Math.round(py), 3, 3); } ctx.restore(); } }
  ktx('Rank ' + A.a + ' of ' + RANGO_MAX, cx, 96, KE.dato, K.gris, 'center');
  // Varela y Souto, lado a lado
  const CW = Math.min(VW - 24, 700), x0 = cx - CW / 2, hw = Math.floor((CW - 10) / 2), E = R1.esc || [['varela', 'You\'ve been promoted.'], ['souto', 'Same coffee, though.']]; let y = 118, h1 = 0, h2 = 0;
  if (ed > 0.9) h1 = uchat(x0, y, hw, E[0][0], E[0][1], ed - 0.9, { l: 34, tam: 13 });
  if (ed > 2.3) h2 = uchat(x0 + hw + 10, y, hw, E[1][0], E[1][1], ed - 2.3, { l: 34, tam: 13 });
  y += Math.max(h1, h2, 46) + 12;
  const listo = ed > 3.8, yb = VH - T - 6; A.listo = listo;
  if (!listo) { ctx.restore(); kzona('asc_salta', 0, 0, VW, VH, 'asc_salta'); return; }
  // la ulti nueva
  const U = A.nuevas[A.nuevas.length - 1], k2 = u11Sale((ed - 3.8) / 0.3), ph = yb - 8 - y;
  if (U) { const g = ui.guarda, actual = carreraUltiPuesta(g); ctx.save(); ctx.globalAlpha *= k2; ctx.translate(0, (1 - k2) * 14);
    /* La caja mide lo que su texto, con KM.pad a los cuatro lados, y se centra en el sitio que queda. El icono va centrado en alto */
    const P = KM.pad, l = Math.min(56, Math.max(40, ph - 2 * P)), tx = x0 + P + l + P + 4, tw = CW - (tx - x0) - P, ew = Math.ceil(kancho('NEW ULTIMATE', KE.dato)) + 20, nomW = kancho(U.n, KE.titulo);
    const mas = A.nuevas.length > 1 ? '+' + (A.nuevas.length - 1) + ' more in your locker' : '', unaFila = ew + 12 + nomW + (mas ? 12 + kancho(mas, KE.cuerpo) : 0) <= tw, cabH = unaFila ? 22 : 44;
    let fl = klineas((U.ficha || []).join(' '), tw, KE.cuerpo), lic = U.lic ? klineas(U.lic, tw, KE.cuerpo) : []; const cuerpoH = () => (fl.length + lic.length) * 16 - 3;
    while (cabH + KM.gap + cuerpoH() > ph - 2 * P && (lic.length || fl.length > 1)) { if (lic.length) lic.pop(); else fl.pop(); }
    const ch = Math.max(l, cabH + KM.gap + cuerpoH()), bh = ch + 2 * P, by = y + Math.max(0, Math.floor((ph - bh) / 2));
    kcaja(x0, by, CW, bh, { col: 'naranja', c: 6 }); const ix = x0 + P + l / 2, iy = by + P + Math.round(ch / 2);
    { const gl = ctx.createRadialGradient(ix, iy, 2, ix, iy, l * 0.8); gl.addColorStop(0, css(U.col, 0.55)); gl.addColorStop(1, css(U.col, 0)); ctx.fillStyle = gl; ctx.fillRect(ix - l, iy - l, 2 * l, 2 * l); }
    ultiIcono(ctx, U, ix, iy + Math.round(Math.sin(ui.t * 3) * 1.5), l);
    let ty = by + P + Math.round((ch - cabH - KM.gap - cuerpoH()) / 2); ketiqueta('NEW ULTIMATE', tx, ty, 'amarillo');
    if (unaFila) ktx(U.n, tx + ew + 12, ty + 2, KE.titulo, '#ffffff', 'left'); else ktx(U.n, tx, ty + 24, KE.titulo, '#ffffff', 'left');
    if (mas) ktx(mas, x0 + CW - P, ty + 3, KE.cuerpo, K.amarillo, 'right');
    ty += cabH + KM.gap; fl.forEach((l2) => { ktx(l2, tx, ty, KE.cuerpo, K.hielo, 'left'); ty += 16; }); lic.forEach((l2) => { ktx(l2, tx, ty, KE.cuerpo, K.gris, 'left'); ty += 16; });
    ctx.restore(); const bw = 210, bw2 = 190;
    kboton('asc_pon', cx - bw - 6, yb, bw, T, 'EQUIP IT', ui, { primario: true, tam: 16, accion: 'asc_pon' }); kboton('asc_no', cx + 6, yb, bw2, T, actual === 'descarga' ? 'KEEP DISCHARGE' : 'KEEP ' + String(ultiDe(actual) ? (ultiDe(actual).nc || ultiDe(actual).n) : '').toUpperCase(), ui, { tam: 14, accion: 'asc_no' });
    if (!/^asc_/.test(ui.foco || '')) ui.foco = 'asc_pon'; }
  else { ktx('Your next ultimate is still in the workshop.', cx, y + 10, KE.cuerpo, K.hielo, 'center'); kboton('asc_no', cx - 100, yb, 200, T, 'CONTINUE', ui, { primario: true, tam: 16, accion: 'asc_no' }); if (!/^asc_/.test(ui.foco || '')) ui.foco = 'asc_no'; }
  ctx.restore(); }
// En la pantalla final, arriba a la derecha. El rango, la barra que se llena y lo ganado
function ucarreraChip(ui) { const F = ui.carreraFin, ctx = UI_CTX, ed = ui.t - (F.tv || F.t0 || 0) - 0.9, u = u11Suave(ed / 1.1), xp = Math.round(F.xp0 + (F.xp1 - F.xp0) * u), r = carreraRango(xp), R = RANGOS[r], sig = RANGOS[r + 1];
  const w = Math.min(190, Math.round(VW * 0.27)), x = VW - 12 - w, y = 8; kcaja(x, y, w, 34, { col: 'azul3', c: 5, sombra: false });
  const nm = kancho(R.n, KE.cuerpo) <= w - 16 ? R.n : R.n.replace('Intern With a Name on a Paper', 'Intern on a Paper'); ktx(nm, x + 8, y + 4, KE.cuerpo, R.col, 'left');
  const xw = kancho('+' + F.suma + ' XP', KE.dato); ktx('+' + F.suma + ' XP', x + w - 8, y + 18, KE.dato, K.amarillo, 'right');
  const bw = w - 24 - xw, k = sig ? clamp((xp - R.xp) / (sig.xp - R.xp), 0, 1) : 1; ctx.fillStyle = K.apagado; ctx.fillRect(x + 8, y + 23, bw, 6); ctx.fillStyle = R.col; ctx.fillRect(x + 8, y + 23, Math.round(bw * k), 6);
  if (u > 0 && u < 1) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 8 + Math.round(bw * k) - 1, y + 22, 2, 8); } }

// ---------- para probar desde la consola ----------
if (typeof window !== 'undefined') {
  window.__ulti = (id) => { if (!ultiDe(id)) return 'no existe ' + id; G.ultiId = id; G.J.ulti = 1; return id; };
  window.__xp = (n) => { const g = window.UI && UI.guarda; if (!g) return null; const c = carreraDe(g); c.xp = Math.max(0, c.xp + (+n || 0)); return [c.xp, carreraRango(c.xp)]; };
  window.__ascenso = (a) => { const g = window.UI && UI.guarda; if (!g) return null; const c = carreraDe(g), de = clamp((a || 2) - 1, 1, RANGO_MAX - 1); a = de + 1; c.xp = Math.max(c.xp, RANGOS[a].xp); c.visto = a; UI.ascenso = { de, a, nuevas: ultiLista().filter(u => u.rango === a), t0: null }; return a; };
}
