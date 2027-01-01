// Start und Aktionen
import {$,esc,today,now,plus,mon,diff,isD,fmt,dm,eur,num,nid,pl,D,week,monday,holi} from './util.js';
import {SHOP,stepsOf,PACK,EVERY,CAT,GS,REP,OCC,AUTO,ONCE,PLAN,GR,grp,shopParse,parse,nextOcc,FIRST} from './content.js';
import * as store from './store.js';
import {S,all,conf,dev,put,patch,setConf,setDev,listen,load,backed,photoPut,photoDel,photoGet} from './store.js';
import * as V from './views.js';
import {st,VIEWS,nav,pics,members,me,other,named,kid,kids,owner,refs,openThoughts,thoughts,draft,NOT,land} from './views.js';
import * as Fo from './forms.js';
import {show,close,fv} from './forms.js';
import * as Ex from './extra.js';
import {tags,TAGN,hm,daySum,laeuft} from './tag.js';
import * as Fl from './flows.js';
import * as Tb from './toolbox.js';
import * as Es from './essen.js';
import * as Kr from './krank.js';
import * as N from './nacht.js';
import * as Bk from './beikost.js';
import * as Fk from './flecken.js';
import * as Zt from './zeit.js';
import * as Sr from './start.js';
import * as Hh from './haushalt.js';
import * as Nn from './naechte.js';
import * as Sk from './schrank.js';
import * as Bu from './buch.js';
import * as Ge from './geld.js';
import * as Zu from './zuhause.js';
import * as Fe from './feier.js';
import * as Gl from './gastliste.js';
import * as Nm from './namen.js';
import * as Au from './auswahl.js';
import * as Ue from './uebergabe.js';
import * as Di from './dienst.js';
import * as Ml from './leiter.js';
import * as Rt from './rettung.js';
import * as Tw from './tagwechsel.js';
import * as Wo from './woche.js';
import * as Bi from './bildkal.js';
import * as Mg from './morgen.js';
import {fsClose} from './flows.js';
import {lock as lockUp,unlock,findGiro,give,bundle,take,noteText,noteTake,shrink,ics,url64,base,ios,alone} from './sync.js';
import {phase} from './scene.js';

/* ---------- Anzeige ---------- */
let tT,raf=0;
export function toast(t,undo,lab='Rückgängig'){const e=$('toast');e.innerHTML=`<span>${esc(t)}</span>`;if(undo){const b=document.createElement('button');b.type='button';b.textContent=lab;b.onclick=()=>{e.hidden=true;undo()};e.append(b)}e.hidden=true;($('sh').open?$('sh'):$('fs').open?$('fs'):document.body).append(e);e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,undo?7000:4000)}
const keep={};
function render(){raf=0;if(store.zu())return;Kr.umzug();const a=document.activeElement,id=a?.id&&$('view').contains(a)?a.id:'',sel=id?[a.selectionStart,a.selectionEnd]:null,v=id?a.value:'';
 for(const e of document.querySelectorAll('[data-keep]'))keep[e.dataset.keep]=e.scrollLeft;
 $('view').innerHTML=VIEWS[st.tab]();nav();$('fab').hidden=/einkauf|zweit|tools/.test(st.tab)||(st.tab==='kind'&&/krank|notfall/.test(st.sub.kind));
 for(const e of document.querySelectorAll('[data-keep]')){e.scrollLeft=keep[e.dataset.keep]||0;const o=e.querySelector('.on');if(o&&(o.offsetLeft<e.scrollLeft||o.offsetLeft+o.offsetWidth>e.scrollLeft+e.clientWidth))e.scrollLeft=o.offsetLeft-20}
 if(id&&$(id)){const e=$(id);if('value'in e&&v!=null)e.value=v;e.focus({preventScroll:true});try{sel&&e.setSelectionRange(...sel)}catch{}}
 pics($('view'));try{const n=V.entries().filter(e=>e.k==='i'&&e.date&&e.date<=today()&&(!named()||!e.who||e.who===me()||e.who==='beide')).length;if(navigator.setAppBadge&&globalThis.Notification?.permission==='granted')n?navigator.setAppBadge(n):navigator.clearAppBadge()}catch{}}
const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{render();if(N.an()&&$('fs').open)N.zeichne();if(Fl.F?.n==='denk')Fl.denk();seiteNeu()})};
// Offene Vollbildseiten zeichnen sich nach jeder Änderung neu
function seiteNeu(){if(!$('fs').open)return;const p=document.querySelector('#fsb [data-plan]')?.dataset.plan;if(!p)return;if(/^(startklar|job)$/.test(p))return Sr.neu();if(document.activeElement?.dataset?.nz)return;({haushalt:Hh.haushalt,naechte:Nn.naechte,helfer:Nn.helfer,tagebuch:Bu.tagebuch,geld:Ge.geld,zuhause:Zu.zuhause,auswahl:Au.seite,feier:Fe.feier,dienst:()=>Di.seite(),leiter:()=>Ml.seite(),woche:()=>Wo.seite()})[p]?.()}
const go=(f)=>{if(document.startViewTransition&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const v=document.startViewTransition(()=>{f();render()});for(const p of[v.ready,v.finished])p?.catch(()=>{})}else{f();render()}};

/* ---------- Erledigen ---------- */
const log=(t,c,w)=>{const id=nid();put('log',id,{t:t.slice(0,160),c,w:members().includes(w)?w:w==='beide'?'beide':named()?me():'',d:today()});st.pop=1;spark(w);return id};
// Ein Funke fliegt vom Haken zum Baum, dazu ein kurzes Tippen im Finger (iPhone ab iOS 18)
let from=null;const calm=matchMedia('(prefers-reduced-motion:reduce)');
function buzz(){try{const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.setAttribute('switch','');l.style.display='none';l.append(i);document.head.append(l);l.click();l.remove()}catch{}}
function spark(w){buzz();if(!from||calm.matches||!document.body.animate)return;const a=from,b=$('sc').getBoundingClientRect(),big=st.tab==='heute'&&b.bottom>60,e=document.createElement('i'),i=members().indexOf(w),x=big?b.left+b.width/2-Math.min(b.width,520)*.22:innerWidth/2,y=big?b.bottom-130:-20;from=null;e.className='spark';e.style.cssText=`left:${a.left+a.width/2-7}px;top:${a.top+a.height/2-7}px;background:${i<0?'#ffcb3d':['#ffcb3d','#ff7d9c','#7fd6c2','#b9a2ff'][i%4]}`;document.body.append(e);const dx=x-a.left-a.width/2,dy=y-a.top-a.height/2;e.animate([{transform:'scale(.6)',opacity:0},{transform:'scale(1.3)',opacity:1,offset:.15},{transform:`translate(${dx*.4}px,${dy*.75-30}px) scale(1.1)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(.5)`,opacity:.9}],{duration:650,easing:'cubic-bezier(.35,.1,.3,1)'}).onfinish=()=>e.remove()}
function finish(id){const o=S.items[id];if(!o)return;const T=today();if(o.done){const{ign,au,...x}=o;put('items',id,{...x,done:false,doneAt:'',by:''});return}
 const l=log(o.title,o.cat,o.who),un=()=>{put('items',id,o);put('log',l,null)};
 if(o.supply||o.repeat){let d;if(o.supply)d=plus(T,Math.max(1,o.supply-10));else{const b=o.date||T,n=+o.repeat.slice(1),k=o.repeat[0];let i=0;do{i++;d=k==='d'?plus(b,n*i):k==='w'?plus(b,7*n*i):mon(b,n*i)}while(d<=T)}put('items',id,{...o,step:0,date:d,last:T});toast('Erledigt. Nächstes Mal: '+fmt(d),un)}
 else{put('items',id,{...o,done:true,doneAt:T,by:members().includes(o.who)?o.who:named()?me():''});toast(['Erledigt','Geschafft','Weg damit','Eins weniger'][Math.random()*4|0],un)}}
const planItem=ref=>{const i=ref.lastIndexOf(':'),k=ref.slice(0,i),c=S.kinder[k];return{ref,cat:'kind',kid:k,title:`${PLAN(c.birth).find(x=>x.k===ref.slice(i+1)).t.replace(/ \(je nach.*/,'')} für ${c.name}`,who:owner('arzt'),created:today()}};
const base0={note:'',date:'',time:'',step:0,who:'',repeat:'',amount:0,supply:0,ref:''};

/* ---------- Einkauf ---------- */
function addShop(l,g){const ids=[],fr={...(S.conf.freq?.f||conf().freq)};for(const{t,q}of l){const ex=all('einkauf').find(i=>i.t.toLowerCase()===t.toLowerCase());if(ex&&!ex.done){if(q&&q!==ex.q)patch('einkauf',ex.id,{q});continue}const id=ex?ex.id:nid();if(!ex)ids.push(id);put('einkauf',id,{t,q:q||'',g:g||ex?.g||grp(t),done:false,at:Date.now()});if(!g)fr[t]=(fr[t]||0)+1}
 if(!g&&l.length)put('conf','freq',{f:Object.fromEntries(Object.entries(fr).sort((a,b)=>b[1]-a[1]).slice(0,60))});return ids}
const shareText=async(t,url,title='Familienkram')=>{try{if(navigator.share){await navigator.share(url?{title,text:t,url}:{text:t});return true}}catch(e){if(e.name==='AbortError')return false}return copy(url||t)};
const copy=t=>navigator.clipboard.writeText(t).then(()=>(toast('Kopiert'),true)).catch(()=>(toast('Kopieren ging hier nicht.'),false));

// Teilen verlangt auf dem iPhone einen frischen Tipp. Hat das Packen zu lange gedauert, fragt die App noch einmal.
async function deliver(name,data,ok,fail='Verschicken ging hier nicht.'){const end=r=>{if(r?.again)toast('Die Datei ist fertig',async()=>end(await r.again()),'Weiter');else if(r===true)ok?.();else if(r==='fail')toast(fail)};end(await give(name,data))}

/* ---------- Kalender ---------- */
const stamp=Ue.marke;
// Merkt sich am Eintrag, dass er im Kalender steht. So weiß es nach dem Abgleich auch das andere Handy
const imKal=l=>(l||[]).forEach(i=>S.items[i.id]&&S.items[i.id].ak!==stamp(i)&&patch('items',i.id,{ak:stamp(i),akn:0}));
const uebergib=id=>{const i={...S.items[id],id};if(!i.title)return;if(!Ue.weg())return Ue.wahl(id);if(Ue.kurz(i)){close();Ue.starte(id);setTimeout(()=>document.visibilityState==='visible'&&daheim(),8000)}else toCal([i])};
const daheim=()=>Ue.zurueck(p=>{draw();toast('An den Apple Kalender übergeben',()=>Ue.hilfe(p.id),'Nicht da?')});
function calList(v){const T=today(),R=refs(),l=[];if(v.x_items)l.push(...all('items').filter(i=>!i.done&&i.date>=T&&!i.cal),...V.weg('geld')?[]:Ge.termine(T),...V.weg('zuhause')?[]:Zu.termine(T));
 if(v.x_feste&&!V.weg('ges'))for(const f of all('feste')){const d=nextOcc(f);if(d>=T)l.push({id:'fest-'+f.id,title:`${f.occ}: ${f.name}`,date:d,al:'-P6DT15H',repeat:!ONCE.includes(f.occ)&&!['Ostern','Muttertag','Vatertag'].includes(f.occ)?'m12':''})}
 if(v.x_u&&!V.weg('vor'))for(const c of kids())for(const p of PLAN(c.birth))if(!R.has(c.id+':'+p.k)&&(p.tol||p.e)>=T)l.push({id:`plan-${c.id}-${p.k}`,title:`${p.t.replace(/ \(je nach.*/,'')} für ${c.name}: Termin machen`,date:p.s<T?plus(T,1):p.s,note:p.u?`Zeitraum bis ${fmt(p.e)}, spätestens ${fmt(p.tol)}`:'Zeitpunkt mit der Praxis abstimmen'});
 if(v.x_t){const d=(conf().talk??0)-D(T).getDay();l.push({id:'wochengespraech',title:'Wochengespräch, in Familienkram geführt',date:plus(T,d<0?d+7:d),time:'20:00',repeat:'w1'})}
 const x=dev().exp||{};return v.x_new?l.filter(i=>/^(plan-|wochengespr)/.test(i.id)?!x[i.id]:x[i.id]!==stamp(i)&&i.ak!==stamp(i)):l}
async function toCal(l){if(!l.length)return toast('Nichts Neues für den Kalender.');const exp={...dev().exp};l.forEach(i=>exp[i.id]=stamp(i));const d=ics(l);
 if(ios()){const u=`${base()}kalender.html#${await url64(d)}`;show('cal2','',`${Fo.hd('Ein Tipp noch')}<p>Aus einer installierten Web-App nimmt der iPhone-Kalender nichts an, aus Safari schon. Dort öffnet sich eine kleine Seite, auf der du die Termine übernimmst. Die Termine stecken im Link selbst und gehen nicht durchs Internet.</p><div class="bar" style="flex-direction:column"><a class="btn go full" data-a="caldone" href="${esc(alone()?u.replace(/^https:/,'x-safari-https:'):u)}">${l.length===1?'Termin':l.length+' Termine'} in Safari öffnen</a><button type="button" class="btn full" data-a="callink">Link kopieren, falls nichts passiert</button><button type="button" class="btn full" data-a="calfile">Als Datei verschicken</button></div>`);Fo.sheet.u=u;Fo.sheet.d=d;Fo.sheet.exp=exp;Fo.sheet.l=l;return}
 if(await give('familienkram.ics',d)===true){setDev({exp});imKal(l);close();toast('Datei öffnen, dann im Kalender hinzufügen.')}}

const saveFile=async()=>deliver(`familienkram-sicherung-${today()}.json`,dev().pw?JSON.stringify(await lockUp(await bundle(true,true),dev().pw)):await bundle(true,true),async()=>{await backed();toast('Gesichert')},'Als Datei ging es nicht. Bitte „In Notizen sichern“ nutzen.');
async function restore(f){try{const neu=!conf().setup&&$('fs').open,r=await take(typeof f==='string'?f:await f.text());close();if(r.from)Fl.done(r);else if(neu)Fl.done(r,true);else toast(r.n?`${r.n} Einträge übernommen`:'Alles schon auf dem neuesten Stand')}catch(e){if(e.j)Fo.pwAsk(e.j);else toast(e.message==='fremd'||e.name==='SyntaxError'?'Das ist keine Familienkram-Sicherung.':'Das hat nicht geklappt. Schließ die App ganz, öffne sie neu und versuch es noch einmal.')}}
const byText=()=>{const k=kid();return`Notfallkarte ${k.name}, geboren ${D(k.birth).toLocaleDateString('de-DE')}\n\n${N.karte(k)}\n\nRettungsdienst 112\nÄrztlicher Bereitschaftsdienst 116117`};
let found=[];
const curSize=Sk.groesse;
const cnt=(c,n)=>{const k=kid(),z=curSize(k),w={...k.kleid?.[z]};w[c]=Math.max(0,(+w[c]||0)+n);patch('kinder',k.id,{kleid:{...k.kleid,[z]:w}})};
const illness=()=>Kr.krank(kid().id);

/* ---------- Essensplan ---------- */
// Nach einer Änderung zeigt das offene Rezept die neue Lage, der Plan ohnehin
const epNeu=(k,id)=>{if(!Es.offenIst('rezept')||Es.aktuell().k!==k)return Es.neu();id?Es.rezept(id,k):Es.zurueck('plan')};
const epOk=(k,r,weg)=>{const b=Es.mitAngebot(k,r);if(!b)return toast('Steht im Plan',weg);toast(`Steht im Plan. Isst ${Es.kind().name} mit?`,()=>{const w=Es.setze(b,{n:r.n,r:r.id,q:'mit'});Es.neu();toast(`${Es.kind().name} isst mit. Worauf ihr achtet, steht beim Rezept.`,w)},'Ja')};

/* ---------- Aktionen ---------- */
const A={
 tab:i=>{go(()=>{st.tab=i;V.passend(i);st.more=false});scrollTo(0,0)},gosub:i=>{if(i==='einkauf:essen')return A.essen();const[t,k]=i.split(':');if($('sh').open)close();if($('fs').open)fsClose();go(()=>{st.tab=t;st.sub[t]=k;st.more=false});if(k==='frei')setTimeout(()=>$('frei')?.scrollIntoView({block:'start'}),120);else scrollTo(0,0)},close,fsclose:()=>{if(Fl.F?.n==='talk'&&Fl.F.i>=5)Fl.talkSave();if(Fl.F?.n==='setup'&&Fl.F.i>0)setConf({setup:1});fsClose();draw()},
 more:()=>{st.more=!st.more;draw()},settings:()=>Fo.setForm(),setup:()=>Fl.setup(0),setupgo:i=>Fl.setup(+i),
 setupsave:async i=>{i=+i;const g=k=>$(k)?.value.trim()||'';
  if(i===1){const a=g('f_a'),b=g('f_b');if(!a)return toast('Wie heißt du?');rename([a,b].filter(Boolean));await setDev({me:a})}
  if(i===2){const n=g('f_k'),d=g('f_g'),k=kid();if(n&&!d||d&&!n)return toast(n?'Es fehlt noch das Datum.':'Es fehlt noch der Name.');if(n&&d){const id=k?.id||nid();put('kinder',id,{...S.kinder[id],name:n,birth:d,et:d>today()?1:0});st.kid=id}}
  if(i===3){const k=kid(),M=members().slice(0,2);if(k){const ez=(k.ez||[]).filter(e=>!M.includes(e.who));for(let j=0;j<M.length;j++){const s=g('f_s'+j),e=g('f_e'+j);if(e&&s&&e<s)return toast('Das Ende liegt vor dem Beginn.');const old=(k.ez||[]).filter(x=>x.who===M[j]);if(s)ez.push({...old[0],who:M[j],start:s,end:e},...old.slice(1))}patch('kinder',k.id,{ez})}}
  if(i===4)setConf({land:g('f_l'),kk:g('f_v'),talk:+g('f_t'),setup:1});Fl.setup(i+1)},
 iam:n=>{setDev({me:n});toast(`Hallo ${n}`);fsClose();draw()},
 // Einträge
 add:()=>Fo.itemForm(''),addon:d=>Fo.itemForm('',{date:d}),tpl:t=>Fo.itemForm('',{title:t,cat:st.cat,repeat:EVERY[t]||'',who:owner(CAT[st.cat].h)}),bill:()=>Fo.itemForm('',{cat:'geld',title:'Arztrechnung',who:owner('rechnungen')}),
 openi:i=>Fo.itemForm(i),openf:i=>Fo.festForm(i),fest:()=>Fo.festForm(''),openp:i=>Fo.itemForm('',{...planItem(i),step:1}),done:finish,doneall:id=>{close();finish(id)},
 whonext:id=>{const L=['',...members(),...(members().length>1?['beide']:[])],o=S.items[id];patch('items',id,{who:L[(L.indexOf(o.who||'')+1)%L.length]})},
 stepi:id=>{const o=S.items[id],s=stepsOf(o),n=(o.step||0)+1,T=today();if(n>=s.length)return finish(id);if(o.cat==='kind')return Fo.itemForm(id,{step:1});const l=log(`${o.title}: ${s[o.step||0]}`,o.cat,o.who),d=plus(T,o.cat==='geld'?(n===1?14:28):1);put('items',id,{...o,step:n,date:d});toast(`Als Nächstes: ${s[n]}, ${fmt(d,dm)}`,()=>{put('items',id,o);put('log',l,null)})},
 stepf:id=>{const o=S.feste[id],d=nextOcc(o),s=o.cycle===d?o.step||0:0;if(s===0&&!(o.ideas||[]).some(i=>i.fav))return Fo.festForm(id);const n={...o,cycle:d,step:s+1};if(s===2){const g=(o.ideas||[]).filter(i=>i.fav).map(i=>i.t).join(', ');if(g){n.given=[...(o.given||[]),{y:d.slice(0,4),t:g}];n.ideas=o.ideas.filter(i=>!i.fav)}}const l=log(`Geschenk für ${o.name}: ${GS[s]}`,'geschenk',owner('geschenke'));put('feste',id,n);toast(s===2?'Geschenk ist fertig':'Als Nächstes: '+GS[s+1],()=>{put('feste',id,o);put('log',l,null)})},
 planadd:ref=>{const id=nid(),p=PLAN(S.kinder[ref.slice(0,ref.lastIndexOf(':'))].birth).find(x=>ref.endsWith(':'+x.k)),T=today(),d=plus(T,3);put('items',id,{...base0,...planItem(ref),date:p.s>d?p.s:d});toast('Gemerkt: Termin machen bis '+fmt(p.s>d?p.s:d,dm),()=>put('items',id,null))},
 plandone:ref=>{const e=all('items').find(i=>i.ref===ref);if(e)return finish(e.id);const id=nid(),i=planItem(ref),l=log(i.title,'kind',i.who);put('items',id,{...base0,...i,done:true,doneAt:today(),step:1,by:named()?me():''});toast('Als erledigt markiert',()=>{put('items',id,null);put('log',l,null)})},
 pastdone:k=>{const R=refs(),T=today(),ids=[];for(const p of PLAN(S.kinder[k].birth))if((p.tol||p.e)<T&&!R.has(k+':'+p.k)){const id=nid();ids.push(id);put('items',id,{...base0,...planItem(k+':'+p.k),done:true,step:1})}toast(`${ids.length} markiert`,()=>ids.forEach(i=>put('items',i,null)))},
 del:id=>{const o=S.items[id];put('items',id,null);close();toast(o.ak&&o.date>=today()&&ios()?'Gelöscht. Im Apple Kalender steht er noch':'Gelöscht',()=>put('items',id,o))},showdone:()=>{st.done=!st.done;draw()},cat:i=>{st.cat=i;draw()},who:i=>{st.who=i;draw()},
 billshare:async()=>{const l=all('items').filter(i=>!i.done&&i.cat==='geld'&&i.step===1&&i.pics?.length),F=[];for(const i of l)for(const[n,p]of i.pics.entries()){const b=await photoGet(p);if(b)F.push(new File([b],`${i.title.replace(/[^\wäöüÄÖÜß -]/g,'').trim()||'Rechnung'}${i.pics.length>1?' '+(n+1):''}.jpg`,{type:'image/jpeg'}))}if(!F.length)return toast('Keine Fotos gefunden');try{await navigator.share({files:F});toast(`${F.length} Fotos verschickt`,()=>A.billall(),'Als eingereicht markieren')}catch(e){if(e.name!=='AbortError')toast('Verschicken ging hier nicht.')}},
 tax:y=>{const l=all('items').filter(i=>i.cat==='geld'&&i.payer==='steuer'&&(i.doneAt||i.date||i.created||'').slice(0,4)===y);shareText(`Belege für die Steuer ${y}\n`+l.map(i=>`${i.doneAt?fmt(i.doneAt,{day:'2-digit',month:'2-digit'}):''} ${i.title}: ${eur(i.amount)}`).join('\n')+`\nSumme: ${eur(l.reduce((a,i)=>a+(+i.amount||0),0))}`)},
 firstoff:()=>{setDev({first:1});draw();toast('Ausgeblendet',()=>{setDev({first:0});draw()})},
 tag:x=>{const[k,c]=x.split('|'),n=nid();if(tags(c).some(t=>t.k===k&&Date.now()-t.t<6e4))return;put('tag',n,{kid:c,k,t:Date.now()});buzz();if(k==='s'){const l=laeuft(tags(c));if(l)A.stillstopp(l.id)}toast(`${TAGN[k]}, ${hm(Date.now())} Uhr`,()=>put('tag',n,null))},taglist:i=>Ex.tagList(i),tagshare:i=>{const L=tags(i),T=today(),l=[6,5,4,3,2,1,0].map(n=>[plus(T,-n),daySum(L,plus(T,-n))]).filter(x=>x[1]);shareText(`${S.kinder[i].name}, die letzten Tage\n`+l.map(([d,s])=>`${fmt(d)}: ${s}`).join('\n'))},tagdel:i=>{const o=S.tag[i],s=Fo.sheet.id,y=$('sh').scrollTop;put('tag',i,null);Ex.tagList(s);$('sh').scrollTop=y;toast('Gelöscht',()=>{put('tag',i,o);if(Fo.sheet?.kind==='tag')Ex.tagList(s)})},tagoff:()=>{setDev({notag:dev().notag?0:1});close();draw();toast(dev().notag?'Ausgeblendet. Zurück kommt sie unter Kind, Angaben bearbeiten.':'Wieder da')},

 tteil:k=>shareText('Wäsche-Guide: Zeichen vom Etikett antippen und richtig waschen. Mit Hilfe bei Flecken.',base()+'waesche/'+(k==='flecken'?'#flecken':''),'Wäsche-Guide'),
 waesche:i=>{if($('sh').open)close();Tb.oeffnen(i)},wtap:i=>{Tb.tippen(i);buzz()},wjump:g=>Tb.springen(g),wdots:()=>Tb.punkte(),wclear:()=>Tb.leeren(),wshow:()=>Tb.anleitung(),wback:()=>Tb.zurueck(),wnew:()=>Tb.oeffnen(''),wcol:k=>Tb.farbe(k),wsave:()=>{const t=Tb.merken();t&&toast(t)},wdel:i=>{const o=S.etikett[i];put('etikett',i,null);Fl.fsClose();draw();toast('Gelöscht',()=>put('etikett',i,o))},
 suche:()=>Ex.suche(),icsform:()=>Ex.icsForm(),bildform:()=>Bi.form(),bkauf:i=>Bi.oeffne(i),bkok:()=>Bi.fertig(),bkja:()=>{buzz();Bi.fliege(true)},bknein:()=>Bi.fliege(false),bkback:()=>Bi.zurueck(),bkstift:()=>Bi.stiften(),bkliste:()=>Bi.alsListe(),bkkarte:()=>Bi.alsKarte(),found:x=>{const i=x.indexOf('|'),a=x.slice(0,i),id=x.slice(i+1);if(a==='gosub')close();A[a](id)},
 schwer:()=>Ex.schwer(),hardask:()=>shareText(Ex.ask()),hardsick:()=>{close();if(!illness())A.sickstart();A.gosub('kind:krank')},hardlight:()=>{close();const g=log('Einen schweren Tag geschafft','haus');patch('log',g,{s:'schwer'});toast('Das zählt genauso. Ein Licht mehr am Baum.',()=>put('log',g,null))},
 enough:()=>{const T=today(),l=all('items').filter(i=>!i.done&&i.date&&i.date<=T&&!i.time&&!i.cal&&(!named()||!i.who||i.who===me()||i.who==='beide')),m=plus(T,now().getHours()<4?0:1);l.forEach(o=>patch('items',o.id,{date:m}));toast('Morgen ist auch ein Tag. Ruht euch aus.',()=>l.forEach(o=>put('items',o.id,o)))},
 billall:()=>{const l=all('items').filter(i=>!i.done&&i.cat==='geld'&&i.step===1);l.forEach(o=>put('items',o.id,{...o,step:2,date:plus(today(),28)}));const g=log(`${l.length} Rechnungen eingereicht`,'geld',owner('rechnungen'));toast(`${l.length} eingereicht. Prüfen am ${fmt(plus(today(),28),dm)}`,()=>{l.forEach(o=>put('items',o.id,o));put('log',g,null)})},breform:()=>Fo.breForm(),
 cal:n=>{st.cal+=+n;draw()},day:d=>{st.sel=d;draw()},
 // Vorausgedacht
 take:k=>{if(Fo.sheet?.kind==='idee')close();const t=openThoughts().find(x=>x.k===k)||thoughts(today(),plus(today(),400)).find(x=>x.k===k);if(!t)return;const T=today(),id=nid(),d=t.best&&t.best>=T?t.best:diff(t.due,T)>45?plus(T,14):t.due<T?plus(T,7):t.due,w=t.who||owner(CAT[t.cat].h||'');put('items',id,{...base0,title:t.t,cat:t.cat,date:d,note:t.w,who:members().includes(w)?w:'',ref:'v:'+k,created:T});put('voraus',k,{s:'taken'});const sh=SHOP[k.split(':')[0]],e=sh?addShop(sh.map(x=>({t:x,q:''})),'baby'):[];toast(`Eingetragen für ${fmt(d,dm)}${e.length?`, ${e.length} Sachen stehen auf der Einkaufsliste`:''}`,()=>{put('items',id,null);put('voraus',k,null);e.forEach(i=>put('einkauf',i,null))})},
 later:k=>{if(Fo.sheet?.kind==='idee')close();put('voraus',k,{s:'later',until:plus(today(),10)});toast('Kommt in zehn Tagen wieder',()=>put('voraus',k,null))},nope:k=>{if(Fo.sheet?.kind==='idee')close();put('voraus',k,{s:'no'});toast('Wird nicht mehr vorgeschlagen',()=>put('voraus',k,null))},
 // Feste
 delf:id=>{const o=S.feste[id];put('feste',id,null);close();toast('Gelöscht',()=>put('feste',id,o))},
 fav:n=>{const f=S.feste[Fo.sheet.id],l=f.ideas.map((x,i)=>i==n?{...x,fav:!x.fav}:x),d=nextOcc(f),s=f.cycle===d?f.step||0:0;put('feste',Fo.sheet.id,{...f,ideas:l,cycle:d,step:s===0&&l.some(i=>i.fav)?1:s===1&&!l.some(i=>i.fav)?0:s});Fo.drawIdeas()},
 rmidea:n=>{const id=Fo.sheet.id,f=S.feste[id];put('feste',id,{...f,ideas:f.ideas.filter((_,i)=>i!=n)});Fo.drawIdeas();toast('Idee entfernt',()=>{patch('feste',id,{ideas:f.ideas});Fo.drawIdeas()})},
 ownidea:()=>{const t=$('own').value.trim(),f=S.feste[Fo.sheet.id];if(!t)return;patch('feste',Fo.sheet.id,{ideas:[...(f.ideas||[]),{t}]});$('own').value='';Fo.drawIdeas()},
 ideas:()=>{if(!saveFest(true))return;const f=S.feste[Fo.sheet.id],l=Fo.offIdeas(f);patch('feste',Fo.sheet.id,{ideas:[...(f.ideas||[]),...l]});Fo.drawIdeas();toast(l.length?'Preise sind grob geschätzt':'Keine weiteren Vorschläge für dieses Alter')},
 // Einkauf und Essen
 shop:id=>{const i=S.einkauf[id];i&&patch('einkauf',id,{done:!i.done})},shopadd:t=>addShop([{t,q:''}]),shopedit:id=>Fo.shopForm(id),shopdel:id=>{const o=S.einkauf[id];put('einkauf',id,null);close();toast('Gelöscht',()=>put('einkauf',id,o))},
 shopclear:()=>{const l=all('einkauf').filter(i=>i.done),g=log(`Eingekauft: ${l.length} Sachen`,'haus',owner('einkauf')||me());l.forEach(i=>put('einkauf',i.id,null));toast('Einkauf fertig',()=>{l.forEach(i=>put('einkauf',i.id,i));put('log',g,null)})},shopshare:()=>shareText('Einkaufsliste:\n'+GR.flatMap(g=>all('einkauf').filter(i=>!i.done&&i.g===g[0])).map(i=>`- ${i.t}${i.q?` (${i.q})`:''}`).join('\n')),
 // Essensplan
 essen:w=>{if($('sh').open)close();Es.oeffnen(w)},espur:w=>Es.spur(w),eplan:()=>Es.zurueck('plan'),eliste:()=>Es.zurueck('liste'),erezepte:()=>Es.liste0(),efilter:f=>Es.filter(f),emehr:()=>Es.mehr(),enicht:()=>Es.nicht(),
 erezept:id=>{if($('sh').open)close();Es.rezept(id)},eopen:k=>Es.auf(k),emerk:id=>{Es.merken(id);buzz()},enie:id=>{const o=S.merk[id];put('merk',id,o?.no?null:{no:1});Es.neu();toast(o?.no?'Wird wieder vorgeschlagen':'Wird nicht mehr vorgeschlagen',()=>{put('merk',id,o||null);Es.neu()})},
 ep:n=>Es.portion(+n),estep:i=>{Es.schritt(i);buzz()},
 epick:x=>Es.waehlen(x),eslot:s=>Es.wechsel(s),eset:id=>{const k=Es.stelle(),weg=Es.setze(k,Es.ausRezept(id));close();epNeu(k,id);epOk(k,Es.rez(id),weg)},efrei:t=>{const k=Es.stelle(),weg=Es.setze(k,{n:t,r:'',z:[]});close();epNeu(k,'');toast('Steht im Plan',weg)},
 emit:m=>{const e=Es.eintrag(m),k=Es.stelle(),weg=Es.setze(k,{n:e.n,r:e.rid,q:'mit'});close();Es.neu();toast(`${e.r.b?'Worauf ihr achtet, steht beim Rezept':'Steht im Plan'}`,weg)},
 eroll:()=>{const k=Es.stelle(),id=Es.wurf(k);if(!id)return toast('Dafür gibt es gerade keinen Vorschlag.');Es.setze(k,Es.ausRezept(id));Es.nochmal();Es.neu();buzz()},
 edel:k=>{const weg=Es.raus(k);if($('sh').open)close();epNeu(k,'');toast('Rausgenommen',weg)},emove:k=>Es.schieben(k),emoveto:d=>{const k=Fo.sheet.id,weg=Es.verschiebe(k,d);close();if(Es.offenIst('rezept'))Es.zurueck('plan');else Es.neu();toast(`Verschoben auf ${d===today()?'heute':D(d).toLocaleDateString('de-DE',{weekday:'long'})}`,weg)},
 edopp:k=>{const drin=S.essen[k]?.in,weg=Es.doppelt(k);Es.neu();toast(drin?'Morgen gibt es den Rest. Die Mengen auf der Einkaufsliste bitte verdoppeln.':'Die Mengen reichen jetzt für zwei Tage',weg)},
 ewho:k=>{const L=['',...members(),...(members().length>1?['beide']:[])],e=S.essen[k];patch('essen',k,{who:L[(L.indexOf(e.who||'')+1)%L.length]});Es.neu()},
 ekocht:k=>{const e=Es.eintrag(k),o=S.essen[k];if(e.ok){put('log',e.ok,null);patch('essen',k,{ok:''});return Es.neu()}const l=log(`Gekocht: ${e.n}`,'haus',e.who);patch('essen',k,{ok:l});Es.neu();const un=()=>{put('log',l,null);put('essen',k,o);Es.neu()},neuF=e.w==='b'?Bk.pruefe(e.r?.z||e.z).neu:[];if(neuF.length)toast(`${neuF.join(', ')}: neu für ${Es.kind().name}. Ins Logbuch?`,()=>{Bk.lerne(Bk.drin(e.r?.z||e.z));Es.neu();toast('Steht im Logbuch')},'Ja');else toast('Gekocht. Das leuchtet am Baum.',un)},
 efill:i=>Es.fuellForm(i),eff:x=>Es.fuellWahl(x),eshop:()=>{if(!Es.einkaufen())toast('Alle Zutaten stehen schon auf der Liste')},eday:d=>Es.korbTag(d),ezshop:()=>Es.rezeptEinkauf(),eein:id=>Es.einplanen(id),eein2:x=>Es.einWahl(x),
 enew:k=>Es.form('',k?{n:S.essen[k]?.n||'',w:Es.eintrag(k)?.w,plan:k}:{}),eedit:id=>Es.eigene(id),ergone:id=>{const o=S.gerichte[id];put('gerichte',id,null);if($('sh').open)close();if($('fs').open)Es.zurueck(Es.aktuell().von==='liste'?'liste':'plan');toast('Gelöscht',()=>{put('gerichte',id,o);Es.neu()})},
 eteil:id=>shareText(Es.rezText(id)),esend:()=>{const t=Es.planText();t?shareText(t):toast('Noch steht nichts im Plan')},elinkneu:u=>Es.vomLink(u),elink:async()=>{let t='';try{t=await navigator.clipboard.readText()}catch{}Es.form('');if(t.trim()&&(/https?:\/\//i.test(t)||t.trim().split('\n').length>4))Es.einlesen(t)},epaste:async()=>{let t='';try{t=await navigator.clipboard.readText()}catch{}if(t.trim()&&$('r_ein')){Es.einlesen(t)||toast('Darin steckt kein Rezept')}else if($('r_ein')){$('r_ein').focus();toast('Halte das Feld gedrückt und tippe auf Einsetzen')}},
 efrost:i=>{const k=Es.stelle(),o=S.frost[i],weg=Es.setze(k,Es.frostEintrag(i));close();epNeu(k,o.r);Bk.fachNeu();toast('Steht im Plan, die Portion ist reserviert',weg)},
 // Beikost und Gefrierfach
 logbuch:()=>{if($('sh').open)close();if(!Bk.logbuch())A.kid()},kost:f=>{if(S.kost[`${Es.kind().id}:${f}`])return Bk.blatt(f);const weg=Bk.lerne([f]);buzz();Bk.logNeu();toast(`${Bk.name(f)} steht im Logbuch`,weg)},kostplan:()=>{const L=Bk.ausPlan(),weg=Bk.lerne(L);Bk.logNeu();toast(L.length===1?`${Bk.name(L[0][0])} eingetragen`:`${L.length} eingetragen`,weg)},kostweg:f=>{const weg=Bk.weg(f);close();Bk.logNeu();toast('Entfernt',weg)},
 gefrierfach:()=>{if($('sh').open)close();Bk.fach()},frostneu:i=>Bk.frostForm(i),frostrez:i=>{const r=Es.rez(i);Bk.frostForm('',{n:r.n,w:r.w,r:i,p:Math.max(1,Es.aktuell().p||r.p||1)})},frostn:x=>{const[i,n]=x.split('|'),r=Bk.mehr(i,+n);if(!r)return;buzz();Bk.fachNeu();if(r.leer)toast(`${r.n} ist aufgebraucht`,r.weg)},frostweg:i=>{const o=S.frost[i];put('frost',i,null);close();Bk.fachNeu();toast('Gelöscht',()=>{put('frost',i,o);Bk.fachNeu()})},frostplan:i=>Es.frostPlan(i),
 // Flecken
 flecken:()=>{if($('sh').open)close();Fk.offenFl()&&$('fs').open?Fk.flecken():Fk.flecken(null)},fleckw:()=>Fk.mit(Tb.auswahl()),fleck:i=>Fk.fleck(i,undefined),flteil:t=>Fk.fleck(undefined,t),
 // Zeit
 zehn:()=>Zt.zehn(),zset:x=>Zt.setz(x),znext:()=>Zt.naechste(),zpause:()=>Zt.pause(),zdur:x=>Zt.eigeneDauer(x),zok:x=>{const[k,id]=x.split('|');close();if(k==='f')return A.stepf(id);const e=S.items[id];e&&stepsOf(e)[e.step||0]?A.stepi(id):A.done(id)},
 frei:()=>Zt.form(),freim:n=>Zt.minuten(n),freija:i=>{const o=S.items[i];Zt.form({w:o.who,d:o.date,m:120,i:'i'+i})},freinein:i=>{const o=S.items[i];put('frei','i'+i,{w:o.who,d:o.date,m:0,t:''});toast('Schade. Holt sie bald nach.',()=>A.freiplan(o.who),'Neu planen')},freiplan:w=>{const n=w||me();Fo.itemForm('',{title:`Freie Zeit für ${n}`,cat:'wir',who:n,date:plus(today(),1),time:'19:30'})},freilog:()=>Zt.verlauf(),freiweg:i=>{const o=S.frei[i];put('frei',i,null);Zt.verlauf();toast('Gelöscht',()=>{put('frei',i,o);if(Fo.sheet?.kind==='freilog')Zt.verlauf()})},
 // Kind
 kid:()=>Fo.kidForm(''),openkid:i=>Fo.kidForm(i),pickkid:i=>{st.kid=i;draw()},delk:id=>{const o=S.kinder[id];put('kinder',id,null);close();toast('Gelöscht',()=>put('kinder',id,o))},
 size:i=>{st.size[kid().id]=+i;draw()},minus:c=>cnt(c,-1),plusc:c=>cnt(c,1),buy:()=>{const k=kid(),z=curSize(k),ids=addShop(Sk.fehlt(k,z).map(([n,m])=>({t:`${n} Größe ${z}`,q:m+' Stück'})),'kleid');toast(ids.length?`${ids.length} Sachen auf der Einkaufsliste`:'Steht schon auf der Liste',ids.length?()=>ids.forEach(i=>put('einkauf',i,null)):null)},
 ktakt:t=>setConf({takt:+t}),kliste:z=>{const t=Sk.wunschText(kid(),z);t?shareText(t):toast('In dieser Größe fehlt nichts')},kpack:z=>Sk.packe(kid(),z),kneu:()=>Sk.kiste(''),kiste:i=>Sk.kiste(i),kaus:i=>{const weg=Sk.auspacken(i);close();if(weg)toast('Liegt wieder im Schrank',weg)},kweg:i=>{const o=S.kiste[i];put('kiste',i,null);close();toast('Ausgetragen',()=>put('kiste',i,o))},
 // Startklar, Job
 startklar:()=>{if($('sh').open)close();Sr.startklar()},job:i=>{if($('sh').open)close();Sr.job(i==='hin')},jobwer:k=>Sr.jobWahl(k),bringhin:()=>{if($('sh').open)close();Sr.job(true)},
 schrittinfo:k=>Sr.info(k),schrittgo:x=>{const i=x.indexOf('|');close();A[x.slice(0,i)](x.slice(i+1))},schrittplan:k=>{const v=Sr.vorlage(k);close();Fo.itemForm('',v)},schrittda:k=>{Sr.zurueckholen(k);toast('Steht wieder auf der Liste')},schrittnein:k=>{const weg=Sr.unnoetig(k);close();toast('Rausgenommen',weg)},
 schritt:k=>{const i=Sr.itemZu(k);if(Fo.sheet?.kind==='schritt')close();if(i)return finish(i.id);const r=Sr.haken(k);if(!r)return;if(!r.an)return;const l=log(r.s.t,r.s.cat,members().includes(r.s.who)?r.s.who:named()?me():'');toast('Erledigt',()=>{r.weg();put('log',l,null)})},
 geboren:i=>Fo.kidForm(i,{birth:today()}),bringe:x=>{Sr.bringe(x);buzz()},bringteil:()=>shareText(Sr.bringText()),
 // Wäsche und Haushalt
 haushalt:()=>{if($('sh').open)close();Hh.haushalt()},hstart:()=>Hh.start(),hform:i=>Hh.form(i),hart:k=>Hh.art(k),htag:i=>Hh.tagW(i),hcal:()=>Hh.kalForm(),hweg:i=>{const weg=Hh.weg(i);close();toast('Gelöscht',weg)},
 hok:i=>{const r=Hh.erledigt(i);if(!r)return;if(r.zurueck)return toast('Wieder offen');const l=log(r.n,'haus',r.w),un=()=>{r.weg();put('log',l,null)};toast(r.folgt.length?`Erledigt. Direkt danach: ${r.folgt[0].n}`:'Erledigt',un)},
 // Nächte und Helfer
 naechte:()=>{if($('sh').open)close();Nn.naechte()},nmuster:()=>Nn.muster(),nfuell:k=>{const weg=Nn.fuelle(k,$('n_w').value);close();toast('Zwei Wochen sind verteilt',weg)},nwahl:x=>{Nn.wechsle(x);buzz()},nteil:()=>shareText(Nn.nText()),
 helfer:()=>{if($('sh').open)close();Nn.helfer()},bitte:i=>Nn.bitte(i),bwen:n=>Nn.wen(n),hperson:i=>Nn.person(i),hpweg:i=>{const o=S.helfer[i];put('helfer',i,null);close();toast('Gelöscht',()=>put('helfer',i,o))},
 bohne:()=>{if(!Nn.gefragt(fv()))return toast('Es fehlt noch, was und wen.');close();toast('Gemerkt. Trag ein, wenn die Antwort da ist.')},bja:i=>{const o=S.bitte[i],n=o.d?nid():'';patch('bitte',i,{s:'ja'});if(n)put('items',n,{...base0,title:`${o.h}: ${o.n}`,cat:'termin',date:o.d,time:o.z||'',created:today()});toast(n?'Schön. Steht im Kalender.':'Schön.',()=>{put('bitte',i,o);if(n)put('items',n,null)})},
 bnein:i=>{const o=S.bitte[i];patch('bitte',i,{s:'nein'});toast('Kein Problem. Wer könnte noch?',()=>put('bitte',i,o))},bweg:i=>{const o=S.bitte[i],e=all('items').find(x=>!x.done&&x.title===`${o.h}: ${o.n}`&&x.date===o.d);put('bitte',i,null);if(e)put('items',e.id,null);toast('Ausgetragen',()=>{put('bitte',i,o);if(e)put('items',e.id,e)})},hdanke:async i=>{if(await shareText(Nn.dankText(S.bitte[i])))patch('bitte',i,{dank:1})},hdankok:i=>patch('bitte',i,{dank:1}),
 anpassen:s=>{if($('sh').open)close();Au.seite(s||'alle')},anaus:k=>Au.schalte(k),gruppe:x=>Au.gruppe(x),favhoch:k=>Au.schiebe(k,-1),favtief:k=>Au.schiebe(k,1),favan:k=>{const n=Au.stern(k);buzz();if(!$('fs').open)toast(n?'Liegt auf deiner Favoriten-Seite':'Aus den Favoriten genommen',()=>Au.stern(k))},leistean:k=>Au.leisteAn(k)||toast(`Unten passen höchstens ${V.LMAX} neben „Favoriten“. Schalte erst eins aus.`),sopasst:()=>setDev({an:{...dev().an}}),alles:()=>{st.alles=!st.alles;draw()},
 // Baby-Tagebuch
 tagebuch:i=>{if($('sh').open)close();if(!Bu.tagebuch(i))toast('Das Tagebuch beginnt mit der Geburt')},futter:x=>{const i=x.indexOf('|');Bu.futterSetzen(x.slice(0,i),x.slice(i+1))},
 stillen:x=>{const i=x.indexOf('|'),a=x.slice(0,i),c=x.slice(i+1),l=laeuft(tags(c)),n=nid();if(l?.a===a)return;const t=Date.now(),alt=l&&{...l};if(l)put('tag',l.id,{kid:c,k:'e',a:l.a,t:l.t,d:Math.max(1,Math.round((t-l.t)/6e4))});put('tag',n,{kid:c,k:'e',a,t,r:1});buzz();toast(`${a==='l'?'Links':'Rechts'}, der Zähler läuft`,()=>{put('tag',n,null);if(alt)put('tag',alt.id,alt)})},
 stillstopp:i=>{const o=S.tag[i];if(!o)return;const{r,...x}=o,d=Math.max(1,Math.round((Date.now()-o.t)/6e4));put('tag',i,{...x,d});buzz();toast(`${o.a==='l'?'Links':'Rechts'}, ${d} Min.`,()=>put('tag',i,o))},
 flasche:i=>Bu.flasche(i),flml:x=>{const i=x.indexOf('|'),m=+x.slice(0,i),c=x.slice(i+1),n=nid();put('tag',n,{kid:c,k:'e',a:'f',m,t:Date.now()});close();buzz();toast(`Flasche, ${m} ml`,()=>put('tag',n,null))},windel:x=>{const i=x.indexOf('|'),o=S.tag[x.slice(i+1)];if(o){patch('tag',x.slice(i+1),{i:x.slice(0,i)});buzz()}},
 wiegen:i=>Bu.wiegen(i),wiegliste:i=>Bu.wiegListe(i),masweg:i=>{const o=S.mass[i];put('mass',i,null);close();toast('Gelöscht',()=>put('mass',i,o))},hebamme:i=>Bu.zeig(i),hebcopy:()=>copy($('ht').value),
 // Geld und Verträge
 geld:()=>{if($('sh').open)close();Ge.geld()},gmonat:m=>Ge.monatWahl(m),postneu:x=>Ge.neu(x),posten:i=>Ge.form(i),gdatum:x=>{const[f,d]=x.split('|');$(f).value=d},postweg:i=>{const o=S.posten[i];put('posten',i,null);close();toast('Gelöscht',()=>put('posten',i,o))},
 vkuend:i=>Ge.kuendigen(i),vcopy:()=>copy($('kt').value),vgek:x=>{const[i,d]=x.split('|'),o=S.posten[i];Ge.gekuendigt(i,d);close();toast(isD(d)?`Gekündigt zum ${fmt(d,dm)}`:'Als gekündigt markiert',()=>put('posten',i,o))},vdoch:i=>{Ge.dochNicht(i);close();toast('Läuft wieder')},vbleibt:i=>{const o=S.posten[i];Ge.bleibt(i);toast('Bleibt. Vor der nächsten Frist meldet sich die App wieder.',()=>put('posten',i,o))},
 // Zuhause und Auto
 // Milchleiter
 milchleiter:()=>{if($('sh').open)close();if(!Ml.seite(true))A.kid()},mlkind:i=>Ml.waehle(i),mlform:w=>Ml.setzeForm(w),mlstart:()=>{if(!Ml.beginne())toast('Erst die Zustimmung der Praxis abhaken')},mlfrage:w=>toast(Ml.frage(w)?'Steht auf der Liste für die Praxis':'Steht schon auf der Liste'),
 mlstufe:n=>Ml.stufe(+n),mlprobe:i=>Ml.probe(i),mlda:i=>Ml.daWar(i),mlgut:i=>{const u=Ml.gut(i);buzz();Ml.neu();toast('Gut vertragen',u)},mlweg:i=>{const u=Ml.loesche(i);close();Ml.neu();toast('Gelöscht',u)},mlhoch:()=>{const u=Ml.hoch();buzz();Ml.seite(true);toast('Eingetragen',u)},mlneu:()=>Ml.nochmalFrage(),mlweiter:()=>Ml.weiter(),mlanp:()=>Ml.anpassen(),mlende:()=>{const u=Ml.ende();close();Ml.neu();toast('Milchleiter gelöscht',u)},
 mlerin:()=>{const r=Ml.erinnere();toast(`Erinnerung am ${fmt(r.d,dm)}`,r.weg)},mlpraxis:()=>Ml.berichtBlatt(),mlteil:()=>shareText(Ml.bericht()),
 dienst:()=>{if($('sh').open)close();Di.oeffne()},dw:d=>{const u=Di.tippe(d);buzz();if(u)toast('Geändert',u)},dwst:w=>Di.stift(w),dwart:a=>Di.weise(a),dwmon:n=>Di.monat(n),dwp:p=>Di.person(p),dwleer:()=>{const u=Di.leeren();if(u)toast('Monat geleert',u)},dwaus:()=>Di.ausgabe(),dwpdf:()=>Di.teile('pdf',toast),dwbild:()=>Di.teile('bild',toast),dwtext:()=>shareText(Di.text()),
 feier:()=>{if($('sh').open)close();Fe.oeffne()},feierauf:i=>{if($('sh').open)close();Fe.oeffne(i)},feliste:()=>Fe.listeZeigen(),feierneu:x=>Fe.neu(x),feform:i=>Fe.form(i),fetab:t=>Fe.tab(t),fedatum:d=>{$('f_d').value=d;Fe.sync()},
 feweg:i=>{const u=Fe.loesche(i);close();Fe.feier();toast('Gelöscht',u)},fewieder:i=>{Fe.wieder(i);toast('Gäste übernommen. Tag und Uhrzeit bitte prüfen.')},feck:k=>{const f=document.querySelector('#fsb [data-ft]')&&Fe.aktuell();if(f){Fe.haken(f,k);buzz()}},fedone:x=>{const[i,k]=x.split('|');toast('Erledigt',Fe.haken(i,k))},
 feg:i=>Fe.gastForm(i),fegs:i=>{Fe.gastStatus(i);buzz()},fegz:x=>Fe.gastZahl(x),fegweg:i=>{const o=S.gast[i];put('gast',i,null);close();toast('Von der Liste genommen',()=>put('gast',i,o))},
 fees:k=>Fe.waehle('es',k),fede:k=>Fe.waehle('de',k),fespi:k=>Fe.waehle('sp',k),femotto:k=>Fe.motto(k),feeigen:k=>Fe.eigenForm(k),fegericht:k=>Fe.gericht(k),fetrotz:()=>Fe.trotzdem(),
 fekauf:()=>Fe.ueber.kauf()||toast('Such erst etwas aus'),fegkauf:k=>Fe.ueber.eins(k),fedkauf:()=>{const i=Fe.aktuell(),L=Fe.ueber.deko();if(!L.length)return toast('Such erst etwas aus');const ids=addShop(L,'rest'),alt=S.feier[i].dk;Fe.gekauft(i,'dk');toast(ids.length?`${ids.length===1?'Eine Sache steht':ids.length+' Sachen stehen'} auf der Einkaufsliste`:'Steht schon auf der Liste',ids.length?()=>{ids.forEach(x=>put('einkauf',x,null));patch('feier',i,{dk:alt||''})}:null)},
 femat:()=>{const ids=addShop(Fe.ueber.material(),'rest');toast(ids.length?`${ids.length===1?'Eine Sache steht':ids.length+' Sachen stehen'} auf der Einkaufsliste`:'Steht schon auf der Liste',ids.length?()=>ids.forEach(x=>put('einkauf',x,null)):null)},
 fetext:i=>Fe.textForm(i),fetextweg:i=>{const u=Fe.textWeg(i);close();toast('Der Vorschlag gilt wieder',u)},gl:i=>Gl.form(i),glbild:()=>Gl.teile(toast),gltext:i=>shareText(Gl.text(i)),
 feinl:async i=>{const f={...S.feier[i],id:i},ok=await shareText(Fe.einladung(f),'','Einladung');if(ok!==false&&!f.t_einl)toast('Einladung ist abgehakt',Fe.haken(i,'einl'))},feplan:i=>shareText(Fe.planText({...S.feier[i],id:i})),
 zuhause:()=>{if($('sh').open)close();Zu.zuhause()},sachneu:x=>Zu.sachNeu(x),sache:i=>Zu.form(i),sachweg:i=>{const o=S.sache[i];put('sache',i,null);close();toast('Gelöscht',()=>put('sache',i,o))},wartneu:()=>Zu.wartNeu(),wartweg:i=>Zu.wartWeg(i),kontakt:i=>Zu.kontakt(i),kontweg:i=>{const o=S.kontakt[i];put('kontakt',i,null);close();toast('Gelöscht',()=>put('kontakt',i,o))},
 zwart:x=>{const o=S.sache[x.split('|')[0]],w=o?.w[+x.split('|')[1]];if(!w)return;const weg=Zu.gewartet(x),l=log(`${o.n}: ${w.n}`,'haus');toast('Erledigt',()=>{weg();put('log',l,null)})},zspaeter:x=>toast('Kommt in einer Woche wieder',Zu.spaeter(x)),zgok:i=>{const o=S.sache[i];patch('sache',i,{gok:Zu.gewaehr(o)});toast('Gut zu wissen',()=>put('sache',i,o))},
 ztuev:i=>{const r=Zu.tuevNeu(i);toast(`Neue Plakette bis ${D(r.m+'-01').toLocaleDateString('de-DE',{month:'long',year:'numeric'})}`,r.weg)},zterm:i=>Fo.itemForm('',{title:`${S.sache[i].n}: TÜV`,cat:'termin',who:owner('auto')}),
 moment:()=>Fo.momentForm(''),openm:i=>Fo.momentForm(i),delm:id=>{const o=S.momente[id];put('momente',id,null);close();toast('Gelöscht',()=>put('momente',id,o))},mshare:id=>{close();Fl.karte(id)},card:()=>Fl.karte(),kartesend:async()=>{const b=await Fl.F.blob?.();if(b)deliver('familienkram-karte.jpg',b)},
 frage:i=>Fo.frageForm(i),fragedone:id=>{const q=S.fragen[id];q.a?patch('fragen',id,{a:''}):patch('fragen',id,{a:'Geklärt'})},delq:id=>{const o=S.fragen[id];put('fragen',id,null);close();toast('Gelöscht',()=>put('fragen',id,o))},
 sickstart:()=>Kr.beginnen(kid().id),sick:k=>Kr.form(k),gabe:i=>S.gabe[i]&&Kr.form(i),mittel:n=>Kr.nimm(n),menge:t=>Kr.menge(t),
 gabedel:i=>{const o=S.gabe[i];put('gabe',i,null);close();toast('Gelöscht',()=>put('gabe',i,o))},
 sickend:i=>{const l=all('krank').filter(x=>x.kid===i&&!x.to);l.forEach(x=>patch('krank',x.id,{to:today()}));toast('Schön, dass es besser geht',()=>l.forEach(x=>put('krank',x.id,x)))},
 sickalt:i=>Kr.alt(i),sickweg:i=>{const o=S.krank[i],l=Kr.vonFall(i);put('krank',i,null);l.forEach(e=>put('gabe',e.id,null));close();toast('Gelöscht',()=>{put('krank',i,o);l.forEach(e=>put('gabe',e.id,e))})},
 sickshare:x=>{const[a,b]=x.split('|');shareText(Kr.text(a,b))},
 nacht:i=>{if(!N.nacht(i))A.kid()},nachtauto:()=>{const an=dev().nacht?0:1;setDev({nacht:an});N.zeichne();toast(an?'Zwischen 21 und 6 Uhr öffnet sich die App ab jetzt so':'Öffnet sich nicht mehr von selbst')},
 uebergabe:()=>{if(!N.uebergabe())A.kid()},ueber:v=>N.uebergabe(!!v),uebercopy:()=>copy($('ut').value),
 kt:x=>{const[p,n]=x.split('|'),k=kid(),y=today().slice(0,4),o=k.kt?.[y]||{};patch('kinder',k.id,{kt:{...k.kt,[y]:{...o,[p]:Math.max(0,(o[p]||0)+ +n)}}})},notform:()=>Fo.notForm(),notshare:()=>shareText(byText()),
 ez:()=>kid()?Fo.ezForm(''):Fo.kidForm(''),openez:i=>Fo.ezForm(i),delez:r=>{const[a,n]=r.split(':'),k=S.kinder[a];patch('kinder',a,{ez:k.ez.filter((_,i)=>i!=n)});close();toast('Gelöscht',()=>put('kinder',a,k))},
 wo:i=>Fo.woForm(i),delw:id=>{const o=S.wo[id];put('wo',id,null);close();toast('Gelöscht',()=>put('wo',id,o))},fillt:t=>{$('t').value=t;$('o').focus()},
 girocopy:k=>{const g=Fo.sheet?.giro;if(g)copy(g[k])},picopen:id=>{const s=Fo.sheet;if(!s?.pics)return;$('fs').dataset.from='item';Fl.foto(id)},picdel:id=>{if(Fo.sheet?.pics){Fo.sheet.pics=Fo.sheet.pics.filter(p=>p!==id);Fo.drawPics()}fsClose()},picshare:async id=>{const b=await photoGet(id);if(b)deliver('rechnung.jpg',b)},
 // Zu zweit
 briefe:()=>Fo.briefe(),brief:i=>Fo.brief(+i),briefsend:()=>shareText($('bt').value),briefcopy:()=>copy($('bt').value),
 pack:id=>Fl.pack(id),packnew:n=>{const p=PACK.find(x=>x[0]===n),id=nid();if(p){put('pack',id,{n,l:p[1].split('|').map(t=>({t,ok:false}))});Fl.pack(id)}else show('packname','',`${Fo.hd('Neue Liste')}<label>Name<input id="t" required maxlength="60" placeholder="Zoo, Skiurlaub, Umzug"></label><div class="bar"><button class="btn go">Anlegen</button></div>`)},
 packtick:j=>{const p=S.pack[Fl.F.id];patch('pack',Fl.F.id,{l:p.l.map((i,k)=>k==j?{...i,ok:!i.ok}:i)});Fl.pack(Fl.F.id)},packdel:j=>{const id=Fl.F.id,l=S.pack[id].l;patch('pack',id,{l:l.filter((_,k)=>k!=j)});Fl.pack(id);toast('Entfernt',()=>{patch('pack',id,{l});Fl.F?.n==='pack'&&Fl.pack(id)})},
 packreset:()=>{const id=Fl.F.id;patch('pack',id,{l:S.pack[id].l.map(i=>({...i,ok:false}))});Fl.pack(id)},packgone:()=>{const id=Fl.F.id,o=S.pack[id];put('pack',id,null);fsClose();toast('Gelöscht',()=>put('pack',id,o))},
 badge:async()=>{const p=await Notification.requestPermission();toast(p==='granted'?'Die Zahl zeigt, was bei dir heute offen ist':'Ohne Erlaubnis geht das nicht');draw()},
 denk:()=>Fl.denk(),idee:k=>{const t=thoughts(today(),plus(today(),400)).find(x=>x.k===k);if(t)show('idee',k,`${Fo.hd('Vorausgedacht')}<div class="stack">${V.thinkCard(t)}</div><p class="soft">${t.from>today()?`Wird ab ${fmt(t.from,dm)} wichtig, bis ${fmt(t.due,dm).replace(/\.$/,'')}.`:`Am besten bis ${fmt(t.due,dm).replace(/\.$/,'')}.`}</p>`)},
 hut:()=>Fl.hut(),setHut2:x=>{const[k,w]=x.split('|');put('hut',k,{w});toast('Hut verteilt',()=>put('hut',k,null))},setHut:x=>{const[k,w]=x.split('|');S.hut[k]?.w===w?put('hut',k,null):put('hut',k,{w});Fl.hut()},wald:()=>Fl.wald(),waldsel:w=>Fl.wald(w),dellog:id=>{const o=S.log[id];put('log',id,null);Fl.wald();toast('Entfernt',()=>{put('log',id,o);Fl.F?.n==='wald'&&Fl.wald()})},
 extra:()=>show('extra','',`${Fo.hd('Schon erledigt')}<label>Was hast du gemacht?<input id="t" required maxlength="120" placeholder="Drei Stunden getragen, bis er schlief"></label><label>Wer<select id="w">${Fo.opt([...members().map(m=>[m,m]),['beide','Beide zusammen']],me())}</select></label><div class="bar"><button class="btn go">Eintragen</button></div>`),
 talk:()=>Fl.talk(0),talkgo:i=>{Fl.talk(+i);if(+i===5)Fl.talkSave()},mood:x=>{const[m,v]=x.split('|');Fl.F.mood[m]=+v;Fl.talk()},thank:id=>{const l=S.log[id],i=Fl.F.th.findIndex(t=>t.id===id);if(i>=0)Fl.F.th.splice(i,1);else{const to=members().includes(l.w)?l.w:other(),from=members().slice(0,2).find(m=>m!==to)||me();Fl.F.th.push({id,to,from,t:l.t})}const y=$('fs').scrollTop;Fl.talk();$('fs').scrollTop=y},
 talkwho:x=>{const[id,m]=x.split('|'),y=$('fs').scrollTop;patch('items',id,{who:S.items[id].who===m?'':m});Fl.talk();$('fs').scrollTop=y},talkdrop:x=>{const[id,w]=x.split('|'),o=S.items[id],y=$('fs').scrollTop;w==='weg'?put('items',id,null):patch('items',id,{date:plus(today(),+w)});Fl.talk();$('fs').scrollTop=y;toast(w==='weg'?'Weg':'Verschoben',()=>{put('items',id,o);Fl.F?.n==='talk'&&Fl.talk()})},
 free:x=>{const[k,f,v]=x.split('|'),o=Fl.F.free[k]??={},y=$('fs').scrollTop;if(o[f]===v)delete o[f];else o[f]=v;if(f==='d'&&o.d&&!o.z)o.z='19:30';Fl.talk();$('fs').scrollTop=y},seen:i=>setDev({seen:[...(dev().seen||[]),...i.split(' ')].slice(-200)}),
 syncopen:()=>{if($('sh').open)close();Fl.abgleich()},syncshow:()=>Fl.abgleich('show'),synclink:()=>Fl.abgleich('link'),syncscan:()=>Fl.abgleich('scan'),syncfile:async()=>{const j=JSON.parse(await bundle(true));j.from=me();deliver('familienkram-abgleich.json',JSON.stringify(j),()=>toast('Jetzt auf dem anderen Handy öffnen'))},
 // Daten
 dump:()=>Fo.dumpForm(),sort:()=>{found=$('dump').value.split(/\n|;|,(?=\s)/).map(x=>x.trim()).filter(Boolean).slice(0,60).map(x=>{const p=parse(x);if(!p.date&&/kaufen|besorgen/i.test(x)&&p.cat!=='medi')return{shop:1,title:p.title.replace(/\s*(ein)?(kaufen|besorgen)\s*/ig,' ').trim()};if(/geburtstag|hochzeitstag/i.test(x)&&p.date)return{fest:1,name:p.title.replace(/\b(hat|am|geburtstag|hochzeitstag|von)\b/ig,'').replace(/\s+/g,' ').trim(),occ:/hochzeit/i.test(x)?'Hochzeitstag':'Geburtstag',date:p.date};return{...p,cat:p.cat||'haus'}}).filter(x=>x.title||x.name);
  $('found').innerHTML=found.length?`<h3 style="margin-top:20px">${found.length} gefunden</h3>${found.map((f,n)=>`<label class="ck"><input type="checkbox" id="c${n}" checked><span><b>${esc(f.fest?`${f.occ}: ${f.name}`:f.title)}</b><br><span class="soft">${f.shop?'Einkaufsliste':f.fest?'Geschenke':CAT[f.cat].n}${f.date?' · '+fmt(f.date):''}${f.time?', '+esc(f.time)+' Uhr':''}${f.repeat?', '+REP[f.repeat].toLowerCase():''}</span></span></label>`).join('')}<div class="bar"><button type="button" class="btn go" data-a="takeall">Übernehmen</button></div>`:'<p>Nichts gefunden.</p>'},
 takeall:()=>{let n=0;found.forEach((f,i)=>{if(!$('c'+i).checked)return;n++;if(f.shop)addShop(shopParse(f.title));else if(f.fest)put('feste',nid(),{name:f.name,occ:f.occ,date:f.date,noyear:true,ideas:[]});else put('items',nid(),{...base0,...f,date:f.date||(f.time||f.repeat?today():''),who:owner(CAT[f.cat].h),step:f.cat==='geld'&&/einreich/i.test(f.title)?1:f.cat==='medi'&&/abhol/i.test(f.title)?2:f.cat==='kind'&&f.date?1:0,created:today()})});close();toast(`${n} Sachen aus dem Kopf`)},
 calform:()=>Fo.calForm(()=>{const n=calList(fv()).length;return n===1?'1 Eintrag':n+' Einträge'}),calsave:()=>toCal(calList(fv())),ics:id=>ios()&&Ue.weg()!=='n'?uebergib(id):toCal([{...S.items[id],id}]),caldone:()=>{setDev({exp:Fo.sheet.exp});imKal(Fo.sheet.l)},callink:()=>{setDev({exp:Fo.sheet.exp});imKal(Fo.sheet.l);copy(Fo.sheet.u)},calfile:()=>{const s=Fo.sheet;deliver('familienkram.ics',s.d,()=>{setDev({exp:s.exp});imKal(s.l)})},
 // Woche auf einen Blick
 wochenblick:()=>{if($('sh').open)close();Wo.seite()},woblatt:n=>Wo.blaettern(n),wospring:d=>Wo.springe(d),woteil:()=>shareText(Wo.text()),
 // Übergabe an den neuen Tag
 rest:()=>Tw.seite(),twja:()=>{buzz();Tw.antwort(true)},twnein:()=>Tw.antwort(false),twback:()=>Tw.zurueck(),twalle:()=>Tw.alle(),twdatum:()=>Tw.mitDatum(),twtag:()=>{if(!Tw.verschieben())toast('Bitte einen Tag ab heute wählen')},
 twok:()=>Tw.erledigt(e=>{if(e.a==='haus'){const r=Hh.erledigt(e.id);return r.weg}const o={...S.items[e.id]},v=new Set(all('log').map(l=>l.id));finish(e.id);$('toast').hidden=true;const l=all('log').find(x=>!v.has(x.id));return()=>{put('items',e.id,o);if(l)put('log',l.id,null)}}),
 // Daten zurückholen
 rettung:()=>{if($('sh').open)close();Rt.seite()},neuladen:()=>location.reload(),rtext:async()=>{const t=$('rt_t').value;if(!t.trim())return toast('Erst den Text einfügen');try{const r=await Rt.lies(t);if(r.from)Fl.done(r);else Fl.done(r,true)}catch(e){if(e.j)Fo.pwAsk(e.j);else toast('Der Text ist unvollständig. Bitte alles kopieren.')}},rtplan:async()=>shareText(await Rt.planText()),
 mg:()=>Mg.seite(),mgan:async()=>{const k=document.querySelector('#sh [data-a=mgan]');if(k)k.disabled=true;Mg.melde('Einen Moment, bitte die App offen lassen.');let r;try{r=await Mg.einrichten(x=>Mg.melde(`Weckdatei wird vorbereitet: ${Math.round(x*100)} %`))}catch(e){r='fehler';console.warn(e)}if(r==='ok')return Mg.seite();if(k)k.disabled=false;Mg.melde(r==='nein'?'Mitteilungen sind nicht erlaubt. Du kannst sie in den iPhone-Einstellungen unter Mitteilungen, Familienkram einschalten.':'Das hat nicht geklappt. Bist du mit dem Internet verbunden? Dann probier es noch einmal.')},
 mgdatei:async()=>{const r=await Mg.sichern();if(r==='ok')toast('Weckdatei übergeben')},mgprobe:async()=>{try{await Mg.probe();toast('Die Mitteilung kommt gleich')}catch{toast('Das hat nicht geklappt')}},mgaus:async()=>{await Mg.ausschalten();close();toast('Ausgeschaltet. Lösch noch die Automation in Kurzbefehle.')},
 akwahl:()=>Ue.wahl(),akw:k=>{const id=Fo.sheet?.id;setDev({kw:k});if(!id||!S.items[id]){close();draw();return toast('Gemerkt')}if(k==='n'){patch('items',id,{akn:1});close();return toast('Gespeichert. Ändern kannst du das in den Einstellungen.')}uebergib(id)},akgo:uebergib,aksafari:id=>toCal([{...S.items[id],id}]),aknicht:id=>{patch('items',id,{ak:''});close();toast('Gemerkt')},akliste:()=>Ue.liste(),akalle:()=>toCal(Ue.offen()),aklass:()=>{const l=Ue.offen(),o=l.map(i=>[i.id,S.items[i.id]]);imKal(l);close();toast('Liste geleert',()=>o.forEach(([i,x])=>put('items',i,x)))},
 backup:saveFile,notebackup:async()=>{if(await shareText(await noteText())){backed();toast('Gesichert')}},notepaste:async()=>{try{const r=await noteTake($('fm').querySelector('[data-note]').value);close();toast(`${r.n} Einträge übernommen`)}catch(e){if(e.j)Fo.pwAsk(e.j);else toast('Der Text ist unvollständig. Bitte die ganze Notiz kopieren.')}},pwform:()=>Fo.pwForm(),pwdel:()=>{setDev({pw:''});close();toast('Neue Sicherungen sind ohne Kennwort')},
 snap:async k=>{const n=await store.snapBack(k);if($('sh').open)close();else fsClose();toast(n?`Stand vom ${fmt(k.slice(0,10),dm)} ist zurück`:'Das ist schon der aktuelle Stand')},appshare:()=>shareText('Familienkram denkt mit: Termine, Einkauf, Kind und faire Aufteilung. Alle Daten bleiben auf deinem Handy.',base()),
 wipe:async()=>{const e=$('wipe');if(!e.dataset.sure){e.dataset.sure=1;e.textContent='Wirklich alles löschen? Noch einmal tippen';return}await Mg.ausschalten();await store.wipe();close();st.kid='';toast('Alle Daten sind gelöscht')}
};
function rename(n){const old=members();if(JSON.stringify(old)===JSON.stringify(n))return;const M=Object.fromEntries(old.map((o,i)=>[o,n[i]||'']).filter(([a,b])=>a!==b)),r=w=>w in M?M[w]:w;setConf({members:n});
 for(const c of['bring','nacht'])for(const d of all(c)){const n={};for(const f of['a','b','h','k'])if(d[f]in M)n[f]=r(d[f]);if(Object.keys(n).length)patch(c,d.id,n)}for(const d of all('posten'))if(d.w in M)patch('posten',d.id,{w:r(d.w)});for(const d of all('routine')){const n={};for(const f of['w','lw','vw'])if(d[f]in M)n[f]=r(d[f]);if(Object.keys(n).length)patch('routine',d.id,n)}
 for(const c of['items','hut','log','gabe','frei'])for(const d of all(c)){const k=c==='items'?'who':'w';if(d[k]in M){const v=r(d[k]);v||c!=='hut'?patch(c,d.id,{[k]:v}):put(c,d.id,null)}}for(const k of all('kinder')){const ez=(k.ez||[]).map(e=>({...e,who:r(e.who)||e.who}));if(JSON.stringify(ez)!==JSON.stringify(k.ez||[]))patch('kinder',k.id,{ez})}if(dev().me in M)setDev({me:r(dev().me)||n[0]});
 for(const[c,f]of[['items','by'],['essen','who'],['schritt','w'],['dienst','p']])for(const d of all(c))if(d[f]in M)patch(c,d.id,{[f]:r(d[f])});for(const[a,b]of Object.entries(M))if(b)Nm.person(a,b)}
function saveFest(keep){const v=fv(),s=Fo.sheet,id=s.id||nid(),o=S.feste[s.id]||{};if(!v.name.trim())return false;if(!AUTO.includes(v.occ)&&!v.date){toast('Bitte noch ein Datum wählen.');return false}put('feste',id,{...o,name:v.name.trim(),occ:v.occ,date:AUTO.includes(v.occ)?'':v.date,noyear:v.noyear,rel:v.rel,budget:num(v.budget)||'',likes:v.likes});if(!keep){if(!s.id){Fo.festForm(id);toast('Gespeichert. Jetzt Ideen sammeln.')}else close()}return true}

$('fm').addEventListener('submit',async e=>{e.preventDefault();const v=fv(),s=Fo.sheet;if(!s)return;const{id,kind}=s;
 if(kind==='suche'){document.activeElement.blur();return}
 if(kind==='bildkal'){if(document.activeElement?.matches('#bkt,#bkd,#bkz,#bke')||Bi.istKarte())return Bi.fertig();const l=Object.entries(Bi.eintraege(v.bk_w||'')).filter(([i])=>!S.items[i]);l.forEach(([i,o])=>put('items',i,o));close();return toast(l.length?`${pl(l.length,'Termin','Termine')} übernommen`:'Alle standen schon in der App',l.length?()=>l.forEach(([i])=>put('items',i,null)):null)}
 if(kind==='einlesen'){const l=Object.entries(Ex.icsItems(v)),neu=l.filter(([i])=>!S.items[i]);l.forEach(([i,o])=>{if(!S.items[i]?.done)put('items',i,{...o,...(S.items[i]?.who?{who:S.items[i].who}:{})})});close();toast(l.length?l.length===1?'Ein Termin übernommen':`${l.length} Termine übernommen`:'Nichts ausgewählt',neu.length?()=>neu.forEach(([i])=>put('items',i,null)):null);return}
 if(kind==='tag'){const[h,m]=v.tz.split(':'),x=new Date();x.setHours(+h,+m,0,0);if(+x>Date.now()+6e4)x.setDate(x.getDate()-1);put('tag',nid(),{kid:id,k:v.tk,t:+x,...Bu.nachWerte(v)});Ex.tagList(id);toast('Eingetragen');return}
 if(kind==='pw'){setDev({pw:v.pw.trim()});close();toast('Neue Sicherungen sind geschützt',saveFile,'Jetzt sichern');return}
 if(kind==='pwask'){let t;try{t=await unlock(s.j,v.pw)}catch{return toast('Das Kennwort passt nicht.')}await restore(t);return}
 if(kind==='schwer'){const ids=Ex.hard().soft.map(x=>x.id),l=all('items').filter(i=>ids.includes(i.id)),d=v.ziel;close();if(!l.length||!isD(d))return;l.forEach(o=>patch('items',o.id,{date:d}));toast(`Verschoben auf ${D(d).toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'})}. Heute reicht, was bleibt.`,()=>l.forEach(o=>put('items',o.id,o)));return}
 if(kind==='item'){let t=v.title.trim();const p=id?{}:parse(t);if(!id){const n=members().find(m=>new RegExp('^@?'+m.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*[:,]','i').test(t));if(n){v.who=n;t=t.replace(/^@?[^:,]+[:,]\s*/,'');if(p.title)p.title=p.title.replace(/^@?[^:,]+[:,]\s*/,'')}}if(!id&&(p.date||p.time||p.amount||p.repeat)&&p.title)t=p.title;if(!t)return;const o=S.items[id]||{created:today()},c=v.cat,n=id||nid();put('items',n,{...o,title:t,cat:c,date:v.date||(v.time||v.repeat?today():''),time:v.time,step:CAT[c].s.length?+v.step||0:0,who:v.who,repeat:v.repeat,amount:c==='geld'||c==='kleid'?num(v.amount):0,payer:c==='geld'?v.payer:'',supply:c==='medi'?+v.supply||0:0,note:v.note,ref:v.ref,pics:s.pics||[],giro:c==='geld'?s.giro:undefined});close();if(Fl.F?.n==='talk')Fl.talk();
  const x={...S.items[n],id:n};if(Ue.an()&&Ue.istTermin(x)&&v.ak!=null){if(!v.ak){patch('items',n,{akn:1});return toast('Gespeichert')}if(!Ue.drin(x))return x.ak?Ue.geaendert(n):uebergib(n)}
  if(Ue.an()&&(v.ak==null&&Ue.istTermin(x)&&x.ak&&!Ue.drin(x)))return Ue.geaendert(n);
  Ue.an()&&(Ue.drin(x)||!Ue.istTermin(x))?toast('Gespeichert'):S.items[n].date?toast('Gespeichert',()=>A.ics(n),'In den Kalender'):toast('Gespeichert')}
 if(kind==='shop'){const o=S.einkauf[id];if(o)patch('einkauf',id,{t:v.s_t.trim()||o.t,q:v.s_q.trim(),g:v.s_g});close()}
 if(kind==='fest')saveFest();
 if(kind==='kid'){const i=id||nid();st.kid=i;const war=S.kinder[id],da=war?.et&&v.birth<=today();put('kinder',i,{...war,name:v.name.trim(),birth:v.birth,et:v.birth>today()?1:0});close();Nm.angleichen();const L=Nm.eigene(war?.name,v.name.trim());if(L.length&&!da)toast(`„${war.name}“ steht noch in ${L.length===1?'einem eigenen Eintrag':L.length+' eigenen Einträgen'}`,()=>toast('Geändert',Nm.aendern(L)),'Auch ändern');if(da){toast(`Herzlichen Glückwunsch zu ${v.name.trim()}!`,()=>A.startklar(),'Was jetzt dran ist')}if(!$('fs').open)A.tab('kind')}
 if(kind==='ez'){if(v.end&&v.end<v.start)return toast('Das Ende liegt vor dem Beginn.');const[a,n]=id?id.split(':'):[v.ezkid||kid().id,''],k=S.kinder[a],l=[...(k.ez||[])];l[n===''?l.length:+n]={who:v.ezwho,start:v.start,end:v.end};patch('kinder',a,{ez:l});close();toast('Gespeichert. Die Fristen kommen von selbst.')}
 if(kind==='moment'){const n=id||nid();put('momente',n,{...S.momente[id],t:v.t.trim(),first:v.first,d:isD(v.d)?v.d:today(),kid:v.mkid??S.momente[id]?.kid??kid()?.id??'',pic:s.pic||''});close();toast('Festgehalten',()=>Fl.karte(n),'Als Karte')}
 if(kind==='frage'){put('fragen',id||nid(),{...S.fragen[id],t:v.t.trim(),a:v.a?.trim()||'',kid:S.fragen[id]?.kid||kid().id});close();toast('Steht auf der Liste für die Praxis')}
 if(kind==='gabe'){const k=Fo.sheet,r=Kr.speichere(v,named()?me():'');if(r.f)return toast(r.f);if(Fo.sheet!==k||!r.d)return;close();const K={...S.kinder[r.kid],id:r.kid},t=`${r.d.k==='temp'?r.d.v+' °C':r.d.k==='med'?r.d.v:'Notiz'}, ${hm(r.d.t)} Uhr`;if(!id&&r.d.k==='temp'&&Kr.rat(K)){Kr.ratBlatt(K);return toast(t,r.weg)}toast(id?'Gespeichert':t,r.weg)}
 if(kind==='uebergabe'){if(await shareText($('ut').value.trim()))close()}
 if(kind==='not'){patch('kinder',id,{not:Object.fromEntries(NOT.map(([k])=>[k,(v['n_'+k]||'').trim()]))});close();toast('Gespeichert')}
 if(kind==='wo'){put('wo',id||nid(),{t:v.t.trim(),o:v.o.trim()});close()}
 if(kind==='epick'){const q=v.eq.trim();if(!q)return;const w=document.querySelectorAll('#el [data-a="eset"]'),g=[...w].find(b=>b.querySelector('b').textContent.toLowerCase()===q.toLowerCase());g?A.eset(g.dataset.id):A.efrei(q)}
 if(kind==='erez'){const i=Es.speichere(v,id),auf=$('fs').open;if(!i)return;close();if(auf&&Es.offenIst('rezept')&&Es.aktuell().id===id)Es.neu();else Es.rezept(i);toast(id?'Gespeichert':'Gemerkt')}
 if(kind==='eshop'){const r=Es.aufListe(),fi=Fo.sheet?.feier;close();if(fi)Fe.gekauft(fi,'ek');Es.neu();toast(`${r.n===1?'Eine Sache steht':r.n+' Sachen stehen'} auf der Einkaufsliste`,()=>A.gosub('einkauf:liste'),'Ansehen')}
 if(kind==='efill'){const r=Es.fuelle();close();Es.neu();toast(`${r.n===1?'Ein Vorschlag':r.n+' Vorschläge'} eingetragen`,r.weg)}
 if(kind==='bissen'){const r=Ml.speichere(id,v);close();Ml.neu();if(r.f)$('fs').scrollTop=0;return toast(r.f==='stop'?'Milchleiter angehalten. Bitte die Praxis anrufen.':r.f==='zurueck'?`Stufe ${r.s} macht Pause`:r.w?'Gespeichert':'Gespeichert. Trag später ein, wie es war.',r.zurueck)}
 if(kind==='mlweiter'||kind==='mlneu'){const u=kind==='mlneu'?Ml.nochmal():Ml.weiterMit(v);close();Ml.seite(true);return toast('Weiter geht es',u)}
 if(kind==='mlanp'){const u=Ml.anpassenSpeichern(v);close();Ml.neu();return toast('Gespeichert',u)}
 if(kind==='kost'){Bk.speichere(id,v);close();Bk.logNeu();if(v.ko_r==='nein')return toast('Gerichte damit schlägt der Plan nicht mehr vor');toast('Gespeichert')}
 if(kind==='frost'){const i=Bk.frostSpeichere(id,v);if(!i)return;close();Bk.fachNeu();toast(id?'Gespeichert':'Liegt im Gefrierfach',id||Bk.fachOffen()?null:()=>A.gefrierfach(),'Ansehen')}
 if(kind==='frei'){const n=id||nid(),o=S.frei[n];put('frei',n,{w:v.fw,d:isD(v.fd)?v.fd:today(),m:+v.fm_m||60,t:v.ft.trim()});close();toast('Schön. Das zählt.',()=>put('frei',n,o||null))}
 if(kind==='eein'&&Es.stand()?.fr){const k=Es.stelle(),i=Es.stand().fr,weg=Es.setze(k,Es.frostEintrag(i));close();Bk.fachNeu();return toast('Steht im Plan, die Portion ist reserviert',()=>{weg();Bk.fachNeu()})}
 if(kind==='eein'){const k=Es.stelle(),r=Es.rez(id),weg=Es.setze(k,Es.ausRezept(id,Es.aktuell().id===id?Es.aktuell().p:0));close();epOk(k,r,weg)}
 if(kind==='hstart'){const ids=Hh.starte(v);if(!ids.length)return toast('Nichts ausgewählt');close();if(!$('fs').open)Hh.haushalt();toast(`${ids.length===1?'Eine Arbeit':ids.length+' Arbeiten'} eingetragen`,()=>ids.forEach(i=>put('routine',i,null)))}
 if(kind==='hform'){const r=Hh.speichere(id,v);if(r.f)return toast(r.f);close();toast('Gespeichert')}
 if(kind==='hcal'){const l=Hh.kalender(v.h_z);close();toCal(l)}
 if(kind==='hperson'){Nn.personSpeichern(id,v);close()}
 if(kind==='bitte'){if(!v.b_n.trim()||!v.b_h.trim())return;if(await shareText(v.b_t.trim())){Nn.gefragt(v);close();toast('Gemerkt. Trag ein, wenn die Antwort da ist.')}}
 if(kind==='kpack'){const weg=Sk.raeume(kid(),id,v);close();toast(v.k_s==='weg'?'Platz im Schrank':'Steht unten bei den Kisten',weg)}
 if(kind==='kiste'){if(!Sk.kisteSpeichern(id,v))return;close();toast('Gespeichert')}
 if(kind==='wiegen'){const r=Bu.wiegSpeichern(id,v);if(r.f)return toast(r.f);close();toast(Bu.kg(r.g)+' eingetragen')}
 if(kind==='flasche'){const m=Math.round(+v.fl_m);if(!(m>0&&m<=500))return toast('Wie viele ml waren es?');A.flml(`${m}|${id}`)}
 if(kind==='hebamme'){if(await shareText($('ht').value.trim()))close()}
 if(kind==='posten'){const r=Ge.speichere(id,v);if(r.f)return toast(r.f);close();toast('Gespeichert')}
 if(kind==='vkuend')shareText($('kt').value.trim());
 if(kind==='sache'){if(!Zu.speichere(id,v))return;close();toast('Gespeichert')}
 if(kind==='feier'){if(!Fe.speichere(id,v))return;close();Fe.feier();const t='fe'+Fe.aktuell(),x=S.items[t];if(x&&Ue.an()&&Ue.weg()&&Ue.istTermin(x)&&!Ue.drin({...x,id:t}))toast(x.ak?'Gespeichert. Im Apple Kalender steht noch der alte Termin':'Gespeichert',()=>x.ak?Ue.geaendert(t):uebergib(t),x.ak?'Ansehen':'In den Kalender')}
 if(kind==='einl'){Fe.textSpeichern(id,v);close();toast('Gespeichert')}
 if(kind==='gast'){Fe.gastSpeichern(id,v);close()}
 if(kind==='feeigen'){Fe.eigenes(id,v.e_t);close()}
 if(kind==='kontakt'){Zu.kontaktSpeichern(id,v);close()}
 if(kind==='bre'){setConf({sb:num(v.sb),bre:num(v.bre)});close()}
 if(kind==='packname'){const n=nid();put('pack',n,{n:v.t.trim(),l:[]});close();Fl.pack(n)}
 if(kind==='extra'){log(v.t.trim(),'haus',v.w);close();if(Fl.F?.n==='wald')Fl.wald(monday(today()))}
 if(kind==='set'){const m=v.mem.split(',').map(x=>x.trim()).filter(Boolean).slice(0,6);if(m.length)rename(m);setConf({land:v.land,kk:v.kk,talk:+v.talk});setDev({me:m.includes(v.me)?v.me:m[0]});close();toast('Gespeichert')}});
$('fm').addEventListener('input',e=>{const t=e.target;if(t.id==='sq')$('sr').innerHTML=Ex.results(t.value);else if(t.id==='eq')Es.tippen(t.value);else if(Fo.sheet?.kind==='gabe')Kr.tipp();else if(Fo.sheet?.kind==='bitte')Nn.tippe(e);else if(Fo.sheet?.kind==='feier')Fe.sync();else if(t.dataset.wn!=null)Zu.wartWert(t);else if(t.id==='r_w')Es.form2();else if(t.id==='r_ein'){const p=e.inputType==='insertFromPaste';if(p&&/^\s*https?:\/\/\S+\s*$/.test(t.value)||t.value.trim().length>24&&(p||/\n.*\n/s.test(t.value)))Es.einlesen(t.value)}else Fo.live(e)});
document.addEventListener('change',async e=>{const t=e.target,f=t.files;if(Fo.sheet?.kind==='bildkal'&&Bi.haken(t))return;if(t.dataset.ez!=null)return Es.korbHaken(t.dataset.ez,t.checked);if(t.dataset.bz)return Sr.bringZeit(t.dataset.bz,t.value);if(t.dataset.nz)return Nn.nZeit(t.dataset.nz,t.value);if(t.id==='h_r')Hh.sync();if(t.id==='an_p'){setDev({phase:t.value});st.alles=false;return}if(t.id==='g_v')Ge.sync();if(t.id==='s_a')Zu.sync();if(t.id==='tk'||t.id==='ta')Bu.nachSync();if(t.dataset.wm!=null)Zu.wartWert(t);if(Fo.sheet?.kind==='bitte')Nn.tippe(e);if(t.id==='r_ein'&&t.value.trim())return void Es.einlesen(t.value);if(t.dataset.tt){const o=S.tag[t.dataset.tt];if(o&&/^\d\d:\d\d/.test(t.value)){const x=new Date(o.t);x.setHours(+t.value.slice(0,2),+t.value.slice(3,5),0,0);patch('tag',t.dataset.tt,{t:+x})}return}if(!f?.length)return;
 if('imp'in t.dataset)restore(f[0]);
 if('bk'in t.dataset){const l=[...f];t.value='';if(l.length)Bi.bilder(l);return}
 if('ics'in t.dataset)Ex.icsShow(await f[0].text());
 if('pics'in t.dataset){const s=Fo.sheet,l=[...f];for(const x of l){const id='p'+nid();try{await photoPut(id,await shrink(x,1800,.8));s?.pics?.push(id)}catch{toast('Das Bild ließ sich nicht lesen.')}}if(Fo.sheet===s)Fo.drawPics();
  if($('cat')?.value==='geld'&&!s?.giro)for(const x of l){const g=await findGiro(x).catch(()=>null);if(g&&Fo.sheet===s){const d=Fo.useGiro(g);toast(`GiroCode gelesen${g.amount?': '+eur(g.amount):''}${g.name?' an '+g.name:''}.${d?' Fällig in 14 Tagen, bitte prüfen.':''}`);break}}}
 if('mpic'in t.dataset){const id='p'+nid();try{await photoPut(id,await shrink(f[0]));if(/^(moment|erez)$/.test(Fo.sheet?.kind)){Fo.sheet.pic=id;$('mpic').innerHTML=`<img data-pic="${id}" alt="">`;pics($('mpic'))}}catch{toast('Das Bild ließ sich nicht lesen.')}}
 t.value=''});
$('sh').addEventListener('close',()=>{if(!$('sh').open)Es.linkAus();if(Fo.sheet&&!$('sh').open)close();draw()});$('fs').addEventListener('close',()=>{if($('fs').open)return draw();N.aus();if(Fl.F)fsClose();if($('sh').open)$('sh').append($('toast'));draw()});
$('sh').addEventListener('click',e=>{if(e.target===$('sh'))close()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a]){from=b.classList.contains('tick')?b.getBoundingClientRect():null;A[b.dataset.a](b.dataset.id)}else if(!b&&e.target.closest('header.big'))Fl.wald()});
document.addEventListener('submit',e=>{if(e.target.id==='nf'){e.preventDefault();const t=$('nice').value.trim();if(t){const n=nid();put('momente',n,{d:today(),t,first:'',kid:kid()?.id||'',pic:''});toast('Gemerkt. Schlaf gut.',()=>Fo.momentForm(n),'Foto dazu')}}
 if(e.target.id==='kf'){e.preventDefault();const f=Bk.eigenes($('kn').value);if(f){Bk.logNeu();toast(`${Bk.name(f)} steht im Logbuch`)}}
 if(e.target.id==='gf'){e.preventDefault();const r=Fe.gastNeu($('gneu').value);if(r.L.length){const e0=r.L.reduce((s,g)=>s+g.e+g.k,0);toast(r.L.length===1?`${r.L[0].n} steht auf der Liste`:`${r.L.length} Einträge, ${e0} Personen`,r.weg)}$('gneu')?.focus({preventScroll:true})}
 if(e.target.id==='pf'){e.preventDefault();const v=$('pn').value,id=Fl.F?.id;if(v.trim()&&S.pack[id]){patch('pack',id,{l:[...S.pack[id].l,...v.split(',').map(t=>({t:t.trim(),ok:false})).filter(i=>i.t)]});Fl.pack(id);$('fs').scrollTop=1e6;$('pn').focus()}}
 if(e.target.id==='ef'){e.preventDefault();const v=$('neu').value;$('neu').value=draft.neu='';addShop(shopParse(v));requestAnimationFrame(()=>requestAnimationFrame(()=>$('neu')?.focus()))}});
document.addEventListener('input',e=>{if(e.target.id==='rq')Es.suche(e.target.value);if(e.target.id==='gneu')Fe.tippe(e.target.value);if(e.target.id==='neu')draft.neu=e.target.value;if(e.target.id==='q'){st.q=e.target.value;draw()}});
document.addEventListener('paste',e=>{if(e.target.id!=='neu')return;const t=e.clipboardData?.getData('text')||'';if(t.trim().includes('\n')){e.preventDefault();toast(`${addShop(shopParse(t)).length} Sachen eingefügt`)}});

/* ---------- Start ---------- */
store.rules(Object.keys(CAT),OCC,Object.keys(REP));
// Erst angleichen, dann zeichnen. Mehrere Änderungen auf einmal lösen das nur einmal aus
let gleich=0;listen(c=>{draw();Mg.merke();if(!gleich&&(!c||/^(kinder|feste|feier|items)$/.test(c))){gleich=1;queueMicrotask(()=>{gleich=0;Nm.angleichen()})}},k=>{$('msg').hidden=false;$('msg').textContent=k==='blocked'?'Bitte schließ andere Fenster dieser App.':'Speichern hat nicht geklappt. Bitte App neu öffnen.'});
const jump={'#heute':()=>{close();fsClose();A.tab('heute')},'#neu':()=>A.add(),'#einkauf':()=>A.gosub('einkauf:liste'),'#abgleich':()=>A.syncopen(),'#essen':()=>A.essen(),'#nacht':()=>A.nacht(),'#zehn':()=>A.zehn(),'#haushalt':()=>A.haushalt(),'#geld':()=>A.geld(),'#tagebuch':()=>A.tagebuch(),'#feier':()=>A.feier(),'#dienst':()=>A.dienst(),'#rettung':()=>A.rettung(),'#woche':()=>A.wochenblick(),'#milchleiter':()=>A.milchleiter()};
// Nachts auf Wunsch gleich dunkel. Wer die App nur kurz verlässt, behält, was offen war.
const vonSelbst=()=>{if(dev().nacht&&N.stunde()&&N.klein().length&&!$('sh').open&&!$('fs').open)N.nacht();else if(today()===day)Tw.vonSelbst()};let weg=0;
nav();
// Der Kurzbefehl hängt bei der Rückkehr sein Ergebnis an die Adresse. Gebraucht wird es nicht
if(location.search)history.replaceState(null,'',location.pathname+location.hash);
load().then(async()=>{if(!store.zahl()&&await Rt.verdacht().catch(()=>false)){$('msg').hidden=true;render();return Rt.seite()}store.purge();tidy();Nm.angleichen();$('msg').hidden=true;render();if(!conf().setup&&!all('items').length&&!kids().length&&!(/iPhone|iPad|Android/.test(navigator.userAgent)&&!alone()))Fl.setup(0);else if(jump[location.hash]){const h=location.hash;history.replaceState(null,'',location.pathname);jump[h]();if(h==='#heute')Tw.vonSelbst()}else vonSelbst();gc();daheim();Mg.schreibe();Mg.pruefe().then(x=>x&&draw());if(store.zurueckgeholt)toast(`${store.zurueckgeholt} Einträge aus der Zweitkopie zurückgeholt`)}).catch(e=>{console.warn(e);if(store.zu())return Rt.stoerung();$('msg').hidden=false;$('msg').textContent='Beim Öffnen ist etwas schiefgegangen. Bitte App neu öffnen.';render()});
// Vergangene Termine mit Uhrzeit räumen sich selbst auf
function tidy(){const T=today();for(const x of all('tag'))if(x.r&&Date.now()-x.t>90*6e4){const{r,id,...y}=x;put('tag',id,y)}for(const k of all('kinder'))if(k.birth>T&&!k.et)patch('kinder',k.id,{et:1});for(const b of all('bitte'))if((b.d||b.at)<plus(T,-60)||b.s==='nein'&&(b.d||b.at)<plus(T,-7))put('bitte',b.id,null);for(const o of all('frost'))if(Bk.bestand(o.id).da<1)put('frost',o.id,null);for(const o of all('items')){if(o.cal&&!o.done&&o.date<T&&!o.repeat){patch('items',o.id,{done:true,doneAt:o.date,by:'',au:1});continue}if(o.done||!o.time||!o.date||o.date>=T||!['termin','wir'].includes(o.cat))continue;if(o.repeat){let d,i=0;const n=+o.repeat.slice(1),k=o.repeat[0];do{i++;d=k==='d'?plus(o.date,n*i):k==='w'?plus(o.date,7*n*i):mon(o.date,n*i)}while(d<T);patch('items',o.id,{date:d})}else patch('items',o.id,{done:true,doneAt:o.date,by:'',au:1})}}
async function gc(){try{const used=new Set();all('momente').forEach(m=>m.pic&&used.add(m.pic));all('items').forEach(i=>(i.pics||[]).forEach(p=>used.add(p)));all('gerichte').forEach(g=>g.pic&&used.add(g.pic));all('sache').forEach(s=>(s.pics||[]).forEach(p=>used.add(p)));const d=await new Promise((ok,no)=>{const q=indexedDB.open('familienkram');q.onsuccess=()=>ok(q.result);q.onerror=no}),t=d.transaction('photos').objectStore('photos').getAllKeys();t.onsuccess=()=>{for(const k of t.result)if(!used.has(k)&&parseInt(k.slice(1,9),36)<Date.now()-14*864e5)photoDel(k);d.close()}}catch{}}
let lock=null;async function awake(){const w=document.visibilityState==='visible'&&(Es.offenIst('rezept')||st.tab==='einkauf'&&!$('fs').open&&all('einkauf').some(i=>!i.done));if(w&&!lock)try{lock=await navigator.wakeLock?.request('screen');lock?.addEventListener('release',()=>lock=null)}catch{lock=null}if(!w&&lock){lock.release();lock=null}}setInterval(awake,2500);
setInterval(()=>{if(document.visibilityState==='visible'&&!Fo.sheet&&!Fl.F&&document.querySelector('.baby,.live,.nu,.stl'))draw()},30000);
let day=today(),ph=phase();setInterval(()=>{if(document.visibilityState==='visible'&&(today()!==day||phase()!==ph)){day=today();ph=phase();store.snapshot();tidy();draw()}},30000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')daheim();if(document.visibilityState!=='visible'){weg=Date.now();Mg.sofort();store.kopieJetzt()}else if(weg&&Date.now()-weg>6e5){if(N.an()&&!N.stunde()&&!$('sh').open)fsClose();else vonSelbst()}if(document.visibilityState==='visible'&&document.querySelector('.baby,.live,.nu,.stl'))draw();if(document.visibilityState==='visible'&&(today()!==day||phase()!==ph)){const neu=today()!==day;day=today();ph=phase();store.snapshot();tidy();draw();if(neu&&!N.an())Tw.vonSelbst()}});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol!=='file:'){let reg;navigator.serviceWorker.register('sw.js').then(r=>{reg=r;r.update().catch(()=>{})}).catch(()=>{});document.addEventListener('visibilitychange',()=>document.visibilityState==='visible'&&reg?.update().catch(()=>{}));navigator.serviceWorker.addEventListener('message',e=>{if(e.data==='heute'){jump['#heute']();if(today()===day)Tw.vonSelbst()}});let had=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)toast('Neue Fassung ist da',()=>location.reload(),'Neu laden');had=true})}
