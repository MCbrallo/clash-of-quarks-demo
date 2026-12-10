// Punta del emisor en cada una de las ocho poses de disparo, en píxeles desde los pies. Medida en los fotogramas fisico_*_d1 del atlas.
const BOCA8 = { 0: [0, -4], 45: [16, -10], 90: [22, -19], 135: [16, -29], 180: [-1, -36], 225: [-16, -29], 270: [-22, -19], 315: [-16, -10] };
// De la simulación al pintor: qué se ve en cada fotograma. Aquí viven la cámara, los focos, las crestas eléctricas, los avisos y el marcador.
'use strict';
const AMB_S = [0.52, 0.58, 0.8], AMB_F = [0.86, 0.88, 0.96];
let SACUDE = 1;                                                     // 0 si en ajustes se quita la sacudida de cámara
let CINE = null;      /* la cinemática toma la cámara: { cam: [x, y], vel } en píxeles del mapa */
let FOC = [], CX = 0, CY = 0, PX = 0, PY = 0, estelaJ = [], ultTiroV = -9, LUZ_JEFE = 0;
const LZV = { on: false, t0: -9, t1: -9, k: 0 };      /* el láser que se ve: cuándo se encendió y se apagó, y lo gordo que va */
function foco(mx, my, r, col, fz, lf, mx2, my2) {                    // coordenadas de mapa. Va al búfer de luz y, si lf > 0, también ilumina personajes
  if (mx2 === undefined) PIN.foco(mx - CX, my - CY, r, col, fz); else PIN.foco(mx - CX, my - CY, r, col, fz, mx2 - CX, my2 - CY);
  if (lf > 0) FOC.push({ x: mx, y: my, x2: mx2, y2: my2, col, lf });
}
function luces(px, py, alto) {
  const out = [], hy = py - alto * 0.6;
  for (const f of FOC) { let lx = f.x, ly = f.y; if (f.x2 !== undefined) { const abx = f.x2 - f.x, aby = f.y2 - f.y, q = clamp(((px - f.x) * abx + (hy - f.y) * aby) / (abx * abx + aby * aby || 1), 0, 1); lx = f.x + abx * q; ly = f.y + aby * q; }
    const dx = lx - px, dy = -(ly - hy), dd = Math.hypot(dx, dy) || 1, k = Math.min(1.1, f.lf * 150 / (dd + 90)); if (k > 0.05) out.push([dx / dd, dy / dd, k, f.col[0], f.col[1], f.col[2]]); }
  const bx = px - M.baliza[0], by = py - M.baliza[1], bd = Math.hypot(bx, by), ba = (25 + G.t * 190) * Math.PI / 180; let w = 0;      // la baliza roja les da cuando les pasa por encima
  for (let k = 0; k < 2; k++) { let da = Math.abs(((Math.atan2(by, bx) - ba - k * Math.PI) % 6.2832 + 9.4248) % 6.2832 - Math.PI); w += Math.pow(clamp(1 - da / 0.34, 0, 1), 1.5) * Math.pow(clamp(1 - bd / 360, 0, 1), 1.2); }
  if (w > 0.08) out.push([-bx / (bd || 1), by / (bd || 1), 0.7 * w, 1, 0.2, 0.15]);
  out.sort((a, b) => b[2] - a[2]); return out;
}
function panDe(x, y) { return clamp((pies(x, y)[0] - CX - VW / 2) / 380, -1, 1); }          // dónde suena cada cosa, a izquierda o derecha
function calor(px, py) { let c = 0.35; for (const f of M.fuegos) { const d = Math.hypot(px - (f[0] - PX), py - (f[1] - PY)); c += Math.pow(Math.max(0, 1 - d / (f[2] * 4.6)), 1.6); } return Math.min(1.3, c); }
// La cresta eléctrica de todo lo que tiene carga. No es un dibujo fijo: se rehace catorce veces por segundo, late, echa ramas y, cuando el bicho carga, salta al suelo.
function cresta(m, x0, y0, f, esp, ey, carga, alfa) {
  const t = G.t, prot = m.t === 'proton' || m.t === 'muon' || m.t === 'nucleo', base = m.t === 'nucleo' ? 30 : m.t === 'proton' ? 20 : m.t === 'muon' ? 12 : 14, late = 1 + 0.16 * Math.sin(t * 23 + m.id) + 0.1 * Math.sin(t * 61 + m.id * 3), lg = base * carga * late, sem = m.id * 31 + Math.floor(t * 14) * 7;
  const puntas = [];
  f.anc.forEach((a, i) => {
    const ax = x0 + (esp ? f.w - a[0] : a[0]), ay = y0 + a[1] * ey, lado = prot ? ((a[0] < f.px) !== esp ? -1 : 1) : (esp ? -1 : 1), dx = lado * (prot ? 0.42 : 0.3), dy = -1, dl = Math.hypot(dx, dy);
    const tx = ax + dx / dl * lg, ty = ay + dy / dl * lg; puntas.push([tx, ty]);
    const parp = h1(sem + i, 2) < 0.12 ? 0.35 : 1;                // de vez en cuando se apaga un instante, como una chispa de verdad
    relampago(ax, ay, tx, ty, sem + i * 13, 3.6 * Math.min(carga, 1.7), 2.0 + 0.5 * (carga - 1), AMAR, alfa * parp, 0.36 + 0.2 * (carga - 1), 3.4);
    if (h1(sem + i, 4) < 0.5) relampago(ax, ay, tx + (h1(sem, 5) - 0.5) * 8, ty + 3, sem + i * 29 + 5, 4.5, 0.9, [1, 0.97, 0.7], alfa * 0.55 * parp, 0, 2.5);
    if (SUENA && azarV() < 0.12 * carga) G.part.push({ x: tx + CX, y: ty + CY, vx: entV(-30, 30), vy: entV(-50, 0), g: 140, v: 0.25, t: 0, c0: [1, 1, 0.8], c1: AMAR, tam: 1 });
  });
  if (carga > 1.25) {                                                // cargado: arcos entre crestas, al suelo y al acero más cercano
    const k = Math.min(1, (carga - 1.25) / 0.9), s2 = m.id * 17 + Math.floor(t * 20) * 3;
    if (puntas.length > 1 && h1(s2, 1) < 0.75) relampago(puntas[0][0], puntas[0][1], puntas[1][0], puntas[1][1], s2, 5, 1.2, [1, 0.97, 0.7], alfa * k, 0.2, 3);
    for (const p of puntas) { if (h1(s2 + p[0], 3) < 0.55 * k) { const gx = p[0] + (h1(s2, 6) - 0.5) * 50, gy = y0 + f.h * ey + (h1(s2, 7) - 0.3) * 8; relampago(p[0], p[1], gx, gy, s2 + 9, 6, 1.0, AMAR, alfa * 0.8 * k, 0.25, 3); PIN.mancha(gx, gy, 7, 4, AMAR, 0.6 * k, 1.5); } }
    foco(x0 + f.w / 2 + CX, y0 + CY, 18, AMAR, 0.5 + 1.4 * k, 0.25 + 0.6 * k);
    if (SUENA) SON.chisporroteo(m.x, m.y, 0.6 + k);                 // solo si el mundo corre: en pausa no suena
  }
}
let SUENA = true;
const TXT_MUNDO = [];      // letras grandes en el mundo (la W de un par cerrado). Las pinta el marcador encima del lienzo
function ktxMundo(s, x, y, al) { TXT_MUNDO.push({ s, x, y, al }); }
// El láser. Sale de la punta del emisor y llega hasta lo primero que lo para, mirado en cada fotograma con laserMira.
// Sin nada delante sigue hasta su alcance, que pasa del borde de la pantalla, o hasta el muro, y la punta se deshace.
// Capas: halo ámbar que respira, banda crema y núcleo blanco fino. Por dentro corren fotones gemelos a la luz del juego, 34 m/s, como el perno.
// Contra un bicho acaba en el borde de su silueta, no encima. Allí un punto blanco, un aro al rojo, chispas y algo de vapor.
// Arranca en 80 ms, engorda mientras sigue al mismo blanco y al soltar la cola se despega del emisor y corre hasta el final en 150 ms.
function pintaLaser(J, t, dtR, pj, bocaX, bocaY) {
  const k = LZV.k, sube = LZV.on ? clamp((t - LZV.t0) / 0.08, 0, 1) : 1, baja = LZV.on ? 0 : clamp((t - LZV.t1) / 0.15, 0, 1), ux = J.fx, uy = J.fy, bx = J.x + ux * 1.79, by = J.y + uy * 1.41;
  const R = laserMira(bx, by, ux, uy, INSTRUMENTOS.laser.alcance, true), sv = R.o ? Math.max(0, R.s - 0.95) : R.s, A = [pj[0] + bocaX - CX, pj[1] + bocaY - CY], E = pies(bx + ux * sv, by + uy * sv, 0.9);      // el plomo lo para en su cara, no en el centro
  let Bx = E[0] - CX, By = E[1] - CY; const tope = R.m ? 1 : R.o || R.muro ? 2 : 0;
  if (R.m) { const m = R.m, T = TIPOS[m.t], f = pies(m.x, m.y, m.z || 0), h = T.alto, ex = f[0] - CX, ey = f[1] - CY - h * 0.45, rx = Math.max(5, T.rs[0] * 1.15), ry = h * 0.47;      // la silueta del bicho, una elipse en pantalla
    const dx = Bx - A[0], dy = By - A[1], px = (A[0] - ex) / rx, py = (A[1] - ey) / ry, qx = dx / rx, qy = dy / ry, a2 = qx * qx + qy * qy, b2 = 2 * (px * qx + py * qy), c2 = px * px + py * py - 1, di = b2 * b2 - 4 * a2 * c2;
    if (di >= 0 && a2 > 1e-6) { const q = (-b2 - Math.sqrt(di)) / (2 * a2); if (q > 0 && q < 1) { Bx = A[0] + dx * q; By = A[1] + dy * q; } }
    else { const s2 = Math.max(0, R.s - T.r * 0.8), E2 = pies(bx + ux * s2, by + uy * s2, 0.9); Bx = E2[0] - CX; By = E2[1] - CY; } }      // si la línea no cruza la elipse, se para en la cara de delante
  const dx = Bx - A[0], dy = By - A[1], Ln = Math.hypot(dx, dy) || 1, vx = dx / Ln, vy = dy / Ln, nx = -vy, ny = vx, P = (q) => [A[0] + vx * q, A[1] + vy * q];
  const e1 = 1 - (1 - sube) * (1 - sube), e0 = baja * (2 - baja), oculto = bocaY < -32 && vy < -0.6;      // de espaldas el emisor queda tras la cabeza: el rayo asoma por encima
  const q0 = Math.max(e0 * Ln, oculto ? Math.min(Ln, 9) : 0), q1 = e1 * Ln; if (q1 - q0 < 0.5) return;
  const br = 0.5 + 0.5 * Math.sin(t * 15.7), ch = 0.9 + 0.1 * Math.sin(t * 61 + 1.3), w = (1 - baja) * (0.45 + 0.55 * e1);      // respira a 2,5 por segundo y tiembla fino
  const hal = 6 + 8 * k + 1.5 * br, wb = (3 + 4 * k) * w, wc = (1.6 + 1.8 * k) * w, punta = tope ? 0 : Math.min(80, Ln * 0.35) * e1, qa = Math.max(q0, q1 - punta);
  const capa = (s0, s1, al) => { if (s1 - s0 < 0.5) return; const a = P(s0), b = P(s1);
    if (PIN.efectoR) { const l = s1 - s0; PIN.efectoR((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, vx, vy, l / 2 + 1, (6.5 + 6 * k) * w, [1, 0.42, 0.1], (0.8 + 0.2 * br) * al * w, 6, Math.min(0.3, 6 / l), 0.7, l / 7); PIN.efectoR((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, vx, vy, l / 2 + 1, (2.8 + 2.5 * k) * w, [1, 0.66, 0.24], 0.85 * al * w, 7, Math.min(0.3, 6 / l), 0.8, 0); }      // el haz tiene cuerpo, una banda ámbar rellena con los frentes de onda que corren. A 844x390 ya no es un hilo
    PIN.linea(a[0], a[1], b[0], b[1], 1, AMBAR, (1.25 + 0.45 * br) * al * w, hal);      // halo: solo resplandor, ámbar
    PIN.linea(a[0], a[1], b[0], b[1], 1, NARANJA, (0.35 + 0.15 * br) * al * w, hal * 2.2);      // y otro más ancho y tenue, rojizo
    PIN.linea(a[0], a[1], b[0], b[1], 1, [1, 0.62, 0.16], 1.5 * al * ch * w, wb * 0.8);      // banda: resplandor ámbar intenso pegado al núcleo
    PIN.linea(a[0], a[1], b[0], b[1], wc, [1, 0.93, 0.78], al, 1.1); };                            // núcleo, crema y no blanco puro
  capa(q0, qa, 1);
  if (q1 - qa > 0.5) { const F = [0.7, 0.45, 0.24, 0.09]; for (let i = 0; i < 4; i++) capa(qa + (q1 - qa) * i / 4, qa + (q1 - qa) * (i + 1) / 4, F[i]); }      // la punta se deshace
  const deja = (q) => q <= qa ? 1 : Math.max(0, 1 - (q - qa) / Math.max(1, q1 - qa));
  // fotones gemelos: van de dos en dos, en fase, a 34 m/s.
  const ppm = Math.hypot(ux * M.PXM, uy * M.SE * M.PXM), v = 34 * ppm, sp = 28, ond = wc * 0.5 + 1.6 + 1.2 * k;
  for (let tanda = 0; tanda < 2; tanda++) { const at = tanda ? clamp(k * 2.2 - 0.8, 0, 1) : 1; if (at <= 0) continue;
    for (let q = ((t * v + tanda * sp * 0.5) % sp) + q0; q < q1; q += sp) { const al = deja(q) * at * (1 - baja), o = ond + 0.9 * Math.sin(q * 0.23 - t * 9); if (al < 0.05) continue; const a = P(q), b = P(Math.min(q1, q + 3 + 2 * k));
      if (!tanda) PIN.linea(a[0], a[1], b[0], b[1], 1, [1, 0.7, 0.3], 0.6 * al, wb * 0.8 + 2.5);      // la banda se hincha un poco al pasar el pulso
      const af = (0.5 + 0.45 * k) * al; PIN.linea(a[0] + nx * o, a[1] + ny * o, b[0] + nx * o, b[1] + ny * o, 1.8, [1, 0.92, 0.75], af, 1.8); PIN.linea(a[0] - nx * o, a[1] - ny * o, b[0] - nx * o, b[1] - ny * o, 1.8, [1, 0.92, 0.75], af, 1.8); } }
  if (sube < 1) { const F = P(q1); PIN.linea(F[0] - vx * 2, F[1] - vy * 2, F[0], F[1], 3, BLANCO, 1, 3); }      // la cabeza del rayo mientras sale
  // la boca: destello en estrella en la punta del emisor, un fogonazo al encender y la luz que tiñe al físico
  const fl = (0.75 + 0.25 * br) * (1 - baja), arr = clamp((t - LZV.t0) / 0.14, 0, 1), F1 = P(q1);
  PIN.mancha(A[0], A[1], 11 + 7 * k, 11 + 7 * k, AMBAR, 0.85 * fl, 1.8);
  if (!oculto) { const s1 = (6 + 5 * k) * fl * ch, s2 = (3 + 2 * k) * fl; PIN.linea(A[0] - vx * 2, A[1] - vy * 2, A[0] + vx * s1, A[1] + vy * s1, 1.5 + k, BLANCO, fl, 2.2); PIN.linea(A[0] - nx * s2, A[1] - ny * s2, A[0] + nx * s2, A[1] + ny * s2, 1, [1, 0.9, 0.6], 0.9 * fl, 2); }
  if (LZV.on && arr < 1) { PIN.anillo(A[0], A[1], 3 + 14 * arr, 1.5, [1, 0.9, 0.6], 1 - arr); PIN.mancha(A[0], A[1], 8 + 14 * (1 - arr), 8 + 14 * (1 - arr), BLANCO, 1 - arr, 1.6); }
  foco(A[0] + CX, A[1] + CY, 12 + 8 * k, AMBAR, 0.9 * fl, 0.22, F1[0] + CX, F1[1] + CY);
  // donde pega: luz que se escapa por detrás de la silueta, punto blanco, aro al rojo que respira, ondas de calor, chispas hacia ti y vapor que sube
  if (!tope || sube < 1 || baja >= 1) return; const Ix = Bx, Iy = By, hk = 1 - baja, back = Math.atan2(-vy, -vx), bicho = tope === 1;
  PIN.mancha(Ix, Iy, 14 + 14 * k, 14 + 14 * k, bicho ? AMBAR : [1, 0.6, 0.3], 0.8 * hk, 1.8);
  PIN.linea(Ix - vx, Iy - vy, Ix, Iy, 1.5 + 1.5 * k, BLANCO, hk, 2.5);
  const rc = (2.5 + 3.5 * k) * (0.9 + 0.1 * br); let ox = Ix + rc, oy = Iy; for (let i = 1; i <= 8; i++) { const a = i * 0.785, x = Ix + Math.cos(a) * rc, y = Iy + Math.sin(a) * rc; PIN.linea(ox, oy, x, y, 1, [1, 0.42, 0.12], 0.8 * hk, 1.6); ox = x; oy = y; }
  const ph = (t * 4) % 1; PIN.anillo(Ix, Iy, 3 + (10 + 8 * k) * ph, 1.2, NARANJA, 0.6 * (1 - ph) * hk);
  foco(Ix + CX, Iy + CY, 16 + 10 * k, AMBAR, hk, 0.18);
  if (!SUENA || baja > 0) return;
  if (azarV() < dtR * (bicho ? 30 + 90 * k : 22)) chispas(Ix + CX, Iy + CY, k > 0.6 ? 2 : 1, BLANCO, AMBAR, 60, 170 + 90 * k, back, 0.95, 160, 0.32);
  if (azarV() < dtR * (bicho ? 6 + 12 * k : 8)) G.part.push({ x: Ix + CX + entV(-3, 3), y: Iy + CY + entV(-3, 2), vx: Math.cos(back) * 12 + entV(-8, 8), vy: entV(-34, -16), g: -14, v: entV(0.55, 0.95), t: 0, c0: [0.62, 0.56, 0.5], c1: [0.1, 0.1, 0.13], tam: 2 });
}
function dibuja(dtR, raton) {
  SUENA = dtR > 0; TXT_MUNDO.length = 0; const J = G.J, t = G.t; PIN.limpia(); FOC = [];
  // ----- cámara: sigue al físico, se adelanta un poco hacia donde apunta y tiembla con los golpes -----
  const pj = pies(J.x, J.y), ox = clamp(pj[0] - VW * 0.5 + J.fx * 30, 0, M.W - VW), oy = clamp(pj[1] - VH * 0.58 - J.fy * 16, 0, M.H - VH), kc = 1 - Math.exp(-dtR * 5);
  if (CINE && CINE.cam) { const k2 = 1 - Math.exp(-dtR * (CINE.vel || 1.5)); G.cam.x += (clamp(CINE.cam[0], 0, M.W - VW) - G.cam.x) * k2; G.cam.y += (clamp(CINE.cam[1], 0, M.H - VH) - G.cam.y) * k2; } else { G.cam.x += (ox - G.cam.x) * kc; G.cam.y += (oy - G.cam.y) * kc; }
  const pk = J.retro * J.retro * (J.patada || 0);                   // patada de cámara: hacia atrás con Fotón y W, hacia delante con el látigo
  const camx = clamp(G.cam.x + G.tiemblo * SACUDE * Math.sin(t * 95) - J.fx * pk, 0, M.W - VW), camy = clamp(G.cam.y + G.tiemblo * SACUDE * Math.cos(t * 81) + J.fy * pk * 0.7, 0, M.H - VH);
  CX = Math.round(camx); CY = Math.round(camy); PX = Math.round((CX + VW / 2 - M.W / 2) * M.PARALAJE); PY = Math.round((CY + VH / 2 - M.H / 2) * M.PARALAJE);
  const S = (p) => [p[0] - CX, p[1] - CY];
  // ----- focos fijos: los incendios suben por el cristal y la rotura -----
  M.fuegos.forEach((f, k) => { const fl = 0.26 * (0.5 * Math.sin(t * 17 + k * 2.3) + 0.3 * Math.sin(t * 31 + k * 5.1) + 0.2 * Math.sin(t * 7.3 + k * 1.7)); foco(f[0] - PX, f[1] - PY - 8, 64, NARANJA, 0.34 * (1 + fl * 2.2), 0);
    if (azarV() < dtR * 9) G.part.push({ x: f[0] - PX + entV(-20, 20), y: f[1] - PY + entV(-10, 4), vx: entV(-8, 14), vy: entV(-70, -30), g: -12, v: entV(0.8, 1.6), t: 0, c0: [1, 0.8, 0.35], c1: [0.8, 0.2, 0.05], tam: 1 }); });
  const rx = M.roto[0] - PX, ry = M.roto[1] - PY; foco(rx, ry, 46, [0.6, 0.9, 1], 0.45, 0.2);
  if (azarV() < dtR * 70) G.part.push({ x: rx, y: ry, vx: entV(20, 110) * Math.cos(entV(-1.2, 1.8)), vy: entV(20, 110) * Math.sin(entV(-1.2, 1.8)) * 0.85, g: 150, v: 0.55, t: 0, c0: BLANCO, c1: [0.5, 0.9, 1], tam: 1 });
  // ----- cicatrices del cristal -----
  for (const c of G.calcos) { const hq = c.frio ? 0 : Math.max(0, 1 - (t - c.t0) / 1.5), p = S(pant(c.x, c.y)); p[1] += 5;
    if (hq > 0.7) PIN.calcos.push({ f: c.f, x: p[0], y: p[1], col: [0.8, 0.97, 1], al: 0.65 });
    else if (hq > 0.02) { PIN.calcos.push({ f: c.f, x: p[0], y: p[1], col: mezcla([0.62, 0.72, 0.82], [1, 0.55, 0.2], Math.min(1, hq * 2)), al: 0.3 + 0.3 * Math.min(1, hq * 2) }); PIN.mancha(p[0], p[1], 60, 34, [1, 0.45, 0.15], 0.3 * hq, 1.6); }
    else PIN.calcos.push({ f: c.f, x: p[0], y: p[1], col: [0.62, 0.72, 0.82], al: 0.3 }); }
  // ----- el Higgs: el aviso dorado donde va a aparecer y la bola de luz que dura un instante -----
  if (G.higgs && G.higgs.tipo === 'cosmica') for (const c of G.higgs.chub) { const P = S(pant(c.x, c.y, 1)), ea = t - c.ta;      // el chubasco: su sombra se cierra sobre el punto y una raya baja del cielo. Luego el destello del núcleo
    if (!c.hecho) { const k = clamp(ea / 1.1, 0, 1); PIN.anillo(P[0], P[1], 54 - 30 * k, 2, [0.55, 0.85, 1], 0.4 + 0.6 * k); PIN.mancha(P[0], P[1], 22 + 20 * k, 12 + 10 * k, [0.3, 0.55, 0.9], 0.25 + 0.5 * k, 2); PIN.linea(P[0], P[1] - 300 * (1 - k) - 40, P[0], P[1], 2 + 3 * k, [0.7, 0.9, 1], 0.3 + 0.6 * k); foco(P[0] + CX, P[1] + CY, 30 + 30 * k, [0.55, 0.85, 1], 0.5 + k, 0.4); }
    else { const ed = t - c.tc; if (ed < 0.5) { const k = 1 - ed / 0.5; PIN.mancha(P[0], P[1], 50 * k + 12, 40 * k + 10, [0.75, 0.92, 1], k, 1.6); } } }
  if (G.higgs && G.higgs.p) { const H = G.higgs, P = S(pant(H.p.x, H.p.y, 1)), ea = t - (H.ta || -9), ed = t - (H.tDec || -9);
    if (H.fase === 'aviso') { const k = clamp(ea / 1.25, 0, 1); PIN.anillo(P[0], P[1], 46 - 30 * k, 2, [1, 0.82, 0.3], 0.5 + 0.5 * k); PIN.mancha(P[0], P[1], 10 + 30 * k, 10 + 30 * k, [1, 0.85, 0.4], 0.3 + 0.6 * k, 2); foco(P[0] + CX, P[1] + CY, 30 + 40 * k, [1, 0.85, 0.4], 0.5 + k, 0.4); }
    if (ed < 0.5) { const k = 1 - ed / 0.5; PIN.mancha(P[0], P[1], 60 * k + 10, 60 * k + 10, [1, 0.95, 0.7], k, 1.6); } }
  // ----- choques -----
  for (const c of G.choques) {
    const u = t - c.t0, P = S(pant(c.x, c.y, 1));
    if (u < 0) { const k = clamp(1 - (c.t0 - t) / 1.1, 0, 1); PIN.anillo(P[0], P[1], 34 - 22 * k, 1.5, [0.7, 0.95, 1], 0.5 + 0.4 * k); if (u > -0.22) foco(P[0] + CX, P[1] + CY, 40, [0.7, 0.92, 1], 0.6 * (u + 0.22) / 0.22, 0.3); continue; }
    const e = Math.exp, kh = e(-u / 0.35), kn = e(-u / 0.22), kl = e(-u / 0.3);
    PIN.mancha(P[0], P[1], 230, 230, [0.25, 0.55, 1], 0.18 * kh, 1.6); PIN.mancha(P[0], P[1], 120, 120, CIAN, 0.24 * kh, 1.6); PIN.mancha(P[0], P[1] + 16, 80, 22, CIAN, 0.34 * kh, 1.4);
    const ka = e(-u / 0.3), rr = Math.pow(u, 0.62);
    PIN.anillo(P[0], P[1], 18 + 300 * rr, 2.2, [0.85, 0.98, 1], 0.85 * ka); PIN.anillo(P[0], P[1], 30 + 480 * rr, 1.4, [0.85, 0.98, 1], 0.5 * ka); PIN.anillo(P[0] + 1.5, P[1], 19.5 + 300 * rr, 1.2, ROSA, 0.5 * ka);
    const kr = e(-u / 0.14); if (kr > 0.03) for (let i = 0; i < 18; i++) { const a = h1(i, c.sem) * 6.283, l = 90 + h1(i, c.sem + 1) * 160; PIN.linea(P[0], P[1], P[0] + Math.cos(a) * l, P[1] + Math.sin(a) * l * 0.85, 1.4, [0.8, 0.96, 1], 0.4 * kr * (0.4 + h1(i, 3)), 4); }
    if (kn > 0.03) { PIN.mancha(P[0], P[1], 44 * (0.5 + 0.5 * kn), 44 * (0.5 + 0.5 * kn), [0.85, 0.98, 1], 0.9 * kn, 1.6); PIN.mancha(P[0], P[1], 18 * (0.5 + 0.5 * kn), 18 * (0.5 + 0.5 * kn), BLANCO, Math.min(1, kn * 1.2), 1.1);
      for (const [dx, dy, l] of [[1, 0, 50], [-1, 0, 50], [0, 1, 24], [0, -1, 24], [0.7, 0.6, 16], [-0.7, 0.6, 16], [0.7, -0.6, 16], [-0.7, -0.6, 16]]) PIN.linea(P[0], P[1], P[0] + dx * l * kn, P[1] + dy * l * kn, 1.6, BLANCO, kn, 2.5); }
    if (kl > 0.02) foco(P[0] + CX, P[1] + CY, 54, [0.7, 0.92, 1], 2.6 * kl, kl);
    const ed = u - 0.02;
    if (ed > 0) for (const r of c.rayos) {                                   // los rayos que nacen del choque: avanzan desde el vértice
      if (ed > r.tc + 0.38) continue; const q = S(pant(c.x + Math.cos(r.ang) * r.largo, c.y + Math.sin(r.ang) * r.largo, 1)), Lp = Math.hypot(q[0] - P[0], q[1] - P[1]), cr = Math.min(1, ed / r.tc), ap = ed < r.tc + 0.2 ? 1 : Math.max(0, 1 - (ed - r.tc - 0.2) / 0.18);
      PIN.haces.push({ tipo: 1, x0: P[0], y0: P[1], x1: q[0], y1: q[1], edad: ed, off: r.tc, sem: r.sem, largo: Lp });
      const tx = P[0] + (q[0] - P[0]) * cr, ty = P[1] + (q[1] - P[1]) * cr, ux = (q[0] - P[0]) / Lp, uy = (q[1] - P[1]) / Lp, s3 = r.sem * 97 + Math.floor(t * 20);
      for (let i = 0; i < 3; i++) relampago(tx, ty, tx + ux * (4 + h1(s3, i) * 12) + (h1(s3, i + 3) - 0.5) * 14, ty + uy * (4 + h1(s3, i) * 12) + (h1(s3, i + 6) - 0.5) * 14, s3 + i * 7, 2.5, 1.0, [0.88, 0.72, 1], 0.85 * ap, 0, 3);
      if (azarV() < dtR * 40 * ap) { const s = azarV() * Lp * cr, la = azarV() < 0.5 ? 1 : -1; G.part.push({ x: P[0] + ux * s + CX, y: P[1] + uy * s + CY, vx: -uy * la * entV(20, 60), vy: ux * la * entV(20, 60), g: 0, v: 0.35, t: 0, c0: [1, 0.8, 0.95], c1: VIOL, tam: 1 }); }
      foco(P[0] + CX, P[1] + CY, 9, ROSA, 0.55 * ap, 0.42 * ap, tx + CX, ty + CY);
    }
  }
  // ----- haces de la máquina -----
  // ----- la Descarga del haz: una pared de haz que cruza la sala y barre. Antes de salir, la línea late y unas puntas dicen hacia dónde va -----
  if (G.descarga) { const D = G.descarga, act = t >= D.on, c = corta(D.ox + D.fx * D.s, D.oy + D.fy * D.s, -D.fy, D.fx);      // la Descarga es del físico: ámbar, como su Fotón, y unida a él
    { const a = S(pies(J.x + J.fx * 1.3, J.y + J.fy * 1.0, 0.9)), b = S(pant(D.ox + D.fx * D.s, D.oy + D.fy * D.s, 1)); fxRelleno(a[0], a[1], b[0], b[1], act ? 5 : 3, AMBAR, act ? 0.6 : 0.45, 12); PIN.linea(a[0], a[1], b[0], b[1], 2, [1, 0.88, 0.6], act ? 0.8 : 0.4, 2);      /* la correa de la Descarga es una banda con textura, no una raya de puntos */ PIN.mancha(a[0], a[1], 12, 12, AMBAR, 0.8, 1.6); }
    if (c) { const p0 = S(pant(c[0], c[1], 1)), p1 = S(pant(c[2], c[3], 1)), L = Math.hypot(c[2] - c[0], c[3] - c[1]);
      if (!act) { const k = clamp((t - D.t0) / (D.on - D.t0), 0, 1), late = 0.55 + 0.45 * Math.pow(Math.sin(k * k * 60), 2);
        { const lp = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1; PIN.sombraR((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2 + 10, (p1[0] - p0[0]) / lp, (p1[1] - p0[1]) / lp, lp / 2, 16, 0.3 + 0.2 * k, 0.05, 0.6); }      /* el aviso de la Descarga es una franja con cuerpo sobre suelo oscuro, y los galones que empujan hacia delante son cuñas rellenas */
        fxRelleno(p0[0], p0[1], p1[0], p1[1], 3 + 5 * k, AMBAR, (0.45 + 0.4 * k) * late, 30);
        for (let q = 1.5; q < L; q += 3) { const x = c[0] - D.fy * q, y = c[1] + D.fx * q, av = 0.6 + ((t * 2.2) % 1) * 1.6, pu = S(pant(x + D.fx * (av + 0.7), y + D.fy * (av + 0.7), 1)), al = (0.45 + 0.5 * k) * (1 - ((t * 2.2) % 1));
          for (const sg of [-1, 1]) { const ba = S(pant(x + D.fx * av - D.fy * 0.45 * sg, y + D.fy * av + D.fx * 0.45 * sg, 1)), l = Math.hypot(pu[0] - ba[0], pu[1] - ba[1]) || 1; PIN.efectoR((ba[0] + pu[0]) / 2, (ba[1] + pu[1]) / 2, (pu[0] - ba[0]) / l, (pu[1] - ba[1]) / l, l / 2 + 2, 3.2, AMBAR, al, 7, 0.2, 0.7, 0); } } }
      else { const ed = t - D.on, lat = 0.85 + 0.15 * (0.5 * Math.sin(t * 29) + 0.5 * Math.sin(t * 53));
        for (let j = 3; j >= 1; j--) { const c2 = corta(D.ox + D.fx * (D.s - j * 0.9), D.oy + D.fy * (D.s - j * 0.9), -D.fy, D.fx); if (!c2 || D.s - j * 0.9 < 0) continue; const a0 = S(pant(c2[0], c2[1], 1)), a1 = S(pant(c2[2], c2[3], 1)); PIN.linea(a0[0], a0[1], a1[0], a1[1], 5 - j, AMBAR, 0.32 / j, 5); }      // la estela: por donde acaba de pasar
        PIN.linea(p0[0], p0[1], p1[0], p1[1], 10, AMBAR, 0.35 * lat, 7); PIN.haces.push({ ambar: 1, tipo: 0, x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1], edad: ed, off: -1, sem: D.sem });
        for (const q of [p0, p1]) { PIN.mancha(q[0], q[1], 30, 30, NARANJA, 0.8 * lat, 1.6); PIN.mancha(q[0], q[1], 11, 11, [1, 0.95, 0.7], lat, 1.3); foco(q[0] + CX, q[1] + CY, 26, NARANJA, 1.4, 0.4); if (azarV() < dtR * 80) chispas(q[0] + CX, q[1] + CY, 1, [1, 0.95, 0.6], [1, 0.4, 0.1], 30, 140, Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + (q === p1 ? Math.PI : 0), 1.2, 190, 0.5); }
        foco(p0[0] + CX, p0[1] + CY, 22, CIAN, 1.1, 0.7, p1[0] + CX, p1[1] + CY); } } }
  if (typeof ob15Descarga === 'function') ob15Descarga(t, dtR);      
  if (G.ulti && typeof ultiPinta === 'function') ultiPinta(t, dtR);      /* Las ultis de la carrera se pintan donde la Descarga */
  for (const b of G.haces) {
    const p0 = S(pant(b.x0, b.y0, 1)), p1 = S(pant(b.x1, b.y1, 1)), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), ux = (p1[0] - p0[0]) / L, uy = (p1[1] - p0[1]) / L, an = Math.atan2(uy, ux);
    if (t < b.on) { const k = clamp((t - b.av) / (b.on - b.av), 0, 1), late = 0.55 + 0.45 * Math.pow(Math.sin(k * k * 60), 2);            // aviso: trazos que corren hacia el blanco y laten cada vez más deprisa
      PIN.linea(p0[0], p0[1], p1[0], p1[1], 1, [0.72, 0.96, 1], (0.5 + 0.4 * k) * late, 4 + 4 * k, 6, t * 70); continue; }
    const off = t < b.off ? -1 : t - b.off, lat = 0.85 + 0.15 * (0.5 * Math.sin(t * 29) + 0.5 * Math.sin(t * 53));
    for (const [q, a] of b.choque ? [[p0, an]] : [[p0, an], [p1, an + Math.PI]]) {                                                      // el boquete del muro
      if (off < 0) { PIN.mancha(q[0], q[1], 28, 28, NARANJA, 0.8 * lat, 1.6); PIN.mancha(q[0], q[1], 10, 10, [1, 0.95, 0.7], lat, 1.3); foco(q[0] + CX, q[1] + CY, 24, NARANJA, 1.4, 0.4);
        if (azarV() < dtR * 60) chispas(q[0] + CX, q[1] + CY, 1, [1, 0.95, 0.6], [1, 0.4, 0.1], 30, 120, a, 1.0, 190, 0.5); }
      else { const k = Math.max(0, 1 - off / 1.6); PIN.mancha(q[0], q[1], 22, 22, [1, 0.35 + 0.15 * k, 0.1], 0.6 * k, 1.6); PIN.mancha(q[0], q[1], 6, 6, [1, 0.7 * k + 0.2, 0.3 * k], k, 1.3); }
    }
    if (off >= 0.24) continue; const ap = off < 0 ? 1 : 1 - off / 0.24, fr = Math.min(1, (t - b.on) / 0.07);
    PIN.haces.push({ tipo: 0, x0: p0[0], y0: p0[1], x1: p1[0], y1: p1[1], edad: t - b.on, off, sem: b.sem });
    foco(p0[0] + CX, p0[1] + CY, 12, CIAN, 0.65 * ap, 0.55 * ap, p0[0] + ux * L * fr + CX, p0[1] + uy * L * fr + CY);
    if (ap > 0.4) { const s4 = Math.floor(b.sem * 1000) + Math.floor(t * 12) * 5; for (let i = 0; i < L * fr / 50 + 1; i++) {                 // arcos al acero del suelo
        const sa = h1(s4, i) * L * fr, ax = p0[0] + ux * sa, ay = p0[1] + uy * sa; let best = null, bd = 52 * 52;
        for (const n of M.nodos) { const d = (n[0] - CX - ax) ** 2 + (n[1] - CY - ay) ** 2; if (d < bd) { bd = d; best = n; } }
        if (best && h1(s4, i + 20) < 0.7) { relampago(ax, ay, best[0] - CX, best[1] - CY, s4 + i * 3, 4, 1.1, [0.88, 0.98, 1], 0.9, 0.2, 3); PIN.mancha(best[0] - CX, best[1] - CY, 8, 8, CIAN, 0.85, 1.5); foco(best[0], best[1], 8, CIAN, 0.5, 0.2); }
        else { const la = h1(s4, i + 40) < 0.5 ? 1 : -1, lg = 8 + h1(s4, i + 60) * 12; relampago(ax, ay, ax - uy * la * lg, ay + ux * la * lg, s4 + i * 5, 2.5, 0.9, [0.88, 0.98, 1], 0.8, 0, 3); } } }
  }
  // ----- efectos sueltos -----
  for (const f of G.fx) { const u = (t - f.t0) / f.dur;
    if (f.k === 'g11') { fxPintaGolpe(f, t, S); continue; }      /* impacto del kit de arte */
    if (f.k === 'rebota') { const p = S(pies(f.x, f.y, f.z)); PIN.anillo(p[0], p[1], 6 + 8 * u, 2, GRIS, 0.8 * (1 - u)); continue; }      // la fuerza mala rebota en gris
    if (f.k === 'captura') { const a = S(pies(f.x0, f.y0, 0.6)), b = S(pies(f.x1, f.y1, 0.6)), e = Math.min(1, u); PIN.linea(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, b[0], b[1], 3, VIOL, 1 - u * 0.5, 4); PIN.anillo(b[0], b[1], 10 + 16 * u, 2, VIOL, 1 - u); continue; }
    if (f.k === 'w') { const p = S(pies(f.x, f.y, 1.2)); ktxMundo('W', p[0], p[1] - 18 - 10 * u, 1 - u); PIN.anillo(p[0], p[1], 8 + 30 * u, 2, VIOL, 1 - u); continue; }
    if (f.k === 'onda') { const p = S(pies(f.x, f.y, f.z)), r = f.r0 + (f.r1 - f.r0) * (1 - Math.pow(1 - u, 2)), k = 1 - u; PIN.anilloVivo(p[0], p[1], r, (f.gr || 2) * (0.6 + 0.8 * k), f.col, 0.9 * k); PIN.anillo(p[0], p[1], r * 0.82, 1, mezcla(f.col, BLANCO, 0.5), 0.5 * k); if (u < 0.3) PIN.mancha(p[0], p[1], r * 0.9, r * 0.9 * M.SE, f.col, 0.35 * (1 - u / 0.3), 1.4); }      /* toda onda tiene grosor que respira, eco y destello */
    else if (f.k === 'luz') { const p = pies(f.x, f.y, f.z); foco(p[0], p[1], f.r, f.col, f.fz * (1 - u), f.lf * (1 - u)); PIN.mancha(p[0] - CX, p[1] - CY, f.r, f.r, f.col, 0.5 * (1 - u), 1.6); }
    else if (f.k === 'anilloE') { const p = S(pies(f.x, f.y)), us = (t - f.t0), r = f.r * M.PXM * Math.pow(Math.min(1, us / 0.26), 0.7), k = Math.max(0, 1 - us / 0.42);        // la descarga del protón
      PIN.mancha(p[0], p[1] - 4, 70, 40, AMAR, 0.5 * k, 1.5); PIN.anilloVivo(p[0], p[1] - 6, r, 2.2, [1, 0.95, 0.6], k); PIN.mancha(p[0], p[1] - 8, 30, 30, [1, 1, 0.85], k * k, 1.3);
      const s5 = Math.floor(t * 30) * 11; for (let i = 0; i < 9; i++) { const a = h1(s5, i) * 6.283, r2 = r * (0.4 + 0.5 * h1(s5, i + 9)); relampago(p[0] + Math.cos(a) * r, p[1] - 6 + Math.sin(a) * r * M.SE, p[0] + Math.cos(a) * r2, p[1] - 6 + Math.sin(a) * r2 * M.SE, s5 + i * 3, 3.5, 1.3, AMAR, 0.9 * k, 0.3, 3); } }
    else if (f.k === 'polvo') { const p = S(pies(f.x, f.y)), us = t - f.t0, r = f.r * M.PXM * (0.35 + 0.75 * Math.pow(Math.min(1, us / 0.3), 0.6)), k = 1 - u;                          // el golpe del neutrón: polvo, sin luz
      PIN.anillo(p[0], p[1] - 4, r, 2, GRIS, 0.5 * k); for (let i = 0; i < 16; i++) { const a = i * 0.3927 + h1(i, 5) * 0.3, r2 = r * (0.85 + 0.3 * h1(i, 6)); PIN.mancha(p[0] + Math.cos(a) * r2, p[1] - 4 + Math.sin(a) * r2 * M.SE - 6 * u, 10 + 9 * u, 8 + 7 * u, [0.5, 0.52, 0.58], 0.5 * k, 1.2); } }
    else if (f.k === 'impF') { const p = S(pies(f.x, f.y, f.z)), k = 1 - u, e = 1 - Math.pow(1 - u, 3), at = Math.atan2(Math.sin(f.ang) * M.SE, -Math.cos(f.ang));      // el fotón choca, salpica hacia atrás y sale otro fotón desviado y más rojo (Compton)
      if (!f.v11 && SUENA) { f.v11 = 1; for (let i = 0; i < 7; i++) { const a = at + (azarV() - 0.5) * 2, v = entV(70, 200); G.part.push({ x: p[0] + CX, y: p[1] + CY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, g: 380, v: entV(0.35, 0.6), t: 0, c0: BLANCO, c1: AMBAR, tam: i < 2 ? 2 : 1, suelo: p[1] + CY + entV(14, 24), reb: 0.35, ro: 1.5 }); } }
      if (u < 0.25) { const c = 1 - u / 0.25; PIN.mancha(p[0], p[1], 20 * c + 6, 20 * c + 6, BLANCO, c, 1.2); }
      PIN.mancha(p[0], p[1], 16 + 10 * e, 14 + 8 * e, AMBAR, 0.75 * k, 1.6); PIN.anilloVivo(p[0], p[1], 4 + 16 * e, 1.2 + 1.5 * k, [1, 0.95, 0.75], k);
      for (let i = 0; i < 5; i++) { const a = at + (h1(i, f.sem) - 0.5) * 2.2, l0 = 3 + 8 * e, l1 = l0 + (6 + 12 * h1(i, f.sem + 3)) * k; const x0 = p[0] + Math.cos(a) * l0, y0 = p[1] + Math.sin(a) * l0, x1 = p[0] + Math.cos(a) * l1, y1 = p[1] + Math.sin(a) * l1; fxBanda(x0, y0, x1, y1, 2.2 * k + 0.5, AMBAR, 0.8 * k); PIN.linea(x0, y0, x1, y1, 1.2, [1, 0.97, 0.85], k, 1.5); }
      { const ac = at + (h1(f.sem, 9) < 0.5 ? 1 : -1) * (0.9 + 0.6 * h1(f.sem, 8)), d = 6 + 46 * e, Lw = 16, cx = p[0] + Math.cos(ac) * d, cy = p[1] + Math.sin(ac) * d, wx = Math.cos(ac), wy = Math.sin(ac); let px = cx, py = cy;      // el fotón dispersado: onda más larga, color más rojo
        for (let j = 1; j <= 10; j++) { const sx = Lw * j / 10, env = Math.sin(j / 10 * Math.PI), o = Math.sin(sx * 0.42 - t * 60) * 3.2 * env, x = cx - wx * sx - wy * o, y = cy - wy * sx + wx * o; PIN.linea(px, py, x, y, 1.3, [1, 0.45, 0.25], 0.9 * k, 2.2); px = x; py = y; }
        PIN.mancha(cx, cy, 6, 6, [1, 0.5, 0.25], 0.8 * k, 1.5); }
      foco(p[0] + CX, p[1] + CY, 22, AMBAR, 1.4 * k, 0.6 * k); }
    else if (f.k === 'impG') { const p = S(pies(f.x, f.y, f.z)), k = 1 - u, e = 1 - Math.pow(1 - u, 3), at = Math.atan2(-Math.sin(f.ang) * M.SE, Math.cos(f.ang));      // el agarre de color. Tres hebras gruesas que saltan y chispas de los tres colores que caen
      if (!f.v11 && SUENA) { f.v11 = 1; [QR, QG, QB].forEach((c) => { for (let i = 0; i < 3; i++) { const a = at + Math.PI + (azarV() - 0.5) * 2.4, v = entV(60, 170); G.part.push({ x: p[0] + CX, y: p[1] + CY, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 400, v: entV(0.4, 0.7), t: 0, c0: mezcla(c, BLANCO, 0.5), c1: c, tam: 2, suelo: p[1] + CY + entV(12, 22), reb: 0.3, ro: 1.4 }); } }); }
      if (u < 0.3) { const c = 1 - u / 0.3; PIN.mancha(p[0], p[1], 22 * c + 6, 22 * c + 6, [0.85, 1, 0.9], c, 1.3); }
      [QR, QG, QB].forEach((c, i) => { const a = at + (i - 1) * (0.7 + 1.6 * u), l0 = 4 + 12 * u, l1 = l0 + 14 + 12 * u; let px = p[0] + Math.cos(a) * l0, py = p[1] + Math.sin(a) * l0;
        for (let s = 1; s <= 4; s++) { const r = l0 + (l1 - l0) * s / 4, o = Math.sin(s * 1.7 + t * 50 + i) * 3 * k, x = p[0] + Math.cos(a) * r - Math.sin(a) * o, y = p[1] + Math.sin(a) * r + Math.cos(a) * o; fxBanda(px, py, x, y, 3 * k + 0.8, c, 0.9 * k); PIN.linea(px, py, x, y, 1.5, mezcla(c, BLANCO, 0.4), k, 1.6); px = x; py = y; } PIN.mancha(px, py, 6, 6, c, k, 1.5); });
      PIN.anilloVivo(p[0], p[1], 5 + 18 * e, 1.5 + 1.2 * k, [0.8, 1, 0.85], 0.8 * k); PIN.mancha(p[0], p[1], 18, 16, QG, 0.4 * k, 1.6); foco(p[0] + CX, p[1] + CY, 22, [0.75, 1, 0.82], 1.3 * k, 0.6 * k); }
    else if (f.k === 'impW') { const p = S(pies(f.x, f.y, f.z)), R = f.r * M.PXM, k = 1 - u;                                                         // el W se hunde un instante y revienta deformando todo lo que hay alrededor
      if (u < 0.18) { const c = u / 0.18; PIN.anillo(p[0], p[1], R * (1 - 0.75 * c), 2, [0.9, 0.75, 1], 0.4 + 0.6 * c); PIN.mancha(p[0], p[1], 10 + 8 * c, 10 + 8 * c, BLANCO, c, 1.3); PIN.lente(p[0], p[1], R * 1.2, -6 * c); }
      else { const v = (u - 0.18) / 0.82, e = 1 - Math.pow(1 - v, 3); PIN.anillo(p[0], p[1], R * (0.25 + 0.95 * e), 2.5, [0.9, 0.75, 1], 1 - v); PIN.anillo(p[0], p[1], R * (0.15 + 0.7 * e), 1.2, VIOL, 0.8 * (1 - v)); PIN.lente(p[0], p[1], R * (0.6 + 0.9 * e), 9 * (1 - v));
        PIN.mancha(p[0], p[1], R * 1.5, R * 1.3, VIOL, 0.55 * (1 - v), 1.6); for (let i = 0; i < 8; i++) { const a = i * 0.785 + v * 2.4, r0 = R * (0.3 + 0.6 * e), r1 = r0 + 12, x0 = p[0] + Math.cos(a) * r0, y0 = p[1] + Math.sin(a) * r0 * 0.8, x1 = p[0] + Math.cos(a + 0.25) * r1, y1 = p[1] + Math.sin(a + 0.25) * r1 * 0.8; fxBanda(x0, y0, x1, y1, 3 * (1 - v) + 1, VIOL, 0.8 * (1 - v)); PIN.linea(x0, y0, x1, y1, 1.8, [0.9, 0.78, 1], 0.9 * (1 - v), 2); }
        if (!f.v11 && SUENA) { f.v11 = 1; const q = p; for (let i = 0; i < 12; i++) { const a = azarV() * 6.283, vv = entV(60, 200); G.part.push({ x: q[0] + CX, y: q[1] + CY, vx: Math.cos(a) * vv, vy: Math.sin(a) * vv * 0.8 - 60, g: 380, v: entV(0.4, 0.8), t: 0, c0: [0.95, 0.88, 1], c1: VIOL, tam: i % 3 ? 1 : 2, suelo: q[1] + CY + entV(14, 26), reb: 0.35, ro: 1.4 }); } G.parada = Math.max(G.parada, 0.03); } }      /* el W revienta con restos que rebotan y una parada corta */
      foco(p[0] + CX, p[1] + CY, R * 1.1, VIOL, 2 * k, 0.8 * k); }
    else if (f.k === 'impZ') { const p = S(pies(f.x, f.y, f.z)), R = f.r * M.PXM, e = 1 - Math.pow(1 - u, 3), k = 1 - u;                                  // el Z empuja: aros que se abren y rayas que salen hacia fuera
      for (let i = 0; i < 3; i++) PIN.anillo(p[0], p[1], R * Math.max(0.05, 0.15 + 1.1 * e - i * 0.22), 2 - i * 0.4, i ? [0.9, 0.76, 1] : BLANCO, k); PIN.lente(p[0], p[1], R * (0.5 + 0.9 * e), 8 * k); PIN.mancha(p[0], p[1], R * 1.3, R * 1.1, VIOL, 0.6 * k, 1.6);
      for (let i = 0; i < 12; i++) { const a = i * 0.5236, r0 = R * (0.3 + 0.8 * e), r1 = r0 + 14, x0 = p[0] + Math.cos(a) * r0, y0 = p[1] + Math.sin(a) * r0 * 0.8, x1 = p[0] + Math.cos(a) * r1, y1 = p[1] + Math.sin(a) * r1 * 0.8; fxBanda(x0, y0, x1, y1, 3 * k + 1, [0.9, 0.8, 1], 0.7 * k); PIN.linea(x0, y0, x1, y1, 1.8, BLANCO, 0.9 * k, 2); } if (!f.v11 && SUENA) { f.v11 = 1; G.parada = Math.max(G.parada, 0.03); }      /* el empujón del Z con rayos gruesos */ foco(p[0] + CX, p[1] + CY, R, [0.9, 0.8, 1], 1.8 * k, 0.7 * k); }
    else if (f.k === 'aniq') { const p = S(pies(f.x, f.y, f.z)), R = f.r * M.PXM, k = 1 - u, e = 1 - Math.pow(1 - u, 3);          // aniquilación: todo se vuelve luz. Un punto blanco que se come a los dos y una cruz que se abre
      PIN.mancha(p[0], p[1], R * (2.2 - 1.2 * e), R * (2.2 - 1.2 * e), BLANCO, k, 1.2); PIN.mancha(p[0], p[1], R * 3.4, R * 3.4, [1, 0.96, 0.7], 0.6 * k, 1.8); PIN.lente(p[0], p[1], R * (1 + 1.5 * e), 10 * k);
      for (let i = 0; i < 4; i++) { const a = i * 1.5708 + 0.4, l = R * (1.5 + 5 * e); PIN.linea(p[0], p[1], p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * 0.7, 2.5 * k + 0.5, BLANCO, k, 4); } PIN.anillo(p[0], p[1], R * (0.6 + 2.6 * e), 2 * k + 0.5, BLANCO, k); foco(p[0] + CX, p[1] + CY, R * 2.2, BLANCO, 2.4 * k, 0.8 * k); }
    else if (f.k === 'pulso') { const p = S(pies(f.x, f.y, f.z)), R = f.r * M.PXM, k = 1 - u;                              // el pulso de luz de un núcleo que pasa rozando: un disco blanco que llena su círculo y se apaga
      PIN.disco(p[0], p[1], R, BLANCO, 0.55 * k * k); PIN.anillo(p[0], p[1], R, 3, BLANCO, k); PIN.anillo(p[0], p[1], R * (0.3 + 0.7 * u), 2, AMAR, k); PIN.mancha(p[0], p[1], R * 1.5, R * 1.0, [1, 1, 0.85], 0.7 * k, 1.5); foco(p[0] + CX, p[1] + CY, R, BLANCO, 3 * k, 0.9 * k); }
    else if (f.k === 'cascada') { const k = 1 - u * u, e1 = Math.min(1, u * 2.4), e0 = Math.max(0, e1 - 0.45), o = S(pies(f.x, f.y, f.z));               // la cascada: lo que sale por detrás de un blanco cuando algo le pega fuerte. Un abanico rosa, que es el color de lo que nace de un choque
      for (let i = 0; i < 13; i++) { const an = f.an + (i - 6) * 0.075 + (h1(i, f.t0) - 0.5) * 0.05, l = 11 * (0.6 + 0.4 * h1(i, f.t0 + 3)), a = S(pies(f.x + Math.cos(an) * l * e0, f.y + Math.sin(an) * l * e0, f.z)), b = S(pies(f.x + Math.cos(an) * l * e1, f.y + Math.sin(an) * l * e1, f.z));
        PIN.linea(a[0], a[1], b[0], b[1], i % 3 ? 1.5 : 2.5, i % 2 ? ROSA : ROSA_P, k, 3.5); if (i % 2 === 0) PIN.mancha(b[0], b[1], 5, 5, ROSA_P, k, 1.4); }
      if (u < 0.5) { PIN.mancha(o[0], o[1], 34, 34, BLANCO, 0.9 * (1 - u / 0.5), 1.6); foco(o[0] + CX, o[1] + CY, 30, ROSA, 2 * (1 - u / 0.5), 0.6); } }
    else if (f.k === 'quema') { const p = S(pies(f.x, f.y)); PIN.mancha(p[0], p[1] + 2, 13, 7, [1, 0.6, 0.15], 0.5 * (1 - u), 1.4); }
  }
  // ----- la W: flechas de energía que falta, la línea del par cerrado, capturas y la marca de 3 s -----
  for (const f of G.flechas) { const ed = t - f.t0, k = clamp(Math.min(ed / 0.15, (3.2 - ed) / 0.4), 0, 1), lat = 0.7 + 0.3 * Math.sin(t * 9), ux = Math.cos(f.ang), uy = Math.sin(f.ang), a = S(pies(f.x, f.y, 0.2)), b = S(pies(f.x + ux * 3.2, f.y + uy * 3.2, 0.2));
    PIN.linea(a[0], a[1], b[0], b[1], 2.5, VIOL, 0.8 * k * lat, 3, 6, -t * 40); const n = Math.atan2(b[1] - a[1], b[0] - a[0]); for (const sg of [-1, 1]) PIN.linea(b[0], b[1], b[0] - Math.cos(n + sg * 0.5) * 9, b[1] - Math.sin(n + sg * 0.5) * 9, 2.5, VIOL, 0.8 * k * lat, 3);
    if (f.cobrada && t - f.cobrada < 0.8) { const c = S(pies(f.lx, f.ly, 0.5)), u = 1 - (t - f.cobrada) / 0.8; PIN.linea(a[0], a[1], c[0], c[1], 2, BLANCO, u, 4); ktxMundo('W', (a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - 10, u); } }
  for (const m of G.mon) if (m.wMarca && t - m.wMarca < 3 && !m.muerto && m.est !== 'nace') { const p = S(pies(m.x, m.y)), r = TIPOS[m.t].r * M.PXM + 5, k = 1 - (t - m.wMarca) / 3; PIN.anillo(p[0], p[1] - 2, r, 3, VIOL, 0.35 + 0.5 * k); if (m.atur > 0 && J.m.atW > 1.01) PIN.anillo(p[0], p[1] - 2, r + 6, 2, VIOL, 0.5 + 0.3 * Math.sin(t * 8)); }      /* Vida media: un segundo aro mientras sigue aturdido */      // aro de 3 px: lo que la W ya tocó
  for (const c of G.caidos) { const u = (t - c.t0) / 0.25, p = S(pies(c.x, c.y)), n = c.q || 0; for (let i = 0; i < n; i++) { const a = i * 6.283 / n + c.t0 * 3, rr = 4 + 26 * u; PIN.mancha(p[0] + Math.cos(a) * rr, p[1] - 14 - Math.sin(a) * rr * 0.6 - 12 * u, 5, 5, n === 2 && i === 1 ? ANTI(QR) : [QR, QG, QB][i], 1 - u, 1.5); } if (!n) PIN.anillo(p[0], p[1] - 10, 6 + 20 * u, 2, BLANCO, 1 - u); }      // el cuerpo cae y se apaga. De un hadrón salen sus quarks, de un leptón solo un destello, porque no tiene quarks
  // ----- campo magnético: cruces en el suelo (el campo entra en el cristal) y la estela curva de cada cargado -----
  if (t < G.campo && typeof tqoCampoPinta !== 'function') { const k = Math.min(1, (G.campo - t) / 0.6) * Math.min(1, (t - J.tTec) / 0.4), w0 = aMundo(CX, CY + VH), w1 = aMundo(CX + VW, CY), lat = 0.75 + 0.25 * Math.sin(t * 5);
    for (let gx = Math.ceil(w0[0] / 3) * 3; gx < w1[0]; gx += 3) for (let gy = Math.ceil(w0[1] / 3) * 3; gy < w1[1]; gy += 3) { const p = S(pies(gx, gy)); PIN.linea(p[0] - 4, p[1] - 3, p[0] + 4, p[1] + 3, 1.3, CIAN, 0.5 * k * lat, 2.5); PIN.linea(p[0] - 4, p[1] + 3, p[0] + 4, p[1] - 3, 1.3, CIAN, 0.5 * k * lat, 2.5); }
    for (const m of G.mon) { if (!GIRO[m.t] || m.est === 'nace') { m.rastro = null; continue; } const r = m.rastro || (m.rastro = []); r.push([m.x, m.y]); if (r.length > 22) r.shift(); let px = null, py = null;
      r.forEach((q, i) => { const p = S(pies(q[0], q[1], 0.3)); if (px !== null) PIN.linea(px, py, p[0], p[1], 2, AMAR, 0.9 * k * i / r.length, 3); px = p[0]; py = p[1]; }); } }
  else for (const m of G.mon) m.rastro = null;
  // ----- colimador: dos mordazas de luz fría que se cierran sobre el pasillo -----
  for (const c of G.colis) { const ed = t - c.t0, w = Math.max(0, 2.4 * (1 - ed / 0.5)), nx = -c.uy, ny = c.ux, k = ed < 0.5 ? 1 : Math.max(0, 1 - (ed - 0.5) / 0.45);
    for (const sg of [-1, 1]) { const a = S(pies(c.x + nx * sg * w, c.y + ny * sg * w, 0.5)), b = S(pies(c.x + nx * sg * w + c.ux * 14, c.y + ny * sg * w + c.uy * 14, 0.5)), a2 = S(pies(c.x + nx * sg * (w + 0.9), c.y + ny * sg * (w + 0.9), 0.5)), b2 = S(pies(c.x + nx * sg * (w + 0.9) + c.ux * 14, c.y + ny * sg * (w + 0.9) + c.uy * 14, 0.5));
      if (PIN.efectoR) {      /* cada mordaza es un bloque de wolframio con cuerpo, sombra en el suelo y el canto de dentro encendido. Antes eran dos rayas */
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, mx = (a[0] + b[0] + a2[0] + b2[0]) / 4, my = (a[1] + b[1] + a2[1] + b2[1]) / 4, hw = Math.max(5, Math.abs((a2[0] - a[0]) * -uy + (a2[1] - a[1]) * ux) * 0.5 + 3), g = S(pies(c.x + nx * sg * (w + 0.45) + c.ux * 7, c.y + ny * sg * (w + 0.45) + c.uy * 7, 0));
        PIN.sombraR(g[0], g[1], ux, uy, l / 2 + 6, hw + 4, 0.45 * k, 0.1, 0.6); PIN.efectoR(mx, my, ux, uy, l / 2 + 2, hw, [0.36, 0.42, 0.56], 0.85 * k, 7, 0.06, 0.35, 0); PIN.efectoR(mx, my, ux, uy, l / 2 + 2, hw, [0.45, 0.55, 0.75], 0.35 * k, 6, 0.06, 0.8, l / 12);
        PIN.efectoR((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ux, uy, l / 2, 2.4, [0.72, 0.86, 1], 0.95 * k, 7, 0.05, 1, 0); PIN.efectoR((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, ux, uy, l / 2, 7, [0.5, 0.7, 1], 0.25 * k, 7, 0.05, 1.5, 0); }
      else { PIN.linea(a[0], a[1], b[0], b[1], 6, [0.55, 0.66, 0.85], 0.9 * k, 3); PIN.linea(a[0], a[1], b[0], b[1], 1.5, BLANCO, k, 1.5); } }
    if (ed >= 0.5) { const a = S(pies(c.x, c.y, 0.5)), b = S(pies(c.x + c.ux * 14, c.y + c.uy * 14, 0.5)); fxRelleno(a[0], a[1], b[0], b[1], 2 + 9 * k * k, [0.7, 0.85, 1], k, 0); foco(a[0] + CX, a[1] + CY, 14, [0.8, 0.9, 1], 2.5 * k, 0.8 * k, b[0] + CX, b[1] + CY); } }
  // ----- liana: las tres cuerdas se ven todo el viaje -----
  if (J.liana) { const m = G.mon.find(q => q.id === J.liana.id && !q.muerto); if (m) { const a = S(pies(J.x, J.y, 0.9)), b = S(pies(m.x, m.y, 0.9)); trenzaLiana(a, b, t); } }
  // ----- túnel: el físico se borra en un sitio y aparece en otro -----
  for (const g of G.tuneles) { const u = (t - g.t0) / 0.45, a = S(pies(g.x0, g.y0, 0.9)), b = S(pies(g.x1, g.y1, 0.9)); fxRelleno(a[0], a[1], b[0], b[1], 3.5 * (1 - u) + 1, AMBAR, 0.5 * (1 - u), 6);      /* el salto deja una banda con cuerpo, no una raya de puntos */
    for (let i = 0; i < 3; i++) { PIN.anillo(a[0], a[1], 6 + 10 * i + 26 * u, 2.6, AMBAR, (1 - u) * (1 - i * 0.3)); PIN.anillo(b[0], b[1], Math.max(1, 34 - 10 * i - 30 * u), 2.6, AMBAR, (1 - u) * (1 - i * 0.3)); } PIN.mancha(b[0], b[1], 24, 30, AMBAR, 0.6 * (1 - u), 1.6); PIN.lente(b[0], b[1], 30, 6 * (1 - u)); }
  // ----- personajes -----
  // La caída del muerto pinta su último cuadro (c.f, con su espejo y su tono). Si no lo hay y el ente tiene vistas, su vista con dirCuadro. Los cuadros de lado viejos solo para quien no tiene vistas
  // La antimateria sin vistas propias (el positrón de hoy) toma las de su gemelo con media vuelta de tono, como su ficha
  const caidoCuadro = (c, base) => { if (c.f && M.frames[c.f]) return c.f; const E = typeof enteDe === 'function' ? enteDe(c.t, c.anti) : null; let V = E && E.vistas, hue = null;
    if (!V && E && E.anti && E.gemelo && typeof enteDatos === 'function') { const G2 = enteDatos(E.gemelo); if (G2 && G2.vistas) { V = G2.vistas; hue = E.hue || [0, 180, 180]; } }
    if (V && typeof dirCuadro === 'function') { const st = V.n ? Object.keys(V.n)[0] : 'm', C = dirCuadro(V, c.g === null || c.g === undefined ? 180 : c.g, st, 0, null, 1); if (C && C.f && M.frames[C.f]) { c.esp = C.esp; c.hue = c.hue || hue; return (c.f = C.f); } return null; }
    const f = M.frames[base + '_q'] ? base + '_q' : M.frames[base + '_m0'] ? base + '_m0' : c.t + '_m0'; return M.frames[f] ? f : null; };
  const sp = [];
  const pon = (o) => { sp.push(o); };
  for (const c of G.caidos) { const u = clamp((t - c.t0) / 0.25, 0, 1), p = pies(c.x, c.y, c.z * (1 - u)), base = (c.anti ? 'anti' : '') + c.t, f = caidoCuadro(c, base); if (!f) continue; pon({ f, hue: c.f === f ? c.hue : undefined, mx: p[0], my: p[1], alto: TIPOS[c.t].alto, ex: 1 + 0.3 * u, ey: 1 - 0.7 * u, esp: c.esp, alfa: 1 - u, tinte: [1, 1, 1, 0.6 * (1 - u)], amb: AMB_S, rs: TIPOS[c.t].rs, orden: p[1] }); }      // el monstruo muerto se aplasta y se apaga en 0,25 s
  // el físico: mira hacia donde apunta, en ocho direcciones
  const g8 = ((Math.round(Math.atan2(J.fx, -J.fy) * 180 / Math.PI / 45) * 45) % 360 + 360) % 360, fj = conTraje(J.corre ? 'fisico_' + g8 + '_c' + (Math.floor(J.dist / 1.7 * 6) % 6) : 'fisico_' + g8 + '_q');      /* con el atuendo de la taquilla */
  if (J.dash > 0) { estelaJ.push([J.x, J.y, fj]); if (estelaJ.length > 4) estelaJ.shift(); } else if (estelaJ.length) estelaJ.shift();
  estelaJ.forEach((e, i) => { const p = pies(e[0], e[1]); pon({ f: e[2], mx: p[0], my: p[1], alfa: 0.12 + 0.09 * i, amb: AMB_F, luces: [], orden: p[1] - 1, sinSombra: true, tinte: J.m.dash < 0.99 ? [0.5, 0.95, 1, 0.7] : null }); });      // Criostato: la estela de la esquiva sale cian
  { const pj = S(pies(J.x, J.y)); if (J.m.plomo < 0.99) { const n = Math.round((1 - J.m.plomo) / 0.25 * 2); for (let i = 0; i < Math.min(4, n); i++) PIN.linea(pj[0] - 9 + i * 6, pj[1] + 3, pj[0] - 5 + i * 6, pj[1] + 3, 3, [0.55, 0.6, 0.7], 0.9, 1); }      // Blindaje: placas de plomo bajo los pies, una por cada cuarto
    if (J.m.calor && G.calorT && t - G.calorT < 0.5) { const u = (t - G.calorT) / 0.5; for (const dx of [-8, 8]) { PIN.linea(pj[0] + dx - 3, pj[1] - 40 - 14 * u, pj[0] + dx + 3, pj[1] - 40 - 14 * u, 2, [0.4, 1, 0.55], 1 - u, 2); PIN.linea(pj[0] + dx, pj[1] - 43 - 14 * u, pj[0] + dx, pj[1] - 37 - 14 * u, 2, [0.4, 1, 0.55], 1 - u, 2); } } }      // Calorímetro: cruces verdes al curar
  const bocaS = BOCA8[g8] || BOCA8[90], bocaX = bocaS[0], bocaY = bocaS[1];      /* la boca sale de la punta del emisor en el sprite que se ve, no de la dirección exacta del ratón */
  // Poses de disparo. Retroceso con Fotón y W, embestida con el látigo, y antes de un disparo lento se afianza
  const eT = t - J.tTiro, lz = J.kTiro === 1; let fjd = null;
  if (J.corre) { if (eT < 0.075) fjd = 'fisico_' + g8 + (lz ? '_l' : '_r') + (Math.floor(J.dist / 1.7 * 6) % 6); }
  else if (eT < 0.06) fjd = 'fisico_' + g8 + '_d' + (lz ? 4 : 1);
  else if (eT < 0.17) fjd = 'fisico_' + g8 + '_d' + (lz ? 5 : 2);
  else if (J.apreta && J.cd > 0 && J.cd < 0.12 && J.cad > 0.3) fjd = 'fisico_' + g8 + '_d' + (J.fuerza === 1 ? 3 : 0);
  fjd = fjd && conTraje(fjd);
  if (typeof mano15Pose === 'function') fjd = mano15Pose(J, t, g8, fjd, fj);      /* El cuadro que se ve, para que el arma de la mano siga la pose (armas_mano.js) */
  if (G.fin && !G.gana) { const u = clamp((t - G.tFin) / 1, 0, 1);      // la muerte del físico dura un segundo: se dobla, se apaga y se deshace
    pon({ f: conTraje('fisico_' + g8 + '_q'), mx: pj[0], my: pj[1], alto: 44, ex: 1 + 0.25 * u, ey: Math.max(0.2, 1 - 0.75 * u * u), amb: AMB_F, rs: [10, 4], orden: pj[1], tinte: [0.9, 0.25, 0.3, 0.3 + 0.5 * u], alfa: u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3 });
    if (u < 0.6 && SUENA && azarV() < 0.5) chispas(pj[0], pj[1] - 20 * (1 - u), 2, [1, 0.6, 0.5], [0.4, 0.1, 0.1], 20, 90, -Math.PI / 2, 1.2, 160, 0.5); }
  if ((!G.fin || G.gana) && !J.oculto) pon({ f: fjd || fj, mx: pj[0], my: pj[1], alto: 44, amb: AMB_F, orden: 1e6, alfa: 0.2, tinte: [0.6, 0.95, 1, 0.55], sinSombra: true });      /* el físico se ve a través de lo que lo tapa, en frío */
  if ((!G.fin || G.gana) && !J.oculto) pon({ f: fjd || fj, mx: pj[0], my: pj[1], alto: 44, ey: J.corre ? 1 : 1 + 0.022 * Math.sin(t * 3.4), amb: AMB_F, refl: true, rs: [10, 4], orden: pj[1],
    tinte: J.golpe > 0 ? [1, 0.55, 0.6, 0.85 * J.golpe / 0.16] : null, alfa: J.inv > 0 && J.golpe <= 0 && Math.floor(t * 16) % 2 ? 0.45 : 1 });
  // La boca del emisor. Cada fuerza sale a su manera: el fotón es un destello seco en estrella, el W un fogonazo pesado que deforma el aire
  { const mzx = pj[0] + bocaX - CX, mzy = pj[1] + bocaY - CY, sl = Math.hypot(J.fx, J.fy * M.SE) || 1, dxs = J.fx / sl, dys = -J.fy * M.SE / sl, nuevo = J.tTiro !== ultTiroV; ultTiroV = J.tTiro;
    if (J.kTiro === 0 && eT < 0.09 && INSTRUMENTOS[J.inst[0]].dispara !== 'laser' && !INSTRUMENTOS[J.inst[0]].mMA) {      /* Lo que se lanza o se blande no echa el fogonazo del perno */ const k = 1 - eT / 0.09;      /* el láser tiene su propia boca */ PIN.linea(mzx - dxs * 3, mzy - dys * 3, mzx + dxs * (8 + 24 * k), mzy + dys * (8 + 24 * k), 1 + 3 * k, [1, 0.96, 0.8], k, 4); PIN.linea(mzx + dys * 10 * k, mzy - dxs * 10 * k, mzx - dys * 10 * k, mzy + dxs * 10 * k, 2, AMBAR, k, 3);
      PIN.mancha(mzx, mzy, 16, 16, AMBAR, 0.9 * k, 2); PIN.mancha(mzx, mzy, 6, 6, BLANCO, k, 1.4); foco(mzx + CX, mzy + CY, 18, AMBAR, 1.5 * k, 0.7 * k); if (nuevo) chispas(mzx + CX, mzy + CY, 4, [1, 1, 0.9], AMBAR, 60, 200, Math.atan2(dys, dxs), 0.5, 0, 0.12); }
    if (J.kTiro === 2 && eT < 0.2) { const u = eT / 0.2, k = 1 - u; PIN.mancha(mzx, mzy, 24, 24, VIOL, 0.9 * k, 1.8); PIN.mancha(mzx, mzy, 8, 8, BLANCO, k * k, 1.3); PIN.anillo(mzx, mzy, 5 + 26 * Math.sqrt(u), 2, [0.9, 0.75, 1], k); PIN.lente(mzx, mzy, 28, 5 * k); foco(mzx + CX, mzy + CY, 26, VIOL, 1.6 * k, 0.7 * k);
      if (nuevo) chispas(mzx + CX, mzy + CY, 9, BLANCO, VIOL, 30, 110, Math.atan2(dys, dxs) + Math.PI, 1.2, 0, 0.3); }
    if (J.apreta && J.fuerza === 2 && J.cd > 0 && J.cd < 0.32 && !G.fin) { const c = 1 - J.cd / 0.32; PIN.mancha(mzx, mzy, 5 + 13 * c, 5 + 13 * c, VIOL, 0.75 * c, 1.8); PIN.anillo(mzx, mzy, 3 + 15 * (1 - c), 1, [0.9, 0.75, 1], 0.8 * c); foco(mzx + CX, mzy + CY, 14, VIOL, 0.9 * c, 0.35 * c);      // carga: la bola se forma tragándose chispas
      if (azarV() < dtR * 70) { const a = azarV() * 6.283; G.part.push({ x: mzx + CX + Math.cos(a) * 17, y: mzy + CY + Math.sin(a) * 17, vx: -Math.cos(a) * 70, vy: -Math.sin(a) * 70, g: 0, v: 0.22, t: 0, c0: VIOL, c1: BLANCO, tam: 1 }); } } }
  for (const m of G.mon) {
    if (TIPOS[m.t].m9) { m9Dibuja(m, S, pon, dtR); continue; }      /* monstruos9.js */
    if (m.t === 'muon' && !m.var && typeof muonSala === 'function') { muonSala(m, S, pon, dtR); continue; }      
    if (m.t === 'chispa' && m.anti && typeof positronSala === 'function') { positronSala(m, S, pon, dtR); continue; }      /* El positrón con sus ocho vistas (ente_positron.js) */
    if (m.t === 'nucleo' && m.je === 'plasma') {                                                                      // la gota de plasma: ya no hay nucleones, solo quarks sueltos de todos los colores nadando en algo muy caliente
      const g = S(pies(m.x, m.y)), p = S(pies(m.x, m.y, 1.4)), R = radioPlasma(m) * M.PXM, k = clamp(m.temp, 0, 1), lat = 0.9 + 0.1 * Math.sin(t * 7), SE = M.SE, nace = Math.min(1, m.jt / 0.35), Rv = R * (0.3 + 0.7 * nace);
      PIN.disco(g[0], g[1], R, NARANJA, 0.07 + 0.03 * lat); PIN.anillo(g[0], g[1], R, 1.5, [1, 0.6, 0.2], 0.65, true);                                    // la raya del suelo: de aquí para dentro quema
      PIN.disco(p[0], p[1], Rv * 0.92, [1, 0.32, 0.08], 0.3); PIN.mancha(p[0], p[1], Rv * 1.25, Rv * 0.9, [1, 0.3 + 0.1 * k, 0.08], 0.85 * lat, 1.3); PIN.mancha(p[0], p[1], Rv * 0.95, Rv * 0.68, [1, 0.55 + 0.2 * k, 0.2], 0.9, 1.5); PIN.mancha(p[0], p[1], Rv * 0.6, Rv * 0.44, [1, 0.95, 0.8], 0.45 + 0.55 * k, 1.8);
      for (let i = 0; i < 5; i++) { const a = t * 0.7 + i * 1.257, rr = Rv * 0.5; PIN.mancha(p[0] + Math.cos(a) * rr, p[1] + Math.sin(a) * rr * SE, Rv * 0.4, Rv * 0.3, [1, 0.45, 0.12], 0.5, 1.5); }      // grumos que giran: la gota fluye como un líquido
      for (let i = 0; i < 40; i++) { const a = i * 2.4 + t * (0.5 + h1(i, 1) * 1.6) * (i % 2 ? 1 : -1), rad = Rv * 0.9 * Math.sqrt(h1(i, 3)) * (0.8 + 0.2 * Math.sin(t * 3 + i)), x = p[0] + Math.cos(a) * rad, y = p[1] + Math.sin(a) * rad * SE, c = [QR, QG, QB][i % 3];
        if (i % 2) PIN.efecto(false, x, y, 4, 4, ANTI(c), 0.9, 1, 0.72, 0.28, 0); else PIN.efecto(false, x, y, 3.2, 3.2, c, 0.95, 2, 1); }
      PIN.lente(p[0], p[1], Rv * 0.9, 5); foco(p[0] + CX, p[1] + CY, R * 1.1, NARANJA, 2.2 * lat, 0.8);
      if (azarV() < dtR * 40) { const a = entV(0, 6.283); chispas(p[0] + CX + Math.cos(a) * Rv * 0.8, p[1] + CY + Math.sin(a) * Rv * 0.8 * SE, 1, [1, 0.9, 0.6], NARANJA, 20, 90, a, 0.8, -40, 0.6); }
      continue; }
    const T = TIPOS[m.t]; let f, ex = 1, ey = 1, alfa = 1, tinte = null, z = m.z || 0, carga = 1;
    if (m.est === 'nace') { const u = Math.min(1, m.q); f = m.t + '_m' + (Math.floor(t * 14) % T.an); ex = ey = 0.4 + 0.6 * u; tinte = [ROSA_P[0], ROSA_P[1], ROSA_P[2], 0.85 - 0.5 * u]; const p = S(pies(m.x, m.y, z * 0.5)), c = S(pant(m.ox, m.oy, 1)); PIN.linea(c[0], c[1], p[0], p[1], 2 + 4 * u, ROSA_P, 0.25 + 0.3 * u, 2.5); }
    else if (m.est === 'ataca') { f = m.t + '_a' + Math.min(T.at - 1, Math.floor(m.q * T.at)); if (m.t === 'neutron' && m.q > TIEMPOS.neutron.salta && m.q < 0.5) { ey = 1.1; ex = 0.94; } if (m.t === 'neutron' && m.q >= TIEMPOS.neutron.golpe && m.q < TIEMPOS.neutron.golpe + 0.1) { ey = 0.86; ex = 1.1; } }
    else if (m.t === 'proton' || m.t === 'neutron') { if (m.anda) f = m.t + '_m' + (Math.floor(m.dist / 1.5 * 8) % 8); else { f = m.t + '_q'; ey = 1 + 0.02 * Math.sin(t * 2.6 + m.id); } }
    else if (m.t === 'chispa') f = 'chispa_m' + Math.floor(((t / 0.42 + m.id * 0.37) % 1) * 4);
    else if (m.t === 'neutrino') f = 'neutrino_m' + Math.floor(((t / 0.9 + m.id * 0.2) % 1) * 4);
    else if (m.t === 'muon') f = m.anda ? 'muon_m' + (Math.floor(m.dist / 1.1 * 4) % 4) : 'muon_q';
    else f = m.t + '_m' + Math.floor(((t / (m.t === 'kaon' ? 0.34 : 0.28) + m.id * 0.3) % 1) * 4);
    if (m.t === 'chispa' && typeof chispaCuadro === 'function') f = chispaCuadro(m, t, f);      
    if (m.est === 'vive' && m.cae < 0.9) { if (m.cae < 0.5) { ey = 1 - 0.22 * Math.exp(-m.cae / 0.09) * Math.cos(m.cae * 22); ex = 2 - ey; } tinte = [ROSA_P[0], ROSA_P[1], ROSA_P[2], 0.35 * (1 - m.cae / 0.9)]; }
    if (m.t === 'neutrino') { const a0 = 0.55 + 0.1 * Math.sin(t * 3.1 + m.id); let sol = 0; if (m.est === 'ataca') { const TN = TIEMPOS.neutrino; sol = m.q < TN.fija ? m.q / TN.fija : m.q < TN.fin ? 1 : 1 - (m.q - TN.fin) / (1 - TN.fin); } alfa = a0 + (1 - a0) * sol; if (sol > 0.05) { tinte = [VIOL[0], VIOL[1], VIOL[2], 0.45 * sol]; const p = pies(m.x, m.y, z); foco(p[0], p[1] - 14, 22, VIOL, 1.2 * sol, 0.45 * sol); const g = S(pies(m.x, m.y)); fxZona(g[0], g[1], 1.5 * M.PXM, sol, VIOL, 0.85, { liso: true }); PIN.mancha(p[0] - CX, p[1] - CY - 14, 18 * sol, 18 * sol, VIOL, 0.5 * sol, 1.5); } }      /* D905c: el neutrino que se vuelve sólido avisa con su zona violeta */
    if (m.tCambio && t - m.tCambio < 0.6) { const u = (t - m.tCambio) / 0.6, w = 1 + 0.3 * (1 - u) * Math.cos(u * 14); tinte = [VIOL[0], VIOL[1], VIOL[2], 0.85 * (1 - u)]; ex *= w; ey *= 2 - w; }      // violeta: acaba de actuar la débil
    if (m.tVuelve && t - m.tVuelve < 0.5) { const u = (t - m.tVuelve) / 0.5; tinte = [0.7, 1, 0.8, 0.85 * (1 - u)]; ex *= 0.55 + 0.45 * u; ey *= 0.55 + 0.45 * u; }                                 // verde: las cuerdas lo han vuelto a cerrar
    if (m.atur > 0) ex *= 1 + 0.04 * Math.sin(t * 30);
    if (m.sale) alfa *= Math.max(0.1, 1 - (m.sal || 0) / 1.6);
    if (m.var) { const V = VARIANTES[m.var]; if (!tinte) tinte = V.tinte; ex *= V.esc; ey *= V.esc; }      /* tauón y lambda: el dibujo de su pariente con su color y su tamaño */
    if (m.larga && !tinte) tinte = [0.55, 0.5, 0.95, 0.38];
    if (m.tU && m.tU.hasta > t && !tinte) tinte = m.tU.c;      /* El tinte que le pone una ulti, hielo o calor */                                                        // el kaón de vida larga: más frío y más apagado
    if (m.golpe > 0) { const gf = golpeFl(m, t), gk = Math.min(1, m.golpe / 0.09) * gf; if (gf > 0.5 || !tinte) tinte = [1, 0.95, 0.75, 0.6 * gk]; ex *= 1 + 0.14 * gk; ey *= 1 - 0.12 * gk; }      /* D905b: al recibir se aplasta un instante, el golpe se nota en el cuerpo */
    if (m.anti) { f = M.frames['anti' + f] ? 'anti' + f : f; if ((f === m.t || !f.startsWith('anti')) && !(m.t === 'chispa' && f.startsWith('ch16_v'))) tinte = tinte || [1, 0.55, 0.85, 0.45];      /* antimuon y pión positivo aún sin dibujo propio: el suyo con tinte rosa */ const o = m.par && G.mon.find(q => q.id === m.par);                           // antimateria: el gemelo en hueco. Si su pareja está cerca, la línea de la carga los une y se cierra
      if (o && !o.muerto) { const a = S(pies(m.x, m.y, 0.8)), b = S(pies(o.x, o.y, 0.8)), dd = Math.hypot(o.x - m.x, o.y - m.y), k = clamp(1 - dd / 6, 0, 1); PIN.linea(a[0], a[1], b[0], b[1], 1 + 1.5 * k, AMAR, 0.35 + 0.6 * k, 3 + 3 * k, 5, -t * 90); PIN.linea(b[0], b[1], a[0], a[1], 1, BLANCO, 0.25 + 0.5 * k, 2, 5, -t * 90);
        for (const q of [a, b]) PIN.anillo(q[0], q[1], 7 + 5 * (1 - k) + 2 * Math.sin(t * 12), 1, AMAR, 0.4 + 0.5 * k); } }
    if (m.t === 'nucleo') {                                                                                          // el jefe: cerrado late, abierto enseña el punto duro, y cuando corre va aplastado como un disco
      const ab = m.je === 'abierto'; f = ab ? 'nucleo_o' + clamp(Math.floor(Math.min(m.jt, 2.4 - m.jt) / 0.08), 0, 2) : 'nucleo_m' + (Math.floor(t * 6) % 4);
      if (m.plano) { ex = 1 - 0.55 * m.plano * Math.abs(m.dx); ey = 1 - 0.45 * m.plano * Math.abs(m.dy); } if (m.je === 'carga') { ex *= 1 + 0.025 * Math.sin(t * 60); ey *= 1 - 0.05 * Math.min(1, m.jt / 0.8); }
      if (m.elem && !tinte) tinte = [1, 0.84, 0.35, 0.09 * m.elem]; if (m.tElem && t - m.tElem < 0.5) tinte = [1, 0.84, 0.35, 0.8 * (1 - (t - m.tElem) / 0.5)];
      const pj = pies(m.x, m.y, 2.5); if (ab) { foco(pj[0], pj[1], 46, AMAR, 1.5, 0.5); const sj = S(pj); PIN.mancha(sj[0], sj[1] + 6, 30, 30, AMAR, 0.35 + 0.15 * Math.sin(t * 14), 1.8); } else foco(pj[0], pj[1], 40, NARANJA, 0.6, 0.3);
      if (m.je === 'centro' || m.je === 'choca') { const xw = m.lado2 * LIM.x, a = S(pant(xw, 0, 2.5)), b = S(pant(m.je === 'choca' ? m.x2 : xw, 0, 2.5)), c0 = S(pant(0, 0, 2.5)), k = m.je === 'centro' ? m.jt / 1.2 : 1;      // el segundo núcleo viene de frente por el haz
        PIN.linea(a[0], a[1], c0[0], c0[1], 2, [0.72, 0.96, 1], (0.4 + 0.5 * k) * (0.55 + 0.45 * Math.pow(Math.sin(t * 20), 2)), 5, 6, -t * 90 * m.lado2);
        if (m.je === 'choca') { PIN.haces.push({ tipo: 0, x0: a[0], y0: a[1], x1: b[0], y1: b[1], edad: m.jt, off: -1, sem: 5 }); const p2 = pies(m.x2, 0, 0); pon({ f: 'nucleo_m' + (Math.floor(t * 6) % 4), mx: p2[0], my: p2[1], alto: T.alto, ex: 0.45, ey: 1, esp: m.lado2 > 0, alfa: 1, tinte: null, amb: AMB_S, refl: true, rs: T.rs, z: 0, gx: m.x2, gy: 0, orden: pant(m.x2, 0)[1] }); } }
      if (m.je === 'entra') { const a = S(pant(m.ox, m.oy, 2.5)), b = S(pant(m.x, m.y, 2.5)); PIN.haces.push({ tipo: 0, x0: a[0], y0: a[1], x1: b[0], y1: b[1], edad: m.jt, off: -1, sem: 3 }); } }
    const p = pies(m.x, m.y, z), jit = m.est === 'ataca' && (m.t === 'chispa' && m.q < TIEMPOS.chispa.golpe || m.t === 'proton' && m.q > TIEMPOS.proton.carga && m.q < TIEMPOS.proton.golpe) ? (h1(Math.floor(t * 40), m.id) - 0.5) * 2 : 0;
    const hue = m.t === 'chispa' && typeof chispaHue === 'function' ? chispaHue(m) : undefined, esp = m.est !== 'ataca' ? m.esp : m.t === 'chispa' && typeof chispaMira === 'function' ? chispaMira(m) : false;      /* El positrón con las vistas ch16 y su paleta */
    m.fUlt = f; m.espUlt = esp; m.hueUlt = hue;      /* el último cuadro pintado, para que su caída sea el mismo dibujo y no un cuadro viejo */
    pon({ f, hue, mx: p[0] + jit, my: p[1], alto: T.alto, ex, ey, esp, alfa, tinte, amb: AMB_S, refl: z === 0 && alfa > 0.9, rs: T.rs, z, gx: m.x, gy: m.y, orden: pant(m.x, m.y)[1], m });
    if (m.t === 'chispa' && typeof chispaSobre === 'function') chispaSobre(m, S, p, t, dtR, z);      
    if (m.t === 'nucleo' && (m.je === 'carga' || m.je === 'corre')) {                                               // el aviso del jefe: el pasillo por el que va a pasar y, si va a rozarte, el círculo del pulso de luz
      const k = m.je === 'carga' ? Math.min(1, m.jt / 1.1) : 1, late = 0.55 + 0.45 * Math.pow(Math.sin(k * k * 40 + t * 8), 2), al = (m.fijo ? 0.45 + 0.45 * k : 0.25) * late, nx = -m.dy, ny = m.dx, c = corta(m.x, m.y, m.dx, m.dy);
      if (c) { const ad = ((c[2] - m.x) * m.dx + (c[3] - m.y) * m.dy) > 0, fx = ad ? c[2] : c[0], fy = ad ? c[3] : c[1], L = Math.hypot(fx - m.x, fy - m.y);
        for (const sg of [-1, 1]) { const a = S(pies(m.x + nx * sg * T.r, m.y + ny * sg * T.r)), b = S(pies(fx + nx * sg * T.r, fy + ny * sg * T.r)); PIN.linea(a[0], a[1], b[0], b[1], 1.5, AMAR, al, 4, 6, t * 70); }
        for (let q = 3 + ((t * 9) % 4); q < L; q += 4) { const pu = S(pies(m.x + m.dx * (q + 1), m.y + m.dy * (q + 1))); for (const sg of [-1, 1]) { const ba = S(pies(m.x + m.dx * q + nx * sg * 1.3, m.y + m.dy * q + ny * sg * 1.3)); PIN.linea(ba[0], ba[1], pu[0], pu[1], 1.5, AMAR, al * 0.8, 3); } } }
      if (m.roza && m.fijo && !m.pulso) { const b = S(pies(m.bx, m.by)), R = R_PULSO * M.PXM; PIN.disco(b[0], b[1], R, BLANCO, 0.03 + 0.09 * k * late); PIN.anillo(b[0], b[1], R, 2, BLANCO, 0.5 + 0.45 * late, true); PIN.anillo(b[0], b[1], R * (1 - 0.8 * (m.je === 'corre' ? 1 : k)), 1.5, AMAR, 0.7); } }
    // lo inestable lleva un aro violeta que gira. No es una cuenta atrás: decae al azar y nadie sabe cuándo
    if (m.reloj > 0 && m.t !== 'neutrino' && m.est !== 'nace') { const g = S(pies(m.x, m.y)), rx = T.rs[0] + 6, ry = rx * 0.42, al = 0.5 + 0.25 * Math.sin(t * 5 + m.id), gi = t * 1.6 + m.id;
      for (let i = 0; i < 10; i++) { const a0 = gi + 6.2832 * i / 10, a1 = a0 + 0.32; PIN.linea(g[0] + Math.cos(a0) * rx, g[1] + Math.sin(a0) * ry, g[0] + Math.cos(a1) * rx, g[1] + Math.sin(a1) * ry, 1.4, VIOL, al, 2); } }
    // ----- avisos de ataque: el color es el de la fuerza y el dibujo es el área exacta del daño -----
    if (m.est === 'ataca') { const q = m.q, s = S(pies(m.x, m.y)), TM = TIEMPOS[m.t];
      const fin = (u) => u > 0.82 && Math.floor(t * 20) % 2 ? 0.35 : 1;                                        // parpadeo final: está a punto de pegar
      const raya = (x0, y0, x1, y1, col, al) => { PIN.linea(x0, y0, x1, y1, 5, [0.02, 0.03, 0.08], 0.7 * al, 1); PIN.linea(x0, y0, x1, y1, 3, col, al, 3); };      // borde oscuro y trazo de 3 px
      const aro = (x, y, r, col, al) => { PIN.anillo(x, y, r, 5, [0.02, 0.03, 0.08], 0.6 * al); PIN.anillo(x, y, r, 3, col, al, true); };
      if (m.t === 'chispa' && typeof chispaAviso === 'function' && chispaAviso(m, S, s, t, dtR)) { }      
      else if (m.t === 'chispa') { if (m.fijo && q < TM.golpe) { const k = clamp((q - TM.fija) / (TM.golpe - TM.fija), 0, 1), b = S(pies(m.bx, m.by)), f = fin(k); const PEL = [1, 0.42, 0.3]; fxCarril(s[0], s[1] - 30, b[0], b[1] - 3, 9, k, PEL, 1, { pasos: 6 }); fxZona(b[0], b[1], 19, k, PEL, 1); PIN.mancha(s[0], s[1] - 30, 10 + 10 * k, 10 + 10 * k, PEL, 0.5 + 0.4 * k, 1.5); PIN.anilloVivo(s[0], s[1] - 30, 7 + 5 * k, 1.4, mezcla(PEL, BLANCO, 0.5), 0.5 + 0.5 * k);      /* el líder escalonado baja a saltos por un pasillo relleno y la chispa se carga */ if (SUENA && azarV() < dtR * 30 * k) G.part.push({ x: s[0] + CX + entV(-4, 4), y: s[1] - 30 + CY + entV(-4, 4), vx: entV(-40, 40), vy: entV(-60, 10), g: 200, v: 0.3, t: 0, c0: [1, 1, 0.8], c1: PEL, tam: 1 }); }      /* pasillo y zona con volumen, la chispa se carga */      /* el aviso de la chispa en rojo de peligro, no en el ámbar de tu Fotón */
        if (m.tRayo && t - m.tRayo < 0.14) { const k = 1 - (t - m.tRayo) / 0.14, b = S(pies(m.bx, m.by)), s6 = Math.floor(t * 60) * 7 + m.id;                 // el rayo: grueso, quebrado y distinto en cada fotograma
          fxTubo(s[0], s[1] - 30, b[0], b[1] - 3, 4 + 4 * k, AMAR, Math.min(1, 0.4 + k), { luz: 1.4, colN: BLANCO, fil: 0 }); PIN.mancha(s[0], s[1] - 30, 18 * k + 4, 18 * k + 4, BLANCO, k, 1.3); relampago(s[0], s[1] - 30, b[0], b[1] - 3, s6, 6, 4, AMAR, 0.6 + 0.4 * k, 0.6, 4); relampago(s[0], s[1] - 30, b[0], b[1] - 3, s6 + 50, 9, 1.6, [1, 0.97, 0.7], 0.8 * k, 0.4, 3); relampago(s[0], s[1] - 30, b[0], b[1] - 3, s6 + 90, 12, 1, [1, 0.6, 0.3], 0.5 * k, 0.5, 3);      /* el rayo de la chispa tiene cuerpo, tres trazos y golpea el suelo */
          if (m.rayoV !== m.tRayo && SUENA) { m.rayoV = m.tRayo; fxGolpe(m.bx, m.by, { col: AMAR, f: 1, z: 0.15, para: 0, tiembla: 1.2, grieta: true }); }
          PIN.mancha(b[0], b[1] - 3, 26, 26, AMAR, 0.9 * k, 1.4); PIN.mancha(b[0], b[1] - 3, 9, 9, BLANCO, k, 1); foco(s[0] + CX, s[1] - 30 + CY, 10, AMAR, 0.8 * k, 0.6 * k, b[0] + CX, b[1] - 3 + CY); } }
      else if (m.t === 'proton' && q < TM.golpe) { const k = q / TM.golpe, r = 3.6 * M.PXM; fxZona(s[0], s[1] - 6, r, k, AMAR, 1); }      // el disco se llena hasta el borde: cuando toca el aro, pega
      else if (m.t === 'neutron' && m.fijo && q < TM.golpe) { const k = (q - TM.fija) / (TM.golpe - TM.fija), b = S(pies(m.bx, m.by)), r = 2.6 * M.PXM; fxZona(b[0], b[1] - 4, r, k, GRIS, 1.1); }
      else if (m.t === 'muon' && m.fijo) { const nx = -m.dy * 1.15, ny = m.dx * 1.15, L = 14.2;
        if (q < TM.sale) { const k = clamp((q - TM.fija) / (TM.sale - TM.fija), 0, 1); { const a = S(pies(m.sx, m.sy)), b = S(pies(m.sx + m.dx * L * Math.max(0.2, k), m.sy + m.dy * L * Math.max(0.2, k))), w = Math.hypot(S(pies(m.sx + nx, m.sy + ny))[0] - a[0], S(pies(m.sx + nx, m.sy + ny))[1] - a[1]); fxCarril(a[0], a[1], b[0], b[1], w, k, AMAR, 1); } }      /* los raíles son un pasillo con suelo oscuro, relleno y flechas */      // los raíles crecen hasta su largo
        else if (q < TM.fin) { const a = S(pies(m.x, m.y, 0.5)), b = S(pies(m.x - m.dx * 5, m.y - m.dy * 5, 0.5)), L = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, vx = (a[0] - b[0]) / L, vy = (a[1] - b[1]) / L, k = 1 - (q - TM.sale) / (TM.fin - TM.sale);      /* el muon embiste recto como una bala pesada. Casi no radia, así que la estela es limpia y sin chispas */
          fxCometa(a[0] + vx * 10, a[1] + vy * 10, vx, vy, L + 10, 11, [0.45, 0.6, 1], 0.9 * Math.min(1, k * 3)); PIN.linea(b[0], b[1], a[0], a[1], 2, AMAR, 0.8, 2.5);
          for (const sg of [-1, 1]) { const cx = a[0] + vx * 14, cy = a[1] + vy * 14; fxBanda(cx, cy, cx - vx * 14 - vy * 12 * sg, cy - vy * 14 + vx * 12 * sg, 2.5, [0.7, 0.85, 1], 0.6); }
          PIN.sombra(a[0], a[1] + 16, 22, 7, 0.35); foco(a[0] + CX, a[1] + CY, 20, [0.45, 0.6, 1], 1.2, 0.5, b[0] + CX, b[1] + CY); } }
      else if (VUELA[m.t] && m.fijo && q < TM.baja + (TM.fin - TM.baja) * 0.476) { const k = clamp((q - TM.fija) / (TM.baja + (TM.fin - TM.baja) * 0.476 - TM.fija), 0, 1), a = S(pies(m.sx, m.sy, 1)), b = S(pies(m.bx, m.by, 0.6)); const ck = m.t === 'kaon' ? [0.78, 0.45, 1] : [1, 0.35, 0.62], x1 = a[0] + (b[0] - a[0]) * Math.max(0.15, k), y1 = a[1] + (b[1] - a[1]) * Math.max(0.15, k); { const g0 = S(pies(m.sx, m.sy)), g1 = S(pies(m.bx, m.by)); fxRelleno(g0[0], g0[1], g0[0] + (g1[0] - g0[0]) * Math.max(0.15, k), g0[1] + (g1[1] - g0[1]) * Math.max(0.15, k), 5, ck, 0.22 + 0.25 * k, 0); for (let u = 0; u <= 1; u += 0.12) PIN.sombra(g0[0] + (g1[0] - g0[0]) * u, g0[1] + (g1[1] - g0[1]) * u, 9, 4, 0.25 * k); }      /* la sombra del picado corre por el suelo */
        fxCarril(a[0], a[1], b[0], b[1] + 2, 8, k, ck, 1); fxZona(b[0], b[1] + 6, 17, k, ck, 1, { liso: m.t === 'kaon' }); PIN.disco(b[0], b[1] + 6, 17 * m9Suave(k), mezcla(ck, BLANCO, 0.3), 0.18 * k); if (m.t === 'kaon') for (const [dx, dy] of [[0, -13], [13, 0], [0, 13], [-13, 0]]) { fxRelleno(b[0] + dx * 1.3, b[1] + 6 + dy * 1.1, b[0] + dy * 1.3, b[1] + 6 - dx * 1.1, 3.2, ck, 0.75 * fin(k), 0); PIN.linea(b[0] + dx * 1.3, b[1] + 6 + dy * 1.1, b[0] + dy * 1.3, b[1] + 6 - dx * 1.1, 1.6, mezcla(ck, BLANCO, 0.4), 0.9 * fin(k), 2); }      /* el kaón avisa con rombo y el pión con zona redonda, los dos con volumen */ }      // el kaón avisa a trazos con un rombo, el pión con raya y aro
      if (VUELA[m.t] && q > TM.baja && q < TM.fin) { const p2 = S(p), ck = m.t === 'kaon' ? [0.78, 0.45, 1] : [1, 0.35, 0.62], tx = -(m.bx - m.sx) * 2.2, ty = (m.by - m.sy) * 1.6, L = Math.hypot(tx, ty) || 1;      /* el picado deja una cola con cuerpo y el suelo se oscurece donde va a caer */
        fxCometa(p2[0], p2[1] - 10, -tx / L, -ty / L, Math.min(70, L), 6, ck, 0.85, { chispas: dtR * 40 }); const g2 = S(pies(m.x, m.y)); PIN.sombra(g2[0], g2[1], 14, 5, 0.4); }
    }
  }
  if (typeof m9DibujaMundo === 'function') m9DibujaMundo(S, pon, dtR);      /* avisos, balas y escenario de los jefes de monstruos9.js */
  if (typeof muonDibujaMundo === 'function') muonDibujaMundo(S, pon, dtR);      
  if (typeof chispaMundo === 'function') chispaMundo(S, dtR);      
  if (typeof rhoDibuja === 'function') rhoDibuja(S, pon, dtR);      
  if (typeof positronDibujaMundo === 'function') positronDibujaMundo(S, pon, dtR);      /* Líneas, fotones de 511 keV y paredes que se encienden (ente_positron.js) */
  // ----- objetos de la arena: el bloque de plomo y el blanco de tungsteno. Caen del techo como las piezas -----
  for (const o of G.objetos) { const p = pies(o.x, o.y), ed = t - o.t0, cae = ed < 0.35 ? Math.pow(1 - ed / 0.35, 2) : 0, al = o.fuera ? Math.max(0, 1 - (t - o.fuera) / 0.5) : 1, gol = t - o.golpe < 0.12, bl = o.k === 'blanco';
    pon({ f: bl ? 'blanco_0' : 'bloque_' + Math.min(2, o.golpes), mx: p[0], my: p[1] - cae * 90, alto: bl ? 30 : 22, alfa: al, amb: AMB_S, rs: bl ? [10, 4] : [16, 6], refl: cae === 0, orden: p[1], tinte: gol ? [1, 1, 1, 0.7] : null });
    if (bl && !o.fuera && cae === 0) { const s = S(pies(o.x, o.y, 1.25)), pul = 0.7 + 0.3 * Math.sin(t * 5 + o.id), k = clamp(o.carga / 50, 0, 1); foco(p[0], p[1] - 28, 18, CIAN, 0.8 * pul, 0.35); PIN.anillo(s[0], s[1], 10 + 5 * k, 1, CIAN, 0.35 + 0.5 * k); if (k > 0) PIN.mancha(s[0], s[1], 8 + 10 * k, 8 + 10 * k, BLANCO, 0.5 * k, 1.6); }
    if (ed < 0.5 && ed >= 0.35) PIN.anillo(p[0] - CX, p[1] - CY, 6 + (ed - 0.35) / 0.15 * 22, 1.5, GRIS, 1 - (ed - 0.35) / 0.15); }
  // ----- piezas de mejora: caen del techo, laten con el color de su fuerza y se apagan cuando eliges otra -----
  for (const mo of G.modulos) { if (mo.lote) continue;      /* las piezas de la pausa ya no caen en la sala */ const p = pies(mo.x, mo.y), ed = t - mo.t0, c = FAM_COL[mo.mej.fam], cae = ed < 0.35 ? Math.pow(1 - ed / 0.35, 2) : 0; let al = 1; if (mo.off) al = Math.max(0, 1 - (t - mo.off) / 0.7); if (mo.cogido) al = Math.max(0, 1 - (t - mo.cogido) / 0.5);
    pon({ f: 'modulo_' + Math.min(3, mo.mej.fam), mx: p[0], my: p[1] - cae * 90, alto: 30, alfa: al, amb: AMB_S, rs: [10, 4], refl: cae === 0, orden: p[1], tinte: mo.off ? [0.1, 0.12, 0.2, 0.75] : null });
    if (!mo.off && cae === 0) { const pul = 0.7 + 0.3 * Math.sin(t * 4 + mo.id), sx = p[0] - CX, sy = p[1] - CY, ult = mo.hasta - t < 4 ? 0.5 + 0.5 * Math.abs(Math.sin(t * 7)) : 1;
      foco(p[0], p[1] - 14, 30, c, 1.2 * pul * al * ult, 0.5 * al); PIN.mancha(sx, sy - 16, 18, 24, c, 0.55 * pul * al * ult, 1.6); PIN.linea(sx, sy - 26, sx, sy - 84, 2.5, c, 0.2 * pul * al * ult, 5); PIN.anillo(sx, sy, 1.35 * M.PXM, 1, c, 0.4 * al * ult, true);
      for (let r = 0; r <= mo.rar; r++) PIN.anillo(sx, sy - 40 - r * 6, 5 + r, 1, mo.rar === 3 ? [1, 0.84, 0.35] : BLANCO, (0.55 + 0.3 * Math.sin(t * 5 + r)) * al * ult);
      if (azarV() < dtR * (14 + 14 * mo.rar)) G.part.push({ x: p[0] + entV(-5, 5), y: p[1] - 12, vx: entV(-6, 6), vy: entV(-34, -14), g: 0, v: 0.9, t: 0, c0: BLANCO, c1: c, tam: 1 }); }
    if (ed < 0.5 && ed >= 0.35) PIN.anillo(p[0] - CX, p[1] - CY, 6 + (ed - 0.35) / 0.15 * 22, 1.5, c, 1 - (ed - 0.35) / 0.15); }
  // sombras, luces y entrega al pintor
  for (const o of sp) {
    if (!o.luces) o.luces = luces(o.mx, o.my, o.alto || 30); const sx = o.mx - CX, sy = o.my - CY;
    if (!o.sinSombra && o.rs) { const g = o.z ? S(pies(o.gx, o.gy)) : [sx, sy], k = Math.max(0.45, 1 - 0.13 * (o.z || 0)) * (o.ex || 1); PIN.sombra(g[0], g[1], o.rs[0] * k, o.rs[1] * k, (o.z || 0) > 0.5 ? 0.22 : 0.36);
      const l = o.luces[0]; if (l && l[2] > 0.14 && !(o.z > 0.5)) { const lg = o.rs[0] * (1 + 1.1 * l[2]); PIN.sombra(g[0] - l[0] * lg * 0.9, g[1] + l[1] * lg * 0.55, lg, o.rs[1] * 1.1, 0.4 * l[2]); } }
    const en = o.ente || o.m, kb = en && typeof kitBordeSala === 'function';      /* Borde por carga, giro de tono y chapa del símbolo la primera vez */
    PIN.sprites.push({ f: o.f, x: sx, y: sy, ex: o.ex || 1, ey: o.ey || 1, esp: o.esp, alfa: o.alfa, tinte: o.tinte, amb: o.amb, luces: o.luces, calor: calor(o.mx, o.my), refl: o.refl, orden: o.orden, borde: o.borde !== undefined ? o.borde : kb ? kitBordeSala(en) : null, hue: o.hue || (kb ? kitHueSala(en) : null) });      /* o.hue manda, para el color de cada monstruo */
    if (kb && en.kitChapa !== t) { en.kitChapa = t; kitChapaSala(en, S); kitAntiSala(en, o, sx, sy); }
    const m = o.m, f = M.frames[o.f]; if (m && f && f.anc && m.est !== 'nace') { const ex = o.ex || 1, ey = o.ey || 1, x0 = Math.round(sx - (o.esp ? f.w - f.px : f.px) * ex), y0 = Math.round(sy - f.py * ey);
      let carga = (f.carga || 1) * (m.est === 'ataca' ? 1 : 0.25); /* en reposo la cresta casi apagada: lo que chispea es lo que va a pegar */ if (m.est === 'ataca' && m.t === 'chispa' && m.q >= TIEMPOS.chispa.golpe && m.q < TIEMPOS.chispa.golpe + 0.2) carga = 0.25; if (m.t === 'nucleo') carga = m.je === 'carga' ? 1.5 + 0.9 * Math.min(1, m.jt / 0.8) : m.je === 'abierto' ? 0.6 : 1.5; cresta(m, x0, y0, f, o.esp, ey, carga, o.alfa === undefined ? 1 : o.alfa); }
  }
  // ----- quarks atados por cuerdas de gluones. Nunca van sueltos: o los capturas o las cuerdas se encogen y vuelven a cerrar el hadrón -----
  for (const g of G.grupos) { if (J.m.rCap > 1.01 && g.cog < 0) { const p = S(pies(g.x, g.y)); PIN.anillo(p[0], p[1], 1.9 * J.m.rCap * M.PXM, 2, QG, 0.35 + 0.15 * Math.sin(t * 6)); }      /* Trampa de color: se ve hasta dónde capturas */
    const ed = t - g.t0, n = g.qs.length, R0 = n === 3 ? 1.05 : 0.75; let rho, cx = g.x, cy = g.y, tens = 0;
    if (g.cog >= 0) { const u = clamp((t - g.cog) / 0.26, 0, 1), e = u * u; cx = g.x + (J.x - g.x) * e; cy = g.y + (J.y - g.y) * e; rho = R0 * (1 - 0.8 * e); }
    else if (ed < 0.3) rho = R0 * 1.2 * (1 - Math.pow(1 - ed / 0.3, 2));
    else { tens = clamp(1 - (g.dur - ed) / 2.6, 0, 1); rho = R0 * (1 - 0.78 * tens * tens) * (1 + 0.05 * Math.sin(t * 6 + g.id)); }
    const pts = g.qs.map((q, i) => { const a = g.a0 + i * 6.2832 / n + t * 0.6 + Math.sin(t * 38 + i * 2.1) * 0.1 * tens; return S(pies(cx + Math.cos(a) * rho, cy + Math.sin(a) * rho * 0.85, 0.55 + 0.12 * Math.sin(t * 5 + i * 2))); });
    const cc = S(pies(cx, cy, 0.55)), sg = S(pies(cx, cy)); PIN.sombra(sg[0], sg[1], 7 * rho + 3, 3 * rho + 1.5, 0.28);
    for (let i = 0; i < (n === 2 ? 1 : n); i++) { const a = pts[i], b = pts[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, amp = 1.2 + 2.6 * tens; let px = a[0], py = a[1];      // la cuerda vibra más cuanto más tensa
      for (let k = 1; k <= 6; k++) { const u = k / 6, o = Math.sin(u * Math.PI) * Math.sin(u * 9 - t * (20 + 30 * tens) + i * 2) * amp, x = a[0] + (b[0] - a[0]) * u + nx * o, y = a[1] + (b[1] - a[1]) * u + ny * o; PIN.linea(px, py, x, y, 1.2 + tens, [0.72, 1, 0.8], 0.6 + 0.4 * tens, 2.5 + 2 * tens); px = x; py = y; } }
    if (tens > 0.3) { PIN.mancha(cc[0], cc[1], 26 * tens, 26 * tens, [0.75, 1, 0.82], 0.5 * tens * (0.6 + 0.4 * Math.sin(t * 30)), 1.5); foco(cc[0] + CX, cc[1] + CY, 16, [0.75, 1, 0.82], 0.9 * tens, 0.3 * tens); }
    g.qs.forEach((q, i) => { const p = pts[i]; PIN.mancha(p[0], p[1], 11, 11, q.col, 0.6, 2); if (q.anti) PIN.efecto(false, p[0], p[1], 4.5, 4.5, q.col, 1, 1, 0.72, 0.28, 0); else PIN.efecto(false, p[0], p[1], 3.6, 3.6, q.col, 1, 2, 1);
      PIN.punto(p[0] - 2, p[1] - 3, BLANCO, 1, 2); foco(p[0] + CX, p[1] + CY, 8, q.col, 0.4, 0.1); }); }
  // ----- los dos fotones de un pión neutro -----
  for (const g of G.gammas) { const k = 1 - (t - g.t0) / 0.22, a = S(pies(g.x - g.nx * 9, g.y - g.ny * 9, 1)), b = S(pies(g.x + g.nx * 9, g.y + g.ny * 9, 1)), c = S(pies(g.x, g.y, 1));
    fxTubo(a[0], a[1], b[0], b[1], 2 + 5 * k, [1, 0.93, 0.7], k, { v: 900, sem: g.t0 * 9, colN: BLANCO }); PIN.mancha(c[0], c[1], 40, 40, [1, 0.95, 0.8], k, 1.5); PIN.anilloVivo(c[0], c[1], 6 + 30 * (1 - k), 2 * k + 0.5, BLANCO, k);      /* los dos fotones del pión neutro como tubos de luz */ foco(a[0] + CX, a[1] + CY, 10, [1, 0.9, 0.6], 1.4 * k, 0.6 * k, b[0] + CX, b[1] + CY); }
  // ----- disparos y látigo -----
  for (const s of G.tiros) { const z = 0.9, p = S(pies(s.x, s.y, z)), vl = Math.hypot(s.vx, s.vy), ux = s.vx / vl, uy = s.vy / vl;
    if (s.k === 0) { const rec = s.x0 === undefined ? 9 : Math.hypot(s.x - s.x0, s.y - s.y0), c1 = Math.min(1.5, rec), c2 = Math.min(4.4, rec), q1 = S(pies(s.x - ux * c1, s.y - uy * c1, z)), q2 = S(pies(s.x - ux * c2, s.y - uy * c2, z)),      /* la cola nunca pasa por detrás de donde nació */ nl = Math.hypot(p[0] - q1[0], p[1] - q1[1]) || 1, nx = -(p[1] - q1[1]) / nl, ny = (p[0] - q1[0]) / nl, f = s.f || 1;   // sin masa: recto, de borde duro, con un fleco rojo y azul en la cola
      const Jm = J.m, gr = Math.min(3, Jm.danF), lu = 1 / Math.max(0.35, Jm.cadF);      // firmas de pieza: Rayo gamma engorda y blanquea el perno, Luminosidad alarga la cola, Compton le pone un aro
      const c3 = Math.min(4.4 * Math.max(1, lu), rec), q3 = S(pies(s.x - ux * c3, s.y - uy * c3, z)), Lc = Math.hypot(p[0] - q3[0], p[1] - q3[1]), vx = (p[0] - q3[0]) / (Lc || 1), vy = (p[1] - q3[1]) / (Lc || 1), r = 4.8 + 1.5 * gr;      // un paquete de onda, no una raya
      fxCometa(p[0], p[1], vx, vy, Lc, r, AMBAR, f, { chispas: dtR * 70, colC: gr > 1.2 ? BLANCO : [1, 1, 0.9] });
      for (let j = 0; j < 4; j++) { const d = j * r * 1.2, rr = r * (2.3 - j * 0.4); PIN.mancha(p[0] - vx * d, p[1] - vy * d, rr * (1 + 0.35 * Math.abs(vx)), rr * (1 + 0.35 * Math.abs(vy)), j ? AMBAR : [1, 0.9, 0.6], (0.6 - 0.08 * j) * f, 1.5); }      // D902b: la cabeza es un paquete alargado con volumen
      PIN.mancha(p[0], p[1], r * 1.5, r * 1.5, BLANCO, f, 1.1); { const g0 = S(pies(s.x, s.y)), g1 = S(pies(s.x - ux * Math.min(2.5, rec), s.y - uy * Math.min(2.5, rec))); PIN.mancha(g0[0], g0[1], 20 + 4 * gr, 7, AMBAR, 0.4 * f, 1.5); fxBanda(g1[0], g1[1], g0[0], g0[1], 4, [1, 0.6, 0.2], 0.25 * f); }      // y su luz en el suelo de cristal
      PIN.linea(q1[0] + nx * 2, q1[1] + ny * 2, p[0], p[1], 1, [1, 0.4, 0.3], 0.5 * f, 2.5); PIN.linea(q1[0] - nx * 2, q1[1] - ny * 2, p[0], p[1], 1, [0.4, 0.75, 1], 0.5 * f, 2.5);      // el fleco rojo y azul
      { const Lw = Math.min(Lc, 46), A = 4.5 + 1.6 * gr; let px = p[0], py = p[1];      // el campo eléctrico del fotón oscila a lo ancho, dentro de su envolvente, y corre con él
        for (let k = 1; k <= 16; k++) { const sx = Lw * k / 16, env = Math.exp(-Math.pow((sx / Lw - 0.4) * 3.2, 2)), o = Math.sin(sx * 0.62 - t * 80) * A * env, x = p[0] - vx * sx + nx * o, y = p[1] - vy * sx + ny * o; PIN.linea(px, py, x, y, 1.6, [1, 0.96, 0.75], 0.95 * f, 2.4); px = x; py = y; } }
      foco(p[0] + CX, p[1] + CY, 18 + 4 * gr, AMBAR, 1.0 * f, 0.45 * f); if (s.reb > 0) { PIN.anillo(p[0], p[1], 7 + 2 * Math.sin(t * 30), 1.6, AMBAR, 0.9 * f); PIN.anillo(p[0], p[1], 11, 1, [1, 0.9, 0.6], 0.4 * f, true); } }
    else { const w = 1 + 0.12 * Math.sin(t * 34), q = S(pies(s.x - ux * 1.5, s.y - uy * 1.5, z)), R = 8.5 * w;                                        // pesado: deforma lo de detrás, corona violeta y una estela que se deshace
      { const q4 = S(pies(s.x - ux * 3.2, s.y - uy * 3.2, z)), Lq = Math.hypot(p[0] - q4[0], p[1] - q4[1]) || 1, g = S(pies(s.x, s.y)); PIN.sombra(g[0], g[1], 16, 6, 0.45); PIN.mancha(g[0], g[1], 22, 8, VIOL, 0.3, 1.5); fxCometa(p[0], p[1], (p[0] - q4[0]) / Lq, (p[1] - q4[1]) / Lq, Lq, 8, VIOL, 0.75); }      /* el bosón pesado lleva sombra, luz en el suelo y estela con cuerpo */
      PIN.lente(p[0], p[1], 26, 6); PIN.mancha(p[0], p[1], 28, 28, VIOL, 0.6, 1.7); PIN.mancha(p[0], p[1], 7, 7, BLANCO, 1, 1.2); PIN.anillo(p[0], p[1], R * J.m.radW, 1.6, [0.9, 0.76, 1], 0.95); if (J.m.cadW < 0.99) PIN.anillo(p[0], p[1], R * J.m.radW + 4, 1.2, VIOL, 0.8); if (J.m.atW > 1.01) PIN.anillo(p[0], p[1], R * J.m.radW + 9 + 2 * Math.sin(t * 4), 2, VIOL, 0.45);      /* firmas de pieza de la W */
      for (let i = 0; i < 2; i++) { let px = null, py = null; for (let k = 0; k <= 5; k++) { const a = t * 11 * (i ? -1 : 1) + i * 2 + k * 0.32, x = p[0] + Math.cos(a) * (R + 5), y = p[1] + Math.sin(a) * (R + 5) * 0.55; if (px !== null) PIN.linea(px, py, x, y, 1.3, [0.95, 0.85, 1], 0.75, 2.5); px = x; py = y; } }
      if (s.k === 3) { PIN.anillo(p[0], p[1], R + 6, 1.2, BLANCO, 0.8); PIN.anillo(p[0], p[1], R + 11, 1, [0.9, 0.76, 1], 0.4); }        // el Z es neutro: dos aros parejos, sin lado
      foco(p[0] + CX, p[1] + CY, 22, VIOL, 1.1, 0.45);
      if (azarV() < dtR * 55) G.part.push({ x: p[0] + CX + entV(-5, 5), y: p[1] + CY + entV(-5, 5), vx: -ux * 30 + entV(-25, 25), vy: uy * 20 + entV(-25, 25), g: 70, v: 0.4, t: 0, c0: [0.92, 0.82, 1], c1: VIOL, tam: 1 }); } }
  // ----- láser: un rayo que no se suelta. Lo pinta pintaLaser, más abajo -----
  { if (t < LZV.t0 || t < LZV.t1) { LZV.on = false; LZV.t0 = LZV.t1 = -9; }      // partida nueva: el reloj vuelve a cero
    const I0 = INSTRUMENTOS[J.inst[0]], L = G.laser, vivo = !G.fin && J.fuerza === 0 && !!I0 && I0.dispara === 'laser' && J.apreta && t - L.t < Math.max(0.09, J.cad * 1.8);
    if (vivo && !LZV.on) { LZV.on = true; if (t - LZV.t1 > 0.12) LZV.t0 = t; } else if (!vivo && LZV.on) { LZV.on = false; LZV.t1 = t; }
    LZV.k += ((L.da ? L.k : 0) - LZV.k) * Math.min(1, dtR * (L.k > LZV.k ? 14 : 22));
    if (LZV.on || t - LZV.t1 < 0.16) pintaLaser(J, t, dtR, pj, bocaX, bocaY); }
  // ----- chorro: un haz estrecho de trozos rosas, como lo que sale de un choque -----
  for (const c of G.chorros) { const u = (t - c.t0) / 0.28; if (u < 0 || u > 1) continue; const e1 = Math.min(1, u * 2.2), e0 = Math.max(0, e1 - 0.5), k = 1 - u * u, o = S(pies(c.x, c.y, 0.9));      // la cuerda de color se estira, se rompe en trozos y cada trozo es un hadrón. Un chorro de verdad
    const fin = S(pies(c.x + Math.cos(c.an) * c.l * e1, c.y + Math.sin(c.an) * c.l * e1, 0.9)), nr = u < 0.35 ? 1 : 1 + Math.floor((u - 0.35) * 12);      // la cuerda: entera al principio, luego en trozos cada vez más cortos
    for (let j = 0; j < nr; j++) { const s0 = j / nr + (nr > 1 ? 0.12 / nr : 0), s1 = (j + 1) / nr - (nr > 1 ? 0.12 / nr : 0), A = [o[0] + (fin[0] - o[0]) * s0, o[1] + (fin[1] - o[1]) * s0], B = [o[0] + (fin[0] - o[0]) * s1, o[1] + (fin[1] - o[1]) * s1];
      fxRelleno(A[0], A[1], B[0], B[1], 6 * k + 2, QG, 0.9 * k); }
    for (let i = 0; i < 9; i++) { const an = c.an + (i - 4) * 0.05 + (h1(i, c.t0) - 0.5) * 0.06, f = 0.7 + 0.3 * h1(i, c.t0 + 2), a = S(pies(c.x + Math.cos(an) * c.l * e0 * f, c.y + Math.sin(an) * c.l * e0 * f, 0.9)), b = S(pies(c.x + Math.cos(an) * c.l * e1 * f, c.y + Math.sin(an) * c.l * e1 * f, 0.9)), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (i === 4) continue; const col = i % 3 === 0 ? [0.8, 0.5, 1] : i % 3 === 1 ? ROSA : [1, 0.62, 0.8]; fxCometa(b[0], b[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L, L, 4 + 2 * h1(i, c.t0 + 5), col, 0.9 * k); }      // los hadrones del chorro, cada uno con su cola
    if (u < 0.4) { const kk = 1 - u / 0.4; PIN.mancha(o[0], o[1], 30 * kk + 8, 30 * kk + 8, ROSA, 0.9 * kk, 1.7); PIN.mancha(o[0], o[1], 10, 10, BLANCO, kk, 1.2); PIN.anilloVivo(o[0], o[1], 6 + 20 * (1 - kk), 2, ROSA_P, kk); foco(o[0] + CX, o[1] + CY, 26, ROSA, 1.8 * kk, 0.6); }
    foco(o[0] + CX, o[1] + CY, 14, ROSA, 0.7 * k, 0.4 * k, fin[0] + CX, fin[1] + CY); }
  // ----- las dos mitades de un Z. Si son neutrinos solo queda el hueco -----
  for (const h of G.mitades) { if (typeof zMitad15 === 'function' && zMitad15(h, S, t)) continue;      /* Las dos medias esferas del Z (armas_foton.js) */
    const u = (t - h.t0) / 0.45, p = S(pies(h.x, h.y, 0.8)), q = S(pies(h.x - h.vx * 0.09, h.y - h.vy * 0.09, 0.8));
    if (h.ve) { const q2 = S(pies(h.x - h.vx * 0.16, h.y - h.vy * 0.16, 0.8)); PIN.linea(q2[0], q2[1], p[0], p[1], 5, VIOL, 0.8 * (1 - u), 5); PIN.linea(q[0], q[1], p[0], p[1], 2, BLANCO, 1 - u, 2); PIN.mancha(p[0], p[1], 12, 12, [0.9, 0.78, 1], 1 - u, 1.6); PIN.mancha(p[0], p[1], 5, 5, BLANCO, 1 - u, 1.3); foco(p[0] + CX, p[1] + CY, 14, VIOL, 1.1 * (1 - u), 0.4); } else PIN.linea(q[0], q[1], p[0], p[1], 1, [0.6, 0.66, 0.75], 0.5 * (1 - u), 1.5, 3, t * 80); }
  // ----- la liana: las tres cuerdas agarran algo pesado y se encogen contigo colgando -----
  if (J.liana) { const m = G.mon.find(q => q.id === J.liana.id); if (m) { const a = S(pies(J.x, J.y, 0.9)), b = S(pies(m.x, m.y, 0.9)), ln = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / ln, ny = (b[0] - a[0]) / ln, c0 = S(pies(J.liana.x0, J.liana.y0, 0.9));
      trenzaLiana(a, b, t); fxRelleno(c0[0], c0[1], a[0], a[1], 3, QG, 0.3, 8); PIN.mancha(b[0], b[1], 12, 12, BLANCO, 0.8, 1.5); foco(a[0] + CX, a[1] + CY, 12, QG, 0.9, 0.4, b[0] + CX, b[1] + CY); } }
  // ----- el gancho de gluones: tres cuerdas, una por color, que salen a agarrar quarks, se tensan, tiran y vuelven -----
  if (J.fuerza === 1 && !G.fin) { const I1 = INSTRUMENTOS[J.inst[1]], al = I1.alcance * J.m.alcG, an = Math.atan2(J.fy, J.fx), ab = I1.dispara === 'chorro' ? 0.2 : 0.75; let px = null, py = null;        // hasta dónde llega: un arco en el suelo
    for (let i = 0; i <= 12; i++) { const a = an - ab + 2 * ab * i / 12, p = S(pies(J.x + Math.cos(a) * al, J.y + Math.sin(a) * al)); if (px !== null) PIN.linea(px, py, p[0], p[1], 1, [0.6, 1, 0.75], 0.22, 2, 4, 0); px = p[0]; py = p[1]; } }
  for (const l of G.latigos) { const u = (t - l.t0) / 0.4, a = S(pies(J.x + l.fx * 1.79, J.y + l.fy * 1.41, 0.9)), sale = Math.min(1, u / 0.15), tensa = u >= 0.15 && u < 0.6, v = u < 0.6 ? 0 : (u - 0.6) / 0.4, largo = u < 0.6 ? sale : 1 - v, alfa = 1 - v * v;
    const cuerda = (b, c, i, amp) => { let px = a[0], py = a[1]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L;
      const wg = Math.min(2.5, J.m.danG), N = 14; if (i === 0) fxBanda(a[0], a[1], a[0] + (b[0] - a[0]) * largo, a[1] + (b[1] - a[1]) * largo, (tensa ? 11 : 8) * wg, [0.7, 1, 0.78], 0.18 * alfa);      // D904b: el tubo de color común, ancho, debajo de las tres
      for (let k = 1; k <= N; k++) { const q = k / N * largo, e = Math.sin(k / N * Math.PI), o = e * Math.sin(k * 0.8 - t * 60 + i * 2.1) * amp + e * Math.sin(q * L * 0.09 - t * 38 + i * 2.094) * (tensa ? 3 : 5.5), x = a[0] + (b[0] - a[0]) * q + nx * o, y = a[1] + (b[1] - a[1]) * q + ny * o;      // las tres hebras se trenzan
        fxBanda(px, py, x, y, (tensa ? 5 : 4) * wg, c, 0.9 * alfa); PIN.linea(px, py, x, y, 1.8 + 0.7 * wg, mezcla(c, BLANCO, 0.4), alfa, 1.6); if (J.m.danG > 1.01) PIN.linea(px, py, x, y, 1, BLANCO, alfa, 1); px = x; py = y; }
      PIN.mancha(px, py, 9 * wg, 9 * wg, c, 0.9 * alfa, 1.6); PIN.mancha(px, py, 3.5 * wg, 3.5 * wg, BLANCO, alfa, 1.2); if (tensa) PIN.mancha((a[0] + px) / 2, (a[1] + py) / 2, 14, 14, c, 0.3 * alfa, 1.6); return [px, py]; };      /* Acoplo fuerte engorda las cuerdas */      // las tres van separadas para que se lean los tres colores
    if (l.obj.length) { for (const o of l.obj) { const n = o.n || 3; for (let i = 0; i < n; i++) { const an2 = i * 6.283 / n + 0.5, b = S(pies(o.x + Math.cos(an2) * 0.28, o.y + Math.sin(an2) * 0.2, o.z + 0.85)), c = n === 2 && i === 1 ? ANTI(QR) : [QR, QG, QB][i];
          cuerda(b, c, i, tensa ? 0.4 : u < 0.15 ? 3 * (1 - sale) : 5 * v);
          if (u >= 0.13 && u < 0.6) { const k = 1 - (u - 0.13) / 0.47; PIN.mancha(b[0], b[1], 6 + 16 * k * k, 6 + 16 * k * k, BLANCO, k, 1.3); PIN.anilloVivo(b[0], b[1], 3 + 22 * (1 - k), 1 + 2 * k, c, k); if (k > 0.8) PIN.lente(b[0], b[1], 18, 4 * k); }      // D904b: el chasquido del agarre                          // el agarre
          if (tensa) { const w = (u - 0.15) / 0.45; PIN.mancha(b[0] + (a[0] - b[0]) * w, b[1] + (a[1] - b[1]) * w, 5, 5, BLANCO, 0.9, 1.4); } } }                                                    // el tirón viaja por la cuerda hasta el emisor
      if (tensa) foco(a[0] + CX, a[1] + CY, 12, [0.8, 1, 0.85], 0.5, 0.25); }
    else [QR, QG, QB].forEach((c, i) => { const an2 = Math.atan2(l.fy, l.fx) + (i - 1) * 0.22, b = S(pies(J.x + Math.cos(an2) * l.al, J.y + Math.sin(an2) * l.al, 0.5)); cuerda(b, c, i, 5 + 4 * u); });        // sin nada que agarrar salen flojas y vuelven vacías
  }
  if (typeof pintaArmas9 === 'function') pintaArmas9(J, t, dtR, pj, bocaX, bocaY);      
  // ----- partículas -----
  for (const p of G.part) { p.t += dtR; p.vy += p.g * dtR; if (p.ro) { const r = Math.max(0, 1 - p.ro * dtR); p.vx *= r; p.vy *= p.suelo === undefined ? r : 1; } p.x += p.vx * dtR; p.y += p.vy * dtR; if (p.suelo !== undefined && p.y > p.suelo && p.vy > 0) { p.y = p.suelo; p.vy *= -(p.reb || 0.35); p.vx *= 0.6; if (p.vy > -12) { p.vy = 0; p.g = 0; p.vx *= 0.5; } }      /* restos con rebote y rozamiento */ const u = p.t / p.v; if (u < 1) PIN.punto(p.x - CX, p.y - CY, mezcla(p.c0, p.c1, u), 1 - u, p.tam); }
  if (G.part.length > 2500) G.part.splice(0, G.part.length - 2500); G.part = G.part.filter(p => p.t < p.v);
  LUZ_JEFE += ((G.jefe ? 1 : 0) - LUZ_JEFE) * Math.min(1, dtR * 1.5);
  PIN.pinta({ camx, camy, t, jefe: LUZ_JEFE, destello: G.destello * 0.7, dano: Math.max(0, J.golpe / 0.16) + (J.hp < 30 && !G.fin ? 0.25 + 0.15 * Math.sin(t * 6) : 0) });
}
// Ningún ataque es una raya =====================
// Todo en píxeles de pantalla (como S(pies(...))) salvo fxGolpe, que va en metros del mundo. Lo puede usar cualquier archivo.
// fxBanda: volumen de color sin núcleo. fxTubo: rayo con cuerpo, núcleo, textura que corre y luz. fxCometa: cabeza y cola que se afila.
// fxZona y fxCarril: avisos en el suelo con forma, relleno que crece, suelo oscurecido debajo y pulso. fxGolpe: impacto con parada, temblor, destello, onda, restos con rebote y quemadura.
const FX11 = { tope: 0 };
// el destello del golpe. Un golpe suelto destella entero. Con daño seguido (una ulti, un rayo continuo) baja a un latido suave, para que el monstruo no se quede quemado en blanco.
function golpeFl(m, t) { if (!m.fl0 || t - (m.flU || -9) > 0.5) m.fl0 = t; m.flU = t; return t - m.fl0 < 0.08 ? 1 : 0.18 + 0.12 * Math.sin(t * 22 + m.id); }
function fxBanda(x0, y0, x1, y1, r, col, al) { if (al <= 0.01 || r <= 0.3) return; PIN.linea(x0, y0, x1, y1, 1, col, 1.2 * al, r * 0.6); PIN.linea(x0, y0, x1, y1, 1, col, 0.5 * al, r * 2); const L = Math.hypot(x1 - x0, y1 - y0); if (L > r * 1.5 && PIN.efectoR) PIN.efectoR((x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / L, (y1 - y0) / L, L / 2 + r * 0.5, r, col, 0.75 * al, 6, Math.min(0.5, r * 0.8 / (L / 2 + r * 0.5)), 1, 0); }
// D901b: formas rellenas que gira el pintor (efectoR, tipos 4, 5 y 6 de pinta.js). Área de verdad, no el resplandor de una línea.
function fxRelleno(x0, y0, x1, y1, r, col, al, tex) { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1; if (al <= 0.01 || r <= 0.3) return; const ux = dx / L, uy = dy / L, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hl = L / 2 + r * 0.6, fd = Math.min(0.5, r * 0.9 / hl);
  PIN.efectoR(cx, cy, ux, uy, hl * 1.04, r * 2, col, 0.4 * al, 6, fd, 1.8, 0); PIN.efectoR(cx, cy, ux, uy, hl, r, col, al, 6, fd, 0.8, tex === undefined ? L / 5 : tex); PIN.efectoR(cx, cy, ux, uy, hl * 0.98, Math.max(0.9, r * 0.32), mezcla(col, BLANCO, 0.75), al, 6, fd, 1.1, 0); }
function fxCapsula(hx, hy, ux, uy, L, w, col, al, cola) { if (al <= 0.01) return; const hl = L / 2 + w * 0.6, cx = hx - ux * (hl - w * 0.9), cy = hy - uy * (hl - w * 0.9);
  PIN.efectoR(cx, cy, ux, uy, hl * 1.12, w * 2.4, col, 0.38 * al, 4, cola || 0.15, 1.8, 0.1); PIN.efectoR(cx, cy, ux, uy, hl, w, col, al, 4, cola || 0.15, 1, 0.3);
  PIN.efectoR(cx + ux * hl * 0.35, cy + uy * hl * 0.35, ux, uy, hl * 0.6, w * 0.42, mezcla(col, BLANCO, 0.8), al, 4, 0.35, 1.2, 0.5); }
function fxConoRelleno(x, y, ux, uy, L, ab, frente, col, al) { if (al > 0.01) PIN.efectoR(x + ux * L / 2, y + uy * L / 2, ux, uy, L / 2, L * Math.tan(ab), col, al, 5, frente); }
// o: { t, sem, v (px/s de la textura), paso (px entre nudos), fil (hebras), colN (color del núcleo), luz (fuerza del foco), nucleo (0..1) }
function fxTubo(x0, y0, x1, y1, r, col, al, o) {
  o = o || {}; if (al <= 0.01) return; const t = o.t !== undefined ? o.t : G.t, sem = o.sem || 0, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const late = 0.88 + 0.12 * Math.sin(t * 31 + sem) * Math.sin(t * 17 + sem * 2), cl = mezcla(col, BLANCO, 0.45);
  PIN.linea(x0, y0, x1, y1, 1, col, 0.55 * al * late, r * 2.6);                                  // halo ancho
  PIN.linea(x0, y0, x1, y1, 1, col, 1.0 * al * late, r * 1.15); fxRelleno(x0, y0, x1, y1, r * 0.95, col, 0.9 * al * late);      // cuerpo de color, relleno
  if (o.nucleo !== 0) PIN.linea(x0, y0, x1, y1, Math.max(1.4, r * 0.42 * (o.nucleo || 1)), o.colN || cl, al, 1.6);      // núcleo caliente
  const paso = o.paso || Math.max(10, r * 3.2), v = o.v === undefined ? 260 : o.v;               // nudos que corren: la textura se mueve
  for (let q = ((t * v + sem * 37) % paso + paso) % paso; q < L; q += paso) { const w = 1 - Math.pow(Math.abs(2 * q / L - 1), 6), px = x0 + ux * q, py = y0 + uy * q; PIN.mancha(px, py, r * 1.5, r * 1.5, cl, 0.38 * al * w, 1.6); }
  for (let h = 0; h < (o.fil === undefined ? 2 : o.fil); h++) { let px = x0, py = y0; const n = Math.min(24, Math.max(4, Math.round(L / 9))), A = r * (0.75 + 0.25 * Math.sin(t * 7 + h));      // hebras que se enroscan
    for (let k = 1; k <= n; k++) { const s = k / n, e = Math.sin(s * Math.PI), off = Math.sin(s * L * 0.11 - t * 24 + h * 3.1 + sem) * A * Math.min(1, e * 3), x = x0 + dx * s + nx * off, y = y0 + dy * s + ny * off; PIN.linea(px, py, x, y, 1, cl, 0.55 * al, 1.6); px = x; py = y; } }
  if (o.luz) foco(x0 + CX, y0 + CY, r * 3.2 + 8, col, o.luz * al, 0.35 * al, x1 + CX, y1 + CY);
}
// Una cosa que vuela: cabeza (x, y), hacia (ux, uy) en pantalla, cola de L píxeles que se afila. o: { t, sem, colC (cabeza), chispas }
function fxCometa(x, y, ux, uy, L, r, col, al, o) {
  o = o || {}; if (al <= 0.01) return; const n = 6, cl = mezcla(col, BLANCO, 0.55);
  fxCapsula(x, y, ux, uy, Math.max(L, r * 3), r * 1.3, col, 0.95 * al, 0.12);      // D901b: el cuerpo es un área rellena que se afila
  for (let i = 0; i < 3; i++) { const a0 = L * i / n, a1 = L * (i + 1) / n; PIN.linea(x - ux * a0, y - uy * a0, x - ux * a1, y - uy * a1, 1, col, 0.6 * al * (1 - i / 3), r * (1.6 - i * 0.4)); }
  const C3 = [[0, 0.22, 1.25], [0.22, 0.45, 0.85], [0.45, 0.7, 0.45]]; for (const [a0, a1, w] of C3) PIN.linea(x - ux * L * a1, y - uy * L * a1, x - ux * L * a0, y - uy * L * a0, Math.max(1.4, r * w), a0 ? col : cl, al * (a0 ? 0.85 : 1), 1.6);      // núcleo que se afila: tiene grosor, no es un hilo
  PIN.mancha(x, y, r * 2.6, r * 2.6, col, 0.9 * al, 1.7); PIN.mancha(x, y, r * 1.1, r * 1.1, o.colC || BLANCO, al, 1.2);
  if (o.chispas && SUENA && azarV() < o.chispas) G.part.push({ x: x + CX + entV(-r, r), y: y + CY + entV(-r, r), vx: -ux * entV(20, 70) + entV(-30, 30), vy: -uy * entV(20, 70) + entV(-30, 30), g: 60, v: entV(0.2, 0.4), t: 0, c0: cl, c1: col, tam: azarV() < 0.3 ? 2 : 1, ro: 3 });
}
// Aviso de área redonda en el suelo. R en píxeles (el óvalo lo pone el pintor). k de 0 a 1, lo que falta para el golpe.
function fxZona(x, y, R, k, col, al, o) {
  o = o || {}; const t = G.t, f = k > 0.82 && Math.floor(t * 20) % 2 ? 0.45 : 1, SE = M.SE;
  PIN.sombra(x, y, R * 0.95, R * SE * 0.95, (0.28 + 0.2 * k) * al);                             // el suelo se oscurece debajo: el aviso se lee siempre
  PIN.mancha(x, y, R * 1.05, R * SE * 1.05, col, (0.2 + 0.25 * k) * al * f, 1.1);
  PIN.disco(x, y, R * m9Suave(k), col, (0.16 + 0.2 * k) * al * f);                                // el relleno crece hasta el borde: cuando llega, pega
  PIN.anillo(x, y, R, 2.6, col, (0.6 + 0.4 * k) * al * f); PIN.anillo(x, y, R * m9Suave(k), 1.4, mezcla(col, BLANCO, 0.5), (0.5 + 0.5 * k) * al);
  if (!o.liso) PIN.anillo(x, y, Math.max(2, R - 5), 1, col, 0.45 * al, true);
  const ph = (t * 2.2) % 1; PIN.anillo(x, y, R * (1.25 - 0.25 * ph), 1.2, col, 0.35 * ph * al);  // un pulso que entra hacia el borde
  if (k > 0.6) foco(x + CX, y + CY, R * 0.8 + 6, col, 0.7 * (k - 0.6) / 0.4 * al, 0.2 * al);
}
// Aviso de pasillo: de (x0, y0) a (x1, y1), medio ancho w en píxeles. Las flechas corren hacia donde irá el golpe.
// el pasillo es un área de verdad. Halo ancho, cuerpo casi plano, relleno vivo que crece con su núcleo ancho, bordes con grosor, cheurones rellenos y luz en el suelo a lo largo.
// A media escala se lee como una franja de color, nunca como dos rayas. o.pasos hace que el relleno baje a saltos (el líder escalonado del rayo).
function fxCarril(x0, y0, x1, y1, w, k, col, al, o) {
  o = o || {}; w = Math.max(w, 5); const t = G.t, f = k > 0.82 && Math.floor(t * 20) % 2 ? 0.55 : 1, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, cl = mezcla(col, BLANCO, 0.5);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, hl = L / 2 + w * 0.35, fd = Math.min(0.5, w * 0.7 / hl);
  for (let q = 0; q <= L; q += Math.max(6, w * 1.2)) PIN.sombra(x0 + ux * q, y0 + uy * q, w * 1.4, w * 1.05, (0.26 + 0.16 * k) * al);      // el suelo se oscurece
  PIN.efectoR(cx, cy, ux, uy, hl * 1.04, w * 2.2, col, (0.14 + 0.16 * k) * al * f, 6, fd, 2.4, 0);                                     // halo
  PIN.efectoR(cx, cy, ux, uy, hl, w, col, (0.34 + 0.22 * k) * al * f, 6, fd, 0.3, L / 7);                                               // el área entera, casi plana
  let e = m9Suave(k); if (o.pasos) e = Math.min(1, Math.ceil(e * o.pasos - 0.02) / o.pasos);
  const xk = x0 + dx * e, yk = y0 + dy * e, Lk = L * e;
  if (Lk > 2) { const hk = Lk / 2 + w * 0.3, fk = Math.min(0.5, w * 0.6 / hk), mx = (x0 + xk) / 2, my = (y0 + yk) / 2;      // el relleno vivo que va hacia el blanco
    PIN.efectoR(mx, my, ux, uy, hk, w * 0.97, col, (0.42 + 0.48 * k) * al * f, 6, fk, 0.55, Lk / 5);
    PIN.efectoR(mx, my, ux, uy, hk, w * 0.45, cl, (0.25 + 0.5 * k) * al * f, 6, fk, 1.3, 0); }                                         // núcleo ancho, no un hilo
  PIN.mancha(xk, yk, w * 2.1, w * 2.1, cl, (0.4 + 0.5 * k) * al, 1.5);
  for (const sg of [-1, 1]) PIN.linea(x0 + nx * w * sg, y0 + ny * w * sg, x1 + nx * w * sg, y1 + ny * w * sg, 1.7, col, (0.35 + 0.45 * k) * al * f, 2.2);      // bordes con grosor
  const pz = Math.max(16, w * 3.2), ca = w * 0.75; for (let q = ((t * (60 + 140 * k)) % pz) + ca; q < L - 2; q += pz) { const px = x0 + ux * q, py = y0 + uy * q, a = (0.35 + 0.5 * k) * al;      // cheurones rellenos que corren
    for (const sg of [-1, 1]) { const bx = px - ux * ca + nx * ca * sg, by = py - uy * ca + ny * ca * sg, l = Math.hypot(px - bx, py - by); PIN.efectoR((px + bx) / 2, (py + by) / 2, (px - bx) / l, (py - by) / l, l / 2 + 1, Math.max(1.4, w * 0.2), mezcla(col, BLANCO, 0.35), a, 6, 0.3, 0.6, 0); } }
  PIN.mancha(x1, y1, w * 1.8, w * 1.4, col, (0.2 + 0.4 * k) * al, 1.5);
  if (!o.sinLuz) foco(x0 + CX, y0 + CY, w * 2.2 + 6, col, (0.25 + 0.75 * k) * al, 0.12 * al, x1 + CX, y1 + CY);                    // luz en el suelo a lo largo
}
// Cono en el suelo, con vértice (x, y), ángulo ang en pantalla, medio ángulo ab y largo L en píxeles.
function fxCono(x, y, ang, ab, L, k, col, al) {
  const t = G.t, f = k > 0.82 && Math.floor(t * 20) % 2 ? 0.45 : 1;
  for (let i = 1; i <= 7; i++) { const r = L * i / 7.5, w = Math.tan(ab) * r; PIN.sombra(x + Math.cos(ang) * r, y + Math.sin(ang) * r, w, w * 0.7, 0.16 * al); PIN.mancha(x + Math.cos(ang) * r, y + Math.sin(ang) * r, w * 1.1, w * 0.75, col, (0.1 + 0.12 * k) * al * f, 1.2); }
  for (const sg of [-1, 1]) { const bx = x + Math.cos(ang + sg * ab) * L, by = y + Math.sin(ang + sg * ab) * L; PIN.linea(x, y, bx, by, 2, col, (0.55 + 0.45 * k) * al * f, 2.4); }
  const rk = L * m9Suave(k); let px = null, py = null; for (let i = 0; i <= 8; i++) { const a = ang - ab + 2 * ab * i / 8, qx = x + Math.cos(a) * rk, qy = y + Math.sin(a) * rk; if (px !== null) PIN.linea(px, py, qx, qy, 2, mezcla(col, BLANCO, 0.4), (0.4 + 0.6 * k) * al, 2.5); px = qx; py = qy; }
}
// Impacto con peso, en metros del mundo. o: { col, r (m), f (0 a 3, el peso), ang (hacia dónde salen los restos, en el mundo), para, tiembla, grieta, son ('golpe', 'rayo', 'gamma'...), z }
function fxGolpe(x, y, o) {
  o = o || {}; const f = o.f === undefined ? 1 : o.f, col = o.col || BLANCO, z = o.z === undefined ? 0.8 : o.z, r = o.r || (0.6 + 0.5 * f);
  if (!o.sinDibujo) efecto({ k: 'g11', x, y, z, dur: 0.35 + 0.18 * f, r, col, f, sem: azarV() * 99, ang: o.ang, at: o.at || 1 });      /* sinDibujo deja la parada, el temblor, la grieta y los restos y el arma pinta su golpe */      /* o.at baja el destello cuando caen muchos golpes juntos */
  if (o.para !== 0) G.parada = Math.max(G.parada, o.para || 0.012 * f + 0.008); if (o.tiembla !== 0) tiembla(o.tiembla || 0.6 + 1.1 * f);
  if (o.grieta && G.calcos) { G.calcos.push({ f: 'grieta_' + Math.floor(azarV() * 4), x, y, t0: G.t, frio: false }); if (G.calcos.length > 30) G.calcos.shift(); }
  const p = pies(x, y, z), g = pies(x, y, 0), n = Math.round(6 + 7 * f), cl = mezcla(col, BLANCO, 0.6), dir = o.ang === undefined ? null : Math.atan2(-Math.sin(o.ang) * M.SE, Math.cos(o.ang));
  for (let i = 0; i < n; i++) { const a = dir === null ? azarV() * 6.283 : dir + (azarV() - 0.5) * 2.2, v = entV(60, 150 + 70 * f);      // restos con gravedad, rebote en el cristal y rozamiento
    G.part.push({ x: p[0] + entV(-3, 3), y: p[1] + entV(-3, 3), vx: Math.cos(a) * v, vy: Math.sin(a) * v - entV(40, 110), g: 420, v: entV(0.45, 0.8 + 0.25 * f), t: 0, c0: i % 3 ? cl : (o.c0 || BLANCO), c1: col, tam: i % 4 ? 1 : 2, suelo: g[1] + entV(-4, 6), reb: 0.38, ro: 1.6 }); }
  if (o.son && SON && SON[o.son]) try { SON[o.son](x, y, 1); } catch (e) { }
}
// la liana son tres tubos de color, rojo, verde y azul, que se trenzan como el tubo de flujo de la fuerte, con un nudo blanco en el agarre
function trenzaLiana(a, b, t) { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, n = Math.max(6, Math.min(18, Math.round(L / 14)));
  fxRelleno(a[0], a[1], b[0], b[1], 5, [0.75, 0.75, 0.85], 0.25, 0);
  [QR, QG, QB].forEach((c, h) => { let p0 = null; for (let i = 0; i <= n; i++) { const s = i / n, o = Math.sin(s * L * 0.09 - t * 14 + h * 2.094) * 4.5 * Math.min(1, Math.sin(Math.PI * s) * 4 + 0.15), p = [a[0] + dx * s + nx * o, a[1] + dy * s + ny * o]; if (p0) { const l = Math.hypot(p[0] - p0[0], p[1] - p0[1]) || 1; PIN.efectoR((p0[0] + p[0]) / 2, (p0[1] + p[1]) / 2, (p[0] - p0[0]) / l, (p[1] - p0[1]) / l, l / 2 + 1.5, 2.8, c, 0.95, 7, 0.05, 0.6, 0); } p0 = p; } });
  PIN.mancha(b[0], b[1], 14, 12, BLANCO, 0.7, 1.5); PIN.mancha(b[0], b[1], 26, 20, QG, 0.35, 1.5); }
function fxPintaGolpe(f, t, S) {
  const u = (t - f.t0) / f.dur, p = S(pies(f.x, f.y, f.z)), g = S(pies(f.x, f.y)), R = f.r * M.PXM, k = 1 - u, e = 1 - Math.pow(1 - u, 3), col = f.col, cl = mezcla(col, BLANCO, 0.6);
  const at = f.at || 1; if (u < 0.14) { const c = 1 - u / 0.14; PIN.mancha(p[0], p[1], R * 1.6 * (0.6 + 0.4 * c), R * 1.6 * (0.6 + 0.4 * c), mezcla(col, BLANCO, 0.55 * at), 0.85 * c * at, 1.2); PIN.disco(p[0], p[1], R * 0.4 * c, mezcla(col, BLANCO, 0.3 + 0.7 * at), c * at); PIN.lente(p[0], p[1], R * 2.4, 3 + 3 * f.f); }      // destello blanco y el aire que se dobla
  PIN.mancha(p[0], p[1], R * (1.4 + 1.2 * e), R * (1.2 + e), col, 0.75 * k * k, 1.6);
  PIN.anilloVivo(p[0], p[1], R * (0.35 + 1.9 * e), 1.6 + 1.6 * k, cl, k);                             // onda de choque
  if (f.f >= 1) PIN.anillo(g[0], g[1], R * (0.4 + 2.6 * e), 1.4, col, 0.6 * k);                     // y su anillo en el suelo
  const nr = 5 + Math.round(f.f * 2); for (let i = 0; i < nr; i++) { const a = (f.ang !== undefined ? Math.atan2(-Math.sin(f.ang) * M.SE, Math.cos(f.ang)) + (h1(i, f.sem) - 0.5) * 2.4 : h1(i, f.sem) * 6.283), l0 = R * (0.3 + 0.9 * e), l1 = l0 + R * (0.7 + 0.8 * h1(i, f.sem + 2)) * k;      // rayos de esquirlas que se afilan
    const x0 = p[0] + Math.cos(a) * l0, y0 = p[1] + Math.sin(a) * l0 * 0.85, x1 = p[0] + Math.cos(a) * l1, y1 = p[1] + Math.sin(a) * l1 * 0.85; fxBanda(x0, y0, x1, y1, 1.5 + 1.5 * k, col, 0.7 * k); PIN.linea(x0, y0, x1, y1, 1.2, cl, k, 1.4); }
  PIN.mancha(g[0], g[1], R * 1.4, R * 0.7, mezcla(col, [1, 0.45, 0.15], 0.5), 0.35 * k, 1.5); PIN.sombra(g[0], g[1], R * 0.9, R * 0.45, 0.3 * k);      // quemadura en el cristal que se queda un momento
  foco(p[0] + CX, p[1] + CY, R * 2 + 14, col, (1.2 + f.f * 0.8) * k, 0.6 * k);
}
