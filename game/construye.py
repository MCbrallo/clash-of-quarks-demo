import sys
import os
# Junta código, capas, atlas y fuente en un solo HTML que se abre con doble clic y sin red.
import base64, json, os
R = os.path.dirname(os.path.abspath(__file__)) + '/'
b64 = lambda p: base64.b64encode(open(p, 'rb').read()).decode()
# Las texturas van en WebP sin pérdida cuando pesa menos que el PNG. Mismo píxel, menos que bajar.
import io
from PIL import Image
# La capa de abajo, el tubo azul, pierde el 65 por ciento del color y comprime sus valores para no comerse a los personajes. El dibujo no cambia.
def apaga(png):
    import numpy as np
    im = np.asarray(Image.open(io.BytesIO(png)).convert('RGB')).astype(np.float32) / 255; lum = (im * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    out = np.clip((0.06 + (lum + (im - lum) * 0.35) * 0.62) * np.array([0.92, 0.97, 1.08]), 0, 1); b = io.BytesIO(); Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(b, 'PNG'); return b.getvalue()
def normal5(png):      # las normales a 5 bits por canal. La luz no cambia a la vista y el atlas de normales pesa la mitad
    import numpy as np
    a = np.asarray(Image.open(io.BytesIO(png)).convert('RGBA')).copy(); a[..., :3] = (a[..., :3] >> 3 << 3) + 4; a[a[..., 3] == 0] = 0
    b = io.BytesIO(); Image.fromarray(a).save(b, 'PNG'); return b.getvalue()
POST = {'bajo': apaga, 'atlas_n': normal5}
def textura(k, png=None):
    t, b = textura_bin(k, png); return 'data:' + t + ';base64,' + base64.b64encode(b).decode()
def textura_bin(k, png=None):      # el tipo y los bytes, WebP sin pérdida si pesa menos que el PNG
    import base64, hashlib, os, re
    png = png if png is not None else open(R + 'assets/' + k + '.png', 'rb').read(); post = POST.get(k) or (normal5 if re.fullmatch(r'atlas_p\d+_n', k) else None); png = post(png) if post else png; cache = R + 'assets/.webp/' + hashlib.md5(png).hexdigest() + '.webp'
    if os.path.exists(cache): w = open(cache, 'rb').read()
    else:
        b = io.BytesIO(); Image.open(io.BytesIO(png)).save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True); w = b.getvalue(); os.makedirs(R + 'assets/.webp', exist_ok=True); open(cache, 'wb').write(w)
    return ('image/webp', w) if len(w) < len(png) else ('image/png', png)
# Con --publica, que es lo que usa juego/publica.sh, las fuentes van en WOFF. Sin la opción todo sale como antes.
PUBLICA = '--publica' in sys.argv[1:]
assets = {k: textura(k) for k in ('bajo', 'lab', 'mascaras', 'cristal') + ('gira', 'piezas') + (('retratos',) if os.path.exists(R + 'assets/retratos.png') else ())}
def atlas_paginas():
    # El atlas va en páginas de 2048 por 4096 como mucho (lo hace el proceso de arte, fuera de este repositorio). La 0 es atlas y atlas_n, la k es atlas_p<k> y atlas_p<k>_n.
    # Se comprueba que ninguna página pase de 4096 por lado.
    meta = open(R + 'assets/meta.json', encoding='utf-8').read(); M = json.loads(meta); P = M.get('paginas') or [M['atlas']]
    crudo = {('atlas' if q == 0 else 'atlas_p%d' % q) + s: open(R + 'assets/' + ('atlas' if q == 0 else 'atlas_p%d' % q) + s + '.png', 'rb').read() for q in range(len(P)) for s in ('', '_n')}
    for q, d in enumerate(P):
        k = 'atlas' if q == 0 else 'atlas_p%d' % q
        for s in ('', '_n'):
            w, h = Image.open(io.BytesIO(crudo[k + s])).size
            if (w, h) != tuple(d): sys.exit('construye: %s mide %dx%d y meta.json dice %dx%d' % (k + s, w, h, d[0], d[1]))
        if max(d) > 4096: sys.exit('construye: la página %d del atlas mide %dx%d y pasa de 4096' % (q, d[0], d[1]))
    for k, f in M['frames'].items():
        q = f.get('p', 0)
        if not (0 <= q < len(P) and f['x'] + f['w'] <= P[q][0] and f['y'] + f['h'] <= P[q][1]): sys.exit('construye: el cuadro %s se sale de su página' % k)
    if not APARTE: return meta, {k: textura(k, v) for k, v in crudo.items()}
    # Con --atlas-aparte cada página va en su propio archivo junto al HTML y ASSETS lleva su nombre. principal.js lo lee con fetch.
    # Es para publicar el juego en varios archivos de hasta 16 MiB cada uno. Solo funciona servido por http, no abierto desde la carpeta.
    fuera = {}
    for k, v in crudo.items():
        t, b = textura_bin(k, v); n = k + ('.webp' if t == 'image/webp' else '.png'); open(os.path.join(os.path.dirname(os.path.abspath(SALIDA)), n), 'wb').write(b); fuera[k] = n
    return meta, fuera
APARTE = '--atlas-aparte' in sys.argv[1:]
_args = [a for a in sys.argv[1:] if not a.startswith('--')]
SALIDA = _args[0] if _args and _args[0].endswith('.html') else R + 'jugable.html'      # se puede construir en otro archivo sin pisar el de siempre
if APARTE and os.path.abspath(SALIDA) == os.path.abspath(R + 'jugable.html'): sys.exit('construye: --atlas-aparte necesita una salida .html propia')
META_TXT, _pag = atlas_paginas(); assets.update(_pag)
def fuente(n):
    # La fuente en WOFF, que es el mismo TTF con sus tablas comprimidas. Ninguna tabla se recalcula.
    if not PUBLICA: return b64(R + 'assets/' + n)
    crudo = open(R + 'assets/' + n, 'rb').read(); cache = R + 'assets/.webp/f_' + hashlib.md5(crudo).hexdigest() + '.woff'
    if not os.path.exists(cache):
        from fontTools.ttLib import TTFont
        t = TTFont(io.BytesIO(crudo), recalcBBoxes=False, recalcTimestamp=False); t.flavor = 'woff'; t.save(cache + '.tmp'); os.replace(cache + '.tmp', cache)
    return b64(cache)
import re, hashlib
videos = {}
for k in ('prologo', 'menu'):      # la película del principio y el fondo del menú
    import os
    if os.path.exists(R + 'assets/' + k + '.webm'): videos[k] = 'data:video/webm;base64,' + b64(R + 'assets/' + k + '.webm')
# Si existe assets/peli8.webm, es la película nueva y entra con la clave prologo en lugar de la vieja, que no caben las dos.
if os.path.exists(R + 'assets/peli8.webm'): videos['prologo'] = 'data:video/webm;base64,' + b64(R + 'assets/peli8.webm')
# El guion de la película, si existe src/guion8.js.
# Sin ninguno de los dos, escena.js usa su guion de prueba con los fondos provisionales de assets/escenas/prueba_*.webp.
import re, hashlib
GUION8 = R + 'src/guion8.js'
guion8 = open(GUION8, encoding='utf-8').read() if os.path.exists(GUION8) else ''
def webp8(ruta, pieza):
    # los fondos y piezas de Blender llegan en PNG. Se pasan a WebP con pérdida y alfa, y se guardan en caché por su contenido
    crudo = open(ruta, 'rb').read(); cache = R + 'assets/.webp/e8_' + hashlib.md5(crudo).hexdigest() + '.webp'
    if not os.path.exists(cache):
        b = io.BytesIO(); im = Image.open(io.BytesIO(crudo)); im = im.convert('RGBA' if pieza or im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        im.save(b, 'WEBP', quality=82, alpha_quality=90, method=6); os.makedirs(R + 'assets/.webp', exist_ok=True); open(cache, 'wb').write(b.getvalue())
    return 'data:image/webp;base64,' + b64(cache)
if guion8:
    # los fondos (f_*) y las piezas de assets/escena/, en PNG o WebP. Cada uno entra como esc_<nombre del fichero>
    for _f in sorted(os.listdir(R + 'assets/escena')) if os.path.isdir(R + 'assets/escena') else []:
        _n, _e = os.path.splitext(_f)
        if _e.lower() in ('.png', '.webp'): assets['esc_' + _n] = webp8(R + 'assets/escena/' + _f, not _n.startswith('f_'))
    # dónde empieza y acaba cada plano de vídeo dentro del webm, lo deja la fotografía
    if os.path.exists(R + 'assets/prologo_mapa.json'): guion8 += '\nconst MAPA8 = ' + json.dumps(json.load(open(R + 'assets/prologo_mapa.json', encoding='utf-8'))) + ';\n'
    # los letreros de dentro de la imagen, que el motor pinta encima en cada idioma
    if os.path.exists(R + 'assets/escena/rotulos.json'): guion8 += '\nconst ROTULOS8 = ' + json.dumps(json.load(open(R + 'assets/escena/rotulos.json', encoding='utf-8')), ensure_ascii=False) + ';\n'
else:
    for _f in sorted(set(re.findall(r"fondo\s*:\s*['\"]([\w.-]+)['\"]", open(R + 'src/escena.js', encoding='utf-8').read()))):
        if os.path.exists(R + 'assets/escenas/' + _f + '.webp'): assets['esc_' + _f] = 'data:image/webp;base64,' + b64(R + 'assets/escenas/' + _f + '.webp')
assets['logo'] = 'data:image/svg+xml;base64,' + b64(R + 'assets/wordmark.svg'); assets['simbolo'] = 'data:image/svg+xml;base64,' + b64(R + 'assets/symbol.svg')
# Orden de carga. Los scripts comparten el ámbito global, así que el orden importa.
ORDEN = (
    'pinta.js', 'juego.js', 'datos.js', 'idiomas.js', 'bestiario.js', 'dibuja.js',
    'armas9.js', 'armas_area.js', 'armas_melee.js', 'armas_n6.js', 'armas_n7.js', 'armas_n8.js',
    'armas_n9.js', 'armas_demo.js', 'armas_foton.js', 'armas_golpe.js', 'armas_obj_gluon.js', 'armas_objazar.js',
    'armas_objdebil.js', 'armas_mano.js', 'tecnica_comun.js', 'tecnica_absorbente.js', 'tecnica_avalancha.js', 'tecnica_bragg.js',
    'tecnica_ciclotron.js', 'tecnica_elastico.js', 'tecnica_faraday.js', 'tecnica_ip.js', 'tecnica_lorentz.js', 'tecnica_rf.js',
    'tecnica_vandegraaff.js', 'tecnica_zeno.js', 'tecnica_obj.js', 'tecnica_poderes.js', 'monstruos9.js', 'monstruo_comun.js',
    'monstruo_apilamiento.js', 'monstruo_pentaquark.js', 'monstruo_tetraquark.js', 'monstruo_retiro.js', 'jefe_antihelio.js', 'jefe_ducha.js',
    'jefe_gemelo.js', 'jefe_higgs.js', 'jefe_kilonova.js', 'jefe_omega.js', 'jefe_plomo.js', 'jefe_top.js',
    'jefe_uranio.js', 'jefe_z.js', 'ulti_ob15.js', 'ulti_agujero.js', 'ulti_burbujas.js', 'ulti_cincosigma.js',
    'ulti_inflacion.js', 'ulti_kit.js', 'ulti_magnetar.js', 'ulti_ondag.js', 'ulti_plomo.js', 'ulti_quench.js',
    'ulti_supernova.js', 'carrera.js', 'niveles.js', 'kit.js', 'pixel.js', 'escena.js',
    'ente_elite.js', 'ente_fichas.js', 'ente_kit.js', 'ente_qa.js', 'ente_vistas.js', 'ente_vitrina.js',
    'ente_chispa.js', 'ente_chorro.js', 'ente_delta.js', 'ente_gota.js', 'ente_k0.js', 'ente_kaon.js',
    'ente_lambda.js', 'ente_mensajero.js', 'ente_muon.js', 'ente_neutrino.js', 'ente_neutron.js', 'ente_omega.js',
    'ente_pi0.js', 'ente_pion.js', 'ente_plomo.js', 'ente_positron.js', 'ente_proton.js', 'ente_rho.js',
    'ente_tau.js', 'ente_z.js', 'ente_ejemplo.js', 'ente_rend.js', 'ente_cajas.js', 'ente_menu.js',
    'ente_textos.js', 'interfaz.js', 'hud.js', 'tuto.js', 'practica.js', 'principal.js',
)
codigo = '\n'.join(open(R + 'src/' + f, encoding='utf-8').read() for f in ORDEN)
codigo = codigo + '\n' + guion8      # el guion de la película, con su MAPA8 si lo hay. Va al final para no quitar el modo estricto del principio y solo se lee en marcha
h = open(R + 'plantilla.html', encoding='utf-8').read()
if PUBLICA: h = h.replace('url(data:font/ttf;base64,', 'url(data:font/woff;base64,').replace("format('truetype')", "format('woff')")
h = h.replace('/*FUENTE*/', fuente('PixelifySans.ttf')).replace('/*FUENTE2*/', fuente('Jersey10.ttf')).replace('/*FUENTE3*/', fuente('Goldman.ttf')).replace('/*FUENTE4*/', fuente('Chakra.ttf')).replace('/*FUENTE5*/', fuente('ChakraB.ttf')).replace('/*GIRA*/', open(R + 'assets/gira.json').read()).replace('/*META*/', META_TXT).replace('/*ASSETS*/', json.dumps(assets)).replace('/*VIDEOS*/', json.dumps(videos)).replace('/*CODIGO*/', codigo)
open(SALIDA, 'w', encoding='utf-8').write(h); print(os.path.basename(SALIDA), round(len(h) / 1e6, 2), 'MB')
