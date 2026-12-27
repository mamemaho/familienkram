// Flecken-Hilfe: erst der Fleck, dann das Teil. Das Etikett entscheidet, was erlaubt ist.
// Nach IKW (Waschtipps für Eltern), Verbraucherzentrale Hamburg, Forum Waschen und dm.
import {$,esc,icon} from './util.js';
import {S} from './store.js';
import {fs,solo,tabs} from './voll.js';
import {plan} from './waesche.js';
import {schraenke} from './toolbox.js';
const X='<button type="button" class="ib" data-a="fsclose" aria-label="Schließen">'+icon('x')+'</button>',WEG=`<button type="button" class="btn wbk" data-a="flecken">${icon('left','chev')}Flecken</button>`;
const kopf=(t,z)=>solo?z?`<div class="hd">${WEG}</div>`:tabs('flecken'):`<div class="hd">${z?WEG+X:`<h2>${t}</h2><div style="display:flex;gap:4px"><button type="button" class="ib" data-a="tteil" data-id="flecken" aria-label="Wäsche-Guide mit Flecken-Hilfe verschicken">${icon('share')}</button>${X}</div>`}</div>`;
/* n Name, c Farbe, a Art: farbe (Bleiche hilft), eiweiss (nur kalt), fett, erde, stift. s sofort, x was man lässt, w für Wolle und Seide, r Rest */
const FL={
 moehre:{n:'Möhre, Kürbis, Brei',c:'#f0913a',a:'farbe',s:'Brei abheben, mit kaltem Wasser von links ausspülen.',sonne:1},
 banane:{n:'Banane',c:'#e8c94a',a:'farbe',s:'Gleich auswaschen, bevor er trocknet: Wasser und etwas Flüssigwaschmittel, auf Baumwolle geht auch Spülmittel.',x:'Nicht antrocknen lassen. Man sieht ihn kaum, später wird er braun und hartnäckig.'},
 windel:{n:'Windelunfall',c:'#c9973a',a:'farbe',s:'Grobes abnehmen und mit kaltem Wasser von links ausspülen.',sonne:1},
 milch:{n:'Milch, Spucke',c:'#f3ecd8',a:'eiweiss',s:'Solange er feucht ist, flüssiges Feinwaschmittel auftragen und mit lauwarmem Wasser ausspülen. Zur Not geht Shampoo.'},
 spuck:{n:'Erbrochenes',c:'#d9c98a',a:'eiweiss',s:'Grobes abnehmen, mit kaltem Wasser von links ausspülen, dann etwas flüssiges Waschmittel einreiben.'},
 blut:{n:'Blut',c:'#b3202e',a:'eiweiss',s:'Sofort mit kaltem Wasser ausspülen, dann mit Seife oder flüssigem Waschmittel einreiben.'},
 ei:{n:'Ei, Kakao, Schokolade',c:'#7a4a2c',a:'eiweiss',s:'Abkratzen, dann mit kaltem Wasser und Seife vorbehandeln.'},
 beeren:{n:'Beeren, Obst, Saft',c:'#8a2f6b',a:'farbe',s:'Schnell mit Wasser und Seife ausspülen.'},
 tomate:{n:'Tomate, Ketchup',c:'#e2483d',a:'farbe',s:'Abheben, mit kaltem Wasser ausspülen, mit Gallseife einreiben.',sonne:1,g:1},
 kaffee:{n:'Kaffee, Tee, Rotwein',c:'#6b4226',a:'farbe',s:'Schnell mit Wasser und Seife ausspülen.'},
 gras:{n:'Gras',c:'#4f9a3f',a:'farbe',s:'Anfeuchten, mit Gallseife einreiben, einige Minuten warten, ausspülen.',g:1},
 fett:{n:'Fett, Öl, Creme',c:'#e6d9a8',a:'fett',s:'Creme abheben. Mit Seife oder Spülmittel einreiben, einige Minuten warten, warm ausspülen.'},
 matsch:{n:'Matsch, Sand',c:'#8a6a4a',a:'erde',s:'Trocknen lassen und kräftig ausschütteln oder ausbürsten.',x:'Nicht nass verreiben.'},
 stift:{n:'Filzstift, Kuli',c:'#3658d6',a:'stift',s:'Küchenpapier darunterlegen und von außen nach innen tupfen.',x:'Nicht reiben, sonst wird er größer.'}
};
const klecks=(c,i=0)=>`<svg class="kl" viewBox="0 0 64 56" aria-hidden="true"><path d="${['M31 6c9-3 17 3 19 10 9 2 12 12 6 19 1 9-9 14-17 10-7 7-19 4-21-5-9 0-14-10-8-17-1-9 9-14 15-10 1-3 3-6 6-7z','M26 8c8-5 18-1 20 7 10 0 14 11 8 18 2 9-7 15-15 11-5 8-18 7-22-2-9 2-15-8-10-15-3-9 6-16 13-13 1-2 3-5 6-6z'][i%2]}" fill="${c}" stroke="#2a123322" stroke-width="1.500"/><circle cx="${i%2?56:8}" cy="${i%3?9:46}" r="3.500" fill="${c}"/><circle cx="${i%2?7:57}" cy="${i%3?44:12}" r="2.500" fill="${c}"/><path d="M22 20q5-6 12-5" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".55"/></svg>`;
let F={i:'',t:'',s:null};
export const offenFl=()=>!!document.querySelector('#fsb .flg,#fsb .flw');
export const mit=s=>flecken(s?.length?[...s]:null);
export function flecken(sel){if(sel!==undefined)F={i:'',t:sel?'etikett':F.t==='etikett'?'':F.t||'',s:sel||null};fs(`${kopf('Flecken-Hilfe')}<p style="margin-top:${solo?14:0}px">Was ist es? Je frischer, desto besser.</p><div class="flg">${Object.entries(FL).map(([k,f],i)=>`<button type="button" data-a="fleck" data-id="${k}">${klecks(f.c,i)}<b>${f.n}</b></button>`).join('')}</div><p class="soft" style="margin-top:16px">Ein Fleck, den du nicht findest? Kalt ausspülen, Seife, dann waschen. Das verträgt fast alles, und in den Trockner kommt das Teil erst, wenn der Fleck weg ist.</p>`)}
const TEILE=[['','Baumwolle, bunt'],['weiss','Weißes'],['wolle','Wolle, Seide']];
function teil(){const e=S.etikett[F.t];if(F.t==='etikett'&&F.s)return{n:'dieses Etikett',p:plan(F.s),wo:false,e:1};if(e){const p=plan(e.s,e);return{n:e.n,p,wo:!!e.wo,weiss:e.f==='weiss',e:1}}return{n:'',p:null,wo:F.t==='wolle',weiss:F.t==='weiss'}}
export function schritte(i,o){const f=FL[i],p=o.p,t=p?.t??p?.h,v=o.v,wo=o.wo,L=[],hand=p&&!p.t&&p.h,nie=p?.no;const add=(h,x)=>L.push([h,x]);
 if(nie)return[['Jetzt',f.a==='erde'?f.s:'Grobes vorsichtig abnehmen und mit einem trockenen, hellen Tuch abtupfen.'],['Dann','In die Reinigung bringen und sagen, was es für ein Fleck ist. Dieses Teil darf nicht gewaschen werden.']];
 add('Sofort',wo&&f.a!=='erde'?`${f.a==='eiweiss'?'Lauwarmes Wasser und Wollwaschmittel':'Etwas Wollwaschmittel in lauwarmem Wasser'} auftupfen, kurz warten und mit klarem Wasser ausspülen. Nur tupfen, nicht reiben, sonst verfilzt es.`:f.s);
 if(f.a==='stift')add('Vorbehandeln',wo?'Hier hilft am sichersten die Reinigung.':'Mit einem Fleckenmittel für Stifte betupfen, vorher an einer verdeckten Stelle testen. „Auswaschbare“ Stifte gehen oft schon mit Wasser und Seife heraus.');
 else if(!wo&&f.a==='farbe'&&!f.g&&v!==0)add('Vorbehandeln','Fleckensalz mit Sauerstoff nach Packung auflösen und einweichen. Vorher an einer verdeckten Stelle testen.');
 else if(!wo&&f.a==='farbe'&&!f.g)add('Vorbehandeln','Anfeuchten, mit Gallseife einreiben, einige Minuten warten und ausspülen. Fleckensalz ist hier verboten.');
 const max=t||(wo?30:f.a==='farbe'||f.a==='fett'?60:40),soll=wo?30:f.a==='farbe'?60:f.a==='fett'?60:40,g=Math.min(max,soll);
 const mittel=wo?'Wollwaschmittel':v===0?'flüssigem Colorwaschmittel':f.a==='farbe'?o.weiss?'Vollwaschmittel als Pulver':'Vollwaschmittel als Pulver, darin steckt Bleiche. Bei kräftigen Farben lieber Colorwaschmittel':o.weiss?'Vollwaschmittel':'Colorwaschmittel';
 add('Waschen',hand?`Von Hand, höchstens ${hand} Grad, mit ${wo?'Wollwaschmittel':'Feinwaschmittel'}.`:wo?`Im Wollprogramm bei höchstens ${g} Grad mit Wollwaschmittel.`:f.a==='erde'?`Bei ${g} Grad mit ${mittel}, nicht zu voll und mit Extra-Spülen, damit der Sand herauskommt.`:t?`Mit ${g} Grad, ${g<soll?'mehr erlaubt das Etikett nicht':'das erlaubt das Etikett'}. Dazu ${mittel.replace('flüssigem','flüssiges')}.`:`Mit ${f.a==='farbe'?'mindestens 40, besser 60 Grad, wenn das Etikett es erlaubt':g===60?'so viel Grad, wie das Etikett erlaubt':`${g} Grad`}. Dazu ${mittel.replace('flüssigem','flüssiges')}.`);
 add('Noch etwas zu sehen?',wo?'Noch einmal vorsichtig tupfen. Wenn das nicht hilft, in die Reinigung.':f.sonne?'Feucht in die Sonne hängen, das Orange bleicht dort aus. Kräftige Farben nur kurz, sie bleichen mit. Danach noch einmal waschen.':f.a==='fett'?'Noch einmal mit Seife vorbehandeln und erneut waschen.':'Vorbehandeln wiederholen und noch einmal waschen.');
 const n=[];if(f.a==='eiweiss')n.push('Kein heißes Wasser am Anfang, Eiweiß gerinnt und setzt sich fest.');if(f.x&&!wo)n.push(f.x);n.push('Erst in den Trockner, wenn der Fleck weg ist. Hitze brennt ihn ein.');if(v===0&&!wo)n.push('Keine Bleiche, das verbietet dieses Etikett.');add('Besser nicht',n.join(' '));return L}
export function fleck(i=F.i,t){if(!FL[i])return flecken();F.i=i;if(t!==undefined)F.t=t;const o=teil(),B=o.p?.X?.find(x=>x.k==='f'),v=o.p?(/Ohne Bleiche/.test(B?.l?.[0]?.t||'')?0:1):null,L=schritte(i,{...o,v}),f=FL[i],E=schraenke();
 const y=$('fs').open&&t!==undefined?$('fs').scrollTop:0;fs(`${kopf('',1)}<div class="flw">${klecks(f.c,Object.keys(FL).indexOf(i))}<h1 class="rt">${f.n}</h1></div><p class="soft" style="margin:14px 0 4px">Worauf?</p><div class="chips" style="padding-top:4px">${[...TEILE,...(F.s?[['etikett','Dieses Etikett']]:[]),...E.map(e=>[e.id,e.n])].map(([k,n])=>`<button type="button" class="${F.t===k?'on':''}" data-a="flteil" data-id="${esc(k)}">${esc(n)}</button>`).join('')}</div>
 <ol class="fls">${L.map(([h,x])=>`<li${h==='Besser nicht'?' class="no"':''}><b>${h}</b><span>${esc(x)}</span></li>`).join('')}</ol>${o.e?'':'<p class="soft">Schau vorher aufs Etikett.'+(solo?'':' Merkst du dir ein Teil im Wäsche-Guide, steht es hier zur Auswahl und die App richtet sich danach.')+'</p>'}`);const c=document.querySelector('#fsb .chips .on');if(c)c.parentNode.scrollLeft=Math.max(0,c.offsetLeft-60);$('fs').scrollTop=y}
export const FLECKEN=FL;
export const kachelFleck=()=>`<span class="wpic" style="background:#fff3d6"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="170" rx="76" ry="6" fill="#000" opacity=".1"/><path d="M92 26c8 12 48 12 56 0l34 14 22 34-26 16-10-14v84H72V76L62 90 36 74l22-34z" fill="#8fc7ee"/><path d="M92 26c8 12 48 12 56 0l8 3c-10 20-62 20-72 0z" fill="#5b9fd0"/><path d="M148 160h20V76l-20-8z" fill="#74b2dd"/><g transform="translate(86 74) scale(1.05)"><path d="M31 6c9-3 17 3 19 10 9 2 12 12 6 19 1 9-9 14-17 10-7 7-19 4-21-5-9 0-14-10-8-17-1-9 9-14 15-10 1-3 3-6 6-7z" fill="#f0913a"/><path d="M22 20q5-6 12-5" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" opacity=".6"/><circle cx="25" cy="29" r="2.600" fill="#2a1233"/><circle cx="41" cy="29" r="2.600" fill="#2a1233"/><path d="M29 36q4 3 8 0" fill="none" stroke="#2a1233" stroke-width="2.500" stroke-linecap="round"/></g><circle cx="152" cy="68" r="5" fill="#f0913a"/><circle cx="80" cy="132" r="4" fill="#f0913a"/></svg></span>`;
