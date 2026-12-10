// La ficha del Bosón Z, jefe del nivel 1. Todo lo demás vive en jefe_z.js.
// Regla de los jefes. construye.py junta los jefe_*.js antes que el kit (ente_0*.js), así que un jefe_*.js no puede
// llamar a ente2 ni leer BIBLIA al cargar. La pelea y el dibujo van en jefe_<id>.js, sin usar el kit al cargar. La ficha ente2 y lo que lea BIBLIA al cargar
// van en un ente_<id>.js, que va después del kit y se carga en orden, sin esperas. Así lo hacen el Z, el plomo y el Omega.
'use strict';
ente2('jefeZ', Z_FICHA);
