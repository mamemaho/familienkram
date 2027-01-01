// Speicher auf dem Gerät: IndexedDB. Jeder Eintrag trägt den Zeitpunkt der letzten Änderung (u),
// Gelöschtes bleibt als Marke (x) erhalten, damit zwei Handys sich einigen können.
import {today,isD,plus} from './util.js';
export const COLS=['items','feste','kinder','einkauf','voraus','hut','momente','fragen','essen','gerichte','woche','log','wo','krank','gabe','kost','frost','frei','pack','tag','etikett','merk','routine','schritt','bring','nacht','helfer','bitte','kiste','mass','posten','sache','kontakt','feier','gast','dienst','leiter','bissen','rest','conf'];
export const S=Object.fromEntries(COLS.map(c=>[c,{}]));
const RAW={}; // alle Dokumente samt Löschmarken: 'items/abc' -> {...}
let dbp,onchange=()=>{},onfail=()=>{},chain=Promise.resolve();
export const listen=(f,g)=>{onchange=f;onfail=g||onfail};
export const conf=()=>S.conf.main||{}, dev=()=>S.conf.device||{};
export const all=c=>Object.entries(S[c]).map(([id,d])=>({...d,id}));
const local=k=>k==='conf/device';
// Kind und Einstellungen führen je Feld einen Zeitstempel (fu), damit zwei Handys verschiedene Angaben gleichzeitig ändern können
const FM=k=>k.startsWith('kinder/')||k.startsWith('feier/')||k==='conf/main', same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function fields(a,b){const o={...a},fu={...a.fu};for(const f of new Set([...Object.keys(a),...Object.keys(b)])){if(f==='u'||f==='fu')continue;const x=a.fu?.[f]??(f in a?a.u:0),y=b.fu?.[f]??(f in b?b.u:0);if(y>x){if(f in b)o[f]=b[f];else delete o[f];fu[f]=y}else if(x)fu[f]=x}o.fu=fu;o.u=Math.max(a.u,b.u);return o}

// iOS trennt die Verbindung zum Speicher gelegentlich, etwa nach einem Update. Dann wird sie neu aufgebaut, statt aufzugeben
let gesperrt=false;export const zu=()=>gesperrt;
function open(){return dbp??=new Promise((ok,no)=>{setTimeout(()=>no(new DOMException('Keine Antwort','TimeoutError')),6000);const q=indexedDB.open('familienkram',2);
 q.onupgradeneeded=()=>{const d=q.result;for(const s of['docs','photos','snap'])if(!d.objectStoreNames.contains(s))d.createObjectStore(s)};
 q.onblocked=()=>onfail('blocked');q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();dbp=null};d.onclose=()=>{dbp=null};ok(d)};q.onerror=()=>no(q.error)})}
const einmal=(s,m,f)=>open().then(d=>new Promise((ok,no)=>{const t=d.transaction(s,m),q=f(t.objectStore(s));t.oncomplete=()=>ok(q?.result);t.onerror=t.onabort=()=>no(t.error||new Error('abgebrochen'))}));

const FEST=/Quota|DataError|DataCloneError|ConstraintError/;
const tx=async(s,m,f)=>{for(let i=0;;i++)try{return await einmal(s,m,f)}catch(e){if(i>3||FEST.test(e?.name))throw e;const alt=dbp;dbp=null;alt?.then(d=>d.close()).catch(()=>{});await new Promise(r=>setTimeout(r,120*2**i))}};

function index(k,d){const i=k.indexOf('/'),c=k.slice(0,i),id=k.slice(i+1);if(!S[c])return;if(d&&!d.x)S[c][id]=d;else delete S[c][id]}
export async function load(){let k,v;
 try{[k,v]=await Promise.all([tx('docs','readonly',s=>s.getAllKeys()),tx('docs','readonly',s=>s.getAll())])}catch(e){gesperrt=true;throw e}
 k.forEach((x,i)=>{RAW[x]=v[i];index(x,v[i])});
 // Übernahme aus der ersten Version: gerätebezogene Angaben wandern in conf/device
 const m=S.conf.main;if(m&&(m.exp||m.bk)&&!S.conf.device){const{exp,bk,...r}=m;put('conf','device',{exp:exp||{},bk:bk||''});put('conf','main',r)}
 if(!k.length)zurueckgeholt=await ausKopie();
 await snapshot();kopie();return k.length}
const write=(k,d)=>{if(gesperrt)return chain;kt||=setTimeout(kopie,4000);chain=chain.then(()=>tx('docs','readwrite',s=>d?s.put(d,k):s.delete(k))).catch(()=>onfail('write'));return chain};
export const settled=()=>chain;
export function put(c,id,d,u){const k=c+'/'+id;let n;if(d){n=JSON.parse(JSON.stringify(d));delete n.id;delete n.x;n.u=u||Date.now();if(FM(k)){const p=RAW[k]&&!RAW[k].x?RAW[k]:{};n.fu={...p.fu};for(const f of new Set([...Object.keys(n),...Object.keys(p)]))if(f!=='u'&&f!=='fu'&&!same(n[f],p[f]))n.fu[f]=n.u}}else n=RAW[k]?{x:1,u:u||Date.now()}:null;
 if(n)RAW[k]=n;else delete RAW[k];index(k,n);if(c!=='conf')mark(1);onchange(c);return write(k,n)}
export const has=(c,id)=>!!RAW[c+'/'+id];
export const patch=(c,id,p)=>put(c,id,{...S[c][id],...p});
export const setConf=p=>put('conf','main',{...conf(),...p}), setDev=p=>put('conf','device',{...dev(),...p});
const mark=v=>{try{v?localStorage.fk_dirty='1':localStorage.removeItem('fk_dirty')}catch{}};
export const dirty=()=>{try{return!!localStorage.fk_dirty}catch{return true}}, backed=()=>{mark(0);return setDev({bk:today()})};

/* Fotos liegen getrennt, als Rohdaten */
export const photoPut=async(id,b)=>{const buf=await b.arrayBuffer();return tx('photos','readwrite',s=>s.put({buf,type:b.type},id))};
export const photoGet=id=>tx('photos','readonly',s=>s.get(id)).then(r=>r?new Blob([r.buf],{type:r.type}):null);
export const photoDel=id=>tx('photos','readwrite',s=>s.delete(id));
const urls={};
export async function photoUrl(id){if(urls[id])return urls[id];const b=await photoGet(id).catch(()=>null);return b?urls[id]=URL.createObjectURL(b):''}

/* Zweitkopie in einem anderen Speicher des Geräts. Ist die Datenbank leer, holt die App sich daraus alles zurück */
const KOPIE='sicher-1';let kt=0;export let zurueckgeholt=0;
export const zahl=()=>Object.entries(RAW).filter(([k,d])=>!d.x&&!local(k)).length;
export async function kopie(){clearTimeout(kt);kt=0;const n=zahl();if(gesperrt||!n)return;try{localStorage.fk_da='1'}catch{}if(!('caches'in self))return;
 try{const c=await caches.open(KOPIE),a=await c.match('kopie'),m=+a?.headers.get('x-n')||0;if(a&&n<m/2)await c.put('davor',a);await c.put('kopie',new Response(JSON.stringify(RAW),{headers:{'x-n':String(n),'x-at':String(Date.now())}}))}catch{}}
export const kopieJetzt=()=>{if(kt)kopie()};
async function ausKopie(){try{const r=await(await caches.open(KOPIE)).match('kopie');if(!r)return 0;let n=0;for(const[k,d]of Object.entries(await r.json())){if(!d||typeof d!=='object')continue;RAW[k]=d;index(k,d);write(k,d);if(!d.x&&!local(k))n++}await settled();return n}catch{return 0}}
// Was auf dem Gerät noch zu finden ist, nur lesend
export async function spuren(){const o={n:zahl(),snaps:await snaps(),davor:0,plan:null,merker:false};try{o.merker=!!(localStorage.fk_da||localStorage.fk_dirty)}catch{}
 try{const d=await(await caches.open(KOPIE)).match('davor');o.davor=+d?.headers.get('x-n')||0}catch{}try{if(await caches.has('plan-1'))o.plan=await(await(await caches.open('plan-1')).match('plan'))?.json()||null}catch{}return o}

/* Zwischenstände: einmal am Tag und vor jedem Eingriff, die letzten zehn bleiben */
export async function snapshot(tag=''){const key=today()+(tag?' '+new Date().toTimeString().slice(0,5)+' '+tag:'');
 try{const keys=await tx('snap','readonly',s=>s.getAllKeys());if(keys.includes(key))return;if(!Object.keys(RAW).length)return;
  await tx('snap','readwrite',s=>s.put(JSON.stringify(RAW),key));for(const k of keys.sort().slice(0,Math.max(0,keys.length-9)))await tx('snap','readwrite',s=>s.delete(k))}catch{}}
export const snaps=()=>tx('snap','readonly',s=>s.getAllKeys()).then(k=>k.sort().reverse()).catch(()=>[]);
export async function snapBack(key){const t=await tx('snap','readonly',s=>s.get(key));if(!t)return 0;await snapshot('vor dem Zurückholen');const old=JSON.parse(t),u=Date.now();let n=0;
 for(const k of new Set([...Object.keys(old),...Object.keys(RAW)])){if(local(k))continue;const a=old[k],b=RAW[k],i=k.indexOf('/');if(JSON.stringify(a)===JSON.stringify(b))continue;n++;put(k.slice(0,i),k.slice(i+1),a&&!a.x?a:null,u)}return n}

/* Ausgabe und Zusammenführen */
export function dump(days=0){const o={},min=days?Date.now()-days*864e5:0,T=today();for(const[k,d]of Object.entries(RAW)){if(local(k))continue;if(days&&d.x&&d.u<min)continue;if(days&&k.startsWith('items/')&&d.done&&d.u<min)continue;if(days&&k.startsWith('log/')&&d.d<plus(T,-days))continue;if(days&&k.startsWith('essen/')&&k.slice(6,16)<plus(T,-21))continue;if(days&&k.startsWith('frei/')&&d.d<plus(T,-days))continue;if(days&&/^nacht\/\d/.test(k)&&k.slice(6)<plus(T,-10))continue;if(days&&k.startsWith('gabe/')&&(d.t||d.u)<Date.now()-14*864e5)continue;if(days&&k.startsWith('tag/')&&(d.t||d.u)<Date.now()-4*864e5)continue;if(days&&k.startsWith('dienst/')&&!d.x&&d.d<plus(T,-35))continue;if(days&&k.startsWith('gast/')&&!d.x&&!(S.feier[d.f]&&(!S.feier[d.f].d||S.feier[d.f].d>=plus(T,-60))))continue;if(days&&k.startsWith('feier/')&&!d.x&&d.d&&d.d<plus(T,-60))continue;o[k]=d}return o}
const str=(o,l)=>l.forEach(k=>o[k]=o[k]==null?'':String(o[k]).slice(0,4000)),dt=(o,l)=>l.forEach(k=>{if(!isD(o[k]))o[k]=''}),lines=(a,n,m)=>(Array.isArray(a)?a:[]).filter(x=>x!=null&&typeof x!=='object').map(x=>String(x).slice(0,m)).slice(0,n);
let CATS=[],OCCS=[],REPS=[];export const rules=(a,b,c)=>{CATS=a;OCCS=b;REPS=c};
export function clean(c,id,x){if(!COLS.includes(c)||!/^[\w:.\- äöüÄÖÜß]{1,90}$/.test(id)||!x||typeof x!=='object'||Array.isArray(x))return null;const o={...x};if(o.x)return{x:1,u:+o.u||1};
 if(c==='items'){if(!CATS.includes(o.cat))o.cat='amt';str(o,['title','note','who','time','repeat','ref','payer','by','kid']);if(!/^(kv|beihilfe|beide|job|steuer|nein)?$/.test(o.payer))o.payer='';dt(o,['date','doneAt','last']);if(!REPS.includes(o.repeat))o.repeat='';if(!/^\d\d:\d\d$/.test(o.time))o.time='';o.amount=+o.amount||0;o.supply=+o.supply||0;o.step=+o.step||0;o.done=!!o.done;o.pics=(Array.isArray(o.pics)?o.pics:[]).map(String).filter(p=>/^\w+$/.test(p));if(o.giro&&typeof o.giro==='object')o.giro=Object.fromEntries(['name','iban','ref'].map(k=>[k,String(o.giro[k]??'').slice(0,140)]));else delete o.giro;if(o.cal)o.cal=1;else delete o.cal;if(+o.dur>0&&+o.dur<=600)o.dur=+o.dur;else delete o.dur;if(typeof o.ak==='string'&&o.ak)o.ak=o.ak.slice(0,240);else delete o.ak;if(o.akn)o.akn=1;else delete o.akn;if(o.ign&&o.done)o.ign=1;else delete o.ign;if(o.au&&o.done)o.au=1;else delete o.au;if(+o.mit>0)o.mit=Math.min(999,Math.round(+o.mit));else delete o.mit}
 if(c==='rest'){if(!/^(mit|weg)$/.test(o.w)||!isD(o.d)||!isD(o.at))return null}
 if(c==='feste'){if(!OCCS.includes(o.occ))return null;str(o,['name','rel','likes','cycle']);dt(o,['date']);o.step=+o.step||0;o.budget=+o.budget||'';for(const k of['ideas','given'])o[k]=(Array.isArray(o[k])?o[k]:[]).filter(i=>i&&i.t)}
 if(c==='kinder'){if(!isD(o.birth))return null;str(o,['name']);o.ez=(Array.isArray(o.ez)?o.ez:[]).filter(e=>e&&isD(e.start)&&(!e.end||isD(e.end)))}
 if(c==='einkauf'){str(o,['t','q','g']);if(!o.t)return null;o.at=+o.at||0;o.done=!!o.done}
 if(c==='momente'){str(o,['t','first','kid']);if(!isD(o.d))return null;o.pic=/^\w+$/.test(o.pic||'')?o.pic:''}
 if(c==='log'){str(o,['t','c','w']);if(!isD(o.d))return null}
 if(c==='tag'){str(o,['kid','k']);o.t=+o.t||0;if(!/^[ewsa]$/.test(o.k)||!o.t)return null;if(!/^[lrfb]$/.test(o.a||''))delete o.a;if(!/^[nsb]$/.test(o.i||''))delete o.i;for(const[k,z]of[['d',180],['m',500]])if(+o[k]>0&&+o[k]<=z)o[k]=Math.round(+o[k]);else delete o[k];if(o.r&&/^[lr]$/.test(o.a||''))o.r=1;else delete o.r}
 // Älteren Krankheiten fehlt das Ende, eine Liste steckt nur noch in Sicherungen früherer Fassungen
 if(c==='krank'){str(o,['kid']);if(!isD(o.from))return null;dt(o,['to']);o.log=(Array.isArray(o.log)?o.log:[]).filter(l=>l&&typeof l==='object'&&+l.t&&/^(temp|med|note)$/.test(l.k)).slice(0,400).map(l=>({t:+l.t,k:l.k,v:String(l.v??'').slice(0,200),w:String(l.w??'').slice(0,60)}))}
 if(c==='gabe'){str(o,['kid','k','v','m','w']);o.t=+o.t||0;o.v=o.v.slice(0,200);o.m=o.m.slice(0,60);if(!/^(temp|med|note)$/.test(o.k)||!o.t||!o.v)return null;for(const[k,z]of[['h',48],['mal',12]])if(+o[k]>0&&+o[k]<=z)o[k]=+o[k];else delete o[k]}
 if(c==='kost'){str(o,['kid','f','n','r','note']);if(!o.kid||!/^\w{1,40}$/.test(o.f)||!o.n||!isD(o.d))return null;o.n=o.n.slice(0,40);o.note=o.note.slice(0,300);if(!/^(mag|naja|nein)?$/.test(o.r))o.r=''}
 if(c==='frost'){str(o,['n','w','r']);if(!o.n||!isD(o.d))return null;o.n=o.n.slice(0,80);if(o.w!=='e')o.w='b';if(!/^\w{0,40}$/.test(o.r))o.r='';o.p=Math.min(400,Math.max(0,Math.round(+o.p)||0))}
 if(c==='frei'){str(o,['w','t']);if(!isD(o.d))return null;o.t=o.t.slice(0,80);o.m=Math.min(1440,Math.max(0,Math.round(+o.m)||0))}
 if(c==='etikett'){str(o,['n','f']);o.s=(Array.isArray(o.s)?o.s:[]).map(String).filter(i=>/^[a-z][a-z0-9]{1,4}$/.test(i)).slice(0,30);if(!o.n||!o.s.length)return null;o.n=o.n.slice(0,60);if(!/^(weiss|bunt|dunkel)?$/.test(o.f))o.f='';o.wo=o.wo?1:0}
 if(c==='fragen'){str(o,['t','a','kid'])}if(c==='wo'){str(o,['t','o'])}
 // Ein Eintrag je Tag und Mahlzeit. Das Abendessen heißt nur wie der Tag, so stammt es aus der ersten Fassung.
 if(c==='essen'){if(!isD(id.slice(0,10))||!/^(\.(f|m|bf|bm|bn|ba))?$/.test(id.slice(10)))return null;str(o,['n','r','who','ok','q']);if(!o.n)return null;o.n=o.n.slice(0,120);o.z=lines(o.z,40,120);if(!/^[\w]{0,40}$/.test(o.r))o.r='';if(!/^\w{0,40}$/.test(o.ok))o.ok='';if(!/^(rest|mit|frost)?$/.test(o.q))o.q='';if(o.fr!=null&&!/^\w{1,40}$/.test(o.fr))delete o.fr;if(o.fr)o.fp=Math.min(20,Math.max(1,+o.fp||1));else delete o.fp;o.p=Math.min(60,Math.max(0,+o.p||0));o.in=!!o.in}
 if(c==='gerichte'){str(o,['n','w','url','pic','note']);o.n=o.n.slice(0,80);if(!o.n)return null;o.z=lines(o.z,60,200);o.s=lines(o.s,60,1200);if(o.w!=='b')o.w='e';if(!/^https?:\/\/\S+$/i.test(o.url))o.url='';if(!/^\w*$/.test(o.pic))o.pic='';for(const k of['t','p','ab'])o[k]=Math.min(999,Math.max(0,Math.round(+o[k]||0)))}
 if(c==='merk'){o.f=o.f?1:0;o.no=o.no?1:0;if(!o.f&&!o.no)return null}
 if(c==='pack'){str(o,['n']);o.l=(Array.isArray(o.l)?o.l:[]).filter(i=>i&&i.t).map(i=>({t:String(i.t).slice(0,120),ok:!!i.ok}))}
 const uhr=(l)=>l.forEach(k=>{if(!/^\d\d:\d\d$/.test(o[k]||''))o[k]=''}),kurz=(k,n)=>o[k]=o[k].slice(0,n);
 if(c==='routine'){str(o,['n','a','f','r','nach','w','lw','vw','note']);dt(o,['last','ab','vor','sk','sp']);kurz('n',80);kurz('note',300);if(!o.n.trim())return null;if(o.a!=='w')o.a='h';if(!/^[tnf]$/.test(o.r))o.r='n';o.g=[20,30,40,60,90].includes(+o.g)?+o.g:0;if(!/^(hell|bunt|dunkel|fein|baby)?$/.test(o.f))o.f='';o.tg=[...new Set((Array.isArray(o.tg)?o.tg:[]).map(Number).filter(x=>x>=1&&x<=7))].sort();if(o.r==='t'&&!o.tg.length)o.tg=[1];o.alle=Math.min(365,Math.max(1,Math.round(+o.alle)||7));if(!/^\w{0,40}$/.test(o.nach))o.nach=''}
 if(c==='schritt'){if(o.no)return{no:1,u:+o.u||1};if(!isD(o.ok))return null;str(o,['w'])}
 if(c==='bring'){if(id==='zeit'){str(o,['b','h','ab']);uhr(['b','h']);dt(o,['ab'])}else{if(!/^[1-5]$/.test(id))return null;str(o,['b','h','k'])}}
 if(c==='nacht'){if(id==='zeit'){str(o,['von','um','bis']);if(!['von','um','bis'].every(k=>/^\d\d:\d\d$/.test(o[k])))return null}else{if(!isD(id))return null;str(o,['a','b'])}}
 if(c==='helfer'){str(o,['n','t']);kurz('n',40);kurz('t',120);if(!o.n.trim())return null}
 if(c==='bitte'){str(o,['n','h','z','bis','s']);dt(o,['d','at']);uhr(['z','bis']);kurz('n',120);kurz('h',40);if(!o.n||!o.h)return null;if(!/^(ja|nein)?$/.test(o.s))o.s='';o.dank=o.dank?1:0}
 if(c==='kiste'){str(o,['n','s','o','kid']);dt(o,['d']);kurz('n',80);kurz('o',80);if(!/^(auf|leih|geliehen)$/.test(o.s))return null;if(!o.d)o.d=today();o.z=+o.z>=0&&+o.z<200?+o.z||0:0;o.l=Object.fromEntries(Object.entries(o.l&&typeof o.l==='object'?o.l:{}).filter(([k,v])=>/^\w{1,12}$/.test(k)&&+v>0).map(([k,v])=>[k,Math.min(99,Math.round(+v))]))}
 if(c==='leiter'){str(o,['note']);o.note=o.note.slice(0,300);dt(o,['seit','stop','fertig']);const n=Math.round(+o.s);if(!(n>=0&&n<=6)||!o.seit)return null;o.s=n;o.tage=Math.min(60,Math.max(3,Math.round(+o.tage)||3));const h=o.hin;o.hin=h&&typeof h==='object'&&+h.s>=1&&+h.s<=6&&isD(h.d)?{s:Math.round(+h.s),d:h.d}:null;if(!n&&!o.hin&&!o.stop)return null}
 if(c==='bissen'){str(o,['kid','t','w','b','note']);uhr(['t']);kurz('note',300);o.s=Math.round(+o.s);o.p=Math.round(+o.p);if(!o.kid||!isD(o.d)||!(o.s>=1&&o.s<=6)||!(o.p>=1&&o.p<=4))return null;if(!/^(gut|leicht|nein)?$/.test(o.w))o.w='';if(!/^[ftn]?$/.test(o.b))o.b='';o.sy=(Array.isArray(o.sy)?o.sy:[]).filter(x=>/^(haut|bauch|durch|verst|spuck|unruhe|blut|quad|schwell|erbr|luft|schlaff)$/.test(x))}
 if(c==='mass'){str(o,['kid']);if(!o.kid||!isD(o.d))return null;o.g=Math.round(+o.g)||0;if(o.g<400||o.g>35000)return null;for(const[k,a,z]of[['l',20,140],['u2',20,65]])o[k]=+o[k]>=a&&+o[k]<=z?+o[k]:0}
 if(c==='posten'){str(o,['n','t','r','g','w','ke','nr']);dt(o,['von','bis','ende']);kurz('n',60);kurz('nr',40);if(!o.n.trim())return null;if(o.t!=='e')o.t='a';if(!/^m(1|3|6|12)$/.test(o.r))o.r='m1';if(!/^(wohnen|energie|netz|vers|kind|mobil|abo|sparen|rest)?$/.test(o.g))o.g='rest';if(o.t==='a'&&!o.g)o.g='rest';if(!/^[twm]$/.test(o.ke))o.ke='m';o.b=Math.min(1e7,Math.max(0,+o.b||0));o.v=o.v?1:0;o.kf=Math.min(99,Math.max(0,Math.round(+o.kf)||0));o.vl=[1,3,6,12].includes(+o.vl)?+o.vl:0;for(const k of['gek','ok'])if(!isD(o[k]))delete o[k];if(o.gb)o.gb=1}
 if(c==='sache'){str(o,['n','a','h','nr','note','tuev']);dt(o,['d','ab']);kurz('n',60);kurz('h',60);kurz('nr',80);kurz('note',600);if(!o.n.trim())return null;if(!/^[garmh]$/.test(o.a))o.a='g';if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(o.tuev))o.tuev='';o.p=Math.min(1e7,Math.max(0,+o.p||0));o.gar=[12,24,36,60,120].includes(+o.gar)?+o.gar:0;o.pics=(Array.isArray(o.pics)?o.pics:[]).map(String).filter(p=>/^\w+$/.test(p));o.w=(Array.isArray(o.w)?o.w:[]).filter(w=>w&&w.n).slice(0,20).map(w=>({n:String(w.n).slice(0,60),m:Math.min(120,Math.max(1,Math.round(+w.m)||6)),l:isD(w.l)?w.l:'',...(isD(w.sp)?{sp:w.sp}:{})}));if(!isD(o.gok))delete o.gok}
 if(c==='kontakt'){str(o,['n','t','tel','note']);kurz('n',60);kurz('t',40);kurz('tel',40);kurz('note',160);if(!o.n.trim())return null}
 if(c==='feier'){str(o,['n','ort','note','kid','fest','th']);dt(o,['d']);uhr(['von','bis']);kurz('n',40);kurz('ort',140);kurz('note',800);if(!o.n.trim())return null;o.a=Math.min(120,Math.max(0,Math.round(+o.a)||0));if(!/^[hdw]?$/.test(o.wo||''))o.wo='h';if(!/^[a-z]{0,12}$/.test(o.th))o.th='';for(const k of['es','de','sp'])if(o[k]!=null)o[k]=lines(o[k],60,61).filter(x=>x.startsWith('*')||/^\w{1,16}$/.test(x));for(const k of Object.keys(o)){if(/^t_/.test(k)&&(!/^t_\w{1,12}$/.test(k)||!isD(o[k]))||/^n_/.test(k)&&(!/^n_\w{1,12}$/.test(k)||o[k]!==1))delete o[k]}for(const k of['ek','dk'])if(!isD(o[k]))delete o[k];if(o.ess)o.ess=1;else delete o.ess;if(o.en)o.en=1;else delete o.en;for(const[k,n]of[['einl',3000],['eink',200]])if(k in o)o[k]=typeof o[k]==='string'?o[k].slice(0,n):''}
 if(c==='dienst'){str(o,['d','p','w','b','t']);kurz('p',40);kurz('b',24);kurz('t',300);if(!isD(o.d)||!/^[jnut]$/.test(o.w)||!o.p)return null;if(o.w==='t'){if(!o.t.trim())return null}else delete o.t}
 if(c==='gast'){str(o,['f','n','s','m','a']);kurz('n',60);kurz('m',80);kurz('a',120);if(!/^\w{1,40}$/.test(o.f)||!o.n.trim())return null;if(!/^(ja|nein)?$/.test(o.s))o.s='';for(const k of['e','k'])o[k]=Math.min(60,Math.max(0,Math.round(+o[k])||0));o.at=+o.at||0;o.wir=o.wir?1:0}
 if(c==='conf'){if(id==='freq'){const f={};for(const[k,v]of Object.entries(o.f||{}))if(typeof k==='string'&&+v)f[k.slice(0,80)]=+v;return{f,u:+o.u||1}}if(id!=='main')return null;if(Array.isArray(o.members))o.members=o.members.map(String).slice(0,6);else delete o.members}
 if(o.fu&&typeof o.fu==='object')o.fu=Object.fromEntries(Object.entries(o.fu).map(([k,v])=>[k,+v||1]));else delete o.fu;o.u=+o.u||1;return o}
// revive: eine Sicherung holt Gelöschtes zurück und löscht selbst nichts, ein Abgleich übernimmt immer das Neuere
export async function merge(docs,revive){await snapshot(revive?'vor dem Einspielen':'vor dem Abgleich');let n=0,d=0;for(const[k,v]of Object.entries(docs||{})){if(local(k))continue;const i=k.indexOf('/'),c=k.slice(0,i),id=k.slice(i+1),o=clean(c,id,v);if(!o)continue;const h=RAW[k];if(revive){if(o.x)continue;if(h?.x||!h)o.u=Date.now()}if(h&&!h.x&&!o.x&&FM(k)){const m=fields(h,o);if(same({...m,fu:0,u:0},{...h,fu:0,u:0}))continue;n++;RAW[k]=m;index(k,m);write(k,m);continue}
  if(h&&h.u>=o.u)continue;if(!h&&o.x)continue;
  if(o.x){d++;RAW[k]=o;index(k,o);write(k,o)}else{n++;RAW[k]=o;index(k,o);write(k,o)}}mark(1);onchange();await settled();return{n,d}}
// Sicherungen der ersten Version: {items:{…},feste:{…}}
export const old2docs=j=>{const o={};for(const c of['items','feste','kinder','einkauf','conf'])for(const[id,x]of Object.entries(j[c]||{}))o[c+'/'+id]={...x,u:1};return o};
export async function wipe(){for(const k of Object.keys(RAW)){delete RAW[k]}for(const c of COLS)S[c]={};await tx('docs','readwrite',s=>s.clear());await tx('photos','readwrite',s=>s.clear());await tx('snap','readwrite',s=>s.clear());clearTimeout(kt);kt=0;try{await caches.delete(KOPIE);localStorage.removeItem('fk_da')}catch{}mark(0);onchange()}
export const purge=()=>{const min=Date.now()-200*864e5,alt=plus(today(),-200);for(const[k,d]of Object.entries(RAW))if((d.x&&d.u<min)||(k.startsWith('essen/')&&k.slice(6,16)<alt)||(/^nacht\/\d/.test(k)&&k.slice(6)<alt)||(k.startsWith('rest/')&&d.at<plus(today(),-60))||(k.startsWith('tag/')&&(d.t||d.u)<Date.now()-21*864e5)){delete RAW[k];index(k,null);write(k,null)}};
