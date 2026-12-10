// El Mensajero, élite del nivel 8.
// El neutrino KM3-230213A. El 13 de febrero de 2023 el detector ARCA de KM3NeT, a 3450 m bajo el Mediterráneo, vio un muon que cruzaba
// el detector casi en horizontal. Venía de un neutrino de unos 220 PeV, el más energético jamás visto. Nature 638, 376 (2025). Nadie sabe de dónde vino.
// En la sala. Un fantasma enorme de cristal con estela azul. La sala se llena de esferas de cristal colgadas de hilos, como los módulos del
// detector. Cruza tres veces, desde tres direcciones, a la luz del juego (C_LUZ). Antes de cada paso las esferas de su línea se encienden en cadena.
// Al pasar deja un pasillo de luz Cherenkov que pega fuerte y las esferas que barre el cono de 41 grados se encienden de azul.
// Fotón y Gluon lo atraviesan. Solo una W en el instante del paso lo atrapa. Es la corriente cargada de verdad: el neutrino cambia un W con
// un núcleo y sale un muon. Ese muon gigante sí se pelea. Si fallas las tres pasadas se escapa sin premio.
'use strict';
const MS = {
  tramo: 33,               // metros de cada pasada como mucho. A la luz del juego (34 m/s) cruza en menos de un segundo
  aviso: 1.75,             // segundos de cadena de esferas antes de cada paso
  hueco: [1.5, 0.55],      // tras la primera y tras la segunda. La tercera llega con las esferas aún encendidas (momento épico)
  ancho: 1.35,             // medio ancho del pasillo Cherenkov, en metros
  dano: 24, danoResto: 12, // daño alto al paso y lo que pica el pasillo mientras brilla
  resto: 0.6,              // segundos que brilla el pasillo después del paso
  capt: 0.55,              // metros de más alrededor de la explosión de la W para atraparlo
  cher: Math.acos(1 / 1.33),      // 41,2 grados, el ángulo de Cherenkov en agua (cos θ = 1/n)
  AZUL: [0.32, 0.62, 1], HIELO: [0.72, 0.9, 1], CHER: [0.25, 0.55, 1], VIOL: [0.72, 0.5, 1], NARANJA: [1, 0.6, 0.25],
  // el muon gigante
  muHp: 950, muVida: 42, carga: { aviso: 0.85, v: 21, L: 17, dano: 22 }, ducha: { aviso: 1.05, r: 2.2, dano: 16 }, trazaDano: 8, escala: 2.2,
};
// ======================= la red de esferas (los módulos ópticos) =======================
// 45 hilos verticales con tres esferas cada uno. Cada esfera tiene su luz L, que se apaga sola. El aviso las enciende en cadena a lo largo
// de la línea del próximo paso. Al paso, se encienden las que barre el cono de Cherenkov que deja detrás.
function mensRed() {
  const R = { dom: [], hilos: [], t0: G.t, fin: 0, pasillos: [], duchas: [], trazas: [] }; let i = 0;
  for (let gx = -24; gx <= 24.1; gx += 8) for (let gy = -12; gy <= 12.1; gy += 6) { const x = gx + Math.sin(i * 2.3) * 0.8, y = gy + Math.cos(i * 1.7) * 0.7; R.hilos.push({ x, y, h: 4.5 + (i % 3) * 0.2, fase: i * 0.9 }); for (const z of [1.0, 2.3, 3.6]) R.dom.push({ x, y, z, L: 0, A: 0, col: 0 }); i++; }
  return R;
}
const mensR = () => G.mens;
function mensRedPaso(dt) {
  const R = mensR(); if (!R) return; const tau = R.lento ? 1.5 : 0.55;
  for (const d of R.dom) { d.L *= Math.exp(-dt / tau); d.A *= Math.exp(-dt / 0.35); }
  R.pasillos = R.pasillos.filter(p => G.t - p.t1 < MS.resto + 0.5); R.trazas = R.trazas.filter(p => G.t - p.t1 < 1.6); R.duchas = R.duchas.filter(q => G.t - q.t0 < q.dur + 0.6);
}
// la cadena del aviso: se enciende cada esfera cerca de la línea cuando la mecha llega a su altura
function mensCadena(P, u) {
  const R = mensR(); for (const d of R.dom) { const sx = (d.x - P.x0) * P.ux + (d.y - P.y0) * P.uy, la = Math.abs((d.x - P.x0) * -P.uy + (d.y - P.y0) * P.ux); if (la > 3.6 || sx < -1 || sx > P.L + 1) continue;
    if (sx / P.L <= u) d.A = Math.max(d.A, 0.85 * (1 - la / 4.5)); }
}
// el cono de Cherenkov: detrás de la cabeza, a 41 grados. Lo que queda dentro y a menos de 8 m se enciende
function mensCono(hx, hy, ux, uy) {
  const R = mensR(), tg = Math.tan(MS.cher); for (const d of R.dom) { const dx = d.x - hx, dy = d.y - hy, s = -(dx * ux + dy * uy), la = Math.abs(dx * -uy + dy * ux); if (s < 0 || s > 14 || la > 8) continue; if (la <= s * tg + 0.6) d.L = Math.max(d.L, 1 - la / 10); }
}

// ======================= el fantasma en la sala =======================
m9Tipo('mensajero', { hp: 9999, r: 1.4, vel: 0, rs: [0, 0], q: 0, alto: 96 }, [0, 0, 0]);
m9Tipo('mensajeroMu', { hp: MS.muHp, r: 1.45, vel: 2.1, rs: [40, 12], q: 0, alto: 92 }, [1.5, 0, 1]);
if (typeof FICHAS !== 'undefined' && !FICHAS.mensajero) FICHAS.mensajero = { n: 'The Messenger', real: 'Ultra high energy neutrino KM3-230213A', spr: 'mens', cuadro: 'mens15_v90_p0' };      /* para que el cuaderno lo cuente (principal.js mira FICHAS) */
const mensFr = (k) => M.frames && M.frames[k] ? k : null;
// La pasada k. Pasa por donde estás cuando empieza el aviso. La primera de lado, la segunda de arriba abajo y la tercera en diagonal, por encima de ti
function mensPasada(m, k) {
  const J = G.J, s = azar() < 0.5 ? 1 : -1, a = k === 0 ? (s > 0 ? 0 : Math.PI) + ent(-0.15, 0.15) : k === 1 ? s * (Math.PI / 2) + ent(-0.3, 0.3) : (azar() < 0.5 ? 1 : -1) * (azar() < 0.5 ? Math.PI / 4 : 3 * Math.PI / 4) + ent(-0.12, 0.12);
  const ux = Math.cos(a), uy = Math.sin(a), off = k === 2 ? 0 : ent(-1.2, 1.2), cx = J.x - uy * off, cy = J.y + ux * off;
  // el tramo dentro de la sala, centrado en ti, de MS.tramo como mucho
  let s0 = -MS.tramo / 2, s1 = MS.tramo / 2; const corta = (p, u, lo, hi) => { if (Math.abs(u) < 1e-6) return; let a0 = (lo - p) / u, a1 = (hi - p) / u; if (a0 > a1) [a0, a1] = [a1, a0]; s0 = Math.max(s0, a0); s1 = Math.min(s1, a1); };
  corta(cx, ux, -LIM.x + 0.5, LIM.x - 0.5); corta(cy, uy, LIM.y0 + 0.5, LIM.y1 - 0.5);
  return { k, ux, uy, x0: cx + ux * s0, y0: cy + uy * s0, x1: cx + ux * s1, y1: cy + uy * s1, L: s1 - s0, t0: G.t, dur: (s1 - s0) / C_LUZ, hecho: false };
}
// ¿Está libre la radio? Nadie hablando ni esperando turno
function mensRadioLibre() { const UI = typeof window !== 'undefined' && window.__coq && window.__coq.ui; if (!UI) return true; return !(UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur) || UI.radioCola && UI.radioCola.length); }
function mensEntra() {
  const J = G.J; G.mens = mensRed(); const e = G.estres; G.estres = true; const m = engendra('mensajero', J.x, J.y); G.estres = e;
  Object.assign(m, { fase: 'red', q: 0, sale: true, z: 30, n: 0, pips: [0, 0, 0], hist: [], eliteSigue: true });
  m12Fin({ t: 'mensajero', x: 0, y: 0, dur: 1e9, red: true });      // la red y los pasillos se pintan desde aquí, sea cual sea el monstruo
  m9Radio('Two hundred and twenty PeV. Only the W can stop it.', 'varela', 5.5);      /* Más corta, para que la de Souto llegue a la primera pasada */
  return m;
}
// Lo atrapa la W: corriente cargada. El neutrino cambia un W con un núcleo, sale un muon y un chorro de hadrones
function mensAtrapa(m, x, y) {
  if (m.fase !== 'pasa') return false; const P = m.P; m.fase = 'atrapa'; m.q = 0; m.x = x; m.y = y; m.ux = P.ux; m.uy = P.uy; m.pips[P.k] = 2; P.hecho = true;
  G.parada = Math.max(G.parada, 0.14); tiembla(7); G.destello = Math.max(G.destello, 0.7); SON.cambia && SON.cambia(x, y); SON.choque && SON.choque(x, y);
  efecto({ k: 'onda', x, y, z: 1.2, r0: 10, r1: 160, dur: 0.6, col: MS.VIOL, gr: 4 }); efecto({ k: 'w', x, y, t0: G.t, dur: 1 }); m12Golpe(x, y, { col: MS.VIOL, r: 1.6, f: 3, z: 1.4 });
  texto(x, y + 4.2, 'Caught. νμ N → μ X', MS.VIOL); G.cambiados.mensajero = (G.cambiados.mensajero || 0) + 1; G.cambios++; mide('mensajero');
  const R = mensR(); R.lento = false; R.atrapa = { x, y, t0: G.t }; R.duchas.push({ x, y, t0: G.t, dur: 0.7, r: 3.2, col: MS.NARANJA, dano: 0, hecho: true, hadron: true });
  return true;
}
M9.mensajero = {
  frame0: 'mens15_v90_p0',
  paso(m, dt) {
    const t = G.t, J = G.J, R = mensR(); mensRedPaso(dt); m.q += dt;
    if (m.fase !== 'atrapa') { m.hp = 9999; m.golpe = 0; }      // nada le hace daño. Un neutrino cruza la Tierra sin tocar nada
    if (m.fase === 'red') { if (m.q > 1.6 && (m.q > 6 || mensRadioLibre())) { m.fase = 'aviso'; m.q = 0; m.P = mensPasada(m, 0); } return; }      /* La primera cadena espera a que Varela acabe, así Souto habla durante la pasada de aprender y no en la segunda */
    if (m.fase === 'aviso') { const P = m.P, u = m.q / MS.aviso; mensCadena(P, u); m.x = P.x0; m.y = P.y0;
      if (P.k === 0 && m.q > 0.4 && !m.dichoS) { m.dichoS = 1; m9Radio('Too fast to catch. Just watch the spheres.', 'souto', 4); }      /* D1519b. La primera pasada es para aprender el aviso */
      if (u >= 1) { m.fase = 'pasa'; m.q = 0; m.sale = false; m.z = 1.6; m.px = P.x0; m.py = P.y0; SON.hazOn && SON.hazOn(P.dur, (P.x0 + P.x1) / 2, (P.y0 + P.y1) / 2); tiembla(2.5); R.pasillos.push({ x0: P.x0, y0: P.y0, x1: P.x0, y1: P.y0, ux: P.ux, uy: P.uy, t0: t, t1: t + P.dur, hecho: false }); } return; }
    if (m.fase === 'pasa') { const P = m.P, s = Math.min(P.L, m.q * C_LUZ), px = m.x, py = m.y; m.x = P.x0 + P.ux * s; m.y = P.y0 + P.uy * s; m.esp = P.ux < 0; m.px = px; m.py = py;
      const pa = R.pasillos[R.pasillos.length - 1]; if (pa) { pa.x1 = m.x; pa.y1 = m.y; } mensCono(m.x, m.y, P.ux, P.uy);
      // ¿una W en su camino? Los orbes vivos y los que acaban de estallar
      if (P.k > 0) for (const s2 of G.tiros) if (s2.k === 2) m.hist.push({ x: s2.x, y: s2.y, r: s2.r || 1.5, t }); m.hist = m.hist.filter(h => t - h.t < 0.4);
      for (const h of m.hist) if (distSeg(h.x, h.y, px, py, m.x, m.y) < h.r + MS.capt) { const L2 = Math.hypot(m.x - px, m.y - py) || 1, q = clamp(((h.x - px) * (m.x - px) + (h.y - py) * (m.y - py)) / (L2 * L2), 0, 1); mensAtrapa(m, px + (m.x - px) * q, py + (m.y - py) * q); return; }
      if (pa && !pa.hecho && distSeg(J.x, J.y, px, py, m.x, m.y) < MS.ancho) { pa.hecho = true; danaJugador(MS.dano, m.x, m.y, MS.CHER, 'mensajero'); }
      if (s >= P.L) { m.fase = 'hueco'; m.q = 0; m.sale = true; m.z = 30; m.pips[P.k] = P.k ? -1 : 3; if (!P.k) m12Radio(m, 'mensajero3', 'That was its road. Next time, W on the line.', 'varela'); P.hecho = true; G.parada = Math.max(G.parada, 0.03);
        if (P.k === 1) R.lento = true; m.n++; texto(m.x, m.y + 3, ['too fast. Now you know its road', 'missed. Last pass', 'gone'][P.k], [0.6, 0.8, 1]); }
      return; }
    if (m.fase === 'hueco') { const pa = R.pasillos[R.pasillos.length - 1]; if (pa && !pa.hecho && t < pa.t1 + MS.resto && distSeg(J.x, J.y, pa.x0, pa.y0, pa.x1, pa.y1) < MS.ancho * 0.8) { pa.hecho = true; danaJugador(MS.danoResto, J.x, J.y, MS.CHER, 'mensajero'); }
      if (m.n >= 3) { if (m.q > 0.9) mensEscapa(m); return; }
      if (m.q >= MS.hueco[Math.min(1, m.n - 1)]) { m.fase = 'aviso'; m.q = 0; m.P = mensPasada(m, m.n); } return; }
    if (m.fase === 'atrapa') { m.hp = 9999; if (m.q >= 1.15) mensMuonNace(m); }
  },
  mata() { return true; },
  W(m) { return m.fase === 'pasa' && m.P && m.P.k > 0; },
  noW: 'too fast this time. Read the spheres',
  transforma(m, s) { return mensAtrapa(m, m.x, m.y); },
  botArma() { return 2; },
  dibuja(m, S, pon) {
    const t = G.t; if (m.fase === 'pasa') mensPintaFantasma(m, S, pon, 1);
    else if (m.fase === 'atrapa') mensPintaAtrapa(m, S, pon);
  },
  // la red, los pasillos, las duchas y las trazas. Vive en m9S().fin mientras haya élite
  finD(f, S, pon) { if (f.red) mensPintaRed(S, f); },
};
function mensEscapa(m) {
  const R = mensR(); m.muerto = true; R.fin = G.t; texto(G.J.x, G.J.y + 4, 'It escaped. Origin unknown', [0.6, 0.8, 1]); m9Radio('Gone. Nobody knows where the real one came from either.', 'souto', 6);
  SON.nopuede && SON.nopuede(G.J.x, G.J.y); eliteFin('escapa');
}
// El muon gigante. Sale donde la W lo atrapó y sigue en la misma dirección, como el muon de verdad, que se lleva casi toda la energía
function mensMuonNace(m) {
  const R = mensR(); m.t = 'mensajeroMu'; m.hp = m.hpAnt = MS.muHp; m.hpMax = MS.muHp; m.fase = 'vive'; m.q = 0; m.cd = 1.4; m.z = 0; m.sale = false; m.vida = MS.muVida; m.ataque = 0; m.esp = m.ux < 0; m.kx = m.ux * 6; m.ky = m.uy * 6; m.t0mu = G.t;
  m9Radio('Charged current. The W turned it into a muon. That is how KM3NeT saw the real one.', 'varela', 6.5); texto(m.x, m.y + 4.6, 'giant muon. 120 PeV', MS.VIOL);
  if (typeof KIT_TIPO !== 'undefined' && KIT_TIPO.mensajeroMu === undefined) { try { KIT_TIPO.mensajeroMu = enteDe('muon') || null; } catch (e) { } }      /* el borde de su carga, la del muon, en la sala */
}
// ======================= el muon gigante =======================
function mensMuonMuere(m, sola) {
  if (m.fase === 'muere') return; m.fase = 'muere'; m.q = 0; m.sola = !!sola; m.hp = 1; tiembla(5); SON.decae && SON.decae(m.x, m.y);
  texto(m.x, m.y + 5, sola ? 'its clock ran out. It decays' : 'it slows down. μ⁻ → e⁻ ν̄ₑ νμ', MS.VIOL);
}
function mensMuonFin(m) {
  const J = G.J, R = mensR(); m.muerto = true; R.fin = G.t; G.bajas[3]++; G.total++; mide('mensajero'); G.decaidos = G.decaidos || {}; G.decaidos.mensajero = (G.decaidos.mensajero || 0) + 1;
  SON.muerte && SON.muerte(true, m.x, m.y); m12Golpe(m.x, m.y, { col: MS.VIOL, r: 2.2, f: 3, z: 1.2 }); G.destello = Math.max(G.destello, 0.5);
  // los productos de verdad: un electrón y dos flechas de energía que falta, sus dos neutrinos
  const a = azar() * 6.283, e = engendra('chispa', clamp(m.x + Math.cos(a) * 1.4, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 1.4, LIM.y0, LIM.y1), { x: m.x, y: m.y }); if (!e.fantasma) { e.cd = 2.2; e.tCambio = G.t; }
  flecha(m.x, m.y, a + 2.3, e, false); flecha(m.x, m.y, a - 2.3, e, false);
  if (m.sola) { for (let i = 0; i < 3; i++) evento(2, 'mensajero'); texto(J.x, J.y + 4, 'It decayed before you measured it', [0.6, 0.8, 1]); eliteFin('sola'); return; }
  for (let i = 0; i < 10; i++) evento(6, '*'); J.hp = Math.min(100, J.hp + 20); texto(J.x, J.y + 4, 'The Messenger measured. +10 events', AMAR); SON.victoria && SON.victoria(); SON.hito && SON.hito();
  m9Radio('Measured. We still do not know where it came from. Nobody does.', 'varela', 6); eliteFin('gana');
  if (!G.fin && typeof ofrece === 'function') { ofrece(2); G.eleccion = { lote: G.oleada, t0: G.t, minRar: 2 }; }      // el premio, tres piezas de rareza dos o más
}
// las tres duchas del muon de verdad: KM3NeT vio al menos tres grandes a lo largo de su traza
function mensDuchas(m) {
  const J = G.J, R = mensR(), dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, L = clamp(d, 4, 14);
  for (let i = 0; i < 3; i++) { const s = L + (i - 1) * 3.6 + ent(-0.4, 0.4), x = clamp(m.x + ux * s + ent(-0.8, 0.8), -LIM.x + 1, LIM.x - 1), y = clamp(m.y + uy * s + ent(-0.8, 0.8), LIM.y0 + 1, LIM.y1 - 1);
    R.duchas.push({ x, y, t0: G.t + i * 0.16, aviso: MS.ducha.aviso, dur: MS.ducha.aviso + 0.45, r: MS.ducha.r, col: i === 1 ? MS.NARANJA : MS.AZUL, dano: MS.ducha.dano, hecho: false }); }
}
M9.mensajeroMu = {
  frame0: 'muon_m0',
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J, R = mensR(), T = TIPOS.mensajeroMu; mensRedPaso(dt); m.q += dt;
    if (m.fase === 'muere') { m.hp = 1; m.kx *= 0.9; m.ky *= 0.9; if (m.q >= 1.3) mensMuonFin(m); return; }
    // su reloj. Corre más despacio mientras embiste, como el del muon de verdad (γ = 1,27 a 21 m/s con la luz del juego a 34)
    m.vida -= dt * (m.ataque === 1 && m.dash ? 0.79 : 1); if (m.vida <= 0) { mensMuonMuere(m, true); return; }
    { const C = MS.carga, av = m.ataque === 1 && !m.dash ? clamp(m.q / C.aviso, 0, 1) : 0; m.aguja = (m.aguja === undefined ? 1.3 : m.aguja) + dt * 6.2832 / 2.2 * (m.ataque === 1 && m.dash ? 0.79 : 1) * (1 + 5 * av * av); }      /* D1519d. Su aguja, al ritmo de su reloj. Se acelera antes de embestir, como la del muon */
    // las duchas en el suelo
    for (const q of R.duchas) if (!q.hecho && t >= q.t0 + (q.aviso || 0)) { q.hecho = true; q.tB = t; m12Golpe(q.x, q.y, { col: q.col, r: 1.4, f: 2, z: 0.4 }); SON.choque && SON.choque(q.x, q.y); if (q.dano && Math.hypot(J.x - q.x, J.y - q.y) < q.r) danaJugador(q.dano, q.x, q.y, q.col, 'mensajero'); }
    for (const p of R.trazas) if (!p.hecho && t < p.t1 + 1.1 && distSeg(J.x, J.y, p.x0, p.y0, p.x1, p.y1) < 0.8) { p.hecho = true; danaJugador(MS.trazaDano, J.x, J.y, MS.CHER, 'mensajero'); }
    if (m.ataque === 1) { const C = MS.carga;      // la embestida
      if (!m.dash) { if (m.q < 0.12) { m.ax = ux; m.ay = uy; } if (m.q >= C.aviso) { m.dash = true; m.q = 0; m.x0 = m.x; m.y0 = m.y; m.hecho = false; SON.rayo && SON.rayo(m.x, m.y); tiembla(2); R.trazas.push({ x0: m.x, y0: m.y, x1: m.x, y1: m.y, t0: t, t1: t + 9, hecho: false }); } return; }
      const s = Math.min(C.L, m.q * C.v); m.x = clamp(m.x0 + m.ax * s, -LIM.x, LIM.x); m.y = clamp(m.y0 + m.ay * s, LIM.y0, LIM.y1); m.esp = m.ax < 0; const tr = R.trazas[R.trazas.length - 1]; if (tr) { tr.x1 = m.x; tr.y1 = m.y; } mensCono(m.x, m.y, m.ax, m.ay);
      if (!m.hecho && Math.hypot(J.x - m.x, J.y - m.y) < T.r + 0.6) { m.hecho = true; danaJugador(C.dano, m.x - m.ax, m.y - m.ay, MS.VIOL, 'mensajero'); }
      if (s >= C.L || Math.abs(m.x) >= LIM.x || m.y <= LIM.y0 || m.y >= LIM.y1) { if (tr) tr.t1 = t; m.ataque = 0; m.dash = false; m.q = 0; m.cd = ent(1.8, 2.6); tiembla(2.5); m12Golpe(m.x, m.y, { col: MS.AZUL, r: 1.2, f: 1.5 }); }
      return; }
    if (m.ataque === 2) { if (m.q >= MS.ducha.aviso + 0.6) { m.ataque = 0; m.q = 0; m.cd = ent(1.6, 2.4); } return; }
    // se mueve a media distancia, de lado, pesado
    const s = d > 11 ? 1 : d < 6 ? -0.7 : 0, lat = Math.sin(t * 0.7 + m.id) * 0.6; m.x += (ux * s - uy * lat) * T.vel * dt; m.y += (uy * s + ux * lat) * T.vel * dt; m.esp = ux < 0;
    if (m.cd <= 0 && d < 17) { m.n2 = (m.n2 || 0) + 1; m.q = 0; if (m.n2 % 3 === 0) { m.ataque = 2; mensDuchas(m); texto(m.x, m.y + 4.6, 'three showers along its track', MS.NARANJA); } else { m.ataque = 1; m.dash = false; SON.carga && SON.carga(MS.carga.aviso, m.x, m.y); } }
  },
  mata(m) { mensMuonMuere(m, false); return true; },
  W(m) { return m.fase === 'vive' && G.t - (m.tW || -9) > 1.2; },
  noW: 'its decay is already on the way',
  transforma(m) { m.tW = G.t; m.tCambio = G.t; m.hp -= MS.muHp * 0.07; m.vida -= 3; texto(m.x, m.y + 4.6, 'the W hurries its decay', MS.VIOL); SON.cambia && SON.cambia(m.x, m.y); efecto({ k: 'onda', x: m.x, y: m.y, z: 1, r0: 10, r1: 70, dur: 0.4, col: MS.VIOL, gr: 3 }); if (m.hp <= 0) mensMuonMuere(m, false); return true; },
  botArma() { return 0; },
  dibuja(m, S, pon) { mensPintaMuon(m, S, pon); },
};
// ======================= el dibujo en la sala =======================
// El fantasma en vuelo: su cuadro del atlas (mens15_v*, sacados de la vitrina) con ecos detrás, la estela y el cono de Cherenkov.
// Ocho direcciones. La vista sale del paso de la pasada, que es recto y no cambia. De lado, de cabeza hacia ti o de espaldas, y en diagonal.
// La cabeza cae en un sitio distinto en cada vista (MENS_V.cab), y de ahí salen la estela, el foco y el destello.
function mensVistaSala(m, ux, uy, st, i) {
  const g = dir45(dirRumbo(ux, uy)); m.d8 = { g, t: G.t, lr: ux < 0 ? -1 : 1, vx: 0, vy: 0, px: m.x, py: m.y, pt: G.t };
  const C = dirCuadro(MENS_VISTAS, g, st, i, 'mens15_v90_' + st + '0', ux < 0 ? -1 : 1), V = MENS_V[C.v] || MENS_V[90]; C.cab = [V.cab[0] * (C.esp ? -1 : 1), V.cab[1]]; return C;
}
function mensPintaFantasma(m, S, pon, al) {
  const t = G.t, P = m.P, g = S(pies(m.x, m.y)), b = S(pies(m.x + P.ux, m.y + P.uy)), L0 = Math.hypot(b[0] - g[0], b[1] - g[1]) || 1, vx = (b[0] - g[0]) / L0, vy = (b[1] - g[1]) / L0;
  const C = mensVistaSala(m, P.ux, P.uy, 'p', Math.floor(t * 14) % 6), h = [g[0] + C.cab[0], g[1] + C.cab[1]], esp = C.esp;
  const e0 = S(pies(P.x0, P.y0)), Ls = Math.min(260, Math.hypot(g[0] - e0[0], g[1] - e0[1]));
  PIN.sombra(g[0], g[1], 50, 15, 0.45); fxCometa(h[0] - vx * 30, h[1] - vy * 30, vx, vy, Ls, 10, MS.CHER, 0.9 * al, { chispas: 0.9 });
  // el cono de luz que deja detrás, a 41 grados de su camino, en el suelo
  const tg = Math.tan(MS.cher); for (const sg of [-1, 1]) { const bx = -vx + -vy * sg * tg, by = -vy + vx * sg * tg, lb = Math.hypot(bx, by); PIN.linea(g[0], g[1], g[0] + bx / lb * 170, g[1] + by / lb * 170, 2.2, MS.HIELO, 0.75 * al, 2.4); fxBanda(g[0], g[1], g[0] + bx / lb * 130, g[1] + by / lb * 130, 6, MS.CHER, 0.5 * al); }
  foco(h[0] + CX, h[1] + CY, 130, MS.CHER, 2.6 * al, 1.2 * al); foco(g[0] + CX, g[1] + CY, 90, MS.CHER, 1.5 * al, 0.3);
  const fr = mensFr(C.f);
  if (fr) { const ne = P.k ? 3 : 6; for (let k = ne; k >= 1; k--) { const q = pies(m.x - P.ux * k * 1.8, m.y - P.uy * k * 1.8, 0); pon({ f: fr, mx: q[0], my: q[1], alto: 96, ex: 1, ey: 1, esp, alfa: 0.6 * (ne + 1 - k) / (ne + 1) * al, tinte: [0.4, 0.7, 1, 0.75], amb: AMB_S, rs: [0, 0], z: 0, gx: m.x, gy: m.y, orden: pant(m.x, m.y)[1] - k }); }
    m9Spr(pon, m, fr, { z: 0, alfa: al, rs: [0, 0], esp }); }
  else mensFantasmaPIN(h[0], h[1], vx, vy, al, t);
  PIN.mancha(h[0], h[1], 70, 56, MS.HIELO, 0.22 * al, 1.6);
}
// Si el atlas aún no tiene sus cuadros, el fantasma se pinta con luz
function mensFantasmaPIN(x, y, vx, vy, al, t) {
  PIN.mancha(x, y, 56, 48, MS.AZUL, 0.45 * al, 1.5); PIN.mancha(x, y, 34, 32, MS.HIELO, 0.85 * al, 1.3); PIN.mancha(x - 8, y - 10, 12, 9, BLANCO, 0.8 * al, 1.2);
  PIN.mancha(x + vx * 4, y + vy * 4, 6, 6, BLANCO, al, 1.1); PIN.mancha(x + vx * 4, y + vy * 4, 12, 12, MS.VIOL, 0.6 * al, 1.4);
  for (const s of [-1, 1]) PIN.mancha(x + vx * 16 - vy * s * 8, y + vy * 16 + vx * s * 8 - 6, 3.5, 4, [0.05, 0.08, 0.2], al, 1);
}
// El instante en que la W lo atrapa. El fantasma se para, la W lo envuelve, se encoge en un punto y sale el muon con un chorro de hadrones
function mensPintaAtrapa(m, S, pon) {
  const t = G.t, u = clamp(m.q / 1.15, 0, 1), g = S(pies(m.x, m.y)), C = mensVistaSala(m, m.ux || 1, m.uy || 0, 't', Math.min(5, Math.floor(u / 0.7 * 6))), h = [g[0] + C.cab[0] * 0.7, g[1] + C.cab[1] + 50 * u * u];      /* D1519c, atrapado en la vista de su pasada */
  const fr = mensFr(C.f);
  if (fr && u < 0.7) m9Spr(pon, m, fr, { z: 0, rs: [0, 0], esp: C.esp, tinte: [VIOL[0], VIOL[1], VIOL[2], 0.35 * Math.sin(u / 0.7 * Math.PI)] });
  else if (u >= 0.7) { const k = (u - 0.7) / 0.3; PIN.mancha(h[0], h[1], 50 * (1 - k) + 10, 50 * (1 - k) + 10, BLANCO, 1 - k, 1.2); }
  else mensFantasmaPIN(h[0], h[1], 1, 0, 1 - u, t);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * 9, r = 70 * (1 - u) + 8; relampago(h[0] + Math.cos(a) * r, h[1] + Math.sin(a) * r * 0.7, h[0], h[1], m.id * 7 + i + Math.floor(t * 20), 8, 2.2, VIOL, 0.9 * (1 - u * 0.6), 0.3, 3); }
  PIN.mancha(h[0], h[1], 90 * (1 - u) + 20, 70 * (1 - u) + 16, VIOL, 0.6, 1.5); PIN.anilloVivo(g[0], g[1], 30 + 120 * u, 3 * (1 - u) + 1, VIOL, 1 - u);
  foco(h[0] + CX, h[1] + CY, 160, VIOL, 3 * (1 - u * 0.5), 1.4);
  if (u < 0.3) ktxMundo('W', h[0], h[1] - 70, 1 - u / 0.3);
}
// El muon gigante. Los cuadros del muon a 2,2 veces, con su aura de rayo cósmico, su reloj y el cono de Cherenkov cuando embiste
function mensPintaMuon(m, S, pon) {
  const t = G.t, g = S(pies(m.x, m.y)), c = S(pies(m.x, m.y, 2.4)), E = MS.escala, mu = m.fase === 'muere', uM = mu ? clamp(m.q / 1.3, 0, 1) : 0, nace = clamp((t - (m.t0mu || -9)) / 0.6, 0, 1);
  const at = m.ataque === 1, dash = at && m.dash, aviso = at && !m.dash, k = aviso ? clamp(m.q / MS.carga.aviso, 0, 1) : 0;
  // la embestida: los raíles del pasillo antes, el cono de luz durante
  if (aviso && m.ax !== undefined) { const b = S(pies(m.x + m.ax * MS.carga.L, m.y + m.ay * MS.carga.L)); fxCarril(g[0], g[1], b[0], b[1], 22, k, MS.VIOL, 1); }
  if (dash) { const vx = m.ax, vy = -m.ay * M.SE, l = Math.hypot(vx, vy) || 1, tg = Math.tan(MS.cher); for (const sg of [-1, 1]) { const bx = -vx / l - vy / l * sg * tg, by = -vy / l + vx / l * sg * tg, lb = Math.hypot(bx, by); fxBanda(c[0], c[1], c[0] + bx / lb * 120, c[1] + by / lb * 120, 5, MS.CHER, 0.55); PIN.linea(c[0], c[1], c[0] + bx / lb * 140, c[1] + by / lb * 140, 2, MS.HIELO, 0.8, 2.4); } }
  PIN.sombra(g[0], g[1], 44, 15, 0.5); PIN.mancha(c[0], c[1], 80, 70, MS.VIOL, (0.22 + 0.12 * Math.sin(t * 5)) * (1 - uM), 1.6); foco(c[0] + CX, c[1] + CY, 110, MS.VIOL, 1.4 * (1 - uM) + (dash ? 1.5 : 0), 0.8);
  // Ocho direcciones. Mira a donde va a embestir y a ti el resto del
  // tiempo, también mientras se aparta o te rodea, como un ariete que no te pierde de vista. Muriendo se queda con la última. Sin las vistas, los cuadros de lado de siempre
  const st = dash ? 'a' : aviso ? 'a' : !mu && m.ataque !== 2 && m.golpe > 0 ? 'r' : 'm', i = dash ? 3 + Math.floor(m.q * 14) % 2 : aviso ? Math.min(2, Math.floor(k * 3)) : st === 'r' ? 0 : Math.floor(t * (mu ? 4 * (1 - uM) + 0.5 : 8)) % 8;
  const g8 = mu ? (m.d8 ? m.d8.g : 90) : at && m.ax !== undefined ? dirElige(m, { dx: m.ax, dy: m.ay, ya: true, hist: 5 }) : m.ataque ? dirElige(m, { mira: G.J, ya: true, hist: 5 }) : dirElige(m, { mira: G.J });
  const C = typeof dirCuadro === 'function' && mensFr('mu15_v90_m0') ? dirCuadro(MU15_VISTAS, g8, st, i, 'mu15_' + st + (st === 'r' ? '' : i), (m.d8 && m.d8.lr) || 1) : null;
  const fr = C ? C.f : mensFr('mu15_' + st + (st === 'r' ? '' : i)) || mensFr('mu15_m0') || mensFr('muon_m0') || 'chispa_m0', esp = C ? C.esp : m.esp;
  const tinte = mu ? [1, 1, 1, 0.6 * uM] : nace < 1 ? [VIOL[0], VIOL[1], VIOL[2], 0.9 * (1 - nace)] : m.ataque === 2 ? [1, 0.7, 0.35, 0.25 + 0.2 * Math.sin(t * 18)] : null;
  const ex = E * (0.6 + 0.4 * nace) * (mu ? 1 + 0.25 * uM : 1), ey = E * (0.6 + 0.4 * nace) * (mu ? 1 - 0.85 * uM : 1), dx = aviso ? Math.round(Math.sin(t * 60) * 2 * k) : 0, alfa = mu && uM > 0.75 ? (1 - uM) / 0.25 : 1;
  m9Spr(pon, m, fr, { ex, ey, tinte, alfa, dx, esp });
  // el reloj del costado, en el sitio del reloj de cada vista y solo donde la esfera da a la cámara. Su aguja va con su vida
  const F = M.frames[fr], A = typeof MU15_RELOJ !== 'undefined' && MU15_RELOJ[fr.slice(5)];
  if (F && A && alfa > 0.3) { let gk = 0; if (m.golpe > 0) gk = Math.min(1, m.golpe / 0.09) * (typeof golpeFl === 'function' ? golpeFl(m, t) : 1);
    const ex2 = ex * (1 + 0.14 * gk), ey2 = ey * (1 - 0.12 * gk), p = pies(m.x, m.y, 0), sx = p[0] + dx - CX - (esp ? F.w - F.px : F.px) * ex2, sy = p[1] - CY - F.py * ey2;
    mensAguja(A, sx, sy, ex2, ey2, esp, F.w, m.aguja || 0, pant(m.x, m.y)[1], dash ? 1 : aviso ? 0.6 * k : 0, alfa); }
  if (mu) { for (let i = 0; i < 7; i++) { const a = i * 0.9 + m.id, l = 30 + 50 * uM; PIN.linea(c[0], c[1], c[0] + Math.cos(a) * l, c[1] + Math.sin(a) * l * 0.8, 1.6, BLANCO, 0.8 * uM, 1.8); } }
}
// La aguja del reloj del muon gigante. La misma cuenta que muonAguja de ente_muon.js, con el trazo a su escala para que se lea a 2,2 veces
function mensAguja(A, x0, y0, ex, ey, esp, w, ang, orden, k, al) {
  const P = (fx, fy) => [x0 + (esp ? w - fx : fx) * ex, y0 + fy * ey], c = P(A[0], A[1]), a = P(A[2], A[3]), b = P(A[4], A[5]), ux = a[0] - c[0], uy = a[1] - c[1], vx = b[0] - c[0], vy = b[1] - c[1];
  const dx = ux * Math.cos(ang) + vx * Math.sin(ang), dy = uy * Math.cos(ang) + vy * Math.sin(ang), L = Math.hypot(dx, dy) || 1, gr = 0.45 * Math.max(ex, 1), nx = -dy / L * gr, ny = dx / L * gr, tip = [c[0] + dx * 1.05, c[1] + dy * 1.05], col = [0.97, 0.93, 1];
  const it = PIN.solido(orden + 0.002, false); PIN.tri(it, c[0] + nx, c[1] + ny, col, al, c[0] - nx, c[1] - ny, col, al, tip[0], tip[1], col, al);
  PIN.tri(it, c[0] - dx * 0.25 + nx, c[1] - dy * 0.25 + ny, col, 0.9 * al, c[0] - dx * 0.25 - nx, c[1] - dy * 0.25 - ny, col, 0.9 * al, c[0] + nx, c[1] + ny, col, 0.9 * al);
  const ce = [1, 0.85, 0.42], r = gr * 1.3, P2 = [c], C2 = [ce.concat([al])]; for (let i = 0; i <= 8; i++) { const s = i * 6.2832 / 8; P2.push([c[0] + Math.cos(s) * r, c[1] + Math.sin(s) * r]); C2.push(ce.concat([al])); } PIN.abanico(P2, C2, orden + 0.0025, false);      // el eje, dorado
  if (k > 0.01) { const Rr = Math.hypot(ux, uy) * 1.5, P3 = [c], C3 = [[0.69, 0.48, 1, 0.55 * k * al]]; for (let i = 0; i <= 12; i++) { const s = i * 6.2832 / 12; P3.push([c[0] + Math.cos(s) * Rr, c[1] + Math.sin(s) * Rr * 0.85]); C3.push([0.69, 0.48, 1, 0]); } PIN.abanico(P3, C3, orden + 0.003, true); }
}
// La red de esferas, los pasillos de luz, las trazas del muon y las duchas. Todo en el suelo y en el aire de la sala
function mensPintaRed(S, f) {
  const R = mensR(), t = G.t; if (!R) return; const ar = Math.min(1, (t - R.t0) / 1.4), fin = R.fin ? Math.max(0, 1 - (t - R.fin) / 2.2) : 1, al = ar * fin; if (al <= 0.01) { f.dur = 0; return; }
  const m = G.mon.find(q => !q.muerto && (q.t === 'mensajero' || q.t === 'mensajeroMu')), P = m && m.fase === 'aviso' ? m.P : null;
  // el aviso: la línea del paso, con raíles que crecen y la flecha de por dónde entra
  if (P) { const u = clamp(m.q / MS.aviso, 0, 1), a = S(pies(P.x0, P.y0)), b = S(pies(P.x1, P.y1)); fxCarril(a[0], a[1], b[0], b[1], MS.ancho * M.PXM, u, MS.AZUL, 0.9 * al);
    const w = S(pies(P.x0, P.y0, 1.6)), late = 0.6 + 0.4 * Math.sin(t * 20); PIN.mancha(w[0], w[1], 26, 26, MS.HIELO, 0.7 * late * al, 1.4); foco(w[0] + CX, w[1] + CY, 70, MS.CHER, 1.2 * late, 0.3); }
  // los pasillos de luz Cherenkov
  for (const p of R.pasillos) { const k = t < p.t1 ? 1 : clamp(1 - (t - p.t1) / MS.resto, 0, 1); if (k <= 0) continue; const a = S(pies(p.x0, p.y0, 0.1)), b = S(pies(p.x1, p.y1, 0.1)), c = null, d = null;
    fxRelleno(a[0], a[1], b[0], b[1], MS.ancho * M.PXM * 0.85, MS.CHER, 0.8 * k, 0); fxTubo(a[0], a[1], b[0], b[1], 4 * k + 2, MS.HIELO, 0.85 * k, { luz: 1.4, fil: 0 }); }
  for (const p of R.trazas) { const k = t < p.t1 ? 1 : clamp(1 - (t - p.t1) / 1.1, 0, 1); if (k <= 0) continue; const a = S(pies(p.x0, p.y0, 0.1)), b = S(pies(p.x1, p.y1, 0.1)); fxRelleno(a[0], a[1], b[0], b[1], 9, MS.CHER, 0.6 * k, 0); PIN.linea(a[0], a[1], b[0], b[1], 2, MS.HIELO, 0.8 * k, 2); }
  for (const q of R.duchas) { const g = S(pies(q.x, q.y)), R0 = q.r * M.PXM; if (q.aviso && t < q.t0 + q.aviso) { if (t >= q.t0) fxZona(g[0], g[1], R0, clamp((t - q.t0) / q.aviso, 0, 1), q.col, 1); continue; }
    const u = clamp((t - (q.tB || q.t0)) / 0.45, 0, 1); if (u >= 1) continue; const c = S(pies(q.x, q.y, 1 + 2 * u)); PIN.mancha(c[0], c[1], R0 * (1 + u), R0 * (0.9 + u), q.col, 0.8 * (1 - u), 1.5);
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.22, l = 30 + 90 * u; PIN.linea(g[0], g[1], g[0] + Math.cos(a) * l * 0.5, g[1] + Math.sin(a) * l, 2, q.hadron ? MS.NARANJA : MS.HIELO, 0.9 * (1 - u), 2); } }
  // los hilos y las esferas
  const foc = [], sol = typeof PIN !== 'undefined' && PIN.abanico;
  for (const hl of R.hilos) { const a = S(pies(hl.x, hl.y, 0)), b = S(pies(hl.x, hl.y, hl.h * ar)), o = pant(hl.x, hl.y)[1];
    if (sol) { const c = [0.16, 0.22, 0.36, 0.85 * al]; PIN.abanico([[a[0] - 0.8, a[1]], [b[0] - 0.8, b[1]], [b[0] + 0.8, b[1]], [a[0] + 0.8, a[1]]], [c, c, c, c], o, 0); } else PIN.linea(a[0], a[1], b[0], b[1], 1.4, [0.4, 0.55, 0.85], 0.4 * al, 1);
    PIN.mancha(a[0], a[1], 6, 3, [0.05, 0.07, 0.15], 0.6 * al, 1); PIN.mancha(b[0], b[1], 4, 3, [1, 0.8, 0.35], 0.7 * al, 1.2); }
  for (const d of R.dom) { if (d.z > 4.5 * ar) continue; const p = S(pies(d.x, d.y, d.z)), L = Math.max(d.L, d.A * 0.75), azul = d.L >= d.A * 0.75, col = azul ? MS.CHER : [0.55, 0.85, 1];
    if (sol) mensBola(p[0], p[1], 6.5, L, azul, pant(d.x, d.y)[1] + 0.5, al); else PIN.mancha(p[0], p[1], 6, 6, [0.3, 0.5, 0.9], 0.5 * al, 1);
    PIN.mancha(p[0] - 2.2, p[1] - 2.4, 1.8, 1.8, BLANCO, 0.9 * al, 1);
    if (L > 0.05) { PIN.mancha(p[0], p[1], 14 + 24 * L, 14 + 24 * L, col, Math.min(1, 1.3 * L) * al, 1.6); PIN.mancha(p[0], p[1], 7, 7, mezcla(col, BLANCO, 0.7), Math.min(1, 1.5 * L) * al, 1.1); if (L > 0.5) foc.push([p, L, col]); } }
  foc.sort((a, b) => b[1] - a[1]); for (const [p, L, col] of foc.slice(0, 5)) foco(p[0] + CX, p[1] + CY, 50, col, 1.1 * L * al, 0.25);
}
// Una esfera de cristal opaca, con su borde oscuro y el cristal más claro arriba a la izquierda. Encendida, se tiñe de azul por dentro
const MS_SEG = Array.from({ length: 9 }, (_, i) => [Math.cos(i / 8 * 6.2832), Math.sin(i / 8 * 6.2832)]);
function mensBola(x, y, r, L, azul, orden, al) {
  const k = Math.min(1, L * 1.4), borde = [0.03, 0.05, 0.14, 0.95 * al], ce = azul ? mezcla([0.42, 0.62, 0.86], [0.85, 0.96, 1], k) : mezcla([0.42, 0.62, 0.86], [1, 0.98, 0.85], k), cb = azul ? mezcla([0.13, 0.25, 0.5], [0.2, 0.55, 1], k) : mezcla([0.13, 0.25, 0.5], [0.75, 0.9, 1], k);
  const P = [[x, y]], C = [borde], Q = [[x - r * 0.3, y - r * 0.3]], D = [[ce[0], ce[1], ce[2], al]]; for (const [c, s] of MS_SEG) { P.push([x + c * (r + 1.2), y + s * (r + 1.2)]); C.push(borde); Q.push([x + c * r, y + s * r]); D.push([cb[0], cb[1], cb[2], al]); }
  PIN.abanico(P, C, orden, 0); PIN.abanico(Q, D, orden + 0.01, 0);
}
// ======================= la élite =======================
eliteRegistra('mensajero', { nivel: 8, olas: [4, 5], retraso: 3, ritmo: 0.35, col: '#6fd8ff', n: 'The Messenger',
  entra: () => mensEntra(),
  barra(m, El) { if (!m) return { n: 'The Messenger' };
    if (m.t === 'mensajeroMu') return { n: 'Giant muon', cifra: 'τ ' + Math.max(0, Math.ceil(m.vida || 0)) + ' s', u: m.hp / MS.muHp, col: '#b98aff', colS: '#5a2aa0', titulo: 'GIANT MUON', sub: 'Now it can be fought. Its clock is ticking' };
    return { n: 'The Messenger', cifra: '220 PeV', pips: m.pips, u: null, titulo: 'THE MESSENGER', sub: 'KM3-230213A. The most energetic neutrino ever seen' }; },
});

// ======================= la vitrina (bestiario y cuadros del atlas) =======================
// Todo en texeles, pie en (0, 0), cara a la derecha. Cristal de hielo con la luz arriba a la izquierda, un solo núcleo puntual (es elemental)
// y tres hebras de estela que se vuelven azul Cherenkov en la punta. En transforma y muere es el muon gigante, con los cuadros del muon a doble tamaño.
const MV = { cuerpo: '#9cdcff', claro: '#e2f6ff', osc: '#2c6cc4', hondo: '#173c8c', cher: '#2f7dff', cherC: '#8fc4ff', bri: '#ffffff', nucleo: '#c9a8ff' };
// Una hebra de la estela, como polígono. Devuelve los puntos de su borde
function mvHebra(hx, hy, k, Lk, t, amp, enr) {
  const n = 16, A = [], B = [], w0 = [10, 13, 9][k], x0 = hx - 16, y0 = hy + (k - 1) * 13, tx = hx - 16 - 98 * Lk, ty = hy + (k - 1) * 31 + [-4, 4, 10][k];
  const pt = (s) => [x0 + (tx - x0) * s, y0 + (ty - y0) * Math.pow(s, 0.9) + Math.sin(s * Math.PI) * (k - 1) * 7 + Math.sin(s * 6.4 - t * 7 + k * 2.1) * amp * s + enr * Math.sin(s * 9 + k) * 10 * s * s];
  for (let i = 0; i <= n; i++) { const s = i / n, p = pt(s), q = pt(Math.min(1, s + 0.04)), dx = (q[0] - p[0]) || -1, dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w = w0 * Math.pow(1 - s, 0.8) * (1 + 0.25 * Math.sin(s * Math.PI)) + 0.8;
    A.push([p[0] + nx * w, p[1] + ny * w]); B.push([p[0] - nx * w, p[1] - ny * w]); }
  return A.concat(B.reverse());
}
const mvPoli = (c, P, dx, dy, s) => { c.beginPath(); P.forEach((p, i) => { const x = p[0] * (s || 1) + (dx || 0), y = p[1] * (s || 1) + (dy || 0); i ? c.lineTo(x, y) : c.moveTo(x, y); }); c.closePath(); c.fill(); };
// Cinco vistas del fantasma, 0 se aleja, 90 de lado, 180 viene hacia ti.
// La cabeza es una esfera de cristal y no cambia de forma, la luz sigue arriba a la izquierda. La estela sigue el paso en la pantalla con el
// escorzo del suelo (M.SE) y abre sus tres hebras en la perpendicular, así nunca queda de canto. Lo que cambia con la vista es dónde mira la cara
// y qué va delante. De frente las hebras suben por detrás de la cabeza. De espaldas no hay cara, las hebras salen de una corona en la nuca y van por delante.
// cab es la cabeza respecto al pie en texeles. ojos [x respecto a la cabeza, separación, mira] o null. delante, la estela tapa la cabeza.
const MENS_V = { 0: { cab: [0, -110], ojos: null, delante: true }, 45: { cab: [13, -114], ojos: null, delante: true }, 90: { cab: [20, -74], ojos: [13, 15, 1] }, 135: { cab: [13, -72], ojos: [7, 14, 0.55] }, 180: { cab: [0, -70], ojos: [0, 15, 0.01] } };
function mensGeo(v) {
  if (v === undefined || v === null || !MENS_V[v]) v = 90; const r = v * Math.PI / 180, dx = Math.sin(r), dy = -Math.cos(r), se = (typeof M !== 'undefined' && M && M.SE) || 0.848, f = 1 / Math.hypot(dx, dy / se);
  const ax = dx * f, ay = dy * f, l = Math.hypot(ax, ay); return Object.assign({ v, ax, ay, px: -ay / l, py: ax / l }, MENS_V[v]);
}
// El fantasma entero. o: { hx, hy, sx, sy, Lk (largo de la estela), amp (ola de la estela), enr (enredo), col (0 cristal, 1 violeta), nuc (brillo del núcleo), e, t, ojos, vista }
function mvFantasma(c, K, o) {
  const t = o.t, hx = o.hx, hy = o.hy, viol = o.viol || 0, tono = (h) => viol ? K.mezcla(h, '#a070ff', viol) : h, bl = o.blanco || 0, tb = (h) => bl ? K.mezcla(tono(h), '#ffffff', bl) : tono(h);
  const V = mensGeo(o.vista), lado = V.v === 90, T = (x, y) => [hx + (x - hx) * V.ax + (y - hy) * V.px, hy + (x - hx) * V.ay + (y - hy) * V.py];
  c.save(); c.translate(hx, hy); if (!lado) c.rotate(Math.atan2(V.ay, V.ax)); c.scale(o.sx || 1, o.sy || 1); if (!lado) c.rotate(-Math.atan2(V.ay, V.ax)); if (o.rot) c.rotate(o.rot); c.translate(-hx, -hy);      // estira a lo largo del paso
  const H = [0, 1, 2].map(k => { const P = mvHebra(hx, hy, k, o.Lk === undefined ? 1 : o.Lk, t, o.amp === undefined ? 5 : o.amp, o.enr || 0); return lado ? P : P.map(p => T(p[0], p[1])); });
  const fuera = (f) => { if (lado || V.delante) return f(); c.save(); c.beginPath(); c.rect(hx - 400, hy - 400, 800, 800); c.ellipse(hx, hy, 32, 30, 0, 0, 6.2832); c.clip('evenodd'); f(); c.restore(); };      // de frente lo de la estela no pinta sobre la cara
  const hondoC = () => { c.fillStyle = tb(MV.hondo); c.beginPath(); c.ellipse(hx + 1, hy + 2, 33, 31, 0, 0, 6.2832); c.fill(); };
  const hondoH = () => { c.fillStyle = tb(MV.hondo); for (const P of H) mvPoli(c, P, 1, 2); };
  const cuerpoH = () => H.forEach((P, k) => { c.fillStyle = tb(k === 1 ? MV.osc : K.mezcla(MV.osc, MV.cher, 0.5)); mvPoli(c, P); });
  const cuerpoC = () => { c.fillStyle = tb(MV.osc); c.beginPath(); c.ellipse(hx, hy, 33, 31, 0, 0, 6.2832); c.fill(); c.fillStyle = tb(MV.cuerpo); c.beginPath(); c.ellipse(hx - 2, hy - 2, 30, 28, 0, 0, 6.2832); c.fill(); };
  const luzH = () => {
    for (const P of H) { c.fillStyle = tb(MV.cuerpo); c.save(); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1] - 2) : c.moveTo(p[0], p[1] - 2)); c.closePath(); c.clip(); mvPoli(c, P, 0, -1); c.restore(); }
    // las puntas de la estela, azul Cherenkov, y su vena clara por el centro
    H.forEach((P, k) => { const n = P.length / 2; c.fillStyle = tb(MV.cher); c.beginPath(); for (let i = Math.floor(n * 0.55); i < n; i++) c.lineTo(P[i][0], P[i][1]); for (let i = n; i < Math.ceil(n * 1.45); i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); c.fill();
      c.fillStyle = tb(MV.claro); for (let i = 1; i < n - 2; i += 1) { const a = P[i], b = P[P.length - 1 - i]; if (i % 2) c.fillRect(Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2 - 1), 2, 1); }
      c.fillStyle = tb(MV.cherC); for (let i = Math.floor(n * 0.6); i < n - 1; i += 2) { const a = P[i], b = P[P.length - 1 - i]; c.fillRect(Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2), 1, 1); } }); };
  // la cabeza de cristal: cara de refracción oscura abajo a la derecha, facetas y el brillo grande arriba a la izquierda
  const detalleC = () => {
    c.fillStyle = tb(K.mezcla(MV.cuerpo, MV.osc, 0.45)); c.beginPath(); c.ellipse(hx + 8, hy + 10, 19, 13, -0.4, 0, 6.2832); c.fill();
    c.fillStyle = tb(MV.claro); c.beginPath(); c.ellipse(hx - 11, hy - 13, 13, 9, -0.6, 0, 6.2832); c.fill();
    c.fillStyle = tb(MV.cuerpo); c.beginPath(); c.ellipse(hx - 7, hy - 9, 11, 7, -0.6, 0, 6.2832); c.fill();
    c.fillStyle = tb(MV.claro); for (let i = 0; i < 26; i++) { const a = 1.2 + i * 0.075; c.fillRect(Math.round(hx + Math.cos(a) * 24), Math.round(hy + Math.sin(a) * 22), 1, 1); }
    c.fillStyle = tb(MV.hondo); for (let i = 0; i < 18; i++) { const a = -0.5 + i * 0.07; c.fillRect(Math.round(hx + Math.cos(a) * 28), Math.round(hy + Math.sin(a) * 26), 1, 1); }
    c.fillStyle = MV.bri; c.fillRect(Math.round(hx - 19), Math.round(hy - 18), 4, 2); c.fillRect(Math.round(hx - 21), Math.round(hy - 16), 2, 3); c.fillRect(Math.round(hx - 12), Math.round(hy - 23), 2, 2);
    c.fillStyle = tb(MV.claro); for (let i = 0; i < 14; i++) { c.fillRect(Math.round(hx + 6 + i), Math.round(hy - 24 + i * 1.3), 1, 1); c.fillRect(Math.round(hx - 24 + i * 0.6), Math.round(hy + 2 + i), 1, 1); }
    // el núcleo puntual, blanco con un anillo violeta: dentro lleva el sabor del muon. Se ve a través del cristal desde todos los lados
    const nb = o.nuc === undefined ? 0.5 + 0.5 * Math.sin(t * 5) : o.nuc, nx = Math.round(hx - 4), ny = Math.round(hy + 7);
    c.fillStyle = MV.nucleo; for (let i = 0; i < 10; i++) { const a = i * 0.628 + t * 2; if (i % 2) c.fillRect(Math.round(nx + Math.cos(a) * 6), Math.round(ny + Math.sin(a) * 5), 1, 1); }
    c.fillStyle = MV.bri; c.fillRect(nx - 1, ny - 1, 3, 3); c.fillStyle = MV.nucleo; const r = 2 + Math.round(nb * 3); c.fillRect(nx - r, ny, r - 1, 1); c.fillRect(nx + 2, ny, r - 1, 1); c.fillRect(nx, ny - r, 1, r - 1); c.fillRect(nx, ny + 2, 1, r - 1); };
  // la nuca, solo de espaldas: una corona de cristal oscuro de donde salen las tres hebras, con su filo claro arriba a la izquierda y la costura del lomo
  const nuca = () => { const q = T(hx - 16, hy), w = 13, h = 10, al = Math.hypot(V.ax, V.ay), ux = V.ax / al, uy = V.ay / al;
    c.fillStyle = tb(MV.claro); for (let i = 0; i < 6; i++) { const d = 15 + i * 4.5; c.fillRect(Math.round(q[0] + ux * d), Math.round(q[1] + uy * d), 2, 1); }      // la costura del lomo, hacia la coronilla
    c.fillStyle = tb(MV.hondo); c.beginPath(); c.ellipse(q[0] + 1, q[1] + 1, w + 2, h + 2, 0, 0, 6.2832); c.fill(); c.fillStyle = tb(MV.osc); c.beginPath(); c.ellipse(q[0], q[1], w, h, 0, 0, 6.2832); c.fill();
    c.fillStyle = tb(K.mezcla(MV.osc, MV.cher, 0.6)); c.beginPath(); c.ellipse(q[0] + 1, q[1] + 1, w - 4, h - 4, 0, 0, 6.2832); c.fill();
    c.fillStyle = tb(MV.claro); for (let i = 0; i < 12; i++) { const a = 3.3 + i * 0.13; c.fillRect(Math.round(q[0] + Math.cos(a) * w), Math.round(q[1] + Math.sin(a) * h), 1, 1); } };
  // gotas de cristal que se desprenden de la estela
  const gotas = () => { c.fillStyle = tb(MV.claro); for (let i = 0; i < 3; i++) { const s = ((t * 0.7 + i / 3) % 1), g = T(hx - 30 - 60 * s, hy + 30 + 12 * s + i * 2), x = Math.round(g[0]), y = Math.round(g[1]); if (o.gotas !== false) { c.fillRect(x, y, 2, 2); c.fillStyle = tb(MV.osc); c.fillRect(x + 1, y + 1, 1, 1); c.fillStyle = tb(MV.claro); } } };
  if (V.delante) { hondoC(); cuerpoC(); detalleC(); nuca(); hondoH(); cuerpoH(); luzH(); gotas(); }      // se aleja: la estela viene hacia ti y tapa la nuca
  else { hondoH(); hondoC(); cuerpoH(); cuerpoC(); fuera(luzH); detalleC(); gotas(); }      // de lado como siempre. De frente la estela sube por detrás
  if (o.ojos !== false && V.ojos) K.ojos(c, Math.round(hx + V.ojos[0]), Math.round(hy - 5), V.ojos[1], 3.5, o.e, V.ojos[2], t);
  c.restore();
}
// Una fila de módulos ópticos colgados de sus hilos, como los de ARCA. luz de 0 a 1 por esfera
function mvModulos(c, xs, y, luz, t) {
  xs.forEach((x, i) => { const L = luz[i] || 0; c.fillStyle = '#41557e'; c.fillRect(x, y - 44, 1, 38); c.fillStyle = '#20305a'; c.beginPath(); c.arc(x, y, 6, 0, 6.2832); c.fill();
    c.fillStyle = L > 0.05 ? K15.mezcla('#3a5a96', '#6fd0ff', L) : '#3a5a96'; c.beginPath(); c.arc(x - 0.5, y - 0.5, 5, 0, 6.2832); c.fill(); c.fillStyle = L > 0.5 ? '#ffffff' : '#9fb8e0'; c.fillRect(x - 3, y - 3, 2, 2);
    if (L > 0.3) { c.fillStyle = '#e6f8ff'; c.fillRect(x - 1, y - 1, 3, 3); } });
}
const K15 = { mezcla: (a, b, k) => kitMezcla(a, b, k) };
// El muon gigante en la vitrina: los cuadros del muon del atlas a doble tamaño. Sin atlas, una forma sencilla violeta
function mvMuon(c, n, ex, ey, tinte, dx) {
  if (typeof M !== 'undefined' && M.frames && M.frames['mu15_m0']) n = n.replace('muon_', 'mu15_');
  if (typeof M !== 'undefined' && M.frames && M.frames[n] && typeof ATLAS_IMG !== 'undefined' && ATLAS_IMG) { vitCuadro(c, n, dx || 0, 0, ex, ey, tinte); return; }
  c.fillStyle = '#5a3a9a'; c.beginPath(); c.ellipse(dx || 0, -36 * ey, 30 * ex, 34 * ey, 0, 0, 6.2832); c.fill(); c.fillStyle = '#b07aff'; c.beginPath(); c.ellipse((dx || 0) - 6, -42 * ey, 18 * ex, 20 * ey, 0, 0, 6.2832); c.fill();
}
// Las vistas del fantasma en la sala. p, la pasada, seis cuadros del vuelo. t, la W que lo atrapa, seis cuadros mientras se encoge.
// Son los mismos instantes que los cuadros de lado de siempre. Todo es luz, así que brilla entero y la normal va plana
const MENS_VISTAS = { pre: 'mens15', v: [0, 45, 90, 135, 180], lado: 90, n: { p: 6, t: 6 }, pases: ['color'], emis: 'todo',
  hornea(v, st, i) { if (st === 'p') return { e: 'avanza', te: i * 0.25 }; if (st === 't') return { e: 'transforma', te: 1.4 * 0.45 * i / 6 }; return null; } };
function mensPinta(c, e, te, caja, o) {
  const K = o.kit, u = o.u, t = o.t, V = o.vista === undefined ? null : mensGeo(o.vista), base = V ? { hx: V.cab[0], hy: V.cab[1], t, e, vista: V.v } : { hx: 20, hy: -74, t, e };      /* D1519c, sin vista es la ficha de siempre */
  if (e === 'pose') { mvFantasma(c, K, Object.assign(base, { hy: -74 + Math.round(Math.sin(t * 3.1) * 3), amp: 5 + 2 * Math.sin(t * 1.3), sx: 1 + 0.03 * Math.sin(t * 3.1 + 1), sy: 1 - 0.03 * Math.sin(t * 3.1 + 1) })); return; }
  if (e === 'avanza') { const b = Math.sin(te * 4.2), w = Math.sin(te * 2.1) * 4, ax = V ? V.ax : 1, ay = V ? V.ay : 0; mvFantasma(c, K, Object.assign(base, { hx: base.hx + Math.round(w * ax), hy: base.hy + Math.round(b * 4 + w * ay), amp: 8, sx: 1.05, sy: 0.97, rot: 0.06 * Math.sin(te * 4.2 + 1) })); return; }
  if (e === 'nace') { if (u < 0.3) { const k = u / 0.3, r = 2 + Math.round(10 * k); c.fillStyle = '#ffffff'; c.fillRect(20 - r, -74, 2 * r + 1, 1); c.fillRect(20, -74 - r, 1, 2 * r + 1); c.fillStyle = MV.claro; c.fillRect(17, -77, 7, 7); c.fillStyle = MV.cher; c.fillRect(20 - r * 2, -75, r, 3); return; }
    const k = (u - 0.3) / 0.7; mvFantasma(c, K, Object.assign(base, { sx: 0.35 + 0.65 * k, sy: 0.35 + 0.65 * k, Lk: Math.max(0.05, k * k), blanco: 0.8 * (1 - k), amp: 2, gotas: k > 0.7, ojos: k > 0.4 })); return; }
  if (e === 'avisa') { const xs = [44, 58, 72, 86], luz = xs.map((_, i) => clamp(u * 5 - i, 0, 1)); mvModulos(c, xs, -76, luz, t);
    mvFantasma(c, K, Object.assign(base, { hx: 4 - Math.round(u * 6), hy: -72, amp: 2, enr: 0.15 * u, sx: 1 - 0.08 * u, sy: 1 + 0.06 * u, nuc: 1, rot: -0.04 * u + Math.sin(te * 40) * 0.01 })); return; }
  if (e === 'ataca') { const xs = [44, 58, 72, 86], k = m9Suave(clamp(u / 0.55, 0, 1)), hx = -40 + Math.round(k * 92), luz = xs.map(x => hx > x - 20 ? Math.max(0.4, 1 - (hx - x) / 80) : 1);
    if (u < 0.85) { c.fillStyle = '#2f7dff'; c.fillRect(-90, -78, hx + 70, 3); c.fillStyle = '#8fc4ff'; c.fillRect(-90, -77, hx + 70, 1); const tg = Math.tan(MS.cher); for (let s = 4; s < 70; s += 2) { c.fillStyle = s % 4 ? '#8fc4ff' : '#2f7dff'; c.fillRect(hx - 24 - s, Math.round(-77 - s * tg), 2, 1); c.fillRect(hx - 24 - s, Math.round(-77 + s * tg), 2, 1); } }
    mvModulos(c, xs, -76, luz, t); if (u < 0.85) { const hh = Math.min(hx, 58); c.fillStyle = '#cfeaff'; for (let i = 0; i < 7; i++) { const yy = -100 + i * 8 + (i % 2) * 3, l = 20 + ((i * 37) % 30); c.fillRect(hh - 70 - l - ((i * 13) % 20), yy, l, 1); } mvFantasma(c, K, Object.assign(base, { hx: hh, hy: -76, sx: 1.08 + 0.06 * Math.sin(u * Math.PI), sy: 0.9, Lk: 1.05, amp: 1.5, nuc: 1, gotas: false })); }
    else { const k2 = (u - 0.85) / 0.15; mvFantasma(c, K, Object.assign(base, { hx: -30 + Math.round(k2 * 50), sx: 0.6 + 0.4 * k2, sy: 0.6 + 0.4 * k2, Lk: k2, blanco: 1 - k2, ojos: k2 > 0.5 })); } return; }
  if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.6); mvFantasma(c, K, Object.assign(base, { hx: 20 - Math.round(7 * Math.sin(Math.min(1, u * 2) * Math.PI / 2) * (1 - u)), sx: 1 + 0.12 * k, sy: 1 - 0.1 * k, blanco: 0.5 * k, amp: 9 * k + 2 }));
    if (k > 0.1) { c.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, l = 6 + 16 * (1 - k); for (let s = 3; s < l; s += 1) c.fillRect(Math.round(28 + Math.cos(a) * s), Math.round(-70 + Math.sin(a) * s), 1, 1); } } return; }
  if (e === 'atraviesa') { mvFantasma(c, K, Object.assign(base, { amp: 10 * (1 - u) + 3, nuc: 1 }));      // la fuerza lo cruza: una franja de cristal se vuelve casi invisible
    const bx = Math.round(-80 + 190 * u); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; for (let y = -112; y < -30; y++) for (let x = bx - 10; x < bx + 10; x++) if ((x + y + Math.floor(te * 30)) % 2 === 0) c.fillRect(x, y, 1, 1); c.restore(); return; }
  if (e === 'cortado') { mvFantasma(c, K, Object.assign(base, { hy: -70 + Math.round(u * 4), enr: 1 - 0.5 * u, amp: 3, rot: Math.sin(te * 14) * 0.14 * (1 - 0.5 * u), nuc: 0.1, sx: 0.96, sy: 1.02 })); return; }
  if (e === 'transforma') {      // la W lo atrapa: se encoge en violeta, destello, y sale el muon gigante
    if (u < 0.45) { const k = u / 0.45; mvFantasma(c, K, Object.assign(base, { sx: 1 - 0.55 * k, sy: 1 - 0.5 * k, viol: k, Lk: 1 - 0.8 * k, amp: 12 * k, rot: Math.sin(te * 50) * 0.05 * k, nuc: 1 }));
      const cx = base.hx, cy = base.hy; c.fillStyle = '#d6b8ff'; for (let i = 0; i < 5; i++) { let x = cx + Math.cos(i * 1.26 + te * 9) * 44, y = cy + Math.sin(i * 1.26 + te * 9) * 34; for (let s = 0; s < 8; s++) { const nx = x + (cx - x) / 7 + ((i * 7 + s * 3 + Math.floor(te * 20)) % 5 - 2), ny = y + (cy - y) / 7 + ((i * 3 + s * 5) % 5 - 2); c.fillRect(Math.round(nx), Math.round(ny), 2, 2); x = nx; y = ny; } } return; }
    if (u < 0.6) { const k = (u - 0.45) / 0.15, r = Math.round(8 + 22 * k); c.fillStyle = '#c79bff'; c.beginPath(); c.arc(16, -60 + 30 * k, r, 0, 6.2832); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(14, -62 + 30 * k, r * 0.6, 0, 6.2832); c.fill(); return; }
    const k = (u - 0.6) / 0.4; mvMuon(c, 'muon_m0', 2 * (0.7 + 0.3 * k), 2 * (0.7 + 0.3 * k), [0.78, 0.6, 1, 0.85 * (1 - k)]);
    c.fillStyle = '#c79bff'; for (let i = 0; i < 9; i++) { const a = i * 0.7, d = 20 + 50 * k; c.fillRect(Math.round(Math.cos(a) * d), Math.round(-40 + Math.sin(a) * d * 0.7), 3 - Math.floor(k * 2), 3 - Math.floor(k * 2)); } return; }
  if (e === 'muere') {      // el muon gigante se frena, se agrieta y se deshace en sus productos
    const fr = 'muon_m' + (Math.floor(te * 6 * (1 - u)) % 4), k = clamp((u - 0.5) / 0.5, 0, 1);
    if (u < 0.5) { mvMuon(c, fr, 2, 2, [1, 1, 1, 0.5 * u]); c.fillStyle = '#ffffff'; for (let i = 0; i < 5; i++) { const a = i * 1.3 + 0.5, l = 6 + 40 * u; for (let s = 0; s < l; s += 2) c.fillRect(Math.round(Math.cos(a) * s), Math.round(-44 + Math.sin(a) * s), 1, 1); } return; }
    mvMuon(c, fr, 2 * (1 - 0.35 * k), 2 * (1 - 0.9 * k), [1, 1, 1, 0.5 + 0.5 * k]);
    for (let i = 0; i < 16; i++) { const a = i * 0.39 + 0.2, d = 10 + 70 * k, sz = Math.max(1, 4 - Math.floor(k * 3)); c.fillStyle = i % 3 ? '#b07aff' : i % 2 ? '#ffffff' : '#5ae6ff'; c.fillRect(Math.round(Math.cos(a) * d), Math.round(-36 + Math.sin(a) * d * 0.75 + 30 * k * k), sz, sz); }
    return; }
}
ente2('mensajero', {
  familia: 'leptones', papel: 'elite', nivel: 8,
  n: 'The Messenger', real: 'Cosmic neutrino KM3-230213A', simbolo: 'νμ',
  carga: 0, masaMeV: 1e-7, vidaS: Infinity, quarks: [], sabor: null, lepton: 'mu',
  clase: 'elite', anti: false, gemelo: null, monstruo: 'mensajero', vuela: true,
  vitrina: { pinta: mensPinta, dur: { nace: 0.9, avisa: 1.0, ataca: 1.0, transforma: 1.4, muere: 1.6, pose: 3 } },
  vistas: MENS_VISTAS,
  ficha: {
    lema: 'The most energetic neutrino ever seen.',
    nombre: 'Cosmic Neutrino', que: 'The neutrino KM3-230213A reached a detector under the Mediterranean with about 220 PeV. Only the weak force can touch it.',
    dato: 'This single particle carried as much energy as a ping pong ball dropped from a height of about one metre.',
    masaComp: 'Carries 220 PeV',
    beat: { foton: 'Immune', gluon: 'Immune', w: 'Changes it', z: 'Weak' },
  },
  pruebas: {
    foton: { efecto: 'atraviesa', linea: 'Passes through. No charge for light to grab.' },
    gluon: { efecto: 'atraviesa', linea: 'Passes through. No quarks for the strong force.' },
    w: { efecto: 'transforma', linea: 'Caught. The W turns it into a very energetic muon, as in the real detector.' },
    z: { efecto: 'poco', linea: 'The Z only bumps a nucleus. The neutrino flies on.' },
  },
  decay: [{ p: 1, productos: ['e', 'anu_e', 'nu_mu'], rot: 'A W turns it into a muon, which later breaks into an electron and two neutrinos.' }],
  tabs: {
    caso: { cab: 'CASE FILE νμ 05. NIGHT 8. HALL F.',
      vis: 'Glass spheres on strings filled the shaft building. Then something crossed it three times, under a second each time, and the water tanks on the roof glowed blue.',
      varela: 'KM3-230213A. A muon neutrino seen on 13 February 2023 by the ARCA detector, 3450 metres under the sea off Sicily. It carried about 30,000 times the energy of a proton in the LHC at CERN. It is the most energetic neutrino ever seen, and nobody knows yet where it came from.',
      souto: 'The Messenger. It is very fast. When the glass balls light up in a row, that row is its path. Step off it and keep the W ready.',
      tu: (st) => st.cambiados ? 'Caught ' + st.cambiados + (st.cambiados === 1 ? ' time.' : ' times.') + ' Each time the W left a muon behind.' : 'Seen ' + (st.vistos || 0) + (st.vistos === 1 ? ' time.' : ' times.') + ' Not caught yet.',
      frag: { n: 5, arco: 3, txt: 'Night 8, at the top of the shaft. The Messenger crossed three times and nobody can say where it came from. Down in Hall D the counters drew my steps again, and the delay is only half a second now. Whatever is down there is learning to keep up.' } },
    physics: [['What it is', 'A muon neutrino with about thirty thousand times the energy of a proton in the LHC beam. That is the energy of a ping pong ball dropped from a little over a metre, packed into one particle.'],
      ['How it is seen', 'A neutrino has no charge, so it makes no light. When it hits a nucleus through a W, a muon comes out. The muon flies faster than light does in water and leaves a cone of blue Cherenkov light.']],
    hall: [['In the hall', 'It crosses three times, from three directions, at the speed of light of the hall.', 'The spheres light up along its line first. Fire the W into that line just as it passes.']],
    history: { fecha: '13 February 2023', quien: 'KM3NeT collaboration', donde: 'ARCA, 3450 m under the sea off Sicily',
      imagen: 'Glass spheres on vertical lines in the dark sea. A third of them lit up at once.',
      txt: ['At 01:16 UTC on 13 February 2023 a muon crossed the ARCA detector almost flat, 0.6 degrees above the horizon.', 'Only 21 of its lines were in the water. 3672 of its light sensors fired, about a third.', 'The muon alone carried a bit more than half of the energy of the neutrino. The paper came out in Nature on 12 February 2025.'] },
    rigour: { real: ['Only the weak force touches a neutrino.', 'A W turns a muon neutrino into a muon.', 'In water the cone of blue light of the muon opens at 41 degrees.', 'The spheres are like the KM3NeT modules, glass balls with 31 light sensors each.'],
      game: ['A real neutrino crosses the hall in a few billionths of a second.', 'A neutrino makes no light itself. The blue corridor is invented for the game.', 'A real muon does not fight. It lives 2.2 millionths of a second.'] },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), leptons.","KM3NeT Collaboration, Journal of Physics G 43, 084001 (2016).","KM3NeT Collaboration, Nature 638, 376 (2025).","KM3NeT, press release, 12 February 2025, km3net.org."],
});
