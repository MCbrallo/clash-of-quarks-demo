'use strict';
// Generador de Van de Graaff. Invocación. Una correa de goma sube carga sin parar hasta una cúpula de metal. La carga se queda por fuera de la cúpula
// y el campo a su alrededor crece. Cuando pasa de unos 3 millones de voltios por metro, el aire deja de aislar y salta una chispa al blanco más cercano con carga.
// Robert Van de Graaff, 1929. Daña por la fuerza electromagnética, así que solo a lo que tiene carga. Lo neutro no atrae la chispa.
const VG_DUR = 10, VG_CARGA = 1.05, VG_ALC = 8, VG_DANO = 34, VG_H = 2.6, VG_R = 0.8;
reg11('vandegraaff', {
  n: 'Van de Graaff', c: 'Van de Graaff', d: 'A generator that sparks at charged monsters', corto: 'Generator that throws sparks at charged monsters',
  ficha: 'Plants a Van de Graaff generator for ten seconds. Its belt piles charge on the dome until the air breaks down and a spark leaps to the nearest charged monster.',
  fis: 'A rubber belt carries charge up to a metal dome, where it sits on the outside. When the electric field passes about 3 million volts per metre, the air conducts and a spark jumps.',
  lic: 'A real spark jumps to whatever is closest and best grounded. Here it picks the nearest monster with charge.',
  rar: 2, cd: 15, acc: 3, radio: { q: 'varela', l: 'The belt piles charge on the dome until the air cannot hold it. | Then the air breaks. Three million volts per metre, give or take.' },
  usa(J, E) {
    const A = apunta11(J, E, 6);
    son9(S => { const p = S.pan(A.x, A.y); S.tono({ f: [80, 80], dur: VG_DUR, tipo: 'sawtooth', vol: 0.018, lp: [400, 400], trem: 9, at: 0.4, sos: 0.95, pan: p }); S.tono({ f: [900, 200], dur: 0.25, tipo: 'triangle', vol: 0.06, pan: p }); S.tono({ f: [120, 40], dur: 0.3, vol: 0.4, ret: 0.25, pan: p }); });
    return { x: A.x, y: A.y, q: 0, arcos: [], cae: 0.25, cayo: 0, corona: 0, n: 0 };
  },
  paso(c, dt) {
    const ed = G.t - c.t0;
    if (!c.cayo && ed >= c.cae) { c.cayo = G.t; golpe11(c.x, c.y, { col: [0.75, 0.85, 1], f: 1, z: 0.1, grieta: true, tiembla: 2 }); }
    if (ed > 0.4 && ed < VG_DUR) { c.q = Math.min(1, c.q + dt / VG_CARGA);
      if (c.q >= 1) { const o = cerca9(c.x, c.y, VG_ALC, (m) => cargado11(m));
        if (o) { c.q = 0; c.n++; const sem = azarV() * 99; c.arcos.push({ t: G.t, x: o.x, y: o.y, z: TIPOS[o.t] ? (TIPOS[o.t].alto || 30) / M.PXM * 0.45 : 1, sem, id: o.id });
          pega9(o, 0, VG_DANO, c.x, c.y); o.atur = Math.max(o.atur || 0, 0.25); golpe11(o.x, o.y, { col: [0.75, 0.88, 1], f: 1.3, z: 0.9, para: 0.05, tiembla: 2.4 });
          son9(S => { const p = S.pan(o.x, o.y); S.ruido({ dur: 0.012, vol: 0.8, f: [10000, 7000], tipo: 'highpass', pan: p }); S.zap(0.28, 0.16, 5000, 400, p, 0.5); S.tono({ f: [140, 45], dur: 0.35, vol: 0.4, pan: p }); }); }
        else if (G.t - c.corona > 0.4) { c.corona = G.t; son9(S => S.ruido({ dur: 0.3, vol: 0.06, f: [5000, 7000], q: 3, buf: 'crepita', pan: S.pan(c.x, c.y) })); } } }      // sin blanco, la cúpula chisporrotea en corona
    c.arcos = c.arcos.filter(a => G.t - a.t < 0.45);
    return ed < VG_DUR + 0.5;
  },
  pinta(c, t, dtR, P3) {
    const ed = t - c.t0, cae = clamp(ed / c.cae, 0, 1), z = 4 * (1 - cae * cae), k = ed > VG_DUR ? clamp(1 - (ed - VG_DUR) / 0.5, 0, 1) : 1, x = c.x, y = c.y, q = c.q;
    const g = P3(x, y, 0), base = P3(x, y, z + 0.1), top = P3(x, y, z + VG_H - VG_R), cup = P3(x, y, z + VG_H - VG_R * 0.4);
    PIN.sombra(g[0], g[1], 20 * (1 - z / 8), 8, 0.5 * k);
    // la base y la columna aislante, con la correa que sube a la izquierda y baja a la derecha. Los puntos son la carga que sube.
    PIN.disco(base[0], base[1], 14, [0.3, 0.33, 0.4], 0.55 * k); PIN.anillo(base[0], base[1], 14, 2, ACERO11, 0.8 * k);
    for (const sg of [-1, 1]) { PIN.linea(base[0] + sg * 6, base[1], top[0] + sg * 6, top[1], 3, [0.85, 0.75, 0.55], 0.55 * k, 1.6); }
    PIN.linea(base[0], base[1], top[0], top[1], 9, [0.7, 0.62, 0.45], 0.18 * k, 2);
    for (let i = 0; i < 6; i++) { const u = ((t * 1.6 + i / 6) % 1), px = base[0] - 6 + (top[0] - base[0]) * u, py = base[1] + (top[1] - base[1]) * u; PIN.mancha(px, py, 3, 3, [1, 0.9, 0.5], 0.9 * k, 1.5); PIN.punto(px, py, BLANCO, k, 1.5); }
    // la cúpula: un globo de metal con su reflejo, que se enciende de azul con la carga. Por fuera, la carga que se ve como brillo en la piel
    const R = VG_R * M.PXM * 1.25; PIN.sombra(cup[0], cup[1] + 4, R, R * 0.9, 0.25 * k); PIN.mancha(cup[0], cup[1], R * 1.1, R, [0.55, 0.62, 0.75], 0.45 * k, 1.3); PIN.mancha(cup[0] - R * 0.35, cup[1] - R * 0.35, R * 0.35, R * 0.3, BLANCO, 0.7 * k, 1.5); PIN.anillo(cup[0], cup[1], R, 2.4, [0.8, 0.88, 1], 0.9 * k);
    PIN.mancha(cup[0], cup[1], R * (1.3 + 0.6 * q), R * (1.2 + 0.6 * q), [0.45, 0.6, 1], (0.15 + 0.6 * q * q) * k, 1.6); foco(cup[0] + CX, cup[1] + CY, 40 + 40 * q, [0.5, 0.65, 1], (0.5 + 2.2 * q * q) * k, 0.6 * q * k);
    // la carga a punto de saltar: chispitas de corona en la piel de la cúpula que suben con el campo
    const nc = Math.floor(q * q * 6); for (let i = 0; i < nc; i++) { const a = h1(i, Math.floor(t * 18)) * 6.283, l = 6 + 10 * q * h1(i + 3, Math.floor(t * 18)); const px = cup[0] + Math.cos(a) * R, py = cup[1] + Math.sin(a) * R * 0.9; relampago(px, py, px + Math.cos(a) * l, py + Math.sin(a) * l, i * 7 + Math.floor(t * 30), 3, 1.6, [0.8, 0.88, 1], 0.9 * k, 0.3, 2.5); }
    if (ed < VG_DUR) rotulo9('vg' + c.t0, x, y + VG_H + 1.2, Math.round(q * 3) + ' MV', [0.7, 0.82, 1]);
    // la chispa: un rayo gordo, con ramas, que se rehace cada pocos milisegundos, y el canal de aire que queda brillando
    for (const a of c.arcos) { const u = (t - a.t) / 0.45, w = 1 - u, m = G.mon.find(o => o.id === a.id), tx = m && !m.muerto ? m.x : a.x, ty = m && !m.muerto ? m.y : a.y, d = P3(tx, ty, a.z);
      if (typeof fxBanda === 'function') fxBanda(cup[0], cup[1], d[0], d[1], 10 * w + 2, [0.55, 0.7, 1], 0.6 * w);
      relampago(cup[0], cup[1], d[0], d[1], a.sem + Math.floor(t * 40), 14 * w + 4, 5 * w + 1.5, [0.85, 0.92, 1], w, 0.7, 5); relampago(cup[0], cup[1], d[0], d[1], a.sem + 11 + Math.floor(t * 40), 10, 2, BLANCO, w, 0.4, 2);
      PIN.mancha(d[0], d[1], 26 * w + 6, 26 * w + 6, [0.75, 0.85, 1], w, 1.4); foco(d[0] + CX, d[1] + CY, 60, [0.6, 0.75, 1], 2.6 * w, 1 * w, cup[0] + CX, cup[1] + CY); }
  },
  icono(q) { base9(q); ic9(q, rect9(24, 22, 8, 22), '#c9b48a', '#8a7650', '#fff0c8'); ic9(q, elip9(28, 44, 12, 4), '#59636f', '#3a404c', '#b4c0c9'); brilla9(q, 28, 16, 16, 'rgba(120,160,255,0.8)'); ic9(q, circ9(28, 16, 10), '#a9b4c6', '#6a7486', '#ffffff'); q.strokeStyle = '#e8f0ff'; q.lineWidth = 2; q.beginPath(); q.moveTo(38, 14); q.lineTo(44, 18); q.lineTo(42, 22); q.lineTo(52, 28); q.stroke(); punto9(q, 52, 28, 2.5, '#ffffff'); },
});
