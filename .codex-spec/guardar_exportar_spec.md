# Encargo 4: guardar avances, autoguardado y exportar a Word y PDF

Archivo: `wisc_iv_calculadora_protocolo.html` (único entregable; sigue siendo un solo HTML autocontenido,
ES5, **sin librerías externas ni red**: debe funcionar abierto como archivo local sin internet).
No cambies la lógica de calificación ni las tablas normativas. Textos en español.
Respeta el lenguaje visual actual (tokens, filas limpias, sin animaciones salvo press-feedback 120ms).

## 1. Autoguardado
- Ya existe un borrador en `localStorage` (`wisc4-protocolo-v1`). Hazlo explícito y robusto:
  - Guardar en cada cambio con debounce de ~400 ms (calificaciones, notas, ficha, PN manual, edad).
  - Indicador discreto junto a "Nuevo protocolo": "Guardado automáticamente · 10:42" / "Guardando…" /
    "No se pudo guardar en este navegador" (si localStorage falla). Texto `--muted`, sin animación.
  - Todo acceso a localStorage en try/catch; la página funciona sin él.
- **Evaluaciones guardadas en este navegador**: además del borrador activo, guarda cada evaluación con un id
  (clave `wisc4-evaluaciones-v1`: lista con id, nombre del niño, fecha de evaluación, fecha de modificación).
  - Menú/hoja "Evaluaciones" (botón en el encabezado) que lista las guardadas (nombre · fecha de evaluación ·
    modificada) con acciones Abrir y Eliminar (con confirmación). La activa marcada.
  - "Nuevo protocolo" crea una evaluación nueva (la anterior queda guardada en la lista, ya no se borra).
  - Si no hay nombre, mostrar "Sin nombre".

## 2. Guardar / abrir archivo (respaldo y cambio de equipo)
- Botón "Guardar archivo": descarga `.json` con todo el estado (versión de formato, ficha, edad, calificaciones,
  notas, PN manuales, fecha). Nombre: `WISC-IV_<Nombre>_<AAAA-MM-DD>.json` (sin acentos/espacios raros).
- Botón "Abrir archivo": `<input type=file accept=".json">`; valida la versión/forma; si es válido, lo carga
  como evaluación (nueva entrada en la lista) y refresca toda la UI y la calculadora; si no, aviso claro.
- Para descargar usa Blob + `<a download>` (revoca el URL después).

## 3. Exportar a Word (.docx real)
- Botón "Exportar Word". Genera un **.docx válido** sin librerías: escribe un ZIP mínimo (método *store*,
  sin compresión, con CRC32 propio) con `[Content_Types].xml`, `_rels/.rels`, `word/document.xml`,
  `word/styles.xml`, `word/_rels/document.xml.rels` y, si hay gráfica, `word/media/chart.png`.
  Escapa XML correctamente (&, <, >, ", ').
- Contenido del informe (fuente sans, tamaños sobrios, tablas con bordes finos, encabezados de tabla sombreados):
  1. Título "WISC-IV · Informe de puntuaciones".
  2. Ficha: nombre, fecha de nacimiento, fecha de evaluación, edad cronológica (años, meses, días),
     grupo normativo, examinador.
  3. Tabla "Conversión de puntuaciones naturales a escalares": subprueba, código, PN, PE (suplementarias
     entre paréntesis, como el protocolo). Marca "PN manual" donde aplique.
  4. Tabla "Puntuaciones compuestas": índice (ICV, IRP, IMT, IVP, CIT), suma de PE, puntuación compuesta,
     percentil, intervalo de confianza (con el nivel elegido) y clasificación — **toma estos valores del estado
     ya calculado por la calculadora** (no recalcules por tu cuenta; localiza las variables/DOM existentes).
     Si un índice está incompleto, "—".
  5. Puntajes de proceso disponibles (DCSB, RDD, RDI, RDDL, RDIL, RA, RE).
  6. Fortalezas y debilidades (la tabla existente con su base y significancia) si hay datos.
  7. Gráfica de puntuaciones compuestas como imagen PNG (reutiliza la función de dibujo existente del canvas).
  8. Anexo opcional "Respuestas registradas": por subprueba, reactivos con nota escrita (nº · reactivo · nota · puntaje).
- Nombre: `WISC-IV_<Nombre>_<AAAA-MM-DD>.docx`. Tipo MIME
  `application/vnd.openxmlformats-officedocument.wordprocessingml.document`.

## 4. Exportar a PDF
- Botón "Exportar PDF": construye la misma vista de informe (mismo contenido que Word) en un contenedor
  `#report` oculto en pantalla y llama a `window.print()`; con `@media print` solo se imprime `#report`
  (carta, márgenes 18 mm, tablas sin cortes feos: `break-inside: avoid` en filas, encabezados de tabla repetidos).
  Antes de imprimir muestra una nota breve: "En el cuadro de impresión elige «Guardar como PDF»".
  Colores legibles en blanco y negro.

## UI
- Agrupa las acciones en el encabezado: [Evaluaciones] [Guardar archivo] [Abrir archivo] [Exportar Word] [Exportar PDF]
  + indicador de autoguardado + "Nuevo protocolo". En móvil, que se acomoden en dos filas sin scroll horizontal
  (o un menú "Más" para las secundarias).
- Botones secundarios con el estilo existente; "Exportar Word" y "Exportar PDF" pueden ser primarios discretos.

## Privacidad
- Nada sale del equipo: sin red, sin hash en la URL con datos del niño.

## Verificación obligatoria (Playwright; si Chromium no arranca, dilo y Claude lo corre)
- Mantén los 8 casos de `.codex-spec/qa/verify.cjs` y agrega:
  9. Autoguardado: calificar algo, recargar la página → el estado persiste y el indicador muestra "Guardado".
  10. Evaluaciones: crear dos evaluaciones con nombres distintos, alternar entre ellas → cada una conserva su PN.
  11. Guardar archivo → abrirlo en una página limpia → mismas PN y ficha.
  12. Exportar Word: capturar la descarga, verificar que es ZIP válido (descomprimir con `unzip -t` o con Python
      `zipfile`), que `word/document.xml` es XML bien formado y contiene el nombre del niño, "SE" con su PN y PE.
      Si `python3` tiene `docx` instalado, ábrelo con él; si no, basta el XML.
  13. Exportar PDF: con `page.emulateMedia({media:'print'})` captura `qa/report-print.png` y genera
      `qa/report.pdf` con `page.pdf()`; verifica que el informe contiene ficha y tablas y que la UI no aparece.
- Cero errores de consola. No commit ni push. Resume cambios y resultados.
