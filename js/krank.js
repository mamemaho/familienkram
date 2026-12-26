// Fieber und Medikamente: jede Messung und jede Gabe ist ein eigener Eintrag, so geht beim Abgleich zweier Handys nichts verloren.
// Die App rechnet nur mit Abständen, die ihr selbst eintragt. Sie nennt keine Dosis.
// Hinweise für die Praxis: Elternleitlinie zum Umgang mit Fieber (DGKJ, 2025).
import {$,esc,D,iso,today,now,plus,fmt,dm,diff,months,num,pl,icon} from './util.js';
import {S,all,put,patch,has} from './store.js';
import {kids,kid,members} from './views.js';
import {show,hd} from './forms.js';
import {hm,her} from './tag.js';
const H=36e5,X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
export const ART={temp:['Temperatur','temp','hot'],med:['Medikament','pille','medi'],note:['Notiz','pen','haus']};
const PILLE='M8.500 3.500h7M9.500 3.500v3h5v-3M7 9.500a3 3 0 0 1 3-3h4a3 3 0 0 1 3 3V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM12 11v5M9.500 13.500h5';
export const bildchen=k=>icon(k==='med'?PILLE:ART[k]?.[1]||'pen');

/* ---------- Daten ---------- */
export const krank=id=>all('krank').filter(x=>x.kid===id&&!x.to).sort((a,b)=>a.from<b.from?-1:1)[0];
export const werte=id=>all('gabe').filter(x=>x.kid===id).sort((a,b)=>a.t-b.t);
// Früher lagen alle Einträge gesammelt in der Krankheit. Beide Handys vergeben dieselbe Kennung, also entsteht nichts doppelt.
export function umzug(){for(const x of all('krank'))if(x.log?.length){for(const l of x.log){const id=`g${x.id}-${l.t}`.slice(0,90);if(!has('gabe',id))put('gabe',id,{kid:x.kid,k:l.k,v:String(l.v??''),m:'',t:l.t,w:l.w||''},x.u)}patch('krank',x.id,{log:[]})}}
export function beginnen(id){const T=today(),k=`${id}:${T}`,o=S.krank[k];put('krank',k,o?{...o,to:''}:{kid:id,from:T,to:'',log:[]})}
// Verschiedene Namen, gleicher Wirkstoff: das übersieht man nachts am leichtesten
export const stoff=n=>/\bibu|nurofen|dolormin.*kind/i.test(n)?'Ibuprofen':/paracet|ben-?u-?ron/i.test(n)?'Paracetamol':'';
const ass=n=>/aspirin|\bass\b|acetylsal/i.test(n),key=n=>stoff(n)||n.trim().toLowerCase();
export const wann=t=>{const d=iso(new Date(t)),T=today();return(d===T?'':d===plus(T,-1)?'gestern ':d===plus(T,1)?'morgen ':fmt(d,{day:'numeric',month:'numeric'})+' ')+hm(t)};
export const um=t=>{const w=wann(t);return w.includes(' ')?w.replace(' ',' um '):'um '+w};
/* Stand je Mittel. Abstand h und Höchstzahl mal stammen aus der letzten Gabe, bei der sie eingetragen wurden, höchstens eine Woche alt. */
export function mittel(id,ohne=''){const n=+now(),L=werte(id).filter(e=>e.k==='med'&&e.id!==ohne&&e.t<=n+6e4),g={};for(const e of L)(g[key(e.v)]??=[]).push(e);
 return Object.entries(g).map(([k,l])=>{const last=l.at(-1),neu=l.filter(e=>n-e.t<7*24*H),h=[...neu].reverse().find(e=>e.h)?.h||0,x=[...neu].reverse().find(e=>e.mal)?.mal||0,tag=l.filter(e=>n-e.t<24*H);
  const a=h?last.t+h*H:0,b=x&&tag.length>=x?tag[tag.length-x].t+24*H:0;return{k,n:last.v,last,h,x,tag:tag.length,ab:Math.max(a,b),voll:b>a}}).sort((a,b)=>b.last.t-a.last.t)}
export const frisch=(id,st=48)=>mittel(id).filter(m=>+now()-m.last.t<st*H);
export const abText=m=>m.ab>+now()?`nach eurer Angabe frühestens wieder ab ${wann(m.ab)} Uhr`:m.h?`der eingetragene Abstand von ${String(m.h).replace('.',',')} Stunden ist um`:'';
export const temp=id=>werte(id).filter(e=>e.k==='temp').at(-1);
const zahl=e=>num(e.v),jung=k=>months(k.birth,today())<3;
// Zwei Fälle, in denen die Leitlinie ohne weitere Zeichen zur Praxis schickt
export function rat(k){const n=+now(),T=werte(k.id).filter(e=>e.k==='temp'&&n-e.t<14*24*H),l=T.at(-1);if(jung(k)&&T.some(e=>n-e.t<24*H&&zahl(e)>=38))return'jung';
 const F=T.filter(e=>zahl(e)>=38.5);if(!l||!F.length||n-F.at(-1).t>24*H)return'';let a=F.at(-1).t;for(let i=F.length-2;i>=0;i--){if(a-F[i].t>30*H)break;a=F[i].t}return F.at(-1).t-a>72*H?'lang':''}

/* ---------- Seite ---------- */
const tel=`<div class="bar"><a class="btn dk" href="tel:116117">116117 anrufen</a><a class="btn wh" href="tel:112">112 im Notfall</a></div>`;
const RAT={jung:k=>`<div class="card rose alarm"><h3>Bitte jetzt ärztlich abklären</h3><p>${esc(k.name)} ist unter drei Monate alt. In diesem Alter gehört Fieber ab 38 °C sofort in ärztliche Hände. Ist die Praxis zu, hilft der Bereitschaftsdienst.</p>${tel}</div>`,lang:k=>`<div class="card rose alarm"><h3>Mehr als drei Tage Fieber</h3><p>Dann soll laut Leitlinie eine Ärztin oder ein Arzt draufschauen, auch wenn es ${esc(k.name)} zwischendurch besser geht.</p>${tel}</div>`};
export const ratKarte=k=>RAT[rat(k)]?.(k)||'';
const medZeile=m=>`<li class="mz${m.ab>+now()?' wart':''}"><span class="wi">${bildchen('med')}</span><div><b>${esc(m.n)}${m.last.m?`, ${esc(m.last.m)}`:''}</b><span>${her(m.last.t)}, ${um(m.last.t)} Uhr${m.last.w?` von ${esc(m.last.w)}`:''}</span>${abText(m)?`<strong>${abText(m)[0].toUpperCase()+abText(m).slice(1)}.</strong>`:''}<small>${m.tag?m.x?`${m.tag} von höchstens ${m.x} Gaben in 24 Stunden`:`${m.tag}‑mal in den letzten 24 Stunden`:'In den letzten 24 Stunden nicht gegeben'}${stoff(m.n)&&stoff(m.n).toLowerCase()!==m.n.trim().toLowerCase()?`. Wirkstoff ${stoff(m.n)}`:''}</small></div></li>`;
// Kurve der letzten drei Tage, Medikamente als Striche
export function kurve(k,L,n=+now()){const T=L.filter(e=>e.k==='temp'&&zahl(e)>=34&&zahl(e)<=43);if(T.length<2)return'';const von=Math.max(T[0].t,T.at(-1).t-72*H),P=T.filter(e=>e.t>=von),bis=Math.max(P.at(-1).t,...L.filter(e=>e.k==='med'&&e.t<=n).map(e=>e.t));if(P.length<2)return'';
 const lo=Math.min(36.5,...P.map(zahl)),hi=Math.max(39.5,...P.map(zahl)),W=Math.max(bis-von,3*H),x=t=>34+(t-von)/W*312,y=v=>18+(hi-v)/(hi-lo)*104,gr=jung(k)?38:38.5,max=P.reduce((a,e)=>zahl(e)>zahl(a)?e:a);
 const q=[];for(let v=Math.ceil(lo);v<=hi;v++)q.push(v);const st=W>30*H?24:W>12*H?6:3,ti=[],d=new Date(von);d.setMinutes(0,0,0);d.setHours(st===24?24:Math.ceil((d.getHours()+.01)/st)*st);for(let i=0;i<30&&+d<=bis;i++){ti.push(+d);d.setHours(d.getHours()+st)}
 return`<svg class="kurve" viewBox="0 0 360 158" role="img" aria-label="Temperaturverlauf, höchster Wert ${esc(max.v)} Grad, zuletzt ${esc(P.at(-1).v)} Grad">${q.map(v=>`<path d="M34 ${y(v).toFixed(1)}H346" stroke="var(--line)" stroke-width="1"/><text x="27" y="${(y(v)+4).toFixed(1)}" text-anchor="end">${v}</text>`).join('')}<path d="M34 ${y(gr).toFixed(1)}H346" stroke="var(--hot)" stroke-width="1.500" stroke-dasharray="4 5"/>${ti.map(t=>`<text x="${x(t).toFixed(1)}" y="152" text-anchor="middle">${st===24?new Date(t).toLocaleDateString('de-DE',{weekday:'short'}):new Date(t).getHours()+' Uhr'}</text>`).join('')}
 ${L.filter(e=>e.k==='med'&&e.t>=von&&e.t<=bis).map(e=>`<path d="M${x(e.t).toFixed(1)} 126v10" stroke="var(--medi)" stroke-width="5" stroke-linecap="round"/>`).join('')}<path d="M${P.map(e=>`${x(e.t).toFixed(1)} ${y(zahl(e)).toFixed(1)}`).join('L')}" fill="none" stroke="var(--hot)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>${P.map(e=>`<circle cx="${x(e.t).toFixed(1)}" cy="${y(zahl(e)).toFixed(1)}" r="4.500" fill="var(--card)" stroke="var(--hot)" stroke-width="3"/>`).join('')}<text class="mx" x="${Math.min(330,Math.max(50,x(max.t))).toFixed(1)}" y="${(y(zahl(max))-10).toFixed(1)}" text-anchor="middle">${esc(max.v)}</text></svg>`}
const zeile=e=>`<li class="row"><span class="ic" style="--c:var(--${ART[e.k][2]})">${bildchen(e.k)}</span><button type="button" class="main" data-a="gabe" data-id="${esc(e.id)}"><b>${esc(e.k==='temp'?e.v+' °C':e.v)}${e.m?`, ${esc(e.m)}`:''}</b><small>${hm(e.t)} Uhr${e.w?`, ${esc(e.w)}`:''}</small></button></li>`;
const nachTag=L=>{const g={};for(const e of[...L].reverse())(g[iso(new Date(e.t))]??=[]).push(e);return Object.entries(g).map(([d,l])=>`<h3 class="gtag">${d===today()?'Heute':d===plus(today(),-1)?'Gestern':fmt(d,{weekday:'long',day:'numeric',month:'long'})}</h3><ul class="rows">${l.map(zeile).join('')}</ul>`).join('')};
const knoepfe=`<div class="tri">${['temp','med','note'].map(k=>`<button type="button" data-a="sick" data-id="${k}">${bildchen(k)}<b>${ART[k][0]}</b></button>`).join('')}</div>`;
const inFall=(a,L)=>L.filter(e=>{const d=iso(new Date(e.t));return d>=plus(a.from,-1)&&(!a.to||d<=a.to)});
export function seite(k){const a=krank(k.id),n=+now(),L=werte(k.id),nah=a?inFall(a,L):L.filter(e=>n-e.t<48*H),t=temp(k.id),M=frisch(k.id),letzt=nah.at(-1)?.t||(a?+D(a.from):n);
 let o=ratKarte(k)+`<div class="card rose live">${a?`<h3>${esc(k.name)} ist krank seit ${fmt(a.from,dm)}</h3>`:`<h3>${esc(k.name)} ist krank?</h3><p>Ein Tipp für Temperatur oder Medikament. Wann, was und von wem steht dann für euch beide und für die Praxis da.</p>`}${t&&n-t.t<48*H?`<p class="grad"><b>${esc(t.v)} °C</b><span>${her(t.t)}, ${um(t.t)} Uhr</span></p>`:''}${knoepfe}</div>`;
 if(M.length)o+=`<h2>Zuletzt gegeben</h2><ul class="rows wz live">${M.map(medZeile).join('')}</ul><p class="soft" style="margin-top:10px">Hier steht, was auf diesem Handy eingetragen oder abgeglichen ist. Sprecht euch vor der nächsten Gabe kurz ab. Dosis und Abstand nennt die Packung oder die Praxis.</p>`;
 if(nah.length){const c=kurve(k,nah);o+=`<h2>Verlauf</h2>${c?`<div class="card" style="padding:12px 10px 8px">${c}<p class="soft kl">Gestrichelt: Fieber ab ${jung(k)?'38':'38,5'} °C${nah.some(e=>e.k==='med')?', türkise Striche: Medikament':''}</p></div>`:''}${nachTag(nah)}`}
 if(a||nah.length)o+=`<div class="bar">${nah.length?X('sickshare','Verlauf verschicken',k.id):''}${a?X('sickend',n-letzt>60*H?'Wieder gesund?':'Wieder gesund',k.id,n-letzt>60*H?'go':''):''}</div>`;
 return o+`<details${jung(k)?' open':''}><summary>Wann in die Praxis?</summary><ul class="pkt"><li>Unter drei Monaten: ab 38 °C sofort.</li><li>Fieber länger als drei Tage.</li><li>Sehr schläfrig, verwirrt oder kaum ansprechbar.</li><li>Trinkt nicht, die Windel bleibt mehr als zwölf Stunden trocken.</li><li>Atmet sehr schnell oder schwer.</li><li>Schrilles Schreien, starke Schmerzen, empfindlich bei jeder Berührung.</li><li>Flecken auf der Haut, die beim Draufdrücken mit einem Glas nicht verschwinden: sofort 112.</li><li>Der erste Fieberkrampf.</li><li>Immer, wenn ihr unsicher seid.</li></ul><p class="soft">Fieber heißt: ab 38,5 °C, unter drei Monaten ab 38 °C, bei Babys im Po gemessen. Die Höhe allein ist kein Grund, es zu senken. Fiebermittel helfen, wenn das Kind Schmerzen hat oder leidet. Nach der <a href="https://www.kinderaerzte-im-netz.de/media/68b19e8bb49d38294c4c9b6c/source/fieber-leitlinie-fur-eltern..pdf" target="_blank" rel="noopener">Elternleitlinie Fieber</a> der Kinder- und Jugendmediziner, 2025.</p></details>`}
export function frueher(k){const old=all('krank').filter(x=>x.kid===k.id&&x.to).sort((a,b)=>a.from<b.from?1:-1),L=werte(k.id);return old.length?`<h2>Früher</h2><ul class="rows">${old.map(x=>{const n=inFall(x,L).length;return`<li class="row" style="grid-template-columns:minmax(0,1fr) auto"><button type="button" class="main" data-a="sickalt" data-id="${esc(x.id)}"><b>${x.from===x.to?fmt(x.from,dm):`${fmt(x.from,dm)} bis ${fmt(x.to,dm)}`}</b><small>${pl(n,'Eintrag','Einträge')}</small></button><span class="soft">${icon('right','chev')}</span></li>`}).join('')}</ul>`:''}
export function alt(id){const a=S.krank[id],k=a&&S.kinder[a.kid];if(!k)return;const L=inFall(a,werte(a.kid)),kk={...k,id:a.kid};show('sickalt',id,`${hd(`Krank ${a.from===a.to?'am':'ab'} ${fmt(a.from,dm)}`)}${L.length?(c=>c?`<div class="card" style="padding:12px 10px 8px">${c}</div>`:'')(kurve(kk,L,L.at(-1).t))+nachTag(L):'<p>Keine Einträge.</p>'}<div class="bar">${L.length?X('sickshare','Verlauf verschicken',a.kid+'|'+id):''}${X('sickweg','Löschen',id)}</div>`)}
export function text(kidId,fall=''){const k=S.kinder[kidId],a=fall?S.krank[fall]:krank(kidId),L=a?inFall(a,werte(kidId)):werte(kidId).filter(e=>+now()-e.t<48*H);let d='';
 return`${k.name}, geboren ${D(k.birth).toLocaleDateString('de-DE')}${a?`, krank ${a.to?`von ${fmt(a.from,dm)} bis ${fmt(a.to,dm)}`:`seit ${fmt(a.from,dm)}`}`:''}\n`+L.map(e=>{const t=iso(new Date(e.t)),h=t===d?'':`\n${fmt(t,{weekday:'long',day:'numeric',month:'long'})}\n`;d=t;return`${h}${hm(e.t)} ${e.k==='temp'?e.v+' °C':e.k==='med'?`Medikament: ${e.v}${e.m?`, ${e.m}`:''}`:e.v}`}).join('\n')}

/* ---------- Eintragen ---------- */
const lokal=t=>{const d=new Date(t);return new Date(t-d.getTimezoneOffset()*6e4).toISOString().slice(0,16)};
let F=null; // {id, k, kid}
export function form(x,kidId){const o=S.gabe[x],k=o?o.k:x,kd=o?o.kid:kidId||kid()?.id;if(!kd||!ART[k])return;F={id:o?x:'',k,kid:kd};
 const N=mittel(kd,F.id),mehr=kids().length>1?` für ${esc(S.kinder[kd].name)}`:'';
 show('gabe',o?x:'',`${hd((o?`${ART[k][0]} ändern`:ART[k][0])+mehr)}${k==='temp'?`<label>Grad Celsius<input id="v" class="gross" required maxlength="5" inputmode="decimal" placeholder="38,4" value="${esc(o?.v)}" enterkeyhint="done"></label>`:
 k==='note'?`<label>Was ist euch aufgefallen?<textarea id="v" required maxlength="200" placeholder="Trinkt wenig, Ausschlag am Bauch">${esc(o?.v)}</textarea></label>`:
 `${N.length&&!o?`<div class="chips medc" aria-label="Schon einmal gegeben">${N.slice(0,6).map(m=>`<button type="button" class="btn" data-a="mittel" data-id="${esc(m.n)}">${esc(m.n)}</button>`).join('')}</div>`:''}<label>Mittel<input id="v" required maxlength="80" placeholder="Name auf der Packung" value="${esc(o?.v)}" autocapitalize="words"></label><div id="mh" aria-live="polite"></div>
 <label>Menge<input id="m" maxlength="60" placeholder="Laut Packung oder Praxis" value="${esc(o?.m)}"></label><div id="ml"></div>
 <div class="two"><label>Abstand in Stunden<input id="h" inputmode="decimal" maxlength="4" value="${esc(o?.h?String(o.h).replace('.',','):'')}" placeholder="freiwillig"></label><label>Höchstens am Tag<input id="x" inputmode="numeric" maxlength="2" value="${esc(o?.mal||'')}" placeholder="freiwillig"></label></div><p class="soft">Beides steht auf der Packung oder kommt von der Praxis. Dann zeigt die App, ab wann die nächste Gabe frühestens möglich ist.</p>`}
 <label>Wann<input id="tm" type="datetime-local" required value="${lokal(o?o.t:Date.now())}"></label><div class="bar"><button class="btn go">${o?'Speichern':'Eintragen'}</button>${o?X('gabedel','Löschen',x):''}</div>`);
 if(k==='med')tipp();if(!o&&(k!=='med'||!N.length))$('v').focus()}
export function nimm(n){const m=mittel(F.kid).find(m=>m.n===n);$('v').value=n;$('m').value='';if(m){$('h').value=m.h?String(m.h).replace('.',','):'';$('x').value=m.x||''}tipp();$('m').focus()}
export const menge=t=>{$('m').value=t;tipp()};
// Beim Tippen prüfen: Wann war die letzte Gabe, auch unter anderem Namen?
export function tipp(){if(!F||F.k!=='med'||!$('mh'))return;const n=$('v').value.trim(),m=n?mittel(F.kid,F.id).find(m=>m.k===key(n)):null,o=[],t=+now();
 if(ass(n))o.push('Acetylsalicylsäure ist bei Kindern mit Fieber nur auf ausdrücklichen ärztlichen Rat erlaubt, wegen des seltenen Reye-Syndroms.');
 if(m&&t-m.last.t<48*H)o.push(`${m.n.trim().toLowerCase()!==n.toLowerCase()&&stoff(n)?`${esc(m.n)} enthält denselben Wirkstoff, ${stoff(n)}. `:''}Zuletzt ${her(m.last.t)}, ${um(m.last.t)} Uhr${m.last.w?` von ${esc(m.last.w)}`:''}${m.last.m?`, ${esc(m.last.m)}`:''}. ${m.tag}‑mal in 24 Stunden.${m.ab>t?` ${abText(m)[0].toUpperCase()+abText(m).slice(1)}.`:''}`);
 $('mh').innerHTML=o.map(x=>`<p class="mhin${ass(n)||m?.ab>t?' wart':''}">${x}</p>`).join('');
 // Die Menge nur anbieten, wenn sie aus den letzten sieben Tagen stammt
 $('ml').innerHTML=m?.last.m&&t-m.last.t<7*24*H&&$('m').value!==m.last.m&&m.n.trim().toLowerCase()===n.toLowerCase()?`<button type="button" class="btn sm" style="margin-top:8px" data-a="menge" data-id="${esc(m.last.m)}">Wie zuletzt: ${esc(m.last.m)}</button>`:''}
// Gibt einen Fehlertext zurück oder {weg, rat}
export function speichere(v,wer){const f=F;if(!f)return{};const t=v.tm?+new Date(v.tm):Date.now();if(!t)return{f:'Bitte noch die Uhrzeit wählen.'};if(t>+now()+12e4)return{f:'Die Uhrzeit liegt in der Zukunft.'};
 const o=f.id&&S.gabe[f.id],id=f.id||'g'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),d={kid:f.kid,k:f.k,t,w:o?o.w:wer,v:v.v.trim(),m:''};if(!d.v)return{f:'Es fehlt noch etwas.'};
 // Unverändert gelassene Minuten behalten ihre Sekunden, sonst springt die Reihenfolge
 if(o&&lokal(o.t)===v.tm)d.t=o.t;else if(!o&&t>+now()-6e4)d.t=Math.min(Date.now(),+now());
 if(f.k==='temp'){let z=num(d.v);if(z>=300&&z<=450)z/=10;if(z<30||z>44)return{f:'Das sieht nicht nach einer Temperatur aus. Gemeint sind Grad Celsius, zum Beispiel 38,4.'};d.v=z.toFixed(1).replace('.',',')}
 if(f.k==='med'){d.m=(v.m||'').trim();const h=num(v.h),x=Math.round(num(v.x));if(h>0&&h<=48)d.h=h;if(x>0&&x<=12)d.mal=x}
 put('gabe',id,d);let a='';if(!o&&!krank(f.kid)&&(f.k!=='temp'||num(d.v)>=(jung(S.kinder[f.kid])?38:38.5))&&iso(new Date(t))>=plus(today(),-1)){a=`${f.kid}:${today()}`;beginnen(f.kid)}F=null;
 return{id,kid:f.kid,d,weg:()=>{put('gabe',id,o||null);if(a)put('krank',a,null)}}}
export const vonFall=i=>{const a=S.krank[i];return a?inFall(a,werte(a.kid)):[]};
export const ratBlatt=k=>show('rat','',`${hd('Fieber')}${ratKarte(k)}`);
