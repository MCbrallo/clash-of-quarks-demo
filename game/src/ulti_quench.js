'use strict';
// Quench.
// Ocho imanes superconductores salen del suelo en anillo alrededor del físico. Por dentro corre la corriente sin resistencia, a 1,9 kelvin.
// Uno se calienta una décima de grado, deja de ser superconductor y su energía se vuelve calor. La transición corre por el anillo de imán en imán.
// El helio líquido hierve de golpe, revienta hacia fuera en una nube criogénica que empuja, hiela y deja escarcha en el suelo.
// Física: el incidente del LHC del 19 de septiembre de 2008. Una soldadura mala, un quench, seis toneladas de helio fuera y imanes movidos de su sitio.
// Licencia de juego: el helio a 4 K no congela un monstruo en un instante, y en la sala no hay vacío ni cuidado que valga.
const QU = { N: 8, R: 4.4, BLAST: 11.5, T: { sube: 0.45, q0: 0.6, q1: 1.05, onda: 0.75, fin: 3.7 }, col: [0.72, 0.94, 1], hielo: [0.82, 0.97, 1], azul: [0.18, 0.42, 1], calor: [1, 0.55, 0.18] };
// cuándo pierde la superconductividad el imán i. Empieza en el que mira hacia donde apuntas y corre por los dos lados
const quT = (i) => QU.T.q0 + (QU.T.q1 - QU.T.q0 - 0.08) * Math.min(i, QU.N - i) / (QU.N / 2);
function quImanes(U, e) { const L = [], sube = u11Sale(e / QU.T.sube);
  for (let i = 0; i < QU.N; i++) { const a = U.a0 + i * 6.2832 / QU.N, bo = e >= QU.T.q1 ? Math.min(1, (e - QU.T.q1) / 0.25) : 0, sal = bo * (0.45 + 0.25 * h1(i, U.sem)), z = -0.9 + 1.6 * sube + bo * 0.9 * Math.sin(Math.min(1, (e - QU.T.q1) / 0.5) * Math.PI) * (0.6 + 0.4 * h1(i, U.sem + 3));
    const r = QU.R + sal, gi = bo * (h1(i, U.sem + 7) - 0.5) * 0.5, a0 = a - 0.25 + gi, a1 = a + 0.25 + gi;      // al reventar, cada imán sale despedido y se tuerce, como en 2008
    L.push({ i, a, x0: U.x + Math.cos(a0) * r, y0: U.y + Math.sin(a0) * r, x1: U.x + Math.cos(a1) * r, y1: U.y + Math.sin(a1) * r, z: Math.max(0.05, z), tq: quT(i) }); }
  return L; }
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'quench', rango: 2, n: 'Quench', nc: 'Quench', col: QU.col, lema: 'A magnet warms up and loses its cooling',
  ficha: ['CERN magnets carry current with no loss at 1.9 degrees above absolute zero. If one warms up slightly, all its stored energy turns to heat.', 'On 19 September 2008 a bad joint between two magnets did it at 9,000 amps. Helium burst into the tunnel.'],      
  lic: 'Real helium does not freeze a monster. Here it does, for a couple of seconds.',
  radio: { quien: 'Souto', l: ['Supercold magnets. Current flows with no loss, as long as they stay at 1.9 kelvin.', 'One warms up and the helium boils out all at once. Duck.'] },
  icono(ctx, x, y, s) { if (typeof ob15Icono === 'function' && ob15Icono(ctx, 'quench', x, y, s)) return;      
    const k = s / 32; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#06143a'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.2832); ctx.fill();
    for (let i = 0; i < 8; i++) { const a = i * 0.785 + 0.39; ctx.save(); ctx.rotate(a); ctx.fillStyle = i === 0 ? '#ff9a3a' : '#2f6bff'; ctx.fillRect(9, -3.5, 5, 7); ctx.fillStyle = i === 0 ? '#ffe0a0' : '#9cc4ff'; ctx.fillRect(9, -3.5, 5, 2); ctx.restore(); }
    ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * 1.047); ctx.beginPath(); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.moveTo(4, -2); ctx.lineTo(6, 0); ctx.lineTo(4, 2); ctx.moveTo(-4, -2); ctx.lineTo(-6, 0); ctx.lineTo(-4, 2); ctx.stroke(); ctx.restore(); }
    ctx.fillStyle = '#ffffff'; ctx.fillRect(-1.5, -1.5, 3, 3); ctx.restore(); },
  motivo(ctx, dx, cy, h, tr) { const x0 = dx + VW - 170; ctx.save(); for (let i = 0; i < 8; i++) { const a = i * 0.785 + tr * 0.6, px = x0 + Math.cos(a) * 64, py = cy + Math.sin(a) * 24; ctx.fillStyle = i === Math.floor(tr * 10) % 8 ? 'rgba(255,160,60,0.9)' : 'rgba(80,140,255,0.7)'; ctx.fillRect(Math.round(px) - 9, Math.round(py) - 4, 18, 8); }
    for (let i = 0; i < 26; i++) { const a = h1(i, 2) * 6.283, r = 20 + ((tr * 120 + h1(i, 3) * 90) % 90); ctx.fillStyle = 'rgba(230,250,255,' + (0.5 * (1 - r / 110)).toFixed(2) + ')'; ctx.fillRect(Math.round(x0 + Math.cos(a) * r * 1.6), Math.round(cy + Math.sin(a) * r * 0.45), 3, 3); } ctx.restore(); },
  pintaUI(U, ctx, tr) { if (typeof ukUI === 'function') ukUI(U, this, ctx, tr); },
  usa(J) { const x = clamp(J.x, -LIM.x + 2, LIM.x - 2), y = clamp(J.y, LIM.y0 + 2, LIM.y1 - 2), a0 = Math.atan2(J.fy, J.fx);
    G.parada = Math.max(G.parada || 0, 0.55); J.inv = Math.max(J.inv, 1.3);
    u11Son(S => { S.tono({ f: [70, 140, 420, 900], dur: 1.1, tipo: 'sawtooth', vol: 0.08, lp: [400, 4200], at: 0.3, sos: 0.9, rev: 0.4 }); S.tono({ f: [1200, 2400], dur: 1.0, tipo: 'sine', vol: 0.03, vib: [9, 30], at: 0.5 }); S.ruido({ dur: 0.9, vol: 0.12, f: [800, 3000], buf: 'rosa', at: 0.6, q: 2 }); });
    return { uk: true, x, y, a0, e: 0, sem: Math.floor(azar() * 1000), hechos: {}, gol: {}, hielo: {}, front: 0, aNeutrino: false, capJefe: 0.12 }; },
  paso(U, dt) { U.e += dt; const e = U.e, T = QU.T, J = G.J;
    // la transición corre por el anillo. Cada imán que se pasa al lado normal cruje
    for (let i = 0; i < QU.N; i++) if (e >= quT(i) && !U.hechos['q' + i]) { U.hechos['q' + i] = true; tiembla(1.5 + 0.4 * i); const a = U.a0 + i * 6.2832 / QU.N;
      if (i === 0) texto(U.x + Math.cos(a) * QU.R, U.y + Math.sin(a) * QU.R + 1.6, 'the magnet warms up', QU.calor);
      u11Son(S => { S.ruido({ dur: 0.09, vol: 0.35, f: [5000, 1200], tipo: 'highpass', pan: S.pan(U.x, U.y) }); S.tono({ f: [300 + 60 * i, 120], dur: 0.25, tipo: 'square', vol: 0.05 }); }); }
    // revienta. El helio sale hacia fuera en una sola onda
    if (e >= T.q1 && !U.hechos.boom) { U.hechos.boom = true; G.parada = Math.max(G.parada || 0, 0.11); tiembla(10); G.destello = Math.max(G.destello, 0.3); J.inv = Math.max(J.inv, 0.6);
      u11Son(S => { S.tono({ f: [90, 24], dur: 1.4, vol: 0.9 }); S.ruido({ dur: 2.6, vol: 0.55, f: [6000, 2500, 300], buf: 'blanco', sos: 0.4, rev: 0.6 }); S.ruido({ dur: 0.02, vol: 0.9, f: [9000, 6000], tipo: 'highpass' });
        for (let k = 0; k < 10; k++) { const f = 2400 + Math.random() * 5000; S.tono({ f: [f, f * 0.98], dur: 0.2 + Math.random() * 0.5, vol: 0.03, ret: 0.05 + Math.random() * 0.6, rev: 0.9 }); } }); }      // el silbido del gas y el cristal que canta de frío
    if (e >= T.q1 && e < T.q1 + T.onda + 0.05) { const f0 = U.front; U.front = 1.2 + (QU.BLAST - 1.2) * u11Sale((e - T.q1) / T.onda);
      for (const m of G.mon) { if (!u11Vivo(m) || U.gol[m.id]) continue; const dx = m.x - U.x, dy = m.y - U.y, d = Math.hypot(dx, dy) || 0.01; if (d > U.front + u11R(m)) continue; U.gol[m.id] = 1; if (u11Pasa(U, m)) { u11Dana(U, m, 1); continue; }      /* El helio no empuja lo que solo siente la débil */
        const k = 1 - 0.45 * clamp(d / QU.BLAST, 0, 1); u11Dana(U, m, 95 * k, QU.hielo); if (m.muerto) continue; u11Empuja(m, dx / d, dy / d, 22 * k);
        if (m.t === 'neutrino') continue; if (u11Jefe(m)) { if (typeof frena9 === 'function') frena9(m, 0.45, 2.2); u11Tinte(m, [0.5, 0.78, 1, 0.3], G.t + 2.2); continue; }
        const s = 2.5 * k; u11Corta(m); m.atur = Math.max(m.atur || 0, s); U.hielo[m.id] = G.t + s; u11Tinte(m, [0.5, 0.78, 1, 0.38], G.t + s); } }
    // la niebla fría que queda frena lo que entra
    if (e > T.q1 + T.onda && e < T.fin - 0.8 && typeof frena9 === 'function') for (const m of G.mon) { if (!u11Vivo(m) || u11Pasa(U, m)) continue; if (Math.hypot(m.x - U.x, m.y - U.y) < QU.BLAST * 0.8) frena9(m, 0.55, 0.3); }
    return e < T.fin; },
  pinta(U, t, dtR) { const e = U.e, T = QU.T, V = U.v || (U.v = { p: [], cr: [], nubes: [], hechoB: false, hechoT: {}, rot: {} }), C = u11S(U.x, U.y), PX = M.PXM, SE = M.SE, ims = quImanes(U, e), boom = e >= T.q1, eb = e - T.q1;
    const fin = clamp((T.fin - e) / 0.9, 0, 1);
    // ----- el aviso en el suelo: el disco del alcance, la escarcha que avanza y el anillo de imanes -----
    if (!boom) { const k = clamp(e / T.q1, 0, 1), late = 0.6 + 0.4 * Math.pow(Math.sin(k * k * 40), 2);
      PIN.sombra(C[0], C[1], QU.BLAST * PX, QU.BLAST * PX * SE, 0.18 * k); PIN.disco(C[0], C[1], QU.BLAST * PX, QU.azul, 0.05 + 0.06 * k);
      PIN.anillo(C[0], C[1], QU.BLAST * PX, 3, QU.col, (0.35 + 0.45 * k) * late, true); PIN.anillo(C[0], C[1], (QU.R + (QU.BLAST - QU.R) * k * k) * PX, 4, QU.col, 0.4 * k); PIN.disco(C[0], C[1], (QU.R + (QU.BLAST - QU.R) * k * k) * PX, QU.col, 0.06 * k);      // la escarcha que avanza, un relleno que crece hasta el borde
      for (let q = 0; q < 3; q++) { const u = ((e * 1.6 + q / 3) % 1); PIN.anillo(C[0], C[1], QU.BLAST * PX * (1 - u * 0.8), 2, QU.col, 0.35 * u * k); } }      // aros que se cierran hacia el anillo, como el frío que se concentra
    // ----- los imanes: tubos azules de criostato con la corriente corriendo dentro -----
    for (const I of ims) { const a = u11S(I.x0, I.y0, I.z), b = u11S(I.x1, I.y1, I.z), g0 = u11S(I.x0, I.y0, 0), g1 = u11S(I.x1, I.y1, 0), q = e - I.tq, quen = q >= 0, calor = quen ? clamp(1 - Math.max(0, eb) / 1.4, 0, 1) : 0, al = clamp(e / 0.2, 0, 1) * (boom ? Math.max(0.25, fin) : 1);
      PIN.sombra((g0[0] + g1[0]) / 2, (g0[1] + g1[1]) / 2 + 2, Math.hypot(g1[0] - g0[0], g1[1] - g0[1]) / 2 + 8, 7, 0.55 * al);
      const col = quen && calor > 0 ? mezcla(QU.azul, QU.calor, Math.min(1, q / 0.12) * calor) : boom ? [0.32, 0.4, 0.6] : QU.azul, n = 8;
      for (const u of [0.18, 0.82]) { const x = g0[0] + (g1[0] - g0[0]) * u, y = g0[1] + (g1[1] - g0[1]) * u, xt = a[0] + (b[0] - a[0]) * u, yt = a[1] + (b[1] - a[1]) * u; if (yt < y - 3) PIN.linea(x, y, xt, yt + 6, 4, [0.45, 0.5, 0.62], 0.7 * al, 1.2); }      // las dos patas que lo sujetan al suelo
      for (let s = 0; s <= n; s++) { const u = s / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; PIN.sombra(x, y, 12, 10, 0.5 * al); }
      for (let s = 0; s <= n; s++) { const u = s / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; PIN.mancha(x, y, 12, 10, col, 0.95 * al, 0.28); PIN.mancha(x, y + 4, 9, 4, mezcla(col, [0, 0, 0.2], 0.5), 0.6 * al, 0.6); }      // el criostato, un tubo gordo y macizo
      PIN.linea(a[0], a[1] - 6, b[0], b[1] - 6, 3, quen && calor > 0 ? [1, 0.92, 0.7] : [0.7, 0.86, 1], 0.85 * al, 1.4);      // el brillo de arriba
      for (const p of [a, b]) { PIN.mancha(p[0], p[1], 7, 11, quen && calor > 0 ? [1, 0.8, 0.5] : [0.55, 0.7, 1], 0.95 * al, 0.4); PIN.anillo(p[0], p[1], 5, 1.5, [0.85, 0.92, 1], 0.6 * al); }      // las tapas con su brida
      if (!quen) { for (let k = 0; k < 3; k++) { const u = ((t * (2.5 + 5 * e) + k / 3 + I.i * 0.13) % 1), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; PIN.mancha(x, y - 1, 5, 5, [0.6, 1, 1], 0.9 * al, 1.4); PIN.punto(x - 1, y - 2, BLANCO, al, 2); } }      // la corriente que no pierde nada
      else if (calor > 0) { foco((a[0] + b[0]) / 2 + CX, (a[1] + b[1]) / 2 + CY, 30, QU.calor, 1.4 * calor, 0.5 * calor); PIN.mancha((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 26, 18, QU.calor, 0.4 * calor, 1.5);
        if (dtR > 0 && azarV() < dtR * 40 * calor) { const u = azarV(); u11Chispa(V.p, { x: I.x0 + (I.x1 - I.x0) * u, y: I.y0 + (I.y1 - I.y0) * u, z: I.z + 0.3, vx: entV(-3, 3), vy: entV(-3, 3), vz: entV(3, 7), v: entV(0.4, 0.8), c0: [1, 0.95, 0.7], c1: QU.calor, tam: 1 }); } }
      if (boom && eb < 2.6) { for (let k = 0; k < 2; k++) { const u = h1(I.i * 7 + k, 3), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; PIN.mancha(x, y - 3, 7, 4, [0.9, 0.97, 1], 0.6 * fin, 0.9); } } }      // la escarcha que se queda por fuera del tubo
    // ----- la nube criogénica -----
    if (boom) { const F = U.front * PX, eo = clamp(eb / T.onda, 0, 1);
      if (!V.hechoB) { V.hechoB = true;
        for (const I of ims) { const ux = Math.cos(I.a), uy = Math.sin(I.a); for (let k = 0; k < 14; k++) { const v = entV(6, 18), a2 = I.a + entV(-0.5, 0.5); u11Chispa(V.p, { x: (I.x0 + I.x1) / 2, y: (I.y0 + I.y1) / 2, z: I.z + 0.4, vx: Math.cos(a2) * v, vy: Math.sin(a2) * v, vz: entV(2, 9), g: 22, v: entV(0.7, 1.6), c0: BLANCO, c1: QU.col, tam: azarV() < 0.3 ? 3 : 2, glow: azarV() < 0.3 ? 5 : 0 }); }
          for (let k = 0; k < 7; k++) V.nubes.push({ a: I.a + entV(-0.35, 0.35), r0: QU.R + entV(-0.5, 0.5), v: entV(5, 11), s: entV(14, 26), sem: azarV() * 9 }); }
        for (let k = 0; k < 26; k++) V.nubes.push({ a: azarV() * 6.283, r0: entV(1, 3), v: entV(6, 13), s: entV(18, 34), sem: azarV() * 9 }); }
      // la onda: un frente blanco grueso, y detrás el aro cian
      PIN.sombra(C[0], C[1], Math.min(F, QU.BLAST * PX), Math.min(F, QU.BLAST * PX) * SE, 0.4 * fin);      // dentro de la zona el suelo se apaga: el frío no es luz
      if (eo < 1) { const kf = 1 - eo * 0.7; for (let i = 0; i < 26; i++) { const a = i * 0.2417 + 0.1 * Math.sin(i * 3.1 + eb * 4), w = 1 + 0.12 * Math.sin(eb * 9 + i * 1.7), x = C[0] + Math.cos(a) * F * w, y = C[1] + Math.sin(a) * F * w * SE - 6; PIN.mancha(x, y, 18 + 6 * h1(i, 2), 14, [0.62, 0.84, 1], 0.42 * kf, 0.9); PIN.mancha(x, y - 6, 9, 7, QU.hielo, 0.45 * kf, 1.3); }      // el frente es una pared de niebla con cuerpo
        PIN.anillo(C[0], C[1], F * 1.02, 2, QU.hielo, 0.55 * kf);
        foco(C[0] + CX, C[1] + CY, F * 0.9 + 30, QU.col, 1.8 * (1 - eo), 0.9 * (1 - eo)); }
      if (eb < 0.5) { const k = 1 - eb / 0.5; PIN.mancha(C[0], C[1] - 10, 70 + 80 * eb, 55 + 60 * eb, [0.7, 0.88, 1], 0.55 * k * k, 0.8); }      // el fogonazo blanco del helio que se expande
      // la niebla. Cada bocanada sale con el frente, se frena y se hincha mientras se apaga
      for (const n of V.nubes) { const r = Math.min(QU.BLAST - 0.5, n.r0 + n.v * (1 - Math.exp(-eb * 2.2)) / 2.2), a = n.a + 0.05 * Math.sin(eb * 1.3 + n.sem), p = u11S(U.x + Math.cos(a) * r, U.y + Math.sin(a) * r, 0.5 + 0.4 * Math.sin(n.sem + eb)), s = n.s * (0.7 + 0.6 * clamp(eb / 1.5, 0, 1)) * (1 + 0.08 * Math.sin(eb * 3 + n.sem)), al = 0.3 * clamp(eb / 0.12, 0, 1) * fin;
        PIN.mancha(p[0], p[1], s * 1.3, s * 0.9, [0.6, 0.82, 1], al, 0.9); PIN.mancha(p[0], p[1] + s * 0.25, s * 0.6, s * 0.3, QU.col, al * 0.6, 1.4); }
      foco(C[0] + CX, C[1] + CY, QU.BLAST * PX, [0.5, 0.85, 1], 0.5 * fin, 0.35 * fin);
      // la escarcha del suelo. Flores de hielo de seis brazos que crecen donde pasó el frente
      if (dtR > 0 && eo < 1) for (let k = 0; k < 5; k++) { const a = azarV() * 6.283, r = (U.front - 0.6) * Math.sqrt(0.2 + 0.8 * azarV()); if (V.cr.length < 34) V.cr.push({ x: U.x + Math.cos(a) * r, y: U.y + Math.sin(a) * r, t0: e, s: entV(5, 12), a: azarV() * 1.05 }); }
      for (const c of V.cr) { const p = u11S(c.x, c.y), g = u11Sale((e - c.t0) / 0.35), al = 0.5 * fin, l = c.s * g;
        for (let k = 0; k < 6; k++) { const a = c.a + k * 1.047, ex = Math.cos(a) * l, ey = Math.sin(a) * l * SE; PIN.linea(p[0], p[1], p[0] + ex, p[1] + ey, 1.5, QU.hielo, al, 2); PIN.linea(p[0] + ex * 0.55, p[1] + ey * 0.55, p[0] + ex * 0.55 + Math.cos(a + 0.6) * l * 0.35, p[1] + ey * 0.55 + Math.sin(a + 0.6) * l * 0.35 * SE, 1, QU.hielo, al * 0.7, 1.5); }
        PIN.mancha(p[0], p[1], l * 0.9, l * 0.6, QU.col, 0.25 * al, 1.4); } }
    // ----- lo congelado: una costra de hielo con aristas y al soltarse, se rompe en esquirlas -----
    for (const id in U.hielo) { const m = G.mon.find(q => q.id === +id); const h = U.hielo[id]; if (!m || m.muerto || t >= h) { if (!V.rot[id] && m) { V.rot[id] = true; for (let k = 0; k < 14; k++) u11Chispa(V.p, { x: m.x, y: m.y, z: 0.8, vx: entV(-6, 6), vy: entV(-6, 6), vz: entV(3, 8), g: 24, v: entV(0.5, 1), c0: BLANCO, c1: QU.col, tam: 2 }); u11Son(S => S.ruido({ dur: 0.12, vol: 0.25, f: [6000, 3000], tipo: 'highpass', pan: S.pan(m.x, m.y) })); } continue; }
      const T2 = TIPOS[m.t], p = u11S(m.x, m.y, m.z || 0), hh = T2.alto, w = Math.max(10, T2.rs[0] * 0.9), k = clamp((h - t) / 0.4, 0, 1);
      PIN.mancha(p[0], p[1] - hh * 0.45, w * 1.2, hh * 0.6, [0.45, 0.72, 1], 0.16 * k, 1.2);
      for (let s = 0; s < 6; s++) { const a = -Math.PI / 2 + (h1(+id, s) - 0.5) * 2.4, l = 6 + 10 * h1(+id, s + 9), x0 = p[0] + (h1(+id, s + 3) - 0.5) * w, y0 = p[1] - hh * (0.2 + 0.6 * h1(+id, s + 5)); PIN.linea(x0, y0, x0 + Math.cos(a) * l, y0 + Math.sin(a) * l, 3, [0.6, 0.85, 1], 0.7 * k, 1.5); }
      if (azarV() < dtR * 6) PIN.punto(p[0] + entV(-w, w) * 0.5, p[1] - hh * azarV(), BLANCO, 1, 2); }
    if (dtR > 0) u11Chispas(V.p, dtR); u11PintaChispas(V.p); },
  pintaArriba(U, t) { const ctx0 = UI_CTX, eq = U.e;
    // el termómetro del imán. Superconductor por debajo de unos 9 kelvin. Al pasarlo, resistencia y calor
    if (eq > 0.05 && eq < QU.T.q1 + 0.9) { const al = clamp(eq / 0.15, 0, 1) * clamp((QU.T.q1 + 0.9 - eq) / 0.3, 0, 1), x = 10, y = 96, k = clamp((eq - QU.T.q0 + 0.15) / (QU.T.q1 - QU.T.q0 + 0.15), 0, 1), T = eq < QU.T.q0 - 0.15 ? 1.9 : 1.9 + 7.3 * k + (eq > QU.T.q1 ? 40 * (eq - QU.T.q1) : 0), sc = T < 9.2;
      ctx0.save(); ctx0.globalAlpha = al; ctx0.fillStyle = 'rgba(4,14,44,0.85)'; ctx0.fillRect(x, y, 150, 44); ctx0.fillStyle = sc ? '#5aa8ff' : '#ff9a3a'; ctx0.fillRect(x, y, 2, 44);
      ktx('MAGNET', x + 8, y + 4, 11, '#9cc4ff', 'left', 'Goldman'); ktx(T.toFixed(1) + ' K', x + 142, y + 4, 13, sc ? '#e0fbff' : '#ffd23a', 'right', 'Goldman');
      ktx(sc ? 'superconducting' : 'normal. Resistance', x + 8, y + 22, 12, sc ? '#8cf0ff' : '#ffb070', 'left', 'ChakraB');
      ctx0.fillStyle = '#10204a'; ctx0.fillRect(x + 8, y + 37, 134, 3); ctx0.fillStyle = sc ? '#5aa8ff' : '#ff9a3a'; ctx0.fillRect(x + 8, y + 37, Math.round(134 * clamp(T / 15, 0, 1)), 3); ctx0.fillStyle = '#ffffff'; ctx0.fillRect(x + 8 + Math.round(134 * 9.2 / 15), y + 35, 1, 7); ctx0.restore(); }
    const e = U.e - QU.T.q1; if (e < 0 || e > 2.6) return; const ctx = UI_CTX, k = e < 0.15 ? e / 0.15 : clamp(1 - (e - 0.15) / 2.4, 0, 1);      // escarcha que entra por los bordes de la pantalla
    const g = ctx.createRadialGradient(VW / 2, VH / 2, Math.min(VW, VH) * 0.35, VW / 2, VH / 2, Math.max(VW, VH) * 0.72); g.addColorStop(0, 'rgba(200,240,255,0)'); g.addColorStop(1, 'rgba(210,245,255,' + (0.38 * k).toFixed(3) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
    ctx.fillStyle = 'rgba(240,252,255,' + (0.55 * k).toFixed(3) + ')'; for (let i = 0; i < 60; i++) { const lado = i % 4, u = h1(i, 11), l = 6 + 26 * h1(i, 12) * k, x = lado === 0 ? u * VW : lado === 1 ? VW - 2 : lado === 2 ? u * VW : 0, y = lado === 0 ? 0 : lado === 1 ? u * VH : lado === 2 ? VH - 2 : u * VH;
      if (lado % 2 === 0) ctx.fillRect(Math.round(x), lado === 0 ? 0 : Math.round(VH - l), 2, Math.round(l)); else ctx.fillRect(lado === 1 ? Math.round(VW - l) : 0, Math.round(y), Math.round(l), 2); } },
});
