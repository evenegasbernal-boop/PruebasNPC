const LEVELS = ["sin","inferior","minimo","medio","maximo"];
const LEVEL_LABEL = {sin:"Sin dato", inferior:"Inferior", minimo:"Mínimo", medio:"Medio", maximo:"Máximo"};
const LEVEL_WIDTH = {sin:"0%", inferior:"9%", minimo:"22%", medio:"58%", maximo:"96%"};
const KEY = "tbr_perfil_unificado_v1";

/* ---------- BAREMOS ----------
   Formato de cada subprueba: Nombre:t_min:t_medio:t_max
   t_min   = PD donde entra a la columna Mínimo (frontera Inferior → Mínimo)
   t_medio = PD donde entra a la columna Medio  (frontera Mínimo → Medio)
   t_max   = PD donde entra a la columna Máximo (frontera Medio → Máximo)
   Origen de cada tabla:
   - 20-49 Alta: archivo "2049_escalta".
   - 50-70 Baja: archivos "escbaja_1" y "calculadora" (idénticos). >70 Baja usa exactamente los mismos cortes
     (así venían en el archivo "escbaja_70"); si el baremo >70 tiene cortes distintos, reemplaza solo BAREMOS["70"].baja.
   - 50-70 Alta: hoja "Villa (1999)"; >70 Alta usa los mismos cortes del baremo 50-70.
   - 50-70 Media: archivo "tbapfl3_50_70_a_os_E_Media" (Villa, 1999). El "1" impreso en la columna Medio de Denominación imágenes
     es una errata de origen y se ignoró; en Praxis const. copia T. la columna Máximo imprime "34 35 32 36" (el 32 está fuera de orden) y se tomó 34.
   - 20-49 Baja y 20-49 Media: no se cargaron (no venía en ninguno de los archivos). */
const S_20_49_ALTA = [
  ["Lenguaje Espontáneo y Orientación", "Fluencia y gramática:10:10:10|Contenido informativo:10:10:10|Orientación persona:7:7:7|Orientación lugar:5:5:5|Orientación tiempo:22:23:23"],
  ["Atención", "Dígitos directos:4:5:6|Series orden directo:3:3:3|Series orden directo T.:5:6:6"],
  ["Funciones Ejecutivas", "Dígitos inversos:3:4:5|Series inversas:3:3:3|Series inversas T.:5:6:6|Evoc. categ. animales 1 min:15:20:25|Secuencia de posturas derecha:8:8:8|Secuencia de posturas izquierda:7:8:8|Semejanzas-abstracción:5:8:12"],
  ["Repetición", "Repetición de logatomos:7:8:8|Repetición palabras:10:10:10"],
  ["Lenguaje Expresivo", "Denominación imágenes:13:14:14|Denominación imágenes T.:39:42:42|Respuesta denominando:6:6:6|Respuesta denominando T.:18:18:18"],
  ["Lenguaje Comprensivo", "Comp. realización órdenes:16:16:16|Material verbal complejo:7:9:9|Material verbal complejo T.:22:24:27"],
  ["Lectura", "Lectura logatomos:6:6:6|Lectura logatomos T.:18:18:18|Lectura texto:55:56:56|Comp. logatomos:6:6:6|Comp. logatomos T.:18:18:18|Comp. frases y textos:7:8:8|Comp. frases y textos T.:20:24:24"],
  ["Escritura", "Mecánica de la escritura:5:5:5|Dictado logatomos:6:6:6|Dictado logatomos T.:15:18:18|Denominación escrita:6:6:6|Denominación escrita T.:18:18:18"],
  ["Praxis Ideomotora", "Gesto simbólico orden derecha:10:10:10|Gesto simbólico orden izquierda:10:10:10|Gesto simbólico imitac. derecha:10:10:10|Gesto simbólico imitac. izquierda:10:10:10|Imitación posturas bilat.:8:8:8"],
  ["Memoria", "Memoria textos:11:15:19|Memoria textos preg.:15:18:21|Memoria textos diferida:11:15:19|Memoria textos dif. preg.:15:18:21|Memoria vis. reproducción:10:14:16"],
  ["Cálculo", "Problemas aritméticos:5:8:10|Problemas aritméticos T.:9:14:20"],
  ["Visuoespacial", "Clave de números:21:31:43|Cubos:5:6:6|Cubos T.:10:14:16|Praxis const. copia:13:16:18|Praxis const. copia T.:30:36:36|Imágenes superpuestas:19:20:20|Imág. superpuestas T.:31:35:35"]
];

const S_50_70_BAJA = [
  ["Lenguaje Espontáneo y Orientación", "Fluencia y gramática:10:10:10|Contenido informativo:10:10:10|Orientación persona:6:7:7|Orientación lugar:4:5:5|Orientación tiempo:22:23:23"],
  ["Atención", "Dígitos directos:3:4:5|Series orden directo:3:3:3|Series orden directo T.:3:6:6"],
  ["Funciones Ejecutivas", "Dígitos inversos:2:3:3|Series inversas:2:3:3|Series inversas T.:3:4:6|Evoc. categ. animales 1 min:7:13:17|Secuencia de posturas derecha:3:6:8|Secuencia de posturas izquierda:3:6:7|Semejanzas-abstracción:2:4:7"],
  ["Repetición", "Repetición de logatomos:5:7:8|Repetición palabras:10:10:10"],
  ["Lenguaje Expresivo", "Denominación imágenes:11:13:14|Denominación imágenes T.:30:37:42|Respuesta denominando:6:6:6|Respuesta denominando T.:18:18:18"],
  ["Lenguaje Comprensivo", "Comp. realización órdenes:12:15:16|Material verbal complejo:5:7:8|Material verbal complejo T.:15:20:24"],
  ["Lectura", "Lectura logatomos:5:6:6|Lectura logatomos T.:12:18:18|Lectura texto:51:56:56|Comp. logatomos:4:6:6|Comp. logatomos T.:11:15:18|Comp. frases y textos:5:6:8|Comp. frases y textos T.:6:14:19"],
  ["Escritura", "Mecánica de la escritura:5:5:5|Dictado logatomos:4:6:6|Dictado logatomos T.:7:12:15|Denominación escrita:6:6:6|Denominación escrita T.:10:15:18"],
  ["Praxis Ideomotora", "Gesto simbólico orden derecha:8:10:10|Gesto simbólico orden izquierda:8:10:10|Gesto simbólico imitac. derecha:10:10:10|Gesto simbólico imitac. izquierda:10:10:10|Imitación posturas bilat.:6:8:8"],
  ["Memoria", "Memoria textos:5:9:13|Memoria textos preg.:8:13:17|Memoria textos diferida:5:8:13|Memoria textos dif. preg.:8:12:17|Memoria vis. reproducción:4:6:11"],
  ["Cálculo", "Problemas aritméticos:1:3:4|Problemas aritméticos T.:2:6:11"],
  ["Visuoespacial", "Clave de números:3:8:16|Cubos:2:3:5|Cubos T.:3:5:9|Praxis const. copia:8:10:14|Praxis const. copia T.:13:21:27|Imágenes superpuestas:14:17:20|Imág. superpuestas T.:20:26:32"]
];

const S_50_70_ALTA = [
  ["Lenguaje Espontáneo y Orientación", "Fluencia y gramática:10:10:10|Contenido informativo:10:10:10|Orientación persona:7:7:7|Orientación lugar:5:5:5|Orientación tiempo:22:23:23"],
  ["Atención", "Dígitos directos:4:5:6|Series orden directo:3:3:3|Series orden directo T.:4:6:6"],
  ["Funciones Ejecutivas", "Dígitos inversos:2:3:4|Series inversas:2:3:3|Series inversas T.:3:5:6|Evoc. categ. animales 1 min:10:21:27|Secuencia de posturas derecha:6:8:8|Secuencia de posturas izquierda:6:8:8|Semejanzas-abstracción:6:8:12"],
  ["Repetición", "Repetición de logatomos:8:8:8|Repetición palabras:10:10:10"],
  ["Lenguaje Expresivo", "Denominación imágenes:13:14:14|Denominación imágenes T.:39:42:42|Respuesta denominando:6:6:6|Respuesta denominando T.:18:18:18"],
  ["Lenguaje Comprensivo", "Comp. realización órdenes:15:16:16|Material verbal complejo:7:8:9|Material verbal complejo T.:19:23:25"],
  ["Lectura", "Lectura logatomos:6:6:6|Lectura logatomos T.:18:18:18|Lectura texto:55:56:56|Comp. logatomos:5:6:6|Comp. logatomos T.:15:18:18|Comp. frases y textos:7:8:8|Comp. frases y textos T.:17:24:24"],
  ["Escritura", "Mecánica de la escritura:5:5:5|Dictado logatomos:6:6:6|Dictado logatomos T.:12:18:18|Denominación escrita:6:6:6|Denominación escrita T.:18:18:18"],
  ["Praxis Ideomotora", "Gesto simbólico orden derecha:10:10:10|Gesto simbólico orden izquierda:10:10:10|Gesto simbólico imitac. derecha:10:10:10|Gesto simbólico imitac. izquierda:10:10:10|Imitación posturas bilat.:7:8:8"],
  ["Memoria", "Memoria textos:9:13:19|Memoria textos preg.:12:16:21|Memoria textos diferida:8:11:19|Memoria textos dif. preg.:8:16:21|Memoria vis. reproducción:5:13:16"],
  ["Cálculo", "Problemas aritméticos:4:7:10|Problemas aritméticos T.:5:9:17"],
  ["Visuoespacial", "Clave de números:11:23:36|Cubos:2:4:6|Cubos T.:5:9:15|Praxis const. copia:11:17:18|Praxis const. copia T.:23:34:36|Imágenes superpuestas:18:20:20|Imág. superpuestas T.:28:30:35"]
];

const S_50_70_MEDIA = [
  ["Lenguaje Espontáneo y Orientación", "Fluencia y gramática:10:10:10|Contenido informativo:10:10:10|Orientación persona:6:7:7|Orientación lugar:4:5:5|Orientación tiempo:22:23:23"],
  ["Atención", "Dígitos directos:4:5:5|Series orden directo:3:3:3|Series orden directo T.:4:6:6"],
  ["Funciones Ejecutivas", "Dígitos inversos:2:4:5|Series inversas:2:3:3|Series inversas T.:4:6:6|Evoc. categ. animales 1 min:10:16:25|Secuencia de posturas derecha:4:8:8|Secuencia de posturas izquierda:4:8:8|Semejanzas-abstracción:3:6:9"],
  ["Repetición", "Repetición de logatomos:7:8:8|Repetición palabras:10:10:10"],
  ["Lenguaje Expresivo", "Denominación imágenes:12:14:14|Denominación imágenes T.:36:41:42|Respuesta denominando:6:6:6|Respuesta denominando T.:17:18:18"],
  ["Lenguaje Comprensivo", "Comp. realización órdenes:15:16:16|Material verbal complejo:7:8:9|Material verbal complejo T.:19:23:25"],
  ["Lectura", "Lectura logatomos:6:6:6|Lectura logatomos T.:15:18:18|Lectura texto:55:56:56|Comp. logatomos:5:6:6|Comp. logatomos T.:15:18:18|Comp. frases y textos:6:8:8|Comp. frases y textos T.:15:20:23"],
  ["Escritura", "Mecánica de la escritura:5:5:5|Dictado logatomos:5:6:6|Dictado logatomos T.:11:15:18|Denominación escrita:6:6:6|Denominación escrita T.:16:18:18"],
  ["Praxis Ideomotora", "Gesto simbólico orden derecha:10:10:10|Gesto simbólico orden izquierda:10:10:10|Gesto simbólico imitac. derecha:10:10:10|Gesto simbólico imitac. izquierda:10:10:10|Imitación posturas bilat.:7:8:8"],
  ["Memoria", "Memoria textos:9:12:16|Memoria textos preg.:10:16:19|Memoria textos diferida:7:12:15|Memoria textos dif. preg.:10:15:19|Memoria vis. reproducción:6:11:14"],
  ["Cálculo", "Problemas aritméticos:2:5:8|Problemas aritméticos T.:4:9:15"],
  ["Visuoespacial", "Clave de números:10:17:27|Cubos:2:5:6|Cubos T.:4:9:13|Praxis const. copia:10:13:17|Praxis const. copia T.:21:29:34|Imágenes superpuestas:16:20:20|Imág. superpuestas T.:26:32:35"]
];

const PIE = "Programa Integrado de Exploración Neuropsicológica (PIEN-TBR) · J. Peña-Casanova · ";
const BAREMOS = {
  "20-49": {
    alta: { etiqueta: PIE + "20-49 años · Esc. Alta", secciones: S_20_49_ALTA }
  },
  "50-70": {
    baja: { etiqueta: PIE + "50-70 años · Esc. Baja", secciones: S_50_70_BAJA },
    media: { etiqueta: PIE + "50-70 años · Esc. Media (7.88 ± 2.23) (Villa, 1999)", secciones: S_50_70_MEDIA },
    alta: { etiqueta: PIE + "50-70 años · Esc. Alta (Villa, 1999)", secciones: S_50_70_ALTA }
  },
  "70": {
    baja: { etiqueta: PIE + ">70 años · Esc. Baja", secciones: S_50_70_BAJA,
            nota: "Aviso: >70 Esc. Baja usa los mismos cortes que 50-70 Esc. Baja." },
    alta: { etiqueta: PIE + ">70 años · Esc. Alta (cortes del baremo 50-70 años)", secciones: S_50_70_ALTA,
            nota: "Aviso: >70 Esc. Alta usa los mismos cortes que 50-70 Esc. Alta." }
  }
};

/* Tramos de escolaridad (confirmados por el usuario) y catálogo de ambas familias. REVISADO se genera en extraer.py. */
const ESCOLARIDAD = [
  ["baja", 0],
  ["media", 6],
  ["alta", 12],
];
const EDADES = [
  ["20-49", 20, 49],
  ["50-70", 50, 70],
  ["70", 71, Infinity],
];
const normas = { V: "Villa 1999", R: "Peña-Casanova Revisado" };
const catalogo = [];
for (const [e, desde, hasta] of EDADES) {
  const tramo = hasta === Infinity ? desde + " o más" : desde + "–" + hasta;
  for (const [s, b] of Object.entries(BAREMOS[e] || {})) {
    const cortes = Object.fromEntries(
      b.secciones.flatMap(([, l]) =>
        l.split("|").map((x) => {
          const [k, ...t] = x.split(":");
          return [k, t.map(Number)];
        }),
      ),
    );
    catalogo.push({
      id: "V" + e + s,
      f: "V",
      e,
      esc: [s],
      titulo: tramo + " años · " + s,
      cortes,
      nota: b.nota,
    });
  }
}
for (const [i, esc] of [
  ["media", "alta"],
  ["baja"],
  ["media"],
  ["alta"],
].entries()) {
  const e = i ? "50-70" : "20-49";
  catalogo.push({
    id: "R" + (i + 1),
    f: "R",
    e,
    esc,
    titulo: "Grupo " + (i + 1) + " · " + e + " años · " + esc.join("-"),
    cortes: Object.fromEntries(
      Object.entries(REVISADO).map(([k, v]) => [k, v[i]]),
    ),
  });
}

function classify(pd, tMin, tMedio, tMax){
  if(isNaN(pd)) return "sin";
  if(pd < tMin) return "inferior";
  if(pd < tMedio) return "minimo";
  if(pd < tMax) return "medio";
  return "maximo";
}

const O01 = [0,1], O012 = [0,1,2], O0123 = [0,1,2,3], O04 = [0,1,2,3,4], O05 = [0,1,2,3,4,5], OH = [0,0.5,1];
const L = a => a.map(n => ({ n }));
const LO = (a, o) => a.map((n, i) => ({ n, o: o[i] }));

const TXT_A = ["¿Qué persona sale en la historia?","¿Qué edad tenía, aproximadamente?","¿Qué animal sale en la historia?","¿Cómo eran los huevos que ponía?","¿Quería tener mucho oro la mujer?","¿Qué hizo con la gallina?","¿Qué hizo después de matarla?","¿Por qué la abrió, qué quería saber?","¿Cómo era por dentro la gallina?"].map(n => ({ n: "Texto A · " + n }));
const TXT_B = ["¿Cómo se llamaba el personaje de la historia?","¿Qué edad tenía?","¿Cuál era su cargo? ¿dónde?","¿En qué Estado de la República vivía?","¿Qué estaba haciendo o preparando?","¿Se encontraba bien de salud?","¿Lo llevaron al hospital? ¿a cuál?","¿Cuántos días estuvo internado?","¿Para hacerle qué, lo llevaron al hospital?","¿Qué le diagnosticaron?","¿Qué otros familiares salen en la historia?","¿Cómo se llamaba su mujer?","¿Cómo se llamaban sus hijos?","¿Qué hicieron después de salir del hospital?"].map(n => ({ n: "Texto B · " + n }));

const GESTOS = ["Saludo militar","«Loco»","Despedida","Amenaza","Váyase"];

const HISTORIAS = "TEXTO A: Una mujer / anciana / tenía una gallina / que ponía huevos de oro / Como la mujer quiso tener pronto mucho oro / mató a la gallina / la abrió / para ver que tenía dentro / y vio que era una gallina como las demás.\n\nTEXTO B: Juan García / de 63 años de edad, / presidente municipal de Chalco / en el Estado de México / cuando estaba en su campaña electoral / empezó a notar dolores en la espalda. / Estuvo internado 3 días en el Hospital “20 de noviembre” del ISSSTE / para que le hicieran exámenes médicos. / Se le diagnóstico una enfermedad viral inofensiva. / Luego, con su mujer, / Carmen / y sus dos hijos: / Antonio y Tomás / continuaron la campaña.";
const GRUPOS = [
  { id:"fluencia", guia:"Muestra de conversación para valorar el lenguaje espontáneo.\n1. Dígame su nombre.\n2. ¿Dónde vive usted?\n3. ¿Cuál es su ocupación? ¿En qué trabaja (trabajaba)?\n4. ¿Cómo está formada su familia?\n5. ¿Cómo se encuentra usted ahora?\n6. ¿Ha estado usted antes en este centro?\n7. Cuénteme qué le pasó…\n8. ¿Qué pruebas le han hecho?", sec:"2. Fluencia y contenido informativo", t:"Fluencia y gramática (0-10) · V4", tipo:"direct", max:10, out:["Fluencia y gramática"] },
  { id:"contenido", nota:"Valore el contenido informativo de la muestra de lenguaje espontáneo en la escala de 0 a 10.", sec:"2. Fluencia y contenido informativo", t:"Contenido informativo (0-10) · V5", tipo:"direct", max:10, out:["Contenido informativo"] },

  { id:"opersona", sec:"4. Orientación", t:"Orientación en persona (07) · V8", tipo:"sum", opts:O01, out:["Orientación persona"],
    items:L(["Nombre y apellidos","Edad","Fecha de nacimiento","Lugar de nacimiento","Nombre de familiares cercanos","Dirección","Ocupación"]) },
  { id:"olugar", sec:"4. Orientación", t:"Orientación en espacio (05) · V9", tipo:"sum", opts:O01, out:["Orientación lugar"],
    items:L(["Ciudad","Lugar actual (situación)","Tipo de lugar (Hospital...)","Nombre del centro","Lugar en el centro (piso, servicio...)"]) },
  { id:"otiempo", sec:"4. Orientación", t:"Orientación en tiempo (23) · V10", tipo:"sum", out:["Orientación tiempo"],
    items:LO(["Día del mes","Mes","Año","Día de la semana","Hora","Parte del día"], [O01,[0,5],[0,5,10],O01,O01,[0,5]]) },

  { id:"digdir", guia:"Repita en el mismo orden.\n3 dígitos   4-7-3   /   5-8-6\n4 dígitos   6-1-5-3   /   7-4-9-2\n5 dígitos   2-7-1-3-4   /   3-2-9-5-8\n6 dígitos   1-3-7-2-4-9   /   8-5-2-4-3-7\n7 dígitos   9-6-4-1-8-3-5   /   6-9-8-7-2-5-4\n8 dígitos   3-5-7-6-1-8-2-9   /   4-9-1-7-2-5-3-8\n9 dígitos   2-6-3-5-8-1-7-9-4   /   5-1-9-7-4-6-3-8-2", sec:"5. Dígitos (atención y memoria de trabajo)", t:"Dígitos directos (09) · V11", tipo:"direct", max:9, nota:"Anota la puntuación de la serie más larga repetida correctamente.", out:["Dígitos directos"] },
  { id:"diginv", guia:"Repita en orden inverso.\n2 dígitos   5-2   /   7-9\n3 dígitos   2-6-3   /   8-4-7\n4 dígitos   6-1-4-9   /   4-7-6-3\n5 dígitos   3-5-8-2-6   /   1-3-9-4-5\n6 dígitos   9-8-1-5-3-6   /   4-7-2-6-1-9\n7 dígitos   8-6-5-7-2-4-3   /   2-5-9-1-4-8-6\n8 dígitos   7-4-6-8-9-3-1-2   /   3-7-1-5-4-2-8-6", sec:"5. Dígitos (atención y memoria de trabajo)", t:"Dígitos inversos (08) · V12", tipo:"direct", max:8, nota:"Anota la puntuación de la serie más larga repetida correctamente.", out:["Dígitos inversos"] },

  { id:"serdir", guia:"Cuente del 1 al 20. Diga los días de la semana y los meses del año en orden.", sec:"6. Lenguaje automático-control mental", t:"Series en orden directo · V13 (D) y V14 (T)", tipo:"timed", opts:O012, nota:"Clave para el tiempo: 2 = 0-8 s, 1 = >8 s.",
    out:["Series orden directo","Series orden directo T."], items:L(["Contar de 1 a 20","Días de la semana","Meses del año"]) },
  { id:"serinv", guia:"Cuente del 20 al 1. Diga los días de la semana y los meses del año en orden inverso.", sec:"6. Lenguaje automático-control mental", t:"Series en orden inverso · V15 (D) y V16 (T)", tipo:"timed", opts:O012, nota:"Clave para el tiempo: 2 = 0-15 s, 1 = >15 s.",
    out:["Series inversas","Series inversas T."], items:L(["Contar de 20 a 1","Días de la semana","Meses del año"]) },

  { id:"replogat", sec:"8. Repetición verbal", t:"Repetición de logotomos (08) · V20", tipo:"sum", opts:O01, out:["Repetición de logatomos"],
    items:L(["sinapo","sotupo","basomida","adikapo","takopidi","amiteso","sindilato","biboterana"]) },
  { id:"reppal", sec:"8. Repetición verbal", t:"Repetición de palabras (10) · V22", tipo:"sum", opts:O01, out:["Repetición palabras"],
    items:L(["silla","botella","cuchara","elefante","serpiente","bicicleta","felicidad","remordimiento","literatura","estupendamente"]) },

  { id:"denimg", sec:"10. Denominación visuoverbal", t:"Denominación de imágenes · V25 (D) y V26 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-3 s, 2 = 3-10 s, 1 = 10-30 s.",
    out:["Denominación imágenes","Denominación imágenes T."],
    items:L(["vaca","serpiente","barco","cuchara","bicicleta","cama","tienda de campaña","avión","botella","televisión","payaso","caballo","camión","grúa"]) },

  { id:"respden", sec:"11. Denominación verboverbal", t:"Respuesta denominando · V31 (D) y V32 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-3 s, 2 = 3-10 s, 1 = 10-30 s.",
    out:["Respuesta denominando","Respuesta denominando T."],
    items:L(["¿Qué objeto usamos para peinarnos?","¿Qué objeto nos protege de la lluvia?","¿Dónde se compran las medicinas?","¿Qué se hace con un cuchillo?","¿Dónde miramos la hora que es?","¿Qué se hace con un lápiz?"]) },

  { id:"animales", sec:"12. Evocación categorial", t:"Evocación categorial de animales, 1 min · V35", tipo:"direct", max:99, nota:"Número de animales evocados en 1 minuto.", out:["Evoc. categ. animales 1 min"] },

  { id:"palabrasP", sec:"12. Evocación categorial", t:"Palabras iniciadas con «P», 1 min · V36", tipo:"direct", max:99, nota:"Diga palabras que empiecen con P. Registro informativo sin cortes.", out:["Palabras con P · V36"] },
  { id:"ordenes", sec:"13. Comprensión verbal", t:"Comprensión de ejecución de órdenes (16) · V41", tipo:"sum", out:["Comp. realización órdenes"], nota:"Tiempo límite por ítem = 30 s.",
    items:LO(["Cierre los ojos","Enséñeme el puño","Señale al techo y luego al suelo","Ponga el lápiz encima de la tarjeta y después póngalo donde estaba antes","Ponga la llave al otro lado del lápiz y déle la vuelta a la tarjeta","Dé dos golpes a cada hombro, con dos dedos y manteniendo los ojos cerrados"], [O01,O01,O012,O0123,O04,O05]) },
  { id:"mvc", sec:"13. Comprensión verbal", t:"Material verbal complejo · V42 (D) y V43 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-5 s, 2 = 5-10 s, 1 = 10-30 s.",
    out:["Material verbal complejo","Material verbal complejo T."],
    items:L(["¿Una tabla se hunde en el agua?","¿El martillo sirve para cortar madera?","¿Dos kilos de harina pesan más que uno?","¿Se pone usted los zapatos antes que los calcetines?","¿Un caballo es más grande que un perro?","¿La semana santa llega antes que el día de muertos?","¿Un buen par de botas de hule puede protegernos del agua?","Si Pedro mató a Juan, ¿Pedro está muerto?","El padre del hermano y el hermano del padre ¿son la misma persona?"]) },

  { id:"leclog", sec:"14. Lectura-verbalización", t:"Lectura de logotomos · V48 (D) y V49 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-3 s, 2 = 3-10 s, 1 = >10 s.",
    out:["Lectura logatomos","Lectura logatomos T."], items:L(["lafu","tumo","tolamo","sotupi","sinapa","basomeda"]) },
  { id:"lectexto", guia:"Lea en voz alta.\nJuan era un niño a quien le gustaban mucho las manzanas especialmente si eran robadas. Una oscura noche se fue a una huerta, tomo una cosa que pensó que era una manzana y le clavó los dientes. Pero aquello era una pera verde, y su diente, que estaba flojo, se le quedó clavado en la fruta.", sec:"14. Lectura-verbalización", t:"Lectura de texto (56) · V52", tipo:"direct", max:56, nota:"Palabras leídas correctamente (máximo 56).", out:["Lectura texto"] },

  { id:"complog", sec:"15. Comprensión lectora (sin verbalización)", t:"Comprensión de logotomos · V59 (D) y V60 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-3 s, 2 = 3-10 s, 1 = 10-20 s.",
    out:["Comp. logatomos","Comp. logatomos T."], items:L(["tumi","midu","togamo","sotupe","adicapo","basomido"]) },
  { id:"compfrases", sec:"15. Comprensión lectora (sin verbalización)", t:"Comprensión de frases y textos · V62 (D) y V63 (T)", tipo:"timed", opts:O0123,
    nota:"Ítems 1-5: 3 = 0-5 s, 2 = 5-10 s, 1 = 10-20 s. Ítems 6-8: 3 = 0-10 s, 2 = 10-20 s, 1 = 20-30 s.",
    out:["Comp. frases y textos","Comp. frases y textos T."],
    items:L(["1. El azúcar es... (verde, salado, DULCE, agua)", "2. Un gato puede... (hablar, cantar, MAULLAR, perro)", "3. Una madre tiene un... (árbol, HIJO, criado, coche)", "4. El Sr. Martínez corta el cabello y el bigote. Es un... (afeitando, carnicero, niño, PELUQUERO)", "5. Muchos pájaros regresan en el verano. Construyen... (NIDOS, canario, huevos, gato)", "6. Los artistas son aquellos que hacen pinturas o estatuas. Otro tipo de artista es el... (MÚSICO,biblioteca, cuadro, soldado)", "7. Las escuelas y las comunicaciones son muy caras. Todos pagamos por ellas a través de... (casas, polícia, IMPUESTOS, coches)", "8. El aluminio fue muy caro de refinar. Ahora la electricidad ha solucionado el problema y el aluminio está... (muy duro, BARATO, un minero, electrónico)"]) },

  { id:"mecanica", guia:"1. Nombre · 2. Dirección · 3. Copia de frase", sec:"16. Mecánica de la escritura", t:"Mecánica de la escritura (05) · V64", tipo:"direct", max:5,
    nota:"0 = no se reconoce; 1 = fracaso importante, capaz de formar alguna letra; 2 = imprenta con letras mal formadas; 3 = parcialmente ilegible; 4 = legible, cursiva inadecuada; 5 = normal.", out:["Mecánica de la escritura"] },

  { id:"dictlog", sec:"17. Dictado (escritura sin verbalización)", t:"Dictado de logotomos · V69 (D) y V70 (T)", tipo:"timed", opts:O0123, nota:"Referencia de letras 3 = 0-3 s, 2 = 3-10 s, 1 = >10 s. Números usa 0-5, 5-10 y >10 s. Confirme la clave de logotomos.",
    out:["Dictado logatomos","Dictado logatomos T."], items:L(["lafo","togamo","sinapo","tumi","sotupo","basomida"]) },

  { id:"denesc", nota:"Sin clave temporal explícita. Califique manualmente.", sec:"18. Escritura espontánea", t:"Denominación escrita · V74 (D) y V75 (T)", tipo:"timed", opts:O0123,
    out:["Denominación escrita","Denominación escrita T."], items:L(["vaca","botella","avión","cuchara","lápiz","bicicleta"]) },

  { id:"gestoorden", sec:"19. Gesto simbólico (10)", t:"Gesto simbólico a la orden · V77 (derecha) y V78 (izquierda)", tipo:"sides", opts:O012,
    out:["Gesto simbólico orden derecha","Gesto simbólico orden izquierda"], items:L(GESTOS) },
  { id:"gestoimit", sec:"19. Gesto simbólico (10)", t:"Gesto simbólico por imitación · V79 (derecha) y V80 (izquierda)", tipo:"sides", opts:O012,
    out:["Gesto simbólico imitac. derecha","Gesto simbólico imitac. izquierda"], items:L(GESTOS) },

  { id:"posbil", sec:"22. Imitación de posturas", t:"Imitación de posturas bilateral (08) · V88", tipo:"sum", opts:O012, out:["Imitación posturas bilat."],
    items:L(["Dedos mano derecha horizontal-palma izquierda vertical","Índice-pulgar derechos contra izquierdos","Doble anillo entrelazado","«Mariposa»"]) },

  { id:"secpos", nota:"Ensayo 30 s y observación 30 s.", sec:"23. Secuencias de posturas (08)", t:"Secuencias de posturas · V89 (derecha) y V90 (izquierda)", tipo:"sides", opts:O012,
    out:["Secuencia de posturas derecha","Secuencia de posturas izquierda"], items:L(["Puño-palma-lado","Tapping","Alternancia gráfica","Bucles gráficos"]) },

  { id:"copia", sec:"24. Praxis constructiva gráfica", t:"Praxis constructiva, copia · V93 (D) y V94 (T)", tipo:"copia",
    nota:"Corrección 0-3. Anota el tiempo en segundos y la bonificación se calcula sola (solo si la corrección es 2 o 3). Puede corregir la bonificación a mano.",
    out:["Praxis const. copia","Praxis const. copia T."],
    items:[{n:"Círculo",h:"Bonif.: 3 = <5 s, 2 = 5-10 s, 1 = >10 s"},{n:"Cuadrado",h:"Bonif.: 3 = <5 s, 2 = 5-10 s, 1 = >10 s"},{n:"Triángulo",h:"Bonif.: 3 = <5 s, 2 = 5-10 s, 1 = >10 s"},{n:"Cruz",h:"Bonif.: 3 = <15 s, 2 = 15-30 s, 1 = >30 s"},{n:"Cubo",h:"Bonif.: 3 = <20 s, 2 = 20-40 s, 1 = >40 s"},{n:"Casita",h:"Bonif.: 3 = <30 s, 2 = 30-60 s, 1 = >60 s"}] },

  { id:"super", sec:"26. Imágenes superpuestas", t:"Imágenes superpuestas · V98 (D) y V99 (T)", tipo:"super",
    nota:"Respuestas 0-4. Anota el tiempo en segundos y la bonificación se calcula sola (solo con 4 respuestas y menos de 45 s: 3 = hasta 15 s, 2 = 15-30 s, 1 = 30-45 s). Puede corregirla a mano.",
    out:["Imágenes superpuestas","Imág. superpuestas T."],
    items:L(["1. a c d f b e g h","2. b d e f a c g h","3. b c d e a f g h","4. a b c f d e g h","5. a b c e d f g h"]) },

  { id:"memtextos", guia:HISTORIAS, sec:"32. Memoria", t:"Memoria de textos inmediata (23) · V125 (Evoc) y V126 (Preg)", tipo:"texto",
    nota:"Cada ítem vale 0, 0.5 o 1. Evoc = evocación texto A + texto B; Preg = preguntas texto A + texto B.",
    out:["Memoria textos","Memoria textos preg."], items:TXT_A.concat(TXT_B) },
  { id:"memdif", guia:"A los 5 minutos. Referencia para el examinador, sin releer al paciente.\n"+HISTORIAS, sec:"32. Memoria", t:"Memoria de textos diferida, 5 min (23) · V131 (Evoc) y V132 (Preg)", tipo:"texto",
    nota:"Cada ítem vale 0, 0.5 o 1. Evoc = evocación texto A + texto B; Preg = preguntas texto A + texto B.",
    out:["Memoria textos diferida","Memoria textos dif. preg."], items:TXT_A.concat(TXT_B) },
  { id:"memvis", nota:"Presentación 10 s. Después, contar números durante 10 s antes de reproducir.", sec:"34. Memoria visual", t:"Memoria visual, reproducción diferida (16) · V139", tipo:"sum", out:["Memoria vis. reproducción"],
    items:LO(["Figura 1","Figura 2","Figura 3","Figura 4","Figura 5"], [O0123,O0123,O0123,O0123,O04]) },

  { id:"probar", sec:"36. Problemas aritméticos", t:"Problemas aritméticos · V144 (D) y V145 (T)", tipo:"timed", opts:O012,
    nota:"Ítems 1-3: 2 = 1-10 s, 1 = 10-20 s. Ítems 4-7: 2 = 1-20 s, 1 = 20-40 s. Ítems 8-10: 2 = 1-40 s, 1 = 40-60 s.",
    out:["Problemas aritméticos","Problemas aritméticos T."],
    items:L(["1. Juan tiene 5 naranjas y Antonio 6 ¿cuántas tienen entre los dos? (11)", "2. María tiene 9 peras y da 3 ¿cuántas le quedan? (6)", "3. ¿Cuántos huevos son dos docenas y media? (30)", "4. María tiene 4 manzanas y Carmen 2 más que María, ¿cuántas manzanas tienen entre las dos? (10)", "5. Si un vendedor de libros gana 25 pesos en cada uno de los 6 libros que vendió ¿cuánto ganó en total? (150)", "6. Si gastó 480 pesos comprando 20 metros de tela, ¿cuánto vale un metro de tela? (24)", "7. Un hombre va caminando a la estación en 20 minutos, un ciclista va cinco veces más aprisa ¿cuánto tardará el ciclista? (4)", "8. Un campesino tiene 10 hectáreas de tierra. De cada hectárea saca 6 toneladas de grano. Si entrega la tercera parte al gobierno ¿cuánto le queda? (40)", "9. Tenemos 18 libros en 2 libreros. En uno de ellos hay el doble que en el otro ¿cuántos hay en cada uno? (6-12)", "10. 25 obreros tardaron 10 días en hacer una obra, ¿cuántos días tardarán 10 obreros en hacer la misma obra? (25)"]) },

  { id:"semej", sec:"38. Abstracción verbal", t:"Semejanzas-abstracción (12) · V147", tipo:"sum", opts:O012, out:["Semejanzas-abstracción"],
    items:L(["Hacha-serrucho","Naranja-plátano","Perro-león","Poema-estatua","Ojo-oído","Caballo-manzana"]) },

  { id:"clave", sec:"39. Clave de números", t:"Clave de números (60) · V149", tipo:"direct", max:60, nota:"Tiempo límite = 60 s.", out:["Clave de números"] },
  { id:"cubos", sec:"40. Cubos", t:"Cubos · V150 (D) y V151 (T)", tipo:"timed", opts:O0123,
    nota:"0 = incorrecto; si es correcto, 3, 2 o 1 según el tiempo. Ítems 1-4 (límite 90 s): 3 = <30 s, 2 = 30-60 s, 1 = >60 s. Ítems 5-6 (límite 180 s): 3 = <60 s, 2 = 60-120 s, 1 = >120 s.",
    out:["Cubos","Cubos T."], items:L(["1","2","3","4","5","6"]) }
];

/* ---------- Lógica de columnas y cálculo ---------- */
function colsDe(g){
  if(g.tipo === "sides") return [{ k:"d", l:"Derecha", opts:g.opts }, { k:"i", l:"Izquierda", opts:g.opts }];
  if(g.tipo === "texto") return [{ k:"e", l:"Evocación", opts:OH }, { k:"p", l:"Preguntas", opts:OH }];
  if(g.tipo === "copia") return [{ k:"c", l:"Corrección", opts:O0123 }, { k:"b", l:"Bonif.", opts:O0123, ok:(v)=> v.c !== undefined && v.c >= 2 }, { k:"t", l:"Tiempo (s)", tiempo:true }];
  if(g.tipo === "super") return [{ k:"r", l:"Respuestas", opts:O04 }, { k:"b", l:"Bonif.", opts:O0123, ok:(v)=> v.r === 4 }, { k:"t", l:"Tiempo (s)", tiempo:true }];
  return [{ k:"s", l:"", opts:g.opts }];
}
/* Bonificación por tiempo, según las claves impresas en el protocolo.
   Copia (por figura): umbrales [t3, t2]: 3 si t < t3; 2 si t3 <= t <= t2; 1 si t > t2.
   Imágenes superpuestas: 3 = 0-15 s, 2 = 15-30 s, 1 = 30-45 s (la bonificación solo aplica con tiempo < 45 s); 0 si 45 s o más. */
const UMBRALES_COPIA = [[5,10],[5,10],[5,10],[15,30],[20,40],[30,60]];
function bonoAuto(g, i, o){
  if(o.t === undefined) return undefined;
  const t = o.t;
  if(g.tipo === "copia"){
    if(o.c === undefined || o.c < 2) return undefined;
    const u = UMBRALES_COPIA[i];
    return t < u[0] ? 3 : t <= u[1] ? 2 : 1;
  }
  if(g.tipo === "super"){
    if(o.r !== 4) return undefined;
    return t <= 15 ? 3 : t <= 30 ? 2 : t < 45 ? 1 : 0;
  }
}
function bonoDeItem(g, i, o){
  const a = bonoAuto(g, i, o);
  return store.proto[g.id]?.[i+"_manual"] ? o.b : a !== undefined ? a : o.b;
}
function etiquetasSalida(g){
  return { direct:["PD"], sum:["Total"], timed:["D","T"], sides:["Der","Izq"], texto:["Evoc","Preg"], copia:["D","T"], super:["D","T"] }[g.tipo];
}
function maxOpt(o){ return Math.max.apply(null, o); }
function maximosGrupo(g){
  if(g.tipo === "direct") return [g.max];
  const cols = colsDe(g);
  const mx = (col) => g.items.reduce((a, it) => a + maxOpt(it.o || col.opts), 0);
  if(g.tipo === "sum") return [mx(cols[0])];
  if(g.tipo === "timed") return [g.items.length, mx(cols[0])];
  if(g.tipo === "sides" || g.tipo === "texto") return [mx(cols[0]), mx(cols[1])];
  if(g.tipo === "copia" || g.tipo === "super"){ const d = mx(cols[0]); return [d, d + mx(cols[1])]; }
}
function valoresItem(g, i){
  const v = store.proto[g.id] || {};
  const o = {};
  colsDe(g).forEach(c => { const x = v[i + "_" + c.k]; if(x !== undefined) o[c.k] = x; });
  return o;
}
function calcularGrupo(g){
  const v = store.proto[g.id] || {};
  if(g.tipo === "direct"){
    const x = v.x;
    return (x === undefined || x === "") ? null : { n:1, res:[Number(x)] };
  }
  let n = 0;
  if(g.tipo === "sum" || g.tipo === "timed"){
    let s = 0, c = 0;
    g.items.forEach((it, i) => { const x = valoresItem(g, i).s; if(x !== undefined){ n++; s += x; if(x > 0) c++; } });
    return n ? { n, res: g.tipo === "sum" ? [s] : [c, s] } : null;
  }
  if(g.tipo === "sides" || g.tipo === "texto"){
    const cols = colsDe(g); let a = 0, b = 0;
    g.items.forEach((it, i) => {
      const o = valoresItem(g, i);
      if(o[cols[0].k] !== undefined){ n++; a += o[cols[0].k]; }
      if(o[cols[1].k] !== undefined){ n++; b += o[cols[1].k]; }
    });
    return n ? { n, res:[a, b] } : null;
  }
  if(g.tipo === "copia" || g.tipo === "super"){
    const cols = colsDe(g); let d = 0, bon = 0;
    g.items.forEach((it, i) => {
      const o = valoresItem(g, i);
      const x = o[cols[0].k];
      if(x !== undefined){ n++; d += x; const bb = bonoDeItem(g, i, o); if(cols[1].ok(o) && bb !== undefined) bon += bb; }
    });
    return n ? { n, res:[d, d + bon] } : null;
  }
}
function totalItems(g){
  if(g.tipo === "direct") return 1;
  return g.items.length * (g.tipo === "sides" || g.tipo === "texto" ? 2 : 1);
}

/* ---------- Pasar los resultados al perfil ---------- */
function aplicarPD(nombre,valor){
  store.pd[nombre]=String(valor);
}
function aplicarGrupo(g){
  const r = calcularGrupo(g);
  if(r){
    g.out.forEach((nombre, i) => { aplicarPD(nombre, r.res[i]); store.auto[nombre] = 1; });
  }else{
    g.out.forEach(nombre => { if(store.auto[nombre]){ aplicarPD(nombre, ""); delete store.auto[nombre]; } });
  }
}
function aplicarTodoProtocolo(){
  GRUPOS.forEach(g => { if(calcularGrupo(g)) aplicarGrupo(g); });
}

/* ---------- Material de cada subprueba (según el formato de respuestas) ---------- */
const LAMINA = ["🖼️","Láminas"], PAPEL = ["✏️","Papel y lápiz"];
const MATERIAL = {
  denimg:[LAMINA], leclog:[LAMINA], lectexto:[["📄","Texto para leer (aparece aquí)"]], complog:[LAMINA], compfrases:[LAMINA],
  memvis:[LAMINA,PAPEL], super:[LAMINA], copia:[["🖼️","Modelos"],PAPEL], denesc:[LAMINA,PAPEL], dictlog:[PAPEL], mecanica:[PAPEL], secpos:[PAPEL],
  clave:[["📋","Hoja de clave"],PAPEL], ordenes:[["🔑","Lápiz, tarjeta y llave"]], cubos:[["🧊","Cubos y modelos"]]
};
const material = (g) => MATERIAL[g.id] || [["🗣️","Sin material"]];

/* ---------- Consignas sugeridas (no son el texto oficial del manual) ---------- */
const GUIAS = {
  contenido:"Use la misma conversación de «Fluencia y gramática»; no hace falta preguntar de nuevo.",
  opersona:"Pregunte cada dato: «¿Cómo se llama?», «¿Cuántos años tiene?»…",
  olugar:"Pregunte dónde se encuentran: ciudad, lugar, tipo de lugar, nombre y piso o servicio.",
  otiempo:"Pregunte la fecha, el día de la semana, la hora y la parte del día, sin que vea calendario ni reloj.",
  digdir:"«Voy a decir unos números. Cuando termine, repítalos en el mismo orden.»",
  diginv:"«Voy a decir unos números. Cuando termine, repítalos al revés.»",
  replogat:"«Voy a decir palabras que no existen. Repítalas igual.»",
  reppal:"«Repita cada palabra que yo diga.»",
  denimg:"Muestre cada lámina: «¿Qué es esto?». Inicie el reloj al mostrarla.",
  respden:"«Contésteme con una palabra.» Inicie el reloj al terminar la pregunta.",
  animales:"«Dígame todos los animales que pueda en un minuto. Empiece ya.» No cuentan las repeticiones.",
  palabrasP:"«Dígame todas las palabras que pueda que empiecen con la letra P, en un minuto.»",
  ordenes:"«Voy a pedirle que haga unas cosas.» Ponga lápiz, tarjeta y llave sobre la mesa.",
  mvc:"«Conteste sí o no.» Inicie el reloj al terminar la pregunta.",
  leclog:"Muestre cada palabra inventada: «Léala en voz alta.»",
  lectexto:"Muestre el texto y cuente las palabras leídas correctamente.",
  complog:"Muestre la lámina: «Sin leer en voz alta, señale la opción que corresponde.»",
  compfrases:"«Lea en silencio y señale la palabra que completa la frase.»",
  mecanica:"Pida que escriba su nombre, su dirección y que copie una frase.",
  dictlog:"«Escriba las palabras que yo dicte, aunque no existan.»",
  denesc:"Muestre cada lámina: «Escriba el nombre de lo que ve.»",
  gestoorden:"Pida cada gesto de palabra, sin hacerlo usted: primero la mano derecha y después la izquierda.",
  gestoimit:"Haga cada gesto y pida que lo imite, con cada mano.",
  posbil:"«Ponga las manos como las pongo yo.»",
  secpos:"Muestre la secuencia, deje ensayar 30 s y observe 30 s.",
  copia:"«Copie esta figura.» Inicie el reloj al empezar a dibujar.",
  super:"Muestre la lámina: «Dígame todas las figuras que vea.»",
  memtextos:"Lea cada historia una vez. Pida que la cuente y después haga las preguntas.",
  memdif:"Pida que cuente otra vez las dos historias, sin leerlas de nuevo, y haga las preguntas.",
  memvis:"Muestre la figura 10 s, pida contar números 10 s y después que la dibuje de memoria.",
  probar:"Lea cada problema. Se resuelve mentalmente.",
  semej:"«¿En qué se parecen…?»",
  clave:"Explique la clave y deje practicar; después dé 60 s.",
  cubos:"«Construya con los cubos una figura igual a esta.»"
};

/* ---------- Dígitos: tocar cada serie como acierto o fallo ---------- */
function seriesDigitos(g, campo){
  const caja = document.createElement("div");
  caja.className = "series";
  const marca = (k) => store.proto[g.id]?.[k];
  const filas = g.guia.split("\n").slice(1).map((l) => /^(\d+) dígitos\s+([\d-]+)\s+\/\s+([\d-]+)$/.exec(l));
  const calcular = () => {
    const v = store.proto[g.id];
    const claves = filas.flatMap((m) => ["s" + m[1] + "_0", "s" + m[1] + "_1"]).filter((k) => v[k] !== undefined);
    if(claves.length) v.x = Math.max(0, ...claves.filter((k) => v[k] === 1).map((k) => Number(k.slice(1).split("_")[0])));
    else delete v.x;
    campo.value = v.x ?? "";
  };
  for(const [, largo, ...series] of filas){
    const fila = document.createElement("div");
    fila.className = "serie";
    const n = document.createElement("b");
    n.textContent = largo;
    fila.append(n);
    series.forEach((serie, j) => {
      const k = "s" + largo + "_" + j;
      const par = document.createElement("span");
      par.className = "intento";
      const texto = document.createElement("span");
      texto.textContent = serie.replaceAll("-", " - ");
      par.append(texto);
      for(const [valor, signo, clase, nombre] of [[1, "✓", "si", "Acertó"], [0, "✗", "no", "No acertó"]]){
        const b = document.createElement("button");
        b.type = "button"; b.textContent = signo; b.className = clase; b.dataset.k = k;
        b.setAttribute("aria-label", nombre + " · " + serie);
        b.setAttribute("aria-pressed", String(marca(k) === valor));
        b.onclick = () => {
          const v = store.proto[g.id] ??= {};
          if(v[k] === valor) delete v[k]; else v[k] = valor;
          par.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(v[k] === (x.classList.contains("si") ? 1 : 0))));
          calcular();
          aplicarGrupo(g);
          actualizarResumen(g);
          programarGuardado();
        };
        par.append(b);
      }
      fila.append(par);
    });
    caja.append(fila);
  }
  return caja;
}

/* ---------- Evocación: anotar cada palabra y contarlas ---------- */
const EVOCACION = ["animales","palabrasP"];
function registroPalabras(g, campo){
  const caja = document.createElement("div");
  caja.className = "evoc";
  const leer = () => { try{ return JSON.parse(store.proto[g.id]?.palabras || "[]"); }catch{ return []; } };
  const norma = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
  const forma = document.createElement("form");
  const entrada = document.createElement("input");
  entrada.type = "text"; entrada.placeholder = "Escriba la palabra y pulse Añadir";
  entrada.autocomplete = "off"; entrada.enterKeyHint = "enter"; entrada.setAttribute("aria-label", "Palabra evocada · " + g.t);
  const anadir = document.createElement("button");
  anadir.textContent = "Añadir";
  const punto = document.createElement("button");
  punto.type = "button"; punto.textContent = "+1 sin escribir"; punto.className = "punto";
  forma.append(entrada, anadir, punto);
  const cuenta = document.createElement("p");
  cuenta.setAttribute("role", "status");
  const lista = document.createElement("div");
  lista.className = "palabras";
  const pintar = () => {
    const todas = leer();
    lista.replaceChildren(...todas.map((p, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.textContent = p.t || "•";
      b.className = p.no ? "no" : "";
      b.setAttribute("aria-label", (p.t || "palabra sin escribir") + (p.no ? " · no cuenta" : " · cuenta"));
      b.onclick = () => { todas[i].no = !todas[i].no; guardar_(todas); };
      return b;
    }));
    const validas = todas.filter((p) => !p.no).length;
    cuenta.textContent = todas.length ? validas + " válidas · " + (todas.length - validas) + " no cuentan (toque una palabra para cambiarla)" : "Sin palabras anotadas.";
  };
  const guardar_ = (todas) => {
    const v = store.proto[g.id] ??= {};
    if(todas.length){ v.palabras = JSON.stringify(todas); v.x = todas.filter((p) => !p.no).length; }
    else { delete v.palabras; delete v.x; }
    campo.value = v.x ?? "";
    pintar();
    aplicarGrupo(g);
    actualizarResumen(g);
    programarGuardado();
  };
  forma.onsubmit = (e) => {
    e.preventDefault();
    const t = entrada.value.trim();
    if(t){
      const todas = leer();
      todas.push({ t, no: todas.some((p) => norma(p.t) === norma(t)) });
      guardar_(todas);
      entrada.value = "";
    }
    entrada.focus();
  };
  punto.onclick = () => { const todas = leer(); todas.push({ t: "", no: false }); guardar_(todas); };
  const deshacer = document.createElement("button");
  deshacer.type = "button"; deshacer.textContent = "Quitar la última"; deshacer.className = "punto";
  deshacer.onclick = () => { const todas = leer(); todas.pop(); guardar_(todas); };
  forma.append(deshacer);
  pintar();
  caja.append(forma, cuenta, lista);
  return caja;
}

/* ---------- Puntuación directa (ya calificada fuera de la tablet) ---------- */
const enDirecto = (g) => g.tipo !== "direct" && !!store.modoPD?.[g.id];
const tienePD = (k) => String(store.pd[k] ?? "").trim() !== "";
const calificada = (g) => enDirecto(g) ? g.out.some(tienePD) : !!calcularGrupo(g);
function cambiarModo(g, directo) {
  if (directo === enDirecto(g)) return;
  const r = calcularGrupo(g);
  if (!directo && r && g.out.some((k, i) => tienePD(k) && Number(String(store.pd[k]).replace(",", ".")) !== r.res[i]) &&
      !confirm("La suma de los ítems reemplazará la puntuación directa que escribió. ¿Continuar?")) return;
  (store.modoPD ??= {})[g.id] = directo;
  if (!directo) aplicarGrupo(g);
  pintarGrupo(g);
  programarGuardado();
}
function selectorModo(g) {
  const w = document.createElement("div");
  w.className = "modo";
  w.setAttribute("role", "group");
  w.setAttribute("aria-label", "Forma de calificar");
  for (const [directo, texto] of [[false, "Calificar por ítems"], [true, "Anotar puntuación directa"]]) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = texto;
    b.setAttribute("aria-pressed", String(enDirecto(g) === directo));
    b.onclick = () => cambiarModo(g, directo);
    w.append(b);
  }
  return w;
}
function camposDirectos(g) {
  const w = document.createElement("div");
  w.className = "directos";
  const max = maximosGrupo(g);
  g.out.forEach((k, i) => {
    const l = document.createElement("label");
    const inp = document.createElement("input");
    inp.type = "text"; inp.inputMode = "decimal"; inp.placeholder = "0-" + max[i];
    inp.value = store.pd[k] ?? "";
    inp.oninput = () => {
      const raw = inp.value.trim().replace(",", "."), x = Number(raw);
      const mal = raw !== "" && !(x >= 0 && x <= max[i]);
      inp.classList.toggle("bad", mal);
      // un valor fuera de rango no pasa a la calculadora ni deja el anterior
      store.pd[k] = raw === "" || mal ? "" : String(x);
      delete store.auto[k];
      actualizarResumen(g);
      programarGuardado();
    };
    l.append(k + " (0 a " + max[i] + ")", inp);
    w.append(l);
  });
  return w;
}

/* ---------- Interfaz ---------- */
function fmt(x){ return String(x); }
function setValor(g, key, val){
  const v = store.proto[g.id] = store.proto[g.id] || {};
  if(v[key] === val) delete v[key]; else v[key] = val;
  if(key.endsWith("_b")) v[key.split("_")[0]+"_manual"]=v[key]!==undefined;
  // si cambia la columna principal y la bonificación deja de aplicar, se limpia
  if(g.tipo === "copia" || g.tipo === "super"){
    const i = key.split("_")[0];
    const cols = colsDe(g);
    const o = valoresItem(g, Number(i));
    if(!cols[1].ok(o)){ delete v[i + "_b"]; delete v[i+"_manual"]; }
  }
  aplicarGrupo(g);
  marcar(g);
  actualizarResumen(g);
  programarGuardado();
}
/* Actualiza solo lo que cambió: la tarjeta no se redibuja al tocar. */
function marcar(g){
  const det = document.getElementById("g_" + g.id);
  det.querySelectorAll(".ob").forEach((b) => {
    const [i, k] = b.dataset.key.split("_");
    const cols = colsDe(g), c = cols.find((c) => c.k === k), o = valoresItem(g, Number(i));
    const actual = k === "b" ? bonoDeItem(g, Number(i), o) : o[k];
    const on = actual === Number(b.dataset.val);
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", String(on));
    b.disabled = !!c.ok && !c.ok(o);
  });
  det.querySelectorAll(".clock").forEach((w) => w.pintarResultado?.());
}
function setDirecto(g, input){
  const v = store.proto[g.id] = store.proto[g.id] || {};
  const raw = input.value.trim().replace(",", ".");
  if(raw === ""){ delete v.x; input.classList.remove("bad"); }
  else{
    const x = Number(raw);
    if(isNaN(x) || x < 0 || x > g.max){ input.classList.add("bad"); return; }
    input.classList.remove("bad");
    v.x = x;
  }
  aplicarGrupo(g);
  actualizarResumen(g);
  programarGuardado();
}
function actualizarResumen(g){
  const det = document.getElementById("g_" + g.id);
  if(!det) return;
  const r = calcularGrupo(g);
  const mx = maximosGrupo(g), lab = etiquetasSalida(g);
  const tot = det.querySelector(".ptot");
  det.classList.toggle("hecho", calificada(g));
  if(enDirecto(g)){
    actualizarProgreso();
    tot.textContent = calificada(g) ? "PD directa · " + g.out.map((k, i) => lab[i] + " " + (tienePD(k) ? store.pd[k] : "—")).join(" · ") : "sin calificar";
    return;
  }
  if(!r){ actualizarProgreso(); tot.textContent = "sin calificar"; return; }
  tot.textContent = lab.map((l, i) => l + " " + fmt(r.res[i]) + "/" + mx[i]).join(" · ") + "  (" + r.n + "/" + totalItems(g) + ")";
  actualizarProgreso();
}
function botonesOpciones(g, key, opts, actual, habilitado){
  const w = document.createElement("span");
  w.className = "opts";
  opts.forEach(o => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "ob" + (actual === o ? " on" : ""); b.textContent = fmt(o);
    b.setAttribute("aria-pressed",String(actual===o));
    if(!habilitado) b.disabled = true;
    b.dataset.key = key; b.dataset.val = o;
    b.onclick = () => setValor(g, key, o);
    w.appendChild(b);
  });
  return w;
}
function pintarGrupo(g){
  const det = document.getElementById("g_" + g.id);
  const body = det.querySelector(".pbody");
  body.innerHTML = "";
  const v = store.proto[g.id] || {};
  if(g.out.length>1){
    const opciones=nodo("div","","np-toolbar");
    for(const k of g.out){
      const c=casilla([k],k); c.append(nodo("span"," · "+k)); opciones.append(c); c.sync();
    }
    body.append(opciones);
  }
  if(g.tipo !== "direct"){
    body.append(selectorModo(g));
    if(enDirecto(g)){ body.append(camposDirectos(g)); actualizarResumen(g); return; }
  }
  const mat = document.createElement("div");
  mat.className = "material";
  mat.append(...material(g).map(([icono, texto]) => nodo("span", icono + " " + texto)));
  body.append(mat);
  if(GUIAS[g.id]){
    const consigna = nodo("div", "", "consigna");
    consigna.append(nodo("b", "Cómo aplicar (consigna sugerida)"), nodo("span", GUIAS[g.id]));
    body.append(consigna);
  }
  const digitos = ["digdir","diginv"].includes(g.id);
  if(g.guia && !digitos) body.append(nodo("div",g.guia,"guia"));
  if(g.nota){ const n = document.createElement("div"); n.className = "pnota"; n.textContent = g.nota; body.appendChild(n); }
  if(["clave","animales","palabrasP","memdif"].includes(g.id)) body.append(reloj(g,0,g.id==="memdif"?"Espera":"Tiempo"));
  if(g.id==="mecanica"){
    const manos=nodo("div","","np-toolbar");
    for(const k of ["Derecha","Izquierda"]){
      const label=nodo("label",k+" "),sel=nodo("select");
      sel.add(new Option("Sin dato",""));
      for(const x of O05)sel.add(new Option(x,x));
      sel.value=v[k]??"";
      sel.onchange=()=>{
        (store.proto[g.id]??={})[k]=sel.value;
        programarGuardado()
      };
      label.append(sel);manos.append(label)
    }
    body.append(manos,nodo("p","Indique abajo la PD para el perfil sin sumar las manos."));
  }
  if(g.tipo === "direct"){
    const w = document.createElement("div"); w.className = "pdirect";
    const inp = document.createElement("input");
    inp.type = "text"; inp.inputMode = "decimal"; inp.placeholder = "0-" + g.max; inp.value = v.x === undefined ? "" : v.x;
    inp.oninput = () => setDirecto(g, inp);
    const sp = document.createElement("span"); sp.textContent = "PD (0 a " + g.max + ")";
    inp.setAttribute("aria-label",g.t); w.append(inp, sp);
    if(digitos) body.append(seriesDigitos(g, inp));
    if(EVOCACION.includes(g.id)) body.append(registroPalabras(g, inp));
    body.appendChild(w);
  }else{
    const cols = colsDe(g);
    g.items.forEach((it, i) => {
      const row = document.createElement("div"); row.className = "pitem";
      const nm = document.createElement("span"); nm.className = "pname"; nm.textContent = it.n;
      if(it.h){ const s = document.createElement("small"); s.textContent = it.h; nm.appendChild(s); }
      row.appendChild(nm);
      const vi = valoresItem(g, i);
      cols.forEach(c => {
        if(c.tiempo){
          row.append(reloj(g,i)); return;
        }
        const habil = c.ok ? c.ok(vi) : true;
        const actual = c.k === "b" ? bonoDeItem(g, i, vi) : vi[c.k];
        const opciones=botonesOpciones(g,i+"_"+c.k,it.o||c.opts,actual,habil);
        if(cols.length>1) opciones.prepend(nodo("small",c.l));
        row.append(opciones);
      });
      if(g.tipo==="timed"||g.id==="ordenes") row.append(reloj(g,i));
      if(["memvis","secpos"].includes(g.id)){
        row.append(reloj(g,i,g.id==="memvis"?"Presentación":"Ensayo"),reloj(g,i,g.id==="memvis"?"Latencia":"Observación","l"));
      }
      body.appendChild(row);
    });
  }
  actualizarResumen(g);
}
/* Todos con contraste AA sobre blanco y con texto blanco. */
const COLORES_AREA = ["#1d4ed8","#7c3aed","#be185d","#b45309","#047857","#0e7490","#b91c1c","#4338ca","#a21caf","#c2410c","#0369a1","#4d7c0f"];
function construirProtocolo(){
  const cont = document.getElementById("protoBody");
  cont.innerHTML = "";
  let secActual = "", area = -1;
  GRUPOS.forEach(g => {
    if(g.sec !== secActual){
      secActual = g.sec; area++;
      const h = document.createElement("div"); h.className = "psec"; h.style.setProperty("--c", COLORES_AREA[area % COLORES_AREA.length]); h.textContent = g.sec; h.append(casilla(GRUPOS.filter(a=>a.sec===g.sec).flatMap(a=>a.out),g.sec)); cont.appendChild(h);
    }
    const det = document.createElement("details");
    det.className = "pcard"; det.id = "g_" + g.id; det.open = false;
    det.style.setProperty("--c", COLORES_AREA[area % COLORES_AREA.length]);
    const sm = document.createElement("summary");
    sm.innerHTML = "<span class='pt'></span><span class='ptot'></span>";
    sm.querySelector(".pt").textContent = g.t;
    const iconos = nodo("span", material(g).map((m) => m[0]).join(""), "iconos");
    iconos.title = material(g).map((m) => m[1]).join(", ");
    sm.querySelector(".pt").append(" ", iconos);
    const body = document.createElement("div"); body.className = "pbody";
    sm.prepend(casilla(g.out,g.t)); det.append(sm, body);
    cont.appendChild(det);
    pintarGrupo(g);
  });
  construirIndice();
  document.getElementById("leyenda").textContent = "🖼️ láminas · ✏️ papel y lápiz · 🔑 objetos · 🧊 cubos · 📋 hoja de clave · 📄 texto · 🗣️ sin material";
  actualizarProgreso();
}
/* Índice lateral: un toque abre esa subprueba y cierra las demás. */
function construirIndice(){
  const nav = document.getElementById("indice");
  nav.replaceChildren();
  let sec = "", area = -1;
  GRUPOS.forEach(g => {
    if(g.sec !== sec){
      sec = g.sec; area++;
      const h = document.createElement("div"); h.className = "area"; h.textContent = sec;
      h.style.setProperty("--c", COLORES_AREA[area % COLORES_AREA.length]);
      nav.append(h);
    }
    const b = document.createElement("button");
    b.type = "button"; b.dataset.id = g.id;
    b.style.setProperty("--c", COLORES_AREA[area % COLORES_AREA.length]);
    b.textContent = g.t.split(" · ")[0];
    if(MATERIAL[g.id]) b.append(nodo("span", MATERIAL[g.id].map((m) => m[0]).join(""), "iconos"));
    b.onclick = () => irA(g.id);
    nav.append(b);
  });
}
function irA(id){
  document.querySelectorAll("#protoBody details").forEach(d => d.open = d.id === "g_" + id);
  marcarActual(id);
  document.getElementById("g_" + id).scrollIntoView();
}
function marcarActual(id){
  document.querySelectorAll("#indice button").forEach(b => {
    b.setAttribute("aria-current", String(b.dataset.id === id));
    if(b.dataset.id === id) b.scrollIntoView({ block: "nearest" });
  });
}
/* La marca sigue a la tarjeta que se abre tocando su título. */
document.addEventListener("toggle", e => {
  if(e.target.open && e.target.matches?.("#protoBody details") &&
     document.querySelectorAll("#protoBody details[open]").length === 1) marcarActual(e.target.id.slice(2));
}, true);
function actualizarProgreso(){
  document.querySelectorAll("#indice button").forEach(b => {
    const g = GRUPOS.find(g => g.id === b.dataset.id);
    b.classList.toggle("hecha", calificada(g));
    b.classList.toggle("omitida", !g.out.some(aplicada));
  });
  const activos=GRUPOS.filter(g=>g.out.some(aplicada)); const hechos=activos.filter(calificada).length;
  document.getElementById("protoProgreso").textContent = hechos + " de " + activos.length + " subpruebas con calificación";
}
function plegarTodo(abrir){ document.querySelectorAll("#protoBody details").forEach(d => d.open = abrir); }
