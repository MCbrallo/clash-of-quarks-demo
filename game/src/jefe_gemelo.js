// Jefe del nivel 10, el último. Tu gemelo de antimateria.
// El haz da en el cristal bajo tus pies y tu reflejo deja de copiarte. Sale del suelo hecho de antimateria. Misma masa, carga opuesta, tus mismas armas y tu ropa.
// La antipartícula de cada cosa tiene la misma masa y todas las cargas al revés (eléctrica, de color, débil). El fotón es su propia antipartícula.
// Si materia y antimateria se tocan se aniquilan y toda su masa sale como luz, E = m c². Juega muy bien. Esquiva lo que le tiras, castiga tus fallos,
// usa técnicas y ulti, y cambia de arma con la fase. Fase 1 espejo (Fotón, Gluon y Túnel), fase 2 al revés (W⁻, Colimador y la Descarga de la máquina),
// fase 3 aniquilación (copia la fuerza que llevas, Liana y el espejo CPT). Su muerte cierra la historia, amanece.
'use strict';
m9Tipo('jefeGemelo', { hp: 6000, r: 0.55, vel: 6, rs: [10, 4], q: 0, alto: 44, jefe: true }, [1, 1, 1]);
const GM_ROSA = [1, 0.32, 0.72], GM_CIAN = [0.3, 1, 1], GM_AMAR = [1, 0.95, 0.3], GM_ORO = [1, 0.86, 0.5];
const GM_ANTI = [[0.3, 1, 1], [1, 0.3, 1], [1, 1, 0.3]];      // los anticolores de los antiquarks: antirrojo cian, antiverde magenta, antiazul amarillo
// Las cifras del gemelo en un sitio, para medirlas y ajustarlas.
// racha, ataques seguidos antes de la ventana. vent, lo que dura la ventana (OPEN). ventMul, cuánto más le entra en ella. pares, cada cuánto salen pares e⁺e⁻ en la fase 3.
const GM_K = { hp: 5800, fotV: [13, 14, 16], fotD: [4, 5, 5], fotAv: [0.8, 0.72, 0.62], racha: [2, 2, 3], vent: [1.5, 1.3, 1.1], ventMul: 1.6, ventGrande: 2.4, cpt: [0.9, 1.4], cptD: 6, cptDur: 11, ultiCada: [20, 16], tira: 25, cortes: [0.7, 0.36], pares: [2.4, 3.2], parN: 3, parD: 8, parAv: 0.95, parV: 18, parL: 10 };
const GM_FASE = [
  { n: 'MIRROR', dodge: 0.45, lead: 0.35, dashCd: 1.5, atk: [1.8, 2.7], vel: 5.4 },
  { n: 'FLIPPED', dodge: 0.55, lead: 0.6, dashCd: 1.2, atk: [1.5, 2.3], vel: 5.9 },
  { n: 'ANNIHILATION', dodge: 0.65, lead: 0.8, dashCd: 1.0, atk: [1.2, 1.9], vel: 6.3 },
];
JEFES9.jefeGemelo = {
  entra() { const J = G.J, x = clamp(J.x + (J.x > 0 ? -7 : 7), -LIM.x + 3, LIM.x - 3), y = clamp(J.y + 1.5, LIM.y0 + 3, LIM.y1 - 3), m = m9Jefe('jefeGemelo', x, y, GM_K.hp, 8.2);      
    if (typeof CINE !== 'undefined' && CINE && CINE.m9) { const p = pies((J.x + x) / 2, (J.y + y) / 2, 1); CINE.cam = [p[0] - VW / 2, p[1] - VH * 0.36]; CINE.vel = 1.6; }
    G.jefe.entra = -0.6;      // sin rótulo hasta que el gemelo sale del suelo (gmEntra lo pone)
    m.g = { b: [], latigo: null, col: null, ulti: null, tunel: null, liana: null, clones: [], estela: [], st: 'mueve', sig: 0, dash: 0, dashCd: 0, dodgeCd: 0, tecSig: 0, ultiSig: 0, fx: -Math.sign(x - J.x) || 1, fy: 0, dist: 0, ve: 0, quieto: 0, J0: [J.x, J.y], lado: 1, dichos: {}, arma: 0, armaN: 'ANTI PHOTON', golpes: 0, aniq: 0, tAniq: -9, atur: 0 };
    m.armTxt = 'it saw it coming'; m.oculto9 = true;
    j4Radio([['{n}... why is your reflection walking?', 'souto'], ['That is not a reflection. Every charge in it is flipped. | It is you, made of antimatter.', 'varela'], ['Okay. Okay. Not okay.', 'estudiante'],
      ['It has your badge. It has your coffee stain.', 'souto'], ['Same mass, same weapons, same moves. | If it touches you, you both turn into light.', 'varela']]); return m; },
  reintento() { const B = G.jefe; if (!B) return false; const m = B.m, r = m9Reintento([1, GM_K.cortes[0], GM_K.cortes[1]]); if (r && m.g) { const g = m.g; g.b.length = 0; g.latigo = g.col = g.ulti = g.tunel = g.liana = null; g.clones.length = 0; g.st = 'mueve'; g.sig = G.t + 1.5; g.ultiSig = Math.max(g.ultiSig, G.t + 8); } return r; },
};
JEFES9.gemelo = JEFES9.jefeGemelo;
const gmF = () => GM_FASE[(G.jefe ? G.jefe.fase : 1) - 1];
const gmG8 = (fx, fy) => ((Math.round(Math.atan2(fx, -fy) * 180 / Math.PI / 45) * 45) % 360 + 360) % 360;
const gmPinta = (q, txt) => { const p = pies(q.x, q.y, 2.6); return p; };
// lo que tiene puesto quien juega en cada fuerza, para copiarlo
function gmArmas() { const J = G.J, I = J.inst || []; return [I[0] === 'laser' ? 'laser' : 'emisor', I[1] === 'chorro' ? 'chorro' : 'latigo', I[2] === 'canonZ' ? 'canonZ' : 'lanzaW']; }
const GM_NOM = { emisor: 'ANTI PHOTON', laser: 'ANTI LASER', latigo: 'ANTI GLUON WHIP', chorro: 'ANTI JET', lanzaW: 'W⁻ LAUNCHER', canonZ: 'Z CANNON' };
M9.jefeGemelo = {
  paso(m, dt) {
    const B = G.jefe, J = G.J, t = G.t, g = m.g; if (!g) return; m9Armadura(m); m.jt += dt; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0; j4RadioPaso();
    if (m.e9 === 'entra') { gmEntra(m, dt); m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { gmMuere(m, dt); m.hpAnt = m.hp; return; }
    const F = gmF(), u = m.hp / B.hpMax;
    if (B.fase === 1 && u <= GM_K.cortes[0]) { m9PonFase(m, 2, 'FLIPPED', 'It learns. W⁻, collimator and the machine itself'); g.ultiSig = t + 3.5; g.tecSig = t + 6; j4Radio([['It is learning from you. It dodges what you spam. | Hit it while it attacks.', 'souto']]); gmLimpia(g, true); }
    if (B.fase === 2 && u <= GM_K.cortes[1]) { m9PonFase(m, 3, 'ANNIHILATION', 'Opposite charges attract. Do not let it touch you'); g.ultiSig = t + 2.5; g.tecSig = t + 7; gmLimpia(g, true); j4Radio([['Opposite charges attract. It is pulling you in. | Keep walking away from it.', 'souto']]); }
    if (m.hp <= 0) { m.hp = 0; gmLimpia(g, false); m9Muere(m, 16); g.tm = 0; SON.hazCarga(1.5, m.x, m.y); return; }
    // ---- mirar, moverse y esquivar ----
    const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01, ux = dx / d, uy = dy / d; g.ve = Math.hypot(J.vx, J.vy); g.quieto = g.ve < 1 ? g.quieto + dt : 0;
    g.dashCd -= dt; g.dodgeCd -= dt; if (g.atur > 0) g.atur -= dt;
    let vx = 0, vy = 0; const ocupado = g.st !== 'mueve';
    if (g.dash > 0) { g.dash -= dt; vx = g.ddx * 21; vy = g.ddy * 21; m.arm = 0; m.armTxt = 'dodged'; if (t - (g.tEst || -9) > 0.05) { g.tEst = t; g.estela.push({ x: m.x, y: m.y, f: g.fr, t0: t }); } if (g.dash <= 0) { m.arm = 1; m.armTxt = 'it saw it coming'; } }
    else if (g.atur > 0) { vx = vy = 0; }
    else {
      if (!ocupado || g.st === 'apunta') { const quiero = g.arma === 1 && g.st === 'mueve' && g.sigArma === 1 ? 3.4 : B.fase === 3 ? 6.5 : 8, k = clamp((d - quiero) / 2.5, -1, 1); if (t > (g.ladoT || 0)) { g.ladoT = t + ent(1.2, 2.6); g.lado = azar() < 0.5 ? 1 : -1; }
        vx = ux * k + -uy * g.lado * 0.75; vy = uy * k + ux * g.lado * 0.75; vx += -m.x / LIM.x * 0.6; vy += -m.y / LIM.y1 * 0.6; const l = Math.hypot(vx, vy) || 1, v = F.vel * (g.st === 'apunta' ? 0.35 : 1); vx = vx / l * v; vy = vy / l * v; }
      if (!g.st.startsWith('ulti') && !g.st.startsWith('col') && g.st !== 'recula') gmEsquiva(m, g, F);      // lee tus disparos y se aparta. En la ventana no
    }
    m.x = clamp(m.x + vx * dt, -LIM.x + 0.8, LIM.x - 0.8); m.y = clamp(m.y + vy * dt, LIM.y0 + 0.8, LIM.y1 - 0.8); g.dist += Math.hypot(vx, vy) * dt; g.corre = Math.hypot(vx, vy) > 0.8;
    for (const o of G.objetos) { if (o.fuera) continue; const ex = m.x - o.x, ey = m.y - o.y, ed = Math.hypot(ex, ey) || 0.01; if (ed < 1.25) { m.x = o.x + ex / ed * 1.25; m.y = o.y + ey / ed * 1.25; } }
    if (!g.apuntaFijo) { g.fx = ux; g.fy = uy; }
    // Fase 3, cargas opuestas se atraen. Como Coulomb, más fuerte cuanto más cerca. Te arrastra hacia el abrazo ----
    if (B.fase === 3 && GM_K.tira > 0 && J.dash <= 0 && g.st !== 'recula' && !G.fin) { const k = Math.min(2.4, GM_K.tira / Math.max(1.2, d * d)) * dt; J.x = clamp(J.x - ux * k, -LIM.x + 0.5, LIM.x - 0.5); J.y = clamp(J.y - uy * k, LIM.y0 + 0.5, LIM.y1 - 0.5); g.tira = k / dt; } else g.tira = 0;
    // ---- la aniquilación: si os tocáis, la masa de los dos sale como luz ----
    if (d < 1.0 && J.inv <= 0 && J.dash <= 0 && g.dash <= 0 && t - g.tAniq > 1.5) gmAniquila(m, g);
    // ---- decidir ----
    if (!ocupado && g.atur <= 0 && g.dash <= 0) {
      if (B.fase >= 2 && t >= g.ultiSig) gmUlti(m, g);
      else if (t >= g.tecSig && d > 3) gmTecnica(m, g, d);
      else if (t >= g.sig) gmAtaca(m, g, d);
    }
    gmEstados(m, g, dt, d, ux, uy); gmBalas(m, g, dt); gmClones(m, g, dt); if (B.fase === 3) gmPares(m, g);
    g.estela = g.estela.filter(e => t - e.t0 < 0.3);
    if (g.st === 'recula') m.arm = G.ulti || G.descarga ? 1 : GM_K.ventMul;      // la ventana no multiplica las ultis, que ya tienen su tope del 12 al 14 %
    m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive' && !(m.g && m.g.dash > 0); },
  transforma(m) { const B = G.jefe, g = m.g; m.hp -= B.hpMax * 0.02; m.tCambio = G.t; g.atur = 0.6; texto(m.x, m.y + 3, 'W⁺ on W⁻. It staggers', VIOL); SON.cambia(m.x, m.y); if (g.st !== 'mueve' && !g.st.startsWith('ulti')) { g.st = 'mueve'; g.latigo = null; g.sig = G.t + 0.8; } return true; },
  dibuja(m, S, pon) { gmDibuja(m, S, pon); },
  mundoD(m, S, pon, dtR) { gmMundoD(m, S, pon, dtR); jmPintaInmune(S); },
  barra(m, B) { B.yRadio = 64; const g = m.g, f = B.fase; return { n: 'YOUR ANTIMATTER TWIN', cifra: m.e9 === 'entra' ? 'q = −q' : g.st === 'recula' ? 'OPEN ×' + GM_K.ventMul : g.armaN, col: '#ff5ab8', colS: '#3a1060', colCifra: '#9ff8ff', cortes: GM_K.cortes, titulo: 'YOUR ANTIMATTER TWIN', sub: 'Same mass. Opposite charge. Same weapons.' }; },
  botNo(m) { return m.e9 !== 'vive'; },
  botArma(m, d, alG) { return d < 3.2 ? 1 : 0; },
  botMueve(m, J, huye, huyeRecta, E, pol) { return gmBot(m, J, huye, huyeRecta, E, pol); },
};
M9.jefeGemelo.finD = (f, S, pon, dtR) => { if (G.t - f.t0 < 3) j4Pinta(S, dtR); };
function gmLimpia(g, deja) { g.b = g.b.filter(b => deja && b.k === 'foton'); g.latigo = g.col = g.tunel = g.liana = null; if (!deja) g.ulti = null; g.clones.length = 0; g.st = 'mueve'; g.apuntaFijo = false; g.sig = G.t + 1.2; g.racha = 0; if (G.jefe && G.jefe.m && G.jefe.m.g === g) G.jefe.m.arm = 1; }
// La ventana que se aprende. Cada disparo lo empuja hacia atrás (el momento se conserva) y tras unos cuantos tiene que plantar los pies.
// Ahí no esquiva y le entra más. Tras la Descarga, el espejo CPT o la liana la ventana es larga. Se ve con un aro dorado, OPEN y la cifra de la barra.
function gmTras(m, g, grande) {
  const B = G.jefe, t = G.t, f = B ? B.fase : 1; if (m.e9 !== 'vive') return false; g.racha = (g.racha || 0) + 1; if (!grande && g.racha < GM_K.racha[f - 1]) return false;
  g.racha = 0; g.st = 'recula'; g.t0 = t; g.dur = grande ? GM_K.ventGrande : GM_K.vent[f - 1]; g.apuntaFijo = false; g.latigo = null; g.dash = 0; m.arm = GM_K.ventMul; m.armTxt = 'OPEN';
  g.sig = Math.max(g.sig, t + g.dur + 0.45); g.tecSig = Math.max(g.tecSig, t + g.dur + 0.3); SON.cambia && SON.cambia(m.x, m.y); j4Golpe(m.x, m.y, 0.3, GM_ORO);
  if (!g.dichos.vent) { g.dichos.vent = 1; j4Radio([['Every shot kicks it back. Momentum is conserved. | When it plants its feet, it cannot dodge. Hit it then!', 'varela']]); }
  return true; }
// ---------- la entrada: tu reflejo en el cristal deja de copiarte y sale del suelo ----------
function gmEntra(m, dt) {
  const g = m.g, J = G.J, t = G.t, q = m.jt; J.x = g.J0[0]; J.y = g.J0[1]; J.vx = J.vy = 0; J.cd = Math.max(J.cd, 0.3); J.inv = Math.max(J.inv, 0.5);      // quien juega se queda mirando
  const dx = m.x - J.x, dy = m.y - J.y, d = Math.hypot(dx, dy) || 1; J.fx = dx / d; J.fy = dy / d;
  if (q < 3.2) { const u = m9Suave((q - 0.9) / 2.3); g.ref = { x: J.x + dx * u, y: J.y + dy * u, u, k: clamp((q - 0.3) / 0.8, 0, 1) }; g.fx = -J.fx; g.fy = -J.fy;
    if (q > 0.9 && azar() < dt * 10) j4Marca(g.ref.x, g.ref.y, 0.6, GM_ROSA, 1.6); }
  else { g.ref = null; m.oculto9 = false; }
  if (q >= 3.2 && !g.sale) { g.sale = t; if (G.jefe) { G.jefe.t0 = t; G.jefe.entra = 4.4; } G.parada = 0.12; G.destello = 0.9; tiembla(10); SON.choque(m.x, m.y); SON.gamma(m.x, m.y); j4Golpe(m.x, m.y, 1, GM_ROSA); j4Restos(m.x, m.y, 0.2, 40, [0.85, 0.95, 1], [0.5, 0.8, 1], 3, 9, 10, 1.5, 2);      // el cristal salta
    efecto({ k: 'onda', x: m.x, y: m.y, z: 0.2, r0: 10, r1: 260, dur: 0.8, col: GM_ROSA, gr: 3 }); }
  g.fx = -dx / d; g.fy = -dy / d;
  if (q >= 8.2) { m9FinEntrada(m); g.sig = t + 1.0; g.tecSig = t + 7; g.ultiSig = 1e9; }
}
// ---------- leer y esquivar ----------
function gmEsquiva(m, g, F) {
  const t = G.t, J = G.J; if (g.dodgeCd > 0 || g.dash > 0) return;
  let peligro = null;
  for (const s of G.tiros) { const v = Math.hypot(s.vx, s.vy) || 1, rx = m.x - s.x, ry = m.y - s.y, a = (rx * s.vx + ry * s.vy) / v; if (a < 0 || a > v * 0.4) continue; const lat = Math.abs(rx * s.vy - ry * s.vx) / v; if (lat < (s.k === 2 || s.k === 3 ? (s.r || 1.5) + 0.4 : 0.85)) { peligro = s; break; } }
  if (!peligro && G.laser && t - G.laser.t < 0.1 && G.laser.da && G.laser.obj === m.id) peligro = { vx: G.laser.x1 - G.laser.x0, vy: G.laser.y1 - G.laser.y0 };
  if (!peligro && J.fuerza === 1 && J.apreta && Math.hypot(J.x - m.x, J.y - m.y) < 5.4 && g.st === 'mueve') peligro = { vx: m.x - J.x, vy: m.y - J.y };      // el látigo es instantáneo: no se queda a su alcance
  if (!peligro) return;
  g.dodgeCd = 0.5; if (azar() > F.dodge + (g.st === 'mueve' ? 0 : -0.35)) return;      // no siempre lo ve venir. Mientras ataca, casi nunca
  const v = Math.hypot(peligro.vx, peligro.vy) || 1; let px = -peligro.vy / v, py = peligro.vx / v; if (azar() < 0.5) { px = -px; py = -py; }
  if (Math.abs(m.x + px * 3) > LIM.x - 1 || Math.abs(m.y + py * 3) > LIM.y1 - 1) { px = -px; py = -py; }
  if (g.dashCd <= 0) { g.dash = 0.18; g.dashCd = F.dashCd; g.ddx = px; g.ddy = py; g.fr = gmFrame(m, g); SON.dash && SON.dash(px); if (g.st === 'apunta' || g.st === 'carga') { g.st = 'mueve'; g.latigo = null; g.apuntaFijo = false; g.sig = t + 0.5; } }
  else { m.x = clamp(m.x + px * 0.6, -LIM.x + 0.8, LIM.x - 0.8); m.y = clamp(m.y + py * 0.6, LIM.y0 + 0.8, LIM.y1 - 0.8); }
}
// ---------- atacar con sus armas, que son las tuyas ----------
function gmAtaca(m, g, d) {
  const B = G.jefe, J = G.J, t = G.t, F = gmF(), A = gmArmas(); let f;
  if (B.fase === 3 && azar() < 0.55) f = J.fuerza;      // en la fase 3 copia la fuerza que llevas
  else if (d < 4.2) f = 1; else if (B.fase >= 2 && (g.quieto > 0.5 || azar() < 0.32)) f = 2; else f = azar() < 0.8 || d > 10 ? 0 : 1;
  if (B.fase === 1 && f === 2) f = 0;
  if (f === 1 && d > 7.5) { if (g.dashCd <= 0 && B.fase >= 2) { g.dash = 0.2; g.dashCd = F.dashCd; g.ddx = (J.x - m.x) / d; g.ddy = (J.y - m.y) / d; g.fr = gmFrame(m, g); } f = 0; }      // a por ti: cierra distancia
  g.arma = f; const idJ = (G.J.inst || [])[f], A9 = typeof ARMAS9 !== 'undefined' && idJ && ARMAS9[idJ]; g.armaN = A9 && !GM_NOM[idJ] ? ('ANTI ' + A9.n).toUpperCase() : GM_NOM[A[f]]; g.sigArma = f; const arma = A[f];      // si llevas un arma nueva, dice que la copia aunque dispare como la de serie de esa fuerza
  if (f === 0) { g.st = 'apunta'; g.t0 = t; g.dur = arma === 'laser' ? 0.8 : GM_K.fotAv[B.fase - 1]; g.arm0 = arma; g.apuntaFijo = false; SON.carga(g.dur, m.x, m.y);
    if (!g.dichos.foton) { g.dichos.foton = 1; j4Radio([['A photon is its own antiparticle. | Its light is exactly the same as yours.', 'varela']]); } }
  else if (f === 1) { g.st = 'carga'; g.t0 = t; g.dur = 0.6; g.arm0 = arma; g.latigo = { ang: Math.atan2(J.y - m.y, J.x - m.x), t0: t, chorro: arma === 'chorro' }; g.apuntaFijo = true; SON.carga(0.55, m.x, m.y);
    if (!g.dichos.gluon) { g.dichos.gluon = 1; j4Radio([['Its gluons carry anticolour. Cyan, magenta, yellow. | Stay out of the cone.', 'souto']]); } }
  else { g.st = 'lanza'; g.t0 = t; g.dur = 0.4; g.arm0 = arma; const tv = clamp(d / 12, 0.4, 1.4), lx = J.x + J.vx * tv * F.lead, ly = J.y + J.vy * tv * F.lead, q = m9Lejos(lx, ly); g.blanco = q; SON.carga(0.4, m.x, m.y);
    if (!g.dichos.W) { g.dichos.W = 1; j4Radio([['Your W is a W plus. Its is a W minus. | Same force, opposite charge.', 'varela']]); } }
  g.sig = t + ent(F.atk[0], F.atk[1]);
}
function gmEstados(m, g, dt, d, ux, uy) {
  const t = G.t, J = G.J, F = gmF(), B = G.jefe, e = t - g.t0;
  if (g.st === 'recula') { if (e >= g.dur) { g.st = 'mueve'; m.arm = 1; m.armTxt = 'it saw it coming'; } }
  if (g.st === 'apunta') { const v = GM_K.fotV[B.fase - 1], tv = d / v, lx = J.x + J.vx * tv * F.lead, ly = J.y + J.vy * tv * F.lead, a = Math.atan2(ly - m.y, lx - m.x); if (e < g.dur - 0.12) { g.aim = a; g.fx = Math.cos(a); g.fy = Math.sin(a); g.apuntaFijo = true; }
    if (e >= g.dur) { const n = B.fase === 1 ? 3 : 4, ab = B.fase === 1 ? 0.2 : 0.17;
      if (g.arm0 === 'laser') { g.b.push({ k: 'laser', x: m.x, y: m.y, ang: g.aim, t0: t, dur: 0.55, hecho: false, dano: 16 }); SON.laser && SON.laser(); }
      else for (let i = 0; i < n; i++) { const aa = g.aim + (i - (n - 1) / 2) * ab, v = GM_K.fotV[B.fase - 1]; g.b.push({ k: 'foton', x: m.x + Math.cos(aa) * 0.8, y: m.y + Math.sin(aa) * 0.8, vx: Math.cos(aa) * v, vy: Math.sin(aa) * v, t0: t + i * 0.035, dur: 1.4 * 17 / v, r: 0.4, dano: GM_K.fotD[B.fase - 1] }); }
      SON.tiro && SON.tiro(0); m.tTiro = t; tiembla(1); g.st = 'mueve'; g.apuntaFijo = false; gmTras(m, g); } }
  if (g.st === 'carga') { const L = g.latigo; if (e < g.dur - 0.15) { L.ang = Math.atan2(J.y - m.y, J.x - m.x); g.fx = Math.cos(L.ang); g.fy = Math.sin(L.ang); }
    if (e < 0.35 && d > 2.2 && !L.chorro && G.jefe.fase >= 2) { m.x += ux * 3 * dt; m.y += uy * 3 * dt; }      // se lanza a por ti con el látigo
    if (e >= g.dur && !L.hecho) { L.hecho = t; m.tTiro = t; SON.tiro && SON.tiro(1); tiembla(2); const R = L.chorro ? 9 : 5, ab = L.chorro ? 0.22 : 0.5, rel = Math.abs(j4Ang(Math.atan2(J.y - m.y, J.x - m.x) - L.ang));
      if (d < R + 0.5 && rel < ab + 0.25 / Math.max(1, d)) { if (danaJugador(L.chorro ? 15 : 16, m.x, m.y, GM_CIAN, 'gm_gluon')) { j4Golpe(J.x, J.y, 0.6, GM_ANTI[Math.floor(azar() * 3)]); if (!L.chorro && d > 2) { const k = Math.min(2.6, d - 1.9); J.x -= ux * k; J.y -= uy * k; } } } }
    if (e >= g.dur + 0.3) { g.st = 'mueve'; g.latigo = null; g.apuntaFijo = false; gmTras(m, g); } }
  if (g.st === 'lanza') { const a = Math.atan2(g.blanco[1] - m.y, g.blanco[0] - m.x); g.fx = Math.cos(a); g.fy = Math.sin(a); g.apuntaFijo = true;
    if (e >= g.dur) { const L2 = Math.hypot(g.blanco[0] - m.x, g.blanco[1] - m.y), Z = g.arm0 === 'canonZ'; g.b.push({ k: Z ? 'Z' : 'W', x: m.x, y: m.y, x1: g.blanco[0], y1: g.blanco[1], x0: m.x, y0: m.y, t0: t, dur: Math.max(0.35, L2 / 12), r: Z ? 3.2 : 2.6, dano: Z ? 10 : 16 }); m.tTiro = t; SON.tiro && SON.tiro(2); g.st = 'mueve'; g.apuntaFijo = false; gmTras(m, g); } }
  if (g.st === 'tunel') { const T = g.tunel; if (e >= 0.7 && !T.hecho) { T.hecho = true; T.x0 = m.x; T.y0 = m.y; m.x = T.x; m.y = T.y; SON.tunel && SON.tunel(); j4Golpe(m.x, m.y, 0.4, GM_ROSA); g.st = 'carga'; g.t0 = t; g.dur = 0.45; g.arm0 = 'latigo'; g.latigo = { ang: Math.atan2(J.y - m.y, J.x - m.x), t0: t }; g.apuntaFijo = true; } }
  if (g.st === 'col') { const C = g.col; if (e >= 0.85 && !C.hecho) { C.hecho = t; tiembla(7); G.parada = Math.max(G.parada, 0.06); SON.choque(C.x, C.y); const rx = J.x - C.x, ry = J.y - C.y, sl = rx * C.ux + ry * C.uy, la = -rx * C.uy + ry * C.ux;
      if (sl > -0.5 && sl < 15 && Math.abs(la) < 1.0) danaJugador(18, C.x, C.y, GM_ROSA, 'gm_colimador'); for (let i = 0; i < 6; i++) j4Restos(C.x + C.ux * i * 2.5, C.y + C.uy * i * 2.5, 0.6, 5, BLANCO, GM_ROSA, 2, 6, 6, 0.8, 2); }
    if (e >= 1.3) { g.st = 'mueve'; g.col = null; } }
  if (g.st === 'liana') { const L = g.liana; if (e >= 0.65 && !L.va) { L.va = t; SON.silbido && SON.silbido(m.x, m.y); }
    if (L.va) { const ex = L.x - m.x, ey = L.y - m.y, el = Math.hypot(ex, ey); if (el < 0.6 || t - L.va > 0.6) { g.st = 'mueve'; g.liana = null; j4Golpe(m.x, m.y, 0.5, GM_ANTI[1]); if (Math.hypot(J.x - m.x, J.y - m.y) < 2.2) danaJugador(14, m.x, m.y, GM_ROSA, 'gm_liana'); gmTras(m, g, true); } else { m.x += ex / el * 30 * dt; m.y += ey / el * 30 * dt; if (t - (g.tEst || -9) > 0.05) { g.tEst = t; g.estela.push({ x: m.x, y: m.y, f: g.fr || gmFrame(m, g), t0: t }); } } } }
  if (g.st === 'ulti') gmUltiPaso(m, g, dt);
}
// las técnicas: una por fase
function gmTecnica(m, g, d) {
  const B = G.jefe, J = G.J, t = G.t; g.col = g.liana = g.tunel = g.latigo = null; g.apuntaFijo = false; g.tecSig = t + ent(8, 11) - B.fase;
  if (B.fase === 1) { const ax = J.x - m.x, ay = J.y - m.y, l = Math.hypot(ax, ay) || 1, q = m9Lejos(J.x + ax / l * 3.2, J.y + ay / l * 3.2); g.tunel = { x: q[0], y: q[1], t0: t }; g.st = 'tunel'; g.t0 = t; g.armaN = 'TUNNEL'; SON.carga(0.7, q[0], q[1]);
    if (!g.dichos.tunel) { g.dichos.tunel = 1; j4Radio([['Quantum tunnelling. It goes through, not around. | The pink ring is where it comes out.', 'varela']]); } }
  else if (B.fase === 2) { const ux = (J.x - m.x) / d, uy = (J.y - m.y) / d; g.col = { x: m.x + ux * 1.2, y: m.y + uy * 1.2, ux, uy, t0: t }; g.st = 'col'; g.t0 = t; g.armaN = 'COLLIMATOR'; SON.colimador && SON.colimador(m.x, m.y); }
  else { const q = m9Lejos(J.x + J.vx * 0.5, J.y + J.vy * 0.5); g.liana = { x: q[0], y: q[1], t0: t }; g.st = 'liana'; g.t0 = t; g.armaN = 'ANTI VINE'; g.fr = gmFrame(m, g); SON.carga(0.65, m.x, m.y);
    if (!g.dichos.liana) { g.dichos.liana = 1; j4Radio([['It wants to hug you. That would be the end of both. | Move off the anchor ring.', 'souto']]); } }
}
// la ulti: en la fase 2 llama a la máquina, como tu Descarga. En la fase 3 el espejo CPT, dos copias que no tienen reflejo
function gmUlti(m, g) {
  const B = G.jefe, J = G.J, t = G.t; g.col = g.liana = g.tunel = g.latigo = null; g.apuntaFijo = false; g.ultiSig = t + (B.fase === 2 ? GM_K.ultiCada[0] : GM_K.ultiCada[1]); g.st = 'ulti'; g.t0 = t;
  if (B.fase === 2) { const dx = J.x - m.x, dy = J.y - m.y, l = Math.hypot(dx, dy) || 1; g.ulti = { k: 'descarga', ox: m.x - dx / l, oy: m.y - dy / l, fx: dx / l, fy: dy / l, t0: t, on: t + 1.4, s: 0, hecho: false }; g.armaN = 'ANTI DISCHARGE'; SON.descarga && SON.descarga(1.4, m.x, m.y); m9Rotulo('ANTI DISCHARGE', 'It called the machine on you');
    if (!g.dichos.ulti) { g.dichos.ulti = 1; j4Radio([['It called the machine on you. | Get out of the stripes!', 'souto']]); } }
  else { g.ulti = { k: 'cpt', t0: t }; g.armaN = 'CPT MIRROR'; m9Rotulo('C · P · T', 'Charge, mirror, time. Only one is real'); G.destello = 0.6; tiembla(6); SON.hito();
    const cx = clamp(J.x, -LIM.x + 4, LIM.x - 4), cy = clamp(J.y, LIM.y0 + 4, LIM.y1 - 4); g.clones = [{ s: 'C', sx: -1, sy: 1 }, { s: 'P', sx: 1, sy: -1 }, { s: 'T', sx: -1, sy: -1 }].map(c => ({ s: c.s, x: clamp(cx + (m.x - cx) * c.sx, -LIM.x + 1, LIM.x - 1), y: clamp(cy + (m.y - cy) * c.sy, LIM.y0 + 1, LIM.y1 - 1), sx: c.sx, sy: c.sy, t0: t, sig: t + ent(1.2, 2.2), hp0: m.hp }));
    g.cptHp = m.hp; for (const c of g.clones) j4Golpe(c.x, c.y, 0.4, GM_ROSA); g.st = 'mueve';
    if (!g.dichos.cpt) { g.dichos.cpt = 1; j4Radio([['Flip charge, mirror space, run time back. That is CPT. | Only the real one has a reflection in the glass.', 'varela']]); } }
}
function gmUltiPaso(m, g, dt) {
  const U = g.ulti, t = G.t, J = G.J; if (!U || U.k !== 'descarga') { g.st = 'mueve'; return; }
  if (t < U.on) return; if (!U.son) { U.son = 1; SON.hazOn && SON.hazOn(2, U.ox, U.oy); tiembla(8); G.destello = Math.max(G.destello, 0.6); }
  const s0 = U.s; U.s += V_DESCARGA * dt; tiembla(1.4);
  const pj = (J.x - U.ox) * U.fx + (J.y - U.oy) * U.fy, la = Math.abs(-(J.x - U.ox) * U.fy + (J.y - U.oy) * U.fx);
  if (!U.hecho && la < 2.4 && pj > s0 - 1 && pj < U.s + 0.6) { if (danaJugador(28, J.x - U.fx, J.y - U.fy, GM_AMAR, 'gm_descarga')) { U.hecho = true; J.vx += U.fx * 16; J.vy += U.fy * 16; j4Golpe(J.x, J.y, 0.8, GM_AMAR); } }
  if (azarV() < 0.6) j4Marca(U.ox + U.fx * U.s + ent(-1.5, 1.5) * U.fy, U.oy + U.fy * U.s - ent(-1.5, 1.5) * U.fx, 1.3, [1, 0.6, 0.25], 2.2);
  if (!corta(U.ox + U.fx * U.s, U.oy + U.fy * U.s, -U.fy, U.fx) || U.s > 70) { g.ulti = null; g.st = 'mueve'; g.sig = t + 0.8; gmTras(m, g, true); }
}
// las copias del espejo CPT: se mueven en espejo de la de verdad y disparan con media fuerza. No tienen reflejo y nada les entra
function gmClones(m, g, dt) {
  if (!g.clones.length) return; const t = G.t, J = G.J, cx = J.x, cy = J.y;
  for (const c of g.clones) { const tx = clamp(cx + (m.x - cx) * c.sx, -LIM.x + 1, LIM.x - 1), ty = clamp(cy + (m.y - cy) * c.sy, LIM.y0 + 1, LIM.y1 - 1); c.x += (tx - c.x) * Math.min(1, dt * 4); c.y += (ty - c.y) * Math.min(1, dt * 4);
    if (t >= c.sig) { c.sig = t + ent(GM_K.cpt[0], GM_K.cpt[1]); const a = Math.atan2(J.y - c.y, J.x - c.x); for (let i = -1; i <= 1; i++) g.b.push({ k: 'foton', x: c.x, y: c.y, vx: Math.cos(a + i * 0.13) * 20, vy: Math.sin(a + i * 0.13) * 20, t0: t + 0.45, dur: 1.2, r: 0.5, dano: GM_K.cptD, eco: true, avisa: t }); }
    if (Math.hypot(J.x - c.x, J.y - c.y) < 0.9 && J.inv <= 0) { danaJugador(10, c.x, c.y, GM_ROSA, 'gm_cpt'); } }
  for (const s of G.tiros) for (const c of g.clones) if (!s.eco9 && Math.hypot(s.x - c.x, s.y - c.y) < 0.7) { s.eco9 = 1; if (t - (c.tNo || -9) > 0.6) { c.tNo = t; texto(c.x, c.y + 2.6, 'only an image', M9_GRIS); } }
  if (!g.ulti || t - g.ulti.t0 > GM_K.cptDur || m.hp < g.cptHp - G.jefe.hpMax * 0.05) {      /* sin ulti no quedan copias (antes podía romper con g.ulti nulo) */ for (const c of g.clones) { j4Golpe(c.x, c.y, 0.5, GM_ROSA); texto(c.x, c.y + 2.6, c.s + ' image breaks', GM_ROSA); } g.clones.length = 0; g.ulti = null; if (g.st === 'mueve') gmTras(m, g, true); }
}
// Fase 3, lluvia de pares. Un positrón y un electrón se encuentran en el aire y salen dos fotones de 511 keV espalda con espalda.
// El aro dice dónde y el pasillo relleno por dónde salen los dos. Se esquiva saliendo del pasillo, no alejándose del aro.
function gmPares(m, g) {
  const t = G.t, J = G.J; if (m.e9 !== 'vive' || g.ulti) return; if (!g.sigPar) { g.sigPar = t + 2.5; return; } if (t < g.sigPar) return; g.sigPar = t + ent(GM_K.pares[0], GM_K.pares[1]);
  const base = azar() * Math.PI; for (let i = 0; i < GM_K.parN; i++) { const r = ent(2.5, 6), a = azar() * 6.283, q = m9Lejos(clamp(J.x + Math.cos(a) * r, -LIM.x + 2, LIM.x - 2), clamp(J.y + Math.sin(a) * r, LIM.y0 + 2, LIM.y1 - 2)), eje = base + i * Math.PI / GM_K.parN + ent(-0.25, 0.25);
    g.b.push({ k: 'par', x: q[0], y: q[1], ang: eje, t0: t + GM_K.parAv, avisa: t, hecho: false, lab: i === 0 }); }
  SON.carga && SON.carga(GM_K.parAv, J.x, J.y);
  if (!g.dichos.par) { g.dichos.par = 1; j4Radio([['Electron meets positron. Two photons, back to back. | Get out of the stripe, not away from the ring.', 'varela']]); } }
// sus balas: fotones como los tuyos, W⁻ que cae donde vas, el láser y el Z si los llevas
function gmBalas(m, g, dt) {
  const t = G.t, J = G.J;
  for (const b of g.b) { if (b.k === 'par' && !b.hecho && t >= b.t0) { b.hecho = true; b.fin = t; G.parada = Math.max(G.parada, 0.03); tiembla(3); j4Golpe(b.x, b.y, 0.45, BLANCO); SON.gamma && SON.gamma(b.x, b.y);
      for (const sg of [1, -1]) g.b.push({ k: 'foton', x: b.x, y: b.y, vx: Math.cos(b.ang) * GM_K.parV * sg, vy: Math.sin(b.ang) * GM_K.parV * sg, t0: t, dur: GM_K.parL / GM_K.parV, r: 0.5, dano: GM_K.parD, gam: true }); continue; }
    if (t < b.t0 || b.fin) continue;
    if (b.k === 'foton') { const x0 = b.x, y0 = b.y; b.x += b.vx * dt; b.y += b.vy * dt; if (distSeg(J.x, J.y, x0, y0, b.x, b.y) < b.r + 0.25) { if (danaJugador(b.dano, x0, y0, [1, 0.8, 0.5], b.eco ? 'gm_cpt' : b.gam ? 'gm_par' : 'gm_foton')) { b.fin = t; j4Golpe(J.x, J.y, 0.3, [1, 0.75, 0.4]); } }
      for (const o of G.objetos) if (!o.fuera && Math.hypot(o.x - b.x, o.y - b.y) < 0.9) { b.fin = t; golpeObjeto(o, 8, b.vx, b.vy); }
      if (Math.abs(b.x) > LIM.x + 0.5 || Math.abs(b.y) > LIM.y1 + 0.5 || t - b.t0 > b.dur) b.fin = t; }
    else if (b.k === 'W' || b.k === 'Z') { const u = clamp((t - b.t0) / b.dur, 0, 1); b.x = j4L(b.x0, b.x1, u); b.y = j4L(b.y0, b.y1, u);
      if (u >= 1) { b.fin = t; j4Golpe(b.x, b.y, b.k === 'W' ? 0.75 : 0.55, b.k === 'W' ? VIOL : [0.6, 0.9, 1]); SON.toque && SON.toque(b.x, b.y); const dx = J.x - b.x, dy = J.y - b.y, d = Math.hypot(dx, dy) || 1;
        if (d < b.r) { if (b.k === 'W') danaJugador(b.dano, b.x, b.y, VIOL, 'gm_W'); else { J.vx += dx / d * 22; J.vy += dy / d * 22; J.inv = Math.max(J.inv, 0); danaJugador(b.dano, b.x, b.y, [0.6, 0.9, 1], 'gm_W'); } } } }
    else if (b.k === 'laser') { if (t - b.t0 < b.dur && !b.hecho) { const L = 40, x1 = b.x + Math.cos(b.ang) * L, y1 = b.y + Math.sin(b.ang) * L; if (distSeg(J.x, J.y, b.x, b.y, x1, y1) < 0.75) { if (danaJugador(b.dano, b.x, b.y, [1, 0.6, 0.8], 'gm_foton')) b.hecho = true; } } if (t - b.t0 >= b.dur) b.fin = t; } }
  g.b = g.b.filter(b => !b.fin || t - b.fin < 0.25);
}
function gmAniquila(m, g) {
  const J = G.J, t = G.t, B = G.jefe, dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 1; g.tAniq = t; g.aniq++; G.aniq = (G.aniq || 0) + 1;
  G.parada = 0.2; G.destello = 1; tiembla(16); SON.choque(m.x, m.y); SON.gamma(m.x, m.y); const cx = (J.x + m.x) / 2, cy = (J.y + m.y) / 2; j4Golpe(cx, cy, 1, BLANCO);
  for (let i = 0; i < 2; i++) efecto({ k: 'onda', x: cx, y: cy, z: 0.8, r0: 10, r1: 300 + i * 160, dur: 0.7 + i * 0.2, col: i ? GM_ROSA : BLANCO, gr: 3 }); texto(cx, cy + 3, 'annihilation. 2 × 511 keV per pair', BLANCO);
  g.flash = t; danaJugador(30, m.x, m.y, BLANCO, 'gm_aniquila'); m.hp -= B.hpMax * 0.05; m.hpAnt = m.hp; J.vx += dx / d * 26; J.vy += dy / d * 26; m.x = clamp(m.x - dx / d * 4, -LIM.x + 1, LIM.x - 1); m.y = clamp(m.y - dy / d * 4, LIM.y0 + 1, LIM.y1 - 1); g.atur = 1.1; gmLimpia(g, true);
  if (!g.dichos.aniq) { g.dichos.aniq = 1; j4Radio([['Matter and antimatter touched. Mass became light. | E equals m c squared. Never let it hug you.', 'varela']]); }
}
// ---------- la muerte, que cierra la historia: se aniquila del todo y amanece ----------
function gmMuere(m, dt) {
  const g = m.g, t = G.t, J = G.J; g.tm = (g.tm || 0) + dt; const q = g.tm;
  if (q < 1.6) { m.x += Math.sin(t * 40) * 0.02; if (azar() < dt * 14) j4Restos(m.x, m.y, 1.2, 3, BLANCO, GM_ROSA, 1, 4, 5, 0.6, 2); g.fx = (J.x - m.x); g.fy = (J.y - m.y); const l = Math.hypot(g.fx, g.fy) || 1; g.fx /= l; g.fy /= l; }
  if (q >= 1.6 && !g.boom) { g.boom = t; m.oculto9 = true; G.parada = 0.25; G.destello = 1; tiembla(20); SON.choque(m.x, m.y); SON.gamma(m.x, m.y); j4Restos(m.x, m.y, 1, 120, BLANCO, GM_ROSA, 4, 18, 12, 2.2, 2);
    for (let i = 0; i < 3; i++) efecto({ k: 'onda', x: m.x, y: m.y, z: 0.8, r0: 10, r1: 360 + i * 200, dur: 0.9 + i * 0.3, col: [BLANCO, GM_ROSA, GM_ORO][i], gr: 3 }); m9Rotulo('ANNIHILATION', 'E = mc². All of it, light'); }
  if (q >= 3.2 && !g.alba) { g.alba = t; m9Rotulo('DAWN', 'The night shift is over'); SON.victoria && SON.victoria();
    j4Radio([['The ring is empty. The magnets are back in place.', 'varela'], ['Sun is up. I can see it from the car park.', 'souto'], ['Five sigma in every channel. | Nobody has ever had a night like this, {n}.', 'varela'], ['I put your name on the paper. First author.', 'souto'], ['Can I go home now?', 'estudiante'], ['Shift starts at eleven.', 'souto']]); }
  if (q >= m.durMuere) { const S9 = m9S(); (S9.fin = S9.fin || []).push({ t: 'jefeGemelo', t0: t }); m9Cierra(m, 'Antimatter twin annihilated'); }
}
function gmFrame(m, g) { const g8 = gmG8(g.fx, g.fy), e = G.t - (m.tTiro || -9); let f;
  if (g.st === 'carga' && G.t - g.t0 > g.dur - 0.1) f = 'fisico_' + g8 + '_d4'; else if (e < 0.06) f = 'fisico_' + g8 + '_d1'; else if (e < 0.17) f = 'fisico_' + g8 + '_d2';
  else if (g.st === 'apunta' || g.st === 'lanza') f = 'fisico_' + g8 + '_d0'; else if (g.st === 'carga') f = 'fisico_' + g8 + '_d3';
  else if (g.corre) f = 'fisico_' + g8 + '_c' + (Math.floor(g.dist / 1.7 * 6) % 6); else f = 'fisico_' + g8 + '_q';
  return conTraje(f); }
// ---------- pintar ----------
// la antimateria se ve así: tu cuerpo a oscuras, con filo rosa, luz cian y magenta de los lados y chispas donde toca el aire
function gmCuerpo(pon, x, y, f, o) {
  const p = pies(x, y, 0), al = o.alfa === undefined ? 1 : o.alfa, base = { f, mx: p[0], my: p[1], alto: 44, amb: [0.16, 0.1, 0.3], rs: o.sombra === false ? null : [10, 4], orden: p[1], gx: x, gy: y, luces: [[0.85, 0.35, 1.7, 0.25, 1, 1], [-0.85, 0.25, 1.5, 1, 0.25, 0.8], [0, -1, 0.4, 0.9, 0.8, 1]] };
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) pon(Object.assign({}, base, { mx: p[0] + dx, my: p[1] + dy, tinte: [1, 0.35, 0.78, 1], alfa: 0.95 * al, orden: p[1] - 0.02, sinSombra: true, refl: false, luces: [] }));
  pon(Object.assign({}, base, { tinte: o.tinte || [0.16, 0.03, 0.3, 0.42], alfa: al, refl: o.refl !== false, ey: o.ey || 1, ex: o.ex || 1 }));
}
function gmDibuja(m, S, pon) {
  const g = m.g, t = G.t; if (!g) return;
  if (g.ref) { const J = G.J, f = conTraje('fisico_' + gmG8(-G.J.fx, -G.J.fy) + '_q'), p = pies(g.ref.x, g.ref.y, 0), k = g.ref.k;      // el reflejo bajo el cristal, boca abajo
    pon({ f, mx: p[0], my: p[1] + 2, alto: 44, ey: -1, amb: [0.3, 0.25, 0.5], tinte: [1, 0.35, 0.75, 0.35 + 0.4 * k], alfa: 0.45 + 0.4 * k, orden: p[1] - 30, sinSombra: true, luces: [] }); return; }
  if (m.oculto9) return;
  const sale = g.sale ? m9Suave((t - g.sale) / 0.45) : 1, f = gmFrame(m, g);
  for (const e of g.estela) { const u = (t - e.t0) / 0.3, p = pies(e.x, e.y, 0); pon({ f: e.f, mx: p[0], my: p[1], alto: 44, amb: AMB_S, tinte: [1, 0.35, 0.8, 0.85], alfa: 0.38 * (1 - u) * (1 - u), orden: p[1] - 1, sinSombra: true, luces: [] }); }
  const golpe = m.golpe > 0 ? [1, 0.95, 0.85, 0.8] : g.st === 'recula' ? [1, 0.82, 0.45, 0.35 + 0.15 * Math.sin(t * 18)] : g.atur > 0 ? [0.72, 0.5, 1, 0.5 + 0.3 * Math.sin(t * 30)] : m.e9 === 'muere' ? [1, 1, 1, clamp(g.tm / 1.6, 0, 1)] : null;
  gmCuerpo(pon, m.x, m.y + (1 - sale) * 0, f, { tinte: golpe, ey: 0.2 + 0.8 * sale, alfa: g.dash > 0 ? 0.6 : 1 });
  for (const c of g.clones) gmCuerpo(pon, c.x, c.y, conTraje('fisico_' + gmG8(G.J.x - c.x, G.J.y - c.y) + '_q'), { refl: false, sombra: false, alfa: 0.82 + 0.18 * Math.sin(t * 9 + c.sx), tinte: [0.16, 0.03, 0.3, 0.42] });
}
function gmMundoD(m, S, pon, dtR) {
  const g = m.g, t = G.t, J = G.J, B = G.jefe; if (!g) return;
  const fase = B ? B.fase : 3, ent = m.e9 === 'entra' ? m9Suave(m.jt / 1.2) : 1, alba = g.alba ? clamp((t - g.alba) / 2.5, 0, 1) : 0;
  // la sala: a oscuras para el espejo, tinte rosa y cian que sube con las fases, y al final la luz del amanecer
  { const c = S(pies(0, 0)), k = ent * (1 - alba); for (let i = 0; i < 5; i++) PIN.sombra(c[0] + (i - 2) * 250, c[1], 300, 280, (0.28 + 0.06 * fase) * k);
    PIN.mancha(c[0] - 260, c[1] - 40, 380, 260, GM_CIAN, (0.05 + 0.03 * fase) * k, 1.3); PIN.mancha(c[0] + 260, c[1] + 40, 380, 260, GM_ROSA, (0.05 + 0.03 * fase) * k, 1.3);
    if (fase === 3 && m.e9 === 'vive') for (let i = 0; i < 6; i++) { const a = h1(i, Math.floor(t * 3)) * 6.283, r = 3 + h1(i, 7) * 18, p = S(pies(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * 0.8, 0.05)); PIN.anillo(p[0], p[1], 6 + 20 * ((t * 3) % 1), 1.2, GM_ROSA, 0.4 * (1 - (t * 3) % 1)); }      // fotones de 511 keV que saltan del aire
    if (alba > 0) { PIN.mancha(c[0], c[1] - 160, 700, 300, [1, 0.8, 0.5], 0.16 * alba, 1.3); for (let i = 0; i < 7; i++) { const x = -30 + i * 9 + Math.sin(t * 0.3 + i) * 0.6, p = S(pies(x, 15, 0)), q = S(pies(x + 7, -15, 0)), w = 26 + 14 * h1(i, 9); PIN.linea(p[0], p[1] - 260, q[0], q[1], w, [1, 0.86, 0.6], (0.16 + 0.06 * Math.sin(t * 0.7 + i)) * alba, 2); PIN.linea(p[0], p[1] - 260, q[0], q[1], w * 0.3, [1, 0.95, 0.8], 0.12 * alba, 2); }      // haces de luz que entran por arriba
      for (let i = 0; i < 40; i++) { const x = (h1(i, 11) - 0.5) * 50, y = (h1(i, 12) - 0.5) * 26, z = 1 + 3 * ((h1(i, 13) + t * 0.05 * (0.5 + h1(i, 14))) % 1), p = S(pies(x + Math.sin(t * 0.5 + i) * 0.4, y, z)); PIN.mancha(p[0], p[1], 3, 3, [1, 0.9, 0.6], 0.6 * alba * (0.5 + 0.5 * Math.sin(t * 2 + i)), 1.2); }      // polvo dorado
      foco(c[0] + CX, c[1] + CY - 80, 600, [1, 0.82, 0.55], 1.3 * alba, 0.7 * alba); } }
  // la entrada: el reflejo nada bajo el cristal y raja el suelo
  if (g.ref) { const p = S(pies(g.ref.x, g.ref.y)); PIN.mancha(p[0], p[1], 40, 24, GM_ROSA, 0.4 * g.ref.k, 1.5); PIN.anillo(p[0], p[1], 18 + 6 * Math.sin(t * 12), 2, GM_ROSA, 0.6 * g.ref.k, true); foco(p[0] + CX, p[1] + CY, 50, GM_ROSA, 1.2 * g.ref.k, 0.5);
    const a = S(pies(J.x, J.y)); for (let i = 1; i < 9; i++) { const s2 = i / 9, q = [a[0] + (p[0] - a[0]) * s2, a[1] + (p[1] - a[1]) * s2]; PIN.mancha(q[0], q[1], 10 + 4 * Math.sin(t * 9 - i), 6, GM_ROSA, 0.3 * g.ref.u * (0.5 + 0.5 * Math.sin(t * 9 - i)), 1.4); } }
  if (g.sale && t - g.sale < 1.2) { const u = (t - g.sale) / 1.2, p = S(pies(m.x, m.y, 0.8)); PIN.lente(p[0], p[1], 40 + 220 * u, 10 * (1 - u)); PIN.mancha(p[0], p[1], 120 * (1 - u) + 20, 100 * (1 - u) + 16, BLANCO, 1 - u, 1.4);
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + 0.3, q = S(pies(m.x + Math.cos(a) * 4 * Math.min(1, u * 3), m.y + Math.sin(a) * 3 * Math.min(1, u * 3))); PIN.linea(S(pies(m.x, m.y))[0], S(pies(m.x, m.y))[1], q[0], q[1], 2, [0.85, 0.95, 1], 0.8 * (1 - u), 2); } }
  // el aura: la antimateria chisporrotea donde toca el aire
  if (!m.oculto9 && (m.e9 !== 'entra' || g.sale)) { const p = S(pies(m.x, m.y, 0)), c = S(pies(m.x, m.y, 1.4)), late = 0.75 + 0.25 * Math.sin(t * 7);
    PIN.anilloVivo(p[0], p[1], 15, 1.6, GM_ROSA, 0.55 * late); PIN.mancha(c[0], c[1], 46, 54, GM_ROSA, 0.22 * late, 1.7); foco(c[0] + CX, c[1] + CY, 70, GM_ROSA, 1.1 * late, 0.4);
    if (azarV() < dtR * (fase * 10)) { const a = azarV() * 6.283, q = S(pies(m.x + Math.cos(a) * 0.5, m.y + Math.sin(a) * 0.4, entV(0.2, 2.4))); G.part.push({ x: q[0] + CX, y: q[1] + CY, vx: Math.cos(a) * 30, vy: -entV(20, 60), g: -10, v: 0.45, t: 0, c0: BLANCO, c1: GM_ROSA, tam: 1 }); }
    if (fase === 3 && m.e9 === 'vive') for (let i = 0; i < 4; i++) { const a = i * 1.57 + t * 0.7, q = S(pies(m.x + Math.cos(a) * 0.45, m.y + Math.sin(a) * 0.3, 1.2 + 0.5 * Math.sin(a * 2))); PIN.linea(c[0], c[1], q[0], q[1], 1.5, BLANCO, 0.6, 2.5); }      // grietas de luz: se está aniquilando por dentro
    }
  if (m.e9 === 'muere' && g.tm < 1.6) { const c = S(pies(m.x, m.y, 1.2)), u = g.tm / 1.6; for (let i = 0; i < 10; i++) { const a = i * 0.63 + h1(i, 2), l = (10 + 40 * u) * (0.5 + h1(i, 3)); PIN.linea(c[0], c[1], c[0] + Math.cos(a) * l, c[1] + Math.sin(a) * l, 5 * u + 2, [1, 0.85, 0.95], u, 3); PIN.mancha(c[0] + Math.cos(a) * l, c[1] + Math.sin(a) * l, 8, 8, GM_ROSA, u, 1.4); } PIN.mancha(c[0], c[1], 30 + 60 * u, 30 + 60 * u, BLANCO, u, 1.4); PIN.lente(c[0], c[1], 30 + 60 * u, -6 * u); }
  if (g.boom && t - g.boom < 1.8) { const u = (t - g.boom) / 1.8, c = S(pies(m.x, m.y, 1)); PIN.mancha(c[0], c[1], 700 * (1 - u * 0.5), 500 * (1 - u * 0.5), BLANCO, (1 - u) * (1 - u), 1.2); PIN.lente(c[0], c[1], 80 + 420 * u, 12 * (1 - u)); for (let i = 0; i < 3; i++) PIN.anillo(c[0], c[1], 20 + (300 + 120 * i) * u, 3, [BLANCO, GM_ROSA, GM_ORO][i], 1 - u); }
  // la aniquilación por contacto
  if (g.flash && t - g.flash < 0.8) { const u = (t - g.flash) / 0.8, c = S(pies((J.x + m.x) / 2, (J.y + m.y) / 2, 1)); PIN.mancha(c[0], c[1], 300 * (1 - u) + 30, 260 * (1 - u) + 30, BLANCO, 1 - u, 1.3); PIN.lente(c[0], c[1], 60 + 240 * u, 10 * (1 - u));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + 0.13; for (let j = 1; j <= 6; j++) { const l = (30 + 300 * u) * j / 6; PIN.mancha(c[0] + Math.cos(a) * l, c[1] + Math.sin(a) * l * 0.85, 14 * (1 - u) + 4, 14 * (1 - u) + 4, i % 2 ? GM_ROSA : BLANCO, (1 - u) * (1 - j / 8), 1.4); } } }      // los fotones de la aniquilación, en parejas opuestas
  gmMundoAtaques(m, g, S, dtR); j4Pinta(S, dtR);
}
function gmMundoAtaques(m, g, S, dtR) {
  const t = G.t, J = G.J, e = t - (g.t0 || 0);
  // apuntar con fotones: los conos rosas de por dónde irán y la boca que se carga
  if (g.st === 'apunta') { const k = clamp(e / g.dur, 0, 1), B = G.jefe, n = g.arm0 === 'laser' ? 1 : B.fase === 1 ? 3 : 4, ab = B.fase === 1 ? 0.2 : 0.17;      // el aviso enseña los mismos fotones que salen (antes pintaba cinco y salían cuatro)
    j4Cuna(S, m.x, m.y, g.aim || 0, (n - 1) / 2 * ab + 0.07, 1, 5 + 13 * k, GM_ROSA, (0.25 + 0.4 * k) * m9Fin(k), 0);
    for (let i = 0; i < n; i++) { const aa = (g.aim || 0) + (i - (n - 1) / 2) * ab; for (let j = 0; j < 6; j++) { const r = 1.2 + ((j + t * 3) % 6) * 3 * k, q = S(pies(m.x + Math.cos(aa) * r, m.y + Math.sin(aa) * r, 0.9)); PIN.mancha(q[0], q[1], 7, 7, g.arm0 === 'laser' ? [1, 0.5, 0.8] : [1, 0.8, 0.5], (0.5 + 0.5 * k) * m9Fin(k), 1.3); } }
    const g8 = gmG8(g.fx, g.fy), bo = BOCA8[g8] || BOCA8[90], p = pies(m.x, m.y, 0), mz = [p[0] + bo[0] - CX, p[1] + bo[1] - CY]; PIN.mancha(mz[0], mz[1], 6 + 18 * k, 6 + 18 * k, GM_ROSA, 0.5 + 0.5 * k, 1.6); PIN.anillo(mz[0], mz[1], 4 + 16 * (1 - k), 1.5, [1, 0.8, 0.5], k); foco(mz[0] + CX, mz[1] + CY, 30, GM_ROSA, 1.2 * k, 0.5); }
  // el látigo de anticolor: el cono avisa y luego tres cuerdas trenzadas barren
  if (g.latigo) { const L = g.latigo, k = clamp((t - L.t0) / g.dur, 0, 1), R = L.chorro ? 9 : 5, ab = L.chorro ? 0.22 : 0.5;
    if (!L.hecho) { j4Cuna(S, m.x, m.y, L.ang, ab, 0.8, R, GM_ROSA, 0.25 + 0.2 * k, 0.8); for (let i = 0; i < 3; i++) j4Cuna(S, m.x, m.y, L.ang + (i - 1) * ab * 0.62, ab * 0.3, 0.8, R * (0.3 + 0.7 * k), GM_ANTI[i], (0.35 + 0.5 * k) * m9Fin(k), 0); }
    else { const u = clamp((t - L.hecho) / 0.25, 0, 1), o = S(pies(m.x, m.y, 0.9));
      for (let i = 0; i < 3; i++) { let prev = o; for (let j = 1; j <= 12; j++) { const s = j / 12, aa = L.ang + (L.chorro ? (i - 1) * 0.06 : (-ab + 2 * ab * u) * (0.4 + 0.6 * s)) + Math.sin(s * 9 + i * 2.1 + t * 30) * 0.06, r = R * s, w = Math.sin(s * 7 + i * 2.094) * 0.55 * s, q = S(pies(m.x + Math.cos(aa) * r - Math.sin(aa) * w, m.y + Math.sin(aa) * r + Math.cos(aa) * w, 0.9));
        PIN.linea(prev[0], prev[1], q[0], q[1], L.chorro ? 6 : 4.5, GM_ANTI[i], 0.5 * (1 - u * 0.6), 2.2); prev = q; if (j % 3 === 0) { PIN.mancha(q[0], q[1], 14 + 6 * s, 14 + 6 * s, GM_ANTI[i], 0.55 * (1 - u), 1.4); PIN.disco(q[0], q[1], 3.5, mezcla(GM_ANTI[i], BLANCO, 0.4), 0.9 * (1 - u)); } } foco(prev[0] + CX, prev[1] + CY, 60, GM_ANTI[i], 1.2 * (1 - u), 0.6); } } }
  // el W⁻ y el Z: la bola que vuela y el círculo donde cae
  for (const b of g.b) { if (b.fin && (b.k === 'W' || b.k === 'Z')) continue;
    if (b.k === 'foton') { if (t < b.t0) { if (b.avisa) { const k = clamp((t - b.avisa) / 0.45, 0, 1); j4Cuna(S, b.x, b.y, Math.atan2(b.vy, b.vx), 0.05, 0.5, 10 * k, GM_ROSA, 0.6 * k, 0.6); } continue; }
      if (b.fin) { const u = (t - b.fin) / 0.25, p = S(pies(b.x, b.y, 0.9)); PIN.mancha(p[0], p[1], 30 * (1 - u), 30 * (1 - u), [1, 0.8, 0.5], 1 - u, 1.4); continue; }
      j4Bola(S, b.x, b.y, 0.9, b.eco ? 0.32 : 0.4, [1, 0.72, 0.35], b.eco ? 0.6 : 1, 1); const p = S(pies(b.x, b.y, 0.9)); PIN.anillo(p[0], p[1], 9, 2, GM_ROSA, b.eco ? 0.5 : 0.9);
      for (let i = 1; i < 6; i++) { const q = S(pies(b.x - b.vx * 0.012 * i, b.y - b.vy * 0.012 * i, 0.9)); PIN.mancha(q[0], q[1], 10 - i, 10 - i, i < 3 ? [1, 0.85, 0.6] : GM_ROSA, 0.6 * (1 - i / 6), 1.3); } }
    else if (b.k === 'W' || b.k === 'Z') { const u = clamp((t - b.t0) / b.dur, 0, 1), col = b.k === 'W' ? VIOL : [0.6, 0.9, 1], gq = S(pies(b.x1, b.y1)), R = b.r * M.PXM;
      PIN.mancha(gq[0], gq[1], R, R * 0.85, col, 0.25 * u, 1.2); PIN.anillo(gq[0], gq[1], R, 3, col, (0.4 + 0.6 * u) * m9Fin(u), true); PIN.anillo(gq[0], gq[1], R * (1 - u) + 4, 2, BLANCO, 0.8 * u);
      for (let i = 0; i < 4; i++) { const a = i * 1.57 + t * 2, q0 = S(pies(b.x1 + Math.cos(a) * b.r * 1.15, b.y1 + Math.sin(a) * b.r * 1.15)), q1 = S(pies(b.x1 + Math.cos(a) * b.r * 0.8, b.y1 + Math.sin(a) * b.r * 0.8)); PIN.linea(q0[0], q0[1], q1[0], q1[1], 3, col, 0.8, 2); }
      const z = 0.9 + 3.5 * 4 * u * (1 - u); j4Bola(S, b.x, b.y, z, b.k === 'W' ? 0.7 : 0.6, col, 1, 0.8 + 0.2 * Math.sin(t * 30)); const p = S(pies(b.x, b.y, z)); PIN.lente(p[0], p[1], 26, 4);
      for (let i = 0; i < 3; i++) { const a = t * 9 + i * 2.1, q = S(pies(b.x + Math.cos(a) * 1, b.y + Math.sin(a) * 0.8, z + Math.sin(a * 1.3) * 0.5)); PIN.mancha(q[0], q[1], 6, 6, BLANCO, 0.9, 1.2); }
      if (b.k === 'W') ktxMundo('W⁻', p[0], p[1] - 22, 0.9); }
    else if (b.k === 'laser') { const u = (t - b.t0) / b.dur, o = S(pies(b.x, b.y, 0.9)), e2 = S(pies(b.x + Math.cos(b.ang) * 40, b.y + Math.sin(b.ang) * 40, 0.9)), k = 1 - u * u;
      PIN.linea(o[0], o[1], e2[0], e2[1], 16 * k, GM_ROSA, 0.5 * k, 3); PIN.linea(o[0], o[1], e2[0], e2[1], 7 * k, [1, 0.8, 0.9], k, 3); PIN.linea(o[0], o[1], e2[0], e2[1], 2.5, BLANCO, k, 2);
      for (let i = 1; i < 6; i++) { const q = S(pies(b.x + Math.cos(b.ang) * i * 6, b.y + Math.sin(b.ang) * i * 6, 0.9)); foco(q[0] + CX, q[1] + CY, 50, GM_ROSA, 1.4 * k, 0.8 * k); } } }
  // el túnel: el aro rosa donde va a salir
  if (g.tunel && !g.tunel.hecho) { const k = clamp((t - g.tunel.t0) / 0.7, 0, 1), p = S(pies(g.tunel.x, g.tunel.y)); PIN.anillo(p[0], p[1], 40 - 24 * k, 3, GM_ROSA, (0.5 + 0.5 * k) * m9Fin(k), true); PIN.mancha(p[0], p[1], 30, 22, GM_ROSA, 0.5 * k, 1.5); PIN.lente(p[0], p[1], 30, 5 * k);
    const o = S(pies(m.x, m.y)); for (let i = 0; i < 6; i++) { const s = i / 6, q = [o[0] + (p[0] - o[0]) * s, o[1] + (p[1] - o[1]) * s]; PIN.mancha(q[0], q[1], 8, 6, GM_ROSA, 0.5 * k * (0.5 + 0.5 * Math.sin(t * 20 - i)), 1.4); } }
  // el colimador: dos mordazas que cierran un pasillo
  if (g.col) { const C = g.col, e2 = t - C.t0, k = clamp(e2 / 0.85, 0, 1), w = 2.6 * (1 - k * k), L = 15, nx = -C.uy, ny = C.ux;
    j4Cuna(S, C.x, C.y, Math.atan2(C.uy, C.ux), 0.001, 0, L, GM_ROSA, 0, 0); for (let i = 0; i < 10; i++) { const s = (i + 0.5) / 10 * L, p = S(pies(C.x + C.ux * s, C.y + C.uy * s)); PIN.mancha(p[0], p[1], 20, 1.0 * M.PXM * 0.8, GM_ROSA, (C.hecho ? 0.6 : 0.18 + 0.3 * k) * m9Fin(k), 1.3); }
    for (const sg of [-1, 1]) { const a0 = S(pies(C.x + nx * w * sg, C.y + ny * w * sg, 0.1)), a1 = S(pies(C.x + C.ux * L + nx * w * sg, C.y + C.uy * L + ny * w * sg, 0.1));
      for (let i = 0; i <= 14; i++) { const ss = i / 14 * L, q = S(pies(C.x + C.ux * ss + nx * (w + 0.45) * sg, C.y + C.uy * ss + ny * (w + 0.45) * sg)); PIN.sombra(q[0], q[1], 12, 9, 0.85); }      // el bloque de la mordaza, una losa oscura
      for (let k2 = 0; k2 < 4; k2++) { const o2 = w + 0.18 * k2 + 0.05, b0 = S(pies(C.x + nx * o2 * sg, C.y + ny * o2 * sg, 0.15 + 0.12 * k2)), b1 = S(pies(C.x + C.ux * L + nx * o2 * sg, C.y + C.uy * L + ny * o2 * sg, 0.15 + 0.12 * k2)); PIN.linea(b0[0], b0[1], b1[0], b1[1], k2 ? 5 : 3, k2 ? [0.62, 0.55, 0.78] : GM_ROSA, k2 ? 0.28 : 0.95, k2 ? 1.2 : 3); }
      for (let i = 0; i < 12; i++) { const s0 = (i + 0.1) / 12 * L, s1 = (i + 0.5) / 12 * L, s2 = (i + 0.9) / 12 * L, p0 = S(pies(C.x + C.ux * s0 + nx * w * sg, C.y + C.uy * s0 + ny * w * sg, 0.2)), p1 = S(pies(C.x + C.ux * s1 + nx * (w - 0.45) * sg, C.y + C.uy * s1 + ny * (w - 0.45) * sg, 0.2)), p2 = S(pies(C.x + C.ux * s2 + nx * w * sg, C.y + C.uy * s2 + ny * w * sg, 0.2));
        PIN.linea(p0[0], p0[1], p1[0], p1[1], 3, [0.9, 0.85, 1], 0.75, 1.5); PIN.linea(p1[0], p1[1], p2[0], p2[1], 3, [0.9, 0.85, 1], 0.75, 1.5); PIN.mancha(p1[0], p1[1], 6, 6, GM_ROSA, 0.6, 1.4); } }      // los dientes de la mordaza
    if (C.hecho && t - C.hecho < 0.3) { const kk = 1 - (t - C.hecho) / 0.3, a = S(pies(C.x, C.y, 0.4)), b = S(pies(C.x + C.ux * L, C.y + C.uy * L, 0.4)); PIN.linea(a[0], a[1], b[0], b[1], 30 * kk, BLANCO, kk, 2); } }
  // la liana: el ancla de tres cuerdas donde va a caer encima
  if (g.liana) { const L = g.liana, k = clamp((t - L.t0) / 0.65, 0, 1), p = S(pies(L.x, L.y)), o = S(pies(m.x, m.y, 1)); PIN.anillo(p[0], p[1], 2.2 * M.PXM, 3, GM_ROSA, (0.4 + 0.6 * k) * m9Fin(k), true); PIN.mancha(p[0], p[1], 2.2 * M.PXM, 1.8 * M.PXM, GM_ROSA, 0.2 * k, 1.2);
    for (let i = 0; i < 3; i++) { let prev = o; for (let j = 1; j <= 8; j++) { const s = j / 8 * Math.min(1, k * 1.6), w = Math.sin(s * 10 + i * 2) * 6 * (1 - s), q = [o[0] + (p[0] - o[0]) * s + w, o[1] + (p[1] - o[1]) * s - Math.sin(s * Math.PI) * 30]; PIN.linea(prev[0], prev[1], q[0], q[1], 4, GM_ANTI[i], 0.9, 3); prev = q; } } }
  // la Descarga de la máquina, llamada contra ti: el pasillo a rayas y el frente que avanza
  if (g.ulti && g.ulti.k === 'descarga') { const U = g.ulti, on = t >= U.on, k = clamp(1 - (U.on - t) / 1.4, 0, 1), L = 60, nx = -U.fy, ny = U.fx;
    { const s0 = on ? U.s : 0, Lv = Math.min(L, 34); if (Lv > s0 + 1) j3Pasillo(S, U.ox + U.fx * s0, U.oy + U.fy * s0, U.ox + U.fx * Lv, U.oy + U.fy * Lv, 4.8, GM_AMAR, on ? 0.55 : k); }      // el pasillo de la Descarga con relleno, bordes gordos y flechas. Antes eran dos rayas
    if (on) { const s = U.s, c0 = S(pant(U.ox + U.fx * s + nx * 2.6, U.oy + U.fy * s + ny * 2.6, 1)), c1 = S(pant(U.ox + U.fx * s - nx * 2.6, U.oy + U.fy * s - ny * 2.6, 1)), c = S(pies(U.ox + U.fx * s, U.oy + U.fy * s, 0.8)), lat = 0.85 + 0.15 * Math.sin(t * 41);
      for (let j = 4; j >= 1; j--) { const ss = s - j * 0.9; if (ss < 0) continue; const a0 = S(pant(U.ox + U.fx * ss + nx * 2.6, U.oy + U.fy * ss + ny * 2.6, 1)), a1 = S(pant(U.ox + U.fx * ss - nx * 2.6, U.oy + U.fy * ss - ny * 2.6, 1)); PIN.linea(a0[0], a0[1], a1[0], a1[1], 10 - 2 * j, GM_AMAR, 0.35 / j, 4); }      // la estela del frente
      PIN.linea(c0[0], c0[1], c1[0], c1[1], 14, GM_ROSA, 0.4 * lat, 6); PIN.haces.push({ ambar: 1, tipo: 0, x0: c0[0], y0: c0[1], x1: c1[0], y1: c1[1], edad: t - U.on, off: -1, sem: 7 });
      for (const q of [c0, c1]) { PIN.mancha(q[0], q[1], 34, 34, GM_ROSA, 0.8 * lat, 1.6); PIN.mancha(q[0], q[1], 12, 12, BLANCO, lat, 1.3); } PIN.mancha(c[0], c[1], 110, 70, [1, 0.8, 0.5], 0.5, 1.5); PIN.mancha(c[0], c[1], 60, 40, BLANCO, 0.45 * lat, 1.3); PIN.lente(c[0], c[1], 70, 7); j4Restos(U.ox + U.fx * s + entV(-2.4, 2.4) * nx, U.oy + U.fy * s + entV(-2.4, 2.4) * ny, 0.5, 1, BLANCO, GM_AMAR, 3, 9, 7, 0.7, 2); foco(c[0] + CX, c[1] + CY, 260, [1, 0.85, 0.5], 3, 1); for (let i = 0; i < 3; i++) { const q = S(pies(U.ox + U.fx * s * i / 3, U.oy + U.fy * s * i / 3, 0.8)); foco(q[0] + CX, q[1] + CY, 120, [1, 0.8, 0.4], 1.4, 0.8); }
      if (azarV() < dtR * 80) { const a = Math.atan2(c1[1] - c0[1], c1[0] - c0[0]), r = entV(0, 1); G.part.push({ x: c0[0] + (c1[0] - c0[0]) * r + CX, y: c0[1] + (c1[1] - c0[1]) * r + CY, vx: U.fx * 300 + entV(-60, 60), vy: -U.fy * 250 + entV(-60, 20), g: 200, v: 0.5, t: 0, c0: BLANCO, c1: GM_AMAR, tam: 2 }); } } }
  // los pares. Aro blanco que se cierra donde se encuentran y pasillo relleno por donde saldrán los dos fotones
  for (const b of g.b) { if (b.k !== 'par' || b.hecho) continue; const k = clamp((t - b.avisa) / GM_K.parAv, 0, 1), L = GM_K.parL, ux = Math.cos(b.ang), uy = Math.sin(b.ang), p = S(pies(b.x, b.y));
    j3Pasillo(S, b.x - ux * L, b.y - uy * L, b.x + ux * L, b.y + uy * L, 1.5, [1, 0.8, 0.9], k); PIN.mancha(p[0], p[1], 34, 26, BLANCO, 0.3 + 0.5 * k, 1.4); PIN.anillo(p[0], p[1], 10 + 30 * (1 - k), 3, BLANCO, 0.5 + 0.5 * k, true); PIN.anillo(p[0], p[1], 8, 2, GM_ROSA, 0.9, true);
    for (const sg of [-1, 1]) { const q = S(pies(b.x + ux * sg * (0.6 + 0.4 * k), b.y + uy * sg * (0.6 + 0.4 * k), 0.6)); PIN.mancha(q[0], q[1], 9, 9, sg > 0 ? [0.45, 0.62, 1] : AH_ROSA, 0.9, 1.3); PIN.disco(q[0], q[1], 3, BLANCO, 0.9); }
    if (k > 0.2 && b.lab) TXT_MUNDO.push({ s: 'e⁺e⁻ → γγ', x: p[0], y: p[1] - 30, al: k, col: '#ffffff', tam: 14, placa: true }); foco(p[0] + CX, p[1] + CY, 50, BLANCO, 1.1 * k, 0.5); }
  // la ventana. Aro dorado que se cierra con el tiempo que queda, columna de luz, vapor y OPEN. Ahí le entra más y no esquiva
  if (g.st === 'recula' && m.e9 === 'vive') { const u = clamp((t - g.t0) / g.dur, 0, 1), p = S(pies(m.x, m.y)), c = S(pies(m.x, m.y, 1.3)), late = 0.8 + 0.2 * Math.sin(t * 18);
    PIN.sombra(p[0], p[1], 52, 30, 0.35); PIN.disco(p[0], p[1], 46, GM_ORO, 0.22 * late); PIN.anillo(p[0], p[1], 46, 4, GM_ORO, 0.95, true); PIN.anillo(p[0], p[1], 14 + 32 * (1 - u), 3, BLANCO, 0.8 * (1 - u * 0.5));
    PIN.mancha(c[0], c[1] - 10, 34, 70, GM_ORO, 0.3 * late, 1.6); foco(c[0] + CX, c[1] + CY, 80, GM_ORO, 1.3 * late, 0.5);
    if (azarV() < dtR * 30) { const a = azarV() * 6.283, q = S(pies(m.x + Math.cos(a) * 0.4, m.y + Math.sin(a) * 0.3, entV(1, 2))); G.part.push({ x: q[0] + CX, y: q[1] + CY, vx: Math.cos(a) * 20, vy: -entV(40, 90), g: -20, v: 0.6, t: 0, c0: BLANCO, c1: GM_ORO, tam: 2 }); }
    const e2 = S(pies(m.x, m.y, 3.1)); TXT_MUNDO.push({ s: 'OPEN', x: e2[0], y: e2[1] - 6, al: 1, col: '#ffe08a', tam: 22, placa: true }); }
  // cargas opuestas se atraen. Manchas que corren de ti hacia él cuando tira fuerte
  if (g.tira > 0.4 && m.e9 === 'vive') { const k = clamp((g.tira - 0.4) / 1.6, 0, 1), a0 = S(pies(J.x, J.y, 1)), a1 = S(pies(m.x, m.y, 1));
    for (let i = 0; i < 7; i++) { const s = ((i / 7 + t * 1.4) % 1), q = [a0[0] + (a1[0] - a0[0]) * s, a0[1] + (a1[1] - a0[1]) * s]; PIN.mancha(q[0], q[1], 9 + 6 * k, 9 + 6 * k, mezcla(GM_CIAN, GM_ROSA, s), (0.25 + 0.45 * k) * Math.sin(s * Math.PI), 1.3); } }
  // las copias del espejo CPT con su letra
  for (const c of g.clones) { const p = S(pies(c.x, c.y, 2.7)), g0 = S(pies(c.x, c.y)); ktxMundo(c.s, p[0], p[1] - 6, 1); PIN.anilloVivo(g0[0], g0[1], 14, 1.2, GM_CIAN, 0.5); }
}
// ---------- el bot ----------
function gmBot(m, J, huye, huyeRecta, E, pol) {
  let mx = 0, my = 0; const g = m.g, t = G.t; if (!g || m.e9 !== 'vive') return [0, 0];
  huye(m.x, m.y, 4.5, 6, Math.hypot(J.x - m.x, J.y - m.y) < 1.8);
  for (const b of g.b) { if (b.k === 'par' && !b.hecho) { const ux = Math.cos(b.ang), uy = Math.sin(b.ang); huyeRecta(b.x - ux * GM_K.parL, b.y - uy * GM_K.parL, b.x + ux * GM_K.parL, b.y + uy * GM_K.parL, 1.6, 7, b.t0 - t < 0.35); continue; }
    if (b.fin) continue; if (b.k === 'foton') huyeRecta(b.x, b.y, b.x + b.vx * 0.6, b.y + b.vy * 0.6, 1.4, 7, t >= b.t0 && Math.hypot(J.x - b.x, J.y - b.y) < 7); else if (b.k === 'W' || b.k === 'Z') huye(b.x1, b.y1, b.r + 1.2, 7, t - b.t0 > b.dur - 0.4); else if (b.k === 'laser') huyeRecta(b.x, b.y, b.x + Math.cos(b.ang) * 40, b.y + Math.sin(b.ang) * 40, 1.4, 6, true); }
  if (g.st === 'apunta') { const n = G.jefe.fase === 1 ? 3 : 4, ab = G.jefe.fase === 1 ? 0.2 : 0.17; for (let i = 0; i < n; i++) { const a = (g.aim || 0) + (i - (n - 1) / 2) * ab; huyeRecta(m.x, m.y, m.x + Math.cos(a) * 20, m.y + Math.sin(a) * 20, 1.2, 5, t - g.t0 > g.dur - 0.25); } }
  if (g.latigo && !g.latigo.hecho) huye(m.x, m.y, (g.latigo.chorro ? 9 : 5) + 1.2, 8, t - g.latigo.t0 > g.dur - 0.25);
  if (g.tunel && !g.tunel.hecho) huye(g.tunel.x, g.tunel.y, 6.5, 7, false);
  if (g.col) { const C = g.col; huyeRecta(C.x, C.y, C.x + C.ux * 15, C.y + C.uy * 15, 3.4, 7, t - C.t0 > 0.5); }
  if (g.liana) huye(g.liana.x, g.liana.y, 3.6, 8, t - g.liana.t0 > 0.4);
  if (g.ulti && g.ulti.k === 'descarga') { const U = g.ulti; huyeRecta(U.ox, U.oy, U.ox + U.fx * 60, U.oy + U.fy * 60, 3.6, 9, t > U.on - 0.3); }
  for (const c of g.clones) huye(c.x, c.y, 2.5, 4, false);
  return [mx, my];
}
// lo que sale en la pantalla final si te tumba
Object.assign(CAUSAS, { gm_foton: ['Your twin shot you with your own light', 'Pink cones show where its photons go. Move sideways when they light up.'], gm_gluon: ['Your twin caught you with its anticolour whip', 'The cyan, magenta and yellow cone is its reach. Back off when it glows.'],
  gm_W: ['Its W minus landed on you', 'The violet ring is where it falls. Keep moving, it aims where you stand.'], gm_colimador: ['The collimator jaws closed on you', 'Leave the pink corridor before the jaws meet.'], gm_descarga: ['Your twin called the machine on you', 'Step out of the striped corridor or dash through the front.'],
  gm_liana: ['Your twin landed on you', 'Move off the pink anchor ring.'], gm_cpt: ['A CPT image hit you', 'Only the real twin has a reflection in the glass.'], gm_par: ['Two 511 keV photons caught you', 'Leave the white stripe through the ring. They fly both ways.'], gm_aniquila: ['You touched your antimatter twin', 'Matter and antimatter annihilate. Never let it reach you.'] });
// ================= FICHA =================
m9Ficha('jefeGemelo', { n: 'Your Antimatter Twin', real: 'You, made of antimatter', fam: 'Antimatter. Every particle in you, flipped', carga: 'All charges opposite', masa: 7.5e28, masaTxt: 'Exactly yours', comp: 'Antiprotons, antineutrons and positrons. Antiquarks with anticolour', quarks: ['r', 'g', 'b'],
    vidaReal: 'Until it touches matter', siente: 'All four forces, like you', ataca: 'Your weapons, read and aimed. It dodges, tunnels, calls the machine and in the end mirrors itself.', truco: 'Wait for OPEN. After a few shots it plants its feet and cannot dodge. Never let it touch you.',
    datoJuega: false, dato: 'Every particle has an antiparticle of the same mass. Dirac predicted it in 1928 and Anderson found the positron in 1932.', fid: 'Imaginaria', fidTxt: 'Nobody can make an anti person. The heaviest antinuclei ever made are antihelium 4. Everything it does follows the real rules of antimatter.', cuadro: 'fisico_180_q', aviso: '',
    practica: { que: ['You, made of antimatter. Same mass, every charge flipped.', 'If you touch, both turn into light.'], ataca: ['Pink cones are photons. A tricolour cone is its whip. Violet rings are W minus.', 'Stripes are the machine.'], mata: ['It dodges what you spam. After a few shots it shows OPEN.', 'Then it cannot dodge. Hit it hard. The W makes it stagger.'], fuerza: 0, n: 1, jefe: true, quien: 'varela', sale: () => window.__saca('jefeGemelo') } },
  { sala: [['What it is here', 0, 'The last boss. The beam hits the glass under you and your reflection stops copying you. It climbs out made of antimatter, in your clothes.'],
      ['Phase one, mirror', 0, 'It fires your photons in a fan after a pink cone. Up close it lunges with an anticolour whip. It tunnels behind you, the pink ring shows where.'],
      ['Phase two, flipped', 0, 'It adds W minus orbs that land where you are going, collimator jaws that close a corridor, and it calls the machine on you, a striped corridor and a moving front.'],
      ['Phase three, annihilation', 0, 'It copies the force you hold and lands on you with a vine. Its CPT mirror makes images without a reflection. Electron positron pairs pop around you and fire two photons back to back. Opposite charges attract, so it pulls you in.'],
      ['*OPEN', 0, 'Every shot kicks it back, momentum is conserved. After a few it plants its feet. The gold ring and OPEN mean it cannot dodge and takes more.'], ['*Touching', 0, 'If it touches you, you annihilate. You lose 30 and it loses a twentieth. Matter into light.']],
    rompe: [['What hurts it', 0, 'Photon, it has charge. Gluon, its antiquarks have anticolour. The W makes it stagger and stops its attack.', '*It dodges. Hit it while it attacks, it cannot dodge then.']],
    real: [['What it is', 2, 'Antimatter has the same mass and opposite charges. A photon is its own antiparticle, so its light is your light. Its gluons carry anticolour.'],
      ['Annihilation', 3, 'An electron and a positron make two photons of 511 keV. All the mass goes to light, E = mc². A gram of each would release about 43 kilotonnes.'], ['CPT', 3, 'Flip charge, mirror space and run time backwards together and the laws of physics do not change. Every experiment so far agrees.']],
    rigor: [['What is real', 0, 'Same mass, opposite charges, anticolour, W plus and W minus, annihilation into light, CPT symmetry.'], ['What the game simplifies', 0, 'There is no anti person. Touching does not end everything here, it only hurts both. Its weapons copy yours. The recoil of a real photon is tiny, and two people with net charge would not pull this hard.']] },
  { espin: 'Like yours', decae: 'Annihilates with matter into photons', tam: 'Your height', vida: 'Until it touches you', observa: null });
