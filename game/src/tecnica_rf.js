'use strict';
// Cubos de radiofrecuencia. Una cavidad de radiofrecuencia barre el pasillo de delante. Su campo empuja más a lo que llega tarde y menos a lo que llega pronto,
// así que todo se junta alrededor de unos puntos fijos de la onda, los cubos. El haz del LHC viaja así, en unos 2800 racimos.
// Aquí los cubos ordenan por posición. Lo que cae en uno oscila alrededor de su centro (la oscilación de sincrotrón) y se queda junto durante 3,5 s.
const RF_LAM = 9, RF_N = 4, RF_W = 4.2, RF_DUR = 3.6, RF_ARR = 0.35;
reg11('rf', {
  n: 'RF Buckets', c: 'RF', d: 'A radio wave herds everything charged ahead into four bunches', corto: 'Herds charged things ahead into four tight bunches',
  ficha: 'A radio wave sweeps the corridor ahead. Everything in it is herded into four tight bunches and held there, ready for something that hits an area.',
  fis: 'A radio wave pushes late particles harder than early ones, so they gather in bunches riding the wave. Each CERN beam travels as about 2800 bunches.',
  lic: 'In a real machine the bunches sort particles by arrival time and energy. Here they sort monsters by position.',
  rar: 2, cd: 13, acc: 3, radio: { q: 'souto', l: 'The field shoves the late ones and holds back the early ones. | Everyone ends up in neat little bunches. Like my kids at the bus stop.' },
  usa(J, E) {
    const A = apunta11(J, E, 10), x = J.x + A.ux * 1.4, y = J.y + A.uy * 1.4, L = Math.min(RF_LAM / 2 * (RF_N + 0.6), pared9(x, y, A.ux, A.uy));
    const n = Math.max(1, Math.min(RF_N, Math.floor((L - 1.2) / (RF_LAM / 2)))), cen = []; for (let i = 0; i < n; i++) cen.push(2.4 + i * RF_LAM / 2);
    son9(S => { const p = S.pan(x, y); S.tono({ f: [100, 100], dur: RF_DUR, tipo: 'sawtooth', vol: 0.04, lp: [500, 900], trem: 12, at: 0.15, sos: 0.9, pan: p }); S.tono({ f: [400, 401], dur: RF_DUR, vol: 0.025, vib: [6, 4], at: 0.2, sos: 0.9, pan: p, rev: 0.5 }); S.ruido({ dur: 0.2, vol: 0.25, f: [2000, 400], q: 2, pan: p }); });
    efecto({ k: 'onda', x, y, z: 0.6, r0: 6, r1: 40, dur: 0.3, col: ORO11, gr: 3 });
    return { x, y, ux: A.ux, uy: A.uy, L: cen[cen.length - 1] + 2.4, cen, dentro: new Map(), cogidos: 0, fin: 0 };
  },
  paso(c, dt) {
    const ed = G.t - c.t0, nx = -c.uy, ny = c.ux;
    if (ed > RF_ARR && ed < RF_DUR) {
      for (const m of G.mon) { if (!vivo11(m) || jefe11(m) || !cargado11(m)) continue; const dx = m.x - c.x, dy = m.y - c.y, s = dx * c.ux + dy * c.uy, la = dx * nx + dy * ny;      /* El campo eléctrico de la cavidad solo agarra lo que tiene carga */
        let q = c.dentro.get(m.id);
        if (!q) { if (s < 0.6 || s > c.L || Math.abs(la) > RF_W) continue; let k = 0, bd = 1e9; c.cen.forEach((v, i) => { if (Math.abs(s - v) < bd) { bd = Math.abs(s - v); k = i; } }); q = { k, vs: 0, vl: 0 }; c.dentro.set(m.id, q); c.cogidos++;
          son9(S => S.tono({ f: [1200 + k * 200, 1200 + k * 200], dur: 0.08, tipo: 'square', vol: 0.025, pan: S.pan(m.x, m.y) })); }
        // la fuerza de la onda hacia el centro del cubo, con algo de rozamiento: un oscilador que se va calmando. Y hacia el eje, más suave.
        const ds = s - c.cen[q.k], fs = -Math.sin(2 * Math.PI * ds / RF_LAM) * 34 - q.vs * 2.6, fl = -la * 6 - q.vl * 3; q.vs += fs * dt; q.vl += fl * dt;
        m.x += (c.ux * q.vs + nx * q.vl) * dt; m.y += (c.uy * q.vs + ny * q.vl) * dt; m.kx *= 0.5; m.ky *= 0.5; m.atur = Math.max(m.atur || 0, 0.15);
        if (m.est === 'ataca' && TIPOS[m.t] && !TIPOS[m.t].m9 && Math.abs(ds) > 0.6) { m.est = 'vive'; m.q = 0; m.cd = Math.max(m.cd, 0.5); if (!VUELA[m.t]) m.z = 0; } }
    }
    if (ed >= RF_DUR && !c.fin) { c.fin = G.t; for (const v of c.cen) { const bx = c.x + c.ux * v, by = c.y + c.uy * v; efecto({ k: 'onda', x: bx, y: by, z: 0.6, r0: 4, r1: 34, dur: 0.3, col: ORO11, gr: 2 }); } if (c.cogidos) texto(c.x + c.ux * c.L * 0.5, c.y + c.uy * c.L * 0.5 + 2.6, c.cogidos + ' bunched', ORO11); }
    return ed < RF_DUR + 0.5;
  },
  pinta(c, t, dtR, P3) {
    const ed = t - c.t0, nx = -c.uy, ny = c.ux, k = ed > RF_DUR ? clamp(1 - (ed - RF_DUR) / 0.5, 0, 1) : clamp(ed / RF_ARR, 0, 1), om = 2 * Math.PI * 2.2;
    const W = (s, la, z) => P3(c.x + c.ux * s + nx * la, c.y + c.uy * s + ny * la, z || 0);
    // la cavidad: un cilindro de cobre con su iris, como las del LHC, que late con la onda
    { const late = 0.6 + 0.4 * Math.sin(t * om), b = W(-0.2, 0, 0), a = W(-0.2, 0, 1.6); PIN.sombra(b[0], b[1], 16, 6, 0.4 * k); for (const la of [-1, 1]) { const p0 = W(-0.2, la, 0), p1 = W(-0.2, la, 1.6); PIN.linea(p0[0], p0[1], p1[0], p1[1], 2.5, COBRE11, 0.8 * k, 2); }
      PIN.mancha((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 18, 20, COBRE11, 0.3 * k, 1.4); PIN.anillo(a[0], a[1], 13, 2.5, COBRE11, 0.9 * k); PIN.anillo(a[0], a[1] + 10, 13, 2, COBRE11, 0.6 * k); PIN.mancha(a[0], a[1] + 6, 8, 8, [1, 0.9, 0.5], late * k, 1.6); foco(a[0] + CX, a[1] + CY + 6, 40, ORO11, 1.6 * late * k, 0.6 * k); }
    // el pasillo: suelo oscurecido y bandas de borde. Encima, la onda que viaja, una cinta gruesa cuya altura es el voltaje en cada punto
    const L = c.L, n = 36, a0 = W(0, 0, 0.02), a1 = W(L, 0, 0.02), sv = [a1[0] - a0[0], a1[1] - a0[1]], sl = Math.hypot(sv[0], sv[1]) || 1, wpx = RF_W * M.PXM * (Math.abs(sv[0] / sl) * M.SE + Math.abs(sv[1] / sl));
    if (typeof fxCarril === 'function') fxCarril(a0[0], a0[1], a1[0], a1[1], wpx, 0.75, ORO11, 0.7 * k); else for (const sg of [-1, 1]) { const a = W(0, sg * RF_W, 0.02), b = W(L, sg * RF_W, 0.02); PIN.linea(a[0], a[1], b[0], b[1], 3, ORO11, 0.3 * k, 1.6); }
    let prev = null; for (let i = 0; i <= n; i++) { const s = i / n * L, ph = 2 * Math.PI * (s - c.cen[0]) / RF_LAM, v = Math.sin(ph) * Math.cos(t * om), g = W(s, 0, 0.05), h = W(s, 0, 0.6 + 1.1 * v), col = v > 0 ? [1, 0.62, 0.25] : [0.45, 0.7, 1];
      PIN.mancha((g[0] + h[0]) / 2, (g[1] + h[1]) / 2, 5, Math.abs(h[1] - g[1]) / 2 + 3, col, 0.18 * k * Math.abs(v), 1.4);
      if (prev) { if (typeof fxBanda === 'function') fxBanda(prev[0], prev[1], h[0], h[1], 4.5, col, 0.55 * k); PIN.linea(prev[0], prev[1], h[0], h[1], 2.6, mezcla(col, BLANCO, 0.5), 0.85 * k, 1.6); } prev = h; }
    // cada cubo: su separatriz, la forma de pez del espacio de fases, dibujada en el suelo. Las flechas del suelo empujan hacia el centro.
    c.cen.forEach((v, i) => { const pts = [], R = RF_LAM / 2 * 0.5, A = RF_W * 0.85 * (ed > RF_ARR ? 0.8 + 0.2 * Math.cos(t * 4 + i) : 1); for (let j = 0; j <= 32; j++) { const u = j / 32, ph = (u < 0.5 ? -1 + 4 * u : 3 - 4 * u) * Math.PI, sg = u < 0.5 ? 1 : -1; pts.push([ph / Math.PI * R, sg * A * Math.cos(ph / 2)]); }      // la separatriz del péndulo, δ = ±A cos(φ/2)
      let p0 = null; for (const [sx, la] of pts) { const p = W(v + sx, la, 0.03); if (p0) { PIN.linea(p0[0], p0[1], p[0], p[1], 3.2, ORO11, 0.75 * k, 2.2); } p0 = p; }
      const cc = W(v, 0, 0.05), late = 0.75 + 0.25 * Math.sin(t * om); PIN.disco(cc[0], cc[1], R * M.PXM * 0.7, [1, 0.75, 0.3], 0.18 * k); PIN.mancha(cc[0], cc[1], 26, 14, ORO11, 0.55 * k * late, 1.6); PIN.mancha(cc[0], cc[1] - 14, 18, 22, [1, 0.85, 0.5], 0.3 * k * late, 1.5); foco(cc[0] + CX, cc[1] + CY, 46, ORO11, 1.4 * k * late, 0.6 * k);
      for (const sg of [-1, 1]) { const ph = ((t * 1.6 + i * 0.2) % 1), d = R * (0.95 - 0.6 * ph), a = W(v + sg * d, 0, 0.05), b = W(v + sg * (d - 0.8), 0, 0.05); flecha11(a[0], a[1], b[0], b[1], 3.5, ORO11, 0.8 * k * (1 - ph)); }
      if (ed < RF_DUR) rotulo9('rf' + c.t0 + i, c.x + c.ux * v, c.y + c.uy * v - RF_W - 0.2, 'bunch ' + (i + 1), ORO11); });
    // lo atrapado: un aro dorado bajo cada uno y chispas que corren hacia el centro de su cubo
    for (const [id, q] of c.dentro) { const m = G.mon.find(o => o.id === id); if (!m || m.muerto || ed > RF_DUR) continue; const g = P3(m.x, m.y, 0.03), cc = W(c.cen[q.k], 0, 0.6), mm = P3(m.x, m.y, 0.6);
      PIN.anillo(g[0], g[1], R9(m) * M.PXM + 4, 2.5, ORO11, 0.8 * k); PIN.mancha(mm[0], mm[1], 16, 16, ORO11, 0.25 * k, 1.6);
      if (SUENA && azarV() < dtR * 10) G.part.push({ x: mm[0] + CX, y: mm[1] + CY, vx: (cc[0] - mm[0]) * 2.5, vy: (cc[1] - mm[1]) * 2.5, g: 0, v: 0.4, t: 0, c0: [1, 0.95, 0.7], c1: ORO11, tam: 1 }); }
  },
  icono(q) { base9(q); ic9(q, rect9(4, 18, 10, 20), '#d9853f', '#8a4e1e', '#ffd2a0'); ic9(q, elip9(9, 18, 5, 2), '#ffcf7a', null, null); q.strokeStyle = '#ffd36a'; q.lineWidth = 2.5; q.beginPath(); for (let x = 16; x <= 54; x++) q.lineTo(x, 28 - Math.sin((x - 16) * 0.33) * 8); q.stroke(); for (const x of [25.5, 44.5]) { ic9(q, elip9(x, 36, 6, 4), '#ffb84a', '#b0701a', '#fff0b0'); brilla9(q, x, 36, 8, 'rgba(255,210,90,0.8)'); } },
});
