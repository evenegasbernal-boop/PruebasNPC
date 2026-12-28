"""Extrae los cortes del perfil Peña-Casanova Revisado desde los PDF originales (texto con coordenadas).
Requiere pdftotext (poppler) y los PDF en ref/baremos/. Genera src/revisado.js.
G1 = perfil abreviado <50 media-alta; G2, G3, G4 = 50-70 baja, media y alta (perfil completo).
Niveles: Inferior < P5 (zona "Deficitario"); Mínimo P5-P25; Medio P30-P75; Máximo P80 o más."""
import collections, html, json, re, subprocess
from pathlib import Path

PERCENTILES = {True: [5, 10, 15, 20, 25, 30, 40, 50, 60, 70, 75, 80, 90, 95],
               False: [5, 10, 20, 30, 40, 50, 60, 70, 80, 90, 95]}
NUM = re.compile(r'^>?\(?(\d+)(?:-\d+)?\)?→?$')

def paginas(f):
    x = subprocess.run(['pdftotext', '-bbox', f, '-'], capture_output=True, text=True, check=True).stdout
    pat = r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="[\d.]+">(.*?)</word>'
    return [[((float(a) + float(c)) / 2, float(b), html.unescape(t)) for a, b, c, t in re.findall(pat, p)]
            for p in x.split('<page ')[1:]]

def filas(nombre, corto):
    """[(etiqueta, {percentil: PD}, celdas_entre_paréntesis)] en el orden impreso."""
    pcs, out, cols = PERCENTILES[corto], [], None
    for W in paginas(f'ref/baremos/{nombre}.pdf'):
        rows = collections.defaultdict(list)
        for w in W:
            rows[round(w[1])].append(w)
        cab = None
        for y in sorted(rows):
            r = sorted(rows[y])
            if r[0][2] == 'SUBTEST':
                cab = [x for x, _, t in r if t.isdigit()]
                assert [int(t) for _, _, t in r if t.isdigit()] == pcs, (nombre, r)
                cols = cab
                continue
            if not cab:
                continue
            borde = cols[0] - 7
            cero = next((x for x, _, t in r if t == '0' and x > 140), None)
            if cero is None:
                continue
            etiqueta = ' '.join(t for x, _, t in r if x < cero - 5)
            celdas, dudosa = {}, False
            for x, _, t in r:
                m = NUM.match(t)
                if not m or x < borde or x > cols[-1] + 12:
                    continue
                i = min(range(len(cols)), key=lambda k: abs(cols[k] - x))
                celdas[pcs[i]] = int(m[1])
                dudosa |= t.startswith('(')
            out.append((etiqueta, celdas, dudosa))
    return out

def cortes(celdas):
    def primero(desde):
        return next((celdas[p] for p in sorted(celdas) if p >= desde), None)
    t = [primero(5), primero(30), primero(80)]
    return None if None in t else t

# Orden de las 55 subpruebas de la calculadora = orden de filas del perfil abreviado.
claves = [s for a in re.findall(r'out:\s*(\[[^\]]+\])',
          Path('src/app.js').read_text().split('const GRUPOS = [')[1].split('/* ---------- Lógica')[0])
          for s in json.loads(a) if s != 'Palabras con P · V36']
# Etiquetas del perfil completo, en el mismo orden.
COMPLETO = """Fluencia y gramática|Contenido informativo|Orientación en persona|Orientación en espacio|Orientación en tiempo
Dígitos directos|Dígitos inversos|Series en orden directo|Series en orden directo T|Series en orden inverso|Series en orden inverso T
Repetición de logotomos|Repetición de palabras|Demonimación de imágenes|Denominación de imágenes T|Respuesta denominando|Respuesta denominando T
Evocación categorial de animales (1 min)|Comprensión de ejecución de órdenes|Material verbal complejo|Material verbal complejo T
Lectura de logotomos|Lectura de logotomos T|Lectura de texto|Comprensión de logotomos|Comprensión de logotomos T
Comprensión de frases y textos|Comprensión de frases y textos T|Mecánica de la escritura (mano derecha)|Dictado de logotomos|Dictado de logotomos T
Denominación escrita|Denominación escrita T|Gesto simbólico-orden (D)|Gesto simbólico-orden (I)|Gesto simbólico-imitación (D)|Gesto simbólico-imitación (I)
Imitación de posturas (bilateral)|Secuencias de posturas (D)|Secuencias de posturas (I)|Praxis constructiva gráfica-copia|Praxis constructiva gráfica-copia T
Imágenes superpuestas|Imágenes superpuestas T|Memoria de textos inmediata (evocación)|Memoria de textos inmediata (preguntas)
Memoria de textos diferida (evocación)|Memoria de textos diferida (preguntas)|Memoria visual de reproducción diferida|Problemas aritméticos|Problemas aritméticos T
Semejanzas-abstracción|Clave de números|Cubos|Cubos T""".replace('\n', '|').split('|')
assert len(claves) == len(COMPLETO) == 55

grupos = []
f1 = filas('menos50E', True)
assert len(f1) == 55, [f[0] for f in f1]
grupos.append(f1)
for nombre in ('ec2n', 'ec4n', 'ec3n'):   # encabezados: Grupo 2, Grupo 3, Grupo 4
    d = {f[0]: f for f in filas(nombre, False)}
    faltan = [e for e in COMPLETO if e not in d]
    assert not faltan, (nombre, faltan, list(d))
    grupos.append([d[e] for e in COMPLETO])

datos = []
for i, clave in enumerate(claves):
    fila = []
    for g, grupo in enumerate(grupos):
        etiqueta, celdas, dudosa = grupo[i]
        t = None if dudosa else cortes(celdas)
        if t is None or t != sorted(t):
            print(f'sin clasificación: G{g+1} {clave} {celdas}')
            t = None
        fila.append(t)
    datos.append((clave, fila))
Path('src/revisado.js').write_text('// Generado por extraer.py desde los PDF originales · G1 a G4\nconst REVISADO = {\n'
    + ',\n'.join(f'  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v)}' for k, v in datos) + '\n};\n')
print('ok', len(datos))
