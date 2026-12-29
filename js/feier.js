// Geburtstagsplaner: Wann, wer, wo, wie viele. Dazu Essen passend zur Uhrzeit, Deko, Spiele, Checkliste, Ablauf und Einladung.
import {$,esc,D,today,plus,mon,diff,isD,nah,dm,long,nid,pl,list,icon,clamp} from './util.js';
import {S,all,put,patch} from './store.js';
import {ic,kids,members,named} from './views.js';
import {nextOcc} from './content.js';
import {fs} from './flows.js';
import {show,hd,opt,sheet} from './forms.js';
import {einkaufen} from './essen.js';
import {zeig} from './rezepte.js';
import {SLOT,GERICHT,ZUERST,MOTTO,DEKO,SPIEL,SPZUERST,TUN} from './feierideen.js';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
const P={id:'',tab:'plan',neu:''};
const F=()=>S.feier[P.id]&&{...S.feier[P.id],id:P.id};
const WO={h:'Bei uns zu Hause',d:'Draußen',w:'Woanders'};

/* ---------- Eckdaten ---------- */
export const gruppe=f=>f.a>0&&f.a<=2?'b':f.a>0&&f.a<=6?'k':f.a>0&&f.a<=12?'s':'g';
const gen=n=>/[sßxz]$/i.test(n)?`Geburtstag von ${n}`:`${n}s Geburtstag`;
export const titel=f=>f.a?(/[sßxz]$/i.test(f.n)?`${f.a}. Geburtstag von ${f.n}`:`${f.n}s ${f.a}. Geburtstag`):gen(f.n);
const min=t=>+t.slice(0,2)*60+ +t.slice(3,5),uhr=m=>`${String(Math.floor(m/60)%24).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
const zeit=t=>t.endsWith(':00')?String(+t.slice(0,2)):`${+t.slice(0,2)}:${t.slice(3)}`;
// Anfang und Ende in Minuten. Ohne Ende gilt, was in dem Alter üblich ist, nach Mitternacht zählt weiter
export function spanne(f){const a=min(f.von||'15:00');let b=f.bis?min(f.bis):a+({b:120,k:180,s:180,g:300})[gruppe(f)];if(b<=a)b+=1440;return[a,b]}
export const wannText=f=>isD(f.d)?`${nah(f.d,long)}${f.von?`, ${zeit(f.von)}${f.bis?` bis ${zeit(f.bis)}`:''} Uhr`:''}`:'Noch offen';
const inT=d=>{const n=diff(d,today());return n===0?'heute':n===1?'morgen':n>1?`in ${n} Tagen`:n===-1?'gestern':`vor ${-n} Tagen`};
export const feiern=()=>all('feier').sort((a,b)=>(a.d||'9')<(b.d||'9')?-1:1);
const kommend=()=>feiern().filter(f=>!f.d||f.d>=plus(today(),-3));

/* ---------- Gäste: lesen, was jemand eintippt, und mitzählen ---------- */
const ZW={ein:1,eine:1,einem:1,einen:1,zwei:2,drei:3,vier:4,fünf:5,sechs:6},Zn='(\\d{1,2}|ein|eine|einem|einen|zwei|drei|vier|fünf|sechs)',zn=s=>ZW[s.toLowerCase()]??+s;
export function gast(t){let s=t.replace(/\s+/g,' ').trim(),e=0,k=0,m;if(!s)return null;const n=s.slice(0,60);
 const nimm=(r,f)=>{m=s.match(r);if(m){f(m);s=(s.slice(0,m.index)+' '+s.slice(m.index+m[0].length)).replace(/\s+/g,' ').trim()}};
 const alter=s.match(/\((\d{1,2})(?:\s*(?:jahre?|j\.?))?\)/i);if(alter&&+alter[1]<=13&&!/famil/i.test(s))return{n:s.replace(alter[0],'').trim()||n,e:0,k:1};
 if(/^(?:kind|baby)\s+\S/i.test(s))return{n:s.replace(/^(?:kind|baby)\s+/i,''),e:0,k:Math.max(1,s.split(/\s+und\s+|\s*[&+]\s*/).length)};
 nimm(new RegExp(`(?:\\+|&|\\bund|\\bmit)?\\s*\\b${Zn}\\s*(?:kids?|kind(?:er)?n?|babys?)\\b`,'i'),x=>k+=zn(x[1]));
 nimm(/(?:\+|&|\bund|\bmit)\s*(?:kind|baby)\b/i,()=>k++);
 nimm(/(?:\+|&|\bund|\bmit)\s*kindern\b/i,()=>k+=2);
 nimm(new RegExp(`(?:\\+|&|\\bund|\\bmit)?\\s*\\b${Zn}\\s*(?:erwachsene[nr]?|große)\\b`,'i'),x=>e+=zn(x[1]));
 // „Emil mit Mama“: das Kind steht vorn
 const eltern=s.match(/\s+(?:mit|\+|und)\s+(mama|papa|mutter|vater|eltern)\b/i);if(eltern&&!k&&!e)return{n,e:/eltern/i.test(eltern[1])?2:1,k:1};
 nimm(/(?:\+|&|\bund|\bmit)\s*(?:partner(?:in)?|freund(?:in)?|mann|frau|begleitung)\b/i,()=>e++);
 nimm(/\bzu\s+(zweit|dritt|viert|fünft|sechst)\b/i,x=>s+=` ${{zweit:2,dritt:3,viert:4,fünft:5,sechst:6}[x[1].toLowerCase()]}`);
 let plusN=0;nimm(/\+\s*(\d{1,2})$/,x=>plusN=+x[1]);
 const fam=/\bfam(?:ilie|\.)/i.test(s);let zahl=0;nimm(/(?:^|\s)\(?(\d{1,2})\)?(?:\s*(?:personen|leute|gäste|x))?$/i,x=>zahl=+x[1]);nimm(/^(\d{1,2})\s*x?\s+/,x=>zahl=zahl||+x[1]);
 if(zahl){e+=fam&&!k?Math.min(2,zahl):Math.max(0,zahl-k-e);if(fam&&!k)k=Math.max(0,zahl-2)}
 else if(fam||/^(?:groß|schwieger)?eltern\b/i.test(s))e=e||2;
 else if(s&&!(e&&!/[a-zäöü]{2}/i.test(s.replace(/\b(?:und|mit)\b/gi,''))))e=Math.max(e?e+1:0,s.split(/\s+und\s+|\s*[&+]\s*/i).filter(x=>x.trim()).length+e);
 e+=plusN;if(!e&&!k)e=1;return{n,e:clamp(e,0,60),k:clamp(k,0,60)}}
export const lies=t=>t.split(/\s*[,;\n]\s*/).map(gast).filter(Boolean).slice(0,40);
export const gaeste=id=>all('gast').filter(g=>g.f===id).sort((a,b)=>(a.at||0)-(b.at||0));
export function zahl(id){const o={e:0,k:0,ja:0,offen:0,nein:0,wer:0};for(const g of gaeste(id)){const n=g.e+g.k;if(g.s==='nein'){o.nein+=n;continue}o.e+=g.e;o.k+=g.k;if(g.s==='ja')o.ja+=n;else{o.offen+=n;o.wer++}}o.n=o.e+o.k;return o}
export const ek=(e,k)=>[e&&`${e} Erwachsene${e===1?'r':''}`,k&&pl(k,'Kind','Kinder')].filter(Boolean).join(', ');
export const tippText=t=>{const L=lies(t);if(!L.length)return'Tippe Namen, durch Komma getrennt. Die App zählt mit.';const e=L.reduce((s,g)=>s+g.e,0),k=L.reduce((s,g)=>s+g.k,0);return`Macht ${e+k}: ${ek(e,k)}`};

/* ---------- Essen nach Uhrzeit ---------- */
// Welche Mahlzeiten in die Feier fallen, mit Beginn in Minuten
export function mahlzeiten(f){const[a,b]=spanne(f),o=[],in_=(x,y)=>Math.min(b,y)-Math.max(a,x);
 if(a>=420&&a<=630&&in_(420,750)>=60)o.push(['br',a+30]);
 if(in_(690,840)>=60&&(!o.length||a<=570&&b>=900))o.push(['mi',Math.max(a+30,o.length?780:735)]);
 if(in_(870,1020)>=60||a>=840&&a<=960&&in_(840,1050)>=45)o.push(['ka',Math.max(a,Math.min(b-20,Math.max(a+30,o.length?915:900)))]);
 if(b>=1080&&(a>=990||b>=1095||b-a>=180)&&in_(1035,1320)>=45)o.push(['ab',a>=1200?a+20:clamp(b-90,Math.max(1050,a+30),Math.max(1110,a+45))]);
 if(!o.length||b-a>=300)o.push(['sn',o.length?Math.min(b-60,o.at(-1)[1]+120):Math.floor(Math.min(a+30,(a+b)/2)/5)*5]);
 return o}
const saison=f=>+(isD(f.d)?f.d:today()).slice(5,7),passt=(g,f)=>(!g.a||g.a.split(' ').includes(gruppe(f)))&&(!g.m||g.m.includes(saison(f)))&&(!g.d||f.wo!=='w');
const slots=f=>mahlzeiten(f).map(x=>x[0]),hat=(g,s)=>g.s.split(' ').includes(s);
/* Solange nichts ausgesucht ist, gilt der Vorschlag und wandert mit der Uhrzeit mit */
export function essen(f){if(f.es)return f.es;const o=[],n=zahl(f.id).n;for(const s of slots(f)){const L=ZUERST[s].filter(k=>{const g=GERICHT[k];return passt(g,f)&&!(g.d&&f.wo!=='d')&&!o.includes(k)}),h=L.filter(k=>!GERICHT[k].bei).slice(0,s==='ka'&&n>10||s==='br'?2:1),b=L.filter(k=>GERICHT[k].bei).slice(0,1);o.push(...h,...b)}return o}
const eigen=k=>k.startsWith('*'),nam=(k,T)=>eigen(k)?k.slice(1):T[k]?.n;
// Zu welcher Mahlzeit ein Gericht zählt: die erste passende in dieser Feier
const wohin=(k,f)=>eigen(k)?'':slots(f).find(s=>hat(GERICHT[k],s))||GERICHT[k].s.split(' ')[0];
// Portionen: Kinder zählen halb. Kuchen in Stücken, zwei je Erwachsenem und eins je Kind. Mehrere Hauptsachen teilen sich die Menge
export function bedarf(k,f){const g=GERICHT[k],z=zahl(f.id),s=wohin(k,f),teil=essen(f).filter(x=>!eigen(x)&&!GERICHT[x].bei&&wohin(x,f)===s).length||1,E=z.e||(z.k?0:4),K=z.k,
 roh=g.bei?(E+K)*.8:(g.g?E*2+K:E+K*.5)/teil,mal=g.g?Math.max(1,Math.ceil(roh/g.p-.15)):Math.max(.5,Math.ceil(roh/g.p*2)/2);return{mal,p:mal*g.p,roh}}
const FORM={blech:'Blech',muffins:'Blech',marmor:'Form',erdbeer:'Boden'};
const mengeText=(k,f)=>{const g=GERICHT[k],b=bedarf(k,f);return g.g?`${b.mal}× backen, ${b.p} ${g.e}`:`für etwa ${Math.max(1,Math.round(b.roh))} Portionen`};
export function trinken(f){const[a,b]=spanne(f),z=zahl(f.id),h=Math.min(8,(b-a)/60),E=z.e||(z.k?0:4),l=E*(.4+.2*h)+z.k*(.2+.12*h),s=slots(f),o=[['Wasser',`${Math.max(1,Math.ceil(l*.65))} l`],['Apfelsaft für Schorle',`${Math.max(1,Math.ceil(l*.25))} l`]];if(E&&(s.includes('ka')||s.includes('br')))o.push(['Kaffee',`${Math.max(1,Math.ceil(E*2))} Tassen, etwa ${Math.ceil(E*2*8/10)*10} g`]);if(z.k||gruppe(f)!=='g')o.push(['Milch','1 l']);if(gruppe(f)==='g'&&E)o.push(['Zum Anstoßen, auch ohne Alkohol',pl(Math.ceil(E/6),'Flasche','Flaschen')]);return o}

/* ---------- Deko und Spiele ---------- */
const dekoDa=f=>{const g=gruppe(f);return DEKO.filter(([,,a])=>a==='1'?f.a===1:a.includes(g))};
export function deko(f){if(f.de)return f.de;const g=gruppe(f),z=dekoDa(f).map(x=>x[0]);return['kerzen','girlande','teller',g==='b'?f.a===1?'fotos':'krone':'ballon'].filter(k=>z.includes(k)).concat(f.th?MOTTO[f.th].d.map((_,i)=>'m'+i):[])}
const dekoInfo=(k,f)=>{const z=zahl(f.id);if(eigen(k))return[k.slice(1),''];if(/^m\d$/.test(k))return[MOTTO[f.th]?.d[k[1]],''];const d=DEKO.find(x=>x[0]===k);return d?[d[1],d[3]?.(z.e,z.k,f.a)||'']:['','']};
const gibtsMit=f=>['k','s'].includes(gruppe(f))?Math.max(0,gaeste(f.id).filter(g=>g.s!=='nein'&&!g.wir).reduce((s,g)=>s+g.k,0)):0;
const spPasst=(s,f)=>s.a.includes(gruppe(f))&&(!s.o||(s.o==='d')===(f.wo==='d')||f.wo==='h'&&s.o==='d'&&saison(f)>=4&&saison(f)<=9)&&(!s.mo||s.mo.includes(saison(f)));
export const spiele=f=>f.sp||SPZUERST[gruppe(f)].filter(k=>spPasst(SPIEL[k],f));

/* ---------- Checkliste ---------- */
export function tun(f){const T=today(),z=zahl(f.id),G=gaeste(f.id),von={ort:!!(isD(f.d)&&f.von&&f.wo&&(f.wo==='h'||f.ort)),liste:G.some(g=>!g.wir),motto:!!f.th,nach:G.length>1&&!z.offen,allerg:G.some(g=>g.a),kauf:!!f.ek,deko:!!f.dk};
 return TUN.filter(([k])=>(k!=='wetter'||f.wo==='d')&&(k!=='nach'||G.length>1)&&(k!=='kauf'&&k!=='vorb'||f.wo!=='w')).map(([k,v,t,h])=>({k,t,h,due:isD(f.d)?plus(f.d,-v):T,ok:!!f['t_'+k]||f['n_'+k]!==1&&!!von[k]}))}
const TAB={liste:'gast',einl:'gast',nach:'gast',allerg:'gast',motto:'deko',deko:'deko',kauf:'essen',vorb:'essen',haeng:'deko'};
export function karten(T=today()){return kommend().flatMap(f=>{if(!isD(f.d)||diff(f.d,T)>35)return[];const L=tun(f).filter(x=>!x.ok&&x.due<=T);if(!L.length)return[];const a=L[0];return[{due:a.due<T?T:a.due,h:`<div class="card"><div class="hd2">${ic('geschenk')}<h3>${esc(titel(f))} ${inT(f.d)}</h3></div><p>${esc(a.t)}${L.length>1?` und noch ${pl(L.length-1,'Sache','Sachen')}`:''}.</p><div class="bar">${X('feierauf','Planer öffnen',f.id,'dk')}${X('fedone','Erledigt',`${f.id}|${a.k}`,'wh')}</div></div>`}]})}
export const stand=()=>{const f=kommend().find(x=>isD(x.d)&&x.d>=today());if(!f)return['Wann, wer, wo, Essen und Deko'];const n=tun(f).filter(x=>!x.ok&&x.due<=today()).length,z=zahl(f.id);return[`${f.n}: ${inT(f.d)}, ${pl(z.n,'Gast','Gäste')}`,n]};
// Gibt es für den Geburtstag eines Kindes in dem Jahr schon einen Plan?
export const geplant=(kid,jahr)=>all('feier').some(f=>f.kid===kid&&(!f.d||Math.abs(+f.d.slice(0,4)-jahr)<1));

/* ---------- Ablauf ---------- */
export function ablauf(f){const[a,b]=spanne(f),g=gruppe(f),o=[],E=essen(f),kl=g!=='g',add=(m,t,s='')=>o.push({m,t,s}),ende=kl?b-15:b;
 add(a-(kl?120:150),'Aufhängen, Tisch decken, Getränke kalt stellen');add(a-20,'Kurz hinsetzen','Kaffee kochen, Musik an, durchatmen');
 add(a,'Gäste kommen an',g==='g'?'Anstoßen, erzählen':g==='b'?'Freies Spielen auf dem Boden, Jacken ins Schlafzimmer':'Freies Spielen, bis alle da sind');
 const M=mahlzeiten(f).map(([s,m])=>[s,Math.round(m/5)*5]),dau=g==='b'?25:g==='g'?60:35;
 for(const[s,m]of M){const n=E.filter(k=>!eigen(k)&&wohin(k,f)===s).map(k=>GERICHT[k].n);add(m,s==='ka'?'Kerzen auspusten und Kuchen':SLOT[s][0],list(n))}
 // Spiele der Reihe nach in die Lücken zwischen den Mahlzeiten legen
 const S0=spiele(f).map(k=>eigen(k)?{n:k.slice(1),m:20}:SPIEL[k]).filter(Boolean),P0=[...M.map(x=>x[1]),ende];let i=0;
 const luecken=[[a+(kl?15:45),P0[0]],...M.map((x,j)=>[x[1]+dau,P0[j+1]])];
 if(kl&&M.length){const l=luecken.find(x=>x[1]-x[0]>=30&&x[0]>a+15);if(l){add(l[0],'Geschenke auspacken',g==='b'?'Eins nach dem anderen, der Rest darf bis morgen warten':'');l[0]+=15}}
 for(const[x,y]of luecken){let m=x;while(i<S0.length&&m+S0[i].m<=y+5){add(m,S0[i].n,S0[i].t||'');m+=S0[i].m+(kl?5:15);i++}}
 if(kl){add(ende,'Abschied',gibtsMit(f)?'Mitgebsel verteilen, gemeinsames Foto':'Gemeinsames Foto, Jacken suchen')}else add(b,'Ausklang','Reste einpacken und mitgeben');
 return{L:o.sort((x,y)=>x.m-y.m),rest:S0.slice(i).map(x=>x.n)}}

/* ---------- Texte zum Verschicken ---------- */
const rueck=f=>{const T=today(),d=plus(f.d,diff(f.d,T)>21?-10:-4);return d>T?d:''};
// Ein eigener Text bleibt, wie er ist. Ändern sich danach Tag, Zeit oder Ort, weist die App darauf hin
const eck=f=>[f.d,f.von,f.bis,f.wo,f.ort].join('|');
export const einladung=f=>f.einl||vorschlag(f);
export const veraltet=f=>!!f.einl&&f.eink!==eck(f);
function vorschlag(f){const g=gruppe(f),r=isD(f.d)?rueck(f):'',W=named()?list(members()):'',z=f.a?`wird ${f.a}${g==='b'&&f.a===1?' Jahr alt':''}`:'hat Geburtstag',ich=members().includes(f.n);
 return`${ich?`Hallo ihr Lieben,\n\nich werde ${f.a||'älter'} und möchte mit euch feiern:`:`Hallo ihr Lieben,\n\n${f.n} ${z} und das möchten wir mit euch feiern:`}\n\nWann: ${isD(f.d)?`${nah(f.d,long)}${f.von?`, ${zeit(f.von)}${f.bis?` bis ${zeit(f.bis)}`:''} Uhr`:''}`:'sagen wir noch'}\nWo: ${f.wo==='h'||!f.wo?`bei uns zu Hause${f.ort?`, ${f.ort}`:''}`:f.ort||'sagen wir noch'}${f.th&&f.th!=='bunt'&&f.th!=='schlicht'?`\nMotto: ${MOTTO[f.th].n}`:''}\n\nSagt uns bitte ${r?`bis zum ${nah(r,{day:'numeric',month:'long'})} `:''}Bescheid, ob ihr kommt und mit wie vielen. Gibt es Allergien oder etwas, das jemand nicht isst?${f.wo==='d'?'\nWir sind draußen, zieht euch passend an.':''}\n\nWir freuen uns auf euch!${W&&!ich?`\n${W}`:ich?`\n${f.n}`:''}`}
export function planText(f){const z=zahl(f.id),G=gaeste(f.id).filter(g=>g.s!=='nein'),br=G.filter(g=>g.m),al=G.filter(g=>g.a),offen=tun(f).filter(x=>!x.ok&&x.k!=='dank'),A=ablauf(f).L;
 return[titel(f),wannText(f),`${f.wo?WO[f.wo]:''}${f.ort?`${f.wo?', ':''}${f.ort}`:''}`,`${pl(z.n,'Person','Personen')} (${ek(z.e,z.k)||'noch niemand'})${z.offen?`, ${z.offen} noch offen`:''}`,'',f.wo!=='w'&&'Essen:',...f.wo==='w'?[]:essen(f).map(k=>`- ${nam(k,GERICHT)}${eigen(k)?'':` (${mengeText(k,f)})`}`),br.length&&`\nBringen mit:\n${br.map(g=>`- ${g.n}: ${g.m}`).join('\n')}`,al.length&&`\nBitte beachten:\n${al.map(g=>`- ${g.n}: ${g.a}`).join('\n')}`,'\nAblauf:',...A.map(x=>`${uhr(x.m)} ${x.t}`),offen.length&&`\nNoch zu tun:\n${offen.map(x=>`- ${x.t}`).join('\n')}`].filter(x=>x!==false&&x!==0&&x!=null&&x!=='').join('\n')}

/* ---------- Seite ---------- */
const kopf=(t,z)=>`<div class="hd"><h2 class="feh">${t}</h2><div style="display:flex;gap:4px;flex:none">${z?`<button type="button" class="ib" data-a="feliste" aria-label="Alle Feiern">${icon('left')}</button>`:''}<button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button></div></div>`;
export function feier(){const L=kommend();if(P.id&&!S.feier[P.id])P.id='';if(P.id)return seite();const alt=feiern().filter(f=>!L.some(x=>x.id===f.id)).reverse();
 fs(`${kopf('Geburtstage feiern')}<div data-plan="feier"></div>${L.length?`<ul class="rows">${L.map(f=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto"><button type="button" class="main" data-a="feierauf" data-id="${esc(f.id)}"><b>${esc(titel(f))}</b><small>${wannText(f)}, ${pl(zahl(f.id).n,'Person','Personen')}</small></button><span class="soft">${icon('right','chev')}</span></li>`).join('')}</ul>`:`<span class="kopfbild">${kachelFeier()}</span><div class="card tint" style="margin-top:14px"><h3>Erst feiern, dann nicht umfallen</h3><p>Datum und Uhrzeit eintragen, Gäste dazutippen. Die App zählt mit und schlägt Essen, Deko und Spiele vor, die dazu passen.</p></div>`}
 <h3 class="koh">Wer hat Geburtstag?</h3><div class="wahl">${werKandidaten().map(k=>`<button type="button" class="btn" data-a="feierneu" data-id="${esc(k.id)}">${icon('plus')}${esc(k.n)}${k.h?`<small>${k.h}</small>`:''}</button>`).join('')}<button type="button" class="btn" data-a="feierneu" data-id="">${icon('plus')}Jemand anderes</button></div>
 ${alt.length?`<h3 class="koh">Schon gefeiert</h3><ul class="rows">${alt.map(f=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto"><button type="button" class="main" data-a="feierauf" data-id="${esc(f.id)}"><b>${esc(titel(f))}</b><small>${wannText(f)}, ${pl(zahl(f.id).n,'Person','Personen')}</small></button>${X('fewieder','Noch mal so',f.id,'sm')}</li>`).join('')}</ul>`:''}`)}
function werKandidaten(){const T=today(),o=[],da=(d,n)=>`${n?`wird ${n}, `:''}${nah(d,dm)}`;
 for(const k of kids())if(k.birth<=T){let n=+T.slice(0,4)-+k.birth.slice(0,4);if(n<1||mon(k.birth,n*12)<T)n++;const d=mon(k.birth,n*12);o.push({id:'k:'+k.id,n:k.name,h:da(d,n),d})}
 for(const f of all('feste'))if(f.occ==='Geburtstag'){const d=nextOcc(f);if(d)o.push({id:'f:'+f.id,n:f.name,h:da(d,!f.noyear&&isD(f.date)?+d.slice(0,4)-+f.date.slice(0,4):0),d})}
 o.sort((a,b)=>a.d<b.d?-1:1);if(named())for(const m of members())if(!o.some(x=>x.n===m))o.push({id:'m:'+m,n:m,h:''});return o.slice(0,9)}
const TABS=[['plan','Plan'],['gast','Gäste'],['essen','Essen'],['deko','Deko'],['spiel','Spiele'],['tag','Der Tag']];
function seite(){const f=F(),y=$('fs').open&&document.querySelector(`#fsb [data-ft="${P.id}${P.tab}"]`)?$('fs').scrollTop:0,cx=document.querySelector('#fsb .fetabs')?.scrollLeft||0,fok=document.activeElement?.id==='gneu';
 fs(`<div class="wtop">${kopf(esc(titel(f)),true)}<div class="chips fetabs" role="group" aria-label="Bereich">${TABS.map(([k,n])=>`<button type="button" class="${k===P.tab?'on':''}" aria-pressed="${k===P.tab}" data-a="fetab" data-id="${k}">${n}${k==='gast'?` <small>${zahl(P.id).n}</small>`:''}</button>`).join('')}</div></div><div data-plan="feier" data-ft="${P.id}${P.tab}"></div>${({plan:planSeite,gast:gastSeite,essen:essenSeite,deko:dekoSeite,spiel:spielSeite,tag:tagSeite})[P.tab](f)}`);
 const c=document.querySelector('#fsb .fetabs'),n=c.querySelector('.on');c.scrollLeft=Math.max(0,n.offsetLeft+n.offsetWidth-c.clientWidth+20,Math.min(cx,n.offsetLeft-16));$('fs').scrollTop=y;if(fok)$('gneu')?.focus({preventScroll:true})}
const zeile=(i,l,b,s,a,id='')=>`<button type="button" class="fz2" data-a="${a}" data-id="${id}"><span class="fei">${icon(i)}</span><span class="main"><small>${l}</small><b>${b}</b>${s?`<small>${s}</small>`:''}</span><span class="soft">${icon('right','chev')}</span></button>`;
const punkte=f=>f.th?`<span class="fpk" aria-hidden="true">${MOTTO[f.th].f.map(c=>`<i style="background:${c}"></i>`).join('')}</span>`:'';
function planSeite(f){const T=today(),z=zahl(f.id),L=tun(f),jetzt=L.filter(x=>!x.ok&&x.due<=T),dann=L.filter(x=>!x.ok&&x.due>T),ok=L.filter(x=>x.ok),
 li=x=>`<li class="row" style="grid-template-columns:40px minmax(0,1fr)"><button type="button" class="tick ${x.ok?'on':''}" style="--c:var(--geschenk)" data-a="feck" data-id="${x.k}" aria-label="${esc(x.t)} ${x.ok?'wieder öffnen':'erledigt'}"></button><button type="button" class="main" data-a="${TAB[x.k]?'fetab':x.k==='ort'?'feform':'feck'}" data-id="${TAB[x.k]||(x.k==='ort'?f.id:x.k)}"><b>${x.t}</b>${x.ok?'':`<small>${x.due>T?`ab ${nah(x.due,dm)}`:isD(f.d)?'jetzt':''}${x.h?`${isD(f.d)||x.due>T?'. ':''}${x.h}`:''}</small>`}</button></li>`;
 return`<div class="tkl fekopf">${zeile('cal','Wann',wannText(f),isD(f.d)?inT(f.d):'Tag und Uhrzeit eintragen','feform',f.id)}${zeile('pin','Wo',f.wo?esc(f.wo==='h'?WO.h:f.ort||WO[f.wo]):'Noch offen',f.wo==='h'?esc(f.ort):f.wo&&f.ort?WO[f.wo]:'','feform',f.id)}${zeile('duo','Wie viele',z.n?pl(z.n,'Person','Personen'):'Noch niemand',ek(z.e,z.k)+(z.offen&&z.wer?`, ${z.offen} noch offen`:''),'fetab','gast')}${zeile('star','Motto',f.th?MOTTO[f.th].n+punkte(f):'Noch keins',f.th?'':'Muss auch nicht sein','fetab','deko')}</div>
 ${f.note?`<p class="soft" style="margin-top:10px;white-space:pre-line">${esc(f.note)}</p>`:''}
 ${jetzt.length?`<h3 class="koh">Jetzt dran</h3><ul class="rows">${jetzt.map(li).join('')}</ul>`:`<div class="card mint" style="margin-top:14px"><p style="margin:0">Gerade ist nichts zu tun.</p></div>`}${dann.length?`<h3 class="koh">Später</h3><ul class="rows">${dann.map(li).join('')}</ul>`:''}${ok.length?`<details><summary>Erledigt (${ok.length})</summary><ul class="rows">${ok.map(li).join('')}</ul></details>`:''}
 <div class="bar" style="margin-top:20px">${X('feplan','Ganzen Plan verschicken',f.id)}${X('feform','Bearbeiten',f.id)}</div>`}
const STA={'':'offen',ja:'kommt',nein:'kommt nicht'};
const stp=(g,k,l,z=l)=>`<span class="ste"><small>${z}</small><button type="button" data-a="fegz" data-id="${esc(g.id)}|${k}|-1" aria-label="${l} bei ${esc(g.n)} weniger"${g[k]?'':' disabled'}>−</button><b>${g[k]}</b><button type="button" data-a="fegz" data-id="${esc(g.id)}|${k}|1" aria-label="${l} bei ${esc(g.n)} mehr">+</button></span>`;
function gastSeite(f){const G=gaeste(f.id),z=zahl(f.id),kk=gibtsMit({...f,a:f.a||4}),g=gruppe(f);
 return`<div class="card fezahl"><b>${z.n}</b><span><strong>${z.n===1?'Person':'Personen'}</strong><small>${ek(z.e,z.k)||'Noch niemand eingetragen'}</small></span>${z.n?`<div class="bal" role="img" aria-label="${z.ja} zugesagt, ${z.offen} offen"><i style="width:${z.ja/z.n*100}%;background:var(--ok)"></i></div><small class="fel">${z.ja} zugesagt${z.offen?`, ${z.offen} offen`:''}${z.nein?`, ${z.nein} abgesagt`:''}</small>`:''}${G.some(x=>!x.wir)?X('gl',"Gästeliste teilen",f.id,'dk full'):''}</div>
 <form id="gf" class="gform"><input id="gneu" maxlength="400" autocomplete="off" aria-label="Gäste eintragen" placeholder="Oma und Opa, Lisa + 2 Kinder" value="${esc(P.neu)}"><button class="btn go sq" aria-label="Hinzufügen">${icon('plus')}</button></form><p class="soft" id="gz" aria-live="polite">${esc(tippText(P.neu))}</p>
 ${G.length?`<ul class="rows">${G.map(x=>`<li class="gst${x.s==='nein'?' nein':''}"><button type="button" class="main" data-a="feg" data-id="${esc(x.id)}"><b>${esc(x.n)}</b>${x.a||x.m?`<small>${esc([x.a&&`Achtung: ${x.a}`,x.m&&`bringt ${x.m} mit`].filter(Boolean).join(' · '))}</small>`:''}</button><button type="button" class="sta s${x.s||'o'}" data-a="fegs" data-id="${esc(x.id)}" aria-label="${esc(x.n)}: ${STA[x.s||'']}, ändern">${STA[x.s||'']}</button>${stp(x,'e','Erwachsene','Erw.')}${stp(x,'k','Kinder')}</li>`).join('')}</ul><p class="soft" style="margin-top:8px">Auf „offen“ tippen, sobald jemand zu- oder absagt. Auf den Namen tippen für Allergien und was mitgebracht wird.</p>`:''}
 ${g!=='g'&&f.a>=2&&kk>f.a+2?`<div class="card peach"><p style="margin:0">Eine alte Faustregel: ungefähr so viele Kinder, wie Kerzen auf dem Kuchen stehen. Mit ${kk} Gastkindern hilft eine Person mehr.</p></div>`:''}
 <h3 class="koh">Einladung</h3><div class="card"><p class="fein">${esc(einladung(f))}</p>${veraltet(f)?'<p class="late" style="margin:12px 0 0">Tag, Uhrzeit oder Ort haben sich geändert. Bitte prüfen, ob der Text noch stimmt.</p>':''}<div class="bar">${X('feinl','Verschicken',f.id,'dk')}${X('fetext','Text ändern',f.id,'wh')}</div></div>`}
const chipP=(a,k,n)=>`<button type="button" class="btn" data-a="${a}" data-id="${esc(k)}">${icon('plus')}${esc(n)}</button>`;
const zeileW=(a,k,n,s,m='')=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto">${m?`<button type="button" class="main" data-a="${m}" data-id="${esc(k)}">`:'<div class="main">'}<b>${esc(n)}</b>${s?`<small>${esc(s)}</small>`:''}${m?'</button>':'</div>'}<button type="button" class="more" data-a="${a}" data-id="${esc(k)}" aria-label="${esc(n)} streichen">${icon('x')}</button></li>`;
function essenSeite(f){const E=essen(f),z=zahl(f.id),M=mahlzeiten(f),br=gaeste(f.id).filter(g=>g.m&&g.s!=='nein'),al=gaeste(f.id).filter(g=>g.a&&g.s!=='nein'),alle=Object.keys(GERICHT).filter(k=>!E.includes(k)&&passt(GERICHT[k],f)),ei=E.filter(eigen);
 if(f.wo==='w'&&!f.es&&!f.ess)return`<div class="card tint" style="margin-top:14px"><h3>Ihr feiert woanders</h3><p>Fragt dort nach, was es zu essen gibt und ob ihr Kuchen mitbringen dürft.</p><div class="bar">${X('fetrotz','Trotzdem planen',f.id,'dk')}</div></div>`;
 const rest=E.filter(k=>!eigen(k)&&!M.some(([s])=>wohin(k,f)===s));
 return`<p style="margin-top:12px">${f.von?`Von ${zeit(f.von)}${f.bis?` bis ${zeit(f.bis)}`:''} Uhr passt ${list(M.map(([s])=>SLOT[s][0]))}.`:`Ohne Uhrzeit rechnet die App mit einem Nachmittag. ${X('feform','Uhrzeit eintragen',f.id,'sm')}`} ${z.n?`Gerechnet für ${ek(z.e,z.k)}.`:'Gerechnet für vier, bis Gäste eingetragen sind.'}</p>
 ${al.length?`<div class="card rose"><h3>Bitte beachten</h3><p>${al.map(g=>`${esc(g.n)}: ${esc(g.a)}`).join('<br>')}</p></div>`:''}
 ${M.map(([s,m])=>{const L=E.filter(k=>!eigen(k)&&wohin(k,f)===s),A=alle.filter(k=>hat(GERICHT[k],s)&&wohin(k,f)===s);return`<h3 class="koh">${SLOT[s][0]} <small>gegen ${zeit(uhr(Math.round(m/5)*5))} Uhr</small></h3>${L.length?`<ul class="rows">${L.map(k=>zeileW('fees',k,GERICHT[k].n,mengeText(k,f),'fegericht')).join('')}</ul>`:'<p class="soft">Noch nichts ausgesucht.</p>'}<div class="wahl" style="margin-top:10px">${A.map(k=>chipP('fees',k,GERICHT[k].n)).join('')}</div>`}).join('')}
 ${rest.length?`<h3 class="koh">Passt nicht mehr zur Uhrzeit</h3><ul class="rows">${rest.map(k=>zeileW('fees',k,GERICHT[k].n,'','fegericht')).join('')}</ul>`:''}
 ${ei.length||br.length?`<h3 class="koh">Außerdem</h3><ul class="rows">${ei.map(k=>zeileW('fees',k,k.slice(1),'')).join('')}${br.map(g=>`<li class="row" style="grid-template-columns:minmax(0,1fr)"><button type="button" class="main" data-a="feg" data-id="${esc(g.id)}"><b>${esc(g.m)}</b><small>bringt ${esc(g.n)} mit</small></button></li>`).join('')}</ul>`:''}
 <div class="bar">${X('feeigen','Eigenes eintragen','es')}</div>
 <h3 class="koh">Getränke</h3><ul class="rows">${trinken(f).map(([n,q])=>`<li class="row" style="grid-template-columns:minmax(0,1fr) auto;padding-block:11px"><b>${n}</b><span class="soft">${q}</span></li>`).join('')}</ul>
 <div class="bar" style="margin-top:18px">${X('fekauf','Zutaten auf die Einkaufsliste','','go')}</div>${f.ek?`<p class="soft">Zuletzt übernommen am ${nah(f.ek,dm)}. Noch einmal übernehmen zählt die Mengen dazu.</p>`:''}
 ${z.k?`<details><summary>Wenn Kinder unter vier mitessen</summary><ul class="pkt"><li>Keine ganzen oder gehackten Nüsse, kein Popcorn. Kleine Kinder können sie einatmen.</li><li>Trauben, Kirschtomaten und Würstchen längs vierteln.</li><li>Im Sitzen essen, nicht beim Toben.</li><li>Babys im ersten Jahr bekommen keinen Honig, auch nicht im Kuchen.</li></ul></details>`:''}<p class="soft">Die Mengen sind Faustwerte. Kinder zählen als halbe Portion.</p>`}
function dekoSeite(f){const L=deko(f),da=dekoDa(f).filter(([k])=>!L.includes(k)),mm=f.th?MOTTO[f.th].d.map((t,i)=>['m'+i,t]).filter(([k])=>!L.includes(k)):[],g=gruppe(f),mit=gibtsMit(f),M=f.th&&MOTTO[f.th];
 return`<h3 class="koh">Motto</h3><div class="wahl">${Object.entries(MOTTO).filter(([k,m])=>!m.a||m.a.split(' ').includes(g)||k===f.th).map(([k,m])=>`<button type="button" class="btn mto${k===f.th?' on':''}" data-a="femotto" data-id="${k}" aria-pressed="${k===f.th}"><span class="fpk" aria-hidden="true">${m.f.map(c=>`<i style="background:${c}"></i>`).join('')}</span>${m.n}</button>`).join('')}</div>
 ${M?`<div class="card tint" style="margin-top:14px"><h3>${M.n}</h3><p>Kuchen: ${M.k}.${M.g&&g!=='g'&&g!=='b'?` Zum Mitgeben: ${M.g}.`:''}</p></div>`:''}
 <h3 class="koh">Deko</h3>${L.length?`<ul class="rows">${L.map(k=>[k,...dekoInfo(k,f)]).filter(x=>x[1]).map(([k,n,q])=>zeileW('fede',k,n,q)).join('')}</ul>`:'<p class="soft">Noch nichts ausgesucht.</p>'}<div class="wahl" style="margin-top:10px">${mm.map(([k,t])=>chipP('fede',k,t)).join('')}${da.map(([k,t])=>chipP('fede',k,t)).join('')}</div>
 ${mit?`<h3 class="koh">Mitgebsel</h3><p>${mit} Tütchen für die Gastkinder. Eine Sache, die man benutzen kann, reicht${M?.g?`: ${M.g}`:''}.</p>`:''}
 <div class="bar">${X('fedkauf','Deko auf die Einkaufsliste','','go')}${X('feeigen','Eigenes eintragen','de')}</div>${f.dk?`<p class="soft">Zuletzt übernommen am ${nah(f.dk,dm)}.</p>`:''}
 ${zahl(f.id).k||g!=='g'?`<details${L.includes('ballon')?' open':''}><summary>Luftballons und kleine Kinder</summary><ul class="pkt"><li>Kinder unter acht können an schlaffen oder geplatzten Ballons ersticken. Ein Erwachsener bleibt dabei, Fetzen gleich aufheben.</li><li>Mit der Pumpe aufblasen, nicht mit dem Mund.</li><li>Konfetti, Perlen und Knopfbatterien außer Reichweite.</li></ul></details>`:''}`}
function spielSeite(f){const L=spiele(f),A=Object.entries(SPIEL).filter(([k,s])=>!L.includes(k)&&spPasst(s,f)),[a,b]=spanne(f),r=ablauf(f).rest,mat=L.flatMap(k=>SPIEL[k]?.z||[]);
 return`<p style="margin-top:12px">${{b:'In dem Alter ist Auspacken das beste Spiel. Zwei Ideen reichen.',k:'Drei bis vier kurze Spiele, dazwischen frei toben.',s:'Ein großes Spiel und zwei kleine tragen den Nachmittag.',g:'Muss nicht sein. Eine Sache lockert auf, wenn sich nicht alle kennen.'}[gruppe(f)]}</p>
 ${L.length?`<ul class="rows">${L.map(k=>eigen(k)?zeileW('fespi',k,k.slice(1),''):zeileW('fespi',k,SPIEL[k].n,`${SPIEL[k].m} Minuten. ${SPIEL[k].t}`)).join('')}</ul>`:''}
 ${r.length&&b-a<600?`<p class="soft" style="margin-top:8px">Zeitlich eng, als Reserve: ${esc(list(r))}.</p>`:''}
 <div class="wahl" style="margin-top:12px">${A.map(([k,s])=>chipP('fespi',k,s.n)).join('')}</div><div class="bar">${X('feeigen','Eigenes eintragen','sp')}${mat.length?X('femat','Material auf die Einkaufsliste'):''}</div>`}
function tagSeite(f){const{L}=ablauf(f),[a]=spanne(f),g=gruppe(f);
 return`${f.von?'':`<div class="card tint" style="margin-top:14px"><p style="margin:0">Noch ohne Uhrzeit, hier mit 15 Uhr gerechnet.</p><div class="bar">${X('feform','Uhrzeit eintragen',f.id,'dk')}</div></div>`}${g==='b'&&a>=720&&a<870?`<div class="card peach" style="margin-top:14px"><p style="margin:0">Um die Zeit schlafen viele Kleine noch. Ab 15 Uhr sind Geburtstagskind und Gäste oft besser drauf.</p></div>`:''}
 <ol class="tagl">${L.map(x=>`<li${x.m<a?' class="vor"':''}><time>${uhr(x.m)}</time><span><b>${esc(x.t)}</b>${x.s?`<small>${esc(x.s)}</small>`:''}</span></li>`).join('')}</ol><p class="soft">Nur ein Gerüst. Wenn alle zufrieden spielen, lasst sie.</p><div class="bar">${X('feplan','Plan verschicken',f.id)}</div>`}

/* ---------- Blätter ---------- */
const samstag=d=>{const w=D(d).getDay();return w===6||w===0?'':plus(d,6-w)};
export function neu(x){const T=today(),k=werKandidaten().find(c=>c.id===x);let o={n:'',a:0,d:'',von:'15:00',bis:'',wo:'h',ort:'',th:'',note:'',kid:'',fest:''};
 if(k){o.n=k.n;if(k.d){o.d=k.d;const m=/wird (\d+)/.exec(k.h);o.a=m?+m[1]:0}if(x[0]==='k')o.kid=x.slice(2);if(x[0]==='f')o.fest=x.slice(2)}
 const g=gruppe(o);if(g==='g')o.von=o.kid?'15:00':'18:00';o.bis=g==='g'?'':uhr(spanne(o)[1]);if(o.d&&o.d<T)o.d='';form('',o)}
export function form(id,pre){const f={...(S.feier[id]||{}),...pre};show('feier',id,`${hd(id?'Feier':'Neue Feier')}<div class="two" style="grid-template-columns:minmax(0,1fr) 92px"><label>Wer hat Geburtstag?<input id="f_n" required maxlength="40" value="${esc(f.n)}" placeholder="Mia"></label><label>Wird<input id="f_a" type="number" inputmode="numeric" min="0" max="120" value="${f.a||''}" placeholder="1"></label></div>
 <label>Wann wird gefeiert?<input id="f_d" type="date" value="${esc(f.d||'')}"></label><div id="f_h"></div><div class="two"><label>Von<input id="f_von" type="time" value="${esc(f.von||'')}"></label><label>Bis<input id="f_bis" type="time" value="${esc(f.bis||'')}"></label></div><p class="soft" id="f_e"></p>
 <label>Wo?<select id="f_wo">${opt([['h','Bei uns zu Hause'],['d','Draußen, Garten oder Park'],['w','Woanders, Café oder Halle']],f.wo||'h')}</select></label><label>Adresse oder Treffpunkt<input id="f_ort" maxlength="140" value="${esc(f.ort||'')}" placeholder="Steht dann in der Einladung"></label><label>Notiz<textarea id="f_no" maxlength="800">${esc(f.note||'')}</textarea></label>
 <div class="bar"><button class="btn go">${id?'Speichern':'Los geht’s'}</button>${id?X('feweg','Löschen',id):''}</div>`);sheet.pre=pre||{};sync();if(!f.n)$('f_n').focus()}
// Unter der Woche gleich das nächste Wochenende anbieten, und zeigen, welches Essen zur Uhrzeit passt
export function sync(){if(!$('f_d'))return;const d=$('f_d').value,s=isD(d)&&samstag(d),f={a:+$('f_a').value||0,von:$('f_von').value,bis:$('f_bis').value,d};$('f_h').innerHTML=isD(d)?`<p class="soft" style="margin:6px 0 0">Das ist ein ${D(d).toLocaleDateString('de-DE',{weekday:'long'})}.</p>${s?`<div class="bar" style="margin-top:6px">${X('fedatum',nah(s,{weekday:'long',day:'numeric',month:'long'}),s,'sm')}${X('fedatum','Sonntag',plus(s,1),'sm')}</div>`:''}`:'';$('f_e').textContent=f.von?`Passt dazu: ${list(mahlzeiten(f).map(([k])=>SLOT[k][0]))}`:''}
export function speichere(id,v){const n=v.f_n.trim();if(!n)return'';const o=S.feier[id]||{},i=id||'g'+nid(),a=clamp(Math.round(+v.f_a)||0,0,120),d=isD(v.f_d)?v.f_d:'',neuA=!id;
 const vn=S.kinder[o.kid||sheet?.pre?.kid]?.name||S.feste[o.fest||sheet?.pre?.fest]?.name;
 put('feier',i,{...o,...sheet?.pre,n,en:vn&&n!==vn.slice(0,40)?1:0,a,d,von:v.f_von,bis:v.f_bis,wo:v.f_wo,ort:v.f_ort.trim(),note:v.f_no.trim()});
 if(neuA){const e=named()?members().length:1,k=kids().filter(x=>x.birth<=today()).length;put('gast','w'+nid(),{f:i,n:'Wir',e,k,s:'ja',m:'',a:'',wir:1,at:Date.now()})}
 termin(i);P.id=i;if(neuA)P.tab='plan';return i}
// Der Tag steht auch als Termin im Kalender. Wer ihn dort löscht, bekommt ihn erst nach einer Änderung hier wieder
const tid=id=>'fe'+id;
export function termin(id){const f=S.feier[id],k=tid(id),o=S.items[k];if(!f?.d){if(o)put('items',k,null);return}const[a,b]=spanne(f),n={title:`${titel(f)} feiern`,date:f.d,time:f.von||'',note:f.ort||''};if(o&&Object.keys(n).every(x=>o[x]===n[x]))return;put('items',k,{note:'',step:0,who:'beide',repeat:'',amount:0,supply:0,ref:'feier:'+id,cat:'termin',created:today(),...o,...n,done:f.d<today()?!!o?.done:false,...(f.von?{dur:Math.min(600,b-a)}:{})})}
export function loesche(id){const o=S.feier[id],G=gaeste(id),k=tid(id),t=S.items[k];put('feier',id,null);G.forEach(g=>put('gast',g.id,null));if(t)put('items',k,null);P.id='';return()=>{put('feier',id,o);G.forEach(g=>put('gast',g.id,g));if(t)put('items',k,t)}}
export const gastForm=id=>{const g=S.gast[id];if(!g)return;show('gast',id,`${hd(esc(g.n))}<label>Name<input id="g_n" required maxlength="60" value="${esc(g.n)}"></label><label>Allergie oder etwas, das nicht geht<input id="g_a" maxlength="120" value="${esc(g.a)}" placeholder="Nüsse"></label><label>Bringt mit<input id="g_m" maxlength="80" value="${esc(g.m)}" placeholder="Käsekuchen"></label><div class="bar"><button class="btn go">Speichern</button>${X('fegweg','Von der Liste nehmen',id)}</div>`)};
// „Lisa + 2 Kinder“: Name und Zahl gehören zusammen. Ändert man eins, geht das andere mit, solange beide vorher zueinander passten
const passt2=(n,g)=>{const x=gast(n);return!!x&&x.e===g.e&&x.k===g.k};
export const gastSpeichern=(id,v)=>{const n=v.g_n.trim(),g=S.gast[id];if(!n||!g)return;const x=!g.wir&&n!==g.n&&passt2(g.n,g)&&gast(n);patch('gast',id,{n,a:v.g_a.trim(),m:v.g_m.trim(),...(x&&(x.e!==g.e||x.k!==g.k)?{e:x.e,k:x.k}:{})})};
const KW=/\s*(\+|&|\bund|\bmit)\s*(?:\d{1,2}|einem|einen|eine|ein|zwei|drei|vier|fünf|sechs)?\s*(?:kindern|kinder|kind|kids?|babys?)(?![a-zäöüß])/i;
function neuerName(g,z){if(g.wir||!passt2(g.n,g))return g.n;const L=[],m=KW.exec(g.n),d=z.e+z.k-g.e-g.k;
 if(m)L.push(g.n.replace(KW,z.k?` ${m[1]} ${z.k} ${z.k===1?'Kind':/mit/i.test(m[1])?'Kindern':'Kinder'}`:''));
 L.push(g.n.replace(/\+\s*(\d{1,2})$/,(_,x)=>+x+d>0?`+ ${+x+d}`:'').trim(),g.n.replace(/(\s\(?)\d{1,2}(\)?(?:\s*(?:personen|leute))?)$/i,`$1${z.e+z.k}$2`));
 return L.find(n=>n&&n!==g.n&&passt2(n,z))||g.n}
export const eigenForm=k=>{show('feeigen',k,`${hd({es:'Eigenes Essen',de:'Eigene Deko',sp:'Eigenes Spiel'}[k])}<label>Was?<input id="e_t" required maxlength="60" placeholder="${{es:'Omas Apfelkuchen',de:'Wimpelkette vom letzten Jahr',sp:'Puppentheater'}[k]}"></label><div class="bar"><button class="btn go">Dazu</button></div>`);$('e_t').focus()};
export const gericht=k=>{const f=F(),g=GERICHT[k];if(!f||!g)return;const b=bedarf(k,f);show('fegericht',k,`${hd(g.n)}<p>${mengeText(k,f)}.${g.t?` ${g.t}.`:''}</p><h3 class="koh">Zutaten</h3><ul class="rows">${g.z.map(z=>{const x=zeig(z,b.mal);return`<li class="row" style="grid-template-columns:minmax(0,1fr) auto;padding-block:10px"><b>${esc(x.n)}</b><span class="soft">${esc(x.q)}</span></li>`}).join('')}</ul><div class="bar">${X('fegkauf','Nur das auf die Einkaufsliste',k,'dk')}${X('close','Fertig')}</div>`)};

/* ---------- Ändern ---------- */
export const oeffne=id=>{if(id!=null){P.id=id;P.tab='plan'}else{const L=kommend();if(!P.id||!S.feier[P.id])P.id=L.length===1?L[0].id:''}P.neu='';feier()};
export const aktuell=()=>S.feier[P.id]?P.id:'';
export const listeZeigen=()=>{P.id='';feier()};
export const tab=t=>{P.tab=TABS.some(x=>x[0]===t)?t:'plan';seite();$('fs').scrollTop=0};
export const tippe=t=>{P.neu=t;const e=$('gz');if(e)e.textContent=tippText(t)};
export function gastNeu(t){const L=lies(t),T=Date.now(),ids=L.map((g,i)=>{const id='p'+nid();put('gast',id,{f:P.id,...g,s:'',m:'',a:'',at:T+i});return id});P.neu='';return{L,weg:()=>ids.forEach(i=>put('gast',i,null))}}
export function textForm(id){const f={...S.feier[id],id};show('einl',id,`${hd('Einladung')}<label>Text<textarea id="i_t" maxlength="3000" rows="14">${esc(einladung(f))}</textarea></label><div class="bar"><button class="btn go">Speichern</button>${f.einl?X('fetextweg','Zurück zum Vorschlag',id):''}</div>${f.einl?'':'<p class="soft">Solange du nichts änderst, passt die App Tag, Uhrzeit und Ort von selbst an. Danach gilt dein Text.</p>'}`)}
export function textSpeichern(id,v){const f=S.feier[id];if(!f)return;const t=v.i_t.replace(/\r/g,'').trim();patch('feier',id,!t||t===vorschlag({...f,id}).trim()?{einl:'',eink:''}:{einl:t,eink:eck(f)})}
export const textWeg=id=>{const{einl='',eink=''}=S.feier[id]||{};patch('feier',id,{einl:'',eink:''});return()=>patch('feier',id,{einl,eink})};
export const gastStatus=id=>{const g=S.gast[id];if(g)patch('gast',id,{s:{'':'ja',ja:'nein',nein:''}[g.s||'']})};
export const gastZahl=x=>{const[i,k,n]=x.split('|'),g=S.gast[i];if(g&&/^[ek]$/.test(k)){const z={e:g.e,k:g.k,[k]:clamp(g[k]+ +n,0,60)};patch('gast',i,{[k]:z[k],n:neuerName(g,z)})}};
const LI={es:essen,de:deko,sp:spiele};
export const waehle=(k,x)=>{const f=F();if(!f)return;const L=LI[k](f);patch('feier',P.id,{[k]:L.includes(x)?L.filter(y=>y!==x):[...L,x]})};
export const eigenes=(k,t)=>{t=t.trim().slice(0,60);const f=F();if(t&&f&&!LI[k](f).includes('*'+t))patch('feier',P.id,{[k]:[...LI[k](f),'*'+t]})};
// Neues Motto: die Deko vom alten fällt weg, die eigene bleibt
export const motto=k=>{const f=F();if(!f)return;const th=f.th===k?'':k;patch('feier',P.id,{th,...(f.de?{de:[...f.de.filter(x=>!/^m\d$/.test(x)),...(th?MOTTO[th].d.map((_,i)=>'m'+i):[])]}:{})})};
// Was die App selbst erkennt, lässt sich trotzdem wieder öffnen (n_…)
export const haken=(id,k)=>{const f=S.feier[id];if(!f)return()=>{};const x=tun({...f,id}).find(y=>y.k===k);if(!x)return()=>{};const n={...f};if(x.ok){delete n['t_'+k];n['n_'+k]=1}else{n['t_'+k]=today();delete n['n_'+k]}put('feier',id,n);return()=>put('feier',id,f)};
export const ueber={kauf:()=>{const f=F();if(!f)return false;const L=essen(f).filter(k=>!eigen(k)).map(k=>GERICHT[k].z.map(z=>({z,f:bedarf(k,f).mal}))).flat(),T=trinken(f).filter(([n])=>!/Kaffee|Anstoßen/.test(n)).map(([n,q])=>({z:`${q} ${n.replace(' für Schorle','')}`,f:1}));return blatt(`Für ${titel(f)}`,[...L,...T],'ek')},
 eins:k=>{const f=F();return blatt(GERICHT[k].n,GERICHT[k].z.map(z=>({z,f:bedarf(k,f).mal})),'')},
 deko:()=>{const f=F();return deko(f).map(k=>dekoInfo(k,f)).filter(x=>x[0]).map(([t,q])=>({t,q})).concat(gibtsMit(f)?[{t:MOTTO[f.th]?.g?`Mitgebsel: ${MOTTO[f.th].g}`:'Mitgebsel',q:`${gibtsMit(f)} Stück`}]:[])},
 material:()=>spiele(F()).flatMap(k=>SPIEL[k]?.z||[]).map(t=>({t,q:''}))};
// Nutzt das Einkaufsblatt vom Essensplan: gleiche Zutaten zusammengezählt, Vorräte zum Anhaken
function blatt(n,L,merk){const z=L.map(({z,f})=>{const x=zeig(z,f);return x.q?`${x.q} ${x.n}`:x.n});if(!z.length)return false;einkaufen([{n,r:{n,z,p:1},p:1,w:'e',key:'0000-00-00'}]);sheet.feier=merk?P.id:'';return true}
export const gekauft=(id,k)=>{if(S.feier[id])patch('feier',id,{[k]:today()})};
export const trotzdem=()=>patch('feier',P.id,{ess:1});
export function wieder(id){const o=S.feier[id],i='g'+nid();if(!o)return;const d=isD(o.d)?mon(o.d,12):'';put('feier',i,{n:o.n,a:o.a?o.a+1:0,d:d>=today()?d:'',von:o.von,bis:o.bis,wo:o.wo,ort:o.ort,th:'',note:'',kid:o.kid||'',fest:o.fest||'',en:o.en||0});gaeste(id).forEach((g,j)=>put('gast','p'+nid()+j,{f:i,n:g.n,e:g.e,k:g.k,a:g.a,m:'',s:g.wir?'ja':'',wir:g.wir?1:0,at:Date.now()+j}));termin(i);P.id=i;P.tab='plan';feier()}
export const kachelFeier=()=>`<span class="wpic" style="background:#ffe3ea"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><path d="M8 14q112 44 224 0" fill="none" stroke="#5a4b86" stroke-width="3"/><path d="M34 24l22 5-15 21zM76 34l23 3-13 22zM120 37l23-1-10 23zM165 33l22-6-6 25z" fill="#ffcb3d"/><path d="M76 34l23 3-13 22zM165 33l22-6-6 25z" fill="#7fd6c2"/><ellipse cx="120" cy="168" rx="88" ry="7" fill="#000" opacity=".1"/><path d="M44 158h152l-10 10H54z" fill="#cbb9ff"/><rect x="58" y="116" width="124" height="44" rx="9" fill="#d98a5b"/><path d="M58 130v-5a9 9 0 0 1 9-9h106a9 9 0 0 1 9 9v5c-6 12-14 12-20 2-6 12-16 12-21 0-6 12-16 12-21 0-6 12-16 12-21 0-6 12-16 12-21 0-6 10-14 10-20-2z" fill="#fff"/><rect x="80" y="86" width="80" height="34" rx="8" fill="#ff7d9c"/><path d="M80 98v-4a8 8 0 0 1 8-8h64a8 8 0 0 1 8 8v4c-5 9-11 9-16 0-5 9-11 9-16 0-5 9-11 9-16 0-5 9-11 9-16 0-5 9-11 9-16 0z" fill="#fff1d6"/><circle cx="108" cy="108" r="3" fill="#2a1233"/><circle cx="132" cy="108" r="3" fill="#2a1233"/><path d="M114 111q6 5 12 0" fill="none" stroke="#2a1233" stroke-width="2.800" stroke-linecap="round"/><rect x="116" y="64" width="8" height="23" rx="3" fill="#7a4fc4"/><path d="M120 46c7 8 7 15 0 17-7-2-7-9 0-17z" fill="#ffb703"/><circle cx="70" cy="146" r="3" fill="#ffcb3d"/><circle cx="96" cy="150" r="3" fill="#7fd6c2"/><circle cx="142" cy="149" r="3" fill="#ffcb3d"/><circle cx="168" cy="146" r="3" fill="#7fd6c2"/></svg></span>`;
