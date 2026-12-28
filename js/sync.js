// Packen, QR-Abgleich, Dateien und Kalender
import {$,today,D,iso,plus,now} from './util.js';
import {S,dump,merge,old2docs,setDev,backed,photoGet,photoPut,dev} from './store.js';
export const ios=()=>/iPhone|iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
export const alone=()=>matchMedia('(display-mode:standalone)').matches||!!navigator.standalone;

const flow=async(b,T,f)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new T(f))).arrayBuffer());
export async function pack(o){const b=new TextEncoder().encode(typeof o==='string'?o:JSON.stringify(o));let r=b,f=0;if('CompressionStream'in self)try{r=await flow(b,CompressionStream,'deflate-raw');f=1}catch{r=b}const u=new Uint8Array(r.length+1);u[0]=f;u.set(r,1);return u}
export async function unpack(u){const b=u.subarray(1);return new TextDecoder().decode(u[0]?await flow(b,DecompressionStream,'deflate-raw'):b)}
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)}, un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export const url64=async o=>b64(await pack(o)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');

/* ---------- QR ---------- */
const PART=480;
const lib=n=>new Promise((ok,no)=>{if(self[n==='jsQR'?'jsQR':'qrcode'])return ok();const s=document.createElement('script');s.src=`lib/${n}.js`;s.onload=ok;s.onerror=no;document.head.append(s)});
export async function frames(o){await lib('qrcode');const u=await pack(o),n=Math.ceil(u.length/PART),a=(Math.random()*256)|0,b=(Math.random()*256)|0;if(n>250)throw new Error('zu groß');
 return Array.from({length:n},(_,i)=>{const p=u.subarray(i*PART,(i+1)*PART);let s=String.fromCharCode(70,75,2,a,b,n,i);for(const x of p)s+=String.fromCharCode(x);const q=self.qrcode(0,'L');q.addData(s,'Byte');q.make();return q})}
export async function linkCode(t){await lib('qrcode');const q=self.qrcode(0,'M');q.addData(t);q.make();return q}
export function draw(c,q){const n=q.getModuleCount(),k=Math.max(2,Math.floor(Math.min(1200,c.clientWidth*(devicePixelRatio||1))/(n+8)));c.width=c.height=k*(n+8);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.width);x.fillStyle='#000';for(let r=0;r<n;r++)for(let i=0;i<n;i++)if(q.isDark(r,i))x.fillRect((i+4)*k,(r+4)*k,k,k)}
export function collector(){let sid='',n=0,got=[];return{add(b){if(!b||b.length<8||b[0]!==70||b[1]!==75||b[2]!==2)return null;const s=b[3]+'-'+b[4];if(s!==sid){sid=s;n=b[5];got=[]}got[b[6]]=Uint8Array.from(b.slice(7));return this.state()},state:()=>({n,got:Array.from({length:n},(_,i)=>!!got[i]),full:n>0&&got.filter(Boolean).length===n}),async data(){const t=got.reduce((a,p)=>a+p.length,0),u=new Uint8Array(t);let i=0;for(const p of got){u.set(p,i);i+=p.length}return JSON.parse(await unpack(u))}}}
export async function scan(video,onstate){await lib('jsQR');const m=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}}});video.srcObject=m;video.setAttribute('playsinline','');video.muted=true;await video.play();
 const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),col=collector();let on=true,last='';c.width=c.height=720;
 const stop=()=>{on=false;m.getTracks().forEach(t=>t.stop())};
 const step=()=>{if(!on)return;if(video.videoWidth){const s=Math.min(video.videoWidth,video.videoHeight);x.drawImage(video,(video.videoWidth-s)/2,(video.videoHeight-s)/2,s,s,0,0,720,720);const r=self.jsQR(x.getImageData(0,0,720,720).data,720,720,{inversionAttempts:'dontInvert'});if(r){const st=col.add(r.binaryData);if(st){const k=st.got.join();if(k!==last){last=k;onstate(st,st.full?col:null)}if(st.full)return stop()}}}setTimeout(step,20)};step();return stop}

/* ---------- Dateien ---------- */
const file=(f,d)=>new File([d],f,{type:f.endsWith('.ics')?'text/calendar':f.endsWith('.jpg')?'image/jpeg':'application/json'});
export const canShare=f=>{try{return!!navigator.canShare?.({files:[f]})}catch{return false}};
export async function give(name,data){const f=data instanceof Blob?new File([data],name,{type:data.type}):file(name,data);
 if((ios()||/Android/.test(navigator.userAgent))&&canShare(f)){const go=()=>navigator.share({files:[f]}).then(()=>true).catch(e=>e.name==='AbortError'?false:e.name==='NotAllowedError'?{again:go}:'fail');return go()}
 if(ios()&&alone())return'fail'; // Downloads frieren installierte Web-Apps auf dem iPhone ein
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true}
const toB64=b=>new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b)});
// Was nur dieses Handy betrifft: Favoriten, Ausgeschaltetes, Leiste, Lebensphase. Geht mit in die eigene Sicherung, nicht in den Abgleich
const ANS=['an','aus','fav','leiste','phase','notag'];
const ansicht=()=>{const d=dev(),o={};for(const k of ANS)if(d[k]!=null)o[k]=d[k];return o};
// Eingespielt wird sie nur, wenn auf diesem Handy noch nichts ausgesucht ist
async function ansichtNehmen(g){if(!g||typeof g!=='object'||ANS.some(k=>dev()[k]!=null))return;const w=x=>typeof x==='string'&&/^\w{1,24}$/.test(x),l=x=>Array.isArray(x)?x.filter(w).slice(0,80):undefined,o={aus:l(g.aus),fav:l(g.fav),leiste:l(g.leiste)};
 if(g.an&&typeof g.an==='object'&&!Array.isArray(g.an))o.an=Object.fromEntries(Object.entries(g.an).filter(([k])=>w(k)).slice(0,120).map(([k,v])=>[k,v?1:0]));if(w(g.phase))o.phase=g.phase;if(g.notag)o.notag=1;for(const k in o)if(o[k]===undefined)delete o[k];if(Object.keys(o).length)await setDev(o)}
export async function bundle(photos,eigen){const o={app:'familienkram',v:2,at:new Date().toISOString(),docs:dump()};if(eigen)o.ger=ansicht();if(photos){o.photos={};const ids=new Set();for(const m of Object.values(S.momente))m.pic&&ids.add(m.pic);for(const i of Object.values(S.items))(i.pics||[]).forEach(p=>ids.add(p));for(const g of Object.values(S.gerichte))g.pic&&ids.add(g.pic);for(const s of Object.values(S.sache))(s.pics||[]).forEach(p=>ids.add(p));for(const id of ids){const b=await photoGet(id).catch(()=>null);if(b)o.photos[id]=await toB64(b)}}return JSON.stringify(o)}
/* ---------- Kennwort für Sicherungen: AES-GCM, Schlüssel aus PBKDF2 ---------- */
const RUNS=310000,key=async(pw,salt,n)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:n},await crypto.subtle.importKey('raw',new TextEncoder().encode(pw.trim().normalize('NFC')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
export async function lock(text,pw){const s=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pw,s,RUNS),await pack(text)));return{app:'familienkram',v:'k1',n:RUNS,s:b64(s),i:b64(iv),d:b64(d)}}
export async function unlock(j,pw){return unpack(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(j.i)},await key(pw,un64(j.s),Math.min(2e6,+j.n||RUNS)),un64(j.d))))}
export async function take(text){const j=JSON.parse(text);let r;if(j.v==='k1'){if(dev().pw)try{const t=await unlock(j,dev().pw);return await take(t)}catch{}const e=new Error('kennwort');e.j=j;throw e}
 if(j.v===2&&j.docs)r=await merge(j.docs,!j.from);else if(j.items||j.einkauf||j.kinder)r=await merge(old2docs(j),true);else throw new Error('fremd');
 if(!j.from)await ansichtNehmen(j.ger);
 for(const[id,d]of Object.entries(j.photos||{})){const m=/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(d);if(/^\w+$/.test(id)&&m&&!await photoGet(id))await photoPut(id,new Blob([un64(m[2])],{type:m[1]}))}
 if(j.from){await setDev({sync:today()});}return{...r,from:j.from}}
export const noteText=async()=>{const h=`Familienkram-Sicherung vom ${new Date().toLocaleDateString('de-DE')}\n`,o={v:2,docs:dump(),ger:ansicht()};if(!dev().pw)return`${h}FAMILIENKRAM2:${b64(await pack(o))}:ENDE`;const k=await lock(JSON.stringify(o),dev().pw);return`${h}FAMILIENKRAM3:${k.n}.${k.s}.${k.i}.${k.d}:ENDE`};
export async function noteTake(t){t=t.replace(/\s+/g,'');let m=t.match(/FAMILIENKRAM2:([A-Za-z0-9+/=]+):ENDE/);if(m)return take(await unpack(un64(m[1])));m=t.match(/FAMILIENKRAM3:(\d+)\.([A-Za-z0-9+/=]+)\.([A-Za-z0-9+/=]+)\.([A-Za-z0-9+/=]+):ENDE/);if(m)return take(JSON.stringify({v:'k1',n:+m[1],s:m[2],i:m[3],d:m[4]}));m=t.match(/FAMILIENKRAM1:([A-Za-z0-9+/=]+):ENDE/);if(m)return take(new TextDecoder().decode(un64(m[1])));throw new Error('unvollständig')}
export async function shrink(f,max=1500,q=.82){const u=URL.createObjectURL(f);try{const i=new Image();i.src=u;await i.decode();const k=Math.min(1,max/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return await new Promise(ok=>c.toBlob(ok,'image/jpeg',q))}finally{URL.revokeObjectURL(u)}}

/* ---------- GiroCode auf Rechnungen (EPC069-12) ---------- */
export function giro(bin){const dec=c=>new TextDecoder(c).decode(Uint8Array.from(bin)).split(/\r?\n/);let L=dec('utf-8');if(L[0]?.trim()!=='BCD')return null;if(L[2]?.trim()==='2')L=dec('iso-8859-1');const a=(L[7]||'').trim().match(/^EUR(\d{1,9}(?:\.\d{1,2})?)$/),iban=(L[6]||'').replace(/\s/g,'').toUpperCase();if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(iban))return null;return{name:(L[5]||'').trim().slice(0,70),iban,amount:a?+a[1]:0,ref:(L[9]?.trim()||L[10]||'').trim().slice(0,140)}}
// Erst das ganze Foto, dann vier überlappende Ausschnitte: So werden auch kleine Codes und Rechnungen mit mehreren Codes gelesen
export async function findGiro(file){await lib('jsQR');const u=URL.createObjectURL(file);try{const i=new Image();i.src=u;await i.decode();const W=i.naturalWidth,H=i.naturalHeight,c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});
 for(const[l,t,f]of[[0,0,1],[0,.4,.6],[.4,.4,.6],[0,0,.6],[.4,0,.6]]){const w=W*f,h=H*f,k=Math.min(1,1400/Math.max(w,h));c.width=Math.round(w*k);c.height=Math.round(h*k);x.drawImage(i,W*l,H*t,w,h,0,0,c.width,c.height);const q=self.jsQR(x.getImageData(0,0,c.width,c.height).data,c.width,c.height,{inversionAttempts:'dontInvert'}),g=q&&giro(q.binaryData);if(g)return g;await new Promise(o=>setTimeout(o))}}catch{}finally{URL.revokeObjectURL(u)}return null}

/* ---------- Kalender ---------- */
// Liest fremde Kalenderdateien, etwa vom Entsorger oder aus der Kita
export function icsRead(t){const L=t.replace(/\r?\n[ \t]/g,'').split(/\r?\n/),out=[],un=s=>s.replace(/\\n/gi,'\n').replace(/\\([\\;,])/g,'$1').trim(),two=n=>String(n).padStart(2,'0');let e=null,sub=0;
 for(const l of L){const i=l.indexOf(':');if(i<0)continue;const N=l.slice(0,i).split(';')[0].toUpperCase(),v=l.slice(i+1).trim();
  if(N==='BEGIN'){if(v==='VEVENT')e={};else if(e)sub++;continue}
  if(N==='END'){if(v==='VEVENT'){if(e?.d&&e.t)out.push(e);e=null;sub=0}else if(e)sub--;continue}
  if(!e||sub)continue;
  if(N==='SUMMARY')e.t=un(v).slice(0,150);else if(N==='UID')e.uid=v;else if(N==='LOCATION')e.l=un(v);else if(N==='RRULE'){const f=v.match(/FREQ=(\w+)/)?.[1],n=+(v.match(/INTERVAL=(\d+)/)?.[1]||1),u=v.match(/UNTIL=(\d{4})(\d\d)(\d\d)/);e.r={DAILY1:'d1',WEEKLY1:'w1',WEEKLY2:'w2',MONTHLY1:'m1',MONTHLY3:'m3',MONTHLY6:'m6',YEARLY1:'m12'}[f+n]||'';if(u)e.until=u.slice(1).join('-')}
  else if(N==='DTSTART'||N==='DTEND'){const m=v.match(/^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d*(Z)?)?/);if(!m)continue;let d=m.slice(1,4).join('-'),z=m[4]?`${m[4]}:${m[5]}`:'';if(m[6]){const x=new Date(Date.UTC(+m[1],m[2]-1,+m[3],+m[4],+m[5]));d=iso(x);z=two(x.getHours())+':'+two(x.getMinutes())}if(N==='DTSTART'){e.d=d;e.z=z}else e.end=z?d:plus(d,-1)}}
 return out}
const icsT=s=>String(s||'').replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n');
export function ics(l){const s=new Date().toISOString().replace(/[-:]|\.\d+/g,'');return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Familienkram//DE','CALSCALE:GREGORIAN',...l.flatMap(i=>{const d=i.date.replace(/-/g,''),r={d1:'DAILY',w1:'WEEKLY',w2:'WEEKLY;INTERVAL=2',m1:'MONTHLY',m3:'MONTHLY;INTERVAL=3',m6:'MONTHLY;INTERVAL=6',m12:'YEARLY'}[i.repeat]||i.rr;let a,z;if(i.time){const e=D(i.date);e.setHours(+i.time.slice(0,2)+1,+i.time.slice(3));a=`DTSTART:${d}T${i.time.replace(':','')}00`;z=`DTEND:${iso(e).replace(/-/g,'')}T${String(e.getHours()).padStart(2,'0')}${i.time.slice(3)}00`}else{a=`DTSTART;VALUE=DATE:${d}`;z=`DTEND;VALUE=DATE:${plus(i.date,1).replace(/-/g,'')}`}
 const al=t=>['BEGIN:VALARM','ACTION:DISPLAY',`DESCRIPTION:${icsT(i.title)}`,`TRIGGER:${t}`,'END:VALARM'];
 return['BEGIN:VEVENT',`UID:${i.id}@familienkram`,`DTSTAMP:${s}`,a,z,`SUMMARY:${icsT(i.title)}`,...(i.note?[`DESCRIPTION:${icsT(i.note)}`]:[]),...(r?[`RRULE:FREQ=${r}`]:[]),...al(i.al0||(i.time?'-PT2H':'PT9H')),...(i.al?al(i.al):[]),'END:VEVENT']}),'END:VCALENDAR'].map(l=>l.replace(/(.{60})(?=.)/gu,'$1\r\n ')).join('\r\n')+'\r\n'}
export const base=()=>location.href.replace(/[#?].*$/,'').replace(/[^/]*$/,'');
