'use strict';
// Avalancha de Townsend. Quien juega tiende en el suelo una cámara de hilos, la de Charpak (Nobel de 1992). Hilos finos a mucho voltaje en un gas.
// Lo que tiene carga ioniza el gas al cruzarla. Junto al hilo cada electrón suelta otro, que suelta otro: 1, 2, 4, 8... A los diez saltos son mil.
// Lo neutro no ioniza y cruza sin que pase nada. La avalancha de verdad es un pulso diminuto. Aquí acaba en una chispa que revienta (licencia, en la ficha).
const AV_L = 3.2, AV_HILOS = 6, AV_DUR = 16, AV_GEN = 10, AV_TG = 0.045;
reg11('avalancha', {
  n: 'Townsend Avalanche', c: 'Avalanche', d: 'A wire chamber trap. Charged things set it off', corto: 'Wire chamber trap. Only charged things set it off',
  ficha: 'Lays a wire chamber on the floor. The first charged monster that steps on it sets off an avalanche that ends in a blast. Neutral ones walk over it.',
  fis: 'Near a thin wire at high voltage each freed electron frees another, doubling again and again. Georges Charpak won the Nobel Prize in 1992 for wire chambers that use this.',
  lic: 'A real avalanche makes a tiny pulse of electric current. Here it ends in a spark.',
  rar: 1, cd: 11, acc: 3, radio: { q: 'varela', l: 'One electron frees two, two free four. Ten doublings and you have a thousand. | Charpak won a Nobel for those wires.' },
  usa(J, E) {
    const T = t11(), mias = T.v.filter(c => c.id === 'avalancha' && !c.dispara); if (mias.length >= 2) mias[0].apaga = G.t;      // dos trampas a la vez como mucho. La más vieja se apaga
    const A = apunta11(J, E, 7), an = Math.atan2(A.uy, A.ux);
    son9(S => { const p = S.pan(A.x, A.y); S.tono({ f: [60, 60], dur: 0.5, tipo: 'sawtooth', vol: 0.04, lp: [200, 800], pan: p }); for (let i = 0; i < AV_HILOS; i++) S.tono({ f: [2400 + i * 120, 2400 + i * 120], dur: 0.04, tipo: 'square', vol: 0.02, ret: 0.05 + i * 0.03, pan: p }); });
    efecto({ k: 'onda', x: A.x, y: A.y, z: 0.03, r0: 50, r1: 14, dur: 0.3, col: [0.7, 0.9, 1], gr: 3 });
    return { x: A.x, y: A.y, an, dispara: 0, apaga: 0, cruzan: {}, mx: 0, my: 0, gen: 0, boom: 0, sem: azarV() * 99 };
  },
  paso(c, dt) {
    const ed = G.t - c.t0, ca = Math.cos(c.an), sa = Math.sin(c.an);
    const dentro = (m) => { const dx = m.x - c.x, dy = m.y - c.y, u = dx * ca + dy * sa, v = -dx * sa + dy * ca; return Math.abs(u) < AV_L / 2 + R9(m) * 0.5 && Math.abs(v) < AV_L / 2 + R9(m) * 0.5; };
    if (!c.dispara && !c.apaga && ed > 0.4 && ed < AV_DUR) for (const m of G.mon) { if (!vivo11(m) || !dentro(m)) continue;
      if (!cargado11(m)) { if (!c.cruzan[m.id]) { c.cruzan[m.id] = 1; texto(m.x, m.y + 2.2, 'no charge, no signal', GRIS); son9(S => S.tono({ f: [500, 480], dur: 0.12, tipo: 'triangle', vol: 0.03, pan: S.pan(m.x, m.y) })); } continue; }
      c.dispara = G.t; c.mx = m.x; c.my = m.y; c.mid = m.id; m.atur = Math.max(m.atur || 0, AV_GEN * AV_TG + 0.15);
      son9(S => { const p = S.pan(c.x, c.y); for (let i = 0; i < AV_GEN; i++) S.tono({ f: [700 * Math.pow(1.17, i), 700 * Math.pow(1.17, i)], dur: 0.05, tipo: 'square', vol: 0.02 + i * 0.004, ret: i * AV_TG, pan: p }); S.ruido({ dur: AV_GEN * AV_TG, vol: 0.3, f: [300, 6000], q: 2, buf: 'crepita', at: AV_GEN * AV_TG * 0.9, pan: p }); });
      break; }
    if (c.dispara && !c.boom) { const m = G.mon.find(o => o.id === c.mid); if (m && !m.muerto) { c.mx = m.x; c.my = m.y; } c.gen = Math.min(AV_GEN, Math.floor((G.t - c.dispara) / AV_TG));
      if (G.t - c.dispara >= AV_GEN * AV_TG) { c.boom = G.t; const x = c.mx, y = c.my; G.parada = Math.max(G.parada, 0.09); tiembla(5); G.destello = Math.max(G.destello, 0.3); grieta11(x, y);
        for (const o of G.mon) { if (!vivo11(o)) continue; const d = Math.hypot(o.x - x, o.y - y); if (d > 3.4 + R9(o)) continue; golpeBruto(o, 80 * (1 - 0.5 * d / 3.4) * (cargado11(o) ? 1.2 : 0.8), x, y); const ux = (o.x - x) / (d || 1), uy = (o.y - y) / (d || 1); o.kx += ux * 10; o.ky += uy * 10; }
        estallido11(x, y, 0.4, 46, [0.9, 0.95, 1], [0.3, 0.5, 1], 4, 14, 8, 1.3, 1.8, 0.45); golpe11(x, y, { col: [0.6, 0.8, 1], f: 2.6, z: 0.6, para: 0, tiembla: 0 });
        son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.014, vol: 0.8, f: [10000, 7000], tipo: 'highpass', pan: p }); S.zap(0.5, 0.2, 5000, 300, p, 0.6); S.tono({ f: [80, 25], dur: 0.7, vol: 0.6, pan: p }); S.ruido({ dur: 1, vol: 0.35, f: [4000, 400], q: 0.8, pan: p, rev: 0.6 }); }); } }
    return c.boom ? G.t - c.boom < 1.4 : c.apaga ? G.t - c.apaga < 0.4 : ed < AV_DUR + 0.4;
  },
  pinta(c, t, dtR, P3) {
    const ed = t - c.t0, ca = Math.cos(c.an), sa = Math.sin(c.an), h = AV_L / 2, k = c.boom ? clamp(1 - (t - c.boom) / 0.3, 0, 1) : c.apaga ? clamp(1 - (t - c.apaga) / 0.4, 0, 1) : ed > AV_DUR ? clamp(1 - (ed - AV_DUR) / 0.4, 0, 1) : clamp(ed / 0.3, 0, 1);
    const W = (u, v, z) => P3(c.x + ca * u - sa * v, c.y + sa * u + ca * v, z || 0);
    if (k > 0) {
      // la cámara: suelo oscuro, un panel de gas azul con cuerpo, el marco grueso de cátodo y las esquinas con sus conectores
      const g = W(0, 0, 0.02), arm = c.dispara ? 1 : 0.6 + 0.4 * Math.sin(t * 5), R = AV_L * M.PXM * 0.5;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = W(i * h * 0.66, j * h * 0.66, 0.02); PIN.sombra(q[0], q[1], R * 0.55, R * 0.4, 0.4 * k); PIN.mancha(q[0], q[1], R * 0.55, R * 0.4, [0.2, 0.4, 1], 0.1 * k * arm, 1.2); }
      const cs = [W(-h, -h, 0.05), W(h, -h, 0.05), W(h, h, 0.05), W(-h, h, 0.05)]; for (let i = 0; i < 4; i++) { const a = cs[i], b = cs[(i + 1) % 4]; if (typeof fxBanda === 'function') fxBanda(a[0], a[1], b[0], b[1], 4, [0.2, 0.4, 1], 0.3 * k); PIN.linea(a[0], a[1], b[0], b[1], 4, [0.3, 0.5, 0.95], 0.5 * k, 1.4); }
      for (const q of cs) { PIN.mancha(q[0], q[1], 9, 7, [0.6, 0.8, 1], 0.9 * k, 1.6); PIN.punto(q[0], q[1], BLANCO, k, 2.5); }
      // los hilos de ánodo, dorados y con halo. Por cada uno corre el brillo del alto voltaje
      for (let i = 0; i < AV_HILOS; i++) { const v = -h + (i + 0.5) * AV_L / AV_HILOS, a = W(-h * 0.92, v, 0.14), b = W(h * 0.92, v, 0.14); if (typeof fxBanda === 'function') fxBanda(a[0], a[1], b[0], b[1], 2.4, [1, 0.6, 0.15], 0.28 * k * arm); PIN.linea(a[0], a[1], b[0], b[1], 1.5, [1, 0.75, 0.3], 0.55 * k, 1.3); const ph = ((t * 0.7 + i * 0.37) % 1), p = W(-h + ph * AV_L, v, 0.14); PIN.mancha(p[0], p[1], 6, 4, [1, 0.8, 0.4], 0.6 * k, 1.5); }
      foco(g[0] + CX, g[1] + CY, R * 1.3, [0.4, 0.6, 1], 0.7 * k * arm, 0.25 * k);
      if (!c.dispara && ed < AV_DUR) rotulo9('av' + c.t0, c.x, c.y + h + 0.8, 'armed  HV on', [0.7, 0.85, 1]);
    }
    // la avalancha: una gota de electrones que se dobla en cada salto y se ensancha hacia el hilo, como en los libros
    if (c.dispara && !c.boom) { const m = P3(c.mx, c.my, 0.15), n = c.gen, N = 1 << n, top = Math.min(N, 400), eg = (t - c.dispara) / (AV_GEN * AV_TG);
      PIN.mancha(m[0], m[1] - eg * 40, 10 + 40 * eg, 14 + 40 * eg, [0.45, 0.65, 1], 0.35 + 0.5 * eg, 1.4); PIN.mancha(m[0], m[1] - eg * 30, 6 + 16 * eg, 8 + 18 * eg, BLANCO, 0.4 + 0.5 * eg, 1.3);
      for (let i = 0; i < top; i++) { const r1 = h1(i, c.sem), r2 = h1(i, c.sem + 3), gi = Math.floor(Math.log2(i + 1)), dz = gi / AV_GEN, wv = 4 + dz * 60; PIN.punto(m[0] + (r1 - 0.5) * wv, m[1] - dz * 60 + (r2 - 0.5) * 10, gi > n - 2 ? BLANCO : [0.6, 0.8, 1], 0.95, 2 + dz * 1.5); }
      foco(m[0] + CX, m[1] + CY - 30, 40 + 80 * eg, [0.5, 0.7, 1], 0.8 + 3 * eg, 0.6 + 0.6 * eg);
      rotulo9('avn' + c.t0, c.mx, c.my + 3.4 + eg * 1.5, N + ' electrons', [0.75, 0.9, 1]); }
    // la chispa: una columna de plasma blanco azulado que sube del suelo, el anillo y el resplandor
    if (c.boom) { const u = (t - c.boom) / 1.4, w = 1 - u, g = P3(c.mx, c.my, 0), top = P3(c.mx, c.my, 7 * Math.min(1, u * 10));
      PIN.sombra(g[0], g[1], 3 * M.PXM * 0.6, 3 * M.PXM * 0.3, 0.45 * w); PIN.mancha(g[0], g[1], 3 * M.PXM * 0.5, 3 * M.PXM * 0.22, [0.4, 0.55, 1], 0.5 * w * w, 1.4);      // la marca del cristal ionizado, que se apaga despacio
      if (u < 0.5) { const v = 1 - u / 0.5; PIN.linea(g[0], g[1], top[0], top[1], 26 * v + 4, [0.6, 0.8, 1], 0.7 * v, 1.3); PIN.linea(g[0], g[1], top[0], top[1], 8 * v + 2, BLANCO, v, 1.6); for (let i = 0; i < 3; i++) relampago(g[0], g[1], top[0] + (h1(i, c.sem) - 0.5) * 40, top[1], c.sem + i * 7 + Math.floor(t * 30), 10, 2.4, [0.75, 0.9, 1], v, 0.6, 3); PIN.lente(g[0], g[1] - 30, 60, 9 * v); }
      PIN.anillo(g[0], g[1], 10 + 3.4 * M.PXM * Math.pow(Math.min(1, u * 3), 0.5), 5 * w + 1, [0.6, 0.8, 1], w); PIN.disco(g[0], g[1], 3.4 * M.PXM * 0.7, [0.4, 0.6, 1], 0.25 * w); foco(g[0] + CX, g[1] + CY, 120, [0.55, 0.75, 1], 3.2 * w, 1.2 * w); }
  },
  icono(q) { base9(q); ic9(q, poli9([8, 36, 30, 46, 50, 34, 28, 24]), '#2b3f6a', '#1a2846', '#5a7ab8'); for (let i = 0; i < 4; i++) raya9(q, 12 + i * 5, 37 - i * 2.5 + 2, 32 + i * 5, 46 - i * 2.5 - 9, 1.5, '#ffd36a'); brilla9(q, 30, 18, 14, 'rgba(140,190,255,0.9)'); for (let i = 0; i < 15; i++) { const g = Math.floor(Math.log2(i + 1)); punto9(q, 30 + (((i * 37) % 11) - 5) * (0.4 + g * 0.5), 30 - g * 5, 1.3 + g * 0.3, '#e8f4ff'); } },
});
