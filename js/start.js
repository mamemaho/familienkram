// Startklar (vor und kurz nach der Geburt), Zurück in den Job, Bringen und Holen
// Fristen: §§ 7, 16, 17 BEEG, § 8 TzBfG, § 7 MuSchG, Familienportal des Bundes. Stand Dezember 2026.
import {$,esc,D,today,now,plus,mon,diff,nah,dm,pl,months,holi,icon} from './util.js';
import {S,all,put,conf} from './store.js';
import {ahead} from './content.js';
import {kids,members,me,named,pc,land} from './views.js';
import {fs} from './flows.js';
import {show,hd} from './forms.js';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
const kopf=t=>`<div class="hd"><h2>${t}</h2><button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button></div>`;
const gross=s=>s[0].toUpperCase()+s.slice(1);

/* ---------- Schritte ----------
   Was die App ohnehin vorausdenkt, kommt aus content.js. Hier steht, was nur in den Fahrplan gehört.
   Schlüssel, von, bis (Monate um die Geburt), Bereich, Titel, Warum, Knopf [Aktion, Kennung, Text] */
const AUS=/^(gkurs|vater|praxis|egvor|schale|tasche|vorkoch|standesamt|kk|egan|kgeld|rente|rueck):/;
const DAZU=[
 ['hebamme',-7,-3,'kind','Hebamme fürs Wochenbett suchen','So früh wie möglich, viele sind Monate im Voraus ausgebucht. Findet ihr keine, fragt bei der Krankenkasse, in der Klinik oder in einer Elternschule nach.'],
 ['klinik',-4,-1.5,'kind','Geburtsort ansehen und anmelden','Infoabend oder Rundgang, danach zur Geburt anmelden. Fragt, was ihr mitbringen sollt.'],
 ['erst',-3,-1,'kleid','Erste Kleidung bereitlegen','Wenig in 50/56, mehr in 62/68. Alles einmal ohne Weichspüler waschen. Der Kleiderschrank zählt mit.',['gosub','kind:kleidung','Kleiderschrank öffnen']],
 ['platz',-3,-.7,'haus','Schlafplatz und Wickelplatz einrichten','Fürs Schlafen: eigenes Bett in eurem Zimmer, feste Matratze, Schlafsack. Kissen, Decke und Nestchen bleiben draußen.'],
 ['papier',-1.7,-.3,'amt','Papiere fürs Standesamt zusammenlegen','Eure Ausweise und Geburtsurkunden, verheiratet auch die Eheurkunde, sonst Vaterschaftsanerkennung und Sorgeerklärung. Was genau nötig ist, sagt euer Standesamt.',['wo','','Notieren, wo sie liegen']],
 ['nachts',-1.5,0,'wir','Über die Nächte reden','Wer steht wann auf, und wann schläft jeder am Stück? Jetzt absprechen ist leichter als nachts um drei.',['naechte','','Nächte aufteilen']],
 ['helfen',-1.5,.2,'wir','Zwei, drei Helfer fragen','Am besten mit einer konkreten Aufgabe und einem Tag. Das sagt sich leichter zu als „Meld dich, wenn was ist“.',['helfer','','Helfer fragen']],
 ['weg',-1.3,-.3,'haus','Den Weg zur Geburt klären','Wer fährt, auch nachts? Wo parkt ihr? Die Nummer vom Kreißsaal gehört in beide Handys.'],
 ['hut0',-1.5,0,'wir','Aufteilen, wer woran denkt','Ganze Bereiche abgeben, nicht einzelne Aufgaben. Nach ein paar Wochen passt ihr es an.',['hut','','Hüte verteilen']],
 ['besuch',-.8,.1,'wir','Besuch absprechen','Wer darf wann kommen und wie lange? Einer von euch sagt es allen, dann muss niemand im Wochenbett verhandeln.']
];
const GROSSE=['gross',-1.5,-.2,'wir','Wer ist beim großen Kind?','Auch nachts und kurzfristig. Zwei Leute fragen, falls eine Person nicht kann.',['helfer','','Helfer fragen']];
// Tage um den ersten Tag der Elternzeit
const VOREZ=[
 ['xurl',-90,-28,'Resturlaub und Überstunden klären','Nehmen, stehen lassen oder auszahlen? Urlaub aus der Zeit vor der Elternzeit verfällt nicht (§ 17 BEEG).'],
 ['xueb',-42,-7,'Übergabe bei der Arbeit vorbereiten','Eine Seite genügt: was läuft, wo es liegt, wen man fragt. Lieber zwei Wochen früher fertig, Babys halten sich an keinen Termin.'],
 ['xkon',-28,-5,'Kontakt in der Elternzeit absprechen','Wer darf sich melden, wofür und auf welchem Weg? „Gar nicht“ ist auch eine Antwort.'],
 ['xweg',-7,0,'Abwesenheitsnotiz und Übergabe der Geräte','Vertretung eintragen, private Dateien sichern, Schlüssel und Laptop klären.']
];
// Tage um das Ende der Elternzeit
const RUECK=[
 ['jbetr',-300,-120,'kind','Betreuung für den Start sichern','Zusage schriftlich geben lassen und eine zweite Lösung überlegen, falls sich der Platz verschiebt.'],
 ['jstd',-210,-110,'amt','Arbeitszeit zu zweit durchrechnen','Wer arbeitet wann, wer hat welchen Tag? Erst danach den Antrag schreiben, sonst passt er am Ende nicht.'],
 ['jwoche',-60,-14,'kind','Bringen und Holen verteilen','Für jeden Tag einmal festlegen, dann entfällt die Frage am Vorabend.',['bringhin','','Weiter unten eintragen']],
 ['jkrank',-60,-14,'kind','Krank-Plan festlegen','Im ersten Kita-Jahr sind Kinder oft krank. Wer bleibt an welchem Tag zu Hause, und wer kann notfalls einspringen?',['bringhin','','Weiter unten eintragen']],
 ['jprobe',-16,-3,'wir','Einen Probetag machen','Einmal morgens alles wie am Arbeitstag: Wecker, Frühstück, anziehen, Weg. Danach wisst ihr, wann es losgehen muss.'],
 ['jleer',-3,14,'wir','Die ersten zwei Wochen leer halten','Keine Termine am Abend, kein Besuch, einfaches Essen. Die Umstellung ist für alle anstrengend.',['essen','e','Einfache Woche planen']]
];
const KNOPF={tasche:()=>{const n='Krankenhaustasche zur Geburt',p=all('pack').find(x=>x.n===n);return p?['pack',p.id,'Packliste öffnen']:['packnew',n,'Packliste öffnen']},vorkoch:()=>['gefrierfach','','Gefrierfach öffnen'],ezan:()=>['brief','0','Vorlage öffnen'],eztz:()=>['brief','2','Vorlage öffnen'],ezvor:()=>['bringhin','','Bringen und Holen']};
const voraus=(a,z)=>ahead({kids:kids(),conf:conf(),land:land(),kk:conf().kk,start:a,end:z});
const bau=t=>({...t,v:1,go:KNOPF[t.k.split(':')[0]]?.()});
function rundGeburt(k){const b=k.birth;return[...voraus(mon(b,-9),mon(b,4)).filter(t=>t.kid===k.id&&AUS.test(t.k)).map(bau),...[...DAZU,...(kids().some(x=>x.id!==k.id&&x.birth<b)?[GROSSE]:[])].map(([key,a,z,cat,t,w,go])=>({k:`${key}:${k.id}`,from:mon(b,a),due:mon(b,z),cat,t,w,go}))].map(s=>({...s,nach:s.from>=b})).filter(s=>b>today()||s.nach||s.due>b)}
const alleEz=()=>kids().flatMap(k=>(k.ez||[]).map(e=>({...e,kid:k})));
function vorEz(e){const id=`${e.kid.id}:${e.start}`;return[...voraus(plus(e.start,-120),e.start).filter(t=>t.k==='ezan:'+id).map(bau),...VOREZ.map(([key,a,z,t,w])=>({k:`${key}:${id}`,from:plus(e.start,a),due:plus(e.start,z),cat:'amt',t,w}))].map(s=>({...s,who:e.who}))}
function rueckweg(e){const id=`${e.kid.id}:${e.start}`,L=[...voraus(plus(e.end,-160),plus(e.end,30)).filter(t=>t.k.endsWith(id)&&/^ez(tz|rg|ein|vor|url):/.test(t.k)).map(bau),...RUECK.map(([key,a,z,cat,t,w,go])=>({k:`${key}:${id}`,from:plus(e.end,a),due:plus(e.end,z),cat,t,w,go}))];
 if(e.end<mon(e.kid.birth,12))L.push({k:`jstill:${id}`,from:plus(e.end,-60),due:plus(e.end,-14),cat:'amt',t:'Stillpausen ansagen, falls noch gestillt wird',w:'Im ersten Jahr nach der Geburt gibt es dafür bezahlte Pausen (§ 7 MuSchG). Sagt es dem Betrieb früh, dann findet sich auch ein Raum.'});
 return L.map(s=>({...s,who:e.who}))}

/* ---------- Stand der Schritte ---------- */
const eintraege=()=>{const m={};for(const i of all('items'))if(i.ref?.startsWith('v:'))m[i.ref.slice(2)]=i;return m};
const stand=(s,I)=>{const i=I[s.k],o=S.schritt[s.k];return i?i.done?'ok':'plan':o?.ok?'ok':o?.no||S.voraus[s.k]?.s==='no'?'no':''};
let LISTE=[];
export const finde=k=>LISTE.find(s=>s.k===k);
export const itemZu=k=>eintraege()[k];
// Abhaken ohne eigenen Eintrag. Die Startseite schlägt es danach nicht mehr vor.
export function haken(k){const s=finde(k),alt=S.schritt[k],va=S.voraus[k],an=!alt?.ok;if(!s)return null;put('schritt',k,an?{ok:today(),w:named()?me():''}:null);if(s.v)put('voraus',k,an?{s:'no'}:null);return{an,s,weg:()=>{put('schritt',k,alt||null);if(s.v)put('voraus',k,va||null)}}}
export function unnoetig(k){const s=finde(k),alt=S.schritt[k],va=S.voraus[k];put('schritt',k,{no:1});if(s?.v)put('voraus',k,{s:'no'});return()=>{put('schritt',k,alt||null);if(s?.v)put('voraus',k,va||null)}}
export const zurueckholen=k=>{put('schritt',k,null);if(finde(k)?.v)put('voraus',k,null)};
export const vorlage=k=>{const s=finde(k),T=today();return{title:s.t,cat:s.cat,note:s.w,ref:'v:'+k,who:members().includes(s.who)?s.who:'',date:s.due<T?plus(T,3):diff(s.due,T)>21?plus(s.from>T?s.from:T,14):s.due}};
const bisText=(s,T)=>s.due<T?'am besten bald':s.due===T?'heute':`bis ${nah(s.due,dm)}`;
const zeile=(s,z,I,T)=>{const i=I[s.k],m=z==='ok'?'Erledigt':z==='plan'?`Eingetragen${i.date?` für ${nah(i.date,dm)}`:''}${i.who&&i.who!=='beide'?`, ${esc(i.who)}`:''}`:s.from>T?`ab ${nah(s.from,dm)}, ${bisText(s,T)}`:bisText(s,T);
 return`<li class="row${z==='ok'?' isdone':''}"><button type="button" class="tick${z==='ok'?' on':''}" style="--c:var(--${s.cat})" data-a="schritt" data-id="${esc(s.k)}" aria-label="${esc(s.t)} ${z==='ok'?'wieder öffnen':'erledigt'}"></button><button type="button" class="main" data-a="schrittinfo" data-id="${esc(s.k)}"><b>${esc(s.t)}</b><small>${m}</small></button><span class="soft">${icon('right','chev')}</span></li>`};
const nachFrist=(a,b)=>a.due<b.due?-1:a.due>b.due?1:0;
function listen(L,nachher){const I=eintraege(),T=today(),A=L.map(s=>[s,stand(s,I)]).sort((a,b)=>nachFrist(a[0],b[0])),off=A.filter(x=>x[1]!=='ok'&&x[1]!=='no'),g=(t,l,x='')=>l.length?`<h3 class="koh">${t}</h3>${x}<ul class="rows">${l.map(([s,z])=>zeile(s,z,I,T)).join('')}</ul>`:'',jetzt=off.filter(([s])=>s.from<=T&&!s.nach),spaeter=off.filter(([s])=>s.from>T&&!s.nach),nach=off.filter(([s])=>s.nach),ok=A.filter(x=>x[1]==='ok'),no=A.filter(x=>x[1]==='no');
 return`${jetzt.length||spaeter.length||nach.length?'':'<div class="card mint" style="margin-top:14px"><h3>Alles erledigt</h3><p>Mehr müsst ihr hierfür nicht tun.</p></div>'}${g('Jetzt dran',jetzt)}${g('Kommt noch',spaeter)}${g(nachher||'Wenn das Baby da ist',nach)}
 ${ok.length?`<details><summary>${ok.length} erledigt</summary><ul class="rows">${ok.map(([s,z])=>zeile(s,z,I,T)).join('')}</ul></details>`:''}${no.length?`<details><summary>${no.length} nicht nötig</summary><ul class="rows">${no.map(([s])=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto"><span class="main"><b>${esc(s.t)}</b></span>${X('schrittda','Doch',s.k,'sm')}</li>`).join('')}</ul></details>`:''}`}
const zaehl=L=>{const I=eintraege(),T=today(),z=L.map(s=>[s,stand(s,I)]).filter(x=>x[1]!=='no');return{n:z.length,ok:z.filter(x=>x[1]==='ok').length,jetzt:z.filter(([s,q])=>!q&&s.from<=T).length}};
const balken=z=>`<div class="bal"><i style="width:${Math.max(3,z.ok/Math.max(1,z.n)*100)}%;background:var(--ok)"></i></div><p class="soft">${z.ok} von ${z.n} erledigt</p>`;
export function info(k){const s=finde(k);if(!s)return;const I=eintraege(),z=stand(s,I),T=today();
 show('schritt',k,`${hd(esc(s.t))}<p>${esc(s.w)}</p><p class="soft">${s.from>T?`Wird ab ${nah(s.from,dm)} wichtig, am besten ${bisText(s,T)} erledigen`:gross(s.due<T?'am besten bald erledigen':`am besten ${bisText(s,T)} erledigen`)}${s.who?`. Betrifft ${esc(s.who)}`:''}.</p>
 ${s.go?`<div class="bar">${X('schrittgo',s.go[2],s.go[0]+'|'+s.go[1],'dk')}</div>`:''}<div class="bar">${z==='plan'?X('openi','Eintrag öffnen',I[k].id):z==='ok'?'':X('schrittplan','Mit Datum eintragen',k)}${X('schritt',z==='ok'?'Wieder öffnen':'Erledigt',k,z==='ok'?'':'go')}${z?'':X('schrittnein','Nicht nötig',k)}</div>`)}

/* ---------- Startklar ---------- */
const ungeboren=()=>kids().filter(k=>k.birth>today()).at(0);
const frisch=()=>kids().filter(k=>k.birth<=today()&&months(k.birth,today())<4).at(-1);
const naechsteEz=()=>{const T=today();return alleEz().filter(e=>e.start>T&&diff(e.start,T)<=200).sort((a,b)=>a.start<b.start?-1:1)};
export const startRelevant=()=>!kids().length||!!ungeboren()||!!frisch()||naechsteEz().length>0;
const ssw=b=>{const d=280-diff(b,today());return d>=28&&d<=294?Math.floor(d/7)+1:0};
function startListe(){const k=ungeboren()||frisch(),L=k?rundGeburt(k):[];for(const e of naechsteEz())L.push(...vorEz(e));return{k,L}}
export function startklar(){const T=today(),{k,L}=startListe(),E=naechsteEz();LISTE=L;
 if(!L.length)return fs(`${kopf('Startklar')}<div data-plan="startklar"></div><span class="kopfbild">${kachelStart()}</span><div class="card mint" style="margin-top:14px"><h3>Wann geht es los?</h3><p>Mit dem errechneten Termin sortiert die App, was bis wann dran ist: Papiere, Anträge, Tasche, Helfer. Liegt der Beginn der Elternzeit noch vor euch, kommt die Übergabe bei der Arbeit dazu.</p><div class="bar">${kids().length?X('ez','Elternzeit eintragen','','go')+X('kid','Weiteres Kind'):X('kid','Termin eintragen','','go')}</div></div>`);
 const z=zaehl(L),n=k?diff(k.birth,T):0,w=k?ssw(k.birth):0,t=k?.termin?`Der Termin war am ${nah(k.termin,{day:'numeric',month:'long'})}`:k&&n>0?`Noch ${pl(n,'Tag','Tage')}`:k?`${esc(k.name)} ist da`:`Noch ${pl(diff(E[0].start,T),'Tag','Tage')} bis zur Elternzeit`,
 u=k?.termin?`Jetzt heißt es warten. Ist ${esc(k.name)} schon da?`:k&&n>0?`bis zum Termin am ${nah(k.birth,{day:'numeric',month:'long'})}${w?`, ${w}. Schwangerschaftswoche`:''}`:k?'Das meiste hat Zeit. Oben steht, was eine Frist hat.':`${E[0].who?esc(E[0].who)+', ':''}ab ${nah(E[0].start,{day:'numeric',month:'long'})}`;
 fs(`${kopf('Startklar')}<div data-plan="startklar"></div><span class="kopfbild">${kachelStart()}</span><div class="card" style="margin-top:14px"><h3 class="zahl">${t}</h3><p>${u}</p>${balken(z)}${k&&(k.termin||n>0&&n<=21)?`<div class="bar">${X('geboren',`${esc(k.name)} ist da`,k.id,'dk')}</div>`:''}</div>
 ${listen(L)}${k&&!E.length&&!(k.ez||[]).length?`<div class="card tint" style="margin-top:18px"><h3>Elternzeit fehlt noch</h3><p>Mit dem Beginn rechnet die App die Anmeldefrist aus und erinnert an die Übergabe bei der Arbeit.</p><div class="bar">${X('ez','Elternzeit eintragen','','wh')}</div></div>`:''}<p class="soft" style="margin-top:18px">Ihr müsst nicht alles abhaken. Was für euch nicht passt, antippen und „Nicht nötig“ wählen.</p>`)}
// Eine Zeile für die Startseite
export function startZeile(){const k=ungeboren(),E=naechsteEz();if(!k&&!E.length)return'';const z=zaehl(startListe().L),T=today(),bis=k?.termin?'der Termin ist vorbei':k?`noch ${pl(diff(k.birth,T),'Tag','Tage')}`:`Elternzeit in ${pl(diff(E[0].start,T),'Tag','Tagen')}`;
 return`${k&&(k.termin||diff(k.birth,T)<=14)?`<div class="card peach" style="margin-top:12px"><h3>Ist ${esc(k.name)} schon da?</h3><p>Mit dem Geburtstag rechnet die App Vorsorge, Anträge und Alter neu aus.</p><div class="bar">${X('geboren','Ja, Geburtstag eintragen',k.id,'dk')}</div></div>`:''}<button type="button" class="info" data-a="startklar">${icon('check')}<span>Startklar: ${z.jetzt?`${pl(z.jetzt,'Sache','Sachen')} jetzt dran`:'gerade nichts offen'}, ${bis}</span></button>`}

/* ---------- Zurück in den Job ---------- */
let wahl='';
const rueckEz=()=>{const T=today();return alleEz().filter(e=>e.end&&e.end>=plus(T,-30)).sort((a,b)=>a.end<b.end?-1:1)};
const arbeitstag=d=>{d=plus(d,1);while([0,6].includes(D(d).getDay())||holi(d,land()))d=plus(d,1);return d};
export const jobWahl=k=>{wahl=k;job()};
export function job(hin){const T=today(),R=rueckEz(),key=e=>`${e.kid.id}|${e.start}|${e.who}`,e=R.find(x=>key(x)===wahl)||R.find(x=>x.who===me())||R[0];LISTE=e?rueckweg(e):[];
 const y=hin?0:$('fs').open&&document.querySelector('[data-plan=job]')?$('fs').scrollTop:0,t=e&&arbeitstag(e.end),n=e?diff(t,T):0;
 fs(`${kopf('Zurück in den Job')}<div data-plan="job"></div><span class="kopfbild">${kachelJob()}</span>${R.length>1?`<div class="seg">${R.slice(0,4).map(x=>`<button type="button" class="${x===e?'on':''}" data-a="jobwer" data-id="${esc(key(x))}">${esc(x.who||'Elternzeit')}</button>`).join('')}</div>`:''}
 ${e?`<div class="card" style="margin-top:14px"><h3 class="zahl">${n>0?`Noch ${pl(n,'Tag','Tage')}`:n===0?'Heute geht es los':'Der Anfang ist geschafft'}</h3><p>Erster Arbeitstag${e.who?` von ${esc(e.who)}`:''}: ${nah(t,{weekday:'long',day:'numeric',month:'long'})}</p>${balken(zaehl(LISTE))}</div>${listen(LISTE)}`:`<div class="card tint" style="margin-top:14px"><h3>Wann endet die Elternzeit?</h3><p>Trag Beginn und Ende ein. Dann rechnet die App rückwärts: Teilzeitantrag, Gespräch, Eingewöhnung, Probetag.</p><div class="bar">${kids().length?X('ez','Elternzeit eintragen','','go'):X('kid','Erst das Kind anlegen','','go')}</div></div>`}
 <section id="bringen">${woche()}</section>`);if(hin)$('bringen')?.scrollIntoView({block:'start'});else $('fs').scrollTop=y}

/* ---------- Bringen, holen, krank ---------- */
const TG=['','Mo','Di','Mi','Do','Fr'],LANG=['','Montag','Dienstag','Mittwoch','Donnerstag','Freitag'],AND='andere';
const leute=()=>['',...members().slice(0,4),AND], wname=w=>w===AND?'jemand anderes':w, gibts=w=>w===AND||members().includes(w)?w:'';
export const zeiten=()=>({b:'',h:'',ab:'',...S.bring.zeit});
const tag=i=>S.bring[i]||{};
export const plan5=()=>[1,2,3,4,5].some(i=>gibts(tag(i).b)||gibts(tag(i).h));
export function bringe(x){const[i,f]=x.split('|'),L=leute(),o=tag(i),n={...o,[f]:L[(L.indexOf(gibts(o[f]))+1)%L.length]};put('bring',i,n.b||n.h||n.k?n:null)}
export const bringZeit=(f,v)=>put('bring','zeit',{...zeiten(),[f]:v});
const zelle=(i,f,l)=>{const w=gibts(tag(i)[f]);return`<button type="button" class="wz1" style="${w&&w!==AND?pc(w):''}" data-w="${w?w===AND?'x':'p':''}" data-a="bringe" data-id="${i}|${f}" aria-label="${LANG[i]}, ${l}: ${w?esc(wname(w)):'noch offen'}, ändern">${w===AND?'Andere':w?esc(w):'offen'}</button>`};
function woche(){const z=zeiten(),M=members().slice(0,4),n=f=>w=>[1,2,3,4,5].filter(i=>gibts(tag(i)[f])===w).length,bh=w=>n('b')(w)+n('h')(w),da=plan5(),kr=[1,2,3,4,5].some(i=>gibts(tag(i).k));
 return`<h3 class="koh">Bringen, holen, krank</h3><p class="soft">Antippen wechselt die Person. Die dritte Spalte gilt, wenn euer Kind krank ist und zu Hause bleibt.</p><div class="card bw"><span></span><b>Bringt</b><b>Holt</b><b>Krank</b>${[1,2,3,4,5].map(i=>`<b>${TG[i]}</b>${zelle(i,'b','bringt')}${zelle(i,'h','holt')}${zelle(i,'k','bei Krankheit zu Hause')}`).join('')}</div>
 ${da?`<p class="soft" style="margin-top:10px">Wege pro Woche: ${M.map(m=>`${esc(m)} ${bh(m)}`).join(', ')}.${kr?` Bei Krankheit: ${M.map(m=>`${esc(m)} ${pl(n('k')(m),'Tag','Tage')}`).join(', ')}.`:''}</p>`:''}
 <div class="two"><label>Bringen um<input type="time" data-bz="b" value="${esc(z.b)}"></label><label>Holen um<input type="time" data-bz="h" value="${esc(z.h)}"></label></div><label>Gilt ab<input type="date" data-bz="ab" value="${esc(z.ab)}"></label><p class="soft">Ab dann steht auf der Startseite, wer heute bringt und holt. Ohne Datum gilt es sofort.</p>${da?`<div class="bar">${X('bringteil','Plan verschicken')}</div>`:''}`}
export const bringText=()=>{const z=zeiten();return`Bringen und Holen${z.ab&&z.ab>today()?` ab ${nah(z.ab,{day:'numeric',month:'long'})}`:''}\n`+[1,2,3,4,5].filter(i=>gibts(tag(i).b)||gibts(tag(i).h)||gibts(tag(i).k)).map(i=>{const o=tag(i);return`${LANG[i]}: `+[gibts(o.b)&&`${wname(o.b)} bringt`,gibts(o.h)&&`${wname(o.h)} holt`,gibts(o.k)&&`bei Krankheit ${wname(o.k)}`].filter(Boolean).join(', ')}).join('\n')+(z.b||z.h?`\n${[z.b&&`Bringen um ${z.b} Uhr`,z.h&&`Holen um ${z.h} Uhr`].filter(Boolean).join(', ')}`:'')};
// Startseite: heute, ab dem frühen Abend morgen
export function bringZeile(){if(!plan5()||!kids().length)return'';const z=zeiten(),h=now().getHours(),mo=h>=17,d=mo?plus(today(),1):today(),i=D(d).getDay(),o=tag(i),b=gibts(o.b),k=gibts(o.h);if(i<1||i>5||z.ab&&d<z.ab||holi(d,land())||!b&&!k)return'';
 const krank=!!all('krank').find(x=>!x.to&&S.kinder[x.kid]),wk=gibts(o.k);if(krank&&wk)return`<button type="button" class="info" data-a="job" data-id="hin">${icon('home')}<span>${mo?'Morgen':'Heute'} krank zu Hause: laut Plan ist ${esc(wname(wk))} dran</span></button>`;
 return`<button type="button" class="info" data-a="job" data-id="hin">${icon('clock')}<span>${mo?'Morgen: ':''}${[b&&`${esc(b===AND?'Jemand anderes':b)} bringt${z.b?` um ${z.b}`:''}`,k&&`${esc(k===AND&&!b?'Jemand anderes':wname(k))} holt${z.h?` um ${z.h}`:''}`].filter(Boolean).join(', ')}</span></button>`}
export const jobRelevant=()=>kids().length>0;

/* ---------- Offene Seite nach Änderungen neu zeichnen ---------- */
export function neu(){const p=$('fs').open&&document.querySelector('#fsb [data-plan]')?.dataset.plan;if(p!=='startklar'&&p!=='job')return;const y=$('fs').scrollTop,a=document.activeElement?.dataset?.id,b=document.activeElement?.dataset?.a;if(document.activeElement?.dataset?.bz)return;p==='job'?job():startklar();$('fs').scrollTop=y;if(b&&!$('sh').open)[...document.querySelectorAll(`#fsb [data-a="${b}"]`)].find(e=>e.dataset.id===a)?.focus({preventScroll:true})}

/* ---------- Bilder ---------- */
export const kachelStart=()=>`<span class="wpic" style="background:var(--peach)"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="168" rx="98" ry="7" fill="#000" opacity=".1"/><path d="M78 74c0-30 14-44 34-44s34 14 34 44" fill="none" stroke="#8a3b5c" stroke-width="9" stroke-linecap="round"/><path d="M36 74h152a10 10 0 0 1 10 11l-8 70a13 13 0 0 1-13 12H47a13 13 0 0 1-13-12l-8-70a10 10 0 0 1 10-11z" fill="#ff7d9c"/><path d="M168 74h20a10 10 0 0 1 10 11l-8 70a13 13 0 0 1-13 12h-19c8-20 12-60 10-93z" fill="#e05f80"/><path d="M58 74c0-20 8-30 22-30 6-10 22-10 28 0 14 0 22 10 22 30z" fill="#7fd6c2"/><path d="M80 44c2 9 26 9 28 0" fill="none" stroke="#4fb09a" stroke-width="4" stroke-linecap="round"/><circle cx="94" cy="62" r="3" fill="#2f8f78"/><rect x="52" y="100" width="84" height="46" rx="10" fill="#fff" opacity=".92"/><circle cx="82" cy="119" r="4" fill="#2a1233"/><circle cx="106" cy="119" r="4" fill="#2a1233"/><path d="M87 129q7 7 14 0" fill="none" stroke="#2a1233" stroke-width="3.500" stroke-linecap="round"/><circle cx="73" cy="127" r="4.500" fill="#ffb3c4"/><circle cx="115" cy="127" r="4.500" fill="#ffb3c4"/><g transform="rotate(9 190 92)"><rect x="160" y="42" width="58" height="80" rx="9" fill="#fff"/><rect x="160" y="42" width="58" height="80" rx="9" fill="none" stroke="#e7d9ea" stroke-width="2"/><rect x="177" y="35" width="24" height="13" rx="5" fill="#ffcb3d"/><path d="M169 64l4 4 7-8M169 84l4 4 7-8" fill="none" stroke="#1a7a5c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="174" cy="105" r="5" fill="none" stroke="#c9b6d3" stroke-width="3"/><path d="M188 66h20M188 86h16M188 105h19" stroke="#d9cde3" stroke-width="5" stroke-linecap="round"/></g></svg></span>`;
export const kachelJob=()=>`<span class="wpic" style="background:var(--skyc)"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="168" rx="98" ry="7" fill="#000" opacity=".1"/><path d="M92 66V54a11 11 0 0 1 11-11h34a11 11 0 0 1 11 11v12" fill="none" stroke="#6b3a24" stroke-width="9"/><rect x="36" y="64" width="168" height="102" rx="16" fill="#c98a4b"/><path d="M178 64h10a16 16 0 0 1 16 16v70a16 16 0 0 1-16 16h-22c10-22 14-66 12-102z" fill="#a86c33"/><path d="M36 100c40 20 128 20 168 0V80a16 16 0 0 0-16-16H52a16 16 0 0 0-16 16z" fill="#e0a566"/><rect x="108" y="104" width="24" height="20" rx="6" fill="#ffcb3d"/><circle cx="120" cy="114" r="3.500" fill="#6b3a24"/><circle cx="78" cy="136" r="4" fill="#2a1233"/><circle cx="102" cy="136" r="4" fill="#2a1233"/><path d="M83 146q7 7 14 0" fill="none" stroke="#2a1233" stroke-width="3.500" stroke-linecap="round"/><path d="M150 64c-2-16-10-22-14-32 10-6 18 0 20 10 6-12 18-14 24-6-4 10-14 14-16 28z" fill="#7fd6c2"/><path d="M52 64l-5-30a5 5 0 0 1 4-6l12-2a5 5 0 0 1 6 4l6 34z" fill="#fff"/><path d="M53 38l12-2M55 48l12-2" stroke="#8fc7ee" stroke-width="4" stroke-linecap="round"/><g transform="translate(184 128)"><circle r="16" fill="none" stroke="#ff7d9c" stroke-width="6"/><ellipse cx="0" cy="-17" rx="15" ry="6.500" fill="#fff"/><circle cx="0" cy="-26" r="7" fill="#fbdcc2"/></g></svg></span>`;
