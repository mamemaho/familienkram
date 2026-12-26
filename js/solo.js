// Ein Helfer als eigene Seite, zum Weiterschicken. Ohne die App, ohne Daten, ohne Speicher.
import {$} from './util.js';
import {umgebung} from './voll.js';
import * as Tb from './toolbox.js';
import * as Fk from './flecken.js';
const was=document.body.dataset.tool,box=$('fs');
umgebung(h=>{$('fsb').innerHTML=h;if(!box.open){box.showModal();$('fsb').focus({preventScroll:true})}box.scrollTop=0},was);
// Die Zurück-Geste des Handys soll eine Ansicht zurückgehen, nicht die Seite verlassen
const SEITE={start:()=>was==='flecken'?Fk.flecken():Tb.zurueck(),so:()=>Tb.auswahl().length?Tb.anleitung():Tb.zurueck(),flecken:()=>Fk.mit(Tb.auswahl()),fleck:()=>Fk.fleck()};
let tiefe=0;
const vor=(s,f=SEITE[s])=>{history.pushState({s,n:++tiefe},'');f()};
const zurueck=()=>tiefe?history.back():SEITE.start();
const A={wtap:Tb.tippen,wjump:Tb.springen,wdots:Tb.punkte,wclear:Tb.leeren,wcol:Tb.farbe,wshow:()=>vor('so'),wback:zurueck,wnew:()=>vor('start',()=>Tb.oeffnen('')),
 fleckw:()=>vor('flecken'),flecken:zurueck,fleck:i=>vor('fleck',()=>Fk.fleck(i,undefined)),flteil:t=>Fk.fleck(undefined,t)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset.id)});
addEventListener('popstate',e=>{tiefe=e.state?.n||0;(SEITE[e.state?.s]||SEITE.start)()});
box.addEventListener('cancel',e=>e.preventDefault());
box.addEventListener('close',()=>box.showModal());
history.replaceState(null,'');
was==='flecken'?Fk.flecken(null):Tb.oeffnen('');
if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
