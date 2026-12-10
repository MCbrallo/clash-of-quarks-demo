'use strict';
// Supernova 1987A.
// Pasa al rango 5 (Research Associate). El rango 4, el del nivel 3, es Lead Collision, el plasma de la Gota Primordial.
// Donde apuntas aparece una supergigante roja. Su núcleo de hierro ya no puede quemar nada y se hunde en una fracción de segundo.
// Todo lo cercano cae hacia dentro. El núcleo rebota en una estrella de neutrones y suelta una ráfaga de neutrinos que lo atraviesa todo sin tocar nada.
// El choque se queda parado y chapotea un momento. Los neutrinos que sí se quedan lo recalientan y revive. Entonces sale la luz.
// La cáscara se abre en capas de elementos, hidrógeno fuera y hierro dentro, con dedos de Rayleigh Taylor. Queda el anillo de perlas de 1987A.
// Física: SN 1987A, en la Gran Nube de Magallanes. Kamiokande II vio 11 neutrinos, IMB 8 y Baksan 5, unas tres horas antes de la luz.
// Licencia de juego: aquí la luz llega 0,6 s después de los neutrinos, no tres horas. Y la ráfaga cuenta en los detectores de la pantalla.
const SN = { R: 12.5, ANILLO: 9, T: { nace: 0.5, colapso: 0.62, rebote: 0.98, sale: 1.62, onda: 0.8, fin: 4.6 },
  roja: [1, 0.32, 0.18], naranja: [1, 0.6, 0.25], viol: [0.72, 0.45, 1], oro: [1, 0.82, 0.38], nu: [0.78, 0.7, 1],
  capas: [['H', [1, 0.38, 0.55], 1.0], ['He', [1, 0.85, 0.4], 0.86], ['O', [0.5, 1, 0.62], 0.72], ['Si', [0.45, 0.85, 1], 0.58], ['Fe', [0.78, 0.82, 1], 0.42]],
  det: [['Kamiokande II', 11], ['IMB', 8], ['Baksan', 5]] };
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'supernova', rango: 5, n: 'Supernova 1987A', nc: 'Supernova', col: SN.viol, lema: 'Neutrinos first. The light comes later',
  ficha: ['An iron core collapses in a split second and bounces. 99 percent of the energy leaves as neutrinos, which pass through everything.', 'In 1987 three detectors caught 25 of them, hours before the light.'],
  lic: 'Here the light comes 0.6 seconds after the neutrinos, not three hours.',
  radio: { quien: 'Varela', l: ['A star just collapsed. Those ghosts are neutrinos, they go through everything.', 'The shock stalls, they heat it back up, and then you see the light.'] },
  icono(ctx, x, y, s) { const k = s / 32; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#16083a'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.2832); ctx.fill();
    const cs = ['#ff6090', '#ffd866', '#80ff9e', '#7ad8ff']; cs.forEach((c, i) => { ctx.strokeStyle = c; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 13 - i * 2.6, 0, 6.2832); ctx.stroke(); });
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { ctx.save(); ctx.rotate(i * 0.785); ctx.fillRect(-1, -6, 2, 5); ctx.restore(); } ctx.beginPath(); ctx.arc(0, 0, 2.5, 0, 6.2832); ctx.fill(); ctx.restore(); },
  motivo(ctx, dx, cy, h, tr) { const x0 = dx + VW - 170; ctx.save(); SN.capas.forEach(([n, c, f], i) => { ctx.strokeStyle = 'rgba(' + c.map(v => Math.round(v * 255)).join(',') + ',0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x0, cy, (20 + 60 * f) * (0.6 + 0.4 * Math.min(1, tr * 2)), (8 + 22 * f), 0, 0, 6.2832); ctx.stroke(); }); ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 - 2, cy - 2, 4, 4); ctx.restore(); },
  pintaUI(U, ctx, tr) { if (typeof ukUI === 'function') ukUI(U, this, ctx, tr); },
  usa(J) { const E = G.ultiE || {}, ax = E.apx !== undefined ? E.apx : J.x + J.fx * 8, ay = E.apy !== undefined ? E.apy : J.y + J.fy * 8, dx = ax - J.x, dy = ay - J.y, l = Math.hypot(dx, dy) || 1, d = clamp(l, 5, 9);
    const x = clamp(J.x + dx / l * d, -LIM.x + 3, LIM.x - 3), y = clamp(J.y + dy / l * d, LIM.y0 + 3, LIM.y1 - 3); G.parada = Math.max(G.parada || 0, 0.55); J.inv = Math.max(J.inv, 0.6);
    u11Son(S => { S.tono({ f: [40, 55, 38], dur: 1.0, tipo: 'sawtooth', vol: 0.18, lp: [200, 600], trem: 6, at: 0.3, sos: 0.9, rev: 0.5 }); S.ruido({ dur: 1.0, vol: 0.2, f: [200, 900], buf: 'rosa', tipo: 'lowpass', at: 0.4 }); });      // la estrella ruge grave
    return { uk: true, x, y, e: 0, hechos: {}, gol: {}, nu: {}, front: 0, aNeutrino: false, capJefe: 0.14, sem: azar() * 9 }; },
  paso(U, dt) { U.e += dt; const e = U.e, T = SN.T;
    // el colapso: lo cercano cae hacia el núcleo, más fuerte cuanto más cerca
    if (e >= T.nace * 0.6 && e < T.rebote) { const k = clamp((e - T.nace * 0.6) / (T.rebote - T.nace * 0.6), 0, 1);
      for (const m of G.mon) { if (!u11Vivo(m) || m.t === 'neutrino') continue; const dx = U.x - m.x, dy = U.y - m.y, d = Math.hypot(dx, dy) || 0.01; if (d > 14 || d < 1.2) continue; u11Empuja(m, dx / d, dy / d, (10 + 22 * k) * dt * 6 * (1.2 - d / 14)); if (!u11Jefe(m)) { u11Corta(m); m.atur = Math.max(m.atur || 0, 0.1); } }
      if (e > T.colapso) tiembla(2 + 6 * k); }
    // el rebote y la ráfaga de neutrinos. Pasa a 40 m/s por todo. No empuja ni quema: casi nunca choca con nada
    if (e >= T.rebote && !U.hechos.reb) { U.hechos.reb = true; G.parada = Math.max(G.parada || 0, 0.07); tiembla(6); G.destello = Math.max(G.destello, 0.35); texto(U.x, U.y + 2.6, 'neutrinos first', SN.nu);
      u11Son(S => { S.tono({ f: [60, 20], dur: 0.9, vol: 0.8 }); S.tono({ f: [2400, 300], dur: 0.7, tipo: 'sine', vol: 0.05, vib: [30, 80], rev: 0.9 }); S.ruido({ dur: 0.7, vol: 0.2, f: [8000, 1500], tipo: 'highpass', rev: 0.8 }); }); }
    if (e >= T.rebote && e < T.sale) { U.nuR = (e - T.rebote) * 40; for (const m of G.mon) { if (!u11Vivo(m) || U.nu[m.id]) continue; if (Math.hypot(m.x - U.x, m.y - U.y) < U.nuR) U.nu[m.id] = G.t; } }
    // el choque chapotea y se recalienta
    if (e >= T.rebote + 0.15 && e < T.sale) tiembla(1 + 3 * (e - T.rebote) / (T.sale - T.rebote));
    // sale la luz. El frente quema y empuja todo lo que tiene materia
    if (e >= T.sale && !U.hechos.sale) { U.hechos.sale = true; G.parada = Math.max(G.parada || 0, 0.13); tiembla(13); G.destello = Math.max(G.destello, 0.7); texto(U.x, U.y + 3.4, 'and then, the light', SN.oro);
      u11Son(S => { S.tono({ f: [110, 18], dur: 2.2, vol: 1 }); S.ruido({ dur: 2.4, vol: 0.8, f: [5000, 1200, 120], tipo: 'lowpass', rev: 0.7, sos: 0.3 }); S.ruido({ dur: 0.02, vol: 1, f: [9000, 7000], tipo: 'highpass' }); if (S.choque) S.choque(U.x, U.y);
        for (let k = 0; k < 6; k++) S.tono({ f: [220 * (1 + k * 0.5), 110 * (1 + k * 0.5)], dur: 1.6, tipo: 'triangle', vol: 0.05, ret: 0.05 * k, rev: 0.9 }); }); }
    if (e >= T.sale && e < T.sale + T.onda + 0.05) { U.front = 1.2 + (SN.R - 1.2) * u11Sale((e - T.sale) / T.onda);
      for (const m of G.mon) { if (!u11Vivo(m) || U.gol[m.id]) continue; const dx = m.x - U.x, dy = m.y - U.y, d = Math.hypot(dx, dy) || 0.01; if (d > U.front + u11R(m)) continue; U.gol[m.id] = 1;
        const k = 1 - 0.5 * clamp(d / SN.R, 0, 1); u11Dana(U, m, 150 * k, SN.oro); if (m.muerto || m.t === 'neutrino') continue; u11Empuja(m, dx / d, dy / d, 26 * k); u11Tinte(m, [1, 0.7, 0.95, 0.55], G.t + 0.6); } }
    // el resto: el níquel radiactivo calienta lo que se queda dentro del anillo
    if (e >= T.sale + 0.6 && e < T.fin - 0.4) for (const m of G.mon) { if (!u11Vivo(m)) continue; if (Math.hypot(m.x - U.x, m.y - U.y) < SN.ANILLO) u11Dana(U, m, 22 * dt, SN.viol); }
    return e < T.fin; },
  pinta(U, t, dtR) { const e = U.e, T = SN.T, V = U.v || (U.v = { p: [], dedos: null, nu: null, perlas: null, ondaHecha: false }), PX = M.PXM, SE = M.SE, C = u11S(U.x, U.y), Z = 1.6, Cz = u11S(U.x, U.y, Z);
    const sale = e >= T.sale, es = e - T.sale, fin = clamp((T.fin - e) / 1.0, 0, 1);
    // ----- el aviso en el suelo: el alcance y aros que se cierran hacia el centro mientras colapsa -----
    if (!sale) { const k = clamp(e / T.sale, 0, 1); PIN.sombra(C[0], C[1], SN.R * PX, SN.R * PX * SE, 0.25 * k); PIN.disco(C[0], C[1], SN.R * PX, SN.viol, 0.05 + 0.05 * k); PIN.anillo(C[0], C[1], SN.R * PX, 3, SN.viol, 0.4 + 0.4 * k, true);
      if (e < T.rebote) for (let q = 0; q < 4; q++) { const u = (e * 1.8 + q / 4) % 1; PIN.anillo(C[0], C[1], SN.R * PX * (1 - u), 2.5, SN.naranja, 0.45 * u * k); } }
    // ----- la supergigante: crece, hierve y se hunde -----
    if (e < T.rebote) { const crece = u11Sale(e / T.nace), hunde = e > T.colapso ? Math.pow(clamp((e - T.colapso) / (T.rebote - T.colapso), 0, 1), 2.2) : 0, R = (3.1 * crece * (1 - 0.82 * hunde)) * PX, late = 1 + 0.04 * Math.sin(t * 9);
      PIN.mancha(Cz[0], Cz[1], R * 2.2, R * 2.2, SN.roja, 0.35, 1.4); PIN.mancha(Cz[0], Cz[1], R * 1.15 * late, R * 1.15 * late, SN.roja, 0.85, 0.5); PIN.mancha(Cz[0], Cz[1], R * 0.85, R * 0.85, SN.naranja, 0.8, 0.9);
      for (let k = 0; k < 14; k++) { const a = h1(k, 1) * 6.283 + t * (0.4 + h1(k, 2)) * (k % 2 ? 1 : -1), r = R * (0.2 + 0.65 * h1(k, 3)), s = R * (0.18 + 0.15 * Math.sin(t * 3 + k)); PIN.mancha(Cz[0] + Math.cos(a) * r, Cz[1] + Math.sin(a) * r, s, s, k % 3 ? [1, 0.75, 0.35] : [0.7, 0.16, 0.1], 0.5, 1.2); }      // la granulación: celdas de convección que suben y bajan
      const nuc = (0.25 + 0.75 * hunde) * Math.max(4, R * 0.18); PIN.mancha(Cz[0], Cz[1], nuc * 2.4, nuc * 2.4, [0.75, 0.8, 1], 0.6 + 0.4 * hunde, 1.6); PIN.mancha(Cz[0], Cz[1], nuc, nuc, BLANCO, 1, 1.2);      // el núcleo de hierro se hace visible
      PIN.sombra(C[0], C[1] + 4, R * 0.9, R * 0.35, 0.5 * crece); foco(Cz[0] + CX, Cz[1] + CY, R * 1.8 + 20, SN.roja, 1.6 * crece, 0.9 * crece);
      if (hunde > 0) { PIN.lente(Cz[0], Cz[1], 60 + 40 * hunde, 10 * hunde); if (dtR > 0) for (let k = 0; k < 6; k++) { const a = azarV() * 6.283, r = entV(6, 12); u11Chispa(V.p, { x: U.x + Math.cos(a) * r, y: U.y + Math.sin(a) * r, z: Z, vx: -Math.cos(a) * r * 2.2, vy: -Math.sin(a) * r * 2.2, vz: 0, g: 0, aire: 0, v: 0.4, c0: [1, 0.6, 0.3], c1: SN.roja, tam: 2, glow: 4 }); } } }      // lo de fuera cae dentro
    // ----- la estrella de neutrones, la ráfaga de neutrinos y el choque que chapotea -----
    if (e >= T.rebote) { const eb = e - T.rebote;
      if (!V.nu) { V.nu = []; for (let k = 0; k < 150; k++) V.nu.push([azarV() * 6.283, entV(0.92, 1.08), azarV()]); }
      const nr = eb * 40; if (nr < 30) { const al = Math.max(0, 1 - nr / 30); for (const [a, f, s] of V.nu) { const r = nr * f, p = u11S(U.x + Math.cos(a) * r, U.y + Math.sin(a) * r, 0.9 + 1.2 * s); PIN.punto(p[0] - 1, p[1] - 1, SN.nu, 0.75 * al, 2); if (s < 0.15) PIN.mancha(p[0], p[1], 5, 5, SN.nu, 0.35 * al, 1.6); }
        PIN.anillo(C[0], C[1], nr * PX, 1.5, SN.nu, 0.25 * al); }
      for (const id in U.nu) { const m = G.mon.find(q => q.id === +id), age = G.t - U.nu[id]; if (!m || m.muerto || age > 0.45) continue; const p = u11S(m.x, m.y, 0.9), k = 1 - age / 0.45; PIN.mancha(p[0], p[1] - 6, 18, 22, SN.nu, 0.35 * k, 1.6); for (let q = 0; q < 3; q++) PIN.punto(p[0] + entV(-8, 8), p[1] - entV(0, 26), BLANCO, k, 2); }      // los atraviesa: un brillo y nada más
      const ns = sale ? Math.max(0.3, 1 - es / 2) : 1; PIN.mancha(Cz[0], Cz[1], 26, 26, [0.7, 0.8, 1], 0.6 * ns * fin, 1.5); PIN.mancha(Cz[0], Cz[1], 6, 6, BLANCO, ns * fin, 1); PIN.anilloVivo(Cz[0], Cz[1], 8 + 3 * Math.sin(t * 40), 1.5, BLANCO, 0.6 * ns * fin);
      if (!sale) { const k = clamp(eb / (T.sale - T.rebote), 0, 1), ox = Math.sin(t * 17) * 7 * k, oy = Math.cos(t * 13) * 4 * k, rr = (1.3 + 0.3 * Math.sin(t * 23)) * PX, col = mezcla(SN.roja, BLANCO, k);      // SASI: el choque parado chapotea de lado a lado
        PIN.anilloVivo(Cz[0] + ox, Cz[1] + oy, rr, 3, col, 0.9); PIN.mancha(Cz[0] + ox * 0.5, Cz[1] + oy * 0.5, rr * 1.3, rr * 1.3, col, 0.45 + 0.35 * k, 1.4); foco(Cz[0] + CX, Cz[1] + CY, 40 + 40 * k, col, 1 + 1.5 * k, 0.6 + 0.5 * k); } }
    // ----- sale la luz: la cáscara en capas de elementos con dedos -----
    if (sale) { const eo = clamp(es / T.onda, 0, 1), F = U.front * PX;
      if (!V.dedos) { V.dedos = SN.capas.map(() => Array.from({ length: 18 }, (q, i) => [i * 0.349 + entV(-0.15, 0.15), entV(0.85, 1.18), entV(0.7, 1.3)]));
        for (let k = 0; k < 160; k++) { const a = azarV() * 6.283, v = entV(8, 26); const c = SN.capas[Math.floor(azarV() * 5)][1]; u11Chispa(V.p, { x: U.x, y: U.y, z: Z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: entV(-2, 8), g: 14, aire: 1.1, v: entV(0.9, 2.2), c0: BLANCO, c1: c, tam: azarV() < 0.35 ? 3 : 2, glow: azarV() < 0.25 ? 6 : 0 }); } }
      if (es < 0.3) { const k = 1 - es / 0.3; PIN.mancha(Cz[0], Cz[1], 200 * (0.5 + es), 140 * (0.5 + es), [1, 0.92, 0.85], 0.6 * k, 1.2); }
      if (eo < 1) { const kf = 1 - eo * 0.6; PIN.anillo(C[0], C[1], F, 5, [1, 0.9, 1], 0.8 * kf); PIN.anillo(C[0], C[1], F * 0.95, 10, SN.viol, 0.5 * (1 - eo)); for (let i = 0; i < 20; i++) { const a = i * 0.314 + 0.2 * Math.sin(i * 2.3), x = C[0] + Math.cos(a) * F, y = C[1] + Math.sin(a) * F * SE - 8; PIN.mancha(x, y, 16, 12, mezcla(SN.viol, BLANCO, 0.4), 0.45 * kf, 1.2); } foco(C[0] + CX, C[1] + CY, F + 40, SN.oro, 2.4 * (1 - eo), 1.2 * (1 - eo)); }
      const crece = u11Sale(es / 1.6), Rmax = Math.min(U.front, SN.R) * (1 + 0.12 * clamp(es - T.onda, 0, 2));
      PIN.sombra(C[0], C[1], Rmax * PX * 1.05, Rmax * PX * SE * 1.05, 0.38 * fin);      // el suelo se apaga bajo la nube, así los colores de cada elemento se leen
      if (es < 2.2) { const kk = 1 - es / 2.2; PIN.mancha(Cz[0], Cz[1], Rmax * PX * 0.7, Rmax * PX * 0.55, SN.oro, 0.45 * kk, 1.2); PIN.mancha(Cz[0], Cz[1], Rmax * PX * 0.35, Rmax * PX * 0.3, [1, 0.95, 0.85], 0.55 * kk, 1.4); }
      SN.capas.forEach(([n, c, f], i) => { const D = V.dedos[i], al = (0.9 - i * 0.08) * fin;      // cada elemento en su capa, de fuera a dentro
        for (const [a, fr, s] of D) { const r = Rmax * f * fr * (0.9 + 0.1 * crece), x = U.x + Math.cos(a) * r, y = U.y + Math.sin(a) * r, p = u11S(x, y, 0.8 + 0.5 * f), w = (14 + 20 * f) * s * (0.6 + 0.4 * crece);
          PIN.mancha(p[0], p[1], w, w * 0.75, c, al, 1.1); PIN.mancha(p[0], p[1] - 2, w * 0.4, w * 0.3, mezcla(c, BLANCO, 0.6), al * 0.8, 1.4); const p2 = u11S(U.x + Math.cos(a) * r * 0.82, U.y + Math.sin(a) * r * 0.82, 0.8 + 0.5 * f); PIN.mancha((p[0] + p2[0]) / 2, (p[1] + p2[1]) / 2, w * 0.45, w * 0.45, c, al * 0.7, 1.4); }      // el dedo de Rayleigh Taylor que se adelanta
        if (es > 0.2 && es < 1.6) { const r = Rmax * f * 0.98, al2 = -0.5 - i * 0.55, p = u11S(U.x + r * Math.cos(al2), U.y + r * Math.sin(al2), 1); ktxMundo(n, p[0], p[1], 0.85 * Math.min(1, (es - 0.2) / 0.2) * Math.min(1, (1.6 - es) / 0.3)); } });      // el nombre de cada capa
      // el anillo de perlas: el gas que la estrella soltó antes. La onda lo alcanza y se enciende punto a punto
      if (!V.perlas) V.perlas = Array.from({ length: 28 }, (q, i) => [i * 0.2244 + entV(-0.05, 0.05), entV(0, 0.6)]);
      if (es > 0.5) for (const [a, d] of V.perlas) { const k = clamp((es - 0.5 - d) / 0.25, 0, 1) * fin; if (k <= 0) continue; const p = u11S(U.x + Math.cos(a) * SN.ANILLO, U.y + Math.sin(a) * SN.ANILLO * 0.62, 1.4); PIN.mancha(p[0], p[1], 12, 12, [0.95, 0.85, 1], 0.6 * k, 1.5); PIN.punto(p[0] - 1, p[1] - 1, BLANCO, k, 3); }
      if (es > 0.5) PIN.anillo(C[0], C[1] - 1.4 * M.CE * PX, SN.ANILLO * PX * 0.98, 2, [0.85, 0.75, 1], 0.25 * fin);
      foco(C[0] + CX, C[1] + CY, SN.ANILLO * PX, SN.viol, 0.9 * fin, 0.5 * fin);
      if (es < 1.4) PIN.lente(C[0], C[1], F * 1.1, -8 * (1 - es / 1.4)); }
    if (dtR > 0) u11Chispas(V.p, dtR); u11PintaChispas(V.p); },
  pintaArriba(U, t) { const ctx = UI_CTX, e = U.e, T = SN.T; if (e < T.rebote || e > T.fin) return;
    // los tres detectores de 1987 cuentan sus neutrinos cuando les llega la ráfaga
    const eb = e - T.rebote, al = clamp(eb / 0.15, 0, 1) * clamp((T.fin - 0.3 - e) / 0.5, 0, 1), w = 150, x = 10, y0 = 96; ctx.globalAlpha = al;
    ctx.fillStyle = 'rgba(14,6,40,0.82)'; ctx.fillRect(x, y0, w, 76); ctx.fillStyle = '#b68cff'; ctx.fillRect(x, y0, 2, 76); ktx('NEUTRINO DETECTORS', x + 8, y0 + 4, 11, '#c9b4ff', 'left', 'Goldman');
    SN.det.forEach(([n, tot], i) => { const llega = 0.12 + i * 0.1, nn = Math.min(tot, Math.floor(clamp((eb - llega) / 0.45, 0, 1) * tot + 0.0001)), yy = y0 + 22 + i * 17; ktx(n, x + 8, yy, 12, '#e0fbff', 'left', 'ChakraB'); ktx(String(nn), x + w - 10, yy, 13, nn ? '#ffd23a' : '#5a66a0', 'right', 'Goldman');
      for (let k = 0; k < nn; k++) { ctx.fillStyle = '#b68cff'; ctx.fillRect(x + 92 + (k % 11) * 3, yy + 5, 2, 2); } });
    ctx.globalAlpha = 1; },
});
