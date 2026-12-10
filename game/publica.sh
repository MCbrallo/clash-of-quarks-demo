#!/bin/bash
# Deja el HTML listo para publicar en un solo paso. No publica nada, solo escribe el archivo.
# Uso: juego/publica.sh [--uno | --varios carpeta] [salida.html]      (sin salida escribe /tmp/coq_publica.html)
# 1. Construye con python3 juego/construye.py --publica. El atlas sale tal cual está en disco, que ya va sin huecos y en páginas de 4096 como mucho.
# 2. Pasa el script por esbuild --minify-whitespace. Solo quita espacios. No renombra nada, el juego usa nombres globales.
# 3. Comprueba el script con node --check y que no haya un </script> suelto.
# 4. Dice el tamaño por piezas y el total. Con --varios sale con error si un archivo pasa de 16 MiB. Sin --varios elige solo (abajo).
# juego/publica.sh --varios carpeta deja en la carpeta index.html y cada página del atlas en su archivo (atlas.webp, atlas_n.webp,
# atlas_p1.webp...). Es para publicar el juego con varios archivos de hasta 16 MiB cada uno. Solo se juega servido por http.
# Sin --varios sale un solo HTML, como siempre, que también se abre desde la carpeta sin conexión.
# Sin tope propio. publica.sh salida.html elige solo. Si el HTML único cabe en el
# servicio (16 MiB por archivo) se queda en un archivo. Si no cabe, deja igual el HTML único (la copia sin conexión, sin límite)
# y además construye la salida en varios archivos en <salida>_varios/, que es la que se publica. --uno no construye nunca la de varios.
set -euo pipefail
J=$(cd "$(dirname "$0")" && pwd)
VARIOS=0; UNO=0; if [ "${1:-}" = "--varios" ]; then VARIOS=1; shift; elif [ "${1:-}" = "--uno" ]; then UNO=1; shift; fi
if [ $VARIOS = 1 ]; then
  CARPETA=${1:-/tmp/coq_publica_varios}; case "$CARPETA" in "$J"|"$J/"|"$J/dist"*) echo "publica.sh --varios no escribe en juego ni en dist" >&2; exit 2 ;; esac
  mkdir -p "$CARPETA"; SAL="$CARPETA/index.html"
else
  SAL=${1:-/tmp/coq_publica.html}
  case "$SAL" in *.html) ;; *) echo "la salida tiene que acabar en .html" >&2; exit 2 ;; esac
fi
case "$(basename "$SAL")" in jugable.html) echo "publica.sh no escribe jugable.html" >&2; exit 2 ;; esac
ESB=${ESBUILD:-esbuild}      # esbuild en el PATH, o su ruta en ESBUILD
LIMITE=${COQ_LIMITE:-16777216}      # 16 MiB, el límite del servicio por archivo. No es nuestro, es del servicio. COQ_LIMITE solo para probar la elección
T=$(mktemp -d /tmp/coq_publica_XXXXXX); trap 'rm -rf "$T"' EXIT

if [ $VARIOS = 1 ]; then nice -n 5 python3 "$J/construye.py" "$T/crudo.html" --publica --atlas-aparte; else nice -n 5 python3 "$J/construye.py" "$T/crudo.html" --publica; fi

python3 - "$T" <<'EOF'
import sys
T = sys.argv[1]; h = open(T + '/crudo.html', encoding='utf-8').read()
if h.count('<script>') != 1 or h.count('</script>') != 1: sys.exit('se esperaba un solo <script> en la plantilla')
i = h.index('<script>') + len('<script>'); j = h.index('</script>')
open(T + '/antes.html', 'w', encoding='utf-8').write(h[:i]); open(T + '/codigo.js', 'w', encoding='utf-8').write(h[i:j]); open(T + '/despues.html', 'w', encoding='utf-8').write(h[j:])
EOF

nice -n 5 "$ESB" --minify-whitespace --charset=utf8 --loader=js --log-level=warning < "$T/codigo.js" > "$T/codigo_min.js"
node --check "$T/codigo_min.js"
if grep -qi '</script' "$T/codigo_min.js"; then echo "el script lleva un </script> dentro" >&2; exit 1; fi
cat "$T/antes.html" "$T/codigo_min.js" "$T/despues.html" > "$T/final.html"
mv "$T/final.html" "$SAL"
if [ $VARIOS = 1 ]; then for f in "$T"/atlas*.webp "$T"/atlas*.png; do [ -e "$f" ] && cp "$f" "$(dirname "$SAL")/"; done; fi

python3 - "$SAL" "$T/crudo.html" "$LIMITE" "$VARIOS" <<'EOF'
import sys, re, os, json
sal, crudo, LIM, VAR = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4] == '1'
h = open(sal, encoding='utf-8').read(); tot = os.path.getsize(sal); P = {}
def suma(k, n): P[k] = P.get(k, 0) + n
for m in re.finditer(r'"(\w+)"\s*:\s*"(data:([\w/+.-]+);base64,[A-Za-z0-9+/=]+)"', h):
    k, url, mime = m.groups()
    suma('vídeo ' + k if mime.startswith('video') else 'fondos de la película' if k.startswith('esc_') else 'svg' if 'svg' in mime else 'textura ' + k, len(url))
for m in re.finditer(r'url\(data:font/[\w-]+;base64,([A-Za-z0-9+/=]+)\)', h): suma('fuentes', len(m.group(1)))
c = open(crudo, encoding='utf-8').read(); i = c.index('const META = '); suma('meta del atlas', c.index('\nconst GIRA', i) - i)
suma('código y resto', tot - sum(P.values()))
for k, v in sorted(P.items(), key=lambda q: -q[1]): print('  %-26s %6.2f MB' % (k, v / 1e6))
M = json.loads(c[i + len('const META = '):c.index('\nconst GIRA', i)].rstrip().rstrip(';')); print('atlas', len(M.get('paginas') or [M['atlas']]), 'páginas', ' + '.join('%dx%d' % tuple(d) for d in (M.get('paginas') or [M['atlas']])), 'ninguna pasa de 4096' if max(max(d) for d in (M.get('paginas') or [M['atlas']])) <= 4096 else 'PASA DE 4096')
if VAR:
    d = os.path.dirname(sal); mal = 0
    for f in sorted(os.listdir(d)):
        if f.startswith('atlas'): n = os.path.getsize(os.path.join(d, f)); mal |= n > LIM; print('  archivo %-22s %6.2f MB' % (f, n / 1e6))
    print('VARIOS index.html %.2f MB y %d archivos de atlas, %.2f MB en total' % (tot / 1e6, sum(1 for f in os.listdir(d) if f.startswith('atlas')), sum(os.path.getsize(os.path.join(d, f)) for f in os.listdir(d) if f == 'index.html' or f.startswith('atlas')) / 1e6))
    if mal: print('UN ARCHIVO NO CABE en el servicio'); sys.exit(1)
print('sin comprimir el código %.2f MB' % (os.path.getsize(crudo) / 1e6))
print('FINAL %s  %d bytes  %.2f MB  %.2f MiB' % (sal, tot, tot / 1e6, tot / 2**20))
if VAR: pass
elif tot > LIM: print('el HTML único pasa de 16 MiB y no cabe en el servicio. Vale para abrirlo sin conexión')
else: print('cabe en un archivo, margen hasta 16 MiB %.2f MB' % ((LIM - tot) / 1e6))
EOF
# La elección sola. Si el HTML único no cabe en el servicio, se construye también en varios archivos
if [ $VARIOS = 0 ] && [ $UNO = 0 ] && [ "$(stat -c %s "$SAL")" -gt $LIMITE ]; then
  CV="${SAL%.html}_varios"; echo "construyo también la salida en varios archivos en $CV"
  bash "$0" --varios "$CV"
  echo "PUBLICAR la carpeta $CV (index.html y las páginas del atlas). $SAL es la copia de un solo archivo para abrir sin conexión"
elif [ $VARIOS = 0 ]; then echo "PUBLICAR $SAL, un solo archivo"; fi
