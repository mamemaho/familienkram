// Aussuchen, was zu sehen ist: Favoriten, Funktionen, Leiste unten und die Seite Heute. Wirkt sofort und nur auf diesem Handy.
import {$,esc,icon} from './util.js';
import {dev,setDev} from './store.js';
import {fs} from './flows.js';
import {opt} from './forms.js';
import {WERK,ALLE,STARTAUS,TABS,LMAX,PHASE,aus,weg,werkDa,favs,leiste,tabDa,lage,kids} from './views.js';
let S='fav';
const knopf=(k,n,an,a='anaus',x='')=>`<button type="button" class="sw" role="switch" aria-checked="${an}" data-a="${a}" data-id="${esc(k)}"><span class="main"><b>${n}</b>${x?`<small>${x}</small>`:''}</span><i></i></button>`;
const kurz=t=>`<span class="tkb">${t[2]()}</span>`;
function favSeite(){const A=ALLE(),F=favs(),f=F.map(k=>A.find(t=>t[0]===k));
 return`<p>Das siehst du, sobald du die App öffnest.</p>${f.length?`<div class="tkl">${f.map((t,i)=>`<div class="tkz fz">${kurz(t)}<b>${t[3]}</b><button type="button" class="ib" data-a="favhoch" data-id="${t[0]}" aria-label="${t[3]} nach oben"${i?'':' disabled'}>${icon('M6 15l6-6 6 6')}</button><button type="button" class="ib" data-a="favtief" data-id="${t[0]}" aria-label="${t[3]} nach unten"${i<f.length-1?'':' disabled'}>${icon('M6 9l6 6 6-6')}</button><button type="button" class="ib" data-a="favan" data-id="${t[0]}" aria-label="${t[3]} aus den Favoriten nehmen">${icon('x')}</button></div>`).join('')}</div>`:'<div class="card tint"><p style="margin:0">Noch nichts ausgesucht. Tippe unten auf das, was du oft brauchst.</p></div>'}
 ${WERK.map(([g,l])=>{const x=l.filter(t=>!F.includes(t[0])&&!weg(t[0])&&werkDa(t[0]));return x.length?`<h3 class="koh">${g}</h3><div class="wahl">${x.map(t=>`<button type="button" class="btn" data-a="favan" data-id="${t[0]}" aria-label="${t[3]} zu den Favoriten">${icon('plus')}${t[3]}</button>`).join('')}</div>`:''}).join('')}`}
function alleSeite(){const K=kids().length;
 return`<p>Was du ausschaltest, verschwindet überall und erinnert auch nicht mehr. Eure Einträge bleiben erhalten und sind beim Einschalten wieder da.</p>${WERK.map(([g,l],i)=>{const x=l.filter(t=>werkDa(t[0]));if(!x.length)return'';const an=x.filter(t=>!weg(t[0])).length;return`<div class="sp gk"><h3>${g}</h3><button type="button" class="link" data-a="gruppe" data-id="${i}|${an?0:1}">${an?'Alle aus':'Alle an'}</button></div><div class="tkl">${x.map(t=>knopf('t_'+t[0],t[3],!weg(t[0]),'anaus',t[0]==='vor'?'Erinnert an U-Untersuchungen und Impfungen':t[4])).join('')}</div>`}).join('')}${K?'':'<p class="soft" style="margin-top:14px">Sobald ein Kind eingetragen ist, kommen die Funktionen rund ums Kind dazu.</p>'}`}
function ansichtSeite(){const L=leiste();
 return`<h3 class="koh">Leiste unten</h3><p class="soft">„Favoriten“ ist immer da. Dazu passen bis zu ${LMAX}.</p><div class="tkl">${TABS.filter(t=>t[0]!=='fav').map(([k,n])=>tabDa(k)?knopf(k,n,L.includes(k),'leistean'):`<div class="sw zu"><span class="main"><b>${n}</b><small>Alle Funktionen darin sind aus</small></span></div>`).join('')}</div>
 <h3 class="koh">Auf der Seite „Heute“</h3><p class="soft">Was fällig ist, steht dort immer.</p><div class="tkl">${STARTAUS.map(([k,n])=>knopf(k,n,!aus(k))).join('')}</div>
 <h3 class="koh">Lebensphase</h3><p class="soft">Danach richten sich die vorgeschlagenen Favoriten und wie voll „Heute“ ist.</p><select id="an_p" aria-label="Lebensphase">${opt([['','Von selbst erkennen'+(dev().phase?'':`: ${PHASE[lage()]}`)],...Object.entries(PHASE)],dev().phase||'')}</select>`}
export function seite(s){const y=$('fs').open&&(!s||s===S)&&document.querySelector('#fsb [data-plan=auswahl]')?$('fs').scrollTop:0,z=document.activeElement?.closest?.('#fsb [data-a]'),zi=z&&[z.dataset.a,z.dataset.id];if(s)S=s;
 fs(`<div class="wtop"><div class="hd"><h2>Aussuchen</h2><button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button></div><div class="seg" role="group" aria-label="Bereich" style="margin-top:4px">${[['fav','Favoriten'],['alle','Funktionen'],['ansicht','Ansicht']].map(([k,n])=>`<button type="button" class="${k===S?'on':''}" aria-pressed="${k===S}" data-a="anpassen" data-id="${k}">${n}</button>`).join('')}</div></div><div data-plan="auswahl"></div>${{fav:favSeite,alle:alleSeite,ansicht:ansichtSeite}[S]()}<div class="grow"></div><div class="foot"><button type="button" class="btn go" data-a="fsclose">Fertig</button></div>`);
 $('fs').scrollTop=y;if(zi)[...document.querySelectorAll('#fsb [data-a]')].find(e=>e.dataset.a===zi[0]&&e.dataset.id===zi[1])?.focus({preventScroll:true})}
/* ---------- Ändern ---------- */
export const setze=o=>setDev({an:{...dev().an,...o}});
export const schalte=k=>setze({[k]:aus(k)?1:0});
export const gruppe=x=>{const[i,v]=x.split('|');setze(Object.fromEntries(WERK[+i][1].filter(t=>werkDa(t[0])).map(t=>['t_'+t[0],+v])))};
// Gespeichert bleibt auch, was gerade ausgeschaltet ist, damit es beim Einschalten an seinen Platz zurückkehrt
const roh=()=>[...dev().fav||favs()];
export function stern(k){const L=roh(),da=favs().includes(k),l=L.filter(x=>x!==k);if(!da)l.push(k);setDev({fav:l,...(!da&&weg(k)?{an:{...dev().an,['t_'+k]:1}}:{})});return!da}
export function schiebe(k,n){const F=favs(),b=F[F.indexOf(k)+n],L=roh(),i=L.indexOf(k),j=L.indexOf(b);if(!b||i<0||j<0)return;[L[i],L[j]]=[L[j],L[i]];setDev({fav:L})}
export function leisteAn(k){const L=leiste(),da=L.includes(k);if(!da&&L.filter(tabDa).length>=LMAX)return false;setDev({leiste:da?L.filter(x=>x!==k):[...L.filter(tabDa),k]});return true}
