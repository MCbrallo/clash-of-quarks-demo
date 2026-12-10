// El Omega menos, jefe del nivel 3. La pelea de la sala.
// La pelea de la cámara de burbujas se queda. El cuerpo nuevo, su ficha ente2 'omega'
// y sus cuadros en ocho direcciones viven en ente_omega.js, que va después del kit. Aquí, el tipo jefeOmega, sus fases, sus ataques,
// la producción del haz que da Λ K⁻, el momento épico del decuplete y la foto de 1964 en el suelo.
// Tres quarks extraños. Gell-Mann ordenó los bariones pesados en un triángulo de diez y en 1962 dio la carga, la masa y la extrañeza del que faltaba abajo.
// Brookhaven lo encontró en febrero de 1964 en una foto de cámara de burbujas entre unas cien mil. Se deshace en cadena por la débil: Ω⁻ → Ξ⁰ π⁻, Ξ⁰ → Λ π⁰, Λ → p π⁻.
// En la cámara hay un campo magnético que sale de la pantalla. Lo que tiene carga se curva, las negativas a la izquierda y las positivas a la derecha,
// y si pierde energía se enrosca en espiral. Lo neutro no deja traza. Prefijo om para no chocar con nadie.
'use strict';
const OM_F = [{ n: 'OMEGA MINUS', s: 'Ω⁻', S: -3, mev: 1672, tf: 1 }, { n: 'XI ZERO', s: 'Ξ⁰', S: -2, mev: 1315, tf: 0 }, { n: 'LAMBDA', s: 'Λ', S: -1, mev: 1116, tf: 0 }];
// Los colores de la sala, del violeta de la extrañeza y de las cargas de la biblia.
// Este archivo va antes que el kit (construye.py pone jefe_*.js antes de ente_*.js), así que aquí van cifras de respaldo y ente_omega.js
// las vuelve a sacar de BIBLIA al cargar (omColoresSala). Los bots de bots.sh no cargan ente_* y se quedan con estas
const OM_HP = 14500, OM_ENTRA = 5.4, OM_TOCA = 1.85,      // OM_TOCA.
  OM_TIZA = [0.9, 0.94, 1], OM_AZUL = [0.25, 0.45, 0.95], OM_ORO = [1, 0.84, 0.36];
let OM_K = [0.18, 0.72, 1], OM_PIM = [0.39, 0.79, 1], OM_PROT = [1, 0.6, 0.16], OM_POS = [1, 0.72, 0.5], OM_VIO = [0.72, 0.53, 1], OM_GRIS = [0.71, 0.74, 0.85];
const OM_DECU = [['Δ', -5.4, 2.5], ['Δ', -1.8, 2.5], ['Δ', 1.8, 2.5], ['Δ', 5.4, 2.5], ['Σ*', -3.6, 0.1], ['Σ*', 0, 0.1], ['Σ*', 3.6, 0.1], ['Ξ*', -1.8, -2.3], ['Ξ*', 1.8, -2.3], ['?', 0, -4.7]];
// las aristas del triángulo de diez, de vecino a vecino
const OM_ARISTA = [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [7, 8], [0, 4], [1, 4], [1, 5], [2, 5], [2, 6], [3, 6], [4, 7], [5, 7], [5, 8], [6, 8], [7, 9], [8, 9]];
m9Tipo('jefeOmega', { hp: OM_HP, r: 1.6, vel: 1.4, rs: [46, 15], q: 3, alto: 124, jefe: true }, [1, 2, 1]);
JEFES9.jefeOmega = { entra() { const m = m9Jefe('jefeOmega', 0, -4.7, OM_HP, OM_ENTRA); m.z = 14; m.forma = 0; TABLA[0].jefeOmega = 1; m.armTxt = 'Not now'; m.cd = 2.2; m.nAt = 0; m.trazas = []; m.mini = []; j1Limpia(true);
    if (typeof CINE !== 'undefined' && CINE && CINE.m9) { const p = pies(0, -4.7); CINE.cam = [p[0] - VW / 2, p[1] - VH * 0.54]; CINE.vel = 1.6; } G.jefe.entra = 4.4; return m; },
  reintento() { const r = m9Reintento([1, 0.66, 0.33]); if (r) { j1Limpia(); const m = G.jefe.m; m.je9 = null; m.cd = 2.2; m.z = 0; m.mini = []; } return r; } };
// el camino de algo con carga en el campo: se integra igual que j1Paso, así el aviso del suelo es justo el camino de verdad
function omCamino(x, y, vx, vy, w, dw, frena, dur) { const pts = [[x, y]]; let t = 0; const h = 1 / 60; while (t < dur) { if (dw) w += dw * h; const c = Math.cos(w * h), s = Math.sin(w * h), nvx = vx * c - vy * s; vy = vx * s + vy * c; vx = nvx; if (frena) { const k = 1 - frena * h; vx *= k; vy *= k; } x += vx * h; y += vy * h; t += h;
    if (Math.abs(x) > LIM.x + 1 || y < LIM.y0 - 1 || y > LIM.y1 + 1) break; if (Math.hypot(x - pts[pts.length - 1][0], y - pts[pts.length - 1][1]) > 0.6) pts.push([x, y]); } pts.push([x, y]); return pts; }
// una partícula con carga que deja traza de burbujas. q es el signo: negativa gira a la izquierda (w > 0), positiva a la derecha
function omCargada(m, o, aviso, wZona) {
  const pts = omCamino(o.x, o.y, o.vx, o.vy, o.w || 0, o.dw || 0, o.frena || 0, o.dur), t = G.t, tr = { pts: [], col: o.col, t0: t + aviso, vida: 14 };
  j1Zona({ k: 'arco', pts, w: wZona || 1.4, t1: t + aviso, col: o.col, burbujas: true, dura: 0.1 });
  (m.pend = m.pend || []).push({ t: t + aviso, f: () => { if (m.muerto || m.e9 !== 'vive') return; m.trazas.push(tr); if (m.trazas.length > 28) m.trazas.shift(); j1Orbe(Object.assign(o, { burbujas: true, luz: 1, cola: 12, fuente: 'jefeOmega', paso: (q) => { tr.tUlt = G.t; const L = tr.pts[tr.pts.length - 1]; if (!L || Math.hypot(q.x - L[0], q.y - L[1]) > 0.35) tr.pts.push([q.x, q.y]); } })); SON.embiste(o.x, o.y); } });
}
const omAtaca = (m, x, y) => { m.tAt = G.t; m.atP = { x, y }; };
M9.jefeOmega = {
  get frame0() { return M.frames && M.frames.om15_v180_q ? 'om15_v180_q' : 'j1om_m0'; },
  paso(m, dt) {
    const J = G.J, B = G.jefe, t = G.t, T = TIPOS.jefeOmega; m9Armadura(m); jm1Tope(m, B); m.tNo = G.t; m.jt += dt; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0; m.anda = false;
    if (m.pend) { const ya = m.pend.filter(p => t >= p.t); m.pend = m.pend.filter(p => t < p.t); ya.forEach(p => p.f()); }
    if (m.e9 === 'entra') { omEntrada(m, dt); m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { omMuerte(m, dt); m.hpAnt = m.hp; return; }
    // lo que sale de las lambdas del haz (un protón y un pión de cada V) es de la cascada y se va con el jefe
    for (const o of G.mon) if (!o.jefe9 && !o.muerto && o.deLambda !== undefined && o.deLambda >= (m.tLam0 || 1e9)) o.jefe9 = true;
    // la cadena: cada tercio de vida es un paso de la débil, con su pión
    if (m.forma === 0 && m.hp <= B.hpMax * 0.66) omPaso(m, 1); else if (m.forma === 1 && m.hp <= B.hpMax * 0.33 && m.je9 !== 'salta') omPaso(m, 2);
    if (m.hp <= 0) { if (m.forma < 2) m.hp = 1; else { m9Muere(m, 3.8); j1Limpia(); m.pend = []; m9Radio('New York, 1964. One photo out of a hundred thousand. The gap in the table was filled.', 'varela'); m.hpAnt = m.hp; return; } }
    const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01, ux = dx / d, uy = dy / d, v = T.vel * (m.forma === 1 ? 1.8 : 1); m.esp = dx < 0;
    if (m.je9 !== 'salta') { const x0 = m.x, y0 = m.y; if (d > (m.forma === 1 ? 6 : 4.5)) { m.x += ux * v * dt; m.y += uy * v * dt; } else if (m.forma === 1) { m.x -= uy * v * dt; m.y += ux * v * dt; }
      const ds = Math.hypot(m.x - x0, m.y - y0); if (ds > 0) { m.anda = true; m.dist = (m.dist || 0) + ds; }
      if (d < OM_TOCA) { if (danaJugador(22, m.x, m.y, OM_VIO, 'jefeOmega')) j1Empuja(ux * 14, uy * 14, 0.3); } }
    m.cd -= dt;
    if (m.forma === 0 && m.cd <= 0) { const n = ++m.nAt; omAtaca(m, J.x, J.y);
      if (n % 3 === 0) { omEspirales(m); m.cd = 2.0; }
      else if (n % 5 === 2 && omHazOmega(m)) m.cd = 2.3;
      else { omKaon(m); if (n % 4 === 1) omKaon(m, true); m.cd = 2.1; } }      /* Cadencia de la fase 1 un 20 % más alta, roce de 18 a 22 */
    if (m.forma === 1 && m.cd <= 0) { m.nAt++; omPar(m); if (m.nAt % 3 === 0) { const a = Math.atan2(dy, dx) + ent(-0.6, 0.6), r = Math.min(d, ent(3, 5)), q = m9Lejos(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r), n = engendra('bengala', q[0], q[1], { x: m.x, y: m.y }); if (!n.fantasma) { n.jefe9 = true; n.vida9 = 1.4 + azar(); } } m.cd = 2.3; }      /* Antes 3,0 */
    if (m.forma === 2) { if (!m.je9 && m.cd <= 0) { m.je9 = 'salta'; m.q = 0; m.sx = m.x; m.sy = m.y; m.bx = clamp(J.x, -LIM.x + 3, LIM.x - 3); m.by = clamp(J.y, LIM.y0 + 2, LIM.y1 - 2); SON.salto(m.x, m.y); j1Zona({ k: 'disco', x: m.bx, y: m.by, r: 2.8, t1: t + 1.3 * 0.75, col: OM_VIO, dura: 0.2 }); }
      if (m.je9 === 'salta') { m.q += dt / 1.3; const u = clamp((m.q - 0.3) / 0.45, 0, 1), e = m9Suave(u); m.x = m.sx + (m.bx - m.sx) * e; m.y = m.sy + (m.by - m.sy) * e; m.z = 6 * 4 * u * (1 - u);
        if (m.q >= 0.75 && !m.cayo2) { m.cayo2 = true; m.z = 0; SON.aterriza(m.x, m.y); const da = Math.hypot(J.x - m.x, J.y - m.y) < 2.8; if (da) danaJugador(26, m.x, m.y, OM_VIO, 'jefeOmega'); omOla(m); j1Impacto(m.x, m.y, OM_VIO, 0.9); j1Trozos(m.x, m.y, 0.5, 8, 7, [[0.66, 0.42, 1], [0.86, 0.76, 1]], 6, 1.8); omV(m); }
        if (m.q >= 1) { m.je9 = null; m.cayo2 = false; m.cd = 1.5; } } }
    m.x = clamp(m.x, -LIM.x + 2, LIM.x - 2); m.y = clamp(m.y, LIM.y0 + 1.5, LIM.y1 - 1.5); m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive'; },
  transforma(m, s) { jm1GolpeW(m, s, 30, 's → u. One step down the cascade'); j1Onda({ x: m.x, y: m.y, r0: 1, r1: 5, dur: 0.4, col: VIOL, gr: 8, lente: 6 }); SON.cambia(m.x, m.y); return true; },
  // neutro (Ξ⁰ y Λ), la luz no tiene carga que empujar y pasa. Se dice con el kit común y la radio la primera vez. El Gluon y la W siguen pegando
  inmune(m, f) { if (f !== 0 || !m.forma || m.e9 !== 'vive') return null; return { k: 'jefeOmega0', rot: 'IMMUNE', porque: 'Neutral now. Light has no charge to push', radio: 'Neutral now. Light walks right through it. | Gluon its quarks, or use the W.', quien: 'souto', z: 3, R: 2.6 }; },
  botArma(m, d, alG, pol) { if (!m.forma) return d > alG ? 0 : 1; return d < alG + 1 || pol.sinW ? 1 : 2; },
  mundo(m, dt) { j1Paso(dt); },
  botMueve(m, J, huye, huyeRecta) { const q = j1BotMueve(J, huye, huyeRecta); huye(m.x, m.y, m.forma === 1 ? 4 : 4.8, 4, false); for (const mi of m.mini || []) if (!mi.hecho) huye(mi.x, mi.y, 2.4, 3, false); return q; },
  dibuja(m, S, pon) { omDibuja(m, S, pon); },
  mundoD(m, S, pon) { omSala(m, S); j1Dibuja(S, pon); if (typeof jmPintaInmune === 'function') jmPintaInmune(S); },
  finD(f, S, pon, dtR) { if (G.jefe) { f.fuera = true; return; } j1Paso(Math.min(0.05, dtR)); j1Dibuja(S, pon); if (f.foto) omFotoPinta(f.foto, S, G.t - f.t0 + 2.4, Math.max(0, Math.min(1, (f.t0 + 9 - G.t) / 2)));
    if (!j1S().trozos.length && !j1S().restos.length && (!f.foto || G.t - f.t0 > 9)) f.fuera = true; },
  barra(m, B) { B.yRadio = 74; const Fm = OM_F[m.forma || 0]; return { n: Fm.n + ' ' + Fm.s, cifra: 'S = ' + Fm.S + ' · ' + Fm.mev + ' MeV', col: '#b68cff', colS: '#4a2a8a', pips: [0, 1, 2].map(i => i < -Fm.S), colPip: '#b68cff', titulo: 'OMEGA MINUS', sub: 'Three strange quarks. Predicted in 1962, found in 1964',
    extra: (ctx, x, y, w) => { const bx = x + w - 124; hplaca(bx, y, 124, 22, '#b68cff', { c: 3, relleno: 'rgba(16,8,30,0.85)' }); ptx(m.forma ? 'NEUTRAL · GLUON' : 'CHARGE −1 · PHOTON', bx + 62, y + 3, 14, m.forma ? '#9ad8ff' : '#ffd24a', 'center'); } }; },
};
function omKaon(m, otro) {      // un K⁻ del haz que fabricó al Ω cruza la cámara curvándose a la izquierda. Primero hierve su camino
  const J = G.J, lado = otro ? (m.ultLado || 1) * -1 : (azar() < 0.5 ? -1 : 1), x = lado * (LIM.x - 0.5), y = clamp(J.y + ent(-5, 5), LIM.y0 + 1, LIM.y1 - 1), v = 19, k = 0.075, R = 1 / k, dd = Math.hypot(J.x - x, J.y - y);
  const a0 = Math.atan2(J.y - y, J.x - x) - Math.asin(Math.min(1, dd / (2 * R))); m.ultLado = lado;
  omCargada(m, { x, y, z: 1, vx: Math.cos(a0) * v, vy: Math.sin(a0) * v, w: k * v, dur: 3, r: 0.8, dano: 14, tam: 7, col: OM_K, col2: BLANCO }, 1.05, 1.5);
  if (!m.dK) { m.dK = true; m9Radio('The magnet bends charged tracks. Minus ones curl left. Read the bubbles and step off.', 'souto'); }
}
function omEspirales(m) {      // rayos delta: electrones que pierden energía y se enroscan cada vez más cerrado
  const J = G.J, a0 = Math.atan2(J.y - m.y, J.x - m.x); SON.carga(0.8, m.x, m.y);
  for (let i = 0; i < 3; i++) { const a = a0 + (i - 1) * 0.7, v = 13; omCargada(m, { x: m.x + Math.cos(a) * 1.6, y: m.y + Math.sin(a) * 1.6, z: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 1.0, dw: 1.9, frena: 0.3, dur: 3.2, r: 0.7, dano: 9, tam: 5, col: M9_E, col2: BLANCO }, 0.85, 1.0); }
  if (!m.dE) { m.dE = true; texto(m.x, m.y + 6, 'electrons lose energy and spiral in', M9_E); }
}
// La producción del haz. Un K⁻ del haz da en un protón del hidrógeno y hace otro Ω⁻ (K⁻ p → Ω⁻ K⁺ K⁰, la reacción de 1964).
// Ese Ω⁻ se va por el canal de siempre, dos de cada tres veces, Λ K⁻. El K⁻ se curva a la izquierda hacia ti con su camino hirviendo
// Una a la vez. Así la cascada Ω⁻ → Λ K⁻ → p π⁻ sale entera
function omHazOmega(m) {
  const J = G.J; if (typeof TIPOS === 'undefined' || !TIPOS.lambda || G.mon.some(o => !o.muerto && o.t === 'lambda')) return false;
  let P = null; for (let k = 0; k < 12 && !P; k++) { const a = azar() * 6.283, r = ent(5.5, 8), x = J.x + Math.cos(a) * r, y = J.y + Math.sin(a) * r * 0.8; if (Math.abs(x) < LIM.x - 3 && y > LIM.y0 + 2.5 && y < LIM.y1 - 2.5 && Math.hypot(x - m.x, y - m.y) > 3) P = [x, y]; }
  if (!P) return false;
  const t = G.t, lado = P[0] < 0 ? -1 : 1, mi = { x: P[0], y: P[1], t0: t, t1: t + 1.3, hecho: 0, bx: lado * (LIM.x - 0.5), by: P[1] + ent(-2, 2) }; m.mini = (m.mini || []).filter(q => !q.hecho || t - q.hecho < 3); m.mini.push(mi);
  (m.pend = m.pend || []).push({ t: mi.t1, f: () => omMiniDecae(m, mi) }); SON.carga && SON.carga(1.3, P[0], P[1]); omAtaca(m, P[0], P[1]);
  texto(P[0], P[1] + 3, 'K⁻ p → Ω⁻ K⁺ K⁰', OM_VIO);
  if (!m.dH) { m.dH = true; m9Radio('The beam made another omega. Two times in three it becomes a lambda and a kaon.', 'varela'); }
  return true;
}
function omMiniDecae(m, mi) {
  if (m.muerto || m.e9 !== 'vive') return; mi.hecho = G.t; const J = G.J, a = Math.atan2(J.y - mi.y, J.x - mi.x);
  // el K⁻ te apunta y se curva a la izquierda. Lleva menos impulso que los del haz
  omCargada(m, { x: mi.x, y: mi.y, z: 1, vx: Math.cos(a - 0.35) * 16, vy: Math.sin(a - 0.35) * 16, w: 0.75, dur: 2.4, r: 0.75, dano: 10, tam: 6, col: OM_K, col2: BLANCO }, 0.85, 1.4);
  j1Onda({ x: mi.x, y: mi.y, r0: 0.6, r1: 5, dur: 0.45, col: OM_VIO, gr: 8, lente: 6 }); SON.decae && SON.decae(mi.x, mi.y); texto(mi.x, mi.y + 3, 'Ω⁻ → Λ K⁻', OM_VIO);
  // la Λ sale espalda con espalda con el K⁻, lejos de ti. Es una lambda de verdad de ente_lambda.js
  const e = G.estres; G.estres = true; const n = engendra('lambda', mi.x, mi.y, null, false); G.estres = e;
  if (n && !n.fantasma) { const b = a - 0.35 + Math.PI + ent(-0.3, 0.3); n.dir = [Math.cos(b), Math.sin(b)]; n.jefe9 = true; n.deOmega = G.t; n.visto = G.t; if (!m.tLam0) m.tLam0 = G.t; }
}
function omPar(m) {      // fase 2: un fotón invisible del π⁰ se convierte en un par. El electrón y el positrón se enroscan en sentidos opuestos
  const J = G.J, a = azar() * 6.283, r = ent(0.5, 2.5), x = clamp(J.x + Math.cos(a) * r, -LIM.x + 1, LIM.x - 1), y = clamp(J.y + Math.sin(a) * r, LIM.y0 + 1, LIM.y1 - 1), t = G.t, ang = Math.atan2(y - m.y, x - m.x); omAtaca(m, x, y);
  SON.carga(1.1, x, y); j1Zona({ k: 'disco', x, y, r: 1.7, t1: t + 1.15, col: [0.75, 0.9, 1], dura: 0.25, pega: (z) => { j1Impacto(z.x, z.y, [0.75, 0.9, 1], 0.6); if (Math.hypot(J.x - z.x, J.y - z.y) < z.r) danaJugador(14, z.x, z.y, BLANCO, 'jefeOmega'); } });
  for (const [col, sg] of [[M9_E, 1], [OM_POS, -1]]) { const aa = ang + sg * 0.35, v = 12; omCargada(m, { x, y, z: 1, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, w: sg * 1.4, dw: sg * 2.2, frena: 0.35, dur: 2.6, r: 0.7, dano: 9, tam: 5, col, col2: BLANCO }, 1.15, 1.0); }
  if (!m.dPar) { m.dPar = true; m9Radio('A photon leaves no track. Then it turns into a pair that curls both ways.', 'souto'); }
}
function omV(m) {      // fase 3: al caer, la Λ enseña su V. Un protón que gira a la derecha y un π⁻ a la izquierda, más cerrado porque lleva menos impulso
  const a = Math.atan2(G.J.y - m.y, G.J.x - m.x);
  omCargada(m, { x: m.x, y: m.y, z: 1, vx: Math.cos(a - 0.4) * 14, vy: Math.sin(a - 0.4) * 14, w: -0.5, dur: 2.4, r: 0.8, dano: 12, tam: 7, col: OM_PROT, col2: BLANCO }, 0.45, 1.4);
  omCargada(m, { x: m.x, y: m.y, z: 1, vx: Math.cos(a + 0.4) * 15, vy: Math.sin(a + 0.4) * 15, w: 1.6, dur: 2.0, r: 0.7, dano: 10, tam: 5.5, col: OM_PIM, col2: BLANCO }, 0.45, 1.2);
  texto(m.x, m.y + 5, 'Λ → p π⁻. A V from nowhere', OM_VIO);
}
// Al caer, la Λ suelta una onda de burbujas en anillo. Se ve el anillo en el suelo 0,8 s antes de que pegue.
// Quien está pegado al cuerpo o lejos se salva. A media distancia, de 2,8 a 5,2 m, duele. Obliga a decidir entre quedarse cerca o alejarse.
function omOla(m) {
  const J = G.J, x = m.x, y = m.y, t = G.t;
  j1Zona({ k: 'anillo', x, y, r0: 2.8, r1: 5.2, t1: t + 0.8, col: OM_VIO, dura: 0.3,
    pega: (z) => { j1Onda({ x: z.x, y: z.y, r0: z.r0, r1: z.r1, dur: 0.3, col: OM_VIO, gr: (z.r1 - z.r0) * M.PXM * 0.5, lente: 8 }); const d = Math.hypot(J.x - z.x, J.y - z.y); if (d > z.r0 - 0.3 && d < z.r1 + 0.3 && danaJugador(16, z.x, z.y, OM_VIO, 'jefeOmega')) j1Empuja((J.x - z.x) / (d || 1) * 12, (J.y - z.y) / (d || 1) * 12, 0.3); } });
  if (!m.vistos9) { m.vistos9 = 1; m9Radio('Every landing rings the floor. | Hug it or run. The middle hurts.', 'souto'); }
}
function omPaso(m, f) {
  const B = G.jefe; m.forma = f; TABLA[0].jefeOmega = OM_F[f].tf; m.tCambio = G.t; m.tPaso = G.t; m.pend = []; m.je9 = null; m.z = 0; m.mini = []; j1Limpia();
  m9PonFase(m, f + 1, f === 1 ? 'Ω⁻ → Ξ⁰ π⁻' : 'Ξ⁰ → Λ π⁰', f === 1 ? 'One strange quark less. Neutral now' : 'One strange quark left');
  G.destello = 0.8; G.parada = 0.14; tiembla(10); SON.decae(m.x, m.y); j1Onda({ x: m.x, y: m.y, r0: 1, r1: 18, dur: 0.8, col: OM_VIO, gr: 14, lente: 16 }); j1Trozos(m.x, m.y, 3.5, 18, 10, [[0.66, 0.42, 1], [0.86, 0.76, 1], BLANCO], 6, 2.6);
  // la aguja de ese quark extraño se quiebra y cae
  m.aguja = { t0: G.t, q: f === 1 ? 1 : 0, x: m.x, y: m.y, esp: m.esp };
  if (f === 1) { const a = azar() * 6.283; omCargada(m, { x: m.x, y: m.y, z: 1, vx: Math.cos(a) * 15, vy: Math.sin(a) * 15, w: 0.9, dur: 2, r: 0, dano: 0, tam: 6, col: OM_PIM, col2: BLANCO, fin: (o) => { const q = m9Lejos(o.x, o.y), n = engendra('pion', q[0], q[1], null, true); if (!n.fantasma) { n.cd = 2; n.jefe9 = true; } } }, 0.05, 1.2);
    m9Radio('One step down. Omega to Xi and a pion. | Neutral now, no track. Gluon it.', 'souto'); }
  else {
    // El momento épico. El decuplete entero se enciende en el suelo mientras la cascada suelta tres π⁰ a la vez, seis fotones con huecos.
    // Es del jefe y sale en su pelea. Pregunta epicoLibreJefe y se apunta con epicoToma, la regla de los jefes del árbitro común
    const libre = typeof epicoLibreJefe === 'function' ? epicoLibreJefe('omega') : true;
    if (libre && typeof pi0Trio === 'function') { pi0Trio(m); m.epico = G.t; const tr = G.p0 && G.p0.trio, cx = tr ? tr.cx : G.J.x, cy = tr ? tr.cy : G.J.y, k = 1.35; m.epicoC = [clamp(cx, -LIM.x + 9, LIM.x - 9), clamp(cy + 0.6 * k, LIM.y0 + 7, LIM.y1 - 5), k]; if (typeof epicoToma === 'function') epicoToma('omega', 5, () => G.mon.some(o => !o.muerto && o.t === 'bengala' && o.trio)); }      
    else { const px = clamp(m.x + 2, -LIM.x, LIM.x); for (const s of [0, Math.PI]) j1Onda({ x: px, y: m.y, r0: 0.3, r1: 3.2, dur: 0.45, col: BLANCO, gr: 8, lente: 4 }); texto(px, m.y + 1.6, 'π⁰ → γγ', BLANCO); }
    m9Radio('Lambda now. One strange quark left. | Gluon it. Every fall draws a V.', 'souto'); }
  m.cd = 2.4;
}
function omEntrada(m, dt) {
  const t = m.jt; if (t < 3.2) { m.z = 14; return; }
  const u = clamp((t - 3.2) / 0.55, 0, 1); m.z = 14 * (1 - u * u);
  if (u >= 1 && !m.cayo) { m.cayo = true; m.z = 0; G.parada = 0.16; tiembla(12); G.destello = 0.8; SON.choque(m.x, m.y); j1Impacto(m.x, m.y, OM_VIO, 1.5); j1Onda({ x: m.x, y: m.y, r0: 2, r1: 30, dur: 1.0, col: OM_TIZA, gr: 14, lente: 16 });
    j1Trozos(m.x, m.y, 1, 22, 12, [OM_TIZA, [0.66, 0.42, 1], BLANCO], 5, 3); const p = pies(m.x, m.y, 0.5); chispas(p[0], p[1], 90, BLANCO, OM_TIZA, 60, 380, -Math.PI / 2, 1.6, 300, 1.0, 2); }
  if (t >= OM_ENTRA) { m9FinEntrada(m); m.cd = 2.2; m9Radio('Gell-Mann left a gap in his table in 1962 and said what would fill it. Here it is.', 'varela'); }
}
// La foto de 1964 en el suelo (Barnes y otros, PRL 12, 204). K⁻ p → Ω⁻ K⁺ K⁰. Ω⁻ → Ξ⁰ π⁻. Ξ⁰ → Λ π⁰. Λ → p π⁻. Los dos fotones del π⁰
// se hicieron pares electrón positrón en el hidrógeno, cosa rara, y gracias a eso se pudo medir el Ξ⁰. Lo neutro no deja traza y va a trazos.
// Cada traza lleva su hora para dibujarse en el orden del suceso, su color de carga y su nombre
function omArco(O, f0, k, L) { const out = []; for (let s = 0; s <= L + 1e-6; s += 0.3) { const f = f0 + k * s; out.push(Math.abs(k) < 1e-6 ? [O[0] + Math.cos(f0) * s, O[1] + Math.sin(f0) * s] : [O[0] + (Math.sin(f) - Math.sin(f0)) / k, O[1] - (Math.cos(f) - Math.cos(f0)) / k]); } return out; }
function omEspiral(O, f0, k0, dk, L) { const out = [[O[0], O[1]]]; let x = O[0], y = O[1], f = f0, k = k0; for (let s = 0; s < L; s += 0.15) { k += dk * 0.15; f += k * 0.15; x += Math.cos(f) * 0.15; y += Math.sin(f) * 0.15; if (Math.round(s / 0.15) % 2 === 0) out.push([x, y]); } return out; }
function omFoto64(x0, y0) {
  const T = [], fin = (P) => P[P.length - 1], N = (a, b, txt, u0, col) => T.push({ pts: [a, b], neutro: true, txt, u0, col: col || OM_GRIS });
  const haz = omArco([-17, 0.8], -0.02, 0.012, 11); T.push({ pts: haz, txt: 'K⁻', u0: 0, col: OM_K, w: 1 }); const A = fin(haz);
  const kp = omArco(A, 0.95, -0.07, 9); T.push({ pts: kp, txt: 'K⁺', u0: 0.18, col: OM_PROT, w: 1 });
  N(A, [A[0] + 3.5, A[1] - 2.8], 'K⁰', 0.18);
  const om = omArco(A, -0.2, 0.06, 2.6); T.push({ pts: om, txt: 'Ω⁻', u0: 0.2, col: mezcla(OM_VIO, BLANCO, 0.2), w: 2 }); const Bv = fin(om);
  const pi1 = omEspiral(Bv, -1.3, 0.18, 0.025, 11); T.push({ pts: pi1, txt: 'π⁻', u0: 0.32, col: OM_K, w: 1 });
  const C = [Bv[0] + 4.6, Bv[1] + 0.9]; N(Bv, C, 'Ξ⁰', 0.32);
  const D = [C[0] + 3.4, C[1] + 1.4]; N(C, D, 'Λ', 0.46);
  const G1 = [C[0] + 1.2, C[1] + 4.2], G2 = [C[0] + 2.4, C[1] - 3.3]; N(C, G1, 'γ', 0.46, OM_ORO); N(C, G2, 'γ', 0.46, OM_ORO);
  for (const [G, a] of [[G1, 1.4], [G2, -1.2]]) { T.push({ pts: omEspiral(G, a + 0.15, 0.25, 0.12, 4.5), txt: 'e⁻', u0: 0.6, col: M9_E, w: 0, chico: true }); T.push({ pts: omEspiral(G, a - 0.15, -0.25, -0.12, 4.5), txt: 'e⁺', u0: 0.6, col: OM_POS, w: 0, chico: true }); }
  const p = omArco(D, 0.1, -0.035, 9); T.push({ pts: p, txt: 'p', u0: 0.62, col: OM_PROT, w: 2 });
  const pi2 = omArco(D, 0.95, 0.16, 7); T.push({ pts: pi2, txt: 'π⁻', u0: 0.62, col: OM_K, w: 1 });
  // cabe en la sala. Se centra en ti, que es donde mira la cámara, y no se sale
  let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9; for (const r of T) for (const q of r.pts) { xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]); }
  const s = Math.min(1, (2 * LIM.x - 4) / (xb - xa), (LIM.y1 - LIM.y0 - 4) / (yb - ya)), cx = clamp(x0 - (xa + xb) / 2 * s, -LIM.x + 2 - xa * s, LIM.x - 2 - xb * s), cy = clamp(y0 - (ya + yb) / 2 * s, LIM.y0 + 2 - ya * s, LIM.y1 - 2 - yb * s);
  for (const r of T) r.pts = r.pts.map(q => [cx + q[0] * s, cy + q[1] * s]);
  return { T, x: cx, y: cy, A: [cx + A[0] * s, cy + A[1] * s] };
}
// La foto se dibuja en el orden del suceso. ed son los segundos desde que empieza, al es la opacidad
function omFotoPinta(F, S, ed, al) {
  if (al <= 0.01) return; const k = clamp(ed / 2.4, 0, 1);
  for (const r of F.T) { const v = clamp((k - r.u0) / 0.16, 0, 1); if (v <= 0) continue; const P = r.pts, n = Math.max(2, Math.ceil(P.length * v));
    if (r.neutro) { const a = S(pies(P[0][0], P[0][1], 0.05)), b = S(pies(P[0][0] + (P[1][0] - P[0][0]) * v, P[0][1] + (P[1][1] - P[0][1]) * v, 0.05)); PIN.linea(a[0], a[1], b[0], b[1], 1.6, r.col, 0.6 * al, 1.6, 7, 0); }
    else for (let i = 0; i < n; i++) { const q = S(pies(P[i][0], P[i][1], 0.05)), gr = r.w === 2; if (i % 2 === 0) PIN.mancha(q[0], q[1], gr ? 9 : 6, gr ? 6 : 4, r.col, 0.38 * al, 1.3);
      j1Bola(q[0] + Math.sin(i * 2.7) * 1.5, q[1] + Math.cos(i * 1.9) * 1.2, r.chico ? 1.4 : gr ? 2.8 : 1.9, i % 3 === 0 ? mezcla(r.col, BLANCO, 0.55) : BLANCO, 0.9 * al, 1.6); }
    if (v > 0.6) { const L = r.neutro ? [P[0][0] + (P[1][0] - P[0][0]) * 0.55, P[0][1] + (P[1][1] - P[0][1]) * 0.55] : P[Math.min(P.length - 1, Math.floor(P.length * (r.chico ? 0.9 : 0.62)))], q = S(pies(L[0], L[1], 0.05)); ktxMundo(r.txt, q[0] + 8, q[1] - 10, al * clamp((v - 0.6) / 0.3, 0, 1)); } }
  const q = S(pies(F.A[0] - 2, F.A[1] - 4.5, 0.05)); ktxMundo('BROOKHAVEN 1964', q[0], q[1], al * clamp((k - 0.1) / 0.2, 0, 1));
}
function omMuerte(m, dt) {
  const t = m.jt; if (t > 0.15 && !m.foto) { m.foto = omFoto64(G.J.x, G.J.y); m.foto.t0 = G.t; G.parada = 0.3; G.destello = 1; tiembla(12); SON.choque(m.x, m.y); SON.gamma && SON.gamma(m.x, m.y);
    j1Onda({ x: m.x, y: m.y, r0: 1, r1: 40, dur: 1.4, col: OM_VIO, gr: 18, lente: 22 }); j1Trozos(m.x, m.y, 3, 30, 14, [[0.66, 0.42, 1], OM_TIZA, AMAR], 6, 3.4); }
  if (t > m.durMuere) { mide('jefeOmega'); (m9S().fin = m9S().fin || []).push({ t: 'jefeOmega', foto: m.foto, t0: G.t }); m9Cierra(m, 'Omega minus found'); m9S().fin = m9S().fin.filter(q => !q.fuera); }
}
// Hacia dónde mira (direcciones). Ω⁻ anda hacia ti y al lanzar mira a donde apunta. Ξ⁰ te rodea y te mira de reojo. Λ salta por su línea
function omRumbo(m) {
  if (typeof dirElige !== 'function') return m.esp ? 270 : 90; const J = G.J, t = G.t;
  if (m.e9 === 'entra') return 180;
  if (m.e9 === 'muere') return m.d8 ? m.d8.g : 180;
  if (m.forma === 2 && m.je9 === 'salta') return dirElige(m, { dx: m.bx - m.sx || 0.01, dy: m.by - m.sy, ya: true, hist: 6 });
  if (m.tAt && t - m.tAt < 0.9 && m.atP) return dirElige(m, { mira: m.atP, ya: true, hist: 6 });
  if (m.forma === 1) return dirElige(m, { hacia: J, peso: 1.5, hist: 16 });
  if (!m.anda) return dirElige(m, { mira: J, hist: 14 });
  return dirElige(m, { hacia: J, peso: 0.6 });
}
function omEstado(m) {
  const t = G.t, at = m.tAt ? t - m.tAt : 9;
  if (m.e9 === 'entra') return ['q', 0];
  if (m.forma === 2) { if (m.je9 === 'salta') return ['s', m.q < 0.3 ? 0 : m.q < 0.72 ? 1 : 2]; return m.anda ? ['k', Math.floor(t * 2.4) % 2] : ['l', 0]; }
  if (m.forma === 1) { if (at < 0.8) return ['b', at < 0.3 ? 0 : 1]; return m.anda ? ['f', Math.floor(t * 2) % 2] : ['n', 0]; }
  if (at < 0.9) return ['a', at < 0.3 ? 0 : at < 0.6 ? 1 : 2];
  return m.anda ? ['m', Math.floor((m.dist || 0) / 1.0) % 4] : ['q', 0];
}
const OM_VIEJO = ['j1om_m0', 'j1xi_m0', 'j1lam_m0'];
function omDibuja(m, S, pon) {
  const t = G.t, e = m.e9; if (e === 'entra' && m.jt < 3.2) return; if (e === 'muere' && m.jt > 0.15) return;
  const E = omEstado(m), nuevo = typeof dirCuadro === 'function' && typeof OM_VISTAS !== 'undefined', C = nuevo ? dirCuadro(OM_VISTAS, omRumbo(m), E[0], E[1], OM_VIEJO[m.forma || 0], (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)) : { f: OM_VIEJO[m.forma || 0] + (Math.floor(t * 2.5) % 2), esp: m.esp }, viejo = !C.f.startsWith('om15');      /* ocho direcciones. */
  const sq = m.je9 === 'salta' && m.q < 0.3 ? 1 - 0.1 * m.q / 0.3 : 1, neutro = m.forma === 1, al = neutro ? 0.74 + 0.08 * Math.sin(t * 6) : 1, E1 = viejo ? 1.3 : 1;
  const borde = m.forma ? [OM_GRIS[0], OM_GRIS[1], OM_GRIS[2], 0.6] : undefined;      // Ξ⁰ y Λ son neutros. Contorno gris de la biblia
  m9Spr(pon, m, C.f, Object.assign({ ey: sq * E1, ex: (2 - sq) * E1, alfa: al, esp: C.esp }, borde ? { borde } : {}));
  const pm = pies(m.x, m.y, (m.z || 0) + 3.4), c = S(pm); foco(pm[0], pm[1], 90, OM_VIO, 1.0, 0.55);
  if (neutro) { PIN.lente(c[0], c[1], 56, 7 + 2 * Math.sin(t * 5)); PIN.anilloVivo(c[0], c[1] + 30, 34, 1.5, [0.6, 0.85, 1], 0.45); }
  else PIN.mancha(c[0], c[1], 66, 54, OM_VIO, 0.14, 1.6);
  if (m.je9 === 'salta' && m.q < 0.75) { const g = S(pies(m.x, m.y)); PIN.sombra(g[0], g[1], 44 - 16 * clamp(m.z / 6, 0, 1), 14, 0.5); }
}
// la sala: cámara de burbujas. Oscura y azul, burbujas que suben, el campo que sale de la pantalla y las trazas que se quedan. En la entrada, el decuplete en tiza
function omSala(m, S) {
  const t = G.t, e = m.e9, B = G.jefe, c = S(pies(0, 0)), u = e === 'entra' ? m9Suave((m.jt - 0.3) / 1.6) : 1, muere = e === 'muere' && m.jt > 0.15;
  if (u > 0) { for (let i = 0; i < 5; i++) PIN.sombra(c[0] + (i - 2) * 260, c[1], 300, 260, (muere ? 0.6 : 0.4) * u); PIN.mancha(c[0], c[1], 700, 420, OM_AZUL, 0.08 * u, 1.2);
    for (let gx = -24; gx <= 24; gx += 8) for (let gy = -12; gy <= 12; gy += 6) { const q = S(pies(gx + (gy % 12 ? 4 : 0), gy)); PIN.anillo(q[0], q[1], 7, 1.5, [0.5, 0.65, 1], 0.22 * u); PIN.mancha(q[0], q[1], 3, 3, [0.6, 0.75, 1], 0.4 * u, 1.2); }
    if (SUENA && azarV() < 0.7 * u) { const x = CX + entV(0, VW), y = CY + entV(VH * 0.3, VH); G.part.push({ x, y, vx: entV(-4, 4), vy: entV(-34, -14), g: 0, v: entV(0.8, 1.6), t: 0, c0: [0.9, 0.95, 1], c1: [0.4, 0.6, 1], tam: 1 }); } }
  // las trazas de burbujas. En la fase 3 no se borran
  const foto = B && B.fase === 3; let nb = 0;
  if (!muere) for (const r of m.trazas || []) { const ed = t - r.t0, k = foto ? 1 : clamp((r.vida - ed) / 3, 0, 1); if (ed < 0 || k <= 0) continue; const col = r.col;
    for (let i = 0; i < r.pts.length; i++) { const q = S(pies(r.pts[i][0], r.pts[i][1], 0.05)); if (q[0] < -20 || q[0] > VW + 20 || q[1] < -20 || q[1] > VH + 20) continue; if (i % 2 === 0) PIN.mancha(q[0], q[1], 9, 6, col, 0.42 * k, 1.3);
      if (nb++ < 1500) { const gr = i % 3 === 0, bx = q[0] + Math.sin(i * 2.7) * 2, by = q[1] + Math.cos(i * 1.9) * 1.5; j1Bola(bx, by, gr ? 2.6 : 1.7, gr ? mezcla(col, BLANCO, 0.55) : BLANCO, 0.85 * k, 1.6); } }      // burbujas de dos tamaños, con brillo
    if (r.tUlt && t - r.tUlt < 0.06 && r.pts.length > 2 && typeof fxCometa === 'function') { const a = S(pies(r.pts[r.pts.length - 1][0], r.pts[r.pts.length - 1][1], 0.3)), b = S(pies(r.pts[r.pts.length - 3][0], r.pts[r.pts.length - 3][1], 0.3)), l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; fxCometa(a[0], a[1], (a[0] - b[0]) / l, (a[1] - b[1]) / l, 46, 5, col, 0.95, { chispas: 0.6 }); } }
  // el decuplete en tiza: nueve casillas llenas y la de abajo vacía. Al caer el Ω se encienden una a una y la de abajo se llena.
  // En el momento épico (el paso a Λ con los tres π⁰) se enciende entero, con todas sus aristas. En la foto final, el triángulo con su Ω⁻
  const ep = m.epico ? t - m.epico : 99, epK = ep < 6 ? Math.min(1, ep / 0.6) * Math.min(1, (6 - ep) / 1) : 0;
  const kd = muere ? 0 : Math.max(epK, e === 'entra' ? m9Suave(m.jt / 0.9) : B && t - B.t0 < 11 ? Math.max(0, 1 - (t - B.t0 - OM_ENTRA - 3) / 2.5) : 0);
  if (kd > 0.01) { const O = epK > 0 && m.epicoC ? m.epicoC : [0, 0, 1], P = (i) => S(pies(O[0] + OM_DECU[i][1] * O[2], O[1] + OM_DECU[i][2] * O[2])), lleno = m.cayo || muere, ent0 = e === 'entra' ? 0 : 1, rafaga = epK > 0 ? 0.6 + 0.4 * Math.sin(t * 8) : 0;
    for (const [a, b] of OM_ARISTA) { const pa = P(a), pb = P(b), on = lleno ? clamp((m.jt - 3.75 - Math.max(a, b) * 0.08) / 0.3, 0, 1) * (1 - ent0) + ent0 : 0.6; j1Borde(pa[0], pa[1], pb[0], pb[1], epK > 0.05 ? mezcla(OM_TIZA, OM_VIO, 0.5) : OM_TIZA, (0.3 + 0.5 * epK) * kd * Math.max(on, 0.5), 4); }
    OM_DECU.forEach(([s, x, y], i) => { const p = P(i), vac = i === 9, on = e === 'entra' ? clamp((m.jt - 3.75 - (9 - i) * 0.09) / 0.25, 0, 1) : 1, lat = 0.6 + 0.4 * Math.sin(t * 6 - i * 0.6), col = vac ? (lleno ? OM_VIO : AMAR) : (on > 0.5 ? mezcla(OM_TIZA, OM_VIO, 0.35 + 0.4 * epK) : OM_TIZA);
      PIN.anillo(p[0], p[1], 22, 4, col, (vac ? 0.95 : (0.45 + 0.4 * on) * lat) * kd, vac && !lleno); PIN.disco(p[0], p[1], 22, col, (vac ? 0.14 : 0.04 + 0.12 * on + 0.2 * epK) * kd);
      if (epK > 0) { foco(p[0] + CX, p[1] + CY, 26, vac ? OM_VIO : OM_ORO, 0.8 * epK * (0.7 + 0.3 * rafaga), 0.25 * epK); j1Bola(p[0], p[1] - 4, vac ? 7 : 4.5, vac ? OM_VIO : mezcla(OM_ORO, BLANCO, 0.3), 0.8 * epK, 2.2); }
      if (muere) j1Bola(p[0], p[1] - 4, 6, OM_VIO, 0.8 * kd, 2.2); ktxMundo(vac ? (lleno ? 'Ω⁻' : '?') : s, p[0], p[1] - 14, (vac ? 1 : 0.4 + 0.6 * on) * kd); });
    const ps = epK > 0.3 ? S(pies(O[0], O[1] - 6.6 * O[2])) : S(pies(-10.5, -3.2));      /* en el momento épico, bajo la casilla del Ω⁻, lejos de la barra de arriba */ if (epK > 0.3) { ps[0] = clamp(ps[0], 170, VW - 170); ps[1] = clamp(ps[1], 110, VH - 120); } ktxMundo(epK > 0.3 ? 'THE DECUPLET, COMPLETE' : 'GELL-MANN 1962', ps[0], ps[1] - 10, kd); }
  if (e === 'entra' && m.jt > 2.0 && !m.cayo) { const p = S(pies(m.x, m.y)), k2 = m9Suave((m.jt - 2.0) / 1.2); PIN.mancha(p[0], p[1], 60 * k2, 36 * k2, OM_VIO, 0.6 * k2, 1.5); PIN.linea(p[0], p[1] - 420, p[0], p[1], 22 * k2, OM_VIO, 0.25 + 0.3 * k2, 2.5); PIN.linea(p[0], p[1] - 420, p[0], p[1], 7 * k2, [0.92, 0.85, 1], 0.6 * k2, 2); foco(p[0] + CX, p[1] + CY, 100, OM_VIO, 2 * k2, k2); }
  // los Ω⁻ que hace el haz. El K⁻ del haz que llega, el vértice con su aviso y la chispa violeta que se va en Λ K⁻
  for (const mi of m.mini || []) { const ed = t - mi.t0, p = S(pies(mi.x, mi.y)), b = S(pies(mi.bx, mi.by)); if (mi.hecho && t - mi.hecho > 0.6) continue;
    if (!mi.hecho) { const k = clamp(ed / (mi.t1 - mi.t0), 0, 1), w = S(pies(mi.bx + (mi.x - mi.bx) * Math.min(1, k * 1.8), mi.by + (mi.y - mi.by) * Math.min(1, k * 1.8)));
      PIN.linea(b[0], b[1], w[0], w[1], 2, OM_K, 0.6, 2, 6, -t * 120); m9Aro(p[0], p[1], (2.4 * M.PXM) * (0.4 + 0.6 * k), OM_VIO, 0.5 + 0.5 * k);
      if (k > 0.55) { const r = 6 + 4 * Math.sin(t * 20); j1Bola(p[0], p[1] - 14, r, OM_VIO, 0.9, 2.4); PIN.linea(p[0] - r * 1.6, p[1] - 14, p[0] + r * 1.6, p[1] - 14, 1.4, BLANCO, 0.8, 1.6); PIN.linea(p[0], p[1] - 14 - r * 1.6, p[0], p[1] - 14 + r * 1.6, 1.4, BLANCO, 0.8, 1.6); ktxMundo('Ω⁻', p[0], p[1] - 34, 1); foco(p[0] + CX, p[1] + CY - 14, 40, OM_VIO, 1.2, 0.5); } }
    else { const k = 1 - (t - mi.hecho) / 0.6; PIN.anilloVivo(p[0], p[1] - 10, 8 + 40 * (1 - k), 2 * k + 0.5, OM_VIO, k); } }
  // la aguja que se quiebra y cae al dar un paso la cascada
  if (m.aguja && t - m.aguja.t0 < 1.2) { const k = (t - m.aguja.t0) / 1.2, A = m.aguja, x = A.x + (A.esp ? -1 : 1) * 1.8 * k, z = 7.5 * (1 - k * k) + 0.2, p = S(pies(x, A.y, z)), r = 5 + 2 * Math.sin(k * 9);
    PIN.linea(p[0] - r, p[1] + r * 2, p[0] + r * 0.6, p[1] - r * 2.4, 6, OM_VIO, 1 - k * 0.5, 2.2); PIN.linea(p[0] - r, p[1] + r * 2, p[0] + r * 0.6, p[1] - r * 2.4, 2, [0.92, 0.85, 1], 1 - k * 0.5, 1.6);
    if (k > 0.85) { const q = S(pies(x, A.y)); chispas(q[0] + CX, q[1] + CY, 2, BLANCO, OM_VIO, 30, 160, -Math.PI / 2, 1.4, 200, 0.5, 2); } }
  if (muere && m.foto) omFotoPinta(m.foto, S, G.t - m.foto.t0, 1);
  if (muere) { const k = clamp((m.jt - 0.15) / 0.5, 0, 1), q = S(pies(0, -10.5)); ktxMundo('Ω⁻ → Ξ⁰ π⁻ → Λ π⁰ π⁻ → p π⁻ π⁰ π⁻', q[0], q[1], k); }
}
// El bestiario viejo y la práctica (practica.js lee de FICHAS.jefeOmega). La ficha que manda es la ente2 'omega'
m9Ficha('jefeOmega', { n: 'Amethyst Colossus', real: 'Omega baryon Ω⁻', fam: 'Baryon with three strange quarks', carga: '-1', masa: 1.78, masaTxt: '1672 MeV, about 1.8 protons', comp: 'Three strange quarks', quarks: ['Rs', 'Gs', 'Bs'],
    vidaReal: '82 picoseconds', siente: 'All three', ataca: 'K⁻ tracks curve across the bubble chamber. Then it cascades, Xi and Lambda.', truco: 'Photon while it is Ω⁻. Gluon once it turns neutral.',
    datoJuega: false, dato: 'Gell-Mann predicted its charge and mass in 1962. Brookhaven found it in 1964 in one bubble chamber photo.', fid: 'Simplificada', fidTxt: 'The cascade Ω⁻ → Ξ⁰ π⁻ → Λ π⁰ π⁻ is the real 1964 event. The beam makes extra omegas that decay to Λ K⁻.', cuadro: 'om15_v135_q', aviso: '',
    practica: { que: ['Three strange quarks. In 1962 a gap in a table of particles said it must exist.', 'Found in 1964 in one photo of bubble trails.'], ataca: ['Bubbles on the floor show where the kaons will curve. Then it jumps as a Lambda.', 'Leave the tracks and the violet disc.'], mata: ['Use the Photon while it has charge. Once the charge is gone, use the Gluon.', 'The W hurts it in every phase.'], fuerza: 0, n: 1, jefe: true, quien: 'varela', sale: () => window.__saca('jefeOmega') } },
  { sala: [['What it is here', 0, 'The boss of level 3. An amethyst colossus with three strange quarks. It falls into the empty box of the baryon decuplet, drawn in chalk on the floor, and the room turns into a bubble chamber.'], ['The chamber', 0, 'A magnetic field comes out of the screen. Charged things curve, negative to the left and positive to the right, and leave bubbles. Neutral things leave nothing.'],
      ['Phase one, Ω⁻', 0, 'K⁻ from the beam cross the chamber. Their path boils on the floor first. Electrons that lose energy spiral in. The beam also makes more omegas, and each one leaves a lambda and a kaon.'],
      ['Phase two, Ξ⁰', 0, 'A spike breaks off and a π⁻ runs. Now it is neutral glass, so the Photon passes through. A hidden photon turns into a pair in a pale disc. The electron and the positron curl opposite ways.'],
      ['Phase three, Λ', 0, 'The last strange quark. Its legs turn into a veil and it jumps at you. Each landing draws its V. A proton curls right and a π⁻ curls left. When it falls, the 1964 photo is drawn on the floor.']],
    rompe: [['What hurts it', 0, 'Ω⁻ has charge, so the Photon works, and its strange quarks feel the Gluon double.', 'Ξ⁰ and Λ are neutral. The Photon passes through and a grey IMMUNE shield says so. The Gluon still grips their quarks.'], ['*The W', 0, 'The W makes the weak decay that turns s into u. It hurts it in every phase.']],
    real: [['What it is', 2, 'sss. Spin 3/2. 1672 MeV. Strangeness minus three.', 'It decays by the weak force to Λ K⁻ 68 %, Ξ⁰ π⁻ 24 % and Ξ⁻ π⁰ 9 %.'], ['The prophecy', 3, 'In 1962 Gell-Mann arranged the heavy baryons in a triangle of ten. One corner was empty. He gave its charge, mass and strangeness. Brookhaven found it in 1964.']],
    rigor: [['What is real', 0, 'The quarks, the decuplet, the 1964 photo and the decay chain.'], ['What the game simplifies', 0, 'It does not fire kaons. The K⁻ tracks are the beam. The Lambda does not jump.']] },
  { espin: '3/2', decae: 'Ξ⁰ π⁻, then Λ π⁰', tam: 'Bigger than a proton', vida: '82 ps', observa: null });
