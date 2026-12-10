// El tetraquark del nivel 9.
// El T꜀꜀⁺ de LHCb (2021). Dos quarks encanto y dos antiquarks ligeros, c c ū d̄. Pesa apenas 0,36 MeV menos que un D⁰ y un D*⁺ juntos,
// así que vive mucho para ser exótico y casi seguro es esa pareja de mesones pegados. Aquí son dos bailarines de espaldas, cogidos de las manos.
// Baila en espiral hacia ti. Al atacar se suelta. Las dos mitades se abren a los lados y embisten por dos pasillos que se cruzan en una equis sobre ti.
// El centro de la pareja (su centro de masas) es el blanco. Unidos reciben todo. Sueltos, entre ellos no hay nada y solo entra el 30 %.
// El Gluon antes de que se suelten corta el ataque. Muere como se ve en LHCb, en dos D⁰ y un π⁺.
m9Tipo('tetraquark', { hp: 100, r: 0.85, vel: 3.0, rs: [16, 5], q: 2, alto: 40 }, [0.8, 2, 1]);
const TQ = { abre: 2.4, sigue: 3.2, dano: 14, CORAL: [1, 0.48, 0.34], AZUL: [0.36, 0.66, 1], VERDE: [0.45, 1, 0.62], dur: 1.6 };
// Dónde está cada mitad durante el ataque. Devuelve [[x, y], [x, y]] o null si están juntas.
function tqMitades(m) { if (m.est !== 'ataca' || !m.fijo) return null; const q = m.q, L = m.L;
  const pos = (i) => { const S = L.s[i], E = L.e[i];
    if (q < 0.45) { const u = m9Suave((q - 0.12) / 0.33); return [L.o[0] + (S[0] - L.o[0]) * u, L.o[1] + (S[1] - L.o[1]) * u]; }
    if (q < 0.62) return S;
    if (q < 0.85) { const u = (q - 0.62) / 0.23; return [S[0] + (E[0] - S[0]) * u, S[1] + (E[1] - S[1]) * u]; }
    const u = m9Suave((q - 0.85) / 0.15), M2 = [(L.e[0][0] + L.e[1][0]) / 2, (L.e[0][1] + L.e[1][1]) / 2]; return [E[0] + (M2[0] - E[0]) * u, E[1] + (M2[1] - E[1]) * u]; };
  return [pos(0), pos(1)]; }
M9.tetraquark = {
  get frame0() { return m12F('tetraquark_m0', 'jpsi_m0'); },
  paso(m, dt, d, ux, uy) { const t = G.t, T = TIPOS.tetraquark, J = G.J;
    if (m.giro === undefined) { m.giro = azar() * 6.283; m.hpAnt = m.hp; }
    m12Radio(m, 'tetraquark', 'A tetraquark. Two charm quarks, two light antiquarks. When the dancers let go, get off the X.', 'varela');
    const suelto = m.est === 'ataca' && m.fijo && m.q > 0.2 && m.q < 0.9; m12Escala(m, suelto ? 0.3 : 1, suelto ? 'split. Nothing in the middle' : null);
    m.giro += dt * (m.est === 'ataca' ? 2 : 6);
    if (m.est === 'ataca') { m.q += dt / TQ.dur;
      if (!m.fijo && m.q >= 0.12) { m.fijo = true; const tx = J.x, ty = J.y, ox = m.x, oy = m.y, dx = tx - ox, dy = ty - oy, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, s = [], e = [];
        for (const sg of [1, -1]) { const sx = ox + nx * TQ.abre * sg, sy = oy + ny * TQ.abre * sg, ex = tx - sx, ey = ty - sy, el = Math.hypot(ex, ey) || 1; s.push(m9Lejos(sx, sy)); e.push(m9Lejos(tx + ex / el * TQ.sigue, ty + ey / el * TQ.sigue)); }
        m.L = { o: [ox, oy], s, e, x: [tx, ty] }; m.hecho = [false, false]; SON.aviso(tx, ty); }
      const H = tqMitades(m);
      if (H) { if (m.q >= 0.62 && m.q < 0.86) { if (!m.sonado) { m.sonado = true; SON.embiste && SON.embiste(m.x, m.y); }
          for (let i = 0; i < 2; i++) if (!m.hecho[i] && Math.hypot(J.x - H[i][0], J.y - H[i][1]) < 0.95) { m.hecho[i] = true; danaJugador(TQ.dano, H[i][0], H[i][1], i ? TQ.AZUL : TQ.CORAL, 'tetraquark'); m12Golpe(J.x, J.y, { col: i ? TQ.AZUL : TQ.CORAL, r: 0.8, f: 1.3 }); }
          if (!m.cruce && m.q >= 0.73) { m.cruce = true; m12Golpe(m.L.x[0], m.L.x[1], { col: [0.9, 0.8, 1], r: 1.2, f: 1.6, z: 0.3 }); } }
        m.x = (H[0][0] + H[1][0]) / 2; m.y = (H[0][1] + H[1][1]) / 2; }
      if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.fijo = false; m.cruce = false; m.sonado = false; m.cd = ent(2.2, 3.2); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.5, r0: 6, r1: 40, dur: 0.3, col: TQ.VERDE, gr: 2 }); }
      return; }
    m.fijo = false;
    // baila en espiral. Gira alrededor de ti y se acerca poco a poco
    const lat = m.id % 2 ? 1 : -1, s = d > 6 ? 0.8 : d < 4 ? -0.4 : 0.15; m.x += (ux * s - uy * lat * 0.85) * T.vel * dt; m.y += (uy * s + ux * lat * 0.85) * T.vel * dt; m.esp = ux < 0;
    if (m.cd <= 0 && d > 2.5 && d < 9) { m.est = 'ataca'; m.q = 0; m.fijo = false; SON.carga(0.9, m.x, m.y); }
  },
  mata(m, fuerza) {
    m12Muere(m, fuerza, 'tetraquark'); texto(m.x, m.y + 2.6, 'T꜀꜀⁺ → D⁰ D⁰ π⁺', TQ.VERDE); G.destello = Math.max(G.destello, 0.3); SON.decae && SON.decae(m.x, m.y);
    m12Golpe(m.x, m.y, { col: TQ.VERDE, r: 1.2, f: 2.2 }); const a = azar() * 6.283;
    const p = engendra('pion', clamp(m.x + Math.cos(a + 1.6) * 1.4, -LIM.x, LIM.x), clamp(m.y + Math.sin(a + 1.6) * 1.4, LIM.y0, LIM.y1), { x: m.x, y: m.y }, true); if (!p.fantasma) { p.hp = 20; p.cd = 1.8; }
    const J = G.J; for (const s of [0, Math.PI]) { const dx = Math.cos(a + s), dy = Math.sin(a + s); m9Bala({ x: m.x, y: m.y, vx: dx * 16, vy: dy * 16, dur: 0.45, r: 0.5, dano: 0, hecho: true, col: s ? TQ.AZUL : TQ.CORAL, fuente: 'tetraquark' }); }
    m12Fin({ t: 'tetraquark', x: m.x, y: m.y, dur: 1.0, a }); return true;
  },
  noW: 'it falls apart by the strong force. Nothing for the W',
  botArma(m, d, alG) { return d < alG + 1 ? 1 : 0; },
  botMueve(m, J, huye, huyeRecta) { if (m.est === 'ataca' && m.L && m.q < 0.86) for (let i = 0; i < 2; i++) huyeRecta(m.L.s[i][0], m.L.s[i][1], m.L.e[i][0], m.L.e[i][1], 1.8, 6, m.q > 0.4); return [0, 0]; },
  dibuja(m, S, pon) { const t = G.t, g = S(pies(m.x, m.y)), H = tqMitades(m);
    if (m.est === 'ataca' && m.fijo && m.L && m.q < 0.86) { const k = clamp((m.q - 0.12) / 0.5, 0, 1), al = m.q > 0.62 ? 1 - (m.q - 0.62) / 0.24 * 0.6 : 1;
      for (let i = 0; i < 2; i++) { const a = S(pies(m.L.s[i][0], m.L.s[i][1])), b = S(pies(m.L.e[i][0], m.L.e[i][1])); fxCarril(a[0], a[1], b[0], b[1], 11, k, i ? TQ.AZUL : TQ.CORAL, al); }
      const x = S(pies(m.L.x[0], m.L.x[1])); PIN.mancha(x[0], x[1], 26 * k, 16 * k, [1, 0.9, 1], 0.5 * k * al, 1.5); PIN.anilloVivo(x[0], x[1], 10 + 8 * k, 2, BLANCO, 0.6 * k * al); }
    if (!H || m.q < 0.14) {      // juntos, bailando
      const fr = m.est === 'ataca' ? 'tetraquark_a0' : 'tetraquark_m' + (Math.floor((m.giro / 6.283) * 6) % 6 + 6) % 6, c = S(pies(m.x, m.y, 0.9));
      PIN.anilloVivo(g[0], g[1], 28 + 3 * Math.sin(t * 8), 2.4, TQ.VERDE, 0.6); PIN.mancha(g[0], g[1], 40, 16, TQ.VERDE, 0.3, 1.5);
      for (let i = 0; i < 4; i++) { const a = m.giro * 1.3 + i * 1.5708, x = c[0] + Math.cos(a) * 30, y = c[1] + Math.sin(a) * 12; PIN.mancha(x, y, 6, 6, [QR, [0.25, 0.95, 1], QG, [1, 0.3, 0.95]][i], 0.75, 1.3); }
      foco(c[0] + CX, c[1] + CY, 34, mezcla(TQ.CORAL, TQ.AZUL, 0.5), 0.8, 0.35);
      m9Spr(pon, m, m12F(fr, 'jpsi_m0'), { ex: 1.4, ey: 1.4, tinte: M.frames[fr] || m.golpe > 0 ? null : [1, 0.6, 0.5, 0.5] }); return; }
    // sueltos: el hilo verde de gluones se estira entre los dos hasta que vuelven
    const A = S(pies(H[0][0], H[0][1], 0.9)), B = S(pies(H[1][0], H[1][1], 0.9)), dash = m.q >= 0.62 && m.q < 0.86, tira = Math.max(0, 1 - Math.hypot(H[0][0] - H[1][0], H[0][1] - H[1][1]) / 9);
    fxTubo(A[0], A[1], B[0], B[1], 1.5 + 2.5 * tira, TQ.VERDE, 0.35 + 0.4 * tira, { fil: 1, sem: m.id });
    for (let i = 0; i < 2; i++) { const P = H[i], col = i ? TQ.AZUL : TQ.CORAL, p = pies(P[0], P[1], 0.1), sp = S(pies(P[0], P[1]));
      if (dash) { const L = m.L, dx = L.e[i][0] - L.s[i][0], dy = L.e[i][1] - L.s[i][1], q0 = S(pies(P[0] - dx * 0.12, P[1] - dy * 0.12, 0.9)), q1 = S(pies(P[0], P[1], 0.9)), l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1; fxCometa(q1[0], q1[1], (q1[0] - q0[0]) / l, (q1[1] - q0[1]) / l, 80, 10, col, 1, { chispas: 0.8 }); foco(q1[0] + CX, q1[1] + CY, 40, col, 1.5, 0.6); }
      PIN.sombra(sp[0], sp[1], 14, 6, 0.4); m12Nucleo(sp[0], sp[1] - 22, 7, col, 0.6);
      const fr = m12F(i ? 'tetraquarkB_q' : 'tetraquarkA_q', 'jpsi_m0'); pon({ f: fr, mx: p[0], my: p[1], alto: 30, ex: 1.4, ey: 1.4, alfa: 1, tinte: m.golpe > 0 ? [1, 1, 0.9, 0.5] : (M.frames[fr] ? null : [col[0], col[1], col[2], 0.5]), amb: AMB_S, rs: [9, 4], z: 0.1, gx: P[0], gy: P[1], orden: pant(P[0], P[1])[1] }); }
  },
  // los cuatro colores que se separan para siempre y los dos D⁰ que salen por lados opuestos
  finD(f, S) { const u = (G.t - f.t0) / f.dur; if (u > 1) return; const c = S(pies(f.x, f.y, 0.9)), e = 1 - Math.pow(1 - u, 3), k = 1 - u, Q = [QR, [0.25, 0.95, 1], QG, [1, 0.3, 0.95]];
    PIN.anilloVivo(c[0], c[1], 10 + 60 * e, 3 * k + 1, TQ.VERDE, k); PIN.mancha(c[0], c[1], 40 * e + 8, 30 * e + 6, TQ.VERDE, 0.4 * k, 1.5);
    for (let i = 0; i < 4; i++) { const a = f.a + (i < 2 ? 0 : Math.PI) + (i % 2 ? 0.35 : -0.35), r = 8 + 70 * e, x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r * 0.75; fxBanda(c[0], c[1], x, y, 4 * k + 1, Q[i], 0.7 * k); PIN.mancha(x, y, 10 * k + 3, 10 * k + 3, Q[i], k, 1.3); }
    if (u < 0.5) for (const [s, n] of [[0, 'D⁰'], [Math.PI, 'D⁰']]) ktxMundo(n, c[0] + Math.cos(f.a + s) * 50 * e, c[1] - 26 + Math.sin(f.a + s) * 30 * e, 1 - u / 0.5);
  },
};
m9Ficha('tetraquark', { n: 'Tetraquark', real: 'Tetraquark T꜀꜀⁺', fam: 'Exotic hadron, four quarks', carga: '+1', masa: 4.1, masaTxt: '3875 MeV, about four protons', comp: 'Two charm quarks, an anti up and an anti down', quarks: ['R', 'r', 'G', 'g'], spr: 'tetraquark',
    vidaReal: 'About 10 zeptoseconds', siente: 'Strong, electromagnetic and weak', ataca: 'Dances around you. Then the two halves let go and cross in an X over you.', truco: 'Gluon while they hold hands. When they split, step off both lanes.',
    datoJuega: false, dato: 'Two charm quarks and two light antiquarks. LHCb found it in 2021 as D⁰ D⁰ π⁺.', fid: 'Simplificada', fidTxt: 'It sits 0.36 MeV below a D⁰ plus a D*⁺, so it is probably those two mesons barely bound. The dance and the X charge are licence.', cuadro: 'tetraquark_m0', aviso: 'Tetraquark. Two dancers. When they let go, leave the X.',
    practica: { que: ['Two charm quarks and two light antiquarks. LHCb found it in 2021.', 'Probably two D mesons barely holding hands.'], ataca: ['It lets go. A coral and a blue lane cross in an X on you.', 'Step off both lanes. The middle of the X is the worst place.'], mata: ['Gluon does double. Hit it while they dance, it cuts the attack.', 'Split, nothing is in the middle. Only 30 % goes in.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'Two meson dancers back to back, coral and sky blue, holding hands with green gluon grips.', 'It spirals around you, closer and closer.'],
      ['How it attacks', 0, 'It lets go. The halves slide apart and two lanes appear, crossing in an X where you stand.', 'After 0.8 s both charge through. 14 each. In the middle of the X you take both.'],
      ['*Split', 0, 'While apart, the target is the empty middle. Only 30 % of your damage goes in.']],
    rompe: [['What hurts it', 0, 'Gluon does double. The Photon a bit, its charge is plus one.'], ['*Cut it', 0, 'A Gluon hit while they still hold hands cuts the attack.'], ['What it leaves', 0, 'Two D⁰ mesons fly off and a π⁺ is left behind.']],
    real: [['What it is', 2, 'c c ū d̄. Mass 3875 MeV, just 0.36 MeV under a D⁰ plus a D*⁺. The width is about 50 keV.', 'That makes it the longest lived exotic hadron known.'],
      ['How it was seen', 3, 'LHCb, 2021. A very narrow peak in the mass of D⁰ D⁰ π⁺, the products of its decay.'], ['Why it matters', 3, 'It is the first hadron with two heavy quarks and no heavy antiquark. Theorists had argued about it since the 1980s.']],
    rigor: [['What is real', 0, 'Its four quarks, its charge, its weak binding and its decay into D⁰ D⁰ π⁺.'], ['What the game simplifies', 0, 'It does not dance or charge. The two D⁰ are drawn as streaks and fly away.']] },
  { espin: 'Probably 1', decae: 'D⁰ D⁰ π⁺', tam: 'Several femtometres, loosely bound', vida: '~10 zs', observa: null });
