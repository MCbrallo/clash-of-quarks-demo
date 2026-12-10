'use strict';
// Las armas aprobadas del nivel 9, los hadrones exóticos y la kilonova.
// Usa el núcleo de armas_n8.js (A89, ent89, resto89, golpe89, aviso89, radio89, registra89).

const NAR89 = [1, 0.55, 0.2], ROJOV89 = [1, 0.3, 0.12], GRISN89 = [0.62, 0.65, 0.72], VERDEN89 = [0.45, 1, 0.55];
const SON89b = {
  slug: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.18, vol: 0.4, f: [900, 120], tipo: 'lowpass', pan: p }); S.tono({ f: [120, 50], dur: 0.25, tipo: 'sawtooth', vol: 0.15, lp: [800, 200], pan: p }); }),
  espala: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.014, vol: 0.7, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [80, 28], dur: 0.6, vol: 0.8, pan: p }); S.ruido({ dur: 0.6, vol: 0.4, f: [2500, 200], buf: 'crepita', pan: p, rev: 0.5 }); S.granos(10, 0.6, 0.25, 600, 2200, p, 0.3); }),
  rebote: (x, y) => son9(S => { if (!S.puede('reb89', 0.03)) return; const p = S.pan(x, y); S.tono({ f: [900 + Math.random() * 500, 400], dur: 0.04, tipo: 'triangle', vol: 0.03, pan: p }); }),
  pion: (x, y, i) => son9(S => { const p = S.pan(x, y), f = 392 * Math.pow(1.122, i); S.tono({ f: [f, f], dur: 0.18, tipo: 'triangle', vol: 0.09, pan: p, rev: 0.5 }); S.tono({ f: [f * 2, f * 2], dur: 0.06, vol: 0.03, pan: p }); }),
  apaga: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [500, 180], dur: 0.3, tipo: 'triangle', vol: 0.05, pan: p, rev: 0.5 }); }),
  afina: (u) => son9(S => { if (!S.puede('af89', 0.06)) return; const f = 300 * Math.pow(2, u * 3); S.tono({ f: [f, f * 1.02], dur: 0.07, tipo: 'sine', vol: 0.03 }); }),
  foton: (x, y, u) => son9(S => { const p = S.pan(x, y), f = 600 * Math.pow(2, u * 2.5); S.tono({ f: [f, f], dur: 0.35, vol: 0.08, pan: p, rev: 0.6 }); S.tono({ f: [f * 1.5, f * 1.5], dur: 0.2, vol: 0.03, pan: p, rev: 0.7 }); }),
  libera: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.012, vol: 0.6, f: [9000, 7000], tipo: 'highpass', pan: p }); S.ruido({ dur: 0.25, vol: 0.35, f: [7000, 2500], q: 1.2, buf: 'crepita', pan: p }); S.tono({ f: [3200, 4800], dur: 0.12, vol: 0.05, pan: p, rev: 0.6 }); S.tono({ f: [150, 60], dur: 0.2, vol: 0.3, pan: p }); }),
  nada: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [260, 240], dur: 0.12, tipo: 'triangle', vol: 0.05, pan: p }); S.ruido({ dur: 0.05, vol: 0.08, f: [800, 400], q: 2, pan: p }); }),
  wSol: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [70, 90], dur: 0.9, tipo: 'sawtooth', vol: 0.1, lp: [300, 900], pan: p, vib: [5, 4] }); S.tono({ f: [660, 700], dur: 0.6, vol: 0.03, pan: p, rev: 0.7 }); }),
  beta: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [880, 440], dur: 0.25, vol: 0.08, pan: p, rev: 0.6 }); S.ruido({ dur: 0.15, vol: 0.2, f: [5000, 1500], q: 1.5, pan: p }); }),
  tira: (x, y) => son9(S => { const p = S.pan(x, y); S.tono({ f: [110, 330], dur: 0.4, tipo: 'sawtooth', vol: 0.08, lp: [400, 2400], at: 0.3, sos: 0.8, pan: p }); }),
  fusion: (x, y) => son9(S => { const p = S.pan(x, y); S.ruido({ dur: 0.015, vol: 0.8, f: [9000, 6000], tipo: 'highpass', pan: p }); S.tono({ f: [55, 20], dur: 1.6, vol: 1, pan: p }); S.ruido({ dur: 1.8, vol: 0.5, f: [1800, 80], tipo: 'lowpass', at: 0.02, sos: 0.6, pan: p, rev: 0.7 }); S.tono({ f: [440, 446], dur: 1.4, vol: 0.05, pan: p, rev: 0.9, ret: 0.1 }); S.tono({ f: [660, 665], dur: 1.2, vol: 0.04, pan: p, rev: 0.9, ret: 0.15 }); }),
};

// =====================================================================
// G6. Espalación. Un protón muy rápido contra un núcleo pesado le arranca un chorro de neutrones. Así hace sus haces la ESS de Lund.
// Bala pesada de la fuerte. Contra un hadrón grande o un bloque de plomo revienta en neutrones que salen en todas direcciones, botan y pegan a los hadrones.
DISPARA.espalacion = function (J, I, bx, by) {
  ent89({ k: 'spal', x: bx, y: by, ux: J.fx, uy: J.fy, v: 17, vida: I.alcance / 17, no: new Set(), cam: [], paso: false });
  SON89b.slug(bx, by); tiembla(1.2); radio89('espalacion'); efecto({ k: 'luz', x: bx, y: by, z: 0.9, dur: 0.12, col: NAR89, r: 30, fz: 1.8, lf: 0.6 });
  salpica89(bx, by, 0.9, 5, 2, 5, 1, 3, { col: [1, 0.9, 0.6], col2: ROJOV89, tam: 1.6, vida: 0.4 });
};
PASO89.spal = function (e, dt) {
  const nx = e.x + e.ux * e.v * dt, ny = e.y + e.uy * e.v * dt;
  for (const m of G.mon) { if (!vivo9(m) || e.no.has(m.id)) continue; if (distSeg(m.x, m.y, e.x, e.y, nx, ny) > R9(m) + 0.35) continue; e.no.add(m.id);
    if (!hadron9(m)) { if (!e.paso) { e.paso = true; dice89(m.x, m.y + 1.4, 'no quarks. It passes', GRISN89); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.9, r0: 3, r1: 14, dur: 0.22, col: GRIS, gr: 1 }); } continue; }
    const pesado = R9(m) >= 1 || jefe9(m) || (TIPOS[m.t] || {}).q === 3 && R9(m) >= 0.9;
    if (pesado) { espala89(m.x - e.ux * R9(m) * 0.5, m.y - e.uy * R9(m) * 0.5, m, e.ux, e.uy); return false; }
    pega9(m, 1, INSTRUMENTOS.espalacion.dano, e.x, e.y); m.kx += e.ux * 7; m.ky += e.uy * 7; golpe89(0.03, 1.6); salpica89(m.x, m.y, 0.9, 6, 2, 6, 1, 4, { col: [1, 0.9, 0.6], col2: ROJOV89, tam: 1.8, vida: 0.45 });
    if (G.t - (A89.tLig || -9) > 3) { A89.tLig = G.t; dice89(m.x, m.y + 1.8, 'too light to spall', NAR89); } return false; }
  for (const o of G.objetos) { if (o.fuera) continue; if (distSeg(o.x, o.y, e.x, e.y, nx, ny) < 1.05) { o.golpe = G.t; espala89(o.x - e.ux * 0.9, o.y - e.uy * 0.9, null, e.ux, e.uy); return false; } }
  e.x = nx; e.y = ny; e.cam.push([e.x, e.y]); if (e.cam.length > 10) e.cam.shift();
  if (SUENA) resto89(e.x, e.y, 0.9, -e.ux * 2 + (azarV() - 0.5) * 2, -e.uy * 2 + (azarV() - 0.5) * 2, 1 + azarV() * 2, { col: [1, 0.85, 0.5], col2: [0.5, 0.08, 0.02], tam: 1.5, vida: 0.6 });
  return G.t - e.t0 < e.vida && Math.abs(e.x) < LIM.x + 1 && e.y > LIM.y0 - 1.5 && e.y < LIM.y1 + 1;
};
function espala89(x, y, m, ux, uy) {
  const n = m ? (jefe9(m) ? 22 : 16) : 18; golpe89(0.08, 4.5, 0.35); SON89b.espala(x, y); marca89(x, y); marca89(x + 0.8, y - 0.4);
  if (m) { pega9(m, 1, INSTRUMENTOS.espalacion.dano, x, y); m.kx += ux * 6; m.ky += uy * 6; frena9(m, 0.4, 0.6); ent89({ k: 'grieta', id: m.id, x: m.x, y: m.y, r: R9(m), sem: azarV() * 99, n }); }
  else ent89({ k: 'grieta', id: 0, x, y, r: 0.9, sem: azarV() * 99, n });
  fxGolpe(x, y, { col: VERDEN89, r: 1.8, f: 3, z: 1, para: 0, tiembla: 0, grieta: true }); efecto({ k: 'onda', x, y, z: 0.9, r0: 8, r1: 110, dur: 0.5, col: VERDEN89, gr: 3 }); efecto({ k: 'onda', x, y, z: 0.1, r0: 6, r1: 70, dur: 0.6, col: NAR89, gr: 2 }); efecto({ k: 'luz', x, y, z: 1, dur: 0.3, col: [0.9, 1, 0.8], r: 70, fz: 2.6, lf: 0.9 });
  const an0 = Math.atan2(uy, ux);
  for (let i = 0; i < n; i++) { const del = i % 10 < 3, a = del ? an0 + (azar() - 0.5) * 1.2 : azar() * 6.283, v = 9 + azar() * 7; ent89({ k: 'nSp', x: x + Math.cos(a) * 0.6, y: y + Math.sin(a) * 0.6, z: 1, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.85, vz: 2 + azar() * 4.5, de: m ? m.id : 0, vida: 0.95, fase: azarV() * 6 }); }
  for (let i = 0; i < 4; i++) { const a = azarV() * 6.283, v = 3 + azarV() * 4; resto89(x, y, 1.2, Math.cos(a) * v, Math.sin(a) * v, 3 + azarV() * 4, { tipo: 'roca', col: [0.95, 0.5, 0.2], tam: 4.5, vida: 1.8, reb: 0.35 }); }      // protones sueltos y trozos calientes
  salpica89(x, y, 1, 18, 3, 9, 2, 7, { col: [1, 0.95, 0.7], col2: ROJOV89, tam: 2, vida: 0.8 });
}
// Un neutrón de espalación: bota por el suelo y se para en el primer hadrón que toca
PASO89.nSp = function (e, dt) {
  e.vz -= 16 * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; if (e.z < 0.3) { e.z = 0.3; e.vz = Math.abs(e.vz) * 0.5; e.vx *= 0.82; e.vy *= 0.82; SON89b.rebote(e.x, e.y); }
  if (e.z < 1.8) for (const m of G.mon) { if (!vivo9(m) || m.id === e.de || !hadron9(m)) continue; if (Math.hypot(m.x - e.x, m.y - e.y) < R9(m) + 0.3) { pega9(m, 1, 12, e.x, e.y); const L = Math.hypot(e.vx, e.vy) || 1; m.kx += e.vx / L * 3; m.ky += e.vy / L * 3; salpica89(e.x, e.y, e.z, 4, 1, 4, 1, 3, { col: BLANCO, col2: VERDEN89, tam: 1.4, vida: 0.35 }); return false; } }
  if (Math.abs(e.x) > LIM.x + 0.5 || e.y < LIM.y0 - 1 || e.y > LIM.y1 + 0.5) return false;
  return G.t - e.t0 < e.vida;
};
PINTA89.nSp = function (e, t) {
  const H = P389(e.x, e.y, e.z), S = P389(e.x, e.y, 0), k = clamp((e.vida - (t - e.t0)) / 0.2, 0, 1);
  PIN.sombra(S[0], S[1], 7, 3, 0.45 * k); { const T0 = P389(e.x - e.vx * 0.05, e.y - e.vy * 0.05, e.z - e.vz * 0.05), Ln = Math.hypot(H[0] - T0[0], H[1] - T0[1]) || 1; fxCometa(H[0], H[1], (H[0] - T0[0]) / Ln, (H[1] - T0[1]) / Ln, Math.min(34, Ln * 2.2), 4, VERDEN89, k); }
  PIN.mancha(H[0], H[1], 15, 15, VERDEN89, 0.6 * k, 1.6); discoV89(H[0], H[1], 5.5, [0.5, 0.53, 0.6], k); discoV89(H[0] - 1.5, H[1] - 1.5, 3, [0.85, 0.88, 0.95], k); PIN.punto(H[0] - 2, H[1] - 2, BLANCO, k, 2);
};
PASO89.grieta = (e) => { const m = e.id && G.mon.find(o => o.id === e.id && !o.muerto); if (m) { e.x = m.x; e.y = m.y; } return G.t - e.t0 < 1.4; };
PINTA89.grieta = function (e, t, dtR) {
  const ed = t - e.t0, k = clamp(1 - ed / 1.4, 0, 1), c = P389(e.x, e.y, 1.1), R = e.r * M.PXM;
  if (ed < 0.25) { const u = ed / 0.25; PIN.mancha(c[0], c[1], 70 * (1 - u) + 20, 60 * (1 - u) + 16, [0.9, 1, 0.8], 1 - u, 1.4); PIN.mancha(c[0], c[1], 22 * (1 - u), 22 * (1 - u), BLANCO, 1 - u, 1.1); PIN.lente(c[0], c[1], 60, 9 * (1 - u)); }
  // el núcleo agrietado: grietas al rojo que se abren desde el golpe
  for (let i = 0; i < 6; i++) { const a = e.sem + i * 1.047, s = Math.floor(e.sem * 10) + i * 13; relampago(c[0], c[1], c[0] + Math.cos(a) * R * 1.1, c[1] + Math.sin(a) * R * 0.9, s, 4, 3.4, mezcla([1, 0.95, 0.6], ROJOV89, 1 - k), k, 0.5, 2); }
  PIN.mancha(c[0], c[1], R * 1.4, R * 1.2, ROJOV89, 0.4 * k, 1.5); foco(c[0] + CX, c[1] + CY, R * 2 + 20, NAR89, 1.4 * k, 0.6 * k);
  if (SUENA && azarV() < dtR * 20 * k) G.part.push({ x: c[0] + CX + entV(-R, R), y: c[1] + CY + entV(-R, 0), vx: entV(-6, 6), vy: entV(-30, -15), g: -10, v: entV(0.5, 0.9), t: 0, c0: [0.8, 0.8, 0.8], c1: [0.2, 0.2, 0.22], tam: 2 });      // vapor del núcleo que se evapora
  if (ed < 1.1) rotulo9('sp' + e.t0, e.x, e.y + e.r + 2.4, 'A − ' + e.n + ' neutrons', VERDEN89);
};
PINTA89.spal = function (e, t) {
  const H = P389(e.x, e.y, 0.9), sl = Math.hypot(e.ux, e.uy * M.SE) || 1, vx = e.ux / sl, vy = -e.uy * M.SE / sl, nx = -vy, ny = vx;
  for (let i = 0; i < e.cam.length; i++) { const q = P389(e.cam[i][0], e.cam[i][1], 0.9), k = i / e.cam.length; PIN.mancha(q[0], q[1], 6 + 14 * k, 5 + 12 * k, ROJOV89, 0.45 * k, 1.5); }
  // la onda de choque por delante, en galones que se abren
  for (let i = 0; i < 3; i++) { const d = 6 + i * 7, w = 9 + i * 6, cx = H[0] + vx * (14 - d), cy = H[1] + vy * (14 - d); PIN.linea(cx + vx * 4, cy + vy * 4, cx - vx * 2 + nx * w, cy - vy * 2 + ny * w, 3 - i * 0.7, [1, 0.85, 0.55], 0.6 - i * 0.15, 2); PIN.linea(cx + vx * 4, cy + vy * 4, cx - vx * 2 - nx * w, cy - vy * 2 - ny * w, 3 - i * 0.7, [1, 0.85, 0.55], 0.6 - i * 0.15, 2); }
  fxCometa(H[0], H[1], vx, vy, 52, 8, NAR89, 1, { colC: [1, 0.97, 0.85], chispas: 0.7 }); PIN.mancha(H[0], H[1], 30, 26, NAR89, 0.6, 1.6); discoV89(H[0], H[1], 9, [1, 0.62, 0.3], 1); discoV89(H[0] - 1.5, H[1] - 1.5, 5, [1, 0.97, 0.85], 1); foco(H[0] + CX, H[1] + CY, 60, NAR89, 2, 0.8);
  const g = P389(e.x, e.y, 0); PIN.mancha(g[0], g[1], 26, 9, NAR89, 0.45, 1.4); PIN.sombra(g[0], g[1], 10, 4, 0.3);
};

// =====================================================================
// G8. Lanza de Yukawa. Los nucleones se atraen intercambiando piones. El pión tiene masa y por eso la fuerza solo llega muy cerca.
// El pión salta de hadrón en hadrón, pero solo si el siguiente está dentro del alcance λ. Cada salto acerca a los dos, porque la fuerza atrae.
const LAMBDA89 = 3.2, SALTOS89 = 8;
DISPARA.yukawa = function (J, I, bx, by) {
  const al = I.alcance * J.m.alcG, an = Math.atan2(J.fy, J.fx); let a = null, bd = 1e9;
  for (const m of G.mon) { if (!vivo9(m) || !hadron9(m)) continue; const dx = m.x - J.x, dy = m.y - J.y, d = Math.hypot(dx, dy) || 0.01; if (d > al + R9(m)) continue; let da = Math.abs(Math.atan2(dy, dx) - an); if (da > Math.PI) da = 6.283 - da; if (da > 0.5 && d > 1.6) continue; const v = d + da * 4; if (v < bd) { bd = v; a = m; } }
  const tx = a ? a.x : bx + J.fx * al, ty = a ? a.y : by + J.fy * al;
  ent89({ k: 'yuk', x: bx, y: by, z: 0.9, ox: bx, oy: by, tx, ty, to: a ? a.id : 0, ts: G.t, dur: Math.max(0.12, Math.hypot(tx - bx, ty - by) / 24), salto: 0, hechos: new Set(), dmg: I.dano, tubos: [], fin: 0, carga: 1 });
  SON89b.pion(bx, by, 0); radio89('yukawa');
};
function busca89(e, m) { let best = null, bd = LAMBDA89; for (const o of G.mon) { if (!vivo9(o) || !hadron9(o) || o === m || e.hechos.has(o.id)) continue; const d = Math.hypot(o.x - m.x, o.y - m.y) - R9(o) - R9(m); if (d < bd) { bd = d; best = o; } } return best; }
PASO89.yuk = function (e, dt) {
  const t = G.t; if (e.fin) return t - e.fin < 0.9 || e.tubos.some(q => t - q.t0 < 0.6);
  const u = clamp((t - e.ts) / e.dur, 0, 1), m = e.to ? G.mon.find(o => o.id === e.to && !o.muerto) : null; if (m) { e.tx = m.x; e.ty = m.y; }
  e.x = e.ox + (e.tx - e.ox) * u; e.y = e.oy + (e.ty - e.oy) * u; e.z = 0.9 + (e.salto ? 2.2 : 0.4) * 4 * u * (1 - u);
  if (u < 1) return true;
  if (!m) { e.fin = t; e.fx = e.x; e.fy = e.y; SON89b.apaga(e.x, e.y); return true; }
  // llega: golpe de la fuerte y los dos nucleones del intercambio se atraen
  pega9(m, 1, e.dmg, e.ox, e.oy); e.hechos.add(m.id); e.salto++; golpe89(0.025, 1.3); SON89b.pion(m.x, m.y, e.salto);
  salpica89(m.x, m.y, 1, 6, 2, 6, 1.5, 4, { col: BLANCO, col2: ROSA, tam: 1.8, vida: 0.45 });
  if (e.prev) { const p = G.mon.find(o => o.id === e.prev && !o.muerto); if (p) { const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; if (!jefe9(m)) { m.kx -= dx / d * 5; m.ky -= dy / d * 5; } if (!jefe9(p)) { p.kx += dx / d * 5; p.ky += dy / d * 5; } e.tubos.push({ a: p.id, b: m.id, t0: t, xa: p.x, ya: p.y, xb: m.x, yb: m.y }); } }
  e.carga = [1, 0, -1][e.salto % 3]; e.dmg *= 0.9;
  const sig = e.salto < SALTOS89 ? busca89(e, m) : null;
  if (!sig) { e.fin = t; e.fx = m.x; e.fy = m.y; e.fr = R9(m); e.ult = m.id; SON89b.apaga(m.x, m.y);
    if (e.salto >= 4) { golpe89(0.07, 3, 0.2); for (const o of G.mon) { if (vivo9(o) && hadron9(o) && Math.hypot(o.x - m.x, o.y - m.y) < 2.6 + R9(o)) pega9(o, 1, 15, m.x, m.y); } efecto({ k: 'onda', x: m.x, y: m.y, z: 0.9, r0: 8, r1: 70, dur: 0.4, col: ROSA, gr: 2 }); dice89(m.x, m.y + 2.6, e.salto + ' nucleons bound', ROSA); }
    else dice89(m.x, m.y + 2.2, 'out of range', ROSA_P);
    return true; }
  e.ox = m.x; e.oy = m.y; e.to = sig.id; e.tx = sig.x; e.ty = sig.y; e.ts = t; e.dur = 0.16; e.prev = m.id; e.busca = { x: m.x, y: m.y, r: R9(m), t0: t };
  return true;
};
PINTA89.yuk = function (e, t) {
  const L = LAMBDA89;
  // los tubos del intercambio: brillo que cae como e^(−r/λ) desde cada nucleón, el potencial de Yukawa
  for (const q of e.tubos) { const ed = t - q.t0, k = clamp(1 - ed / 0.6, 0, 1); if (k <= 0) continue; const a = G.mon.find(o => o.id === q.a), b = G.mon.find(o => o.id === q.b); if (a && !a.muerto) { q.xa = a.x; q.ya = a.y; } if (b && !b.muerto) { q.xb = b.x; q.yb = b.y; }
    const A = P389(q.xa, q.ya, 1), B = P389(q.xb, q.yb, 1), d = Math.hypot(q.xb - q.xa, q.yb - q.ya), n = 14;
    for (let i = 0; i <= n; i++) { const s = i / n, x = A[0] + (B[0] - A[0]) * s, y = A[1] + (B[1] - A[1]) * s, f = Math.max(Math.exp(-s * d / (L * 0.5)), Math.exp(-(1 - s) * d / (L * 0.5))), w = 3 + 5 * f; PIN.mancha(x, y, w + 3, w + 2, mezcla(QG, ROSA, f), (0.25 + 0.55 * f) * k, 1.5); }
    fxTubo(A[0], A[1], B[0], B[1], 3 + 2 * k, ROSA, 0.8 * k, { luz: 0.8, sem: q.t0 * 13, fil: 2 }); const pu = (ed * 5) % 1; PIN.mancha(A[0] + (B[0] - A[0]) * pu, A[1] + (B[1] - A[1]) * pu, 5, 5, BLANCO, k, 1.3); }
  // la cúpula del alcance alrededor del nucleón que busca
  if (e.busca && t - e.busca.t0 < 0.22) { const u = (t - e.busca.t0) / 0.22, g = P389(e.busca.x, e.busca.y, 0), R = (L + e.busca.r) * M.PXM; PIN.anillo(g[0], g[1], R * (0.6 + 0.4 * u), 2, ROSA, 0.7 * (1 - u)); PIN.disco(g[0], g[1], R * (0.6 + 0.4 * u), ROSA, 0.08 * (1 - u)); }
  if (!e.fin) { const H = P389(e.x, e.y, e.z), S = P389(e.x, e.y, 0), col = e.carga > 0 ? [1, 0.45, 0.7] : e.carga < 0 ? [0.8, 0.4, 1] : [1, 0.75, 0.85];
    PIN.sombra(S[0], S[1], 6, 2.5, 0.4); { const T0 = P389(e.x - (e.tx - e.ox) * 0.08, e.y - (e.ty - e.oy) * 0.08, e.z), Ln = Math.hypot(H[0] - T0[0], H[1] - T0[1]); if (Ln > 1) fxCometa(H[0], H[1], (H[0] - T0[0]) / Ln, (H[1] - T0[1]) / Ln, 30, 5.5, col, 1, { chispas: 0.4 }); } PIN.mancha(H[0], H[1], 15, 15, col, 0.8, 1.6); discoV89(H[0], H[1], 5, mezcla(col, BLANCO, 0.4), 1); PIN.punto(H[0] - 1, H[1] - 2, BLANCO, 1, 2);
    for (let i = 0; i < 3; i++) { const a = t * 14 + i * 2.094; PIN.punto(H[0] + Math.cos(a) * 9, H[1] + Math.sin(a) * 6, [QR, QG, QB][i], 1, 2); }      // su quark y su antiquark, y el gluon que los une
    foco(H[0] + CX, H[1] + CY, 26, col, 1.2, 0.5); rotulo9('yk' + e.t0, e.x, e.y + e.z + 1.2, e.carga > 0 ? 'π+' : e.carga < 0 ? 'π−' : 'π0', col); }
  else { const ed = t - e.fin, k = clamp(1 - ed / 0.9, 0, 1), g = P389(e.fx, e.fy, 0), R = (L + (e.fr || 0.6)) * M.PXM;
    // fuera de alcance: la cúpula se ve entera, roja, y el pión se deshace
    PIN.anillo(g[0], g[1], R, 2.5, [1, 0.35, 0.45], 0.8 * k, true); PIN.disco(g[0], g[1], R, [1, 0.3, 0.4], 0.07 * k); if (ed < 0.8) rotulo9('yr' + e.t0, e.fx, e.fy - L - 0.6, 'λ = 1.4 fm', ROSA_P);
    const H = P389(e.fx, e.fy, 1.4); if (ed < 0.3) { const u = ed / 0.3; aroV89(H[0], H[1], 4 + 18 * u, 2, ROSA, 1 - u); PIN.mancha(H[0], H[1], 12 * (1 - u), 12 * (1 - u), BLANCO, 1 - u, 1.2); } }
};

// =====================================================================
// F7. Rayo duro. El efecto fotoeléctrico. Un electrón solo se libera si cada fotón trae energía de sobra, E = hf ≥ W. Cuántos lleguen da igual.
// Mantienes para subir la energía del fotón, de rojo a ultravioleta. Al soltar sale uno solo. Si no llega al umbral del blanco, no hace nada.
// Si llega, arranca un electrón con energía E − W, que sale despedido, y la coraza queda ionizada un rato. Las piezas de cadencia no le sirven.
const T_RD89 = 1.0, E0_89 = 1.6, E1_89 = 6.5;
const energia89 = (u) => E0_89 + (E1_89 - E0_89) * Math.pow(clamp(u, 0, 1), 0.85);
const umbral89 = (m) => jefe9(m) ? 5.6 : clamp(2.0 + 1.35 * R9(m), 2.3, 5.2);
const ESPECTRO89 = [[1.6, [1, 0.15, 0.1]], [2.0, [1, 0.45, 0.1]], [2.15, [1, 0.85, 0.15]], [2.35, [0.4, 1, 0.3]], [2.55, [0.2, 0.95, 0.85]], [2.75, [0.25, 0.5, 1]], [3.0, [0.55, 0.3, 1]], [3.3, [0.72, 0.35, 1]], [4.5, [0.82, 0.62, 1]], [6.5, [0.93, 0.88, 1]]];
function colE89(E) { for (let i = 1; i < ESPECTRO89.length; i++) { const [e1, c1] = ESPECTRO89[i], [e0, c0] = ESPECTRO89[i - 1]; if (E <= e1) return mezcla(c0, c1, clamp((E - e0) / (e1 - e0), 0, 1)); } return ESPECTRO89[ESPECTRO89.length - 1][1]; }
const nombreE89 = (E) => E < 1.98 ? 'red' : E < 2.1 ? 'orange' : E < 2.3 ? 'yellow' : E < 2.5 ? 'green' : E < 2.75 ? 'cyan' : E < 2.95 ? 'blue' : E < 3.26 ? 'violet' : E < 4.4 ? 'UV' : 'hard UV';
DISPARA.rayoDuro = function (J) { const A = a89(); if (A.carga) return; A.carga = { k: 'rayo', t0: G.t, tic: 0 }; J.cd = 99; J.tTiro = -9; radio89('rayoDuro'); };
// El blanco que mira la carga: lo más cercano con carga a la mira o en la línea del tiro
function blancoRayo89(J) { const E = a9().E; let m = E ? cerca9(E.apx, E.apy, 2.4, carga9) : null; if (!m) { let bd = 1e9; enLinea9(J.x, J.y, J.fx, J.fy, 30, 0.6, (o, s) => { if (carga9(o) && s < bd) { bd = s; m = o; } }); } return m; }
function pasoCarga89b(dt) {
  const A = a89(), J = G.J, c = A.carga; if (!c || c.k !== 'rayo') return;
  if (G.fin || J.fuerza !== 0 || J.inst[0] !== 'rayoDuro') { A.carga = null; J.cd = Math.min(J.cd, 0.15); return; }
  const u = clamp((G.t - c.t0) / T_RD89, 0, 1); if (Math.floor(u * 12) !== c.tic && u < 1) { c.tic = Math.floor(u * 12); SON89b.afina(u); }
  c.bl = blancoRayo89(J); c.bl = c.bl ? c.bl.id : 0;
  if (J.apreta) return;
  A.carga = null; const E = energia89(u), b = boca9(J); A.ultE = E;
  ent89({ k: 'fot', x0: b[0], y0: b[1], x: b[0], y: b[1], ux: J.fx, uy: J.fy, E, col: colE89(E), vida: 1.2 });
  J.cd = 0.55; J.tTiro = G.t; J.kTiro = 0; J.retro = 1; J.patada = 1 + E * 0.5; SON89b.foton(b[0], b[1], u); tiembla(0.5 + E * 0.3);      // la recarga es fija: más fotones por segundo no arrancan más electrones
}
PASO89.fot = function (e, dt) {
  const nx = e.x + e.ux * C_LUZ * dt, ny = e.y + e.uy * C_LUZ * dt;
  let hit = null; for (const m of G.mon) { if (!vivo9(m) || !carga9(m)) continue; if (distSeg(m.x, m.y, e.x, e.y, nx, ny) < R9(m) + 0.3) { hit = m; break; } }
  if (!hit) for (const o of G.objetos) { if (!o.fuera && distSeg(o.x, o.y, e.x, e.y, nx, ny) < 0.9) { o.golpe = G.t; efecto({ k: 'onda', x: e.x, y: e.y, z: 0.9, r0: 3, r1: 20, dur: 0.25, col: e.col, gr: 1 }); return false; } }
  e.x = nx; e.y = ny;
  if (hit) { fotoelectrico89(e, hit); return false; }
  return G.t - e.t0 < e.vida && Math.abs(e.x) < LIM.x + 1 && e.y > LIM.y0 - 1.5 && e.y < LIM.y1 + 1;
};
function fotoelectrico89(e, m) {
  const W = umbral89(m), x = m.x - e.ux * R9(m) * 0.7, y = m.y - e.uy * R9(m) * 0.7;
  if (e.E < W) {      // por debajo del umbral no pasa nada, da igual cuántos fotones lleguen
    SON89b.nada(x, y); efecto({ k: 'onda', x, y, z: 0.9, r0: 3, r1: 18, dur: 0.3, col: GRIS, gr: 1 }); dice89(m.x, m.y + 1.8, e.E.toFixed(1) + ' eV < W ' + W.toFixed(1) + ' eV', GRIS89);
    salpica89(x, y, 0.9, 4, 1, 2.5, 0.5, 1.5, { col: e.col, col2: [0.2, 0.2, 0.25], tam: 1.4, vida: 0.4 }); ent89({ k: 'nada', x, y, col: e.col }); return; }
  const K = e.E - W; pega9(m, 0, 22 + 36 * K, x, y); m.ion89 = G.t + 3; m.kx += e.ux * (3 + K * 2); m.ky += e.uy * (3 + K * 2);
  golpe89(0.05 + 0.025 * K, 2 + K * 1.2, 0.12 + 0.06 * K); SON89b.libera(x, y); if (K > 1.2) marca89(m.x, m.y);
  fxGolpe(x, y, { col: e.col, r: 0.8 + K * 0.25, f: Math.min(3, 1 + K * 0.6), z: 0.9, para: 0, tiembla: 0, grieta: K > 1.2, ang: Math.atan2(-e.uy, -e.ux) }); efecto({ k: 'onda', x, y, z: 0.9, r0: 4, r1: 40 + K * 12, dur: 0.35, col: e.col, gr: 2 }); efecto({ k: 'luz', x, y, z: 0.9, dur: 0.2, col: e.col, r: 40, fz: 2.2, lf: 0.8 });
  for (let i = 0; i < 8 + Math.round(K * 3); i++) { const a = azarV() * 6.283, v = 3 + azarV() * (3 + K * 2); resto89(x, y, 1, Math.cos(a) * v, Math.sin(a) * v * 0.85, 2 + azarV() * 4, { tipo: 'esquirla', col: mezcla(e.col, BLANCO, 0.5), col2: [0.25, 0.3, 0.45], tam: 2.5 + azarV() * 2, vida: 1.1, reb: 0.3 }); }
  const a = Math.atan2(-e.uy, -e.ux) + (azar() < 0.5 ? -1 : 1) * (0.6 + azar() * 0.8), v = 7 + 7 * Math.sqrt(K);
  ent89({ k: 'eFo', x, y, ux: Math.cos(a), uy: Math.sin(a), v, K, de: m.id, cam: [], vida: 0.6 });
  dice89(m.x, m.y + 2, 'e⁻  ' + K.toFixed(1) + ' eV', AMAR); ent89({ k: 'ion', id: m.id, x: m.x, y: m.y, r: R9(m), col: e.col });
}
// El fotoelectrón: sale con E − W y pega a lo siguiente con carga
PASO89.eFo = function (e, dt) {
  const nx = e.x + e.ux * e.v * dt, ny = e.y + e.uy * e.v * dt; e.v *= Math.exp(-1.6 * dt);
  for (const m of G.mon) { if (!vivo9(m) || m.id === e.de || !carga9(m)) continue; if (distSeg(m.x, m.y, e.x, e.y, nx, ny) < R9(m) + 0.3) { pega9(m, 0, 10 + 10 * e.K, e.x, e.y); salpica89(e.x, e.y, 0.9, 6, 2, 5, 1, 3, { col: BLANCO, col2: AMAR, tam: 1.6, vida: 0.4 }); efecto({ k: 'onda', x: e.x, y: e.y, z: 0.9, r0: 3, r1: 22, dur: 0.25, col: AMAR, gr: 1 }); return false; } }
  e.x = nx; e.y = ny; e.cam.push([e.x, e.y]); if (e.cam.length > 12) e.cam.shift(); return G.t - e.t0 < e.vida;
};
PINTA89.eFo = function (e, t) { const H = P389(e.x, e.y, 0.9), T0 = P389(e.x - e.ux, e.y - e.uy, 0.9), Ln = Math.hypot(H[0] - T0[0], H[1] - T0[1]) || 1; fxCometa(H[0], H[1], (H[0] - T0[0]) / Ln, (H[1] - T0[1]) / Ln, 20 + e.v * 1.6, 4.5, AMAR, 1, { chispas: 0.5 }); PIN.mancha(H[0], H[1], 10, 10, AMAR, 0.95, 1.6); discoV89(H[0], H[1], 3, [1, 1, 0.8], 1); foco(H[0] + CX, H[1] + CY, 20, AMAR, 1.2, 0.4); };
PASO89.nada = (e) => G.t - e.t0 < 0.35;
PINTA89.nada = (e, t) => { const u = (t - e.t0) / 0.35, p = P389(e.x, e.y, 0.9); PIN.mancha(p[0], p[1], 10 * (1 - u) + 4, 10 * (1 - u) + 4, e.col, 0.5 * (1 - u), 1.6); PIN.linea(p[0] - 5, p[1] - 5, p[0] + 5, p[1] + 5, 2, GRIS89, 1 - u, 1.5); PIN.linea(p[0] - 5, p[1] + 5, p[0] + 5, p[1] - 5, 2, GRIS89, 1 - u, 1.5); };
// La coraza ionizada: le faltan electrones y brilla del color de la luz que se los quitó
PASO89.ion = (e) => { const m = G.mon.find(o => o.id === e.id && !o.muerto); if (m) { e.x = m.x; e.y = m.y; } return !!m && G.t - e.t0 < 3; };
PINTA89.ion = (e, t) => { const ed = t - e.t0, k = clamp((3 - ed) / 0.5, 0, 1), c = P389(e.x, e.y, 1), R = e.r * M.PXM + 6; for (let i = 0; i < 6; i++) { const a = t * 2 + i * 1.047; PIN.punto(c[0] + Math.cos(a) * R, c[1] + Math.sin(a) * R * 0.8, e.col, 0.9 * k, 2); } aroV89(c[0], c[1], R, 1, e.col, 0.45 * k * (0.6 + 0.4 * Math.sin(t * 12))); if (ed < 2.6) rotulo9('io' + e.id, e.x, e.y + e.r + 1.9, 'ionised', e.col); };
// El fotón: un paquete de onda gordo, del color de su energía y con su longitud de onda de verdad, más corta cuanto más energía
PINTA89.fot = function (e, t) {
  const d = (t - e.t0) * C_LUZ, tl = Math.max(0, d - 3), H = P389(e.x, e.y, 0.9), T0 = P389(e.x0 + e.ux * tl, e.y0 + e.uy * tl, 0.9), L = Math.hypot(H[0] - T0[0], H[1] - T0[1]) || 1, ux = (H[0] - T0[0]) / L, uy = (H[1] - T0[1]) / L, lam = 24 / e.E;
  const env = (q) => Math.exp(-Math.pow((q - L * 0.6) / (L * 0.32 + 1), 2));
  for (let q = 0; q < L; q += L / 5) PIN.mancha(T0[0] + ux * q, T0[1] + uy * q, 12 * env(q) + 3, 12 * env(q) + 3, e.col, 0.35 * env(q), 1.5);
  if (typeof fxRelleno === 'function') { const qa = L * 0.25, qb = L; fxRelleno(T0[0] + ux * qa, T0[1] + uy * qa, T0[0] + ux * qb, T0[1] + uy * qb, 7, e.col, 0.6, L / 4); for (let q = 0; q <= L; q += 12) PIN.sombra(T0[0] + ux * q, T0[1] + uy * q + 16, 8, 3.5, 0.25 * env(q)); }      /* el paquete tiene cuerpo relleno debajo de la onda y sombra en el suelo */
  let p0 = null; for (let q = 0; q <= L; q += 1.5) { const o = Math.sin(q / lam * 6.283 - t * 70) * 7 * env(q), p = [T0[0] + ux * q - uy * o, T0[1] + uy * q + ux * o]; if (p0) { PIN.linea(p0[0], p0[1], p[0], p[1], 4, e.col, 0.9 * env(q) + 0.1, 2.6); PIN.linea(p0[0], p0[1], p[0], p[1], 1.6, BLANCO, 0.8 * env(q), 1.2); } p0 = p; }
  PIN.mancha(H[0], H[1], 12, 12, e.col, 0.9, 1.7); discoV89(H[0], H[1], 3.5, mezcla(e.col, BLANCO, 0.6), 1); foco(H[0] + CX, H[1] + CY, 30, e.col, 1.4, 0.5);
};
// La carga: un arco con el espectro sobre el físico, la aguja con la energía del fotón y la marca del umbral del blanco
function pintaCarga89b(J, t, bocaS) {
  const A = a89(), c = A.carga; if (!c || c.k !== 'rayo') return; const u = clamp((t - c.t0) / T_RD89, 0, 1), E = energia89(u), col = colE89(E), p = P389(J.x, J.y, 3.1), R = 40, a0 = Math.PI * 1.15, a1 = Math.PI * 1.85, ang = (x) => a0 + (a1 - a0) * (x - E0_89) / (E1_89 - E0_89);
  // el espectro es un arco grueso con cuerpo, sobre una placa oscura. Lo encendido va a todo color y lo que falta, apagado. La aguja es una cuña con núcleo de su color, no una raya blanca
  const seg = (q0, q1, rr, hw, cc, al) => { const a = [p[0] + Math.cos(q0) * rr, p[1] + Math.sin(q0) * rr], b = [p[0] + Math.cos(q1) * rr, p[1] + Math.sin(q1) * rr], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; PIN.efectoR((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (b[0] - a[0]) / l, (b[1] - a[1]) / l, l / 2 + 1.2, hw, cc, al, 7, 0.05, 0.45, 0); };
  if (PIN.sombraR) PIN.efecto(true, p[0], p[1] - 16, R + 18, R * 0.85, [0, 0, 0], 0.55, 0, 0.6); else PIN.efecto(true, p[0], p[1] - 14, R + 8, R * 0.7, [0, 0, 0], 0.35, 0, 0.7);
  for (let i = 0; i < 28; i++) { const x0 = E0_89 + (E1_89 - E0_89) * i / 28, x1 = E0_89 + (E1_89 - E0_89) * (i + 1) / 28, q0 = ang(x0), q1 = ang(x1), cc = colE89((x0 + x1) / 2), on = x0 <= E;
    if (PIN.efectoR) { seg(q0, q1, R, on ? 7 : 4.5, cc, on ? 0.85 : 0.22); if (on) seg(q0, q1, R + 1, 2, mezcla(cc, BLANCO, 0.35), 0.55); seg(q0, q1, R, on ? 13 : 8, cc, on ? 0.16 : 0.05); }
    else { fxBanda(p[0] + Math.cos(q0) * R, p[1] + Math.sin(q0) * R, p[0] + Math.cos(q1) * R, p[1] + Math.sin(q1) * R, on ? 4.5 : 3, cc, on ? 0.5 : 0.18); } }
  for (const W of [1.65, 3.26]) { const q = ang(W); if (PIN.efectoR) seg(q - 0.012, q + 0.012, R + 11, 1.6, [0.75, 0.8, 0.95], 0.5); }      // las marcas del visible: rojo a 1,65 eV y violeta a 3,26 eV
  const m = c.bl ? G.mon.find(o => o.id === c.bl && !o.muerto) : null;
  if (m) { const W = umbral89(m), q = ang(W), ok = E >= W, cc = ok ? VERDEN89 : ROJO9, d = [Math.cos(q), Math.sin(q)], a = [p[0] + d[0] * (R - 10), p[1] + d[1] * (R - 10)], b = [p[0] + d[0] * (R + 12), p[1] + d[1] * (R + 12)];
    if (PIN.efectoR) { PIN.efectoR((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d[0], d[1], 12, 3.2, cc, 0.95, 7, 0.15, 0.6, 0); PIN.efectoR(b[0], b[1], d[0], d[1], 5, 5, cc, 0.9, 4, 0.1, 1, 0.5); } else PIN.linea(a[0], a[1], b[0], b[1], 3, cc, 1, 2);
    const g = P389(m.x, m.y, 0); PIN.anillo(g[0], g[1], R9(m) * M.PXM + 5, 2.5, cc, 0.6 + 0.4 * Math.sin(t * 20), true); rotulo9('rdW', m.x, m.y + R9(m) + 2.2, 'W ' + W.toFixed(1) + ' eV' + (ok ? '  free' : ''), cc); }
  { const q = ang(E), d = [Math.cos(q), Math.sin(q)], Ln = R + 8;
    if (PIN.efectoR) { PIN.efectoR(p[0] + d[0] * Ln / 2, p[1] + d[1] * Ln / 2, d[0], d[1], Ln / 2, 6, col, 0.9, 4, 0.18, 1, 0.4); PIN.efectoR(p[0] + d[0] * Ln * 0.55, p[1] + d[1] * Ln * 0.55, d[0], d[1], Ln * 0.42, 2.2, mezcla(col, BLANCO, 0.45), 0.85, 4, 0.3, 1, 0.5); }
    else { fxBanda(p[0], p[1], p[0] + d[0] * (R + 6), p[1] + d[1] * (R + 6), 2.5, col, 0.8); PIN.linea(p[0], p[1], p[0] + d[0] * (R + 6), p[1] + d[1] * (R + 6), 2, BLANCO, 1, 1.4); }
    PIN.mancha(p[0] + d[0] * R, p[1] + d[1] * R, 16, 16, col, 0.9, 1.5); discoV89(p[0], p[1], 5, mezcla(col, [0.15, 0.15, 0.25], 0.4), 1); discoV89(p[0], p[1], 2.5, mezcla(col, BLANCO, 0.5), 1); foco(p[0] + d[0] * R + CX, p[1] + d[1] * R + CY, 26, col, 1.2, 0.4); }
  rotulo9('rdE', J.x, J.y - 2.6, E.toFixed(1) + ' eV  ' + nombreE89(E), col);
  // en la boca, la luz que se afina: se estrecha y se vuelve más blanca
  PIN.mancha(bocaS[0], bocaS[1], 10 + 8 * u, 10 + 8 * u, col, 0.6 + 0.4 * u, 1.7); discoV89(bocaS[0], bocaS[1], 2 + 3 * u, mezcla(col, BLANCO, u), 1); aroV89(bocaS[0], bocaS[1], 16 - 9 * u, 1.5, col, 0.4 + 0.6 * u); foco(bocaS[0] + CX, bocaS[1] + CY, 20 + 20 * u, col, 0.7 + u, 0.3 * u);
}

// =====================================================================
// W2. Fusión de protones. En el Sol dos protones se funden en deuterio. Antes uno tiene que pasar a neutrón, y eso solo lo hace la débil:
// p → n + e⁺ + ν. La fuerte los junta y nace un sol pequeño. El positrón vuela a la chispa más cercana y se aniquila. El neutrino se va.
// Las tres fuerzas trabajan en orden y se ven.
DISPARA.fusionSolar = function (J, I, bx, by) { ent89({ k: 'wSol', x: bx, y: by, ux: J.fx, uy: J.fy, v: I.vel, vida: 1.8 }); SON89b.wSol(bx, by); tiembla(1.4); radio89('fusionSolar'); efecto({ k: 'luz', x: bx, y: by, z: 0.9, dur: 0.14, col: VIOL, r: 34, fz: 2, lf: 0.6 }); };
PASO89.wSol = function (e, dt) {
  const nx = e.x + e.ux * e.v * dt, ny = e.y + e.uy * e.v * dt;
  for (const m of G.mon) { if (!vivo9(m)) continue; if (distSeg(m.x, m.y, e.x, e.y, nx, ny) < R9(m) + 0.5) { tocaSol89(m, e); return false; } }
  e.x = nx; e.y = ny; if (G.t - e.t0 > e.vida || Math.abs(e.x) > LIM.x + 1 || e.y < LIM.y0 - 1.5 || e.y > LIM.y1 + 1) { efecto({ k: 'onda', x: e.x, y: e.y, z: 0.9, r0: 4, r1: 30, dur: 0.35, col: VIOL, gr: 2 }); return false; }
  return true;
};
function tocaSol89(m, e) {
  golpe89(0.06, 2.5, 0.2); efecto({ k: 'w', x: m.x, y: m.y, dur: 0.8 });
  if (!hadron9(m)) { if (efectoW(m)) transforma(m, { x: e.x, y: e.y }); danaMonstruo(m, 2, 45, e.x, e.y); dice89(m.x, m.y + 2, 'no nucleon to fuse', GRIS89); return; }
  const esP = m.t === 'proton' && !m.anti, conCarga = carga9(m);
  if (esP) { m.t = 'neutron'; m.wHecho = true; m.tCambio = G.t; marcaW(m); }      // la débil cambia el protón en neutrón de verdad
  if (conCarga) { SON89b.beta(m.x, m.y); dice89(m.x - 1.5, m.y + 3.4, esP ? 'p → n + e⁺ + ν' : 'β⁺  e⁺ + ν', [0.8, 0.65, 1]);
    ent89({ k: 'ePos', x: m.x, y: m.y, a: Math.atan2(e.uy, e.ux) + 2, v: 11, cam: [], de: m.id }); ent89({ k: 'nuS', x: m.x, y: m.y, a: Math.atan2(e.uy, e.ux) + (azarV() - 0.5) * 1.4 }); }
  // la pareja para fundir: el nucleón más cercano, que la fuerte arrastra
  let par = null, bd = 7; for (const o of G.mon) { if (o === m || !vivo9(o) || jefe9(o) || (TIPOS[o.t] || {}).q !== 3) continue; const d = Math.hypot(o.x - m.x, o.y - m.y); if (d < bd) { bd = d; par = o; } }
  if (!par) { for (const o of G.mon) if (vivo9(o) && Math.hypot(o.x - m.x, o.y - m.y) < 2.5 + R9(o)) danaMonstruo(o, 2, 75, m.x, m.y); efecto({ k: 'onda', x: m.x, y: m.y, z: 0.9, r0: 6, r1: 50, dur: 0.4, col: VIOL, gr: 2 }); dice89(m.x, m.y + 3.2, 'no partner. No fusion', GRIS89); return; }
  SON89b.tira(m.x, m.y); ent89({ k: 'junta', a: m.id, b: par.id, xa: m.x, ya: m.y, xb: par.x, yb: par.y, d0: Math.hypot(par.x - m.x, par.y - m.y) });
}
PASO89.junta = function (e, dt) {
  const ed = G.t - e.t0, a = G.mon.find(o => o.id === e.a && !o.muerto), b = G.mon.find(o => o.id === e.b && !o.muerto);
  if (a) { e.xa = a.x; e.ya = a.y; } if (b) { e.xb = b.x; e.yb = b.y; }
  if (ed < 0.42 && a && b) { const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1, toca = R9(a) + R9(b) * 0.6; if (d > toca) { const v = Math.max(d - toca, 0) * Math.min(1, dt * 7); b.x += dx / d * v; b.y += dy / d * v; b.atur = Math.max(b.atur || 0, 0.2); } return true; }
  const x = (e.xa + e.xb) / 2, y = (e.ya + e.yb) / 2; fusion89(x, y, a, b); return false;
};
function fusion89(x, y, a, b) {
  golpe89(0.09, 7, 0.4); SON89b.fusion(x, y); for (let i = 0; i < 3; i++) marca89(x + (azarV() - 0.5) * 3, y + (azarV() - 0.5) * 2);
  for (const m of G.mon) { if (!vivo9(m)) continue; const d = Math.hypot(m.x - x, m.y - y); if (d > 4.2 + R9(m)) continue; danaMonstruo(m, 2, 160 + (m === a || m === b ? 70 : 0), x, y); const e = d || 1; m.kx += (m.x - x) / e * 8; m.ky += (m.y - y) / e * 8; }
  efecto({ k: 'onda', x, y, z: 0.1, r0: 10, r1: 160, dur: 0.7, col: ORO89, gr: 3 }); efecto({ k: 'onda', x, y, z: 1.4, r0: 6, r1: 110, dur: 0.45, col: BLANCO, gr: 2 }); efecto({ k: 'luz', x, y, z: 1.4, dur: 0.4, col: ORO89, r: 80, fz: 1.8, lf: 0.8 });
  salpica89(x, y, 1.4, 28, 5, 14, 3, 9, { col: [1, 1, 0.8], col2: [1, 0.35, 0.05], tam: 2.4, vida: 1.1 });
  ent89({ k: 'sol', x, y, tick: G.t });
}
PASO89.sol = function (e) {
  if (G.t - e.tick >= 0.25) { e.tick = G.t; for (const m of G.mon) if (vivo9(m) && Math.hypot(m.x - e.x, m.y - e.y) < 3 + R9(m)) danaMonstruo(m, 2, 14, e.x, e.y); }
  return G.t - e.t0 < 1.6;
};
// El sol de píxeles: cinco tonos, granos que hierven, corona de rayos, dos protuberancias y una ola de calor por el suelo
PINTA89.sol = function (e, t, dtR) {
  const ed = t - e.t0, nace = Math.min(1, ed / 0.12), k = clamp((1.6 - ed) / 0.5, 0, 1), C = P389(e.x, e.y, 3.4), g = P389(e.x, e.y, 0), R = 30 * nace * (1 + 0.05 * Math.sin(t * 22)) * (0.6 + 0.4 * k);
  if (ed < 0.2) { const u = ed / 0.2; PIN.mancha(C[0], C[1], 90 * (1 - u) + 30, 80 * (1 - u) + 24, [1, 0.9, 0.6], 0.8 * (1 - u), 1.2); }
  for (let i = 0; i < 2; i++) { const ph = clamp((ed - i * 0.18) / 1.1, 0, 1); PIN.anillo(g[0], g[1], 8 + 150 * ph, 5 * (1 - ph) + 1, i ? NARANJA : ORO89, 0.8 * (1 - ph)); }
  PIN.mancha(g[0], g[1], R * 3.2, R * 1.4, NARANJA, 0.45 * k, 1.3);
  fxTubo(g[0], g[1], C[0], C[1], 5 * k + 1, ORO89, 0.6 * k, { luz: 0.6, fil: 2, sem: e.t0 });      // la columna de calor que sube del cristal al sol
  for (let i = 0; i < 18; i++) { const a = i * 0.349 + t * 0.6, l = R * (1.35 + 0.5 * h1(i, Math.floor(t * 8))), w = i % 2 ? 3 : 5; PIN.linea(C[0] + Math.cos(a) * R * 0.9, C[1] + Math.sin(a) * R * 0.9, C[0] + Math.cos(a) * l, C[1] + Math.sin(a) * l, w, ORO89, 0.7 * k, 2.2); }
  for (const [rr, col] of [[1, [0.85, 0.22, 0.04]], [0.84, [1, 0.42, 0.08]], [0.66, [1, 0.66, 0.18]], [0.46, [1, 0.88, 0.48]], [0.24, [1, 1, 0.9]]]) discoV89(C[0], C[1], R * rr, col, k);
  for (let i = 0; i < 10; i++) { const a = h1(i, 3) * 6.283 + t * (0.4 + h1(i, 4)), r = R * 0.75 * Math.sqrt(h1(i, 5)); PIN.mancha(C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r, 4, 4, [1, 0.95, 0.6], 0.5 * k * (0.5 + 0.5 * Math.sin(t * 9 + i)), 1.4); }
  for (const sg of [-1, 1]) { let p0 = null; for (let i = 0; i <= 10; i++) { const s = i / 10, a = (sg > 0 ? -0.6 : 2.5) + s * 1.1, r = R * (1 + 0.55 * Math.sin(s * Math.PI) * (0.8 + 0.2 * Math.sin(t * 5))), p = [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r]; if (p0) PIN.linea(p0[0], p0[1], p[0], p[1], 3, [1, 0.5, 0.15], 0.8 * k, 2.5); p0 = p; } }
  PIN.lente(C[0], C[1], R * 2.4, 7 * k); foco(C[0] + CX, C[1] + CY, R * 3, ORO89, 1.6 * k, 0.7 * k);
  if (SUENA && azarV() < dtR * 40 * k) { const a = azarV() * 6.283; chispas(C[0] + CX + Math.cos(a) * R, C[1] + CY + Math.sin(a) * R, 1, [1, 1, 0.8], NARANJA, 40, 140, a, 0.3, 60, 0.6); }
  // al apagarse queda el deuterio, un protón y un neutrón pegados
  if (ed > 1.0) { const u = clamp((ed - 1.0) / 0.3, 0, 1), kk = clamp((1.9 - ed) / 0.3, 0, 1) * u, D = P389(e.x, e.y, 1.2); discoV89(D[0] - 5, D[1], 6, [1, 0.55, 0.25], kk); discoV89(D[0] + 5, D[1], 6, [0.62, 0.65, 0.72], kk); PIN.mancha(D[0], D[1], 18, 12, ORO89, 0.5 * kk, 1.5); rotulo9('dd' + e.t0, e.x, e.y + 2.6, 'p + n → d  deuterium  2.2 MeV', ORO89); }
};
PINTA89.junta = function (e, t) {
  const ed = t - e.t0, A = P389(e.xa, e.ya, 1), B = P389(e.xb, e.yb, 1), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / L, ny = (B[0] - A[0]) / L, u = clamp(ed / 0.42, 0, 1);
  for (let c = 0; c < 3; c++) { let p0 = null; for (let i = 0; i <= 12; i++) { const s = i / 12, o = Math.sin(s * 9 + t * 30 + c * 2.094) * (5 - 3 * u) * Math.sin(s * Math.PI), p = [A[0] + (B[0] - A[0]) * s + nx * o, A[1] + (B[1] - A[1]) * s + ny * o]; if (p0) PIN.linea(p0[0], p0[1], p[0], p[1], 3.5, [QR, QG, QB][c], 0.9, 2.4); p0 = p; } }
  for (const q of [A, B]) { PIN.mancha(q[0], q[1], 20, 20, ORO89, 0.3 + 0.5 * u, 1.5); aroV89(q[0], q[1], 14 - 6 * u, 2, ORO89, 0.8); }
  const M2 = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; PIN.mancha(M2[0], M2[1], 10 + 30 * u, 10 + 30 * u, [1, 0.9, 0.6], 0.6 * u, 1.4); foco(M2[0] + CX, M2[1] + CY, 30 + 40 * u, ORO89, 0.8 + 1.6 * u, 0.6 * u);
  const g = P389((e.xa + e.xb) / 2, (e.ya + e.yb) / 2, 0); aviso89((e.xa + e.xb) / 2, (e.ya + e.yb) / 2, 4.2, ORO89, u, t);
};
PINTA89.wSol = function (e, t) {
  const H = P389(e.x, e.y, 0.9), S = P389(e.x, e.y, 0), ed = t - e.t0;
  PIN.sombra(S[0], S[1], 12, 4, 0.4); PIN.mancha(H[0], H[1], 24, 22, VIOL, 0.75, 1.6); discoV89(H[0], H[1], 9, [0.55, 0.35, 0.95], 1); discoV89(H[0] - 2, H[1] - 2, 4, [0.9, 0.8, 1], 1); PIN.lente(H[0], H[1], 26, 4);
  for (let i = 0; i < 2; i++) { const a = t * (5 + i * 3) + i; PIN.efecto(false, H[0], H[1], 15, 15 * Math.abs(Math.cos(a)) + 2, i ? ORO89 : [0.8, 0.6, 1], 0.8, 1, 13 / 15, 1.5 / 15, 0); }
  for (let i = 0; i < 6; i++) { const a = -t * 4 + i * 1.047, r = 14 + 2 * Math.sin(t * 12 + i); PIN.punto(H[0] + Math.cos(a) * r, H[1] + Math.sin(a) * r * 0.8, ORO89, 1, 2); }
  foco(H[0] + CX, H[1] + CY, 40, VIOL, 1.6, 0.6); rotulo9('ws' + e.t0, e.x, e.y + 2.2, 'W+', [0.8, 0.6, 1]);
  if (SUENA && azarV() < 0.5) resto89(e.x, e.y, 0.9, (azarV() - 0.5) * 2, (azarV() - 0.5) * 2, 1 + azarV() * 2, { col: ORO89, col2: VIOL, tam: 1.4, vida: 0.5 });
};
// El positrón busca la chispa más cercana y se aniquila en dos fotones de 511 keV
PASO89.ePos = function (e, dt) {
  const ed = G.t - e.t0, o = ed > 0.15 ? cerca9(e.x, e.y, 16, (m) => carga9(m) && !hadron9(m)) : null;
  if (o) { let da = Math.atan2(o.y - e.y, o.x - e.x) - e.a; while (da > Math.PI) da -= 6.283; while (da < -Math.PI) da += 6.283; e.a += clamp(da, -7 * dt, 7 * dt); }
  e.x += Math.cos(e.a) * e.v * dt; e.y += Math.sin(e.a) * e.v * dt; e.cam.push([e.x, e.y]); if (e.cam.length > 14) e.cam.shift();
  const toca = o && Math.hypot(o.x - e.x, o.y - e.y) < R9(o) + 0.3;
  if (toca || ed > 1.8 || Math.abs(e.x) > LIM.x || e.y < LIM.y0 || e.y > LIM.y1) { const an = azar() * 3.1416; if (toca) danaMonstruo(o, 0, 30, e.x, e.y); rayosGamma(e.x, e.y, Math.cos(an), Math.sin(an), null); SON9.ping(e.x, e.y); efecto({ k: 'aniq', x: e.x, y: e.y, z: 0.9, dur: 0.45, r: 1 }); dice89(e.x, e.y + 0.9, '2 × 511 keV', BLANCO); tiembla(1.6); return false; }
  return true;
};
PINTA89.ePos = function (e) { for (let i = 0; i < e.cam.length; i++) { const q = P389(e.cam[i][0], e.cam[i][1], 0.9), k = i / e.cam.length; PIN.mancha(q[0], q[1], 2 + 5 * k, 2 + 5 * k, ROJO9, 0.6 * k, 1.5); } const H = P389(e.x, e.y, 0.9); PIN.mancha(H[0], H[1], 11, 11, ROJO9, 1, 1.6); discoV89(H[0], H[1], 3, [1, 0.8, 0.75], 1); foco(H[0] + CX, H[1] + CY, 18, ROJO9, 1, 0.4); rotulo9('ep' + e.t0, e.x, e.y + 1.3, 'e+', ROJO9); };
// El neutrino se va recto por la pared sin tocar nada
PASO89.nuS = (e) => G.t - e.t0 < 1.4;
PINTA89.nuS = function (e, t) { const l = (t - e.t0) * 20; for (let i = 0; i < 7; i++) { const ll = l - i * 0.8; if (ll < 0) continue; const Q = P389(e.x + Math.cos(e.a) * ll, e.y + Math.sin(e.a) * ll, 0.9); PIN.mancha(Q[0], Q[1], 6 - i * 0.6, 6 - i * 0.6, [0.7, 0.6, 1], 0.55 * (1 - i / 7), 1.5); } const Q = P389(e.x + Math.cos(e.a) * l, e.y + Math.sin(e.a) * l, 0.9); PIN.punto(Q[0], Q[1], BLANCO, 1, 2); if (t - e.t0 < 1) rotulo9('nu' + e.t0, e.x + Math.cos(e.a) * l, e.y + Math.sin(e.a) * l + 1, 'ν', [0.8, 0.7, 1]); };

// ---------- fichas, registro e iconos del nivel 9 ----------
registra89('espalacion', { tipo: 'inst', fam: 1, rar: 2, n: 'Spallation', c: 'Spallation', ficha: 'A heavy proton slug. Against a golem, a boss or a lead block it bursts into a spray of neutrons that bounce off the floor and hit hadrons.', fis: 'A fast proton smashed into a heavy nucleus chips out twenty or thirty neutrons. The European Spallation Source in Lund makes its neutron beams this way.', lic: '' },
  { fuerza: 1, n: 'Spallation', d: 'Bursts big hadrons and lead into a spray of neutrons', cad: 0.9, dano: 38, dispara: 'espalacion', alcance: 16, patada: 3 },
  (q) => { base9(q); brilla9(q, 32, 28, 20, 'rgba(140,255,150,0.55)'); ic9(q, circ9(32, 28, 11), '#8a8f9c', '#5a5f6c', '#d0d6e0'); for (let i = 0; i < 3; i++) raya9(q, 25 + i * 4, 20 + i * 5, 34 + i * 3, 28 + i * 2, 1.4, '#ff7a3a'); ic9(q, circ9(10, 30, 5), '#ff8a3a', '#b84a1a', '#ffe0b0'); for (let i = 0; i < 7; i++) { const a = i * 0.9; punto9(q, 32 + Math.cos(a) * 19, 28 + Math.sin(a) * 15, 2.2, '#c9ced8'); } });
registra89('yukawa', { tipo: 'inst', fam: 1, rar: 2, n: 'Yukawa Lance', c: 'Yukawa', ficha: 'A pion that leaps from hadron to hadron, pulling each pair together. It only reaches the next one if it is close. Bunch them up.', fis: 'Yukawa predicted in 1935 that nucleons attract by swapping pions. The pion has mass, so the force reaches only about 1.4 fermi. Nobel Prize 1949.', lic: 'The range is scaled from fermis to metres.' },
  { fuerza: 1, n: 'Yukawa Lance', d: 'A pion that chains between close hadrons', cad: 0.75, dano: 17, dispara: 'yukawa', alcance: 12, patada: 1.4 },
  (q) => { base9(q); for (const [x, y] of [[12, 34], [28, 22], [44, 32]]) ic9(q, circ9(x, y, 6), '#e08a3a', '#9a5422', '#ffd9a0'); q.strokeStyle = '#ff72b6'; q.lineWidth = 2; q.beginPath(); q.moveTo(12, 34); q.quadraticCurveTo(18, 14, 28, 22); q.quadraticCurveTo(38, 12, 44, 32); q.stroke(); punto9(q, 36, 17, 3.5, '#ffb0d8'); punto9(q, 36, 17, 1.5, '#ffffff'); q.strokeStyle = 'rgba(255,120,180,0.5)'; q.setLineDash([2, 2]); q.beginPath(); q.arc(44, 32, 11, 0, 6.2832); q.stroke(); q.setLineDash([]); });
registra89('rayoDuro', { tipo: 'inst', fam: 0, rar: 1, n: 'Hard Ray', c: 'Hard Ray', ficha: 'Hold to raise the photon energy from red to ultraviolet. One photon flies on release. Below the target threshold it does nothing at all. Fire rate does not help.', fis: 'Light frees an electron only if each photon has enough energy, E = hf ≥ W. Brighter dim light does nothing. Einstein won his Nobel Prize for this.', lic: 'Each monster has an invented threshold. The ionised target taking more photon damage is a game rule.' },
  { fuerza: 0, n: 'Hard Ray', d: 'Hold to tune the photon. Only energy above threshold counts', cad: 0.2, dano: 18, dispara: 'rayoDuro', patada: 2 },
  (q) => { base9(q); const cs = ['#ff3020', '#ff8a20', '#ffd820', '#50ff50', '#30d0ff', '#4060ff', '#a040ff']; for (let i = 0; i < 7; i++) { q.strokeStyle = cs[i]; q.lineWidth = 3; q.beginPath(); q.arc(28, 34, 22 - i * 2.4, Math.PI * 1.1, Math.PI * 1.9); q.stroke(); } brilla9(q, 44, 22, 12, 'rgba(200,170,255,0.8)'); q.strokeStyle = '#e8dcff'; q.lineWidth = 2; q.beginPath(); for (let x = 6; x <= 44; x++) q.lineTo(x, 22 + Math.sin(x * (0.3 + x * 0.02)) * 3); q.stroke(); punto9(q, 46, 22, 3, '#ffffff'); punto9(q, 50, 14, 2, '#ffd84a'); });
registra89('fusionSolar', { tipo: 'inst', fam: 2, rar: 4, n: 'Proton Fusion', c: 'Fusion', ficha: 'A slow W ball. It turns a proton into a neutron, the strong force drags in a partner and they fuse into a small sun. The positron hunts an electron.', fis: 'In the Sun two protons fuse into deuterium. One must first turn into a neutron and only the weak force can do it. That is why the Sun lasts billions of years.', lic: 'In the Sun a proton waits billions of years on average for this. Here one shot is enough.' },
  { fuerza: 2, n: 'Proton Fusion', d: 'Turns a proton to a neutron and fuses it into a small sun', cad: 1.6, dano: 0, dispara: 'fusionSolar', vel: 10, patada: 3.5 },
  (q) => { brilla9(q, 28, 28, 26, 'rgba(255,180,60,0.8)'); for (let i = 0; i < 12; i++) { const a = i * 0.524; raya9(q, 28 + Math.cos(a) * 13, 28 + Math.sin(a) * 13, 28 + Math.cos(a) * (19 + (i % 2) * 4), 28 + Math.sin(a) * (19 + (i % 2) * 4), 2.5, '#ffc040'); } ic9(q, circ9(28, 28, 12), '#ff9a20', '#c05010', '#fff0a0'); ic9(q, circ9(24, 28, 5), '#ff8a3a', '#b84a1a', '#ffe0b0'); ic9(q, circ9(33, 28, 5), '#8a8f9c', '#5a5f6c', '#d0d6e0'); punto9(q, 46, 10, 3, '#a070ff'); });
Object.assign(BOCA89, { espalacion: NAR89, yukawa: ROSA, rayoDuro: () => colE89(A89.ultE || 3), fusionSolar: ORO89 });
Object.assign(RADIO89, {
  espalacion: ['souto', 'A fast proton into a heavy nucleus knocks out a spray of neutrons. | Lund built a whole lab on that. We use it on golems.'],
  yukawa: ['varela', 'Varela here. Nucleons stick by throwing pions at each other. | Pions are heavy, so they only reach next door. Bunch them up.'],
  rayoDuro: ['souto', 'Only the energy of each photon frees an electron, not how many. | Red does nothing to a golem. Tune it up to blue and let go.'],
  fusionSolar: ['varela', 'Varela here. The Sun is slow because a proton must become a neutron. | Only the weak force does that. Now you have it in your hand.'],
});
