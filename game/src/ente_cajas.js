'use strict';
// Las cajas del bestiario ya medidas. b17Caja de bestiario.js mide cada ente pintandolo unas setenta veces y lo hacia en el menu,
// una caja cada 250 ms. La gota sola eran unos 14 s con el juego parado y por eso el menu iba a tirones. Aqui van medidas de antemano,
// con la misma funcion, y el juego ya no mide nada. ESTE ARCHIVO SE GENERA con herramientas/publica_windows/cajas.mjs. No se toca a mano.
// Hay que volver a generarlo si cambia el dibujo de un ente o entra uno nuevo. Si falta uno, b17Caja lo mide como siempre.
// Con #sincajas en la direccion no se usa la tabla, que es como la mide el generador.
const B17_CAJAS = {
  "chispa": {"x0":-19,"x1":13,"y0":-36,"y1":2,"half":19},
  "chorro": {"x0":-85,"x1":27,"y0":-51,"y1":12,"half":57},
  "delta": {"x0":-31,"x1":31,"y0":-54,"y1":6,"half":31.5},
  "gota": {"x0":-64,"x1":69,"y0":-104,"y1":12,"half":67},
  "jefeZ": {"x0":-58,"x1":58,"y0":-151,"y1":2,"half":58},
  "kaon": {"x0":-39,"x1":45,"y0":-41,"y1":7,"half":43.5},
  "kaon0": {"x0":-29,"x1":32,"y0":-47,"y1":2,"half":32},
  "lambda": {"x0":-22,"x1":25,"y0":-59,"y1":2,"half":24},
  "mensajero": {"x0":-110,"x1":94,"y0":-174,"y1":2,"half":115},
  "muon": {"x0":-28,"x1":32,"y0":-45,"y1":2,"half":31},
  "neutrino": {"x0":-15,"x1":15,"y0":-35,"y1":2,"half":15.5},
  "neutron": {"x0":-28,"x1":30,"y0":-59,"y1":8,"half":31.5},
  "nucleo": {"x0":-72,"x1":71,"y0":-131,"y1":2,"half":72},
  "omega": {"x0":-52,"x1":59,"y0":-126,"y1":5,"half":56},
  "pi0": {"x0":-15,"x1":14,"y0":-37,"y1":3,"half":15},
  "pion": {"x0":-31,"x1":31,"y0":-39,"y1":3,"half":31},
  "positron": {"x0":-19,"x1":13,"y0":-37,"y1":2,"half":19},
  "proton": {"x0":-31,"x1":31,"y0":-55,"y1":6,"half":32.5},
  "rho": {"x0":-60,"x1":62,"y0":-57,"y1":2,"half":63.5},
  "tau": {"x0":-35,"x1":43,"y0":-60,"y1":6,"half":41}
};
if (typeof B17 !== 'undefined' && !(typeof location !== 'undefined' && /sincajas/.test(location.hash))) for (const k in B17_CAJAS) if (!B17.caja[k]) B17.caja[k] = B17_CAJAS[k];
// Las cajas de la pose quieta (b17CajaPose), para las cartas del indice y las miniaturas
const B17_POSES = {
  "alfa": {"x0":-15,"x1":15,"y0":-34,"y1":2,"cx":0},
  "antineutron": {"x0":-30,"x1":30,"y0":-63,"y1":8,"cx":3.5},
  "antiproton": {"x0":-32,"x1":31,"y0":-56,"y1":7,"cx":1.5},
  "apilamiento": {"x0":-23,"x1":23,"y0":-42,"y1":2,"cx":1.5},
  "chispa": {"x0":-13,"x1":13,"y0":-36,"y1":1,"cx":0},
  "chorro": {"x0":-89,"x1":41,"y0":-52,"y1":12,"cx":-28},
  "delta": {"x0":-27,"x1":27,"y0":-55,"y1":6,"cx":-0.5},
  "gota": {"x0":-77,"x1":77,"y0":-104,"y1":12,"cx":3},
  "jefeAntihelio": {"x0":-35,"x1":35,"y0":-59,"y1":4,"cx":0},
  "jefeDucha": {"x0":-33,"x1":33,"y0":-64,"y1":2,"cx":0},
  "jefeGemelo": {"x0":-15,"x1":15,"y0":-52,"y1":2,"cx":0},
  "jefeHiggs": {"x0":-37,"x1":37,"y0":-79,"y1":-7,"cx":0},
  "jefeKilonova": {"x0":-55,"x1":53,"y0":-55,"y1":2,"cx":-1},
  "jefeTop": {"x0":-33,"x1":33,"y0":-63,"y1":2,"cx":0},
  "jefeUranio": {"x0":-77,"x1":79,"y0":-133,"y1":2,"cx":1},
  "jefeZ": {"x0":-58,"x1":58,"y0":-151,"y1":-2,"cx":0},
  "jpsi": {"x0":-21,"x1":21,"y0":-28,"y1":2,"cx":0},
  "kaon": {"x0":-35,"x1":38,"y0":-50,"y1":10,"cx":4.5},
  "kaon0": {"x0":-31,"x1":29,"y0":-49,"y1":-1,"cx":0},
  "lambda": {"x0":-26,"x1":26,"y0":-59,"y1":-1,"cx":2},
  "mensajero": {"x0":-100,"x1":100,"y0":-179,"y1":12,"cx":-21},
  "muon": {"x0":-32,"x1":32,"y0":-51,"y1":2,"cx":3},
  "neutrino": {"x0":-14,"x1":14,"y0":-35,"y1":-1,"cx":0.5},
  "neutron": {"x0":-30,"x1":30,"y0":-63,"y1":8,"cx":3.5},
  "neutronLento": {"x0":-10,"x1":10,"y0":-32,"y1":2,"cx":0},
  "nucleo": {"x0":-71,"x1":71,"y0":-128,"y1":2,"cx":0},
  "nucleoR": {"x0":-22,"x1":22,"y0":-42,"y1":2,"cx":0},
  "omega": {"x0":-62,"x1":61,"y0":-126,"y1":6,"cx":3},
  "pentaquark": {"x0":-31,"x1":30,"y0":-56,"y1":2,"cx":2},
  "pi0": {"x0":-14,"x1":14,"y0":-37,"y1":3,"cx":0},
  "pion": {"x0":-31,"x1":31,"y0":-45,"y1":6,"cx":0},
  "positron": {"x0":-13,"x1":13,"y0":-36,"y1":1,"cx":0},
  "proton": {"x0":-32,"x1":31,"y0":-56,"y1":7,"cx":1.5},
  "rho": {"x0":-60,"x1":61,"y0":-57,"y1":1,"cx":-1.5},
  "tau": {"x0":-41,"x1":44,"y0":-60,"y1":7,"cx":6},
  "tetraquark": {"x0":-28,"x1":28,"y0":-47,"y1":2,"cx":0}
};
if (typeof B17P !== 'undefined' && !(typeof location !== 'undefined' && /sincajas/.test(location.hash))) for (const k in B17_POSES) if (!B17P.caja[k]) B17P.caja[k] = B17_POSES[k];
