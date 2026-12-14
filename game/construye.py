# Construye el juego a partir de juego/src, juego/assets y juego/plantilla.html.
#
#   python juego/construye.py          deja juego/jugable.html, un solo archivo que se abre con doble clic y sin red
#   python juego/construye.py --web    deja web_vercel/ lista para subir a Vercel, con cada recurso en su archivo
#
# Necesita Python 3 con Pillow, numpy, fonttools y brotli (pip install pillow numpy fonttools brotli)
# y Node para minificar con esbuild (se usa esbuild si está en el PATH y si no npx lo baja).
# Funciona igual en Windows, macOS y Linux.

import base64, hashlib, io, json, os, re, shutil, subprocess, sys
import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(RAIZ, 'src')
ASSETS = os.path.join(RAIZ, 'assets')
CACHE = os.path.join(ASSETS, '.cache')
WEB = os.path.join(os.path.dirname(RAIZ), 'web_vercel')
SITIO = 'https://clashofquarks.com'

# Orden de carga. Todos los archivos comparten el ámbito global, así que cada uno solo puede usar al cargar lo que ya ha cargado antes.
ORDEN = (
    'pinta.js', 'juego.js', 'datos.js', 'bestiario.js', 'dibuja.js',
    'armas9.js', 'armas_area.js', 'armas_melee.js', 'armas_n6.js', 'armas_n7.js', 'armas_n8.js',
    'armas_n9.js', 'armas_demo.js', 'armas_foton.js', 'armas_golpe.js', 'armas_obj_gluon.js', 'armas_objazar.js',
    'armas_objdebil.js', 'armas_mano.js', 'tecnica_comun.js', 'tecnica_absorbente.js', 'tecnica_avalancha.js', 'tecnica_bragg.js',
    'tecnica_ciclotron.js', 'tecnica_elastico.js', 'tecnica_faraday.js', 'tecnica_ip.js', 'tecnica_lorentz.js', 'tecnica_rf.js',
    'tecnica_vandegraaff.js', 'tecnica_zeno.js', 'tecnica_obj.js', 'tecnica_poderes.js', 'monstruos9.js', 'monstruo_comun.js',
    'monstruo_apilamiento.js', 'monstruo_pentaquark.js', 'monstruo_tetraquark.js', 'monstruo_retiro.js', 'jefe_antihelio.js', 'jefe_ducha.js',
    'jefe_gemelo.js', 'jefe_higgs.js', 'jefe_kilonova.js', 'jefe_omega.js', 'jefe_plomo.js', 'jefe_top.js',
    'jefe_uranio.js', 'jefe_z.js', 'ulti_ob15.js', 'ulti_agujero.js', 'ulti_burbujas.js', 'ulti_cincosigma.js',
    'ulti_inflacion.js', 'ulti_kit.js', 'ulti_magnetar.js', 'ulti_ondag.js', 'ulti_plomo.js', 'ulti_quench.js',
    'ulti_supernova.js', 'carrera.js', 'niveles.js', 'kit.js', 'pixel.js',
    'ente_elite.js', 'ente_fichas.js', 'ente_kit.js', 'ente_vistas.js', 'ente_vitrina.js',
    'ente_chispa.js', 'ente_chorro.js', 'ente_delta.js', 'ente_gota.js', 'ente_k0.js', 'ente_kaon.js',
    'ente_lambda.js', 'ente_mensajero.js', 'ente_muon.js', 'ente_neutrino.js', 'ente_neutron.js', 'ente_omega.js',
    'ente_pi0.js', 'ente_pion.js', 'ente_plomo.js', 'ente_positron.js', 'ente_proton.js', 'ente_rho.js',
    'ente_tau.js', 'ente_z.js', 'ente_rend.js', 'ente_cajas.js',
    'interfaz.js', 'hud.js', 'tuto.js', 'practica.js', 'principal.js',
)

# Las texturas. Las páginas del atlas que no son la primera se cargan después del menú (principal.js), así el juego arranca antes.
TEXTURAS = ('bajo', 'lab', 'mascaras', 'cristal', 'gira', 'piezas', 'retratos')
FUENTES = (('Pixelify', 'PixelifySans.ttf'), ('Jersey', 'Jersey10.ttf'), ('Goldman', 'Goldman.ttf'), ('Chakra', 'Chakra.ttf'), ('ChakraB', 'ChakraB.ttf'))


def falla(msg):
    sys.exit('construye: ' + msg)


def lee(ruta, modo='r'):
    with open(ruta, modo, **({} if 'b' in modo else {'encoding': 'utf-8'})) as f:
        return f.read()


def en_cache(clave, ext, hacer):
    """Guarda en assets/.cache lo que tarda en hacerse, por el contenido de lo que entra."""
    os.makedirs(CACHE, exist_ok=True)
    ruta = os.path.join(CACHE, hashlib.md5(clave).hexdigest() + ext)
    if not os.path.exists(ruta):
        datos = hacer()
        with open(ruta + '.tmp', 'wb') as f:
            f.write(datos)
        os.replace(ruta + '.tmp', ruta)
    return lee(ruta, 'rb')


# ---------- texturas ----------

def apaga(png):
    """La capa de abajo, el tubo azul, pierde el 65 % del color y comprime sus valores para no comerse a los personajes."""
    im = np.asarray(Image.open(io.BytesIO(png)).convert('RGB')).astype(np.float32) / 255
    lum = (im * [0.299, 0.587, 0.114]).sum(-1, keepdims=True)
    out = np.clip((0.06 + (lum + (im - lum) * 0.35) * 0.62) * np.array([0.92, 0.97, 1.08]), 0, 1)
    b = io.BytesIO(); Image.fromarray((out * 255 + 0.5).astype(np.uint8)).save(b, 'PNG'); return b.getvalue()


def normal5(png):
    """Las normales a 5 bits por canal. La luz se ve igual y el atlas de normales pesa la mitad."""
    a = np.asarray(Image.open(io.BytesIO(png)).convert('RGBA')).copy()
    a[..., :3] = (a[..., :3] >> 3 << 3) + 4; a[a[..., 3] == 0] = 0
    b = io.BytesIO(); Image.fromarray(a).save(b, 'PNG'); return b.getvalue()


def textura(nombre, png=None):
    """Devuelve (tipo, bytes). WebP sin pérdida si pesa menos que el PNG. Mismos píxeles."""
    png = png if png is not None else lee(os.path.join(ASSETS, nombre + '.png'), 'rb')
    if nombre == 'bajo': png = apaga(png)
    if re.fullmatch(r'atlas(_p\d+)?_n', nombre): png = normal5(png)

    def webp():
        b = io.BytesIO(); Image.open(io.BytesIO(png)).save(b, 'WEBP', lossless=True, quality=100, method=6, exact=True); return b.getvalue()
    w = en_cache(png, '.webp', webp)
    return ('image/webp', w) if len(w) < len(png) else ('image/png', png)


# Lo que va en la primera página del atlas, la que espera la pantalla de carga: el personaje y lo que sale en el menú.
# Todo lo demás llega mientras estás en el menú.
PRIMERA = ('fisico', 'nucleo', 'grieta', 'llama', 'bengala', 'modulo', 'bloque', 'chispa', 'antichispa')
ANCHO, ALTO_MAX = 2048, 4096


def atlas():
    """Lee el atlas del proceso de arte y lo reparte de nuevo en páginas para la carga.
    Cada cuadro se copia entero, en color y en normales, al mismo sitio de las dos. Devuelve el meta nuevo y {nombre: png}."""
    M = json.loads(lee(os.path.join(ASSETS, 'meta.json')))
    P = M.get('paginas') or [M['atlas']]
    origen = []
    for q, (w, h) in enumerate(P):
        base = 'atlas' if q == 0 else 'atlas_p%d' % q
        par = [Image.open(os.path.join(ASSETS, base + s + '.png')).convert('RGBA') for s in ('', '_n')]
        if any(im.size != (w, h) for im in par): falla('%s no mide lo que dice meta.json' % base)
        origen.append(par)
    for k, f in M['frames'].items():
        q = f.get('p', 0)
        if not (0 <= q < len(P) and f['x'] + f['w'] <= P[q][0] and f['y'] + f['h'] <= P[q][1]): falla('el cuadro %s se sale de su página' % k)
        if f['w'] > ANCHO: falla('el cuadro %s es más ancho que una página' % k)
    primero = lambda k: re.split(r'[_\d]', k)[0] in PRIMERA
    grupos = [[k for k in M['frames'] if primero(k)], [k for k in M['frames'] if not primero(k)]]
    paginas, sitio = [], {}
    for grupo in grupos:      # por estantes, de más alto a más bajo. Un píxel de hueco entre cuadros, como el original
        grupo.sort(key=lambda k: (-M['frames'][k]['h'], k)); x = y = alto = 0; paginas.append([])
        for k in grupo:
            f = M['frames'][k]
            if x + f['w'] > ANCHO: x, y, alto = 0, y + alto + 1, 0
            if y + f['h'] > ALTO_MAX: paginas.append([]); x = y = alto = 0
            sitio[k] = (len(paginas) - 1, x, y); paginas[-1].append(k); x += f['w'] + 1; alto = max(alto, f['h'])
    medidas = [[ANCHO, max(sitio[k][2] + M['frames'][k]['h'] for k in pag)] for pag in paginas]
    lienzos = [[Image.new('RGBA', tuple(d), (0, 0, 0, 0)) for _ in range(2)] for d in medidas]
    marcos = {}
    for k, f in M['frames'].items():
        q0, (q, x, y) = f.get('p', 0), sitio[k]
        for c in range(2): lienzos[q][c].paste(origen[q0][c].crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])), (x, y))
        g = dict(f, x=x, y=y); g.pop('p', None)
        if q: g['p'] = q
        marcos[k] = g
    M['frames'], M['paginas'], M['atlas'] = marcos, medidas, medidas[0]
    pngs = {}
    for q, par in enumerate(lienzos):
        base = 'atlas' if q == 0 else 'atlas_p%d' % q
        for s, im in zip(('', '_n'), par):
            b = io.BytesIO(); im.save(b, 'PNG', compress_level=1); pngs[base + s] = b.getvalue()
    return json.dumps(M, separators=(',', ':')), pngs


# ---------- fuentes ----------

def woff2(ttf):
    from fontTools.ttLib import TTFont
    crudo = lee(os.path.join(ASSETS, ttf), 'rb')

    def hacer():
        t = TTFont(io.BytesIO(crudo), recalcBBoxes=False, recalcTimestamp=False); t.flavor = 'woff2'
        b = io.BytesIO(); t.save(b); return b.getvalue()
    return en_cache(crudo + b'woff2', '.woff2', hacer)


# ---------- código ----------

def esbuild():
    if shutil.which('esbuild'): return ['esbuild']
    npx = shutil.which('npx') or shutil.which('npx.cmd')
    if not npx: falla('hace falta Node (npx) o esbuild en el PATH para minificar')
    return [npx, '--yes', 'esbuild@0.24.2']


def codigo(cabecera):
    fuente = cabecera + '\n'.join(lee(os.path.join(SRC, f)) for f in ORDEN)
    sueltos = sorted(set(f for f in os.listdir(SRC) if f.endswith('.js')) - set(ORDEN))
    if sueltos: falla('hay archivos en src que no están en ORDEN: ' + ', '.join(sueltos))
    r = subprocess.run(esbuild() + ['--minify', '--charset=utf8', '--loader=js', '--target=es2020', '--log-level=warning'], input=fuente.encode('utf-8'), capture_output=True)
    if r.returncode: falla('esbuild\n' + r.stderr.decode('utf-8', 'replace'))
    js = r.stdout.decode('utf-8')
    if re.search(r'</script', js, re.I): falla('el código lleva un </script> dentro')
    return js


def datos_url(tipo, b):
    return 'data:%s;base64,%s' % (tipo, base64.b64encode(b).decode())


# ---------- salidas ----------

def plantilla(fuentes_css, cabeza_extra, script):
    h = lee(os.path.join(RAIZ, 'plantilla.html'))
    for marca, valor in (('/*FUENTES*/', fuentes_css), ('<!--CABEZA-->', cabeza_extra), ('<!--SCRIPT-->', script)):
        if h.count(marca) != 1: falla('falta %s en la plantilla' % marca)
        h = h.replace(marca, valor)
    return h


def css_fuente(familia, url, formato):
    return "@font-face { font-family: '%s'; src: url(%s) format('%s'); font-weight: 400; font-display: block; }" % (familia, url, formato)


def un_archivo():
    """jugable.html. Todo dentro, para jugar sin red."""
    meta, pags = atlas()
    texturas = {k: datos_url(*textura(k)) for k in TEXTURAS}
    texturas.update({k: datos_url(*textura(k, png)) for k, png in pags.items()})
    texturas['logo'] = datos_url('image/svg+xml', lee(os.path.join(ASSETS, 'wordmark.svg'), 'rb'))
    texturas['simbolo'] = datos_url('image/svg+xml', lee(os.path.join(ASSETS, 'symbol.svg'), 'rb'))
    videos = {'menu': datos_url('video/webm', lee(os.path.join(ASSETS, 'menu.webm'), 'rb'))}
    cab = 'const META=%s;const GIRA=%s;const ASSETS=%s;const VIDEOS=%s;\n' % (meta, lee(os.path.join(ASSETS, 'gira.json')), json.dumps(texturas), json.dumps(videos))
    css = '\n'.join(css_fuente(f, datos_url('font/woff2', woff2(t)), 'woff2') for f, t in FUENTES)
    h = plantilla(css, '', '<script>\n' + codigo(cab) + '\n</script>')
    sal = os.path.join(RAIZ, 'jugable.html')
    with open(sal, 'w', encoding='utf-8', newline='\n') as f: f.write(h)
    print('jugable.html', round(len(h.encode('utf-8')) / 1e6, 2), 'MB')


def web():
    """web_vercel/. Cada recurso en su archivo con la huella del contenido en el nombre, así el navegador lo guarda para siempre."""
    os.makedirs(WEB, exist_ok=True)
    for n in os.listdir(WEB):      # se vacía todo menos el enlace con el proyecto de Vercel
        if n == '.vercel': continue
        p = os.path.join(WEB, n); shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    os.makedirs(os.path.join(WEB, 'a'))
    pesos = {}

    def sube(nombre, ext, b):
        ruta = 'a/%s.%s.%s' % (nombre, hashlib.sha256(b).hexdigest()[:10], ext)
        with open(os.path.join(WEB, ruta), 'wb') as f: f.write(b)
        pesos[ruta] = len(b); return ruta

    meta, pags = atlas()
    texturas = {}
    for k in TEXTURAS:
        tipo, b = textura(k); texturas[k] = sube(k, tipo.split('/')[1], b)
    for k, png in pags.items():
        tipo, b = textura(k, png); texturas[k] = sube(k, tipo.split('/')[1], b)
    texturas['logo'] = sube('logo', 'svg', lee(os.path.join(ASSETS, 'wordmark.svg'), 'rb'))
    texturas['simbolo'] = sube('simbolo', 'svg', lee(os.path.join(ASSETS, 'symbol.svg'), 'rb'))
    videos = {'menu': sube('menu', 'webm', lee(os.path.join(ASSETS, 'menu.webm'), 'rb'))}
    css = '\n'.join(css_fuente(f, sube(f.lower(), 'woff2', woff2(t)), 'woff2') for f, t in FUENTES)
    cab = 'const META=%s;const GIRA=%s;const ASSETS=%s;const VIDEOS=%s;\n' % (meta, lee(os.path.join(ASSETS, 'gira.json')), json.dumps(texturas), json.dumps(videos))
    js = sube('juego', 'js', codigo(cab).encode('utf-8'))
    # Lo que hace falta para el menú se pide en cuanto llega el HTML, a la vez que el código.
    previas = ['<link rel="preload" href="%s" as="script">' % js]
    previas += ['<link rel="preload" href="%s" as="image">' % texturas[k] for k in ('atlas', 'atlas_n', 'lab', 'bajo', 'mascaras', 'cristal', 'piezas', 'gira')]
    previas += ['<link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' % u for u in re.findall(r'url\((a/[^)]+\.woff2)\)', css)]
    social = ['<link rel="canonical" href="%s/">' % SITIO, '<meta property="og:url" content="%s/">' % SITIO, '<meta property="og:image" content="%s/og.jpg">' % SITIO]
    h = plantilla(css, '\n'.join(social + previas), '<script src="%s"></script>' % js)
    with open(os.path.join(WEB, 'index.html'), 'w', encoding='utf-8', newline='\n') as f: f.write(h)
    for n in ('og.jpg', 'icon.png'): shutil.copy(os.path.join(ASSETS, 'web', n), os.path.join(WEB, n))
    shutil.copy(os.path.join(RAIZ, 'vercel.json'), os.path.join(WEB, 'vercel.json'))
    pesos['index.html'] = len(h.encode('utf-8'))
    total = sum(pesos.values())
    for r, b in sorted(pesos.items(), key=lambda x: -x[1])[:8]: print('  %-40s %6.0f KB' % (r, b / 1024))
    print('web_vercel', round(total / 1e6, 2), 'MB en', len(pesos), 'archivos')


if __name__ == '__main__':
    web() if '--web' in sys.argv[1:] else un_archivo()
