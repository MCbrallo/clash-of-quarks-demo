'use strict';
// Five Sigma.
// El 4 de julio de 2012 ATLAS y CMS enseñaron un bulto en 125 GeV sobre un fondo que cae. Aquí ese histograma se levanta sobre la sala.
// Cada monstruo se mide. Sale su par de fotones y cae como un suceso en su barra. El bulto crece con los datos y la cuenta de sigmas sube.
// A cinco sigma el bulto revienta en una columna de luz. El Higgs se deshace en dos fotones opuestos que cruzan la sala.
// Licencia de juego: el bulto está exagerado para que se vea. El de verdad era unos pocos sucesos sobre miles de fondo.
const CS5 = { col: [0.3, 1, 0.55], oro: [1, 0.86, 0.35], foton: [1, 0.93, 0.45], nb: 22, ancho: 1, m0: 102.5, dm: 2.5, pico: 9, T: { arma: 0.55, mide: 2.45, cinco: 2.45, gg: 2.95, fin: 4.5 }, cGG: 30 };
const cs5Masa = (i) => CS5.m0 + CS5.dm * i;
const cs5Fondo = (i) => 4.4 * Math.exp(-(cs5Masa(i) - CS5.m0) / 26);
const cs5Senal = (i) => 4.2 * Math.exp(-0.5 * ((cs5Masa(i) - 125) / 1.9) ** 2);
// La base de la barra i, en metros de la sala, y su altura en unidades de z
function cs5Base(U, i) { return [U.x0 + (i + 0.5) * CS5.ancho, U.yb]; }
function cs5Alto(U, i, k, s) { const r = 0.85 + 0.3 * h1(i * 7.1, U.sem); return cs5Fondo(i) * k * r + cs5Senal(i) * s; }
(globalThis.ULTIS_REG = globalThis.ULTIS_REG || []).push({
  id: 'cincosigma', rango: 7, n: 'Five Sigma', nc: '5 Sigma', col: CS5.col, carga: 1.15, lema: '4 July 2012. A bump at 125 GeV',
  ficha: ['In 2012 ATLAS and CMS each saw a bump at 125 GeV in pairs of photons. A fluke that big happens once in 3.5 million tries.', 'That threshold, five sigma, is what physics calls a discovery. It was the Higgs boson.'],
  lic: 'The bump is drawn much taller than the real one so you can see it.',
  radio: { quien: 'Souto', l: ['Every monster is a measurement. Watch the bump at 125 grow out of the background.', 'At five sigma it stops being luck. That is a discovery.'] },
  icono(ctx, x, y, s) { const w = s / 9; for (let i = 0; i < 8; i++) { const hh = (cs5Fondo(i * 2.6) * 0.9 + cs5Senal(i * 2.6 + 0.4)) * s * 0.14; ctx.fillStyle = i === 3 ? '#ffe066' : '#4dff8c'; ctx.fillRect(Math.round(x - s * 0.45 + i * w * 1.12), Math.round(y + s * 0.38 - hh), Math.ceil(w), Math.ceil(hh)); } ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x - s * 0.45), Math.round(y + s * 0.38), Math.round(s * 0.9), Math.max(1, Math.round(s / 24))); },
  motivo(ctx, dx, cy, h, tr) { const x0 = dx + VW - 250, w = 9; for (let i = 0; i < 22; i++) { const hh = (cs5Fondo(i) * 9 + cs5Senal(i) * Math.min(1, tr * 1.6) * 9); ctx.fillStyle = i === 9 ? 'rgba(255,224,102,0.8)' : 'rgba(77,255,140,0.45)'; ctx.fillRect(x0 + i * w, Math.round(cy + h / 2 - 8 - hh), w - 2, Math.round(hh)); } },
  usa(J) { const [x, y] = ukMira(J, 7, 4); const x0 = clamp(x - 11, -LIM.x + 1, LIM.x - 23); G.parada = Math.max(G.parada || 0, 0.42); ukInv(CS5.T.fin + 0.6);
    ukSon(S => { [392, 523, 659].forEach((f, i) => S.tono({ f: [f, f], dur: 0.5, tipo: 'triangle', vol: 0.05, ret: i * 0.06, rev: 0.6 })); });
    return { uk: true, x0, yb: clamp(y - 3, LIM.y0 + 3, LIM.y1 - 6), e: 0, sem: azar() * 10, med: [], hechos: {}, capJefe: 0.1, sig: 0, gg: null }; },
  paso(U, dt) {
    U.e += dt; const e = U.e, T = CS5.T; ukInv(0.4); U.sig = 5 * Math.pow(ukFase(e, T.arma, T.cinco), 1.25);
    // la toma de datos: cada monstruo, del más cercano al más lejano, se mide. Queda sujeto mientras tanto
    if (e < T.gg) for (const m of ukVivos()) ukSujeta(m, 0.3);
    if (e >= T.arma && e < T.mide) { const vivos = ukVivos().filter(m => !U.med.some(q => q.id === m.id)).sort((a, b) => Math.hypot(a.x - U.x0 - 11, a.y - U.yb) - Math.hypot(b.x - U.x0 - 11, b.y - U.yb)), cada = Math.max(0.07, (T.mide - T.arma - 0.3) / Math.max(1, vivos.length + U.med.length));
      if (vivos.length && e - (U.tMed || 0) > cada) { const m = vivos[0]; U.tMed = e; const sen = azar() < 0.4, bin = sen ? CS5.pico + Math.round((azar() - 0.5) * 2) : Math.min(CS5.nb - 1, Math.floor(-Math.log(1 - azar() * 0.95) * 7));
        U.med.push({ id: m.id, x: m.x, y: m.y, t: e, bin, sen }); ukDana(U, m, 70, CS5.col); ukTinte(m, [0.3, 1, 0.55, 0.45], 0.4);
        ukSon(S => { S.tono({ f: [1400, 1400], dur: 0.05, tipo: 'square', vol: 0.03 }); S.tono({ f: [700 + bin * 60, 700 + bin * 60], dur: 0.08, tipo: 'triangle', vol: 0.05, ret: 0.3, rev: 0.4 }); }); } }
    if (e >= T.arma && e < T.mide && Math.floor(e * 18) !== Math.floor((e - dt) * 18)) ukSon(S => S.granos(2, 0.05, 0.06 + 0.1 * ukFase(e, T.arma, T.mide), 3000, 8000));      // el contador de sucesos, cada vez más deprisa
    // cinco sigma: la columna sale del bulto
    if (e >= T.cinco && !U.hechos.cinco) { U.hechos.cinco = true; ukGolpe(0.18, 9, 0.55); const b = cs5Base(U, CS5.pico);
      ukSon(S => { [523, 659, 784, 1047, 1319].forEach((f, i) => S.tono({ f: [f, f], dur: 0.9, tipo: 'triangle', vol: 0.07, ret: i * 0.05, rev: 0.7, sos: 0.8 })); S.tono({ f: [80, 30], dur: 1.0, vol: 0.45 }); S.ruido({ dur: 0.9, vol: 0.4, f: [4000, 200], buf: 'rosa', rev: 0.5 }); });
      for (const m of ukVivos()) { const d = Math.hypot(m.x - b[0], m.y - b[1]); ukDana(U, m, d < 9 ? 150 : 60, CS5.oro); if (!ukJefe(m) && d < 9) { const l = d || 1; m.kx += (m.x - b[0]) / l * 14; m.ky += (m.y - b[1]) / l * 14; } } }
    // el Higgs cae al suelo y se deshace en dos fotones opuestos, por el eje con más monstruos
    if (e >= T.gg && !U.gg) { const b = cs5Base(U, CS5.pico), v = ukVivos(); let mejor = 0, best = -1; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 12, ux = Math.cos(a), uy = Math.sin(a); let n = 0; for (const m of v) { const dx = m.x - b[0], dy = m.y - b[1]; if (Math.abs(dx * uy - dy * ux) < 2) n++; } if (n > best) { best = n; mejor = a; } }
      U.gg = { x: b[0], y: b[1] - 1.5, a: mejor, no: {} }; ukGolpe(0.1, 7, 0.6); ukSon(S => { S.zap(0.5, 0.12, 3200, 600, -0.6, 0.5); S.zap(0.5, 0.12, 3200, 600, 0.6, 0.5); S.tono({ f: [1600, 200], dur: 0.6, tipo: 'sawtooth', vol: 0.06, rev: 0.6 }); }); }
    if (U.gg) { const g = U.gg, s = (e - T.gg) * CS5.cGG; for (const sg of [-1, 1]) { const ux = Math.cos(g.a) * sg, uy = Math.sin(g.a) * sg;
      for (const m of ukVivos()) { if (g.no[m.id + ':' + sg]) continue; const dx = m.x - g.x, dy = m.y - g.y, sl = dx * ux + dy * uy; if (sl < 0 || sl > s) continue; if (Math.abs(dx * uy - dy * ux) < ukR(m) + 1.4) { g.no[m.id + ':' + sg] = 1; ukDana(U, m, 110, CS5.foton); if (!ukJefe(m)) { m.kx += ux * 12; m.ky += uy * 12; } tiembla(2.5); } } } }
    return e < T.fin;
  },
  pinta(U, t, dtR) {
    const e = U.e, T = CS5.T, rl = ukReal(U), arma = ukSuave(ukFase(Math.max(e, rl * 0.5), 0, T.arma)), fin = 1 - ukFase(e, T.fin - 0.7, T.fin), sen = ukSuave(ukFase(e, T.arma, T.cinco)), boom = e >= T.cinco ? e - T.cinco : -1;
    PIN.oscuro(0.3, 0.42, 0.4, 0.72 * arma * fin); { const m0 = ukS(U.x0 + CS5.nb / 2, U.yb + 1.5, 0); PIN.sombra(m0[0], m0[1], CS5.nb * M.PXM * 0.62, 70, 0.75 * arma * fin); }      // la sala se apaga como una sala de control
    // el eje: un riel de luz verde en el suelo con sus marcas cada 10 GeV
    const a0 = ukS(U.x0 - 0.3, U.yb, 0), a1 = ukS(U.x0 + (CS5.nb + 0.3) * CS5.ancho * arma, U.yb, 0); ukTubo([a0, a1], 3, CS5.col, fin);
    PIN.mancha((a0[0] + a1[0]) / 2, a0[1], (a1[0] - a0[0]) * 0.6 + 10, 26, CS5.col, 0.25 * arma * fin, 1.6);
    for (let gev = 110; gev <= 150; gev += 10) { const i = (gev - CS5.m0) / CS5.dm; if (i > CS5.nb * arma) continue; const p = ukS(U.x0 + (i + 0.5) * CS5.ancho, U.yb, 0); PIN.mancha(p[0], p[1] + 3, 4, 4, BLANCO, 0.9 * fin, 1.4); }
    // las barras: columnas de luz con volumen, que crecen. La del pico se pone dorada
    for (let i = 0; i < CS5.nb; i++) { const ap = clamp(arma * CS5.nb * 1.2 - i, 0, 1); if (ap <= 0) continue; const hh = cs5Alto(U, i, 0.7 + 0.3 * sen, sen) * ap * (boom > 0 ? Math.max(0.3, 1 - boom * 0.12) : 1) * fin, b = cs5Base(U, i), p0 = ukS(b[0], b[1], 0), p1 = ukS(b[0], b[1], hh), pico = Math.abs(i - CS5.pico) <= 1 && sen > 0.3, c = pico ? mezcla(CS5.col, CS5.oro, sen) : CS5.col, w = CS5.ancho * M.PXM * 0.78;
      ukColumna(p0, p1, w, c, (pico ? 1 : 0.8) * fin); PIN.mancha(p1[0], p1[1], w * 0.75, 5, pico ? BLANCO : mezcla(c, BLANCO, 0.5), 0.9 * fin, 1.5); PIN.mancha(p0[0], p0[1] + 3, w, 7, c, 0.35 * fin, 1.5);
      for (let k = 0.7; k < hh; k += 0.7) { const q = ukS(b[0], b[1], k); PIN.mancha(q[0], q[1], w * 0.45, 1.5, mezcla(c, BLANCO, 0.4), 0.35 * fin, 3); }      // los sucesos apilados se ven como bloques
      if (pico) foco(p1[0] + CX, p1[1] + CY, 40, CS5.oro, 1.2 * sen * fin, 0.5); }
    // la curva del ajuste, fondo más señal, con su resplandor rojo como en las figuras de la época
    if (arma > 0.6) { const pts = []; for (let k = 0; k <= 60; k++) { const i = k / 60 * (CS5.nb - 1), hh = (cs5Fondo(i) * (0.7 + 0.3 * sen) + cs5Senal(i) * sen) * (boom > 0 ? Math.max(0.3, 1 - boom * 0.12) : 1) * fin, q = ukS(U.x0 + (i + 0.5) * CS5.ancho, U.yb, hh + 0.15); q[2] = 1; pts.push(q); } ukTubo(pts, 2, [1, 0.3, 0.25], 0.8 * fin, [1, 0.8, 0.7]); }
    // los sucesos medidos: el par de fotones sale del monstruo y cae en su barra
    for (const q of U.med) { const u = (e - q.t) / 0.42; if (u < 0 || u > 1.3) continue; const b = cs5Base(U, q.bin), top = cs5Alto(U, q.bin, 0.7 + 0.3 * sen, sen) + 0.4, k = Math.min(1, u);
      for (const sg of [-1, 1]) { const pts = []; for (let j = 0; j <= 24; j++) { const s = j / 24 * k, x = q.x + (b[0] - q.x) * s, y = q.y + (b[1] - q.y) * s, z = 0.8 + (top - 0.8) * s + 3.5 * s * (1 - s), w = Math.sin(s * 30 - t * 30) * 0.35 * sg, P = ukS(x - w * 0.4, y + w, z); P[2] = 0.4 + 0.6 * j / 24; pts.push(P); }
        if (u <= 1) { ukTubo(pts, 3.6, CS5.foton, 1 - Math.max(0, u - 0.8) * 3); const hd = pts[pts.length - 1]; PIN.mancha(hd[0], hd[1], 9, 9, CS5.foton, 1, 1.5); } }
      const p = ukS(q.x, q.y, 0.6); if (u < 0.5) { PIN.anillo(p[0], p[1], 18 - 10 * u, 2, CS5.col, 1 - u * 2); PIN.mancha(p[0], p[1], 20, 20, CS5.col, 0.5 * (1 - u * 2), 1.4); }
      if (u > 0.95 && u < 1.3) { const hb = ukS(b[0], b[1], top - 0.3), k2 = 1 - (u - 0.95) / 0.35; PIN.mancha(hb[0], hb[1], 22 * k2, 14 * k2, BLANCO, k2, 1.5); if (!q.chis && SUENA) { q.chis = true; for (let n = 0; n < 8; n++) ukChispa(U, b[0], b[1], top, entV(-3, 3), entV(-1, 1), entV(2, 6), entV(0.4, 0.8), BLANCO, q.sen ? CS5.oro : CS5.col, 1.5, 16); } } }
    // la lluvia de datos del resto del mundo: sucesos que caen del techo en las barras, cada vez más deprisa
    if (e >= T.arma && e < T.mide && SUENA) { const n = Math.floor(dtR * (20 + 60 * sen) + azarV()); for (let k = 0; k < n; k++) { const s = azarV() < 0.35 * sen + 0.1, i = s ? CS5.pico + Math.round(entV(-1.4, 1.4)) : Math.min(CS5.nb - 1, Math.floor(-Math.log(1 - azarV() * 0.95) * 7)), b = cs5Base(U, i); ukChispa(U, b[0] + entV(-0.3, 0.3), b[1], cs5Alto(U, i, 0.7 + 0.3 * sen, sen) + 6, 0, 0, -8, 0.7, s ? CS5.oro : [0.7, 1, 0.8], CS5.col, 2, 30); } }
    // cinco sigma: la columna de luz del pico, ondas por el suelo y la luz que lo baña todo
    if (boom >= 0) { const b = cs5Base(U, CS5.pico), p0 = ukS(b[0], b[1], 0), kb = Math.exp(-boom / 0.9), kr = Math.exp(-boom / 0.35);
      for (let z = 0; z < 22; z += 1.2) { const q = ukS(b[0], b[1], z), w = (1 - z / 26) * (1.2 + 0.4 * Math.sin(t * 20 + z)); PIN.mancha(q[0], q[1], 26 * w, 20 * w, mezcla(CS5.oro, CS5.col, z / 22), 0.5 * kb, 1.5); }
      const top = ukS(b[0], b[1], 22); PIN.linea(p0[0], p0[1], top[0], top[1], 16 * kb + 2, CS5.oro, 0.6 * kb, 2.4); PIN.linea(p0[0], p0[1], top[0], top[1], 6 * kb + 1, BLANCO, kb, 1.4);
      for (const [v, w, c] of [[540, 6, BLANCO], [380, 4, CS5.oro], [260, 8, CS5.col]]) { const r = 12 + v * Math.pow(boom, 0.65), k = Math.max(0, 1 - boom / 1.2); if (k > 0) PIN.anilloVivo(p0[0], p0[1], r, w, c, k); }
      PIN.mancha(p0[0], p0[1], 200 * kr + 30, 110 * kr + 20, CS5.oro, 0.45 * kr, 1.4); foco(p0[0] + CX, p0[1] + CY, 260, CS5.oro, 4 * kr + 1.2 * kb, kb, top[0] + CX, top[1] + CY);
      if (!U.chis5 && SUENA) { U.chis5 = true; for (let n = 0; n < 90; n++) { const a = azarV() * 6.283, v = entV(3, 15); ukChispa(U, b[0], b[1], entV(0, 8), Math.cos(a) * v, Math.sin(a) * v, entV(3, 12), entV(0.8, 1.7), BLANCO, n % 3 ? CS5.oro : CS5.col, entV(1, 2.6), 20); } } }
    // H → γγ: dos fotones gordos que se alejan en sentidos opuestos, serpenteando, con su cabeza blanca y la estela que se apaga
    if (U.gg) { const g = U.gg, s = (e - T.gg) * CS5.cGG, c0 = ukS(g.x, g.y, 0.9), k0 = Math.exp(-(e - T.gg) / 0.2);
      PIN.mancha(c0[0], c0[1], 70 * k0 + 6, 70 * k0 + 6, CS5.oro, k0, 1.5); PIN.anillo(c0[0], c0[1], 10 + (e - T.gg) * 300, 4, CS5.foton, k0);
      for (const sg of [-1, 1]) { const ux = Math.cos(g.a) * sg, uy = Math.sin(g.a) * sg, pts = [], L = Math.min(s, 60), L0 = Math.max(0, L - 22); let hd = null;
        for (let j = 0; j <= 90; j++) { const q = L0 + j / 90 * (L - L0), w = Math.sin(q * 4.2 - t * 18) * 0.8, x = g.x + ux * q - uy * w, y = g.y + uy * q + ux * w; if (Math.abs(x) > LIM.x + 3 || y < LIM.y0 - 3 || y > LIM.y1 + 3) break; const P = ukS(x, y, 0.9); P[2] = Math.max(0, 1 - (L - q) / 22); pts.push(P); hd = P; }
        ukTubo(pts, 8, CS5.foton, fin); if (hd && s < 70) { PIN.mancha(hd[0], hd[1], 38, 38, CS5.foton, 0.8 * fin, 1.4); PIN.mancha(hd[0], hd[1], 12, 12, BLANCO, fin, 1.6); foco(hd[0] + CX, hd[1] + CY, 50, CS5.foton, 2 * fin, 0.8 * fin); } } }
    if (e < T.fin - 0.4) ukCamara(U.x0 + CS5.nb / 2, U.yb + 2, 0.5); ukPunch(e, T.cinco, 0.1); ukPunch(e, T.gg, 0.06);
    ukPintaChispas(U, dtR);
  },
  // los rótulos del histograma en la capa 2D: el eje, el 125 y la cuenta de sigmas que sube
  pintaArriba(U, t) { if (ukTapado(U)) return;
    const e = U.e, T = CS5.T, fin = 1 - ukFase(e, T.fin - 0.7, T.fin); if (fin <= 0) return; const ctx = UI_CTX; ctx.globalAlpha = fin;
    for (let gev = 110; gev <= 150; gev += 10) { const p = ukS(U.x0 + ((gev - CS5.m0) / CS5.dm + 0.5) * CS5.ancho, U.yb, 0); ktxF(String(gev), p[0], p[1] + 7, KE.dato, gev === 120 || gev === 130 ? '#bfffd4' : '#7dd99a', 'center'); }
    ukPanel(e < T.cinco ? [['H → γγ', 26, '#ffffff'], ['ATLAS and CMS, 2012', 15, '#bfffd4'], ['each monster is one event', 13, '#7dd99a'], ['background falls, signal bumps', 13, '#7dd99a']] : [['p < 3 × 10^-7', 22, '#ffe066'], ['a fluke this big: 1 in 3.5 million', 13, '#ffffff'], ['the Higgs boson, 125 GeV', 13, '#bfffd4']]);
    const pa = ukS(U.x0 + CS5.nb * CS5.ancho, U.yb, 0); ktxF('m(γγ) GeV', pa[0], pa[1] + 22, KE.dato, '#7dd99a', 'right');
    const b = cs5Base(U, CS5.pico), ps0 = ukS(b[0], b[1], cs5Alto(U, CS5.pico, 1, ukFase(e, T.arma, T.cinco)) + 1.4), cinco = e >= T.cinco, ps = ukSeguro(ps0[0], ps0[1] - 60);
    if (e > T.arma * 0.6) { const sig = Math.min(5, U.sig), tam = cinco ? 40 + 8 * Math.exp(-(e - T.cinco) * 4) : 26 + sig * 2; ktxF(cinco ? '5σ' : sig.toFixed(1) + 'σ', ps[0], ps[1], ke('rotulo', Math.round(tam)), cinco ? '#ffe066' : '#bfffd4', 'center');
      ktxF(cinco ? 'DISCOVERY   1 in 3.5 million' : 'local significance', ps[0], ps[1] + tam + 4, ke('titulo', cinco ? 16 : 13), cinco ? '#ffffff' : '#7dd99a', 'center'); }
    if (U.gg && e - T.gg < 1.2) { const g0 = ukS(U.gg.x, U.gg.y, 1.6), g = ukSeguro(g0[0], g0[1] + 20); ktxF('H → γγ', g[0], g[1] + 26, ke('rotulo', 24), '#fff1a8', 'center'); }
  },
  pintaUI(U, ctx, tr) { ukUI(U, this, ctx, tr); },
});
