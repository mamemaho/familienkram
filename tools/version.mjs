// Nach jeder Änderung ausführen: node tools/version.mjs
// Schreibt sw.js neu, damit installierte Apps die neue Fassung laden.
import {readdirSync,readFileSync,writeFileSync,statSync} from 'node:fs';import {createHash} from 'node:crypto';import {join,relative,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),out=[],walk=d=>{for(const f of readdirSync(d).sort()){if(/^(\.|tools$|README|sw\.js$|node_modules$|waesche$|flecken$|kalendertest$)|LICENSE|test|^TE\d|^ocr$/.test(f))continue;const p=join(d,f);statSync(p).isDirectory()?walk(p):out.push(relative(root,p).replaceAll('\\','/'))}};walk(root);
const h=createHash('sha256');for(const f of out)h.update(f).update(readFileSync(join(root,f)));const v=h.digest('hex').slice(0,10);
writeFileSync(join(root,'sw.js'),`// Hält die App offline bereit. Erzeugt von tools/version.mjs, nicht von Hand ändern.
const VERSION='fk-${v}', FILES=${JSON.stringify(['./',...out])};
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fk-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||(e.request.url.includes('/lib/ocr/')?caches.open('ocr-7').then(async c=>{const o=await c.match(e.request);if(o)return o;const n=await fetch(e.request);if(n.ok)await c.put(e.request,n.clone());return n}):fetch(e.request))))});
// Morgenüberblick: Der Weckruf ist leer. Den Text für heute hat die App in „plan-1“ abgelegt
const morgen=async echt=>{let p={};try{const c=await caches.open('plan-1');p=await(await c.match('plan'))?.json()||{};if(echt)await c.put('zuletzt',new Response(String(Date.now())))}catch{}
 const d=new Date(),x=p[d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')];
 if(x&&'setAppBadge'in navigator)navigator.setAppBadge(x.n).catch(()=>{});
 return registration.showNotification(x?x.t:'Guten Morgen',{body:x?x.b:'Öffne Familienkram und sieh nach, was heute ansteht.',tag:'morgen',icon:'dach-192.png',lang:'de'})};
addEventListener('push',e=>e.waitUntil(morgen(true)));
addEventListener('message',e=>{if(e.data==='morgen-probe')e.waitUntil(morgen(false))});
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(async L=>{const w=L.find(c=>new URL(c.url).pathname===new URL('./',location).pathname);if(w){await w.focus();w.postMessage('heute')}else await clients.openWindow('./#heute')}))});
`);console.log(v,out.length,'Dateien');
// Der Wäsche-Guide zum Verschicken lädt nur, was er selbst braucht, und hat einen eigenen Offline-Speicher
const TEILE=['app.css',...out.filter(f=>f.startsWith('fonts/')),...['solo','voll','util','store','waesche','toolbox','flecken'].map(f=>`js/${f}.js`)];
for(const t of['waesche']){const eigen=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'],z=createHash('sha256');for(const f of[...TEILE,...eigen.map(f=>t+'/'+f)])z.update(f).update(readFileSync(join(root,f)));const w=z.digest('hex').slice(0,10);
writeFileSync(join(root,t,'sw.js'),`// Hält diese Seite offline bereit. Erzeugt von tools/version.mjs, nicht von Hand ändern.
const VERSION='solo-${t}-${w}', FILES=${JSON.stringify(['./',...eigen,...TEILE.map(f=>'../'+f)])};
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('solo-${t}-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
`);console.log(t,w)}
