// Textos llanos.
// El texto en inglés de lo que el código escribe en español sale del diccionario comprimido de idiomas.js, que empaqueta.mjs ya no rehace.
// Esta capa cambia solo esas traducciones en inglés, buscando cada frase española por su huella, como hace tr(). No toca claves ni código.
// Se llama ente_textos.js para que construye.py la junte al final, tras idiomas.js, sin cambiar construye.py.
// '#' en la frase española es la cifra que pone el juego, y '{0}' su sitio en inglés.
'use strict';
const TL15_EN = [
  // UPGRADES (MEJORAS y SINERGIAS de juego.js)
  ["Fotón dispara un # % más rápido", "More collisions per second. Photon fires {0} % faster"],
  ["Fotón pega un # % más", "Higher energy light. Photon hits {0} % harder"],
  ["Gluon pega un # % más", "The strong force grips harder. Gluon hits {0} % harder"],
  ["El estallido de W abarca un # % más", "A bigger target area for the W. Its blast covers {0} % more"],
  ["Lo que W transforma tarda un # % más en reaccionar", "What the W changes lives longer. It takes {0} % longer to react"],
  ["Cada suceso te devuelve # de vida, hasta 20 por oleada", "Each particle you measure gives back {0} health, up to 20 per wave"],
  ["Los quarks tardan más en volver y el Gluon pega más", "Quarks stay apart longer and the Gluon hits harder"],
  ["Plomo y centelleador. Más vida por suceso", "Layers of lead and light sensors. More health per particle"],
  // Atuendos (ATUENDOS de datos.js)
  ["La que te dieron el primer día. Dos tallas más grande y con el nombre de otro en la etiqueta.", "The white coat every intern gets on the first day at the lab."],
  ["Chaleco de alta visibilidad y casco. El dosímetro va en el bolsillo y nadie entra en la caverna sin él.", "High visibility vest and helmet. A dosimeter in the pocket measures radiation. Nobody enters the detector cavern without one."],
  ["Chaqueta acolchada y guantes gordos. Los imanes del anillo trabajan a 1,9 kelvin con helio superfluido.", "Padded jacket and thick gloves. The ring magnets run at 1.9 degrees above absolute zero, cooled by liquid helium."],
  ["Negra con dos aros de luz, como los centelleadores que cuentan los muones que llegan del cielo.", "Black with two rings of light, like the plastic strips that flash when a muon from the sky passes."],
  ["La bata de la noche del descubrimiento. El oro de la solapa lo pusiste tú.", "The coat from the night of a discovery. At five sigma, chance alone would do it once in 3.5 million."],
  // Pantalla de muerte, causa y consejo (CAUSAS de datos.js)
  ["Te fulminó una chispa", "A spark struck you"],
  ["Donde se cruzan nace todo. No te quedes ahí.", "New particles are born where two beams cross. Do not stand there."],
  ["Tú también eres materia. Que se aniquile con su gemelo y no contigo.", "You are made of matter. Matter and antimatter destroy each other when they meet. Keep away from it."],
  // Rótulos flotantes de juego.js
  ["corriente neutra", "pushed, not changed"],
  ["captura electrónica", "it captured an electron"],
  ["energía que falta +2", "energy a neutrino took +2"],
  ["ha oscilado", "it changed type"],
  ["espalación", "neutrons knocked out"],
  ["plasma de quarks y gluones", "quark soup, quarks set free"],
  ["cuatro leptones", "four electrons or muons"],
];
function tl15Pon() {
  if (typeof idiMapa !== 'function' || typeof idiHuella !== 'function' || typeof idiPlantilla !== 'function') return;
  const m = idiMapa('en');
  for (const [es, en] of TL15_EN) { const k = idiPlantilla(es.replace(/#/g, '7')).k; m.set(idiHuella(k.toLowerCase()), en); }
  try { TR_CACHE = new Map(); } catch (e) { }
}
// Esta capa se ejecutaba aquí mismo, antes de que interfaz.js creara UI_NOMBRE, e idiPlantilla fallaba al leerlo.
// El fallo se tragaba y ninguna de estas frases llegaba al juego. Ahora espera a que termine de cargarse todo el código, antes de que se pinte nada.
const tl15Luego = () => { try { tl15Pon(); } catch (e) { if (typeof console !== 'undefined') console.warn('textos llanos', e); } };
if (typeof Promise === 'function') Promise.resolve().then(tl15Luego); else tl15Luego();
