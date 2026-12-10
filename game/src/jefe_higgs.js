// Jefes 2. Este archivo lleva el bosón de Higgs del nivel 4 y, arriba, las utilidades
// que comparten jefe_higgs.js, jefe_uranio.js y jefe_top.js (prefijo j2). construye.py lo carga después de monstruos9.js y antes de jefe_top y jefe_uranio.
// Todo nombre de nivel superior lleva prefijo j2, hg, ur o tp para no chocar con nadie: el HTML es un solo script.

// ================= UTILIDADES DE JEFES 2 =================
// Restos con física de verdad: gravedad, rebote con pérdida y rozamiento en el suelo. Son solo para verse y viven en m9S().j2r.
// Se mueven y se pintan en el pintor (dtR), así que siguen cayendo aunque el jefe ya haya muerto.
function j2S() { const S9 = m9S(); if (!S9.j2r) S9.j2r = []; if (!S9.j2q) S9.j2q = []; if (!S9.fin) S9.fin = []; if (!S9.fin.some(f => f.t === 'j2')) S9.fin.push({ t: 'j2' }); return S9; }
function j2Restos(x, y, z, n, o) {
  o = o || {}; const S9 = j2S();
  for (let i = 0; i < n; i++) { if (S9.j2r.length > 600) S9.j2r.shift(); const a = o.ang === undefined ? azarV() * 6.283 : o.ang + (azarV() - 0.5) * 2 * (o.abre || 0.5), v = entV(o.v0 || 2, o.v1 || 8);
    S9.j2r.push({ x, y, z, px: x, py: y, pz: z, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: entV(o.z0 === undefined ? 2 : o.z0, o.z1 === undefined ? 7 : o.z1), t: 0, vida: entV(o.vida || 1.4, (o.vida || 1.4) * 1.7), c0: o.c0 || BLANCO, c1: o.c1 || NARANJA, tam: o.tam || 2, reb: o.reb === undefined ? 0.45 : o.reb, g: o.g === undefined ? 24 : o.g, brasa: o.brasa || 0 }); } }
// Quemaduras del suelo: una marca que brilla y se enfría. Viven en m9S().j2q.
function j2Quema(x0, y0, x1, y1, col, ancho, vida) { const S9 = j2S(); S9.j2q.push({ x0, y0, x1, y1, col, ancho: ancho || 1, vida: vida || 2.4, t0: G.t }); if (S9.j2q.length > 40) S9.j2q.shift(); }
M9.j2 = { finD(f, S, pon, dtR) { j2PintaRestos(S, dtR); } };
function j2PintaRestos(S, dt) {
  const S9 = m9S(), t = G.t;
  if (S9.j2q) { for (const q of S9.j2q) { const k = 1 - (t - q.t0) / q.vida; if (k <= 0) continue; const a = S(pies(q.x0, q.y0)), b = S(pies(q.x1, q.y1)), L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.min(12, Math.round(L / 26)));
      for (let i = 0; i <= n; i++) { const u = n ? i / n : 0, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; PIN.mancha(x, y, 16 * q.ancho, 9 * q.ancho, mezcla([0.5, 0.2, 0.08], q.col, k), 0.45 * k, 1.2); } }
    S9.j2q = S9.j2q.filter(q => t - q.t0 < q.vida); }
  if (!S9.j2r) return; const R = S9.j2r;
  for (const r of R) { r.t += dt; r.px = r.x; r.py = r.y; r.pz = r.z; r.vz -= r.g * dt; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt;
    if (Math.abs(r.x) > 27.5) { r.x = Math.sign(r.x) * 27.5; r.vx = -r.vx * 0.5; } if (r.y < -14.6 || r.y > 14.6) { r.y = clamp(r.y, -14.6, 14.6); r.vy = -r.vy * 0.5; }
    if (r.z <= 0) { r.z = 0; if (r.vz < -1.2) { r.vz = -r.vz * r.reb; r.vx *= 0.72; r.vy *= 0.72; } else { r.vz = 0; const f = Math.exp(-dt * 5); r.vx *= f; r.vy *= f; } } else { const f = Math.exp(-dt * 0.5); r.vx *= f; r.vy *= f; }
    const u = r.t / r.vida; if (u >= 1) continue; const col = mezcla(r.c0, r.c1, Math.min(1, u * 1.3)), al = u < 0.65 ? 1 : (1 - u) / 0.35, a = S(pies(r.px, r.py, r.pz)), b = S(pies(r.x, r.y, r.z));
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1.2) PIN.linea(a[0], a[1], b[0], b[1], r.tam * 0.7, col, al, 1.6); else PIN.punto(b[0] - r.tam / 2, b[1] - r.tam / 2, col, al, r.tam);
    if (r.brasa && r.z === 0) PIN.punto(b[0] - 1, b[1] + 1, [0.05, 0.02, 0.02], 0.5 * al, 2); }
  S9.j2r = R.filter(r => r.t < r.vida);
}
// Avisos con forma y volumen.
// Coordenadas del mundo en metros, S lleva al lienzo. k es cuánto falta (0 recién avisado, 1 pega ya).
const J2_TINTA = [0.02, 0.03, 0.08];
const j2Kit = () => typeof fxZona === 'function';
const j2AngS = (ang) => Math.atan2(-Math.sin(ang) * M.SE, Math.cos(ang));      // un ángulo del mundo, en el lienzo
function j2Disco(S, x, y, r, col, k, al) {      // zona redonda en el suelo: se oscurece, se llena hasta el borde y entonces pega
  const c = S(pies(x, y)), R = r * M.PXM; if (j2Kit()) { fxZona(c[0], c[1], R, k, col, al); return; }
  PIN.mancha(c[0], c[1], R, R * M.SE, col, (0.3 + 0.3 * k) * al, 0.3); PIN.anillo(c[0], c[1], R, 3.5, col, al); PIN.anillo(c[0], c[1], R * k, 2.5, BLANCO, 0.9 * al);
}
function j2Banda(S, x0, y0, x1, y1, w, col, k, al) {      // pasillo en el suelo de ancho w metros. Se llena hacia el final y las flechas corren hacia donde irá el golpe
  const a = S(pies(x0, y0)), b = S(pies(x1, y1)), hw = w * 0.5 * M.PXM * 0.92; if (j2Kit()) { fxCarril(a[0], a[1], b[0], b[1], hw, k, col, al); fxBanda(a[0], a[1], b[0], b[1], hw * 0.7, col, (0.18 + 0.3 * k) * al); return; }
  PIN.linea(a[0], a[1], b[0], b[1], 1, col, 1.2 * al, w * M.PXM * 0.5);
}
function j2Cono(S, x, y, ang, ab, L, col, k, al) {      // cono en el suelo con vértice en (x, y)
  const o = S(pies(x, y)), e = S(pies(x + Math.cos(ang) * L, y + Math.sin(ang) * L)), Lp = Math.hypot(e[0] - o[0], e[1] - o[1]);
  if (j2Kit()) { const late = 0.8 + 0.2 * Math.sin(G.t * (10 + 20 * k)); for (let i = 1; i <= 12; i++) { const r = L * i / 12.5, w = Math.tan(ab) * r * M.PXM + 3, q = S(pies(x + Math.cos(ang) * r, y + Math.sin(ang) * r)); PIN.sombra(q[0], q[1], w, w * 0.6, 0.18 * al); PIN.mancha(q[0], q[1], w, w * 0.62, col, ((r / L <= k ? 0.42 : 0.18) + 0.1 * k) * al * late, 0.5); }
    const as = j2AngS(ang); if (typeof fxConoRelleno === 'function') fxConoRelleno(o[0], o[1], Math.cos(as), Math.sin(as), Lp, ab, m9Suave(k), col, (0.3 + 0.3 * k) * al * late); fxCono(o[0], o[1], as, ab, Lp, k, col, al); return; }
  PIN.linea(o[0], o[1], e[0], e[1], 1, col, 1.2 * al, Math.tan(ab) * Lp * 0.5);
}
// Un rayo gordo de luz: tubo con cuerpo, núcleo, textura que corre y luz, más la onda del campo eléctrico que lo recorre. Un fotón es una onda.
function j2Rayo(S, x0, y0, x1, y1, z, col, ancho, al, onda, sem) {
  const a = S(pies(x0, y0, z)), b = S(pies(x1, y1, z)), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
  if (j2Kit()) fxTubo(a[0], a[1], b[0], b[1], Math.max(6, ancho * 0.85), col, al, { sem: sem || 0, luz: 2.6, v: 520, fil: 0, colN: [1, 0.98, 0.9] }); else { PIN.linea(a[0], a[1], b[0], b[1], 1, col, 1.5 * al, ancho); PIN.linea(a[0], a[1], b[0], b[1], ancho * 0.3, BLANCO, al, 1.2); }
  if (onda && !j2Kit()) { let px = a[0], py = a[1]; for (let s = 4; s <= L; s += 4) { const o = Math.sin(s * 0.11 - G.t * 70 + (sem || 0)) * ancho * 1.1, qx = a[0] + ux * s - uy * o, qy = a[1] + uy * s + ux * o; PIN.linea(px, py, qx, qy, 1.5, mezcla(col, BLANCO, 0.5), 0.9 * al, 2.4); px = qx; py = qy; } }
  foco(a[0] + CX, a[1] + CY, ancho * 7, col, 2.2 * al, 0.9 * al, b[0] + CX, b[1] + CY);
}
// Algo que vuela, en metros del mundo, con cabeza con halo y cola con cuerpo
function j2Cometa(S, x, y, z, vx, vy, L, r, col, al) {
  const p = S(pies(x, y, z)), q = S(pies(x - vx * 0.05, y - vy * 0.05, z)), dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1;
  if (j2Kit()) fxCometa(p[0], p[1], dx / l, dy / l, L, r, col, al, { chispas: 0.4 }); else { PIN.linea(p[0] - dx / l * L, p[1] - dy / l * L, p[0], p[1], r, col, al, 2); PIN.mancha(p[0], p[1], r * 2, r * 2, col, al, 1.4); }
  const g = S(pies(x, y)); PIN.mancha(g[0], g[1], r * 3, r * 1.4, col, 0.3 * al, 1.3); foco(p[0] + CX, p[1] + CY, r * 6 + 20, col, 1.2 * al, 0.5 * al);
}
// Un golpe con peso: parada de unos fotogramas, temblor medido, destello, onda, luz, restos con gravedad que rebotan y una grieta caliente en el cristal.
function j2Impacto(x, y, z, f, col, grieta) {
  G.parada = Math.max(G.parada, Math.min(0.14, 0.025 + 0.025 * f)); tiembla(2 + 2.5 * f); G.destello = Math.max(G.destello, Math.min(0.9, 0.12 * f));
  if (typeof fxGolpe === 'function') fxGolpe(x, y, { col, f: Math.min(3, f), z: Math.max(0.3, z), para: 0, tiembla: 0, grieta: false, r: 0.6 + 0.35 * f });
  else { efecto({ k: 'onda', x, y, z: 0.2, r0: 6, r1: 30 + 34 * f, dur: 0.45, col, gr: 3 }); const p = pies(x, y, Math.max(0.3, z)); chispas(p[0], p[1], 10 + 8 * f, BLANCO, col, 60, 160 + 60 * f, 0, 6.283, 220, 0.5, 2); }
  efecto({ k: 'luz', x, y, z: Math.max(0.5, z), dur: 0.35, col, r: 40 + 30 * f, fz: 2.6, lf: 1 });
  j2Restos(x, y, Math.max(0.2, z), 5 + 4 * f, { c0: mezcla(col, BLANCO, 0.5), c1: [0.25, 0.22, 0.3], v0: 2, v1: 4 + 2 * f, z0: 3, z1: 6 + 2 * f, tam: 2, brasa: 1 });
  if (grieta) { G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x, y, t0: G.t, frio: false }); if (G.calcos.length > 30) G.calcos.shift(); }
}
// Un chorro que estalla: un abanico lleno de hadrones calientes, trazas gordas que se abren y luz en el suelo. ed es el tiempo desde que salió
function j2Chorro(S, x, y, ang, ab, L0, ed, sem) {
  const a = Math.max(0, 1 - ed / 0.65); if (a <= 0) return; const L = L0 * (0.35 + 0.65 * Math.min(1, ed / 0.1)), o = S(pies(x, y, 0.8)), g = S(pies(x, y));
  for (let i = 1; i <= 10; i++) { const r = L * i / 10, w = Math.tan(ab) * r * M.PXM + 6, q = S(pies(x + Math.cos(ang) * r, y + Math.sin(ang) * r, 0.5)); PIN.mancha(q[0], q[1], w, w * 0.75, mezcla([1, 0.9, 0.5], NARANJA, i / 10), (0.85 - 0.04 * i) * a, 0.6); }
  for (let i = -4; i <= 4; i++) { const an = ang + i * ab / 4.4 + (h1(sem + i, 3) - 0.5) * 0.08, l = L * (0.75 + 0.25 * h1(sem + i, 5)), q = S(pies(x + Math.cos(an) * l, y + Math.sin(an) * l, 0.8)), dx = q[0] - o[0], dy = q[1] - o[1], dl = Math.hypot(dx, dy) || 1;
    if (typeof fxCometa === 'function') fxCometa(q[0], q[1], dx / dl, dy / dl, dl * 0.75, i ? 4 : 6, [1, 0.72, 0.32], 0.95 * a); else PIN.linea(o[0], o[1], q[0], q[1], i ? 4 : 8, [1, 0.78, 0.38], 0.85 * a, 2.4); }
  PIN.mancha(o[0], o[1], 34, 30, BLANCO, a, 1.1); PIN.lente(o[0], o[1], 40, 5 * a); const mid = S(pies(x + Math.cos(ang) * L * 0.6, y + Math.sin(ang) * L * 0.6)); foco(g[0] + CX, g[1] + CY, 190, NARANJA, 3 * a, a, mid[0] + CX, mid[1] + CY);
}
// Un frente de onda con cuerpo: banda ancha, borde brillante y estela. R en píxeles del lienzo
function j2Frente(c, R, col, al) { if (R <= 2 || al <= 0) return; PIN.anillo(c[0], c[1], R, 10, J2_TINTA, 0.3 * al); PIN.anillo(c[0], c[1], R - 4, 8, col, 0.45 * al); PIN.anillo(c[0], c[1], R, 2.5, mezcla(col, BLANCO, 0.6), 0.95 * al); if (R > 20) PIN.anillo(c[0], c[1], R - 18, 6, col, 0.18 * al); }
// Hasta el muro desde (x, y) en la dirección ang
function j2Muro(x, y, ang) { const dx = Math.cos(ang), dy = Math.sin(ang); let k = 1e9; if (dx > 1e-6) k = Math.min(k, (LIM.x + 0.6 - x) / dx); if (dx < -1e-6) k = Math.min(k, (-LIM.x - 0.6 - x) / dx); if (dy > 1e-6) k = Math.min(k, (LIM.y1 + 0.6 - y) / dy); if (dy < -1e-6) k = Math.min(k, (LIM.y0 - 0.6 - y) / dy); return [x + dx * k, y + dy * k]; }
const j2EnCono = (px, py, x, y, ang, ab, L, r) => { const dx = px - x, dy = py - y, sl = dx * Math.cos(ang) + dy * Math.sin(ang); return sl > -0.3 && sl < L && Math.abs(dx * Math.sin(ang) - dy * Math.cos(ang)) < (r || 0.5) + Math.max(0, sl) * Math.tan(ab); };
// Un sitio libre a cierta distancia del físico y dentro de la sala
function j2Sitio(d0, d1, mx, my) { const J = G.J; let x = 0, y = 0; for (let n = 0; n < 14; n++) { const a = azar() * 6.283, d = ent(d0, d1); x = clamp(J.x + Math.cos(a) * d, -(mx || 20), mx || 20); y = clamp(J.y + Math.sin(a) * d, -(my || 9), my || 9); if (Math.hypot(x - J.x, y - J.y) >= d0 * 0.8) break; } return [x, y]; }
// Dónde cae un punto del mundo en el lienzo de la interfaz (la barra y los textos de la interfaz usan las mismas medidas que el pintor)
const j2Ui = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };

// ================= JEFES SIN MEDIR =================
// Nada de mediciones: solo matar al jefe. Cada jefe tiene barra de vida y se mata a golpes. Lo que tiene sentido físico le pega,
// con su multiplicador. Lo que no lo tiene no le hace nada y lo dice claro, con rótulo y radio la primera vez. Esta utilidad la usan los cinco jefes de los niveles 1 a 5.
// La W en un jefe: un golpe de verdad que pasa por su tabla (TABLA[2]) y por su armadura del momento.
function jm1GolpeW(m, s, base, txt) { m.tCambio = G.t; danaMonstruo(m, 2, base || 28, s ? s.x : m.x, s ? s.y : m.y); if (txt && G.t - (m.tTxtW || -9) > 2.5) { m.tTxtW = G.t; texto(m.x, m.y + 3.4, txt, VIOL); } return true; }
// Tope de ráfaga. Lo que entra en un segundo por encima del 4,5 % de su vida máxima pasa solo al 25 %. Juega normal no lo nota (un 1,5 % por segundo).
// Corta las cadenas que lo matarían en diez segundos, como la fisión en cadena de armas9.js contra el uranio o varias ultis seguidas.
function jm1Tope(m, B, f, k) { if (!B || m.e9 !== 'vive' || m.hpAnt === undefined) return; const t = G.t, d = m.hpAnt - m.hp; m.topeV = (m.topeV || 0) * Math.exp(-Math.max(0, t - (m.topeT || t))); m.topeT = t; if (!(d > 0)) return;
  const lim = B.hpMax * (f || 0.045), libre = Math.max(0, lim - m.topeV), dd = Math.min(d, libre) + Math.max(0, d - libre) * (k || 0.25); m.hp = m.hpAnt - dd; m.topeV += dd; }
// Las inmunidades usan el kit común de Jefes 6 a 10, que envuelve danaMonstruo y la W.

// ================= JEFE NIVEL 4. EL BOSÓN DE HIGGS =================
// El bosón de un campo que llena todo y da masa a las partículas elementales. ATLAS y CMS lo anunciaron el 4 de julio de 2012 en dos fotones y en cuatro leptones.
// Desde 2018 también en dos quarks fondo, su canal más común, y en dos W. Aquí es una burbuja del campo dorado que se deja pegar (licencia, el de verdad vive 1,6 × 10⁻²² s).
// Se acopla a la masa. La W, pesada, se acopla directa y es lo que más le pega. El Gluon le llega por un lazo de quarks top, que es justo como lo fabrica el LHC.
// El Fotón le llega por un lazo de W y de top, y es lo que menos. Cada fase es un canal de desintegración como ataque. Se deshace y se vuelve a condensar del campo.
// La gráfica de la barra sube el bulto de 125 GeV según le quitas vida. Es adorno. No hay nada que medir.
// Daño ×1,3 y la fase 3 algo más seguida, para que el combate tenga tensión.
const HG12 = { dano: 1.3, sig: [1.6, 1.3, 0.9] };
const HG_ENT = 4.8, HG_HP = 7000, HG_VIVE = [1.45, 1.5, 1.5], HG_V = 9;
const HG_SEC = [['gg', 'gg', 'gg'], ['zz', 'gg', 'zz'], ['bb', 'ww', 'bb', 'gg']], HG_CARGA = { gg: 1.15, zz: 1.2, bb: 1.1, ww: 1.1 }, HG_DESP = { gg: 0.5, zz: 1.0, bb: 0.8, ww: 1.3 };
m9Tipo('jefeHiggs', { hp: HG_HP, r: 1.5, vel: 2.2, rs: [36, 12], q: 0, alto: 70, jefe: true }, [0.6, 1, 1.5]);
JEFES9.higgs = { entra() { const m = m9Jefe('jefeHiggs', 0, 1, HG_HP, HG_ENT); Object.assign(m, { vis: 0, olas: [], at: null, nAt: 0, nCiclo: 0, tRoom: -9, conos: [], cruces: [], balas: [], vuela: [], st: 'vive', armTxt: 'Re-forming from the field', ev: 0 }); j2S(); return m; },
  reintento() { const r = m9Reintento([1, 0.66, 0.33]); if (r) { const m = G.jefe.m; m.at = null; m.balas = []; m.conos = []; m.sig = G.t + 2; m.st = 'vive'; m.vis = 1; } return r; } };
JEFES9.jefeHiggs = JEFES9.higgs;
// El bosón dibujado como lo que es: una burbuja del campo dorado que tiembla, con un núcleo caliente y chispas del campo que la rodean
function hgOrbe(S, x, y, z, s, k, t) {
  const c = S(pies(x, y, z + 1.9)), g = S(pies(x, y)), R = 30 * s, col = mezcla(M9_ORO, BLANCO, 0.15 + 0.5 * k);
  PIN.sombra(g[0], g[1], 34 * s, 11 * s, 0.45); PIN.mancha(g[0], g[1], 70 * s, 26 * s, M9_ORO, 0.35, 1.2);
  PIN.mancha(c[0], c[1], (120 + 50 * k) * s, (110 + 40 * k) * s, M9_ORO, 0.5 + 0.3 * k, 1.8); PIN.mancha(c[0], c[1], R * 1.15, R * 1.15, [1, 0.72, 0.22], 0.9, 0.5); PIN.mancha(c[0], c[1], R, R, col, 0.95, 0.35);
  PIN.mancha(c[0] - R * 0.3, c[1] - R * 0.35, R * 0.45, R * 0.4, BLANCO, 0.8, 1.2); PIN.mancha(c[0], c[1], R * 0.5, R * 0.5, BLANCO, 0.5 + 0.5 * k, 1);
  PIN.anilloVivo(c[0], c[1] + 0.5, R * 1.08, 1.6, [1, 0.95, 0.75], 0.9); PIN.anillo(c[0], c[1], R * (1.5 + 0.15 * Math.sin(t * 4)), 2, M9_ORO, 0.45, true);
  for (let j = 0; j < 3; j++) { const inc = 0.35 + j * 0.25, rot = j * 2.1; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + t * (1.5 + j * 0.6) * (j % 2 ? -1 : 1), ox = Math.cos(a) * R * 1.45, oy = Math.sin(a) * R * 1.45 * inc, rx = ox * Math.cos(rot) - oy * Math.sin(rot), ry = ox * Math.sin(rot) + oy * Math.cos(rot), del = Math.sin(a) > 0;
    PIN.punto(c[0] + rx - 1, c[1] + ry - 1, del ? [1, 0.95, 0.7] : M9_ORO, (del ? 0.95 : 0.35) * s, del ? 3 : 2); } }
  foco(c[0] + CX, c[1] + CY, (170 + 90 * k) * s, M9_ORO, 1.8 + 1.6 * k, 0.9); PIN.lente(c[0], c[1], 70 * s, (4 + 6 * k) * s);
}
// un sitio a los lados del físico, a seis o nueve metros, donde la radio y la barra no lo tapan
function hgSitio() { const J = G.J; let x = 0, y = 0; for (let n = 0; n < 14; n++) { const a = (azar() < 0.5 ? 0 : Math.PI) + ent(-0.6, 0.6), d = ent(6.5, 9); x = clamp(J.x + Math.cos(a) * d, -19, 19); y = clamp(J.y + Math.sin(a) * d * 0.7, -8.5, 6); if (Math.hypot(x - J.x, y - J.y) > 5.5) break; } return [x, y]; }
function hgOla(m, retraso) { m.olas.push({ x: m.x, y: m.y, t0: G.t + (retraso || 0), pasada: false }); }
function hgFase(m, f) {
  const t = G.t; m9PonFase(m, f, f === 2 ? 'FOUR LEPTONS' : 'TWO B QUARKS', f === 2 ? 'H → Z Z* → 4 leptons' : 'H → b b̄ and H → W W*'); m.tRoom = t; m.at = null; m.nAt = 0; m.sig = t + 1.8; m.st = 'va'; m.tSt = t; G.destello = Math.max(G.destello, 0.5); tiembla(6);
  m9Radio(f === 2 ? 'Now it decays to two Z bosons, four leptons. | Their four tracks add up to 125 GeV.' : 'Two b quarks, its most common decay. | They fly a little, then burst into jets.', 'souto');
}
// El cuerpo: deriva despacio a unos ocho metros de ti. Cada tres ataques se deshace en el campo y se condensa en otro sitio, con una onda de masa
function hgCuerpo(m, dt) {
  const t = G.t, J = G.J, B = G.jefe;
  if (m.st === 'va') { m.vis = 1 - m9Suave((t - m.tSt) / 0.5); if (azar() < dt * 30) j2Restos(m.x + ent(-1, 1), m.y + ent(-1, 1), 2.4, 2, { c0: [1, 0.95, 0.7], c1: M9_ORO, v0: 0.5, v1: 2, z0: -4, z1: -1, tam: 2, vida: 0.6 });
    if (t - m.tSt >= 0.5) { const p = hgSitio(); m.x = p[0]; m.y = p[1]; m.st = 'viene'; m.tSt = t; SON.carga(0.9, m.x, m.y); } return; }
  if (m.st === 'viene') { m.vis = m9Suave((t - m.tSt) / 0.9); if (t - m.tSt >= 0.9) { m.st = 'vive'; m.vis = 1; hgOla(m); if (B.fase === 3) hgOla(m, 0.9); G.parada = Math.max(G.parada, 0.05); tiembla(5); SON.gamma(m.x, m.y);
      efecto({ k: 'onda', x: m.x, y: m.y, z: 1.6, r0: 10, r1: 160, dur: 0.5, col: M9_ORO, gr: 3 }); j2Restos(m.x, m.y, 1.6, 20, { c0: BLANCO, c1: M9_ORO, v0: 3, v1: 9, z0: 2, z1: 8, tam: 2 }); m.sig = Math.max(m.sig || 0, t + 0.7); } return; }
  if (m.tx === undefined || t >= (m.tDeriva || 0) || Math.hypot(m.tx - J.x, m.ty - J.y) < 5) { const p = hgSitio(); m.tx = p[0]; m.ty = p[1]; m.tDeriva = t + 3.5; }
  const dx = m.tx - m.x, dy = m.ty - m.y, d = Math.hypot(dx, dy), v = m.at ? 0.5 : 2.2; if (d > 0.3) { m.x += dx / d * Math.min(d, v * dt); m.y += dy / d * Math.min(d, v * dt); }
}
function hgAtaque(m) {
  const B = G.jefe, f = B.fase, sec = HG_SEC[f - 1], k = sec[m.nAt % sec.length], J = G.J, t = G.t, aJ = Math.atan2(J.y - m.y, J.x - m.x), A = { k, t0: t, t1: t + HG_CARGA[k], x: m.x, y: m.y };
  m.nAt++; m.nCiclo++;
  if (k === 'gg') { A.ang = aJ + ent(-0.22, 0.22); if (f === 1 && m.nCiclo >= 2) { const q = j2Sitio(3, 6, 22, 10); A.bg = { x: q[0], y: q[1], ang: azar() * Math.PI }; } }
  if (k === 'zz') { const a = aJ + Math.PI / 2 + ent(-0.4, 0.4); A.zs = [0, Math.PI].map((s, i) => { const x = clamp(m.x + Math.cos(a + s) * 3.2, -LIM.x + 2, LIM.x - 2), y = clamp(m.y + Math.sin(a + s) * 3.2, LIM.y0 + 2, LIM.y1 - 2); return { x, y, star: i === 1, eje: Math.atan2(J.y - y, J.x - x) + ent(-0.3, 0.3) }; }); }
  if (k === 'bb') { A.ang = aJ + ent(-0.3, 0.3); A.bs = [0, Math.PI].map(s => ({ x: clamp(m.x + Math.cos(A.ang + s) * 2.6, -LIM.x + 2, LIM.x - 2), y: clamp(m.y + Math.sin(A.ang + s) * 2.6, LIM.y0 + 2, LIM.y1 - 2), ang: A.ang + s })); }
  if (k === 'ww') { const a = aJ + Math.PI / 2 + ent(-0.4, 0.4); A.ws = [0, Math.PI].map((s, i) => ({ ang: a + s, bx: clamp(m.x + Math.cos(a + s) * 5.5, -LIM.x + 2, LIM.x - 2), by: clamp(m.y + Math.sin(a + s) * 5.5, LIM.y0 + 2, LIM.y1 - 2), mas: i === 0 })); }
  m.at = A; SON.carga(HG_CARGA[k], m.x, m.y); SON.hazCarga && SON.hazCarga(HG_CARGA[k], m.x, m.y);
}
function hgBala(m, x, y, ang, v, col, dano) { m.balas.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, col, dano, r: 0.85, t0: G.t }); }
function hgDispara(m, A) {
  const J = G.J, t = G.t, x = m.x, y = m.y; A.x = x; A.y = y; A.tf = t; G.parada = Math.max(G.parada, 0.06); tiembla(6); G.destello = Math.max(G.destello, 0.35); m.tPop = t; SON.gamma(x, y);
  efecto({ k: 'onda', x, y, z: 1.4, r0: 10, r1: 160, dur: 0.5, col: M9_ORO, gr: 3 }); j2Restos(x, y, 1.6, 12, { c0: BLANCO, c1: M9_ORO, v0: 3, v1: 9, z0: 2, z1: 8, tam: 2 });
  if (A.k === 'gg') { A.rayos = [0, Math.PI].map(s => { const e = j2Muro(x, y, A.ang + s); return { x0: x, y0: y, x1: e[0], y1: e[1] }; }); for (const r of A.rayos) { j2Impacto(r.x1, r.y1, 1, 1.5, [1, 0.95, 0.7], false); j2Quema(r.x0, r.y0, r.x1, r.y1, M9_ORO, 0.8, 2.2); } texto(x, y + 4, 'H → γγ', [1, 0.95, 0.7]);
    if (A.bg) { const b = A.bg; b.rayos = [0, Math.PI].map(s => { const e = j2Muro(b.x, b.y, b.ang + s); return { x0: b.x, y0: b.y, x1: e[0], y1: e[1] }; }); for (const r of b.rayos) j2Quema(r.x0, r.y0, r.x1, r.y1, GRIS, 0.6, 1.4); if (!m.dijoFondo) { m.dijoFondo = true; m9Radio('The grey pair is background. Not every photon pair is a Higgs. Dodge it all the same.', 'varela'); } } }
  if (A.k === 'zz') { A.zs.forEach((z) => { j2Impacto(z.x, z.y, 0.6, 2.4, VIOL, false); efecto({ k: 'onda', x: z.x, y: z.y, z: 0.3, r0: 8, r1: 2.6 * M.PXM, dur: 0.35, col: [0.9, 0.75, 1], gr: 4 }); if (Math.hypot(J.x - z.x, J.y - z.y) < 2.5) danaJugador(18 * HG12.dano, z.x, z.y, VIOL, 'higgs');
      for (const s of [0, Math.PI]) hgBala(m, z.x, z.y, z.eje + s, 17, z.star ? M9_MU : M9_E, 12); });
    m.cuatro = { t0: t, x, y, bs: m.balas.slice(-4) }; texto(x, y + 4, 'Z → e⁺e⁻   Z* → μ⁺μ⁻', VIOL); SON.choque(x, y);
    if (m9Vivos() < 4) { const z = A.zs[1], n = engendra('muon', z.x, z.y, { x: z.x, y: z.y }, azar() < 0.5); if (!n.fantasma) { n.cd = ent(1.8, 2.6); n.hp = Math.min(n.hp, 40); } } }
  if (A.k === 'bb') { m.conos = []; for (const b of A.bs) { j2Impacto(b.x, b.y, 0.8, 2, NARANJA, true); m.conos.push({ x: b.x, y: b.y, ang: b.ang, ab: 0.34, L: 9, t0: t }); const p = pies(b.x, b.y, 1); chispas(p[0], p[1], 60, [1, 0.95, 0.7], NARANJA, 160, 520, Math.atan2(-Math.sin(b.ang) * M.SE, Math.cos(b.ang)), 0.34, 60, 0.7, 2);
      j2Restos(b.x, b.y, 0.8, 14, { ang: b.ang, abre: 0.34, c0: [1, 0.9, 0.6], c1: NARANJA, v0: 6, v1: 14, z0: 1, z1: 5, tam: 2 }); if (j2EnCono(J.x, J.y, b.x, b.y, b.ang, 0.34, 9, 0.6)) danaJugador(18 * HG12.dano, b.x, b.y, NARANJA, 'higgs'); m.cruces.push({ x: b.x, y: b.y, t0: t }); }
    m.cruces = m.cruces.slice(-6); texto(x, y + 4, 'H → b b̄. Two jets', NARANJA); SON.choque(x, y); if (!m.dijoB) { m.dijoB = true; m9Radio('A b hadron flies a few millimetres first. | That displaced vertex is how we tag a b jet.', 'varela'); } }
  if (A.k === 'ww') { texto(x, y + 4, 'H → W⁺ W⁻*', VIOL); SON.rayo && SON.rayo(x, y); }
}
function hgPasoAtaque(m, dt) {
  const A = m.at, t = G.t, J = G.J;
  if (!A.tf) { if (t >= A.t1) hgDispara(m, A); return; }
  const ed = t - A.tf;
  if (A.k === 'gg' && ed < 0.26) { if (!A.danado) for (const r of A.rayos) if (distSeg(J.x, J.y, r.x0, r.y0, r.x1, r.y1) < 0.85 && danaJugador(22 * HG12.dano, A.x, A.y, [1, 0.95, 0.7], 'higgs')) { A.danado = true; break; }
    if (A.bg && !A.bgd) for (const r of A.bg.rayos) if (distSeg(J.x, J.y, r.x0, r.y0, r.x1, r.y1) < 0.7 && danaJugador(14 * HG12.dano, A.bg.x, A.bg.y, GRIS, 'higgs')) { A.bgd = true; break; } }
  if (A.k === 'ww' && ed >= 0.45 && !A.wHecho) { A.wHecho = true;      // los dos W llegan y se deshacen: un leptón que viene a ti y un neutrino que se va sin dejar nada
    for (const w of A.ws) { j2Impacto(w.bx, w.by, 0.8, 2.2, VIOL, false); efecto({ k: 'onda', x: w.bx, y: w.by, z: 0.3, r0: 8, r1: 2.8 * M.PXM, dur: 0.4, col: [0.85, 0.7, 1], gr: 4 }); if (Math.hypot(J.x - w.bx, J.y - w.by) < 2.8) danaJugador(16 * HG12.dano, w.bx, w.by, VIOL, 'higgs');
      const a = Math.atan2(J.y - w.by, J.x - w.bx) + ent(-0.15, 0.15); hgBala(m, w.bx, w.by, a, 16, w.mas ? M9_E : M9_MU, 12); flecha(w.bx, w.by, a + Math.PI, null, false); }
    texto(A.x, A.y + 4, 'W → ℓ ν. The neutrino is missing energy', VIOL); }
  if (ed >= HG_DESP[A.k]) { m.at = null; m.sig = t + HG12.sig[G.jefe.fase - 1]; if (m.nAt % 3 === 0) { m.st = 'va'; m.tSt = t; } }
}
function hgPasoBalas(m, dt) {
  const J = G.J, t = G.t;
  for (const b of m.balas) { if (b.fin) continue; const x0 = b.x, y0 = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
    if (distSeg(J.x, J.y, x0, y0, b.x, b.y) < b.r && danaJugador(b.dano * HG12.dano, x0, y0, b.col, 'higgs')) { b.fin = t; j2Impacto(J.x, J.y, 0.8, 1, b.col, false); continue; }
    if (Math.abs(b.x) > LIM.x + 0.5 || b.y < LIM.y0 - 0.5 || b.y > LIM.y1 + 0.5 || t - b.t0 > 2.5) { b.fin = t; j2Impacto(clamp(b.x, -LIM.x, LIM.x), clamp(b.y, LIM.y0, LIM.y1), 0.6, 0.8, b.col, false); } }
  m.balas = m.balas.filter(b => !b.fin || t - b.fin < 0.3); m.conos = (m.conos || []).filter(c => t - c.t0 < 0.7);
}
M9.jefeHiggs = {
  paso(m, dt) {
    const J = G.J, B = G.jefe, t = G.t; m.jt += dt; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0;
    m.arm = m.e9 === 'vive' && m.vis > 0.5 ? 1 : 0; m9Armadura(m); jm1Tope(m, B);
    { const ev = Math.floor((1 - Math.max(0, m.hp) / B.hpMax) * 12); if (ev > (m.ev || 0)) { m.ev = ev; m.vuela.push({ t0: t, x: m.x, y: m.y }); } }      // adorno: lo que le quitas se ve volar a la gráfica de la barra
    if (m.e9 === 'entra') { m.x = 0; m.y = 1; m.vis = m.jt < 2.7 ? 0 : m9Suave((m.jt - 2.7) / 0.35);
      if (m.jt >= 2.7 && !m.pop) { m.pop = true; G.destello = 1; tiembla(10); G.parada = 0.12; SON.choque(m.x, m.y); SON.gamma(m.x, m.y); efecto({ k: 'onda', x: m.x, y: m.y, z: 1.6, r0: 10, r1: 360, dur: 0.9, col: M9_ORO, gr: 3 }); efecto({ k: 'onda', x: m.x, y: m.y, z: 1.6, r0: 10, r1: 200, dur: 0.6, col: BLANCO, gr: 3 }); j2Restos(m.x, m.y, 1.6, 40, { c0: BLANCO, c1: M9_ORO, v0: 4, v1: 12, z0: 3, z1: 10, tam: 2 }); }
      if (m.jt >= HG_ENT) { m9FinEntrada(m); m.sig = t + 1.2; hgOla(m); m9Radio('It couples to mass. The heavy W hits it hardest. | Gluons and photons only reach it through loops.', 'souto'); }
      m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { m.vis = m.jt < 1.1 ? 1 - 0.3 * m9Suave(m.jt / 1.1) : 0;
      if (m.jt >= 1.1 && !m.boom) { m.boom = true; G.destello = 1; tiembla(14); G.parada = 0.16; SON.choque(m.x, m.y); SON.gamma(m.x, m.y); SON.victoria && SON.victoria(); efecto({ k: 'onda', x: m.x, y: m.y, z: 1.6, r0: 10, r1: 520, dur: 1.2, col: M9_ORO, gr: 3 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 1.6, dur: 0.8, col: BLANCO, r: 260, fz: 3, lf: 1 }); j2Restos(m.x, m.y, 1.6, 60, { c0: BLANCO, c1: M9_ORO, v0: 4, v1: 14, z0: 4, z1: 14, tam: 3, brasa: 1, vida: 2.2 }); }
      if (m.boom && Math.floor(m.jt * 3) !== Math.floor((m.jt - dt) * 3) && m.jt < 3.2) { const q = j2Sitio(3, 11, 22, 10); j2Restos(q[0], q[1], 5, 34, { c0: [1, 1, 0.8], c1: M9_ORO, v0: 3, v1: 9, z0: 0, z1: 6, tam: 2, vida: 1.8, brasa: 1 }); efecto({ k: 'luz', x: q[0], y: q[1], z: 5, dur: 0.5, col: M9_ORO, r: 90, fz: 2.5, lf: 0.6 }); SON.gamma(q[0], q[1]); }
      if (m.jt > m.durMuere) m9Cierra(m, 'Higgs boson. Five sigma'); return; }
    hgPasoBalas(m, dt);
    // la onda del campo: lo que toca gana masa un momento. Con el dash se cruza sin notarla
    for (const o of m.olas) { const r = (t - o.t0) * HG_V, d = Math.hypot(J.x - o.x, J.y - o.y); if (r > 0 && !o.pasada && Math.abs(d - r) < 0.7) { o.pasada = true; if (J.dash <= 0) { J.masa9 = t + 1.6; SON.golpe && SON.golpe(J.x, J.y); tiembla(3); j2Restos(J.x, J.y, 0.2, 10, { c0: M9_ORO, c1: [0.4, 0.3, 0.1], v0: 1, v1: 4, z0: 1, z1: 3, tam: 2 });
        if (!m.dijoMasa) { m.dijoMasa = true; m9Radio('That ripple gave you mass. You are slow now. | Dash through the next one.', 'souto'); } } else texto(J.x, J.y + 2.6, 'Through the ripple', [0.8, 0.8, 0.7]); } }
    m.olas = m.olas.filter(o => (t - o.t0) * HG_V < 36);
    if (J.masa9 > t && J.dash <= 0) { J.vx *= 0.86; J.vy *= 0.86; }
    if (B.fase === 1 && m.hp <= B.hpMax * 0.66) hgFase(m, 2); else if (B.fase === 2 && m.hp <= B.hpMax * 0.33) hgFase(m, 3);
    if (m.hp <= 0) { m.hp = 0; m9Muere(m, 3.6); m.at = null; m.balas = []; m.vis = 1; m9Rotulo('FIVE SIGMA', 'A discovery. CERN, 4 July 2012'); m9Radio('Five sigma. A new boson at 125 GeV. | CERN, the fourth of July, 2012.', 'varela'); return; }
    hgCuerpo(m, dt);
    if (m.st === 'vive' && !m.at && t >= (m.sig || 0)) hgAtaque(m);
    if (m.at) hgPasoAtaque(m, dt);
    if (m.vis > 0.6) { const dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01; if (d < 1.9 && danaJugador(10 * HG12.dano, m.x, m.y, M9_ORO, 'higgs')) { J.vx += dx / d * 10; J.vy += dy / d * 10; } m.esp = dx < 0; }
    m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive' && m.vis > 0.5; },
  transforma(m, s) { jm1GolpeW(m, s, 28, 'the W couples to the Higgs directly'); efecto({ k: 'onda', x: m.x, y: m.y, z: 1.8, r0: 10, r1: 90, dur: 0.4, col: VIOL, gr: 3 }); SON.cambia(m.x, m.y); return true; },
  botNo(m) { return m.e9 !== 'vive' || m.vis < 0.6; },
  botArma(m, d, alG, pol) { return pol.sinW ? (d < alG ? 1 : 0) : (d < alG * 0.8 ? 1 : 2); },
  botMueve(m, J, huye, huyeRecta) { const A = m.at, t = G.t; let mx = 0, my = 0; huye(m.x, m.y, 4.5, 4, false);
    if (A) { const k = (t - A.t0) / (A.t1 - A.t0), ya = !A.tf && k > 0.5 || A.tf;
      if (A.k === 'gg' && (!A.tf || t - A.tf < 0.3)) { for (const s of [0, Math.PI]) { const e = j2Muro(A.x, A.y, A.ang + s); huyeRecta(A.x, A.y, e[0], e[1], 2.2, 7, ya); } if (A.bg) for (const s of [0, Math.PI]) { const e = j2Muro(A.bg.x, A.bg.y, A.bg.ang + s); huyeRecta(A.bg.x, A.bg.y, e[0], e[1], 2, 6, ya); } }
      if (A.k === 'zz' && !A.tf) for (const z of A.zs) { huye(z.x, z.y, 4, 6, ya); for (const s of [0, Math.PI]) huyeRecta(z.x, z.y, z.x + Math.cos(z.eje + s) * 12, z.y + Math.sin(z.eje + s) * 12, 1.6, 4, k > 0.7); }
      if (A.k === 'bb' && !A.tf) for (const b of A.bs) huyeRecta(b.x, b.y, b.x + Math.cos(b.ang) * 9, b.y + Math.sin(b.ang) * 9, 3, 6, ya);
      if (A.k === 'ww' && !A.wHecho) for (const w of A.ws) huye(w.bx, w.by, 3.8, 6, ya); }
    for (const b of m.balas) if (!b.fin) huyeRecta(b.x, b.y, b.x + b.vx * 0.6, b.y + b.vy * 0.6, 1.6, 6, true);
    for (const o of m.olas) { const r = (t - o.t0) * HG_V, d = Math.hypot(J.x - o.x, J.y - o.y); if (r > 0 && d - r > 0 && d - r < 1.6) huye(J.x + 0.01, J.y, 1, 0, true); }
    return [mx, my]; },
  dibuja(m, S, pon) {
    const t = G.t, s = m.vis || 0, A = m.at; if (s <= 0.02) return; const k = A && !A.tf ? clamp((t - A.t0) / (A.t1 - A.t0), 0, 1) : m.e9 === 'muere' ? clamp(m.jt / 1.1, 0, 1) : 0;
    const pul = 1 + (0.05 + 0.12 * k) * Math.sin(t * (8 + 30 * k)) + (m.tPop && t - m.tPop < 0.2 ? 0.25 * (1 - (t - m.tPop) / 0.2) : 0), z = 0.9 + 0.25 * Math.sin(t * 1.7);
    hgOrbe(S, m.x, m.y, z, s * pul * (m.golpe > 0 ? 1.06 : 1), k, t);
    if (m.golpe > 0) { const c = S(pies(m.x, m.y, z + 1.9)); PIN.mancha(c[0], c[1], 40, 40, BLANCO, 0.5 * Math.min(1, m.golpe / 0.09), 1.3); }
  },
  mundoD(m, S, pon, dtR) {
    const t = G.t, e = m.e9, B = G.jefe, f = B ? B.fase : 1, J = G.J, A = m.at;
    // el campo de Higgs: un mar dorado que ondula y llena la sala. El bosón es una onda en él
    let u = 1, frente = 1e9, marea = -1; if (e === 'entra') { u = clamp(m.jt / 1.2, 0, 1); frente = m.jt * 26; } if (e === 'muere') { marea = Math.max(0, (m.jt - 1.1) * 18); }
    const hx = m.x, hy = m.y, amp = 0.5 + 1.5 * (m.vis || 0) + (A && !A.tf ? 1.5 : 0), base = f === 1 ? M9_ORO : f === 2 ? [1, 0.75, 0.6] : [1, 0.62, 0.25];
    for (let gx = -26; gx <= 26; gx += 1.75) for (let gy = -13.4; gy <= 13.4; gy += 1.75) { const r = Math.hypot(gx - hx, gy - hy); if (r > frente || r < marea) continue; let h = Math.sin(r * 0.9 - t * 5.5) * Math.exp(-r / 13) * amp; for (const o of m.olas || []) { const ro = (t - o.t0) * HG_V, dd = Math.hypot(gx - o.x, gy - o.y) - ro; if (ro > 0 && Math.abs(dd) < 2) h += 2.4 * (1 - Math.abs(dd) / 2) * Math.max(0, 1 - ro / 36); } if (h < 0.12) continue; const p = S(pies(gx, gy, 0.12 * h)), b = 0.15 + 0.35 * h;
      PIN.punto(p[0] - 1, p[1] - 1, mezcla(base, BLANCO, clamp(h * 0.3, 0, 0.7)), Math.min(1, b) * u, h > 0.9 ? 3 : 2); }
    const c0 = S(pies(0, 0)), osc = (e === 'muere' ? 0.42 * (1 - m9Suave((m.jt - 1.4) / 1.6)) : 0.42 * u); if (osc > 0.01) PIN.efecto(true, c0[0], c0[1], 900, 600, [0, 0, 0], osc, 0, 0.05);
    PIN.mancha(c0[0], c0[1], 560 * u, 300 * u, base, (marea >= 0 ? Math.max(0, 0.05 - marea * 0.002) : 0.05) * u, 1.2);
    if (marea >= 0) { const c = S(pies(m.x, m.y)); j2Frente(c, marea * M.PXM, M9_ORO, Math.max(0, 1 - marea / 40)); }
    // la entrada: el campo se arruga hacia el centro y sale una burbuja que deforma la luz
    if (e === 'entra') { const c = S(pies(0, 1, 1.6)); if (m.jt < 2.7) { for (let i = 0; i < 4; i++) { const r = ((1 - ((m.jt * 0.9 + i / 4) % 1)) * 300); PIN.anillo(c[0], c[1] + 30, r, 2, M9_ORO, 0.5 * (1 - r / 300) * u); }
        const b = m9Suave((m.jt - 1.2) / 1.5); if (b > 0) { PIN.lente(c[0], c[1], 30 + 60 * b, 8 * b); PIN.anilloVivo(c[0], c[1], 10 + 40 * b, 1.6, BLANCO, b); PIN.mancha(c[0], c[1], 30 + 50 * b, 30 + 50 * b, M9_ORO, 0.6 * b, 1.4); foco(c[0] + CX, c[1] + CY, 100 + 120 * b, M9_ORO, 2 * b, 0.8 * b);
          for (let i = 0; i < 40; i++) { const a = i * 2.39996 + t * 2, rr = (1 - ((t * 0.8 + i * 0.137) % 1)) * 220, q = [c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr * 0.75]; PIN.punto(q[0], q[1], i % 3 ? M9_ORO : BLANCO, b * (rr / 220), 2); } } } }
    // se condensa en otro sitio: el campo se arruga hacia el punto nuevo
    if (m.st === 'viene' && e === 'vive') { const k = clamp((t - m.tSt) / 0.9, 0, 1), c = S(pies(m.x, m.y, 1.6)); for (let i = 0; i < 3; i++) { const r = (1 - ((k + i / 3) % 1)) * 160; PIN.anillo(c[0], c[1] + 20, r, 3, M9_ORO, 0.7 * (1 - r / 160)); } PIN.lente(c[0], c[1], 40 + 40 * k, 6 * k); j2Disco(S, m.x, m.y, 1.9, M9_ORO, k, 0.7); }
    // cada fase cambia la sala: cámaras de muones en la 2, el detector de trazas de silicio en la 3
    const rk = clamp((t - m.tRoom) / 1.4, 0, 1), c = S(pies(0, 0));
    if (m.tRoom > 0 && rk < 1) { j2Frente(c, rk * 34 * M.PXM, f === 2 ? VIOL : NARANJA, 1 - rk); }
    if (f >= 2 && e !== 'entra') { const al = (f === 2 ? 1 : 0.4) * Math.min(1, rk * 2); [9, 12.5, 16].forEach((r) => { PIN.anillo(c[0], c[1], r * M.PXM, 3, [0.35, 0.6, 1], 0.32 * al, true); PIN.anillo(c[0], c[1], r * M.PXM + 6, 1.5, VIOL, 0.18 * al); }); }
    if (f >= 3 && e !== 'entra') { const al = Math.min(1, rk * 2); for (let ri = 0; ri < 3; ri++) { const r = 3 + ri * 2.2, n = 6; for (let i = 0; i < n; i++) { const a0 = i * Math.PI / 3 + ri * 0.3 + t * 0.05, a1 = a0 + Math.PI / 3, p0 = S(pies(Math.cos(a0) * r, Math.sin(a0) * r)), p1 = S(pies(Math.cos(a1) * r, Math.sin(a1) * r)); fxBanda(p0[0], p0[1], p1[0], p1[1], 14, [1, 0.7, 0.3], 0.06 * al); } } }
    // las ondas de masa: un aro de campo con cuerpo que se abre desde cada Higgs que se condensa
    for (const o of m.olas || []) { const r = (t - o.t0) * HG_V; if (r <= 0) continue; const cc = S(pies(o.x, o.y)), R = r * M.PXM, al = Math.max(0, 1 - r / 36); j2Frente(cc, R, M9_ORO, al);
      if (azarV() < 0.5) { const a = azarV() * 6.283; j2Restos(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, 0.1, 1, { c0: [1, 0.95, 0.7], c1: M9_ORO, v0: 0.5, v1: 2, z0: 2, z1: 5, tam: 2, vida: 0.7 }); } }
    if (J.masa9 > t) { const p = S(pies(J.x, J.y)), k = clamp((J.masa9 - t) / 1.6, 0, 1); PIN.mancha(p[0], p[1] - 14, 34, 34, M9_ORO, 0.5 * k, 1.4); PIN.anillo(p[0], p[1], 16, 3, M9_ORO, 0.8 * k); ktxMundo('HEAVY', p[0] + 46, p[1] + 10, k); foco(p[0] + CX, p[1] + CY, 60, M9_ORO, 1.2 * k, 0.6);
      if (azarV() < 0.3) j2Restos(J.x + entV(-0.4, 0.4), J.y, 0.05, 1, { c0: [0.6, 0.5, 0.3], c1: [0.2, 0.18, 0.15], v0: 0.3, v1: 1.2, z0: 0.5, z1: 2, tam: 2, vida: 0.6 }); }
    // los vértices desplazados de los b: adorno que enseña cómo se etiqueta un b. No hay que pisarlos
    for (const v of m.cruces || []) { const k = 1 - (t - v.t0) / 2.6; if (k <= 0) continue; const p = S(pies(v.x, v.y)), late = 0.7 + 0.3 * Math.sin(t * 14); for (const [dx, dy] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) { PIN.linea(p[0], p[1], p[0] + dx * 18, p[1] + dy * 13, 10, J2_TINTA, 0.5 * k, 1); PIN.linea(p[0], p[1], p[0] + dx * 17, p[1] + dy * 12, 6, AMAR, late * k, 3); }
      PIN.mancha(p[0], p[1], 26, 18, AMAR, 0.5 * k, 1.5); ktxMundo('b TAG', p[0], p[1] - 26, k); }
    // avisos del ataque que se carga
    if (A && !A.tf) { const k = clamp((t - A.t0) / (A.t1 - A.t0), 0, 1);
      if (A.k === 'gg') { for (const s of [0, Math.PI]) { const e2 = j2Muro(m.x, m.y, A.ang + s); j2Banda(S, m.x + Math.cos(A.ang + s) * 1.2, m.y + Math.sin(A.ang + s) * 1.2, e2[0], e2[1], 1.7, BLANCO, k, 1); }
        if (A.bg) { const b = A.bg; for (const s of [0, Math.PI]) { const e2 = j2Muro(b.x, b.y, b.ang + s); j2Banda(S, b.x, b.y, e2[0], e2[1], 1.4, GRIS, k, 0.8); } const q = S(pies(b.x, b.y, 0.5)); PIN.mancha(q[0], q[1], 20, 20, GRIS, 0.5, 1.4); ktxMundo('BACKGROUND', q[0], q[1] - 24, 0.8); } }
      if (A.k === 'zz') for (const z of A.zs) { j2Disco(S, z.x, z.y, 2.5, VIOL, k, 1); const q = S(pies(z.x, z.y, 0.4)); ktxMundo(z.star ? 'Z*' : 'Z', q[0], q[1] - 6, 0.9); for (const s of [0, Math.PI]) j2Banda(S, z.x + Math.cos(z.eje + s) * 2.6, z.y + Math.sin(z.eje + s) * 2.6, z.x + Math.cos(z.eje + s) * 11, z.y + Math.sin(z.eje + s) * 11, 1.2, z.star ? M9_MU : M9_E, k, 0.7); }
      if (A.k === 'bb') for (const b of A.bs) j2Cono(S, b.x, b.y, b.ang, 0.34, 9, NARANJA, k, 1);
      if (A.k === 'ww') for (const w of A.ws) { j2Banda(S, m.x, m.y, w.bx, w.by, 1.6, VIOL, k, 0.8); j2Disco(S, w.bx, w.by, 2.8, VIOL, k, 1); const q = S(pies(w.bx, w.by, 0.4)); ktxMundo(w.mas ? 'W⁺' : 'W⁻*', q[0], q[1] - 6, 0.9); } }
    // lo que pasa al deshacerse
    if (A && A.tf && A.k === 'gg') { const ed = t - A.tf, a = Math.max(0, 1 - ed / 0.32); if (a > 0) { for (const r of A.rayos) j2Rayo(S, r.x0, r.y0, r.x1, r.y1, 1.0, [1, 0.95, 0.7], 9 * (0.6 + 0.4 * a), a, true, r.x1); if (A.bg) for (const r of A.bg.rayos) j2Rayo(S, r.x0, r.y0, r.x1, r.y1, 1.0, GRIS, 6, a * 0.8, true, r.y1); } }
    if (A && A.tf && A.k === 'zz') { const u2 = clamp((t - A.tf) / 0.3, 0, 1); if (u2 < 1) A.zs.forEach((z) => { const p = S(pies(A.x + (z.x - A.x) * m9Suave(u2), A.y + (z.y - A.y) * m9Suave(u2), 1.2)); j2Cometa(S, A.x + (z.x - A.x) * m9Suave(u2), A.y + (z.y - A.y) * m9Suave(u2), 1.2, (z.x - A.x) * 3, (z.y - A.y) * 3, 50, 9, VIOL, 1 - u2 * 0.5); PIN.mancha(p[0], p[1], 12, 12, BLANCO, 1, 1.2); }); }
    if (A && A.tf && A.k === 'ww' && !A.wHecho) { const u2 = clamp((t - A.tf) / 0.45, 0, 1); for (const w of A.ws) j2Cometa(S, A.x + (w.bx - A.x) * u2, A.y + (w.by - A.y) * u2, 1.2, (w.bx - A.x) * 2.2, (w.by - A.y) * 2.2, 60, 10, VIOL, 1); }
    for (const cn of m.conos || []) j2Chorro(S, cn.x, cn.y, cn.ang, cn.ab, cn.L, t - cn.t0, cn.x * 7 + cn.y);
    for (const b of m.balas || []) { if (b.fin) { const k = 1 - (t - b.fin) / 0.3, p = S(pies(b.x, b.y, 0.9)); PIN.mancha(p[0], p[1], 26 * k, 26 * k, b.col, k, 1.3); continue; } j2Cometa(S, b.x, b.y, 0.9, b.vx, b.vy, 44, 6, b.col, 1); }
    // los cuatro leptones se reconstruyen: sus trazas vuelven al punto donde nació el Higgs y suman 125 GeV
    if (m.cuatro && t - m.cuatro.t0 > 0.35 && t - m.cuatro.t0 < 1.4) { const k = (t - m.cuatro.t0 - 0.35) / 1.05, b = S(pies(m.cuatro.x, m.cuatro.y, 0.3)); for (const q of m.cuatro.bs) { const a = S(pies(q.x, q.y, 0.3)); fxBanda(a[0], a[1], b[0], b[1], 5, q.col, 0.6 * (1 - k)); PIN.mancha(a[0], a[1], 14, 10, q.col, 0.7 * (1 - k), 1.3); } PIN.mancha(b[0], b[1], 40, 40, M9_ORO, 0.6 * (1 - k), 1.3); ktxMundo('m4ℓ = 125 GeV', b[0], b[1] - 34, 1 - k); }
  },
  barra(m, B) { B.yRadio = 102; const med = 6 * (1 - Math.max(0, m.hp) / B.hpMax), sig = Math.min(5, med * 5 / 6);
    return { n: 'HIGGS BOSON', cifra: '125 GeV · ' + sig.toFixed(1) + 'σ', col: '#ffd24a', colS: '#a07a10', titulo: 'HIGGS BOSON', sub: '125 GeV. It couples to mass',
      extra: (ctx, x, y, w) => hgGrafica(ctx, x, y, w, m, med) }; },
};
// La gráfica de la barra, de adorno: la masa de los pares que salen. El fondo cae suave y el bulto de 125 GeV crece según le quitas vida. Al final, cinco sigma.
function hgGrafica(ctx, x, y, w, m, med) {
  const bw = 176, bh = 50, bx = x + w - bw, t = G.t; hplaca(bx, y, bw, bh, '#ffd24a', { c: 3, relleno: 'rgba(24,18,6,0.88)' });
  const n = 26, x0 = bx + 10, y0 = y + bh - 12;
  for (let i = 0; i < n; i++) { const mm = 100 + i * 2.4, fondo = 26 * Math.exp(-(mm - 100) / 40), señal = med * 3.4 * Math.exp(-Math.pow((mm - 125) / 2.6, 2) / 2), h = Math.round((fondo + señal) * 0.95);
    ctx.fillStyle = '#5a4a24'; ctx.fillRect(x0 + i * 6, y0 - Math.round(fondo * 0.95), 5, Math.round(fondo * 0.95)); if (señal > 0.3) { ctx.fillStyle = '#ffd24a'; ctx.fillRect(x0 + i * 6, y0 - h, 5, h - Math.round(fondo * 0.95)); } }
  ctx.fillStyle = '#ffd24a'; ctx.fillRect(x0, y0, n * 6, 1); ptx('125 GeV', x0 + 10 * 6 + 2, y0 + 1, 12, '#ffe9a0', 'center'); ptx('mass of the pairs', bx + bw - 6, y + 4, 12, '#ffe9a0', 'right');
  for (const v of m.vuela) { const k = (t - v.t0) / 0.8; if (k < 0 || k > 1) continue; const a = j2Ui(v.x, v.y, 1.5), bx2 = x0 + 10.4 * 6, by2 = y0 - 20, e = k * k * (3 - 2 * k), px = a[0] + (bx2 - a[0]) * e, py = a[1] + (by2 - a[1]) * e - Math.sin(k * Math.PI) * 60;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(px) - 2, Math.round(py) - 2, 5, 5); ctx.fillStyle = 'rgba(255,210,74,0.6)'; ctx.fillRect(Math.round(px) - 4, Math.round(py) - 4, 9, 9); }
  m.vuela = m.vuela.filter(v => t - v.t0 < 1);
}
m9Ficha('jefeHiggs', { n: 'Higgs Boson', real: 'Higgs boson', fam: 'Scalar boson', carga: '0', masa: 133, masaTxt: '125 GeV, about 133 protons', comp: 'Nothing. It is elementary', quarks: [],
    vidaReal: '0.16 zeptoseconds', siente: 'It couples to mass', ataca: 'It decays as it fights. Photon beams, two Z bursts with four leptons, b jets and two W bosons.', truco: 'The W hits it hardest. Stay off the white corridors. Dash through the gold ripples.',
    datoJuega: false, dato: 'ATLAS and CMS announced it on 4 July 2012 in two photons and four leptons.', fid: 'Simplificada', fidTxt: 'The channels are real and b b̄ is the most common. A real Higgs lives far too short to be hit. Here it lingers so you can fight it.', cuadro: 'jefeHiggs_m0', aviso: '',
    fisica: 'It couples to mass. The heavy W touches it directly. Gluons and photons reach it only through loops of heavy particles.',
    practica: { que: ['A ripple in the field that gives mass to elementary particles.', 'Found in 2012 at 125 GeV.'], ataca: ['Two white corridors are photon beams. Violet discs are Z bosons.', 'Orange cones are b jets. Gold ripples make you heavy.'], mata: ['Wear its health down. The W hits it hardest.', 'The Gluon hits it fully, the Photon weakest.'], fuerza: 2, n: 1, jefe: true, quien: 'souto', sale: () => window.__saca('higgs') } },
  { sala: [['What it is here', 0, 'The boss of level 4. A bubble of the gold field that drifts eight metres from you. Every three attacks it melts back into the field and condenses somewhere else, sending out a ripple of mass.'], ['Phase one, two photons', 0, 'Two white corridors through it, then two fat photon beams to the walls. Later a grey background pair too.'], ['Phase two, four leptons', 0, 'Two violet discs burst, a Z and a Z*. Each throws a lepton pair down its coloured lanes. Their four tracks join back at 125 GeV.'], ['Phase three, b quarks and W bosons', 0, 'Two b quarks fly and burst into jets. A yellow cross marks each displaced vertex. Two W bosons fly out, burst and each throws a lepton at you.']],
    rompe: [['*It couples to mass', 0, 'The W is heavy and couples to it directly, so it hits hardest. Gluons reach it through a loop of top quarks, which is how the LHC makes most Higgs bosons.', 'Photons reach it through a loop of W bosons and top quarks. They hit weakest.']],
    real: [['What it is', 2, 'Spin zero, 125 GeV. It decays to b quarks 58 %, W pairs 21 %, two photons 0.2 %, four leptons about 0.01 %.'], ['Why a bump', 2, 'Most photon pairs are background. Only Higgs pairs add up to 125 GeV, so a bump rises above the smooth fall.'], ['Why b jets', 3, 'b hadrons live about 1.5 ps and fly millimetres before decaying. Silicon detectors see that displaced vertex.']],
    rigor: [['What is real', 0, 'The channels, the loops, the bump and the five sigma.'], ['What the game simplifies', 0, 'A real Higgs lives 1.6 × 10⁻²² s and cannot be hit. Here it lingers so you can fight it. The rare channels come as often as b b̄. The gold field is a picture of a field you cannot see.']] },
  { espin: '0', decae: 'b b̄, W W, two photons, four leptons', tam: 'A point', vida: '0.16 zs', observa: null });
