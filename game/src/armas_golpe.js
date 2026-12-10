'use strict';
// La sensación de golpe sin exceso.
// La parada de golpe congela el juego unos fotogramas y es lo que hace que un golpe pese. Pero con armas que pegan muchas veces seguidas
// (racimos, aniquilaciones, lluvias) las paradas se encadenaban y el juego se quedaba parado hasta un 20 % del tiempo.
// Aquí se reparte un presupuesto. En cada segundo de juego caben PARADA12.cupo segundos de parada. Lo que pase de ahí se queda en PARADA12.resto de lo pedido,
// y nunca más de PARADA12.tope en el segundo. Así el primer golpe de una racha pesa entero y los demás se notan sin parar el juego.
// No toca las paradas grandes (0,1 s o más), que son a propósito (muerte de un jefe, entrada de una ulti), ni nada mientras hay una ulti en marcha.
// Va al final de paso(), en la cadena de armas9Paso, porque principal.js solo llama a paso() cuando la parada anterior ya se ha gastado.
const PARADA12 = { cupo: 0.07, tope: 0.11, ventana: 1.0, resto: 0.3 };
const G12 = { G: null, hist: [], ult: -1 };
{ const _paso12 = armas9Paso; armas9Paso = function (dt, E) { _paso12(dt, E); try { limitaParada12(); } catch (e) { } }; }
function limitaParada12() {
  if (G12.G !== G || (G12.hist.length && G12.hist[G12.hist.length - 1][0] > G.t)) { G12.G = G; G12.hist = []; G12.ult = -1; }
  const p = G.parada; if (!(p > 0) || p === G12.ult || p >= 0.1 || G.ulti || G.fin) return;      // lo que puse yo en el paso anterior sigue ahí si principal.js da varios pasos en un fotograma
  while (G12.hist.length && G.t - G12.hist[0][0] > PARADA12.ventana) G12.hist.shift();
  let usado = 0; for (const h of G12.hist) usado += h[1];
  // se cuenta en fotogramas, porque principal.js gasta la parada de fotograma en fotograma y 0,018 s cuestan dos enteros
  const F = 1 / 60, pide = Math.max(1, Math.round(p / F)), libre = Math.floor(Math.max(0, PARADA12.cupo - usado) / F + 1e-6);
  let n = pide <= libre ? pide : libre + Math.floor((pide - libre) * PARADA12.resto); n = Math.max(0, Math.min(n, Math.floor(Math.max(0, PARADA12.tope - usado) / F + 1e-6)));
  const q = n > 0 ? n * F - 0.002 : 0; G.parada = q; G12.ult = q; if (n > 0) G12.hist.push([G.t, n * F]);
}

// El golpe que corta la carga. La fuerza buena ya corta el ataque de lo que golpea (danaMonstruo). Las armas que pegan
// con golpe bruto o con la W no pasaban por ahí, y quien cambiaba el Látigo por una de ellas dejaba de cortar a los gólems.
// Se llama desde la aniquilación del antiátomo, el puñetazo de masas iguales y el estallido del decaimiento sobre un hadrón. Mismas reglas.
function corta12(m) {
  if (!m || m.muerto || m.est !== 'ataca' || m.hecho || (TIPOS[m.t] && TIPOS[m.t].jefe) || m.t === 'nucleo' || G.t - (m.tCorte || -9) <= 1.5) return false;
  m.tCorte = G.t; m.est = 'vive'; m.q = 0; m.z = VUELA[m.t] ? m.z : 0; m.cd = Math.max(m.cd, 0.9); texto(m.x, m.y + 1.6, 'cortado', BLANCO); return true;
}
