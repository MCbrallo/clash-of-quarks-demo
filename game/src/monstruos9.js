// Monstruos y jefes de los niveles 2 a 5.
// Todo lo de aquí se engancha con una línea por sitio en juego.js (paso, mata, efectoW, transforma, mundo) y en dibuja.js (monstruo y mundo).
// Cada tipo nuevo lleva m9: true en TIPOS. Su paso, su dibujo, su muerte y lo que le hace la W viven en M9[tipo].
// Los jefes se registran en JEFES9[id] = { entra(), reintento() } y niveles.js los llama desde entraJefe.
// Modo de prueba: window.__saca('jefeZ'), window.__saca('bengala', 3). Física de cada uno en su ficha. Lo que es licencia se dice en RIGOR.
globalThis.JEFES9 = globalThis.JEFES9 || {}; globalThis.NACE9 = globalThis.NACE9 || {};
const M9 = {};
const M9_GRIS = [0.6, 0.66, 0.75], M9_E = [0.35, 0.55, 1], M9_MU = [0.4, 0.95, 1], M9_TAU = [1, 0.55, 0.2], M9_ORO = [1, 0.82, 0.35];
function m9Tipo(id, o, tabla) { TIPOS[id] = Object.assign({ m9: true, an: 4, at: 4, dur: 1, cd: [2, 3] }, o); for (let i = 0; i < 3; i++) TABLA[i][id] = tabla[i]; }
const m9S = () => G.m9 || (G.m9 = { b: [], quemas: [], rayos: [], trazas: [], cruces: [], conos: [], barras: [] });
const m9Sp = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };
const m9Vivos = () => G.mon.reduce((n, q) => n + (q.muerto ? 0 : 1), 0);
const m9Suave = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
const m9Lejos = (x, y) => [clamp(x, -LIM.x + 1, LIM.x - 1), clamp(y, LIM.y0 + 1, LIM.y1 - 1)];
// Si se está en la práctica del bestiario. La práctica no da premios, piezas, sigma ni texto de victoria del nivel
function m9Practica() { try { const UI = typeof window !== 'undefined' && window.__coq && window.__coq.ui; return !!(UI && UI.practica); } catch (e) { return false; } }
function m9Radio(txt, quien, dur) {
  if (Array.isArray(txt)) txt = txt.join(' '); if (!txt || !String(txt).trim()) return;      /* Nunca una caja de radio vacía */
  const UI = window.__coq && window.__coq.ui; if (!UI || !UI.t && UI.t !== 0) return; const r = { txt, t0: UI.t, dur: dur || 5.5, quien: quien || 'souto' };      /* UI vive dentro del cierre de principal.js, se coge por __coq */
  if (UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur)) { UI.radioCola = (UI.radioCola || []).concat([r]).slice(-2); return; } UI.radio = r; SON.radio && SON.radio(); }
// Un rayo de luz (fotón) que sale de (x, y) en la dirección ang y llega L metros. Daña lo que tiene carga en su línea y al físico si lo pilla.
function m9Gamma(x, y, ang, L, de, danoJ, fuente) {
  const nx = Math.cos(ang), ny = Math.sin(ang), J = G.J; m9S().rayos.push({ x, y, ang, L, t0: G.t });
  for (const o of G.mon.slice()) { if (o === de || o.muerto || o.est === 'nace' || !TABLA[0][o.t] || TIPOS[o.t].jefe) continue; const dx = o.x - x, dy = o.y - y, sl = dx * nx + dy * ny; if (sl > 0 && sl < L && Math.abs(dx * ny - dy * nx) < TIPOS[o.t].r + 0.35) danaMonstruo(o, 0, 18 * J.m.danF, x, y); }
  if (danoJ && distSeg(J.x, J.y, x, y, x + nx * L, y + ny * L) < 0.55) danaJugador(danoJ, x, y, [1, 0.95, 0.7], fuente || 'foton');
}
// Una bala: algo que sale disparado y pega si te pilla. w es su giro (una carga en el campo de la cámara de burbujas), traza si deja burbujas.
function m9Bala(o) { o.t0 = G.t; o.pts = o.traza ? [[o.x, o.y]] : null; m9S().b.push(o); return o; }
// ---------- los enganches ----------
function m9Paso(m, dt) {
  const T = TIPOS[m.t], F = M9[m.t]; if (!F) return;
  if (T.jefe) { F.paso(m, dt); return; }
  m.golpe -= dt; m.cd -= dt; m.cae += dt; m.x += m.kx * dt; m.y += m.ky * dt; m.kx *= 0.86; m.ky *= 0.86;
  if (m.est === 'nace') { m.q += dt / m.dur; const u = Math.min(1, m.q); m.x = m.ox + (m.nx - m.ox) * u; m.y = m.oy + (m.ny - m.oy) * u; m.z = (F.alto0 || 0) * u + 2.4 * 4 * u * (1 - u); if (u >= 1) { m.est = 'vive'; m.z = F.alto0 || 0; m.cae = 0; } return; }
  if (m.atur > 0) { m.atur -= dt; m.x = clamp(m.x, -LIM.x, LIM.x); m.y = clamp(m.y, LIM.y0, LIM.y1); return; }
  const J = G.J, dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.001; F.paso(m, dt, d, dx / d, dy / d);
  if (!m.muerto) { m.x = clamp(m.x, -LIM.x, LIM.x); m.y = clamp(m.y, LIM.y0, LIM.y1); }
}
function m9Mata(m, fuerza) {
  if (m.deZ) m9ZMide(m, fuerza);
  const F = M9[m.t]; if (!F || !TIPOS[m.t].m9) return false;
  if (TIPOS[m.t].jefe) return true;                                  // el jefe decide en su paso si muere y cómo
  return F.mata ? !!F.mata(m, fuerza) : false;
}
function m9W(m) { const F = M9[m.t]; if (!F || !F.W || m.muerto || m.est === 'nace' || m.sale) return null; return F.W(m) ? 'm9' : null; }
function m9Transforma(m, s) { const F = M9[m.t]; if (!F || !F.W || m.muerto || m.est === 'nace') return false; if (!F.W(m)) { if (F.noW && G.t - (m.tNo || -9) > 0.8) { m.tNo = G.t; texto(m.x, m.y + 0.8, F.noW, M9_GRIS); SON.nopuede(m.x, m.y); } return false; } return !!F.transforma(m, s); }
function m9Mundo(dt) {
  const S = m9S(), J = G.J, t = G.t;
  for (const b of S.b) {
    if (b.fin2) continue;
    if (b.w) { const c = Math.cos(b.w * dt), s = Math.sin(b.w * dt), vx = b.vx * c - b.vy * s; b.vy = b.vx * s + b.vy * c; b.vx = vx; }
    const x0 = b.x, y0 = b.y; b.x += b.vx * dt; b.y += b.vy * dt; if (b.pts && Math.hypot(b.x - b.pts[b.pts.length - 1][0], b.y - b.pts[b.pts.length - 1][1]) > 0.5) b.pts.push([b.x, b.y]);
    if (!b.hecho && distSeg(J.x, J.y, x0, y0, b.x, b.y) < b.r) { if (danaJugador(b.dano, x0, y0, b.col, b.fuente)) { b.hecho = true; if (b.para) b.fin2 = t; } }
    if (b.barras) for (const r of S.barras) if (Math.hypot(r.x - b.x, r.y - b.y) < 0.9) { b.fin2 = t; texto(r.x, r.y + 3, 'absorbed by the rod', [0.6, 0.9, 1]); chispas(...pies(r.x, r.y, 1), 14, [0.7, 0.9, 1], [0.3, 0.6, 1], 30, 140, 0, Math.PI, 0, 0.4); }
    const fuera = Math.abs(b.x) > LIM.x + 0.5 || b.y < LIM.y0 - 0.5 || b.y > LIM.y1 + 0.5;
    if (fuera || t - b.t0 >= b.dur) { b.fin2 = t; if (b.pts) S.trazas.push({ pts: b.pts, t0: t, col: b.col, vida: b.vidaTraza || 12 }); if (b.fin) b.fin(b, fuera); }
  }
  S.b = S.b.filter(b => !b.fin2 || t - b.fin2 < 0.3); S.quemas = S.quemas.filter(q => t - q.t0 < 1.2); S.rayos = S.rayos.filter(r => t - r.t0 < 0.3); S.trazas = S.trazas.filter(r => t - r.t0 < r.vida); S.cruces = S.cruces.filter(c => !c.fuera);
  S.conos = S.conos.filter(c => t < c.t1 + 0.4);
  for (const c of S.conos) if (!c.hecho && t >= c.t1) { c.hecho = true; c.pega(c); }
  for (const o of G.objetos) if (o.act9 && !o.fuera && t - o.act9 < 14 && t >= (o.sig9 || 0)) { o.sig9 = t + 4; const a = azar() * 6.283, n = engendra('chispa', clamp(o.x + Math.cos(a) * 1.6, -LIM.x, LIM.x), clamp(o.y + Math.sin(a) * 1.6, LIM.y0, LIM.y1), { x: o.x, y: o.y }); n.cd = 2; flecha(o.x, o.y, a + Math.PI, n, false); texto(o.x, o.y + 2.6, 'activated. Beta decay', [0.5, 1, 0.5]); }
  if (G.jefe && G.jefe.m && M9[G.jefe.m.t] && M9[G.jefe.m.t].mundo) M9[G.jefe.m.t].mundo(G.jefe.m, dt);
}
function m9Dibuja(m, S, pon, dtR) {
  const F = M9[m.t]; if (!F) return;
  if (m.est === 'nace') { const u = Math.min(1, m.q), p = pies(m.x, m.y, m.z), c = S(pant(m.ox, m.oy, 1)), q = S(p); PIN.linea(c[0], c[1], q[0], q[1], 2 + 4 * u, ROSA_P, 0.25 + 0.3 * u, 2.5);
    pon({ f: F.frame0 || (m.t + '_m0'), mx: p[0], my: p[1], alto: TIPOS[m.t].alto, ex: (0.4 + 0.6 * u) * (m.esc || 1), ey: (0.4 + 0.6 * u) * (m.esc || 1), tinte: [ROSA_P[0], ROSA_P[1], ROSA_P[2], 0.85 - 0.5 * u], amb: AMB_S, rs: TIPOS[m.t].rs, z: m.z, gx: m.x, gy: m.y, orden: pant(m.x, m.y)[1] }); return; }
  F.dibuja(m, S, pon, dtR);
}
function m9DibujaMundo(S, pon, dtR) {
  const W = m9S(), t = G.t;
  for (const q of W.quemas) { const k = 1 - (t - q.t0) / 1.2, a = S(pies(q.x0, q.y0)), b = S(pies(q.x1, q.y1)); { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let q = 0; q <= L; q += 10) PIN.sombra(a[0] + (b[0] - a[0]) * q / L, a[1] + (b[1] - a[1]) * q / L, 10, 5, 0.3 * k); } fxRelleno(a[0], a[1], b[0], b[1], 3 + 4 * k, [1, 0.5, 0.2], 0.55 * k, 0); }      /* la quemadura del suelo es una franja con cuerpo y suelo tostado, no una línea */
  for (const r of W.rayos) { const k = 1 - (t - r.t0) / 0.3, a = S(pies(r.x, r.y, 0.9)), b = S(pies(r.x + Math.cos(r.ang) * r.L, r.y + Math.sin(r.ang) * r.L, 0.9)); fxTubo(a[0], a[1], b[0], b[1], 3.5 + 6 * Math.sqrt(k), [1, 0.9, 0.6], Math.min(1, 0.3 + k), { sem: r.t0 * 7, v: 600, luz: 1.6, fil: 0 }); { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (let q = 0; q <= L; q += 12) PIN.sombra(a[0] + (b[0] - a[0]) * q / L, a[1] + (b[1] - a[1]) * q / L + 14, 9, 4, 0.25 * k); }      /* el fotón gordo, sin hebras que se lean como dos rayas, con su sombra en el suelo */ if (k > 0.7) PIN.mancha(a[0], a[1], 16 * k, 16 * k, BLANCO, k, 1.3); }      /* el fotón de alta energía con cuerpo, núcleo y textura que corre a la luz */
  for (const r of W.trazas) { const k = Math.min(1, (r.vida - (t - r.t0)) / 2); for (let i = 1; i < r.pts.length; i += 1) { const a = S(pies(r.pts[i - 1][0], r.pts[i - 1][1], 0.05)), b = S(pies(r.pts[i][0], r.pts[i][1], 0.05)); PIN.mancha(b[0], b[1], 3, 3, r.col, 0.55 * k, 1.4); if (i % 2) PIN.mancha((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 2, 2, BLANCO, 0.5 * k, 1.2); } }
  for (const b of W.b) { if (b.fin2) { const k = 1 - (t - b.fin2) / 0.3, p = S(pies(b.x, b.y, 0.8)); PIN.mancha(p[0], p[1], 22 * k + 4, 22 * k + 4, b.col, k, 1.5); PIN.anilloVivo(p[0], p[1], 4 + 18 * (1 - k), 1.5 * k + 0.5, mezcla(b.col, BLANCO, 0.5), k); if (!b.v11 && SUENA) { b.v11 = 1; chispas(p[0] + CX, p[1] + CY, 8, BLANCO, b.col, 50, 160, 0, Math.PI, 300, 0.45); } continue; }
    const p = S(pies(b.x, b.y, 0.8)), q = S(pies(b.x - b.vx * 0.09, b.y - b.vy * 0.09, 0.8)), Lb = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1, g = S(pies(b.x, b.y));      /* la bala es un cometa con cabeza, cola que se afila y sombra en el suelo */
    PIN.sombra(g[0], g[1], 9, 3.5, 0.35); fxCometa(p[0], p[1], (p[0] - q[0]) / Lb, (p[1] - q[1]) / Lb, Lb + 6, 4.2, b.col, 1, { chispas: dtR * 30 }); foco(p[0] + CX, p[1] + CY, 18, b.col, 1.1, 0.45);
    if (b.pts) for (let i = Math.max(1, b.pts.length - 30); i < b.pts.length; i++) { const a = S(pies(b.pts[i][0], b.pts[i][1], 0.05)); PIN.mancha(a[0], a[1], 3, 3, b.col, 0.6, 1.4); } }
  for (const c of W.conos) { const k = clamp((t - c.t0) / (c.t1 - c.t0), 0, 1), late = 0.75 + 0.25 * Math.sin(t * 24), al = c.hecho ? Math.max(0, 1 - (t - c.t1) / 0.4) : (0.45 + 0.55 * k) * late, o = S(pies(c.x, c.y)), L = c.L * (c.hecho ? 1 : k), cl = mezcla(c.col, BLANCO, 0.45);      /* el cono con suelo oscuro, cuerpo, frente que avanza y chorros con volumen */
    for (let i = 1; i <= 8; i++) { const r = c.L * i / 8.5, w = Math.tan(c.ab) * r * M.PXM, q = S(pies(c.x + Math.cos(c.ang) * r, c.y + Math.sin(c.ang) * r)); PIN.sombra(q[0], q[1], w, w * 0.6, 0.18 * al); if (r <= L) PIN.mancha(q[0], q[1], w * 1.1, w * 0.7, c.col, (0.14 + 0.16 * k) * al, 1.2); }
    for (const sg of [-1, 1]) { const b = S(pies(c.x + Math.cos(c.ang + sg * c.ab) * c.L, c.y + Math.sin(c.ang + sg * c.ab) * c.L)); fxBanda(o[0], o[1], b[0], b[1], 3, c.col, 0.35 * al); PIN.linea(o[0], o[1], b[0], b[1], 2, c.col, al, 2.4); }
    { let px = null, py = null; for (let i = 0; i <= 8; i++) { const an = c.ang - c.ab + 2 * c.ab * i / 8, q = S(pies(c.x + Math.cos(an) * L, c.y + Math.sin(an) * L)); if (px !== null) { fxBanda(px, py, q[0], q[1], 2.5, c.col, 0.5 * al); PIN.linea(px, py, q[0], q[1], 1.8, cl, al, 2); } px = q[0]; py = q[1]; } }
    if (c.hecho && t - c.t1 < 0.3) { const kk = 1 - (t - c.t1) / 0.3; PIN.mancha(o[0], o[1] - 10, 30 * kk, 30 * kk, BLANCO, kk, 1.3); for (let i = 0; i < 7; i++) { const an = c.ang + (i - 3) * c.ab / 3, b = S(pies(c.x + Math.cos(an) * c.L * (0.4 + 0.6 * (1 - kk)), c.y + Math.sin(an) * c.L * (0.4 + 0.6 * (1 - kk)), 0.8)); fxBanda(o[0], o[1] - 10, b[0], b[1], 5 * kk + 1, c.col, 0.8 * kk); PIN.linea(o[0], o[1] - 10, b[0], b[1], 2, cl, kk, 2.5); PIN.mancha(b[0], b[1], 9, 9, c.col, kk, 1.5); }
      foco(o[0] + CX, o[1] + CY, 40, c.col, 1.6 * kk, 0.6 * kk); if (!c.v11 && SUENA) { c.v11 = 1; tiembla(2); } } }
  for (const c of W.cruces) { const p = S(pies(c.x, c.y)), k = clamp(1 - (t - c.t0) / c.dur, 0, 1), late = 0.6 + 0.4 * Math.sin(t * 14); for (const [dx, dy] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) PIN.linea(p[0], p[1], p[0] + dx * 9, p[1] + dy * 6, 3, c.tocada ? BLANCO : AMAR, (c.tocada ? 0.6 : 0.95) * late, 3); PIN.anillo(p[0], p[1], 12, 2, AMAR, 0.8 * k, true); PIN.mancha(p[0], p[1], 16, 12, AMAR, 0.6 * late, 1.6); }
  for (const r of W.barras) { const p = S(pies(r.x, r.y)), cae = Math.max(0, 1 - (t - r.t0) / 0.5), top = S(pies(r.x, r.y, 4.6 + cae * 9)); PIN.linea(p[0], p[1] - cae * 200, top[0], top[1], 7, [0.35, 0.38, 0.48], 0.9, 1); for (let i = 0; i < 4; i++) { const a = S(pies(r.x, r.y, 0.4 + i * 0.5 + cae * 9)); PIN.linea(a[0] - 4, a[1], a[0] + 4, a[1] - 3, 3, i % 2 ? [0.1, 0.1, 0.1] : AMAR, 0.8, 1); } PIN.mancha(p[0], p[1], 14, 6, [0.5, 0.8, 1], 0.4, 1.5); }
  for (const o of G.objetos) if (o.act9 && !o.fuera && t - o.act9 < 14) { const p = S(pies(o.x, o.y, 0.7)), late = 0.6 + 0.4 * Math.sin(t * 6); PIN.mancha(p[0], p[1], 30, 24, [0.4, 1, 0.4], 0.5 * late, 1.6); foco(p[0] + CX, p[1] + CY, 26, [0.4, 1, 0.4], 0.8 * late, 0.4); }
  if (G.jefe && G.jefe.m && M9[G.jefe.m.t] && M9[G.jefe.m.t].mundoD) M9[G.jefe.m.t].mundoD(G.jefe.m, S, pon, dtR);
  for (const f of m9S().fin || []) if (M9[f.t] && M9[f.t].finD) M9[f.t].finD(f, S, pon, dtR);
}
// pinta un sprite del monstruo con el destello de golpe y el violeta de la W
function m9Spr(pon, m, f, o) {
  const T = TIPOS[m.t], z = (o && o.z !== undefined) ? o.z : (m.z || 0), p = pies(m.x, m.y, z), t = G.t; let tinte = (o && o.tinte) || null;
  let gk = 0; if (m.golpe > 0) { const gf = typeof golpeFl === 'function' ? golpeFl(m, t) : 1; gk = Math.min(1, m.golpe / 0.09) * gf; if (gf > 0.5 || !tinte) tinte = [1, 0.95, 0.75, 0.6 * gk]; }
  if (m.tCambio && t - m.tCambio < 0.6) tinte = [VIOL[0], VIOL[1], VIOL[2], 0.85 * (1 - (t - m.tCambio) / 0.6)];
  const q = Object.assign({ f, mx: p[0] + ((o && o.dx) || 0), my: p[1] + ((o && o.dy) || 0), alto: T.alto, ex: 1, ey: 1, esp: m.esp, alfa: 1, amb: AMB_S, refl: z < 0.1, rs: T.rs, z, gx: m.x, gy: m.y, orden: pant(m.x, m.y)[1], ente: m }, o || {}, { tinte });      /* ente lleva al kit el borde por carga */
  m.fUlt = q.f; m.espUlt = q.esp; m.hueUlt = q.hue;      /* El cuerpo de este fotograma, para que la caída sea el mismo dibujo en su vista */
  if (gk > 0) { q.ex = (q.ex || 1) * (1 + 0.14 * gk); q.ey = (q.ey || 1) * (1 - 0.12 * gk); } pon(q);      /* D908b: al recibir se aplasta un instante */
}
const m9Aro = (x, y, r, col, al) => { PIN.sombra(x, y, r, r * M.SE, 0.3 * al); PIN.mancha(x, y, r * 1.05, r * M.SE * 1.05, col, 0.16 * al, 1.1); PIN.anillo(x, y, r, 2.6, col, al); PIN.anillo(x, y, Math.max(2, r - 5), 1, col, 0.5 * al, true); };      /* aro con suelo oscuro y cuerpo */
const m9Raya = (x0, y0, x1, y1, col, al, tr) => { for (let q = 0, L = Math.hypot(x1 - x0, y1 - y0) || 1; q <= L; q += 9) PIN.sombra(x0 + (x1 - x0) * q / L, y0 + (y1 - y0) * q / L, 6, 4, 0.22 * al); fxBanda(x0, y0, x1, y1, 4, col, 0.3 * al); PIN.linea(x0, y0, x1, y1, 2.4, col, al, 2.6, tr || 0, tr ? -G.t * 60 : 0); };      /* la raya de aviso lleva banda de color y suelo oscuro */
const m9Fin = (u) => u > 0.82 && Math.floor(G.t * 20) % 2 ? 0.35 : 1;

// ================= JEFES: la plantilla =================
// Entrada de cine con la cámara, barra con nombre y cifra real, tres fases, muerte propia y radio de dos líneas como mucho.
function m9Jefe(tipo, x, y, hpBase, entra) {
  const J = G.J; if (G.jefe && G.jefe.m && !G.jefe.m.muerto) { G.jefe.m.muerto = true; }
  const e = G.estres; G.estres = true; const m = engendra(tipo, x, y); G.estres = e;
  const k = G.nivJefeVida || (G.c9 ? CURVA9.jefeVida(G.oleada) : 0.55), hpMax = Math.round(hpBase * k);
  Object.assign(m, { est: 'jefe', hp: hpMax, hpAnt: hpMax, e9: 'entra', jt: 0, arm: 0, z: 0, cd: 2 });
  G.jefe = { id: m.id, t0: G.t, hpMax, fase: 1, tFase: G.t, m, tipo, entra, rot: null }; G.jefes++; J.inv = Math.max(J.inv, entra + 0.4);
  for (const o of G.mon) if (o !== m && !o.muerto && !TIPOS[o.t].jefe) { o.muerto = true; evento(4, o.t); const p = pies(o.x, o.y, 0.8); chispas(p[0], p[1], 10, BLANCO, CIAN, 30, 140, 0, Math.PI * 2, 0, 0.5); efecto({ k: 'onda', x: o.x, y: o.y, z: 0.6, r0: 4, r1: 30, dur: 0.4, col: CIAN, gr: 1 }); }      // la sala se vacía para el jefe: lo que quedaba lo apunta el detector. Durante la entrada nada te hace daño
  G.haces.length = 0; SON.aviso(m.x, m.y); SON.hazCarga(1.6, m.x, m.y); tiembla(3);
  if (typeof CINE !== 'undefined' && !CINE) { const p = pies(x, y, 1.5); CINE = { cam: [p[0] - VW / 2, p[1] - VH * 0.55], vel: 2.2, m9: true }; }
  return m;
}
function m9FinEntrada(m) { m.e9 = 'vive'; m.jt = 0; m.arm = 1; if (typeof CINE !== 'undefined' && CINE && CINE.m9) CINE = null; }
function m9Rotulo(s, sub) { if (G.jefe) G.jefe.rot = { s, sub, t0: G.t }; tiembla(6); G.destello = Math.max(G.destello, 0.35); SON.hito(); }
function m9PonFase(m, f, rot, sub) { const B = G.jefe; if (!B || B.fase >= f) return false; B.fase = f; B.tFase = G.t; for (let i = 0; i < 15; i++) evento(6); m9Rotulo(rot, sub); return true; }
// armadura: lo que entra de verdad. Se mira después del golpe, así vale para cualquier arma, también las de armas9.js
function m9Armadura(m) {
  if (m.hpAnt !== undefined && m.hp < m.hpAnt) { const k = m.e9 === 'vive' ? m.arm : 0, d = m.hpAnt - m.hp; m.hp = m.hpAnt - d * k;
    if (k < 0.5 && G.t - (m.tReb || -9) > 1.1) { m.tReb = G.t; texto(m.x + ent(-1, 1), m.y + 3.6, m.armTxt || 'it does not go in', M9_GRIS); } }
}
function m9Muere(m, dur) { if (m.e9 === 'muere') return; m.e9 = 'muere'; m.jt = 0; m.arm = 0; m.durMuere = dur; G.J.inv = Math.max(G.J.inv, dur + 0.5); for (const o of G.mon) if (o !== m && !o.muerto && !TIPOS[o.t].jefe) o.atur = Math.max(o.atur || 0, dur); m9S().b.length = 0; m9S().conos.length = 0; G.haces.length = 0;
  // la muerte de un jefe es el final de la noche. La cámara mira entre el físico y el jefe hasta m9Cierra, que la suelta
  if (G.jefe && G.jefe.m === m && m.t !== 'jefeOmega' && typeof CINE !== 'undefined' && !CINE) {      /* el Omega dibuja su foto de 1964 alrededor del físico, que la cámara ya sigue */ const J = G.J, p = pies((m.x + J.x) / 2, (m.y + J.y) / 2, 1.5); CINE = { cam: [p[0] - VW / 2, p[1] - VH * 0.42], vel: 2.0, m9: true }; } }      /* 0,42 y no 0,55, que la caja de la radio va abajo en el centro y tapaba el derrumbe */
function m9Cierra(m, txt) {
  const B = G.jefe, prac = m9Practica(); m.muerto = true; G.total++; G.jefe = null; G.jefeGanado++; G.tJefe = G.t - (B ? B.t0 : G.t); SON.hito();
  if (prac) { for (const o of G.mon) if (o.jefe9) o.muerto = true; if (typeof CINE !== 'undefined' && CINE && CINE.m9) CINE = null; return; }      /* En la práctica el jefe roto no da texto de victoria, música, sigma, medida ni piezas. Solo sale PRACTICE DONE */
  SON.victoria && SON.victoria();
  texto(G.J.x, G.J.y + 4, txt, AMAR); mide(m.t); for (let i = 0; i < 20; i++) evento(6, '*'); for (const o of G.mon) if (o.jefe9) o.muerto = true;
  if (typeof CINE !== 'undefined' && CINE && CINE.m9) CINE = null; if (!G.fin) { finOleada(2); G.J.hp = Math.min(100, G.J.hp + 40); }
}
function m9Reintento(fr) {      // Control te saca y la fase vuelve a empezar (como el núcleo de plomo)
  const B = G.jefe; if (!B || !B.m || G.reintento) return false; const J = G.J, m = B.m; G.reintento = G.t; J.hp = 60; J.inv = 2.5; G.destello = 1; tiembla(6); SON.hito(); texto(J.x, J.y + 2.6, 'Again', AMAR);
  for (const o of G.mon) if (o !== m && !o.jefe9) o.muerto = true; G.haces.length = 0; m9S().b.length = 0; m9S().conos.length = 0;
  m.hp = m.hpAnt = Math.max(m.hp, B.hpMax * fr[B.fase - 1]); const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 1; J.x = clamp(m.x + dx / d * 12, -LIM.x + 1, LIM.x - 1); J.y = clamp(m.y + dy / d * 12, LIM.y0 + 1, LIM.y1 - 1); J.vx = J.vy = 0; return true;
}
// La barra de los jefes nuevos. La llama hud.js (ujefe) con una línea de niveles.js.
function m9Barra(ui) {
  const B = G.jefe; if (!B || !B.m || !TIPOS[B.m.t] || !TIPOS[B.m.t].m9) return false; const F = M9[B.m.t], m = B.m, t = G.t, ctx = UI_CTX, w = 300, x = Math.round(VW / 2 - w / 2), y = 6, ed = t - B.t0, info = F.barra(m, B);
  const col = info.col || '#ffd940'; hplaca(x, y, w, 36, col, { c: 5, relleno: 'rgba(14,10,24,0.9)' });
  ptx(info.n, x + 8, pcentro(y + 11, 20, 'Jersey'), 20, K.crema, 'left'); ptx(info.cifra, x + w - 8, pcentro(y + 11, 20, 'Jersey'), 20, info.colCifra || H_C.amb, 'right');
  hbarra(x + 8, y + 21, w - 16, 5, clamp(info.u === undefined ? m.hp / B.hpMax : info.u, 0, 1), 1, { l: col, luz: '#fff2d0', s: info.colS || '#7a3aa0', v: '#1a1020' });
  ctx.fillStyle = H_C.tinta; for (const q of info.cortes || [0.66, 0.33]) ctx.fillRect(x + 8 + Math.round((w - 16) * q), y + 19, 1, 9);
  const pips = info.pips || [0, 1, 2].map(i => i < B.fase); pips.forEach((on, i) => { const px = x + w / 2 - 13 + i * 10; ctx.fillStyle = H_C.tinta; ctx.fillRect(px - 1, y + 28, 8, 5); ctx.fillStyle = on ? (info.colPip || col) : '#3a3448'; ctx.fillRect(px, y + 29, 6, 3); });
  if (info.extra) info.extra(ctx, x, y + 40, w);
  HUD_POS.oleada = [VW / 2, y + 18, w / 2 + 4, w, 36];
  if (ed < B.entra + 0.6) { const al = ed < 0.3 ? ed / 0.3 : ed > B.entra ? Math.max(0, 1 - (ed - B.entra) / 0.6) : 1; ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = 'rgba(8,8,18,0.8)'; ctx.fillRect(0, VH - 150, VW, 64);
    for (let i = 0; i < VW; i += 16) { ctx.fillStyle = Math.floor(i / 16 + t * 6) % 2 ? col : '#1a1408'; ctx.fillRect(i, VH - 150, 16, 3); ctx.fillRect(i, VH - 89, 16, 3); }
    ptx(info.titulo || info.n, VW / 2, VH - 142, 40, col, 'center', { filo: '#1a0a2a', grueso: 4 }); ptx(info.sub || '', VW / 2, VH - 108, 16, K.crema, 'center'); ctx.restore(); }
  if (B.rot && t - B.rot.t0 < 1.6) { const u = (t - B.rot.t0) / 1.6, al = Math.min(1, u * 6, (1 - u) * 3); ctx.save(); ctx.globalAlpha = al; ptx(B.rot.s, VW / 2, Math.round(VH * 0.3), 44, col, 'center', { filo: '#1a0a2a', grueso: 4 }); if (B.rot.sub) ptx(B.rot.sub, VW / 2, Math.round(VH * 0.3) + 44, 16, K.crema, 'center'); ctx.restore(); }
  return true;
}

// ================= MONSTRUO NIVEL 3. BENGALA, EL PIÓN NEUTRO =================
// Un quark y su antiquark del mismo sabor, sin carga. En el 98,8 % de los casos se deshace en dos fotones opuestos. El Fotón no lo toca porque no tiene carga.
m9Tipo('bengala', { hp: 30, r: 0.55, vel: 2.6, rs: [9, 3], q: 2, alto: 22 }, [0, 2, 1]);
M9.bengala = { alto0: 0.9,
  paso(m, dt, d, ux, uy) { const t = G.t;
    if (m.vida9 === undefined) { m.vida9 = 3.2 + 2.5 * expo(); m.z = 0.9; m.ang = azar() * 6.283; }
    if (m.est === 'vive') { m.vida9 -= dt; m.ang += dt * 0.9; const tx = G.J.x + Math.cos(m.ang) * 5.5, ty = G.J.y + Math.sin(m.ang) * 4, ex = tx - m.x, ey = ty - m.y, el = Math.hypot(ex, ey) || 1, v = Math.min(TIPOS.bengala.vel, el * 2); m.x += ex / el * v * dt; m.y += ey / el * v * dt; m.anda = true; m.esp = ux < 0; m.z = 0.9 + 0.08 * Math.sin(t * 9 + m.id);
      if (m.vida9 <= 0) { m.est = 'ataca'; m.q = 0; m.dang = azar() * Math.PI; SON.carga(0.8, m.x, m.y); } return; }
    if (m.est === 'ataca') { m.q += dt / 0.8; if (m.q >= 1) { m.muerto = true; G.decaidos.bengala = (G.decaidos.bengala || 0) + 1; mide('bengala'); const nx = Math.cos(m.dang), ny = Math.sin(m.dang); for (const s of [0, Math.PI]) { m9Gamma(m.x, m.y, m.dang + s, 9, m, 14, 'bengala'); m9S().quemas.push({ x0: m.x, y0: m.y, x1: m.x + Math.cos(m.dang + s) * 9, y1: m.y + Math.sin(m.dang + s) * 9, t0: t }); }
        SON.gamma(m.x, m.y); tiembla(2.5); G.destello = Math.max(G.destello, 0.2); const p = pies(m.x, m.y, 1); chispas(p[0], p[1], 16, BLANCO, [1, 0.95, 0.7], 80, 260, 0, Math.PI, 0, 0.35); efecto({ k: 'luz', x: m.x, y: m.y, z: 1, dur: 0.25, col: BLANCO, r: 40, fz: 2.5, lf: 0.9 }); texto(m.x, m.y + 1.8, 'π⁰ → γγ', BLANCO); } }
  },
  noW: 'neutral pion. It decays by light, not by the W',
  dibuja(m, S, pon) { const t = G.t, at = m.est === 'ataca', f = at ? 'bengala_a' + Math.min(2, Math.floor(m.q * 3)) : 'bengala_m' + Math.floor(((t / 0.3 + m.id * 0.3) % 1) * 4), jit = Math.round(Math.sin(t * 40 + m.id) * (at ? 1 : 0.6));
    m9Spr(pon, m, f, { dx: jit, refl: false });
    const c = S(pies(m.x, m.y, m.z + 0.5)); if (at) { const k = m.q, late = 0.5 + 0.5 * Math.sin(t * 34); PIN.mancha(c[0], c[1], 8 + 18 * k, 8 + 18 * k, BLANCO, 0.4 + 0.5 * k, 1.5); foco(c[0] + CX, c[1] + CY, 20, BLANCO, 1.2 * k, 0.5 * k);
      for (const s of [0, Math.PI]) { const a = m.dang + s, p0 = S(pies(m.x, m.y, 0.9)), p1 = S(pies(m.x + Math.cos(a) * 9, m.y + Math.sin(a) * 9, 0.9)); fxCarril(p0[0], p0[1], p1[0], p1[1], 9, k, [1, 0.93, 0.75], 0.9 + 0.1 * late); }
      { const p0 = S(pies(m.x, m.y, 0.9)); PIN.mancha(p0[0], p0[1], 14 + 14 * k, 9 + 8 * k, [1, 0.95, 0.8], 0.45 + 0.4 * k, 1.4); PIN.anilloVivo(p0[0], p0[1], 8 + 10 * k, 1.5, BLANCO, 0.4 + 0.5 * k); } }      /* un solo pasillo relleno de lado a lado, los dos fotones salen opuestos desde el centro que brilla */      /* los dos pasillos de los fotones, con volumen */
    else PIN.mancha(c[0], c[1], 7, 7, [1, 0.95, 0.8], 0.35, 1.5); }
};

// ================= MONSTRUO NIVEL 4. POSITRONIO =================
// Un electrón y un positrón que giran uno alrededor del otro. Con los espines opuestos (para, un cuarto) vive 125 ps y da dos fotones.
// Con los espines iguales (orto, tres cuartos) vive 142 ns y da tres. El Fotón lo rompe antes de tiempo y quedan una chispa y una antichispa sueltas.
m9Tipo('positronio', { hp: 22, r: 0.5, vel: 3.0, rs: [8, 3], q: 0, alto: 20 }, [1, 0, 1]);
M9.positronio = { frame0: 'chispa_m0',
  paso(m, dt, d, ux, uy) { const t = G.t;
    if (m.orto === undefined) { m.orto = azar() < 0.75; m.vida9 = (m.orto ? 5 : 2.5) + 1.5 * expo(); m.giro = azar() * 6.283; }
    m.giro += dt * (m.est === 'ataca' ? 14 + 26 * m.q : 9);
    if (m.est === 'vive') { m.vida9 -= dt; const s = d > 3 ? 1 : d < 2 ? -0.6 : 0, lat = m.id % 2 ? 0.8 : -0.8; m.x += (ux * s - uy * lat) * TIPOS.positronio.vel * dt; m.y += (uy * s + ux * lat) * TIPOS.positronio.vel * dt; m.esp = ux < 0;
      if (m.vida9 <= 0) { m.est = 'ataca'; m.q = 0; m.dang = azar() * 6.283; SON.carga(0.9, m.x, m.y); } return; }
    if (m.est === 'ataca') { m.q += dt / 0.9; if (m.q >= 1) { m.muerto = true; mide('positronio'); G.decaidos.positronio = (G.decaidos.positronio || 0) + 1; const n = m.orto ? 3 : 2; for (let i = 0; i < n; i++) m9Gamma(m.x, m.y, m.dang + i * Math.PI * 2 / n, 8, m, 14, 'positronio');
        SON.gamma(m.x, m.y); tiembla(3); G.destello = Math.max(G.destello, 0.3); efecto({ k: 'aniq', x: m.x, y: m.y, z: 0.8, dur: 0.45, r: 1.0 }); texto(m.x, m.y + 1.8, m.orto ? 'ortho. Three photons' : 'para. Two photons', BLANCO); } }
  },
  mata(m, fuerza) {      // roto antes de aniquilarse: quedan los dos sueltos y se buscan
    texto(m.x, m.y + 1.6, 'broken apart. No annihilation yet', M9_GRIS);
    for (const an of [false, true]) { const a = m.giro + (an ? Math.PI : 0), n = engendra('chispa', clamp(m.x + Math.cos(a) * 0.9, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 0.9, LIM.y0, LIM.y1), null, an); n.kx = Math.cos(a) * 6; n.ky = Math.sin(a) * 6; n.cd = 2; n.tCambio = G.t; }
    return false; },
  dibuja(m, S, pon) { const t = G.t, at = m.est === 'ataca', k = at ? m.q : 0, r = (at ? 0.45 * (1 - k) : 0.45), z = 0.5, fr = Math.floor(t * 8) % 4;
    for (const an of [0, 1]) { const a = m.giro + an * Math.PI, ox = Math.cos(a) * r, oy = Math.sin(a) * r * 0.6; const p = pies(m.x + ox, m.y + oy, z); pon({ f: (an ? 'antichispa_m' : 'chispa_m') + fr, mx: p[0], my: p[1], alto: 20, ex: 0.72, ey: 0.72, alfa: 1, tinte: m.golpe > 0 ? [1, 1, 1, 0.8] : at ? [1, 1, 1, 0.6 * k] : null, amb: AMB_S, rs: [6, 2], z, gx: m.x, gy: m.y, orden: pant(m.x + ox, m.y + oy)[1] }); }
    const c = S(pies(m.x, m.y, z + 0.4)); PIN.anillo(c[0], c[1], 13 * (1 - 0.6 * k), 1.5, [0.8, 0.6, 1], 0.6, true); PIN.mancha(c[0], c[1], 10 + 20 * k, 10 + 20 * k, at ? BLANCO : [0.8, 0.6, 1], 0.3 + 0.6 * k, 1.5);
    if (at) { const n = m.orto ? 3 : 2, late = 0.5 + 0.5 * Math.sin(t * 34); for (let i = 0; i < n; i++) { const a = m.dang + i * Math.PI * 2 / n, p0 = S(pies(m.x, m.y, 0.9)), p1 = S(pies(m.x + Math.cos(a) * 8, m.y + Math.sin(a) * 8, 0.9)); fxCarril(p0[0], p0[1], p1[0], p1[1], 6, k, [1, 0.93, 0.8], 0.6 + 0.4 * late); }      /* pasillos de los fotones del positronio */
      ktxMundo(String(n), c[0], c[1] - 26, 0.6 + 0.4 * k); foco(c[0] + CX, c[1] + CY, 22, BLANCO, 1.4 * k, 0.5 * k); } }
};

// ================= MONSTRUO NIVEL 4. CASCADA ELECTROMAGNÉTICA =================
// Un electrón muy rápido en plomo suelta un fotón, el fotón se convierte en un par y cada pieza se parte otra vez. El número se dobla en cada paso.
// Aquí cada golpe la parte en dos más pequeñas: 1, 2, 4 y 8. La cuarta generación ya no se parte y se apaga sola. Un bloque de plomo también la parte.
const CEM_HP = [40, 24, 14, 8], CEM_ESC = [1.45, 1.18, 0.95, 0.75], CEM_DANO = [12, 9, 7, 5];
m9Tipo('cascadaEM', { hp: 40, r: 0.6, vel: 4.0, rs: [9, 3], q: 0, alto: 30 }, [1.2, 0, 1]);
function cemParte(m, ux, uy) {
  const g = (m.gen || 0) + 1; G.cascadas9 = (G.cascadas9 || 0) + 1; evento(0, 'cascadaEM'); texto(m.x, m.y + 1.8, 'shower · ' + Math.pow(2, g), [1, 0.9, 0.5]); const p = pies(m.x, m.y, 0.8); chispas(p[0], p[1], 16, BLANCO, [1, 0.85, 0.4], 60, 220, 0, Math.PI, 0, 0.35); SON.rayo(m.x, m.y);
  const a0 = Math.atan2(uy, ux); for (const s of [-1, 1]) { const a = a0 + s * 0.55, n = engendra('cascadaEM', clamp(m.x + Math.cos(a) * 0.6, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 0.6, LIM.y0, LIM.y1)); if (n.fantasma) continue; n.gen = g; n.hp = CEM_HP[g]; n.kx = Math.cos(a) * 9; n.ky = Math.sin(a) * 9; n.cd = ent(1.2, 2); n.cae = 0.3; if (g === 3) n.vida9 = 3.5; }
}
M9.cascadaEM = { frame0: 'chispa_m0',
  paso(m, dt, d, ux, uy) { const t = G.t, g = m.gen || 0, T = TIPOS.cascadaEM;
    if (m.vida9 !== undefined) { m.vida9 -= dt; if (m.vida9 <= 0) { m.muerto = true; G.decaidos.cascadaEM = (G.decaidos.cascadaEM || 0) + 1; m9S().quemas.push({ x0: m.x - 0.2, y0: m.y, x1: m.x + 0.2, y1: m.y, t0: t }); return; } }
    for (const o of G.objetos) if (!o.fuera && o.k === 'bloque' && g < 3 && Math.hypot(o.x - m.x, o.y - m.y) < 1.4 && t - (m.tPlomo || -9) > 1) { m.tPlomo = t; m.muerto = true; texto(o.x, o.y + 2.4, 'lead makes it shower', GRIS); cemParte(m, m.x - o.x, m.y - o.y); return; }
    if (m.est === 'ataca') { m.q += dt / 1.3; const q = m.q; if (!m.fijo && q >= 0.15) { m.fijo = true; m.bx = G.J.x; m.by = G.J.y; }
      if (!m.hecho && q >= 0.62) { m.hecho = true; m.tRayo = t; SON.rayo(m.bx, m.by); tiembla(1.5); const J = G.J; if (Math.hypot(J.x - m.bx, J.y - m.by) < 1.0 || distSeg(J.x, J.y, m.x, m.y, m.bx, m.by) < 0.4) danaJugador(CEM_DANO[g], m.x, m.y, [1, 0.9, 0.5], 'cascadaEM'); efecto({ k: 'quema', x: m.bx, y: m.by, dur: 1.2 }); }
      if (q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(2.6, 4.2); } return; }
    const hop = Math.max(0, Math.sin(((t / 0.42 + m.id * 0.37) % 1) * Math.PI)), s = d < 6 ? -1 : d > 10 ? 1 : 0, lat = (m.id % 2 ? 1 : -1) * 0.8; m.x += (ux * s - uy * lat) * T.vel * hop * dt; m.y += (uy * s + ux * lat) * T.vel * hop * dt; m.esp = ux < 0;
    if (m.cd <= 0 && d > 4 && d < 14 && G.mon.filter(o => (o.t === 'chispa' || o.t === 'cascadaEM') && o.est === 'ataca' && !o.muerto).length < 2) { m.est = 'ataca'; m.q = 0; m.fijo = false; m.hecho = false; SON.carga(0.65, m.x, m.y); }
  },
  mata(m, fuerza) { if ((m.gen || 0) >= 3) return false; m.muerto = true; G.bajas[Math.min(3, fuerza)]++; const J = G.J, dx = m.x - J.x, dy = m.y - J.y, l = Math.hypot(dx, dy) || 1; cemParte(m, dx / l, dy / l); return true; },
  noW: 'an electron alone does not change',
  dibuja(m, S, pon) { const t = G.t, g = m.gen || 0, e = CEM_ESC[g], at = m.est === 'ataca', f = at ? 'chispa_a' + Math.min(9, Math.floor(m.q * 10)) : 'chispa_m' + Math.floor(((t / 0.42 + m.id * 0.37) % 1) * 4), fade = m.vida9 !== undefined ? clamp(m.vida9 / 1.5, 0.2, 1) : 1;
    m9Spr(pon, m, f, { ex: e, ey: e, alfa: fade, tinte: m.golpe > 0 ? null : [1, 0.92, 0.55, 0.55] });
    const c = S(pies(m.x, m.y, 0.5 * e)), roto = m.hp < CEM_HP[g] * 0.45, R = (12 + 3 * Math.sin(t * 13 + m.id)) * e; PIN.anillo(c[0], c[1] - 6, R, 1.5, [1, 0.85, 0.4], 0.7 * fade, roto); PIN.mancha(c[0], c[1] - 6, R * 1.4, R * 1.2, [1, 0.85, 0.45], 0.35 * fade, 1.6); foco(c[0] + CX, c[1] + CY, 22 * e, [1, 0.85, 0.4], 0.8 * fade, 0.3);
    if (at && m.fijo && m.q < 0.62) { const k = clamp((m.q - 0.15) / 0.47, 0, 1), b = S(pies(m.bx, m.by)), PEL = [1, 0.42, 0.3]; fxCarril(c[0], c[1] - 20, b[0], b[1] - 3, 9, k, PEL, 1, { pasos: 6 }); fxZona(b[0], b[1], 19, k, PEL, 1); PIN.mancha(c[0], c[1] - 20, 10 + 10 * k, 10 + 10 * k, PEL, 0.5 + 0.4 * k, 1.5); }      /* pasillo relleno que baja a saltos y zona con luz */
    if (m.tRayo && t - m.tRayo < 0.14) { const k = 1 - (t - m.tRayo) / 0.14, b = S(pies(m.bx, m.by)); { const x0 = c[0], y0 = c[1] - 20, ddx = b[0] - x0, ddy = b[1] - 3 - y0, D = Math.hypot(ddx, ddy) || 1, a0 = Math.atan2(ddy, ddx), l0 = D / 2.73, sem = m.id + Math.floor(m.tRayo * 10);      /* el rayo se abre en una cascada electromagnética. Electrón, fotón, par, y así hasta que la energía se acaba */
        const rama = (x, y, a, l, g) => { const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l, cg = g % 2 ? [0.85, 0.95, 1] : [1, 0.85, 0.4]; fxRelleno(x, y, x2, y2, (5.5 - g * 1.1) * (0.6 + 0.4 * k), cg, Math.min(1, 0.4 + k), 0); if (g < 3) { const d = 0.16 + 0.08 * h1(g, sem); rama(x2, y2, a - d, l * 0.75, g + 1); rama(x2, y2, a + d * (0.8 + 0.4 * h1(g + 5, sem)), l * 0.75, g + 1); } else PIN.mancha(x2, y2, 7, 7, BLANCO, k, 1.4); };
        rama(x0, y0, a0, l0, 0); foco(x0 + CX, y0 + CY, 22, [1, 0.9, 0.5], 1.4 * k, 0.6 * k, b[0] + CX, b[1] + CY); } PIN.mancha(c[0], c[1] - 20, 18 * k + 4, 18 * k + 4, BLANCO, k, 1.3); relampago(c[0], c[1] - 20, b[0], b[1] - 3, Math.floor(t * 60) * 7 + m.id, 6, 4, [1, 0.9, 0.5], 0.6 + 0.4 * k, 0.6, 4); relampago(c[0], c[1] - 20, b[0], b[1] - 3, Math.floor(t * 60) * 7 + m.id + 40, 9, 1.6, BLANCO, 0.8 * k, 0.3, 3); PIN.mancha(b[0], b[1] - 3, 30, 30, [1, 0.9, 0.5], 0.9 * k, 1.4);
      if (m.rayoV !== m.tRayo && SUENA) { m.rayoV = m.tRayo; fxGolpe(m.bx, m.by, { col: [1, 0.9, 0.5], f: 1 + (m.gen === 0 ? 0.5 : 0), z: 0.15, para: 0, tiembla: 1.2, grieta: m.gen === 0 }); } } }      /* el rayo de la cascada con cuerpo y golpe */
};

// ================= MONSTRUOS NIVEL 5. DEUTERÓN, ALFA Y NEUTRÓN LENTO =================
// Deuterón: un protón y un neutrón unidos con solo 2,2 MeV. Un golpe fuerte los separa. Caminan juntos y golpean el suelo a la vez.
m9Tipo('deuteron', { hp: 150, r: 1.3, vel: 2.0, rs: [34, 10], q: 3, alto: 54 }, [0.45, 2, 1]);
M9.deuteron = { frame0: 'proton_m0',
  paso(m, dt, d, ux, uy) { const t = G.t;
    if (m.hpAnt9 !== undefined && m.hpAnt9 - m.hp >= 24 && !m.muerto && m.hp > 0) { deutSepara(m); return; } m.hpAnt9 = m.hp;
    if (m.est === 'ataca') { m.q += dt / 1.1; if (!m.hecho && m.q >= 0.6) { m.hecho = true; SON.golpe(m.x, m.y); const J = G.J, nx = -uy, ny = ux; let n = 0; for (const s of [-1, 1]) if (Math.hypot(J.x - (m.x + nx * s * 0.8), J.y - (m.y + ny * s * 0.8)) < 2.6) n++; if (n) danaJugador(n === 2 ? 30 : 18, m.x, m.y, AMAR, 'deuteron'); tiembla(n ? 4 : 1.5);
        for (const s of [-1, 1]) efecto({ k: 'anilloE', x: m.x + nx * s * 0.8, y: m.y + ny * s * 0.8, dur: 0.45, r: 2.6 }); }
      if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(2.4, 3.4); } return; }
    if (d > 2.6) { m.x += ux * TIPOS.deuteron.vel * dt; m.y += uy * TIPOS.deuteron.vel * dt; m.dist = (m.dist || 0) + TIPOS.deuteron.vel * dt; m.anda = true; } else m.anda = false; m.esp = ux < 0; m.nx9 = -uy; m.ny9 = ux;
    if (m.cd <= 0 && d < 3.4) { m.est = 'ataca'; m.q = 0; m.hecho = false; SON.carga(0.6, m.x, m.y); }
  },
  mata(m, fuerza) { if (fuerza === 1 || fuerza === 3) { deutSepara(m); return true; } return false; },
  noW: 'bound. The W leaves the pair as it is',
  dibuja(m, S, pon) { const t = G.t, at = m.est === 'ataca', fa = at ? Math.min(15, Math.floor(m.q * 16)) : 0, st = m.anda ? Math.floor((m.dist || 0) / 1.5 * 8) % 8 : -1, side = 0.8;
    for (const [s, tp] of [[-1, 'proton'], [1, 'neutron']]) { const ox = s * side * (m.esp ? -1 : 1), p = pies(m.x + ox, m.y); pon({ f: at ? tp + '_a' + fa : st >= 0 ? tp + '_m' + ((st + (s > 0 ? 4 : 0)) % 8) : tp + '_q', mx: p[0], my: p[1], alto: 54, ex: 0.86, ey: 0.86, esp: m.esp, alfa: 1, tinte: m.golpe > 0 ? [1, 0.95, 0.75, 0.85] : null, amb: AMB_S, refl: true, rs: [18, 6], z: 0, gx: m.x + ox, gy: m.y, orden: pant(m.x + ox, m.y)[1] }); }
    const a = S(pies(m.x - side * 0.45, m.y, 0.75)), b = S(pies(m.x + side * 0.45, m.y, 0.75)); PIN.linea(a[0], a[1], b[0], b[1], 2, [1, 0.9, 0.6], 0.55 + 0.25 * Math.sin(t * 8), 2.5); PIN.mancha((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 8, 8, [1, 0.9, 0.6], 0.5, 1.5);
    if (at && m.q < 0.6) { const k = m.q / 0.6; for (const s of [-1, 1]) { const c = S(pies(m.x + (m.nx9 || 0) * s * 0.8, m.y + (m.ny9 || 1) * s * 0.8)), r = 2.6 * M.PXM; fxZona(c[0], c[1] - 6, r, k, AMAR, 1); } } }
};
function deutSepara(m) {      // la unión se rompe: protón y neutrón sueltos
  m.muerto = true; mide('deuteron'); evento(1, 'deuteron'); G.total++; texto(m.x, m.y + 2.6, '2.2 MeV. Unbound', AMAR); SON.vuelve(m.x, m.y); const p = pies(m.x, m.y, 1); chispas(p[0], p[1], 22, BLANCO, [1, 0.9, 0.5], 60, 240, -Math.PI / 2, Math.PI, 200, 0.5);
  const nx = m.nx9 || 1, ny = m.ny9 || 0; for (const [s, tp] of [[-1, 'proton'], [1, 'neutron']]) { const n = engendra(tp, clamp(m.x + nx * s * 1.1, -LIM.x, LIM.x), clamp(m.y + ny * s * 1.1, LIM.y0, LIM.y1)); n.hp *= 0.6; n.kx = nx * s * 9; n.ky = ny * s * 9; n.cd = 1.6; n.tCambio = G.t; }
}
// Alfa: dos protones y dos neutrones muy apretados. Pega fuerte pero se para enseguida, con unos centímetros de aire o una hoja de papel.
m9Tipo('alfa', { hp: 60, r: 0.6, vel: 2.4, rs: [10, 4], q: 3, alto: 26 }, [0.9, 2, 1]);
M9.alfa = { frame0: 'alfa_m0',
  paso(m, dt, d, ux, uy) { const t = G.t, J = G.J;
    if (m.est === 'ataca') { m.q += dt / (m.rueda ? 0.28 : 0.7);
      if (!m.rueda) { if (m.q >= 1) { m.rueda = true; m.q = 0; m.sx = m.x; m.sy = m.y; SON.embiste(m.x, m.y); } return; }
      const u = Math.min(1, m.q), px = m.x, py = m.y; m.x = m.sx + m.dx * m.alc * u; m.y = m.sy + m.dy * m.alc * u; m.dist = (m.dist || 0) + m.alc * dt / 0.28;
      if (!m.hecho && distSeg(J.x, J.y, px, py, m.x, m.y) < 0.9) { m.hecho = true; danaJugador(22, px, py, AMAR, 'alfa'); }
      if (m.q >= 1) { m.est = 'vive'; m.rueda = false; m.q = 0; m.cd = ent(2.2, 3.2); tiembla(1.2); const p = pies(m.x, m.y); chispas(p[0], p[1] - 4, 10, [1, 0.9, 0.6], AMAR, 30, 120, -Math.PI / 2, 1.2, 160, 0.3); } return; }
    const s = d > 6 ? 1 : d < 4 ? -0.7 : 0, lat = m.id % 2 ? 0.6 : -0.6; m.x += (ux * s - uy * lat) * TIPOS.alfa.vel * dt; m.y += (uy * s + ux * lat) * TIPOS.alfa.vel * dt; m.dist = (m.dist || 0) + TIPOS.alfa.vel * dt; m.esp = ux < 0;
    if (m.cd <= 0 && d < 6.5) { m.est = 'ataca'; m.q = 0; m.rueda = false; m.hecho = false; m.dx = ux; m.dy = uy; m.alc = alfaAlcance(m, ux, uy); SON.carga(0.7, m.x, m.y); }
  },
  mata(m, fuerza) { if (!m.jefe9 && m9Vivos() < MAX_VIVOS - 2) for (const s of [-1, 1]) { const n = engendra('deuteron', clamp(m.x + s * 1.2, -LIM.x, LIM.x), m.y, { x: m.x, y: m.y }); if (!n.fantasma) n.hp = 70; } if (!m.jefe9) texto(m.x, m.y + 1.6, 'He-4 broken into two deuterons', AMAR); return false; },
  noW: 'helium 4 is stable. Nothing to change',
  dibuja(m, S, pon) { const t = G.t, at = m.est === 'ataca', f = at && !m.rueda ? 'alfa_a' + (Math.floor(t * 14) % 2) : 'alfa_m' + (Math.floor((m.dist || 0) / 0.6) % 4);
    m9Spr(pon, m, f, { ex: m.golpe > 0 ? 1.08 : 1, ey: m.golpe > 0 ? 1.08 : 1 });
    if (at && !m.rueda) { const k = m.q, a = S(pies(m.x, m.y)), b = S(pies(m.x + m.dx * m.alc, m.y + m.dy * m.alc)), nx = -m.dy * 0.6, ny = m.dx * 0.6, c0 = S(pies(m.x + m.dx * m.alc + nx, m.y + m.dy * m.alc + ny)), c1 = S(pies(m.x + m.dx * m.alc - nx, m.y + m.dy * m.alc - ny));
      fxCarril(a[0], a[1], b[0], b[1], 13, k, AMAR, 1); for (let h = 0; h < 4; h++) fxRelleno(c0[0], c0[1] - h * 5, c1[0], c1[1] - h * 5, 4.5 - h * 0.6, h ? mezcla(AMAR, BLANCO, 0.25 * h) : AMAR, (0.85 - h * 0.17) * m9Fin(k) * (0.4 + 0.6 * k), 0); PIN.linea(c0[0], c0[1], c1[0], c1[1], 2.6, [1, 0.95, 0.7], m9Fin(k), 2); PIN.mancha((c0[0] + c1[0]) / 2, (c0[1] + c1[1]) / 2 - 6, 18, 14, AMAR, 0.35 * k, 1.5); } }      /* pasillo del ancho del golpe y una cortina de luz donde se para: su alcance de verdad */      /* la alfa avisa con un pasillo corto y una pared donde se para: su alcance de verdad */
};
function alfaAlcance(m, ux, uy) {      // cuatro metros de alcance. Lo para cualquier cosa que tenga delante: un bloque, un gólem
  let L = 4; for (const o of G.objetos) { if (o.fuera) continue; const dx = o.x - m.x, dy = o.y - m.y, sl = dx * ux + dy * uy; if (sl > 0 && sl < L && Math.abs(dx * uy - dy * ux) < 1.1) L = Math.max(0.3, sl - 1.1); }
  for (const o of G.mon) { if (o === m || o.muerto || TIPOS[o.t].r < 1.1) continue; const dx = o.x - m.x, dy = o.y - m.y, sl = dx * ux + dy * uy; if (sl > 0 && sl < L && Math.abs(dx * uy - dy * ux) < TIPOS[o.t].r + 0.5) L = Math.max(0.3, sl - TIPOS[o.t].r - 0.5); }
  return L; }
// Neutrón lento (térmico): un neutrón frenado a la velocidad del calor ambiente, unos 2,2 km/s. Así es como más fácil lo atrapan los núcleos.
m9Tipo('neutronLento', { hp: 60, r: 0.45, vel: 1.5, rs: [7, 3], q: 3, alto: 22 }, [0, 0.5, 1]);
M9.neutronLento = { frame0: 'neutronLento_m0',
  paso(m, dt, d, ux, uy) { const t = G.t;
    if (m.hpAnt9 !== undefined && m.hp < m.hpAnt9) m.despierto = t; m.hpAnt9 = m.hp;
    const corre = t - (m.despierto || -9) < 2; if (!m.dir || azar() < dt * 0.4) m.dir = azar() * 6.283; const v = corre ? 4 : TIPOS.neutronLento.vel, a = corre ? Math.atan2(-uy, -ux) : m.dir;
    m.x += Math.cos(a) * v * dt; m.y += Math.sin(a) * v * dt; m.dist = (m.dist || 0) + v * dt; m.esp = Math.cos(a) < 0; if (Math.abs(m.x) > LIM.x - 1 || m.y < LIM.y0 + 1 || m.y > LIM.y1 - 1) m.dir = Math.atan2(-m.y, -m.x);
    for (const o of G.objetos) if (!o.fuera && o.k === 'bloque' && Math.hypot(o.x - m.x, o.y - m.y) < 1.4) { m.muerto = true; o.act9 = t; o.sig9 = t + 1.5; mide('neutronLento'); texto(o.x, o.y + 2.4, 'neutron captured. Activated', [0.5, 1, 0.5]); SON.captura(o.x, o.y); return; }
    if (Math.floor(t / 2.5 + m.id) !== Math.floor((t - dt) / 2.5 + m.id) && !corre) m.zz = t;
  },
  W(m) { return !m.wHecho; },
  transforma(m, s) { m.muerto = true; mide('neutronLento'); G.cambiados.neutronLento = (G.cambiados.neutronLento || 0) + 1; evento(2, '*'); texto(m.x, m.y + 1.4, 'beta decay. n → p e ν̄', VIOL); SON.cambia(m.x, m.y);
    const p = engendra('proton', m.x, m.y); p.hp *= 0.4; p.tCambio = G.t; p.wMarca = G.t; p.atur = 1.2; const a = azar() * 6.283, e = engendra('chispa', clamp(m.x + Math.cos(a), -LIM.x, LIM.x), clamp(m.y + Math.sin(a), LIM.y0, LIM.y1)); e.kx = Math.cos(a) * 8; e.ky = Math.sin(a) * 8; e.cd = 2; flecha(m.x, m.y, a + Math.PI, e, true); return true; },
  dibuja(m, S, pon) { const t = G.t, corre = t - (m.despierto || -9) < 2, f = corre ? 'neutronLento_a0' : 'neutronLento_m' + (Math.floor((m.dist || 0) / 0.5) % 4); m9Spr(pon, m, f, {});
    if (m.zz && t - m.zz < 1.4) { const p = S(pies(m.x, m.y, 1.2)), u = (t - m.zz) / 1.4; ktxMundo('z', p[0] + 6 + 8 * u, p[1] - 10 - 14 * u, 1 - u); } }
};

// ================= MONSTRUOS NIVEL 6. MESONES PESADOS =================
// J/ψ: un quark encanto y su antiquark. Lo encontraron a la vez dos grupos en noviembre de 1974. Una de cada ocho veces se deshace en un par de leptones.
// No puede dar dos mesones D: pesa 3097 MeV y dos D pesan 3730. Por eso vive tanto para su masa.
m9Tipo('jpsi', { hp: 90, r: 0.8, vel: 1.6, rs: [16, 5], q: 2, alto: 30 }, [0, 2, 1]);
M9.jpsi = { frame0: 'jpsi_m0',
  paso(m, dt, d, ux, uy) { const t = G.t; m.giro = (m.giro || 0) + dt * (m.est === 'ataca' ? 0.5 : 2.2);
    if (m.est === 'ataca') { m.q += dt / 1.0; if (m.q >= 0.9 && !m.hecho) { m.hecho = true; const lep = azar() < 0.5 ? 'e' : 'mu', col = lep === 'e' ? M9_E : M9_MU; for (const s of [0, Math.PI]) { const a = m.dang + s; m9Bala({ x: m.x + Math.cos(a), y: m.y + Math.sin(a), vx: Math.cos(a) * 20, vy: Math.sin(a) * 20, dur: 0.55, r: 0.75, dano: 12, col, fuente: 'jpsi' }); } texto(m.x, m.y + 2, lep === 'e' ? 'J/ψ → e⁺e⁻' : 'J/ψ → μ⁺μ⁻', col); SON.rayo(m.x, m.y); }
      if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(3.4, 4.6); } return; }
    if (d > 5) { m.x += ux * TIPOS.jpsi.vel * dt; m.y += uy * TIPOS.jpsi.vel * dt; } m.esp = ux < 0;
    if (m.cd <= 0 && d < 11) { m.est = 'ataca'; m.q = 0; m.hecho = false; m.dang = Math.atan2(uy, ux) + ent(-0.3, 0.3); SON.carga(0.9, m.x, m.y); } },
  noW: 'it decays by the strong force, not the weak',
  dibuja(m, S, pon) { const t = G.t, at = m.est === 'ataca', f = at ? 'jpsi_a' + (m.q > 0.5 ? 1 : 0) : 'jpsi_m' + (Math.floor(((m.giro || 0) / (Math.PI * 2)) * 8) % 4); m9Spr(pon, m, f, {});
    if (at && m.q < 0.9) { const k = m.q / 0.9; for (const s of [0, Math.PI]) { const a = m.dang + s, p0 = S(pies(m.x + Math.cos(a), m.y + Math.sin(a), 0.6)), p1 = S(pies(m.x + Math.cos(a) * 11, m.y + Math.sin(a) * 11, 0.6)); fxCarril(p0[0], p0[1], p1[0], p1[1], 6, k, [0.85, 1, 0.95], 0.85); }      /* D908c: los dos leptones del J/psi avisan con pasillo, no con raya de puntos */
      const c = S(pies(m.x, m.y, 0.75)); PIN.mancha(c[0], c[1], 14 + 10 * k, 10, [0.6, 1, 0.75], 0.4 + 0.4 * k, 1.5); } }
};
// Ípsilon: un quark fondo y su antiquark (Lederman, Fermilab, 1977). Tiene una escalera de estados 3S, 2S y 1S y baja de uno a otro soltando dos piones.
m9Tipo('ipsilon', { hp: 240, r: 1.1, vel: 1.0, rs: [24, 8], q: 2, alto: 46 }, [0, 2, 1]);
M9.ipsilon = { frame0: 'ipsilon_m3_0',
  paso(m, dt, d, ux, uy) { const t = G.t, T = TIPOS.ipsilon; if (m.nS === undefined) { m.nS = 3; }
    const debe = m.hp > T.hp * 2 / 3 ? 3 : m.hp > T.hp / 3 ? 2 : 1; if (debe < m.nS) { m.nS = debe; m.hp += T.hp * 0.08; m.tBaja = t; texto(m.x, m.y + 2.6, 'Υ(' + (debe + 1) + 'S) → Υ(' + debe + 'S) π⁺π⁻', [0.5, 0.7, 1]); SON.decae(m.x, m.y);
      for (const an of [false, true]) { const a = azar() * 6.283, n = engendra('pion', clamp(m.x + Math.cos(a) * 1.6, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 1.6, LIM.y0, LIM.y1), { x: m.x, y: m.y }, an); n.cd = 2; } }
    if (m.est === 'ataca') { m.q += dt / 1.1; if (!m.hecho && m.q >= 0.85) { m.hecho = true; const R = 3.4; tiembla(3); if (d < R) danaJugador(16, m.x, m.y, [0.5, 0.7, 1], 'ipsilon'); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.4, r0: 10, r1: R * M.PXM * 1.3, dur: 0.4, col: [0.5, 0.7, 1], gr: 3 }); SON.golpe(m.x, m.y); }
      if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(2.6, 3.6); } return; }
    if (d > 2.4) { m.x += ux * T.vel * dt; m.y += uy * T.vel * dt; m.dist = (m.dist || 0) + T.vel * dt; } m.esp = ux < 0;
    if (m.cd <= 0 && d < 3.6) { m.est = 'ataca'; m.q = 0; m.hecho = false; SON.carga(0.9, m.x, m.y); } },
  mata(m) { for (const s of [0, Math.PI]) { const a = azar() * 6.283 + s; m9Bala({ x: m.x, y: m.y, vx: Math.cos(a) * 20, vy: Math.sin(a) * 20, dur: 0.5, r: 0.75, dano: 10, col: M9_MU, fuente: 'ipsilon' }); } texto(m.x, m.y + 2, 'Υ(1S) → μ⁺μ⁻', M9_MU); return false; },
  noW: 'it decays by the strong force, not the weak',
  dibuja(m, S, pon) { const t = G.t, n = m.nS || 3, e = 0.84 + 0.08 * n, f = 'ipsilon_m' + n + '_' + (Math.floor((m.dist || 0) / 0.8) % 2), bj = m.tBaja && t - m.tBaja < 0.5 ? 1 + 0.3 * (1 - (t - m.tBaja) / 0.5) : 1; m9Spr(pon, m, f, { ex: e * bj, ey: e * bj });
    if (m.est === 'ataca' && m.q < 0.85) { const k = m.q / 0.85, c = S(pies(m.x, m.y)), R = 3.4 * M.PXM; m9Aro(c[0], c[1] - 4, R * (1.3 - 0.3 * k), [0.5, 0.7, 1], (0.4 + 0.5 * k) * m9Fin(k)); PIN.disco(c[0], c[1] - 4, R * k, [0.5, 0.7, 1], 0.08); } }
};
// El indeciso (mesón Bs): un quark fondo y un antiquark extraño. Se convierte en su antipartícula y vuelve unas cuatro veces en lo que vive (CDF, 2006).
// Una de cada trescientos millones de veces acaba en dos muones. Aquí una de cada veinticinco, y los dos muones valen sigma doble.
m9Tipo('indeciso', { hp: 45, r: 0.65, vel: 5.0, rs: [12, 3.5], q: 2, alto: 22 }, [0, 2, 1]);
M9.indeciso = { frame0: 'indeciso0_m0', alto0: 1,
  paso(m, dt, d, ux, uy) { const t = G.t, J = G.J;
    if (m.vida9 === undefined) { m.vida9 = 9 + 4 * expo(); m.ang = azar() * 6.283; m.fase9 = azar() * 2.4; m.z = 1; }
    if (!m.fija9) m.anti = Math.floor((t + m.fase9) / 1.2) % 2 === 1; m.vida9 -= dt;
    for (const o of G.mon) if (o !== m && o.t === 'indeciso' && !o.muerto && o.est !== 'nace' && o.anti !== m.anti && Math.hypot(o.x - m.x, o.y - m.y) < 1.2) { o.muerto = m.muerto = true; mide('indeciso'); evento(5, 'indeciso'); efecto({ k: 'aniq', x: m.x, y: m.y, z: 1, dur: 0.5, r: 1.4 }); SON.gamma(m.x, m.y); texto(m.x, m.y + 2, 'B and anti B meet', BLANCO); m9Gamma((m.x + o.x) / 2, (m.y + o.y) / 2, azar() * 6.283, 8, m, 14, 'indeciso'); return; }
    if (m.vida9 <= 0) { m.muerto = true; G.decaidos.indeciso = (G.decaidos.indeciso || 0) + 1; mide('indeciso'); const p = pies(m.x, m.y, 1); chispas(p[0], p[1], 16, BLANCO, VIOL, 40, 160, 0, Math.PI, 0, 0.4); SON.decae(m.x, m.y);
      if (azar() < 0.04) { texto(m.x, m.y + 2.2, 'Bs → μ⁺μ⁻  golden', AMAR); for (let i = 0; i < 6; i++) evento(6, '*'); for (const an of [false, true]) { const n = engendra('muon', m.x + (an ? 1 : -1), m.y, null, an); n.tCambio = t; } }
      else { texto(m.x, m.y + 2, 'Bs → Ds π', VIOL); const n = engendra('pion', m.x, m.y, null, !m.anti); n.cd = 2; } return; }
    if (m.est === 'ataca') { m.q += dt / 1.5; const q = m.q; if (!m.fijo && q >= 0.08) { m.fijo = true; m.sx = m.x; m.sy = m.y; m.bx = m.x + (J.x - m.x) / 0.75; m.by = m.y + (J.y - m.y) / 0.75; }
      if (q < 0.3) m.z = 1 + 1.6 * q / 0.3; else if (q < 0.7) { const u = (q - 0.3) / 0.4; m.x = m.sx + (m.bx - m.sx) * u; m.y = m.sy + (m.by - m.sy) * u; m.z = 2.6 - 2.05 * Math.min(1, u / 0.75); if (m.z < 1.3 && !m.hecho && Math.hypot(J.x - m.x, J.y - m.y) < 0.9) { m.hecho = true; danaJugador(14, m.x, m.y, m.anti ? NARANJA : QB, 'indeciso'); } } else m.z = 0.95 + 0.65 * (q - 0.7) / 0.3;
      if (q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(2.6, 3.8); } return; }
    m.ang += dt * 1.3; const tx = J.x + Math.cos(m.ang) * 7, ty = J.y + Math.sin(m.ang) * 5, ex = tx - m.x, ey = ty - m.y, el = Math.hypot(ex, ey) || 1; m.x += ex / el * Math.min(TIPOS.indeciso.vel, el * 3) * dt; m.y += ey / el * Math.min(TIPOS.indeciso.vel, el * 3) * dt; m.z = 1 + 0.18 * Math.sin(t * 3 + m.id); m.esp = ux < 0;
    if (m.cd <= 0 && d < 10) { m.est = 'ataca'; m.q = 0; m.fijo = false; m.hecho = false; SON.silbido(m.x, m.y); } },
  W(m) { return !m.fija9; },
  transforma(m) { m.fija9 = true; m.tCambio = G.t; marcaW(m); texto(m.x, m.y + 1.8, m.anti ? 'stopped as anti Bs' : 'stopped as Bs', VIOL); SON.cambia(m.x, m.y); G.cambiados.indeciso = (G.cambiados.indeciso || 0) + 1; evento(2, '*'); return true; },
  dibuja(m, S, pon) { const t = G.t, l = m.anti ? 1 : 0, gira = m.fija9 ? 0 : ((t + (m.fase9 || 0)) / 1.2) % 1, f = 'indeciso' + l + '_m' + Math.floor(gira * 4) % 4; m9Spr(pon, m, m.est === 'ataca' && m.q > 0.3 ? 'indeciso' + l + '_m0' : f, { refl: false });
    const c = S(pies(m.x, m.y, m.z + 1.3)); if (!m.fija9) { const u = ((t + (m.fase9 || 0)) / 1.2) % 1; PIN.anillo(c[0], c[1], 6, 1.5, m.anti ? NARANJA : QB, 0.8); PIN.linea(c[0], c[1], c[0] + Math.sin(u * 6.283) * 6, c[1] - Math.cos(u * 6.283) * 6, 1.5, BLANCO, 0.9, 1.5); }
    if (m.est === 'ataca' && m.fijo && m.q < 0.49) { const k = clamp((m.q - 0.08) / 0.41, 0, 1), a = S(pies(m.sx, m.sy, 1)), b = S(pies(m.bx, m.by, 0.6)), col = m.anti ? NARANJA : QB; fxCarril(a[0], a[1], a[0] + (b[0] - a[0]) * Math.max(0.15, k), a[1] + (b[1] - a[1]) * Math.max(0.15, k), 6, k, col, 0.85); fxZona(b[0], b[1] + 6, 15, k, col, 1); } }
};

// ================= SI DA TIEMPO, NIVELES 7 A 9 =================
// Antihidrógeno (nivel 7): un antiprotón con un positrón. Sin carga, solo lo sujeta un imán. Si toca materia se aniquila. ALPHA vio en 2023 que cae como la materia.
m9Tipo('antihidrogeno', { hp: 50, r: 0.6, vel: 1.4, rs: [12, 4], q: 3, alto: 32 }, [0, 2, 1]);
const ahToca = (m) => { if (Math.abs(m.x) > LIM.x - 0.8 || m.y < LIM.y0 + 0.8 || m.y > LIM.y1 - 0.8) return 'the wall'; for (const o of G.objetos) if (!o.fuera && Math.hypot(o.x - m.x, o.y - m.y) < 1.3) return 'lead'; for (const o of G.mon) if (o !== m && !o.muerto && o.est !== 'nace' && !o.anti && o.t !== 'neutrino' && o.t !== 'antihidrogeno' && !TIPOS[o.t].jefe && Math.hypot(o.x - m.x, o.y - m.y) < TIPOS[o.t].r + 0.7) return o; return null; };
function ahAniquilaH(m, que) {      /* antes ahAniquila, que jefe_antihelio.js pisaba con la suya */  m.muerto = true; mide('antihidrogeno'); evento(5, 'antihidrogeno'); const J = G.J; tiembla(6); G.destello = Math.max(G.destello, 0.6); SON.gamma(m.x, m.y); SON.choque(m.x, m.y); efecto({ k: 'aniq', x: m.x, y: m.y, z: 0.8, dur: 0.6, r: 2.4 }); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.6, r0: 6, r1: 3 * M.PXM * 1.4, dur: 0.45, col: ROSA, gr: 3 });
  texto(m.x, m.y + 2.2, 'annihilation', ROSA); if (Math.hypot(J.x - m.x, J.y - m.y) < 3) danaJugador(20, m.x, m.y, ROSA, 'antihidrogeno');
  for (const o of G.mon.slice()) if (o !== m && !o.muerto && o.est !== 'nace' && !TIPOS[o.t].jefe && Math.hypot(o.x - m.x, o.y - m.y) < 3) { golpeBruto(o, 70, m.x, m.y); if (G.t - (m.empuje || -9) < 4) combo(1, m.x, m.y, 2); }
  if (que && que.t && !que.muerto && que.hp <= 0) mata(que, 3); }
M9.antihidrogeno = { frame0: 'antiproton_q',
  paso(m, dt, d, ux, uy) { m.giro = (m.giro || 0) + dt * 5; if (d > 1.5) { m.x += ux * TIPOS.antihidrogeno.vel * dt; m.y += uy * TIPOS.antihidrogeno.vel * dt; } m.esp = ux < 0; m.z = 0.4 + 0.1 * Math.sin(G.t * 2 + m.id);
    if (d < 1.1) { ahAniquilaH(m, null); return; } const q = ahToca(m); if (q) ahAniquilaH(m, q); },
  mata(m, fuerza) { texto(m.x, m.y + 1.6, 'split gently. Antiproton and positron', M9_GRIS); const p = engendra('proton', m.x, m.y, null, true); p.hp *= 0.5; p.cd = 2; const e = engendra('chispa', clamp(m.x + 1, -LIM.x, LIM.x), m.y, null, true); e.cd = 2; return false; },
  noW: 'neutral antiatom. Nothing for the W to change',
  dibuja(m, S, pon) { const t = G.t, cerca = (() => { for (const o of G.mon) if (o !== m && !o.muerto && !o.anti && o.t !== 'neutrino' && Math.hypot(o.x - m.x, o.y - m.y) < 2.6) return true; return Math.abs(m.x) > LIM.x - 2 || m.y < LIM.y0 + 2 || m.y > LIM.y1 - 2 || Math.hypot(G.J.x - m.x, G.J.y - m.y) < 2.4; })(), col = cerca && Math.floor(t * 8) % 2 ? ROSA : CIAN;
    m9Spr(pon, m, 'antiproton_q', { ex: 0.55, ey: 0.55, refl: false });
    const a = m.giro || 0, pp = pies(m.x + Math.cos(a) * 0.9, m.y + Math.sin(a) * 0.6, m.z + 0.6); pon({ f: 'antichispa_m' + (Math.floor(t * 8) % 4), mx: pp[0], my: pp[1], alto: 16, ex: 0.6, ey: 0.6, alfa: 1, amb: AMB_S, rs: [4, 2], z: m.z + 0.6, gx: m.x, gy: m.y, orden: pant(m.x, m.y + Math.sin(a) * 0.6)[1] });
    const c = S(pies(m.x, m.y, m.z + 0.9)); for (let i = 0; i < 4; i++) { const b = i * Math.PI / 4 + t * 0.6; PIN.linea(c[0] + Math.cos(b) * 22, c[1] - 24, c[0] + Math.cos(b) * 22, c[1] + 18, 1.2, col, 0.55, 2); } PIN.anillo(c[0], c[1] - 24, 22, 1.5, col, 0.8); PIN.anillo(c[0], c[1] + 18, 22, 1.5, col, 0.8); foco(c[0] + CX, c[1] + CY, 30, col, 0.8, 0.4); }
};
// Cono azul (nivel 8): un muon que va más rápido que la luz en el medio. En el juego la luz va a 34 m/s y en agua a 34 / 1,33 = 25,6. Embiste a 30, así que suelta luz de Cherenkov
// en un cono de cos θ = 25,6 / 30, unos 31 grados. Así distinguen piones de kaones los detectores RICH de LHCb.
m9Tipo('conoAzul', { hp: 55, r: 0.8, vel: 2.4, rs: [15, 5], q: 0, alto: 34 }, [1.5, 0, 1]);
const CHER = Math.acos((C_LUZ / 1.33) / 30);
M9.conoAzul = { frame0: 'muon_q',
  paso(m, dt, d, ux, uy) { const J = G.J, t = G.t;
    if (m.est === 'ataca') { m.q += dt / 1.3; if (!m.fijo && m.q >= 0.08) { m.fijo = true; m.dx = ux; m.dy = uy; }
      if (m.fijo && m.q >= 0.5 && m.q < 0.85) { if (!m.sonado) { m.sonado = true; SON.embiste(m.x, m.y); } const x0 = m.x, y0 = m.y; m.x += m.dx * 30 * dt; m.y += m.dy * 30 * dt; if (!m.hecho && distSeg(J.x, J.y, x0, y0, m.x, m.y) < 1.1) { m.hecho = true; danaJugador(20, x0, y0, [0.4, 0.6, 1], 'conoAzul'); }
        const bx = J.x - m.x, by = J.y - m.y, bl = Math.hypot(bx, by), atras = -(bx * m.dx + by * m.dy) / (bl || 1); if (!m.hecho2 && bl < 4.5 && atras > Math.cos(CHER) - 0.12 && atras < Math.cos(CHER) + 0.25) { m.hecho2 = true; danaJugador(10, m.x, m.y, [0.4, 0.6, 1], 'conoAzul'); } }
      if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(2.4, 3.6); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.1, r0: 6, r1: 60, dur: 0.5, col: [0.4, 0.6, 1], gr: 2 }); } return; }
    const lat = m.id % 2 ? 1 : -1; let vx, vy; if (d > 10) { vx = ux; vy = uy; } else { vx = -uy * lat * 0.7; vy = ux * lat * 0.7; } m.x += vx * TIPOS.conoAzul.vel * dt; m.y += vy * TIPOS.conoAzul.vel * dt; m.dist = (m.dist || 0) + TIPOS.conoAzul.vel * dt; m.anda = true; m.esp = ux < 0;
    if (m.cd <= 0 && d > 3.5 && d < 15) { m.est = 'ataca'; m.q = 0; m.fijo = false; m.hecho = m.hecho2 = false; m.sonado = false; SON.carga(0.65, m.x, m.y); } },
  mata(m) { const c = { x: m.x, y: m.y }; efecto({ k: 'onda', x: c.x, y: c.y, z: 0.05, r0: 8, r1: 90, dur: 0.7, col: [0.4, 0.6, 1], gr: 3 }); efecto({ k: 'onda', x: c.x, y: c.y, z: 0.05, r0: 4, r1: 60, dur: 0.6, col: [0.7, 0.85, 1], gr: 2 }); return false; },
  W(m) { return !m.wHecho; },
  transforma(m) { m.wHecho = true; m.muerto = true; mide('conoAzul'); evento(2, '*'); texto(m.x, m.y + 1.4, 'μ → e ν ν̄', VIOL); const e = engendra('chispa', m.x, m.y); e.cd = 2; e.tCambio = G.t; flecha(m.x, m.y, azar() * 6.283, e, true); SON.cambia(m.x, m.y); return true; },
  dibuja(m, S, pon) { const t = G.t, at = m.est === 'ataca', corre = at && m.q >= 0.5 && m.q < 0.85, f = at ? 'muon_a' + Math.min(9, Math.floor(m.q * 10)) : m.anda ? 'muon_m' + (Math.floor((m.dist || 0) / 1.1 * 4) % 4) : 'muon_q';
    m9Spr(pon, m, f, { tinte: m.golpe > 0 ? null : [0.35, 0.6, 1, 0.45], esp: m.esp && !at });
    if (at && m.fijo && m.q < 0.5) { const k = clamp((m.q - 0.08) / 0.42, 0, 1), L = 15 * k, a = S(pies(m.x, m.y)), b = S(pies(m.x + m.dx * L, m.y + m.dy * L)); fxCarril(a[0], a[1], b[0], b[1], 8, k, [0.4, 0.6, 1], 1);
      for (const sg of [-1, 1]) { const ang = Math.atan2(-m.dy, -m.dx) + sg * CHER, c = S(pies(m.x + m.dx * L + Math.cos(ang) * 3, m.y + m.dy * L + Math.sin(ang) * 3)); fxBanda(b[0], b[1], c[0], c[1], 4, [0.4, 0.6, 1], 0.6 * k); PIN.linea(b[0], b[1], c[0], c[1], 2, [0.6, 0.8, 1], 0.8 * k, 2); } }
    if (corre) { const a = S(pies(m.x, m.y, 0.5)); for (const sg of [-1, 1]) { const ang = Math.atan2(-m.dy, -m.dx) + sg * CHER, c = S(pies(m.x + Math.cos(ang) * 4.5, m.y + Math.sin(ang) * 4.5, 0.5)); fxTubo(a[0], a[1], c[0], c[1], 6, [0.35, 0.55, 1], 0.9, { v: -500, fil: 1, sem: sg }); } { const c1 = S(pies(m.x + Math.cos(Math.atan2(-m.dy, -m.dx) + CHER) * 4.5, m.y + Math.sin(Math.atan2(-m.dy, -m.dx) + CHER) * 4.5, 0.5)), c2 = S(pies(m.x + Math.cos(Math.atan2(-m.dy, -m.dx) - CHER) * 4.5, m.y + Math.sin(Math.atan2(-m.dy, -m.dx) - CHER) * 4.5, 0.5)); PIN.mancha((a[0] + c1[0] + c2[0]) / 3, (a[1] + c1[1] + c2[1]) / 3, 34, 24, [0.35, 0.55, 1], 0.35, 1.5); } { const ba = Math.atan2(-m.dy, -m.dx), e1 = S(pies(m.x + Math.cos(ba) * 4.5, m.y + Math.sin(ba) * 4.5, 0.5)), c1 = S(pies(m.x + Math.cos(ba + CHER) * 4.5, m.y + Math.sin(ba + CHER) * 4.5, 0.5)), Lc = Math.hypot(e1[0] - a[0], e1[1] - a[1]) || 1, hw = Math.hypot(c1[0] - e1[0], c1[1] - e1[1]); fxConoRelleno(a[0], a[1], (e1[0] - a[0]) / Lc, (e1[1] - a[1]) / Lc, Lc, Math.atan2(hw, Lc), -1, [0.35, 0.55, 1], 0.9); }      /* D908d: el cono azul relleno */
      foco(a[0] + CX, a[1] + CY, 46, [0.4, 0.6, 1], 1.9, 0.7); } }      /* el cono de Cherenkov del muon con dos paredes de luz y el aire azul entre ellas */
};
// El girador (nivel 8): una carga que gira en un campo magnético suelta luz hacia delante de su giro. Pierde energía en cada vuelta y su círculo se encoge.
m9Tipo('girador', { hp: 34, r: 0.55, vel: 3, rs: [8, 3], q: 0, alto: 26 }, [2, 0, 1]);
M9.girador = { frame0: 'chispa_m0',
  paso(m, dt, d, ux, uy) { const t = G.t, J = G.J; if (m.R === undefined) { m.R = 3.2; m.cx = m.x - 3.2; m.cy = m.y; m.a = 0; m.sig = t + 1.5; }
    m.cx += clamp(J.x - m.cx, -1, 1) * 0.6 * dt; m.cy += clamp(J.y - m.cy, -1, 1) * 0.6 * dt; const w = 2.6 / Math.max(0.6, m.R); m.a += w * dt; m.R -= dt * 0.12; m.x = m.cx + Math.cos(m.a) * m.R; m.y = m.cy + Math.sin(m.a) * m.R * 0.8; m.esp = -Math.sin(m.a) < 0;
    if (!m.aviso && t >= m.sig - 0.6) { m.aviso = true; }
    if (t >= m.sig) { m.aviso = false; m.sig = t + 1.6; const tg = m.a + Math.PI / 2; for (const s of [-0.18, 0, 0.18]) m9Bala({ x: m.x, y: m.y, vx: Math.cos(tg + s) * 22, vy: Math.sin(tg + s) * 22, dur: 0.6, r: 0.6, dano: 8, col: M9_ORO, fuente: 'girador' }); SON.rayo(m.x, m.y); }
    if (m.R < 0.8) { m.muerto = true; mide('girador'); G.decaidos.girador = (G.decaidos.girador || 0) + 1; texto(m.x, m.y + 1.6, 'out of energy. A plain electron', M9_GRIS); const e = engendra('chispa', m.x, m.y); e.cd = 2; } },
  noW: 'an electron alone does not change',
  dibuja(m, S, pon) { const t = G.t, c = S(pies(m.cx, m.cy)), R = m.R * M.PXM; m9Spr(pon, m, 'chispa_m' + (Math.floor(t * 8) % 4), { tinte: m.golpe > 0 ? null : [1, 0.85, 0.4, 0.3] });
    PIN.anillo(c[0], c[1], R, 1.5, M9_ORO, 0.45, true); const p = S(pies(m.x, m.y, 0.5)); PIN.anillo(p[0], p[1], 12, 2, M9_ORO, 0.85); foco(p[0] + CX, p[1] + CY, 26, M9_ORO, 0.9, 0.4);
    if (m.aviso) { const k = clamp(1 - (m.sig - t) / 0.6, 0, 1), tg = m.a + Math.PI / 2; for (const s of [-0.18, 0, 0.18]) { const b = S(pies(m.x + Math.cos(tg + s) * 13, m.y + Math.sin(tg + s) * 13, 0.5)); fxCarril(p[0], p[1], b[0], b[1], 3.5, k, M9_ORO, 0.7); } } }      /* los tres pasillos de la luz de sincrotrón, con volumen */
};
// Cascada Ξ⁻ (nivel 9): un barión con un quark abajo y dos extraños. Se deshace en Λ y π⁻, y la Λ en protón y π⁻, en escalera. Visto en rayos cósmicos en 1952.
m9Tipo('xi', { hp: 150, r: 1.0, vel: 2.0, rs: [22, 8], q: 3, alto: 56 }, [1, 2, 1]);
function xiPaso9(m) { m.paso9 = (m.paso9 || 0) + 1; m.tCambio = G.t; SON.decae(m.x, m.y); const a = azar() * 6.283, n = engendra('pion', clamp(m.x + Math.cos(a) * 1.4, -LIM.x, LIM.x), clamp(m.y + Math.sin(a) * 1.4, LIM.y0, LIM.y1), { x: m.x, y: m.y }, true); n.cd = 1.6; n.kx = Math.cos(a) * 8; n.ky = Math.sin(a) * 8;
  if (m.paso9 === 1) { texto(m.x, m.y + 2.8, 'Ξ⁻ → Λ π⁻', VIOL); TIPOS.xi && 0; } else { texto(m.x, m.y + 2.8, 'Λ → p π⁻', VIOL); m.muerto = true; mide('xi'); G.decaidos.xi = (G.decaidos.xi || 0) + 1; const p = engendra('proton', m.x, m.y); p.hp *= 0.7; p.tCambio = G.t; p.cd = 1.5; } }
M9.xi = { frame0: 'omegaXi_m0',
  paso(m, dt, d, ux, uy) { const T = TIPOS.xi, st = m.paso9 || 0, v = T.vel * (1 + 0.4 * st); if (st === 0 && m.hp <= T.hp * 0.5) { xiPaso9(m); return; }
    if (m.est === 'ataca') { m.q += dt / 0.9; if (m.q >= 0.6 && m.q < 0.85) { const x0 = m.x, y0 = m.y; m.x += m.dx * 12 * dt; m.y += m.dy * 12 * dt; if (!m.hecho && distSeg(G.J.x, G.J.y, x0, y0, m.x, m.y) < 1.2) { m.hecho = true; danaJugador(18, x0, y0, VIOL, 'xi'); } } if (m.q >= 1) { m.est = 'vive'; m.q = 0; m.cd = ent(2.2, 3.2); } return; }
    if (d > 2.4) { m.x += ux * v * dt; m.y += uy * v * dt; m.dist = (m.dist || 0) + v * dt; } m.esp = ux < 0; if (m.cd <= 0 && d < 5) { m.est = 'ataca'; m.q = 0; m.hecho = false; m.dx = ux; m.dy = uy; SON.carga(0.5, m.x, m.y); } },
  mata(m) { if ((m.paso9 || 0) < 1) { m.hp = 1; xiPaso9(m); return true; } return false; },
  W(m) { return !marcado(m); },
  transforma(m) { marcaW(m); evento(2, '*'); if ((m.paso9 || 0) < 1) xiPaso9(m); else xiPaso9(m); return true; },
  dibuja(m, S, pon) { const st = m.paso9 || 0, f = (st ? 'omegaLam_m' : 'omegaXi_m') + (Math.floor((m.dist || 0) / 1.2) % 2), sal = Math.abs(Math.sin((m.dist || 0) * 2)) * 0.15; m9Spr(pon, m, f, { ex: 0.7, ey: 0.7, z: sal });
    if (m.est === 'ataca' && m.q < 0.6) { const k = m.q / 0.6, a = S(pies(m.x, m.y)), b = S(pies(m.x + m.dx * 3, m.y + m.dy * 3)); fxCarril(a[0], a[1], b[0], b[1], 14, k, VIOL, 1); fxZona(b[0], b[1], 21, k, VIOL, 1); }
    if (m.est === 'ataca' && m.q >= 0.6 && m.q < 0.9) { const k = 1 - (m.q - 0.6) / 0.3, a = S(pies(m.x, m.y, 0.9)), b = S(pies(m.x + m.dx, m.y + m.dy, 0.9)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; fxCometa(a[0] + (b[0] - a[0]) / l * 14, a[1] + (b[1] - a[1]) / l * 14, (b[0] - a[0]) / l, (b[1] - a[1]) / l, 70, 10, VIOL, Math.min(1, k * 2), { chispas: 0.5 }); const g = S(pies(m.x, m.y)); PIN.sombra(g[0], g[1], 26, 8, 0.4); } }      /* la Ξ avisa con el ancho real de su embestida y embiste con una estela con cuerpo */
};

// ================= FICHAS DEL BESTIARIO, EN INGLÉS =================
// FICHAS (datos.js) da la tabla y BESTIARIO (bestiario.js) las cuatro pestañas. practica es para el tutorial.
function m9Ficha(id, F, B, extra) { FICHAS[id] = F; BESTIARIO[id] = B; if (!ORDEN_FICHAS.includes(id)) ORDEN_FICHAS.push(id); if (extra) { ESPIN[id] = extra.espin; B_DECAE[id] = extra.decae; TAM_REAL[id] = extra.tam; (M9.tarde = M9.tarde || []).push([id, extra]); } }
m9Ficha('bengala', { n: 'Flare', real: 'Neutral pion π⁰', fam: 'Meson, a quark and its antiquark', carga: '0', masa: 0.144, masaTxt: 'About a seventh of a proton. 135 MeV', comp: 'Up and anti-up, mixed with down and anti-down', quarks: ['R', 'r'],
    vidaReal: '85 attoseconds', siente: 'Strong, electromagnetic and weak', ataca: 'It does not attack. It shrinks and bursts into two photons that fly apart.', truco: 'Gluon breaks it early. Photon goes through. Stay off the two white lines.',
    datoJuega: false, dato: 'One in three pions from a collision is neutral. Its two photons are how detectors find it.', fid: 'Simplificada', fidTxt: 'It decays into two photons almost every time, as here. Its life is stretched a billion times so you can see it.', cuadro: 'bengala_m0', aviso: 'Neutral pion. It bursts into two photons. Stay off the lines.',
    practica: { que: ['A quark and its own antiquark. No charge.', 'It lives 85 attoseconds and turns into two photons.'], ataca: ['Two thin white lines pulse. The photons fly along them.', 'Step off both lines.'], mata: ['Gluon breaks it before it decays.', 'The Photon goes through. It has no charge.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A neutral pion. Bone white, wings folded like a flare. It hovers near you and does not attack.', 'After a few seconds it closes up, glows from the centre and bursts into two photons that fly in opposite directions.'],
      ['How it warns', 0, 'Two thin white lines pulse for 0.8 s. They are exactly where the photons will go, nine metres each way. Each photon takes 14.'],
      ['*Use it', 0, 'The photons also hit every charged monster on their line. Push a flare with the Z cannon to aim them.']],
    rompe: [['What hurts it', 0, 'Gluon does double. It is made of quarks.', 'The Photon goes straight through. It has no charge.'], ['Why', 0, 'The electromagnetic force only touches charge. A π⁰ is a quark and an antiquark with opposite charges, so the total is zero.'], ['The W', 0, 'Nothing. A π⁰ does not decay through the weak force. It decays through light.']],
    real: [['What it is', 2, 'The lightest meson. Mass 135 MeV. Spin zero. A quantum mix of up and anti-up with down and anti-down.', 'It decays into two photons 98.8 % of the time, in about 85 attoseconds.'], ['How it is seen', 3, 'Never directly. A calorimeter sees two photons whose energies add up to the pion mass. The bump at 135 MeV is the signature.'], ['History', 3, 'Found in 1950 at Berkeley through its two photons.']],
    rigor: [['What is real', 0, 'Neutral, two quarks, two photons back to back, the 98.8 % branching.'], ['What the game simplifies', 0, 'It lives about a billion times longer here. In reality it would never move a hair.']] },
  { espin: '0', decae: 'Two photons', tam: 'A little smaller than a proton', vida: '85 as', observa: ['decaidos', 'Watch it decay'] });
m9Ficha('positronio', { n: 'Positronium', real: 'Positronium', fam: 'Exotic atom of an electron and a positron', carga: '0', masa: 0.0011, masaTxt: 'Twice an electron', comp: 'An electron and a positron, no nucleus', quarks: [], spr: 'chispa',
    vidaReal: '125 ps or 142 ns', siente: 'Electromagnetic and weak', ataca: 'It spins towards you and annihilates into two or three photons.', truco: 'Photon breaks it before it annihilates. Mind the lines and the number.',
    datoJuega: false, dato: 'PET scanners in hospitals see the photons of positrons annihilating inside the body.', fid: 'Simplificada', fidTxt: 'One in four is para and gives two photons, three in four is ortho and gives three. The three photons really share a plane, but not at fixed angles.', cuadro: 'chispa_m0', aviso: 'Positronium. The number says how many photons.',
    practica: { que: ['An electron and a positron orbiting each other. An atom with no nucleus.', 'It ends by annihilating into light.'], ataca: ['A number appears. 2 or 3. That many photon lines pulse.', 'Stand between the lines.'], mata: ['The Photon breaks it early. Then an electron and a positron are left.', 'Keep them away from you.'], fuerza: 0, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A blue electron and a red positron spinning around each other. It drifts close to you.'], ['How it attacks', 0, 'When its time runs out it squeezes into a white light. A 2 or a 3 shows above it, and that many lines pulse for 0.9 s.', 'Then the photons fly along the lines. Each takes 14. They also hit charged monsters.'], ['Para or ortho', 0, 'One in four is para and makes two photons. Three in four are ortho, live longer and make three.']],
    rompe: [['What hurts it', 0, 'The Photon. Both pieces have charge.', 'The Gluon does nothing. There are no quarks.'], ['*Breaking it', 0, 'If you break it before it annihilates, an electron and a positron are left. They pull towards each other and annihilate later, two photons.']],
    real: [['What it is', 2, 'An electron and a positron bound like hydrogen, without a nucleus. Predicted in the 1930s and made by Martin Deutsch in 1951.', 'With opposite spins it lives 125 picoseconds and gives two photons. With equal spins it lives 142 nanoseconds and gives three.']],
    rigor: [['What is real', 0, 'The two kinds, the one in four and three in four split, two and three photons.'], ['What the game simplifies', 0, 'Its life is stretched to seconds. The three photons share a plane but not at 120 degrees.']] },
  { espin: '0 or 1', decae: 'Two or three photons', tam: 'Twice a hydrogen atom', vida: '125 ps y 142 ns', observa: ['decaidos', 'Watch it annihilate'] });
m9Ficha('cascadaEM', { n: 'Shower', real: 'Electromagnetic shower', fam: 'Detector phenomenon', carga: '-1', masa: 0.04, masaTxt: 'It starts as one fast electron', comp: 'Electrons, positrons and photons', quarks: [], spr: 'chispa',
    vidaReal: 'A few nanoseconds inside lead', siente: 'Electromagnetic', ataca: 'Shoots bolts like a spark. Every hit splits it in two.', truco: 'Keep splitting it. After four generations the pieces fade. Lead splits it too.',
    datoJuega: false, dato: 'Calorimeters measure energy by letting showers grow inside lead and counting what comes out.', fid: 'Simplificada', fidTxt: 'Each step halves the energy and doubles the pieces, as in a real shower. Here your hits stand for the lead that makes it branch.', cuadro: 'chispa_q', aviso: 'Shower. Each hit splits it. Four generations and it is done.',
    practica: { que: ['A fast electron in lead throws a photon. The photon makes a pair. Again and again.', 'That is how calorimeters measure energy.'], ataca: ['Like a spark. A red line and a ring mark where the bolt falls.', 'Step out of the ring.'], mata: ['The Photon splits it. 1, 2, 4, 8. The last ones fade.', 'Gluon does nothing. Electrons have no quarks.'], fuerza: 0, n: 8, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A big white and gold spark with a trembling halo. It moves and fires like a spark.'], ['*How it splits', 0, 'Every time you break it, two smaller ones fly out in a V. One, two, four, eight. The fourth generation does not split and fades on its own.', 'A lead block splits it too. The halo cracks just before.']],
    rompe: [['What hurts it', 0, 'The Photon. Each break makes two weaker pieces with half the punch.', 'The Gluon does nothing. No quarks.']],
    real: [['What it is', 2, 'A high energy electron in a dense material radiates a photon. The photon turns into an electron and a positron. Each of them does it again.', 'The number of particles doubles every radiation length, about half a centimetre of lead, until the energy runs out.'], ['How it is used', 3, 'Calorimeters in ATLAS and CMS stop showers in lead or crystals and add up the light. That is the electron energy.']],
    rigor: [['What is real', 0, 'The doubling, the halving of energy and that lead makes it happen.'], ['What the game simplifies', 0, 'A real shower has hundreds of pieces in a nanosecond. Here four generations, and your hits play the part of the lead.']] },
  { espin: '1/2', decae: 'Fades when the energy runs out', tam: 'A few centimetres of lead', vida: 'ns', observa: null });
m9Ficha('deuteron', { n: 'Deuteron', real: 'Deuteron, heavy hydrogen nucleus', fam: 'Atomic nucleus', carga: '+1', masa: 2, masaTxt: 'Twice a proton', comp: 'A proton and a neutron', quarks: ['R', 'G', 'B'], spr: 'proton',
    vidaReal: 'Stable', siente: 'All three', ataca: 'They walk together and slam the floor at once. Where the rings overlap it hurts more.', truco: 'One good Gluon hit unbinds them. Then they are a proton and a neutron.',
    datoJuega: false, dato: 'The binding is so weak, 2.2 MeV, that there is no other two nucleon nucleus.', fid: 'Simplificada', fidTxt: 'A real deuteron is tiny and does not walk. Its parts and its weak binding are real.', cuadro: 'proton_q', aviso: 'Deuteron. Two rings at once. One strong hit unbinds them.',
    practica: { que: ['A proton and a neutron holding hands. The nucleus of heavy hydrogen.', 'Only 2.2 MeV keeps them together.'], ataca: ['Two yellow rings fill. Where they overlap it hurts more.', 'Get out of both.'], mata: ['One strong Gluon hit unbinds them.', 'Then finish the proton and the neutron.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A proton golem and a neutron golem holding hands. They walk together.'], ['How it attacks', 0, 'Close up, both slam the floor at once. Two yellow rings, 18 each. In the overlap you take 30.']],
    rompe: [['*Unbinding', 0, 'Any hit of 24 or more breaks the bond. The Gluon does it in one. Out come a proton and a neutron.'], ['The W', 0, 'Nothing. A deuteron is stable.']],
    real: [['What it is', 2, 'Hydrogen 2. One proton, one neutron, bound by 2.2 MeV. Spin one.', 'Found by Harold Urey in 1931. Heavy water is made with it.'], ['Why it matters', 3, 'In the first minutes of the universe deuterons formed and burned into helium. How many are left tells how much ordinary matter there is.']],
    rigor: [['What is real', 0, 'The parts, the charge, the 2.2 MeV and that it unbinds easily.'], ['What the game simplifies', 0, 'Nuclei do not walk or slam. The hands are a picture of the bond.']] },
  { espin: '1', decae: 'Nothing. It is stable', tam: 'About 2.1 femtometres', vida: 'Stable', observa: null });
m9Ficha('alfa', { n: 'Alpha', real: 'Alpha particle, helium 4 nucleus', fam: 'Atomic nucleus', carga: '+2', masa: 4, masaTxt: 'Four protons', comp: 'Two protons and two neutrons', quarks: ['R', 'G', 'B'],
    vidaReal: 'Stable', siente: 'All three', ataca: 'Spins, then rolls fast in a straight line and stops dead at four metres.', truco: 'Stay more than four metres away or put a block or a golem in between.',
    datoJuega: false, dato: 'A sheet of paper stops an alpha. Rutherford used them in 1911 to find the atomic nucleus.', fid: 'Simplificada', fidTxt: 'Short range and heavy punch are real. Real alphas stop in a few centimetres of air, not four metres.', cuadro: 'alfa_m0', aviso: 'Alpha. Short range. Four metres and it stops.',
    practica: { que: ['Two protons and two neutrons, packed tight. The nucleus of helium.', 'It hits hard but a sheet of paper stops it.'], ataca: ['It spins. A short yellow line ends in a bar. That is how far it goes.', 'Be past the bar or behind something.'], mata: ['Gluon does double. The Photon helps, its charge is two.', 'It breaks into two deuterons.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A tight clover of two orange protons and two grey neutrons.'], ['How it attacks', 0, 'It spins in place for 0.7 s. A yellow line ends in a crossbar. Then it rolls to the bar and stops. 22 if it rolls over you.', '*Anything stops it. A lead block, a golem in the way. The line shows it.']],
    rompe: [['What hurts it', 0, 'Gluon does double. The Photon a bit, its charge is plus two.'], ['What it leaves', 0, 'Broken, it splits into two deuterons.']],
    real: [['What it is', 2, 'Helium 4. The most tightly bound light nucleus. Heavy nuclei like uranium throw them out, that is alpha decay.'], ['History', 3, 'Rutherford named them in 1899. In 1909 Geiger and Marsden fired them at gold foil and a few bounced back. In 1911 Rutherford explained why. The nucleus was found.']],
    rigor: [['What is real', 0, 'Charge, mass, short range and that thin matter stops it.'], ['What the game simplifies', 0, 'The range is metres here, centimetres of air in reality. Splitting into two deuterons takes 24 MeV, more than any hit of yours.']] },
  { espin: '0', decae: 'Nothing. It is stable', tam: 'About 1.7 femtometres', vida: 'Stable', observa: null });
m9Ficha('neutronLento', { n: 'Slow Neutron', real: 'Thermal neutron', fam: 'Baryon', carga: '0', masa: 1, masaTxt: 'Like a neutron, because it is one', comp: 'One up quark and two down', quarks: ['R', 'G', 'B'],
    vidaReal: 'About 15 minutes', siente: 'Strong and weak', ataca: 'It does not attack. It wanders, asleep.', truco: 'Pull it with the Gluon. Nuclei swallow slow neutrons easily.',
    datoJuega: false, dato: 'Reactors slow their neutrons with water or graphite because slow ones are much easier to capture.', fid: 'Simplificada', fidTxt: 'It moves at the speed of room heat, about 2.2 km/s. Lead activating is game licence, lead captures few neutrons.', cuadro: 'neutronLento_m0', aviso: 'Slow neutron. Harmless. Nuclei love it.',
    practica: { que: ['A neutron slowed to the speed of heat, about 2.2 km per second.', 'Slow neutrons are the easiest for a nucleus to capture.'], ataca: ['It never attacks. Hit it and it wakes up and runs.'], mata: ['Gluon, but gently. Or the W, and it decays into a proton.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A tiny sleepy neutron in a night cap. It wanders slowly and never attacks.', 'Hit it and it wakes and runs for two seconds.'], ['*Captures', 0, 'If it walks into a lead block, the block catches it and glows green, spitting electrons for a while.', 'Against uranium it is the key of the fight.']],
    rompe: [['What hurts it', 0, 'The Gluon pulls it towards you. The Photon goes through, it has no charge.'], ['*The W', 0, 'It decays at once into a proton, an electron and an antineutrino arrow.']],
    real: [['What it is', 2, 'A neutron at thermal speed, about 2.2 km/s, an energy of 0.025 eV.', 'At that speed it spends long near each nucleus, so capture is far more likely. Uranium 235 fissions best with them.'], ['History', 3, 'Enrico Fermi found in 1934 that paraffin made neutrons much better at activating silver. They had slowed down.']],
    rigor: [['What is real', 0, 'Its speed, that slow neutrons are captured easily and that the W turns it into a proton.'], ['What the game simplifies', 0, 'A neutron in lead rarely activates it. Here lead glows green as licence.']] },
  { espin: '1/2', decae: 'Proton, electron and antineutrino', tam: 'Like a proton', vida: '15 min', observa: ['cambiados', 'Make it decay with the W'] });
m9Ficha('jpsi', { n: 'J/Psi', real: 'J/ψ meson', fam: 'Meson, charm and anticharm', carga: '0', masa: 3.3, masaTxt: '3097 MeV, about 3.3 protons', comp: 'A charm quark and its antiquark', quarks: ['R', 'r'],
    vidaReal: '7 zeptoseconds', siente: 'Strong, electromagnetic and weak', ataca: 'Stops, stretches its gluon spring and fires a lepton pair in opposite directions.', truco: 'Gluon. The Photon goes through, it is neutral.',
    datoJuega: false, dato: 'Found at once by two teams in November 1974. One named it J, the other ψ. It kept both names.', fid: 'Simplificada', fidTxt: 'It decays to lepton pairs about one time in eight. Here every attack is one. It cannot decay to two D mesons, they weigh more than it.', cuadro: 'jpsi_m0', aviso: 'J/psi. Two white lines, two leptons. Gluon breaks it.',
    practica: { que: ['A charm quark and its antiquark, tied by a gluon spring.', 'Found by two teams at once in 1974.'], ataca: ['It stops and stretches the spring. Two white lines show the leptons.', 'Step off both lines.'], mata: ['Gluon. It is made of quarks and has no charge.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'Two green balls orbiting each other, joined by a spring of gluons. One has a J, the other a ψ.'], ['How it attacks', 0, 'It stops, the spring stretches and two white lines appear in opposite directions. After 0.9 s a lepton and its antilepton fly along them. 12 each.']],
    rompe: [['What hurts it', 0, 'Gluon does double. The Photon passes through, a J/ψ is neutral.'], ['The W', 0, 'Nothing here. It decays through the strong and electromagnetic forces.']],
    real: [['What it is', 2, 'c c̄. 3097 MeV. Spin one. It lives about 7 × 10⁻²¹ s, long for its mass, because it is too light to decay into two D mesons.', 'About 6 % of decays give e⁺e⁻ and 6 % μ⁺μ⁻.'], ['The November Revolution', 3, 'Richter at SLAC and Ting at Brookhaven announced it the same day in 1974. It proved the charm quark was real.']],
    rigor: [['What is real', 0, 'Its quarks, its lepton pairs and why it lives long.'], ['What the game simplifies', 0, 'Every attack is a lepton pair. In reality most decays give pions.']] },
  { espin: '1', decae: 'Hadrons, or e⁺e⁻ and μ⁺μ⁻', tam: 'Smaller than a proton', vida: '7 zs', observa: null });
m9Ficha('ipsilon', { n: 'Upsilon', real: 'Υ meson', fam: 'Meson, bottom and antibottom', carga: '0', masa: 10, masaTxt: '9460 MeV, about ten protons', comp: 'A bottom quark and its antiquark', quarks: ['R', 'r'],
    vidaReal: '12 zeptoseconds', siente: 'Strong, electromagnetic and weak', ataca: 'Slow. Squeezes its rings and the floor shakes around it.', truco: 'Gluon. Each third it loses, it steps down a state and throws two pions.',
    datoJuega: false, dato: 'Leon Lederman found it at Fermilab in 1977. It revealed the bottom quark.', fid: 'Simplificada', fidTxt: 'The 3S, 2S and 1S ladder and the two pion transitions are real. The heal on each step is game licence.', cuadro: 'ipsilon_m3_0', aviso: 'Upsilon. Three rings, three states. A blue ring hurts.',
    practica: { que: ['A bottom quark and its antiquark. Three states, like the rungs of a ladder.', 'Each step down throws two pions.'], ataca: ['A blue ring closes around it. Inside the ring when it shakes, you take 16.', 'Back off.'], mata: ['Gluon. A tank, the best place to practise the whip.'], fuerza: 1, n: 2, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A heavy deep blue ball with three rings, one per state. 3S, 2S and 1S.'], ['How it attacks', 0, 'Close up, a blue ring closes on it for a second. Then the floor shakes inside, 16.'], ['*Steps', 0, 'Each third of life it loses, it drops a state. It shrinks, heals a little and throws a π⁺ and a π⁻.']],
    rompe: [['What hurts it', 0, 'Gluon does double. The Photon goes through.'], ['What it leaves', 0, 'At the end it decays into a muon pair, two blue streaks.']],
    real: [['What it is', 2, 'b b̄. The Υ(1S) weighs 9460 MeV. The 2S and 3S states sit above and drop down by throwing two pions.'], ['History', 3, 'Found by Lederman at Fermilab in 1977 as a bump in muon pairs. LHCb and Belle study them today.']],
    rigor: [['What is real', 0, 'The ladder, the two pion steps and the muon pair.'], ['What the game simplifies', 0, 'It heals a bit on each step. That is licence.']] },
  { espin: '1', decae: 'Lower Υ and two pions, or muon pairs', tam: 'Smaller than a proton', vida: '12 zs', observa: null });
m9Ficha('indeciso', { n: 'Flip-Flop', real: 'Bs meson', fam: 'Meson, bottom and antistrange', carga: '0', masa: 5.7, masaTxt: '5367 MeV, about 5.7 protons', comp: 'A bottom quark and a strange antiquark', quarks: ['R', 'rs'],
    vidaReal: '1.5 picoseconds', siente: 'Strong, electromagnetic and weak', ataca: 'Dives like a kaon. It flips between matter and antimatter every 1.2 s.', truco: 'The W stops it on the side it has. Two of opposite sides annihilate.',
    datoJuega: false, dato: 'It turns into its antiparticle and back about three trillion times a second. CDF measured it in 2006.', fid: 'Simplificada', fidTxt: 'The oscillation is real. Its rare decay to two muons happens about three times in a billion. Here one in twenty five.', cuadro: 'indeciso0_m0', aviso: 'Bs. Matter, then antimatter. The W stops it.',
    practica: { que: ['A bottom quark and a strange antiquark. It turns into its antiparticle and back.', 'About four times in its short life.'], ataca: ['It dives like a kaon. Its line changes colour with it.', 'Step out of the line.'], mata: ['Gluon breaks it. The W stops it flipping.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A bat with uneven wings, half blue and half orange. It flips like a coin. The clock above it shows when.'], ['How it attacks', 0, 'It dives like a kaon, 14. The warning line has its current colour.'], ['*Annihilation', 0, 'If two meet on opposite sides, they annihilate in a flash.']],
    rompe: [['What hurts it', 0, 'Gluon does double. The Photon goes through.'], ['*The W', 0, 'A W hit stops the flipping. It stays matter or antimatter.']],
    real: [['What it is', 2, 'b s̄. It mixes with its antiparticle through the weak force. The oscillation frequency is 17.8 per picosecond.'], ['Rare decays', 3, 'LHCb and CMS saw Bs → μ⁺μ⁻ in 2015. About three in a billion, as the Standard Model predicts.']],
    rigor: [['What is real', 0, 'The oscillation, its quarks, its usual decay to a charm meson and a pion.'], ['What the game simplifies', 0, 'The two muon decay is far more common here. A W does not freeze a real oscillation.']] },
  { espin: '0', decae: 'Ds π, rarely two muons', tam: 'Smaller than a proton', vida: '1.5 ps', observa: ['cambiados', 'Stop it with the W'] });
m9Ficha('antihidrogeno', { n: 'Antihydrogen', real: 'Antihydrogen atom', fam: 'Antimatter atom', carga: '0', masa: 1, masaTxt: 'Like hydrogen', comp: 'An antiproton and a positron', quarks: ['r', 'g', 'b'], spr: 'antiproton',
    vidaReal: 'Stable until it touches matter', siente: 'All three', ataca: 'Floats towards you. If it touches you, a wall, a block or any matter, it annihilates.', truco: 'Push it into a group with the Z cannon. The cage turns red before it touches.',
    datoJuega: false, dato: 'CERN traps it with magnets since 2010. In 2023 ALPHA saw it fall down, like matter.', fid: 'Simplificada', fidTxt: 'The cage is the lab magnet trap drawn around it. A real one sits still inside the magnet.', cuadro: 'antiproton_q', aviso: 'Antihydrogen. Matter makes it explode. Use it as a bomb.',
    practica: { que: ['An antiproton with a positron. A whole atom of antimatter.', 'CERN keeps it in magnetic traps.'], ataca: ['The cage turns red when it is about to touch matter. Then it blows, three metres.', 'Do not be the matter it touches.'], mata: ['Push it into a crowd with the Z cannon. Or split it gently with the Gluon.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A lantern. A dark antiproton, a red positron spinning around it, inside a cyan magnetic cage.'], ['How it attacks', 0, 'It drifts towards you. If it touches you, a wall, a lead block or any matter monster, it annihilates. Everything within three metres takes the blast.']],
    rompe: [['*Use it', 0, 'It has no charge. The Photon passes. The Z cannon pushes it, so aim it at a crowd.'], ['Breaking it', 0, 'The Gluon splits it gently into an antiproton and a positron.']],
    real: [['What it is', 2, 'The antimatter version of hydrogen. ATHENA made it cold in 2002, ALPHA trapped it in 2010 and measured its spectrum. It matches hydrogen.'], ['Gravity', 3, 'In 2023 ALPHA showed antihydrogen falls down, with the same acceleration as matter within the error.']],
    rigor: [['What is real', 0, 'Its parts, its trap and that touching matter annihilates it.'], ['What the game simplifies', 0, 'The cage is the trap drawn around it. A real one does not wander.']] },
  { espin: '0 or 1', decae: 'Nothing, until it touches matter', tam: 'Like a hydrogen atom', vida: 'Stable', observa: null });
m9Ficha('conoAzul', { n: 'Cherenkov Muon', real: 'Muon above the light speed in a medium', fam: 'Lepton and detector phenomenon', carga: '-1', masa: 0.11, masaTxt: 'About a ninth of a proton', comp: 'Nothing. It is elementary', quarks: [], spr: 'muon',
    vidaReal: '2.2 microseconds', siente: 'Electromagnetic and weak', ataca: 'Charges faster than light in the medium and leaves a blue cone that hurts to the sides.', truco: 'Photon slows it. The W makes it decay.',
    datoJuega: false, dato: 'That blue glow is why reactor pools shine. LHCb tells pions from kaons by the angle of the cone.', fid: 'Simplificada', fidTxt: 'The angle follows cos θ = 1/(nβ) with the game light speed of 34 m/s and water, n = 1.33. A real cone is light, it does not hurt.', cuadro: 'muon_q', aviso: 'Cherenkov muon. A blue cone. Stay off its wings.',
    practica: { que: ['A muon going faster than light does in water. Not faster than light in vacuum.', 'It leaves a cone of blue light.'], ataca: ['A blue rail with two wings. It charges along the rail and the wings follow.', 'Dodge sideways, far from the wings.'], mata: ['Photon, like any muon. The W makes it decay into an electron.'], fuerza: 0, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A muon tinted blue. It charges at 30 m/s, faster than light in water in this game.'], ['*The cone', 0, 'Behind it a cone of blue light opens at about 31 degrees. Standing on its wings takes 10. The charge itself takes 20.']],
    rompe: [['What hurts it', 0, 'The Photon. The Gluon passes, no quarks.'], ['*The W', 0, 'It decays into an electron and the arrow of two neutrinos.']],
    real: [['What it is', 2, 'Cherenkov radiation. A charged particle faster than light in a medium, c/n, emits a cone of light at cos θ = 1/(nβ).'], ['Uses', 3, 'Super-Kamiokande sees neutrinos by the rings of light their muons leave. RICH detectors measure the angle to tell particles apart.']],
    rigor: [['What is real', 0, 'The cone and its angle, with the game light speed.'], ['What the game simplifies', 0, 'Cherenkov light does not hurt anyone.']] },
  { espin: '1/2', decae: 'Electron and two neutrinos', tam: 'A point', vida: '2.2 µs', observa: null });
m9Ficha('girador', { n: 'Synchrotron', real: 'Electron radiating synchrotron light', fam: 'Lepton and accelerator phenomenon', carga: '-1', masa: 0.04, masaTxt: 'An electron', comp: 'Nothing. It is elementary', quarks: [], spr: 'chispa',
    vidaReal: 'Stable', siente: 'Electromagnetic and weak', ataca: 'Circles in a golden ring and sprays light darts forward along its turn.', truco: 'Photon, or wait. It loses energy every lap and its circle shrinks.',
    datoJuega: false, dato: 'An electron loses far more energy this way than a proton at the same energy. That is why the LHC uses protons.', fid: 'Simplificada', fidTxt: 'Light comes out forward of the turn and the circle shrinks with lost energy. Real synchrotron light does not come in darts.', cuadro: 'chispa_q', aviso: 'Synchrotron. Its light flies forward of its turn.',
    practica: { que: ['A charge turning in a magnetic field shines forward. It loses energy and the circle shrinks.'], ataca: ['Gold tangent lines show the darts, ahead of its turn.', 'Do not stand in front of its motion.'], mata: ['Photon. Or wait until it runs out of energy.'], fuerza: 0, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A spark inside a golden magnetic ring, turning fast around a moving centre.'], ['How it attacks', 0, 'Every 1.6 s it throws three light darts tangent to its circle. Gold lines warn 0.6 s before. 8 each.'], ['*Losing energy', 0, 'The circle shrinks lap by lap. When it is gone, a plain electron is left.']],
    rompe: [['What hurts it', 0, 'Photon does double. The Gluon passes.']],
    real: [['What it is', 2, 'Synchrotron radiation. An electron at LEP lost about 3 GeV per lap this way. The light is used in synchrotron sources to see molecules.']],
    rigor: [['What is real', 0, 'Forward light, energy loss, light particles lose the most.'], ['What the game simplifies', 0, 'The light comes in darts and the shrink is fast.']] },
  { espin: '1/2', decae: 'A plain electron at the end', tam: 'A point', vida: 'Stable', observa: null });
m9Ficha('xi', { n: 'Cascade', real: 'Xi baryon Ξ⁻', fam: 'Baryon with two strange quarks', carga: '-1', masa: 1.4, masaTxt: '1322 MeV, about 1.4 protons', comp: 'One down and two strange quarks', quarks: ['R', 'Gs', 'Bs'], spr: 'omegaXi',
    vidaReal: '0.16 nanoseconds', siente: 'All three', ataca: 'Hops towards you and headbutts along a short violet line.', truco: 'Each half it loses, it cascades down and throws a π⁻. At the end a proton is left.',
    datoJuega: false, dato: 'Seen first in cosmic rays in 1952. It decays in steps, so it was named the cascade particle.', fid: 'Simplificada', fidTxt: 'The chain Ξ⁻ → Λ π⁻ → p π⁻ π⁻ is real. It does not headbutt.', cuadro: 'omegaXi_m0', aviso: 'Cascade. It steps down, Xi, Lambda, proton.',
    practica: { que: ['A down quark and two strange quarks. It decays in steps.', 'Xi to Lambda to proton, a pion each time.'], ataca: ['A short violet line and a ring. It lunges along it.', 'Sidestep.'], mata: ['Gluon does double. Each step throws a negative pion.', 'The W pushes the next step at once.'], fuerza: 1, n: 2, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A totem of blocks, violet Xi on lilac Lambda.'], ['*Cascade', 0, 'At half life the top drops off with a π⁻ and it becomes a Lambda, faster. The next step leaves a proton golem.']],
    rompe: [['What hurts it', 0, 'Gluon double, Photon normal.', '*The W makes the next weak decay at once.']],
    real: [['What it is', 2, 'd s s. Decays to Λ π⁻ almost always. The Λ then to p π⁻ about two times in three.']],
    rigor: [['What is real', 0, 'The chain and the pions.'], ['What the game simplifies', 0, 'It lunges. Baryons do not.']] },
  { espin: '1/2', decae: 'Λ π⁻, then p π⁻', tam: 'Like a proton', vida: '0.16 ns', observa: null });
// lo que vive en interfaz.js se carga después. Se apunta cuando ya existe
setTimeout(() => { for (const [id, e] of M9.tarde || []) { try { VIDA_CORTA[id] = e.vida; if (e.observa) OBSERVA[id] = e.observa; } catch (er) { } } }, 0);

// ================= MODO DE PRUEBA =================
// window.__saca('jefeZ') saca un jefe. window.__saca('bengala', 3) saca tres monstruos cerca del físico.
window.__saca = function (id, n) {
  if (!G) return null; const J = G.J;
  if (JEFES9[id]) { for (const o of G.mon) if (TIPOS[o.t] && TIPOS[o.t].jefe) o.muerto = true; G.jefe = null; G.higgs = null; G.jefePend = 0; G.jefeTipo = id; G.m9 = null; return JEFES9[id].entra(); }
  if (!TIPOS[id]) return null; const out = [];
  for (let i = 0; i < (n || 1); i++) { const a = i * 2.4 + 0.6, q = m9Lejos(J.x + Math.cos(a) * 6, J.y + Math.sin(a) * 5); const e = G.estres; G.estres = true; out.push(engendra(id, q[0], q[1])); G.estres = e; }
  return out;
};
