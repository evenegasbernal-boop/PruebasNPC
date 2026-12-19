"""Genera los HTML autocontenidos a partir de src/ (núcleo compartido + normas)."""
import json, pathlib
R = pathlib.Path(__file__).parent
S = R / 'src'
css = (S / 'core.css').read_text(encoding='utf-8')
js = (S / 'core.js').read_text(encoding='utf-8')
normas = json.dumps(json.loads((S / 'normas.json').read_text(encoding='utf-8')), ensure_ascii=False)
SALIDAS = {'calculadora.html': 'calculadora_aprendizaje_de_palabras.html',
           'protocolo.html': 'protocolo_aprendizaje_de_palabras.html',
           'mapa_luria.html': 'mapa_mental_luria.html'}
import re
calc_src = (S / 'calculadora.html').read_text(encoding='utf-8')
i = calc_src.index('const LISTA_A'); j = calc_src.index('const RECON_ITEMS'); j = calc_src.index('];', j) + 2
listas = calc_src[i:j]
for src, dst in SALIDAS.items():
    f = S / src
    if not f.exists():
        continue
    t = f.read_text(encoding='utf-8')
    assert '/*@CORE_CSS*/' in t and '<script>' in t, src
    t = t.replace('/*@CORE_CSS*/', css, 1)
    t = t.replace('<script>', '<script>\n/* ===== Núcleo compartido ===== */\n' + js + '\n/* ===== Aplicación ===== */', 1)
    t = t.replace('__NORMAS__', normas)
    t = t.replace('/*@LISTAS*/', '/* Listas de la prueba (copiadas de la calculadora al compilar) */\n' + listas)
    (R / dst).write_text(t, encoding='utf-8')
    print('ok', dst, len(t))
