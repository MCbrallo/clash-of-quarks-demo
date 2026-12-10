// Arranque, guardado, estados (menú, historia, partida, pausa, cuaderno, ajustes), entradas, tutorial, avisos y bucle.
'use strict';
(async function () {
  const lz = document.getElementById('gl'), hud = document.getElementById('hud'), caja = document.getElementById('caja'), ctx = hud.getContext('2d');
  M = META; SON = new Sonido();
  const imgs = {}, barra = document.getElementById('carga_r'), nImg = Object.keys(ASSETS).length, cargaP = document.getElementById('carga_p'); let hechas = 0; { const cg = document.getElementById('carga'); if (cg) cg.classList.add('va'); }      /* 'va' apaga el vaivén de espera: desde aquí la barra ya cuenta de verdad */      // la barra de carga se pinta antes de decodificar nada
  try { await Promise.all(Object.keys(ASSETS).map(k => new Promise((ok, mal) => { const i = new Image(); i.onload = () => { imgs[k] = i; hechas++; { const pc = Math.round(100 * hechas / nImg); if (barra) barra.style.width = 'calc(' + (Math.round(pc / 5) * 6) + ' * var(--p))';      /* la barra va por bloques de pixel, veinte */ if (cargaP) cargaP.textContent = pc + ' %'; } ok(); }; i.onerror = () => mal(new Error('no se pudo leer la imagen ' + k)); const u = ASSETS[k]; if (/^data:/.test(u)) i.src = u; else fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.blob(); }).then(b => { i.src = URL.createObjectURL(b); }).catch(e => mal(new Error('no se pudo leer ' + u + ' ' + e.message))); }))); }      /* Una página del atlas publicada aparte llega por su ruta y entra como blob, del mismo origen */
  catch (e) { document.getElementById('error').textContent = 'No se puede arrancar: ' + e.message; throw e; }
  try { PIN = new Pintor(lz, M, imgs); } catch (e) { document.getElementById('error').textContent = 'No se puede arrancar: ' + e.message; throw e; }
  ATLAS_IMG = imgs.atlas; ATLAS_IMGS = (M.paginas || [M.atlas]).map((d, i) => i ? imgs['atlas_p' + i] : imgs.atlas);      
  PIEZAS_IMG = imgs.piezas; RETRATOS_IMG = imgs.retratos || null; if (typeof E8_IMGS !== 'undefined') E8_IMGS = imgs;      /* los fondos de las escenas de motor de la película */ LOGO_IMG = imgs.logo; SIMBOLO_IMG = imgs.simbolo; GIRA_IMG = imgs.gira;
  try { await document.fonts.load('11px Pixelify'); await document.fonts.load('12px Jersey'); await document.fonts.load('20px Goldman'); await document.fonts.load('14px Chakra'); await document.fonts.load('14px ChakraB'); } catch (e) { }
  nueva(7);
  const DIRECTO = /directo|banco/.test(location.hash);          // sin menú, sin avisos y sin guardar: para los guiones de captura y las pruebas
  const tactil = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  // ----- guardado -----
  // Dos sitios. El almacenamiento del navegador, en dos claves que se turnan y llevan suma de control, para que un guardado
  // cortado deje la otra entera. Y la memoria, si el navegador no deja guardar. En ese caso el menú lo dice, porque cada apertura sería la primera.
  const CLAVES = ['coq_arena_2a', 'coq_arena_2b'], VIEJA = 'coq_arena_1', VERSION = 3;      /* La 1 y la 2 se leen igual */
  const deFabrica = () => ({ v: VERSION, sello: 0, tutoHito: 0, tutorial: false, historia: false, prologo: false, pelicula: false, nombre: '', conocidos: {}, cuaderno: { vistos: {}, medidos: {}, decaidos: {}, cambiados: {}, nuevos: {}, frags: {}, sellos: {} }, records: { partidas: 0, victorias: 0, mejorSigma: 0, mejorTiempo: 0, jefes: 0, jefe_plomo: 0, jefe_higgs: 0, jefe_cosmica: 0 }, atuendo: 'bata', inventario: ['emisor', 'latigo', 'lanzaW'], armas: {}, vistoTaquilla: {}, niveles: {}, tecs: {}, tecnica: null, ajustes: { sonido: true, volumen: 8, sacude: true, numeros: true, avisos: true } });
  const suma = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
  // Cualquier versión anterior pasa por aquí. Lo que no se entiende se descarta campo a campo, nunca entero.
  function funde(s) { const b = deFabrica(); if (!s || typeof s !== 'object' || !(s.v >= 1 && s.v <= VERSION)) return b; b.sello = +s.sello || 0; b.tutoHito = +s.tutoHito || 0;
    for (const k of ['tutorial', 'historia', 'prologo', 'pelicula']) b[k] = !!s[k]; b.nombre = typeof s.nombre === 'string' ? s.nombre.slice(0, 16) : ''; b.espe = typeof s.espe === 'string' ? s.espe : 'ninguna'; b.hechos = s.hechos && typeof s.hechos === 'object' ? s.hechos : {}; b.ultimaCausa = typeof s.ultimaCausa === 'string' ? s.ultimaCausa : null; b.atuendo = ATUENDOS.some(q => q.id === s.atuendo) ? s.atuendo : 'bata'; if (Array.isArray(s.inventario) && s.inventario.length === 3) b.inventario = s.inventario.map((q, i) => TAQUILLA[i].ops.some(o => o.inst === q) ? q : b.inventario[i]); b.armas = s.armas && typeof s.armas === 'object' ? s.armas : {}; b.vistoTaquilla = s.vistoTaquilla && typeof s.vistoTaquilla === 'object' ? s.vistoTaquilla : {};      /* la taquilla */ Object.assign(b.conocidos, s.conocidos || {}); for (const k in b.cuaderno) Object.assign(b.cuaderno[k], (s.cuaderno || {})[k] || {}); Object.assign(b.records, s.records || {}); delete b.records.nivel; delete b.records.nivelMax; Object.assign(b.ajustes, s.ajustes || {});      /* la luminosidad se va. Su nivel guardado se tira y nada más */
    b.niveles = limpiaNiveles(s.niveles); b.tecs = s.tecs && typeof s.tecs === 'object' ? Object.assign({}, s.tecs) : {}; b.tecnica = typeof s.tecnica === 'string' && b.tecs[s.tecnica] ? s.tecnica : null; if (typeof carreraLimpia === 'function') b.carrera = carreraLimpia(s.carrera, b);      /* La carrera. Sin ella, sale de lo ya hecho */ return b; }
  // Lo de cada nivel, campo a campo. jefe derrotado, cinco sigma, premios elegidos, intentos y la mejor oleada
  function limpiaNiveles(n) { const o = {}; if (!n || typeof n !== 'object') return o; for (let L = 1; L <= 10; L++) { const q = n[L]; if (!q || typeof q !== 'object') continue; o[L] = { jefe: !!q.jefe, cinco: !!q.cinco, premios: Array.isArray(q.premios) ? q.premios.filter(x => typeof x === 'string').slice(0, 3) : [], intentos: +q.intentos || 0, mejorOla: +q.mejorOla || 0 }; } return o; }
  function juntaNiveles(a, b) { const o = limpiaNiveles(a); for (const L in (b || {})) { const q = limpiaNiveles({ [L]: b[L] })[L]; if (!q) continue; const p = o[L] || { jefe: false, cinco: false, premios: [], intentos: 0, mejorOla: 0 }; o[L] = { jefe: p.jefe || q.jefe, cinco: p.cinco || q.cinco, premios: [...new Set(p.premios.concat(q.premios))].slice(0, 3), intentos: Math.max(p.intentos, q.intentos), mejorOla: Math.max(p.mejorOla, q.mejorOla) }; } return o; }
  const ALMA = { local: false, nube: null, uid: null, n: 0, escribiendo: false, pendiente: null, estado: 'mirando' };       // estado: mirando, local, nube, ambos, memoria
  try { const k = 'coq_prueba'; localStorage.setItem(k, '1'); ALMA.local = localStorage.getItem(k) === '1'; localStorage.removeItem(k); } catch (e) { ALMA.local = false; }
  function leeLocal() { if (!ALMA.local) return null; let mejor = null;
    for (const k of CLAVES) { try { const o = JSON.parse(localStorage.getItem(k) || 'null'); if (o && typeof o.datos === 'string' && o.suma === suma(o.datos)) { const d = JSON.parse(o.datos); if (!mejor || (+d.sello || 0) >= (+mejor.sello || 0)) mejor = d; } } catch (e) { } }
    if (!mejor) { try { mejor = JSON.parse(localStorage.getItem(VIEJA) || 'null'); } catch (e) { } }
    if (!mejor && CLAVES.some(k => localStorage.getItem(k))) { try { localStorage.setItem('coq_roto_' + Date.now(), CLAVES.map(k => localStorage.getItem(k) || '').join('\n')); } catch (e) { } ALMA.roto = true; }      // si las dos están rotas, se guarda una copia aparte y el menú lo dice
    return mejor; }
  // Dos guardados de sitios distintos se juntan campo a campo: récords por el máximo, cuaderno por el mayor recuento, lo sabido por la unión. Ajustes del más nuevo.
  function junta(a, b) { const n = (+a.sello || 0) >= (+b.sello || 0) ? a : b, o = funde(n); o.tutorial = a.tutorial || b.tutorial; o.historia = a.historia || b.historia; o.prologo = a.prologo || b.prologo; o.pelicula = a.pelicula || b.pelicula; o.nombre = a.nombre || b.nombre; o.tutoHito = Math.max(a.tutoHito || 0, b.tutoHito || 0); Object.assign(o.conocidos, a.conocidos, b.conocidos); o.armas = Object.assign({}, a.armas, b.armas); o.niveles = juntaNiveles(a.niveles, b.niveles); o.tecs = Object.assign({}, a.tecs, b.tecs); o.vistoTaquilla = Object.assign({}, a.vistoTaquilla, b.vistoTaquilla);
    for (const k in o.cuaderno) for (const q of [a, b]) for (const c in q.cuaderno[k]) o.cuaderno[k][c] = k === 'nuevos' ? true : Math.max(o.cuaderno[k][c] || 0, q.cuaderno[k][c] || 0);
    for (const k in o.records) o.records[k] = k === 'mejorTiempo' ? Math.min(...[a, b].map(q => q.records[k]).filter(v => v > 0).concat(1e9)) % 1e9 : Math.max(a.records[k] || 0, b.records[k] || 0); o.sello = Math.max(+a.sello || 0, +b.sello || 0); if (typeof carreraJunta === 'function') o.carrera = carreraJunta(a.carrera, b.carrera, n === a); return o; }
  function carga() { if (DIRECTO) return deFabrica(); return funde(leeLocal()); }
  function guarda() { if (DIRECTO) return; GU.v = VERSION; GU.sello = Math.max(Date.now(), (+GU.sello || 0) + 1); const datos = JSON.stringify(GU);
    if (ALMA.local) { try { localStorage.setItem(CLAVES[ALMA.n % 2], JSON.stringify({ suma: suma(datos), datos })); ALMA.n++; } catch (e) { ALMA.local = false; } }
    subeNube(datos); }
  function subeNube(datos) { if (!ALMA.nube || !ALMA.uid || !ALMA.leida) return; ALMA.pendiente = datos; if (ALMA.escribiendo) return;        // una escritura cada vez y solo la última
    ALMA.escribiendo = true; setTimeout(async () => { const d = ALMA.pendiente; ALMA.pendiente = null;
      try { await ALMA.nube.doc('data/users/' + ALMA.uid + '/guardado').set({ v: VERSION, sello: GU.sello, datos: d }); } catch (e) { if (e && (e.code === 'invalid_argument' || e.code === 'revoked' || e.code === 'not_granted')) ALMA.nube = null; }
      ALMA.escribiendo = false; actualizaEstado(); if (ALMA.pendiente) subeNube(ALMA.pendiente); }, 1200); }
  function actualizaEstado() { UI.roto = !!ALMA.roto; ALMA.estado = ALMA.local && ALMA.nube ? 'ambos' : ALMA.nube ? 'nube' : ALMA.local ? 'local' : 'memoria'; UI.almacen = ALMA.estado; }
  function conectaNube() { actualizaEstado(); }
  let GU = carga();
  if (typeof ponIdioma === 'function') { if (!GU.ajustes.idioma) GU.ajustes.idioma = idiomaNavegador(); ponIdioma(GU.ajustes.idioma); }      /* la primera vez, el idioma del navegador. Luego el de la partida */
  function aplicaAjustes() { const a = GU.ajustes; if (typeof ponIdioma === 'function' && a.idioma) ponIdioma(a.idioma); SON.mudo = !a.sonido; if (SON.c) SON.sal.gain.value = a.sonido ? a.volumen / 8 : 0; SACUDE = a.sacude ? 1 : 0; mezclaAntes = ''; }      /* la mezcla se vuelve a aplicar con el volumen de efectos nuevo */

  // ----- tamaño -----
  let esc = 1, kh = 2, kMax = 3; const K_TOPE = tactil ? 3 : 5;      /* La resolución interna empieza como mucho en 3 y solo sube a K_TOPE si va sobrada */
  const SEG = document.createElement('div'); SEG.style.cssText = 'position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(SEG);
  const margen = () => { const c = getComputedStyle(SEG); return [c.paddingTop, c.paddingRight, c.paddingBottom, c.paddingLeft].map(v => parseFloat(v) || 0); };      // márgenes seguros de la muesca
  function mide() { const dpr = window.devicePixelRatio || 1, mg = margen(), aw = innerWidth - mg[1] - mg[3], ah = innerHeight - mg[0] - mg[2], e = Math.min(aw / VW, ah / VH), ex = aw / VW < e * 1.013 ? aw / VW : e, ey = ah / VH < e * 1.013 ? ah / VH : e; esc = e; window.ESC_CSS = e;      /* ex y ey: si a la ventana le falta menos de un 1,3 % para llenarse, el lienzo se estira ese pelo y no queda ni una raya (el ancho virtual va de cuatro en cuatro) */ const k = clamp(Math.ceil(e * dpr - 0.02), 1, kMax);      /* el juego llena siempre la ventana. Antes se quedaba en la escala entera de debajo y dejaba un marco negro. Si la escala cae en un entero de píxeles del aparato sigue saliendo sin remuestreo. Si no, se pinta a la resolución entera de encima y el navegador la encoge */
    const vertical = innerHeight > innerWidth * 1.05, gira = document.getElementById('gira'); if (gira) gira.style.display = vertical ? 'flex' : 'none';       /* en vertical se pide girar; la pausa la hace el ciclo */ lz.width = VW * k; lz.height = VH * k;
    const rk = e * dpr / k; lz.style.imageRendering = Math.abs(rk - Math.round(rk)) < 0.02 ? 'pixelated' : 'auto';      /* con la escala recortada el lienzo crece por un entero y sigue nítido */
    kh = Math.max(2, Math.ceil(e * dpr)); hud.width = VW * kh; hud.height = VH * kh; for (const c of [lz, hud]) { c.style.width = (VW * ex) + 'px'; c.style.height = (VH * ey) + 'px'; } caja.style.width = (VW * ex) + 'px'; caja.style.height = (VH * ey) + 'px'; }
  // El ancho virtual sigue a la ventana. Con la ventana mas ancha que 16:9 el juego enseña mas sala en vez de dejar franjas negras a los lados.
  // Cambiarlo rehace los sombreadores (PIN.reancho), asi que al redimensionar se espera a que la ventana pare. Mas alta que 16:9 no tiene arreglo: el alto es fijo.
  function anchoIdeal() { const mg = margen(), w = innerWidth - mg[1] - mg[3], h = innerHeight - mg[0] - mg[2]; if (!(w > 0 && h > 0) || h > w * 1.05) return VW; return clamp(Math.round(VH * w / h / 4) * 4, VW_MIN, VW_MAX); }
  function ponAncho() { const v = anchoIdeal(); if (Math.abs(v - VW) <= 4) return false; VW = v; try { if (PIN && PIN.reancho && !PIN.gl.isContextLost()) PIN.reancho(); } catch (e) { try { console.error('[coq] ancho: ' + (e && e.message || e)); } catch (q) { } } return true; }
  ponAncho(); mide(); { let tAncho = 0; addEventListener('resize', () => { mide(); clearTimeout(tAncho); tAncho = setTimeout(() => { if (ponAncho()) mide(); }, 140); }); }

  // ----- estado de la interfaz -----
  const UI = { modo: DIRECTO ? 'juego' : 'menu', foco: 'jugar', vuelve: null, tras: null, ficha: null, pag: 0, tPag: 0, radio: null, capa: null, dialogo: null, tutorial: false, confirma: null, record: false, nuevas: 0, t: 0, guarda: GU, almacen: 'mirando', error: null, pulsado: null };
  if (!GU.tutorial) UI.foco = 'tutorial';
  const T = {}, raton = { x: VW * 0.7, y: VH * 0.5, pulsado: false }; const PERF_OK = /perf|banco/.test(location.hash); let perf = PERF_OK, saltoPend = false, fuerza = 0;      // el panel de tiempos solo existe con #perf
  const palos = { mov: null, tiro: null }; let dedos = !!(window.matchMedia && matchMedia('(pointer: coarse)').matches), tDash = -9, tecPend = false, ultiPend = false, sonidoListo = false;
  let snap = null, dicho = {}, cerrada = false, tAviso = -9, tVuelca = 0;
  function despierta() { if (!sonidoListo) { sonidoListo = true; SON.arranca(); aplicaAjustes(); } else if (SON.c && SON.c.state !== 'running' && !document.hidden) { try { SON.c.resume(); } catch (e) { } } }      // cualquier clic, tecla o toque devuelve el sonido si el sistema lo suspendió
  const enPantalla = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };
  const RADIO_VITAL = { nivCinco: 1, nivJefe: 1, nivJefe5: 1, jefe: 1, fase2: 1, fase3: 1, reintento: 1, roto: 1, frio: 1, higgs: 1, cosmica: 1 };      /* lo que la radio dice siempre. Lo demas va de una frase por oleada (uradioCabe, interfaz.js) */
  const QUIEN_RADIO = { higgs: 'varela', cosmica: 'varela', sigma5: 'varela', jefe: 'varela', fase2: 'souto', fase3: 'souto', reintento: 'varela', roto: 'varela', frio: 'varela', sigma4: 'varela', sigma3: 'varela' };
  function radio(txt, dur, quien, vital) { if (!txt || !String(txt).trim() || DIRECTO || UI.tira && UI.t - UI.tira.t0 < 3) return; const r = { txt, t0: UI.t, dur: dur || 5.5, quien: quien || (/^(Aquí Varela|Varela here)/.test(txt) ? 'varela' : 'souto'), vital: !!vital };
    if (UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur)) { UI.radioCola = (UI.radioCola || []).concat([r]).slice(-2); return; } UI.radio = r;      /* si alguien está hablando, espera su turno. Nunca se pisan */      /* la línea que dice Varela sale con su cara, no con la de Souto */ SON.radio && SON.radio(); }
  if (typeof window !== 'undefined') window.radioJuego = radio;      /* Las armas, técnicas y ultis nuevas dicen su frase de física por radio la primera vez que salen */

  // ----- partida -----
  function empiezaPartida(tutorial) {
    const np = GU.records.partidas || 0; nueva(Math.floor(performance.now()) % 100000 + 1, np < 7 ? 'fijo' : undefined, np); nivel(1); if (tutorial) G.c9 = false; else { UI.nivelSel = clamp(UI.nivelSel || nivMasAlto(GU), 1, NIV_N); if (!nivEstado(UI.nivelSel, GU).abierto) UI.nivelSel = nivMasAlto(GU); empiezaNivel(UI.nivelSel); }      /* fuera de prácticas la partida es un nivel */  /* la especialidad se fue con la pestaña TURNO de Character. Todo el mundo entra sin ella. aplicaEspe sigue en juego.js para los bots */ fuerza = 0; ATUENDO = atuendoPuesto();
    if (!tutorial) { GU.inventario.forEach((q, i) => { if (armaLista(q)) nivEquipa(q); }); if (GU.tecnica && GU.tecs && GU.tecs[GU.tecnica]) nivEquipa(GU.tecnica); if (typeof carreraEquipa === 'function') carreraEquipa(GU); }      /* La ulti elegida en la taquilla */      /* entras con lo que elegiste en la taquilla */      /* las siete primeras van con la puesta en marcha y lo abierto crece con cada partida */ UI.modo = 'juego'; UI.tutorial = !!tutorial; UI.practica = null; UI.capa = null; UI.dialogo = null; UI.radio = null; UI.radioCola = null; UI.radioLuego = null; UI.demoFin = null; UI.record = false; UI.nuevas = 0; cerrada = false; dicho = {}; tAviso = UI.t;
    snap = { vistos: {}, medidos: {}, decaidos: {}, cambiados: {} }; acum = 0;
    if (tutorial) iniciaTutorial(); else dicho.tEmpieza = UI.t + 1.2;
  }
  // Pasa al cuaderno guardado lo que esta partida ha visto y medido desde la última vez.
  function vuelca() {
    if (!snap || DIRECTO) return; let cambia = false;
    for (const campo of ['vistos', 'medidos', 'decaidos', 'cambiados']) for (const kg in G[campo]) { const k = FICHAS[kg] ? kg : typeof enteCuenta === 'function' ? enteCuenta(kg) : null;      /* π⁻, K⁻ y K̄⁰ cuentan en la ficha de su pareja */
      const d = G[campo][kg] - (snap[campo][kg] || 0); if (d <= 0 || !k || !FICHAS[k]) continue; snap[campo][kg] = G[campo][kg];
      if (campo === 'vistos' && !GU.cuaderno.vistos[k]) { GU.cuaderno.nuevos[k] = true; UI.nuevas++; }
      const nv0 = univel(k, GU); GU.cuaderno[campo][k] = (GU.cuaderno[campo][k] || 0) + d; cambia = true; const nv1 = univel(k, GU); if (nv1 > nv0 && UI.modo === 'juego' && !UI.tutorial) { SON.conoce && SON.conoce(nv1); if (G) { const ap = UI.t - (UI.tAvisoF || -9) < 1.2 ? (UI.nAvisoF = (UI.nAvisoF || 0) + 1) : (UI.nAvisoF = 0); UI.tAvisoF = UI.t; texto(G.J.x, G.J.y + 3.6 + ap * 0.9, (typeof trK === 'function' ? trK(FICHAS[k].n || k) : (FICHAS[k].n || k)) + ' · ' + (['', 'seen', 'measured', 'analysed'][nv1] || ''), AMAR); } }      /* se apilan hacia arriba si salen seguidos, y sin concordancia que fallar */ }      /* subir de nivel una ficha suena y se dice */
    if (cambia) guarda();
  }
  function cierraPartida() {
    if (cerrada || UI.tutorial || DIRECTO) return; cerrada = true; vuelca(); const r = GU.records; r.partidas++; const nv = ACCESO[r.partidas]; UI.desbloqueo = nv ? { ids: nv.ids, rar: nv.rar > ACCESO[r.partidas - 1].rar ? nv.rar : -1 } : null; if (G.gana) r.victorias++; UI.nivelNuevo = 0; UI.premio = null; UI.carreraFin = null; UI.ascenso = null; if (typeof carreraCierra === 'function') carreraCierra(GU, G, UI);      /* La experiencia y el ascenso, antes de que el nivel apunte lo nuevo */ if (G.niv) cierraNivel();      /* lo del nivel. Ya no hay luminosidad */ if (G.jefeGanado) { r.jefes++; const kj = 'jefe_' + (G.jefeTipo || 'plomo'); r[kj] = (r[kj] || 0) + 1; }      /* cada jefe abre su atuendo */ if (!G.niv) for (const q of G.J.inst) GU.armas[q] = true;      /* en un nivel las armas al azar son solo de esa partida. Para siempre solo los premios y la exclusiva */
    UI.record = (G.sigma > r.mejorSigma + 0.05) || (G.gana && (!r.mejorTiempo || G.tFin < r.mejorTiempo)); r.mejorSigma = Math.max(r.mejorSigma, G.sigma); if (G.gana && (!r.mejorTiempo || G.tFin < r.mejorTiempo)) r.mejorTiempo = Math.floor(G.tFin);
    { GU.hechos = GU.hechos || {}; const pasa = HECHOS.filter(h => { try { return h[1](G); } catch (e) { return false; } }), nuevos = pasa.filter(h => !GU.hechos[h[0]]), viejos = pasa.filter(h => GU.hechos[h[0]]);      /* tres hechos de esta noche, primero los nuevos */
      UI.hechos = nuevos.concat(viejos).slice(0, 3).map(h => ({ t: h[2], nuevo: !GU.hechos[h[0]] })); for (const h of pasa) GU.hechos[h[0]] = true; UI.hechosN = Object.keys(GU.hechos).length; }
    const L = G.gana ? (G.niv ? NIV_GANA : GANA) : MUERTE; UI.chiste = !G.gana && MUERTE_POR[G.causa] && Math.random() < 0.7 ? MUERTE_POR[G.causa] : L[Math.floor(Math.random() * L.length)]; GU.ultimaCausa = G.gana ? null : G.causa;      /* el comentario nombra lo que te tumbó y se recuerda para la noche siguiente */ UI.tChiste = UI.t; UI.foco = G.niv && G.gana && G.niv < NIV_N ? 'f_sig' : 'f_otra'; guarda(); if (UI.premio) irA('premio', 'premio_0');      /* los jefes comentan el final, con su retrato */
  }

  // Lo que deja un nivel. Intentos, mejor oleada, cinco sigma y su exclusiva para siempre, y el jefe derrotado, que abre el siguiente y lleva al premio.
  function cierraNivel() { const L = G.niv, n = GU.niveles || (GU.niveles = {}), g = n[L] || (n[L] = { jefe: false, cinco: false, premios: [], intentos: 0, mejorOla: 0 }), ab = nivEstado(L + 1, GU).abierto;
    g.intentos++; g.mejorOla = Math.max(g.mejorOla, Math.min(G.oleada, NIV_OLAS)); UI.nivFin = { L, cinco: false, excl: null, jefe: false, abre: 0, premio: null };
    if (G.cinco) { const id = G.nivExcl || nivArma(NIVS[L].excl), nueva_ = !g.cinco; g.cinco = true; ganaArma(id); UI.nivFin.cinco = true; UI.nivFin.excl = id; UI.nivFin.exclNueva = nueva_; }
    if (G.gana) { g.jefe = true; UI.nivFin.jefe = true; if (L < NIV_N && !ab) UI.nivFin.abre = L + 1; UI.premio = { L, t0: UI.t, faltan: nivPremiosFaltan(L, GU), sel: 0, hecho: false }; UI.nivelSel = L < NIV_N ? L + 1 : L; } }
  // Un arma o técnica para siempre. Entra en la taquilla y, si es técnica, se pone si no llevabas ninguna
  function ganaArma(id) { const F = fichaArma(id); if (F.tipo === 'tec') { GU.tecs = GU.tecs || {}; GU.tecs[id] = true; if (!GU.tecnica) GU.tecnica = id; } else GU.armas[id] = true; GU.vistoTaquilla['a_' + id] = false; }
  function eligePremio(i) { const P = UI.premio; if (!P || P.hecho) return; const q = P.faltan[i]; if (!q) return; const L = P.L, g = GU.niveles[L]; P.hecho = true; P.cogido = q.p.id; g.premios = [...new Set((g.premios || []).concat([q.p.id]))];
    const id = nivArma(q.p); ganaArma(id); UI.nivFin.premio = id; const F = fichaArma(id); if (F.tipo !== 'tec' && F.fam >= 0 && F.fam < 3) GU.inventario[F.fam] = id; else if (F.tipo === 'tec') GU.tecnica = id; UI.tArma = UI.t; guarda(); SON.mejora && SON.mejora(0, 0); }      /* lo que eliges te lo pones para la próxima. En la taquilla se cambia */
  // ----- acciones de los botones -----
  function irA(modo, foco) { UI.modo = modo; UI.foco = foco; UI.confirma = null; if (modo === 'menu') UI.bichoMenu = (UI.bichoMenu || 0) + 1; }
  // El prólogo. Una cinemática montada con la sala de verdad. Cada plano prepara su escena y la cámara la recorre.
  let ESC = null;
  const mundoDe = (px, py) => [(px - M.W / 2) / M.PXM, (M.H / 2 - py) / (M.SE * M.PXM) + 0.9];
  const camSobre = (rx, ry) => { const P = M.PARALAJE, cx = (rx - VW / 2 + (M.W / 2 - VW / 2) * P) / (1 + P), cy = (ry - VH / 2 + (M.H / 2 - VH / 2) * P) / (1 + P); return [cx, cy]; };      // cámara que deja un punto del suelo de abajo en el centro
  function escena(e) {
    nueva(31 + UI.pag); G.sigChoque = 1e9; G.sigHaz = 1e9; G.tOleada = 0; acum = 0; const J = G.J; J.oculto = true; J.x = -24; J.y = -11; J.hp = 1e9; CINE = { cam: null, vel: 1.2 };
    ESC = { e, t0: UI.t, sig: UI.t + 0.3, n: 0 };
    const roto = camSobre(M.roto[0], M.roto[1]);
    if (e === 'negro' || e === 'calma') { CINE.cam = [0, 30]; G.cam.x = 0; G.cam.y = 30; }
    if (e === 'alarma') { CINE.cam = roto; CINE.vel = 2.2; G.cam.x = roto[0] - 120; G.cam.y = roto[1]; }
    if (e === 'haces' || e === 'choques') { CINE.cam = [M.W / 2 - VW / 2, M.H / 2 - VH / 2]; CINE.vel = 1; G.cam.x = roto[0]; G.cam.y = roto[1]; }
    if (e === 'tu' || e === 'mision' || e === 'armas' || e === 'titulo') { J.oculto = false; J.x = e === 'tu' ? -19 : -4; J.y = 0; CINE.cam = null; G.cam.x = pies(J.x, 0)[0] - VW / 2; G.cam.y = M.H / 2 - VH / 2;
      for (const [t, dx, dy] of [['chispa', 7, 3], ['proton', 10, -2], ['pion', 5, -5], ['chispa', 12, 4], ['proton', 15, 2], ['chispa', 3, 6]]) { const m = engendra(t, J.x + (e === 'tu' ? 18 : 5) + dx, dy); m.cd = 999; m.reloj = 0; } }
  }
  // La película del principio. Si el vídeo está dentro del juego se usa, y si no, el prólogo montado en el motor.
  const VID = {}; for (const k in VIDEOS) { const v = document.createElement('video'); v.src = VIDEOS[k]; v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.loop = k === 'menu'; VID[k] = v; } window.VID = VID;
  const reproduce = (v) => { if (!v) return; try { const p = v.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } };
  // ----- la nu y la tau -----
// Ninguna de las letras del juego trae griego y el navegador pone las suyas. La nu se leia como una v y la tau como una T: en el jefe del nivel 1 salia "NV = 3".
// Aqui esas dos letras se pintan aparte, en cursiva con remates, que es como se distinguen en los libros de fisica. El resto del texto no cambia.
(() => { try { const CP = CanvasRenderingContext2D.prototype, HAY = /[\u03bd\u03c4]/, RE = /[\u03bd\u03c4]\u0304?/g;
  const fuenteGr = (f) => { const m = /(\d+(?:\.\d+)?)px/.exec(f); return 'italic 700 ' + (m ? Math.round(+m[1] * 1.12) : 14) + "px Georgia, 'Times New Roman', 'Noto Serif', serif"; };
  for (const k of ['fillText', 'strokeText']) { const orig = CP[k];
    CP[k] = function (s, x, y, mw) { if (typeof s !== 'string' || mw !== undefined || !HAY.test(s)) return orig.apply(this, arguments);
      const f0 = this.font, fg = fuenteGr(f0), al = this.textAlign, tr = []; let i = 0, m, w = 0; RE.lastIndex = 0;
      while ((m = RE.exec(s))) { if (m.index > i) tr.push([s.slice(i, m.index), false]); tr.push([m[0], true]); i = m.index + m[0].length; } if (i < s.length) tr.push([s.slice(i), false]);
      for (const q of tr) { this.font = q[1] ? fg : f0; q[2] = this.measureText(q[0]).width; w += q[2]; }
      let xx = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x; this.textAlign = 'left';
      for (const q of tr) { this.font = q[1] ? fg : f0; orig.call(this, q[0], xx, y); xx += q[2]; }
      this.font = f0; this.textAlign = al; }; }
} catch (e) { } })();
const SIN_PELICULA = true;      /* La película queda fuera de momento. Con false vuelve, */
function abreHistoria(tras) { UI.tras = tras; if (SIN_PELICULA) { trasHistoria(); return; } if (typeof peli8Abre === 'function') { UI.peli = null; UI.peli8 = peli8Abre(UI.t, VID); if (UI.peli8) { irA('historia', 'sigue'); return; } }      /* vídeo y escenas de motor */
    if (VID.prologo) { UI.peli = { t0: UI.t }; irA('historia', 'sigue'); try { VID.prologo.currentTime = 0; } catch (e) { } reproduce(VID.prologo); return; } UI.peli = null; UI.pag = 0; UI.tPag = UI.t; irA('historia', 'sigue'); escena(PROLOGO[0].id); }
  const finPeli = () => { const v = VID.prologo, fin = PELICULA[PELICULA.length - 1]; return Math.max(v && isFinite(v.duration) ? v.duration : 0, fin.t + fin.d) + 2.4; };      // el título se queda un poco sobre negro
  function pasoPeli() { const v = VID.prologo; if (v && v.paused && !v.ended && UI.t - UI.peli.t0 < 1) reproduce(v); if (v && v.ended && !UI.peli.tFin) UI.peli.tFin = UI.t; const t = UI.peli.tFin ? v.duration + (UI.t - UI.peli.tFin) : v && (v.currentTime > 0 || !v.paused) ? v.currentTime : UI.t - UI.peli.t0; const t0 = UI.peli.t || 0; UI.peli.t = t;
    for (const [ts, k, ar] of PELI_SON) if (t0 < ts && t >= ts && SON[k]) { try { SON[k](...(ar || [0, 0])); } catch (e) { } }      /* los golpes de sonido de la película */
    if (t > finPeli()) trasHistoria(); }
  // El nombre que usan los jefes para llamarte. Un campo de texto de verdad, para que salga el teclado del móvil.
  let campoNombre = null;
  function pideNombre() { irA('nombre', 'nombre_ok'); if (!campoNombre) { campoNombre = document.createElement('input'); campoNombre.type = 'text'; campoNombre.maxLength = 16; campoNombre.autocomplete = 'off'; campoNombre.spellcheck = false; campoNombre.placeholder = '';
      Object.assign(campoNombre.style, { position: 'fixed', zIndex: 5, opacity: '0', background: 'transparent', color: 'transparent', border: 'none', font: '18px Goldman, sans-serif', padding: '2px 4px', outline: 'none', textAlign: 'left', boxSizing: 'border-box', caretColor: 'transparent' });      /* invisible: el nombre y el cursor se pintan en el carnet, que se mueve */
      campoNombre.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') accion('nombre_ok'); }); document.body.appendChild(campoNombre); }
    campoNombre.value = GU.nombre || ''; campoNombre.style.display = 'block'; colocaCampo(); setTimeout(() => { try { campoNombre.focus(); } catch (e) { } }, 50); }
  function colocaCampo() { if (!campoNombre || UI.modo !== 'nombre') return; const r = lz.getBoundingClientRect(), k = r.width / VW, q = carnetCampo(); Object.assign(campoNombre.style, { left: (r.left + q.x * k) + 'px', top: (r.top + q.y * k) + 'px', width: (q.w * k) + 'px', height: (q.h * k) + 'px', fontSize: Math.max(16, 18 * k) + 'px', pointerEvents: q.vale ? 'auto' : 'none' }); }      // el campo sigue a la línea del nombre del carnet. Si lo tienes cogido o del revés, no estorba
  function trasNombre() { GU.nombre = UI.carnetNombre || 'Estudiante'; guarda(); if (campoNombre) { campoNombre.style.display = 'none'; campoNombre.blur(); }
    if (UI.peli8 && typeof peli8Firmado === 'function') { peli8Firmado(UI); irA('historia', 'sigue'); return; }      /* firmado dentro de la película: sigue desde donde se paró */
    if (UI.nombreLuego) { UI.tras = UI.nombreLuego; UI.nombreLuego = null; vaTras(); return; }      /* se saltó la película antes de firmar: ahora sí, al tutorial o al menú */
    if (!GU.pelicula) abreHistoria(GU.tutorial ? 'menu' : 'tutorial'); else irA('menu', 'jugar'); }
  function chispazoRoto(n) { const x = M.roto[0] - PX, y = M.roto[1] - PY; chispas(x, y, n, [1, 0.95, 0.7], [0.4, 0.6, 1], 60, 260, -Math.PI / 2, 1.6, 300, 0.6);
    for (let i = 0; i < Math.ceil(n / 3); i++) G.part.push({ x: x + entV(-14, 14), y: y + entV(-6, 6), vx: entV(-30, 30), vy: entV(-60, -20), g: -20, v: entV(1.2, 2.2), t: 0, c0: [0.92, 0.97, 1], c1: [0.5, 0.6, 0.75], tam: entV(5, 9), a0: 0.55 }); }      // chispas del arco y helio que sale hecho gas
  function pasoHistoria(dtR) {
    if (!ESC) return; const J = G.J, ed = UI.t - ESC.t0; G.tOleada = 0; G.fin = false;
    if (UI.prologoVivo && UI.t - UI.tPag > PROLOGO[UI.pag].d) { pasaPlano(); return; }
    if (ESC.e === 'calma') CINE.cam = [Math.min(220, ed * 30), 30 + ed * 4];      // la cámara pasea despacio por encima de la máquina
    if (ESC.e === 'alarma') { const w = mundoDe(M.roto[0] - PX, M.roto[1] - PY);
      if (ed > 0.6 && !ESC.arco) { ESC.arco = true; G.destello = 0.9; tiembla(6); SON.rayo(w[0], w[1]); efecto({ k: 'luz', x: w[0], y: w[1], z: 0.4, dur: 0.6, col: [0.75, 0.9, 1], r: 160, fz: 4, lf: 1 }); }
      if (ed > 0.6 && UI.t > ESC.sig) { ESC.sig = UI.t + 0.07; chispazoRoto(ed < 1.6 ? 18 : 7); if (azarV() < 0.35) { tiembla(1.4); efecto({ k: 'luz', x: w[0], y: w[1], z: 0.4, dur: 0.1, col: [0.7, 0.85, 1], r: 70 + entV(0, 60), fz: 2.5, lf: 0.8 }); SON.chisporroteo(w[0], w[1]); } } }
    if (ESC.e === 'haces') { if (UI.t > ESC.sig) { ESC.sig = UI.t + 0.55; programaHaz(); } if (azarV() < 0.3) chispazoRoto(4); }
    if (ESC.e === 'choques' && UI.t > ESC.sig && ESC.n < 5) { ESC.sig = UI.t + 1.3; ESC.n++; const w = mundoDe(M.W / 2 + entV(-200, 200), M.H / 2 + entV(-80, 80)); programaChoque(w[0], w[1]); }
    const E = { fuerza: 0, apx: J.x + 6, apy: J.y, fuego: false };
    if (ESC.e === 'tu') { if (J.x < -6) E.mx = 1; }
    if (ESC.e === 'mision' || ESC.e === 'armas') { let mj = null, md = 1e9; for (const m of G.mon) { if (m.muerto || m.est === 'nace') continue; const d = Math.hypot(m.x - J.x, m.y - J.y); if (d < md) { md = d; mj = m; } } if (mj) { E.apx = mj.x; E.apy = mj.y; } }
    for (const m of G.mon) if (ESC.e === 'tu' || ESC.e === 'mision' || ESC.e === 'armas') { m.cd = Math.max(m.cd, 5); }      // en la presentación nadie ataca todavía
    acum += dtR; let n = 0; while (acum >= PASO && n < 5) { paso(E); acum -= PASO; n++; } if (n === 5) acum = 0; J.hp = 1e9;
  }
  function pasaPlano() { if (UI.pag < PROLOGO.length - 1) { UI.pag++; UI.tPag = UI.t; escena(PROLOGO[UI.pag].id); } else trasHistoria(); }
  function trasHistoria() { if (VID.prologo) { try { VID.prologo.pause(); } catch (e) { } } if (UI.peli8 && typeof peli8Cierra === 'function') peli8Cierra(UI); UI.peli8 = null; UI.peli = null; CINE = null; ESC = null; UI.prologoVivo = false; GU.historia = true; GU.prologo = true; GU.pelicula = true; guarda();
    if (!GU.nombre && !DIRECTO) { UI.nombreLuego = UI.tras || 'menu'; pideNombre(); return; }      /* saltada antes de firmar: el carnet de siempre antes del tutorial */
    vaTras(); }
  // El tutorial inicial se puede saltar. Antes de empezarlo la primera vez se pregunta. Saltar deja las prácticas por hechas y entra en el nivel 1 (d_jugar).
  // Lo que no se haya visto lo avisa la sala la primera vez, como siempre que se salta. Desde el menú, TUTORIAL lo sigue abriendo cuando se quiera.
  function ofreceTutorial() { irA('menu', 'jugar'); UI.dialogo = { t: 'Training shift', l: 'Souto walks you through moving, shooting and measuring. It takes a few minutes. You can skip it and learn as you play.', ops: [['d_tutorial', 'Play it'], ['d_jugar', 'Skip']] }; UI.foco = 'd_tutorial'; }
  function vaTras() { if (UI.tras === 'tutorial') { if (GU.tutorial || DIRECTO) empiezaPartida(true); else ofreceTutorial(); } else if (UI.tras === 'juego') empiezaPartida(false); else irA('menu', MENU_FUERA.historia ? 'jugar' : 'historia'); }
  // La taquilla. Lo que está abierto sale de los récords. Las armas nuevas se abren al cogerlas una vez en la sala.
  function atuendoPuesto() { const A = ATUENDOS.find(q => q.id === GU.atuendo); return A && A.id !== 'bata' && A.abre(abiertos()) ? A.id : null; }
  function abiertos() { const r = Object.assign({}, GU.records); if (!r.jefe_plomo && r.jefes) r.jefe_plomo = 1; return r; }      /* quien ya ganó jefes antes de la taquilla tiene el del plomo */
  function armaLista(q) { return TAQUILLA.some(T => T.ops[0].inst === q) || !!GU.armas[q]; }
  window.armaLista = armaLista; window.abiertosTaquilla = abiertos;
  function abreTaquilla() { UI.vuelve = 'menu'; UI.tabP = UI.tabP || 0; UI.trajeSel = GU.atuendo || 'bata'; UI.armaSel = UI.armaSel || null; UI.pjAng = 0.6; UI.tPj = -9;      /* El bestiario usa el mismo ángulo para girar su ficha, así que Character entra siempre de frente */ UI.carnetNombre = GU.nombre || 'Estudiante'; CAR.vivo = false; irA('personaje', 'volver'); }
  function abreCuaderno(desde) { vuelca(); UI.vuelve = desde; if (typeof bAbre === 'function') { bAbre(UI, GU); irA('cuaderno', UI.foco); return; }      /* El bestiario de los entes abre en su índice */ const nu = Object.keys(GU.cuaderno.nuevos || {}).find(k => FICHAS[k] && ORDEN_FICHAS.includes(k)); UI.ficha = nu || UI.ficha || ORDEN_FICHAS.find(k => univel(k, GU) > 0) || ORDEN_FICHAS[0]; UI.tabF = univel(UI.ficha, GU) >= 3 ? 3 : 0; UI.bVer = 0; UI.bCat = typeof bCatDe === 'function' ? bCatDe(UI.ficha) : 0; irA('cuaderno', 'ficha_' + UI.ficha); }      /* Se abre en el índice, en la familia de la ficha nueva si la hay */
  function accion(a) {
    if (!a) return; if (a.startsWith('lee|')) a = a.slice(4); if (UI.demoFin && a !== 'f_demo' && /^f_/.test(a)) UI.demoFin = null; if (a === 'f_demo') { UI.demoFin = { t0: UI.t }; UI.foco = 'f_niveles'; return; }      /* la pantalla de fin de demo */ if (a === 'p_sonido') a = 'aj_sonido';      /* Una zona que se arrastra y se toca */ despierta(); SON.ui && sonidoListo && a !== 'sigue_capa' && SON.ui(a === 'jugar' || a === 'f_otra' || a === 'nombre_ok');      /* los menús tienen su propio sonido, no el de la W */
    if (a === 'volver' && UI.modo === 'premio') return;
    if (typeof carreraAccion === 'function' && carreraAccion(a, UI, GU, guarda)) return;      /* Ulti en la taquilla y escena de ascenso */
    if (a.startsWith('nivel:')) { const L = +a.slice(6); if (nivEstado(L, GU).abierto) { UI.nivelSel = L; empiezaPartida(false); } else UI.nivelVer = L; return; }      /* el selector de niveles */
    if (a.startsWith('nivver:')) { const L = +a.slice(7); if (UI.nivelVer === L && UI.t - (UI.tNivVer || 0) > 0.25 && nivEstado(L, GU).abierto) accion('nivel:' + L); else { UI.nivelVer = L; UI.tNivVer = UI.t; UI.foco = 'nivel_' + L; } return; }      /* primer toque enseña el nivel, el segundo lo juega */
    if (a === 'premio_salta') { if (UI.premio) UI.premio.t0 = Math.min(UI.premio.t0, UI.t - 3.7); return; }
    if (a.startsWith('premio:')) { const i = +a.slice(7); if (UI.premio && !UI.premio.hecho) { if (UI.premio.sel === i && UI.t - (UI.premio.tSel || 0) > 0.25) eligePremio(i); else { UI.premio.sel = i; UI.premio.tSel = UI.t; } } return; }
    if (a.startsWith('elige:')) { const i = +a.slice(6); if (UI.eligeSel === i && UI.t - (UI.tEligeSel || 0) > 0.25) accion('coger'); else { UI.eligeSel = i; UI.tEligeSel = UI.t; } return; }      // primer toque enseña la pieza, el segundo la coge
    if (a === 'relanza') { relanza(); UI.eligeSel = 0; return; }
    if (a === 'coger') { if (G.eleccion) { elige(UI.eligeSel || 0); UI.eligeSel = 0; suelta(); } return; }
    if (a.startsWith('idioma:')) { GU.ajustes.idioma = a.slice(7); aplicaAjustes(); guarda(); return; }      /* el idioma cambia al momento */
    if (a.startsWith('tab:')) { UI.tabF = +a.slice(4); return; } if (a.startsWith('set:')) { const q = a.split(':'); UI[q[1]] = +q[2]; return; }      /* pestañas y páginas de los menús */
    if (a.startsWith('vol:')) { const q = a.split(':'), d = +q[2], A = GU.ajustes; if (q[1] === 'general') A.volumen = clamp(A.volumen + d, 0, 10); else { const k = q[1] === 'musica' ? 'volMusica' : 'volEfectos', v0 = A[k] === undefined ? (k === 'volMusica' ? 0.6 : 1) : A[k]; A[k] = clamp(Math.round(v0 * 10) + d, 0, 10) / 10; } aplicaAjustes(); guarda(); return; }      /* tres volúmenes que no dan la vuelta. Música y efectos de 0 a 1 */ if (a.startsWith('pieza:')) { UI.piezaSel = +a.slice(6); return; } if (a === 'gira') return;
    if (a.startsWith('traje:')) { UI.trajeSel = a.slice(6); GU.vistoTaquilla['t_' + UI.trajeSel] = true; UI.tTraje = UI.t; guarda(); return; }
    if (a.startsWith('tecnica:')) { const q = a.slice(8); UI.armaSel = q; GU.vistoTaquilla['a_' + q] = true; if (GU.tecs && GU.tecs[q]) GU.tecnica = GU.tecnica === q ? null : q; UI.tArma = UI.t; guarda(); return; }      /* la técnica ganada se pone y se quita */
    if (a.startsWith('arma:')) { const q = a.split(':'), f = +q[1]; UI.armaSel = q[2]; GU.vistoTaquilla['a_' + q[2]] = true; if (armaLista(q[2]) && GU.inventario[f] !== q[2]) { GU.inventario[f] = q[2]; UI.tArma = UI.t; } guarda(); return; }
    if (a === 'giraPj') { UI.pjAng = (UI.pjAng || 0) - Math.PI / 4; UI.tPj = UI.t; return; }
    if (a.startsWith('pose:')) { UI.pose = +a.slice(5); UI.tPose = UI.t; return; }
    if (a.startsWith('practica:')) { const id = a.slice(9); if (typeof practicaHay === 'function' && practicaHay(id) && univel(id, GU) > 0) { guarda(); empiezaPractica(id); } return; }      /* PRACTICE del bestiario */
    if (a.startsWith('b15:') && typeof bAccion === 'function') { bAccion(UI, GU, a.slice(4), accion); return; }      /* Botonera y mapa del bestiario */
    if (a.startsWith('ficha:') && typeof bAbreFicha === 'function') { bAbreFicha(UI, GU, a.slice(6)); guarda(); return; }
    if (a.startsWith('ficha:')) { UI.ficha = a.slice(6); UI.foco = 'ficha_' + UI.ficha; UI.bVer = 1; if (typeof bCatDe === 'function') UI.bCat = bCatDe(UI.ficha);      /* Abre la ficha */ UI.tabF = univel(UI.ficha, GU) >= 3 ? 3 : 0; UI.giroMan = null; delete GU.cuaderno.nuevos[UI.ficha]; guarda(); return; }
    switch (a) {
      case 'premio_ok': if (UI.premio && !UI.premio.hecho && UI.premio.faltan.length) eligePremio(UI.premio.sel || 0); else { const L = UI.premio ? UI.premio.L : G.niv; UI.premio = null; irA('juego', L < NIV_N ? 'f_sig' : 'f_otra'); } break;
      case 'niveles': irA('niveles', 'nivel_' + (UI.nivelSel || nivMasAlto(GU))); break;
      case 'f_sig': empiezaPartida(false); break;
      case 'f_niveles': nueva(7); irA('niveles', 'nivel_' + (UI.nivelSel || nivMasAlto(GU))); break;
      case 'pantalla': case 'p_pantalla': alternaPC(); break;      /* el botón de pantalla completa del menú y de la pausa */
      case 'jugar': if (!GU.tutorial) { if (!GU.historia) abreHistoria('tutorial'); else ofreceTutorial(); } else { UI.nivelSel = UI.nivelSel || nivMasAlto(GU); irA('niveles', 'nivel_' + UI.nivelSel); } break;      /* con las prácticas hechas, JUGAR lleva al mapa de niveles. La primera vez solo hay prólogo y turno de prácticas */                                                   // un toque y a la sala. La primera vez es el tutorial, que se juega
      case 'd_jugar': UI.dialogo = null; GU.tutorial = true; guarda(); empiezaPartida(false); break;
      case 'tutorial': case 'd_tutorial': UI.dialogo = null; empiezaPartida(true); break;
      case 'd_empezar': UI.dialogo = null; empiezaPartida(false); break;
      case 'd_menu': UI.dialogo = null; nueva(7); irA('menu', 'jugar'); break;
      case 'historia': abreHistoria('menu'); break;
      case 'nombre_ok': if (!UI.carnetOk && UI.modo === 'nombre') {      /* solo con el carnet delante. Ahora la película abre antes que el carnet */ UI.carnetNombre = ((campoNombre ? campoNombre.value : '').replace(/[<>{}]/g, '').trim().slice(0, 16)) || 'Estudiante'; UI.carnetOk = UI.t; if (campoNombre) { campoNombre.style.display = 'none'; campoNombre.blur(); } } break;      /* sello de activado y después la película */
      case 'sigue': if (UI.peli8) { if (typeof peli8Toque === 'function') peli8Toque(UI); if (GU.pelicula) trasHistoria(); break; } if (UI.peli) { reproduce(VID.prologo); if (GU.pelicula) trasHistoria(); break; } { const H = PROLOGO[UI.pag], todo = H.l.join('').length / 46 + 0.3; if (UI.pag === 0 && !UI.prologoVivo) { UI.prologoVivo = true; UI.tPag = UI.t; break; } if (UI.t - UI.tPag < todo) UI.tPag = UI.t - todo - 0.01; else pasaPlano(); break; }      /* un toque completa el texto, otro pasa de plano */
      case 'salta': if (GU.historia || GU.pelicula || (UI.peli && UI.t - UI.peli.t0 > 6) || (UI.peli8 && UI.t - UI.peli8.t0 > 6)) trasHistoria(); break;      /* la película se puede saltar desde los 6 s, también la primera vez: quien tiene prisa llega a la sala */
      case 'cuaderno': abreCuaderno('menu'); break;
      case 'personaje': abreTaquilla(); break;
      case 'ponte': { const A = ATUENDOS.find(q => q.id === UI.trajeSel); if (A && A.abre(abiertos())) { GU.atuendo = A.id; UI.tPonte = UI.t; guarda(); } break; }
      case 'ajustes': UI.vuelve = 'menu'; irA('ajustes', 'aj_sonido'); break;
      case 'creditos': irA('creditos', 'volver'); break;
      case 'volver': { if (UI.modo === 'cuaderno' && UI.bVer && UI.bMas) { UI.bMas = 0; break; }      /* De MORE se vuelve a la ficha */ if (UI.modo === 'cuaderno' && UI.bVer) { UI.bVer = 0; UI.foco = 'ficha_' + UI.ficha; break; }      /* De la ficha se vuelve al índice */ const v = UI.vuelve || 'menu'; guarda(); if (UI.modo === 'creditos') irA('ajustes', 'creditos'); else if (v === 'fin') irA('juego', 'f_cuaderno'); else if (v === 'pausa') irA('pausa', 'p_seguir'); else irA('menu', UI.modo === 'cuaderno' ? 'cuaderno' : UI.modo === 'personaje' ? 'personaje' : 'ajustes'); break; }
      case 'aj_sonido': GU.ajustes.sonido = !GU.ajustes.sonido; aplicaAjustes(); guarda(); break;
      case 'aj_volumen': GU.ajustes.volumen = clamp(GU.ajustes.volumen + 1, 0, 10); aplicaAjustes(); guarda(); break;
      case 'aj_sacude': GU.ajustes.sacude = !GU.ajustes.sacude; aplicaAjustes(); guarda(); break;
      case 'aj_numeros': GU.ajustes.numeros = !GU.ajustes.numeros; guarda(); break;
      case 'aj_avisos': GU.ajustes.avisos = !GU.ajustes.avisos; guarda(); break;
      case 'aj_copia': { const c = codigoDeGuardado(), ok = () => { UI.ajMsg = { txt: 'Save code copied. Keep it somewhere safe.', t: UI.t }; }, mal = () => { try { window.prompt('Copy your save code', c); } catch (e) { } }; try { navigator.clipboard.writeText(c).then(ok, mal); } catch (e) { mal(); } break; }
      case 'aj_pega': { const pon = (s) => { const r = codigoGuardado(s); if (!r) { UI.ajMsg = { txt: 'That is not a save code.', t: UI.t, mal: true }; return; } UI.cargaPend = r; UI.dialogo = { t: 'Load this save', l: 'It replaces what is saved in this browser. This cannot be undone.', ops: [['d_cancela', 'No'], ['d_carga', 'Load']], peligro: 1 }; UI.foco = 'd_cancela'; }, pide = () => { let s = null; try { s = window.prompt('Paste your save code'); } catch (e) { } if (s) pon(s); }; try { navigator.clipboard.readText().then(s => { if (s && /COQ1\./.test(s)) pon(s); else pide(); }, pide); } catch (e) { pide(); } break; }
      case 'd_carga': { UI.dialogo = null; if (UI.cargaPend) { const s0 = +GU.sello || 0; GU = UI.cargaPend; UI.cargaPend = null; GU.sello = Math.max(+GU.sello || 0, s0); UI.guarda = GU; if (typeof aplicaAjustes === 'function') aplicaAjustes(); guarda(); UI.ajMsg = { txt: 'Save loaded.', t: UI.t }; } UI.foco = 'aj_pega'; break; }
      case 'aj_borrar': UI.dialogo = { t: 'Borrar datos', l: 'Se pierden el bestiario, los récords y el tutorial hecho. No se puede deshacer.', ops: [['d_cancela', 'No'], ['d_borra', 'Borrar']], peligro: 1 }; UI.foco = 'd_cancela'; break;
      case 'd_cancela': UI.dialogo = null; UI.foco = 'aj_borrar'; break;
      case 'd_borra': { UI.dialogo = null; const aj = GU.ajustes; GU = deFabrica(); GU.ajustes = aj; UI.guarda = GU; guarda(); UI.foco = 'aj_borrar'; break; }
      case 'p_seguir': irA('juego', null); break;
      case 'p_cuaderno': abreCuaderno('pausa'); break;
      case 'p_ajustes': UI.vuelve = 'pausa'; irA('ajustes', 'aj_sonido'); break;
      case 'p_salir': UI.dialogo = { t: 'Salir', l: UI.practica ? 'Leave the practice. Nothing here is saved.' : UI.tutorial ? 'El tutorial seguirá desde el último punto alcanzado.' : 'La partida se acaba aquí.', ops: [['d_quedo', 'Seguir'], ['d_sale', 'Salir']], peligro: 1 }; UI.foco = 'd_quedo'; break;
      case 'd_quedo': UI.dialogo = null; UI.foco = 'p_salir'; break;
      case 'd_sale': if (UI.practica) { salPractica(); break; } UI.dialogo = null; vuelca(); if (G.fin && !UI.tutorial) cierraPartida(); TU = null; UI.tutorial = false; UI.capa = null; nueva(7); irA('menu', 'jugar'); break;
      case 'f_otra': if (G.niv) UI.nivelSel = G.niv; empiezaPartida(false); break;      /* otra vez el mismo nivel, desde la oleada 1 */
      case 'f_cuaderno': abreCuaderno('fin'); break;
      case 'f_menu': nueva(7); irA('menu', 'jugar'); break;
      case 't_saltar': if (UI.practica && TU) { const k = TU.pasos.findIndex(q => q.lucha); if (k > TU.i) { TU.i = k; TU.entrado = false; UI.capa = null; } break; }      /* en la práctica SALTAR deja la charla y va a la pelea */
        UI.dialogo = { t: 'Saltar el tutorial', l: 'Lo que no hayas visto te lo irá avisando la partida.', ops: [['d_nosalta', 'Seguir'], ['d_salta', 'Saltar']], peligro: 1 }; UI.foco = 'd_nosalta'; break;
      case 'd_nosalta': UI.dialogo = null; break;
      case 'd_practica_otra': { const id = UI.practica && UI.practica.id; UI.dialogo = null; if (id) empiezaPractica(id); break; }
      case 'd_practica_sale': salPractica(); break;
      case 'd_salta': UI.dialogo = null; acabaTutorial(true); break;
      case 'sigue_capa': { const c = UI.capa; if (!c || c.espera !== 'sigue') break; const lleno = c.t0 + (c.txt || '').length / 70;      // primer toque completa el texto, el segundo avanza, y nunca antes de 0,35 s con el texto entero
        if (UI.t < lleno) { c.t0 = UI.t - (c.txt || '').length / 70 - 0.01; c.entero = UI.t; break; } if (UI.t - Math.max(lleno, c.entero || 0) < 0.35) break; UI.capa = null; if (c.alSeguir) c.alSeguir(); break; }
    }
  }
  const zonaEn = (p) => { for (let i = UIZ.length - 1; i >= 0; i--) { const z = UIZ[i]; if (p[0] >= z.x && p[0] < z.x + z.w && p[1] >= z.y && p[1] < z.y + z.h) return z; } return null; };
  const enMenus = () => UI.modo !== 'juego' || UI.dialogo || (G.fin && !UI.tutorial && G.t - G.tFin > 1.1);

  // ----- teclado -----
  function mueveFoco(d, lado) {
    const ids = UIZ.map(z => z.id); if (!ids.length) return; let i = ids.indexOf(UI.foco);
    if (UI.modo === 'cuaderno' && !UI.dialogo) { bFoco(UI, d, lado, accion); return; }      /* Índice y ficha, en bestiario.js */
    if (UI.modo === 'ajustes' && lado && UI.foco === 'aj_volumen') { GU.ajustes.volumen = clamp(GU.ajustes.volumen + d, 0, 10); aplicaAjustes(); guarda(); return; }
    i = i < 0 ? 0 : (i + d + ids.length) % ids.length; UI.foco = ids[i];
  }
  addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase(); T[k] = true; despierta(); if (/^(arrow|tab$|enter$)/.test(k)) UI.teclado = true;      /* La flecha de foco solo sale navegando con teclado */
    if (k === 'm') { accion('aj_sonido'); return; }
    if (UI.modo === 'juego' && UI.capa && UI.capa.espera === 'sigue' && (k === 'enter' || (k === ' ' && UI.capa.para))) { accion('sigue_capa'); e.preventDefault(); return; }      /* con la sala en marcha el espacio esquiva y no se come el texto */
    if (UI.modo === 'juego' && G.eleccion && !UI.dialogo && !(UI.capa && UI.capa.para)) { const n = G.modulos.filter(m => m.lote === G.eleccion.lote && !m.off && !m.cogido).length;      // la pausa de piezas con teclado
      if (k === 'r') { relanza(); UI.eligeSel = 0; } else if (k === '1' || k === '2' || k === '3') UI.eligeSel = Math.min(n - 1, +k - 1); else if (k === 'arrowright' || k === 'd' || k === 'arrowdown' || k === 's') UI.eligeSel = ((UI.eligeSel || 0) + 1) % n; else if (k === 'arrowleft' || k === 'a' || k === 'arrowup' || k === 'w') UI.eligeSel = ((UI.eligeSel || 0) + n - 1) % n; else if (k === 'enter' || k === ' ') accion('coger'); else if (k === 'escape') irA('pausa', 'p_seguir');
      T[k] = false; e.preventDefault(); return; }
    if (enMenus()) {
      if (UI.modo === 'cuaderno' && !UI.dialogo && (k === 'pagedown' || k === 'pageup' || k === 'home' || k === 'end')) { bRueda(UI, k === 'home' ? -1e5 : k === 'end' ? 1e5 : (k === 'pagedown' ? 1 : -1) * 140); e.preventDefault(); }      /* página a página por la ficha */
      else if (k === 'arrowdown' || k === 's') { mueveFoco(1, false); e.preventDefault(); } else if (k === 'arrowup' || k === 'w') { mueveFoco(-1, false); e.preventDefault(); } else if (k === 'arrowright' || k === 'd') { mueveFoco(1, true); e.preventDefault(); } else if (k === 'arrowleft' || k === 'a') { mueveFoco(-1, true); e.preventDefault(); }
      else if (k === 'enter' || k === ' ') { const z = UIZ.find(q => q.id === UI.foco); if (z) accion(z.accion); e.preventDefault(); }
      else if (k === 'escape') { if (UI.dialogo) { const no = UI.dialogo.ops.find(o => /cancela|quedo|nosalta|practica_sale/.test(o[0])); if (no) accion(no[0]); else UI.dialogo = null; } else if (UI.modo === 'pausa') accion('p_seguir'); else if (UI.modo === 'historia' || (UI.modo === 'nombre' && UI.peli8)) accion('salta'); else if (UI.modo !== 'menu' && UI.modo !== 'juego') accion('volver'); }
      else if (k === 'r' && UI.modo === 'juego' && G.fin) accion('f_otra');
      else if (k === 'p' && UI.modo === 'cuaderno' && UI.bVer && !UI.dialogo && UI.ficha) accion('practica:' + (typeof bClave === 'function' ? bClave(UI.ficha) : UI.ficha));
      else if (UI.modo === 'cuaderno' && !UI.dialogo && /^[1-9]$/.test(k) && typeof bTeclaNum === 'function') bTeclaNum(UI, k);      /* Vistas y pestañas con números */      /* P abre la práctica de la ficha con teclado */
      return; }
    if (k === ' ') { saltoPend = true; e.preventDefault(); } if (k === '1' || k === '2' || k === '3') fuerza = +k - 1;
    if (k === 'f3' && PERF_OK) { perf = !perf; e.preventDefault(); } if (k === 'p' && !G.fin) { irA('pausa', 'p_seguir'); e.preventDefault(); return; } if (DIRECTO && (k === 'f2' || k === 'e')) { e.preventDefault(); estres(); } if (DIRECTO && k === 'b') banco();
    if (k === 'q') tecPend = true; if (k === 'f') ultiPend = true; if (k === 'escape' && !G.fin) { suelta(); irA('pausa', 'p_seguir'); }
  });
  addEventListener('keyup', (e) => { T[e.key.toLowerCase()] = false; });

  // ----- pantalla completa -----
  // El juego se pone a pantalla completa con el primer clic, toque o tecla, que es cuando el navegador lo permite. Para entrar y salir cuando se quiera
  // hay un botón arriba a la derecha del menú y otro en la pausa (acción 'pantalla'). Lo que se elige con el botón se recuerda en este navegador: quien
  // sale con él no vuelve a entrar solo, ni ahora ni la próxima vez. En Chrome y Edge la tecla Esc se queda para el juego, que la usa para pausar y volver,
  // y con ella se sale manteniéndola. En el móvil se bloquea en horizontal donde se puede. El iPhone no deja y no enseña el botón.
  // Las pruebas (#directo, #perf, navegador automático) no entran solas nunca.
  const RAIZ = document.documentElement, pidePC = RAIZ.requestFullscreen || RAIZ.webkitRequestFullscreen, PC_OK = !!pidePC && !DIRECTO && !PERF_OK && !navigator.webdriver;
  const enPC = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const yaLlena = () => enPC() || (screen.width - innerWidth < 2 && screen.height - innerHeight < 2);      
  const recuerdoPC = () => { try { return localStorage.getItem('coq_pantalla'); } catch (e) { return null; } }, apuntaPC = (v) => { try { localStorage.setItem('coq_pantalla', v ? '1' : '0'); } catch (e) { } };
  let quierePC = PC_OK && recuerdoPC() !== '0';
  function trasPC() { try { if (navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => { }); } catch (e) { } try { if (tactil && screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { }); } catch (e) { } }
  function entraPC(forzar) { if (!pidePC || !quierePC || enPC() || (forzar !== true && yaLlena())) return; try { const p = pidePC.call(RAIZ, { navigationUI: 'hide' }); if (p && p.then) p.then(trasPC, () => { }); else trasPC(); } catch (e) { } }
  function alternaPC() { if (!pidePC) return; if (enPC()) { quierePC = false; apuntaPC(false); try { (document.exitFullscreen || document.webkitExitFullscreen).call(document); } catch (e) { } } else { quierePC = true; apuntaPC(true); entraPC(true); } }
  for (const ev of ['mouseup', 'touchend', 'keydown']) addEventListener(ev, (e) => { if (ev !== 'keydown' || (e.key !== 'Escape' && e.key !== 'F11')) entraPC(); }, true);
  for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { if (!enPC()) { quierePC = false; if (UI.modo === 'juego' && !G.fin && !DIRECTO) { suelta(); irA('pausa', 'p_seguir'); } } mide(); });

  // ----- ratón -----
  const aInterno = (cx, cy) => { const r = lz.getBoundingClientRect(); return [(cx - r.left) / r.width * VW, (cy - r.top) / r.height * VH]; };
  caja.addEventListener('mousemove', (e) => { const p = aInterno(e.clientX, e.clientY); if (Math.abs(p[0] - raton.x) + Math.abs(p[1] - raton.y) > 2) UI.teclado = false; raton.x = p[0]; raton.y = p[1]; if (CAR.coge) { carnetMueve(p[0], p[1]); return; } if (arrastre) { if (arrastre.lee) bArrastra(UI, 'mueve', p[1]); else if (arrastre.pj) { UI.pjAng = arrastre.a0 - (p[0] - arrastre.x0) / 38; UI.tPj = UI.t; } else { UI.giroMan = clamp(arrastre.i0 + (p[0] - arrastre.x0) / 12, 0, 10); UI.tGiro = UI.t; } return; } const z = zonaEn(p); if (z && enMenus()) UI.foco = z.id; });
  caja.addEventListener('mousedown', (e) => { e.preventDefault(); despierta(); UI.teclado = false; const p = aInterno(e.clientX, e.clientY), z = zonaEn(p);
    if (z && z.accion === 'gira') { arrastre = { x0: p[0], i0: ugiro(UI) }; return; } if (z && z.accion === 'giraPj') { arrastre = { x0: p[0], a0: UI.pjAng || 0, pj: true }; UI.tPj = UI.t; return; }
    if (z && (z.accion === 'lee' || z.accion.startsWith('lee|'))) { arrastre = { lee: true, toque: z.accion.slice(4) }; bArrastra(UI, 'empieza', p[1]); return; }      /* el texto del bestiario se arrastra */
    if (z) { UI.pulsado = { id: z.id, accion: z.accion, t: UI.t }; return; } if (UI.modo === 'historia') { accion('sigue'); return; } if ((UI.modo === 'nombre' || (UI.modo === 'personaje' && UI.tabP === 2)) && carnetAgarra(p[0], p[1], UI.t)) return;      /* el carnet se coge por donde lo pilles */      // el botón baja al pulsar y actúa al soltar dentro. El clic de disparo nunca cierra la caja de Control
    if (UI.modo === 'juego' && !enMenus()) raton.pulsado = true; });
  let arrastre = null; addEventListener('mouseup', (e) => { raton.pulsado = false; if (arrastre && arrastre.lee) { const tq = arrastre.toque; if (bArrastra(UI, 'suelta') && tq) { arrastre = null; accion(tq); return; } } arrastre = null; if (CAR.coge) carnetSuelta(UI.t); const P = UI.pulsado; if (!P) return; UI.pulsado = null; const z = zonaEn(aInterno(e.clientX, e.clientY)); if (z && z.id === P.id) accion(P.accion); });
  let ruedaAc = 0, ruedaT = 0; caja.addEventListener('wheel', (e) => { e.preventDefault(); if (UI.modo === 'cuaderno' && !UI.dialogo) { (typeof bRuedaF === 'function' ? bRuedaF : bRueda)(UI, (e.deltaMode ? e.deltaY * 40 : e.deltaY) * 0.6); return; } if (UI.modo !== 'juego') return; ruedaAc += e.deltaMode ? e.deltaY * 40 : e.deltaY; const ah = performance.now();      // el trackpad manda decenas de deltas pequeños: se suman y se cambia como mucho una vez cada 150 ms
    if (ah - ruedaT > 300 && Math.abs(ruedaAc) < 50) ruedaAc = e.deltaMode ? e.deltaY * 40 : e.deltaY; if (Math.abs(ruedaAc) >= 50) { if (ah - ruedaT > 150) { fuerza = (fuerza + (ruedaAc > 0 ? 1 : 2)) % 3; ruedaT = ah; } ruedaAc = 0; } }, { passive: false }); caja.addEventListener('contextmenu', (e) => e.preventDefault());

  // ----- dedos: el pulgar izquierdo mueve desde donde toque. El arma apunta sola. A la derecha, esquivar y los mandos en arco -----
  function toca(e) {
    e.preventDefault(); dedos = true; despierta(); if (e.type === 'touchend') SON.arranca();
    for (const t of e.changedTouches) { const p = aInterno(t.clientX, t.clientY);
      if (e.type === 'touchstart') {
        const z = zonaEn(p); if (z && z.accion === 'gira') { arrastre = { x0: p[0], i0: ugiro(UI), id: t.identifier }; continue; } if (z && (z.accion === 'lee' || z.accion.startsWith('lee|'))) { arrastre = { lee: true, id: t.identifier, toque: z.accion.slice(4) }; UI.foco = z.id; bArrastra(UI, 'empieza', p[1]); continue; } if (z && z.accion === 'giraPj') { arrastre = { x0: p[0], a0: UI.pjAng || 0, pj: true, id: t.identifier }; UI.tPj = UI.t; continue; } if (z) { UI.foco = z.id; UI.pulsado = { id: z.id, accion: z.accion, t: UI.t, dedo: t.identifier }; continue; }      // actúa al soltar dentro
        if (UI.modo === 'historia') { accion('sigue'); continue; }
        if (UI.modo === 'nombre' || (UI.modo === 'personaje' && UI.tabP === 2)) { if (!CAR.coge && carnetAgarra(p[0], p[1], UI.t)) CAR.coge.dedo = t.identifier; continue; }
        if (UI.modo !== 'juego' || enMenus()) continue;
        const D = disposicion(true), en = (b, m) => enMando(b, p[0], p[1], m);
        if (!G.fin && p[0] >= D.pausa.x - 6 && p[0] < D.pausa.x + D.pausa.w + 6 && p[1] < D.pausa.y + D.pausa.h + 8) { irA('pausa', 'p_seguir'); continue; }      // la pausa va antes que la caja: siempre pausa
        if (UI.capa && UI.capa.para && UI.capa.espera === 'sigue') continue;                                                   // con una caja de leer abierta solo avanza su propio recuadro. Con una puerta, los mandos sí pasan
        const toque = (b) => { UI.mando = { b, t: performance.now() }; try { if (navigator.vibrate) navigator.vibrate(8); } catch (q) { } };      // cada mando responde al dedo
        let hecho = false; for (let i = 0; i < 3; i++) if (en(D.fz[i], 4)) { fuerza = i; hecho = true; toque(D.fz[i]); } if (hecho) continue;
        if (G.J.tec && en(D.tec, 4)) { tecPend = true; toque(D.tec); continue; }
        if (en(D.ulti, 4)) { ultiPend = true; toque(D.ulti); continue; }
        if (en(D.esq, 8)) { saltoPend = true; tDash = performance.now(); toque(D.esq); continue; }
        if (p[0] < VW / 2) { if (!palos.mov) palos.mov = { id: t.identifier, x0: p[0], y0: p[1], x: 0, y: 0, px: p[0], py: p[1] }; } else if (!palos.tiro) palos.tiro = { id: t.identifier, x0: p[0], y0: p[1], x: 0, y: 0, px: p[0], py: p[1], vivo: false };
      } else if (CAR.coge && CAR.coge.dedo === t.identifier) { if (e.type === 'touchmove') carnetMueve(p[0], p[1]); else carnetSuelta(UI.t); }
      else if (UI.pulsado && UI.pulsado.dedo === t.identifier) { if (e.type === 'touchend') { const P = UI.pulsado, z = zonaEn(p); UI.pulsado = null; if (z && z.id === P.id) accion(P.accion); } else if (e.type === 'touchcancel') UI.pulsado = null; }
      else if (arrastre && arrastre.id === t.identifier && arrastre.lee) { if (e.type === 'touchmove') bArrastra(UI, 'mueve', p[1]); else { const tq = arrastre.toque, tap = bArrastra(UI, 'suelta'); arrastre = null; if (tap && tq && e.type === 'touchend') accion(tq); } }
      else if (arrastre && arrastre.id === t.identifier) { if (e.type === 'touchmove') { if (arrastre.pj) { UI.pjAng = arrastre.a0 - (p[0] - arrastre.x0) / 38; UI.tPj = UI.t; } else { UI.giroMan = clamp(arrastre.i0 + (p[0] - arrastre.x0) / 12, 0, 10); UI.tGiro = UI.t; } } else arrastre = null; }
      else for (const n of ['mov', 'tiro']) { const s = palos[n]; if (!s || s.id !== t.identifier) continue; if (e.type === 'touchmove') { const dx = p[0] - s.x0, dy = p[1] - s.y0, l = Math.hypot(dx, dy); s.px = p[0]; s.py = p[1]; if (l > 4) { s.x = dx / Math.max(l, 34); s.y = dy / Math.max(l, 34); if (l > 10) s.vivo = true; } else { s.x = 0; s.y = 0; } } else palos[n] = null; } }
  }
  for (const ev of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) caja.addEventListener(ev, toca, { passive: false });
  // Al salir de la app, cambiar de pestaña o perder el foco: nada se queda pulsado, la partida se pausa y el sonido se suspende.
  function suelta() { for (const k in T) T[k] = false; palos.mov = null; palos.tiro = null; raton.pulsado = false; saltoPend = false; tecPend = false; ultiPend = false; arrastre = null; }
  function sePierde() { suelta(); if (UI.modo === 'juego' && !DIRECTO && !(G.fin && G.t - G.tFin > 1.1) && !UI.dialogo) irA('pausa', 'p_seguir'); if (SON.c && SON.c.state === 'running') { try { SON.c.suspend(); } catch (e) { } } }
  addEventListener('blur', sePierde); addEventListener('pagehide', sePierde); document.addEventListener('visibilitychange', () => { if (document.hidden) sePierde(); });

  // ----- mando -----
// Un mando de disposicion estandar. La palanca izquierda mueve y la derecha apunta y dispara, igual que los palos del movil. RT dispara hacia donde apuntabas.
// A o LT esquiva, LB y RB (o B) cambian de fuerza, X la tecnica, Y la Descarga y Start la pausa. En los menus, cruceta o palanca, A acepta y B vuelve.
// Los menus se manejan mandando las mismas teclas que el teclado, asi no hay dos caminos que mantener.
const MANDO = { antes: [], rep: 0, dir: null, tiro: null, mio: false };
function mandoTecla(key) { try { dispatchEvent(new KeyboardEvent('keydown', { key })); dispatchEvent(new KeyboardEvent('keyup', { key })); } catch (e) { } }
function mandoSuelta() { if (MANDO.mio) { palos.mov = null; palos.tiro = null; MANDO.mio = false; } }
function mandoPaso(dtR) {
  try {
    let Pd = null; const L = navigator.getGamepads ? navigator.getGamepads() : []; for (let i = 0; i < L.length; i++) { const q = L[i]; if (q && q.connected && q.buttons.length >= 10 && q.axes.length >= 2) { Pd = q; break; } }
    if (!Pd) { mandoSuelta(); MANDO.antes = []; MANDO.dir = null; return; }
    const B = Array.from(Pd.buttons, b => !!(b && (b.pressed || b.value > 0.5))), ant = MANDO.antes, baja = (i) => B[i] && !ant[i];
    const zona = (v) => Math.abs(v) < 0.22 ? 0 : v, lx = zona(Pd.axes[0] || 0), ly = zona(Pd.axes[1] || 0), rx = zona(Pd.axes[2] || 0), ry = zona(Pd.axes[3] || 0);
    const algo = B.some(Boolean) || lx || ly || rx || ry; if (algo) { despierta(); UI.mando = true; }
    const sigue = UI.modo === 'juego' && UI.capa && UI.capa.espera === 'sigue';
    const enJuego = UI.modo === 'juego' && G && G.J && !enMenus() && !G.eleccion && !UI.dialogo && !(UI.capa && UI.capa.para);
    if (enJuego && !algo && !MANDO.mio) { MANDO.dir = null; }      /* mando conectado pero quieto: no pisa los palos del movil ni el raton */
    else if (enJuego) { MANDO.mio = true; MANDO.dir = null; palos.mov = (lx || ly) ? { x: lx, y: ly } : null;
      if (rx || ry) { MANDO.tiro = { x: rx, y: ry }; palos.tiro = { x: rx, y: ry, vivo: true }; }
      else if (B[7]) { const d = MANDO.tiro || { x: G.J.fx || 1, y: -(G.J.fy || 0) }; palos.tiro = { x: d.x, y: d.y, vivo: true }; }
      else palos.tiro = null;
      if (baja(0) && sigue) mandoTecla('Enter'); else if (baja(0) || baja(6)) saltoPend = true;
      if (baja(2)) tecPend = true; if (baja(3)) ultiPend = true;
      if (baja(5) || baja(1)) fuerza = (fuerza + 1) % 3; if (baja(4)) fuerza = (fuerza + 2) % 3;
      if (baja(9)) mandoTecla('Escape'); if (!algo) MANDO.mio = false; } else { mandoSuelta();
      const d = B[12] || ly < -0.5 ? 'ArrowUp' : B[13] || ly > 0.5 ? 'ArrowDown' : B[14] || lx < -0.5 ? 'ArrowLeft' : B[15] || lx > 0.5 ? 'ArrowRight' : null;
      if (d !== MANDO.dir) { MANDO.dir = d; MANDO.rep = 0.38; if (d) mandoTecla(d); } else if (d) { MANDO.rep -= dtR; if (MANDO.rep <= 0) { MANDO.rep = 0.14; mandoTecla(d); } }
      if (baja(0)) mandoTecla('Enter'); if (baja(1) || baja(9)) mandoTecla('Escape'); if (baja(2) && UI.modo === 'juego' && G && G.eleccion) mandoTecla('r');
    }
    MANDO.antes = B;
  } catch (e) { }
}
// ----- el guardado como codigo de texto -----
// Para llevarse la partida a otro navegador o guardarla fuera. Es el guardado entero en base64 con una marca delante.
function codigoDeGuardado() { try { return 'COQ1.' + btoa(unescape(encodeURIComponent(JSON.stringify(GU)))); } catch (e) { return ''; } }
function codigoGuardado(s) { try { const m = /COQ1\.([A-Za-z0-9+\/=]+)/.exec(String(s)); if (!m) return null; const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))); if (!o || typeof o !== 'object' || !o.records || !o.ajustes) return null; return funde(o); } catch (e) { return null; } }
function entrada() {
    const J = G.J, E = { izq: T.a || T.arrowleft, der: T.d || T.arrowright, arr: T.w || T.arrowup, aba: T.s || T.arrowdown, salto: saltoPend, fuerza, fuego: raton.pulsado };
    const w = aMundo(raton.x + CX, raton.y + CY + 15); E.apx = w[0]; E.apy = w[1];
    if (palos.mov) { E.mx = palos.mov.x; E.my = -palos.mov.y; }
    if (palos.tiro && palos.tiro.vivo) { const l = Math.hypot(palos.tiro.x, palos.tiro.y) || 1; E.apx = J.x + palos.tiro.x / l * 8; E.apy = J.y - palos.tiro.y / l * 8 / M.SE; E.fuego = true; }
    else if (dedos) apuntaDedos(E, fuerza);
    E.tec = tecPend; tecPend = false; E.ulti = ultiPend; ultiPend = false; if (dedos) { if (palos.mov && Math.hypot(palos.mov.x, palos.mov.y) > 0.2) { E.tx = J.x + palos.mov.x * 9; E.ty = J.y - palos.mov.y * 9; } else { E.tx = J.x + J.fx * 9; E.ty = J.y + J.fy * 9; } }
    if (UI.tutorial && TU && TU.pasos[TU.i] && TU.pasos[TU.i].calla) E.fuego = false;      /* mientras Souto presenta un bicho nuevo no se dispara, ni a mano ni con el apuntado solo del móvil. Si no, el bicho moría antes de que lo vieras */
    saltoPend = false; return E;
  }
  function estres() { G.estres = !G.estres; if (G.estres) { perf = true; for (const t of ['chispa', 'proton', 'neutron', 'pion', 'neutrino']) for (let i = 0; i < 8; i++) engendra(t, ent(-24, 24), ent(-11, 11)).reloj = 0; } }

  // ----- capas: lo que para el juego y señala -----
  // espera 'sigue' (un toque), o una función que mira las entradas pendientes y dice si ya se ha hecho lo pedido.
  function ponCapa(c) { UI.capa = Object.assign({ t0: UI.t, oscuro: true, para: true, espera: 'sigue', pide: dedos ? 'TOCA' : 'ENTER' }, c); }
  const pideDe = (tec, tac) => (dedos ? tac : tec);

  // ----- radio de Control y avisos de novedad, en partida normal -----
  function logicaPartida() {
    const J = G.J;
    const P_ = PROGRAMAS[G.programa] || PROGRAMAS.fijo, deObj = (t0) => { const T_ = (q) => trK(q), n_ = T_(P_.n), d_ = P_.donde ? T_(P_.donde) : '', o_ = T_(P_.objN), t = T_(t0);      /* plantilla y trozos se traducen por separado y luego se juntan */
      return trHecho(t.replace('{prog}', (n_.charAt(0).toLowerCase() + n_.slice(1)) + (d_ ? ', ' + d_ : '')).replace('{obj}', o_.charAt(0).toLowerCase() + o_.slice(1)).replace('{Prog}', n_ + (d_ ? ', ' + d_ : '')).replace('{objetos}', T_(PLURAL_REAL[G.busca] || G.busca)).replace('{objeto}', T_(NOMBRE_REAL[G.busca] || G.busca)).replace('{como}', T_(COMO_BUSCA[G.busca] || COMO_BUSCA.otro))); };      /* el programa y lo que se busca, dichos por radio */
    if (UI.radioCola && UI.radioCola.length && !(UI.tira && UI.t - UI.tira.t0 < 3) && (!UI.radio || UI.radio.partes && UI.t - UI.radio.t0 >= UI.radio.dur)) { const r = UI.radioCola.shift(); if (UI.t - r.t0 < 15) { r.t0 = UI.t; UI.radio = r; } }      /* lo que esperaba turno, si no ha caducado */
    const np_ = GU.records.partidas || 0; if (dicho.tEmpieza && UI.t > dicho.tEmpieza) { dicho.tEmpieza = 0; radio(deObj(variante(CONTROL.empieza, np_)), 8, undefined, true); if (UI.radio && UI.radio.t0 === UI.t) UI.radio.saludo = true; if (GU.ultimaCausa && CONTROL.memoria[GU.ultimaCausa]) dicho.tMemoria = UI.t + 9; }
    if (dicho.tMemoria && UI.t > dicho.tMemoria) { dicho.tMemoria = 0; radio(CONTROL.memoria[GU.ultimaCausa], 5); }      /* Control se acuerda de la noche anterior */
    if (dicho.tElla && UI.t > dicho.tElla) { dicho.tElla = 0; radio(variante(CONTROL.ella, np_ + G.oleada), 4, 'estudiante'); }      /* la estudiante dice lo que quiere: el dato */
    if (!dicho.sigmaBaja && G.sigma < G.sigmaMax - 0.5 && G.t > 60 && !(G.niv && G.oleada >= NIV_OLAS)) {      /* con el jefe ya no hay nada que cazar y Souto no riñe */ dicho.sigmaBaja = true; G.sigmaBajo = (G.sigmaBajo || 0) + 1; radio(deObj(variante(CONTROL.sigmaBaja, np_))); }
    const una = (k, cond, txt) => { if (!dicho[k] && cond) { dicho[k] = true; radio(txt || variante(CONTROL[k], np_), 0, QUIEN_RADIO[k], RADIO_VITAL[k]); if ((k === 'sigma2' || k === 'sigma4') && !dicho.tElla) dicho.tElla = UI.t + 6.5; } };
    una('oleada2', G.oleada >= 2); una('pieza', G.modulos.some(m => !m.off && !m.cogido)); una('sigma1', G.tramo === 1); una('sigma2', G.tramo === 2); una('sigma3', G.hito3); una('sigma4', G.tramo === 4); una('higgs', !!G.higgs && !G.higgs.tipo); una('cosmica', !!G.higgs && G.higgs.tipo === 'cosmica'); una('jefe', G.jefe && G.t - G.jefe.t0 > 2.6); una('fase2', G.jefe && G.jefe.fase === 2); una('fase3', G.jefe && G.jefe.fase === 3);
    if (G.niv) { const ex = G.nivExcl ? fichaArma(G.nivExcl) : null; una('nivCinco', !!G.cinco, 'Varela here. Five sigma, {n}. That\'s a discovery. | The lab built you something only this find unlocks. ' + (ex ? ex.n : '') + '.'); una('nivJefe', G.oleada >= NIV_OLAS && !G.cinco, 'Varela here. Wave ten. Something big is on its way, {n}. Stretch your legs.'); una('nivJefe5', G.oleada >= NIV_OLAS && !!G.cinco, 'Varela here. Wave ten. Discovery\'s in the bag. Now the boss. No pressure.'); if (G.nivVuelve && dicho.nivVuelve !== G.nivVuelve) { dicho.nivVuelve = G.nivVuelve; radio('It slipped off. It\'ll be back in a few seconds. Get ready.', 4); } }      /* La exclusiva de cinco sigma y la oleada del jefe se dicen por radio */
    una('reintento', G.reintento); una('roto', G.jefeGanado); una('frio', G.jefeFrio); una('arma', J.inst.some(q => q === 'laser' || q === 'chorro' || q === 'canonZ'));
    if (UI.t - tVuelca > 0.5) { tVuelca = UI.t; vuelca(); }
    if (G.fin) { if (G.t - G.tFin > 1.1) cierraPartida(); return; }
    if (!GU.ajustes.avisos || UI.capa || UI.tira && UI.t - UI.tira.t0 < 3 || (dicho.avisoOleada === G.oleada && UI.t - tAviso < 8) || G.calma > 0 || G.modulos.some(m => !m.off && !m.cogido) || G.t < 1.5 || UI.radio && UI.radio.saludo && !UI.radio.desde && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.partes[0].d)) return;      /* la primera frase del saludo se deja terminar. El primer aviso la cortaba al segundo de salir y luego se repetia */      // como mucho un aviso por oleada, nunca en la calma ni con piezas en el suelo
    const visible = (x, y) => { const p = enPantalla(x, y, 1); return p[0] > 30 && p[0] < VW - 30 && p[1] > 60 && p[1] < VH - 70 ? p : null; };
    const aviso = (k, t, l, foco) => { GU.conocidos[k] = true; guarda(); tAviso = UI.t; dicho.avisoOleada = G.oleada; UI.tira = { de: 'NUEVO', t: t, l: l, t0: UI.t, foco }; if (UI.radio && UI.radio.partes && UI.t - UI.radio.t0 < UI.radio.dur) { const r = UI.radio; let ed = UI.t - r.t0, i = 0; while (i < r.partes.length - 1 && ed >= r.partes[i].d) { ed -= r.partes[i].d; i++; } if (ed > Math.min(3.5, r.partes[i].d * 0.6)) i++; if (i < r.partes.length) { r.desde = (r.desde || 0) + i; r.t0 = UI.t; r.partes = null; UI.radioCola = [r].concat(UI.radioCola || []).slice(0, 2); } } UI.radio = null; };      /* la radio que se corta sigue luego por la frase en la que iba. Antes volvia a empezar y, con un aviso por oleada, el saludo de Souto salia tres veces seguidas. desde cuenta las frases ya dichas y la que dio tiempo a leer */      // tira de 3 s arriba, sin parar el juego ni oscurecer
    for (const m of G.mon) { if (m.muerto || m.est !== 'vive' || m.t === 'nucleo') continue; const k = clave(m), F = FICHAS[k]; if (!F || !F.aviso || GU.conocidos[k]) continue; const p = visible(m.x, m.y); if (!p) continue; const r = TIPOS[m.t].r * M.PXM + 16; aviso(k, F.n, F.aviso, [p[0], p[1] - r * 0.3, r]); UI.tira.m = m.id; return; }
    if (dicho.avisoOleada === G.oleada) return;      /* un monstruo nuevo se explica en cuanto sale, con ocho segundos entre avisos. Lo demas sigue de uno por oleada */
    const sim = (k, foco) => aviso(k, AVISOS[k].t, AVISOS[k].l, foco);
    if (!GU.conocidos.grupo) { const g = G.grupos.find(q => q.cog < 0 && visible(q.x, q.y)); if (g) { const p = visible(g.x, g.y); sim('grupo', [p[0], p[1] - 4, 26]); return; } }
    if (!GU.conocidos.reloj) { const m = G.mon.find(q => !q.muerto && q.est === 'vive' && q.reloj > 0 && q.reloj < 4 && visible(q.x, q.y)); if (m) { const p = visible(m.x, m.y); sim('reloj', [p[0], p[1], 30]); return; } }
    if (!GU.conocidos.haz) { const b = G.haces.find(q => !q.choque && G.t < q.on && G.t > q.av + 0.2); if (b) { const p = enPantalla((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 1); sim('haz', [clamp(p[0], 60, VW - 60), clamp(p[1], 80, VH - 90), 44]); return; } }
    if (!GU.conocidos.choque) { const c = G.choques.find(q => !q.hecho && G.t > q.t0 - 0.9); if (c) { const p = visible(c.x, c.y); if (p) { sim('choque', [p[0], p[1], 40]); return; } } }
    for (const k of ['bloque', 'blanco']) if (!GU.conocidos[k]) { const o = G.objetos.find(q => q.k === k && !q.fuera && G.t - q.t0 > 0.6 && visible(q.x, q.y)); if (o) { const p = visible(o.x, o.y); sim(k, [p[0], p[1] - 8, 30]); return; } }
    if (!GU.conocidos.listo && J.ulti >= 1) { sim('listo', typeof HUD_POS !== 'undefined' && HUD_POS.descarga ? HUD_POS.descarga.slice() : dedos ? [disposicion(true).ulti.x, disposicion(true).ulti.y, 26] : [VW / 2 + 128, VH - 25, 34]); UI.tira.pide = pideDe('Tecla F', 'Botón Haz'); }
  }

  // ----- tutorial: una lista de pasos. Lo que se lee con calma para el juego. Lo que se hace deja correr la sala hasta que lo consigues -----
  // El turno de prácticas. Siete lecciones. Souto enseña y Varela mete baza con los datos. Es la primera vez que alguien ve estos entes, así que los dos hablan descubriendo.
  // Nada sale en la sala antes de que alguien lo nombre. Cada paso dice qué nombra y vigila() frena lo que la sala podría sacar por su cuenta.
  // Lo que se señala va como descripción ({ mon }, { hud }, { grupo }, { mundo }) y el círculo lo calcula tuto.js al pintar, con la cámara de ese fotograma.
  let TU = null;
  function pasivo(t, dx, dy) { const J = G.J, m = engendra(t, clamp(J.x + dx, -22, 22), clamp(J.y + dy, -9, 9)); m.cd = 999; m.reloj = 0; return m; }
  const limpia = () => { for (const m of G.mon) if (!m.muerto) efecto({ k: 'luz', x: m.x, y: m.y, z: 0.6, dur: 0.25, col: [0.85, 0.95, 1], r: 26, fz: 1.4, lf: 0.6 }); G.mon = []; G.grupos = []; };      /* cada lección empieza con la sala vacía */
  // Lo que la sala sacaría sola sin que nadie lo haya nombrado se frena aquí, después de cada paso y antes de pintar.
  function vigila() { const N = TU.nombrados;
    if (!N.pion) for (const g of G.grupos) if (g.cog < 0) g.t0 = Math.max(g.t0, G.t - g.dur * 0.6);      /* la cuerda no se rompe mientras el pión no tenga nombre */
    if (!N.muon) for (const m of G.mon) { if (m.t === 'pion') { if (m.reloj > 0 && m.reloj < 1.5) m.reloj = 1.5; m.wHecho = true; } else if (m.t === 'neutrino') m.t0 = G.t; }      /* en prácticas el pión no llega a deshacerse en muon y el neutrino no oscila a muon. El muon es de la noche de verdad */
    const sin = G.mon.filter(m => !m.muerto && !N[m.t]); if (sin.length) { for (const m of sin) TU.colados.push(m.t + ' en el paso ' + TU.i); G.mon = G.mon.filter(m => !sin.includes(m)); } }      /* red de seguridad. Si algo se cuela sin nombre no llega a pintarse y queda apuntado para la prueba, que falla */
  function salenDe(lista, x, y) { const J = G.J; efecto({ k: 'luz', x, y, z: 0.8, dur: 0.3, col: [0.85, 0.95, 1], r: 60, fz: 2.4, lf: 0.9 }); tiembla(1.5); SON.aviso(x, y); return lista.map(([t, dx, dy]) => engendra(t, clamp(x + dx, -22, 22), clamp(y + dy, -9.5, 9.5), { x, y })); }      // la oleada de la lección sale de un choque, como en la noche de verdad
  const vivos = (l) => l.filter(m => !m.muerto && !m.fantasma).length;
  function pasosTutorial() {
    const lejos = () => (G.J.x > 0 ? -1 : 1), lec = (n, t) => { UI.leccion = { n, t, de: 5, cuenta: null }; }, mon = () => ({ mon: TU.m }), hud = (id, i) => () => ({ hud: id, i });
    const dispara = () => pideDe('Apunta con el ratón y mantén el clic', 'Acércate. El arma apunta y dispara sola');
    const hazTuto = (s, lat) => { const j = G.J, c = corta(j.x, j.y, -j.fy, j.fx) || [j.x - 20, j.y, j.x + 20, j.y]; lat = lat || 3; s.off = G.t + lat + 0.8; G.haces.push({ x0: c[0], y0: c[1], x1: c[2], y1: c[3], av: G.t, on: G.t + lat, off: s.off, sem: 3, choque: null, sonado: false }); };      /* un haz que cruza justo por donde estás */
    const ola = (nombre, grupos) => ({ tipo: 'meta', txt: '', entra: (s) => { s.m = []; s.g = 0; s.tg = UI.t; UI.leccion.cuenta = () => nombre + '  ' + (s.total - vivos(s.m)) + ' de ' + s.total; s.total = grupos.reduce((n, g) => n + g.length, 0); },
      cumple: (s) => { if (s.g < grupos.length && (s.g === 0 || vivos(s.m) <= 1 || UI.t - s.tg > 9)) { const l = lejos(), x = clamp(G.J.x + l * ent(7, 10), -18, 18), y = ent(-6, 6); s.m.push(...salenDe(grupos[s.g], x, y)); s.g++; s.tg = UI.t; } return s.g >= grupos.length && vivos(s.m) === 0 && !G.grupos.some(g => !g.fuera); },
      deja: () => { UI.leccion.cuenta = null; } });
    /* tipo. sigue, se habla con la sala en marcha y sigue sola. lee, se habla con el juego parado y se sigue con un toque. ficha, lo nuevo, parado.
       meta y puerta, se hace algo con la sala en marcha. q es quien habla, nombra lo que queda presentado y obj la tira corta que queda cuando ya se ha leído.
       Solo salen chispas. Los gólems, el fantasma, el pión y sus quarks se aprenden en la práctica del bestiario. De cada choque del tutorial salen chispas y nada más (tutoChoques) */
    return [
      // 1. Moverse. Quién habla, qué ha pasado, cómo se esquiva y qué es la vida
      { tipo: 'sigue', hito: true, txt: 'I hear you, {n}. Souto here, in the control room. The one with the thick door.', entra: () => lec(1, 'Moverse') },
      { tipo: 'sigue', txt: 'Whatever\'s loose down there came out of the ring when the weld blew. Nobody\'s ever seen anything like it.' },      /* No hay reactor, revienta la soldadura doce */
      { tipo: 'sigue', q: 'varela', txt: 'Varela here. You saw the screen, {n}. They\'re made of what comes out of every collision.' },
      { tipo: 'sigue', q: 'varela', txt: 'Only huge, and outside the pipe. I need them measured. Up close. Sorry.' },
      { tipo: 'meta', txt: 'First, let\'s see you move. Have a walk round the hall.', obj: 'Muévete por la sala.', pide: () => pideDe('Teclas W A S D', 'Arrastra el pulgar en la mitad izquierda'), entra: (s) => { s.x0 = G.J.x; s.y0 = G.J.y; s.d = 0; }, cumple: (s) => { s.d += Math.hypot(G.J.x - s.x0, G.J.y - s.y0); s.x0 = G.J.x; s.y0 = G.J.y; return s.d > 5; } },
      { tipo: 'puerta', txt: 'Careful! That pulsing line is a loose beam. When it stops pulsing, it burns. Dodge!', obj: 'Esquiva para salir del haz.', pide: () => pideDe('Espacio', 'Botón azul de la esquina'), entra: (s) => { hazTuto(s, 5.5); saltoPend = false; }, foco: () => (dedos ? { hud: 'esquiva' } : null), cumple: (s) => { if (G.t > s.off + 0.4) hazTuto(s); return G.J.dash > 0 || saltoPend; } },
      { tipo: 'meta', txt: '', cumple: (s) => UI.t - s.t0 > 1.4 },
      { tipo: 'lee', foco: hud('vida'), txt: 'That red bar is your health. If it hits zero, I drag you out and the shift\'s over.' },
      { tipo: 'lee', foco: hud('vida'), txt: 'In training I top it up when it gets low. On a real night, I can\'t.' },
      { tipo: 'lee', foco: hud('esquiva'), txt: 'While you dodge, nothing can touch you. Then it needs almost a second to come back.' },
      // 2. El Fotón. La chispa se ve, se nombra y luego se le dispara
      { tipo: 'sigue', hito: true, calla: true, nombra: ['chispa'], txt: 'Look at that. Small, fast and full of sparks. We\'ll call it a spark. Saves time.', entra: () => { lec(2, 'El Fotón'); limpia(); TU.m = pasivo('chispa', lejos() * 7, 1); fuerza = 0; }, foco: mon },
      { tipo: 'sigue', q: 'varela', calla: true, txt: 'Negative charge, and it weighs next to nothing. I\'d bet my parking space it\'s made of electrons.', foco: mon },
      { tipo: 'sigue', calla: true, txt: 'Your first prototype is the photon emitter. It fires light.', foco: hud('fuerza', 0) },
      { tipo: 'sigue', calla: true, txt: 'Light shoves anything with electric charge. That spark has plenty.', foco: mon },
      { tipo: 'meta', txt: 'Dispárale con el emisor.', pide: dispara, foco: mon, cumple: () => TU.m.muerto },
      { tipo: 'sigue', txt: 'Gone. And the detector wrote it down. Whatever you knock over gets measured.' },
      { tipo: 'sigue', txt: 'More coming. Keep moving while you shoot, or they\'ll box you in.' },
      ola('Chispas', [[['chispa', 0, 0], ['chispa', 1, 1], ['chispa', -1, 1]], [['chispa', 0, 0], ['chispa', 1.5, 0], ['chispa', -1.5, 0.5], ['chispa', 0, -1.5]]]),
      { tipo: 'ficha', ficha: 'chispa', txt: "Varela says electrons. I say sparks. The bestiary takes both." },
      // 3. El detector. De dónde sale todo, qué mide la máquina y qué es la sigma. Lo que se dice es lo que hacen evento() y sigmaAhora()
      { tipo: 'sigue', hito: true, txt: 'Watch where they come from. Two beams cross and new particles pop out.', entra: () => { lec(3, 'El detector'); limpia(); const J = G.J; programaChoque(clamp(J.x + lejos() * 8, -18, 18), clamp(J.y + 2, -7, 7)); TU.c = G.choques[G.choques.length - 1]; }, foco: () => (TU.c && !TU.c.hecho ? { mundo: [TU.c.x, TU.c.y, 2.4] } : null) },
      { tipo: 'sigue', q: 'varela', txt: 'Protons go in. The crash energy turns into electrons. Einstein, on night shift.' },
      { tipo: 'meta', txt: 'Finish off what came out.', obj: 'Acaba con lo que ha salido del choque.', cumple: (s) => UI.t - s.t0 > 2 && TU.c && TU.c.hecho && !G.mon.some(m => !m.muerto) },
      { tipo: 'lee', foco: hud('sigma'), txt: 'Now the important bit. That thing top right is the detector.' },
      { tipo: 'lee', q: 'varela', foco: hud('sigma'), txt: 'Everything you measure lands in one of those bars, sorted by energy.' },
      { tipo: 'lee', q: 'varela', foco: hud('sigma'), txt: 'The grey is background. Noise that comes in whether you shoot or not, and it grows.' },
      { tipo: 'lee', q: 'varela', foco: hud('sigma'), txt: 'What we\'re hunting lands in the middle bars. If it\'s real, a coloured bump grows there.' },
      { tipo: 'lee', q: 'varela', foco: hud('sigma'), txt: 'The big number is the sigma. How far the bump sticks out above the background.' },
      { tipo: 'lee', q: 'varela', foco: hud('sigma'), txt: 'Background jumps about by pure chance. Sigma compares the bump with those jumps.' },
      { tipo: 'lee', q: 'varela', foco: hud('sigma'), txt: 'At 3 sigma we call it evidence. At 5, a discovery. At 4, we bite our nails.' },
      { tipo: 'lee', q: 'varela', foco: hud('sigma'), txt: 'At 5 sigma, background alone would do that once in three and a half million.' },
      { tipo: 'lee', q: 'varela', foco: hud('sigma'), txt: 'That\'s how the Higgs boson was announced, in 2012. Grown physicists cried.' },
      { tipo: 'lee', q: 'varela', foco: hud('objetivo'), entra: () => { G.busca = 'chispa'; G.senal = 0; G.otros = 0; G.bkgT = 0; G.bkgAcu = 0; G.hist = new Array(24).fill(0); G.sigma = 0; G.sigmaMax = 0; G.hito3 = false; G.tramo = 0; G.fondoK = 0.12; },      /* la prueba de la sigma empieza de cero y con la máquina floja, para llegar a 3 con unas diez chispas */
        txt: 'This says what we\'re hunting. A different thing every night. Today, for practice, electrons.' },
      { tipo: 'meta', txt: 'Knock down sparks until the sigma hits 3. The machine\'s on low power, so background comes in slowly.', obj: 'Sube la sigma a 3 tumbando chispas.', foco: hud('sigma'),
        entra: (s) => { s.m = []; s.n = 0; s.tg = -99; UI.leccion.cuenta = () => 'Sigma  ' + G.sigma.toFixed(1).replace('.', ',') + ' de 3'; },
        cumple: (s) => { if (G.sigmaMax < 3 && (vivos(s.m) <= 1 || UI.t - s.tg > 10)) { const l = [['chispa', 0, 0], ['chispa', 1.5, 1], ['chispa', -1.5, 1]]; s.m.push(...salenDe(l, clamp(G.J.x + lejos() * ent(7, 10), -18, 18), ent(-6, 6))); s.n++; s.tg = UI.t; } return G.sigmaMax >= 3; }, deja: () => { UI.leccion.cuenta = null; } },
      { tipo: 'sigue', q: 'varela', txt: 'Three sigma. Evidence. See how the hall changed? It noticed too.', entra: () => { G.busca = null; G.fondoK = 1; } },
      { tipo: 'sigue', q: 'varela', txt: 'Hit five sigma in a level and the team builds you something you can\'t get any other way.' },
      { tipo: 'meta', txt: 'Clear up what\'s left.', cumple: (s) => UI.t - s.t0 > 1 && !G.mon.some(m => !m.muerto) && !G.grupos.some(g => !g.fuera) },
      // 4. Piezas, técnica y Descarga
      { tipo: 'sigue', hito: true, txt: 'Between waves the machine takes a breather and I send down three parts. You keep one.', entra: () => { lec(4, 'Piezas'); limpia(); G.tramo = 0; G.busca = null; G.fondoK = 1; } },
      { tipo: 'sigue', txt: 'Parts last until the level ends. The first ones are techniques. Special moves.' },
      { tipo: 'meta', txt: '', entra: () => { G.acceso = Math.max(G.acceso, 2); finOleada(); }, cumple: () => G.mejoras.length >= 1 },      /* con cuatro técnicas abiertas las tres piezas son técnicas. La pantalla de piezas se explica sola y aquí no sale ninguna caja */
      { tipo: 'puerta', txt: () => { const T = TECNICAS[G.J.tec]; const art = T && { campo: 'el campo magnético', colimador: 'el colimador', tunel: 'el túnel', liana: 'la liana' }[G.J.tec]; if (!art) return 'Eso es una técnica. Se recarga sola. Pruébala con esos de ahí.'; const el = art.startsWith('el ');      /* concuerda con cada técnica */
          return 'Te has llevado ' + art + '. Se recarga ' + (el ? 'solo' : 'sola') + '. ' + (el ? 'Pruébalo' : 'Pruébala') + ' con esos de ahí.'; }, obj: 'Usa la técnica.', pide: () => pideDe('Tecla Q', 'Botón de la técnica'), entra: () => { const s = lejos(); for (let i = 0; i < 4; i++) pasivo('chispa', s * (6 + (i % 2) * 1.5), -3 + i * 1.6); G.J.tecCd = 0; fuerza = 0; }, foco: hud('tecnica'), cumple: () => tecPend || G.J.tecCd > 0 },
      { tipo: 'meta', txt: '', cumple: (s) => UI.t - s.t0 > 2.2 },
      { tipo: 'lee', foco: hud('energia'), entra: () => { G.J.ulti = Math.max(G.J.ulti, 0.35); }, txt: 'The bar under your health is your energy. I\'ve put a bit in so you can see it.' },
      { tipo: 'lee', foco: hud('energia'), txt: 'It fills up with everything you measure. Quarks fill it twice as fast.' },      /* con la energía vacía la única barra azul que se veía era la de la esquiva */
      { tipo: 'sigue', quietos: true, calla: true, txt: 'There. Full. It\'s on me today.', entra: () => { const s = lejos(); G.J.ulti = 1; limpia(); TU.lote = []; for (let i = 0; i < 4; i++) TU.lote.push(pasivo('chispa', s * (7 + (i % 2) * 1.5), -5 + i * 3.2)); }, foco: hud('energia') },      /* esperan quietas y separadas, para que al caer no se amontonen los números */
      { tipo: 'puerta', quietos: true, calla: true, txt: 'Now fire the Discharge. The beam sweeps wherever you aim. Try it on those sparks.', obj: 'Fire the Discharge at the sparks.', pide: () => pideDe('Tecla F', 'Botón Haz'), foco: hud('descarga'), cumple: () => ultiPend || G.descarga },
      { tipo: 'meta', txt: '', cumple: (s) => UI.t - s.t0 > 3.2 && !G.descarga },
      // 5. El examen. Una oleada corta con los choques de la máquina. De cada choque solo salen chispas (tutoChoques)
      { tipo: 'sigue', hito: true, txt: 'Final exam. A real wave, a short one. The machine fires collisions by itself now.', entra: () => { lec(5, 'El examen'); limpia(); } },
      { tipo: 'sigue', txt: 'Hold out thirty seconds and measure what you can. Keep out of the crossings.' },
      { tipo: 'meta', txt: '', entra: (s) => { s.libre = true; UI.leccion.cuenta = () => 'Aguanta  ' + Math.max(0, Math.ceil(30 - (UI.t - s.t0))) + ' s'; G.sigChoque = 1.2; }, cumple: (s) => UI.t - s.t0 > 30, deja: () => { UI.leccion.cuenta = null; } },
      { tipo: 'meta', txt: 'Finish off whatever\'s left.', entra: (s) => { G.sigChoque = 1e9; }, cumple: () => !G.choques.some(c => !c.hecho) && !G.mon.some(m => !m.muerto) },
      { tipo: 'sigue', q: 'varela', txt: 'Training shift passed, {n}. From tonight it\'s the real thing. Same coffee.' },
      { tipo: 'sigue', q: 'varela', txt: 'Out there you\'ll meet other things. You can practise on each one from the bestiary.' },
      { tipo: 'sigue', txt: 'And pop into changing room B. Your locker has clothes, weapons and your speciality.' },
    ];
  }
  const HITOS_TUTO = pasosTutorial().map((P, i) => (P.hito ? i : -1)).filter(i => i > 0);      // se retoma desde el principio de cada lección
  // Al retomar desde una lección, lo nombrado en las anteriores sigue nombrado.
  function iniciaTutorial() { G.busca = null;      /* en el turno de prácticas no se busca nada concreto, salvo en la prueba de la sigma */ UI.leccion = { n: 1, t: 'Moverse', de: 5, cuenta: null }; const pasos = pasosTutorial(), h = HITOS_TUTO.includes(GU.tutoHito) ? GU.tutoHito : 0, N = {}; for (let i = 0; i < h; i++) for (const k of pasos[i].nombra || []) N[k] = true; TU = { pasos, i: h, entrado: false, s: {}, m: null, nombrados: N, colados: [] }; TUTO_SITIO = null; G.J.x = 0; G.J.y = 0; G.estres = true; }      /* G.estres deja los choques vacíos. Lo que sale de ellos lo pone tutoChoques, y son chispas */
  function acabaTutorial(saltado) {
    TU = null; UI.capa = null; UI.tutorial = false; GU.tutorial = true; GU.tutoHito = 0; if (!saltado) for (const k of ['chispa', 'haz', 'choque', 'listo']) GU.conocidos[k] = true; vuelca(); guarda();      // saltar no da nada por sabido. Lo demás se avisa en la sala la primera vez
    nueva(7); irA('menu', 'jugar'); if (!saltado) { UI.dialogo = { t: 'Prácticas superadas', l: 'Level 1 is waiting.', ops: [['d_empezar', 'Jugar'], ['d_menu', 'Menú']] }; UI.foco = 'd_empezar'; }      /* Jugar entra en el nivel 1 (empiezaPartida, en niveles.js) */
  }
  // De cada choque del tutorial salen chispas y nada más. La máquina lo dispara vacío (G.estres) y aquí se llena.
  function tutoChoques() { for (const c of G.choques) { if (!c.hecho || c.tuto) continue; c.tuto = true; const n = TU.s && TU.s.libre ? 2 + (G.mon.filter(m => !m.muerto).length < 4 ? 1 : 0) : 3; salenDe([['chispa', 0, 0], ['chispa', 1.4, 0.8], ['chispa', -1.4, 0.8]].slice(0, n), c.x, c.y); } }
  // ----- la práctica del bestiario. Una sala con un monstruo solo, explicado en pasos cortos y luego a medirlo. No toca el guardado -----
  function empiezaPractica(id) {
    if (typeof practicaHay !== 'function' || !practicaHay(id)) return; const np = GU.records.partidas || 0; nueva(Math.floor(performance.now()) % 100000 + 1, 'fijo', np); if (typeof nivel === 'function') nivel(1); G.c9 = false; fuerza = 0; ATUENDO = atuendoPuesto();
    GU.inventario.forEach((q, i) => { if (armaLista(q)) G.J.inst[i] = q; });      /* se practica con lo que llevas en la taquilla */
    UI.modo = 'juego'; UI.tutorial = true; UI.practica = { id }; UI.capa = null; UI.dialogo = null; UI.radio = null; UI.radioCola = null; UI.radioLuego = null; UI.demoFin = null; UI.record = false; UI.nuevas = 0; cerrada = false; dicho = {}; tAviso = UI.t; snap = null; acum = 0;      /* sin snap, vuelca() no pasa nada al cuaderno */
    const N = {}; for (const k in TIPOS) N[k] = true; const H = { tu: () => TU, t: () => UI.t, lejos: () => (G.J.x > 0 ? -1 : 1), pideDe, dispara: () => pideDe('Apunta con el ratón y mantén el clic', 'Acércate. El arma apunta y dispara sola'), hud: (k, i) => () => ({ hud: k, i }), fuerza: () => fuerza, vivos, limpia,
      lec: () => { UI.leccion = { n: 0, t: (FICHAS[id] || {}).n || id, de: 0, practica: true, cuenta: null }; }, cuenta: (f) => { if (UI.leccion) UI.leccion.cuenta = f; }, destello: (x, y) => { efecto({ k: 'luz', x, y, z: 0.8, dur: 0.3, col: [0.85, 0.95, 1], r: 60, fz: 2.4, lf: 0.9 }); tiembla(1.5); SON.aviso(x, y); } };
    H.lec(); G.busca = null; TU = { pasos: practicaPasos(id, H), i: 0, entrado: false, s: {}, m: null, nombrados: N, colados: [], practica: id }; TUTO_SITIO = null; G.J.x = 0; G.J.y = 0; }
  function acabaPractica() { const id = TU.practica, res = TU.res, dano = Object.values(G.fuentes || {}).reduce((a, b) => a + b, 0); UI.capa = null; practicaLimpia();
    UI.dialogo = { t: 'Practice done', l: practicaResultado(id, res, dano), ops: [['d_practica_otra', 'Again'], ['d_practica_sale', 'Bestiary']] }; UI.foco = 'd_practica_otra'; TU.fin = true; }
  // Al acabar la práctica la caja PRACTICE DONE sale sola. Fuera la radio, la tira, la elección de pieza, los rótulos de la sala y lo que haya en el suelo
  function practicaLimpia() { G.eleccion = null; UI.radio = null; UI.radioCola = null; UI.tira = null; if (G.textos) G.textos.length = 0; if (G.modulos) for (const q of G.modulos) q.off = true; }
  function salPractica() { const id = UI.practica && UI.practica.id; TU = null; UI.tutorial = false; UI.practica = null; UI.capa = null; UI.leccion = null; UI.dialogo = null; nueva(7); if (id) UI.ficha = id; abreCuaderno('menu'); }      /* vuelve a la ficha de la que salió */
  function logicaTutorial() {
    if (TU && TU.fin && TU.practica) { practicaLimpia(); return; }      /* Con PRACTICE DONE en pantalla nada más se cuela */
    if (!TU || TU.fin) return; const J = G.J; if (!(TU.s && TU.s.libre)) { G.sigChoque = 1e9; G.sigHaz = 1e9; G.tPoco = 0; } G.tOleada = 0;      /* fuera del examen la máquina no dispara choques. Tampoco el de relleno que salta con la sala casi vacía */ G.evOla = G.eventos; G.sigOla = G.sigmaMax; G.jefePend = 0;      /* el indicio de la lección del detector no despierta a ningún jefe */ if (J.hp < 45) J.hp = 100; if (UI.t - tVuelca > 0.5) { tVuelca = UI.t; vuelca(); }
    if (TU.practica) { if (G.eleccion) G.eleccion = null; } else tutoChoques();      /* en la práctica el jefe roto no ofrece piezas */
    vigila(); const P = TU.pasos[TU.i]; if (!P) { if (TU.practica) acabaPractica(); else acabaTutorial(false); return; } if ((P.calla || P.quieto) && !P.suelto && TU.m && !TU.m.muerto) TU.m.atur = Math.max(TU.m.atur || 0, 0.1);      /* lo que se está presentando se queda quieto para que se pueda mirar. Con suelto ataca, para verlo */
    if (P.quietos && TU.lote) for (const m of TU.lote) if (!m.muerto) m.atur = Math.max(m.atur || 0, 0.1);
    if (P.duro && TU.m && !TU.m.muerto) { if (!TU.m.hpDuro) TU.m.hpDuro = TU.m.hp * 0.7; TU.m.hp = Math.max(TU.m.hp, TU.m.hpDuro); TU.m.num = null; }      /* cada número de daño va suelto */ if (!TU.practica && HITOS_TUTO.includes(TU.i) && GU.tutoHito !== TU.i) { GU.tutoHito = TU.i; guarda(); }
    if (!TU.entrado) { if (P.salta && P.salta()) { TU.i++; return; } TU.entrado = true; TU.s = { t0: UI.t }; for (const k of P.nombra || []) TU.nombrados[k] = true; if (P.entra) P.entra(TU.s);
      /* lo que se lee con calma (lee y ficha) para el juego y espera al toque. Lo que se dice con la sala en marcha (sigue) sigue solo al acabar de leerlo, o antes con un toque */
      const txt = typeof P.txt === 'function' ? P.txt() : P.txt || '', lee = P.tipo === 'lee' || P.tipo === 'ficha', sigue = lee || P.tipo === 'sigue', salta = TU.practica ? !P.lucha : true      /* el botón SALTAR sale también la primera vez */;      /* en la práctica SALTAR lleva a la pelea */
      if (txt || P.ficha) UI.capa = { t0: UI.t, tipo: P.tipo, quien: P.q || 'souto', txt, obj: P.obj || null, ficha: P.ficha || null, oscuro: lee, para: lee, espera: sigue ? 'sigue' : P.cumple, pide: sigue ? (dedos ? 'TOCA' : 'ENTER') : P.pide ? P.pide() : null, saltar: salta, focoFn: P.foco || null, foco: P.foco ? P.foco() : null, lectura: 2.2 + conNombre(txt).split(' ').length * 0.3, alSeguir: () => { TU.i++; TU.entrado = false; } };
      else UI.capa = { t0: UI.t, txt: '', oculta: true, para: false, espera: P.cumple, saltar: salta }; }
    const c = UI.capa; if (!c) return;
    if (P.tipo === 'sigue' && c.alSeguir && UI.t - c.t0 > c.lectura) { const f = c.alSeguir; UI.capa = null; f(); return; }
    if (c.focoFn) c.foco = c.focoFn(); if (P.pide && c.espera !== 'sigue') c.pide = P.pide();
    if (P.lucha && typeof P.txt === 'function' && !c.oculta) { const t = P.txt(); if (t !== c.txt) { c.txt = t; c.t0 = UI.t; } }      /* en la pelea de la práctica la orden cambia si se rompe la cuerda, y la caja vuelve a salir */
    if (typeof c.espera === 'function' && c.espera(TU.s)) { if (P.deja) P.deja(); if (TU.pasos[TU.i] === P) { TU.i++; } TU.entrado = false; UI.capa = null; }
  }

  // ----- bucle -----
  let ultimo = performance.now(), acum = 0; const tiempos = []; let fps = 60, textoBanco = '';
  function fotograma(dtR) {
    UI.t += dtR;
    if (SON.c && Math.floor(UI.t * 10) !== Math.floor((UI.t - dtR) * 10)) { const m = UI.modo, mm = m === 'juego' ? (G.fin ? 'calma' : G.eleccion || G.calma > 0 ? 'calma' : 'juego') : m === 'historia' || (m === 'nombre' && UI.peli8) ? (UI.peli8 && UI.peli8.mus || 'nada') : 'menu'; if (SON.musica) SON.musica.gain.value = GU.ajustes.sonido ? (GU.ajustes.volMusica === undefined ? 0.6 : GU.ajustes.volMusica) : 0; SON.musModo(mm, G ? G.sigma : 0, !!(G && (G.jefe || G.higgs))); }      /* la música por capas, cada décima de segundo */
    if (UI.modo === 'juego') {
      const parado = UI.capa && UI.capa.para, acabado = G.fin && G.t - G.tFin > 1.3 && !UI.tutorial;
      if (!parado && !acabado && !UI.dialogo) { if (G.parada > 0) G.parada -= dtR; else { acum += dtR; let n = 0; while (acum >= PASO && n < 8) { paso(entrada()); acum -= PASO; n++; } if (acum > 0.25) acum = 0; } }      // hasta 8 pasos por fotograma: por debajo de 12 fps no va a cámara lenta
      if (!DIRECTO) { if (UI.tutorial) logicaTutorial(); else logicaPartida(); }
      if (!window.__sinPintar) dibuja(parado || acabado ? 0 : dtR, raton);      // __sinPintar: solo para las pruebas largas con reloj falso
    } else if (UI.modo === 'historia') { if (UI.peli8) { const r = peli8Paso(UI, dtR, GU); if (r === 'fin') trasHistoria(); else if (r === 'firma') pideNombre(); } else if (UI.peli) pasoPeli(); else { pasoHistoria(dtR); if (!window.__sinPintar) dibuja(dtR, raton); } }
    else if (UI.modo === 'pausa' || UI.modo === 'premio') dibuja(0, raton);
  }
  // Un error dentro de un fotograma no puede congelar el juego. El siguiente fotograma se pide antes de nada, el fallo se apunta,
  // se enseña en una línea y se guarda para poder verlo luego. Si se repite muchas veces seguidas, la partida se pausa.
  let fallos = 0, lentos = 0, sobra = 0, buenos = 0, tSube = -99, noSube = false;      /* lentos y sobra son ahora el tiempo y los cuadros de la ventana de 2 s */
  function fallo(e, donde) { fallos++; const msg = (donde + ': ' + (e && e.message || e)).slice(0, 160); UI.error = { msg, t: UI.t, n: fallos }; try { console.error('[coq] ' + msg + '\n' + (e && e.stack || '')); } catch (q) { }
    try { if (ALMA.local) localStorage.setItem('coq_ultimo_error', JSON.stringify({ msg, pila: String(e && e.stack || '').slice(0, 1500), cuando: new Date().toISOString() })); } catch (q) { }
    if (fallos > 30 && UI.modo === 'juego') { irA('pausa', 'p_seguir'); fallos = 0; } }
  // El contexto gráfico se puede perder (otra app se queda la tarjeta, el móvil ahorra). Se pausa y, al volver, se rehace el pintor.
  let sinContexto = false;
  lz.addEventListener('webglcontextlost', (e) => { e.preventDefault(); sinContexto = true; suelta(); if (UI.modo === 'juego' && !DIRECTO) irA('pausa', 'p_seguir'); }, false);
  lz.addEventListener('webglcontextrestored', () => { try { PIN = new Pintor(lz, M, imgs); sinContexto = false; mide(); } catch (e) { fallo(e, 'contexto'); } }, false);
  // Mezcla por pantalla. En pausa no suena nada, en los menús la sala se aparta y al acabar baja.
  let mezclaAntes = '';
  function mezcla() { if (!SON.c) return; const m = UI.modo, acabada = m === 'juego' && G.fin && G.t - G.tFin > 1.2 && !UI.tutorial, k = m === 'pausa' || sinContexto ? 'pausa' : m === 'juego' ? (acabada ? 'fin' : 'juego') : m === 'historia' ? (UI.peli8 ? 'peli' : 'juego') : (m === 'nombre' && UI.peli8) ? 'peli' : 'menu';      /* su ambiente lo pone el guion */
    if (k === mezclaAntes) return; mezclaAntes = k; const t = SON.c.currentTime, bus = { pausa: 0, juego: 1, fin: 0.7, menu: 0.8, peli: 1 }[k] * (GU.ajustes.volEfectos === undefined ? 1 : GU.ajustes.volEfectos), amb = { pausa: 0, juego: 1, fin: 0.25, menu: 0.15, peli: 0 }[k];
    try { SON.m.gain.cancelScheduledValues(t); SON.m.gain.setTargetAtTime(bus, t, 0.05); SON.amb.gain.cancelScheduledValues(t); SON.amb.gain.setTargetAtTime(amb, t, 0.12); } catch (e) { } }
  function ciclo(ahora) {
    if (!midiendo) requestAnimationFrame(ciclo);
    const dtR = Math.min(0.25, (ahora - ultimo) / 1000); ultimo = ahora; if (dtR > 0) fps += (1 / dtR - fps) * 0.05;
    const t0 = performance.now(); mandoPaso(dtR); if (!UI.arrancado && UI.t > 0.2) { UI.arrancado = true; if (!DIRECTO && UI.modo === 'menu') { if (!GU.pelicula) abreHistoria(GU.tutorial ? 'menu' : 'tutorial'); else if (!GU.nombre) pideNombre(); } }      /* la primera vez, la película, que pide el nombre en el despacho al firmar */
    if (UI.peli8 && UI.modo !== 'historia' && UI.modo !== 'nombre' && typeof peli8Cierra === 'function') peli8Cierra(UI);      /* si algo saca de la película sin pasar por trasHistoria, el vídeo no se queda sonando por detrás */
    if (VID.menu) { if (UI.modo === 'menu' && VID.menu.paused) reproduce(VID.menu); else if (UI.modo !== 'menu' && !VID.menu.paused) VID.menu.pause(); }
    if (UI.modo === 'nombre') { colocaCampo(); UI.carnetVivo = campoNombre ? campoNombre.value : ''; UI.carnetFoco = !!campoNombre && document.activeElement === campoNombre; } if (UI.carnetOk && UI.t - UI.carnetOk > 1.1) { UI.carnetOk = 0; trasNombre(); }      /* quien ya jugaba ve el prólogo nuevo una vez y vuelve al menú */      /* la primera vez se abre directamente el prólogo */
    if (!sinContexto) { try { fotograma(dtR); fallos = Math.max(0, fallos - 0.02); } catch (e) { fallo(e, 'fotograma'); } } else UI.t += dtR;
    mezcla(); if (UI.modo === 'juego' && !DIRECTO && innerHeight > innerWidth * 1.05) { suelta(); irA('pausa', 'p_seguir'); }
    // Si la media de 3 s baja de 30 fps en partida, primero se apaga el resplandor y luego baja la resolución interna.
    // Escala interna adaptativa. Cada 2 s de partida mira la media del tiempo entre cuadros. Si pasa de 20 ms baja un escalón
    // entero de resolución interna y, ya en 1, apaga el resplandor (PIN.ahorro). Si va por debajo de 17,5 ms durante 12 s deshace un escalón,
    // primero el resplandor y luego la escala, hasta K_TOPE y sin pasar de los píxeles reales de la pantalla. Si al subir vuelve a ir lento en
    // menos de 15 s, ya no sube más en esta sesión. Siempre factor entero, el píxel sigue nítido
    if (UI.modo === 'juego' && !DIRECTO && !G.fin) { lentos += dtR; sobra++;
      if (lentos >= 2) { const media = lentos / sobra, kAct = Math.max(1, Math.round(lz.width / VW)), kPant = Math.max(1, Math.ceil(esc * (window.devicePixelRatio || 1) - 0.02)); lentos = 0; sobra = 0;
        if (media > 0.020) { buenos = 0; if (UI.t - tSube < 15) noSube = true; if (kAct > 1) { kMax = kAct - 1; mide(); } else PIN.ahorro = true; }
        else if (media < 0.0175) { buenos += 2; if (buenos >= 12 && !noSube) { buenos = 0; if (PIN.ahorro) PIN.ahorro = false; else if (kAct < Math.min(K_TOPE, kPant) && kMax <= kAct) { kMax = kAct + 1; mide(); tSube = UI.t; } } }
        else buenos = 0;
        UI.ahorro = PIN.ahorro || Math.round(lz.width / VW) < Math.min(3, kPant); } }
    else { lentos = 0; sobra = 0; }
    const ms = performance.now() - t0; tiempos.push(ms); if (tiempos.length > 120) tiempos.shift();
    const ord = tiempos.slice().sort((a, b) => a - b);
    Object.assign(UI, { esc, objetivo: G.objetivo, perf, fps, ms: ord.reduce((a, b) => a + b, 0) / ord.length, p95: ord[Math.floor(ord.length * 0.95)] || 0, sprites: PIN.sprites.length, tactil: tactil || dedos, dedos, palos, tDash, banco: textoBanco, guarda: GU });
    try { interfaz(ctx, kh, UI); } catch (e) { fallo(e, 'interfaz'); try { ctx.setTransform(kh, 0, 0, kh, 0, 0); ctx.fillStyle = '#050818'; ctx.fillRect(0, VH - 22, VW, 22); ctx.fillStyle = '#ffffff'; ctx.font = '12px sans-serif'; ctx.textBaseline = 'top'; ctx.fillText('Something went wrong while drawing. The game goes on.', 8, VH - 18); } catch (q) { } }
  }
  // ----- banco: 40 monstruos, sin sincronía con la pantalla y forzando a la tarjeta a terminar cada fotograma -----
  let midiendo = false;
  function banco() {
    if (midiendo) return; midiendo = true; UI.modo = 'juego'; nueva(11); G.estres = true; G.J.hp = 1e9; for (const t of ['chispa', 'proton', 'neutron', 'pion', 'neutrino']) for (let i = 0; i < 8; i++) engendra(t, ent(-24, 24), ent(-11, 11)).reloj = 0;
    const N = 600, ms = [], gl = PIN.gl, px = new Uint8Array(4), canal = new MessageChannel(); let n = 0;
    canal.port1.onmessage = () => {
      const t0 = performance.now(); raton.pulsado = true; paso(entrada()); dibuja(PASO, raton); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); ms.push(performance.now() - t0); n++;
      if (n % 20 === 0) { textoBanco = 'Midiendo ' + n + ' de ' + N; interfaz(ctx, kh, Object.assign(UI, { perf: true, fps: 0, ms: 0, p95: 0, sprites: PIN.sprites.length, banco: textoBanco, dedos: false, palos, guarda: GU })); }
      if (n < N) canal.port2.postMessage(0);
      else { const o = ms.slice(60).sort((a, b) => a - b), med = o.reduce((a, b) => a + b, 0) / o.length, r = { media: +med.toFixed(2), p50: +o[Math.floor(o.length / 2)].toFixed(2), p95: +o[Math.floor(o.length * 0.95)].toFixed(2), max: +o[o.length - 1].toFixed(2), sprites: PIN.sprites.length, llamadas: PIN.llamadas, gpu: (() => { try { const d = gl.getExtension('WEBGL_debug_renderer_info'); return d ? gl.getParameter(d.UNMASKED_RENDERER_WEBGL) : ''; } catch (e) { return ''; } })(), escala: lz.width + 'x' + lz.height };
        window.__banco = r; textoBanco = '40 monstruos: ' + r.media + ' ms de media, p95 ' + r.p95 + ' ms'; raton.pulsado = false; midiendo = false; ultimo = performance.now(); requestAnimationFrame(ciclo); }
    }; canal.port2.postMessage(0);
  }
  window.__coq = { banco, estres, estado: () => G, arranca: () => empiezaPartida(false), tutorial: () => empiezaPartida(true), ui: UI, guarda: () => GU, accion, entrada, capa: ponCapa, T, raton, paso: () => (TU ? TU.i : -1), tuto: () => TU, irPaso: (i) => { if (TU) { TU.i = i; TU.entrado = false; UI.capa = null; } }, practica: (id) => empiezaPractica(id) };
  if (DIRECTO) snap = null;
  if (location.hash.includes('banco')) setTimeout(banco, 300);
  actualizaEstado(); conectaNube(); { const c = document.getElementById('carga'); if (c) { c.classList.add('fuera'); setTimeout(() => c.remove(), 450); } }      /* la carga se funde en vez de cortarse */
  // La página de escucha. Con #sonidos en la dirección sale una lista de todos los sonidos y de las capas de la música.
  // Se oyen uno a uno y marca cada uno como bien, molesto o confuso. Las marcas se guardan y se copian con un botón.
  if (location.hash.includes('sonidos')) paginaSonidos();
  function paginaSonidos() {
    const SIGNIFICA = { tiro: 'Disparas. Fotón, Gluon o W', dash: 'Esquivas', pisada: 'Pasos', dano: 'Te han dado', latido: 'Te queda poca vida', quark: 'Mides un quark', oleada: 'Empieza oleada', fin: 'Se acaba la partida', impacto: 'Tu disparo da', muerte: 'Muere un monstruo', aviso: 'Algo va a atacar', hazCarga: 'El haz se carga', hazOn: 'El haz quema', choque: 'Cruce de haces', rayo: 'Rayo de un choque', chisporroteo: 'La chispa se carga', carga: 'Un ataque se carga', golpe: 'Golpe de un monstruo', salto: 'Un monstruo salta', aterriza: 'Un monstruo cae', silbido: 'Algo vuela hacia ti', toque: 'El Z empuja algo', ui: 'Tocas un botón del menú', fuerza: 'Cambias de fuerza', radio: 'Entra Control por radio', conoce: 'Sube de nivel una ficha', firma: 'Cae una especie, cada una suena distinta', seco: 'Golpe de materia, sin fuerza', cambia: 'La W cambia algo', decae: 'Algo decae', gamma: 'Rayos gamma de aniquilación', vuelve: 'Se rompe la cuerda', mejora: 'Coges una pieza', embiste: 'Embestida', listo: 'Descarga lista', hito: 'Logro de medida', victoria: 'Cinco sigma', campo: 'Técnica del campo', colimador: 'Técnica del colimador', descarga: 'Sueltas la Descarga', captura: 'Captura electrónica', pareja: 'Energía que falta cobrada', nopuede: 'No se puede', tunel: 'Técnica del túnel' };
    const MARCA = (() => { try { return JSON.parse(localStorage.getItem('coq_sonidos') || '{}'); } catch (e) { return {}; } })(), guardaM = () => { try { localStorage.setItem('coq_sonidos', JSON.stringify(MARCA)); } catch (e) { } };
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:20;overflow:auto;background:#060a20;color:#e0fbff;font:15px Chakra Petch,sans-serif;padding:16px 18px 60px';
    d.innerHTML = '<h2 style="font:24px Goldman,sans-serif;color:#ff8a1f;margin:0 0 4px">Sonidos de Clash of Quarks</h2><p style="margin:0 0 14px;color:#9fb4d8">Toca para oír. Marca cada uno. Las marcas se guardan en este aparato y el botón de abajo las copia para mandarlas.</p>';
    const fila = (nombre, txt, toca) => { const r = document.createElement('div'); r.style.cssText = 'display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid #1d3f84;flex-wrap:wrap';
      const b = document.createElement('button'); b.textContent = '▶  ' + nombre; b.style.cssText = 'min-width:150px;min-height:44px;font:15px Goldman,sans-serif;background:#1d3f84;color:#fff;border:0;border-radius:6px;padding:0 12px'; b.onclick = () => { if (!SON.c) SON.arranca(); try { toca(); } catch (e) { } };
      const t = document.createElement('span'); t.textContent = txt; t.style.cssText = 'flex:1;min-width:160px;color:#c8d6ea';
      r.append(b, t); for (const [k, col] of [['bien', '#2f8a5c'], ['molesto', '#b8382c'], ['confuso', '#e0b232']]) { const m = document.createElement('button'); m.textContent = k; const pinta = () => { m.style.cssText = 'min-height:44px;min-width:76px;font:14px Chakra Petch,sans-serif;border-radius:6px;border:2px solid ' + col + ';background:' + (MARCA[nombre] === k ? col : 'transparent') + ';color:#fff'; }; pinta(); m.onclick = () => { MARCA[nombre] = MARCA[nombre] === k ? undefined : k; guardaM(); for (const x of r.querySelectorAll('button[data-m]')) x.dispatchEvent(new Event('pinta')); }; m.dataset.m = 1; m.addEventListener('pinta', pinta); r.append(m); }
      d.append(r); };
    const h = (t) => { const e = document.createElement('h3'); e.textContent = t; e.style.cssText = 'font:18px Goldman,sans-serif;color:#9fe8ff;margin:18px 0 4px'; d.append(e); };
    h('Efectos');
    for (const k of Object.keys(SIGNIFICA)) { if (typeof SON[k] !== 'function') continue; fila(k, SIGNIFICA[k], () => { if (k === 'tiro') { SON.tiro(0); setTimeout(() => SON.tiro(1), 350); setTimeout(() => SON.tiro(2), 800); } else if (k === 'muerte') { SON.muerte(false, 0, 0); setTimeout(() => SON.muerte(true, 0, 0), 500); } else if (k === 'carga' || k === 'hazCarga') SON[k](1.2, 0, 0); else if (k === 'firma') ['chispa', 'proton', 'pion', 'kaon', 'muon', 'neutrino'].forEach((t, i) => setTimeout(() => SON.firma(t, 0, 0), i * 450)); else if (k === 'fuerza') [0, 1, 2].forEach((i) => setTimeout(() => SON.fuerza(i), i * 300)); else if (k === 'conoce') SON.conoce(3); else if (k === 'ui') { SON.ui(false); setTimeout(() => SON.ui(true), 300); } else SON[k](0, 0); }); }
    h('Música por capas');
    let paraM = null; const toca = (modo, sg, jefe) => () => { if (!SON.c) SON.arranca(); if (paraM) clearInterval(paraM); SON.musica.gain.value = 0.6; paraM = setInterval(() => SON.musModo(modo, sg, jefe), 100); };
    fila('música menú', 'El menú y el bestiario', toca('menu', 0, false)); fila('música calma', 'Pausa entre oleadas', toca('calma', 0, false));
    for (let sg = 0; sg <= 3; sg++) fila('música ' + sg + ' sigma', sg === 0 ? 'Empieza la noche' : sg === 3 ? 'Hay indicio. Entra la batería' : 'Sube la señal', toca('juego', sg, false));
    fila('música jefe', 'Con el jefe en la sala', toca('juego', 3, true)); fila('silencio', 'Para la música', () => { if (paraM) clearInterval(paraM); SON.musModo('nada', 0, false); });
    const cp = document.createElement('button'); cp.textContent = 'Copiar mis marcas'; cp.style.cssText = 'margin-top:20px;min-height:48px;padding:0 18px;font:16px Goldman,sans-serif;background:#ff8a1f;color:#0b1232;border:0;border-radius:6px';
    cp.onclick = async () => { const txt = JSON.stringify(MARCA, null, 1); try { await navigator.clipboard.writeText(txt); cp.textContent = 'Copiado'; } catch (e) { prompt('Copia esto', txt); } }; d.append(cp);
    document.body.append(d); }
  requestAnimationFrame(ciclo);
})();
