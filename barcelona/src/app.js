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

/* ---------- Estado y autoguardado ---------- */
let store = { edad:"50-70", esc:"baja", head:{}, pd:{}, extras:[], proto:{}, datos:{}, auto:{}, vista:"proto" };
let saveTimer = null;

function cargarEstado(){
  try{
    const raw = localStorage.getItem(KEY);
    if(raw){
      const s = JSON.parse(raw);
      if(s && typeof s === "object"){
        store = Object.assign(store, s);
        store.head = store.head || {}; store.pd = store.pd || {}; store.extras = store.extras || [];
        store.proto = store.proto || {}; store.datos = store.datos || {}; store.auto = store.auto || {};
      }
    }
  }catch(e){}
}

function recolectar(){
  const pd = Object.assign({}, store.pd);
  const extras = [];
  document.querySelectorAll("#sections .section").forEach(sec=>{
    const titulo = sec.querySelector(".section-head").textContent.trim();
    sec.querySelectorAll(".row").forEach(r=>{
      const nombre = r.querySelector(".cell-subprueba").textContent.trim();
      const val = r.querySelector(".cell-pd").textContent.trim();
      if(r.hasAttribute("data-extra")){
        extras.push({ sec:titulo, name:nombre, pd:val,
          t:[r.getAttribute("data-tmin"), r.getAttribute("data-tmedio"), r.getAttribute("data-tmax")].map(Number) });
      }else{
        pd[nombre] = val;
      }
    });
  });
  store.pd = pd;
  store.extras = extras;
  document.querySelectorAll("[data-field]").forEach(el=>{ store.head[el.getAttribute("data-field")] = el.innerHTML; });
}

function marcarEstado(ok, msg){
  const el = document.getElementById("saveStatus");
  el.className = ok ? "save-ok" : "save-err";
  el.textContent = msg;
}

function guardar(){
  recolectar();
  try{
    localStorage.setItem(KEY, JSON.stringify(store));
    const h = new Date().toLocaleTimeString("es-MX");
    marcarEstado(true, "● Guardado automáticamente a las " + h);
    return true;
  }catch(e){
    marcarEstado(false, "No se pudo guardar en este navegador (almacenamiento bloqueado). Usa Word o PDF para conservar el perfil.");
    return false;
  }
}

function programarGuardado(){
  clearTimeout(saveTimer);
  saveTimer = setTimeout(guardar, 400);
}

function guardarAhora(){
  clearTimeout(saveTimer);
  if(guardar()){
    const h = new Date().toLocaleTimeString("es-MX");
    marcarEstado(true, "✓ Guardado a las " + h);
  }
}

/* ---------- Nombre del paciente (campo + encabezado sincronizados) ---------- */
const NOMBRE_DEFECTO = "Apellidos, Nombre";
function nombreActual(){
  const v = (document.querySelector(".patient-name").innerText || "").trim();
  return (v === NOMBRE_DEFECTO) ? "" : v;
}
function nombreDesdeInput(v){
  document.querySelector(".patient-name").textContent = v.trim() === "" ? NOMBRE_DEFECTO : v;
  programarGuardado();
}
function sincronizarNombre(){
  document.getElementById("pacienteInput").value = nombreActual();
}
function nombreArchivo(){
  return nombreActual().replace(/[^\p{L}\p{N}_\- ]/gu, "").replace(/\s+/g, " ").trim() || "paciente";
}

/* ---------- Lógica de niveles ---------- */
function classify(pd, tMin, tMedio, tMax){
  if(isNaN(pd)) return "sin";
  if(pd < tMin) return "inferior";
  if(pd < tMedio) return "minimo";
  if(pd < tMax) return "medio";
  return "maximo";
}

function applyLevel(row, level){
  row.setAttribute("data-level", level);
  const badge = row.querySelector(".level-badge");
  LEVELS.forEach(l=>badge.classList.remove(l));
  badge.classList.add(level);
  badge.textContent = LEVEL_LABEL[level];

  const fill = row.querySelector(".bar-fill");
  LEVELS.forEach(l=>fill.classList.remove(l));
  fill.classList.add(level);
  fill.style.width = LEVEL_WIDTH[level];
}

function recalc(row){
  const tMin = parseFloat(row.getAttribute("data-tmin"));
  const tMedio = parseFloat(row.getAttribute("data-tmedio"));
  const tMax = parseFloat(row.getAttribute("data-tmax"));
  const pdText = row.querySelector(".cell-pd").textContent.trim().replace(",",".");
  const pd = pdText === "" ? NaN : parseFloat(pdText);
  applyLevel(row, classify(pd, tMin, tMedio, tMax));
}

function buildRow(name, tMin, tMedio, tMax, pd, extra){
  const row = document.createElement("div");
  row.className = "row";
  row.setAttribute("data-tmin", tMin);
  row.setAttribute("data-tmedio", tMedio);
  row.setAttribute("data-tmax", tMax);
  if(extra) row.setAttribute("data-extra", "1");

  const c1 = document.createElement("div");
  c1.className = "cell-subprueba";
  if(extra) c1.setAttribute("contenteditable", "true");
  c1.textContent = name;

  const c2 = document.createElement("div");
  c2.className = "cell-pd";
  c2.setAttribute("contenteditable", "true");
  c2.textContent = (pd === undefined || pd === null) ? "" : String(pd);

  const c3 = document.createElement("div");
  c3.innerHTML = '<span class="level-badge">Nivel</span>';

  const c4 = document.createElement("div");
  c4.className = "bar-track";
  c4.innerHTML = '<div class="bar-fill" style="width:0%;"></div>';

  row.append(c1, c2, c3, c4);

  if(extra){
    const del = document.createElement("button");
    del.className = "row-del";
    del.title = "Quitar subprueba";
    del.textContent = "×";
    del.onclick = ()=>{ row.remove(); guardar(); };
    row.appendChild(del);
  }

  c2.addEventListener("input", ()=>{ recalc(row); if(!extra) delete store.auto[name]; });
  c2.addEventListener("blur", ()=> recalc(row));
  c2.addEventListener("keydown", (e)=>{
    if(e.key === "Enter"){ e.preventDefault(); c2.blur(); }
  });
  recalc(row);
  return row;
}

function addRow(btn){
  const entrada = prompt("Cortes de la nueva subprueba, separados por coma:\nMínimo, Medio, Máximo (ej. 3,6,9)", "3,6,9");
  if(entrada === null) return;
  const t = entrada.split(",").map(x=>parseFloat(x.trim().replace(",",".")));
  if(t.length !== 3 || t.some(isNaN)){ alert("Escribe tres números separados por coma, por ejemplo 3,6,9."); return; }
  const body = btn.closest(".section").querySelector(".rows-body");
  body.appendChild(buildRow("Nueva subprueba", t[0], t[1], t[2], "", true));
  guardar();
}

/* ---------- Render y cambio de baremo ---------- */
function renderBaremo(){
  const baremo = BAREMOS[store.edad][store.esc];
  document.querySelector(".test-sub").textContent = baremo.etiqueta;
  document.getElementById("baremoNota").textContent = baremo.nota || "";

  const cont = document.getElementById("sections");
  cont.innerHTML = "";

  baremo.secciones.forEach(([titulo, items])=>{
    const sec = document.createElement("div");
    sec.className = "section";
    sec.innerHTML =
      '<div class="section-head"></div>' +
      '<div class="table-head"><span>Subprueba</span><span>PD</span><span>Nivel</span><span style="text-align:center;">Perfil de rendimiento</span></div>' +
      '<div class="rows-body"></div>' +
      '<div style="padding:6px 14px;"><button class="add-btn" onclick="addRow(this)">+ Añadir subprueba</button></div>';
    sec.querySelector(".section-head").textContent = titulo;
    const body = sec.querySelector(".rows-body");

    items.split("|").forEach(entry=>{
      const p = entry.split(":");
      const previo = Object.prototype.hasOwnProperty.call(store.pd, p[0]) ? store.pd[p[0]] : "";
      body.appendChild(buildRow(p[0], parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3]), previo, false));
    });

    store.extras.filter(x=>x.sec === titulo).forEach(x=>{
      body.appendChild(buildRow(x.name, x.t[0], x.t[1], x.t[2], x.pd, true));
    });

    cont.appendChild(sec);
  });
}

function refrescarSelects(){
  const edadSel = document.getElementById("edadSelect");
  const escSel = document.getElementById("escSelect");
  edadSel.value = store.edad;
  Array.from(escSel.options).forEach(o=>{
    const hay = !!BAREMOS[store.edad][o.value];
    o.disabled = !hay;
    o.textContent = ({baja:"Baja", media:"Media", alta:"Alta"})[o.value] + (hay ? "" : " (sin baremo cargado)");
  });
  escSel.value = store.esc;
}

function cambiarEdad(edad){
  recolectar();
  store.edad = edad;
  if(!BAREMOS[edad][store.esc]){
    store.esc = Object.keys(BAREMOS[edad])[0];
  }
  refrescarSelects();
  renderBaremo();
  guardar();
}

function cambiarEsc(esc){
  recolectar();
  store.esc = esc;
  renderBaremo();
  guardar();
}

function nuevoPaciente(){
  if(!confirm("Se borrarán los datos del paciente y todos los PD capturados. ¿Continuar?")) return;
  store.pd = {};
  store.extras = [];
  store.head = {};
  store.proto = {}; store.datos = {}; store.auto = {};
  document.querySelectorAll("[data-field]").forEach(el=>{ el.innerHTML = el.getAttribute("data-default"); });
  renderBaremo();
  llenarDatos();
  construirProtocolo();
  document.getElementById("avisoEdad").textContent = "";
  sincronizarNombre();
  guardar();
}

/* ---------- Descargar / cargar avance (.json) ---------- */
function descargarAvance(){
  guardar();
  const data = { app:"tbr_perfil_unificado", version:1, guardado:new Date().toISOString(), estado:store };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type:"application/json" });
  const nombre = nombreArchivo();
  const fecha = new Date().toISOString().slice(0,10);
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "avance_tbr_" + nombre + "_" + fecha + ".json";
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(a.href), 2000);
  marcarEstado(true, "✓ Avance descargado (" + a.download + ")");
}

function cargarAvance(input){
  const f = input.files && input.files[0];
  input.value = "";
  if(!f) return;
  const rd = new FileReader();
  rd.onload = ()=>{
    try{
      const d = JSON.parse(rd.result);
      const s = d && d.app === "tbr_perfil_unificado" ? d.estado : null;
      if(!s || !BAREMOS[s.edad] || !BAREMOS[s.edad][s.esc]) throw new Error("formato");
      if(!confirm("Se reemplazará el avance actual con el archivo \"" + f.name + "\". ¿Continuar?")) return;
      store = { edad:s.edad, esc:s.esc, head:s.head || {}, pd:s.pd || {}, extras:s.extras || [], proto:s.proto || {}, datos:s.datos || {}, auto:s.auto || {}, vista:store.vista };
      document.querySelectorAll("[data-field]").forEach(el=>{
        const k = el.getAttribute("data-field");
        el.innerHTML = (typeof store.head[k] === "string") ? store.head[k] : el.getAttribute("data-default");
      });
      refrescarSelects();
      renderBaremo();
      llenarDatos();
      construirProtocolo();
      aplicarTodoProtocolo();
      sincronizarNombre();
      guardar();
      marcarEstado(true, "✓ Avance cargado desde " + f.name);
    }catch(e){
      alert("No se pudo cargar el archivo. Verifica que sea un avance descargado desde esta calculadora.");
    }
  };
  rd.readAsText(f);
}

/* ---------- Exportar a Word (.docx), replica la tabla del HTML ---------- */
function levelHex(level){
  return { sin:"C4CCD6", inferior:"C0392B", minimo:"E08A2E", medio:"4CAF7D", maximo:"4A90D2" }[level] || "888888";
}
function levelSegments(level){
  return { sin:0, inferior:1, minimo:2, medio:6, maximo:10 }[level] || 0;
}

async function saveWordDocx(){
  if(typeof docx === "undefined"){
    alert("No se pudo cargar la librería para generar el .docx.");
    return;
  }
  guardar();
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
          WidthType, ShadingType, AlignmentType, BorderStyle, VerticalAlign,
          TableLayoutType, HeightRule, LineRuleType } = docx;

  const FONT = "Segoe UI";
  const NAVY = "1C3A5E", NAVY_DARK = "16304E";
  // Carta vertical con márgenes de 0.6": ancho útil 10512 DXA
  const COL = { name:3300, pd:800, lvl:1100, seg:531 };
  const W = COL.name + COL.pd + COL.lvl + COL.seg*10;   // 10510

  const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
  const thin = { style: BorderStyle.SINGLE, size: 4, color: "DBE2EA" };
  const bThin = { top: thin, bottom: thin, left: thin, right: thin };
  const bNone = { top: none, bottom: none, left: none, right: none };
  const shade = fill => ({ type: ShadingType.CLEAR, color: "auto", fill });
  const dxa = n => ({ size: n, type: WidthType.DXA });

  const run = (text, o = {}) => new TextRun({ text, font: FONT, size: o.size || 17, bold: !!o.bold, color: o.color });
  const para = (runs, o = {}) => new Paragraph({
    children: runs, alignment: o.align, keepNext: !!o.keepNext,
    spacing: { before: 0, after: o.after || 0 }
  });
  const cell = (w, children, o = {}) => new TableCell({
    width: dxa(w), children, columnSpan: o.span,
    shading: o.fill ? shade(o.fill) : undefined,
    borders: o.borders || bThin,
    verticalAlign: VerticalAlign.CENTER,
    margins: o.margins || { top: 50, bottom: 50, left: 100, right: 100 }
  });
  // Pastilla o segmento: el color va en el párrafo (alto fijo), no en toda la celda,
  // así queda delgado y centrado como en el HTML.
  const chip = (text, fill, o = {}) => new Paragraph({
    alignment: AlignmentType.CENTER, keepNext: !!o.keepNext,
    shading: shade(fill),
    spacing: { before: 0, after: 0, line: o.line || 250, lineRule: LineRuleType.EXACT },
    children: [ new TextRun({ text: text || "", font: FONT, size: o.size || 15, bold: true, color: o.color || "FFFFFF" }) ]
  });
  const bRow = { top: thin, bottom: none, left: none, right: none };
  const spacer = (after) => new Paragraph({ children: [ new TextRun({ text: "", size: 4 }) ], spacing: { before: 0, after: after || 120 } });

  const txt = sel => (document.querySelector(sel).innerText || "").trim();
  const pageTitle = txt(".page-title");
  const testTitle = txt(".test-title");
  const testSub = txt(".test-sub");
  const idRight = Array.from(document.querySelectorAll(".id-right > div")).map(d => (d.innerText || "").trim());

  const children = [];

  children.push(para([ run(pageTitle, { size: 24, bold: true }) ], { align: AlignmentType.CENTER, after: 200 }));

  // Caja de identificación
  children.push(new Table({
    width: dxa(W), columnWidths: [6300, W - 6300], layout: TableLayoutType.FIXED,
    rows: [ new TableRow({ children: [
      cell(6300, [
        para([ run(testTitle, { size: 24, bold: true, color: NAVY }) ], { after: 60 }),
        para([ run(testSub, { size: 16, color: "6B7280" }) ])
      ], { margins: { top: 120, bottom: 120, left: 160, right: 120 } }),
      cell(W - 6300, idRight.map((line, i) =>
        para([ run(line, i === 0 ? { size: 19, bold: true, color: NAVY } : { size: 16, color: "374151" }) ], { align: AlignmentType.RIGHT })
      ), { margins: { top: 120, bottom: 120, left: 120, right: 160 } })
    ]}) ]
  }));
  children.push(spacer(140));

  // Leyenda
  const legW = Math.floor((W - 1400) / 4);
  const legendCells = [ cell(1400, [ para([ run("NIVELES:", { size: 16, bold: true, color: "374151" }) ]) ], { borders: bNone }) ];
  ["inferior","minimo","medio","maximo"].forEach(l => {
    legendCells.push(cell(legW, [ chip(LEVEL_LABEL[l], levelHex(l), { size: 16, line: 260 }) ],
      { borders: bNone, margins: { top: 40, bottom: 40, left: 60, right: 60 } }));
  });
  children.push(new Table({
    width: dxa(1400 + legW * 4), columnWidths: [1400, legW, legW, legW, legW], layout: TableLayoutType.FIXED,
    rows: [ new TableRow({ children: legendCells }) ]
  }));
  children.push(spacer(220));

  // Secciones
  const columnWidths = [COL.name, COL.pd, COL.lvl, COL.seg * 10];
  document.querySelectorAll("#sections .section").forEach(section => {
    const sectionName = section.querySelector(".section-head").innerText.trim().toUpperCase();
    const rows = [];

    rows.push(new TableRow({ cantSplit: true, children: [
      cell(W, [ para([ run(sectionName, { size: 18, bold: true, color: "FFFFFF" }) ], { keepNext: true }) ],
        { span: 4, fill: NAVY, borders: bNone, margins: { top: 80, bottom: 80, left: 140, right: 140 } })
    ]}));

    const hm = { top: 60, bottom: 60, left: 100, right: 100 };
    rows.push(new TableRow({ cantSplit: true, children: [
      cell(COL.name, [ para([ run("Subprueba", { size: 16, bold: true, color: "DCE6F2" }) ], { keepNext: true }) ], { fill: NAVY_DARK, borders: bNone, margins: hm }),
      cell(COL.pd,   [ para([ run("PD", { size: 16, bold: true, color: "DCE6F2" }) ], { align: AlignmentType.CENTER, keepNext: true }) ], { fill: NAVY_DARK, borders: bNone, margins: hm }),
      cell(COL.lvl,  [ para([ run("Nivel", { size: 16, bold: true, color: "DCE6F2" }) ], { align: AlignmentType.CENTER, keepNext: true }) ], { fill: NAVY_DARK, borders: bNone, margins: hm }),
      cell(COL.seg * 10, [ para([ run("Perfil de rendimiento", { size: 16, bold: true, color: "DCE6F2" }) ], { align: AlignmentType.CENTER, keepNext: true }) ], { fill: NAVY_DARK, borders: bNone, margins: hm }),
    ]}));

    const dataRows = Array.from(section.querySelectorAll(".row"));
    dataRows.forEach((row, i) => {
      const name = row.querySelector(".cell-subprueba").innerText.trim();
      const pdRaw = row.querySelector(".cell-pd").innerText.trim();
      const pd = pdRaw === "" ? "—" : pdRaw;
      const level = row.getAttribute("data-level");
      const rowShade = (i % 2 === 1) ? "F4F6F9" : "FFFFFF";
      const barColor = levelHex(level);
      const segs = levelSegments(level);
      const last = i === dataRows.length - 1;

      const pct = { sin:0, inferior:0.09, minimo:0.22, medio:0.58, maximo:0.96 }[level];
      const inner = COL.seg * 10 - 80;
      const fw = Math.round(inner * pct);
      const barCellsNested = [];
      const nb = { top: none, bottom: none, left: none, right: none };
      if(fw > 0) barCellsNested.push(new TableCell({ width: dxa(fw), borders: nb, margins: { top: 0, bottom: 0, left: 0, right: 0 }, children: [ chip("", barColor, { line: 210, size: 4 }) ] }));
      barCellsNested.push(new TableCell({ width: dxa(inner - fw), borders: nb, margins: { top: 0, bottom: 0, left: 0, right: 0 }, children: [ chip("", "EEF1F4", { line: 210, size: 4 }) ] }));
      const barTable = new Table({
        width: dxa(inner), columnWidths: fw > 0 ? [fw, inner - fw] : [inner], layout: TableLayoutType.FIXED,
        borders: { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none },
        rows: [ new TableRow({ children: barCellsNested }) ]
      });
      const tail = new Paragraph({ children: [ new TextRun({ text: "", size: 2 }) ], spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT }, keepNext: !last });

      const bot = last ? thin : none;
      const bFirst = { top: thin, bottom: bot, left: thin, right: none };
      const bMid = { top: thin, bottom: bot, left: none, right: none };
      const bLast = { top: thin, bottom: bot, left: none, right: thin };
      const cells = [
        cell(COL.name, [ para([ run(name, { size: 17 }) ], { keepNext: !last }) ], { fill: rowShade, borders: bFirst }),
        cell(COL.pd,   [ para([ run(pd, { size: 17, bold: true }) ], { align: AlignmentType.CENTER, keepNext: !last }) ], { fill: rowShade, borders: bMid }),
        cell(COL.lvl,  [ chip(LEVEL_LABEL[level], barColor, { keepNext: !last, line: 250 }) ],
          { fill: rowShade, borders: bMid, margins: { top: 40, bottom: 40, left: 100, right: 100 } }),
        cell(COL.seg * 10, [ barTable, tail ], { fill: rowShade, borders: bLast, margins: { top: 40, bottom: 40, left: 40, right: 40 } })
      ];
      rows.push(new TableRow({ cantSplit: true, height: { value: 400, rule: HeightRule.ATLEAST }, children: cells }));
    });

    children.push(new Table({ width: dxa(W), columnWidths, layout: TableLayoutType.FIXED, rows }));
    children.push(spacer(220));
  });

  const doc = new Document({
    creator: "Calculadora Test Barcelona",
    title: pageTitle,
    styles: { default: { document: { run: { font: FONT, size: 17 } } } },
    sections: [{
      properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 720, bottom: 720, left: 864, right: 864 } } },
      children
    }]
  });
  const blob = await Packer.toBlob(doc);

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombreArchivo() + " - Perfil Test Barcelona.docx";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url), 2000);
}

/* ---------- Protocolo: calificación por ítem (Test Barcelona Revisado, normalización mexicana) ----------
   Cada subprueba del perfil abreviado se califica ítem por ítem como en el protocolo en papel y la suma
   pasa sola a la fila correspondiente del perfil.
   Reglas tomadas del propio protocolo:
   - D = puntuación directa; T = puntuación con tiempo.
   - Subpruebas con tiempo (0-1-2-3): D = número de ítems con puntaje mayor que 0; T = suma de los puntajes.
   - Praxis constructiva copia: D = suma de la corrección; T = D + bonificación por tiempo (solo si corrección = 2 o 3).
   - Imágenes superpuestas: D = suma de respuestas; T = D + bonificación (solo si respuestas = 4).
   - Memoria de textos: Evoc = evocación texto A + texto B; Preg = preguntas texto A + texto B. */
const O01 = [0,1], O012 = [0,1,2], O0123 = [0,1,2,3], O04 = [0,1,2,3,4], O05 = [0,1,2,3,4,5], OH = [0,0.5,1];
const L = a => a.map(n => ({ n }));
const LO = (a, o) => a.map((n, i) => ({ n, o: o[i] }));

const TXT_A = ["¿Qué persona sale en la historia?","¿Qué edad tenía, aproximadamente?","¿Qué animal sale en la historia?","¿Cómo eran los huevos que ponía?","¿Quería tener mucho oro la mujer?","¿Qué hizo con la gallina?","¿Qué hizo después de matarla?","¿Por qué la abrió, qué quería saber?","¿Cómo era por dentro la gallina?"].map(n => ({ n: "Texto A · " + n }));
const TXT_B = ["¿Cómo se llamaba el personaje de la historia?","¿Qué edad tenía?","¿Cuál era su cargo? ¿dónde?","¿En qué Estado de la República vivía?","¿Qué estaba haciendo o preparando?","¿Se encontraba bien de salud?","¿Lo llevaron al hospital? ¿a cuál?","¿Cuántos días estuvo internado?","¿Para hacerle qué, lo llevaron al hospital?","¿Qué le diagnosticaron?","¿Qué otros familiares salen en la historia?","¿Cómo se llamaba su mujer?","¿Cómo se llamaban sus hijos?","¿Qué hicieron después de salir del hospital?"].map(n => ({ n: "Texto B · " + n }));

const GESTOS = ["Saludo militar","«Loco»","Despedida","Amenaza","Váyase"];

const GRUPOS = [
  { id:"fluencia", sec:"2. Fluencia y contenido informativo", t:"Fluencia y gramática (0-10) · V4", tipo:"direct", max:10, out:["Fluencia y gramática"] },
  { id:"contenido", sec:"2. Fluencia y contenido informativo", t:"Contenido informativo (0-10) · V5", tipo:"direct", max:10, out:["Contenido informativo"] },

  { id:"opersona", sec:"4. Orientación", t:"Orientación en persona (07) · V8", tipo:"sum", opts:O01, out:["Orientación persona"],
    items:L(["Nombre y apellidos","Edad","Fecha de nacimiento","Lugar de nacimiento","Nombre de familiares cercanos","Dirección","Ocupación"]) },
  { id:"olugar", sec:"4. Orientación", t:"Orientación en espacio (05) · V9", tipo:"sum", opts:O01, out:["Orientación lugar"],
    items:L(["Ciudad","Lugar actual (situación)","Tipo de lugar (Hospital...)","Nombre del centro","Lugar en el centro (piso, servicio...)"]) },
  { id:"otiempo", sec:"4. Orientación", t:"Orientación en tiempo (23) · V10", tipo:"sum", out:["Orientación tiempo"],
    items:LO(["Día del mes","Mes","Año","Día de la semana","Hora","Parte del día"], [O01,[0,5],[0,5,10],O01,O01,[0,5]]) },

  { id:"digdir", sec:"5. Dígitos (atención y memoria de trabajo)", t:"Dígitos directos (09) · V11", tipo:"direct", max:9, nota:"Anota la puntuación de la serie más larga repetida correctamente.", out:["Dígitos directos"] },
  { id:"diginv", sec:"5. Dígitos (atención y memoria de trabajo)", t:"Dígitos inversos (08) · V12", tipo:"direct", max:8, nota:"Anota la puntuación de la serie más larga repetida correctamente.", out:["Dígitos inversos"] },

  { id:"serdir", sec:"6. Lenguaje automático-control mental", t:"Series en orden directo · V13 (D) y V14 (T)", tipo:"timed", opts:O012, nota:"Clave para el tiempo: 2 = 0-8 s, 1 = >8 s.",
    out:["Series orden directo","Series orden directo T."], items:L(["Contar de 1 a 20","Días de la semana","Meses del año"]) },
  { id:"serinv", sec:"6. Lenguaje automático-control mental", t:"Series en orden inverso · V15 (D) y V16 (T)", tipo:"timed", opts:O012, nota:"Clave para el tiempo: 2 = 0-15 s, 1 = >15 s.",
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

  { id:"ordenes", sec:"13. Comprensión verbal", t:"Comprensión de ejecución de órdenes (16) · V41", tipo:"sum", out:["Comp. realización órdenes"], nota:"Tiempo límite por ítem = 30 s.",
    items:LO(["Cierre los ojos","Enséñeme el puño","Señale al techo y luego al suelo","Ponga el lápiz encima de la tarjeta y después póngalo donde estaba antes","Ponga la llave al otro lado del lápiz y déle la vuelta a la tarjeta","Dé dos golpes a cada hombro, con dos dedos y manteniendo los ojos cerrados"], [O01,O01,O012,O0123,O04,O05]) },
  { id:"mvc", sec:"13. Comprensión verbal", t:"Material verbal complejo · V42 (D) y V43 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-5 s, 2 = 5-10 s, 1 = 10-30 s.",
    out:["Material verbal complejo","Material verbal complejo T."],
    items:L(["¿Una tabla se hunde en el agua?","¿El martillo sirve para cortar madera?","¿Dos kilos de harina pesan más que uno?","¿Se pone usted los zapatos antes que los calcetines?","¿Un caballo es más grande que un perro?","¿La semana santa llega antes que el día de muertos?","¿Un buen par de botas de hule puede protegernos del agua?","Si Pedro mató a Juan, ¿Pedro está muerto?","El padre del hermano y el hermano del padre ¿son la misma persona?"]) },

  { id:"leclog", sec:"14. Lectura-verbalización", t:"Lectura de logotomos · V48 (D) y V49 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-3 s, 2 = 3-10 s, 1 = >10 s.",
    out:["Lectura logatomos","Lectura logatomos T."], items:L(["lafu","tumo","tolamo","sotupi","sinapa","basomeda"]) },
  { id:"lectexto", sec:"14. Lectura-verbalización", t:"Lectura de texto (56) · V52", tipo:"direct", max:56, nota:"Palabras leídas correctamente (máximo 56).", out:["Lectura texto"] },

  { id:"complog", sec:"15. Comprensión lectora (sin verbalización)", t:"Comprensión de logotomos · V59 (D) y V60 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-3 s, 2 = 3-10 s, 1 = 10-20 s.",
    out:["Comp. logatomos","Comp. logatomos T."], items:L(["tumi","midu","togamo","sotupe","adicapo","basomido"]) },
  { id:"compfrases", sec:"15. Comprensión lectora (sin verbalización)", t:"Comprensión de frases y textos · V62 (D) y V63 (T)", tipo:"timed", opts:O0123,
    nota:"Ítems 1-5: 3 = 0-5 s, 2 = 5-10 s, 1 = 10-20 s. Ítems 6-8: 3 = 0-10 s, 2 = 10-20 s, 1 = 20-30 s.",
    out:["Comp. frases y textos","Comp. frases y textos T."],
    items:L(["1. El azúcar es... (DULCE)","2. Un gato puede... (MAULLAR)","3. Una madre tiene un... (HIJO)","4. El Sr. Martínez corta el cabello y el bigote. Es un... (PELUQUERO)","5. Muchos pájaros regresan en el verano. Construyen... (NIDOS)","6. Los artistas hacen pinturas o estatuas. Otro tipo de artista es el... (MÚSICO)","7. Las escuelas y las comunicaciones son muy caras. Todos pagamos por ellas a través de... (IMPUESTOS)","8. El aluminio fue muy caro de refinar. Ahora la electricidad ha solucionado el problema y el aluminio está... (BARATO)"]) },

  { id:"mecanica", sec:"16. Mecánica de la escritura", t:"Mecánica de la escritura (05) · V64", tipo:"direct", max:5,
    nota:"0 = no se reconoce; 1 = fracaso importante; 2 = imprenta con letras mal formadas; 3 = parcialmente ilegible; 4 = legible, cursiva inadecuada; 5 = normal.", out:["Mecánica de la escritura"] },

  { id:"dictlog", sec:"17. Dictado (escritura sin verbalización)", t:"Dictado de logotomos · V69 (D) y V70 (T)", tipo:"timed", opts:O0123, nota:"Clave para el tiempo: 3 = 0-3 s, 2 = 3-10 s, 1 = >10 s.",
    out:["Dictado logatomos","Dictado logatomos T."], items:L(["lafo","togamo","sinapo","tumi","sotupo","basomida"]) },

  { id:"denesc", sec:"18. Escritura espontánea", t:"Denominación escrita · V74 (D) y V75 (T)", tipo:"timed", opts:O0123,
    out:["Denominación escrita","Denominación escrita T."], items:L(["vaca","botella","avión","cuchara","lápiz","bicicleta"]) },

  { id:"gestoorden", sec:"19. Gesto simbólico (10)", t:"Gesto simbólico a la orden · V77 (derecha) y V78 (izquierda)", tipo:"sides", opts:O012,
    out:["Gesto simbólico orden derecha","Gesto simbólico orden izquierda"], items:L(GESTOS) },
  { id:"gestoimit", sec:"19. Gesto simbólico (10)", t:"Gesto simbólico por imitación · V79 (derecha) y V80 (izquierda)", tipo:"sides", opts:O012,
    out:["Gesto simbólico imitac. derecha","Gesto simbólico imitac. izquierda"], items:L(GESTOS) },

  { id:"posbil", sec:"22. Imitación de posturas", t:"Imitación de posturas bilateral (08) · V88", tipo:"sum", opts:O012, out:["Imitación posturas bilat."],
    items:L(["Dedos mano derecha horizontal-palma izquierda vertical","Índice-pulgar derechos contra izquierdos","Doble anillo entrelazado","«Mariposa»"]) },

  { id:"secpos", sec:"23. Secuencias de posturas (08)", t:"Secuencias de posturas · V89 (derecha) y V90 (izquierda)", tipo:"sides", opts:O012,
    out:["Secuencia de posturas derecha","Secuencia de posturas izquierda"], items:L(["Puño-palma-lado","Tapping","Alternancia gráfica","Bucles gráficos"]) },

  { id:"copia", sec:"24. Praxis constructiva gráfica", t:"Praxis constructiva, copia · V93 (D) y V94 (T)", tipo:"copia",
    nota:"Corrección 0-3. Anota el tiempo en segundos y la bonificación se calcula sola (solo si la corrección es 2 o 3). Sin tiempo, puedes marcar la bonificación a mano.",
    out:["Praxis const. copia","Praxis const. copia T."],
    items:[{n:"Círculo",h:"Bonif.: 3 = <5 s, 2 = 5-10 s, 1 = >10 s"},{n:"Cuadrado",h:"Bonif.: 3 = <5 s, 2 = 5-10 s, 1 = >10 s"},{n:"Triángulo",h:"Bonif.: 3 = <5 s, 2 = 5-10 s, 1 = >10 s"},{n:"Cruz",h:"Bonif.: 3 = <15 s, 2 = 15-30 s, 1 = >30 s"},{n:"Cubo",h:"Bonif.: 3 = <20 s, 2 = 20-40 s, 1 = >40 s"},{n:"Casita",h:"Bonif.: 3 = <30 s, 2 = 30-60 s, 1 = >60 s"}] },

  { id:"super", sec:"26. Imágenes superpuestas", t:"Imágenes superpuestas · V98 (D) y V99 (T)", tipo:"super",
    nota:"Respuestas 0-4. Anota el tiempo en segundos y la bonificación se calcula sola (solo con 4 respuestas y menos de 45 s: 3 = hasta 15 s, 2 = 15-30 s, 1 = 30-45 s). Sin tiempo, puedes marcarla a mano.",
    out:["Imágenes superpuestas","Imág. superpuestas T."],
    items:L(["1. a c d f b e g h","2. b d e f a c g h","3. b c d e a f g h","4. a b c f d e g h","5. a b c e d f g h"]) },

  { id:"memtextos", sec:"32. Memoria", t:"Memoria de textos inmediata (23) · V125 (Evoc) y V126 (Preg)", tipo:"texto",
    nota:"Cada ítem vale 0, 0.5 o 1. Evoc = evocación texto A + texto B; Preg = preguntas texto A + texto B.",
    out:["Memoria textos","Memoria textos preg."], items:TXT_A.concat(TXT_B) },
  { id:"memdif", sec:"32. Memoria", t:"Memoria de textos diferida, 5 min (23) · V131 (Evoc) y V132 (Preg)", tipo:"texto",
    nota:"Cada ítem vale 0, 0.5 o 1. Evoc = evocación texto A + texto B; Preg = preguntas texto A + texto B.",
    out:["Memoria textos diferida","Memoria textos dif. preg."], items:TXT_A.concat(TXT_B) },
  { id:"memvis", sec:"34. Memoria visual", t:"Memoria visual, reproducción diferida (16) · V139", tipo:"sum", out:["Memoria vis. reproducción"],
    items:LO(["Figura 1","Figura 2","Figura 3","Figura 4","Figura 5"], [O0123,O0123,O0123,O0123,O04]) },

  { id:"probar", sec:"36. Problemas aritméticos", t:"Problemas aritméticos · V144 (D) y V145 (T)", tipo:"timed", opts:O012,
    nota:"Ítems 1-3: 2 = 1-10 s, 1 = 10-20 s. Ítems 4-7: 2 = 1-20 s, 1 = 20-40 s. Ítems 8-10: 2 = 1-40 s, 1 = 40-60 s.",
    out:["Problemas aritméticos","Problemas aritméticos T."],
    items:L(["1. Juan tiene 5 naranjas y Antonio 6, ¿cuántas tienen entre los dos? (11)","2. María tiene 9 peras y da 3, ¿cuántas le quedan? (6)","3. ¿Cuántos huevos son dos docenas y media? (30)","4. María tiene 4 manzanas y Carmen 2 más que María, ¿cuántas tienen entre las dos? (10)","5. Un vendedor gana 25 pesos por cada uno de los 6 libros que vendió, ¿cuánto ganó en total? (150)","6. Si gastó 480 pesos comprando 20 metros de tela, ¿cuánto vale un metro? (24)","7. Un hombre va a la estación en 20 minutos, un ciclista va cinco veces más aprisa, ¿cuánto tardará? (4)","8. Un campesino tiene 10 hectáreas y saca 6 toneladas de cada una. Si entrega la tercera parte al gobierno, ¿cuánto le queda? (40)","9. Tenemos 18 libros en 2 libreros. En uno hay el doble que en el otro, ¿cuántos hay en cada uno? (6-12)","10. 25 obreros tardaron 10 días en hacer una obra, ¿cuántos días tardarán 10 obreros? (25)"]) },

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
  return a !== undefined ? a : o.b;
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
function filaPerfil(nombre){
  return Array.from(document.querySelectorAll("#sections .row:not([data-extra])"))
    .find(r => r.querySelector(".cell-subprueba").textContent.trim() === nombre);
}
function aplicarPD(nombre, valor){
  const txt = (valor === "" || valor === null || valor === undefined) ? "" : String(valor);
  store.pd[nombre] = txt;
  const fila = filaPerfil(nombre);
  if(fila){ fila.querySelector(".cell-pd").textContent = txt; recalc(fila); }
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

/* ---------- Interfaz ---------- */
function fmt(x){ return String(x); }
function setValor(g, key, val){
  const v = store.proto[g.id] = store.proto[g.id] || {};
  if(v[key] === val) delete v[key]; else v[key] = val;
  // si cambia la columna principal y la bonificación deja de aplicar, se limpia
  if(g.tipo === "copia" || g.tipo === "super"){
    const i = key.split("_")[0];
    const cols = colsDe(g);
    const o = valoresItem(g, Number(i));
    if(!cols[1].ok(o)) delete v[i + "_b"];
  }
  aplicarGrupo(g);
  pintarGrupo(g);
  programarGuardado();
}
function setTiempo(g, i, input){
  const v = store.proto[g.id] = store.proto[g.id] || {};
  const raw = input.value.trim().replace(",", ".");
  if(raw === ""){ delete v[i + "_t"]; input.classList.remove("bad"); }
  else{
    const x = Number(raw);
    if(isNaN(x) || x < 0 || x > 999){ input.classList.add("bad"); return; }
    input.classList.remove("bad");
    v[i + "_t"] = x;
  }
  aplicarGrupo(g);
  actualizarResumen(g);
  // se actualiza el botón de bonificación del ítem sin perder el foco del campo
  const fila = input.closest(".pitem");
  if(fila){
    const o = valoresItem(g, i), a = bonoAuto(g, i, o), bon = bonoDeItem(g, i, o), habil = colsDe(g)[1].ok(o);
    fila.querySelectorAll(".opts")[1].querySelectorAll(".ob").forEach(b => {
      b.classList.toggle("on", bon === Number(b.textContent));
      b.disabled = !habil || a !== undefined;
    });
  }
  programarGuardado();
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
  det.classList.toggle("hecho", !!r);
  if(!r){ tot.textContent = "sin calificar"; return; }
  tot.textContent = lab.map((l, i) => l + " " + fmt(r.res[i]) + "/" + mx[i]).join(" · ") + "  (" + r.n + "/" + totalItems(g) + ")";
  actualizarProgreso();
}
function botonesOpciones(g, key, opts, actual, habilitado){
  const w = document.createElement("span");
  w.className = "opts";
  opts.forEach(o => {
    const b = document.createElement("button");
    b.type = "button"; b.className = "ob" + (actual === o ? " on" : ""); b.textContent = fmt(o);
    if(!habilitado) b.disabled = true;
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
  if(g.nota){ const n = document.createElement("div"); n.className = "pnota"; n.textContent = g.nota; body.appendChild(n); }
  if(g.tipo === "direct"){
    const w = document.createElement("div"); w.className = "pdirect";
    const inp = document.createElement("input");
    inp.type = "text"; inp.inputMode = "decimal"; inp.placeholder = "0-" + g.max; inp.value = v.x === undefined ? "" : v.x;
    inp.oninput = () => setDirecto(g, inp);
    const sp = document.createElement("span"); sp.textContent = "PD (0 a " + g.max + ")";
    w.append(inp, sp); body.appendChild(w);
  }else{
    const cols = colsDe(g);
    if(cols.length > 1){
      const h = document.createElement("div"); h.className = "pitem phead";
      h.innerHTML = "<span></span>" + cols.map(c => "<span class='pcol'>" + c.l + "</span>").join("");
      h.style.gridTemplateColumns = "minmax(160px,1fr) " + cols.map(() => "auto").join(" ");
      body.appendChild(h);
    }
    g.items.forEach((it, i) => {
      const row = document.createElement("div"); row.className = "pitem";
      row.style.gridTemplateColumns = "minmax(160px,1fr) " + cols.map(() => "auto").join(" ");
      const nm = document.createElement("span"); nm.className = "pname"; nm.textContent = it.n;
      if(it.h){ const s = document.createElement("small"); s.textContent = it.h; nm.appendChild(s); }
      row.appendChild(nm);
      const vi = valoresItem(g, i);
      cols.forEach(c => {
        if(c.tiempo){
          const inp = document.createElement("input");
          inp.type = "text"; inp.inputMode = "decimal"; inp.className = "tiempo"; inp.placeholder = "s";
          inp.value = vi.t === undefined ? "" : vi.t;
          inp.oninput = () => setTiempo(g, i, inp);
          row.appendChild(inp);
          return;
        }
        const habil = c.ok ? c.ok(vi) : true;
        const auto = c.k === "b" && bonoAuto(g, i, vi) !== undefined;
        const actual = c.k === "b" ? bonoDeItem(g, i, vi) : vi[c.k];
        row.appendChild(botonesOpciones(g, i + "_" + c.k, it.o || c.opts, actual, habil && !auto));
      });
      body.appendChild(row);
    });
  }
  actualizarResumen(g);
}
function construirProtocolo(){
  const cont = document.getElementById("protoBody");
  cont.innerHTML = "";
  let secActual = "";
  GRUPOS.forEach(g => {
    if(g.sec !== secActual){
      secActual = g.sec;
      const h = document.createElement("div"); h.className = "psec"; h.textContent = g.sec; cont.appendChild(h);
    }
    const det = document.createElement("details");
    det.className = "pcard"; det.id = "g_" + g.id; det.open = true;
    const sm = document.createElement("summary");
    sm.innerHTML = "<span class='pt'></span><span class='ptot'></span>";
    sm.querySelector(".pt").textContent = g.t;
    const body = document.createElement("div"); body.className = "pbody";
    det.append(sm, body);
    cont.appendChild(det);
    pintarGrupo(g);
  });
  actualizarProgreso();
}
function actualizarProgreso(){
  const hechos = GRUPOS.filter(g => calcularGrupo(g)).length;
  document.getElementById("protoProgreso").textContent = hechos + " de " + GRUPOS.length + " subpruebas con calificación";
}
function plegarTodo(abrir){ document.querySelectorAll("#protoBody details").forEach(d => d.open = abrir); }

/* ---------- Datos del paciente ---------- */
const CAMPOS_DATOS = ["edad","esc","exp","fecha","eval"];
function gruposDeEdad(n){ return n < 20 ? null : n <= 49 ? "20-49" : n <= 70 ? "50-70" : "70"; }
function lineaFecha(f){ const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f || ""); return m ? m[3] + "/" + m[2] + "/" + m[1] : (f || ""); }
function datosCambio(){
  const d = {};
  CAMPOS_DATOS.forEach(k => { d[k] = document.getElementById("d_" + k).value.trim(); });
  store.datos = d;
  const p = document.querySelectorAll(".id-right > div");
  p[1].textContent = "Edad: " + (d.edad || "—") + " · Escolaridad: " + (d.esc ? d.esc + " años" : "—");
  p[2].textContent = "Expediente: " + (d.exp || "—") + " · Fecha: " + (lineaFecha(d.fecha) || "—");
  p[3].textContent = "Evaluador: " + (d.eval || "—");
  const aviso = document.getElementById("avisoEdad");
  aviso.textContent = "";
  const n = parseInt(d.edad, 10);
  if(!isNaN(n)){
    const gr = gruposDeEdad(n);
    if(!gr){ aviso.textContent = "No hay baremo cargado para menores de 20 años."; }
    else{
      aviso.textContent = "Baremo de edad sugerido: " + ({ "20-49":"20-49 años", "50-70":"50-70 años", "70":"mayores de 70 años" })[gr] + ". La escolaridad se elige arriba.";
      if(gr !== store.edad) cambiarEdad(gr);
    }
  }
  programarGuardado();
}
function llenarDatos(){
  const d = store.datos || {};
  CAMPOS_DATOS.forEach(k => { document.getElementById("d_" + k).value = d[k] || ""; });
}

function mostrar(v){
  document.getElementById("vistaProto").style.display = v === "proto" ? "block" : "none";
  document.getElementById("vistaPerfil").style.display = v === "perfil" ? "block" : "none";
  document.getElementById("tabProto").classList.toggle("on", v === "proto");
  document.getElementById("tabPerfil").classList.toggle("on", v === "perfil");
  store.vista = v;
  window.scrollTo(0, 0);
}

/* ---------- Inicio ---------- */
document.querySelectorAll("[data-field]").forEach(el=>{ el.setAttribute("data-default", el.innerHTML); });
cargarEstado();
if(!BAREMOS[store.edad] || !BAREMOS[store.edad][store.esc]){ store.edad = "50-70"; store.esc = "baja"; }
document.querySelectorAll("[data-field]").forEach(el=>{
  const k = el.getAttribute("data-field");
  if(typeof store.head[k] === "string") el.innerHTML = store.head[k];
});
refrescarSelects();
renderBaremo();
llenarDatos();
construirProtocolo();
aplicarTodoProtocolo();
mostrar(store.vista || "proto");
document.addEventListener("input", e=>{ if(e.target.classList && e.target.classList.contains("patient-name")) sincronizarNombre(); programarGuardado(); });
sincronizarNombre();
document.addEventListener("focusout", programarGuardado);
window.addEventListener("pagehide", ()=>{ try{ guardar(); }catch(e){} });
document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState === "hidden") guardar(); });
