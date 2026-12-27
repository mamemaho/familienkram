// Toolbox: kleine Helfer für zu Hause. Den Anfang macht der Wäsche-Guide mit gemerkten Etiketten.
import {$,esc,icon,nid} from './util.js';
import {S,put} from './store.js';
import {fs,solo,tabs} from './voll.js';
import {SYM,GRP,sym,base,symName,geordnet,plan,bild} from './waesche.js';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
const FORM={w:'der Bottich',b:'das Dreieck',t:'das Quadrat',i:'das Bügeleisen',r:'der Kreis'},ALLE=Object.keys(SYM),seltene=ALLE.filter(i=>SYM[i].alt);
const ZI={prog:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 12l3.500-4.500',temp:'M10 14.500V5.500a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9.500v8',voll:'M12 3.500a8.500 8.500 0 1 0 0 17 8.500 8.500 0 0 0 0-17zM4 13q4-2.500 8 0t8 0',dreh:'M20 12a8 8 0 1 1-2.600-5.900M20 3.500v4h-4M12 9a3 3 0 1 0 3 3',mittel:'M9.500 3h4v3.500L16 9.500V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V9.500l2.500-3zM7 13h9',hand:'M8 12.500V6.500a1.500 1.500 0 0 1 3 0V11M11 11V4.500a1.500 1.500 0 0 1 3 0V11M14 11V6a1.500 1.500 0 0 1 3 0v9a6 6 0 0 1-6 6c-3 0-4.500-1.500-6-4.500l-1.500-2.800a1.500 1.500 0 0 1 2.600-1.500L8 15',profi:'M12 8.500V8a2 2 0 1 1 2-2M12 8.500l8.500 6.200a1.600 1.600 0 0 1-1 2.800h-15a1.600 1.600 0 0 1-1-2.800z',fleck:'M12 3c3.200 4.500 5.500 7.200 5.500 10.500a5.500 5.500 0 0 1-11 0C6.500 10.200 8.800 7.500 12 3z',trock:'M4 4h16v16H4zM12 7.500a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9z',leine:'M3 6q9 3.500 18 0M7.500 7.200V18h9V7.200',liegt:'M3 8h18M3 13h18M6.500 13 5 20M17.500 13 19 20M7 8V5h10v3',eisen:'M9 6h8l3 12H3.500c.5-4.500 3-6.500 7-6.500h8'};
const ENG=[['Machine wash cold','In der Maschine kalt waschen, höchstens 30 Grad'],['Gentle cycle, delicate','Schonprogramm oder Feinwäsche'],['Wash with like colors','Mit ähnlichen Farben waschen'],['Wash separately','Getrennt waschen'],['Wash inside out','Auf links drehen'],['Hand wash only','Nur von Hand waschen'],['Do not bleach','Nicht bleichen'],['Tumble dry low','In den Trockner bei niedriger Temperatur'],['Remove promptly','Gleich herausnehmen, sonst knittert es'],['Do not tumble dry','Nicht in den Trockner'],['Line dry, hang to dry','Auf der Leine trocknen'],['Lay flat to dry','Liegend trocknen'],['Do not wring','Nicht auswringen'],['Cool iron','Mit wenig Hitze bügeln'],['Do not iron','Nicht bügeln'],['Dry clean only','Nur chemisch reinigen'],['Drycleanable','Chemische Reinigung ist erlaubt'],['Do not use fabric softener','Keinen Weichspüler nehmen']];
const zu=()=>`<button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button>`;
let W=null;
export const schraenke=()=>Object.entries(S.etikett).map(([id,e])=>({...e,id})).sort((a,b)=>a.n.localeCompare(b.n,'de'));

/* ---------- Zeichen antippen ---------- */
const kachel=id=>`<button type="button" class="wt${W.sel.includes(id)?' on':''}" aria-pressed="${W.sel.includes(id)}" aria-label="${esc(symName(id))}" data-a="wtap" data-id="${id}">${sym(id,W.dots)}<span>${W.dots&&SYM[id].t?SYM[id].t+' Grad, ':''}${SYM[id].n.replace('Nassreinigung','Nass\u00adreinigung').replace(/(Hand|Koch)wäsche/,'$1\u00adwäsche')}</span></button>`;
const gitter=l=>`<div class="wg">${l.map(kachel).join('')}</div>`;
const etikett=()=>GRP.map(([g,n])=>{const l=W.sel.filter(i=>SYM[i].g===g);return`<button type="button" class="${l.length?'has':''}" data-a="wjump" data-id="${g}" aria-label="${n}, ${l.length?l.map(symName).join(' und '):'noch nichts gewählt'}">${l.length?sym(l.at(-1),W.dots):base(g)}<small>${n}</small>${l.length>1?`<i>${l.length}</i>`:''}</button>`}).join('');
const leiste=()=>{const s=W.sel.at(-1);return s?`<p><b>${esc(symName(s))}.</b> ${esc(SYM[s].d)}</p>${X('wshow',`So waschen${W.sel.length>1?`, ${W.sel.length} Zeichen`:''}`,'','go full')}`:'<p><b>Noch nichts angetippt.</b> Das Etikett sitzt meist innen an der Seitennaht oder im Nacken.</p>'};
function zeichen(y=0){const G=g=>ALLE.filter(i=>SYM[i].g===g&&!SYM[i].alt),kopf=(g,n)=>`<h3>${n} <span class="soft">${FORM[g]}</span></h3>`;
 const weg=`<button type="button" class="btn" data-a="wclear" id="wc"${W.sel.length?'':' hidden'}>Leeren</button>`,etk=`<div class="etk" id="wl">${etikett()}</div>`;
 fs(`${solo?`${tabs('start',weg)}<div class="wtop" style="margin-top:0">${etk}</div>`:`<div class="wtop"><div class="hd"><h2>Wäsche-Guide</h2><div style="display:flex;gap:4px">${weg}<button type="button" class="ib" data-a="tteil" data-id="waesche" id="wt"${W.sel.length?' hidden':''} aria-label="Nur den Wäsche-Guide verschicken">${icon('share')}</button>${zu()}</div></div>${etk}</div>`}
 <p class="soft" style="margin-top:12px">Tippe alles an, was auf dem Etikett steht. Mehrere Teile auf einmal? Dann die Zeichen von allen antippen, es gilt das schonendste.</p>
 <section id="wg_w">${kopf('w','Waschen')}${gitter(G('w'))}<button type="button" class="link wlink" data-a="wdots">${W.dots?'Auf dem Etikett stehen Zahlen':'Auf dem Etikett sind Punkte statt Zahlen'}</button></section>
 <section id="wg_b">${kopf('b','Bleichen')}${gitter(G('b'))}</section>
 <section id="wg_t">${kopf('t','Trocknen')}<p class="soft">Im Trockner</p>${gitter(G('t').filter(i=>SYM[i].dr!=null))}<p class="soft">An der Luft</p>${gitter(G('t').filter(i=>SYM[i].na))}</section>
 <section id="wg_i">${kopf('i','Bügeln')}${gitter(G('i'))}</section>
 <section id="wg_r">${kopf('r','Reinigung')}${gitter(G('r'))}</section>
 <details${W.sel.some(i=>SYM[i].alt)?' open':''}><summary>Alte Etiketten und Zeichen aus den USA</summary>${gitter(seltene)}</details>
 <details><summary>Englische Sätze auf dem Etikett</summary><dl class="eng">${ENG.map(([a,b])=>`<dt lang="en">${a}</dt><dd>${b}</dd>`).join('')}</dl></details>
 <p class="soft" style="margin-block:14px 18px">Zeichen nach ISO 3758, hier selbst gezeichnet. Die Pflegesymbole sind Marken von GINETEX. Im Zweifel gilt, was auf dem Etikett steht.${solo?' Diese Seite speichert nichts und geht auch ohne Internet.':''}</p><div class="grow"></div>
 <div class="wbar" id="wb" aria-live="polite">${leiste()}</div>`);if(y)$('fs').scrollTop=y}
export function tippen(id){const i=W.sel.indexOf(id);i<0?W.sel.push(id):W.sel.splice(i,1);for(const b of document.querySelectorAll(`#fsb .wt[data-id="${id}"]`)){b.classList.toggle('on',i<0);b.setAttribute('aria-pressed',i<0)}$('wl').innerHTML=etikett();$('wb').innerHTML=leiste();$('wc').hidden=!W.sel.length;if($('wt'))$('wt').hidden=!!W.sel.length}
export const springen=g=>$('wg_'+g)?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'});
export const punkte=()=>{W.dots=!W.dots;zeichen($('fs').scrollTop)};
export const leeren=()=>{W.sel=[];zeichen($('fs').scrollTop)};

/* ---------- Anleitung ---------- */
const zeile=l=>`<li${l.no?' class="no"':''}><span class="wi">${icon(ZI[l.i])}</span><div><small>${l.h}</small><b>${esc(l.t)}</b>${l.p?`<span>${esc(l.p)}</span>`:''}</div></li>`;
const wahl=()=>`<p class="soft" style="margin:16px 0 6px">Was wäschst du?</p><div class="wch" role="group" aria-label="Was wäschst du?">${[['weiss','Weißes'],['bunt','Buntes'],['dunkel','Dunkles'],['wo','Wolle, Seide']].map(([k,n])=>{const on=k==='wo'?W.wo:W.f===k;return`<button type="button" class="${on?'on':''}" aria-pressed="${!!on}" data-a="wcol" data-id="${k}">${n}</button>`}).join('')}</div>`;
const anders=()=>{const e=W.id&&S.etikett[W.id];return!!e&&(geordnet(e.s.filter(i=>SYM[i])).join()!==geordnet(W.sel).join()||(e.f||'')!==W.f||!!e.wo!==W.wo)};
export function anleitung(neu=true){const r=plan(W.sel,W),y=$('fs').scrollTop,t=$('w_n')?.value;
 fs(`<div class="hd"><button type="button" class="btn wbk" data-a="wback">${icon('left','chev')}Zeichen</button>${solo?'':zu()}</div>
 <div class="wpic">${bild(r)}</div><div class="wout"><div class="slip${neu?' neu':''}"><button type="button" class="etk s" data-a="wback" aria-label="Zeichen ändern">${geordnet(W.sel).map(i=>sym(i,W.dots)).join('')}</button>${W.id?`<p class="soft" style="margin-top:14px">${esc(W.n)}</p>`:''}<h2>${r.titel}</h2>${anders()?`<div class="bar" style="justify-content:center">${X('wsave','Änderung speichern','','dk')}</div>`:''}${r.lead?`<p>${r.lead}</p>`:''}${r.ma||r.hand?wahl():''}
 ${r.X.map(b=>`<h3>${b.h}</h3><ul class="wz">${b.l.map(zeile).join('')}</ul>`).join('')}</div></div>
 ${solo?'':`<div class="card tint" style="margin-top:16px"><h3>${W.id?'Gemerkt':'Etikett merken'}</h3><p class="soft">${W.id?'Name und Zeichen lassen sich ändern.':'Praktisch, wenn das Etikett kratzt und raus soll. Du findest es dann in der Toolbox.'}</p><div class="wsave"><input id="w_n" maxlength="60" aria-label="Name des Kleidungsstücks" placeholder="Wolloverall, Lieblingsjacke" value="${esc(t??W.n??'')}" enterkeyhint="done">${X('wsave',W.id?'Speichern':'Merken','','dk')}</div></div>`}
 <div class="foot">${W.id?X('wdel','Löschen',W.id):''}${X('fleckw','Fleck drauf?')}${X('wnew','Neues Etikett','','go')}</div>`);if(!neu)$('fs').scrollTop=y}
export const farbe=k=>{if(k==='wo')W.wo=!W.wo;else W.f=W.f===k?'':k;anleitung(false)};
export const zurueck=()=>zeichen();
export function oeffnen(id){const e=id&&S.etikett[id];W=e?{sel:e.s.filter(i=>SYM[i]),f:e.f||'',wo:!!e.wo,dots:false,id,n:e.n}:{sel:[],f:'',wo:false,dots:false,id:'',n:''};e?anleitung():zeichen()}
export const auswahl=()=>W?.sel||[];
export function merken(){const n=$('w_n').value.trim();if(!n){$('w_n').focus();return''}const neu=!W.id;W.id||='e'+nid();W.n=n;put('etikett',W.id,{n,s:geordnet(W.sel),f:W.f,wo:W.wo?1:0});anleitung(false);return neu?'Gemerkt, du findest es in der Toolbox':'Gespeichert'}
