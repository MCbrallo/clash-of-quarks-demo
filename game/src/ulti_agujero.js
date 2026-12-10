'use strict';
// Black Hole.
// Lanzas una semilla y se hunde en un agujero negro diminuto. La sombra es negra de verdad y la luz de detrás se curva a su alrededor (lente de Einstein).
// Un disco de acreción gira con la ley de Kepler, más deprisa por dentro, y brilla más por el lado que viene hacia ti (efecto Doppler relativista).
// Sus chorros salen por los polos. Lo que cae se estira en espagueti por la marea y lo que cruza el horizonte ya no sale.
// Luego se evapora por la radiación de Hawking. Cuanto más pequeño, más caliente. La masa baja como (1 − t/t_ev)^⅓ y acaba en un fogonazo.
// La radiación de Hawking es una predicción de 1974 que nadie ha visto todavía. La ficha lo dice así.
const BH = { disco: [1, 0.72, 0.35], blanco: [1, 0.96, 0.88], azul: [0.55, 0.75, 1], rojo: [1, 0.32, 0.12], Rs: 1.75, z: 1.6, T: { vuela: 0.35, forma: 0.7, traga: 3.05, estalla: 3.95, fin: 4.7 } };
// El radio del horizonte en metros en cada momento. Crece al formarse y al evaporarse baja como la raíz cúbica de lo que le queda
function bhR(e) { const T = BH.T; if (e < T.vuela) return 0.25; if (e < T.forma) return BH.Rs * ukSuave(ukFase(e, T.vuela, T.forma)); if (e < T.traga) return BH.Rs; if (e < T.estalla) return BH.Rs * Math.pow(1 - ukFase(e, T.traga, T.estalla) * 0.985, 1 / 3); return 0; }
// La temperatura de Hawking va como 1/M. Aquí de 0 (frío) a 1 (al rojo blanco, luego azul)
const bhTemp = (e) => { const r = bhR(e) / BH.Rs; return e < BH.T.traga ? 0 : clamp(0.12 / Math.max(0.05, r) - 0.1, 0, 1); };
const bhCol = (k) => k < 0.4 ? mezcla(BH.rojo, BH.disco, k / 0.4) : k < 0.75 ? mezcla(BH.disco, BH.blanco, (k - 0.4) / 0.35) : mezcla(BH.blanco, BH.azul, (k - 0.75) / 0.25);
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'agujero', rango: 9, n: 'Black Hole', nc: 'Hawking', col: [1, 0.78, 0.45], carga: 1.3, lema: 'Nothing gets out. Then it glows',
  ficha: ['Past the event horizon not even light escapes. Its gravity bends the light behind it into a ring.', 'Hawking predicted in 1974 that black holes glow and evaporate, hotter the smaller they get. Nobody has seen it yet.'],
  lic: 'A black hole this size would weigh about as much as a mountain. It is drawn big so you can see it.',
  radio: { quien: 'Souto', l: ['A tiny black hole. What falls in gets stretched like spaghetti and never comes back out.', 'If Hawking was right it glows hotter as it shrinks, and ends in a flash.'] },
  icono(ctx, x, y, s) { const g = ctx.createRadialGradient(x, y, s * 0.12, x, y, s * 0.48); g.addColorStop(0, '#000'); g.addColorStop(0.45, '#000'); g.addColorStop(0.55, '#fff2c0'); g.addColorStop(0.75, 'rgba(255,150,60,0.6)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, s * 0.48, s * 0.3, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x, y, s * 0.18, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#fff2c0'; ctx.lineWidth = Math.max(1, s / 22); ctx.beginPath(); ctx.arc(x, y, s * 0.21, Math.PI, 0); ctx.stroke(); },
  motivo(ctx, dx, cy, h, tr) { const x0 = dx + VW - 150, g = ctx.createRadialGradient(x0, cy, 8, x0, cy, 70); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.28, 'rgba(0,0,0,1)'); g.addColorStop(0.34, 'rgba(255,240,200,0.95)'); g.addColorStop(0.6, 'rgba(255,140,50,0.45)'); g.addColorStop(1, 'rgba(255,120,40,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x0, cy, 110, 30, -0.08, 0, 6.283); ctx.fill(); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(x0, cy, 20, 0, 6.283); ctx.fill(); ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x0, cy, 24, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); },
  usa(J) { const [x, y] = ukMira(J, 8, 5); G.parada = Math.max(G.parada || 0, 0.42); ukInv(BH.T.fin + 0.6);
    ukSon(S => { S.ruido({ dur: 0.4, vol: 0.3, f: [600, 3000, 300], q: 2, buf: 'rosa', at: 0.05, sos: 0.5 }); S.tono({ f: [200, 60], dur: 0.4, tipo: 'triangle', vol: 0.1 }); });
    return { uk: true, x, y, x0: J.x + J.fx, y0: J.y + J.fy, e: 0, v: {}, hechos: {}, capJefe: 0.12, tragados: [], ang: Math.atan2(J.fy, J.fx) }; },
  paso(U, dt) {
    U.e += dt; const e = U.e, T = BH.T; ukInv(0.4);
    if (e >= T.vuela && !U.hechos.forma) { U.hechos.forma = true; ukGolpe(0.08, 5, 0.3); ukSon(S => { S.tono({ f: [90, 24], dur: 0.7, vol: 0.5, rev: 0.4 }); S.tono({ f: [40, 38], dur: 2.4, tipo: 'sawtooth', vol: 0.08, lp: [120, 260], trem: 3, at: 0.6, sos: 0.9, ret: 0.3 }); S.ruido({ dur: 2.4, vol: 0.2, f: [180, 90], tipo: 'lowpass', buf: 'rosa', at: 0.6, sos: 0.9, ret: 0.3 }); }); }
    // la atracción: 1/r² con un tope, y una parte de lado para que lo que cae entre en espiral. A los jefes les tira poco
    if (e >= T.vuela && e < T.estalla) { const R = bhR(e), fuerza = e < T.traga ? 1 : 1 - ukFase(e, T.traga, T.estalla);
      for (const m of ukVivos()) { const dx = U.x - m.x, dy = U.y - m.y, r = Math.hypot(dx, dy) || 0.01; if (r > 18) continue; const ux = dx / r, uy = dy / r, a = Math.min(34, 90 / (r * r + 2)) * fuerza * (ukJefe(m) ? 0.12 : 1), v = U.v[m.id] || (U.v[m.id] = [0, 0]);
        v[0] += (ux * a - uy * a * 0.55) * dt; v[1] += (uy * a + ux * a * 0.55) * dt; const k = Math.exp(-dt * 0.9); v[0] *= k; v[1] *= k;
        if (ukJefe(m)) { m.x += v[0] * dt * 0.4; m.y += v[1] * dt * 0.4; } else { ukPon(m, m.x + v[0] * dt, m.y + v[1] * dt); ukSujeta(m, 0.25); }
        if (r < 4.5) { ukDana(U, m, 55 / Math.max(0.6, r) * dt * fuerza, BH.disco); ukTinte(m, [1, 0.45, 0.2, 0.5 * (1 - r / 4.5)], 0.1); }      // la marea: tira más de la parte cercana que de la lejana
        if (r < R + ukR(m) * 0.6 && fuerza > 0.3) { U.tragados.push({ t: e, a: Math.atan2(-dy, -dx), c: m.t }); ukDana(U, m, 500, BLANCO); if (!m.muerto && !ukJefe(m)) { m.kx = -ux * 6; m.ky = -uy * 6; } tiembla(3); ukSon(S => { S.tono({ f: [700, 60], dur: 0.25, tipo: 'sawtooth', vol: 0.1, lp: [2000, 200] }); }); } } }
    if (e >= T.traga && !U.hechos.evapora) { U.hechos.evapora = true; const d = T.estalla - T.traga; ukSon(S => { S.tono({ f: [180, 5200], dur: d, tipo: 'sine', vol: 0.06, at: d * 0.9, sos: 0.95, rev: 0.4 }); S.tono({ f: [270, 7800], dur: d, tipo: 'triangle', vol: 0.025, at: d * 0.9, sos: 0.95 }); S.ruido({ dur: d, vol: 0.12, f: [400, 9000], buf: 'crepita', at: d * 0.9, sos: 0.9 }); }); }
    if (e >= T.traga && e < T.estalla) tiembla(1 + 3 * ukFase(e, T.traga, T.estalla));
    // el último instante: toda la masa que quedaba sale de golpe
    if (e >= T.estalla && !U.hechos.boom) { U.hechos.boom = true; ukGolpe(0.22, 13, 1);
      ukSon(S => { S.ruido({ dur: 0.08, vol: 0.8, f: [9000, 3000], tipo: 'highpass' }); S.ruido({ dur: 1.6, vol: 0.55, f: [5000, 120], buf: 'blanco', rev: 0.7 }); S.tono({ f: [70, 24], dur: 1.6, vol: 0.55 }); if (S.choque) S.choque(U.x, U.y); });
      for (const m of ukVivos()) { const dx = m.x - U.x, dy = m.y - U.y, r = Math.hypot(dx, dy) || 0.01; if (r > 16) continue; ukDana(U, m, 200 * Math.max(0.45, 1 - r / 16), BH.azul); if (!ukJefe(m)) { m.kx += dx / r * 20; m.ky += dy / r * 20; m.atur = 0; } } }
    return e < T.fin;
  },
  pinta(U, t, dtR) {
    const e = U.e, T = BH.T, rl = ukReal(U), R = bhR(e), temp = bhTemp(e), fin = 1 - ukFase(e, T.fin - 0.5, T.fin), on = e >= T.vuela && e < T.estalla, PX = M.PXM;
    const k0 = ukSuave(ukFase(e, T.vuela, T.forma)), ev = ukFase(e, T.traga, T.estalla), disco = e < T.vuela ? 0 : k0 * (1 - ukSuave(ev * 1.4 > 1 ? 1 : ev * 1.4));
    let x = U.x, y = U.y, z = BH.z; if (e < T.vuela) { const u = ukSuave(e / T.vuela); x = U.x0 + (U.x - U.x0) * u; y = U.y0 + (U.y - U.y0) * u; z = 0.9 + (BH.z - 0.9) * u + 1.2 * u * (1 - u); }
    const c = ukS(x, y, z), g = ukS(x, y, 0), Rp = R * PX;
    PIN.oscuro(0.5, 0.42, 0.38, (e < T.estalla ? 0.62 * Math.max(k0, clamp(rl * 2, 0, 1) * 0.6) : 0.62 * (1 - ukFase(e, T.estalla, T.estalla + 0.5))) * fin);
    // la semilla en vuelo: un punto oscuro que ya dobla la luz a su alrededor
    if (e < T.vuela) { PIN.sombra(c[0], c[1], 7, 7, 1); PIN.lente(c[0], c[1], 40, 9); PIN.anillo(c[0], c[1], 6, 1.5, BH.blanco, 0.9); if (SUENA) ukChispa(U, x, y, z, entV(-1, 1), entV(-1, 1), entV(0, 1), 0.4, BH.blanco, BH.disco, 1.5, 0); }
    // al formarse, la luz de alrededor se mete hacia dentro
    if (e >= T.vuela && e < T.forma + 0.2) { const u = ukFase(e, T.vuela, T.forma + 0.2); for (let i = 0; i < 3; i++) PIN.anilloVivo(c[0], c[1], (1 - u) * (260 - i * 70) + Rp, 3, i ? BH.disco : BLANCO, (1 - u) * 0.8); }
    if (on) {
      // la sombra negra y la lente fuerte, en la pasada final de la pantalla
      PIN.hueco(c[0], c[1], Rp, Rp * 2.3);
      // el suelo bajo el agujero se oscurece y recoge la luz del disco
      PIN.mancha(g[0], g[1], 130 * disco + 20, 50 * disco + 8, BH.disco, 0.35 * disco, 1.5); PIN.sombra(g[0], g[1], Rp * 1.8, Rp * 0.6, 0.6 * k0);
      foco(c[0] + CX, c[1] + CY, 170 * disco + 40, temp > 0 ? bhCol(temp) : BH.disco, (2.2 * disco + 3 * temp) * fin, 1.1);
      // el disco de acreción: anillos de Kepler, blanco por dentro y rojo por fuera, con el lado que se acerca mucho más brillante
      if (disco > 0.02) { const anillos = 9; for (let k = 0; k < anillos; k++) { const rr = (2.7 + k * 0.62) * BH.Rs * PX * (0.6 + 0.4 * disco), w = Math.pow(BH.Rs * 2.7 * PX / rr, 1.5) * 4.2, n = 30, col = bhCol(clamp(1 - k / anillos, 0, 1) * 0.85);
          for (let i = 0; i < n; i++) { const a = i / n * 6.283 + t * w + k * 0.7, ca = Math.cos(a), sa = Math.sin(a), dop = Math.pow(clamp(1 + 0.55 * ca, 0.2, 2), 3) / 3.4, px = c[0] + ca * rr, py = c[1] + sa * rr * 0.28, tras = sa < 0;
            const bri = disco * dop * (0.65 + 0.35 * h1(i * 3 + k, Math.floor(t * 6 + i))) * (tras ? 0.75 : 1); PIN.mancha(px, py, 9 + k * 0.8, 4.5, col, 0.55 * bri, 1.5); if (k < 4) PIN.punto(px, py, BLANCO, Math.min(1, bri), 2); } }
        // la imagen de la parte de atrás del disco, curvada por encima y por debajo del agujero, y el anillo de fotones
        const arc = (r0, a0, a1, w, col, al) => { const pts = []; for (let i = 0; i <= 18; i++) { const a = a0 + (a1 - a0) * i / 18, P = [c[0] + Math.cos(a) * r0, c[1] + Math.sin(a) * r0 * 0.92]; P[2] = Math.pow(clamp(1 + 0.55 * Math.cos(a), 0.2, 2), 2) / 3; pts.push(P); } ukTubo(pts, w, col, al, BLANCO); };
        arc(Rp * 1.55, Math.PI * 1.02, Math.PI * 1.98, 3.4, BH.disco, 0.9 * disco); arc(Rp * 1.35, Math.PI * 0.05, Math.PI * 0.95, 2.4, BH.disco, 0.6 * disco); arc(Rp * 1.12, 0, 6.283, 1.6, BH.blanco, 0.85 * disco);
        // los chorros por los polos: nudos de plasma azul que salen rápidos y se abren
        for (const sg of [-1, 1]) { const L = (sg < 0 ? 15 : 4) * disco, pts = []; for (let i = 0; i <= 10; i++) { const s = i / 10 * L, q = ukS(x, y, z - sg * s * 0.9); q[0] += Math.sin(t * 7 + i) * (1 + s * 0.3); q[2] = (1 - i / 10) * 0.9; pts.push(q); } ukTubo(pts, 3.2, BH.azul, 0.8 * disco, [0.9, 0.95, 1]);
          for (let j = 0; j < 4; j++) { const u = (t * 1.6 + j / 4) % 1, q = ukS(x, y, z - sg * u * L * 0.9); PIN.mancha(q[0], q[1], 6 + 14 * u, 6 + 14 * u, BH.azul, 0.7 * (1 - u) * disco, 1.5); } } }
      // lo que cae: una estela que se estira hacia el horizonte, más larga cuanto más cerca
      for (const id in U.v) { const m = G.mon.find(q => q.id === +id); if (!m || m.muerto) continue; const dx = U.x - m.x, dy = U.y - m.y, r = Math.hypot(dx, dy); if (r > 6) continue; const k = 1 - r / 6, pts = []; for (let i = 0; i <= 8; i++) { const s = i / 8, a = Math.atan2(dy, dx) + s * s * 1.2, rr = r * (1 - s * 0.85), q = ukS(U.x - Math.cos(a) * rr, U.y - Math.sin(a) * rr, 0.6 + (BH.z - 0.6) * s); q[2] = k * (0.4 + 0.6 * s); pts.push(q); } ukTubo(pts, 3 + 4 * k, BH.rojo, 0.9, BH.disco); }
      // lo tragado: un destello rojo en el borde que se apaga hacia dentro (el corrimiento al rojo gravitatorio)
      for (const q of U.tragados) { const u = (e - q.t) / 0.5; if (u > 1) continue; const p = [c[0] + Math.cos(q.a) * Rp * 1.2, c[1] + Math.sin(q.a) * Rp * 1.1]; PIN.mancha(p[0], p[1], 26 * (1 - u), 26 * (1 - u), mezcla(BLANCO, BH.rojo, u), 1 - u, 1.5); PIN.anillo(c[0], c[1], Rp * (1.6 - 0.5 * u), 2, BH.rojo, 1 - u); }
      // la radiación de Hawking: el horizonte brilla y escupe partículas en todas direcciones, más y más rápidas cuanto más caliente
      if (temp > 0) { const col = bhCol(temp); for (let j = 0; j < 4; j++) { const u = ((t * (1.5 + 4 * temp)) + j / 4) % 1; PIN.anilloVivo(c[0], c[1], Rp + u * (60 + 140 * temp), 2 + 3 * temp, col, (1 - u) * (0.4 + 0.6 * temp)); }      // cáscaras de radiación que salen, cada vez más seguidas PIN.mancha(c[0], c[1], Rp * 3 + 20 * temp, Rp * 3 + 20 * temp, col, 0.5 + 0.5 * temp, 1.4); PIN.anilloVivo(c[0], c[1], Rp * 1.1 + 2, 1.5 + 2 * temp, col, 0.6 + 0.4 * temp);
        if (SUENA) { const n = Math.floor(dtR * (40 + 400 * temp) + azarV()); for (let i = 0; i < n; i++) { const a = azarV() * 6.283, v = 4 + 22 * temp * entV(0.6, 1.2); ukChispa(U, x + Math.cos(a) * R, y + Math.sin(a) * R, z, Math.cos(a) * v, Math.sin(a) * v, entV(-2, 4), entV(0.3, 0.7), BLANCO, col, temp > 0.6 ? 2 : 1.5, 0); } } }
      // la infalla del resto de la sala: polvo que entra en espiral desde lejos
      if (SUENA && e < T.traga) { const n = Math.floor(dtR * 60 + azarV()); for (let i = 0; i < n; i++) { const a = azarV() * 6.283, r = entV(7, 14), v = 9; ukChispa(U, x + Math.cos(a) * r, y + Math.sin(a) * r, entV(0.1, 2), -Math.cos(a - 0.6) * v, -Math.sin(a - 0.6) * v, 0, r / v * 0.9, [0.8, 0.7, 0.6], BH.disco, 1, 0); } } }
    // el estallido final: luz azul que llena la sala, ondas y chispas que rebotan
    if (e >= T.estalla) { const u = e - T.estalla, kf = Math.exp(-u / 0.22), kk = Math.max(0, 1 - u / 1.0);
      ukBola(c[0], c[1], 120 * Math.pow(Math.min(1, u / 0.25), 0.5) * (1 - ukFase(u, 0.25, 0.7)) + 4, mezcla(BLANCO, BH.azul, Math.min(1, u * 3)), Math.max(0, 1 - u / 0.7));      // la bola de luz de los últimos instantes, que se hincha y se apaga
      PIN.mancha(c[0], c[1], 360 * kf + 40, 360 * kf + 40, BH.azul, kf, 1.4); PIN.mancha(c[0], c[1], 90 * kf + 8, 90 * kf + 8, BLANCO, kf, 1.7); foco(c[0] + CX, c[1] + CY, 360, BH.azul, 6 * kf, 1.5 * kf);
      for (const [v, w, col] of [[640, 9, BLANCO], [480, 6, BH.azul], [330, 12, BH.disco]]) { const r = 8 + v * Math.pow(u, 0.62); if (kk > 0) { PIN.anilloVivo(g[0], g[1], r, w, col, kk); PIN.mancha(g[0], g[1], r, r * M.SE, col, 0.1 * kk, 5); } }
      if (!U.chis && SUENA) { U.chis = true; for (let i = 0; i < 110; i++) { const a = azarV() * 6.283, v = entV(6, 26); ukChispa(U, x, y, z, Math.cos(a) * v, Math.sin(a) * v, entV(1, 10), entV(0.7, 1.6), BLANCO, i % 2 ? BH.azul : BH.disco, entV(1, 2.6), 20); } } }
    if (e < T.fin - 0.4) ukCamara(U.x, U.y, 0.5); ukPunch(e, T.vuela, 0.06); ukPunch(e, T.estalla, 0.16);
    ukPintaChispas(U, dtR);
  },
  pintaArriba(U, t) { if (ukTapado(U)) return; const e = U.e, T = BH.T, ctx = UI_CTX; if (e < T.forma || e > T.estalla + 1.2) return; const c0 = ukS(U.x, U.y, BH.z), R = bhR(e) * M.PXM, al = e < T.estalla ? 1 : 1 - (e - T.estalla) / 1.2; ctx.globalAlpha = al; const arr = ukSeguro(c0[0], c0[1] - R * 3 - 46), abj = ukSeguro(c0[0], c0[1] + R * 2.6 + 8);
    if (e < T.traga) { ktxF('EVENT HORIZON', abj[0], abj[1], ke('titulo', 15), '#ffe0a8', 'center'); ukPanel([['r = 2GM/c²', 26, '#ffe0a8'], ['nothing gets out, not even light', 15, '#ffffff'], ['the bright side comes toward you', 13, '#c9a878'], ['what falls in is stretched thin', 13, '#c9a878']]); }
    else if (e < T.estalla) ukPanel([['T ∝ 1/M', 30, '#ffffff'], ['Hawking radiation', 15, '#bcd2ff'], ['smaller is hotter', 13, '#bcd2ff'], ['predicted 1974, never seen', 13, '#9aa4c0']]);
    else ukPanel([['EVAPORATED', 30, '#e6eeff'], ['the last instant is a flash', 13, '#bcd2ff']]); },
  pintaUI(U, ctx, tr) { ukUI(U, this, ctx, tr); },
});
