// Übergabe an den neuen Tag: Was liegen blieb, wird einmal gefragt. Mitnehmen stellt es auf heute, Ignorieren beendet es.
// Entscheidungen zu Terminen, Geburtstagen und Hausarbeit stehen in „rest“, damit auf dem zweiten Handy niemand noch einmal gefragt wird.
import {$,esc,D,today,now,plus,mon,diff,fmt,nah,long,dm,pl,icon} from './util.js';
import {S,all,put,patch,dev,setDev,conf} from './store.js';
import {me,named,aus,weg} from './views.js';
import {occIn,ONCE,AUTO} from './content.js';
import {show,hd} from './forms.js';
import {liste} from './haushalt.js';
import {wischbar,fliege,inFlug} from './wisch.js';
const ZURUECK=7;
export const schritt=(d,r,i)=>{const n=+r.slice(1)*i,k=r[0];return k==='d'?plus(d,n):k==='w'?plus(d,7*n):mon(d,n)};
// Räumen sich von selbst auf, sobald der Tag vorbei ist
export const vonselbst=i=>!!(i.cal||i.time&&/^(termin|wir)$/.test(i.cat));
export const naechster=(d,r,T)=>{let i=1,x=schritt(d,r,1);while(x<T&&i<4000)x=schritt(d,r,++i);return x};
const meins=w=>!named()||!w||w===me()||w==='beide';
const gefragt=k=>{const r=S.rest[k];return!!r&&(r.w!=='mit'||r.at>=today()||!k.startsWith('r_'))};

/* ---------- Was übrig ist ---------- */
export function uebrig(){const T=today(),ab=[plus(T,-ZURUECK),dev().restab||plus(T,-1)].sort().at(-1),o=[];
 for(const i of all('items')){if(!meins(i.who)||!i.date)continue;
  if(!vonselbst(i)){if(!i.done&&i.date<T)o.push({a:'aufgabe',k:`i_${i.id}_${i.date}`,id:i.id,t:i.title,d:i.date,z:i.time,n:i.note,i});continue}
  // Termine: die App hat sie schon weggeräumt, wiederkehrende stehen auf dem nächsten Mal
  let d='';if(i.repeat&&!i.done){let j=1;d=schritt(i.date,i.repeat,-1);while(d>=T&&j<400)d=schritt(i.date,i.repeat,-++j);if(i.date<T){d=i.date;for(let x=1,y;x<4000&&(y=schritt(i.date,i.repeat,x))<T;x++)d=y}if(d<(i.created||''))d=''}else if(i.au)d=i.date;
  if(d&&d<T&&d>=(i.repeat?ab:plus(T,-ZURUECK))&&!gefragt(`i_${i.id}_${d}`))o.push({a:'termin',k:`i_${i.id}_${d}`,id:i.id,t:i.title,d,z:i.time,n:i.note,i})}
 if(!weg('ges'))for(const f of all('feste')){if(AUTO.includes(f.occ))continue;const d=ONCE.includes(f.occ)?f.date:[+T.slice(0,4),+T.slice(0,4)-1].map(y=>occIn(f,y)).find(x=>x&&x<T);if(d&&d<T&&d>=ab&&!gefragt(`f_${f.id}_${d}`))o.push({a:'fest',k:`f_${f.id}_${d}`,id:f.id,t:`${f.occ}: ${f.name}`,d,z:'',n:'',f})}
 if(!weg('haushalt'))for(const r of liste(T))if(r.due<T&&!r.wa&&meins(r.wer)&&!gefragt(`r_${r.id}_${r.due}`))o.push({a:'haus',k:`r_${r.id}_${r.due}`,id:r.id,t:r.n,d:r.due,z:'',n:r.note,r});
 return o.sort((x,y)=>x.d!==y.d?x.d<y.d?1:-1:(x.z||'99')<(y.z||'99')?-1:1)}

/* ---------- Entscheiden ---------- */
const kopie=(c,i)=>S[c][i]?{...S[c][i]}:null;
const merke=(e,w)=>{const a=kopie('rest',e.k);put('rest',e.k,{w,d:e.d,at:today()});return()=>put('rest',e.k,a)};
const neuerTitel=e=>e.a==='fest'?e.f.occ==='Geburtstag'?`${e.f.name} nachträglich gratulieren`:`${e.f.occ} ${e.f.name}: nachträglich melden`:e.t;
export function mitnehmen(e,d=today()){if(e.a==='aufgabe'){const o=kopie('items',e.id);if(!o)return()=>{};const{ak,...x}=o;put('items',e.id,{...x,date:d,time:d===today()?'':o.time,mit:(+o.mit||0)+1,...(ak?{akn:1}:{})});return()=>put('items',e.id,o)}
 if(e.a==='haus'){if(d===today())return merke(e,'mit');const o=kopie('routine',e.id);patch('routine',e.id,{sp:d});const z=merke(e,'mit');return()=>{put('routine',e.id,o);z()}}
 const i='m'+e.k.replace(/\W/g,''),T=today(),b=e.i||{},a=kopie('items',i);put('items',i,{title:neuerTitel(e),cat:e.a==='fest'?'geschenk':b.cat,step:0,date:d,time:'',who:b.who||'',repeat:'',amount:0,supply:0,ref:'',note:b.note||'',...(b.kid?{kid:b.kid}:{}),created:T,done:false,mit:1});const z=merke(e,'mit');return()=>{put('items',i,a);z()}}
export const danach=e=>{const T=today();if(e.a==='haus'){const r=e.r;if(r.r==='n')return naechster(e.d,'d'+Math.max(1,+r.alle||7),T);return''}if(e.a!=='aufgabe')return'';return e.i.supply?plus(T,Math.max(1,e.i.supply-10)):e.i.repeat?naechster(e.d,e.i.repeat,T):''};
export function ignorieren(e){if(e.a==='aufgabe'){const o=kopie('items',e.id),d=danach(e);if(!o)return()=>{};put('items',e.id,d?{...o,step:0,date:d,mit:0}:{...o,done:true,doneAt:today(),by:'',ign:1});return()=>put('items',e.id,o)}
 if(e.a==='haus'){const o=kopie('routine',e.id),d=danach(e);patch('routine',e.id,{sk:d?plus(d,-Math.max(1,+o.alle||7)):e.d,sp:''});const z=merke(e,'weg');return()=>{put('routine',e.id,o);z()}}
 return merke(e,'weg')}

/* ---------- Karten ---------- */
let L=[],n0=0,Z=[],datum=false;
export const offen=()=>$('sh').open&&!!$('tw');
const leer=()=>{L=[];n0=0;Z=[];datum=false};
export function seite(){leer();L=uebrig();n0=L.length;show('rest','',`${hd(L.every(e=>e.d===plus(today(),-1))?'Von gestern übrig':'Noch übrig')}<div id="tw"></div>`);zeige()}
const wann=e=>{const n=diff(today(),e.d),z=e.z?`, ${+e.z.slice(0,2)}${e.z.slice(3)==='00'?'':':'+e.z.slice(3)} Uhr`:'';return n===1?`Gestern${z}`:`${nah(e.d,long)}${z}`};
const ART={aufgabe:'Aufgabe',termin:'Termin',fest:'Anlass',haus:'Haushalt'};
function zusatz(e){const o=[],n=diff(today(),e.d),d=danach(e);if(e.a==='termin')o.push('Hat es nicht geklappt, nimm es als Aufgabe mit.');if(e.a==='fest')o.push('Schon gemeldet? Dann kannst du es ignorieren.');if(n>1&&(e.a==='aufgabe'||e.a==='haus'))o.push(`Seit ${n} Tagen offen.`);if(e.i?.mit>1&&e.a==='aufgabe')o.push(`Schon ${e.i.mit}-mal mitgenommen.`);if(e.i?.cat==='geld'&&!d)o.push('Ignorierst du es, erinnert die App nicht mehr daran.');if(d)o.push(`Ignorierst du es, kommt es am ${fmt(d,dm)} wieder.`);return o.join(' ')}
const X=(a,l,c='btn')=>`<button type="button" class="${c}" data-a="${a}">${l}</button>`;
function zeige(){const e=L[0],b=$('tw');if(!b)return;if(!e)return schluss();const n=n0-L.length+1,z=zusatz(e);
 b.innerHTML=`<div class="bks2"><div class="bkk bkz2" id="tw_k"><span class="bkst ja" aria-hidden="true">${icon('check')}Mitnehmen</span><span class="bkst nein" aria-hidden="true">${icon('x')}Ignorieren</span><div class="sp" style="min-height:44px"><span class="soft">${ART[e.a]}, ${n} von ${n0}</span>${Z.length?X('twback','Zurück','lk'):''}</div><div class="bkp" aria-hidden="true"><i style="width:${Math.round((n-1)/n0*100)}%"></i></div>
 <h3 class="bkn">${esc(e.t)}</h3><p class="bkw">${wann(e)}</p>${e.n?`<p class="soft">${esc(e.n.length>140?e.n.slice(0,138)+'…':e.n)}</p>`:''}${z?`<p class="soft">${z}</p>`:''}</div></div>
 ${n===1?'<p class="soft bkh">Nach rechts wischen zum Mitnehmen, nach links zum Ignorieren.</p>':''}<div class="bkb">${X('twnein',`${icon('left')}Ignorieren`,'btn nein')}${X('twja',`Mitnehmen${icon('right')}`,'btn ja')}</div>
 ${datum?`<div class="two" style="grid-template-columns:minmax(0,1fr) auto;align-items:end"><label>Auf welchen Tag?<input type="date" id="tw_d" min="${today()}" value="${plus(today(),1)}"></label>${X('twtag','Verschieben','btn dk')}</div>`:''}
 <div class="bar" style="justify-content:center">${e.a==='aufgabe'||e.a==='haus'?X('twok','Schon erledigt','lk'):''}${datum?'':X('twdatum','Anderer Tag','lk')}${L.length>2?X('twalle','Alle mitnehmen','lk'):''}</div>`;
 wischbar($('tw_k'),ja=>antwort(ja))}
function weiter(e,art,z){Z.push([e,art,z]);L.shift();datum=false;zeige()}
export function antwort(ja){const e=L[0];if(!e||inFlug())return;fliege($('tw_k'),ja,()=>{if(L[0]===e)weiter(e,ja?'mit':'weg',ja?mitnehmen(e):ignorieren(e))})}
// fertig: Funktion aus der App, die wirklich abhakt und ein „Zurück“ liefert
export function erledigt(fertig){const e=L[0];if(!e||inFlug())return;fliege($('tw_k'),true,()=>{if(L[0]===e)weiter(e,'ok',fertig(e))})}
export const mitDatum=()=>{datum=true;zeige();$('tw_d')?.focus()};
export function verschieben(){const e=L[0],d=$('tw_d')?.value;if(!e||!/^\d{4}-\d\d-\d\d$/.test(d||'')||d<today())return false;weiter(e,'mit',mitnehmen(e,d));return true}
export function alle(){if(inFlug())return;for(const e of L.splice(0))Z.push([e,'mit',mitnehmen(e)]);datum=false;zeige()}
export function zurueck(){if(inFlug())return;const x=Z.pop();if(!x)return;x[2]();L.unshift(x[0]);datum=false;zeige()}
function schluss(){const z=a=>Z.filter(x=>x[1]===a).length,T=[z('mit')&&`${z('mit')} mitgenommen`,z('ok')&&`${z('ok')} erledigt`,z('weg')&&`${z('weg')} ignoriert`].filter(Boolean);
 $('tw').innerHTML=`<div class="card mint" style="margin-top:12px"><h3>${Z.length?'Der neue Tag kann kommen':'Nichts ist liegen geblieben'}</h3>${T.length?`<p>${T.join(', ')}.</p>`:''}<div class="bar"><button type="button" class="btn go" data-a="close">Fertig</button>${Z.length?X('twback','Letzten zurücknehmen','btn wh'):''}</div></div>`}

/* ---------- Von selbst und als Karte ---------- */
export function vonSelbst(){const T=today();if(!dev().restab)setDev({restab:plus(T,-1)});if(globalThis.__still||!conf().setup||aus('rest')||now().getHours()<5||dev().restam===T||$('sh').open||$('fs').open||!uebrig().length)return false;setDev({restam:T});seite();return true}
export const karte=()=>{if(aus('rest')||!conf().setup)return'';const U=uebrig(),n=U.length;if(!n)return'';const g=U.every(e=>e.d===plus(today(),-1));return`<div class="card peach" style="margin-top:14px"><h3>${g?'Von gestern':'Noch'} übrig: ${pl(n,'Sache','Sachen')}</h3><p>${esc(U.slice(0,2).map(e=>e.t).join(', '))}${n>2?` und ${n-2} mehr`:''}. Mitnehmen oder ignorieren?</p><div class="bar"><button type="button" class="btn dk" data-a="rest">Durchgehen</button></div></div>`};
