# Esquema de `datos.json` (transcripción manual desde .docx, PDF o foto)

Usar cuando no se dispone del avance `.json` de la calculadora. Todos los campos son opcionales salvo `paciente.edad`; cuanto más se transcriba, más completo es el análisis. No inventar datos ilegibles: omitir el campo y decirlo.

```json
{
  "paciente": {"edad": 58, "sexo": "Mujer", "escolaridad": 8, "grupo": "G6"},

  "secuencias_A": [
    ["Abuelo", "Primo", "Ojo", "Jirafa", "Cama"],
    ["..."], ["..."], ["..."], ["..."]
  ],
  "ensayos_A": [5, 7, 9, 11, 12],

  "perseveraciones_A": [0, 0, 0, 1, 0],
  "intrusiones_A":     [0, 0, 2, 0, 0],

  "listaB": ["Piano", "Cabeza", "Violín", "Oso"],
  "perseveraciones_B": 0, "intrusiones_B": 0,

  "RCPL": ["Jirafa", "Hipopótamo"],
  "RCPP": ["Jirafa", "Hipopótamo", "Cama"],
  "RLPL": 6,
  "RLPP": 9,
  "perseveraciones_recuerdo": {"RCPL": 0, "RCPP": 0, "RLPL": 0, "RLPP": 0},
  "intrusiones_recuerdo":     {"RCPL": 0, "RCPP": 0, "RLPL": 1, "RLPP": 0},

  "reconocimiento": {
    "si": [1, 6, 7, 10, 11, 13, 15, 17, 20, 22, 23, 25, 28, 30, 31, 34, 35, 36],
    "categorias": {"36": "ListaB-comun"}
  },

  "curva_esperada": [6.5, 9.4, 11.2, 12.4, 13, 6, 12, 13, 13, 13.5],
  "modo_serial": "1",
  "analisis_previo": "Texto del recuadro 'Análisis de la curva', si lo hay",

  "reportado": {
    "directas":    {"Lis1": 5, "LisE5": 12, "LisApr": 44, "LisDis": 88.6},
    "percentiles": {"Lis1": "P30", "LisDis": "P≤10"}
  }
}
```

## Reglas

- **Lista A**: si el reporte muestra el número de orden por palabra y ensayo, escribir `secuencias_A` (palabras ordenadas por ese número). Si solo hay totales, usar `ensayos_A` y el análisis omitirá agrupamiento, posición serial y consistencia.
- **Lista B, RCPL, RCPP, RLPL, RLPP**: lista de palabras (preferible) o número de correctas.
- **Reconocimiento**: `si` = números de ítem (1-44) marcados "Sí". `categorias` solo hace falta para los ítems sin categoría por defecto (32, 33, 36, 37, 38, 40, 41, 43, 44), copiando la que figure en el reporte. Si solo se conocen totales, usar en su lugar `{"aciertos": 14, "falsos_positivos": 3, "fp_por_categoria": {...}}`.
- Valores de categoría válidos: `Diana`, `ListaB-comun`, `ListaB-otra`, `Prototipo`, `Fonetica`, `SinRelacion`.
- `grupo`: el que aparece en el reporte (G1-G8). El script avisa si no corresponde a la edad.
- `modo_serial`: `"1"` (Ensayo 1) o `"avg"` (promedio de 5 ensayos), según el reporte.

## Ítems de reconocimiento (referencia)

1 Primo (D) · 2 Oreja · 3 Violín · 4 Jabón · 5 Lombriz · 6 Padre · 7 Armario (D) · 8 Árbol · 9 Primor · 10 Ojo (D) · 11 Jirafa (D) · 12 Abrigo · 13 Elefante · 14 Coma · 15 Abuelo (D) · 16 Libro · 17 Hipopótamo (D) · 18 Película · 19 Ajo · 20 Pierna (D) · 21 Cuchara · 22 Brazo · 23 Sillón (D) · 24 Tambor · 25 Madre (D) · 26 Cantera · 27 Pie · 28 Cebra (D) · 29 Aspirina · 30 Mano (D) · 31 Cama (D) · 32 Tigre · 33 Hipódromo · 34 Tío (D) · 35 Pantera (D) · 36 Oso · 37 Piedra · 38 Pimienta · 39 Nariz (D) · 40 Camisa · 41 Mesa · 42 Sofá (D) · 43 Lío · 44 Serrucho. (D = diana de Lista A)
