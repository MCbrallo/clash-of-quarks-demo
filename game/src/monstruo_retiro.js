// Entes retirados del juego, los que no llegaban al nivel.
// Su código sigue en monstruos9.js, apagado, por si alguno vuelve rediseñado. Aquí solo se sacan del bestiario y de los contadores.
// Los niveles ya no los piden (niveles.js). ahGas y knDisco siguen vivos dentro de sus jefes, pero ya no tienen ficha propia.
'use strict';
// El tauón vuelve rehecho en ente_tau.js y sale de la lista.
// El π⁰ (tipo bengala) vuelve rehecho en ente_pi0.js y sale de la lista.
// La lambda vuelve rehecha en ente_lambda.js y sale de la lista.
const ENTES_RETIRADOS = new Set(['girador', 'conoAzul', 'indeciso', 'ipsilon', 'xi', 'positronio', 'antihidrogeno', 'deuteron', 'cascadaEM', 'ahGas', 'knDisco']);
function entesRetira() { for (let i = ORDEN_FICHAS.length - 1; i >= 0; i--) if (ENTES_RETIRADOS.has(ORDEN_FICHAS[i])) ORDEN_FICHAS.splice(i, 1); }
entesRetira(); setTimeout(entesRetira, 0);      /* otra vez cuando ya cargaron los jefes, que registran sus piezas después */
