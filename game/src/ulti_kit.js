'use strict';
// Ayudas comunes de las ultis de los rangos 6 a 10. Este archivo no registra ninguna ulti.
// Las ultis van en globalThis.ULTIS_REG con el contrato de carrera.js: usa(J), paso(U, dt), pinta(U, t, dtR), pintaArriba(U, t) y pintaUI(U, ctx, tReal).
// usa y paso no tocan PIN, ctx ni window, porque los bots corren juego.js en node. Lo que solo se ve tira de azarV.


const UK_RANGO = { 6: 'Postdoc', 7: 'Postdoc Again', 8: 'Staff Scientist', 9: 'Principal Investigator', 10: 'Nobel Laureate' };      // de Carrera. Si carrera.js trae RANGOS se usan los suyos
// ---------- simulación ----------
const ukJefe = (m) => m.t === 'nucleo' || !!(TIPOS[m.t] && TIPOS[m.t].jefe);
const ukR = (m) => (TIPOS[m.t] || { r: 0.6 }).r;
const ukQ = (m) => typeof u11Carga === 'function' ? u11Carga(m) : (TABLA[0][m.t] || 0) > 0 ? (m.anti ? -1 : 1) : 0;      // la carga de verdad, de la ficha del bestiario (carrera.js)
const ukCarga = (m) => ukQ(m) !== 0;
function ukTinte(m, c, s) { if (typeof u11Tinte === 'function') u11Tinte(m, c, G.t + s); else m.tU = { c, hasta: G.t + s }; }      // lo que el Fotón toca es lo que tiene carga. La misma regla vale para el campo y para la luz
const ukVivos = () => G.mon.filter(m => !m.muerto && m.id > 0 && m.est !== 'nace' && !m.sale);
// Daño de ulti. A un jefe solo le quita una parte de su vida por lanzamiento, para que la ulti sea un golpe gordo y no un atajo.
function ukDana(U, m, d, col, f) {
  if (!m || m.muerto || !(d > 0)) return 0; let q = d;
  if (ukJefe(m)) { q *= typeof ULTI_JEFE_K === 'number' ? ULTI_JEFE_K : 1; const mx = typeof ultiVidaJefe === 'function' ? ultiVidaJefe(m) : (G.jefe && G.jefe.hpMax) || m.hpMax || 1000, cap = mx * (U.capJefe || 0.1); U.dJ = U.dJ || {}; const ya = U.dJ.jefe || 0; q = Math.min(q, cap - ya); if (q <= 0) return 0; U.dJ.jefe = ya + q; }      
  m.hp -= q; if (q >= 12) m.golpe = 0.1;      // el destello blanco de golpe solo con los golpes gordos. Con el daño continuo el monstruo se quedaba blanco
  ukNumero(U, m, q, col);
  if (m.hp <= 0 && !m.muerto) mata(m, f === undefined ? 3 : f);
  return q;
}
// Los números de una ulti. Lo continuo se junta y sale cada medio segundo. Van por encima de la cabeza, para no pisar los letreros del suelo
function ukNumero(U, m, q, col) { const A = (U.acc = U.acc || {}), a = A[m.id] || (A[m.id] = { n: 0, t: -9 }); a.n += q; if ((q < 25 && a.n < 24 && !(m.hp <= 0)) || a.n < 1) return;
  const T = TIPOS[m.t] || { alto: 30 }, dz = (T.alto || 30) / (M.SE * M.PXM) * 0.8 + 0.9; texto(m.x + (h1(m.id, a.t) - 0.5) * 0.8, m.y + dz, String(Math.round(a.n)), col || BLANCO); a.n = 0; a.t = G.t; }
// Lo sujeta: no anda y si estaba atacando, lo deja. Los jefes no se sujetan
function ukSujeta(m, s) { if (!m || m.muerto || ukJefe(m)) return; m.atur = Math.max(m.atur || 0, s); if (m.est === 'ataca') { m.est = 'vive'; m.q = 0; m.hecho = true; if (!VUELA[m.t]) m.z = 0; } m.cd = Math.max(m.cd || 0, 0.6); }
function ukPon(m, x, y) { m.x = clamp(x, -LIM.x, LIM.x); m.y = clamp(y, LIM.y0, LIM.y1); }
// El panel de lectura de la izquierda, a media altura, donde van las cifras grandes de cada ulti. Devuelve la y siguiente
const ukTapado = (U) => G.parada > 0.05 || ukReal(U) < 0.8;      // mientras pasa el corte de entrada no se pintan rótulos debajo
function ukPanel(lineas) { if (G.parada > 0.05) return 122; let y = 122; for (const [txt, tam, col] of lineas) { const px = tam > 20 ? ke('rotulo', tam) : tam > 14 ? ke('titulo', tam) : KE.cuerpo; ktxF(txt, 22, y, px, col, 'left'); y += Math.round((tam > 20 ? tam : tam + 2) * 1.12) + 2; } return y; }
// Un sitio de pantalla para un rótulo que no pise la radio de arriba ni la barra de abajo
const ukSeguro = (x, y) => [clamp(x, 110, VW - 110), clamp(y, 122, VH - 118)];
// El punto de la sala donde se lanza: hacia donde apunta, a lo sumo a d metros y dentro de la sala con margen
function ukMira(J, d, margen) { const E = (G.ultiE || {}), mg = margen || 3, ax = E.apx !== undefined ? E.apx : J.x + J.fx * d, ay = E.apy !== undefined ? E.apy : J.y + J.fy * d, dx = ax - J.x, dy = ay - J.y, l = Math.hypot(dx, dy) || 1, s = Math.min(d, l);
  return [clamp(J.x + dx / l * s, -LIM.x + mg, LIM.x - mg), clamp(J.y + dy / l * s, LIM.y0 + mg, LIM.y1 - mg)]; }
function ukInv(s) { const J = G.J; J.inv = Math.max(J.inv, s); }
function ukGolpe(parada, temblor, destello) { if (parada) G.parada = Math.max(G.parada || 0, parada); if (temblor) tiembla(temblor); if (destello) G.destello = Math.max(G.destello, Math.min(0.5, destello)); }      /* el fogonazo de una ulti no quema la pantalla en blanco */
const ukFase = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const ukSuave = (k) => k * k * (3 - 2 * k);
// Un sonido solo si hay sonido. En node SON no tiene contexto y no hace nada
function ukSon(f) { try { if (typeof SON !== 'undefined' && SON && SON.c) f(SON); } catch (e) { } }

// ---------- pintura ----------
const ukS = (x, y, z) => { const p = pies(x, y, z || 0); return [p[0] - CX, p[1] - CY]; };
// Segundos de reloj real desde la primera vez que se pintó. Sirve para lo que se mueve mientras el mundo está parado
function ukReal(U) { const a = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000; if (U.tr0 === undefined) U.tr0 = a; return a - U.tr0; }
// Un tubo de luz con volumen: halo ancho de color, banda y núcleo claro. pts en pantalla
function ukTubo(pts, w, col, al, nucleo, halo) {
  let acu = 0; const paso = Math.max(5, w * 2.2), hk = halo === undefined ? 1 : halo;
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = al * (a[2] === undefined ? 1 : a[2]), L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (k < 0.02) { acu = 0; continue; }
    PIN.linea(a[0], a[1], b[0], b[1], 1, col, 2.4 * k, w * 0.45); PIN.linea(a[0], a[1], b[0], b[1], 1, col, 1.5 * k, w * 0.8); PIN.linea(a[0], a[1], b[0], b[1], 1, col, 0.6 * k, w * 1.5);      // el cuerpo, solo resplandor, así el color queda saturado
    if (L > 0.5 && w >= 1.5) PIN.efectoR((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / L, (b[1] - a[1]) / L, L / 2 + w * 0.25, w * 0.6, col, 0.75 * k, 6, Math.min(0.45, w * 0.3 / (L / 2 + w * 0.25)), 0.7, 0);      // y un área rellena debajo, para que a media escala no se lea como hilo
    if (nucleo !== false) PIN.linea(a[0], a[1], b[0], b[1], Math.max(1, w * 0.26), nucleo || BLANCO, k, 1.4);      // el núcleo claro
    if (hk > 0) { acu += L; while (acu >= paso) { acu -= paso; const u = 1 - acu / (L || 1); PIN.mancha(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, w * 2.6 + 3, w * 2.2 + 3, col, 0.2 * k * hk, 1.3); } } }      // el halo, manchas a lo largo
}
// Una columna de luz con volumen entre dos puntos de pantalla, de ancho w. Saturada por fuera y con un filo claro a la izquierda
function ukColumna(a, b, w, col, al) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 5)); for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u; PIN.mancha(x, y, w * 0.55, 5, col, 0.5 * al * (0.75 + 0.25 * u), 0.3); }      // relleno con elipses casi planas: una columna maciza
  PIN.linea(a[0], a[1], b[0], b[1], 1, col, 1.2 * al, w * 0.8); PIN.linea(a[0] - w * 0.4, a[1], b[0] - w * 0.4, b[1], 1, mezcla(col, BLANCO, 0.7), 0.8 * al, 1.2); }
// Partículas con física: altura z con gravedad, rebote en el suelo con pérdida y rozamiento al arrastrarse. Solo se ven
function ukChispa(U, x, y, z, vx, vy, vz, vida, c0, c1, tam, g) { (U.pp = U.pp || []).push({ x, y, z, vx, vy, vz, t: 0, v: vida, c0, c1, tam: tam || 1, g: g === undefined ? 22 : g }); }
function ukPintaChispas(U, dtR) {
  if (!U.pp) return; const L = U.pp;
  for (const p of L) { p.t += dtR; if (dtR > 0) { p.vz -= p.g * dtR; p.x += p.vx * dtR; p.y += p.vy * dtR; p.z += p.vz * dtR; if (p.z < 0) { p.z = 0; p.vz = -p.vz * 0.38; p.vx *= 0.62; p.vy *= 0.62; } if (p.z === 0 && Math.abs(p.vz) < 0.5) { const k = Math.exp(-dtR * 6); p.vx *= k; p.vy *= k; } }
    const u = p.t / p.v; if (u >= 1) continue; const s = ukS(p.x, p.y, p.z), c = mezcla(p.c0, p.c1, u);
    PIN.punto(s[0], s[1], c, 1 - u * u, p.tam); if (p.tam > 1.5) PIN.mancha(s[0], s[1], p.tam * 2.2, p.tam * 2.2, c, 0.35 * (1 - u), 1.6); }
  U.pp = L.filter(p => p.t < p.v); if (U.pp.length > 900) U.pp.splice(0, U.pp.length - 900);
}
// Un cuerpo grande de luz: varias manchas apiladas con un núcleo. Da volumen sin rayas
function ukBola(x, y, r, col, al, nucleo) { PIN.mancha(x, y, r * 2.4, r * 2.4 * M.SE, col, 0.25 * al, 1.4); PIN.mancha(x, y, r * 1.4, r * 1.4, col, 0.6 * al, 1.6); PIN.mancha(x, y, r * 0.7, r * 0.7, nucleo || BLANCO, al, 1.8); }

// ---------- cámara ----------
// La cámara encuadra a la vez al físico y al foco de la ulti. Solo si nadie más tiene la cámara. Se suelta sola al acabar (ukCamaraSuelta en cada paso)
function ukCamara(x, y, k) { if (typeof CINE === 'undefined' || (CINE && !CINE.ulti)) return; const J = G.J, a = pies(J.x, J.y), b = pies(x, y, 1), w = k === undefined ? 0.5 : k; CINE = { cam: [a[0] + (b[0] - a[0]) * w - VW / 2, a[1] + (b[1] - a[1]) * w - VH * 0.56], vel: 3, ulti: true }; }
function ukCamaraSuelta() { if (typeof CINE !== 'undefined' && CINE && CINE.ulti && !G.ulti && !G.uPrueba) CINE = null; }
// El golpe de cámara: la imagen se acerca de golpe y vuelve en unas décimas. Usa PIN.zoom en el centro de la pantalla
function ukPunch(e, t0, k) { const u = e - t0; if (u < 0 || u > 0.6) return; PIN.zoom(VW / 2, VH / 2, 1 + k * Math.exp(-u / 0.12)); }

// ---------- el corte de pantalla, al estilo de las ultis de Hades ----------
// Una banda inclinada cruza la pantalla con el retrato del físico, el rango y el nombre. Cada ulti dibuja su motivo dentro (R.motivo).
// Va en reloj real, así se ve entero aunque el mundo esté parado.
function ukCorte(ctx, U, R, tr) {
  const dur = 1.05; if (tr > dur) return; const ent = ukSuave(clamp(tr / 0.16, 0, 1)), sal = ukSuave(clamp((tr - 0.78) / 0.27, 0, 1));
  const h = 74, cy = Math.round(VH * 0.34), sl = 22, dx = Math.round((1 - ent) * -VW + sal * VW * 1.1), col = R.col, cs = (k, a) => 'rgba(' + Math.round(col[0] * 255 * k) + ',' + Math.round(col[1] * 255 * k) + ',' + Math.round(col[2] * 255 * k) + ',' + a + ')';
  ctx.save(); ctx.globalAlpha = 1 - sal * 0.6;
  // velo oscuro de toda la pantalla mientras entra
  ctx.fillStyle = 'rgba(4,4,12,' + (0.38 * ent * (1 - sal)).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH);
  const banda = (y0, y1, o) => { ctx.beginPath(); ctx.moveTo(dx - 40 + o, cy + y0 + sl); ctx.lineTo(dx + VW + 40 + o, cy + y0 - sl); ctx.lineTo(dx + VW + 40 + o, cy + y1 - sl); ctx.lineTo(dx - 40 + o, cy + y1 + sl); ctx.closePath(); };
  banda(-h / 2 - 6, h / 2 + 6, 14); ctx.fillStyle = cs(1, 0.9); ctx.fill();      // filo de color por detrás, algo desplazado
  banda(-h / 2, h / 2, 0); const gr = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2); gr.addColorStop(0, cs(0.32, 0.97)); gr.addColorStop(0.5, cs(0.12, 0.97)); gr.addColorStop(1, cs(0.24, 0.97)); ctx.fillStyle = gr; ctx.fill();
  ctx.save(); banda(-h / 2, h / 2, 0); ctx.clip();
  for (let i = 0; i < 18; i++) { const y = cy - h / 2 + h1(i, 3) * h, w = 30 + h1(i, 4) * 120, x = ((h1(i, 5) * VW * 1.4 - tr * (500 + h1(i, 6) * 600)) % (VW * 1.4) + VW * 1.4) % (VW * 1.4) - 100; ctx.fillStyle = cs(1, 0.12 + 0.18 * h1(i, 7)); ctx.fillRect(Math.round(x + dx), Math.round(y - (x / VW) * sl * 2 + sl), Math.round(w), 1); }      // trazos de velocidad
  if (R.motivo) R.motivo(ctx, dx, cy, h, tr, cs);
  const yb = cy + h / 2 + sl - 6; if (typeof usprite === 'function') { usprite(conTraje('fisico_90_d1'), dx + 92, yb + 64, 3, true, 0.85); usprite(conTraje('fisico_90_d1'), dx + 86, yb + 60, 3); }      // el retrato: silueta oscura detrás y el físico delante, cortados por la banda
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.9)'; banda(-h / 2 - 1, -h / 2 + 1, 0); ctx.fill(); banda(h / 2 - 1, h / 2 + 1, 0); ctx.fill();
  const rn = (typeof RANGOS !== 'undefined' && RANGOS[R.rango] && RANGOS[R.rango].n) || UK_RANGO[R.rango] || '';
  ktxF(('RANK ' + R.rango + '   ' + rn).toUpperCase(), dx + 172, cy - 30 + 6, ke('titulo', 14), cs(1, 1), 'left');
  ktxF(R.n.toUpperCase(), dx + 170, cy - 12 + 2, ke('rotulo', 30), '#ffffff', 'left');
  if (R.lema) ktxF(R.lema, dx + 172, cy + 22 - 4, ke('cuerpo', 13), cs(1, 1), 'left');
  if (tr < 0.1) { ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - tr / 0.1)).toFixed(3) + ')'; ctx.fillRect(0, 0, VW, VH); }      // el chasquido de entrada
  ctx.restore();
}
function ukUI(U, R, ctx, tr) { if (U.uiT === G.t + ':' + tr) return; U.uiT = G.t + ':' + tr; ukCorte(ctx, U, R, tr); if (R.pintaUI2) R.pintaUI2(U, ctx, tr); }

// ---------- banco de pruebas propio ----------
// window.__ultiPrueba('agujero') lanza una ulti del registro sin pasar por carrera.js. Sirve mientras no esté su enganche y para las capturas.
// Usa los dos enganches de armas9.js (paso y pintura) y la capa del marcador, envolviéndolos. Sin prueba en marcha no hacen nada.
function ukRegistro(id) { return (globalThis.ULTIS_REG || []).find(r => r.id === id); }
function ukPruebaPaso(dt) { const P = G.uPrueba; if (!P) return; if (!P.R.paso(P.U, dt)) G.uPrueba = null; }
if (typeof armas9Paso === 'function') { const _uk1 = armas9Paso; armas9Paso = function (dt, E) { _uk1(dt, E); G.ultiE = E; ukPruebaPaso(dt); ukCamaraSuelta(); }; }
if (typeof pintaArmas9 === 'function') { const _uk2 = pintaArmas9; pintaArmas9 = function (J, t, dtR, pj, bx, by) { _uk2(J, t, dtR, pj, bx, by); const P = G.uPrueba; if (P) P.R.pinta(P.U, t, dtR); }; }
if (typeof umarcador === 'function') { const _uk3 = umarcador; umarcador = function (ui) { _uk3(ui); const P = G.uPrueba || (G.ulti && G.ulti.id && ukRegistro(G.ulti.id) && { R: ukRegistro(G.ulti.id), U: G.ulti }); if (P && P.U.uk) { if (G.uPrueba && P.R.pintaArriba) { UI_CTX.save(); P.R.pintaArriba(P.U, G.t); UI_CTX.restore(); } if (P.R.pintaUI) P.R.pintaUI(P.U, UI_CTX, ukReal(P.U)); } }; }      // el corte va en la capa 2D. Si carrera.js ya lo llama, ukUI no lo pinta dos veces
if (typeof window !== 'undefined') window.__ultiPrueba = (id) => { const R = ukRegistro(id); if (!R) return 'no hay ' + id; const U = R.usa(G.J); if (!U) return 'no se puede'; U.id = id; U.t0 = G.t; G.uPrueba = { R, U }; return 'ok ' + id; };
