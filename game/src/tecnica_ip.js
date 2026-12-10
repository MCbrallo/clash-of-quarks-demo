'use strict';
// T14. Punto de interacción. Los choques de la máquina solo pasan donde se cruzan los dos haces, y unos imanes mueven ese cruce.
// Aquí quien juega mueve el próximo choque a donde apunta. Es el choque de verdad del juego, con sus haces y su aviso: los haces te siguen haciendo daño.
// Lo que trae de nuevo es que su estallido y sus restos también golpean a los monstruos (licencia, en la ficha). Y del choque nacen partículas nuevas, que son datos.
reg11('ip', {
  n: 'Interaction Point', c: 'IP', d: 'Moves the next collision to where you aim', corto: 'Steer the machine collision onto your enemies',
  ficha: 'Steers the machine\'s next collision to where you aim. It hurts everything there with charge or quarks, and new particles are born from it. The beams still hurt you.',
  fis: 'Collisions happen only where the two beams cross. Magnets steer that crossing into the middle of each detector, a spot thinner than a hair.',
  lic: 'In the game a collision\'s debris usually only hurts you. With this technique it hurts monsters too.',
  rar: 2, cd: 14, acc: 4, radio: { q: 'varela', l: 'You just moved the collision point. At CERN that takes a whole control room. | Mind the beams, {n}.' },
  usa(J, E) {
    if (G.calma > 0 || G.eleccion) { texto(J.x, J.y + 2.4, 'the beam is off', GRIS); SON.nopuede(J.x, J.y); return false; }
    const A = apunta11(J, E, 14), x = clamp(A.x, -21, 21), y = clamp(A.y, -10, 10); programaChoque(x, y); const ch = G.choques[G.choques.length - 1];
    G.sigChoque = Math.max(G.sigChoque, 0) + 3;      // es el choque que tocaba, movido. El siguiente se retrasa
    const haces = G.haces.filter(h => h.choque === ch);
    // tú diriges los haces: si alguno iba a pasar por encima de ti, se gira hasta que no
    for (const h of haces) for (let k = 0; k < 10 && distSeg(J.x, J.y, h.x0, h.y0, h.x1, h.y1) < 3.2; k++) { const a = Math.atan2(h.y1 - h.y0, h.x1 - h.x0) + (k % 2 ? -1 : 1) * (0.45 + 0.2 * k), b = borde(x, y, a); h.x0 = b[0]; h.y0 = b[1]; }
    son9(S => { const p = S.pan(x, y); for (let i = 0; i < 4; i++) S.tono({ f: [700 + i * 180, 900 + i * 180], dur: 0.12, tipo: 'square', vol: 0.03, ret: i * 0.09, pan: p }); S.tono({ f: [60, 220], dur: 1.1, tipo: 'sawtooth', vol: 0.04, lp: [300, 2000], at: 0.9, sos: 0.95, pan: p }); });
    efecto({ k: 'onda', x, y, z: 0.05, r0: 90, r1: 12, dur: 0.5, col: [0.6, 0.9, 1], gr: 3 });
    return { x, y, ch, haces, boom: 0, ya: new Set(), ev: [] };
  },
  paso(c, dt) {
    const ch = c.ch;
    if (!c.boom && ch && ch.hecho) { c.boom = G.t; const x = ch.x, y = ch.y; G.parada = Math.max(G.parada, 0.09); tiembla(5); G.destello = Math.max(G.destello, 0.35); grieta11(x + 1, y);
      estallido11(x, y, 0.8, 50, [1, 1, 1], [1, 0.45, 0.75], 4, 16, 7, 1.4, 1.8, 0.4); son9(S => { const p = S.pan(x, y); S.tono({ f: [60, 20], dur: 1, vol: 0.6, pan: p }); S.ruido({ dur: 1.2, vol: 0.4, f: [5000, 300], tipo: 'lowpass', pan: p, rev: 0.7 }); });
      for (const m of G.mon) { if (!vivo11(m)) continue; const d = Math.hypot(m.x - x, m.y - y); if (d > 4.2 + R9(m)) continue; c.ya.add(m.id); if (!golpeBruto(m, 75 * (1 - 0.6 * d / 4.2), x, y)) continue; const ux = (m.x - x) / (d || 1), uy = (m.y - y) / (d || 1); m.kx += ux * 12; m.ky += uy * 12; }       }
    // los restos del choque: cada rayo golpea a lo que pilla una vez
    if (c.boom && ch) { const ed = G.t - ch.t0 - 0.02; for (const r of ch.rayos) { if (ed > r.tc + 0.2) continue; const lg = r.largo * Math.min(1, Math.max(0, ed) / r.tc), ux = Math.cos(r.ang), uy = Math.sin(r.ang);
      enLinea9(ch.x, ch.y, ux, uy, lg, 0.5, (m) => { const k = 'r' + m.id + '_' + r.ang.toFixed(2); if (c.ya.has(k)) return; c.ya.add(k); golpeBruto(m, 30, ch.x, ch.y); m.kx += ux * 6; m.ky += uy * 6; c.ev.push({ x: m.x, y: m.y, t: G.t }); }); } }
    return !c.boom || G.t - c.boom < 1.4;
  },
  pinta(c, t, dtR, P3) {
    const ch = c.ch; if (!ch) return; const x = ch.x, y = ch.y, ed = t - c.t0, av = TIEMPOS.choque.aviso, u = clamp(ed / av, 0, 1), g = P3(x, y, 0.03);
    if (!c.boom) {
      // la retícula: anillos que se aprietan, como el haz que se enfoca en el punto (β*), y cuatro brazos gruesos
      for (let i = 0; i < 4; i++) { const r = (60 - i * 12) * (1 - u * 0.8) + 6, ph = (t * 3 + i * 0.25) % 1; PIN.anillo(g[0], g[1], r, 3 - i * 0.4, i % 2 ? [0.6, 0.9, 1] : BLANCO, (0.4 + 0.5 * u) * (1 - ph * 0.3)); PIN.anilloVivo(g[0], g[1], r, 2.2 - i * 0.3, [0.6, 0.9, 1], 0.3 * (0.4 + 0.5 * u)); } PIN.disco(g[0], g[1], (60 * (1 - u * 0.8) + 6), [0.35, 0.6, 1], 0.08 + 0.1 * u);      /* D999d: el embudo tiene suelo de luz, no solo aros finos */
      for (let i = 0; i < 4; i++) { const a = i * 1.5708 + t * 0.6, r0 = 18 + 30 * (1 - u), r1 = r0 + 14; PIN.linea(g[0] + Math.cos(a) * r0, g[1] + Math.sin(a) * r0 * M.SE, g[0] + Math.cos(a) * r1, g[1] + Math.sin(a) * r1 * M.SE, 5, [0.6, 0.9, 1], 0.8, 2.2); }
      PIN.disco(g[0], g[1], 30 * (1 - u * 0.6), [0.5, 0.8, 1], 0.12 + 0.2 * u); PIN.mancha(g[0], g[1] - 4, 10 + 20 * u, 10 + 20 * u, BLANCO, 0.3 + 0.6 * u * u, 1.5); foco(g[0] + CX, g[1] + CY, 40 + 40 * u, [0.6, 0.85, 1], 0.6 + 2 * u * u, 0.6 * u);
      rotulo9('ip' + c.t0, x, y + 2.6, u < 0.5 ? 'steering the beams' : 'squeezing the beams', [0.7, 0.9, 1]);
      // los imanes correctores sobre cada haz: bloques que se encienden y una flecha que dobla el haz hacia la marca
      c.haces.forEach((h, j) => { for (const f of [0.35, 0.65]) { const mx = h.x0 + (h.x1 - h.x0) * f, my = h.y0 + (h.y1 - h.y0) * f, a = P3(mx, my, 0.9), b = P3(mx, my, 0.05), L = Math.hypot(h.x1 - h.x0, h.y1 - h.y0) || 1, nx = -(h.y1 - h.y0) / L, ny = (h.x1 - h.x0) / L, on = clamp((ed - f * 0.4) / 0.15, 0, 1), col = j ? [1, 0.4, 0.35] : [0.4, 0.6, 1];
        PIN.sombra(b[0], b[1], 12, 5, 0.4 * on); for (const s of [-1, 1]) { const p = P3(mx + nx * s * 0.7, my + ny * s * 0.7, 0.9); PIN.mancha(p[0], p[1], 9, 12, col, 0.7 * on, 1.5); PIN.linea(p[0], p[1] - 10, p[0], p[1] + 10, 6, col, 0.8 * on, 1.8); }
        PIN.mancha(a[0], a[1], 18, 14, col, 0.3 * on, 1.6); foco(a[0] + CX, a[1] + CY, 24, col, 1.2 * on, 0.4 * on);
        const q0 = P3(mx, my, 1.8), q1 = P3(mx + (h.x1 - h.x0) / L * 1.6, my + (h.y1 - h.y0) / L * 1.6, 1.8); flecha11(q0[0], q0[1], q1[0], q1[1], 3.5, col, on * (0.6 + 0.4 * Math.sin(t * 12))); } });
    } else {
      // después: un frente de choque ancho, la marca al rojo y un destello en cada monstruo alcanzado
      const v = (t - c.boom) / 1.4, k = 1 - v; PIN.anillo(g[0], g[1], 20 + 4.2 * M.PXM * 1.4 * Math.pow(Math.min(1, v * 3), 0.6), 6 * k + 1, [1, 0.6, 0.85], k); PIN.anillo(g[0], g[1], 12 + 4.2 * M.PXM * Math.pow(Math.min(1, v * 2), 0.6), 3, BLANCO, 0.8 * k);
      PIN.disco(g[0], g[1], 4.2 * M.PXM * 0.6, [1, 0.35, 0.6], 0.25 * k); if (v < 0.2) { const w = 1 - v / 0.2; PIN.mancha(g[0], g[1] - 10, 90 * w + 20, 70 * w + 20, BLANCO, w, 1.3); PIN.lente(g[0], g[1] - 10, 70, 10 * w); }
      foco(g[0] + CX, g[1] + CY, 120, [1, 0.6, 0.85], 3 * k, 1.2 * k);
      for (const e of c.ev) { const w = 1 - (t - e.t) / 0.4; if (w <= 0) continue; const p = P3(e.x, e.y, 0.9); PIN.mancha(p[0], p[1], 20 * w + 6, 20 * w + 6, [1, 0.8, 0.95], w, 1.4); PIN.anillo(p[0], p[1], 6 + 20 * (1 - w), 2.5, ROSA, w); }
    }
  },
  icono(q) { base9(q); q.lineCap = 'round'; q.strokeStyle = '#11141a'; q.lineWidth = 6; q.beginPath(); q.moveTo(4, 14); q.lineTo(28, 30); q.lineTo(52, 14); q.stroke(); q.strokeStyle = '#6fa8ff'; q.lineWidth = 3.5; q.beginPath(); q.moveTo(4, 14); q.lineTo(28, 30); q.stroke(); q.strokeStyle = '#ff6a5a'; q.beginPath(); q.moveTo(52, 14); q.lineTo(28, 30); q.stroke(); brilla9(q, 28, 30, 16, 'rgba(255,220,255,0.95)'); punto9(q, 28, 30, 4, '#ffffff'); q.strokeStyle = '#bfe6ff'; q.lineWidth = 2; q.beginPath(); q.ellipse(28, 34, 14, 6, 0, 0, 6.2832); q.stroke(); for (const [x, y] of [[12, 19], [44, 19]]) ic9(q, rect9(x - 3, y - 6, 6, 8), '#59636f', '#3a404c', '#b4c0c9'); },
});
