'use strict';
// Ciclotrón. Quien juega planta un ciclotrón que dispara protones solo durante nueve segundos.
// En un imán un protón da vueltas con un periodo que no depende de su velocidad, f = qB/2πm. Por eso un voltaje que cambia de signo a ritmo fijo
// lo empuja en cada media vuelta, al cruzar el hueco entre las dos des, y la órbita crece (r = p/qB). En el borde sale por la tangente.
// Fuera, el campo que se escapa del imán lo tuerce hacia el monstruo más cercano. Golpe de materia, que pasa por todo menos el neutrino.
const CY_R = 2.1, CY_OM = 2 * Math.PI * 2.4, CY_T = 1.25, CY_CADA = 0.62, CY_DUR = 7, CY_DANO = 16;
reg11('ciclotronQ', {
  n: 'Cyclotron', c: 'Cyclotron', d: 'A cyclotron that spirals protons out and fires them', corto: 'A turret that spirals out protons and fires them',
  ficha: 'Plants a cyclotron for seven seconds. Protons spiral out between its two D shaped halves and fly at the nearest monster.',
  fis: 'In a magnet a proton takes the same time per lap at any speed. So a steady radio beat kicks it every half lap while its circle grows. Ernest Lawrence built the first ones in the 1930s.',
  lic: 'The protons bend towards their target outside the machine. Real ones fly straight once extracted.',
  rar: 2, cd: 16, acc: 4, radio: { q: 'souto', l: 'Every lap is wider but takes exactly the same time. | Lawrence spotted that in 1930. His first one fit in his hand.' },
  usa(J, E) {
    const A = apunta11(J, E, 7), x = A.x, y = A.y; tiembla(2);
    son9(S => { const p = S.pan(x, y); S.tono({ f: [1200, 300], dur: 0.25, tipo: 'triangle', vol: 0.06, pan: p }); S.tono({ f: [110, 40], dur: 0.3, vol: 0.4, ret: 0.28, pan: p }); S.ruido({ dur: 0.3, vol: 0.3, f: [1400, 200], tipo: 'lowpass', ret: 0.28, pan: p }); });
    return { x, y, p: [], tiros: [], sig: 0.55, tic: 0, cae: 0.3, cayo: 0, n: 0 };
  },
  paso(c, dt) {
    const ed = G.t - c.t0;
    if (!c.cayo && ed >= c.cae) { c.cayo = G.t; G.parada = Math.max(G.parada, 0.04); estallido11(c.x, c.y, 0.1, 18, [0.9, 0.85, 0.75], [0.35, 0.25, 0.2], 2, 6, 4, 1, 1.6, 0.4); grieta11(c.x, c.y); efecto({ k: 'onda', x: c.x, y: c.y, z: 0.05, r0: 8, r1: 60, dur: 0.4, col: COBRE11, gr: 3 }); }
    if (ed > c.sig && ed < CY_DUR) { c.sig += CY_CADA; c.p.push({ t0: G.t, a0: azarV() * 6.283 }); }
    // los cruces del hueco: dos por vuelta, al mismo ritmo siempre. Es lo que se oye.
    if (ed > 0.55 && ed < CY_DUR + CY_T) { const n = Math.floor(ed * CY_OM / Math.PI); if (n !== c.tic) { c.tic = n; if (c.p.length) son9(S => S.tono({ f: [n % 2 ? 1500 : 1180, n % 2 ? 1500 : 1180], dur: 0.035, tipo: 'square', vol: 0.016, pan: S.pan(c.x, c.y) })); } }
    c.p = c.p.filter(p => { const e = G.t - p.t0; if (e < CY_T) return true;
      // sale por la tangente desde el borde
      const a = p.a0 + CY_OM * CY_T, px = c.x + Math.cos(a) * CY_R, py = c.y + Math.sin(a) * CY_R * 0.92, va = a + Math.PI / 2;
      c.tiros.push({ x: px, y: py, a: va, v: 19, t0: G.t, cam: [[px, py]], vivo: true }); c.n++;
      son9(S => { const pn = S.pan(px, py); S.ruido({ dur: 0.08, vol: 0.25, f: [6000, 1500], q: 1.5, pan: pn }); S.tono({ f: [1800, 2600], dur: 0.12, tipo: 'triangle', vol: 0.04, pan: pn }); });
      return false; });
    c.tiros = c.tiros.filter(s => { if (!s.vivo) return G.t - s.fin < 0.5; const e = G.t - s.t0, o = e > 0.06 ? cerca9(s.x, s.y, 16, (m) => masa11(m) > 0) : null;
      if (o) { const w = Math.atan2(o.y - s.y, o.x - s.x); let da = w - s.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; s.a += clamp(da, -7 * dt, 7 * dt); }
      s.x += Math.cos(s.a) * s.v * dt; s.y += Math.sin(s.a) * s.v * dt; s.cam.push([s.x, s.y]); if (s.cam.length > 10) s.cam.shift();
      for (const m of G.mon) { if (!vivo11(m) || masa11(m) === 0) continue; if (Math.hypot(m.x - s.x, m.y - s.y) < R9(m) + 0.3) { golpeBruto(m, CY_DANO, s.x, s.y); m.kx += Math.cos(s.a) * 3; m.ky += Math.sin(s.a) * 3; s.vivo = false; s.fin = G.t; s.hx = s.x; s.hy = s.y;
        golpe11(s.x, s.y, { col: [1, 0.45, 0.3], f: 1.1, z: 0.9, ang: s.a }); son9(S => { const pn = S.pan(s.x, s.y); S.tono({ f: [300, 80], dur: 0.15, vol: 0.2, pan: pn }); S.ruido({ dur: 0.012, vol: 0.4, f: [9000, 6000], tipo: 'highpass', pan: pn }); }); return true; } }
      if (Math.abs(s.x) > LIM.x + 0.5 || s.y < LIM.y0 - 1 || s.y > LIM.y1 + 0.5 || e > 2) { s.vivo = false; s.fin = G.t; s.hx = s.x; s.hy = s.y; } return true; });
    return ed < CY_DUR + CY_T + 0.6 || c.tiros.some(s => s.vivo);
  },
  pinta(c, t, dtR, P3) {
    const ed = t - c.t0, cae = clamp(ed / c.cae, 0, 1), z = 3 * (1 - cae * cae), k = ed > CY_DUR + CY_T ? clamp(1 - (ed - CY_DUR - CY_T) / 0.5, 0, 1) : 1, x = c.x, y = c.y;
    const W = (a, r, h) => P3(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.92, (h || 0) + z), gap = (Math.floor(ed * CY_OM / Math.PI) % 2) ? 1 : -1;
    // el imán: el yugo de hierro, una masa oscura con su anillo de acero, y su sombra en el suelo
    const g = P3(x, y, 0), R = CY_R * M.PXM; PIN.sombra(g[0], g[1], R * 1.45 * (1 - z / 6), R * 0.62, 0.55 * k); const yu = P3(x, y, z + 0.15); PIN.sombra(yu[0], yu[1], R * 1.2, R * 0.5, 0.35 * k);
    PIN.anillo(yu[0], yu[1], R * 1.22, 5, [0.42, 0.47, 0.58], 0.85 * k); PIN.anillo(yu[0], yu[1], R * 1.22, 1.6, [0.85, 0.9, 1], 0.6 * k); for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.3, q = W(a, CY_R * 1.18, 0.15); PIN.mancha(q[0], q[1], 5, 4, ACERO11, 0.7 * k, 1.5); }
    // las dos des: medias lunas de cobre con cuerpo, separadas por el hueco. Cada una brilla con el signo del voltaje de ese momento
    for (const sg of [-1, 1]) { const off = sg * 0.16, col = (sg === gap) ? [1, 0.55, 0.3] : [0.45, 0.6, 1]; let p0 = null;
      for (let r = 0.3; r <= 0.9; r += 0.3) { const c0 = W(sg > 0 ? 0 : Math.PI, CY_R * 0.5, 0.35); PIN.mancha(c0[0] + off * M.PXM, c0[1], R * 0.5 * r + 4, R * 0.75 * r * 0.92, col, 0.12 * k, 1.3); }
      for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + i / 16 * Math.PI, aa = sg > 0 ? a : a + Math.PI, p = W(aa, CY_R, 0.35); const q = [p[0] + off * M.PXM, p[1]]; if (p0) { if (typeof fxBanda === 'function') fxBanda(p0[0], p0[1], q[0], q[1], 3, COBRE11, 0.5 * k); PIN.linea(p0[0], p0[1], q[0], q[1], 3.4, mezcla(COBRE11, BLANCO, 0.25), 0.9 * k, 1.6); } p0 = q; }
      const top = W(Math.PI / 2, CY_R, 0.35), bot = W(-Math.PI / 2, CY_R, 0.35); PIN.linea(top[0] + off * M.PXM, top[1], bot[0] + off * M.PXM, bot[1], 3.4, COBRE11, 0.85 * k, 1.8); }
    { const top = W(Math.PI / 2, CY_R * 0.95, 0.35), bot = W(-Math.PI / 2, CY_R * 0.95, 0.35), cg = gap > 0 ? [1, 0.6, 0.3] : [0.5, 0.65, 1]; if (typeof fxBanda === 'function') fxBanda(top[0], top[1], bot[0], bot[1], 6, cg, 0.6 * k); PIN.linea(top[0], top[1], bot[0], bot[1], 3, mezcla(cg, BLANCO, 0.5), 0.8 * k, 2); }
    const ce = W(0, 0, 0.4); PIN.mancha(ce[0], ce[1], 8, 8, BLANCO, 0.8 * k, 1.6); foco(ce[0] + CX, ce[1] + CY, 46, COBRE11, 1.2 * k, 0.5 * k);
    // los protones en espiral: cada vuelta tarda lo mismo y el radio crece como la raíz de la energía ganada
    for (const p of c.p) { const e = t - p.t0, pts = []; for (let j = 0; j <= 18; j++) { const ee = e * j / 18, r = CY_R * Math.sqrt(Math.min(1, ee / CY_T)), a = p.a0 + CY_OM * ee; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r * 0.92, 0.4 + z]); }
      const fr = pts.slice(-10); traza11(fr, P3, 6, [1, 0.4, 0.3], 0.4 * k); traza11(fr.slice(-5), P3, 3, [1, 0.8, 0.7], 0.85 * k); const h = P3(...pts[pts.length - 1].slice(0, 2), pts[pts.length - 1][2]); PIN.mancha(h[0], h[1], 10, 10, [1, 0.5, 0.4], k, 1.6); PIN.punto(h[0], h[1], BLANCO, k, 3); }
    if (ed < CY_DUR) rotulo9('cy' + c.t0, x, y + 2.3 + z, 'same lap time at any radius', [1, 0.8, 0.6]);
    // los protones que ya salieron: una bala roja con su estela y el pico de Bragg al chocar
    for (const s of c.tiros) { if (s.vivo) { const h = P3(s.x, s.y, 0.8), q0 = P3(s.x - Math.cos(s.a), s.y - Math.sin(s.a), 0.8), dx = h[0] - q0[0], dy = h[1] - q0[1], l = Math.hypot(dx, dy) || 1;
        if (typeof fxCometa === 'function') fxCometa(h[0], h[1], dx / l, dy / l, 46, 5, [1, 0.38, 0.28], 1, { t, chispas: 0.5 }); else { traza11(s.cam.map(q => [q[0], q[1], 0.8]), P3, 6, [1, 0.35, 0.25], 0.5); PIN.mancha(h[0], h[1], 12, 12, [1, 0.45, 0.35], 1, 1.6); } foco(h[0] + CX, h[1] + CY, 30, [1, 0.4, 0.3], 1.6, 0.5); }
      else { const u = (t - s.fin) / 0.5; if (u < 1) { const h = P3(s.hx, s.hy, 0.8); PIN.mancha(h[0], h[1], 30 * (1 - u) + 6, 30 * (1 - u) + 6, [1, 0.8, 0.6], 1 - u, 1.4); PIN.anillo(h[0], h[1], 6 + 20 * u, 2.5, [1, 0.4, 0.3], 1 - u); } } }
  },
  icono(q) { base9(q); for (const [sg, c1, c2] of [[-1, '#d9853f', '#8a4e1e'], [1, '#e8954a', '#9a5422']]) { q.save(); q.beginPath(); q.ellipse(28 + sg * 2, 28, 20, 14, 0, sg < 0 ? Math.PI / 2 : -Math.PI / 2, sg < 0 ? Math.PI * 1.5 : Math.PI / 2); q.closePath(); q.fillStyle = c1; q.fill(); q.lineWidth = 1.5; q.strokeStyle = '#11141a'; q.stroke(); q.restore(); }
    q.strokeStyle = '#ff7a6a'; q.lineWidth = 1.8; q.beginPath(); for (let i = 0; i < 60; i++) { const a = i * 0.32, r = 1.5 + i * 0.28; q.lineTo(28 + Math.cos(a) * r * 1.2, 28 + Math.sin(a) * r * 0.8); } q.stroke(); punto9(q, 50, 20, 3, '#ffffff'); brilla9(q, 50, 20, 8, 'rgba(255,120,100,0.9)'); },
});
