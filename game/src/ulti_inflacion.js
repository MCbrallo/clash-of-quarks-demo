'use strict';
// una línea de la rejilla del espacio es una banda de luz con cuerpo y textura que corre, y un núcleo fino de su color. Antes eran hilos blancos
function rejaIF(p, q, w, col, fade) { if (fade <= 0.02) return; const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
  if (!PIN.efectoR) { PIN.linea(p[0], p[1], q[0], q[1], 1.2, col, 0.8 * fade, 3); return; }
  PIN.efectoR(mx, my, dx / l, dy / l, l / 2, w * 2.6, col, 0.22 * fade, 7, 0.02, 1.6, 0); PIN.efectoR(mx, my, dx / l, dy / l, l / 2, w, col, 0.75 * fade, 6, 0.02, 0.7, l / 26); PIN.efectoR(mx, my, dx / l, dy / l, l / 2, Math.max(1, w * 0.34), mezcla(col, BLANCO, 0.3), 0.85 * fade, 7, 0.02, 1, 0); }
// Cosmic Inflation.
// No es una explosión desde un punto. Es el espacio entero que se estira. La rejilla del suelo crece sin parar, todo se aleja de todo
// y lo que está más lejos se aleja más deprisa (ley de Hubble, v = H d). Las motas cuánticas se estiran hasta ser manchas enormes.
// Al acabar la inflación su energía se vuelve partículas por toda la sala a la vez (recalentamiento). La sopa se enfría del blanco al rojo
// y cuando se hace transparente queda el fondo de microondas, con sus manchas calientes y frías. Las calientes queman un rato.
// Licencia de juego: el observador eres tú, por eso todo se aleja de ti. Desde cualquier otro punto se vería igual.
const IF = { rojo: [1, 0.36, 0.22], azul: [0.25, 0.5, 1], oro: [1, 0.85, 0.5], blanco: [1, 0.98, 0.92], T: { foam: 0.55, infla: 1.75, recal: 1.75, claro: 3.0, fin: 4.9 }, mot: 90 };
const ifLnA = (e) => 4.6 * ukSuave(ukFase(e, IF.T.foam, IF.T.infla));      // ln a(t). En pantalla crece unas cien veces. En el universo fueron al menos 60 e-folds
// Las manchas del fondo de microondas. Salen de las mismas motas que estiró la inflación, cada una con su signo
function ifManchas(U) { if (U.cmb) return U.cmb; const L = []; for (let i = 0; i < IF.mot; i++) { const a = h1(i, U.sem) * 6.283, r = Math.sqrt(h1(i, U.sem + 1)); L.push({ x: U.ox + Math.cos(a) * r * 18.5, y: U.oy + Math.sin(a) * r * 10, r: 1.2 + 2.2 * h1(i, U.sem + 2), s: h1(i, U.sem + 3) < 0.5 ? 1 : -1, k: 0.5 + 0.5 * h1(i, U.sem + 4) }); } return (U.cmb = L); }
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'inflacion', rango: 10, n: 'Cosmic Inflation', nc: 'Big Bang', col: IF.rojo, carga: 1.4, lema: 'Space doubles, again and again',
  ficha: ['In its first 10^-32 seconds space grew at least 10^26 times. Everything moved away from everything, faster with distance.', 'Its quantum ripples were stretched into the hot and cold spots of the microwave background, still glowing at 2.725 K.'],
  lic: 'Here everything flees from you. From any other point it would look the same.',
  radio: { quien: 'Souto', l: ['No explosion. Space itself is stretching, and the farther things are the faster they leave.', 'Its tiny quantum ripples become the hot and cold spots we still see in the sky.'] },
  icono(ctx, x, y, s) { for (let i = 0; i < 26; i++) { const a = h1(i, 2) * 6.283, r = Math.sqrt(h1(i, 3)) * s * 0.42, w = s * (0.05 + 0.07 * h1(i, 4)); ctx.fillStyle = h1(i, 5) < 0.5 ? 'rgba(255,92,56,0.9)' : 'rgba(64,128,255,0.9)'; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.6, w * 1.3, w, 0, 0, 6.283); ctx.fill(); } ctx.strokeStyle = 'rgba(255,240,220,0.9)'; ctx.lineWidth = Math.max(1, s / 24); ctx.beginPath(); ctx.ellipse(x, y, s * 0.46, s * 0.3, 0, 0, 6.283); ctx.stroke(); },
  motivo(ctx, dx, cy, h, tr) { const x0 = dx + VW - 170, sc = Math.exp(tr * 2.4); ctx.strokeStyle = 'rgba(255,200,170,0.4)'; ctx.lineWidth = 1; for (let k = -6; k <= 6; k++) { const xx = x0 + k * 6 * sc; if (Math.abs(xx - x0) > 160) continue; ctx.beginPath(); ctx.moveTo(xx, cy - h / 2); ctx.lineTo(xx, cy + h / 2); ctx.stroke(); } for (let i = 0; i < 18; i++) { const a = h1(i, 9) * 6.283, r = h1(i, 8) * 30 * sc; if (r > 150) continue; ctx.fillStyle = h1(i, 7) < 0.5 ? 'rgba(255,92,56,0.7)' : 'rgba(64,128,255,0.7)'; ctx.beginPath(); ctx.arc(x0 + Math.cos(a) * r, cy + Math.sin(a) * r * 0.3, 2 + sc * 0.8, 0, 6.283); ctx.fill(); } },
  usa(J) { G.parada = Math.max(G.parada || 0, 0.45); ukInv(IF.T.fin + 0.6);
    ukSon(S => { S.tono({ f: [30, 32], dur: 0.6, vol: 0.2 }); S.ruido({ dur: 0.6, vol: 0.08, f: [5000, 9000], buf: 'crepita', at: 0.3 }); });
    return { uk: true, ox: J.x, oy: J.y, e: 0, r0: {}, hechos: {}, capJefe: 0.14, sem: azar() * 10 }; },
  paso(U, dt) {
    U.e += dt; const e = U.e, T = IF.T; ukInv(0.4);
    if (e >= T.foam && !U.hechos.infla) { U.hechos.infla = true; const d = T.infla - T.foam; ukSon(S => { S.tono({ f: [40, 2400], dur: d, tipo: 'sawtooth', vol: 0.07, lp: [200, 6000], at: d * 0.8, sos: 0.95 }); S.tono({ f: [80, 4800], dur: d, tipo: 'triangle', vol: 0.05, at: d * 0.8, sos: 0.95, rev: 0.4 }); S.ruido({ dur: d, vol: 0.25, f: [100, 7000], buf: 'rosa', at: d * 0.85, sos: 0.95 }); }); }
    // la inflación: todo se aleja del observador con v = H d. Lo de más lejos corre más. Al estirarse, la luz que traen se va al rojo
    if (e >= T.foam && e < T.recal) { const lnA = ifLnA(e), k = 1 + 1.6 * (1 - Math.exp(-lnA * 0.8));
      for (const m of ukVivos()) { if (!U.r0[m.id]) U.r0[m.id] = [m.x - U.ox, m.y - U.oy]; const r = U.r0[m.id];
        if (!ukJefe(m)) { ukPon(m, U.ox + r[0] * k, U.oy + r[1] * k); ukSujeta(m, 0.3); } ukTinte(m, [1, 0.3, 0.15, 0.55 * ukFase(e, T.foam, T.recal)], 0.15); ukDana(U, m, 22 * dt, IF.rojo); } }
    // el recalentamiento: el campo que inflaba se vuelve partículas en todas partes a la vez. Pega a todo lo que hay en la sala
    if (e >= T.recal && !U.hechos.recal) { U.hechos.recal = true; ukGolpe(0.2, 11, 1);
      ukSon(S => { S.ruido({ dur: 2.2, vol: 0.55, f: [9000, 300], buf: 'blanco', at: 0.01, sos: 0.7, rev: 0.7 }); S.tono({ f: [60, 22], dur: 2, vol: 0.5 }); [262, 392, 523, 659, 784].forEach((f, i) => S.tono({ f: [f * 2, f], dur: 2.4, tipo: 'sawtooth', vol: 0.03, lp: [6000, 400], ret: 0.05 * i, rev: 0.8 })); if (S.choque) S.choque(U.ox, U.oy); });
      for (const m of ukVivos()) { ukDana(U, m, 170, IF.blanco); if (!ukJefe(m)) { m.atur = 0.6; } } }
    // el fondo de microondas: las manchas calientes queman a lo que esté encima
    if (e >= T.claro && e < T.fin - 0.3) { if (!U.hechos.claro) { U.hechos.claro = true; ukSon(S => { S.tono({ f: [180, 160], dur: 1.6, tipo: 'sine', vol: 0.08, at: 0.4, rev: 0.8 }); S.tono({ f: [270, 240], dur: 1.6, tipo: 'sine', vol: 0.05, at: 0.5, rev: 0.8 }); }); }
      for (const m of ukVivos()) for (const c of ifManchas(U)) { if (c.s < 0) continue; if (Math.hypot((m.x - c.x) / c.r, (m.y - c.y) / (c.r * 0.7)) < 1) { ukDana(U, m, 55 * c.k * dt, IF.rojo); break; } } }
    return e < T.fin;
  },
  pinta(U, t, dtR) {
    const e = U.e, T = IF.T, rl = ukReal(U), lnA = ifLnA(e), a = Math.exp(lnA), O = ukS(U.ox, U.oy, 0), cx = VW / 2, cy = VH / 2;
    const foam = ukSuave(clamp(Math.max(e, rl * 0.6) / T.foam, 0, 1)), infl = e < T.recal ? 1 : 0, rec = e >= T.recal ? e - T.recal : -1, claro = ukFase(e, T.claro - 0.3, T.claro + 0.2), fin = 1 - ukFase(e, T.fin - 0.8, T.fin);
    const temp = rec < 0 ? 1 : clamp(1 - (e - T.recal) / (T.claro - T.recal), 0, 1);      // la temperatura de la sopa, de 1 (blanco) a 0 (transparente)
    if (infl && e > T.foam) PIN.zoom(O[0], O[1], 1 + 0.75 * (1 - Math.exp(-lnA * 0.6)));      // el suelo entero se estira de verdad alrededor de ti
    PIN.oscuro(0.3, 0.32, 0.45, (e < T.recal ? 0.85 * foam : 0.85 * (1 - claro) + 0.45 * claro) * fin);      // antes de todo, la oscuridad. Al final queda la sala en penumbra con el fondo encima
    // la rejilla del espacio en tres escalas que se encadenan: al crecer, cada una sale de pantalla y la siguiente toma su sitio. Nunca hay un centro que explota
    if (infl) for (let lv = 0; lv < 3; lv++) { const z = (lnA / Math.log(4) + lv) % 3, esc = 1.6 * Math.pow(4, z) / 4, alv = Math.sin(Math.PI * z / 3) * foam * clamp((esc - 0.4) / 0.8, 0, 1), n = Math.ceil(20 / esc);
      if (alv < 0.03 || n > 60) continue; const col = mezcla([0.35, 0.55, 1], IF.oro, z / 3), sube = 0.3 + 0.7 * ukFase(e, T.foam, T.infla);
      for (let i = -n; i <= n; i++) { const g = i * esc; if (Math.abs(g) > 30) continue; const fade = alv * sube * (1 - Math.abs(g) / 30);
        let p = ukS(U.ox + g, U.oy - 16, 0), q = ukS(U.ox + g, U.oy + 16, 0); rejaIF(p, q, 1.8 + 2.4 * z, col, fade);
        if (Math.abs(g) < 17) { p = ukS(U.ox - 30, U.oy + g, 0); q = ukS(U.ox + 30, U.oy + g, 0); rejaIF(p, q, 1.8 + 2.4 * z, col, fade); } }
      // los nudos de la rejilla, puntos de luz con cuerpo donde se cruzan las líneas. Al estirarse el espacio se separan
      if (esc >= 0.9) { let nn = 0; for (let i = -n; i <= n && nn < 240; i++) { const gx = i * esc; if (Math.abs(gx) > 15) continue; for (let j = -n; j <= n && nn < 240; j++) { const gy = j * esc; if (Math.abs(gy) > 10) continue; nn++;
        const fade = alv * sube * (1 - Math.hypot(gx, gy) / 30), p = ukS(U.ox + gx, U.oy + gy, 0), fl = 0.8 + 0.2 * Math.sin(t * 6 + i * 1.3 + j * 0.7); PIN.mancha(p[0], p[1], 8 + 7 * z, 6 + 5 * z, col, 0.95 * fade * fl, 1.6); PIN.disco(p[0], p[1], 1.8 + 1.4 * z, mezcla(col, BLANCO, 0.45), fade); } } } }
    // las motas cuánticas: aparecen pequeñas, se estiran con el espacio y siempre nacen nuevas pequeñas. Ese es el origen de las manchas del cielo
    if (infl) for (let lv = 0; lv < 3; lv++) { const z = (lnA / Math.log(4) + lv) % 3, esc = Math.pow(4, z) / 4, alv = Math.sin(Math.PI * z / 3) * foam;
      for (let i = 0; i < 45; i++) { const sx = (h1(i + lv * 50, 7) - 0.5) * 30 * esc, sy = (h1(i + lv * 50, 8) - 0.5) * 18 * esc, d = Math.hypot(sx, sy); if (d > 34) continue; const p = ukS(U.ox + sx, U.oy + sy, 0), r = (1.5 + 3 * h1(i, 9)) * esc * 2, c = h1(i + lv * 50, 5) < 0.5 ? IF.rojo : IF.azul, fl = 0.6 + 0.4 * Math.sin(t * (20 + i) + i);
        PIN.mancha(p[0], p[1], Math.min(60, r * 1.5), Math.min(40, r), c, 0.5 * alv * fl, 1.4); if (r < 10) PIN.punto(p[0], p[1], BLANCO, alv * fl, 1); } }
    // lo que se aleja: cada monstruo deja una estela hacia ti que se enrojece (corrimiento al rojo)
    if (infl && e > T.foam) for (const id in U.r0) { const m = G.mon.find(q => q.id === +id); if (!m || m.muerto) continue; const r = U.r0[id], k = ukFase(e, T.foam, T.recal), pts = []; for (let j = 0; j <= 6; j++) { const s = 1 - j * 0.08 * k, q = ukS(U.ox + (m.x - U.ox) * s, U.oy + (m.y - U.oy) * s, 0.5); q[2] = 1 - j / 6; pts.push(q); } ukTubo(pts, 3, mezcla(IF.oro, IF.rojo, k), 0.7 * k, false); }
    // el recalentamiento: la sala entera se enciende a la vez, sin centro, y hierve de partículas
    if (rec >= 0 && e < T.claro + 0.4) { const col = temp > 0.66 ? mezcla(IF.oro, IF.blanco, Math.min(0.4, (temp - 0.66) * 3)) : temp > 0.33 ? mezcla(IF.rojo, IF.oro, (temp - 0.33) * 3) : mezcla([0.5, 0.08, 0.05], IF.rojo, temp * 3), dens = (1 - claro);
      PIN.mancha(cx, cy, VW * 0.9, VH * 0.9, col, 0.36 * dens, 0.35);      /* la sala arde sin quemarse en blanco */ PIN.mancha(cx, cy, VW * 0.7, VH * 0.6, col, 0.35 * dens * (0.9 + 0.1 * Math.sin(t * 30)), 0.6);
      for (let i = 0; i < 110; i++) { const qc = [QR, QG, QB, IF.oro][i % 4], px2 = ((h1(i, 13) * VW + t * (120 + 260 * h1(i, 14)) * (h1(i, 15) < 0.5 ? 1 : -1)) % VW + VW) % VW, py2 = ((h1(i, 16) * VH + Math.sin(t * 7 + i) * 30 + t * 90 * (h1(i, 17) - 0.5)) % VH + VH) % VH; PIN.mancha(px2, py2, 11 + 6 * temp, 11 + 6 * temp, qc, 0.9 * dens, 1.4); PIN.punto(px2, py2, BLANCO, dens, 2); }      // quarks y gluones de todos los colores
      for (let i = 0; i < 70; i++) { const px = ((h1(i, 3) * VW + t * (80 + 300 * h1(i, 4)) * (h1(i, 5) < 0.5 ? 1 : -1)) % VW + VW) % VW, py = ((h1(i, 6) * VH + t * (60 + 200 * h1(i, 7)) * (h1(i, 8) < 0.5 ? 1 : -1)) % VH + VH) % VH; PIN.mancha(px, py, 6 + 4 * temp, 6 + 4 * temp, BLANCO, 0.7 * dens * (0.4 + temp), 1.6); PIN.punto(px, py, BLANCO, dens, 2); }
      foco(cx + CX, cy + CY, 420, col, 2 * dens * (0.4 + temp), 0.5 * dens);
      if (rec < 0.12) PIN.mancha(cx, cy, VW, VH, IF.blanco, 0.5 * (1 - rec / 0.12), 0.2); }
    // el fondo de microondas: manchas calientes y frías en el suelo, del mismo dibujo que las motas estiradas, y un grano fino por encima
    if (e >= T.claro - 0.3) { const al = claro * fin, el = []; for (let i = 0; i <= 48; i++) { const a2 = i / 48 * 6.283, q = ukS(U.ox + Math.cos(a2) * 19, U.oy + Math.sin(a2) * 10.5, 0); el.push(q); } ukTubo(el, 6, IF.oro, 0.85 * al, BLANCO, 0.6);      // el borde del mapa del cielo, la elipse de Mollweide de las figuras de Planck
      for (const c of ifManchas(U)) { if (((c.x - U.ox) / 19) ** 2 + ((c.y - U.oy) / 10.5) ** 2 > 1) continue; const p = ukS(c.x, c.y, 0), r = c.r * M.PXM, col = c.s > 0 ? IF.rojo : IF.azul, late = c.s > 0 ? 0.85 + 0.15 * Math.sin(t * 5 + c.x) : 1; PIN.mancha(p[0], p[1], r * 1.4, r * 0.8, col, 0.75 * al * c.k * late, 1.1); PIN.mancha(p[0], p[1], r * 0.6, r * 0.35, c.s > 0 ? IF.oro : [0.5, 0.75, 1], 0.5 * al * c.k, 1.5); }
      for (let i = 0; i < 260; i++) { const x = U.ox + (h1(i, U.sem + 9) - 0.5) * 50, y = U.oy + (h1(i, U.sem + 10) - 0.5) * 28, p = ukS(x, y, 0); PIN.punto(p[0], p[1], h1(i, 11) < 0.5 ? [1, 0.6, 0.4] : [0.5, 0.7, 1], 0.5 * al, 1); }
      if (e < T.claro + 0.6) { const u = ukFase(e, T.claro - 0.3, T.claro + 0.6); PIN.anilloVivo(O[0], O[1], 30 + 700 * u, 6, IF.oro, 1 - u); } }      // la luz se suelta: el último frente de la sopa opaca
    ukPintaChispas(U, dtR);
  },
  pintaArriba(U, t) { if (ukTapado(U)) return;
    const e = U.e, T = IF.T, ctx = UI_CTX, cx = 22, n = Math.round(60 * ukFase(e, T.foam, T.infla)), fin = 1 - ukFase(e, T.fin - 0.8, T.fin); ctx.globalAlpha = fin;
    if (e >= T.foam * 0.6 && e < T.recal + 0.2) { ktxF('×10^' + Math.round(n * 0.434), cx, 124, ke('rotulo', 34), '#ffe2b8', 'left'); ktxF(n + ' e-folds in 10^-32 s', cx, 162, ke('titulo', 16), '#ffffff', 'left'); ktxF('v = H × d', cx, 184, ke('titulo', 16), '#ffb59a', 'left'); ktxF('the farther, the faster', cx, 204, KE.cuerpo, '#ffb59a', 'left'); }
    else if (e >= T.recal && e < T.claro) { ktxF('REHEATING', cx, 124, ke('rotulo', 32), '#ffffff', 'left'); ktxF('the field turns into particles', cx, 160, KE.cuerpo, '#ffe2b8', 'left'); ktxF('everywhere at once', cx, 178, KE.cuerpo, '#ffe2b8', 'left'); }
    else if (e >= T.claro && e < T.fin) { ktxF('2.725 K', cx, 124, ke('rotulo', 34), '#ffd2c2', 'left'); ktxF('380,000 years on, light got free', cx, 162, KE.cuerpo, '#ffffff', 'left'); ktxF('and it still glows', cx, 180, KE.cuerpo, '#ffffff', 'left'); ktxF('spots differ by 1 in 100,000', cx, 200, KE.cuerpo, '#a9c4ff', 'left'); }
  },
  pintaUI(U, ctx, tr) { ukUI(U, this, ctx, tr); },
});
