"""Junta src/ en index.html (página completa para Vercel y GitHub). Con una ruta como argumento, también escribe ahí una copia para el link de Claude (sin el script de Analytics de Vercel)."""
import pathlib, sys
root = pathlib.Path(__file__).parent
d = root / 'src'
body = (d / 'shell.html').read_text()
body = body.replace('/*ENGINE*/', (d / 'engine.js').read_text()).replace('/*FX*/', (d / 'fx.js').read_text()).replace('/*APP*/', (d / 'app.js').read_text())
title, rest = body.split('\n', 1)  # la primera línea es el <title>
def page(analytics):
    va = '''<!-- Vercel Web Analytics (se activa en el panel del proyecto) -->
<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>
''' if analytics else ''
    return f'''<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#121315" media="(prefers-color-scheme: dark)">
{title}
''' + rest.replace('\n<canvas id="bgfx"', '\n' + va + '</head>\n<body>\n<canvas id="bgfx"', 1) + '\n</body>\n</html>\n'
(root / 'index.html').write_text(page(True))
if len(sys.argv) > 1:
    pathlib.Path(sys.argv[1]).write_text(page(False))
print('ok')
