// Übernimmt Termine aus dem Link in den Kalender. Der Teil hinter # verlässt das Gerät nicht.
import {unpack} from './sync.js';
import {esc,$} from './util.js';
const h=location.hash.slice(1);history.replaceState(null,'',location.pathname);
try{const b=atob(h.replace(/-/g,'+').replace(/_/g,'/')),d=await unpack(Uint8Array.from(b,c=>c.charCodeAt(0)));if(!d.startsWith('BEGIN:VCALENDAR'))throw 0;
 const un=d.replace(/\r\n /g,''),ev=un.split('BEGIN:VEVENT').slice(1).map(e=>({t:(e.match(/SUMMARY:(.*)/)?.[1]||'').replace(/\\(.)/g,'$1'),d:e.match(/DTSTART[^:]*:(\d{8})(?:T(\d{4}))?/)}));
 $('n').textContent=ev.length===1?'Ein Termin für deinen Kalender':`${ev.length} Termine für deinen Kalender`;
 $('l').innerHTML=ev.map(e=>`<li class="row" style="grid-template-columns:1fr"><span class="main"><b>${esc(e.t)}</b><small>${e.d?new Date(+e.d[1].slice(0,4),+e.d[1].slice(4,6)-1,+e.d[1].slice(6)).toLocaleDateString('de-DE',{weekday:'short',day:'numeric',month:'long',year:'numeric'})+(e.d[2]?`, ${e.d[2].slice(0,2)}:${e.d[2].slice(2)} Uhr`:''):''}</small></span></li>`).join('');
 const a=$('go');a.href='data:text/calendar;charset=utf-8,'+encodeURIComponent(d);a.download='familienkram.ics';a.hidden=false;
}catch{$('n').textContent='Hier fehlt etwas';$('p').textContent='Öffne diese Seite bitte aus der App heraus, über „In den Handykalender“.'}
