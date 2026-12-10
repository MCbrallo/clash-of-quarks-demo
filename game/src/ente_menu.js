// Fuera el vídeo viejo con su monstruo y dentro
// escenas en vivo con los entes nuevos en sus ocho direcciones, pintados con kitCuerpo de la vitrina (ente_vitrina.js) sobre la sala de b17Fondo.
// Cada cuadro de cada ente se hornea una vez y se guarda (MF.cache, con tope de píxeles). En marcha solo hay drawImage, nunca un repintado caro.
// Funciones globales menuFondo(ui) y menuFondoEscena(ctx, id, x, y, w, h, t). No las renombréis, umenu de interfaz.js llama a la primera.
'use strict';
const MF = { cache: new Map(), px: 0, tope: 9e6, horneo: 0, cuadro: -1, ult: {}, esc: null, i: -1, t0: 0, sacude: 0, fallo: 0, ms: [] };
const MF_FPS = 12, MF_DUR = 9.5, MF_FUNDE = 0.55;
// El cuerpo de un ente en un estado, un instante y un rumbo de ocho. Recortado a su caja, con 4 texeles de aire
function mfCuerpo(id, est, te, g, lr) {
  const F = enteDatos(id); if (!F) return null; const V = F.vitrina || {}, dur = (V.dur && V.dur[est]) || BIBLIA.dur[est] || 1, fps = F.clase === 'jefe' || F.clase === 'elite' ? 8 : MF_FPS;
  const bucle = est === 'avanza' || est === 'pose', n = Math.max(1, Math.round(dur * fps)), q = bucle ? ((Math.floor(te * fps) % n) + n) % n : Math.min(n - 1, Math.max(0, Math.floor(te * fps)));
  const k = id + '|' + est + '|' + q + '|' + g + '|' + (lr || 1), hay = MF.cache.get(k);
  if (hay) { MF.cache.delete(k); MF.cache.set(k, hay); MF.ult[id] = hay; return hay; }
  const peso = F.clase === 'jefe' || F.clase === 'elite' ? 2 : 1; if (MF.horneo + peso > 3 && MF.ult[id]) return MF.ult[id];      // tope de horneos por cuadro (un jefe cuenta dos). Mientras, sale el último cuadro que tenía
  MF.horneo += peso; let R = null; try { R = kitCuerpo(id, est, q / fps, { t: q / fps, g, lr }); } catch (e) { MF.fallo++; return MF.ult[id] || null; }
  if (!R || !R.bb) return MF.ult[id] || null;
  const M4 = 4, x0 = Math.max(0, Math.floor(R.ox + R.bb.x0) - M4), y0 = Math.max(0, Math.floor(R.oy + R.bb.y0) - M4), x1 = Math.min(R.c.width, Math.ceil(R.ox + R.bb.x1) + M4), y1 = Math.min(R.c.height, Math.ceil(R.oy + R.bb.y1) + M4);
  const c = document.createElement('canvas'); c.width = Math.max(1, x1 - x0); c.height = Math.max(1, y1 - y0); c.getContext('2d').drawImage(R.c, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
  const res = { c, ox: R.ox - x0, oy: R.oy - y0, h: R.bb.y1 - R.bb.y0, w: R.bb.x1 - R.bb.x0 }; MF.cache.set(k, res); MF.px += c.width * c.height; MF.ult[id] = res;
  for (const [kk, v] of MF.cache) { if (MF.px <= MF.tope) break; MF.cache.delete(kk); MF.px -= v.c.width * v.c.height; }      // fuera lo que hace más que no sale
  return res;
}
const mfDur = (id, est) => { const F = enteDatos(id), V = F && F.vitrina || {}; return (V.dur && V.dur[est]) || BIBLIA.dur[est] || 1; };
// El canal de desintegración que lleva esas claves, para que la escena cuente lo que pasa de verdad
function mfCanal(id, claves) { const F = enteDatos(id), L = F && F.decay || []; const i = L.findIndex(c => claves.every(k => (c.productos || []).includes(k))); return i < 0 ? undefined : i; }

// ===================== los actores =====================
// Un actor es un ente en el suelo de la sala. x e y en píxeles de la escena (y es el pie). g es el rumbo de ocho, 0 de espaldas, 90 a la derecha, 180 de frente
function mfActor(S, id, x, y, o) { const A = Object.assign({ id, x, y, vx: 0, vy: 0, g: 180, gT: -9, lr: 1, est: 'nace', te0: S.t, base: 'pose', alto: 0, vive: true }, o || {}); if (enteDatos(id)) S.act.push(A); return A; }
function mfEstado(S, A, est) { A.est = est; A.te0 = S.t; }
function mfRumbo(S, A, dx, dy, ya) { if (Math.hypot(dx, dy) < 1e-3) return; const g = dir45(Math.atan2(dx, -dy) * 180 / Math.PI); if (g === A.g) return; if (!ya && S.t - A.gT < 0.4) return; A.g = g; A.gT = S.t; if (dx) A.lr = dx < 0 ? -1 : 1; }
function mfMuere(S, A, claves, hijos) { const i = claves ? mfCanal(A.id, claves) : undefined; A.D = decayAnim(A.id, i === undefined ? {} : { canal: i }); mfEstado(S, A, 'muere'); A.vx = A.vy = 0; A.orb = null; A.hijos = hijos || null; }
function mfPaso(S, dt) {
  for (const A of S.act) { if (!A.vive) continue;
    if (A.orb) { const O = A.orb; O.a += O.w * dt; const nx = O.cx + Math.cos(O.a) * O.r, ny = O.cy + Math.sin(O.a) * O.r * 0.42; mfRumbo(S, A, nx - A.x, ny - A.y); A.x = nx; A.y = ny; }
    else if (A.vx || A.vy) { A.x += A.vx * dt; A.y += A.vy * dt; mfRumbo(S, A, A.vx, A.vy); }
    if (A.mira) mfRumbo(S, A, A.mira[0] - A.x, A.mira[1] - A.y);
    const te = S.t - A.te0, d = mfDur(A.id, A.est);
    if (A.est === 'muere' && te >= d) { A.vive = false; if (A.hijos) A.hijos(S, A); continue; }
    if (A.est !== 'muere' && A.est !== 'avanza' && A.est !== 'pose' && te >= d) mfEstado(S, A, A.vx || A.vy || A.orb ? 'avanza' : A.base);
    if (A.est === 'pose' && (A.vx || A.vy || A.orb)) mfEstado(S, A, 'avanza');
    if (A.x < -S.W * 0.2 || A.x > S.W * 1.2 || A.y < S.H * 0.3 || A.y > S.H * 1.25) A.vive = false; }
  S.act = S.act.filter(A => A.vive || A.D && S.t - A.te0 < mfDur(A.id, 'muere') + 1.2);
}
// Los productos salen espalda con espalda desde donde murió, como en la vida real (el momento se conserva)
function mfHijos(lista, v) { return (S, A) => lista.forEach(([id, ang], j) => { const B = mfActor(S, id, A.x + Math.cos(ang) * 6, A.y + Math.sin(ang) * 4, { vx: Math.cos(ang) * v * S.e, vy: Math.sin(ang) * v * S.e * 0.5 }); mfRumbo(S, B, B.vx, B.vy, true); }); }

// ===================== las escenas =====================
// Cada una dura MF_DUR. ini pone a los actores, ev es la lista de [segundo, qué pasa]. col tiñe la sala y su luz. cx es dónde mira la cámara (0 a 1 del ancho)
const MF_ESC = {
  z: { col: '#ffd23a', cx: 0.3, ini(S) { S.z = mfActor(S, 'jefeZ', S.X(0.3), S.Y(0.86), { g: 180, base: 'pose' }); },
    ev: [[1.4, (S) => { S.z.g = 135; S.z.lr = 1; }], [2.6, (S) => mfEstado(S, S.z, 'avisa')], [3.4, (S) => { mfEstado(S, S.z, 'ataca'); MF.sacude = 1; }], [4.6, (S) => { S.z.g = 225; S.z.lr = -1; }],
      [5.4, (S) => { S.z.g = 180; mfEstado(S, S.z, 'avisa'); }], [6.2, (S) => mfMuere(S, S.z, ['mu', 'mu+'], mfHijos([['muon', 2.7], ['antimuon', -0.44]], 120))]] },
  plomo: { col: '#ff8a2a', cx: 0.32, ini(S) { S.pb = mfActor(S, 'nucleo', S.X(-0.08), S.Y(0.84), { vx: 70 * S.e, base: 'pose', est: 'avanza' });
      for (let i = 0; i < 4; i++) mfActor(S, i % 2 ? 'pionmenos' : 'pion', S.X(0.3), S.Y(0.8), { orb: { cx: S.X(0.32), cy: S.Y(0.8), r: S.W * (0.13 + 0.03 * (i % 2)), w: (i % 2 ? -1 : 1) * (0.9 + 0.15 * i), a: i * 1.6 }, alto: 0 }); },
    ev: [[2.9, (S) => { S.pb.vx = 0; S.pb.g = 135; mfEstado(S, S.pb, 'pose'); }], [3.6, (S) => mfEstado(S, S.pb, 'avisa')], [4.4, (S) => { mfEstado(S, S.pb, 'ataca'); MF.sacude = 1.2; }],
      [5.2, (S) => { const n = mfActor(S, 'neutron', S.pb.x - 10, S.pb.y - 4, { vx: -55 * S.e, vy: -18 * S.e }); mfRumbo(S, n, n.vx, n.vy, true); }], [6.3, (S) => mfEstado(S, S.pb, 'recibe')],
      [6.9, (S) => { const n = mfActor(S, 'neutron', S.pb.x + 12, S.pb.y + 2, { vx: 50 * S.e, vy: 22 * S.e }); mfRumbo(S, n, n.vx, n.vy, true); }], [7.4, (S) => { S.pb.g = 180; }]] },
  omega: { col: '#b46cff', cx: 0.3, ini(S) { S.om = mfActor(S, 'omega', S.X(0.28), S.Y(0.85), { g: 135, base: 'pose' }); const k = mfActor(S, 'kaon0', S.X(0.62), S.Y(0.66), { vx: -62 * S.e, est: 'avanza' }); mfRumbo(S, k, -1, 0, true); },
    ev: [[1.8, (S) => mfEstado(S, S.om, 'avisa')], [2.6, (S) => { mfEstado(S, S.om, 'ataca'); MF.sacude = 1.1; }], [3.9, (S) => { S.om.g = 225; S.om.lr = -1; }], [4.6, (S) => mfEstado(S, S.om, 'recibe')],
      [5.4, (S) => { S.om.g = 180; }], [6.0, (S) => mfMuere(S, S.om, ['Lambda', 'K-'], mfHijos([['lambda', 3.0], ['kaonmenos', -0.14]], 90))]] },
  gota: { col: '#ff5a3a', cx: 0.3, ini(S) { S.go = mfActor(S, 'gota', S.X(0.3), S.Y(0.84), { g: 180, base: 'pose' }); S.nh = 0; },
    ev: [1.4, 2.2, 2.9, 3.5, 4.2, 4.8, 5.5, 6.1].map((s, i) => [s, (S) => { const ang = -2.6 + i * 0.85 + (i % 2) * 0.4, id = ['pion', 'pi0', 'pionmenos'][i % 3], r = S.e * 34;
      const A = mfActor(S, id, S.go.x + Math.cos(ang) * r, S.go.y + Math.sin(ang) * r * 0.45, { vx: Math.cos(ang) * 85 * S.e, vy: Math.sin(ang) * 40 * S.e }); mfRumbo(S, A, A.vx, A.vy, true);
      if (id === 'pi0') A.cae = S.t + 1.1; if (i === 3) mfEstado(S, S.go, 'ataca'); if (i === 3) MF.sacude = 0.6; }]).concat([[7, (S) => mfEstado(S, S.go, 'avisa')]]) },
  kaones: { col: '#19b4ff', cx: 0.3, ini(S) {
      S.k = mfActor(S, 'kaon', S.X(-0.06), S.Y(0.9), { vx: 95 * S.e, vy: -6 * S.e, est: 'avanza' }); mfRumbo(S, S.k, 1, 0, true);
      const k0 = mfActor(S, 'kaon0', S.X(0.7), S.Y(0.72), { vx: -70 * S.e, vy: 4 * S.e, est: 'avanza' }); mfRumbo(S, k0, -1, 0, true);
      for (let i = 0; i < 3; i++) mfActor(S, ['pion', 'pionmenos', 'pi0'][i], S.X(0.3), S.Y(0.8), { orb: { cx: S.X(0.3), cy: S.Y(0.79), r: S.W * (0.09 + 0.04 * i), w: (i % 2 ? -1 : 1) * 1.1, a: i * 2.1 } });
      const mu = mfActor(S, 'muon', S.X(0.06), S.Y(0.72), { vx: 40 * S.e, est: 'avanza' }); mfRumbo(S, mu, 1, 0, true); },
    ev: [[3.6, (S) => { if (S.k.vive) mfMuere(S, S.k, ['mu+'], mfHijos([['antimuon', -0.35], ['neutrino', 2.8]], 110)); }], [6.2, (S) => { const p = S.act.find(A => A.id === 'pi0' && A.vive); if (p) mfMuere(S, p); }]] },
};
const MF_ORDEN = ['z', 'plomo', 'omega', 'gota', 'kaones'];
function mfNueva(id, W, H, t, e) { const D = MF_ESC[id]; const S = { id, D, W, H, e, t: 0, t0: t, act: [], k: 0, X: (u) => u * W, Y: (u) => u * H, motas: [] };
  for (let i = 0; i < 26; i++) S.motas.push([((i * 97) % 101) / 101, ((i * 61) % 89) / 89, 0.3 + ((i * 37) % 10) / 14]);
  try { D.ini(S); } catch (er) { MF.fallo++; } return S; }
function mfAvanza(S, t) { const dt = Math.min(0.05, Math.max(0, t - S.t0 - S.t)); S.t = t - S.t0;
  while (S.k < S.D.ev.length && S.D.ev[S.k][0] <= S.t) { try { S.D.ev[S.k][1](S); } catch (er) { MF.fallo++; } S.k++; }
  for (const A of S.act) if (A.cae && S.t >= A.cae && A.vive && A.est !== 'muere') { A.cae = 0; mfMuere(S, A); }
  mfPaso(S, dt); }

// ===================== pintar =====================
function mfPinta(ctx, S, ox, oy, caja) {
  const orden = S.act.slice().sort((a, b) => a.y - b.y);
  for (const A of orden) { if (!A.vive) continue; const F = enteDatos(A.id); const te = S.t - A.te0, flota = F.vuela ? 1 : 0;
    const C = mfCuerpo(A.id, A.est, te, A.g, A.lr); if (!C) continue; const x = Math.round(A.x + ox), y = Math.round(A.y + oy);
    // nada pasa de un tercio del alto, así un jefe en una pantalla baja no se come el rótulo. Se mide en su pose (vitMide), para que no cambie de tamaño al moverse
    let mh = 0; try { mh = vitMide(A.id).h; } catch (er) { } const e = Math.min(S.e, (S.H * 0.34) / Math.max(20, mh || C.h)); ctx.imageSmoothingEnabled = e < 1;
    if (!(A.est === 'muere' && te > mfDur(A.id, 'muere') * 0.7)) { ctx.fillStyle = 'rgba(2,4,14,0.5)'; ctx.beginPath(); ctx.ellipse(x, y + 1, Math.max(5, C.w * e * (flota ? 0.26 : 0.36)), Math.max(2, e * (flota ? 2 : 3)), 0, 0, 6.2832); ctx.fill(); }
    if (A.est === 'nace' && typeof vitDestello === 'function') vitDestello(ctx, x, y - C.h * e * 0.5, C.h * e, Math.min(1, te / mfDur(A.id, 'nace')), kitCargaCol(F).luz);
    ctx.drawImage(C.c, Math.round(x - C.ox * e), Math.round(y - C.oy * e), Math.round(C.c.width * e), Math.round(C.c.height * e)); ctx.imageSmoothingEnabled = false; }
  for (const A of S.act) { if (!A.D || A.est !== 'muere') continue; const C = MF.ult[A.id], e = S.e, h = C ? Math.min(C.h * e, S.H * 0.34) : 40, u = Math.min(1, (S.t - A.te0) / (mfDur(A.id, 'muere') + 1.2));
    try { A.D.pinta(ctx, Math.round(A.x + ox), Math.round(A.y + oy - h * 0.5), Math.max(1, e), u, caja); } catch (er) { MF.fallo++; } }
}
// La sala de fondo, la luz de la escena y el polvo. La sala es la misma de la vitrina del bestiario (b17Fondo), así menú y bestiario comparten mano
function mfSala(ctx, S, W, H, cx, cy, t) {
  const pad = Math.round(W * 0.05);
  if (typeof b17Fondo === 'function') b17Fondo(ctx, -pad + Math.round(cx * 0.55), -pad + Math.round(cy * 0.55), W + 2 * pad, H + 2 * pad, Math.round(H * 0.6) + pad, t, '#19b4ff');      // la sala siempre del mismo color, así se hornea dos veces y no en cada escena. El color de la escena va en su luz
  else { ctx.fillStyle = '#070b22'; ctx.fillRect(0, 0, W, H); }
  const lx = S.D.cx * W + cx, ly = H * 0.8 + cy, g = ctx.createRadialGradient(lx, ly, 0, lx, ly, W * 0.36); g.addColorStop(0, kitRGBA(S.D.col, 0.2)); g.addColorStop(1, kitRGBA(S.D.col, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // los dos haces del colisionador cruzan la sala de vez en cuando, azul por la izquierda y rojo por la derecha, como en el logo
  const P = typeof PXU === 'number' ? PXU : 2, fase = (t * 0.23) % 1;
  if (fase < 0.32) { const u = fase / 0.32, y0 = Math.round(H * 0.47 + cy * 0.55); ctx.fillStyle = 'rgba(25,140,255,' + (0.55 * Math.sin(u * Math.PI)).toFixed(3) + ')'; ctx.fillRect(Math.round(-W * 0.3 + u * W * 1.3), y0, Math.round(W * 0.22), P);
    ctx.fillStyle = 'rgba(255,60,40,' + (0.55 * Math.sin(u * Math.PI)).toFixed(3) + ')'; ctx.fillRect(Math.round(W * 1.1 - u * W * 1.3), y0 + 2 * P, Math.round(W * 0.22), P); }
  for (const [a, b, v] of S.motas) { const x = ((a * W + t * 9 * v) % W + W) % W, y = H * 0.18 + ((b * H * 0.7 - t * 6 * v) % (H * 0.7) + H * 0.7) % (H * 0.7); ctx.fillStyle = 'rgba(190,220,255,' + (0.1 + 0.12 * v).toFixed(3) + ')'; ctx.fillRect(Math.round(x / P) * P, Math.round(y / P) * P, P, P); }
}
// El fondo entero del menú. Devuelve false si no puede pintar, y umenu pone el de siempre
function menuFondo(ui) {
  if (typeof enteDatos !== 'function' || typeof kitCuerpo !== 'function' || MF.fallo > 40) return false;
  const ctx = UI_CTX, W = VW, H = VH, t = ui.t, t1 = typeof performance !== 'undefined' ? performance.now() : 0; MF.horneo = 0;
  const e = Math.max(1, Math.round(H / 360 * 2) / 2);
  if (!MF.esc || MF.esc.W !== W || MF.esc.H !== H || t - MF.esc.t0 >= MF_DUR || t < MF.esc.t0) { MF.i = MF.i < 0 ? Math.floor((Date.now() / 1000) % MF_ORDEN.length) : (MF.i + 1) % MF_ORDEN.length; MF.esc = mfNueva(MF_ORDEN[MF.i], W, H, t, e); }
  const S = MF.esc; mfAvanza(S, t);
  // la cámara. Un vaivén lento, un paseo hacia el centro de la escena y el golpe de los ataques. Siempre en píxeles enteros
  const u = S.t / MF_DUR; MF.sacude = Math.max(0, MF.sacude - 0.03); const sk = MF.sacude * MF.sacude * 6 * e;
  const cx = Math.round(Math.sin(t * 0.17) * W * 0.012 + (0.5 - u) * W * 0.03 + Math.sin(t * 47) * sk), cy = Math.round(Math.sin(t * 0.23) * H * 0.008 + Math.cos(t * 53) * sk * 0.6);
  ctx.save(); ctx.imageSmoothingEnabled = false;
  mfSala(ctx, S, W, H, cx, cy, t);
  mfPinta(ctx, S, cx, cy, { x: 0, y: Math.round(H * 0.42), w: Math.round(W * 0.6), h: Math.round(H * 0.56), carta: true });
  // la sombra tras el logo, suave, para que mande el rótulo
  const lg = ctx.createRadialGradient(W * 0.16, H * 0.18, 0, W * 0.16, H * 0.18, W * 0.34); lg.addColorStop(0, 'rgba(3,5,16,0.5)'); lg.addColorStop(1, 'rgba(3,5,16,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
  // entra y sale de negro entre escenas
  const f = Math.max(0, 1 - S.t / MF_FUNDE, 1 - (MF_DUR - S.t) / MF_FUNDE); if (f > 0) { ctx.fillStyle = 'rgba(3,5,16,' + Math.min(1, f).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
  ctx.restore();
  if (t1) { MF.ms.push(performance.now() - t1); if (MF.ms.length > 240) MF.ms.shift(); }
  return true;
}
// Una escena del menú dentro de una caja, por si otra pantalla la quiere (la historia, por ejemplo). Lleva su propio estado por id
const MF_CAJAS = {};
function menuFondoEscena(ctx, id, x, y, w, h, t) {
  if (!MF_ESC[id] || typeof kitCuerpo !== 'function') return false; let S = MF_CAJAS[id]; const e = Math.max(1, Math.round(h / 360 * 2) / 2);
  if (!S || S.W !== w || S.H !== h || t - S.t0 >= MF_DUR || t < S.t0) S = MF_CAJAS[id] = mfNueva(id, w, h, t, e);
  mfAvanza(S, t); ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.imageSmoothingEnabled = false;
  mfSala(ctx, S, w, h, 0, 0, t); mfPinta(ctx, S, 0, 0, { x: 0, y: Math.round(h * 0.42), w, h: Math.round(h * 0.56), carta: true }); ctx.restore(); return true;
}
