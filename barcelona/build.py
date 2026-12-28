"""Une barcelona/src en un solo HTML autocontenido."""

import pathlib

R = pathlib.Path(__file__).parent
S = R / "src"
t = (S / "pagina.html").read_text(encoding="utf-8")
for marca, archivo in (
    ("/*@CSS*/", "core.css"),
    ("/*@CORE*/", "core.js"),
    ("/*@REV*/", "revisado.js"),
    ("/*@UI*/", "interfaz.js"),
    ("/*@APP*/", "app.js"),
    ("/*@DOCX*/", "docx.lib.js"),
):
    assert marca in t, marca
    t = t.replace(marca, (S / archivo).read_text(encoding="utf-8").rstrip("\n"), 1)
(R / "perfil_test_barcelona.html").write_text(t, encoding="utf-8")
print("ok", len(t))
