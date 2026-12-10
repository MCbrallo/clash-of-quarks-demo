'use strict';
// No es un ente. Va en ente_z* para cargar después de kit.js y de ente_vitrina.js.
// Envuelve dos funciones sin tocar sus archivos. Cada envoltura guarda la vieja y la llama. El dibujo no cambia.
// 1. klineas (kit.js). El troceo de un texto en líneas se guarda por texto ya traducido, ancho, tamaño y fuente. Solo cuando las fuentes ya
//    han cargado, porque antes measureText da otra medida. Si cambian las fuentes, se vacía.
// 2. vitLienzo (ente_vitrina.js). El lienzo de trabajo 'crudo' de kitCrudo era uno solo y cambiaba de tamaño en cada carta del bestiario,
//    que lo vacía y lo vuelve a reservar. Ahora hay uno por tamaño, con willReadFrequently como el de antes. kitCrudo lo limpia igual al empezar.
const REND = { lineas: new Map(), crudos: 0 };
if (typeof window !== 'undefined' && typeof klineas === 'function') {
  const viejaLineas = klineas, listas = () => typeof document !== 'undefined' && document.fonts && document.fonts.status === 'loaded';
  if (typeof document !== 'undefined' && document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => REND.lineas.clear());
  klineas = function (s, w, tam, fu) {
    if (!listas() || typeof trK !== 'function' || typeof kfu !== 'function') return viejaLineas(s, w, tam, fu);
    const k = String(trK(s)) + '\u0001' + w + '\u0001' + kfu(tam, fu); let r = REND.lineas.get(k);
    if (!r) { r = viejaLineas(s, w, tam, fu); if (REND.lineas.size > 3000) REND.lineas.clear(); REND.lineas.set(k, r); }
    return r.slice(); };
}
if (typeof window !== 'undefined' && typeof vitLienzo === 'function' && typeof VIT !== 'undefined') {
  const viejoLienzo = vitLienzo;
  vitLienzo = function (k, w, h) {
    if (k !== 'crudo') return viejoLienzo(k, w, h);
    const kk = 'crudo|' + w + 'x' + h; let c = VIT.c[kk];
    if (!c) { if (REND.crudos > 400) { for (const q in VIT.c) if (q.startsWith('crudo|')) delete VIT.c[q]; REND.crudos = 0; } c = VIT.c[kk] = document.createElement('canvas'); c.getContext('2d', { willReadFrequently: true }); c.width = w; c.height = h; REND.crudos++; }
    return c; };
}
// 3. b17Caja (bestiario.js) a trozos. Medir la caja de un ente pide unas cien llamadas a kitCrudo y la primera vez que se abría el índice
//    del bestiario se medían todas en el mismo cuadro (unos 600 ms parado). Ahora, en los menús, se mide una caja cada 250 ms en un hueco libre
//    del navegador, después de 2 s quieto en menú y nunca en partida ni en la película. El resultado es el mismo, la misma función y la misma caché B17.caja.
if (typeof window !== 'undefined') {
  const MENUS = { menu: 1, cuaderno: 1, personaje: 1, niveles: 1, ajustes: 1, creditos: 1 }; let enMenu = 0, cola = null;
  const ids = () => { try { return (typeof enteLista === 'function' ? enteLista() : Object.keys(ENTES2).filter(k => !ENTES2[k].oculto)).slice(); } catch (e) { return []; } };
  const hueco = (f) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(f, { timeout: 1000 }) : setTimeout(f, 0));
  const tic = () => {
    const ui = window.__coq && window.__coq.ui; if (!ui || typeof b17Caja !== 'function' || typeof B17 === 'undefined') return;
    if (!MENUS[ui.modo] || ui.peli8 || ui.peli) { enMenu = 0; return; } if (++enMenu < 8) return;
    if (!cola) cola = ids(); while (cola.length && B17.caja[cola[0]]) cola.shift(); if (!cola.length) { clearInterval(REND.cajas); return; }
    const id = cola.shift(); hueco(() => { try { if (MENUS[ui.modo] && !B17.caja[id]) b17Caja(id); } catch (e) { } }); };
  REND.cajas = setInterval(tic, 250);
}
