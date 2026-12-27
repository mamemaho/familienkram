// Die Flecken-Hilfe liegt jetzt im Wäsche-Guide. Räumt den alten Offline-Speicher dieser Seite weg.
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('solo-flecken-')).map(x=>caches.delete(x)))).then(()=>registration.unregister())));
