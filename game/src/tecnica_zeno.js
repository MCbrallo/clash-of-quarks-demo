'use strict';
// Efecto Zenón cuántico. Control de un blanco. Medir una y otra vez un sistema cuántico le impide cambiar de estado: cada medida lo devuelve al de partida.
// Misra y Sudarshan lo predijeron en 1977 e Itano lo vio en 1990 con iones de berilio. Aquí tres focos miden al monstruo más cercano a donde apuntas diez veces por segundo.
// Mientras lo miden no se mueve, no ataca y, si es inestable, no se desintegra. La licencia es que lo de verdad congela transiciones cuánticas, no el movimiento.
const ZE_DUR = 3.6, ZE_HZ = 10, ZE_ALC = 13;
reg11('zeno', {
  n: 'Quantum Zeno', c: 'Zeno', d: 'Measure one monster so often it cannot change', corto: 'Freeze one monster by measuring it nonstop',
  ficha: 'Three strobes measure the monster nearest your aim ten times a second. While it is watched it cannot move, attack or break up. Bosses only stop for a moment.',
  fis: 'Measure a tiny particle again and again and it cannot change, because each look resets it. This was predicted in 1977 and seen with trapped atoms in 1990.',
  lic: 'The real effect stops a particle from changing state. It does not stop motion.',
  rar: 2, cd: 12, acc: 3, radio: { q: 'souto', l: 'You keep looking at it, so it cannot change. | That is real physics. It also works on my microwave, I am sure of it.' },
  usa(J, E) {
    const A = apunta11(J, E, ZE_ALC); let o = null, bd = 1e9; for (const m of G.mon) { if (!vivo11(m) || soloDebil(m)) continue; const d = Math.hypot(m.x - A.x, m.y - A.y) - R9(m);      /* Medir es tocar con luz o con materia. Lo que solo siente la débil no se deja medir así */ if (Math.hypot(m.x - J.x, m.y - J.y) < ZE_ALC + 2 && d < bd) { bd = d; o = m; } }
    if (!o || bd > 6) { texto(J.x, J.y + 2.4, 'nothing to measure', GRIS); SON.nopuede(J.x, J.y); return false; }
    const dur = jefe11(o) ? 1.1 : ZE_DUR; son9(S => { const p = S.pan(o.x, o.y); S.tono({ f: [2000, 2000], dur: 0.04, tipo: 'square', vol: 0.04, pan: p }); S.tono({ f: [300, 1200], dur: 0.25, tipo: 'triangle', vol: 0.05, pan: p }); });
    return { mid: o.id, x: o.x, y: o.y, dur, n: 0, tic: 0, a0: azarV() * 6.283, fl: [] };
  },
  paso(c, dt) {
    const ed = G.t - c.t0, m = G.mon.find(o => o.id === c.mid); if (!m || m.muerto) { if (!c.fin) c.fin = G.t; return G.t - c.fin < 0.4; }
    if (ed < c.dur) {
      // congelado: vuelve a su sitio, no ataca y su reloj de vida no corre
      m.x = c.x; m.y = c.y; m.kx = m.ky = 0; m.atur = Math.max(m.atur || 0, 0.12); if (m.reloj) m.reloj += dt; if (m.est === 'ataca' && !jefe11(m)) { m.est = 'vive'; m.q = 0; if (!VUELA[m.t]) m.z = 0; } m.cd = Math.max(m.cd || 0, 0.3);
      const n = Math.floor(ed * ZE_HZ); if (n > c.tic) { c.tic = n; c.n++; c.fl.push({ t: G.t, k: n % 3 }); if (c.fl.length > 6) c.fl.shift(); son9(S => S.tono({ f: [3200, 3000], dur: 0.02, tipo: 'square', vol: 0.02, pan: S.pan(m.x, m.y) })); }
    } else if (!c.fin) { c.fin = G.t; golpe11(m.x, m.y, { col: [0.8, 0.6, 1], f: 1, z: 0.9, para: 0, tiembla: 1 }); son9(S => { const p = S.pan(m.x, m.y); S.tono({ f: [1200, 300], dur: 0.3, tipo: 'triangle', vol: 0.05, pan: p }); }); }
    return !c.fin || G.t - c.fin < 0.5;
  },
  pinta(c, t, dtR, P3) {
    const ed = t - c.t0, m = G.mon.find(o => o.id === c.mid), x = m ? m.x : c.x, y = m ? m.y : c.y, k = c.fin ? clamp(1 - (t - c.fin) / 0.5, 0, 1) : clamp(ed / 0.15, 0, 1), V = [0.78, 0.62, 1], r = m ? R9(m) : 1, h = m && TIPOS[m.t] ? (TIPOS[m.t].alto || 30) / M.PXM : 2;
    // la caja de medida: un marco de luz alrededor del monstruo, con esquinas gruesas, y su sombra en el suelo
    const g = P3(x, y, 0.02); PIN.sombra(g[0], g[1], (r + 0.6) * M.PXM, (r + 0.6) * M.PXM * 0.5, 0.35 * k); PIN.anillo(g[0], g[1], (r + 0.7) * M.PXM, 3, V, 0.8 * k); PIN.anillo(g[0], g[1], (r + 0.7) * M.PXM + 6, 1.4, V, 0.4 * k, true);
    const top = P3(x, y, h + 0.5), mid = P3(x, y, h * 0.5); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const cx = mid[0] + sx * (r * M.PXM + 10), cy = mid[1] + sy * (h * M.PXM * 0.35 + 10); PIN.linea(cx, cy, cx - sx * 10, cy, 4, V, 0.85 * k, 2); PIN.linea(cx, cy, cx, cy - sy * 10, 4, V, 0.85 * k, 2); }
    PIN.mancha(mid[0], mid[1], r * M.PXM + 10, h * M.PXM * 0.5 + 8, V, 0.2 * k, 1.3); for (let i = 0; i < 10; i++) { const px = mid[0] + (h1(i, Math.floor(t * 12)) - 0.5) * (r * M.PXM * 2 + 10), py = mid[1] + (h1(i + 5, Math.floor(t * 12)) - 0.5) * h * M.PXM * 0.9; PIN.mancha(px, py, 3, 3, mezcla(V, BLANCO, 0.4), 0.7 * k, 1.4); }      // el grano de la medida, que se rehace con cada destello
    // los tres focos alrededor: pequeños proyectores que disparan un destello cada décima de segundo
    for (let i = 0; i < 3; i++) { const a = c.a0 + i * 2.094, lx = x + Math.cos(a) * (r + 3), ly = y + Math.sin(a) * (r + 3), L = P3(lx, ly, 1.6), Lg = P3(lx, ly, 0.02);
      PIN.sombra(Lg[0], Lg[1], 12, 5, 0.5 * k); for (const dx of [-5, 5]) PIN.linea(Lg[0] + dx, Lg[1], L[0], L[1] + 4, 3, ACERO11, 0.55 * k, 1.4); PIN.linea(Lg[0], Lg[1], L[0], L[1], 4, ACERO11, 0.7 * k, 1.6);      // el trípode
      PIN.disco(L[0], L[1], 9, [0.3, 0.25, 0.45], 0.7 * k); PIN.anillo(L[0], L[1], 9, 2.5, V, 0.9 * k); PIN.mancha(L[0], L[1], 12, 12, V, 0.55 * k, 1.5); PIN.mancha(L[0], L[1], 5, 5, BLANCO, 0.9 * k, 1.3);
      for (const f of c.fl) { if (f.k !== i) continue; const u = (t - f.t) / 0.2; if (u < 0 || u > 1) continue; const w = 1 - u; if (typeof fxBanda === 'function') fxBanda(L[0], L[1], mid[0], mid[1], 14 * w + 4, V, 0.35 * w); if (typeof fxTubo === 'function') fxTubo(L[0], L[1], mid[0], mid[1], 7 * w + 2, V, w, { t, nucleo: 1, fil: 1, luz: 1.8 }); else PIN.linea(L[0], L[1], mid[0], mid[1], 8 * w + 2, V, w, 3); PIN.mancha(mid[0], mid[1], 34 * w + 6, 34 * w + 6, mezcla(V, BLANCO, 0.5), 0.75 * w, 1.3); PIN.mancha(L[0], L[1], 26 * w, 26 * w, BLANCO, w, 1.3); } }
    foco(mid[0] + CX, mid[1] + CY, 50, V, 1.2 * k, 0.6 * k);
    if (!c.fin) rotulo9('ze' + c.t0, x, y + h + 1.2, 'measured ' + c.n + ' times', [0.85, 0.75, 1]);
  },
  icono(q) { base9(q); ic9(q, circ9(28, 28, 9), '#9a7ad9', '#5a3e8a', '#e8d8ff'); for (let i = 0; i < 3; i++) { const a = -1.57 + i * 2.094, x = 28 + Math.cos(a) * 21, y = 28 + Math.sin(a) * 17; ic9(q, circ9(x, y, 4), '#d9dde6', '#8a92a2', '#ffffff'); q.strokeStyle = 'rgba(220,200,255,0.9)'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(x, y); q.lineTo(28 + Math.cos(a) * 9, 28 + Math.sin(a) * 9); q.stroke(); } q.strokeStyle = '#ffffff'; q.lineWidth = 2; for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { q.beginPath(); q.moveTo(28 + sx * 13, 28 + sy * 7); q.lineTo(28 + sx * 13, 28 + sy * 13); q.lineTo(28 + sx * 7, 28 + sy * 13); q.stroke(); } },
});
