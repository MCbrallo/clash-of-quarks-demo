// Jefe del nivel 9, la kilonova.
// GW170817. Dos estrellas de neutrones giran, se acercan y se funden. LIGO y Virgo oyeron la onda gravitatoria el 17 de agosto de 2017,
// 1,7 s después llegó un destello de rayos gamma y en los días siguientes los telescopios vieron la kilonova, una nube que fabrica oro, platino y estroncio
// por captura rápida de neutrones (proceso r). Fase 1 la espiral, fase 2 el destello gamma, fase 3 la nube con el agujero negro en medio.
// Arriba va el kit de efectos de Jefes 4 (j4*), que usa también jefe_gemelo.js. Todo en metros del mundo salvo lo que se pinta.
'use strict';
// ================= KIT DE EFECTOS DE JEFES 4 =================
// Restos con física (gravedad, rebote y rozamiento) y marcas en el suelo que se quedan un momento. Viven en G.j4 y se mueven al pintar, que es solo vista.
const j4E = () => G.j4 || (G.j4 = { restos: [], marcas: [], lentes: 0 });
function j4Restos(x, y, z, n, col0, col1, vmin, vmax, vz, vida, tam) {
  const R = j4E().restos; for (let i = 0; i < n; i++) { const a = azarV() * 6.283, v = entV(vmin, vmax); R.push({ x, y, z: z || 0.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: entV(vz * 0.4, vz), t: 0, v: vida * entV(0.6, 1), c0: col0, c1: col1, tam: tam || 2 }); }
  if (R.length > 700) R.splice(0, R.length - 700);
}
function j4Marca(x, y, r, col, dur) { const M = j4E().marcas; M.push({ x, y, r, col, t0: G.t, dur: dur || 2 }); if (M.length > 90) M.shift(); }
// el golpe con peso: parada de unos fotogramas, temblor medido, destello, onda y restos
function j4Golpe(x, y, k, col) {
  G.parada = Math.max(G.parada, 0.03 + 0.05 * k); tiembla(2 + 6 * k); G.destello = Math.max(G.destello, 0.25 * k);
  efecto({ k: 'onda', x, y, z: 0.3, r0: 8, r1: 40 + 120 * k, dur: 0.45, col, gr: 3 }); efecto({ k: 'luz', x, y, z: 0.8, dur: 0.25, col, r: 40 + 60 * k, fz: 2, lf: 0.8 });
  j4Restos(x, y, 0.4, Math.round(10 + 22 * k), BLANCO, col, 2, 6 + 8 * k, 6 + 6 * k, 0.9 + 0.6 * k, 2); j4Marca(x, y, 0.8 + 1.6 * k, col, 1.6 + k);
}
// pinta los restos y las marcas. Se llama una vez por fotograma desde el mundo del jefe vivo o desde su final
function j4Pinta(S, dtR) {
  const E = j4E(), t = G.t;
  for (const q of E.marcas) { const u = (t - q.t0) / q.dur; if (u >= 1) continue; const p = S(pies(q.x, q.y)), k = 1 - u, R = q.r * M.PXM;
    PIN.sombra(p[0], p[1], R * 1.1, R * 0.85, 0.35 * k); PIN.mancha(p[0], p[1], R, R * 0.8, q.col, 0.5 * k * k, 1.4); PIN.mancha(p[0], p[1], R * 0.4, R * 0.32, [1, 0.95, 0.8], 0.6 * k * k * k, 1.2); }
  E.marcas = E.marcas.filter(q => t - q.t0 < q.dur);
  for (const r of E.restos) { r.t += dtR; r.vz -= 26 * dtR; r.x += r.vx * dtR; r.y += r.vy * dtR; r.z += r.vz * dtR;
    if (r.z < 0) { r.z = 0; if (Math.abs(r.vz) > 2) { r.vz = -r.vz * 0.42; r.vx *= 0.7; r.vy *= 0.7; } else { r.vz = 0; r.vx *= Math.max(0, 1 - dtR * 7); r.vy *= Math.max(0, 1 - dtR * 7); } }      // rebote y rozamiento con el cristal
    const u = r.t / r.v; if (u >= 1) continue; const p = S(pies(r.x, r.y, r.z)), c = mezcla(r.c0, r.c1, Math.min(1, u * 1.6)), al = u > 0.7 ? (1 - u) / 0.3 : 1;
    PIN.punto(p[0], p[1], c, al, r.tam); if (r.z > 0.05 && r.tam > 1) { const s = S(pies(r.x, r.y, 0)); PIN.punto(s[0], s[1], [0.02, 0.02, 0.05], 0.3 * al, 1); } }
  E.restos = E.restos.filter(r => r.t < r.v);
}
// una bola con volumen: halo, cuerpo, núcleo blanco, filo y luz que toca el suelo
function j4Bola(S, x, y, z, r, col, al, late) {
  const p = S(pies(x, y, z)), g = S(pies(x, y, 0)), R = r * M.PXM, l = late === undefined ? 1 : late;
  PIN.mancha(g[0], g[1], R * 1.6, R * 0.9, col, 0.35 * al, 1.6); PIN.mancha(p[0], p[1], R * 2.4, R * 2.4, col, 0.45 * al * l, 1.8); PIN.disco(p[0], p[1], R * 0.95, mezcla(col, BLANCO, 0.25), 0.85 * al);
  PIN.mancha(p[0], p[1], R * 0.75, R * 0.75, BLANCO, 0.9 * al, 1.2); PIN.anillo(p[0], p[1], R * 0.95, 1.5, mezcla(col, BLANCO, 0.6), 0.8 * al); foco(p[0] + CX, p[1] + CY, R * 3 + 20, col, 1.4 * al * l, 0.6 * al);
}
// una cuña llena en el suelo, de (x, y) hacia ang con media apertura ab y largo L. Para avisos y para chorros
function j4Cuna(S, x, y, ang, ab, L0, L, col, al, borde) {
  const o = S(pies(x, y)), n = Math.max(6, Math.min(22, Math.round((L - L0) / 1.1))), paso = (L - L0) / (n + 1) * M.PXM; for (let i = 0; i <= n; i++) { const r = L0 + (L - L0) * (i + 0.5) / (n + 1), w = Math.max(paso * 0.75, Math.tan(ab) * r * M.PXM * 1.1), q = S(pies(x + Math.cos(ang) * r, y + Math.sin(ang) * r)); PIN.mancha(q[0], q[1], w * 1.25, w * 0.95, col, al * 0.34, 1.6); }
  if (borde) for (const s of [-1, 1]) { const a = S(pies(x + Math.cos(ang + s * ab) * L0, y + Math.sin(ang + s * ab) * L0)), b = S(pies(x + Math.cos(ang + s * ab) * L, y + Math.sin(ang + s * ab) * L)); PIN.linea(a[0], a[1], b[0], b[1], 3.5, col, al * borde * 0.75, 2.2); }
  return o;
}
const j4L = (a, b, u) => a + (b - a) * u;
const j4Ang = (a) => { a = (a + Math.PI) % 6.283185; if (a < 0) a += 6.283185; return a - Math.PI; };
// radio en fila: cada línea espera a que acabe la anterior (la cola de la radio solo guarda dos)
function j4Radio(lista) { (G.j4r = G.j4r || []).push(...lista); }
function j4RadioPaso() { const q = G.j4r; if (!q || !q.length || typeof UI === 'undefined' || !UI) return; if (UI.radio && (!UI.radio.partes || UI.t - UI.radio.t0 < UI.radio.dur + 0.25)) return; if (UI.radioCola && UI.radioCola.length) return; const r = q.shift(); m9Radio(r[0], r[1]); }

// ================= JEFE NIVEL 9. KILONOVA =================
const KN_C = [0, 0.6], KN_A0 = 16, KN_VGW = C_LUZ, KN_RJ = 30;      // centro, separación inicial en metros, la onda va a la velocidad de la luz del juego, largo de los chorros
m9Tipo('jefeKilonova', { hp: 6400, r: 1.25, vel: 0, rs: [30, 10], q: 0, alto: 60, jefe: true }, [0.7, 1.3, 1]);
m9Tipo('nucleoR', { hp: 70, r: 0.7, vel: 2.2, rs: [14, 5], q: 0, alto: 36 }, [1, 1.6, 1]);
// el disco de acreción. Cuatro grumos de plasma caliente giran alrededor del agujero negro, fuera del horizonte. Es lo que brilla y lo que se le puede quitar.
// Lo que les entra lo pierde la barra del jefe. Sin disco el agujero se queda quieto y oscuro, y la kilonova se acaba. El agujero en sí no recibe nada.
m9Tipo('knDisco', { hp: 1e6, r: 1.1, vel: 0, rs: [22, 8], q: 0, alto: 34 }, [1, 1.2, 1]);
const KN_NUC = [{ s: 'Fe', z: 26, a: 56, col: [0.62, 0.62, 0.7], pay: 0.03, hp: 1 }, { s: 'Sr', z: 38, a: 88, col: [0.35, 1, 0.6], pay: 0.05, hp: 1.4 }, { s: 'Pt', z: 78, a: 195, col: [0.82, 0.88, 1], pay: 0.07, hp: 2.1 }, { s: 'Au', z: 79, a: 197, col: [1, 0.8, 0.3], pay: 0.1, hp: 2.4 }];
function knForja(e) { const B = G.jefe, k = B && B.m && B.m.k; if (k && e >= 1) k.n[['Fe', 'Sr', 'Pt', 'Au'][e]]++; }
const knEtapa = (A) => A < 88 ? 0 : A < 195 ? 1 : A < 197 ? 2 : 3;
JEFES9.jefeKilonova = {
  entra() { const J = G.J, m = m9Jefe('jefeKilonova', KN_C[0] + KN_A0 / 2, KN_C[1], 5000, 4.6);      // 6400 a 5000, la pelea duraba 160 s m.z = 1.1;
    const e = G.estres; G.estres = true; const b = engendra('jefeKilonova', KN_C[0] - KN_A0 / 2, KN_C[1]); G.estres = e; Object.assign(b, { est: 'jefe', hp: 1e6, hpAnt: 1e6, e9: 'entra', jt: 0, arm: 0, z: 1.1, jefe9: true, gemela: true });
    m.par = b; b.par = m; m.armTxt = 'merging. Nothing gets in';
    m.k = { a: 40, ph: 0.3, w: 0.5, ondas: [], sigOnda: 0, trozos: [], sigTrozo: 0, hist: [], st: 'espiral', tf: 0, jet: null, ey: [], sigEy: 0, nube: 0, sigNuc: 0, n: { Au: 0, Pt: 0, Sr: 0, Fe: 0 }, dichos: {} };
    j4Radio([['Simulation on the big screen. Two neutron stars. | Each one heavier than the Sun, twenty kilometres wide.', 'varela']]); return m; },
  reintento() { const B = G.jefe; if (!B) return false; const m = B.m, r = m9Reintento([1, 0.6, 0.3]); if (r && m.k) { const k = m.k; k.ondas.length = 0; k.trozos.length = 0; k.ey.length = 0; k.sigOnda = G.t + 2; k.sigTrozo = G.t + 3; k.sigEy = G.t + 3; if (k.jet) k.jet.pausa = G.t + 2; for (const o of G.mon) if (o.t === 'nucleoR') o.muerto = true; if (k.st === 'nova') knDiscoNace(m); } return r; },
};
JEFES9.kilonova = JEFES9.jefeKilonova;
// dónde está cada estrella
const knEstrella = (k, i, sep) => { const a = k.ph + i * Math.PI, r = (sep === undefined ? k.a : sep) / 2; return [KN_C[0] + Math.cos(a) * r, KN_C[1] + Math.sin(a) * r * 0.82]; };
// frecuencia de la onda que se lee en la barra: el doble de la del giro, de unos 24 Hz hasta varios cientos (licencia de escala, la real llega al kilohercio)
const knHz = (k) => Math.round(24 * Math.pow(KN_A0 / Math.max(2.2, Math.min(KN_A0, k.a)), 1.5));
M9.jefeKilonova = {
  paso(m, dt) {
    const B = G.jefe, J = G.J, t = G.t;
    if (m.gemela) {      // la segunda estrella: lo que le entra se lo quita a la primera, que lleva la barra
      const P = m.par; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0; if (!P || P.muerto) { m.muerto = true; return; }
      const d = m.hpAnt - m.hp; if (d > 0) { const kk = P.e9 === 'vive' && P.k.st === 'espiral' ? P.arm : 0; P.hp -= d * kk; P.golpe = 0.06; if (kk < 0.5 && t - (P.tReb || -9) > 1.1) { P.tReb = t; texto(m.x, m.y + 3.2, P.armTxt, M9_GRIS); } }
      m.hp = m.hpAnt = 1e6; if (P.k.st !== 'espiral' && P.k.st !== 'funde') { m.oculto9 = true; m.x = KN_C[0]; m.y = KN_C[1]; } return; }
    m9Armadura(m); m.jt += dt; m.golpe -= dt; m.kx = m.ky = 0; m.atur = 0; const k = m.k; j4RadioPaso();
    if (m.e9 === 'entra') { k.a = KN_A0 + (40 - KN_A0) * Math.pow(1 - m9Suave(m.jt / 4.2), 2); k.w = 0.5 * Math.pow(KN_A0 / k.a, 1.5); k.ph += k.w * dt; knPon(m);
      if (m.jt >= 4.6) { m9FinEntrada(m); m.par.e9 = 'vive'; k.sigOnda = t + 1.2; k.sigTrozo = t + 3.2; } m.hpAnt = m.hp; return; }
    if (m.e9 === 'muere') { knMuerePaso(m, dt); m.hpAnt = m.hp; return; }
    const hpM = B.hpMax, u = m.hp / hpM;
    if (k.st === 'espiral') knEspiral(m, dt, u);
    else if (k.st === 'funde') knFunde(m, dt);
    else if (k.st === 'grb') knGRB(m, dt, u);
    else if (k.st === 'colapsa') knColapsa(m, dt);
    else if (k.st === 'nova') knNova(m, dt);
    knOndas(m, dt);
    m.hpAnt = m.hp;
  },
  W(m) { return m.e9 === 'vive' && !m.gemela && (m.k.st === 'espiral' || m.k.st === 'grb'); },
  transforma(m) { const B = G.jefe; m.hp -= B.hpMax * 0.025; m.tCambio = G.t; texto(m.x, m.y + 3.2, 'n → p e⁻ ν̄', VIOL); SON.cambia(m.x, m.y); if (!m.k.dichos.W) { m.k.dichos.W = 1; j4Radio([['The W turns neutrons into protons. | A neutron star is mostly neutrons, so it bites.', 'varela']]); } return true; },
  // al agujero negro no le hace nada ningún arma. Nada sale de él y lo que cae dentro solo lo hace más pesado. El disco que lo rodea sí
  inmune(m, f) { const k = m.k || (m.par && m.par.k); return k && !m.gemela && (k.st === 'nova' || k.st === 'colapsa' && k.negro) ? { k: 'knBH', rot: 'IMMUNE', porque: 'What falls in only makes it heavier', radio: 'Your shots fall in and only feed it. | Aim at the glowing disk.', quien: 'varela', z: 1.6, R: 2.2 } : null; },
  dibuja(m, S, pon) { knDibuja(m, S, pon); },
  mundoD(m, S, pon, dtR) { knMundoD(m, S, pon, dtR); jmPintaInmune(S); },
  barra(m, B) { return knBarra(m, B); },
  botNo(m) { return m.gemela ? false : m.k && (m.k.st === 'nova' || m.k.st === 'funde' || m.k.st === 'colapsa'); },
  botArma(m, d, alG) { return d < 3.6 ? 1 : 0; },
  botMueve(m, J, huye, huyeRecta, E, pol) { return knBot(m, J, huye, huyeRecta, E, pol); },
};
function knPon(m) { const k = m.k, a = knEstrella(k, 0), b = knEstrella(k, 1); m.x = a[0]; m.y = a[1]; if (m.par) { m.par.x = b[0]; m.par.y = b[1]; m.par.oculto9 = false; } }
// ---------- fase 1. La espiral ----------
function knEspiral(m, dt, u) {
  const k = m.k, J = G.J, t = G.t, p1 = clamp((1 - u) / 0.4, 0, 1);
  const aObj = KN_A0 - 11.5 * Math.pow(p1, 0.85); k.a += (aObj - k.a) * Math.min(1, dt * 1.5);      // cada golpe es energía que se lleva la onda: se acercan
  k.w = 0.55 * Math.pow(KN_A0 / k.a, 1.5); const ph0 = k.ph; k.ph += k.w * dt; knPon(m);
  k.hist.push([t, k.a, k.ph]); while (k.hist.length && t - k.hist[0][0] > 3.2) k.hist.shift();
  // la onda: sale al cruzar media vuelta, si ya toca. Su eje es la línea de las dos estrellas en ese instante
  if (t >= k.sigOnda && Math.floor(ph0 / Math.PI) !== Math.floor(k.ph / Math.PI)) { k.ondas.push({ t0: t + 1.0, phi: k.ph + k.w * 1.0, A: 1, no: false }); k.sigOnda = t + 3.6 - 1.4 * p1; SON.carga(1.0, KN_C[0], KN_C[1]); }
  // las colas de marea: cada estrella suelta un trozo de corteza que cae donde vas
  if (t >= k.sigTrozo) { const i = k.trozos.length % 2, s = knEstrella(k, i), lx = J.x + J.vx * 0.6 + ent(-1.2, 1.2), ly = J.y + J.vy * 0.6 + ent(-1, 1), q = m9Lejos(lx, ly);
    k.trozos.push({ x0: s[0], y0: s[1], x1: q[0], y1: q[1], t0: t, dur: 1.15, r: 2.3, hecho: false, sem: azar() * 9 }); k.sigTrozo = t + 3.4 - 1.5 * p1; SON.silbido(s[0], s[1]); }
  for (const q of k.trozos) if (!q.hecho && t - q.t0 >= q.dur) { q.hecho = t; j4Golpe(q.x1, q.y1, 0.8, [0.6, 0.8, 1]); SON.choque(q.x1, q.y1); if (Math.hypot(J.x - q.x1, J.y - q.y1) < q.r) danaJugador(18, q.x1, q.y1, [0.6, 0.8, 1], 'kn_trozo'); }
  k.trozos = k.trozos.filter(q => !q.hecho || t - q.hecho < 0.6);
  for (const o of [m, m.par]) if (Math.hypot(J.x - o.x, J.y - o.y) < 1.6) danaJugador(12, o.x, o.y, [0.6, 0.8, 1], 'kn_toca');      // tocarlas quema
  if (u <= 0.6) { k.st = 'funde'; k.tf = 0; m.arm = 0; k.a0 = k.a; k.trozos.length = 0; SON.hazCarga(1.2, KN_C[0], KN_C[1]); }
}
// ---------- la fusión: caen la una sobre la otra, destello, la onda más fuerte y 1,7 s después los rayos gamma ----------
function knFunde(m, dt) {
  const k = m.k, t = G.t; k.tf += dt; const q = clamp(k.tf / 1.0, 0, 1);
  if (k.tf < 1.0) { k.a = k.a0 * Math.pow(1 - q, 0.7) + 0.2; k.w = 0.55 * Math.pow(KN_A0 / Math.max(1.4, k.a), 1.5); k.ph += k.w * dt; knPon(m); k.hist.push([t, k.a, k.ph]); while (k.hist.length && t - k.hist[0][0] > 3.2) k.hist.shift(); return; }
  if (!k.fundida) { k.fundida = t; m.x = KN_C[0]; m.y = KN_C[1]; m.par.oculto9 = true; m.par.x = KN_C[0]; m.par.y = KN_C[1]; G.parada = 0.16; G.destello = 1; tiembla(14); SON.choque(KN_C[0], KN_C[1]); SON.gamma(KN_C[0], KN_C[1]);
    for (let i = 0; i < 3; i++) k.ondas.push({ t0: t + i * 0.12, phi: k.ph, A: 1.6, no: i > 0, gorda: true }); j4Restos(KN_C[0], KN_C[1], 1.2, 60, BLANCO, [0.6, 0.8, 1], 4, 16, 9, 1.6, 2);
    m9PonFase(m, 2, 'MERGER', 'Kilonova. The two stars are one'); j4Radio([['They touched. LIGO heard this in 2017. | The gamma rays came 1.7 seconds later.', 'varela']]); }
  if (k.tf >= 2.7 && !k.jet) { k.jet = { ang: Math.atan2(G.J.y - KN_C[1], G.J.x - KN_C[0]) + Math.PI / 2, dir: azar() < 0.5 ? 1 : -1, w: 0.42, pausa: t + 1.1, sig: t + 8 }; k.sigEy = t + 3.5; G.destello = 0.8; tiembla(8); SON.hazOn(1.5, KN_C[0], KN_C[1]);
    m9Rotulo('GAMMA RAY BURST', '+1.7 s. GRB 170817A'); j4Radio([['Two jets of gamma rays and they turn. | Keep ahead of them. Hit the core between sweeps.', 'souto']]); }
  if (k.tf >= 3.4) { k.st = 'grb'; m.arm = 1; }
}
// ---------- fase 2. Los chorros gamma barren la sala y la estrella nueva escupe materia ----------
const knJetAb = 0.15;
function knGRB(m, dt, u) {
  const k = m.k, J = G.J, t = G.t, j = k.jet, p2 = clamp((0.6 - u) / 0.3, 0, 1); m.x = KN_C[0]; m.y = KN_C[1];
  if (t >= j.pausa) j.ang += j.dir * (j.w + 0.18 * p2) * dt;
  if (t >= j.sig) { j.pausa = t + 1.2; j.dir = -j.dir; j.sig = t + ent(6.5, 9) - 2 * p2; j.giro = t; SON.carga(1.1, KN_C[0], KN_C[1]); }
  if (t >= j.pausa) { const dx = J.x - KN_C[0], dy = J.y - KN_C[1], d = Math.hypot(dx, dy), aj = Math.atan2(dy, dx);      // el chorro quema en su cuña
    for (const s of [0, Math.PI]) if (d > 1.6 && d < KN_RJ && Math.abs(j4Ang(aj - j.ang - s)) < knJetAb + 0.5 / Math.max(d, 1)) { if (danaJugador(22, KN_C[0], KN_C[1], [0.75, 0.9, 1], 'kn_chorro')) { j4Golpe(J.x, J.y, 0.5, [0.75, 0.9, 1]); } } }
  knEy(m, dt, 5.2 - 1.4 * p2);
  if (Math.hypot(J.x - m.x, J.y - m.y) < 2.3) danaJugador(20, m.x, m.y, [0.8, 0.85, 1], 'kn_toca');
  if (u <= 0.3) { k.st = 'colapsa'; k.tf = 0; m.arm = 0; k.ey.length = 0; SON.hazCarga(1.6, KN_C[0], KN_C[1]); }
}
// la materia caliente que sale en anillo con tres huecos. En la fase 2 la escupe la estrella nueva, en la 3 el viento del disco
function knEy(m, dt, cada) { const k = m.k, J = G.J, t = G.t;
  if (t >= k.sigEy) { const n = 12, hueco = Math.floor(azar() * n), hueco2 = (hueco + 6) % n; for (let i = 0; i < n; i++) { if (i === hueco || i === (hueco + 1) % n || i === hueco2) continue; const a = i / n * 6.283 + t; k.ey.push({ x: KN_C[0], y: KN_C[1], vx: Math.cos(a) * 5.5, vy: Math.sin(a) * 5.5, t0: t, hecho: false }); }
    k.sigEy = t + cada; SON.decae(KN_C[0], KN_C[1]); tiembla(3); }
  for (const e of k.ey) { e.x += e.vx * dt; e.y += e.vy * dt; if (!e.hecho && Math.hypot(J.x - e.x, J.y - e.y) < 0.8) { e.hecho = true; danaJugador(8, e.x, e.y, [1, 0.5, 0.25], 'kn_eyecta'); } }
  k.ey = k.ey.filter(e => !e.hecho && Math.abs(e.x) < LIM.x + 1 && Math.abs(e.y) < LIM.y1 + 1); }
// ---------- el disco de acreción de la fase 3 ----------
const KN_DR = 4.4;
function knDiscoNace(m) { for (const o of G.mon) if (o.t === 'knDisco') o.muerto = true; const e = G.estres; G.estres = true;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, q = engendra('knDisco', KN_C[0] + Math.cos(a) * KN_DR, KN_C[1] + Math.sin(a) * KN_DR * 0.82); Object.assign(q, { est: 'vive', ang: a, jefe9: true, de9: m.id, hpAnt: q.hp, z: 1 }); } G.estres = e; }
M9.knDisco = { frame0: 'kn_nuc3_m0',
  paso(m, dt) { const B = G.jefe, P = B && B.m, t = G.t, J = G.J; if (!P || P.t !== 'jefeKilonova') { m.muerto = true; return; }
    if (m.sorbe) { m.hp = m.hpAnt = 1e6; return; }
    const d = (m.hpAnt || m.hp) - m.hp; if (d > 0 && P.e9 === 'vive') { P.hp -= d; P.golpe = 0.06; m.tG = t; } m.hp = m.hpAnt = 1e6;
    const w = 0.55 * Math.pow(KN_DR / 4.4, -1.5); m.ang += w * dt; const r = KN_DR + 0.3 * Math.sin(t * 1.3 + m.id); m.x = KN_C[0] + Math.cos(m.ang) * r; m.y = KN_C[1] + Math.sin(m.ang) * r * 0.82; m.esp = false;
    if (Math.hypot(J.x - m.x, J.y - m.y) < 1.4) danaJugador(10, m.x, m.y, [1, 0.6, 0.3], 'kn_disco'); },
  mata() { return true; },
  W(m) { return !m.sorbe; },
  transforma(m) { const B = G.jefe, P = B && B.m; if (P && P.e9 === 'vive') { P.hp -= B.hpMax * 0.02; P.golpe = 0.06; } m.tCambio = G.t; texto(m.x, m.y + 2.4, 'n → p e⁻ ν̄. Beta decay heats the disk', VIOL); SON.cambia(m.x, m.y); return true; },
  dibuja(m, S, pon) { knDibujaDisco(m, S); },
  botNo(m) { return !!m.sorbe; }, botArma(m, d, alG) { return d < alG + 0.4 ? 1 : 0; } };
function knDibujaDisco(m, S) { const t = G.t, c = S(pies(m.x, m.y, 1)), g = S(pies(m.x, m.y)), gk = m.tG && t - m.tG < 0.12 ? 1 : 0, late = 0.85 + 0.15 * Math.sin(t * 17 + m.id), sorbe = m.sorbe ? clamp(1 - (t - m.sorbe) / 2.4, 0, 1) : 1;
  for (let i = 1; i <= 7; i++) { const a = m.ang - i * 0.09, q = S(pies(KN_C[0] + Math.cos(a) * KN_DR, KN_C[1] + Math.sin(a) * KN_DR * 0.82, 1)); PIN.mancha(q[0], q[1], 30 - 3 * i, 24 - 2.5 * i, [1, 0.55, 0.2], (0.45 - 0.05 * i) * sorbe, 1.5); }      // la cola del grumo en su órbita
  PIN.sombra(g[0], g[1], 26, 10, 0.4 * sorbe); PIN.mancha(g[0], g[1], 50, 20, [1, 0.5, 0.2], 0.35 * sorbe, 1.6);
  PIN.disco(c[0], c[1], 21 * sorbe, [0.12, 0.03, 0.02], 0.8 * sorbe); PIN.mancha(c[0], c[1], 46 * late * sorbe, 40 * late * sorbe, [1, 0.5, 0.18], 0.75 * sorbe, 1.7); PIN.mancha(c[0], c[1], 22 * sorbe, 19 * sorbe, [1, 0.85, 0.5], sorbe, 1.3); PIN.mancha(c[0], c[1], 9 * sorbe, 8 * sorbe, BLANCO, sorbe, 1.1);
  PIN.anillo(c[0], c[1], 20 * sorbe, 2, mezcla([1, 0.7, 0.4], BLANCO, 0.4), 0.8 * sorbe); if (gk) PIN.mancha(c[0], c[1], 40, 36, BLANCO, 0.7, 1.3);
  for (let i = 0; i < 3; i++) { const u = ((t * 1.4 + i / 3 + m.id * 0.13) % 1), a = m.ang + 2.2 + u * 1.4, rr = KN_DR * (1 - 0.75 * u), q = S(pies(KN_C[0] + Math.cos(a) * rr, KN_C[1] + Math.sin(a) * rr * 0.82, 1)); PIN.mancha(q[0], q[1], 12 * (1 - u) + 3, 10 * (1 - u) + 3, [1, 0.7, 0.35], 0.6 * (1 - u) * sorbe, 1.4); }      // materia que cae en espiral hacia el horizonte
  foco(c[0] + CX, c[1] + CY, 90, [1, 0.55, 0.25], 1.8 * late * sorbe, 0.7 * sorbe); }
// ---------- el colapso: la estrella no aguanta su masa y se hunde en un agujero negro. La nube sale ----------
function knColapsa(m, dt) {
  const k = m.k, t = G.t; k.tf += dt;
  if (k.tf >= 1.3 && !k.negro) { k.negro = t; G.parada = 0.14; G.destello = 1; tiembla(12); SON.choque(KN_C[0], KN_C[1]); k.jet = null; m9PonFase(m, 3, 'KILONOVA', 'The cloud forges gold, platinum and strontium');
    j4Radio([['It collapsed into a black hole. Nothing comes out. | Its hot disk is still outside. Hit that.', 'varela']]); j4Restos(KN_C[0], KN_C[1], 1, 50, [1, 0.8, 0.5], [1, 0.3, 0.1], 3, 12, 8, 1.4, 2); }
  if (k.negro) k.nube = Math.min(1, (t - k.negro) / 2.2);
  if (k.tf >= 2.6) { k.st = 'nova'; k.sigNuc = t + 2.5; k.sigEy = t + 4; k.t3 = t; m.arm = 1; knDiscoNace(m); }
}
// ---------- fase 3. La nube y el proceso r ----------
function knNova(m, dt) {
  const k = m.k, J = G.J, t = G.t; k.nube = Math.min(1, k.nube + dt * 0.5); m.x = KN_C[0]; m.y = KN_C[1]; m.arm = 1; knEy(m, dt, 7.5);
  const dx = KN_C[0] - J.x, dy = KN_C[1] - J.y, d = Math.hypot(dx, dy) || 1;
  if (d < 13 && J.dash <= 0) { const tira = 1.5 * (1 - d / 13) + 0.35; J.x += dx / d * tira * dt; J.y += dy / d * tira * dt; }      // la gravedad del agujero tira de ti
  if (d < 1.9) { if (danaJugador(20, KN_C[0], KN_C[1], [1, 0.6, 0.3], 'kn_agujero')) { J.vx -= dx / d * 18; J.vy -= dy / d * 18; } }
  const vivos = G.mon.filter(o => o.t === 'nucleoR' && !o.muerto).length;
  if (t >= k.sigNuc && vivos < 3) { const a = azar() * 6.283, r = ent(6, 11), q = m9Lejos(KN_C[0] + Math.cos(a) * r, KN_C[1] + Math.sin(a) * r * 0.8); if (Math.hypot(q[0] - J.x, q[1] - J.y) > 4) { const e = G.estres; G.estres = true; const n = engendra('nucleoR', q[0], q[1], { x: KN_C[0] + Math.cos(a) * 2, y: KN_C[1] + Math.sin(a) * 1.6 }); G.estres = e; n.A = 56; n.de9 = m.id; } k.sigNuc = t + 4.2; }
  if (m.hp <= 0) { m.hp = 0; m9Muere(m, 4.6); k.tm = 0; for (const o of G.mon) if ((o.t === 'nucleoR' || o.t === 'knDisco') && !o.muerto) { o.sorbe = t; } SON.hazCarga(2, KN_C[0], KN_C[1]); }
}
// la muerte: el agujero se traga la nube en espiral, se cierra y la sala vuelve con un parpadeo
function knMuerePaso(m, dt) {
  const k = m.k, t = G.t; k.tm = (k.tm || 0) + dt; k.nube = Math.max(0, 1 - k.tm / 2.4);
  for (const o of G.mon) if ((o.t === 'nucleoR' || o.t === 'knDisco') && !o.muerto) { const dx = KN_C[0] - o.x, dy = KN_C[1] - o.y, d = Math.hypot(dx, dy) || 1; o.x += (dx / d * 7 - dy / d * 5) * dt; o.y += (dy / d * 7 + dx / d * 5) * dt; if (d < 1) { o.muerto = true; mide('nucleoR'); } }
  if (k.tm >= 2.4 && !k.cierra) { k.cierra = t; G.parada = 0.2; G.destello = 1; tiembla(16); SON.choque(KN_C[0], KN_C[1]); SON.hito(); m9Rotulo('GOLD FORGED', 'Heavy elements for a thousand Earths'); }
  if (k.tm >= 3.2 && !k.dicho) { k.dicho = 1; m9Radio('A hundred and thirty million light years away. | Gold like the gold in a ring is made like this.', 'varela'); }
  if (k.tm >= m.durMuere) { const S9 = m9S(); (S9.fin = S9.fin || []).push({ t: 'jefeKilonova', t0: t }); m9Cierra(m, 'Kilonova over. The hole went dark'); }
}
// la onda gravitatoria: anillo a la velocidad de la luz. Pega y empuja solo en sus cuatro lóbulos (polarización más). En los nodos, en diagonal, no hace nada
function knOndas(m, dt) {
  const k = m.k, J = G.J, t = G.t;
  for (const o of k.ondas) { if (t < o.t0) continue; const rr = (t - o.t0) * KN_VGW, dx = J.x - KN_C[0], dy = (J.y - KN_C[1]) / 0.82, d = Math.hypot(dx, dy);
    if (!o.no && Math.abs(d - rr) < 1.1 && d < 28) { const lob = Math.abs(Math.cos(2 * (Math.atan2(dy, dx) - o.phi))); if (lob > 0.6) { o.no = true; if (danaJugador(o.gorda ? 14 : 11, KN_C[0], KN_C[1], [0.8, 0.65, 1], 'kn_onda')) { const s = Math.cos(2 * (Math.atan2(dy, dx) - o.phi)) > 0 ? 1 : -1; J.vx += dx / (d || 1) * 10 * s; J.vy += dy / (d || 1) * 10 * s; } } }
    for (const s of G.tiros) { const sx = s.x - KN_C[0], sy = (s.y - KN_C[1]) / 0.82, sd = Math.hypot(sx, sy); if (Math.abs(sd - rr) < 1.2) { const tw = 2.2 * dt * Math.cos(2 * (Math.atan2(sy, sx) - o.phi)), c = Math.cos(tw), sn = Math.sin(tw), vx = s.vx * c - s.vy * sn; s.vy = s.vx * sn + s.vy * c; s.vx = vx; } } }      // donde pasa la onda tus disparos se tuercen
  k.ondas = k.ondas.filter(o => (t - o.t0) * KN_VGW < 40);
  if (k.ondas.length && !k.dichos.onda && t > k.ondas[0].t0 - 0.9) { k.dichos.onda = 1; j4Radio([['Each orbit shakes space itself. | The ring only bites on four sides. Stand where it is dark.', 'souto']]); }
}
// ---------- los núcleos del proceso r ----------
M9.nucleoR = { frame0: 'kn_nuc0_m0',
  paso(m, dt, d, ux, uy) {
    const t = G.t, J = G.J; if (m.A === undefined) m.A = 56; const e0 = knEtapa(m.A);
    if (m.sorbe) return;
    m.A += dt * (m.est === 'ataca' ? 2 : 8.5) * (m.A >= 195 && m.A < 197 ? 0.25 : 1);      // captura neutrones sin parar: el número másico sube
    const e1 = knEtapa(m.A); if (e1 !== e0) knSube(m, e1);
    if (m.A >= 250 && !m.fis) { m.fis = t; m.est = 'vive'; SON.carga(0.8, m.x, m.y); }
    if (m.fis) { if (t - m.fis >= 0.85) knFision(m); return; }
    const N = KN_NUC[knEtapa(m.A)], vel = TIPOS.nucleoR.vel * (1.25 - 0.2 * knEtapa(m.A));
    if (m.est === 'ataca') { m.q += dt / 0.75; if (m.q >= 1 && !m.hecho) { m.hecho = true; const n = knEtapa(m.A) === 3 ? 3 : 1; for (let i = 0; i < n; i++) { const a = m.aa + (i - (n - 1) / 2) * 0.32; m9Bala({ x: m.x, y: m.y, vx: Math.cos(a) * 15, vy: Math.sin(a) * 15, dur: 1.2, r: 0.75, dano: 9 + 2 * knEtapa(m.A), col: [0.35, 0.6, 1], fuente: 'nucleoR', kn: true }); } texto(m.x, m.y + 2, 'β⁻', [0.5, 0.75, 1]); SON.rayo(m.x, m.y); j4Restos(m.x, m.y, 0.8, 8, BLANCO, [0.35, 0.6, 1], 3, 7, 4, 0.5, 1); }
      if (m.q >= 1.3) { m.est = 'vive'; m.q = 0; m.cd = ent(2.2, 3.2); } return; }
    const want = 6; let vx = ux * (d - want), vy = uy * (d - want); const l = Math.hypot(vx, vy) || 1; vx = vx / l * Math.min(vel, Math.abs(d - want) * 1.2); vy = vy / l * Math.min(vel, Math.abs(d - want) * 1.2);
    const lat = m.id % 2 ? 1 : -1; m.x += (vx - uy * lat * 0.9) * dt; m.y += (vy + ux * lat * 0.9) * dt; m.z = 0.9 + 0.15 * Math.sin(t * 3 + m.id); m.dist = (m.dist || 0) + vel * dt;
    if (m.cd <= 0 && d < 13) { m.est = 'ataca'; m.q = 0; m.hecho = false; m.aa = Math.atan2(J.y + J.vy * 0.25 - m.y, J.x + J.vx * 0.25 - m.x); SON.carga(0.75, m.x, m.y); }
  },
  mata(m, fuerza) { const N = KN_NUC[knEtapa(m.A || 56)], B = G.jefe, b = B && B.m && B.m.t === 'jefeKilonova' ? B.m : null; texto(m.x, m.y + 2.4, N.s + ' ' + Math.round(m.A || 56) + ' breaks apart', N.col); j4Golpe(m.x, m.y, 0.55, N.col); return false; },
  W(m) { return !m.fis; },
  transforma(m) { const e = knEtapa(m.A || 56), t = G.t; m.tCambio = t; SON.cambia(m.x, m.y); evento(2, '*');
    if (e === 2) { m.A = 197; knSube(m, 3); texto(m.x, m.y + 2.6, 'β⁻. Pt → Au', AMAR); const B = G.jefe; if (B && B.m && B.m.k && !B.m.k.dichos.oro) { B.m.k.dichos.oro = 1; j4Radio([['Beta decay. A neutron became a proton. | Your W just turned platinum into gold.', 'varela']]); } }
    else { m.A += 6; texto(m.x, m.y + 2.6, 'β⁻. Z + 1', VIOL); } return true; },
  dibuja(m, S, pon) { knDibujaNuc(m, S, pon); },
};
function knSube(m, e) { knForja(e); const N = KN_NUC[e], k0 = TIPOS.nucleoR.hp * (G.nivJefeVida || 1), frac = m.hp / (k0 * KN_NUC[Math.max(0, e - 1)].hp); m.hp = Math.max(m.hp, k0 * N.hp * clamp(frac, 0.3, 1)); m.tCambio = G.t;
  texto(m.x, m.y + 2.6, N.s + ' ' + N.a, N.col); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.9, r0: 6, r1: 50, dur: 0.4, col: N.col, gr: 2 }); SON.decae(m.x, m.y); }
function knFision(m) {      // demasiado pesado: se parte en dos y el ciclo vuelve a empezar (fisión del proceso r)
  const J = G.J, t = G.t; m.muerto = true; mide('nucleoR'); j4Golpe(m.x, m.y, 0.9, [1, 0.6, 0.3]); texto(m.x, m.y + 2.6, 'fission', NARANJA); SON.choque(m.x, m.y);
  if (Math.hypot(J.x - m.x, J.y - m.y) < 2.8) danaJugador(15, m.x, m.y, [1, 0.6, 0.3], 'nucleoR');
  const B = G.jefe; if (B && B.m && B.m.k && !B.m.k.dichos.fis) { B.m.k.dichos.fis = 1; j4Radio([['Too heavy, so it split in two. | The r process cycles like that. Break them before.', 'souto']]); }
  for (const s of [-1, 1]) { const a = azar() * 3 + s, q = m9Lejos(m.x + Math.cos(a) * 2.5 * s, m.y + Math.sin(a) * 2 * s); const e = G.estres; G.estres = true; const n = engendra('nucleoR', q[0], q[1], { x: m.x, y: m.y }); G.estres = e; n.A = 100; n.hp = TIPOS.nucleoR.hp * KN_NUC[1].hp * (G.nivJefeVida || 1) * 0.7; n.cd = 1.5; }
}
// ---------- pintar ----------
const KN_AZUL = [0.62, 0.8, 1], KN_LILA = [0.8, 0.66, 1];
function knDibuja(m, S, pon) {
  const t = G.t, k = m.k || (m.par && m.par.k); if (!k || m.oculto9) return; if (m.gemela && (!m.par || m.par.e9 === 'muere')) return;
  const P = m.gemela ? m.par : m;
  if (k.st === 'espiral' || k.st === 'funde' && !k.fundida || P.e9 === 'entra') {      // una estrella de neutrones: bola blanca azulada que gira, con dos polos que barren
    const ent = P.e9 === 'entra' ? m9Suave(P.jt / 1.2) : 1, f = 'kn_estrella_m' + (Math.floor(t * 10 + (m.gemela ? 2 : 0)) % 4), cerca = clamp((9 - k.a) / 7, 0, 1);
    if (M.frames[f]) m9Spr(pon, m, f, { z: 1.1, ex: ent * (1 + 0.15 * cerca * (m.gemela ? 1 : -1) * Math.sin(t * 9)), ey: ent, refl: true, tinte: m.golpe > 0 ? null : [0.75, 0.88, 1, 0.12 + 0.2 * cerca] });
    return; }
  if (m.gemela) return;
  if (k.st === 'grb' || k.st === 'funde' || k.st === 'colapsa' && !k.negro) {      // la estrella de neutrones nueva, achatada de tanto girar
    const enc = k.st === 'colapsa' ? 1 - 0.7 * m9Suave(k.tf / 1.3) : 1, f = 'kn_resto_m' + (Math.floor(t * 12) % 2);
    if (M.frames[f]) m9Spr(pon, m, f, { z: 1.0, ex: enc * (1 + 0.04 * Math.sin(t * 30)), ey: enc, refl: true, tinte: k.st === 'colapsa' ? [1, 1, 1, 0.5 * k.tf / 1.3] : null }); }
}
function knDibujaNuc(m, S, pon) {
  const t = G.t, e = knEtapa(m.A || 56), N = KN_NUC[e], f = 'kn_nuc' + e + '_m' + (Math.floor(t * 4 + m.id) % 2), fis = m.fis ? clamp((t - m.fis) / 0.85, 0, 1) : 0, sw = 1.45 + 0.15 * e + 0.3 * fis * (0.5 + 0.5 * Math.sin(t * 40));
  const c = S(pies(m.x, m.y, (m.z || 0.9) + 0.7)), g = S(pies(m.x, m.y));
  PIN.mancha(c[0], c[1], 34 * sw, 34 * sw, N.col, 0.35, 1.8); PIN.mancha(g[0], g[1], 26, 12, N.col, 0.35, 1.5); foco(c[0] + CX, c[1] + CY, 46, N.col, 1.1, 0.5);
  if (M.frames[f]) m9Spr(pon, m, f, { z: m.z || 0.9, ex: sw, ey: sw, refl: false, tinte: fis ? [1, 0.45, 0.2, 0.5 * fis] : null });
  else { PIN.disco(c[0], c[1], 9 * sw, N.col, 0.9); PIN.mancha(c[0], c[1], 6, 6, BLANCO, 0.9, 1.2); }
  for (let i = 0; i < 3; i++) { const u = ((t * 0.9 + i / 3 + m.id * 0.17) % 1), a = i * 2.1 + m.id, r = 3.2 * (1 - u), p = S(pies(m.x + Math.cos(a + u * 2) * r, m.y + Math.sin(a + u * 2) * r * 0.8, (m.z || 0.9) + 0.7)); PIN.punto(p[0] - 1, p[1] - 1, [0.7, 0.8, 1], 0.9 * (1 - u * 0.4), 3); PIN.mancha(p[0], p[1], 6, 6, [0.5, 0.7, 1], 0.5, 1.4); }      // los neutrones que va capturando
  ktxMundo(N.s + ' ' + Math.round(m.A || 56), c[0], c[1] - 46, 0.85);
  if (m.est === 'ataca') { const k2 = clamp(m.q, 0, 1), o = S(pies(m.x, m.y)); PIN.mancha(c[0], c[1], 14 + 24 * k2, 14 + 24 * k2, [0.4, 0.65, 1], 0.4 + 0.5 * k2, 1.5);
    const n = e === 3 ? 3 : 1; for (let i = 0; i < n; i++) { const a = m.aa + (i - (n - 1) / 2) * 0.32; j4Cuna(S, m.x, m.y, a, 0.09, 0.8, 4 + 9 * k2, [0.4, 0.65, 1], (0.5 + 0.6 * k2) * m9Fin(k2), 0); } }
  if (fis) { PIN.anillo(g[0], g[1], 2.8 * M.PXM, 3, NARANJA, 0.4 + 0.5 * fis * (0.5 + 0.5 * Math.sin(t * 30)), true); PIN.mancha(g[0], g[1], 2.8 * M.PXM, 2.2 * M.PXM, NARANJA, 0.18 * fis, 1.2); }
}
// las balas β⁻ de los núcleos, con cuerpo: las pinta m9DibujaMundo como cualquier bala, aquí se les pone volumen encima
function knBalas(S) { for (const b of m9S().b) if (b.kn && !b.fin2) j4Bola(S, b.x, b.y, 0.9, 0.42, b.col, 1, 0.8 + 0.2 * Math.sin(G.t * 30)); }
function knMundoD(m, S, pon, dtR) {
  const k = m.k, t = G.t; if (!k) return; const c = S(pies(KN_C[0], KN_C[1])), ent = m.e9 === 'entra' ? m9Suave(m.jt / 1.4) : 1, nube = k.nube || 0;
  // la sala de control a oscuras y el cielo de la simulación
  const osc = (m.e9 === 'muere' ? Math.max(0, 1 - Math.max(0, k.tm - 2.6) / 1.2) : 1) * ent;
  if (osc > 0) { for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) PIN.sombra(c[0] + (i - 2.5) * 210, c[1] + (j - 1.5) * 170, 240, 200, 0.62 * osc); PIN.mancha(c[0] - 120, c[1] - 40, 360, 220, [0.25, 0.2, 0.6], 0.1 * osc, 1.3); PIN.mancha(c[0] + 200, c[1] + 60, 300, 180, [0.15, 0.3, 0.6], 0.08 * osc, 1.3);
    for (let i = 0; i < 110; i++) { const x = (h1(i, 3) - 0.5) * 60, y = (h1(i, 4) - 0.5) * 32, p = S(pies(x, y)), b = 0.5 + 0.5 * Math.sin(t * (1 + h1(i, 5) * 3) + i), cc = h1(i, 6) > 0.85 ? [1, 0.9, 0.7] : h1(i, 6) > 0.7 ? [0.7, 0.8, 1] : BLANCO; PIN.mancha(p[0], p[1], 2 + 3 * h1(i, 7), 2 + 3 * h1(i, 7), cc, osc * b * 0.9, 1); } }
  // la rejilla del espacio tiempo: puntos que la onda estira y encoge en cruz
  if (osc > 0) { const desp = (x, y) => { let dr = 0; const dx = x - KN_C[0], dy = (y - KN_C[1]) / 0.82, r = Math.hypot(dx, dy) || 1, th = Math.atan2(dy, dx); for (const o of k.ondas) { const rr = (t - o.t0) * KN_VGW; if (rr <= 0) continue; dr += o.A * 0.7 * Math.exp(-Math.pow((r - rr) / 1.6, 2)) * Math.cos(2 * (th - o.phi)) * Math.min(1, 9 / r); } return [x + dx / r * dr, y + dy / r * dr * 0.82, Math.abs(dr)]; };
    for (let gx = -26; gx <= 26; gx += 2.6) for (let gy = -13; gy <= 13; gy += 2.6) { const q = desp(gx, gy), p = S(pies(q[0], q[1])); PIN.punto(p[0], p[1], q[2] > 0.15 ? [0.85, 0.75, 1] : [0.4, 0.55, 0.95], (0.3 + Math.min(0.7, q[2])) * osc, q[2] > 0.25 ? 2 : 1); } }
  // las ondas: aviso de los cuatro lóbulos un segundo antes y el anillo con cuerpo
  for (const o of k.ondas) { const rr = (t - o.t0) * KN_VGW;
    if (rr < 0) { const q = clamp(1 + (t - o.t0) / 1.0, 0, 1), late = 0.6 + 0.4 * Math.sin(t * 26); for (let i = 0; i < 4; i++) { j4Cuna(S, KN_C[0], KN_C[1], o.phi + i * Math.PI / 2, 0.46, 1.5, 7 + 20 * q, [0.75, 0.5, 1], (0.5 + 0.6 * q) * late, 0); j4Cuna(S, KN_C[0], KN_C[1], o.phi + i * Math.PI / 2, 0.2, 1.5, 6 + 18 * q, [0.9, 0.8, 1], (0.3 + 0.4 * q) * late, 0); }
      for (let i = 0; i < 4; i++) { const a = o.phi + Math.PI / 4 + i * Math.PI / 2, p = S(pies(KN_C[0] + Math.cos(a) * 7, KN_C[1] + Math.sin(a) * 7 * 0.82)); PIN.anillo(p[0], p[1], 7, 1.5, [0.5, 1, 0.7], 0.5 * q, true); }
      PIN.anillo(c[0], c[1], (1 - q) * 120 + 16, 2, KN_LILA, 0.6 * q); continue; }
    const fade = Math.max(0, 1 - rr / 34) * (o.A > 1 ? 1.3 : 1); if (fade <= 0) continue; let prev = null;
    for (let i = 0; i <= 72; i++) { const th = i / 72 * 6.2832, lob = Math.pow(Math.abs(Math.cos(2 * (th - o.phi))), 2), p = S(pies(KN_C[0] + Math.cos(th) * rr, KN_C[1] + Math.sin(th) * rr * 0.82));
      if (prev) { const f1 = Math.min(1, fade); PIN.linea(prev[0], prev[1], p[0], p[1], 3 + 16 * lob * f1, KN_LILA, (0.08 + 0.3 * lob) * f1, 2); PIN.linea(prev[0], prev[1], p[0], p[1], 1.5 + 6 * lob * f1, mezcla(KN_LILA, BLANCO, lob), (0.15 + 0.85 * lob) * f1, 3); } prev = p;
      if (i % 3 === 0 && lob > 0.55) { PIN.mancha(p[0], p[1], (26 + 30 * lob) * fade, (20 + 24 * lob) * fade, KN_LILA, 0.35 * lob * fade, 1.5); if (i % 9 === 0) foco(p[0] + CX, p[1] + CY, 60, KN_LILA, 1.1 * fade, 0.4); } }
    for (let i = 0; i < 2; i++) { const th = o.phi + i * Math.PI, p = S(pies(KN_C[0] + Math.cos(th) * rr, KN_C[1] + Math.sin(th) * rr * 0.82)); if (rr > 2 && rr < 26) PIN.lente(p[0], p[1], 40 * fade + 12, 7 * fade); } }
  // las dos estrellas: halo, luz, estela y el puente de materia cuando se rozan
  if ((k.st === 'espiral' || k.st === 'funde' && !k.fundida) && m.par) { const cerca = clamp((9 - k.a) / 7, 0, 1);
    for (const o of [m, m.par]) { const p = S(pies(o.x, o.y, 1.1)), g = S(pies(o.x, o.y)); PIN.mancha(p[0], p[1], 70 + 30 * cerca, 70 + 30 * cerca, KN_AZUL, 0.35 * ent, 1.8); PIN.mancha(g[0], g[1], 46, 18, KN_AZUL, 0.4 * ent, 1.5); foco(p[0] + CX, p[1] + CY, 120, KN_AZUL, 1.8 * ent, 0.9 * ent);
      if (!M.frames['kn_estrella_m0']) { PIN.disco(p[0], p[1], 20, [0.85, 0.92, 1], ent); PIN.mancha(p[0], p[1], 14, 14, BLANCO, ent, 1.2); }
      for (let i = 1; i < 14; i++) { const a = k.ph + (o === m ? 0 : Math.PI) - i * 0.07 * Math.min(2.5, k.w), r = knEstrella(k, 0, k.a + i * 0.05); const q = S(pies(KN_C[0] + Math.cos(a) * k.a / 2, KN_C[1] + Math.sin(a) * k.a / 2 * 0.82, 1.1)); PIN.mancha(q[0], q[1], 16 - i, 16 - i, KN_AZUL, 0.3 * (1 - i / 14) * ent, 1.4); }
      for (const s of [-1, 1]) { const a = t * 7 + (o === m ? 0 : 1.3); for (let i = 1; i <= 6; i++) { const r = i * 0.45, e = S(pies(o.x + Math.cos(a) * r * s, o.y + Math.sin(a) * r * 0.7 * s, 1.1 + 0.35 * r * s)); PIN.mancha(e[0], e[1], 5 + 3.5 * i, 5 + 3.5 * i, [0.7, 0.9, 1], 0.5 * ent * (1 - i / 7), 1.4); } } }      // los dos haces del púlsar, conos de luz que giran
    if (cerca > 0) { const a = S(pies(m.x, m.y, 1.1)), b = S(pies(m.par.x, m.par.y, 1.1)); PIN.linea(a[0], a[1], b[0], b[1], 6 + 10 * cerca, [0.8, 0.9, 1], 0.5 * cerca, 3); for (let i = 1; i < 6; i++) PIN.mancha(a[0] + (b[0] - a[0]) * i / 6, a[1] + (b[1] - a[1]) * i / 6, 18 * cerca, 14 * cerca, BLANCO, 0.4 * cerca, 1.4); } }
  // los trozos de corteza: su sombra en el suelo se cierra y caen con cola
  for (const q of k.trozos) { const u = clamp((t - q.t0) / q.dur, 0, 1), g = S(pies(q.x1, q.y1)), R = q.r * M.PXM;
    if (!q.hecho) { const late = 0.6 + 0.4 * Math.sin(t * 22); PIN.sombra(g[0], g[1], R * u, R * 0.85 * u, 0.5 * u); PIN.mancha(g[0], g[1], R, R * 0.85, [0.6, 0.8, 1], 0.22 * u * late, 1.2); PIN.anillo(g[0], g[1], R * (1.6 - 0.6 * u), 3, [0.7, 0.88, 1], (0.3 + 0.7 * u) * m9Fin(u), true); PIN.anillo(g[0], g[1], R * 0.35 * u, 2, BLANCO, 0.8 * u);
      const x = j4L(q.x0, q.x1, u), y = j4L(q.y0, q.y1, u), z = 1.1 + 7 * 4 * u * (1 - u) * (1 - u * 0.2); j4Bola(S, x, y, z, 0.55, [0.6, 0.8, 1], 1, 0.8 + 0.2 * Math.sin(t * 40));
      for (let i = 1; i < 8; i++) { const v = Math.max(0, u - i * 0.035), xx = j4L(q.x0, q.x1, v), yy = j4L(q.y0, q.y1, v), zz = 1.1 + 7 * 4 * v * (1 - v) * (1 - v * 0.2), p = S(pies(xx, yy, zz)); PIN.mancha(p[0], p[1], 14 - i, 14 - i, [0.6, 0.8, 1], 0.5 * (1 - i / 8), 1.4); } } }
  // fase 2: la estrella nueva, los chorros gamma con su aviso y la materia que escupe
  if (k.st === 'grb' || k.st === 'funde' && k.fundida || k.st === 'colapsa' && !k.negro) { const p = S(pies(KN_C[0], KN_C[1], 1)), enc = k.st === 'colapsa' ? 1 - 0.7 * m9Suave(k.tf / 1.3) : 1, fl = k.fundida && t - k.fundida < 0.6 ? 1 - (t - k.fundida) / 0.6 : 0;
    PIN.mancha(p[0], p[1], (110 + 400 * fl) * enc, (100 + 400 * fl) * enc, [0.85, 0.85, 1], 0.6 + 0.4 * fl, 1.7); PIN.mancha(p[0], p[1], 34 * enc, 30 * enc, BLANCO, 1, 1.2); foco(p[0] + CX, p[1] + CY, 260, [0.8, 0.85, 1], 2.4 * enc, 1);
    if (!M.frames['kn_resto_m0']) PIN.disco(p[0], p[1], 26 * enc, [0.9, 0.9, 1], 1);
    PIN.linea(p[0], p[1] - 4, p[0], p[1] - 4, 22 * enc, [0.95, 0.92, 1], 0.55 + 0.15 * Math.sin(t * 23), 3); PIN.mancha(p[0], p[1] + 10, 90 * enc, 26 * enc, [1, 0.7, 0.45], 0.55, 1.4); PIN.anillo(p[0], p[1] + 6, 40 * enc, 2.5, [1, 0.85, 0.6], 0.5); if (fl > 0) PIN.lente(p[0], p[1], 200 * (1 - fl) + 40, 10 * fl);
    if (k.st === 'colapsa') { const q = k.tf / 1.3; PIN.anillo(p[0], p[1], 200 * (1 - q) + 10, 3, BLANCO, q); PIN.lente(p[0], p[1], 120 * (1 - q) + 30, -8 * q); } }
  if (k.jet) { const j = k.jet, on = t >= j.pausa, cal = on ? 1 : clamp(1 - (j.pausa - t) / 1.2, 0, 1) * 0.3, late = 0.85 + 0.15 * Math.sin(t * 43);
    for (const s of [0, Math.PI]) { const a = j.ang + s;
      const fut = on ? j.dir * (j.w + 0.2) * 0.9 : j.dir * 0.4; j4Cuna(S, KN_C[0], KN_C[1], a + fut / 2 + j.dir * knJetAb, Math.abs(fut / 2), 2, KN_RJ, [0.85, 0.9, 1], (on ? 0.4 : 0.55) * (0.75 + 0.25 * Math.sin(t * 14)), 0);      // por dónde va a pasar
      for (let i = 1; i <= 4; i++) for (let k = 0; k < 3; k++) { const r = 5 * i + k * 0.6, aa = a + j.dir * (knJetAb + 0.08 + 0.1 * k), q = S(pies(KN_C[0] + Math.cos(aa) * r, KN_C[1] + Math.sin(aa) * r)); PIN.mancha(q[0], q[1], 9 - 2 * k, 7 - 1.5 * k, BLANCO, 0.6 * (0.5 + 0.5 * Math.sin(t * 15 - i)), 1.3); }      // galones del sentido de giro
      if (cal <= 0) continue; const o = S(pies(KN_C[0], KN_C[1], 1.2));
      for (let f = -5; f <= 5; f++) { const aa = a + f * knJetAb / 5.5, e = S(pies(KN_C[0] + Math.cos(aa) * KN_RJ, KN_C[1] + Math.sin(aa) * KN_RJ, 1.2)); PIN.linea(o[0], o[1], e[0], e[1], 12, [0.7, 0.85, 1], 0.22 * cal * late, 2); }
      { const e = S(pies(KN_C[0] + Math.cos(a) * KN_RJ, KN_C[1] + Math.sin(a) * KN_RJ, 1.2)); PIN.linea(o[0], o[1], e[0], e[1], 30, [0.75, 0.88, 1], 0.35 * cal * late, 2); PIN.linea(o[0], o[1], e[0], e[1], 12, BLANCO, cal * late, 3); }
      j4Cuna(S, KN_C[0], KN_C[1], a, knJetAb, 1.5, KN_RJ, [0.75, 0.88, 1], 1.6 * cal, 0);
      for (let i = 1; i <= 4; i++) { const r = i * 6, q = S(pies(KN_C[0] + Math.cos(a) * r, KN_C[1] + Math.sin(a) * r)); foco(q[0] + CX, q[1] + CY, 70 + 10 * i, [0.75, 0.88, 1], 1.4 * cal, 0.9 * cal); if (on && azarV() < dtR * 18) j4Marca(KN_C[0] + Math.cos(a) * r, KN_C[1] + Math.sin(a) * r, 1.2, [1, 0.55, 0.25], 1.6); }
      if (on && azarV() < dtR * 60) { const r = entV(3, 26), q = S(pies(KN_C[0] + Math.cos(a) * r, KN_C[1] + Math.sin(a) * r, 1.2)), v = entV(200, 420); G.part.push({ x: q[0] + CX, y: q[1] + CY, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.82, g: 0, v: 0.3, t: 0, c0: BLANCO, c1: [0.6, 0.8, 1], tam: 2 }); } } }
  for (const e of k.ey) j4Bola(S, e.x, e.y, 0.8, 0.5, [1, 0.45, 0.2], 1, 0.8 + 0.2 * Math.sin(t * 25 + e.t0 * 7));
  // fase 3: la nube de la kilonova, azul al principio y roja después (los lantánidos), y el agujero negro
  if (nube > 0) { const azul = k.t3 ? clamp(1 - (t - k.t3) / 7, 0, 1) : 1, R = (6 + 13 * nube) * M.PXM, giro = m.e9 === 'muere' ? k.tm * 2.5 : 0;
    for (let i = 0; i < 34; i++) { const a = h1(i, 1) * 6.283 + t * 0.05 * (h1(i, 2) - 0.5) + giro * (1.5 - h1(i, 3)), r = Math.sqrt(h1(i, 3)) * R * (m.e9 === 'muere' ? nube : 1), x = c[0] + Math.cos(a) * r, y = c[1] + Math.sin(a) * r * 0.82, cc = mezcla([[1, 0.3, 0.12], [1, 0.5, 0.18], [0.8, 0.22, 0.4], [1, 0.72, 0.35]][i % 4], [0.5, 0.65, 1], azul * 0.7);
      PIN.mancha(x, y, 60 + h1(i, 4) * 110, (60 + h1(i, 4) * 110) * 0.8, cc, 0.3 * nube, 1.4); }
    PIN.mancha(c[0], c[1], R * 1.25, R * 1.0, mezcla([1, 0.4, 0.15], [0.5, 0.65, 1], azul * 0.7), 0.32 * nube, 1.2); foco(c[0] + CX, c[1] + CY, R * 1.3, mezcla([1, 0.45, 0.2], [0.6, 0.7, 1], azul), 1.6 * nube, 0.8 * nube); }
  if (k.negro && !(m.e9 === 'muere' && k.tm > 3.2)) { const fin = m.e9 === 'muere' ? Math.max(0, 1 - Math.max(0, k.tm - 2.4) / 0.8) : 1, g = S(pies(KN_C[0], KN_C[1], 1.2)), Rh = 1.4 * M.PXM * fin, late = 0.8 + 0.2 * Math.sin(t * 8);
    PIN.sombra(g[0], g[1], Rh * 2.2, Rh * 1.9, 0.9 * fin); PIN.mancha(g[0], g[1], Rh * 4.5, Rh * 2.2, [1, 0.6, 0.25], 0.45 * fin * late, 1.6); PIN.mancha(g[0], g[1], Rh * 2.6, Rh * 0.8, [1, 0.85, 0.55], 0.6 * fin, 1.4); foco(g[0] + CX, g[1] + CY, Rh * 6, [1, 0.6, 0.3], 1.6 * fin, 0.8 * fin); PIN.lente(g[0], g[1], Rh * 3.4, -7 * fin);
    const fa = 'kn_agujero_m' + (Math.floor(t * 6) % 2); if (M.frames[fa]) pon({ f: fa, mx: g[0] + CX, my: g[1] + CY + 1.2 * M.CS * M.PXS, alto: 60, ex: fin * 1.25, ey: fin * 1.25, amb: [1, 1, 1], luces: [], orden: g[1] + CY + 30, sinSombra: true }); else { PIN.sombra(g[0], g[1], Rh, Rh, 1); PIN.anillo(g[0], g[1], Rh * 1.08, 2.5, [1, 0.88, 0.6], 0.95 * fin); }
    const u = m.e9 === 'muere' ? clamp((k.tm - 2.4) / 1.6, 0, 1) : 0; if (u > 0) { PIN.anillo(g[0], g[1], 20 + 500 * u, 3, BLANCO, 1 - u); PIN.anillo(g[0], g[1], 12 + 330 * u, 2, [1, 0.85, 0.5], 1 - u); PIN.lente(g[0], g[1], 60 + 300 * u, 9 * (1 - u)); } }
  knBalas(S); j4Pinta(S, dtR);
}
M9.jefeKilonova.finD = (f, S, pon, dtR) => { if (G.t - f.t0 < 4) j4Pinta(S, dtR); };
// ---------- la barra: la señal de onda gravitatoria, el chirrido que sube en tono y en volumen ----------
function knBarra(m, B) {
  B.yRadio = 82; const k = m.k, st = k.st, txt = st === 'espiral' || st === 'funde' && !k.fundida ? { n: 'BINARY NEUTRON STAR', cifra: 'f = ' + knHz(k) + ' Hz' } : st === 'grb' || st === 'funde' ? { n: 'GAMMA RAY BURST', cifra: k.jet ? '+1.7 s' : 'MERGED' } : { n: 'KILONOVA · BLACK HOLE', cifra: 'DISK ' + Math.round(100 * clamp(m.hp / (B.hpMax * 0.3), 0, 1)) + '%' };
  return Object.assign(txt, { col: st === 'nova' || st === 'colapsa' ? '#ff9a4a' : '#a8c4ff', colS: '#3a3a90', cortes: [0.6, 0.3], titulo: 'KILONOVA', sub: 'GW170817. Two neutron stars, 130 million light years away', colCifra: st === 'nova' ? '#ffd060' : undefined,
    extra: k.hist.length > 2 && (st === 'espiral' || st === 'funde') ? (ctx, x, y, w) => { hplaca(x + 40, y, w - 80, 26, '#a8c4ff', { c: 2, relleno: 'rgba(8,8,24,0.85)' }); ctx.fillStyle = '#a8c4ff'; const L = k.hist.length, xw = w - 92;
      for (let i = 0; i < L; i++) { const h = k.hist[i], A = Math.min(10, 2.2 * Math.pow(KN_A0 / h[1], 1.1)), xx = x + 46 + Math.round(xw * (h[0] - k.hist[0][0]) / 3.2); ctx.fillRect(xx, Math.round(y + 13 - A * Math.cos(2 * h[2])), 1, 2); } } : null });
}
// ---------- el bot: esquiva los lóbulos, las colas de marea, los chorros y la materia ----------
function knBot(m, J, huye, huyeRecta, E, pol) {
  let mx = 0, my = 0; const k = m.k, t = G.t; if (!k || m.gemela) return [0, 0];
  if (k.st === 'espiral' || k.st === 'funde') { for (const o of [m, m.par]) huye(o.x, o.y, 5, 6, Math.hypot(J.x - o.x, J.y - o.y) < 2.6); for (const q of k.trozos) if (!q.hecho) huye(q.x1, q.y1, q.r + 1.2, 7, t - q.t0 > q.dur - 0.6);
    for (const o of k.ondas) { const rr = (t - o.t0) * KN_VGW, dx = J.x - KN_C[0], dy = (J.y - KN_C[1]) / 0.82, d = Math.hypot(dx, dy) || 1; if (rr > d + 1 || o.no) continue; const th = Math.atan2(dy, dx), lob = Math.abs(Math.cos(2 * (th - o.phi))); if (lob > 0.45 && t > o.t0 - 1.0) { const s = Math.sin(4 * (th - o.phi)) > 0 ? 1 : -1; mx += -dy / d * s * 3 * 0.82; my += dx / d * s * 3; } } }      // se va hacia el nodo más cercano, de lado
  if (k.st === 'grb' && k.jet) { const j = k.jet, dx = J.x - KN_C[0], dy = J.y - KN_C[1], d = Math.hypot(dx, dy) || 1, a = Math.atan2(dy, dx);
    for (const s of [0, Math.PI]) { const rel = j4Ang(a - j.ang - s) * j.dir; if (rel > -0.35 && rel < 1.1) { mx += -dy / d * j.dir * 3; my += dx / d * j.dir * 3; } }      // corre por delante del chorro, en su sentido
    huye(KN_C[0], KN_C[1], 4.5, 4, false); for (const e of k.ey) { const ex = J.x - e.x, ey = J.y - e.y, ed = Math.hypot(ex, ey) || 1, v = Math.hypot(e.vx, e.vy) || 1; if (ed < 3.2 && (ex * e.vx + ey * e.vy) / (ed * v) > 0.3) { const s = (ex * e.vy - ey * e.vx) > 0 ? 1 : -1; mx += e.vy / v * s * 3; my += -e.vx / v * s * 3; } } }
  if (k.st === 'nova' || k.st === 'colapsa') { huye(KN_C[0], KN_C[1], 7.5, 6, false); for (const o of G.mon) if (o.t === 'knDisco' && !o.muerto) huye(o.x, o.y, 2.6, 6, Math.hypot(J.x - o.x, J.y - o.y) < 1.9);
    for (const e of k.ey) { const ex = J.x - e.x, ey = J.y - e.y, ed = Math.hypot(ex, ey) || 1, v = Math.hypot(e.vx, e.vy) || 1; if (ed < 3.2 && (ex * e.vx + ey * e.vy) / (ed * v) > 0.3) { const s = (ex * e.vy - ey * e.vx) > 0 ? 1 : -1; mx += e.vy / v * s * 3; my += -e.vx / v * s * 3; } } for (const o of G.mon) if (o.t === 'nucleoR' && !o.muerto) { if (o.fis) huye(o.x, o.y, 4, 8, true); if (o.est === 'ataca') huyeRecta(o.x, o.y, o.x + Math.cos(o.aa) * 14, o.y + Math.sin(o.aa) * 14, 1.6, 5, o.q > 0.6); } }
  return [mx, my];
}
// lo que sale en la pantalla final si te tumba
Object.assign(CAUSAS, { kn_onda: ['A gravitational wave caught you', 'The ring only bites on four sides. Stand on a dark diagonal between them.'], kn_trozo: ['Neutron star crust fell on you', 'Its shadow shrinks where it lands. Step out of the ring.'],
  kn_toca: ['You touched a neutron star', 'A teaspoon of it weighs a billion tonnes. Keep your distance.'], kn_chorro: ['A gamma ray jet swept over you', 'The pale wedge shows where the jets go next. Run ahead of them or dash through.'],
  kn_eyecta: ['Hot ejecta hit you', 'The ring of matter has gaps. Stand in one.'], kn_disco: ['You touched the accretion disk', 'Hit the glowing clumps from a distance.'], kn_agujero: ['You fell into the black hole', 'It pulls you in. Keep moving away from the centre.'], nucleoR: ['A heavy nucleus got you', 'Blue wedges are beta electrons. An orange ring means it is about to fission.'] });
// ================= FICHAS =================
m9Ficha('jefeKilonova', { n: 'Kilonova', real: 'Binary neutron star merger, GW170817', fam: 'Astrophysical event. Two neutron stars, then a black hole', carga: '0', masa: 2.7e57, masaTxt: 'About 2.7 Suns, in two balls of 20 km', comp: 'Neutrons, with some protons and electrons', quarks: [],
    vidaReal: '100 seconds of chirp, then days of glow', siente: 'Gravity above all. Also strong, weak and electromagnetic', ataca: 'Gravitational wave rings, falling crust, sweeping gamma jets, then a black hole that pulls.', truco: 'Stand where the ring is dark. Run ahead of the jets. In the end hit the disk around the hole. The hole takes nothing.',
    datoJuega: false, dato: 'Most of the gold and platinum in the universe was forged in mergers like this one.', fid: 'Simulación', fidTxt: 'It is a simulation on the control room screen. Distances, times and the wave speed are shrunk to fit the room.', cuadro: 'kn_estrella_m0', aviso: '',
    practica: { que: ['Two neutron stars spiral in and merge. LIGO heard it in 2017.', 'The cloud left behind forges gold.'], ataca: ['The wave ring hurts on four sides only. The dark diagonals are safe.', 'Then two gamma jets sweep the room.'], mata: ['Gluon on the stars, they are nuclear matter.', 'At the end hit the hot disk. The black hole is immune.'], fuerza: 1, n: 1, jefe: true, quien: 'varela', sale: () => window.__saca('jefeKilonova') } },
  { sala: [['What it is here', 0, 'The boss of level 9, on the control room screen. Two blue white neutron stars orbit the centre, closer and faster each time you hurt them.'],
      ['Phase one, the inspiral', 0, 'Each half orbit sends a gravitational wave ring at the speed of light. Four purple lobes warn a second before. The diagonals between them are safe.', 'The stars also fling crust. Its shadow shrinks where it will land.'],
      ['Phase two, the burst', 0, 'They touch and merge. 1.7 s later two gamma ray jets come out and sweep the room. The pale wedge ahead shows where they go. They stop and turn back.'],
      ['Phase three, the kilonova', 0, 'The remnant collapses into a black hole that pulls you in. Four clumps of hot disk orbit it, outside the horizon. Hit them to empty the bar. Nuclei grow in the cloud, iron to strontium to platinum to gold, and shoot at you.']],
    rompe: [['What hurts it', 0, 'Gluon on the stars and the remnant. Photon a little. The W turns some neutrons into protons. In the end, every weapon on the disk.', '*The black hole is IMMUNE. Nothing comes out, what falls in only makes it heavier.'], ['The nuclei', 0, 'Gluon breaks them best. Your W on platinum makes gold. They do not touch the bar.']],
    real: [['What it was', 2, 'On 17 August 2017 LIGO and Virgo recorded 100 s of chirp from two neutron stars 130 million light years away. 1.7 s after the merger, Fermi saw a short gamma ray burst.'],
      ['The gold', 3, 'Telescopes saw the kilonova for days. It turned from blue to red as heavy elements, lanthanides, formed by rapid neutron capture, the r process.'], ['The wave', 3, 'A gravitational wave stretches space one way and squeezes it the other, in a plus pattern that rotates with the orbit. Its frequency is twice the orbital one.']],
    rigor: [['What is real', 0, 'The chirp, the quadrupole pattern, the 1.7 s delay, the jets, the r process peaks and the blue to red colour.'], ['What the game simplifies', 0, 'The stars get closer when you hit them. Really the waves carry the energy away. Hitting the disk until the hole goes dark is a game reading of a disk that feeds the hole and blows away in winds. The wave moves at the game speed of light and hurts you, a real one would only stretch you by less than an atom.']] },
  { espin: 'Not defined', decae: 'A black hole and a kilonova cloud', tam: 'Two balls of 20 km', vida: '100 s of chirp', observa: null });
m9Ficha('nucleoR', { n: 'r Process Nucleus', real: 'Neutron rich nucleus of the r process', fam: 'Atomic nucleus being forged', carga: '+26 to +79', masa: 183, masaTxt: 'From iron 56 up to gold 197', comp: 'Protons and many neutrons', quarks: [],
    vidaReal: 'Milliseconds to seconds before decaying', siente: 'Strong, electromagnetic and weak', ataca: 'It shoots beta electrons at you. Too heavy and it fissions in two.', truco: 'Gluon. Break it before it fissions. W on platinum makes gold.',
    datoJuega: false, dato: 'Every gold atom on Earth was made by rapid neutron capture in an event like a kilonova.', fid: 'Simplificada', fidTxt: 'Real nuclei capture neutrons in milliseconds and pass through hundreds of unstable isotopes. Here only four stops are shown.', cuadro: 'kn_nuc3_m0', aviso: 'r process nucleus. It grows. Break it before it fissions.',
    practica: { que: ['A nucleus caught in a flood of neutrons. It swallows them and grows.', 'Iron, strontium, platinum, gold.'], ataca: ['It aims a blue wedge and fires beta electrons. Gold fires three.', 'Too heavy and it fissions with an orange ring.'], mata: ['Gluon, the strong force holds nuclei together.', 'The W turns platinum into gold.'], fuerza: 1, n: 3, quien: 'varela' } },
  { sala: [['What it is here', 0, 'A small glowing nucleus. Its label shows the element and the mass number, which climbs as blue neutrons fall into it.'], ['How it attacks', 0, 'A blue wedge aims at you and it fires a beta electron. Gold fires three. Past mass 250 it swells orange and splits in two.']],
    rompe: [['What hurts it', 0, 'Gluon does the most. Photon works, it has charge.', 'The W is a beta decay. Z goes up by one. Platinum 197 becomes gold 197.']],
    real: [['What it is', 2, 'In a kilonova the neutron density is so high that nuclei catch neutrons faster than they decay. They pile up neutron rich and then beta decay back to stability.'], ['The peaks', 3, 'The r process leaves three peaks of abundance, near strontium, near xenon and near platinum and gold.']],
    rigor: [['What is real', 0, 'Neutron capture, beta decay, fission cycling and the elements made.'], ['What the game simplifies', 0, 'Four stages instead of hundreds of isotopes. Nuclei do not shoot.']] },
  { espin: 'Depends', decae: 'Beta decays, sometimes fission', tam: 'Ten femtometres', vida: 'Seconds', observa: null });

m9Ficha('knDisco', { n: 'Accretion Disk', real: 'Hot torus around the newborn black hole', fam: 'Plasma of neutron rich matter', carga: 'Mixed', masa: 1e55, masaTxt: 'A few hundredths of a Sun', comp: 'Neutrons, protons, electrons and newborn nuclei', quarks: [],
    vidaReal: 'Under a second, then winds blow it away', siente: 'All of them, and gravity most', ataca: 'It orbits the hole. Touching it burns.', truco: 'Every weapon hurts it. Its damage goes to the kilonova bar.',
    datoJuega: false, dato: 'Winds from this disk carry the heavy elements out. That is the kilonova glow.', fid: 'Simplificada', fidTxt: 'A real disk is a smooth torus. Here it is four clumps so you can aim.', cuadro: 'kn_nuc3_m0', aviso: '' },
  { sala: [['What it is here', 0, 'Four orange clumps orbiting the black hole in the last phase. They are outside the horizon, so you can hit them.']], rompe: [['What hurts it', 0, 'Photon, Gluon and W. The damage goes to the boss bar.']], rigor: [['What the game simplifies', 0, 'Four clumps instead of a torus.']] },
  { espin: '—', decae: 'Falls in or blows away', tam: 'Hundreds of kilometres', vida: 'Under a second', observa: null });
