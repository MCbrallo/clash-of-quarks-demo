// La práctica del bestiario. Cada ficha tiene un botón PRACTICE. Abre una sala tranquila con ese monstruo solo.
// Varela dice qué es de verdad y con qué fuerza se tumba mejor, con la sala parada. Souto cuenta cómo ataca mientras ataca de verdad, y luego quien juega lo mide unas veces y sale con un resultado.
// Usa el motor del tutorial (pasos, cajas fijas y tira del objetivo de tuto.js). La lógica de principal.js llama a practicaPasos con sus ayudas.
// En la práctica no se gana ni se pierde nada del guardado.
//
// FORMATO DE LOS TEXTOS. Cada ficha puede traer los suyos en FICHAS.id.practica. Si no los trae, se usan los de PRACTICA_TXT de aquí abajo.
//   que     lista de 1 o 2 cadenas. Qué es en física de verdad.
//   ataca   lista de 1 o 2 cadenas. Cómo ataca y cómo se esquiva. Lo dice Souto mientras el monstruo ataca de verdad.
//   mata    lista de 1 a 3 cadenas. Con qué fuerza o arma se tumba mejor y por qué.
//   meta    opcional. La orden de la pelea. Si no está, Your turn. Measure three.
//   fuerza  0 Fotón, 1 Gluon, 2 W. La que se pide antes de la pelea. Por defecto 0.
//   n       cuántos hay que medir para acabar. Por defecto 3. Con jefe es 1.
//   quien   'varela' o 'souto'. Quien dice que y mata. Por defecto Varela.
//   sale    opcional, (x, y, desde) => monstruo. Si falta se usa engendra(id) si TIPOS[id] existe, engendraVar(id) si VARIANTES[id] existe,
//           y la versión anti si el id empieza por anti.
//   cuenta  opcional. Una cadena con el contador de G que cuenta ('medidos' por defecto), o una función (G, id) => número.
//           Con 'medidos' se suman id y su anti. En los hadrones solo cuenta al pasar por encima de sus quarks.
//   jefe    true si es un jefe. Sale uno solo y se acaba cuando ya no está (G.jefe y G.higgs vacíos). Las explicaciones paran la sala.
//   hecho   opcional, (G) => booleano. Para jefes con su propio estado. Dice si ya se ha acabado.
// Cada cadena en inglés, sin dos puntos ni punto y coma, 82 caracteres como mucho para que quepa en dos líneas de la caja más estrecha.
'use strict';
const PRACTICA_TXT = {
  chispa: { fuerza: 0,
    que: ['The spark is an electron. Negative charge and nothing inside. It is elementary.', 'It weighs almost two thousand times less than a proton. Light and twitchy.'],
    ataca: ['It keeps its distance. When its crest lights up, a red ring marks the shot.', 'The bolt lands in the ring a moment later. One step sideways is enough.'],
    mata: ['The photon carries the electric force, and the spark is all charge. Double damage.', 'The Gluon does nothing. It only grabs quarks, and an electron has none.'],
    meta: 'Your turn. Measure three sparks with the photon.' },
  muon: { fuerza: 0,
    que: ['The muon is a heavy electron, about 207 times heavier. Same charge, no quarks.', 'It decays in two millionths of a second. When it runs, its clock runs slow.'],
    ataca: ['Two yellow rails grow toward you. Then it charges straight down that lane.', 'Step out of the lane sideways. Once it aims it cannot turn. Lead will not stop it.'],
    mata: ['It has charge and no quarks, so the photon hurts it. The Gluon does nothing.', 'The W makes it decay on the spot, into an electron and two neutrinos.'],
    meta: 'Your turn. Measure three muons.' },
  neutrino: { fuerza: 2,
    que: ['The ghost is a neutrino. No charge, almost no mass. It crosses Earth untouched.', 'Hundreds of trillions from the Sun pass through you every second.'],
    ataca: ['It does not hurt. Up close it turns solid and dashes right through you.', 'Leave it alone and it drifts out through the wall without being measured.'],
    mata: ['Light and gluons pass through it. Only the weak force touches it. Use the W.', 'The W turns it into its electron. Finish that one with the photon.'],
    meta: 'Your turn. Catch three ghosts with the W.' },
  pion: { fuerza: 1,
    que: ['The bat is a pion, a quark and an antiquark bound by the strong force.', 'The commonest thing out of a proton collision. About a seventh of a proton\'s mass.'],
    ataca: ['It circles you, then dives. A pink line and a ring show where it lands.', 'The dive overshoots you. Dodge sideways, not back along the line.'],
    mata: ['The Gluon tears its quark pair apart, double damage. Light hurts it too.', 'It leaves two tied quarks. Run over them to measure it.'],
    meta: 'Your turn. Measure three pions. Their quarks count, not the hit.' },
  kaon: { fuerza: 1,
    que: ['The purple bat is a neutral kaon, a quark bound to a strange antiquark.', 'It is two particles at once. Half decay fast into pions, half live long.'],
    ataca: ['It dives like the pion. A dashed purple line and a diamond mark the landing.', 'The long lived one flies straight and bounces off walls. Get off its line.'],
    mata: ['Light barely sees it, there is no net charge. The Gluon does double damage.', 'The W removes its strangeness. It bursts into two pions that hit what is near.'],
    meta: 'Your turn. Measure three kaons. Run over their quarks.' },
  proton: { fuerza: 1,
    que: ['The golem is a proton. Two up quarks and one down, bound by the strong force.', 'Positive charge. The beams of this machine are protons, so many come out.'],
    ataca: ['It walks up and slams the floor. A yellow ring fills up around it first.', 'Get out of the ring before it fills. A Gluon hit while it charges stops the slam.'],
    mata: ['Light barely dents it. The Gluon is the strong force itself. Double damage.', 'Broken, its three quarks stay tied by gluon strings. Run over them to measure it.', 'Too slow and the string snaps. A new pion pops out of its energy.'],
    meta: 'Your turn. Break three golems and measure their quarks.' },
  neutron: { fuerza: 1,
    que: ['The grey golem is a neutron. One up quark and two down. No net charge.', 'Free, it decays in about 15 minutes into a proton, an electron and an antineutrino.'],
    ataca: ['It jumps. A grey ring on the floor marks where it will land.', 'Leave the ring fast. Stand right next to it and it will not jump at all.'],
    mata: ['No charge, so light barely touches it. The Gluon does double damage.', 'The W turns it into a proton and an electron. That is beta decay, radioactivity.', 'Broken, it leaves three tied quarks. Run over them before the string snaps.'],
    meta: 'Your turn. Break three neutrons and measure their quarks.' },
  tau: { fuerza: 0,
    que: ['The orange ram is a tau, a lepton about 3,500 times heavier than an electron.', 'It lives under a trillionth of a second. Then it decays, often into a pion.'],
    ataca: ['It charges like the muon. Yellow rails, then a straight run down the lane.', 'Step out sideways. Or wait. It often decays before it reaches you.'],
    mata: ['Charge and no quarks, so the photon hurts it. The Gluon does nothing.', 'Be quick. If it decays you get a pion or a muon to deal with instead.'],
    meta: 'Your turn. Measure three taus before they decay.' },
  lambda: { fuerza: 1,
    que: ['The violet golem is a lambda. Like a neutron, but one quark is strange.', 'It is born with a kaon. A collision makes strangeness only in pairs.'],
    ataca: ['It jumps like the neutron. A grey ring marks where it lands.', 'Here it decays within seconds, into a proton and a pion. Mind what it leaves.'],
    mata: ['No net charge, so light barely touches it. The Gluon does double damage.', 'Break it and run over its three quarks, one of them strange.'],
    meta: 'Your turn. Measure three lambdas before they decay.' },
  antichispa: { fuerza: 0,
    que: ['The red spark is a positron, the antielectron. Same mass, opposite charge.', 'Matter and antimatter are always born in pairs. It comes with its electron.'],
    ataca: ['It fires like a spark. If it touches you it annihilates, because you are matter.', 'Near a spark, the two go for each other.'],
    mata: ['Push it into a spark with the photon. Both vanish into two gamma rays.', 'The two rays fly opposite ways and hit every charged thing in their path.'],
    meta: 'Your turn. Get rid of three positrons. Annihilations count.',
    sale: (x, y, desde) => { const a = azar() * 6.283; engendra('chispa', clamp(x - Math.cos(a) * 2.5, -22, 22), clamp(y - Math.sin(a) * 2.5, -9.5, 9.5), desde); return engendra('chispa', clamp(x + Math.cos(a) * 2.5, -22, 22), clamp(y + Math.sin(a) * 2.5, -9.5, 9.5), desde, true); },
    cuenta: (G) => (G.medidos.antichispa || 0) + (G.aniq || 0) },
  antiproton: { fuerza: 1,
    que: ['The red golem is an antiproton. Three antiquarks and negative charge.', 'CERN makes them, and has kept some in a magnetic trap for over a year.'],
    ataca: ['It walks and slams like the proton. If it touches you, it annihilates with you.', 'Near a proton, the two go for each other.'],
    mata: ['Let it meet its proton away from you. The flash throws out pions and gamma rays.', 'The Gluon does double damage. Quarks are quarks, even anti ones.'],
    meta: 'Your turn. Get rid of three antiprotons. Annihilations count.',
    sale: (x, y, desde) => { const a = azar() * 6.283; engendra('proton', clamp(x - Math.cos(a) * 3, -22, 22), clamp(y - Math.sin(a) * 3, -9.5, 9.5), desde); return engendra('proton', clamp(x + Math.cos(a) * 3, -22, 22), clamp(y + Math.sin(a) * 3, -9.5, 9.5), desde, true); },
    cuenta: (G) => (G.medidos.antiproton || 0) + (G.aniq || 0) },
  antineutron: { fuerza: 1,
    que: ['The dark golem is an antineutron. Three antiquarks, no net charge.', 'It was found at Berkeley in 1956, a year after the antiproton.'],
    ataca: ['It jumps like the neutron, with a grey ring where it lands.', 'If it touches you it annihilates. Near a neutron, the two go for each other.'],
    mata: ['The Gluon does double damage. Light barely sees it.', 'Break it and run over its three antiquarks to measure it.'],
    meta: 'Your turn. Measure three antineutrons.' },
  nucleo: { fuerza: 2, jefe: true,
    que: ['A whole lead nucleus. 82 protons and 126 neutrons, flattened by its speed.', 'It waits at the end of level two. This one is lighter, for practice.'],
    ataca: ['Yellow lines draw its lane, then it charges. Leave the lane sideways.', 'Closed, almost everything bounces off. It opens after it crashes into a wall.'],
    mata: ['Make it crash, then hit it while it is open. The W gets in best.', 'The Gluon knocks neutrons out of it. That is spallation, and it really happens.'],
    meta: 'Your turn. Break the nucleus.',
    sale: () => { if (typeof entraJefe !== 'function') return null; G.jefeTipo = 'plomo'; entraJefe(); const B = G.jefe; if (!B || !B.m) return null; B.m.hp = Math.round(B.hpMax * 0.6); return B.m; } },
};
const PRAC_NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
function practicaDe(id) { const F = FICHAS[id]; return (F && F.practica) || PRACTICA_TXT[id] || null; }
// Si se puede practicar contra ese monstruo. Hace falta texto y una forma de sacarlo a la sala.
function practicaHay(id) { const P = practicaDe(id); if (!P || !P.que || !P.mata) return false; const b = id.replace(/^anti/, ''); return !!(P.sale || TIPOS[id] || (typeof VARIANTES !== 'undefined' && (VARIANTES[id] || VARIANTES[b])) || TIPOS[b]); }
// Saca uno a la sala. desde es el punto del destello del que nace, como en un choque.
function practicaSale(id, x, y, desde) {
  const P = practicaDe(id); if (P && P.sale) return P.sale(x, y, desde);
  const anti = id.startsWith('anti') && !TIPOS[id], b = anti ? id.slice(4) : id;
  if (TIPOS[b]) return engendra(b, x, y, desde, anti);
  if (typeof VARIANTES !== 'undefined' && VARIANTES[b]) return engendraVar(b, x, y, desde, anti);
  return null;
}
function practicaCuenta(id) { const P = practicaDe(id) || {}; if (typeof P.cuenta === 'function') return P.cuenta(G, id); const c = G[P.cuenta || 'medidos'] || {}; return (c[id] || 0) + (id.startsWith('anti') ? 0 : c['anti' + id] || 0); }
// Lo que se ha presentado ya puede atacar y deshacerse como uno de la sala.
function practicaSuelta(m) { if (!m || m.muerto || m.t === 'nucleo') return; const T = TIPOS[m.t]; m.cd = ent(T.cd[0], T.cd[1]); m.reloj = m.var && typeof VARIANTES !== 'undefined' && VARIANTES[m.var] ? VARIANTES[m.var].vida * expo() : vidaDe(m.t); }

// Los pasos de la práctica, en el mismo formato que los del tutorial. H trae las ayudas de principal.js.
//   H.tu() el estado del tutorial, H.lejos(), H.pideDe(tec, tac), H.dispara(), H.hud(id, i), H.fuerza(), H.lec(), H.vivos(lista), H.limpia(), H.destello(x, y)
function practicaPasos(id, H) {
  const P = practicaDe(id), F = FICHAS[id] || { n: id }, q = P.quien || 'varela', jefe = !!P.jefe, n = jefe ? 1 : Math.max(1, P.n || 3), fz = clamp(P.fuerza || 0, 0, 2);
  const mon = () => { const TU = H.tu(); return TU && TU.m && !TU.m.muerto ? { mon: TU.m } : null; };
  const habla = 'lee', pasos = [], que = [].concat(P.que || []), ataca = [].concat(P.ataca || []), mata = [].concat(P.mata || []);
  const sacaUno = () => { const TU = H.tu(), J = G.J, l = H.lejos(), x = clamp(J.x + l * 7, -18, 18), y = clamp(J.y - 3, -8, 8);      /* un poco por debajo de quien juega, para que la caja de arriba no lo tape */ H.destello(x, y); const m = practicaSale(id, x, y, null); if (m && !jefe) { m.cd = 999; m.reloj = 0; } TU.m = m; return m; };
  que.forEach((t, i) => pasos.push({ tipo: habla, q, calla: true, quieto: true, txt: t, foco: mon, entra: i ? null : () => { H.lec(); H.limpia(); G.estres = true; sacaUno(); } }));
  ataca.forEach((t, i) => pasos.push({ tipo: 'sigue', q: 'souto', calla: true, suelto: true, txt: t, foco: mon, entra: i ? null : () => { const TU = H.tu(); if (TU.m && !TU.m.muerto && !jefe) { TU.m.cd = 0.4; TU.m.atur = 0; } } }));
  mata.forEach((t, i) => pasos.push({ tipo: habla, q, calla: true, quieto: true, txt: t, foco: i === 0 && fz !== 0 ? H.hud('fuerza', fz) : mon }));
  if (fz !== 0) { const nom = ['the photon', 'the Gluon', 'the W'][fz], tec = ['Tecla 1', 'Tecla 2', 'Tecla 3'][fz], tac = ['Botón Fotón', 'Botón Gluon', 'Botón W'][fz];
    pasos.push({ tipo: 'puerta', calla: true, quieto: true, txt: 'Switch to ' + nom + '.', obj: 'Switch to ' + nom + '.', pide: () => H.pideDe(tec, tac), foco: H.hud('fuerza', fz), cumple: () => H.fuerza() === fz }); }
  // La pelea. Lo presentado se suelta y luego salen más, de uno en uno o de dos en dos, hasta medir los que se piden.
  pasos.push({ tipo: 'meta', lucha: true, txt: () => { const TU = H.tu(), s = TU && TU.s; return s && s.rotas > 0 && !jefe && s.avisaRota ? 'The string snapped and a pion came out. Get to the quarks faster.' : P.meta || 'Your turn. Measure ' + PRAC_NUM[n] + '.'; },
    obj: jefe ? 'Break it.' : 'Measure ' + PRAC_NUM[n] + '.', pide: () => (H.fuerza() === 1 ? H.pideDe('Acércate y mantén el clic', 'Acércate a él') : H.dispara()),
    foco: () => { const g = G.grupos.find(g => !g.fuera && g.cog < 0); return g ? { grupo: g } : jefe ? null : mon(); },      /* al jefe no hace falta señalarlo, y su aro ocupa media sala */
    entra: (s) => { const TU = H.tu(); s.base = practicaCuenta(id); s.rot0 = G.vuelven || 0; s.rotas = 0; s.m = []; s.tg = H.t(); if (TU.m && !TU.m.muerto) { practicaSuelta(TU.m); s.m.push(TU.m); } s.salio = s.m.length > 0; s.t0p = H.t();
      const nom = (typeof tr === 'function' ? tr(F.n) : F.n); H.cuenta(() => (jefe ? nom : nom + '  ' + Math.min(n, practicaCuenta(id) - s.base) + ' of ' + n)); },
    cumple: (s) => { const TU = H.tu(), hechos = practicaCuenta(id) - s.base; if ((G.vuelven || 0) > s.rot0) { s.rotas += (G.vuelven || 0) - s.rot0; s.rot0 = G.vuelven; s.avisaRota = true; }
      if (jefe) { if (!s.salio) { s.salio = true; TU.m = sacaUno(); } const hecho = P.hecho ? P.hecho(G) : !G.jefe && !G.higgs; if (hecho && H.t() - s.t0p > 2) { TU.res = { hechos: G.jefeGanado ? 1 : 0, de: 1, t: H.t() - s.t0p }; return true; } return false; }
      if (hechos >= n) { TU.res = { hechos: n, de: n, t: H.t() - s.t0p, rotas: s.rotas }; return true; }
      if (H.vivos(s.m) === 0 && !G.grupos.some(g => !g.fuera) && H.t() - s.tg > 1.2) { const k = Math.min(2, n - hechos), l = H.lejos(), x = clamp(G.J.x + l * ent(6, 9), -18, 18), y = ent(-6, 6); H.destello(x, y);
        for (let i = 0; i < k; i++) { const m = practicaSale(id, clamp(x + (i ? 1.6 : 0), -22, 22), clamp(y + (i ? 1.2 : 0), -9.5, 9.5), { x, y }); if (m) s.m.push(m); } s.tg = H.t(); }
      return false; },
    deja: () => H.cuenta(null) });
  return pasos;
}
// La frase del resultado. Corta, para el diálogo del final.
function practicaResultado(id, res, dano) {
  const F = FICHAS[id] || { n: id }, nom = typeof tr === 'function' ? tr(F.n) : F.n, s = Math.round(res && res.t || 0), d = Math.round(dano || 0);
  if (res && res.de === 1 && practicaDe(id) && practicaDe(id).jefe) return (res.hechos ? nom + ' broken in ' + s + ' s.' : nom + ' got away after ' + s + ' s.') + ' Damage taken ' + d + '.';
  return nom + '. ' + (res ? res.hechos : 0) + ' of ' + (res ? res.de : 0) + ' measured in ' + s + ' s. Damage taken ' + d + '.' + (res && res.rotas ? ' Strings snapped ' + res.rotas + '.' : '');
}
