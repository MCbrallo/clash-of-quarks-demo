// Un reproductor que recorre GUION8 plano a plano.
// GUION8 lo mete construye.py desde src/guion8.js.
// Los planos de vídeo salen de un solo webm (VID.prologo) y cada uno sabe dónde empieza y acaba dentro de él.
// Los planos de motor los pinta el juego. Un fondo fijo de Blender con encuadre que se mueve, piezas encima, efectos y subtítulos.
// El reloj de cada plano es uno solo. En vídeo manda el propio vídeo y en motor el reloj del juego, así los subtítulos nunca se desfasan.
// Todo texto que se ve pasa por ktx, ktxF, klineas, krot y uchat, la puerta por la que se traduce.
'use strict';

// Guion de prueba. Solo se usa si no hay GUION8.
// de assets/escenas/prueba_*.webp. Sirve para probar el motor sin depender del guion ni de la fotografía.
const GUION8_PRUEBA = [
  { id: 'p01', escena: 'apertura', tipo: 'video', dur: 5.4, vid: [73.4, 77.2],
    lineas: [{ t: 0.4, d: 2.2, q: 'estudiante', l: 'Vale. Respira. Es solo un ente.' }],
    son: [[0, 'fuego'], [0, 'musModo', ['calma']], [2.6, 'rugido']],
    efectos: [{ t: 2.8, tipo: 'congela', d: 1.6 }, { t: 2.8, tipo: 'destello', d: 0.3 }, { t: 3.0, tipo: 'rotulo', d: 1.5, texto: 'Doce horas antes' }],
    desc: 'La caverna ardiendo, congelado y rótulo' },
  { id: 'p02', escena: 'llegada', tipo: 'video', dur: 9, vid: [0.5, 9.5],
    lineas: [{ t: 0.6, d: 3.6, q: 'narrador', l: 'Lugo. Una muralla romana de casi dieciocho siglos.' }, { t: 4.6, d: 3.8, q: 'narrador', l: 'Y debajo, el colisionador más raro de Europa.' }],
    son: [[0, 'lluvia']], efectos: [{ t: 0, tipo: 'negro', d: 0.6 }, { t: 0, tipo: 'lluvia', d: 9 }, { t: 0.8, tipo: 'rotulo', d: 4, texto: 'LUGO · GALICIA' }], desc: 'Lugo de noche desde arriba' },
  { id: 'p03', escena: 'despacho', tipo: 'motor', dur: 21, fondo: 'prueba_despacho', pausa: 'firma', tPausa: 9.4,
    cam: { de: [0.5, 0.5, 1.0], a: [0.6, 0.55, 1.18], curva: 'suave' },
    actores: [{ quien: 'varela', pose: 'sentada', x: 0.2, y: 0.97, escala: 0.8 }, { quien: 'estudiante', pose: 'empapado', x: 0.84, y: 0.99, escala: 0.62, entra: 0.6, desde: 'derecha' }, { quien: 'taza', pose: 'tiembla', x: 0.6, y: 0.8 }],
    lineas: [{ t: 0.8, d: 3.4, q: 'varela', l: 'Trescientas solicitudes. Y un solo sí.' }, { t: 4.4, d: 2.4, q: 'estudiante', l: '¿El mío?' },
      { t: 7.0, d: 2.4, q: 'varela', l: 'Firma aquí. Es un trámite.' },
      { t: 9.8, d: 2.8, q: 'varela', l: 'Te damos la bienvenida, {n}.' }, { t: 12.8, d: 2.2, q: 'estudiante', l: '¿Y el sueldo?' },
      { t: 15.2, d: 2.6, q: 'varela', l: 'Te lo bajamos un diez por ciento.' }, { t: 18.0, d: 2.8, q: 'estudiante', l: 'Pero si no cobro.' }],
    son: [[0, 'lluvia', [0.3]], [7.2, 'boli'], [9.6, 'listo']], desc: 'El contrato y la firma' },
  { id: 'p04', escena: 'caverna', tipo: 'motor', dur: 11, fondo: 'prueba_caverna',
    cam: { de: [0.45, 0.45, 1.25], a: [0.55, 0.5, 1.0], curva: 'suave' },
    actores: [{ quien: 'souto', pose: 'de pie', x: 0.27, y: 0.98, escala: 0.8 }, { quien: 'estudiante', pose: 'mira arriba', x: 0.7, y: 0.93, escala: 0.38, hacia: [0.66, 0.93, 0.4] }, { quien: 'luz_roja', x: 0.82, y: 0.3, entra: 2, sale: 3 }],
    lineas: [{ t: 0.6, d: 3.2, q: 'souto', l: 'Solo hay una regla, {n}.' }, { t: 4.0, d: 3.8, q: 'souto', l: 'Si suena la alarma, sales. No mides, no miras. Sales.' }, { t: 8.0, d: 2.6, q: 'souto', radio: true, l: 'E non toques nada, eh.' }],
    efectos: [{ t: 7.8, tipo: 'zoom', d: 2.4, k: 1.08 }], desc: 'La regla de Souto con el detector detrás' },
  { id: 'p05', escena: 'alarma', tipo: 'video', dur: 9, vid: [24.5, 33.5],
    lineas: [{ t: 0.4, d: 2.6, q: 'estudiante', l: '¿Eso tiene que brillar así?' }, { t: 5.6, d: 3.0, q: 'souto', l: '¡Alarma en el anillo!' }],
    son: [[3.0, 'rayo'], [3.1, 'gamma'], [5.2, 'alarma', [0.5]]],
    efectos: [{ t: 2.9, tipo: 'destello', d: 0.5 }, { t: 3.0, tipo: 'temblor', d: 1.2 }, { t: 5.0, tipo: 'rojo', d: 4 }], desc: 'Revienta' },
  { id: 'p06', escena: 'alarma', tipo: 'motor', dur: 14, fondo: 'prueba_control',
    cam: { de: [0.55, 0.5, 1.15], a: [0.5, 0.5, 1.0], curva: 'lineal' },
    actores: [{ quien: 'varela', x: 0.2, y: 0.66, escala: 0.5, pose: 'busto conduciendo' }, { quien: 'souto', x: 0.8, y: 0.66, escala: 0.5, pose: 'busto en pijama' }, { quien: 'proton', x: 0.5, y: 0.62, escala: 1.0, pose: 'anda', entra: 1.0 }, { quien: 'aviso_rojo', pose: 'parpadea', x: 0.5, y: 0.3 }],
    lineas: [{ t: 0.6, d: 3.2, q: 'varela', radio: true, l: 'Parece hecho de partículas. Protones.' }, { t: 4.0, d: 2.2, q: 'souto', radio: true, l: '¿Y quién los mide?' }, { t: 6.4, d: 1.8, q: 'varela', radio: true, l: 'Prácticas.' },
      { t: 8.4, d: 1.8, q: 'souto', radio: true, l: 'Perfecto.' }, { t: 10.4, d: 3.2, q: 'souto', eco: true, l: 'Te dije que no tocaras nada.' }],
    efectos: [{ t: 2, tipo: 'rotulo', d: 3, texto: '2,4 σ', x: 0.5, y: 0.2 }], son: [[1.0, 'vuelve'], [0, 'musModo', ['nada']], [0.3, 'llamada']], desc: 'Videollamada y el ente en la pantalla' },
  { id: 'p07', escena: 'final', tipo: 'video', dur: 10, vid: [77.6, 87.6],
    lineas: [{ t: 3.0, d: 3.2, q: 'estudiante', l: 'Cinco sigma. Solo necesito cinco sigma.' }],
    son: [[0, 'fuego'], [0.2, 'cinta'], [9.4, 'oleada']], desc: 'Coge el prototipo' },
  { id: 'p08', escena: 'final', tipo: 'motor', dur: 3, fondo: 'negro', efectos: [{ t: 0, tipo: 'negro', d: 3 }, { t: 0.2, tipo: 'rotulo', d: 2.8, texto: 'Mide hasta cinco sigma' }], desc: 'Título' },
];
const guion8 = () => (typeof GUION8 !== 'undefined' && Array.isArray(GUION8) && GUION8.length ? GUION8 : GUION8_PRUEBA);

// ----- imágenes: fondos y piezas -----
// principal.js deja aquí todas las imágenes cargadas. Cada fondo y cada pieza es ASSETS['esc_' + nombre del fichero de assets/escena/].
let E8_IMGS = null;
const e8img = (n) => (E8_IMGS && n ? E8_IMGS['esc_' + n] || null : null);
const e8slug = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
// La pieza de un actor. Se busca el fichero que empieza por el nombre de quien y que más palabras comparte con la pose
// (varela_sentada_tras_la_mesa, carnet_mano_boca_abajo). Si hay varios iguales que acaban en número, son los cuadros de una animación.
const E8_PIEZA = {};
function e8pieza(quien, pose) { const k = quien + '|' + (pose || ''); if (E8_PIEZA[k] !== undefined) return E8_PIEZA[k]; if (!E8_IMGS) return null;
  const pre = e8slug(quien), pal = e8slug(pose).split('_').filter(w => w.length > 2); let mejor = -1e9, elegidos = [];
  for (const kk in E8_IMGS) { if (!kk.startsWith('esc_')) continue; const n = kk.slice(4); if (n !== pre && !n.startsWith(pre + '_')) continue;
    const resto = n.slice(pre.length).replace(/_\d+$/, '').split('_').filter(w => w.length > 2), p = pal.filter(w => resto.includes(w)).length * 10 - resto.filter(w => !pal.includes(w)).length;
    if (p > mejor) { mejor = p; elegidos = [n]; } else if (p === mejor) elegidos.push(n); }
  if (!elegidos.length) return (E8_PIEZA[k] = null);
  const raiz = elegidos[0].replace(/_\d+$/, ''), num = (n) => +((n.match(/_(\d+)$/) || [0, 0])[1]), cuadros = elegidos.filter(n => n.replace(/_\d+$/, '') === raiz).sort((a, b) => num(a) - num(b));
  const r = cuadros.map(n => E8_IMGS['esc_' + n]); r.nombre = cuadros[0].replace(/_\d+$/, ''); return (E8_PIEZA[k] = r); }
const E8_MON = { ente: 'proton', electron: 'ch16_v180', chispa: 'ch16_v180', golem: 'proton', gluon: 'proton' };      /* nombres de entes que caen en un sprite del atlas. El electrón con su vista de frente ch16 y no los chispa_m viejos */
const E8_GENTE = { souto: 1, varela: 1, estudiante: 1 };
// Los recuadros de la videollamada, en fracción del fondo. El de quien habla lleva el borde verde (guion, Para el motor).
const E8_RECUADROS = { f_llamada: { souto: [0.04, 0.14, 0.49, 0.80], varela: [0.51, 0.14, 0.96, 0.80], estudiante: [0.78, 0.82, 0.96, 0.97] } };
const E8_FR = 0.1;      /* alto de cada franja de cine, en parte de la pantalla */
const E8_AMB = { lluvia: 1, fuego: 1, alarma: 1 };      /* sonidos de ambiente, que siguen sonando de un plano a otro */
const e8suave = (u) => u * u * (3 - 2 * u);

// ----- el mapa de los planos de vídeo dentro del webm -----
// Por orden. El campo vid del plano. MAPA8[id] (assets/prologo_mapa.json, de la fotografía), como [ini, fin] o { ini, fin }.
// MAPA8[plano de Blender], y entonces el tramo sale de los fotogramas de y a, a 12 por segundo. Si no hay mapa, cada plano de Blender
// se guarda una vez en el orden en que aparece, desde el primer fotograma que se usa. Un plano que se congela ocupa su duración menos lo congelado.
function e8par(v) { if (!v) return null; if (Array.isArray(v) && v.length >= 2) return { ini: +v[0], fin: +v[1] }; if (typeof v === 'object') { const ini = v.ini !== undefined ? v.ini : v.inicio !== undefined ? v.inicio : v.de, fin = v.fin !== undefined ? v.fin : v.a; if (ini !== undefined && fin !== undefined) return { ini: +ini, fin: +fin }; } return null; }
function e8mapa(G) { let M8 = typeof MAPA8 !== 'undefined' && MAPA8 ? MAPA8 : {}; if (M8.planos) M8 = M8.planos; if (Array.isArray(M8)) { const o = {}; for (const q of M8) if (q && q.id) o[q.id] = q; M8 = o; }
  const FPS = 12, base = {}, rango = {}; let acc = 0;
  for (const Pl of G) if (Pl.tipo === 'video' && Pl.video && Pl.video.plano) { const v = Pl.video, r = rango[v.plano] || (rango[v.plano] = [1e9, -1e9]); r[0] = Math.min(r[0], v.de || 1); r[1] = Math.max(r[1], v.a || 1); }
  for (const Pl of G) if (Pl.tipo === 'video' && Pl.video && rango[Pl.video.plano] && base[Pl.video.plano] === undefined) { const r = rango[Pl.video.plano]; base[Pl.video.plano] = acc; acc += (r[1] - r[0] + 1) / FPS; }
  let suelto = acc;
  return G.map(Pl => { if (Pl.tipo !== 'video') return null; const cong = (Pl.efectos || []).filter(e => e.tipo === 'congela').reduce((a, e) => a + (e.d || 0), 0), largo = Math.max(0.1, (Pl.dur || 0) - cong);
    const directo = e8par(Pl.vid) || e8par(M8[Pl.id]); if (directo) return directo;
    const v = Pl.video; if (v && v.plano) { const r = rango[v.plano], m = e8par(M8[v.plano]), b0 = m ? m.ini : base[v.plano], ini = b0 + ((v.de || 1) - r[0]) / FPS; return { ini, fin: ini + ((v.a || 1) - (v.de || 1) + 1) / FPS }; }
    const s = { ini: suelto, fin: suelto + largo }; suelto = s.fin; return s; }); }
// En qué segundo del plano se pide la firma. tPausa manda. Si no, al acabar el plano, como dice el guion.
function e8tPausa(Pl) { return Pl.tPausa !== undefined ? Pl.tPausa : Pl.dur; }

// ----- los sonidos nuevos que pide el guion -----
// Se añaden a la clase Sonido de juego.js sin tocarla. Lluvia, fuego y alarma son ambientes que siguen sonando hasta que cambia la escena.
if (typeof Sonido === 'function') {
  const S = Sonido.prototype;
  S.e8amb = function (k, vol) { const c = this.c; if (!c) return; vol = vol === undefined ? 1 : +vol || 0; this.e8a = this.e8a || {}; const t = c.currentTime, A = this.e8a[k];
    if (A) { A.g.gain.cancelScheduledValues(t); A.g.gain.setTargetAtTime(A.base * vol, t, 0.4); return; }
    try { const g = c.createGain(), nodos = [], base = { lluvia: 0.5, fuego: 0.7, alarma: 0.09 }[k]; g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(base * vol, t, 0.3);
      const lazo = (buf, tipo, f, q, v) => { const s = c.createBufferSource(); s.buffer = this.b[buf]; s.loop = true; const fl = c.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; fl.Q.value = q || 0.7; const gg = c.createGain(); gg.gain.value = v; s.connect(fl).connect(gg).connect(g); s.start(t, Math.random()); nodos.push(s); };
      if (k === 'lluvia') { lazo('blanco', 'bandpass', 2600, 0.5, 0.22); lazo('rosa', 'lowpass', 600, 0.7, 0.35); lazo('crepita', 'highpass', 3000, 0.7, 0.12); }      /* el siseo, el rumor grave y las gotas sueltas */
      else if (k === 'fuego') { lazo('fuego', 'lowpass', 900, 0.7, 0.8); lazo('crepita', 'bandpass', 1800, 1, 0.3); lazo('rosa', 'lowpass', 140, 0.7, 0.5); }
      else { const o = c.createOscillator(), lf = c.createOscillator(), lg = c.createGain(), fl = c.createBiquadFilter(); o.type = 'square'; o.frequency.value = 740; lf.type = 'square'; lf.frequency.value = 1.1; lg.gain.value = 140; lf.connect(lg).connect(o.frequency);      /* sirena de dos tonos */
        fl.type = 'lowpass'; fl.frequency.value = 2400; o.connect(fl).connect(g); o.start(t); lf.start(t); nodos.push(o, lf); }
      this.sale(g, 0, 0.2); this.e8a[k] = { g, nodos, base }; } catch (e) { } };
  S.e8para = function (k) { const c = this.c, A = this.e8a && this.e8a[k]; if (!c || !A) return; const t = c.currentTime; A.g.gain.cancelScheduledValues(t); A.g.gain.setTargetAtTime(0.0001, t, 0.35); for (const n of A.nodos) { try { n.stop(t + 1.6); } catch (e) { } } delete this.e8a[k]; };
  S.lluvia = function (vol) { this.e8amb('lluvia', vol); };
  S.fuego = function (vol) { this.e8amb('fuego', vol); };
  S.alarma = function (vol) { this.e8amb('alarma', vol); };
  S.rugido = function () { this.tono({ f: [70, 120, 150, 130, 90, 55], dur: 1.0, tipo: 'sawtooth', vol: 0.5, sucio: true, lp: [1200, 260], at: 0.05, rev: 0.4 }); this.ruido({ dur: 0.9, vol: 0.35, f: [380, 900, 200], q: 0.8, at: 0.06, rev: 0.3 }); };      /* grave, sucio, sube y cae en un segundo */
  S.llamada = function () { for (const r of [0, 1.6]) this.tono({ f: [425, 425], dur: 1.0, tipo: 'sine', vol: 0.1, ret: r, at: 0.02, sos: 0.9 }); };      /* dos tonos largos de llamada saliente */
  S.boli = function () { this.ruido({ dur: 0.32, vol: 0.16, f: [2600, 4200, 2200], q: 2.2, at: 0.01, sos: 0.7 }); this.granos(6, 0.3, 0.06, 2500, 5000); };      /* rasgueo de bolígrafo */
  S.cinta = function () { this.ruido({ dur: 0.42, vol: 0.28, f: [1200, 4200], q: 0.7, at: 0.008, sos: 0.5 }); this.granos(12, 0.4, 0.12, 1800, 6500); };      /* tirón de cinta adhesiva */
}


// ----- que cada línea se vea entera lo que pide leerla, en el idioma que se pinta -----
// Una línea necesita lo que tarda la máquina de escribir (55 letras por segundo), lo que se tarda en leerla entera (15 letras por segundo,
// y nunca menos de 1,1 s) y el fundido de salida. {n} cuenta como 16 letras, como en el guion. Si no le cabe antes de la siguiente,
// se mete tiempo justo después de ella y todo lo que viene detrás se corre lo mismo (sonidos, efectos, piezas, la firma, el final).
// En motor la escena sigue viva ese rato. En vídeo la imagen se queda en el cuadro de esa línea (un congelado sin tinte), así lo que se
// dice y lo que se ve no se separan. Los rótulos grandes de tiempo (Diez horas antes) piden 2,4 s y en vídeo alargan su congelado.
function e8largo(l) { const k = (String(l).match(/\{n\}/g) || []).length; let t = String(l); try { t = typeof tr === 'function' ? tr(t) : t; } catch (e) { }
  const quedan = (t.match(/\{n\}/g) || []).length, nom = typeof idiNombre === 'function' ? idiNombre() : (typeof UI_NOMBRE === 'string' ? UI_NOMBRE : '');
  return t.length - 3 * quedan + 16 * quedan - (k - quedan) * nom.length + 16 * (k - quedan); }

const e8pide = (l) => { const n = e8largo(l);return n/55+Math.max(1,n/14)+.15 };
const e8grande = (e) => e.tipo === 'rotulo' && e.texto && e.x === undefined && !/·/.test(e.texto) && !e.pequeno;      /* los rótulos de lugar con punto medio, como LUGO · GALICIA, siguen pequeños */
function e8retima(Pl){const  video = Pl.tipo === 'video', ls = (Pl.lineas || []).slice().sort((a, b) => a.t - b.t), mete = [], out = []; let corre = 0;
  let antes = 0, deuda = 0; ls.forEach((L, i) => { let ini = L.t + corre; const d = Math.max(L.d, e8pide(L.l)), tope = (i + 1 < ls.length ? ls[i + 1].t : Pl.dur) + corre;
    if (ini + d > tope + 1e-6) ini -= Math.max(0, Math.min(0.4, ini - antes, ini + d - tope));      /* primero se adelanta un poco, si hay hueco antes, hasta 0,4 s */
    if (ini + d > tope + 1e-6) { const falta = ini + d - tope, sig = i + 1 < ls.length ? ls[i + 1].t : Pl.dur, p = video ? Math.min(L.t + 0.6 * L.d, sig - 0.05, Pl.dur - 0.05) : Math.min(L.t + L.d, sig);      /* dónde se mete el tiempo, en el reloj del guion */
      corre += falta; if (!video) mete.push([Math.max(L.t + 0.05, p), falta]);
      else { deuda += falta; if (deuda >= 0.35 || i === ls.length - 1) { mete.push([Math.max(L.t + 0.05, p), deuda]); deuda = 0; } } }      /* en vídeo los retrasos pequeños se juntan en un solo congelado de 0,35 s o más, que uno de 0,1 s parece un tirón */
    out.push(Object.assign({}, L, { t: ini, d })); antes = ini + d; });
  if (deuda > 0) mete.push([Math.max(0, Pl.dur - 0.3), deuda]);
  const W = (t) => { let c = 0; for (const q of mete) if (q[0] < t - 1e-6) c += q[1]; return t + c; };
  const Q = Object.assign({}, Pl, { lineas: out, durOrig: Pl.dur });
  Q.son = (Pl.son || []).map(x => [W(x[0])].concat(x.slice(1)));
  Q.efectos = (Pl.efectos || []).map(e => Object.assign({}, e, { t: W(e.t) }));
  if (video) for (const q of mete) Q.efectos.push({ t: W(q[0]), tipo: 'congela', d: q[1], alarga: true });      /* la imagen espera a la línea */
  if (Pl.actores) Q.actores = Pl.actores.map(A => Object.assign({}, A, A.entra !== undefined ? { entra: W(A.entra) } : {}, A.sale !== undefined ? { sale: W(A.sale) } : {}));
  if (Pl.tPausa !== undefined) Q.tPausa = W(Pl.tPausa);
  Q.dur = W(Pl.dur);
  for (const e of Q.efectos.filter(e8grande)) { const d = Math.max(e.d || 2, 2.4), falta = e.t + d + 0.1 - Q.dur; e.d = d; if (falta <= 0) continue;
    if (video) { const c = Q.efectos.find(q => q.tipo === 'congela' && e.t >= q.t - 0.2 && e.t <= q.t + (q.d || 0)); if (c) c.d = (c.d || 0) + falta; else Q.efectos.push({ t: e.t, tipo: 'congela', d: falta, alarga: true }); }
    Q.dur += falta; }
  return Q; }
function e8retimaTodo(G) { return G.map(e8retima); }

// ----- abrir, avanzar y cerrar -----
function peli8Abre(t, VID) { const G0 = guion8(); if (!G0.length) return null; const v = VID && VID.prologo || null, G = e8retimaTodo(G0);
  const P = { G, G0, mapa: e8mapa(G0), v, t0: t, i: -1, tp: 0, tpAnt: 0, faltan: {}, firmado: false, espera: null, trans: null, fin: null, vel: 1, cong: null, congHechos: {}, vOk: false, vQuieto: 0, vUlt: -1, previo: false, mus: 'nada' };
  e8entra(P, 0, t); return P; }
function e8entra(P, i, t, tp, sinTrans) { const ant = P.i, Pl = P.G[i], A = P.G[ant];
  if (ant >= 0 && !sinTrans) { const corte = A && A.tipo === 'video' && Pl.tipo === 'video' && P.mapa[ant] && P.mapa[i] && Math.abs(P.mapa[i].ini - P.mapa[ant].fin) < 0.06, vv = A && A.tipo === 'video' && Pl.tipo === 'video';
    P.trans = corte && !Pl.trans ? null : { de: ant, tpDe: P.tp, t0: t, tipo: Pl.trans || 'funde', dur: Pl.trans === 'negro' ? 0.8 : Pl.trans === 'corte' || (vv && !Pl.trans) ? 0 : 0.4 }; }      /* entre dos tramos sueltos del mismo vídeo no hay con qué fundir: corte */
  else P.trans = null;
  P.i = i; P.tp = tp || 0; P.tpAnt = P.tp - 1e-6; P.cong = null; P.congHechos = {}; P.vOk = false; P.vQuieto = 0; P.vUlt = -1; P.previo = false; P.fallo = false;
  if (Pl.tipo === 'video' && P.v) { const s = P.mapa[i], obj = s.ini + e8vdeTp(Pl, P.tp); if (Math.abs(P.v.currentTime - obj) > 0.12) { try { P.v.currentTime = obj; } catch (e) { } } }
  else if (P.v && !P.v.paused) { try { P.v.pause(); } catch (e) { } }      /* el vídeo se queda en su último cuadro, que es el que funde */
  e8ambientes(Pl, A);
  for (const L of Pl.lineas || []) if (!/^(souto|varela|estudiante|narrador|rotulo)$/.test(L.q)) P.faltan['quien:' + L.q] = 1;
  if (Pl.tipo === 'motor' && Pl.fondo && Pl.fondo !== 'negro' && !e8img(Pl.fondo)) P.faltan['fondo:' + Pl.fondo] = 1;
   for (const Ac of Pl.actores || []) if (!e8pieza(Ac.quien, Ac.pose)) P.faltan['pieza:' + Ac.quien + ' (' + (Ac.pose || '') + ')'] = 1; }
// Los ambientes siguen de un plano a otro dentro de la misma escena. Al cambiar de escena se apagan los que el plano nuevo no pide.
function e8ambientes(Pl, A) { if (typeof SON === 'undefined' || !SON.e8a) return; const pide = {}; for (const s of Pl.son || []) if (E8_AMB[s[1]]) pide[s[1]] = 1;
  if (A && A.escena === Pl.escena) return; for (const k in SON.e8a) if (!pide[k]) SON.e8para(k); }
/* lo congelado antes de un segundo del plano: el vídeo está quieto en esos tramos */
function e8congAntes(Pl, tp) { let s = 0; for (const e of Pl.efectos || []) if (e.tipo === 'congela') s += clamp(tp - e.t, 0, e.d || 0); return s; }
const e8vdeTp = (Pl, tp) => tp - e8congAntes(Pl, tp);
function e8tpDeV(Pl, vt) { let tp = vt; for (const e of (Pl.efectos || []).filter(q => q.tipo === 'congela').sort((a, b) => a.t - b.t)) if (tp >= e.t) tp += e.d || 0; return tp; }
const e8rep = (v) => { if (!v) return; try { const p = v.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } };
// Un paso de la película. Devuelve 'fin' al acabar y 'firma' cuando hay que pedir el nombre en el carnet.
const VEL8=1.35;function  peli8Paso(ui, dt, GU) { const P = ui.peli8; if (!P) return null; if (P.alto) return null; const v = P.v; if(v&&Math.abs(v.playbackRate-VEL8)>.01){try{v.playbackRate=VEL8}catch(e){}}P.vel=VEL8;
  if (P.fin !== null) return ui.t - P.fin > 0.15 ? 'fin' : null;
  if (P.espera) { if (P.espera.modo === 'firmado' && ui.t - P.espera.t0 > 3.6 / Math.min(P.vel, 4)) { P.espera = null; P.firmado = true; } else if (P.espera.modo === 'firmado' && !P.espera.boli && ui.t - P.espera.t0 > 0.5) { P.espera.boli = true; try { if (typeof SON !== 'undefined' && SON.boli) SON.boli(); } catch (e) { } return null; } else return null; }
  const Pl = P.G[P.i]; let tp = P.tp;
  if (Pl.tipo === 'video' && v && !P.fallo) { const s = P.mapa[P.i];
    if (P.cong) { tp += dt * P.vel; if (tp >= P.cong.t + (P.cong.d || 0)) { P.congHechos[P.cong.t] = 1; P.cong = null; e8rep(v); } }
    else if (!P.vOk) { if (!v.seeking && v.readyState >= 2) { e8rep(v); P.vOk = true; } P.vQuieto += dt; if (P.vQuieto > 3) P.fallo = true; }      /* el vídeo tarda en estar listo: el plano espera y no corre el reloj */
    else { if (v.paused && !v.ended) e8rep(v); const vt = v.currentTime - s.ini; if (Math.abs(vt - P.vUlt) < 1e-4) { P.vQuieto += dt; if (P.vQuieto > 2.5) P.fallo = true; } else P.vQuieto = 0; P.vUlt = vt;
      tp = Math.max(tp, e8tpDeV(Pl, clamp(vt, 0, s.fin - s.ini + 0.5)));
      const c = (Pl.efectos || []).find(e => e.tipo === 'congela' && !P.congHechos[e.t] && tp >= e.t); if (c) { P.cong = c; tp = c.t; try { v.pause(); } catch (e) { } }
      if (v.currentTime >= s.fin - 0.02 || v.ended) { const c2 = (Pl.efectos || []).find(e => e.tipo === 'congela' && !P.congHechos[e.t]); if (c2) { P.cong = c2; tp = Math.max(tp, c2.t); try { v.pause(); } catch (e) { } } else tp = Math.max(tp, Pl.dur); } } }      /* al final del tramo, si queda un congelado, se hace sobre el último cuadro */
  else tp += dt * P.vel;      /* motor, o vídeo que no arranca: el reloj del juego */
  if (Pl.pausa === 'firma' && !P.firmado) { const tf = e8tPausa(Pl); if (tp >= tf) { tp = tf; P.tp = tp; e8dispara(P, Pl); P.tpAnt = tp;
      if (GU && GU.nombre) { ui.carnetNombre = GU.nombre; P.espera = { modo: 'firmado', t0: ui.t }; return null; }
      P.espera = { modo: 'firma', t0: ui.t }; return 'firma'; } }
  P.tp = tp; e8dispara(P, Pl); P.tpAnt = tp;
  if (P.trans && ui.t - P.trans.t0 > P.trans.dur / Math.min(P.vel, 4)) { P.trans = null; }
  if (!P.trans && !P.previo && Pl.tipo==="motor"&& v) { const j = P.G.findIndex((q, k) => k > P.i && q.tipo === 'video'); if (j > 0) { P.previo = true; const s = P.mapa[j]; try { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - s.ini) > 0.12) v.currentTime = s.ini; } catch (e) { } } }      /* mientras habla el motor, el vídeo ya espera en su sitio */
  if (tp >= Pl.dur) { if (P.i + 1 < P.G.length) { const sobra = Pl.tipo === 'video' && P.G[P.i + 1].tipo === 'video' && !P.fallo ? Math.max(0, tp - Pl.dur) : 0; e8entra(P, P.i + 1, ui.t, sobra); } else { P.fin = ui.t; P.tp = Pl.dur; try { v && v.pause(); } catch (e) { } } }
  return null; }
// Sonidos y música que caen entre el paso anterior y este. Una línea de sonido es [t, nombre, argumentos]. musModo cambia la música de la película.
// Las líneas por radio llevan su chasquido al empezar, si el guion no lo pone ya.
function e8dispara(P, Pl) { const S = typeof SON === 'undefined' ? null : SON, cae = (ts) => P.tpAnt < ts && P.tp >= ts;
  for (const s of Pl.son || []) { const [ts, k, ar] = s; if (!cae(ts)) continue;
    if (k === 'musModo' || k === 'musica' || k === 'silencio') { P.mus = k === 'silencio' ? 'nada' : (Array.isArray(ar) ? ar[0] : ar) || 'calma'; continue; }
    if (k === 'boli' && !P.firmado && P.G.some((q, j) => j >= P.i && q.pausa === 'firma' && q.escena === Pl.escena)) continue;      /* el boli suena al firmar el carnet, no antes de que se pida la firma */
    if (!S || typeof S[k] !== 'function') { P.faltan['son:' + k] = 1; continue; }
    try { if (Array.isArray(ar)) S[k](...ar); else if (ar !== undefined) S[k](ar); else S[k](0, 0); } catch (e) { } }
  for (const L of Pl.lineas || []) if (L.radio && cae(L.t) && S && S.radio && !(Pl.son || []).some(s => s[1] === 'radio' && Math.abs(s[0] - L.t) < 0.4)) { try { S.radio(); } catch (e) { } } }
// Firmado en el carnet: la película sigue desde donde se paró.
function peli8Firmado(ui) { const P = ui.peli8; if (!P) return; P.espera = null; P.firmado = true; try { if (typeof SON !== 'undefined' && SON.boli) SON.boli(); } catch (e) { } }
function peli8Toque(ui) { const P = ui.peli8; if (P && P.v && P.G[P.i] && P.G[P.i].tipo === 'video' && !P.cong && P.fin === null) e8rep(P.v); }
function peli8Cierra(ui) { const P = ui.peli8; if (P && P.v) { try { P.v.pause(); } catch (e) { } } if (typeof SON !== 'undefined' && SON.e8a) for (const k in SON.e8a) SON.e8para(k); ui.peli8 = null; }
// Para las pruebas. Salta al plano i en su segundo tp, sin disparar lo que queda atrás. Con quieto la película se queda parada ahí, para medir.
function peli8Ir(i, tp, quieto) { const ui = window.__coq && __coq.ui, P = ui && ui.peli8; if (!P) return false; i = clamp(i, 0, P.G.length - 1); P.fin = null; P.espera = null; P.alto = !!quieto; e8entra(P, i, ui.t, tp || 0, true); if (quieto && P.v) { try { P.v.pause(); } catch (e) { } } return true; }
document.addEventListener('visibilitychange', () => { try { const ui = window.__coq && __coq.ui; if (document.hidden && ui && ui.peli8 && ui.peli8.v) ui.peli8.v.pause(); } catch (e) { } });

// ===================== pintar =====================
// El encuadre de un plano de motor en el segundo tp. Zoom 1 enseña el ancho entero del fondo. Devuelve centro y escala sobre el fondo.
function e8camara(Pl, tp, iw, ih) { const C = Pl.cam || {}, de = C.de || [0.5, 0.5, 1], a = C.a || de, u0 = clamp(tp / Math.max(0.01, Pl.dur), 0, 1), u = C.curva === 'lineal' ? u0 : e8suave(u0);
  const x = de[0] + (a[0] - de[0]) * u, y = de[1] + (a[1] - de[1]) * u, z = Math.max(1, (de[2] || 1) + ((a[2] || 1) - (de[2] || 1)) * u) * e8zoomEf(Pl, tp);
  const s = Math.max(VW / iw, VH / ih) * z, hx = VW / 2 / s, hy = VH / 2 / s;
  return { s, cx: clamp(x * iw, hx, iw - hx), cy: clamp(y * ih, hy, ih - hy) }; }
function e8zoomEf(Pl, tp) { let z = 1; for (const e of Pl.efectos || []) if (e.tipo === 'zoom' && tp >= e.t) z *= 1 + ((e.k || 1.25) - 1) * e8suave(clamp((tp - e.t) / Math.max(0.05, e.d || 1), 0, 1)); return z; }
const e8aPant = (cam, iw, ih, x, y) => [(x * iw - cam.cx) * cam.s + VW / 2, (y * ih - cam.cy) * cam.s + VH / 2];
// El cartón de un retrato: la figura con un borde crema y un filo oscuro, como recortada con tijera. Es lo que sale si falta la pieza de Blender.
const E8_CARTON = {};
function e8carton(ix) { if (E8_CARTON[ix]) return E8_CARTON[ix]; if (!RETRATOS_IMG) return null; const m = 6, c = document.createElement('canvas'); c.width = 128 + 2 * m; c.height = 128 + m; const q = c.getContext('2d');
  const sil = (col) => { const s = document.createElement('canvas'); s.width = 128; s.height = 128; const g = s.getContext('2d'); g.drawImage(RETRATOS_IMG, ix * 128, 0, 128, 128, 0, 0, 128, 128); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 128, 128); return s; };
  const filo = sil('#1a1206'), crema = sil('#efe3c4');
  for (let a = 0; a < 16; a++) { const dx = Math.cos(a / 16 * 6.2832) * 5, dy = Math.sin(a / 16 * 6.2832) * 5; q.drawImage(filo, m + dx, dy + 1); }
  for (let a = 0; a < 16; a++) { const dx = Math.cos(a / 16 * 6.2832) * 3.6, dy = Math.sin(a / 16 * 6.2832) * 3.6; q.drawImage(crema, m + dx, dy); }
  q.drawImage(RETRATOS_IMG, ix * 128, 0, 128, 128, m, 0, 128, 128); return (E8_CARTON[ix] = c); }
// Quién habla ahora y desde cuándo.
function e8hablando(Pl, tp) { const ls = (Pl.lineas || []).filter(L => tp >= L.t && tp < L.t + L.d); return ls.length ? ls[ls.length - 1] : null; }
// Dónde está un actor en el segundo tp, en fracción del fondo. hacia lo lleva en línea recta durante el plano. desde lo hace entrar deslizando.
function e8donde(A, Pl, tp) { const u = clamp(tp / Math.max(0.01, Pl.dur), 0, 1), H = A.hacia; let x = A.x, y = A.y, e = A.escala || 1;
  if (H) { x += (H[0] - x) * u; y += (H[1] - y) * u; e += ((H[2] === undefined ? e : H[2]) - e) * u; }
  if (A.desde) { const w = 1 - e8suave(clamp((tp - (A.entra || 0)) / 0.45, 0, 1)), d = { derecha: [0.6, 0], izquierda: [-0.6, 0], abajo: [0, 0.6], arriba: [0, -0.6] }[A.desde] || [0, 0]; x += d[0] * w; y += d[1] * w; }
  return [x, y, e]; }
// Un actor. Con su pieza de Blender si la hay. Si no, las personas son cartones de su retrato, los entes sus sprites del atlas y los objetos un dibujo sencillo.
// Todo respira un poco, lo que tiembla tiembla y lo que parpadea parpadea. entra y sale cortan de golpe, salvo que entre deslizando (desde).
function e8actor(A, Pl, tp, cam, iw, ih, k, quieto, Lh) { const ctx = UI_CTX, ent = A.entra || 0, sal = A.sale === undefined ? 1e9 : A.sale; if (tp < ent || tp >= sal) return;
  const pose = A.pose || '', [fx, fy, esc] = e8donde(A, Pl, tp), [sx0, sy0] = e8aPant(cam, iw, ih, fx, fy), ta = quieto ? 0 : UI_T + k * 1.7, gente = !!E8_GENTE[A.quien];
  if (/parpadea/.test(pose) && Math.floor(ta * (/r[aá]pido/.test(pose) ? 6 : 2)) % 2) return;
  const tiembla = /tiembla/.test(pose) && !quieto ? [Math.round(Math.sin(ta * 53) * 1.2), Math.round(Math.cos(ta * 41))] : [0, 0], habla = gente && Lh && Lh.q === A.quien && Math.floor((tp - Lh.t) * 55) < conNombre(Lh.l).length;
  const sx = sx0 + tiembla[0], sy = sy0 + tiembla[1] - (habla ? Math.round(Math.abs(Math.sin(tp * 9)) * 1.5) : 0);
  ctx.save(); const pz = e8pieza(A.quien, pose);
  if (pz && pz.length) { const img = pz[Math.floor((quieto ? 0 : tp) * 4) % pz.length], w = (img.naturalWidth || img.width) * esc * cam.s, h = (img.naturalHeight || img.height) * esc * cam.s;
    const x0 = Math.round(sx - w / 2), x1 = Math.round(sx + w / 2), y1 = Math.round(sy), y0 = Math.round(sy - h);      /* a píxel entero y sin girar ni estirar, que sin suavizar se comía las filas de abajo */
    ctx.imageSmoothingEnabled = false; ctx.drawImage(img, x0, y0, x1 - x0, y1 - y0); E8_RECTS.push([x0, y0, x1, y1]);
    const lp = e8letLista().pieza[pz.nombre]; if (lp) e8letPinta(lp, 1, img.naturalWidth || img.width, img.naturalHeight || img.height, (x, y) => [x0 + x * (x1 - x0), y0 + y * (y1 - y0)], esc * cam.s);      /* los letreros de la pieza van con ella */
    ctx.restore(); return; }
  const P = PERSONAJES[A.quien];
  if (P && P.ix >= 0) { const h = Math.round(esc * ih * 0.45 * cam.s); E8_RECTS.push([sx - h * 0.55, sy - h, sx + h * 0.55, sy]); const img = e8carton(P.ix + (habla && Math.floor(tp * 7) % 2 === 0 && A.quien !== 'estudiante' ? 1 : 0));
    const resp = 1 + 0.014 * Math.sin(ta * 2.3), bal = 0.022 * Math.sin(ta * 1.25), espalda = /espaldas/.test(pose);
    ctx.translate(Math.round(sx), Math.round(sy)); ctx.rotate(bal); ctx.scale((A.izq ? -1 : 1) * (habla ? 1.02 : 1), resp * (habla ? 1.02 : 1));
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, 0, h * 0.42, h * 0.05, 0, 0, 6.2832); ctx.fill();
    if (img) { ctx.imageSmoothingEnabled = true; const w = h * img.width / 128, hh = h * img.height / 128; if (espalda) ctx.filter = 'brightness(0.15)'; ctx.drawImage(img, -w / 2, -hh, w, hh); ctx.filter = 'none'; }
    ctx.restore(); return; }
  const mk = E8_MON[A.quien] || A.quien, fr = e8cuadros(mk, pose);
  if (fr.length) { const f0 = M.frames[fr[0]], alto = esc * ih * 0.16 * cam.s, e = Math.max(1, Math.round(alto / f0.h)), n = fr[Math.floor((quieto ? 0 : UI_T) * 8 + k) % fr.length], flota = /^(anti)?(pion|kaon|neutrino)$/.test(mk);
    for (let j = 0; j < 14; j++) { const fa = j * 2.399 + k, r = (0.4 + 0.5 * ((j * 37) % 11) / 11) * f0.w * e, ph = ((quieto ? 0 : UI_T) * (0.4 + (j % 5) * 0.13) + j * 0.31) % 1, pxs = Math.max(1, Math.round(e / 2));      /* el polvo de partículas que se desprende del ente */
      ctx.fillStyle = 'rgba(' + (j % 3 ? '255,210,120' : '140,210,255') + ',' + (0.55 * (1 - ph)).toFixed(2) + ')'; ctx.fillRect(Math.round(sx + Math.cos(fa) * r), Math.round(sy - f0.h * e * 0.5 + Math.sin(fa) * r * 0.7 - ph * f0.h * e * 0.6), pxs, pxs); }
    ksprite(n, sx, sy, e, { flota, esp: !!A.izq }); ctx.restore(); return; }
  e8objeto(A.quien, sx, sy, Math.max(0.5, esc * cam.s), ta); ctx.restore(); }
// Los objetos sin pieza todavía, dibujados a mano para que el plano se entienda igual.
function e8objeto(q, x, y, s, t) { const ctx = UI_CTX, luz = (col, r) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', '0.95')); g.addColorStop(0.25, col.replace('A', '0.55')); g.addColorStop(1, col.replace('A', '0')); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
  if (q === 'luz_roja') luz('rgba(255,40,30,A)', 22 * s); else if (q === 'luz_verde') luz('rgba(60,255,120,A)', 22 * s); else if (q === 'led_interfono') luz('rgba(255,180,40,A)', 8 * s);
  else if (q === 'aviso_rojo') { const w = 60 * s, h = 40 * s; ctx.fillStyle = '#c8101e'; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillStyle = '#ffd23a'; ctx.beginPath(); ctx.moveTo(x, y - h * 0.85); ctx.lineTo(x + h * 0.4, y - h * 0.2); ctx.lineTo(x - h * 0.4, y - h * 0.2); ctx.closePath(); ctx.fill(); }
  else if (q === 'taza') { ctx.fillStyle = '#b8241c'; ctx.fillRect(x - 6 * s, y - 12 * s, 12 * s, 12 * s); ctx.strokeStyle = '#b8241c'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.arc(x + 7 * s, y - 6 * s, 3 * s, -1.4, 1.4); ctx.stroke(); }
  else if (q === 'carnet_mano' || q === 'hoja_seguro') { const w = (q === 'hoja_seguro' ? 70 : 44) * s, h = (q === 'hoja_seguro' ? 90 : 28) * s; ctx.fillStyle = '#f2f2ee'; ctx.fillRect(x - w / 2, y - h, w, h); ctx.fillStyle = 'rgba(30,40,70,0.35)'; for (let i = 1; i < 6; i++) ctx.fillRect(x - w * 0.4, y - h + i * h / 7, w * 0.8, Math.max(1, s)); if (q === 'carnet_mano') { ctx.fillStyle = '#e8c21c'; ctx.fillRect(x + w / 2 - 4 * s, y - h * 0.8, 18 * s, h * 0.9); } }
  else if (q === 'mano_estudiante') { ctx.fillStyle = '#f0c8a0'; ctx.beginPath(); ctx.ellipse(x, y - 14 * s, 14 * s, 11 * s, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#e8eef4'; ctx.fillRect(x - 12 * s, y - 4 * s, 24 * s, 12 * s); } }
const E8_FRC = {};
function e8cuadros(mk, pose) { const k = mk + '|' + (pose || ''); if (E8_FRC[k]) return E8_FRC[k]; if (typeof M === 'undefined' || !M || !M.frames) return []; const pre = mk + (pose === 'ataca' ? '_a' : '_m');
  let l = Object.keys(M.frames).filter(q => q.startsWith(pre) && /^\d+$/.test(q.slice(pre.length))).sort((a, b) => +a.slice(pre.length) - +b.slice(pre.length));
  if (pose === 'quieto' || !l.length) l = M.frames[mk + '_q'] ? [mk + '_q'] : l.slice(0, 1); return (E8_FRC[k] = l); }
// Dónde ha quedado cada pieza en el último plano pintado, para que los subtítulos no tapen a quien es pequeño.
let E8_RECTS = [];
// Un plano entero en su segundo tp: fondo o vídeo con su encuadre y sus piezas. quieto lo deja parado, para la transición.
function e8plano(P, i, tp, quieto) { const ctx = UI_CTX, Pl = P.G[i]; if (!Pl) return;
  if (Pl.tipo === 'video') { const v = P.v; if (!v || v.readyState < 2 || !v.videoWidth) return;
    const z = e8zoomEf(Pl, tp), k = Math.max(VW / v.videoWidth, VH / v.videoHeight) * z, w = v.videoWidth * k, h = v.videoHeight * k; ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(v, Math.round((VW - w) / 2), Math.round((VH - h) / 2), Math.round(w), Math.round(h)); ctx.restore();
    const m = P.mapa[i], vt = m ? v.currentTime - m.ini : 0; e8letreros(Pl, tp, { tipo: 'video', fr: (Pl.video && Pl.video.de || 1) + Math.floor(Math.max(0, vt) * 12 + 1e-6), w: v.videoWidth, h: v.videoHeight, k, ox: (VW - w) / 2, oy: (VH - h) / 2 });  return; }
  if (Pl.fondo === 'negro') return;
  const img = e8img(Pl.fondo), iw = img ? img.naturalWidth || img.width : 480, ih = img ? img.naturalHeight || img.height : 270, cam = e8camara(Pl, tp, iw, ih), Lh = e8hablando(Pl, tp);
  if (img) { ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(img, Math.round(VW / 2 - cam.cx * cam.s), Math.round(VH / 2 - cam.cy * cam.s), Math.round(iw * cam.s), Math.round(ih * cam.s)); ctx.restore(); }      /* sin suavizar, como el vídeo */
  else { const g = ctx.createRadialGradient(VW / 2, VH * 0.55, 20, VW / 2, VH / 2, VW * 0.7); g.addColorStop(0, '#1a2550'); g.addColorStop(1, '#03050f'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }      /* sin fondo todavía: penumbra, nunca un hueco */
  e8letreros(Pl, tp, { tipo: 'motor', cam, w: iw, h: ih });
  (Pl.actores || []).map((A, k) => [A, k]).sort((a, b) => (a[0].y || 0) - (b[0].y || 0)).forEach(([A, k]) => e8actor(A, Pl, tp, cam, iw, ih, k, quieto, Lh));
  const R = E8_RECUADROS[Pl.fondo]; if (R && Lh && R[Lh.q]) { const r = R[Lh.q], a = e8aPant(cam, iw, ih, r[0], r[1]), b = e8aPant(cam, iw, ih, r[2], r[3]); ctx.strokeStyle = '#52e08a'; ctx.lineWidth = 2; ctx.strokeRect(Math.round(a[0]) + 1, Math.round(a[1]) + 1, Math.round(b[0] - a[0]) - 2, Math.round(b[1] - a[1]) - 2); }      /* el borde verde de quien habla en la videollamada */
  e8ventanita(Pl, cam, img, iw, ih, Lh);
  for (const e of Pl.efectos || []) if (e.tipo === 'rotulo' && e.x !== undefined && tp >= e.t && tp < e.t + (e.d || 2)) { const q = e8aPant(cam, iw, ih, e.x, e.y), al = clamp((tp - e.t) / 0.2, 0, 1) * clamp((e.t + (e.d || 2) - tp) / 0.2, 0, 1);      /* el rótulo que va sobre una pantalla del fondo */
    ctx.save(); ctx.globalAlpha *= al; ktxF(e.texto, Math.round(q[0]), Math.round(q[1] - 9), Math.round(clamp(18 * cam.s / 1.6, 15, 26)), '#ffd23a', 'center', 'Goldman'); ctx.restore(); }
  const g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.4, VW / 2, VH / 2, VW * 0.68); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.4)'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }      /* viñeta, que el motor y el vídeo se parezcan */
// La cara de quien juega en la videollamada. Su recuadro va abajo a la derecha del fondo y con la franja de cine casi nunca se ve entero.
// Si no se ve entero, se copia en una ventanita a la derecha, bajo SALTAR y lejos de los subtítulos, con el borde verde cuando habla.
function e8ventanita(Pl, cam, img, iw, ih, Lh) { const r = E8_RECUADROS[Pl.fondo] && E8_RECUADROS[Pl.fondo].estudiante; if (!r || !img) return; const ctx = UI_CTX, fr = Math.round(VH * E8_FR);
  const a = e8aPant(cam, iw, ih, r[0], r[1]), b = e8aPant(cam, iw, ih, r[2], r[3]); if (a[0] >= 0 && b[0] <= VW && a[1] >= fr && b[1] <= VH - fr) return;
  const sw = (r[2] - r[0]) * iw, sh = (r[3] - r[1]) * ih, w = Math.round(Math.min(180, VW * 0.24)), h = Math.round(w * sh / sw), x = VW - w - 14, y = Math.max(fr + 10, 8 + ktoque() + 12), habla = Lh && Lh.q === 'estudiante';
  ctx.save(); ctx.fillStyle = '#05070c'; ctx.fillRect(x - 3, y - 3, w + 6, h + 6); ctx.imageSmoothingEnabled = false; ctx.drawImage(img, r[0] * iw, r[1] * ih, sw, sh, x, y, w, h);
  ctx.strokeStyle = habla ? '#52e08a' : 'rgba(170,180,200,0.7)'; ctx.lineWidth = habla ? 2 : 1; ctx.strokeRect(x - 1, y - 1, w + 2, h + 2); ctx.restore(); }
// ----- los letreros de dentro de la imagen -----
// La fotografía saca sin palabras las superficies con texto de los vídeos y los fondos y deja cada letrero en juego/assets/escena/rotulos.json
//, que construye.py mete como ROTULOS8. Tres partes. video, por plano de Blender, con
// cuadros [fotograma, x, y, w, h, giro] en fracción del cuadro del vídeo. fondos, por fondo, con x, y, w, h y giro en fracción del fondo.
// piezas, por pieza, en fracción de su imagen. x, y es el centro, w el ancho de la línea, h el alto de la letra, giro en grados a favor
// del reloj y alinea cómo estaba alineado. El motor los pinta por la puerta tr(), así salen en cada idioma, y si la traducción es más
// larga se aprieta hasta caber. Van en una capa aparte porque son parte del cuadro y no texto de interfaz. Nunca bajan de 13 px.
const E8_LETRA = { pantalla: 'Jersey', plantilla: 'Goldman', rotulador: 'ChakraB', impreso: 'Chakra', mano: 'ChakraB' };
const E8_LETRA_DE = { 'NI SE TE OCURRA': 'rotulador', 'CONTRATO DE FORMACIÓN': 'impreso', 'SEGURO DE VIDA': 'impreso', PROTOTIPOS: 'plantilla', 'VOLCADO DEL HAZ': 'plantilla', 'NUNCA VISTO': 'plantilla' };      /* lo impreso, lo escrito a mano y lo pintado con plantilla. El resto son pantallas */
// Las palabras que la fotografía quitó del arte. Están aquí como texto para que entren en el catálogo de idiomas.
const E8_LETREROS = ['LUMI', 'RÉCORD', 'DETECTOR', 'ENTE 001', 'RECONSTRUCCIÓN', 'PROTONES', 'ELECTRONES', 'PIONES', 'NUNCA VISTO', 'PROTOTIPOS', 'NI SE TE OCURRA', 'SOLDADURA 12', 'VOLCADO DEL HAZ', 'CONTRATO DE FORMACIÓN', 'SEGURO DE VIDA', 'VIDEOLLAMADA'];
let E8_LET = null, E8_LIENZO = null;
function e8letLista() { if (E8_LET) return E8_LET; E8_LET = { sitio: {}, pieza: {} }; const R = typeof ROTULOS8 !== 'undefined' && ROTULOS8 ? ROTULOS8 : null; if (!R) return E8_LET;
  const mete = (dst, k, o) => { if (!o || !(o.texto || o.text)) return; (dst[k] = dst[k] || []).push(Object.assign({}, o, { texto: o.texto || o.text })); };
  for (const parte of ['video', 'fondos']) for (const k in R[parte] || {}) for (const o of R[parte][k] || []) mete(E8_LET.sitio, k, o);
  for (const k in R.piezas || {}) for (const o of R.piezas[k] || []) mete(E8_LET.pieza, k, o);
  return E8_LET; }
// Dónde cae un letrero en el fotograma f. Devuelve x, y, w, h y giro en fracción de la imagen, o null si en ese cuadro no se ve.
function e8letDonde(L, f) { const cs = L.cuadros || L.frames; if (!cs || !cs.length) return L.x === undefined ? null : { x: L.x, y: L.y, w: L.w || 0, h: L.h || 0.05, giro: L.giro || 0 };
  const q = cs.map(c => Array.isArray(c) ? { f: c[0], x: c[1], y: c[2], w: c[3], h: c[4], giro: c[5] } : c);
  let A = null, B = null; for (const c of q) { if (c.f <= f && (!A || c.f > A.f)) A = c; if (c.f >= f && (!B || c.f < B.f)) B = c; } if (!A || !B || B.f - A.f > 2) return A && A.f === f ? A : null;      /* entre dos cuadros seguidos se mezcla. Si falta el cuadro, no se ve */
  const u = B.f > A.f ? (f - A.f) / (B.f - A.f) : 0, m = (k) => (A[k] || 0) + ((B[k] || 0) - (A[k] || 0)) * u; return { x: m('x'), y: m('y'), w: m('w'), h: m('h'), giro: m('giro') }; }
// Pinta una lista de letreros. aPant pasa de fracción de la imagen a la pantalla y esc es cuántos px de pantalla mide un px de la imagen.
function e8letPinta(lista, f, W, H, aPant, esc) { if (!lista || !lista.length) return; const ctx = UI_CTX, c = ctx.canvas;
  if (!E8_LIENZO) E8_LIENZO = document.createElement('canvas'); if (E8_LIENZO.width !== c.width || E8_LIENZO.height !== c.height) { E8_LIENZO.width = c.width; E8_LIENZO.height = c.height; }
  const q = E8_LIENZO.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(ctx.getTransform()); q.textBaseline = 'middle'; q.globalAlpha = 1; let hay = false;
  const viejo = UI_CTX; UI_CTX = q;
  try { for (const L of lista) { const D = e8letDonde(L, f); if (!D) continue; const p = aPant(D.x, D.y), px = Math.max(1, D.h * H * esc / 0.72), fu = E8_LETRA[L.letra || E8_LETRA_DE[L.texto] || 'pantalla'], aw = D.w * W * esc;
      const al = L.alinea === 'izquierda' ? 'left' : L.alinea === 'derecha' ? 'right' : 'center', ox = al === 'left' ? -aw / 2 : al === 'right' ? aw / 2 : 0;
      q.save(); q.translate(p[0], p[1]); q.rotate((D.giro || 0) * Math.PI / 180); const tw = kancho(L.texto, px, fu); if (aw > 0 && tw > aw * 1.4) q.scale(aw * 1.4 / tw, 1);      /* si no cabe, se aprieta. Algo de holgura, que la letra no baja de 13 px */
      ktx(L.texto, ox, 0, px, L.color || '#1b2136', al, fu); q.restore(); hay = true; } }
  finally { UI_CTX = viejo; }
  if (hay) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(E8_LIENZO, 0, 0); ctx.restore(); } }
function e8letreros(Pl, tp, F) { const T = e8letLista(), lista = (F.tipo === 'video' ? T.sitio[Pl.video && Pl.video.plano] : T.sitio[Pl.fondo]) || []; if (!lista.length) return;
  if (F.tipo === 'video') e8letPinta(lista, F.fr, F.w, F.h, (x, y) => [F.ox + x * F.w * F.k, F.oy + y * F.h * F.k], F.k);
  else e8letPinta(lista, 1, F.w, F.h, (x, y) => e8aPant(F.cam, F.w, F.h, x, y), F.cam.s); }
// Lo que tiembla, destella, llueve o se apaga en el segundo tp del plano.
function e8temblor(Pl, tp) { let a = 0; for (const e of Pl.efectos || []) if (e.tipo === 'temblor' && tp >= e.t && tp < e.t + (e.d || 0.6)) a = Math.max(a, (e.k || 7) * (1 - (tp - e.t) / (e.d || 0.6))); return a; }
function e8lluvia(tp, a) { const ctx = UI_CTX; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(190,210,240,0.42)';
  for (let j = 0; j < 150; j++) { const h1 = (j * 7919 % 1000) / 1000, h2 = (j * 104729 % 997) / 997, v = 420 + 220 * h2, L = 7 + Math.round(8 * h1), x0 = (h1 * (VW + 120) + tp * v * 0.22) % (VW + 120) - 60, y0 = (h2 * (VH + 40) + tp * v) % (VH + 40) - 20, gr = j % 4 ? 1 : 2;      /* rayas finas inclinadas */
    for (let q = 0; q < L; q += 2) ctx.fillRect(Math.round(x0 + q * 0.22), Math.round(y0 + q), gr, 2); }
  ctx.restore(); }
function e8velos(Pl, tp) { const ctx = UI_CTX, orden = (Pl.efectos || []).slice().sort((a, b) => (a.tipo === 'negro') - (b.tipo === 'negro'));      /* el negro va el último, que encima de un negro no llueve */
  for (const e of orden) { const d = e.d || 0.5, u = (tp - e.t) / d; if (u < 0 || u > 1) continue;
    if (e.tipo === 'destello') { ctx.fillStyle = 'rgba(255,250,235,' + (0.9 * Math.pow(1 - u, 2)).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH); }
    else if (e.tipo === 'negro') { const r = Math.min(0.5, d / 2), fuera = clamp((e.t + d - tp) / r, 0, 1), a = e.t <= 0.01 ? fuera : Math.min(clamp((tp - e.t) / r, 0, 1), fuera); ctx.fillStyle = 'rgba(0,0,0,' + a.toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH); }      /* el negro del principio del plano sale de negro */
    else if (e.tipo === 'rojo') { const a = 0.2 + 0.2 * Math.max(0, Math.sin((tp - e.t) * 7)), g = ctx.createRadialGradient(VW / 2, VH / 2, VH * 0.2, VW / 2, VH / 2, VW * 0.7); g.addColorStop(0, 'rgba(255,40,30,0)'); g.addColorStop(1, 'rgba(255,40,30,' + a.toFixed(2) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH); }
    else if (e.tipo === 'lluvia') e8lluvia(tp, clamp(Math.min((tp - e.t) / 0.3, (e.t + d - tp) / 0.3, 1), 0, 1));
    else if (e.tipo === 'congela' && !e.alarga) { ctx.fillStyle = 'rgba(20,30,60,0.28)'; ctx.fillRect(0, 0, VW, VH); } } }
// El título de siempre: el logo y debajo la frase.
function e8titulo(s, a) { const ctx = UI_CTX, lw = Math.min(420, VW * 0.6), lh = lw * 622 / 1418; ctx.save(); ctx.globalAlpha *= a; kimagen(LOGO_IMG, VW / 2 - lw / 2, VH / 2 - lh / 2 - 10, lw, lh); ktx(s, VW / 2, VH / 2 + lh / 2 + 4, 14, K.hielo, 'center', 'ChakraB'); ctx.restore(); }
// Un rótulo grande en el centro, para las líneas de q rotulo. Si no cabe, baja de tamaño.
function e8rotulo(s, a, tam0, col) { if (a <= 0) return; const ctx = UI_CTX; let tam = tam0 || 26; s = String(s).toUpperCase();      /* en español y en mayúsculas: la puerta lo traduce y lo deja en mayúsculas */ while (tam > 14 && pancho(s, Math.round(tamMin(tam) * 1.3)) > VW - 60) tam--; ctx.save(); ctx.globalAlpha *= a; krot(s, VW / 2, Math.round(VH / 2 - tam / 2 - 6 + (1 - a) * 8), tam, { al: 'center', col: col || 'rojo' }); ctx.restore(); }
// El de cinco sigma sobre negro es el título.
function e8rotulos(Pl, tp, fr) { for (const e of Pl.efectos || []) { if (e.tipo !== 'rotulo' || !e.texto || e.x !== undefined || tp < e.t || tp >= e.t + (e.d || 2)) continue; const d = e.d || 2, a = clamp((tp - e.t) / Math.min(0.6, d / 3), 0, 1) * clamp((e.t + d - tp) / Math.min(0.5, d / 3), 0, 1);
    if (Pl.fondo === 'negro' && /cinco sigma/i.test(e.texto)) { e8titulo(e.texto, a); continue; }
    const ctx = UI_CTX; if (!e8grande(e)) { ctx.save(); ctx.globalAlpha *= a; ktx(e.texto, 16, Math.round(fr / 2 - 7), 14, K.hielo, 'left', 'ChakraB'); ctx.restore(); continue; }
    ctx.save(); ctx.globalAlpha *= a; const g = ctx.createLinearGradient(0, VH / 2 - 60, 0, VH / 2 + 60); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.5, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, VH / 2 - 60, VW, 120); ctx.restore();      /* banda oscura para que el rótulo mande sobre la imagen */
    e8rotulo(e.texto, a, 34, 'azul'); } }
// Los subtítulos. La caja de diálogo del juego con la cara de quien habla. El narrador va en caja oscura sin cara. El eco, más bajo.
function e8subtitulos(Pl, tp, fr, P) { const ctx = UI_CTX, L = e8hablando(Pl, tp); if (!L) return;
  if (Pl.subArriba === undefined && P && Pl.tipo === 'motor') { const y0 = VH - fr - 14 - 76, x0 = VW / 2 - Math.min(560, VW - 40) / 2, x1 = VW - x0;      /* con la primera línea del plano se mira si la caja de abajo taparía casi entera a alguna pieza pequeña. Todo el plano igual, que no salte */
    Pl.subArriba = (P.rects || []).some(r => { const a = Math.max(1, (r[2] - r[0]) * (r[3] - r[1])), ix = Math.max(0, Math.min(r[2], x1) - Math.max(r[0], x0)), iy = Math.max(0, Math.min(r[3], VH - fr) - Math.max(r[1], y0)); return ix * iy > 0.35 * a; }); } const w = Math.min(560, VW - 40), x = Math.round(VW / 2 - w / 2), a = clamp((tp - L.t) / 0.15, 0, 1) * clamp((L.t + L.d - tp) / 0.2, 0, 1);
  if (L.q === 'rotulo') { e8rotulo(L.l, a); return; }
  ctx.save(); ctx.globalAlpha *= a * (L.eco ? 0.72 : 1);
  if (L.q === 'narrador') { const ls = klineas(conNombre(L.l), w, 16, 'ChakraB'); ctx.font = kfu(16, 'ChakraB'); const bw = Math.max(...ls.map(l => ctx.measureText(l).width)) + 28, bh = ls.length * 21 + 12; kpoli(VW / 2 - bw / 2, VH - fr - 22 - ls.length * 21, bw, bh, 6, 0); ctx.fillStyle = 'rgba(2,4,14,0.74)'; ctx.fill();
    ls.forEach((ln, j) => ktx(ln, VW / 2, VH - fr - 16 - (ls.length - j) * 21, 16, '#e0fbff', 'center', 'ChakraB')); }
  else if (Pl.subArriba) uchat(x, Math.max(fr + 14, 8 + ktoque() + 14), w, L.q, L.l, tp - L.t, { l:  50, tam: 14 });      /* arriba, bajo SALTAR, si abajo taparía a quien está en el plano */
  else uchat(x, 0, w, L.q, L.l, tp - L.t, { l:  50, tam: 14, fondo: VH - fr - 14 });
  ctx.restore(); }
// El carnet ya firmado de quien vuelve a ver la película. Sale unos segundos sobre la mesa, se da la vuelta y enseña la firma.
function e8firmado(ui, P) { const ctx = UI_CTX, ed = ui.t - P.espera.t0; if (typeof carnetPaso !== 'function') return; if (!CAR.vivo || CAR.modo !== 'peli' || CAR.VW !== VW || CAR.VH !== VH) { carnetNuevo({ modo: 'peli' }); CAR.vx = 260; }
  const Q = CAR; Q.acu = (Q.acu || 0) + (Q.t === null || Q.t === undefined ? 0 : Math.min(0.05, Math.max(0, ui.t - Q.t))); Q.t = ui.t; while (Q.acu >= 1 / 120) { carnetPaso(1 / 120); Q.acu -= 1 / 120; }
  if (ed > 1.6 && !P.espera.vuelta) { P.espera.vuelta = true; Q.wy += 15; }
  const a = clamp(ed / 0.4, 0, 1) * clamp((3.6 - ed) / 0.4, 0, 1); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = 'rgba(3,5,16,0.55)'; ctx.fillRect(0, 0, VW, VH); ucarnetVivo(ui, 0.3 + ed, ui.t); ctx.restore(); }
// El fondo de la firma, para unombre: el plano parado en la mesa, oscurecido.
function upeli8Fondo(ui) { const ctx = UI_CTX, P = ui.peli8; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH); if (P && P.G[P.i]) e8plano(P, P.i, P.tp, false); ctx.fillStyle = 'rgba(3,5,16,0.62)'; ctx.fillRect(0, 0, VW, VH); }
// La película entera en un fotograma.
function upeli8(ui) { const ctx = UI_CTX, P = ui.peli8, Pl = P.G[P.i], fr = Math.round(VH * E8_FR); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  if (!P.firmado) UI_NOMBRE = 'Prácticas';      /* antes de la firma no se sabe el nombre: la etiqueta de quien juega es PRÁCTICAS (guion) */
  const tb = e8temblor(Pl, P.tp) * (typeof SACUDE === 'undefined' ? 1 : SACUDE || 0.3); ctx.save(); if (tb > 0) ctx.translate(Math.round((Math.random() - 0.5) * tb), Math.round((Math.random() - 0.5) * tb));
  const T = P.trans, u = T && T.dur > 0 ? clamp((ui.t - T.t0) * Math.min(P.vel, 4) / T.dur, 0, 1) : 1;
  if (T && T.tipo === 'negro' && u < 0.5) e8plano(P, T.de, T.tpDe, true); else { E8_RECTS = []; e8plano(P, P.i, P.tp, !!P.espera); P.rects = E8_RECTS; }
  if (T && T.tipo !== 'negro' && u < 1) { ctx.save(); ctx.globalAlpha *= 1 - e8suave(u); e8plano(P, T.de, T.tpDe, true); ctx.restore(); }
  e8velos(Pl, P.tp); ctx.restore();
  if (T && T.tipo === 'negro' && u < 1) { ctx.fillStyle = 'rgba(0,0,0,' + (1 - Math.abs(u * 2 - 1)).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH); }
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, fr); ctx.fillRect(0, VH - fr, VW, fr);      /* franjas de cine */
  e8rotulos(Pl, P.tp, fr); 
  if (P.espera && P.espera.modo === 'firmado') e8firmado(ui, P); else e8subtitulos(Pl, P.tp, fr, P);
  const Tq = ktoque(), hay = (ui.guarda && ui.guarda.pelicula) || ui.t - P.t0 > 6; if (hay) kboton('salta', VW - 118, 8, 104, Tq, 'SALTAR', ui, { tam: 14, accion: 'salta', fantasma: true });
  uzona('sigue', 0, hay ? Tq + 16 : fr, VW, VH - (hay ? Tq + 16 : fr) - fr, 'sigue'); }      /* la zona de tocar empieza debajo de Saltar para no pisarlo */

// La historia corta. Entes en los planos de cine =====================
// Un plano tipo 'sala' es un fondo de Blender (los mismos de la película, el túnel roto, la caverna rota) con la cámara de siempre (cam, e8camara)
// El físico sale de sus cuadros fisico_<g>_*.
// Actor { quien: 'ente', id, x, y, g, estado, luego, entra, sale, impacto, hacia: [x, y, escala], hasta, gira, g2, escala, luz }. x e y son el pie en fracción del fondo.
// impacto 'cae' baja del techo y aterriza con temblor y polvo, 'pop' nace con destello y rebote, 'desliza' entra de lado. Sin fondo, la sala de píxeles del bestiario.
// Efectos propios. chispas { t, d, x, y, col } es un chorro de chispas desde un punto del fondo. Pl.humo y Pl.fuego ponen humo que pasa y luz de fuego que late.

