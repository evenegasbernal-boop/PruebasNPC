---
name: analisis-aprendizaje-palabras
description: Análisis real y completo de un reporte de Aprendizaje de Palabras (Batería Neuropsicológica en Español, Artiola i Fortuny 1999, adaptación del CVLT) con normas NEURONORMA. Verifica y recalcula cada puntuación, calcula los índices de proceso (curva, interferencia, retención, claves, reconocimiento, sesgo de respuesta, agrupamiento semántico, posición serial, errores), audita el análisis de IA que traiga el reporte y redacta la interpretación clínica para el informe. Úsala cuando pidan analizar, interpretar, revisar o verificar un reporte, avance (.json), .docx, PDF o foto de la calculadora de Aprendizaje de Palabras / curva de aprendizaje verbal BNE.
---

# Análisis real y completo: Aprendizaje de Palabras (BNE · NEURONORMA)

"Real" significa: **cada número del análisis sale del dato bruto recalculado, nunca de lo que el reporte dice ni de la memoria del modelo**. "Completo" significa: se analizan todos los procesos de memoria que la prueba permite evaluar, no solo la curva.

## Paso 1. Conseguir los datos brutos

Por orden de preferencia:

1. **Avance `.json` de la calculadora** (botón "Descargar avance"). Es la mejor fuente: trae el orden de recuerdo palabra a palabra, los ítems de reconocimiento y la categoría de cada distractor. Úsalo tal cual.
2. **`.docx` exportado, PDF, impresión o foto**. Transcribe los datos a un `datos.json` con el esquema de `references/esquema_datos_manual.md`. Transcribe también, en `reportado`, las puntuaciones directas y percentiles que muestra el reporte: el script los compara con lo recalculado.
   - `.docx`: `pandoc reporte.docx -t plain` o `python-docx` para leer las tablas.
   - Si un dato no se lee con certeza, déjalo fuera y dilo; no lo rellenes.
3. Solo puntuaciones sueltas (sin secuencias ni ítems): el análisis será parcial. Dilo explícitamente al principio y omite las secciones que no se pueden calcular.

Si falta edad o escolaridad, pregúntalas: sin ellas no hay grupo normativo ni control de escolaridad.

No hace falta (ni conviene) usar nombre, apellidos ni expediente del paciente para el análisis.

## Paso 2. Recalcular y verificar con el script

```bash
python3 scripts/analizar_reporte.py ENTRADA.json
```

(ruta relativa a la carpeta de esta skill). Imprime un resumen y guarda `ENTRADA_analisis.json` con todo. Replica exactamente la lógica de la calculadora (percentiles, clasificación, escalar, T, curva P50) y añade los índices que la calculadora no calcula. No uses red.

Lee **siempre primero** la sección `VERIFICACIÓN Y AVISOS`. Los avisos típicos y qué hacer:

| Aviso | Consecuencia |
|---|---|
| "Sí" a distractores sin categoría | La calculadora infla LisDis. Usa la discriminación real del script y dilo en el informe. |
| Grupo normativo no corresponde a la edad | Los percentiles del reporte son incorrectos; usa los recalculados. |
| Discrepancias con el reporte | Señálalas una a una antes de interpretar. |
| Escolaridad a > 1 DE de la media del grupo | Matiza todas las clasificaciones (ver criterios). |
| Claves < libre, reconocimiento < recuerdo libre | Patrón atípico: revisar captura antes de interpretarlo como hallazgo. |
| Curva esperada ≠ P50 | La curva "esperada" la estimó la IA de la calculadora; no es dato normativo. Compara con P50. |

## Paso 3. Interpretar proceso por proceso

Lee `references/criterios_interpretacion.md` y recorre **todas** estas dimensiones, con el dato que la sostiene:

1. Validez y contexto normativo (grupo, n, escolaridad, edad ≥ 76, datos faltantes).
2. Span inicial / atención auditivo-verbal (Ens 1, Lista B).
3. Adquisición: curva, pendiente, ganancia E5−E1, LisApr, caídas entre ensayos, consistencia palabra a palabra.
4. Estrategia de organización: agrupamiento semántico vs serial por ensayo, categorías recuperadas, recuerdo por categoría.
5. Posición serial: primacía/recencia (Ensayo 1 y promedio).
6. Interferencia proactiva (B vs E1) y retroactiva (RCPLib vs E5).
7. Retención/consolidación: RLPLib vs RCPLib y vs E5, palabras perdidas y recuperadas.
8. Recuperación: beneficio de claves a corto y largo plazo.
9. Reconocimiento: aciertos, discriminación real, d', criterio c, tipo de falsos positivos.
10. Errores: perseveraciones e intrusiones (cuántas, cuándo, de qué tipo).
11. Perfil integrado: codificación vs almacenamiento vs recuperación, apoyado en la convergencia de 2 o más índices. Sin diagnóstico.

Regla de oro: **un índice descriptivo sin normas (d', agrupamiento, % retención, beneficio de claves) nunca se clasifica como "inferior" o "normal"**; se describe y se pone en relación con las puntuaciones normadas.

## Paso 4. Auditar el análisis de IA que traiga el reporte

Si el reporte trae texto de "Análisis de la curva" (generado con Gemini/ChatGPT en la calculadora), divídelo en afirmaciones y contrasta cada una con el resultado del script. Clasifica cada afirmación: ✅ correcta · ⚠️ imprecisa o exagerada · ❌ falsa o sin dato que la sostenga. Busca especialmente: percentiles mal citados, "interferencia" o "olvido" afirmados sin calcular la diferencia, conclusiones de "déficit de recuperación" sin comparar reconocimiento, y omisiones de procesos.

## Paso 5. Entregar

Estructura de la respuesta (en el chat, salvo que pidan documento; si piden Word, usa la skill docx con este mismo contenido):

1. **Verificación de datos**: incidencias encontradas, o "sin incidencias" (1 línea si no hay).
2. **Tabla de puntuaciones recalculadas**: PD, percentil, clasificación, escalar, T, P50 del grupo.
3. **Índices de proceso**: tabla compacta con el valor y una lectura de una línea.
4. **Interpretación por procesos**: un párrafo breve por dimensión del paso 3, cada afirmación con su dato entre paréntesis.
5. **Perfil integrado** y alternativas que no se pueden descartar (fatiga, ansiedad, escolaridad, lengua, déficit atencional, esfuerzo).
6. **Auditoría del análisis previo** (si existe): tabla afirmación / veredicto / dato real.
7. **Texto para el informe**: 1-3 párrafos de prosa clínica listos para pegar (reglas de estilo en `references/criterios_interpretacion.md`, sección "Redacción").
8. **Limitaciones**: lo que los datos no permiten afirmar.

Antes de entregar, comprueba: cada cifra del texto aparece en la salida del script; ningún índice sin normas está clasificado; no hay diagnóstico; el texto para informe no menciona IA ni el método.
