#!/usr/bin/env python3
"""Recalcula y verifica un reporte de Aprendizaje de Palabras (BNE, Artiola i Fortuny 1999)
con normas NEURONORMA, y calcula todos los índices de proceso que el informe necesita.

Uso:
    python3 analizar_reporte.py ENTRADA.json [--salida resultados.json] [--modo-serial 1|avg]

ENTRADA puede ser:
  * el archivo de avance que descarga la calculadora ("Descargar avance (.json)"), o
  * un datos.json transcrito a mano desde el .docx / PDF / foto del reporte
    (esquema en references/esquema_datos_manual.md).

Imprime un resumen legible y escribe el JSON completo de resultados. No usa red ni librerías
externas; todo cálculo es determinista y replica la lógica de la calculadora.
"""
import json
import math
import sys
import argparse
from pathlib import Path
from statistics import NormalDist

AQUI = Path(__file__).resolve().parent
REF = AQUI.parent / "references"

LISTA_A = ["Abuelo", "Jirafa", "Pierna", "Cama", "Hipopótamo", "Sofá", "Ojo", "Madre", "Sillón",
           "Cebra", "Tío", "Mano", "Armario", "Pantera", "Primo", "Nariz"]
LISTA_B = ["Piano", "Elefante", "Camisa", "Cabeza", "Leopardo", "Violín", "Pie", "Falda", "Dedo",
           "Oso", "Vestido", "Trompeta", "Rinoceronte", "Abrigo", "Oreja", "Tambor"]
CATEGORIAS = {
    "Animales": ["Jirafa", "Hipopótamo", "Cebra", "Pantera"],
    "Familiares": ["Abuelo", "Madre", "Tío", "Primo"],
    "Muebles": ["Cama", "Sofá", "Sillón", "Armario"],
    "Partes del cuerpo": ["Pierna", "Ojo", "Mano", "Nariz"],
}
CAT_DE = {w: c for c, ws in CATEGORIAS.items() for w in ws}
RECON = [(1, "Primo", "Diana"), (2, "Oreja", "ListaB-comun"), (3, "Violín", "ListaB-otra"),
         (4, "Jabón", "SinRelacion"), (5, "Lombriz", "Fonetica"), (6, "Padre", "Prototipo"),
         (7, "Armario", "Diana"), (8, "Árbol", "SinRelacion"), (9, "Primor", "Fonetica"),
         (10, "Ojo", "Diana"), (11, "Jirafa", "Diana"), (12, "Abrigo", "ListaB-otra"),
         (13, "Elefante", "ListaB-comun"), (14, "Coma", "Fonetica"), (15, "Abuelo", "Diana"),
         (16, "Libro", "SinRelacion"), (17, "Hipopótamo", "Diana"), (18, "Película", "SinRelacion"),
         (19, "Ajo", "Fonetica"), (20, "Pierna", "Diana"), (21, "Cuchara", "SinRelacion"),
         (22, "Brazo", "Prototipo"), (23, "Sillón", "Diana"), (24, "Tambor", "Prototipo"),
         (25, "Madre", "Diana"), (26, "Cantera", "Fonetica"), (27, "Pie", "ListaB-comun"),
         (28, "Cebra", "Diana"), (29, "Aspirina", "SinRelacion"), (30, "Mano", "Diana"),
         (31, "Cama", "Diana"), (32, "Tigre", ""), (33, "Hipódromo", ""), (34, "Tío", "Diana"),
         (35, "Pantera", "Diana"), (36, "Oso", ""), (37, "Piedra", ""), (38, "Pimienta", ""),
         (39, "Nariz", "Diana"), (40, "Camisa", ""), (41, "Mesa", ""), (42, "Sofá", "Diana"),
         (43, "Lío", ""), (44, "Serrucho", "")]
DIANAS = {n for n, _, c in RECON if c == "Diana"}
FP_CATS = {"ListaB-comun": 4, "ListaB-otra": 4, "Prototipo": 4, "Fonetica": 8, "SinRelacion": 8}
SCORE_KEYS = ["Lis1", "LisE5", "LisApr", "LisB", "LisCPLib", "LisCPPist", "LisLPLib", "LisLPPist", "LisDis"]
NOMBRES = {"Lis1": "Ensayo 1", "LisE5": "Ensayo 5", "LisApr": "Total ensayos 1-5", "LisB": "Lista B",
           "LisCPLib": "Recuerdo libre corto plazo", "LisCPPist": "Recuerdo con claves corto plazo",
           "LisLPLib": "Recuerdo libre largo plazo", "LisLPPist": "Recuerdo con claves largo plazo",
           "LisDis": "Discriminación (reconocimiento)"}
PCT_TO_SE = {10: 6, 20: 8, 30: 9, 40: 9, 50: 10, 60: 11, 70: 11, 80: 12, 90: 14, 95: 15}

NORMAS = json.loads((REF / "normas_neuronorma.json").read_text(encoding="utf-8"))
PCTS = NORMAS["percentiles"]
GRUPOS = NORMAS["grupos"]


# ---------------------------------------------------------------- normas (réplica exacta de la calculadora)
def parse_cell(s):
    if s is None:
        return None
    s = str(s).strip().replace(",", ".")
    import re
    if (m := re.fullmatch(r"[≥>]\s*(\d+(?:\.\d+)?)", s)):
        return (float(m[1]), math.inf)
    if (m := re.fullmatch(r"[≤<]\s*(\d+(?:\.\d+)?)", s)):
        return (-math.inf, float(m[1]))
    if (m := re.fullmatch(r"(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)", s)):
        return (float(m[1]), float(m[2]))
    if (m := re.fullmatch(r"(\d+(?:\.\d+)?)", s)):
        return (float(m[1]), float(m[1]))
    return None


def parsed_row(row):
    defs = []
    for i, c in enumerate(row):
        r = parse_cell(c)
        if r:
            defs.append({"i": i, "p": PCTS[i], "lo": r[0], "hi": r[1]})
    if defs:
        if defs[0]["i"] == 0 and math.isfinite(defs[0]["lo"]):
            defs[0]["lo"] = -math.inf
        defs[-1]["hi"] = math.inf
    return defs


def percentile_for(row, x):
    if row is None or x is None:
        return None
    defs = parsed_row(row)
    if not defs:
        return None
    en = [d for d in defs if d["lo"] <= x <= d["hi"]]
    if en:
        return max(d["p"] for d in en)
    below = [d for d in defs if d["hi"] < x]
    return max(d["p"] for d in below) if below else defs[0]["p"]


def pct_label(p):
    return "—" if p is None else ("P≤10" if p == 10 else ("P≥95" if p == 95 else f"P{p}"))


def classify(p):
    if p is None:
        return ""
    return "Inferior" if p <= 20 else "Límite" if p <= 30 else "Medio" if p <= 70 else "Superior"


def scaled_for(p):
    if p is None:
        return None
    se = PCT_TO_SE[p]
    T = round(50 + 10 * (se - 10) / 3)
    pre = "≤" if p == 10 else ("≥" if p == 95 else "")
    return {"escalar": se, "T": T, "escalar_txt": f"{pre}{se}", "T_txt": f"{pre}{T}"}


def rep_value(lo, hi):
    if not math.isfinite(lo):
        return hi
    if not math.isfinite(hi):
        return lo
    return (lo + hi) / 2


def value_at_pct(row, idx=4):
    vals = []
    for c in row:
        r = parse_cell(c)
        vals.append(rep_value(*r) if r else None)
    if vals[idx] is not None:
        return vals[idx]
    l = idx - 1
    while l >= 0 and vals[l] is None:
        l -= 1
    r = idx + 1
    while r < len(vals) and vals[r] is None:
        r += 1
    if l >= 0 and r < len(vals):
        return vals[l] + (vals[r] - vals[l]) * (idx - l) / (r - l)
    if l >= 0:
        return vals[l]
    if r < len(vals):
        return vals[r]
    return None


def p50_curve(g):
    t = g["tabla"]
    r1 = lambda v: None if v is None else round(v * 10) / 10
    e1, e5, tot = value_at_pct(t["Lis1"]), value_at_pct(t["LisE5"]), value_at_pct(t["LisApr"])
    mids = [None, None, None]
    if e1 is not None and e5 is not None:
        mids = [e1 + (e5 - e1) * w for w in (0.45, 0.72, 0.9)]
        if tot is not None:
            adj = (tot - e1 - e5 - sum(mids)) / 3
            mids = [min(max(v + adj, e1), e5) for v in mids]
    vals = [e1, *mids, e5] + [value_at_pct(t[k]) for k in ("LisB", "LisCPLib", "LisCPPist", "LisLPLib", "LisLPPist")]
    return [r1(v) for v in vals]


def group_for_age(age):
    if age is None or age < 18:
        return None
    for g in GRUPOS:
        a, b = map(int, g["rango"].split("-"))
        if a <= age <= b:
            return g["id"]
    return "G8" if age > 75 else None


# ---------------------------------------------------------------- lectura de entradas
def num(v):
    if v is None or v == "":
        return None
    try:
        return float(str(v).replace(",", "."))
    except ValueError:
        return None


def leer_avance(state):
    """Convierte el .json de avance de la calculadora al formato interno."""
    mapa = json.loads((REF / "mapa_campos.json").read_text(encoding="utf-8"))["campos"]
    f = state.get("fields", {})
    avisos = []
    faltan = [k for k in mapa if k not in f]
    if len(faltan) > 20:
        avisos.append(f"El avance no contiene {len(faltan)} campos esperados: la calculadora pudo cambiar de versión; "
                      "verificar contra el .docx antes de confiar en el análisis.")
    orden = {"A": [[None] * 16 for _ in range(5)], "B": [[None] * 16]}
    pers = {"A": [None] * 5, "B": [None]}
    intr = {"A": [None] * 5, "B": [None]}
    recuerdo = {b: [] for b in ("RCPL", "RCPP", "RLPL", "RLPP")}
    pers_bloque, intr_bloque = {}, {}
    recon_si, recon_cat = {}, {}
    for k, d in mapa.items():
        v = f.get(k)
        t = d["tipo"]
        if t == "orden":
            orden[d["lista"]][d["ensayo"] - 1][d["pos"] - 1] = num(v)
        elif t == "perseveraciones" and "lista" in d:
            pers[d["lista"]][d["ensayo"] - 1] = num(v)
        elif t == "intrusiones" and "lista" in d:
            intr[d["lista"]][d["ensayo"] - 1] = num(v)
        elif t == "perseveraciones":
            pers_bloque[d["bloque"]] = num(v)
        elif t == "intrusiones":
            intr_bloque[d["bloque"]] = num(v)
        elif t == "recuerdo" and v is True:
            recuerdo[d["bloque"]].append(d["palabra"])
        elif t == "recon_si":
            recon_si[d["item"]] = bool(v)
        elif t == "recon_cat":
            recon_cat[d["item"]] = v if v is not None else None
    secuencias = {}
    for lista, palabras in (("A", LISTA_A), ("B", LISTA_B)):
        secs = []
        for ens in orden[lista]:
            pares = [(o, palabras[i]) for i, o in enumerate(ens) if o is not None]
            vals = [o for o, _ in pares]
            secs.append({"palabras": [w for _, w in sorted(pares, key=lambda x: x[0])],
                         "orden_duplicado": len(vals) != len(set(vals))})
        secuencias[lista] = secs
    cats = {n: (recon_cat.get(n) if recon_cat.get(n) is not None else c) for n, _, c in RECON}
    exp = [num(f.get(f"exp-{i}")) for i in range(10)]
    return {
        "fuente": "avance_calculadora",
        "guardado": state.get("savedAt"),
        "paciente": {"edad": num(f.get("p-edad")), "sexo": f.get("p-sexo") or None,
                     "escolaridad": num(f.get("p-escolaridad")), "fecha": f.get("p-fecha") or None,
                     "grupo": f.get("grupoNorma") or None},
        "secuencias_A": [s["palabras"] for s in secuencias["A"]],
        "orden_duplicado_A": [s["orden_duplicado"] for s in secuencias["A"]],
        "secuencia_B": secuencias["B"][0]["palabras"],
        "perseveraciones_A": pers["A"], "intrusiones_A": intr["A"],
        "perseveraciones_B": pers["B"][0], "intrusiones_B": intr["B"][0],
        "recuerdo": recuerdo,
        "perseveraciones_recuerdo": pers_bloque, "intrusiones_recuerdo": intr_bloque,
        "reconocimiento": {"si": sorted(n for n, s in recon_si.items() if s), "categorias": cats},
        "curva_esperada": exp if any(v is not None for v in exp) else None,
        "analisis_previo": (f.get("geminiAnalisis") or "").strip() or None,
        "modo_serial": f.get("radio:serialMode") or "1",
        "avisos_lectura": avisos,
    }


def leer_manual(d):
    """Datos transcritos a mano (ver references/esquema_datos_manual.md)."""
    avisos = []
    out = {"fuente": "transcripcion_manual", "paciente": d.get("paciente", {}),
           "perseveraciones_A": d.get("perseveraciones_A") or [None] * 5,
           "intrusiones_A": d.get("intrusiones_A") or [None] * 5,
           "perseveraciones_B": d.get("perseveraciones_B"), "intrusiones_B": d.get("intrusiones_B"),
           "perseveraciones_recuerdo": d.get("perseveraciones_recuerdo", {}),
           "intrusiones_recuerdo": d.get("intrusiones_recuerdo", {}),
           "curva_esperada": d.get("curva_esperada"), "analisis_previo": d.get("analisis_previo"),
           "modo_serial": d.get("modo_serial", "1"), "reportado": d.get("reportado"),
           "avisos_lectura": avisos}
    if d.get("secuencias_A"):
        out["secuencias_A"] = d["secuencias_A"]
    else:
        out["conteos_A"] = d.get("ensayos_A")
        avisos.append("Sin secuencias de recuerdo de Lista A: no se pueden calcular agrupamiento, posición serial "
                      "ni consistencia palabra a palabra.")
    out["orden_duplicado_A"] = [False] * 5
    if isinstance(d.get("listaB"), list):
        out["secuencia_B"] = d["listaB"]
    else:
        out["conteo_B"] = d.get("listaB")
    rec = {}
    for b in ("RCPL", "RCPP", "RLPL", "RLPP"):
        v = d.get(b)
        if isinstance(v, list):
            rec[b] = v
        else:
            rec[b] = None
            out.setdefault("conteos_recuerdo", {})[b] = v
    out["recuerdo"] = rec
    r = d.get("reconocimiento") or {}
    if "si" in r:
        cats = {n: c for n, _, c in RECON}
        cats.update({int(k): v for k, v in (r.get("categorias") or {}).items()})
        out["reconocimiento"] = {"si": sorted(int(x) for x in r["si"]), "categorias": cats}
    else:
        out["reconocimiento_resumen"] = r
    return out


# ---------------------------------------------------------------- índices
def slope(ys):
    xs = list(range(1, len(ys) + 1))
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    den = sum((x - mx) ** 2 for x in xs)
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / den if den else 0.0


def agrupamiento(seq):
    """Agrupamiento semántico y serial de una secuencia de recuerdo de Lista A."""
    seq = [w for w in seq if w in CAT_DE]
    r = len(seq)
    if r < 2:
        return None
    sem_obs = sum(1 for a, b in zip(seq, seq[1:]) if CAT_DE[a] == CAT_DE[b])
    m = {}
    for w in seq:
        m[CAT_DE[w]] = m.get(CAT_DE[w], 0) + 1
    sem_esp = sum(k * (k - 1) for k in m.values()) / r  # esperado por azar en una permutación aleatoria
    pos = [LISTA_A.index(w) for w in seq]
    ser_fwd = sum(1 for a, b in zip(pos, pos[1:]) if b - a == 1)
    ser_any = sum(1 for a, b in zip(pos, pos[1:]) if abs(b - a) == 1)
    return {"recordadas": r, "pares_semanticos": sem_obs, "pares_semanticos_azar": round(sem_esp, 2),
            "razon_semantica": round(sem_obs / sem_esp, 2) if sem_esp else None,
            "pares_seriales_hacia_delante": ser_fwd, "pares_seriales_cualquier_sentido": ser_any,
            "categorias_recuperadas": len(m)}


def zonas(seqs, modo):
    ens = [0] if modo == "1" else list(range(len(seqs)))
    pct = []
    for i, w in enumerate(LISTA_A):
        c = sum(1 for e in ens if w in seqs[e])
        pct.append(100 * c / len(ens))
    z = lambda a, b: sum(pct[a - 1:b]) / (b - a + 1)
    p, m, r = z(1, 4), z(5, 12), z(13, 16)
    return {"modo": "Ensayo 1" if modo == "1" else "Promedio 5 ensayos", "primacia": round(p, 1),
            "media": round(m, 1), "recencia": round(r, 1), "delta_primacia": round(p - m, 1),
            "delta_recencia": round(r - m, 1), "por_posicion": [round(x, 1) for x in pct]}


def sdt(hits, fp):
    nd = NormalDist()
    H = (hits + 0.5) / 17
    F = (fp + 0.5) / 29
    zH, zF = nd.inv_cdf(H), nd.inv_cdf(F)
    return {"tasa_aciertos": round(hits / 16, 3), "tasa_falsas_alarmas": round(fp / 28, 3),
            "d_prima": round(zH - zF, 2), "criterio_c": round(-(zH + zF) / 2, 2),
            "nota": "Corrección log-lineal (Hautus, 1995). Índices descriptivos: NEURONORMA no publica normas para d' ni c."}


def analizar(D, modo_serial=None):
    res = {"avisos_calidad": list(D.get("avisos_lectura", []))}
    av = res["avisos_calidad"]
    pac = D.get("paciente", {})
    edad, esc = num(pac.get("edad")), num(pac.get("escolaridad"))

    # --- puntuaciones directas
    seqA = D.get("secuencias_A")
    if seqA:
        ensayos = [len([w for w in s if w in LISTA_A]) for s in seqA]
        for i, s in enumerate(seqA):
            if len(s) != len(set(s)):
                av.append(f"Ensayo {i + 1}: hay palabras repetidas en la secuencia (¿perseveraciones capturadas como aciertos?).")
            if [w for w in s if w not in LISTA_A]:
                av.append(f"Ensayo {i + 1}: palabras que no pertenecen a Lista A en la secuencia: {[w for w in s if w not in LISTA_A]}.")
        for i, dup in enumerate(D.get("orden_duplicado_A", [])):
            if dup:
                av.append(f"Ensayo {i + 1}: hay números de orden repetidos; el orden de recuerdo de ese ensayo es ambiguo.")
    else:
        ensayos = [int(x) if x is not None else 0 for x in (D.get("conteos_A") or [0] * 5)]
    seqB = D.get("secuencia_B")
    lisB = len(seqB) if seqB is not None else int(num(D.get("conteo_B")) or 0)
    rec = D.get("recuerdo", {})
    conteo = lambda b: len(rec[b]) if rec.get(b) is not None else int(num((D.get("conteos_recuerdo") or {}).get(b)) or 0)

    recon = D.get("reconocimiento")
    if recon:
        cats = recon["categorias"]
        si = set(recon["si"])
        hits = sum(1 for n in si if cats.get(n) == "Diana")
        fp_cat = {k: 0 for k in FP_CATS}
        sin_cat = []
        for n in si:
            c = cats.get(n)
            if c in fp_cat:
                fp_cat[c] += 1
            elif c != "Diana":
                sin_cat.append(n)
        mal_diana = [n for n in DIANAS if cats.get(n) != "Diana"]
        if mal_diana:
            av.append(f"Ítems diana sin categoría 'Diana' en el reporte: {mal_diana}; sus 'Sí' no cuentan como aciertos.")
        fp_calc = sum(fp_cat.values())
        dis_calc = (1 - (fp_calc + 16 - hits) / 44) * 100
        fp_real = sum(1 for n in si if n not in DIANAS)
        hits_real = sum(1 for n in si if n in DIANAS)
        dis_real = (1 - (fp_real + 16 - hits_real) / 44) * 100
        if sin_cat:
            nombres = {n: w for n, w, _ in RECON}
            av.append("Reconocimiento: el paciente respondió 'Sí' a distractores SIN categoría asignada "
                      f"({', '.join(f'{n} {nombres[n]}' for n in sorted(sin_cat))}). La calculadora no los cuenta como "
                      f"falsos positivos: LisDis reportado = {dis_calc:.1f} pero la discriminación real es {dis_real:.1f}. "
                      "Asignar su categoría en la calculadora y reexportar.")
        reconoc = {"aciertos": hits_real, "fallos": 16 - hits_real, "falsos_positivos": fp_real,
                   "fp_por_categoria": fp_cat, "fp_sin_categoria": sorted(sin_cat),
                   "discriminacion_calculadora": round(dis_calc, 1), "discriminacion_real": round(dis_real, 1),
                   "dianas_no_reconocidas": [w for n, w, _ in RECON if n in DIANAS and n not in si],
                   "falsos_positivos_items": [f"{n} {w}" for n, w, _ in RECON if n in si and n not in DIANAS]}
        reconoc.update(sdt(hits_real, fp_real))
        lisDis = round(dis_real, 1)
    else:
        rr = D.get("reconocimiento_resumen") or {}
        hits_real = rr.get("aciertos")
        fp_real = rr.get("falsos_positivos")
        reconoc = {"aciertos": hits_real, "falsos_positivos": fp_real, "fp_por_categoria": rr.get("fp_por_categoria")}
        if hits_real is not None and fp_real is not None:
            lisDis = round((1 - (fp_real + 16 - hits_real) / 44) * 100, 1)
            reconoc.update(sdt(hits_real, fp_real))
        else:
            lisDis = num(rr.get("LisDis"))
            av.append("Reconocimiento sin aciertos/falsos positivos: no se puede verificar LisDis ni calcular sesgo de respuesta.")
    res["reconocimiento"] = reconoc

    s = {"Lis1": ensayos[0], "LisE5": ensayos[4], "LisApr": sum(ensayos), "LisB": lisB,
         "LisCPLib": conteo("RCPL"), "LisCPPist": conteo("RCPP"), "LisLPLib": conteo("RLPL"),
         "LisLPPist": conteo("RLPP"), "LisDis": lisDis}

    # --- grupo normativo
    gid = pac.get("grupo") or group_for_age(edad)
    if pac.get("grupo") and edad is not None and group_for_age(edad) and group_for_age(edad) != pac.get("grupo"):
        av.append(f"El grupo normativo del reporte ({pac.get('grupo')}) no corresponde a la edad {edad:g} "
                  f"(le corresponde {group_for_age(edad)}). Percentiles recalculados con {group_for_age(edad)}.")
        gid = group_for_age(edad)
    g = next((x for x in GRUPOS if x["id"] == gid), None)
    if edad is not None and edad < 18:
        av.append("Menor de 18 años: NEURONORMA no tiene normas; no interpretar percentiles.")
    if edad is not None and edad > 75:
        av.append("Edad ≥76: se usa G8 (69-75), que incluye esos casos; los percentiles pueden sobrestimar la dificultad.")
    if g and esc is not None:
        z = (esc - g["escM"]) / g["escDE"]
        if abs(z) > 1:
            av.append(f"Escolaridad a {z:+.1f} DE de la media del grupo ({g['escM']} ± {g['escDE']}): "
                      + ("percentiles probablemente subestiman el rendimiento." if z < 0 else
                         "percentiles medios podrían representar un descenso respecto a lo esperable para su escolaridad."))
    if g and not g.get("n"):
        av.append(f"El grupo {g['id']} no indica n en la tabla de origen.")
    res["grupo"] = {k: g[k] for k in ("id", "rango", "edadM", "edadDE", "escM", "escDE")} | {"n": g.get("n")} if g else None

    tabla = {}
    for k in SCORE_KEYS:
        p = percentile_for(g["tabla"][k], s[k]) if g else None
        sc = scaled_for(p)
        tabla[k] = {"nombre": NOMBRES[k], "directa": s[k], "percentil": p, "percentil_txt": pct_label(p),
                    "clasificacion": classify(p), "escalar": sc["escalar_txt"] if sc else None,
                    "T": sc["T_txt"] if sc else None,
                    "P50_grupo": round(value_at_pct(g["tabla"][k]), 1) if g and value_at_pct(g["tabla"][k]) is not None else None}
    res["puntuaciones"] = tabla

    # --- comparación con lo reportado (si se transcribió)
    rep = D.get("reportado") or {}
    difs = []
    for k, v in (rep.get("directas") or {}).items():
        if k in s and num(v) is not None and abs(num(v) - s[k]) > 0.05:
            difs.append(f"{k}: reporte {v} vs recalculado {s[k]}")
    for k, v in (rep.get("percentiles") or {}).items():
        if k in tabla and v and str(v).replace(" ", "") != tabla[k]["percentil_txt"]:
            difs.append(f"Percentil {k}: reporte {v} vs recalculado {tabla[k]['percentil_txt']}")
    if difs:
        av.append("Discrepancias con el reporte: " + "; ".join(difs))

    # --- índices de proceso
    E1, E5 = ensayos[0], ensayos[4]
    rcl, rcp, rll, rlp = s["LisCPLib"], s["LisCPPist"], s["LisLPLib"], s["LisLPPist"]
    pct = lambda a, b: round(100 * a / b, 1) if b else None
    idx = {
        "curva": ensayos,
        "ganancia_E5_menos_E1": E5 - E1,
        "pendiente_regresion": round(slope(ensayos), 2),
        "mejor_ensayo": max(ensayos),
        "ensayo_de_maximo": ensayos.index(max(ensayos)) + 1,
        "caidas_entre_ensayos": [f"Ens{i + 1}→Ens{i + 2}: {ensayos[i]}→{ensayos[i + 1]}"
                                 for i in range(4) if ensayos[i + 1] < ensayos[i]],
        "interferencia_proactiva_B_menos_E1": lisB - E1,
        "interferencia_proactiva_pct": pct(lisB - E1, E1),
        "interferencia_retroactiva_RCPLib_menos_E5": rcl - E5,
        "retencion_corto_plazo_pct": pct(rcl, E5),
        "olvido_RLPLib_menos_RCPLib": rll - rcl,
        "retencion_largo_vs_corto_pct": pct(rll, rcl),
        "retencion_largo_vs_E5_pct": pct(rll, E5),
        "beneficio_claves_corto": rcp - rcl,
        "beneficio_claves_largo": rlp - rll,
        "reconocimiento_menos_RLPLib": (hits_real - rll) if hits_real is not None else None,
    }
    if rcp < rcl:
        av.append(f"Recuerdo con claves a corto plazo ({rcp}) menor que el libre ({rcl}): poco habitual; revisar captura.")
    if rlp < rll:
        av.append(f"Recuerdo con claves a largo plazo ({rlp}) menor que el libre ({rll}): poco habitual; revisar captura.")
    if hits_real is not None and hits_real < rll:
        av.append(f"Aciertos en reconocimiento ({hits_real}) menores que el recuerdo libre a largo plazo ({rll}): "
                  "patrón atípico (posible sesgo conservador, fatiga o error de captura).")
    res["indices"] = idx

    # --- análisis palabra a palabra
    if seqA:
        sets = [set(x) for x in seqA]
        nunca = [w for w in LISTA_A if not any(w in x for x in sets)]
        siempre = [w for w in LISTA_A if all(w in x for x in sets)]
        perdidas = sum(len(sets[i] - sets[i + 1]) for i in range(4))
        ganadas = sum(len(sets[i + 1] - sets[i]) for i in range(4))
        aprendidas = [w for w in LISTA_A if any(w in x for x in sets[:4]) and w not in sets[4]]
        cat_rec = {c: sum(sum(1 for w in ws if w in x) for x in sets) for c, ws in CATEGORIAS.items()}
        res["palabra_a_palabra"] = {
            "nunca_recordadas_en_A": nunca, "recordadas_en_los_5_ensayos": siempre,
            "palabras_perdidas_entre_ensayos": perdidas, "palabras_ganadas_entre_ensayos": ganadas,
            "recordadas_antes_pero_no_en_E5": aprendidas,
            "aciertos_por_categoria_en_5_ensayos_(max_20)": cat_rec,
        }
        if rec.get("RCPL") is not None and rec.get("RLPL") is not None:
            res["palabra_a_palabra"]["perdidas_de_RCPLib_a_RLPLib"] = [w for w in rec["RCPL"] if w not in rec["RLPL"]]
            res["palabra_a_palabra"]["recuperadas_en_RLPLib_no_en_RCPLib"] = [w for w in rec["RLPL"] if w not in rec["RCPL"]]
        res["agrupamiento"] = {f"Ens{i + 1}": agrupamiento(x) for i, x in enumerate(seqA)}
        modo = modo_serial or D.get("modo_serial") or "1"
        res["posicion_serial"] = {"ensayo_1": zonas(seqA, "1"), "promedio_5": zonas(seqA, "avg"),
                                  "modo_usado_en_reporte": "Ensayo 1" if modo == "1" else "Promedio 5 ensayos"}

    # --- errores
    sumar = lambda xs: sum(int(x) for x in xs if x is not None)
    pr, ir = D.get("perseveraciones_recuerdo", {}), D.get("intrusiones_recuerdo", {})
    res["errores"] = {
        "perseveraciones_A_por_ensayo": D.get("perseveraciones_A"), "intrusiones_A_por_ensayo": D.get("intrusiones_A"),
        "perseveraciones_A_total": sumar(D.get("perseveraciones_A") or []),
        "intrusiones_A_total": sumar(D.get("intrusiones_A") or []),
        "perseveraciones_B": D.get("perseveraciones_B"), "intrusiones_B": D.get("intrusiones_B"),
        "perseveraciones_recuerdo": pr, "intrusiones_recuerdo": ir,
        "intrusiones_total_recuerdo_diferido": sumar(ir.values()),
        "nota": "Sin normas NEURONORMA para errores: interpretar cualitativamente (tipo de intrusión, momento, persistencia).",
    }
    if all(x is None for x in (D.get("perseveraciones_A") or [None])) and not pr:
        av.append("Perseveraciones e intrusiones sin capturar: no se puede afirmar que no hubo errores.")

    # --- curva esperada
    if g:
        p50 = p50_curve(g)
        obt = ensayos + [lisB, rcl, rcp, rll, rlp]
        etiquetas = ["Ens 1", "Ens 2", "Ens 3", "Ens 4", "Ens 5", "Lista B", "RCP Lib", "RCP Pist", "RLP Lib", "RLP Pist"]
        res["curva_vs_P50"] = [{"punto": e, "obtenido": o, "P50": p, "diferencia": None if p is None else round(o - p, 1)}
                               for e, o, p in zip(etiquetas, obt, p50)]
        ce = D.get("curva_esperada")
        if ce:
            dif = [i for i, (a, b) in enumerate(zip(ce, p50)) if a is not None and b is not None and abs(a - b) > 1.5]
            if dif:
                av.append("La curva esperada del reporte se aparta >1,5 palabras del P50 NEURONORMA en: "
                          + ", ".join(etiquetas[i] for i in dif)
                          + ". Si la estimó la IA de la calculadora, no es un dato normativo publicado.")
    res["analisis_previo"] = D.get("analisis_previo")
    res["paciente"] = {k: pac.get(k) for k in ("edad", "sexo", "escolaridad", "fecha")}
    return res


def resumen(r):
    L = []
    L.append("=== VERIFICACIÓN Y AVISOS ===")
    L += [f"- {a}" for a in r["avisos_calidad"]] or ["- Sin incidencias detectadas."]
    g = r["grupo"]
    L.append(f"\n=== PUNTUACIONES (grupo {g['id'] + ' ' + g['rango'] if g else 'sin grupo'}) ===")
    for k, v in r["puntuaciones"].items():
        L.append(f"{k:10} {v['nombre']:34} PD={v['directa']!s:>5}  {v['percentil_txt']:>5}  {v['clasificacion']:9}"
                 f" Esc={v['escalar']}  T={v['T']}  (P50 grupo={v['P50_grupo']})")
    L.append("\n=== ÍNDICES DE PROCESO ===")
    L += [f"{k}: {v}" for k, v in r["indices"].items()]
    L.append("\n=== RECONOCIMIENTO ===")
    L += [f"{k}: {v}" for k, v in r["reconocimiento"].items()]
    if "palabra_a_palabra" in r:
        L.append("\n=== PALABRA A PALABRA ===")
        L += [f"{k}: {v}" for k, v in r["palabra_a_palabra"].items()]
        L.append("\n=== AGRUPAMIENTO (razón semántica >1 = agrupa más que el azar) ===")
        L += [f"{k}: {v}" for k, v in r["agrupamiento"].items()]
        L.append("\n=== POSICIÓN SERIAL ===")
        L += [f"{k}: {v}" for k, v in r["posicion_serial"].items()]
    L.append("\n=== ERRORES ===")
    L += [f"{k}: {v}" for k, v in r["errores"].items()]
    if "curva_vs_P50" in r:
        L.append("\n=== CURVA OBTENIDA vs P50 NEURONORMA ===")
        L += [f"{x['punto']:9} obtenido={x['obtenido']!s:>4}  P50={x['P50']!s:>5}  dif={x['diferencia']}" for x in r["curva_vs_P50"]]
    if r.get("analisis_previo"):
        L.append("\n=== ANÁLISIS PREVIO EN EL REPORTE (auditar afirmación por afirmación) ===")
        L.append(r["analisis_previo"])
    return "\n".join(L)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("entrada")
    ap.add_argument("--salida", default=None)
    ap.add_argument("--modo-serial", choices=["1", "avg"], default=None)
    a = ap.parse_args()
    data = json.loads(Path(a.entrada).read_text(encoding="utf-8"))
    D = leer_avance(data) if data.get("app") == "bne-aprendizaje-palabras" else leer_manual(data)
    r = analizar(D, a.modo_serial)
    salida = Path(a.salida) if a.salida else Path(a.entrada).with_name(Path(a.entrada).stem + "_analisis.json")
    salida.write_text(json.dumps(r, ensure_ascii=False, indent=2), encoding="utf-8")
    print(resumen(r))
    print(f"\n[Resultados completos: {salida}]")


if __name__ == "__main__":
    sys.exit(main())
