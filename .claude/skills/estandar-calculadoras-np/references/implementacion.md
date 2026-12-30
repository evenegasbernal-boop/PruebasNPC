# Implementación de referencia (repositorio PruebasNPC)

Lee este archivo solo si trabajas dentro de este repositorio o el usuario adjunta estos archivos.

- `src/core.js` ya implementa el estándar y se puede copiar tal cual en otra calculadora:
  - Sección 1: `edadCronologica`, `edadTexto`.
  - Sección 2: `npFechaInit(input, {etiqueta, maxHoy})`, `npFechaSet`, `npCargarFlatpickr` (con respaldo nativo), `parseFechaFlexible`.
  - Sección 4: `npValidarFicha`, `npMapearSexo`, `npConfigurarEntradas` (arrastrar, pegar, `focus` y `storage`).
  - Sección 5: `NPCopias` (IndexedDB), `npAbrirCopias` (hoja `<dialog>`), `npImportarPaqueteCopias`, `npAviso` (avisos sin `alert`).
  - Sección 8: `ensureDocxLib` (docx@9.7.1, jsdelivr y luego unpkg).
  - Sección 9: `nombreArchivo`, `fechaHoraArchivo`, `imprimirConNombre`.
  - Íconos SVG en `NP_ICON`.
- `src/core.css`: tokens de color de los botones (`.np-btn.c-verde`, `c-azul`, etc.), calendario `.np-cal`, avisos, zona para soltar y hoja de copias.
- `build.py` inyecta el núcleo en cada `src/*.html` (marcadores `/*@CORE_CSS*/` y el primer `<script>`) y junta protocolo y calculadora en un solo archivo, `aprendizaje_de_palabras.html`, con `src/app.html` (pestañas "Aplicar" y "Calificar"; cada app va aislada en un iframe `srcdoc` y se comunican con `postMessage`).
- Ejemplo completo: `src/calculadora.html` (BNE Aprendizaje de Palabras, NEURONORMA) y `src/protocolo.html` (aplicación en tablet o PC que envía los resultados a la calculadora).
- Para verificar: Playwright con las librerías del CDN servidas desde copias locales y LibreOffice (`soffice --headless --convert-to pdf`) para comparar el Word con el HTML.
