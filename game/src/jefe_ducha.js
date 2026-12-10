// Jefe del nivel 8, la ducha atmosférica gigante.
// Usa las piezas comunes de jefe_antihelio.js (j3Part, j3Orbe, j3Zona, j3Pasillo, j3Golpe, J3BOT), que se carga antes por orden alfabético.
// Prueba en la consola: window.__saca('jefeDucha').
// Un protón o un núcleo de hierro del espacio choca con el aire a unos 20 km de altura. Abre una cascada que crece hasta un máximo y se apaga.
// Tres partes. La electromagnética, con electrones, positrones y fotones, que es casi toda la energía. Los muones, que llegan al suelo porque su reloj
// va lento. El núcleo de hadrones, piones y kaones, en el eje. Pierre Auger lo vio en 1938 con contadores separados cientos de metros.
// El observatorio Pierre Auger de Argentina lo mide con 1.600 tanques de agua repartidos por 3.000 km². La luz Cherenkov del agua dice cuándo y cuánto llega.
// La lluvia cósmica de antes (juego.js, entraCosmica) queda como su variante pequeña, solo la parte de muones.
const DU = { hp: 6200, z0: 26, Rf: [6.5, 8, 4.2], vel: [1.5, 0, 0], mult: [[1.25, 0, 0.8], [1, 0, 1.5], [1, 2, 0.9]] };      // lo que entra de cada fuerza en cada parte de la cascada. Cero es inmune, con su rótulo
const DU_AZ = [0.5, 0.78, 1], DU_E = [0.55, 0.8, 1], DU_MU = [0.4, 0.95, 1], DU_HAD = [1, 0.55, 0.18], DU_CH = [0.3, 0.55, 1];
const DU_TQ = [[-16, -9], [0, -9], [16, -9], [-23, 0.5], [-8, 0.5], [8, 0.5], [23, 0.5], [-16, 10], [0, 10], [16, 10]];      // los tanques, en rejilla de triángulos como los de Auger
m9Tipo('jefeDucha', { hp: DU.hp, r: 2.0, vel: 1.5, rs: [40, 14], q: 0, alto: 90, jefe: true }, [1, 1, 1]);
const duS = () => { const W = j3W(); return W.du || (W.du = { tq: DU_TQ.map(([x, y]) => ({ x, y, luz: -9, col: DU_CH })), estrellas: Array.from({ length: 70 }, (_, i) => [h1(i, 3) * 60 - 30, h1(i, 5) * 34 - 17, h1(i, 7)]) }); };
JEFES9.jefeDucha = {
  entra() { const W = j3W(); W.du = null; duS(); const m = m9Jefe('jefeDucha', 0, 2, DU.hp, 4.8); if (typeof CINE !== 'undefined' && CINE && CINE.m9) CINE.cam[1] += VH * 0.12;
    Object.assign(m, { armTxt: 'it does not go in', vx: 0, vy: 0, sig: G.t + 6, sigMu: 0, st: 'anda', sj: 0, Rf: 0, zL: 30, dichos: {}, barr: null }); m.z = 0; return m; },
  reintento() { const B = G.jefe; if (!B || G.reintento) return false; const m = B.m, r = m9Reintento([1, 0.66, 0.33]); if (r) { j3W().z.length = 0; j3W().o.length = 0; m.st = 'anda'; m.barr = null; m.sig = G.t + 2.5; m.sigMu = G.t + 2; } return r; } };
function duRadio(m, k, txt, quien) { if (m.dichos[k]) return; m.dichos[k] = true; m9Radio(txt, quien); }
// Una subcascada electromagnética que cae del cielo. Su sombra se cierra en el suelo y una lluvia de chispas baja estrechándose. Al llegar, golpe y electrones.
function duSub(m, x, y, r, av, dano, conE) {
  const p = m9Lejos(x, y); return j3Zona({ x: p[0], y: p[1], r, t1: G.t + av, col: DU_E, dano, resto: 0.6, sub: true,
    dibuja: (z, q, k) => { const S2 = (pp) => [pp[0] - CX, pp[1] - CY]; for (let i = 0; i < 6; i++) { const h = (1 - k) * 14 + i * 2.2 * (1 - k * 0.8), a = G.t * 3 + i * 1.05, rr = r * (0.3 + 0.7 * (1 - k)) * (h / 14), c = S2(pies(z.x + Math.cos(a) * rr, z.y + Math.sin(a) * rr, h)); PIN.mancha(c[0], c[1], 7, 7, DU_E, 0.6 * k, 1.4); PIN.punto(c[0], c[1], BLANCO, k, 2); }
      for (let i = 0; i < 12; i++) { const h = i * 1.4, c = S2(pies(z.x, z.y, h)), w = (r * (0.25 + 0.75 * (1 - h / 17))) * M.PXM * (0.4 + 0.6 * k); PIN.mancha(c[0], c[1], w, w * 0.4, DU_E, (0.05 + 0.1 * k), 1.4); } },
    pega: (z) => { const J = G.J; j3Golpe(0.35); SON.gamma(z.x, z.y); efecto({ k: 'onda', x: z.x, y: z.y, z: 0.3, r0: 6, r1: z.r * M.PXM * 2.2, dur: 0.45, col: DU_E, gr: 3 }); j3Chorro(z.x, z.y, 0.6, 28, BLANCO, DU_AZ, 3, 10, 2, 8, 0.8, { tam: 2, luz: 0.3, reb: 0.5 });
      if (Math.hypot(J.x - z.x, J.y - z.y) < z.r + 0.3) danaJugador(z.dano, z.x, z.y, DU_E, 'du_sub'); duTanques(z.x, z.y, 5, DU_CH);
      if (conE && G.mon.filter(o => o.du && !o.muerto).length < 2) { const e = G.estres; G.estres = true; const n = engendra('chispa', z.x, z.y, null, azar() < 0.5); G.estres = e; n.du = true; n.jefe9 = true; n.cd = ent(1.4, 2.2); } } });
}
// Un muon que llega. Cae casi vertical, con su reloj lento. Golpea donde cae y queda suelto por la sala
function duMuon(m, x, y) {
  const p = m9Lejos(x, y); return j3Zona({ x: p[0], y: p[1], r: 1.2, t1: G.t + 0.95, col: DU_MU, dano: 10, resto: 0.4,
    dibuja: (z, q, k) => { const S2 = (pp) => [pp[0] - CX, pp[1] - CY], h = 22 * (1 - k), c = S2(pies(z.x + (1 - k) * 2, z.y, h)), top = S2(pies(z.x + (1 - k) * 2 + 1, z.y, h + 4));
      PIN.linea(top[0], top[1], c[0], c[1], 5, DU_MU, 0.5, 4); PIN.mancha(c[0], c[1], 14, 14, DU_MU, 0.9, 1.6); PIN.mancha(c[0], c[1], 5, 5, BLANCO, 1, 1.2); PIN.anillo(c[0], c[1], 11, 1.5, BLANCO, 0.8);
      const ah = G.t * 0.7 + z.t0; PIN.linea(c[0], c[1], c[0] + Math.cos(ah) * 8, c[1] + Math.sin(ah) * 8, 2, BLANCO, 0.9, 1.5); foco(c[0] + CX, c[1] + CY, 30, DU_MU, 1, 0.4); },
    pega: (z) => { const J = G.J; tiembla(2); SON.rayo(z.x, z.y); efecto({ k: 'onda', x: z.x, y: z.y, z: 0.3, r0: 4, r1: 46, dur: 0.35, col: DU_MU, gr: 2 }); j3Chorro(z.x, z.y, 0.4, 10, BLANCO, DU_MU, 2, 6, 1, 5, 0.6, { tam: 1.5 });
      if (Math.hypot(J.x - z.x, J.y - z.y) < z.r + 0.3) danaJugador(z.dano, z.x, z.y, DU_MU, 'du_muon'); duTanques(z.x, z.y, 3.5, DU_MU);
      if (azar() < 0.3) texto(z.x, z.y + 2, 'μ goes on, deep into the rock', DU_MU); } });      // el muon no se queda en la sala. Atraviesa el suelo y sigue, como los que llegan a las minas
}
function duTanques(x, y, r, col) { const D = duS(), t = G.t; for (const q of D.tq) if (Math.hypot(q.x - x, q.y - y) < r + 1) { q.luz = t; q.col = col; } }
// La barrida del núcleo de hadrones. Avisa con una franja naranja ancha y luego cruza la sala de pared a pared.
function duBarre(m) { const J = G.J, hor = !m.ultHor; m.ultHor = hor; const lado = (hor ? J.x - m.x : J.y - m.y) >= 0 ? 1 : -1, L = hor ? 9 : 6.5;      // la barrida cruza por donde estás y no de pared a pared, así el núcleo se queda a la vista
  const yb = clamp(J.y, LIM.y0 + 3, LIM.y1 - 3), xb = clamp(J.x, -LIM.x + 3, LIM.x - 3);
  const b = hor ? { x0: clamp(xb - lado * L, -LIM.x + 2, LIM.x - 2), y0: yb, x1: clamp(xb + lado * L, -LIM.x + 2, LIM.x - 2), y1: yb } : { x0: xb, y0: clamp(yb - lado * L, LIM.y0 + 2, LIM.y1 - 2), x1: xb, y1: clamp(yb + lado * L, LIM.y0 + 2, LIM.y1 - 2) };
  b.w = 4.6; b.t0 = G.t; b.av = 1.25; m.barr = b; m.st = 'va'; SON.carga(1.2, b.x0, b.y0); }
M9.jefeDucha = {
  paso(m, dt) {
    const J = G.J, B = G.jefe, t = G.t, D = duS(); m.jt += dt; m.golpe -= dt; m.atur = 0; m.kx = m.ky = 0;
    if (m.hpAnt !== undefined && m.hp < m.hpAnt && m.e9 !== 'vive') m.hp = m.hpAnt;      // en la entrada y en la muerte no entra nada
    if (m.e9 === 'entra') { duEntradaPaso(m, dt); m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { duMuertePaso(m, dt); m.hpAnt = m.hp; return; }
    const f = B.fase;
    if (f === 1 && m.hp <= B.hpMax * 0.66) { m.hp = B.hpMax * 0.66; m9PonFase(m, 2, 'MUONS', 'The penetrating part. Leptons, no colour'); m.sigMu = t + 1.2; m.sig = t + 5;
      duRadio(m, 'f2', 'Muons live 2.2 microseconds. They still cross 15 km of air. Their clocks run slow.', 'varela'); duRadio(m, 'f2b', 'The W makes a muon decay. | The Photon still hits its charge.', 'souto'); }
    if (f === 2 && m.hp <= B.hpMax * 0.33) { m.hp = B.hpMax * 0.33; m9PonFase(m, 3, 'HADRONIC CORE', 'Pions and kaons on the axis'); m.st = 'anda'; m.sig = t + 1.5;
      duRadio(m, 'f3', 'The hadronic core. Pions and kaons, made of quarks. The Gluon does double.', 'souto'); for (const o of G.mon) if (o.duMu && !o.muerto) { o.muerto = true; evento(4, 'muon'); } }
    if (m.hp <= 0) { m9Muere(m, 3.6); m.hp = 0; m.barr = null; m.st = 'anda'; j3W().z.length = 0; for (const o of G.mon) if (o.jefe9 && !o.muerto) { o.muerto = true; evento(4, o.t); } duRadio(m, 'fin', 'From the tanks and their timing we get the energy and the direction in the sky.', 'varela'); return; }
    m.Rf += (DU.Rf[f - 1] - m.Rf) * Math.min(1, dt * 2);
    const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01;
    if (f === 1) { m.vx += (dx / d * DU.vel[0] - m.vx) * Math.min(1, dt); m.vy += (dy / d * DU.vel[0] - m.vy) * Math.min(1, dt); m.x += m.vx * dt; m.y += m.vy * dt;
      if (t >= m.sig) { m.sig = t + ent(3.0, 3.8); const n = 5, a0 = azar() * 6.283; duSub(m, J.x + J.vx * 0.5, J.y + J.vy * 0.5, 2.1, 1.35, 14, true); for (let i = 1; i < n; i++) { const a = a0 + i * 6.283 / (n - 1), r = ent(3.5, 6.5); duSub(m, J.x + Math.cos(a) * r, J.y + Math.sin(a) * r, 2.1, 1.35 + i * 0.12, 14, false); } SON.aviso(J.x, J.y);
        duRadio(m, 'f1', 'Most of the energy goes into electrons and photons. The Photon hits that part.', 'souto'); if (m.dichos.f1 && t - m.tFin0 > 14) duRadio(m, 'tq', 'Those sand coloured tanks are Auger detectors. | Particles make the water inside glow blue.', 'varela'); } }
    else if (f === 2) { m.x += (0 - m.x) * Math.min(1, dt * 0.6); m.y += (1 - m.y) * Math.min(1, dt * 0.6);
      if (t >= m.sigMu) { m.sigMu = t + ent(0.7, 1.1); const a = azar() * 6.283, r = ent(0.5, 7); duMuon(m, J.x + J.vx * 0.4 + Math.cos(a) * r, J.y + J.vy * 0.4 + Math.sin(a) * r); }
      if (t >= m.sig) { m.sig = t + ent(4.5, 5.5); for (let i = 0; i < 2; i++) { const a = azar() * 6.283; duSub(m, J.x + Math.cos(a) * 3, J.y + Math.sin(a) * 3, 1.9, 1.4, 12, false); } } }
    else { if (m.st === 'anda') { if (d > 6.5) { m.x += dx / d * 4.5 * dt; m.y += dy / d * 4.5 * dt; } else if (d < 4.5) { m.x -= dx / d * 3 * dt; m.y -= dy / d * 3 * dt; } if (t >= m.sig) duBarre(m); }      // entre barridas se acerca a seis metros, a la vista
      else if (m.st === 'va') { const b = m.barr, k = (t - b.t0 - b.av) / (Math.hypot(b.x1 - b.x0, b.y1 - b.y0) / 15);
        if (k < 0) { m.x += (b.x0 - m.x) * Math.min(1, dt * 6); m.y += (b.y0 - m.y) * Math.min(1, dt * 6); }
        else { const kk = Math.min(1, k), x0 = m.x, y0 = m.y; m.x = b.x0 + (b.x1 - b.x0) * kk; m.y = b.y0 + (b.y1 - b.y0) * kk; if (!b.son) { b.son = true; SON.embiste(m.x, m.y); }
          if (distSeg(J.x, J.y, x0, y0, m.x, m.y) < b.w / 2 && !b.hecho) { if (danaJugador(20, m.x, m.y, DU_HAD, 'du_barre')) { b.hecho = true; j3Golpe(0.6); } }
          if (azar() < dt * 40) { const nx = -(b.y1 - b.y0), ny = b.x1 - b.x0, nl = Math.hypot(nx, ny) || 1, sg = azar() < 0.5 ? 1 : -1; j3Part(m.x, m.y, ent(0.5, 3), nx / nl * sg * ent(5, 11), ny / nl * sg * ent(5, 11), ent(2, 6), { c0: BLANCO, c1: DU_HAD, vida: 0.8, tam: 2.5, luz: 0.4, reb: 0.5 }); } duTanques(m.x, m.y, 3, DU_HAD); tiembla(1.5);
          if (kk >= 1) { m.st = 'quieto'; m.sj = t; m.barr = null; j3Golpe(0.5); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.4, r0: 10, r1: 160, dur: 0.6, col: DU_HAD, gr: 3 });
            for (let i = 0; i < 2; i++) { if (G.mon.filter(o => o.du3 && !o.muerto).length >= 4) break; const a = azar() * 6.283, e = G.estres; G.estres = true; const p = engendra(azar() < 0.7 ? 'pion' : 'kaon', clamp(m.x + Math.cos(a) * 3, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 3, LIM.y0, LIM.y1), { x: m.x, y: m.y }, azar() < 0.5); G.estres = e; p.du3 = true; p.jefe9 = true; p.cd = 2; } } } }
      else if (m.st === 'quieto' && t - m.sj > 2.8) { m.st = 'anda'; m.sig = t + 0.4; } }
    m.x = clamp(m.x, -LIM.x + 1, LIM.x - 1); m.y = clamp(m.y, LIM.y0 + 1, LIM.y1 - 1);
    if (m.st !== 'va' && d < 1.9) danaJugador(10, m.x, m.y, f === 3 ? DU_HAD : DU_E, 'du_toca');
    m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive'; }, noW: 'a shower is billions of particles. Hit its parts',
  transforma(m) { const B = G.jefe, f = B.fase, k = DU.mult[f - 1][2]; m.hp -= B.hpMax * 0.03 * k; m.tCambio = G.t; texto(m.x, m.y + 4, ['e⁻ → ν. The W bites the light part a bit', 'μ⁻ → e⁻ ν̄ ν. The W makes muons decay', 'π⁺ → μ⁺ ν. Pions decay by the W'][f - 1], VIOL); SON.cambia(m.x, m.y); return true; },
  // el Gluon solo agarra quarks. La parte de luz y los muones no tienen. El núcleo de hadrones sí, y ahí hace el doble
  inmune(m, f) { const B = G.jefe; if (f !== 1 || m.e9 !== 'vive' || !B || B.fase === 3) return null; return B.fase === 1 ? { k: 'duG1', rot: 'IMMUNE', porque: 'Electrons and photons. No quarks to grab', radio: 'The light part is electrons and photons. | No quarks, so the Gluon does nothing.', quien: 'souto', z: 3.6, R: 3 } : { k: 'duG2', rot: 'IMMUNE', porque: 'Muons are leptons. No colour', radio: 'Muons have no colour. The Gluon slips off. | Photon or W.', quien: 'varela', z: 3.6, R: 3 }; },
  multF(m, f) { const B = G.jefe; return B && m.e9 === 'vive' && f < 2 ? DU.mult[B.fase - 1][f] || 1 : 1; },
  mundo(m, dt) { j3PasoPart(dt); j3PasoOrbes(dt); j3PasoZonas();
    for (const o of G.mon) if (o.duMu && !o.muerto && G.t - o.relojLento > 7) { o.muerto = true; evento(4, 'muon'); texto(o.x, o.y + 2, 'μ → e ν ν̄', DU_MU); j3Chispa(o.x, o.y, DU_MU, 12); }      // el muon de la cascada se desintegra solo a los siete segundos. Su reloj va lento, pero va
    if (m.e9 === 'vive') { const B = G.jefe, R = m.Rf * (B.fase === 3 ? 1 : 0.8), n = B.fase === 3 ? 4 : 7; for (let i = 0; i < n; i++) if (azar() < dt * 9) { const a = azar() * 6.283, r = Math.sqrt(azar()) * R, h = ent(6, 18); j3Part(m.x + Math.cos(a) * r * h / 18, m.y + Math.sin(a) * r * h / 18, h, Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, -26, { g: 4, reb: 0, roza: 0.2, vida: 0.75, c0: BLANCO, c1: B.fase === 3 ? DU_HAD : B.fase === 2 ? DU_MU : DU_E, tam: 1.5 }); } } },
  dibuja(m, S, pon) { duLider(m, S, pon); },
  mundoD(m, S, pon) { jmPintaInmune(S); duCielo(m, S, pon); if (m.e9 === 'entra') duEntradaD(m, S); const W = j3W(); for (const z of W.z) j3PintaZona(S, z); duColumna(m, S, pon);
    if (m.e9 === 'vive' && m.barr && m.st === 'va') { const b = m.barr, k = clamp((G.t - b.t0) / b.av, 0, 1); j3Pasillo(S, b.x0, b.y0, b.x1, b.y1, b.w, DU_HAD, k); }
    j3PintaPart(S); j3PintaOrbes(S); },
  finD(f, S, pon, dtR) { if (G.t - f.t0 > 5) return; j3PasoPart(dtR); j3PintaPart(S); duTanquesD(S, pon, 1); },
  barra(m, B) { const f = B.fase, u = clamp(1 - m.hp / B.hpMax, 0, 1), X = Math.round(120 + 880 * u), Ngh = duNX(X);
    B.yRadio = 82; return { n: 'AIR SHOWER · ' + ['ELECTROMAGNETIC', 'MUONS', 'HADRONIC CORE'][f - 1], cifra: 'X ' + X + ' g/cm²', col: '#7ac8ff', colS: '#1a4a8a', colCifra: '#bfe6ff', titulo: 'AIR SHOWER', sub: '3 × 10¹⁹ eV. One proton, billions of particles', cortes: [0.66, 0.33],
      extra: (ctx, x, y, w) => { hplaca(x, y, w, 28, '#7ac8ff', { c: 2, relleno: 'rgba(6,10,24,0.88)' }); const gx = x + 8, gy = y + 4, gw = w - 92, gh = 20;
        ctx.fillStyle = '#16304a'; ctx.fillRect(gx, gy + gh, gw, 1); for (let i = 0; i <= gw; i++) { const Xi = 120 + 880 * i / gw, h = Math.round(duNX(Xi) * gh); ctx.fillStyle = Xi <= X ? '#7ac8ff' : '#24405e'; ctx.fillRect(gx + i, gy + gh - h, 1, h); }
        const px = gx + Math.round(gw * u); ctx.fillStyle = '#ffffff'; ctx.fillRect(px - 1, gy + gh - Math.round(Ngh * gh) - 1, 3, 3); const xm = gx + Math.round(gw * (750 - 120) / 880); ctx.fillStyle = '#ffd040'; ctx.fillRect(xm, gy, 1, gh);
        ptx('N ' + (Ngh * 2).toFixed(1) + '×10¹⁰', x + w - 6, pcentro(y + 7, 12, 'Jersey'), 12, K.crema, 'right'); ptx('Xmax', xm + 3, pcentro(y + 3, 10, 'Jersey'), 10, '#ffd040', 'left'); } }; },
};
const duNX = (X) => { const Xm = 750, X0 = 0, L = 70, w = (Xm - X0) / L; return Math.max(0, Math.pow(Math.max(0.001, (X - X0) / (Xm - X0)), w) * Math.exp((Xm - X) / L)); };      // Gaisser y Hillas: el número de partículas frente a la profundidad
// ---------- el cielo, la columna y la partícula que lleva la cascada ----------
function duCielo(m, S, pon) {
  const t = G.t, D = duS(), ent0 = m.e9 === 'entra' ? clamp(m.jt / 0.8, 0, 1) : 1, fin = m.e9 === 'muere' ? clamp(1 - (m.jt - 2.6) / 1.0, 0, 1) : 1, k = ent0 * fin, B = G.jefe, f = B ? B.fase : 1;
  const c = S(pies(0, 0)); for (let i = 0; i < 4; i++) PIN.sombra(c[0], c[1], (LIM.x + 8) * M.PXM * (1.1 - i * 0.18), (LIM.y1 + 8) * M.PXM * M.SE * (1.1 - i * 0.18), 0.3 * k);
  for (const s of D.estrellas) { const p = S(pies(s[0], s[1])), b = (0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + s[2] * 2) + s[2] * 30))) * k; PIN.mancha(p[0], p[1], 2 + 3 * s[2], 2 + 3 * s[2], s[2] > 0.85 ? [1, 0.9, 0.7] : [0.7, 0.8, 1], 0.7 * b, 1.2); }
  const tinte = f === 3 ? DU_HAD : f === 2 ? DU_MU : DU_AZ; for (let i = 0; i < 3; i++) { const a = S(pies(-LIM.x + i * 22 + Math.sin(t * 0.2 + i) * 4, LIM.y1 + 2)); PIN.mancha(a[0], a[1], 220, 60, tinte, 0.05 * k, 1.8); }      // un resplandor alto, del aire que brilla
  duTanquesD(S, pon, k);
}
function duTanquesD(S, pon, k) {
  const D = duS(), t = G.t;
  for (const q of D.tq) { const p = pies(q.x, q.y), s = S(p), l = clamp(1 - (t - q.luz) / 1.2, 0, 1);
    const nuevo = !!M.frames.du_tanque2, ft = nuevo ? (l > 0.15 ? 'du_tanque2l' : 'du_tanque2') : 'du_tanque';      // tanque Auger rehecho, bajo, ancho y color arena, con tapas, panel solar y antena
    PIN.sombra(s[0], s[1] + 2, 30, 11, 0.45 * k); pon({ f: ft, mx: p[0], my: p[1], alto: 40, ex: nuevo ? 1 : 0.8, ey: nuevo ? 1 : 0.8, amb: AMB_S, rs: [16, 6], z: 0, gx: q.x, gy: q.y, orden: p[1], tinte: l > 0 && !nuevo ? [q.col[0], q.col[1], q.col[2], 0.55 * l] : null });
    if (l > 0) { PIN.mancha(s[0], s[1] - 10, 30 * (0.6 + 0.4 * l), 22, q.col, 0.8 * l, 1.6); PIN.anillo(s[0], s[1], 14 + 22 * (1 - l), 2, q.col, l); foco(s[0] + CX, s[1] + CY - 10, 50, q.col, 1.8 * l, 0.6 * l); }
    else PIN.mancha(s[0], s[1] - 15, 3, 3, [0.4, 0.6, 1], 0.6 * k * (0.5 + 0.5 * Math.sin(t * 3 + q.x)), 1.2); }
}
function duColumna(m, S, pon) {
  const t = G.t, B = G.jefe, f = B ? B.fase : 1, col = f === 3 ? DU_HAD : f === 2 ? DU_MU : DU_E; let vis = 1, Rf = m.Rf, base = 0;
  if (m.e9 === 'entra') { vis = clamp((m.jt - 1.9) / 0.8, 0, 1); Rf = DU.Rf[0] * vis; if (vis <= 0) return; }
  if (m.e9 === 'muere') { const u = clamp((m.jt - 0.4) / 2.4, 0, 1); vis = 1 - u; base = u * DU.z0; if (vis <= 0) return; }
  const g = S(pies(m.x, m.y)), late = 0.85 + 0.15 * Math.sin(t * 13);
  PIN.mancha(g[0], g[1], Rf * M.PXM * 1.3, Rf * M.PXM * M.SE * 1.3, col, 0.3 * vis * late, 1.8); PIN.anilloVivo(g[0], g[1], Rf * M.PXM, 1.4, col, 0.55 * vis); PIN.disco(g[0], g[1], Rf * M.PXM * 0.35, BLANCO, 0.12 * vis);      // la huella en el suelo
  for (let i = 0; i < 34; i++) { const z = base + (DU.z0 - base) * Math.pow(i / 34, 1.3), w = (Rf * Math.pow(1 - z / DU.z0, 1.2) + 0.5) * M.PXM, p = S(pies(m.x, m.y, z)), fl = 0.85 + 0.15 * Math.sin(t * 9 + i * 1.7);
    PIN.mancha(p[0], p[1], w, w * 0.45, col, (f === 3 ? 0.24 : 0.17) * vis * fl, 1.4); PIN.mancha(p[0], p[1], 12 + w * 0.15, 10, mezcla(col, BLANCO, 0.6), 0.45 * vis * fl, 1.3); }      // el cono de luz, ancho abajo y estrecho arriba, con su núcleo
  for (let i = 0; i < 14; i++) { const z = base + i * 0.6, p = S(pies(m.x, m.y, z)), w = (f === 3 ? 2.4 : 1.4) * M.PXM * (1 - i / 22), fl = 0.8 + 0.2 * Math.sin(t * 17 + i * 2.3); if (z > DU.z0) break; PIN.mancha(p[0], p[1], w, w * 0.5, col, (f === 3 ? 0.4 : 0.26) * vis * fl, 1.3); }      // el eje de la cascada cerca del suelo, que es lo que se ve
  if (f === 3) { const p = S(pies(m.x, m.y, 1.5)); PIN.lente(p[0], p[1], 50, 5); for (let i = 0; i < 6; i++) { const a = t * 3 + i * 1.05, r = 2.2 * M.PXM, q = [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.5]; PIN.mancha(q[0], q[1], 8, 8, i % 2 ? DU_HAD : [0.85, 0.45, 1], 0.9 * vis, 1.3); } }      // piones y kaones girando en el núcleo
  for (let i = 0; i < 8; i++) { const ang = t * 1.4 + i * 0.785, rr = Rf * 0.6, h = ((t * 7 + i * 3) % 22), w2 = (1 - h / 24), q1 = S(pies(m.x + Math.cos(ang) * rr * w2, m.y + Math.sin(ang) * rr * w2, h)); PIN.mancha(q1[0], q1[1], 9, 9, BLANCO, 0.6 * vis, 1.3); PIN.mancha(q1[0], q1[1], 22, 16, col, 0.3 * vis, 1.6); }
  foco(g[0] + CX, g[1] + CY, Rf * M.PXM * 1.4, col, 1.8 * vis * late, 0.6 * vis);
  if (f === 2 && m.e9 === 'vive') { const R = 4.4 * M.PXM; PIN.anillo(g[0], g[1], R, 4, J3_TINTA, 0.6); PIN.anillo(g[0], g[1], R, 3, DU_MU, 0.85); PIN.disco(g[0], g[1], R, DU_MU, 0.07); for (let i = 0; i < 12; i++) { const an = -Math.PI / 2 + i * 6.283 / 12, q = [g[0] + Math.cos(an) * R, g[1] + Math.sin(an) * R * M.SE]; PIN.mancha(q[0], q[1], i % 3 ? 4 : 7, i % 3 ? 4 : 7, i % 3 ? DU_MU : BLANCO, i % 3 ? 0.6 : 0.95, 1.4); }      // el reloj lento del muon. La aguja blanca va veinte veces más despacio que la del laboratorio
    const an = -Math.PI / 2 + t * 0.25, an2 = -Math.PI / 2 + t * 5; for (const [aa, L, w, c, al] of [[an, 0.85, 7, BLANCO, 0.9], [an2, 0.5, 5, DU_MU, 0.6]]) { const x1 = g[0] + Math.cos(aa) * R * L, y1 = g[1] + Math.sin(aa) * R * L * M.SE; PIN.linea(g[0], g[1], x1, y1, w + 5, J3_TINTA, 0.5, 1); PIN.linea(g[0], g[1], x1, y1, w, c, al, 2.5); PIN.mancha(x1, y1, w * 1.6, w * 1.4, c, al, 1.4); } PIN.disco(g[0], g[1], 7, BLANCO, 0.9);      // dos agujas gordas: la del muon, lenta, y la del laboratorio, veinte veces más rápida
    ktxMundo && ktxMundo('γ ≈ 20', g[0], g[1] + R * M.SE + 12, 0.8); }
}
function duLider(m, S, pon) {
  const t = G.t; let z = 3.4 + 0.3 * Math.sin(t * 2), esc = 1.3, al = 1;
  if (m.e9 === 'entra') { const u = clamp((m.jt - 1.9) / 1.6, 0, 1); if (u <= 0) return; z = 3.4 + 7 * Math.pow(1 - u, 2); esc = 0.8 + 0.5 * u; }
  if (m.e9 === 'muere') { const u = clamp(m.jt / 1.2, 0, 1); esc = 1.3 - 0.9 * u; al = 1 - u; if (u >= 1) return; }
  const B = G.jefe, at = m.st === 'va' && m.barr && t - m.barr.t0 > m.barr.av, f = 'du_lider' + (at ? 'a' : Math.floor(t * 4) % 3), p = pies(m.x, m.y, z), c = S(p);
  PIN.mancha(c[0], c[1] - 30, 70 * esc, 60 * esc, B && B.fase === 3 ? DU_HAD : DU_AZ, 0.4 * al, 1.8); PIN.anillo(c[0], c[1] - 30, 44 * esc, 2, mezcla(DU_AZ, BLANCO, 0.5), 0.35 * al);
  pon({ f, mx: p[0], my: p[1], alto: 84, ex: esc, ey: esc, amb: [0.62, 0.66, 0.9], refl: false, rs: [20, 7], z, gx: m.x, gy: m.y, orden: p[1] + 40, alfa: al, tinte: m.golpe > 0 ? [1, 0.95, 0.8, 0.8 * Math.min(1, m.golpe / 0.09)] : null, luces: [] });
  const g = S(pies(m.x, m.y)); PIN.sombra(g[0], g[1], 30 * esc, 12 * esc, 0.4 * al); foco(c[0] + CX, c[1] + CY - 30, 90, [0.8, 0.9, 1], 1.4 * al, 0.6);
}
// ---------- la entrada: la estrella que cae y se abre en flor ----------
function duEntradaPaso(m, dt) {
  const j = m.jt, W = j3W(), x = m.x, y = m.y;
  if (j > 0.6 && j < 1.85) { const u = (j - 0.6) / 1.25, h = 4.5 + 3.5 * (1 - u); m.estrella = [x - 20 * (1 - u), y + 2 * (1 - u), h, u]; for (let i = 0; i < 3; i++) j3Part(m.estrella[0], m.estrella[1], h, ent(-1, 1), ent(-1, 1), ent(-1, 1), { g: 1, c0: [1, 0.95, 0.8], c1: [1, 0.45, 0.2], vida: 0.6, tam: 3, roza: 1 }); } else m.estrella = null;
  if (j - dt < 1.85 && j >= 1.85) { G.destello = 0.7; j3Golpe(0.7); SON.gamma(x, y); SON.choque(x, y);
    efecto({ k: 'onda', x, y, z: 4.5, r0: 10, r1: 240, dur: 0.6, col: BLANCO, gr: 3 }); for (let i = 0; i < 160; i++) { const a = azar() * 6.283, r = Math.sqrt(azar()) * 9, tv = ent(0.5, 0.9); j3Part(x, y, 4.5, Math.cos(a) * r / tv, Math.sin(a) * r / tv, -4.5 / tv, { g: 0, reb: 0.2, roza: 0.4, vida: tv + 0.6, c0: BLANCO, c1: i % 3 ? DU_E : i % 2 ? DU_MU : DU_HAD, tam: i % 5 ? 1.5 : 2.5, luz: i % 9 ? 0 : 0.5 }); } }
  const D = duS(); if (j > 2.8 && j < 4) for (const q of D.tq) { const tl = 2.85 + Math.hypot(q.x - x, q.y - y) / 22; if (j - dt < tl && j >= tl) { q.luz = G.t; q.col = DU_CH; } }      // los tanques se encienden por orden de llegada. Así se saca la dirección
  if (j - dt < 2.9 && j >= 2.9) { j3Golpe(0.5); efecto({ k: 'onda', x, y, z: 0.3, r0: 10, r1: 300, dur: 0.9, col: DU_E, gr: 3 }); }
  if (j >= 4.8) { m9FinEntrada(m); m.arm = 1; m.sig = G.t + 1.2; m.tFin0 = G.t; m9Radio('One particle up there. | A billion down here.', 'varela'); }
}
function duEntradaD(m, S) {
  const j = m.jt, E = m.estrella;
  if (E) { const p = S(pies(E[0], E[1], E[2])); for (let i = 1; i <= 12; i++) { const q = S(pies(E[0] - 0.9 * i, E[1] + 0.12 * i, E[2] + 0.22 * i)); PIN.mancha(q[0], q[1], 16 - i, 12 - i * 0.8, [1, 0.6, 0.25], 0.5 - i * 0.045, 1.5); }
    PIN.mancha(p[0], p[1], 34, 34, [1, 0.75, 0.4], 0.8, 1.7); PIN.mancha(p[0], p[1], 10, 10, BLANCO, 1, 1.2); PIN.lente(p[0], p[1], 30, 5); foco(p[0] + CX, p[1] + CY, 140, [1, 0.7, 0.4], 2.4, 0.6); }
  if (j > 1.85 && j < 2.7) { const u = (j - 1.85) / 0.85; j3Estrella(S, m.x, m.y, 4.5, 3 * M.PXM, u, DU_E, 12); }
}
// ---------- la muerte: la cascada se agota ----------
function duMuertePaso(m, dt) {
  const j = m.jt, W = j3W();
  if (j - dt < 0.5 && j >= 0.5) { j3Golpe(0.8); G.destello = 0.5; SON.decae(m.x, m.y); j3Chorro(m.x, m.y, 3.4, 60, BLANCO, DU_AZ, 3, 12, 0, 8, 1.4, { tam: 2, luz: 0.3 });
    for (let i = 0; i < 300; i++) { const a = azar() * 6.283, r = Math.pow(azar(), 0.7) * 22; j3Part(m.x + Math.cos(a) * r * 0.15, m.y + Math.sin(a) * r * 0.15, ent(8, 20), Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.5, -ent(16, 26), { g: 4, reb: 0.15, roza: 0.3, vida: ent(4, 6), c0: BLANCO, c1: [0.1, 0.25, 0.6], tam: azar() < 0.2 ? 2.5 : 1.5 }); } }
  if (j > 0.5 && j < 3) { const D = duS(); for (const q of D.tq) { const tl = 0.6 + Math.hypot(q.x - m.x, q.y - m.y) / 14; if (j - dt < tl && j >= tl) { q.luz = G.t; q.col = DU_CH; } } }
  if (j - dt < 2.2 && j >= 2.2) m9Rotulo('EVENT RECONSTRUCTED', '3 × 10¹⁹ eV. About 5 joules in one proton');
  if (j >= m.durMuere) { (m9S().fin = m9S().fin || []).push({ t: 'jefeDucha', t0: G.t }); m9Cierra(m, 'Air shower over'); }
}

// ================= FICHA, PRÁCTICA Y BOT =================
m9Ficha('jefeDucha', { n: 'Air Shower', real: 'Extensive air shower from an ultra high energy cosmic ray', fam: 'Cosmic ray phenomenon', carga: 'Many', masa: 0, masaTxt: 'The primary carries about 3 × 10¹⁹ eV', comp: 'Electrons, photons, muons, pions, kaons and neutrinos', quarks: [],
    vidaReal: 'A few microseconds to cross the sky', siente: 'All three', ataca: 'Sub showers fall where their shadows close. Muons rain. Then the hadronic core sweeps the room.', truco: 'Photon all fight. W on the muons. Gluon only on the hadronic core, the rest has no quarks.',
    datoJuega: false, dato: 'Pierre Auger saw in 1938 that counters hundreds of metres apart clicked together. The observatory with his name covers 3,000 km² of Argentina.', fid: 'Simplificada', fidTxt: 'The three parts, the time dilated muons, the shower maximum and the water tanks are real. The leading particle with a face rides the core as a game body.', cuadro: 'du_lider0', aviso: '',
    practica: { que: ['A cosmic ray hits the air 20 km up and opens a cascade.', 'Billions of particles reach the ground, spread over kilometres.'], ataca: ['Shadows close on the floor where sub showers fall. Step out.', 'Then a wide orange band. The core sweeps along it.'], mata: ['The Photon hurts every part. The W does most to the muons.', 'The Gluon only bites the hadronic core, and does double there.'], fuerza: 0, n: 1, jefe: true, quien: 'varela', sale: () => window.__saca('jefeDucha') } },
  { sala: [['What it is here', 0, 'The boss of level 8. The room goes dark like a night sky. A falling star lights up high, opens like a flower and a column of light comes down. Water tanks on the floor flash blue when particles reach them.'],
      ['Phase one, electromagnetic', 0, 'Five sub showers fall at once around you, each announced by a shadow that closes and sparks that narrow. Electrons come out. The Photon hurts the column. The Gluon shows IMMUNE, there are no quarks here.'],
      ['Phase two, muons', 0, 'Muons fall with a clock that ticks slowly. The W makes them decay and does the most. The Photon works. The Gluon is IMMUNE, muons have no colour.'],
      ['Phase three, hadronic core', 0, 'An orange band crosses the room and the core sweeps along it, 20 if it catches you. Where it stops it drops pions and kaons and the Gluon does double.']],
    rompe: [['What hurts it', 0, 'Phase one, the Photon, the W a little. Phase two, the W most, the Photon too. Phase three, the Gluon double, the Photon and the W.', '*Immune to the Gluon in phases one and two. No quarks there.']],
    real: [['The cascade', 2, 'Each high energy particle makes two lighter ones, again and again, until the energy runs out. The count grows to a maximum, Xmax, then falls. Gaisser and Hillas wrote its shape.'], ['Slow clocks', 3, 'A muon lives 2.2 microseconds at rest. At 99.9 % of light speed its clock runs about 20 times slower, enough to cross 15 km of air.'], ['Water tanks', 2, 'Each Auger tank holds 12 tonnes of water. Fast particles make Cherenkov light in it. Three photomultipliers see it. The arrival times give the direction.']],
    rigor: [['What is real', 0, 'The three parts, the time dilation, the maximum, the tanks in a triangular grid and the energy of 5 joules in one particle.'], ['What the game simplifies', 0, 'A real shower is kilometres wide and lasts microseconds. Here it fits a room and takes a minute. The leading particle with a face is a game body.']] },
  { espin: '—', decae: 'Into the ground, as heat and light', tam: 'Kilometres wide, metres thick', vida: 'Microseconds', observa: null });
J3BOT.jefeDucha = {
  no(m) { return m.e9 !== 'vive'; }, arma(m, d, alG) { return G.jefe && G.jefe.fase === 3 && d < alG + 0.6 && m.st !== 'va' ? 1 : 0; },
  mueve(m, J, vivos, huye, huyeRecta) { if (m.e9 !== 'vive') return [0, 0]; huye(m.x, m.y, 5.5, 7, Math.hypot(J.x - m.x, J.y - m.y) < 3);
    if (m.barr && m.st === 'va') huyeRecta(m.barr.x0, m.barr.y0, m.barr.x1, m.barr.y1, m.barr.w / 2 + 1.6, 12, true);
    return [0, 0]; } };
j3Bot('jefeDucha');
if (typeof CAUSAS !== 'undefined') Object.assign(CAUSAS, { du_sub: ['A sub shower fell on you', 'The shadow closes where it lands. Step out before it fills.'], du_muon: ['A cosmic muon hit you', 'Each one falls on a small blue ring. Keep moving.'], du_barre: ['The hadronic core swept over you', 'The orange band shows its path. Leave it sideways.'], du_toca: ['You stood in the shower core', 'Keep a few metres from the column.'] });
