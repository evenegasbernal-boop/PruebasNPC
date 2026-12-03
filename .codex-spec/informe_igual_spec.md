# Encargo 7: que el Word y el PDF se vean como la página

Archivo: `wisc_iv_calculadora_protocolo.html`. Un solo HTML, ES5, sin librerías ni red. No cambies cálculos.
La usuaria: "al exportar, las tablas y gráficas no se ven iguales en el Word que en el HTML; quiero que sean lo más
similar posible". Referencias de cómo se ve hoy la página: `.codex-spec/qa/resultados-1280.png`,
`.codex-spec/qa/sw-1280-light.png`. Hoy el .docx usa tablas genéricas con bordes y las gráficas salen diminutas.

## Problemas observados en el .docx actual (renderizado con LibreOffice)
| Hoy en Word | Debe ser |
| --- | --- |
| Índices compuestos en tabla genérica con rejilla | Igual que la página: fila de 5 "tarjetas" — CIT destacada (fondo `--accent-soft` #dcefef, número grande) + ICV, IRP, IMT, IVP con número grande, nombre, "Suma 26 · Percentil 32", "IC 95%: 87-100" y clasificación |
| Puntuaciones escalares en tabla con rejilla, sin agrupar | Lista agrupada por índice (encabezado de grupo "ICV · Comprensión verbal"), filas: código, nombre, PN, PE grande en negrita con el color de banda, y la mini escala 1–19 de puntos como en la página; suplementarias entre paréntesis y en gris |
| Gráfica de fortalezas y debilidades diminuta (dibujada a 1080 px de ancho lógico y reducida a la hoja) | Misma gráfica pero dibujada para la hoja: texto ≥ 9 pt al tamaño impreso |
| Orden de secciones distinto | Mismo orden que la página |
| Bordes verticales negros, encabezados grises sombreados | Estilo de la página: sin bordes verticales, líneas horizontales finas color #d3dcde, encabezados de columna pequeños en gris #566a70 |

## Reglas
1. **Orden igual a la página**: Ficha → Índices compuestos → Puntuaciones escalares → Fortalezas y debilidades · subpruebas
   (gráfica) → Perfil de índices (gráfica, si hay 4 índices) → Gráfica de puntuaciones compuestas → Puntajes de proceso →
   Anexo: Tabla B-5 (la tabla numérica, estilo limpio) → Anexo: Respuestas registradas.
2. **Paleta y tipografía**: usa los valores del tema claro de la página (`--fg #16262b`, `--muted #566a70`, `--line #d3dcde`,
   `--accent #0e6a72`, `--accent-soft #dcefef`, colores de banda crit/warn/high, `--strength`, `--weak`). Fuentes en Word:
   **Arial** para texto y **Consolas** para números (equivalentes disponibles de Public Sans / IBM Plex Mono; Word no
   tiene respaldo automático de fuentes). Títulos de sección 14 pt negrita color --fg; texto 10 pt; metadatos 8.5 pt --muted.
3. **Tablas nativas editables** (no imágenes) para Ficha, Índices compuestos, Puntuaciones escalares, Procesos y Tabla B-5,
   con: sin bordes verticales ni exteriores gruesos; bordes horizontales 0.5 pt #d3dcde; padding de celda cómodo
   (w:tblCellMar ~ 80–120 twips); anchos fijos (w:tblGrid + w:tcW) para que no partan palabras.
   - Índices compuestos: tabla de 1 fila × 5 columnas a modo de tarjetas: sombreado (w:shd) #dcefef en CIT, borde 0.75 pt
     #d3dcde alrededor de cada celda, número del compuesto 22–26 pt Consolas negrita color --accent (CIT) / --fg (resto),
     luego líneas de 8.5 pt: nombre del índice, "Suma · Percentil", "IC 95%: …", clasificación en negrita.
   - Puntuaciones escalares: filas de encabezado de grupo (texto 8.5 pt --muted mayúsculas, espacio arriba), filas con
     código (Consolas, --muted), nombre, PN (Consolas), PE (Consolas 14 pt negrita, color de banda) y la mini escala 1–19:
     imagen PNG pequeña por fila (dibujada con canvas, ~4.5 × 0.35 cm, puntos grises y el de la PE en color de banda),
     igual que la página. Sin PE → "—".
4. **Gráficas como PNG nítidas al tamaño de la hoja**: crea funciones de dibujo "para informe" (puedes reutilizar la lógica
   de las de pantalla) que dibujen sobre un lienzo lógico de ~1000 px de ancho = ancho útil de la hoja (16.5 cm), con
   escala ×3 para nitidez, y tamaños de fuente pensados para impresión (texto ≥ 22 px lógicos ⇒ ≥ 9 pt impreso; títulos
   28–30 px). Mismo diseño que la página: insignias, eje con píldora "Su promedio", barras redondeadas, texto de
   significancia y tasa base. Inserta la imagen a ancho útil completo con su relación de aspecto correcta (wp:extent en EMU).
   Si la gráfica de subpruebas no cabe en el resto de la página, que empiece en página nueva (w:keepNext / salto).
   La gráfica de compuestas también a ancho completo.
5. **PDF**: debe verse como la página. En vez de tablas aparte, el `#report` para impresión usa los **mismos componentes y
   CSS** de la sección Resultados (tarjetas de índices, lista de escalares con escala de puntos, gráfica divergente HTML,
   perfil de índices, gráfica de compuestas como imagen), con `@media print`: tema claro forzado, `print-color-adjust: exact`,
   sin controles (selectores, botones, campos editables → texto), `break-inside: avoid` por sección/tarjeta/fila, carta,
   márgenes 16 mm. Encabezado del informe con título y ficha.
6. Márgenes del Word: 2 cm; tamaño carta.

## Verificación (Playwright; si Chromium no arranca dilo, Claude lo corre)
- Mantén los casos 1–16 de `.codex-spec/qa/verify.cjs`.
- Caso 17: con los datos del caso 16 (DC=60 y el resto del caso 15), exporta Word y PDF;
  - convierte el .docx a PDF con LibreOffice (`soffice --headless --convert-to pdf`, está instalado) y a PNG con `pdftoppm -r 80`
    → `qa/word-p1.png`, `qa/word-p2.png`, …;
  - `page.pdf()` del informe → `qa/report.pdf` y `pdftoppm` → `qa/pdf-p1.png`, …;
  - comprueba en document.xml: sin bordes verticales en las tablas, presencia de w:shd #DCEFEF en la celda CIT, imágenes de
    escala de puntos (≥ 10) y de gráficas, y que el texto incluye "Fortaleza" y "Su promedio".
- 0 errores de consola. No commit ni push. Resume cambios, resultados y supuestos.
