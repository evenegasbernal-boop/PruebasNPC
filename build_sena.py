"""Genera calculadora_sena.html desde src/sena.html + núcleo compartido + claves.
Los textos de los ítems son material de TEA Ediciones: no se suben al repositorio.
Uso: python3 build_sena.py [textos.json salida.html]  (para incluir los textos en una copia local)."""
import json, pathlib, sys
R = pathlib.Path(__file__).parent; S = R / 'src'
t = (S / 'sena.html').read_text(encoding='utf-8')
css = (S / 'core.css').read_text(encoding='utf-8'); js = (S / 'core.js').read_text(encoding='utf-8')
claves = json.dumps(json.loads((S / 'sena_claves.json').read_text(encoding='utf-8')), ensure_ascii=False, separators=(',', ':'))
textos, dst = '{}', R / 'calculadora_sena.html'
if len(sys.argv) == 3:
    textos = json.dumps(json.loads(pathlib.Path(sys.argv[1]).read_text(encoding='utf-8')), ensure_ascii=False).replace('<', '\\u003c')
    dst = pathlib.Path(sys.argv[2])
t = t.replace('/*@CORE_CSS*/', css, 1)
t = t.replace('<script>', '<script>\n/* ===== Núcleo compartido ===== */\n' + js + '\n/* ===== Aplicación ===== */', 1)
t = t.replace('__CLAVES__', claves, 1).replace('__TEXTOS__', textos, 1)
dst.write_text(t, encoding='utf-8'); print('ok', dst, len(t))
