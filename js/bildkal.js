// Termine aus Bildschirmfotos einer Kalenderliste. Gelesen wird auf dem Gerät, die Bilder gehen nirgendwohin und werden nicht gespeichert.
import {$,esc,D,today,diff,nah,long,pl,isD,icon} from './util.js';
import {S,all,put} from './store.js';
import {members} from './views.js';
import {show,hd,sheet,opt} from './forms.js';
import {marke} from './uebergabe.js';
const MO=['jan','feb','mär','apr','mai','jun','jul','aug','sep','okt','nov','dez'],WT=['so','mo','di','mi','do','fr','sa'];
const WTG='(sonntag|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonnabend|so|mo|di|mi|do|fr|sa)\\b\\.?',MON='(jan|feb|m[äa]r|mrz|apr|mai|jun|jul|aug|sep|okt|nov|dez)[a-zä]*\\.?';
const TAG=new RegExp(`^(?:heute|morgen|gestern)?[\\s,–—-]*(?:${WTG})?[\\s,.–—-]*(\\d{1,2})[.,]?\\s*${MON}[\\s,]*(\\d{4})?(?:\\s*[,–—-]\\s*(?:heute|morgen))?$`,'i'),TAG2=new RegExp(`^(?:${WTG})?[\\s,.–—-]*(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4}|\\d{2})?$`,'i');
const UHR='([01]?\\d|2[0-4])[:.]([0-5]\\d)',BIS='\\s*(?:[–—-]|bis)+\\s*',GANZ='ganz\\s?t[äa]gig|ganztags|ganzt\\.?';
const z=(h,m)=>`${String(+h%24).padStart(2,'0')}:${m}`;
// Farbpunkte, Striche und Pfeile liest die Texterkennung gern als Zeichen mit
const putz=s=>s.replace(/^[\s|©®@•●○<>‹›=_~*°"'„“`´[\]{}\\/—–\-+.,:;!]+/,'').replace(/[\s|©®@•●○<>‹›=_~*°"„`´[\]{}\\/—–\-+,:;]+$/,'').replace(/\s+/g,' ').trim();
/* Welches Jahr gemeint ist: der Wochentag entscheidet, sonst das nächstliegende */
export function datum(s){s=s.trim();let m=TAG.exec(s),t,mo,j,w;if(m){[,w,t,mo,j]=m;mo=mo.toLowerCase().replace('mar','mär').replace('mrz','mär');mo=MO.indexOf(mo.slice(0,3))+1}else if(m=TAG2.exec(s)){[,w,t,mo,j]=m;if(j?.length===2)j='20'+j}else return null;
 const T=today(),Y=+T.slice(0,4),d=y=>`${y}-${String(mo).padStart(2,'0')}-${String(t).padStart(2,'0')}`,wd=w&&WT.indexOf(w.toLowerCase().slice(0,2)),ok=x=>isD(x)&&(!w||D(x).getDay()===wd);
 if(j){const x=d(j);return isD(x)?{d:x,ok:ok(x)}:null}
 const L=[Y,Y+1,Y-1].map(d).filter(isD).sort((a,b)=>Math.abs(diff(a,T))-Math.abs(diff(b,T)));if(!L.length)return null;const x=L.find(ok);return{d:x||L[0],ok:!!x}}

/* ---------- Aus Wörtern mit Ort auf dem Bild werden Termine ---------- */
// W: [{t,x0,y0,x1,y1,c}], b und h: Breite und Höhe des Bilds. vor: letzter Tag vom Bild davor
export function lies(W,b,h,vor=''){const lang=h/b>1.9,Z=[];
 for(const w of W.filter(w=>w.t.trim()&&(!lang||w.y0>h*.05&&w.y0<h*.93)).sort((a,c)=>(a.y0+a.y1)-(c.y0+c.y1))){if(/^[|©®@•●○<>‹›=_~*°—–\-[\]]+$/.test(w.t)&&!/^[–—-]$/.test(w.t))continue;const y=(w.y0+w.y1)/2,g=Math.min(w.y1-w.y0,b*.05),l=Z.findLast(r=>Math.abs(r.y-y)<Math.max(b*.012,Math.min(r.g,g)*.55));if(l){l.w.push(w);l.g=Math.max(l.g,g)}else Z.push({y,g,w:[w]})}
 const R=Z.sort((a,c)=>a.y-c.y).map(r=>{r.w.sort((a,c)=>a.x0-c.x0);return{y:r.y,x:r.w[0].x0,w:r.w,s:r.w.map(w=>w.t).join(' ').trim(),c:Math.min(...r.w.filter(w=>/\p{L}{2}|\d/u.test(w.t)).map(w=>w.c),100)}});
 const E=[];let tag=vor,sicher=!vor,off=null,letzt=null,vorTag=null;const rechts=new RegExp(`^(.*?)\\s*(?:(${GANZ})|${UHR}(?:${BIS}${UHR})?(?:\\s*uhr)?)$`,'i'),links=new RegExp(`^${UHR}(?:${BIS}${UHR})?(?:\\s*uhr)?\\s+(.*\\p{L}{2}.*)$`,'iu');
 const neu=(t,r,o)=>{const e={t:putz(t),d:tag,z:'',e:'',o:'',y:r.y,x:r.x,ok:sicher&&r.c>=60,...o};if(!/[\p{L}\d]/u.test(e.t))return null;E.push(e);return e};
 for(const r of R){const s=r.s.replace(/\s+/g,' '),p=putz(s);if(!p)continue;
  const dt=datum(p);if(dt){vorTag=letzt;tag=dt.d;sicher=dt.ok;off=letzt=null;continue}
  if(/^kein\w* (weiteren )?(ereignis|termin)/i.test(p)){off=letzt=null;continue}
  let m=rechts.exec(s);if(m){const w=r.w.at(-1),re=w.x1>b*.75&&w.x0>b*.45,li=putz(m[1]),t1=m[3]&&z(m[3],m[4]),t2=m[5]&&z(m[5],m[6]);
   // Zweite Uhrzeit dicht unter der ersten: das Ende, daneben oft der Ort
   if(off&&re&&t1&&!t2&&off.z&&!off.e&&r.y-off.y<b*.085){off.e=t1;if(li)off.o=li;off.y2=r.y;continue}
   if(li&&(re||t2||m[2])){off=neu(li,r,m[2]?{}:{z:t1,e:t2||''});letzt=null;continue}
   if(!li&&(t2||m[2])&&(letzt&&r.y-letzt.y<b*.085||!E.length&&vorTag)){const q=letzt||vorTag;off=neu(q.s,q,m[2]?{}:{z:t1,e:t2});if(off)off.y=r.y;letzt=vorTag=null;continue}
   if(!li)continue}
  if(m=links.exec(s)){off=neu(m[5],r,{z:z(m[1],m[2]),e:m[3]?z(m[3],m[4]):''});letzt=null;continue}
  if(off&&r.y-(off.y2||off.y)<b*.062&&r.w[0].x0<b*.5){if(!off.o)off.o=p;off.y2=r.y;continue}
  off=null;letzt={y:r.y,x:r.x,s:p,c:r.c}}
 return{E,tag}}

/* ---------- Texterkennung ---------- */
let werk=null;
async function motor(){if(werk)return werk;const u=new URL('../lib/ocr/',import.meta.url).href,T=(await import('../lib/ocr/tesseract.esm.min.js')).default,w=await T.createWorker('deu',1,{workerPath:u+'worker.min.js',corePath:u+'tesseract-core-simd-lstm.wasm.js',langPath:u.slice(0,-1),workerBlobURL:false,cacheMethod:'none'});await w.setParameters({tessedit_pageseg_mode:'11'});return werk=w}
const ruhe=()=>{werk?.terminate();werk=null};
// Dunkle Bilder werden umgedreht: schwarze Schrift auf weißem Grund liest sich am besten
async function graubild(f){const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const k=Math.min(900/i.naturalWidth,Math.sqrt(6e6/(i.naturalWidth*i.naturalHeight))),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);const a=x.getImageData(0,0,c.width,c.height),p=a.data;let s=0;for(let j=0;j<p.length;j+=4)s+=p[j]=.3*p[j]+.59*p[j+1]+.11*p[j+2];const um=s/(p.length/4)<118;for(let j=0;j<p.length;j+=4)p[j]=p[j+1]=p[j+2]=um?255-p[j]:p[j];x.putImageData(a,0,0);return c}finally{URL.revokeObjectURL(u)}}
export async function erkenne(f){const c=await graubild(f),w=await motor(),r=await w.recognize(c,{},{text:false,blocks:true});return{W:(r.data.blocks||[]).flatMap(b=>b.paragraphs.flatMap(p=>p.lines.flatMap(l=>l.words.map(w=>({t:w.text,c:w.confidence,...w.bbox}))))),b:c.width,h:c.height}}

/* ---------- Blatt ---------- */
// Gefragt wird Termin für Termin. Wer lieber alles auf einmal sieht, wechselt zur Liste
let L=[],auf=-1,lauf=0,karte=false,offen=null,stift=false,wem='',weg=[],gruss='';
const glatt=s=>s.toLowerCase().replace(/[^\p{L}\d]/gu,''),gleich=(a,b)=>{a=glatt(a);b=glatt(b);const n=Math.min(a.length,b.length);return a===b||n>=8&&a.slice(0,Math.min(n,14))===b.slice(0,Math.min(n,14))};
const da=e=>all('items').some(i=>i.date===e.d&&(!i.time||!e.z||i.time===e.z)&&gleich(i.title,e.t));
export function form(){L=[];auf=-1;lauf++;karte=stift=false;offen=null;weg=[];wem='';gruss='';show('bildkal','',`${hd('Kalender aus Screenshots')}<ol class="bks" id="bk_h"><li>Öffne den Kalender auf dem iPhone in der <b>Listenansicht</b>.</li><li>Mach einen Screenshot, wisch ein Stück weiter, mach den nächsten, bis der Monat durch ist. Es darf sich überschneiden.</li><li>Wähl hier alle Bilder zusammen aus.</li></ol>
 <div class="bar" id="bk_b"><label class="btn go" style="margin:0;font-size:16px"><span id="bk_n">Bilder auswählen</span><input type="file" accept="image/*" multiple data-bk></label></div><div id="bk" aria-live="polite"></div><p class="soft" id="bk_p">Die Bilder bleiben auf deinem Handy und werden nicht gespeichert. Beim ersten Mal lädt die App die Texterkennung, etwa 5 MB.</p>`)}
export async function bilder(fs){const n=++lauf,da_=()=>n===lauf&&sheet?.kind==='bildkal'&&$('bk'),sag=t=>{if(da_())$('bk').innerHTML=`<p class="bkl"><i></i>${t}</p>`};merke();fs=[...fs].sort((a,b)=>a.lastModified-b.lastModified||a.name.localeCompare(b.name,'de',{numeric:true}));let vor='',leer=0,fehl=0;
 for(let i=0;i<fs.length;i++){sag(fs.length>1?`Bild ${i+1} von ${fs.length} wird gelesen …`:'Das Bild wird gelesen …');try{const o=await erkenne(fs[i]);if(!da_())return ruhe();const r=lies(o.W,o.b,o.h,vor);vor=r.tag||vor;if(!r.E.length)leer++;for(const e of r.E)dazu(e)}catch(e){console.warn(e);fehl++}}
 ruhe();if(!da_())return;sortiere();gruss=fehl===fs.length?'Die Texterkennung ließ sich nicht laden. Beim ersten Mal braucht sie Internet.':leer+fehl?`${leer+fehl===1?'Auf einem Bild':`Auf ${leer+fehl} Bildern`} habe ich keinen Termin gefunden.`:'';stift=false;offen=null;karte=frage().length>0;karte?naechste():zeige(gruss)}
// Überschneiden sich zwei Bilder, zählt der Termin einmal. Der längere Titel gewinnt
function dazu(e){const x=L.find(o=>o.d===e.d&&o.z===e.z&&gleich(o.t,e.t));if(x){if(/(\.{2,}|…)$/.test(x.t)&&!/(\.{2,}|…)$/.test(e.t))x.t=e.t;if(!x.o)x.o=e.o;if(!x.e)x.e=e.e;x.ok||=e.ok;return}
 // Am oberen Bildrand abgeschnitten: Ort und Ende eines Termins, der auf dem Bild davor schon ganz steht
 if(!e.e&&L.some(o=>o.d===e.d&&o.e===e.z&&o.o&&gleich(o.o,e.t)))return;L.push({t:e.t.replace(/\s*(\.{2,}|…)$/,' …'),d:e.d,z:e.z,e:e.e,o:e.o,ok:e.ok&&!!e.d,an:!!e.d&&e.d>=today()&&!da(e),alt:da(e)})}
const sortiere=()=>L.sort((a,b)=>(a.d||'0')+(a.z||'')<(b.d||'0')+(b.z||'')?-1:1);
// Was schon in der App steht oder vorbei ist, wird nicht gefragt
const frage=()=>L.filter(e=>!e.erl&&!e.alt&&!(e.d&&e.d<today()));
const min=t=>+t.slice(0,2)*60+ +t.slice(3);
export const dauer=(a,b)=>{if(!a||!b)return'';let n=min(b)-min(a);if(n<=0)n+=1440;const h=n/60|0,m=n%60;return[h&&pl(h,'Stunde','Stunden'),m&&`${m} Minuten`].filter(Boolean).join(' ')};
const uhr=t=>`${+t.slice(0,2)}${t.slice(3)==='00'?'':':'+t.slice(3)}`;
function naechste(){offen=frage()[0]||null;stift=false;offen?zeigeKarte():schluss()}
// Während der Abfrage zählt nur die Karte
const ruhig=k=>{$('bk_h').hidden=k||!!L.length;$('bk_b').hidden=$('bk_p').hidden=k;$('bk_n').textContent=L.length?'Weitere Bilder':'Bilder auswählen';$('bk_b').firstElementChild.classList.toggle('go',!L.length)};
function zeigeKarte(){const e=offen,n=L.filter(x=>x.erl).length+1,ges=n-1+frage().length,X=(a,l,c='',d='')=>`<button type="button" class="btn ${c}" data-a="${a}"${d}>${l}</button>`;ruhig(true);
  const karteFest=stift||!e.d;$('bk').innerHTML=`<div class="bks2"><div class="bkk${karteFest?'':' bkz2'}" id="bk_k">${karteFest?'':`<span class="bkst ja" aria-hidden="true">${icon('check')}Übernehmen</span><span class="bkst nein" aria-hidden="true">${icon('x')}Nicht</span>`}<div class="sp" style="min-height:44px"><span class="soft">Termin ${n} von ${ges}</span>${weg.length?'<button type="button" class="lk" data-a="bkback">Zurück</button>':''}</div><div class="bkp" aria-hidden="true"><i style="width:${Math.round((n-1)/ges*100)}%"></i></div>
 ${stift||!e.d?`<div class="bkf" style="padding-top:14px"><label>Name<input id="bkt" maxlength="120" value="${esc(e.t)}"></label><label>Tag<input type="date" id="bkd" value="${e.d}"></label><div class="two"><label>Beginn<input type="time" id="bkz" value="${e.z}"></label><label>Ende<input type="time" id="bke" value="${e.e}"></label></div>${e.d?'':'<p class="late">Der Tag war auf dem Bild nicht zu erkennen.</p>'}</div>`
 :`<h3 class="bkn">${esc(e.t)}</h3><p class="bkw">${nah(e.d,long)}</p><p class="bkw">${e.z?`${uhr(e.z)}${e.e?` bis ${uhr(e.e)}`:''} Uhr`:'Ganztägig'}${dauer(e.z,e.e)?`<small>${dauer(e.z,e.e)}</small>`:''}</p>${e.o?`<p class="soft">${esc(e.o)}</p>`:''}${e.ok?'':'<p class="late">Schwer zu lesen. Stimmt das so?</p>'}`}</div></div>
 ${n===1&&!karteFest?'<p class="soft bkh">Wisch die Karte nach rechts zum Übernehmen, nach links für Nicht.</p>':''}<div class="bkb">${X('bknein',`${icon('left')}Nicht`,'nein')}${X('bkja',`Übernehmen${icon('right')}`,'ja')}</div>
 <div class="bar" style="justify-content:center">${stift||!e.d?'':'<button type="button" class="lk" data-a="bkstift">Ändern</button>'}<button type="button" class="lk" data-a="bkliste">Alle als Liste</button></div>
 ${members().length>1?`<label>Wer hat die Termine?<select id="bk_w">${opt([['','Noch offen'],...members().map(m=>[m,m]),['beide','Beide zusammen']],wem)}</select></label>`:''}${gruss?`<p class="soft">${gruss}</p>`:''}`;if(!karteFest)wischbar($('bk_k'))}
/* Wischen: nach rechts übernehmen, nach links nicht. Farbe und Stempel zeigen schon beim Ziehen, was passiert */
let fliegt=false;
const ruhe_=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const lage=(k,x)=>{const w=k.offsetWidth||320,q=Math.min(1,Math.abs(x)/(w*.3));k.style.transform=x?`translateX(${x}px) rotate(${x/w*9}deg)`:'';k.style.setProperty('--ja',x>0?q:0);k.style.setProperty('--nein',x<0?q:0)};
function wischbar(k){let a=null,x=0,zieht=false;
 k.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button||fliegt||e.target.closest('button'))return;a={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId};x=0;zieht=false});
 k.addEventListener('pointermove',e=>{if(!a||e.pointerId!==a.id)return;const dx=e.clientX-a.x,dy=e.clientY-a.y;if(!zieht){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){a=null;return}if(Math.abs(dx)<8)return;zieht=true;try{k.setPointerCapture(a.id)}catch{}k.style.transition='none'}x=dx;lage(k,x)});
 const los=e=>{if(!a)return;const b=a,t=Math.max(1,e.timeStamp-b.t);a=null;if(!zieht)return;zieht=false;k.style.transition='';const weit=Math.abs(x)>k.offsetWidth*.3||Math.abs(x)>45&&Math.abs(x)/t>.55;if(e.type==='pointerup'&&weit)fliege(x>0);else lage(k,0)};
 k.addEventListener('pointerup',los);k.addEventListener('pointercancel',los)}
// Auch beim Tippen auf die Knöpfe fliegt die Karte zur passenden Seite. So lernt man die Richtung nebenbei
export function fliege(ja){const k=$('bk_k'),e=offen;if(fliegt||!e)return;if(!k||!k.classList.contains('bkz2')||ruhe_())return antwort(ja);fliegt=true;lage(k,(ja?1:-1)*(k.offsetWidth+80));k.style.opacity='0';setTimeout(()=>{fliegt=false;if(karte&&offen===e&&$('bk_k')===k)antwort(ja)},190)}
function lesen(){const e=offen;if(!e||!$('bkt'))return!!e?.d;const d=$('bkd').value;if(!isD(d)){$('bkd').focus();return false}const ohne=!e.d;e.t=$('bkt').value.trim()||e.t;e.d=d;e.z=$('bkz').value;e.e=e.z?$('bke').value:'';e.ok=true;stift=false;
 // Fehlt auf einem Bild der Tag, gehören meist alle Termine darauf zum selben
 if(ohne)L.forEach(x=>{if(!x.d&&!x.erl){x.d=d;x.alt=da(x)}});return true}
export function antwort(ja){const e=offen;if(!e)return;if(ja&&!lesen())return;let id='';if(ja){const[i,o]=eintrag(e,wem);if(!S.items[i]){put('items',i,o);id=i}}e.erl=ja?'ja':'nein';weg.push([e,id]);sortiere();naechste()}
export function zurueck(){if(fliegt)return;const x=weg.pop();if(!x)return;const[e,id]=x;if(id)put('items',id,null);e.erl='';e.alt=false;offen=e;stift=false;karte=true;zeigeKarte()}
export const stiften=()=>{stift=true;zeigeKarte();$('bkt').focus()};
export const alsListe=()=>{if(fliegt)return;karte=false;offen=null;zeige(gruss)};
export const alsKarte=()=>{merke();karte=true;naechste()};
export const istKarte=()=>karte;
function schluss(){const j=L.filter(e=>e.erl==='ja').length,n=L.filter(e=>e.erl==='nein').length,a=L.filter(e=>!e.erl&&e.alt).length,v=L.filter(e=>!e.erl&&!e.alt).length,z=[n&&`${n} nicht übernommen`,a&&`${a} ${a===1?'stand':'standen'} schon in der App`,v&&`${v} ${v===1?'ist':'sind'} schon vorbei`].filter(Boolean);
 ruhig(false);$('bk').innerHTML=`<div class="card tint" style="margin-top:16px"><h3>${j?`Fertig. ${pl(j,'Termin','Termine')} übernommen`:'Fertig. Nichts übernommen'}</h3>${z.length?`<p>${z.join(', ')}.</p>`:''}<div class="bar"><button type="button" class="btn go" data-a="close">Fertig</button>${weg.length?'<button type="button" class="btn wh" data-a="bkback">Letzten zurücknehmen</button>':''}${a+v?'<button type="button" class="btn wh" data-a="bkliste">Übersprungene ansehen</button>':''}</div></div>`}
function zeige(hin=''){const T=today(),n=L.filter(e=>!e.erl&&e.an&&e.d&&e.t).length,ohne=L.filter(e=>!e.erl&&!e.d).length,N=L.filter(e=>!e.erl).length;let g='';
 ruhig(false);$('bk').innerHTML=N?`<h3 style="margin:22px 2px 4px">${pl(N,'Termin','Termine')}${weg.length?' noch offen':' gefunden'}</h3><p class="soft" style="margin-top:0">Schau kurz drüber. Zum Ändern den Text antippen.${frage().length?' <button type="button" class="lk" data-a="bkkarte">Einzeln durchgehen</button>':''}</p>${hin?`<p class="soft">${hin}</p>`:''}${ohne?`<div class="card tint"><b>${ohne===1?'Bei einem Termin':`Bei ${ohne} Terminen`} fehlt der Tag.</b><label>Alle auf diesen Tag<input type="date" id="bk_d"></label></div>`:''}
 <ul class="bkz">${L.map((e,i)=>{if(e.erl)return'';const k=e.d!==g;g=e.d;return`${k?`<li class="bkt">${e.d?`${nah(e.d,long)}${e.d<T?' · vorbei':''}`:'Ohne Tag'}</li>`:''}<li class="bke${e.an?'':' aus'}"><input type="checkbox" id="bk${i}" data-bi="${i}"${e.an?' checked':''} aria-label="${esc(e.t)} übernehmen">${auf===i?`<div class="bkf"><input id="bkt" maxlength="120" value="${esc(e.t)}" aria-label="Titel"><div class="two"><input type="date" id="bkd" value="${e.d}" aria-label="Tag"><input type="time" id="bkz" value="${e.z}" aria-label="Beginn"></div><button type="button" class="btn sm dk" data-a="bkok">Fertig</button></div>`:`<button type="button" data-a="bkauf" data-id="${i}"><b>${esc(e.t)}</b><small>${[e.z?`${e.z}${e.e?` bis ${e.e}`:''} Uhr`:'ganztägig',esc(e.o)].filter(Boolean).join(' · ')}</small>${e.alt?'<small class="ja">Steht schon in der App</small>':e.ok?'':'<small class="late">Bitte prüfen</small>'}</button>`}</li>`}).join('')}</ul>
 ${members().length>1?`<label>Wer hat die Termine?<select id="bk_w">${opt([['','Noch offen'],...members().map(m=>[m,m]),['beide','Beide zusammen']],wem)}</select></label>`:''}<div class="bar"><button class="btn go"${n?'':' disabled'}>${n?`${pl(n,'Termin','Termine')} übernehmen`:'Nichts ausgewählt'}</button></div>`:`<div class="card tint" style="margin-top:16px"><h3>Kein Termin erkannt</h3><p>${hin&&/laden/.test(hin)?hin:'Am besten klappt es mit der Listenansicht, in der Tag, Titel und Uhrzeit untereinander stehen. Die Monatsansicht mit den Punkten reicht nicht.'}</p></div>`}
const merke=()=>{const e=L[auf];if(e&&$('bkt')){e.t=$('bkt').value.trim()||e.t;if(isD($('bkd').value)&&$('bkd').value!==e.d){e.d=$('bkd').value;e.an=true}const z0=e.z;e.z=$('bkz').value;if(e.z!==z0)e.e='';e.ok=!!e.d;e.alt=da(e)}auf=-1};
export const oeffne=i=>{merke();auf=+i;zeige();$('bkt')?.focus()};
export const fertig=()=>{if(karte){if(lesen())zeigeKarte();return}merke();sortiere();zeige()};
export function haken(t){if(t.id==='bk_w'){wem=t.value;return true}if(t.id==='bk_d'){if(isD(t.value)){L.forEach(e=>{if(!e.d){e.d=t.value;e.alt=da(e);e.an=!e.alt}});fertig()}return true}if(t.dataset.bi==null)return false;L[+t.dataset.bi].an=t.checked;merke();zeige();return true}
/* So wie Termine aus einer Kalenderdatei: sie stehen im Kalender, werden nicht zu Aufgaben und nicht zurück an den Apple Kalender geschickt */
const hash=s=>{let a=5381;for(const c of s)a=(a*33^c.codePointAt(0))>>>0;return a.toString(36)};
function eintrag(e,wer){const kind=/kinderarzt|kinderärzt|\bu\d{1,2}a?\b|impf/i.test(e.t),o={title:e.t,cat:kind?'kind':'termin',step:kind?1:0,date:e.d,time:e.z,who:wer,repeat:'',amount:0,supply:0,ref:'',note:e.o,created:today(),cal:1},d=e.z&&e.e?(min(e.e)-min(e.z)+1440)%1440:0;if(d>0&&d<=600)o.dur=d;o.ak=marke(o);return['s'+hash(marke(o)),o]}
export function eintraege(wer=''){merke();return Object.fromEntries(L.filter(e=>!e.erl&&e.an&&e.d&&e.t).map(e=>eintrag(e,wer)))}
export const test=x=>{L=[];x.forEach(dazu);return L};
