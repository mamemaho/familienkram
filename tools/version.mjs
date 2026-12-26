// Nach jeder Änderung ausführen: node tools/version.mjs
// Schreibt sw.js neu, damit installierte Apps die neue Fassung laden.
import {readdirSync,readFileSync,writeFileSync,statSync} from 'node:fs';import {createHash} from 'node:crypto';import {join,relative,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),out=[],walk=d=>{for(const f of readdirSync(d).sort()){if(/^(\.|tools$|README|sw\.js$|node_modules$)|LICENSE|test/.test(f))continue;const p=join(d,f);statSync(p).isDirectory()?walk(p):out.push(relative(root,p).replaceAll('\\','/'))}};walk(root);
const h=createHash('sha256');for(const f of out)h.update(f).update(readFileSync(join(root,f)));const v=h.digest('hex').slice(0,10);
writeFileSync(join(root,'sw.js'),`// Hält die App offline bereit. Erzeugt von tools/version.mjs, nicht von Hand ändern.
const VERSION='fk-${v}', FILES=${JSON.stringify(['./',...out])};
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fk-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
`);console.log(v,out.length,'Dateien');
