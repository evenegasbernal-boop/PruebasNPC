# Encargo: protocolo de calificación WISC-IV dentro de la calculadora

Archivo a modificar (único entregable): `wisc_iv_calculadora_protocolo.html` (raíz del repo).
Es una sola página HTML autocontenida (CSS + JS vanilla en ES5, sin dependencias, sin build).
Interfaz y textos en **español**.

## Objetivo
La psicóloga califica la prueba reactivo por reactivo en pantalla (como en el Protocolo de registro
en papel) y la **puntuación natural (PN) total de cada subprueba se escribe sola** en la calculadora
que ya existe (inputs `#in-<CÓDIGO>`), que entonces calcula PE, índices, fortalezas/debilidades y gráfica
sin más intervención.

## Reglas de integración (no romper lo existente)
- No modifiques las tablas normativas (`AGES`, `CONV`, etc.) ni la lógica de cálculo existente.
- Para escribir una PN: `input.value = n; input.dispatchEvent(new Event("input", {bubbles:true}))`.
  Si la subprueba no tiene ningún reactivo calificado, deja el input vacío ("") y dispara el evento igual.
- Si la usuaria escribe a mano en `#in-X`, eso manda: marca la subprueba del protocolo como
  "PN manual" (aviso discreto + botón "Volver a usar protocolo"). No sobrescribas un valor manual.
- La PN escrita se limita al máximo que admite la tabla de la edad elegida (límite superior del rango
  de PE 19 en `DATA[code]`) y al máximo del protocolo.
- Respeta tokens de color y tipografía existentes (`--bg --surface --fg --muted --line --accent
  --accent-soft --crit --warn`, `--font-body`, `--font-data`), modo claro/oscuro ya definidos,
  ancho de teléfono sin scroll horizontal de página (tablas anchas dentro de contenedor con overflow-x).
- Sin red, sin librerías externas nuevas. Los datos del niño NUNCA van al hash de la URL.

## Estructura de la UI
1. **Ficha del niño** (arriba, antes de la calculadora): nombre, examinador, fecha de nacimiento,
   fecha de evaluación. Calcula edad cronológica años/meses/días con el método del protocolo
   (restar día, mes, año; si falta, pedir prestado 30 días al mes y 12 meses al año) y **selecciona
   automáticamente** el grupo de edad en `#ageSel` (dispara su evento `change`). Muestra la edad
   "X años Y meses Z días". Si la edad está fuera de 6:0–16:11, avisa y no cambies el selector.
2. **Protocolo** — una sección nueva con navegación por subprueba (pestañas/segmento con scroll
   horizontal en móvil, en el orden de aplicación 1–15). Cada pestaña muestra su código, nombre
   y la PN calculada. Panel de cada subprueba:
   - Cabecera: nombre, regla de inicio para la edad actual, regla de inversión, regla de
     discontinuación, límite de tiempo si aplica, PN total grande + máximo.
   - Filas de reactivos con botones segmentados de puntuación (p. ej. `0 1 2`), tamaño táctil ≥ 40px,
     teclado: teclas numéricas califican el reactivo enfocado y avanzan al siguiente.
     Botón pulsado de nuevo = borrar. Campo de texto opcional "respuesta" por reactivo (plegable/compacto).
   - Marca visual del **reactivo de inicio** según la edad.
   - Reactivos muestra (M, A, B, C) se muestran sin puntuación.
3. Mantén abajo todo lo actual de la calculadora.

## Lógica de calificación (en orden de aplicación)
- **Inicio** por edad (tabla abajo). Edad = años del grupo seleccionado.
- **Inversión** (cuando aplique a esa edad): si alguno de los dos primeros reactivos aplicados (desde el
  inicio) no tiene puntuación perfecta, se aplican los anteriores en orden inverso hasta lograr dos
  perfectos consecutivos. Implementación: muestra un aviso "Aplicar en orden inverso" y resalta los
  reactivos previos. **Crédito automático**: todos los reactivos anteriores al punto donde quedan dos
  perfectos consecutivos (o anteriores al inicio si los dos primeros fueron perfectos) reciben el
  puntaje máximo, mostrado como "crédito" (estilo distinto, no un clic). Si no se logran dos perfectos
  consecutivos y se llega al reactivo 1, no hay crédito.
- **Discontinuación**: detecta la regla (p. ej. 3 ceros consecutivos) en el orden de aplicación y
  muestra aviso "Discontinuar: se cumplió la regla en el reactivo N"; atenúa los reactivos siguientes
  pero sigue permitiendo calificarlos (no bloquees). Los reactivos posteriores no calificados cuentan 0.
- PN = suma de calificados + créditos. Recalcula en cada cambio (sin animaciones).

## Diseño / movimiento (guía Emil Kowalski)
- La calificación se hace cientos de veces: **sin animaciones** en la selección de puntajes, cambio de
  pestaña ni actualización de totales. Solo retroalimentación de presión: `transform: scale(0.97)` en
  `:active`, `transition: transform 120ms cubic-bezier(0.23,1,0.32,1)`. Nunca `transition: all`.
- Hover solo dentro de `@media (hover:hover) and (pointer:fine)`.
- `prefers-reduced-motion`: elimina la transición de transform.
- Estado seleccionado claro por color/peso (accent), no por movimiento. Números en `--font-data`
  con `font-variant-numeric: tabular-nums`.
- `touch-action: manipulation`, `-webkit-tap-highlight-color: transparent` en los botones.

## Persistencia
- Guarda borrador en `localStorage` (clave `wisc4-protocolo-v1`), todo envuelto en try/catch; la página
  debe funcionar sin él. Botón "Nuevo protocolo" (con confirmación) que limpia protocolo, ficha y PNs.
- Botón "Imprimir / PDF" opcional que use `window.print()` con estilos `@media print` legibles.

## Datos de cada subprueba (transcritos del Protocolo de registro; úsalos tal cual)

Formato: código · nombre · reactivos · puntajes · inicio · inversión · discontinuación · máx.

### 1. DC · Diseño con cubos (máx 68)
- Reactivos 1–14. Límites de tiempo: 1:30", 2:45", 3:45", 4:45", 5:45", 6–10:75", 11–14:120".
- Puntajes: 1–3 → 0/1/2 (2 = ensayo 1 correcto, 1 = ensayo 2 correcto); 4–8 → 0 o 4;
  9–14 → 0 o 4–7 con bonificación por tiempo.
- Campo "tiempo (s)" por reactivo 9–14: si se marca correcto y hay tiempo, calcula el puntaje:
  reactivos 9–10: 31–75→4, 21–30→5, 11–20→6, 1–10→7; reactivos 11–14: 71–120→4, 51–70→5, 31–50→6, 1–30→7.
  Tiempo mayor al límite → 0. Permite también elegir el puntaje directo.
- Inicio: 6–7 → 1; 8–16 → 3. Inversión 8–16 (puntaje 0 o 1 en cualquiera de los 2 primeros).
- Discontinuación: 3 ceros consecutivos.
- Puntaje de proceso **DCSB** (sin bonificación): 1–3 igual; 4–14 → 0 o 4 (máx 50). Mostrar.
- "Perfecto" para inversión: puntaje 2 en ítems 1–3.

### 2. SE · Semejanzas (máx 44)
- Muestra M (Rojo-Azul). Reactivos 1–23: 1 Leche-Agua, 2 Pluma-Lápiz, 3 Gato-Ratón, 4 Manzana-Plátano,
  5 Camisa-Zapato, 6 Invierno-Verano, 7 Mariposa-Abeja, 8 Madera-Ladrillos, 9 Enojo-Alegría,
  10 Poeta-Pintor, 11 Pintura-Estatua, 12 Montaña-Lago, 13 Hielo-Vapor, 14 Codo-Rodilla,
  15 Mueca-Sonrisa, 16 Inundación-Sequía, 17 Primero-Último, 18 Hule-Papel, 19 Permiso-Prohibición,
  20 Sal-Agua, 21 Venganza-Perdón, 22 Realidad-Fantasía, 23 Espacio-Tiempo.
- 1–2 → 0/1; 3–23 → 0/1/2. Inicio: 6–8 → M luego 1; 9–11 → M luego 3; 12–16 → M luego 5.
- Inversión 9–16. Discontinuación: 3 ceros consecutivos.

### 3. RD · Retención de dígitos (máx 32 = RDD 16 + RDI 16)
- Orden directo, reactivos 1–8, dos ensayos cada uno, 0/1 por ensayo; puntaje del reactivo = suma.
  Secuencias (ensayo 1 / ensayo 2):
  1: 2-9 / 4-6; 2: 3-8-6 / 6-1-2; 3: 3-4-1-7 / 6-1-5-8; 4: 5-2-1-8-6 / 8-4-2-3-9;
  5: 3-8-9-1-7-4 / 7-9-6-4-8-3; 6: 5-1-7-4-2-3-8 / 9-8-5-2-1-6-3;
  7: 1-8-4-5-9-7-6-3 / 2-9-7-6-3-1-5-4; 8: 5-3-8-7-1-2-4-6-9 / 4-2-6-9-1-7-8-3-5.
- Orden inverso: muestra M (8-2 / 5-6), reactivos 1–8:
  1: 2-1 / 1-3; 2: 3-5 / 6-4; 3: 2-5-9 / 5-7-4; 4: 8-4-9-3 / 7-2-9-6; 5: 4-1-3-5-7 / 9-7-8-5-2;
  6: 1-6-5-2-9-8 / 3-6-7-1-9-4; 7: 8-5-9-2-3-4-6 / 4-5-7-9-2-8-1; 8: 6-9-1-7-3-2-5-8 / 3-1-7-9-5-4-8-2.
- Inicio 6–16: directo 1; inverso M luego 1. Sin inversión.
- Discontinuación (en cada orden por separado): 0 en ambos ensayos de un reactivo.
- Procesos: RDD (suma directo), RDI (suma inverso), RDDL = nº de dígitos del último ensayo calificado
  con 1 en directo (máx 9), RDIL = ídem inverso (máx 8). Mostrar los cuatro. PN = RDD + RDI.

### 4. CD · Conceptos con dibujos (máx 28)
- Muestras A, B. Reactivos 1–28, 0/1.
- Inicio: 6–8 → A,B luego 1; 9–11 → A,B luego 5; 12–16 → A,B luego 7. Inversión 9–16 (0 en cualquiera de los 2 primeros).
- Discontinuación: 5 ceros consecutivos.

### 5. CL · Claves (límite 120")
- Forma A (6–7 años, máx 65) / Forma B (8–16, máx 119); elige la forma según la edad automáticamente.
- Entradas: nº de respuestas correctas y tiempo de terminación (s).
- Forma A con ejecución perfecta (59 correctas) y terminación antes del límite: PN por tiempo
  116–120→59, 111–115→60, 106–110→61, 101–105→62, 96–100→63, 86–95→64, ≤85→65.
- Forma B: PN = correctas.

### 6. VB · Vocabulario (máx 68)
- Reactivos con dibujos 1–4 (0/1): 1 Coche, 2 Flor, 3 Tren, 4 Cubeta.
- Verbales 5–36 (0/1/2): 5 Reloj, 6 Sombrilla, 7 Ladrón, 8 Vaca, 9 Sombrero, 10 Valiente, 11 Obedecer,
  12 Bicicleta, 13 Antiguo, 14 Abecedario, 15 Remedar, 16 Fábula, 17 Emigrar, 18 Isla, 19 Absorber,
  20 Salir, 21 Transparente, 22 Molestia, 23 Raramente, 24 Preciso, 25 Obligar, 26 Rivalidad,
  27 Disparate, 28 Previsión, 29 Aflicción, 30 Arduo, 31 Unánime, 32 Dilatorio, 33 Enmienda,
  34 Inminente, 35 Aberración, 36 Locuaz.
- Inicio: 6–8 → 5; 9–11 → 7; 12–16 → 9. Inversión 6–16 (0 o 1 en cualquiera de los 2 primeros).
- Discontinuación: 3 ceros consecutivos.

### 7. NL · Sucesión de números y letras (máx 30)
- Verificación de aptitudes (solo 6–7): "Enumeración: cuenta hasta tres" S/N, "Abecedario: dice hasta la C" S/N.
  Si alguno es N → aviso de discontinuar.
- Muestra M (2 ensayos). Reactivos 1–10 con 3 ensayos cada uno, 0/1 por ensayo; puntaje del reactivo 0–3.
  Ensayos (estímulo → respuesta correcta):
  1: A-3→3-A | B-1→1-B | 2-C→2-C ; 2: C-4→4-C | 5-E→5-E | D-3→3-D ;
  3: B-1-2→1-2-B | 1-3-C→1-3-C | 2-A-3→2-3-A ; 4: D-2-9→2-9-D | R-5-B→5-B-R | H-9-K→9-H-K ;
  5: 3-E-2→2-3-E | 9-J-4→4-9-J | B-5-F→5-B-F ;
  6: 1-C-3-J→1-3-C-J | 5-A-2-B→2-5-A-B | D-8-M-1→1-8-D-M ;
  7: 1-B-3-G-7→1-3-7-B-G | 9-V-1-T-7→1-7-9-T-V | P-3-J-1-M→1-3-J-M-P ;
  8: 1-D-4-E-9-G→1-4-9-D-E-G | H-3-B-4-F-8→3-4-8-B-F-H | 7-Q-6-M-3-Z→3-6-7-M-Q-Z ;
  9: S-3-K-4-Y-1-G→1-3-4-G-K-S-Y | 7-S-9-K-1-T-6→1-6-7-9-K-S-T | L-2-J-6-Q-3-G→2-3-6-G-J-L-Q ;
  10: 4-B-8-R-1-M-7-H→1-4-7-8-B-H-M-R | J-2-U-8-A-5-C-4→2-4-5-8-A-C-J-U | 6-L-1-Z-5-H-2-W→1-2-5-6-H-L-W-Z.
- Inicio: 6–7 → verificación, M, 1; 8–16 → M, 1. Sin inversión.
- Discontinuación: 0 en los tres ensayos de un reactivo.

### 8. MT · Matrices (máx 35)
- Muestras A–C. Reactivos 1–35, 0/1.
- Inicio: 6–8 → A–C luego 4; 9–11 → A–C luego 7; 12–16 → A–C luego 11. Inversión 6–16 (0 en cualquiera de los 2 primeros).
- Discontinuación: 4 ceros consecutivos **o** 4 ceros en 5 reactivos consecutivos.

### 9. CM · Comprensión (máx 42)
- Reactivos 1–21 (0/1/2): 1 Dientes, 2 Verduras, 3 Cinturones de seguridad, 4 Policías, 5 Cartera, 6 Humo,
  7 Pelear, 8 Bibliotecas, 9 Inspeccionar, 10 Ejercicio, 11 Disculparse, 12 Luces, 13 Derechos de autor,
  14 Promesa, 15 Médicos, 16 Periódico, 17 Libertad de expresión, 18 Propietario, 19 Estampillas,
  20 Comunicación, 21 Ciencia y tecnología.
- Inicio: 6–8 → 1; 9–11 → 3; 12–16 → 5. Inversión 9–16 (0 o 1 en cualquiera de los 2 primeros).
- Discontinuación: 3 ceros consecutivos.

### 10. BS · Búsqueda de símbolos (límite 120")
- Forma A (6–7) / B (8–16) automática por edad. Entradas: tiempo, correctas, incorrectas.
  PN = correctas − incorrectas; si < 0 → 0. Máximo: usa el de la tabla normativa de la edad.

### 11. FI · Figuras incompletas (suplementaria; máx 38)
- Muestra M (Lápiz). Reactivos 1–38 (0/1): 1 Zorro, 2 Chaqueta, 3 Gato, 4 Espejo, 5 Hoja, 6 Campana, 7 Mano,
  8 Salto, 9 Escalera, 10 Cara de mujer, 11 Cinturón, 12 Hombre, 13 Mueble, 14 Puerta, 15 Tijeras, 16 Reloj,
  17 Foco, 18 Silbato, 19 Bicicletas, 20 Cerdo, 21 Dado, 22 Pelota, 23 Banda, 24 Bicicleta, 25 Naranja,
  26 Perfil, 27 Árbol, 28 Puente, 29 Sombrilla, 30 Supermercado, 31 Tina, 32 Enrejado, 33 Termómetro,
  34 Pez, 35 Casa, 36 Agua, 37 Familia, 38 Zapato. Límite 20" por reactivo.
- Inicio: 6–8 → M luego 1; 9–11 → M luego 5; 12–16 → M luego 10. Inversión 9–16.
- Discontinuación: 6 ceros consecutivos.

### 12. RG · Registros (suplementaria; máx 136)
- Reactivo 1 Aleatorio y 2 Estructurado, límite 45" cada uno. Entradas por reactivo: tiempo, correctas, incorrectas.
  Diferencia = correctas − incorrectas (si < 0 → 0). Si terminó antes de 45" **y** diferencia ≥ 60,
  bonificación: 45→0, 40–44→1, 35–39→2, 30–34→3, 0–29→4. Puntaje del reactivo = diferencia + bonificación (máx 68).
- Procesos: RA = puntaje reactivo 1, RE = puntaje reactivo 2. PN = RA + RE.

### 13. IN · Información (suplementaria; máx 33)
- Reactivos 1–33 (0/1): 1 Pie, 2 Nariz, 3 Comida, 4 Orejas, 5 Años, 6 Patas, 7 Jueves, 8 Monedas, 9 Marzo,
  10 Hierve, 11 Semana, 12 Año, 13 Colón, 14 Estaciones, 15 Docena, 16 Estómago, 17 Mes, 18 Fósil, 19 Ozono,
  20 Oxígeno, 21 Jeroglíficos, 22 Población, 23 Grecia, 24 Oxidación, 25 Hojas, 26 Darwin, 27 Diamantes,
  28 Confucio, 29 Solsticio, 30 Barómetro, 31 Fisión, 32 Nueva York, 33 Resina natural.
- Inicio: 6–8 → 5; 9–11 → 10; 12–16 → 12. Inversión 6–16. Discontinuación: 5 ceros consecutivos.

### 14. AR · Aritmética (suplementaria; máx 34; límite 30" por reactivo)
- Reactivos 1–34 (0/1), con nombre y respuesta correcta (mostrar como referencia):
  1 Pájaros "1, 2, 3"; 2 Pollitos "1, 2, 3, 4, 5"; 3 Árboles "1, 2,… 10"; 4 Mariposas 9; 5 Nueces 2; 6 Libros 4;
  7 Crayolas 5; 8 Galletas 3; 9 Pesos 6; 10 Pedazos 2; 11 Caramelos 7; 12 Lápices 6; 13 Bicicletas 15;
  14 Pelotas 14; 15 Calcomanías 25; 16 Vacas 5; 17 Globos 7; 18 Manzana 9; 19 Plumas 20; 20 Puntos 32;
  21 Premios 24; 22 Karate 19; 23 Cambio 7; 24 Observación 6; 25 Dinero 8.50; 26 Clases 20; 27 Revistas 3;
  28 Manejo 60; 29 Carpeta 30; 30 Temperatura 3; 31 Juego 34; 32 Lavado de autos 48; 33 Vuelo 2:00; 34 Trabajo 40.
- Inicio: 6–7 → 3; 8–9 → 9; 10–16 → 12. Inversión 6–16. Discontinuación: 4 ceros consecutivos.

### 15. PC · Palabras en contexto (Pistas) (suplementaria; máx 24)
- Muestras A, B. Reactivos 1–24 (0/1). Para cada reactivo se dan pistas sucesivas; basta con 0/1 por reactivo
  (opcional: indicar en qué pista acertó).
- Inicio: 6–9 → A,B luego 1; 10–16 → A,B luego 5. Inversión 10–16. Discontinuación: 5 ceros consecutivos.

## Verificación obligatoria antes de terminar
- Prueba con Playwright headless (ya instalado: `require('playwright')`, `chromium.launch()`), guardando
  scripts y capturas en `.codex-spec/qa/` (no en la raíz):
  1. Edad 9 años: en SE marcar 3=2, 4=2, 5=2, 6=1, 7=0, 8=0, 9=0. Créditos ítems 1–2 = 1+1.
     PN esperado = 2 + (2+2+2+1) = 9. Verifica que `#in-SE` = 9 y que aparece el aviso de discontinuación en el ítem 9.
  2. Inversión: edad 12, VB inicio 9: 9=1 → aviso de inversión; 8=2, 7=2 → crédito 1–6 (4×1 + 2×2 = 8).
  3. RD: directo 1..3 con (1,1),(1,0),(0,0) → RDD 3, discontinúa; RDDL = 3 (ítem 2 ensayo 1 de 3 dígitos).
  4. DC con tiempo: ítem 9 correcto en 15 s → 6.
  5. RG: 50 s irrelevante; 40 s con dif 62 → 62+1 = 63.
  6. Fecha nacimiento 2015-03-20, evaluación 2026-12-02 → 11 años 8 meses 12 días → grupo 11:8-11:11.
  7. Escribir a mano en `#in-CM` muestra "PN manual" y el protocolo no lo pisa.
  8. Captura a 390px y 1280px de ancho, claro y oscuro; sin scroll horizontal de la página.
- Revisa la consola del navegador: cero errores.
- Al terminar, resume: qué cambiaste, resultados de cada prueba, y cualquier supuesto.
- No hagas commit ni push; yo (Claude) revisaré y haré commit.
