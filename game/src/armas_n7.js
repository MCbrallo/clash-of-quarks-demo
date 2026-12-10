'use strict';
// Las armas del nivel 7, el de la antimateria. positrones es premio de Fotón, separador y botella son técnicas de la tecla Q
// y antiatomos es la exclusiva de cinco sigma. Usa la base de armas_n6.js (a67, golpe67, restos, radio y enganches).


const POS67 = [1, 0.36, 0.34], ELE67 = [0.42, 0.68, 1], AMB67 = [1, 0.78, 0.36], COB67 = [1, 0.56, 0.24], ANT67 = [0.55, 0.96, 1];
const SON67b = {
  pos: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [1400, 700], dur: 0.12, tipo: 'triangle', vol: 0.06, pan: p }); S.ruido({ dur: 0.05, vol: 0.12, f: [6000, 3000], tipo: 'highpass', pan: p }); }),
  aniq: (x, y) => son9(S => { if (!S.puede('aniq67', 0.05)) return; const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.5, f: [9000, 7000], tipo: 'highpass', pan: p }); S.tono({ f: [1022, 1022], dur: 0.45, vol: 0.07, pan: p - 0.4, rev: 0.8 }); S.tono({ f: [1022, 1022], dur: 0.45, vol: 0.07, pan: p + 0.4, rev: 0.8 }); S.tono({ f: [150, 50], dur: 0.2, vol: 0.25, pan: p }); }),
  pet: (x, y) => son9(S => { if (!S.puede('pet67', 0.06)) return; const p = S.pan(x, y); S.tono({ f: [3200, 3000], dur: 0.04, tipo: 'square', vol: 0.025, pan: p }); }),
  placas: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.3, vol: 0.4, f: [800, 120], tipo: 'lowpass', pan: p }); S.tono({ f: [110, 110], dur: 5, tipo: 'sawtooth', vol: 0.03, lp: [500, 300], at: 0.3, sos: 0.7, pan: -0.8 }); S.tono({ f: [165, 165], dur: 5, tipo: 'sawtooth', vol: 0.03, lp: [500, 300], at: 0.3, sos: 0.7, pan: 0.8 }); }),
  descarga: (x, y) => son9(S => { if (!S.puede('desc67', 0.07)) return; const p = S.pan(x, y); S.zap(0.15, 0.1, 4000, 800, p, 0.3); S.ruido({ dur: 0.08, vol: 0.25, f: [5000, 1500], buf: 'crepita', pan: p }); }),
  bobinas: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.25, vol: 0.35, f: [700, 100], tipo: 'lowpass', pan: p }); S.tono({ f: [60, 62], dur: 6, tipo: 'sawtooth', vol: 0.05, lp: [400, 300], at: 0.4, sos: 0.7, trem: 7, pan: p }); }),
  rebota: (x, y) => son9(S => { if (!S.puede('reb67', 0.09)) return; const p = S.pan(x, y); S.tono({ f: [1800, 2600], dur: 0.06, vol: 0.03, pan: p, rev: 0.5 }); }),
  vacia: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [300, 40], dur: 0.6, tipo: 'sawtooth', vol: 0.15, lp: [2000, 200], pan: p }); S.ruido({ dur: 0.5, vol: 0.4, f: [4000, 400], buf: 'crepita', pan: p, rev: 0.4 }); }),
  trampa: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.25, vol: 0.25, f: [7000, 2500], tipo: 'highpass', pan: p }); S.tono({ f: [300, 900], dur: 0.15, tipo: 'triangle', vol: 0.05, pan: p }); }),
  hbPum: (x, y) => son9(S => { if (!S.puede('hb67', 0.04)) return; const p = S.pan(x, y); S.ruido({ dur: 0.014, vol: 0.7, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [90, 26], dur: 0.7, vol: 0.7, pan: p }); S.ruido({ dur: 0.7, vol: 0.4, f: [3000, 200], buf: 'crepita', pan: p, rev: 0.5 }); S.tono({ f: [1022, 1022], dur: 0.4, vol: 0.05, pan: p, rev: 0.8 }); }),
};

// =====================================================================
// F9. Cañón de positrones. El positrón tiene carga positiva. Los electrones lo atraen y lo positivo lo aparta. Donde se para encuentra un electrón,
// porque toda la materia los tiene, y los dos se aniquilan en dos fotones de 511 keV que salen opuestos. Si el electrón era una chispa, desaparece con él.
const V_POS = 19;
DISPARA.positrones = function (J, I, bx, by) {
  a67().tiros.push({ k: 'ep', x: bx, y: by, vx: J.fx * V_POS, vy: J.fy * V_POS, t0: G.t, cam: [], tira: 0, vida: 1.05 });
  SON67b.pos(bx, by); tiembla(0.8); habla67('positrones');
};
PASO67.ep = (p, dt) => {
  const q = G.t - p.t0; let ax = 0, ay = 0, best = null, bd = 1e9;
  // Coulomb. Lo negativo de materia tira de él, lo positivo lo aparta. Solo cuenta lo cercano
  for (const m of G.mon) { if (!vivo9(m)) continue; const sg = signo67(m); if (!sg) continue; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 0.1; if (d > 8) continue;
    if (m.t === 'chispa' && !m.anti) { const a = 280 / (d + 1); ax += dx / d * a; ay += dy / d * a; if (d < bd) { bd = d; best = m; } } else if (sg > 0 && d < 3.5) { const a = 45 / (d + 0.8); ax -= dx / d * a; ay -= dy / d * a; } }
  if (best && bd < 1.8) { ax = 0; ay = 0; const dx = best.x - p.x, dy = best.y - p.y, d = Math.hypot(dx, dy) || 1; p.vx = dx / d * V_POS; p.vy = dy / d * V_POS; }      /* ya está encima: va directo, no se queda orbitando */
  p.vx += ax * dt; p.vy += ay * dt; const v = Math.hypot(p.vx, p.vy) || 1; p.vx *= V_POS / v; p.vy *= V_POS / v; p.tira = best ? best.id : 0;
  p.x += p.vx * dt; p.y += p.vy * dt; p.cam.push([p.x, p.y]); if (p.cam.length > 12) p.cam.shift();
  for (const m of G.mon) { if (!vivo9(m) || m.t === 'neutrino') continue; if (Math.hypot(m.x - p.x, m.y - p.y) > R9(m) + 0.3) continue;
    if (m.anti) { if (G.t - (m.tNo67 || -9) > 0.8) { m.tNo67 = G.t; texto(m.x, m.y + 1.6, 'antimatter, no partner', [0.6, 0.66, 0.75]); } continue; }
    if (m.t === 'chispa') { m.hp = 0; mata(m, 0); texto(m.x, m.y + 2, 'e⁺ e⁻ → γ γ', BLANCO); aniqPos(m.x, m.y, true); return false; }
    pega9(m, 0, INSTRUMENTOS.positrones.dano, p.x - p.vx * 0.05, p.y - p.vy * 0.05); aniqPos(p.x, p.y, false); return false; }
  const fuera = Math.abs(p.x) > LIM.x + 0.3 || p.y < LIM.y0 - 0.6 || p.y > LIM.y1 + 0.3;
  if (q > p.vida || fuera) { aniqPos(clamp(p.x, -LIM.x, LIM.x), clamp(p.y, LIM.y0, LIM.y1), false); return false; }      // se para en el cristal del suelo, que también tiene electrones
  return true;
};
function aniqPos(x, y, lleno) {
  const A = a67(), an = azar() * 3.1416;      // la dirección es al azar. Lo que no es al azar es que salen opuestos
  for (const sg of [-1, 1]) { const ux = Math.cos(an) * sg, uy = Math.sin(an) * sg; A.tiros.push({ k: 'g511', x0: x, y0: y, ux, uy, L: pared9(x, y, ux, uy), s: 0, no: {}, d: lleno ? 28 : 20, t0: G.t, tPared: 0 }); }
  // la línea de respuesta: el escáner solo sabe que la aniquilación fue en algún punto de esta recta. Se guarda para reconstruir la imagen
  { const L1 = pared9(x, y, Math.cos(an), Math.sin(an)), L2 = pared9(x, y, -Math.cos(an), -Math.sin(an)); A.lor = (A.lor || []).filter(l => G.t - l.t0 < 4).slice(-7); A.lor.push({ x0: x - Math.cos(an) * L2, y0: y - Math.sin(an) * L2, x1: x + Math.cos(an) * L1, y1: y + Math.sin(an) * L1, cx: x, cy: y, t0: G.t }); }
  A.fx.push({ k: 'aniqE', x, y, an, t0: G.t, dur: 0.5, lleno }); efecto({ k: 'aniq', x, y, z: 0.9, dur: 0.4, r: lleno ? 1.3 : 0.9 });
  golpe67(x, y, { par: lleno ? 0.05 : 0.03, tie: lleno ? 2.6 : 1.6, col: [1, 0.92, 0.8], r: lleno ? 46 : 32, f: lleno ? 1.5 : 0.8 });
  estalla67(x, y, 0.9, lleno ? 10 : 6, AMB67, 3, 9, an, 3.14, 5, 1.6, 0.8); SON67b.aniq(x, y);
}
PASO67.g511 = (g, dt) => {
  const s0 = g.s; g.s = Math.min(g.L, g.s + C_LUZ * 1.8 * dt);
  for (const m of G.mon) { if (!vivo9(m) || g.no[m.id] || !carga9(m)) continue; const dx = m.x - g.x0, dy = m.y - g.y0, s = dx * g.ux + dy * g.uy; if (s < s0 - R9(m) || s > g.s + R9(m)) continue; if (Math.abs(dx * g.uy - dy * g.ux) > R9(m) + 0.5) continue; g.no[m.id] = 1; dano67(m, 0, g.d); }
  if (g.s >= g.L && !g.tPared) { g.tPared = G.t; SON67b.pet(g.x0 + g.ux * g.L, g.y0 + g.uy * g.L); }
  return !g.tPared || G.t - g.tPared < 0.7;
};
PINTA67.ep = (p, t, dtR, P3) => {
  const H = P3(p.x, p.y, 0.9), n = p.cam.length; if (n > 1) cometa67(P3(p.cam[0][0], p.cam[0][1], 0.9), H, 6, POS67, 1, { chispas: 0.5 });
  // la línea de campo hacia el electrón que lo atrae
  if (p.tira) { const m = G.mon.find(q => q.id === p.tira); if (m && !m.muerto) { const E = P3(m.x, m.y, 0.9); PIN.linea(H[0], H[1], E[0], E[1], 1.6, ELE67, 0.45, 1.6, 5, -t * 60); PIN.anillo(E[0], E[1], 12 + 3 * Math.sin(t * 25), 1.5, ELE67, 0.6); } }
  PIN.anilloVivo(H[0], H[1], 11 + 2 * Math.sin(t * 30), 1.4, POS67, 0.8); PIN.linea(H[0] - 4, H[1], H[0] + 4, H[1], 2, BLANCO, 1, 1); PIN.linea(H[0], H[1] - 4, H[0], H[1] + 4, 2, BLANCO, 1, 1);      // el más de su carga
  foco(H[0] + CX, H[1] + CY, 22, POS67, 1.2, 0.4);
};
PINTA67.g511 = (g, t, dtR, P3) => {
  const ed = g.tPared ? t - g.tPared : 0, k = g.tPared ? clamp(1 - ed / 0.7, 0, 1) : 1, a = P3(g.x0, g.y0, 0.9), b = P3(g.x0 + g.ux * g.s, g.y0 + g.uy * g.s, 0.9), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, vx = (b[0] - a[0]) / L, vy = (b[1] - a[1]) / L;
  // el fotón es una onda. Cuerpo ancho, núcleo blanco y la ondulación que corre
  haz67(a, b, 5 * k + 1, AMB67, k, { fil: 0, luz: 0.8 });
  let p0 = null; const t0 = Math.max(0, L - 140); for (let q = t0; q <= L; q += 3) { const o = Math.sin(q / 9 * 6.283 - t * 70) * 4.5 * k, p = [a[0] + vx * q - vy * o, a[1] + vy * q + vx * o]; if (p0) PIN.linea(p0[0], p0[1], p[0], p[1], 2.2, AMB67, 0.95 * k, 2.4); p0 = p; }
  PIN.mancha(b[0], b[1], 16, 14, AMB67, k, 1.6); PIN.mancha(b[0], b[1], 6, 6, BLANCO, k, 1.2);
  if (!g.tPared) rotulo9('g5' + g.t0 + g.ux, g.x0 + g.ux * g.s, g.y0 + g.uy * g.s + 1.2, '511 keV', AMB67);
  else { // el cristal del escáner que lo cuenta en la pared, como un anillo PET
    const c = P3(g.x0 + g.ux * g.L, g.y0 + g.uy * g.L, 0.9); for (let i = -2; i <= 2; i++) { const px = c[0] - vy * i * 7, py = c[1] + vx * i * 7; PIN.linea(px - vx * 5, py - vy * 5, px + vx * 5, py + vy * 5, 5, i ? ANT67 : BLANCO, (i ? 0.6 : 1) * k, 1.6); }
    PIN.mancha(c[0], c[1], 30, 24, ANT67, 0.7 * k, 1.4); foco(c[0] + CX, c[1] + CY, 40, ANT67, 1.6 * k, 0.4 * k); }
};
// La imagen PET. Cada línea de respuesta pasa por su aniquilación. Donde se cruzan dos líneas cerca de donde de verdad hubo aniquilaciones,
// el escáner ve una mancha caliente. Es la reconstrucción de una tomografía, con pocas líneas en vez de millones.
PINTAS67.push((J, t, dtR, P3) => {
  const A = a67(), L = (A.lor || []).filter(l => t - l.t0 < 4); if (!L.length) return; let n = 0;
  for (const l of L) { const k = clamp(1 - (t - l.t0) / 4, 0, 1), a = P3(l.x0, l.y0, 0.05), b = P3(l.x1, l.y1, 0.05), ll = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (PIN.efectoR) PIN.efectoR((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / ll, (b[1] - a[1]) / ll, ll / 2, 3.2, AMB67, 0.3 * k, 6, 0.04, 0.8, ll / 10); else PIN.linea(a[0], a[1], b[0], b[1], 2.2, AMB67, 0.22 * k, 1.6, 6, t * 20); }      /* las líneas de respuesta del PET son bandas con textura, no hilos */
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const p = L[i], q = L[j], ux = p.x1 - p.x0, uy = p.y1 - p.y0, vx = q.x1 - q.x0, vy = q.y1 - q.y0, den = ux * vy - uy * vx; if (Math.abs(den) < 1e-3) continue;
    const s1 = ((q.x0 - p.x0) * vy - (q.y0 - p.y0) * vx) / den; if (s1 < 0 || s1 > 1) continue; const x = p.x0 + ux * s1, y = p.y0 + uy * s1; if (Math.hypot(x - p.cx, y - p.cy) > 2.2 || Math.hypot(x - q.cx, y - q.cy) > 2.2) continue;
    const k = clamp(1 - (t - Math.max(p.t0, q.t0)) / 4, 0, 1), g = P3(x, y, 0.05), lat = 0.75 + 0.25 * Math.sin(t * 9 + i + j); n++;
    PIN.mancha(g[0], g[1], 26, 18, [1, 0.45, 0.15], 0.45 * k * lat, 1.4); PIN.mancha(g[0], g[1], 12, 9, [1, 0.9, 0.5], 0.8 * k * lat, 1.5); PIN.anillo(g[0], g[1], 14 + 3 * Math.sin(t * 6), 1.6, AMB67, 0.6 * k);
    if (n === 1) rotulo9('pet' + Math.floor(p.t0 * 10), x, y + 1.2, 'PET image', AMB67); }
});
PINTA67.aniqE = (f, t, dtR, P3, u) => {
  const k = 1 - u, P = P3(f.x, f.y, 0.9);
  if (u < 0.3) { const q = 1 - u / 0.3; PIN.mancha(P[0], P[1], (f.lleno ? 50 : 34) * q + 8, (f.lleno ? 44 : 30) * q + 6, BLANCO, q, 1.3); for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.3, L = (f.lleno ? 26 : 18) * q; PIN.linea(P[0] - Math.cos(a) * L, P[1] - Math.sin(a) * L * 0.7, P[0] + Math.cos(a) * L, P[1] + Math.sin(a) * L * 0.7, i % 2 ? 1.5 : 2.5, AMB67, q, 3); } }
  // un instante de positronio: el electrón y el positrón giran el uno alrededor del otro antes de irse
  if (u < 0.35) { const a = t * 50; for (const [sg, col] of [[1, POS67], [-1, ELE67]]) PIN.mancha(P[0] + Math.cos(a) * 6 * sg, P[1] + Math.sin(a) * 4 * sg, 4, 4, col, 1 - u / 0.35, 1.3); }
  PIN.anillo(P[0], P[1], 6 + 40 * u, 2.5, AMB67, k);
};

// =====================================================================
// T23. Separador de carga. Dos placas, roja y azul, y un campo eléctrico entre ellas. Lo positivo va hacia la azul y lo negativo hacia la roja.
// Lo neutro se queda. La aceleración es la carga partida por la masa, así que el electrón vuela y el protón se arrastra. Al llegar a la placa salta la chispa.
const W_SEP = 4.8, L_SEP = 6.2;
TEC9.separador = function (J, E) {
  const A = a67(), [ax, ay] = E && E.apx !== undefined ? [E.apx, E.apy] : mira67(J, 6), dx = ax - J.x, dy = ay - J.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, l = clamp(d, 3, 8);
  const x = clamp(J.x + ux * l, -LIM.x + 3, LIM.x - 3), y = clamp(J.y + uy * l, LIM.y0 + 3, LIM.y1 - 3);
  A.tecs = A.tecs.filter(c => c.k !== 'sep'); A.tecs.push({ k: 'sep', x, y, ux, uy, t0: G.t, dur: 5.5, toca: {}, visto: {}, cayo: false, fin: false });
  SON67b.placas(x, y); habla67('separador');
};
PASOS67.push((dt) => { const A = a67(); A.tecs = A.tecs.filter(c => c.k === 'sep' ? pasoSep(c, dt) : c.k === 'bot' ? pasoBot(c, dt) : false); });
function pasoSep(c, dt) {
  const ed = G.t - c.t0, nx = -c.uy, ny = c.ux, A = a67();
  if (!c.cayo && ed >= 0.28) { c.cayo = true; tiembla(4); G.parada = Math.max(G.parada, 0.05);
    for (const sg of [-1, 1]) { const px = c.x + nx * W_SEP * sg, py = c.y + ny * W_SEP * sg; efecto({ k: 'onda', x: px, y: py, z: 0.1, r0: 10, r1: 90, dur: 0.4, col: sg > 0 ? POS67 : ELE67, gr: 3 }); estalla67(px, py, 0.2, 10, sg > 0 ? POS67 : ELE67, 3, 9, 0, 3.14, 6, 1.8, 0.9); }
    G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x: c.x + nx * W_SEP, y: c.y + ny * W_SEP, t0: G.t, frio: false }); G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x: c.x - nx * W_SEP, y: c.y - ny * W_SEP, t0: G.t, frio: false }); while (G.calcos.length > 30) G.calcos.shift(); }
  if (!c.cayo) return true;
  if (ed >= c.dur) { if (!c.fin) { c.fin = true; SON67b.descarga(c.x, c.y); } return ed < c.dur + 0.45; }
  const sube = clamp((ed - 0.28) / 0.35, 0, 1);
  for (const m of G.mon) { if (!vivo9(m)) continue; const dx = m.x - c.x, dy = m.y - c.y, s = dx * c.ux + dy * c.uy, la = dx * nx + dy * ny; if (Math.abs(s) > L_SEP + 0.3 || Math.abs(la) > W_SEP + 0.4) continue;
    const sg = signo67(m); if (!c.visto[m.id]) { c.visto[m.id] = 1; A.fx.push({ k: 'signo', id: m.id, sg, t0: G.t, dur: 1.8 }); }
    if (!sg || jefe9(m)) continue;
    // positivo hacia la placa azul (lado menos), negativo hacia la roja (lado más). Más rápido cuanto menos pesa
    const v = clamp(9 * Math.pow(masa67(m), -0.25), 1.3, 11) * sube, lim = W_SEP - R9(m) * 0.6; let nl = la - sg * v * dt;
    if (Math.abs(nl) >= lim) { nl = Math.sign(nl) * lim; if (G.t - (c.toca[m.id] || -9) > 0.75) { c.toca[m.id] = G.t; dano67(m, 0, 12); m.atur = Math.max(m.atur || 0, 0.6); if (m.est === 'ataca') { m.est = 'vive'; m.q = 0; if (!VUELA[m.t]) m.z = 0; }
        A.fx.push({ k: 'chispaP', x: m.x, y: m.y, px: c.x + nx * W_SEP * Math.sign(nl) + c.ux * (s), py: c.y + ny * W_SEP * Math.sign(nl) + c.uy * s, col: nl > 0 ? POS67 : ELE67, t0: G.t, dur: 0.35, sem: azarV() * 50 }); G.parada = Math.max(G.parada, 0.03); tiembla(1.4); SON67b.descarga(m.x, m.y); } }
    m.x += nx * (nl - la); m.y += ny * (nl - la); m.mueve67 = { t: G.t, sg, v }; }
  return true;
}
TEC9.botella = function (J, E) {
  const A = a67(), [ax, ay] = E && E.apx !== undefined ? [E.apx, E.apy] : mira67(J, 6), dx = ax - J.x, dy = ay - J.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, l = clamp(d, 3.5, 8);
  const x = clamp(J.x + ux * l, -LIM.x + 3, LIM.x - 3), y = clamp(J.y + uy * l, LIM.y0 + 3, LIM.y1 - 3);
  A.tecs = A.tecs.filter(c => c.k !== 'bot'); A.tecs.push({ k: 'bot', x, y, ux, uy, t0: G.t, dur: 6.2, presos: new Map(), avisado: {}, cayo: false, fin: false, au: [] });
  SON67b.bobinas(x, y); habla67('botella');
};
// T5. Botella magnética. Dos bobinas hacen un campo más fuerte en los extremos que en el centro. Lo que tiene carga gira alrededor de las líneas
// y rebota en cada extremo, como en un espejo. Así quedan presas las partículas en los cinturones de Van Allen. Lo neutro no lo nota y se va.
const LH_BOT = 5.5, RB_BOT = 2.7;
function pasoBot(c, dt) {
  const ed = G.t - c.t0, nx = -c.uy, ny = c.ux, A = a67();
  if (!c.cayo && ed >= 0.32) { c.cayo = true; tiembla(4.5); G.parada = Math.max(G.parada, 0.05);
    for (const sg of [-1, 1]) { const px = c.x + c.ux * LH_BOT * sg, py = c.y + c.uy * LH_BOT * sg; efecto({ k: 'onda', x: px, y: py, z: 0.1, r0: 10, r1: 100, dur: 0.45, col: COB67, gr: 3 }); estalla67(px, py, 0.3, 10, COB67, 3, 10, 0, 3.14, 7, 2, 1); G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x: px, y: py, t0: G.t, frio: false }); } while (G.calcos.length > 30) G.calcos.shift(); }
  if (!c.cayo) return true;
  if (ed >= c.dur) { if (!c.fin) { c.fin = true; SON67b.vacia(c.x, c.y); golpe67(c.x, c.y, { par: 0.06, tie: 4, col: ANT67, r: 70 });
      // el campo cae y lo que había dentro sale por los extremos y se quema contra lo que encuentra
      for (const [id, p] of c.presos) { const m = G.mon.find(q => q.id === id); if (!m || m.muerto) continue; const sg = Math.sin(p.f) >= 0 ? 1 : -1; dano67(m, 0, 40); m.kx += c.ux * sg * 12; m.ky += c.uy * sg * 12; m.bot67 = 0; }
      c.presos.clear(); }
    return ed < c.dur + 0.6; }
  for (const m of G.mon) { if (!vivo9(m) || jefe9(m)) continue; const p = c.presos.get(m.id); const dx = m.x - c.x, dy = m.y - c.y, s = dx * c.ux + dy * c.uy, la = dx * nx + dy * ny;
    if (!p) { if (Math.abs(s) > LH_BOT || Math.abs(la) > RB_BOT) continue; const sg = signo67(m);
      if (!sg) { if (!c.avisado[m.id]) { c.avisado[m.id] = 1; texto(m.x, m.y + 2, 'no charge, walks out', [0.65, 0.7, 0.8]); } continue; }
      if (c.presos.size >= 12) continue; const mm = masa67(m);
      c.presos.set(m.id, { f: Math.asin(clamp(s / (LH_BOT * 0.8), -1, 1)), la0: la * 0.5, w: clamp(5.2 * Math.pow(mm, -0.13), 1.6, 5.6), rg: clamp(0.25 + 0.1 * Math.log10(mm + 1), 0.25, 0.65), wc: clamp(26 * Math.pow(mm, -0.2), 4, 30), sg, cam: [], tr: 0 });
      m.bot67 = c.t0; texto(m.x, m.y + 2, 'trapped', ANT67); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.8, r0: 4, r1: 30, dur: 0.3, col: ANT67, gr: 2 }); continue; }
    // preso. Rebota de espejo a espejo y gira alrededor de la línea de campo. El giro va al revés según su carga
    const c0 = Math.cos(p.f); p.f += p.w * dt; if (Math.sign(Math.cos(p.f)) !== Math.sign(c0)) { const e = Math.sin(p.f) >= 0 ? 1 : -1; dano67(m, 0, 11); SON67b.rebota(m.x, m.y); c.au.push({ e, t0: G.t, la: p.la0 }); if (c.au.length > 12) c.au.shift(); }
    p.tr += p.wc * dt * p.sg; const S = LH_BOT * 0.8 * Math.sin(p.f), Lq = p.la0 + p.rg * Math.cos(p.tr); m.x = c.x + c.ux * S + nx * Lq; m.y = c.y + c.uy * S + ny * Lq; m.kx = m.ky = 0;
    m.atur = Math.max(m.atur || 0, 0.15); m.cd = Math.max(m.cd || 0, 0.5); if (m.est === 'ataca') { m.est = 'vive'; m.q = 0; if (!VUELA[m.t]) m.z = 0; }
    p.cam.push([m.x, m.y, Math.sin(p.tr) * p.rg]); if (p.cam.length > 16) p.cam.shift(); }
  for (const id of [...c.presos.keys()]) { const m = G.mon.find(q => q.id === id); if (!m || m.muerto) c.presos.delete(id); }
  return true;
}
function pintaSep(c, t, dtR, P3) {
  const ed = t - c.t0, nx = -c.uy, ny = c.ux, cae = clamp(ed / 0.28, 0, 1), z0 = 5 * (1 - cae * cae), k = ed < c.dur ? Math.min(1, ed / 0.15) : clamp(1 - (ed - c.dur) / 0.45, 0, 1), on = c.cayo ? clamp((ed - 0.28) / 0.35, 0, 1) * k : 0;
  const pt = (s, la, z) => P3(c.x + c.ux * s + nx * la, c.y + c.uy * s + ny * la, z);
  for (const [sg, col] of [[1, POS67], [-1, ELE67]]) { const la = W_SEP * sg;
    // la huella en el suelo antes de caer: el aviso de dónde van
    const g0 = pt(-L_SEP, la, 0), g1 = pt(L_SEP, la, 0); PIN.linea(g0[0], g0[1], g1[0], g1[1], 4, col, (c.cayo ? 0.7 : 0.35 + 0.4 * cae) * k, 2.4, c.cayo ? 0 : 8, t * 30);
    // la placa, como un holograma con volumen
    const b0 = pt(-L_SEP, la, z0), b1 = pt(L_SEP, la, z0), t0 = pt(-L_SEP, la, z0 + 2.4), t1 = pt(L_SEP, la, z0 + 2.4);
    for (let i = 0; i <= 4; i++) { const f = i / 4, z = z0 + 2.4 * f, a = pt(-L_SEP, la, z), b = pt(L_SEP, la, z), borde = i === 0 || i === 4; PIN.linea(a[0], a[1], b[0], b[1], borde ? 3 : 12, col, (borde ? (sg > 0 ? 0.55 : 0.4) : 0.05) * k, borde ? 1.5 : 1); }
    for (let i = 0; i <= 2; i++) { const s = -L_SEP + i * L_SEP, a = pt(s, la, z0), b = pt(s, la, z0 + 2.4); PIN.linea(a[0], a[1], b[0], b[1], 3, col, 0.45 * k, 1.5); }
    for (let i = 0; i < 6; i++) { const s = -L_SEP + (((t * 2.2 + i / 6) % 1) * 2 * L_SEP), a = pt(s, la, z0 + 0.1), b = pt(s, la, z0 + 2.3); PIN.linea(a[0], a[1], b[0], b[1], 2, mezcla(col, BLANCO, 0.3), 0.25 * k, 1.4); }      /* el brillo que corre por la placa */
    for (let i = 0; i < 4; i++) { const s = -L_SEP + (i + 0.5) * L_SEP / 2, m = pt(s, la, z0 + 1.2), w = 5 + 1.5 * Math.sin(t * 8 + i); PIN.mancha(m[0], m[1], 16, 16, col, 0.5 * k, 1.5); PIN.linea(m[0] - w, m[1], m[0] + w, m[1], 3, mezcla(col, BLANCO, 0.6), k, 1.3); if (sg > 0) PIN.linea(m[0], m[1] - w, m[0], m[1] + w, 3, mezcla(col, BLANCO, 0.6), k, 1.3); }
    foco(b0[0] + CX, b0[1] + CY, 40, col, 1.6 * k, 0.5 * k, b1[0] + CX, b1[1] + CY); }
  if (!on) return;
  // el campo: galones que corren de la placa roja a la azul
  for (let i = 0; i < 6; i++) { const s = -L_SEP + (i + 0.5) * L_SEP / 3; for (let j = 0; j < 5; j++) { const f = ((j / 5 + t * 0.55) % 1), la = W_SEP * (1 - 2 * f) * 0.9, col = mezcla(POS67, ELE67, f), a = pt(s - 0.45, la + 0.35, 0.15), b = pt(s, la - 0.15, 0.15), d = pt(s + 0.45, la + 0.35, 0.15), al = on * 0.75 * Math.sin(f * 3.14);
      fxBanda(a[0], a[1], b[0], b[1], 3, col, al); fxBanda(d[0], d[1], b[0], b[1], 3, col, al); PIN.mancha(b[0], b[1], 5, 4, mezcla(col, BLANCO, 0.4), al, 1.3); } }
  // lo que se mueve lleva su flecha. Más larga cuanto más deprisa va
  for (const m of G.mon) { const q = m.mueve67; if (!q || G.t - q.t > 0.1 || m.muerto) continue; const L = 0.4 + q.v * 0.18, g = P3(m.x, m.y, 0.1), e = P3(m.x - nx * q.sg * L, m.y - ny * q.sg * L, 0.1), col = q.sg > 0 ? POS67 : ELE67; haz67(g, e, 3, col, 0.85 * on); PIN.mancha(e[0], e[1], 6, 4, col, on, 1.4); }
}
function pintaBot(c, t, dtR, P3) {
  const ed = t - c.t0, nx = -c.uy, ny = c.ux, cae = clamp(ed / 0.32, 0, 1), z0 = 4.5 * (1 - cae * cae), k = ed < c.dur ? Math.min(1, ed / 0.15) : clamp(1 - (ed - c.dur) / 0.6, 0, 1), on = c.cayo ? clamp((ed - 0.32) / 0.3, 0, 1) * k : 0;
  const pt = (s, la, z) => P3(c.x + c.ux * s + nx * la, c.y + c.uy * s + ny * la, z), ZC = 1.5, RZ = 1.4;
  const g = P3(c.x, c.y, 0); PIN.mancha(g[0], g[1], LH_BOT * M.PXM * 1.1, RB_BOT * M.PXM * 0.8, ANT67, 0.12 * on, 1.4);
  // las líneas de campo: anchas en el centro, estrechas en las bobinas
  if (on > 0) for (let i = 0; i < 8; i++) { const ps = i * 0.785; let p0 = null; for (let j = 0; j <= 14; j++) { const s = -LH_BOT + j * LH_BOT / 7, e = 0.5 + 0.5 * Math.cos(Math.PI * s / (2 * LH_BOT)), p = pt(s, Math.cos(ps) * RB_BOT * e, ZC + Math.sin(ps) * RZ * e);
      if (p0) { const cc = Math.sin(ps) < 0 ? [0.3, 0.6, 0.95] : ANT67, aa = (Math.sin(ps) < 0 ? 0.3 : 0.6) * on, dx = p[0] - p0[0], dy = p[1] - p0[1], l = Math.hypot(dx, dy) || 1;      /* cada línea de campo es una banda con textura que corre de bobina a bobina, no una raya de puntos */
        if (PIN.efectoR) { PIN.efectoR((p0[0] + p[0]) / 2, (p0[1] + p[1]) / 2, dx / l, dy / l, l / 2 + 3, 3.4, cc, 0.75 * aa, 6, 0.02, 1, l / 3); PIN.efectoR((p0[0] + p[0]) / 2, (p0[1] + p[1]) / 2, dx / l, dy / l, l / 2 + 1.5, 7, cc, 0.18 * aa, 7, 0.08, 1.6, 0); } else PIN.linea(p0[0], p0[1], p[0], p[1], 2, cc, aa, 2.2, 6, -t * 40); } p0 = p; } }
  // las dos bobinas de cobre, de pie. una bobina es un aro gordo de cobre con espiras, inclinado hacia dentro para que se lea como aro desde cualquier lado, nunca como un pilar
  const COB_OSC = [0.5, 0.2, 0.06], aro = (s, sg, a, f, dz) => pt(s - sg * Math.sin(a) * 1.05 * f, Math.cos(a) * RB_BOT * 0.62 * f, z0 + ZC + (dz || 0) + Math.sin(a) * RZ * 0.62 * f);
  for (const sg of [-1, 1]) { const s = LH_BOT * sg, N = 26, m = pt(s, 0, z0 + ZC), f0 = pt(s, 0, 0);
    PIN.sombra(f0[0], f0[1], 34, 11, 0.42 * k); PIN.sombra(m[0], m[1], 22, 22, 0.22 * k);      // la sombra en el suelo y el hueco del aro
    for (const capa of [0, 1]) for (let j = 0; j < N; j++) { const a0 = j / N * 6.283, a1 = (j + 1) / N * 6.283, am = (a0 + a1) / 2, p0 = aro(s, sg, a0, 1), p1 = aro(s, sg, a1, 1), dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, lit = 0.5 + 0.5 * Math.sin(am), espira = j % 2 ? 0.78 : 1;
      if (!PIN.efectoR) { PIN.linea(p0[0], p0[1], p1[0], p1[1], 4, COB67, 0.45 * k, 1.25); continue; }
      if (capa === 0) PIN.efectoR((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, dx / l, dy / l, l / 2 + 2.5, 7.5, mezcla(COB_OSC, COB67, 0.35 + 0.65 * lit), (0.5 + 0.35 * lit) * espira * k, 7, 0.25, 0.65, 0);      // el cuerpo de cobre
      else { PIN.efectoR((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, dx / l, dy / l, l / 2 + 1.5, 2.2, mezcla(COB67, [1, 0.88, 0.62], lit), (0.15 + 0.5 * lit) * espira * k, 7, 0.3, 1, 0);      // el brillo de arriba
        if (on > 0 && j % 3 === 0) PIN.mancha(p0[0], p0[1], 7, 6, mezcla(COB67, ANT67, 0.4), 0.18 * on * (0.6 + 0.4 * Math.sin(t * 9 + j)), 1.5); } }      // la corriente que corre por la espira
    PIN.mancha(m[0], m[1], 34, 26, COB67, 0.08 * on * k, 1.6); foco(m[0] + CX, m[1] + CY, 40, COB67, 0.7 * k, 0.3 * k); }
  // la aurora en los espejos, cada vez que algo rebota. un óvalo de luz verde y violeta alrededor del espejo, como el óvalo auroral alrededor del polo
  for (const a of c.au) { const u = (t - a.t0) / 0.6; if (u < 0 || u > 1) continue; const q = 1 - u, sg = a.e, s = LH_BOT * 0.85 * sg, N = 18;
    for (let j = 0; j < N; j++) { const a0 = j / N * 6.283, a1 = (j + 1) / N * 6.283, f = 0.62 + 0.25 * u, p0 = aro(s, sg, a0, f, 0.4 * u), p1 = aro(s, sg, a1, f, 0.4 * u), dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, col = j % 2 ? [0.35, 1, 0.5] : [0.7, 0.42, 1], fl = 0.7 + 0.3 * Math.sin(t * 13 + j * 1.7);
      if (PIN.efectoR) { PIN.efectoR((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, dx / l, dy / l, l / 2 + 2, 5, col, 0.6 * q * fl, 6, 0.3, 1, 4); PIN.efectoR((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, dx / l, dy / l, l / 2 + 2, 11, col, 0.16 * q, 7, 0.3, 1.5, 0); } } }
  // lo preso deja su hélice
  for (const [id, p] of c.presos) { const n = p.cam.length, col = p.sg > 0 ? POS67 : ELE67; let a = null; for (let i = 0; i < n; i++) { const b = P3(p.cam[i][0], p.cam[i][1], 0.9 + p.cam[i][2] * 1.5); if (a) { fxBanda(a[0], a[1], b[0], b[1], 1 + 3 * i / n, col, 0.8 * i / n * on); PIN.linea(a[0], a[1], b[0], b[1], 1.4, mezcla(col, BLANCO, 0.5), 0.9 * i / n * on, 1.3); } a = b; }
    const m = G.mon.find(q => q.id === id); if (m && on > 0) { const h = P3(m.x, m.y, 0.9); PIN.anilloVivo(h[0], h[1], R9(m) * M.PXM * 0.9 + 4, 1.2, col, 0.7 * on); } }
}
PINTAS67.push((J, t, dtR, P3) => { for (const c of a67().tecs) { if (c.k === 'sep') pintaSep(c, t, dtR, P3); else if (c.k === 'bot') pintaBot(c, t, dtR, P3); } });
PINTA67.signo = (f, t, dtR, P3, u) => { const m = G.mon.find(q => q.id === f.id); if (!m || m.muerto) return; rotulo9('sg' + f.id + f.t0, m.x, m.y + R9(m) + 1.8, f.sg > 0 ? '+' : f.sg < 0 ? '−' : '0', f.sg > 0 ? POS67 : f.sg < 0 ? ELE67 : GRIS); };
PINTA67.chispaP = (f, t, dtR, P3, u) => { const k = 1 - u, a = P3(f.px, f.py, 1.2), b = P3(f.x, f.y, 0.9); relampago(a[0], a[1], b[0], b[1], f.sem + Math.floor(t * 30), 6, 2.5, f.col, k, 0.4, 2.4); relampago(a[0], a[1], b[0], b[1], f.sem + 7 + Math.floor(t * 30), 4, 1.2, BLANCO, k, 0, 1.4); PIN.mancha(b[0], b[1], 20 * k + 6, 18 * k + 5, f.col, k, 1.5); foco(b[0] + CX, b[1] + CY, 30, f.col, 1.5 * k, 0.6 * k); };

// =====================================================================
// E5. Antihidrógeno (exclusiva). Un antiprotón y un positrón juntos hacen un antiátomo sin carga. Nada eléctrico lo desvía.
// Cae como la materia, como midió ALPHA en 2023, y se aniquila con lo primero de materia que toca. Del antiprotón salen piones y del positrón dos fotones.
const G_HB = 11, V_HB = 13;
DISPARA.antiatomos = function (J, I, bx, by) {
  const A = a67(), [ax, ay] = mira67(J, 8), dx = ax - J.x, dy = ay - J.y, d0 = Math.hypot(dx, dy) || 1, d = clamp(d0, 1.6, I.alcance * J.m.alcG), ux = dx / d0, uy = dy / d0;
  for (let i = 0; i < 3; i++) { const dd = d - 1.6 + (i - 1) * 0.8, T = Math.max(0.2, dd) / V_HB, z0 = 1.5, vz = (0.5 * G_HB * T * T - z0) / T, lat = (i - 1) * 0.55;
    A.tiros.push({ k: 'hb', x: bx - uy * lat, y: by + ux * lat, z: z0, vx: ux * V_HB, vy: uy * V_HB, vz, t0: G.t + i * 0.06, sem: azarV() * 9, primero: i === 1 }); }
  A.fx.push({ k: 'trampaH', x: bx, y: by, an: Math.atan2(uy, ux), t0: G.t, dur: 0.3 }); SON67b.trampa(bx, by); tiembla(2.2); habla67('antiatomos');
};
PASO67.hb = (h, dt) => {
  if (G.t < h.t0) return true; h.vz -= G_HB * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt;
  for (const m of G.mon) { if (!vivo9(m) || m.t === 'neutrino') continue; if (Math.hypot(m.x - h.x, m.y - h.y) > R9(m) + 0.4 || Math.abs((m.z || 0) + 0.9 - h.z) > 1.9) continue;
    if (m.anti) { if (G.t - (m.tNo67 || -9) > 0.8) { m.tNo67 = G.t; texto(m.x, m.y + 1.6, 'antimatter on antimatter, only scatters', [0.6, 0.66, 0.75]); } if (hadron9(m)) { pega9(m, 1, 22, h.x, h.y); efecto({ k: 'onda', x: h.x, y: h.y, z: 0.9, r0: 4, r1: 30, dur: 0.3, col: ANT67, gr: 2 }); return false; } continue; }      // sin aniquilación, pero el antiprotón del antiátomo choca con la fuerte
    aniqH(h.x, h.y, m); return false; }
  if (h.z <= 0 || Math.abs(h.x) > LIM.x + 0.3 || h.y < LIM.y0 - 0.6 || h.y > LIM.y1 + 0.3) { aniqH(clamp(h.x, -LIM.x, LIM.x), clamp(h.y, LIM.y0, LIM.y1), null); return false; }      // el cristal del suelo es materia
  return true;
};
function aniqH(x, y, m) {
  const A = a67(), I = INSTRUMENTOS.antiatomos;
  if (m) { golpeBruto(m, I.dano * (jefe9(m) ? 0.25 : 1), x, y); if (typeof corta12 === 'function') corta12(m); }      // la aniquilación corta la carga
  for (const o of G.mon) { if (o === m || !vivo9(o) || o.anti || o.t === 'neutrino') continue; const d = Math.hypot(o.x - x, o.y - y); if (d < 1.9 + R9(o)) { golpeBruto(o, jefe9(o) ? 5 : 12, x, y); if (d < 1.2 + R9(o) && typeof corta12 === 'function') corta12(o); const e = d || 1; o.kx += (o.x - x) / e * 6; o.ky += (o.y - y) / e * 6; } }
  // del antiprotón y un nucleón salen unos cinco piones. Tienen carga y en el imán del detector se curvan
  const pi = []; const n = 4 + (azar() < 0.5 ? 1 : 0), a0 = azar() * 6.283; for (let i = 0; i < n; i++) { const a = a0 + i * 6.283 / n + (azar() - 0.5) * 0.5, cu = (i % 2 ? 1 : -1) * (0.12 + azar() * 0.18); pi.push([a, cu]); enLinea9(x, y, Math.cos(a + cu * 2), Math.sin(a + cu * 2), 4.4, 0.5, (o) => { if (hadron9(o) && !o.anti) dano67(o, 1, jefe9(o) ? 5 : 9); }); }
  // del positrón y un electrón, dos fotones de 511 keV opuestos
  const ga = azar() * 3.1416; for (const sg of [-1, 1]) enLinea9(x, y, Math.cos(ga) * sg, Math.sin(ga) * sg, 8, 0.5, (o) => { if (carga9(o) && !o.anti) dano67(o, 0, jefe9(o) ? 5 : 10); });
  A.fx.push({ k: 'hbPum', x, y, pi, ga, t0: G.t, dur: 0.95, suelo: !m });
  efecto({ k: 'aniq', x, y, z: 0.9, dur: 0.45, r: 1.1 }); golpe67(x, y, { par: 0.05, des: 0.1, tie: 4.6, col: ANT67, r: 56, grieta: true, marca: 1.9, f: 1.6 });
  estalla67(x, y, 0.9, 12, ROSA67, 5, 14, 0, 3.14, 8, 2.2, 1.1); estalla67(x, y, 0.9, 6, ANT67, 4, 10, 0, 3.14, 6, 1.8, 0.9); SON67b.hbPum(x, y);
}
PINTA67.hb = (h, t, dtR, P3) => {
  if (t < h.t0) return; const H = P3(h.x, h.y, h.z), g = P3(h.x, h.y, 0), alto = clamp(h.z / 3, 0, 1);
  // dónde va a caer: el aviso en el suelo se cierra mientras baja
  const tr = (h.vz + Math.sqrt(Math.max(0, h.vz * h.vz + 2 * G_HB * h.z))) / G_HB, L = P3(h.x + h.vx * tr, h.y + h.vy * tr, 0), R = (0.6 + tr * 2.2) * M.PXM;
  PIN.anillo(L[0], L[1], R, 2.5, ANT67, 0.75, true); PIN.mancha(L[0], L[1], R * 0.8, R * 0.8 * M.SE, ANT67, 0.2, 1.4); PIN.anillo(L[0], L[1], 5, 2, BLANCO, 0.7);
  PIN.sombra(g[0], g[1], 9 - 4 * alto, 4 - 1.5 * alto, 0.5 - 0.3 * alto);
  const C = P3(h.x - h.vx * 0.12, h.y - h.vy * 0.12, h.z - h.vz * 0.12); cometa67(C, H, 6, ANT67, 0.9, { chispas: 0.3 });
  bola67(H, 6, ANT67, 1); PIN.anillo(H[0], H[1], 11, 1.5, POS67, 0.65); const a = t * 22 + h.sem; for (let i = 0; i < 2; i++) { const b = a + i * 3.1416; PIN.mancha(H[0] + Math.cos(b) * 11, H[1] + Math.sin(b) * 7, 4, 4, POS67, 1, 1.3); PIN.punto(H[0] + Math.cos(b) * 11, H[1] + Math.sin(b) * 7, BLANCO, 1, 1); }
  foco(H[0] + CX, H[1] + CY, 26, ANT67, 1.3, 0.5); if (h.primero) rotulo9('hb' + h.t0, h.x, h.y + h.z * 0.75 + 1.3, 'H̄', ANT67);
};
PINTA67.trampaH = (f, t, dtR, P3, u) => { const P = P3(f.x, f.y, 0.9), k = 1 - u; for (let i = 0; i < 3; i++) PIN.anillo(P[0], P[1], 6 + i * 5 + 20 * u, 2, i === 1 ? ORO67 : ANT67, k); PIN.mancha(P[0], P[1], 24 * k, 24 * k, ANT67, k, 1.5); };
PINTA67.hbPum = (f, t, dtR, P3, u) => {
  const k = 1 - u, P = P3(f.x, f.y, 0.9), e = Math.min(1, u * 5);
  if (u < 0.2) { const q = 1 - u / 0.2; PIN.mancha(P[0], P[1], 46 * q + 12, 40 * q + 10, ANT67, 0.65 * q, 1.3); PIN.mancha(P[0], P[1], 14 * q, 12 * q, BLANCO, 0.8 * q, 1.1); PIN.lente(P[0], P[1], 70, 10 * q); }
  for (const [a, cu] of f.pi) { let p0 = P; const n = 7; for (let i = 1; i <= n; i++) { const l = 4.4 * e * i / n, p = P3(f.x + Math.cos(a + cu * l * 0.5) * l, f.y + Math.sin(a + cu * l * 0.5) * l, 0.9), w = k * (0.5 + 0.5 * i / n); fxBanda(p0[0], p0[1], p[0], p[1], 6, ROSA67, w); fxRelleno(p0[0], p0[1], p[0], p[1], 2.6, ROSA_P, w, 0); p0 = p; } PIN.mancha(p0[0], p0[1], 10, 10, ROSA_P, k, 1.5); PIN.punto(p0[0], p0[1], BLANCO, k, 2); }      // los piones se curvan en el imán
  for (const sg of [-1, 1]) { const E = P3(f.x + Math.cos(f.ga) * sg * 8 * e, f.y + Math.sin(f.ga) * sg * 8 * e, 0.9); haz67(P, E, 4, AMB67, k); PIN.mancha(E[0], E[1], 10, 9, AMB67, k, 1.6); }
  PIN.anilloVivo(P[0], P[1], 8 + 80 * u, 2.4 * k + 0.5, ANT67, k); PIN.anillo(P[0], P[1], 6 + 50 * u, 2, ROSA67, k * 0.7); foco(P[0] + CX, P[1] + CY, 80, ANT67, 1.6 * k, 0.3 * k);
};

// ---------- registro de las cuatro ----------
registra67('positrones', { tipo: 'inst', fam: 0, rar: 2, n: 'Positron Cannon', c: 'Positron', ficha: 'Positrons that curve towards electrons. An electron they touch vanishes. Wherever one stops it makes two photons that cross the hall back to back.', fis: 'A positron and an electron annihilate into two 511 keV photons that fly in opposite directions. PET scanners in hospitals count them in pairs.', lic: 'The pull towards electrons is much stronger than real.' },
  { fuerza: 0, n: 'Positron Cannon', d: 'Seeks electrons. Every positron ends as two opposite photons', cad: 0.45, dano: 14, dispara: 'positrones', patada: 1.8, a67: 1, boca: POS67 },
  (q) => { base9(q); raya9(q, 4, 30, 52, 22, 4, '#ffb03a'); raya9(q, 4, 30, 52, 22, 1.4, '#ffffff'); brilla9(q, 28, 26, 16, 'rgba(255,240,200,0.8)'); ic9(q, circ9(22, 27, 7), '#ff5a50', '#a8302a', '#ffd0c8'); ic9(q, circ9(34, 25, 7), '#5aa8ff', '#2a5aa8', '#d0e8ff'); raya9(q, 19, 27, 25, 27, 1.6, '#ffffff'); raya9(q, 22, 24, 22, 30, 1.6, '#ffffff'); raya9(q, 31, 25, 37, 25, 1.6, '#ffffff'); },
  ['A positron meets an electron and both vanish. Two photons fly out back to back. That is a PET scan.', 'souto']);
registra67('separador', { tipo: 'tec', fam: 4, rar: 2, n: 'Charge Separator', c: 'Separator', ficha: 'Two plates split the floor ahead. Positive drifts to the blue plate, negative to the red one, and each gets a shock there. Neutrals stay put.', fis: 'An electric field pushes positive and negative charges opposite ways. The push is the same but light particles speed up far more, so an electron races while a proton crawls.', lic: 'The speeds are squeezed together so that protons still move.' },
  { n: 'Charge Separator', c: 'Separator', d: 'Plus to one plate, minus to the other. Neutrals stay', cd: 16 },
  (q) => { base9(q); ic9(q, rect9(6, 12, 9, 32), '#e04a40', '#902a24', '#ffb0a8'); ic9(q, rect9(41, 12, 9, 32), '#4a80e0', '#2a4a90', '#b0d0ff'); raya9(q, 8, 22, 13, 22, 2, '#ffffff'); raya9(q, 10.5, 19.5, 10.5, 24.5, 2, '#ffffff'); raya9(q, 43, 22, 48, 22, 2, '#ffffff'); for (let i = 0; i < 3; i++) { raya9(q, 20 + i * 6, 26, 24 + i * 6, 30, 2, '#ffd0ff'); raya9(q, 20 + i * 6, 34, 24 + i * 6, 30, 2, '#ffd0ff'); } },
  ['Plus one way, minus the other. Light electrons race across, heavy protons crawl. Neutrals ignore it.', 'souto']);
registra67('botella', { tipo: 'tec', fam: 4, rar: 2, n: 'Magnetic Bottle', c: 'Bottle', ficha: 'Two coils trap everything with charge, bouncing end to end. Neutrals walk out. When the field drops the prisoners spill out burned.', fis: 'A magnetic field stronger at both ends reflects charged particles like a pair of mirrors. Earth traps particles this way in the Van Allen belts.', lic: '' },
  { n: 'Magnetic Bottle', c: 'Bottle', d: 'Coils trap what has charge. Neutrals walk out', cd: 16 },
  (q) => { base9(q); q.strokeStyle = '#9fe8ff'; q.lineWidth = 1.6; for (const s of [-1, 1]) { q.beginPath(); q.moveTo(12, 28 + s * 5); q.bezierCurveTo(22, 28 + s * 17, 34, 28 + s * 17, 44, 28 + s * 5); q.stroke(); } for (const x of [10, 46]) { q.strokeStyle = '#11141a'; q.lineWidth = 6; q.beginPath(); q.ellipse(x, 28, 5, 12, 0, 0, 6.2832); q.stroke(); q.strokeStyle = '#e08a3a'; q.lineWidth = 4; q.stroke(); q.strokeStyle = '#ffd9a0'; q.lineWidth = 1; q.stroke(); } punto9(q, 26, 24, 3, '#ff5a50'); punto9(q, 32, 32, 3, '#5aa8ff'); },
  ['Varela here. The field is stronger at both ends, so charges bounce back. Earth does this in the Van Allen belts.', 'varela']);
registra67('antiatomos', { tipo: 'inst', fam: 1, rar: 3, n: 'Antihydrogen', c: 'Antiatoms', ficha: 'Lobs neutral antiatoms that fall where you aim. They annihilate with any matter they touch, charged or not. Antimatter they only knock aside.', fis: 'An antiproton and a positron make antihydrogen, as ALPHA does at CERN. It annihilates into pions and photons. In 2023 ALPHA saw it fall like ordinary matter.', lic: 'Annihilation is not a force you choose. It hits all matter except neutrinos. On antimatter it only scatters by the strong force.' },
  { fuerza: 1, n: 'Antihydrogen', d: 'Neutral antiatoms that annihilate with any matter', cad: 0.95, dano: 26, dispara: 'antiatomos', alcance: 11, patada: 3.5, a67: 1, boca: ANT67 },
  (q) => { base9(q); brilla9(q, 28, 26, 20, 'rgba(120,230,255,0.7)'); q.strokeStyle = 'rgba(255,90,80,0.9)'; q.lineWidth = 2; q.beginPath(); q.ellipse(28, 26, 16, 9, -0.3, 0, 6.2832); q.stroke(); ic9(q, circ9(28, 26, 7), '#8fe8ff', '#3a98b8', '#ffffff'); punto9(q, 43, 21, 3, '#ff5a50'); raya9(q, 25, 26, 31, 26, 1.6, '#11141a'); },
  ['Varela here. Antihydrogen has no charge, so nothing steers it. It annihilates with anything. And yes, it falls.', 'varela']);
