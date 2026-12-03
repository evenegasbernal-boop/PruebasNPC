# Encargo 6: rediseño de Resultados + fortalezas y debilidades visual

Archivo: `wisc_iv_calculadora_protocolo.html`. Un solo HTML, ES5, sin librerías ni red.
La usuaria dice que la sección de resultados (la calculadora original, debajo del protocolo) "está bien fea"
y quiere las fortalezas y debilidades **como las imágenes de referencia** (barras divergentes).
Referencia visual: `.codex-spec/ref/sw-indices.png` y `.codex-spec/ref/sw-subpruebas.png` (son del WISC-V; aquí es WISC-IV).

**No cambies ningún cálculo**: tablas A-1, CONV, B5, `lookup`, `renderSW` (su lógica de media, diferencia,
valor crítico, F/D y tasa base), índices, percentiles, IC. Si reescribes el HTML de resultados, conserva o
adapta todos los IDs que usa el JS (`#in-XX`, `#pe-XX`, `#msg-XX`, tiles de índices, `#swAll`, `#swVp`, `#swSig`,
`#chTitle`, `#chCI`, botones de descarga, `#ref`, etc.) para que protocolo, autoguardado, JSON, Word y PDF sigan funcionando.

## 1. Fortalezas y debilidades · subpruebas (lo principal)
Componente HTML/CSS (no canvas) que reemplaza visualmente a la tabla actual (la tabla B-5 queda en un
`<details>` "Ver tabla B-5"). Datos = exactamente los de `renderSW` (guárdalos en `swLast` o similar).
- Encabezado: título "Fortalezas y debilidades · subpruebas"; controles existentes como segmentados:
  Base [Media general | Media CV y RP] y Significación [.05 | .15].
- Fila superior del gráfico: "◀ Más bajo que su promedio" (color debilidad) a la izquierda del eje y
  "Más alto que su promedio ▶" (color fortaleza) a la derecha; en el eje central una píldora oscura
  "Su promedio · 9.1" (fondo `--fg`, texto `--surface`).
- Una fila por subprueba con PE y media disponibles, **ordenadas de mayor a menor diferencia**:
  - Columna 1: insignia "▲ Fortaleza" / "● Esperado" / "▼ Debilidad" (F / no significativa / D según `renderSW`).
  - Columna 2: nombre (15–16px, 600) y debajo "SE · PE 13" (`--muted`).
  - Columna 3: carril con línea fina de fondo y eje vertical central continuo de arriba abajo; barra con extremos
    redondeados desde el eje hacia la derecha (positiva) o izquierda (negativa), largo proporcional a la diferencia;
    escala simétrica `±max(4, ceil(max|dif|))`. Etiqueta del valor ("+3.2", "−1.8", signo menos real U+2212)
    al final de la barra, fuera de ella. Barras F en color fortaleza, D en color debilidad, no significativas en gris neutro.
  - Columna 4 (derecha, alineada a la derecha): si significativa → "Diferencia significativa (.05)" en negrita y debajo
    la tasa base en lenguaje llano: "Poco frecuente: ≤10% de los niños" (≤1/2/5/10% = "Poco frecuente";
    ≤25% = "Algo frecuente"; >25% = "Frecuente"). Si no → "Dentro de lo esperado" en `--muted`.
  - Fondo de fila tenue para F (`--strength-soft`) y D (`--weak-soft`), radio 10px; Esperado sin fondo.
- Si faltan subpruebas para la media: estado vacío claro ("Faltan CL y BS para calcular la media") en vez del gráfico.
- Móvil (<720px): cada fila se apila: [insignia + nombre] arriba, barra a ancho completo, texto de significancia abajo.
  Sin scroll horizontal.
- Tokens nuevos (claro y oscuro, también bajo `:root[data-theme=dark]`):
  `--strength` (verde azulado, p. ej. #2b7463 / oscuro #6cc4ae), `--strength-soft`, `--weak` (terracota, p. ej. #b85c45 / oscuro #f0927c), `--weak-soft`, `--neutral-bar` (#dcdad5 / oscuro #3a4a4e).
- El botón existente "Descargar PNG" de fortalezas y debilidades debe dibujar este mismo diseño en canvas
  (alta resolución, fondo blanco) — reescribe la función de dibujo del canvas, no la lógica.

## 2. Perfil de índices (descriptivo)
Mismo componente visual para ICV, IRP, IMT, IVP: diferencia de cada puntuación compuesta respecto a la media
de los cuatro índices ("Su promedio · 98.5"), ordenado de mayor a menor. **Sin insignias de fortaleza/debilidad
ni significancia**: el WISC-IV no publica valores críticos de índice vs. media. Barras en gris neutro con la
etiqueta del valor; columna derecha: "ICV · 93 · Medio". Nota al pie en `--muted`: "Descriptivo. Para comparar
pares de índices use los cuadros B-1 a B-4 del manual." Solo aparece cuando los 4 índices están disponibles.
Título "Perfil de índices".

## 3. Rediseño del resto de Resultados (principios de Apple: jerarquía, simplicidad, oficio)
- **Resumen de índices arriba**: tarjeta destacada CIT (número grande 44–56px, `--font-data`, `letter-spacing:-0.02em`,
  `line-height:1.05`), con percentil, IC (nivel elegido) y clasificación; a su lado ICV, IRP, IMT, IVP en tarjetas
  iguales más pequeñas (número 32px). Estados vacíos/parciales en `--muted` ("Faltan 2 de 3 subpruebas").
  Selector de IC 90/95 como segmentado discreto en la cabecera.
- **Puntuaciones escalares**: reemplaza la rejilla de 15 tarjetas con fondos rojos/naranjas por una lista agrupada
  por índice (ICV, IRP, IMT, IVP; suplementarias entre paréntesis y en `--muted`). Fila: código, nombre, campo PN
  (el mismo `#in-XX`, compacto), PE grande en `--font-data`, y una mini escala 1–19 de puntos donde solo el punto de
  la PE está marcado. El color de banda (crit/warn/avg/high) solo en el número/punto, **nunca** como fondo de toda la tarjeta.
  Mensajes (`#msg-XX`) en línea pequeña.
- Gráfica de puntuaciones compuestas (canvas existente): mantenla; ajusta solo márgenes/contenedor al nuevo estilo.
- Tabla de referencia y notas técnicas: dentro de `<details>` al final.
- Superficies: `--surface` con radio 14px, borde 1px `--line`, sin sombras pesadas; espaciado generoso y consistente
  (8/12/16/24/32). Títulos de sección 20px/600 con `letter-spacing:-0.01em`.
- Movimiento: **ninguna animación** al actualizar datos (cambian en cada tecla). Solo press-feedback
  `scale(0.97)` 120ms `cubic-bezier(0.23,1,0.32,1)` en botones; hover dentro de `(hover:hover) and (pointer:fine)`;
  `prefers-reduced-motion` lo quita.

## 4. Informes
- Word (.docx) y PDF: añade "Fortalezas y debilidades · subpruebas" como imagen PNG (el mismo dibujo de canvas del punto 1)
  antes de la tabla B-5 existente, y "Perfil de índices" (PNG) si hay 4 índices. Mantén las tablas.

## Verificación (Playwright; si Chromium no arranca dilo, Claude lo corre)
- Mantén los casos 1–14 de `.codex-spec/qa/verify.cjs` (ajusta selectores si cambió el DOM, nunca los valores esperados).
- Caso 15: edad 11:8, PN DC=30 SE=20 RD=16 CD=15 CL=50 VB=30 NL=17 MT=20 CM=22 BS=25 → el gráfico de subpruebas
  muestra 10 filas ordenadas por diferencia descendente, media "9.1", cada fila con la misma F/D/esperado y diferencia
  que la tabla B-5; cambiar significación a .15 actualiza; el perfil de índices aparece con 4 filas y sin insignias.
- Caso 16: con DC alto (p. ej. PN 60) aparece al menos una "Fortaleza" con texto de tasa base.
- Capturas: `qa/sw-1280-light.png`, `qa/sw-1280-dark.png`, `qa/sw-390.png`, `qa/resultados-1280.png`, y extrae del
  .docx exportado la imagen de fortalezas (`qa/sw-docx.png`).
- 0 errores de consola, sin scroll horizontal. No commit ni push. Resume cambios y resultados.
