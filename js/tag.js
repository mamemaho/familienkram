// Der Tag mit dem Baby: essen, wickeln, schlafen. Jeder Tipp ist ein eigener Eintrag, so lassen sich zwei Handys zusammenführen.
import {esc,D,today,now,plus,icon,months} from './util.js';
import {all} from './store.js';
const H=36e5,two=n=>String(n).padStart(2,'0');
export const IC={e:'M9.500 2.500h5M10.500 2.500v3M13.500 2.500v3M8 10c0-2.500 1.500-3 2-4.500h4c.5 1.500 2 2 2 4.500v9.500a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2zM8 13h3.500M8 17h3.500',w:'M3 6.500h18v3.500c-3.500 0-6 3-6 7.500H9C9 13 6.500 10 3 10zM3 10h3.500M17.500 10H21',s:'M19.500 14.500A8 8 0 1 1 10 4.200a6.500 6.500 0 0 0 9.500 10.300z',a:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.500v2M12 19.500v2M4.500 12h-2M21.500 12h-2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400'};
export const TAGN={e:'Gegessen',w:'Gewickelt',s:'Schläft ein',a:'Ist wach'};
export const hm=t=>{const d=new Date(t);return two(d.getHours())+':'+two(d.getMinutes())};
export const span=ms=>{const m=Math.max(0,Math.floor(ms/6e4));return m<60?`${m} Min.`:`${Math.floor(m/60)}:${two(m%60)} Std.`};
export const her=t=>+now()-t<6e4?'gerade eben':'vor '+span(+now()-t);
export const tags=id=>all('tag').filter(x=>x.kid===id).sort((a,b)=>a.t-b.t);
/* Einzelheiten zu einem Eintrag, alles freiwillig
   Essen: a = l, r (Brust), f (Flasche), b (Brei), d = Minuten, m = ml, r = 1 solange das Stillen läuft. Windel: i = n (nass), s (Stuhl), b (beides) */
export const ART={l:'Links gestillt',r:'Rechts gestillt',f:'Flasche',b:'Brei'},WIN={n:'nass',s:'Stuhlgang',b:'nass und Stuhlgang'};
export const was=x=>x.k==='e'&&ART[x.a]?`${ART[x.a]}${x.r?', läuft':x.a==='f'?x.m?`, ${x.m} ml`:'':x.d?`, ${x.d} Min.`:''}`:x.k==='w'&&WIN[x.i]?`Gewickelt, ${WIN[x.i]}`:TAGN[x.k];
// Was angeboten wird: im ersten halben Jahr Brust und Flasche, danach nur auf Wunsch
export const futter=k=>/^(still|flasche|beides|aus)$/.test(k.futter||'')?k.futter:k.birth<=today()&&months(k.birth,today())<6?'beides':'aus';
export const genau=k=>k.birth<=today()&&(futter(k)!=='aus'||months(k.birth,today())<6);
const brust=x=>x.k==='e'&&(x.a==='l'||x.a==='r');
// Ein vergessener Zähler zählt nach 90 Minuten nicht mehr
export const laeuft=L=>L.filter(x=>x.r&&+now()-x.t<90*6e4&&x.t<=+now()+6e4).at(-1)||null;
export const naechsteSeite=L=>{const x=L.filter(e=>brust(e)&&+now()-e.t<24*H).at(-1);return x?x.a==='l'?'r':'l':''};
// Links und rechts kurz nacheinander sind eine Mahlzeit
export function mahlzeiten(L){const o=[];for(const x of L)if(x.k==='e'){const v=o.at(-1),e=v?.at(-1);if(e&&brust(e)&&brust(x)&&x.t-(e.t+(e.d||0)*6e4)<2e6)v.push(x);else o.push([x])}return o}
export function zahlen(L,d){const a=+D(d),b=+D(plus(d,1)),T=L.filter(x=>x.t>=a&&x.t<b),w=T.filter(x=>x.k==='w');return{e:mahlzeiten(T).length,min:T.reduce((s,x)=>s+(brust(x)?+x.d||0:0),0),ml:T.reduce((s,x)=>s+(x.a==='f'?+x.m||0:0),0),w:w.length,n:w.filter(x=>x.i==='n'||x.i==='b').length,s:w.filter(x=>x.i==='s'||x.i==='b').length,z:sleeps(L).reduce((s,[x,y])=>s+Math.max(0,Math.min(y,b)-Math.max(x,a)),0)}}
export function sleeps(L){const o=[],n=+now();let a=0;for(const x of L){if(x.k==='s'){if(!a||x.t-a>16*H)a=x.t}else if(x.k==='a'&&a){if(x.t-a<16*H)o.push([a,x.t]);a=0}}if(a&&n-a<16*H&&n>=a)o.push([a,n,1]);return o}
export function daySum(L,d){const q=zahlen(L,d);return[q.e&&`${q.e}-mal gegessen${q.min||q.ml?` (${[q.min&&`${q.min} Min. gestillt`,q.ml&&`${q.ml} ml`].filter(Boolean).join(', ')})`:''}`,q.w&&`${q.w}-mal gewickelt`,q.z>=6e4&&`${span(q.z)} geschlafen`].filter(Boolean).join(', ')}
export function strip(L,d){const a=+D(d),b=+D(plus(d,1)),x=t=>(2+(t-a)/(b-a)*356).toFixed(1),n=+now(),I=L.filter(e=>e.t>=a&&e.t<b);
 return`<svg class="strip" viewBox="0 0 360 48" role="img" aria-label="${daySum(L,d)||'Noch nichts eingetragen'}"><rect y="5" width="360" height="24" rx="9" fill="var(--card)"/>${sleeps(L).filter(([s,e])=>e>a&&s<b).map(([s,e])=>{const l=Math.max(s,a),r=Math.min(e,b);return`<rect x="${x(l)}" y="5" width="${Math.max(3,x(r)-x(l)).toFixed(1)}" height="24" rx="5" fill="#5262b5"/>`}).join('')}${I.filter(e=>e.k==='w').map(e=>`<circle cx="${x(e.t)}" cy="24" r="3" fill="#ff7d9c"/>`).join('')}${I.filter(e=>e.k==='e').map(e=>`<circle cx="${x(e.t)}" cy="13.500" r="5" fill="#ffcb3d"/>`).join('')}${n>=a&&n<b?`<path d="M${x(n)} 1v32" stroke="var(--hot)" stroke-width="2.500" stroke-linecap="round"/>`:''}${[6,12,18].map(h=>`<text x="${x(a+h*H)}" y="45" text-anchor="middle" font-size="12" fill="var(--soft)">${h} Uhr</text>`).join('')}</svg>`}
// Zeile unter den drei Knöpfen: Stillen mit Zähler, Flasche, und kurz nach dem Wickeln die Frage, was drin war
export function futterZeile(k,L){const f=futter(k);if(f==='aus')return'';const id=esc(k.id),x=laeuft(L),n=naechsteSeite(L);
 if(x&&brust(x))return`<div class="stl"><span><b>${x.a==='l'?'Links':'Rechts'} seit ${Math.floor((+now()-x.t)/6e4)} Min.</b></span><button type="button" class="btn wh sm" data-a="stillen" data-id="${x.a==='l'?'r':'l'}|${id}" aria-label="Seite wechseln">Wechseln</button><button type="button" class="btn dk sm" data-a="stillstopp" data-id="${esc(x.id)}">Fertig</button></div>`;
 return`<div class="ftz">${f!=='flasche'?['l','r'].map(s=>`<button type="button" class="${n===s?'dran':''}" data-a="stillen" data-id="${s}|${id}">${s==='l'?'Links':'Rechts'}<small>${n===s?'ist dran':'stillen'}</small></button>`).join(''):''}${f!=='still'?`<button type="button" data-a="flasche" data-id="${id}">Flasche<small>mit ml</small></button>`:''}</div>`}
export function windelFrage(k,L){const w=genau(k)&&L.filter(x=>x.k==='w').at(-1);return w&&!w.i&&+now()-w.t<15*6e4&&+now()>=w.t-6e4?`<div class="wfr"><span>Was war drin?</span>${[['n','Nass'],['s','Stuhl'],['b','Beides']].map(([i,l])=>`<button type="button" data-a="windel" data-id="${i}|${esc(w.id)}">${l}</button>`).join('')}</div>`:''}
export function babyCard(k){const L=tags(k.id),n=+now(),last=c=>L.filter(x=>x.k===c&&x.t<=n+6e4).at(-1)?.t,z=sleeps(L).at(-1),zz=z?.[2],w=last('a'),ago=t=>t&&n-t<48*H?n-t<6e4?'gerade eben':'vor '+span(n-t):'zum Merken tippen',b=(c,t,s)=>`<button type="button" data-a="tag" data-id="${c}|${esc(k.id)}">${icon(IC[c])}<b>${t}</b><small>${s}</small></button>`;
 return`<div class="card skyc baby"><div class="sp"><h3>Der Tag mit ${esc(k.name)}</h3><button type="button" class="link" data-a="taglist" data-id="${esc(k.id)}">Verlauf</button></div>${strip(L,today())}<div class="tri">${b('e','Gegessen',ago(last('e')))}${b('w','Gewickelt',ago(last('w')))}${zz?b('a','Ist wach',n-z[0]<6e4?'gerade eingeschlafen':`schläft seit ${span(n-z[0])}`):b('s','Schläft ein',w&&n-w<24*H?n-w<6e4?'gerade aufgewacht':`wach seit ${span(n-w)}`:'zum Merken tippen')}</div>${futterZeile(k,L)}${windelFrage(k,L)}<div class="bar bb"><button type="button" class="btn wh sm" data-a="uebergabe">Übergabe</button><button type="button" class="btn wh sm" data-a="nacht" data-id="${esc(k.id)}">Nachtansicht</button>${genau(k)?`<button type="button" class="btn wh sm" data-a="tagebuch" data-id="${esc(k.id)}">Tagebuch</button>`:''}</div></div>`}
export const gewichte=id=>all('mass').filter(x=>x.kid===id).sort((a,b)=>a.d<b.d?-1:1);
