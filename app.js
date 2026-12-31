'use strict';
/* Inicio · nyanmarkers — pestaña nueva estilo waynyan. Lee los marcadores del navegador. */
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const B=globalThis.browser?.bookmarks?globalThis.browser:(globalThis.chrome?.bookmarks?globalThis.chrome:null);
const ES_FF=typeof globalThis.browser!=='undefined'&&!!globalThis.browser.runtime?.getBrowserInfo;
const FAV_CHROME=!!B&&!ES_FF&&!!globalThis.chrome?.runtime?.getURL;
const SWATCHES=['#c25cff','#2fd3e6','#ff4fd8','#ffb43a','#5dff9e','#ff5a5a'];
const DEF={acento:'#c25cff',acentoModo:'fijo',fondo:'color',base:'#120a1c',velo:7,blur:3,tarjetas:'altas',escala:5,vertical:true,iconoColor:false,frecuentes:true,nuevaPestana:false,segundos:true,h24:true,buscador:'ddg',raiz:null,vista:'top'};
const BUSCADOR={ddg:'https://duckduckgo.com/?q=',google:'https://www.google.com/search?q=',bing:'https://www.bing.com/search?q='};
const leer=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const guardar=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let cfg={...DEF,...leer('nyan-cfg',{})};
let uso=leer('nyan-uso',{});
let raiz=null,cats=[],todos=[],sueltos=[],carpetas=[],sel=-1,img=null,imgUrl=null;
const guardarCfg=()=>guardar('nyan-cfg',cfg);

/* ---------- marcadores ---------- */
function rutas(nodo,ruta,out){
  if(nodo.url)return;
  const t=nodo.title||'';
  const p=t?(ruta?ruta+' › '+t:t):ruta;
  if(t)out.push({id:nodo.id,ruta:p});
  (nodo.children||[]).forEach(h=>rutas(h,p,out));
}
function buscar(nodo,f){
  if(f(nodo))return nodo;
  for(const h of nodo.children||[]){const r=buscar(h,f);if(r)return r}
  return null;
}
function hojas(nodo,catId,grupo,out){
  for(const h of nodo.children||[]){
    if(h.url){if(/^(javascript|place):/i.test(h.url))continue;out.push({id:h.id,n:h.title||hostDe(h.url)||h.url,u:h.url,parentId:h.parentId,index:h.index,catId,grupo})}
    else hojas(h,catId,grupo?grupo+' › '+(h.title||''):(h.title||''),out);
  }
  return out;
}
async function cargar(){
  if(!B)return;
  const [arbol]=await B.bookmarks.getTree();
  carpetas=[];rutas(arbol,'',carpetas);
  raiz=(cfg.raiz&&buscar(arbol,n=>n.id===cfg.raiz&&!n.url))
    ||buscar(arbol,n=>!n.url&&/^(nyanmarkers|speed dial|inicio)$/i.test(n.title||''))
    ||arbol.children?.[0]||arbol;
  cats=(raiz.children||[]).filter(h=>!h.url).map(h=>({id:h.id,title:h.title||'Carpeta',node:h,items:hojas(h,h.id,'',[])}));
  sueltos=(raiz.children||[]).filter(h=>h.url&&!/^(javascript|place):/i.test(h.url)).map(h=>({id:h.id,n:h.title||hostDe(h.url),u:h.url,parentId:h.parentId,index:h.index,catId:raiz.id,grupo:''}));
  todos=[...sueltos,...cats.flatMap(c=>c.items)];
  if(!['top','todo'].includes(cfg.vista)&&!cats.some(c=>c.id===cfg.vista))cfg.vista='top';
}
let tRecarga=null;
function recargarLuego(){clearTimeout(tRecarga);tRecarga=setTimeout(async()=>{await cargar();pintar()},120)}

/* ---------- utilidades ---------- */
function el(t,cls,txt){const e=document.createElement(t);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function hostDe(u){try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}}
function iniciales(n){const w=n.trim().split(/\s+/).filter(Boolean);return (w.length>1?w[0][0]+w[1][0]:n.slice(0,2)).toUpperCase()}
function normalizar(u){u=(u||'').trim();if(u&&!/^[a-z][a-z0-9+.-]*:/i.test(u))u='https://'+u;return u}
function aviso(t){const a=$('#aviso');a.textContent=t;a.hidden=false;clearTimeout(aviso.t);aviso.t=setTimeout(()=>a.hidden=true,2600)}
function puntaje(id){const x=uso[id];if(!x)return 0;const dias=(Date.now()-x.t)/864e5;return x.n/(1+dias/14)}
function frecuentes(n=6){
  const c=[...todos].filter(i=>uso[i.id]).sort((a,b)=>puntaje(b.id)-puntaje(a.id));
  if(c.length<n)for(const i of todos){if(c.length>=n)break;if(!c.includes(i))c.push(i)}
  return c.slice(0,n);
}
function registrarUso(i){const x=uso[i.id]||{n:0,t:0};x.n++;x.t=Date.now();uso[i.id]=x;guardar('nyan-uso',uso)}

/* ---------- íconos ---------- */
const sigDefault={};
function firma(imgEl){
  try{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(imgEl,0,0,16,16);return c.toDataURL()}catch(e){return null}
}
function colorDe(imgEl){
  try{
    const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(imgEl,0,0,16,16);
    const d=x.getImageData(0,0,16,16).data;let r=0,g=0,b=0,n=0;
    for(let k=0;k<d.length;k+=4){if(d[k+3]<120)continue;const mx=Math.max(d[k],d[k+1],d[k+2]),mn=Math.min(d[k],d[k+1],d[k+2]);if(mx-mn<40)continue;r+=d[k];g+=d[k+1];b+=d[k+2];n++}
    if(!n)return null;return vivo(r/n,g/n,b/n);
  }catch(e){return null}
}
function vivo(r,g,b){/* lleva el color a tono neón: misma matiz, saturación y luz altas */
  r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;let h=0;
  if(d)h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h=Math.round(h*60+360)%360;
  return `hsl(${h} 90% 62%)`;
}
function urlFav(u){
  if(FAV_CHROME)return chrome.runtime.getURL('/_favicon/')+'?pageUrl='+encodeURIComponent(u)+'&size=64';
  const h=hostDe(u);return h?'https://www.google.com/s2/favicons?domain='+encodeURIComponent(h)+'&sz=128':null;
}
function cargarDefault(){
  return new Promise(ok=>{
    if(!FAV_CHROME)return ok();
    const m=new Image();
    m.onload=()=>{sigDefault.v=firma(m);ok()};m.onerror=()=>ok();
    m.src=urlFav('https://nyanmarkers-sin-icono.invalid/');
  });
}
function icono(i,card){
  const s=el('span','i');const ini=el('b','ini',iniciales(i.n));s.append(ini);
  const src=urlFav(i.u);if(!src)return s;
  const m=new Image();m.alt='';m.decoding='async';
  let respaldo=false;
  m.onload=()=>{
    if(m.naturalWidth<=1)return;
    if((respaldo||!FAV_CHROME)&&m.naturalWidth<=16)return; /* globo genérico de Google */
    const f=firma(m);
    if(!respaldo&&FAV_CHROME&&f&&sigDefault.v&&f===sigDefault.v){
      const h=hostDe(i.u);if(!h)return;
      respaldo=true;m.src='https://www.google.com/s2/favicons?domain='+encodeURIComponent(h)+'&sz=128';return;
    }
    s.replaceChildren(m);
    if(cfg.acentoModo==='sitio'){const c=colorDe(m);if(c){card.style.setProperty('--ac',c);card.classList.add('tint')}}
  };
  m.src=src;
  return s;
}

/* ---------- pintar ---------- */
function tarjeta(i,num){
  const a=el('a','card');a.href=i.u;a._i=i;a.draggable=true;a.title=i.n+'\n'+i.u;
  const nm=el('span','nm');nm.append(el('span','',i.n));
  a.append(icono(i,a),nm);
  if(num&&num<10)a.append(el('kbd','',String(num)));
  a.addEventListener('click',e=>{
    registrarUso(i);
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.button)return;
    if(cfg.nuevaPestana){e.preventDefault();window.open(i.u,'_blank')}
  });
  a.addEventListener('auxclick',e=>{if(e.button===1)registrarUso(i)});
  a.addEventListener('contextmenu',e=>{e.preventDefault();e.stopPropagation();marcar(a);menuTarjeta(e,i)});
  a.addEventListener('mouseenter',()=>marcar(a,false));
  a.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/x-nyan',i.id);e.dataTransfer.setData('text/uri-list',i.u);a.classList.add('arrastrando')});
  a.addEventListener('dragend',()=>a.classList.remove('arrastrando'));
  a.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('text/x-nyan')){e.preventDefault();a.classList.add('destino')}});
  a.addEventListener('dragleave',()=>a.classList.remove('destino'));
  a.addEventListener('drop',async e=>{
    e.preventDefault();a.classList.remove('destino');
    const id=e.dataTransfer.getData('text/x-nyan');if(!id||id===i.id)return;
    try{await B.bookmarks.move(id,{parentId:i.parentId,index:i.index})}catch(x){aviso('No se pudo mover')}
  });
  return a;
}
function estante(titulo,sub,items,{big=false,parentId=null,num=0}={}){
  const s=el('section','shelf');const h=el('h2');h.append(el('span','',titulo));if(sub!=null)h.append(el('small','',sub));
  if(parentId&&B){const b=el('button','add','+');b.type='button';b.title='Agregar marcador aquí';b.onclick=()=>dialogo(null,parentId);h.append(b)}
  const c=el('div','cards'+(big?' big':''));
  items.forEach((i,k)=>c.append(tarjeta(i,num?num+k:0)));
  s.append(h,c);return s;
}
function tarjetaWeb(q){
  const a=el('a','card web');a.href=BUSCADOR[cfg.buscador]+encodeURIComponent(q);a._web=true;
  const s=el('span','i');s.append(el('b','ini','?'));const nm=el('span','nm');nm.append(el('span','','En la web'));a.append(s,nm);
  return a;
}
function vacio(t,p){const d=el('div','vacio');d.append(el('b','',t),el('p','',p));return d}
function grupos(lista){
  const m=new Map([['',[]]]);for(const i of lista){const g=i.grupo||'';if(!m.has(g))m.set(g,[]);m.get(g).push(i)}return m;
}
function pintarTabs(){
  const t=$('#tabs');t.replaceChildren();
  const add=(id,g,n,c)=>{
    const b=el('button','tab');b.type='button';b.setAttribute('role','tab');b.dataset.id=id;b.setAttribute('aria-selected',cfg.vista===id&&!$('#q').value);
    b.title=n;b.append(el('span','g',g),el('span','tn',n),el('i','',c));
    b.onclick=()=>{$('#q').value='';cfg.vista=id;guardarCfg();pintar()};
    if(id!=='top'&&id!=='todo'){
      b.addEventListener('contextmenu',e=>{e.preventDefault();menuCarpeta(e,id,n)});
      b.addEventListener('dragover',e=>{if(e.dataTransfer.types.includes('text/x-nyan')){e.preventDefault();b.style.outline='2px solid #fff'}});
      b.addEventListener('dragleave',()=>b.style.outline='');
      b.addEventListener('drop',async e=>{e.preventDefault();b.style.outline='';const bid=e.dataTransfer.getData('text/x-nyan');if(bid)try{await B.bookmarks.move(bid,{parentId:id})}catch(x){aviso('No se pudo mover')}});
    }
    t.append(b);
  };
  add('top','★','Top',Math.min(6,todos.length));add('todo','▦','Todo',todos.length);
  cats.forEach(c=>add(c.id,iniciales(c.title).slice(0,1),c.title,c.items.length));
}
function pintar(){
  aplicarCfg();pintarTabs();
  const m=$('#main');m.replaceChildren();sel=-1;
  if(!B){m.append(vacio('Sin marcadores','Abre esta página como extensión (pestaña nueva) para que lea los marcadores del navegador.'));return}
  const q=$('#q').value.trim().toLowerCase();
  if(q){
    const r=todos.filter(i=>(i.n+' '+i.u+' '+i.grupo).toLowerCase().includes(q)).sort((a,b)=>puntaje(b.id)-puntaje(a.id)).slice(0,40);
    const s=estante('“'+$('#q').value.trim()+'”',r.length+(r.length===1?' resultado':' resultados')+' · ↵ abre el primero · ⇧↵ web',r,{big:r.length<=8,num:1});
    s.querySelector('.cards').append(tarjetaWeb($('#q').value.trim()));
    m.append(s);marcar(m.querySelector('.card'));return;
  }
  if(!todos.length){m.append(vacio('Carpeta vacía',`No hay marcadores dentro de «${raiz?.title||'Marcadores'}». Crea carpetas ahí (cada una será una pestaña) o elige otra carpeta en Ajustes.`));return}
  let num=1;
  const pon=(t,sub,items,o={})=>{m.append(estante(t,sub,items,{...o,num}));num+=items.length};
  if(cfg.vista==='top'){
    pon('Frecuentes',cfg.frecuentes?'según uso':'primeros',frecuentes(),{big:true});
    if(sueltos.length)pon(raiz.title||'Sueltos',sueltos.length,sueltos,{parentId:raiz.id});
    else{const c=[...cats].sort((a,b)=>b.items.length-a.items.length)[0];if(c)pintarCat(c,pon)}
  }else if(cfg.vista==='todo'){
    if(sueltos.length)pon(raiz.title||'Sueltos',sueltos.length,sueltos,{parentId:raiz.id});
    cats.forEach(c=>pintarCat(c,pon));
  }else{
    const c=cats.find(c=>c.id===cfg.vista);if(c)pintarCat(c,pon,true);
  }
  requestAnimationFrame(led);
}
function pintarCat(c,pon,sola=false){
  const g=grupos(c.items);
  if(!c.items.length){pon(c.title,'0',[],{parentId:c.id});return}
  for(const [nombre,items] of g){
    if(!items.length)continue;
    const pid=items[0].parentId;
    pon(nombre?(sola?nombre:c.title+' › '+nombre):c.title,items.length,items,{parentId:pid});
  }
}
function led(){
  $$('.card .nm').forEach(nm=>{
    const s=nm.firstElementChild;if(!s||nm.classList.contains('led'))return;
    const hz=document.documentElement.classList.contains('horizontal')||document.documentElement.classList.contains('lista');
    const largo=hz?s.offsetWidth:s.offsetHeight,cabe=hz?nm.clientWidth:nm.clientHeight;
    if(largo>cabe+1){const t=s.textContent;s.replaceChildren(el('b','',t),el('b','',t));nm.classList.add('led');s.style.setProperty('--dur',((hz?s.offsetWidth:s.offsetHeight)/2/28)+'s')}
  });
}

/* ---------- selección y teclado ---------- */
function marcar(c,scroll=true){
  $$('.card.sel').forEach(x=>x.classList.remove('sel'));
  const l=$$('#main .card');sel=l.indexOf(c);
  if(c){c.classList.add('sel');if(scroll)c.scrollIntoView({block:'nearest'})}
}
function mover(dx,dy){
  const l=$$('#main .card');if(!l.length)return;
  if(sel<0)return marcar(l[0]);
  if(dx)return marcar(l[Math.max(0,Math.min(l.length-1,sel+dx))]);
  const r=l[sel].getBoundingClientRect(),cx=r.left+r.width/2;
  const cand=l.filter(c=>{const b=c.getBoundingClientRect();return dy>0?b.top>r.bottom-4:b.bottom<r.top+4});
  if(!cand.length)return;
  const fila=dy>0?Math.min(...cand.map(c=>c.getBoundingClientRect().top)):Math.max(...cand.map(c=>c.getBoundingClientRect().bottom));
  const enFila=cand.filter(c=>{const b=c.getBoundingClientRect();return dy>0?Math.abs(b.top-fila)<8||b.top<fila+8:Math.abs(b.bottom-fila)<8});
  enFila.sort((a,b)=>Math.abs(a.getBoundingClientRect().left+a.offsetWidth/2-cx)-Math.abs(b.getBoundingClientRect().left+b.offsetWidth/2-cx));
  marcar(enFila[0]);
}
function abrirCard(c,nueva=false){
  if(!c)return;
  if(c._i)registrarUso(c._i);
  if(nueva||cfg.nuevaPestana)window.open(c.href,'_blank');else location.href=c.href;
}
function cambiarTab(d){
  const ids=['top','todo',...cats.map(c=>c.id)];const k=ids.indexOf(cfg.vista);
  cfg.vista=ids[(k+d+ids.length)%ids.length];guardarCfg();$('#q').value='';pintar();
}
const abierto=()=>$('#dlg').open||$('#dlg-conf').open;
addEventListener('keydown',e=>{
  if(abierto())return;
  const enQ=document.activeElement===$('#q');
  const enCampo=!enQ&&e.target.closest?.('input,select,textarea');
  if(e.key==='Escape'){
    if(!$('#menu').hidden){cerrarMenu();return}
    if(!$('#cfg').hidden){toggleCfg(false);return}
    if($('#q').value){$('#q').value='';pintar();return}
    $('#q').blur();return;
  }
  if(enCampo)return;
  if(e.key==='Tab'&&!e.altKey&&!e.ctrlKey){e.preventDefault();cambiarTab(e.shiftKey?-1:1);return}
  if(e.key==='Enter'){
    const l=$$('#main .card');const c=l[sel]||l[0];
    if(e.shiftKey&&$('#q').value.trim()){location.href=BUSCADOR[cfg.buscador]+encodeURIComponent($('#q').value.trim());return}
    if(c){e.preventDefault();abrirCard(c,e.ctrlKey||e.metaKey)}
    else if($('#q').value.trim())location.href=BUSCADOR[cfg.buscador]+encodeURIComponent($('#q').value.trim());
    return;
  }
  const flechas={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
  if(flechas[e.key]){
    if(enQ&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))return;
    e.preventDefault();mover(...flechas[e.key]);return;
  }
  if(enQ)return;
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(/^[1-9]$/.test(e.key)){const c=$$('#main .card').find(c=>c.querySelector('kbd')?.textContent===e.key);if(c){e.preventDefault();abrirCard(c)}return}
  if(e.key===','){e.preventDefault();toggleCfg();return}
  if(e.key==='/'){e.preventDefault();$('#q').focus();return}
  const c=$$('#main .card')[sel];
  if((e.key==='e'||e.key==='E')&&c?._i&&B){e.preventDefault();dialogo(c._i);return}
  if(e.key==='Delete'&&c?._i&&B){e.preventDefault();borrar(c._i);return}
  if(e.key.length===1&&e.key!==' ')$('#q').focus();
});
$('#q').addEventListener('input',pintar);

/* ---------- menús y edición ---------- */
function cerrarMenu(){$('#menu').hidden=true}
function mostrarMenu(e,items){
  const m=$('#menu');m.replaceChildren();
  for(const it of items){
    if(it==='-'){m.append(el('div','sep'));continue}
    if(it.sub){m.append(el('div','sub',it.sub));continue}
    const b=el('button','',it.t);b.type='button';b.setAttribute('role','menuitem');b.onclick=()=>{cerrarMenu();it.f()};m.append(b);
  }
  m.hidden=false;
  const r=m.getBoundingClientRect();
  m.style.left=Math.min(e.clientX,innerWidth-r.width-8)+'px';m.style.top=Math.min(e.clientY,innerHeight-r.height-8)+'px';
  m.querySelector('button')?.focus();
}
addEventListener('click',e=>{if(!e.target.closest('#menu'))cerrarMenu()});
addEventListener('blur',cerrarMenu);
function menuTarjeta(e,i){
  const destinos=[{id:raiz.id,t:raiz.title||'Raíz'},...cats.map(c=>({id:c.id,t:c.title}))].filter(d=>d.id!==i.parentId);
  mostrarMenu(e,[
    {t:'Abrir en pestaña nueva',f:()=>{registrarUso(i);window.open(i.u,'_blank')}},
    {t:'Editar',f:()=>dialogo(i)},
    '-',{sub:'MOVER A'},
    ...destinos.map(d=>({t:'› '+d.t,f:async()=>{try{await B.bookmarks.move(i.id,{parentId:d.id})}catch(x){aviso('No se pudo mover')}}})),
    '-',{t:'Eliminar',f:()=>borrar(i)}
  ]);
}
function menuCarpeta(e,id,n){
  mostrarMenu(e,[
    {t:'Nuevo marcador aquí',f:()=>dialogo(null,id)},
    {t:'Renombrar carpeta',f:()=>dialogo({carpeta:true,id,n})},
    '-',{t:'Eliminar carpeta',f:()=>confirmar(`¿Eliminar la carpeta «${n}» y todo lo que tiene?`,async()=>{try{await B.bookmarks.removeTree(id)}catch(x){aviso('No se pudo eliminar')}})}
  ]);
}
$('#main').addEventListener('contextmenu',e=>{
  if(!B||e.target.closest('.card'))return;e.preventDefault();
  const pid=cats.some(c=>c.id===cfg.vista)?cfg.vista:raiz.id;
  mostrarMenu(e,[{t:'Nuevo marcador',f:()=>dialogo(null,pid)},{t:'Nueva carpeta (pestaña)',f:()=>dialogo({carpeta:true,nueva:true})}]);
});
$('.rail').addEventListener('contextmenu',e=>{if(!B||e.target.closest('.tab[data-id]:not([data-id=top]):not([data-id=todo])'))return;e.preventDefault();mostrarMenu(e,[{t:'Nueva carpeta (pestaña)',f:()=>dialogo({carpeta:true,nueva:true})}])});
let dlgEstado=null;
function dialogo(i,parentId){
  const f=$('#f');f.reset();dlgEstado={i,parentId};
  const esCarpeta=!!i?.carpeta;
  f.u.hidden=esCarpeta;f.u.required=!esCarpeta;
  $('#dlg-t').textContent=esCarpeta?(i.nueva?'Nueva carpeta':'Renombrar carpeta'):(i?'Editar marcador':'Nuevo marcador');
  if(i){f.n.value=i.n||'';if(!esCarpeta)f.u.value=i.u||''}
  $('#dlg').showModal();f.n.focus();
}
$('#cancelar').onclick=()=>$('#dlg').close();
$('#f').addEventListener('submit',async e=>{
  const {i,parentId}=dlgEstado||{};const f=$('#f');const n=f.n.value.trim(),u=normalizar(f.u.value);
  if(!n)return;
  try{
    if(i?.carpeta){if(i.nueva)await B.bookmarks.create({parentId:raiz.id,title:n});else await B.bookmarks.update(i.id,{title:n})}
    else if(i)await B.bookmarks.update(i.id,{title:n,url:u});
    else await B.bookmarks.create({parentId:parentId||raiz.id,title:n,url:u});
  }catch(x){aviso('No se pudo guardar: '+(x.message||x))}
});
let confFn=null;
function confirmar(t,fn){$('#conf-txt').textContent=t;confFn=fn;$('#dlg-conf').showModal()}
$('#conf-no').onclick=()=>$('#dlg-conf').close();
$('#conf-si').onclick=async()=>{$('#dlg-conf').close();if(confFn)await confFn();confFn=null};
function borrar(i){confirmar(`¿Eliminar «${i.n}» de tus marcadores?`,async()=>{try{await B.bookmarks.remove(i.id);delete uso[i.id];guardar('nyan-uso',uso)}catch(x){aviso('No se pudo eliminar')}})}

/* ---------- reloj ---------- */
const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'],MESES=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
function reloj(){
  const d=new Date();let h=d.getHours();
  if(!cfg.h24){h=h%12||12}
  $('#hh').textContent=String(h).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
  $('#ss').textContent=cfg.segundos?String(d.getSeconds()).padStart(2,'0'):(cfg.h24?'':(d.getHours()<12?'AM':'PM'));
  $('#dia').textContent=DIAS[d.getDay()];
  $('#fecha').textContent=d.getDate()+' '+MESES[d.getMonth()]+' '+d.getFullYear();
}
setInterval(reloj,1000);

/* ---------- ajustes ---------- */
function db(modo,fn){
  return new Promise((ok,mal)=>{
    const r=indexedDB.open('nyanmarkers',1);
    r.onupgradeneeded=()=>r.result.createObjectStore('kv');
    r.onerror=()=>mal(r.error);
    r.onsuccess=()=>{const t=r.result.transaction('kv',modo);const q=fn(t.objectStore('kv'));t.oncomplete=()=>ok(q?.result);t.onerror=()=>mal(t.error)};
  });
}
function colorDeFondo(){
  if(!imgUrl)return;
  const m=new Image();m.onload=()=>{const c=colorDe(m);if(c&&cfg.acentoModo==='fondo')document.documentElement.style.setProperty('--ac',c)};m.src=imgUrl;
}
function aplicarCfg(){
  const r=document.documentElement,st=r.style;
  st.setProperty('--ac',cfg.acento);
  if(cfg.acentoModo==='fondo')colorDeFondo();
  st.setProperty('--base',cfg.base);
  st.setProperty('--velo',cfg.velo/10);
  st.setProperty('--blur',cfg.blur*6+'px');
  st.setProperty('--esc',(.7+(cfg.escala-1)*.075).toFixed(3));
  r.classList.toggle('compactas',cfg.tarjetas==='compactas');
  r.classList.toggle('lista',cfg.tarjetas==='lista');
  r.classList.toggle('horizontal',!cfg.vertical);
  r.classList.toggle('icono-color',cfg.iconoColor);
  r.classList.toggle('transparente',cfg.fondo==='transparente');
  const bg=$('#bg');
  if(cfg.fondo==='imagen'&&imgUrl){bg.style.backgroundImage=`url("${imgUrl}")`;bg.classList.add('img')}else{bg.style.backgroundImage='';bg.classList.remove('img')}
  pintarCfg();reloj();
}
function pintarCfg(){
  $('#sws').replaceChildren(...SWATCHES.map(c=>{const b=el('button','sw'+(c===cfg.acento?' on':''));b.type='button';b.style.setProperty('--c',c);b.title=c;b.onclick=()=>set('acento',c);return b}),(()=>{const l=el('label','sw pick','#');const i=el('input');i.type='color';i.value=cfg.acento;i.oninput=()=>set('acento',i.value,false);i.onchange=()=>set('acento',i.value);l.append(i);if(!SWATCHES.includes(cfg.acento))l.classList.add('on');return l})());
  $$('.seg[data-k]').forEach(s=>$$('button',s).forEach(b=>{b.classList.toggle('on',String(cfg[s.dataset.k])===b.dataset.v);b.onclick=()=>set(s.dataset.k,b.dataset.v)}));
  $$('.bars[data-k]').forEach(s=>{const k=s.dataset.k;if(!s.children.length)for(let n=1;n<=10;n++){const b=el('button');b.type='button';b.title=String(n);b.onclick=()=>set(k,(k==='escala'?n:(cfg[k]===n?0:n)));s.append(b)}$$('button',s).forEach((b,n)=>b.classList.toggle('on',n<cfg[k]))});
  $$('.tg input[data-k]').forEach(i=>{i.checked=!!cfg[i.dataset.k];i.onchange=()=>set(i.dataset.k,i.checked)});
  $('#fila-img').hidden=cfg.fondo!=='imagen';$('#fila-color').hidden=cfg.fondo!=='color';$('#nota-tr').hidden=cfg.fondo!=='transparente';$('#fila-blur').hidden=cfg.fondo!=='imagen';$('#b-noimg').hidden=!img;
  $('#c-base').value=cfg.base;
  const sr=$('#raiz');
  if(sr.options.length!==carpetas.length){sr.replaceChildren(...carpetas.map(c=>{const o=el('option','',c.ruta);o.value=c.id;return o}))}
  if(raiz)sr.value=raiz.id;
}
function set(k,v,repintar=true){
  cfg[k]=v;guardarCfg();
  if(['tarjetas','escala','vertical','acentoModo','frecuentes','raiz'].includes(k)){(k==='raiz'?cargar():Promise.resolve()).then(pintar)}
  else if(repintar)aplicarCfg();else document.documentElement.style.setProperty('--ac',cfg.acento);
}
function toggleCfg(on){
  const c=$('#cfg');on=on??c.hidden;c.hidden=!on;document.body.classList.toggle('cfg-on',on);$('#gear').setAttribute('aria-expanded',on);
  if(on)pintarCfg();requestAnimationFrame(()=>{$$('.nm.led').forEach(n=>{n.classList.remove('led');n.firstElementChild.textContent=n.textContent.slice(0,n.textContent.length/2)});led()});
}
$('#gear').onclick=()=>toggleCfg();
$('#c-base').oninput=e=>set('base',e.target.value);
$('#raiz').onchange=e=>{set('raiz',e.target.value);cfg.vista='top'};
$('#b-img').onclick=()=>$('#archivo').click();
$('#archivo').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;e.target.value='';
  img=f;if(imgUrl)URL.revokeObjectURL(imgUrl);imgUrl=URL.createObjectURL(f);cfg.fondo='imagen';guardarCfg();aplicarCfg();
  try{await db('readwrite',s=>s.put(f,'fondo'))}catch(x){aviso('No se pudo guardar el fondo')}
};
$('#b-noimg').onclick=async()=>{img=null;if(imgUrl)URL.revokeObjectURL(imgUrl);imgUrl=null;cfg.fondo='color';guardarCfg();aplicarCfg();try{await db('readwrite',s=>s.delete('fondo'))}catch(x){}};
$('#b-exp').onclick=()=>{
  const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({nyanmarkers:1,cfg,uso},null,2)],{type:'application/json'}));a.download='nyanmarkers-ajustes.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
};
$('#b-imp').onclick=()=>$('#archivo-cfg').click();
$('#archivo-cfg').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;e.target.value='';
  try{const j=JSON.parse(await f.text());if(j.cfg)cfg={...DEF,...j.cfg};if(j.uso)uso=j.uso;guardarCfg();guardar('nyan-uso',uso);await cargar();pintar();aviso('Ajustes importados')}catch(x){aviso('Archivo inválido')}
};
$('#b-reset').onclick=()=>confirmar('¿Reiniciar el conteo de uso de Frecuentes?',()=>{uso={};guardar('nyan-uso',uso);pintar()});

/* ---------- arranque ---------- */
(async()=>{
  aplicarCfg();
  try{const f=await db('readonly',s=>s.get('fondo'));if(f){img=f;imgUrl=URL.createObjectURL(f)}}catch(x){}
  if(B){
    await Promise.all([cargar(),cargarDefault()]);
    ['onCreated','onRemoved','onChanged','onMoved','onChildrenReordered'].forEach(ev=>B.bookmarks[ev]?.addListener(recargarLuego));
  }
  pintar();
  if(document.fonts)document.fonts.ready.then(()=>{$$('.nm.led').forEach(n=>{n.classList.remove('led');n.firstElementChild.textContent=n.textContent.slice(0,n.textContent.length/2)});led()});
})();
