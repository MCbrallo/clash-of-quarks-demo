// Textos del juego: cuaderno, historia, radio de Control, tutorial y avisos de novedad. Nada de aquí toca la simulación.
'use strict';

// ---------- cuaderno ----------
// Tres niveles por ficha. Visto al aparecer. Medido con 3 medidas. Analizado con 12.
const NIVELES = ['Sin ver', 'Visto', 'Medido', 'Analizado'], UMBRAL_MEDIDO = 3, UMBRAL_ANALIZADO = 12;
const ORDEN_FICHAS = ['chispa', 'proton', 'neutrino', 'pion', 'neutron', 'muon', 'kaon', 'tau', 'lambda', 'antichispa', 'antiproton', 'antineutron', 'nucleo', 'plasma'];
const FICHAS = {
  chispa: {
    n: 'Chispa', real: 'Electrón', fam: 'Leptón', carga: '-1', masa: 0.04, masaTxt: '1836 veces menos que un protón', comp: 'Nada dentro. Es elemental', quarks: [],
    vidaReal: 'Estable', siente: 'Electromagnética y débil. La fuerte no',
    ataca: 'Se aparta, se le enciende la cresta y suelta un rayo desde lejos.',
    truco: 'Fotón le hace el doble. Es lo más ligero que hay con carga.',
    datoJuega: false, dato: 'Es lo que corre por los cables y lo que hace toda la química.',
    fid: 'Simplificada', fidTxt: 'Un electrón no lanza rayos. Su carga, su masa y qué fuerzas siente son reales.',
    cuadro: 'chispa_q', aviso: 'Tiene carga. El Fotón le hace el doble.' },
  proton: {
    n: 'Gólem protón', real: 'Protón', fam: 'Barión, un hadrón de tres quarks', carga: '+1', masa: 1, masaTxt: 'La vara de medir. Todo lo demás se compara con él', comp: 'Dos quarks arriba y uno abajo', quarks: ['R', 'G', 'B'],
    vidaReal: 'Estable', siente: 'Las tres. Fuerte, electromagnética y débil',
    ataca: 'Camina hacia ti y golpea el suelo. La onda avisa antes.',
    truco: 'Gluon le hace el doble. Al romperse deja sus quarks atados y hay que medirlos antes de que se cierren.',
    datoJuega: false, dato: 'Sus tres quarks solo suman el uno por ciento de su masa. El resto es la energía de los gluones que los atan.',
    fid: 'Simplificada', fidTxt: 'Los quarks no se pueden sacar sueltos. Aquí quedan atados un momento para que los midas. Que la cuerda se rompa y de ella salga un pión sí es real.',
    cuadro: 'proton_q', aviso: 'Lo sujeta la fuerza fuerte. Lo suyo es el Gluon.' },
  neutrino: {
    n: 'Fantasma', real: 'Neutrino', fam: 'Leptón', carga: '0', masa: 0.01, masaTxt: 'Casi nada. Nadie ha podido pesarlo', comp: 'Nada dentro. Es elemental', quarks: [],
    vidaReal: 'Estable', siente: 'Solo la débil',
    ataca: 'No hace daño. Se lanza, te atraviesa y deja una flecha de energía que falta.',
    truco: 'Ni Fotón ni Gluon. Solo la W lo cambia por una chispa, o el Cañón Z lo empuja. Si lo dejas, se va por la pared.',
    datoJuega: false, dato: 'Cada segundo te atraviesan cientos de billones que vienen del Sol. No notas ninguno.',
    fid: 'Simplificada', fidTxt: 'No siente ni la luz ni la fuerte, atraviesa la materia y se lleva energía que nadie ve. Eso es real. Aquí va despacio para que se le pueda dar, y de verdad va casi a la velocidad de la luz.',
    cuadro: 'neutrino_q', aviso: 'Ni Fotón ni Gluon le hacen nada. Solo la W.' },
  pion: {
    n: 'Murciélago pión', real: 'Pión', fam: 'Mesón, un hadrón de quark y antiquark', carga: '+1 o -1', masa: 0.15, masaTxt: 'Casi siete veces menos que un protón', comp: 'Un quark y un antiquark', quarks: ['R', 'r'],
    vidaReal: '26 milmillonésimas de segundo', siente: 'Las tres',
    ataca: 'Vuela en círculos y se lanza en picado. Una raya rosa y un aro avisan de dónde cae.',
    truco: 'Gluon le hace el doble y Fotón también le hace. Si lo dejas vivir se convierte en muon y neutrino.',
    datoJuega: true, dato: 'Es lo que más sale de un choque de protones.',
    fid: 'Simplificada', fidTxt: 'Su composición y en qué se convierte son reales. Aquí vive segundos y en realidad 26 milmillonésimas de segundo.',
    cuadro: 'pion_m0', aviso: 'Vuela y cae en picado. Fotón y Gluon le hacen daño.' },
  neutron: {
    n: 'Gólem neutrón', real: 'Neutrón', fam: 'Barión, un hadrón de tres quarks', carga: '0', masa: 1, masaTxt: 'Como un protón, un pelo más', comp: 'Un quark arriba y dos abajo', quarks: ['R', 'G', 'B'],
    vidaReal: 'Casi un cuarto de hora si va suelto', siente: 'Fuerte y débil. La luz apenas',
    ataca: 'Como el protón, pero más lento y más duro.',
    truco: 'No tiene carga, así que el Fotón casi no le hace nada. Gluon. O la W, que lo cambia por un protón.',
    datoJuega: false, dato: 'Dentro de un núcleo estable aguanta para siempre. Suelto dura casi un cuarto de hora y se convierte en protón.',
    fid: 'Simplificada', fidTxt: 'Aquí dura segundos. En qué se convierte es real.',
    cuadro: 'neutron_q', aviso: 'No tiene carga. El Fotón casi no le hace nada.' },
  muon: {
    n: 'Ariete muon', real: 'Muon', fam: 'Leptón', carga: '-1', masa: 0.11, masaTxt: '207 veces un electrón', comp: 'Nada dentro. Es elemental', quarks: [],
    vidaReal: '2,2 millonésimas de segundo', siente: 'Electromagnética y débil. La fuerte no',
    ataca: 'Embiste en línea recta. Avisa con una raya.',
    truco: 'Fotón. Atraviesa casi toda la materia, así que colimador, cascadas y descargas le hacen poco.',
    datoJuega: true, dato: 'Nacen en lo alto del cielo y no deberían llegar al suelo. Llegan porque van tan rápido que su reloj se frena. Por tu mano pasa uno cada segundo.',
    fid: 'Exacta', fidTxt: 'Su reloj va a 1/γ con la luz del juego a 34 m/s. Mientras embiste corre a seis décimos de esa luz y envejece un 21 % más despacio. La fórmula es la de Einstein.',
    cuadro: 'muon_q', aviso: 'Embiste en línea recta. Mientras corre, su reloj va más lento.' },
  kaon: {
    n: 'Murciélago kaón', real: 'Kaón neutro', fam: 'Mesón con un quark extraño', carga: '0', masa: 0.53, masaTxt: 'La mitad que un protón', comp: 'Un quark y un antiquark extraño, de colores que se anulan', quarks: ['R', 'rs'],
    vidaReal: 'Dos. Una corta de 0,09 milmillonésimas de segundo y una larga de 51', siente: 'Fuerte y débil. La luz apenas',
    ataca: 'Como el pión, en picado. Nacen en pareja o junto a una lambda.',
    truco: 'Gluon. La W le quita la extrañeza y lo deja en pión. La mitad se deshacen enseguida en dos piones y la otra mitad pasa a vida larga.',
    datoJuega: false, dato: 'Con el kaón se descubrió en 1964 que la materia y la antimateria no se comportan exactamente igual.',
    fid: 'Simplificada', fidTxt: 'Las dos vidas existen y la mitad cae en cada una. La larga dura en realidad unas 570 veces más que la corta, no el doble.',
    cuadro: 'kaon_m0', aviso: 'Nacen de dos en dos y tienen dos vidas. Gluon.' },
  tau: {
    n: 'Ariete tauón', real: 'Tauón', fam: 'Leptón', carga: '-1', masa: 1.9, masaTxt: 'Casi dos protones. El leptón más pesado', comp: 'Nada dentro. Es elemental', quarks: [], spr: 'muon', tinte: [1, 0.45, 0.2, 0.42],
    vidaReal: '0,3 billonésimas de segundo', siente: 'Electromagnética y débil. La fuerte no',
    ataca: 'Embiste como el muon, más fuerte y más gordo.',
    truco: 'Fotón. Vive muy poco. Si esperas, se deshace en un pión, un muon o una chispa.',
    datoJuega: true, dato: 'Es el tercer hermano del electrón. Pesa tanto que dos de cada tres veces se deshace en hadrones.',
    fid: 'Simplificada', fidTxt: 'Sus desintegraciones y cuánto sale cada una son reales. Aquí vive segundos y en realidad vive lo que tarda la luz en cruzar un pelo.',
    cuadro: 'muon_q', aviso: 'Un muon pesado. Vive poco y se deshace en otra cosa.' },
  lambda: {
    n: 'Gólem lambda', real: 'Lambda', fam: 'Barión extraño, un hadrón de tres quarks', carga: '0', masa: 1.19, masaTxt: 'Un 19 % más que un protón', comp: 'Arriba, abajo y extraño', quarks: ['R', 'G', 'Bs'], spr: 'neutron', tinte: [0.7, 0.4, 1, 0.42],
    vidaReal: '0,26 milmillonésimas de segundo', siente: 'Fuerte, débil. La luz casi no',
    ataca: 'Como el neutrón. Salta y cae.',
    truco: 'Gluon. Con la W o esperando se deshace en un protón y un pión.',
    datoJuega: true, dato: 'En los choques nace junto a un kaón o a su antilambda. La extrañeza no se crea sola. Sale a pares, una y su contraria.',
    fid: 'Exacta', fidTxt: 'Nace con un kaón, como en los choques de verdad, y se deshace en protón y pión o en neutrón y dos fotones con las proporciones reales.',
    cuadro: 'neutron_q', aviso: 'Barión extraño. Nace con un kaón y se deshace en protón y pión.' },
  antichispa: {
    n: 'Antichispa', real: 'Positrón', fam: 'Antileptón', carga: '+1', masa: 0.04, masaTxt: 'La misma que el electrón', comp: 'Nada dentro. Es elemental', quarks: [],
    vidaReal: 'Estable hasta que toca un electrón', siente: 'Electromagnética y débil',
    ataca: 'Como la chispa. Y si tiene una chispa cerca va a por ella.',
    truco: 'Júntala con una chispa. Se aniquilan y salen dos fotones opuestos que dañan lo que pillen.',
    datoJuega: false, dato: 'Los hospitales lo usan cada día. La P de la prueba PET es de positrón.',
    fid: 'Exacta', fidTxt: 'Electrón y positrón se aniquilan en dos fotones que salen opuestos. A veces, en tres.',
    cuadro: 'antichispa_q', aviso: 'Antimateria. Si toca a su gemela se aniquilan las dos.' },
  antiproton: {
    n: 'Gólem antiprotón', real: 'Antiprotón', fam: 'Antibarión', carga: '-1', masa: 1, masaTxt: 'La misma que el protón', comp: 'Tres antiquarks', quarks: ['r', 'g', 'b'],
    vidaReal: 'Estable hasta que toca materia', siente: 'Las tres',
    ataca: 'Como el protón. Si tiene un protón cerca va a por él. Si te toca a ti, también se aniquila.',
    truco: 'Que se encuentre con su gemelo lejos de ti. Salen dos parejas de piones y dos fotones.',
    datoJuega: false, dato: 'En el CERN los han guardado más de un año en trampas frías. En 2026 hasta los pasearon en camión.',
    fid: 'Exacta', fidTxt: 'De protón y antiprotón salen de media cinco piones. Aquí salen dos parejas con carga opuesta y uno neutro, que son dos fotones al instante.',
    cuadro: 'antiproton_q', aviso: 'Antimateria. Que se aniquile con su gemelo, pero lejos de ti.' },
  antineutron: {
    n: 'Gólem antineutrón', real: 'Antineutrón', fam: 'Antibarión', carga: '0', masa: 1, masaTxt: 'La misma que el neutrón', comp: 'Tres antiquarks', quarks: ['r', 'g', 'b'],
    vidaReal: 'Casi un cuarto de hora si va suelto', siente: 'Fuerte y débil',
    ataca: 'Como el neutrón. Sale cuando la W junta un antiprotón con un positrón.',
    truco: 'Gluon. Contra un neutrón se aniquila.',
    datoJuega: false, dato: 'No tiene carga y aun así es antimateria. Por dentro sus quarks llevan todas las cargas al revés.',
    fid: 'Simplificada', fidTxt: 'Existe y se comporta así. Aquí solo aparece si lo fabricas tú con la W, juntando un antiprotón y un positrón.',
    cuadro: 'antineutron_q', aviso: 'Antimateria sin carga. Por dentro lleva todo al revés.' },
  nucleo: {
    n: 'Núcleo de plomo', real: 'Plomo 208', fam: 'Núcleo atómico', carga: '+82', masa: 1, masaTxt: '206 veces un protón', comp: '82 protones y 126 neutrones', quarks: [],
    vidaReal: 'Estable', siente: 'Las tres',
    ataca: 'Embiste aplastado como un disco. Desde media vida además te pasa rozando y suelta un pulso de luz.',
    truco: 'Cerrado casi todo le rebota. Haz que se estrelle contra el muro o contra un bloque de plomo y dispara al punto duro.',
    datoJuega: false, dato: 'El LHC también acelera núcleos de plomo. Cuando dos se rozan sin chocar, la luz de uno arranca protones al otro. Con tres menos, el plomo es oro.',
    fid: 'Simplificada', fidTxt: 'Va aplastado porque casi alcanza la velocidad de la luz, suelta neutrones al golpearlo y cambia de elemento. Todo eso es real. El punto duro que se abre es licencia.',
    cuadro: 'nucleo_m0', aviso: '' },
  plasma: {
    n: 'Gota de plasma', real: 'Plasma de quarks y gluones', fam: 'Estado de la materia', carga: 'Mezclada', masa: 1, masaTxt: 'Dos núcleos de plomo fundidos', comp: 'Quarks y gluones sueltos', quarks: ['R', 'G', 'B', 'r', 'g', 'b'],
    vidaReal: 'Un instante. Se enfría y vuelve a ser hadrones', siente: 'Las tres',
    ataca: 'Quema lo que tenga dentro, deshace a los hadrones que la tocan y escupe otros nuevos al enfriarse.',
    truco: 'Dispara desde fuera. Ahí dentro no hay cuerdas, así que el Gluon casi no le hace nada. Rómpela antes de que se enfríe.',
    datoJuega: false, dato: 'Es lo más caliente que se ha fabricado, unos cinco billones y medio de grados. Así era todo el universo en sus primeras millonésimas de segundo.',
    fid: 'Simplificada', fidTxt: 'Existe y se hace chocando núcleos de plomo. La de verdad dura menos de lo que tarda la luz en cruzar un átomo.',
    cuadro: null, aviso: '' },
};
// El tamaño de verdad, con el protón como vara. En la sala cada cosa tiene el tamaño que hace falta para verla.
const TAM_REAL = { tau: 'Sin tamaño medible. Es un punto', lambda: 'Como un protón', chispa: 'Sin tamaño medible. Es un punto', antichispa: 'Sin tamaño medible. Es un punto', neutrino: 'Sin tamaño medible. Es un punto', muon: 'Sin tamaño medible. Es un punto', proton: 'La vara. 0,84 femtómetros', antiproton: 'Como el protón', neutron: 'Como el protón', antineutron: 'Como el protón', pion: 'Algo menor que un protón', kaon: 'Algo menor que un protón', nucleo: 'Unas seis veces y media un protón. 5,5 femtómetros', plasma: 'Como un núcleo de plomo, un instante' };
// Hechos que se observan jugando. Al final de cada noche salen tres de los que han pasado, primero los que aún no tenías.
// Se guardan en un tablero que crece entre partidas. Cada uno se cumple por algo que ha pasado en la sala, no por leerlo.
const HECHOS = [
  ['aniq', (G) => G.aniq > 0, 'Materia y antimateria se tocan y son luz'],
  ['decae', (G) => G.decaen > 0, 'Lo inestable decae al azar'],
  ['cuerda', (G) => G.vuelven > 0, 'Si la cuerda se rompe, sale un pión'],
  ['quarks', (G) => G.quarks > 0, 'Un protón lleva tres quarks atados'],
  ['captura', (G) => (G.capturas || 0) > 0, 'Protón y electrón hacen un neutrón'],
  ['nuW', (G) => (G.medidos.neutrino || 0) > 0, 'El neutrino solo se ve con la débil'],
  ['falta', (G) => G.pares > 0, 'Lo invisible se ve por la energía que falta'],
  ['oscila', (G) => (G.oscila || 0) > 0, 'El neutrino cambia de sabor por el camino'],
  ['tau', (G) => (G.medidos.tau || 0) + (G.medidos.antitau || 0) > 0, 'El tauón es el leptón más pesado'],
  ['lambda', (G) => (G.vistos.lambda || 0) > 0, 'La extrañeza nace a pares, lambda y kaón'],
  ['escapa', (G) => G.escapan > 0, 'Casi nada para a un neutrino'],
  ['neutra', (G) => G.neutras > 0, 'El Z empuja sin cambiar a nadie'],
  ['larga', (G) => (G.kLarga || 0) > 0, 'El kaón neutro es dos partículas a la vez'],
  ['kaonW', (G) => G.combos[2] > 0, 'El kaón decae en piones que golpean'],
  ['plomo', (G) => !!G.tAtraviesa, 'El muon atraviesa el plomo'],
  ['baja', (G) => G.sigmaMax - G.sigma > 0.5 || (G.sigmaBajo || 0) > 0, 'Sin señal, el fondo crece y la sigma baja'],
  ['indicio', (G) => !!G.hito3, 'Tres sigma es indicio. Cinco, hallazgo'],
  ['nucleo', (G) => G.jefeGanado > 0 && G.jefeTipo === 'plomo', 'Un núcleo de plomo lleva 208 nucleones'],
  ['higgs', (G) => G.jefeGanado > 0 && G.jefeTipo === 'higgs', 'El Higgs se ve en dos fotones o cuatro leptones'],
  ['cosmica', (G) => G.jefeGanado > 0 && G.jefeTipo === 'cosmica', 'Los muones del cielo llegan por su reloj lento'],
  ['gana', (G) => G.gana, 'Cinco sigma es una vez entre 3,5 millones'],
];
const PLURAL_REAL = { tau: 'tauones', lambda: 'lambdas', chispa: 'electrones', proton: 'protones', neutron: 'neutrones', pion: 'piones', kaon: 'kaones', muon: 'muones', neutrino: 'neutrinos' };
const NOMBRE_REAL = { tau: 'tauón', lambda: 'lambda', chispa: 'electrón', proton: 'protón', neutron: 'neutrón', pion: 'pión', kaon: 'kaón', muon: 'muon', neutrino: 'neutrino' };
const DECAE_EN = { tau: 'Un pión, un muon o una chispa, con neutrinos', lambda: 'Protón y pión, o neutrón y dos fotones', pion: 'Muon y neutrino', muon: 'Electrón y dos neutrinos', neutron: 'Protón, electrón y neutrino', kaon: 'La corta, dos piones. La larga, pión con electrón o muon y neutrino, o tres piones' };

// ---------- la película del principio ----------
// El vídeo sale de Blender. El texto lo pone el juego encima, con el retrato de quien habla. {n} es el nombre que elige el jugador.
// Cada línea dice en qué segundo del vídeo empieza y cuánto dura. Ajustadas al montaje del vídeo.
const PERSONAJES = {
  varela: { n: 'Dra. Varela', cargo: 'Directora', ix: 0, col: '#9fd0a0' },
  souto: { n: 'Souto', cargo: 'Seguridad', ix: 2, col: '#e0b232' },
  estudiante: { n: '', cargo: 'En prácticas', ix: 4, col: '#9fe8ff' },
  narrador: { n: '', cargo: '', ix: -1, col: '#e0fbff' },
};
const PELICULA = [
  { t: 0.8, d: 4.3, q: 'narrador', l: 'Lugo. Su muralla romana lleva en pie desde el siglo III.' },
  { t: 5.3, d: 3.7, q: 'narrador', l: 'Casi dieciocho siglos viendo pasar la historia.' },
  { t: 9.2, d: 3.4, q: 'narrador', l: 'Pero bajo el casco viejo hay algo nuevo.' },
  { t: 12.8, d: 3.7, q: 'narrador', l: 'GALICERN. Un colisionador compacto experimental.' },
  { t: 16.7, d: 3.0, q: 'narrador', l: 'Esta noche lo ponen a toda potencia.' },
  { t: 21.3, d: 2.7, q: 'estudiante', l: 'Potencia récord. Nunca vista.' },
  { t: 24.3, d: 2.6, q: 'estudiante', l: '¿Eso tiene que brillar así?' },
  { t: 30.8, d: 3.7, q: 'souto', l: '¡Alarma en el reactor! Que nadie se mueva.' },
  { t: 35.0, d: 3.8, q: 'narrador', l: 'Es la primera vez en la historia que pasa algo así.' },
  { t: 38.9, d: 2.7, q: 'varela', l: 'Del reactor está saliendo algo.' },
  { t: 41.7, d: 3.2, q: 'varela', l: 'Mirad. Protones, electrones, piones.' },
  { t: 45.0, d: 3.9, q: 'souto', l: '¿Eso está hecho de partículas? Hay que apagarlo todo.' },
  { t: 49.0, d: 2.8, q: 'varela', l: 'Sin datos no sabremos pararlo.' },
  { t: 52.0, d: 1.7, q: 'souto', l: '¿Y quién los mide?' },
  { t: 53.8, d: 4.4, q: 'varela', l: 'Alguien que baje y los mida mientras los destruye.' },
  { t: 58.3, d: 2.1, q: 'souto', l: '¿Para salvar el centro?' },
  { t: 60.5, d: 1.6, q: 'varela', l: 'Y quizá el mundo.' },
  { t: 62.2, d: 2.9, q: 'varela', l: 'Pero sobre todo la financiación.' },
  { t: 66.6, d: 2.7, q: 'souto', l: 'Pues que baje {n}.' },
  { t: 69.4, d: 3.9, q: 'souto', l: 'Es la única persona prescindible de la sala.' },
  { t: 73.4, d: 4.0, q: 'varela', l: '{n}, ya estás abajo. Abre la caja.' },
  { t: 77.5, d: 2.4, q: 'souto', l: 'Rápido. Tienes uno detrás.' },
  { t: 80.0, d: 4.3, q: 'varela', l: 'Prototipos sin probar. Úsalos contra esos bichos.' },
  { t: 84.4, d: 3.5, q: 'estudiante', l: 'Medir, destruir, salvar la financiación.' },
];
// Lo que suena en la película, en el segundo en que pasa. Los sonidos son los del juego.
const PELI_SON = [[14.4, 'listo'], [24.8, 'carga', [1.8, 0, 0]], [27.4, 'rayo'], [27.5, 'muerte', [true, 0, 0]], [27.6, 'gamma'],
  [30.6, 'aviso'], [31.8, 'aviso'], [33.0, 'aviso'], [36.6, 'pisada'], [38.0, 'pisada'], [44.3, 'vuelve'], [66.9, 'pisada'],
  [77.5, 'listo'], [87.0, 'oleada']];
// Lo que dicen los jefes cuando te pierden. Una al azar en cada final.
const MUERTE = [
  { q: 'varela', l: 'Right. Who\'s next on the intern list? Tell them it\'s a quiet job.' },
  { q: 'souto', l: 'Somebody check the life insurance covers this. I think it does. Mostly.' },
  { q: 'varela', l: '{n} isn\'t answering. Someone print another contract. Same wording.' },
  { q: 'souto', l: 'Three hundred applications for this job, {n}. Tough luck.' },
  { q: 'souto', l: 'Good try, {n}. The hall wins tonight. Tomorrow we cheat.' },
  { q: 'varela', l: 'The data got out. The intern didn\'t. We\'ll work on the second part.' },
];
// El jefe comenta el final según lo que te tumbó. Si la causa no tiene línea, sale una de MUERTE al azar.
const MUERTE_POR = { muon: { q: 'souto', l: 'Muons go through lead, {n}. You\'re a lot softer than lead.' }, proton: { q: 'souto', l: 'A golem. I said Gluon. I said it twice.' }, haz: { q: 'varela', l: 'The beam gives you a whole second of warning, {n}. A second is a long time.' }, lluvia: { q: 'varela', l: 'The sky fell on you. Literally. That\'s a first for the logbook.' }, nucleo: { q: 'souto', l: 'Two hundred and eight protons and neutrons against {n}. Hardly fair.' }, 'aniquilación': { q: 'varela', l: 'You\'re matter too, {n}. Now you\'ve checked.' }, chispa: { q: 'souto', l: 'Fried by a spark. A spark, {n}. I won\'t tell anyone.' }, rayo: { q: 'varela', l: 'Right in the crossing, {n}. That\'s where everything comes out swinging.' }, choque: { q: 'varela', l: 'You stood where two beams meet. Everything is born there. Then it hits you.' }, pion: { q: 'souto', l: 'A bat landed on you. Watch the shadows, {n}. The shadows!' }, kaon: { q: 'souto', l: 'The greyhound got you. Next time watch the spark on the floor.' }, neutron: { q: 'souto', l: 'The grey golem. The one with the hourglass. I did mention the hourglass.' }, delta: { q: 'souto', l: 'Three little golems held hands and that was that. Kill one early, {n}.' }, quarkjet: { q: 'souto', l: 'Run over by a comet. Sideways, {n}. Comets don\'t turn.' }, rho: { q: 'souto', l: 'The scissors closed on you. Sideways, not back. Always sideways.' }, plasma: { q: 'varela', l: 'Quark soup. Trillions of degrees. It wasn\'t a fair fight.' }, gota: { q: 'souto', l: 'The Drop ate you. Hit the cold edges next time, not the middle.' }, jefeZ: { q: 'varela', l: 'Flattened by a Z. CERN made millions of those and none of them did that.' }, jefeOmega: { q: 'souto', l: 'It used to be green and it still beat you. Gluon it every step down, {n}.' }, positron: { q: 'souto', l: 'An antispark. Same as a spark, just the other way round. Including the hurting.' } };
const GANA = [
  { q: 'varela', l: 'Five sigma, {n}. A discovery. And you\'re still in one piece.' },
  { q: 'souto', l: 'Unbelievable. We might have to give you a real contract.' },
  { q: 'varela', l: 'We\'ve got it, {n}. Now we tell the world. That\'s another night.' },
  { q: 'souto', l: 'Turn the lights off on your way out. And well done.' },
];
// ---------- prólogo ----------
// La cinemática del principio. Se monta en el propio motor, con la sala de verdad.
// El fallo es el del LHC del 19 de septiembre de 2008, una soldadura entre dos imanes. Aquel día no había haz dentro. Aquí sí, y eso es lo único inventado.
const PROLOGO = [
  { id: 'negro', d: 7, rot: 'Cien metros bajo tierra', l: ['Un anillo de imanes. Dos haces de protones dando vueltas casi a la velocidad de la luz.', '03:12. Turno de noche.'] },
  { id: 'calma', d: 6.5, de: 'CONTROL', l: ['Tres semanas de datos planos. La gráfica no se mueve.', 'Esta noche te toca mirarla a ti.'] },
  { id: 'alarma', d: 7, de: '03:17', l: ['Una soldadura entre dos imanes se calienta.', 'Salta un arco de miles de amperios. El helio hierve y revienta el tubo.'] },
  { id: 'haces', d: 7, l: ['Los imanes se mueven y el haz deja de seguir el anillo.', 'En 2008 pasó de verdad, sin haz dentro. Esta noche el haz está dentro.'] },
  { id: 'choques', d: 8, l: ['Los haces se cruzan en la sala. Cada cruce es un choque.', 'Y de cada choque sale algo que no debería verse. Aquí se ve. Y muerde.'] },
  { id: 'tu', d: 6.5, rot: 'Estudiante en prácticas', l: ['Primera semana. La única persona que queda dentro de la sala.'] },
  { id: 'mision', d: 8, de: 'CONTROL', l: ['Souto quiere apagar. Varela quiere saber qué es antes.', 'Aguanta ahí. Que no destrocen la máquina. Y mídelo todo. Nunca hubo tantos datos juntos.'] },
  { id: 'armas', d: 12, de: 'CONTROL', l: ['En la taquilla tienes tres instrumentos. Uno por cada fuerza.'] },
  { id: 'titulo', d: 5, l: ['Mide hasta cinco sigma.'] },
];
// Las tres armas con las que empiezas, como se enseñan en el prólogo y en el tutorial.
const ARMAS_BASE = [
  { id: 'iemi', fam: 0, n: 'Emisor de fotones', f: 'Fotón', l: 'Dispara luz. Le duele a lo que tiene carga.' },
  { id: 'ilat', fam: 1, n: 'Látigo de gluones', f: 'Gluon', l: 'La fuerza fuerte. Rompe lo que está hecho de quarks.' },
  { id: 'ilan', fam: 2, n: 'Lanzador W', f: 'W', l: 'La fuerza débil. No rompe. Transforma lo que toca.' },
];
// Fichas que enseña el turno de prácticas al acabar cada oleada. Primero se juega y después se pone nombre.
const FICHA_TUTO = {
  chispa: { real: 'Electrón', apodo: 'La chispa', l: ['La partícula con carga más ligera que existe. Pesa casi dos mil veces menos que un protón. No tiene nada dentro.', 'Rápida y nerviosa. Se aparta y te lanza un rayo desde lejos. El emisor de fotones la tumba enseguida.'], lore: 'Es lo que corre por los cables de tu casa.' },
  proton: { real: 'Protón', apodo: 'El gólem', l: ['Tres quarks atados por la fuerza fuerte, con carga positiva. Pesa como casi dos mil electrones.', 'Al emisor le cuesta. El látigo de gluones lo parte y deja sus quarks atados un momento. Pásales por encima.'], lore: 'Los haces de la máquina son de protones. Por eso salen tantos.' },
  neutrino: { real: 'Neutrino', apodo: 'El fantasma', l: ['Sin carga y casi sin masa. Atraviesa la Tierra entera sin tocar nada.', 'Ni la luz ni la fuerte le hacen nada. La W lo convierte en su electrón y entonces ya se le puede dar.'], lore: 'Cada segundo te atraviesan unos cien billones que vienen del Sol. No notas ninguno.' },
  pion: { real: 'Pión', apodo: 'El murciélago', l: ['Un quark y un antiquark atados. Es lo que más sale de un choque de protones. Pesa siete veces menos que un protón.', 'Vuela en círculos y cae en picado. Tiene carga, así que el emisor le hace daño. El látigo, el doble.'], lore: 'De verdad vive 26 milmillonésimas de segundo y se convierte en un muon y un neutrino.' },
};
// Lo que dice Control por la radio. Una línea, pocas veces.
// Lo que dice Control por radio. Cada evento tiene tres variantes o más, y cambian de noche en noche.
// Souto quiere sacarte de ahí y apagar la máquina. Varela quiere el dato. Tú, la de prácticas, también lo quieres. Esa tensión es la historia.
// Las de la estudiante salen en azul con su nombre: son lo que piensa en voz alta.
// Como se mide lo que busca la noche, dicho por radio al empezar. Antes se pedia el rho sin decir que hacer con el.
// La clave es G.busca. Cada frase dice a que monstruo hay que ir, que hay que hacerle y que fuerza le duele mas (TABLA de juego.js).
const COMO_BUSCA = {
  rho: 'A rho shows up as two bats tied by an amber thread. They start coming in wave two. | Drop both bats within a second and a half and it counts. The Gluon hits them hardest.',
  pion: 'Pions are the bats. | Drop every one you can. The Gluon hits them hardest.',
  proton: 'Protons are the big golems. | Drop every one you can. Switch to the Gluon. The Photon barely scratches them.',
  kaon: 'Kaons are the greyhounds and the moths. | Drop every one you can. Switch to the Gluon. The Photon barely scratches them.',
  chispa: 'Electrons are the sparks. | Drop every one you can. The Photon is quick with them. The Gluon does nothing.',
  muon: 'Muons are the rams. | Drop every one you can. Use the Photon. The Gluon does nothing to them.',
  otro: 'Drop every one you can. If your shots do nothing, switch force.',
};
const CONTROL = {
  empieza: ['Souto here. Boas noites, {n}. Tonight the board says {prog}. | We want {obj}. | {como} | Five sigma and we all go home.',
    'Souto again. Tonight is {prog}. | Varela wants {obj}. | {como} | I want you back with all your fingers.',
    'New night, {n}. {Prog}. | We\'re after {obj}. | {como} | The bump eats every one you measure.',
    'Varela here. Tonight, {prog}. | I want {obj}. | {como} | Every one you measure goes on my bump. No pressure.'],      /* {como} dice como se mide lo que se busca. Sale de COMO_BUSCA */
  memoria: { muon: 'Last night a muon ran you over, {n}. | It draws a line first. Off the line sideways, not back.', proton: 'Last night a golem sat on you. | Tonight, Gluon first and questions later.', haz: 'Last night a beam toasted you. | The pulsing line is the warning. Get off it before it stops pulsing.', rayo: 'Last night a collision ray got you. | Keep away from where two beams cross, {n}. Stuff comes out of there angry.', chispa: 'Last night a spark fried you. | When its crest lights up, it\'s about to shoot. Step aside.', lluvia: 'Last night the sky landed on you. | Watch the shadows on the floor. Shadow means incoming.', neutron: 'Last night a grey golem flattened you. | Watch the hourglass on its shoulder, {n}.', pion: 'Last night a bat dropped on you. | Its shadow on the floor is where it lands. Be somewhere else.', nucleo: 'Last night the lead nucleus rolled over you. | Dodge its lane, then hit it when it crashes.' },
  sigmaBaja: ['No {objetos} for a while. The background keeps piling up. | Your bump is sinking in it.', 'Your sigma\'s leaking, {n}. | No {objetos}, no bump. Go and find some.', 'The background never takes a night off. | We need {objetos}, or the bump drowns.'],
  oleada2: ['Every collision brings new stuff. | If your shots only tickle it, switch force.', 'Quick reminder. Photon hurts anything with charge. Gluon hurts anything made of quarks. | The W turns one particle into another.', 'Not everything feels every force. | Shots doing nothing? Switch.'],
  pieza: ['Quiet for a second. The lab sent three parts down. | You keep one. Choose like it\'s the last biscuit.', 'Breathe. Pick one part. The lift takes the other two back up.', 'Three parts on the floor and one free hand. | Pick the one that keeps you alive.'],
  sigma1: ['One sigma. Noise alone does that one time in six. | Don\'t get excited. Varela isn\'t.', 'One sigma. The bump is barely poking its nose out. Keep going.', 'One sigma. Nobody throws a party for one sigma, {n}.'],
  sigma2: ['Two sigma. Noise alone does that about one time in 44. | Something might be there. The glass is cracking, hold on.', 'Two sigma. It\'s starting to not look like noise. | And the hall is starting to creak. I don\'t love that.', 'Two sigma. Varela wants three. I want you out. | We\'ll argue about it later. Hold on.'],
  sigma3: ['Three sigma. Evidence. Not proof yet. | Keep feeding it.', 'Three sigma, {n}. Noise alone does that about once in 740. | We call that evidence. Two more and we\'re famous.', 'Three sigma. Publishable as evidence. A discovery needs five. | Now the hard part. Sorry.'],
  higgs: ['It\'s the Higgs boson, {n}. Its field gives elementary particles their mass. | You can\'t hit it. You measure it. | It breaks into two photons or four leptons. | Two photons fly out along a line. Stand close, but off the line. | Four leptons means two sparks and two muons. Drop all four, fast. Six measurements.', 'The Higgs, {n}. Nobody hits the Higgs. You measure it, six times. | Two photons? Stand close, off their line. Four leptons? Drop all four, fast.', 'The Higgs boson. Its field is why elementary particles have mass. | Six decays, {n}. Stay close, keep off the line and drop the four leptons.'],
  sigma4: ['Four sigma. Nearly. | We\'re losing the hall lights. You don\'t need them.', 'Four sigma. Noise alone does that about once in 30,000. | Lights are gone. Keep going, you can see fine.', 'Four sigma. Souto wants to shut down. I said no. | One more, {n}.'],
  cosmica: ['That\'s not from the beam, {n}. It\'s from the sky. | A cosmic ray hit the air above us and now it\'s raining muons. | A shadow on the floor shows where each shower lands. Stay out of it. | Measure sixteen muons before they decay on their own.', 'Cosmic shower. That\'s how the muon was found, in 1936. | Sixteen muons, {n}. And stay out of the shadows.', 'Muons falling from the sky. They should decay before they get here. | They make it because at that speed their clock runs slow. Sixteen, {n}.'],
  jefe: ['That\'s tonight\'s boss. Big, and full of data. | Watch what it does for a few seconds before you go in.', 'Here comes the big one, {n}. Every hit on it is a measurement. | Learn its moves first. Then be rude.', 'Boss in the hall. Find out which force hurts it. | If your shots do nothing, switch. Don\'t waste batteries.'],
  fase2: ['Half its health gone. Now it gets nasty. | New moves coming. Eyes open.', 'Halfway, {n}. It\'s not happy about it. | Watch the floor. It warns you before it hits.', 'You\'ve got it at half. Malo será. | Keep moving and don\'t get greedy.'],
  fase3: ['Last stretch. It throws everything it has now. | Keep moving. Standing still is how you get flattened.', 'Nearly there. This is where it gets desperate. | Desperate things hit hard. Sideways, always sideways.', 'Final phase, {n}. My gran said the last bite is the one that chokes you. | No idea what she meant. Keep moving.'],
  reintento: ['We dragged you out in time. That was the only freebie.', 'Close one. Next time nobody\'s coming in after you.', 'Pulled you out. Once. Don\'t make it a habit, {n}.'],
  roto: ['Measured. The machine\'s colliding again. Back to work.', 'Got it. That put the bump up a lot. Keep going.', 'Done. Now it\'s just you and five sigma.'],
  frio: ['It got away. That measurement\'s gone.', 'Gone. The bump will have to grow the slow way.', 'Missed it. Now the signal comes from the small stuff. Lots of small stuff.'],
  sigma5: ['Five sigma. That\'s a discovery, {n}. I\'m allowing myself one biscuit.', 'Five sigma, {n}. Noise alone would do this once in three and a half million. | It\'s a discovery. Write down the date.', 'Five sigma. I\'m crying. Souto says I\'m not.'],
  muere: ['We\'re losing you. Get out of there.', 'No signal from {n}.', '{n}? {n}, answer me.'],
  listo: ['Energy\'s full. | Fire the Discharge. It sweeps the hall wherever you aim.', 'Discharge ready. Aim where they\'re thickest.', 'You\'ve got the Discharge. Use it. It doesn\'t keep till tomorrow.'],
  arma: ['New instrument. It replaces the one you had for that force.', 'New toy. It takes the old one\'s slot. They don\'t stack.', 'Another instrument. Same force, same slot. The old one goes back in the box.'],
  ella: ['If they shut it down now, we\'ll never know what it was.', 'Three hundred applications. I\'m not leaving without the data.', 'This isn\'t in any textbook. Brilliant.', 'Varela\'s right. There\'s something in there.'],
};
// Elige variante: cambia cada noche y no repite la de la noche anterior.
const variante = (v, n) => Array.isArray(v) ? v[((n || 0) % v.length + v.length) % v.length] : v;

// ---------- avisos de novedad: la primera vez que aparece algo, el juego se para y lo señala ----------
const AVISOS = {
  bloque: { t: 'Bloque de plomo', l: 'Cobertura. Para los haces y los rayos de un choque. Aguanta tres.' },
  blanco: { t: 'Blanco de tungsteno', l: 'Dispárale con Fotón. Cuando se carga suelta una cascada hacia donde iba tu tiro.' },
  reloj: { t: 'El aro violeta', l: 'Esto es inestable. Decae cuando le toca, al azar, y se convierte en otra cosa.' },
  grupo: { t: 'Quarks atados', l: 'Pasa por encima para medirlos. Si tardas, la cuerda se rompe y sale un pión.' },
  haz: { t: 'Un haz de la máquina', l: 'La línea que late avisa por dónde pasa. Sal de ella.' },
  choque: { t: 'Un choque', l: 'Donde se cruzan dos haces nace todo. Apártate del cruce.' },
  listo: { t: 'Energía llena', l: 'Suelta la Descarga del haz. Barre la sala hacia donde apuntas.' },
};

// ---------- causa de muerte, para la pantalla final ----------
const CAUSAS = {
  haz: ['Te alcanzó un haz de la máquina', 'La línea que late avisa un segundo antes. Sal de ella o ponte detrás de un bloque de plomo.'],
  rayo: ['Te alcanzó un rayo de un choque', 'Los rayos salen del cruce de dos haces. Aléjate del punto donde se van a cruzar.'],
  choque: ['Estabas en el cruce de dos haces', 'Donde se cruzan nace todo. No te quedes ahí.'],
  chispa: ['Te fulminó una chispa', 'Antes de disparar se le enciende la cresta. Muévete de lado.'],
  proton: ['Te aplastó un gólem protón', 'Golpea cuando lo tienes encima. Rómpelo con Gluon antes de que llegue.'],
  neutron: ['Te aplastó un gólem neutrón', 'El Fotón casi no le hace nada. Gluon, o cámbialo con la W.'],
  pion: ['Te cayó encima un pión', 'La sombra en el suelo dice dónde va a caer.'],
  kaon: ['Te cayó encima un kaón', 'Vuela y cae como el pión. Mira su sombra. Con la W se deshace en piones que golpean a los de al lado.'],
  muon: ['Te embistió un muon', 'Avisa con una raya. Sal de la raya de lado, no hacia atrás. El plomo no lo para.'],
  nucleo: ['Te arrolló el núcleo de plomo', 'Su pasillo avisa un segundo. Esquiva de lado y dispárale cuando se estrelle.'],
  pulso: ['Te quemó el pulso de luz del núcleo', 'Cuando va a pasar rozando dibuja un círculo. Sal del círculo.'],
  plasma: ['Te quemó el plasma', 'La raya naranja del suelo marca hasta dónde quema. Dispara desde fuera.'],
  'aniquilación': ['Te tocó antimateria', 'Tú también eres materia. Que se aniquile con su gemelo y no contigo.'],
  lluvia: ['Te cayó encima la lluvia cósmica', 'La sombra del chubasco se cierra un segundo antes de caer. Sal del círculo.'],
  cascada: ['Te dio una cascada', 'Si un haz de la máquina le da a un blanco de tungsteno, la cascada sale hacia donde iba el haz.'],
};
// ===== Taquilla del personaje =====
// Atuendos. Mismo cuerpo y las mismas animaciones con otra ropa, pintados en Blender con la cadena de los sprites. Cada uno se gana con algo que se hace en la sala.
// abre recibe los récords guardados. prog dice cuánto llevas, para la barra.
const ATUENDOS = [
  { id: 'bata', n: 'Bata de prácticas', d: 'La que te dieron el primer día. Dos tallas más grande y con el nombre de otro en la etiqueta.', pide: 'De serie', abre: () => true },
  { id: 'noche', n: 'Turno de noche', d: 'Azul marino para no deslumbrar a nadie en control. La banda blanca del brazo es para que te vean en el túnel.', pide: 'Acaba una noche', abre: (r) => (r.partidas || 0) >= 1, prog: (r) => [r.partidas || 0, 1] },
  { id: 'limpia', n: 'Sala limpia', d: 'Buzo, capucha y mascarilla. Así se montan los detectores, sin una mota de polvo encima de los sensores de silicio.', pide: 'Llega a 3 sigma en una noche', abre: (r) => (r.mejorSigma || 0) >= 3, prog: (r) => [Math.min(3, r.mejorSigma || 0), 3] },
  { id: 'plomo', n: 'Protección radiológica', d: 'Chaleco de alta visibilidad y casco. El dosímetro va en el bolsillo y nadie entra en la caverna sin él.', pide: 'Derriba al núcleo de plomo', abre: (r) => (r.jefe_plomo || 0) >= 1 },
  { id: 'frio', n: 'Criogenia', d: 'Chaqueta acolchada y guantes gordos. Los imanes del anillo trabajan a 1,9 kelvin con helio superfluido.', pide: 'Mide el bosón de Higgs', abre: (r) => (r.jefe_higgs || 0) >= 1 },
  { id: 'cosmica', n: 'Rayos cósmicos', d: 'Negra con dos aros de luz, como los centelleadores que cuentan los muones que llegan del cielo.', pide: 'Mide la lluvia de rayos cósmicos', abre: (r) => (r.jefe_cosmica || 0) >= 1 },
  { id: 'cinco', n: 'Cinco sigma', d: 'La bata de la noche del descubrimiento. El oro de la solapa lo pusiste tú.', pide: 'Llega a cinco sigma', abre: (r) => (r.victorias || 0) >= 1, prog: (r) => [Math.min(5, r.mejorSigma || 0), 5] },
];
// Instrumentos de la taquilla. Uno por fuerza. El de serie y el que se encuentra en la sala. pz es el dibujo de la pieza.
const TAQUILLA = [
  { f: 0, n: 'FOTÓN', ops: [{ inst: 'emisor', pz: 'iemi' }, { inst: 'laser', pz: 'ilas' }] },
  { f: 1, n: 'GLUON', ops: [{ inst: 'latigo', pz: 'ilat' }, { inst: 'chorro', pz: 'icho' }] },
  { f: 2, n: 'DÉBIL', ops: [{ inst: 'lanzaW', pz: 'ilan' }, { inst: 'canonZ', pz: 'izzz' }] },
];
let ATUENDO = null;      // el atuendo puesto. El motor busca primero el cuadro con su sufijo
const conTraje = (n) => (ATUENDO && n && M.frames[n + '.' + ATUENDO]) ? n + '.' + ATUENDO : n;
