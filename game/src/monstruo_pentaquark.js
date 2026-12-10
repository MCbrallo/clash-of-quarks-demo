// El pentaquark del nivel 9.
// Cinco quarks, u u d c y anti c. LHCb lo vio en 2015 en Λb → J/ψ K⁻ p. Aún se discute si es una bola compacta de cinco o una molécula,
// un barión con encanto Σc⁺ pegado a un mesón D̄⁰. Aquí son las dos cosas y se turnan cada 5 s (licencia, se dice en la ficha).
// Compacto aguanta (entra el 60 % del daño) y golpea el suelo con un aro. Molecular se abre en dos piezas unidas por un hilo verde,
// gira como una boleadora y barre un anillo. El hilo es el punto débil (entra el 150 %), y el sitio seguro es dentro, junto al nudo.
// Muere como en el descubrimiento. Se abre como una flor y suelta un protón y una J/ψ.
m9Tipo('pentaquark', { hp: 220, r: 1.15, vel: 1.9, rs: [24, 8], q: 3, alto: 60 }, [0.7, 2, 1]);
const PQ = { forma: 5, aviso: 0.7, rSlam: 3.2, slam: 18, rIn: 1.9, rOut: 4.2, barre: 14, sep: 2.0, sepB: 3.1, kCom: 0.6, kMol: 1.5, TEAL: [0.25, 0.85, 0.85], VERDE: [0.45, 1, 0.62], ORO: [1, 0.82, 0.35] };
const pqPiezas = (m) => { const g = m.giro || 0, s = m.sep || 0; return [[m.x + Math.cos(g) * s, m.y + Math.sin(g) * s * 0.85], [m.x - Math.cos(g) * s, m.y - Math.sin(g) * s * 0.85]]; };
M9.pentaquark = {
  get frame0() { return m12F('pentaquark_m0', 'proton_m0'); },
  paso(m, dt, d, ux, uy) { const t = G.t, T = TIPOS.pentaquark, J = G.J;
    if (m.forma === undefined) { m.forma = 'com'; m.tForma = t; m.giro = azar() * 6.283; m.sep = 0; m.hpAnt = m.hp; }
    m12Radio(m, 'pentaquark', 'A pentaquark. Five quarks, seen by LHCb in 2015. When it splits in two, hit the green bond.', 'varela');
    m12Escala(m, m.forma === 'com' ? PQ.kCom : PQ.kMol, m.forma === 'com' ? 'tightly bound. Little goes in' : 'loose bond. It goes in', m.forma === 'com' ? M9_GRIS : PQ.VERDE);
    const libre = m.est !== 'ataca', ed = t - m.tForma; m.avisa = libre && ed > PQ.forma - PQ.aviso;
    if (libre && ed > PQ.forma) { m.forma = m.forma === 'com' ? 'mol' : 'com'; m.tForma = t; m.cd = Math.max(m.cd, 0.8); SON.cambia && SON.cambia(m.x, m.y); tiembla(1.5);
      efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 8, r1: 70, dur: 0.4, col: m.forma === 'mol' ? PQ.VERDE : PQ.TEAL, gr: 2 }); texto(m.x, m.y + 3.2, m.forma === 'mol' ? 'molecule. Σc⁺ + D̄⁰' : 'compact. Five in one bag', m.forma === 'mol' ? PQ.VERDE : PQ.TEAL); }
    const sepObj = m.forma === 'com' ? 0 : (m.est === 'ataca' && m.q > 0.55 && m.q < 0.95 ? PQ.sepB : PQ.sep); m.sep += (sepObj - m.sep) * Math.min(1, dt * 7);
    if (m.forma === 'com') {
      if (m.est === 'ataca') { m.q += dt / 1.0;
        if (!m.hecho && m.q >= 0.62) { m.hecho = true; tiembla(4.5); SON.choque(m.x, m.y); m12Golpe(m.x, m.y, { col: PQ.ORO, r: 1.6, f: 2.4, grieta: true, z: 0.2 }); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.1, r0: 10, r1: PQ.rSlam * M.PXM * 1.1, dur: 0.4, col: PQ.ORO, gr: 3 });
          if (Math.hypot(J.x - m.x, J.y - m.y) < PQ.rSlam) danaJugador(PQ.slam, m.x, m.y, PQ.ORO, 'pentaquark'); }
        if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(2.4, 3.4); } return; }
      if (d > 2.2) { m.x += ux * T.vel * dt; m.y += uy * T.vel * dt; m.dist = (m.dist || 0) + T.vel * dt; } m.esp = ux < 0;
      if (m.cd <= 0 && d < 3.6 && !m.avisa) { m.est = 'ataca'; m.q = 0; m.hecho = false; SON.carga(1.0, m.x, m.y); }
      return; }
    // molecular: el nudo se queda a unos 3 m y la pareja gira a su alrededor
    m.giro += dt * (m.est === 'ataca' ? (m.q < 0.55 ? 2 + 7 * m.q : 9) : 2.2);
    if (m.est === 'ataca') { m.q += dt / 1.6;
      if (m.q >= 0.55 && m.q < 0.95 && !m.hecho) { for (const [px, py] of pqPiezas(m)) if (Math.hypot(J.x - px, J.y - py) < 1.15) { m.hecho = true; danaJugador(PQ.barre, px, py, PQ.VERDE, 'pentaquark'); m12Golpe(J.x, J.y, { col: PQ.VERDE, r: 0.8, f: 1.2 }); break; } }
      if (m.q >= 0.55 && !m.sonado) { m.sonado = true; SON.embiste && SON.embiste(m.x, m.y); }
      if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(2.6, 3.6); } return; }
    const s = d > 3.4 ? 1 : d < 2.4 ? -0.7 : 0, lat = m.id % 2 ? 0.5 : -0.5; m.x += (ux * s - uy * lat) * T.vel * dt; m.y += (uy * s + ux * lat) * T.vel * dt; m.esp = ux < 0;
    if (m.cd <= 0 && d < 5.5 && !m.avisa) { m.est = 'ataca'; m.q = 0; m.hecho = false; m.sonado = false; SON.carga(1.2, m.x, m.y); }
  },
  mata(m, fuerza) {
    const k = m.forma === 'mol' ? PQ.kMol : PQ.kCom, ant = m.hpAnt === undefined ? 0 : m.hpAnt, real = ant - (ant - m.hp) * k;
    if (real > 0) { m.hp = m.hpAnt = real; return true; }      // el golpe no llegaba a tanto con la forma que tenía
    m12Muere(m, fuerza, 'pentaquark'); texto(m.x, m.y + 3.4, 'P꜀⁺ → J/ψ p', PQ.ORO); G.destello = Math.max(G.destello, 0.35); SON.decae && SON.decae(m.x, m.y);
    m12Golpe(m.x, m.y, { col: PQ.TEAL, r: 1.8, f: 3, grieta: true }); efecto({ k: 'luz', x: m.x, y: m.y, z: 1, dur: 0.35, col: [0.8, 1, 0.95], r: 70, fz: 2.4, lf: 1 });
    const a = azar() * 6.283, de = { x: m.x, y: m.y };
    const p = engendra('proton', clamp(m.x + Math.cos(a) * 1.8, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 1.8, LIM.y0, LIM.y1), de); if (!p.fantasma) { p.hp = 40; p.cd = 2; }
    const j = engendra('jpsi', clamp(m.x - Math.cos(a) * 1.8, -LIM.x, LIM.x), clamp(m.y - Math.sin(a) * 1.8, LIM.y0, LIM.y1), de); if (!j.fantasma) { j.hp = 35; j.cd = 2.2; }
    m12Fin({ t: 'pentaquark', x: m.x, y: m.y, dur: 1.3, a, giro: m.giro || 0 }); return true;
  },
  noW: 'it falls apart by the strong force. Nothing for the W',
  botArma(m, d, alG) { return d < alG + 1 ? 1 : 0; },
  botMueve(m, J, huye) { const d = Math.hypot(J.x - m.x, J.y - m.y);
    if (m.forma === 'com') { if (m.est === 'ataca' && !m.hecho) huye(m.x, m.y, PQ.rSlam + 1, 6, true); else huye(m.x, m.y, 2.6, 2, false); }
    else if (m.est === 'ataca' && m.q < 0.95) { if (d > PQ.rIn - 0.2) huye(m.x, m.y, PQ.rOut + 1.2, 6, true); }
    return [0, 0]; },
  dibuja(m, S, pon) { const t = G.t, at = m.est === 'ataca', g = S(pies(m.x, m.y)), c = S(pies(m.x, m.y, 1.25));
    if (m.forma === 'com' || m.sep < 0.5) {
      let f = 'pentaquark_m' + (Math.floor((m.dist || 0) / 0.55) % 4), z = 0;
      if (at) { f = m.q < 0.35 ? 'pentaquark_a0' : m.q < 0.62 ? 'pentaquark_a1' : 'pentaquark_a2'; if (m.q >= 0.35 && m.q < 0.62) z = 0.55 * Math.sin((m.q - 0.35) / 0.27 * Math.PI * 0.5); }
      if (at && m.q < 0.62) fxZona(g[0], g[1], PQ.rSlam * M.PXM, m.q / 0.62, PQ.ORO, 1);
      PIN.mancha(g[0], g[1], 40, 16, PQ.TEAL, 0.35, 1.5); foco(c[0] + CX, c[1] + CY, 46, PQ.TEAL, 0.9, 0.4);
      m9Spr(pon, m, m12F(f, 'proton_m0'), { z, ex: 1.15, ey: 1.15, tinte: M.frames[f] || m.golpe > 0 ? null : [0.2, 0.8, 0.8, 0.5] });
      if (m.avisa) { const k = Math.floor(t * 16) % 2; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566 + 0.3, x = c[0] + Math.cos(a) * 26, y = c[1] - 8 + Math.sin(a) * 26; PIN.mancha(x, y, 9 + 5 * k, 9 + 5 * k, k ? BLANCO : PQ.VERDE, 0.9, 1.4); } }
      return; }
    // molecular: el hilo, el nudo y las dos piezas
    const [pa, pb] = pqPiezas(m), A = S(pies(pa[0], pa[1], 0.8)), B = S(pies(pb[0], pb[1], 0.8)), K = S(pies(m.x, m.y, 0.8)), late = 0.75 + 0.25 * Math.sin(t * 13);
    if (at && m.q < 0.55) { const k = m.q / 0.55, R1 = PQ.rIn * M.PXM, R2 = PQ.rOut * M.PXM; fxZona(g[0], g[1], R2, k, PQ.VERDE, 1, { liso: true }); PIN.sombra(g[0], g[1], R1, R1 * M.SE, 0.55); PIN.anillo(g[0], g[1], R1, 2.2, [0.7, 1, 0.9], 0.8); ktxMundo('SAFE', g[0], g[1] - 4, 0.5 + 0.4 * k); }
    if (at && m.q >= 0.55 && m.q < 1) { const kk = 1 - Math.abs(m.q - 0.75) / 0.25; for (const P of [pa, pb]) { const sg = P === pa ? 1 : -1, ta = m.giro + (sg > 0 ? 0 : Math.PI), tx = -Math.sin(ta), ty = Math.cos(ta) * 0.85, p = S(pies(P[0], P[1], 0.8)), q = S(pies(P[0] - tx, P[1] - ty, 0.8)), l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; fxCometa(p[0], p[1], (p[0] - q[0]) / l, (p[1] - q[1]) / l, 70, 9, PQ.VERDE, Math.max(0.3, kk), { chispas: 0.6 }); } PIN.anilloVivo(g[0], g[1], m.sep * M.PXM, 3, PQ.VERDE, 0.5 * kk); }
    PIN.sombra(g[0], g[1], 22, 9, 0.35);
    fxTubo(A[0], A[1], K[0], K[1], 5.5, PQ.VERDE, 0.85 * late, { luz: 0.8, fil: 2, sem: 1 }); fxTubo(K[0], K[1], B[0], B[1], 5.5, PQ.VERDE, 0.85 * late, { fil: 2, sem: 2 });
    m12Nucleo(K[0], K[1], 9 + 2 * Math.sin(t * 9), m.golpe > 0 ? BLANCO : PQ.VERDE, 1);
    for (const [P, f, ex] of [[pa, 'pentaquarkS_m', 1], [pb, 'pentaquarkD_m', 1]]) { const p = pies(P[0], P[1], 0.15 * Math.abs(Math.sin(t * 6 + ex))), fr = m12F(f + (Math.floor(t * 4) % 2), 'jpsi_m0');
      PIN.sombra(S(pies(P[0], P[1]))[0], S(pies(P[0], P[1]))[1], 16, 6, 0.35); m12Nucleo(S(pies(P[0], P[1], 0.8))[0], S(pies(P[0], P[1], 0.8))[1], 8, PQ.TEAL, 0.55); pon({ f: fr, mx: p[0], my: p[1], alto: 30, ex: 1.35, ey: 1.35, alfa: 1, tinte: m.golpe > 0 ? [1, 1, 0.9, 0.5] : null, amb: AMB_S, rs: [12, 5], z: 0.15, gx: P[0], gy: P[1], orden: pant(P[0], P[1])[1] }); }
    if (m.avisa) { const k = Math.floor(t * 16) % 2; PIN.mancha(A[0], A[1] - 10, 22, 22, k ? BLANCO : PQ.TEAL, 0.6, 1.4); PIN.mancha(B[0], B[1] - 10, 22, 22, k ? BLANCO : PQ.TEAL, 0.6, 1.4); fxTubo(A[0], A[1], B[0], B[1], 2, BLANCO, 0.5 * k); }
  },
  // la flor: cinco pétalos de concha que se abren con su luz de quark. Tres van al protón y dos a la J/ψ
  finD(f, S) { const u = (G.t - f.t0) / f.dur; if (u > 1) return; const c = S(pies(f.x, f.y, 1.1)), e = 1 - Math.pow(1 - Math.min(1, u * 1.6), 3), k = 1 - u, Q = [QR, QG, QB, QG, [1, 0.3, 0.95]];
    PIN.mancha(c[0], c[1], 60 * e + 10, 50 * e + 8, PQ.TEAL, 0.5 * k, 1.5); PIN.anilloVivo(c[0], c[1], 14 + 70 * e, 3 * k + 1, mezcla(PQ.TEAL, BLANCO, 0.4), k);
    for (let i = 0; i < 5; i++) { const a = f.giro + i * 1.2566 - Math.PI / 2, r0 = 6 + 10 * e, r1 = 18 + 44 * e, x0 = c[0] + Math.cos(a) * r0, y0 = c[1] + Math.sin(a) * r0 * 0.8, x1 = c[0] + Math.cos(a) * r1, y1 = c[1] + Math.sin(a) * r1 * 0.8;
      fxRelleno(x0, y0, x1, y1, 7 * k + 2, PQ.TEAL, 0.9 * k); PIN.mancha(x1, y1, 10 * k + 3, 10 * k + 3, Q[i], k, 1.4);
      const dst = i < 3 ? f.a : f.a + Math.PI, tq = Math.min(1, u * 1.3), qx = x1 + (Math.cos(dst) * 1.8 * M.PXM + c[0] - x1) * tq * tq, qy = y1 + (Math.sin(dst) * 1.8 * M.PXM * M.SE + c[1] - y1) * tq * tq; PIN.mancha(qx, qy, 7, 7, Q[i], 0.9 * k, 1.3); }
    if (u < 0.4) { const kk = 1 - u / 0.4; m12Nucleo(c[0], c[1], 14 * kk + 4, [0.6, 1, 0.75], kk); ktxMundo('J/ψ', c[0] - Math.cos(f.a) * 30 * e, c[1] - 30 - Math.sin(f.a) * 20 * e, kk); }
  },
};
m9Ficha('pentaquark', { n: 'Pentaquark', real: 'Pentaquark P꜀⁺', fam: 'Exotic hadron, five quarks', carga: '+1', masa: 4.7, masaTxt: 'About 4400 MeV, almost five protons', comp: 'Two up, one down, a charm and an anticharm', quarks: ['R', 'G', 'B', 'G', 'g'], spr: 'pentaquark',
    vidaReal: 'Under a zeptosecond', siente: 'Strong, electromagnetic and weak', ataca: 'Compact, it slams the floor. Molecular, it spins its two halves like a bola.', truco: 'Gluon. Hit it when it splits in two. Inside the green ring is safe.',
    datoJuega: false, dato: 'Five quarks, u u d c c̄. LHCb found it in 2015 decaying to a J/ψ and a proton.', fid: 'Simplificada', fidTxt: 'Nobody knows yet if it is one bag of five quarks or a baryon stuck to a meson. Here it is both, taking turns. That is licence.', cuadro: 'pentaquark_m0', aviso: 'Pentaquark. Five quarks. Hit it when it splits.',
    practica: { que: ['Five quarks, two up, a down, a charm and an anticharm. LHCb saw it in 2015.', 'Is it one bag of five, or a baryon stuck to a meson? Still argued.'], ataca: ['Compact, a yellow ring fills around it. Get out before it slams.', 'Split in two, it spins. Stand inside the safe ring by the green knot.'], mata: ['The Gluon does double. Compact, little goes in.', 'Split, the bond is weak. Hit the green knot hard.'], fuerza: 1, n: 2, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A teal pentagon golem with five quark lights on its tips. It rolls on them.', 'Every five seconds the lights blink and it changes shape.'],
      ['Compact', 0, 'Tight as a fist. Only 60 % of your damage goes in. Close up, a yellow ring fills for 0.6 s and it slams. 18.'],
      ['*Molecular', 0, 'It opens into a charmed baryon and an anti D meson, tied by a green thread. Your damage does 150 %.', 'It spins them like a bola. The ring between 1.9 and 4.2 m takes 14. Inside, by the knot, you are safe.']],
    rompe: [['What hurts it', 0, 'Gluon does double. The Photon does a little, its charge is plus one.'], ['What it leaves', 0, 'It opens like a flower. Three lights go into a proton golem, two into a J/ψ.'], ['The W', 0, 'Nothing. It falls apart through the strong force, far faster than the W acts.']],
    real: [['What it is', 2, 'Quarks normally come in threes (baryons) or in pairs (mesons). A pentaquark has four quarks and an antiquark.', 'LHCb saw two in 2015 in the decay Λb → J/ψ K⁻ p. In 2019 more data showed three narrow states.'],
      ['Bag or molecule', 3, 'The 2019 states sit just below the mass of a Σc baryon plus a D̄ meson. Many think they are those two, loosely bound. The question is still open.'], ['History', 3, 'Gell-Mann allowed such states in 1964. Many false sightings followed. The LHCb signal was the first to hold up.']],
    rigor: [['What is real', 0, 'Its five quarks, its charge, the two pictures and its decay into J/ψ and a proton.'], ['What the game simplifies', 0, 'It does not switch between two shapes. It lives far less than a zeptosecond and does not walk.']] },
  { espin: 'Not yet measured', decae: 'J/ψ and a proton', tam: 'Like a proton, maybe larger', vida: '< 1 zs', observa: null });
