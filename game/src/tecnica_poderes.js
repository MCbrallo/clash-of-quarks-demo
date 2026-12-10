'use strict';
// Recargas de las técnicas que viven en archivos de armas o en juego.js.
// Carga después de todas las armas_*.js y tecnica_*.js (la z va la última), así que aquí solo se cambia la cifra y nada más.
// La regla del plan es una recarga entre 6 y 16 s con la rareza común. Las de tecnica_*.js llevan su cifra en su archivo.

const RECARGA12 = { campo: 14, colimador: 15, penning: 16, quench: 16, botella: 16, camaraNiebla: 15, disparador: 16 };
for (const id in RECARGA12) if (typeof TECNICAS !== 'undefined' && TECNICAS[id]) TECNICAS[id].cd = RECARGA12[id];
// El moderador era el único sin efecto que se notara fuera del nivel 5. El charco crece de 4,2 a 5 m y dura 7 s en vez de 6.
if (typeof TEC9 !== 'undefined' && TEC9.moderador) { const _mod12 = TEC9.moderador; TEC9.moderador = function (J, E) { _mod12(J, E); const z = typeof a9 === 'function' ? a9().zonas.filter(q => q.k === 'agua').pop() : null; if (z) { z.r = 5; z.dur = 7; } }; }
