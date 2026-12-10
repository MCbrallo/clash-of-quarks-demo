// El muon.
// Un ariete metálico gris con reflejos violeta y un reloj de bolsillo en el costado. La aguja la pinta el código, porque gira con el tiempo propio
// del muon. Cuando embiste a 30 m/s, con la luz del juego a 34 m/s, su reloj va a 0,47 y su vida se gasta más despacio. Es la dilatación del tiempo.
// Aquí vive todo lo suyo en la sala (muonSala, muonAtaque, muonNace, muonMuere, muonMundo, muonDibujaMundo), el agua de refrigeración
// de la sala con su cono Cherenkov, la lluvia de muones del techo y su ente2 con la vitrina. Los enganches en juego.js y dibuja.js son una línea cada uno.
// El tauón (m.var 'tau') sigue con el dibujo y la conducta de antes hasta que se rehaga. Todo lo de aquí pide !m.var.
'use strict';

// ===================== cifras =====================
// vel es la embestida. fin deja la carrera en unos 14 m, como antes (TIEMPOS.muon). nAgua el índice del agua. th el medio ángulo del cono.
const MU15 = { vel: 30, fin: 0.5 + 14.2 / 30 / 1.5, nAgua: 1.33, Lcono: 4.6, conos: [], muertes: [], ll: null, llG: null, periodo: 2.2 };
MU15.th = Math.acos((34 / MU15.nAgua) / MU15.vel);      // cos θ = 1/(nβ). Con la luz del juego, 34 / 1,33 = 25,6 m/s en el agua. A 30 m/s, θ = 31,5 grados
// El reloj en cada cuadro, en píxeles del cuadro del atlas. [centro x, y, las doce x, y, las tres x, y]. Se mide al renderizar en Blender
const MU15_RELOJ = {"q":[13.9,20.4,14.4,16.7,17.5,21.3],"m0":[13.9,20.4,14.4,16.7,17.5,21.3],"m1":[13.8,21.6,14.2,17.9,17.4,22.5],"m2":[13.8,21.6,14.2,18.0,17.3,22.5],"m3":[13.8,21.6,14.2,17.9,17.4,22.5],"m4":[13.9,20.4,14.4,16.7,17.5,21.3],"m5":[14.0,20.5,14.6,16.8,17.6,21.4],"m6":[14.1,20.1,14.7,16.4,17.7,21.0],"m7":[14.0,20.5,14.6,16.8,17.6,21.4],"a0":[13.2,21.0,13.9,17.4,16.8,22.1],"a1":[13.5,21.6,14.3,18.0,17.1,22.8],"a2":[13.7,22.2,14.7,18.6,17.2,23.6],"a3":[19.2,21.5,20.4,18.1,22.7,23.1],"a4":[15.2,21.5,16.4,18.1,18.7,23.1],"a5":[14.1,20.0,14.1,16.3,17.6,20.5],"r":[13.6,19.2,13.4,15.4,17.1,19.4],"c":[13.8,22.8,14.3,19.4,17.4,23.9],"d0":[13.9,20.4,14.4,16.7,17.5,21.3],"d1":[13.9,24.2,14.4,20.5,17.5,25.1],"d2":[13.9,33.7,14.4,30.0,17.5,34.6],"d3":[14.9,36.3,15.4,32.6,18.5,37.1],"f":[13.7,22.8,15.4,19.6,17.0,24.8]};
// Cinco vistas renderizadas en Blender, v<vista>_<cuadro>. La de lado (v90) es la de siempre.
// El reloj de cada vista donde la esfera da a la cámara. Donde no da (de espaldas casi siempre) no hay aguja, como en un reloj que no ves
Object.assign(MU15_RELOJ, {"v0_q":[32.1,27.7,30.6,24.4,33.1,25.6],"v0_m0":[31.1,27.7,29.6,24.4,32.1,25.6],"v0_m1":[32.5,28.7,31.1,25.4,33.4,26.6],"v0_m2":[32.6,28.8,31.4,25.4,33.6,26.6],"v0_m3":[33.5,28.7,32.1,25.4,34.4,26.6],"v0_m4":[32.1,27.7,30.6,24.4,33.1,25.6],"v0_m5":[31.8,27.9,30.1,24.6,32.7,25.7],"v0_m6":[31.6,27.5,29.8,24.2,32.5,25.4],"v0_m7":[30.8,27.9,29.1,24.6,31.7,25.7],"v0_a0":[32.2,27.0,30.7,23.6,33.2,25.1],"v0_a1":[32.3,25.4,30.9,21.9,33.2,23.6],"v0_a2":[32.3,23.8,31.0,20.2,33.3,22.2],"v0_a3":[32.5,23.7,31.1,20.1,33.4,22.3],"v0_a4":[34.5,23.7,33.1,20.1,35.4,22.3],"v0_a5":[31.9,31.0,30.3,28.0,32.8,28.5],"v0_r":[31.8,32.6,30.1,29.7,32.7,29.9],"v0_c":[34.6,27.4,34.0,24.0,35.5,25.5],"v45_q":[25.2,24.4,24.5,20.8,28.3,23.1],"v45_m0":[25.2,24.4,24.5,20.8,28.3,23.1],"v45_m1":[25.4,25.5,24.7,21.9,28.5,24.2],"v45_m2":[25.5,25.6,24.9,22.0,28.6,24.2],"v45_m3":[25.4,25.5,24.7,21.9,28.5,24.2],"v45_m4":[25.2,24.4,24.5,20.8,28.3,23.1],"v45_m5":[25.0,24.5,24.2,20.8,28.1,23.1],"v45_m6":[25.0,24.1,24.1,20.5,28.0,22.8],"v45_m7":[25.0,24.5,24.2,20.8,28.1,23.1],"v45_a0":[25.5,23.8,24.9,20.1,28.6,22.6],"v45_a1":[24.7,22.2,24.3,18.5,27.8,21.2],"v45_a2":[25.9,20.7,25.6,16.9,28.9,19.8],"v45_a3":[26.3,19.7,26.2,15.9,29.4,19.0],"v45_a4":[31.3,19.7,31.2,15.9,34.4,19.0],"v45_a5":[25.5,28.5,24.3,25.1,28.6,26.7],"v45_r":[25.1,29.0,23.8,25.7,28.1,27.0],"v45_c":[24.2,24.5,24.1,21.0,27.3,23.4],"v90_q":[13.9,20.4,14.4,16.7,17.5,21.3],"v90_m0":[13.9,20.4,14.4,16.7,17.5,21.3],"v90_m1":[13.8,21.6,14.2,17.9,17.4,22.5],"v90_m2":[13.8,21.6,14.2,18.0,17.3,22.5],"v90_m3":[13.8,21.6,14.2,17.9,17.4,22.5],"v90_m4":[13.9,20.4,14.4,16.7,17.5,21.3],"v90_m5":[14.0,20.5,14.6,16.8,17.6,21.4],"v90_m6":[14.1,20.1,14.7,16.4,17.7,21.0],"v90_m7":[14.0,20.5,14.6,16.8,17.6,21.4],"v90_a0":[13.2,21.0,13.9,17.4,16.8,22.1],"v90_a1":[13.5,21.6,14.3,18.0,17.1,22.8],"v90_a2":[13.7,22.2,14.7,18.6,17.2,23.6],"v90_a3":[19.2,21.5,20.4,18.1,22.7,23.1],"v90_a4":[15.2,21.5,16.4,18.1,18.7,23.1],"v90_a5":[14.1,20.0,14.1,16.3,17.6,20.5],"v90_r":[13.6,19.2,13.4,15.4,17.1,19.4],"v90_c":[13.8,22.8,14.3,19.4,17.4,23.9],"v135_q":[5.6,20.9,6.6,17.3,8.3,22.5],"v135_m0":[7.6,20.9,8.6,17.3,10.3,22.5],"v135_m1":[6.4,22.0,7.2,18.5,9.1,23.6],"v135_m2":[6.3,22.1,7.1,18.5,9.0,23.7],"v135_m3":[6.4,22.0,7.2,18.5,9.1,23.6],"v135_m4":[5.6,20.9,6.6,17.3,8.3,22.5],"v135_m5":[5.8,21.0,6.9,17.4,8.6,22.6],"v135_m6":[6.0,20.6,7.1,17.0,8.7,22.2],"v135_m7":[6.8,21.0,7.9,17.4,9.6,22.6],"v135_a0":[5.8,21.6,6.9,18.0,8.6,23.3],"v135_a1":[7.0,22.2,8.3,18.8,9.7,24.1],"v135_a2":[8.2,21.8,9.6,18.5,10.9,23.9],"v135_a3":[12.6,22.3,14.1,19.0,15.2,24.5],"v135_a4":[7.6,22.3,9.1,19.0,10.2,24.5],"v135_a5":[6.0,20.4,6.6,16.6,8.6,21.5],"v135_r":[6.6,20.4,7.1,16.6,9.2,21.3],"v135_c":[6.0,23.3,6.6,19.9,8.7,25.1],"v180_q":[3.3,18.2,4.8,14.9,4.3,20.3],"v180_m0":[3.3,18.2,4.8,14.9,4.3,20.3],"v180_m1":[4.0,19.2,5.3,15.9,4.9,21.4],"v180_m2":[3.8,19.3,5.1,16.0,4.7,21.4],"v180_m3":[4.0,19.2,5.3,15.9,4.9,21.4],"v180_m4":[3.3,18.2,4.8,14.9,4.3,20.3],"v180_m5":[3.7,18.4,5.4,15.1,4.6,20.5],"v180_m6":[3.9,18.0,5.6,14.7,4.8,20.1],"v180_m7":[3.7,18.4,5.4,15.1,4.6,20.5],"v180_a0":[3.4,18.9,5.0,15.7,4.3,21.2],"v180_a1":[3.5,18.6,5.1,15.5,4.4,21.0],"v180_a2":[3.5,19.2,5.2,16.3,4.4,21.8],"v180_a3":[3.6,20.7,5.4,17.9,4.6,23.5],"v180_a4":[3.6,20.7,5.4,17.9,4.6,23.5],"v180_a5":[3.1,18.5,4.5,15.0,4.0,20.2],"v180_r":[4.0,17.5,5.3,13.8,4.9,18.9],"v180_c":[3.0,21.3,3.8,18.2,4.0,23.7]});
// ladea. De frente y de espaldas el ariete va girado 14 grados hacia un costado. La sala lo pone en espejo según el lado por el que venía
const MU15_VISTAS = { pre: 'mu15', v: [0, 45, 90, 135, 180], lado: 90, ladea: true, n: { q: 1, m: 8, a: 6, r: 1, c: 1 } };
// El cuadro de cada vista. f (cae del techo) y la muerte siguen con los de lado
function muonVista(m, fr) {
  if (typeof dirCuadro !== 'function') return { f: 'mu15_' + fr, esp: m.esp, k: fr };
  const st = fr.charAt(0), i = +fr.slice(1) || 0; if (!MU15_VISTAS.n[st] || m.est === 'nace') return { f: 'mu15_' + fr, esp: m.esp, k: fr };
  const at = m.est === 'ataca', g = at ? (m.fijo ? dirElige(m, { dx: m.dx, dy: m.dy, ya: true, hist: 5 }) : dirElige(m, { mira: G.J, ya: true, hist: 5 })) : dirElige(m),
    C = dirCuadro(MU15_VISTAS, g, st, i, 'mu15_' + fr, (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)); return { f: C.f, esp: C.esp, k: C.f.slice(5) };
}
const MU15_LUZ = [0.69, 0.48, 1], MU15_CHER = [0.36, 0.62, 1], MU15_ELEC = [0.35, 0.9, 1];

// ===================== el agua de refrigeración =====================
// La sala no tenía agua. Son dos canales sobrios en el suelo, de lado a lado, como los que enfrían los imanes. No hacen nada a nadie.
// Solo el muon que los cruza más rápido que la luz en el agua suelta su cono Cherenkov. Cualquier ente puede usar aguaSala(x, y).
const AGUA_SALA = [{ x: -11.5, w: 1.8 }, { x: 11.5, w: 1.8 }];
function aguaSala(x, y) { if (typeof LIM !== 'undefined' && (y < LIM.y0 || y > LIM.y1)) return null; for (const c of AGUA_SALA) if (Math.abs(x - c.x) < c.w / 2) return c; return null; }
function aguaPinta(S) {
  const t = G.t;
  for (const c of AGUA_SALA) {
    const a = S(pies(c.x, LIM.y0 - 0.6)), b = S(pies(c.x, LIM.y1 + 0.6)), e = S(pies(c.x + c.w / 2, 0)), o = S(pies(c.x, 0)), hw = Math.abs(e[0] - o[0]), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2, ux = (b[0] - a[0]) / (2 * L), uy = (b[1] - a[1]) / (2 * L);
    if (PIN.sombraR) PIN.sombraR(cx, cy, ux, uy, L, hw + 2, 0.7, 0.03, 0.4);                       // el hueco del canal, oscuro
    PIN.efectoR(cx, cy, ux, uy, L, hw - 1, [0.08, 0.26, 0.5], 0.42, 6, 0.03, 0.9, 0);              // el agua, azul profundo y quieta
    for (const sg of [-1, 1]) PIN.efectoR(cx - uy * sg * hw, cy + ux * sg * hw, ux, uy, L, 1.1, [0.5, 0.58, 0.7], 0.5, 6, 0.01, 0.5, 0);      // el borde de acero
    for (let y = Math.ceil(LIM.y0 / 2.4) * 2.4; y <= LIM.y1; y += 2.4) { const q = S(pies(c.x, y)); PIN.efectoR(q[0], q[1], -uy, ux, hw - 1, 1.2, [0.42, 0.48, 0.6], 0.38, 6, 0.05, 0.6, 0); }      // la rejilla que lo cubre
    for (let k = 0; k < 14; k++) { const s = ((k / 14 + t * 0.035 + h1(k, 3) * 0.07) % 1), y = LIM.y0 + s * (LIM.y1 - LIM.y0), q = S(pies(c.x + (h1(k, 7) - 0.5) * c.w * 0.55, y)), al = 0.3 * Math.sin(s * Math.PI) * (0.6 + 0.4 * Math.sin(t * 3 + k));      // reflejos que corren con el agua
      PIN.efectoR(q[0], q[1], ux, uy, 3 + 3 * h1(k, 9), 0.8, [0.5, 0.78, 1], al, 6, 0.4, 1, 0); }
  }
}

// ===================== en la sala =====================
const muAg = (m, dt) => {      // el ritmo del reloj del muon. 1/γ con su velocidad de verdad, y el aviso que lo acelera (licencia, se dice en RIGOUR)
  const v = m.muVx === undefined ? 0 : Math.hypot(m.x - m.muVx, m.y - m.muVy) / Math.max(1e-4, dt); m.muVx = m.x; m.muVy = m.y;
  let r = Math.sqrt(1 - Math.min(0.97, v * v / (C_LUZ * C_LUZ))); m.muRit = r;
  if (m.est === 'ataca' && m.q < TIEMPOS.muon.sale) r *= 1 + 5 * clamp((m.q - TIEMPOS.muon.fija) / (TIEMPOS.muon.sale - TIEMPOS.muon.fija), 0, 1);
  if (m.atur > 0) r = 0.15 * Math.sin(G.t * 9);
  m.aguja = (m.aguja === undefined ? h1(m.id, 4) * 6.283 : m.aguja) + dt * 6.2832 / MU15.periodo * r; };
// El ataque. Fija la dirección, embiste a 30 m/s por un pasillo de unos 14 m y frena. Si cruza el agua deja su cono de luz
function muonAtaque(m, TM, dt, ux, uy) {
  const J = G.J, q = m.q, R = MU15;
  if (!m.fijo && q >= TM.fija) { m.fijo = true; m.dx = ux; m.dy = uy; m.sx = m.x; m.sy = m.y; }
  if (m.fijo && q >= TM.sale && q < R.fin) {
    if (!m.sonado) { m.sonado = true; SON.embiste(m.x, m.y); m.tSale = G.t; }
    const x0 = m.x, y0 = m.y; m.x += m.dx * R.vel * dt; m.y += m.dy * R.vel * dt;
    if (!m.hecho && distSeg(J.x, J.y, x0, y0, m.x, m.y) < 1.15) { m.hecho = true; danaJugador(20, x0 - m.dx, y0 - m.dy, AMAR, 'muon'); }
    if (aguaSala(m.x, m.y)) { if (!m.cono || m.cono.suelto) { m.cono = { x: m.x, y: m.y, dx: m.dx, dy: m.dy, t0: G.t, suelto: 0, hecho: false }; R.conos.push(m.cono); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.1, r0: 6, r1: 40, dur: 0.4, col: MU15_CHER, gr: 2 }); if (SON.toque) SON.toque(m.x, m.y); }
      m.cono.x = m.x; m.cono.y = m.y; }
    else if (m.cono && !m.cono.suelto) m.cono.suelto = G.t;
  }
  if (q >= R.fin) { if (m.cono && !m.cono.suelto) m.cono.suelto = G.t; if (!m.frena) { m.frena = true; const p = pies(m.x, m.y); chispas(p[0], p[1] - 2, 10, [0.85, 0.85, 0.95], [0.4, 0.42, 0.5], 30, 110, Math.atan2(m.dy * M.SE, -m.dx) + Math.PI, 0.6, 200, 0.35); } }
  else m.frena = false;
}
// Al nacer. Uno de cada tres entra por el techo, como los muones cósmicos. Cae recto donde iba a salir del choque
function muonNace(m, u) {
  if (m.techo === undefined) m.techo = !G.tutorial && azar() < 0.33 ? 7 : 0;
  if (!m.techo) return;
  m.x = m.nx; m.y = m.ny; m.z = m.techo * (1 - u * u);
  if (u >= 1 && !m.aterriza) { m.aterriza = G.t; tiembla(1.6); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.05, r0: 8, r1: 54, dur: 0.4, col: MU15_LUZ, gr: 2 }); const p = pies(m.x, m.y); chispas(p[0], p[1] - 3, 14, [0.85, 0.85, 0.95], [0.35, 0.36, 0.45], 30, 140, -Math.PI / 2, 1.3, 260, 0.45, 2); if (SON.aterriza) SON.aterriza(m.x, m.y); }
}
// Al morir. Se abre la carcasa. Si lo mata un golpe, el electrón de dentro sale como luz. Si se desintegra, el electrón es de verdad (desintegra) y sale con sus dos flechas
function muonMuere(m, decae) {
  const R = MU15; R.muertes.push({ x: m.x, y: m.y, z: m.z || 0, esp: m.esp, t0: G.t, anti: m.anti, decae: !!decae, a: azar() * 6.283 });
  if (!decae) { const i = G.caidos.length - 1; if (i >= 0 && G.caidos[i].t === 'muon' && G.caidos[i].x === m.x && G.caidos[i].y === m.y) G.caidos.splice(i, 1); }      // su caída la pinta él
  else flecha(m.x, m.y, azar() * 6.283, null, false);      // el segundo neutrino. La primera flecha ya la pone desintegra
  efecto({ k: 'luz', x: m.x, y: m.y, z: 0.7, dur: 0.3, col: MU15_LUZ, r: 30, fz: 1.6, lf: 0.6 });
}
// Cada fotograma de la partida. Los relojes, los conos, el aterrizaje de la lluvia y la lluvia de muones
function muonMundo(dt) {
  const R = MU15, J = G.J, t = G.t;
  if (R.g !== G) { R.g = G; R.conos = []; R.muertes = []; R.ll = null; R.llHecha = false; }
  for (const m of G.mon) { if (m.t !== 'muon' || m.var || m.muerto) continue; muAg(m, dt);
    if (m.lluvia && m.est === 'vive' && m.aterriza) { const L = m.lluvia; m.lluvia = null; m.est = 'ataca'; m.q = TIEMPOS.muon.fija; m.fijo = true; m.dx = L.dx; m.dy = L.dy; m.sx = m.x; m.sy = m.y; m.hecho = false; m.sonado = false; m.cono = null; SON.carga(TIPOS.muon.dur * (TIEMPOS.muon.sale - TIEMPOS.muon.fija), m.x, m.y); } }
  // el cono Cherenkov hace poco daño al tocarlo, mientras va pegado al muon y un cuarto de segundo después
  for (const c of R.conos) { if (c.hecho || (c.suelto && t - c.suelto > 0.25)) continue; const rx = J.x - c.x, ry = J.y - c.y, al = -(rx * c.dx + ry * c.dy), la = Math.abs(rx * c.dy - ry * c.dx);
    if (al > 0.3 && al < R.Lcono && la < al * Math.tan(R.th) + 0.45) { c.hecho = true; danaJugador(10, c.x, c.y, MU15_CHER, 'muon'); } }
  R.conos = R.conos.filter(c => !c.suelto || t - c.suelto < 0.7); R.muertes = R.muertes.filter(d => t - d.t0 < 0.9);
  // la lluvia de muones del techo. Una vez por nivel como mucho, desde el nivel 2 y la tercera oleada, con la sala tranquila
  if (R.ll) muonLluviaPaso(); else if (!R.llHecha && G.niv >= 2 && !(G.calma > 0) && (G.oleada || 0) >= 2 && t > 25 && G.mon.filter(q => !q.muerto).length <= 10 && azar() < dt * 0.05 && epicoLibre('lluvia')) muonLluvia();      /* árbitro común */
}
function muonLluvia() {
  const J = G.J, a0 = azar() * 6.283, pts = []; for (let i = 0; i < 3; i++) { const a = a0 + i * 2.094, d = 6.5; pts.push([clamp(J.x + Math.cos(a) * d, -LIM.x + 2, LIM.x - 2), clamp(J.y + Math.sin(a) * d * 0.8, LIM.y0 + 2, LIM.y1 - 2)]); }
  MU15.ll = { t0: G.t, pts, hecho: false }; MU15.llHecha = true; epicoToma('lluvia', 3.5, () => !!MU15.ll); tiembla(2); if (SON.aviso) SON.aviso(J.x, J.y);
  if (typeof m9Radio === 'function') m9Radio('Three muons coming through the roof. Mind their lanes.', 'souto', 3.5);
}
function muonLluviaPaso() {
  const L = MU15.ll, t = G.t, J = G.J; if (L.hecho) { if (t - L.t0 > 3.5) MU15.ll = null; return; }
  if (t - L.t0 < 1.3) return; L.hecho = true;
  L.pts.forEach(([x, y], i) => {      // tres direcciones. Una a por ti y dos que cruzan a los lados, para que haya un hueco
    const a = Math.atan2(J.y - y, J.x - x) + (i === 0 ? 0 : i === 1 ? 0.42 : -0.42), m = engendra('muon', x, y, { x, y }, azar() < 0.5); if (m.fantasma) return;
    m.techo = 9; m.dur = 0.4; m.lluvia = { dx: Math.cos(a), dy: Math.sin(a) }; m.cd = 3; });
}

// ----- el dibujo en la sala -----
const MU15_NOM = (f) => 'mu15_' + f;
function muonCuadro(m, t) {
  const TM = TIEMPOS.muon, q = m.q;
  if (m.est === 'nace') return m.techo ? 'f' : 'q';
  if (m.est === 'ataca') { if (q < TM.sale) return 'a' + Math.min(2, Math.floor(clamp((q - TM.fija) / (TM.sale - TM.fija), 0, 0.999) * 3)); if (q < MU15.fin) return 'a' + (3 + Math.floor(t * 16) % 2); return 'a5'; }
  if (m.atur > 0) return 'c'; if (m.golpe > 0) return 'r';
  return m.anda ? 'm' + (Math.floor(m.dist / 2.2 * 8) % 8) : 'q';
}
// La aguja del reloj, en el lienzo del pintor. Un sólido justo delante del muon, así se tapa bien con lo que tenga delante
function muonAguja(fr, x0, y0, ex, ey, esp, w, ang, orden, k) {
  const A = MU15_RELOJ[fr]; if (!A) return; const P = (fx, fy) => [x0 + (esp ? w - fx : fx) * ex, y0 + fy * ey];
  const c = P(A[0], A[1]), a = P(A[2], A[3]), b = P(A[4], A[5]), ux = a[0] - c[0], uy = a[1] - c[1], vx = b[0] - c[0], vy = b[1] - c[1];
  const dx = ux * Math.cos(ang) + vx * Math.sin(ang), dy = uy * Math.cos(ang) + vy * Math.sin(ang), L = Math.hypot(dx, dy) || 1, nx = -dy / L * 0.7, ny = dx / L * 0.7, tip = [c[0] + dx * 1.05, c[1] + dy * 1.05], col = [0.97, 0.93, 1];
  const it = PIN.solido(orden + 0.002, false); PIN.tri(it, c[0] + nx, c[1] + ny, col, 1, c[0] - nx, c[1] - ny, col, 1, tip[0], tip[1], col, 1);
  PIN.tri(it, c[0] - dx * 0.25 + nx, c[1] - dy * 0.25 + ny, col, 0.9, c[0] - dx * 0.25 - nx, c[1] - dy * 0.25 - ny, col, 0.9, c[0] + nx, c[1] + ny, col, 0.9);
  if (k > 0.01) { const g = PIN.solido(orden + 0.003, true), Rr = Math.hypot(ux, uy) * 1.5, P2 = [c], C2 = [[MU15_LUZ[0], MU15_LUZ[1], MU15_LUZ[2], 0.55 * k]]; for (let i = 0; i <= 12; i++) { const s = i * 6.2832 / 12; P2.push([c[0] + Math.cos(s) * Rr, c[1] + Math.sin(s) * Rr * 0.85]); C2.push([MU15_LUZ[0], MU15_LUZ[1], MU15_LUZ[2], 0]); } PIN.abanico(P2, C2, orden + 0.003, true); }
}
function muonSala(m, S, pon, dtR) {
  const t = G.t, T = TIPOS.muon, TM = TIEMPOS.muon, q = m.q, at = m.est === 'ataca';
  const V8 = muonVista(m, muonCuadro(m, t)); let fr = V8.k, ex = 1, ey = 1, alfa = 1, tinte = null, z = m.z || 0, esp = V8.esp;      
  if (m.est === 'nace') { const u = Math.min(1, m.q); if (!m.techo) { ex = ey = 0.4 + 0.6 * u; tinte = [ROSA_P[0], ROSA_P[1], ROSA_P[2], 0.85 - 0.5 * u]; const p = S(pies(m.x, m.y, z * 0.5)), c = S(pant(m.ox, m.oy, 1)); PIN.linea(c[0], c[1], p[0], p[1], 2 + 4 * u, ROSA_P, 0.25 + 0.3 * u, 2.5); }
    else { const g = S(pies(m.x, m.y)), top = S(pies(m.x, m.y, z + 6)), k = u; fxTubo(top[0], top[1] - 60, g[0], g[1] - 10 - z * 20, 3 + 3 * k, MU15_LUZ, 0.35 + 0.4 * k, { v: -600, fil: 1, sem: m.id }); fxZona(g[0], g[1], 20, k, MU15_LUZ, 0.9, { liso: true }); PIN.sombra(g[0], g[1], 12 + 8 * k, 5 + 3 * k, 0.3 + 0.3 * k); tinte = [MU15_LUZ[0], MU15_LUZ[1], MU15_LUZ[2], 0.5 * (1 - k)]; } }
  if (m.est === 'vive' && m.cae < 0.9 && !m.aterriza) { if (m.cae < 0.5) { ey = 1 - 0.22 * Math.exp(-m.cae / 0.09) * Math.cos(m.cae * 22); ex = 2 - ey; } tinte = [ROSA_P[0], ROSA_P[1], ROSA_P[2], 0.35 * (1 - m.cae / 0.9)]; }
  if (m.aterriza && t - m.aterriza < 0.35) { const u = (t - m.aterriza) / 0.35; ey = 1 - 0.25 * (1 - u) * Math.cos(u * 9); ex = 2 - ey; }
  if (m.tCambio && t - m.tCambio < 0.6) { const u = (t - m.tCambio) / 0.6, w = 1 + 0.3 * (1 - u) * Math.cos(u * 14); tinte = [VIOL[0], VIOL[1], VIOL[2], 0.85 * (1 - u)]; ex *= w; ey *= 2 - w; }
  if (m.atur > 0) ex *= 1 + 0.04 * Math.sin(t * 30);
  if (m.tU && m.tU.hasta > t && !tinte) tinte = m.tU.c;
  if (m.golpe > 0) { const gf = golpeFl(m, t), gk = Math.min(1, m.golpe / 0.09) * gf; if (gf > 0.5 || !tinte) tinte = [1, 0.95, 0.75, 0.6 * gk]; ex *= 1 + 0.14 * gk; ey *= 1 - 0.12 * gk; }
  if (at && q >= TM.sale && q < MU15.fin) { ex *= 1.08; ey *= 0.95; }
  if (m.esc) { ex *= m.esc; ey *= m.esc; }      
  const p = pies(m.x, m.y, z), f = 'mu15_' + fr, F = M.frames[f], orden = pant(m.x, m.y)[1];
  if (!F) return;
  // las imágenes que se quedan atrás en la embestida, violeta. Su reloj va lento y el tuyo no
  if (at && q >= TM.sale && q < MU15.fin + 0.05) for (let i = 1; i <= 3; i++) { const d = i * 0.85, pq = pies(m.x - m.dx * d, m.y - m.dy * d, z); pon({ f, mx: pq[0], my: pq[1], alto: 36, ex, ey, esp, alfa: 0.42 - i * 0.11, tinte: [MU15_LUZ[0], MU15_LUZ[1], MU15_LUZ[2], 0.75], amb: AMB_S, rs: null, sinSombra: true, orden: orden - 0.01 * i }); }
  pon({ f, mx: p[0], my: p[1], alto: 36, ex, ey, esp, alfa, tinte, amb: AMB_S, refl: z === 0 && alfa > 0.9, rs: T.rs, z, gx: m.x, gy: m.y, orden, m });
  // la aguja. Va encima del cuadro, en el mismo sitio del reloj. Con la carrera brilla el reloj, que va lento
  { const sx = Math.round(p[0] - CX - (esp ? F.w - F.px : F.px) * ex), sy = Math.round(p[1] - CY - F.py * ey), lento = at && q >= TM.sale && q < MU15.fin ? 1 : at && q < TM.sale ? 0.6 * clamp((q - TM.fija) / (TM.sale - TM.fija), 0, 1) : 0;
    muonAguja(fr, sx, sy, ex, ey, esp, F.w, m.aguja || 0, orden, lento); }
  // el aro violeta de lo inestable, como todos
  if (m.reloj > 0 && m.est !== 'nace') { const g = S(pies(m.x, m.y)), rx = T.rs[0] + 6, ry = rx * 0.42, al = 0.5 + 0.25 * Math.sin(t * 5 + m.id), gi = t * 1.6 + m.id;
    for (let i = 0; i < 10; i++) { const a0 = gi + 6.2832 * i / 10, a1 = a0 + 0.32; PIN.linea(g[0] + Math.cos(a0) * rx, g[1] + Math.sin(a0) * ry, g[0] + Math.cos(a1) * rx, g[1] + Math.sin(a1) * ry, 1.4, VIOL, al, 2); } }
  // el aviso. El pasillo crece mientras la aguja se acelera, luego la carrera con su estela
  if (at && m.fijo) { const nx = -m.dy * 1.15, ny = m.dx * 1.15, L = MU15.vel * TIPOS.muon.dur * (MU15.fin - TM.sale);
    if (q < TM.sale) { const k = clamp((q - TM.fija) / (TM.sale - TM.fija), 0, 1), a = S(pies(m.sx, m.sy)), b = S(pies(m.sx + m.dx * L * Math.max(0.2, k), m.sy + m.dy * L * Math.max(0.2, k))), w = Math.hypot(S(pies(m.sx + nx, m.sy + ny))[0] - a[0], S(pies(m.sx + nx, m.sy + ny))[1] - a[1]); fxCarril(a[0], a[1], b[0], b[1], w, k, AMAR, 1);
      // si el pasillo cruza el agua, el agua ya se enciende un poco donde saldrá el cono
      for (const c of AGUA_SALA) { if (Math.abs(m.dx) < 0.05) continue; const s = (c.x - m.sx) / m.dx; if (s > 0 && s < L * k) { const g = S(pies(c.x, m.sy + m.dy * s)); PIN.mancha(g[0], g[1], 16, 10, MU15_CHER, 0.35 * k, 1.5); } } }
    else if (q < MU15.fin) { const a = S(pies(m.x, m.y, 0.5)), b = S(pies(m.x - m.dx * 5, m.y - m.dy * 5, 0.5)), Lp = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, vx = (a[0] - b[0]) / Lp, vy = (a[1] - b[1]) / Lp;
      const r0 = [a[0] - vx * 22, a[1] - vy * 22]; fxCapsula(r0[0], r0[1], vx, vy, Lp, 7, MU15_LUZ, 0.7, 0.3);      // la estela empieza detrás del cuerpo, así no tapa el reloj
      for (const sg of [-1, 1]) fxBanda(r0[0] - vy * 9 * sg, r0[1] + vx * 9 * sg, r0[0] - vx * 26 - vy * 16 * sg, r0[1] - vy * 26 + vx * 16 * sg, 2, [0.85, 0.75, 1], 0.45);
      PIN.sombra(a[0], a[1] + 16, 22, 7, 0.35); foco(a[0] + CX, a[1] + CY, 22, MU15_LUZ, 1.2, 0.5, b[0] + CX, b[1] + CY); } }
}
// Lo que no es de un muon vivo. El agua, los conos Cherenkov, las muertes con la carcasa que se abre y la lluvia que avisa
function muonDibujaMundo(S, pon, dtR) {
  if (typeof G === 'undefined' || !G || !G.J) return; const t = G.t, R = MU15; if (R.g !== G) return;
  aguaPinta(S);
  for (const c of R.conos) {      // el cono de luz azul. Vértice en el muon, abierto hacia atrás con su ángulo. Pegado mientras va por el agua, suelto después
    const k = c.suelto ? Math.max(0, 1 - (t - c.suelto) / 0.7) : 1, eda = Math.min(1, (t - c.t0) / 0.08), Lc = R.Lcono * eda, back = Math.atan2(-c.dy, -c.dx), z = 0.4;
    const a = S(pies(c.x, c.y, z)), e1 = S(pies(c.x + Math.cos(back + R.th) * Lc, c.y + Math.sin(back + R.th) * Lc, z)), e2 = S(pies(c.x + Math.cos(back - R.th) * Lc, c.y + Math.sin(back - R.th) * Lc, z)), mid = [(e1[0] + e2[0]) / 2, (e1[1] + e2[1]) / 2], Lm = Math.hypot(mid[0] - a[0], mid[1] - a[1]) || 1, hw = Math.hypot(e1[0] - mid[0], e1[1] - mid[1]);
    fxConoRelleno(a[0], a[1], (mid[0] - a[0]) / Lm, (mid[1] - a[1]) / Lm, Lm, Math.atan2(hw, Lm), -1, MU15_CHER, 0.75 * k);
    for (const e of [e1, e2]) fxTubo(a[0], a[1], e[0], e[1], 4, MU15_CHER, 0.85 * k, { v: -420, fil: 1, sem: c.t0 * 7, nucleo: 0.8 });
    PIN.mancha(a[0], a[1], 20, 14, [0.7, 0.85, 1], 0.7 * k, 1.5); foco(a[0] + CX, a[1] + CY, 40, MU15_CHER, 1.6 * k, 0.6 * k, mid[0] + CX, mid[1] + CY);
    const g = S(pies(c.x, c.y)); PIN.anilloVivo(g[0], g[1], 6 + 30 * (1 - k), 1.5, MU15_CHER, 0.5 * k); }
  for (const d of R.muertes) {      // la carcasa se abre en cuatro cuadros y sale la luz del electrón y las dos flechas de lo que falta
    const u = (t - d.t0) / 0.9, i = Math.min(3, Math.floor(u * 5)), p = pies(d.x, d.y, d.z * Math.max(0, 1 - u * 3)), al = u < 0.7 ? 1 : (1 - u) / 0.3;
    pon({ f: 'mu15_d' + i, mx: p[0], my: p[1], alto: 36, esp: d.esp, alfa: al, tinte: i === 0 ? [1, 0.95, 1, 0.35] : null, amb: AMB_S, rs: TIPOS.muon.rs, orden: pant(d.x, d.y)[1], ente: { t: 'muon', anti: d.anti } });
    const c = S(pies(d.x, d.y, 1.0 + 1.2 * u));
    if (!d.decae && u > 0.25) { const v = (u - 0.25) / 0.75, e = S(pies(d.x + Math.cos(d.a) * 3 * v, d.y + Math.sin(d.a) * 3 * v, 1 + 1.5 * v)); { const c0 = S(pies(d.x, d.y, 1)); fxTubo(c0[0], c0[1], e[0], e[1], 2.5, MU15_ELEC, 0.7 * (1 - v), { fil: 0 }); } PIN.mancha(e[0], e[1], 18, 18, MU15_ELEC, 0.9 * (1 - v), 1.4); PIN.mancha(e[0], e[1], 5, 5, BLANCO, 1 - v, 1.2); foco(e[0] + CX, e[1] + CY, 14, MU15_ELEC, 1 - v, 0.3); }
    if (!d.decae && u > 0.3) for (const s of [-1, 1]) { const v = Math.min(1, (u - 0.3) / 0.5), an = d.a + Math.PI + s * 0.7, a = S(pies(d.x, d.y, 0.5)), b = S(pies(d.x + Math.cos(an) * 2.6 * v, d.y + Math.sin(an) * 2.6 * v, 0.5)); PIN.linea(a[0], a[1], b[0], b[1], 2, [0.85, 0.85, 1], 0.8 * (1 - u), 2, 4, -t * 60); PIN.mancha(b[0], b[1], 5, 5, BLANCO, 0.8 * (1 - u), 1.3); }
    if (u < 0.35) { PIN.mancha(c[0], c[1], 26, 22, MU15_LUZ, (1 - u / 0.35) * 0.7, 1.5); } }
  if (R.ll && !R.ll.hecho) { const k = clamp((t - R.ll.t0) / 1.3, 0, 1);      // la lluvia avisa. Tres columnas de luz bajan del techo y el suelo se marca
    for (const [x, y] of R.ll.pts) { const g = S(pies(x, y)), top = S(pies(x, y, 12)); fxTubo(top[0], top[1] - 40, g[0], g[1] - 6, 2 + 5 * k, MU15_LUZ, 0.25 + 0.55 * k, { v: -700, fil: 2, sem: x }); fxZona(g[0], g[1], 26, k, MU15_LUZ, 1); PIN.sombra(g[0], g[1], 14 + 10 * k, 6 + 4 * k, 0.25 + 0.35 * k); } }
}

// ===================== el ente2 =====================
// La vitrina. Los cuadros del atlas, la aguja pintada a mano y lo que cambia en cada estado
function muVitAguja(c, fr, x, y, ex, ey, ang, col) {
  const A = MU15_RELOJ[fr], f = M.frames['mu15_' + fr]; if (!A || !f) return; const pie = typeof kpie === 'function' ? kpie('mu15_' + fr) : f.h, px = Math.round(f.px);
  const P = (fx, fy) => [Math.round(x) + ex * (fx - px), Math.round(y) + ey * (fy - pie)], C = P(A[0], A[1]), U = P(A[2], A[3]), V = P(A[4], A[5]);
  const dx = (U[0] - C[0]) * Math.cos(ang) + (V[0] - C[0]) * Math.sin(ang), dy = (U[1] - C[1]) * Math.cos(ang) + (V[1] - C[1]) * Math.sin(ang);
  c.fillStyle = col || '#f6eeff'; for (let s = 0; s <= 1.0001; s += 0.12) c.fillRect(Math.round(C[0] + dx * s - 0.5), Math.round(C[1] + dy * s - 0.5), 1, 1);
  c.fillStyle = '#ffd86a'; c.fillRect(Math.round(C[0] - 0.5), Math.round(C[1] - 0.5), 1, 1);
}
function muVitPinta(c, e, te, caja, o) {
  const u = o.u, t = o.t, K = o.kit; let fr = 'q', dx = 0, dy = 0, ex = 1, ey = 1, tinte = null, ang = te * 6.2832 / MU15.periodo, rot = 0, onda = 0;
  if (e === 'nace') { if (u < 0.62) { fr = 'f'; dy = -Math.round(46 * Math.pow(1 - u / 0.62, 2)); } else { const k = (u - 0.62) / 0.38; ey = 1 - 0.22 * (1 - k) * Math.cos(k * 8); ex = 2 - ey; }
    if (u < 0.62) { c.fillStyle = '#b07aff'; const h = 40 * (1 - u / 0.62); c.fillRect(-2, dy - 26 - h, 1, h); c.fillRect(2, dy - 30 - h * 0.7, 1, h * 0.7); }
    else { c.fillStyle = '#9aa0b4'; const k = (u - 0.62) / 0.38; for (let i = 0; i < 6; i++) c.fillRect(Math.round((i - 2.5) * (6 + 14 * k)), -1 - Math.round(4 * Math.sin(k * Math.PI) * (i % 2 ? 1 : 0.6)), 2, 2); } }
  else if (e === 'avanza') { fr = 'm' + (Math.floor(te / 0.11) % 8); }
  else if (e === 'avisa') { fr = 'a' + Math.min(2, Math.floor(u * 3)); dx = Math.round(Math.sin(te * 60) * (0.4 + u)); ang = te * 6.2832 / MU15.periodo * (1 + 6 * u * u) ; tinte = [0.69, 0.48, 1, 0.12 + 0.2 * Math.abs(Math.sin(te * 14))]; }
  else if (e === 'ataca') { ang = te * 6.2832 / MU15.periodo * 0.47;
    if (u < 0.12) fr = 'a2'; else if (u < 0.78) { fr = 'a' + (3 + Math.floor(te / 0.06) % 2); dx = Math.round(7 * Math.sin((u - 0.12) / 0.66 * Math.PI / 2)); ex = 1.06; ey = 0.96;
      c.fillStyle = '#b07aff'; for (let i = 0; i < 4; i++) { const y = -8 - i * 6 - (i % 2), l = 6 + ((i * 5 + Math.floor(te * 30)) % 8); c.fillRect(dx - 30 - l, y, l, 1); } }
    else { fr = 'a5'; dx = Math.round(7 * (1 - (u - 0.78) / 0.22 * 0.3)); } }
  else if (e === 'recibe') { fr = 'r'; const k = Math.max(0, 1 - u * 1.6); dx = -Math.round(6 * Math.sin(Math.min(1, u * 2) * Math.PI / 2) * (1 - u)); ex = 1 + 0.12 * k; ey = 1 - 0.1 * k; tinte = [1, 0.97, 0.85, 0.7 * k]; }
  else if (e === 'atraviesa') { onda = 1 - u; }
  else if (e === 'cortado') { fr = 'c'; rot = Math.sin(te * 16) * 0.14 * (1 - u * 0.6); ang = 1.2 + Math.sin(te * 40) * 0.15; c.fillStyle = '#ffd23a'; for (let i = 0; i < 3; i++) { const a = te * 7 + i * 2.094; c.fillRect(Math.round(10 + Math.cos(a) * 9), Math.round(-40 + Math.sin(a) * 3), 2, 2); } }
  else if (e === 'transforma') { const k = Math.sin(u * Math.PI); fr = u < 0.55 ? 'q' : u < 0.8 ? 'd0' : 'd1'; tinte = [0.78, 0.6, 1, 0.45 * k]; ex = 1 + 0.06 * Math.sin(te * 30) * k; ey = 2 - ex; ang = te * 30;
  }
  else if (e === 'muere') { fr = 'd' + Math.min(3, Math.floor(u * 4.4)); ang = 0;
    if (u > 0.55) { const k = (u - 0.55) / 0.45; tinte = [0.05, 0.06, 0.12, 0.7 * k]; ey = 1 - 0.25 * k; ex = 1 + 0.1 * k; } }
  else if (e === 'pose') { ey = 1 + 0.025 * Math.sin(te * 3.1); ex = 2 - ey; ang = Math.floor(te * 6) / 6 * 6.2832 / MU15.periodo * 2; }
  // En la vitrina que gira (o.vista) toma el cuadro de su vista si existe, con las anclas del reloj de esa vista. La caída y la muerte siguen de lado
  if (o.vista !== undefined && o.vista !== 90 && M.frames['mu15_v' + o.vista + '_' + fr]) { fr = 'v' + o.vista + '_' + fr; if (o.vista === 0 || o.vista === 180) dx = Math.round(dx * 0.3); }
  const n = 'mu15_' + fr, f = M.frames[n]; if (!f) return;
  c.save(); if (rot) { c.translate(0, -16); c.rotate(rot); c.translate(0, 16); }
  if (onda) { const pie = kpie(n), src = kcuadro(n); for (let r = 0; r < f.h; r += 2) { const ox = Math.round(Math.sin(r * 0.45 - te * 22) * 2.4 * onda); c.drawImage(src, 0, r, f.w, 2, Math.round(dx - f.px + ox), Math.round(dy - pie + r), f.w, 2); } }
  else vitCuadro(c, n, dx, dy, ex, ey, tinte);
  if (!onda && e !== 'muere') muVitAguja(c, fr, dx, dy, ex, ey, ang);
  if ((e === 'pose' || e === 'avanza') && fr.charAt(0) !== 'v') { const p = MU15_RELOJ[fr]; if (p && Math.floor(te * 6) % 6 === 0) { c.fillStyle = '#ffffff'; c.fillRect(Math.round(dx + 22), Math.round(dy - 22), 1, 1); } }      // el destello del cuerno
  c.restore();
}

ente2('muon', {
  familia: 'leptones', papel: 'normal', nivel: 1,
  n: 'Muon Ram', real: 'Muon', simbolo: 'μ⁻',
  carga: -1, masaMeV: 105.6583755, vidaS: 2.1969811e-6, quarks: [], sabor: null, lepton: 'mu',
  clase: 'pequeno', anti: false, gemelo: null, monstruo: 'muon', vistas: MU15_VISTAS,
  vitrina: { pinta: muVitPinta, dur: { nace: 0.8, avanza: 1.8, avisa: 0.75, ataca: 0.8, recibe: 0.5, atraviesa: 0.5, cortado: 0.7, transforma: 1.1, muere: 1.4, pose: 2 } },
  pruebas: {
    foton: { efecto: 'normal', linea: 'Normal damage. It has the charge of an electron but 207 times the mass, so it is harder to push.' },
    gluon: { efecto: 'atraviesa', linea: 'It passes through. The gluon acts only on quarks, and a muon has none.' },
    w: { efecto: 'transforma', linea: 'The W makes it fall apart now. An electron and two neutrinos come out.' },
    z: { efecto: 'normal', linea: 'Pushed and stunned. It stays a muon.' },
  },
  decay: [{ p: 1, productos: ['e', 'anu_e', 'nu_mu'], rot: 'μ⁻ → e⁻ ν̄ₑ νμ' }],
  ficha: {
    lema: 'A heavier cousin of the electron, made in the sky by cosmic rays.',
    que: 'A heavy electron, 207 times the mass. It lives 2.2 microseconds, then becomes an electron and two neutrinos.',
    dato: 'Muons are made about 15 km up and live 2.2 millionths of a second. They still reach the ground, because time runs slower for things moving close to the speed of light.',
    masaComp: '207 electrons',
    beat: { foton: 'Normal', gluon: 'Immune', w: 'Changes it', z: 'Normal' },
  },
  tabs: {
    caso: {
      cab: 'CASE FILE μ⁻ 02. NIGHT 1. HALL B.',
      vis: 'A grey ram dropped from the roof grille and charged the length of the hall. On its flank a clock. When it ran, the hand slowed down.',
      varela: 'Muon. It weighs as much as 207 electrons, about a ninth of a proton, and lives 2.2 millionths of a second. It reaches the ground from the sky only because its clock runs slow at that speed. In the hall its clock runs at about half speed while it charges.',
      souto: 'The Muon Ram. Watch the clock on its side. When the hand speeds up, it is about to charge. Step sideways off its line.',
      tu: (st) => (st.medidos ? 'Measured ' + st.medidos + ' times. ' : '') + 'Its hand turned at half speed while it ran. My stopwatch did not.',
      frag: { n: 2, arco: 1, txt: 'The trigger is built to throw away almost every collision. Tonight it kept them all. The disks wrote nothing, and the event counter never stopped climbing. Souto pointed at the hall and said that was where they went.' },
    },
    physics: [
      ['A heavy electron', 'Same charge as an electron and 207 times the mass. It lives 2.2 millionths of a second, then becomes an electron and two neutrinos.'],
      ['Slow clocks', 'A moving clock ticks slower. The closer to the speed of light, the slower it ticks. Muons are born about 15 km up. Without this effect almost none would reach the ground.'],
      ['Cherenkov light', 'In water light travels at three quarters of its speed in empty space. A muon moving faster than that gives off a cone of blue light, called Cherenkov light. Its angle depends on the speed of the muon.'],
    ],
    hall: [
      ['In the hall', 'It aims, the hand speeds up and it charges 14 m. Through the cooling water it drops a blue cone. Some fall from the roof.'],
    ],
    history: { fecha: '1936', quien: 'Carl Anderson and Seth Neddermeyer', donde: 'Pikes Peak and Caltech', imagen: 'Cloud chamber tracks of cosmic rays',
      txt: ['In 1936 Anderson and Neddermeyer saw cosmic tracks too heavy to be electrons and too light to be protons. No theory had predicted it.',
        'In 1941 Rossi and Hall showed that fast muons live longer than slow ones. It was one of the first proofs that fast clocks really run slow.'] },
    rigour: {
      real: ['Its mass, its lifetime and what it breaks into come from the official particle tables.', 'The clock slows by the real amount, using a speed of light of 34 m/s inside the game.', 'The angle of the cone follows the real formula for water.'],
      game: ['It lives about 11 seconds here, not 2.2 microseconds.', 'No machine keeps what it measures. A real detector saves only a tiny share of collisions and throws the rest away.', 'Real muons do not charge anyone, and Cherenkov light does not hurt.', 'The hand speeding up before the charge is a warning, not physics.', 'The hall has no cooling channels in real life. They are there to show the cone.'],
    },
  },
  fuentes: ["Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), leptons.","Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), cosmic rays.","Particle Data Group, Review of Particle Physics, International Journal of Modern Physics A 41, 2630011 (2026), particle detectors.","S. H. Neddermeyer and C. D. Anderson, Physical Review 51, 884 (1937).","B. Rossi and D. B. Hall, Physical Review 59, 223 (1941).","K. Morishima et al., Nature 552, 386 (2017)."],
});
// El antimuon (μ⁺). Sale de cada pión positivo. No tiene ficha propia en el bestiario. Solo da a la sala su borde naranja y sus chispas de antimateria
ente2('antimuon', {
  oculto: true, familia: 'antimateria', papel: 'normal', nivel: 1, n: 'Antimuon Ram', real: 'Antimuon', simbolo: 'μ⁺', carga: 1, masaMeV: 105.6583755, vidaS: 2.1969811e-6, quarks: [], sabor: null, lepton: 'mu',
  clase: 'pequeno', anti: true, gemelo: 'muon', monstruo: 'antimuon', cuenta: 'muon',      
  pruebas: { foton: { efecto: 'normal', linea: 'It hits.' }, gluon: { efecto: 'atraviesa', linea: 'Passes through.' }, w: { efecto: 'transforma', linea: 'A positron and two neutrinos.' }, z: { efecto: 'normal', linea: 'Only a push.' } },
  decay: [{ p: 1, productos: ['e+', 'nu_e', 'anu_mu'], rot: 'μ⁺ → e⁺ νₑ ν̄μ' }],
});
