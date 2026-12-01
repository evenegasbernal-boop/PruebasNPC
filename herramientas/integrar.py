#!/usr/bin/env python3
"""Incrusta las herramientas de captura en banfe_calculadora.html.

Uso (desde la raíz del repositorio):
    python3 herramientas/integrar.py

La primera vez agrega a la calculadora los estilos, la tarjeta de herramientas, el panel
a pantalla completa y el código de integración. Las siguientes veces solo actualiza, entre
los marcadores, el código de herramientas/integracion.js y las copias incrustadas de las
herramientas, así que basta con editar los archivos de herramientas/ y volver a correrlo.
"""
import base64
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
CALC = ROOT / "banfe_calculadora.html"
HERE = ROOT / "herramientas"
TOOLS = {
    "clasif": "BANFE-Clasificaciones-Semanticas.html",
    "mtv": "BANFE-Memoria-Trabajo-Visoespacial.html",
    "meta": "BANFE-Metamemoria.html",
}

CSS = """  /* ---- Herramientas de captura integradas ---- */
  .tools-card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 18px;margin-bottom:18px;display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;font-size:12.5px;}
  .tools-card strong{color:var(--navy);}
  .tools-card .tool-item{display:inline-flex;align-items:center;gap:6px;}
  .tools-card .tool-status{font-size:11px;color:var(--verde);font-weight:600;}
  .tools-card .note{flex-basis:100%;}
  .tool-link{display:inline-block;margin-top:4px;padding:3px 9px;font-size:11px;border-color:var(--azul);color:var(--azul);}
  tr.tool-flash td{animation:toolFlash 1.6s ease-out;}
  @keyframes toolFlash{from{background:#dcefe1;}to{background:transparent;}}
  body.tool-open{overflow:hidden;}
  .tool-overlay[hidden]{display:none;}
  .tool-overlay{position:fixed;inset:0;z-index:1000;background:var(--paper);display:flex;flex-direction:column;}
  .tool-bar{background:linear-gradient(135deg,var(--navy),var(--navy-dark));color:#fff;padding:10px 16px;display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;}
  .tool-bar h2{margin:0;font-size:15px;flex:1 1 220px;}
  .tool-bar button{border-color:rgba(255,255,255,.5);}
  .tool-bar button.ghost{background:transparent;color:#fff;}
  .tool-bar button.ghost:hover{background:rgba(255,255,255,.12);}
  .tool-msg{flex-basis:100%;font-size:12px;min-height:0;}
  .tool-msg:empty{display:none;}
  .tool-msg.ok{color:#bfe8cd;} .tool-msg.warn{color:#ffe0a3;} .tool-msg.err{color:#ffc4bf;}
  #toolFrames{flex:1;min-height:0;display:flex;}
  .tool-frame{flex:1;width:100%;height:100%;border:0;background:#fff;}
  .tool-frame[hidden]{display:none;}
"""

CARD = """  <div class="tools-card">
    <strong>Herramientas de captura:</strong>
    <span class="tool-item"><button type="button" data-open-tool="clasif">Clasificaciones semánticas</button><span class="tool-status" id="toolStatus_clasif"></span></span>
    <span class="tool-item"><button type="button" data-open-tool="mtv">Memoria de trabajo visoespacial</button><span class="tool-status" id="toolStatus_mtv"></span></span>
    <span class="tool-item"><button type="button" data-open-tool="meta">Metamemoria</button><span class="tool-status" id="toolStatus_meta"></span></span>
    <span class="note">Captura la subprueba en su herramienta y pulsa <b>Pasar resultados a la calculadora</b>: se marcan y llenan sus renglones de puntaje bruto. El nombre, la edad y la escolaridad se copian de esta calculadora.</span>
  </div>
"""

OVERLAY = """<div class="tool-overlay" id="toolOverlay" hidden>
  <div class="tool-bar">
    <h2 id="toolTitle"></h2>
    <button type="button" id="toolTransfer" class="primary">Pasar resultados a la calculadora</button>
    <button type="button" id="toolTransferClose">Pasar y volver</button>
    <button type="button" id="toolClose" class="ghost">Volver a la calculadora</button>
    <div class="tool-msg" id="toolMsg" aria-live="polite"></div>
  </div>
  <div id="toolFrames"></div>
</div>
"""

JS_START, JS_END = "// <<integracion-herramientas>>", "// <</integracion-herramientas>>"
SRC_START, SRC_END = "<!-- <<herramientas-incrustadas>> -->", "<!-- <</herramientas-incrustadas>> -->"


def replace_once(s, old, new):
    if s.count(old) != 1:
        raise SystemExit(f"No encontré exactamente una vez: {old[:60]!r}")
    return s.replace(old, new)


def first_time(s):
    s = s.replace("</style>\n</head>", CSS + "</style>\n</head>", 1)  # el primero: estilos de la página
    s = replace_once(s, '  <div class="toolbar">\n', CARD + '  <div class="toolbar">\n')
    # Respaldo JSON con el avance de las herramientas; "Nuevo paciente" también las limpia.
    s = replace_once(s,
        "  const blob = new Blob([JSON.stringify(store, null, 2)], {type:'application/json'});",
        "  store.herramientas = toolsSnapshot();\n  const blob = new Blob([JSON.stringify(store, null, 2)], {type:'application/json'});")
    s = replace_once(s,
        "  let obj;\n  try{ obj = cleanImported(JSON.parse(text)); }",
        "  let obj, parsed;\n  try{ parsed = JSON.parse(text); obj = cleanImported(parsed); }")
    s = replace_once(s,
        "  loadProfile(obj.profile);\n  el.textContent = 'Datos cargados desde el JSON';",
        "  loadProfile(obj.profile);\n  if(parsed.herramientas) restoreTools(parsed.herramientas);\n  el.textContent = 'Datos cargados desde el JSON';")
    s = replace_once(s,
        "  try{ localStorage.removeItem(SAVE_KEY); }catch(e){}\n  location.reload();",
        "  try{ localStorage.removeItem(SAVE_KEY); }catch(e){}\n  clearTools();\n  location.reload();")
    s = replace_once(s, "<script>\nconst PROFILES = {", OVERLAY + "<script>\nconst PROFILES = {")
    tail = "</script>\n</body>\n</html>"
    if not s.rstrip().endswith(tail):
        raise SystemExit("El final del archivo no es el esperado.")
    s = s.rstrip()[: -len(tail)]
    s += f"{JS_START}\n{JS_END}\n</script>\n{SRC_START}\n{SRC_END}\n</body>\n</html>\n"
    return s


def main():
    s = CALC.read_text(encoding="utf-8")
    if JS_START not in s:
        s = first_time(s)
    js = (HERE / "integracion.js").read_text(encoding="utf-8").strip("\n")
    s = re.sub(re.escape(JS_START) + r".*?" + re.escape(JS_END),
               lambda m: f"{JS_START}\n{js}\n{JS_END}", s, flags=re.S)
    blocks = []
    for tid, fname in TOOLS.items():
        b64 = base64.b64encode((HERE / fname).read_bytes()).decode("ascii")
        lines = "\n".join(b64[i:i + 120] for i in range(0, len(b64), 120))
        blocks.append(f'<script type="text/plain" id="tool_src_{tid}">\n{lines}\n</script>')
    s = re.sub(re.escape(SRC_START) + r".*?" + re.escape(SRC_END),
               lambda m: SRC_START + "\n" + "\n".join(blocks) + "\n" + SRC_END, s, flags=re.S)
    CALC.write_text(s, encoding="utf-8")
    print(f"Listo: {CALC.name} ({len(s.encode('utf-8')) // 1024} KB)")


if __name__ == "__main__":
    main()
