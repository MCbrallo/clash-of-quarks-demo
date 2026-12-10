'use strict';
// Choque elástico. Quien juega sale como una bola de billar con la masa de un protón (licencia en la ficha) y choca con lo primero que pilla.
// Se conservan el momento y la energía. v1' = (m1 - m2)/(m1 + m2) v y v2' = 2 m1/(m1 + m2) v. Masas iguales intercambian velocidades, como el péndulo de Newton.
// Lo ligero sale disparado y sigues. Lo pesado te devuelve. El neutrino no choca con nada. Lo que sale disparado choca a su vez con lo siguiente, en cadena.
// Un solo letrero por embestida. Cada choque nuevo cambia lo que dice y dónde.
const dice11 = (c, m, txt, col) => { c.lbl = { x: m.x, y: m.y + 2.6, txt, col }; c.lblT = G.t; };
const V_EL = 24, T_EL = 0.5, PREP_EL = 0.12;
function choque11(c, m, v, ux, uy, ma, prof, x, y) {
  // m recibe un golpe de algo de masa ma a velocidad v. Devuelve la velocidad con que sigue lo que golpea.
  const mb = masa11(m), v1 = (ma - mb) / (ma + mb) * v, v2 = 2 * ma / (ma + mb) * v, f = 4 * ma * mb / ((ma + mb) * (ma + mb)), dano = 12 + 78 * f * (prof ? 0.6 : 1);
  golpeBruto(m, dano, x, y); G.parada = Math.max(G.parada, prof ? 0.03 : 0.075); tiembla(prof ? 1.6 : 3.2);
  if (!jefe11(m) && !m.muerto) { m.fl11 = { vx: ux * Math.min(40, v2), vy: uy * Math.min(40, v2), t0: G.t, prof: prof + 1, c }; m.atur = Math.max(m.atur || 0, 0.7); }
  c.ev.push({ x: m.x, y: m.y, t: G.t, ux, uy, v, v1, v2: jefe11(m) ? 0 : v2, f, mb, ma, prof });
  efecto({ k: 'onda', x: m.x, y: m.y, z: 0.7, r0: 6, r1: 34 + 30 * f, dur: 0.35, col: ORO11, gr: 3 }); efecto({ k: 'luz', x, y, z: 0.8, dur: 0.2, col: [1, 0.9, 0.6], r: 30 + 30 * f, fz: 2, lf: 0.8 });
  estallido11(x, y, 0.8, 10 + Math.round(16 * f), [1, 0.95, 0.75], [1, 0.55, 0.2], 3, 9 + 6 * f, 5, 0.8, 1.6, 0.4);
  son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.01, vol: 0.6, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [900 + 600 * f, 500], dur: 0.12, tipo: 'triangle', vol: 0.12, pan: p }); S.tono({ f: [140, 50], dur: 0.25, vol: 0.35 * (0.4 + f), pan: p }); S.ruido({ dur: 0.18, vol: 0.2, f: [2500, 600], q: 1.5, pan: p, rev: 0.3 }); });
  golpe11(x, y, { col: ORO11, f: 0.6 + 1.6 * f, z: 0.8, ang: Math.atan2(uy, ux), para: 0, tiembla: 0, grieta: f > 0.9 && !prof });
  if (prof && f > 0.95 && G.t - (c.lblT || -9) > 0.5) dice11(c, m, 'passed on down the line', ORO11);      // en cadena, solo se dice cuando pasa todo, como en el péndulo de Newton
  return v1;
}
reg11('elastico', {
  n: 'Elastic Collision', c: 'Elastic', d: 'You charge as a billiard ball. Your momentum passes on', corto: 'Charge and hand your momentum to what you hit',
  ficha: 'You charge like a billiard ball. Hit something your mass and you stop dead while it flies. Lighter things you plough through. Heavy things bounce you back.',
  fis: 'In an elastic collision momentum and energy are both kept. Equal masses swap speeds, like a Newton cradle. A light ball bounces off a heavy one.',
  lic: 'You hit with the mass of one proton, not of a person.',
  rar: 1, cd: 7, acc: 2, radio: { q: 'varela', l: 'Same mass and you stop dead while it flies. Lighter, you plough through. | Heavier, you bounce. Billiards, {n}.' },
  usa(J, E) {
    const A = apunta11(J, E, 10), L = pared9(J.x, J.y, A.ux, A.uy); if (L < 1.5) { texto(J.x, J.y + 2.4, 'against the wall', GRIS); SON.nopuede(J.x, J.y); return false; }
    J.inv = Math.max(J.inv, PREP_EL + T_EL + 0.1);
    son9(S => { const p = S.pan(J.x, J.y); S.tono({ f: [120, 260], dur: PREP_EL, tipo: 'square', vol: 0.05, lp: [400, 1600], pan: p }); S.ruido({ dur: PREP_EL + 0.35, vol: 0.2, f: [500, 3000, 600], q: 1.2, at: PREP_EL, pan: p }); });
    return { ux: A.ux, uy: A.uy, v: V_EL, x: J.x, y: J.y, fase: 0, ida: 0, ya: new Set(), ev: [], gh: [], fin: 0, tPar: 0 };
  },
  paso(c, dt) {
    const J = G.J, ed = G.t - c.t0;
    if (ed < PREP_EL) { J.vx = J.vy = 0; J.x = c.x; J.y = c.y; }
    else if (!c.fin) {
      c.ida += dt; const nx = J.x + c.ux * c.v * dt, ny = J.y + c.uy * c.v * dt; J.vx = J.vy = 0;
      if (nx < -LIM.x + 0.5 || nx > LIM.x - 0.5 || ny < LIM.y0 + 0.5 || ny > LIM.y1 - 0.5) { c.fin = G.t; tiembla(2.5); efecto({ k: 'onda', x: J.x, y: J.y, z: 0.6, r0: 6, r1: 40, dur: 0.3, col: GRIS, gr: 3 }); SON9.patada(J.x, J.y); }
      else { J.x = nx; J.y = ny; if (c.gh.length === 0 || G.t - c.gh[c.gh.length - 1].t > 0.035) c.gh.push({ x: J.x, y: J.y, t: G.t });
        if (azarV() < 0.6) resto11(J.x - c.ux * 0.6, J.y - c.uy * 0.6, 0.05, -c.ux * entV(1, 4) + entV(-2, 2), -c.uy * entV(1, 4) + entV(-2, 2), entV(1, 3), [0.8, 0.8, 0.9], [0.3, 0.3, 0.4], 0.6, 1.2, 0.3);      // el polvo que levantas
        for (const m of G.mon) { if (!vivo11(m) || c.ya.has(m.id)) continue; if (Math.hypot(m.x - J.x, m.y - J.y) > R9(m) + 0.75) continue; c.ya.add(m.id);
          if (masa11(m) === 0) { texto(m.x, m.y + 2, 'nothing to hit', GRIS); continue; }      // el neutrino no tiene con qué chocar contigo
          const v1 = choque11(c, m, c.v, c.ux, c.uy, 1, 0, J.x, J.y), pct = Math.round(4 * masa11(m) / ((1 + masa11(m)) * (1 + masa11(m))) * 100); c.tPar = G.t;
          if (Math.abs(v1) < 2.5) { c.fin = G.t; dice11(c, m, 'same mass. You stop, it takes it all', ORO11); break; }
          if (v1 < 0) { c.ux = -c.ux; c.uy = -c.uy; c.v = Math.min(V_EL, -v1); c.ida = Math.max(c.ida, T_EL - 0.28); dice11(c, m, 'heavier. You bounce back', ROJO11); break; }
          dice11(c, m, 'lighter. It takes ' + Math.max(1, pct) + '%, you go on', ORO11); c.v = v1; }
        if (c.ida >= T_EL || c.v < 2.5) c.fin = G.t; }
      if (c.fin) { J.inv = Math.max(J.inv, 0.25); efecto({ k: 'onda', x: J.x, y: J.y, z: 0.1, r0: 4, r1: 30, dur: 0.3, col: ORO11, gr: 2 }); }
    }
    // lo que sale disparado: frena por rozamiento y choca con lo siguiente, en cadena
    for (const m of G.mon) { const f = m.fl11; if (!f || f.c !== c) continue; if (m.muerto) { m.fl11 = null; continue; }
      const e = G.t - f.t0, k = Math.exp(-3.2 * e), vx = f.vx * k, vy = f.vy * k, sp = Math.hypot(vx, vy); m.x = clamp(m.x + vx * dt, -LIM.x + 0.6, LIM.x - 0.6); m.y = clamp(m.y + vy * dt, LIM.y0 + 0.6, LIM.y1 - 0.6); m.kx = m.ky = 0; m.atur = Math.max(m.atur || 0, 0.2);
      if (azarV() < 0.5) resto11(m.x, m.y, 0.05, -vx * 0.15 + entV(-1, 1), -vy * 0.15 + entV(-1, 1), entV(1, 2.5), [1, 0.9, 0.7], [0.4, 0.3, 0.2], 0.5, 1.2, 0.3);
      if (sp < 3 || e > 1.2) { m.fl11 = null; continue; }
      if (f.prof <= 3) for (const o of G.mon) { if (o === m || !vivo11(o) || o.fl11 || masa11(o) === 0) continue; if (Math.hypot(o.x - m.x, o.y - m.y) > R9(o) + R9(m) + 0.15) continue;
        const ux = vx / sp, uy = vy / sp, v1 = choque11(c, o, sp, ux, uy, masa11(m), f.prof, (o.x + m.x) / 2, (o.y + m.y) / 2); f.vx = ux * v1 / k; f.vy = uy * v1 / k; break; } }
    return !c.fin || G.t - c.fin < 1.4 || G.mon.some(m => m.fl11 && m.fl11.c === c);
  },
  pinta(c, t, dtR, P3) {
    const J = G.J, ed = t - c.t0; if (c.lbl && t - c.lblT < 1.1) rotulo9('el' + c.t0, c.lbl.x, c.lbl.y, c.lbl.txt, c.lbl.col);
    // la preparación: la flecha del momento que vas a llevar, en el suelo, que se carga
    if (ed < PREP_EL + 0.1) { const u = clamp(ed / PREP_EL, 0, 1), k = ed < PREP_EL ? 1 : 1 - (ed - PREP_EL) / 0.1, a = P3(c.x + c.ux * 0.9, c.y + c.uy * 0.9, 0.05), b = P3(c.x + c.ux * (1.6 + 3.4 * u), c.y + c.uy * (1.6 + 3.4 * u), 0.05);
      flecha11(a[0], a[1], b[0], b[1], 5 + 3 * u, ORO11, k); const g = P3(c.x, c.y, 0.05); PIN.anillo(g[0], g[1], 20 - 10 * u, 3, ORO11, k); ktxMundo('p = mv', b[0] + 10, b[1] - 12, k); }
    // el cuerpo en marcha: copias que se quedan, una bola dorada en los pies y la luz que lleva
    for (const g of c.gh) { const u = clamp((t - g.t) / 0.3, 0, 1); if (u >= 1) continue; const a = P3(g.x, g.y, 0.9); PIN.mancha(a[0], a[1], 14, 22, ORO11, 0.35 * (1 - u), 1.5); }
    if (ed >= PREP_EL && !c.fin) { const a = P3(J.x, J.y, 0.9), s = P3(J.x, J.y, 0); PIN.mancha(a[0], a[1], 22, 26, [1, 0.85, 0.45], 0.55, 1.6); PIN.disco(s[0], s[1], 14, ORO11, 0.35); PIN.anillo(s[0], s[1], 16, 2.5, BLANCO, 0.7); foco(a[0] + CX, a[1] + CY, 36, ORO11, 1.6, 0.8);
      const sx = c.ux, sy = -c.uy * M.SE, l = Math.hypot(sx, sy) || 1; flecha11(a[0] + sx / l * 10, a[1] + sy / l * 10, a[0] + sx / l * (24 + c.v), a[1] + sy / l * (24 + c.v), 6, ORO11, 0.8); }
    // cada choque: la estrella, la marca en el suelo y el diagrama de los dos momentos de salida
    for (const e of c.ev) { const u = (t - e.t) / 0.9; if (u < 0 || u > 1) continue; const k = 1 - u, p = P3(e.x, e.y, 0.8), g = P3(e.x, e.y, 0.02), sx = e.ux, sy = -e.uy * M.SE, l = Math.hypot(sx, sy) || 1, vx = sx / l, vy = sy / l;
      if (u < 0.25) { const w = 1 - u / 0.25; PIN.mancha(p[0], p[1], 40 * w + 10, 40 * w + 10, BLANCO, w, 1.3); for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.4; PIN.linea(p[0] - Math.cos(a) * 30 * w, p[1] - Math.sin(a) * 22 * w, p[0] + Math.cos(a) * 30 * w, p[1] + Math.sin(a) * 22 * w, i % 2 ? 3 : 5, ORO11, w, 3); } }
      PIN.disco(g[0], g[1], 18 * (0.5 + e.f), [1, 0.55, 0.2], 0.3 * k); PIN.anillo(g[0], g[1], 10 + 30 * u, 3, ORO11, 0.8 * k);
      const s = Math.min(1, u * 4), L2 = (14 + e.v2 * 2.2) * s, L1 = (14 + Math.abs(e.v1) * 2.2) * s;
      if (e.v2 > 0.5) flecha11(p[0], p[1] - 16, p[0] + vx * L2, p[1] - 16 + vy * L2, 7, ORO11, k);
      if (!e.prof) { const sg = e.v1 >= 0 ? 1 : -1; if (Math.abs(e.v1) > 1) flecha11(p[0], p[1] + 10, p[0] + vx * sg * L1, p[1] + 10 + vy * sg * L1, 6, sg > 0 ? [0.6, 0.85, 1] : ROJO11, k); }
      foco(p[0] + CX, p[1] + CY, 40, ORO11, 1.8 * k, 0.8 * k); }
    // lo que vuela: halo dorado y estela
    for (const m of G.mon) { if (!m.fl11 || m.fl11.c !== c || m.muerto) continue; const a = P3(m.x, m.y, 0.8), s = P3(m.x - m.fl11.vx * 0.04, m.y - m.fl11.vy * 0.04, 0.8); PIN.linea(s[0], s[1], a[0], a[1], 14, ORO11, 0.35, 1.4); PIN.mancha(a[0], a[1], 18, 18, ORO11, 0.4, 1.6); }
  },
  icono(q) { base9(q); q.strokeStyle = '#ffd36a'; q.lineWidth = 3; q.beginPath(); q.moveTo(4, 30); q.lineTo(16, 30); q.stroke(); ic9(q, circ9(22, 30, 8), '#ffc24a', '#b5761a', '#fff1c0'); ic9(q, circ9(38, 30, 8), '#d9dde6', '#8a92a2', '#ffffff'); brilla9(q, 30, 30, 10, 'rgba(255,240,180,0.9)'); q.strokeStyle = '#ffd36a'; q.lineWidth = 3; q.beginPath(); q.moveTo(47, 30); q.lineTo(54, 30); q.moveTo(50, 26); q.lineTo(54, 30); q.lineTo(50, 34); q.stroke(); },
});
