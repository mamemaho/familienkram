// Suche über alles und das Blatt für schwere Tage
import {$,esc,D,iso,today,now,plus,mon,fmt,dm,icon} from './util.js';
import {CAT,parse} from './content.js';
import {S,all,dev} from './store.js';
import {entries,NOT,kids,me,other,named,members,owner,av} from './views.js';
import {icsRead} from './sync.js';
import {TAGN,hm,tags,daySum,strip} from './tag.js';
import {plan} from './waesche.js';
import {schraenke} from './toolbox.js';
import {eintrag,amTag,suchtreffer} from './essen.js';
import {MAHL,ks,kd} from './rezepte.js';
import {hd,show,opt} from './forms.js';
import {mittel,wann,abText} from './krank.js';
import {frost} from './beikost.js';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
const flat=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
const line=(a,t,s)=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto">${a?`<button type="button" class="main" data-a="found" data-id="${esc(a)}">`:'<div class="main">'}<b>${esc(t)}</b><small>${esc(s.filter(Boolean).join(' · '))}</small>${a?'</button>':'</div>'}<span></span></li>`;

export function results(q){const W=flat(q).split(/\s+/).filter(Boolean),T=today();if(!W.length)return'<p class="soft">Findet Termine, Rechnungen, Rezepte, Notizen, Geschenkideen, Momente, Fundorte und alles, was schon erledigt ist.</p>';
 const hit=(...x)=>{const h=flat(x.flat().join(' '));return W.every(w=>h.includes(w))},G=[],add=(t,l)=>l.length&&G.push([t,l]);
 add('Offen',all('items').filter(i=>!i.done&&hit(i.title,i.note,i.who,CAT[i.cat]?.n,i.giro?.name,i.giro?.ref)).sort((a,b)=>(a.date||'9')<(b.date||'9')?-1:1).map(i=>line('openi|'+i.id,i.title,[i.date?fmt(i.date):'ohne Datum',i.time&&i.time+' Uhr',i.who])));
 add('Wo liegt was?',all('wo').filter(w=>hit(w.t,w.o)).map(w=>line('wo|'+w.id,w.t,[w.o])));
 add('Geschenke und Feste',all('feste').filter(f=>hit(f.name,f.occ,f.rel,f.likes,(f.ideas||[]).map(i=>i.t))).map(f=>line('openf|'+f.id,f.name,[f.occ,(f.ideas||[]).filter(i=>i.fav||hit(i.t)).map(i=>i.t).slice(0,2).join(', ')])));
 for(const k of kids())add(k.name,NOT.filter(([f,t])=>k.not?.[f]&&hit(t,k.not[f],k.name)).map(([f,t])=>line('gosub|kind:notfall',k.not[f],[t])));
 add('Momente',all('momente').filter(m=>hit(m.t,m.first)).sort((a,b)=>a.d<b.d?1:-1).map(m=>line('openm|'+m.id,m.first||m.t,[fmt(m.d,dm)+' '+m.d.slice(0,4),m.first&&m.t])));
 add('Fragen für den Arzt',all('fragen').filter(f=>hit(f.t,f.a)).map(f=>line('frage|'+f.id,f.t,[f.a||'noch offen'])));
 add('Einkaufsliste',all('einkauf').filter(e=>!e.done&&hit(e.t)).map(e=>line('gosub|einkauf:liste',e.t,[e.q||'steht auf der Liste'])));
 add('Essensplan',Object.keys(S.essen).filter(k=>kd(k)>=plus(T,-60)).map(eintrag).filter(e=>e&&hit(e.n,e.r?.z||e.z||[])).sort((a,b)=>a.key<b.key?1:-1).map(e=>line('eopen|'+e.key,e.n,[fmt(kd(e.key)),MAHL[ks(e.key)][1]])));
 add('Rezepte',suchtreffer(hit).map(r=>line('erezept|'+r.id,r.n,[r.w==='b'?'fürs Baby':'',r.t?r.t+' Min.':''])));
 add('Im Gefrierfach',frost().filter(o=>hit(o.n,'Gefrierfach')).map(o=>line('gefrierfach|',o.n,[`${o.da} Portionen`])));
 add('Medikamente',kids().flatMap(k=>mittel(k.id).filter(m=>hit(m.n,m.last.m,'Medikament',k.name)).map(m=>line('gosub|kind:krank',m.n,[`zuletzt ${wann(m.last.t)} Uhr`,abText(m)]))));
 add('Toolbox',[...(kids().length?[['nacht|','Nachtansicht','Dunkel, drei große Knöpfe','Toolbox nachts Nachtmodus dunkel schlafen'],['uebergabe|','Übergabe','Was war, was kommt','Toolbox Babysitter Oma Nachricht'],['gosub|kind:krank','Fieber und Medikamente','Wann gab es was','Toolbox krank Fieber Temperatur Saft Zäpfchen Medikament'],['logbuch|','Beikost-Logbuch','Was schon probiert ist','Toolbox Allergie Brei probiert neu']].filter(x=>hit(x[1],x[3])).map(x=>line(x[0],x[1],[x[2]])):[]),...[['gefrierfach|','Gefrierfach','Vorgekochtes auf Vorrat','Toolbox eingefroren Vorrat Portionen'],['flecken|','Flecken-Hilfe','Was jetzt hilft','Toolbox Fleck Waschen Möhre Banane Blut Gras Windel Milch Fett'],['zehn|','Ich habe 10 Minuten','Eine Sache, die passt','Toolbox kurz Pause Minuten'],['gosub|zweit:frei','Zeit für mich','Wer kam zuletzt dazu','Toolbox freie Zeit Sport Pause']].filter(x=>hit(x[1],x[3])).map(x=>line(x[0],x[1],[x[2]])),...(hit('Essensplan Wochenplan Toolbox Essen planen Mahlzeiten kochen')?[line('essen|','Essensplan',['Woche für euch und fürs Baby'])]:[]),...(hit('Wäsche-Guide Toolbox Pflegesymbole Waschsymbole Wäschezeichen Etikett waschen Waschmaschine Trockner bügeln bleichen Reinigung')?[line('waesche|','Wäsche-Guide',['Zeichen vom Etikett antippen'])]:[]),...schraenke().filter(e=>hit(e.n,'Etikett')).map(e=>line('waesche|'+e.id,e.n,[plan(e.s,e).kurz]))]);
 add('Schon geschafft',all('log').filter(l=>hit(l.t,l.w==='beide'?'gemeinsam':l.w)).sort((a,b)=>a.d<b.d?1:-1).slice(0,30).map(l=>line('',l.t,[fmt(l.d,dm)+' '+l.d.slice(0,4),l.w==='beide'?'gemeinsam':l.w])));
 return G.length?G.map(([t,l])=>`<h3 style="margin:20px 2px 8px">${esc(t)}</h3><ul class="rows">${l.slice(0,30).join('')}</ul>`).join(''):`<p>Nichts zu „${esc(q)}“ gefunden.</p><p class="soft">Oft hilft ein kürzeres Wort.</p>`}
export function suche(){show('suche','',`${hd('Suchen')}<input id="sq" type="search" aria-label="Alles durchsuchen" placeholder="Rezept, Oma, Geburtsurkunde" enterkeyhint="search"><div id="sr" aria-live="polite">${results('')}</div>`);$('sq').focus()}

/* ---------- Wenn heute wenig geht ---------- */
const FIX=['Brot, Käse und Gurke','Nudeln mit Butter und Erbsen','Rührei mit Brot','Kartoffeln mit Quark','Tiefkühlpizza und Möhrensticks','Milchreis mit Apfelmus','Suppe aus dem Glas mit Brot'];
export function hard(){const T=today(),m=me(),due=entries().filter(e=>e.k==='i'&&e.date&&e.date<=T&&(!named()||!e.who||e.who===m||e.who==='beide')),must=due.filter(e=>(e.date===T&&(e.time||e.cal))||e.cat==='medi');return{must,soft:due.filter(e=>!must.includes(e))}}
export const ask=()=>{const{must,soft}=hard(),l=(t,a)=>a.length?`\n${t}\n`+a.map(e=>`- ${e.time?e.time+' Uhr: ':''}${e.title}`).join('\n'):'';return`Heute geht bei mir wenig. Kannst du mir etwas abnehmen?${l('Das steht heute fest:',must)}${l('Das könnte jemand anderes machen:',soft)}`};
export function schwer(){const{must,soft}=hard(),T=today(),o=named()&&other(),day=d=>D(d).toLocaleDateString('de-DE',{weekday:'long'}),mo=(8-D(T).getDay())%7||7,to=[[plus(T,1),'morgen'],[plus(T,2),day(plus(T,2))],...(mo>2?[[plus(T,mo),'nächsten Montag']]:[[plus(T,7),'in einer Woche']])],ill=all('krank').some(k=>!k.to),lit=all('log').some(l=>l.d===T&&l.s==='schwer');
 const li=l=>`<ul class="rows">${l.map(e=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto"><div class="main"><b>${esc(e.title)}</b>${e.time?`<small>${e.time} Uhr</small>`:''}</div>${av(e.who)}</li>`).join('')}</ul>`;
 show('schwer','',`${hd('Heute geht wenig')}<p>Schlechte Nacht, krankes Kind, leerer Akku. Dann zählt nur, was heute wirklich sein muss.</p>
 <h3 style="margin:20px 2px 8px">Das bleibt</h3>${must.length?li(must):'<p class="soft">Kein fester Termin und kein Medikament. Heute darf alles liegen bleiben.</p>'}
 ${soft.length?`<h3 style="margin:20px 2px 8px">Das kann warten</h3>${li(soft)}<label>Verschieben auf<select id="ziel">${opt(to,to[1][0])}</select></label><div class="bar"><button class="btn go">${soft.length===1?'Verschieben':`Alle ${soft.length} verschieben`}</button></div>`:''}
 <h3 style="margin:24px 2px 8px">Hilfe holen</h3><div class="bar">${X('hardask',o?`${esc(o)} um Hilfe bitten`:'Um Hilfe bitten')}${kids().length&&!ill?X('hardsick','Kind ist krank'):''}</div>
 ${amTag(T).length?'':`<h3 style="margin:24px 2px 8px">Zum Essen reicht</h3><p>${FIX[Math.floor(now()/864e5)%FIX.length]}.</p>`}
 ${lit?'':`<div class="bar" style="margin-top:22px">${X('hardlight','Durchgehalten, ein Licht an den Baum')}</div>`}`)}

/* ---------- Müllkalender, Kita, Verein ---------- */
const TONNE=/müll|tonne|papier|\bbio|wertstoff|gelb|sperr|grünschnitt|restabfall|abfuhr/i;let G=[];
export function icsForm(){G=[];show('einlesen','',`${hd('Kalenderdatei einlesen')}<p>Müllabfuhr, Schließtage der Kita, Trainingsplan: Viele Städte, Kitas und Vereine bieten eine Kalenderdatei mit der Endung .ics an. In Safari den Link lange drücken, „Verknüpfte Datei laden“ wählen und die Datei hier öffnen.</p><div class="bar"><label class="btn go" style="margin:0;font-size:16px">Datei auswählen<input type="file" accept=".ics,text/calendar" data-ics></label></div><div id="ig"></div>`)}
export function icsShow(text){const T=today(),max=plus(mon(T,13),0),g={};for(const e of icsRead(text)){if(e.r){const n=+e.r.slice(1),k=e.r[0],d0=e.d;for(let i=1;e.d<T&&i<4000;i++)e.d=k==='d'?plus(d0,n*i):k==='w'?plus(d0,7*n*i):mon(d0,n*i);if(e.until&&e.until<e.d)continue}else if((e.end||e.d)<T||e.d>max)continue;(g[e.t]??=[]).push(e)}
 G=Object.entries(g).map(([t,l])=>({t,l:l.sort((a,b)=>a.d<b.d?-1:1),m:TONNE.test(t)})).sort((a,b)=>b.l.length-a.l.length).slice(0,40);
 $('ig').innerHTML=G.length?`<h3 style="margin:22px 2px 8px">Gefunden</h3>${G.map((x,i)=>`<label class="ck"><input type="checkbox" id="g${i}" checked><span><b>${esc(x.t)}</b><br><span class="soft">${x.l.length>1?`${x.l.length} Termine, der nächste am `:''}${fmt(x.l[0].d)}</span></span></label>`).join('')}
 ${G.some(x=>x.m)?'<label class="ck" style="margin-top:14px"><input type="checkbox" id="vor" checked><span><b>Tonnen am Vorabend zeigen</b><br><span class="soft">Damit sie morgens schon draußen stehen</span></span></label>':''}
 ${members().length>1?`<label>Wer denkt dran?<select id="iwho">${opt([['','Noch offen'],...members().map(m=>[m,m]),['beide','Beide zusammen']],G.some(x=>x.m)?owner('muell'):'')}</select></label>`:''}<div class="bar"><button class="btn go">Übernehmen</button></div>`:'<p style="margin-top:18px">In der Datei stehen keine kommenden Termine.</p>'}
export function icsItems(v){const T=today(),out={},h=s=>{let a=5381;for(const c of s)a=(a*33^c.codePointAt(0))>>>0;return a.toString(36)};
 G.forEach((x,i)=>{if(!v['g'+i])return;for(const e of x.l){const b=x.m&&v.vor,d=b?plus(e.d,-1):e.d,many=x.l.length>6;if(d<T&&!e.r&&!(e.end>=T))continue;
  out['k'+h(x.t+(e.uid||''))+h(e.d+(e.z||''))]={title:x.m&&!/raus/i.test(x.t)?`${x.t} rausstellen`:x.t,cat:x.m?'haus':parse(x.t).cat||'termin',date:d<T?T:d,time:x.m?'':e.z||'',step:0,who:v.iwho||'',repeat:e.r||'',amount:0,supply:0,ref:'',note:[b?`Abholung am ${fmt(e.d,dm)}`:'',e.end&&e.end>e.d?`bis ${fmt(e.end,dm)}`:'',e.l||''].filter(Boolean).join('\n'),created:T,...(many?{cal:1}:{})}}});
 return out}

/* ---------- Verlauf des Babytags ---------- */
export function tagList(id){const L=tags(id),T=today();show('tag',id,`${hd('Verlauf')}<h3>Nachtragen</h3><div class="two"><label>Was<select id="tk">${opt(Object.entries(TAGN),'e')}</select></label><label>Uhrzeit<input id="tz" type="time" required value="${hm(now())}"></label></div><div class="bar"><button class="btn go">Eintragen</button></div>
 ${[0,1,2,3,4,5,6].map(n=>{const d=plus(T,-n),l=L.filter(x=>iso(new Date(x.t))===d).reverse();return l.length?`<h3 style="margin:26px 2px 2px">${n===0?'Heute':n===1?'Gestern':fmt(d,{weekday:'long',day:'numeric',month:'long'})}</h3><p>${daySum(L,d)}</p><div class="card skyc" style="padding:8px 12px 4px">${strip(L,d)}</div><ul class="rows" style="margin-top:10px">${l.map(x=>`<li class="row" style="grid-template-columns:104px minmax(0,1fr) auto"><input type="time" data-tt="${esc(x.id)}" value="${hm(x.t)}" aria-label="Uhrzeit für ${TAGN[x.k]}"><span class="main"><b>${TAGN[x.k]}</b></span><button type="button" class="more" data-a="tagdel" data-id="${esc(x.id)}" aria-label="Löschen">${icon('x')}</button></li>`).join('')}</ul>`:''}).join('')}
 <p class="soft" style="margin-top:22px">Einträge bleiben drei Wochen und gehen beim Abgleich aufs andere Handy.</p><div class="bar">${L.length?X('tagshare','Übersicht verschicken',id):''}${X('tagoff',dev().notag?'Wieder anzeigen':'Diese Karte ausblenden')}</div>`)}
