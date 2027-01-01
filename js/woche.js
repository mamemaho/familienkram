// Die Woche auf einen Blick: sieben Türme, jede Sache ein Baustein in ihrer Farbe. Darunter die Tage groß untereinander.
// Gezeigt werden immer die nächsten sieben Tage ab heute, so steht nie Vergangenes im Weg.
import {$,esc,D,today,now,plus,diff,fmt,holi,pl,list,icon} from './util.js';
import {S,all} from './store.js';
import {entries,kids,named,me,av,aus,weg,land} from './views.js';
import {CAT} from './content.js';
import {fs} from './flows.js';
import {liste} from './haushalt.js';
import {amTag} from './essen.js';
import {trifft} from './morgen.js';
import {vonselbst} from './tagwechsel.js';
import {termine as geldTermine} from './geld.js';
import {termine as hausTermine} from './zuhause.js';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
const HOCH=6,uhr=t=>`${+t.slice(0,2)}:${t.slice(3)}`,lang=d=>D(d).toLocaleDateString('de-DE',{weekday:'long'}),kurz=d=>D(d).toLocaleDateString('de-DE',{weekday:'short'}).replace('.',''),we=d=>[0,6].includes(D(d).getDay());

/* ---------- Was an den Tagen liegt ---------- */
// Hausarbeit vorausgerechnet: feste Wochentage, alle n Tage und was auf etwas anderes folgt
function hausarbeit(a,n){const T=today(),R=liste(T),G={},tage=(o,tief=0)=>{if(G[o.id])return G[o.id];const l=[],due=o.due<T?T:o.due,e=plus(a,n-1);
  if(o.r==='f'&&o.wa&&tief<4){const p=R.find(x=>x.id===o.nach);l.push(...(p?tage(p,tief+1):[]))}
  else if(o.r==='t'){for(let d=due;d<=e;d=plus(d,1))if(d===due||o.tg.includes(D(d).getDay()||7))l.push(d)}
  else if(o.r==='n'){for(let d=due;d<=e;d=plus(d,Math.max(1,+o.alle||7)))l.push(d)}
  else l.push(due);return G[o.id]=l};
 return d=>R.filter(o=>tage(o).includes(d)).map(o=>o.n)}
export function tage(a=today(),n=7){const T=today(),E=entries(),I=E.filter(e=>e.k==='i'&&e.date),jetzt=now().toTimeString().slice(0,5),H=weg('haushalt')?()=>[]:hausarbeit(a,n),
  X2=[...weg('geld')?[]:geldTermine(T).map(x=>({...x,c:'geld'})),...weg('zuhause')?[]:hausTermine(T).map(x=>({...x,c:'haus'}))];
 return Array.from({length:n},(_,i)=>{const d=plus(a,i),L=[];
  for(const f of E)if(f.k==='f'&&f.date===d&&!weg('ges'))L.push({t:f.title,s:f.age||'',c:'geschenk',gross:1,a:'openf',id:f.id});
  for(const k of kids())if(k.birth<d&&k.birth.slice(5)===d.slice(5)&&!L.some(x=>x.t.includes(k.name)))L.push({t:`${k.name} wird ${+d.slice(0,4)-+k.birth.slice(0,4)}`,c:'geschenk',gross:1});
  if(!weg('feier'))for(const f of all('feier'))if(f.d===d)L.push({t:f.n?`Feier: ${f.n}`:'Feier',z:f.von||'',c:'wir',gross:1,a:'feierauf',id:f.id});
  for(const e of I)if(trifft(e,d))L.push({t:e.title,z:e.time||'',c:CAT[e.cat]?e.cat:'amt',w:e.who,a:'openi',id:e.id,tu:!vonselbst(e),rum:d===T&&!!e.time&&e.time<jetzt});
  for(const x of X2)if(x.date===d)L.push({t:x.title,c:x.c});
  const rang=x=>x.gross?'0':x.z?'1'+x.z:'2';L.sort((x,y)=>rang(x)<rang(y)?-1:rang(x)>rang(y)?1:0);
  const M=weg('essen')?[]:amTag(d).filter(e=>e.w==='e'&&!/f$/.test(e.key)).map(e=>e.n);
  return{d,L,h:holi(d,land())||'',H:H(d),M,alt:d===T?I.filter(e=>e.date<T&&!vonselbst(e)&&(!named()||!e.who||e.who===me()||e.who==='beide')).length:0}})}

/* ---------- Die Türme ---------- */
const satz=W=>{const n=W.reduce((s,t)=>s+t.L.length,0);if(!n)return['Eine freie Woche','Noch steht nichts an.'];const m=Math.max(...W.map(t=>t.L.length)),V=W.filter(t=>t.L.length===m),F=W.filter(t=>!t.L.length),T=today(),wie=d=>d===T?'heute':d===plus(T,1)?'morgen':lang(d);
 return[`${pl(n,'Sache steht','Sachen stehen')} an`,[m>1&&V.length<3?`Am vollsten: ${list(V.map(t=>wie(t.d)))}.`:'',F.length&&F.length<5?`Frei: ${list(F.map(t=>wie(t.d)))}.`:''].filter(Boolean).join(' ')]};
const turm=(t,a)=>{const n=t.L.length,T=today(),gross=t.L.some(x=>x.gross),B=t.L.slice(0,HOCH),name=`${t.d===T?'Heute':lang(t.d)}, ${n?pl(n,'Sache','Sachen'):'frei'}`;
 const in_=`<span class="wot">${n>HOCH?`<em>+${n-HOCH}</em>`:''}${gross?'<svg class="wob" viewBox="0 0 24 30" aria-hidden="true"><path d="M12 20v9" stroke="currentColor" stroke-width="1.600"/><ellipse cx="12" cy="11" rx="8.500" ry="10" fill="var(--geschenk)"/><path d="M10 22h4l-2-3z" fill="var(--geschenk)"/><ellipse cx="9" cy="7.500" rx="2" ry="3" fill="#fff" opacity=".5"/></svg>':''}${B.slice().reverse().map(x=>`<i style="background:var(--${x.c})"${x.rum?' class="rum"':''}></i>`).join('')}</span><span class="won"><b>${kurz(t.d)}</b><strong>${+t.d.slice(8)}</strong></span>`,c=`wos${t.d===T?' heute':''}${we(t.d)||t.h?' we':''}`;
 return a?`<button type="button" class="${c}" data-a="wospring" data-id="${t.d}" aria-label="${name}">${in_}</button>`:`<span class="${c}">${in_}</span>`};
const tuerme=(W,a)=>`<div class="wo${a?'':' mini'}" style="--m:${Math.max(1,Math.min(HOCH,Math.max(...W.map(t=>t.L.length+(t.L.some(x=>x.gross)&&t.L.length<HOCH?1:0)))))}">${W.map(t=>turm(t,a)).join('')}</div>`;

/* ---------- Auf der Startseite ---------- */
export const karte=()=>{if(weg('wochenblick')||aus('wochenbild'))return'';const W=tage(),[a,b]=satz(W);return`<button type="button" class="card wok" data-a="wochenblick" aria-label="Deine Woche: ${esc(a)}. ${esc(b)}"><span class="sp"><b>${a}</b>${icon('right')}</span>${b?`<span class="soft">${esc(b)}</span>`:''}${tuerme(W)}</button>`};
export const stand=()=>[satz(tage())[0]];

/* ---------- Ganze Seite ---------- */
let o=0;
export const blaettern=n=>{o=Math.max(0,Math.min(26,o+ +n));seite(true)};
const von=()=>plus(today(),7*o);
const spanne=(a,e)=>a.slice(0,7)===e.slice(0,7)?`${+a.slice(8)}. bis ${fmt(e,{day:'numeric',month:'long'})}`:`${fmt(a,{day:'numeric',month:'long'})} bis ${fmt(e,{day:'numeric',month:'long'})}`;
const eintrag=x=>{const i=`<span>${esc(x.t)}${x.s?` <small>${esc(x.s)}</small>`:''}</span>${named()&&x.w?av(x.w):''}`,z=x.z?`<span class="woz">${uhr(x.z)}</span>`:x.gross?`<span class="woz">${icon('gift')}</span>`:x.tu?`<button type="button" class="tick" data-a="done" data-id="${esc(x.id)}" aria-label="${esc(x.t)} erledigt"></button>`:'<span></span>';return`<div class="woe${x.gross?' gross':''}${x.rum?' rum':''}" style="--c:var(--${x.c})">${z}${x.a?`<button type="button" class="wox" data-a="${x.a}" data-id="${esc(x.id||'')}">${i}</button>`:`<span class="wox">${i}</span>`}</div>`};
const NAME={termin:'Termine',kind:'Kind',medi:'Medikamente',geld:'Geld',kleid:'Kleidung',haus:'Haushalt',amt:'Ämter',wir:'Für uns',geschenk:'Feste'};
function tagBlock(t){const T=today(),leer=!t.L.length,n=diff(t.d,T);return`<section class="wod${t.d===T?' heute':''}${we(t.d)||t.h?' we':''}${leer?' leer':''}" id="wo_${t.d}" aria-label="${lang(t.d)}"><button type="button" class="wda" data-a="addon" data-id="${t.d}" aria-label="Neuer Eintrag am ${fmt(t.d,{weekday:'long',day:'numeric',month:'long'})}"><b>${n===0?'Heute':kurz(t.d)}</b><strong>${+t.d.slice(8)}</strong></button><div class="wdl">${t.h?`<span class="woh">${esc(t.h)}</span>`:''}${t.alt?`<button type="button" class="woa" data-a="rest">${pl(t.alt,'Sache','Sachen')} von vorher noch offen</button>`:''}${leer?'<span class="wof">Frei</span>':t.L.map(eintrag).join('')}${t.H.length||t.M.length?`<p>${[t.H.length?`${icon('home')}${esc(t.H.slice(0,3).join(', '))}${t.H.length>3?` und ${t.H.length-3} mehr`:''}`:'',t.M.length?`${icon('pot')}${esc(t.M.join(', '))}`:''].filter(Boolean).map(s=>`<span>${s}</span>`).join('')}</p>`:''}</div></section>`}
export function seite(vorn){const offen=$('fs').open&&!!document.querySelector('#fsb [data-plan=woche]');if(!offen&&!vorn)o=0;const y=offen&&!vorn?$('fs').scrollTop:0,a=von(),W=tage(a),[s,b]=satz(W),K=[...new Set(W.flatMap(t=>t.L.map(x=>x.c)))];
 fs(`<div class="hd"><h2>${o?o===1?'Die Woche danach':`In ${o} Wochen`:'Deine Woche'}</h2><button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button></div><div data-plan="woche"></div>
 <div class="sp wok2"><span class="soft">${spanne(a,W[6].d)}</span><span><button type="button" class="ib" data-a="woblatt" data-id="-1" aria-label="Woche davor"${o?'':' disabled'}>${icon('left')}</button><button type="button" class="ib" data-a="woblatt" data-id="1" aria-label="Woche danach">${icon('right')}</button></span></div>
 <div class="wokopf"><p class="wosatz">${s}</p>${b?`<p>${esc(b)}</p>`:''}${tuerme(W,true)}${K.length>1?`<div class="wol">${K.map(c=>`<span><i style="background:var(--${c})"></i>${NAME[c]||CAT[c]?.n||c}</span>`).join('')}</div>`:''}</div>
 <div class="wot2">${W.map(tagBlock).join('')}</div>
 <p class="soft">Tippe auf einen Tag links, um etwas einzutragen.</p><div class="bar">${X('woteil','Als Text teilen')}</div><div style="height:20px"></div>`);$('fs').scrollTop=y}
export function springe(d){const e=$('wo_'+d);if(!e)return;e.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});e.classList.remove('puls');void e.offsetWidth;e.classList.add('puls')}
export const text=()=>{const W=tage(von());return`Unsere Woche, ${spanne(W[0].d,W[6].d)}\n\n`+W.map(t=>`${lang(t.d)}, ${+t.d.slice(8)}.${+t.d.slice(5,7)}.${t.h?` (${t.h})`:''}\n${t.L.length?t.L.map(x=>`- ${x.z?uhr(x.z)+' Uhr: ':''}${x.t}${x.s?`, ${x.s}`:''}${named()&&x.w&&x.w!=='beide'?` (${x.w})`:''}`).join('\n'):'- frei'}`).join('\n\n')};
export const kachelWoche=()=>`<span class="wpic" style="background:var(--skyc)"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="166" rx="104" ry="6" fill="#000" opacity=".1"/>${[[2,'#5675ea','#7fd6c2'],[1,'#ffcb3d'],[4,'#d3124a','#ff7d9c','#5675ea','#b9a2ff'],[2,'#1a7a5c','#ffcb3d'],[3,'#5675ea','#b9a2ff','#ff7d9c'],[1,'#7fd6c2'],[1,'#ffcb3d']].map(([n,...F],i)=>F.map((f,j)=>`<rect x="${19+i*29.500}" y="${140-j*24}" width="25" height="21" rx="6" fill="${f}"/>`).join('')).join('')}<circle cx="100" cy="36" r="13" fill="#ffcb3d"/><circle cx="96" cy="34" r="1.800" fill="#2a1233"/><circle cx="104" cy="34" r="1.800" fill="#2a1233"/><path d="M95.500 39q4.500 4 9 0" fill="none" stroke="#2a1233" stroke-width="1.800" stroke-linecap="round"/></svg></span>`;
