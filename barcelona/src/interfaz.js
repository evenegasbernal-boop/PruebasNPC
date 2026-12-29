const $ = (id) => document.getElementById(id);
function nodo(tag, text = "", cls = "") {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = text;
  return e;
}
function boton(t, fn) {
  const b = nodo("button", t);
  b.onclick = fn;
  return b;
}
document.addEventListener(
  "keydown",
  () => document.body.classList.add("teclado"),
  true,
);
document.addEventListener(
  "pointerdown",
  () => document.body.classList.remove("teclado"),
  true,
);
const APP = "tbr_perfil_unificado",
  TEST = "Barcelona_Abreviado";
const inicial = () => ({
  inicioEspera: 0,
  datos: {},
  pd: {},
  auto: {},
  extras: [],
  proto: {},
  head: {},
  omitidas: [],
  modoPD: {},
  notas: {},
  vista: "proto",
  norma: "",
  manual: "",
});
let store = inicial(),
  timer,
  dirty = false,
  pendiente = false,
  actual,
  camposEnCarga = false;
$("tramos").textContent =
  "Escolaridad (años) · " +
  ESCOLARIDAD.map(
    ([n, x], i) =>
      n +
      " " +
      x +
      (ESCOLARIDAD[i + 1] ? "–" + (ESCOLARIDAD[i + 1][1] - 1) : "+"),
  ).join(" · ");
function seleccionar() {
  const d = store.datos,
    a = isoADate(d.nac),
    b = isoADate(d.fecha);
  const edad = a && b && d.nac <= hoyIso() ? edadCronologica(a, b) : null;
  const e = EDADES.find(
    ([, x, y]) => edad && edad.anios >= x && edad.anios <= y,
  )?.[0];
  const esc = /^\d+$/.test(d.esc)
    ? ESCOLARIDAD.filter(([, x]) => +d.esc >= x).at(-1)?.[0]
    : null;
  const coincide = (c) => c.e === e && c.esc.includes(esc);
  const disponibles = catalogo.filter(coincide);
  const auto = disponibles.find((c) => !store.norma || c.f === store.norma);
  const manual = catalogo.find((c) => c.id === store.manual);
  actual = disponibles.length ? manual || auto : null;
  store.edad = e;
  store.esc = esc;
  store.edadExacta = edadTexto(edad);
  store.modo = manual || store.norma ? "Manual" : "Automático";
  store.baremo = actual?.id || "";
  store.normaUsada = normas[actual?.f || store.norma] || "";
  let aviso =
    d.nac > hoyIso()
      ? "El nacimiento no puede ser futuro."
      : a && b && !edad
        ? "La fecha de evaluación es anterior al nacimiento"
        : !edad || !esc
          ? "Complete las dos fechas y la escolaridad en años."
          : "";
  if (!actual)
    aviso +=
      " Sin baremo para esta combinación. Solo PD, sin niveles. De 20 a 49 años con escolaridad media o alta, de 50 a 70 con cualquier escolaridad y desde 71 con baja o alta.";
  else if (!coincide(actual))
    aviso = "El baremo manual no corresponde a la edad o escolaridad.";
  store.aviso = [aviso, actual?.nota].filter(Boolean).join(" ");
  const info = [
    store.edadExacta,
    store.modo,
    store.normaUsada,
    actual?.titulo || "Sin baremo",
  ]
    .filter(Boolean)
    .join(" · ");
  if ($("normInfo").textContent !== info) {
    $("normInfo").classList.add("flash");
    setTimeout(() => $("normInfo").classList.remove("flash"), 850);
  }
  $("normInfo").textContent = info;
  $("avisoEdad").textContent = store.aviso;
  $("norma").value = store.norma;
  const sel = $("baremo");
  sel.replaceChildren(
    new Option(
      "Automático · " +
        (store.edadExacta || "sin edad") +
        " · " +
        (auto?.titulo || "sin baremo"),
      "",
    ),
  );
  for (const c of catalogo)
    if (!store.norma || c.f === store.norma)
      sel.add(new Option(normas[c.f] + " · " + c.titulo, c.id));
  sel.value = store.manual;
  sel.dispatchEvent(new Event("change", { bubbles: true }));
}
$("norma").onchange = () => {
  store.norma = $("norma").value;
  store.manual = "";
  seleccionar();
  programarGuardado();
};
$("baremo").onchange = () => {
  if ((store.manual || "") !== $("baremo").value) {
    store.manual = $("baremo").value;
    if (store.manual) store.norma = store.manual[0];
    seleccionar();
    programarGuardado();
    return;
  }
  perfil();
  informe();
};
const campos = {
  nombre: "Paciente",
  nac: "Nacimiento",
  fecha: "Evaluación",
  esc: "Años de escolaridad",
  exp: "Expediente",
  eval: "Evaluador",
  sexo: "Sexo",
  escuela: "Escuela",
  lateralidad: "Lateralidad",
  motivo: "Motivo de consulta",
  obs: "Observaciones",
};
for (const [k, t] of Object.entries(campos)) {
  const l = nodo("label", t),
    input = nodo(["motivo", "obs"].includes(k) ? "textarea" : "input");
  input.id = "d_" + k;
  if (k === "esc") {
    input.type = "number";
    input.min = 0;
    input.inputMode = "numeric";
  }
  const fecha = ["nac", "fecha"].includes(k);
  if (fecha) npFechaInit(input, { maxHoy: k === "nac", etiqueta: t });
  input.oninput = input.onchange = () => {
    if (camposEnCarga || store.datos[k] === input.value) return;
    store.datos[k] = input.value;
    if (fecha) {
      store.manual = store.norma = "";
    }
    if (fecha || k === "esc") seleccionar();
    programarGuardado();
  };
  l.append(input);
  $(["nombre", "nac", "fecha", "esc"].includes(k) ? "campos" : "otros").append(
    l,
  );
}
if (navigator.onLine)
  npCargarFlatpickr().then((ok) => {
    if (ok)
      for (const k of ["nac", "fecha"])
        npFechaInit($("d_" + k), { maxHoy: k === "nac", etiqueta: campos[k] });
  });

const aplicada = (k) => !store.omitidas.includes(k);
function casilla(keys, title) {
  const l = nodo("label", "", "switch"),
    c = nodo("input"),
    s = nodo("span");
  c.type = "checkbox";
  c.setAttribute("aria-label", "Aplicada · " + title);
  l.append(c, s);
  l.onclick = (e) => e.stopPropagation();
  l.sync = () => {
    c.checked = keys.every(aplicada);
    c.indeterminate = !c.checked && keys.some(aplicada);
    s.textContent = c.checked
      ? "Aplicada"
      : c.indeterminate
        ? "Parcial"
        : "No aplicada";
    const item = l.closest(".edit") || l.closest("summary")?.parentElement;
    item?.classList.toggle("off", !keys.some(aplicada));
  };
  c.onchange = () => {
    store.omitidas = store.omitidas.filter((k) => !keys.includes(k));
    if (!c.checked) store.omitidas.push(...keys);
    sincronizar();
    programarGuardado();
  };
  return l;
}
function sincronizar() {
  document.querySelectorAll(".switch").forEach((l) => l.sync());
  actualizarProgreso();
}
function dominios() {
  return S_20_49_ALTA.map(([titulo, items]) => {
    const rows = items.split("|").map((s) => {
      const key = s.split(":")[0];
      return { key, name: key, t: actual?.cortes[key] };
    });
    if (titulo === "Funciones Ejecutivas")
      rows.push({ key: "Palabras con P · V36", name: "Palabras con P · V36" });
    store.extras.forEach((x, i) => {
      if (x.sec === titulo)
        rows.push({
          key: "extra" + i,
          name: x.name,
          t: actual ? x.t : null,
          extra: x,
        });
    });
    for (const r of rows) {
      r.pd = String(r.extra ? r.extra.pd : (store.pd[r.key] ?? "")).trim();
      const n = r.pd === "" ? NaN : Number(r.pd.replace(",", "."));
      r.level = r.t ? classify(n, ...r.t) : "sin";
      r.label = r.t
        ? LEVEL_LABEL[r.level]
        : r.key.includes("V36")
          ? "Informativa"
          : "Sin corte";
    }
    return { titulo, rows };
  });
}
function perfil() {
  const cont = $("sections");
  cont.replaceChildren();
  for (const { titulo, rows } of dominios()) {
    const h = nodo("div", titulo, "group");
    h.append(
      casilla(
        rows.map((r) => r.key),
        titulo,
      ),
    );
    cont.append(h);
    for (const r of rows) {
      const row = nodo("div", "", "edit"),
        inp = nodo("input"),
        nivel = nodo("strong", r.label);
      inp.type = "text";
      inp.className = "cell-pd";
      inp.inputMode = "decimal";
      inp.value = r.pd;
      inp.placeholder = "PD";
      inp.setAttribute("aria-label", "PD · " + r.name);
      inp.oninput = () => {
        if (r.extra) r.extra.pd = inp.value;
        else {
          store.pd[r.key] = inp.value;
          delete store.auto[r.key];
        }
        const n = Number(inp.value.replace(",", "."));
        inp.classList.toggle("bad", isNaN(n));
        if (r.t)
          nivel.textContent =
            LEVEL_LABEL[classify(inp.value.trim() ? n : NaN, ...r.t)];
        programarGuardado();
      };
      row.append(casilla([r.key], r.name), nodo("span", r.name), inp, nivel);
      if (r.extra)
        row.append(
          boton("Quitar", () => {
            if (!confirm("¿Quitar la subprueba adicional?")) return;
            const index = store.extras.indexOf(r.extra);
            store.extras.splice(index, 1);
            store.omitidas = store.omitidas
              .filter((k) => k !== r.key)
              .map((k) =>
                /^extra\d+$/.test(k) && +k.slice(5) > index
                  ? "extra" + (+k.slice(5) - 1)
                  : k,
              );
            perfil();
            programarGuardado();
          }),
        );
      cont.append(row);
    }
    const add = boton("+ Añadir subprueba", () => {
      const name = prompt("Nombre de la subprueba")?.trim();
      if (!name) return;
      const t = prompt(
        "Cortes propios de mínimo, medio y máximo separados por comas",
      )
        ?.split(",")
        .map((x) => (x.trim() ? Number(x) : NaN));
      if (
        t?.length !== 3 ||
        !t.every(Number.isFinite) ||
        t[0] > t[1] ||
        t[1] > t[2]
      )
        return npAviso("Cortes no válidos.");
      store.extras.push({ name, sec: titulo, t, pd: "" });
      perfil();
      programarGuardado();
    });
    cont.append(add);
  }
  sincronizar();
}
function mostrar(v) {
  store.vista = v;
  $("vistaProto").hidden = v !== "proto";
  $("vistaPerfil").hidden = $("informe").hidden = v === "proto";
  $("tabProto").setAttribute("aria-pressed", v === "proto");
  $("tabPerfil").setAttribute("aria-pressed", v === "perfil");
  if (v === "proto") GRUPOS.filter(enDirecto).forEach(pintarGrupo);
  if (v === "perfil") {
    perfil();
    informe();
  }
}
for (const [id, v] of [
  ["tabProto", "proto"],
  ["tabPerfil", "perfil"],
])
  $(id).onclick = () => {
    mostrar(v);
    programarGuardado();
  };
$("salto").add(new Option("Ir a subprueba…", ""));
for (const g of GRUPOS) $("salto").add(new Option(g.t, g.id));
$("salto").onchange = (e) => {
  const d = $("g_" + e.target.value);
  if (d) {
    d.open = true;
    d.scrollIntoView();
    e.target.value = "";
  }
};

function sugerencia(id, i, t) {
  const rangos = {
    serdir: [8, Infinity],
    serinv: [15, Infinity],
    denimg: [3, 10, 30],
    respden: [3, 10, 30],
    mvc: [5, 10, 30],
    leclog: [3, 10, Infinity],
    complog: [3, 10, 20],
    dictlog: [5, 10, Infinity],
    denesc: [10, 20, Infinity],
    compfrases: i < 5 ? [5, 10, 20] : [10, 20, 30],
    probar: i < 3 ? [10, 20] : i < 7 ? [20, 40] : [40, 60],
    cubos: i < 4 ? [30, 60, 90] : [60, 120, 180],
  }[id];
  if (
    !rangos ||
    t === undefined ||
    t > rangos.at(-1) ||
    (id === "probar" && t < 1)
  )
    return;
  if (id === "cubos") return t < rangos[0] ? 3 : t <= rangos[1] ? 2 : 1;
  if (
    (rangos.length === 3 &&
      rangos.slice(0, 2).includes(t) &&
      !(rangos.at(-1) === Infinity && t === rangos[1])) ||
    (id === "probar" && t === rangos[0])
  )
    return;
  return rangos.length - rangos.findIndex((x) => t <= x);
}
const relojes = new Map();
function reloj(g, i, titulo = "Tiempo", campo = "t") {
  const key = i + "_" + campo,
    id = g.id + key,
    w = nodo("span", "", "clock"),
    inp = nodo("input", "", "tiempo");
  const v = () => (store.proto[g.id] ??= {});
  inp.type = "text";
  inp.inputMode = "decimal";
  inp.placeholder = "s";
  inp.value = store.proto[g.id]?.[key] ?? "";
  inp.setAttribute(
    "aria-label",
    titulo + " en segundos · " + (g.items?.[i].n || g.t),
  );
  // Subpruebas cuya clave de tiempo permite proponer el puntaje.
  const conClave = campo === "t" && ["serdir","serinv","denimg","respden","mvc","leclog","complog","dictlog","denesc","compfrases","probar","cubos"].includes(g.id);
  // Praxis e imágenes superpuestas: acertar o no decide la bonificación.
  const conBono = campo === "t" && ["copia", "super"].includes(g.tipo);
  const principal = i + (g.tipo === "copia" ? "_c" : "_r");
  const logrado = (x) => (g.tipo === "copia" ? x >= 2 : x === 4);
  let si, no;
  function calificar(acerto) {
    if (relojes.has(id)) detener();
    if (conBono) {
      const previo = store.proto[g.id]?.[principal];
      if (acerto) v()[principal] = logrado(previo) ? previo : g.tipo === "copia" ? 3 : 4;
      else v()[principal] = previo !== undefined && !logrado(previo) ? previo : 0;
      delete v()[i + "_b"];
      delete v()[i + "_manual"];
      aplicarGrupo(g);
      marcar(g);
      actualizarResumen(g);
      programarGuardado();
      return;
    }
    const x = acerto ? sugerencia(g.id, i, store.proto[g.id]?.[key]) : 0;
    if (x === undefined) return;
    v()[i + "_s"] = x;
    aplicarGrupo(g);
    marcar(g);
    actualizarResumen(g);
    pintarResultado();
    programarGuardado();
  }
  function pintarResultado() {
    if (conBono) {
      const x = store.proto[g.id]?.[principal],
        bono = logrado(x) ? bonoDeItem(g, i, valoresItem(g, i)) : 0,
        corre = relojes.has(id);
      si.textContent = "✓ Acertó" + (logrado(x) && bono !== undefined ? " · bonif. " + bono : "");
      si.setAttribute("aria-pressed", String(!corre && logrado(x)));
      no.setAttribute("aria-pressed", String(!corre && x !== undefined && !logrado(x)));
      return;
    }
    if (!conClave) return;
    const t = store.proto[g.id]?.[key], x = sugerencia(g.id, i, t), corre = relojes.has(id),
      actualS = store.proto[g.id]?.[i + "_s"];
    si.disabled = !corre && x === undefined;
    si.textContent = corre || t === undefined ? "✓ Acertó" : x === undefined ? "✓ Elija el puntaje" : "✓ Acertó · " + x;
    si.setAttribute("aria-pressed", String(!corre && actualS > 0));
    no.setAttribute("aria-pressed", String(!corre && actualS === 0));
  }
  function guardarTiempo() {
    const x = Number(inp.value.replace(",", "."));
    if (!Number.isFinite(x) || x < 0) {
      inp.classList.add("bad");
      return;
    }
    inp.classList.remove("bad");
    if (inp.value.trim()) v()[key] = x;
    else delete v()[key];
    delete v()[i + "_manual"];
    pintarResultado();
    if (["super", "copia"].includes(g.tipo)) {
      const o = valoresItem(g, i),
        bon = bonoDeItem(g, i, o);
      inp
        .closest(".pitem")
        .querySelectorAll(".opts")[1]
        .querySelectorAll("button")
        .forEach((b) => {
          b.classList.toggle("on", bon === +b.textContent);
          b.setAttribute("aria-pressed", String(bon === +b.textContent));
        });
      aplicarGrupo(g);
      actualizarResumen(g);
    }
    programarGuardado();
  }
  function detener() {
    inp.value = ((Date.now() - relojes.get(id)) / 1000).toFixed(2);
    relojes.delete(id);
    guardarTiempo();
    tick();
  }
  const b = boton("Iniciar", () => {
    if (relojes.has(id)) return detener();
    relojes.set(id, Date.now());
    tick();
    pintarResultado();
  });
  function tick() {
    const inicio = relojes.get(id);
    inp.disabled = !!inicio;
    b.textContent = inicio
      ? "Parar · " + ((Date.now() - inicio) / 1000).toFixed(1) + " s"
      : "Iniciar";
    b.classList.toggle("corriendo", !!inicio);
  }
  if (campo === "t" && ["animales","palabrasP","clave"].includes(g.id)) {
    const mostrar = tick;
    b.tick = () => {
      if (relojes.has(id) && Date.now() - relojes.get(id) >= 60000) {
        detener();
        inp.value = "60";
        guardarTiempo();
        navigator.vibrate?.(400);
        w.classList.add("fin");
      } else mostrar();
    };
  }
  b.dataset.reloj = id;
  b.tick ??= tick;
  tick();
  inp.oninput = guardarTiempo;
  w.append(nodo("small", titulo + " (s)"), inp, b);
  if (conClave || conBono) {
    si = boton("", () => calificar(true));
    no = boton(conBono ? "✗ No acertó · bonif. 0" : "✗ No acertó · 0", () => calificar(false));
    si.className = "si"; no.className = "no"; si.type = no.type = "button";
    const r = nodo("span", "", "resultado");
    r.append(si, no);
    w.append(r);
    w.pintarResultado = pintarResultado;
    pintarResultado();
  }
  return w;
}
setInterval(() => {
  if (relojes.size)
    document.querySelectorAll("[data-reloj]").forEach((b) => {
      if (relojes.has(b.dataset.reloj)) b.tick();
    });
}, 100);

const color = {
  sin: "C4CCD6",
  inferior: "C0392B",
  minimo: "E08A2E",
  medio: "4CAF7D",
  maximo: "4A90D2",
};
const marca = "1C3A5E",
  anchos = [3900, 780, 1440, ...Array(10).fill(324)];
function modelo() {
  const d = store.datos;
  const cab = [
    d.nombre || "Sin nombre",
    $("normInfo").textContent,
    store.aviso,
    Object.entries(campos)
      .filter(([k]) => !["nombre", "motivo", "obs"].includes(k) && d[k])
      .map(
        ([k, t]) =>
          t + " · " + (["nac", "fecha"].includes(k) ? fechaCorta(d[k]) : d[k]),
      )
      .join("   |   "),
    d.motivo && "Motivo de consulta · " + d.motivo,
  ].filter(Boolean);
  const paginas = [],
    omitidas = [];
  let filas = [];
  function pagina() {
    filas = [];
    paginas.push(filas);
  }
  function celda(text, span = 1, bg = "FFFFFF", bold = false, fg = marca) {
    return { text, span, bg, bold, fg };
  }
  pagina();
  for (const { titulo, rows } of dominios()) {
    const activas = rows.filter((r) => aplicada(r.key));
    omitidas.push(...rows.filter((r) => !aplicada(r.key)).map((r) => r.name));
    if (!activas.length) continue;
    if (filas.length + activas.length + 1 > 30) pagina();
    filas.push([celda(titulo, 13, marca, true, "FFFFFF")]);
    for (const r of activas) {
      const segmentos = {
        sin: 0,
        inferior: 1,
        minimo: 2,
        medio: 6,
        maximo: 10,
      }[r.level];
      filas.push([
        celda(r.name),
        celda(r.pd || "—"),
        celda(r.label, 1, color[r.level], true, r.level === "sin" ? marca : "FFFFFF"),
        ...Array.from({ length: 10 }, (_, i) =>
          celda("", 1, i < segmentos ? color[r.level] : "F6F8FA"),
        ),
      ]);
    }
  }
  return paginas.map((rows, i) => ({
    titulo: "Test Barcelona abreviado · Perfil de rendimiento",
    cab: i ? [cab[0], cab[1], store.aviso].filter(Boolean) : cab,
    rows: rows.length
      ? [
          [
            celda("Subprueba", 1, "E5EEF7", true),
            celda("PD", 1, "E5EEF7", true),
            celda("Nivel", 1, "E5EEF7", true),
            celda("Perfil de rendimiento", 10, "E5EEF7", true),
          ],
          ...rows,
        ]
      : [],
    notas:
      i === paginas.length - 1
        ? [
            omitidas.length
              ? "Pruebas no aplicadas: " + omitidas.join(", ") + "."
              : "",
            d.obs && "Observaciones · " + d.obs,
            ...GRUPOS.filter((g) => store.notas[g.id]?.trim()).map(
              (g) => g.t.split(" · ")[0] + " · " + store.notas[g.id].trim(),
            ),
          ].filter(Boolean)
        : [],
  }));
}
function informe() {
  const cont = $("informe");
  cont.replaceChildren();
  for (const p of modelo()) {
    const page = nodo("article", "", "page");
    page.append(nodo("h2", p.titulo), nodo("p", p.cab.join("\n")));
    if (p.rows.length) {
      const table = nodo("table", "", "report"),
        cols = nodo("colgroup");
      for (const w of anchos) {
        const col = nodo("col");
        col.style.width = w / 93.6 + "%";
        cols.append(col);
      }
      table.append(cols);
      const head = table.createTHead(),
        body = table.createTBody();
      p.rows.forEach((row, i) => {
        const tr = (i ? body : head).insertRow();
        for (const c of row) {
          const td = tr.insertCell();
          td.colSpan = c.span;
          td.textContent = c.text;
          td.style.backgroundColor = "#" + c.bg;
          td.style.color = "#" + c.fg;
          if (c.bold) td.style.fontWeight = "bold";
        }
      });
      page.append(table);
    }
    for (const t of p.notas) page.append(nodo("p", t, "note"));
    cont.append(page);
  }
}
const nombre = () => store.datos.nombre || "";
const archivo = (tipo, ext) =>
  nombreArchivo(nombre(), TEST, tipo, store.datos.fecha, ext);
async function word() {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell } =
    window.docx;
  const children = [];
  function parrafo(
    text,
    size = 18,
    bold = false,
    color = marca,
    center = false,
    pageBreakBefore = false,
  ) {
    return new Paragraph({
      pageBreakBefore,
      alignment: center ? "center" : "left",
      spacing: { after: 0, before: 0, line: 250 },
      children: text
        .split("\n")
        .map(
          (text, i) =>
            new TextRun({
              text,
              break: i ? 1 : 0,
              size,
              font: "Arial",
              bold,
              color,
            }),
        ),
    });
  }
  const line = { style: "single", size: 6, color: "CCD8E2" };
  modelo().forEach((p, i) => {
    children.push(
      parrafo(p.titulo, 30, true, marca, false, i > 0),
      parrafo(p.cab.join("\n")),
    );
    if (p.rows.length)
      children.push(
        new Table({
          width: { size: 9360, type: "dxa" },
          columnWidths: anchos,
          layout: "fixed",
          margins: { top: 60, bottom: 60, left: 60, right: 60 },
          borders: Object.fromEntries(
            [
              "top",
              "left",
              "right",
              "bottom",
              "insideHorizontal",
              "insideVertical",
            ].map((k) => [k, line]),
          ),
          rows: p.rows.map(
            (r, j) =>
              new TableRow({
                tableHeader: j === 0,
                cantSplit: true,
                children: r.map(
                  (c, k) =>
                    new TableCell({
                      columnSpan: c.span,
                      width: {
                        size: anchos
                          .slice(k, k + c.span)
                          .reduce((a, b) => a + b),
                        type: "dxa",
                      },
                      shading: { fill: c.bg, type: "clear" },
                      children: [parrafo(c.text, 18, c.bold, c.fg, k > 0)],
                    }),
                ),
              }),
          ),
        }),
      );
    for (const t of p.notas) children.push(parrafo(t, 15, false, "526577"));
  });
  const doc = new Document({
    sections: [
      {
        properties: {
          page: {
            size: { width: 12240, height: 15840, orientation: "portrait" },
            margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 },
          },
        },
        children,
      },
    ],
  });
  descargarBlob(await Packer.toBlob(doc), archivo("Reporte", "docx"));
}
window.addEventListener("beforeprint", informe);

// Persistencia y migración de avances anteriores.
function guardar() {
  clearTimeout(timer);
  store.guardado = new Date().toISOString();
  pendiente = !storageSet(KEY, JSON.stringify(store));
  $("saveStatus").textContent = pendiente
    ? "No se pudo guardar. Descargue el avance."
    : "Guardado automáticamente · " + npHoraHHMM(new Date());
}
function programarGuardado() {
  dirty = pendiente = true;
  clearTimeout(timer);
  timer = setTimeout(guardar, 800);
  if (store.vista === "perfil") informe();
}
for (const ev of ["pagehide", "visibilitychange"])
  window.addEventListener(
    ev,
    () => {
      if (pendiente) guardar();
    },
    true,
  );
async function copia(tipo) {
  try {
    await NPCopias.agregar(
      APP,
      tipo,
      nombre(),
      JSON.parse(JSON.stringify(store)),
    );
  } catch (e) {
    npAviso("No se creó la copia de seguridad. " + e.message);
    throw e;
  }
}
setInterval(async () => {
  if (dirty) {
    dirty = false;
    try {
      await copia("Automática");
    } catch {
      dirty = true;
    }
  }
}, 300000);
async function manual() {
  guardar();
  let interna = true;
  try {
    await copia("Manual");
  } catch {
    interna = false;
  }
  // Solo si el navegador no pudo guardar se descarga el archivo, para no perder el caso.
  if (interna && !pendiente)
    return npAviso("Copia manual guardada.", { duracion: 2000 });
  descargarJSON(
    { app: APP, tipo: "avance", version: 1, guardado: new Date().toISOString(), datos: store },
    nombreArchivo(nombre(), TEST, "Copia_de_seguridad", fechaHoraArchivo(), "json"),
  );
  npAviso(
    "Copia descargada en la carpeta Descargas. Para recuperarla use «Cargar avance o ficha».",
    { duracion: 8000 },
  );
}
let intervaloEspera, avisado = false;
function iniciarEspera(){
  const b = boton("Iniciar espera de 5 min", () => {
    dirty = true;
    store.inicioEspera = Date.now();
    sincronizarEspera();
    guardar();
  });
  b.className = "inicioEspera";
  b.disabled = !!store.inicioEspera;
  return b;
}
$("abrirDiferida").onclick = () => {
  if(store.vista !== "proto") mostrar("proto");
  irA("memdif");
  programarGuardado();
};
$("cancelarEspera").onclick = () => {
  if(!confirm("¿Cancelar la espera de memoria diferida?")) return;
  dirty = true;
  store.inicioEspera = 0;
  sincronizarEspera();
  guardar();
};
function actualizarEspera(){
  if(!store.inicioEspera) return;
  const segundos = Math.max(0, Math.floor((Date.now() - store.inicioEspera)/1000));
  const lista = segundos >= 300;
  const t = Math.abs(300 - segundos);
  const mmss = [Math.floor(t/60), t%60].map(x => String(x).padStart(2,"0")).join(":");
  $("tiempoEspera").textContent = (lista ? "+" : "") + mmss;
  $("espera").classList.toggle("lista", lista);
  if(lista && !avisado){
    avisado = true;
    $("estadoEspera").textContent = "Ya puede aplicar la memoria diferida";
    navigator.vibrate?.(300);
  }
}
function sincronizarEspera(){
  clearInterval(intervaloEspera);
  avisado = false;
  const activa = !!store.inicioEspera;
  document.documentElement.classList.toggle("conEspera", activa);
  $("espera").hidden = !activa;
  $("estadoEspera").textContent = "Memoria diferida";
  const b = document.querySelector(".inicioEspera");
  if(b) b.disabled = activa;
  if(activa){
    actualizarEspera();
    intervaloEspera = setInterval(actualizarEspera, 1000);
  }
}
document.addEventListener("visibilitychange", actualizarEspera);

function valido(s) {
  const obj = (x) => x && typeof x === "object" && !Array.isArray(x);
  const simple = (x) => typeof x === "string" || Number.isFinite(x);
  if (!obj(s) || !obj(s.pd) || !Object.values(s.pd).every(simple)) return false;
  if (
    !["datos", "auto", "head", "proto", "notas", "modoPD"].every(
      (k) => s[k] === undefined || obj(s[k]),
    )
  )
    return false;
  if (s.inicioEspera !== undefined &&
      (!Number.isSafeInteger(s.inicioEspera) || s.inicioEspera < 0)) return false;
  const fallos = s.proto?.lectexto?.fallos;
  if (fallos !== undefined) {
    if (typeof fallos !== "string") return false;
    const indices = fallos.split(",");
    if (new Set(indices).size !== indices.length ||
        !indices.every(i => /^(?:[0-9]|[1-4][0-9]|5[0-5])$/.test(i)) ||
        Number(s.proto.lectexto.x) !== 56 - indices.length) return false;
  }
  if (!Object.values(s.datos || {}).every(simple)) return false;
  if (!Object.values(s.notas || {}).every((x) => typeof x === "string"))
    return false;
  for (const k of ["nac", "fecha"])
    if (s.datos?.[k] && !isoValida(s.datos[k])) return false;
  if (
    !Object.values(s.proto || {}).every(
      (v) =>
        obj(v) &&
        Object.values(v).every((x) => simple(x) || typeof x === "boolean"),
    )
  )
    return false;
  if (
    s.omitidas !== undefined &&
    (!Array.isArray(s.omitidas) ||
      !s.omitidas.every((k) => typeof k === "string"))
  )
    return false;
  if (
    s.extras !== undefined &&
    (!Array.isArray(s.extras) ||
      !s.extras.every(
        (x) =>
          obj(x) &&
          typeof x.name === "string" &&
          simple(x.pd) &&
          Array.isArray(x.t) &&
          x.t.length === 3 &&
          x.t.every(Number.isFinite),
      ))
  )
    return false;
  return (
    (!s.manual || catalogo.some((b) => b.id === s.manual && b.f === s.norma)) &&
    ["", "V", "R"].includes(s.norma ?? "")
  );
}
function cargarCampos() {
  camposEnCarga = true;
  for (const k in campos) {
    const el = $("d_" + k);
    if (["nac", "fecha"].includes(k)) npFechaSet(el, store.datos[k]);
    else el.value = store.datos[k] ?? "";
    for (const ev of ["input", "change"])
      el.dispatchEvent(new Event(ev, { bubbles: true }));
  }
  camposEnCarga = false;
  seleccionar();
}
function restaurar(s, save = true) {
  if (!valido(s)) throw Error("Avance no válido");
  $("ficha")?.remove();
  relojes.clear();
  store = { ...inicial(), ...s };
  if (save) store.inicioEspera = 0;
  sincronizarEspera();
  if (store.datos.nombre === undefined && typeof store.head.p0 === "string") {
    const t = nodo("textarea");
    t.innerHTML = store.head.p0.replace(/<[^>]*>/g, "");
    if (t.value !== "Apellidos, Nombre") store.datos.nombre = t.value;
  }
  for (const g of GRUPOS)
    if (calcularGrupo(g) && g.out.every((k) => !(k in store.pd)))
      aplicarGrupo(g);
  construirProtocolo();
  cargarCampos();
  mostrar(store.vista === "perfil" ? "perfil" : "proto");
  if (save) {
    dirty = true;
    guardar();
  }
}
function hayDatos() {
  return (
    store.inicioEspera ||
    Object.values(store.datos).some(Boolean) ||
    Object.values(store.pd).some((x) => String(x) !== "") ||
    store.extras.length ||
    store.omitidas.length ||
    Object.keys(store.notas).length ||
    Object.values(store.proto).some((x) => Object.keys(x).length)
  );
}
async function limpiar() {
  if (
    hayDatos() &&
    !confirm("¿Limpiar el caso actual? Antes se guardará una copia.")
  )
    return;
  await copia("Antes de limpiar");
  restaurar(inicial());
  dirty = false;
}
const claveFicha = APP + "_ficha_aplicada",
  fichaKey = "np_ficha_paciente";
function marcarFicha(f) {
  storageSet(claveFicha, JSON.stringify(f));
}
async function aplicarFicha(raw, automatica = false) {
  const f = npValidarFicha(raw);
  if (
    !f ||
    !Object.values(f.paciente).some(Boolean) ||
    f.paciente.fechaNacimiento > hoyIso()
  )
    throw Error("Ficha no válida.");
  const p = f.paciente,
    anterior = { ...store.datos },
    modo = { norma: store.norma, manual: store.manual };
  if (hayDatos()) {
    if (
      !confirm(
        "¿Reemplazar los datos de " +
          (nombre() || "este caso") +
          " por los de " +
          (p.nombre || "la ficha") +
          "? Las puntuaciones se conservan.",
      )
    )
      return;
    await copia("Antes de ficha");
  }
  store.datos = {
    nombre: p.nombre,
    sexo: p.sexo,
    nac: p.fechaNacimiento,
    fecha: p.fechaEvaluacion,
    esc: p.escolaridad.match(/^\d+(?=\s*(?:años?)?$)/i)?.[0] || "",
    eval: p.evaluador,
    escuela: p.escuela,
    lateralidad: p.lateralidad,
    motivo: p.motivo,
    obs: anterior.obs || "",
  };
  store.manual = store.norma = "";
  cargarCampos();
  marcarFicha(f);
  programarGuardado();
  const caso = store,
    datosAplicados = store.datos;
  npAviso("Ficha aplicada · " + p.nombre, {
    id: "ficha",
    acciones: automatica
      ? [
          {
            texto: "Deshacer",
            fn: () => {
              if (store !== caso || store.datos !== datosAplicados) return;
              store.datos = anterior;
              Object.assign(store, modo);
              cargarCampos();
              programarGuardado();
            },
          },
        ]
      : [],
  });
}
function revisarPendiente() {
  const f = npValidarFicha(JSON.parse(storageGet(fichaKey) || "null"));
  if (
    !f ||
    f.paciente.fechaNacimiento > hoyIso() ||
    !Object.values(f.paciente).some(Boolean) ||
    storageGet(claveFicha) === JSON.stringify(f)
  )
    return;
  if (!hayDatos()) return aplicarFicha(f, true);
  npAviso(
    "Hay datos de " +
      f.paciente.nombre +
      " (" +
      fechaCorta(f.paciente.fechaNacimiento) +
      ") enviados desde el reporte.",
    {
      id: "ficha",
      acciones: [
        { texto: "Usar datos", fn: () => aplicarFicha(f) },
        { texto: "Ignorar", fn: () => marcarFicha(f) },
      ],
    },
  );
}
async function recibir(o) {
  try {
    if (o?.formato === "np-ficha-paciente") return await aplicarFicha(o);
    if (o?.app !== APP) throw Error();
    if (o.tipo === "copias") {
      if (
        !Array.isArray(o.copias) ||
        !o.copias.every(
          (c) =>
            valido(c.datos) &&
            typeof c.fecha === "string" &&
            Number.isFinite(Date.parse(c.fecha)) &&
            typeof c.tipo === "string" &&
            typeof c.paciente === "string",
        )
      )
        throw Error();
      const n = await npImportarPaqueteCopias(APP, o);
      npAviso(n + " copias importadas.");
      return;
    }
    const s = o.estado ?? (o.tipo === "avance" ? o.datos : null);
    if (!valido(s)) throw Error();
    if (hayDatos() && !confirm("¿Reemplazar el caso actual por el avance?"))
      return;
    await copia("Antes de cargar");
    restaurar(s);
    npAviso("Avance cargado.");
  } catch {
    npAviso("No se pudo cargar. Verifique la ficha, el avance o las copias.", {
      tipo: "error",
    });
  }
}
$("archivo").onchange = async (e) => {
  const f = e.target.files[0];
  e.target.value = "";
  if (!f) return;
  try {
    await recibir(await npLeerArchivoJSON(f));
  } catch (err) {
    npAviso(err.message);
  }
};
const acciones = [
  ["guardar", "verde", "Guardar", manual],
  [
    "descargar",
    "turquesa",
    "Descargar avance",
    () => {
      guardar();
      descargarJSON(
        {
          app: APP,
          tipo: "avance",
          version: 2,
          guardado: store.guardado,
          datos: store,
        },
        archivo("Avance", "json"),
      );
    },
  ],
  ["cargar", "azul", "Cargar avance o ficha", () => $("archivo").click()],
  [
    "copias",
    "indigo",
    "Copias de seguridad",
    () =>
      npAbrirCopias({
        app: APP,
        version: 2,
        prueba: TEST,
        pacienteActual: nombre,
        antesDeRestaurar: () => copia("Antes de restaurar"),
        restaurar,
      }),
  ],
  [
    "imprimir",
    "pizarra",
    "Imprimir / PDF",
    () => imprimirConNombre(archivo("Reporte")),
  ],
  ["word", "word", "Exportar a Word", word],
  ["limpiar", "rojo", "Limpiar caso", limpiar],
];
for (const [id, c, t, fn] of acciones) {
  const b = boton(t, async () => {
    try {
      await fn();
    } catch (err) {
      npAviso("No se pudo completar la acción. " + err.message);
    }
  });
  b.className = "np-btn c-" + c;
  b.insertAdjacentHTML("afterbegin", NP_ICON[id]);
  $("acciones").append(b);
}
document.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
    e.preventDefault();
    $("acciones").firstChild.click();
  }
});
try {
  const raw = storageGet(KEY);
  restaurar(raw ? JSON.parse(raw) : inicial(), false);
  if (raw && hayDatos())
    npAviso(
      "Se recuperó el avance guardado " +
        (store.guardado
          ? "el " + npFechaHoraLegible(store.guardado)
          : "en este navegador"),
      {
        acciones: [{ texto: "Descartar", fn: limpiar }, { texto: "Continuar" }],
      },
    );
} catch (err) {
  restaurar(inicial(), false);
  npAviso("No se pudo recuperar el avance. " + err.message);
}
npConfigurarEntradas({
  clavesVigiladas: [fichaKey],
  alRecibirJSON: recibir,
  revisarPendiente,
});
