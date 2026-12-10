'use strict';
// Absorbente de hierro. Cae un muro de losas de hierro delante, de través a donde apuntas.
// El hierro para electrones, fotones y hadrones en una cascada de secundarios. Los muones pierden poco y lo cruzan, y los neutrinos ni lo notan.
// Por eso los detectores ponen las cámaras de muones detrás del hierro. Aquí nada cruza el muro salvo muones y neutrinos, ni andando ni disparando.
// Los jefes pueden romper una losa. Lo que te pegaría desde el otro lado del muro se queda en el hierro.
const L_ABS = 8.4, G_ABS = 0.8, N_ABS = 6, DUR_ABS = 6.5, DANO_ABS = 14;      // Lo que empuja el hierro pierde energía en la cascada, 14 cada medio segundo
const cruza11 = (k) => /muon|tau|neutrino/i.test(k || '');      // lo que atraviesa metros de hierro
function corteMuro11(c, x0, y0, x1, y1) {
  // ¿cruza el segmento de (x0, y0) a (x1, y1) una losa que sigue en pie? Devuelve el punto o null.
  const s0 = (x0 - c.x) * c.ux + (y0 - c.y) * c.uy, s1 = (x1 - c.x) * c.ux + (y1 - c.y) * c.uy; if (s0 * s1 > 0) return null;
  const u = s0 / ((s0 - s1) || 1e-6), px = x0 + (x1 - x0) * u, py = y0 + (y1 - y0) * u, la = (px - c.x) * -c.uy + (py - c.y) * c.ux; if (Math.abs(la) > L_ABS / 2) return null;
  const i = Math.floor((la + L_ABS / 2) / (L_ABS / N_ABS)); if (!c.losas[clamp(i, 0, N_ABS - 1)].en) return null; return { x: px, y: py, i: clamp(i, 0, N_ABS - 1), la };
}
function cascadaMuro11(c, x, y, dir, fuerte) {
  c.casc.push({ x, y, t: G.t, dir, sem: azarV() * 99, k: fuerte ? 1.4 : 1 }); const i = clamp(Math.floor(((x - c.x) * -c.uy + (y - c.y) * c.ux + L_ABS / 2) / (L_ABS / N_ABS)), 0, N_ABS - 1); c.losas[i].calor = Math.min(1.6, c.losas[i].calor + (fuerte ? 0.9 : 0.5));
  son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.18, vol: 0.35, f: [700, 120], tipo: 'lowpass', pan: p }); S.tono({ f: [120, 50], dur: 0.2, vol: 0.3, pan: p }); S.tono({ f: [2200, 1800], dur: 0.4, tipo: 'triangle', vol: 0.03, pan: p, rev: 0.6 }); });
  estallido11(x, y, 1, 8, [1, 0.8, 0.5], [0.6, 0.15, 0.05], 1.5, 4, 3, 0.6, 1.3, 0.3);
}
reg11('absorbente', {
  n: 'Iron Absorber', c: 'Absorber', d: 'A wall of iron. Only muons and neutrinos cross it', corto: 'Iron wall that only muons and neutrinos cross',
  ficha: 'Drops a wall of iron slabs ahead. Nothing walks or shoots through it but muons and neutrinos. Whatever pushes on it loses energy in the iron. A boss can break a slab.',
  fis: 'Iron stops electrons, light and quark particles in a shower of debris. Muons cross metres of it, so detectors catch muons behind the iron.',
  lic: '',
  rar: 1, cd: 13, acc: 2, radio: { q: 'varela', l: 'Behind a few metres of iron only muons and neutrinos get through. | That is how CERN knows a muon when it sees one.' },
  usa(J, E) {
    const A = apunta11(J, E, 2.8), d = Math.max(2.2, Math.min(3, A.d)), x = clamp(J.x + A.ux * d, -LIM.x + 1, LIM.x - 1), y = clamp(J.y + A.uy * d, LIM.y0 + 1, LIM.y1 - 1), losas = [];
    for (let i = 0; i < N_ABS; i++) losas.push({ en: true, cae: 0.16 + i * 0.045, calor: 0, rota: 0, golpe: 0 });
    son9(S => { const p = S.pan(x, y); S.tono({ f: [2000, 900], dur: 0.15, tipo: 'square', vol: 0.03, pan: p }); });
    return { x, y, ux: A.ux, uy: A.uy, losas, lado: new Map(), casc: [], pasa: {}, aviso: 0, hechas: 0 };
  },
  guarda(c, d, ox, oy, fuente) { if (G.t - c.t0 < 0.3 || G.t - c.t0 > DUR_ABS || cruza11(fuente)) return false; const J = G.J, q = corteMuro11(c, ox, oy, J.x, J.y); if (!q) return false; cascadaMuro11(c, q.x, q.y, Math.atan2(J.y - oy, J.x - ox), true); return true; },
  paso(c, dt) {
    const ed = G.t - c.t0, nx = -c.uy, ny = c.ux, paso = L_ABS / N_ABS;
    for (let i = 0; i < N_ABS; i++) { const L = c.losas[i]; L.calor = Math.max(0, L.calor - dt * 0.5); if (!L.cayo && ed >= L.cae) { L.cayo = G.t; const la = -L_ABS / 2 + (i + 0.5) * paso, lx = c.x + nx * la, ly = c.y + ny * la; tiembla(1.6); G.parada = Math.max(G.parada, 0.02); estallido11(lx, ly, 0.1, 10, [0.75, 0.78, 0.85], [0.25, 0.27, 0.32], 2, 6, 4, 1.2, 1.6, 0.35); if (i % 2 === 0) grieta11(lx, ly);
      son9(S => { const p = S.pan(lx, ly); S.tono({ f: [95 - i * 4, 40], dur: 0.35, vol: 0.45, pan: p }); S.ruido({ dur: 0.25, vol: 0.35, f: [1500, 200], tipo: 'lowpass', pan: p }); S.tono({ f: [1250 + i * 60, 1240 + i * 60], dur: 0.6, tipo: 'triangle', vol: 0.025, pan: p, rev: 0.7 }); }); } }
    const vale = ed >= 0.3 && ed < DUR_ABS;
    if (vale) {
      for (const m of G.mon) { if (!vivo11(m)) continue; const dx = m.x - c.x, dy = m.y - c.y, s = dx * c.ux + dy * c.uy, la = dx * nx + dy * ny, r = R9(m), prev = c.lado.get(m.id);
        if (Math.abs(la) > L_ABS / 2 + r * 0.5) { c.lado.set(m.id, Math.sign(s) || 1); continue; } const i = clamp(Math.floor((la + L_ABS / 2) / paso), 0, N_ABS - 1), Ls = c.losas[i];
        if (!Ls.en) { c.lado.set(m.id, Math.sign(s) || 1); continue; }
        if (cruza11(m.var || m.t)) { if (Math.abs(s) < G_ABS / 2 + r && !c.pasa[m.id]) { c.pasa[m.id] = G.t; texto(m.x, m.y + 2.2, m.t === 'neutrino' ? 'neutrino, untouched' : 'muon, straight through', [0.55, 0.95, 1]); son9(S => S.tono({ f: [1800, 1900], dur: 0.2, vol: 0.04, pan: S.pan(m.x, m.y), rev: 0.6 })); } continue; }
        const lado = prev || Math.sign(s) || 1, lim = G_ABS / 2 + r * 0.9;
        if (lado * s < lim) { if (jefe11(m)) { Ls.golpe += dt; if (Ls.golpe > 0.35) { Ls.en = false; Ls.rota = G.t; const lx = c.x + nx * (-L_ABS / 2 + (i + 0.5) * paso), ly = c.y + ny * (-L_ABS / 2 + (i + 0.5) * paso); G.parada = Math.max(G.parada, 0.08); tiembla(5); estallido11(lx, ly, 1, 30, [0.8, 0.82, 0.9], [0.3, 0.3, 0.35], 3, 10, 6, 1.6, 2, 0.4); grieta11(lx, ly); SON9.rompe(lx, ly); texto(lx, ly + 2.4, 'slab broken', NARANJA); } continue; }
          const emp = lim - lado * s; m.x += c.ux * lado * emp; m.y += c.uy * lado * emp; m.kx *= 0.3; m.ky *= 0.3;
          if (m.est === 'ataca' && TIPOS[m.t] && !TIPOS[m.t].m9) { m.est = 'vive'; m.q = 0; m.cd = Math.max(m.cd, 0.6); if (!VUELA[m.t]) m.z = 0; }
          c.tq = c.tq || {}; if (G.t - (c.tq[m.id] || -9) > 0.5) { c.tq[m.id] = G.t; golpeBruto(m, DANO_ABS, m.x, m.y); }
          if (G.t - (Ls.toque || -9) > 0.5) { Ls.toque = G.t; cascadaMuro11(c, m.x - c.ux * lado * (r + 0.1), m.y - c.uy * lado * (r + 0.1), Math.atan2(-c.uy * lado, -c.ux * lado), false); } }
        c.lado.set(m.id, lado); }
      // las balas de los monstruos se quedan en el hierro, salvo las de muones
      if (typeof G.m9 === 'object' && G.m9 && G.m9.b) for (const b of G.m9.b) { if (b.fin2 || cruza11(b.fuente)) continue; const q = corteMuro11(c, b.x - b.vx * dt * 1.5, b.y - b.vy * dt * 1.5, b.x, b.y); if (q) { b.fin2 = G.t; cascadaMuro11(c, q.x, q.y, Math.atan2(b.vy, b.vx), false); } }
    }
    if (ed >= DUR_ABS && !c.hechas) { c.hechas = 1; son9(S => { const p = S.pan(c.x, c.y); S.ruido({ dur: 0.6, vol: 0.25, f: [900, 150], tipo: 'lowpass', pan: p }); }); for (let i = 0; i < N_ABS; i++) if (c.losas[i].en) { const la = -L_ABS / 2 + (i + 0.5) * paso; estallido11(c.x + nx * la, c.y + ny * la, 0.8, 10, [0.6, 0.62, 0.7], [0.2, 0.2, 0.25], 1, 4, 2, 1.2, 1.6, 0.3); } }
    return ed < DUR_ABS + 0.6;
  },
  pinta(c, t, dtR, P3) {
    const ed = t - c.t0, nx = -c.uy, ny = c.ux, paso = L_ABS / N_ABS, sale = ed > DUR_ABS ? clamp(1 - (ed - DUR_ABS) / 0.6, 0, 1) : 1, H = 2.6;
    // la huella en el suelo antes de caer: una banda rayada que avisa
    if (ed < 0.5) { const k = ed < 0.3 ? clamp(ed / 0.1, 0, 1) : 1 - (ed - 0.3) / 0.2, a = P3(c.x - nx * L_ABS / 2, c.y - ny * L_ABS / 2, 0.02), b = P3(c.x + nx * L_ABS / 2, c.y + ny * L_ABS / 2, 0.02);
      PIN.linea(a[0], a[1], b[0], b[1], G_ABS * M.PXM * 1.4, [1, 0.6, 0.2], 0.25 * k, 1.2); PIN.linea(a[0], a[1], b[0], b[1], G_ABS * M.PXM * 1.2, [1, 0.75, 0.3], 0.55 * k, 1.5, 5, t * 30); }
    // el muro de canto. Una sola sombra ancha al otro lado, la cara de arriba continua con su grosor y un filo de luz del lado de quien juega. Así de canto se lee como muro y no como columna
    const w0 = P3(c.x - nx * L_ABS / 2, c.y - ny * L_ABS / 2, 0), w1 = P3(c.x + nx * L_ABS / 2, c.y + ny * L_ABS / 2, 0), wl = Math.hypot(w1[0] - w0[0], w1[1] - w0[1]) || 1, wux = (w1[0] - w0[0]) / wl, wuy = (w1[1] - w0[1]) / wl, canto = Math.abs(wuy);
    const sgJ = (c.ux * (c.x - G.J.x) + c.uy * (c.y - G.J.y)) >= 0 ? 1 : -1, perp = (d) => { const q = P3(c.x + c.ux * d, c.y + c.uy * d, 0), o = P3(c.x, c.y, 0); return Math.abs((q[0] - o[0]) * -wuy + (q[1] - o[1]) * wux); };
    if (ed > 0.25) { const kk = sale * clamp((ed - 0.25) / 0.2, 0, 1), sg = sgJ;
      if (PIN.sombraR) { const m0 = P3(c.x + c.ux * 1.4 * sg, c.y + c.uy * 1.4 * sg, 0); PIN.sombraR(m0[0], m0[1], wux, wuy, wl / 2 + 14, Math.max(22, perp(1.8)) + 8, 0.72 * kk, 0.18, 0.5); PIN.sombraR((w0[0] + w1[0]) / 2, (w0[1] + w1[1]) / 2, wux, wuy, wl / 2 + 10, Math.max(14, perp(0.8)) + 8, 0.35 * kk, 0.15, 0.9); }
      else for (let q = -L_ABS / 2; q <= L_ABS / 2; q += 0.5) for (let d = 0.6; d <= 2.4; d += 0.6) { const s = P3(c.x + nx * q + c.ux * d * sg, c.y + ny * q + c.uy * d * sg, 0); PIN.sombra(s[0], s[1], 12, 6, 0.22 * kk * (1 - d / 3)); } }      // D999c: el muro hace sombra al otro lado
    for (let i = 0; i < N_ABS; i++) { const L = c.losas[i], la = -L_ABS / 2 + (i + 0.5) * paso, ec = ed - L.cae, rota = L.rota ? clamp((t - L.rota) / 0.4, 0, 1) : 0; if (ec < -0.15 || rota >= 1) continue;
      const z = ec < 0 ? 7 * (-ec / 0.15) : 0, k = sale * (1 - rota) * clamp((ec + 0.15) / 0.1, 0, 1), cal = Math.min(1, L.calor), wx = c.x + nx * la, wy = c.y + ny * la;
      // la losa es un bloque de verdad: el sprite del bloque de plomo del juego, más alto y teñido de hierro. Al calentarse se tiñe de naranja.
      const s0 = P3(wx, wy, 0), p = pies(wx, wy, z), bajo = z < 0.3;
      PIN.sombra(s0[0], s0[1], paso * M.PXM * 0.62 * (1 - z / 12), 8 * (1 - z / 12), 0.55 * k);
      for (const [dz, ey] of [[0, 1.05], [1.15, 0.95]]) { const q = pies(wx, wy, z + dz); PIN.sprites.push({ f: L.golpe > 0.15 ? 'bloque_1' : 'bloque_0', x: q[0] - CX, y: q[1] - CY, ex: 0.95 + 0.45 * canto, ey, alfa: k, tinte: mezcla([0.32, 0.38, 0.5], [1, 0.45, 0.15], cal).concat([0.5 + 0.3 * cal]), amb: AMB_S, luces: [[0, 1, 0.6 + cal, 1, 0.5 + 0.3 * (1 - cal), 0.25]], calor: 0.35 + cal, refl: bajo, orden: p[1] + 1 }); }
      const tp = P3(wx, wy, z + 2.6), md = P3(wx, wy, z + 1.3);
      if (typeof fxRelleno === 'function') { const t0 = P3(wx - nx * paso * 0.5, wy - ny * paso * 0.5, z + 2.6), t1 = P3(wx + nx * paso * 0.5, wy + ny * paso * 0.5, z + 2.6); fxRelleno(t0[0], t0[1], t1[0], t1[1], 3, mezcla(ACERO11, [1, 0.6, 0.3], cal), 0.6 * k, 0); }      // D999c: el canto de arriba sigue al muro, no es una raya horizontal suelta
      else PIN.linea(tp[0] - paso * M.PXM * 0.45, tp[1], tp[0] + paso * M.PXM * 0.45, tp[1], 2.4, mezcla(ACERO11, [1, 0.6, 0.3], cal), 0.7 * k, 2);
      if (cal > 0.05) { PIN.mancha(md[0], md[1], paso * M.PXM * 0.6, 30, [1, 0.35, 0.08], 0.55 * cal * k, 1.4); foco(md[0] + CX, md[1] + CY, 40, [1, 0.4, 0.1], 1.6 * cal * k, 0.7 * cal); }
      if (ec >= 0 && ec < 0.35) { const u = ec / 0.35; PIN.mancha(s0[0], s0[1], paso * M.PXM * (0.7 + 0.8 * u), 12, [0.8, 0.85, 1], 0.6 * (1 - u), 1.5); PIN.anillo(s0[0], s0[1], 10 + 34 * u, 3, [0.8, 0.85, 1], 1 - u); }
      if (z > 0) { PIN.linea(md[0], md[1] - 30, md[0], md[1] - 30 - z * 6, 10, [0.75, 0.8, 1], 0.25 * k, 3); } }
    if (ed > 0.5 && PIN.efectoR && c.losas.every(L => !L.rota)) { const kk = sale * clamp((ed - 0.5) / 0.25, 0, 1), t0 = P3(c.x - nx * L_ABS / 2, c.y - ny * L_ABS / 2, H + 0.05), t1 = P3(c.x + nx * L_ABS / 2, c.y + ny * L_ABS / 2, H + 0.05), r0 = P3(c.x - nx * L_ABS / 2 - c.ux * 0.45 * sgJ, c.y - ny * L_ABS / 2 - c.uy * 0.45 * sgJ, 1.4), r1 = P3(c.x + nx * L_ABS / 2 - c.ux * 0.45 * sgJ, c.y + ny * L_ABS / 2 - c.uy * 0.45 * sgJ, 1.4), cm = Math.max(...c.losas.map(L => Math.min(1, L.calor)));
      const tl = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]) || 1, rl = Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) || 1, ga = Math.max(6, perp(G_ABS) * 0.6 + 4 * canto);
      PIN.efectoR((t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2, (t1[0] - t0[0]) / tl, (t1[1] - t0[1]) / tl, tl / 2 + ga * 0.6, ga, mezcla([0.42, 0.5, 0.62], [1, 0.55, 0.25], cm), 0.45 * kk, 7, 0.08, 0.5, 0);      // la cara de arriba, con su grosor
      PIN.efectoR((t0[0] + t1[0]) / 2, (t0[1] + t1[1]) / 2, (t1[0] - t0[0]) / tl, (t1[1] - t0[1]) / tl, tl / 2 + ga * 0.4, 1.8, [0.8, 0.88, 1], 0.5 * kk, 7, 0.1, 1, 0);
      PIN.efectoR((r0[0] + r1[0]) / 2, (r0[1] + r1[1]) / 2, (r1[0] - r0[0]) / rl, (r1[1] - r0[1]) / rl, rl / 2 + 6, 3.5 + 3 * canto, [0.5, 0.68, 1], 0.32 * kk, 6, 0.1, 1.2, rl / 9);      // el filo de luz del lado de quien juega, con la textura del hierro que corre
      foco((r0[0] + r1[0]) / 2 + CX, (r0[1] + r1[1]) / 2 + CY, 30, [0.5, 0.65, 1], 0.6 * kk, 0.3 * kk, r1[0] + CX, r1[1] + CY); }
    // lo que cruza: muones y neutrinos dejan una estela azul a través del hierro
    for (const id in c.pasa) { const u = (t - c.pasa[id]) / 0.6; if (u > 1) continue; const m = G.mon.find(o => o.id === +id); if (!m) continue; const a = P3(m.x, m.y, 1), b = P3(m.x - c.ux * 2.5, m.y - c.uy * 2.5, 1); if (typeof fxBanda === 'function') fxBanda(b[0], b[1], a[0], a[1], 7 * (1 - u) + 2, [0.45, 0.9, 1], 0.8 * (1 - u)); }
    // las cascadas dentro del hierro: un árbol de secundarios que se abre y se apaga en unos centímetros de metal
    for (const q of c.casc) { const u = (t - q.t) / 0.5; if (u < 0 || u > 1) continue; const w = 1 - u, d = dir9(q.dir), p = P3(q.x, q.y, 1.2);
      const sx = d[0], sy = -d[1] * M.SE, l = Math.hypot(sx, sy) || 1, vx = sx / l, vy = sy / l;
      PIN.mancha(p[0], p[1], 26 * q.k * w + 6, 24 * q.k * w + 6, [1, 0.75, 0.35], w, 1.4); foco(p[0] + CX, p[1] + CY, 46 * q.k, [1, 0.55, 0.2], 2.2 * w, 0.9 * w);
      for (let g = 0; g < 4; g++) { const n = 1 << g, L = 7 + g * 4; for (let j = 0; j < n; j++) { const sp = (j - (n - 1) / 2) * 0.28 + (h1(q.sem + g, j) - 0.5) * 0.3, a = Math.atan2(vy, vx) + sp, r0 = g * 7, x0 = p[0] + vx * r0, y0 = p[1] + vy * r0;
        if (u * 4 < g * 0.6) continue; const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L, cc = g < 2 ? [1, 0.85, 0.5] : [1, 0.42, 0.12]; if (typeof fxBanda === 'function') fxBanda(x0, y0, x1, y1, 5 - g, cc, w * (1 - g * 0.18)); PIN.linea(x0, y0, x1, y1, 3.4 - g * 0.6, mezcla(cc, BLANCO, 0.4), w * (1 - g * 0.18), 1.6); } } }
    c.casc = c.casc.filter(q => t - q.t < 0.55);
  },
  icono(q) { base9(q); for (let i = 0; i < 3; i++) ic9(q, rect9(10 + i * 12, 14, 11, 30), '#6b7484', '#3f4552', '#b8c2d0'); for (let i = 0; i < 3; i++) for (const y of [18, 38]) punto9(q, 15.5 + i * 12, y, 1.4, '#dfe6f0'); q.strokeStyle = '#7ff0ff'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(2, 30); q.lineTo(54, 26); q.stroke(); q.strokeStyle = '#ffffff'; q.lineWidth = 1; q.stroke(); brilla9(q, 28, 34, 10, 'rgba(255,120,40,0.7)'); },
});
