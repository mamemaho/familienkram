// Baut den Link, der den Kurzbefehl „Familienkram“ startet und ihm den Termin als Text mitgibt
const $=i=>document.getElementById(i),z=n=>String(n).padStart(2,'0');
const m=new Date();m.setDate(m.getDate()+1);$('d').value=`${m.getFullYear()}-${z(m.getMonth()+1)}-${z(m.getDate())}`;
const iso=d=>{const o=-d.getTimezoneOffset(),a=Math.abs(o);return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())}T${z(d.getHours())}:${z(d.getMinutes())}:00${o<0?'-':'+'}${z(a/60|0)}:${z(a%60)}`};
const de=d=>`${z(d.getDate())}.${z(d.getMonth()+1)}.${d.getFullYear()}, ${z(d.getHours())}:${z(d.getMinutes())}`;
// Die iPhone-Tastatur schreibt den Schlüssel gern groß, deshalb gibt es jeden in beiden Schreibweisen
const beide=o=>Object.fromEntries(Object.entries(o).flatMap(([k,v])=>[[k,v],[k[0].toUpperCase()+k.slice(1),v]]));
const link=f=>{const a=new Date(`${$('d').value}T${$('u').value||'15:00'}`);if(isNaN(a))return'#';const e=new Date(+a+36e5);return`shortcuts://run-shortcut?name=Familienkram&input=text&text=${encodeURIComponent(JSON.stringify(beide({titel:$('t').value.trim()||'Test',start:f(a),ende:f(e)})))}`};
// Danach öffnet das iPhone die App vom Startbildschirm. webapp:// gibt es seit iOS 16.4
const zurueck=u=>u==='#'?u:u.replace('shortcuts://run-shortcut','shortcuts://x-callback-url/run-shortcut')+'&x-success='+encodeURIComponent('webapp://mamemaho.github.io/familienkram/');
const neu=()=>{$('los').href=link(iso);$('los3').href=zurueck(link(iso));$('los2').href=link(de)};
addEventListener('input',neu);neu();
