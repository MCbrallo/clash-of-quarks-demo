'use strict';
// Magnetar Flare.
// Una estrella de neutrones con el campo más fuerte que se conoce aparece donde apuntas. Sus líneas de campo dipolar se abren por la sala
// y arrastran a todo lo que tiene carga hacia los polos, girando en hélice. Lo neutro ni se entera. Luego la corteza se agrieta,
// las líneas se rompen y se vuelven a unir, y sale la llamarada gigante. La cola late con el giro de la estrella.
// Física: SGR 1806-20, 27 de diciembre de 2004. Licencia de juego: el periodo de giro, de 7,56 s, va a 0,55 s.
const MG = { col: [1, 0.32, 0.78], palo: [1, 0.78, 0.95], lila: [0.72, 0.5, 1], Rs: 0.8, z: 1.7, Ls: [2.6, 4.6, 7.4, 11.5], T: { nace: 0.35, campo: 2.15, rompe: 2.55, fin: 4.6 }, pulsos: [2.95, 3.5, 4.05] };
// Un punto de la línea de campo de capa L en el ángulo th desde el eje. r = L sen² th, la forma de un dipolo
function mgP(U, L, side, th, ax) { const r = L * Math.sin(th) ** 2, ux = Math.cos(ax), uy = Math.sin(ax); return [U.x + ux * r * Math.cos(th) - uy * side * r * Math.sin(th), U.y + uy * r * Math.cos(th) + ux * side * r * Math.sin(th), r]; }
const mgZ = (r) => MG.z * Math.exp(-r / 2.6) + 0.12;      // las líneas salen de la estrella, que flota, y caen hacia el suelo al alejarse
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'magnetar', rango: 6, n: 'Magnetar Flare', nc: 'Magnetar', col: MG.col, carga: 1.1, lema: 'Field 10^11 tesla. Charge follows the lines',
  ficha: ['A magnetar is a neutron star with a field a thousand trillion times Earth\'s.', 'In 2004 SGR 1806-20 cracked its crust and outshone every star in the sky for a fifth of a second.'],
  lic: 'Its real spin period is 7.56 s. Here the pulses come every 0.55 s.',
  radio: { quien: 'Varela', l: ['That is a magnetar. Anything with charge has to follow its field lines.', 'Neutral stuff does not care. Now the crust is going to crack.'] },
  icono(ctx, x, y, s) { const r = s * 0.12; ctx.strokeStyle = '#ff52c7'; ctx.lineWidth = Math.max(1, s / 22); for (const k of [0.22, 0.36]) for (const sg of [-1, 1]) { ctx.beginPath(); for (let i = 0; i <= 16; i++) { const th = 0.25 + i / 16 * (Math.PI - 0.5), rr = s * k * 2.2 * Math.sin(th) ** 2; ctx.lineTo(x + rr * Math.cos(th), y + sg * rr * Math.sin(th)); } ctx.stroke(); } ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill(); },
  motivo(ctx, dx, cy, h, tr) { ctx.strokeStyle = 'rgba(255,90,210,0.55)'; ctx.lineWidth = 2; const x0 = dx + VW - 150; for (const k of [0.4, 0.7, 1]) for (const sg of [-1, 1]) { ctx.beginPath(); for (let i = 0; i <= 20; i++) { const th = 0.2 + i / 20 * (Math.PI - 0.4), rr = 60 * k * Math.sin(th) ** 2; ctx.lineTo(x0 + rr * Math.cos(th + tr * 0.8) * 1.8, cy + sg * rr * Math.sin(th) * 0.8); } ctx.stroke(); } ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x0, cy, 5, 0, 6.283); ctx.fill(); },
  usa(J) { const [x, y] = ukMira(J, 6, 4); G.parada = Math.max(G.parada || 0, 0.42); ukInv(MG.T.fin + 0.6);
    ukSon(S => { S.tono({ f: [48, 96], dur: 1.2, tipo: 'sawtooth', vol: 0.12, lp: [300, 1400], trem: 30, at: 0.4, rev: 0.4 }); S.ruido({ dur: 0.5, vol: 0.18, f: [300, 3000], buf: 'crepita', at: 0.3 }); });
    return { uk: true, x, y, e: 0, ax0: Math.atan2(J.fy, J.fx) + Math.PI / 2, cap: {}, hechos: {}, capJefe: 0.1, neutros: 0 }; },
  paso(U, dt) {
    U.e += dt; const e = U.e, T = MG.T, ax = U.ax0 + 0.7 * e, J = G.J; ukInv(0.4);
    if (e >= T.nace && !U.hechos.campo) { U.hechos.campo = true; ukSon(S => { S.tono({ f: [110, 112], dur: 1.9, tipo: 'sawtooth', vol: 0.06, lp: [600, 1800], trem: 50, sos: 0.9, rev: 0.3 }); S.tono({ f: [220, 330], dur: 1.9, tipo: 'square', vol: 0.02, trem: 13, sos: 0.9 }); }); }
    // el campo: lo cargado entra en su línea y corre hacia el polo más cercano dando vueltas. Lo neutro no se mueve
    if (e >= T.nace && e < T.rompe) { const reach = 2 + 14 * ukSuave(ukFase(e, T.nace, T.nace + 0.9)), ux = Math.cos(ax), uy = Math.sin(ax);
      for (const m of ukVivos()) { const dx = m.x - U.x, dy = m.y - U.y, r = Math.hypot(dx, dy) || 0.01; if (r > reach || r > 15) continue;
        if (!ukCarga(m) || ukJefe(m)) { if (!U.cap[m.id] && !ukJefe(m)) { U.cap[m.id] = { neutro: true }; if (U.neutros++ < 2) texto(m.x, m.y + 2, 'no charge, no grip', [0.7, 0.72, 0.8]); } continue; }
        let C = U.cap[m.id]; if (!C) { const a = dx * ux + dy * uy, b = -dx * uy + dy * ux, th = Math.atan2(Math.abs(b), a); C = U.cap[m.id] = { th, L: clamp(r / Math.max(0.06, Math.sin(th) ** 2), 2.4, 16), side: b < 0 ? -1 : 1, q: Math.sign(ukQ(m)) || 1, ph: azar() * 6.283, polo: false }; }
        if (C.neutro) continue; const th0 = Math.asin(Math.sqrt(MG.Rs / C.L)), meta = C.th < Math.PI / 2 ? th0 : Math.PI - th0, v = 1.4 * Math.sqrt(6 / C.L);
        if (Math.abs(C.th - meta) > 0.02) C.th += clamp(meta - C.th, -v * dt, v * dt); else C.polo = true;
        const P = mgP(U, C.L, C.side, C.th, ax), g = 0.45 * Math.min(1, P[2] / 2), w = 10 * C.q * (C.L < 5 ? 1.4 : 1);      // giro de Larmor: el positivo a un lado y el negativo al otro
        ukPon(m, P[0] + Math.cos(e * w + C.ph) * g, P[1] + Math.sin(e * w + C.ph) * g * 0.7); ukSujeta(m, 0.25); m.z = Math.min(m.z || 0, 0.6);
        ukDana(U, m, (C.polo ? 42 : 16) * dt, MG.col); } }
    // la corteza se agrieta: tiembla cada vez más
    if (e >= T.campo && e < T.rompe) { tiembla(1.5 + 4 * ukFase(e, T.campo, T.rompe)); if (!U.hechos.grieta) { U.hechos.grieta = true; ukSon(S => { S.ruido({ dur: 0.45, vol: 0.45, f: [160, 60], buf: 'rosa', at: 0.3, tipo: 'lowpass' }); S.granos(14, 0.42, 0.25, 1500, 6000); }); } }
    // la llamarada gigante: la luz pega a todo lo que tiene carga, más cerca más fuerte. Lo sujeto sale despedido al soltarse el campo
    if (e >= T.rompe && !U.hechos.flare) { U.hechos.flare = true; ukGolpe(0.15, 10, 1);
      ukSon(S => { S.ruido({ dur: 1.4, vol: 0.6, f: [7000, 200], buf: 'blanco', sos: 0.6, rev: 0.6 }); S.tono({ f: [900, 50], dur: 1.0, tipo: 'sawtooth', vol: 0.22, sucio: true, lp: [5000, 200], rev: 0.5 }); S.tono({ f: [62, 30], dur: 1.2, vol: 0.4 }); if (S.choque) S.choque(U.x, U.y); });
      for (const m of ukVivos()) { const dx = m.x - U.x, dy = m.y - U.y, r = Math.hypot(dx, dy) || 0.01; if (r > 22) continue;
        if (!ukJefe(m)) { m.kx += dx / r * (ukCarga(m) ? 22 : 10); m.ky += dy / r * (ukCarga(m) ? 22 : 10); m.atur = Math.min(m.atur || 0, 0.05); }
        if (ukCarga(m)) ukDana(U, m, 260 * Math.max(0.5, 1 - r / 22), MG.palo);      /* De 210 a 260, que solo toca lo cargado */ } }
    // la cola: la bola de fuego atrapada en la estrella apunta su luz como un faro al girar
    MG.pulsos.forEach((tp, i) => { if (e >= tp && !U.hechos['p' + i]) { U.hechos['p' + i] = true; const fi = ax * 1.0 + i * 2.1; U['fi' + i] = fi; tiembla(4); G.destello = Math.max(G.destello, 0.25);
      ukSon(S => { S.tono({ f: [620, 240], dur: 0.35, tipo: 'square', vol: 0.06, lp: [3000, 600], rev: 0.5 }); S.ruido({ dur: 0.3, vol: 0.22, f: [3000, 600], buf: 'rosa' }); });
      for (const m of ukVivos()) { const dx = m.x - U.x, dy = m.y - U.y, r = Math.hypot(dx, dy) || 0.01, da = Math.abs(((Math.atan2(dy, dx) - fi) % 6.283 + 9.425) % 6.283 - 3.1416); if (r < 20 && da < 0.62 && ukCarga(m)) { ukDana(U, m, 60, MG.col); if (!ukJefe(m)) { m.kx += dx / r * 9; m.ky += dy / r * 9; } } } } });
    return e < T.fin;
  },
  pinta(U, t, dtR) {
    const e = U.e, T = MG.T, ax = U.ax0 + 0.7 * e, rl = ukReal(U), C = MG.col, s = ukS(U.x, U.y, MG.z), sf = ukS(U.x, U.y, 0), fl = e >= T.rompe ? 1 - ukFase(e, T.rompe, T.fin) : 0;
    const nace = ukSuave(clamp(Math.max(e, rl * 0.6) / T.nace, 0, 1)), quake = ukFase(e, T.campo, T.rompe), fin = 1 - ukFase(e, T.fin - 0.5, T.fin);
    PIN.oscuro(0.62, 0.5, 0.75, (e < T.rompe ? 0.5 * nace : 0.5 * (1 - ukFase(e, T.rompe, T.rompe + 0.6))) * fin);      // la sala se apaga y queda en tono violeta. La luz la pone la estrella
    // el suelo bajo la estrella, que se tiñe
    PIN.mancha(sf[0], sf[1], 150, 80, C, 0.32 * nace * fin, 1.4); PIN.mancha(sf[0], sf[1], 50, 26, MG.palo, 0.4 * nace * fin, 1.6);
    foco(s[0] + CX, s[1] + CY, 120 + 80 * fl, C, (1.6 + 2.5 * fl) * nace * fin, 0.9 * fin);
    // las líneas de campo, que crecen desde la estrella y giran con ella. Al romperse se abren y salen hacia fuera
    if (e < T.rompe + 0.9) { const reach = 1 + 16 * ukSuave(ukFase(e, T.nace * 0.5, T.nace + 0.9)), rot = e >= T.rompe ? ukFase(e, T.rompe, T.rompe + 0.9) : 0;
      MG.Ls.forEach((L, li) => { for (const side of [-1, 1]) { const th0 = Math.asin(Math.sqrt(MG.Rs / L)), n = 26, pts = []; const ab = 0.75 + 0.25 * Math.sin(t * 9 + li * 1.7 + side);
        for (let i = 0; i <= n; i++) { const th = th0 + (Math.PI - 2 * th0) * i / n, P = mgP(U, L, side, th, ax); if (P[2] > reach) { pts.push(null); continue; }
          let x = P[0], y = P[1]; const jit = (rot > 0 ? 0 : quake * 0.3) * (h1(li * 31 + i, Math.floor(t * 30)) - 0.5); x += jit; y += jit;
          if (rot > 0) { const half = i < n / 2 ? -1 : 1, k = 1 + 1.8 * rot, cx = U.x + (x - U.x) * k, cy = U.y + (y - U.y) * k, an = half * side * rot * 0.9, ca = Math.cos(an), sa = Math.sin(an); x = U.x + (cx - U.x) * ca - (cy - U.y) * sa; y = U.y + (cx - U.x) * sa + (cy - U.y) * ca; if (Math.abs(i - n / 2) < 2) { pts.push(null); continue; } }
          const q = ukS(x, y, mgZ(P[2]) * (1 - rot)); q[2] = (1 - rot) * (1 - 0.35 * li / MG.Ls.length); pts.push(q); }
        let seg = []; const w = (6.4 - li * 0.85) * (1 + 0.22 * Math.sin(t * 5 + li * 1.3 + side)); for (const q of pts.concat([null])) { if (q) seg.push(q); else { if (seg.length > 1) { ukTubo(seg, w * (1 + 1.6 * rot), li % 2 ? MG.lila : C, ab * (0.85 + 0.6 * quake) * fin, rot > 0 ? false : MG.palo, 1.2); for (let j = 2; j < seg.length - 1; j += 4) { const q = seg[j], gq = ukS(0, 0, 0); PIN.mancha(q[0], q[1] + 10 + li * 4, 26, 9, C, 0.12 * fin * (q[2] || 1), 1.3); } } seg = []; } }
        // plasma que corre por la línea hacia los polos
        if (rot < 1) for (let k = 0; k < 4; k++) { const u = ((t * 0.45 + k / 4 + li * 0.13) % 1), sgn = k % 2 ? -1 : 1, tr = [];      // cargas que corren por la línea hacia el polo, dando vueltas alrededor de ella
          for (let j = 0; j < 5; j++) { const uu = Math.max(0, u - j * 0.025), th = th0 + (Math.PI / 2 - th0) * (1 - uu), thb = sgn < 0 ? Math.PI - th : th, P = mgP(U, L, side, thb, ax); if (P[2] > reach) break; const q = ukS(P[0], P[1], mgZ(P[2])), hel = Math.sin(uu * 70 + k) * (4 + li); q[1] += hel; q[0] += Math.cos(uu * 70 + k) * 2; q[2] = 1 - j / 5; tr.push(q); }
          if (tr.length > 1) { ukTubo(tr, 3, MG.palo, (1 - rot) * fin, BLANCO, 0); const h = tr[0]; PIN.mancha(h[0], h[1], 10, 10, MG.palo, 0.8 * (1 - rot) * fin, 1.5); PIN.punto(h[0], h[1], BLANCO, (1 - rot) * fin, 3); } } } }); }
    // lo atrapado: un aro de giro y su estela en hélice
    for (const id in U.cap) { const c = U.cap[id]; if (c.neutro) continue; const m = G.mon.find(q => q.id === +id); if (!m || m.muerto) continue; const p = ukS(m.x, m.y, 0.5);
      (c.tr = c.tr || []).push([m.x, m.y]); if (c.tr.length > 16) c.tr.shift(); if (e < T.rompe) { const tp = c.tr.map((q, i) => { const r = ukS(q[0], q[1], 0.5); r[2] = i / c.tr.length; return r; }); ukTubo(tp, 2, c.q > 0 ? [1, 0.5, 0.4] : [0.45, 0.6, 1], 0.8, false); PIN.anillo(p[0], p[1], 10 + 2 * Math.sin(t * 20), 2, C, 0.8); if (c.polo) PIN.mancha(p[0], p[1], 18, 18, MG.palo, 0.5 + 0.3 * Math.sin(t * 30), 1.4); } }
    // la estrella: núcleo blanco, corona que late, puntos calientes que giran y, al romperse, grietas al rojo blanco
    if (e < T.fin) { const R = 13 * nace * (1 + 0.06 * Math.sin(t * 26)), q = quake, cA = Math.cos(ax), sA = Math.sin(ax) * M.SE;
      PIN.sombra(s[0], s[1], R + 3, R + 3, 0.9 * fin);      // un fondo oscuro para que la esfera tenga borde
      PIN.mancha(s[0], s[1], 80 * nace * (1 + 0.15 * Math.sin(t * 9)), 80 * nace * (1 + 0.15 * Math.sin(t * 9)), C, 0.5 * fin, 1.3); PIN.mancha(s[0], s[1], 20, 20, BLANCO, 0.9 * fin, 1.2); PIN.mancha(s[0], s[1], 34 * nace, 30 * nace, MG.palo, 0.6 * fin, 1.5);      // la magnetosfera que brilla
      PIN.disco(s[0], s[1], R, [0.45, 0.12, 0.4], 0.95 * fin); PIN.disco(s[0] - R * 0.12, s[1] - R * 0.12, R * 0.8, [0.85, 0.38, 0.8], 0.8 * fin); PIN.disco(s[0] - R * 0.2, s[1] - R * 0.2, R * 0.55, [1, 0.78, 0.95], 0.9 * fin); PIN.disco(s[0] - R * 0.28, s[1] - R * 0.28, R * 0.25, BLANCO, fin);      // esfera sombreada, la luz de arriba a la izquierda
      const eq = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * 6.283 + t * 6, P = [s[0] - sA * Math.cos(a) * R * 1.05 + cA * Math.sin(a) * R * 0.3, s[1] + cA * Math.cos(a) * R * 1.05 + sA * Math.sin(a) * R * 0.3]; P[2] = Math.sin(a) > 0 ? 1 : 0.35; eq.push(P); } ukTubo(eq, 2, MG.palo, 0.8 * fin, BLANCO, 0);      // el cinturón de la corteza, que gira
      for (const sg of [-1, 1]) { const px = s[0] + cA * R * sg, py = s[1] + sA * R * sg; PIN.mancha(px, py, 9, 9, BLANCO, fin, 1.6); for (let j = 1; j <= 4; j++) PIN.mancha(px + cA * sg * j * 7, py + sA * sg * j * 7 - j * 2, 10 + j * 3, 8 + j * 2, MG.palo, (0.5 - j * 0.09) * fin * (0.8 + 0.2 * Math.sin(t * 20 + j)), 1.5); }      // los polos magnéticos, con sus penachos
      if (q > 0 && e < T.rompe + 0.15) { for (let k = 0; k < 7; k++) relampago(s[0], s[1], s[0] + Math.cos(k * 0.9 + 0.3) * (R + 14 * q), s[1] + Math.sin(k * 0.9 + 0.3) * (R + 12 * q), 77 * k + Math.floor(t * 25), 3, 2.2, [1, 0.95, 0.85], q, 0.4, 3); PIN.mancha(s[0], s[1], R * 2, R * 2, BLANCO, 0.6 * q * (0.5 + 0.5 * Math.sin(t * 60)), 1.5); } }      // las grietas, al rojo blanco
    // la llamarada: dos frentes de luz que cruzan la sala y un fogonazo con volumen
    if (e >= T.rompe) { const u = e - T.rompe; for (const [v, w, c, al] of [[620, 9, BLANCO, 1], [430, 7, C, 0.9], [300, 12, MG.lila, 0.6]]) { const r = 10 + v * Math.pow(u, 0.7), k = Math.max(0, 1 - u / 1.1); if (k > 0) { PIN.anilloVivo(sf[0], sf[1], r, w, c, al * k); PIN.mancha(sf[0], sf[1], r * 1.05, r * 1.05 * M.SE, c, 0.08 * k, 3); } }
      ukBola(s[0], s[1], (30 + 90 * Math.pow(Math.min(1, u / 0.3), 0.5)) * (1 - ukFase(u, 0.3, 0.9)), MG.palo, Math.max(0, 1 - u / 0.9));      // la bola de fuego de la llamarada, que se hincha
      const kf = Math.exp(-u / 0.25); PIN.mancha(s[0], s[1], 200 * kf + 40, 200 * kf + 40, MG.palo, 0.9 * kf, 1.5); PIN.mancha(s[0], s[1], 60, 60, BLANCO, kf, 1.6); foco(s[0] + CX, s[1] + CY, 300, MG.palo, 5 * kf, 1.4 * kf);
      if (u < dtR + 0.001 || (!U.chis && SUENA)) { U.chis = true; for (let i = 0; i < 70; i++) { const a = azarV() * 6.283, v = entV(6, 22); ukChispa(U, U.x, U.y, MG.z, Math.cos(a) * v, Math.sin(a) * v, entV(2, 9), entV(0.6, 1.4), BLANCO, C, entV(1, 2.5), 18); } } }
    // la cola que late: un abanico ancho de luz que sale de la estrella en la dirección del punto caliente
    MG.pulsos.forEach((tp, i) => { const u = e - tp; if (u < 0 || u > 0.7 || U['fi' + i] === undefined) return; const fi = U['fi' + i], k = 1 - u / 0.7, R = 2 + u * 30;
      for (const [dr, w, c] of [[0, 10, BLANCO], [-1.6, 7, C], [-3.4, 5, MG.lila]]) { const arc = [], rr = Math.max(1, R + dr); for (let j = -10; j <= 10; j++) { const a = fi + j * 0.065, P = ukS(U.x + Math.cos(a) * rr, U.y + Math.sin(a) * rr, 0.6); P[2] = 1 - Math.abs(j) / 12; arc.push(P); } ukTubo(arc, w, c, k, c === BLANCO ? BLANCO : MG.palo, 1); }      // el frente del pulso: un arco grueso de luz que barre la sala
      for (let q = 1; q < 9; q++) { const r = R * q / 9, P = ukS(U.x + Math.cos(fi) * r, U.y + Math.sin(fi) * r, 0.5); PIN.mancha(P[0], P[1], 12 + r * 5, 9 + r * 3, C, 0.32 * k, 1.3); }      // el cono lleno de luz detrás del frente
      const P = ukS(U.x + Math.cos(fi) * R * 0.5, U.y + Math.sin(fi) * R * 0.5, 0.5), Q = ukS(U.x + Math.cos(fi) * R, U.y + Math.sin(fi) * R, 0.5); foco(P[0] + CX, P[1] + CY, 50, C, 2 * k, 0.8 * k, Q[0] + CX, Q[1] + CY); });
    if (e < T.fin - 0.4) ukCamara(U.x, U.y, 0.45); ukPunch(e, T.rompe, 0.12);
    ukPintaChispas(U, dtR);
  },
  pintaArriba(U, t) { if (ukTapado(U)) return; const e = U.e, T = MG.T, ctx = UI_CTX; if (e > T.fin - 0.3) return; ctx.globalAlpha = 1 - ukFase(e, T.fin - 0.8, T.fin - 0.3);
    if (e < T.campo) ukPanel([['B = 10^11 T', 30, '#ffffff'], ['charge follows the field lines', 15, '#ffb8ea'], ['and spirals toward the poles', 13, '#d9a6ff'], ['neutral matter ignores them', 13, '#b8b0c8']]);
    else if (e < T.rompe) ukPanel([['STARQUAKE', 30, '#ffffff'], ['the crust cracks', 15, '#ffb8ea'], ['field lines snap and reconnect', 13, '#d9a6ff']]);
    else if (e < MG.pulsos[0]) ukPanel([['GIANT FLARE', 30, '#ffffff'], ['SGR 1806-20, 27 Dec 2004', 15, '#ffb8ea'], ['light only hits what has charge', 13, '#d9a6ff']]);
    else ukPanel([['PULSING TAIL', 30, '#ffffff'], ['a hot spot spins with the star', 15, '#ffb8ea'], ['one flash per turn', 13, '#d9a6ff']]); },
  pintaUI(U, ctx, tr) { ukUI(U, this, ctx, tr); },
});
