// Hält die App offline bereit. Bei jeder Änderung an den Dateien VERSION anpassen.
const VERSION='fk-2db5f8bca4', FILES=["./", "figtree-400.woff2", "figtree-600.woff2", "figtree-700.woff2", "fonts.css", "gabarito-600.woff2", "gabarito-800.woff2", "icon-180.png", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest"];
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('fk-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.open(VERSION).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
