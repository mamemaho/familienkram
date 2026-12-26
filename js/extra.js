// Suche über alles und das Blatt für schwere Tage
import {$,esc,D,today,now,plus,fmt,dm} from './util.js';
import {CAT} from './content.js';
import {S,all} from './store.js';
import {entries,NOT,kids,me,other,named,av} from './views.js';
import {hd,show,opt} from './forms.js';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
const flat=s=>String(s??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
const line=(a,t,s)=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto">${a?`<button type="button" class="main" data-a="found" data-id="${esc(a)}">`:'<div class="main">'}<b>${esc(t)}</b><small>${esc(s.filter(Boolean).join(' · '))}</small>${a?'</button>':'</div>'}<span></span></li>`;

export function results(q){const W=flat(q).split(/\s+/).filter(Boolean),T=today();if(!W.length)return'<p class="soft">Findet Termine, Rechnungen, Notizen, Geschenkideen, Momente, Fundorte und alles, was schon erledigt ist.</p>';
 const hit=(...x)=>{const h=flat(x.flat().join(' '));return W.every(w=>h.includes(w))},G=[],add=(t,l)=>l.length&&G.push([t,l]);
 add('Offen',all('items').filter(i=>!i.done&&hit(i.title,i.note,i.who,CAT[i.cat]?.n,i.giro?.name,i.giro?.ref)).sort((a,b)=>(a.date||'9')<(b.date||'9')?-1:1).map(i=>line('openi|'+i.id,i.title,[i.date?fmt(i.date):'ohne Datum',i.time&&i.time+' Uhr',i.who])));
 add('Wo liegt was?',all('wo').filter(w=>hit(w.t,w.o)).map(w=>line('wo|'+w.id,w.t,[w.o])));
 add('Geschenke und Feste',all('feste').filter(f=>hit(f.name,f.occ,f.rel,f.likes,(f.ideas||[]).map(i=>i.t))).map(f=>line('openf|'+f.id,f.name,[f.occ,(f.ideas||[]).filter(i=>i.fav||hit(i.t)).map(i=>i.t).slice(0,2).join(', ')])));
 for(const k of kids())add(k.name,NOT.filter(([f,t])=>k.not?.[f]&&hit(t,k.not[f],k.name)).map(([f,t])=>line('gosub|kind:notfall',k.not[f],[t])));
 add('Momente',all('momente').filter(m=>hit(m.t,m.first)).sort((a,b)=>a.d<b.d?1:-1).map(m=>line('openm|'+m.id,m.first||m.t,[fmt(m.d,dm)+' '+m.d.slice(0,4),m.first&&m.t])));
 add('Fragen für den Arzt',all('fragen').filter(f=>hit(f.t,f.a)).map(f=>line('frage|'+f.id,f.t,[f.a||'noch offen'])));
 add('Einkaufsliste',all('einkauf').filter(e=>!e.done&&hit(e.t)).map(e=>line('gosub|einkauf:liste',e.t,[e.q||'steht auf der Liste'])));
 add('Essen',Object.entries(S.essen).filter(([d,e])=>d>=plus(T,-60)&&e.n&&hit(e.n,e.z||[])).sort((a,b)=>a[0]<b[0]?1:-1).map(([d,e])=>line('gosub|einkauf:essen',e.n,[fmt(d)])));
 add('Schon geschafft',all('log').filter(l=>hit(l.t,l.w==='beide'?'gemeinsam':l.w)).sort((a,b)=>a.d<b.d?1:-1).slice(0,30).map(l=>line('',l.t,[fmt(l.d,dm)+' '+l.d.slice(0,4),l.w==='beide'?'gemeinsam':l.w])));
 return G.length?G.map(([t,l])=>`<h3 style="margin:20px 2px 8px">${esc(t)}</h3><ul class="rows">${l.slice(0,30).join('')}</ul>`).join(''):`<p>Nichts zu „${esc(q)}“ gefunden.</p><p class="soft">Oft hilft ein kürzeres Wort.</p>`}
export function suche(){show('suche','',`${hd('Suchen')}<input id="sq" type="search" aria-label="Alles durchsuchen" placeholder="Rezept, Oma, Geburtsurkunde" enterkeyhint="search"><div id="sr" aria-live="polite">${results('')}</div>`);$('sq').focus()}

/* ---------- Wenn heute wenig geht ---------- */
const FIX=['Brot, Käse und Gurke','Nudeln mit Butter und Erbsen','Rührei mit Brot','Kartoffeln mit Quark','Tiefkühlpizza und Möhrensticks','Milchreis mit Apfelmus','Suppe aus dem Glas mit Brot'];
export function hard(){const T=today(),m=me(),due=entries().filter(e=>e.k==='i'&&e.date&&e.date<=T&&(!named()||!e.who||e.who===m||e.who==='beide')),must=due.filter(e=>(e.date===T&&e.time)||e.cat==='medi');return{must,soft:due.filter(e=>!must.includes(e))}}
export const ask=()=>{const{must,soft}=hard(),l=(t,a)=>a.length?`\n${t}\n`+a.map(e=>`- ${e.time?e.time+' Uhr: ':''}${e.title}`).join('\n'):'';return`Heute geht bei mir wenig. Kannst du mir etwas abnehmen?${l('Das steht heute fest:',must)}${l('Das könnte jemand anderes machen:',soft)}`};
export function schwer(){const{must,soft}=hard(),T=today(),o=named()&&other(),day=d=>D(d).toLocaleDateString('de-DE',{weekday:'long'}),mo=(8-D(T).getDay())%7||7,to=[[plus(T,1),'morgen'],[plus(T,2),day(plus(T,2))],...(mo>2?[[plus(T,mo),'nächsten Montag']]:[[plus(T,7),'in einer Woche']])],ill=all('krank').some(k=>!k.to),lit=all('log').some(l=>l.d===T&&l.s==='schwer');
 const li=l=>`<ul class="rows">${l.map(e=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto"><div class="main"><b>${esc(e.title)}</b>${e.time?`<small>${e.time} Uhr</small>`:''}</div>${av(e.who)}</li>`).join('')}</ul>`;
 show('schwer','',`${hd('Heute geht wenig')}<p>Schlechte Nacht, krankes Kind, leerer Akku. Dann zählt nur, was heute wirklich sein muss.</p>
 <h3 style="margin:20px 2px 8px">Das bleibt</h3>${must.length?li(must):'<p class="soft">Kein fester Termin und kein Medikament. Heute darf alles liegen bleiben.</p>'}
 ${soft.length?`<h3 style="margin:20px 2px 8px">Das kann warten</h3>${li(soft)}<label>Verschieben auf<select id="ziel">${opt(to,to[1][0])}</select></label><div class="bar"><button class="btn go">${soft.length===1?'Verschieben':`Alle ${soft.length} verschieben`}</button></div>`:''}
 <h3 style="margin:24px 2px 8px">Hilfe holen</h3><div class="bar">${X('hardask',o?`${esc(o)} um Hilfe bitten`:'Um Hilfe bitten')}${kids().length&&!ill?X('hardsick','Kind ist krank'):''}</div>
 ${S.essen[T]?.n?'':`<h3 style="margin:24px 2px 8px">Zum Essen reicht</h3><p>${FIX[Math.floor(now()/864e5)%FIX.length]}.</p>`}
 ${lit?'':`<div class="bar" style="margin-top:22px">${X('hardlight','Durchgehalten, ein Licht an den Baum')}</div>`}`)}
