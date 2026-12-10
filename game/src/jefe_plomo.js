// Plomo 208, jefe del nivel 2.
// Arriba van las herramientas comunes de los jefes de Jefes 1 (prefijo j1), que usan también jefe_z.js, jefe_omega.js, jefe_higgs.js y jefe_uranio.js. No se tocan.
// Todo ataque tiene aviso con forma en el suelo, cuerpo con luz, impacto con parada, temblor, onda y trozos con física, y restos que se quedan un momento.
// El núcleo viejo de juego.js y dibuja.js no se toca. Sigue para el modo sin niveles y para los bots de bots.sh. Este es el tipo jefePlomo,
// que se registra como JEFES9.nucleo, el id que pide el nivel 2 en niveles.js. Abajo, el dibujo nuevo con ocho direcciones, la ficha ente2 y la pelea.

// ================= j1. HERRAMIENTAS COMUNES =================
const J1_G = 26;      // gravedad de juego para lo que vuela en arco, en metros por segundo al cuadrado. Licencia, la de verdad es 9,8 y aquí se vería flotar
function j1S() { return G.j1 || (G.j1 = { orbes: [], zonas: [], restos: [], trozos: [], ondas: [], emp: null, fin: 0 }); }
function j1Limpia(todo) { const s = j1S(); s.orbes.length = 0; s.zonas.length = 0; s.ondas.length = 0; s.emp = null; if (todo) { s.restos.length = 0; s.trozos.length = 0; } }
// Un orbe: algo con cuerpo que vuela. Puede ir recto, curvarse (w, en radianes por segundo, como una carga en un campo), encoger su giro (dw, una espiral que pierde energía)
// o ir en arco con gravedad (vz y g). tam es su radio en píxeles. Pega con dano si te pilla a su altura. cae() cuando toca el suelo, fin() cuando se acaba.
function j1Orbe(o) { const s = j1S(); Object.assign(o, { t0: G.t, hist: [], z: o.z === undefined ? 0.9 : o.z, vz: o.vz || 0, r: o.r || 0.7, dur: o.dur || 4, tam: o.tam || 6, col: o.col || BLANCO }); s.orbes.push(o); return o; }
// Un aviso con forma en el suelo. k: disco, banda, cuna, anillo o arco. t1 es cuando pega. pega(z) lo resuelve.
function j1Zona(z) { const s = j1S(); Object.assign(z, { t0: G.t, col: z.col || AMAR }); s.zonas.push(z); return z; }
function j1Resto(x, y, r, col, vida, k) { const s = j1S(); s.restos.push({ x, y, r, col, vida: vida || 3, k: k || 'crater', t0: G.t, sem: azar() * 100 }); if (s.restos.length > 26) s.restos.shift(); }
function j1Trozo(x, y, z, vx, vy, vz, col, tam, vida) { const s = j1S(); s.trozos.push({ x, y, z, vx, vy, vz, col, tam: tam || 4, vida: vida || 2.4, t0: G.t, gira: azar() * 6 }); if (s.trozos.length > 70) s.trozos.shift(); }
function j1Trozos(x, y, z, n, v, cols, tam, vida) { for (let i = 0; i < n; i++) { const a = azar() * 6.283, s = v * ent(0.4, 1); j1Trozo(x, y, z, Math.cos(a) * s, Math.sin(a) * s, ent(4, 9), cols[i % cols.length], tam * ent(0.7, 1.2), vida); } }
// Una onda gruesa que se abre. Si lleva dano, pega una vez a quien esté en su frente (entre r - ancho y r). arco limita el frente a un abanico.
function j1Onda(o) { const s = j1S(); Object.assign(o, { t0: G.t, ancho: o.ancho || 1.2, gr: o.gr || 10, col: o.col || BLANCO }); s.ondas.push(o); return o; }
function j1Empuja(vx, vy, dur) { j1S().emp = { vx, vy, t0: G.t, dur: dur || 0.35 }; }
// El golpe con peso. Parada de unos fotogramas, temblor medido, destello, onda gruesa, chispas con gravedad y un cráter que se queda.
function j1Impacto(x, y, col, f, sinCrater) {
  f = f === undefined ? 1 : f; G.parada = Math.max(G.parada, 0.035 + 0.05 * f); tiembla(3 + 6 * f); G.destello = Math.max(G.destello, 0.15 + 0.3 * f);
  const p = pies(x, y, 0.4); chispas(p[0], p[1], Math.round(14 + 26 * f), BLANCO, col, 60, 220 + 200 * f, -Math.PI / 2, 1.5, 420, 0.5 + 0.3 * f, 2);
  j1Onda({ x, y, r0: 0.4, r1: 2.5 + 3 * f, dur: 0.45, col, gr: 4 + 6 * f, lente: 4 + 6 * f }); efecto({ k: 'luz', x, y, z: 1, dur: 0.35, col, r: 50 + 60 * f, fz: 2.5, lf: 1 });
  if (!sinCrater) j1Resto(x, y, 0.8 + 1.2 * f, col, 2.6 + 2 * f, 'crater');
}
function j1Paso(dt) {
  const s = j1S(), J = G.J, t = G.t;
  for (const o of s.orbes) {
    if (o.fin2) continue;
    if (o.dw) o.w = (o.w || 0) + o.dw * dt;
    if (o.w) { const c = Math.cos(o.w * dt), sn = Math.sin(o.w * dt), vx = o.vx * c - o.vy * sn; o.vy = o.vx * sn + o.vy * c; o.vx = vx; }
    if (o.frena) { const k = Math.max(0, 1 - o.frena * dt); o.vx *= k; o.vy *= k; }
    if (o.sigue && o.sigue > 0) { const dx = J.x - o.x, dy = J.y - o.y, d = Math.hypot(dx, dy) || 1, v = Math.hypot(o.vx, o.vy), k = Math.min(1, o.sigue * dt); o.vx += (dx / d * v - o.vx) * k; o.vy += (dy / d * v - o.vy) * k; }
    o.x += o.vx * dt; o.y += o.vy * dt; if (o.g) { o.vz -= o.g * dt; o.z += o.vz * dt; }
    if (!o.h0 || t - o.h0 > 0.025) { o.h0 = t; o.hist.push([o.x, o.y, o.z]); if (o.hist.length > (o.cola || 12)) o.hist.shift(); }
    if (o.paso) o.paso(o, dt);
    if (o.dano && !o.hecho && Math.abs(o.z - 0.9) < (o.g ? 1.3 : 2.2) && Math.hypot(J.x - o.x, J.y - o.y) < o.r) { if (danaJugador(o.dano, o.x, o.y, o.col, o.fuente)) { o.hecho = true; j1Impacto(J.x, J.y, o.col, 0.35, true); if (o.pega) o.pega(o); if (!o.atraviesa) { o.fin2 = t; continue; } } }
    if (o.g && o.z <= 0) { o.z = 0; o.fin2 = t; if (o.cae) o.cae(o); continue; }
    const fuera = Math.abs(o.x) > LIM.x + 2 || o.y < LIM.y0 - 2 || o.y > LIM.y1 + 2;
    if (fuera || t - o.t0 > o.dur) { o.fin2 = t; if (o.fin) o.fin(o, fuera); }
  }
  s.orbes = s.orbes.filter(o => !o.fin2 || t - o.fin2 < 0.25);
  for (const z of s.zonas) if (!z.hecho && t >= z.t1) { z.hecho = true; if (z.pega) z.pega(z); }
  s.zonas = s.zonas.filter(z => !z.fuera && t < z.t1 + (z.dura || 0.3));
  for (const o of s.ondas) { if (!o.dano || o.hecho) continue; const u = (t - o.t0) / o.dur; if (u > 1) continue; const r = o.r0 + (o.r1 - o.r0) * (1 - Math.pow(1 - u, 2)), dx = J.x - o.x, dy = J.y - o.y, d = Math.hypot(dx, dy);
    if (d < r + 0.3 && d > r - o.ancho - 0.3) { if (o.arco) { let da = Math.abs(Math.atan2(dy, dx) - o.ang) % 6.283; if (da > Math.PI) da = 6.283 - da; if (da > o.arco) continue; }
      if (danaJugador(o.dano, o.x, o.y, o.col, o.fuente)) { o.hecho = true; if (o.empuje) j1Empuja(dx / (d || 1) * o.empuje, dy / (d || 1) * o.empuje, 0.3); } } }
  s.ondas = s.ondas.filter(o => t - o.t0 < o.dur);
  s.restos = s.restos.filter(r => t - r.t0 < r.vida);
  for (const q of s.trozos) { q.vz -= J1_G * dt; q.z += q.vz * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.gira += dt * Math.hypot(q.vx, q.vy);
    if (q.z < 0) { q.z = 0; q.vz = Math.abs(q.vz) > 2 ? -q.vz * 0.42 : 0; q.vx *= 0.62; q.vy *= 0.62; }      // rebote que pierde energía y rozamiento con el suelo
    if (Math.abs(q.x) > LIM.x) { q.x = Math.sign(q.x) * LIM.x; q.vx *= -0.5; } if (q.y < LIM.y0 || q.y > LIM.y1) { q.y = clamp(q.y, LIM.y0, LIM.y1); q.vy *= -0.5; } }
  s.trozos = s.trozos.filter(q => t - q.t0 < q.vida);
  if (s.emp) { const u = (t - s.emp.t0) / s.emp.dur; if (u >= 1) s.emp = null; else { const k = 1 - u; J.x = clamp(J.x + s.emp.vx * k * dt, -LIM.x + 0.6, LIM.x - 0.6); J.y = clamp(J.y + s.emp.vy * k * dt, LIM.y0 + 0.6, LIM.y1 - 0.6); } }
}
// Una bola de luz con cuerpo que se pinta encima de los personajes. Es una línea de largo casi cero: núcleo blanco teñido y halo de su color.
// El halo es el resplandor de una línea de un píxel con mucho brillo, que sale del color puro. El núcleo es pequeño y caliente.
function j1Bola(x, y, r, col, al, brillo) { if (r < 0.5 || al <= 0.01) return; j1Banda(x, y, x + 0.02, y, r * (brillo === undefined ? 1 : Math.max(0.7, brillo * 0.5)), col, Math.min(2, 1.7 * al)); PIN.linea(x, y, x + 0.02, y, Math.max(1, r * 0.55), col, al * 0.85, 1.3); }
// Banda de luz de color puro y sin hilo en el centro: una línea de grosor casi cero con todo el brillo en el resplandor. R es el radio en píxeles
function j1Banda(x0, y0, x1, y1, R, col, al) { if (al <= 0.01 || R < 0.5) return; PIN.linea(x0, y0, x1, y1, 0.04, col, al, R / 0.04); }
// Un trazo grueso con borde oscuro, para los bordes de los avisos. 4 píxeles como poco.
// Un borde de color con cuerpo: banda de color puro, sin núcleo blanco. gr es su grosor en píxeles
function j1Borde(x0, y0, x1, y1, col, al, gr) { gr = gr || 4; j1Banda(x0, y0, x1, y1, gr * 0.9, col, Math.min(2.2, 1.9 * al)); j1Banda(x0, y0, x1, y1, gr * 2, col, 0.7 * al); }
function j1Fin(k) { return k > 0.8 && Math.floor(G.t * 18) % 2 ? 0.4 : 1; }
function j1Dibuja(S, pon) {
  const s = j1S(), t = G.t, PX = M.PXM, SE = M.SE;
  // restos en el suelo: cráteres oscuros con brasas que se apagan y quemaduras de luz
  for (const r of s.restos) { const u = (t - r.t0) / r.vida, k = 1 - u, p = S(pies(r.x, r.y)), R = r.r * PX;
    if (r.k === 'crater') { PIN.sombra(p[0], p[1], R, R * SE * 0.8, 0.55 * Math.min(1, k * 2)); PIN.mancha(p[0], p[1], R * 0.9, R * SE * 0.7, r.col, 0.45 * k * k, 1.5);
      for (let i = 0; i < 6; i++) { const a = h1(i, r.sem) * 6.283, rr = R * (0.3 + 0.6 * h1(i, r.sem + 2)); PIN.mancha(p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr * SE, 3 + 3 * h1(i, 5), 2.5, r.col, (0.5 + 0.5 * Math.sin(t * 9 + i * 2)) * k * 0.8, 1.2); } }
    else if (r.k === 'quema') { PIN.mancha(p[0], p[1], R, R * SE, r.col, 0.5 * k, 1.4); PIN.sombra(p[0], p[1], R * 0.8, R * SE * 0.6, 0.3 * k); }
    else if (r.k === 'brillo') { PIN.mancha(p[0], p[1], R, R * SE, r.col, 0.7 * k, 1.8); } }
  // avisos con forma
  for (const z of s.zonas) j1DibujaZona(z, S, t, PX, SE);
  // ondas gruesas, con lente si pesan
  for (const o of s.ondas) { const u = clamp((t - o.t0) / o.dur, 0, 1), k = 1 - u, r = o.r0 + (o.r1 - o.r0) * (1 - Math.pow(1 - u, 2)), p = S(pies(o.x, o.y, o.z || 0)), R = r * PX;
    if (o.arco) { const n = 14; let px = null, py = null; for (let i = 0; i <= n; i++) { const a = o.ang - o.arco + 2 * o.arco * i / n, q = S(pies(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, 0.4)), w = o.gr * (0.8 + 0.2 * Math.sin(i * 1.7 + t * 30)); if (px !== null) { j1Banda(px, py, q[0], q[1], w, o.col, 1.6 * k); j1Banda(px, py, q[0], q[1], w * 0.35, mezcla(o.col, BLANCO, 0.6), 1.4 * k); } PIN.mancha(q[0], q[1], o.gr * 2.5, o.gr * 1.6, o.col, 0.35 * k, 1.5); px = q[0]; py = q[1]; } const q = S(pies(o.x + Math.cos(o.ang) * r, o.y + Math.sin(o.ang) * r, 0.4)); PIN.lente(q[0], q[1], o.gr * 3, 6 * k); }
    else { PIN.anillo(p[0], p[1], R, o.gr, o.col, 0.8 * k); PIN.anillo(p[0], p[1], R * 0.93, o.gr * 0.4, BLANCO, 0.7 * k); PIN.anilloVivo(p[0], p[1], R * 1.02, Math.max(1, o.gr * 0.25), o.col, 0.5 * k); }
    if (o.lente) PIN.lente(p[0], p[1], Math.max(20, R * 1.2), o.lente * k); }
  // trozos con física: sombra en el suelo, cuerpo con luz y un brillo
  for (const q of s.trozos) { const u = (t - q.t0) / q.vida, al = u > 0.75 ? (1 - u) / 0.25 : 1, g = S(pies(q.x, q.y)), p = S(pies(q.x, q.y, q.z + 0.15)), T = q.tam;
    if (typeof q.col === 'string') { const pm = pies(q.x, q.y, q.z), e = T / 8 * (u > 0.85 ? (1 - u) / 0.15 : 1); pon({ f: q.col, mx: pm[0], my: pm[1], alto: 20, ex: e, ey: e, amb: AMB_S, rs: [T, T * 0.4], z: q.z, gx: q.x, gy: q.y, orden: pant(q.x, q.y)[1], refl: q.z < 0.1 }); continue; }
    if (s.trozos.indexOf(q) % 3 === 0) PIN.sombra(g[0], g[1] + 1, T * 1.2, T * 0.5, 0.55 * al / (1 + 0.2 * q.z)); j1Bola(p[0], p[1], T, q.col, 0.9 * al, 1.3); PIN.punto(p[0] - T * 0.35 + Math.cos(q.gira) * 0.6, p[1] - T * 0.45, BLANCO, 0.8 * al, 2); }
  // orbes: sombra, luz en el suelo, estela con volumen, cuerpo encima de todo y textura que se mueve
  for (const o of s.orbes) { const k = o.fin2 ? 1 - (t - o.fin2) / 0.25 : 1, T = o.tam * (o.fin2 ? 1 + 1.5 * (1 - k) : 1), g = S(pies(o.x, o.y)), p = S(pies(o.x, o.y, o.z)), h = Math.max(0, o.z), pm = pies(o.x, o.y, o.z);
    PIN.sombra(g[0], g[1] + 1, T * 1.3, T * 0.55, 0.5 * k / (1 + 0.2 * h)); PIN.mancha(g[0], g[1], T * 3.2, T * 1.5, o.col, 0.3 * k / (1 + 0.15 * h), 1.6);
    const n = o.hist.length; for (let i = 0; i < n; i++) { const q = S(pies(o.hist[i][0], o.hist[i][1], o.hist[i][2])), kk = (i + 1) / n; PIN.mancha(q[0], q[1], T * (0.5 + 0.9 * kk), T * (0.5 + 0.9 * kk), o.col, 0.32 * kk * k, 1.5); if (o.burbujas && i % 3 === 0) PIN.punto(q[0] + Math.sin(i * 3.1 + o.t0) * T, q[1] - (t - o.t0) * 6 % 8, BLANCO, 0.5 * kk, 2); }
    if (o.spr) { const e = T / 7; pon({ f: o.spr, mx: pm[0], my: pm[1], alto: 20, ex: e, ey: e, amb: AMB_S, rs: [T, T * 0.4], z: o.z, gx: o.x, gy: o.y, orden: pant(o.x, o.y)[1], tinte: o.fin2 ? [1, 1, 1, 1 - k] : null, alfa: k }); PIN.mancha(p[0], p[1] - T * 0.6, T * 2.6, T * 2.6, o.col, 0.45 * k, 1.6); foco(pm[0], pm[1], T * 4 + 8, o.col, 0.8 * k, 0.4 * k); continue; }
    j1Bola(p[0], p[1], T * 2.1, o.col, 0.42 * k, 2.8); j1Bola(p[0], p[1], T * 0.75, o.col, 0.95 * k, 1.6);
    for (let i = 0; i < 3; i++) { const a = t * (7 + i * 3) + i * 2.1 + o.t0, rr = T * 0.45; j1Bola(p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr * 0.8, T * 0.3, o.col2 || BLANCO, 0.6 * k, 1.2); }
    foco(pm[0], pm[1], T * 5 + 10, o.col, 1.3 * (o.luz || 1) * k, 0.6 * (o.luz || 1) * k);
    if (o.lente) PIN.lente(p[0], p[1], T * 4, o.lente * k);
    if (o.marca) ktxMundo(o.marca, p[0], p[1] - T - 12, 0.9 * k); }
}
function j1DibujaZona(z, S, t, PX, SE) {
  const k = clamp((t - z.t0) / (z.t1 - z.t0), 0, 1), late = 0.65 + 0.35 * Math.sin(t * 22), hecho = z.hecho, kh = hecho ? Math.max(0, 1 - (t - z.t1) / (z.dura || 0.3)) : 1, al = (hecho ? kh : (0.45 + 0.55 * k) * j1Fin(k)) * (z.al || 1), col = z.col;
  if (z.k === 'disco' && typeof fxZona === 'function') { const p = S(pies(z.x, z.y)), R = z.r * PX; if (hecho) { PIN.disco(p[0], p[1], R, col, 0.5 * kh); PIN.anillo(p[0], p[1], R, 5, col, kh); return; } fxZona(p[0], p[1], R, k, col, z.al || 1);
    PIN.anilloVivo(p[0], p[1], R + 3, 2.2, col, 0.6 * al); for (let i = 0; i < 4; i++) { const a = i * 1.571 + t * 1.5, x0 = p[0] + Math.cos(a) * R * 1.25, y0 = p[1] + Math.sin(a) * R * 1.25 * SE, x1 = p[0] + Math.cos(a) * R * 1.02, y1 = p[1] + Math.sin(a) * R * 1.02 * SE; j1Borde(x0, y0, x1, y1, col, al, 5); } return; }
  if (z.k === 'disco') { const p = S(pies(z.x, z.y)), R = z.r * PX;
    PIN.sombra(p[0], p[1], R * 1.1, R * SE * 1.1, 0.6 * al); PIN.disco(p[0], p[1], R, col, (0.14 + 0.12 * k) * al); PIN.disco(p[0], p[1], R * (hecho ? 1 : k), col, (hecho ? 0.7 : 0.22 + 0.2 * k) * al); PIN.mancha(p[0], p[1], R * k, R * SE * k, BLANCO, 0.12 * k * al, 1.2);
    PIN.anillo(p[0], p[1], R, 7, [0.02, 0.03, 0.08], 0.7 * al); PIN.anillo(p[0], p[1], R, 4, col, al * late); PIN.mancha(p[0], p[1], R * 1.2, R * SE * 1.2, col, 0.18 * al, 1.6);
    if (!hecho) for (let i = 0; i < 4; i++) { const a = i * 1.571 + t * 1.5, x0 = p[0] + Math.cos(a) * R * 1.18, y0 = p[1] + Math.sin(a) * R * 1.18 * SE, x1 = p[0] + Math.cos(a) * R * 0.86, y1 = p[1] + Math.sin(a) * R * 0.86 * SE; j1Borde(x0, y0, x1, y1, col, al, 4); } }
  else if (z.k === 'banda') { const c = Math.cos(z.ang), s = Math.sin(z.ang), nx = -s, ny = c, L = z.L, w = z.w, n = Math.max(2, Math.ceil(L / (w * 0.45)));
    for (let i = 0; i <= n; i++) { const d = L * i / n, q = S(pies(z.x + c * d, z.y + s * d)); if (i % 2 === 0) PIN.sombra(q[0], q[1], w * PX * 0.75, w * PX * 0.75 * SE, 0.3 * al); PIN.mancha(q[0], q[1], w * PX * 0.66, w * PX * 0.66 * SE, col, (d / L < k || hecho ? 0.32 : 0.12) * al, 1.2); }
    if (typeof fxRelleno === 'function') { const a0 = S(pies(z.x, z.y)), b0 = S(pies(z.x + c * L, z.y + s * L)), e0 = S(pies(z.x + nx * w / 2, z.y + ny * w / 2)), hw = Math.hypot(e0[0] - a0[0], e0[1] - a0[1]), kk = hecho ? 1 : Math.max(0.12, k), bk = [a0[0] + (b0[0] - a0[0]) * kk, a0[1] + (b0[1] - a0[1]) * kk];
      fxRelleno(a0[0], a0[1], b0[0], b0[1], hw, col, (hecho ? 0.5 : 0.16) * al, 0); fxRelleno(a0[0], a0[1], bk[0], bk[1], hw * 0.8, col, (hecho ? 0.6 : 0.3 + 0.2 * k) * al); }
    for (const sg of [-1, 1]) { const a = S(pies(z.x + nx * sg * w / 2, z.y + ny * sg * w / 2)), b = S(pies(z.x + nx * sg * w / 2 + c * L, z.y + ny * sg * w / 2 + s * L)); j1Borde(a[0], a[1], b[0], b[1], col, 0.7 * al * late, 5); }
    if (!hecho) for (let d = ((t * 7) % 3); d < L * Math.max(0.15, k); d += 3) { const pu = S(pies(z.x + c * (d + 1), z.y + s * (d + 1))); for (const sg of [-1, 1]) { const ba = S(pies(z.x + c * d + nx * sg * w * 0.32, z.y + s * d + ny * sg * w * 0.32)); j1Borde(ba[0], ba[1], pu[0], pu[1], col, 0.8 * al, 4); } } }
  else if (z.k === 'cuna') { const n = 8, L = z.L * (hecho ? 1 : Math.max(0.2, k)), o = S(pies(z.x, z.y));
    if (typeof fxConoRelleno === 'function') { const e = S(pies(z.x + Math.cos(z.ang) * z.L, z.y + Math.sin(z.ang) * z.L)), dx = e[0] - o[0], dy = e[1] - o[1], Ls = Math.hypot(dx, dy) || 1, ek = S(pies(z.x + Math.cos(z.ang) * L, z.y + Math.sin(z.ang) * L)), Lk = Math.hypot(ek[0] - o[0], ek[1] - o[1]); fxConoRelleno(o[0], o[1], dx / Ls, dy / Ls, Ls, z.ab, 0.3, col, (hecho ? 0.5 : 0.16) * al); fxConoRelleno(o[0], o[1], dx / Ls, dy / Ls, Lk, z.ab, 0.6, col, (hecho ? 0.55 : 0.25 + 0.2 * k) * al); }
    for (let i = 1; i <= n; i++) { const r = L * i / n, w = Math.tan(z.ab) * r * PX, q = S(pies(z.x + Math.cos(z.ang) * r, z.y + Math.sin(z.ang) * r)); if (i % 2) PIN.sombra(q[0], q[1], w * 1.2, w * 0.8, 0.3 * al); PIN.mancha(q[0], q[1], w * 1.2, w * 0.8, col, (hecho ? 0.5 : 0.24) * al, 1.2); }
    for (const sg of [-1, 1]) { const b = S(pies(z.x + Math.cos(z.ang + sg * z.ab) * z.L, z.y + Math.sin(z.ang + sg * z.ab) * z.L)); j1Borde(o[0], o[1], b[0], b[1], col, 0.45 * al * late, 6); }
    { const rk = z.L * (hecho ? 1 : m9Suave(k)); for (let i = 0; i < 6; i++) { const a0 = z.ang - z.ab + 2 * z.ab * i / 6, a1 = a0 + 2 * z.ab / 6, b0 = S(pies(z.x + Math.cos(a0) * rk, z.y + Math.sin(a0) * rk)), b1 = S(pies(z.x + Math.cos(a1) * rk, z.y + Math.sin(a1) * rk)); j1Borde(b0[0], b0[1], b1[0], b1[1], mezcla(col, BLANCO, 0.3), al, 7); } }
    for (let i = 0; i < 6; i++) { const a0 = z.ang - z.ab + 2 * z.ab * i / 6, a1 = a0 + 2 * z.ab / 6, b0 = S(pies(z.x + Math.cos(a0) * z.L, z.y + Math.sin(a0) * z.L)), b1 = S(pies(z.x + Math.cos(a1) * z.L, z.y + Math.sin(a1) * z.L)); j1Borde(b0[0], b0[1], b1[0], b1[1], col, al * late, 6); } }
  else if (z.k === 'anillo') { const p = S(pies(z.x, z.y)), R0 = z.r0 * PX, R1 = z.r1 * PX, Rm = (R0 + R1) / 2, gw = (R1 - R0) / 2;
    PIN.sombra(p[0], p[1], R1, R1 * SE, 0.25 * al); PIN.anillo(p[0], p[1], Rm, gw, col, (hecho ? 0.7 : 0.2 + 0.22 * k) * al); PIN.anillo(p[0], p[1], R0, 3, col, al * late, !hecho); PIN.anillo(p[0], p[1], R1, 3, col, al * late, !hecho); }
  else if (z.k === 'arco') { const P = z.pts, w = z.w * PX; for (let i = 0; i < P.length; i++) { const u = i / (P.length - 1); if (!hecho && u > Math.max(0.12, k)) break; const q = S(pies(P[i][0], P[i][1])); if (i % 3 === 0) PIN.sombra(q[0], q[1], w * 0.8, w * 0.8 * SE, 0.25 * al); PIN.mancha(q[0], q[1], w * 0.7, w * 0.7 * SE, col, 0.28 * al, 1.2);
      if (z.burbujas && (i + Math.floor(t * 8)) % 3 === 0) j1Bola(q[0] + Math.sin(i * 2.3) * w * 0.3, q[1] - ((t * 30 + i * 7) % 14), 2 + (i % 2), BLANCO, 0.55 * al, 1.3); }
    for (let i = 1; i < P.length; i++) { if (!hecho && (i / (P.length - 1)) > Math.max(0.12, k)) break; const a = S(pies(P[i - 1][0], P[i - 1][1])), b = S(pies(P[i][0], P[i][1])); j1Borde(a[0], a[1], b[0], b[1], col, 0.8 * al * late, w * 0.55); } }
}

// El bot de bots.js esquiva lo de j1 con esto. Lo llama cada M9[tipo].botMueve de mis jefes (enganche que ya existe en m9Mueve)
function j1BotMueve(J, huye, huyeRecta) {
  const s = j1S(), t = G.t; let mx = 0, my = 0;
  for (const z of s.zonas) { if (z.hecho) continue; const ya = t > z.t1 - 0.6;
    if (z.k === 'disco') huye(z.x, z.y, z.r + 0.9, 7, ya);
    else if (z.k === 'banda') huyeRecta(z.x, z.y, z.x + Math.cos(z.ang) * z.L, z.y + Math.sin(z.ang) * z.L, z.w / 2 + 1.1, 8, ya);
    else if (z.k === 'cuna') huyeRecta(z.x, z.y, z.x + Math.cos(z.ang) * z.L, z.y + Math.sin(z.ang) * z.L, 1.2 + z.L * Math.tan(z.ab) * 0.6, 6, ya);
    else if (z.k === 'arco') for (let i = 0; i < z.pts.length; i += 2) huye(z.pts[i][0], z.pts[i][1], z.w / 2 + 1, 4, ya);
    else if (z.k === 'anillo') { const dx = J.x - z.x, dy = J.y - z.y, d = Math.hypot(dx, dy) || 0.01; if (d > z.r0 - 0.7 && d < z.r1 + 0.7) { const sg = (d - z.r0) < (z.r1 - d) ? -1 : 1; mx += dx / d * sg * 6; my += dy / d * sg * 6; } } }
  for (const o of s.orbes) if (!o.fin2 && o.dano) huyeRecta(o.x, o.y, o.x + o.vx * 0.5, o.y + o.vy * 0.5, o.r + 1.2, 6, true);
  return [mx, my];
}

// ================= JEFE NIVEL 2. PLOMO 208 =================

// Un núcleo de plomo de verdad. 208 bolas, 82 protones naranjas y 126 neutrones grises, apiladas en capas. Por fuera hay más neutrones,
// que es la piel de neutrones que midió PREX. Dos cinturones dorados le dan la vuelta, uno por cada número mágico (82 y 126), las dos capas llenas.
// Se arrastra como una gota que vibra. Cuando carga se aplasta como una moneda, por la contracción de Lorentz, y su campo también.
// La pelea tiene tres fases. 1, la moneda. Embiste aplastado y solo deja ver su núcleo caliente al estrellarse. 2, se calienta y hierve neutrones
// (evaporación), plomo 208, 207, 206 y 205, y a veces te pasa rozando y su campo suelta un pulso de fotones. 3, el momento épico. Otro núcleo pasa
// rozando por el haz, el pulso de luz de su campo le arranca tres protones y el plomo brilla un instante en oro (ALICE, 2025). Después ese núcleo
// vuelve de frente, chocan y queda la sopa de quarks y gluones con forma de almendra. Muere al enfriarse a 155 MeV y congelarse en hadrones.
// A veces queda una gota de plasma que tarda en apagarse, el adelanto de La Gota Primordial del nivel 3.
// Este archivo tiene, después de las herramientas j1, el dibujo (plomoPinta, que usan la ficha y el horneado), la ficha ente2 y el jefe de la sala.

// ===================== cifras =====================
const PB15 = {
  R: 52, rn: 9.6, cinto: 1.24,          // radio de la bola de nucleones, radio de cada nucleón y radio de los cinturones, en texeles
  sinE: 0.3, cosE: 0.954,               // la cámara mira un poco desde arriba. Lo que se acerca baja en la pantalla
  anda: 1.3,                             // ciclo de arrastre de la vitrina, en segundos
  paso: 2.2,                             // metros por ciclo de arrastre en la sala (seis cuadros)
  ficha: 30,                             // la ficha mira 30 grados desde la cámara, se ven los dos ojos y los dos cinturones
  capas: [[112, 1, 40], [62, 0.71, 25], [26, 0.43, 13], [8, 0.16, 4]],      // nucleones, radio y protones de cada capa. Suman 208 y 82
};
const PB_TH = { 180: 0, 135: 44, 90: 64, 45: 136, 0: 180 };
const pbCl = (v, a, b) => Math.max(a, Math.min(b, v));
const pbSuave = (u) => { u = pbCl(u, 0, 1); return u * u * (3 - 2 * u); };
const pbMez = (a, b, k) => kitMezcla(a, b, pbCl(k, 0, 1));
const pbH = (s, k) => { const v = Math.sin(s * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const PB_PLANA = '#8080ff';
function pbNor(nx, ny) { const l = Math.hypot(nx, ny); if (l > 0.9) { nx *= 0.9 / l; ny *= 0.9 / l; } const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return kitHex((nx * 0.5 + 0.5) * 255, (ny * 0.5 + 0.5) * 255, (nz * 0.5 + 0.5) * 255); }

// ===================== los 208 nucleones =====================
// Cuatro capas de puntos repartidos en una esfera (espiral de Fibonacci). Los protones de cada capa se eligen con un azar fijo, así salen mezclados
// y siempre en el mismo sitio. La capa de fuera lleva 40 protones de 112, más neutrones que dentro, la piel de neutrones del plomo 208.
const PB_NUC = (() => { const out = []; let id = 0;
  PB15.capas.forEach(([n, r, np], L) => { const idx = []; for (let i = 0; i < n; i++) idx.push(i); idx.sort((a, b) => pbH(a + 1, L + 3) - pbH(b + 1, L + 3)); const pro = new Set(idx.slice(0, np));
    for (let i = 0; i < n; i++) { const h = 1 - 2 * (i + 0.5) / n, rr = Math.sqrt(1 - h * h), f = i * 2.39996 + L * 1.3; out.push({ i: id++, L, r, u: [rr * Math.cos(f), rr * Math.sin(f), h], p: pro.has(i), s: pbH(i, L), w: 3 + 4 * pbH(i, L + 7) }); } });
  return out; })();

// ===================== paletas =====================
// Cinco tonos por nucleón, de la sombra al filo con luz, y la junta oscura entre bola y bola. Protones del naranja de BIBLIA y neutrones de su gris.
function pbPaleta(base) { return { j: pbMez(base, '#0a0612', 0.78), t: [pbMez(base, '#140a1c', 0.6), pbMez(base, '#2a1428', 0.36), base, pbMez(base, '#fff2dc', 0.28), pbMez(base, '#fffaf0', 0.62)] }; }
const PB_PAL = {};
const pbPal = (k) => PB_PAL[k] || (PB_PAL[k] = pbPaleta({ p: BIBLIA.nucleon.p, n: BIBLIA.nucleon.n, op: '#ffc832', on: '#d9b45a', cp: '#ff9a40', cn: '#c4a78c', hot: '#ffd060' }[k]));
const PB_ORO = ['#7a4a08', '#c88a10', '#ffd24a', '#fff0a0', '#fffde8'];      // los cinturones
const PB_LUZ = (() => { const l = Math.hypot(-0.55, -0.62, 0.56); return [-0.55 / l, -0.62 / l, 0.56 / l]; })();      // luz arriba a la izquierda y hacia la cámara

// ===================== la pose =====================
// Todo sale del estado y del tiempo. P lleva la vista, las deformaciones y lo que se enciende
function pbParams(e, te, u, o) {
  o = o || {}; const t = o.t !== undefined ? o.t : te;
  const P = { th: o.vista !== undefined ? (PB_TH[o.vista] !== undefined ? PB_TH[o.vista] : 180 - o.vista) : PB15.ficha, t, ox: 0, oy: 0, kd: 1, ka: 1, kh: 1, cizalla: 0, pera: 0, bob: 0,
    plano: o.plano || 0, abre: o.abre || 0, lanza: o.lanza || 0, oro: o.oro || 0, calor: o.calor || 0, ojo: 'normal', mira: 0, boca: 0, giro: 1, temb: 0, flash: 0, morado: 0, rayo: -1, funde: 0, congela: 0, tres: 0, ripple: 0, rot: 0, campo: 0 };
  const anda = (f, k) => { const a = f * 6.2832, s = Math.sin(a); k = k === undefined ? 1 : k; P.kd = 1 + 0.085 * s * k; P.kh = 1 - 0.06 * s * k; P.ka = 1 + 0.025 * s * k; P.cizalla = 0.11 * Math.sin(a + 0.9) * k; P.pera = 0.07 * Math.sin(2 * a) * k; P.bob = Math.abs(Math.sin(a)) * 1.6 * k; };
  if (e === 'nace') { const v = pbCl(u / 0.4, 0, 1), w = pbCl((u - 0.4) / 0.6, 0, 1); P.ox = -38 * (1 - pbSuave(v)); P.plano = u < 0.4 ? 1 : (1 - w) * Math.abs(Math.cos(w * 9)) * (1 - w); P.ojo = u < 0.55 ? 'cierra' : 'normal'; P.giro = 3; if (o.vista === undefined) P.th = 64 - 34 * w; }
  else if (e === 'avanza') anda((te / PB15.anda) % 1);
  else if (e === 'avisa') { const v = pbSuave(u / 0.8); if (o.vista === undefined) P.th = P.th + (64 - P.th) * v; P.plano = 0.32 * v; P.kh = 1 + 0.05 * v; P.ox = -5 * v; P.ojo = 'enfado'; P.boca = v; P.giro = 1 + 5 * v; P.temb = u > 0.6 ? 1 : 0; }
  else if (e === 'ataca') { if (o.vista === undefined) P.th = 64; const v = pbCl(u / 0.72, 0, 1), w = pbCl((u - 0.72) / 0.28, 0, 1); P.plano = o.plano !== undefined ? o.plano : u < 0.72 ? 1 : (1 - w) * Math.abs(Math.cos(w * 7)); P.ox = o.fijo ? 0 : -14 + 34 * v; P.ojo = 'enfado'; P.boca = 1; P.giro = 6; P.campo = o.fijo ? 0 : (u < 0.72 ? 1 : 0); if (!o.fijo && u >= 0.72) { P.ka = 1 + 0.12 * (1 - w); P.flash = 1 - w; } }
  else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.6); P.flash = k; P.ox = -Math.round(4 * k); P.ka = 1 + 0.05 * k; P.kh = 1 - 0.05 * k; P.ojo = 'duele'; }
  else if (e === 'atraviesa') { P.ripple = 2 * (1 - u); P.ojo = u < 0.5 ? 'sorpresa' : 'normal'; }
  else if (e === 'cortado') { const k = 1 - 0.5 * u; P.rot = Math.sin(te * 9) * 0.07 * k; P.ox = Math.round(Math.sin(te * 6) * 2 * k); P.ojo = 'mareo'; P.giro = 0.3; anda((te * 1.6) % 1, 0.6); }
  else if (e === 'transforma') { P.morado = Math.sin(pbCl(u / 0.8, 0, 1) * Math.PI); P.cambia = pbCl((u - 0.35) / 0.3, 0, 1); P.ojo = u > 0.25 && u < 0.8 ? 'sorpresa' : 'normal'; }
  else if (e === 'muere') {      // la muerte de la pelea entera en un bucle. El fotón que pasa rozando, tres protones fuera y oro, la sopa y la congelación en hadrones
    P.rayo = pbCl(u / 0.16, 0, 1); P.tres = pbCl((u - 0.1) / 0.3, 0, 1); P.oro = u < 0.12 ? 0 : u < 0.42 ? pbCl((u - 0.12) / 0.06, 0, 1) : Math.max(0, 1 - (u - 0.42) / 0.1);
    P.funde = pbCl((u - 0.42) / 0.22, 0, 1); P.congela = pbCl((u - 0.66) / 0.34, 0, 1); P.ojo = u < 0.42 ? 'sorpresa' : 'cierra'; P.giro = 3; }
  else if (e === 'pose') { const a = (te / 2.2) * 6.2832; P.kh = 1 + 0.018 * Math.sin(a); P.ka = 1 - 0.01 * Math.sin(a); P.bob = 0.8 * Math.sin(a); P.mira = 0.7 * Math.sin(te * 0.7); P.ojo = (te % 3.2) > 3.05 ? 'cierra' : 'normal'; }
  if (o.abre) P.ojo = 'sorpresa'; if (o.lanza) { P.ojo = 'enfado'; P.boca = 0.5; } if (o.oro && e === 'pose') { P.ojo = 'sorpresa'; P.giro = 4; }
  return P;
}

// ===================== la vista =====================
// Tres ejes del cuerpo. a de lado (la x de la vista de frente), d hacia donde mira y h arriba. th es hacia dónde mira, en grados desde la cámara.
// La pantalla lleva la x a la derecha, la y hacia abajo y la z hacia quien mira. La cámara mira un poco desde arriba (sinE)
function pbVista(P) { const r = P.th * Math.PI / 180, co = Math.cos(r), si = Math.sin(r), E = PB15;
  const rot = (a, d, h) => { const X = a * co + d * si, Y = -a * si + d * co; return [X, -h * E.cosE + Y * E.sinE, Y * E.cosE + h * E.sinE]; };
  return { co, si, rot }; }
// La deformación del cuerpo en sus tres ejes. Aplastado por Lorentz en d, el arrastre y la cizalla, la pera del arrastre
function pbDeforma(P, a, d, h, R) {
  const k = 1 - 0.84 * P.plano; d *= P.kd * k; a *= P.ka; h *= P.kh * (1 - 0.3 * P.plano * Math.abs(Math.cos(P.th * Math.PI / 180)));      // de frente o de espaldas la moneda se ve desde arriba, algo más baja
  d += P.cizalla * h + P.pera * R * ((h / R) * (h / R) - 0.33);
  return [a, d, h];
}

// ===================== el dibujo =====================
// Una bola con su junta oscura, tres tonos y un brillo. k es el tono por la luz de la bola grande (0 a 3). En el pase de normales y de emisión, lo suyo
function pbBola(c, x, y, r, pal, k, P, n, emis) {
  const pase = P.pase; x = Math.round(x * 2) / 2; y = Math.round(y * 2) / 2;
  if (pase === 'nor') { c.fillStyle = pbNor(n[0], n[1]); c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); c.fillStyle = pbNor(n[0] * 0.5 - 0.22, n[1] * 0.5 - 0.24); c.beginPath(); c.arc(x - r * 0.2, y - r * 0.22, r * 0.55, 0, 6.2832); c.fill(); return; }
  if (pase === 'emis') { c.fillStyle = '#000000'; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); if (emis) { c.fillStyle = emis; c.beginPath(); c.arc(x - r * 0.1, y - r * 0.1, r * 0.78, 0, 6.2832); c.fill(); } return; }
  const T = pal.t; c.fillStyle = pal.j; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill();
  c.fillStyle = T[Math.max(0, k - 1)]; c.beginPath(); c.arc(x, y, r - 1.1, 0, 6.2832); c.fill();
  c.fillStyle = T[k]; c.beginPath(); c.arc(x - r * 0.13, y - r * 0.15, r * 0.8, 0, 6.2832); c.fill();
  c.fillStyle = T[Math.min(4, k + 1)]; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.33, r * 0.4, 0, 6.2832); c.fill();
  if (k >= 2) { c.fillStyle = T[4]; c.fillRect(Math.round(x - r * 0.48), Math.round(y - r * 0.52), 2, 2); }
}
// El tono de una bola según la normal de la bola grande en ese punto
const pbTono = (n) => { const l = n[0] * PB_LUZ[0] + n[1] * PB_LUZ[1] + n[2] * PB_LUZ[2]; return l < -0.12 ? 0 : l < 0.28 ? 1 : l < 0.66 ? 2 : 3; };
// La paleta de un nucleón según lo que pasa. Oro, calor, el neutrón que cambia y la sopa que se funde
function pbPalDe(q, P) {
  if (P.oro > 0.5) return pbPal(q.p ? 'op' : 'on');
  if (P.morado > 0 && q.i === PB_CAMBIA) return pbPal(P.cambia > 0.5 ? 'p' : 'n');
  if (P.calor > 0.5 && q.L === 0) return pbPal(q.p ? 'cp' : 'cn');
  return pbPal(q.p ? 'p' : 'n');
}
const PB_CAMBIA = (() => { let mej = null, v = -9; for (const q of PB_NUC) if (q.L === 0 && !q.p) { const s = q.u[1] * 0.8 + q.u[2] * 0.6 + 0.3 * q.u[0]; if (s > v) { v = s; mej = q.i; } } return mej; })();      // el neutrón que la W cambia, en la cara de arriba
// Los ojos. Dos óvalos blancos con pupila y una ceja gruesa de plomo. Se pintan solo si dan a la cámara
function pbOjos(c, Vw, P, R, hc, ox) {
  const pase = P.pase, cerrado = P.ojo === 'cierra' ? 0.12 : P.ojo === 'duele' ? 0.25 : P.ojo === 'mareo' ? 0.7 : 1;
  const sube = P.abre * 0.22;
  for (const s of [-1, 1]) {
    const u0 = [s * 0.32, 0.94, 0.1 + sube], l = Math.hypot(u0[0], u0[1], u0[2]), u = [u0[0] / l, u0[1] / l, u0[2] / l], q = pbDeforma(P, u[0] * (R + 4), u[1] * (R + 4), u[2] * (R + 4), R), S = Vw.rot(q[0], q[1], q[2]), n = Vw.rot(u[0], u[1], u[2]);
    if (n[2] < 0.12) continue; const ve = pbCl((n[2] - 0.12) / 0.45, 0.3, 1), x = ox + S[0], y = -hc + S[1], w = Math.max(4, Math.round(13 * ve)), H0 = 15, h = Math.max(2, Math.round(H0 * cerrado)), X = Math.round(x - w / 2), Y = Math.round(y - H0 / 2 + (H0 - h) / 2);
    if (pase === 'nor') { c.fillStyle = PB_PLANA; c.fillRect(X - 2, Y - 2, w + 4, h + 4); continue; }
    if (pase === 'emis') { c.fillStyle = '#000000'; c.fillRect(X - 2, Y - 2, w + 4, h + 4); if (h > 4) { c.fillStyle = '#ffffff'; c.fillRect(X + 2, Y + 2, 2, 2); } continue; }
    // la cuenca oscura, el blanco con su sombra abajo, la pupila grande con su brillo
    const ov = (x0, y0, ww, hh, col) => { c.fillStyle = col; const cr = Math.min(3, Math.floor(Math.min(ww, hh) / 3)); for (let r = 0; r < hh; r++) { const e = r < cr ? cr - r : r >= hh - cr ? r - (hh - cr - 1) : 0; c.fillRect(x0 + e, y0 + r, ww - 2 * e, 1); } };
    ov(X - 2, Y - 2, w + 4, h + 4, '#0c0814'); ov(X, Y, w, h, '#f6f2e8'); if (h > 5) { c.fillStyle = '#c4bcd6'; c.fillRect(X + 2, Y + h - 2, w - 4, 1); c.fillRect(X + 1, Y + h - 3, w - 2, 1); }
    if (h > 4) { const mx = P.ojo === 'mareo' ? Math.round(Math.sin(P.t * 9 + s) * 2) : Math.round((P.mira + s * 0.12) * 2.5), pw = Math.max(3, Math.round(w * 0.5)), ph = P.ojo === 'sorpresa' ? 5 : 7, px = Math.round(x - pw / 2 + mx + (P.th > 20 ? 1 : 0)), py = Math.round(Y + h / 2 - ph / 2 + 1);
      c.fillStyle = '#0a0612'; c.fillRect(px, py, pw, ph); c.fillStyle = '#ffffff'; c.fillRect(px, py, 2, 2); }
    // la ceja. Gruesa, de plomo oscuro. Baja hacia dentro si se enfada, sube si se sorprende
    const cj = P.ojo === 'enfado' ? 4 : P.ojo === 'sorpresa' ? -3 : P.ojo === 'duele' ? 2 : 1;
    c.fillStyle = '#16141f'; for (let i = 0; i < w + 6; i++) { const fx = (i - (w + 6) / 2) / ((w + 6) / 2), dy = Math.round(-cj * fx * s * 0.6 + (P.ojo === 'sorpresa' ? -2 : 0)); c.fillRect(X - 3 + i, Y - 7 + dy, 1, 4); }
  }
  // la boca. Una raja ancha y oscura cuando ruge
  if (P.boca > 0.1 && pase === 'color') { const u0 = [0, 0.96, -0.26 + sube], q = pbDeforma(P, 0, (R + 2) * u0[1], (R + 2) * u0[2], R), S = Vw.rot(q[0], q[1], q[2]), n = Vw.rot(0, 0.96, -0.26);
    if (n[2] > 0.3) { const w = Math.round(16 * pbCl(n[2], 0.4, 1)), h = Math.max(2, Math.round(5 * P.boca)), X = Math.round(ox + S[0] - w / 2), Y = Math.round(-hc + S[1]); c.fillStyle = '#120c18'; c.fillRect(X - 1, Y - 1, w + 2, h + 2); c.fillStyle = '#3a0a10'; c.fillRect(X, Y, w, h); c.fillStyle = '#e8e0d0'; for (let i = 1; i < w - 1; i += 3) c.fillRect(X + i, Y, 2, 1); } }
}
// Los dos cinturones mágicos. Uno ladeado hacia delante y otro hacia el costado. Llevan cuentas de luz que giran, las capas cerradas.
// Devuelve los trozos con su z para meterlos entre las bolas, los de atrás antes y los de delante después
function pbCintos(Vw, P, R, hc, ox) {
  const out = [], n = 48, belts = [[0.43, 0.09, 0], [-0.43, 0, -0.1]];      // altura de cada cinturón y su inclinación
  belts.forEach(([hb, ta, td], k) => { const giro = P.t * (k ? -1.1 : 1.3) * P.giro, h0 = hb * R, Rr = Math.sqrt(1 - hb * hb) * R + PB15.rn + 8;
    let prev = null; for (let i = 0; i <= n; i++) { const th = i / n * 6.2832, ca = Math.cos(th), sa = Math.sin(th);
      let a = Rr * ca, d = Rr * sa, h = h0 + Rr * (sa * Math.sin(ta) + ca * Math.sin(td)); const q = pbDeforma(P, a, d, h, R), S = Vw.rot(q[0], q[1], q[2]), p = [ox + S[0], -hc + S[1], S[2]];
      if (prev) out.push({ z: (p[2] + prev[2]) / 2, k: 'cinto', a: prev, b: p, cara: S[2] >= 0 });
      prev = p; }
    for (let j = 0; j < 6; j++) { const th = giro + j * 1.0472, ca = Math.cos(th), sa = Math.sin(th), q = pbDeforma(P, Rr * ca, Rr * sa, h0 + Rr * (sa * Math.sin(ta) + ca * Math.sin(td)), R), S = Vw.rot(q[0], q[1], q[2]);
      out.push({ z: S[2] + 0.5, k: 'cuenta', p: [ox + S[0], -hc + S[1]], cara: S[2] >= 0 }); } });
  return out;
}
function pbCintoPinta(c, it, P) {
  const pase = P.pase, oro = P.oro;
  if (it.k === 'cinto') { const col = pase === 'nor' ? PB_PLANA : pase === 'emis' ? (oro > 0.5 ? '#c09030' : '#3a2808') : (it.cara ? (oro > 0.5 ? PB_ORO[3] : PB_ORO[2]) : PB_ORO[1]);
    c.lineCap = 'butt'; c.strokeStyle = pase === 'color' ? '#1a0e04' : col; c.lineWidth = 5.2; c.beginPath(); c.moveTo(it.a[0], it.a[1]); c.lineTo(it.b[0], it.b[1]); c.stroke();
    c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(it.a[0], it.a[1]); c.lineTo(it.b[0], it.b[1]); c.stroke();
    if (pase === 'color' && it.cara) { c.strokeStyle = oro > 0.5 ? PB_ORO[4] : PB_ORO[3]; c.lineWidth = 1; c.beginPath(); c.moveTo(it.a[0], it.a[1] - 1); c.lineTo(it.b[0], it.b[1] - 1); c.stroke(); } return; }
  const x = Math.round(it.p[0]), y = Math.round(it.p[1]); if (pase === 'nor') { c.fillStyle = PB_PLANA; c.fillRect(x - 2, y - 2, 4, 4); return; }
  c.fillStyle = pase === 'emis' ? (it.cara ? '#fff4c0' : '#806020') : '#1a0e04'; c.beginPath(); c.arc(x, y, 3.6, 0, 6.2832); c.fill(); c.fillStyle = pase === 'emis' ? (it.cara ? '#ffffff' : '#a07a30') : (it.cara ? PB_ORO[3] : PB_ORO[2]); c.beginPath(); c.arc(x, y, 2.4, 0, 6.2832); c.fill();
  if (pase === 'color' && it.cara) { c.fillStyle = '#ffffff'; c.fillRect(x - 2, y - 2, 2, 2); }
}

// El cuerpo entero. Las bolas ordenadas de lejos a cerca con los cinturones metidos en medio, el núcleo caliente si está abierto,
// el nucleón que hierve, los ojos, la boca y lo de la muerte
function pbCuerpo(c, P) {
  const R = PB15.R, rn = PB15.rn, Vw = pbVista(P), hc = (R + rn) * P.kh + P.bob + 1, ox = P.ox, pase = P.pase, t = P.t, funde = P.funde, cong = P.congela;
  if (cong >= 1) return;
  const items = [], inner = P.abre > 0.05 || funde > 0;
  for (const q of PB_NUC) { if (q.L >= 2 && !inner) continue; if (q.L === 1 && !inner && P.plano > 0.6) continue;
    let r = R * q.r, u = q.u, j = 0.9 * (1 + 2 * P.calor + 3 * funde);
    let a = u[0] * r + j * Math.sin(t * q.w + q.s * 6.28), d = u[1] * r + j * Math.sin(t * q.w * 1.13 + q.s * 9.1), h = u[2] * r + j * Math.sin(t * q.w * 0.87 + q.s * 4.7);
    let rad = rn * (q.L === 0 ? 1 : 0.92);
    if (P.abre > 0 && q.L === 0 && u[1] > 0.62) { const k = P.abre * (0.4 + 0.6 * (u[1] - 0.62) / 0.38), la = Math.hypot(u[0], u[2]) || 1; a += u[0] / la * 15 * k + u[0] * 6 * k; h += u[2] / la * 15 * k + u[2] * 6 * k; d -= 4 * k; rad *= 1 - 0.15 * k; }
    if (P.lanza > 0 && q.L === 0 && u[2] > 0.72) { h += 9 * P.lanza * (u[2] - 0.72) / 0.28; }
    if (P.tres > 0 && P.tres < 1 && q.L === 0 && q.p && PB_TRES.includes(q.i)) continue;      // los tres protones que se van los pinta pbTres
    if (funde > 0) { const k = pbSuave(funde), g = 1 - pbSuave(cong / 0.55); a *= (1 + 0.15 * k) * g; d *= (1 - 0.35 * k) * g; h *= (1 - 0.25 * k) * g; rad *= (1 + 0.5 * k) * g; if (rad < 1.5) continue; }
    const D = pbDeforma(P, a, d, h, R), S = Vw.rot(D[0], D[1], D[2]), n = Vw.rot(u[0], u[1], u[2]);
    items.push({ z: S[2] - (q.L ? 6 : 0), k: 'bola', q, x: ox + S[0], y: -hc + S[1], r: rad, n }); }
  if (funde < 0.2) for (const it of pbCintos(Vw, P, R, hc, ox)) items.push(it);
  if (P.abre > 0.05) { const S = Vw.rot(0, R * 0.52 * (1 - 0.84 * P.plano), 0); items.push({ z: S[2], k: 'nucleo', x: ox + S[0], y: -hc + S[1], r: R * 0.5 * pbSuave(P.abre) }); }
  items.sort((A, B) => A.z - B.z);
  for (const it of items) {
    if (it.k === 'cinto' || it.k === 'cuenta') { pbCintoPinta(c, it, P); continue; }
    if (it.k === 'nucleo') { pbNucleoCaliente(c, it, P); continue; }
    const q = it.q; let pal = pbPalDe(q, P), k = pbTono(it.n), emis = null;
    if (inner && q.L > 0) { pal = pbPal('hot'); k = Math.min(3, k + 1); emis = q.L >= 2 ? '#ffe080' : '#c07018'; }
    if (P.oro > 0.5) { const brillo = 0.5 + 0.5 * Math.sin(t * 5 - it.x * 0.12 + it.y * 0.08); if (brillo > 0.8) k = Math.min(3, k + 1); emis = brillo > 0.85 ? '#ffe9a0' : brillo > 0.6 ? '#6a4a10' : null; }
    if (P.calor > 0.5 && q.L === 0) emis = emis || (pbH(q.i, Math.floor(t * 3)) > 0.8 ? '#5a2006' : null);
    if (P.morado > 0 && q.i === PB_CAMBIA) emis = P.morado > 0.4 ? '#c080ff' : null;
    if (P.flash > 0.4) k = Math.min(3, k + 1);
    if (funde > 0) { pal = pbPal(funde > 0.5 ? 'cp' : 'hot'); emis = funde > 0.3 ? '#ff7018' : '#ffb040'; k = 2; }
    pbBola(c, it.x, it.y, it.r, pal, k, P, it.n, emis);
    if (P.morado > 0.2 && q.i === PB_CAMBIA && pase === 'color') { c.fillStyle = '#d0a0ff'; c.fillRect(Math.round(it.x - 2), Math.round(it.y - 2), 4, 4); }
  }
  if (funde < 0.5) pbOjos(c, Vw, P, R, hc, ox);
  if (funde > 0.3 && cong < 0.6 && pase !== 'nor') pbSopa(c, P, hc, ox);
  if (P.tres > 0 && P.tres < 1) pbTres(c, Vw, P, R, hc, ox);
  if (P.rayo >= 0 && P.rayo < 1) pbRayo(c, P, hc, ox);
  if (cong > 0) pbCongela(c, P, hc, ox);
  if (P.campo && pase === 'color') { for (let i = 0; i < 4; i++) { const y = -hc - 40 + i * 26 + ((t * 40) % 6), x = ox - 40 - (i % 2) * 10; c.fillStyle = '#5ab4ff'; c.fillRect(Math.round(x - 14), Math.round(y), 12, 2); } }
}
// El núcleo caliente que se ve cuando se abre. Tres discos de amarillo a blanco que laten
function pbNucleoCaliente(c, it, P) {
  const r = it.r, x = it.x, y = it.y, late = 0.92 + 0.08 * Math.sin(P.t * 14); if (r < 1) return;
  if (P.pase === 'nor') { c.fillStyle = PB_PLANA; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); return; }
  const cols = P.pase === 'emis' ? ['#a04808', '#ffb030', '#ffffff'] : ['#d0600c', '#ffc040', '#fff6d0'];
  cols.forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(x, y + i * 1.5, r * late * [1, 0.68, 0.34][i], 0, 6.2832); c.fill(); });
}
// La muerte de la vitrina. Los tres protones arrancados salen hacia arriba y hacia los lados
const PB_TRES = (() => { const v = PB_NUC.filter(q => q.L === 0 && q.p && q.u[2] > 0.2 && q.u[1] > 0).sort((a, b) => b.u[2] - a.u[2]); return [v[0].i, v[Math.floor(v.length / 2)].i, v[v.length - 1].i]; })();
function pbTres(c, Vw, P, R, hc, ox) { const k = pbSuave(P.tres);
  PB_TRES.forEach((id, j) => { const q = PB_NUC[id], dir = [q.u[0] + (j - 1) * 0.6, q.u[1] * 0.4, q.u[2] + 0.5], dist = R + 50 * k, S = Vw.rot(dir[0] * dist, dir[1] * dist, dir[2] * dist), x = ox + S[0], y = -hc + S[1] - 20 * Math.sin(k * Math.PI);
    pbBola(c, x, y, PB15.rn * (1 - 0.3 * k), pbPal('p'), 3, P, [0, -0.3, 0.9], '#ffb060'); }); }
// El fotón que pasa rozando. Una raya blanca y azul que cruza por encima
function pbRayo(c, P, hc, ox) { if (P.pase === 'nor') return; const k = P.rayo, x0 = -120 + 260 * k, y = -hc - PB15.R - 14;
  c.fillStyle = P.pase === 'emis' ? '#ffffff' : '#bfe4ff'; c.fillRect(Math.round(x0 - 40), Math.round(y), 40, 3); c.fillStyle = '#ffffff'; c.fillRect(Math.round(x0 - 12), Math.round(y - 1), 12, 5); }
// La congelación. La sopa se rompe en hadrones de colores que salen hacia fuera y se apagan. Rosa de pión, violeta de kaón, naranja de protón
function pbCongela(c, P, hc, ox) { const k = pbSuave(P.congela), n = 34;
  for (let i = 0; i < n; i++) { const a = i * 2.39996, v = 20 + 80 * pbH(i, 5), x = ox + Math.cos(a) * v * k, y = -hc + Math.sin(a) * v * 0.7 * k - 14 * k, tipo = i % 8 === 0 ? 2 : i % 5 === 0 ? 1 : 0, r = 5.5 - 3.5 * k;
    if (r < 2) continue; const col = ['#ff6aa8', '#b080ff', '#ff8a2a'][tipo];
    if (P.pase === 'nor') { c.fillStyle = PB_PLANA; } else if (P.pase === 'emis') { c.fillStyle = col; } else c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fill(); } }
// La sopa. Quarks y antiquarks sueltos de sus colores y algún gluon, nadando en la gota que se funde
function pbSopa(c, P, hc, ox) { const k = pbCl((P.funde - 0.3) / 0.4, 0, 1) * (1 - pbCl((P.congela - 0.2) / 0.4, 0, 1)), cols = [BIBLIA.color.R, BIBLIA.color.G, BIBLIA.color.B];
  for (let i = 0; i < 22; i++) { const a = i * 2.4 + P.t * (1 + pbH(i, 2)) * (i % 2 ? 1 : -1), rr = 44 * Math.sqrt(pbH(i, 4)) * k, x = Math.round(ox + Math.cos(a) * rr), y = Math.round(-hc + Math.sin(a) * rr * 0.75);
    if (P.pase === 'emis') { c.fillStyle = '#ffffff'; c.fillRect(x - 1, y - 1, 3, 3); continue; } c.fillStyle = '#1a0606'; c.fillRect(x - 2, y - 2, 5, 5); c.fillStyle = cols[i % 3]; c.fillRect(x - 1, y - 1, 3, 3);
    if (i % 2) { c.fillStyle = '#ffffff'; c.fillRect(x, y, 1, 1); } } }
// Lo que llama el kit. c en texeles con el pie en (0, 0)
function plomoPinta(c, e, te, caja, o) {
  o = o || {}; const P = pbParams(e, te, o.u, o); P.pase = o.pase || (o.extra && (o.extra.pase || (o.extra.extra && o.extra.extra.pase))) || 'color';
  if (P.rot) { c.save(); c.rotate(P.rot); }
  if (!P.ripple) pbCuerpo(c, P);
  else { const T = c.getTransform(), W = c.canvas.width, H = c.canvas.height, tmp = typeof document !== 'undefined' ? (PB15.tmp = PB15.tmp || document.createElement('canvas')) : null;
    if (!tmp) pbCuerpo(c, P); else { tmp.width = W; tmp.height = H; const q = tmp.getContext('2d'); q.setTransform(T); q.imageSmoothingEnabled = false; pbCuerpo(q, P);
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < H; y++) { const dx = Math.round(Math.sin(y * 0.4 - P.t * 30) * P.ripple); c.drawImage(tmp, 0, y, W, 1, dx, y, W, 1); } c.restore(); } }
  if (P.rot) c.restore();
}

// ===================== las ocho direcciones en la sala =====================
// Cinco vistas dibujadas con plomoPinta y horneadas con juego/ente_vistas.mjs. Las otras tres en espejo. Por vista, quieto 2, arrastre 6, carga 3
// (se encoge y empieza a aplanarse), moneda 3 (aplastado de 0,45 a 1), abierto 3 (el núcleo caliente), hervir 2 (un nucleón asoma arriba) y oro 2.
// La sopa de quarks y gluones, el campo aplastado y los golpes se pintan por código. Nombres pb15_v<vista>_<estado><i>, como pb15_v135_m3.
const PB_VISTAS = { pre: 'pb15', v: [0, 45, 90, 135, 180], lado: 90, n: { q: 2, m: 6, a: 3, p: 3, o: 3, l: 2, g: 2 },
  hornea(v, st, i) {
    if (st === 'q') return { e: 'pose', te: [0.4, 1.5][i] };
    if (st === 'm') return { e: 'avanza', te: i / 6 * PB15.anda };
    if (st === 'a') return { e: 'avisa', te: [0.25, 0.5, 0.78][i] };
    if (st === 'p') return { e: 'ataca', te: 0.3, extra: { plano: [0.45, 0.75, 1][i], fijo: true } };
    if (st === 'o') return { e: 'pose', te: [0.6, 1.2, 1.8][i], extra: { abre: [0.5, 1, 0.8][i] } };
    if (st === 'l') return { e: 'pose', te: [0.9, 1.6][i], extra: { lanza: [0.35, 1][i], calor: 1 } };
    if (st === 'g') return { e: 'pose', te: [0.5, 1.3][i], extra: { oro: 1 } };
    return null; } };

// ===================== la ficha =====================
const PLOMO_FICHA = {
  familia: 'nucleos', papel: 'jefe', nivel: 2,
  n: 'The Big One', real: 'Lead 208', simbolo: '²⁰⁸Pb',
  carga: 82, masaMeV: 193687, vidaS: Infinity, A: 208, nuc: [82, 126], espin: '0', quarks: [], sabor: null,
  clase: 'jefe', anti: false, gemelo: null, monstruo: 'nucleo', vistas: PB_VISTAS,
  vitrina: { pinta: plomoPinta, estados: ['nace', 'avanza', 'avisa', 'ataca', 'recibe', 'atraviesa', 'cortado', 'transforma', 'muere', 'pose'],
    dur: { nace: 1.4, avanza: 2.6, avisa: 0.9, ataca: 1.1, recibe: 0.5, atraviesa: 0.5, cortado: 0.8, transforma: 1.1, muere: 2.8, pose: 3.2 } },
  pruebas: {
    foton: { efecto: 'doble', linea: 'Strong. With 82 protons it has a lot of electric charge, a big target for the Photon. Light can even knock protons out of it.' },
    gluon: { efecto: 'doble', linea: 'Strong. The Gluon tears protons and neutrons off it, and each one walks away as a golem.' },
    w: { efecto: 'normal', linea: 'Normal. The W can turn a neutron inside into a proton, but lead 208 never decays.' },
    z: { efecto: 'poco', linea: 'Little damage. The Z barely moves 208 protons and neutrons.' },
  },
  decay: [], estableTxt: 'Stable. The heaviest nucleus that never decays.',
  ficha: {
    lema: 'A lead nucleus with every inner layer full, which makes it extra stable.',
    que: 'A lead nucleus. Its 82 protons and 126 neutrons fill every layer inside it, which makes it very stable. At CERN lead nuclei are sped up to almost the speed of light.',
    dato: 'In 2025 CERN reported that light from a passing nucleus can knock three protons out of lead. A nucleus with three fewer protons is gold.',
    masaComp: '206 protons',
    beat: { foton: 'Strong', gluon: 'Strong', w: 'Normal', z: 'Weak' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE ²⁰⁸Pb 39. NIGHT 2. HALL B.',
      vis: 'It came down the beam line flat as a coin and hit the wall. Then it swelled back into a ball of 208 lights.',
      varela: 'Lead 208. It weighs about 206 protons and holds 82 protons and 126 neutrons. Both are magic numbers, which means each set fills its layers completely. In 2025 the ALICE experiment reported lead turning into gold when a passing photon knocks out three protons.',
      souto: 'The Lead Nucleus. While it is closed almost nothing hurts it. Wait for it to crash into a wall, then hit it while it is open.',
      tu: (st) => (st.medidos ? 'Broken ' + st.medidos + (st.medidos === 1 ? ' time.' : ' times.') + ' It went to gold before it melted.' : 'Not broken yet.') + ' Seen ' + (st.vistos || 0) + (st.vistos === 1 ? ' time.' : ' times.'),
      frag: { n: 39, arco: 1, noche: 2, sala: 'B', txt: 'Night 2. Every creature I measure vanishes from the hall and turns up on the disk an instant later. Varela wrote it across the page in capitals. THE MACHINE KEEPS WHAT IT MEASURES.' },
    },
    physics: [
      ['What it is', 'A lead nucleus. 82 protons and 126 neutrons, held by the strong force. It weighs less than its 208 pieces would on their own. The missing mass became the energy that holds it together.'],
      ['Doubly magic', 'Protons and neutrons fill layers inside the nucleus, like electrons fill layers in an atom. 82 and 126 each fill a layer completely. That is why it takes a lot of energy to shake it.'],
    ],
    hall: [
      ['In the hall', 'It charges flat as a coin and hits glance off. When it crashes, the hot core opens and takes double.'],
      ['How to fight it', 'Hot, it boils off neutrons. Later another nucleus grazes past, and for a moment it is gold and open. Then they collide and melt into plasma.'],
    ],
    history: { fecha: '1949', quien: 'Maria Goeppert Mayer and Hans Jensen', donde: 'Chicago and Germany', imagen: 'The magic numbers explained by the nuclear shell model.',
      txt: ['In 1949 Maria Goeppert Mayer in Chicago and Hans Jensen in Germany explained these special numbers. Protons and neutrons fill layers, and the way each one spins sets where each layer ends. They shared the 1963 Nobel Prize.',
        'In 2025 ALICE counted lead turning into gold at the LHC, up to 89 000 nuclei a second. Each lasted a tiny fraction of a second.'] },
    rigour: {
      real: ['82 protons, 126 neutrons and both sets of layers full. Stable, the heaviest nucleus that never decays.', 'At that speed the nucleus and its electric field are squashed flat. That field acts like light and can knock out three protons, making gold.', 'Two lead nuclei melt into a hot soup of quarks and gluons, which turns back into particles at about 1.8 trillion degrees.'],
      game: ['A nucleus does not walk or open its core. That is a game device.', 'The gold lasts seconds here. At the LHC it lasts a tiny fraction of a second before it hits the beam pipe.', 'No machine keeps what it measures. GALICERN, Varela and Souto are fictional.'],
    },
  },
  fuentes: ["M. Goeppert Mayer, Physical Review 75, 1969 (1949).","O. Haxel, J. H. D. Jensen and H. E. Suess, Physical Review 75, 1766 (1949).","Nobel Prize in Physics 1963, Maria Goeppert Mayer and J. Hans D. Jensen, nobelprize.org.",
    "P. de Marcillac et al., Nature 422, 876 (2003).","HotQCD Collaboration, Physics Letters B 795, 15 (2019).","M. Wang, W. J. Huang, F. G. Kondev, G. Audi and S. Naimi, Chinese Physics C 45, 030003 (2021).", "PREX Collaboration, Physical Review Letters 126, 172502 (2021).","National Nuclear Data Center, ENSDF, lead 208, nndc.bnl.gov.","CERN, news, 8 May 2025, ALICE detects the conversion of lead into gold at the LHC."],
};
// El jefe de la sala es el tipo jefePlomo. El ente2 oculto jefePlomo le da el contorno naranja de su carga y la chapa del símbolo,
// y hace que sus avistamientos sumen en la ficha del plomo.
// Este archivo va antes del kit en la construcción (construye.py, jefe_* antes que ente_*). Las fichas se registran en ente_plomo.js, tras el kit
const PLOMO_OCULTO = { oculto: true, familia: 'nucleos', papel: 'jefe', nivel: 2, n: 'The Big One', real: 'Lead 208', simbolo: '²⁰⁸Pb', carga: 82, masaMeV: 193687, vidaS: Infinity, A: 208, quarks: [],
  clase: 'jefe', anti: false, gemelo: null, monstruo: 'jefePlomo', cuenta: 'nucleo', vistas: PB_VISTAS, vitrina: PLOMO_FICHA.vitrina, pruebas: PLOMO_FICHA.pruebas, decay: [],
  tabs: { rigour: { real: ['The lead boss in the hall.'], game: ['Hidden. It gives the boss its charge outline and counts it in the lead file.'] } }, fuentes: ["M. Wang, W. J. Huang, F. G. Kondev, G. Audi and S. Naimi, Chinese Physics C 45, 030003 (2021)."] };
// ente2('nucleo') y ente2('jefePlomo') se registran en ente_plomo.js

// ===================== el jefe en la sala =====================
// Plomo 208. 82 protones y 126 neutrones. En el LHC va a 2,68 TeV por nucleón, con un factor de Lorentz γ de unos 2900, así que se ve aplastado en la
// dirección del vuelo como una moneda, y su campo eléctrico también. Ese campo aplastado, al pasar cerca de otro núcleo, es un pulso de fotones muy fuerte
// (Weizsäcker y Williams). Fase 1, la moneda. Fase 2, evaporación de neutrones (208, 207, 206, 205) y el roce con pulso. Fase 3, el oro y la sopa.
const PL_ISO = [208, 207, 206, 205], PL_T0 = 300, PL_TC = 155, PL_PULSO = 4.6, PL_HP = 8600, PL_ORO = { aviso: 1.5, v: 70, dur: 3.8, carril: 3.6, ancho: 2.4, arm: 1.5, dano: 30 };      /* El carril de oro de 24 a 30 */
const PL_PROT = [1, 0.5, 0.15], PL_NEUT = [0.62, 0.64, 0.72], PL_FUEGO = [1, 0.55, 0.18], PL_DORADO = [1, 0.84, 0.3], PL_AZUL = [0.75, 0.9, 1];
m9Tipo('jefePlomo', { hp: PL_HP, r: 2.6, vel: 1.6, rs: [56, 18], q: 0, alto: 110, jefe: true }, [1.5, 1.6, 1]);
JEFES9.nucleo = { entra() { const J = G.J, lado = J.x > 0 ? -1 : 1, y = clamp(J.y * 0.3, -5, 5), m = m9Jefe('jefePlomo', lado * (LIM.x + 10), y, PL_HP, 4.6);
    Object.assign(m, { je: 'entra', lado, y0: y, iso: 0, oro: 0, espa: 0, plano: 1, dx: -lado, dy: 0, nAt: 0, temp: 1, dist: 0, armTxt: 'Flat as a coin. Hits glance off' }); j1Limpia(true); G.vistos.plasma = G.vistos.plasma || 0;
    if (typeof dirElige === 'function') dirElige(m, { dx: -lado, dy: 0, ya: true });
    if (typeof CINE !== 'undefined' && CINE && CINE.m9) { const p = pies(lado * (LIM.x - 7), y, 1.5); CINE.cam = [p[0] - VW / 2, p[1] - VH * 0.4]; } G.jefe.entra = 4.0; SON.hazCarga(2.2, m.x, m.y); return m; },
  reintento() { const r = m9Reintento([1, 0.66, 0.34]); if (r) { j1Limpia(); const m = G.jefe.m; if (m.je !== 'plasma' && m.je !== 'centro' && m.je !== 'choca' && m.je !== 'oro0' && m.je !== 'oro1') { m.je = 'anda'; m.jt = 0; m.cd = 2.2; m.plano = 0; } } return r; } };
JEFES9.jefePlomo = JEFES9.nucleo;
function plTemp(m, B) { return PL_TC + (PL_T0 - PL_TC) * clamp(m.hp / (B.hpMax * 0.34), 0, 1); }
M9.jefePlomo = {
  paso(m, dt) {
    const J = G.J, B = G.jefe, t = G.t, T = TIPOS.jefePlomo, dx = J.x - m.x, dy = J.y - m.y, d = Math.hypot(dx, dy) || 0.01, ux = dx / d, uy = dy / d;
    m.jt += dt; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0;
    // lo que entra de verdad. Aplastado y cerrado, algo más de la mitad. Abierto tras estrellarse, el núcleo caliente recibe de más. En oro, abierto también.
    // En el plasma el color está apantallado y el Gluon agarra menos (apantallamiento de Debye), pero agarra. Ningún estado es inmune
    m.arm = m.je === 'abierto' ? 1.6 : (m.je === 'oro' || (m.je === 'oro1' && m.oro)) ? PL_ORO.arm : m.je === 'plasma' ? (J.fuerza === 1 ? 0.7 : 1) : m.e9 === 'vive' ? 0.55 : 0;
    m.armTxt = m.je === 'plasma' ? 'Colour is screened in a plasma' : 'Flat as a coin. Hits glance off';
    const hp0 = m.hpAnt; m9Armadura(m); jm1Tope(m, G.jefe); const hecho = hp0 - m.hp;
    if (hecho > 0 && m.je === 'abierto' && J.fuerza === 1) { m.espa += hecho; if (m.espa >= 120) { m.espa -= 120; plFragmento(m, false, true); if (!m.dEspa) { m.dEspa = true; texto(m.x, m.y + 5, 'spallation. The Gluon chips off nucleons', GRIS); } } }
    if (m.e9 === 'entra') { plEntrada(m, dt); m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { plMuerte(m, dt); m.hpAnt = m.hp; return; }
    // fases
    if (B.fase === 1 && m.hp <= B.hpMax * 0.66 && (m.je === 'abierto' || m.je === 'anda')) { m9PonFase(m, 2, 'EVAPORATION', 'Hot now. It boils off neutrons, one isotope at a time');
      m9Radio('It\'s hot now and boiling off neutrons. | Lead 207, then 206. Losing weight the hard way.', 'souto'); m.je = 'anda'; m.jt = 0; m.cd = 1.2; }
    if (B.fase === 2) { const k = Math.floor((B.hpMax * 0.66 - m.hp) / (B.hpMax * 0.105)); if (k > (m.iso || 0) && m.iso < 3) { m.iso++; m.tIso = t; plFragmento(m, false);
        texto(m.x, m.y + 6, 'now lead ' + PL_ISO[m.iso], AMAR); SON.cambia(m.x, m.y); G.destello = Math.max(G.destello, 0.3); tiembla(4); j1Onda({ x: m.x, y: m.y, r0: 2, r1: 8, dur: 0.5, col: PL_FUEGO, gr: 7, lente: 5 }); } }
    if (B.fase < 3 && m.hp <= B.hpMax * 0.34 && (m.je === 'abierto' || m.je === 'anda' || m.je === 'lanza') && (typeof epicoLibreJefe !== 'function' || epicoLibreJefe('oro'))) plOroEmpieza(m);
    if (m.hp <= 0 && m.je !== 'plasma') m.hp = 1;
    // estados
    if (m.je === 'anda') { m.plano = Math.max(0, m.plano - dt * 3); if (d > T.r + 1.5) { m.x += ux * T.vel * dt; m.y += uy * T.vel * dt; m.dist += T.vel * dt; } if (d < T.r + 0.5) danaJugador(18, m.x, m.y, AMAR, 'nucleo'); m.cd -= dt;
      if (m.cd <= 0) { if (B.fase === 2 && m.nAt % 3 === 2) { m.je = 'lanza'; m.jt = 0; m.nLan = 0; SON.carga(1.2, m.x, m.y); } else { m.roza = B.fase === 2 && m.nAt % 3 === 1; m.je = 'carga'; m.jt = 0; m.fijo = false; SON.carga(1.1, m.x, m.y); } m.nAt++; } }
    else if (m.je === 'carga') { if (d < T.r + 0.5) danaJugador(18, m.x, m.y, AMAR, 'nucleo');
      if (!m.fijo) { if (m.roza) { const sg = m.nAt % 2 ? 1 : -1, px = J.x - uy * sg * 3.4, py = J.y + ux * sg * 3.4, l = Math.hypot(px - m.x, py - m.y) || 1; m.dx = (px - m.x) / l; m.dy = (py - m.y) / l; } else { m.dx = ux; m.dy = uy; }
        if (m.jt >= 0.5) { m.fijo = true; const c = corta(m.x, m.y, m.dx, m.dy); m.L = c ? Math.max(3, ((c[2] - m.x) * m.dx + (c[3] - m.y) * m.dy) > 0 ? Math.hypot(c[2] - m.x, c[3] - m.y) : Math.hypot(c[0] - m.x, c[1] - m.y)) : 20; m.L = Math.min(m.L, 48);
          j1Zona({ k: 'banda', x: m.x, y: m.y, ang: Math.atan2(m.dy, m.dx), L: m.L, w: T.r * 2, t1: t + 0.65, col: AMAR, dura: 0.15 });
          if (m.roza) { const u = Math.max(2, (J.x - m.x) * m.dx + (J.y - m.y) * m.dy); m.bx = m.x + m.dx * u; m.by = m.y + m.dy * u; m.pulso = false; j1Zona({ k: 'disco', x: m.bx, y: m.by, r: PL_PULSO, t1: t + 0.65 + u / 30, col: PL_AZUL, dura: 0.2 }); } } }
      m.plano = Math.min(0.35, m.jt / 1.15 * 0.35); if (Math.floor(m.jt * 12) !== Math.floor((m.jt - dt) * 12)) { const p = pies(m.x - m.dx * 2, m.y - m.dy * 2, 0.2); chispas(p[0], p[1], 3, [0.8, 0.75, 0.7], [0.4, 0.38, 0.4], 20, 90, Math.atan2(m.dy, -m.dx), 0.8, 120, 0.4, 2); }
      if (m.jt >= 1.15) { m.je = 'corre'; m.jt = 0; SON.embiste(m.x, m.y); tiembla(3); } }
    else if (m.je === 'corre') { const v = (m.roza ? 30 : 27) * (1 + 0.06 * (m.iso || 0)); m.x += m.dx * v * dt; m.y += m.dy * v * dt; m.plano = Math.min(1, m.plano + dt * 8);
      if (d < T.r + 0.6) danaJugador(32, m.x, m.y, AMAR, 'nucleo');
      if (Math.floor(m.jt * 30) !== Math.floor((m.jt - dt) * 30)) { const p = pies(m.x, m.y, 0.1); chispas(p[0], p[1], 4, BLANCO, [0.6, 0.85, 1], 40, 160, Math.atan2(-m.dy * 0.85, -m.dx), 0.5, 200, 0.35, 2); j1Resto(m.x - m.dx, m.y - m.dy, 1.4, [0.6, 0.85, 1], 0.7, 'quema'); }
      if (m.roza && !m.pulso && (m.x - m.bx) * m.dx + (m.y - m.by) * m.dy >= 0) { m.pulso = true; plPulso(m.bx, m.by); }
      let tope = false; for (const o of G.objetos) { if (o.fuera || Math.hypot(o.x - m.x, o.y - m.y) > T.r + 0.8) continue; if (o.k === 'bloque') { rompeBloque(o); tope = true; } else cascada(o, m.dx, m.dy, true); }
      for (const o of G.mon) if (o !== m && !o.muerto && o.est !== 'nace' && !TIPOS[o.t].jefe && Math.hypot(o.x - m.x, o.y - m.y) < T.r + 0.6) { o.kx = m.dx * 14 - m.dy * 6; o.ky = m.dy * 14 + m.dx * 6; o.atur = 0.6; }
      if (tope || Math.abs(m.x) > LIM.x - T.r || m.y < LIM.y0 + T.r || m.y > LIM.y1 - T.r || m.jt > 3) plChoca(m); }
    else if (m.je === 'abierto') { m.plano = 0; if (Math.floor(m.jt * 6) !== Math.floor((m.jt - dt) * 6)) { const p = pies(m.x, m.y, 3.5); chispas(p[0], p[1], 3, [1, 0.95, 0.6], PL_FUEGO, 20, 70, -Math.PI / 2, 0.5, -60, 0.8, 2); }
      if (m.jt >= (B.fase === 1 ? 2.6 : 2.2)) { m.je = 'anda'; m.jt = 0; m.cd = ent(0.55, 1.1);      /* Antes 0,8 a 1,5 */ SON.vuelve && SON.vuelve(m.x, m.y); } }
    else if (m.je === 'lanza') {      // evaporación. El núcleo caliente hierve neutrones que salen en arco y caen donde marca el suelo
      const n = 3 + (m.iso || 0); if (m.nLan < n && m.jt >= 0.55 + m.nLan * 0.28) { plLanza(m, m.nLan, n); m.nLan++; }
      if (m.jt >= 0.55 + n * 0.28 + 0.6) { m.je = 'abierto'; m.jt = 0.6; } }
    else if (m.je === 'oro0' || m.je === 'oro1' || m.je === 'oro') plOroPaso(m, dt, d);
    else if (m.je === 'centro') { const u = Math.min(1, m.jt / 1.2), e = m9Suave(u); m.x = m.sx * (1 - e); m.y = m.sy * (1 - e); m.plano = 0; if (u >= 1) { m.je = 'choca'; m.jt = 0; SON.embiste(m.x, m.y); } }
    else if (m.je === 'choca') { const u = Math.min(1, m.jt / 1.3); m.x2 = m.lado2 * (LIM.x + 10) * (1 - u * u); if (d < T.r + 0.5) danaJugador(18, m.x, m.y, AMAR, 'nucleo'); if (u >= 1) plPlasma(m); }
    else if (m.je === 'plasma') plPasoPlasma(m, dt, d, ux, uy);
    m.x = clamp(m.x, -LIM.x - 12, LIM.x + 12); m.y = clamp(m.y, LIM.y0 + 1, LIM.y1 - 1); m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive'; },
  transforma(m, s) { jm1GolpeW(m, s, 30, m.je === 'plasma' ? 'd → u inside the soup' : 'the W turns a neutron inside into a proton'); efecto({ k: 'onda', x: m.x, y: m.y, z: 2, r0: 10, r1: 80, dur: 0.4, col: VIOL, gr: 3 }); SON.cambia(m.x, m.y); return true; },
  mundo(m, dt) { j1Paso(dt); },
  botMueve(m, J, huye, huyeRecta) { const q = j1BotMueve(J, huye, huyeRecta); if (m.je === 'plasma') huye(m.x, m.y, plRadio(m) + 2.5, 8, true); else if (m.je === 'carga' || m.je === 'corre') huyeRecta(m.x, m.y, m.x + m.dx * 40, m.y + m.dy * 40, 3.6, 8, true);
    else if (m.je === 'oro0' || m.je === 'oro1') { huye(m.x, m.y, PL_PULSO + 1.5, 8, true); if (m.oroY !== undefined) huyeRecta(-LIM.x - 4, m.oroY, LIM.x + 4, m.oroY, PL_ORO.ancho / 2 + 1, 8, true); } else huye(m.x, m.y, 4.5, 4, false); return q; },
  dibuja(m, S, pon, dtR) { plDibuja(m, S, pon, dtR); },
  mundoD(m, S, pon) { plSala(m, S); j1Dibuja(S, pon); },
  finD(f, S, pon, dtR) { if (G.jefe) { f.fuera = true; return; } j1Paso(Math.min(0.05, dtR)); j1Dibuja(S, pon); if (!j1S().trozos.length && !j1S().restos.length) f.fuera = true; },
  barra(m, B) { B.yRadio = 74; const pl = m.je === 'plasma' || m.e9 === 'muere' && B.fase === 3, oro = m.oro && !pl, A = PL_ISO[Math.min(3, m.iso || 0)];
    return { n: pl ? 'QUARK GLUON PLASMA' : oro ? 'GOLD ' + (A - 3) : 'LEAD ' + A, cifra: pl ? 'T = ' + Math.round(plTemp(m, B)) + ' MeV' : oro ? 'Z = 79 · Au' : B.fase === 1 ? 'γ ≈ 2900 · Z = 82' : 'Z = 82 · A = ' + A,
      col: pl ? '#ff8a2a' : oro ? '#ffd24a' : '#ffd940', colS: pl ? '#a0300a' : '#7a5a10', titulo: 'LEAD 208', sub: '82 protons, 126 neutrons. Near the speed of light it is flat as a coin',
      extra: pl ? (ctx, x, y, w) => { const bx = x + w - 124; hplaca(bx, y, 124, 22, '#ff8a2a', { c: 3, relleno: 'rgba(24,10,4,0.85)' }); const u = clamp((plTemp(m, B) - PL_TC) / (PL_T0 - PL_TC), 0, 1); ctx.fillStyle = '#3a1a10'; ctx.fillRect(bx + 6, y + 8, 112, 6); ctx.fillStyle = '#ff8a2a'; ctx.fillRect(bx + 6, y + 8, Math.round(112 * u), 6); ctx.fillStyle = '#9ad8ff'; ctx.fillRect(bx + 6, y + 6, 2, 10); ptx('155', bx + 10, y + 3, 12, '#9ad8ff', 'left'); }
        : (ctx, x, y, w) => { const bx = x + w - 124; hplaca(bx, y, 124, 22, '#ffd940', { c: 3, relleno: 'rgba(24,18,6,0.85)' }); const it = oro ? 4 : (m.iso || 0); ['208', '207', '206', '205', 'Au'].forEach((e, i) => ptx(e, bx + 8 + i * 23, y + 3, 15, i === it ? (i === 4 ? '#ffd24a' : '#fff2d0') : i < it ? '#6a5a40' : '#4a4458', 'left')); } }; },
};
function plEntrada(m, dt) {
  const t = m.jt, L = m.lado;
  if (t < 1.4) { m.x = L * (LIM.x + 10); m.plano = 1; return; }
  if (t < 1.85) { const u = (t - 1.4) / 0.45; m.x = L * (LIM.x + 10) + (L * (LIM.x - 7) - L * (LIM.x + 10)) * u; m.plano = 1;
    if (Math.floor(t * 40) !== Math.floor((t - dt) * 40)) { const p = pies(m.x, m.y, 0.2); chispas(p[0], p[1], 6, BLANCO, [0.6, 0.85, 1], 60, 260, L > 0 ? 0 : Math.PI, 0.6, 200, 0.4, 2); } return; }
  if (!m.pum) { m.pum = true; m.x = L * (LIM.x - 7); G.parada = 0.16; G.destello = 1; tiembla(14); SON.choque(m.x, m.y); SON.gamma && SON.gamma(m.x, m.y); j1Impacto(m.x + L * 2.2, m.y, PL_FUEGO, 1.6);
    j1Onda({ x: m.x, y: m.y, r0: 2, r1: 26, dur: 0.9, col: BLANCO, gr: 14, lente: 14 }); j1Trozos(m.x + L * 2, m.y, 2.5, 14, 11, ['j1b_prot', 'j1b_neut'], 7, 3.2);
    for (let i = 0; i < 4; i++) j1Resto(m.x + L * ent(1, 4), m.y + ent(-3, 3), ent(1, 2), PL_FUEGO, 6, 'crater'); texto(m.x, m.y + 7, 'the nucleus rings like a bell', [1, 0.9, 0.6]); }
  const u = clamp((t - 1.85) / 1.2, 0, 1); m.plano = Math.max(0, 1 - u) * Math.abs(Math.cos(u * 9)) * (1 - u);      // de moneda a bola, rebotando: γ de 2900 a 1
  if (t >= 4.6) { m9FinEntrada(m); m.je = 'anda'; m.jt = 0; m.cd = 1.6; m.plano = 0; m9Radio('At nearly light speed, lead goes flat as a coin. | Shots glance off. When it crashes, the core opens.', 'souto'); }
}
function plChoca(m) {
  const T = TIPOS.jefePlomo; m.x = clamp(m.x, -LIM.x + T.r, LIM.x - T.r); m.y = clamp(m.y, LIM.y0 + T.r, LIM.y1 - T.r); m.je = 'abierto'; m.jt = 0;
  j1Impacto(m.x + m.dx * T.r, m.y + m.dy * T.r, PL_FUEGO, 1.2); j1Onda({ x: m.x, y: m.y, r0: 2, r1: 14, dur: 0.6, col: [1, 0.9, 0.6], gr: 10, lente: 10 }); SON.choque(m.x, m.y);
  j1Trozos(m.x + m.dx * T.r, m.y + m.dy * T.r, 2, 8, 9, ['j1b_prot', 'j1b_neut'], 6.5, 2.4); texto(m.x, m.y + 6, 'open. The core takes double', AMAR);
}
// un nucleón que se va y cae como gólem. Sin prot es un neutrón (la evaporación y el Gluon). Con prot es un protón (el oro)
function plFragmento(m, prot, espa, ang) {
  const a = ang === undefined ? azar() * 6.283 : ang, r = ent(4, 7), tx = clamp(m.x + Math.cos(a) * r, -LIM.x + 1, LIM.x - 1), ty = clamp(m.y + Math.sin(a) * r, LIM.y0 + 1, LIM.y1 - 1), tf = 0.9, z0 = 3;
  j1Orbe({ x: m.x, y: m.y, z: z0, vx: (tx - m.x) / tf, vy: (ty - m.y) / tf, vz: (0.5 * J1_G * tf * tf - z0) / tf, g: J1_G, tam: 7, col: prot ? PL_PROT : PL_NEUT, spr: prot ? 'j1b_prot' : 'j1b_neut', col2: BLANCO, dur: 3, luz: 0.8,
    cae: (o) => { j1Impacto(o.x, o.y, prot ? PL_PROT : PL_NEUT, 0.4); if (m9Vivos() < 9) { const n = engendra(prot ? 'proton' : 'neutron', o.x, o.y, { x: o.x, y: o.y }); if (!n.fantasma) { n.hp *= 0.6; n.cd = 1.6; } } } });
}
// el pulso de fotones: el campo aplastado de un núcleo que pasa rozando
function plPulso(x, y, oro) {
  const J = G.J, R = oro ? PL_PULSO + 0.6 : PL_PULSO; G.parada = Math.max(G.parada, oro ? 0.12 : 0.06); G.destello = Math.max(G.destello, oro ? 1 : 0.7); tiembla(oro ? 10 : 7); SON.gamma(x, y); SON.hazOn && SON.hazOn(0.3, x, y);
  j1Onda({ x, y, r0: 0.5, r1: R + 1.5, dur: 0.5, col: PL_AZUL, gr: 14, lente: 16 }); j1Onda({ x, y, r0: 0.2, r1: R, dur: 0.35, col: BLANCO, gr: 6 }); efecto({ k: 'luz', x, y, z: 1, dur: 0.4, col: PL_AZUL, r: oro ? 200 : 140, fz: 3.5, lf: 1.4 });
  const p = pies(x, y, 1); chispas(p[0], p[1], oro ? 70 : 40, BLANCO, [0.6, 0.85, 1], 80, 380, 0, Math.PI, 0, 0.45, 2); j1Resto(x, y, R * 0.8, [0.6, 0.85, 1], 1.4, 'brillo');
  if (Math.hypot(J.x - x, J.y - y) < R) danaJugador(18, x, y, BLANCO, 'pulso');
  for (const o of G.mon.slice()) { if (o.muerto || o.est === 'nace' || TIPOS[o.t].jefe || !TABLA[0][o.t]) continue; if (Math.hypot(o.x - x, o.y - y) < R) danaMonstruo(o, 0, 30, x, y); }
  if (!oro) texto(x, y + 2.5, 'photon pulse from its flattened field', PL_AZUL);
}
// lanza un neutrón hervido en arco alto. El suelo marca dónde cae. Al caer pega en un disco y deja cráter
function plLanza(m, i, n) {
  const J = G.J, a = Math.atan2(J.y - m.y, J.x - m.x) + (i - (n - 1) / 2) * 0.5, dd = Math.hypot(J.x - m.x, J.y - m.y), r = clamp(dd + ent(-1.5, 1.5) + (i % 2 ? 2 : -1), 3, 16);
  const tx = clamp(i === 0 ? J.x : m.x + Math.cos(a) * r, -LIM.x + 1, LIM.x - 1), ty = clamp(i === 0 ? J.y : m.y + Math.sin(a) * r, LIM.y0 + 1, LIM.y1 - 1), tf = 1.15, z0 = 3.5;
  SON.salto && SON.salto(m.x, m.y); tiembla(2); m.tLanza = G.t; if (!m.dEvap) { m.dEvap = true; texto(m.x, m.y + 6.5, 'evaporation. Neutrons fly, the charge holds protons in', [0.85, 0.85, 0.95]); }
  j1Zona({ k: 'disco', x: tx, y: ty, r: 1.8, t1: G.t + tf, col: [1, 0.6, 0.2], dura: 0.25, pega: (z) => { if (Math.hypot(J.x - z.x, J.y - z.y) < z.r) danaJugador(16, z.x, z.y, PL_FUEGO, 'nucleo'); } });
  j1Orbe({ x: m.x, y: m.y, z: z0, vx: (tx - m.x) / tf, vy: (ty - m.y) / tf, vz: (0.5 * J1_G * tf * tf - z0) / tf, g: J1_G, tam: 9, col: PL_NEUT, spr: 'j1b_neut', col2: [1, 0.95, 0.7], dur: 3, luz: 1, cola: 16,
    cae: (o) => { j1Impacto(o.x, o.y, PL_FUEGO, 0.7); j1Trozos(o.x, o.y, 0.5, 5, 6, ['j1b_neut', PL_FUEGO], 5, 1.8); if (i === n - 1 && m9Vivos() < 7 && azar() < 0.5) { const q = engendra('neutron', o.x, o.y, { x: o.x, y: o.y }); if (!q.fantasma) { q.hp *= 0.6; q.cd = 2; } } } });
}
// ---------- el momento épico. Plomo en oro ----------
// Al llegar a un tercio de vida, otro núcleo de plomo cruza la sala por el haz sin tocarlo, pasando rozando. Antes se marca su carril de pared a pared y
// el disco del pulso alrededor del jefe. Al pasar, el pulso de fotones de su campo aplastado le arranca tres protones, que salen en arco y caen donde marca
// el suelo. 82 menos 3 es 79, oro. El plomo brilla dorado y se queda abierto unos segundos. Luego ese mismo núcleo vuelve de frente y llega la sopa.
// Sale una vez por pelea. Regla de los jefes del árbitro común. Espera a que epicoLibreJefe('oro') diga que sí y se apunta con epicoToma
function plOroEmpieza(m) {
  const J = G.J, B = G.jefe; m9PonFase(m, 3, 'LEAD INTO GOLD', 'Another nucleus grazes past. Its light strips three protons');
  m.je = 'oro0'; m.jt = 0; m.plano = 0; m.hp = Math.max(m.hp, B.hpMax * 0.3); j1Limpia();
  const sg = J.y >= m.y ? 1 : -1; m.oroY = clamp(m.y + sg * PL_ORO.carril, LIM.y0 + 1.5, LIM.y1 - 1.5); if (Math.abs(m.oroY - m.y) < 2.4) m.oroY = clamp(m.y - sg * PL_ORO.carril, LIM.y0 + 1.5, LIM.y1 - 1.5);
  m.oroL = J.x > m.x ? -1 : 1; m.oroX = m.oroL * (LIM.x + 10); m.oroHecho = false;
  j1Zona({ k: 'banda', x: -m.oroL * (LIM.x + 2), y: m.oroY, ang: m.oroL > 0 ? Math.PI : 0, L: 2 * LIM.x + 4, w: PL_ORO.ancho, t1: G.t + PL_ORO.aviso, col: PL_AZUL, dura: 0.6 });
  j1Zona({ k: 'disco', x: m.x, y: m.y, r: PL_PULSO + 0.6, t1: G.t + PL_ORO.aviso + Math.abs(m.oroX - m.x) / PL_ORO.v, col: PL_AZUL, dura: 0.3 });
  SON.aviso(m.x, m.y); SON.hazCarga(2, m.x, m.y); texto(m.x, m.y + 8, 'off the blue lane and out of the ring', PL_AZUL);      /* sin radio aquí. La de Varela tiene que oírse justo con el oro */
  if (typeof epicoToma === 'function') epicoToma('oro', PL_ORO.aviso + 1 + PL_ORO.dur + 0.5);
}
function plOroPaso(m, dt, d) {
  const J = G.J, B = G.jefe, t = G.t;
  if (m.je === 'oro0') { m.hp = Math.max(m.hp, B.hpMax * 0.3); if (m.jt >= PL_ORO.aviso) { m.je = 'oro1'; m.jt = 0; SON.embiste(m.oroX, m.oroY); } return; }
  if (m.je === 'oro1') { m.hp = Math.max(m.hp, B.hpMax * 0.3); const x0 = m.oroX; m.oroX -= m.oroL * PL_ORO.v * dt;
    if (Math.floor(m.jt * 30) !== Math.floor((m.jt - dt) * 30)) { const p = pies(m.oroX, m.oroY, 0.1); chispas(p[0], p[1], 5, BLANCO, PL_AZUL, 40, 200, m.oroL > 0 ? 0 : Math.PI, 0.5, 200, 0.35, 2); j1Resto(m.oroX + m.oroL, m.oroY, 1.3, PL_AZUL, 0.6, 'quema'); }
    if (Math.abs(J.y - m.oroY) < PL_ORO.ancho / 2 + 0.3 && (J.x - x0) * (J.x - m.oroX) <= 0) danaJugador(PL_ORO.dano, m.oroX, m.oroY, PL_AZUL, 'nucleo');
    if (!m.oroHecho && (m.oroX - m.x) * (x0 - m.x) <= 0) { m.oroHecho = true; plOro(m); }
    if (Math.abs(m.oroX) > LIM.x + 12) { m.je = 'oro'; m.jt = 0; } return; }
  // el oro. Brilla, no ataca y está abierto
  if (Math.floor(m.jt * 5) !== Math.floor((m.jt - dt) * 5)) { const p = pies(m.x, m.y, 3.2), a = azar() * 6.283; chispas(p[0] + Math.cos(a) * 40, p[1] + Math.sin(a) * 30, 3, [1, 1, 0.8], PL_DORADO, 20, 90, -Math.PI / 2, 0.6, -50, 0.7, 2); }
  m.hp = Math.max(m.hp, B.hpMax * 0.1);
  if (m.jt >= PL_ORO.dur) { m.je = 'centro'; m.jt = 0; m.sx = m.x; m.sy = m.y; m.lado2 = J.x > 0 ? -1 : 1; j1Limpia(); SON.aviso(0, 0); SON.hazCarga(2.4, 0, 0); m9Radio('It\'s coming back, head on. | Get out of the middle!', 'souto'); }
}
// el pulso que lo vuelve oro. Tres protones fuera, cada uno en su arco hacia un disco del suelo
function plOro(m) {
  const B = G.jefe; plPulso(m.x, m.y, true); m.oro = 1; m.tOro = G.t; G.destello = 1; tiembla(12); SON.cambia(m.x, m.y); SON.victoria && SON.victoria();
  j1Onda({ x: m.x, y: m.y, r0: 2, r1: 16, dur: 0.8, col: PL_DORADO, gr: 12, lente: 10 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 2.5, dur: 1.2, col: PL_DORADO, r: 240, fz: 4, lf: 2 });
  const a0 = Math.atan2(G.J.y - m.y, G.J.x - m.x) + Math.PI;
  for (let i = 0; i < 3; i++) { const a = a0 + (i - 1) * 1.1, r = ent(5, 7), tx = clamp(m.x + Math.cos(a) * r, -LIM.x + 1, LIM.x - 1), ty = clamp(m.y + Math.sin(a) * r, LIM.y0 + 1, LIM.y1 - 1), tf = 0.95 + i * 0.12, z0 = 3.2;
    j1Zona({ k: 'disco', x: tx, y: ty, r: 1.6, t1: G.t + tf, col: [1, 0.6, 0.2], dura: 0.25, pega: (z) => { if (Math.hypot(G.J.x - z.x, G.J.y - z.y) < z.r) danaJugador(12, z.x, z.y, PL_FUEGO, 'nucleo'); } });
    j1Orbe({ x: m.x, y: m.y, z: z0, vx: (tx - m.x) / tf, vy: (ty - m.y) / tf, vz: (0.5 * J1_G * tf * tf - z0) / tf, g: J1_G, tam: 8, col: PL_PROT, spr: 'j1b_prot', col2: BLANCO, dur: 3, luz: 1, cola: 14, marca: 'p',
      cae: (o) => { j1Impacto(o.x, o.y, PL_PROT, 0.5); if (i === 1 && m9Vivos() < 6) { const n = engendra('proton', o.x, o.y, { x: o.x, y: o.y }); if (!n.fantasma) { n.hp *= 0.6; n.cd = 1.8; } } } }); }
  texto(m.x, m.y + 7.5, 'Z 82 → 79. GOLD', PL_DORADO); m.je = 'oro1';
  m9Radio('Gold! Its light knocked out three protons. | CERN saw exactly that in 2025.', 'varela');
}
// fase 3, tras el oro: el choque de frente y la sopa
function plPlasma(m) {
  const B = G.jefe; G.vistos.plasma = 1; m.je = 'plasma'; m.jt = 0; m.cd = 2.4; m.tic = 0; m.sig = 3.2; m.nOla = 0; m.oro = 0; m.hp = clamp(m.hp, B.hpMax * 0.1, B.hpMax * 0.34); m.hpAnt = m.hp;
  G.parada = 0.22; G.destello = 1; tiembla(16); SON.choque(m.x, m.y); SON.gamma(m.x, m.y); SON.muerte && SON.muerte(true, m.x, m.y);
  j1Onda({ x: m.x, y: m.y, r0: 3, r1: 40, dur: 1.2, col: BLANCO, gr: 18, lente: 20 }); j1Onda({ x: m.x, y: m.y, r0: 2, r1: 24, dur: 0.8, col: PL_FUEGO, gr: 12 });
  efecto({ k: 'aniq', x: m.x, y: m.y, z: 2.5, dur: 0.9, r: 6 }); efecto({ k: 'luz', x: m.x, y: m.y, z: 2, dur: 1.2, col: PL_FUEGO, r: 260, fz: 4, lf: 2 });
  const p = pies(m.x, m.y, 2.5); chispas(p[0], p[1], 120, BLANCO, PL_FUEGO, 80, 520, 0, Math.PI, 160, 1.0, 2); j1Trozos(m.x, m.y, 2, 24, 14, ['j1b_prot', 'j1b_neut', [1, 0.8, 0.4]], 6.5, 3);
  for (let i = 0; i < 8; i++) j1Resto(m.x + ent(-6, 6), m.y + ent(-4, 4), ent(1.4, 2.6), PL_FUEGO, 8, 'crater');
  const J = G.J; if (Math.hypot(J.x - m.x, J.y - m.y) < 6) { danaJugador(24, m.x, m.y, BLANCO, 'plasma'); j1Empuja((J.x - m.x) * 3, (J.y - m.y) * 3, 0.5); }
  texto(m.x, m.y + 7, 'quark gluon plasma', NARANJA); m9Radio('Quark gluon plasma. Trillions of degrees. | It\'s almond shaped and sprays out hardest across the short side.', 'varela');
}
const plRadio = (m) => 8.5 * (0.45 + 0.55 * clamp((m.hp / (G.jefe.hpMax * 0.34)), 0, 1));
function plPasoPlasma(m, dt, d, ux, uy) {
  const J = G.J, B = G.jefe, t = G.t, R = plRadio(m);
  m.hp -= B.hpMax * 0.0045 * dt;      // se enfría solo, despacio. Tus golpes lo enfrían de verdad
  if (d > 2) { m.x += ux * 0.8 * dt; m.y += uy * 0.8 * dt; } m.x = clamp(m.x, -LIM.x + 5, LIM.x - 5); m.y = clamp(m.y, LIM.y0 + 4, LIM.y1 - 4);
  m.tic -= dt; if (m.tic <= 0) { m.tic = 0.45; if (Math.hypot((J.x - m.x) / 0.62, (J.y - m.y) / 1.0) < R * 0.95) danaJugador(10, m.x, m.y, NARANJA, 'plasma'); }      // dentro de la almendra quema
  for (const o of G.mon) { if (o === m || o.muerto || o.est === 'nace' || !TIPOS[o.t].q || TIPOS[o.t].jefe) continue; if (Math.hypot((o.x - m.x) / 0.62, o.y - m.y) < R - 0.5) { o.hp -= 70 * dt; o.golpe = 0.05; if (o.hp <= 0) { o.muerto = true; G.fundidos = (G.fundidos || 0) + 1; texto(o.x, o.y + 1.5, 'melted', NARANJA); } } }
  // flujo elíptico: el frente de presión sale por los dos lados cortos de la almendra (eje x), con aviso de un segundo
  m.sig -= dt; if (m.sig <= 0 && !m.ola) { m.ola = { t1: t + 1.0, giro: m.nOla % 3 === 2 }; m.nOla++; SON.carga(1.0, m.x, m.y);
    for (const sg of [0, Math.PI]) j1Zona({ k: 'cuna', x: m.x, y: m.y, ang: sg, ab: 0.62, L: R + 7, t1: t + 1.0, col: PL_FUEGO, dura: 0.2 });
    if (m.ola.giro) for (const sg of [Math.PI / 2, -Math.PI / 2]) j1Zona({ k: 'cuna', x: m.x, y: m.y, ang: sg, ab: 0.45, L: R * 0.6 + 4, t1: t + 1.0, col: [1, 0.75, 0.3], dura: 0.2, al: 0.6 }); }
  if (m.ola && t >= m.ola.t1) { const o = m.ola; m.ola = null; m.sig = 3.0 + azar(); G.destello = Math.max(G.destello, 0.3); tiembla(6); SON.choque(m.x, m.y);
    for (const sg of [0, Math.PI]) j1Onda({ x: m.x, y: m.y, r0: R * 0.6, r1: R + 8, dur: 0.75, col: PL_FUEGO, gr: 12, ang: sg, arco: 0.62, ancho: 2.2, dano: 16, empuje: 18, fuente: 'plasma', lente: 6 });
    if (o.giro) for (const sg of [Math.PI / 2, -Math.PI / 2]) j1Onda({ x: m.x, y: m.y, r0: R * 0.5, r1: R * 0.6 + 5, dur: 0.6, col: [1, 0.75, 0.3], gr: 8, ang: sg, arco: 0.45, ancho: 1.6, dano: 10, empuje: 10, fuente: 'plasma' });
    if (!m.dFlujo) { m.dFlujo = true; texto(m.x, m.y + 8, 'elliptic flow. More push along the short axis', [1, 0.8, 0.5]); } }
  // la sopa se congela en hadrones por el borde. Muchos llevan quark extraño: más kaones de lo normal, una de sus firmas
  m.cd -= dt; if (m.cd <= 0) { m.cd = 2.8; if (m9Vivos() < 7) { const a = azar() * 6.283, tp = ['pion', 'kaon', 'kaon', 'proton', 'pion'][Math.floor(azar() * 5)], x0 = m.x + Math.cos(a) * R * 0.55, y0 = m.y + Math.sin(a) * R * 0.85, tx = clamp(m.x + Math.cos(a) * (R + 4), -LIM.x + 1, LIM.x - 1), ty = clamp(m.y + Math.sin(a) * (R * 1.4 + 3), LIM.y0 + 1, LIM.y1 - 1), tf = 0.8;
      j1Orbe({ x: x0, y: y0, z: 2, vx: (tx - x0) / tf, vy: (ty - y0) / tf, vz: (0.5 * J1_G * tf * tf - 2) / tf, g: J1_G, tam: 7, col: tp === 'kaon' ? [0.8, 0.5, 1] : tp === 'proton' ? PL_PROT : [1, 0.45, 0.7], spr: tp === 'kaon' ? 'j1b_kaon' : tp === 'proton' ? 'j1b_prot' : 'j1b_pion', dur: 3,
        cae: (o) => { j1Impacto(o.x, o.y, o.col, 0.3, true); const n = engendra(tp, o.x, o.y, { x: o.x, y: o.y }, azar() < 0.5); if (!n.fantasma) { n.cd = 1.8; n.hp *= 0.7; } if (tp === 'kaon' && !m.dK) { m.dK = true; texto(o.x, o.y + 2, 'strangeness enhancement. Extra kaons', [0.8, 0.5, 1]); } } }); } }
  if (m.hp <= 0) { m.hp = 0; m9Muere(m, 3.4); j1Limpia(); m.fx0 = m.x; m.fy0 = m.y; m.gotita = azar() < 0.4; m9Radio('It cooled and its quarks locked up again. | The universe did the same a few millionths of a second in.', 'varela'); }
}
// la muerte. La sopa se aprieta, se congela en hadrones y a veces queda una gota que tarda en apagarse (el adelanto de La Gota Primordial)
function plMuerte(m, dt) {
  const t = m.jt;
  if (t < 0.5) { m.hp = 0; if (Math.floor(t * 20) !== Math.floor((t - dt) * 20)) tiembla(4); return; }      // implosión: la gota se aprieta y se pone blanca
  if (!m.rompe) { m.rompe = true; G.parada = 0.18; G.destello = 1; tiembla(16); SON.choque(m.x, m.y); SON.gamma(m.x, m.y);
    j1Onda({ x: m.x, y: m.y, r0: 1, r1: 36, dur: 1.4, col: [0.6, 0.85, 1], gr: 16, lente: 22 }); j1Onda({ x: m.x, y: m.y, r0: 1, r1: 18, dur: 0.9, col: BLANCO, gr: 8 });
    efecto({ k: 'luz', x: m.x, y: m.y, z: 2, dur: 1.6, col: [0.7, 0.9, 1], r: 300, fz: 4, lf: 2 });
    const cols = ['j1b_pion', 'j1b_pion', 'j1b_pion', 'j1b_kaon', 'j1b_prot', 'j1b_neut', [0.5, 0.9, 1], QR, QG, QB];      // sobre todo piones, algún kaón y algún nucleón, como en un choque de plomo
    for (let i = 0; i < 64; i++) { const a = i * 2.39996, s = ent(6, 16); j1Trozo(m.x, m.y, ent(0.5, 3.5), Math.cos(a) * s, Math.sin(a) * s, ent(5, 12), cols[i % cols.length], typeof cols[i % cols.length] === 'string' ? ent(5, 7.5) : ent(2.5, 4.5), ent(2.4, 3.6)); }
    for (let i = 0; i < 10; i++) j1Resto(m.x + ent(-9, 9), m.y + ent(-6, 6), ent(0.8, 1.8), [0.6, 0.85, 1], 6, 'brillo'); texto(m.x, m.y + 8, 'cooled. Quarks locked up again', [0.7, 0.9, 1]);
    if (m.gotita) { texto(m.x, m.y + 5.5, 'one drop is still boiling', NARANJA); m9Radio('One drop is still boiling. | Next time it\'ll be bigger. Malo será.', 'souto'); if (typeof gotaAdelanto === 'function') { m.gotaG = true; try { gotaAdelanto(m.x, m.y); } catch (e) { m.gotaG = false; } } } }      /* la gota pequeña de ente_gota.js si está, la mía si no */
  if (t > m.durMuere) { mide('plasma'); const f = { t: 'jefePlomo' }; (m9S().fin = m9S().fin || []).push(f); m9Cierra(m, 'Lead 208. Melted and frozen'); m9S().fin = m9S().fin.filter(q => !q.fuera); }
}
// ---------- el dibujo en la sala ----------
// El cuadro de cada momento, con el número de su vista
function plCuadro(m) {
  const t = G.t, pl = m.plano || 0;
  if (pl > 0.3) return ['p', pl > 0.88 ? 2 : pl > 0.6 ? 1 : 0];
  if (m.je === 'abierto') { const dur = G.jefe && G.jefe.fase === 1 ? 2.6 : 2.2; return ['o', m.jt < 0.18 ? 0 : m.jt > dur - 0.3 ? 2 : 1]; }
  if (m.je === 'oro' || (m.je === 'oro1' && m.oro)) return ['g', Math.floor(t * 4) % 2];
  if (m.je === 'lanza') return ['l', m.tLanza && t - m.tLanza < 0.22 ? 1 : 0];
  if (m.je === 'carga' || m.je === 'centro' || m.je === 'choca' || m.je === 'oro0' || m.je === 'oro1') return ['a', m.je === 'carga' ? Math.min(2, Math.floor(m.jt / 1.15 * 3)) : 1 + (Math.floor(t * 8) % 2)];
  if (m.je === 'anda' && G.J && Math.hypot(G.J.x - m.x, G.J.y - m.y) > TIPOS.jefePlomo.r + 1.5) return ['m', Math.floor(((m.dist || 0) / PB15.paso) * 6) % 6];
  return ['q', Math.floor(t / 0.6) % 2];
}
// Hacia dónde mira. Anda hacia ti con reojo. Al cargar mira su pasillo y al correr va por él.
// Abierto, en oro o roto no gira. Al hervir y en el aviso del oro te mira
function plRumbo(m) {
  if (typeof dirElige !== 'function') return m.dx < 0 ? 270 : 90;
  if (m.e9 === 'entra') return dirElige(m, { dx: -m.lado, dy: 0, ya: true });
  if (m.je === 'corre' || (m.je === 'carga' && m.fijo)) return dirElige(m, { dx: m.dx, dy: m.dy, ya: true, hist: 5 });
  if (m.je === 'carga') return dirElige(m, { mira: G.J, ya: true, hist: 6 });
  if (m.je === 'abierto' || m.je === 'oro' || m.je === 'oro1') return m.d8 ? m.d8.g : 180;
  if (m.je === 'lanza' || m.je === 'oro0' || m.je === 'centro' || m.je === 'choca') return dirElige(m, { mira: G.J, hist: 14 });
  return dirElige(m, { hacia: G.J, peso: 0.6 });
}
function plDibuja(m, S, pon, dtR) {
  const t = G.t, B = G.jefe, e = m.e9, T = TIPOS.jefePlomo, R = M.PXM;
  if (m.je === 'plasma' || (e === 'muere' && (B && B.fase === 3))) { plDibujaPlasma(m, S, t); return; }
  if (e === 'entra' && m.jt < 1.4) return;
  const pl = m.plano || 0, cu = plCuadro(m), C = typeof dirCuadro === 'function' ? dirCuadro(PB_VISTAS, plRumbo(m), cu[0], cu[1], 'nucleo_m0', (m.d8 && m.d8.lr) || (m.dx < 0 ? -1 : 1)) : { f: 'nucleo_m0', esp: m.dx < 0, v: 90 };
  const car = m.je === 'carga' ? Math.min(1, m.jt / 1.15) : 0;
  let tinte = null; if (B && B.fase === 2 && m.je !== 'abierto') tinte = [1, 0.38, 0.18, 0.16]; if (m.tIso && t - m.tIso < 0.4) tinte = [1, 0.85, 0.55, 0.7 * (1 - (t - m.tIso) / 0.4)]; if (m.tOro && t - m.tOro < 0.5) tinte = [1, 0.95, 0.7, 0.9 * (1 - (t - m.tOro) / 0.5)]; if (car > 0.6 && Math.floor(t * 20) % 2) tinte = [1, 0.95, 0.7, 0.4];
  const jit = car ? (h1(Math.floor(t * 40), 3) - 0.5) * 3 * car : (m.je === 'oro0' ? (h1(Math.floor(t * 30), 5) - 0.5) * 2 : 0);
  m9Spr(pon, m, C.f, { ex: 1 + 0.03 * car, ey: 1 - 0.04 * car, dx: jit, tinte, z: 0, esp: C.esp });
  const c = S(pies(m.x, m.y, 2.6)), pm = pies(m.x, m.y, 2.6);
  // el campo eléctrico aplastado: una hoja de luz perpendicular al vuelo. Cuanto más rápido, más fina y más intensa
  if (pl > 0.05 && (m.je === 'corre' || e === 'entra')) { const ddx = e === 'entra' ? -m.lado : m.dx, ddy = e === 'entra' ? 0 : m.dy, nx = -ddy, ny = ddx; for (let i = -6; i <= 6; i++) { const s = i * 0.75, q = S(pies(m.x + nx * s, m.y + ny * s, 2.2 + 1.2 * Math.cos(i * 0.4))), k = (1 - Math.abs(i) / 7) * pl; j1Bola(q[0], q[1], 5 + 5 * k, [0.4, 0.65, 1], 0.28 * k, 3); PIN.mancha(q[0], q[1], 20, 26, [0.3, 0.55, 1], 0.3 * k, 1.5); }
    for (let i = 0; i < 5; i++) { const s = (i - 2) * 1.4, q0 = S(pies(m.x + nx * s, m.y + ny * s, 0.4)), q1 = S(pies(m.x + nx * s * 2.4, m.y + ny * s * 2.4, 4.6 - Math.abs(i - 2) * 0.6)); j1Borde(q0[0], q0[1], q1[0], q1[1], [0.45, 0.7, 1], 0.3 * pl, 5); }
    foco(pm[0], pm[1], 120, [0.6, 0.85, 1], 2 * pl, 1.2 * pl); PIN.lente(c[0], c[1], 70, 6 * pl); }
  if (m.je === 'abierto') { const late = 0.6 + 0.4 * Math.sin(t * 14), cn = S(pies(m.x, m.y, 2.2)); foco(pm[0], pm[1], 90, AMAR, 2.2 * late, 1); PIN.mancha(cn[0], cn[1] + 6, 44, 44, AMAR, 0.3 * late, 1.6);
    const g = S(pies(m.x, m.y)); PIN.anillo(g[0], g[1], (T.r + 0.6) * R, 3, AMAR, 0.6 * late, true); if (m.jt < 0.4) PIN.lente(cn[0], cn[1], 90, 10 * (1 - m.jt / 0.4)); }
  else if (m.oro && m.je !== 'plasma') { const late = 0.7 + 0.3 * Math.sin(t * 9), g = S(pies(m.x, m.y)); foco(pm[0], pm[1], 130, PL_DORADO, 2.4 * late, 1.3); PIN.mancha(c[0], c[1], 70, 70, PL_DORADO, 0.22 * late, 1.6); PIN.anillo(g[0], g[1], (T.r + 0.8) * R, 3, PL_DORADO, 0.7 * late, true);
    if (t - m.tOro < 0.6) PIN.lente(c[0], c[1], 110, 12 * (1 - (t - m.tOro) / 0.6)); }
  else foco(pm[0], pm[1], 60, NARANJA, 0.7 + 0.8 * car, 0.35 + 0.5 * car);
  if (B && B.fase >= 2 && !m.oro) { foco(pm[0], pm[1], 110, PL_FUEGO, 0.9, 0.4); if (SUENA && azarV() < dtR * 18) { const a = entV(0, 6.283); chispas(c[0] + CX + Math.cos(a) * 40, c[1] + CY + Math.sin(a) * 30, 1, [1, 0.9, 0.6], PL_FUEGO, 20, 70, -Math.PI / 2, 0.5, -80, 0.7); } }
  if (m.je === 'lanza') { const k = clamp(m.jt / 0.55, 0, 1); PIN.mancha(c[0], c[1], 60 * k, 50 * k, PL_FUEGO, 0.4 * k, 1.5); foco(pm[0], pm[1], 140, PL_FUEGO, 2 * k, 1); }
  // el otro núcleo. En el oro pasa rozando por su carril, en el choque llega de frente. Es una moneda de plomo con su hoja de campo
  const otro = (x, y, izq, k) => { const p2 = pies(x, y, 0), fr = M.frames['pb15_v90_p2'] ? 'pb15_v90_p2' : 'nucleo_m0';
    pon({ f: fr, mx: p2[0], my: p2[1], alto: T.alto, ex: fr === 'nucleo_m0' ? 0.18 : 1, ey: 1, esp: izq, alfa: 1, tinte: [0.75, 0.9, 1, 0.25], amb: AMB_S, refl: true, rs: T.rs, z: 0, gx: x, gy: y, orden: pant(x, y)[1] });
    for (let i = -6; i <= 6; i++) { const q = S(pies(x, y + i * 0.75, 2.2 + 1.2 * Math.cos(i * 0.4))); j1Bola(q[0], q[1], 8 - Math.abs(i) * 0.6, [0.65, 0.88, 1], 0.5 * k, 2.6); } foco(p2[0], p2[1] - 40, 140, PL_AZUL, 2.5 * k, 1.5); };
  if (m.je === 'oro1' && Math.abs(m.oroX) < LIM.x + 12) otro(m.oroX, m.oroY, m.oroL > 0, 1);
  if (m.je === 'centro' || m.je === 'choca') { const xw = m.lado2 * (LIM.x + 6), a = S(pant(xw, 0, 2.5)), b = S(pant(m.je === 'choca' ? m.x2 : xw, 0, 2.5));
    PIN.haces.push({ tipo: 0, x0: a[0], y0: a[1], x1: m.je === 'choca' ? b[0] : S(pant(0, 0, 2.5))[0], y1: a[1], edad: m.jt + 1, off: -1, sem: 5 });
    if (m.je === 'choca') { otro(m.x2, 0, m.lado2 > 0, 1); const g = S(pies(0, 0)); PIN.disco(g[0], g[1], 6 * R, BLANCO, 0.08 + 0.12 * Math.min(1, m.jt / 1.3)); PIN.anillo(g[0], g[1], 6 * R, 4, BLANCO, 0.7 + 0.3 * Math.sin(t * 30), true); } }
  if (e === 'entra' && m.jt < 1.85) { const L = m.lado, a = S(pant(L * (LIM.x + 14), m.y, 2.5)), b = S(pant(m.x, m.y, 2.5)); PIN.haces.push({ tipo: 0, x0: a[0], y0: a[1], x1: b[0], y1: b[1], edad: m.jt, off: -1, sem: 3 }); }
}
function plDibujaPlasma(m, S, t) {
  const B = G.jefe, muere = m.e9 === 'muere', u0 = muere ? m.jt : 9, imp = muere ? clamp(u0 / 0.5, 0, 1) : 0;
  if (muere && u0 > 0.5) { if (m.gotita && !m.gotaG) plGotita(m, S, t); return; }
  const R = (muere ? plRadio({ hp: 0 }) * (1 - 0.8 * imp) : plRadio(m)) * M.PXM, g = S(pies(m.x, m.y)), p = S(pies(m.x, m.y, 1.4)), SE = M.SE, nace = Math.min(1, m.jt / 0.4), Rv = R * (0.3 + 0.7 * nace), k = clamp((plTemp(m, B) - PL_TC) / (PL_T0 - PL_TC), 0, 1), lat = 0.9 + 0.1 * Math.sin(t * 7), ax = 0.62;
  const ola = m.ola, kk = ola ? clamp(1 - (ola.t1 - t), 0, 1) : 0, bx = 1 + 0.12 * kk;      // antes de empujar, la almendra se hincha por los lados cortos
  const rojo = mezcla([0.9, 0.18, 0.05], [0.55, 0.75, 1], imp), naranja = mezcla([1, 0.45, 0.1], [0.75, 0.9, 1], imp), amarillo = mezcla([1, 0.85, 0.45], [1, 1, 1], imp);
  // el suelo de debajo: quemado y la raya de lo que quema
  PIN.sombra(g[0], g[1], R * ax * 1.2, R * SE * 1.1, 0.45); PIN.mancha(g[0], g[1], R * ax * 1.15, R * SE * 1.05, [1, 0.35, 0.08], 0.3, 1.2);
  for (let i = 0; i < 36; i++) { const a = i / 36 * 6.283, x = g[0] + Math.cos(a) * R * ax * 0.95 * bx, y = g[1] + Math.sin(a) * R * SE * 0.95; PIN.disco(x, y, 2.2, [1, 0.5, 0.15], 0.5 + 0.3 * Math.sin(t * 6 + i)); }
  // la gota: capas de color que no se queman a blanco, grumos que giran y una membrana que tiembla
  PIN.mancha(p[0], p[1], Rv * ax * 1.2 * bx, Rv * 0.98, rojo, 0.42 * lat, 1.1); PIN.mancha(p[0], p[1], Rv * ax * 0.95 * bx, Rv * 0.78, naranja, 0.4, 1.3); PIN.mancha(p[0], p[1], Rv * ax * 0.5, Rv * 0.44, amarillo, 0.2 + 0.25 * k + 0.6 * imp, 1.7);
  for (let i = 0; i < 8; i++) { const a = t * 0.8 + i * 0.785, rr = Rv * (0.45 + 0.1 * Math.sin(t * 2 + i)); PIN.mancha(p[0] + Math.cos(a) * rr * ax, p[1] + Math.sin(a) * rr * 0.78, Rv * 0.3, Rv * 0.24, i % 2 ? [1, 0.3, 0.06] : [1, 0.62, 0.2], 0.4, 1.4); }
  { let px = null, py = null; for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, w = 1 + 0.05 * Math.sin(a * 5 + t * 6) + 0.03 * Math.sin(a * 9 - t * 9), x = p[0] + Math.cos(a) * Rv * ax * w * (1 + (bx - 1) * Math.pow(Math.abs(Math.cos(a)), 3)), y = p[1] + Math.sin(a) * Rv * 0.82 * w; if (px !== null) { j1Banda(px, py, x, y, 5, [1, 0.5, 0.12], 1.3); j1Banda(px, py, x, y, 1.8, amarillo, 1.5); } px = x; py = y; } }
  // los quarks y antiquarks sueltos, de su color, nadando
  for (let i = 0; i < 46; i++) { const a = i * 2.4 + t * (0.5 + h1(i, 1) * 1.6) * (i % 2 ? 1 : -1), rad = Rv * 0.85 * Math.sqrt(h1(i, 3)) * (0.8 + 0.2 * Math.sin(t * 3 + i)), x = p[0] + Math.cos(a) * rad * ax, y = p[1] + Math.sin(a) * rad * 0.78, c = [QR, QG, QB][i % 3];
    if (i % 2) PIN.anillo(x, y, 2.6, 1.3, ANTI(c), 0.95); else PIN.disco(x, y, 3, c, 0.95); if (i % 6 === 0) PIN.linea(x, y, x + Math.cos(t * 3 + i) * 7, y + Math.sin(t * 3 + i) * 5, 1, [0.45, 1, 0.65], 0.9, 2.5); }
  if (ola) for (const sg of [-1, 1]) { const q = [p[0] + sg * Rv * ax * 0.98 * bx, p[1]]; PIN.mancha(q[0], q[1], 26 + 34 * kk, 46 + 40 * kk, amarillo, 0.5 * kk, 1.4); j1Bola(q[0], q[1], 8 + 12 * kk, [1, 0.6, 0.2], 0.7 * kk, 2); }
  PIN.lente(p[0], p[1], Rv * 0.9, 4 + 10 * imp); const pm = pies(m.x, m.y, 1.4); foco(pm[0], pm[1], R * 1.5, muere ? [0.7, 0.9, 1] : NARANJA, 1.3 * lat, 0.8);
}
// la gota que sobrevive a la congelación. Pequeña, hierve, encoge y se apaga antes de que acabe la muerte
function plGotita(m, S, t) {
  const u = clamp((m.jt - 0.5) / Math.max(0.5, (m.durMuere || 3.4) - 0.5), 0, 1), R = M.PXM * 1.5 * (1 - 0.75 * u) * (1 + 0.06 * Math.sin(t * 11)), x = m.fx0 === undefined ? m.x : m.fx0, y = m.fy0 === undefined ? m.y : m.fy0, g = S(pies(x, y)), p = S(pies(x, y, 1.1)), al = 1 - Math.max(0, (u - 0.8) / 0.2);
  PIN.sombra(g[0], g[1], R * 0.9, R * 0.5, 0.4 * al); PIN.mancha(p[0], p[1], R * 1.4, R * 1.2, [0.9, 0.2, 0.05], 0.5 * al, 1.2); PIN.mancha(p[0], p[1], R, R * 0.85, [1, 0.5, 0.12], 0.6 * al, 1.4); PIN.mancha(p[0], p[1], R * 0.45, R * 0.4, [1, 0.88, 0.5], 0.5 * al, 1.7);
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * (1 + h1(i, 2)) * (i % 2 ? 1 : -1), r = R * 0.7 * Math.sqrt(h1(i, 4)); PIN.disco(p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r * 0.85, 2.2, [QR, QG, QB][i % 3], 0.95 * al); }
  for (const s of [-1, 1]) PIN.disco(p[0] + s * R * 0.32, p[1] - R * 0.2, 2.6, [1, 1, 0.9], 0.9 * al);      // dos burbujas que hacen de ojos, como la Gota
  foco(pies(x, y, 1)[0], pies(x, y, 1)[1], R * 3, NARANJA, 1.2 * al, 0.7 * al);
}
// ---------- la sala: el haz en el suelo, rejillas al rojo en la fase 2 y escombros ----------
function plSala(m, S) {
  const t = G.t, B = G.jefe, e = m.e9, fase = B ? B.fase : 3, R = M.PXM;
  const osc = e === 'entra' ? Math.min(1, m.jt / 0.6) * (m.jt > 3.4 ? Math.max(0, 1 - (m.jt - 3.4) / 1.2) : 1) : 0; if (osc > 0) { const c = S(pies(0, 0)); for (let i = 0; i < 5; i++) PIN.sombra(c[0] + (i - 2) * 260, c[1], 300, 260, 0.6 * osc); }
  // la línea del haz por la que llegó, de pared a pared, con flechas que corren. En el oro, la del núcleo que pasa rozando
  const y0 = (m.je === 'oro0' || m.je === 'oro1') && m.oroY !== undefined ? m.oroY : m.y0 === undefined ? 0 : m.y0, al = e === 'entra' ? Math.min(1, m.jt / 0.8) : 0.25 + (fase === 3 && (m.je === 'centro' || m.je === 'choca' || m.je === 'oro0' || m.je === 'oro1') ? 0.6 : 0);
  if (al > 0.05) { const a = S(pies(-LIM.x, y0)), b = S(pies(LIM.x, y0)); PIN.linea(a[0], a[1], b[0], b[1], 22, [0.3, 0.55, 1], 0.12 * al, 1.5); j1Borde(a[0], a[1] - 11, b[0], b[1] - 11, [0.45, 0.7, 1], 0.4 * al, 4); j1Borde(a[0], a[1] + 11, b[0], b[1] + 11, [0.45, 0.7, 1], 0.4 * al, 4);
    const dir = m.je === 'oro0' || m.je === 'oro1' ? -(m.oroL || 1) : -(m.lado || 1); for (let x = -LIM.x + ((t * 9 * dir) % 4 + 4) % 4; x < LIM.x; x += 4) { const q = S(pies(x, y0)), q2 = S(pies(x + dir * 1.2, y0)); j1Borde(q[0], q[1] - 8, q2[0], q2[1], [0.55, 0.8, 1], 0.6 * al, 4); j1Borde(q[0], q[1] + 8, q2[0], q2[1], [0.55, 0.8, 1], 0.6 * al, 4); } }
  if (e === 'entra' && m.jt < 1.4) { const u = m.jt / 1.4, x = m.lado * (LIM.x - 7), q = S(pies(x, y0)); PIN.disco(q[0], q[1], 4.5 * R, [1, 0.3, 0.2], 0.1 + 0.15 * Math.abs(Math.sin(t * 10))); PIN.anillo(q[0], q[1], 4.5 * R, 4, [1, 0.35, 0.25], 0.8 * (0.5 + 0.5 * Math.sin(t * 12)), true); ktxMundo('BEAM INCOMING', q[0], q[1] - 70, Math.min(1, u * 3)); }
  if (m.je === 'oro0') { const q = S(pies(clamp(m.x - m.oroL * 9, -LIM.x + 8, LIM.x - 8), y0)); ktxMundo('NUCLEUS INCOMING', q[0], q[1] + (m.oroY > m.y ? -40 : 40), Math.min(1, m.jt * 3)); }      /* del lado del carril que no es el jefe, y lejos de la placa de arriba */
  // fase 2 y 3: las rejillas del suelo al rojo y el calor sube
  const calor = fase >= 2 && e !== 'entra' && !m.oro ? (fase === 3 ? 1 : 0.55) : 0; if (calor > 0) { for (let i = 0; i < 9; i++) { const x = -22 + i * 5.5, y = ((i * 7) % 5 - 2) * 4.5, q = S(pies(x, y)), l = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.3); PIN.mancha(q[0], q[1], 60, 30, PL_FUEGO, 0.12 * calor * l, 1.4); }
    if (SUENA && azarV() < 0.5 * calor) { const x = CX + entV(0, VW), y = CY + entV(VH * 0.3, VH); G.part.push({ x, y, vx: entV(-6, 6), vy: entV(-40, -20), g: -10, v: entV(0.6, 1.2), t: 0, c0: [1, 0.8, 0.4], c1: [0.8, 0.2, 0.05], tam: 1 }); } }
}
// ---------- en inglés todo lo que ve quien juega. datos.js trae el plomo en castellano y la galería lo enseñaba así ----------
if (typeof FICHAS !== 'undefined' && FICHAS.nucleo) Object.assign(FICHAS.nucleo, { n: 'The Big One', real: 'Lead 208', fam: 'Atomic nucleus', carga: '+82', masaTxt: 'As much as 206 protons', comp: '82 protons and 126 neutrons',
  vidaReal: 'Stable', siente: 'All three', cuadro: 'pb15_v135_q0', aviso: 'Flat as a coin until it crashes. Then its core opens.',
  ataca: 'It charges flat as a coin. Hot, it boils off neutrons in high arcs and sends a photon pulse when it grazes you. At the end it turns to gold for a moment, then melts into quark gluon plasma.',
  truco: 'Flat and closed, hits glance off. When it crashes it opens and the hot core takes double. Gold is open too. In the plasma, stay off the short sides of the almond.',
  dato: 'At the LHC lead nuclei that pass close without touching can knock protons off each other with light. Three fewer protons and lead is gold.',
  fid: 'Simplified', fidTxt: 'It is flattened by its speed, boils off neutrons and turns to gold. All of that is real. The core that opens is a game device.',
  practica: { que: ['A whole lead nucleus. 82 protons and 126 neutrons, flattened by its speed.', 'It waits at the end of level two. This one is lighter, for practice.'],
    ataca: ['Yellow lines draw its lane, then it charges. Leave the lane sideways.', 'Closed, almost everything bounces off. It opens after it crashes into a wall.'],
    mata: ['Make it crash, then hit it while it is open. The Photon and the Gluon both bite.', 'The Gluon knocks neutrons out of it. Real nuclei chip like that too.'],
    meta: 'Your turn. Break the nucleus.', fuerza: 1, n: 1, jefe: true, quien: 'souto',
    sale: () => { if (typeof window === 'undefined' || !window.__saca) return null; const m = window.__saca('nucleo'), B = G.jefe; if (B && B.m) { B.m.hp = B.m.hpAnt = Math.round(B.hpMax * 0.6); return B.m; } return m || null; } } });
if (typeof TAM_REAL !== 'undefined') TAM_REAL.nucleo = 'About six and a half protons across. 5.5 femtometres';
if (typeof CAUSAS !== 'undefined' && CAUSAS.nucleo) CAUSAS.nucleo = ['The lead nucleus ran you over', 'Its lane warns you a second ahead. Step out sideways and shoot it when it crashes.'];
if (typeof MUERTE_POR !== 'undefined' && MUERTE_POR.nucleo) MUERTE_POR.nucleo = { q: 'souto', l: 'Two hundred and eight protons and neutrons against {n}. Hardly fair.' };
if (typeof HECHOS !== 'undefined') for (const h of HECHOS) if (h[0] === 'nucleo') { h[1] = (G) => G.jefeGanado > 0 && (G.jefeTipo === 'plomo' || G.jefeTipo === 'nucleo'); h[2] = 'A lead nucleus carries 208 nucleons'; }      /* en los niveles el jefe es nucleo y no plomo */
// Valen los dos
if (typeof ATUENDOS !== 'undefined') for (const A of ATUENDOS) if (A.id === 'plomo') A.abre = (r) => ((r.jefe_plomo || 0) + (r.jefe_nucleo || 0)) >= 1;
if (typeof BESTIARIO !== 'undefined' && BESTIARIO.nucleo) BESTIARIO.nucleo.sala = [
  ['What it is here', 0, 'The boss of level 2. A whole lead nucleus, 208 nucleons. It comes in along the beam line flat as a coin, because it moves at almost the speed of light, and slams into the wall.', 'At 2.68 TeV per nucleon its Lorentz factor is about 2900. Its electric field is squashed flat too. You see it as a sheet of blue light when it charges.'],
  ['Phase one, the coin', 0, 'It crawls to you and charges along a yellow corridor that fills on the floor. Touching it takes 18, the charge 26.', 'Flat and closed, your hits glance off at half strength. When it crashes into a wall or a lead block it opens for 2.6 s and its hot core takes double.'],
  ['Phase two, evaporation', 0, 'Hot now, it boils off neutrons. They fly in high arcs and land where an orange disc fills on the floor. Lead 208 becomes 207, 206 and 205. Its protons stay, held in by their own charge.', 'One charge in three grazes past you. Its flattened field releases a photon pulse in a white disc 4.6 m wide.'],
  ['Phase three, gold and plasma', 0, 'Another nucleus grazes past along a blue lane. Its light knocks out three protons, and for a few seconds the lead is gold and open. Then it comes back head on and they melt into quark gluon plasma shaped like an almond.', 'Inside the almond it burns. Every hit cools it. It freezes into hadrons at the edge, with extra kaons. At 155 MeV it freezes for good.'],
  ['*How to win', 0, 'Wear its health down with any force. Phase one, bait it into the wall and punish the open core. Phase two, keep moving and never stand in a disc. When it turns gold, leave the blue lane and the ring, then hit it hard. Phase three, fight from the long sides.']];
if (typeof BESTIARIO !== 'undefined' && BESTIARIO.nucleo) BESTIARIO.nucleo.rompe = [
  ['Closed', 0, 'While it crawls and charges it is flat as a coin. Every force still hurts it, at a little over half strength. Hits glance off its squashed face.'],
  ['Open', 0, 'After it crashes it opens for about two and a half seconds. The hot core takes double from everything. The Gluon also chips nucleons off it. The W turns a neutron into a proton inside it.'],
  ['*Gold', 0, 'When light knocks out three protons it is gold for a few seconds and takes double, like the open core.'],
  ['The plasma', 0, 'In the soup colour is screened, so the Gluon grips a little less. The Photon and the W hit it fully. Every hit cools it toward 155 MeV.']];
