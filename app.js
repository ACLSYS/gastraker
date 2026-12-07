const $=i=>document.getElementById(i),num=i=>parseFloat($(i).value);
const money=v=>'$'+v.toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
const lt=v=>v.toLocaleString('es-MX',{maximumFractionDigits:1})+' L';
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>new Date().toLocaleDateString('en-CA');
const db={get(k,d){try{const v=JSON.parse(localStorage.getItem('gt_'+k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('gt_'+k,JSON.stringify(v))}catch(e){}}};
let cfg=Object.assign({cap:300,max:85,name:'Tanque LP',price:11.61},db.get('cfg',{}));
let lastR=null,lastC=null;
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2200)}
function show(el,msg,cls){el.textContent=msg;el.className='alert '+(cls||'')}

/* Navegación */
const TABS=[['medidor','<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-6"/>','Medidor'],['recarga','<path d="M12 3s6 6.2 6 10.5A6 6 0 0 1 6 13.5C6 9.2 12 3 12 3z"/>','Recarga'],['simular','<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M8.5 7.5h7M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>','Simular'],['jornadas','<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>','Jornadas'],['consumo','<path d="M4 18l5-6 4 3 7-9"/><path d="M15 6h5v5"/>','Consumo'],['historial','<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>','Historial']];
$('nav').innerHTML=TABS.map(t=>`<button data-t="${t[0]}"><i><svg viewBox="0 0 24 24" aria-hidden="true">${t[1]}</svg></i>${t[2]}</button>`).join('');
function go(t){if(!TABS.some(x=>x[0]===t))t='medidor';
  document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+t));
  document.querySelectorAll('nav button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.t===t)||0);
  document.querySelectorAll('nav button').forEach(b=>{if(b.dataset.t===t)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  try{history.replaceState(null,'','#'+t)}catch(e){location.hash=t}window.scrollTo(0,0)}
$('nav').onclick=e=>{const b=e.target.closest('button');if(b)go(b.dataset.t)};
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));

/* Medidor */
function pctState(p){return p>cfg.max?['Sobre el máximo','bad']:p<=15?['Nivel bajo','warn']:['Normal','']}
function medidor(){
  const p=+$('needleIn').value,L=p/100*cfg.cap,F=cfg.cap-L,max=cfg.max/100*424;
  $('tName').textContent=cfg.name;$('pct').textContent=p+'%';
  $('gFill').setAttribute('stroke-dasharray',(p/100*424)+' 424');
  $('gMax').setAttribute('stroke-dasharray',`0 ${max} ${424-max} 424`);
  $('needle').setAttribute('transform',`rotate(${p*1.8-90} 160 155)`);
  $('mL').textContent=lt(L);$('mF').textContent=lt(F);$('mC').textContent=money(F*cfg.price);
  const s=pctState(p);$('mE').innerHTML=`<span class="badge ${s[1]}">${s[0]}</span>`;
  $('tabla').innerHTML=[0,10,20,30,40,50,60,70,80,90,100].map(v=>{const l=v/100*cfg.cap;return `<tr><td>${v}%</td><td>${lt(l)}</td><td>${lt(cfg.cap-l)}</td><td>${money((cfg.cap-l)*cfg.price)}</td></tr>`}).join('');
  $('rInfo').textContent=`${cfg.name} · ${lt(cfg.cap)} · ${money(cfg.price)} por litro`;
  db.set('needle',p);
}
['cName','cCap','cMax','cPrice'].forEach(i=>$(i).addEventListener('input',()=>{
  cfg={name:$('cName').value||'Tanque LP',cap:num('cCap')||300,max:num('cMax')||85,price:num('cPrice')||0};db.set('cfg',cfg);medidor()}));
$('needleIn').addEventListener('input',medidor);

/* Recarga */
$('rCalc').onclick=()=>{
  const a=num('rAntes'),d=num('rDespues'),c=num('rCobro');
  if(isNaN(a)||isNaN(d)||d<=a){toast('Revisa las agujas: después debe ser mayor');return}
  const l=(d-a)/100*cfg.cap,e=l*cfg.price,has=!isNaN(c),diff=has?c-e:null;
  lastR={fecha:today(),antes:a,despues:d,litros:+l.toFixed(1),esperado:+e.toFixed(2),cobrado:has?c:'',dif:has?+diff.toFixed(2):''};
  $('rL').textContent=lt(l);$('rE').textContent=money(e);$('rC').textContent=has?money(c):'—';
  $('rD').textContent=has?(diff>0?'+':'')+money(diff):'—';
  if(!has)show($('rA'),'Cuando tengas el cobro, ingrésalo para verificarlo.','');
  else if(diff>e*.01)show($('rA'),`Te cobraron ${money(diff)} de más. Revisa el ticket.`,'bad');
  else if(diff<-e*.01)show($('rA'),`Te cobraron ${money(-diff)} menos de lo esperado.`,'warn');
  else show($('rA'),'El cobro coincide con los litros.','');
  if(d>cfg.max)$('rA').textContent+=` La aguja pasa del máximo de ${cfg.max}%.`;
  $('rRes').hidden=false;$('rRes').scrollIntoView({behavior:'smooth',block:'nearest'});
};
$('rSave').onclick=()=>{if(!lastR)return;const h=db.get('recargas',[]);h.unshift(lastR);db.set('recargas',h);lastR=null;$('rRes').hidden=true;renderAll();toast('Recarga guardada')};

/* Simulador */
$('sCalc').onclick=()=>{
  const a=num('sAntes'),l=num('sLitros');
  if(isNaN(a)||isNaN(l)){toast('Completa los dos campos');return}
  const act=a/100*cfg.cap,des=act+l,p=des/cfg.cap*100;
  $('s1').textContent=lt(act);$('s2').textContent=lt(des);$('s3').textContent=p.toFixed(1)+'%';$('s4').textContent=money(l*cfg.price);
  if(p>100)show($('sA'),'Ese pedido no cabe: supera la capacidad del tanque.','bad');
  else if(p>cfg.max)show($('sA'),`Pasa del máximo de ${cfg.max}%. Pide menos litros.`,'warn');
  else show($('sA'),'Dentro del límite permitido.','');
  $('sRes').hidden=false;
};

/* Jornadas */
const mins=t=>{const [h,m]=t.split(':');return +h*60+ +m};
const hm=m=>Math.floor(m/60)+' h '+String(Math.round(m%60)).padStart(2,'0')+' min';
const dur=()=>{const i=$('jIni').value,f=$('jFin').value;if(!i||!f)return 0;return(mins(f)-mins(i)+1440)%1440};
function jUpd(){const d=dur();$('jDurW').hidden=!d;if(d)$('jDur').textContent=hm(d)}
$('jIni').oninput=$('jFin').oninput=jUpd;$('jFecha').value=today();
$('jSave').onclick=()=>{
  const d=dur();if(!$('jFecha').value||!d){toast('Indica fecha, encendido y apagado');return}
  const j=db.get('jornadas',[]);j.unshift({fecha:$('jFecha').value,ini:$('jIni').value,fin:$('jFin').value,min:d,nota:$('jNota').value});
  db.set('jornadas',j);$('jIni').value=$('jFin').value=$('jNota').value='';jUpd();renderAll();toast('Jornada guardada')};

/* Consumo */
$('cCalc').onclick=()=>{
  const i=num('cInicio'),f=num('cFin'),d=num('cDias');
  if(isNaN(i)||isNaN(f)||!(d>0)||f>=i){toast('Revisa los datos: la aguja debe haber bajado');return}
  const l=(i-f)/100*cfg.cap,dia=l/d,rest=f/100*cfg.cap/dia,fecha=new Date(Date.now()+rest*864e5).toLocaleDateString('es-MX',{day:'numeric',month:'short',year:'numeric'});
  lastC={fecha:today(),inicio:i,fin:f,dias:d,litros:+l.toFixed(1),dia:+dia.toFixed(2),mes:+(dia*30).toFixed(1),gastoMes:+(dia*30*cfg.price).toFixed(2),recarga:fecha};
  const c=(a,b)=>`<div class="m"><small>${a}</small><b>${b}</b></div>`;
  $('cGrid').innerHTML=c('Consumido',lt(l))+c('Por día',lt(dia))+c('Por semana',lt(dia*7))+c('Por mes',lt(dia*30))+c('Gasto por día',money(dia*cfg.price))+c('Gasto por semana',money(dia*7*cfg.price))+c('Gasto por mes',money(dia*30*cfg.price))+c('Días restantes',Math.round(rest));
  $('cFecha').textContent=fecha;$('cRes').hidden=false;$('cRes').scrollIntoView({behavior:'smooth',block:'nearest'})};
$('cSave').onclick=()=>{if(!lastC)return;const s=db.get('consumos',[]);s.unshift(lastC);db.set('consumos',s);lastC=null;$('cRes').hidden=true;renderAll();toast('Consumo guardado')};

/* Listas, CSV y borrado */
const empty=t=>`<p class="empty">${t}</p>`;
const item=(k,i,html)=>`<div class="item"><div>${html}</div><button data-del="${k}" data-i="${i}" aria-label="Eliminar registro">✕</button></div>`;
function renderAll(){
  const r=db.get('recargas',[]),j=db.get('jornadas',[]),c=db.get('consumos',[]);
  $('hList').innerHTML=r.length?r.map((x,i)=>item('recargas',i,`<b>${esc(x.fecha)}</b> · ${lt(x.litros)}<br><small>Aguja ${x.antes}% → ${x.despues}% · Esperado ${money(x.esperado)}${x.cobrado!==''?' · Cobrado '+money(x.cobrado):''}</small>`)).join(''):empty('Sin recargas guardadas.');
  $('jList').innerHTML=j.length?j.map((x,i)=>item('jornadas',i,`<b>${esc(x.fecha)}</b> · ${hm(x.min)}<br><small>${esc(x.ini)} a ${esc(x.fin)}${x.nota?' · '+esc(x.nota):''}</small>`)).join(''):empty('Sin jornadas registradas.');
  $('cList').innerHTML=c.length?c.map((x,i)=>item('consumos',i,`<b>${esc(x.fecha)}</b> · ${lt(x.litros)} en ${x.dias} días<br><small>${lt(x.dia)} por día · ${money(x.gastoMes)} por mes</small>`)).join(''):empty('Sin consumos guardados.');
  $('jSum').hidden=!j.length;
  if(j.length){const t=j.reduce((s,x)=>s+x.min,0),ds=j.map(x=>Date.parse(x.fecha)).filter(x=>!isNaN(x)),span=Math.max(1,(Math.max(...ds)-Math.min(...ds))/864e5+1);
    $('j1').textContent=j.length;$('j2').textContent=hm(t);$('j3').textContent=hm(t/j.length);$('j4').textContent=hm(t/span*7)}
}
document.addEventListener('click',e=>{
  const d=e.target.closest('[data-del]');
  if(d){const a=db.get(d.dataset.del,[]);a.splice(+d.dataset.i,1);db.set(d.dataset.del,a);renderAll();return}
  const cl=e.target.closest('[data-clear]');
  if(cl){if(cl.dataset.arm){db.set(cl.dataset.clear,[]);renderAll();cl.textContent='Borrar todo';delete cl.dataset.arm;toast('Registros borrados')}
    else{cl.dataset.arm=1;cl.textContent='¿Seguro? Toca otra vez';setTimeout(()=>{cl.textContent='Borrar todo';delete cl.dataset.arm},3000)}return}
  const cv=e.target.closest('[data-csv]');
  if(cv){const a=db.get(cv.dataset.csv,[]);if(!a.length){toast('No hay datos para copiar');return}
    const k=Object.keys(a[0]),csv=[k.join(',')].concat(a.map(x=>k.map(h=>'"'+String(x[h]??'').replace(/"/g,'""')+'"').join(','))).join('\n');
    const fb=()=>{const t=document.createElement('textarea');t.value=csv;document.body.appendChild(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}t.remove();toast(ok?'CSV copiado':'No se pudo copiar')};
    if(navigator.clipboard)navigator.clipboard.writeText(csv).then(()=>toast('CSV copiado'),fb);else fb()}
});

/* Inicio */
$('cName').value=cfg.name;$('cCap').value=cfg.cap;$('cMax').value=cfg.max;$('cPrice').value=cfg.price;
$('needleIn').value=db.get('needle',45);
medidor();renderAll();go(location.hash.slice(1));
