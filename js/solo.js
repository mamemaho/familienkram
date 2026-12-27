// Wäsche-Guide und Flecken-Hilfe als eine eigene Seite, zum Weiterschicken. Ohne die App, ohne Daten, ohne Speicher.
import {$} from './util.js';
import {umgebung} from './voll.js';
import * as Tb from './toolbox.js';
import * as Fk from './flecken.js';
const box=$('fs');
umgebung(h=>{$('fsb').innerHTML=h;if(!box.open){box.showModal();$('fsb').focus({preventScroll:true})}box.scrollTop=0},true);
// Die Zurück-Geste des Handys soll eine Ansicht zurückgehen, nicht die Seite verlassen
const SEITE={start:()=>Tb.zurueck(),so:()=>Tb.auswahl().length?Tb.anleitung():Tb.zurueck(),flecken:()=>Fk.mit(Tb.auswahl()),fleck:()=>Fk.fleck()};
const link=()=>location.hash==='#flecken'?'flecken':'';
let tiefe=0;
const setze=(s,f=SEITE[s])=>{history.replaceState({s,n:tiefe},'',location.pathname);f()};
const vor=(s,f=SEITE[s])=>{history.pushState({s,n:++tiefe},'');f()};
const zurueck=s=>tiefe?history.back():setze(s);
const A={tab:s=>setze(s),wtap:Tb.tippen,wjump:Tb.springen,wdots:Tb.punkte,wclear:Tb.leeren,wcol:Tb.farbe,wshow:()=>vor('so'),wback:()=>zurueck('start'),wnew:()=>vor('start',()=>Tb.oeffnen('')),
 fleckw:()=>vor('flecken'),flecken:()=>zurueck('flecken'),fleck:i=>vor('fleck',()=>Fk.fleck(i,undefined)),flteil:t=>Fk.fleck(undefined,t)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset.id)});
addEventListener('popstate',e=>{tiefe=e.state?.n||0;const l=link();l?setze(l):(SEITE[e.state?.s]||SEITE.start)()});
addEventListener('hashchange',()=>link()&&setze(link()));
box.addEventListener('cancel',e=>e.preventDefault());
box.addEventListener('close',()=>box.showModal());
Tb.oeffnen('');
setze(link()||(/^fleck/.test(history.state?.s)?'flecken':'start'));
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
