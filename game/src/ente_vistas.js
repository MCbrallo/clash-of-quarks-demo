// Ocho direcciones para los entes en la sala.
// Cada ente se dibuja en cinco vistas, 0 de espalda, 45, 90 de lado mirando a la derecha, 135 y 180 de frente. Las otras tres
// (225, 270 y 315) son las de 135, 90 y 45 en espejo con esp, que el pintor ya sabe hacer. Los cuadros se llaman <pre>_v<vista>_<estado><i>.
// Ojo. El físico (fisico_<g8>_*) usa 0 de frente. Los entes usan 0 de espalda, como un rumbo de brújula (0 arriba en la pantalla).
// Aquí vive lo común. dirElige escoge la dirección con histéresis, dirCuadro da el cuadro con su espejo y su respaldo,
// kitVistasLista dice qué hornear, enteVistasQA lo comprueba y enteHojaDir8 pinta la hoja de las ocho direcciones.
'use strict';

const VISTAS = [0, 45, 90, 135, 180];
// hist son los grados de más que hay que pasarse del borde de un sector para cambiar de vista. espera, el tiempo mínimo en una vista
const DIR8 = { hist: 12, espera: 0.14, vmin: 0.4, suave: 10 };

// El rumbo en la pantalla de un paso (dx, dy) del mundo, en grados de 0 a 360. 0 se aleja (arriba en la pantalla), 90 a la derecha,
// 180 viene hacia la cámara y 270 a la izquierda. El eje y del mundo crece hacia arriba de la pantalla y se ve aplastado por M.SE
function dirRumbo(dx, dy) { const se = (typeof M !== 'undefined' && M && M.SE) || 0.85; return ((Math.atan2(dx, dy * se) * 180 / Math.PI) % 360 + 360) % 360; }
const dir45 = (g) => ((Math.round(g / 45) * 45) % 360 + 360) % 360;
// La vista dibujada y el espejo de un rumbo de ocho
function dirVista(g) { g = dir45(g); return g <= 180 ? { v: g, esp: false } : { v: 360 - g, esp: true }; }
// El vector de pantalla de un rumbo, para mover ojos, brillos y estelas por código (x a la derecha, y hacia abajo)
function dirVec(g) { const r = g * Math.PI / 180; return { x: Math.sin(r), y: -Math.cos(r) }; }

// Escoge la dirección de un monstruo y la guarda en m.d8 = { g, t, lr, vx, vy }.
// o.dx, o.dy fuerzan el paso (por ejemplo hacia el objetivo al atacar). Si no, sale de lo que se ha movido desde el último cuadro, suavizado.
// o.mira = { x, y } mira a un punto (al atacar mira al objetivo). o.ya cambia sin esperar. o.hist cambia la histéresis.
// o.hacia y o.peso tuercen la cara hacia un punto mientras se mueve (0 nada, 1 a medias entre el paso y el punto).
// Devuelve el rumbo de ocho, 0 a 315.
function dirElige(m, o) {
  o = o || {}; const t = (typeof G !== 'undefined' && G && G.t) || 0;
  let S = m.d8; if (!S) S = m.d8 = { g: m.esp ? 270 : 90, t: -9, lr: m.esp ? -1 : 1, vx: 0, vy: 0, px: m.x, py: m.y, pt: t };
  let dx, dy;
  if (o.mira) { dx = o.mira.x - m.x; dy = o.mira.y - m.y; if (dx * dx + dy * dy < 0.36) return S.g; }      // encima del punto la dirección no vale
  else if (o.dx !== undefined) { dx = o.dx; dy = o.dy; }
  else {      // lo que se ha movido, suavizado. Así un temblor no cambia la vista
    const dt = t - S.pt; if (dt > 0) { const k = 1 - Math.exp(-dt * DIR8.suave), vx = (m.x - S.px) / dt, vy = (m.y - S.py) / dt; if (dt < 0.5) { S.vx += (vx - S.vx) * k; S.vy += (vy - S.vy) * k; } else { S.vx = vx; S.vy = vy; } S.px = m.x; S.py = m.y; S.pt = t; }
    dx = S.vx; dy = S.vy; const v = Math.hypot(dx, dy); if (v < (o.vmin !== undefined ? o.vmin : DIR8.vmin)) return S.g;
    // o.hacia = { x, y } y o.peso. Mientras se mueve, la cara se tuerce un poco hacia su presa (el que da vueltas a tu alrededor te mira de reojo)
    if (o.hacia) { const hx = o.hacia.x - m.x, hy = o.hacia.y - m.y, hl = Math.hypot(hx, hy) || 1, w = o.peso === undefined ? 0.5 : o.peso; dx = dx / v + w * hx / hl; dy = dy / v + w * hy / hl; } }
  const L = Math.hypot(dx, dy); if (L < 1e-6) return S.g;
  if (Math.abs(dx) > 0.2 * L) S.lr = dx < 0 ? -1 : 1;
  const r = dirRumbo(dx, dy), d = Math.abs(((r - S.g) % 360 + 540) % 360 - 180), h = o.hist !== undefined ? o.hist : DIR8.hist;
  // Sin idas y vueltas. No vuelve a la vista de antes en menos de 0,4 s. En una sala llena los empujones entre monstruos hacían
  // 270, 225, 270 en 0,2 s, y la embestida del muon que apunta y luego fija su línea, 45, 0, 45 en 0,1 s
  const nv = dir45(r), vuelve = nv === S.gp && t - S.t < 0.4;
  if (d > 22.5 + h && (o.ya || t - S.t >= DIR8.espera) && !vuelve) { S.gp = S.g; S.g = nv; S.t = t; }
  if (o.mira || o.dx !== undefined) { S.px = m.x; S.py = m.y; S.pt = t; }
  return S.g;
}

// El nombre de un cuadro. Un estado de un solo cuadro (quieto) va sin número, como tau_v0_q
function dirNombre(pre, v, st, i, n) { return pre + '_v' + v + '_' + st + (n === 1 ? '' : (i || 0)); }

// El cuadro de un monstruo en su rumbo g. V es la declaración vistas de su ente2 (F.vistas). st el estado ('q', 'm', 'a' o los suyos), i el número.
// viejo es el cuadro de siempre, por si al ente aún le faltan cuadros. lr es -1 si mira a la izquierda (para las vistas 0 y 180 de los respaldos).
// Devuelve { f, esp, v, g, resp }. resp dice si ha caído en un respaldo.
// Respaldos, en este orden. 1) Si la vista no está entre las dibujadas a propósito, la declarada más cercana. 2) Si falta el cuadro, el de la vista de lado.
// 3) Si tampoco, el cuadro viejo con su espejo de siempre. Así se puede migrar ente a ente sin romper nada.
function dirCuadro(V, g, st, i, viejo, lr) {
  const fr = (typeof M !== 'undefined' && M && M.frames) || {}; let { v, esp } = dirVista(g); lr = lr || 1;
  const lista = (V && V.v) || VISTAS;
  // Un ente que no es simétrico puede dibujar también 225, 270 y 315 (el neutrón, con el reloj siempre en el hombro derecho). Entonces no hay espejo
  if (esp && V && lista.includes(dir45(g))) { v = dir45(g); esp = false; }
  if (V && !lista.includes(v)) { let mejor = lista[0]; for (const w of lista) if (Math.abs(w - v) < Math.abs(mejor - v) || (Math.abs(w - v) === Math.abs(mejor - v) && w === 90)) mejor = w; v = mejor; if (v === 90 && (g === 0 || g === 180)) esp = lr < 0; }
  const n = V && V.n ? V.n[st] : 0, ii = n ? ((i % n) + n) % n : (i || 0);
  // V.ladea. Un cuerpo largo (galgo, ariete) se dibuja de frente y de espaldas girado unos 15 a 30 grados hacia el costado de su vista
  // de tres cuartos sin espejo, que de frente exacto sale estrecho. En la sala va en espejo si venía de la izquierda (lr), así no salta de lado
  if (V && V.ladea && (v === 0 || v === 180)) esp = lr < 0;
  if (V) { const f = dirNombre(V.pre, v, st, ii, n); if (fr[f]) return { f, esp, v, g, resp: false };
    const l = V.lado || 90, f2 = dirNombre(V.pre, l, st, ii, n); if (fr[f2]) return { f: f2, esp: g > 180 || ((g === 0 || g === 180) && lr < 0), v: l, g, resp: true }; }
  return { f: viejo, esp: lr < 0, v: null, g, resp: true };
}
// Lo de siempre en una llamada, para un monstruo de la sala. Elige la dirección (o la pasa o.g) y da el cuadro
function dirSala(m, V, st, i, viejo, o) { const g = o && o.g !== undefined ? o.g : dirElige(m, o); const C = dirCuadro(V, g, st, i, viejo, (m.d8 && m.d8.lr) || (m.esp ? -1 : 1)); m.esp = C.esp; return C; }

// ===================== hornear =====================
// La lista de cuadros que pide un ente para sus vistas. El ente declara en su ente2
//   vistas: { pre, v: [0, 45, 90, 135, 180], n: { q: 1, m: 8, a: 10 }, lado: 90, hornea(v, st, i) { return { e, te, t, extra } } }
// y juego/ente_vistas.mjs hornea cada uno con kitCrudo en sus pases (color, emisión y normales), con o.vista = v.
function kitVistasLista(id) {
  const F = enteDatos(id), V = F && F.vistas; if (!V || typeof V.hornea !== 'function') return [];
  const out = []; for (const v of V.v || VISTAS) for (const st in (V.n || {})) for (let i = 0; i < V.n[st]; i++) { const h = V.hornea(v, st, i); if (!h) continue;
    out.push({ clave: dirNombre(V.pre, v, st, i, V.n[st]), v, st, i, e: h.e, te: h.te, t: h.t === undefined ? h.te : h.t, extra: h.extra || {} }); }
  return out;
}

// ===================== calidad =====================
// La comprobación de vistas. ok si tiene sus cinco vistas con todos sus cuadros, o si declara menos con su porque y lo que reacciona a la dirección.
// falla si no declara vistas, si le falta algún cuadro o si declara menos sin decir por qué. revisar si dos vistas distintas salen iguales sin declararlo.
function enteVistasQA(id) {
  const F = enteDatos(id), V = F && F.vistas, fr = (typeof M !== 'undefined' && M && M.frames) || {};
  if (!V) return { estado: 'falla', detalle: 'No declara vistas. Sin ocho direcciones sale siempre de lado.', cuadros: 0 };
  const lista = V.v || VISTAS, faltan = [], menos = VISTAS.filter(v => !lista.includes(v)); let n = 0;
  for (const v of lista) for (const st in (V.n || {})) for (let i = 0; i < V.n[st]; i++) { const k = dirNombre(V.pre, v, st, i, V.n[st]); n++; if (!fr[k]) faltan.push(k); }
  const p = []; if (!Object.keys(V.n || {}).length) p.push('vistas sin estados (n)'); if (faltan.length) p.push('faltan ' + faltan.length + ' cuadros en el atlas, como ' + faltan.slice(0, 3).join(', '));
  if (menos.length && !(V.porque && V.reacciona)) p.push('declara ' + lista.length + ' vistas y no dice porque ni reacciona');
  // dos vistas que salen iguales sin declararlo (comparten sitio en el atlas)
  const iguales = []; if (!faltan.length && !V.iguales) for (const st in (V.n || {})) { const a = fr[dirNombre(V.pre, lista[0], st, 0, V.n[st])]; for (const v of lista.slice(1)) { const b = fr[dirNombre(V.pre, v, st, 0, V.n[st])]; if (a && b && a.x === b.x && a.y === b.y && (a.p || 0) === (b.p || 0)) iguales.push(st + ' ' + lista[0] + '=' + v); } }
  const estado = p.length ? 'falla' : iguales.length ? 'revisar' : 'ok';
  const det = p.length ? p.join('. ') + '.' : (lista.length === 5 ? 'Cinco vistas' : !menos.length ? lista.length + ' vistas dibujadas (' + lista.join(', ') + '), sin espejo' : lista.length + ' vistas (' + lista.join(', ') + '). ' + V.porque + ' Reacciona con ' + V.reacciona) + '. ' + n + ' cuadros ' + V.pre + '_v*.' + (iguales.length ? ' Salen iguales ' + iguales.join(', ') + '.' : '');
  return { estado, detalle: det, cuadros: n, faltan, vistas: lista };
}

// La hoja de las ocho direcciones. Arriba la rosa (el ente en sus ocho rumbos alrededor de un centro). Debajo una columna por rumbo
// y una fila por cuadro de cada estado, con el espejo hecho como en la sala. En rojo lo que cae en un respaldo.
function enteHojaDir8(id, o) {
  o = o || {}; const F = enteDatos(id), V = F && F.vistas, fr = M.frames, e = o.escala || 2, G8 = [0, 45, 90, 135, 180, 225, 270, 315];
  const filas = []; if (V) for (const st in V.n) for (let i = 0; i < V.n[st]; i++) filas.push([st, i]);
  const viejo = o.viejo || (V ? dirNombre(V.pre, V.lado || 90, Object.keys(V.n)[0], 0, V.n[Object.keys(V.n)[0]]) : id + '_m0');
  let mw = 30, mh = 30; for (const [st, i] of filas) for (const g of G8) { const C = dirCuadro(V, g, st, i, viejo, 1), f = fr[C.f]; if (f) { mw = Math.max(mw, f.w); mh = Math.max(mh, f.h); } }
  const cw = mw * e + 16, ch = mh * e + 12, W = 120 + 8 * cw, rosa = Math.max(360, mh * e * 4.2), H = 90 + rosa + filas.length * ch + 30, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  x.fillStyle = '#050818'; x.fillRect(0, 0, W, H); x.imageSmoothingEnabled = false;
  const Q = enteVistasQA(id); kitTx(x, (F ? F.n : id).toUpperCase() + '. EIGHT DIRECTIONS', 20, 36, 22, '#ffffff', 'left', 'Goldman');
  kitTx(x, 'vistas ' + Q.estado + '. ' + Q.detalle, 20, 62, 13, QA_COL[Q.estado] || '#e0fbff');
  const pinta = (C, cx, pie, k) => { const f = fr[C.f]; if (!f) return; x.save(); x.translate(Math.round(cx), Math.round(pie)); x.scale(C.esp ? -k : k, k); x.drawImage(atlasImg(f), f.x, f.y, f.w, f.h, -f.px, -f.py, f.w, f.h); x.restore(); };
  // la rosa
  { const cx = W / 2, cy = 90 + rosa / 2, R = rosa * 0.36, st0 = V ? Object.keys(V.n).find(s => s === 'm') || Object.keys(V.n)[0] : 'm';
    x.strokeStyle = '#22307a'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, R, R * 0.85, 0, 0, 6.2832); x.stroke();
    for (const g of G8) { const d = dirVec(g), C = dirCuadro(V, g, st0, 0, viejo, 1), px = cx + d.x * R, py = cy + d.y * R * 0.85 + mh * e * 0.45;
      x.strokeStyle = '#3a4a9a'; x.beginPath(); x.moveTo(cx + d.x * 18, cy + d.y * 15); x.lineTo(cx + d.x * 40, cy + d.y * 34); x.stroke(); pinta(C, px, py, e);
      kitTx(x, g + (C.esp ? ' esp' : '') + (C.resp ? ' resp' : ''), px, py + 16, 13, C.resp ? '#ff5a4a' : '#9aa6d6', 'center'); }
    kitTx(x, 'moving', cx, cy + 5, 13, '#9aa6d6', 'center'); }
  // la tabla
  let Y = 90 + rosa; G8.forEach((g, j) => kitTx(x, String(g), 120 + j * cw + cw / 2, Y + 4, 14, '#ffd23a', 'center', 'Goldman')); Y += 14;
  for (const [st, i] of filas) { kitTx(x, st + (V.n[st] === 1 ? '' : i), 20, Y + ch * 0.6, 14, '#ffffff', 'left', 'Goldman');
    G8.forEach((g, j) => { const C = dirCuadro(V, g, st, i, viejo, 1); x.fillStyle = C.resp ? '#3a0c14' : '#0a1238'; x.fillRect(120 + j * cw + 2, Y, cw - 4, ch - 4); pinta(C, 120 + j * cw + cw / 2, Y + ch - 10, e); });
    Y += ch; }
  return c.toDataURL('image/png');
}
