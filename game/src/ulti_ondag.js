'use strict';
// Gravitational Wave.
// Dos agujeros negros de 36 y 29 soles caen donde apuntas y giran uno alrededor del otro. Al radiar ondas se acercan y giran más deprisa.
// La separación sigue la ley de la espiral de verdad, a ∝ (tc − t)^¼, y la frecuencia de la onda es el doble de la del giro.
// La rejilla del espacio se riza en dos brazos, la pantalla entera se estira en un eje y se encoge en el otro y suena el chirrido de LIGO, de 35 a 250 Hz.
// Al fundirse sale el frente más fuerte. La gravedad toca todo lo que tiene energía, también al neutrino.
const OG = { rojo: [1, 0.26, 0.36], plata: [0.78, 0.84, 0.95], rosa: [1, 0.62, 0.68], m1: 36, m2: 29, a0: 4.6, c: 13, T: { nace: 0.4, funde: 2.85, fin: 4.4 }, R: 13 };
// Separación y fase del giro en el instante s desde que empieza la espiral. La fase es la integral de ω = ω0 (a0/a)^1.5
function ogA(s) { const tc = OG.T.funde - OG.T.nace, u = clamp(s / tc, 0, 0.9995); return OG.a0 * Math.pow(1 - u, 0.25); }
function ogFase(s) { const tc = OG.T.funde - OG.T.nace, w0 = 2.4; if (s <= 0) return w0 * s; const u = Math.min(s / tc, 0.9995); return w0 * tc * (1 - Math.pow(1 - u, 0.625)) / 0.625; }      // ∫ (1 − u)^(−3/8) du
const ogFgw = (s) => { const tc = OG.T.funde - OG.T.nace, u = clamp(s / tc, 0, 0.995); return Math.min(250, 35 * Math.pow(1 - u, -0.375) * Math.pow(0.005, 0) ); };      // 35 Hz al empezar y 250 al fundirse, como GW150914
const ogAmp = (s) => { const tc = OG.T.funde - OG.T.nace; if (s < 0) return 0; if (s < tc) return Math.pow(OG.a0 / ogA(s), 1); return Math.max(0, 7.5 * Math.exp(-(s - tc) / 0.25)); };      // h crece como ω^⅔, que es 1/a
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'ondag', rango: 8, n: 'Gravitational Wave', nc: 'GW150914', col: OG.rojo, carga: 1.2, lema: '36 + 29 suns. Space itself rings',
  ficha: ['In 2015 LIGO caught two black holes of 36 and 29 suns merging 1.3 billion light years away.', 'Three suns of mass left as a ripple that stretched space by a thousandth of a proton.'],
  lic: 'The waves crawl across the room here. Real ones travel at the speed of light.',
  radio: { quien: 'Varela', l: ['Two black holes. The closer they get, the faster they spin and the higher they sing.', 'Space stretches one way and squeezes the other. Everything feels gravity, even neutrinos.'] },
  icono(ctx, x, y, s) { ctx.strokeStyle = '#ff4a5c'; ctx.lineWidth = Math.max(1, s / 16); ctx.beginPath(); for (let i = 0; i <= 40; i++) { const u = i / 40, xx = x - s * 0.45 + u * s * 0.9, f = 2 + 14 * u * u * u, amp = s * 0.32 * Math.min(1, 0.25 + u) * (u > 0.9 ? (1 - u) * 10 : 1); ctx.lineTo(xx, y + Math.sin(u * f * 3.4) * amp); } ctx.stroke(); },
  motivo(ctx, dx, cy, h, tr) { ctx.strokeStyle = 'rgba(255,74,92,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); const x0 = dx + VW - 300; for (let i = 0; i <= 160; i++) { const u = i / 160, f = 3 + 40 * u * u * u, amp = 20 * Math.min(1, 0.2 + u) * (u > 0.9 ? (1 - u) * 10 : 1); ctx.lineTo(x0 + u * 260, cy + Math.sin(u * f * 3 + tr * 8) * amp); } ctx.stroke(); },
  usa(J) { const [x, y] = ukMira(J, 7, 5); G.parada = Math.max(G.parada || 0, 0.42); ukInv(OG.T.fin + 0.6);
    ukSon(S => { S.tono({ f: [60, 40], dur: 0.8, vol: 0.3, rev: 0.4 }); S.ruido({ dur: 0.6, vol: 0.2, f: [200, 900], buf: 'rosa', at: 0.3 }); });
    return { uk: true, x, y, e: 0, anc: {}, hechos: {}, capJefe: 0.12, no: {}, sem: azar() * 6.283 }; },
  paso(U, dt) {
    U.e += dt; const e = U.e, T = OG.T, s = e - T.nace; ukInv(0.4);
    if (s >= 0 && !U.hechos.chirp) { U.hechos.chirp = true; const tc = T.funde - T.nace, fs = [], fs2 = []; for (let i = 0; i < 64; i++) { const f = ogFgw(i / 63 * tc * 0.998); fs.push(f); fs2.push(f * 3); }
      ukSon(S => { S.tono({ f: fs, dur: tc, tipo: 'sawtooth', vol: 0.09, lp: [400, 2400], at: tc * 0.7, sos: 0.95, rev: 0.3 }); S.tono({ f: fs2, dur: tc, tipo: 'triangle', vol: 0.05, at: tc * 0.8, sos: 0.95 }); S.tono({ f: [36, 50], dur: tc, vol: 0.18, at: tc * 0.5, sos: 0.9 }); }); }
    // la espiral: todo queda sujeto y cada cresta que pasa lo estira hacia fuera y lo encoge hacia dentro según su ángulo
    if (e < T.funde + 0.1) for (const m of ukVivos()) { if (!U.anc[m.id]) U.anc[m.id] = [m.x, m.y]; const A = U.anc[m.id], dx = A[0] - U.x, dy = A[1] - U.y, r = Math.hypot(dx, dy) || 0.01, sr = s - r / OG.c; if (r > 20) continue;
      const w = 0.32 * ogAmp(sr) * Math.cos(2 * ogFase(sr) - 2 * Math.atan2(dy, dx)) / Math.sqrt(1 + r / 5); if (!ukJefe(m)) { ukPon(m, A[0] + dx / r * w, A[1] + dy / r * w); ukSujeta(m, 0.25); }
      if (sr > 0) { ukDana(U, m, 9 * ogAmp(sr) * dt, OG.rosa); ukTinte(m, [1, 0.3, 0.4, 0.3 * Math.min(1, Math.abs(w) * 2)], 0.1); } }
    // la fusión: parada, fogonazo y el frente gordo que sale
    if (e >= T.funde && !U.hechos.funde) { U.hechos.funde = true; ukGolpe(0.2, 12, 1);
      ukSon(S => { S.tono({ f: [250, 600, 120], dur: 0.5, tipo: 'sawtooth', vol: 0.14, lp: [3000, 400], rev: 0.6 }); S.tono({ f: [55, 22], dur: 1.6, vol: 0.5 }); S.ruido({ dur: 1.3, vol: 0.5, f: [2500, 120], buf: 'rosa', rev: 0.7 }); if (S.choque) S.choque(U.x, U.y); }); }
    if (e >= T.funde) { const R = (e - T.funde) * 24; for (const m of ukVivos()) { if (U.no[m.id]) continue; const dx = m.x - U.x, dy = m.y - U.y, r = Math.hypot(dx, dy) || 0.01; if (r > R) continue; U.no[m.id] = 1;
      ukDana(U, m, 230 * Math.max(0.55, 1 - r / 30), BLANCO); if (!ukJefe(m)) { m.kx += dx / r * 18; m.ky += dy / r * 18; m.atur = 0; } if (m.t === 'neutrino' && !U.hechos.nu) { U.hechos.nu = true; texto(m.x, m.y + 2, 'gravity grips even the neutrino', OG.rosa); } } }
    return e < T.fin;
  },
  pinta(U, t, dtR) {
    const e = U.e, T = OG.T, s = e - T.nace, rl = ukReal(U), nace = ukSuave(clamp(Math.max(e, rl * 0.5) / T.nace, 0, 1)), fin = 1 - ukFase(e, T.fin - 0.8, T.fin), fundido = e >= T.funde, uf = e - T.funde;
    const C = ukS(U.x, U.y, 0), Ch = ukS(U.x, U.y, 1.2), amp = ogAmp(s), fase = ogFase(s), a = fundido ? 0 : ogA(s);
    PIN.oscuro(0.55, 0.5, 0.62, 0.5 * nace * fin);
    // la rejilla del espacio: hundida hacia el par y rizada por las ondas. Cada punto se mueve con la onda que le llegó con retraso
    const D = (x, y) => { const dx = x - U.x, dy = y - U.y, r = Math.hypot(dx, dy) || 0.01, sr = s - r / OG.c, hund = -1.3 * nace / (1 + r * 0.45), w = (sr > 0 ? 0.42 * ogAmp(sr) * Math.cos(2 * ogFase(sr) - 2 * Math.atan2(dy, dx)) / Math.sqrt(1 + r / 4) : 0) + hund + (fundido && Math.abs(r - uf * 24) < 2.5 ? 0.9 * Math.cos((r - uf * 24) * 1.3) * Math.exp(-uf * 0.8) : 0); return [x + dx / r * w, y + dy / r * w, Math.max(0, -hund * 0.4)]; };
    const N = 14, paso = 2.0, al = 0.6 * nace * fin;
    for (let dir = 0; dir < 2; dir++) for (let i = -N / 2; i <= N / 2; i++) { let prev = null; for (let j = -N / 2; j <= N / 2; j++) { const gx = dir ? U.x + i * paso : U.x + j * paso, gy = dir ? U.y + j * paso * 0.9 : U.y + i * paso * 0.9, r = Math.hypot(gx - U.x, gy - U.y), fade = Math.max(0, 1 - r / (N * paso * 0.55)); const P = D(gx, gy), q = ukS(P[0], P[1], 0.05); q[2] = fade;
      const sr0 = s - r / OG.c, hot = sr0 > 0 ? clamp(Math.abs(Math.cos(2 * ogFase(sr0) - 2 * Math.atan2(gy - U.y, gx - U.x))) * ogAmp(sr0) / 4, 0, 1) : 0, cc = mezcla(OG.plata, OG.rojo, hot);
      if (prev && fade > 0.02) { const dx = q[0] - prev[0], dy = q[1] - prev[1], l = Math.hypot(dx, dy) || 1, mx = (prev[0] + q[0]) / 2, my = (prev[1] + q[1]) / 2;      /* banda con cuerpo que engorda y se enciende donde pasa la onda, no un hilo */
        if (PIN.efectoR) { PIN.efectoR(mx, my, dx / l, dy / l, l / 2 + 1.5, 2.6 + 3.5 * hot, cc, al * fade * (1.1 + 0.9 * hot), 7, 0.04, 0.8, 0); PIN.efectoR(mx, my, dx / l, dy / l, l / 2 + 1, 1 + 0.7 * hot, mezcla(cc, BLANCO, 0.3), 0.9 * al * fade, 7, 0.04, 1, 0); }
        else PIN.linea(prev[0], prev[1], q[0], q[1], 1, cc, al * fade * (0.9 + 0.9 * hot), 2.5 + 3 * hot); }
      if (dir === 0 && fade > 0.05) { PIN.mancha(q[0], q[1], 6 + 6 * hot, 5 + 4.5 * hot, cc, al * fade * (1 + 0.6 * hot), 1.6); PIN.disco(q[0], q[1], 1.6 + 1.2 * hot, mezcla(cc, BLANCO, 0.4), 1.2 * al * fade); }      // los nudos de luz de la rejilla
      prev = q; } }
    // las crestas: dos brazos en espiral, rojos y gordos, que salen del par girando
    if (s > 0) for (let arm = 0; arm < 2; arm++) for (let n = 0; n < 4; n++) { const pts = []; for (let k = 0; k <= 30; k++) { const r = 0.8 + k * 0.55, sr = s - r / OG.c; if (sr < 0) break; const th = ogFase(sr) + arm * Math.PI - n * Math.PI * 0 + 0, P = D(U.x + Math.cos(th) * r, U.y + Math.sin(th) * r), q = ukS(P[0], P[1], 0.1); q[2] = Math.min(1, ogAmp(sr) / 3) * Math.max(0, 1 - r / 17); pts.push(q); } if (n === 0) ukTubo(pts, 7, OG.rojo, 0.95 * fin, OG.rosa); }
    // los dos agujeros: un pozo oscuro con su lente, su anillo de fotones y el gas que les cae, en órbita de Kepler alrededor del centro de masas
    if (!fundido) { const ph = fase, r1 = a * OG.m2 / (OG.m1 + OG.m2), r2 = a * OG.m1 / (OG.m1 + OG.m2);
      [[r1, ph, 1.15], [r2, ph + Math.PI, 1.0]].forEach(([r, p, k], i) => { const x = U.x + Math.cos(p) * r, y = U.y + Math.sin(p) * r * 0.95, q = ukS(x, y, 1.2), g = ukS(x, y, 0), R = 13 * k * nace;
        PIN.sombra(g[0], g[1], R * 1.6, R * 0.7, 0.6 * nace); PIN.sombra(q[0], q[1], R, R, 1); PIN.sombra(q[0], q[1], R * 0.8, R * 0.8, 1); PIN.lente(q[0], q[1], R * 4.2, 7 * k * nace);
        PIN.mancha(q[0], q[1], R * 3.2, R * 2.4, OG.rojo, 0.45 * nace * fin, 1.4); PIN.anilloVivo(q[0], q[1], R * 1.2, 2.6, OG.rosa, nace * fin); PIN.anilloVivo(q[0], q[1], R * 1.55, 1.4, OG.rojo, 0.7 * nace * fin); PIN.mancha(q[0] + Math.cos(t * 9 + i) * R, q[1] + Math.sin(t * 9 + i) * R * 0.5, 7, 4, BLANCO, 0.8 * nace, 1.5); foco(q[0] + CX, q[1] + CY, 40, OG.rojo, 0.9 * nace, 0.4);
        const tr = []; for (let j = 0; j <= 10; j++) { const pj = p - j * 0.18, aj = ogA(Math.max(0, s - j * 0.05)), rj = aj * (i ? OG.m1 : OG.m2) / (OG.m1 + OG.m2), Q = ukS(U.x + Math.cos(pj) * rj, U.y + Math.sin(pj) * rj * 0.95, 1.2); Q[2] = 1 - j / 10; tr.push(Q); } ukTubo(tr, 6, OG.rojo, 0.8 * nace, OG.rosa); });      // su estela en la órbita
      PIN.mancha(Ch[0], Ch[1], 50 + 40 * amp / 7, 30 + 20 * amp / 7, OG.rojo, 0.25 * nace, 1.4); }
    // la fusión: un solo agujero que vibra y se calma (ringdown), con la sombra negra de verdad y su lente
    else { const k = Math.exp(-uf / 0.18), R = 15 * (1 + 0.25 * Math.sin(uf * 40) * k) * fin, wob = 1 + 0.3 * Math.sin(uf * 55) * Math.exp(-uf / 0.3);
      PIN.hueco(Ch[0], Ch[1], R * 0.95, R * 1.8 * fin); PIN.anilloVivo(Ch[0], Ch[1], R * 1.3 * wob, 2.4, OG.rosa, fin); PIN.anilloVivo(Ch[0], Ch[1], R * 1.3 / wob, 1.4, BLANCO, 0.6 * fin);
      PIN.mancha(Ch[0], Ch[1], 300 * k + 30, 300 * k + 30, OG.rosa, 0.4 * k, 1.4); PIN.mancha(Ch[0], Ch[1], 80 * k, 80 * k, BLANCO, k, 1.6); foco(Ch[0] + CX, Ch[1] + CY, 320, OG.rosa, 2.2 * k, 0.5 * k);      /* menos luz sumada, los monstruos no se queman en blanco */
      for (const [v, w, c, al2] of [[24, 7, BLANCO, 1], [21, 5, OG.rojo, 0.9], [18, 9, OG.plata, 0.5]]) { const r = uf * v * M.PXM, kk = Math.max(0, 1 - uf / 1.4); if (kk > 0) { PIN.anilloVivo(C[0], C[1], r, w, c, al2 * kk); PIN.mancha(C[0], C[1], r, r * M.SE, c, 0.07 * kk, 4); } }
      if (!U.chis && SUENA) { U.chis = true; for (let n = 0; n < 80; n++) { const a2 = azarV() * 6.283, v = entV(8, 24); ukChispa(U, U.x, U.y, 1.2, Math.cos(a2) * v, Math.sin(a2) * v, entV(2, 8), entV(0.6, 1.5), BLANCO, n % 2 ? OG.rojo : OG.plata, entV(1, 2.4), 16); } } }
    // la pantalla entera se estira y se encoge con la onda que pasa
    const lam = 2 * Math.PI * OG.c / Math.max(0.5, 2 * 2.4 * Math.pow(OG.a0 / Math.max(0.3, a || 0.3), 1.5)) * M.PXM, h = fundido ? 0.09 * Math.exp(-uf / 0.5) : 0.012 * amp * nace;
    PIN.ondaG(Ch[0], Ch[1], h * fin, Math.max(40, fundido ? 140 : lam), fundido ? uf * 30 : 2 * fase, fundido ? uf * 24 * M.PXM + 60 : Math.max(0, s) * OG.c * M.PXM + 40, U.sem);
    if (e < T.fin - 0.4) ukCamara(U.x, U.y, 0.5); ukPunch(e, T.funde, 0.14);
    ukPintaChispas(U, dtR);
  },
  pintaArriba(U, t) { if (ukTapado(U)) return; const e = U.e, T = OG.T, s = e - T.nace, ctx = UI_CTX, fin = 1 - ukFase(e, T.fin - 0.8, T.fin); if (fin <= 0) return; ctx.globalAlpha = fin; const C0 = ukS(U.x, U.y, 2.6), C = ukSeguro(C0[0], C0[1]);
    if (e < T.funde) { const y = ukPanel([['f = ' + Math.round(ogFgw(Math.max(0, s))) + ' Hz', 30, '#ffffff'], ['36 + 29 suns spiralling in', 15, '#ffc2c8'], ['the wave sings at twice the orbit', 13, '#c9b3b8']]);
      // la traza del detector: lo que vería LIGO en el último segundo y medio, con su chirrido que sube
      const w = 190, h = 34, x0 = 22, y0 = y + 22; ctx.fillStyle = 'rgba(10,6,14,0.7)'; ctx.fillRect(x0 - 4, y0 - h / 2 - 4, w + 8, h + 8); ctx.strokeStyle = 'rgba(255,74,92,0.95)'; ctx.lineWidth = 2; ctx.beginPath();
      for (let i = 0; i <= 120; i++) { const ss = s - 1.5 + i / 120 * 1.5, v = ss < 0 ? 0 : 0.38 * ogAmp(ss) * Math.cos(2 * ogFase(ss)); ctx.lineTo(x0 + i / 120 * w, y0 - clamp(v, -1, 1) * h / 2); } ctx.stroke(); ktxF('strain', x0, y0 + h / 2 + 6, KE.cuerpo, '#c9b3b8', 'left'); }
    else if (e < T.funde + 1.6) ukPanel([['MERGER', 30, '#ffffff'], ['62 suns left', 15, '#ffc2c8'], ['3 suns became ripples', 15, '#ffc2c8'], ['gravity touches all energy', 13, '#c9b3b8']]); },
  pintaUI(U, ctx, tr) { ukUI(U, this, ctx, tr); },
});
