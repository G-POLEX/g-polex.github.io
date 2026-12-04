/* Proyecto 03 — Proyección semanal. Módulo local e independiente de PNG. */
(function(){
'use strict';
const root=document.getElementById('proy');
if(!root)return;
const E=id=>document.getElementById(id);
const F='"AD Montserrat",Montserrat,system-ui,sans-serif', L=F;
const portadaFuente='"Noto Sans",system-ui,sans-serif';
const muestraTexto='Proyección de temas - miércoles - Día del Salvadoreño en el Exterior';
let fuentesListas;
function prepararFuentesProyeccion(){
 if(!fuentesListas&&document.fonts?.load)fuentesListas=Promise.all(
  [400,500,700].map(peso=>document.fonts.load(peso+' 18px '+F,muestraTexto))
 ).catch(()=>{});
 return fuentesListas||Promise.resolve();
}
function promptProyeccion(meta={}){
 const desde=dateValid(meta.semana_inicio)?meta.semana_inicio:'[AAAA-MM-DD]';
 const hasta=dateValid(meta.semana_fin)?meta.semana_fin:'[AAAA-MM-DD]';
 const corte=dateValid(meta.fecha_corte)?meta.fecha_corte:'[AAAA-MM-DD]';
 const elab=dateValid(meta.fecha_elaboracion)?meta.fecha_elaboracion:'[AAAA-MM-DD]';
 return `Prepará la proyección semanal de temas de la Dirección de Comunicaciones usando únicamente la matriz maestra que adjunto. Período inclusivo: ${desde} a ${hasta}. Fecha de corte: ${corte}. Fecha de elaboración: ${elab}. Si dejé el período sin completar, pedímelo antes de generar la agenda. Dejá sin completar una fecha de corte o elaboración que no te haya indicado.

Revisá las pestañas Sede y Exterior. Tomá el ID de la columna A, el asunto de D, la fecha o próximo hito de L y el estado de M. Consultá el contexto y seguimiento interno solo para interpretar alcance, participación y confirmación. Incluí únicamente hitos o plazos de la semana seleccionada. Para una actividad con varios hitos, conservá el mismo ID y separá cada fecha relevante; para un solo evento continuo, usá su fecha final en «Fecha fin». Si empezó antes de la semana y continúa en ella, ubicá el hito en el primer día pertinente de la semana y aclaralo en el título sin cambiar la fecha real. Omití actividades ya cerradas, suspendidas o canceladas y las que no tengan fecha verificable dentro del período. No confundás una anotación de agenda con ejecución o confirmación. No inventés fechas, horas, autoridades ni cobertura. Diferenciá coordinación propia de solo seguimiento cuando conste.
 
Usá «Tipo: POTENCIAL_PRESIDENCIAL» solo para un hito con sustento explícito en la matriz. Si hubiera varios, marcá únicamente el mejor sustentado y dejá los demás en la agenda. No deduzcás participación presidencial por la importancia del evento o por la presencia de otra autoridad. Si no hay sustento, omití la etiqueta: no se añadirá ningún destacado presidencial.

Separá Sede y Exterior, y ordená cada sección por fecha. Creá «Grupo: [nombre exacto]» solo para una efeméride, campaña o agenda transversal real con actividades de esa semana; cuando no aplique usá «Grupo:» sin valor para limpiar la agrupación previa. Usá «Subgrupo: [región o eje]» solo si hay varios bloques de un mismo día; reinicialo con «Subgrupo:» cuando termine. El Día del Salvadoreño en el Exterior es un grupo opcional, no lo agregués por defecto. Conservá los ID exactamente, incluidos decimales. Redactá un título breve por actividad, directo y en español institucional; agregá lugar, hora o estado únicamente si constan y aportan. No incluyás datos personales, enlaces internos, instrucciones de la matriz, explicaciones, Markdown ni JSON.

Devolvé solo texto plano en este formato. Reemplazá lo que está entre corchetes, omití líneas opcionales sin datos y repetí los bloques necesarios. No copiés los ejemplos ni inventés actividades para llenar secciones.

Proyección de temas
Semana: ${desde} a ${hasta}
Fecha de corte: ${corte}
Fecha de elaboración: ${elab}
Fuente general: Matriz maestra

SEDE
[AAAA-MM-DD]
ID [ID exacto] | [Título breve de actividad]
Tipo: POTENCIAL_PRESIDENCIAL
Representación: [Unidad que coordina, solo si consta]
Horario: [Hora local, si consta]
Confirmación: [Estado, si consta]
Fecha fin: [AAAA-MM-DD, solo si aplica]

EXTERIOR
Grupo: [Efeméride opcional]
[AAAA-MM-DD]
Subgrupo: [Región o eje opcional]
ID [ID exacto] | [Título breve de actividad]
Ciudad: [Ciudad, si consta]
País: [País, si aporta contexto]
Representación: [Embajada, consulado o misión, solo si consta]
Confirmación: [Estado, si consta]`;
}
const escP=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const metakeys=[['titulo','Título del documento'],['semana_inicio','Inicio de la semana (AAAA-MM-DD)'],['semana_fin','Fin de la semana (AAAA-MM-DD)'],['fecha_elaboracion','Fecha de elaboración (AAAA-MM-DD)'],['fecha_corte','Fecha de corte (AAAA-MM-DD)'],['unidad','Unidad responsable'],['gabinete','Gabinete'],['institucion','Institución'],['fuente_general','Fuente general']];
const fields=[['id','ID'],['seccion','Ámbito'],['fecha_inicio','Fecha inicial (AAAA-MM-DD)'],['fecha_fin','Fecha final (opcional)'],['titulo','Actividad'],['titulo_ejecutivo','Título ejecutivo (opcional)'],['pais','País'],['ciudad','Ciudad'],['representacion','Representación'],['horario','Horario'],['grupo','Agrupación temática'],['subgrupo','Subgrupo'],['tipo','Tipo de actividad'],['confirmacion','Confirmación'],['fuente','Fuente'],['observaciones','Observaciones']];
const defaultMeta=()=>({titulo:'Proyección de temas',unidad:'Dirección de Comunicaciones',institucion:'Ministerio de Relaciones Exteriores',gabinete:'Gabinete de Política Exterior',semana_inicio:'',semana_fin:'',fecha_corte:'',fecha_elaboracion:'',fuente_general:''});
const nuevo=seccion=>({id:'',seccion,fecha_inicio:'',fecha_fin:'',pais:'',ciudad:'',representacion:'',titulo:'',titulo_ejecutivo:'',horario:'',grupo:'',subgrupo:'',tipo:'ACTIVIDAD',confirmacion:'NO_CONSTA',fuente:'',observaciones:'',excluido:false});
let state={metadatos:defaultMeta(),eventos:[],advertencias:[],estado_extraccion:'',original:'',texto_sin_clasificar:[],filter:'TODOS'};
let pages=[],actual=0,timer=0,busy=false,uid=0;
const letters=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const colors={navy:'#111e60',dark:'#151d44',royal:'#111e60',gold:'#edc84d',sand:'#c9a892',pale:'#f5f7fc',white:'#ffffff',ink:'#152456',muted:'#68748d',line:'#dce4f1',cardDark:'#24346e'};
function dateValid(v){if(!/^\d{4}-\d\d-\d\d$/.test(v))return false;const d=new Date(v+'T12:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===v;}
function dateInfo(iso){if(!dateValid(iso))return null;const d=new Date(iso+'T12:00:00Z');return {date:d,day:d.getUTCDate(),month:d.getUTCMonth(),year:d.getUTCFullYear(),weekday:letters[d.getUTCDay()]};}
function formatDate(iso,full=false){const d=dateInfo(iso);return d?d.weekday+' '+d.day+(full?' de '+months[d.month]+' de '+d.year:''):(iso||'Fecha pendiente');}
function weekText(a,b){const i=dateInfo(a),f=dateInfo(b);if(!i||!f)return [a,b].filter(Boolean).join(' al ')||'Período sin indicar';return i.month===f.month&&i.year===f.year?`Del ${i.day} al ${f.day} de ${months[f.month]} de ${f.year}`:`Del ${i.day} de ${months[i.month]} al ${f.day} de ${months[f.month]} de ${f.year}`;}
function dateShort(iso){const d=dateInfo(iso);return d?`${String(d.day).padStart(2,'0')}/${String(d.month+1).padStart(2,'0')}/${d.year}`:(iso||'Sin indicar');}
function copyEvt(src){const e=nuevo(src?.seccion||'');if(src)for(const [k] of fields)e[k]=Object.hasOwn(src,k)?String(src[k]??''):'';e.excluido=Boolean(src?.excluido);e._uid=++uid;if(src?._originalExtra)e._originalExtra=src._originalExtra;return e;}
function warningsFor(s){const w=[];if(s.metadatos.semana_inicio&&!dateValid(s.metadatos.semana_inicio))w.push('La fecha de inicio de semana requiere AAAA-MM-DD válido.');if(s.metadatos.semana_fin&&!dateValid(s.metadatos.semana_fin))w.push('La fecha final de semana requiere AAAA-MM-DD válido.');if(dateValid(s.metadatos.semana_inicio)&&dateValid(s.metadatos.semana_fin)&&s.metadatos.semana_fin<s.metadatos.semana_inicio)w.push('La semana termina antes de comenzar.');s.eventos.forEach((e,i)=>{if(!['SEDE','EXTERIOR'].includes(e.seccion))w.push(`Registro ${i+1}: seleccionar Sede o Exterior antes de exportar.`);if(!e.titulo.trim())w.push(`Registro ${i+1}: falta el título.`);if(e.fecha_inicio&&!dateValid(e.fecha_inicio))w.push(`Registro ${i+1}: fecha inicial no válida («${e.fecha_inicio}»).`);if(e.fecha_fin&&!dateValid(e.fecha_fin))w.push(`Registro ${i+1}: fecha final no válida («${e.fecha_fin}»).`);if(dateValid(e.fecha_inicio)&&dateValid(e.fecha_fin)&&e.fecha_fin<e.fecha_inicio)w.push(`Registro ${i+1}: la fecha final es anterior a la inicial.`);});return w;}
function normalizarJson(obj){
 const pendientes=[[obj,0]];let nodos=0;
 while(pendientes.length){const [v,prof]=pendientes.pop();if(++nodos>60000||prof>25)throw Error('El JSON es demasiado complejo. Dividir el archivo.');
  if(typeof v==='string'&&v.length>30000)throw Error('Un campo del JSON supera el tamaño permitido.');
  if(v&&typeof v==='object'){for(const k of Object.keys(v)){if(['__proto__','constructor','prototype'].includes(k))throw Error('El JSON contiene campos no permitidos.');pendientes.push([v[k],prof+1]);}}}

 // Compatible con PROYECCION_TEMAS_V1 y listados JSON habituales de proyección.
 // Un documento sin colección de actividades se rechaza sin tocar el formulario.
 const esLista=Array.isArray(obj);
 if(!obj||typeof obj!=='object')throw Error('El archivo debe contener un JSON de actividades de proyección.');
 if(!esLista&&obj.formato&&obj.formato!=='PROYECCION_TEMAS_V1')
  throw Error('Formato JSON no reconocido («'+obj.formato+'»). Se espera PROYECCION_TEMAS_V1.');
 const registros=esLista?obj:(obj.eventos??obj.actividades??obj.registros??obj.items);
 if(Array.isArray(registros)&&registros.length>500)throw Error('Cargar hasta 500 actividades por archivo.');
 if(!Array.isArray(registros))throw Error('El JSON debe contener un listado «eventos», «actividades» o «registros».');
 const w=[], m={...defaultMeta()}, fuente=esLista?{}:(obj.metadatos||obj.metadata||{});
 const metaAlias={semana_inicio:['semana_inicio','inicio','fecha_inicio'],semana_fin:['semana_fin','fin','fecha_fin'],
  fecha_elaboracion:['fecha_elaboracion','elaborado'],fecha_corte:['fecha_corte','corte'],
  fuente_general:['fuente_general','fuente'],titulo:['titulo','nombre'],unidad:['unidad','responsable'],
  gabinete:['gabinete'],institucion:['institucion']};
 for(const [k,lista] of Object.entries(metaAlias)){
  const v=lista.map(n=>fuente[n]??(!esLista?obj[n]:null)).find(v=>v!=null&&String(v).trim());
  if(v!=null)m[k]=String(v).trim();
 }
 const alias={id:['id','ID','numero','número'],seccion:['seccion','ámbito','ambito','scope'],
  titulo:['titulo','actividad','nombre','evento','title'],titulo_ejecutivo:['titulo_ejecutivo','resumen','titulo_corto'],
  fecha_inicio:['fecha_inicio','fecha','inicio','dia'],fecha_fin:['fecha_fin','hasta','fin'],
  ciudad:['ciudad','municipio'],pais:['pais','país'],representacion:['representacion','representación','oficina'],
  horario:['horario','hora'],grupo:['grupo','agrupacion','agrupación','categoria','categoría'],
  subgrupo:['subgrupo','subcategoria','subcategoría'],tipo:['tipo','clasificacion','clasificación'],
  confirmacion:['confirmacion','confirmación'],fuente:['fuente','fuentes'],observaciones:['observaciones','notas']};
 const normalFecha=v=>{const val=String(v??'').trim();if(!val)return '';
  if(dateValid(val))return val;
  const match=/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/.exec(val);
  if(match){const iso=`${match[3]}-${match[2].padStart(2,'0')}-${match[1].padStart(2,'0')}`;if(dateValid(iso))return iso;}
  return val;
 };
 const eventos=registros.map((r,i)=>{
  if(!r||typeof r!=='object'||Array.isArray(r)){
   w.push(`Registro ${i+1}: estructura no reconocida; se conserva para revisión.`);
   return copyEvt({seccion:'',titulo:'',observaciones:JSON.stringify(r)});
  }
  const limpio={};const usadas=new Set();
  for(const [clave,variantes] of Object.entries(alias)){
   const k=variantes.find(key=>Object.hasOwn(r,key)&&r[key]!=null);
   if(k!==undefined){limpio[clave]=r[k];usadas.add(k);}
  }
  limpio.excluido=Boolean(r.excluido);if(Object.hasOwn(r,'excluido'))usadas.add('excluido');
  const e=copyEvt(limpio);
  e.fecha_inicio=normalFecha(e.fecha_inicio);e.fecha_fin=normalFecha(e.fecha_fin);
  const valor=String(e.seccion||'').trim().toLocaleUpperCase('es');
  if(/^(SEDE|CANCILLER[IÍ]A|CENTRAL)$/.test(valor))e.seccion='SEDE';
  else if(/^(EXTERIOR|SERVICIO EXTERIOR|RED CONSULAR|RDC)$/.test(valor))e.seccion='EXTERIOR';
  else{w.push(`Registro ${i+1}: ámbito sin identificar («${e.seccion||'vacío'}»).`);e._originalSeccion=e.seccion;e.seccion='';}
  if(!e.id)w.push(`Registro ${i+1}: ID vacío; se conserva el registro.`);
  if(!e.titulo)w.push(`Registro ${i+1}: actividad sin título; revisar antes de exportar.`);
  const extras=Object.keys(r).filter(k=>!usadas.has(k));
  if(extras.length){e._originalExtra=Object.fromEntries(extras.map(k=>[k,r[k]]));
   w.push(`Registro ${i+1}: campos adicionales conservados (${extras.join(', ')}).`);}
  if(e._originalSeccion)e._originalExtra={...(e._originalExtra||{}),seccion_original:e._originalSeccion};
  return e;
 });
 const advertencias=!esLista&&Array.isArray(obj.advertencias)
  ?obj.advertencias.map(a=>typeof a==='string'?a:JSON.stringify(a)):[];
 return {metadatos:m,eventos,advertencias:[...advertencias,...w],
  estado_extraccion:String(esLista?'':obj.estado_extraccion||''),texto_sin_clasificar:[]};
}
function isoFromParts(d,m,y){const mm=months.findIndex(x=>x.startsWith(String(m||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')));if(mm<0)return '';const str=`${y}-${String(mm+1).padStart(2,'0')}-${String(+d).padStart(2,'0')}`;return dateValid(str)?str:'';}
function interpretarFecha(linea,meta){let m=linea.match(/\b(\d{4}-\d\d-\d\d)\b/);if(m)return m[1];m=linea.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})\b/);if(m){const t=`${m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;return dateValid(t)?t:'';}m=linea.match(/\b(\d{1,2})\s+de\s+([a-záéíóúñ]+)(?:\s+de\s+(\d{4}))?/i);if(m)return isoFromParts(m[1],m[2],m[3]||(meta.semana_inicio||'').slice(0,4)||(meta.semana_fin||'').slice(0,4)||'');return '';}
function normalizarTexto(texto){const lines=String(texto).replace(/\r\n?/g,'\n').split('\n');const meta=defaultMeta();const w=[],ev=[],sin=[];let sec='',fecha='',grupo='',subgrupo='',current=null;const encabezadoSemana=texto.match(/\bdel\s+(\d{1,2})\s+al\s+(\d{1,2})\s+de\s+([a-záéíóú]+)\s+de\s+(\d{4})/i);if(encabezadoSemana){meta.semana_inicio=isoFromParts(encabezadoSemana[1],encabezadoSemana[3],encabezadoSemana[4]);meta.semana_fin=isoFromParts(encabezadoSemana[2],encabezadoSemana[3],encabezadoSemana[4]);}
 for(let n=0;n<lines.length;n++){
  const l=lines[n].trim().replace(/^\*\*(.+)\*\*$/,'$1');if(!l)continue;
  const semana=l.match(/^Semana\s*:\s*(\d{4}-\d{2}-\d{2})\s+(?:a|al)\s+(\d{4}-\d{2}-\d{2})$/i);
  if(semana){if(!dateValid(semana[1])||!dateValid(semana[2])||semana[2]<semana[1])throw Error('Revisar las fechas del período en «Semana».');[meta.semana_inicio,meta.semana_fin]=semana.slice(1);continue;}
  const fuenteGeneral=l.match(/^Fuente general\s*:\s*(.+)$/i);
  if(fuenteGeneral){meta.fuente_general=fuenteGeneral[1].trim();continue;}
  if(/^proyecci[oó]n\s+de\s+temas\s*$/i.test(l)){meta.titulo=l;continue;}
  if(/^\s*(?:#{1,3}\s*)?(?:agenda\s+de\s+)?sede(?:\s*[·–-].*)?\s*:?[\s#]*$/i.test(l)){sec='SEDE';fecha='';grupo='';subgrupo='';current=null;continue;}
  if(/^\s*(?:#{1,3}\s*)?(?:servicio\s+)?exterior(?:\s*[·–-].*)?\s*:?[\s#]*$/i.test(l)){sec='EXTERIOR';fecha='';grupo='';subgrupo='';current=null;continue;}
  const scope=l.match(/^(?:ámbito|secci[oó]n)\s*:\s*(sede|exterior)/i);if(scope){sec=scope[1].toUpperCase();fecha=grupo=subgrupo='';current=null;continue;}
  const corte=l.match(/(?:fecha\s+de\s+corte|corte)\s*:\s*(.+)$/i);if(corte){meta.fecha_corte=interpretarFecha(corte[1],meta)||corte[1].trim();continue;}
  const elab=l.match(/(?:fecha\s+de\s+elaboraci[oó]n|elaborado\s+el)\s*:?\s*(.+)$/i);if(elab){meta.fecha_elaboracion=interpretarFecha(elab[1],meta)||elab[1].trim();continue;}
  const gr=l.match(/^(?:grupo|agenda|agrupaci[oó]n)(?:\s+tem[aá]tica)?\s*:\s*(.*)$/i);if(gr){grupo=gr[1].trim();subgrupo='';current=null;continue;}
  const sub=l.match(/^subgrupo\s*:\s*(.+)$/i);if(sub){subgrupo=sub[1].trim();continue;}
  // Encabezados abreviados del tipo «SÁBADO 28 · CULTURA».
  const diaBreve=l.match(/^(?:#{1,5}\s*)?(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\s+(\d{1,2})(?:\s*[·–|]\s*(.+))?\s*$/i);
  if(diaBreve&&sec){
   const base=dateInfo(meta.semana_inicio)||dateInfo(meta.semana_fin);
   if(base){const valor=`${base.year}-${String(base.month+1).padStart(2,'0')}-${diaBreve[2].padStart(2,'0')}`;
    if(dateValid(valor)){fecha=valor;subgrupo=diaBreve[3]?.trim()||'';current=null;continue;}}
   w.push(`Línea ${n+1}: fecha abreviada sin mes o año verificable; revisar «${l}».`);
  }
  const datehead=/^(?:(?:#{1,5}|[-*])\s*)?(?:(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\s*,?\s+)?(\d{1,2})\s+(?:de\s+)?([a-záéíóúñ]+)(?:\s+de\s+\d{4})?\s*:?[\s#]*$/i;
  const dh=l.match(datehead);if(dh&&sec){const d=interpretarFecha(l,meta);if(d){fecha=d;current=null;continue;}}
  if(/^\d{4}-\d\d-\d\d\s*$/.test(l)&&sec){if(!dateValid(l))throw Error('Fecha no válida en la línea '+(n+1)+'.');fecha=l;subgrupo='';current=null;continue;}
  const field=l.match(/^(id|pa[ií]s|ciudad|representaci[oó]n|t[ií]tulo|horario|tipo|confirmaci[oó]n|observaciones?|fuente|fecha\s+inicio|fecha\s+fin)\s*:\s*(.*)$/i);
  if(field&&current){const key=field[1].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();const map={'pais':'pais','ciudad':'ciudad','representacion':'representacion','titulo':'titulo','horario':'horario','tipo':'tipo','confirmacion':'confirmacion','fuente':'fuente','observacion':'observaciones','observaciones':'observaciones','id':'id','fecha inicio':'fecha_inicio','fecha fin':'fecha_fin'};const k=map[key];if(k){current[k]=field[2].trim();continue;}}
  const item=l.match(/^(?:[-*•]\s*)?(?:ID\s*[:#]?\s*)?(\d+(?:\.\d+)?)\s*(?:[\-–—:|·.)]\s*|\s+)(.+)$/i);
  if(item&&sec){current=copyEvt({id:item[1],seccion:sec,fecha_inicio:fecha,titulo:item[2].trim(),grupo,subgrupo});ev.push(current);if(!fecha)w.push(`Línea ${n+1}: registro sin fecha, revisar manualmente.`);continue;}
  const activity=l.match(/^[-*•]\s+(.+)$/);
  if(activity&&sec){current=copyEvt({seccion:sec,fecha_inicio:fecha,grupo,subgrupo,titulo:activity[1]});ev.push(current);w.push(`Línea ${n+1}: actividad sin ID; se conservó para edición.`);continue;}
  if(sec&&current){current.observaciones=[current.observaciones,l].filter(Boolean).join('\n');continue;}
  if(sec){current=copyEvt({seccion:sec,fecha_inicio:fecha,grupo,subgrupo,titulo:l});ev.push(current);w.push(`Línea ${n+1}: texto conservado como actividad para revisar.`);continue;}
  sin.push(l);
 }
 if(!ev.length)throw Error('No se reconocieron actividades. Separar el texto con encabezados «Sede» y «Exterior», fechas y actividades.');
 if(sin.length)w.push(`${sin.length} líneas sin clasificar permanecen en «Notas de importación».`);
 return {metadatos:meta,eventos:ev,advertencias:w,texto_sin_clasificar:sin,estado_extraccion:'REVISAR'};
}
function parseInput(text){if(String(text||'').length>2*1024*1024)throw Error('El texto supera 2 MB. Dividirlo antes de importarlo.');const t=String(text||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'').trim();if(!t)throw Error('Pegar el JSON o el texto de la proyección.');if(t[0]==='{ '||t[0]==='{'||t[0]==='['){let obj;try{obj=JSON.parse(t);}catch(err){throw Error('JSON inválido: '+err.message+'. Corregir el texto y volver a intentarlo.');}return normalizarJson(obj);}return normalizarTexto(t);}
function metaForm(){E('proyMeta').innerHTML=metakeys.map(([key,label])=>`<label class="proy-label">${label}<input data-proy-meta="${key}" type="text" value="${escP(state.metadatos[key]??'')}" ${key.includes('fecha')||key.startsWith('semana')?'placeholder="AAAA-MM-DD"':''} autocomplete="off"></label>`).join('');}
function updateCount(){const visible=state.eventos.filter(e=>e.seccion===state.filter||state.filter==='TODOS').length;E('proyRegistroCount').textContent=`${visible} de ${state.eventos.length} actividades`;E('proyNotice').textContent=warningsFor(state).length?`${warningsFor(state).length} datos necesitan revisión.`:'';}
function inputField(e,key,index){const label=fields.find(f=>f[0]===key)?.[1]||key;let input;if(key==='seccion')input=`<select data-proy-index="${index}" data-proy-field="seccion"><option value="" ${!e.seccion?'selected':''}>Seleccionar ámbito</option><option value="SEDE" ${e.seccion==='SEDE'?'selected':''}>Sede</option><option value="EXTERIOR" ${e.seccion==='EXTERIOR'?'selected':''}>Exterior</option></select>`;else if(key==='confirmacion')input=`<select data-proy-index="${index}" data-proy-field="confirmacion">${['NO_CONSTA','CONFIRMADA','POR_CONFIRMAR','TENTATIVA','CANCELADA'].map(v=>`<option value="${v}" ${e.confirmacion===v?'selected':''}>${v.replaceAll('_',' ')}</option>`).join('')}${!['NO_CONSTA','CONFIRMADA','POR_CONFIRMAR','TENTATIVA','CANCELADA'].includes(e.confirmacion)?`<option selected value="${escP(e.confirmacion)}">${escP(e.confirmacion)}</option>`:''}</select>`;else if(key==='observaciones'||key==='titulo')input=`<textarea rows="${key==='observaciones'?2:2}" data-proy-index="${index}" data-proy-field="${key}">${escP(e[key])}</textarea>`;else input=`<input type="text" data-proy-index="${index}" data-proy-field="${key}" value="${escP(e[key])}" autocomplete="off">`;return `<label class="proy-label">${label}${input}</label>`;}
function eventList(){const cont=E('proyEventos');const arr=state.eventos.map((e,i)=>({e,i})).filter(({e})=>state.filter==='TODOS'||e.seccion===state.filter);cont.innerHTML=arr.length?arr.map(({e,i})=>{
 const main=['id','seccion','fecha_inicio','fecha_fin','titulo','horario','grupo','subgrupo'];const ext=['pais','ciudad','representacion'];const rest=['tipo','confirmacion','fuente','observaciones'];return `<details class="proy-item"><summary><span class="proy-index">${i+1}</span><strong>${escP(e.id?'ID '+e.id+' - ':'')}${escP((e.titulo||'Actividad sin título').slice(0,100))}</strong><small>${escP(e.seccion||'Ámbito pendiente')} - ${escP(e.fecha_inicio||'Sin fecha')}${e.excluido?' - Excluida':''}</small></summary><div class="proy-item-content"><div class="proy-fields">${main.map(k=>inputField(e,k,i)).join('')}${(e.seccion!=='SEDE'?ext:[]).map(k=>inputField(e,k,i)).join('')}${rest.map(k=>inputField(e,k,i)).join('')}</div>${e._originalExtra?`<p class="proy-extra">Datos adicionales originales: ${escP(JSON.stringify(e._originalExtra))}</p>`:''}<div class="proy-tools"><label class="proy-exclude"><input type="checkbox" data-proy-index="${i}" data-proy-field="excluido" ${e.excluido?'checked':''}> Excluir del PDF</label>${[['up','↑ Subir'],['down','↓ Bajar'],['duplicate','Duplicar'],['remove','Eliminar']].map(([a,t])=>`<button type="button" class="g" data-proy-action="${a}" data-proy-index="${i}">${t}</button>`).join('')}</div></div></details>`;
 }).join(''):'<p class="field-help">Todavía no hay actividades en esta vista.</p>';updateCount();groupList();}
function groupList(){const groups=[...new Set(state.eventos.map(e=>e.grupo.trim()).filter(Boolean))];E('proyGrupos').innerHTML=groups.length?groups.map((v,i)=>`<div class="proy-group"><span>${escP(v)} <small>(${state.eventos.filter(e=>e.grupo.trim()===v).length})</small></span><button type="button" class="g" data-proy-delgroup="${i}">Quitar agrupación</button></div>`).join(''):'<p class="field-help">Las agrupaciones aparecerán cuando se indiquen en alguna actividad.</p>';}
function showWarnings(){const warnings=[...(state.estado_extraccion&&state.estado_extraccion!=='COMPLETA'?['Estado de extracción: '+state.estado_extraccion+'. Revisar los datos importados.']:[]),...state.advertencias,...warningsFor(state)];E('proyWarnings').hidden=!warnings.length;E('proyWarningsList').replaceChildren(...warnings.slice(0,100).map(msg=>{const li=document.createElement('li');li.textContent=msg;return li;}));const more=warnings.length>100;if(more){const li=document.createElement('li');li.textContent=`… y ${warnings.length-100} advertencias más.`;E('proyWarningsList').append(li);}E('proyNotas').value=state.texto_sin_clasificar.join('\n');}
function mount(){metaForm();eventList();showWarnings();E('proyRaw').value=state.original;E('proyFilter').value=state.filter;schedule();}
function schedule(){clearTimeout(timer);timer=setTimeout(()=>{try{renderPreview();}catch(err){E('proyStatus').textContent='No se pudo actualizar la vista previa: '+err.message;console.error(err);}},190);}
function wrap(g,text,maxWidth){const out=[];for(const paragraph of String(text||'').split('\n')){const words=paragraph.trim().split(/\s+/).filter(Boolean);if(!words.length){out.push('');continue;}let line='';for(let word of words){if(g.measureText(word).width>maxWidth){const parts=[];let piece='';for(const c of word){if(piece&&g.measureText(piece+c).width>maxWidth){parts.push(piece);piece=c;}else piece+=c;}if(piece)parts.push(piece);for(const w of parts){if(line){out.push(line);line='';}out.push(w);}continue;}if(line&&g.measureText(line+' '+word).width>maxWidth){out.push(line);line=word;}else line=line?line+' '+word:word;}if(line)out.push(line);}return out.length?out:[''];}
// Agenda cronológica por bloques: la identidad y los IDs permanecen en el editor.
const visualText=v=>String(v??'').replace(/^[ \t]*[·•]+[ \t]*/gm,'').replace(/[ \t]*[·•]+[ \t]*/g,' - ').trim();
const htmlSep=' - ';
const namedDate=(d,year=false)=>d?d.day+' de '+months[d.month]+(year?' de '+d.year:''):'';
const upperFirst=s=>s?s[0].toLocaleUpperCase('es')+s.slice(1):'';
const explicitPresidential=e=>/^(?:POTENCIAL[ _-]PRESIDENCIAL|PRESIDENCIAL[ _-]POTENCIAL)$/i.test(String(e.tipo||'').trim());
function shownTheme(e){
 const own=visualText(e.grupo);
 if(own)return own;
 return /^(?:DSE|D[IÍ]A DEL SALVADORE[NÑ]O EN EL EXTERIOR|CONMEMORACI[OÓ]N DSE)$/i.test(String(e.tipo||'').trim())
  ?'Día del Salvadoreño en el Exterior':'';
}
function uniqueParts(xs){
 const seen=new Set();
 return xs.map(visualText).filter(x=>{
  if(!x)return false;const key=x.toLocaleLowerCase('es');if(seen.has(key))return false;seen.add(key);return true;
 });
}
const normalizedGroup=v=>visualText(v).normalize('NFD').replace(/\p{Diacritic}/gu,'').toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function exteriorTheme(e){
 const t=shownTheme(e),k=normalizedGroup(t);
 return /\b(?:navidad|naviden\w*|fin de ano|fin de anos|ano nuevo)\b/u.test(k)?'Navidad y fin de año':t;
}
function eventLines(g,e,style,featured,theme,width){
 const title=visualText(e.titulo_ejecutivo||e.titulo)||'(Título pendiente)';
 const titleLower=title.toLocaleLowerCase('es');
 const context=x=>{const val=visualText(x);return val&&!titleLower.includes(val.toLocaleLowerCase('es'))?val:'';};
 const when=dateInfo(e.fecha_inicio),until=dateInfo(e.fecha_fin);
 const last=until&&e.fecha_inicio!==e.fecha_fin?'Hasta '+namedDate(until,Boolean(when&&when.year!==until.year)):'';
 const specific=uniqueParts([context(e.horario),context(last),context(e.ciudad),context(e.pais)]);
 const status=visualText(e.confirmacion);
 if(/por confirmar|sin confirmar|pendient|tentativ|sujeto/i.test(status)&&context(status))specific.push(status);
 const contextLine=uniqueParts([theme?'':shownTheme(e),e.subgrupo,context(e.representacion)]);
 const blocks=[];
 const add=(role,raw,weight,size)=>{if(!raw)return;g.font=weight+' '+size+'px '+L;for(const line of wrap(g,raw,width))if(line)blocks.push({role,text:line});};
 if(featured)add('flag','POTENCIAL PRESIDENCIAL',700,style.detail);
 add('title',title,700,style.title);
 const label=contextLine.join(htmlSep),detail=specific.join(htmlSep),combined=[label,detail].filter(Boolean).join(htmlSep);
 g.font='700 '+style.detail+'px '+L;
 if(label&&detail&&g.measureText(combined).width<=width)add('label',combined,700,style.detail);
 else{add('label',label,700,style.detail);add('detail',detail,400,style.detail);}
 return blocks;
}
function lineHeight(line,s){return line.role==='title'?s.titleLine:s.detailLine;}
// El tamaño de cada tarjeta lo dicta su contenido; cada columna sigue la cronología.
const cardLayout={left:52,right:908,top:124,bottom:465,gutter:16,stack:10,side:15,header:36,foot:12};
function cardStyle(scope,count,columns){
 if(columns===1)return {title:count<=2?21:19,titleLine:25,detail:12.5,detailLine:17,date:16};
 if(scope==='SEDE'&&columns===2)return {title:20,titleLine:25,detail:12.5,detailLine:17,date:16};
 return {title:17,titleLine:21,detail:11.5,detailLine:15,date:14.5};
}
const columnWidth=n=>(cardLayout.right-cardLayout.left-cardLayout.gutter*(n-1))/n;
function bodyHeight(entry,style){return entry.lines.reduce((s,l)=>s+lineHeight(l,style),entry.continued?style.detailLine:0);}
function stackCards(entries,style,start,finish){
 const cards=[];
 for(let j=start;j<finish;j++){
  const item=entries[j],prev=cards.at(-1);
  if(prev?.date===item.date){
   prev.entries.push(item);prev.height+=10+bodyHeight(item,style);
  }else cards.push({date:item.date,continuedDate:j>0&&entries[j-1].date===item.date,
   entries:[item],height:cardLayout.header+cardLayout.foot+bodyHeight(item,style)});
 }
 return {cards,height:cards.reduce((v,c)=>v+c.height,0)+Math.max(0,cards.length-1)*cardLayout.stack};
}
function bestColumns(entries,style,start,finish,preferred,cap){
 const n=Math.min(preferred,finish-start);
 let best=null;
 function solve(from,remaining,cols,breaks){
  if(!remaining){
   if(from!==finish)return;
   const h=cols.map(c=>c.height),peak=Math.max(...h),avg=h.reduce((a,b)=>a+b)/n;
   const score=breaks*40000+h.reduce((a,b)=>a+(b-avg)**2+Math.max(0,b-300)**2/4,0)+peak*5;
   if(!best||score<best.score)best={cols:cols.slice(),score};
   return;
  }
  const first=remaining===1?finish:from+1,last=finish-remaining+1;
  for(let end=first;end<=last;end++){
   const col=stackCards(entries,style,from,end);
   if(col.height>cap)break;
   solve(end,remaining-1,[...cols,col],breaks+(end<finish&&entries[end-1].date===entries[end].date?1:0));
  }
 }
 if(n)solve(start,n,[],0);
 return best?.cols||null;
}
function fragmentCardEntries(entries,style,cap){
 const avail=cap-cardLayout.header-cardLayout.foot;
 const out=[];
 for(const e of entries){
  let rest=e.lines,continued=false;
  while(rest.length){
   let used=continued?style.detailLine:0,count=0;
   while(count<rest.length&&used+lineHeight(rest[count],style)<=avail){used+=lineHeight(rest[count],style);count++;}
   if(!count)throw Error('No se pudo ubicar una línea en el formato de tarjeta.');
   out.push({...e,continued,lines:rest.slice(0,count)});
   rest=rest.slice(count);continued=true;
  }
 }
 return out;
}
function agendaTitle(p){return p.theme||(p.section==='SEDE'?'Agenda de Sede':'Agenda del Servicio Exterior');}
function packAgendaBlock(ctx,{events,scope,theme},featured,dateKey){
 const cap=cardLayout.bottom-cardLayout.top;
 let n=Math.min(3,new Set(events.map(dateKey)).size);
 // Muchas actividades de un único día pueden necesitar una segunda columna.
 if(n===1&&events.length>=5)n=2;
 let style=cardStyle(scope,events.length,n);
 const measure=()=>events.map(e=>({date:dateKey(e),lines:eventLines(ctx,e,style,e===featured,theme,columnWidth(n)-cardLayout.side*2-2),continued:false}));
 let entries=measure();
 if(entries.some(e=>bodyHeight(e,style)>cap-cardLayout.header-cardLayout.foot)){
  n=1;style=cardStyle(scope,events.length,n);entries=fragmentCardEntries(measure(),style,cap);
 }
 const plans=[];
 for(let from=0;from<entries.length;){
  let winner=null;
  for(let to=from+1;to<=entries.length;to++){
   const cols=bestColumns(entries,style,from,to,n,cap);
   if(!cols)break;winner={from,to,cols};
  }
  if(!winner)throw Error('Un registro no pudo pasar a la siguiente tarjeta.');
  plans.push(winner);from=winner.to;
  if(plans.length>1000)throw Error('La agenda supera 1000 páginas. Dividí los registros sin omitir contenido.');
 }
 if(plans.length>1){
  // Evitar una última página solitaria sin aumentar el número de páginas.
  const last=plans[plans.length-1],before=plans[plans.length-2];
  if(last.to-last.from===1&&before.to-before.from>=3&&!entries[last.from].continued){
   for(let pivot=before.to-1;pivot>=before.from+2;pivot--){
    const left=bestColumns(entries,style,before.from,pivot,n,cap);
    const right=bestColumns(entries,style,pivot,last.to,n,cap);
    if(left&&right){Object.assign(before,{to:pivot,cols:left});Object.assign(last,{from:pivot,cols:right});break;}
   }
  }
 }
 return plans.map(({cols})=>({kind:'agenda',section:scope,theme,style,columns:cols,
  rows:cols.flatMap(c=>c.cards.flatMap(k=>k.entries.map((e,i)=>({...e,day:i===0}))))}));
}
function planPages(){
 const ctx=document.createElement('canvas').getContext('2d');
 const events=state.eventos.map((e,i)=>({...e,_order:i}))
  .filter(e=>!e.excluido&&['SEDE','EXTERIOR'].includes(e.seccion));
 const out=[{kind:'cover'}];
 if(!events.length)return out;
 const dateKey=e=>dateValid(e.fecha_inicio)?e.fecha_inicio:'';
 events.sort((a,b)=>(dateKey(a)||'~~~~').localeCompare(dateKey(b)||'~~~~')||a._order-b._order);
 const featured=events.find(explicitPresidential);
 const sede=[],exterior=[],thematic=new Map();
 for(const e of events){
  if(e.seccion==='SEDE'){sede.push(e);continue;}
  const theme=exteriorTheme(e);
  if(!theme){exterior.push(e);continue;}
  const key=normalizedGroup(theme);
  if(!thematic.has(key))thematic.set(key,{theme,events:[]});
  thematic.get(key).events.push(e);
 }
 const blocks=[{scope:'SEDE',theme:'',events:sede},{scope:'EXTERIOR',theme:'',events:exterior},
  ...Array.from(thematic.values(),x=>({...x,scope:'EXTERIOR'}))];
 for(const block of blocks)if(block.events.length)out.push(...packAgendaBlock(ctx,block,featured,dateKey));
 if(out.length>1000)throw Error('La agenda supera 1000 páginas. Dividí los registros para exportarlos sin omitir contenido.');
 return out;
}
function round(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function fill(g,color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h);}
function text(g,t,x,y,size,color,weight=400,font=F,maxWidth){g.font=`${weight} ${size}px ${font}`;g.fillStyle=color;g.textAlign='left';g.textBaseline='top';if(maxWidth)g.fillText(t,x,y,maxWidth);else g.fillText(t,x,y);}
function box(g,x,y,w,h,bg,border,r=16){round(g,x,y,w,h,r);g.fillStyle=bg;g.fill();if(border){g.strokeStyle=border;g.lineWidth=1;g.stroke();}}
function drawCover(g){
 fill(g,colors.dark,0,0,560,540);
 fill(g,colors.royal,560,0,400,540);
 const m=state.metadatos,title=visualText(m.titulo)||'Proyección de temas';
 text(g,visualText(m.unidad),57,61,16,colors.sand,700,portadaFuente,473);
 g.font='700 40px '+portadaFuente;
 const lines=wrap(g,title,485).slice(0,3), shift=Math.max(0,lines.length-1)*24;
 lines.forEach((line,i)=>text(g,line,56,170+i*44,40,'#fff',700,portadaFuente,485));
 g.font='italic 700 23px '+portadaFuente;g.fillStyle='#fff';g.textAlign='left';g.textBaseline='top';
 g.fillText(weekText(m.semana_inicio,m.semana_fin),57,254+shift,483);
 fill(g,colors.sand,57,306+shift,70,2);
 text(g,visualText(m.gabinete),57,343+shift,19,'#fff',700,portadaFuente,476);
 text(g,visualText(m.institucion),57,371+shift,17,'#cdd0df',400,portadaFuente,476);
 if(m.fecha_elaboracion)text(g,'Elaborado el '+formatDate(m.fecha_elaboracion,true),57,479,14,'#cdd0df',400,portadaFuente,473);
 const logo=document.querySelector('.exterior-logo');
 if(logo&&logo.complete&&logo.naturalWidth){
  const sc=Math.min(324/logo.naturalWidth,126/logo.naturalHeight),w=logo.naturalWidth*sc,h=logo.naturalHeight*sc;
  g.drawImage(logo,760-w/2,270-h/2,w,h);
 }else text(g,'EXTERIOR',598,236,54,'#fff',900,portadaFuente,324);
}
let proyPDFVectorFirma=false;
function drawFooter(g,p,light=true){
 const ink=light?colors.muted:'#cbd5f0',bar=light?colors.line:'#42538f';
 // Banda exclusiva de pie (y 470–540). Las tarjetas terminan en y=468, de modo que
 // la firma vectorial queda debajo de ellas, con margen inferior y lateral de seguridad.
 // La regla termina 24 pt antes del borde izquierdo de la firma y nunca la atraviesa.
 fill(g,bar,53,477,856,1);
 const fuente=visualText(state.metadatos.fuente_general);
 const corte=String(state.metadatos.fecha_corte||'').trim();
 // Sin fecha de corte verificable no se imprime ningún valor ficticio.
 const credit=[fuente,weekCompact()?'Proyección '+weekCompact():'Proyección semanal',corte&&dateValid(corte)?'Corte '+dateShort(corte):''].filter(Boolean).join(htmlSep);
 text(g,credit,53,493,9,ink,400,L,690);
 // Recurso vectorial oficial ya incrustado (trazados «LOGO RREE 3lineas 2020.pdf»),
 // sin rasterizar ni superponer: 128 pt de ancho ≈ 55 pt de alto, y 474–529.
 if(!proyPDFVectorFirma)
  sedeFirma(g,758,487,114,light?colors.navy:'#ffffff',false);
}
function weekCompact(){const a=dateInfo(state.metadatos.semana_inicio),b=dateInfo(state.metadatos.semana_fin);if(!a||!b)return '';const p=n=>String(n).padStart(2,'0');return a.month===b.month&&a.year===b.year?`${a.day}–${b.day}/${p(b.month+1)}/${b.year}`:`${a.day}/${p(a.month+1)}–${b.day}/${p(b.month+1)}/${b.year}`;}
function drawAgenda(g,p){
 const dark=p.section==='SEDE',style=p.style;
 const titleColor=dark?'#ffffff':colors.navy;
 const strong=dark?'#f7f9ff':colors.ink;
 const soft=dark?'#d6dff4':'#52617c';
 const middle=dark?'#e5ebff':'#42516e';
 const line=dark?'#526694':colors.line;
 fill(g,dark?colors.navy:'#ffffff',0,0,960,540);
 fill(g,dark?colors.dark:'#f4f6fb',0,0,960,96);
 fill(g,colors.gold,cardLayout.left,25,4,49);
 let headerSize=32;
 const head=agendaTitle(p);g.font='700 '+headerSize+'px '+F;
 while(g.measureText(head).width>828&&headerSize>19){headerSize--;g.font='700 '+headerSize+'px '+F;}
 text(g,head,67,24,headerSize,titleColor,700,F,828);
 const from=dateInfo(state.metadatos.semana_inicio),to=dateInfo(state.metadatos.semana_fin);
 const period=from&&to?weekText(state.metadatos.semana_inicio,state.metadatos.semana_fin):
  from||to?upperFirst(namedDate(from||to,true)):'';
 const periodLine=[p.theme?'Servicio Exterior':'',period].filter(Boolean).join(htmlSep);
 if(periodLine)text(g,periodLine,67,65,13,soft,500,L,829);
 fill(g,line,cardLayout.left,95,cardLayout.right-cardLayout.left,1);
 const w=columnWidth(p.columns.length);
 const gridHeight=Math.max(...p.columns.map(c=>c.height));
 const free=Math.max(0,cardLayout.bottom-cardLayout.top-gridHeight);
 // Centrar el conjunto de tarjetas en el espacio de lectura, no el texto
 // dentro de cajas artificiales. Las columnas parten de una misma línea.
 const gridTop=cardLayout.top+Math.round(free*.47);
 p.columns.forEach((col,i)=>{
  const x=cardLayout.left+i*(w+cardLayout.gutter);let y=gridTop;
  for(const card of col.cards){
   box(g,x,y,w,card.height,dark?'#25376c':'#f6f8fc',dark?'#526694':'#dbe4ef',11);
   const d=dateInfo(card.date),label=d?upperFirst(d.weekday)+' '+namedDate(d):'Fecha pendiente';
   fill(g,colors.gold,x+cardLayout.side,y+11,3,15);
   text(g,label+(card.continuedDate?' - continúa':''),x+cardLayout.side+10,y+11,style.date,titleColor,700,F,w-cardLayout.side*2-10);
   fill(g,line,x+cardLayout.side,y+32,w-cardLayout.side*2,1);
   let pos=y+cardLayout.header+1;
   const tx=x+cardLayout.side,width=w-cardLayout.side*2-2;
   card.entries.forEach((entry,j)=>{
    if(j){fill(g,line,tx,pos+3,width,1);pos+=10;}
    if(entry.continued){text(g,'Continuación del registro',tx,pos,style.detail,soft,700,L,width);pos+=style.detailLine;}
    for(const item of entry.lines){
     const isTitle=item.role==='title',isFlag=item.role==='flag';
     if(isFlag)fill(g,colors.gold,tx,pos+1,3,style.detailLine-4);
     text(g,item.text,tx+(isFlag?8:0),pos,isTitle?style.title:style.detail,
      isTitle?strong:item.role==='label'?middle:soft,item.role==='detail'?400:700,L,width-(isFlag?8:0));
     pos+=lineHeight(item,style);
    }
   });
   y+=card.height+cardLayout.stack;
  }
 });
 drawFooter(g,p,!dark);
}
function paintPage(page,scale){const canvas=document.createElement('canvas');canvas.width=Math.round(960*scale);canvas.height=Math.round(540*scale);const g=canvas.getContext('2d',{alpha:false});g.scale(scale,scale);if(page.kind==='cover')drawCover(g);else drawAgenda(g,page);return canvas;}
function previewLabel(page){
 if(page.kind==='cover')return 'Portada: '+(visualText(state.metadatos.titulo)||'Proyección de temas');
 return agendaTitle(page)+'. '+page.rows.map(row=>{
  const d=dateInfo(row.date);
  const date=row.day?(d?upperFirst(d.weekday)+' '+namedDate(d,true):'Fecha pendiente')+'. ':'';
  return date+(row.continued?'Continuación del registro. ':'')+row.lines.map(x=>x.text).join(' ');
 }).join('. ');
}
function renderPreview(){pages=planPages();actual=Math.max(0,Math.min(actual,pages.length-1));const page=pages[actual];const canvas=paintPage(page,Math.min(1.5,window.devicePixelRatio||1.4));canvas.setAttribute('role','img');canvas.setAttribute('aria-label',previewLabel(page));const host=E('proyCanvasHost');host.replaceChildren(canvas);E('proyPageCount').textContent=`Página ${actual+1} de ${pages.length}`;E('proyPageTitle').textContent=page.kind==='cover'?'Portada':agendaTitle(page);E('proyPrev').disabled=actual===0;E('proyNext').disabled=actual>=pages.length-1;E('proyStatus').textContent=`${state.eventos.filter(e=>!e.excluido).length} registros seleccionados - ${pages.length} páginas.`;updateCount();}
function toBytes(v){return new TextEncoder().encode(v);}
function b64ToBytes(b64){const raw=atob(b64);const a=new Uint8Array(raw.length);for(let j=0;j<raw.length;j++)a[j]=raw.charCodeAt(j);return a;}
function pngChunks(bytes){const out=[];let p=8;while(p+8<=bytes.length){const len=((bytes[p]<<24)|(bytes[p+1]<<16)|(bytes[p+2]<<8)|bytes[p+3])>>>0;const type=String.fromCharCode(bytes[p+4],bytes[p+5],bytes[p+6],bytes[p+7]);out.push({type,data:bytes.subarray(p+8,p+8+len)});p+=12+len;if(type==='IEND')break;}return out;}
async function inflateBytes(bytes){const ds=new DecompressionStream('deflate');const stream=new Blob([bytes]).stream().pipeThrough(ds);return new Uint8Array(await new Response(stream).arrayBuffer());}
async function deflateBytes(bytes){const cs=new CompressionStream('deflate');const stream=new Blob([bytes]).stream().pipeThrough(cs);return new Uint8Array(await new Response(stream).arrayBuffer());}
function pngUnfilter(raw,w,h,channels){const stride=w*channels;const out=new Uint8Array(h*stride);let pos=0;for(let y=0;y<h;y++){const f=raw[pos++];const row=y*stride,prev=row-stride;for(let x=0;x<stride;x++){const a=x>=channels?out[row+x-channels]:0;const b=y>0?out[prev+x]:0;const c=(x>=channels&&y>0)?out[prev+x-channels]:0;let v=raw[pos+x];if(f===1)v=(v+a)&255;else if(f===2)v=(v+b)&255;else if(f===3)v=(v+((a+b)>>1))&255;else if(f===4){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);v=(v+(pa<=pb&&pa<=pc?a:pb<=pc?b:c))&255;}out[row+x]=v;}pos+=stride;}return out;}
// Imagen de página sin pérdida (PNG/Flate con predictores PNG) para que el logotipo
// vectorial y los textos conserven nitidez. El PDF de proyecciones no tiene límite
// de 20 MB; solo se vuelve a JPEG si el navegador entregara un PNG no compatible.
async function canvasToPdfImage(c){
 try{
  const png=b64ToBytes(c.toDataURL('image/png').split(',')[1]);
  const chunks=pngChunks(png);const ihdr=chunks.find(ch=>ch.type==='IHDR');
  if(ihdr){const d=ihdr.data;const w=((d[0]<<24)|(d[1]<<16)|(d[2]<<8)|d[3])>>>0,h=((d[4]<<24)|(d[5]<<16)|(d[6]<<8)|d[7])>>>0;const depth=d[8],color=d[9],interlace=d[12];
   if(depth===8&&interlace===0&&(color===2||color===6)){
    const idat=chunks.filter(ch=>ch.type==='IDAT');let total=0;for(const ch of idat)total+=ch.data.length;const z=new Uint8Array(total);let o=0;for(const ch of idat){z.set(ch.data,o);o+=ch.data.length;}
    if(color===2)return {width:w,height:h,png:z,colors:3};
    const px=pngUnfilter(await inflateBytes(z),w,h,4);
    const rgb=new Uint8Array(h*(1+w*3)),al=new Uint8Array(h*(1+w));
    for(let y=0;y<h;y++){const dr=y*(1+w*3),ar=y*(1+w);rgb[dr]=0;al[ar]=0;for(let x=0;x<w;x++){const s=y*w*4+x*4;rgb[dr+1+x*3]=px[s];rgb[dr+2+x*3]=px[s+1];rgb[dr+3+x*3]=px[s+2];al[ar+1+x]=px[s+3];}}
    return {width:w,height:h,png:await deflateBytes(rgb),colors:3,smask:await deflateBytes(al)};
   }}
 }catch(err){console.warn('PNG sin pérdida no disponible; se usa JPEG de alta calidad.',err);}
 return {width:c.width,height:c.height,jpeg:b64ToBytes(c.toDataURL('image/jpeg',.98).split(',')[1])};
}

// Logo oficial del pie de Proyección incrustado como curvas PDF reales.
// La vista previa usa Canvas; en el archivo PDF se superpone un trazado nativo.
function proyPdfColorRGB(hex){const c=String(hex||'#000000').replace('#','');return [0,2,4].map(i=>(parseInt(c.slice(i,i+2),16)/255).toFixed(5)).join(' ');}
function proyPdfRuta(d){
 const ts=String(d).match(/[MLCZ]|[-+]?(?:\d*\.\d+|\d+\.?\d*)(?:[eE][-+]?\d+)?/g)||[];
 let i=0,op='',x,y;
 while(i<ts.length){const t=ts[i++];
  if(t==='Z'){op+='h\n';continue;}
  if(t==='M'||t==='L'){x=Number(ts[i++]);y=Number(ts[i++]);op+=`${x} ${y} ${t==='M'?'m':'l'}\n`;continue;}
  if(t==='C'){const n=ts.slice(i,i+6).map(Number);i+=6;op+=n.join(' ')+' c\n';continue;}
  throw Error('Trazado de logotipo no admitido');
 }
 return op+'f\n';
}
function proyPdfCurvas(clave){return trazadosSedeTexto[clave].map(proyPdfRuta).join('');}
function proyPdfFirmaVector(dark){
 const color=proyPdfColorRGB(dark?'#ffffff':colors.navy);
 const logo=firmaSedeEscudo,s=(114/logo.w).toFixed(9);
 const partes=['q\n','1 0 0 -1 0 540 cm\n',`${color} rg\n`,
  `1 0 0 1 758 487 cm\n`,`${s} 0 0 ${s} 0 0 cm\n`,
  'q\n.314 0 0 .314 0 106 cm\n',proyPdfCurvas('escudo'),'Q\n',
  '410.5 0 2.75 505 re f\n',
  'q\n.691 0 0 .691 484 123 cm\n',proyPdfCurvas('ministerio'),'Q\n','Q\n'];
 return partes.join('');
}

function pdfFromCanvasPages(list){const pieces=[],offsets=[0];let total=0;const add=p=>{const v=typeof p==='string'?toBytes(p):p;pieces.push(v);total+=v.length;};const obj=(id,parts)=>{offsets[id]=total;add(`${id} 0 obj\n`);for(const p of parts)add(p);add('\nendobj\n');};add('%PDF-1.4\n%Generador institucional\n');let nextId=1;const catalog=nextId++,pagesId=nextId++;const defs=[];for(const entry of list){const pageId=nextId++,contentId=nextId++,imgId=nextId++;const smaskId=entry.smask?nextId++:0;defs.push({pageId,contentId,imgId,smaskId,entry});}obj(catalog,['<< /Type /Catalog /Pages '+pagesId+' 0 R >>']);obj(pagesId,[`<< /Type /Pages /Count ${list.length} /Kids [${defs.map(d=>d.pageId+' 0 R').join(' ')}] >>`]);for(const d of defs){const bytes=d.entry;const xres='/Im0 '+d.imgId+' 0 R'+(d.smaskId?' /Sm0 '+d.smaskId+' 0 R':'');obj(d.pageId,[`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 960 540] /Resources << /XObject << ${xres} >> >> /Contents ${d.contentId} 0 R >>`]);const commands='q\n960 0 0 540 0 0 cm\n/Im0 Do\nQ\n'+(bytes.logoVector?proyPdfFirmaVector(bytes.logoDark):'');obj(d.contentId,[`<< /Length ${toBytes(commands).length} >>\nstream\n`,commands,'endstream']);if(bytes.png){const parms=`<< /Predictor 15 /Colors ${bytes.colors||3} /BitsPerComponent 8 /Columns ${bytes.width} >>`;obj(d.imgId,[`<< /Type /XObject /Subtype /Image /Width ${bytes.width} /Height ${bytes.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /FlateDecode /DecodeParms ${parms}${d.smaskId?' /SMask '+d.smaskId+' 0 R':''} /Length ${bytes.png.length} >>\nstream\n`,bytes.png,'\nendstream']);if(d.smaskId)obj(d.smaskId,[`<< /Type /XObject /Subtype /Image /Width ${bytes.width} /Height ${bytes.height} /ColorSpace /DeviceGray /BitsPerComponent 8 /Filter /FlateDecode /DecodeParms << /Predictor 15 /Colors 1 /BitsPerComponent 8 /Columns ${bytes.width} >> /Length ${bytes.smask.length} >>\nstream\n`,bytes.smask,'\nendstream']);}else{obj(d.imgId,[`<< /Type /XObject /Subtype /Image /Width ${bytes.width} /Height ${bytes.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${bytes.jpeg.length} >>\nstream\n`,bytes.jpeg,'\nendstream']);}}const pos=total;add(`xref\n0 ${nextId}\n0000000000 65535 f \n`);for(let i=1;i<nextId;i++)add(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);add(`trailer\n<< /Size ${nextId} /Root ${catalog} 0 R >>\nstartxref\n${pos}\n%%EOF`);return new Blob(pieces,{type:'application/pdf'});}
async function exportPdf(){
 if(busy)return;
 busy=true;E('proyDownload').disabled=true;
 const msg=E('proyStatus'),canvases=[];
 try{
  await prepararFuentesProyeccion();
  await document.fonts.ready;
  const planned=planPages();
  if(planned.length<2)throw Error('Pegá o agregá al menos una actividad antes de descargar.');
  const activos=state.eventos.filter(e=>!e.excluido);
  if(activos.some(e=>!['SEDE','EXTERIOR'].includes(e.seccion)||!e.titulo.trim()))throw Error('Revisá las actividades sin ámbito o sin título antes de descargar.');
  for(let i=0;i<planned.length;i++){
   msg.textContent=`Preparando PDF - página ${i+1} de ${planned.length}…`;
   await new Promise(r=>setTimeout(r,0));
   const pg=planned[i],footer=pg.kind!=='cover';
   proyPDFVectorFirma=footer;
   let c;
   try{c=paintPage(pg,3)}finally{proyPDFVectorFirma=false;}
   const img=await canvasToPdfImage(c);
   img.logoVector=footer;
   img.logoDark=footer&&pg.section==='SEDE';
   canvases.push(img);
   c.width=c.height=1;
  }
  const blob=pdfFromCanvasPages(canvases);
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download=`Proyeccion_de_temas_${state.metadatos.semana_inicio||'semana'}.pdf`;
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  msg.textContent=`PDF preparado: ${planned.length} páginas - ${(blob.size/1024/1024).toFixed(1)} MB. Logotipo vectorial.`;
  registrarArteUtilizado({ruta:'interno',id:'proyeccion',variante:''});
 }catch(err){console.error(err);msg.textContent='No se pudo generar el PDF: '+err.message;}
 finally{proyPDFVectorFirma=false;busy=false;E('proyDownload').disabled=false;}
}
function applyParsed(parsed,original,source){if(parsed.eventos.length>500)throw Error('Importar hasta 500 actividades a la vez.');if(state.eventos.length&&!confirm('Se reemplazará el formulario actual por los datos importados. ¿Continuar?'))return false;state={...state,...parsed,original,filter:'TODOS'};actual=0;mount();const sede=state.eventos.filter(e=>e.seccion==='SEDE').length,ext=state.eventos.filter(e=>e.seccion==='EXTERIOR').length;const msg=`Importación realizada (${source}): ${state.eventos.length} actividades (${sede} Sede y ${ext} Exterior). Revisar los campos antes de descargar.`;E('proyImportMsg').textContent=msg;E('proyFileMsg').textContent=msg;E('proyImport').open=false;if(source==='pegado')E('proyPreview').scrollIntoView({block:'nearest'});return true;}
function performImport(){const text=E('proyRaw').value;try{const parsed=parseInput(text);if(!applyParsed(parsed,text,'pegado'))E('proyImportMsg').textContent='Importación cancelada; se conservaron los datos anteriores.';}catch(err){E('proyImportMsg').textContent=err.message;E('proyImport').open=true;}}
let fileBusy=false,pendingFile=null;
function readFileAsText(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result||''));r.onerror=()=>reject(Error('No se pudo leer el archivo seleccionado. Volver a intentarlo.'));r.readAsText(file,'utf-8');});}
async function performFileImport(){
 if(fileBusy||!pendingFile||E('proyFileBtn').disabled)return;
 fileBusy=true;E('proyFileBtn').disabled=true;
 const msg=E('proyFileMsg'),file=pendingFile;
 try{
  msg.textContent='Leyendo «'+file.name+'»…';
  if(!/\.json$/i.test(file.name))throw Error('Seleccionar un archivo .json de proyección.');
  if(!file.size||file.size>8_000_000)throw Error('El archivo JSON debe pesar entre 1 byte y 8 MB.');
  let text=await readFileAsText(file);
  if(text.charCodeAt(0)===0xFEFF)text=text.slice(1); // UTF-8 con BOM
  text=text.trim();
  if(!text)throw Error('El archivo «'+file.name+'» está vacío.');
  let obj;try{obj=JSON.parse(text);}catch(err){throw Error('«'+file.name+'» no contiene JSON válido: '+err.message+'. Verificar que sea un archivo PROYECCION_TEMAS_V1.');}
  if(pendingFile!==file||E('proyFile').files[0]!==file)return;
  const parsed=normalizarJson(obj); // mismo validador/normalizador que el pegado
  if(applyParsed(parsed,text,'archivo '+file.name)){pendingFile=null;E('proyFile').value='';E('proyFileName').textContent='Ningún archivo seleccionado';}
  else msg.textContent='Importación cancelada; se conservaron los datos anteriores.';
 }catch(err){msg.textContent=err.message;}
 finally{fileBusy=false;E('proyFileBtn').disabled=!pendingFile;}
}
function manipulate(i,action){const list=state.eventos;if(action==='remove'){if(!confirm('¿Eliminar esta actividad del formulario?'))return;list.splice(i,1);}else if(action==='duplicate'){list.splice(i+1,0,copyEvt(list[i]));}else if(action==='up'&&i>0){[list[i-1],list[i]]=[list[i],list[i-1]];}else if(action==='down'&&i<list.length-1){[list[i+1],list[i]]=[list[i],list[i+1]];}eventList();showWarnings();schedule();}
function montarPromptProyeccion(){
 const area=E('proyImport');
 const editor=area?.parentElement;
 if(!editor||E('proyPrompt'))return;
 const help=document.createElement('details');
 help.id='proyPrompt';
 help.className='proy-import';
 help.innerHTML='<summary>Prompt para preparar la semana desde la matriz</summary><p class="field-help">Completá el período en Datos generales y copiá el prompt. Adjuntá a tu IA las filas o el archivo que tu institución permita compartir. Exterior no envía la matriz ni el texto a servicios externos.</p><textarea id="proyPromptText" aria-label="Prompt para preparar la proyección" rows="9" style="width:100%;box-sizing:border-box;resize:vertical" readonly></textarea><button type="button" class="g" id="proyCopyPrompt">Copiar prompt</button><p id="proyPromptMsg" role="status" aria-live="polite"></p>';
 editor.insertBefore(help,area);
 area.open=true;
 const summary=area.querySelector('summary');
 if(summary)summary.textContent='Pegar texto de la proyección';
 const info=area.querySelector('.field-help');
 if(info)info.textContent='Pegá el texto devuelto por la IA y pasalo al formulario. Revisá fechas y actividades antes de descargar.';
 E('proyRaw').placeholder='Pegá aquí el texto de la proyección semanal.';
 E('proyImportBtn').textContent='Importar texto';
 const file=editor.querySelector('.proy-file-import');
 if(file){
  const text=file.querySelector('.field-help');
  if(text)text.textContent='Si ya tenés un archivo JSON de otra semana, podés cargarlo aquí.';
  editor.append(file);
 }
 const refresh=()=>{E('proyPromptText').value=promptProyeccion(state.metadatos);};
 help.addEventListener('toggle',refresh);
 E('proyMeta').addEventListener('input',()=>queueMicrotask(refresh));
 E('proyCopyPrompt').addEventListener('click',async()=>{
  refresh();
  try{await navigator.clipboard.writeText(E('proyPromptText').value);E('proyPromptMsg').textContent='Prompt copiado.';}
  catch(err){E('proyPromptText').focus();E('proyPromptText').select();E('proyPromptMsg').textContent='El prompt está seleccionado. Copialo desde el menú de tu dispositivo.';}
 });
 refresh();
}
E('proyImportBtn').addEventListener('click',performImport);
E('proyFile').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];pendingFile=f||null;E('proyFileName').textContent=f?f.name:'Ningún archivo seleccionado';E('proyFileBtn').disabled=!f||fileBusy;E('proyFileMsg').textContent=f?'Archivo listo: «'+f.name+'». Seleccionar «Cargar al formulario».':'';});
E('proyFileBtn').addEventListener('click',performFileImport);
E('proyRaw').addEventListener('input',()=>{E('proyImportMsg').textContent='';});
E('proyMeta').addEventListener('input',e=>{const k=e.target.dataset.proyMeta;if(!k)return;state.metadatos[k]=e.target.value;showWarnings();schedule();});
E('proyEventos').addEventListener('input',e=>{const f=e.target.dataset.proyField,i=Number(e.target.dataset.proyIndex);if(!f||!Number.isInteger(i)||!state.eventos[i])return;state.eventos[i][f]=f==='excluido'?e.target.checked:e.target.value;showWarnings();schedule();});
E('proyEventos').addEventListener('change',e=>{const f=e.target.dataset.proyField,i=Number(e.target.dataset.proyIndex);if(f&&state.eventos[i]){state.eventos[i][f]=f==='excluido'?e.target.checked:e.target.value;if(f==='seccion')eventList();showWarnings();schedule();}});
E('proyEventos').addEventListener('click',e=>{const b=e.target.closest('[data-proy-action]');if(!b)return;manipulate(Number(b.dataset.proyIndex),b.dataset.proyAction);});
E('proyFilter').addEventListener('change',e=>{state.filter=e.target.value;eventList();});
E('proyAddSede').addEventListener('click',()=>{state.eventos.push(copyEvt(nuevo('SEDE')));state.filter='TODOS';E('proyFilter').value='TODOS';eventList();showWarnings();schedule();});
E('proyAddExterior').addEventListener('click',()=>{state.eventos.push(copyEvt(nuevo('EXTERIOR')));state.filter='TODOS';E('proyFilter').value='TODOS';eventList();showWarnings();schedule();});
E('proyGrupos').addEventListener('click',e=>{const btn=e.target.closest('[data-proy-delgroup]');if(!btn)return;const names=[...new Set(state.eventos.map(v=>v.grupo.trim()).filter(Boolean))],name=names[Number(btn.dataset.proyDelgroup)];if(!name)return;if(!confirm(`Quitar la agrupación «${name}» de todas sus actividades, sin eliminarlas?`))return;state.eventos.filter(v=>v.grupo.trim()===name).forEach(v=>v.grupo='');eventList();schedule();});
E('proyNotas').addEventListener('input',e=>{state.texto_sin_clasificar=e.target.value.split('\n');});
E('proyPrev').addEventListener('click',()=>{if(actual>0){actual--;renderPreview();}});E('proyNext').addEventListener('click',()=>{if(actual+1<pages.length){actual++;renderPreview();}});
E('proyDownload').addEventListener('click',exportPdf);
E('proyPreviewJump').addEventListener('click',()=>{E('proyPreview').scrollIntoView({behavior:'smooth',block:'start'});});
E('proyBackEdit').addEventListener('click',()=>{E('proyMeta').scrollIntoView({behavior:'smooth',block:'start'});});
window.proyRefresh=function(){if(!root.hidden)schedule();};
montarPromptProyeccion();
mount();
prepararFuentesProyeccion().then(()=>{if(!root.hidden)schedule();});
})();
