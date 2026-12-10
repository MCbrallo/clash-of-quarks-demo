// Jefes 2. El quark top del nivel 6, rehecho. Usa las utilidades j2 de jefe_higgs.js.
// ================= JEFE NIVEL 6. EL QUARK TOP =================
// El quark más pesado, 172,5 GeV, casi un átomo de wolframio. Vive 5 × 10⁻²⁵ s, menos de lo que tarda la fuerte en atarlo: nunca forma hadrón.
// Se deshace siempre en un W y un quark fondo. CDF y DØ lo descubrieron en Fermilab en 1995. Sale en pareja, top y antitop, con impulsos opuestos.
// El b vuela un poco antes de deshacerse: su vértice desplazado es como se reconoce (etiqueta b). El W da un leptón y un neutrino un tercio de las veces y dos chorros el resto.
// La sala es el detector visto de frente: trazas, calorímetro electromagnético, calorímetro de hadrones y cámaras de muones.
const TP_ENT = 5.2, TP_COBRE = [1, 0.5, 0.28], TP_ACERO = [0.4, 0.62, 1], TP_CAPAS = [[3, [0.45, 0.8, 1], 'TRACKER'], [6.2, [0.4, 1, 0.5], 'EM CALORIMETER'], [9.6, NARANJA, 'HADRON CALORIMETER'], [13.4, [1, 0.38, 0.35], 'MUON CHAMBERS']];
m9Tipo('jefeTop', { hp: 5200, r: 1.7, vel: 1.2, rs: [52, 16], q: 3, alto: 100, jefe: true }, [1, 0.75, 1]);      // el Gluon también le pega. Lo agarra un instante y se deshace, así que entra menos
// Las cifras que suben para que la pelea tenga tensión. Antes el bot medio acababa con 90 de vida.
const TP12 = { hp: 5000, conoW: 15, conoB: 16, lep: 15, cd: [2.5, 2.3] };
JEFES9.jefeTop = { entra() { const m = m9Jefe('jefeTop', 0, 0, TP12.hp, TP_ENT); const half = G.jefe.hpMax / 2; Object.assign(m, { hp: half, hpAnt: half, hp0: half, forma: 'top', st: 'centro', th: 0, armTxt: ' ' });
    const e = G.estres; G.estres = true; const k = engendra('jefeTop', 0, 0); G.estres = e; Object.assign(k, { est: 'jefe', hp: half, hpAnt: half, hp0: half, forma: 'top', st: 'centro', e9: 'entra', jt: 0, arm: 0, z: 0, jefe9: true, anti9: true, armTxt: ' ' }); m.par = k; k.par = m; m.cd = 2.2; j2S().tpL = []; return m; },
  reintento() { const B = G.jefe; if (!B || G.reintento) return false; const m = B.m, r = m9Reintento([1, 1, 1]); if (r) { for (const o of [m, m.par]) { if (!o || o.fin9) continue; o.hp = o.hpAnt = Math.max(o.hp, o.hp0 * (o.forma === 'W' ? 0.5 : 1)); o.st = o.forma === 'top' ? 'centro' : o.st; o.wdec = null; o.bj = null; } m9S().tpL = []; } return r; } };
const tpF = (s) => globalThis.J2DBG ? 'jefeTop.' + s : 'jefeTop';
const tpCentro = (o) => { const a = o.par && o.anti9 ? (o.par.th || 0) + Math.PI : (o.th || 0); return [Math.cos(a) * 1.8, Math.sin(a) * 1.2]; };
function tpCono(o, x, y, ang, tf, dano) { (o.conos9 = o.conos9 || []).push({ x, y, ang, ab: 0.3, L: 9, t0: G.t, tf, dano, hecho: false }); }
M9.jefeTop = {
  paso(m, dt) {
    const J = G.J, B = G.jefe, t = G.t, prim = B && B.m === m, P = m.par, S9 = j2S(); m9Armadura(m); m.jt += dt; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0;
    if (m.fin9 && !prim) { m.hp = m.hpAnt = 0; return; }
    if (m.e9 === 'entra') { const s = m.anti9 ? -1 : 1;
      if (m.jt < 1.4) { m.x = 0; m.y = 0; } else { const u = m9Suave((m.jt - 1.5) / 0.7); m.x = s * 1.8 * u; m.y = 0; }
      if (prim && m.jt >= 1.4 && !m.choque) { m.choque = true; G.destello = 1; tiembla(14); G.parada = 0.16; SON.choque(0, 0); SON.gamma(0, 0); efecto({ k: 'onda', x: 0, y: 0, z: 1, r0: 10, r1: 520, dur: 1.0, col: BLANCO, gr: 3 }); efecto({ k: 'onda', x: 0, y: 0, z: 1, r0: 10, r1: 300, dur: 0.7, col: AMBAR, gr: 3 }); efecto({ k: 'luz', x: 0, y: 0, z: 1.5, dur: 0.8, col: BLANCO, r: 320, fz: 3, lf: 1 });
        const p = pies(0, 0, 1.5); chispas(p[0], p[1], 160, BLANCO, AMBAR, 80, 560, 0, 6.283, 120, 0.9, 2); j2Restos(0, 0, 1.5, 70, { c0: BLANCO, c1: AMBAR, v0: 4, v1: 16, z0: 3, z1: 12, tam: 3, brasa: 1, vida: 2 }); }
      if (m.jt >= 2.2 && !m.aterriza) { m.aterriza = true; j2Impacto(m.x, m.y, 0, 3.5, m.anti9 ? TP_ACERO : TP_COBRE, true); SON.golpe(m.x, m.y); }
      if (m.jt >= TP_ENT) { m.e9 = 'vive'; m.arm = 1; m.jt = 0; if (prim) { m9FinEntrada(m); m9Radio('It weighs as much as a tungsten atom. | Every weapon hurts it. Break the pair.', 'varela'); } } m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { m.armTxt = ' '; if (prim) { if (m.jt >= 0.5 && !m.boom) { m.boom = true; tpSeis(); } if (m.jt > m.durMuere) { if (P) P.muerto = true; m9Cierra(m, 'Top pair destroyed. Six jets'); } } m.hpAnt = m.hp; return; }
    if (prim) { tpMundo(dt); if (m.st === 'centro' && (!P || P.fin9 || P.forma !== 'top' || P.st === 'centro')) m.th += dt * (B.fase === 1 ? 0.8 : 0.5);
      const tops = [m, P].filter(o => o && !o.fin9 && o.forma === 'top'), ws = [m, P].filter(o => o && !o.fin9 && o.forma === 'W');
      if (B.fase === 1 && ws.length) { m9PonFase(m, 2, 'W AND b', 't → W b. Every single time'); m9Radio('Each top becomes a W and a b quark. | The b flies off and bursts into a jet.', 'souto'); }
      if (B.fase === 2 && !tops.length) { m9PonFase(m, 3, 'ONLY THE W', '80.4 GeV. A lepton or two jets'); m9Radio('A corridor is a lepton, two cones are jets. | The gap between the cones is safe.', 'souto'); }
      if ([m, P].every(o => !o || o.fin9)) { m.fin9 = false; m.oculto9 = true; m.forma = 'fin'; m.x = 0; m.y = 0; m9Muere(m, 3.8); m9Rotulo('SIX JETS', 'A top pair, all to hadrons. Fermilab, 1995'); m9Radio('Six jets. A top pair gone fully to hadrons. | CDF and DØ, Fermilab, 1995.', 'varela'); return; }
      // las embestidas del par: salen a la vez en sentidos opuestos, porque el impulso total es cero
      m.cd -= dt; if (B.fase === 1 && tops.length === 2 && m.st === 'centro' && P.st === 'centro' && m.cd <= 0) { const a = Math.atan2(J.y - m.y, J.x - m.x); for (const [o, s] of [[m, 0], [P, Math.PI]]) { o.st = 'carga'; o.sj = t; o.dx = Math.cos(a + s); o.dy = Math.sin(a + s); } SON.carga(1.1, m.x, m.y); m.cd = TP12.cd[0];
        if (!m.dijoImpulso && m.nCarga === 1) { m.dijoImpulso = true; m9Radio('They always fly apart, back to back. | The total momentum stays zero.', 'souto'); } m.nCarga = (m.nCarga || 0) + 1; }
      if (tops.length === 1 && tops[0].st === 'centro' && m.cd <= 0) { const o = tops[0], a = Math.atan2(J.y - o.y, J.x - o.x); o.st = 'carga'; o.sj = t; o.dx = Math.cos(a); o.dy = Math.sin(a); SON.carga(1.1, o.x, o.y); m.cd = TP12.cd[1]; } }
    if (m.fin9) { m.hp = m.hpAnt = 0; return; }
    if (m.forma === 'top' && m.hp <= m.hp0 * 0.5 && !m.parte) { m.parte = t + 0.55; SON.hazCarga(0.55, m.x, m.y); }
    if (m.parte && t >= m.parte && m.forma === 'top') tpParte(m);
    if (m.forma === 'W' && m.hp <= 0) { tpWFin(m); return; }
    tpConos(m, t);
    const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01; m.esp = dx < 0;
    if (m.forma === 'top') {
      if (m.st === 'centro') { const c = tpCentro(m); m.x += (c[0] - m.x) * Math.min(1, dt * 3); m.y += (c[1] - m.y) * Math.min(1, dt * 3); }
      else if (m.st === 'carga') { if (t - m.sj >= 1.1) { m.st = 'corre'; SON.embiste(m.x, m.y); } }
      else if (m.st === 'corre') { m.x += m.dx * 24 * dt; m.y += m.dy * 24 * dt; if (d < 2.4) danaJugador(20, m.x, m.y, m.anti9 ? TP_ACERO : TP_COBRE, tpF('corre')); if (azar() < dt * 40) j2Quema(m.x - m.dx * 0.6, m.y - m.dy * 0.6, m.x, m.y, m.anti9 ? TP_ACERO : TP_COBRE, 1.3, 1.6);
        if (Math.abs(m.x) > LIM.x - 1.6 || m.y < LIM.y0 + 1.6 || m.y > LIM.y1 - 1.6) { m.x = clamp(m.x, -LIM.x + 1.6, LIM.x - 1.6); m.y = clamp(m.y, LIM.y0 + 1.6, LIM.y1 - 1.6); m.st = 'vuelve'; j2Impacto(m.x, m.y, 1, 4.5, m.anti9 ? TP_ACERO : TP_COBRE, true); SON.choque(m.x, m.y); m.slam = { x: m.x, y: m.y, t0: t };
          efecto({ k: 'onda', x: m.x, y: m.y, z: 0.2, r0: 10, r1: 3.2 * M.PXM, dur: 0.35, col: m.anti9 ? TP_ACERO : TP_COBRE, gr: 5 }); if (Math.hypot(J.x - m.x, J.y - m.y) < 3.2) danaJugador(14, m.x, m.y, NARANJA, tpF('slam'));
          if ((m.nSlam = (m.nSlam || 0) + 1) % 2 === 1 && m9Vivos() < 9 && G.mon.filter(q => q.t === 'pion' && !q.muerto).length < 2) { const n = engendra('pion', clamp(m.x - m.dx * 2.4, -LIM.x + 1, LIM.x - 1), clamp(m.y - m.dy * 2.4, LIM.y0 + 1, LIM.y1 - 1), { x: m.x, y: m.y }, !!m.anti9); if (!n.fantasma) { n.cd = ent(1.6, 2.4); n.jefe9 = true; } } } }
      else if (m.st === 'vuelve') { const c = tpCentro(m), ex = c[0] - m.x, ey = c[1] - m.y, el = Math.hypot(ex, ey); if (el < 0.3) m.st = 'centro'; else { m.x += ex / el * 8 * dt; m.y += ey / el * 8 * dt; } }
      if (m.st === 'centro' && d < 1.8) danaJugador(8, m.x, m.y, m.anti9 ? TP_ACERO : TP_COBRE, tpF('cuerpo')); }
    else {      // el W que queda: flota a seis metros y se deshace con su peso real, un leptón y un neutrino un tercio de las veces, dos chorros el resto
      if (d > 7) { m.x += dx / d * 3.4 * dt; m.y += dy / d * 3.4 * dt; } else if (d < 5) { m.x -= dx / d * 3.4 * dt; m.y -= dy / d * 3.4 * dt; } m.x += -dy / d * 1.2 * dt * (m.anti9 ? 1 : -1); m.y += dx / d * 1.2 * dt * (m.anti9 ? 1 : -1);
      m.x = clamp(m.x, -LIM.x + 2, LIM.x - 2); m.y = clamp(m.y, LIM.y0 + 2, LIM.y1 - 2); m.cd = (m.cd === undefined ? 2 : m.cd) - dt;
      if (!m.wdec && m.cd <= 0) { const lep = azar() < 0.326, a = Math.atan2(dy, dx); m.wdec = { t0: t, t: t + 1.1, lep, ang: a }; SON.carga(1.0, m.x, m.y); if (!lep) for (const s of [0.55, -0.55]) tpCono(m, m.x, m.y, a + s, t + 1.1, TP12.conoW); }
      if (m.wdec && t >= m.wdec.t) { const W = m.wdec; m.wdec = null; m.cd = B && B.fase === 3 ? 2.4 : 3.3; m.tW = t; tiembla(4);
        if (W.lep) { const mu = azar() < 0.5, col = mu ? M9_MU : M9_E; S9.tpL.push({ x: m.x, y: m.y, vx: Math.cos(W.ang) * 30, vy: Math.sin(W.ang) * 30, t0: t, col, pts: [], dano: TP12.lep }); flecha(m.x, m.y, W.ang + Math.PI, null, false); texto(m.x, m.y + 3.4, mu ? 'W → μ ν' : 'W → e ν', col); SON.rayo(m.x, m.y); }
        else { texto(m.x, m.y + 3.4, 'W → q q̄  two jets', NARANJA); SON.choque(m.x, m.y); } } }
    m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive' && !m.fin9; },
  // un W no tiene color. El Gluon no lo agarra. Al top sí, que es un quark
  inmune(m, f) { return f === 1 && m.forma === 'W' && m.e9 === 'vive' ? { k: 'tpW', rot: 'IMMUNE', porque: 'A W boson has no colour charge', radio: 'The W has no colour, so the Gluon slips off. | Photon or W on it.', quien: 'souto', z: 2.4, R: 2 } : null; },
  botNo(m) { return m.e9 !== 'vive' || !!m.fin9 || !!m.oculto9; },
  botArma(m, d, alG) { return m.forma === 'W' ? 0 : d < alG + 0.3 ? 1 : 0; },
  transforma(m) { m.hp -= m.hp0 * 0.05; m.tCambio = G.t; texto(m.x, m.y + 4, m.forma === 'W' ? 'W meets W' : 'the weak force. It feels it', VIOL); SON.cambia(m.x, m.y); return true; },
  dibuja(m, S, pon) { const t = G.t; if (m.fin9 || m.oculto9) return; const e = m.e9 === 'entra' ? m9Suave((m.jt - 1.45) / 0.6) : 1; if (e <= 0.02) return; const col = m.anti9 ? TP_ACERO : TP_COBRE;
    if (m.forma === 'top') { const cor = m.st === 'corre', car = m.st === 'carga', ck = car ? clamp((t - m.sj) / 1.1, 0, 1) : 0, pk = m.parte ? clamp(1 - (m.parte - t) / 0.55, 0, 1) : 0, f0 = 'j2top' + (m.anti9 ? 1 : 0) + '_m' + (Math.floor(t * (car ? 8 : 2.5)) % 2), nuevo = !!M.frames[f0], f = nuevo ? f0 : 'jefeTop' + (m.anti9 ? 1 : 0) + '_m' + (Math.floor(t * (car ? 8 : 2.5)) % 2), E = (nuevo ? 1 : 1.75) * e;
      const shake = (car ? ck * 1.5 : 0) + pk * 2; m9Spr(pon, m, f, { ex: E * (cor ? 1.2 : 1 + 0.06 * ck), ey: E * (cor ? 0.82 : 1 - 0.08 * ck), esp: false, dx: shake ? Math.round(Math.sin(t * 70) * shake) : 0, tinte: pk > 0 && Math.sin(t * 60) > 0 ? [1, 1, 1, 0.7 * pk] : m.golpe > 0 ? [1, 0.95, 0.8, 0.8] : null });
      const c = S(pies(m.x, m.y, 2.2)), g = S(pies(m.x, m.y)); PIN.mancha(c[0], c[1], 90, 76, col, 0.32 + 0.3 * ck, 1.6); foco(c[0] + CX, c[1] + CY, 150, col, 1.5 + 1.5 * ck, 0.7); PIN.lente(c[0], c[1], 54, 3.5);      // tan pesado que deforma la luz de detrás
      PIN.anilloVivo(g[0], g[1], 34 + 4 * Math.sin(t * 6), 1.6, col, 0.6); PIN.sombra(g[0], g[1], 44, 14, 0.5);
      if (cor) for (let i = 1; i <= 5; i++) { const q = S(pies(m.x - m.dx * 0.7 * i, m.y - m.dy * 0.7 * i, 2)); PIN.mancha(q[0], q[1], 60 - 8 * i, 50 - 7 * i, col, 0.4 - 0.06 * i, 1.4); }
      if (pk > 0) { PIN.mancha(c[0], c[1], 40 + 60 * pk, 40 + 60 * pk, BLANCO, 0.5 * pk, 1.3); for (let i = 0; i < 6; i++) { const a = i * 1.047 + t * 3, q = [c[0] + Math.cos(a) * (30 + 20 * pk), c[1] + Math.sin(a) * (24 + 16 * pk)]; PIN.linea(c[0], c[1], q[0], q[1], 3, AMAR, 0.7 * pk, 2.5); } }
    }
    else { const k = m.wdec ? clamp((t - m.wdec.t0) / 1.0, 0, 1) : 0, z = 1.0 + 0.3 * Math.sin(t * 2.4 + m.id); m9Spr(pon, m, 'bosonW_m' + (Math.floor(t * 4) % 2), { ex: 1.9 * (1 + 0.1 * k), ey: 1.9 * (1 + 0.1 * k), z, refl: false, tinte: m.golpe > 0 ? [1, 1, 1, 0.8] : k > 0.6 && Math.sin(t * 50) > 0 ? [1, 1, 1, 0.5] : null });
      const c = S(pies(m.x, m.y, z + 1.0)); PIN.mancha(c[0], c[1], 64, 50, VIOL, 0.45 + 0.3 * k, 1.6); PIN.anilloVivo(c[0], c[1], 38, 1.8, VIOL, 0.8); foco(c[0] + CX, c[1] + CY, 100, VIOL, 1.6 + k, 0.7); const g = S(pies(m.x, m.y)); PIN.sombra(g[0], g[1], 30, 10, 0.4);
      const tq = S(pies(m.x, m.y, 4.2)); ktxMundo(m.anti9 ? 'W⁻' : 'W⁺', tq[0], tq[1], 0.85);
      if (m.wdec && m.wdec.lep) { const a = m.wdec.ang, e2 = j2Muro(m.x, m.y, a); j2Banda(S, m.x + Math.cos(a) * 1.4, m.y + Math.sin(a) * 1.4, e2[0], e2[1], 1.5, BLANCO, k, 1); const q = S(pies(m.x - Math.cos(a) * 2.5, m.y - Math.sin(a) * 2.5, 0.6)); ktxMundo('ν', q[0], q[1], 0.7 * k); }
      if (m.tW && t - m.tW < 0.25) { const u = (t - m.tW) / 0.25; PIN.mancha(c[0], c[1], 50 + 60 * u, 50 + 60 * u, BLANCO, 1 - u, 1.3); } }
    // los conos de chorro de este cuerpo: aviso y estallido
    for (const cn of m.conos9 || []) if (cn.hecho) tpChorroD(S, cn, t);
  },
  mundoD(m, S, pon, dtR) { tpMundoD(m, S, pon, dtR); jmPintaInmune(S); },
  barra(m, B) { B.yRadio = 74; const P = m.par, bodies = [m, P].filter(Boolean), sum = bodies.reduce((a, o) => a + Math.max(0, o.hp), 0), anyTop = bodies.some(o => !o.fin9 && o.forma === 'top');
    return { n: anyTop ? 'TOP · ANTITOP' : 'W⁺ · W⁻', cifra: anyTop ? '172.5 GeV' : '80.4 GeV', col: '#ff8a5a', colS: '#a03a10', u: sum / B.hpMax, cortes: [0.5], titulo: 'TOP QUARK', sub: '172.5 GeV. The heaviest particle known',
      extra: (ctx, x, y, w) => { bodies.forEach((o, i) => { const bx = x + i * (w / 2 + 2), bw = w / 2 - 2; hplaca(bx, y, bw, 18, i ? '#7aa8ff' : '#ff8a5a', { c: 2, relleno: 'rgba(14,10,24,0.85)' }); ctx.fillStyle = i ? '#7aa8ff' : '#ff8a5a'; ctx.fillRect(bx + 4, y + 11, Math.round((bw - 8) * clamp(o.hp / o.hp0, 0, 1)), 4);
        ptx(o.fin9 ? 'jets' : o.forma === 'W' ? (o.anti9 ? 'W⁻' : 'W⁺') + ' + b' : o.anti9 ? 't̄' : 't', bx + 6, y + 1, 12, '#ffe0d0', 'left'); }); } }; },
};
function tpParte(m) {      // t → W b. El b vuela un poco y se deshace en un chorro: su vértice desplazado queda marcado
  const t = G.t, J = G.J; m.forma = 'W'; m.cd = 1.6; m.tCambio = t; m.parte = 0; j2Impacto(m.x, m.y, 1.5, 4, AMAR, true); G.destello = Math.max(G.destello, 0.6); SON.decae(m.x, m.y); SON.gamma(m.x, m.y); texto(m.x, m.y + 4.4, m.anti9 ? 't̄ → W⁻ b̄' : 't → W⁺ b', AMAR);
  efecto({ k: 'luz', x: m.x, y: m.y, z: 2, dur: 0.5, col: AMAR, r: 160, fz: 3, lf: 1 }); j2Restos(m.x, m.y, 2, 30, { c0: BLANCO, c1: m.anti9 ? TP_ACERO : TP_COBRE, v0: 3, v1: 11, z0: 3, z1: 10, tam: 3, brasa: 1 });
  let a = Math.atan2(m.y - J.y, m.x - J.x) + ent(-1.2, 1.2); const L = 3.4, q = m9Lejos(m.x + Math.cos(a) * L, m.y + Math.sin(a) * L); m.bq = { x0: m.x, y0: m.y, x: q[0], y: q[1], t0: t, t1: t + 0.45 };
}
function tpConos(m, t) {
  const J = G.J;
  if (m.bq && !m.bq.hecho && t >= m.bq.t1) { const b = m.bq; b.hecho = true; j2Impacto(b.x, b.y, 0.6, 2, AMAR, true); texto(b.x, b.y + 2.4, 'displaced vertex', AMAR);
    tpCono(m, b.x, b.y, Math.atan2(J.y - b.y, J.x - b.x) + ent(-0.3, 0.3), t + 1.05, TP12.conoB); m.conos9[m.conos9.length - 1].bjet = true; }
  for (const cn of m.conos9 || []) if (!cn.hecho && t >= cn.tf) { cn.hecho = true; cn.th = t; if (cn.bjet) m.tag = { x: cn.x, y: cn.y, t0: t }; tiembla(5); G.parada = Math.max(G.parada, 0.05); const p = pies(cn.x, cn.y, 1); chispas(p[0], p[1], 70, [1, 0.95, 0.7], NARANJA, 160, 560, Math.atan2(-Math.sin(cn.ang) * M.SE, Math.cos(cn.ang)), 0.3, 60, 0.7, 2);
    j2Restos(cn.x, cn.y, 1, 16, { ang: cn.ang, abre: 0.3, c0: [1, 0.9, 0.6], c1: NARANJA, v0: 6, v1: 16, z0: 1, z1: 5, tam: 2, brasa: 1 }); SON.choque(cn.x, cn.y); if (j2EnCono(J.x, J.y, cn.x, cn.y, cn.ang, cn.ab, cn.L, 0.6)) danaJugador(cn.dano, cn.x, cn.y, NARANJA, tpF(cn.bjet ? 'conoB' : 'conoW')); }
  m.conos9 = (m.conos9 || []).filter(cn => !cn.hecho || t - cn.th < 0.6);
}
function tpWFin(m) { m.fin9 = true; m.hp = 0; const t = G.t; for (const s of [0, Math.PI]) { const a = azar() * 6.283 + s; tpCono(m, m.x, m.y, a, t, 0); } tpConos(m, t); texto(m.x, m.y + 3, 'W → q q̄', NARANJA); SON.decae(m.x, m.y); j2Impacto(m.x, m.y, 1, 3, VIOL, true); G.destello = Math.max(G.destello, 0.4); (j2S().tpFin = j2S().tpFin || []).push({ x: m.x, y: m.y, t0: t, conos: m.conos9 }); }
function tpSeis() {      // la muerte: seis chorros a la vez desde el centro, que se paran en el calorímetro de hadrones
  const t = G.t, S9 = j2S(); G.destello = 1; tiembla(16); G.parada = 0.18; SON.choque(0, 0); SON.gamma(0, 0); SON.victoria && SON.victoria(); S9.tpSeis = { t0: t, angs: [0, 1, 2, 3, 4, 5].map(i => i * Math.PI / 3 + 0.3 + entV(-0.15, 0.15)) };
  efecto({ k: 'onda', x: 0, y: 0, z: 1, r0: 10, r1: 560, dur: 1.1, col: NARANJA, gr: 3 }); efecto({ k: 'luz', x: 0, y: 0, z: 1.5, dur: 1.0, col: [1, 0.8, 0.5], r: 360, fz: 3, lf: 1 });
  for (const a of S9.tpSeis.angs) { const p = pies(0, 0, 1); chispas(p[0], p[1], 50, [1, 0.95, 0.7], NARANJA, 200, 640, Math.atan2(-Math.sin(a) * M.SE, Math.cos(a)), 0.22, 40, 0.9, 2); j2Restos(Math.cos(a) * 2, Math.sin(a) * 2, 1, 14, { ang: a, abre: 0.22, c0: [1, 0.9, 0.6], c1: NARANJA, v0: 8, v1: 18, z0: 1, z1: 6, tam: 3, brasa: 1, vida: 2 }); }
}
function tpMundo(dt) {      // los leptones del W: balas gordas que cruzan la sala
  const S9 = j2S(), J = G.J, t = G.t;
  for (const L of S9.tpL || []) { if (L.fin) continue; const x0 = L.x, y0 = L.y; L.x += L.vx * dt; L.y += L.vy * dt; L.pts.push([L.x, L.y]); if (L.pts.length > 9) L.pts.shift();
    if (distSeg(J.x, J.y, x0, y0, L.x, L.y) < 0.85 && danaJugador(L.dano, x0, y0, L.col, tpF('lep'))) L.fin = t;
    if (Math.abs(L.x) > LIM.x + 0.5 || L.y < LIM.y0 - 0.5 || L.y > LIM.y1 + 0.5) { L.fin = t; j2Impacto(clamp(L.x, -LIM.x, LIM.x), clamp(L.y, LIM.y0, LIM.y1), 1, 1.5, L.col, false); } }
  S9.tpL = (S9.tpL || []).filter(L => !L.fin || t - L.fin < 0.3);
}
function tpChorroD(S, cn, t) { j2Chorro(S, cn.x, cn.y, cn.ang, cn.ab, cn.L, t - cn.th, cn.x * 7 + cn.y); }
function tpMundoD(m, S, pon, dtR) {
  const t = G.t, S9 = m9S(), e = m.e9, B = G.jefe, f = B ? B.fase : 1, J = G.J, c = S(pies(0, 0));
  // la sala se oscurece: es el detector visto de frente, capa a capa
  const ej = e === 'entra' ? m.jt : 99, osc = e === 'muere' ? 0.38 * (1 - m9Suave((m.jt - 2.4) / 1.2)) : 0.38 * m9Suave(ej / 0.8); if (osc > 0.01) PIN.efecto(true, c[0], c[1], 900, 600, [0, 0, 0], osc, 0, 0.05);
  TP_CAPAS.forEach(([r, col, nom], i) => { const u = m9Suave((ej - 1.6 - i * 0.25) / 0.6); if (u <= 0) return; const R = r * M.PXM * u, viva = (f === 2 && i === 0) || (f === 3 && i === 3) ? 1.6 : 1, al = (e === 'muere' ? 1 - m9Suave((m.jt - 2.6) / 1) : 1);
    PIN.anillo(c[0], c[1], R, 7, col, 0.1 * viva * al); PIN.anillo(c[0], c[1], R, 2, col, 0.35 * viva * al, true); PIN.anillo(c[0], c[1], R + 9, 1, col, 0.18 * al);
    if (ej < TP_ENT) { const q = S(pies(0, -r * 0.98)); ktxMundo(nom, q[0], q[1] + 8, Math.min(1, u) * 0.8); } });
  // la entrada: dos haces de protones cruzan la sala y chocan en el centro
  if (e === 'entra' && m.jt < 1.55 && !m.anti9) { const k = m9Suave(m.jt / 1.4); for (const s of [-1, 1]) { const x0 = s * (LIM.x + 2), x1 = s * (LIM.x + 2) * (1 - k); j2Rayo(S, x0, 0, x1, 0, 1, s < 0 ? [1, 0.55, 0.4] : [0.45, 0.65, 1], 7, m.jt < 1.4 ? 1 : 1 - (m.jt - 1.4) / 0.15, false, 0);
      for (let j = 0; j < 5; j++) { const u = ((m.jt * 2.5 + j / 5) % 1), xp = x0 + (x1 - x0) * u, p = S(pies(xp, 0, 1)); PIN.mancha(p[0], p[1], 10, 8, BLANCO, 0.9, 1.2); } }
    if (m.jt > 1.1) { const q = (m.jt - 1.1) / 0.3, p = S(pies(0, 0, 1)); PIN.lente(p[0], p[1], 40 + 120 * q, 10 * Math.min(1, q)); } }
  if (e === 'entra' && m.jt >= 1.4 && m.jt < 2.2 && !m.anti9) { const k = (m.jt - 1.4) / 0.8, p = S(pies(0, 0, 1)); PIN.mancha(p[0], p[1], 300 * (1 - k * 0.5), 240 * (1 - k * 0.5), BLANCO, 1 - k, 1.2); PIN.lente(p[0], p[1], 260 * k + 40, 12 * (1 - k)); }
  if (m.anti9) return;      // lo de la sala lo pinta el top. El antitop solo se pinta a sí mismo
  // los pasillos de embestida, rojo del top y azul del antitop
  for (const o of [m, m.par]) { if (!o || o.fin9 || o.forma !== 'top') continue; if (o.st === 'carga') { const k = clamp((t - o.sj) / 1.1, 0, 1), e2 = j2Muro(o.x, o.y, Math.atan2(o.dy, o.dx)); tpCarril(S, o.x, o.y, e2[0], e2[1], 4.8, o.anti9 ? TP_ACERO : TP_COBRE, k); const q = S(pies(e2[0], e2[1])); PIN.mancha(q[0], q[1], 3.2 * M.PXM, 3.2 * M.PXM * M.SE, o.anti9 ? TP_ACERO : TP_COBRE, 0.2 * k, 0.5); PIN.anillo(q[0], q[1], 3.2 * M.PXM, 2.5, o.anti9 ? TP_ACERO : TP_COBRE, 0.6 * k); }
    if (o.slam && t - o.slam.t0 < 0.6) { const u = (t - o.slam.t0) / 0.6, q = S(pies(o.slam.x, o.slam.y)); PIN.anilloVivo(q[0], q[1], 3.2 * M.PXM * (0.3 + 0.7 * u), 3, o.anti9 ? TP_ACERO : TP_COBRE, 1 - u); PIN.lente(q[0], q[1], 80 * u + 20, 6 * (1 - u)); }
    // el quark b que vuela con su estela
    const b = o.bq; if (b && !b.hecho) { const u = clamp((t - b.t0) / (b.t1 - b.t0), 0, 1), x = b.x0 + (b.x - b.x0) * u, y = b.y0 + (b.y - b.y0) * u, p0 = S(pies(b.x0, b.y0, 1.2)), p = S(pies(x, y, 1.2)); if (typeof fxCometa === 'function') { const dx = p[0] - p0[0], dy = p[1] - p0[1], dl = Math.hypot(dx, dy) || 1; fxCometa(p[0], p[1], dx / dl, dy / dl, Math.max(20, dl), 6, AMAR, 1, { chispas: 0.5 }); } else PIN.linea(p0[0], p0[1], p[0], p[1], 7, AMAR, 0.6, 2.5); PIN.mancha(p[0], p[1], 18, 18, [1, 0.8, 0.3], 1, 1.3); PIN.mancha(p[0], p[1], 6, 6, BLANCO, 1, 1.1); foco(p[0] + CX, p[1] + CY, 60, AMAR, 2, 0.8); const q = S(pies(x, y, 2.4)); ktxMundo('b', q[0], q[1], 1); } }
  // el detector etiqueta el b solo. Nada que pisar. Cruz gorda en el vértice desplazado, aro que se abre y la etiqueta, un momento
  for (const o of [m, m.par]) { if (!o || e === 'muere') continue; const tg = o.tag; if (!tg || t - tg.t0 > 1.6) continue; const u = (t - tg.t0) / 1.6, k = 1 - u * u, p = S(pies(tg.x, tg.y)), late = 0.75 + 0.25 * Math.sin(t * 16);
    for (const [dx, dy] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) { PIN.linea(p[0], p[1], p[0] + dx * 20, p[1] + dy * 14, 12, J2_TINTA, 0.55 * k, 1); PIN.linea(p[0], p[1], p[0] + dx * 19, p[1] + dy * 13, 7, AMAR, late * k, 3); }
    PIN.mancha(p[0], p[1], 34, 24, AMAR, 0.55 * k * late, 1.5); PIN.anillo(p[0], p[1], (1.2 + 2.2 * u) * M.PXM, 4, AMAR, 0.7 * k, true); foco(p[0] + CX, p[1] + CY, 70, AMAR, 1.6 * k, 0.5 * k); ktxMundo('b TAG', p[0], p[1] + 28, 0.9 * k); }
  // los avisos de los conos van al suelo, debajo de los chorros que ya estallan. Antes el aviso de un cono se pintaba encima del chorro del b
  for (const o of [m, m.par]) { if (!o || e === 'muere') continue; for (const cn of o.conos9 || []) if (!cn.hecho) j2Cono(S, cn.x, cn.y, cn.ang, cn.ab, cn.L, NARANJA, clamp(1 - (cn.tf - t) / 1.0, 0, 1), 0.85); }
  // los leptones del W
  for (const L of S9.tpL || []) { const p = S(pies(L.x, L.y, 1)); if (L.fin) { const k = 1 - (t - L.fin) / 0.3; PIN.mancha(p[0], p[1], 24 * k, 24 * k, L.col, k, 1.3); continue; }     j2Cometa(S, L.x, L.y, 1, L.vx, L.vy, 60, 6, L.col, 1);
    for (const [r, col] of TP_CAPAS) { if (r < 13) continue; const d = Math.hypot(L.x, L.y); if (Math.abs(d - r) < 1.2) { const q = S(pies(L.x, L.y)); PIN.mancha(q[0], q[1], 40, 24, col, 0.8, 1.2); } } }
  // los últimos chorros de cada W y la muerte con seis chorros que encienden el calorímetro
  for (const F of S9.tpFin || []) for (const cn of F.conos || []) if (cn.hecho) tpChorroD(S, cn, t);
  const X = S9.tpSeis; if (X && t - X.t0 < 3.6) { const ed = t - X.t0, a = Math.max(0, 1 - ed / 1.4), Lr = 9.6, o = S(pies(0, 0, 1));
    for (const an of X.angs) { if (ed < 1.0) j2Chorro(S, Math.cos(an) * 0.8, Math.sin(an) * 0.8, an, 0.2, Lr - 0.8, ed * 0.6, an * 13);
      const hit = S(pies(Math.cos(an) * Lr, Math.sin(an) * Lr)), hk = Math.max(0, 1 - Math.max(0, ed - 0.2) / 3); PIN.mancha(hit[0], hit[1], 60, 34, NARANJA, 0.85 * hk, 1.2); PIN.mancha(hit[0], hit[1], 18, 10, BLANCO, 0.8 * hk, 1.1); foco(hit[0] + CX, hit[1] + CY, 90, NARANJA, 2.4 * hk, 0.6);
    }
    PIN.anillo(o[0], o[1] + 18, Lr * M.PXM, 8, NARANJA, 0.5 * Math.max(0, 1 - ed / 3)); PIN.mancha(o[0], o[1], 260 * a, 200 * a, [1, 0.8, 0.5], 0.7 * a, 1.2); }
}
m9Ficha('jefeTop', { n: 'Top Quark', real: 'Top quark and antitop', fam: 'Quark, the heaviest elementary particle', carga: '+2/3', masa: 184, masaTxt: '172.5 GeV, about 184 protons', comp: 'Nothing. It is elementary', quarks: ['R', 'r'],
    vidaReal: '0.5 yoctoseconds', siente: 'All three', ataca: 'Top and antitop charge at once in opposite directions. Then each becomes a W and a b quark.', truco: 'Any weapon on the tops. On the W bosons, Photon or W. They have no colour for the Gluon.',
    datoJuega: false, dato: 'It is the only quark that decays before it can form a hadron. CDF and DØ found it at Fermilab in 1995.', fid: 'Simplificada', fidTxt: 'Its mass, the back to back pair, its W b decay, the W branching and the displaced b vertex are real. The Gluon doing less is a game reading of its short life.', cuadro: 'jefeTop0_m0', aviso: '',
    fisica: 'So heavy and short lived it decays before the strong force can grab it. Always to a W and a b.',
    practica: { que: ['The heaviest particle known, as heavy as a tungsten atom.', 'It decays before the strong force can bind it.'], ataca: ['Two wide corridors light up, copper and blue, opposite. Both charge at once.', 'Then b jets, and W corridors and cones.'], mata: ['Any weapon on the tops. The Gluon bites a bit less.', 'The W bosons have no colour. Photon or W on them.'], fuerza: 0, n: 1, jefe: true, quien: 'varela', sale: () => window.__saca('jefeTop') } },
  { sala: [['What it is here', 0, 'The boss of level 6. A copper giant and its steel blue antitop, born back to back from two colliding beams. The floor becomes the detector seen end on.'], ['Phase one, the pair', 0, 'They orbit the centre. Two corridors light up in opposite directions and both charge at once. Momentum balances. The wall slam shakes the floor and throws pions.'],
      ['Phase two, W and b', 0, 'At half life each top splits. A b quark flies off and bursts into a jet. The detector marks the displaced vertex in yellow. b TAG.'], ['Phase three, the W', 0, 'Only the W bosons remain. They have no colour, so the Gluon does nothing. A white corridor is a lepton with its neutrino, about one in three. Two orange cones are jets. At the end, six jets light the hadron calorimeter.']],
    rompe: [['What hurts it', 0, 'The top, everything. The Gluon does three quarters, it decays before the strong force can bind it.', '*The W bosons left at the end have no colour. The Gluon does nothing to them. Photon or W.']],
    real: [['What it is', 2, '172.5 GeV. Spin 1/2. Charge +2/3. Lives 5 × 10⁻²⁵ s, shorter than the time the strong force needs to make a hadron.', 'It decays to W b almost always. The W then gives a lepton and a neutrino 33 % of the time, two jets the rest.'], ['History', 3, 'Found at the Tevatron in 1995 by CDF and DØ. The LHC makes millions.'], ['The detector', 3, 'Tracks bend in the inner tracker, electrons and photons stop in the EM calorimeter, hadrons in the hadron calorimeter. Only muons reach the outer chambers.']],
    rigor: [['What is real', 0, 'The pair with opposite momenta, t → W b, the W branching, b tagging and the six jets of the all hadronic decay.'], ['What the game simplifies', 0, 'The top does not charge or wear a crown. The displaced vertex is metres here and millimetres in reality. The Gluon still hurting it a little is a game rule.']] },
  { espin: '1/2', decae: 'A W boson and a b quark', tam: 'A point', vida: '0.5 ys', observa: null });
// El pasillo de embestida, tan ancho como el cuerpo y macizo. Antes era fxCarril solo y se leía como dos rayas finas
// al lado de un top a 1,75 veces. Ahora lleva suelo oscuro, losas de color que se encienden hasta donde va la carga, bordes gordos con tinta,
// un núcleo claro que corre y la silueta del golpe en la pared.
function tpCarril(S, x0, y0, x1, y1, w, col, k) {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy, ny = ux, t = G.t, e = m9Suave(k), late = 0.88 + 0.12 * Math.sin(t * (12 + 26 * k)), fin = k > 0.82 && Math.floor(t * 20) % 2 ? 0.75 : 1;
  const a = S(pies(x0, y0)), b = S(pies(x1, y1)), an = S(pies(x0 + nx * w / 2, y0 + ny * w / 2)), hw = Math.hypot(an[0] - a[0], an[1] - a[1]), n = Math.max(4, Math.ceil(L / 0.8));
  const sx = b[0] - a[0], sy = b[1] - a[1], sl = Math.hypot(sx, sy) || 1, vx = sx / sl, vy = sy / sl, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, oscuro = mezcla(col, [0.1, 0.03, 0.02], 0.55);
  if (PIN.sombraR) PIN.sombraR(cx, cy, vx, vy, sl / 2 + hw * 0.3, hw * 1.35, 0.55, 0.25, 0.9); else for (let i = 0; i <= n; i++) { const q = S(pies(x0 + ux * L * i / n, y0 + uy * L * i / n)); PIN.sombra(q[0], q[1], hw * 1.3, hw, 0.4); }      // el suelo se oscurece y enmarca
  PIN.efectoR(cx, cy, vx, vy, sl / 2 + hw * 0.2, hw, oscuro, 0.55 * fin, 6, 0.06, 0.5, 0); PIN.efectoR(cx, cy, vx, vy, sl / 2 + hw * 0.2, hw, col, (0.16 + 0.1 * k) * fin, 6, 0.06, 0.5, sl / 6);      // la losa, maciza y de borde limpio
  const ek = Math.max(0.02, e), ex = a[0] + sx * ek / 2, ey = a[1] + sy * ek / 2; PIN.efectoR(ex, ey, vx, vy, sl * ek / 2 + hw * 0.1, hw * 0.94, col, (0.45 + 0.4 * k) * late * fin, 6, 0.08, 0.6, sl * ek / 6);      // lo cargado, que se llena hacia la pared
  for (let i = 0; i <= n; i++) { const s = i / n, q = [a[0] + sx * s, a[1] + sy * s], on = s <= e; PIN.mancha(q[0], q[1], hw * 0.7, hw * 0.55, on ? col : oscuro, (on ? 0.22 + 0.18 * k : 0.1) * late, 1.2); }      // volumen
  const paso = Math.max(34, hw * 1.7); for (let q = (t * (90 + 300 * k)) % paso; q < sl * e; q += paso) { const c = [a[0] + vx * q, a[1] + vy * q]; for (const sg of [-1, 1]) { const p0 = [c[0] + (-vy) * hw * 0.62 * sg - vx * hw * 0.45, c[1] + vx * hw * 0.62 * sg - vy * hw * 0.45]; PIN.linea(p0[0], p0[1], c[0], c[1], 7, mezcla(col, BLANCO, 0.35), (0.35 + 0.45 * k) * fin, 0.9); } }      // galones gordos que corren hacia la pared
  const q = S(pies(x1, y1, 0.9)); PIN.mancha(q[0], q[1], hw * 1.6, hw * 1.6, col, (0.25 + 0.45 * k) * late, 1.4); PIN.anillo(q[0], q[1], hw * (0.9 + 0.8 * (1 - k)), 5, mezcla(col, BLANCO, 0.4), 0.4 + 0.6 * k, true); foco(q[0] + CX, q[1] + CY, hw * 2, col, 1.2 * k, 0.5);
}
