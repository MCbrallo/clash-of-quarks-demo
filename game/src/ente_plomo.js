// Las fichas del Plomo 208, jefe del nivel 2. Todo lo demás vive en jefe_plomo.js.
// Regla de los jefes. jefe_plomo.js va antes del kit y no lo usa al cargar. Las fichas se registran aquí, tras el kit.
// nucleo es la ficha del bestiario (monstruo nucleo, la clave del cuaderno de siempre). jefePlomo es oculta y da al jefe de la sala el contorno
// naranja de su carga, la chapa del símbolo y que sus avistamientos sumen en la ficha del plomo.
'use strict';
ente2('nucleo', PLOMO_FICHA);
ente2('jefePlomo', PLOMO_OCULTO);
