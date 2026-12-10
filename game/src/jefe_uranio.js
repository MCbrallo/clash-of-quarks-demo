// Jefes 2. El uranio 235 del nivel 5, rehecho. Usa las utilidades j2 de jefe_higgs.js.
// ================= JEFE NIVEL 5. URANIO 235 QUE SE FISIONA =================
// Un núcleo de uranio 235 que absorbe un neutrón lento se estira como una gota, se parte en dos núcleos medianos y suelta tres neutrones y unos 200 MeV.
// Hahn y Strassmann encontraron bario donde esperaban uranio en diciembre de 1938. Meitner y Frisch lo explicaron esa Navidad: una gota con carga que se parte.
// Mientras es gota es un emisor alfa: las alfas pegan fuerte pero se paran en pocos centímetros de aire. Aquí, a cuatro metros y medio.
// Los trozos tienen demasiados neutrones y bajan por la débil, uno tras otro, hasta quedar estables. Bario 141 hasta praseodimio y kriptón 92 hasta circonio.
// Los neutrones rápidos de la fisión parten las pastillas de combustible de la sala: la reacción en cadena. Las barras de control se los comen.
const UR_CAPTURA = 5.2;      // la sección eficaz térmica del uranio 235 es de unos 680 barn, cientos de veces su tamaño
const UR_CAD = { ba: [['Ba', 56, 141], ['La', 57, 141], ['Ce', 58, 141], ['Pr', 59, 141]], kr: [['Kr', 36, 92], ['Rb', 37, 92], ['Sr', 38, 92], ['Y', 39, 92], ['Zr', 40, 92]] };
const UR_HP = 9000, UR_LOBULO = 5.4, UR_ENT = 5.0, UR_BARRAS = [[-10, 7], [10, 7], [-10, -6], [10, -6], [0, -10]], UR_PASTI = [[-18, 1], [18, -1], [-3, 11], [7, -11]], UR_VERDE = [0.55, 1, 0.4], UR_CHER = [0.35, 0.65, 1], UR_NEU = [0.86, 0.88, 0.96];
m9Tipo('jefeUranio', { hp: UR_HP, r: 2.3, vel: 0.8, rs: [56, 18], q: 3, alto: 110, jefe: true }, [1, 1.6, 1]);
JEFES9.jefeUranio = { entra() { const m = m9Jefe('jefeUranio', 0, 1, UR_HP, UR_ENT); m.forma = 'gota'; m.armTxt = 'Still rising'; m.tOsc = G.t + UR_ENT + 5; m.alfas = []; m.tAlfa = G.t + UR_ENT + 2;
    const S9 = j2S(); S9.urBar = UR_BARRAS.map(([x, y], i) => ({ x, y, t0: G.t + 0.45 + i * 0.28, golpe: false, abs: -9 })); S9.urPas = UR_PASTI.map(([x, y]) => ({ x, y, arm: 0, roto: 0 })); S9.urN = []; S9.urA = []; S9.urLuz = 0; return m; },
  reintento() { const r = m9Reintento([1, 0.7, 0.3]); if (r) { const S9 = m9S(); S9.urN = []; S9.urA = []; const m = G.jefe.m; m.alfas = []; } return r; } };
function urNeutron(x, y, ang, v, dano, tardio) { const S9 = j2S(); (S9.urN = S9.urN || []).push({ x, y, x0: x, y0: y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, t0: G.t, dur: 1.6, dano, tardio: !!tardio, pts: [] }); }
function urLuego(m, dt, f) { (m.urPend = m.urPend || []).push({ t: G.t + dt, f }); }
function urLibres() { const S9 = m9S(); return (S9.urN || []).filter(n => !n.fin).length + G.mon.filter(o => o.t === 'neutronLento' && !o.muerto).length; }
M9.jefeUranio = {
  paso(m, dt) {
    const J = G.J, B = G.jefe, t = G.t, T = TIPOS.jefeUranio, S9 = j2S(); m.jt += dt; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0;
    if (m.frag) { urFrag(m, dt); return; }
    m.arm = m.e9 === 'vive' ? (m.forma === 'cacahuete' ? 1.3 : 1) : 0; m9Armadura(m); jm1Tope(m, G.jefe, 0.02, 0.05);      // la gota recibe siempre. Estirada, el cuello es fino y recibe de más
    if (m.e9 === 'entra') { m.z = 0;
      for (const r of S9.urBar) if (!r.golpe && t >= r.t0 + 0.42) { r.golpe = true; j2Impacto(r.x, r.y, 0, 2.2, [0.7, 0.75, 0.85], true); SON.golpe(r.x, r.y); j2Restos(r.x, r.y, 0.3, 14, { c0: [0.7, 0.7, 0.75], c1: [0.25, 0.25, 0.3], v0: 2, v1: 6, z0: 2, z1: 6, tam: 2, brasa: 1 }); }
      if (m.jt >= 2.1 && !m.sube) { m.sube = true; SON.hazCarga(1.6, m.x, m.y); tiembla(4); }
      if (m.jt >= 3.7 && !m.asienta) { m.asienta = true; j2Impacto(m.x, m.y, 0, 4, UR_VERDE, true); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.3, r0: 20, r1: 300, dur: 0.8, col: UR_CHER, gr: 3 }); SON.choque(m.x, m.y); }
      if (m.jt >= UR_ENT) { m9FinEntrada(m); m9Radio('Uranium 235. A charged drop that wobbles. | Every hit pumps energy in. Enough and it splits.', 'souto'); } m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { m.hpAnt = m.hp; return; }
    urMundo(m, dt);
    // nadie le trae neutrones. Cada golpe le mete energía, como la captura de un neutrón lento (6,5 MeV) o un fotón (la fotofisión es real).
    // La gota oscila como un líquido (Bohr y Wheeler, 1939): se estira hacia ti y pega con los dos lóbulos. Al 70 % de vida se rompe
    if (m.forma === 'gota' && !m.escinde && t >= m.tOsc && !m.alfas.length) { m.forma = 'cacahuete'; m.tCac = t; m.osc = { t0: t, tf: t + 1.05, ang: Math.atan2(J.y - m.y, J.x - m.x) + ent(-0.2, 0.2) }; SON.carga(1.05, m.x, m.y);
      if (!m.dijoCac) { m.dijoCac = true; m9Radio('It wobbles like a liquid drop. Bohr and Wheeler, 1939. | Stretched, its neck is thin. Hits land harder.', 'souto'); } }
    if (m.osc) { const O = m.osc; if (!O.hecho && t >= O.tf) { O.hecho = t; G.parada = Math.max(G.parada, 0.06); tiembla(7); SON.choque(m.x, m.y);
        for (const sg of [0, Math.PI]) { const a = O.ang + sg, ex = clamp(m.x + Math.cos(a) * UR_LOBULO, -LIM.x, LIM.x), ey = clamp(m.y + Math.sin(a) * UR_LOBULO, LIM.y0, LIM.y1); j2Impacto(ex, ey, 0.5, 2.6, UR_VERDE, true); j2Quema(m.x + Math.cos(a) * 2, m.y + Math.sin(a) * 2, ex, ey, UR_VERDE, 1.4, 1.8);
          j2Restos(ex, ey, 0.6, 12, { c0: [0.85, 1, 0.8], c1: UR_VERDE, v0: 2, v1: 7, z0: 2, z1: 7, tam: 2 }); if (distSeg(J.x, J.y, m.x, m.y, ex, ey) < 1.8 && danaJugador(18, m.x, m.y, UR_VERDE, 'jefeUranio')) { J.vx += Math.cos(a) * 14; J.vy += Math.sin(a) * 14; } } }
      if (O.hecho && t - O.hecho > 0.55) { m.osc = null; if (!m.escinde) { m.forma = 'gota'; m.tOsc = t + ent(5, 6.5); m.tAlfa = Math.max(m.tAlfa, t + 1.2); } } }
    if (B.fase === 1 && m.hp <= B.hpMax * 0.7 && !m.escinde) { m.escinde = t + 1.0; m.forma = 'cacahuete'; m.osc = null; m.alfas = []; m.angF = Math.atan2(J.y - m.y, J.x - m.x) + Math.PI / 2 + ent(-0.3, 0.3); SON.hazCarga(1.0, m.x, m.y); m9Rotulo('SCISSION', 'The neck snaps'); }
    if (m.escinde && t >= m.escinde) { urFision(m); m.hpAnt = m.hp; return; }
    if (m.hp <= 1) m.hp = 1;
    // la gota es un emisor alfa: tres alfas en abanico que se paran a cuatro metros y medio de su piel
    if (m.forma === 'gota' && t >= m.tAlfa && !m.alfas.length) { const a0 = Math.atan2(J.y - m.y, J.x - m.x); m.alfas = [-0.55, 0, 0.55].map(s => ({ ang: a0 + s, t0: t, tf: t + 0.95 })); m.tAlfa = t + ent(3.6, 4.6); SON.carga(0.95, m.x, m.y); }
    for (const A of m.alfas) if (!A.hecho && t >= A.tf) { A.hecho = true; const r0 = 2.4; S9.urA.push({ x: m.x + Math.cos(A.ang) * r0, y: m.y + Math.sin(A.ang) * r0, ang: A.ang, s: 0, max: 4.6, t0: t, hecho: false }); SON.rayo(m.x, m.y); }
    m.alfas = m.alfas.filter(A => !A.hecho);
    const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01; if (d < T.r + 0.3) { danaJugador(4, m.x, m.y, UR_VERDE, 'jefeUranio'); J.vx += dx / d * 10; J.vy += dy / d * 10; } m.esp = dx < 0; m.hpAnt = m.hp;
  },
  dibuja(m, S, pon) { const t = G.t;
    if (m.frag) { urDibujaFrag(m, S, pon); return; }
    if (m.e9 === 'entra' && m.jt < 2.1) return; const sube = m.e9 === 'entra' ? m9Suave((m.jt - 2.1) / 1.6) : 1, cac = m.forma === 'cacahuete', esc = m.escinde ? clamp(1 - (m.escinde - t) / 1.0, 0, 1) : 0;
    const f = cac ? (esc > 0.3 || Math.sin(t * (10 + 30 * esc)) > 0 ? 'jefeUranio_m2' : 'jefeUranio_m1') : 'jefeUranio_m' + (Math.sin(t * 1.6) > 0.7 ? 1 : 0), w = 1 + (cac ? 0.07 : 0.035) * Math.sin(t * (cac ? 11 : 4)) + 0.05 * esc * Math.sin(t * 60);
    const hund = m.e9 === 'entra' ? (1 - sube) * -2.2 : 0;
    m9Spr(pon, m, f, { ex: sube * w * (1 + 0.18 * esc), ey: sube * (2 - w) * (1 - 0.1 * esc), z: hund, esp: false, refl: m.e9 !== 'entra', tinte: esc > 0 && Math.sin(t * 50) > 0 ? [1, 1, 1, 0.65] : cac ? [0.8, 1, 0.75, 0.2 + 0.15 * Math.sin(t * 20)] : null });
    const c = S(pies(m.x, m.y, 2.5 * sube)), late = 0.8 + 0.2 * Math.sin(t * 3);
    PIN.mancha(c[0], c[1], 110 * sube, 86 * sube, UR_VERDE, (cac ? 0.42 : 0.24) * late, 1.6); foco(c[0] + CX, c[1] + CY, 170, UR_VERDE, cac ? 2 : 1.1, 0.6);
    const g = S(pies(m.x, m.y)); PIN.anilloVivo(g[0], g[1], 2.6 * M.PXM * sube, 2, UR_CHER, 0.7 * late); PIN.mancha(g[0], g[1], 70 * sube, 34 * sube, UR_CHER, 0.35, 1.3);      // el azul de Cherenkov del agua de la piscina
    if (cac) { const nk = S(pies(m.x, m.y, 2.4)), lk = 0.5 + 0.5 * Math.sin(t * (14 + 40 * esc)); PIN.mancha(nk[0], nk[1], 10 + 6 * esc, 46, BLANCO, 0.45 * lk + 0.55 * esc, 1.3); PIN.linea(nk[0], nk[1] - 34, nk[0], nk[1] + 30, 3 + 4 * esc, BLANCO, 0.4 + 0.6 * esc, 3); PIN.lente(nk[0], nk[1], 40, 2 + 6 * esc);
      if (!m.escinde && m.osc && !m.osc.hecho) ktxMundo('OSCILLATING', nk[0], nk[1] - 74, 0.7 + 0.3 * lk); }
    const cp = m.capt; if (cp && t - cp.t0 < 0.5) { const u = (t - cp.t0) / 0.5; for (let i = 0; i < 8; i++) { const a = i * 0.785 + u * 6, rr = (1 - u) * Math.hypot(cp.x - m.x, cp.y - m.y), q = S(pies(m.x + Math.cos(a) * rr * 0.4 + (cp.x - m.x) * (1 - u), m.y + Math.sin(a) * rr * 0.4 + (cp.y - m.y) * (1 - u), 1)); PIN.punto(q[0], q[1], UR_VERDE, 1 - u, 3); } }
  },
  mundoD(m, S, pon, dtR) { urMundoD(m, S, pon, dtR); },
  barra(m, B) { B.yRadio = 74; const fr = G.mon.filter(o => o.t === 'jefeUranio' && o.frag && !o.muerto), libres = urLibres(), S9 = m9S(), crit = S9.urCrit > G.t;
    const extra = (ctx, x, y, w) => { const bw = 196; hplaca(x, y, bw, 22, crit ? '#ff5a3a' : '#9aa0b0', { c: 3, relleno: 'rgba(14,14,24,0.88)' }); ptx(crit ? 'SUPERCRITICAL' : 'FREE NEUTRONS', x + 6, pcentro(y + 11, 16, 'Jersey'), 16, crit ? '#ffb0a0' : '#cfd4e2', 'left');
      for (let i = 0; i < 10; i++) { ctx.fillStyle = i < libres ? (i >= 7 ? '#ff6a4a' : '#e8ecf6') : '#3a3e50'; ctx.fillRect(x + 118 + i * 7, y + 6, 5, 10); } };
    if (!fr.length) return { n: 'URANIUM 235', cifra: m.forma === 'cacahuete' ? 'stretching · Z 92' : 'Z 92 · N 143', col: '#8cff6a', colS: '#2a7a1a', cortes: [0.7], titulo: 'URANIUM 235', sub: '92 protons, 143 neutrons. A trembling charged drop', extra };
    const hp = fr.reduce((a, o) => a + Math.max(0, o.hp), 0), nm = fr.map(o => { const e = UR_CAD[o.frag][o.el]; return e[0] + '-' + e[2]; }).join(' + ');
    return { n: nm, cifra: B.fase === 3 ? 'β⁻ chain' : '+200 MeV', col: '#ffb24a', colS: '#a05a10', u: hp / B.hpMax, cortes: [0.7, 0.3], extra }; },
};
function urFision(m) {      // la escisión: dos trozos que se repelen por su carga, tres neutrones rápidos y unos 200 MeV
  const B = G.jefe, t = G.t, J = G.J, a = m.angF; G.destello = 1; tiembla(16); G.parada = 0.18; SON.choque(m.x, m.y); SON.gamma(m.x, m.y);
  efecto({ k: 'onda', x: m.x, y: m.y, z: 1, r0: 10, r1: 480, dur: 0.9, col: BLANCO, gr: 3 }); efecto({ k: 'onda', x: m.x, y: m.y, z: 1, r0: 10, r1: 300, dur: 0.7, col: NARANJA, gr: 3 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 2, dur: 0.8, col: BLANCO, r: 300, fz: 3, lf: 1 });
  const p = pies(m.x, m.y, 2); chispas(p[0], p[1], 140, BLANCO, NARANJA, 100, 560, 0, Math.PI * 2, 120, 0.9, 2); j2Restos(m.x, m.y, 2, 70, { c0: [1, 1, 0.8], c1: NARANJA, v0: 4, v1: 16, z0: 3, z1: 12, tam: 3, brasa: 1, vida: 2 }); j2Impacto(m.x, m.y, 0, 5, UR_VERDE, true);
  for (let i = 0; i < 3; i++) { G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x: m.x + entV(-3, 3), y: m.y + entV(-2, 2), t0: t, frio: false }); } if (G.calcos.length > 30) G.calcos.splice(0, G.calcos.length - 30);
  m.urFlash = t; m9PonFase(m, 2, 'FISSION', '¹⁴¹Ba + ⁹²Kr + 3 neutrons + 200 MeV'); m9Radio('Hahn and Strassmann, 1938. | Barium where the uranium was.', 'varela');
  for (const s of [1, -1]) if (Math.hypot(J.x - m.x, J.y - m.y) < 6) {}
  const resto = m.hp; m.frag = 'ba'; m.el = 0; m.hp = m.hpAnt = resto * 141 / 233; m.hpEl = m.hp / 4; m.vx9 = Math.cos(a) * 16; m.vy9 = Math.sin(a) * 16; m.tFrag = t; m.cd = 2.4; m.ncd = null;
  const e = G.estres; G.estres = true; const k = engendra('jefeUranio', m.x - Math.cos(a) * 1.5, m.y - Math.sin(a) * 1.5); G.estres = e; Object.assign(k, { est: 'jefe', frag: 'kr', el: 0, hp: resto * 92 / 233, e9: 'vive', arm: 1, z: 0, vx9: -Math.cos(a) * 21, vy9: -Math.sin(a) * 21, tFrag: t, jt: 0, cd: 3.0, jefe9: true }); k.hpAnt = k.hp; k.hpEl = k.hp / 5; m.par = k.id;
  m.x += Math.cos(a) * 1.5; m.y += Math.sin(a) * 1.5; for (let i = 0; i < 3; i++) urNeutron(m.x, m.y, a + Math.PI / 2 + (i - 1) * 2.1, 20, 12);
  for (const o of G.mon) if (o.t === 'neutronLento') o.muerto = true; m9S().urA = []; m.alfas = [];
  urLuego(m, 2.6, () => m9Radio('Two positive nuclei push apart. That push is the 200 MeV. | Neutrons split the fuel. Rods eat them.', 'souto'));
}
function urFrag(m, dt) {      // un trozo de la fisión: vuela, rebota, dispara neutrones rápidos y baja de elemento por la débil
  const J = G.J, B = G.jefe, t = G.t, C = UR_CAD[m.frag], R = m.frag === 'ba' ? 1.9 : 1.6, prim = B && m === B.m; m9Armadura(m); jm1Tope(m, B, 0.012, 0.05);
  if (m.e9 === 'muere') { if (prim) { m.jt2 = (m.jt2 || 0) + dt; if (m.jt2 > 1.1 && !m.luzVuelve) { m.luzVuelve = true; G.destello = Math.max(G.destello, 0.5); SON.victoria && SON.victoria(); m9Rotulo('STABLE', 'Praseodymium 141 and zirconium 92'); } if (m.jt2 > 3.4) m9Cierra(m, 'Fission done. Both stable'); } m.hpAnt = m.hp; return; }
  if (prim) urMundo(m, dt);
  if (B && B.fase === 2 && G.mon.filter(o => o.t === 'jefeUranio' && o.frag && !o.muerto).reduce((a, o) => a + o.hp, 0) <= B.hpMax * 0.3) { m9PonFase(m, 3, 'BETA CHAIN', 'Too many neutrons. Down to stable'); m9Radio('Too many neutrons in each piece. | They beta decay, element by element.', 'souto'); }
  if (m.el < C.length - 1) { const debe = C.length - 1 - Math.ceil(Math.max(0, m.hp) / m.hpEl - 0.001); while (debe > m.el && m.el < C.length - 1) urBeta(m); }
  const estable = m.el === C.length - 1;
  if (estable && m.hp <= 0) { m.hp = 0; m.arm = 0; if (!m.tEst) { m.tEst = t; m.vx9 = m.vy9 = 0; tiembla(6); SON.aterriza && SON.aterriza(m.x, m.y); j2Impacto(m.x, m.y, 0, 2.5, [0.6, 0.6, 0.66], true); texto(m.x, m.y + 4, C[m.el][0] + '-' + C[m.el][2] + '. Stable', GRIS); }
    const fr = G.mon.filter(o => o.t === 'jefeUranio' && o.frag && !o.muerto); if (fr.every(o => o.tEst) && G.jefe && G.jefe.m && G.jefe.m.e9 !== 'muere') { const p = G.jefe.m; m9Muere(p, 3.6); p.jt2 = 0; j2S().urN = []; urFinal(fr); m9Radio('Praseodymium and zirconium. Stable. | The reactor can breathe again.', 'varela'); }
    m.hpAnt = m.hp; return; }
  if (m.hp <= 0) m.hp = 1;
  const sp = Math.hypot(m.vx9, m.vy9); m.x += m.vx9 * dt; m.y += m.vy9 * dt; const fr = Math.exp(-dt * (sp > 6 ? 1.1 : 0.7)); m.vx9 *= fr; m.vy9 *= fr; const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01;
  if (sp < 1.8 && d > 4) { m.vx9 += dx / d * 2.2 * dt; m.vy9 += dy / d * 2.2 * dt; }
  if (sp > 6 && azar() < dt * 30) j2Quema(m.x - m.vx9 * 0.05, m.y - m.vy9 * 0.05, m.x, m.y, NARANJA, 1.1, 1.4);
  let reb = false; if (Math.abs(m.x) > LIM.x - R) { m.vx9 = -m.vx9 * 0.8; m.x = clamp(m.x, -LIM.x + R, LIM.x - R); reb = true; } if (m.y < LIM.y0 + R || m.y > LIM.y1 - R) { m.vy9 = -m.vy9 * 0.8; m.y = clamp(m.y, LIM.y0 + R, LIM.y1 - R); reb = true; }
  if (reb && sp > 5) { j2Impacto(m.x, m.y, 1, 1.5 + sp / 10, NARANJA, true); SON.choque(m.x, m.y); }
  if (d < R + 0.3) danaJugador(sp > 6 ? 20 : 12, m.x, m.y, NARANJA, 'jefeUranio'); m.esp = dx < 0;
  // el abanico de neutrones rápidos: se avisa con tres pasillos y sale
  m.cd -= dt; if (!m.ncd && m.cd <= 0) { m.ncd = { t0: t, tf: t + 0.85, ang: Math.atan2(dy, dx) }; SON.carga(0.85, m.x, m.y); }
  if (m.ncd && t >= m.ncd.tf) { for (const s of [-0.36, 0, 0.36]) urNeutron(m.x, m.y, m.ncd.ang + s, 18, 10); m.ncd = null; m.cd = B && B.fase === 3 ? 3.2 : 4.2; SON.rayo(m.x, m.y); efecto({ k: 'onda', x: m.x, y: m.y, z: 1, r0: 10, r1: 60, dur: 0.3, col: UR_NEU, gr: 2 }); }
  m.hpAnt = m.hp;
}
function urFinal(fr) {      // el último paso a estable: parada, destello, onda que cruza la sala y restos. Luego silencio
  G.destello = 1; tiembla(14); G.parada = 0.2; SON.choque(0, 0); efecto({ k: 'onda', x: 0, y: 0, z: 0.5, r0: 10, r1: 640, dur: 1.1, col: VIOL, gr: 3 }); efecto({ k: 'onda', x: 0, y: 0, z: 0.5, r0: 10, r1: 420, dur: 0.8, col: BLANCO, gr: 3 }); j2S().urFin = G.t;
  for (const o of fr) { j2Impacto(o.x, o.y, 1.5, 4, VIOL, true); j2Restos(o.x, o.y, 2, 40, { c0: [0.9, 0.8, 1], c1: [0.3, 0.3, 0.35], v0: 3, v1: 12, z0: 3, z1: 10, tam: 3, brasa: 1, vida: 2.4 }); efecto({ k: 'luz', x: o.x, y: o.y, z: 2, dur: 0.9, col: VIOL, r: 220, fz: 3, lf: 1 }); }
}
function urBeta(m) {      // una desintegración beta: un neutrón pasa a protón, sale un electrón y un antineutrino, y a veces un neutrón con retraso
  const C = UR_CAD[m.frag]; if (m.el >= C.length - 1) return; m.el++; m.tBeta = G.t; const e = C[m.el], a = azar() * 6.283; texto(m.x, m.y + 5.2, 'β⁻  ' + e[0] + '-' + e[2] + '  Z ' + e[1], VIOL); SON.cambia(m.x, m.y);
  efecto({ k: 'onda', x: m.x, y: m.y, z: 2, r0: 8, r1: 110, dur: 0.45, col: VIOL, gr: 3 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 2, dur: 0.3, col: VIOL, r: 90, fz: 2.4, lf: 1 }); j2Restos(m.x, m.y, 2, 12, { c0: [0.9, 0.8, 1], c1: VIOL, v0: 2, v1: 7, z0: 2, z1: 7, tam: 2 }); evento(6); tiembla(3);
  if (m9Vivos() < 12) { const n = engendra('chispa', clamp(m.x + Math.cos(a) * 2.6, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 2.6, LIM.y0, LIM.y1), { x: m.x, y: m.y }); n.cd = 2; flecha(m.x, m.y, a + Math.PI, n, true); } else flecha(m.x, m.y, a + Math.PI, null, false);
  if (G.jefe && G.jefe.fase === 3 && azar() < 0.5) { const b = azar() * 6.283; urLuego(m, 0.6, () => { if (!m.muerto) { urNeutron(m.x, m.y, b, 11, 8, true); texto(m.x, m.y + 4.4, 'a delayed neutron', UR_NEU); } }); const Bm = G.jefe.m; if (!Bm.dijoTarde) { Bm.dijoTarde = true; urLuego(Bm, 1.2, () => m9Radio('Some decays spit a neutron late. | Late neutrons are what make a reactor controllable.', 'varela')); } }
}
// lo que pasa cada paso en la sala: neutrones rápidos, alfas, barras, pastillas de combustible y el estado crítico
function urMundo(m, dt) {
  const S9 = j2S(), J = G.J, t = G.t; for (const o of G.mon) if (o.t === 'jefeUranio' && o.urPend) { for (const p of o.urPend) if (t >= p.t && !p.hecho) { p.hecho = true; p.f(); } o.urPend = o.urPend.filter(p => !p.hecho); }
  for (const A of S9.urA) { if (A.hecho) continue; const s0 = A.s; A.s = Math.min(A.max, A.s + 15 * dt); const x0 = A.x + Math.cos(A.ang) * s0, y0 = A.y + Math.sin(A.ang) * s0, x1 = A.x + Math.cos(A.ang) * A.s, y1 = A.y + Math.sin(A.ang) * A.s;
    if (distSeg(J.x, J.y, x0, y0, x1, y1) < 0.85) danaJugador(16, x1, y1, AMAR, 'jefeUranio');
    if (A.s >= A.max) { A.hecho = true; A.tf = t; j2Impacto(x1, y1, 0.5, 1.2, AMAR, false); j2Restos(x1, y1, 0.5, 8, { c0: BLANCO, c1: AMAR, v0: 1, v1: 4, z0: 1, z1: 4, tam: 2 }); } }
  S9.urA = S9.urA.filter(A => !A.hecho || t - A.tf < 0.6);
  for (const n of S9.urN) { if (n.fin) continue; const x0 = n.x, y0 = n.y; n.x += n.vx * dt; n.y += n.vy * dt; n.pts.push([n.x, n.y]); if (n.pts.length > 7) n.pts.shift();
    if (distSeg(J.x, J.y, x0, y0, n.x, n.y) < 0.75 && danaJugador(n.dano, x0, y0, UR_NEU, 'neutron')) { n.fin = t; continue; }
    const r = S9.urBar.find(r => Math.hypot(r.x - n.x, r.y - n.y) < 1.15); if (r) { n.fin = t; r.abs = t; r.ax = n.x; r.ay = n.y; texto(r.x, r.y + 5.4, 'absorbed by the rod', UR_CHER); efecto({ k: 'onda', x: r.x, y: r.y, z: 1.5, r0: 6, r1: 50, dur: 0.35, col: UR_CHER, gr: 2 }); j2Restos(n.x, n.y, 1, 6, { c0: BLANCO, c1: UR_CHER, v0: 1, v1: 4, tam: 2 }); continue; }
    const p = S9.urPas.find(p => !p.roto && !p.arm && Math.hypot(p.x - n.x, p.y - n.y) < 1.15); if (p) { n.fin = t; p.arm = t + 0.75; SON.carga(0.75, p.x, p.y); texto(p.x, p.y + 3, 'fuel hit. It will split', AMAR); continue; }
    if (Math.abs(n.x) > LIM.x + 0.5 || n.y < LIM.y0 - 0.5 || n.y > LIM.y1 + 0.5 || t - n.t0 > n.dur) { n.fin = t; j2Restos(n.x, n.y, 1, 4, { c0: BLANCO, c1: UR_NEU, v0: 1, v1: 3, tam: 1 }); } }
  S9.urN = S9.urN.filter(n => !n.fin || t - n.fin < 0.3);
  for (const p of S9.urPas) if (p.arm && !p.roto && t >= p.arm) { p.roto = t; j2Impacto(p.x, p.y, 0.5, 4, NARANJA, true); efecto({ k: 'onda', x: p.x, y: p.y, z: 0.3, r0: 10, r1: 3.2 * M.PXM, dur: 0.35, col: NARANJA, gr: 4 }); SON.choque(p.x, p.y); if (Math.hypot(J.x - p.x, J.y - p.y) < 3.2) danaJugador(20, p.x, p.y, NARANJA, 'jefeUranio');
    for (let i = 0; i < 3; i++) urNeutron(p.x, p.y, azar() * 6.283, 17, 10); texto(p.x, p.y + 3.4, 'chain reaction', NARANJA); G.jefe && !G.jefe.dijoCadena && (G.jefe.dijoCadena = true, m9Radio('One neutron split the fuel, and that made three more. | That is a chain reaction.', 'souto')); }
  const libres = urLibres(); if (libres >= 8 && !(S9.urCrit > t)) { S9.urCrit = t + 2.2; m9Rotulo('SUPERCRITICAL', 'Too many free neutrons. Get under a rod'); if (!S9.dijoCrit) { S9.dijoCrit = true; m9Radio('Supercritical! The floor is heating up. | Stand under a control rod.', 'souto'); } }
  if (S9.urCrit > t && Math.floor(t / 0.6) !== Math.floor((t - dt) / 0.6) && !S9.urBar.some(r => Math.hypot(J.x - r.x, J.y - r.y) < 2.6)) danaJugador(6, J.x, J.y - 1, [1, 0.3, 0.2], 'jefeUranio');
}
function urDibujaFrag(m, S, pon) {
  const t = G.t, C = UR_CAD[m.frag], el = C[m.el], estable = m.tEst, f = estable ? (m.frag === 'ba' ? 'uranioBa_q' : 'uranioKr_q') : (m.frag === 'ba' ? 'uranioBa_m0' : 'uranioKr_m0'), caida = estable ? m9Suave((t - m.tEst) / 0.5) : 0, sp = Math.hypot(m.vx9 || 0, m.vy9 || 0);
  const late = 0.8 + 0.2 * Math.sin(t * 7 + m.id), est = sp > 6 ? 1 + Math.min(0.25, sp / 80) : 1;
  m9Spr(pon, m, f, { ex: est * (1 + 0.08 * caida), ey: (1 / est) * (1 - 0.15 * caida), z: (1 - caida) * (0.35 + 0.15 * Math.sin(t * 3 + m.id)), refl: false, tinte: m.tBeta && t - m.tBeta < 0.45 ? [VIOL[0], VIOL[1], VIOL[2], 0.85 * (1 - (t - m.tBeta) / 0.45)] : null });
  if (estable) return; const c = S(pies(m.x, m.y, 2)), g = S(pies(m.x, m.y)); PIN.mancha(c[0], c[1], 70, 56, NARANJA, 0.3 * late, 1.6); foco(c[0] + CX, c[1] + CY, 90, NARANJA, 1.3 * late, 0.6); PIN.sombra(g[0], g[1], 40, 14, 0.4);
  if (sp > 6) for (let i = 1; i <= 4; i++) { const q = S(pies(m.x - m.vx9 * 0.03 * i, m.y - m.vy9 * 0.03 * i, 2)); PIN.mancha(q[0], q[1], 40 - i * 6, 34 - i * 5, NARANJA, 0.3 - i * 0.06, 1.5); }
  const p = S(pies(m.x, m.y, 4.6)); ktxMundo(el[0] + '-' + el[2], p[0], p[1], 0.9);
  if (m.ncd) { const k = clamp((t - m.ncd.t0) / (m.ncd.tf - m.ncd.t0), 0, 1); j2Cono(S, m.x + Math.cos(m.ncd.ang) * 1.6, m.y + Math.sin(m.ncd.ang) * 1.6, m.ncd.ang, 0.46, 9, UR_NEU, k, 0.85); }
}
function urMundoD(m, S, pon, dtR) {
  const t = G.t, S9 = m9S(), e = m.e9, J = G.J;
  // la sala se apaga al entrar y vuelve a encenderse al final
  let osc = 0.42; if (e === 'entra') osc = 0.42 * m9Suave(m.jt / 0.7); if (e === 'muere') osc = 0.42 * (1 - m9Suave(((m.jt2 || 0) - 1.1) / 0.9)); const c0 = S(pies(0, 0)); if (osc > 0.01) PIN.efecto(true, c0[0], c0[1], 900, 600, [0, 0, 0], osc, 0, 0.05);
  if (S9.urFin && t - S9.urFin < 0.7) { const k = 1 - (t - S9.urFin) / 0.7; PIN.mancha(c0[0], c0[1], 700, 400, [0.85, 0.75, 1], 0.6 * k, 1); }
  if (m.urFlash && t - m.urFlash < 0.6) { const k = 1 - (t - m.urFlash) / 0.6, p = S(pies(m.x, m.y, 2)); PIN.lente(p[0], p[1], 220 * (1.2 - k), 14 * k); PIN.mancha(p[0], p[1], 400 * (1.2 - k), 300 * (1.2 - k), BLANCO, k, 1.2); }
  // el estado supercrítico: el suelo al rojo y las zonas seguras bajo las barras
  if (S9.urCrit > t) { const k = Math.min(1, (S9.urCrit - t) / 0.4), late = 0.7 + 0.3 * Math.sin(t * 12); PIN.mancha(c0[0], c0[1], 620, 340, [1, 0.25, 0.1], 0.22 * k * late, 0.6); for (const r of S9.urBar) { const p = S(pies(r.x, r.y)); PIN.efecto(true, p[0], p[1], 2.6 * M.PXM, 2.6 * M.PXM * M.SE, [0, 0, 0], 0.4 * k, 0, 0.4); PIN.anillo(p[0], p[1], 2.6 * M.PXM, 3, UR_CHER, 0.9 * k); } }
  // las barras de control: columnas macizas de acero con boro que caen del techo y se clavan. Al absorber un neutrón destellan en azul
  for (const r of S9.urBar || []) { if (t < r.t0) continue; const cae = clamp((t - r.t0) / 0.42, 0, 1), sube = e === 'muere' ? 20 * m9Suave(((m.jt2 || 0) - 1.4) / 1.6) : 0, z0 = (1 - cae * cae) * 16 + sube, p = S(pies(r.x, r.y)), ab = Math.max(0, 1 - (t - r.abs) / 0.5);
    if (cae < 1) { if (j2Kit()) fxZona(p[0], p[1], 22, cae, AMAR, 1); const q = S(pies(r.x, r.y)); PIN.sombra(q[0], q[1], 14 + 10 * cae, 6 + 4 * cae, 0.5 * cae); }
    else PIN.sombra(p[0], p[1], 20, 8, 0.6);
    const sp = pies(r.x, r.y, z0); pon({ f: ab > 0 ? 'j2barra1' : 'j2barra0', mx: sp[0], my: sp[1], alto: 100, ex: 1, ey: cae < 1 ? 1.25 : 1, esp: false, alfa: 1, amb: AMB_S, refl: z0 < 0.1, rs: [12, 4], z: z0, gx: r.x, gy: r.y, orden: pant(r.x, r.y)[1], tinte: ab > 0 ? [0.5, 0.8, 1, 0.5 * ab] : null });
    if (z0 < 0.1) { PIN.mancha(p[0], p[1], 34 + 30 * ab, 14 + 10 * ab, UR_CHER, 0.35 + 0.6 * ab, 1.3); foco(p[0] + CX, p[1] + CY, 50 + 50 * ab, UR_CHER, 0.8 + 2 * ab, 0.5); }
    if (ab > 0 && r.ax !== undefined) { const q = S(pies(r.ax, r.ay, 1.6)); PIN.mancha(q[0], q[1], 26 * ab + 8, 26 * ab + 8, UR_CHER, ab, 1.3); PIN.mancha(q[0], q[1], 8, 8, BLANCO, ab, 1.1); PIN.anillo(q[0], q[1], 10 + 24 * (1 - ab), 2, UR_CHER, ab); } }
  // las pastillas de combustible: botes con ventanas verdes de uranio. Si les entra un neutrón se ponen blancas y se parten
  for (const q of S9.urPas || []) { const p = S(pies(q.x, q.y)); if (q.roto) { if (t - q.roto < 6) PIN.mancha(p[0], p[1], 30, 14, NARANJA, 0.4 * (1 - (t - q.roto) / 6), 1.2); continue; }
    const k = q.arm ? clamp(1 - (q.arm - t) / 0.75, 0, 1) : 0, late = 0.7 + 0.3 * Math.sin(t * (3 + 30 * k)), sp = pies(q.x, q.y, 0); PIN.sombra(p[0], p[1], 16, 7, 0.55);
    pon({ f: k > 0 && Math.sin(t * 40) > -0.3 ? 'j2pasti1' : 'j2pasti0', mx: sp[0] + (k > 0 ? Math.round(Math.sin(t * 70) * 2 * k) : 0), my: sp[1], alto: 40, ex: 1 + 0.1 * k, ey: 1 + 0.1 * k, esp: false, alfa: 1, amb: AMB_S, refl: true, rs: [10, 4], z: 0, gx: q.x, gy: q.y, orden: pant(q.x, q.y)[1], tinte: null });
    const h = S(pies(q.x, q.y, 1.2)); PIN.mancha(h[0], h[1], 26 + 24 * k, 22 + 20 * k, mezcla(UR_VERDE, BLANCO, k), (0.35 + 0.5 * k) * late, 1.5); foco(h[0] + CX, h[1] + CY, 50 + 60 * k, mezcla(UR_VERDE, BLANCO, k), 0.9 + 2 * k, 0.5);
    if (k > 0) { j2Disco(S, q.x, q.y, 3.2, NARANJA, k, 1); ktxMundo('SPLITTING', h[0], h[1] - 30, 0.9); } }
  // la gota en la entrada: sube del suelo entre grietas verdes
  if (e === 'entra' && m.jt > 1.8 && m.jt < 3.9) { const k = clamp((m.jt - 1.8) / 1.9, 0, 1), p = S(pies(m.x, m.y)); PIN.anilloVivo(p[0], p[1], 40 + 60 * k, 3, UR_VERDE, 1 - k * 0.5); PIN.mancha(p[0], p[1], 90 * k + 20, 50 * k + 10, UR_VERDE, 0.6, 1.2); foco(p[0] + CX, p[1] + CY, 200, UR_VERDE, 2.5 * (1 - k * 0.5), 0.7); }
  // los dos lóbulos de la oscilación: dos pasillos verdes que se llenan hacia fuera y pegan a la vez
  if (!m.frag && m.osc) { const O = m.osc, k = O.hecho ? 1 : clamp((t - O.t0) / (O.tf - O.t0), 0, 1), al = O.hecho ? Math.max(0, 1 - (t - O.hecho) / 0.4) : 1;
    for (const sg of [0, Math.PI]) { const a = O.ang + sg; j2Banda(S, m.x + Math.cos(a) * 1.6, m.y + Math.sin(a) * 1.6, m.x + Math.cos(a) * UR_LOBULO, m.y + Math.sin(a) * UR_LOBULO, 3.4, UR_VERDE, k, al);
      if (O.hecho && al > 0) { const p = S(pies(m.x + Math.cos(a) * UR_LOBULO * 0.7, m.y + Math.sin(a) * UR_LOBULO * 0.7, 1.4)); PIN.mancha(p[0], p[1], 70 * al, 50 * al, UR_VERDE, 0.7 * al, 1.5); PIN.lente(p[0], p[1], 50, 8 * al); } } }
  // las alfas: aviso de pasillo corto con su tope, y la alfa que rueda y se para en seco
  for (const A of m.alfas || []) { const k = clamp((t - A.t0) / (A.tf - A.t0), 0, 1), r0 = 2.4, x0 = m.x + Math.cos(A.ang) * r0, y0 = m.y + Math.sin(A.ang) * r0, x1 = x0 + Math.cos(A.ang) * 4.6, y1 = y0 + Math.sin(A.ang) * 4.6;
    j2Banda(S, x0, y0, x1, y1, 1.5, AMAR, k, 1); const nx = -Math.sin(A.ang) * 1.3, ny = Math.cos(A.ang) * 1.3, a = S(pies(x1 + nx, y1 + ny)), b = S(pies(x1 - nx, y1 - ny)); PIN.linea(a[0], a[1], b[0], b[1], 7, J2_TINTA, 0.6, 1); PIN.linea(a[0], a[1], b[0], b[1], 4, BLANCO, 0.9, 2.5); if (A === m.alfas[1]) { const q = S(pies(x1 + Math.cos(A.ang) * 1.2, y1 + Math.sin(A.ang) * 1.2, 0.3)); ktxMundo('STOP', q[0], q[1], 0.5 * k + 0.4); } }
  for (const A of S9.urA || []) { const x = A.x + Math.cos(A.ang) * A.s, y = A.y + Math.sin(A.ang) * A.s, k = A.hecho ? Math.max(0, 1 - (t - A.tf) / 0.6) : 1, p = S(pies(x, y, 0.8));
    if (!A.hecho) { j2Cometa(S, x, y, 0.8, Math.cos(A.ang) * 15, Math.sin(A.ang) * 15, 34, 6, AMAR, 1); for (let i = 0; i < 4; i++) { const an = t * 30 + i * 1.57, o = [p[0] + Math.cos(an) * 4, p[1] + Math.sin(an) * 3]; PIN.mancha(o[0], o[1], 5, 5, i % 2 ? [0.75, 0.78, 0.86] : NARANJA, 1, 1.2); } }
    else PIN.mancha(p[0], p[1], 20 * k, 16 * k, AMAR, 0.6 * k, 1.3); }
  // los neutrones rápidos: bolas gris blanco con estela que ilumina el suelo
  for (const n of S9.urN || []) { const k = n.fin ? Math.max(0, 1 - (t - n.fin) / 0.3) : 1, p = S(pies(n.x, n.y, 1)); if (!n.fin) j2Cometa(S, n.x, n.y, 1, n.vx, n.vy, 40, 5, n.tardio ? [0.6, 0.75, 1] : UR_NEU, 1); else PIN.mancha(p[0], p[1], 22 * k, 22 * k, UR_NEU, k, 1.3); }
  // aviso de la escisión: los dos pasillos por donde saldrán los trozos y los tres neutrones
  if (!m.frag && m.escinde) { const k = clamp(1 - (m.escinde - t) / 1.0, 0, 1); for (const s of [0, Math.PI]) { const a = m.angF + s, e2 = j2Muro(m.x, m.y, a); j2Banda(S, m.x + Math.cos(a) * 2.5, m.y + Math.sin(a) * 2.5, e2[0], e2[1], 3.6, NARANJA, k, 1); }
  }
}
// la W en el uranio: en la gota estirada cambia un neutrón en protón. En un trozo adelanta su siguiente desintegración beta
M9.jefeUranio.W = (m) => m.e9 === 'vive' && !m.tEst;
M9.jefeUranio.transforma = (m, s) => { jm1GolpeW(m, s, 28, 'the W turns a neutron into a proton'); SON.cambia(m.x, m.y); return true; };
// el bot: a la gota se le pega siempre. A un trozo ya estable, no
M9.jefeUranio.botNo = (m) => !!m.tEst || m.e9 !== 'vive';
M9.jefeUranio.botArma = (m, d, alG, pol) => d < alG + 0.5 ? 1 : 0;
M9.jefeUranio.botMueve = (m, J, huye, huyeRecta) => { if (m.osc && !m.osc.hecho) for (const sg of [0, Math.PI]) { const a = m.osc.ang + sg; huyeRecta(m.x, m.y, m.x + Math.cos(a) * (UR_LOBULO + 0.5), m.y + Math.sin(a) * (UR_LOBULO + 0.5), 2.9, 8, G.t > m.osc.tf - 0.6); } return [0, 0]; };
m9Ficha('jefeUranio', { n: 'Uranium 235', real: 'Uranium 235 nucleus', fam: 'Atomic nucleus, fissile', carga: '+92', masa: 233, masaTxt: 'About 233 protons', comp: '92 protons and 143 neutrons', quarks: [],
    vidaReal: '704 million years', siente: 'All three', ataca: 'An alpha emitter while whole. After fission the pieces fire fast neutrons and the fuel joins in.', truco: 'Every force hurts it. Hit it hardest while it stretches. Wear both pieces down to stable. Hide under rods.',
    datoJuega: false, dato: 'Hahn and Strassmann found barium in irradiated uranium in December 1938. Meitner and Frisch explained it that Christmas.', fid: 'Simplificada', fidTxt: 'The drop, the split into barium and krypton, three neutrons, 200 MeV, the chain reaction and the beta chains are real. Your hits stand in for the neutron that sets it off.', cuadro: 'jefeUranio_m0', aviso: '',
    fisica: 'Energy makes it a wobbling drop that splits in two. Its neutrons split the next nucleus.',
    practica: { que: ['A heavy nucleus that splits after swallowing a slow neutron.', 'Barium, krypton, three neutrons and 200 MeV.'], ataca: ['Short yellow corridors are alphas. They stop dead at the white bar. Green lanes are the drop stretching.', 'Grey corridors are fast neutrons. Rods soak them up.'], mata: ['Every hit pumps energy in. At 70 % it splits.', 'Then wear both fragments down to stable.'], fuerza: 1, n: 1, jefe: true, quien: 'souto', sale: () => window.__saca('jefeUranio') } },
  { sala: [['What it is here', 0, 'The boss of level 5. A trembling green drop with 235 nucleons, in reactor water. Five control rods slam down around it.'], ['Phase one, the drop', 0, 'It fires alphas that stop at four and a half metres. Every few seconds it oscillates like a liquid drop, stretches toward you down two green lanes and punches with both lobes. Stretched, its neck is thin and it takes more damage. Every hit pumps energy in.'],
      ['Phase two, fission', 0, 'At 70 % it splits. Barium 141 and krypton 92 fly apart and fire fast neutrons. A neutron that hits a fuel pellet splits it: three more neutrons. Rods absorb them. Eight free neutrons and the floor goes supercritical.'], ['Phase three, beta chain', 0, 'The fragments have too many neutrons. As you wear them down they beta decay, element by element, until praseodymium 141 and zirconium 92. Some decays let out a late neutron.']],
    rompe: [['What hurts it', 0, 'Everything. The Photon pushes its 92 protons, the Gluon grips its nucleons hardest, and the W turns a neutron into a proton.', 'Stretched into a peanut it takes 30 % more.'], ['*Why it splits', 0, 'A slow neutron adds about 6.5 MeV and a gamma ray can do it too, which is photofission. Here your hits stand in for that energy.']],
    real: [['What it is', 2, '92 protons, 143 neutrons. Alpha emitter with a half life of 704 million years. With a thermal neutron it fissions about 85 % of the time.'], ['Liquid drop', 3, 'Bohr and Wheeler in 1939 described the nucleus as a charged drop. A neutron makes it oscillate, a neck forms and Coulomb repulsion splits it.'], ['Chain reaction', 3, 'Each fission frees two or three neutrons. If on average one of them splits another nucleus, the reaction sustains itself. Rods of boron or cadmium keep that number at one.']],
    rigor: [['What is real', 0, 'The drop, its oscillation, the fragments, three neutrons, 200 MeV, the chain reaction, delayed neutrons, the beta chains and the alpha decay.'], ['What the game simplifies', 0, 'Fission takes 10⁻¹⁴ s, not seconds. Your hits stand in for the neutron or gamma that sets it off. The green glow is uranium glass, not the nucleus. Alphas stop in centimetres, not metres.']] },
  { espin: '7/2', decae: 'Alpha decay, or fission with a neutron', tam: 'About 7.4 femtometres', vida: '704 My', observa: null });
