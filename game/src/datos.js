// Textos del juego: cuaderno, radio de Control, tutorial y avisos de novedad. Nada de aquí toca la simulación.
'use strict';

// ---------- cuaderno ----------
// Tres niveles por ficha. Visto al aparecer. Medido con 3 medidas. Analizado con 12.
const NIVELES = ['Unseen', 'Seen', 'Measured', 'Analysed'], UMBRAL_MEDIDO = 3, UMBRAL_ANALIZADO = 12;
const ORDEN_FICHAS = ['chispa', 'proton', 'neutrino', 'pion', 'neutron', 'muon', 'kaon', 'tau', 'lambda', 'antichispa', 'antiproton', 'antineutron', 'nucleo', 'plasma'];
const FICHAS = {
  chispa: {
    n: 'Spark', real: 'Electron', fam: 'Lepton', carga: '-1', masa: 0.04, masaTxt: '1836 times less than a proton', comp: 'Nothing inside. It\'s elementary', quarks: [],
    vidaReal: 'Stable', siente: 'Electromagnetic and weak. Not the strong one',
    ataca: 'It backs off, its crest lights up and it fires a ray from afar.',
    truco: 'The Photon does double. It\'s the lightest thing there is with charge.',
    datoJuega: false, dato: 'It\'s what runs through wires and what makes all of chemistry.',
    fid: 'Simplified', fidTxt: 'An electron doesn\'t throw rays. Its charge, its mass and the forces it feels are real.',
    cuadro: 'chispa_q', aviso: 'It has charge. The Photon does double damage.' },
  proton: {
    n: 'Proton golem', real: 'Proton', fam: 'Baryon, a hadron of three quarks', carga: '+1', masa: 1, masaTxt: 'The yardstick. Everything else is compared to it', comp: 'Two up quarks and one down', quarks: ['R', 'G', 'B'],
    vidaReal: 'Stable', siente: 'All three. Strong, electromagnetic and weak',
    ataca: 'It walks at you and slams the floor. The shockwave warns you first.',
    truco: 'The Gluon does double. When it breaks it leaves its quarks tied and you have to measure them before they close up.',
    datoJuega: false, dato: 'Its three quarks add up to only one percent of its mass. The rest is the energy of the gluons that tie them.',
    fid: 'Simplified', fidTxt: 'Quarks can\'t be pulled out loose. Here they stay tied for a moment so you can measure them. The string snapping and a pion coming out of it is real.',
    cuadro: 'proton_q', aviso: 'The strong force holds it together. Use the Gluon.' },
  neutrino: {
    n: 'Ghost', real: 'Neutrino', fam: 'Lepton', carga: '0', masa: 0.01, masaTxt: 'Almost nothing. Nobody has managed to weigh it', comp: 'Nothing inside. It\'s elementary', quarks: [],
    vidaReal: 'Stable', siente: 'Only the weak one',
    ataca: 'It does no damage. It lunges, goes through you and leaves an arrow of missing energy.',
    truco: 'Neither Photon nor Gluon. Only the W changes it into a spark, or the Z cannon pushes it. If you leave it, it goes through the wall.',
    datoJuega: false, dato: 'Every second hundreds of trillions from the Sun go through you. You don\'t feel a single one.',
    fid: 'Simplified', fidTxt: 'It feels neither light nor the strong force, goes through matter and carries off energy nobody sees. That\'s real. Here it\'s slow so you can hit it, and in reality it moves at almost the speed of light.',
    cuadro: 'neutrino_q', aviso: 'Photon and Gluon do nothing to it. Only the W.' },
  pion: {
    n: 'Pion bat', real: 'Pion', fam: 'Meson, a hadron made of a quark and an antiquark', carga: '+1 o -1', masa: 0.15, masaTxt: 'Almost seven times less than a proton', comp: 'A quark and an antiquark', quarks: ['R', 'r'],
    vidaReal: '26 billionths of a second', siente: 'All three',
    ataca: 'It flies in circles and dives. A pink line and a ring warn you where it lands.',
    truco: 'The Gluon does double and the Photon also hurts it. If you let it live it turns into a muon and a neutrino.',
    datoJuega: true, dato: 'It\'s what comes out most from a proton collision.',
    fid: 'Simplified', fidTxt: 'Its makeup and what it turns into are real. Here it lives for seconds, and in reality 26 billionths of a second.',
    cuadro: 'pion_m0', aviso: 'It flies and dives. Photon and Gluon both hurt it.' },
  neutron: {
    n: 'Neutron golem', real: 'Neutron', fam: 'Baryon, a hadron of three quarks', carga: '0', masa: 1, masaTxt: 'Like a proton, a hair more', comp: 'One up quark and two down', quarks: ['R', 'G', 'B'],
    vidaReal: 'Almost a quarter of an hour if it\'s free', siente: 'Strong and weak. Light barely',
    ataca: 'Like the proton, but slower and tougher.',
    truco: 'It has no charge, so the Photon barely does anything to it. Gluon. Or the W, which changes it into a proton.',
    datoJuega: false, dato: 'Inside a stable nucleus it lasts forever. Free, it lasts almost a quarter of an hour and turns into a proton.',
    fid: 'Simplified', fidTxt: 'Here it lasts seconds. What it turns into is real.',
    cuadro: 'neutron_q', aviso: 'No charge, so the Photon barely hurts it. Use the Gluon.' },
  muon: {
    n: 'Muon ram', real: 'Muon', fam: 'Lepton', carga: '-1', masa: 0.11, masaTxt: '207 times an electron', comp: 'Nothing inside. It\'s elementary', quarks: [],
    vidaReal: '2.2 millionths of a second', siente: 'Electromagnetic and weak. Not the strong one',
    ataca: 'It charges in a straight line. It warns you with a line.',
    truco: 'Photon. It goes through almost all matter, so the collimator, showers and discharges do little to it.',
    datoJuega: true, dato: 'They\'re born high in the sky and shouldn\'t reach the ground. They make it because they go so fast their clock slows down. One goes through your hand every second.',
    fid: 'Exact', fidTxt: 'Its clock runs at 1/γ with the game\'s light at 34 m/s. While charging it runs at six tenths of that light and ages 21 % slower. The formula is Einstein\'s.',
    cuadro: 'muon_q', aviso: 'It charges in a straight line. Moving that fast, its clock runs slow.' },
  kaon: {
    n: 'Kaon bat', real: 'Neutral kaon', fam: 'Meson with a strange quark', carga: '0', masa: 0.53, masaTxt: 'Half a proton', comp: 'A quark and a strange antiquark, with colours that cancel out', quarks: ['R', 'rs'],
    vidaReal: 'Two. A short one of 0.09 billionths of a second and a long one of 51', siente: 'Strong and weak. Light barely',
    ataca: 'Like the pion, it dives. They\'re born in pairs or next to a lambda.',
    truco: 'Gluon. The W strips its strangeness and leaves it as a pion. Half fall apart straight away into two pions and the other half go long lived.',
    datoJuega: false, dato: 'With the kaon it was discovered in 1964 that matter and antimatter don\'t behave exactly the same.',
    fid: 'Simplified', fidTxt: 'Both lives exist and half go each way. In reality the long one lasts about 570 times longer than the short one, not double.',
    cuadro: 'kaon_m0', aviso: 'They come in pairs and have two possible lifetimes. Use the Gluon.' },
  tau: {
    n: 'Tauon ram', real: 'Tauon', fam: 'Lepton', carga: '-1', masa: 1.9, masaTxt: 'Almost two protons. The heaviest lepton', comp: 'Nothing inside. It\'s elementary', quarks: [], spr: 'muon', tinte: [1, 0.45, 0.2, 0.42],
    vidaReal: '0.3 trillionths of a second', siente: 'Electromagnetic and weak. Not the strong one',
    ataca: 'It charges like the muon, harder and fatter.',
    truco: 'Photon. It lives very briefly. If you wait, it falls apart into a pion, a muon or a spark.',
    datoJuega: true, dato: 'It\'s the electron\'s third sibling. It\'s so heavy that two times out of three it falls apart into hadrons.',
    fid: 'Simplified', fidTxt: 'Its decays and how often each one happens are real. Here it lives for seconds, and in reality for the time light takes to cross a hair.',
    cuadro: 'muon_q', aviso: 'A heavy cousin of the muon. It lives briefly, then decays into something else.' },
  lambda: {
    n: 'Lambda golem', real: 'Lambda', fam: 'Strange baryon, a hadron of three quarks', carga: '0', masa: 1.19, masaTxt: '19 % more than a proton', comp: 'Up, down and strange', quarks: ['R', 'G', 'Bs'], spr: 'neutron', tinte: [0.7, 0.4, 1, 0.42],
    vidaReal: '0.26 billionths of a second', siente: 'Strong, weak. Light barely',
    ataca: 'Like the neutron. It jumps and lands.',
    truco: 'Gluon. With the W, or if you wait, it falls apart into a proton and a pion.',
    datoJuega: true, dato: 'In collisions it\'s born next to a kaon or its antilambda. Strangeness isn\'t created alone. It comes in pairs, one and its opposite.',
    fid: 'Exact', fidTxt: 'It\'s born with a kaon, as in real collisions, and decays into a proton and a pion or into a neutron and two photons with the real proportions.',
    cuadro: 'neutron_q', aviso: 'Like a neutron with a strange quark. It decays into a proton and a pion.' },
  antichispa: {
    n: 'Antispark', real: 'Positron', fam: 'Antilepton', carga: '+1', masa: 0.04, masaTxt: 'The same as the electron', comp: 'Nothing inside. It\'s elementary', quarks: [],
    vidaReal: 'Stable until it touches an electron', siente: 'Electromagnetic and weak',
    ataca: 'Like the spark. And if there\'s a spark nearby it goes after it.',
    truco: 'Bring it to a spark. They annihilate and two opposite photons come out, hurting whatever they catch.',
    datoJuega: false, dato: 'Hospitals use it every day. The P in a PET scan stands for positron.',
    fid: 'Exact', fidTxt: 'Electron and positron annihilate into two photons that fly off in opposite directions. Sometimes into three.',
    cuadro: 'antichispa_q', aviso: 'Antimatter. If it meets a spark, both turn into light.' },
  antiproton: {
    n: 'Antiproton golem', real: 'Antiproton', fam: 'Antibaryon', carga: '-1', masa: 1, masaTxt: 'The same as the proton', comp: 'Three antiquarks', quarks: ['r', 'g', 'b'],
    vidaReal: 'Stable until it touches matter', siente: 'All three',
    ataca: 'Like the proton. If there\'s a proton nearby it goes after it. If it touches you, it annihilates too.',
    truco: 'Let it meet its twin far from you. Out come two pairs of pions and two photons.',
    datoJuega: false, dato: 'At CERN they\'ve been kept for over a year in cold traps. In 2026 they were even driven around in a lorry.',
    fid: 'Exact', fidTxt: 'A proton and an antiproton make five pions on average. Here two pairs with opposite charge come out plus a neutral one, which turns into two photons instantly.',
    cuadro: 'antiproton_q', aviso: 'Antimatter. If it meets a proton, both are destroyed. Keep that far from you.' },
  antineutron: {
    n: 'Antineutron golem', real: 'Antineutron', fam: 'Antibaryon', carga: '0', masa: 1, masaTxt: 'The same as the neutron', comp: 'Three antiquarks', quarks: ['r', 'g', 'b'],
    vidaReal: 'Almost a quarter of an hour if it\'s free', siente: 'Strong and weak',
    ataca: 'Like the neutron. It comes out when the W joins an antiproton and a positron.',
    truco: 'Gluon. Against a neutron it annihilates.',
    datoJuega: false, dato: 'It has no charge and still it\'s antimatter. Inside, its quarks carry all their charges flipped.',
    fid: 'Simplified', fidTxt: 'It exists and behaves like this. Here it only appears if you make it yourself with the W, joining an antiproton and a positron.',
    cuadro: 'antineutron_q', aviso: 'Antimatter with no charge. Its quarks carry flipped charges.' },
  nucleo: {
    n: 'Lead nucleus', real: 'Lead 208', fam: 'Atomic nucleus', carga: '+82', masa: 1, masaTxt: '206 times a proton', comp: '82 protons and 126 neutrons', quarks: [],
    vidaReal: 'Stable', siente: 'All three',
    ataca: 'It charges squashed like a disc. From half health it also grazes past you and lets out a pulse of light.',
    truco: 'While closed almost everything bounces off it. Make it crash into the wall or a lead block and shoot the weak spot.',
    datoJuega: false, dato: 'The LHC also accelerates lead nuclei. When two brush past without colliding, the light from one knocks protons off the other. With three fewer, lead is gold.',
    fid: 'Simplified', fidTxt: 'It\'s squashed because it almost reaches the speed of light, it sheds neutrons when hit and it changes element. All of that is real. The weak spot that opens up is licence.',
    cuadro: 'nucleo_m0', aviso: '' },
  plasma: {
    n: 'Plasma drop', real: 'Quark gluon plasma', fam: 'State of matter', carga: 'Mixed', masa: 1, masaTxt: 'Two melted lead nuclei', comp: 'Free quarks and gluons', quarks: ['R', 'G', 'B', 'r', 'g', 'b'],
    vidaReal: 'An instant. It cools and turns back into hadrons', siente: 'All three',
    ataca: 'It burns whatever is inside it, melts the hadrons that touch it and spits out new ones as it cools.',
    truco: 'Shoot from outside. In there there are no strings, so the Gluon barely does anything. Break it before it cools.',
    datoJuega: false, dato: 'It\'s the hottest thing ever made, about five and a half trillion degrees. The whole universe was like this in its first millionths of a second.',
    fid: 'Simplified', fidTxt: 'It exists and it\'s made by smashing lead nuclei. The real one lasts less than the time light takes to cross an atom.',
    cuadro: null, aviso: '' },
};
// El tamaño de verdad, con el protón como vara. En la sala cada cosa tiene el tamaño que hace falta para verla.
const TAM_REAL = { tau: 'No measurable size. It\'s a point', lambda: 'Like a proton', chispa: 'No measurable size. It\'s a point', antichispa: 'No measurable size. It\'s a point', neutrino: 'No measurable size. It\'s a point', muon: 'No measurable size. It\'s a point', proton: 'The yardstick. 0.84 femtometres', antiproton: 'Like the proton', neutron: 'Like the proton', antineutron: 'Like the proton', pion: 'A bit smaller than a proton', kaon: 'A bit smaller than a proton', nucleo: 'About six and a half times a proton. 5.5 femtometres', plasma: 'Like a lead nucleus, for an instant' };
// Hechos que se observan jugando. Al final de cada noche salen tres de los que han pasado, primero los que aún no tenías.
// Se guardan en un tablero que crece entre partidas. Cada uno se cumple por algo que ha pasado en la sala, no por leerlo.
const HECHOS = [
  ['aniq', (G) => G.aniq > 0, 'Matter and antimatter touch and become light'],
  ['decae', (G) => G.decaen > 0, 'Unstable things decay at random'],
  ['cuerda', (G) => G.vuelven > 0, 'If the string snaps, a pion comes out'],
  ['quarks', (G) => G.quarks > 0, 'A proton carries three tied quarks'],
  ['captura', (G) => (G.capturas || 0) > 0, 'Proton and electron make a neutron'],
  ['nuW', (G) => (G.medidos.neutrino || 0) > 0, 'The neutrino only shows up with the weak force'],
  ['falta', (G) => G.pares > 0, 'The invisible shows up as missing energy'],
  ['oscila', (G) => (G.oscila || 0) > 0, 'The neutrino changes flavour along the way'],
  ['tau', (G) => (G.medidos.tau || 0) + (G.medidos.antitau || 0) > 0, 'The tauon is the heaviest lepton'],
  ['lambda', (G) => (G.vistos.lambda || 0) > 0, 'Strangeness is born in pairs, lambda and kaon'],
  ['escapa', (G) => G.escapan > 0, 'Almost nothing stops a neutrino'],
  ['neutra', (G) => G.neutras > 0, 'The Z pushes without changing anyone'],
  ['larga', (G) => (G.kLarga || 0) > 0, 'The neutral kaon is two particles at once'],
  ['kaonW', (G) => G.combos[2] > 0, 'The kaon decays into pions that hit'],
  ['plomo', (G) => !!G.tAtraviesa, 'The muon goes through lead'],
  ['baja', (G) => G.sigmaMax - G.sigma > 0.5 || (G.sigmaBajo || 0) > 0, 'With no signal, the background grows and the sigma drops'],
  ['indicio', (G) => !!G.hito3, 'Three sigma is evidence. Five, a discovery'],
  ['nucleo', (G) => G.jefeGanado > 0 && G.jefeTipo === 'plomo', 'A lead nucleus carries 208 nucleons'],
  ['higgs', (G) => G.jefeGanado > 0 && G.jefeTipo === 'higgs', 'The Higgs shows up as two photons or four leptons'],
  ['cosmica', (G) => G.jefeGanado > 0 && G.jefeTipo === 'cosmica', 'Muons from the sky arrive thanks to their slow clock'],
  ['gana', (G) => G.gana, 'Five sigma is once in 3.5 million'],
];
const PLURAL_REAL = { tau: 'taus', lambda: 'lambdas', chispa: 'electrons', proton: 'protons', neutron: 'neutrons', pion: 'pions', kaon: 'kaons', muon: 'muons', neutrino: 'neutrinos' };
const NOMBRE_REAL = { tau: 'tauon', lambda: 'lambda', chispa: 'electron', proton: 'proton', neutron: 'neutron', pion: 'pion', kaon: 'kaon', muon: 'muon', neutrino: 'neutrino' };

// ---------- la película del principio ----------
// El vídeo sale de Blender. El texto lo pone el juego encima, con el retrato de quien habla. {n} es el nombre que elige el jugador.
// Cada línea dice en qué segundo del vídeo empieza y cuánto dura. Ajustadas al montaje del vídeo.
const PERSONAJES = {
  varela: { n: 'Dr. Varela', cargo: 'Director', ix: 0, col: '#9fd0a0' },
  souto: { n: 'Souto', cargo: 'Security', ix: 2, col: '#e0b232' },
  estudiante: { n: '', cargo: 'Intern', ix: 4, col: '#9fe8ff' },
  narrador: { n: '', cargo: '', ix: -1, col: '#e0fbff' },
};
// Lo que suena en la película, en el segundo en que pasa. Los sonidos son los del juego.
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
// Fichas que enseña el turno de prácticas al acabar cada oleada. Primero se juega y después se pone nombre.
const FICHA_TUTO = {
  chispa: { real: 'Electron', apodo: 'The spark', l: ['The lightest charged particle there is. It weighs almost two thousand times less than a proton. There\'s nothing inside it.', 'Fast and jumpy. It backs off and fires a ray at you from afar. The photon emitter knocks it down in no time.'], lore: 'It\'s what runs through the wires in your house.' },
  proton: { real: 'Proton', apodo: 'The golem', l: ['Three quarks tied by the strong force, with positive charge. It weighs as much as almost two thousand electrons.', 'The emitter struggles with it. The gluon whip splits it and leaves its quarks tied for a moment. Run over them.'], lore: 'The machine\'s beams are made of protons. That\'s why so many come out.' },
  neutrino: { real: 'Neutrino', apodo: 'The ghost', l: ['No charge and almost no mass. It goes through the whole Earth without touching anything.', 'Neither light nor the strong force does anything to it. The W turns it into its electron and then you can hit it.'], lore: 'Every second about a hundred trillion of them from the Sun go through you. You don\'t feel a single one.' },
  pion: { real: 'Pion', apodo: 'The bat', l: ['A quark and an antiquark tied together. It\'s what comes out most from a proton collision. It weighs seven times less than a proton.', 'It flies in circles and dives. It has charge, so the emitter hurts it. The whip, double.'], lore: 'In reality it lives 26 billionths of a second and turns into a muon and a neutrino.' },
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
  bloque: { t: 'Lead block', l: 'Cover. It stops beams and collision rays. It takes three hits.' },
  blanco: { t: 'Tungsten target', l: 'Shoot it with the Photon. Once charged, it fires a shower along your shot.' },
  reloj: { t: 'The violet ring', l: 'Unstable. At a random moment it decays into something else.' },
  grupo: { t: 'Tied quarks', l: 'Walk over them to measure them. Wait too long and the string snaps into a pion.' },
  haz: { t: 'A machine beam', l: 'The pulsing line shows where it will fire. Get off it.' },
  choque: { t: 'A collision', l: 'Everything is born where two beams cross. Keep away from the crossing.' },
  listo: { t: 'Full energy', l: 'Fire the Discharge. It sweeps the hall where you aim.' },
};

// ---------- causa de muerte, para la pantalla final ----------
const CAUSAS = {
  haz: ['A machine beam got you', 'The pulsing line warns you a second before. Get off it or hide behind a lead block.'],
  rayo: ['A ray from a collision got you', 'Rays shoot out where two beams cross. Keep away from the crossing point.'],
  choque: ['You were where two beams cross', 'New particles are born where two beams cross. Do not stand there.'],
  chispa: ['A spark struck you', 'Its crest lights up before it fires. Move sideways.'],
  proton: ['A proton golem flattened you', 'It slams the floor when it\'s on top of you. Break it with the Gluon before it arrives.'],
  neutron: ['A neutron golem flattened you', 'No charge, so the Photon barely hurts it. Use the Gluon, or the W to turn it into a proton.'],
  pion: ['A pion landed on you', 'Its shadow on the floor shows where it will land.'],
  kaon: ['A kaon landed on you', 'It dives like the pion, so watch its shadow. The W breaks it into pions that hit others.'],
  muon: ['A muon rammed you', 'A line shows where it will charge. Step off sideways, not back. Lead won\'t stop it.'],
  nucleo: ['The lead nucleus ran you over', 'Its lane lights up a second before it charges. Dodge sideways and shoot once it crashes.'],
  pulso: ['The nucleus\'s pulse of light burned you', 'Before it grazes past, it draws a circle. Get out of the circle.'],
  plasma: ['The plasma burned you', 'The orange line on the floor marks how far it burns. Shoot from outside.'],
  'aniquilación': ['Antimatter touched you', 'You are made of matter. Matter and antimatter destroy each other when they meet. Keep away from it.'],
  lluvia: ['The cosmic shower landed on you', 'A shower\'s shadow closes a second before it lands. Get out of the circle.'],
  cascada: ['A shower hit you', 'When a beam hits a tungsten target, a shower shoots out the way the beam was going.'],
};
// ===== Taquilla del personaje =====
// Atuendos. Mismo cuerpo y las mismas animaciones con otra ropa, pintados en Blender con la cadena de los sprites. Cada uno se gana con algo que se hace en la sala.
// abre recibe los récords guardados. prog dice cuánto llevas, para la barra.
const ATUENDOS = [
  { id: 'bata', n: 'Intern\'s lab coat', d: 'The white coat every intern gets on the first day at the lab.', pide: 'Standard issue', abre: () => true },
  { id: 'noche', n: 'Night shift', d: 'Navy blue so nobody in the control room gets dazzled. The white armband is so they can see you in the tunnel.', pide: 'Finish a night', abre: (r) => (r.partidas || 0) >= 1, prog: (r) => [r.partidas || 0, 1] },
  { id: 'limpia', n: 'Clean room', d: 'Coverall, hood and mask. That\'s how detectors are built, without a speck of dust on the silicon sensors.', pide: 'Reach 3 sigma in one night', abre: (r) => (r.mejorSigma || 0) >= 3, prog: (r) => [Math.min(3, r.mejorSigma || 0), 3] },
  { id: 'plomo', n: 'Radiation protection', d: 'High visibility vest and helmet. A dosimeter in the pocket measures radiation. Nobody enters the detector cavern without one.', pide: 'Take down the lead nucleus', abre: (r) => (r.jefe_plomo || 0) >= 1 },
  { id: 'frio', n: 'Cryogenics', d: 'Padded jacket and thick gloves. The ring magnets run at 1.9 degrees above absolute zero, cooled by liquid helium.', pide: 'Measure the Higgs boson', abre: (r) => (r.jefe_higgs || 0) >= 1 },
  { id: 'cosmica', n: 'Cosmic rays', d: 'Black with two rings of light, like the plastic strips that flash when a muon from the sky passes.', pide: 'Measure the cosmic ray shower', abre: (r) => (r.jefe_cosmica || 0) >= 1 },
  { id: 'cinco', n: 'Five sigma', d: 'The coat from the night of a discovery. At five sigma, chance alone would do it once in 3.5 million.', pide: 'Reach five sigma', abre: (r) => (r.victorias || 0) >= 1, prog: (r) => [Math.min(5, r.mejorSigma || 0), 5] },
];
// Instrumentos de la taquilla. Uno por fuerza. El de serie y el que se encuentra en la sala. pz es el dibujo de la pieza.
const TAQUILLA = [
  { f: 0, n: 'PHOTON', ops: [{ inst: 'emisor', pz: 'iemi' }, { inst: 'laser', pz: 'ilas' }] },
  { f: 1, n: 'GLUON', ops: [{ inst: 'latigo', pz: 'ilat' }, { inst: 'chorro', pz: 'icho' }] },
  { f: 2, n: 'WEAK', ops: [{ inst: 'lanzaW', pz: 'ilan' }, { inst: 'canonZ', pz: 'izzz' }] },
];
let ATUENDO = null;      // el atuendo puesto. El motor busca primero el cuadro con su sufijo
const conTraje = (n) => (ATUENDO && n && M.frames[n + '.' + ATUENDO]) ? n + '.' + ATUENDO : n;
