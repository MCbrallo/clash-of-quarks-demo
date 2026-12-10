// El apilamiento del nivel 8.
// Pile up. En cada cruce de haces del LHC chocan a la vez decenas de pares de protones (unos 60 hoy, hasta 200 en el LHC de alta luminosidad).
// Los choques quedan repartidos a lo largo del haz, unos centímetros. El detector se queda con el vértice primario, el de las trazas más duras
// (la mayor suma de pT²). Las trazas blandas de los demás se enroscan en el campo magnético y no llegan lejos.
// Aquí son cinco vértices en fila sobre la línea del haz. Uno solo es de verdad, con contorno duro y la cruz amarilla debajo. Los otros cuatro son copias frías.
// Atacan los cinco a la vez. El de verdad suelta cinco trazas rectas que pegan. Los falsos sueltan rizos que se enroscan y no hacen nada.
// Cada 4 a 5,5 s pasa otro cruce de haces y el de verdad cambia de sitio. Los disparos atraviesan las copias. Matar el bueno borra los demás.
m9Tipo('apilamiento', { hp: 100, r: 0.7, vel: 1.8, rs: [12, 4], q: 0, alto: 34 }, [1.5, 1, 1]);
const AP = { n: 5, paso: 2.2, esc: 1.4, dano: 11, L: 9, v: 24, ORO: [1, 0.86, 0.4], FRIO: [0.55, 0.8, 1], HAZ: [0.6, 0.85, 1] };
function apCruce(m, primero) { const t = G.t; m.sig = t + ent(4, 5.5); m.tCruce = t;
  if (!primero) { let r = m.real; while (r === m.real) r = Math.floor(azar() * AP.n); m.real = r; SON.aviso && SON.aviso(m.cx, m.cy); }
  m.off = []; for (let i = 0; i < AP.n; i++) m.off.push([(i - (AP.n - 1) / 2) * AP.paso + ent(-0.25, 0.25), ent(-0.7, 0.7)]);
  if (!primero && (m.nCruces = (m.nCruces || 0) + 1) <= 2) texto(m.cx, m.cy + 3, 'new crossing. The real vertex moved', AP.HAZ); }
M9.apilamiento = {
  get frame0() { return m12F('apilamiento_m0', 'chispa_m0'); },
  paso(m, dt, d, ux, uy) { const t = G.t, T = TIPOS.apilamiento, J = G.J;
    if (m.cx === undefined) { m.cx = m.x; m.cy = m.y; m.real = Math.floor(azar() * AP.n); apCruce(m, true); m.cp = m.off.map(o => [m.x + o[0], m.y + o[1]]); m.xPon = m.x; m.yPon = m.y; }
    m12Radio(m, 'apilamiento', 'Pile up. Five collisions in one crossing and only one is real. Shoot the one with the yellow cross.', 'souto');
    m.cx += m.x - m.xPon; m.cy += m.y - m.yPon;      // lo que lo empuje (el Fotón) mueve a todo el grupo
    // el grupo se queda a media distancia, de lado a lado
    const dc = Math.hypot(J.x - m.cx, J.y - m.cy) || 1, vx = (J.x - m.cx) / dc, vy = (J.y - m.cy) / dc, s = dc > 8 ? 1 : dc < 5 ? -0.8 : 0, lat = Math.sin(t * 0.5 + m.id) * 0.5;
    if (m.est !== 'ataca') { m.cx += (vx * s - vy * lat) * T.vel * dt; m.cy += (vy * s + vx * lat) * T.vel * dt; }
    m.cx = clamp(m.cx, -LIM.x + 4, LIM.x - 4); m.cy = clamp(m.cy, LIM.y0 + 1.5, LIM.y1 - 1.5);
    for (let i = 0; i < AP.n; i++) { const k = Math.min(1, dt * (1.6 + i * 0.9)), c = m.cp[i]; c[0] += (m.cx + m.off[i][0] - c[0]) * k; c[1] += (m.cy + m.off[i][1] - c[1]) * k; }      // las copias van con retraso entre sí
    m.x = m.cp[m.real][0]; m.y = m.cp[m.real][1]; m.xPon = m.x; m.yPon = m.y; m.esp = vx < 0;
    if (m.est === 'ataca') { m.q += dt / 1.2;
      if (!m.fijo && m.q >= 0.1) { m.fijo = true; const a0 = Math.atan2(J.y - m.y, J.x - m.x); m.angs = [0, 1, 2, 3, 4].map(i => a0 + i * 1.2566); m.rz = m.cp.map((c, i) => ({ s: i % 2 ? 1 : -1, r: ent(0.9, 1.4), a: azar() * 6.283 })); }
      if (!m.hecho && m.q >= 0.62) { m.hecho = true; m.tFuego = t; SON.rayo(m.x, m.y); tiembla(1.8); for (const a of m.angs) m9Bala({ x: m.x, y: m.y, vx: Math.cos(a) * AP.v, vy: Math.sin(a) * AP.v, dur: AP.L / AP.v, r: 0.5, dano: AP.dano, col: AP.ORO, fuente: 'apilamiento', para: true });
        m12Golpe(m.x, m.y, { col: AP.ORO, r: 0.9, f: 1, para: 0, tiembla: 0 }); }
      if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.fijo = false; m.cd = ent(2.2, 3.0); } return; }
    if (t >= m.sig) apCruce(m, false);
    if (m.cd <= 0 && d < 13 && t - m.tCruce > 0.8) { m.est = 'ataca'; m.q = 0; m.fijo = false; m.hecho = false; SON.carga(0.9, m.x, m.y); }
  },
  mata(m, fuerza) {
    m12Muere(m, fuerza, 'apilamiento'); texto(m.x, m.y + 2.4, 'primary vertex found. Pile up removed', AP.ORO); G.destello = Math.max(G.destello, 0.25);
    m12Golpe(m.x, m.y, { col: AP.ORO, r: 1.3, f: 2.2 });
    const a = azar() * 6.283; for (const an of [false, true]) { const b = a + (an ? Math.PI : 0), p = engendra('pion', clamp(m.x + Math.cos(b) * 1.5, -LIM.x, LIM.x), clamp(m.y + Math.sin(b) * 1.5, LIM.y0, LIM.y1), { x: m.x, y: m.y }, an); if (!p.fantasma) { p.hp = 18; p.cd = 1.8; } }
    m12Fin({ t: 'apilamiento', x: m.x, y: m.y, dur: 0.9, cp: (m.cp || []).map(c => c.slice()), real: m.real }); return true;
  },
  noW: 'a vertex is not a particle. Nothing for the W to change',
  botArma() { return 0; },
  botMueve(m, J, huye, huyeRecta) { if (m.est === 'ataca' && m.fijo && !m.hecho) for (const a of m.angs) huyeRecta(m.x, m.y, m.x + Math.cos(a) * AP.L, m.y + Math.sin(a) * AP.L, 1.4, 6, m.q > 0.35); return [0, 0]; },
  dibuja(m, S, pon) { if (!m.cp) return; const t = G.t, at = m.est === 'ataca', fr = at ? (m.q < 0.62 ? 'apilamiento_a0' : 'apilamiento_a1') : 'apilamiento_m' + (Math.floor(t * 6 + m.id) % 4), F = m12F(fr, 'chispa_m0'), hay = !!M.frames[fr];
    // la línea del haz, con los cinco vértices encima. Un cruce nuevo la recorre de punta a punta
    const iz = S(pies(m.cx - AP.paso * 3.2, m.cy)), de = S(pies(m.cx + AP.paso * 3.2, m.cy)); fxBanda(iz[0], iz[1], de[0], de[1], 5, AP.HAZ, 0.22); PIN.linea(iz[0], iz[1], de[0], de[1], 1.4, AP.HAZ, 0.35, 1.6, 6, -t * 40);
    const uc = (t - (m.tCruce || -9)) / 0.45; if (uc < 1) { const x = iz[0] + (de[0] - iz[0]) * uc, y = iz[1] + (de[1] - iz[1]) * uc; fxCometa(x, y - 14, 1, 0, 120, 8, AP.HAZ, 1 - uc * 0.5, { chispas: 0.8 }); foco(x + CX, y + CY - 14, 50, AP.HAZ, 1.6, 0.6); }
    for (let i = 0; i < AP.n; i++) { const c = m.cp[i], g = S(pies(c[0], c[1])), bueno = i === m.real;
      if (bueno) { const late = 0.7 + 0.3 * Math.sin(t * 12); for (const [dx, dy] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) fxRelleno(g[0], g[1], g[0] + dx * 19, g[1] + dy * 11, 3.4, AP.ORO, 0.95 * late); PIN.mancha(g[0], g[1], 30, 16, AP.ORO, 0.5 * late, 1.5); PIN.anillo(g[0], g[1], 21, 2.4, AP.ORO, 0.85);
        m9Spr(pon, m, F, { ex: AP.esc, ey: AP.esc, tinte: hay || m.golpe > 0 ? null : [1, 0.9, 0.5, 0.5] }); m12Nucleo(S(pies(c[0], c[1], 0.8))[0], S(pies(c[0], c[1], 0.8))[1], 6, AP.ORO, 0.7); }
      else { const p = pies(c[0] + Math.sin(t * 3 + i) * 0.06, c[1], 0), q = S(pies(c[0], c[1], 0.8)); PIN.mancha(g[0], g[1], 14, 7, AP.FRIO, 0.18, 1.4);
        pon({ f: F, mx: p[0], my: p[1], alto: TIPOS.apilamiento.alto, ex: AP.esc * 0.95, ey: AP.esc * 0.95, alfa: 0.38 + 0.08 * Math.sin(t * 5 + i), tinte: [AP.FRIO[0], AP.FRIO[1], AP.FRIO[2], 0.7], amb: AMB_S, rs: [0, 0], z: 0, gx: c[0], gy: c[1], orden: pant(c[0], c[1])[1] }); PIN.mancha(q[0], q[1], 10, 10, AP.FRIO, 0.3, 1.5); } }
    if (at && m.fijo) {
      if (!m.hecho) { const k = clamp((m.q - 0.1) / 0.52, 0, 1), a = S(pies(m.x, m.y)); for (const an of m.angs) { const b = S(pies(m.x + Math.cos(an) * AP.L, m.y + Math.sin(an) * AP.L)); fxCarril(a[0], a[1], b[0], b[1], 8, k, AP.ORO, 1, { sinLuz: an !== m.angs[0] }); } }
      // los rizos de los vértices falsos: trazas blandas que se enroscan en el campo y se apagan cerca
      const k2 = clamp((m.q - 0.1) / 0.52, 0, 1), fu = m.hecho ? clamp((t - m.tFuego) / 0.5, 0, 1) : 0;
      for (let i = 0; i < AP.n; i++) { if (i === m.real) continue; const c = m.cp[i], z = m.rz[i]; for (let j = 0; j < 3; j++) { const a0 = z.a + j * 2.094, cx = c[0] + Math.cos(a0) * z.r, cy = c[1] + Math.sin(a0) * z.r, o = S(pies(cx, cy)), R = z.r * M.PXM;
        if (!m.hecho) PIN.anillo(o[0], o[1], R * (0.4 + 0.6 * k2), 1.6, AP.FRIO, 0.35 + 0.3 * k2, true);
        else if (fu < 1) { const ang = a0 + Math.PI + z.s * fu * 5.5, px = o[0] + Math.cos(ang) * R * (1 - 0.6 * fu), py = o[1] + Math.sin(ang) * R * (1 - 0.6 * fu) * M.SE; PIN.anilloVivo(o[0], o[1], R * (1 - 0.6 * fu), 1.4, AP.FRIO, 0.6 * (1 - fu)); PIN.mancha(px, py, 6, 6, BLANCO, 1 - fu, 1.3); } } } }
  },
  // al morir el bueno, las copias caen hacia él y se apagan. Lo que queda es el choque que interesaba
  finD(f, S) { const u = (G.t - f.t0) / f.dur; if (u > 1) return; const c = S(pies(f.x, f.y, 0.8)), k = 1 - u, e = m9Suave(u);
    for (let i = 0; i < f.cp.length; i++) { if (i === f.real) continue; const p0 = S(pies(f.cp[i][0], f.cp[i][1], 0.8)), x = p0[0] + (c[0] - p0[0]) * e, y = p0[1] + (c[1] - p0[1]) * e; fxBanda(p0[0], p0[1], x, y, 3 * k + 1, AP.FRIO, 0.5 * k); PIN.mancha(x, y, 14 * k + 3, 14 * k + 3, AP.FRIO, k, 1.4); }
    PIN.anilloVivo(c[0], c[1], 8 + 50 * e, 2.5 * k + 1, AP.ORO, k); if (u < 0.5) ktxMundo('Σ pT² max', c[0], c[1] - 34, 1 - u / 0.5);
  },
};
m9Ficha('apilamiento', { n: 'Pile Up', real: 'Pile up in a collider', fam: 'Detector phenomenon', carga: '0', masa: 0, masaTxt: 'It is many collisions, not one particle', comp: 'Dozens of proton collisions in one crossing', quarks: [], spr: 'apilamiento',
    vidaReal: 'One bunch crossing, 25 ns', siente: 'Whatever its tracks feel', ataca: 'Five copies attack at once. Only the one with the yellow cross shoots straight tracks.', truco: 'Photon, with good aim. Shots pass through the cold copies.',
    datoJuega: false, dato: 'About 60 proton pairs collide in each LHC crossing. Detectors keep the vertex with the hardest tracks.', fid: 'Simplificada', fidTxt: 'Real vertices do not move or attack. Soft tracks really curl in the magnetic field, hard ones fly straight.', cuadro: 'apilamiento_m0', aviso: 'Pile up. Only the vertex with the yellow cross is real.',
    practica: { que: ['Many proton collisions happen in the same crossing of the beams.', 'The detector must find the one that matters, the primary vertex.'], ataca: ['All five light up. Only the real one fires straight golden tracks.', 'The cold copies throw curls that fade. Ignore them, dodge the gold lanes.'], mata: ['Find the yellow cross and shoot it. Shots pass through the copies.', 'Every new crossing moves the real one. Look again.'], fuerza: 0, n: 3, quien: 'souto' } },
  { sala: [['What it is here', 0, 'Five glowing vertices in a row along the beam line. One has a hard outline and a yellow cross under it. The rest are cold copies.'],
      ['How it attacks', 0, 'All five charge for 0.7 s. The real one shows five golden lanes and fires straight tracks along them. 11 each.', 'The copies only curl tiny loops of soft tracks. They never hurt.'],
      ['*New crossing', 0, 'Every 4 to 5.5 s a bunch of protons sweeps along the row. Then a different copy is the real one.']],
    rompe: [['What hurts it', 0, 'The Photon does 150 %. The Gluon works too.', 'Shots pass through the copies. Only the vertex with the cross takes damage.'], ['What it leaves', 0, 'The copies collapse into it and vanish. A π⁺ and a π⁻ from the real collision are left.']],
    real: [['What it is', 2, 'Protons cross in bunches of about a hundred billion, every 25 ns. Each crossing gives dozens of collisions at once, spread a few centimetres along the beam.', 'The High Luminosity LHC will reach about 200.'],
      ['How it is solved', 3, 'Trackers rebuild every vertex. The primary vertex is the one with the largest sum of pT². Soft tracks curl in the 2 to 4 tesla field and stay near the beam.']],
    rigor: [['What is real', 0, 'Many collisions per crossing, picking the hardest vertex, soft tracks that curl.'], ['What the game simplifies', 0, 'Vertices do not wander or shoot. A new crossing really comes every 25 ns, not every five seconds.']] },
  { espin: 'None', decae: 'Its real collision, two pions', tam: 'A few centimetres of beam', vida: '25 ns', observa: null });
