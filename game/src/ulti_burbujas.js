'use strict';
// Bubble Chamber.
// La sala se llena de hidrógeno líquido a punto de hervir. Un pistón baja la presión de golpe y el líquido queda sobrecalentado.
// Todo lo que tiene carga deja a su paso un rosario de burbujas, y el imán de la cámara lo curva. Lo positivo gira a un lado y lo negativo al otro.
// Lo ligero se enrolla en espirales apretadas y lo pesado traza arcos anchos. Lo neutro no deja rastro y sigue a lo suyo.
// Al final salta el flash de la foto. Las burbujas crecen y revientan, y cuanto más largo es el rastro de cada uno, más le duele.
// Física: la cámara de burbujas de Glaser (1952) y Gargamelle en el CERN, que en 1973 vio las corrientes neutras.
// Licencia de juego: las burbujas no hacen daño. El rastro largo duele más para premiar lo que se ve.
const BU = { RC: 15, T: { exp: 0.55, foto: 3.15, fin: 4.0 }, azul: [0.16, 0.36, 0.95], liq: [0.3, 0.6, 1], burb: [0.82, 0.95, 1], pos: [1, 0.62, 0.3], neg: [0.4, 0.92, 1], v: 7 };
// El radio de giro sale de la masa de su ficha. r = p / qB. Lo ligero gira cerrado
function buRadio(m, q) { const k = (m.anti ? 'anti' : '') + m.t, F = typeof FICHAS !== 'undefined' && (FICHAS[k] || FICHAS[m.t]), masa = F && isFinite(+F.masa) ? +F.masa : 1;
  return clamp(1.3 + 3.6 * Math.sqrt(Math.max(0.0005, masa)), 1.3, 6.5) / Math.sqrt(Math.max(1, Math.abs(q))); }
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'burbujas', rango: 3, n: 'Bubble Chamber', nc: 'Bubbles', col: BU.liq, lema: 'Charged particles leave a trail of bubbles',
  ficha: ['Anything with charge boils a trail of bubbles in the liquid hydrogen, and the magnet curls it. Plus one way, minus the other.', 'Neutral things leave a gap. In 1964 a two metre chamber in New York caught the Omega minus as a chain of Vs and gaps.'],      
  lic: 'Real bubbles do not hurt. Here the longer the trail, the harder the photo flash hits.',
  radio: { quien: 'Varela', l: ['A bubble chamber. Anything with charge leaves bubbles and the magnet curls them.', 'Neutral things leave a gap. New York found the Omega in the gaps, 1964.'] },
  icono(ctx, x, y, s) { if (typeof ob15Icono === 'function' && ob15Icono(ctx, 'burbujas', x, y, s)) return;      
    const k = s / 32; ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    ctx.fillStyle = '#0a1f5e'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 6.2832); ctx.fill(); ctx.strokeStyle = '#3a7bff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 14, 0, 6.2832); ctx.stroke();
    for (const [sg, c] of [[1, '#ffb070'], [-1, '#8cf0ff']]) { for (let i = 0; i < 16; i++) { const a = i * 0.55, r = 11 - i * 0.6; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(sg * (r * Math.cos(a) - 2), r * Math.sin(a) * sg, 1.2 + i * 0.05, 0, 6.2832); ctx.fill(); } }
    ctx.restore(); },
  motivo(ctx, dx, cy, h, tr) { const x0 = dx + VW - 170; ctx.save(); for (const [sg, c] of [[1, 'rgba(255,170,100,0.85)'], [-1, 'rgba(140,240,255,0.85)']]) for (let i = 0; i < 30; i++) { const a = i * 0.42 + tr * 3, r = 34 * Math.exp(-i * 0.06); ctx.fillStyle = c; ctx.fillRect(Math.round(x0 + sg * 40 + r * Math.cos(a * sg)), Math.round(cy + r * Math.sin(a * sg) * 0.6), 3, 3); } ctx.restore(); },
  pintaUI(U, ctx, tr) { if (typeof ukUI === 'function') ukUI(U, this, ctx, tr); },
  usa(J) { const x = clamp(J.x, -LIM.x + 2, LIM.x - 2), y = clamp(J.y, LIM.y0 + 2, LIM.y1 - 2); G.parada = Math.max(G.parada || 0, 0.55); J.inv = Math.max(J.inv, 0.8);
    u11Son(S => { S.tono({ f: [180, 40], dur: 0.5, vol: 0.45, at: 0.01 }); S.ruido({ dur: 0.6, vol: 0.3, f: [900, 120], tipo: 'lowpass', at: 0.02 }); S.ruido({ dur: 1.2, vol: 0.1, f: [400, 2600], buf: 'rosa', q: 3, at: 0.4, ret: 0.3 }); });      // el pistón baja de golpe y el líquido se asienta
    return { uk: true, x, y, e: 0, tr: {}, neu: {}, nNeu: 0, hechos: {}, aNeutrino: false, capJefe: 0.12 }; },
  paso(U, dt) { U.e += dt; const e = U.e, T = BU.T;
    // el pistón ya bajó: lo cargado entra en su espiral y empieza a dejar burbujas
    if (e >= T.exp && e < T.foto) { for (const m of G.mon) { if (!u11Vivo(m)) continue; const dx = m.x - U.x, dy = m.y - U.y, d = Math.hypot(dx, dy); let R = U.tr[m.id];
        if (!R) { if (d > BU.RC || U.neu[m.id] || Object.keys(U.tr).length >= 8) continue; const q = u11Carga(m); if (!q) { U.neu[m.id] = 1; if (U.nNeu++ < 1) texto(m.x, m.y + 2, 'no charge, no track', [0.7, 0.75, 0.85]); continue; }
          const s = Math.sign(q), r = buRadio(m, q), tx = -dy / (d || 1), ty = dx / (d || 1), nx = -ty * s, ny = tx * s, jefe = u11Jefe(m);      // sale en tangente y la fuerza de Lorentz lo tuerce hacia un lado según su carga
          R = U.tr[m.id] = { q: s, r, cx: m.x + nx * r, cy: m.y + ny * r, a: Math.atan2(-ny, -nx), w: -s * BU.v / r, pts: [[m.x, m.y, e]], len: 0, jefe, delta: [] }; if (!jefe) u11Corta(m); }
        if (!R.jefe) { R.a += R.w * dt; R.r *= Math.exp(-0.5 * dt); R.w = -R.q * BU.v * Math.exp(-0.2 * (e - T.exp)) / R.r;      // pierde energía en cada burbuja: el radio se cierra y gira más deprisa
          const nx = clamp(R.cx + Math.cos(R.a) * R.r, -LIM.x, LIM.x), ny = clamp(R.cy + Math.sin(R.a) * R.r, LIM.y0, LIM.y1); m.x = nx; m.y = ny; m.kx = m.ky = 0; m.atur = Math.max(m.atur || 0, 0.12); }
        const P = R.pts[R.pts.length - 1], l = Math.hypot(m.x - P[0], m.y - P[1]); if (l > 0.3) { R.pts.push([m.x, m.y, e]); R.len += l; if (R.pts.length > 200) R.pts.splice(1, 1); if (azar() < 0.05 && R.delta.length < 4) R.delta.push([m.x, m.y, e, azar() * 6.283]); } } }
    // el flash de la foto. Las burbujas revientan
    if (e >= T.foto && !U.hechos.foto) { U.hechos.foto = true; G.destello = Math.max(G.destello, 0.5); G.parada = Math.max(G.parada || 0, 0.14); tiembla(5);
      u11Son(S => { S.ruido({ dur: 0.03, vol: 0.9, f: [9000, 6000], tipo: 'highpass' }); S.ruido({ dur: 0.06, vol: 0.6, f: [3000, 800], ret: 0.07 }); S.tono({ f: [4000, 1200], dur: 0.25, vol: 0.06, ret: 0.02 }); S.ruido({ dur: 1.2, vol: 0.35, f: [2500, 6000, 1500], buf: 'crepita', q: 2, ret: 0.1, sos: 0.4 }); });
      for (const id in U.tr) { const R = U.tr[id], m = G.mon.find(q => q.id === +id); if (!m || !u11Vivo(m)) continue; const d = Math.min(240, 80 + 14 * R.len);      /* Era la más floja, 194 por lanzamiento contra 278 de la Descarga */ u11Dana(U, m, d, R.q > 0 ? BU.pos : BU.neg, 0);
        if (!m.muerto && !R.jefe) { const dx = m.x - R.cx, dy = m.y - R.cy, l = Math.hypot(dx, dy) || 1; u11Empuja(m, dx / l, dy / l, 12); m.atur = Math.max(m.atur || 0, 0.5); } } }
    return e < T.fin; },
  pinta(U, t, dtR) { const e = U.e, T = BU.T, V = U.v || (U.v = { p: [], pop: false }), C = u11S(U.x, U.y), PX = M.PXM, SE = M.SE, RC = BU.RC * PX;
    const llena = u11Sale(e / T.exp), seca = clamp((e - T.foto - 0.35) / (T.fin - T.foto - 0.35), 0, 1), nivel = llena * (1 - seca), foto = e >= T.foto, ef = e - T.foto;
    // ----- el líquido: la sala se oscurece en azul y el menisco corre desde el físico hacia fuera -----
    const Rl = RC * (0.15 + 0.85 * llena) * (1 - 0.6 * seca);
    PIN.sombra(C[0], C[1], Rl * 1.05, Rl * 1.05 * SE, 0.55 * nivel); PIN.disco(C[0], C[1], Rl, BU.azul, 0.24 * nivel); PIN.mancha(C[0], C[1], Rl, Rl * SE, BU.liq, 0.22 * nivel, 0.5);
    PIN.anillo(C[0], C[1], Rl, 5, [0.45, 0.7, 1], 0.75 * nivel); PIN.anillo(C[0], C[1], Rl - 7, 1.5, BU.burb, (e < T.exp ? 0.95 : 0.5) * nivel); PIN.anillo(C[0], C[1], Rl + 6, 2, [0.25, 0.4, 0.8], 0.6 * nivel, true);      // la pared de acero de la cámara y el menisco
    for (let k = 0; k < 7; k++) { const a = h1(k, 4) * 6.283 + t * 0.15 * (k % 2 ? 1 : -1), r = Rl * (0.25 + 0.6 * h1(k, 5)), x = C[0] + Math.cos(a) * r, y = C[1] + Math.sin(a) * r * SE; PIN.mancha(x, y, 40 + 20 * h1(k, 6), 18, [0.5, 0.8, 1], 0.07 * nivel * (0.6 + 0.4 * Math.sin(t * 2 + k)), 1.6); }      // reflejos que se mueven en el líquido
    if (e < T.exp + 0.3) { const u = clamp(e / (T.exp + 0.3), 0, 1); PIN.anillo(C[0], C[1], RC * u, 5, BU.burb, 0.7 * (1 - u)); }      // la onda del pistón
    foco(C[0] + CX, C[1] + CY, Rl * 0.8, BU.liq, 0.7 * nivel, 0.35 * nivel);
    // ----- el campo magnético sale del suelo. Una rejilla de ⊙ -----
    if (nivel > 0.05) { const st = 3.2, ox = U.x - BU.RC, oy = U.y - BU.RC;
      for (let i = 0; i <= 2 * BU.RC / st; i++) for (let j = 0; j <= 2 * BU.RC / st; j++) { const x = ox + i * st + (j % 2) * st / 2, y = oy + j * st, d = Math.hypot(x - U.x, y - U.y); if (d > BU.RC * (0.15 + 0.85 * llena) * (1 - 0.6 * seca) - 0.8 || Math.abs(x) > LIM.x || y < LIM.y0 || y > LIM.y1) continue;
        const p = u11S(x, y), al = nivel * (0.45 + 0.25 * Math.sin(t * 4 - d * 0.6)); PIN.anillo(p[0], p[1], 4, 1.4, [0.55, 0.78, 1], al); PIN.punto(p[0] - 1, p[1] - 1, [0.85, 0.95, 1], Math.min(1, al * 1.8), 3); } }
    // ----- las trazas de burbujas -----
    for (const id in U.tr) { const R = U.tr[id], c = R.q > 0 ? BU.pos : BU.neg, P = R.pts, m = G.mon.find(q => q.id === +id), vivo = m && !m.muerto; let acu = 0;
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], age = (foto ? T.foto : e) - b[2], s = u11S(b[0], b[1], 0.15), sa = u11S(a[0], a[1], 0.15);
        let r = 1.2 + Math.min(2.4, age * 2.2), al = 0.95 * nivel; if (foto) { const pq = clamp((ef - (i / P.length) * 0.35) / 0.35, 0, 1); r += 4 * pq; al *= 1 - pq * pq; if (pq >= 1) continue; }
        const viejo = clamp(1 - age / 4, 0.5, 1); al *= viejo;      // las burbujas viejas se apagan primero: el rastro se lee en orden
        if (i % 2) continue; const rr = 4 + Math.min(2.5, age * 2) + (foto ? 4 * clamp((ef - (i / P.length) * 0.35) / 0.35, 0, 1) : 0), s2 = i >= 2 ? u11S(P[i - 2][0], P[i - 2][1], 0.15) : sa;
        PIN.linea(s2[0], s2[1], s[0], s[1], 1, c, 0.4 * al, 5);      // el halo de color que une el rastro, ancho y sin núcleo
        if (i % 6 === 0) PIN.mancha(s[0], s[1], rr * 2.4, rr * 2, c, 0.8 * al, 1.6); PIN.punto(s[0] - rr / 2 - 1, s[1] - rr / 2 - 1, mezcla(c, [0, 0, 0.1], 0.55), al, Math.round(rr) + 2); PIN.punto(s[0] - rr / 2, s[1] - rr / 2, c, al, Math.round(rr)); PIN.punto(s[0] - rr / 2 + 1, s[1] - rr / 2 + 1, BLANCO, al, 2);      // cada burbuja con borde, cuerpo de su color y brillo
        acu++; }
      for (const D of R.delta) { const p = u11S(D[0], D[1], 0.15), age = Math.min(1, ((foto ? T.foto : e) - D[2]) / 0.4); for (let k = 0; k < 10 * age; k++) { const a = D[3] + k * 0.7 * R.q, rr = 9 * Math.exp(-k * 0.18); PIN.punto(p[0] + Math.cos(a) * rr - 4, p[1] + Math.sin(a) * rr * SE, BU.burb, 0.8 * nivel * (foto ? Math.max(0, 1 - ef / 0.4) : 1), 2); } }      // rayos delta: un electrón arrancado que se enrolla en su propia espiral
      if (vivo && !foto) { const p = u11S(m.x, m.y, 0.6), h = TIPOS[m.t].alto * 0.5; PIN.mancha(p[0], p[1] - h * 0.3, 16, 16, c, 0.55, 1.6); foco(p[0] + CX, p[1] + CY, 22, c, 0.8, 0.5);
        const sy = p[1] - h - 18; PIN.linea(p[0] - 5, sy, p[0] + 5, sy, 3, c, 1, 2); if (R.q > 0) PIN.linea(p[0], sy - 5, p[0], sy + 5, 3, c, 1, 2); } }      // el signo de su carga encima
    // lo neutro, ni burbuja. Un aro gris hueco
    if (!foto) for (const id in U.neu) { const m = G.mon.find(q => q.id === +id); if (!m || m.muerto) continue; const p = u11S(m.x, m.y); PIN.anillo(p[0], p[1] - 2, u11R(m) * PX + 5, 1, [0.6, 0.65, 0.75], 0.45 * nivel, true); }
    buOmega(U, t, e, nivel, foto, ef);      /* Si el Omega menos está en la cámara, deja la cadena de sus V como en la foto de 1964 */
    // ----- el flash: todo blanco, las burbujas crecen y revientan en gotas -----
    if (foto && !V.pop) { V.pop = true; for (const id in U.tr) { const P = U.tr[id].pts; for (let i = 1; i < P.length; i += 4) for (let k = 0; k < 2; k++) u11Chispa(V.p, { x: P[i][0], y: P[i][1], z: 0.2, vx: entV(-2, 2), vy: entV(-2, 2), vz: entV(2, 6), g: 20, v: entV(0.4, 0.9), c0: BLANCO, c1: BU.liq, tam: 2 }); } }
    if (foto && ef < 0.3) { const k = 1 - ef / 0.3; PIN.mancha(VW / 2, VH / 2, VW, VH, BLANCO, 0.25 * k, 0.4); foco(C[0] + CX, C[1] + CY, RC, BLANCO, 2.5 * k, 1.2 * k); }
    if (dtR > 0) u11Chispas(V.p, dtR); u11PintaChispas(V.p); },
  pintaArriba(U, t) { const ctx = UI_CTX, e = U.e, T = BU.T;
    // la etiqueta del campo, junto al borde del líquido
    if (e > T.exp && e < T.foto) { const p = u11S(U.x + BU.RC * 0.62, U.y + BU.RC * 0.55), x = clamp(Math.round(p[0]), 8, Math.round(VW * 0.62)), y = clamp(Math.round(p[1]), 40, VH - 90), al = clamp((e - T.exp) / 0.3, 0, 1);
      ctx.globalAlpha = al; ctx.fillStyle = 'rgba(6,14,50,0.75)'; ctx.fillRect(x, y, 108, 34);      
      ctx.strokeStyle = '#cfe6ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x + 15, y + 17, 7, 0, 6.2832); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 13, y + 15, 4, 4);
      ktx('B 2 tesla', x + 28, y + 4, 13, '#e0fbff', 'left', 'Goldman'); ktx('out of the floor', x + 28, y + 18, 11, '#8cc4ff', 'left', 'ChakraB'); ctx.globalAlpha = 1; }
    // la foto: fogonazo, y el negativo con su película durante un momento
    if (e >= T.foto && e < T.foto + 0.9) { const ef = e - T.foto, k = ef < 0.08 ? 1 : clamp(1 - (ef - 0.08) / 0.82, 0, 1);
      ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * Math.max(0, 1 - ef / 0.18)).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH);
      ctx.globalAlpha = k; ctx.fillStyle = '#05060a'; const b = 18; ctx.fillRect(0, 0, VW, b); ctx.fillRect(0, VH - b, VW, b);
      ctx.fillStyle = '#d8c89a'; for (let x = 8; x < VW; x += 22) { ctx.fillRect(x, 5, 10, 8); ctx.fillRect(x, VH - 13, 10, 8); }
      ktx(U.om ? 'BROOKHAVEN 1964  ·  80 INCH HYDROGEN CHAMBER  ·  OMEGA MINUS' : 'CERN  ·  BUBBLE CHAMBER  ·  FRAME 1', 12, b + 4, 13, '#ffe9a8', 'left', 'Goldman'); ctx.globalAlpha = 1; } },
});

// La foto del Omega menos. En febrero de 1964, en la cámara de hidrógeno de 80 pulgadas de Brookhaven, un Ω⁻ dejó una traza corta,
// se partió en Ξ⁰ y π⁻, el Ξ⁰ en Λ y π⁰ (los dos fotones del π⁰ se convirtieron en pares), y la Λ en p y π⁻. Lo neutro no deja burbujas, así que
// la cadena tiene huecos, y las V del final dicen dónde acabó cada neutra. Solo se pinta. La pelea y el daño de la ulti no cambian.
// Tramos en metros desde el jefe, rumbo base a. [desde, ángulo, largo, curva, carga, nombre]. carga 0 es neutra (hueco con una pista muy tenue)
const BU_OM = [['O', 0, 3.4, 0.25, -1, 'Ω⁻'], ['K1', 2.0, 4.6, -1.6, -1, 'π⁻'], ['K1', -0.3, 3.8, 0, 0, 'Ξ⁰'], ['K2', -0.2, 4.6, 0, 0, 'Λ'], ['K2', 1.15, 2.6, 0, 0, 'γ'], ['K2', 0.55, 4.0, 0, 0, 'γ'],
  ['K3', -0.7, 5.2, 0.35, 1, 'p'], ['K3', 0.45, 4.2, -0.9, -1, 'π⁻'], ['G1', 0.7, 2.0, 1.2, 1, ''], ['G1', 1.5, 2.0, -1.2, -1, 'e⁺e⁻'], ['G2', 0.25, 2.2, 1.1, 1, ''], ['G2', 0.95, 2.2, -1.1, -1, '']];
function buOmega(U, t, e, nivel, foto, ef) {
  const T = BU.T; if (e < T.exp) return; let O = U.om;
  if (!O) { const m = G.mon.find(q => q.t === 'jefeOmega' && !q.muerto && Math.hypot(q.x - U.x, q.y - U.y) < BU.RC); if (!m) return; const J = G.J, d = Math.atan2(m.y - J.y, m.x - J.x), a = Math.sin(d + 1.35) >= Math.sin(d - 1.35) ? d + 1.35 : d - 1.35;      // la cadena sale de lado y hacia arriba de la pantalla, lejos de quien juega
    O = U.om = { x: m.x + Math.cos(a) * 1.8, y: m.y + Math.sin(a) * 1.8, a, e0: e, P: {} }; }
  const P = O.P; P.O = [O.x, O.y]; const g = clamp((e - O.e0) / 1.4, 0, 1) * BU_OM.length, al = nivel * (foto ? Math.max(0, 1 - ef / 0.5) : 1); if (al <= 0.02) return;
  BU_OM.forEach((S, i) => { const [de, da, L, cv, q, n] = S, p0 = P[de]; if (!p0) return; const a0 = O.a + da, k = clamp(g - i, 0, 1); let x = p0[0], y = p0[1], a = a0; const N = Math.max(3, Math.round(L / 0.28));
    const dentro = (xx, yy) => Math.abs(xx) <= LIM.x && yy >= LIM.y0 && yy <= LIM.y1;
    for (let j = 1; j <= N; j++) { a += cv * L / N / Math.max(1, L); x += Math.cos(a) * L / N; y += Math.sin(a) * L / N; if (j / N > k || !dentro(x, y)) continue; const s = u11S(x, y, 0.15);
      if (q === 0) { if (j % 3 === 0) PIN.punto(s[0] - 1, s[1] - 1, [0.55, 0.62, 0.8], 0.35 * al, 2); continue; }      // la neutra no hierve el hidrógeno. Solo una pista muy tenue para que se lea el hueco
      const c = q > 0 ? BU.pos : BU.neg; PIN.punto(s[0] - 3, s[1] - 3, mezcla(c, [0, 0, 0.1], 0.55), al, 6); PIN.punto(s[0] - 2, s[1] - 2, c, al, 4); PIN.punto(s[0] - 1, s[1] - 2, BLANCO, al, 1); }
    if (k >= 1) { const fin = [x, y]; if (n === 'Ξ⁰') P.K2 = fin; if (n === 'Λ') P.K3 = fin; if (n === 'Ω⁻') P.K1 = fin; if (n === 'γ') P[i === 4 ? 'G1' : 'G2'] = fin;
      if (n) { const m = u11S(p0[0] + (x - p0[0]) * 0.55, p0[1] + (y - p0[1]) * 0.55, 0.6); ktxMundo(n, m[0] + (q === 0 ? 0 : 10), m[1] - 8, (q === 0 ? 0.75 : 1) * al); } } });
}
