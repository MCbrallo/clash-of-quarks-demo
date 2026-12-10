// Lo común de los monstruos nuevos. Lo usan monstruo_apilamiento.js, monstruo_pentaquark.js y monstruo_tetraquark.js.
// Va antes que ellos porque construye.py los ordena por nombre. Todo cuelga de M9 y de los enganches de monstruos9.js, sin tocar juego.js ni dibuja.js.
// Los cuadros salen de Blender y se pegan en el atlas. Si el atlas aún no los tiene, cada monstruo se dibuja por código con otro cuadro de base.
const M12_DICHO = {};
// El cuadro f si está en el atlas. Si no, el de repuesto.
const m12F = (f, otro) => (typeof M !== 'undefined' && M.frames && M.frames[f]) ? f : otro;
// La frase de radio de la primera vez que sale en la sesión. Espera a que pase el cartel de NEW para no pisarlo (la radio calla mientras está).
function m12Radio(m, id, txt, quien) {
  if (M12_DICHO[id] || m.est === 'nace' || G.t - m.t0 < 3.4 || typeof window === 'undefined' || typeof window.radioJuego !== 'function') return;
  const UI = window.__coq && window.__coq.ui; if (UI && UI.tira && UI.t - UI.tira.t0 < 3.3) return;
  M12_DICHO[id] = 1; try { window.radioJuego(txt, 6.5, quien || 'varela'); } catch (e) { }
}
// Muerte propia. Lleva las cuentas como mata() de juego.js. El detector lo apunta como suceso y como medido.
function m12Muere(m, fuerza, id) {
  m.muerto = true; const f = Math.min(3, fuerza === undefined ? 3 : fuerza); G.bajas[f]++; G.total++; mide(id); evento(f, id);
  SON.muerte(true, m.x, m.y); SON.firma && SON.firma(m.t, m.x, m.y); G.parada = Math.max(G.parada, 0.07); tiembla(3);
}
// Lo que se dibuja después de morir. finD de cada tipo lo pinta (monstruos9.js lo llama desde m9DibujaMundo).
function m12Fin(o) { const S = m9S(); S.fin = (S.fin || []).filter(f => G.t - f.t0 < (f.dur || 2)); o.t0 = G.t; S.fin.push(o); return o; }
// Daño que entra según la forma. Se mira después del golpe, como la armadura de los jefes, así vale para cualquier arma.
function m12Escala(m, k, txt, col) {
  if (m.hpAnt === undefined) m.hpAnt = m.hp;
  if (m.hp < m.hpAnt) { const d = m.hpAnt - m.hp; m.hp = Math.max(1, m.hpAnt - d * k); if (txt && G.t - (m.tEsc || -9) > 1.4) { m.tEsc = G.t; texto(m.x, m.y + 3, txt, col || M9_GRIS); } }
  m.hpAnt = m.hp;
}
// Pinta un núcleo de luz con halo: un cuerpo de color con su centro blanco y su luz en el suelo. En píxeles de pantalla.
function m12Nucleo(x, y, r, col, al) { PIN.mancha(x, y, r * 2.4, r * 2.4, col, 0.45 * al, 1.6); PIN.mancha(x, y, r * 1.2, r * 1.2, col, 0.9 * al, 1.3); PIN.mancha(x, y, r * 0.55, r * 0.55, BLANCO, al, 1.2); foco(x + CX, y + CY, r * 3 + 6, col, 0.9 * al, 0.35 * al); }
// Sin pantalla (bots y simulaciones) no está, así que se llama con cuidado.
const m12Golpe = (x, y, o) => { if (typeof fxGolpe === 'function') fxGolpe(x, y, o); };
