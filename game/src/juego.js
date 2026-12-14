// Clash of Quarks Arena, jugable mínimo. La simulación va a paso fijo de 60 Hz con generador con semilla y no toca el DOM.
// El pintor (pinta.js) solo recibe lo que hay que dibujar. Unidades del mundo en metros, como en la cadena de arte.
'use strict';
let M, PIN, SON;
const PASO = 1 / 60;
// ---------- utilidades ----------
function sfc32(a, b, c, d) { return function () { a |= 0; b |= 0; c |= 0; d |= 0; const t = (a + b | 0) + d | 0; d = d + 1 | 0; a = b ^ b >>> 9; b = c + (c << 3) | 0; c = c << 21 | c >>> 11; c = c + t | 0; return (t >>> 0) / 4294967296; }; }
let azar = sfc32(1, 2, 3, 4);
const ent = (a, b) => a + (b - a) * azar();
let azarV = sfc32(9, 8, 7, 6); const entV = (a, b) => a + (b - a) * azarV();      // lo que solo se ve (chispas, humo) tira de otro generador: pintar más o menos fotogramas no cambia la partida
function h1(a, b) { const v = Math.sin(a * 12.9898 + (b || 0) * 78.233) * 43758.5453; return v - Math.floor(v); }
const pant = (x, y, z) => [M.W / 2 + x * M.PXM, M.H / 2 - ((y - 0.9) * M.SE + (z || 0) * M.CE) * M.PXM];
const pies = (x, y, z) => { const p = pant(x, y); p[1] -= (z || 0) * M.CS * M.PXS; return p; };
const aMundo = (mx, my) => [(mx - M.W / 2) / M.PXM, 0.9 + (M.H / 2 - my) / (M.SE * M.PXM)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const mezcla = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
function distSeg(px, py, ax, ay, bx, by) { const abx = bx - ax, aby = by - ay, t = clamp(((px - ax) * abx + (py - ay) * aby) / (abx * abx + aby * aby || 1), 0, 1); return Math.hypot(px - ax - abx * t, py - ay - aby * t); }
// ---------- colores: tres familias y el ámbar del físico ----------
const AMBAR = [1, 0.74, 0.28], CIAN = [0.55, 0.94, 1], AMAR = [1, 0.88, 0.25], ROSA = [1, 0.36, 0.7], ROSA_P = [1, 0.8, 0.92], VIOL = [0.72, 0.5, 1], GRIS = [0.78, 0.8, 0.86], BLANCO = [1, 1, 1];
const QR = [1, 0.27, 0.22], QG = [0.27, 1, 0.4], QB = [0.28, 0.52, 1], NARANJA = [1, 0.5, 0.15];
// ---------- contenido ----------
const FUERZAS = [
  { n: 'Photon', tecla: '1', col: AMBAR, cad: 0.19, dano: 10 },      // electromagnética: toca lo que tiene carga
  { n: 'Gluon', tecla: '2', col: QG, cad: 0.42, dano: 26 },          // fuerte: toca lo que está hecho de quarks. Látigo corto
  { n: 'W', tecla: '3', col: VIOL, cad: 0.7, dano: 0 },              // débil: no rompe, transforma. Cambia cada partícula por su pareja. Es lenta y lo único que nota un neutrino
];
// Instrumentos: la forma de entregar cada fuerza. La tabla de tipos no cambia con el instrumento, solo cambia cómo llega el golpe.
// Añadir un arma es añadir una fila aquí y, si dispara de una manera nueva, una función en DISPARA.
const INSTRUMENTOS = {
  emisor: { fuerza: 0, n: 'Photon emitter', cad: 0.19, dano: 10, dispara: 'perno', vel: 34, vida: 0.65, patada: 1.2 },
  latigo: { fuerza: 1, n: 'Gluon whip', cad: 0.42, dano: 26, dispara: 'latigo', alcance: 4.8, patada: -2.2 },
  lanzaW: { fuerza: 2, n: 'W launcher', cad: 0.7, dano: 0, dispara: 'orbe', vel: 15, vida: 1.1, radio: 1.5, patada: 3.2 },
  laser: { fuerza: 0, n: 'Laser', d: 'Continuous ray. It grows while it stays on the same target', cad: 0.05, dano: 2, dispara: 'laser', alcance: 200, patada: 0.3 },       /* sin alcance práctico: el rayo llega hasta la pared o hasta lo primero que lo pare */                       // emisión estimulada: cada fotón saca un gemelo
  chorro: { fuerza: 1, n: 'Jet', d: 'Narrow, long jet. If it breaks something, it carries on from there. It doesn\'t bring the quarks', cad: 0.5, dano: 20, dispara: 'chorro', alcance: 9, patada: 2.4 },   // hadronización: lo que revienta sale en chorro
  canonZ: { fuerza: 2, n: 'Z cannon', d: 'It pushes and stuns without transforming, the neutrino too. It splits into two opposite halves', cad: 0.8, dano: 0, dispara: 'orbeZ', vel: 15, vida: 1.1, radio: 2.2, patada: 3.2 },   // corriente neutra
};
const DISPARA = {
  perno(J, I, bx, by) { G.tiros.push({ k: 0, x: bx, y: by, x0: bx, y0: by, vx: J.fx * I.vel, vy: J.fy * I.vel, v: I.vida, no: {}, reb: J.m.rebote, f: 1, d: I.dano }); },
  orbe(J, I, bx, by) { G.tiros.push({ k: 2, x: bx, y: by, vx: J.fx * I.vel, vy: J.fy * I.vel, v: I.vida, no: {}, r: I.radio * J.m.radW, t0: G.t }); },
  orbeZ(J, I, bx, by) { G.tiros.push({ k: 3, x: bx, y: by, vx: J.fx * I.vel, vy: J.fy * I.vel, v: I.vida, no: {}, r: I.radio * J.m.radW, t0: G.t }); },
  laser(J, I, bx, by) {                                             // toca lo primero con carga que haya en la línea y pega más cuanto más tiempo lo sigue
    const ux = J.fx, uy = J.fy, L = G.laser, r = laserMira(bx, by, ux, uy, I.alcance, true), best = r.m, bs = r.s, o = r.o;
    if (o) { if (o.k === 'blanco') golpeObjeto(o, I.dano * J.m.danF * 1.5, ux, uy); else o.golpe = G.t; }      // el plomo para la luz, y el blanco se carga con ella. Solo el primero de la línea
    L.k = best && L.obj === best.id && G.t - L.t < 0.15 ? Math.min(1, L.k + I.cad / 1.2) : 0; L.obj = best ? best.id : -1; L.t = G.t; L.x0 = bx; L.y0 = by; L.x1 = bx + ux * bs; L.y1 = by + uy * bs; L.da = !!best;
    if (best) { const mu = TABLA[0][best.t], d0 = I.dano * J.m.danF * (1 + 2 * L.k) * mu, d = d0 * (best.t === 'nucleo' ? jefeArm(best, 0, d0) : 1); best.hp -= d; best.golpe = 0.05; L.ac += d; if (G.t - L.tx > 0.3) { texto(best.x + ent(-0.4, 0.4), best.y, String(Math.round(L.ac)), mu >= 2 ? AMAR : mu < 1 ? [0.6, 0.66, 0.75] : BLANCO); L.ac = 0; L.tx = G.t; } if (best.hp <= 0 && !best.muerto) mata(best, 0); }
  },
  chorro(J, I) {
    const al = I.alcance * J.m.alcG, jet = (x, y, an, dmg, n) => { G.chorros.push({ x, y, an, l: al * (n ? 0.7 : 1), t0: G.t + n * 0.07 }); const ux = Math.cos(an), uy = Math.sin(an);
      for (const m of G.mon.slice()) { if (m.muerto || m.est === 'nace' || !TABLA[1][m.t]) continue; const dx = m.x - x, dy = m.y - y, sl = dx * ux + dy * uy; if (sl < 0.2 || sl > al * (n ? 0.7 : 1) + TIPOS[m.t].r || Math.abs(dx * uy - dy * ux) > 0.5 + sl * 0.18 + TIPOS[m.t].r * 0.6) continue;
        danaMonstruo(m, 1, dmg, x, y); if (m.muerto && n < 3) jet(m.x, m.y, an, dmg * 0.7, n + 1); } };
    jet(J.x, J.y, Math.atan2(J.fy, J.fx), I.dano * J.m.danG, 0); tiembla(1.2);
  },
  latigo(J, I) {                                                    // Gancho de gluones. Tres cuerdas de color salen a agarrar los quarks de lo que haya delante. Si no hay quarks, no hay nada que agarrar
    const al = I.alcance * J.m.alcG, an = Math.atan2(J.fy, J.fx), L = { t0: G.t, fx: J.fx, fy: J.fy, al, obj: [] }; let dio = false; G.atrae = true;
    for (const m of G.mon) { if (m.muerto || m.est === 'nace') continue; const dx = m.x - J.x, dy = m.y - J.y, d = Math.hypot(dx, dy) || 0.01; if (d > al + TIPOS[m.t].r) continue; let da = Math.abs(Math.atan2(dy, dx) - an); if (da > Math.PI) da = 6.283 - da;
      if (da < 0.75 || d < 1.4) { if (danaMonstruo(m, 1, I.dano * J.m.danG, J.x, J.y)) { dio = true; L.obj.push({ x: m.x, y: m.y, z: m.z || 0, n: TIPOS[m.t].q, mata: m.muerto }); efecto({ k: 'impG', x: m.x, y: m.y, z: (m.z || 0) + 0.8, dur: 0.22, ang: an });
          if (!m.muerto) { const tira = Math.min(7, Math.max(0, d - (TIPOS[m.t].r + 2)) / 0.119); m.kx -= dx / d * tira; m.ky -= dy / d * tira; } } } }      /* tira hasta dejarlo a r + 1,3 m, nunca encima */                    // la fuerte no empuja, tira: lo que agarras viene hacia ti
    G.atrae = false; G.latigos.push(L); if (dio) tiembla(1.5);
  },
};
// Lo primero que para el láser en la línea que sale de (bx, by). m es el monstruo con carga, o el objeto que se cruza antes, s la distancia.
// No toca nada. La usan el disparo y el pintor, que la mira en cada fotograma para que el rayo dibujado acabe donde pega de verdad.
// Con pared, el rayo también se para en el muro de la sala. Solo lo pide el pintor. Dentro del muro no hay nada que tocar.
function laserMira(bx, by, ux, uy, al, pared) {
  let m = null, o = null, s = al, muro = false;
  for (const q of G.mon) { if (q.muerto || q.est === 'nace' || !TABLA[0][q.t] || (q.z || 0) > 2.2) continue; const dx = q.x - bx, dy = q.y - by, sl = dx * ux + dy * uy; if (sl > 0 && sl < s && Math.abs(dx * uy - dy * ux) < TIPOS[q.t].r + 0.3) { s = sl; m = q; } }
  for (const q of G.objetos) { if (q.fuera) continue; const dx = q.x - bx, dy = q.y - by, sl = dx * ux + dy * uy; if (sl > 0 && sl < s && Math.abs(dx * uy - dy * ux) < 0.85) { s = sl; m = null; o = q; } }
  if (pared) { let w = 1e9; if (ux > 0) w = (28 - bx) / ux; else if (ux < 0) w = (-28 - bx) / ux; if (uy > 0) w = Math.min(w, (15 - by) / uy); else if (uy < 0) w = Math.min(w, (-16 - by) / uy); if (w < s) { s = Math.max(0, w); m = null; o = null; muro = true; } }
  return { m, o, s, muro };
}
// Solo el cero es física. Los demás números son equilibrio de juego.
const TABLA = [{ chispa: 2, muon: 1.5, proton: 0.45, pion: 1, neutron: 0.2, neutrino: 0, kaon: 0.2, nucleo: 1.5 }, { chispa: 0, muon: 0, proton: 2, neutron: 2, pion: 2, neutrino: 0, kaon: 2, nucleo: 1 }, { chispa: 1, muon: 1, proton: 1, neutron: 1, pion: 1, neutrino: 1, kaon: 1, nucleo: 1 }];
// Lo que hace la débil de verdad: cambia el sabor. Cada partícula pasa a su pareja. El pión cargado pasa a pión neutro, que ya son dos fotones.
const PAREJA = { neutrino: 'chispa', proton: 'neutron', neutron: 'proton', muon: 'chispa', kaon: 'pion', pion: 'muon' };      // solo para el bestiario: en qué deja la W a cada uno (ver efectoW)      // la débil es la única que cambia el sabor: al kaón le quita la extrañeza y queda un pión
// Tiempos de combate. Tabla única.
// Por monstruo, dur es lo que dura el ataque en segundos y el resto son fracciones de ese ataque (q va de 0 a 1). fija es cuando el aviso queda clavado en el suelo y golpe cuando pega.
// Choque, haz y descarga van en segundos.
const TIEMPOS = {
  chispa: { dur: 1.3, fija: 0.15, golpe: 0.62 },                   // al menos 0,6 s entre el aviso legible y el golpe                      // descarga: apunta donde estás y suelta el rayo donde estabas
  proton: { dur: 1.05, carga: 0.3, golpe: 0.54 },                   // golpe de carga alrededor
  neutron: { dur: 1.4, fija: 0.24, salta: 0.29, golpe: 0.72 },       // salto de masa
  pion: { dur: 1.5, fija: 0.08, baja: 0.3, fin: 0.7 },               // al menos 0,6 s               // picado
  kaon: { dur: 1.5, fija: 0.08, baja: 0.3, fin: 0.7 },               // al menos 0,6 s               // picado
  muon: { dur: 1.5, fija: 0.08, sale: 0.5, fin: 0.95 },              // al menos 0,6 s de raíles antes de embestir               // embestida recta
  neutrino: { dur: 0.9, fija: 0.4, fin: 0.62 },                      // se vuelve sólido y se lanza
  nucleo: { dur: 3 },
  choque: { aviso: 1.1, hazAntes: 0.22, hazDespues: 0.16 },          // del aviso al estallido, y los dos haces que lo provocan
  haz: { aviso: 1.0, dura: [0.55, 0.9] },                            // haz suelto de pared a pared
  descarga: { aviso: 0.9 },                                          // la Descarga del físico
};
const TIPOS = {
  chispa: { hp: 20, r: 0.5, vel: 4.2, rs: [7, 3], q: 0, alto: 30, an: 8, at: 10, dur: TIEMPOS.chispa.dur, cd: [2.6, 4.2] },
  proton: { hp: 90, r: 1.15, vel: 2.5, rs: [24, 8], q: 3, alto: 54, an: 8, at: 16, dur: TIEMPOS.proton.dur, cd: [2.2, 3.4] },
  neutron: { hp: 110, r: 1.15, vel: 2.1, rs: [24, 8], q: 3, alto: 50, an: 8, at: 16, dur: TIEMPOS.neutron.dur, cd: [3.6, 5.2], vida: 22 },
  pion: { hp: 30, r: 0.6, vel: 5.5, rs: [11, 3.5], q: 2, alto: 22, an: 4, at: 10, dur: TIEMPOS.pion.dur, cd: [2.4, 3.6], vida: 6 },
  muon: { hp: 55, r: 0.8, vel: 2.4, rs: [15, 5], q: 0, alto: 34, an: 4, at: 10, dur: TIEMPOS.muon.dur, cd: [2.4, 3.6], vida: 11 },
  neutrino: { hp: 28, r: 0.5, vel: 2.0, rs: [8, 3], q: 0, alto: 30, an: 4, at: 10, dur: TIEMPOS.neutrino.dur, cd: [1.8, 2.6], vida: 24 },
  nucleo: { hp: 5600, r: 2.6, vel: 1.6, rs: [56, 18], q: 0, alto: 110, an: 4, at: 3, dur: TIEMPOS.nucleo.dur, cd: [1, 2], jefe: true },      // el jefe: 208 nucleones, carga +82
  kaon: { hp: 45, r: 0.65, vel: 5.0, rs: [12, 3.5], q: 2, alto: 22, an: 4, at: 10, dur: TIEMPOS.kaon.dur, cd: [2.6, 3.8], vida: 5 },
};
const VUELA = { pion: 1, kaon: 1 };                                 // los mesones vuelan y pican
// El kaón neutro nace siendo dos cosas a la vez. La mitad de las veces es el de vida corta y se deshace enseguida en dos piones.
// La otra mitad resulta ser el de vida larga, que dura cientos de veces más y acaba en pión, chispa y neutrino. Aquí la larga dura casi el doble que la corta.
const VIDA_LARGA = 9;                                               // más que el pión y menos que el muon, como en la realidad
// Antimateria: el mismo monstruo con las cargas al revés (m.anti). Si se acerca a su gemelo se atraen y se aniquilan.
// vida: segundos de tiempo propio antes de desintegrarse. El orden es el real (pión, muon, neutrón) y la escala no. El protón y el electrón no se desintegran.
// La del neutrino no es una desintegración: es lo que tarda en irse por la pared, porque nada lo retiene.
const V_DESCARGA = 22;                                              // metros por segundo a los que barre la Descarga
const CARGA_ULTI = 100;                                              // sucesos que llenan la barra de la Descarga del haz
const OLEADA_MAX = 45;      // la oleada pasa por sucesos. El reloj es solo el último recurso, por si la sala se atasca
const SUC_OLEADA = 40, SIGMA_OLEADA = 0.34;                       // la oleada pasa con cada tercio de sigma ganado. SUC_OLEADA queda para el tutorial y las pruebas
// Dificultad de serie. dano multiplica todo lo que recibe el físico, cura lo que devuelve cada fin de oleada y presion lo que nace en cada choque.
const DIF = { dano: 1.4, cura: 0.7, presion: 0, jefeViejo: false, fondo: 1 };
// Niveles de luminosidad. Más luminosidad es más choques por segundo: más monstruos, más daño y menos cura. El 1 es el de siempre y el 0 es para empezar.
// Se abre uno por encima del mejor ganado.
function nivel(n) { n = clamp(Math.round(n), 0, 10); DIF.nivel = n; DIF.dano = n === 0 ? 1.0 : 1.4 + 0.1 * (n - 1) + (n > 5 ? 0.12 * (n - 5) : 0); DIF.cura = n === 0 ? 1 : n >= 9 ? 0.4 : n >= 6 ? 0.55 : 0.7; DIF.presion = n === 0 ? -1 : Math.floor((n - 1) / 2) + (n >= 8 ? 1 : 0); }      // el bot bueno gana unas 7 de cada 10 y el novato 2
// Curva de oleadas suave, pensada para 30 oleadas con un jefe cada 5. Apagada por defecto, así que no cambia el equilibrio activo.
// Se enciende antes de empezar la partida con la bandera global __curva9 o con el ajuste curva9 de GU, y queda fija en G.c9.
const CURVA9 = {
  ritmo: [0.75, 0.95, 1.05, 1.2, 1],                                  /* Respiro, sube, sube, fuerte y jefe */
  nace: (o) => 0.45 + 0.11 * Math.pow(Math.max(0, o - 1), 1.05),     /* monstruos por segundo que pide la máquina, sin el ritmo. 0,45 en la 1, 1,5 en la 10, 2,9 en la 20, 4,2 en la 30 */
  intervalo: (o) => clamp(4.4 - 0.08 * (o - 1), 2.6, 4.4),            /* segundos entre choques */
  techo: (o) => Math.min(18, 6 + Math.round(o / 2.2)),               /* vivos a la vez como mucho. Corta la bola de nieve de las primeras oleadas */
  hazCada: (o) => Math.max(3, 6.5 - 0.12 * (o - 1)),
  hazDano: (o) => Math.min(30, 12 + 0.6 * (o - 1)),
  cura: (o) => Math.max(15, 26 - 0.4 * (o - 1)),                      /* cura de fin de oleada antes de DIF.cura. Baja poco a poco, sin escalón */
  dura: (o) => 20 + 0.5 * (o - 1),                                    /* segundos de máquina por oleada. Con la sala vacía corre tres veces más, como siempre */
  entra: (i) => 2 + 2 * i,                                            /* lo nuevo del programa entra cada dos oleadas y no cada una */
  jefe: (o) => o % 5 === 0,
  jefeVida: (o) => Math.min(1, 0.4 + 0.12 * (o / 5 - 1)),             
  rareza: (r, o) => r < Math.min(0.1, 0.004 * o) ? 3 : r < Math.min(0.28, 0.04 + 0.008 * o) ? 2 : r < 0.4 + Math.min(0.22, 0.008 * o) ? 1 : 0,
  duro: (o) => 1 + 0.02 * Math.max(0, o - 10),                       /* lo que pega todo crece un 2 % por oleada desde la 10, para que las piezas no lo apaguen todo */
  fondo: 3,                                                           /* el fondo entra tres veces más deprisa, para que las cinco sigma lleguen hacia la oleada 20 a 30 y no en la 10 */
};
const c9Encendida = () => !!(globalThis.__curva9 || (typeof GU !== 'undefined' && GU && GU.ajustes && GU.ajustes.curva9));
const c9O = () => G.oleada + (G.niv ? G.nivD || 0 : 0);      /* En un nivel la curva se juega desplazada, 2 oleadas por nivel */
function c9Ritmo(o) { if (G.niv) return NIV_RITMO[clamp(G.oleada, 1, NIV_OLAS) - 1]; return CURVA9.jefe(o) ? 1 : CURVA9.ritmo[(o - 1) % 5]; }
function c9Cuantos() { const o = c9O(), b = CURVA9.nace(o) * c9Ritmo(o) * CURVA9.intervalo(o) * (1 + 0.3 * DIF.presion); return Math.floor(b) + (azar() < b - Math.floor(b) ? 1 : 0); }
function c9Oleada(dt) {      /* la oleada pasa por tiempo de máquina y la de jefe cuando el jefe se va */
  const o = G.oleada;
  if (CURVA9.jefe(o)) {
    if (G.c9jefe !== o) { G.c9jefe = o; G.c9fin = G.finN || 0; const op = (G.programa === 'fijo' || DIF.soloPlomo ? ['plomo'] : G.acceso >= 12 ? ['higgs', 'plomo', 'cosmica'] : ['higgs', 'plomo']); G.jefeTipo = DIF.jefe || op[(o / 5 - 1) % op.length]; G.jefePend = G.t + 3.5; }
    else if (!G.jefe && !G.higgs && !G.jefePend) { G.tOleada = 0; G.sigOla = G.sigmaMax; G.oleada++; (G.tOla = G.tOla || []).push(+G.t.toFixed(1)); if ((G.finN || 0) === G.c9fin) finOleada(); }
    return; }
  if (G.jefe || G.higgs) return;
  G.tOleada += dt * (G.vaciaSala && G.t > 6 ? 3 : 1);
  if (G.tOleada > CURVA9.dura(o)) { G.tOleada = 0; G.evOla = G.eventos; G.sigOla = G.sigmaMax; G.oleada++; (G.tOla = G.tOla || []).push(+G.t.toFixed(1)); finOleada(); }
}
// Programas del turno. Cada noche la máquina corre un experimento real. Decide qué sale del choque, con qué peso y en qué orden entra cada cosa nueva.
// Las siete primeras noches van con la puesta en marcha, que es el plan fijo de aprendizaje (C2).
const PROGRAMAS = {
  fijo: { fondo: 4, n: 'The machine is still warming up', donde: '', obj: 'pion', objN: 'The rho, a particle we know well. | It decays into two pions. Finding it shows the detector works', orden: ['pion', 'We', 'KK', 'par_e', 'neutron', 'par_p', 'Wmu'], peso: {} },
  lhc: { fondo: 3, n: 'Protons hit protons', donde: 'like the LHC at CERN', obj: 'kaon', objN: 'The B meson, which shows how matter and antimatter differ. | It often decays into kaons', orden: ['pion', 'KK', 'neutron', 'We', 'par_p', 'Wmu', 'par_e', 'KL'], peso: { proton: 2, pion: 2, KK: 2 } },
  lep: { fondo: 14, n: 'Electrons hit positrons', donde: 'like LEP at CERN', obj: 'chispa', objN: 'The Z boson, which carries the weak force. | It can decay into an electron and a positron', orden: ['We', 'par_e', 'Wmu', 'pion', 'KK', 'neutron', 'par_p', 'par_tau'], peso: { chispa: 2, We: 2, par_e: 2 } },
  tevatron: { fondo: 3, n: 'Protons hit antiprotons', donde: 'like the Tevatron at Fermilab', obj: 'muon', objN: 'The top quark, the heaviest elementary particle. | It decays at once and can leave a muon behind', orden: ['par_p', 'pion', 'KK', 'We', 'neutron', 'Wmu', 'par_e'], peso: { par_p: 3, KK: 1.5 } },
  hera: { fondo: 4.5, n: 'Electrons hit protons', donde: 'like HERA at DESY', obj: 'proton', objN: 'What is inside the proton. | The electrons hit protons hard enough to see their quarks', orden: ['We', 'neutron', 'pion', 'Wmu', 'KK', 'par_e', 'par_p'], peso: { chispa: 1.5, neutron: 2 } },
  kaones: { fondo: 14, n: 'The machine fires a beam of kaons', donde: 'like NA48 at CERN', obj: 'pion', objN: 'The long lived kaon that sometimes decays into two pions. | That rare decay shows matter and antimatter are not exact mirrors', orden: ['KK', 'pion', 'Wmu', 'We', 'neutron', 'par_e', 'par_p', 'KL'], peso: { KK: 3 } },
};
const PROG_SORTEO = ['lhc', 'lep', 'tevatron', 'hera', 'kaones'];
const ANTI = (c) => c === QR ? [0.25, 0.95, 1] : c === QG ? [1, 0.4, 0.95] : [1, 0.92, 0.3];      // el anticolor se pinta con el complementario
// Mejoras: piezas de la máquina. fam dice a qué se engancha: 0 Fotón, 1 Gluon, 2 W, 3 el físico.
const MEJORAS = [
  { id: 'lum', fam: 0, n: 'Luminosity', d: 'More collisions per second. Photon fires # % faster', ops: [['cadF', 'mul', 0.77]] },
  { id: 'gam', fam: 0, n: 'Gamma ray', d: 'Higher energy light. Photon hits # % harder', ops: [['danF', 'mul', 1.35]] },
  { id: 'com', fam: 0, n: 'Compton', d: 'The photon bounces to another charged target. Bounces, #', ops: [['rebote', 'add', 1]] },
  { id: 'cue', fam: 1, n: 'Taut string', d: 'The hook reaches # % further', ops: [['alcG', 'mul', 1.5]] },
  { id: 'aco', fam: 1, n: 'Strong coupling', d: 'The strong force grips harder. Gluon hits # % harder', ops: [['danG', 'mul', 1.6]] },
  { id: 'tra', fam: 1, n: 'Colour trap', d: 'Quarks take longer to rejoin and can be captured from further away', ops: [['tRec', 'add', 5], ['rCap', 'mul', 2]] },
  { id: 'sec', fam: 2, n: 'Cross section', d: 'A bigger target area for the W. Its blast covers # % more', ops: [['radW', 'mul', 1.8]] },
  { id: 'par', fam: 2, n: 'W pair', d: 'W fires # % faster', ops: [['cadW', 'mul', 0.7]] },
  { id: 'vid', fam: 2, n: 'Lifetime', d: 'What the W changes lives longer. It takes # % longer to react', ops: [['atW', 'mul', 3]] },
  { id: 'plo', fam: 3, n: 'Lead shielding', d: 'You take # % less damage', menos: true, ops: [['plomo', 'mul', 0.9]] },
  { id: 'cri', fam: 3, n: 'Cryostat', d: 'Your dodge recharges # % sooner', menos: true, ops: [['dash', 'mul', 0.8]] },
  { id: 'cal', fam: 3, n: 'Calorimeter', d: 'Each particle you measure gives back # health, up to 20 per wave', ops: [['calor', 'add', 0.5]] },
  { id: 'ilas', fam: 0, n: 'Laser', inst: 'laser', ops: [] }, { id: 'icho', fam: 1, n: 'Jet', inst: 'chorro', ops: [] }, { id: 'izzz', fam: 2, n: 'Z cannon', inst: 'canonZ', ops: [] },
  { id: 'tcam', fam: 4, n: 'Magnetic field', tec: 'campo', ops: [] }, { id: 'tcol', fam: 4, n: 'Collimator', tec: 'colimador', ops: [] }, { id: 'ttun', fam: 4, n: 'Tunnel', tec: 'tunel', ops: [] }, { id: 'tlia', fam: 4, n: 'Vine', tec: 'liana', ops: [] },
];
// Técnicas: piezas de la máquina y del detector que el físico acciona. Una ranura, con recarga.
const TECNICAS = {
  campo: { n: 'Magnetic field', c: 'Field', d: 'Six seconds of field. Charged things spin and can\'t reach you. Light things spin more', cd: 22, dur: 6 },
  colimador: { n: 'Collimator', c: 'Collim.', d: 'Two jaws close a lane in front of you. They don\'t stop the neutrino', cd: 16 },
  tunel: { n: 'Tunnel', c: 'Tunnel', d: 'You reappear on the other side, up to nine metres', cd: 8 },
  liana: { n: 'Vine', c: 'Vine', d: 'The hook grabs a heavy hadron and you\'re the one who goes to it', cd: 7 },      // la fuerte tira. Si lo que agarras pesa más que tú, el que se mueve eres tú
};
const GIRO = { chispa: 5.5, muon: 5.0, pion: 4.5, proton: 1.3 };              // metros por segundo de deriva en el campo. Cuanta menos masa, más se tuerce. Lo neutro, nada
// Rareza: la misma pieza, más fuerte. Se lee por los aros de luz que lleva encima. La legendaria es de oro.
// Lo que está abierto en el laboratorio. Cada partida jugada abre más piezas y rarezas. 
const ACCESO = [
  { ids: ['tcam', 'ttun', 'lum', 'gam', 'cue', 'aco', 'sec', 'par', 'plo', 'cri'], rar: 0 },
  { ids: ['com', 'tra'], rar: 1 }, { ids: ['tcol', 'tlia', 'vid', 'cal'], rar: 1 }, { ids: ['ilas'], rar: 2 }, { ids: ['icho'], rar: 2 }, { ids: ['izzz'], rar: 3 },
];
function abiertas(a) { const ids = new Set(); let rar = 0; ACCESO.forEach((n, i) => { if (i <= a) { n.ids.forEach(k => ids.add(k)); rar = Math.max(rar, n.rar); } }); return { ids, rar }; }
const RAREZAS = [{ n: 'common', k: 1 }, { n: 'rare', k: 1.5 }, { n: 'epic', k: 2.2 }, { n: 'legendary', k: 3.2 }];
// En los niveles la pausa de piezas sale cada dos oleadas y no en todas. Son cuatro paradas y no nueve, asi que cada pieza vale casi el doble
const NIV_PIEZA_K = 1.8, rarK = (rar) => RAREZAS[rar].k * (G && G.niv ? NIV_PIEZA_K : 1);
const valorMejora = (op, k) => op[1] === 'add' ? op[2] * k : op[2] < 1 ? Math.max(0.35, 1 - (1 - op[2]) * k) : 1 + (op[2] - 1) * k;
// Sinergias con nombre. Dos piezas que juntas son un fenómeno de verdad dan algo más.
const SINERGIAS = [
  { a: 'com', b: 'gam', n: 'Electromagnetic shower', d: 'Each photon bounce hits harder and bounces once more', ops: [['danF', 'mul', 1.25], ['rebote', 'add', 1]] },
  { a: 'aco', b: 'tra', n: 'Confinement', d: 'Quarks stay apart longer and the Gluon hits harder', ops: [['tRec', 'add', 3], ['danG', 'mul', 1.2]] },
  { a: 'sec', b: 'vid', n: 'Resonance', d: 'The W blast is wider and whatever it changes takes longer', ops: [['radW', 'mul', 1.2], ['atW', 'mul', 1.3]] },
  { a: 'par', b: 'sec', n: 'Charged current', d: 'The W fires even faster', ops: [['cadW', 'mul', 0.88]] },
  { a: 'plo', b: 'cal', n: 'Sampling calorimeter', d: 'Layers of lead and light sensors. More health per particle', ops: [['calor', 'add', 0.3]] },
  { a: 'cri', b: 'tcam', n: 'Superconducting magnet', d: 'Skill and dodge recharge sooner', ops: [['tecCd', 'mul', 0.85], ['dash', 'mul', 0.9]] },
  { a: 'lum', b: 'tcol', n: 'Focused beam', d: 'The Photon fires faster and the skill comes back sooner', ops: [['cadF', 'mul', 0.92], ['tecCd', 'mul', 0.85]] },
  { a: 'cue', b: 'tlia', n: 'Flux tube', d: 'The hook reaches further and the Vine comes back sooner', ops: [['alcG', 'mul', 1.15], ['tecCd', 'mul', 0.85]] },
];
const TEC_ID = { tcam: 'campo', tcol: 'colimador', ttun: 'tunel', tlia: 'liana' };
const tiene = (id) => TEC_ID[id] ? G.J.tec === TEC_ID[id] : G.mejoras.some(q => q.slice(0, -1) === id);
const completa = (id) => SINERGIAS.some(S => !G.sinergias.includes(S.n) && ((S.a === id && tiene(S.b)) || (S.b === id && tiene(S.a))));
function sinergiaCon(id) { return SINERGIAS.find(S => !G.sinergias.includes(S.n) && ((S.a === id && tiene(S.b)) || (S.b === id && tiene(S.a)))); }
function compruebaSinergias() { const J = G.J; for (const S of SINERGIAS) { if (G.sinergias.includes(S.n) || !tiene(S.a) || !tiene(S.b)) continue; G.sinergias.push(S.n); for (const op of S.ops) { if (op[1] === 'add') J.m[op[0]] += op[2]; else J.m[op[0]] *= op[2]; }
  J.m.dash = Math.max(0.6, J.m.dash); J.m.plomo = Math.max(0.7, J.m.plomo); J.m.cadF = Math.max(0.5, J.m.cadF); J.m.cadW = Math.max(0.5, J.m.cadW); texto(J.x, J.y + 3.4, S.n, AMAR); efecto({ k: 'onda', x: J.x, y: J.y, z: 0.6, r0: 8, r1: 110, dur: 0.6, col: AMAR, gr: 3 }); SON.hito(); } }
function aplicaMejora(m, mej, rar) { const k = rarK(rar); if (mej.inst) { G.J.inst[mej.fam] = mej.inst; return; } if (mej.tec) { G.J.tec = mej.tec; G.J.tecCd = 0; m.tecCd = [1, 0.85, 0.7, 0.55][rar]; return; } for (const op of mej.ops) { const v = valorMejora(op, k); if (op[1] === 'add') m[op[0]] += op[0] === 'rebote' ? Math.round(v) : v; else m[op[0]] *= v; }
  m.dash = Math.max(0.6, m.dash); m.plomo = Math.max(0.7, m.plomo); m.cadF = Math.max(0.5, m.cadF); m.cadW = Math.max(0.5, m.cadW); }      // topes al apilar: la esquiva no puede ser invulnerabilidad continua (medido en la pausa de elección)
function textoMejora(mej, rar) { if (mej.inst) return INSTRUMENTOS[mej.inst].d; if (mej.tec) return TECNICAS[mej.tec].d; const op = mej.ops[0], v = valorMejora(op, rarK(rar)); const n = op[1] === 'add' ? (op[0] === 'rebote' ? String(Math.round(v)) : String(+v.toFixed(1))) : String(Math.round((mej.menos ? 1 - v : v < 1 ? 1 / v - 1 : v - 1) * 100)); return mej.d.replace('#', n); }
const LIM = { x: 27, y0: -14.2, y1: 14.2 };
const FAM_COL = [AMBAR, QG, VIOL, CIAN, [0.86, 0.93, 1]];
const V_RAYO = 16;                                                 // metros por segundo. Los productos del choque salen del vértice y se les ve venir: cuanto más lejos estés, más tiempo tienes
let G;
// Especialidades de la estudiante. Un primer eje de identidad, paso hacia las clases. Cada una da algo y quita algo, y se abre con las noches.
const ESPECIALIDADES = {
  ninguna: { n: 'Generalist', d: 'No perks, no drawbacks', abre: 0 },
  detectores: { n: 'Detectors', d: 'The background comes in 15 % slower. You start with 75 health', abre: 3 },
  seguridad: { n: 'Radiation protection', d: 'Lead apron as standard. The Photon fires 15 % slower', abre: 6 },
  aceleradores: { n: 'Accelerators', d: 'Parts come one rarity better. The machine runs hard, the background comes in 70 % faster and you start with 85 health', abre: 10 },
  teorica: { n: 'Theoretical physics', d: 'You start with one part fitted. The W fires 25 % slower', abre: 15 },
};
function aplicaEspe(e) { const J = G.J; G.espe = ESPECIALIDADES[e] ? e : 'ninguna'; G.ritmo = 1; G.fondoK = 1; G.rarK = 0;
  if (G.espe === 'detectores') { G.fondoK = 0.85; J.hp = 75; }
  else if (G.espe === 'seguridad') { J.m.plomo *= 0.8; J.m.cadF *= 1.15; }
  else if (G.espe === 'aceleradores') { G.rarK = 1; G.fondoK = 1.7; J.hp = 85; }
  else if (G.espe === 'teorica') { J.m.cadW *= 1.25; const ab = abiertas(G.acceso).ids, pz = MEJORAS.filter(m => !m.inst && !m.tec && ab.has(m.id)), q = pz[Math.floor(azar() * pz.length)]; if (q) { aplicaMejora(J.m, q, 0); G.mejoras.push(q.id + '0'); } } }
function nueva(semilla, programa, acceso) {
  azar = sfc32(semilla || 7, 13, 99, 2024); for (let i = 0; i < 12; i++) azar();      // sfc32 necesita calentar: sin esto la primera tirada casi no depende de la semilla y todas las noches salían con el mismo programa
  G = { t: 0, J: { x: -6, y: -3, vx: 0, vy: 0, hp: 100, inv: 0, dash: 0, dashCd: 0, ddx: 0, ddy: 0, fuerza: 0, cd: 0, dist: 0, fx: 1, fy: 0, retro: 0, golpe: 0, corre: false, inst: ['emisor', 'latigo', 'lanzaW'], tec: null, tecCd: 0, tTec: -9, ulti: 0, liana: null, tTiro: -9, kTiro: 0, cad: 1, apreta: false,
      m: { cadF: 1, danF: 1, rebote: 0, alcG: 1, danG: 1, tRec: 0, rCap: 1, radW: 1, cadW: 1, atW: 1, plomo: 1, dash: 1, calor: 0, tecCd: 1 } },
    mon: [], flechas: [], caidos: [], tiros: [], haces: [], choques: [], fx: [], part: [], calcos: [], grupos: [], modulos: [], gammas: [], colis: [], tuneles: [], campo: 0, chorros: [], mitades: [], atrae: false, neutras: 0, descarga: null, ultis: 0, pares: 0, aniq: 0, tAniq: -9, cadena: 0, vistos: {}, medidos: {}, decaidos: {}, cambiados: {}, reintento: 0, faltan: 0, objetos: [], cascadas: 0, lianas: 0, tapados: 0, jefe: null, jefePend: 0, jefes: 0, jefeGanado: 0, jefeFrio: 0, fundidos: 0, tJefe: 0, sueltos: 0, laser: { t: -9, k: 0, obj: -1, ac: 0, tx: -9 }, textos: [], latigos: [],
    eventos: 0, sucF: [0, 0, 0, 0, 0, 0, 0, 0], combos: [0, 0, 0], sinergias: [], sigma: 0, sigmaMax: 0, senal: 0, otros: 0, bkgT: 0, bkgAcu: 0, hist: new Array(24).fill(0), cambios: 0, decaen: 0, escapan: 0, vuelven: 0, calma: 0, mejoras: [], gana: false,
    fuentes: {}, causa: null, tiemblo: 0, parada: 0, destello: 0, oleada: 1, tOleada: 0, sigChoque: 2.2, sigHaz: 5.5, id: 1, quarks: 0, bajas: [0, 0, 0, 0], total: 0, fin: false, tFin: 0, estres: false,
    cam: { x: 200, y: 60 }, focos: [], programa: programa || PROG_SORTEO[Math.floor(azar() * PROG_SORTEO.length)], acceso: acceso === undefined ? 99 : acceso };
  G.busca = PROGRAMAS[G.programa].obj; G.objN = PROGRAMAS[G.programa].objN; G.c9 = c9Encendida();      
  { const op = G.programa === 'fijo' || DIF.soloPlomo ? ['plomo'] : G.acceso >= 12 ? ['plomo', 'higgs', 'cosmica'] : ['plomo', 'higgs']; G.jefeTipo = DIF.jefe || op[Math.floor(azar() * op.length)]; }      /* desde la octava noche puede ser el Higgs y desde la duodécima la lluvia cósmica */
}
// ---------- sonido: todo sintetizado, sin archivos ----------
// Cada sonido se hace por capas (golpe seco, cuerpo, textura y cola), con un punto de azar en el tono para que no suene dos veces igual,
// colocado a izquierda o derecha según dónde ocurre y con una reverberación de nave grande. El daño ensordece la mezcla un instante.
class Sonido {
  constructor() { this.c = null; this.ult = {}; this.g = 1; }
  arranca(deFuera, sinLimite) {                                                  // deFuera: un contexto sin altavoz, para medir los sonidos sin oírlos
    if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext, c = this.c = deFuera || new C(), sr = c.sampleRate;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.knee.value = 8; comp.ratio.value = 8; comp.attack.value = 0.003; comp.release.value = 0.18; comp.connect(c.destination);      // solo sujeta los picos cuando se juntan muchas cosas
      this.tapa = c.createBiquadFilter(); this.tapa.type = 'lowpass'; this.tapa.frequency.value = 18000; this.sal = c.createGain(); this.sal.gain.value = this.mudo ? 0 : 1; this.sal.connect(sinLimite ? c.destination : comp); this.tapa.connect(this.sal);
      this.m = c.createGain(); this.m.gain.value = 1; this.m.connect(this.tapa);
      if (!this.musica) { this.musica = c.createGain(); this.musica.gain.value = this.volMus === undefined ? 0.6 : this.volMus; this.musica.connect(this.sal); }      // la música va aparte de los efectos: no la tapa el golpe y tiene su volumen
      const ri = c.createBuffer(2, sr * 2.2, sr);                                   // respuesta de una nave de hormigón y acero: ruido que decae, con ecos tempranos
      for (let ch = 0; ch < 2; ch++) { const d = ri.getChannelData(ch); let lp = 0, gr = 0; for (let i = 0; i < d.length; i++) { const t = i / sr, w = Math.random() * 2 - 1; gr += (w - gr) * 0.03; lp += ((w - gr) - lp) * (0.6 - 0.48 * Math.min(1, t / 1.2)); d[i] = lp * Math.pow(1 - t / 2.2, 2.6) * 1.3; }      // sin graves, que si no cada sonido deja un rumor debajo, y cada vez más apagada
        for (const e of [0.019, 0.037, 0.061, 0.083]) { const k = Math.floor((e + ch * 0.004) * sr); d[k] += 0.7 * (ch ? 1 : -1); } }
      const conv = c.createConvolver(); conv.buffer = ri; this.rev = c.createGain(); this.rev.gain.value = 1; const rg = c.createGain(); rg.gain.value = 0.36; this.rev.connect(conv).connect(rg).connect(this.tapa);
      const mk = (seg, f) => { const b = c.createBuffer(1, sr * seg, sr), d = b.getChannelData(0); f(d); let mx = 0; for (let i = 0; i < d.length; i++) mx = Math.max(mx, Math.abs(d[i])); for (let i = 0; i < d.length; i++) d[i] *= 0.9 / mx; return b; };
      this.b = {
        blanco: mk(2, d => { for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }),
        rosa: mk(2, d => { let a0 = 0, a1 = 0, a2 = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; a0 = 0.997 * a0 + 0.03 * w; a1 = 0.985 * a1 + 0.05 * w; a2 = 0.95 * a2 + 0.08 * w; d[i] = (a0 + a1 + a2) * 2.2; } }),
        crepita: mk(2, d => { let i = 0; while (i < d.length) { i += Math.floor(40 + Math.pow(Math.random(), 3) * 2600); const n = Math.floor(20 + Math.random() * 180), a = 0.25 + Math.random() * 0.75; for (let k = 0; k < n && i + k < d.length; k++) d[i + k] += (Math.random() * 2 - 1) * a * Math.pow(1 - k / n, 2); } }),     // chasquidos sueltos: la textura de todo lo eléctrico
        fuego: mk(4, d => { let lp = 0, i = 0; for (let k = 0; k < d.length; k++) { lp += ((Math.random() * 2 - 1) - lp) * 0.02; d[k] = lp * 1.4; } while (i < d.length) { i += Math.floor(600 + Math.pow(Math.random(), 2) * 9000); const n = Math.floor(30 + Math.random() * 260), a = 0.2 + Math.random() * 0.8; for (let k = 0; k < n && i + k < d.length; k++) d[i + k] += (Math.random() * 2 - 1) * a * Math.pow(1 - k / n, 3); } }),
      };
      const cs = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; cs[i] = Math.tanh(x * 3.2); } this.curva = cs;
      this.amb = c.createGain(); this.amb.gain.value = 1; const ka = c.createGain(); ka.gain.value = NIVEL.ambiente; this.amb.connect(ka).connect(this.m);            // ambiente: zumbido de la sala, la red a 50 Hz y el fuego de abajo
      const lazo = (buf, tipo, f, vol) => { const s2 = c.createBufferSource(); s2.buffer = buf; s2.loop = true; const fl = c.createBiquadFilter(); fl.type = tipo; fl.frequency.value = f; const g = c.createGain(); g.gain.value = vol; s2.connect(fl).connect(g).connect(this.amb); s2.start(); };
      lazo(this.b.rosa, 'lowpass', 170, 0.2); lazo(this.b.fuego, 'bandpass', 1400, 0.11);
      for (const [f, v] of [[50, 0.03], [100, 0.016], [150, 0.008]]) { const o = c.createOscillator(); o.frequency.value = f; const g = c.createGain(); g.gain.value = v; o.connect(g).connect(this.amb); o.start(); }
    } catch (e) { this.c = null; }
  }
  // ----- la música. Todo sintetizado, por capas que entran y salen con la sigma. Re menor, 96 pulsos por minuto -----
  // Capas: 0 colchón de acordes (siempre), 1 bajo en corcheas (desde 1 sigma o la oleada 2), 2 arpegio (desde 2 sigma),
  // 3 batería (desde 3 sigma o con el jefe), 4 tensión aguda (solo con el jefe). En la calma y la elección queda solo el colchón.
  musModo(modo, sigma, jefe) { const c = this.c; if (!c || !this.musica) return; this.mModo = modo; const g = [0, 0, 0, 0, 0];
    if (modo === 'menu') { g[0] = 0.9; g[2] = 0.35; } else if (modo === 'calma') { g[0] = 0.8; } else if (modo === 'juego') { g[0] = 0.7; g[1] = sigma >= 1 || jefe ? 0.8 : 0.25; g[2] = sigma >= 2 || jefe ? 0.7 : 0; g[3] = sigma >= 3 || jefe ? 0.75 : 0; g[4] = jefe ? 0.6 : 0; }
    if (!this.capas) { this.capas = g.map(() => { const n = c.createGain(); n.gain.value = 0; n.connect(this.musica); return n; }); this.mT = c.currentTime + 0.1; this.mPaso = 0; }
    const t = c.currentTime; this.capas.forEach((n, i) => { if (Math.abs((this.mG ? this.mG[i] : -1) - g[i]) > 0.01) { n.gain.cancelScheduledValues(t); n.gain.setTargetAtTime(g[i], t, 0.9); } }); this.mG = g;
    if (modo === 'nada') return; if (this.mT < t) this.mT = t + 0.05; while (this.mT < t + 0.25) { this.musNota(this.mPaso, this.mT); this.mPaso++; this.mT += 60 / 96 / 4; } }
  musNota(p, t) { const c = this.c, s16 = p % 16, comp = Math.floor(p / 16) % 4, menu = this.mModo === 'menu';
    const ACORDES = menu ? [[50, 53, 57, 62], [46, 50, 53, 58], [48, 52, 55, 60], [45, 49, 52, 57]] : [[50, 53, 57, 60], [46, 50, 53, 57], [41, 45, 48, 53], [48, 52, 55, 59]], A = ACORDES[comp], hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const voz = (capa, n, dur, tipo, vol, f0, f1, at) => { const o = c.createOscillator(), g = c.createGain(), fl = c.createBiquadFilter(); o.type = tipo; o.frequency.value = hz(n); fl.type = 'lowpass'; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (at || 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(fl).connect(g).connect(this.capas[capa]); o.start(t); o.stop(t + dur + 0.05); };
    if (s16 === 0) for (const n of A) { voz(0, n, 2.6, 'sawtooth', 0.028, 900, 400, 0.6); voz(0, n + 12, 2.6, 'triangle', 0.018, 1600, 700, 0.8); }      // colchón: el acorde de cada compás, abierto y oscuro
    if (s16 % 2 === 0) voz(1, A[0] - 12, 0.28, 'sawtooth', 0.095, 700, 160);      // bajo en corcheas
    if (this.mG[2] > 0) { const n = A[[0, 1, 2, 3, 2, 1][s16 % 6] % 4] + 12 * (s16 % 8 < 4 ? 1 : 2); voz(2, n, 0.16, 'square', 0.022, 3200, 900); }      // arpegio
    if (this.mG[3] > 0) { const ruido = (dur, vol, f, tipo) => { const b = this.b.blanco, sr = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain(); sr.buffer = b; fl.type = tipo; fl.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); sr.connect(fl).connect(g).connect(this.capas[3]); sr.start(t, Math.random()); sr.stop(t + dur + 0.02); };
      if (s16 % 8 === 0) { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18); g.gain.setValueAtTime(0.32, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.22); o.connect(g).connect(this.capas[3]); o.start(t); o.stop(t + 0.25); }      // bombo
      if (s16 % 8 === 4) ruido(0.16, 0.12, 1800, 'bandpass');      // caja
      if (s16 % 2 === 1) ruido(0.04, 0.05, 7000, 'highpass'); }      // charles
    if (this.mG[4] > 0 && s16 === 0) { voz(4, A[0] + 25, 2.4, 'sawtooth', 0.01, 5000, 2200, 1.2); voz(4, A[0] + 26, 2.4, 'sawtooth', 0.008, 5000, 2200, 1.2); }      // tensión: dos notas agudas que rozan
  }
  puede(id, seg) { const t = this.c ? this.c.currentTime : 0; if (t - (this.ult[id] || -9) < seg) return false; this.ult[id] = t; return true; }
  var(k) { return 1 + (Math.random() - 0.5) * (k || 0.12); }
  pan(x, y) { return x === undefined ? 0 : panDe(x, y); }
  sale(nodo, pan, rev) { const c = this.c; let n = nodo; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan || 0, -1, 1); nodo.connect(p); n = p; } n.connect(this.m); if (rev) { const g = c.createGain(); g.gain.value = rev; n.connect(g).connect(this.rev); } return n; }
  // un tono: o.f puede ser [f0, f1] o una lista de frecuencias que recorre a saltos
  tono(o) { const c = this.c; if (!c || (this.voces || 0) > 48) return; this.voces = (this.voces || 0) + 1; const t = c.currentTime + (o.ret || 0), os = c.createOscillator(), g = c.createGain(), d = o.dur; os.type = o.tipo || 'sine';
    if (o.f.length > 2) os.frequency.setValueCurveAtTime(new Float32Array(o.f), t, d); else { os.frequency.setValueAtTime(o.f[0], t); os.frequency.exponentialRampToValueAtTime(Math.max(20, o.f[1]), t + d); }
    if (o.vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg).connect(os.frequency); l.start(t); l.stop(t + d + 0.05); }
    const at = o.at || 0.004; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol * this.g, t + at); if (o.sos) g.gain.exponentialRampToValueAtTime(o.vol * this.g * 0.7, t + Math.max(at + 0.002, d * o.sos)); g.gain.exponentialRampToValueAtTime(0.0006, t + d);
    let n = os; if (o.sucio) { const w = c.createWaveShaper(); w.curve = this.curva; os.connect(w); n = w; } if (o.lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(o.lp[0], t); f.frequency.exponentialRampToValueAtTime(o.lp[1], t + d); n.connect(f); n = f; }
    if (o.trem) { const l = c.createOscillator(), lg = c.createGain(), tg = c.createGain(); l.frequency.value = o.trem; lg.gain.value = 0.5; tg.gain.value = 0.5; l.connect(lg).connect(tg.gain); n.connect(tg); n = tg; l.start(t); l.stop(t + d + 0.05); }
    n.connect(g); this.sale(g, o.pan, o.rev); os.onended = () => { this.voces--; }; os.start(t); os.stop(t + d + 0.05); }      // límite de voces: con muchas cosas a la vez no se amontona
  ruido(o) { const c = this.c; if (!c || (this.voces || 0) > 48) return; this.voces = (this.voces || 0) + 1; const t = c.currentTime + (o.ret || 0), s = c.createBufferSource(), d = o.dur; s.buffer = this.b[o.buf || 'blanco']; s.loop = true; s.playbackRate.value = o.vel || 1;
    const f = c.createBiquadFilter(); f.type = o.tipo || 'bandpass'; f.Q.value = o.q || 1; f.frequency.setValueAtTime(o.f[0], t); if (o.f.length === 3) { f.frequency.exponentialRampToValueAtTime(o.f[1], t + d * 0.45); f.frequency.exponentialRampToValueAtTime(o.f[2], t + d); } else f.frequency.exponentialRampToValueAtTime(Math.max(30, o.f[1]), t + d);
    const g = c.createGain(), at = o.at || 0.003; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol * this.g, t + at); if (o.sos) g.gain.exponentialRampToValueAtTime(o.vol * this.g * 0.7, t + Math.max(at + 0.002, d * o.sos)); g.gain.exponentialRampToValueAtTime(0.0006, t + d);
    s.connect(f).connect(g); this.sale(g, o.pan, o.rev); s.onended = () => { this.voces--; }; s.start(t, Math.random() * 1.5); s.stop(t + d + 0.05); }
  // desgarro eléctrico: una sierra que salta de tono al azar y se ensucia. Es el cuerpo de un rayo.
  zap(dur, vol, alto, bajo, pan, rev, ret) { const n = Math.max(6, Math.round(dur * 90)), f = []; for (let i = 0; i < n; i++) { const u = i / (n - 1); f.push((alto + (bajo - alto) * u) * (0.45 + Math.random() * 1.1)); }
    this.tono({ f, dur, tipo: 'sawtooth', vol, sucio: true, pan, rev, ret }); }
  granos(n, dur, vol, f0, f1, pan, rev, ret) { for (let i = 0; i < n; i++) { const fq = f0 + Math.random() * (f1 - f0); this.ruido({ dur: 0.03 + Math.random() * 0.07, vol: vol * (0.4 + Math.random() * 0.6), f: [fq, fq * 0.5], q: 1.5, pan: (pan || 0) + (Math.random() - 0.5) * 0.5, rev, ret: (ret || 0) + Math.random() * dur }); } }
  // ----- el físico -----
  tiro(k) { const v = this.var(0.1);
    if (k === 0) { this.tono({ f: [1250 * v, 300 * v], dur: 0.07, tipo: 'square', vol: 0.06, lp: [6000, 1200] }); this.tono({ f: [2500 * v, 1300 * v], dur: 0.035, vol: 0.04 }); this.ruido({ dur: 0.02, vol: 0.09, f: [6000, 4000], tipo: 'highpass' }); }
    else if (k === 1) { this.ruido({ dur: 0.11, vol: 0.2, f: [400, 2600], q: 2.5, buf: 'rosa', at: 0.02, sos: 0.65 }); this.ruido({ dur: 0.035, vol: 0.5, f: [5200, 3000], tipo: 'highpass', ret: 0.075, rev: 0.5 }); this.ruido({ dur: 0.03, vol: 0.18, f: [4800, 2800], tipo: 'highpass', ret: 0.15, rev: 0.6 });
      this.tono({ f: [170 * v, 55], dur: 0.14, tipo: 'sawtooth', vol: 0.16, lp: [900, 200], ret: 0.07 }); this.ruido({ dur: 0.14, vol: 0.2, f: [2600, 900], buf: 'crepita', sos: 0.4, ret: 0.08 }); }
    else { this.tono({ f: [150 * v, 58], dur: 0.34, vol: 0.3, vib: [17, 14], rev: 0.4 }); this.tono({ f: [440 * v, 150], dur: 0.22, tipo: 'triangle', vol: 0.07, rev: 0.5 }); this.ruido({ dur: 0.2, vol: 0.06, f: [900, 300], buf: 'rosa' }); } }
  dash(dx) { const p = clamp(dx || 0, -1, 1) * 0.5;                                            // un golpe de aire que sube y cae, con un chasquido de la mochila al arrancar
    this.ruido({ dur: 0.3, vol: 0.34, f: [350, 3200, 500], q: 1.8, buf: 'rosa', at: 0.03, sos: 0.5, pan: p, rev: 0.25 }); this.ruido({ dur: 0.22, vol: 0.14, f: [2500, 7000, 3000], q: 3, at: 0.04, sos: 0.5, pan: p, rev: 0.3 });
    this.tono({ f: [420, 980, 300, 260], dur: 0.24, vol: 0.05, sos: 0.5, pan: p }); this.zap(0.05, 0.07, 2600, 900, p, 0.3); this.ruido({ dur: 0.07, vol: 0.14, f: [3500, 1500], buf: 'crepita', pan: p }); }
  pisada() { if (!this.puede('paso', 0.2)) return; const v = this.var(0.3); this.tono({ f: [1900 * v, 1500 * v], dur: 0.04, vol: 0.012 }); this.ruido({ dur: 0.05, vol: 0.05, f: [900, 300], tipo: 'lowpass', sos: 0.3 }); }
  dano() { const c = this.c; if (!c) return; this.tono({ f: [190, 55], dur: 0.3, tipo: 'square', vol: 0.22, sucio: true, lp: [2200, 300] }); this.ruido({ dur: 0.22, vol: 0.34, f: [1200, 200], buf: 'rosa' }); this.tono({ f: [70, 34], dur: 0.35, vol: 0.4 });
    const t = c.currentTime; this.tapa.frequency.cancelScheduledValues(t); this.tapa.frequency.setValueAtTime(500, t); this.tapa.frequency.exponentialRampToValueAtTime(18000, t + 0.7); }      // el golpe ensordece
  latido() { this.tono({ f: [62, 40], dur: 0.14, vol: 0.34 }); this.tono({ f: [58, 38], dur: 0.16, vol: 0.26, ret: 0.17 }); }
  quark(n) { const f = 880 * [1, 1.189, 1.335, 1.498, 1.782][n % 5]; this.tono({ f: [f, f * 1.01], dur: 0.16, vol: 0.09, rev: 0.4 }); this.tono({ f: [f * 1.5, f * 1.5], dur: 0.1, vol: 0.05, ret: 0.03, rev: 0.4 }); this.tono({ f: [f * 2, f * 2.02], dur: 0.2, vol: 0.025, ret: 0.05, rev: 0.6 }); }
  oleada() { [523, 659, 784, 1047].forEach((f, i) => this.tono({ f: [f, f], dur: 0.22, tipo: 'triangle', vol: 0.08, ret: i * 0.08, rev: 0.5 })); }
  fin() { [392, 311, 262, 196].forEach((f, i) => this.tono({ f: [f, f * 0.97], dur: 0.5, tipo: 'sawtooth', vol: 0.09, ret: i * 0.2, lp: [1800, 300], rev: 0.6 })); }
  // ----- impactos -----
  seco(x, y) { if (!this.puede('seco', 0.06)) return; const p = this.pan(x, y), v = this.var(0.15); this.ruido({ dur: 0.05, vol: 0.22, f: [520 * v, 180], q: 0.9, pan: p, buf: 'rosa' }); this.tono({ f: [110 * v, 60], dur: 0.06, tipo: 'sine', vol: 0.14, pan: p }); }      // golpe de materia: sordo y corto, sin brillo de fuerza
  impacto(mult, x, y) { const p = this.pan(x, y), v = this.var(0.2);
    if (mult <= 0) { if (this.puede('nada', 0.1)) { this.tono({ f: [1900, 1700], dur: 0.04, vol: 0.05, pan: p }); this.ruido({ dur: 0.06, vol: 0.2, f: [5000, 7000], q: 4, pan: p }); } return; }
    if (!this.puede('imp', 0.035)) return;
    this.ruido({ dur: 0.07, vol: 0.2 * Math.min(1.3, 0.6 + mult * 0.4), f: [1700 * v, 500], q: 1.4, pan: p, buf: mult < 1 ? 'rosa' : 'blanco' }); this.tono({ f: [320 * v, 120], dur: 0.07, tipo: 'triangle', vol: 0.09, pan: p });
    if (mult >= 2) { this.tono({ f: [1760 * v, 1760 * v], dur: 0.14, vol: 0.05, pan: p, rev: 0.4 }); this.tono({ f: [2637 * v, 2637 * v], dur: 0.1, vol: 0.03, pan: p, rev: 0.4 }); this.ruido({ dur: 0.06, vol: 0.14, f: [3200, 1200], buf: 'crepita', pan: p }); } }
  // firma de cada especie al caer: encima del golpe común, un rasgo que la distingue con los ojos cerrados
  firma(t, x, y) { const p = this.pan(x, y), v = this.var(0.08);
    if (t === 'chispa') this.ruido({ dur: 0.09, vol: 0.12, f: [6000, 2500], q: 3, buf: 'crepita', pan: p });
    else if (t === 'proton' || t === 'neutron') this.tono({ f: [t === 'proton' ? 98 * v : 82 * v, 40], dur: 0.32, vol: 0.16, pan: p, rev: 0.4 });
    else if (t === 'pion') this.tono({ f: [1500 * v, 2400 * v, 900 * v], dur: 0.12, tipo: 'triangle', vol: 0.05, pan: p });
    else if (t === 'kaon') { this.tono({ f: [700 * v, 700 * v], dur: 0.08, tipo: 'square', vol: 0.035, pan: p }); this.tono({ f: [1050 * v, 1050 * v], dur: 0.1, tipo: 'square', vol: 0.035, ret: 0.07, pan: p }); }
    else if (t === 'muon') this.tono({ f: [1320 * v, 1300 * v], dur: 0.5, tipo: 'sine', vol: 0.05, trem: 18, pan: p, rev: 0.7 });
    else if (t === 'neutrino') this.ruido({ dur: 0.4, vol: 0.08, f: [800, 5000], q: 6, at: 0.15, pan: p, rev: 0.8 }); }
  ui(fuerte) { if (!this.puede('ui', 0.05)) return; this.tono({ f: [fuerte ? 660 : 1180, fuerte ? 880 : 1180], dur: fuerte ? 0.14 : 0.05, tipo: 'triangle', vol: fuerte ? 0.07 : 0.04 }); if (fuerte) this.tono({ f: [1320, 1320], dur: 0.12, tipo: 'triangle', vol: 0.04, ret: 0.07 }); }      // toque de menú: un clic limpio. Jugar y firmar, dos notas que suben
  fuerza(i) { const f = [988, 523, 740][i] || 600; this.tono({ f: [f, f], dur: 0.07, tipo: i === 1 ? 'sawtooth' : i === 2 ? 'triangle' : 'square', vol: 0.045, lp: [3500, 1500] }); this.tono({ f: [f * 1.5, f * 1.5], dur: 0.06, vol: 0.03, ret: 0.05 }); }      // cambio de fuerza: tres timbres, uno por fuerza
  radio() { if (!this.puede('radio', 0.8)) return; this.ruido({ dur: 0.12, vol: 0.06, f: [1800, 1200], q: 2, buf: 'crepita', tipo: 'bandpass' }); this.tono({ f: [1700, 1700], dur: 0.05, tipo: 'square', vol: 0.03, ret: 0.1, lp: [3000, 3000] }); }      // entra Control por radio: un chasquido y un pitido corto
  conoce(nivel) { const base = [523, 659, 784][Math.max(0, Math.min(2, nivel - 1))]; [1, 1.25, 1.5, 2].slice(0, nivel + 1).forEach((k, i) => this.tono({ f: [base * k, base * k], dur: 0.3, tipo: 'triangle', vol: 0.06, ret: i * 0.08, rev: 0.7 })); }      // subes de nivel una ficha: visto, medido, analizado
  muerte(gordo, x, y) { const p = this.pan(x, y), v = this.var(0.2); this.tono({ f: [(gordo ? 210 : 640) * v, 38], dur: gordo ? 0.42 : 0.24, tipo: 'sawtooth', vol: 0.16, lp: [3000, 200], pan: p, rev: 0.3 });
    this.ruido({ dur: gordo ? 0.4 : 0.2, vol: 0.34, f: [gordo ? 700 : 2200, 70], tipo: 'lowpass', pan: p, rev: 0.3 }); this.granos(gordo ? 9 : 4, 0.3, 0.2, 500, 2600, p, 0.3, 0.04); if (gordo) this.tono({ f: [85, 30], dur: 0.4, vol: 0.4, pan: p }); }
  // ----- la máquina -----
  aviso(x, y) { const p = this.pan(x, y); this.tono({ f: [880, 880], dur: 0.06, vol: 0.05, pan: p, rev: 0.5 }); this.tono({ f: [1320, 1320], dur: 0.09, vol: 0.05, ret: 0.07, pan: p, rev: 0.5 }); }
  hazCarga(dur, x, y) { const p = this.pan(x, y); this.tono({ f: [55, 230], dur, tipo: 'sawtooth', vol: 0.07, lp: [200, 2600], at: dur * 0.6, pan: p, rev: 0.3 }); this.ruido({ dur, vol: 0.16, f: [600, 5000], q: 2, buf: 'crepita', at: dur * 0.7, sos: 0.92, pan: p });
    let t = 0, paso = dur / 5; while (t < dur - 0.03) { this.tono({ f: [1500, 1500], dur: 0.025, vol: 0.03, ret: t, pan: p }); paso *= 0.78; t += Math.max(0.04, paso); } }       // el tic se acelera
  hazOn(dur, x, y) { const p = this.pan(x, y), v = this.var(0.08);                             // chasquido de encendido, zumbido sostenido que tiembla y caída al apagarse
    this.ruido({ dur: 0.012, vol: 0.5, f: [7000, 5000], tipo: 'highpass', pan: p }); this.zap(0.16, 0.16, 3200, 500, p, 0.5); this.ruido({ dur: 0.3, vol: 0.3, f: [3400, 800], buf: 'crepita', pan: p, rev: 0.4 });
    for (const [f, vol] of [[110 * v, 0.1], [111.3 * v, 0.1], [220 * v, 0.05]]) this.tono({ f: [f, f, f, f, f, f, f * 0.8, f * 0.35], dur: dur + 0.25, tipo: 'sawtooth', vol, lp: [2400, 500], trem: 43, at: 0.03, sos: 0.85, pan: p, rev: 0.25 });
    this.ruido({ dur: dur + 0.15, vol: 0.3, f: [2600, 2000], q: 2, buf: 'crepita', vel: 1.4, sos: 0.85, pan: p }); this.tono({ f: [55 * v, 50 * v], dur: dur + 0.2, vol: 0.2, sos: 0.8, pan: p }); }
  choque(x, y) { const c = this.c; if (!c) return; const p = this.pan(x, y) * 0.6;              // golpe grave, estallido, cristal y cola eléctrica. El ambiente se aparta
    this.tono({ f: [95, 23], dur: 1.2, vol: 0.9, pan: p }); this.ruido({ dur: 1.0, vol: 0.8, f: [1400, 50], tipo: 'lowpass', pan: p, rev: 0.5 }); this.ruido({ dur: 0.014, vol: 0.9, f: [8000, 5000], tipo: 'highpass', pan: p });
    this.zap(0.3, 0.2, 4200, 300, p, 0.6); this.ruido({ dur: 0.8, vol: 0.45, f: [4200, 900], buf: 'crepita', sos: 0.35, pan: p, rev: 0.6, ret: 0.03 });
    for (let i = 0; i < 12; i++) { const f = 1800 + Math.random() * 5600; this.tono({ f: [f, f * 0.985], dur: 0.12 + Math.random() * 0.3, vol: 0.035, ret: 0.02 + Math.random() * 0.3, pan: p + (Math.random() - 0.5) * 0.8, rev: 0.8 }); }      // el cristal canta
    const t = c.currentTime; this.amb.gain.cancelScheduledValues(t); this.amb.gain.setValueAtTime(0.15, t); this.amb.gain.linearRampToValueAtTime(1, t + 1.6); }
  rayo(x, y, k) { if (!this.puede('rayo', 0.05)) return; const p = this.pan(x, y), v = this.var(0.25), g = k || 1;      // chasquido, desgarro, crepitar y un golpe sordo debajo
    this.ruido({ dur: 0.01, vol: 0.6 * g, f: [8000, 6000], tipo: 'highpass', pan: p }); this.zap(0.2, 0.2 * g, 3800 * v, 420, p, 0.55); this.ruido({ dur: 0.36, vol: 0.5 * g, f: [3600 * v, 1100], q: 1.2, buf: 'crepita', sos: 0.35, pan: p, rev: 0.5 });
    this.ruido({ dur: 0.16, vol: 0.2 * g, f: [900, 200], buf: 'rosa', pan: p }); this.tono({ f: [190 * v, 46], dur: 0.16, vol: 0.3 * g, pan: p }); this.ruido({ dur: 0.55, vol: 0.16 * g, f: [2400, 700], buf: 'crepita', vel: 0.7, sos: 0.4, pan: p, rev: 0.7, ret: 0.12 }); }
  chisporroteo(x, y, k) { if (!this.puede('chis', 0.11)) return; const p = this.pan(x, y); this.ruido({ dur: 0.1 + Math.random() * 0.1, vol: 0.07 * (k || 1), f: [3000 + Math.random() * 3000, 1500], q: 1.2, buf: 'crepita', vel: 0.8 + Math.random() * 0.8, sos: 0.7, pan: p }); }
  // ----- monstruos -----
  carga(dur, x, y) { const p = this.pan(x, y), v = this.var(); this.tono({ f: [95 * v, 560 * v], dur, tipo: 'sawtooth', vol: 0.07, sucio: true, lp: [500, 4200], trem: 34, at: dur * 0.5, pan: p }); this.ruido({ dur, vol: 0.3, f: [1500, 5200], q: 1.5, buf: 'crepita', at: dur * 0.6, sos: 0.9, pan: p }); }
  golpe(x, y) { const p = this.pan(x, y); this.tono({ f: [100, 27], dur: 0.6, vol: 0.7, pan: p }); this.ruido({ dur: 0.5, vol: 0.5, f: [900, 50], tipo: 'lowpass', pan: p, rev: 0.4 }); this.zap(0.26, 0.2, 3400, 320, p, 0.5);
    this.ruido({ dur: 0.5, vol: 0.5, f: [3800, 900], buf: 'crepita', sos: 0.35, pan: p, rev: 0.5 }); this.ruido({ dur: 0.012, vol: 0.6, f: [7000, 5000], tipo: 'highpass', pan: p }); }
  salto(x, y) { const p = this.pan(x, y), v = this.var(); this.tono({ f: [62 * v, 150 * v], dur: 0.32, tipo: 'sawtooth', vol: 0.16, sucio: true, lp: [300, 1100], at: 0.05, sos: 0.6, pan: p }); this.ruido({ dur: 0.32, vol: 0.18, f: [250, 1800], q: 1.5, buf: 'rosa', at: 0.08, sos: 0.6, pan: p }); }
  aterriza(x, y) { const p = this.pan(x, y); this.tono({ f: [68, 21], dur: 0.7, vol: 0.9, pan: p }); this.ruido({ dur: 0.6, vol: 0.7, f: [520, 40], tipo: 'lowpass', pan: p, rev: 0.5 }); this.granos(10, 0.45, 0.3, 200, 1200, p, 0.4, 0.05);
    for (let i = 0; i < 7; i++) this.ruido({ dur: 0.012, vol: 0.2, f: [6000 + Math.random() * 3000, 5000], tipo: 'highpass', ret: 0.03 + Math.random() * 0.35, pan: p + (Math.random() - 0.5) * 0.6, rev: 0.6 }); }       // el cristal cruje
  silbido(x, y) { const p = this.pan(x, y), v = this.var(); this.tono({ f: [1700 * v, 3300 * v, 2600 * v, 900 * v], dur: 0.5, vol: 0.06, vib: [34, 160], at: 0.08, sos: 0.65, pan: p, rev: 0.5 }); this.ruido({ dur: 0.45, vol: 0.12, f: [900, 4200, 1200], q: 4, at: 0.1, sos: 0.6, pan: p }); }
  toque(x, y) { const p = this.pan(x, y); for (const [f, r] of [[311, 0], [466, 0.02], [622, 0.04], [933, 0.06]]) this.tono({ f: [f, f * 1.03], dur: 0.45, vol: 0.06, trem: 11, at: 0.12, ret: r, pan: p, rev: 0.9 }); this.ruido({ dur: 0.3, vol: 0.07, f: [500, 3000], q: 5, at: 0.2, pan: p, rev: 0.8 }); }
  // ----- la débil, las cuerdas y el experimento -----
  cambia(x, y) { const p = this.pan(x, y), v = this.var(0.1);                                       // cambio de identidad: dos tonos que se cruzan, uno baja y otro sube
    this.tono({ f: [740 * v, 370 * v], dur: 0.34, vol: 0.12, sos: 0.5, pan: p, rev: 0.6 }); this.tono({ f: [277 * v, 554 * v], dur: 0.34, tipo: 'triangle', vol: 0.12, sos: 0.5, pan: p, rev: 0.6 });
    this.ruido({ dur: 0.3, vol: 0.1, f: [600, 5000, 900], q: 5, at: 0.1, sos: 0.5, pan: p, rev: 0.6 }); this.tono({ f: [1480 * v, 1480 * v], dur: 0.12, vol: 0.05, ret: 0.24, pan: p, rev: 0.8 }); }
  decae(x, y) { const p = this.pan(x, y), v = this.var(0.15);                                        // una campana que cae y se parte
    for (const [f, r] of [[988, 0], [659, 0.05], [440, 0.1]]) this.tono({ f: [f * v, f * v * 0.94], dur: 0.5, vol: 0.09, vib: [9, 6], ret: r, pan: p + (r - 0.05) * 6, rev: 0.9 });
    this.ruido({ dur: 0.05, vol: 0.3, f: [3000, 900], q: 1, pan: p }); this.ruido({ dur: 0.4, vol: 0.12, f: [2400, 500], buf: 'crepita', sos: 0.3, pan: p, rev: 0.7 }); this.tono({ f: [150, 60], dur: 0.2, vol: 0.2, pan: p }); }
  gamma(x, y) { const p = this.pan(x, y);                                                            // dos fotones: un latigazo de luz, agudo y limpio
    this.ruido({ dur: 0.012, vol: 0.5, f: [9000, 7000], tipo: 'highpass', pan: p }); this.tono({ f: [2400, 5200], dur: 0.12, vol: 0.1, pan: p - 0.4, rev: 0.7 }); this.tono({ f: [2400, 5200], dur: 0.12, vol: 0.1, pan: p + 0.4, rev: 0.7 });
    this.tono({ f: [1760, 1760], dur: 0.3, vol: 0.07, pan: p, rev: 0.9 }); this.ruido({ dur: 0.2, vol: 0.14, f: [6000, 2500], q: 2, pan: p, rev: 0.6 }); }
  vuelve(x, y) { const p = this.pan(x, y);                                                           // las cuerdas se encogen de golpe y el hadrón se cierra
    this.ruido({ dur: 0.3, vol: 0.2, f: [300, 2600], q: 3, buf: 'rosa', at: 0.24, pan: p }); this.tono({ f: [110, 440], dur: 0.3, tipo: 'sawtooth', vol: 0.08, lp: [400, 3000], at: 0.24, pan: p });
    this.tono({ f: [90, 40], dur: 0.3, vol: 0.4, ret: 0.28, pan: p }); this.ruido({ dur: 0.2, vol: 0.3, f: [900, 100], tipo: 'lowpass', ret: 0.28, pan: p, rev: 0.4 }); this.tono({ f: [330, 327], dur: 0.25, tipo: 'triangle', vol: 0.1, ret: 0.28, pan: p, rev: 0.6 }); }
  mejora(x, y) { const p = this.pan(x, y);                                                           // una pieza que encaja: golpe de metal, zumbido que arranca y tres notas
    this.ruido({ dur: 0.1, vol: 0.4, f: [1500, 200], tipo: 'lowpass', pan: p }); this.tono({ f: [180, 175], dur: 0.12, tipo: 'square', vol: 0.1, lp: [900, 300], pan: p });
    this.tono({ f: [80, 160], dur: 0.6, tipo: 'sawtooth', vol: 0.07, lp: [300, 1800], at: 0.3, sos: 0.7, pan: p, rev: 0.4 }); [523, 784, 1047].forEach((f, i) => this.tono({ f: [f, f], dur: 0.3, tipo: 'triangle', vol: 0.1, ret: 0.1 + i * 0.07, pan: p, rev: 0.7 })); }
  embiste(x, y) { const p = this.pan(x, y), v = this.var();                                          // algo pesado que pasa de largo
    this.ruido({ dur: 0.6, vol: 0.3, f: [200, 1700, 260], q: 1.4, buf: 'rosa', at: 0.12, sos: 0.6, pan: p }); this.tono({ f: [70 * v, 170 * v, 150 * v, 60 * v], dur: 0.6, tipo: 'sawtooth', vol: 0.14, sucio: true, lp: [500, 1400], at: 0.1, sos: 0.6, pan: p });
    this.ruido({ dur: 0.5, vol: 0.14, f: [2800, 1500], buf: 'crepita', sos: 0.7, pan: p }); }
  listo() { [784, 1175, 1568].forEach((f, i) => { this.tono({ f: [f, f], dur: 0.22, vol: 0.09, ret: i * 0.07, rev: 0.6 }); }); this.ruido({ dur: 0.3, vol: 0.03, f: [3000, 6000], q: 2, ret: 0.14 }); }
  hito() { [1047, 1568].forEach((f, i) => { this.tono({ f: [f, f], dur: 0.5, vol: 0.1, ret: i * 0.12, rev: 0.9 }); this.tono({ f: [f * 2, f * 2], dur: 0.3, vol: 0.03, ret: i * 0.12, rev: 0.9 }); }); }
  victoria() { const c = this.c; if (!c) return; [[262, 330, 392], [294, 370, 440], [330, 415, 494], [392, 494, 587, 784]].forEach((ac, i) => ac.forEach((f) => { this.tono({ f: [f, f], dur: i === 3 ? 2.2 : 0.5, tipo: 'triangle', vol: 0.07, ret: i * 0.38, sos: 0.6, rev: 0.8 }); this.tono({ f: [f * 2, f * 2], dur: i === 3 ? 2 : 0.4, vol: 0.025, ret: i * 0.38, sos: 0.5, rev: 0.9 }); }));
    this.ruido({ dur: 2.4, vol: 0.1, f: [3000, 9000], q: 1, buf: 'crepita', at: 1.2, sos: 0.8, ret: 1.1, rev: 0.8 }); const t = c.currentTime; this.amb.gain.cancelScheduledValues(t); this.amb.gain.setValueAtTime(this.amb.gain.value, t); this.amb.gain.linearRampToValueAtTime(0.25, t + 1.5); }
laser() { if (!this.puede('laser', 0.3)) return; const v = this.var(0.04); this.tono({ f: [660 * v, 660 * v], dur: 0.42, tipo: 'sawtooth', vol: 0.05, lp: [3000, 2200], trem: 70, at: 0.03, sos: 0.85 }); this.tono({ f: [1320 * v, 1326 * v], dur: 0.42, vol: 0.03, at: 0.03, sos: 0.85 }); this.ruido({ dur: 0.42, vol: 0.05, f: [5000, 4200], q: 3, buf: 'crepita', vel: 1.5, at: 0.03, sos: 0.85 }); }
  campo(dur) { const d = dur || 6; this.tono({ f: [60, 110, 110, 110, 110, 110, 110, 70], dur: d, tipo: 'sawtooth', vol: 0.08, lp: [300, 900], trem: 50, at: 0.4, sos: 0.9, rev: 0.4 }); this.tono({ f: [220, 440], dur: 0.6, vol: 0.08, rev: 0.7 });
    this.ruido({ dur: d, vol: 0.05, f: [1800, 2400], q: 6, at: 0.5, sos: 0.9 }); this.tono({ f: [880, 884], dur: d, vol: 0.02, trem: 7, at: 0.5, sos: 0.9, rev: 0.6 }); }
  colimador(x, y) { const p = this.pan(x, y);                                                         // dos losas que se cierran: arrastre, portazo y metal que canta
    this.ruido({ dur: 0.5, vol: 0.2, f: [200, 900], q: 2, buf: 'rosa', at: 0.3, sos: 0.8, pan: p }); this.tono({ f: [50, 90], dur: 0.5, tipo: 'sawtooth', vol: 0.1, lp: [200, 700], at: 0.3, sos: 0.8, pan: p });
    this.tono({ f: [80, 26], dur: 0.6, vol: 0.9, ret: 0.5, pan: p }); this.ruido({ dur: 0.4, vol: 0.7, f: [1400, 60], tipo: 'lowpass', ret: 0.5, pan: p, rev: 0.5 }); this.ruido({ dur: 0.014, vol: 0.7, f: [7000, 4000], tipo: 'highpass', ret: 0.5, pan: p });
    for (const f of [523, 1187, 1870, 2749]) this.tono({ f: [f, f * 0.995], dur: 0.9, vol: 0.05, ret: 0.5, pan: p, rev: 0.9 }); }
  descarga(dur, x, y) { const p = this.pan(x, y); this.tono({ f: [220, 880], dur, tipo: 'triangle', vol: 0.12, at: dur * 0.8, sos: 0.95, pan: p, rev: 0.4 }); this.tono({ f: [330, 1320], dur, tipo: 'sawtooth', vol: 0.04, lp: [800, 5000], at: dur * 0.8, sos: 0.95, pan: p }); [523, 659, 784, 1047].forEach((f, i) => this.tono({ f: [f, f], dur: 0.12, tipo: 'triangle', vol: 0.06, ret: dur * (0.2 + i * 0.2), pan: p, rev: 0.5 })); }
  captura(x, y) { const p = this.pan(x, y); this.tono({ f: [660, 660], dur: 0.12, tipo: 'triangle', vol: 0.1, pan: p, rev: 0.5 }); this.tono({ f: [440, 440], dur: 0.2, tipo: 'triangle', vol: 0.1, ret: 0.12, pan: p, rev: 0.6 }); this.ruido({ dur: 0.2, vol: 0.12, f: [3000, 600], q: 3, pan: p }); }      // dos notas que bajan: dos cosas se juntan en una
  pareja(x, y) { const p = this.pan(x, y); [392, 523, 659].forEach((f, i) => this.tono({ f: [f, f * 1.01], dur: 0.16, vol: 0.08, ret: i * 0.05, pan: p, rev: 0.6 })); }      // acorde corto que sube: el par del W cerrado
  nopuede(x, y) { if (!this.puede('nopuede', 0.4)) return; const p = this.pan(x, y); this.tono({ f: [330, 330], dur: 0.07, tipo: 'square', vol: 0.05, lp: [1600, 900], pan: p }); this.tono({ f: [247, 247], dur: 0.11, tipo: 'square', vol: 0.05, lp: [1600, 900], ret: 0.09, pan: p }); }      // dos notas que bajan, secas: no se puede
  tunel() { this.ruido({ dur: 0.16, vol: 0.3, f: [6000, 400], q: 3, at: 0.01 }); this.tono({ f: [1400, 180], dur: 0.14, vol: 0.14 }); this.tono({ f: [180, 1400], dur: 0.16, vol: 0.14, ret: 0.12, rev: 0.6 }); this.ruido({ dur: 0.2, vol: 0.2, f: [400, 5000], q: 3, at: 0.12, ret: 0.1, rev: 0.5 }); this.tono({ f: [70, 40], dur: 0.12, vol: 0.4, ret: 0.14 }); }
    silencio(si) { this.mudo = si; if (this.c) this.sal.gain.value = si ? 0 : 1; }
}
// Nivel de cada sonido. No está puesto a oído: sale de renderizar cada uno sin altavoz (sonido.mjs) y escalar hasta el pico que le toca en la mezcla.
const NIVEL = {ambiente: 0.361, tiro: [1.3, 0.82, 0.8], dash: 2.63, pisada: 1.5, dano: 1.16, latido: 1.16, quark: 2.06, oleada: 2.62, fin: 2.93, impacto: 1.33, muerte: 1.1, aviso: 3.06, hazCarga: 2.21, hazOn: 0.75, choque: 0.77, rayo: 0.81, chisporroteo: 6.0, carga: 2.63, golpe: 0.77, salto: 1.4, aterriza: 0.86, silbido: 2.21, toque: 3.05, cambia: 1.22, decae: 0.95, gamma: 0.87, vuelve: 1.09, mejora: 2.38, embiste: 2.11, hito: 1.96, victoria: 1.28, laser: 2, listo: 1, campo: 3.38, colimador: 0.76, tunel: 1.03, nopuede: 1.5, captura: 1.4, pareja: 1.6, descarga: 1.6};
for (const k in NIVEL) { const f = Sonido.prototype[k]; if (!f) continue; Sonido.prototype[k] = function (...a) { if (!this.c) return; const n = NIVEL[k]; this.g = Array.isArray(n) ? n[a[0]] : n; f.apply(this, a); this.g = 1; }; }
// ---------- partículas y efectos ----------
function chispas(mx, my, n, col0, col1, vmin, vmax, ang, abre, g, vida, tam) { for (let i = 0; i < n; i++) { const a = ang + (azarV() - 0.5) * 2 * abre, v = entV(vmin, vmax); G.part.push({ x: mx, y: my, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.85, g: g, v: vida * entV(0.55, 1), t: 0, c0: col0, c1: col1, tam: tam || 1 }); } }
const efecto = (o) => { o.t0 = G.t; G.fx.push(o); };
function texto(x, y, txt, col) { G.textos.push({ x, y, txt, col, t0: G.t }); }
// Los números de daño se suman por blanco y nunca hay más de cuatro a la vez.
function numero(m, d, col) { const prev = m.num && G.textos.includes(m.num) && G.t - m.num.t0 < 0.35 ? m.num : null; if (prev) { prev.n += d; prev.txt = String(Math.round(prev.n)); prev.t0 = G.t; prev.x = m.x; prev.y = m.y; prev.col = col; return; }
  m.num = { x: m.x, y: m.y, n: d, txt: String(Math.round(d)), col, t0: G.t }; G.textos.push(m.num); const nums = G.textos.filter(q => q.n !== undefined); if (nums.length > 4) G.textos.splice(G.textos.indexOf(nums[0]), 1); }
function tiembla(a) { G.tiemblo = Math.max(G.tiemblo, a); }
// Un relámpago: línea quebrada que se rehace varias veces por segundo, con ramas. Nada de trazos fijos.
function relampago(x0, y0, x1, y1, sem, quiebro, ancho, col, al, ramas, brillo) {
  const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(3, Math.round(L / 7)); let px = x0, py = y0; const nx = -(y1 - y0) / (L || 1), ny = (x1 - x0) / (L || 1);
  for (let i = 1; i <= n; i++) { const u = i / n, j = i < n ? (h1(sem + i * 1.7, 3) - 0.5) * 2 * quiebro * Math.sqrt(Math.sin(Math.PI * u)) * (i % 2 ? 1 : -0.6) : 0;
    const qx = x0 + (x1 - x0) * u + nx * j, qy = y0 + (y1 - y0) * u + ny * j; PIN.linea(px, py, qx, qy, ancho, col, al, brillo);
    if (ramas && i > 1 && i < n && h1(sem + i, 9) < ramas) { const a = Math.atan2(qy - py, qx - px) + (h1(sem + i, 5) - 0.5) * 2.4, l = 4 + h1(sem + i, 6) * 9; const mxx = qx + Math.cos(a) * l * 0.5 + (h1(sem + i, 7) - 0.5) * 3, myy = qy + Math.sin(a) * l * 0.5 + (h1(sem + i, 8) - 0.5) * 3;
      PIN.linea(qx, qy, mxx, myy, ancho * 0.6, col, al * 0.8, brillo); PIN.linea(mxx, myy, qx + Math.cos(a) * l, qy + Math.sin(a) * l, ancho * 0.6, col, al * 0.6, brillo); }
    px = qx; py = qy; }
}
// ---------- daño ----------
function danaJugador(d, ox, oy, col, fuente) {
  const J = G.J; if (J.inv > 0 || J.dash > 0 || G.fin) return false;
  const atraviesa = fuente === 'muon' && J.m.plomo < 0.99; if (atraviesa && G.t - (G.tAtraviesa || -99) > 20) { G.tAtraviesa = G.t; texto(J.x, J.y + 3, 'the muon goes through lead', AMAR); }      /* los muones cruzan metros de plomo: el blindaje no los para y hay que esquivarlos */
  d *= Math.max(0.7, atraviesa ? 1 : J.m.plomo) * DIF.dano * (G.c9 ? CURVA9.duro(c9O()) : 1); J.hp -= d; /* tope global de reducción de daño del 50 % */ J.inv = 0.8; J.golpe = 0.16; tiembla(3); SON.dano(); G.fuentes[fuente || 'otro'] = (G.fuentes[fuente || 'otro'] || 0) + d; const dx = J.x - ox, dy = J.y - oy, L = Math.hypot(dx, dy) || 1; J.vx += dx / L * 9; J.vy += dy / L * 9;
  const p = pies(J.x, J.y); chispas(p[0], p[1] - 16, 10, col || [1, 0.5, 0.5], [0.6, 0.1, 0.1], 40, 130, 0, Math.PI, 120, 0.35);
  if (J.hp <= 0 && G.jefe && !G.reintento && G.jefe.m && G.jefe.m.t !== 'nucleo' && typeof JEFES9 !== 'undefined' && JEFES9[G.jefeTipo] && JEFES9[G.jefeTipo].reintento && JEFES9[G.jefeTipo].reintento()) { G.reintento = G.t; return true; }      /* los jefes nuevos llevan su propio reintento */
  if (J.hp <= 0 && G.jefe && !G.reintento && G.jefe.m && G.jefe.m.t === 'nucleo') {                           // contra el jefe hay una segunda oportunidad: Control te saca y la fase vuelve a empezar
    const B = G.jefe, m = B.m; G.reintento = G.t; J.hp = 60; J.inv = 2.5; G.destello = 1; tiembla(6); SON.hito(); texto(J.x, J.y + 2.6, 'Again', AMAR);
    for (const o of G.mon) if (o !== m) o.muerto = true; G.haces.length = 0;
    if (B.fase === 3 && m.je === 'plasma') { m.hp = B.hpPlasma; m.temp = 1; m.cd = 3; } else { m.hp = B.hpMax * (B.fase === 1 ? 1 : B.fase === 2 ? 0.55 : 0.25); if (m.je !== 'centro' && m.je !== 'choca') { m.je = 'anda'; m.jt = 0; m.cd = 2.2; m.plano = 0; } }
    const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 1; J.x = clamp(m.x + dx / d * 12, -LIM.x + 1, LIM.x - 1); J.y = clamp(m.y + dy / d * 12, LIM.y0 + 1, LIM.y1 - 1); J.vx = J.vy = 0; return true; }
  if (J.hp <= 0) { J.hp = 0; G.fin = true; G.tFin = G.t; G.causa = fuente; SON.muerte(true, J.x, J.y); SON.fin(); }
  return true;
}
// Daño por segundo de cada fuerza con su instrumento de serie, para saber cuál es la buena contra cada cosa.
const DPS = [10 / 0.19, 26 / 0.42];
const mejorFuerza = (t) => (TABLA[0][t] * DPS[0] >= TABLA[1][t] * DPS[1] ? 0 : 1);
const esMala = (fuerza, t) => fuerza < 2 && TABLA[fuerza][t] * DPS[fuerza] < Math.max(TABLA[0][t] * DPS[0], TABLA[1][t] * DPS[1]) / 3;
function danaMonstruo(m, fuerza, base, ox, oy) {
  const mult = TABLA[fuerza][m.t], p = pies(m.x, m.y, m.z); const T = TIPOS[m.t];
  if (mult === 0) {                                               // no interacciona: el disparo lo atraviesa y se lo dice al jugador
    if (G.t - (m.tNo || -9) > 0.5) { m.tNo = G.t; texto(m.x, m.y, 'no effect', [0.6, 0.66, 0.75]); efecto({ k: 'onda', x: m.x, y: m.y, z: (m.z || 0) + 0.6, r0: 4, r1: 16, dur: 0.25, col: GRIS, gr: 1 }); SON.impacto(0, m.x, m.y); }
    return false; }
  const d = base * mult * (m.t === 'nucleo' ? jefeArm(m, fuerza, base * mult) : 1); if (d <= 0) return false; m.hp -= d; m.golpe = 0.09; const dx = m.x - ox, dy = m.y - oy, L = Math.hypot(dx, dy) || 1;
  const mala = esMala(fuerza, m.t), buena = fuerza < 2 && !mala && fuerza === mejorFuerza(m.t);
  if (fuerza === 0) { const kb = (m.t === 'chispa' ? 6.5 : 3.4) * Math.min(1.5, mult) * (m.anti ? 1.8 : 1); m.kx += dx / L * kb; m.ky += dy / L * kb; m.empuje = G.t; }
  if (fuerza === 1) m.empuje = G.t;      /* el gancho del Gluon también la dirige: la trae hacia ti y hacia lo que tengas al lado */      /* el Fotón empuja unos 0,4 m. A la antimateria más, para poder dirigirla */      // el Fotón empuja unos 0,4 m
  if (mala) { m.golpe = 0.04; if (G.t - (m.tMala || -9) > 1.2) { m.tMala = G.t; texto(m.x, m.y + 1.9, '→ ' + FUERZAS[mejorFuerza(m.t)].n, FUERZAS[mejorFuerza(m.t)].col); efecto({ k: 'rebota', x: m.x, y: m.y, z: (m.z || 0) + 0.7, dur: 0.22 }); } }      // la mala rebota y enseña cuál es la buena
  if (buena && m.est === 'ataca' && !m.hecho && G.t - (m.tCorte || -9) > 1.5) { m.tCorte = G.t; m.est = 'vive'; m.q = 0; m.z = VUELA[m.t] ? m.z : 0; m.cd = Math.max(m.cd, 0.9); texto(m.x, m.y + 1.6, 'cortado', BLANCO); }      // la buena corta el ataque
  numero(m, d, mult >= 2 ? AMAR : mala ? [0.6, 0.66, 0.75] : BLANCO); SON.impacto(mala ? 0.5 : mult, m.x, m.y);
  chispas(p[0], p[1] - T.alto * 0.5, buena ? 9 : mala ? 2 : 5, BLANCO, FUERZAS[fuerza].col, 40, buena ? 170 : 90, Math.atan2(-dy, dx), 1.2, 100, 0.2);
  if (m.hp <= 0 && !m.muerto) mata(m, fuerza);
  return true;
}
function mata(m, fuerza) {
  if (m.t === 'nucleo') { jefeMuere(m); return; }
  if (typeof m9Mata === 'function' && m9Mata(m, fuerza)) return;      /* monstruos y jefes de monstruos9.js */
  if (m.t === 'chispa' && typeof chispaMuere === 'function') chispaMuere(m);      
  if (m.t === 'chispa' && m.anti && typeof positronMuere === 'function') positronMuere(m, fuerza);      /* El positrón medido se aniquila con un electrón del suelo */
  if (fuerza < 2 && (marcado(m) || (m.deW && G.t - m.deW < MARCA_W))) combo(0, m.x, m.y, 1);      /* remate de lo que preparó la W con otra fuerza: cambiar a tiempo paga */
  m.muerto = true; G.bajas[fuerza]++; G.total++; if (m.t === 'chispa' || m.t === 'muon') cobraFlecha(m); const T = TIPOS[m.t], p = pies(m.x, m.y, m.z), gordo = T.q === 3 || m.t === 'muon'; SON.muerte(gordo, m.x, m.y); SON.firma && SON.firma(m.t, m.x, m.y);
  if (fuerza < 3) { G.parada = Math.max(G.parada, gordo ? 0.066 : 0.033); tiembla(gordo ? 2.6 : 1.3); m.tCae = G.t; G.caidos.push({ t: m.t, anti: m.anti, x: m.x, y: m.y, z: m.z || 0, esp: m.fUlt ? m.espUlt : m.esp, t0: G.t, q: T.q, f: m.fUlt, hue: m.hueUlt, g: m.d8 ? m.d8.g : null }); }      /* Cae con su último cuadro */      /* tu golpe se siente: 2 a 4 fotogramas de parada y el cuerpo cae */
  if (m.t === 'muon' && !m.var && typeof muonMuere === 'function') muonMuere(m, false);      
  const col = m.t === 'proton' ? [1, 0.6, 0.25] : m.t === 'neutron' ? [0.6, 0.57, 0.7] : m.t === 'chispa' ? [0.3, 0.45, 1] : m.t === 'pion' ? [0.9, 0.35, 0.6] : m.t === 'kaon' ? [0.7, 0.3, 0.75] : m.t === 'muon' ? [0.35, 0.45, 0.95] : [0.7, 0.9, 1];
  chispas(p[0], p[1] - T.alto * 0.5, gordo ? 26 : 12, col, mezcla(col, [0, 0, 0], 0.6), 40, gordo ? 190 : 120, -Math.PI / 2, Math.PI, 260, 0.5, gordo ? 2 : 1);
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.5, r0: gordo ? 14 : 7, r1: gordo ? 90 : 46, dur: 0.35, col: [1, 0.9, 0.7], gr: 2 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 0.8, dur: 0.14, col: [1, 1, 0.9], r: 26, fz: 1.6, lf: 0.6 });
  // Confinamiento. Un hadrón roto no deja quarks sueltos: quedan atados por cuerdas de gluones. O los capturas o vuelven a unirse.
  if (T.q) { const c1 = [QR, QG, QB][Math.floor(azar() * 3)], cols = T.q === 3 ? (m.anti ? [QR, QG, QB].map(ANTI) : [QR, QG, QB]) : [c1, ANTI(c1)];
    G.grupos.push({ id: G.id++, f: fuerza, t: m.t, v: m.var, anti: m.anti, x: m.x, y: m.y, t0: G.t, dur: (TABLA[fuerza] && TABLA[fuerza][m.t] >= 2 ? 9 : 6.5) + G.J.m.tRec, a0: azar() * 6.283, cog: G.atrae ? G.t : -1, qs: cols.map((c, i) => ({ col: c, anti: m.anti || T.q === 2 && i === 1 })) }); }
  else { mide(clave(m)); evento(fuerza, m.var || m.t); if (m.cosmico) cosmicaMide(m); }                                // un leptón es elemental: no deja nada dentro, el detector lo apunta y ya
}
// Un suceso registrado. La significancia crece con la raíz del número de sucesos, como en un experimento de verdad.
// f dice quién lo provocó, para medir qué parte del trabajo hace cada fuerza: 0 Fotón, 1 Gluon, 2 W y Z, 3 golpe bruto, 4 otro, 5 aniquilación, 6 jefe, 7 combinación preparada.
// Combinaciones de física que se preparan a propósito. Cada una da sucesos de más y se dice en la sala.
// 0 remate. Lo que la W acaba de cambiar y rematas con otra fuerza antes de que pase la marca.
// 1 aniquilación dirigida. Empujas una antipartícula contra su gemela, o las llevas detrás de ti hasta que se tocan a tu lado.
// 2 kaón en su sitio. La W hace decaer un kaón en medio de otros y sus piones salen golpeando.
const COMBO_N = ['remate', 'guided annihilation', 'kaon pions'];
function combo(k, x, y, n) { G.combos[k]++; for (let i = 0; i < (n || 1); i++) evento(7, k ? '*' : undefined); texto(x, y + 2.2, COMBO_N[k], AMAR); if (k) { efecto({ k: 'onda', x, y, z: 0.6, r0: 10, r1: 80, dur: 0.4, col: AMAR, gr: 2 }); SON.hito(); } }      /* el remate es frecuente y solo lo dice. Las otras dos se celebran */
function evento(f, tipo) {
  const J = G.J; G.eventos++; G.sucF[f === undefined ? 4 : f]++; if (!G.descarga && !G.ulti && J.ulti < 1) { J.ulti = Math.min(1, J.ulti + 1 / CARGA_ULTI / (typeof ultiPrecio === 'function' ? ultiPrecio() : 1)); if (J.ulti >= 1) { texto(J.x, J.y + 3.2, 'Discharge ready', CIAN); SON.listo(); } }
  if (typeof m9Practica === 'function' && m9Practica()) return;      /* En la práctica lo medido no sube sigma. La Descarga sí se carga, para poder probarla */
  const sen = tipo === '*' || (tipo !== undefined && ((typeof BUSCA_IGUAL !== 'undefined' && BUSCA_IGUAL[tipo.replace(/^anti/, '')]) || tipo.replace(/^anti/, '')) === G.busca);            // señal: lo que busca la noche, la medida del jefe y las dos combinaciones difíciles ('*')
  if (sen && (G.niv && typeof NIV_OLAS !== 'undefined' && G.oleada >= NIV_OLAS)) return;      /* la caza se cierra al llegar el jefe. Ni el fondo sube ni la medida del jefe regala las cinco sigma */
  let b; if (sen) { G.senal++; b = Math.round(13 + (azar() + azar() + azar() - 1.5) * 2.6); } else { G.otros++; b = binFondo(azar()); if (b >= 11 && b <= 15) b += b < 13 ? -5 : 5; } G.hist[clamp(b, 0, 23)]++;      /* lo que no es lo buscado se reconoce y queda fuera de la ventana: matar otras cosas no sube el fondo del bulto */
  if (J.m.calor && !G.fin && (G.calorOla || 0) < 20) { const c = Math.min(J.m.calor, 20 - (G.calorOla || 0)); G.calorOla = (G.calorOla || 0) + c; J.hp = Math.min(100, J.hp + c); G.calorT = G.t; }      // el Calorímetro cura 0,3 por suceso con tope de 20 por oleada
  sigmaAhora(); }
// La significancia de verdad. El fondo cae en barras que bajan como una exponencial y crece con el tiempo, mates o no.
// La señal cae en el bulto del centro. Sigma es cuánto sobresale el bulto en la ventana sobre lo que el fondo solo haría: S entre la raíz de B.
// Si dejas de medir lo que buscas, el fondo sigue creciendo y la sigma baja. 5 sigma quiere decir que el fondo solo haría algo así una vez entre 3,5 millones.
const FONDO_L = 9, FONDO_C = 1 - Math.exp(-24 / FONDO_L), FONDO_SEG = 3.4;      // forma del fondo. El fondo que entra por segundo aunque no mates nada depende del canal de cada programa (fondo)
const binFondo = (u) => Math.floor(-Math.log(1 - u * FONDO_C) * FONDO_L), pFondo = (i) => (Math.exp(-i / FONDO_L) - Math.exp(-(i + 1) / FONDO_L)) / FONDO_C;
const VENTANA = [11, 12, 13, 14, 15].reduce((a, i) => a + pFondo(i), 0);
const fondoVentana = () => Math.max(9, G.bkgT * VENTANA), fondoBin = (i) => G.bkgT * pFondo(i) + (i >= 11 && i <= 15 ? 0 : G.otros * (pFondo(i) + (i === 6 || i === 7 ? pFondo(i + 5) : i >= 18 && i <= 20 ? pFondo(i - 5) : 0)));      // lo esperado en cada barra: el fondo del tiempo y lo reconocido fuera de la ventana
function sigmaAhora() {
  const J = G.J, s0 = G.sigmaMax; G.sigma = Math.min(5, G.senal / Math.sqrt(fondoVentana())); if (G.sigma <= G.sigmaMax) return; G.sigmaMax = G.sigma;
  if (Math.floor(G.sigmaMax) > Math.floor(s0) && G.sigmaMax < 5) { G.tramo = Math.floor(G.sigmaMax); G.tTramo = G.t; for (let i = 0; i < 2 + G.tramo; i++) G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x: entV(-20, 20), y: entV(-9, 9), t0: G.t - 9, frio: true }); while (G.calcos.length > 30) G.calcos.shift(); }      /* la sala cambia con cada sigma: el cristal se raja y se apagan luces. Con el generador de lo que solo se ve */
  if (s0 < 3 && G.sigmaMax >= 3 && !G.hito3) { G.hito3 = true; G.tSigma3 = G.t; texto(J.x, J.y + 2.6, '3 sigma. There\'s evidence', CIAN); SON.hito(); if (!G.jefes && !G.jefe && !G.c9) G.jefePend = G.t + 3.5; }      // el indicio despierta al jefe
  if (G.sigma >= 5 && !G.fin && G.niv) nivCinco(); else if (G.sigma >= 5 && !G.fin) { G.fin = true; G.gana = true; G.tFin = G.t; G.destello = 1; SON.victoria(); } }
// ---------- la W: la fuerza de las desintegraciones y del sabor ----------
// Convenio de carga. Sin la marca anti, la chispa es el electrón, el muon el muon negativo y el pión el pión negativo. Con ella, sus antipartículas.
// Los neutrinos que son monstruo solo salen de un W real de un choque y recuerdan su familia (m.sabor 'e' o 'mu') y si son antineutrinos.
// Todo neutrino nacido de una desintegración sale como flecha de energía que falta, no como monstruo.
const MARCA_W = 3;                                                                     // segundos que lo tocado por la W lleva su aro violeta
const marcado = (m) => G.t - (m.wMarca || -99) < MARCA_W;
// Qué le haría la W a esto. Devuelve null si nada, y entonces el orbe pasa de largo.
function efectoW(m) {
  if (m.muerto || m.est === 'nace' || m.sale) return null;
  if (m.t === 'nucleo') return 'jefe';
  if (TIPOS[m.t].m9) return m9W(m);      
  if (marcado(m)) return null;
  if (m.t === 'neutrino') return 'detecta';
  if (m.t === 'neutron') return m.capt || m.wHecho ? null : 'decae';
  if (m.t === 'pion' || m.t === 'muon' || m.t === 'kaon') return m.wHecho ? null : 'decae';
  if ((m.t === 'proton' || m.t === 'chispa') && pareja(m)) return 'captura';      /* también en antimateria: antiprotón y positrón dan un antineutrón y un antineutrino */
  return null;
}
// El electrón y el protón de una captura: el más cercano del otro tipo a menos de 3 m, sin marca y de materia.
function pareja(m) { const quiero = m.t === 'proton' ? 'chispa' : 'proton'; let mejor = null, bd = 4; for (const o of G.mon) { if (o === m || o.muerto || o.t !== quiero || !!o.anti !== !!m.anti || o.est === 'nace' || marcado(o)) continue; const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < bd) { bd = d; mejor = o; } } return mejor; }
// Por qué no: lo que dice el texto cuando el orbe toca algo que la W no cambia.
function porQueNoW(m) { if (m.muerto || m.est === 'nace' || m.sale || m.t === 'nucleo') return null; if (marcado(m)) return null; if (m.t === 'neutron' && m.capt) return 'just captured';
  if (m.t === 'proton') return m.anti ? 'no positron, no capture' : 'no electron, no capture'; if (m.t === 'chispa') return m.anti ? 'a positron alone doesn\'t change' : 'an electron alone doesn\'t change'; return null; }
function marcaW(m) { m.wMarca = G.t; m.tCambio = G.t; }
function transforma(m, s) {
  if (TIPOS[m.t].m9) return m9Transforma(m, s);      
  const que = efectoW(m); if (!que) { const pq = porQueNoW(m); if (pq && G.t - (m.tNo || -9) > 0.8) { m.tNo = G.t; texto(m.x, m.y + 0.8, pq, [0.6, 0.66, 0.75]); SON.nopuede(m.x, m.y); } return false; }
  if (que === 'jefe') { m.tCambio = G.t; danaMonstruo(m, 2, 14, s.x, s.y); return true; }                       // al jefe la débil le cambia un neutrón por un protón
  const p = pies(m.x, m.y, (m.z || 0) + 0.8); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 5, r1: 36, dur: 0.4, col: VIOL, gr: 2 }); chispas(p[0], p[1], 12, BLANCO, VIOL, 30, 120, 0, Math.PI, 0, 0.35); G.cambios++;
  G.cambiados[clave(m)] = (G.cambiados[clave(m)] || 0) + 1;
  if (que === 'detecta') {                                                                     // corriente con carga: el neutrino deja ver su leptón de la misma familia
    const L = (G.t - (m.t0 || G.t)) * TIPOS.neutrino.vel, osc = azar() < 0.5 * Math.sin(L / 9) ** 2; if (osc) { m.sabor = m.sabor === 'mu' ? 'e' : 'mu'; G.oscila = (G.oscila || 0) + 1; texto(m.x, m.y + 2, 'it changed type', VIOL); }      /* los neutrinos oscilan: tras recorrer un trecho pueden aparecer con el otro sabor */
    const t = m.sabor === 'mu' ? 'muon' : 'chispa', hp = TIPOS[t].hp; mide(clave(m)); m.t = t; m.hp = hp; m.reloj = vidaDe(t); m.est = 'vive'; m.q = 0; m.z = 0; m.cd = ent(TIPOS[t].cd[0], TIPOS[t].cd[1]); m.atur = 2 * G.J.m.atW; m.fijo = false; m.hecho = false; m.wHecho = true; marcaW(m);
    G.vistos[clave(m)] = (G.vistos[clave(m)] || 0) + 1; { const tp = t === G.busca ? '*' : 'neutrino'; evento(2, tp); evento(2, tp); evento(2, tp); }      /* si el leptón que deja ver es lo que se busca, es señal */ texto(m.x, m.y + 1.2, 'neutrino detected +3', VIOL); efecto({ k: 'w', x: m.x, y: m.y, t0: G.t, dur: 0.8 }); SON.cambia(m.x, m.y); return true; }
  if (que === 'captura') {                                                                     // captura electrónica: protón y electrón se juntan en un neutrón y un neutrino que se va
    const pr = m.t === 'proton' ? m : pareja(m), e = m.t === 'chispa' ? m : pareja(m); if (!pr || !e) return false;
    const x = (pr.x * 2 + e.x) / 3, y = (pr.y * 2 + e.y) / 3; e.muerto = true; mide(clave(e)); G.capturas = (G.capturas || 0) + 1;
    efecto({ k: 'captura', x0: e.x, y0: e.y, x1: pr.x, y1: pr.y, dur: 0.2 }); pr.t = 'neutron'; pr.hp = TIPOS.neutron.hp * pr.hp / TIPOS.proton.hp; pr.x = x; pr.y = y; pr.capt = true; pr.reloj = vidaDe('neutron'); pr.est = 'vive'; pr.q = 0; pr.atur = 0.8; pr.cd = ent(2, 3); marcaW(pr);
    const nu = engendra('neutrino', x, y); nu.sabor = 'e'; nu.anti = !!pr.anti; nu.sale = true; nu.est = 'vive'; G.vistos.neutrino = (G.vistos.neutrino || 0) + 1;
    evento(2, 'chispa'); texto(x, y + 1.6, 'it captured an electron', VIOL); SON.captura(x, y); return true; }
  m.wHecho = true; marcaW(m); if (m.cosmico) cosmicaMide(m); texto(m.x, m.y + 1.2, '+1', VIOL); desintegra(m, true); evento(2, '*'); return true;      /* la desintegración que provoca la W se ve entera en el detector, con su vértice y sus hijos: es una medida limpia y cuenta como señal */
}
// Una flecha de energía que falta. Es lo que se reconstruye por el desequilibrio de lo que sí se ve.
// Si en 3 s mides el leptón que salió con ella, el par cuenta como un leptón con energía que falta y suma 3 sucesos en total.
function flecha(x, y, ang, lepton, paga) { G.flechas.push({ x, y, ang, t0: G.t, lep: lepton ? lepton.id : 0, paga: !!paga, cobrada: 0 }); }
function cobraFlecha(m) { for (const f of G.flechas) { if (f.cobrada || !f.paga || f.lep !== m.id || G.t - f.t0 > 3) continue; f.cobrada = G.t; f.lx = m.x; f.ly = m.y; evento(2, m.t); evento(2, m.t); G.pares++; texto(m.x, m.y + 1.6, 'energy a neutrino took +2', VIOL); SON.pareja(m.x, m.y); return; } }
// Desintegración: lo inestable deja hijos reales con sus cargas y su número leptónico. porW dice si la provocó la W.
function desintegra(m, porW) {
  G.decaidos[clave(m)] = (G.decaidos[clave(m)] || 0) + 1;
  const hijo = (t, anti) => { const a = azar() * 6.283, n = engendra(t, clamp(m.x + Math.cos(a) * 0.7, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 0.7, LIM.y0, LIM.y1)); n.kx = Math.cos(a) * 8; n.ky = Math.sin(a) * 8; if (porW) n.deW = G.t; n.cd = ent(1.8, 2.8); n.tCambio = G.t; n.anti = !!anti; if (porW) { n.wMarca = G.t; n.atur = 1.3 * G.J.m.atW; } return n; };      /* lo que deshace la W sale aturdido: es el momento de rematarlo */
  const fl = (lep) => flecha(m.x, m.y, azar() * 6.283, lep, !m.capt);                 // la del neutrón recién capturado no paga: cierra la granja
  const gamma = () => { const an = azar() * 6.283; rayosGamma(m.x, m.y, Math.cos(an), Math.sin(an), m); SON.gamma(m.x, m.y); };
  const p = pies(m.x, m.y, (m.z || 0) + 0.8); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 6, r1: 60, dur: 0.5, col: VIOL, gr: 2 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 0.8, dur: 0.3, col: VIOL, r: 34, fz: 2, lf: 0.8 });
  chispas(p[0], p[1], 20, BLANCO, VIOL, 40, 160, 0, Math.PI, 0, 0.45); SON.decae(m.x, m.y); G.decaen++;
  if (m.t === 'kaon' && porW) { let n = 0; for (const o of G.mon) { if (o === m || o.muerto || o.est === 'nace' || o.t === 'nucleo' || o.t === 'neutrino' || Math.hypot(o.x - m.x, o.y - m.y) > 2.8) continue; n++; const L = Math.hypot(o.x - m.x, o.y - m.y) || 1; o.kx += (o.x - m.x) / L * 6; o.ky += (o.y - m.y) / L * 6; o.hp -= 55; o.golpe = 0.09; o.atur = Math.max(o.atur || 0, 0.9); numero(o, 55, AMAR); if (o.hp <= 0 && !o.muerto) mata(o, 3); }      /* los piones del kaón salen con fuerza y golpean lo que tienen al lado */
    if (n) combo(2, m.x, m.y, Math.min(8, 3 * n)); }
  if (m.t === 'kaon') {
    if (!m.larga && !porW && azar() >= 0.5) { G.kLarga = (G.kLarga || 0) + 1; m.larga = true; m.reloj = VIDA_LARGA * expo(); m.tCambio = G.t; texto(m.x, m.y + 0.8, 'long lived', VIOL); return; }      // el kaón neutro es dos cosas a la vez hasta que decae
    m.muerto = true; const r = azar();
    if (!m.larga) { if (r < 0.69) { hijo('pion', false); hijo('pion', true); } else { gamma(); gamma(); } }        // vida corta: dos piones de cargas opuestas, o dos neutros que son cuatro fotones
    else if (r < 0.41) { const s = azar() < 0.5; hijo('pion', s); fl(hijo('chispa', s)); }                               // vida larga: pión, electrón y flecha, con cargas opuestas (π+ con e−)
    else if (r < 0.68) { const s = azar() < 0.5; hijo('pion', s); fl(hijo('muon', s)); }                                 // pión, muon y flecha (π+ con μ−)
    else { hijo('pion', false); hijo('pion', true); gamma(); }                                                         // tres piones
  }
  else if (m.var === 'tau') { m.muerto = true; const r = azar(); if (r < 0.65) fl(hijo('pion', !m.anti)); else if (r < 0.82) fl(hijo('muon', m.anti)); else fl(hijo('chispa', m.anti)); }      // τ− a hadrones y su neutrino el 65 % de las veces, a μ− el 17 y a e− el 18, con sus neutrinos
  else if (m.var === 'lambda') { m.muerto = true; if (azar() < 0.64) { hijo('proton', m.anti); hijo('pion', !m.anti); } else { hijo('neutron', m.anti); gamma(); } }      /* el pión neutro son dos fotones: una sola llamada da los dos, opuestos */      // Λ a protón y π−, o a neutrón y un pión neutro que son dos fotones
  else if (m.t === 'pion') { m.muerto = true; fl(hijo('muon', !m.anti)); }                                            // π+ a μ+ y la flecha de su neutrino. El pión sin anti es el positivo y el muon sin anti el negativo
  else if (m.t === 'muon') { m.muerto = true; fl(hijo('chispa', m.anti)); if (!m.var && typeof muonMuere === 'function') muonMuere(m, true); }                                                 // muon a electrón y la flecha de sus dos neutrinos
  else if (m.t === 'neutron') { const f = m.hp / TIPOS.neutron.hp; m.t = 'proton'; m.hp = TIPOS.proton.hp * f; m.reloj = 0; m.est = 'vive'; m.q = 0; m.z = 0; m.cd = ent(2, 3); m.tCambio = G.t; if (porW) m.wMarca = G.t; fl(hijo('chispa', m.anti)); m.capt = false; }      // neutrón a protón, electrón y flecha
}
// Los fotones de una aniquilación o de un pión neutro: salen opuestos y dañan lo que tenga carga en su línea.
function rayosGamma(x, y, nx, ny, de) { G.gammas.push({ x, y, nx, ny, t0: G.t });
  for (const o of G.mon) { if (o === de || o.muerto || o.est === 'nace' || !TABLA[0][o.t]) continue; const dx = o.x - x, dy = o.y - y; if (Math.abs(dx * nx + dy * ny) < 9 && Math.abs(dx * ny - dy * nx) < TIPOS[o.t].r + 0.35) danaMonstruo(o, 0, 18 * G.J.m.danF, x, y); } }
// Aniquilación. Partícula y antipartícula se tocan y desaparecen las dos. Toda su masa sale como energía: de dos chispas, dos fotones opuestos.
// De protón y antiprotón salen de media cinco piones. Los neutros son fotones al instante, así que aquí quedan tres piones y un par de fotones.
// Solo se aniquilan de verdad el electrón con el positrón y el nucleón con su antinucleón. Los piones cargados de un mismo kaón salen despedidos y cada uno decae a lo suyo.
const ANIQUILA = { chispa: 1, proton: 1, neutron: 1 };
function aniquila(a, b) {
  const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2, an = azar() * 6.283, gordo = TIPOS[a.t].q === 3, dirigida = [a, b].some(q => G.t - (q.empuje || -9) < 3.5) || Math.hypot(G.J.x - (a.x + b.x) / 2, G.J.y - (a.y + b.y) / 2) < 5;      /* dirigida: empujaste a cualquiera de los dos hace poco o se tocan cerca de ti */ a.muerto = b.muerto = true; G.total += 2; G.aniq++; mide(clave(a)); mide(clave(b)); evento(5); if (dirigida) combo(1, x, y, gordo ? 4 : 2);
  if (G.t - G.tAniq < 4) { G.cadena++; for (let i = 0; i < G.cadena; i++) evento(5, a.t); texto(x, y + 1.4, 'chain x' + (G.cadena + 1), BLANCO); } else G.cadena = 0; G.tAniq = G.t;
  rayosGamma(x, y, Math.cos(an), Math.sin(an), null); tiembla(gordo ? 5 : 2.5); G.destello = Math.max(G.destello, gordo ? 0.7 : 0.35); SON.gamma(x, y); if (gordo) SON.muerte(true, x, y);
  efecto({ k: 'luz', x, y, z: 0.8, dur: 0.3, col: BLANCO, r: gordo ? 70 : 40, fz: 2.4, lf: 0.9 }); efecto({ k: 'onda', x, y, z: 0.6, r0: 4, r1: gordo ? 120 : 70, dur: 0.45, col: BLANCO, gr: 2 }); efecto({ k: 'aniq', x, y, z: 0.8, dur: 0.5, r: gordo ? 2.2 : 1.2 });
  const p = pies(x, y, 0.8); chispas(p[0], p[1], gordo ? 40 : 18, BLANCO, [1, 0.95, 0.6], 60, gordo ? 320 : 220, 0, Math.PI, 0, 0.5);
  if (gordo) { const libres = 16 - G.mon.filter(m => !m.muerto).length, np = libres >= 4 ? 4 : libres >= 2 ? 2 : 0; for (let i = 0; i < np; i++) { const q = an + 0.8 + i * 1.571, n = engendra('pion', clamp(x + Math.cos(q) * 0.8, -LIM.x, LIM.x), clamp(y + Math.sin(q) * 0.8, LIM.y0, LIM.y1), null, i % 2 === 1); n.kx = Math.cos(q) * 11; n.ky = Math.sin(q) * 11; n.cd = ent(1.8, 2.8); n.tCambio = G.t; } }      /* de protón y antiprotón salen de media cinco piones: aquí dos parejas con carga opuesta y uno neutro, que son los dos fotones */
}
// El Z no cambia la identidad de nada: empuja. Luego se deshace en una partícula y su antipartícula, que salen opuestas. Una de cada cinco veces son neutrinos y no se ve nada.
function estallaZ(s) {
  const J = G.J; for (const m of G.mon) { if (m.muerto || m.est === 'nace') continue; const dx = m.x - s.x, dy = m.y - s.y, d = Math.hypot(dx, dy) || 0.01; if (d > s.r + TIPOS[m.t].r) continue;
    if (m.t === 'neutrino') { if (!m.sale) { m.sale = true; m.est = 'vive'; mide('neutrino'); evento(2, 'neutrino'); G.neutras++; texto(m.x, m.y + 0.6, 'pushed, not changed', VIOL); } continue; }      // sigue siendo un neutrino y se va, pero el empujón que dejó cuenta como suceso. Así se vio el Z por primera vez
    if (m.t === 'jefeZ') { if (G.t - (m.tNo || -9) > 0.5) { m.tNo = G.t; texto(m.x, m.y + 0.6, 'it goes through', [0.6, 0.66, 0.75]); } continue; }      /* No hay vértice Z Z Z. Un Z no empuja a otro Z */
    m.kx += dx / d * 16; m.ky += dy / d * 16; m.atur = Math.max(m.atur, 1.2 * J.m.atW); if (m.est === 'ataca') { m.est = 'vive'; m.q = 0; m.cd = 1; if (!VUELA[m.t]) m.z = 0; } }
  efecto({ k: 'impZ', x: s.x, y: s.y, z: 0.7, dur: 0.4, r: s.r }); SON.toque(s.x, s.y); tiembla(2);
  const l = Math.hypot(s.vx, s.vy) || 1, nx = -s.vy / l, ny = s.vx / l, ve = azar() >= 0.2; for (const sg of [-1, 1]) G.mitades.push({ x: s.x, y: s.y, vx: nx * sg * 20, vy: ny * sg * 20, t0: G.t, ve, no: {} });
}
// Recorta contra la sala la recta que pasa por (cx, cy) con dirección (nx, ny).
function corta(cx, cy, nx, ny) { let a = -1e9, b = 1e9; for (const [p, d, lo, hi] of [[cx, nx, -LIM.x, LIM.x], [cy, ny, LIM.y0, LIM.y1]]) { if (Math.abs(d) < 1e-6) { if (p < lo || p > hi) return null; } else { const t0 = (lo - p) / d, t1 = (hi - p) / d; a = Math.max(a, Math.min(t0, t1)); b = Math.min(b, Math.max(t0, t1)); } } return b - a > 0.5 ? [cx + nx * a, cy + ny * a, cx + nx * b, cy + ny * b] : null; }
// Descarga del haz. Al vaciar la máquina de verdad unos imanes sacan el haz entero del anillo y otros lo van barriendo sobre el bloque que lo absorbe, para no dejar toda la energía en un punto.
// Aquí el haz cruza la sala de pared a pared delante del físico y barre hacia donde apunta. Es materia a toda velocidad: pega a todo menos al neutrino, y al físico si se pone delante.
function usaUlti() {
  const J = G.J, cabe = (d, s) => corta(J.x + J.fx * s * d, J.y + J.fy * s * d, -J.fy * s, J.fx * s); let d = 2.4, s = 1;      // si delante no cabe, se prueba hacia atrás, y si tampoco, lo dice
  if (!cabe(d, 1)) { d = 0.9; if (!cabe(d, 1)) { s = -1; d = 2.4; if (!cabe(d, -1)) { d = 0.9; if (!cabe(d, -1)) { texto(J.x, J.y + 2.4, 'stuck to the wall', GRIS); SON.nopuede(J.x, J.y); return; } } } }
  if (s < 0) { J.fx = -J.fx; J.fy = -J.fy; }
  J.ulti = 0; G.ultis++; G.descarga = { t0: G.t, on: G.t + TIEMPOS.descarga.aviso, ox: J.x + J.fx * d, oy: J.y + J.fy * d, fx: J.fx, fy: J.fy, s: 0, no: {}, sonado: false, sem: azar() * 10, n: 0 };
  texto(J.x, J.y + 2.6, 'Beam Discharge', AMBAR); SON.descarga(TIEMPOS.descarga.aviso, J.x, J.y);      /* sonido propio que sube, distinto del haz de la máquina */
}
function usaTecnica(E) {
  const J = G.J, T = TECNICAS[J.tec]; J.tecCd = T.cd * J.m.tecCd; J.tTec = G.t;
  if (J.tec === 'campo') { G.campo = G.t + T.dur; efecto({ k: 'onda', x: J.x, y: J.y, z: 0.2, r0: 10, r1: 320, dur: 0.7, col: CIAN, gr: 2 }); SON.campo(T.dur); }
  else if (J.tec === 'colimador') { G.colis.push({ x: J.x + J.fx * 1.4, y: J.y + J.fy * 1.4, ux: J.fx, uy: J.fy, t0: G.t, hecho: false }); SON.colimador(J.x, J.y); }
  else if (J.tec === 'liana') { let obj = null, bd = 1e9; for (const m of G.mon) { if (m.muerto || m.est === 'nace' || TIPOS[m.t].q !== 3) continue; const dx = m.x - J.x, dy = m.y - J.y, dd = Math.hypot(dx, dy) || 1, v = dd - 4 * (dx * J.fx + dy * J.fy) / dd; if (dd > 2.5 && dd < 13 && v < bd) { bd = v; obj = m; } }
    if (!obj) { J.tecCd = 0.5; texto(J.x, J.y + 2.4, 'nothing heavy in reach', GRIS); SON.nopuede(J.x, J.y); } else { J.liana = { id: obj.id, t0: G.t, x0: J.x, y0: J.y }; J.inv = Math.max(J.inv, 0.5); G.lianas++; SON.silbido(J.x, J.y); } }
  else if (J.tec === 'tunel') { const tx = E.tx !== undefined ? E.tx : E.apx, ty = E.ty !== undefined ? E.ty : E.apy, dx = tx - J.x, dy = ty - J.y, d = Math.hypot(dx, dy) || 1, l = Math.min(9, d), x1 = clamp(J.x + dx / d * l, -LIM.x, LIM.x), y1 = clamp(J.y + dy / d * l, LIM.y0, LIM.y1);
    G.tuneles.push({ x0: J.x, y0: J.y, x1, y1, t0: G.t }); J.x = x1; J.y = y1; J.vx = J.vy = 0; J.inv = Math.max(J.inv, 0.35); SON.tunel(); }
}
// Daño de materia maciza: no pasa por la tabla de fuerzas. Al neutrino no lo para nada y el muon lo atraviesa casi todo.
// Lo que no tiene carga eléctrica ni color (neutrinos, el mensajero, el Z) solo lo toca la débil.
// Un golpe de materia es en el fondo electromagnético o fuerte, así que lo cruza sin tocarlo. Las armas que empujan miran esto antes de empujar.
const soloDebil = (m) => !!m && (TABLA[0][m.t] || 0) === 0 && (TABLA[1][m.t] || 0) === 0;
function golpeBruto(m, d, ox, oy) {
  const k = soloDebil(m) ? 0 : m.t === 'muon' ? 0.3 : 1; if (!k) { if (G.t - (m.tNo || -9) > 0.5) { m.tNo = G.t; texto(m.x, m.y, 'it goes through', [0.6, 0.66, 0.75]); } return false; }
  if (m.t === 'nucleo') d *= jefeArm(m, 3, d * k); m.hp -= d * k; m.golpe = 0.12; m.bruto = G.t; texto(m.x, m.y, String(Math.round(d * k)), GRIS); const p = pies(m.x, m.y, m.z); chispas(p[0], p[1] - TIPOS[m.t].alto * 0.5, 10, [0.62, 0.64, 0.68], [0.3, 0.32, 0.36], 30, 120, -Math.PI / 2, Math.PI, 260, 0.22); efecto({ k: 'onda', x: m.x, y: m.y, z: (m.z || 0) + 0.5, r0: 5, r1: 22, dur: 0.16, col: GRIS, gr: 1 }); SON.seco(m.x, m.y); if (m.hp <= 0 && !m.muerto) mata(m, 3); return true;      /* golpe seco y gris: no es una fuerza, es materia que choca */
}
// Fin de oleada: la máquina descarga el haz y hay unos segundos de calma. El físico se repone y aparecen tres piezas. Caminas hasta una y las otras se apagan.
function finOleada(minRar) {
  if (typeof m9Practica === 'function' && m9Practica()) { G.eleccion = null; return; }      /* La práctica no tiene oleadas, piezas ni premios */
  if (G.niv && G.nivJefeOla >= NIV_OLAS) { if (G.jefeGanado > (G.nivGan0 || 0)) nivGana(); return; }      /* Con el jefe del nivel no hay piezas. Derrotarlo es ganar */
  const J = G.J; G.calma = 4; G.calorOla = 0; G.finN = (G.finN || 0) + 1; J.hp = Math.min(100, J.hp + (G.c9 ? CURVA9.cura(c9O()) : G.oleada <= 4 ? 28 : 15) * DIF.cura); /* las tres primeras descargas curan más: el principiante necesita aire */ if (!minRar) texto(J.x, J.y + 2, 'Wave ' + G.oleada, CIAN); SON.oleada(); const para = !!minRar || !G.niv || G.oleada % 2 === 1;      /* en los niveles, parada tras las oleadas 2, 4, 6 y 8 */ minRar = Math.min(3, (minRar || 0) + (G.rarK || 0)); if (para) { ofrece(minRar); G.eleccion = { lote: G.oleada, t0: G.t, minRar: minRar || 0 }; }      /* la partida se para hasta que eliges */
  if (!minRar && G.oleada >= 2) { if (G.objetos.filter(o => o.k === 'bloque' && !o.fuera).length < 2) ponObjeto('bloque'); if (G.oleada >= 3 && !G.objetos.some(o => o.k === 'blanco' && !o.fuera)) ponObjeto('blanco'); }
}
// Las tres piezas de una pausa. Una de cada tres veces, si alguna completa una sinergia con lo que llevas, sale esa.
function ofrece(minRar) {
  const J = G.J, fams = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(azar() * (i + 1)), x = fams[i]; fams[i] = fams[j]; fams[j] = x; }
  const AB = abiertas(G.acceso), vale = (q) => AB.ids.has(q.id), otras = MEJORAS.filter(q => q.fam === 4 && q.tec !== J.tec && vale(q));
  const primera = !J.tec; if (primera) { for (let i = 0; i < Math.min(3, otras.length); i++) fams[i] = 4; } else if (azar() < 0.15 && otras.length) fams[1] = 4;      // la primera descarga son tres técnicas a elegir. Así nadie se queda sin una
  const fija = (!primera && !minRar && (G.niv ? G.oleada === 5 || G.oleada === 9 : G.oleada % 2 === 0)) || minRar === 2 ? fams.findIndex((f, i) => i < 3 && f < 3 && MEJORAS.some(q => q.fam === f && q.inst && J.inst[f] !== q.inst && vale(q))) : -1;      // en la oleada 3 y al romper al jefe, un instrumento nuevo seguro
  for (const mo of G.modulos) if (!mo.off) mo.off = G.t;
  const usadas = [], a0 = Math.atan2(-J.y, -J.x || 0.01); for (let i = 0; i < 3; i++) { const a = a0 + (i - 1) * 1.05, f = fams[i], r = azar(), o = G.c9 ? c9O() : G.oleada, rar = Math.max(minRar || 0, G.c9 ? CURVA9.rareza(r, o) : r < Math.min(0.08, 0.01 * o) ? 3 : r < Math.min(0.26, 0.05 + 0.025 * o) ? 2 : r < 0.42 + Math.min(0.2, 0.02 * o) ? 1 : 0);
    const ops = f === 4 ? otras.filter(q => !usadas.includes(q)) : MEJORAS.filter(q => q.fam === f && !q.inst && vale(q)), arma = f < 3 && (i === fija || (rar >= 2 && azar() < 0.45)) ? MEJORAS.find(q => q.fam === f && q.inst && J.inst[f] !== q.inst && vale(q)) || null : null, quiere = ops.filter(q => completa(q.id)), mej = arma || (quiere.length && azar() < 0.35 ? quiere[Math.floor(azar() * quiere.length)] : ops[Math.floor(azar() * ops.length)]) || MEJORAS.find(q => vale(q) && !q.inst && !q.tec && !usadas.includes(q)); usadas.push(mej);      // una pieza épica o legendaria puede traer un instrumento nuevo para esa fuerza
    G.modulos.push({ id: G.id++, x: clamp(J.x + Math.cos(a) * 6.2, -24, 24), y: clamp(J.y + Math.sin(a) * 6.2, -11.5, 11.5), mej, rar: Math.min(AB.rar, arma ? Math.max(rar, 2) : rar), t0: G.t, hasta: G.t + 1e9, lote: G.oleada, off: 0, cogido: 0 }); }
  for (const mo of G.modulos) if (mo.lote === G.oleada && !mo.off) mo.t0 = G.t - 0.4;
}
// Relanzar las tres piezas, una vez por pausa.
function relanza() { const E = G.eleccion; if (!E || E.relanzado) return; E.relanzado = true; ofrece(E.minRar); }
// ---------- nacimientos ----------
// Presupuesto único de monstruos. Lo que ya no cabe no se pinta: se apunta como suceso sin cuerpo y no entra en la sala.
const MAX_VIVOS = 18;
// La vida de lo inestable se sortea con una exponencial de media la vida de su tipo. Así cada uno decae cuando le toca, sin reloj fijo ni nacer viejo.
// La cola se corta en 3,5 vidas para que nada se quede eterno en la sala. El neutrino no decae: su vida es lo que tarda en irse.
const expo = () => Math.min(3.5, -Math.log(1 - azar())), vidaDe = (t) => !TIPOS[t].vida ? 0 : t === 'neutrino' ? TIPOS[t].vida : TIPOS[t].vida * expo();
const C_LUZ = 34;      // la velocidad de la luz del juego en metros por segundo
// Carga eléctrica de cada cosa. Sin anti: electrón y muon negativos, protón y pión positivos. Lo neutro, cero.
const CARGA = { chispa: -1, muon: -1, proton: 1, pion: 1 }, carga = (t, anti) => (CARGA[t] || 0) * (anti ? -1 : 1);
// Variantes. El tauón es un muon pesado y el lambda un neutrón con extrañeza. Usan la conducta y el dibujo de su pariente,
// con su vida, su vida en la sala, su color y su desintegración propios. En el cuaderno y en las medidas cuentan como lo que son.
const VARIANTES = { tau: { de: 'muon', hp: 80, vida: 3, esc: 1.18, tinte: [1, 0.45, 0.2, 0.42] }, lambda: { de: 'neutron', hp: 120, vida: 7, esc: 1.05, tinte: [0.7, 0.4, 1, 0.42] } };
function engendraVar(v, x, y, desde, anti) { const V = VARIANTES[v], m = engendra(V.de, x, y, desde, anti); if (m.fantasma) return m; m.var = v; m.hp = V.hp; m.reloj = V.vida * expo(); const k = (anti ? 'anti' : '') + V.de, kv = (anti ? 'anti' : '') + v; G.vistos[k]--; G.vistos[kv] = (G.vistos[kv] || 0) + 1; return m; }
function engendra(t, x, y, desde, anti) {
  if (t !== 'nucleo' && !G.estres && G.mon.reduce((n, q) => n + (q.muerto ? 0 : 1), 0) >= MAX_VIVOS) { G.sinCuerpo = (G.sinCuerpo || 0) + 1; evento(4, t); return { id: -1, t, x, y, z: 0, hp: 0, kx: 0, ky: 0, muerto: true, fantasma: true }; }
  const T = TIPOS[t], m = { id: G.id++, t, x, y, z: 0, hp: T.hp, kx: 0, ky: 0, est: 'vive', q: 0, cd: ent(1.0, 2.6), golpe: 0, dist: azar() * 3, esp: false, cae: 9, ang: azar() * 6.28, muerto: false, reloj: vidaDe(t), atur: 0, anti: !!anti, t0: G.t };
  if (desde) { m.est = 'nace'; m.nx = x; m.ny = y; m.ox = desde.x; m.oy = desde.y; m.x = desde.x; m.y = desde.y; m.dur = ent(0.4, 0.62); m.q = 0; }
  const cv = (anti ? 'anti' : '') + t; G.vistos[cv] = (G.vistos[cv] || 0) + 1; G.mon.push(m); return m;
}
const clave = (m) => (m.anti ? 'anti' : '') + (m.var || m.t), mide = (k) => { G.medidos[k] = (G.medidos[k] || 0) + 1; };
// ---------- objetos de la arena ----------
// Bloque de plomo: cobertura. Para los haces de la máquina y los rayos de un choque, y aguanta tres. Si el jefe embiste contra él, se estrella ahí.
// Blanco de tungsteno: lo que le pegue con fuerza suelta una cascada de partículas en la dirección del golpe. Es de un solo uso.
function ponObjeto(k) { const J = G.J; for (let i = 0; i < 20; i++) { const x = ent(-20, 20), y = ent(-9, 9); if (Math.hypot(x - J.x, y - J.y) < 5 || G.objetos.some(o => Math.hypot(o.x - x, o.y - y) < 7) || G.modulos.some(o => Math.hypot(o.x - x, o.y - y) < 3)) continue; G.objetos.push({ id: G.id++, k, x, y, t0: G.t, golpes: 0, carga: 0, fuera: 0, golpe: -9 }); return; } }
function rompeBloque(o) { o.fuera = G.t; SON.golpe(o.x, o.y); const p = pies(o.x, o.y, 0.6); chispas(p[0], p[1], 20, GRIS, [0.3, 0.33, 0.42], 40, 200, -Math.PI / 2, Math.PI, 300, 0.6, 2); }
function desgasta(o) { o.golpes++; o.golpe = G.t; G.tapados++; if (o.golpes >= 3) rompeBloque(o); }
function golpeObjeto(o, d, vx, vy) { const l = Math.hypot(vx, vy) || 1; o.golpe = G.t; if (o.k === 'blanco') { o.carga += d; SON.impacto(1, o.x, o.y); if (o.carga >= 50) cascada(o, vx / l, vy / l, false); } else { SON.impacto(0, o.x, o.y); efecto({ k: 'onda', x: o.x, y: o.y, z: 0.6, r0: 4, r1: 14, dur: 0.2, col: GRIS, gr: 1 }); } }
function cascada(o, ux, uy, maquina) {
  o.fuera = G.t; G.cascadas++; tiembla(5); G.destello = Math.max(G.destello, 0.4); SON.choque(o.x, o.y); efecto({ k: 'cascada', x: o.x, y: o.y, z: 1.0, dur: 0.45, an: Math.atan2(uy, ux) });
  for (const m of G.mon.slice()) { if (m.muerto || m.est === 'nace') continue; const dx = m.x - o.x, dy = m.y - o.y, sl = dx * ux + dy * uy; if (sl > 0 && sl < 11 + TIPOS[m.t].r && Math.abs(dx * uy - dy * ux) < 0.6 + sl * 0.5 + TIPOS[m.t].r) golpeBruto(m, 60, o.x, o.y); }
  const J = G.J, dx = J.x - o.x, dy = J.y - o.y, sl = dx * ux + dy * uy; if (maquina && sl > 0 && sl < 11 && Math.abs(dx * uy - dy * ux) < 0.4 + sl * 0.5) danaJugador(18, o.x, o.y, ROSA, 'cascada');
}
// Un haz de la máquina que se enciende: si hay un bloque en su camino se queda ahí. Si hay un blanco, lo dispara.
function haceSombra(b) {
  const abx = b.x1 - b.x0, aby = b.y1 - b.y0, L2 = abx * abx + aby * aby || 1, L = Math.sqrt(L2); let mejor = null, mu = 2;
  for (const o of G.objetos) { if (o.fuera) continue; const u = ((o.x - b.x0) * abx + (o.y - b.y0) * aby) / L2; if (u < 0.02 || u > 0.98 || Math.hypot(o.x - b.x0 - abx * u, o.y - b.y0 - aby * u) > 0.95) continue; if (o.k === 'blanco') cascada(o, abx / L, aby / L, true); else if (u < mu) { mu = u; mejor = o; } }
  if (mejor) { b.x1 = b.x0 + abx * mu; b.y1 = b.y0 + aby * mu; b.tapa = true; desgasta(mejor); }
}
// ---------- jefes ----------
// El Núcleo de plomo. Entra por el haz, aplastado como un disco porque va casi a la velocidad de la luz.
// Fase 1, embiste. Va cerrado y casi todo le rebota. Cuando se estrella contra el muro se abre y deja ver el punto duro: ahí es donde entra el daño.
// Cada golpe de Gluon le arranca gólems neutrón (espalación). Fase 2, además te pasa rozando: su campo aplastado suelta un pulso de luz.
// Cada protón que pierde lo cambia de elemento: plomo, talio, mercurio, oro.
const ELEMENTOS = ['plomo', 'talio', 'mercurio', 'oro'], ELEMENTO_N = { plomo: 'Lead', talio: 'Thallium', mercurio: 'Mercury', oro: 'Gold' }, R_PULSO = 5.2;
// Fase 3. Entra un segundo núcleo y chocan de frente. Los nucleones se funden en una gota de plasma de quarks y gluones: ya no hay hadrones, los quarks van sueltos.
// La gota quema lo que tenga dentro, deshace a los hadrones que la tocan y a tu Gluon casi no lo nota, porque ahí dentro no hay cuerdas que tensar.
// Se enfría sola. Según se enfría encoge y va escupiendo hadrones nuevos.
const T_PLASMA = 32, radioPlasma = (m) => 8.5 * (0.5 + 0.5 * clamp(m.temp, 0, 1));
// El bosón de Higgs. No se le pega: el Higgs se acopla a la masa y dura nada. Aparece, avisa y se desintegra
// en dos fotones opuestos, que cruzan la sala como un haz, o en cuatro leptones a través de dos Z, los dos canales con los que se descubrió en 2012.
// Ganas al medir cinco desintegraciones. Los fotones se miden estando cerca sin que te den. Los cuatro leptones, rematándolos antes de 8 s.
const HIGGS_MEDIDAS = 6, HIGGS_VENTANA = 110;
function entraHiggs() { const J = G.J; G.higgs = { t0: G.t, prog: 0, sig: G.t + 2.2, fase: 'espera', grupos: [] }; G.jefes++; SON.aviso(J.x, J.y); SON.hazCarga(1.6, J.x, J.y); tiembla(3); texto(J.x, J.y + 3, 'Higgs boson', AMAR); }
function pasoHiggs(dt) {
  if (G.higgs.tipo === 'cosmica') { pasoCosmica(dt); return; }
  const H = G.higgs, J = G.J, t = G.t;
  if (t - H.t0 > HIGGS_VENTANA) { G.higgs = null; G.jefeFrio++; G.tJefe = t - H.t0; texto(J.x, J.y + 3, 'the Higgs no longer appears', GRIS); return; }
  if (H.fase === 'espera' && t >= H.sig) { let x, y, n = 0; do { const a = azar() * 6.283, d = ent(5, 8); x = clamp(J.x + Math.cos(a) * d, -21, 21); y = clamp(J.y + Math.sin(a) * d, -9, 9); n++; } while (n < 10 && Math.hypot(x - J.x, y - J.y) < 4);
    H.p = { x, y }; H.fase = 'aviso'; H.ta = t; H.canal = azar() < 0.55 ? 'gg' : '4l'; H.ang = azar() * 6.283; SON.carga(1.1, x, y);
    if (H.canal === 'gg') { const ux = Math.cos(H.ang), uy = Math.sin(H.ang), b1 = borde(x, y, H.ang), b2 = borde(x, y, H.ang + Math.PI); G.haces.push({ x0: b1[0], y0: b1[1], x1: b2[0], y1: b2[1], av: t, on: t + 1.25, off: t + 1.55, sem: 7, choque: null, sonado: false, higgs: true }); } }
  if (H.fase === 'aviso' && t - H.ta >= 1.25) { const { x, y } = H.p; H.fase = 'espera'; H.sig = t + ent(2.2, 3.4); H.tDec = t; G.destello = Math.max(G.destello, 0.3); tiembla(2); SON.gamma(x, y); efecto({ k: 'luz', x, y, z: 1, dur: 0.35, col: [1, 0.85, 0.4], r: 80, fz: 3, lf: 1 }); efecto({ k: 'onda', x, y, z: 0.6, r0: 6, r1: 110, dur: 0.5, col: AMAR, gr: 3 });
    if (H.canal === 'gg') { if (Math.hypot(J.x - x, J.y - y) < 8 && J.inv <= 0) higgsMide('two photons'); else texto(x, y + 2, 'too far', GRIS); }
    else { const id = G.id++; H.grupos.push({ id, t0: t, m: [['chispa', false], ['muon', false], ['chispa', true], ['muon', true]].map(([tp, an], i) => { const a = H.ang + i * 1.571, n = engendra(tp, clamp(x + Math.cos(a) * 1.5, -LIM.x, LIM.x), clamp(y + Math.sin(a) * 1.5, LIM.y0, LIM.y1), { x, y }, an); n.deH = id; n.cd = ent(1.6, 2.4); return n; }) }); texto(x, y + 2, 'four electrons or muons', AMAR); } }
  for (const g of H.grupos) { if (g.hecho) continue; if (g.m.every(m => m.muerto && !m.fantasma)) { g.hecho = true; if (t - g.t0 < 8) higgsMide('four electrons or muons'); } else if (t - g.t0 > 8) g.hecho = true; }
  if (G.higgs && H.prog >= HIGGS_MEDIDAS) { G.higgs = null; G.jefeGanado++; G.tJefe = t - H.t0; tiembla(8); G.destello = 1; SON.hito(); SON.victoria && SON.victoria(); texto(J.x, J.y + 4, 'Higgs measured', AMAR); mide('higgs'); for (let i = 0; i < 20; i++) evento(6, '*'); if (!G.fin) { finOleada(2); J.hp = Math.min(100, J.hp + 40); } }
}
function higgsMide(canal) { const H = G.higgs; H.prog++; const J = G.J; texto(J.x, J.y + 3, canal + '  ' + H.prog + ' of ' + HIGGS_MEDIDAS, AMAR); SON.hito(); for (let i = 0; i < 3; i++) evento(6, '*'); }
// La lluvia de rayos cósmicos. Un protón que viene del espacio choca arriba, en la atmósfera, y abre una cascada.
// Lo que llega al suelo son sobre todo muones: así se descubrió el muon en 1936. Cada chubasco se avisa con su sombra y cae en un punto.
// El núcleo de la cascada hace daño. Ganas al medir dieciséis muones de la lluvia antes de que se desintegren solos. Con la W o rematándolos.
// Desde el quinto, la cascada trae también piones, que es su parte de hadrones. Desde el noveno caen dos chubascos a la vez.
const COSMICA_MEDIDAS = 16, COSMICA_VENTANA = 120;
function entraCosmica() { const J = G.J; G.higgs = { tipo: 'cosmica', t0: G.t, prog: 0, sig: G.t + 2.4, chub: [] }; G.jefes++; SON.aviso(J.x, J.y); tiembla(3); texto(J.x, J.y + 3, 'Cosmic ray shower', AMAR); }
function cosmicaMide(m) { const H = G.higgs; if (!H || H.tipo !== 'cosmica' || m.cosmicoMedido) return; m.cosmicoMedido = true; H.prog++; texto(m.x, m.y + 2.4, 'cosmic muon  ' + H.prog + ' of ' + COSMICA_MEDIDAS, AMAR); SON.hito(); evento(6, '*'); }
function pasoCosmica(dt) {
  const H = G.higgs, J = G.J, t = G.t;
  if (t - H.t0 > COSMICA_VENTANA) { G.higgs = null; G.jefeFrio++; G.tJefe = t - H.t0; texto(J.x, J.y + 3, 'the shower has passed', GRIS); return; }
  if (t >= H.sig) { const n = H.prog >= 9 ? 2 : 1; for (let k = 0; k < n; k++) { let x, y, i = 0; do { const a = azar() * 6.283, d = ent(4, 9); x = clamp(J.x + Math.cos(a) * d, -20, 20); y = clamp(J.y + Math.sin(a) * d, -8.5, 8.5); i++; } while (i < 10 && Math.hypot(x - J.x, y - J.y) < 3.5);
      H.chub.push({ x, y, ta: t, hecho: false }); SON.carga(1.0, x, y); } H.sig = t + ent(4.2, 5.6); }
  for (const c of H.chub) { if (c.hecho || t - c.ta < 1.1) continue; c.hecho = true; c.tc = t;      // cae el chubasco: daño en el núcleo y muones que salen en abanico
    tiembla(4); G.destello = Math.max(G.destello, 0.25); SON.gamma(c.x, c.y); efecto({ k: 'onda', x: c.x, y: c.y, z: 0.4, r0: 6, r1: 90, dur: 0.45, col: [0.55, 0.85, 1], gr: 3 }); efecto({ k: 'luz', x: c.x, y: c.y, z: 1, dur: 0.3, col: [0.6, 0.85, 1], r: 70, fz: 3, lf: 1 });
    if (Math.hypot(J.x - c.x, J.y - c.y) < 2.2) danaJugador(24, c.x, c.y, [0.55, 0.85, 1], 'lluvia');
    const nm = 3 + (H.prog >= 5 ? 1 : 0), a0 = azar() * 6.283;
    for (let i = 0; i < nm; i++) { const a = a0 + i * 6.283 / nm, m = engendra('muon', clamp(c.x + Math.cos(a) * 1.2, -LIM.x, LIM.x), clamp(c.y + Math.sin(a) * 1.2, LIM.y0, LIM.y1), { x: c.x, y: c.y }, azar() < 0.5); m.cosmico = H.t0; m.cd = ent(1.2, 2); }
    if (H.prog >= 5) for (let i = 0; i < 2; i++) { const a = a0 + 0.8 + i * 3.14, p = engendra('pion', clamp(c.x + Math.cos(a) * 1.4, -LIM.x, LIM.x), clamp(c.y + Math.sin(a) * 1.4, LIM.y0, LIM.y1), { x: c.x, y: c.y }, azar() < 0.5); p.cd = ent(1.6, 2.4); } }
  H.chub = H.chub.filter(c => t - c.ta < 2);
  if (G.higgs && H.prog >= COSMICA_MEDIDAS) { G.higgs = null; G.jefeGanado++; G.tJefe = t - H.t0; tiembla(8); G.destello = 1; SON.hito(); SON.victoria && SON.victoria(); texto(J.x, J.y + 4, 'Shower measured', AMAR); mide('cosmica'); for (let i = 0; i < 20; i++) evento(6, '*'); if (!G.fin) { finOleada(2); J.hp = Math.min(100, J.hp + 40); } }
}
function entraJefe() {
  if (typeof JEFES9 !== 'undefined' && JEFES9[G.jefeTipo]) { JEFES9[G.jefeTipo].entra(); return; }      
  if (G.jefeTipo === 'higgs') { entraHiggs(); return; } if (G.jefeTipo === 'cosmica') { entraCosmica(); return; }
  const J = G.J, lado = J.x > 0 ? -1 : 1, m = engendra('nucleo', lado * (LIM.x + 8), clamp(J.y * 0.3, -6, 6));
  Object.assign(m, { je: 'entra', jt: 0, ox: m.x, oy: m.y, nx: lado * 13, ny: m.y, elem: 0, espa: 0, prot: 0, dx: -lado, dy: 0, cd: 1.4, nAt: 0, cae: 9 });
  const hpMax = DIF.jefeViejo ? Math.round(TIPOS.nucleo.hp * clamp(0.55 + 0.05 * G.mejoras.length, 0.55, 1)) : Math.round(TIPOS.nucleo.hp * 0.75 * (G.c9 ? (G.niv ? G.nivJefeVida : CURVA9.jefeVida(G.oleada)) : 1)); m.hp = hpMax; /* vida fija: no crece con tus piezas */      // el jefe pesa según lo que llevas encima. Quien llega justo tiene delante un núcleo más ligero
  G.jefe = { id: m.id, t0: G.t, hpMax, fase: 1, tFase: -9, m }; G.jefes++; SON.aviso(m.x, m.y); SON.hazCarga(1.6, m.x, m.y); tiembla(3);
}
function suelta(m, t) {
  if (G.mon.filter(q => !q.muerto).length >= 9) return; const a = azar() * 6.283, n = engendra(t, clamp(m.x + Math.cos(a) * 6, -24, 24), clamp(m.y + Math.sin(a) * 6, -11, 11), { x: m.x, y: m.y }); n.hp *= 0.6; G.sueltos++; SON.golpe(m.x, m.y);
  const p = pies(m.x, m.y, 2.5); chispas(p[0], p[1], 16, BLANCO, t === 'neutron' ? GRIS : NARANJA, 60, 240, 0, Math.PI, 200, 0.5);
}
// Lo que le entra de verdad. Devuelve el multiplicador y lleva la cuenta de lo que se le arranca.
function jefeArm(m, fuerza, d) {
  const B = G.jefe; if (!B || m.je === 'entra' || m.je === 'centro' || m.je === 'choca') return 0; if (m.je === 'plasma') return fuerza === 1 ? 0.4 : 1;
  const k = m.je === 'abierto' ? (DIF.jefeViejo ? 1 : fuerza === 1 ? 1.6 : fuerza === 2 ? 2.4 : 1) : DIF.jefeViejo ? 0.35 : 0, real = d * k;      // cerrado no le entra nada. Abierto, el Gluon arranca nucleones al doble y la W cambia neutrones por protones
  if (fuerza === 1) { m.espa += real; if (m.espa >= 150) { m.espa -= 150; if (!m.dicho) { m.dicho = true; texto(m.x, m.y + 4.5, 'neutrons knocked out', GRIS); } suelta(m, 'neutron'); } }
  if (B.fase === 2 && m.elem < 3) { m.prot += real; if (m.prot >= B.hpMax * 0.11) { m.prot = 0; m.elem++; m.tElem = G.t; suelta(m, 'proton'); texto(m.x, m.y + 4.5, 'now ' + ELEMENTO_N[ELEMENTOS[m.elem]].toLowerCase(), AMAR); SON.cambia(m.x, m.y); } }
  if (fuerza === 2 && k > 0 && !DIF.jefeViejo && G.t - (m.tElemW || -9) > 2) { m.tElemW = G.t; texto(m.x, m.y + 4.5, 'a neutron becomes a proton', VIOL); SON.cambia(m.x, m.y); }      // la W dentro del núcleo es desintegración beta: no cambia el elemento que enseña la fase 2, que arranca protones
  if (k < 1 && G.t - (m.tReb || -9) > 0.9) { m.tReb = G.t; texto(m.x + ent(-1, 1), m.y + 3, k === 0 ? 'closed. Make it crash' : 'rebota', [0.6, 0.66, 0.75]); }
  return k;
}
function pulsoLuz(x, y) {
  const J = G.J; efecto({ k: 'pulso', x, y, z: 0.6, dur: 0.5, r: R_PULSO }); G.destello = Math.max(G.destello, 0.5); tiembla(4); SON.gamma(x, y); SON.hazOn(0.3, x, y);
  if (Math.hypot(J.x - x, J.y - y) < R_PULSO) danaJugador(24, x, y, BLANCO, 'pulso');
  for (const o of G.mon.slice()) { if (o.muerto || o.est === 'nace' || o.t === 'nucleo' || !TABLA[0][o.t]) continue; if (Math.hypot(o.x - x, o.y - y) < R_PULSO) danaMonstruo(o, 0, 30, x, y); }
}
function jefePaso(m, dt) {
  const J = G.J, B = G.jefe, T = TIPOS.nucleo, t = G.t, dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01, ux = dx / d, uy = dy / d; m.kx = m.ky = 0; m.atur = 0; m.golpe -= dt; m.jt += dt;
  if (B.fase < 3 && m.hp <= B.hpMax * 0.25 && (m.je === 'anda' || m.je === 'abierto')) { B.fase = 3; B.tFase = t; for (let i = 0; i < 15; i++) evento(6); m.je = 'centro'; m.jt = 0; m.sx = m.x; m.sy = m.y; m.plano = 0; texto(m.x, m.y + 5, 'Phase 3', AMAR); SON.hito(); SON.aviso(0, 0); SON.hazCarga(2.4, 0, 0); tiembla(5); m.lado2 = J.x > 0 ? -1 : 1; return; }
  if (m.je === 'centro') { const u = Math.min(1, m.jt / 1.2), e = u * u * (3 - 2 * u); m.x = m.sx + (0 - m.sx) * e; m.y = m.sy + (0 - m.sy) * e; if (u >= 1) { m.je = 'choca'; m.jt = 0; } return; }
  if (m.je === 'choca') { const u = Math.min(1, m.jt / 1.3); m.x2 = m.lado2 * (LIM.x + 8) * (1 - u * u); m.y2 = 0; if (d < T.r + 0.5) danaJugador(20, m.x, m.y, AMAR, 'nucleo');
    if (u >= 1) { G.vistos.plasma = 1; m.je = 'plasma'; m.jt = 0; m.temp = 1; m.cd = 2; m.tic = 0; m.hp = B.hpMax * 0.45; B.hpPlasma = m.hp; tiembla(10); G.destello = 1; G.parada = 0.12; SON.choque(m.x, m.y); SON.gamma(m.x, m.y);
      efecto({ k: 'aniq', x: m.x, y: m.y, z: 2.5, dur: 0.8, r: 5 }); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.5, r0: 20, r1: 360, dur: 0.8, col: BLANCO, gr: 3 }); const p = pies(m.x, m.y, 2.5); chispas(p[0], p[1], 90, BLANCO, NARANJA, 80, 460, 0, Math.PI, 0, 0.9, 2);
      texto(m.x, m.y + 5, 'quark soup, quarks set free', NARANJA); if (Math.hypot(J.x - m.x, J.y - m.y) < 6) danaJugador(30, m.x, m.y, BLANCO, 'plasma'); } return; }
  if (m.je === 'plasma') { m.temp -= dt / T_PLASMA; const R = radioPlasma(m); if (d > 1) { m.x += ux * 0.9 * dt; m.y += uy * 0.9 * dt; } m.x = clamp(m.x, -LIM.x + 4, LIM.x - 4); m.y = clamp(m.y, LIM.y0 + 4, LIM.y1 - 4);
    m.tic -= dt; if (m.tic <= 0) { m.tic = 0.4; if (d < R - 0.4) danaJugador(9, m.x, m.y, NARANJA, 'plasma'); }
    for (const o of G.mon) { if (o === m || o.muerto || o.est === 'nace' || !TIPOS[o.t].q) continue; if (Math.hypot(o.x - m.x, o.y - m.y) < R - 0.6) { o.hp -= 70 * dt; o.golpe = 0.05; if (o.hp <= 0) { o.muerto = true; G.fundidos++; const p = pies(o.x, o.y, 0.8); chispas(p[0], p[1], 10, [1, 0.9, 0.6], NARANJA, 30, 120, 0, Math.PI, 0, 0.4); } } }
    m.cd -= dt; if (m.cd <= 0) { m.cd = 2.6; if (G.mon.filter(q => !q.muerto).length < 8) { const a = azar() * 6.283, tp = ['pion', 'pion', 'kaon', 'proton'][Math.floor(azar() * 4)]; engendra(tp, clamp(m.x + Math.cos(a) * (R + 3), -25, 25), clamp(m.y + Math.sin(a) * (R + 3), -12, 12), { x: m.x + Math.cos(a) * R * 0.8, y: m.y + Math.sin(a) * R * 0.8 }); G.sueltos++; SON.vuelve(m.x, m.y); } }
    if (m.temp <= 0) { m.muerto = true; G.jefe = null; G.jefeFrio++; G.tJefe = t - B.t0; texto(m.x, m.y + 3, 'the plasma has cooled', GRIS); SON.decae(m.x, m.y); tiembla(5);
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + azar(), tp = ['pion', 'kaon', 'proton'][i % 3]; if (G.mon.filter(q => !q.muerto).length < 14) engendra(tp, clamp(m.x + Math.cos(a) * 5, -25, 25), clamp(m.y + Math.sin(a) * 5, -12, 12), { x: m.x, y: m.y }); } finOleada(1); }
    return; }
  const fase = m.hp <= B.hpMax * 0.55 ? 2 : 1; if (fase !== B.fase && B.fase < 3 && (m.je === 'anda' || m.je === 'abierto')) { B.fase = fase; B.tFase = t; for (let i = 0; i < 15; i++) evento(6); texto(m.x, m.y + 5, 'Phase ' + fase, AMAR); SON.hito(); tiembla(5); }
  if (m.je === 'entra') { const u = Math.min(1, m.jt / 1.7), e = 1 - Math.pow(1 - u, 3); m.x = m.ox + (m.nx - m.ox) * e; m.y = m.oy + (m.ny - m.oy) * e; m.plano = 1 - u; if (u >= 1) { m.je = 'anda'; m.jt = 0; m.plano = 0; SON.choque(m.x, m.y); tiembla(6); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.2, r0: 30, r1: 200, dur: 0.6, col: AMAR, gr: 3 }); } return; }
  if (m.je === 'anda') { m.esp = dx < 0; if (d > T.r + 1.5) { m.x += ux * T.vel * dt; m.y += uy * T.vel * dt; m.dist += T.vel * dt; } if (d < T.r + 0.5) danaJugador(20, m.x, m.y, AMAR, 'nucleo'); m.cd -= dt;
    if (m.cd <= 0) { m.roza = B.fase === 2 && m.nAt % 2 === 0; m.nAt++; m.je = 'carga'; m.jt = 0; m.fijo = false; SON.carga(1.0, m.x, m.y); } return; }
  if (m.je === 'carga') {                                             // aviso de 1,1 s. A los 0,8 fija la línea y ya no te sigue
    if (d < T.r + 0.5) danaJugador(20, m.x, m.y, AMAR, 'nucleo'); m.esp = dx < 0;
    if (!m.fijo) { if (m.roza) { const sg = m.nAt % 4 < 2 ? 1 : -1, px = J.x - uy * sg * 3.4, py = J.y + ux * sg * 3.4, l = Math.hypot(px - m.x, py - m.y) || 1; m.dx = (px - m.x) / l; m.dy = (py - m.y) / l; } else { m.dx = ux; m.dy = uy; }
      if (m.jt >= (DIF.jefeViejo ? 0.8 : 0.45)) { m.fijo = true; m.sx = m.x; m.sy = m.y; const c = corta(m.x, m.y, m.dx, m.dy); m.ex = c ? (((c[2] - m.x) * m.dx + (c[3] - m.y) * m.dy) > 0 ? c[2] : c[0]) : m.x; m.ey = c ? (((c[2] - m.x) * m.dx + (c[3] - m.y) * m.dy) > 0 ? c[3] : c[1]) : m.y;
        if (m.roza) { const u = Math.max(2, (J.x - m.x) * m.dx + (J.y - m.y) * m.dy); m.bx = m.x + m.dx * u; m.by = m.y + m.dy * u; m.pulso = false; } } }
    if (m.jt >= 1.1) { m.je = 'corre'; m.jt = 0; SON.embiste(m.x, m.y); } return; }
  if (m.je === 'corre') { const v = (m.roza ? 30 : 26) * (1 + 0.12 * m.elem); m.x += m.dx * v * dt; m.y += m.dy * v * dt; m.plano = 1; m.esp = m.dx < 0; if (d < T.r + 0.6) danaJugador(30, m.x, m.y, AMAR, 'nucleo');
    if (m.roza && !m.pulso && (m.x - m.bx) * m.dx + (m.y - m.by) * m.dy >= 0) { m.pulso = true; pulsoLuz(m.bx, m.by); }
    let tope = false; for (const o of G.objetos) { if (o.fuera || Math.hypot(o.x - m.x, o.y - m.y) > T.r + 0.8) continue; if (o.k === 'bloque') { rompeBloque(o); tope = true; texto(m.x, m.y + 4, 'into the lead', GRIS); } else cascada(o, m.dx, m.dy, true); }
    if (tope || Math.abs(m.x) > LIM.x - T.r || m.y < LIM.y0 + T.r || m.y > LIM.y1 - T.r || m.jt > 3) { m.x = clamp(m.x, -LIM.x + T.r, LIM.x - T.r); m.y = clamp(m.y, LIM.y0 + T.r, LIM.y1 - T.r); m.je = 'abierto'; m.jt = 0; m.plano = 0; tiembla(8); G.parada = 0.05; SON.choque(m.x, m.y);
      efecto({ k: 'onda', x: m.x, y: m.y, z: 0.4, r0: 30, r1: 220, dur: 0.5, col: BLANCO, gr: 3 }); const p = pies(m.x, m.y, 2); chispas(p[0], p[1], 40, BLANCO, AMAR, 60, 360, 0, Math.PI, 200, 0.6); } return; }
  if (m.je === 'abierto') { if (m.jt >= 2.4) { m.je = 'anda'; m.jt = 0; m.cd = ent(1.0, 1.8); } return; }
}
function jefeMuere(m) {
  const B = G.jefe; m.muerto = true; G.total++; G.jefe = null; G.jefeGanado++; G.tJefe = G.t - B.t0; tiembla(10); G.destello = 1; G.parada = 0.12; SON.choque(m.x, m.y); SON.hito();
  efecto({ k: 'aniq', x: m.x, y: m.y, z: 2.5, dur: 0.8, r: 4 }); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.5, r0: 20, r1: 320, dur: 0.8, col: AMAR, gr: 3 }); const p = pies(m.x, m.y, 2.5); chispas(p[0], p[1], 90, BLANCO, NARANJA, 80, 460, 0, Math.PI, 220, 0.9, 2);
  texto(m.x, m.y + 4, 'Nucleus broken', AMAR); mide('nucleo'); for (let i = 0; i < 20; i++) evento(6, '*'); if (!G.fin) { finOleada(2); G.J.hp = Math.min(100, G.J.hp + 40); }
}
// ---------- la máquina: haces y choques ----------
function borde(x, y, ang) {                                         // desde (x, y) hacia atrás hasta el muro
  const dx = -Math.cos(ang), dy = -Math.sin(ang); let t = 1e9;
  if (dx > 0) t = Math.min(t, (28 - x) / dx); if (dx < 0) t = Math.min(t, (-28 - x) / dx); if (dy > 0) t = Math.min(t, (15 - y) / dy); if (dy < 0) t = Math.min(t, (-15 - y) / dy);
  return [x + dx * t, y + dy * t];
}
function programaChoque(xf, yf) {
  let x, y, n = 0; do { x = ent(-21, 21); y = ent(-9.5, 9.5); n++; } while (Math.hypot(x - G.J.x, y - G.J.y) < 5 && n < 20); if (xf !== undefined) { x = xf; y = yf; }      /* el prólogo y el tutorial eligen dónde */
  const a1 = azar() * 6.283, a2 = a1 + ent(1.0, 2.6) * (azar() < 0.5 ? 1 : -1), t0 = G.t + TIEMPOS.choque.aviso; const c = { x, y, t0, hecho: false, rayos: [], sem: azar() * 100 };
  for (const a of [a1, a2]) { const b = borde(x, y, a); G.haces.push({ x0: b[0], y0: b[1], x1: x, y1: y, av: G.t, on: t0 - TIEMPOS.choque.hazAntes, off: t0 + TIEMPOS.choque.hazDespues, sem: azar() * 10, choque: c, sonado: false }); }
  const nr = Math.min(5, 2 + Math.floor(azar() * 2) + Math.floor((G.c9 ? c9O() : G.oleada) / (G.c9 ? 6 : 3))); let ang = azar() * 6.283;
  for (let i = 0; i < nr; i++) { ang += ent(0.75, 6.283 / nr + 0.5); const largo = ent(6, 12); c.rayos.push({ ang, largo, tc: largo / V_RAYO, sem: azar() * 10 }); }
  G.choques.push(c); SON.aviso(x, y); SON.hazCarga(TIEMPOS.choque.aviso - TIEMPOS.choque.hazAntes, x, y);
}
function programaHaz() {
  const lados = [() => [-28, ent(-13, 13)], () => [28, ent(-13, 13)], () => [ent(-26, 26), 15], () => [ent(-26, 26), -15]]; const i = Math.floor(azar() * 4); let j = Math.floor(azar() * 4); if (j === i) j = (j + 1) % 4;
  const a = lados[i](), b = lados[j](); G.haces.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], av: G.t, on: G.t + TIEMPOS.haz.aviso, off: G.t + TIEMPOS.haz.aviso + ent(TIEMPOS.haz.dura[0], TIEMPOS.haz.dura[1]), sem: azar() * 10, choque: null, sonado: false }); SON.aviso((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); SON.hazCarga(TIEMPOS.haz.aviso, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
}
function estalla(c) {
  c.hecho = true; const cerca = Math.hypot(G.J.x - c.x, G.J.y - c.y) < 9; tiembla(cerca ? 3.5 : 0.8); if (cerca) G.destello = Math.max(G.destello, 0.35); efecto({ k: 'luz', x: c.x, y: c.y, z: 1, dur: 0.25, col: [0.85, 0.95, 1], r: 70, fz: 2.6, lf: 1 }); SON.choque(c.x, c.y);      /* la máquina ya no blanquea la pantalla ni para el juego: destello local, y sacude solo si estás cerca */
  for (const r of c.rayos) for (const o of G.objetos) { if (o.fuera || o.k !== 'bloque') continue; const dx = o.x - c.x, dy = o.y - c.y, sl = dx * Math.cos(r.ang) + dy * Math.sin(r.ang); if (sl > 0 && sl < r.largo && Math.abs(dx * Math.sin(r.ang) - dy * Math.cos(r.ang)) < 0.95) { r.largo = Math.max(0.5, sl - 0.6); r.tc = r.largo / V_RAYO; desgasta(o); } }      // el plomo para los rayos
  const p = pant(c.x, c.y, 1); chispas(p[0], p[1], 44, BLANCO, [0.6, 0.9, 1], 60, 420, 0, Math.PI, 0, 0.6);
  G.calcos.push({ f: 'grieta_' + Math.floor(azar() * 4), x: c.x, y: c.y, t0: G.t, frio: false }); if (G.calcos.length > 30) G.calcos.shift();
  const vivos = G.mon.filter(m => !m.muerto).length; const cuantos = G.estres ? 0 : Math.max(0, Math.min(G.t < 20 ? 1 : G.c9 ? c9Cuantos() : 2 + DIF.presion + Math.floor(G.oleada / 2), (G.c9 ? CURVA9.techo(c9O()) : 16) - vivos));      // los primeros 20 s, de uno en uno: tiempo para aprender a moverse
  // De un choque de protones salen sobre todo piones (y kaones, que aquí aún no hay). A veces sale un bosón W, que no llega a verse: lo que se ve es el leptón y el neutrino en que se deshace.
  const P = PROGRAMAS[G.programa] || PROGRAMAS.fijo, pesa = (k, n) => { for (let i = 0; i < Math.round(n * (P.peso[k] || 1)); i++) bolsa.push(k); }, bolsa = [];      /* el programa del turno decide pesos y orden */
  if (P.base) { for (const k in P.base) pesa(k, P.base[k]); } else { pesa('chispa', G.oleada >= (G.c9 ? 9 : 5) ? 1 : 2); pesa('proton', 2); } P.orden.forEach((k, i) => { if (G.oleada >= (P.entra ? P.entra[i] : G.c9 ? CURVA9.entra(i) : 2 + i)) pesa(k, k === 'par_e' || k === 'par_p' ? 4 : k === 'pion' ? 3 : 2); });      /* los pares de antimateria pesan como el resto: son la materia prima de la aniquilación dirigida */      /* una cosa nueva por oleada, en el orden del programa. La chispa pesa menos desde la oleada 5 */      // la extrañeza y la antimateria salen siempre de dos en dos
  const sale = (t, anti, a0) => { const a = a0 === undefined ? azar() * 6.283 : a0, d = a0 === undefined ? ent(2.5, 5.5) : 5.5; return engendra(t, clamp(c.x + Math.cos(a) * d, -25, 25), clamp(c.y + Math.sin(a) * d, -12, 12), c, anti); };
  /* lo que sale del choque conserva la carga y el número de leptones. La mitad o más son piones, que es lo que más sale de un choque de verdad:
     primero va lo que pide el programa y luego piones con el signo que equilibra la carga. El electrón suelto sale con la flecha de su antineutrino */
  let Q = 0, hechos = 0; const nb = cuantos <= 1 ? cuantos : Math.ceil(cuantos / 2), sq = (t, anti, a0) => { Q += carga(t, anti); hechos++; return sale(t, anti, a0); }; const sv = (v, anti, a0) => { Q += carga(VARIANTES[v].de, anti); hechos++; const an = a0 === undefined ? azar() * 6.283 : a0, d = a0 === undefined ? ent(2.5, 5.5) : 5.5; return engendraVar(v, clamp(c.x + Math.cos(an) * d, -25, 25), clamp(c.y + Math.sin(an) * d, -12, 12), c, anti); };
  while (hechos < nb) { const q = bolsa[Math.floor(azar() * bolsa.length)];
    if (typeof NACE9 !== 'undefined' && NACE9[q]) { NACE9[q](sq, c); continue; }      /* un ente que se registra en NACE9 manda sobre la clave fija */
    if (q === 'We' || q === 'Wmu') { sq(q === 'We' ? 'chispa' : 'muon', false); const nu = sq('neutrino', true); nu.sabor = q === 'We' ? 'e' : 'mu'; /* un W negativo: leptón negativo y su antineutrino */ }
    else if (q === 'KK') { sq('kaon', false); sq('kaon', true); }      /* kaón y antikaón: la extrañeza sale a pares */
    else if (q === 'par_e' || q === 'par_p') { const a = azar() * 6.283, t = q === 'par_e' ? 'chispa' : 'proton'; sq(t, false, a); sq(t, true, a + Math.PI); G.pares++; }
    else if (q === 'par_tau') { if (typeof NACE9 !== 'undefined' && NACE9.par_tau) NACE9.par_tau(sq, c); else { const a = azar() * 6.283; sv('tau', false, a); sv('tau', true, a + Math.PI); G.pares++; } }      /* el Z también da parejas de tauones. el tauón es un tipo propio de ente_tau.js, nace a pares con el mismo reloj */
    else if (q === 'KL') { sq('kaon'); sv('lambda', false); }      /* producción asociada: el kaón se lleva la antiextrañeza y el lambda la extrañeza. La extrañeza se conserva */
    else if (q === 'chispa') { const e = sq('chispa', false); flecha(c.x, c.y, azar() * 6.283, e, true); const ne = typeof chispaEnjambre === 'function' ? chispaEnjambre(cuantos - hechos + 1) : 0; e.enj = e.id; e.lat = e.id % 2 ? 1 : -1; for (let i = 0; i < ne; i++) { const o = sale('chispa', false); o.enj = e.id; o.lat = e.lat; hechos++; } }      /* El resto del enjambre es la nube que el choque arranca de la pared, que se queda los iones */
    else if (q === 'pion') sq('pion', azar() < 0.5);
    else if (typeof NACE9 !== 'undefined' && NACE9[q]) NACE9[q](sq, c);      /* los monstruos nuevos que nacen de forma especial */
    else sq(q, false); }
  while (hechos < cuantos || (cuantos > 1 && Q !== 0 && hechos < cuantos + 2)) sq('pion', Q > 0 ? true : Q < 0 ? false : azar() < 0.5);
  G.cargaChoque = Q;      /* lo que queda sin equilibrar, que solo pasa en el primer choque de uno en uno, se lo lleva el resto del haz */
  if (Math.hypot(G.J.x - c.x, G.J.y - c.y) < 2.2) danaJugador(25, c.x, c.y, CIAN, 'choque');
}
// Apuntado automático del táctil.
function apuntaDedos(E, fuerza) { const J = G.J; let mj = null, md = 1e9, dj = 0;
  for (const m of G.mon) { if (m.muerto || m.est === 'nace' || m.sale) continue; const d = Math.hypot(m.x - J.x, m.y - J.y); if (d - TIPOS[m.t].r > 16) continue; const util = fuerza === 2 ? !!efectoW(m) : TABLA[fuerza][m.t] > 0, v = d * (util ? 1 : 1000) * (m.t === 'nucleo' && m.je === 'abierto' ? 0.3 : 1);      /* alcance al borde del blanco y el jefe abierto primero */ if (v < md) { md = v; mj = m; dj = d; } }      /* con la W busca lo que la W puede cambiar */
  G.objetivo = mj ? mj.id : 0; if (mj) { E.apx = mj.x; E.apy = mj.y; E.fuego = fuerza !== 1 || dj < INSTRUMENTOS[J.inst[1]].alcance * J.m.alcG + 0.4 + TIPOS[mj.t].r; } else { E.apx = J.x + J.fx * 8; E.apy = J.y + J.fy * 8; E.fuego = false; }
  return E; }
// Elegir una de las tres piezas de la pausa entre oleadas. i < 0 no coge ninguna.
function elige(i) { const E = G.eleccion; if (!E) return; const lote = G.modulos.filter(mo => mo.lote === E.lote && !mo.off && !mo.cogido), mo = lote[i];
  G.eleccion = null; const t = G.t;
  if (mo) { mo.cogido = t; aplicaMejora(G.J.m, mo.mej, mo.rar); G.mejoras.push(mo.mej.id + mo.rar); compruebaSinergias(); texto(G.J.x, G.J.y + 2.4, mo.mej.n, FAM_COL[mo.mej.fam]); SON.mejora(G.J.x, G.J.y); efecto({ k: 'onda', x: G.J.x, y: G.J.y, z: 0.6, r0: 8, r1: 70, dur: 0.5, col: FAM_COL[mo.mej.fam], gr: 2 }); }
  for (const o of lote) if (o !== mo) o.off = t; }
// ---------- un paso de simulación ----------
function paso(E) {
  if (G.eleccion) return;                                           // pausa entre oleadas: nada se mueve hasta que eliges
  const dt = PASO, J = G.J; G.t += dt; const t = G.t;
  if (G.fin) { G.destello *= 0.9; return; }
  const fs_ = PROGRAMAS[G.programa].fondo * FONDO_SEG * DIF.fondo * (G.fondoK || 1) * (G.c9 ? (G.niv ? G.nivFondo || 1 : CURVA9.fondo) : 1) * ((G.niv && typeof NIV_OLAS !== 'undefined' && G.oleada >= NIV_OLAS) ? 0 : 1); G.bkgT += fs_ * dt; G.bkgAcu += fs_ * dt; while (G.bkgAcu >= 1) { G.bkgAcu--; G.hist[clamp(binFondo(azarV()), 0, 23)]++; } if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) sigmaAhora();      // el fondo entra con el tiempo
  // --- el físico ---
  let ix = (E.der ? 1 : 0) - (E.izq ? 1 : 0) + (E.mx || 0), iy = (E.arr ? 1 : 0) - (E.aba ? 1 : 0) + (E.my || 0); const il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
  const ax = E.apx - J.x, ay = E.apy - J.y, al = Math.hypot(ax, ay) || 1; J.fx = ax / al; J.fy = ay / al;
  J.dashCd -= dt; J.inv -= dt; J.golpe -= dt; J.cd -= dt; J.retro = Math.max(0, J.retro - dt * 9);
  if (E.salto && J.dashCd <= 0 && J.dash <= 0) { J.dash = 0.17; J.dashCd = 0.85 * J.m.dash; const l = il > 0.1 ? 1 : 0; let ax = J.fx, ay = J.fy; if (!l) { let bd = 1e9, ob = null; for (const m of G.mon) { if (m.muerto || m.est === 'nace' || m.sale) continue; const d = Math.hypot(m.x - J.x, m.y - J.y) - (m.est === 'ataca' ? 4 : 0); if (d < bd) { bd = d; ob = m; } } if (ob) { const dx = J.x - ob.x, dy = J.y - ob.y, d = Math.hypot(dx, dy) || 1; ax = dx / d; ay = dy / d; } } J.ddx = l ? ix / il : ax; J.ddy = l ? iy / il : ay; SON.dash(J.ddx); J.tDash = G.t; { const p = pies(J.x, J.y); chispas(p[0], p[1] - 2, 10, [0.75, 0.78, 0.86], [0.35, 0.38, 0.48], 30, 110, Math.atan2(J.ddy, -J.ddx), 0.9, 120, 0.35, 2); } }      /* polvo al salir de la esquiva */      /* quieto, esquiva lejos del peligro */
  if (J.dash > 0) { J.dash -= dt; J.vx = J.ddx * 23; J.vy = J.ddy * 23; }
  else { const vel = 6.4, k = 1 - Math.exp(-dt * 18); J.vx += (ix * vel - J.vx) * k; J.vy += (iy * vel - J.vy) * k; }
  J.tecCd -= dt; if (E.tec && J.tec && J.tecCd <= 0) usaTecnica(E); if (E.ulti && J.ulti >= 1 && !G.descarga && !G.ulti) { if (typeof ultiLanza === 'function') ultiLanza(E); else usaUlti(); }      /* La ulti del rango, en carrera.js */
  if (G.descarga && t >= G.descarga.on) { const D = G.descarga, s0 = D.s; if (!D.sonado) { D.sonado = true; SON.hazOn(2.2, D.ox, D.oy); tiembla(6); G.destello = 0.6; } D.s += V_DESCARGA * dt; tiembla(1.6);
    for (const m of G.mon.slice()) { if (m.muerto || m.est === 'nace' || D.no[m.id]) continue; const pr = (m.x - D.ox) * D.fx + (m.y - D.oy) * D.fy; if (pr < s0 - 1 - TIPOS[m.t].r || pr > D.s + 0.4) continue; D.no[m.id] = 1; D.n++; if (golpeBruto(m, 140, m.x - D.fx, m.y - D.fy)) { m.kx += D.fx * 9; m.ky += D.fy * 9; } }      /* Lo que solo siente la débil no se empuja */
    for (const o of G.objetos) { if (o.fuera) continue; const pr = (o.x - D.ox) * D.fx + (o.y - D.oy) * D.fy; if (pr < s0 - 1 || pr > D.s + 0.4) continue; if (o.k === 'blanco') cascada(o, D.fx, D.fy, false); else rompeBloque(o); }
    const pj = (J.x - D.ox) * D.fx + (J.y - D.oy) * D.fy; if (pj > s0 - 0.6 && pj < D.s + 0.6 && J.inv <= 0) { J.vx -= D.fx * 14; J.vy -= D.fy * 14; J.inv = 0.4; }      // tu propia descarga te aparta pero no te hiere. Licencia de juego: de ahí venían muertes tontas
    if (!corta(D.ox + D.fx * D.s, D.oy + D.fy * D.s, -D.fy, D.fx)) G.descarga = null; }
  if (G.ulti && typeof ultiPaso === 'function') ultiPaso(dt);      /* Las ultis de los rangos 2 a 10 */
  if (J.liana) { const m = G.mon.find(q => q.id === J.liana.id && !q.muerto), L = J.liana; if (!m || t - L.t0 > 0.7) J.liana = null; else { const dx = m.x - J.x, dy = m.y - J.y, d = Math.hypot(dx, dy) || 0.01;      // la liana: las cuerdas se encogen y te llevan
      if (d < TIPOS[m.t].r + 1.3) { J.liana = null; J.vx = J.vy = 0; J.inv = Math.max(J.inv, 0.25); danaMonstruo(m, 1, 45 * J.m.danG, J.x, J.y); tiembla(3); for (const o of G.mon) { if (o === m || o.muerto || o.t === 'nucleo') continue; const ex = o.x - J.x, ey = o.y - J.y, e = Math.hypot(ex, ey) || 0.01; if (e < 3.5) { o.kx += ex / e * 10; o.ky += ey / e * 10; } } }
      else { J.vx = dx / d * 36; J.vy = dy / d * 36; J.fx = dx / d; J.fy = dy / d; } } }
  J.x = clamp(J.x + J.vx * dt, -LIM.x, LIM.x); J.y = clamp(J.y + J.vy * dt, LIM.y0, LIM.y1);
  for (const o of G.objetos) { if (o.fuera) continue; const dx = J.x - o.x, dy = J.y - o.y, d = Math.hypot(dx, dy) || 0.01; if (d < 1.25) { J.x = o.x + dx / d * 1.25; J.y = o.y + dy / d * 1.25; } } /* los objetos son macizos */
  const sp = Math.hypot(J.vx, J.vy); J.corre = sp > 0.8; if (J.corre) { const d0 = J.dist; J.dist += sp * dt; if (Math.floor(d0 / 0.85) !== Math.floor(J.dist / 0.85) && J.dash <= 0) SON.pisada(); }
  if (J.hp < 30 && Math.floor(t / 0.95) !== Math.floor((t - dt) / 0.95)) SON.latido();
  if (E.fuerza !== undefined && E.fuerza !== J.fuerza) { J.fuerza = E.fuerza; J.cd = Math.max(J.cd, 0.12); SON.fuerza && SON.fuerza(E.fuerza); }
  J.apreta = !!E.fuego;
  if (E.fuego && J.cd <= 0) {
    const I = INSTRUMENTOS[J.inst[J.fuerza]]; J.cad = I.cad * (J.fuerza === 0 ? J.m.cadF : J.fuerza === 2 ? J.m.cadW : 1); J.cd = J.cad; J.retro = 1; J.tTiro = t; J.kTiro = J.fuerza; J.patada = I.patada; if (I.dispara === 'laser') SON.laser(); else { SON.tiro(J.fuerza); tiembla(J.fuerza === 0 ? 0.35 : 0.9); }
    DISPARA[I.dispara](J, I, J.x + J.fx * 1.79, J.y + J.fy * 1.41);
  }
  // --- disparos ---
  const nuevos = [];
  for (const s of G.tiros) {
    s.v -= dt; if (s.k === 2 && t < G.campo) { const w = 0.5 * dt, c = Math.cos(w), sn = Math.sin(w), vx = s.vx * c - s.vy * sn; s.vy = s.vx * sn + s.vy * c; s.vx = vx; }      // la bola de W lleva carga: en el campo se tuerce. La de Z es neutra y sigue recta
    const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
    if (s.k === 0) { let paro = false; for (const o of G.objetos) { if (o.fuera || distSeg(o.x, o.y, s.x, s.y, nx, ny) > 0.85) continue; paro = true; s.v = -1; golpeObjeto(o, s.d * J.m.danF * s.f, s.vx, s.vy); break; } if (paro) continue; }
    for (const m of G.mon) { if (m.muerto || m.est === 'nace' || (m.z || 0) > 2.2 || s.no[m.id]) continue;
      if (distSeg(m.x, m.y, s.x, s.y, nx, ny) < TIPOS[m.t].r + (s.k === 2 ? 0.45 : 0.2)) {
        if (s.k === 0) { if (danaMonstruo(m, 0, s.d * J.m.danF * s.f, s.x, s.y)) { s.v = -1; efecto({ k: 'luz', x: m.x, y: m.y, z: 0.8, dur: 0.1, col: AMBAR, r: 18, fz: 1.2, lf: 0.5 }); efecto({ k: 'impF', x: m.x - s.vx / 34 * TIPOS[m.t].r * 0.7, y: m.y - s.vy / 34 * TIPOS[m.t].r * 0.7, z: 0.9, dur: 0.16, ang: Math.atan2(s.vy, s.vx), sem: m.id + t });
            if (s.reb > 0) { let o2 = null, od = 9; for (const o of G.mon) { if (o === m || o.muerto || o.est === 'nace' || !TABLA[0][o.t]) continue; const d2 = Math.hypot(o.x - m.x, o.y - m.y); if (d2 < od) { od = d2; o2 = o; } }      // Compton: el fotón sale rebotado con menos energía
              if (o2) nuevos.push({ k: 0, x: m.x, y: m.y, vx: (o2.x - m.x) / od * 34, vy: (o2.y - m.y) / od * 34, v: 0.4, no: { [m.id]: 1 }, reb: s.reb - 1, f: s.f * 0.6, d: s.d }); }
            break; } else s.no[m.id] = 1; }
        else if (s.k === 2 && !efectoW(m)) { transforma(m, s); s.no[m.id] = 1; }      // el orbe de la W pasa por lo que no puede cambiar y dice por qué
        else { s.v = -1; s.boom = true; break; } } }
    s.x = nx; s.y = ny; if (Math.abs(s.x) > 28 || Math.abs(s.y) > 15) s.v = -1;
    if (s.k === 3 && s.v <= 0) estallaZ(s);
    if (s.k === 2 && s.v <= 0) {                                    // la débil estalla y toca a todo lo que haya cerca, neutrinos incluidos
      for (const m of G.mon.slice()) { if (m.muerto || m.est === 'nace' || !efectoW(m)) continue; if (Math.hypot(m.x - s.x, m.y - s.y) < s.r + TIPOS[m.t].r) transforma(m, s); }
      efecto({ k: 'impW', x: s.x, y: s.y, z: 0.7, dur: 0.42, r: s.r }); efecto({ k: 'luz', x: s.x, y: s.y, z: 0.8, dur: 0.2, col: VIOL, r: 26, fz: 1.6, lf: 0.6 });
      const p = pies(s.x, s.y, 0.6); chispas(p[0], p[1], 14, BLANCO, VIOL, 30, 130, 0, Math.PI, 0, 0.3); SON.toque(s.x, s.y); }
  }
  G.tiros = G.tiros.filter(s => s.v > 0).concat(nuevos);
  // --- la máquina ---
  // La máquina pide luminosidad. Con la sala vacía el reloj de la oleada corre tres veces más y el siguiente choque llega antes. Matar deprisa adelanta la partida.
  const vivosAhora = G.mon.reduce((n, m) => n + (m.muerto || m.sale ? 0 : 1), 0), hayChoque = G.choques.some(c => !c.hecho); G.vaciaSala = !G.jefe && !G.calma && vivosAhora <= 1 && !hayChoque && G.grupos.every(g => g.fuera);
  if (G.vaciaSala && G.t > 6) { G.sigChoque = Math.min(G.sigChoque, 0.7); G.tVacia = (G.tVacia || 0) + dt; }
  if (!G.jefe && !G.higgs && !G.calma && G.t > 6 && vivosAhora < 2 && !hayChoque) { G.tPoco = (G.tPoco || 0) + dt; if (G.tPoco > 2.2) { G.tPoco = 0; programaChoque(); } } else G.tPoco = 0;      /* nunca más de 3 s con menos de dos monstruos fuera de la calma: el choque tarda 1,1 s en abrir */
  if (G.niv) nivOleada(dt); else if (G.c9) c9Oleada(dt); else if (!G.jefe && !G.higgs) { G.tOleada += dt * (G.vaciaSala && G.t > 6 ? 3 : 1); if (G.tOleada > OLEADA_MAX || G.sigmaMax - (G.sigOla || 0) >= SIGMA_OLEADA) { G.tOleada = 0; G.evOla = G.eventos; G.sigOla = G.sigmaMax; G.oleada++; (G.tOla = G.tOla || []).push(+G.t.toFixed(1)); finOleada(); } }      /* la oleada llega por la señal: cada tercio de sigma, o a los 45 s si la sala se atasca. La dureza va con lo descubierto, no con cuánto matas */
  if (G.jefePend && t >= G.jefePend) { G.jefePend = 0; entraJefe(); }
  if (G.higgs) pasoHiggs(dt);
  if (G.calma > 0) G.calma -= dt; else if (!G.jefe && !G.jefePend && !G.higgs) { G.sigChoque -= dt * (G.ritmo || 1); G.sigHaz -= dt * (G.ritmo || 1); }      // con el jefe en la sala la máquina calla
  for (const mo of G.modulos) { if (mo.off || mo.cogido) continue; if (t > mo.hasta) { mo.off = t; continue; }
    if (t - mo.t0 > 0.6 && Math.hypot(J.x - mo.x, J.y - mo.y) < 1.35) { mo.cogido = t; aplicaMejora(J.m, mo.mej, mo.rar); G.mejoras.push(mo.mej.id + mo.rar); texto(mo.x, mo.y + 1.6, mo.mej.n, FAM_COL[mo.mej.fam]); SON.mejora(mo.x, mo.y);
      efecto({ k: 'onda', x: mo.x, y: mo.y, z: 0.6, r0: 8, r1: 70, dur: 0.5, col: FAM_COL[mo.mej.fam], gr: 2 }); for (const o of G.modulos) if (o !== mo && o.lote === mo.lote && !o.off) o.off = t; } }
  G.modulos = G.modulos.filter(mo => !(mo.off && t - mo.off > 0.7) && !(mo.cogido && t - mo.cogido > 0.5));
  G.gammas = G.gammas.filter(g => t - g.t0 < 0.22); G.flechas = G.flechas.filter(f => t - f.t0 < 3.5); G.caidos = G.caidos.filter(c => t - c.t0 < 0.25); G.tuneles = G.tuneles.filter(g => t - g.t0 < 0.45);
  for (const c of G.colis) { const ed = t - c.t0, w = Math.max(0, 2.4 * (1 - ed / 0.5)), nx = -c.uy, ny = c.ux;                                  // las mordazas empujan hacia el eje y al cerrarse aplastan
    for (const m of G.mon) { if (m.muerto || m.est === 'nace' || m.t === 'neutrino' || m.t === 'nucleo') continue; const dx = m.x - c.x, dy = m.y - c.y, sl = dx * c.ux + dy * c.uy, la = dx * nx + dy * ny, r = TIPOS[m.t].r; if (sl < -r || sl > 14 + r || Math.abs(la) > 2.6 + r) continue;
      if (ed < 0.5) { const lim = w + r * 0.4; if (Math.abs(la) > lim) { const e = (Math.abs(la) - lim) * Math.sign(la); m.x -= nx * e; m.y -= ny * e; m.atur = Math.max(m.atur, 0.15); } } }
    if (ed >= 0.5 && !c.hecho) { c.hecho = true; tiembla(7); G.parada = 0.06; for (const m of G.mon.slice()) { if (m.muerto || m.est === 'nace') continue; const dx = m.x - c.x, dy = m.y - c.y, sl = dx * c.ux + dy * c.uy, la = dx * nx + dy * ny, r = TIPOS[m.t].r; if (sl > -r && sl < 14 + r && Math.abs(la) < 0.9 + r) golpeBruto(m, 75, c.x, c.y); } } }
  G.colis = G.colis.filter(c => t - c.t0 < 0.95); G.chorros = G.chorros.filter(c => t - c.t0 < 0.3);
  for (const h of G.mitades) { h.x += h.vx * dt; h.y += h.vy * dt; if (!h.ve) continue; for (const m of G.mon.slice()) { if (m.muerto || m.est === 'nace' || h.no[m.id]) continue; if (Math.hypot(m.x - h.x, m.y - h.y) < TIPOS[m.t].r + 0.5) { h.no[m.id] = 1; golpeBruto(m, 16, h.x, h.y); m.kx += h.vx * 0.3; m.ky += h.vy * 0.3; } } }
  G.mitades = G.mitades.filter(h => t - h.t0 < 0.45);
  if (G.sigChoque <= 0) { programaChoque(); G.sigChoque = G.estres ? 2.5 : (G.c9 ? CURVA9.intervalo(c9O()) : Math.max(2.0, 4.6 - G.oleada * 0.35)) * ent(0.85, 1.2) * (G.J.hp < 35 && (G.c9 || G.oleada <= 5) ? (G.c9 ? 1.3 : 1.6) : 1); /* si vas muy justo en las primeras oleadas, la máquina respira */ }
  if (G.sigHaz <= 0) { programaHaz(); G.sigHaz = G.estres ? 1.5 : (G.c9 ? CURVA9.hazCada(c9O()) : Math.max(2.4, 6 - G.oleada * 0.5)) * ent(0.8, 1.3); }
  for (const b of G.haces) {
    if (t >= b.on && !b.sonado) { b.sonado = true; if (!b.choque) haceSombra(b); if (!b.choque || b === G.haces.find(q => q.choque === b.choque)) SON.hazOn(b.off - b.on, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2); }
    if (t >= b.on + 0.07 && t < b.off && distSeg(J.x, J.y, b.x0, b.y0, b.x1, b.y1) < 0.6) danaJugador(G.c9 ? CURVA9.hazDano(c9O()) : G.oleada <= 3 ? 12 : G.oleada <= 5 ? 20 : G.oleada <= 7 ? 25 : 30, J.x - (b.y1 - b.y0), J.y + (b.x1 - b.x0), CIAN, 'haz');      // el haz pega menos en las primeras oleadas: es donde se aprende a mirarlo
  }
  G.haces = G.haces.filter(b => t < b.off + 1.7);
  for (const c of G.choques) {
    if (!c.hecho && t >= c.t0) estalla(c);
    if (c.hecho) { const ed = t - c.t0 - 0.02; if (ed > 0) for (const r of c.rayos) { if (ed > r.tc + 0.2) continue; const lg = r.largo * Math.min(1, ed / r.tc); if (!r.son && ed > 0.01) { r.son = true; if (r === c.rayos[0]) SON.rayo(c.x, c.y, 0.8); }
      if (distSeg(J.x, J.y, c.x, c.y, c.x + Math.cos(r.ang) * lg, c.y + Math.sin(r.ang) * lg) < 0.55) danaJugador(18, c.x, c.y, ROSA, 'rayo'); } }
  }
  G.choques = G.choques.filter(c => t < c.t0 + 2);
  if (typeof m9Mundo === 'function') m9Mundo(dt);      /* balas, conos y trazas de monstruos9.js */
  if (typeof chispaMundoPaso === 'function') chispaMundoPaso(dt);      
  if (typeof muonMundo === 'function') muonMundo(dt);      
  if (typeof pionMundo === 'function') pionMundo(dt);      
  if (typeof rhoMundo === 'function') rhoMundo(dt);      
  if (typeof positronMundo === 'function') positronMundo(dt);      /* Aniquilaciones, fotones de 511 keV y el momento épico del positrón (ente_positron.js) */
  // --- monstruos ---
  for (const m of G.mon) {
    if (m.muerto) continue; if (m.t === 'nucleo') { jefePaso(m, dt); continue; } if (TIPOS[m.t].m9) { m9Paso(m, dt); continue; } const T = TIPOS[m.t]; m.golpe -= dt; m.cd -= dt; m.cae += dt;
    m.x += m.kx * dt; m.y += m.ky * dt; m.kx *= 0.86; m.ky *= 0.86;
    if (m.t === 'chispa' && m.anti && typeof positronPaso === 'function' && positronPaso(m, dt)) continue;      /* El positrón con su paso propio */
    let dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.001; const ux = dx / d, uy = dy / d;
    if (m.est === 'nace') {                                         // sale despedido del choque
      m.q += dt / m.dur; const u = Math.min(1, m.q); m.x = m.ox + (m.nx - m.ox) * u; m.y = m.oy + (m.ny - m.oy) * u; m.z = 1.0 * (1 - u) + 2.4 * 4 * u * (1 - u);
      if (m.t === 'muon' && !m.var && typeof muonNace === 'function') muonNace(m, u);      
      if (u >= 1) { m.est = 'vive'; m.z = 0; m.cae = 0; const p = pies(m.x, m.y); chispas(p[0], p[1] - 2, 12, ROSA_P, ROSA, 30, 80, -Math.PI / 2, 1.5, 160, 0.3); efecto({ k: 'onda', x: m.x, y: m.y, z: 0, r0: 20, r1: 46, dur: 0.6, col: ROSA_P, gr: 2 }); }
      continue; }
    if (m.sale) { const ax = LIM.x - Math.abs(m.x), ay = Math.min(m.y - LIM.y0, LIM.y1 - m.y), sx = ax < ay ? Math.sign(m.x || 1) : 0, sy = ax < ay ? 0 : (m.y - LIM.y0 < LIM.y1 - m.y ? -1 : 1);      // el neutrino se va por la pared: nada lo retiene
      m.x += sx * 7 * dt; m.y += sy * 7 * dt; m.sal = (m.sal || 0) + dt; if (Math.abs(m.x) > LIM.x + 2.5 || m.y < LIM.y0 - 2.5 || m.y > LIM.y1 + 2.5) { m.muerto = true; G.escapan++; flecha(clamp(m.x, -LIM.x, LIM.x), clamp(m.y, LIM.y0, LIM.y1), Math.atan2(sy, sx), null, false); } continue; }
    if (m.atur > 0) { m.atur -= dt; m.x = clamp(m.x, -LIM.x, LIM.x); m.y = clamp(m.y, LIM.y0, LIM.y1); continue; }
    if (m.reloj > 0) { const v = m.ux === undefined ? 0 : Math.hypot(m.x - m.ux, m.y - m.uy) / dt; m.ux = m.x; m.uy = m.y; m.reloj -= dt * (m.t === 'neutrino' ? 1 : Math.sqrt(1 - Math.min(0.97, v * v / (C_LUZ * C_LUZ))));      // el reloj propio va a 1/γ: lo que corre envejece más despacio, con la luz del juego a 34 m/s
      if (m.reloj <= 0) { if (m.t === 'neutrino') { m.sale = true; m.est = 'vive'; continue; } desintegra(m); if (m.muerto) continue; } }
    if (m.est === 'ataca') { m.q += dt / (m.durA || T.dur); ataque(m, T, dt, d, ux, uy); if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(T.cd[0], T.cd[1]); m.z = VUELA[m.t] ? m.z : 0; } }
    else {
      m.esp = dx < 0; let vx = 0, vy = 0, par = null;
      if (m.anti && ANIQUILA[m.t]) { if (d < T.r + 0.55) { m.muerto = true; const an = azar() * 6.283; G.gammas.push({ x: m.x, y: m.y, nx: Math.cos(an), ny: Math.sin(an), t0: G.t }); efecto({ k: 'aniq', x: m.x, y: m.y, z: 0.8, dur: 0.5, r: 1.2 }); SON.gamma(m.x, m.y); danaJugador(22, m.x, m.y, BLANCO, 'annihilation'); continue; }      // el físico también es materia
        let bd = 2.2; for (const o of G.mon) { if (o.muerto || o.anti || o.t !== m.t || o.est === 'nace' || o.sale) continue; const dd = Math.hypot(o.x - m.x, o.y - m.y); if (dd < bd) { bd = dd; par = o; } } m.par = par ? par.id : 0;
        if (par) { if (bd < T.r * 2 + 0.25) { aniquila(m, par); continue; } const k = T.vel * 1.7 / bd; vx = (par.x - m.x) * k; vy = (par.y - m.y) * k; par.x += (m.x - par.x) / bd * 1.2 * dt; par.y += (m.y - par.y) / bd * 1.2 * dt; m.esp = par.x < m.x; } }
      if (par) { }
      else if (m.t === 'chispa' && typeof chispaMueve === 'function') [vx, vy] = chispaMueve(m, dt, d, ux, uy, T);      
      else if (m.t === 'chispa') { const hop = Math.max(0, Math.sin(((t / 0.42 + m.id * 0.37) % 1) * Math.PI)); const s = d < 6.5 ? -1 : d > 10.5 ? 1 : 0, lat = (m.id % 2 ? 1 : -1) * 0.8; vx = (ux * s - uy * lat) * T.vel * hop; vy = (uy * s + ux * lat) * T.vel * hop; if (m.cd <= 0 && d > 4 && d < 15 && G.mon.filter(o => o.t === 'chispa' && o.est === 'ataca' && !o.muerto).length < 2) empieza(m); }      /* como mucho dos chispas atacando a la vez */
      else if (m.t === 'proton') { if (d > 2.6) { vx = ux * T.vel; vy = uy * T.vel; } if (m.cd <= 0 && d < 3.1) empieza(m); }
      else if (m.t === 'neutron') { if (d > 3) { vx = ux * T.vel; vy = uy * T.vel; } if (m.cd <= 0 && d > 3.5 && d < 11) empieza(m); }
      else if (m.t === 'kaon' && m.larga) { if (!m.rx) { const a = Math.atan2(J.y - m.y, J.x - m.x) + ent(-0.35, 0.35); m.rx = Math.cos(a); m.ry = Math.sin(a); } vx = m.rx * 5.5; vy = m.ry * 5.5; m.z = 0.6;      /* el kaón largo cruza la sala en línea recta y lo atraviesa todo: hay que apartarse o mandarle la W */
        if (Math.abs(m.x + vx * dt) > LIM.x - 1) m.rx = -m.rx; if (m.y + vy * dt < LIM.y0 + 1 || m.y + vy * dt > LIM.y1 - 1) m.ry = -m.ry; if (d < TIPOS.kaon.r + 0.6 && m.cd <= 0) { m.cd = 1.2; danaJugador(16, m.x, m.y, VIOL, 'kaon'); } }
      else if (VUELA[m.t]) { m.ang += dt * 1.25; const tx = J.x + Math.cos(m.ang) * 7, ty = J.y + Math.sin(m.ang) * 5, ex = tx - m.x, ey = ty - m.y, el = Math.hypot(ex, ey) || 1; vx = ex / el * Math.min(T.vel, el * 3); vy = ey / el * Math.min(T.vel, el * 3); m.z = 1.0 + 0.18 * Math.sin(t * 3 + m.id); if (m.cd <= 0 && d < 10) empieza(m); }
      else if (m.t === 'neutrino') { vx = ux * T.vel; vy = uy * T.vel; m.z = 0.3 + 0.12 * Math.sin(t * 2.4 + m.id); if (m.cd <= 0 && d < 1.5) empieza(m); }
      else if (m.t === 'muon') { const lat = m.id % 2 ? 1 : -1; if (d > 10) { vx = ux * T.vel; vy = uy * T.vel; } else { vx = -uy * lat * T.vel * 0.7; vy = ux * lat * T.vel * 0.7; } if (m.cd <= 0 && d > 3.5 && d < 15) empieza(m); }
      m.x += vx * dt; m.y += vy * dt; m.dist += Math.hypot(vx, vy) * dt; m.anda = Math.hypot(vx, vy) > 0.1;
      if (t < G.campo && GIRO[m.t]) { const sg = (m.t === 'proton' ? 1 : m.t === 'pion' ? (m.id % 2 ? 1 : -1) : -1) * (m.anti ? -1 : 1), vg = GIRO[m.t]; m.x += (-uy * sg * vg - ux * vg * 0.35) * dt; m.y += (ux * sg * vg - uy * vg * 0.35) * dt; m.dist += vg * dt; }      // en el campo lo cargado gira: positivo a un lado, negativo al otro
    }
    m.x = clamp(m.x, -LIM.x, LIM.x); m.y = clamp(m.y, LIM.y0, LIM.y1);
  }
  for (let i = 0; i < G.mon.length; i++) { const a = G.mon[i]; if (a.muerto || a.est !== 'vive' || a.t === 'neutrino' || VUELA[a.t] || a.t === 'nucleo') continue; for (const o of G.objetos) { if (o.fuera) continue; const dx = a.x - o.x, dy = a.y - o.y, d = Math.hypot(dx, dy) || 0.01, mn = TIPOS[a.t].r + 0.8; if (d < mn) { a.x = o.x + dx / d * mn; a.y = o.y + dy / d * mn; } }        // que no se pisen
    for (let j = i + 1; j < G.mon.length; j++) { const b = G.mon[j]; if (b.muerto || b.est !== 'vive' || b.t === 'neutrino' || VUELA[b.t] || b.sale || b.t === 'nucleo') continue; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, mn = TIPOS[a.t].r + TIPOS[b.t].r; if (d < mn) { const e = (mn - d) * 0.5; a.x -= dx / d * e; a.y -= dy / d * e; b.x += dx / d * e; b.y += dy / d * e; } } }
  G.mon = G.mon.filter(m => !m.muerto);
  // --- quarks atados: se capturan en grupo o vuelven a ser el monstruo ---
  for (const g of G.grupos) { const ed = t - g.t0;
    if (g.cog >= 0) { if (t - g.cog > 0.26) { g.fuera = true; G.quarks += g.qs.length; mide((g.anti ? 'anti' : '') + (g.v || g.t)); evento(g.f, g.v || g.t); if (!G.descarga && !G.ulti && J.ulti < 1) J.ulti = Math.min(1, J.ulti + 1 / CARGA_ULTI / (typeof ultiPrecio === 'function' ? ultiPrecio() : 1)); /* medir quarks carga la descarga el doble */ SON.quark(G.quarks); efecto({ k: 'luz', x: J.x, y: J.y, z: 0.9, dur: 0.16, col: BLANCO, r: 20, fz: 1.2, lf: 0.5 }); } continue; }
    if (ed > 0.3 && Math.hypot(J.x - g.x, J.y - g.y) < 1.9 * J.m.rCap) { g.cog = t; continue; }
    if (ed >= g.dur) { g.fuera = true; G.vuelven++; const qh = carga(g.t, g.anti), n = engendra('pion', g.x, g.y, null, qh ? qh < 0 : azar() < 0.5); n.hp = TIPOS.pion.hp * 0.5; n.cd = 1.5; n.cae = 0.5; n.tVuelve = t; SON.vuelve(g.x, g.y); texto(g.x, g.y + 1.4, 'the string snaps and a pion comes out', QG);      // al estirarse la cuerda sale un par de quarks nuevo y se lleva un pión débil. El hadrón no vuelve
      efecto({ k: 'onda', x: g.x, y: g.y, z: 0.6, r0: 40, r1: 6, dur: 0.3, col: QG, gr: 2 }); efecto({ k: 'luz', x: g.x, y: g.y, z: 0.8, dur: 0.25, col: [0.8, 1, 0.85], r: 30, fz: 1.6, lf: 0.6 }); } }
  G.grupos = G.grupos.filter(g => !g.fuera);
  G.objetos = G.objetos.filter(o => !o.fuera || t - o.fuera < 0.6);
  G.fx = G.fx.filter(f => t - f.t0 < f.dur); G.textos = G.textos.filter(x => t - x.t0 < 0.7); G.latigos = G.latigos.filter(l => t - l.t0 < 0.4);
  if (G.part.length > 3000) G.part.splice(0, G.part.length - 3000);
  if (typeof armas9Paso === 'function') armas9Paso(dt, E);      
  G.tiemblo *= Math.exp(-dt / 0.1); G.destello = Math.max(0, G.destello - dt / 0.09);
}
function empieza(m) { m.est = 'ataca'; m.q = 0; m.fijo = false; m.hecho = false; m.sonado = false; if (m.t === 'muon') SON.carga(TIPOS.muon.dur * TIEMPOS.muon.sale, m.x, m.y); if (m.t === 'chispa' || m.t === 'proton') SON.carga(TIPOS[m.t].dur * 0.5, m.x, m.y); if (m.t === 'pion') SON.silbido(m.x, m.y); }
// Cada ataque sale de lo que es el monstruo. Los avisos del suelo se pintan en dibuja().
function ataque(m, T, dt, d, ux, uy) {
  const J = G.J, q = m.q, TM = TIEMPOS[m.t];
  if (m.t === 'chispa' && typeof chispaAtaque === 'function' && chispaAtaque(m, T, dt, d, ux, uy)) { }      
  else if (m.t === 'chispa') {                                           // descarga: apunta donde estás y suelta el rayo donde estabas
    if (!m.fijo && q >= TM.fija) { m.fijo = true; m.bx = J.x; m.by = J.y; }                    // entre que fija y que cae pasan 0,27 s: lo justo para que salirse sea cosa de reflejos y no de suerte
    if (!m.hecho && q >= TM.golpe) { m.hecho = true; SON.rayo(m.bx, m.by); m.tRayo = G.t; tiembla(1.5); if (Math.hypot(J.x - m.bx, J.y - m.by) < 1.0 || distSeg(J.x, J.y, m.x, m.y, m.bx, m.by) < 0.4) danaJugador(12, m.x, m.y, AMAR, 'chispa');
      efecto({ k: 'luz', x: m.bx, y: m.by, z: 0.3, dur: 0.16, col: AMAR, r: 30, fz: 2.2, lf: 0.9 }); const p = pies(m.bx, m.by); chispas(p[0], p[1] - 3, 16, [1, 1, 0.9], AMAR, 50, 180, -Math.PI / 2, 1.4, 240, 0.25); efecto({ k: 'quema', x: m.bx, y: m.by, dur: 1.2 }); m.kx -= ux * 5; m.ky -= uy * 5; }
  } else if (m.t === 'proton') {                                    // golpe de carga
    if (!m.hecho && q >= TM.golpe) { m.hecho = true; SON.golpe(m.x, m.y); const da = d < 3.6; tiembla(da ? 3 : 1); if (da) { G.parada = Math.max(G.parada, 0.04); danaJugador(22, m.x, m.y, AMAR, 'proton'); }      /* la máquina y los monstruos solo paran y sacuden fuerte si te alcanzan, y menos que tu golpe */
      efecto({ k: 'anilloE', x: m.x, y: m.y, dur: 0.45, r: 3.6 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 0.3, dur: 0.4, col: AMAR, r: 60, fz: 2.4, lf: 1.0 }); const p = pies(m.x, m.y); chispas(p[0], p[1] - 6, 30, [1, 1, 0.9], AMAR, 60, 230, -Math.PI / 2, Math.PI, 260, 0.4); }
  } else if (m.t === 'neutron') {                                   // salto de masa: ni rayo ni luz
    if (!m.fijo && q >= TM.fija) { m.fijo = true; m.sx = m.x; m.sy = m.y; m.bx = J.x; m.by = J.y; SON.salto(m.x, m.y); }
    if (m.fijo) { const u = clamp((q - TM.salta) / (TM.golpe - TM.salta), 0, 1), e = u * u * (3 - 2 * u); m.x = m.sx + (m.bx - m.sx) * e; m.y = m.sy + (m.by - m.sy) * e; m.z = 4.2 * 4 * u * (1 - u); }
    if (!m.hecho && q >= TM.golpe) { m.hecho = true; m.z = 0; SON.aterriza(m.x, m.y); const da = Math.hypot(J.x - m.x, J.y - m.y) < 2.6; tiembla(da ? 3.5 : 1.2); if (da) { G.parada = Math.max(G.parada, 0.045); danaJugador(26, m.x, m.y, GRIS, 'neutron'); }
      efecto({ k: 'polvo', x: m.x, y: m.y, dur: 0.6, r: 2.6 }); G.calcos.push({ f: 'grieta_' + Math.floor(azar() * 4), x: m.x, y: m.y, t0: G.t - 9, frio: true }); if (G.calcos.length > 30) G.calcos.shift();
      const p = pies(m.x, m.y); chispas(p[0], p[1] - 6, 28, [0.75, 0.78, 0.86], [0.4, 0.42, 0.5], 50, 210, -Math.PI / 2, Math.PI, 300, 0.5, 2); }
  } else if (VUELA[m.t]) {                                          // picado
    if (!m.fijo && q >= TM.fija) { m.fijo = true; m.sx = m.x; m.sy = m.y; const dx = J.x - m.x, dy = J.y - m.y; m.bx = m.x + dx / 0.75; m.by = m.y + dy / 0.75; }
    if (q < TM.baja) m.z = 1.0 + 1.6 * Math.pow(q / TM.baja, 0.7);
    else if (q < TM.fin && m.fijo) { const u = (q - TM.baja) / (TM.fin - TM.baja); m.x = m.sx + (m.bx - m.sx) * u; m.y = m.sy + (m.by - m.sy) * u; m.z = 2.6 - 2.05 * Math.min(1, u / 0.75) + (u > 0.75 ? 0.4 * (u - 0.75) / 0.25 : 0);
      if (m.z < 1.3 && !m.hecho && Math.hypot(J.x - m.x, J.y - m.y) < 0.9) { m.hecho = true; danaJugador(14, m.x, m.y, ROSA, m.t); } }
    else m.z = 0.95 + 0.65 * (q - TM.fin) / (1 - TM.fin);
  } else if (m.t === 'muon' && !m.var && typeof muonAtaque === 'function') { muonAtaque(m, TM, dt, ux, uy);      /* El tauón sigue abajo */
  } else if (m.t === 'muon') {                                      // embestida recta. El muon es lo que más materia atraviesa: no lo frena nadie
    if (!m.fijo && q >= TM.fija) { m.fijo = true; m.dx = ux; m.dy = uy; m.sx = m.x; m.sy = m.y; }
    if (m.fijo && q >= TM.sale && q < TM.fin) { if (!m.sonado) { m.sonado = true; SON.embiste(m.x, m.y); } m.x += m.dx * 21 * dt; m.y += m.dy * 21 * dt; if (!m.hecho && Math.hypot(J.x - m.x, J.y - m.y) < 1.15) { m.hecho = true; danaJugador(20, m.x - m.dx, m.y - m.dy, AMAR, 'muon'); } }
  } else if (m.t === 'neutrino') {                                  // interacción débil: no avisa en el suelo, se vuelve sólido
    if (!m.fijo && q >= TM.fija) { m.fijo = true; m.sx = m.x; m.sy = m.y; m.bx = J.x; m.by = J.y; }
    if (m.fijo && q < TM.fin) { const u = (q - TM.fija) / (TM.fin - TM.fija) * 1.4; m.x = m.sx + (m.bx - m.sx) * u; m.y = m.sy + (m.by - m.sy) * u; if (!m.hecho && Math.hypot(J.x - m.x, J.y - m.y) < 0.9) { m.hecho = true; if (J.inv <= 0 && J.dash <= 0) { J.inv = 0.3; texto(J.x, J.y + 2.4, 'it goes through you', VIOL); flecha(J.x, J.y, Math.atan2(uy, ux), null, false); SON.toque(m.x, m.y); efecto({ k: 'onda', x: J.x, y: J.y, z: 0.9, r0: 8, r1: 44, dur: 0.35, col: VIOL, gr: 2 }); /* un neutrino no hace daño ni roba nada: atraviesa y deja energía que falta (ficha de la W, regla 3) */ } } }
    m.z = 0.3 + 0.12 * Math.sin(G.t * 2.4 + m.id);
  }
}
