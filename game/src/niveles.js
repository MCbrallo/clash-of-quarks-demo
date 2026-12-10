// El juego por niveles.
// Diez niveles de diez oleadas. El jefe del nivel sale en la oleada 10 y ganar es derrotarlo. Cinco sigma da la exclusiva del nivel en el momento.
// Este archivo no toca el DOM. Lo cargan el juego y el medidor de bots, así que mide lo mismo que se juega.
'use strict';
// ---------- la tabla ----------
// jefe. id del plan y sust, el jefe que ya existe y que sale mientras el suyo no esté en JEFES9 ('plomo', 'higgs' o 'cosmica').
// base. Pesos de lo que sale siempre. orden. Lo que va entrando, con la oleada en que entra (k es la clave de la bolsa o el id del monstruo, s su sustituto).
// premios. Los tres del jefe, de uno en uno. excl. La exclusiva de cinco sigma. Si el arma no está en ARMAS9 ni en INSTRUMENTOS ni en TECNICAS, sale su sustituto s.
// d. Desfase de la curva, la oleada 1 del nivel se juega como la 1 + d de CURVA9. dano, cura y presion van a DIF. fondo multiplica el fondo del detector. vida es G.nivJefeVida.
// ola. La curva de las oleadas 1 a 9. o1 y o9 son la ola efectiva de CURVA9 en la primera y en la novena, dano1 y dano9 el daño, cura y presion los de esas oleadas.
// d, dano, cura y presion quedan para la oleada 10, la del jefe, tal como se midieron.
// Lo marcado con s es provisional. NIV_HUECOS, más abajo, dice qué ente nuevo ocupará cada hueco, quién lo hace y cómo se engancha. nivHuecos() da su estado.
// elite. La élite del nivel y entre qué oleadas sale. La lee la élite al registrarse (eliteRegistra con olas: NIVS[L].elite.olas).
const NIVS = [
  null,
  { n: 1, nom: 'Commissioning', jefe: { id: 'jefeZ', s: 'higgs' }, obj: 'pion', objN: 'The rho. | It falls apart into two pions. If we find it, the detector works', fondo: 4,
    base: { chispa: 2 }, orden: [{ k: 'pion', o: 2 }, { k: 'We', o: 3 }, { k: 'Wmu', o: 5 }],
    premios: [{ id: 'laser' }, { id: 'enfriamiento', s: 'colimador' }], excl: { id: 'oscilador', s: 'canonZ' },      /* Dos premios y la exclusiva, pocas y buenas. La granada pasa a la categoría al azar */ d: 0, dano: 1.05, cura: 0.9, presion: -0.5, kf: 0.12, vida: 0.5,      /* El fondo baja para que las cinco sigma se alcancen cazando bien (kf de 0,72 a 0,12) y el Z aguanta hasta su fase 3 (vida de 0,36 a 0,5) */      /* El Z, primer jefe, suave. vida de 0,4 a 0,28 y dano de 1,1 a 0,95 */
    ola: { o1: 1, o9: 10.5, dano1: 1.05, dano9: 1.2, cura: 0.9, presion: -0.25 } },      /* o9 de 11 a 10,5. El nivel 1 amable */
  { n: 2, nom: 'The golems', jefe: { id: 'nucleo', s: 'plomo' }, obj: 'proton', objN: 'What\'s inside the proton. | Smash it hard enough and its quarks show', fondo: 4.5,
    base: { proton: 3, chispa: 1 }, orden: [{ k: 'pion', o: 1 }, { k: 'neutron', o: 2 }, { k: 'delta', s: 'proton', o: 4 }, { k: 'par_chorro', s: 'pion', o: 6 }],      /* Los bariones. Protón, neutrón, delta y chorro nuevos, pión y electrón viejos. Fuera We y Wmu */
    premios: [{ id: 'chorro' }, { id: 'penning', s: 'campo' }], excl: { id: 'pares', s: 'laser' },      /* Los guantes pasan a la categoría al azar */ d: 1, dano: 1.04, cura: 0.87, presion: -0.4, kf: 0.028, vida: 0.34,      /* kf de 0,36 a 0,023 */      /* El plomo en el nivel 2. vida de 0,47 a 0,27 y dano de 1,14 a 0,92, que el plomo pega más que el Z. kf de 0,17 a 0,36, con más gólems las cinco sigma llegaban antes del jefe el 73 % de las veces y no el 36 % */
    ola: { o1: 1.17, o9: 11, dano1: 1.11, dano9: 1.28, cura: 0.88, presion: -0.43 } },      /* dano1 de 1,07 a 1,11 y dano9 de 1,22 a 1,28. Con el delta y el chorro el nivel 2 salía en 87 % */
  { n: 3, nom: 'Strangeness', jefe: { id: 'jefeOmega', s: 'plomo' }, obj: 'kaon', objN: 'The B meson, a particle with a heavy quark. | It often ends up as kaons. CERN uses it to compare matter and antimatter', fondo: 3,
    base: { pion: 2, KK: 1 }, orden: [{ k: 'par_k0', s: 'KK', o: 2 }, { k: 'bengala', o: 3 }, { k: 'lambda', s: 'KK', o: 4 }, { k: 'par_e', o: 5 }], elite: { id: 'gota', olas: [5, 7] },      /* La extrañeza. Kaones, π⁰, lambda y positrón nuevos, pión y electrón viejos. Fuera protón, neutrón, We y Wmu */
    premios: [{ id: 'kaonDos', s: 'canonZ' }, { id: 'plasmaG', s: 'chorro' }], excl: { id: 'cuerda', s: 'liana' },      /* La extrañeza y la gota de plasma */ d: 2, dano: 1.32, cura: 0.84, presion: -0.3, kf: 0.04, vida: 0.36,      /* kf de 0,87 a 0,36 y el Omega con menos vida (de 0,68 a 0,5), que eran tres minutos de disparo seguido */      /* El Omega un poco más duro, vida de 0,53 a 0,58 y dano de 1,18 a 1,2 */
    ola: { o1: 1.33, o9: 12.3, dano1: 1.14, dano9: 1.36, cura: 0.78, presion: -0.1 } },      /* dano1 de 1,12 a 1,14 y dano9 de 1,32 a 1,36, para que el 3 siga costando más que el 2 */      /* Sin gólems ni enjambres de electrones el 3 era más fácil que el 2. o9 de 11,4 a 12,3, dano1 de 1,08 a 1,12, dano9 de 1,24 a 1,32, cura de 0,86 a 0,78 y presion de menos 0,37 a menos 0,1 */
  { n: 4, nom: 'Mass', jefe: { id: 'higgs', s: 'higgs' }, obj: 'chispa', objN: 'El Z, que se deshace en electrón y positrón', fondo: 6,
    base: { chispa: 1, proton: 2 }, orden: [{ k: 'pion', o: 1 }, { k: 'KK', o: 1 }, { k: 'We', o: 1 }, { k: 'par_e', o: 2 }, { k: 'neutron', o: 3 }, { k: 'Wmu', o: 5 }, { k: 'par_p', o: 6 }, { k: 'par_tau', o: 6 }, { k: 'bengala', o: 4 }],
    premios: [{ id: 'sincrotron', s: 'laser' }, { id: 'fel', s: 'laser' }, { id: 'katana', s: 'colimador' }],      /* plasmaG sube al nivel 3 y el láser de electrones libres baja aquí, para que nada salga en dos niveles */ excl: { id: 'gluones', s: 'chorro' }, d: 3, dano: 1.22, cura: 0.81, presion: -0.2, kf: 2.02, vida: 0.6,
    ola: { o1: 1.5, o9: 11.4, dano1: 1.1, dano9: 1.26, cura: 0.83, presion: -0.3 } },
  { n: 5, nom: 'Fission', jefe: { id: 'jefeUranio', s: 'plomo' }, obj: 'proton', objN: 'El protón por dentro, roto por el electrón', fondo: 4.5,
    base: { chispa: 1, proton: 2 }, orden: [{ k: 'pion', o: 1 }, { k: 'neutron', o: 1 }, { k: 'We', o: 1 }, { k: 'KK', o: 3 }, { k: 'alfa', s: 'par_p', o: 4 }, { k: 'par_k0', s: 'KK', o: 5 }, { k: 'neutronLento', s: 'neutron', o: 6 }, { k: 'Wmu', o: 7 }],
    premios: [{ id: 'fuenteAlfa', s: 'laser' }, { id: 'fision', s: 'chorro' }, { id: 'moderador', s: 'campo' }],      /* La fisión en cadena vuelve a su nivel, el de la fisión. El racimo es de la categoría al azar */ excl: { id: 'reactor', s: 'chorro' }, d: 4, dano: 1.26, cura: 0.78, presion: -0.1, kf: 0.62, vida: 0.67,
    ola: { o1: 1.67, o9: 11.2, dano1: 1.12, dano9: 1.25, cura: 0.81, presion: -0.23 } },      /* dano9 de 1,21 a 1,25, entre el 4 (1,26) y el 6 (1,24). Era el bache de la última oleada del nivel 5 */
  { n: 6, nom: 'Heavy flavour', jefe: { id: 'jefeTop', s: 'cosmica' }, obj: 'muon', objN: 'El quark top, por el muon de su W', fondo: 3,
    base: { chispa: 1, proton: 2 }, orden: [{ k: 'pion', o: 1 }, { k: 'KK', o: 1 }, { k: 'Wmu', o: 1 }, { k: 'neutron', o: 2 }, { k: 'jpsi', s: 'par_e', o: 2 }, { k: 'par_k0', s: 'KK', o: 3 }, { k: 'par_p', o: 5 }, { k: 'bengala', o: 3 }],
    premios: [{ id: 'chorroB', s: 'chorro' }, { id: 'conoMuerto', s: 'liana' }, { id: 'cherenkov', s: 'laser' }],      /* El kaón de dos vidas sube al nivel 3. Cherenkov, el RICH que separa kaones de piones en el sabor pesado */ excl: { id: 'tresChorros', s: 'chorro' }, d: 5, dano: 1.3, cura: 0.75, presion: 0.0, kf: 1.03, vida: 0.73,
    ola: { o1: 1.83, o9: 10.67, dano1: 1.13, dano9: 1.24, cura: 0.79, presion: -0.1 } },
  { n: 7, nom: 'Antimatter', jefe: { id: 'jefeAntihelio', s: 'plomo' }, obj: 'proton', objN: 'El protón por dentro, roto por el electrón', fondo: 4.5,
    base: { chispa: 1, proton: 1 }, orden: [{ k: 'pion', o: 1 }, { k: 'par_e', o: 1 }, { k: 'par_p', o: 2 }, { k: 'neutron', o: 2 }, { k: 'KK', o: 4 }, { k: 'We', o: 5 }, { k: 'bengala', o: 3 }],
    premios: [{ id: 'positrones', s: 'laser' }, { id: 'separador', s: 'campo' }, { id: 'botella', s: 'colimador' }], excl: { id: 'antiatomos', s: 'chorro' }, d: 6, dano: 1.34, cura: 0.72, presion: 0.1, kf: 0.62, vida: 0.8,
    ola: { o1: 2, o9: 11, dano1: 1.15, dano9: 1.27, cura: 0.77, presion: 0.45 } },
  { n: 8, nom: 'Cosmic rays', jefe: { id: 'jefeDucha', s: 'cosmica' }, obj: 'muon', objN: 'El quark top, por el muon de su W', fondo: 3,
    base: { chispa: 1, proton: 2 }, orden: [{ k: 'pion', o: 1 }, { k: 'Wmu', o: 1 }, { k: 'neutron', o: 1 }, { k: 'KK', o: 3 }, { k: 'apilamiento', o: 6 }, { k: 'bengala', o: 2 }],
    premios: [{ id: 'lluviaMuones', s: 'canonZ' }, { id: 'relojMuones', s: 'canonZ' }, { id: 'camaraNiebla', s: 'campo' }], excl: { id: 'disparador', s: 'colimador' }, d: 7, dano: 1.38, cura: 0.69, presion: 0.2, kf: 1.27, vida: 0.87,
    ola: { o1: 2.17, o9: 11.4, dano1: 1.17, dano9: 1.29, cura: 0.74, presion: -0.08 } },
  { n: 9, nom: 'Exotic hadrons', jefe: { id: 'jefeKilonova', s: 'plomo' }, obj: 'kaon', objN: 'El mesón B, por sus kaones, como LHCb', fondo: 3,
    base: { chispa: 1, proton: 2 }, orden: [{ k: 'pion', o: 1 }, { k: 'KK', o: 1 }, { k: 'neutron', o: 1 }, { k: 'pentaquark', o: 2 }, { k: 'par_k0', s: 'KK', o: 3 }, { k: 'tetraquark', o: 4 }, { k: 'bengala', o: 3 }],
    premios: [{ id: 'espalacion', s: 'chorro' }, { id: 'yukawa', s: 'liana' }, { id: 'rayoDuro', s: 'laser' }], excl: { id: 'fusionSolar', s: 'canonZ' }, d: 8, dano: 1.42, cura: 0.66, presion: 0.3, kf: 1.4, vida: 0.93,
    ola: { o1: 2.33, o9: 10.95, dano1: 1.18, dano9: 1.32, cura: 0.72, presion: -0.09 } },
  { n: 10, nom: 'Your antimatter twin', jefe: { id: 'jefeGemelo', s: 'higgs' }, obj: 'pion', objN: 'El rho, que se deshace en dos piones', fondo: 4,
    base: { chispa: 1, proton: 2 }, orden: [{ k: 'pion', o: 1 }, { k: 'We', o: 1 }, { k: 'KK', o: 1 }, { k: 'neutron', o: 2 }, { k: 'par_e', o: 2 }, { k: 'par_p', o: 3 }, { k: 'Wmu', o: 3 }, { k: 'pentaquark', o: 4 }, { k: 'par_k0', s: 'KK', o: 4 }, { k: 'par_tau', o: 5 }, { k: 'tetraquark', o: 5 }, { k: 'bengala', o: 4 }],
    premios: [{ id: 'bragg', s: 'laser' }, { id: 'ciclotron', s: 'chorro' }, { id: 'coulomb', s: 'canonZ' }], excl: { id: 'beta', s: 'tunel' }, d: 9, dano: 1.46, cura: 0.63, presion: 0.4, kf: 1.9, vida: 1,
    ola: { o1: 2, o9: 12.3, dano1: 1.2, dano9: 1.35, cura: 0.7, presion: 0.2 } },
];
const NIV_OLAS = 10, NIV_N = 10;      /* dano y vida de la oleada 10 de los niveles 1 a 3 suben (1 de 0,95 y 0,28 a 1,05 y 0,36, 2 de 0,92 y 0,27 a 1,04 y 0,34, 3 de 1,2 y 0,58 a 1,32 y 0,68). Solo pesan en la pelea del jefe, nivCurva usa ola para la 1 a la 9 */
const NIV_RITMO = [0.8, 0.9, 0.97, 1.04, 1.1, 1.16, 1.24, 1.34, 1.48, 1];      /* Cada oleada sube un poco y la novena es el pico antes del jefe. Antes era una sierra con respiro en la quinta */
let NIV_K = 1.5;      /* La curva de las oleadas sube en curva y no en recta. Las primeras se juegan más suaves y la 7, la 8 y la 9 aprietan */
let NIV_JEFE_VIDA = 60;      /* Al empezar la oleada del jefe la vida sube al menos a esto. El pico es la novena y el jefe se pelea entero */
const BOLSA_FIJA = { chispa: 1, proton: 1, pion: 1, We: 1, Wmu: 1, KK: 1, par_e: 1, par_p: 1, par_tau: 1, neutron: 1, KL: 1 };      /* las claves que estalla ya sabe sacar */
const JEFE_EXISTE = { plomo: 1, higgs: 1, cosmica: 1 };
// Lo que de verdad sale, con lo provisional resuelto
const nivMonstruo = (e) => BOLSA_FIJA[e.k] || (typeof TIPOS !== 'undefined' && TIPOS[e.k]) || (typeof NACE9 !== 'undefined' && NACE9[e.k]) ? e.k : (e.s || 'pion');
// Los huecos de los entes nuevos de los niveles 1 a 3 ----------
// Cada hueco es una entrada de NIVS[L].orden con k (la clave del ente nuevo) y s (lo que sale mientras no existe). nivMonstruo elige k en cuanto existe
// TIPOS[k] o NACE9[k], sin tocar este archivo. Lo mejor es NACE9[k] = function (sq, c) { ... }, que decide cómo nace del choque (sq(tipo, anti, ángulo)
// crea un monstruo y cuenta su carga, c es el choque). En juego.js NACE9 manda sobre las claves fijas, así que también sirve para cambiar cómo nace par_e.
// Los entes que ya tienen tipo (proton, neutron, chispa con anti) no necesitan hueco. Su archivo ente_<id>.js rehace ese tipo y sale solo donde ya salía.
const NIV_HUECOS = {
  delta: { ente: 'Delta doble más', tanda: 'A', archivo: 'ente_delta.js', como: 'NACE9.delta. Tres trozos blancos que llegan desde tres lados y se buscan' },
  par_chorro: { ente: 'Chorro de quark', tanda: 'A', archivo: 'ente_chorro.js', como: 'NACE9.par_chorro. Dos chorros espalda con espalda desde el choque. El tipo no puede llamarse chorro, que es un arma' },
  lambda: { ente: 'Lambda', tanda: 'A', archivo: 'ente_lambda.js', como: 'NACE9.lambda. Producción asociada, la lambda con un K⁺ (sq(\'kaon\', false)) o un K⁰. Así se conserva la extrañeza' },      /* El K⁻ también es extraño, la pareja de la lambda lleva el antiextraño */
  par_e: { ente: 'Positrón', tanda: 'B', archivo: 'ente_positron.js', como: 'El par de hoy es chispa y chispa con anti. Si el positrón pasa a tipo propio, NACE9.par_e hace el par', listo: () => typeof ENTES2 !== 'undefined' && !!ENTES2.positron },
};
const NIV_ELITES = { gota: { ente: 'La Gota Primordial', tanda: 'B', archivo: 'ente_gota.js', como: 'eliteRegistra(\'gota\', { nivel: 3, olas: NIVS[3].elite.olas, ... }) con ente_elite.js' } };
// El estado de los huecos, para la prueba y el informe. lleno es que ya sale el ente nuevo y no el sustituto
function nivHuecos() {
  const r = []; for (let L = 1; L <= NIV_N; L++) { const N = NIVS[L];
    for (const e of N.orden) if (NIV_HUECOS[e.k]) { const H = NIV_HUECOS[e.k]; r.push(Object.assign({ L, k: e.k, o: e.o, s: e.s || null, sale: nivMonstruo(e), lleno: H.listo ? H.listo() : nivMonstruo(e) === e.k }, H)); }
    if (N.elite && NIV_ELITES[N.elite.id]) r.push(Object.assign({ L, k: N.elite.id, o: N.elite.olas.join(' a '), s: null, lleno: typeof ELITES !== 'undefined' && !!ELITES[N.elite.id] }, NIV_ELITES[N.elite.id])); }
  return r;
}
const nivJefe = (L) => { const J = NIVS[L].jefe; if (typeof JEFES9 !== 'undefined' && JEFES9[J.id]) return J.id; return J.id === 'nucleo' ? 'plomo' : J.s || 'plomo'; };
const armaExiste = (id) => !!((typeof ARMAS9 !== 'undefined' && ARMAS9[id]) || INSTRUMENTOS[id] || TECNICAS[id]);
const nivArma = (e) => armaExiste(e.id) ? e.id : e.s;      /* el arma que se entrega de verdad */
const nivProvisional = (e) => !armaExiste(e.id);
// Ficha de un arma o técnica para el premio y la taquilla. tipo inst o tec, fam, n, ficha, fis
function fichaArma(id) {
  const A = typeof ARMAS9 !== 'undefined' ? ARMAS9[id] : null; if (A) return A;
  if (INSTRUMENTOS[id]) { const I = INSTRUMENTOS[id]; return { id, tipo: 'inst', fam: I.fuerza, n: I.n, ficha: I.d || '', fis: FIS_SERIE[id] || '' }; }
  if (TECNICAS[id]) { const T = TECNICAS[id]; return { id, tipo: 'tec', fam: 4, n: T.n, ficha: T.d || '', fis: FIS_SERIE[id] || '' }; }
  return { id, tipo: 'inst', fam: 0, n: id, ficha: '', fis: '' };
}
// La física en una línea de lo que ya había. En inglés, que no tienen clave española
const FIS_SERIE = {
  laser: 'One photon makes an atom spit out an exact twin, in step with it.',
  chorro: 'A quark knocked loose drags out a spray of new particles.',
  canonZ: 'The Z pushes without changing what it hits.',
  tunel: 'Quantum tunnelling. A particle can cross a barrier it cannot climb.',
  campo: 'Magnets bend the path of anything with charge.',
  colimador: 'Metal jaws trim stray particles off the beam before they hit anything.',
  liana: 'The strong force pulls. If the thing you grab is heavier, you move.',
};
// ---------- la partida es un nivel ----------
// Se llama después de nueva(). Pone la bolsa, la curva, la dureza y el jefe del nivel.
function empiezaNivel(L) {
  L = clamp(Math.round(L) || 1, 1, NIV_N); const N = NIVS[L];
  PROGRAMAS['nivel' + L] = { fondo: N.fondo, n: N.nom, donde: '', obj: N.obj, objN: N.objN, base: N.base, orden: N.orden.map(nivMonstruo), entra: N.orden.map(e => e.o), peso: {} };
  G.programa = 'nivel' + L; G.busca = N.obj; G.objN = N.objN; G.niv = L; G.nivD = N.d; G.nivJefeVida = N.vida; G.c9 = true; G.jefeTipo = nivJefe(L); G.nivGan0 = 0; G.cinco = 0; G.nivFondo = N.kf;
  DIF.nivel = L; DIF.dano = N.dano; DIF.cura = N.cura; DIF.presion = N.presion; DIF.jefeViejo = false; nivCurva();
  G.nivSorpresa = 0; G.nivSorpOla = 3 + Math.floor(azar() * 3);      /* La primera sorpresa llega entre la oleada 3 y la 5 */
}
// Las oleadas 1 a 9 llevan su propia curva, en NIVS[L].ola. o1 y o9 son la ola efectiva de CURVA9 en la primera y en la novena, y entre medias sube en línea recta.
// El daño sube igual de dano1 a dano9. cura y presion son las de esas oleadas. La oleada 10 se juega con d, dano, cura y presion de siempre, así la pelea del jefe es la que se midió.
function nivCurva() {
  const N = NIVS[G.niv], C = N && N.ola, o = G.oleada; if (!N) return;
  if (!C || o >= NIV_OLAS) { G.nivD = N.d; DIF.dano = N.dano; DIF.cura = N.cura; DIF.presion = N.presion; return; }
  const f = Math.pow(clamp((o - 1) / (NIV_OLAS - 2), 0, 1), C.k || NIV_K);
  G.nivD = C.o1 + (C.o9 - C.o1) * f - o; DIF.dano = C.dano1 + (C.dano9 - C.dano1) * f; DIF.cura = C.cura; DIF.presion = C.presion;
}
// Cinco sigma dentro del nivel. La exclusiva llega en el momento y el nivel sigue hasta el jefe.
function nivCinco() {
  if (!G.niv || G.cinco) return; const N = NIVS[G.niv], J = G.J, id = nivArma(N.excl); G.cinco = G.t; G.nivExcl = id;
  nivEquipa(id); texto(J.x, J.y + 3.4, '5 sigma. Discovery', AMAR); G.destello = 1; tiembla(5); SON.victoria && SON.victoria(); SON.hito();
  efecto({ k: 'onda', x: J.x, y: J.y, z: 0.6, r0: 10, r1: 160, dur: 0.7, col: AMAR, gr: 3 });
}
// Pone un arma o una técnica en la partida en curso
function nivEquipa(id) {
  if (typeof equipa9 === 'function' && typeof ARMAS9 !== 'undefined' && ARMAS9[id]) { equipa9(id); return; }
  const J = G.J; if (INSTRUMENTOS[id]) J.inst[INSTRUMENTOS[id].fuerza] = id; else if (TECNICAS[id]) { J.tec = id; J.tecCd = 0; }
}
// Ganar. Solo con el jefe de la oleada 10 derrotado.
function nivGana() { if (G.fin) return; G.fin = true; G.gana = true; G.tFin = G.t; G.destello = 1; G.nivJefeOk = G.jefeTipo; SON.victoria && SON.victoria(); }
// Lo que hace la oleada en un nivel. Pasa por tiempo de máquina y la 10 es solo del jefe. Si el jefe se va sin derrotarse, vuelve.
function nivOleada(dt) {
  if (typeof m9Practica === 'function' && m9Practica()) return;      /* En la práctica el jefe entra directo, sin espera de sala limpia ni sus avisos */
  if (G.calma < 0) G.calma = 0;
  if (G.vaciaSala && G.t > 6) G.sigChoque = Math.min(G.sigChoque, 0.3);      /* Con la sala vacía el choque siguiente llega en 0,3 s y no en 0,7. Menos tiempo muerto para quien mata deprisa */      /* juego.js resta la calma hasta dejarla en negativo y entonces !G.calma no vuelve a ser cierto. Sin esto, tras la primera oleada no corría el reloj con la sala vacía ni llegaba el choque de relleno */
  if (G.nivCurvaO !== G.oleada) { G.nivCurvaO = G.oleada; nivCurva(); }      /* la curva de la oleada en curso */
  const o = G.oleada;
  if (o >= NIV_OLAS) {
    if (G.nivJefeOla !== o) { G.nivJefeOla = o; G.nivGan0 = G.jefeGanado; G.jefePend = 1e9; G.nivEspera = { t0: G.t, limpia: 0, n0: nivQuedan(0) }; if (G.nivEspera.n0) { m9Radio && m9Radio(NIV_ESPERA_TXT.empieza, 'souto'); texto(G.J.x, G.J.y + 3.2, 'Clear the hall', AMAR); } return; }      /* El jefe espera a la sala vacía. jefePend alto calla la máquina, la élite y los momentos épicos mientras tanto */
    if (G.nivEspera) { nivEsperaPaso(dt); return; }
    if (!G.jefe && !G.higgs && !G.jefePend) {
      if (G.jefeGanado > G.nivGan0) nivGana();
      else { G.jefePend = G.t + 6; G.nivVuelve = (G.nivVuelve || 0) + 1; texto(G.J.x, G.J.y + 3, 'It is coming back', NARANJA); } }
    return; }
  if (G.jefe || G.higgs) return;
  G.tOleada += dt * (G.vaciaSala && G.t > 6 ? 3 : 1);
  if (G.tOleada > CURVA9.dura(c9O())) { G.tOleada = 0; G.evOla = G.eventos; G.sigOla = G.sigmaMax; G.oleada++; (G.tOla = G.tOla || []).push(+G.t.toFixed(1)); G.nivCurvaO = G.oleada; nivCurva(); finOleada(); }
}
// El jefe no entra hasta que la sala está limpia ----------
// Cuenta lo que queda vivo de la oleada final. Monstruos vivos (también élites y lo que nace de una muerte), choques que aún van a soltar algo
// y grupos que aún entran. No cuenta efectos, cadáveres, lo que ya se va por la pared (neutrinos con sale) ni los fantasmas sin cuerpo.
// Tope de seguridad. Lo que pasa NIV_ESPERA.fuera segundos fuera de la sala o muy alto se da por muerto. A los NIV_ESPERA.tope segundos se limpia todo.
const NIV_ESPERA = { respiro: 3.2, quieta: 0.6, fuera: 3, tope: 45 };
const NIV_ESPERA_TXT = {      
  empieza: 'The last lot is still in the hall. | Clear it out. The boss waits for an empty room.',
  limpia: 'Hall\'s clean. Too clean. | Something big is warming up. Find some space.',
};
function nivCuenta(m) { return !m.muerto && !m.sale && !m.fantasma && !(TIPOS[m.t] && TIPOS[m.t].jefe); }
function nivQuedan(dt) {
  let n = 0;
  for (const m of G.mon) { if (!nivCuenta(m)) continue;
    const fuera = Math.abs(m.x) > LIM.x + 0.8 || m.y < LIM.y0 - 0.8 || m.y > LIM.y1 + 0.8 || (m.z || 0) > 8;
    m.nivAtasco = fuera ? (m.nivAtasco || 0) + dt : 0;
    if (m.nivAtasco > NIV_ESPERA.fuera) { m.muerto = true; m.nivBorrado = true; continue; }      /* atascado fuera o invisible. Se da por muerto, sin premio */
    n++; }
  n += G.choques.filter(c => !c.hecho).length + G.grupos.filter(g => !g.fuera).length;
  if (typeof eliteViva === 'function' && eliteViva() && !G.mon.some(m => !m.muerto && m === G.elite.m)) n++;
  return n;
}
function nivEsperaPaso(dt) {
  const E = G.nivEspera, J = G.J; E.quedan = nivQuedan(dt);
  if (G.t - E.t0 > NIV_ESPERA.tope && E.quedan) {      /* el tope. Nada bloquea la llegada del jefe */
    for (const m of G.mon) if (nivCuenta(m)) { m.muerto = true; m.nivBorrado = true; }
    for (const c of G.choques) c.hecho = true; for (const g of G.grupos) g.fuera = true; if (G.elite && G.elite.est === 'viva') G.elite.est = 'perdida';
    E.quedan = 0; E.tope = true; }
  E.limpia = E.quedan ? 0 : E.limpia + dt;
  if (E.limpia < NIV_ESPERA.quieta) return;
  G.nivEspera = null; G.nivEsperaDura = +(G.t - E.t0).toFixed(1); G.jefePend = G.t + NIV_ESPERA.respiro;
  if (J && !G.fin && J.hp < NIV_JEFE_VIDA) J.hp = NIV_JEFE_VIDA;      /* el pico de vida de antes del jefe, ahora al quedar la sala limpia */
  if (typeof m9Radio === 'function') m9Radio(NIV_ESPERA_TXT.limpia, 'souto');
  texto(J.x, J.y + 3.4, 'Hall clear. Boss incoming', NARANJA); tiembla(5); G.destello = Math.max(G.destello || 0, 0.3); SON.carga && SON.carga(NIV_ESPERA.respiro, J.x, J.y);
  G.nivAviso = { t0: G.t, t1: G.jefePend };      /* para el rótulo grande del marcador */
}
// Cuánto falta de la oleada, de 0 a 1, para la barra del marcador
function nivAvance() { return G.oleada >= NIV_OLAS ? 0 : clamp(G.tOleada / CURVA9.dura(c9O()), 0, 1); }
// Los premios del nivel que aún no tienes, según lo guardado
function nivPremiosFaltan(L, gu) { const g = (gu && gu.niveles && gu.niveles[L]) || {}, ya = g.premios || []; return NIVS[L].premios.map((p, i) => ({ p, i })).filter(q => !ya.includes(q.p.id)); }
// Estado de un nivel para el selector. bloqueado, abierto o ganado, cinco sigma y premios de 3
function nivEstado(L, gu) {
  const N = (gu && gu.niveles) || {}, g = N[L] || {}, abierto = L === 1 || !!(N[L - 1] && N[L - 1].jefe);
  return { abierto, ganado: !!g.jefe, cinco: !!g.cinco, premios: (g.premios || []).length, intentos: g.intentos || 0, mejorOla: g.mejorOla || 0 };
}
function nivMasAlto(gu) { let L = 1; for (let i = 1; i <= NIV_N; i++) if (nivEstado(i, gu).abierto) L = i; return L; }
// Lo que dicen al ganar un nivel, en la pantalla final. En inglés, que no tiene clave española
const NIV_GANA = [
  { q: 'varela', l: 'Boss down, {n}. The building\'s still standing. Mostly.' },
  { q: 'souto', l: 'I did the incident report. Under hero I put your name. Under damages, also your name.' },
  { q: 'varela', l: 'Good work, {n}. Same shift tomorrow. Bring a jumper, it\'s cold down there.' },
  { q: 'souto', l: 'That thing was bigger than my car. And my car is not small, {n}.' },
  { q: 'souto', l: 'Malo será, I said. I had money on you, actually. Drinks are on me.' },
  { q: 'varela', l: 'Logged. Boss, measured. Intern, still in one piece. Good night, {n}.' },
];
// Las armas al azar que caen en el nivel ----------
// armas_melee.js ya cambia a veces una pieza de la pausa por un arma de cuerpo a cuerpo o de área. Aquí se asegura el momento.
// Toda partida ve una al menos entre la oleada 3 y la 5, y una segunda desde la 7 si no salió otra. Así cada partida tiene su sorpresa y llega cuando ya sabes moverte.
function nivSorpresa() {
  if (!G || !G.niv || G.oleada >= NIV_OLAS || typeof ORDENMA === 'undefined' || !ORDENMA.length) return; const J = G.J, lote = G.modulos.filter(mo => mo.lote === G.oleada && !mo.off && !mo.cogido); if (!lote.length) return;
  const esMA = (mo) => mo.mej && mo.mej.inst && typeof FICHASMA !== 'undefined' && FICHASMA[mo.mej.inst] && mo.mej.id === FICHASMA[mo.mej.inst].pz;
  if (lote.some(esMA)) { G.nivSorpresa = (G.nivSorpresa || 0) + 1; G.nivSorpUlt = G.oleada; return; }
  const toca = (!G.nivSorpresa && G.oleada >= (G.nivSorpOla || 4)) || (G.nivSorpresa === 1 && G.oleada >= 7 && G.oleada - (G.nivSorpUlt || 0) >= 2); if (!toca) return;
  const ya = new Set(lote.map(q => q.mej && q.mej.inst).filter(Boolean)), huecos = lote.filter(mo => mo.mej && mo.mej.fam < 3 && !mo.mej.tec);
  for (let k = huecos.length - 1; k > 0; k--) { const j = Math.floor(azar() * (k + 1)), x = huecos[k]; huecos[k] = huecos[j]; huecos[j] = x; }
  for (const mo of huecos) { const f = mo.mej.fam, cand = ORDENMA.filter(id => FICHASMA[id].fam === f && J.inst[f] !== id && !ya.has(id) && !FICHASMA[id].soloExcl && (typeof demoCae !== 'function' || demoCae(id))); if (!cand.length) continue;      /* En la demo solo cae al azar lo de DEMO_AZAR (armas_demo.js) */
    const id = cand[Math.floor(azar() * cand.length)], mej = MEJORAS.find(q => q.id === FICHASMA[id].pz); if (!mej) continue; mo.mej = mej; mo.rar = Math.max(mo.rar, FICHASMA[id].rar); G.nivSorpresa = (G.nivSorpresa || 0) + 1; G.nivSorpUlt = G.oleada; return; }
}
{ const _ofreceNiv = ofrece; ofrece = function (minRar) { _ofreceNiv(minRar); try { nivSorpresa(); } catch (e) { console.warn('nivSorpresa', e); } }; }
