// Termine an den Apple Kalender übergeben. Eine Web-App darf dort nicht selbst schreiben, der Kurzbefehl „Familienkram“ schon.
import {$,esc,D,today,nah,long,fmt} from './util.js';
import {S,all,dev,setDev,patch} from './store.js';
import {ios,alone,base} from './sync.js';
import {show,hd} from './forms.js';
const NAME='Familienkram';
// Öffentlicher iCloud-Link zum fertigen Kurzbefehl. Leer, solange es ihn noch nicht gibt
const LINK='';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
export const marke=i=>[i.date,i.time||'',i.title].join('|');
export const drin=i=>i.ak===marke(i)||dev().exp?.[i.id]===marke(i);
export const weg=()=>dev().kw||'';
// Echte Termine, keine Aufgaben mit Datum. „Termin machen“ beim Kinderarzt ist noch keiner
const art=(cat,time,step)=>cat==='termin'||cat==='wir'||!!time||cat==='kind'&&+step>=1;
export const istTermin=i=>!!i.date&&i.date>=today()&&!i.done&&!i.cal&&art(i.cat,i.time,i.step);
export const an=()=>ios()&&weg()!=='n';
export const offen=()=>!an()||!weg()?[]:all('items').filter(i=>istTermin(i)&&!i.akn&&!drin(i)).sort((a,b)=>(a.date+a.time)<(b.date+b.time)?-1:1);
const wann=(d,t)=>`${nah(d,long)}${t?`, ${+t.slice(0,2)}${t.slice(3)==='00'?'':':'+t.slice(3)} Uhr`:''}`;
const alt=i=>{const[d,t]=(i.ak||'||').split('|');return d?wann(d,t):''};

/* ---------- Im Eintrag ---------- */
export function feld(i){if(!an()||i.cal)return'';
 if(i.id&&i.date&&drin(i))return'<p class="soft" id="l_ak" data-fest="1" style="margin-top:14px">✓ An den Apple Kalender übergeben</p>';
 return`<div id="l_ak"><label class="ck" style="margin-top:14px"><input type="checkbox" id="ak"${i.akn?'':' checked'}>In Apple Kalender übergeben</label>${i.ak?`<p class="soft" style="margin:0">Dort steht noch: ${esc(alt(i))}</p>`:''}</div>`}
export function sync(){const l=$('l_ak');if(l&&!l.dataset.fest)l.hidden=!art($('cat').value,$('time').value,$('step').value)||!!$('date').value&&$('date').value<today()}

/* ---------- Übergeben ---------- */
const z=n=>String(n).padStart(2,'0');
const iso=d=>{const o=-d.getTimezoneOffset(),a=Math.abs(o);return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}:00${o<0?'-':'+'}${z(a/60|0)}:${z(a%60)}`};
// Ganze Tage und Wiederholungen kann der Kurzbefehl nicht, die gehen über Safari
export const kurz=i=>weg()==='k'&&!!i.time&&!i.repeat;
export function adresse(i){const a=D(i.date);a.setHours(+i.time.slice(0,2),+i.time.slice(3),0,0);const e=new Date(+a+(+i.dur||60)*6e4),q=`run-shortcut?name=${encodeURIComponent(NAME)}&input=text&text=${encodeURIComponent(JSON.stringify({titel:i.title,start:iso(a),ende:iso(e),notiz:i.note||''}))}`;
 // Danach öffnet das iPhone wieder die App. Es hängt das Ergebnis an die Adresse an, deshalb nur, wenn die Seite aus dem eigenen Speicher kommt und nicht aus dem Netz
 return alone()&&navigator.serviceWorker?.controller?`shortcuts://x-callback-url/${q}&x-success=${encodeURIComponent(base().replace(/^https?:/,'webapp:'))}`:`shortcuts://${q}`}
const oeffne=u=>{const a=document.createElement('a');a.href=u;document.body.append(a);a.click();a.remove()};
export function starte(id){const i={...S.items[id],id};setDev({akp:{id,t:Date.now(),v:i.ak||''}});patch('items',id,{ak:marke(i),akn:0});oeffne(adresse(i))}
// Nach der Rückkehr einmal melden. Ob der Kurzbefehl wirklich fertig wurde, erfährt die App nicht
export function zurueck(melde){const p=dev().akp;if(!p)return;setDev({akp:null});if(Date.now()-p.t<9e5&&S.items[p.id])melde(p)}

/* ---------- Blätter ---------- */
const anleitung=()=>{const u=base()+'kalendertest/';return`<a class="btn full" target="_blank" rel="noopener" href="${esc(alone()?u.replace(/^https:/,'x-safari-https:'):u)}">So richtest du ihn ein</a>`};
const SP='<div class="bar" style="flex-direction:column">';
export function wahl(id=''){show('akwahl',id,`${hd('In den Apple Kalender')}<p>Am schnellsten geht es mit einem Kurzbefehl: Du speicherst den Termin, und er steht im Kalender. Das richtest du auf diesem iPhone einmal ein.</p>
 ${SP}${LINK?`<a class="btn go full" href="${esc(LINK)}">1. Kurzbefehl hinzufügen</a>${X('akw','2. Fertig, so machen wir es','k','dk full')}`:`${X('akw','Ich habe den Kurzbefehl „Familienkram“','k','go full')}${anleitung()}`}${X('akw','Ohne Kurzbefehl, über Safari','s','full')}${X('akw','Termine nicht übergeben','n','full')}</div>
 <p class="soft">Welcher Kalender es ist, stellst du im Kurzbefehl ein. Liegt er in iCloud, stehen die Termine auch dort. Ändern kannst du das später in den Einstellungen.</p>`)}
export function geaendert(id){const i={...S.items[id],id};show('akneu',id,`${hd('Termin geändert')}<p>Im Apple Kalender steht noch der alte: <b>${esc(alt(i))}</b>. Die App kann ihn dort nicht ändern.</p>
 ${SP}<a class="btn full" href="calshow:${Math.round((+D(i.ak.split('|')[0])-Date.UTC(2001,0,1))/1000)+43200}">1. Kalender öffnen und den alten löschen</a>${X('akgo','2. Neu übergeben',id,'go full')}${X('close','So lassen','','full')}</div>`)}
export function hilfe(id){show('akhilfe',id,`${hd('Nicht im Kalender?')}<p>Meist liegt es an einem von diesen Punkten:</p><ul class="pkt"><li>Der Termin steht in einem anderen Kalender. Den stellst du im Kurzbefehl ein.</li><li>Der Kurzbefehl heißt nicht genau „${NAME}“.</li><li>Er darf noch nicht in den Kalender schreiben. Das fragt das iPhone beim ersten Mal.</li></ul>
 ${SP}${X('akgo','Noch einmal versuchen',id,'go full')}${X('aksafari','Über Safari übergeben',id,'full')}${X('aknicht','Als nicht übergeben merken',id,'full')}</div>`)}
export function liste(){const L=offen();show('akliste','',`${hd('Noch nicht im Kalender')}${L.length?`<ul class="rows">${L.map(i=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto"><span class="main"><b>${esc(i.title)}</b><small>${fmt(i.date)}${i.time?`, ${esc(i.time)} Uhr`:''}${i.ak?' · geändert':''}</small></span>${X('akgo','Übergeben',i.id,'sm')}</li>`).join('')}</ul>${L.length>1?`<div class="bar">${X('akalle','Alle auf einmal über Safari','','dk')}</div>`:''}<div class="bar">${X('aklass','Liste leeren')}</div><p class="soft">Stehen sie schon im Kalender, leere die Liste. Dann fragt die App nicht mehr danach.</p>`:'<p>Alle Termine sind übergeben.</p>'}`)}
export const karte=()=>{const n=offen().length;return n?`<div class="card tint" style="margin-top:14px"><h3>${n===1?'Ein Termin ist':n+' Termine sind'} noch nicht im Apple Kalender</h3><div class="bar">${X('akliste','Ansehen','','wh')}</div></div>`:''};
export const einstellung=()=>ios()?`<h3 style="margin-top:30px">Apple Kalender</h3><p>${{k:'Neue Termine gehen mit dem Kurzbefehl in den Kalender.',s:'Neue Termine gehen über Safari in den Kalender.',n:'Neue Termine bleiben nur in dieser App.'}[weg()]||'Beim ersten Termin fragt die App, wie sie ihn übergeben soll.'}</p><div class="bar">${X('akwahl',weg()?'Ändern':'Jetzt einrichten')}${X('bildform','Termine aus Screenshots holen')}</div>`:'';
