'use strict';
// T17. Lorentz Boost. Esquiva relativista. Quien juega sale al 94 % de la luz del juego (34 m/s), con γ cerca de 3.
// Se le mide encogido en la dirección del viaje, un tercio de su anchura. La luz de delante sube al azul y la de detrás baja al rojo (Doppler relativista).
// No daña. Aparta lo que pilla con la onda de proa. Recorre hasta 12 m y para en la pared.
const V_LZ = 0.94, GAM_LZ = 1 / Math.sqrt(1 - V_LZ * V_LZ);      // γ = 2,93
reg11('lorentz', {
  n: 'Lorentz Boost', c: 'Boost', d: 'A near light speed dash. You shrink along your path', corto: 'Near light speed dash. Shoves aside what you pass',
  ficha: 'A dash at 94% of light speed. You cross twelve metres in a blink, untouchable, and shove aside whatever you pass.',
  fis: 'At 94% of light speed you measure three times shorter along your motion. Light ahead of you turns blue and light behind turns red.',
  lic: 'A camera would see you turned, not squashed, because light from your far side arrives later. In the game light travels at 34 m/s.',
  rar: 1, cd: 6.5, acc: 1, radio: { q: 'souto', l: 'You went so fast your own length shrank. | Einstein, 1905. Do not let it go to your head.' },
  usa(J, E) {
    const sp = Math.hypot(J.vx, J.vy); let ux = J.fx, uy = J.fy; if (sp > 1.5) { ux = J.vx / sp; uy = J.vy / sp; }
    const L = Math.min(12, pared9(J.x, J.y, ux, uy) - 0.6); if (L < 1.2) { texto(J.x, J.y + 2.4, 'against the wall', GRIS); SON.nopuede(J.x, J.y); return false; }
    const v = V_LZ * C_LUZ, c = { x0: J.x, y0: J.y, ux, uy, L, v, s: 0, ida: L / v, fin: 0, ap: new Set(), gh: [] };
    J.inv = Math.max(J.inv, c.ida + 0.15); J.oculto = true; G.parada = Math.max(G.parada, 0.03);
    son9(S => { const p = S.pan(J.x, J.y); S.tono({ f: [300, 2600], dur: c.ida, tipo: 'sawtooth', vol: 0.05, lp: [900, 5000], pan: p }); S.tono({ f: [2600, 180], dur: 0.5, tipo: 'triangle', vol: 0.06, ret: c.ida, pan: p, rev: 0.5 }); S.ruido({ dur: c.ida + 0.15, vol: 0.25, f: [800, 6000, 900], q: 0.8, pan: p }); S.ruido({ dur: 0.02, vol: 0.4, f: [8000, 6000], tipo: 'highpass', pan: p }); });
    efecto({ k: 'onda', x: J.x, y: J.y, z: 0.1, r0: 6, r1: 46, dur: 0.35, col: AZUL11, gr: 3 });
    estallido11(J.x, J.y, 0.1, 14, [0.8, 0.9, 1], AZUL11, 2, 6, 3, 0.7, 1.5, 0.3);
    return c;
  },
  paso(c, dt) {
    const J = G.J, ed = G.t - c.t0;
    if (!c.fin) {
      c.s = Math.min(c.L, ed * c.v); J.x = c.x0 + c.ux * c.s; J.y = c.y0 + c.uy * c.s; J.vx = J.vy = 0; J.oculto = true;
      if (c.gh.length === 0 || G.t - c.gh[c.gh.length - 1].t > 0.03) c.gh.push({ s: c.s, t: G.t });
      // la onda de proa aparta lo que pilla hacia los lados
      for (const m of G.mon) { if (!vivo11(m) || c.ap.has(m.id) || jefe11(m)) continue; const dx = m.x - J.x, dy = m.y - J.y, la = dx * -c.uy + dy * c.ux, lo = dx * c.ux + dy * c.uy;
        if (Math.abs(lo) < 1.2 && Math.abs(la) < 1.6 + R9(m)) { c.ap.add(m.id); const sg = la >= 0 ? 1 : -1; m.kx += -c.uy * sg * 14 + c.ux * 4; m.ky += c.ux * sg * 14 + c.uy * 4; m.atur = Math.max(m.atur || 0, 0.35);
          efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 4, r1: 26, dur: 0.25, col: AZUL11, gr: 2 }); estallido11(m.x, m.y, 0.8, 8, BLANCO, AZUL11, 3, 8, 4, 0.5, 1.2, 0.35); SON9.patada(m.x, m.y); } }
      if (c.s >= c.L - 1e-3) { c.fin = G.t; J.oculto = false; J.inv = Math.max(J.inv, 0.2); tiembla(2); G.parada = Math.max(G.parada, 0.04);
        efecto({ k: 'onda', x: J.x, y: J.y, z: 0.1, r0: 4, r1: 60, dur: 0.4, col: ROJO11, gr: 3 }); efecto({ k: 'luz', x: J.x, y: J.y, z: 0.8, dur: 0.25, col: [0.8, 0.85, 1], r: 40, fz: 1.6, lf: 0.8 }); golpe11(J.x, J.y, { col: [0.7, 0.75, 1], f: 0.8, z: 0.4, para: 0, tiembla: 0 });
        estallido11(J.x, J.y, 0.2, 18, [1, 0.8, 0.7], ROJO11, 2, 7, 4, 0.8, 1.6, 0.35); }
    }
    return !c.fin || G.t - c.fin < 0.9;
  },
  corta(c) { G.J.oculto = false; },
  pinta(c, t, dtR, P3) {
    const J = G.J, ux = c.ux, uy = c.uy, sdx = ux, sdy = -uy * M.SE, sl = Math.hypot(sdx, sdy) || 1, vx = sdx / sl, vy = sdy / sl, nx = -vy, ny = vx;
    const g8 = ((Math.round(Math.atan2(ux, -uy) * 180 / Math.PI / 45) * 45) % 360 + 360) % 360, fr = conTraje(M.frames['fisico_' + g8 + '_c2'] ? 'fisico_' + g8 + '_c2' : 'fisico_' + g8 + '_q');
    // el cuerpo medido: el sprite de quien juega aplastado a 1/γ en la dirección de la marcha. Es la contracción de Lorentz, con cuerpo, no un dibujo.
    const aplasta = (k) => [1 - (1 - k) * Math.abs(vx), 1 - (1 - k) * Math.abs(vy)];
    const pon = (x, y, k, alfa, tinte) => { const p = pies(x, y, 0), e = aplasta(k); PIN.sprites.push({ f: fr, x: p[0] - CX, y: p[1] - CY, ex: e[0], ey: e[1], alfa, tinte, amb: AMB_F, luces: [[-vx, vy, 1, 0.5, 0.6, 1], [vx, -vy, 0.8, 1, 0.3, 0.2]], calor: 0.4, orden: p[1] }); };
    // la pista: el cristal oscurecido debajo y una banda al rojo que se enfría
    const qk = c.fin ? clamp(1 - (t - c.fin) / 0.8, 0, 1) : 1, sx = P3(c.x0, c.y0, 0.05), ex = P3(c.x0 + ux * c.s, c.y0 + uy * c.s, 0.05);
    const Lp = Math.hypot(ex[0] - sx[0], ex[1] - sx[1]);
    if (typeof fxCarril === 'function' && PIN.sombraR && Lp > 4) {      /* la estela tiene el ancho del cuerpo. Una cuña de luz roja que se afila hacia atrás, sobre suelo oscurecido. Se enfría apagándose, nunca adelgaza */
      const mx = (sx[0] + ex[0]) / 2, my = (sx[1] + ex[1]) / 2, hl = Lp / 2 + 10, W = 34;
      PIN.sombraR(mx, my, vx, vy, hl, W * 1.15, 0.42 * qk, 0.25, 0.8);                                                    // el cristal se oscurece debajo
      PIN.efectoR(mx, my, vx, vy, hl * 1.06, W * 1.5, [0.9, 0.12, 0.08], 0.32 * qk, 4, 0.25, 1.6, 0.2);                   // halo rojo ancho, la luz que se queda atrás
      PIN.efectoR(mx, my, vx, vy, hl, W, [1, 0.26, 0.14], 0.7 * qk, 4, 0.3, 1.1, 0.25);                                    // el cuerpo de la estela
      PIN.efectoR(mx + vx * hl * 0.2, my + vy * hl * 0.2, vx, vy, hl * 0.8, W * 0.5, [1, 0.5, 0.26], 0.8 * qk, 4, 0.22, 1.2, 0.3);      // el corazón, naranja, sin blanco
      PIN.efectoR(mx, my, vx, vy, hl * 0.98, W * 0.8, [1, 0.35, 0.2], 0.35 * qk, 6, 0.2, 1.4, Lp / 6);                    // la textura que corre hacia atrás
      // rayas de velocidad con cuerpo a los lados del camino, cada una una cápsula que se queda atrás
      for (let i = 0; i < 6; i++) { const lado = (i % 2 ? 1 : -1) * (0.45 + 0.4 * ((i * 37) % 5) / 5), q = Lp * (0.15 + 0.13 * i), l = 26 + 14 * ((i * 53) % 3), x = sx[0] + vx * q + nx * W * lado, y = sx[1] + vy * q + ny * W * lado;
        if (q + l < Lp) PIN.efectoR(x + vx * l / 2, y + vy * l / 2, vx, vy, l / 2, 4.5, [1, 0.42, 0.25], 0.55 * qk, 4, 0.1, 1, 0.4); }
      foco(mx + CX, my + CY, 30, [1, 0.25, 0.15], 1.1 * qk, 0.4 * qk, ex[0] + CX, ex[1] + CY); }
    else if (typeof fxCarril === 'function') { fxBanda(sx[0], sx[1], ex[0], ex[1], 10 + 8 * qk, [1, 0.3, 0.2], 0.5 * qk); fxRelleno(sx[0], sx[1], ex[0], ex[1], 4 + 4 * qk, [1, 0.6, 0.45], 0.75 * qk, 0); }
    else { PIN.linea(sx[0], sx[1], ex[0], ex[1], 14, [0.9, 0.25, 0.2], 0.25 * qk, 3); }
    // los frentes de onda: cada 30 ms el cuerpo suelta un anillo de luz que crece a c, la luz del juego, un poco más que tú. Delante se amontonan (azul) y detrás se separan (rojo). Es el Doppler.
    for (const g of c.gh) { const R = (t - g.t) * C_LUZ; if (R > 9) continue; const x = c.x0 + ux * g.s, y = c.y0 + uy * g.s, p = P3(x, y, 0.06), a = 1 - R / 9; PIN.anillo(p[0], p[1], R * M.PXM, 3.2, mezcla([0.5, 0.65, 1], [1, 0.3, 0.25], clamp(R / 6, 0, 1)), 0.8 * a); }
    // las copias que se quedan atrás: el mismo cuerpo aplastado, cada vez más rojo y apagado
    for (let i = 0; i < c.gh.length; i += 2) { const g = c.gh[i], u = clamp((t - g.t) / 0.45, 0, 1); if (u >= 1 || g.s > c.s - 0.5) continue; pon(c.x0 + ux * g.s, c.y0 + uy * g.s, 1 / GAM_LZ, 0.42 * (1 - u), [1, 0.25 + 0.2 * (1 - u), 0.2, 0.75]); }      /* una copia de cada dos, para que no se lea como una valla */
    if (!c.fin) {
      pon(J.x, J.y, 1 / GAM_LZ, 1, [0.75, 0.85, 1, 0.35]);
      const z0 = P3(J.x, J.y, 0.2), z1 = P3(J.x, J.y, 1.6), cx = (z0[0] + z1[0]) / 2, cy = (z0[1] + z1[1]) / 2;
      // proa azul con su frente de choque de luz y popa roja
      PIN.mancha(cx + vx * 16, cy + vy * 16, 16, 26, [0.35, 0.5, 1], 0.85, 1.5); PIN.mancha(cx + vx * 10, cy + vy * 10, 6, 20, [0.8, 0.88, 1], 0.9, 1.3);
      PIN.mancha(cx - vx * 22, cy - vy * 22, 26, 20, [1, 0.22, 0.15], 0.6, 1.5);
      for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.32, bx = cx + vx * 20 + (vx * Math.cos(a) - vy * Math.sin(a)) * 8, by = cy + vy * 20 + (vx * Math.sin(a) + vy * Math.cos(a)) * 8; PIN.linea(bx + nx * (i - 2) * 6, by + ny * (i - 2) * 6, bx + vx * 4, by + vy * 4, 4, [0.6, 0.72, 1], 0.6, 2.4); }
      foco(cx + vx * 18 + CX, cy + vy * 18 + CY, 44, [0.4, 0.55, 1], 2.4, 0.9); foco(cx - vx * 26 + CX, cy - vy * 26 + CY, 36, [1, 0.3, 0.2], 1.6, 0.6);
      if (SUENA && azarV() < dtR * 120) { const a = entV(-1, 1); G.part.push({ x: cx + nx * 20 * a + CX, y: cy + ny * 20 * a + CY, vx: -vx * entV(90, 220) + nx * entV(-40, 40), vy: -vy * entV(90, 220) + ny * entV(-40, 40), g: 0, v: 0.35, t: 0, c0: [1, 0.85, 0.8], c1: [0.9, 0.15, 0.1], tam: azarV() < 0.3 ? 2 : 1, ro: 4 }); }
      rotulo9('lz' + c.t0, J.x, J.y + 2.4, 'v = 0.94 c    length / ' + GAM_LZ.toFixed(1), [0.7, 0.8, 1]);
    } else {
      // al parar, el cuerpo recupera su anchura de golpe y suelta la luz que llevaba
      const u = clamp((t - c.fin) / 0.22, 0, 1); if (u < 1) { const k = 1 / GAM_LZ + (1 - 1 / GAM_LZ) * (1 - Math.pow(1 - u, 3)) + 0.12 * Math.sin(u * 9) * (1 - u); pon(J.x, J.y, k, 1 - u, [1, 1, 1, 0.6 * (1 - u)]); }
    }
  },
  icono(q) { base9(q); for (let i = 0; i < 4; i++) ic9(q, elip9(14 + i * 6, 30, 3, 12 - i), ['#5a1620', '#8a2a2a', '#c45040', '#ff8a6a'][i], null, null); ic9(q, elip9(38, 28, 4, 15), '#e8f0ff', '#8aa0ff', '#ffffff'); brilla9(q, 44, 28, 12, 'rgba(110,140,255,0.85)'); for (let i = 0; i < 3; i++) { q.strokeStyle = 'rgba(160,180,255,' + (0.9 - i * 0.25) + ')'; q.lineWidth = 2; q.beginPath(); q.arc(40, 28, 8 + i * 4, -0.9, 0.9); q.stroke(); } },
});
