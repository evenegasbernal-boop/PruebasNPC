---
name: estandar-calculadoras-np
description: Estándar ("prompt maestro") para calculadoras y reportes neuropsicológicos en HTML de un solo archivo (ENI-2, ADOS-2, WISC, BANFE, BNE, NEURONORMA, etc.). Úsala siempre que el usuario pida aplicar el prompt maestro, el estándar, o actualizar, crear o revisar una calculadora o plantilla de reporte neuropsicológico en HTML: edad en años, meses y días, calendario estilo Apple, baremo automático por edad, ficha de paciente, autoguardado y copias de seguridad, botones de color, pruebas no aplicadas, exportación a Word idéntica al HTML y nombres de archivo con paciente y prueba.
---

# Estándar para calculadoras y reportes neuropsicológicos

Aplica este estándar al archivo HTML que indique el usuario. Como referencia de implementación sirven, si están disponibles, `ENI2_calculadora_5a16anos.html` (la calculadora más completa), `Reporte_neuropsicologico.html` y, en este repositorio, el núcleo compartido `src/core.js` y `src/core.css` (ver `references/implementacion.md`).

Actualiza el archivo HTML adjunto para que cumpla **todo** este estándar. Es un archivo único, autocontenido, con la interfaz en español. No cambies baremos, tablas de conversión, algoritmos ni puntos de corte. Si el archivo incluye librerías minificadas embebidas, no las toques ni las reformatees. Si algo de este estándar no aplica (por ejemplo, el archivo no tiene gráficas), omítelo y dilo al final.

> **Obligatorio en todos los archivos**
>
> - Usa siempre el calendario estilo Apple en todos los campos de fecha (sección 2).
> - Calcula y muestra siempre la edad en años, meses y días a partir de las fechas de nacimiento y evaluación (sección 1).
> - Si la prueba tiene baremos o grupos de edad, selecciona siempre el que corresponde automáticamente usando solo la edad exacta calculada (sección 3).

## 1. Edad cronológica en años, meses y días

- Calcúlala sola a partir de la fecha de nacimiento y la fecha de evaluación, para todas las edades y poblaciones.
- Formato: `X años Y meses Z días`, con singular correcto ("1 año", "1 mes", "1 día") y siempre las tres partes, aunque sean cero.
- Usa este algoritmo, que nunca da días negativos a fin de mes ni con años bisiestos:

```js
// Cuenta los meses completos desde el nacimiento (si el día no existe en el mes,
// cuenta el último día de ese mes) y después los días restantes.
function edadCronologica(nacimiento, evaluacion) {
  const diaUTC = (a, m, d) => Date.UTC(a, m, Math.min(d, new Date(Date.UTC(a, m + 1, 0)).getUTCDate()));
  const a0 = nacimiento.getFullYear(), m0 = nacimiento.getMonth(), d0 = nacimiento.getDate();
  const fin = Date.UTC(evaluacion.getFullYear(), evaluacion.getMonth(), evaluacion.getDate());
  if (fin < Date.UTC(a0, m0, d0)) return null; // evaluación anterior al nacimiento
  let meses = (evaluacion.getFullYear() - a0) * 12 + evaluacion.getMonth() - m0;
  if (diaUTC(a0, m0 + meses, d0) > fin) meses--;
  const dias = Math.round((fin - diaUTC(a0, m0 + meses, d0)) / 864e5);
  return { anios: Math.floor(meses / 12), meses: meses % 12, dias };
}
```

- Casos de prueba obligatorios: 31/03/2019 → 08/12/2026 = 7 años 8 meses 8 días · 31/01/1950 → 01/03/2026 = 76 años 1 mes 1 día · 29/02/2024 → 28/02/2026 = 2 años 0 meses 0 días · evaluación anterior al nacimiento = aviso "La fecha de evaluación es anterior al nacimiento".
- Si la calculadora usa la edad para algo interno (baremo, edad en meses), calcúlalo con este mismo resultado.

## 2. Selector de fecha estilo Apple

- Usa el calendario estilo Apple en **todos** los campos de fecha, sin excepción (nacimiento, evaluación y cualquier otro). Cuando flatpickr carga, no debe quedar visible ningún `<input type="date">` nativo.
- Usa flatpickr 4.6.13 desde `cdn.jsdelivr.net` (css, js y `l10n/es.js`), con locale `es`, semana desde lunes, `monthSelectorType: "dropdown"`, `disableMobile: true` y `allowInput: true`.
- El año se elige con un desplegable (`select.selector-anio`, del año actual + 1 hacia atrás hasta 1920) que sustituye al campo numérico de flatpickr; no se pasa año por año con flechas. Se crea en `onReady`, cambia con `fp.changeYear()` y se sincroniza en `onYearChange`, `onMonthChange`, `onOpen` y `onChange`. Mes y año llevan una flechita ▾ para que se vea que se pueden abrir.
- Valor interno en ISO `AAAA-MM-DD` y texto visible "14 de marzo de 2019" (mes en minúscula) mediante `altInput` y un `formatDate` propio. La fecha de nacimiento no puede ser futura (`maxDate: "today"`).
- Permite escribir `dd/mm/aaaa`, "14 de marzo de 2019" o ISO `AAAA-MM-DD`. Al salir del campo, valida la fecha y, si es válida, normaliza el valor interno y el texto visible a los formatos anteriores.
- Pie del calendario con los botones "Hoy" y "Borrar".
- Si flatpickr no carga (sin internet), usa el `<input type="date">` nativo y que todo siga funcionando.
- Estilo (copiarlo de `ENI2_calculadora_5a16anos.html`):
  - Superficie blanca al 97 % con desenfoque de fondo, radio de 14 px, borde fino y sombra suave.
  - Mes y año en negrita a la izquierda, flechas a la derecha.
  - Cuadrícula fija de 7 columnas de 40 px con días circulares, sin que se desborde la última semana.
  - Día de hoy en color de acento y negrita; día elegido como círculo relleno del color de acento.
- Movimiento (criterios de Emil Kowalski):
  - Abre desde la esquina del campo junto al calendario y fija ahí el `transform-origin`. Anima la opacidad de 0 a 1 y `scale(.96)` a `scale(1)` en 200 ms con `cubic-bezier(.23,1,.32,1)`. Cierra en unos 150 ms.
  - Anima solo `transform` y `opacity`, nunca `transition: all`. Navega con el teclado y cambia de mes o año sin animación.
  - Aplica `scale(.94)` a los días en `:active`. Aplica el efecto al pasar el puntero solo dentro de `@media (hover:hover) and (pointer:fine)`.
  - Con `prefers-reduced-motion: reduce`, usa solo desvanecimiento.
- Accesibilidad: pon `aria-label="Año"` y `aria-label="Mes"` en sus selectores, deja el foco visible y cierra con Esc. Al elegir un día, actualiza el campo con la fecha completa y asegúrate de que el lector de pantalla la anuncie.
- Casos de verificación:
  1. Elige 2010 en el desplegable, selecciona marzo y pulsa el día 15. Se guarda `2010-03-15` y se muestra "15 de marzo de 2010".
  2. Pasa de diciembre de 2010 a enero con la flecha. El desplegable cambia a 2011.
  3. Abre el archivo sin internet y sin flatpickr en caché. Queda el campo nativo y la edad se sigue calculando.

## 3. Baremo automático por edad

- Si la prueba tiene baremos por edad, **selecciona siempre automáticamente** el tramo que contiene la edad exacta del algoritmo de la sección 1 (años, meses y días). Usa la unidad y los límites inclusivos del manual: WISC-IV por tramos de meses (por ejemplo, 10:0–10:3), ADOS-2 en meses y ENI-2 por años.
- Muestra el modo y la edad en el selector, por ejemplo "Automático · 9 años". Destaca el cambio un momento con un fondo suave, sin animar el tamaño.
- Recalcula qué baremo corresponde cada vez que cambia la fecha de nacimiento o de evaluación, al importar la ficha y al cargar un avance. Aplica la selección que corresponda según el modo y dispara el evento `change` del selector para recalcular todas las puntuaciones.
- Permite elegir un baremo a mano y avisa si no coincide con la edad. Respeta la elección manual hasta que cambie una fecha de nacimiento o evaluación. Guarda en el avance el baremo y si fue automático o manual. Al cargarlo, valida el tramo según la edad guardada y restaura la elección manual si ese era el modo guardado.
- Fuera de rango, conserva la selección y muestra un aviso con la edad exacta y el rango válido de la prueba. Bloquea el cálculo de puntuaciones normativas y retira las que se mostraban para esa evaluación.
- Indica el baremo usado y su modo en Word, PDF e impresión, por ejemplo "Baremo: 10:0–10:3 (automático)".
- Casos de verificación (usa los límites del manual de la prueba):
  1. Si el tramo siguiente empieza en 10 años 4 meses 0 días, con nacimiento el 01/01/2010, evalúa el 30/04/2020 y el 01/05/2020. El primer día selecciona 10:0–10:3 y el segundo cambia al tramo que empieza en 10:4.
  2. Evalúa en la edad mínima y en la máxima admitidas por el manual. Cada límite selecciona su tramo y permite el cálculo normativo.
  3. Evalúa un día antes de la edad mínima y un día después de la máxima. La selección se conserva, el aviso muestra la edad y el rango válido y no se calculan puntuaciones normativas.

## 4. Ficha de paciente (recibir datos del reporte)

Formato de intercambio, idéntico en todos los archivos:

```json
{"formato":"np-ficha-paciente","version":1,"exportado":"<ISO>","origen":"Reporte neuropsicológico · Infantil",
 "paciente":{"nombre":"","sexo":"Femenino|Masculino|","fechaNacimiento":"AAAA-MM-DD","fechaEvaluacion":"AAAA-MM-DD",
  "edad":"","escolaridad":"","escuela":"","lateralidad":"","evaluador":"","motivo":""}}
```

- **Dónde se guarda:** el reporte deja la última ficha en `localStorage["np_ficha_paciente"]`. Cada archivo recuerda la última ficha aplicada o ignorada en su propia clave (`<app>_ficha_aplicada`).
- **Formas de importarla**, todas por una sola función `aplicarFicha(ficha)` que valida el formato y solo usa cadenas y fechas `AAAA-MM-DD` válidas:
  1. **Carga casi automática:** al abrir la página, al volver a la pestaña (`focus`) y con el evento `storage`. Si el caso está vacío se aplica sola y se ofrece "Deshacer". Si ya hay otro paciente aparece el aviso "Hay datos de {nombre} ({dd/mm/aaaa}) enviados desde el reporte. [Usar datos] [Ignorar]".
  2. **Botón** "Cargar avance o ficha", que acepta también los avances del propio archivo.
  3. **Arrastrar** el `.json` a la página, con un recuadro punteado "Suelta la ficha o el avance aquí".
  4. **Pegar** con Ctrl/Cmd+V fuera de los campos de texto.
- **Antes de reemplazar** a otro paciente: `confirm("¿Reemplazar los datos de X por los de Y? Las puntuaciones se conservan.")`.
- **Al aplicar:** nunca toques los puntajes. Asigna los valores y dispara `input`/`change` para que el propio archivo recalcule la edad y guarde. Adapta los formatos: "Femenino" → "F" o "Mujer", "Masculino" → "M" o "Varón", según el campo.

## 5. Guardado, avances y copias de seguridad

- **Autoguardado** en `localStorage` con cada cambio (espera de ~800 ms). Muestra "Guardado automáticamente · HH:MM" en un área `aria-live`. Al abrir la página, recupera solo y muestra "Se recuperó el avance guardado el {fecha hora}" con la opción "Descartar". Guarda también en `pagehide` y en `visibilitychange`.
- **💾 Guardar** (botón y Ctrl/Cmd+S): guarda de inmediato y crea una copia de seguridad "Manual".
- **Descargar avance**: JSON `{app, tipo:"avance", version, guardado, datos}` con el nombre de la sección 9 (por ejemplo `Ana_Perez_Lopez_ENI-2_Avance_2026-12-01.json`). Incluye todo el estado, por ejemplo las pruebas no aplicadas.
- **Cargar avance o ficha**: acepta un avance propio, una ficha del reporte o un paquete de copias. Valida el archivo y, si no sirve, avisa con texto, sin `alert`.
- **🛟 Copias de seguridad** en IndexedDB:
  - **Cuándo se crean:** automáticas cada 5 minutos si hubo cambios (se guardan las últimas 30; las manuales nunca se borran), y siempre antes de limpiar, cargar un avance, importar una ficha que reemplaza datos o restaurar otra copia.
  - **Panel:** se abre en un `<dialog>` nativo y lista Fecha, Paciente, Tipo y Tamaño, con las acciones Restaurar, Descargar y Eliminar. Incluye "Descargar todas" (un paquete que se puede volver a cargar).
  - **Estilo del panel:** hoja estilo Apple, centrada, con apertura de opacidad y `scale(.96)` en 200 ms; se cierra con Esc o al hacer clic fuera.
- **Limpiar caso** pide confirmación si hay datos y crea antes una copia.

## 6. Un color por botón

- Cada acción lleva su propio color con texto de contraste AA (≥ 4.5:1) y un ícono SVG pequeño. Paleta de referencia:

| Acción | Color |
| --- | --- |
| Cargar ejemplo / Guardar tabla en imagen | violeta `#6151c2` |
| Limpiar caso | rojo `#ad3024` |
| Cargar avance o ficha | azul `#1b639f` o ámbar `#9a5b0b` |
| Descargar avance | turquesa `#0f766e` |
| Imprimir | pizarra `#4a5568` |
| Guardar en PDF | ámbar `#8b5917` o rojo `#b42318` |
| Exportar a Word | ciruela `#8a2f6b` o azul Word `#1d5fb8` |
| Guardar | verde `#2f7d32` |
| Copias de seguridad | índigo `#3f51b5` |
| Borrar datos guardados | blanco con borde y texto rojo, para que se note que es destructivo |

- **Interacción:**
  - `transition: transform 140ms cubic-bezier(.23,1,.32,1), filter 150ms ease` (nunca `transition: all`).
  - `:active { transform: scale(.97) }`.
  - Brillo al pasar el puntero solo dentro de `@media (hover:hover) and (pointer:fine)`.
  - Deshabilitado con opacidad .6.
- La barra de botones se acomoda en varias filas en pantallas angostas.

## 7. Pruebas aplicadas y clasificación

- **Casillas:** cada prueba tiene una casilla "Aplicada" (marcada de entrada). Cada subdominio y cada dominio tienen una casilla general de tres estados.
- **Prueba desmarcada:** se ve tenue con la etiqueta "No aplicada" y sus valores se conservan.
- **Subdominios:**
  - Si un subdominio queda sin pruebas aplicadas, se omite.
  - Si le falta alguna prueba, el puntaje se estima: aparece como "≈90", con círculo vacío en las gráficas y la nota "estimado: hay pruebas no aplicadas".
- **Reporte y gráficas:** muestran solo lo aplicado. Los grupos vacíos desaparecen, las hojas vacías se omiten y al pie de la tabla aparece "Pruebas no aplicadas: …".
- **Guardado:** lo desmarcado se guarda en el autoguardado, los avances y las copias.
- **Etiquetas de clasificación** ("Normal o promedio", etc.): siempre en una sola línea (`white-space: nowrap`), con la misma altura y visibles también sobre los renglones de subdominio (fondo blanco y borde fino si el color se confunde con el fondo).

## 8. Exportar a Word: visualmente igual al HTML

El Word debe verse **igual** que la vista previa del reporte en el HTML, no solo parecido. Si alguien pone el Word y la pantalla lado a lado, deben coincidir en orden, colores, tipografía, tablas, etiquetas y gráficas.

- **Botón:** "Exportar a Word", que carga `docx@9.7.1` (jsdelivr y, si falla, unpkg) solo al usarlo.
- **Página:** carta vertical (12240×15840 DXA) con márgenes de 1 pulgada (contenido de 6.5 in = 9360 DXA). Nunca horizontal. Todo debe caber en ese ancho para poder pegarlo en el reporte.
- **Un solo modelo de datos:** la vista previa HTML y el Word salen del mismo modelo (las mismas filas, notas, gráficas y filtros de lo aplicado), para que nunca muestren cosas distintas.
- **Mismo orden y mismas secciones** que la vista previa: encabezado con título y etiqueta de baremo, datos del paciente, motivo de consulta, tablas, notas al pie, perfiles, curvas, observaciones y firma (si el HTML la muestra).
- **Mismos colores exactos:** toma los valores hexadecimales de las variables CSS del HTML. No inventes tonos.
  - Encabezados de dominio: mismo fondo y texto blanco.
  - Subdominios: mismo fondo claro y mismo color de texto.
  - Líneas divisorias: mismo color y grosor.
- **Tipografía:**
  - Usa la fuente del HTML si es de sistema. Si es una fuente web (por ejemplo IBM Plex Sans), usa la más parecida de Word (Arial).
  - Mantén la misma jerarquía: títulos más grandes y en el color de marca, texto base de 9 pt y notas de 7.5 pt en gris.
  - Mismas negritas, mayúsculas y alineaciones (números centrados, nombres a la izquierda, sangría en las pruebas).
- **Etiquetas de clasificación:**
  - Con el mismo color de fondo que las cápsulas del HTML y en una sola línea.
  - Si la cápsula se confunde con el fondo del renglón (subdominios), dale fondo blanco y borde fino, igual que en el HTML.
- **Tablas:**
  - Nativas y editables, nunca imágenes.
  - Encabezado repetido en cada página y renglones que no se parten entre páginas.
  - Anchos fijos que sumen 9360 DXA. Los títulos de columna no se parten a media palabra.
- **Gráficas:**
  - Imagen PNG a 3× generada con la misma función SVG de la vista previa, con la leyenda dentro de la imagen, para que sean idénticas píxel a píxel.
  - 6.5 in de ancho y alto proporcional.
  - Cada perfil en su propia página, con el mismo título y subtítulo que en el HTML.
- **Solo lo aplicado:** incluye únicamente las pruebas aplicadas, con la lista de no aplicadas al pie, igual que el HTML.
- **Comprobación obligatoria:** convierte el .docx a PDF o imagen (por ejemplo con LibreOffice) y compáralo página por página con una captura de la vista previa HTML. Corrige cualquier diferencia de color, orden, corte de texto o tamaño antes de entregar.

## 9. Nombres de archivo: paciente y prueba

**Todo** lo que se descargue lleva el nombre del paciente y el nombre de la prueba. Esto incluye el Word, el PDF, el avance, cada copia de seguridad, el paquete de copias, la imagen de la tabla y la ficha.

- **Formato:** `{Paciente}_{Prueba}_{Documento}_{AAAA-MM-DD}.{ext}`
  - **Paciente:** el nombre capturado en la calculadora.
  - **Prueba:** nombre corto e inequívoco, con el módulo o la versión si aplica: `ENI-2`, `ADOS-2_Modulo_T`, `WISC-V`, `BANFE-3`, `Reporte_Infantil`, `Reporte_Adolescentes`, `Reporte_Adulto_mayor`.
  - **Documento:** `Reporte`, `Tablas_y_graficas`, `Avance`, `Copia_de_seguridad`, `Copias_de_seguridad`, `Ficha`, `Tabla`.
  - **Fecha:** la fecha de evaluación; si no se capturó, la de hoy. Para las copias de seguridad, la fecha y hora de la copia (`AAAA-MM-DD_HH-MM`).
- **Ejemplos:**
  - `Ana_Perez_Lopez_ENI-2_Tablas_y_graficas_2026-12-01.docx`
  - `Ana_Perez_Lopez_ENI-2_Reporte_2026-12-01.pdf`
  - `Ana_Perez_Lopez_ADOS-2_Modulo_T_Avance_2026-12-01.json`
  - `Ana_Perez_Lopez_ENI-2_Copia_de_seguridad_2026-12-01_10-45.json`
  - `Ana_Perez_Lopez_Reporte_Infantil_Ficha_2026-12-01.json`
- **Limpieza del nombre**, con una sola función compartida `nombreArchivo(paciente, prueba, documento, fecha, ext)`:
  - Quita acentos y diéresis (Pérez → Perez, Ñ → N) para que el archivo abra igual en Windows, Mac, correo y WhatsApp.
  - Cambia los espacios por `_` y elimina `\ / : * ? " < > |` y otros signos.
  - Junta los `_` repetidos y limita el nombre del paciente a 60 caracteres.
  - Si no hay nombre, usa `Sin_nombre`.
- **PDF con "Imprimir" o "Guardar en PDF" del navegador:** cambia temporalmente `document.title` al nombre de archivo (sin extensión) antes de `window.print()` y restáuralo en `afterprint`. Así el navegador propone ese nombre al guardar el PDF.
- **Archivos generados con librerías** (html2pdf, docx, html2canvas): pasa el mismo nombre en la opción `filename` o en el atributo `download`.

## 10. Reglas de diseño y movimiento

- Anima solo `transform` y `opacity`. Duraciones de 140–250 ms en la interfaz, con curva de salida fuerte `cubic-bezier(.23,1,.32,1)`.
- No uses animación en acciones de teclado.
- Respeta `prefers-reduced-motion`: solo desvanecimientos.
- Los efectos al pasar el puntero, dentro de `@media (hover:hover) and (pointer:fine)`.
- Accesibilidad: etiquetas `aria-label` en casillas e íconos, foco visible y mensajes de estado con `role="status"`.

## 11. Verificación antes de entregar

1. Prueba la edad con los cuatro casos de la sección 1.
2. Abre la página en un navegador real y revisa:
   - el calendario Apple en todos los campos (siete columnas, fecha visible en español y campo nativo visible solo como respaldo). Prueba los tres formatos escritos, la normalización al salir, el foco, Esc, el anuncio de la fecha y el movimiento con puntero, teclado y reducción de movimiento. Ejecuta los tres casos de la sección 2 (ISO al elegir el día 15 de 2010, cambio de año de diciembre a enero y cálculo de edad sin internet),
   - el baremo automático con los tres casos de la sección 3 (cambio de tramo, extremos inclusivos y fuera de rango). Comprueba el recálculo y el evento `change` al cambiar fechas, importar una ficha y cargar un avance, el aviso y la persistencia de la elección manual hasta cambiar una fecha, y la etiqueta de baremo y modo en Word, PDF e impresión,
   - autoguardado y recarga, descargar, limpiar y volver a cargar el avance,
   - las copias de seguridad (crear, restaurar, descargar todas e importarlas),
   - la ficha (automática, archivo, arrastrar, pegar y deshacer),
   - las pruebas no aplicadas en el reporte y en las gráficas,
   - la exportación a Word (convierte el .docx a PDF o imagen y compáralo página por página con la vista previa HTML: mismos colores, orden, etiquetas y gráficas, siempre en vertical),
   - el nombre de cada archivo descargado (Word, PDF, avance, copia, paquete de copias, ficha, imagen): que siga el formato de la sección 9, con el paciente y la prueba.
3. Revisa la consola del navegador: no debe haber errores al abrir, capturar, guardar, cargar ni exportar.
4. Al entregar, di en pocas líneas qué se aplicó, qué secciones del estándar no aplican a este archivo y por qué, y qué valores deben confirmarse con el manual de la prueba.
