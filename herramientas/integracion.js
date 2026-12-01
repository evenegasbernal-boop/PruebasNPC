
// ---- Herramientas de captura integradas ------------------------------------------------
// Clasificaciones semánticas, Memoria de trabajo visoespacial y Metamemoria van incrustadas
// en esta misma página (bloques <script type="text/plain" id="tool_src_*">, en base64). Cada
// una se abre en un panel a pantalla completa, guarda su propio avance en este navegador y,
// con "Pasar resultados a la calculadora", llena los renglones de puntaje bruto que le tocan.
const TOOLS = {
  clasif: {
    name: 'Clasificaciones semánticas',
    storeKey: 'banfe-clasif-sem-v1',
    keys: ['ClasifSemantica_TotalCategorias','ClasifSemantica_PromedioAnimales','ClasifSemantica_PuntuacionTotal','ClasifSemantica_TotalCategoriasAbstractas'],
    hasEsc: false,
    results(w){
      if(!w.filled().length) throw new Error('Aún no hay grupos con criterio capturados.');
      const R = w.compute();
      const pending = R.cats.filter(c=>c.crit && !c.type).length;
      return {
        values: {
          ClasifSemantica_TotalCategorias: R.all.length,
          ClasifSemantica_PromedioAnimales: Math.round(R.avgs.T*100)/100,
          ClasifSemantica_PuntuacionTotal: R.total,
          ClasifSemantica_TotalCategoriasAbstractas: R.by.A.length
        },
        warn: pending ? `${pending} categoría${pending>1?'s':''} sin clasificar (C/F/A) no se contaron.` : ''
      };
    }
  },
  mtv: {
    name: 'Memoria de trabajo visoespacial',
    storeKey: 'banfe-mtv-v1',
    keys: ['MemVisoesp_NivelMax','MemVisoesp_Perseveraciones','MemVisoesp_ErroresOrden'],
    hasEsc: true,
    results(w){
      const R = w.compute();
      if(!R.done) throw new Error('Aún no hay ensayos registrados.');
      return {
        values: {MemVisoesp_NivelMax: R.max, MemVisoesp_Perseveraciones: R.P, MemVisoesp_ErroresOrden: R.O},
        warn: (R.ended ? '' : 'La prueba sigue en curso. ') + (R.S ? `Sustituciones (${R.S}) no tienen renglón en la calculadora.` : '')
      };
    }
  },
  meta: {
    name: 'Metamemoria',
    storeKey: 'banfe-metamemoria-v1',
    keys: ['Metamemoria_ErroresNegativos','Metamemoria_ErroresPositivos'],
    hasEsc: true,
    results(w){
      const R = w.compute();
      if(!R.done) throw new Error('Aún no hay ensayos registrados.');
      const noPred = R.T.filter(t=>t.started && t.pred==null).length;
      const done = R.T.filter(t=>t.started).length;
      return {
        values: {Metamemoria_ErroresNegativos: R.neg, Metamemoria_ErroresPositivos: R.pos},
        warn: (done<5 ? `Solo hay ${done} de 5 ensayos. ` : '') + (noPred ? `${noPred} ensayo${noPred>1?'s':''} sin predicción no suman errores.` : '')
      };
    }
  }
};
const TOOL_OF_KEY = {};
for(const id in TOOLS) TOOLS[id].keys.forEach(k=>TOOL_OF_KEY[k]=id);

function toolSource(id){
  const b64 = document.getElementById('tool_src_'+id).textContent.replace(/\s+/g,'');
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder('utf-8').decode(bytes);
}
const toolFrames = {};
let openTool = null;
function toolFrame(id){
  if(toolFrames[id]) return toolFrames[id];
  const f = document.createElement('iframe');
  f.className = 'tool-frame';
  f.title = TOOLS[id].name;
  f.setAttribute('allow', 'clipboard-write');
  f.srcdoc = toolSource(id);
  document.getElementById('toolFrames').appendChild(f);
  toolFrames[id] = f;
  return f;
}
// Copia nombre, edad y escolaridad de la calculadora a la herramienta (la calculadora manda).
function syncPatientToTool(id){
  const f = toolFrames[id]; const d = f && f.contentDocument;
  if(!d || !d.getElementById('pname')) return;
  const set = (elId, v)=>{ const el = d.getElementById(elId); if(el && v!=='' && el.value!==v){ el.value = v; el.dispatchEvent(new Event('input', {bubbles:true})); } };
  set('pname', document.getElementById('pName').value.trim());
  const age = document.getElementById('pAge').value.match(/^\s*(\d{1,2})\b/);
  if(age) set('page', age[1]);
  const esc = document.getElementById('pSchool').value.match(/^\s*(\d{1,2})\s*(años)?\s*$/i);
  if(esc && TOOLS[id].hasEsc) set('pesc', esc[1]);
}
function showToolMsg(text, kind){
  const el = document.getElementById('toolMsg');
  el.textContent = text || ''; el.className = 'tool-msg' + (kind ? ' '+kind : '');
}
function openToolPanel(id){
  openTool = id;
  Object.entries(toolFrames).forEach(([k,f])=>f.hidden = k!==id);
  const f = toolFrame(id); f.hidden = false;
  document.getElementById('toolTitle').textContent = TOOLS[id].name;
  showToolMsg('');
  document.getElementById('toolOverlay').hidden = false;
  document.body.classList.add('tool-open');
  if(f.contentDocument && f.contentDocument.readyState==='complete' && f.contentWindow.compute) syncPatientToTool(id);
  else f.addEventListener('load', ()=>syncPatientToTool(id), {once:true});
}
function closeToolPanel(){
  document.getElementById('toolOverlay').hidden = true;
  document.body.classList.remove('tool-open');
  openTool = null;
}
// Llena los renglones de la calculadora con los resultados de la herramienta abierta.
function transferTool(id){
  const f = toolFrames[id];
  if(!f || !f.contentWindow || typeof f.contentWindow.compute !== 'function'){ showToolMsg('La herramienta aún se está cargando.', 'err'); return false; }
  let res;
  try{ res = TOOLS[id].results(f.contentWindow); }
  catch(e){ showToolMsg(e.message || 'No se pudieron leer los resultados.', 'err'); return false; }
  const done = [], missing = [];
  for(const key in res.values){
    const row = document.getElementById('row_'+key);
    if(!row || !DATA[key]){ missing.push(key); continue; }
    const chk = row.querySelector('input[type=checkbox]');
    const raw = row.querySelector('input[type=number]');
    if(!chk.checked){ chk.checked = true; chk.dispatchEvent(new Event('change', {bubbles:true})); }
    raw.value = String(res.values[key]);
    raw.dispatchEvent(new Event('input', {bubbles:true}));
    row.classList.remove('tool-flash'); void row.offsetWidth; row.classList.add('tool-flash');
    done.push(`${DATA[key].metric}: ${res.values[key]}`);
  }
  drawChart(2);
  scheduleSave();
  if(!done.length){ showToolMsg('El perfil normativo elegido no tiene renglones para esta prueba.', 'err'); return false; }
  const extra = [(res.warn||'').trim(), missing.length ? `${missing.length} dato(s) no existen en este perfil.` : ''].filter(Boolean).join(' ');
  showToolMsg('Pasado a la calculadora · ' + done.join(' · ') + (extra ? ' · ' + extra : ''), extra ? 'warn' : 'ok');
  document.getElementById('toolStatus_'+id).textContent = '✓ pasado ' + new Date().toLocaleTimeString('es-MX',{hour:'2-digit',minute:'2-digit'});
  return true;
}
// Agrega el botón "Abrir herramienta" junto a cada prueba que tiene herramienta de captura.
function decorateToolRows(){
  Object.keys(TOOL_OF_KEY).forEach(key=>{
    const row = document.getElementById('row_'+key);
    if(!row) return;
    const cell = row.querySelector('.instr-cell');
    if(!cell || cell.querySelector('.tool-link')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tool-link';
    b.textContent = 'Abrir herramienta';
    b.title = 'Captura la prueba con su herramienta y pasa los resultados a este renglón';
    b.addEventListener('click', ()=>openToolPanel(TOOL_OF_KEY[key]));
    cell.appendChild(b);
  });
}
const _buildUIBase = buildUI;
buildUI = function(){ _buildUIBase(); decorateToolRows(); };
decorateToolRows();

document.querySelectorAll('[data-open-tool]').forEach(b=>b.addEventListener('click', ()=>openToolPanel(b.dataset.openTool)));
document.getElementById('toolClose').addEventListener('click', closeToolPanel);
document.getElementById('toolTransfer').addEventListener('click', ()=>{ if(openTool) transferTool(openTool); });
document.getElementById('toolTransferClose').addEventListener('click', ()=>{ if(openTool && transferTool(openTool)) setTimeout(closeToolPanel, 900); });
document.addEventListener('keydown', e=>{ if(e.key==='Escape' && openTool) closeToolPanel(); });

// Respaldo: el JSON de la calculadora también lleva el avance de las tres herramientas.
function toolsSnapshot(){
  const out = {};
  for(const id in TOOLS){ try{ const t = localStorage.getItem(TOOLS[id].storeKey); if(t) out[id] = JSON.parse(t); }catch(e){} }
  return out;
}
function restoreTools(obj){
  if(!obj || typeof obj !== 'object') return;
  for(const id in TOOLS){
    try{
      if(obj[id] && typeof obj[id] === 'object') localStorage.setItem(TOOLS[id].storeKey, JSON.stringify(obj[id]));
      else localStorage.removeItem(TOOLS[id].storeKey);
    }catch(e){}
    resetToolFrame(id);
  }
}
function resetToolFrame(id){
  if(toolFrames[id]){ toolFrames[id].remove(); delete toolFrames[id]; }
  const st = document.getElementById('toolStatus_'+id); if(st) st.textContent = '';
}
function clearTools(){
  for(const id in TOOLS){ try{ localStorage.removeItem(TOOLS[id].storeKey); }catch(e){} resetToolFrame(id); }
}
