// Morgenüberblick: Eine Web-App kann sich nicht selbst wecken. Eine Automation in Kurzbefehle schickt deshalb
// zur gewünschten Uhrzeit einen leeren Weckruf an Apples Push-Dienst. Den Text legt die App vorher auf dem Gerät ab
// (Cache „plan-1“), der Service Worker liest ihn dort beim Weckruf. Inhalte verlassen das Gerät dabei nicht.
import {$,esc,D,iso,today,now,plus,mon,fmt,nah,long,holi,pl} from './util.js';
import {all,dev,setDev} from './store.js';
import {entries,kids,me,named,aus,weg,land} from './views.js';
import {ios,alone} from './sync.js';
import {show,hd} from './forms.js';
import {heuteDran} from './haushalt.js';
import {bringZeile} from './start.js';
import {amTag} from './essen.js';
export const TAGE=60,JAHRE=10,SPEICHER='plan-1',DATEI='Familienkram-Weckruf.json';
const X=(a,l,c='',id='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
const two=n=>String(n).padStart(2,'0'), uhr=t=>t.replace(/^0/,'').replace(/:00$/,'')+' Uhr';

/* ---------- Was an einem Tag ansteht ---------- */
const VONSELBST=i=>i.cal||i.time&&/^(termin|wir)$/.test(i.cat);
export function trifft(i,d){if(i.date===d)return true;if(!i.repeat||!i.date||i.date>d||!VONSELBST(i))return false;const n=+i.repeat.slice(1),k=i.repeat[0];let x=i.date;for(let j=1;x<d&&j<4000;j++)x=k==='d'?plus(i.date,n*j):k==='w'?plus(i.date,7*n*j):mon(i.date,n*j);return x===d}
const nurText=h=>{const e=document.createElement('template');e.innerHTML=h;return e.content.textContent.trim()};
export function tag(d){const alt=globalThis.__shift,s=(alt||0)+(+D(d)+5*36e5-+now());globalThis.__shift=s;
 try{const E=entries(),I=E.filter(e=>e.k==='i'),wer=i=>named()&&i.who&&i.who!==me()&&i.who!=='beide'?` (${i.who})`:'',L=[];
  const h=holi(d,land());if(h)L.push(h);
  for(const f of E)if(f.k==='f'&&f.date===d)L.push(f.title+(f.age?`, ${f.age}`:''));
  for(const k of kids())if(k.birth<d&&k.birth.slice(5)===d.slice(5)&&!L.some(x=>x.includes(k.name)))L.push(`${k.name} wird ${+d.slice(0,4)-+k.birth.slice(0,4)}`);
  if(!weg('feier'))for(const f of all('feier'))if(f.d===d)L.push(`Heute wird gefeiert${f.n?`: ${f.n}`:''}`);
  const H=I.filter(i=>trifft(i,d)),n0=L.length;
  for(const i of H.filter(i=>i.time).sort((a,b)=>a.time<b.time?-1:1))L.push(`${uhr(i.time)}: ${i.title}${wer(i)}`);
  for(const i of H.filter(i=>!i.time))L.push(i.title+wer(i));
  const W=aus('haushalt')||weg('haushalt')?[]:heuteDran(d);let n=L.length;
  if(W.length)L.push(`Haushalt: ${W.slice(0,4).map(o=>o.n).join(', ')}${W.length>4?` und ${W.length-4} mehr`:''}`);
  const b=aus('bring')||weg('job')?'':nurText(bringZeile());if(b)L.push(b);
  const O=I.filter(i=>i.date&&i.date<d&&!VONSELBST(i)&&(!named()||!i.who||i.who===me()||i.who==='beide'));
  if(O.length)L.push(O.length<4?`Noch offen: ${O.map(i=>i.title).join(', ')}`:`Noch offen: ${O[0].title} und ${O.length-1} weitere`);
  n+=W.length+O.length;
  const M=aus('essen')||weg('essen')?[]:amTag(d).filter(e=>e.w==='e'&&!/f$/.test(e.key));
  if(M.length)L.push(`Essen: ${M.map(e=>e.n).join(', ')}`);
  return{t:`${D(d).toLocaleDateString('de-DE',long)}${n?`: ${pl(n,'Sache','Sachen')}`:''}`,b:L.length?L.join('\n').slice(0,900):'Heute steht nichts an.',n:H.length+O.length}}
 finally{if(alt===undefined)delete globalThis.__shift;else globalThis.__shift=alt}}

/* ---------- Pläne für die nächsten Wochen ablegen ---------- */
export const an=()=>!!dev().mg;
let uhrw=0;
export async function schreibe(){clearTimeout(uhrw);uhrw=0;if(!an()||!('caches'in self))return;const T=today(),o={};for(let i=0;i<TAGE;i++){const d=plus(T,i);o[d]=tag(d)}
 try{const c=await caches.open(SPEICHER);await c.put('plan',new Response(JSON.stringify(o),{headers:{'Content-Type':'application/json'}}))}catch{}}
export const merke=()=>{if(an()&&!uhrw)uhrw=setTimeout(schreibe,1200)};
export const sofort=()=>{if(uhrw)schreibe()};
const zuletzt=async()=>{try{const r=await(await caches.open(SPEICHER)).match('zuletzt');return r?+await r.text():0}catch{return 0}};

/* ---------- Weckruf einrichten ---------- */
const b64=b=>{let s='';for(const x of new Uint8Array(b))s+=String.fromCharCode(x);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const txt=s=>b64(new TextEncoder().encode(s));
export const kannPush=()=>'serviceWorker'in navigator&&'PushManager'in self&&'Notification'in self;
let datei=null;
/* Apple nimmt nur Unterschriften an, die höchstens einen Tag gelten. Sie hängen aber nur am Datum, deshalb entsteht
   hier für jeden Tag eine auf Vorrat. Der Schlüssel zum Unterschreiben wird danach nicht aufgehoben. */
export async function unterschriften(url,paar,von,n,melde=()=>{}){const k=b64(await crypto.subtle.exportKey('raw',paar.publicKey)),kopf=txt('{"typ":"JWT","alg":"ES256"}'),aud=new URL(url).origin,o={url};
 for(let i=0;i<n;i+=150){const T=Array.from({length:Math.min(150,n-i)},(_,j)=>plus(von,i+j));
  const S=await Promise.all(T.map(async d=>{const p=`${kopf}.${txt(JSON.stringify({aud,exp:Math.floor(+D(plus(d,1))/1000)-1800,sub:'https://mamemaho.github.io/familienkram/'}))}`;return`${p}.${b64(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},paar.privateKey,new TextEncoder().encode(p)))}`}));
  T.forEach((d,j)=>o[d]=`vapid t=${S[j]}, k=${k}`);melde(Math.min(1,(i+150)/n))}
 return o}
export async function einrichten(melde){if(await Notification.requestPermission()!=='granted')return'nein';
 const r=await navigator.serviceWorker.ready,alt=await r.pushManager.getSubscription();if(alt)await alt.unsubscribe();
 const p=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']),s=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:await crypto.subtle.exportKey('raw',p.publicKey)}),T=today(),n=Math.round((D(mon(T,12*JAHRE))-D(T))/864e5);
 datei=new File([JSON.stringify(await unterschriften(s.endpoint,p,T,n,melde))],DATEI,{type:'application/json'});
 setDev({mg:{e:s.endpoint.slice(-24),bis:plus(T,n-1)}});kaputt=false;try{await caches.delete(SPEICHER)}catch{}await schreibe();return'ok'}
export async function sichern(){if(!datei)return'neu';try{if(navigator.canShare?.({files:[datei]})){await navigator.share({files:[datei]});return'ok'}}catch(e){if(e.name==='AbortError')return'';}
 const a=document.createElement('a'),u=URL.createObjectURL(datei);a.href=u;a.download=DATEI;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);return'ok'}
export async function probe(){await schreibe();const r=await navigator.serviceWorker.ready;r.active.postMessage('morgen-probe')}
export async function ausschalten(){try{const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();await s?.unsubscribe()}catch{}try{await caches.delete(SPEICHER)}catch{}datei=null;kaputt=false;setDev({mg:null})}
// Neues Handy, Mitteilungen abgeschaltet oder Adresse abgelaufen: Dann greift der alte Kurzbefehl nicht mehr
let kaputt=false;
export async function pruefe(){if(!an()||!kannPush())return false;try{const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();kaputt=Notification.permission!=='granted'||!s||s.endpoint.slice(-24)!==dev().mg.e||dev().mg.bis<plus(today(),14)}catch{kaputt=false}return kaputt}

/* ---------- Oberfläche ---------- */
export const karte=()=>kaputt&&an()?`<div class="card tint" style="margin-top:14px"><h3>Der Morgenüberblick kommt nicht mehr an</h3><p>Das passiert nach einem Handywechsel oder wenn Mitteilungen aus sind.</p><div class="bar">${X('mg','Neu einrichten','wh')}</div></div>`:'';
export const einstellung=()=>ios()?`<h3 style="margin-top:30px">Morgenüberblick</h3><p>${an()?kaputt?'Muss neu eingerichtet werden.':'Eingerichtet. Die Uhrzeit stellst du in der Automation ein.':'Jeden Morgen eine Mitteilung, was am Tag ansteht.'}</p><div class="bar">${X('mg',an()?'Ansehen':'Einrichten')}</div>`:'';
const karteText=()=>{const p=tag(today());return`<div class="mgv" aria-label="So sieht die Mitteilung aus"><img src="dach-180.png" alt="" width="38" height="38"><div><b>${esc(p.t)}</b><span>${esc(p.b)}</span></div></div>`};
const B=(n,t)=>`<li><div><b>${n}</b>${t?`<p class="soft">${t}</p>`:''}</div></li>`,Kb=(s)=>`<kbd>${s}</kbd>`;
export async function seite(){const z=an()?await zuletzt():0,da=an()&&!kaputt;
 const kopf=`${hd('Morgenüberblick')}<p>Jeden Morgen eine Mitteilung mit allem, was am Tag ansteht. So sähe sie heute aus:</p>${karteText()}`;
 if(!alone())return show('mg','',`${kopf}<p>Mitteilungen gehen nur in der App vom Home-Bildschirm. Öffne Familienkram dort und richte es in den Einstellungen ein.</p>`);
 if(!kannPush())return show('mg','',`${kopf}<p>Dieses iPhone kann das noch nicht. Es braucht mindestens iOS 16.4.</p>`);
 if(!da)return show('mg','',`${kopf}<p>Eine Automation in der App „Kurzbefehle“ weckt Familienkram zu deiner Uhrzeit. Der Weckruf ist leer und läuft über Apple. Den Text schreibt die App auf deinem Handy.</p><p class="soft">Das Einrichten machst du nur einmal, danach läuft es von selbst.</p><div class="bar">${X('mgan','Mitteilungen erlauben','go full')}</div><p class="soft" id="mg_s" role="status"></p>`);
 show('mg','',`${kopf}<div class="bar">${X('mgprobe','Probe-Mitteilung')}</div>
 ${z?`<p><b>Letzter Weckruf:</b> ${nah(iso(new Date(z)),long)}, ${two(new Date(z).getHours())}:${two(new Date(z).getMinutes())} Uhr</p>`:'<p class="soft">Bisher kam noch kein Weckruf an.</p>'}
 <details${z?'':' open'}><summary>Kurzbefehl und Automation einrichten</summary>
 <h3>1. Weckdatei sichern</h3><p>Tippe auf „In Dateien sichern“ und wähle „Auf meinem iPhone“. Die Datei reicht bis ${fmt(dev().mg.bis,{month:'long',year:'numeric'})}. Deine Einträge stehen nicht darin.</p><div class="bar">${datei?X('mgdatei','Weckdatei sichern','go full'):X('mgan','Weckdatei neu erstellen','full')}</div><p class="soft" id="mg_s" role="status"></p>
 <h3>2. Kurzbefehl anlegen</h3><p>Neuer Kurzbefehl, Name ${Kb('Weckruf')}. Füge diese Bausteine in der Reihenfolge ein:</p>
 <ol class="mgs">${B('Datei','Auf das Feld „Datei“ tippen und die Weckdatei auswählen.')}${B('Wörterbuch aus Eingabe abrufen','Die Datei wird von selbst eingesetzt.')}${B('Wörterbuchwert abrufen',`Schlüssel: ${Kb('url')}, klein geschrieben.`)}${B('Datum formatieren',`Datum: „Aktuelles Datum“. Baustein aufklappen, Datumsformat „Eigenes“, bei „Zeichenketten formatieren“ ${Kb('yyyy-MM-dd')} eintragen.`)}${B('Wörterbuchwert abrufen','Schlüssel: Variable „Formatiertes Datum“. Hinter „in“: Variable „Wörterbuch“ aus Baustein 2.')}${B('Inhalte von URL abrufen',`URL: Variable „Wörterbuchwert“ aus Baustein 3. Dann den Baustein aufklappen:<br>Methode: ${Kb('POST')}<br>Unter „Header“ dreimal „neue Überschrift hinzufügen“:<br>${Kb('TTL')}, Text ${Kb('3600')}<br>${Kb('Urgency')}, Text ${Kb('high')}<br>${Kb('Authorization')}, Text: Variable „Wörterbuchwert“ aus Baustein 5<br>„Haupttext anfordern“ bleibt leer auf JSON.`)}${B('Übersicht','Nur für den Test. Danach löschst du diesen Baustein wieder.')}</ol>
 <h3>3. Testen</h3><p>Tippe im Kurzbefehl unten auf den Abspielknopf und erlaube die Nachfragen, am besten „Immer erlauben“. Kommt die Mitteilung, klappt alles. Erscheint stattdessen ein Text mit „reason“, steht darin der Fehler.</p>
 <h3>4. Jeden Morgen um 5</h3><ol class="mgs">${B('Automation','Unten in Kurzbefehle, dann auf das Plus und „Tageszeit“.')}${B('5:00 Uhr, täglich','Darunter „Sofort ausführen“ wählen, „Bei Ausführung benachrichtigen“ auslassen, dann „Weiter“.')}${B('Weckruf','Den Kurzbefehl aus der Liste antippen. Fertig.')}</ol></details>
 <p class="soft">Die App kennt die nächsten ${TAGE} Tage. Öffnest du sie länger nicht, kommt nur ein kurzer Gruß. Was auf dem Sperrbildschirm zu lesen ist, regelst du in den iPhone-Einstellungen unter Mitteilungen.</p><div class="bar">${X('mgaus','Ausschalten')}</div>`)}
export const melde=t=>{const e=$('mg_s');if(e)e.textContent=t};
