'use strict';
// Espejo de Bragg. Defensa de frente. Un cristal se planta delante de quien juega y gira con su puntería durante 3,5 s.
// Todo lo que es partícula es también onda. Una onda que llega a los planos de átomos de un cristal se refleja si cumple nλ = 2d sin θ (los Bragg, padre e hijo, Nobel de 1915).
// Davisson y Germer lo vieron con electrones en 1927 y Shull con neutrones. Aquí el cristal devuelve lo que te llega de frente, por donde vino, y daña lo que pilla en el camino de vuelta.
// La licencia es el ángulo: un cristal de verdad solo refleja con el ángulo justo para cada longitud de onda. Este gira solo para cumplirlo.
const BR_DUR = 3.5, BR_D = 1.35, BR_W = 1.5, BR_AB = 1.15, BR_DANO = 36;
function rayoBragg11(c, x, y, ux, uy, fuerte) {
  const L = Math.min(15, pared9(x, y, ux, uy)); c.rayos.push({ t: G.t, x, y, ux, uy, L, sem: azarV() * 99 }); c.n++;
  enLinea9(x, y, ux, uy, L, 0.55, (m) => { if (golpeBruto(m, BR_DANO * (fuerte ? 1.3 : 1), x, y)) { m.kx += ux * 6; m.ky += uy * 6; } });
  golpe11(x, y, { col: [0.55, 1, 0.95], f: 1, z: 1, ang: Math.atan2(uy, ux), para: 0.05, tiembla: 2 });
  son9(S => { const p = S.pan(x, y); S.tono({ f: [2640, 2640], dur: 0.35, vol: 0.06, pan: p, rev: 0.8 }); S.tono({ f: [3960, 3960], dur: 0.25, vol: 0.03, pan: p, rev: 0.8 }); S.ruido({ dur: 0.012, vol: 0.5, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [300, 90], dur: 0.2, vol: 0.2, pan: p }); });
}
reg11('espejoBragg', {
  n: 'Bragg Mirror', c: 'Bragg', d: 'A crystal that throws back what hits you from the front', corto: 'Crystal that reflects frontal hits back at the attacker',
  ficha: 'A crystal stands in front of you and turns with your aim. Whatever comes at you from the front bounces off its atomic planes and flies back the way it came.',
  fis: 'Every particle is also a wave. Waves reflect off the layers of atoms in a crystal only at certain angles. This was shown with X rays in 1913 and with electrons in 1927.',
  lic: 'A real crystal only reflects at the exact angle for each wavelength. This one tilts itself to meet every hit.',
  rar: 2, cd: 12, acc: 2, radio: { q: 'souto', l: 'A crystal is rows of atoms, like a shelf of plates. | Hit it at the right angle and even electrons bounce off. The Braggs got a Nobel.' },
  usa(J) {
    son9(S => { const p = S.pan(J.x, J.y); [1320, 1760, 2640].forEach((f, i) => S.tono({ f: [f, f], dur: 0.5, vol: 0.04, ret: i * 0.05, pan: p, rev: 0.8 })); S.ruido({ dur: 0.25, vol: 0.2, f: [6000, 3000], q: 3, buf: 'crepita', pan: p }); });
    return { rayos: [], n: 0, a: Math.atan2(J.fy, J.fx), refl: new Set(), manchas: [] };
  },
  guarda(c, d, ox, oy, fuente) {
    const ed = G.t - c.t0; if (ed < 0.12 || ed > BR_DUR) return false; const J = G.J, a = Math.atan2(oy - J.y, ox - J.x); let da = a - c.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283;
    if (Math.abs(da) > BR_AB) return false;      // de lado o por detrás, entra
    const px = J.x + Math.cos(c.a) * BR_D, py = J.y + Math.sin(c.a) * BR_D, dx = ox - px, dy = oy - py, l = Math.hypot(dx, dy) || 1;
    rayoBragg11(c, px, py, dx / l, dy / l, true); c.manchas.push({ t: G.t }); J.inv = Math.max(J.inv, 0.2); return true;
  },
  paso(c, dt) {
    const J = G.J, ed = G.t - c.t0, want = Math.atan2(J.fy, J.fx); let da = want - c.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; c.a += clamp(da, -10 * dt, 10 * dt);
    if (ed > 0.12 && ed < BR_DUR && G.m9 && G.m9.b) { const nx = Math.cos(c.a), ny = Math.sin(c.a), px = J.x + nx * BR_D, py = J.y + ny * BR_D;
      for (const b of G.m9.b) { if (b.fin2) continue;
        if (b.r11) { for (const m of G.mon) { if (!vivo11(m) || Math.hypot(m.x - b.x, m.y - b.y) > R9(m) + (b.r || 0.4)) continue; golpeBruto(m, BR_DANO, b.x, b.y); b.fin2 = G.t; golpe11(b.x, b.y, { col: [0.55, 1, 0.95], f: 0.8, z: 1, para: 0, tiembla: 1 }); break; } continue; }
        const s = (b.x - px) * nx + (b.y - py) * ny, la = (b.x - px) * -ny + (b.y - py) * nx, vn = b.vx * nx + b.vy * ny;
        if (s > -0.2 && s < 0.6 && Math.abs(la) < BR_W && vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; b.r11 = true; b.hecho = true; b.dur = (b.dur || 3) + 1.5; c.manchas.push({ t: G.t }); son9(S => S.tono({ f: [2640, 2640], dur: 0.2, vol: 0.04, pan: S.pan(b.x, b.y), rev: 0.7 })); efecto({ k: 'onda', x: b.x, y: b.y, z: 1, r0: 4, r1: 26, dur: 0.25, col: [0.6, 1, 0.95], gr: 3 }); } } }      // la bala rebota en los planos: la componente normal cambia de signo
    return ed < BR_DUR + 0.4;
  },
  pinta(c, t, dtR, P3) {
    const J = G.J, ed = t - c.t0, sube = clamp(ed / 0.12, 0, 1), k = (ed > BR_DUR ? clamp(1 - (ed - BR_DUR) / 0.4, 0, 1) : 1) * sube, nx = Math.cos(c.a), ny = Math.sin(c.a), px = J.x + nx * BR_D, py = J.y + ny * BR_D, tx = -ny, ty = nx, CR = [0.55, 1, 0.92];
    const W = (la, s, z) => P3(px + tx * la + nx * s, py + ty * la + ny * s, z);
    // el suelo: sombra y luz verdeagua que deja el cristal
    const g = W(0, 0, 0.02); PIN.sombra(g[0], g[1], BR_W * M.PXM, 8, 0.3 * k); PIN.mancha(g[0], g[1], BR_W * M.PXM * 1.1, 10, CR, 0.25 * k, 1.5);
    // los planos del cristal: tres filas de átomos unidas, de lado a lado, y su cuerpo de luz. Cada plano a una distancia d del siguiente
    for (let r = 0; r < 3; r++) { const s = -0.45 + r * 0.45, z0 = 0.25 * (1 - sube); let p0 = null;
      for (let i = 0; i <= 8; i++) { const la = -BR_W + i * BR_W / 4, h = 0.3 + 0.24 * (i % 2), q0 = W(la, s, z0 + 0.25), q1 = W(la, s, z0 + 2.0);
        PIN.linea(q0[0], q0[1], q1[0], q1[1], 2, [0.3, 0.9, 0.8], (0.22 + 0.12 * (r === 1)) * k, 1.4);
        for (let j = 0; j < 4; j++) { const q = W(la, s, z0 + 0.3 + j * 0.55), br = 0.6 + 0.4 * Math.sin(t * 6 + i + j + r); PIN.mancha(q[0], q[1], 4, 4, CR, 0.45 * k * br, 1.5); PIN.punto(q[0], q[1], mezcla(CR, BLANCO, 0.5), 0.9 * k, 2); }
        const top = W(la, s, z0 + 2.0); if (p0) PIN.linea(p0[0], p0[1], top[0], top[1], 2.4, [0.3, 0.9, 0.8], 0.5 * k, 1.6); p0 = top; } }
    const cen = W(0, 0, 1.15); PIN.sombra(cen[0], cen[1] + 8, BR_W * M.PXM * 0.8, 20, 0.2 * k); PIN.mancha(cen[0], cen[1], BR_W * M.PXM, 22, [0.3, 0.9, 0.8], 0.1 * k, 1.3); foco(cen[0] + CX, cen[1] + CY, 46, CR, 1.2 * k, 0.5 * k);
    // cada reflexión: el patrón de manchas de Bragg en el suelo, como en una placa de rayos X, y el haz que vuelve con cuerpo
    for (const m of c.manchas) { const u = (t - m.t) / 0.7; if (u < 0 || u > 1) continue; const w = 1 - u; for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) { if ((i + j) % 2) continue; const q = W(i * 0.55, 1.2 + j * 0.5, 0.03); PIN.mancha(q[0], q[1], 5 + 4 * w, 3 + 3 * w, CR, 0.8 * w * (1 - Math.abs(i) * 0.15), 1.5); } PIN.mancha(cen[0], cen[1], 30 * w + 8, 30 * w + 8, CR, w * 0.6, 1.3); }
    for (const r of c.rayos) { const u = (t - r.t) / 0.7; if (u < 0 || u > 1) continue; const w = 1 - u * u, a = P3(r.x, r.y, 1.1), e = Math.min(1, u * 7), b = P3(r.x + r.ux * r.L * e, r.y + r.uy * r.L * e, 1.1);
      if (typeof fxTubo === 'function') fxTubo(a[0], a[1], b[0], b[1], 9 * w + 3, CR, w, { t, sem: r.sem, luz: 2.2 }); else { PIN.linea(a[0], a[1], b[0], b[1], 8 * w + 2, CR, w, 3); PIN.linea(a[0], a[1], b[0], b[1], 2, BLANCO, w, 1.5); } PIN.mancha(b[0], b[1], 14 * w + 4, 14 * w + 4, BLANCO, w, 1.4); }
    c.rayos = c.rayos.filter(r => t - r.t < 0.75); c.manchas = c.manchas.filter(m => t - m.t < 0.75);
    if (ed < BR_DUR) rotulo9('br' + c.t0, px, py + 2.6, c.n ? 'reflected x' + c.n : 'n lambda = 2 d sin theta', [0.6, 1, 0.95]);
  },
  icono(q) { base9(q); ic9(q, poli9([14, 12, 40, 6, 44, 40, 18, 46]), '#4fc9b4', '#2a7a6c', '#c8fff2'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) punto9(q, 18 + i * 6.5 + j * 1, 14 + j * 8 - i * 1.4, 1.6, '#ffffff'); q.strokeStyle = '#bfffee'; q.lineWidth = 2.5; q.beginPath(); q.moveTo(2, 50); q.lineTo(16, 30); q.lineTo(4, 14); q.stroke(); brilla9(q, 16, 30, 10, 'rgba(140,255,230,0.9)'); },
});
