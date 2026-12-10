'use strict';
// T6. Jaula de Faraday. Una cúpula de barras de cobre se cierra alrededor de quien juega y le sigue.
// Las cargas que le llegan de fuera se reparten por la superficie de metal y bajan al suelo. Dentro el campo se anula.
// Para lo eléctrico: descargas y golpes de lo que tiene carga, y los pulsos electromagnéticos. No para los gammas (su longitud de onda es mucho menor que la malla),
// ni los muones ni los neutrones, que son partículas que atraviesan, ni los haces de la máquina. Lo que toca la jaula desde fuera se lleva un chispazo.
const R_FAR = 1.8, H_FAR = 2.9, DUR_FAR = 4.5;
function electrico11(fuente) {
  if (!fuente) return false; if (fuente === 'pulso' || fuente === 'chispa') return true;
  if (/muon|tau|neutr|foton|gamma|haz|rayo|plasma|cascada|lluvia|higgs/i.test(fuente)) return false;
  const T = TIPOS[fuente]; return !!T && !T.jefe && !NEUTRO11[fuente] && (TABLA[0][fuente] || 0) >= 0.4;
}
reg11('faraday', {
  n: 'Faraday Cage', c: 'Faraday', d: 'A copper cage. Electric attacks run into the floor', corto: 'Copper cage that stops electric attacks',
  ficha: 'A copper cage closes around you for a few seconds. Electric attacks run over the bars into the floor and charged monsters that touch it get a shock. Gamma rays, muons and neutrons still get in.',
  fis: 'Charges on a closed metal shell spread over its outside, so the field inside cancels. Planes and cars survive lightning this way.',
  lic: 'Which attacks count as electric is a game rule. A real cage does stop radio and sparks, but not gamma rays.',
  rar: 1, cd: 13, acc: 1, radio: { q: 'souto', l: 'Charge on a metal cage runs round the outside. Inside, you feel nothing. | Same reason a plane survives lightning.' },
  usa(J) {
    son9(S => { const p = S.pan(J.x, J.y); for (let i = 0; i < 10; i++) S.tono({ f: [1400 + i * 90, 1200 + i * 90], dur: 0.06, tipo: 'square', vol: 0.025, ret: i * 0.022, pan: p }); S.tono({ f: [100, 100], dur: DUR_FAR, tipo: 'sawtooth', vol: 0.025, lp: [300, 300], trem: 50, at: 0.2, sos: 0.95, pan: p }); S.ruido({ dur: 0.3, vol: 0.2, f: [3000, 1200], q: 2, buf: 'crepita', pan: p }); });
    tiembla(1.5); efecto({ k: 'onda', x: J.x, y: J.y, z: 0.05, r0: R_FAR * M.PXM * 2, r1: R_FAR * M.PXM, dur: 0.25, col: COBRE11, gr: 3 });
    return { x: J.x, y: J.y, pars: [], arcos: [], zap: {}, tFin: 0, nada: 0 };
  },
  guarda(c, d, ox, oy, fuente) {
    const ed = G.t - c.t0; if (ed < 0.2 || ed > DUR_FAR) return false;
    if (!electrico11(fuente)) { if (G.t - c.nada > 1.2) { c.nada = G.t; texto(G.J.x, G.J.y + 3.2, 'not electric, it gets in', GRIS); } return false; }
    const J = G.J, a = Math.atan2(oy - J.y, ox - J.x); c.arcos.push({ t: G.t, a, ox, oy, sem: azarV() * 99 }); G.parada = Math.max(G.parada, 0.05); tiembla(2.5);
    son9(S => { const p = S.pan(J.x, J.y); S.zap(0.22, 0.12, 4000, 600, p, 0.4); S.ruido({ dur: 0.012, vol: 0.6, f: [9000, 7000], tipo: 'highpass', pan: p }); S.tono({ f: [180, 60], dur: 0.3, vol: 0.25, pan: p }); });
    if (!c.dijo) { c.dijo = 1; texto(J.x, J.y + 4.4, 'sent into the floor', COBRE11); } J.inv = Math.max(J.inv, 0.25); return true;
  },
  paso(c, dt) {
    const J = G.J, ed = G.t - c.t0; c.x = J.x; c.y = J.y;
    if (ed > 0.2 && ed < DUR_FAR) for (const m of G.mon) { if (!vivo11(m) || !cargado11(m)) continue; const d = Math.hypot(m.x - J.x, m.y - J.y); if (d > R_FAR + R9(m) + 0.2) continue; if (G.t - (c.zap[m.id] || -9) < 0.35) continue;
      c.zap[m.id] = G.t; pega9(m, 0, 10, J.x, J.y); const ux = (m.x - J.x) / (d || 1), uy = (m.y - J.y) / (d || 1); m.kx += ux * 7; m.ky += uy * 7; c.arcos.push({ t: G.t, a: Math.atan2(uy, ux), ox: m.x, oy: m.y, sem: azarV() * 99, toca: 1 }); son9(S => S.zap(0.12, 0.06, 3000, 900, S.pan(m.x, m.y), 0.3)); }
    if (ed >= DUR_FAR && !c.tFin) { c.tFin = G.t; son9(S => { const p = S.pan(J.x, J.y); S.tono({ f: [1600, 400], dur: 0.25, tipo: 'triangle', vol: 0.05, pan: p }); }); estallido11(J.x, J.y, 1.4, 22, COBRE11, [0.5, 0.2, 0.05], 2, 5, 3, 1.1, 1.6, 0.5); }
    return ed < DUR_FAR + 0.5;
  },
  pinta(c, t, dtR, P3) {
    const ed = t - c.t0, J = G.J, x = J.x, y = J.y, sube = clamp(ed / 0.25, 0, 1), fin = ed > DUR_FAR ? clamp(1 - (ed - DUR_FAR) / 0.5, 0, 1) : 1, k = fin, NM = 12;
    const pt = (a, th) => P3(x + Math.cos(a) * R_FAR * Math.cos(th), y + Math.sin(a) * R_FAR * Math.cos(th), H_FAR * Math.sin(th));
    // el suelo: anillo de toma de tierra y la sombra del metal
    const g = P3(x, y, 0.02); PIN.sombra(g[0], g[1], R_FAR * M.PXM, R_FAR * M.PXM * 0.5, 0.25 * k); PIN.anillo(g[0], g[1], R_FAR * M.PXM, 3, COBRE11, 0.85 * k); PIN.anillo(g[0], g[1], R_FAR * M.PXM + 5, 1.5, ORO11, 0.4 * k, true);
    // el cuerpo de la cúpula: un velo cobrizo y la luz que deja dentro
    const cen = P3(x, y, H_FAR * 0.45); PIN.mancha(cen[0], cen[1], R_FAR * M.PXM * 1.05, H_FAR * M.PXM * 0.55, COBRE11, 0.1 * k * sube, 1.3); foco(cen[0] + CX, cen[1] + CY, 50, COBRE11, 0.9 * k, 0.35 * k);
    // los meridianos, que suben del suelo uno a uno, y tres paralelos
    for (let i = 0; i < NM; i++) { const a = i / NM * 6.283 + 0.13, up = clamp(sube * 1.6 - i / NM * 0.6, 0, 1), frente = Math.sin(a) < 0.15 ? 1 : 0.55; let p0 = pt(a, 0);
      for (let j = 1; j <= 7; j++) { const th = j / 7 * 1.5708 * up, p1 = pt(a, th); PIN.linea(p0[0], p0[1], p1[0], p1[1], 2.6, COBRE11, 0.75 * k * frente, 2.2); PIN.linea(p0[0], p0[1], p1[0], p1[1], 1, [1, 0.9, 0.7], 0.55 * k * frente, 1.2); p0 = p1; } }
    for (const th of [0.42, 0.85, 1.22]) { if (sube < 0.9) break; let p0 = pt(0, th); for (let i = 1; i <= 24; i++) { const a = i / 24 * 6.283, p1 = pt(a, th), fr = Math.sin(a) < 0.15 ? 1 : 0.5; PIN.linea(p0[0], p0[1], p1[0], p1[1], 2, COBRE11, 0.55 * k * fr, 2); p0 = p1; } }
    // un brillo que recorre las barras, para que el metal parezca vivo
    { const a = (t * 1.3) % 6.283, th = (Math.sin(t * 2.1) * 0.5 + 0.5) * 1.4, p = pt(a, th); PIN.mancha(p[0], p[1], 7, 7, [1, 0.95, 0.8], 0.6 * k, 1.5); }
    const tope = pt(0, 1.5708); PIN.mancha(tope[0], tope[1], 9, 9, ORO11, 0.7 * k, 1.6);
    // cada golpe parado: el rayo que llega, la corriente que baja por fuera y la marca en el suelo
    for (const q of c.arcos) { const u = (t - q.t) / 0.6; if (u < 0 || u > 1) continue; const w = 1 - u, th0 = 0.75, pc = pt(q.a, th0), src = q.toca ? P3(q.ox, q.oy, 0.9) : P3(x + Math.cos(q.a) * (R_FAR + 3.2), y + Math.sin(q.a) * (R_FAR + 3.2), 1.6);
      if (u < 0.35) { const v = 1 - u / 0.35; if (typeof fxBanda === 'function') fxBanda(src[0], src[1], pc[0], pc[1], 9 * v, [1, 0.8, 0.4], 0.6 * v); relampago(src[0], src[1], pc[0], pc[1], q.sem + Math.floor(t * 30), 10, 5, [1, 0.95, 0.7], v, 0.6, 5); relampago(src[0], src[1], pc[0], pc[1], q.sem + 7 + Math.floor(t * 30), 6, 1.6, BLANCO, v, 0.3, 2); PIN.mancha(pc[0], pc[1], 26 * v + 8, 26 * v + 8, BLANCO, v, 1.4); foco(pc[0] + CX, pc[1] + CY, 50, [1, 0.9, 0.6], 2.4 * v, 0.9 * v); }
      // la corriente baja por el meridiano más cercano
      const d = clamp(u / 0.45, 0, 1), th = th0 * (1 - d), pb = pt(q.a, th); for (let j = 0; j < 4; j++) { const t2 = th0 * (1 - Math.max(0, d - j * 0.08)), pj = pt(q.a, t2); PIN.mancha(pj[0], pj[1], 9 - j * 1.5, 9 - j * 1.5, j ? COBRE11 : BLANCO, w * (1 - j * 0.22), 1.5); }
      if (d < 1 && SUENA && azarV() < dtR * 80) G.part.push({ x: pb[0] + CX, y: pb[1] + CY, vx: entV(-50, 50), vy: entV(-60, 10), g: 220, v: 0.35, t: 0, c0: [1, 1, 0.8], c1: COBRE11, tam: 1 });
      if (d >= 1) { const gr = pt(q.a, 0), v = (u - 0.45) / 0.55; PIN.disco(gr[0], gr[1], 12, [1, 0.5, 0.15], 0.6 * (1 - v)); PIN.anillo(gr[0], gr[1], 6 + 22 * v, 2.5, ORO11, 1 - v); if (!q.suelo) { q.suelo = 1; const wx = x + Math.cos(q.a) * R_FAR, wy = y + Math.sin(q.a) * R_FAR; estallido11(wx, wy, 0.05, 12, [1, 0.95, 0.7], [1, 0.4, 0.1], 2, 6, 4, 0.7, 1.4, 0.45); } } }
    c.arcos = c.arcos.filter(q => t - q.t < 0.65);
  },
  icono(q) { base9(q); q.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const x = 10 + i * 7.2; q.strokeStyle = '#11141a'; q.beginPath(); q.moveTo(x, 44); q.quadraticCurveTo(x + (28 - x) * 0.25, 8, 28, 8); q.stroke(); q.strokeStyle = '#e8904a'; q.lineWidth = 1.6; q.stroke(); q.lineWidth = 2.5; } q.strokeStyle = '#ffcf7a'; q.lineWidth = 2; q.beginPath(); q.ellipse(28, 30, 18, 5, 0, 0, 6.2832); q.stroke(); q.beginPath(); q.ellipse(28, 44, 20, 5, 0, 0, 6.2832); q.stroke(); q.strokeStyle = '#fff6c0'; q.lineWidth = 2; q.beginPath(); q.moveTo(54, 6); q.lineTo(46, 14); q.lineTo(50, 15); q.lineTo(42, 24); q.stroke(); brilla9(q, 42, 22, 9, 'rgba(255,230,140,0.8)'); },
});
