# Encargo 2: rediseño estético y práctico del protocolo WISC-IV

Archivo: `wisc_iv_calculadora_protocolo.html` (único entregable). La lógica de calificación ya está
correcta y verificada: **no cambies cómo se calcula nada** (inicio, inversión, créditos,
discontinuación, bonificaciones, procesos, escritura en `#in-<CÓDIGO>`, PN manual, localStorage).
Este encargo es solo de **diseño de la interfaz e interacción** del bloque "Ficha del niño" +
"Protocolo de calificación". La usuaria (psicóloga) dijo: "estéticamente mal, no me agrada nada,
más práctico". Debe sentirse como una herramienta clínica profesional, densa pero limpia.

## Diagnóstico (lo que está mal hoy)

| Antes | Después | Por qué |
| --- | --- | --- |
| Cada reactivo ocupa 3 renglones (título, botones, caja "Respuesta") ~160px | Una sola fila de ~48px: nº · nombre · control de puntaje · icono de nota | Se califican cientos de reactivos; ver 12–15 por pantalla, no 4 |
| Caja "▶ Respuesta" grande en cada reactivo | Botón icono (lápiz) que abre un campo en línea; icono relleno si hay nota | Lo secundario no debe competir con el puntaje |
| Pista de puntuación repetida en cada fila ("2 si acierta en el primer ensayo…") | Se dice una vez en la cabecera de la subprueba | Repetición = ruido |
| Botones 0/1/2 sueltos, grises, sin estado fuerte | Control segmentado unido; seleccionado = fondo `--accent`, texto blanco/`--surface` | Estado legible de un vistazo |
| Pestañas con nombre completo que se salen de la pantalla | Navegador de 15 subpruebas compacto, agrupado por índice (como el perfil del protocolo en papel) | Ver todo el avance sin scroll lateral |
| Reglas en un párrafo con barras `|` | Tres chips: "Inicio 3", "Inversión 9–16", "Discontinuar 3 × 0" | Escaneable |
| Lista de reactivos con scroll interno (`max-height:55vh`) | Sin scroll anidado; scroll de página con cabecera de subprueba `position:sticky` | El scroll anidado es torpe, más en móvil |
| Aviso de discontinuación en texto rojo suelto | Banda de aviso con fondo `--warn-soft`/`--crit-soft`, icono y texto | Jerarquía clara sin alarmismo |
| Ficha del niño ocupa una tarjeta alta y el título de la app queda debajo | Encabezado compacto: título + ficha en una fila + chip de edad calculada | Lo primero que se ve es el trabajo |
| Fechas en formato mm/dd/yyyy | `<html lang="es">` para dd/mm/aaaa | Formato local |
| "DCSB 0" visible sin calificar nada | Procesos como chips pequeños, "—" si no hay datos | Sin datos falsos |
| No se ve la PE mientras se califica | Panel lateral de resumen con PN y PE en vivo | La psicóloga quiere ver el resultado mientras trabaja |

## Diseño objetivo

### Estructura general
- Encabezado de la app (arriba de todo): "WISC-IV · Protocolo y calificación". Debajo, la ficha en una
  fila (Nombre, Fecha de nacimiento, Fecha de evaluación, Examinador) + chip con la edad calculada
  ("11 a 8 m 12 d · grupo 11:8–11:11"). "Nuevo protocolo" como botón discreto (texto) a la derecha, con confirmación.
- **Escritorio (≥ 1000px)**: dos columnas. Izquierda: subprueba activa. Derecha (≈300px,
  `position: sticky; top: 16px`): **Resumen** — las 15 subpruebas agrupadas por índice:
  ICV: SE VB CM (IN) (PC) · IRP: DC CD MT (FI) · IMT: RD NL (AR) · IVP: CL BS (RG)
  (suplementarias entre paréntesis y en `--muted`). Cada fila: código, nombre corto, PN, PE (lee el
  texto de `#pe-<CÓDIGO>` tras cada actualización) y un punto de estado (vacío / en curso / discontinuada /
  PN manual). Clic en la fila = abrir esa subprueba. Al pie del resumen un enlace "Ver índices y gráfica ↓"
  que lleva a la sección de la calculadora.
- **Móvil (< 1000px)**: el resumen se convierte en una tira horizontal compacta pegada arriba
  (`position: sticky; top:0`) con chips "SE 9" por subprueba en orden de aplicación; la activa resaltada.
  Sin scroll horizontal de la página (la tira sí puede desplazarse dentro de sí).
- La calculadora existente queda debajo, con su título cambiado a "Resultados" (no toques su lógica).

### Panel de la subprueba activa
- Cabecera pegajosa (`position: sticky`): "2 · Semejanzas" a la izquierda; a la derecha la PN grande
  en `--font-data` ("9 / 44") y la PE pequeña. Debajo: chips de reglas (Inicio, Inversión, Discontinuar,
  Tiempo) y una línea de puntuación ("1–2: 0–1 · 3–23: 0–2"). Procesos (DCSB, RDD, RDI, RDDL, RDIL, RA, RE)
  como chips pequeños.
- Avisos (inversión / discontinuación / verificación de aptitudes) en una banda bajo la cabecera.
- **Fila de reactivo** (grid): `[nº 28px][nombre flex][control segmentado][nota 36px]`, altura mínima 48px,
  separadores de 1px `--line`, sin tarjetas por fila.
  - Reactivo de inicio: borde izquierdo 3px `--accent` + etiqueta pequeña "Inicio".
  - Reactivos con crédito: control muestra el valor máximo con contorno punteado y la palabra "crédito"; texto en `--muted`.
  - Reactivos pendientes de inversión: borde izquierdo `--warn`.
  - Después de discontinuar: `opacity: .45` (siguen siendo clicables).
  - Muestras (M, A, B, C): fila corta en `--muted`, sin control.
- **Control segmentado**: botones unidos (borde común, radios solo en los extremos), cada uno ≥ 40×40px
  (44 en móvil), números en `--font-data`. Seleccionado: fondo `--accent`, texto `--surface`, peso 600.
  Pulsar el seleccionado lo borra.
- **DC 9–14**: campo numérico pequeño "s" (≈64px) junto al control; muestra el puntaje calculado.
- **RD / NL**: fila por reactivo con los ensayos apilados (secuencia en `--font-data` pequeña) y un
  par 0/1 por ensayo en línea; puntaje del reactivo a la derecha.
- **CL / BS / RG**: tarjeta compacta con los campos (tiempo, correctas, incorrectas) en una fila y el
  resultado grande.
- Pie del panel: "← Anterior" / "Siguiente →" (orden de aplicación 1–15).
- Pista de teclado discreta: "Teclado: número = calificar · ↑ ↓ = moverse". Teclas numéricas califican la
  fila enfocada y pasan el foco a la siguiente fila; ↑/↓ mueven el foco entre filas sin calificar.

### Estilo
- Usa solo los tokens existentes (`--bg --surface --fg --muted --line --accent --accent-soft --crit
  --crit-soft --warn --warn-soft`), `--font-body` y `--font-data` con `tabular-nums`. Claro y oscuro.
- Jerarquía: nombre de subprueba 18px/600; nombre de reactivo 15px; metadatos 12.5px `--muted`.
- Radios 6px en contenedores, 5px en controles. Sombras: ninguna o mínima.
- `:focus-visible` con anillo de 2px `--accent`.

### Movimiento (principios de Emil Kowalski)
- Calificar, cambiar de subprueba y actualizar totales: **sin animación** (acción de alta frecuencia).
- Solo retroalimentación de presión: `transform: scale(0.97)` en `:active`,
  `transition: transform 120ms cubic-bezier(0.23, 1, 0.32, 1)`. Nunca `transition: all`.
- Hover solo dentro de `@media (hover: hover) and (pointer: fine)`.
- `@media (prefers-reduced-motion: reduce)` quita la transición.
- `touch-action: manipulation` y `-webkit-tap-highlight-color: transparent` en controles.

## Verificación obligatoria
- Actualiza `.codex-spec/qa/verify.cjs` a la nueva estructura **sin quitar ninguno de los 8 casos**
  (los valores esperados no cambian) y córrelo: `node .codex-spec/qa/verify.cjs`
  (Playwright preinstalado; `chromium.launch()` sin opciones; no ejecutes `playwright install`).
  Si Chromium no arranca en tu entorno, dilo; Claude lo correrá.
- Capturas en `.codex-spec/qa/`: 390 y 1280 px, claro y oscuro, **más** `se-scored-1280.png` y
  `se-scored-390.png` mostrando Semejanzas a los 9 años con el caso 1 calificado (créditos + discontinuación visibles).
- Cero errores de consola; sin scroll horizontal de página.
- No hagas commit ni push. Resume cambios y resultados.
