// Ente de ejemplo del kit. Solo sirve para probar el kit y enseñar cómo se escribe un ente2.
// Va oculto: no sale en el bestiario de quien juega ni en la galería salvo que se pida. No tiene monstruo en la partida.
'use strict';
ente2('zejemplo', {
  oculto: true,
  familia: 'leptones', papel: 'normal', nivel: 1,
  n: 'Test Drop', real: 'Kit test particle', simbolo: 'x⁻',
  carga: -1, masaMeV: 0.511, vidaS: 2.2e-6, quarks: [], sabor: null, lepton: 'e',
  clase: 'diminuto', anti: false, gemelo: null, monstruo: null,
  vitrina: {
    // El cuerpo en texeles, con el pie en (0, 0) y la cara hacia la derecha. El kit pone contorno, borde de carga, sombra y halo
    pinta(c, e, t, caja, o) {
      const K = o.kit, u = o.u, luz = K.BIBLIA.lepton.e;
      let sx = 1, sy = 1, dy = 0, dx = 0, rot = 0, col = luz, cresta = 0.3;
      if (e === 'nace') { sx = sy = 0.25 + 0.75 * u; }
      else if (e === 'avanza') { const f = (t * 2.2) % 1; dy = -Math.round(Math.sin(f * Math.PI) * 6); sy = f < 0.12 ? 0.85 : 1.04; sx = 2 - sy; dx = Math.round(Math.sin(t * 1.1) * 2); }
      else if (e === 'avisa') { cresta = 0.6 + 0.4 * Math.abs(Math.sin(t * 16)); dx = Math.round(Math.sin(t * 50)); sy = 0.92; sx = 1.06; }
      else if (e === 'ataca') { cresta = 1; sy = 1 + 0.25 * Math.sin(u * Math.PI); sx = 2 - sy; }
      else if (e === 'recibe') { const k = Math.max(0, 1 - u * 1.5); sx = 1 + 0.25 * k; sy = 1 - 0.2 * k; dx = -Math.round(5 * k); }
      else if (e === 'atraviesa') { rot = Math.sin(t * 30) * 0.08 * (1 - u); }
      else if (e === 'cortado') { rot = Math.sin(t * 14) * 0.25 * (1 - 0.5 * u); cresta = 0; }
      else if (e === 'transforma') { col = K.mezcla(luz, K.BIBLIA.debil, Math.sin(u * Math.PI)); sx = 1 + 0.1 * Math.sin(t * 24); sy = 2 - sx; }
      else if (e === 'muere') { sx = sy = Math.max(0.08, 1 - u); cresta = 0; }
      else if (e === 'pose') { sy = 1 + 0.05 * Math.sin(t * 3); sx = 2 - sy; cresta = 0.4 + 0.3 * Math.sin(t * 5); }
      const T = K.tonos(col);
      c.save(); c.translate(dx, dy); c.rotate(rot); c.scale(sx, sy);
      // la gota invertida: tres tonos y un brillo, luz arriba a la izquierda
      const gota = (s) => { c.beginPath(); c.moveTo(0, -22 * s); c.quadraticCurveTo(12 * s, -11 * s, 10 * s, -6 * s); c.quadraticCurveTo(7 * s, 0, 0, 0); c.quadraticCurveTo(-7 * s, 0, -10 * s, -6 * s); c.quadraticCurveTo(-12 * s, -11 * s, 0, -22 * s); c.closePath(); };
      c.fillStyle = T.osc; gota(1); c.fill(); c.save(); c.translate(-1, -1); c.fillStyle = T.med; gota(0.9); c.fill(); c.translate(-2, -3); c.fillStyle = T.cla; gota(0.5); c.fill(); c.restore();
      c.fillStyle = T.bri; c.fillRect(-5, -14, 2, 2);
      // la cresta de luz, que se enciende al avisar
      c.fillStyle = K.mezcla(T.cla, '#ffffff', cresta); c.fillRect(-1, -26, 2, 5); c.fillRect(-2, -27, 4, 2);
      // el núcleo puntual, porque es elemental, y los ojos
      c.fillStyle = '#ffffff'; c.fillRect(-1, -5, 2, 2);
      K.ojos(c, 1, -10, 8, 2, e, o.mira, o.t);
      c.restore();
    },
  },
  pruebas: {
    foton: { efecto: 'doble', linea: 'Double damage. It is the lightest thing with charge.' },
    gluon: { efecto: 'atraviesa', linea: 'Passes through. It has no quarks.' },
    w: { efecto: 'transforma', linea: 'The weak force changes what it is. It decays now.' },
    z: { efecto: 'normal', linea: 'The Z pushes it without changing it.' },
  },
  decay: [{ p: 1, productos: ['e', 'anu_e', 'nu_mu'], rot: 'x⁻ → e⁻ ν̄ₑ νμ' }],
  tabs: {
    caso: { cab: 'CASE FILE x 00. NIGHT 0. HALL B.', vis: 'A test drop on the kit bench. It does what the kit tells it.', varela: 'This is not a particle. It is a check. Every number here is a placeholder.', souto: 'I call it the drop. It never hurt anybody.', tu: (st) => 'Seen ' + (st.vistos || 0) + ' times.', frag: { n: 0, txt: 'The kit works.' } },
    physics: [['What it is', 'A stand in for a light charged lepton. It tests the outline, the halo and the decay labels.']],
    hall: [['In the hall', 'It never enters the hall. It lives on the bench.']],
    history: { fecha: '2026', quien: 'The kit', donde: 'Hall B', imagen: '', txt: ['Made on 17 November 2026 to test the kit.'] },
    rigour: { real: ['Nothing. It is a test.'], game: ['All of it is a licence. It is hidden from players.'] },
  },
  fuentes: [],
});
