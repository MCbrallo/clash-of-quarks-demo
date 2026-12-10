'use strict';
// Lead Collision.
// Pasa al rango 4, el que da ganar el nivel 3. Su gota de plasma es la de la élite del nivel 3 y el exceso de extrañeza su señal.
// Dos núcleos de plomo entran por los lados de la sala a casi la velocidad de la luz. La contracción de Lorentz los aplasta en dos tortas finas.
// Chocan donde apuntas. Los protones y neutrones se funden en una gota de plasma de quarks y gluones, a unos cinco billones de grados.
// La gota nace con forma de almendra y fluye como un líquido casi perfecto. La presión empuja más por el lado corto y la almendra se vuelve elipse.
// Lo que tiene quarks se deshace dentro. Los leptones no sienten la fuerza fuerte y la cruzan como si nada.
// Luego se enfría y se congela de golpe en una lluvia de hadrones. Salen dos chorros opuestos, y el que cruza más plasma sale apagado.
// Física: plasma de quarks y gluones en el SPS (2000), RHIC y el LHC. Flujo elíptico, y el apagado de chorros que ATLAS vio en 2010.
// Licencia de juego: el choque de verdad se ve de frente, en el plano que cruza el haz. Aquí se ve desde arriba.
const PB = { RX: 8.2, RY: 6.4, T: { llega: 0.78, plasma: 1.25, chorro: 0.55, fin: 3.4 }, fuego: [1, 0.5, 0.16], amar: [1, 0.86, 0.42], rojo: [1, 0.25, 0.1], haz: [0.55, 0.9, 1], p: [1, 0.42, 0.32], n: [0.6, 0.75, 1],
  esp: [[[1, 0.5, 0.8], 0.6], [[0.5, 1, 0.55], 0.15], [[1, 0.85, 0.3], 0.1], [[0.6, 0.8, 1], 0.15]] };
// los dos radios de la gota en cada momento. Empieza alargada en vertical y crece más deprisa en horizontal
function pbGota(U, e) { const k = clamp((e - PB.T.llega) / PB.T.plasma, 0, 1), s = u11Sale(k); return [0.8 + (PB.RX - 0.8) * s, 1.8 + (PB.RY - 1.8) * s, k]; }
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'plomo', rango: 4, n: 'Lead Collision', nc: 'Lead', col: PB.fuego, lema: 'Two lead nuclei collide and melt',
  ficha: ['Two lead nuclei, squashed flat by their speed, melt into quark soup at about five trillion degrees. Electrons and muons cross it untouched.', 'When it freezes, extra strange particles come out. CERN counted about 20 times more Omegas than in plain proton crashes.'],      
  lic: 'Real collisions make thousands of particles. Here there are 64, seen from above.',
  radio: { quien: 'Souto', l: ['Lead on lead. For a moment the protons melt into quark soup.', 'Electrons and muons walk through it. Anything made of quarks gets cooked.'] },
  icono(ctx, x, y, s) { if (typeof ob15Icono === 'function' && ob15Icono(ctx, 'plomo', x, y, s)) return;      
    const k = s / 32; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#2a0c04'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.2832); ctx.fill();
    const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 10); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#ffd26a'); g.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, 6.2832); ctx.fill();
    for (const sg of [-1, 1]) { ctx.fillStyle = '#9cc4ff'; ctx.fillRect(sg * 12 - 1.5, -9, 3, 18); ctx.fillStyle = '#ff7a5a'; for (let i = 0; i < 4; i++) ctx.fillRect(sg * 12 - 1, -7 + i * 4, 2, 2); }
    ctx.restore(); },
  motivo(ctx, dx, cy, h, tr) { const x0 = dx + VW - 170, d = Math.max(0, 70 - tr * 160); ctx.save(); for (const sg of [-1, 1]) { ctx.fillStyle = 'rgba(160,200,255,0.9)'; ctx.fillRect(Math.round(x0 + sg * d) - 2, cy - 26, 4, 52); }
    if (d <= 0) { const r = (tr - 0.44) * 120; const g = ctx.createRadialGradient(x0, cy, 1, x0, cy, Math.max(2, r)); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.4, 'rgba(255,190,80,0.8)'); g.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x0, cy, Math.max(2, r * 1.3), Math.max(2, r * 0.5), 0, 0, 6.2832); ctx.fill(); } ctx.restore(); },
  pintaUI(U, ctx, tr) { if (typeof ukUI === 'function') ukUI(U, this, ctx, tr); },
  usa(J) { const E = G.ultiE || {}, ax = E.apx !== undefined ? E.apx : J.x + J.fx * 7, ay = E.apy !== undefined ? E.apy : J.y + J.fy * 7, dx = ax - J.x, dy = ay - J.y, l = Math.hypot(dx, dy) || 1, d = clamp(l, 5.5, 9);
    const x = clamp(J.x + dx / l * d, -LIM.x + 4, LIM.x - 4), y = clamp(J.y + dy / l * d, LIM.y0 + 3, LIM.y1 - 3); G.parada = Math.max(G.parada || 0, 0.55); J.inv = Math.max(J.inv, 0.6);
    u11Son(S => { for (const sg of [-1, 1]) S.tono({ f: [200, 1400], dur: 0.8, tipo: 'sawtooth', vol: 0.07, lp: [800, 6000], at: 0.6, pan: sg * 0.8, rev: 0.3 }); S.ruido({ dur: 0.8, vol: 0.12, f: [600, 5000], buf: 'crepita', at: 0.7 }); });      // los dos haces que llegan, uno por cada oído
    return { uk: true, x, y, e: 0, hechos: {}, gol: {}, lep: 0, bal: [], aNeutrino: false, capJefe: 0.14, ja: azar() * 6.283 }; },
  paso(U, dt) { U.e += dt; const e = U.e, T = PB.T;
    // los núcleos entran por el haz. Lo que esté en la línea se lleva un golpe de lado
    if (e < T.llega) { const D = 26 * Math.pow(1 - e / T.llega, 1.6);
      for (const m of G.mon) { if (!u11Vivo(m) || U.gol['h' + m.id]) continue; if (Math.abs(m.y - U.y) > 2.2 + u11R(m)) continue; const sx = m.x - U.x; if (Math.abs(sx) < D - 1 || Math.abs(sx) > D + 1.5) continue;
        U.gol['h' + m.id] = 1; if (u11Pasa(U, m)) continue; u11Dana(U, m, 35, PB.haz); if (!m.muerto) u11Empuja(m, 0, Math.sign(m.y - U.y) || 1, 18); } }      /* Los núcleos de plomo tocan lo cargado y lo de quarks */
    if (e >= T.llega && !U.hechos.choque) { U.hechos.choque = true; G.parada = Math.max(G.parada || 0, 0.15); tiembla(14); G.destello = Math.max(G.destello, 0.55); texto(U.x, U.y + 3, 'quark soup, quarks set free', PB.amar);
      u11Son(S => { if (S.choque) S.choque(U.x, U.y); S.tono({ f: [70, 16], dur: 2.4, vol: 1 }); S.ruido({ dur: 2.2, vol: 0.5, f: [3000, 600, 90], tipo: 'lowpass', sos: 0.5, rev: 0.6 }); S.tono({ f: [55, 58], dur: 1.3, tipo: 'sawtooth', vol: 0.12, lp: [400, 150], trem: 7, sos: 0.9, ret: 0.1 }); }); }
    // la gota. Dentro se deshace lo que tiene quarks. Los leptones pasan
    if (e >= T.llega && e < T.llega + T.plasma) { const [rx, ry] = pbGota(U, e);
      for (const m of G.mon) { if (!u11Vivo(m)) continue; const dx = m.x - U.x, dy = m.y - U.y, q = (dx / rx) ** 2 + (dy / ry) ** 2; if (q > 1) continue;
        if ((!u11Hadron(m) && !u11Jefe(m)) || u11Pasa(U, m)) { if (!U.gol['l' + m.id]) { U.gol['l' + m.id] = 1; if (U.lep++ < 1) texto(m.x, m.y + 2, 'no quarks, it passes', [0.7, 0.85, 1]); } continue; }
        U.tic = U.tic || {}; if ((U.tic[m.id] || 0) <= G.t) { U.tic[m.id] = G.t + 0.2; u11Dana(U, m, 17, PB.fuego); } if (!m.muerto) { const d = Math.hypot(dx, dy) || 1; u11Empuja(m, dx / d, dy / d, 9 * dt * 6); u11Tinte(m, [1, 0.6, 0.25, 0.5], G.t + 0.2); } } }
    // se congela en hadrones. Una lluvia que sale con el flujo y dos chorros opuestos
    const tc = T.llega + T.plasma; if (e >= tc && !U.hechos.congela) { U.hechos.congela = true; tiembla(9); G.parada = Math.max(G.parada || 0, 0.08); G.destello = Math.max(G.destello, 0.45); texto(U.x, U.y + 3.4, 'quarks lock up again', PB.amar);
      u11Son(S => { S.granos && S.granos(40, 0.6, 0.35, 900, 7000); S.ruido({ dur: 0.9, vol: 0.5, f: [7000, 800], buf: 'crepita', rev: 0.5 }); S.tono({ f: [300, 60], dur: 0.5, vol: 0.4 }); });
      const [rx, ry] = pbGota(U, tc); for (let k = 0; k < 64; k++) { const a = k / 64 * 6.283 + azar() * 0.08, fl = 1 + 0.45 * Math.cos(2 * a), v = 20 + 12 * fl * azar(); U.bal.push({ x: U.x + Math.cos(a) * rx * 0.4, y: U.y + Math.sin(a) * ry * 0.4, vx: Math.cos(a) * v * fl, vy: Math.sin(a) * v, t: 0, hecho: false, esp: azar() }); }      // más hacia los lados del haz: el flujo elíptico
      let ob = null, bd = 1e9; for (const m of G.mon) { if (!u11Vivo(m) || (!u11Hadron(m) && !u11Jefe(m)) || u11Pasa(U, m)) continue; const d = Math.hypot(m.x - U.x, m.y - U.y); if (d > 2 && d < bd) { bd = d; ob = m; } } if (ob) U.ja = Math.atan2(ob.y - U.y, ob.x - U.x);      // el chorro fuerte va hacia lo más cercano
      texto(U.x + Math.cos(U.ja) * 9, U.y + Math.sin(U.ja) * 9 + 1.5, 'jet', PB.amar); texto(U.x - Math.cos(U.ja) * 5, U.y - Math.sin(U.ja) * 5 + 1.5, 'quenched jet', PB.rojo);
      for (const m of G.mon) { if (!u11Vivo(m)) continue; const dx = m.x - U.x, dy = m.y - U.y, d = Math.hypot(dx, dy) || 0.01; if (!u11Hadron(m) && !u11Jefe(m)) continue;      /* Flujo y chorros son hadrones. Los leptones los cruzan, como cruzan la gota */
        if ((dx / (rx * 1.15)) ** 2 + (dy / (ry * 1.15)) ** 2 <= 1) { u11Empuja(m, dx / d, dy / d, 16); }
        for (const [j, L, dmg] of [[0, 15, 95], [1, 7, 40]]) { const a = U.ja + j * Math.PI, ux = Math.cos(a), uy = Math.sin(a), s = dx * ux + dy * uy, la = Math.abs(dx * uy - dy * ux); if (s > 0 && s < L && la < 0.6 + s * 0.16 + u11R(m)) { u11Dana(U, m, dmg, j ? PB.rojo : BLANCO); if (!m.muerto) u11Empuja(m, ux, uy, 18); } } } }      // el segundo chorro cruzó más plasma y sale apagado
    for (const b of U.bal) { if (b.hecho) continue; b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.t > 0.55 || Math.abs(b.x) > LIM.x || b.y < LIM.y0 || b.y > LIM.y1) { b.hecho = true; continue; }
      for (const m of G.mon) { if (!u11Vivo(m) || (!u11Hadron(m) && !u11Jefe(m)) || u11Pasa(U, m)) continue; if (Math.hypot(m.x - b.x, m.y - b.y) < u11R(m) + 0.35) { b.hecho = true; u11Dana(U, m, 22, PB.amar); if (!m.muerto) u11Empuja(m, b.vx / 30, b.vy / 30, 8); break; } } }
    return e < T.fin; },
  pinta(U, t, dtR) { const e = U.e, T = PB.T, V = U.v || (U.v = { p: [], nuc: null, hadr: null, hecho: false }), PX = M.PXM, SE = M.SE, C = u11S(U.x, U.y), Cz = u11S(U.x, U.y, 0.9), tc = T.llega + T.plasma, fin = clamp((T.fin - e) / 0.8, 0, 1);
    // ----- el aviso: el eje del haz que cruza la sala y la almendra donde va a chocar -----
    if (e < T.llega) { const k = e / T.llega, late = 0.6 + 0.4 * Math.pow(Math.sin(k * k * 50), 2), a = u11S(-LIM.x - 4, U.y, 0.9), b = u11S(LIM.x + 4, U.y, 0.9);
      if (typeof fxCarril === 'function') { const g0 = u11S(-LIM.x, U.y), g1 = u11S(U.x - 1, U.y), g2 = u11S(LIM.x, U.y), w = 2.2 * PX * SE; fxCarril(g0[0], g0[1], g1[0], g1[1], w, k, PB.haz, 0.8); fxCarril(g2[0], g2[1], g1[0] + 2 * PX, g1[1], w, k, PB.haz, 0.8); }      // el pasillo del haz, por los dos lados hacia el choque
      else PIN.linea(a[0], a[1], b[0], b[1], 3, PB.haz, (0.35 + 0.35 * k) * late, 6, 7, -t * 140);
      PIN.sombra(C[0], C[1], PB.RX * PX, PB.RY * PX * SE, 0.22 * k); PIN.disco(C[0], C[1], PB.RX * PX, PB.fuego, 0.04 + 0.05 * k); PIN.anillo(C[0], C[1], PB.RX * PX, 3, PB.fuego, (0.4 + 0.4 * k) * late, true);
      PIN.anilloVivo(Cz[0], Cz[1], (3 + 10 * (1 - k)) , 2, PB.amar, 0.7 * k);
      // los núcleos. 208 nucleones en un disco aplastado. Cuanto más rápido, más fino
      if (!V.nuc) { V.nuc = []; for (let i = 0; i < 70; i++) { const r = Math.sqrt(azarV()), a = azarV() * 6.283; V.nuc.push([r * Math.cos(a), r * Math.sin(a), i < 30]); } }
      const D = 26 * Math.pow(1 - k, 1.6), grosor = 0.1 + 0.9 * Math.pow(1 - k, 3);
      for (const sg of [-1, 1]) { const nx = U.x + sg * D, base = u11S(nx, U.y, 0.9);
        for (let w = 1; w <= 6; w++) { const p = u11S(nx + sg * w * 1.1, U.y, 0.9); PIN.mancha(p[0], p[1], 10 + w * 3, 30, PB.haz, 0.2 * (1 - w / 7), 1.3); }      // la estela del haz detrás de cada núcleo
        PIN.mancha(base[0], base[1], 20 + 12 * grosor, 62, PB.haz, 0.6, 1.2); PIN.mancha(base[0], base[1], 6 + 14 * grosor, 46, BLANCO, 0.7, 0.8); foco(base[0] + CX, base[1] + CY, 60, PB.haz, 2, 1);
        for (const [u, v, pr] of V.nuc) { const p = u11S(nx + u * 1.6 * grosor, U.y + v * 2.6, 0.9 + v * 0.2); PIN.punto(p[0] - 1.5, p[1] - 1.5, pr ? PB.p : PB.n, 1, 3); } }
      if (k > 0.25) { const p = u11S(U.x - D - 1.5, U.y + 3.4, 1); ktxMundo('gamma 2700', p[0], p[1], 0.9 * Math.min(1, (k - 0.25) / 0.2)); } }
    // ----- la gota de plasma. Su paleta de carmesí a blanco, el contorno de píxel,
    // los quarks sueltos de color con el anillo violeta de la extrañeza, los gluones verdes que los unen un momento, el hervor y la costra al enfriarse -----
    if (e >= T.llega && e < tc + 0.35) { const [rx, ry, k] = pbGota(U, Math.min(e, tc)), sale = e >= tc ? clamp((e - tc) / 0.35, 0, 1) : 0, al = 1 - sale, X = rx * PX, Y = ry * PX * SE, Gp = ulpbPal(), cy = C[1] - 8;
      if (e - T.llega < 0.22) { const q = 1 - (e - T.llega) / 0.22; PIN.mancha(Cz[0], Cz[1], 260 * (1 - q * 0.5), 200 * (1 - q * 0.5), BLANCO, 0.9 * q, 1.1); }
      PIN.sombra(C[0], C[1], X * 1.1, Y * 1.1, 0.35 * al);
      PIN.mancha(C[0], C[1] - 6, X * 2, Y * 2, Gp[2], 0.3 * al, 1.2);      // el resplandor rojo en el suelo
      PIN.mancha(C[0], cy, X, Y, Gp[1], al, 0.2); PIN.mancha(C[0], cy, X * 0.93, Y * 0.93, Gp[3], 0.9 * al, 0.32);      // el cuerpo por bandas, del borde frío al centro caliente
      PIN.mancha(C[0] - X * 0.06, cy - 2, X * 0.7, Y * 0.7, Gp[4], 0.95 * al, 0.4); PIN.mancha(C[0] - X * 0.12, cy - 4, X * 0.44, Y * 0.44, Gp[5], 0.95 * al, 0.55);
      PIN.mancha(C[0] - X * 0.16, cy - 5, X * 0.2, Y * 0.2, Gp[6], al * (1 - 0.4 * k), 0.9);
      for (let i = 0; i < 22; i++) { const a = i * 0.2856 + 0.3 * Math.sin(t * 2 + i), w = 1 + 0.06 * Math.sin(t * 9 + i * 1.7), x = C[0] + Math.cos(a) * X * 0.9 * w, y = cy + Math.sin(a) * Y * 0.9 * w, sz = 12 + 10 * h1(i, 3);      // la superficie respira
        PIN.mancha(x, y, sz, sz * 0.8, i % 3 ? Gp[4] : Gp[3], 0.55 * al, 0.9); }
      { const n = 56; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, w = 1 + 0.035 * Math.sin(t * 7 + i * 0.9), x = C[0] + Math.cos(a) * X * w, y = cy + Math.sin(a) * Y * w; PIN.punto(x - 2, y - 2, Gp[0], 0.95 * al, 4); } }      // el contorno de píxel, como el de la Gota
      PIN.punto(C[0] - X * 0.42 - 3, cy - Y * 0.5 - 3, Gp[6], al, 6); PIN.punto(C[0] - X * 0.42 + 4, cy - Y * 0.5 + 2, Gp[6], 0.8 * al, 3);      // un solo brillo de líquido, arriba a la izquierda
      // los quarks sueltos y los gluones, la firma de la Gota
      const QS = []; for (let i = 0; i < ULPB_Q.length; i++) { const sd = i * 1.731, w = 0.9 + 0.2 * (i % 5); QS.push([C[0] + Math.sin(t * w + sd) * X * 0.62, cy + Math.sin(t * w * 1.37 + sd * 2.1) * Y * 0.55, ULPB_Q[i][0], ULPB_Q[i][1]]); }
      for (let i = 0; i < QS.length; i++) for (let j = i + 1; j < QS.length; j++) { const A = QS[i], B2 = QS[j]; if (Math.hypot(A[0] - B2[0], A[1] - B2[1]) > X * 0.42 || h1(i * 7 + j, Math.floor(t * 2.3)) > 0.4) continue; PIN.linea(A[0], A[1], B2[0], B2[1], 3, Gp[0], 0.7 * al, 0.6); PIN.linea(A[0], A[1], B2[0], B2[1], 1.5, ulpbC(ulpbB().fuerza.gluon), al, 0.8); }
      for (const [x, y, cc, st] of QS) { PIN.punto(x - 6, y - 6, Gp[0], al, 12); if (st) PIN.punto(x - 5, y - 5, ulpbC(ulpbB().sabor.s), al, 10); PIN.punto(x - 3, y - 3, mezcla(ulpbC(ulpbB().color[cc]), [0, 0, 0], 0.45), al, 6); PIN.punto(x - 3, y - 4, ulpbC(ulpbB().color[cc]), al, 5); PIN.punto(x - 3, y - 4, BLANCO, al, 1); }      // fondo oscuro para que el color del quark se lea sobre el plasma
      for (let i = 0; i < 6; i++) { const ph = (t * (0.7 + 0.15 * i) + i * 0.37) % 1, a = -1.6 + (h1(i, Math.floor(t * (0.7 + 0.15 * i) + i * 0.37)) - 0.5) * 2.4, x = C[0] + Math.cos(a) * X * (0.8 - 0.1 * ph), y = cy + Math.sin(a) * Y * (0.8 - 0.1 * ph) - ph * 10; PIN.anillo(x, y, 2 + 3 * ph, 1.5, Gp[6], 0.8 * al * (1 - ph)); }      // el hervor
      if (e > tc - 0.4) { const f = clamp((e - tc + 0.4) / 0.4, 0, 1); for (let i = 0; i < 26; i++) { if (h1(i, 5) > f) continue; const a = i / 26 * 6.2832 + h1(i, 6) * 0.2, r = 0.78 + 0.12 * h1(i, 7), x = C[0] + Math.cos(a) * X * r, y = cy + Math.sin(a) * Y * r; PIN.punto(x - 3, y - 3, ulpbCostra(0), al, 6); PIN.punto(x - 3, y - 3, ulpbCostra(1), al, 4); PIN.punto(x - 3, y - 3, ulpbCostra(2), al, 1); } }      // la costra de hadrones que se forma al enfriarse
      foco(C[0] + CX, C[1] + CY, X + 90, Gp[4], 3.2 * al, 1.4 * al); PIN.lente(C[0], cy, X * 1.2, 4 * al);
      if (dtR > 0) for (let q = 0; q < 3; q++) if (azarV() < dtR * 60 * al) { const a = azarV() * 6.283, fl = 1 + 0.5 * Math.cos(2 * a); u11Chispa(V.p, { x: U.x + Math.cos(a) * rx * 0.9, y: U.y + Math.sin(a) * ry * 0.9, z: 1, vx: Math.cos(a) * 7 * fl, vy: Math.sin(a) * 7, vz: entV(3, 8), g: 12, v: entV(0.4, 0.9), c0: Gp[5], c1: Gp[2], tam: 2, glow: 4 }); } }
    // ----- la lluvia de hadrones y los dos chorros -----
    if (e >= tc) { const ec = e - tc;
      if (!V.hecho) { V.hecho = true; for (let k = 0; k < 130; k++) { const a = azarV() * 6.283, fl = 1 + 0.45 * Math.cos(2 * a), v = entV(10, 30) * fl; const c = ulpbEspecie(Math.floor(azarV() * 64)).c;
          u11Chispa(V.p, { x: U.x, y: U.y, z: 0.9, vx: Math.cos(a) * v, vy: Math.sin(a) * v / fl, vz: entV(1, 7), g: 16, aire: 0.9, v: entV(0.6, 1.4), c0: BLANCO, c1: c, tam: azarV() < 0.4 ? 3 : 2, glow: azarV() < 0.35 ? 5 : 0 }); } }
      for (let ib = 0; ib < U.bal.length; ib++) { const b = U.bal[ib], E = ulpbEspecie(ib); if (E.n && b.t < 1.6) { const sl = u11S(b.x, b.y, 1.6); ktxMundo(E.n, sl[0], sl[1] - 6, clamp((1.6 - b.t) / 0.5, 0, 1) * fin); } if (b.hecho && b.t > 0.6) { if (b.t < 1.6) b.t += dtR; continue; } const s = u11S(b.x, b.y, 0.9), k = clamp(1 - b.t / 0.55, 0, 1), c = E.c;      /* Cada hadrón con su especie y los extraños con su nombre */
        if (E.big) { PIN.punto(s[0] - 5, s[1] - 5, ulpbC(ulpbB().sabor.s), k, 10); PIN.punto(s[0] - 3, s[1] - 3, BLANCO, k, 6); }      // cada hadrón con su cola corta, gorda y de su color
        for (let q = 0; q < 4; q++) { const p = u11S(b.x - b.vx * 0.012 * q, b.y - b.vy * 0.012 * q, 0.9); PIN.mancha(p[0], p[1], 6 - q, 6 - q, c, (0.8 - q * 0.18) * k, 1.4); } PIN.punto(s[0] - 1, s[1] - 1, BLANCO, k, 3); }
      for (const [j, L, w, br] of [[0, 15, 1, 1], [1, 7, 0.6, 0.45]]) { const a = U.ja + j * Math.PI, u = clamp(ec / 0.18, 0, 1), k = clamp(1 - (ec - 0.1) / 0.45, 0, 1) * br; if (k <= 0) continue;      // los chorros: conos de luz macizos
        for (let s = 1; s <= 14; s++) { const d = L * u * s / 14, p = u11S(U.x + Math.cos(a) * d, U.y + Math.sin(a) * d, 0.9), r = (5 + d * 2) * w; PIN.mancha(p[0], p[1], r, r * 0.8, s < 4 ? BLANCO : j ? PB.rojo : PB.amar, 0.75 * k, 1.1); }
        if (typeof fxTubo === 'function') { const e1 = u11S(U.x + Math.cos(a) * L * u, U.y + Math.sin(a) * L * u, 0.9); fxTubo(Cz[0], Cz[1], e1[0], e1[1], 7 * w, j ? PB.rojo : PB.amar, k, { t, sem: j * 7, luz: 1.2 }); }
        const e2 = u11S(U.x + Math.cos(a) * L * u, U.y + Math.sin(a) * L * u, 0.9); foco(e2[0] + CX, e2[1] + CY, 40 * w, j ? PB.rojo : PB.amar, 1.6 * k, 0.8 * k);
 }
      const k2 = clamp(1 - ec / 1.6, 0, 1) * fin; PIN.mancha(C[0], C[1], PB.RX * PX * 0.9, PB.RY * PX * SE * 0.9, PB.rojo, 0.18 * k2, 0.9); foco(C[0] + CX, C[1] + CY, PB.RX * PX, PB.rojo, 0.8 * k2, 0.4 * k2);      // el suelo queda al rojo un rato
      if (ec < 0.3) { const q = 1 - ec / 0.3; PIN.anillo(C[0], C[1], (PB.RX * 1.2 * PX) * (1 - q * 0.6), 5, PB.amar, q); PIN.anillo(C[0], C[1], (PB.RX * 1.2 * PX) * (1 - q * 0.6) - 8, 10, PB.fuego, 0.5 * q); } }
    if (dtR > 0) u11Chispas(V.p, dtR); u11PintaChispas(V.p); },
  pintaArriba(U, t) { const e = U.e - PB.T.llega; if (e > PB.T.plasma + 0.2) { ulpbPanelExtrano(U, e - PB.T.plasma); return; } if (e < 0) return; const ctx = UI_CTX, al = clamp(e / 0.2, 0, 1) * clamp((PB.T.plasma + 0.3 - e) / 0.3, 0, 1), x = 10, y = 96;      // el termómetro del plasma
    ctx.globalAlpha = al; ctx.fillStyle = 'rgba(40,10,4,0.82)'; ctx.fillRect(x, y, 150, 40);      
    const k = clamp(e / PB.T.plasma, 0, 1), temp = (5.5 - 3.5 * k).toFixed(1); ktx('PLASMA', x + 8, y + 4, 11, '#ffc08a', 'left', 'Goldman'); ktx(temp + ' trillion K', x + 8, y + 19, 14, '#ffffff', 'left', 'Goldman');
    ctx.fillStyle = '#5a1a08'; ctx.fillRect(x + 110, y + 6, 30, 6); ctx.fillStyle = '#ffd23a'; ctx.fillRect(x + 110, y + 6, Math.round(30 * (1 - k * 0.65)), 6); ctx.globalAlpha = 1; },
});


// Los colores se leen en marcha de la Gota (GT_PAL, GT_COSTRA) y de BIBLIA, que cargan después que este archivo
const ulpbB = () => typeof BIBLIA !== 'undefined' ? BIBLIA : { color: { R: '#ff4646', G: '#46e06a', B: '#4a78ff', C: '#46f0ff', M: '#ff4ae8', Y: '#ffe84a' }, sabor: { s: '#9a5cff' }, fuerza: { gluon: '#7fe39a' }, nucleon: { p: '#ff8a2a' } };
const ulpbC = (h) => { const c = typeof ob15RGB === 'function' ? ob15RGB(h) : [255, 255, 255]; return [c[0] / 255, c[1] / 255, c[2] / 255]; };
function ulpbPal() { return (typeof GT_PAL !== 'undefined' ? GT_PAL : ['#3e0818', '#7a1222', '#bf2a1e', '#ec5a1a', '#ff8e26', '#ffc84a', '#fff0c4'].map(h => ulpbC(h).map(v => v * 255))).map(c => [c[0] / 255, c[1] / 255, c[2] / 255]); }
const ulpbCostra = (i) => { const c = typeof GT_COSTRA !== 'undefined' ? GT_COSTRA[i] : [[42, 14, 12], [106, 42, 22], [176, 86, 42]][i]; return [c[0] / 255, c[1] / 255, c[2] / 255]; };
// Los quarks de la gota, como los de la Gota. El segundo valor marca el extraño
const ULPB_Q = [['R', 1], ['G', 0], ['B', 0], ['C', 0], ['M', 1], ['Y', 0], ['R', 0], ['C', 0], ['G', 1], ['B', 0], ['Y', 0], ['M', 0], ['B', 1], ['R', 0]];
// Las 64 especies del congelado. 48 piones, 8 kaones, 5 protones y 3 hiperones (Λ, Ξ, Ω). Un reparto de dibujo, no una medida.
// La extrañeza sube más cuanto más extraño es el hadrón. NA57 midió el Ω unas 20 veces por encima del choque de protón contra berilio
const ULPB_HIP = { 12: 'Λ', 38: 'Ξ⁻', 60: 'Ω⁻' }, ULPB_PRO = [5, 18, 31, 44, 57];
function ulpbEspecie(i) { i = ((i % 64) + 64) % 64; const B = ulpbB(); if (ULPB_HIP[i]) return { c: ulpbC(B.sabor.s), n: ULPB_HIP[i], big: true, k: 'h' };
  if (ULPB_PRO.includes(i)) return { c: ulpbC(B.nucleon.p), k: 'p' }; if (i % 8 === 3) return { c: mezcla(ulpbC(B.sabor.s), [1, 1, 1], 0.15), k: 'K' }; return { c: [0.75, 0.42, 0.56], k: 'pi' }; }      // el pión con el rosa de los mesones de la Gota
// El panel del congelado. El reparto con sus colores y la señal de la extrañeza
function ulpbPanelExtrano(U, ec) { if (ec > 2.6) return; const ctx = UI_CTX, al = clamp(ec / 0.2, 0, 1) * clamp((2.6 - ec) / 0.4, 0, 1), x = 10, y = 96, w = 236, h = 62, B = ulpbB();
  ctx.globalAlpha = al; ctx.fillStyle = 'rgba(30,8,40,0.84)'; ctx.fillRect(x, y, w, h);
  ktx('FREEZE OUT. STRANGENESS UP', x + 10, y + 7, 11, '#d8c0ff', 'left', 'Goldman');
  let xx = x + 10; for (const [c, n] of [['#c06a8e', 'π 48'], [B.sabor.s, 'K 8'], [B.nucleon.p, 'p 5'], [B.sabor.s, 'Λ Ξ Ω 3']]) { ctx.fillStyle = '#05081c'; ctx.fillRect(xx, y + 25, 9, 9); ctx.fillStyle = c; ctx.fillRect(xx + 1, y + 26, 7, 7); ktx(n, xx + 13, y + 23, 12, '#ffffff', 'left', 'Goldman'); xx += 13 + Math.max(30, n.length * 8) + 8; }
  ktx('Ω about twenty times more', x + 10, y + 43, 11, '#c9a8ff', 'left', 'ChakraB'); ctx.globalAlpha = 1; }
