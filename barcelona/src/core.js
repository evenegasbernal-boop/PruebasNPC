/* ===================== NÚCLEO COMPARTIDO (calculadora y protocolo) ===================== */

/* ---------- Almacenamiento local seguro ---------- */
function storageGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function storageSet(k,v){ try{ localStorage.setItem(k,v); return true; }catch(e){ return false; } }
function storageDel(k){ try{ localStorage.removeItem(k); }catch(e){} }

/* ---------- Fechas y edad cronológica ---------- */
const NP_MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

// Cuenta los meses completos desde el nacimiento (si el día no existe en el mes,
// cuenta el último día de ese mes) y después los días restantes.
function edadCronologica(nacimiento, evaluacion) {
  const diaUTC = (a, m, d) => Date.UTC(a, m, Math.min(d, new Date(Date.UTC(a, m + 1, 0)).getUTCDate()));
  const a0 = nacimiento.getFullYear(), m0 = nacimiento.getMonth(), d0 = nacimiento.getDate();
  const fin = Date.UTC(evaluacion.getFullYear(), evaluacion.getMonth(), evaluacion.getDate());
  if (fin < Date.UTC(a0, m0, d0)) return null; // evaluación anterior al nacimiento
  let meses = (evaluacion.getFullYear() - a0) * 12 + evaluacion.getMonth() - m0;
  if (diaUTC(a0, m0 + meses, d0) > fin) meses--;
  const dias = Math.round((fin - diaUTC(a0, m0 + meses, d0)) / 864e5);
  return { anios: Math.floor(meses / 12), meses: meses % 12, dias };
}
function edadTexto(e){
  if(!e) return '';
  const p = (n, s, pl) => n + ' ' + (n === 1 ? s : pl);
  return `${p(e.anios,'año','años')} ${p(e.meses,'mes','meses')} ${p(e.dias,'día','días')}`;
}
function isoValida(s){
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || ''));
  if(!m) return false;
  const d = new Date(+m[1], +m[2]-1, +m[3]);
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2]-1 && d.getDate() === +m[3];
}
function isoADate(s){ if(!isoValida(s)) return null; const [a,m,d] = s.split('-').map(Number); return new Date(a, m-1, d); }
function dateAIso(d){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
function hoyIso(){ return dateAIso(new Date()); }
function fechaLarga(iso){ const d = isoADate(iso); return d ? `${d.getDate()} de ${NP_MESES[d.getMonth()]} de ${d.getFullYear()}` : ''; }
function fechaCorta(iso){ const d = isoADate(iso); return d ? `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}` : ''; }
function sinAcentos(s){ return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
/* Acepta dd/mm/aaaa (también con - o .), "14 de marzo de 2019" e ISO AAAA-MM-DD. Devuelve ISO o null. */
function parseFechaFlexible(texto){
  const s = sinAcentos(String(texto || '').trim().toLowerCase());
  if(!s) return null;
  let m, a, mes, d;
  if((m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s))){ a = +m[1]; mes = +m[2]; d = +m[3]; }
  else if((m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(s))){ d = +m[1]; mes = +m[2]; a = +m[3]; }
  else if((m = /^(\d{1,2})\s*(?:de\s+)?([a-z]+)\.?\s*(?:de(?:l)?\s+)?(\d{4})$/.exec(s))){
    const idx = NP_MESES.findIndex(x => x === m[2] || (m[2].length >= 3 && x.startsWith(m[2])) || (m[2] === 'setiembre' && x === 'septiembre'));
    if(idx < 0) return null;
    d = +m[1]; mes = idx + 1; a = +m[3];
  } else return null;
  const iso = `${a}-${String(mes).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  return isoValida(iso) ? iso : null;
}

/* ---------- Nombres de archivo: {Paciente}_{Prueba}_{Documento}_{AAAA-MM-DD}.{ext} ---------- */
function limpiarParaArchivo(s){
  return sinAcentos(s)
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '_')
    .replace(/[^A-Za-z0-9_\-]/g, '')
    .replace(/_+/g, '_')
    .replace(/^[_\-]+|[_\-]+$/g, '');
}
function nombreArchivo(paciente, prueba, documento, fecha, ext){
  let pac = limpiarParaArchivo(paciente).slice(0, 60).replace(/[_\-]+$/,'');
  if(!pac) pac = 'Sin_nombre';
  const f = fecha || hoyIso();
  const base = [pac, prueba, documento, f].filter(Boolean).join('_');
  return ext ? `${base}.${ext}` : base;
}
function fechaHoraArchivo(d){
  d = d || new Date();
  return `${dateAIso(d)}_${String(d.getHours()).padStart(2,'0')}-${String(d.getMinutes()).padStart(2,'0')}`;
}
function descargarBlob(blob, nombre){
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = nombre;
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url), 4000);
}
function descargarJSON(obj, nombre){ descargarBlob(new Blob([JSON.stringify(obj, null, 2)], {type:'application/json'}), nombre); }
/* Imprimir / Guardar en PDF proponiendo el nombre de archivo correcto */
function imprimirConNombre(nombreSinExt){
  const anterior = document.title;
  document.title = nombreSinExt;
  window.addEventListener('afterprint', ()=>{ document.title = anterior; }, {once:true});
  window.print();
}

/* ---------- Avisos con aria-live (sin alert) ---------- */
function npContenedorAvisos(){
  let c = document.getElementById('npAvisos');
  if(!c){ c = document.createElement('div'); c.id = 'npAvisos'; c.className = 'np-avisos'; c.setAttribute('role','status'); c.setAttribute('aria-live','polite'); document.body.appendChild(c); }
  return c;
}
/* npAviso(texto, {tipo:'info'|'ok'|'error', acciones:[{texto, fn, principal}], duracion:ms, id}) */
function npAviso(texto, opt = {}){
  const c = npContenedorAvisos();
  if(opt.id){ const prev = document.getElementById(opt.id); if(prev) prev.remove(); }
  const el = document.createElement('div');
  el.className = 'np-aviso' + (opt.tipo ? ' ' + opt.tipo : '');
  if(opt.id) el.id = opt.id;
  const t = document.createElement('span'); t.className = 'np-aviso-txt'; t.textContent = texto; el.appendChild(t);
  const cerrar = ()=>{ if(!el.isConnected) return; el.classList.add('saliendo'); setTimeout(()=>el.remove(), 170); };
  (opt.acciones || []).forEach(a=>{
    const b = document.createElement('button'); b.type = 'button'; b.textContent = a.texto;
    if(a.principal) b.className = 'principal';
    b.addEventListener('click', ()=>{ cerrar(); a.fn && a.fn(); });
    el.appendChild(b);
  });
  if(opt.cerrable !== false && (opt.acciones || []).length === 0 && !opt.duracion){
    const b = document.createElement('button'); b.type = 'button'; b.textContent = 'Cerrar'; b.addEventListener('click', cerrar); el.appendChild(b);
  }
  c.appendChild(el);
  const dur = opt.duracion === undefined ? ((opt.acciones || []).length ? 0 : 5000) : opt.duracion;
  if(dur) setTimeout(cerrar, dur);
  el.cerrar = cerrar;
  return el;
}
function npAnunciar(texto){
  let r = document.getElementById('npAnuncio');
  if(!r){ r = document.createElement('div'); r.id = 'npAnuncio'; r.className = 'np-sr'; r.setAttribute('aria-live','assertive'); document.body.appendChild(r); }
  r.textContent = ''; setTimeout(()=>{ r.textContent = texto; }, 30);
}

/* ---------- Carga de librerías externas ---------- */
function loadScript(src){
  return new Promise((res, rej)=>{
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = ()=>rej(new Error('no se pudo cargar ' + src));
    document.head.appendChild(s);
  });
}
/* ---------- Calendario estilo Apple (flatpickr 4.6.13) ---------- */
function npFechaInit(input, opt = {}){
  const etiqueta = opt.etiqueta || 'Fecha';
  const notificar = ()=>{ input.dispatchEvent(new Event('input', {bubbles:true})); input.dispatchEvent(new Event('change', {bubbles:true})); };
  if(!window.flatpickr){
    // Respaldo: campo nativo <input type="date">
    input.type = 'date';
    if(opt.maxHoy) input.max = hoyIso();
    return null;
  }
  input.type = 'text';
  const locale = Object.assign({}, (flatpickr.l10ns && flatpickr.l10ns.es) || {}, {firstDayOfWeek: 1});
  const anioMax = new Date().getFullYear() + 1;
  /* Año en dos toques: primero la década y después el año (sin listas largas). */
  let botonAnio = null, panel = null, decada = 0;
  const topeAnio = opt.maxHoy ? new Date().getFullYear() : anioMax;
  const crear = (tag, clase, texto)=>{ const e = document.createElement(tag); e.className = clase; if(tag === 'button') e.type = 'button'; if(texto) e.textContent = texto; return e; };
  const sincronizar = (fp)=>{ if(botonAnio) botonAnio.textContent = String(fp.currentYear); };
  const verPanel = (abrir)=>{ panel.hidden = !abrir; botonAnio.setAttribute('aria-expanded', String(abrir)); };
  function crearPanelAnios(fp){
    panel = crear('div', 'np-anios'); panel.hidden = true;
    const decadas = crear('div', 'np-decadas'), anios = crear('div', 'np-lista-anios');
    const porDecada = [], porAnio = [];
    // Los botones se crean una vez: si se quitaran al tocarlos, flatpickr cerraría el calendario.
    const pintar = ()=>{
      porDecada.forEach(b=> b.setAttribute('aria-pressed', String(+b.dataset.d === decada)));
      porAnio.forEach((b, i)=>{
        const y = decada + i;
        b.textContent = y; b.disabled = y > topeAnio;
        b.setAttribute('aria-pressed', String(y === fp.currentYear));
      });
    };
    for(let d = 1920; d <= topeAnio; d += 10){
      const b = crear('button', 'np-decada', d + 's'); b.dataset.d = d;
      b.setAttribute('aria-label', 'Década de ' + d);
      b.onclick = ()=>{ decada = d; pintar(); };
      porDecada.push(b); decadas.append(b);
    }
    for(let i = 0; i < 10; i++){
      const b = crear('button', 'np-anio');
      b.onclick = ()=>{ fp.changeYear(+b.textContent); sincronizar(fp); verPanel(false); };
      porAnio.push(b); anios.append(b);
    }
    panel.append(decadas, anios);
    panel.pintar = ()=>{ decada = Math.max(1920, Math.floor(fp.currentYear / 10) * 10); pintar(); };
    return panel;
  }
  const fp = flatpickr(input, {
    locale, dateFormat: 'Y-m-d', altInput: true, altFormat: 'larga', altInputClass: (input.className || '') + ' np-fecha-alt',
    allowInput: true, disableMobile: true, monthSelectorType: 'dropdown', animate: false,
    maxDate: opt.maxHoy ? 'today' : null,
    ariaDateFormat: 'larga',
    formatDate: (d, f)=> f === 'Y-m-d' ? dateAIso(d) : `${d.getDate()} de ${NP_MESES[d.getMonth()]} de ${d.getFullYear()}`,
    parseDate: (s)=>{ const iso = parseFechaFlexible(s); return iso ? isoADate(iso) : undefined; },
    onReady: (sel, str, fp)=>{
      const cal = fp.calendarContainer;
      cal.classList.add('np-cal');
      cal.setAttribute('aria-label', 'Calendario: ' + etiqueta);
      // Mes: desplegable con flechita
      const mesSel = fp.monthsDropdownContainer;
      if(mesSel){
        mesSel.setAttribute('aria-label', 'Mes');
        const envMes = document.createElement('span'); envMes.className = 'np-sel';
        mesSel.parentNode.insertBefore(envMes, mesSel); envMes.appendChild(mesSel);
      }
      // Año: botón que abre la cuadrícula de décadas y años
      const wrap = fp.currentYearElement && fp.currentYearElement.parentNode;
      botonAnio = crear('button', 'selector-anio');
      botonAnio.setAttribute('aria-label', 'Elegir año'); botonAnio.setAttribute('aria-expanded', 'false');
      const envAnio = crear('span', 'np-sel'); envAnio.appendChild(botonAnio);
      if(wrap && wrap.parentNode) wrap.parentNode.insertBefore(envAnio, wrap.nextSibling);
      cal.appendChild(crearPanelAnios(fp));
      botonAnio.onclick = ()=>{ if(panel.hidden) panel.pintar(); verPanel(panel.hidden); };
      sincronizar(fp);
      // Pie: Hoy / Borrar
      const pie = document.createElement('div'); pie.className = 'np-fp-pie';
      const bHoy = document.createElement('button'); bHoy.type = 'button'; bHoy.textContent = 'Hoy';
      bHoy.addEventListener('click', ()=>{ fp.setDate(new Date(), true); fp.close(); });
      const bBorrar = document.createElement('button'); bBorrar.type = 'button'; bBorrar.textContent = 'Borrar';
      bBorrar.addEventListener('click', ()=>{ fp.clear(); fp.close(); notificar(); });
      pie.appendChild(bHoy); pie.appendChild(bBorrar); cal.appendChild(pie);
      // Normaliza lo escrito al salir del campo
      const alt = fp.altInput;
      if(alt){
        alt.setAttribute('aria-label', etiqueta + ' (dd/mm/aaaa)');
        alt.placeholder = opt.placeholder || 'dd/mm/aaaa';
        alt.inputMode = 'numeric';
        alt.addEventListener('input', (e)=>{
          // 14031955 → 14/03/1955 mientras se escribe
          const v = alt.value;
          if(e.inputType === 'deleteContentBackward' || !/^[\d/]+$/.test(v) || alt.selectionStart !== v.length) return;
          if(/^\d{2}$|^\d{2}\/\d{2}$/.test(v)) alt.value = v + '/';
          else if(/^\d{8}$/.test(v)) alt.value = v.replace(/(..)(..)(....)/, '$1/$2/$3');
        });
        alt.addEventListener('blur', ()=>{
          const txt = alt.value.trim();
          if(!txt){ alt.removeAttribute('aria-invalid'); if(input.value){ fp.clear(); notificar(); } return; }
          const iso = parseFechaFlexible(txt);
          if(!iso || (opt.maxHoy && iso > hoyIso())){
            alt.setAttribute('aria-invalid','true');
            npAviso(`${etiqueta}: "${txt}" no es una fecha válida${iso ? ' (no puede ser futura)' : ''}. Escriba dd/mm/aaaa o "14 de marzo de 2019".`, {tipo:'error', id:'aviso-fecha-' + input.id});
            return;
          }
          alt.removeAttribute('aria-invalid');
          if(iso !== input.value){ fp.setDate(iso, true); }
          else alt.value = fechaLarga(iso);
        });
      }
    },
    onOpen: (sel, str, fp)=>{
      sincronizar(fp);
      if(panel) verPanel(false);
      const cal = fp.calendarContainer;
      cal.classList.remove('np-cerrando');
      const arriba = cal.classList.contains('arrowBottom');
      const derecha = cal.classList.contains('arrowRight');
      cal.style.transformOrigin = `${derecha ? 'right' : 'left'} ${arriba ? 'bottom' : 'top'}`;
    },
    onClose: (sel, str, fp)=>{
      const cal = fp.calendarContainer;
      cal.classList.add('np-cerrando');
      clearTimeout(cal._npT); cal._npT = setTimeout(()=>cal.classList.remove('np-cerrando'), 160);
    },
    onYearChange: (s, t, fp)=> sincronizar(fp),
    onMonthChange: (s, t, fp)=> sincronizar(fp),
    onChange: (sel, str, fp)=>{
      sincronizar(fp);
      if(fp.altInput) fp.altInput.removeAttribute('aria-invalid');
      if(sel[0]) npAnunciar(`${etiqueta}: ${fechaLarga(dateAIso(sel[0]))}`);
      notificar();
    }
  });
  input._fp = fp;
  return fp;
}
/* Asigna una fecha ISO a un campo (con o sin flatpickr) sin disparar eventos */
function npFechaSet(input, iso){
  if(input._fp){ if(iso && isoValida(iso)) input._fp.setDate(iso, false); else input._fp.clear(false); }
  else input.value = (iso && isoValida(iso)) ? iso : '';
}
function npCargarFlatpickr(){
  return new Promise((res)=>{
    if(window.flatpickr) return res(true);
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = 'https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/flatpickr.min.css';
    document.head.insertBefore(css, document.head.firstChild);
    const t = setTimeout(()=>res(!!window.flatpickr), 6000);
    loadScript('https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/flatpickr.min.js')
      .then(()=>loadScript('https://cdn.jsdelivr.net/npm/flatpickr@4.6.13/dist/l10n/es.js'))
      .then(()=>{ clearTimeout(t); res(!!window.flatpickr); })
      .catch(()=>{ clearTimeout(t); res(false); });
  });
}

/* ---------- Copias de seguridad en IndexedDB ---------- */
const NPCopias = {
  _db: null,
  abrir(){
    if(this._db) return Promise.resolve(this._db);
    return new Promise((res, rej)=>{
      if(!window.indexedDB) return rej(new Error('Este navegador no permite copias de seguridad (IndexedDB).'));
      const r = indexedDB.open('np_copias_seguridad', 1);
      setTimeout(()=>rej(new Error('El navegador no respondió al guardar la copia.')), 3000);
      r.onupgradeneeded = ()=>{ const s = r.result.createObjectStore('copias', {keyPath:'id', autoIncrement:true}); s.createIndex('app', 'app'); };
      r.onsuccess = ()=>{ this._db = r.result; res(this._db); };
      r.onerror = ()=> rej(r.error);
    });
  },
  async _tx(modo, fn){
    const db = await this.abrir();
    return new Promise((res, rej)=>{
      const tx = db.transaction('copias', modo); const st = tx.objectStore('copias');
      let out; const p = fn(st); if(p) p.onsuccess = ()=>{ out = p.result; };
      tx.oncomplete = ()=>res(out); tx.onerror = ()=>rej(tx.error); tx.onabort = ()=>rej(tx.error);
    });
  },
  /* Si el navegador no puede abrir IndexedDB, las copias van a localStorage. */
  simple: null,
  async _simple(){
    if(this.simple === null){ try{ await this.abrir(); this.simple = false; }catch(e){ this.simple = true; } }
    return this.simple;
  },
  _leer(){ try{ return JSON.parse(localStorage.getItem('np_copias_simple') || '[]'); }catch(e){ return []; } },
  _escribir(lista){
    // Sin espacio: se sacrifican primero las automáticas más antiguas; las manuales no se borran.
    for(;;){
      try{ localStorage.setItem('np_copias_simple', JSON.stringify(lista)); return; }
      catch(e){
        const i = lista.findIndex(c => c.tipo === 'Automática');
        if(i < 0) throw new Error('El navegador no permite guardar copias. Toque «Guardar» para descargar el archivo.');
        lista.splice(i, 1);
      }
    }
  },
  async agregar(app, tipo, paciente, datos, fecha){
    const reg = {app, tipo, paciente: paciente || '', fecha: fecha || new Date().toISOString(), datos};
    reg.tamano = new Blob([JSON.stringify(datos)]).size;
    if(await this._simple()){
      const lista = this._leer();
      reg.id = lista.reduce((m, c) => Math.max(m, c.id), 0) + 1;
      lista.push(reg);
      const autos = lista.filter(c => c.tipo === 'Automática');
      const sobran = new Set(autos.slice(0, Math.max(0, autos.length - 10)));
      this._escribir(lista.filter(c => !sobran.has(c)));
      return reg.id;
    }
    const id = await this._tx('readwrite', st=>st.add(reg));
    await this.podar(app, 30);
    return id;
  },
  async listar(app){
    const todas = await this._simple() ? this._leer().filter(c=>c.app === app) : await this._tx('readonly', st=>st.index('app').getAll(app));
    return (todas || []).sort((a,b)=> b.fecha.localeCompare(a.fecha));
  },
  async obtener(id){ return await this._simple() ? this._leer().find(c=>c.id === id) : this._tx('readonly', st=>st.get(id)); },
  async borrar(id){ return await this._simple() ? this._escribir(this._leer().filter(c=>c.id !== id)) : this._tx('readwrite', st=>st.delete(id)); },
  async podar(app, max){
    const autos = (await this.listar(app)).filter(c=>c.tipo === "Automática");
    for(const c of autos.slice(max)) await this.borrar(c.id);
  }
};
function npTamano(b){ return b < 1024 ? b + ' B' : (b < 1048576 ? (b/1024).toFixed(1) + ' KB' : (b/1048576).toFixed(2) + ' MB'); }
function npHoraHHMM(d){ return String(d.getHours()).padStart(2,'0') + ':' + String(d.getMinutes()).padStart(2,'0'); }
function npFechaHoraLegible(iso){ const d = new Date(iso); if(isNaN(d)) return ''; return fechaCorta(dateAIso(d)) + ' ' + npHoraHHMM(d); }

/* Panel de copias. cfg = {app, prueba, restaurar(datos), antesDeRestaurar()} */
async function npAbrirCopias(cfg){
  let dlg = document.getElementById('npHojaCopias');
  if(!dlg){
    dlg = document.createElement('dialog');
    dlg.id = 'npHojaCopias'; dlg.className = 'np-hoja';
    dlg.setAttribute('aria-labelledby', 'npHojaCopiasTit');
    dlg.innerHTML = `<div class="np-hoja-cab"><h2 id="npHojaCopiasTit">Copias de seguridad</h2>
      <button type="button" class="np-btn c-turquesa" id="npCopiasTodas">${NP_ICON.descargar}Descargar todas</button>
      <button type="button" class="np-btn c-claro" id="npCopiasCerrar" aria-label="Cerrar">Cerrar</button></div>
      <div class="np-hoja-cuerpo" id="npCopiasCuerpo"></div>`;
    document.body.appendChild(dlg);
    dlg.addEventListener('click', e=>{ if(e.target === dlg) dlg.close(); });
    dlg.querySelector('#npCopiasCerrar').addEventListener('click', ()=>dlg.close());
  }
  const pintar = async ()=>{
    const cuerpo = dlg.querySelector('#npCopiasCuerpo');
    let lista = [];
    try{ lista = await NPCopias.listar(cfg.app); }catch(e){ cuerpo.innerHTML = `<div class="vacio">${e.message}</div>`; return; }
    if(!lista.length){ cuerpo.innerHTML = '<div class="vacio">Todavía no hay copias. Se crean solas cada 5 minutos si hubo cambios, y antes de limpiar, cargar o restaurar.</div>'; return; }
    cuerpo.innerHTML = `<table><thead><tr><th>Fecha</th><th>Paciente</th><th>Tipo</th><th>Tamaño</th><th></th></tr></thead><tbody>${
      lista.map(c=>`<tr data-id="${c.id}"><td>${npFechaHoraLegible(c.fecha)}</td><td>${(c.paciente || 'Sin nombre').replace(/</g,'&lt;')}</td>
        <td><span class="np-tipo${c.tipo === 'Manual' ? ' manual' : ''}">${String(c.tipo).replace(/</g,'&lt;')}</span></td><td>${npTamano(c.tamano || 0)}</td>
        <td class="acciones"><button type="button" class="np-btn c-verde" data-acc="restaurar">Restaurar</button><button type="button" class="np-btn c-turquesa" data-acc="descargar">Descargar</button><button type="button" class="np-btn c-peligro" data-acc="eliminar">Eliminar</button></td></tr>`).join('')
    }</tbody></table>`;
  };
  dlg.onclick = async (e)=>{
    const b = e.target.closest('button[data-acc]'); if(!b) return;
    const id = +b.closest('tr').dataset.id;
    const c = await NPCopias.obtener(id); if(!c) return;
    if(b.dataset.acc === 'restaurar'){
      if(!confirm(`¿Restaurar la copia del ${npFechaHoraLegible(c.fecha)} (${c.paciente || 'sin nombre'})? Antes se guardará una copia del estado actual.`)) return;
      await cfg.antesDeRestaurar();
      cfg.restaurar(c.datos);
      dlg.close();
      npAviso('Copia restaurada (' + npFechaHoraLegible(c.fecha) + ').', {tipo:'ok'});
    } else if(b.dataset.acc === 'descargar'){
      descargarJSON({app: cfg.app, tipo: 'avance', version: cfg.version, guardado: c.fecha, datos: c.datos},
        nombreArchivo(c.paciente, cfg.prueba, 'Copia_de_seguridad', fechaHoraArchivo(new Date(c.fecha)), 'json'));
    } else if(b.dataset.acc === 'eliminar'){
      if(!confirm('¿Eliminar esta copia de seguridad?')) return;
      await NPCopias.borrar(id); pintar();
    }
  };
  dlg.querySelector('#npCopiasTodas').onclick = async ()=>{
    const lista = await NPCopias.listar(cfg.app);
    if(!lista.length){ npAviso('No hay copias para descargar.'); return; }
    descargarJSON({app: cfg.app, tipo: 'copias', version: cfg.version, guardado: new Date().toISOString(), copias: lista.map(({id, ...r})=>r)},
      nombreArchivo(cfg.pacienteActual ? cfg.pacienteActual() : '', cfg.prueba, 'Copias_de_seguridad', fechaHoraArchivo(), 'json'));
  };
  await pintar();
  if(!dlg.open) dlg.showModal();
}
async function npImportarPaqueteCopias(app, paquete){
  let n = 0;
  for(const c of (paquete.copias || [])){
    if(!c || typeof c !== 'object' || !c.datos) continue;
    await NPCopias.agregar(app, c.tipo === 'Manual' ? 'Manual' : (c.tipo || 'Importada'), c.paciente || '', c.datos, c.fecha);
    n++;
  }
  return n;
}

/* ---------- Ficha de paciente (np-ficha-paciente v1) ---------- */
function npValidarFicha(f){
  if(!f || typeof f !== 'object' || f.formato !== 'np-ficha-paciente' || !f.paciente || typeof f.paciente !== 'object') return null;
  const p = f.paciente, out = {};
  ['nombre','sexo','edad','escolaridad','escuela','lateralidad','evaluador','motivo'].forEach(k=>{ out[k] = typeof p[k] === 'string' ? p[k].trim() : ''; });
  ['fechaNacimiento','fechaEvaluacion'].forEach(k=>{ out[k] = (typeof p[k] === 'string' && isoValida(p[k])) ? p[k] : ''; });
  return {formato: f.formato, version: f.version, exportado: typeof f.exportado === 'string' ? f.exportado : '', origen: typeof f.origen === 'string' ? f.origen : '', paciente: out};
}
function npMapearSexo(s, opciones){
  const v = sinAcentos(s).toLowerCase();
  if(!v) return '';
  const fem = /^(f|femenino|mujer)$/.test(v), mas = /^(m|masculino|hombre|varon)$/.test(v);
  const buscar = (cands)=> opciones.find(o=> cands.includes(sinAcentos(o).toLowerCase())) || '';
  if(fem) return buscar(['mujer','f','femenino']);
  if(mas) return buscar(['hombre','varon','m','masculino']);
  return buscar([v]);
}
/* Escucha la ficha que deja el reporte, archivos arrastrados y pegados.
   cfg = {app, alRecibirJSON(obj, origen), revisarPendiente()} */
function npConfigurarEntradas(cfg){
  // Arrastrar y soltar
  let zona = document.getElementById('npDrop');
  if(!zona){ zona = document.createElement('div'); zona.id = 'npDrop'; zona.className = 'np-drop'; zona.textContent = 'Suelta la ficha o el avance aquí'; document.body.appendChild(zona); }
  let cont = 0;
  const esArchivo = e => e.dataTransfer && [...(e.dataTransfer.types || [])].includes('Files');
  window.addEventListener('dragenter', e=>{ if(!esArchivo(e)) return; e.preventDefault(); cont++; zona.classList.add('visible'); });
  window.addEventListener('dragover', e=>{ if(esArchivo(e)) e.preventDefault(); });
  window.addEventListener('dragleave', e=>{ if(!esArchivo(e)) return; cont = Math.max(0, cont-1); if(!cont) zona.classList.remove('visible'); });
  window.addEventListener('drop', e=>{
    if(!esArchivo(e)) return;
    e.preventDefault(); cont = 0; zona.classList.remove('visible');
    const f = e.dataTransfer.files && e.dataTransfer.files[0];
    if(f) npLeerArchivoJSON(f).then(obj=>cfg.alRecibirJSON(obj, 'archivo')).catch(err=>npAviso(err.message, {tipo:'error'}));
  });
  // Pegar (fuera de campos de texto)
  document.addEventListener('paste', e=>{
    const t = e.target;
    if(t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    const txt = e.clipboardData && e.clipboardData.getData('text');
    if(!txt || !/^\s*\{/.test(txt)) return;
    try{ cfg.alRecibirJSON(JSON.parse(txt), 'pegado'); e.preventDefault(); }
    catch(err){ npAviso('Lo pegado no es una ficha ni un avance válido.', {tipo:'error'}); }
  });
  // Ficha enviada desde el reporte
  const revisar = ()=>{ try{ cfg.revisarPendiente(); }catch(e){} };
  window.addEventListener('focus', revisar);
  window.addEventListener('storage', e=>{ if(!e.key || cfg.clavesVigiladas.includes(e.key)) revisar(); });
  revisar();
}
function npLeerArchivoJSON(file){
  return new Promise((res, rej)=>{
    const r = new FileReader();
    r.onload = ()=>{ try{ res(JSON.parse(r.result)); }catch(e){ rej(new Error('El archivo "' + file.name + '" no es un JSON válido.')); } };
    r.onerror = ()=>rej(new Error('No se pudo leer el archivo.'));
    r.readAsText(file);
  });
}

/* ---------- Íconos SVG ---------- */
const NP_ICON = {
  guardar:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h11l5 5v13H3V3z"/><path d="M7 3v6h9V3M7 21v-7h10v7"/></svg>',
  cargar:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h6l2 2h10v11H3z"/><path d="M12 17v-6M9 14l3-3 3 3"/></svg>',
  descargar:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M4 20h16"/></svg>',
  copias:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/></svg>',
  word:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M9 11l1.3 6 1.7-4 1.7 4 1.3-6"/></svg>',
  imprimir:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 8V3h10v5M7 17H4V9h16v8h-3M7 14h10v7H7z"/></svg>',
  pdf:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l4 4v14H6z"/><path d="M9 13h6M9 17h4"/></svg>',
  limpiar:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  borrar:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 8l8 8M16 8l-8 8"/></svg>',
  tablet:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M11 18h2"/></svg>',
  enviar:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6"/></svg>',
  ejemplo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.5 5.5L20 9l-4 4 1 6-5-3-5 3 1-6-4-4 5.5-.5z"/></svg>'
};
