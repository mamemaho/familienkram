// Wäsche und Haushalt: Arbeiten, die immer wiederkommen, zum Abhaken
import {$,esc,D,today,plus,diff,fmt,dm,pl,list,nid,icon} from './util.js';
import {S,all,put,patch} from './store.js';
import {members,me,other,named,av,entries} from './views.js';
import {fs} from './flows.js';
import {show,hd,opt} from './forms.js';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
const TG=['','Mo','Di','Mi','Do','Fr','Sa','So'],LANG=['','Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const wt=d=>D(d).getDay()||7;
export const FARBE={'':['Gemischt','#e8def0','#2a1233'],hell:['Hell','#fff','#2a1233'],bunt:['Bunt','#ff9fb5','#2a1233'],dunkel:['Dunkel','#3b3357','#fff'],fein:['Fein','#bfe6da','#2a1233'],baby:['Baby','#ffdf8a','#2a1233']};
/* Rhythmus: t = feste Wochentage (tg), n = alle n Tage nach dem letzten Mal (n), f = folgt auf eine andere Arbeit (nach) */
export const VOR=[
 {k:'w60',n:'60 Grad: Handtücher und Bettwäsche',a:'w',g:60,r:'n',alle:7,an:1},
 {k:'hell',n:'Helle Wäsche',a:'w',g:40,f:'hell',r:'n',alle:4,an:1},
 {k:'dunkel',n:'Dunkle Wäsche',a:'w',g:40,f:'dunkel',r:'n',alle:5,an:1},
 {k:'putzen',n:'Putzen',a:'h',r:'t',tg:[2],an:1},
 {k:'lappen',n:'Putzlappen bei 90 Grad',a:'w',g:90,r:'f',nach:'putzen',an:1},
 {k:'babyw',n:'Babywäsche',a:'w',g:40,f:'baby',r:'n',alle:3},
 {k:'fein',n:'Feinwäsche und Wolle',a:'w',g:30,f:'fein',r:'n',alle:14},
 {k:'betten',n:'Betten beziehen',a:'h',r:'n',alle:14},
 {k:'saugen',n:'Staubsaugen',a:'h',r:'t',tg:[3,6]},
 {k:'bad',n:'Bad putzen',a:'h',r:'t',tg:[6]},
 {k:'muell',n:'Müll rausstellen',a:'h',r:'t',tg:[1]},
 {k:'blumen',n:'Blumen gießen',a:'h',r:'n',alle:5},
 {k:'kuehl',n:'Kühlschrank durchsehen',a:'h',r:'n',alle:7},
 {k:'flusen',n:'Flusensieb und Waschmaschine reinigen',a:'h',r:'n',alle:30}];
const offen=o=>o.r==='f'&&S.routine[o.nach]||null;

/* ---------- Wann ist es dran? ---------- */
// Für feste Tage: der letzte vorgesehene Tag bis heute und der nächste danach. Wer etwas früher dran war, hat es trotzdem erledigt.
// Ausgelassen zählt für den Rhythmus wie erledigt
const stand=o=>(o.last||'')>(o.sk||'')?o.last||'':o.sk||'';
function fest(o,T){const tg=o.tg?.length?o.tg:[1];let a='',b='';for(let i=0;i<7;i++){const d=plus(T,-i);if(tg.includes(wt(d))){a=d;break}}for(let i=1;i<8;i++){const d=plus(T,i);if(tg.includes(wt(d))){b=d;break}}
 let v=plus(a,-7);for(let i=1;i<7;i++){const d=plus(a,-i);if(tg.includes(wt(d))){v=d;break}}const frueh=x=>Math.min(2,Math.floor(x/3)),L=stand(o);
 if(a>=(o.ab||a)&&!(L&&L>=plus(a,-frueh(diff(a,v)))))return a;return L&&L>=plus(b,-frueh(diff(b,a)))&&L>a?plus(b,diff(b,a)):b}
export function faellig(o,T=today(),tief=0){if(o.sp&&o.sp>(o.last||'')&&o.sp>=T)return o.sp;if(o.r==='t')return fest(o,T);
 if(o.r==='f'){const p=offen(o);if(p&&tief<4){if(p.last&&stand(o)<p.last&&p.last>=(o.ab||''))return p.last;return faellig(p,T,tief+1)}}
 const n=Math.max(1,+o.alle||7);return stand(o)?plus(stand(o),n):o.ab||T}
// Wartet noch darauf, dass die Arbeit davor erledigt ist
export const wartet=o=>{const p=offen(o);return!!p&&!(p.last&&stand(o)<p.last&&p.last>=(o.ab||''))};
export const wer=o=>o.w==='wechsel'?(members().length>1?members().slice(0,2).find(m=>m!==o.lw)||members()[0]:members()[0]):members().includes(o.w)?o.w:'';
export const liste=(T=today())=>all('routine').map(o=>({...o,due:faellig(o,T),wa:wartet(o),wer:wer(o)})).sort((a,b)=>a.due<b.due?-1:a.due>b.due?1:(a.wa?1:0)-(b.wa?1:0)||a.n.localeCompare(b.n,'de'));
const rhythmus=o=>o.r==='t'?(o.tg?.length>=7?'jeden Tag':list((o.tg||[]).slice().sort().map(i=>o.tg.length>2?TG[i]:LANG[i].toLowerCase()+'s'))):o.r==='f'&&offen(o)?`nach „${offen(o).n}“`:+o.alle===1?'jeden Tag':+o.alle===7?'jede Woche':`alle ${o.alle||7} Tage`;
const wannText=(o,T)=>{const n=diff(o.due,T);return o.wa?`sobald „${offen(o).n}“ erledigt ist`:n<0?n===-1?'seit gestern offen':`seit ${-n} Tagen offen`:n===0?'heute':n===1?'morgen':n<7?D(o.due).toLocaleDateString('de-DE',{weekday:'long'}):fmt(o.due,dm)};
const marke=o=>o.a==='w'?`<span class="wm" style="background:${FARBE[o.f||'']?.[1]};color:${FARBE[o.f||'']?.[2]}">${o.g||icon('M5 4h14v16H5zM5 8h14M12 10.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z')}</span>`:`<span class="wm h">${icon('home')}</span>`;
const zeile=(o,T,knapp)=>`<li class="row hz"><button type="button" class="tick${o.last===T&&o.due>T?' on':''}" style="--c:var(--haus)" data-a="hok" data-id="${esc(o.id)}" aria-label="${esc(o.n)} erledigt"></button><button type="button" class="main" data-a="hform" data-id="${esc(o.id)}"><b>${esc(o.n)}</b><small>${[`<span class="${o.due<T&&!o.wa?'late':''}">${esc(wannText(o,T))}</span>`,knapp||o.wa?'':o.r==='t'&&o.tg?.length===1&&diff(o.due,T)>1&&diff(o.due,T)<7?'jede Woche':esc(rhythmus(o)),!knapp&&o.last?`zuletzt ${o.last===T?'heute':o.last===plus(T,-1)?'gestern':fmt(o.last,dm)}${o.lw?` von ${esc(o.lw)}`:''}`:''].filter(Boolean).join(' · ')}</small></button><span class="hzr">${o.wer?av(o.wer):''}${marke(o)}</span></li>`;
const block=(t,l,T)=>l.length?`<h3 class="koh">${t}</h3><ul class="rows">${l.map(o=>zeile(o,T)).join('')}</ul>`:'';
// Die nächsten sieben Tage als Streifen
function streifen(L,T){const tage=[0,1,2,3,4,5,6].map(i=>plus(T,i));return`<div class="hw" aria-label="Die nächsten sieben Tage">${tage.map((d,i)=>{const l=L.filter(o=>i===0?o.due<=T&&!o.wa:o.due===d||(o.r==='t'&&(o.tg||[]).includes(wt(d))&&o.due<d));return`<div class="${i?'':'jetzt'}"><small>${i?TG[wt(d)]:'Heute'}</small>${l.slice(0,3).map(o=>marke(o)).join('')}${l.length>3?`<i>+${l.length-3}</i>`:''}${l.length?'':'<em></em>'}</div>`}).join('')}</div>`}
export function haushalt(){const T=today(),L=liste(T),y=$('fs').open&&document.querySelector('[data-plan=haushalt]')?$('fs').scrollTop:0,jetzt=L.filter(o=>o.due<=T&&!o.wa),danach=L.filter(o=>o.wa&&o.due<=T),bald=L.filter(o=>o.due>T&&o.due<=plus(T,6)),spaet=L.filter(o=>o.due>plus(T,6)),fertig=L.filter(o=>o.last===T).length,
 I=entries().filter(e=>e.k==='i'&&e.cat==='haus'&&!e.cal&&e.date&&e.date<=plus(T,6));
 fs(`<div class="hd"><h2>Wäsche und Haushalt</h2><button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button></div><div data-plan="haushalt"></div>
 ${L.length?`${streifen(L,T)}${jetzt.length?'':`<div class="card mint" style="margin-top:14px"><h3>${fertig?'Für heute fertig':'Heute ist nichts dran'}</h3><p>${fertig?`${pl(fertig,'Arbeit','Arbeiten')} erledigt. Setz dich hin.`:'Unten steht, was als Nächstes kommt.'}</p></div>`}${block('Jetzt dran',jetzt,T)}${block('Direkt danach',danach,T)}${block('Diese Woche',bald,T)}${block('Später',spaet,T)}`:`<span class="kopfbild">${kachelHaushalt()}</span><div class="card tint" style="margin-top:14px"><h3>Einmal einstellen, dann nur noch abhaken</h3><p>60 Grad, Helles, Dunkles, dienstags putzen und danach die Lappen bei 90 Grad: Such dir aus, was bei euch immer wiederkommt. Tage, Temperatur und Zuständigkeit lassen sich ändern.</p><div class="bar">${X('hstart','Vorschläge ansehen','','go')}${X('hform','Selbst anlegen','','wh')}</div></div>`}
 ${I.length?`<h3 class="koh">Aus euren Aufgaben</h3><ul class="rows">${I.map(e=>`<li class="row">${`<button type="button" class="tick" style="--c:var(--haus)" data-a="done" data-id="${esc(e.id)}" aria-label="${esc(e.title)} erledigt"></button>`}<button type="button" class="main" data-a="openi" data-id="${esc(e.id)}"><b>${esc(e.title)}</b><small>${e.date<T?'überfällig':e.date===T?'heute':fmt(e.date)}</small></button><span>${e.who?av(e.who):''}</span></li>`).join('')}</ul>`:''}
 ${L.length?`<div class="bar" style="margin-top:22px">${X('hform','Arbeit hinzufügen','','go')}${X('hstart','Vorschläge')}${X('hcal','Im Kalender klingeln lassen')}</div>`:''}`);$('fs').scrollTop=y}

/* ---------- Abhaken ---------- */
export function erledigt(id){const o=S.routine[id];if(!o)return null;const T=today(),alt={...o},zurueck=o.last===T;
 if(zurueck){patch('routine',id,{last:o.vor||'',lw:o.vw||'',vor:'',vw:''});return{n:o.n,zurueck}}
 const w=o.w==='wechsel'?wer(o):members().includes(o.w)?o.w:named()?me():'';patch('routine',id,{last:T,lw:w,vor:o.last||'',vw:o.lw||''});
 const folgt=all('routine').filter(x=>x.r==='f'&&x.nach===id);return{n:o.n,w,folgt,weg:()=>put('routine',id,alt)}}

/* ---------- Vorschläge ---------- */
export function start(){const da=new Set(all('routine').map(o=>o.n.toLowerCase()));const L=VOR.filter(v=>!da.has(v.n.toLowerCase()));show('hstart','',`${hd('Was kommt bei euch immer wieder?')}${L.length?`<p class="soft">Alles lässt sich danach anpassen. Die App verteilt den Start auf die nächsten Tage.</p>${L.map(v=>`<label class="ck hv"><input type="checkbox" id="h_${v.k}" ${v.an&&!da.size?'checked':''}><span><b>${v.n}</b><br><span class="soft">${v.r==='f'?'nach dem Putzen':rhythmus(v)}</span></span>${marke(v)}</label>`).join('')}<div class="bar"><button class="btn go">Übernehmen</button>${X('hform','Selbst anlegen')}</div>`:`<p>Alle Vorschläge stehen schon auf eurer Liste.</p><div class="bar">${X('hform','Selbst anlegen','','go')}</div>`}`)}
export function starte(v){const T=today(),ids=[];let i=0,s=0;for(const x of VOR)if(v['h_'+x.k]){const id=S.routine[x.k]?'r'+nid()+i++:x.k;put('routine',id,{n:x.n,a:x.a,g:x.g||0,f:x.f||'',r:x.r,tg:x.tg||[],alle:x.alle||7,nach:x.nach||'',w:'',ab:x.r==='n'?plus(T,Math.min(6,s++)):T,last:'',lw:'',note:''});ids.push(id)}return ids}

/* ---------- Bearbeiten ---------- */
export function form(id){const o={n:'',a:'w',g:40,f:'',r:'n',tg:[],alle:7,nach:'',w:'',last:'',note:'',...S.routine[id]},P=all('routine').filter(x=>x.id!==id&&!(x.r==='f'&&x.nach===id)).sort((a,b)=>a.n.localeCompare(b.n,'de')),fol=P.filter(x=>x.r!=='f'||S.routine[x.nach]);
 show('hform',S.routine[id]?id:'',`${hd(S.routine[id]?esc(o.n):'Neue Arbeit')}<div class="seg hs" role="group" aria-label="Art">${[['w','Wäsche'],['h','Haushalt']].map(([k,l])=>`<button type="button" class="${o.a===k?'on':''}" data-a="hart" data-id="${k}">${l}</button>`).join('')}</div><input type="hidden" id="h_a" value="${o.a}">
 <label>Name<input id="h_n" required maxlength="80" value="${esc(o.n)}" placeholder="${o.a==='w'?'Handtücher, Spucktücher':'Bad putzen'}"></label>
 <div class="two" id="h_wa"><label>Temperatur<select id="h_g">${opt([['0','Offen'],...[20,30,40,60,90].map(g=>[String(g),g+' Grad'])],String(o.g||0))}</select></label><label>Farbe<select id="h_f">${opt(Object.entries(FARBE).map(([k,[n]])=>[k,n]),o.f||'')}</select></label></div>
 <label>Wann?<select id="h_r">${opt([['t','An festen Wochentagen'],['n','Alle paar Tage'],...(fol.length?[['f','Nach einer anderen Arbeit']]:[])],o.r==='f'&&!fol.length?'n':o.r)}</select></label>
 <div id="h_t" class="tage" role="group" aria-label="Wochentage">${[1,2,3,4,5,6,7].map(i=>`<button type="button" class="${o.tg?.includes(i)?'on':''}" aria-pressed="${!!o.tg?.includes(i)}" aria-label="${LANG[i]}" data-a="htag" data-id="${i}">${TG[i]}</button>`).join('')}</div><input type="hidden" id="h_tg" value="${(o.tg||[]).join()}">
 <label id="h_nn">Wie viele Tage danach wieder?<input id="h_alle" type="number" inputmode="numeric" min="1" max="365" value="${o.alle||7}"></label><label id="h_ff">Nach welcher Arbeit?<select id="h_nach">${opt(fol.map(x=>[x.id,x.n]),o.nach)}</select></label>
 <label>Wer?<select id="h_w">${opt([['','Wer gerade Zeit hat'],...members().map(m=>[m,m]),...(members().length>1?[['wechsel','Immer abwechselnd']]:[])],o.w||'')}</select></label>
 ${S.routine[id]?`<label>Zuletzt erledigt<input id="h_l" type="date" max="${today()}" value="${esc(o.last)}"></label>`:''}<label>Notiz<textarea id="h_no" maxlength="300" placeholder="Ohne Weichspüler, Vorwäsche an">${esc(o.note)}</textarea></label>
 <div class="bar"><button class="btn go">Speichern</button>${S.routine[id]?X('hweg','Löschen',id):''}</div>`);sync();if(!S.routine[id])$('h_n').focus()}
export function sync(){if(!$('h_r'))return;const r=$('h_r').value,w=$('h_a').value==='w';$('h_wa').hidden=!w;$('h_t').hidden=r!=='t';$('h_nn').hidden=r!=='n';$('h_ff').hidden=r!=='f';for(const b of document.querySelectorAll('.hs button'))b.classList.toggle('on',b.dataset.id===$('h_a').value)}
export const art=k=>{$('h_a').value=k;sync()};
export const tagW=i=>{const l=new Set($('h_tg').value.split(',').filter(Boolean)),b=document.querySelector(`#h_t [data-id="${i}"]`);l.has(i)?l.delete(i):l.add(i);b.classList.toggle('on',l.has(i));b.setAttribute('aria-pressed',l.has(i));$('h_tg').value=[...l].sort().join()};
export function speichere(id,v){const n=v.h_n.trim();if(!n)return{f:'Wie heißt die Arbeit?'};const tg=v.h_tg.split(',').map(Number).filter(x=>x>=1&&x<=7);if(v.h_r==='t'&&!tg.length)return{f:'Tippe mindestens einen Tag an.'};const o=S.routine[id]||{ab:today(),last:'',lw:''},i=id||'r'+nid();
 const last=id&&v.h_l!=null?v.h_l:o.last;put('routine',i,{...o,n,a:v.h_a,g:v.h_a==='w'?+v.h_g||0:0,f:v.h_a==='w'?v.h_f:'',r:v.h_r,tg,alle:Math.min(365,Math.max(1,Math.round(+v.h_alle)||7)),nach:v.h_r==='f'?v.h_nach:'',w:v.h_w,note:v.h_no.trim(),last,...(last!==o.last?{vor:'',vw:'',lw:''}:{})});return{i}}
export function weg(id){const o=S.routine[id],F=all('routine').filter(x=>x.r==='f'&&x.nach===id);put('routine',id,null);F.forEach(x=>patch('routine',x.id,{r:o.r==='f'?'n':o.r,tg:o.tg||[],alle:o.alle||7,nach:''}));return()=>{put('routine',id,o);F.forEach(x=>put('routine',x.id,x))}}

/* ---------- Startseite ---------- */
export const heuteDran=(T=today())=>liste(T).filter(o=>o.due<=T&&!o.wa&&(!named()||!o.wer||o.wer===me()));
export function karte(mehr,max=4){const T=today(),L=heuteDran(T),A=liste(T).filter(o=>o.due<=T&&!o.wa).length;if(!L.length)return'';return`<div class="sp"><h2>Wäsche und Haushalt</h2><button type="button" class="link" data-a="haushalt">Alles ansehen</button></div><ul class="rows">${L.slice(0,mehr?20:max).map(o=>zeile(o,T,true)).join('')}</ul>${L.length>max&&!mehr||A>L.length?`<p class="soft" style="margin:8px 2px 0">${[L.length>max&&!mehr?`${L.length-max} weitere`:'',A>L.length?`${A-L.length} bei ${esc(other()||'anderen')}`:''].filter(Boolean).join(', ')}</p>`:''}`}

/* ---------- Kalender ---------- */
const BY=['','MO','TU','WE','TH','FR','SA','SU'];
export function kalender(zeit){const T=today();return liste(T).filter(o=>o.r!=='f').map(o=>{const F=all('routine').filter(x=>x.r==='f'&&x.nach===o.id),d=o.due<T?T:o.due;let s=d;if(o.r==='t')for(let i=0;i<7;i++){const x=plus(T,i);if(o.tg.includes(wt(x))){s=x;break}}return{id:'routine-'+o.id,title:o.n,date:s,time:zeit,note:F.length?`Danach: ${F.map(x=>x.n).join(', ')}`:'',al0:'PT0S',rr:o.r==='t'?`WEEKLY;BYDAY=${o.tg.map(i=>BY[i]).join()}`:`DAILY;INTERVAL=${o.alle||7}`}})}
export const kalForm=()=>show('hcal','',`${hd('Klingeln lassen')}<p>Die App kann selbst nicht klingeln, der Kalender deines Handys schon. Eure Arbeiten kommen als wiederkehrende Termine hinein.</p><label>Uhrzeit<input id="h_z" type="time" required value="09:00"></label><p class="soft">Abgehakt wird weiter hier. Der Kalender weiß davon nichts und erinnert im festen Takt. Änderst du später Tage oder Abstände, übergib sie noch einmal.</p><div class="bar"><button class="btn go">In den Kalender</button></div>`);
export const suchzeilen=()=>liste();

/* ---------- Bild ---------- */
export const kachelHaushalt=()=>`<span class="wpic" style="background:var(--skyc)"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="170" rx="98" ry="6" fill="#000" opacity=".1"/><path d="M14 40q106 26 212 0" fill="none" stroke="#8a6f9c" stroke-width="3"/><g><path d="M38 47h40v52a6 6 0 0 1-6 6H44a6 6 0 0 1-6-6z" fill="#fff"/><path d="M38 60h40M38 68h40" stroke="#8fc7ee" stroke-width="4"/><rect x="42" y="40" width="6" height="14" rx="2" fill="#ffcb3d"/><rect x="68" y="42" width="6" height="14" rx="2" fill="#ffcb3d"/></g><g><path d="M96 52l12-1c3 6 15 6 18 0l12 1 12 14-10 8-4-4v36H100V70l-4 4-10-8z" fill="#5a4b86"/><circle cx="112" cy="84" r="3" fill="#fff"/><circle cx="124" cy="84" r="3" fill="#fff"/><path d="M114 92q4 4 8 0" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round"/><rect x="100" y="45" width="6" height="13" rx="2" fill="#ff7d9c"/><rect x="130" y="45" width="6" height="13" rx="2" fill="#ff7d9c"/></g><g><path d="M166 49h16v32c0 5 14 3 14 13 0 7-8 9-16 9-10 0-14-6-14-14z" fill="#ff7d9c"/><path d="M166 57h16" stroke="#fff" stroke-width="4"/><rect x="171" y="42" width="6" height="13" rx="2" fill="#7fd6c2"/></g><path d="M58 126h124l-10 36a8 8 0 0 1-8 6H76a8 8 0 0 1-8-6z" fill="#e0a566"/><path d="M52 120h136a5 5 0 0 1 5 5v3a5 5 0 0 1-5 5H52a5 5 0 0 1-5-5v-3a5 5 0 0 1 5-5z" fill="#c98a4b"/><path d="M70 120c2-14 18-18 28-10 8-12 28-10 32 2 10-8 30-4 32 8z" fill="#7fd6c2"/><path d="M84 144l4 5 8-10M112 144l4 5 8-10M140 144l4 5 8-10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;
