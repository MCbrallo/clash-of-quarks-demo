'use strict';
// Armas de área. El núcleo común (estado mMA, ayudas, enganches, salida al azar e iconos) vive en armas_melee.js.
// Este archivo carga antes que aquel, así que aquí arriba solo hay datos. El registro va en una microtarea, cuando ya ha corrido el guion entero.
// Todas se lanzan en arco con su retícula en el suelo, que dice dónde caerán y qué abarcan.

const G_AR = 26;      // la gravedad del juego para lo que se lanza, en metros por segundo al cuadrado
const AREA_AR = {
  granada: { fam: 1, rar: 1, n: 'Hadron Shower Launcher', c: 'Shower', corto: 'Lobs a tungsten slug that bounces, then bursts into a shower of particles along its path',
    ficha: 'Lobs a tungsten slug that bounces and bursts into a shower of particles. The shower grows forward, along the way the slug was flying. A third of it is photons.',
    fis: 'A quark particle hitting dense metal knocks out more, and those knock out more. Detectors weigh energy this way. A third ends up as light.',
    lic: 'A real shower starts from one fast particle, not a lobbed slug.', radio: 'We build energy detectors from tungsten. One particle goes in, a whole shower comes out.', quien: 'souto', R: 2.6, alc: 12 },
  coulomb: { fam: 0, rar: 1, n: 'Coulomb Bomb', c: 'Coulomb', corto: 'A cluster of atoms that loses its electrons. Then the bare nuclei blow each other apart',
    ficha: 'Lobs a cluster of atoms. The light electrons leave first. Then the bare nuclei push each other away and fly out faster and faster. Hurts charged things.',
    fis: 'Strip the electrons off a molecule and its nuclei, all positive, push each other apart. This is a Coulomb explosion. X ray lasers cause it in whatever they photograph.',
    lic: 'The real thing is far too fast to see. Here it takes half a second so you can watch it.', radio: 'Varela here. Take the electrons away and every nucleus pushes on every other one. Boom, Coulomb explosion.', quien: 'varela', R: 5.5, alc: 11 },
  decaimiento: { fam: 2, rar: 1, n: 'Decay Cluster', c: 'Decay', corto: 'Scatters unstable nuclei that go off one by one, with no warning and no pattern',
    ficha: 'Lobs unstable nuclei that scatter and go off one by one. No warning and no pattern. Each one has the same chance of going at every instant.',
    fis: 'Radioactive decay is pure chance. A nucleus has the same odds every instant, whatever its age, so the number left halves again and again.',
    lic: 'Each one lasts under a second on average here. Real ones go from microseconds to billions of years. A burst that breaks a charge is a game rule.', radio: 'No timer in there, {n}. Every nucleus has the same chance each instant. That is radioactive decay.', quien: 'souto', R: 3, alc: 11 },
  beta: { fam: 2, rar: 2, soloExcl: 1, n: 'Beta Spectrum Bomb', c: 'Beta', corto: 'A neutron rich core that changes what is beside it and throws electrons of every energy',
    ficha: 'A core with too many neutrons. Its neutrons turn into protons and give off electrons. It changes what is beside it and sprays electrons of every energy. Invisible neutrinos carry off what is missing.',
    fis: 'Beta electrons leave with any energy up to a maximum. In 1930 Pauli guessed an unseen neutrino took the rest. It was finally caught in 1956.',
    lic: 'A real sample this strong would take years. Here it empties in two seconds.', radio: 'Varela here. Every electron comes out with a different energy and some always goes missing. Pauli said an invisible neutrino took it.', quien: 'varela', R: 1.6, alc: 11 },
};
const INST_AR = {
  granada: { fuerza: 1, n: 'Hadron Shower Launcher', d: AREA_AR.granada.corto, cad: 0.85, dano: 60, dispara: 'granada', alcance: 12, patada: 2.6 },
  coulomb: { fuerza: 0, n: 'Coulomb Bomb', d: AREA_AR.coulomb.corto, cad: 1.0, dano: 8, dispara: 'coulomb', alcance: 11, patada: 2.2 },
  decaimiento: { fuerza: 2, n: 'Decay Cluster', d: AREA_AR.decaimiento.corto, cad: 1.2, dano: 38, dispara: 'decaimiento', alcance: 11, patada: 2.4 },
  beta: { fuerza: 2, n: 'Beta Spectrum Bomb', d: AREA_AR.beta.corto, cad: 1.15, dano: 24, dispara: 'beta', alcance: 11, patada: 2.4 },
};
const COL_W = [0.25, 0.35, 0.3], COL_TUNG = [0.72, 0.74, 0.8], COL_ION = [1, 0.48, 0.26], COL_EL = [0.4, 0.7, 1], COL_DEC = [0.75, 0.45, 1], COL_BETA = [0.45, 0.85, 1], COL_NU = [0.85, 0.85, 0.95];
queueMicrotask(() => { try { registraMA(AREA_AR, INST_AR); PASOMA.push(pasoAreaAR); PINTAMA_ANTES.push(pintaSueloAR); PINTAMA.push(pintaAreaAR); Object.assign(DIBUJOMA, DIBUJO_AR); } catch (e) { console.warn('armas_area registro', e); } });

// ---------- el lanzamiento en arco, común a las cuatro ----------
// Sale de la mano a 1,1 m y cae donde apuntas, hasta el alcance. El tiempo de vuelo crece con la distancia.
function destinoAR(J, al) { const A = mMA(), ax = A.E ? A.E.apx : J.x + J.fx * 8, ay = A.E ? A.E.apy : J.y + J.fy * 8, dx = ax - J.x, dy = ay - J.y, d = Math.hypot(dx, dy) || 1, l = Math.min(d, al); const p = dentroMA(J.x + dx / d * l, J.y + dy / d * l); return { x: p[0], y: p[1], d: l }; }
function lanzaAR(J, w, extra) {
  const A = mMA(), F = AREA_AR[w], D = destinoAR(J, F.alc * (w === 'granada' ? J.m.alcG : 1)), x0 = J.x + J.fx * 0.9, y0 = J.y + J.fy * 0.9, z0 = 1.1, T = 0.36 + 0.034 * D.d;
  const s = Object.assign({ k: 'lob', w, x: x0, y: y0, z: z0, vx: (D.x - x0) / T, vy: (D.y - y0) / T, vz: (-z0 + 0.5 * G_AR * T * T) / T, t0: G.t, bot: 0, gira: azarV() * 6, cam: [], fin: false }, extra || {});
  A.tiros.push(s); J.kTiro = J.fuerza; SONAR.lanza(J.x, J.y); return s;
}
function pasoLobAR(s, dt) {
  s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.vz -= G_AR * dt; s.gira += dt * 14; s.cam.push([s.x, s.y, s.z]); if (s.cam.length > 12) s.cam.shift();
  if (Math.abs(s.x) > LIM.x || s.y < LIM.y0 || s.y > LIM.y1) { const p = dentroMA(s.x, s.y); s.x = p[0]; s.y = p[1]; s.vx *= -0.5; s.vy *= -0.5; }
  for (const o of G.objetos) { if (o.fuera) continue; const dx = s.x - o.x, dy = s.y - o.y, d = Math.hypot(dx, dy); if (d < 1.1 && s.z < 2) { s.vx = dx / (d || 1) * Math.hypot(s.vx, s.vy) * 0.5; s.vy = dy / (d || 1) * Math.hypot(s.vx, s.vy) * 0.5; o.golpe = G.t; SONAR.toc(s.x, s.y); } }
  if (s.z <= 0 && s.vz < 0) { s.z = 0; s.bot++; return true; }      // ha tocado el suelo en este paso
  return false;
}

// =====================================================================
// Lanzagranadas de cascada hadrónica. Un trozo de tungsteno que rebota y estalla. La cascada crece hacia delante, en la dirección en que volaba:
// tres trazas, cada una se parte en dos o tres más cortas, y así hasta que no queda energía. Un tercio sale en fotones de piones neutros (amarillos, solo dañan lo cargado).
DISPARA.granada = function (J) { lanzaAR(J, 'granada', { fuse: 1.3, ux: J.fx, uy: J.fy }); };
function pasoGranadaAR(s, dt) {
  const toca = pasoLobAR(s, dt), A = mMA(), ed = G.t - s.t0, v = Math.hypot(s.vx, s.vy); if (v > 0.5) { s.ux = s.vx / v; s.uy = s.vy / v; }
  if (toca) { if (s.bot >= 3) return estallaGranadaAR(s); s.vz = -s.vz * 0.45 + (s.bot === 1 ? 4.2 : 0); s.vx *= 0.6; s.vy *= 0.6; SONAR.toc(s.x, s.y); const p = pies(s.x, s.y, 0); chispas(p[0], p[1], 8, BLANCO, NARANJA, 40, 160, -Math.PI / 2, 1.1, 380, 0.3); A.fx.push({ k: 'imp', x: s.x, y: s.y, z: 0.1, col: NARANJA, tam: 0.45, t0: G.t, dur: 0.18, sem: G.t }); }
  if (s.bot >= 1) for (const m of G.mon) { if (vivoMA(m) && Math.hypot(m.x - s.x, m.y - s.y) < RMA(m) + 0.45 && s.z < 1.6) return estallaGranadaAR(s); }
  if (ed > s.fuse) return estallaGranadaAR(s);
  if (Math.floor(ed / (0.32 - 0.22 * clamp(ed / s.fuse, 0, 1))) !== Math.floor((ed - dt) / (0.32 - 0.22 * clamp(ed / s.fuse, 0, 1)))) SONAR.pita(s.x, s.y);
  return false;
}
function estallaGranadaAR(s) {
  s.fin = true; const A = mMA(), x = s.x, y = s.y, ux = s.ux || 1, uy = s.uy || 0, R = AREA_AR.granada.R, d = INSTRUMENTOS.granada.dano;
  G.parada = Math.max(G.parada, 0.075); tiembla(6); G.destello = Math.max(G.destello, 0.35); SONAR.boom(x, y); if (typeof fxGolpe === 'function') fxGolpe(x, y, { col: NARANJA, f: 3, r: 1.6, z: 0.6, grieta: true, ang: Math.atan2(uy, ux), tiembla: 0, para: 0 });
  // el núcleo de la explosión: lo hecho de quarks, más cerca más daño
  for (const m of G.mon) { if (!vivoMA(m)) continue; const dx = m.x - x, dy = m.y - y, e = Math.hypot(dx, dy); if (e > R + RMA(m)) continue; const k = 1 - 0.45 * clamp(e / R, 0, 1);
    if (!hadronMA(m)) continue; pegaMA(m, 1, d * k, x, y); empujaMA(m, dx / (e || 1), dy / (e || 1), 14 * k); m.atur = Math.max(m.atur || 0, 0.25); }      /* El núcleo de la cascada es fuerte. Solo empuja y aturde a lo que tiene quarks */
  // la cascada: un árbol de trazas que crece hacia delante
  let avisoEM = false; const dado = new Set(), tr = [], rama = (x0, y0, a, L, gen, t0) => { const em = gen > 0 && azar() < 0.34, x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L; tr.push({ x0, y0, x1, y1, t0, gen, em, a, L });
      if (gen < 2) { const n = gen === 0 ? 2 : 2 + (azar() < 0.35 ? 1 : 0); for (let i = 0; i < n; i++) rama(x1, y1, a + (i - (n - 1) / 2) * (0.45 + 0.2 * azar()) + (azar() - 0.5) * 0.2, L * (0.55 + 0.15 * azar()), gen + 1, t0 + 0.06); } };
  const a0 = Math.atan2(uy, ux); for (let i = 0; i < 3; i++) rama(x, y, a0 + (i - 1) * 0.32 + (azar() - 0.5) * 0.15, 3.2 + azar() * 0.8, 0, G.t);
  for (const q of tr) { luegoMA(q.t0 - G.t + 0.02, () => { for (const m of G.mon) { if (!vivoMA(m) || dado.has(m.id + (q.em ? 'g' : 'h'))) continue; if (distSeg(m.x, m.y, q.x0, q.y0, q.x1, q.y1) > RMA(m) + 0.35) continue;
      if (q.em ? cargaMA(m) : hadronMA(m)) { dado.add(m.id + (q.em ? 'g' : 'h')); pegaMA(m, q.em ? 0 : 1, 18, q.x0, q.y0);
        if (q.em && !hadronMA(m) && !avisoEM) { avisoEM = true; texto(m.x, m.y + 2.2, 'hit by the shower light, not the Gluon', FUERZAS[0].col); } } } }); }      /* La parte electromagnética de la cascada. Un leptón cargado solo recibe esto, con el número del Fotón y su aviso */
  A.zonas.push({ k: 'boom', x, y, ux, uy, t0: G.t, tr, R, dur: 1.4 }); A.quemas.push({ x, y, t0: G.t, dur: 5, r: 1.9, col: NARANJA, sem: G.t });
  for (let i = 0; i < 16; i++) { const a = a0 + (azar() - 0.5) * 3.6, v = 5 + azar() * 9; A.restos.push({ x, y, z: 0.6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 4 + azar() * 10, t0: G.t, vida: 1 + azar() * 0.9, c0: [1, 0.85, 0.5], c1: COL_TUNG, tam: 1 + (i % 3 === 0 ? 1 : 0), reb: 0 }); }
  { const p = pies(x, y, 0.5); for (let i = 0; i < 10; i++) G.part.push({ x: p[0] + entV(-14, 14), y: p[1] + entV(-10, 4), vx: entV(-20, 20), vy: entV(-60, -25), g: -14, v: entV(0.9, 1.6), t: 0, c0: [0.55, 0.45, 0.4], c1: [0.08, 0.08, 0.1], tam: 3 }); chispas(p[0], p[1], 30, BLANCO, NARANJA, 120, 420, a0 - 1.57 + 1.57, 1.6, 420, 0.5, 2); }
  return true;
}
function pintaBoomAR(z, t, dtR) {
  const ed = t - z.t0, g = PMA(z.x, z.y, 0), c = PMA(z.x, z.y, 0.8), R = z.R * M.PXM;
  // la bola de fuego: blanca, naranja y roja oscura, que crece y se va a humo
  if (ed < 0.55) { const u = ed / 0.55, e = saleMA(u), k = 1 - u;
    PIN.mancha(c[0], c[1] - 10 * e, R * (0.6 + 0.7 * e), R * (0.5 + 0.55 * e), [0.6, 0.12, 0.04], 0.75 * k, 1.3); PIN.mancha(c[0], c[1] - 6 * e, R * (0.45 + 0.4 * e), R * (0.4 + 0.3 * e), NARANJA, 0.95 * k, 1.5);
    PIN.mancha(c[0], c[1], R * 0.35 * (1 - 0.6 * u), R * 0.3 * (1 - 0.6 * u), [1, 0.92, 0.7], Math.min(1, k * 1.6), 1.4); if (u < 0.15) PIN.disco(c[0], c[1], R * 0.25, BLANCO, 1 - u / 0.15);
    for (let i = 0; i < 7; i++) { const a = h1(i, z.t0) * 6.283, r = R * (0.3 + 0.5 * e) * (0.6 + 0.4 * h1(i, 2)); PIN.mancha(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r * 0.7 - 8 * e, R * 0.3, R * 0.26, [1, 0.45 + 0.2 * h1(i, 5), 0.12], 0.6 * k, 1.5); }
    PIN.anillo(g[0], g[1], R * (0.3 + 1.1 * e), 4 * k + 1, [1, 0.8, 0.5], k); PIN.anillo(g[0], g[1], R * (0.25 + 1.4 * Math.pow(u, 0.6)), 1.5, BLANCO, 0.6 * k);
    if (ed < 0.08) PIN.lente(c[0], c[1], R * 1.2, 10 * (1 - ed / 0.08)); foco(c[0] + CX, c[1] + CY, R * 1.6, NARANJA, 3 * k, k); }
  // las trazas de la cascada, que aparecen generación a generación
  for (const q of z.tr) { const u = (t - q.t0) / 0.07; if (u < 0) continue; const vis = clamp(u, 0, 1), k = clamp(1 - (t - q.t0 - 0.2) / 0.55, 0, 1); if (k <= 0) continue;
    const a = PMA(q.x0, q.y0, 0.7 - q.gen * 0.15), b = PMA(q.x0 + (q.x1 - q.x0) * vis, q.y0 + (q.y1 - q.y0) * vis, 0.7 - (q.gen + 1) * 0.15), w = (3 - q.gen) * 1.6;
    if (q.em) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = (b[0] - a[0]) / L, ey = (b[1] - a[1]) / L; let p0 = a; for (let s = 3; s <= L; s += 3) { const o = Math.sin(s * 0.6 - t * 50) * 3, p = [a[0] + ex * s - ey * o, a[1] + ey * s + ex * o]; PIN.linea(p0[0], p0[1], p[0], p[1], 2.4, AMAR, 0.9 * k, 2.6); p0 = p; } }      // los fotones, en onda
    else { if (typeof fxBanda === 'function') fxBanda(a[0], a[1], b[0], b[1], w * 1.6, [1, 0.5, 0.18], 0.75 * k); else PIN.linea(a[0], a[1], b[0], b[1], w * 2.4, [1, 0.55, 0.2], 0.45 * k, 2.2); PIN.linea(a[0], a[1], b[0], b[1], w * 0.8, [1, 0.9, 0.7], k, 1.3); }
    if (vis < 1) PIN.mancha(b[0], b[1], 9, 8, q.em ? AMAR : NARANJA, 1, 1.4); else if (q.gen === 2) PIN.mancha(b[0], b[1], 6 * k, 5 * k, q.em ? AMAR : [1, 0.6, 0.3], 0.8 * k, 1.5); }
  if (ed > 0.1 && ed < 1.2) rotuloMA('sh' + z.t0, z.x + z.ux * 3, z.y + z.uy * 3 + 2.4, 'hadron shower', [1, 0.7, 0.4]);
}

// =====================================================================
// Bomba de Coulomb. Un racimo de átomos cae. Primero salen los electrones, que pesan dos mil veces menos (destello azul rápido).
// Lo que queda son núcleos desnudos, todos positivos. Cada uno empuja a todos los demás con k q q / r² y el racimo revienta acelerando.
// Se integra de verdad con la fuerza entre cada pareja. Cada núcleo daña lo cargado que toca, más cuanto más deprisa va.
DISPARA.coulomb = function (J) { lanzaAR(J, 'coulomb'); };
const K_COUL = 5.2;
function caeCoulombAR(s) {
  s.fin = true; const A = mMA(), n = 10, ions = [], els = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + azar() * 0.4, r = 0.18 + 0.22 * Math.sqrt(azar()); ions.push({ x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r * 0.9, vx: 0, vy: 0, cam: [], no: {}, z: 0.9 + (azar() - 0.5) * 0.3 }); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + azar() * 0.3; els.push({ x: s.x, y: s.y, ux: Math.cos(a), uy: Math.sin(a), s: 0, no: {} }); }
  A.zonas.push({ k: 'coul', x: s.x, y: s.y, t0: G.t, ions, els, dur: 1.5 }); SONAR.desnuda(s.x, s.y); tiembla(2); G.parada = Math.max(G.parada, 0.03);
}
function pasoCoulAR(z, dt) {
  const ed = G.t - z.t0;
  for (const e of z.els) { if (e.s > 6) continue; const ds = 40 * dt; e.s += ds; e.x += e.ux * ds; e.y += e.uy * ds;
    for (const m of G.mon) { if (!vivoMA(m) || !cargaMA(m) || e.no[m.id]) continue; if (Math.hypot(m.x - e.x, m.y - e.y) < RMA(m) + 0.2) { e.no[m.id] = 1; pegaMA(m, 0, 2, z.x, z.y); } } }
  if (ed < 0.16) return true;
  if (!z.suelta) { z.suelta = true; SONAR.coulomb(z.x, z.y); tiembla(4); G.parada = Math.max(G.parada, 0.05); G.destello = Math.max(G.destello, 0.15); }
  const sub = 4, h = dt / sub;
  for (let it = 0; it < sub; it++) { for (const a of z.ions) { let fx = 0, fy = 0; for (const b of z.ions) { if (a === b) continue; const dx = a.x - b.x, dy = a.y - b.y, r2 = dx * dx + dy * dy + 0.004, r3 = r2 * Math.sqrt(r2); fx += dx / r3; fy += dy / r3; } a.vx += K_COUL * fx * h; a.vy += K_COUL * fy * h; }
    for (const a of z.ions) { a.x += a.vx * h; a.y += a.vy * h; } }
  for (const a of z.ions) { a.cam.push([a.x, a.y]); if (a.cam.length > 9) a.cam.shift(); const v = Math.hypot(a.vx, a.vy);
    if (Math.abs(a.x) > LIM.x || a.y < LIM.y0 || a.y > LIM.y1) a.fuera = true; if (a.fuera) continue;
    for (const m of G.mon) { if (!vivoMA(m) || !cargaMA(m) || a.no[m.id]) continue; if (Math.hypot(m.x - a.x, m.y - a.y) < RMA(m) + 0.3) { a.no[m.id] = 1; if (pegaMA(m, 0, (INSTRUMENTOS.coulomb.dano + 0.24 * v * v) * (jefeMA12(m) ? 0.7 : 1), a.x - a.vx * 0.05, a.y - a.vy * 0.05)) { empujaMA(m, a.vx / (v || 1), a.vy / (v || 1), 0.6 * v); impactoMA(m.x, m.y, 0.9, COL_ION, 0.7, m.id + ed); G.parada = Math.max(G.parada, 0.03); } } } }
  return ed < z.dur;
}
function pintaCoulAR(z, t, dtR) {
  const ed = t - z.t0, c = PMA(z.x, z.y, 0.9), k = clamp(1 - (ed - 1.1) / 0.4, 0, 1);
  // los electrones: rayas azules finas y rapidísimas
  for (const e of z.els) { if (e.s > 6) continue; const a = PMA(z.x + e.ux * Math.max(0, e.s - 1.6), z.y + e.uy * Math.max(0, e.s - 1.6), 0.9), b = PMA(e.x, e.y, 0.9), kk = 1 - e.s / 6; PIN.linea(a[0], a[1], b[0], b[1], 2, COL_EL, kk, 2.4); PIN.punto(b[0], b[1], BLANCO, kk, 2); }
  if (ed < 0.18) { const u = ed / 0.18; PIN.mancha(c[0], c[1], 40 * (0.6 + u), 34 * (0.6 + u), COL_EL, 0.9 * (1 - u), 1.4); PIN.disco(c[0], c[1], 10 * (1 - u), BLANCO, 1); PIN.anillo(c[0], c[1], 6 + 50 * u, 2, COL_EL, 1 - u); foco(c[0] + CX, c[1] + CY, 50, COL_EL, 2 * (1 - u), 0.7); }
  // los núcleos: bolas naranjas con su cruz de carga positiva y la cola que dice que aceleran
  if (ed >= 0.16 && ed < 0.4) { const u = (ed - 0.16) / 0.24; for (let i = 0; i < z.ions.length; i += 2) { const a = z.ions[i], b = z.ions[(i + 3) % z.ions.length], p = PMA(a.x, a.y, a.z), q = PMA(b.x, b.y, b.z); PIN.linea(p[0], p[1], q[0], q[1], 1.2, COL_ION, 0.6 * (1 - u), 1.6, 3, t * 60); } }
  for (const a of z.ions) { if (a.fuera) continue; let p0 = null; for (let i = 0; i < a.cam.length; i++) { const p = PMA(a.cam[i][0], a.cam[i][1], a.z), w = i / a.cam.length; if (p0) PIN.linea(p0[0], p0[1], p[0], p[1], 2 + 7 * w, COL_ION, 0.55 * w * k, 2.4); p0 = p; }
    const p = PMA(a.x, a.y, a.z), v = Math.hypot(a.vx, a.vy), r = 6 + Math.min(4, v * 0.25), sl = Math.hypot(a.vx, a.vy * M.SE) || 1; if (typeof fxCometa === 'function' && v > 1) fxCometa(p[0], p[1], a.vx / sl, -a.vy * M.SE / sl, 8 + v * 2.2, r * 0.7, COL_ION, 0.9 * k, { chispas: 0.25 }); PIN.mancha(p[0], p[1], r * 2, r * 1.8, COL_ION, 0.85 * k, 1.5); PIN.disco(p[0], p[1], r * 0.6, [1, 0.85, 0.65], k);
    PIN.linea(p[0] - 3, p[1], p[0] + 3, p[1], 1.5, BLANCO, k, 1); PIN.linea(p[0], p[1] - 3, p[0], p[1] + 3, 1.5, BLANCO, k, 1); foco(p[0] + CX, p[1] + CY, 14 + v, COL_ION, 0.7 * k, 0.3 * k); }
  if (ed >= 0.16) { const R = Math.max(...z.ions.map(a => Math.hypot(a.x - z.x, a.y - z.y))), g = PMA(z.x, z.y, 0); PIN.anillo(g[0], g[1], R * M.PXM, 2, COL_ION, 0.35 * k); PIN.disco(g[0], g[1], R * M.PXM, COL_ION, 0.05 * k); if (ed < 0.3) PIN.lente(c[0], c[1], 40, 7 * (1 - (ed - 0.16) / 0.14)); }
  if (ed > 0.2 && ed < 1.1) rotuloMA('cl' + z.t0, z.x, z.y + 2.4, ed < 0.45 ? 'electrons gone' : 'Coulomb explosion', COL_ION);
}

// =====================================================================
// Racimo de decaimiento. Caen siete núcleos inestables que se reparten. Cada uno se deshace a su hora, que es pura suerte:
// el tiempo se saca de una exponencial de media 0,75 s, sin memoria. No hay aviso y no brillan más al acercarse, porque no hay reloj dentro.
// Encima, la cuenta de los que quedan baja contra la curva N0 e^(-t/τ). Cada uno revienta con la débil, que toca a todos, neutrino incluido.
const TAU_DEC = 0.75;
DISPARA.decaimiento = function (J) { lanzaAR(J, 'decaimiento'); };
function caeDecaimientoAR(s) {
  s.fin = true; const A = mMA(), n = 7, nucs = [];
  for (let i = 0; i < n; i++) { const a = i / n * 6.283 + azar() * 0.5, r = 1 + azar() * 1.9, p = dentroMA(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r * 0.9); nucs.push({ x0: s.x, y0: s.y, x: p[0], y: p[1], vida: Math.min(3.2, -Math.log(1 - azar() * 0.995) * TAU_DEC), hecho: false, tD: 0, fase: azar() * 6 }); }
  A.zonas.push({ k: 'dec', x: s.x, y: s.y, t0: G.t, nucs, n0: n, dur: 4.4, cae: [] }); SONAR.toc(s.x, s.y); tiembla(1.5); A.fx.push({ k: 'imp', x: s.x, y: s.y, z: 0.2, col: COL_DEC, tam: 0.8, t0: G.t, dur: 0.22, sem: G.t });
}
const T_HOP = 0.28;
function pasoDecAR(z, dt) {
  const ed = G.t - z.t0, A = mMA();
  for (const q of z.nucs) { if (q.hecho || ed < T_HOP + q.vida) continue; q.hecho = true; q.tD = G.t; z.cae.push(ed - T_HOP);
    const R = 1.9; for (const m of G.mon) { if (!vivoMA(m)) continue; const dx = m.x - q.x, dy = m.y - q.y, e = Math.hypot(dx, dy); if (e > R + RMA(m)) continue; if (pegaMA(m, 2, INSTRUMENTOS.decaimiento.dano * (1 - 0.4 * clamp(e / R, 0, 1)), q.x, q.y)) empujaMA(m, dx / (e || 1), dy / (e || 1), 7);      /* Solo empuja lo que la W ha tocado */ if (e < R * 0.6 && hadronMA(m) && typeof corta12 === 'function') corta12(m); }
    efecto({ k: 'impW', x: q.x, y: q.y, z: 0.7, dur: 0.42, r: R }); if (typeof fxGolpe === 'function') fxGolpe(q.x, q.y, { col: COL_DEC, f: 1.6, r: 0.9, z: 0.7, tiembla: 0, para: 0 }); G.parada = Math.max(G.parada, 0.035); tiembla(2.6); SONAR.pop(q.x, q.y);
    const ae = azar() * 6.283, an = ae + Math.PI + (azar() - 0.5) * 1.2; q.e = { a: ae, sg: azar() < 0.5 ? 1 : -1 }; q.nu = { a: an };
    const p = pies(q.x, q.y, 0.7); chispas(p[0], p[1], 14, BLANCO, COL_DEC, 60, 220, 0, Math.PI, 200, 0.35, 2); }
  return ed < z.dur;
}
function pintaDecAR(z, t, dtR) {
  const ed = t - z.t0, kz = clamp(1 - (ed - z.dur + 0.5) / 0.5, 0, 1);
  for (const q of z.nucs) { const hop = clamp(ed / T_HOP, 0, 1), x = q.x0 + (q.x - q.x0) * hop, y = q.y0 + (q.y - q.y0) * hop, zz = 0.5 + 1.6 * 4 * hop * (1 - hop);
    if (!q.hecho) { const g = PMA(x, y, 0), p = PMA(x, y, zz), wob = Math.sin(t * 23 + q.fase) * 1.5, wob2 = Math.cos(t * 17 + q.fase * 2) * 1.5;      // tiemblan igual todo el rato: no hay cuenta atrás
      PIN.sombra(g[0], g[1], 9, 4, 0.4); PIN.mancha(p[0], p[1], 18, 16, COL_DEC, 0.7, 1.5); for (let i = 0; i < 5; i++) { const a = i * 1.257 + t * 2 + q.fase; PIN.mancha(p[0] + Math.cos(a) * (5 + wob) , p[1] + Math.sin(a) * (4 + wob2), 4.5, 4.5, i % 2 ? [1, 0.55, 0.3] : [0.6, 0.62, 0.7], 0.95, 1.3); }
      PIN.anillo(p[0], p[1], 11 + wob, 1.2, [0.9, 0.75, 1], 0.6); foco(p[0] + CX, p[1] + CY, 22, COL_DEC, 0.9, 0.35); }
    else { const u = (t - q.tD) / 0.5; if (u > 1) continue; const k = 1 - u, p = PMA(q.x, q.y, 0.7);
      if (u < 0.12) { PIN.mancha(p[0], p[1], 50, 44, BLANCO, 1 - u / 0.12, 1.3); }
      // lo que sale del decaimiento: un electrón que se curva en el imán y un neutrino que no se ve más que como hueco
      let p0 = p; for (let i = 1; i <= 10; i++) { const s = i / 10 * 2.6 * saleMA(u * 2), a = q.e.a + q.e.sg * s * 0.5, b = PMA(q.x + Math.cos(a) * s, q.y + Math.sin(a) * s, 0.7); PIN.linea(p0[0], p0[1], b[0], b[1], 2.2, COL_EL, k, 2.4); p0 = b; }
      const nb = PMA(q.x + Math.cos(q.nu.a) * 4 * saleMA(u * 2), q.y + Math.sin(q.nu.a) * 4 * saleMA(u * 2), 0.7); PIN.linea(p[0], p[1], nb[0], nb[1], 1.2, COL_NU, 0.5 * k, 1.5, 3, -t * 60); } }
  // la cuenta de los que quedan, en barras, contra la exponencial
  if (ed > T_HOP && kz > 0) { const c = PMA(z.x, z.y, 3.6), W = 64, H = 26, x0 = c[0] - W / 2, y0 = c[1], n0 = z.n0, Tm = 3;
    panelAR(x0 - 6, y0 - H - 6, W + 12, H + 12, 0.75 * kz);
    let q0 = null; for (let i = 0; i <= 20; i++) { const tt = i / 20 * Tm, q = [x0 + i / 20 * W, y0 - H * Math.exp(-tt / TAU_DEC)]; if (q0) PIN.linea(q0[0], q0[1], q[0], q[1], 1.2, [0.9, 0.8, 1], 0.7 * kz, 1.4); q0 = q; }
    const ahora = Math.min(Tm, ed - T_HOP); for (let i = 0; i < 12; i++) { const tt = (i + 0.5) / 12 * Tm; if (tt > ahora) break; const quedan = n0 - z.cae.filter(c2 => c2 <= tt).length, hh = H * quedan / n0; PIN.linea(x0 + (i + 0.5) / 12 * W, y0, x0 + (i + 0.5) / 12 * W, y0 - hh, 3.4, COL_DEC, 0.9 * kz, 1.2); }
    rotuloMA('dc' + z.t0, z.x, z.y + 4.1, (z.n0 - z.cae.length) + ' left', [0.85, 0.7, 1]); }
}

// =====================================================================
// Bomba de espectro beta. Un núcleo con neutrones de más cae y se queda temblando. Al principio cambia de sabor lo que tiene al lado con la débil.
// Luego, durante 1,7 s, escupe electrones uno a uno, cada uno con una energía distinta sacada del espectro beta, √T (1-T)². Llegan tan lejos como su energía.
// Cada electrón va con su neutrino, que se lleva lo que falta y cruza todo sin tocar nada. Al lado, el histograma se va llenando: sale una joroba, nunca una raya.
const T_BETA = [0.3, 2.4], RITMO_BETA = 38;
DISPARA.beta = function (J) { lanzaAR(J, 'beta'); };
function espectroAR() { for (let i = 0; i < 40; i++) { const T = azar(), f = Math.sqrt(T) * (1 - T) * (1 - T); if (azar() * 0.29 < f) return T; } return 0.25; }
const jefeMA12 = (m) => m.t === 'nucleo' || !!(TIPOS[m.t] && TIPOS[m.t].jefe);      
function caeBetaAR(s) { s.fin = true; const A = mMA(); A.zonas.push({ k: 'beta', x: s.x, y: s.y, t0: G.t, fase: 0, es: [], acu: 0, bins: new Array(10).fill(0), dur: T_BETA[1] + 0.9, tEsc: -9 }); SONAR.toc(s.x, s.y); tiembla(1.2); A.fx.push({ k: 'imp', x: s.x, y: s.y, z: 0.2, col: COL_BETA, tam: 0.7, t0: G.t, dur: 0.22, sem: G.t }); }
function pasoBetaAR(z, dt) {
  const ed = G.t - z.t0, A = mMA();
  if (z.fase === 0 && ed >= T_BETA[0]) { z.fase = 1; G.parada = Math.max(G.parada, 0.05); tiembla(3.5); G.destello = Math.max(G.destello, 0.15); SONAR.beta(z.x, z.y);
    for (const m of G.mon.slice()) { if (!vivoMA(m) || !efectoW(m)) continue; if (Math.hypot(m.x - z.x, m.y - z.y) < 1.6 + RMA(m)) transforma(m, { x: z.x, y: z.y }); }
    efecto({ k: 'impW', x: z.x, y: z.y, z: 0.7, dur: 0.5, r: 1.6 }); }
  if (z.fase === 1 && ed < T_BETA[1]) { z.acu += RITMO_BETA * dt;
    while (z.acu >= 1) { z.acu--; const T = espectroAR(), a = azar() * 6.283; z.bins[Math.min(9, Math.floor(T * 10))]++; z.tEsc = G.t;
      z.es.push({ T, a, x: z.x, y: z.y, s: 0, L: 1.8 + 8 * T, v: 9 + 24 * T, sg: azar() < 0.5 ? 1 : -1, no: {}, cam: [], nu: a + Math.PI + (azar() - 0.5) * 1.6, t0: G.t }); SONAR.chispa(z.x, z.y, T); } }
  for (const e of z.es) { if (e.s >= e.L) continue; const ds = e.v * dt; e.s += ds; e.a += e.sg * (1 - e.T) * 1.8 * dt; e.x += Math.cos(e.a) * ds; e.y += Math.sin(e.a) * ds; e.cam.push([e.x, e.y]); if (e.cam.length > 10) e.cam.shift();
    for (const m of G.mon) { if (!vivoMA(m) || !cargaMA(m) || e.no[m.id]) continue; if (Math.hypot(m.x - e.x, m.y - e.y) < RMA(m) + 0.3) { e.no[m.id] = 1; if (pegaMA(m, 0, (44 + 165 * e.T) * (jefeMA12(m) ? 0.03 : 1), e.x, e.y)) { A.fx.push({ k: 'imp', x: m.x, y: m.y, z: 0.9, col: COL_BETA, tam: 0.45 + 0.6 * e.T, t0: G.t, dur: 0.2, sem: m.id + e.t0 }); empujaMA(m, Math.cos(e.a), Math.sin(e.a), 2 + 5 * e.T); if (e.T > 0.45) G.parada = Math.max(G.parada, 0.025); } e.s = Math.max(e.s, e.L - 0.6); } } }
  z.es = z.es.filter(e => e.s < e.L || G.t - e.t0 < e.L / e.v + 0.45);
  return ed < z.dur;
}
function pintaBetaAR(z, t, dtR) {
  const ed = t - z.t0, c = PMA(z.x, z.y, 0.8), g = PMA(z.x, z.y, 0), vivo = ed < T_BETA[1], k = vivo ? 1 : clamp(1 - (ed - T_BETA[1]) / 0.8, 0, 1), R = 1.6 * M.PXM, esc = clamp(1 - (t - z.tEsc) / 0.08, 0, 1);
  // el suelo: luz azul que respira, el borde de la zona con cuerpo y el suelo oscurecido
  if (typeof fxZona === 'function') fxZona(g[0], g[1], R, z.fase ? 1 : ed / T_BETA[0], z.fase ? COL_BETA : VIOL, 0.7 * k, { liso: true }); PIN.mancha(g[0], g[1] - 4, R * 2.4, R * 1.1, COL_BETA, (0.18 + 0.15 * esc) * k, 1.5);
  // el núcleo: protones y neutrones apelotonados que tiemblan, y escupe un destello con cada electrón
  const w = Math.sin(t * 60) * (z.fase ? 1.2 : 2.5 * ed / T_BETA[0]);
  PIN.mancha(c[0] + w, c[1], 22 + 6 * esc, 20 + 6 * esc, z.fase ? COL_BETA : VIOL, 0.7 * k, 1.4);
  for (let i = 0; i < 9; i++) { const a = i * 0.698 + t * 3, r = 7 + 2 * Math.sin(t * 30 + i); PIN.linea(c[0] + Math.cos(a) * r + w, c[1] + Math.sin(a) * r * 0.8, c[0] + Math.cos(a) * r + w + 0.1, c[1] + Math.sin(a) * r * 0.8, 6, i % 3 ? [0.55, 0.58, 0.68] : [1, 0.5, 0.28], k, 1.4); }
  if (esc > 0) { PIN.linea(c[0], c[1], c[0] + 0.1, c[1], 22 * esc, COL_BETA, esc * k, 3); PIN.anillo(c[0], c[1], 8 + 18 * (1 - esc), 2, COL_BETA, esc * k); }
  if (z.fase && ed - T_BETA[0] < 0.3) { const e = (ed - T_BETA[0]) / 0.3; PIN.mancha(c[0], c[1], 70 * (0.5 + e), 60 * (0.5 + e), [0.7, 0.85, 1], 1 - e, 1.4); PIN.anillo(c[0], c[1], 10 + 90 * e, 3 * (1 - e) + 1, COL_BETA, 1 - e); if (e < 0.25) PIN.lente(c[0], c[1], 50, 8); }
  foco(c[0] + CX, c[1] + CY, 50 + 20 * esc, COL_BETA, (1.2 + 1.5 * esc) * k, 0.6 * k);
  // los electrones: cometas con estela, más largos y gordos cuanta más energía. Y su neutrino, punteado y frío, que no toca nada
  for (const e of z.es) { const fade = e.s >= e.L ? clamp(1 - (t - e.t0 - e.L / e.v) / 0.4, 0, 1) : 1; if (fade <= 0) continue;
    let p0 = null; for (let i = 0; i < e.cam.length; i++) { const p = PMA(e.cam[i][0], e.cam[i][1], 0.8), ww = i / e.cam.length; if (p0 && typeof fxBanda === 'function') fxBanda(p0[0], p0[1], p[0], p[1], (1.5 + 3 * e.T) * ww + 0.5, COL_BETA, 0.6 * ww * fade); p0 = p; }
    const H = PMA(e.x, e.y, 0.8), cu = Math.cos(e.a), su = -Math.sin(e.a) * M.SE, sl = Math.hypot(cu, su) || 1; if (typeof fxCometa === 'function' && e.s < e.L) fxCometa(H[0], H[1], cu / sl, su / sl, 18 + 40 * e.T, 3 + 5 * e.T, COL_BETA, fade, { chispas: 0.5 }); else PIN.mancha(H[0], H[1], 6, 6, COL_BETA, 0.6 * fade, 1.5);
    const un = Math.min(1, (t - e.t0) / 0.25), ln = un * (3 + 11 * (1 - e.T)), nb = PMA(z.x + Math.cos(e.nu) * ln, z.y + Math.sin(e.nu) * ln, 0.8), na = PMA(z.x + Math.cos(e.nu) * ln * 0.6, z.y + Math.sin(e.nu) * ln * 0.6, 0.8); if (un < 1 || t - e.t0 < 0.6) PIN.linea(na[0], na[1], nb[0], nb[1], 1.5, COL_NU, 0.35 * fade, 1.5, 2, -t * 80); }
  // el histograma, en el suelo al lado de la zona: se va llenando electrón a electrón. La raya amarilla es Q, el tope
  const tot = z.bins.reduce((a, b) => a + b, 0); if (tot > 0 && k > 0) { const b = PMA(z.x, z.y - 3.4, 0), W = 80, H = 30, x0 = b[0] - W / 2, y0 = b[1] + 10, mx = Math.max(...z.bins, 1), nb = z.bins.length;
    panelAR(x0 - 7, y0 - H - 7, W + 14, H + 14, 0.7 * k);
    for (let i = 0; i < nb; i++) { const hh = H * z.bins[i] / mx; if (hh > 0.5) PIN.linea(x0 + (i + 0.5) * W / nb, y0, x0 + (i + 0.5) * W / nb, y0 - hh, W / nb - 2.5, COL_BETA, 0.9 * k, 1.1); }
    let q0 = null; for (let i = 0; i <= 20; i++) { const T = i / 20, q = [x0 + T * W, y0 - H * Math.sqrt(T) * (1 - T) * (1 - T) / 0.286]; if (q0) PIN.linea(q0[0], q0[1], q[0], q[1], 1.5, [0.85, 0.95, 1], 0.7 * k, 1.4); q0 = q; }
    PIN.linea(x0 + W, y0 + 3, x0 + W, y0 - H - 3, 2, AMAR, 0.9 * k, 1.4); }
}

// ---------- el paso y el pintor de todo lo de área ----------
function pasoAreaAR(dt, E, A, J) {
  for (const s of A.tiros) { if (s.k !== 'lob' || s.fin) continue;
    if (s.w === 'granada') pasoGranadaAR(s, dt);
    else if (pasoLobAR(s, dt)) { if (s.w === 'coulomb') caeCoulombAR(s); else if (s.w === 'decaimiento') caeDecaimientoAR(s); else if (s.w === 'beta') caeBetaAR(s); } }
  A.zonas = A.zonas.filter(z => z.k === 'boom' ? G.t - z.t0 < z.dur : z.k === 'coul' ? pasoCoulAR(z, dt) : z.k === 'dec' ? pasoDecAR(z, dt) : z.k === 'beta' ? pasoBetaAR(z, dt) : false);
  // los restos: trozos con gravedad, rebote y rozamiento
  for (const r of A.restos) { r.vz -= G_AR * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; if (r.z < 0) { r.z = 0; if (r.vz < -2) { r.vz = -r.vz * 0.38; r.reb++; } else r.vz = 0; r.vx *= 0.6; r.vy *= 0.6; } }
  A.restos = A.restos.filter(r => G.t - r.t0 < r.vida); A.quemas = A.quemas.filter(q => G.t - q.t0 < q.dur);
}
function pintaSueloAR(J, t, dtR, A) {
  // las quemaduras del cristal: un ovalo oscuro con brasas que se enfrían
  for (const q of A.quemas) { const u = (t - q.t0) / q.dur, k = 1 - u, g = PMA(q.x, q.y, 0), R = q.r * M.PXM; PIN.sombra(g[0], g[1], R, R * M.SE, 0.55 * k);
    PIN.anillo(g[0], g[1], R * 0.85, 2, q.col, 0.35 * k * k); for (let i = 0; i < 9; i++) { const a = h1(i, q.sem) * 6.283, r = R * 0.8 * Math.sqrt(h1(i, q.sem + 1)), fl = 0.6 + 0.4 * Math.sin(t * 9 + i * 2); PIN.punto(g[0] + Math.cos(a) * r, g[1] + Math.sin(a) * r * M.SE, mezcla([1, 0.85, 0.4], [0.6, 0.15, 0.05], u), k * fl, 2); } }
  // la retícula: dónde caerá y qué abarca, con el arco punteado
  const id = J.inst[J.fuerza], F = AREA_AR[id]; if (!F || G.fin) return; const D = destinoAR(J, F.alc * (id === 'granada' ? J.m.alcG : 1)), col = FAM_COL[F.fam], g = PMA(D.x, D.y, 0), R = F.R * M.PXM, b = 0.5 + 0.5 * Math.sin(t * 5);
  const listo = clamp(1 - Math.max(0, J.cd) / Math.max(0.1, J.cad || 1), 0, 1); if (typeof fxZona === 'function') fxZona(g[0], g[1], R, J.fuerza === F.fam ? listo : 0, col, 0.55); else PIN.anillo(g[0], g[1], R, 1.5, col, 0.35 + 0.15 * b, true); PIN.anillo(g[0], g[1], 6, 1.5, col, 0.7);
  const x0 = J.x + J.fx * 0.9, y0 = J.y + J.fy * 0.9, T = 0.36 + 0.034 * D.d, vz = (-1.1 + 0.5 * G_AR * T * T) / T; let p0 = null;
  for (let i = 0; i <= 14; i++) { const u = i / 14, tt = u * T, p = PMA(x0 + (D.x - x0) * u, y0 + (D.y - y0) * u, 1.1 + vz * tt - 0.5 * G_AR * tt * tt); if (p0 && i % 2) PIN.linea(p0[0], p0[1], p[0], p[1], 1.2, col, 0.4, 1.5); p0 = p; }
}
function pintaAreaAR(J, t, dtR, A) {
  for (const z of A.zonas) { if (z.k === 'boom') pintaBoomAR(z, t, dtR); else if (z.k === 'coul') pintaCoulAR(z, t, dtR); else if (z.k === 'dec') pintaDecAR(z, t, dtR); else if (z.k === 'beta') pintaBetaAR(z, t, dtR); }
  for (const r of A.restos) { const u = (t - r.t0) / r.vida, p = PMA(r.x, r.y, r.z), col = mezcla(r.c0, r.c1, Math.min(1, u * 1.6)), k = 1 - Math.max(0, (u - 0.7) / 0.3);
    PIN.mancha(p[0], p[1], 3 + 2 * r.tam, 3 + 2 * r.tam, col, 0.8 * k, 1.5); PIN.punto(p[0], p[1], mezcla(col, BLANCO, 0.4), k, r.tam + 1); if (r.z > 0.05) { const g = PMA(r.x, r.y, 0); PIN.sombra(g[0], g[1], 3, 1.5, 0.3 * k); } }
  // lo que vuela
  for (const s of A.tiros) { if (s.k !== 'lob' || s.fin) continue; const p = PMA(s.x, s.y, s.z), g = PMA(s.x, s.y, 0), alt = clamp(s.z / 4, 0, 1);
    PIN.sombra(g[0], g[1], 8 - 3 * alt, 3.5 - 1.5 * alt, 0.5 - 0.25 * alt);
    let q0 = null; for (let i = 0; i < s.cam.length; i++) { const q = PMA(s.cam[i][0], s.cam[i][1], s.cam[i][2]), w = i / s.cam.length; if (q0) PIN.linea(q0[0], q0[1], q[0], q[1], 1 + 3 * w, FAM_COL[AREA_AR[s.w].fam], 0.35 * w, 2); q0 = q; }
    if (s.w === 'granada') { const ed = t - s.t0, c = Math.cos(s.gira), sn = Math.sin(s.gira), L = 7, pr = 0.32 - 0.22 * clamp(ed / s.fuse, 0, 1), on = (ed % pr) < pr * 0.4;
      PIN.linea(p[0] - c * L, p[1] - sn * L * 0.6, p[0] + c * L, p[1] + sn * L * 0.6, 7, [0.45, 0.47, 0.52], 1, 1); PIN.linea(p[0] - c * L, p[1] - sn * L * 0.6, p[0] + c * L, p[1] + sn * L * 0.6, 2.5, [0.85, 0.87, 0.92], 1, 1);
      PIN.mancha(p[0] + c * L, p[1] + sn * L * 0.6, 6, 6, NARANJA, 0.8, 1.6); if (on) { PIN.mancha(p[0], p[1], 14, 14, [1, 0.25, 0.2], 0.9, 1.6); PIN.punto(p[0], p[1], BLANCO, 1, 2); foco(p[0] + CX, p[1] + CY, 16, [1, 0.3, 0.2], 1, 0.3); } }
    else if (s.w === 'coulomb') { PIN.mancha(p[0], p[1], 16, 14, COL_EL, 0.55, 1.6); for (let i = 0; i < 6; i++) { const a = s.gira + i * 1.047; PIN.mancha(p[0] + Math.cos(a) * 4, p[1] + Math.sin(a) * 3.2, 3.5, 3.5, COL_ION, 1, 1.3); } PIN.anillo(p[0], p[1], 9, 1, [0.7, 0.85, 1], 0.6); foco(p[0] + CX, p[1] + CY, 18, COL_EL, 0.8, 0.3); }
    else if (s.w === 'decaimiento') { PIN.mancha(p[0], p[1], 18, 16, COL_DEC, 0.7, 1.5); for (let i = 0; i < 7; i++) { const a = s.gira * 0.7 + i * 0.898; PIN.mancha(p[0] + Math.cos(a) * 5, p[1] + Math.sin(a) * 4, 3.5, 3.5, COL_DEC, 1, 1.3); } PIN.disco(p[0], p[1], 3, BLANCO, 1); }
    else if (s.w === 'beta') { PIN.mancha(p[0], p[1], 16, 14, VIOL, 0.6, 1.5); for (let i = 0; i < 8; i++) { const a = s.gira + i * 0.785; PIN.mancha(p[0] + Math.cos(a) * 4.5, p[1] + Math.sin(a) * 3.6, 3, 3, i % 3 ? [0.62, 0.64, 0.72] : [1, 0.55, 0.3], 1, 1.3); } PIN.disco(p[0], p[1], 2.5, BLANCO, 1); } }
}

// ---------- sonido ----------
const SONAR = {
  lanza: (x, y) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.08, vol: 0.25, f: [600, 200], tipo: 'lowpass', pan: p }); S.tono({ f: [180, 90], dur: 0.12, vol: 0.2, pan: p }); }),
  toc: (x, y) => sonMA(S => { if (!S.puede('toc11', 0.05)) return; const p = S.pan(x, y); S.tono({ f: [900, 700], dur: 0.06, tipo: 'square', vol: 0.04, lp: [3000, 1200], pan: p }); S.tono({ f: [200, 90], dur: 0.08, vol: 0.18, pan: p }); }),
  pita: (x, y) => sonMA(S => { const p = S.pan(x, y); S.tono({ f: [1800, 1800], dur: 0.04, tipo: 'square', vol: 0.025, pan: p }); }),
  boom: (x, y) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.8, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [80, 22], dur: 0.9, vol: 0.9, pan: p }); S.ruido({ dur: 1.2, vol: 0.55, f: [2400, 80], tipo: 'lowpass', pan: p, rev: 0.6 }); S.granos(8, 0.6, 0.25, 500, 3000, p, 0.4); }),
  desnuda: (x, y) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.15, vol: 0.3, f: [4000, 9000], q: 2, pan: p }); S.zap(0.15, 0.08, 6000, 2000, p, 0.3); }),
  coulomb: (x, y) => sonMA(S => { const p = S.pan(x, y); S.tono({ f: [60, 240], dur: 0.5, tipo: 'sawtooth', vol: 0.18, lp: [400, 3000], pan: p }); S.ruido({ dur: 0.5, vol: 0.35, f: [500, 4000], q: 1.2, pan: p, rev: 0.5 }); S.tono({ f: [120, 40], dur: 0.3, vol: 0.5, pan: p }); }),
  pop: (x, y) => sonMA(S => { if (!S.puede('pop11', 0.03)) return; const p = S.pan(x, y); S.tono({ f: [700, 180], dur: 0.18, vol: 0.12, pan: p, rev: 0.5 }); S.tono({ f: [110, 50], dur: 0.2, vol: 0.35, pan: p }); S.ruido({ dur: 0.15, vol: 0.2, f: [3000, 600], q: 1.4, pan: p }); }),
  chispa: (x, y, T) => sonMA(S => { if (!S.puede('bch11', 0.04)) return; const p = S.pan(x, y); S.tono({ f: [1400 + 2400 * T, 600 + 900 * T], dur: 0.05, tipo: 'triangle', vol: 0.03, pan: p }); }),
  beta: (x, y) => sonMA(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.6, f: [9000, 7000], tipo: 'highpass', pan: p }); S.tono({ f: [90, 30], dur: 0.6, vol: 0.6, pan: p }); [523, 659, 784, 1046].forEach((f, i) => S.tono({ f: [f * 2, f], dur: 0.4, vol: 0.03, ret: i * 0.03, pan: p, rev: 0.7 })); S.granos(10, 0.5, 0.15, 1200, 6000, p, 0.4); }),
};

// ---------- iconos ----------
const DIBUJO_AR = {
  granada(q) { base11g(q); brilla11g(q, 34, 22, 18, 'rgba(255,150,60,0.7)'); ic11g(q, (c) => c.ellipse(24, 30, 13, 8, -0.5, 0, 6.2832), '#6e7684', '#4a5160', '#c9ced8'); ic11g(q, (c) => c.ellipse(15, 36, 4, 5, -0.5, 0, 6.2832), '#3a404c', null, null);
    for (const [a, l, col] of [[-0.9, 16, '#ffb070'], [-0.5, 18, '#ffd84a'], [-0.1, 14, '#ffb070'], [-0.7, 10, '#ffd84a']]) { q.strokeStyle = col; q.lineWidth = 2; q.beginPath(); q.moveTo(34, 24); q.lineTo(34 + Math.cos(a) * l, 24 + Math.sin(a) * l); q.stroke(); } q.fillStyle = '#ff4a3a'; q.beginPath(); q.arc(24, 30, 2.2, 0, 6.2832); q.fill(); },
  coulomb(q) { base11g(q); brilla11g(q, 28, 28, 22, 'rgba(255,140,80,0.6)'); for (let i = 0; i < 7; i++) { const a = i * 0.898, r = i ? 13 : 0, x = 28 + Math.cos(a) * r, y = 27 + Math.sin(a) * r * 0.85; q.strokeStyle = 'rgba(255,170,110,0.8)'; q.lineWidth = 1.5; if (i) { q.beginPath(); q.moveTo(28 + Math.cos(a) * 5, 27 + Math.sin(a) * 4); q.lineTo(x, y); q.stroke(); } ic11g(q, (c) => c.arc(x, y, 4.5, 0, 6.2832), '#ff7a3a', '#b8401a', '#ffd9a0'); q.fillStyle = '#fff'; q.fillRect(x - 2, y - 0.5, 4, 1); q.fillRect(x - 0.5, y - 2, 1, 4); } for (let i = 0; i < 5; i++) { const a = i * 1.257 + 0.3; q.fillStyle = '#9fd6ff'; q.beginPath(); q.arc(28 + Math.cos(a) * 23, 27 + Math.sin(a) * 19, 1.6, 0, 6.2832); q.fill(); } },
  decaimiento(q) { base11g(q); brilla11g(q, 28, 28, 22, 'rgba(190,120,255,0.6)'); for (const [x, y] of [[16, 22], [30, 18], [42, 26], [22, 36], [36, 38]]) ic11g(q, (c) => c.arc(x, y, 5, 0, 6.2832), '#9a6ad6', '#5a3a8a', '#e0c8ff');
    q.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 5; i++) q.fillRect(8 + i * 8, 52 - 18 * Math.exp(-i * 0.6), 5, 18 * Math.exp(-i * 0.6)); },
  beta(q) { base11g(q); brilla11g(q, 28, 30, 20, 'rgba(120,220,255,0.6)'); ic11g(q, (c) => c.arc(28, 30, 7, 0, 6.2832), '#7d8894', '#4a5160', '#d0d6e0');
    for (let i = 0; i < 8; i++) { const a = i * 0.785, l = 8 + (i * 5) % 14; q.strokeStyle = '#7fdcff'; q.lineWidth = 2; q.beginPath(); q.moveTo(28 + Math.cos(a) * 8, 30 + Math.sin(a) * 8); q.lineTo(28 + Math.cos(a) * (8 + l), 30 + Math.sin(a) * (8 + l)); q.stroke(); }
    q.strokeStyle = 'rgba(230,230,255,0.6)'; q.setLineDash([2, 2]); q.lineWidth = 1; q.beginPath(); q.moveTo(28, 30); q.lineTo(4, 6); q.stroke(); q.setLineDash([]); },
};
function base11g(q) { if (typeof baseMA === 'function') baseMA(q); }
function ic11g(q, f, a, b, c) { icMA(q, f, a, b, c); }
function brilla11g(q, x, y, r, col) { brillaMA(q, x, y, r, col); }

// Un panel oscuro detrás de una gráfica. Las líneas suman luz, así que lo oscuro se hace con sombras ovaladas en fila.
function panelAR(x, y, w, h, al) { const n = Math.max(2, Math.ceil(w / h)); for (let i = 0; i < n; i++) PIN.sombra(x + (i + 0.5) * w / n, y + h / 2, w / n * 0.75, h * 0.6, al); }
