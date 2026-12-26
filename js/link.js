// Rezept aus einem Link. Eine Web-App darf fremde Seiten nicht selbst öffnen, deshalb liest der Dienst Jina Reader sie vor.
// Er bekommt nur die Adresse des Rezepts (und sieht wie jeder Server die IP-Adresse), und nur dann, wenn jemand hier einen Link einfügt.
const DIENST='https://r.jina.ai/';
export const nurLink=t=>{t=String(t||'').trim();const m=t.match(/https?:\/\/[^\s<>"')]+/i);if(!m){const o=t.match(/^(?:www\.)?[\w-]+(?:\.[\w-]+)*\.(?:de|at|ch|com|net|org|eu|info|blog|io)\/\S+$/i);return o?'https://'+t:''}const rest=t.replace(m[0],' ').trim();return rest.length<140&&!/\n.*\n/.test(rest)?m[0].replace(/[.,]+$/,''):''};
// Ohne Anhängsel, die nur zum Verfolgen da sind
export function sauber(u){try{const x=new URL(u);if(!/^https?:$/.test(x.protocol)||!/\./.test(x.hostname)||/^[\d.]+$|^\[|localhost|\.local$/i.test(x.hostname)||x.username)return'';x.hash='';for(const k of[...x.searchParams.keys()])if(/^(utm_|fbclid|gclid|igsh|mc_|ref$|source$|share)/i.test(k))x.searchParams.delete(k);return x.href}catch{return''}}
export const zu=u=>{try{const h=new URL(u).hostname.replace(/^(www|m)\./,'');return{'instagram.com':'Instagram','tiktok.com':'TikTok','vm.tiktok.com':'TikTok','facebook.com':'Facebook','fb.watch':'Facebook'}[h]||''}catch{return''}};
export const seite=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return''}};

/* ---------- Eingebaute Rezeptdaten (schema.org) ---------- */
const ent=s=>{const d=new DOMParser().parseFromString(String(s??'').replace(/<\s*(?:br|\/p|\/li|\/div|\/h\d)[^>]*>/gi,'\n'),'text/html');return(d.body?.textContent||'').replace(/[\u00a0\t]/g,' ').replace(/ {2,}/g,' ').trim()};
const eins=s=>ent(s).replace(/\s+/g,' ').trim();
const min=s=>{const m=String(s||'').match(/P(?:(\d+)D)?(?:T(?:(\d+(?:\.\d+)?)H)?(?:(\d+(?:\.\d+)?)M)?)?/i);return m?Math.round((+m[1]||0)*1440+(+m[2]||0)*60+(+m[3]||0)):0};
const istR=x=>[].concat(x?.['@type']||[]).some(t=>/(^|\/)Recipe$/.test(t));
function finde(x,n=0){if(!x||typeof x!=='object'||n>6)return null;if(Array.isArray(x)){for(const y of x){const r=finde(y,n+1);if(r)return r}return null}if(istR(x)&&(x.recipeIngredient||x.ingredients||x.recipeInstructions))return x;for(const k of['@graph','mainEntity','mainEntityOfPage','itemListElement','hasPart'])if(x[k]){const r=finde(x[k],n+1);if(r)return r}return null}
const lies=t=>{t=t.trim().replace(/^<!--|-->$/g,'').replace(/^\/\*.*?\*\/|\/\*.*?\*\/$/g,'');try{return JSON.parse(t)}catch{try{return JSON.parse(t.replace(/[\u0000-\u001f]+/g,' ').replace(/,\s*([}\]])/g,'$1'))}catch{return null}}};
const schritte=x=>{if(!x)return[];if(typeof x==='string')return ent(x).split('\n').map(s=>s.trim()).filter(Boolean);if(Array.isArray(x))return x.flatMap(schritte);if(x.itemListElement)return schritte(x.itemListElement);const t=x.text||x.description||x.name;return t?schritte(String(t)):[]};
export const titel=n=>{n=eins(n).replace(/\s*[|–—]\s*[^|–—]*$/,m=>/rezept|\.de|\.com|küche|lecker|kochen/i.test(m)?'':m).replace(/^rezept(?:\s+für|:)\s+/i,'');const k0=n.match(/^([^:]+):\s.*?([A-ZÄÖÜ][\wäöüß]+)-Rezept/);if(k0&&!/^(?:Original|Lieblings|Familien|Grund|Blitz|Oma|Video)/.test(k0[2])&&!/\s[A-ZÄÖÜ]/.test(k0[1])&&/\s/.test(k0[1]))return k0[2].replace(/(suppe|torte|soße|pfanne|quiche|pizza|lasagne|bowle)n$/i,'$1');const k=n.search(/:\s|\s[-–]\s/);if(k>4&&/rezept|einfach|schnell|lecker|selber|so geht|gelingt|gesund/i.test(n.slice(k)))n=n.slice(0,k);return n.replace(/^.{0,30}\brezept für\s+(?:(?:die|den|das|einen|eine|ein)\s+)?(?:(?:beste|perfekte|leckere|einfache|schnelle)[nrs]?\s+)?/i,'').replace(/[\s-]+rezept(?:e)?$/i,'').trim().slice(0,80)};
export const zut=s=>eins(s).replace(/^[\s•*▪◦‣–-]+/,'').replace(/\((n|en|e|r|s|er|er\/n)\)/g,(_,x)=>parseFloat(eins(s).replace(',','.'))>1?x.replace(/\/.*/,''):'').replace(/^(\d+)\.0+(?=\s)/,'$1').replace(/^(\d+)\.(\d+)/,'$1,$2').replace(/\s+,/g,',').trim();
function ausDaten(R){const z=[].concat(R.recipeIngredient||R.ingredients||[]).flatMap(x=>typeof x==='string'?ent(x).split('\n'):[x?.name||'']).map(zut).filter(x=>x&&x.length<200),s=schritte(R.recipeInstructions).map(x=>x.replace(/^(?:schritt\s*)?\d+\s*[.):]\s*/i,'').replace(/\s+/g,' ').trim()).filter(x=>x.length>3&&!/^schritt \d+$/i.test(x));
 const y=[].concat(R.recipeYield??'').map(String).map(t=>t.match(/\d+/)?.[0]).find(Boolean),alles=[R.name,R.keywords,R.recipeCategory].flat().join(' '),b=/\bbaby|beikost|breifrei|\bblw\b/i.test(alles),mo=[R.name,R.description].join(' ').match(/ab\s+(?:dem\s+)?(\d{1,2})\.?\s*(?:lebens)?monat(en)?/i);
 return{n:titel(R.name||R.headline),z,s,t:min(R.totalTime)||min(R.prepTime)+min(R.cookTime),p:Math.min(30,+y||0),w:b?'b':'',ab:b&&mo?Math.min(36,+mo[1]+(mo[2]?1:0)):0,note:''}}

/* ---------- Seiten ohne solche Daten: Zutatenliste und Zubereitung im Text suchen ---------- */
const HZ=/zutaten|das brauchst|du brauchst|ihr braucht|brauchen sie|benötig/i,HS=/zubereitung|anleitung|so geht|so wird|schritt|und so/i,ZAHL=/^\s*(?:ca\.?\s*|etwa\s+)?(?:\d|[½¼¾⅓⅔])/;
export function ausText(doc){for(const e of doc.querySelectorAll('script,style,noscript,nav,header,footer,aside,form,button,svg,figure,iframe,template'))e.remove();
 const mz=[...doc.querySelectorAll('[itemprop=recipeIngredient],[itemprop=ingredients],.wprm-recipe-ingredient,.tasty-recipes-ingredients li,.mv-create-ingredients li')].map(e=>zut(e.textContent)).filter(Boolean),ms=[...doc.querySelectorAll('[itemprop=recipeInstructions],.wprm-recipe-instruction-text,.tasty-recipes-instructions li,.mv-create-instructions li')].flatMap(e=>{const l=[...e.querySelectorAll('li,p')];return(l.length?l:[e]).map(x=>eins(x.innerHTML))}).filter(x=>x.length>3);
 const n=titel(doc.querySelector('h1')?.textContent||doc.querySelector('meta[property="og:title"]')?.content||doc.title||'');if(mz.length>1)return{n,z:[...new Set(mz)],s:[...new Set(ms)],t:0,p:0,w:'',ab:0,note:''};
 const L=[...doc.querySelectorAll('h1,h2,h3,h4,h5,h6,p,li,tr')].filter(e=>!e.querySelector('li,p,tr')).map(e=>({h:/^H/.test(e.tagName),l:e.tagName==='LI'||e.tagName==='TR',t:e.tagName==='TR'?[...e.cells].map(c=>eins(c.textContent)).join(' '):eins(e.innerHTML)})).filter(x=>x.t);
 let a=-1;for(let i=0;i<L.length;i++)if(HZ.test(L[i].t)&&(L[i].h||L[i].t.length<140)){const f=L.slice(i+1,i+14);if(f.filter(x=>x.l&&x.t.length<110).length>=3&&f.some(x=>ZAHL.test(x.t))){a=i;break}}if(a<0)return null;
 const z=[],s=[];let i=a+1,p=L[a].t.match(/(\d{1,2})(?:\s*(?:-|–|bis)\s*\d+)?\s*(?:portion|person)/i)?.[1]||0;for(;i<L.length;i++){const x=L[i];p||=x.t.match(/(\d{1,2})\s*(?:portionen|personen)/i)?.[1]||0;if(z.length>1&&(x.h&&!HZ.test(x.t)&&(HS.test(x.t)||x.t.length>45)||!x.l&&HS.test(x.t)))break;if(x.l&&x.t.length<110)z.push(zut(x.t));else if(z.length>2&&x.h&&!L.slice(i+1,i+4).some(y=>y.l&&ZAHL.test(y.t)))break}
 let da=false;for(;i<L.length&&s.length<30;i++){const x=L[i];if(x.h&&HS.test(x.t)){da=true;continue}if(!da&&HS.test(x.t)&&x.t.length<90){da=true;continue}if(!da)continue;if(x.h&&s.length>1)break;if(x.h)continue;if(/^(?:foto|bild|quelle|tipp|lesen sie|auch interessant|weiterlesen|©)/i.test(x.t))continue;if(x.t.length>12)s.push(x.t.replace(/^(?:schritt\s*)?\d+\s*[.):]\s*/i,''))}
 return z.length>1?{n,z:[...new Set(z)],s,t:0,p:Math.min(30,+p||0),w:/\bbaby|beikost/i.test(n)?'b':'',ab:0,note:''}:null}
export function auswerten(html){const doc=new DOMParser().parseFromString(html,'text/html');for(const e of doc.querySelectorAll('script[type*="ld+json"]')){const R=finde(lies(e.textContent));if(R){const r=ausDaten(R);if(r.z.length>1||r.s.length>1)return r}}return ausText(doc)}

// Lange Absätze in Häppchen zum Abhaken teilen, immer an Satzenden
const KURZ=/(?:^|[\s(])(?:ca|min|std|ggf|evtl|bzw|inkl|mind|max|z\.\s?B|B|EL|TL|Pck|Nr|\d+)\.$/i;
export const teile=s=>{
  if(s.length<=220)return[s];
  const o=[];let l='',a=0;const re=/[.!?]\s+(?=[A-ZÄÖÜ])/g;const satz=[];
  for(let m;(m=re.exec(s));){const x=s.slice(a,m.index+1);if(KURZ.test(x))continue;satz.push(x);a=m.index+m[0].length}
  satz.push(s.slice(a));
  for(const x of satz){if(l&&(l+' '+x).length>170){o.push(l);l=x}else l=l?l+' '+x:x}
  if(l)o.push(l);return o};

/* ---------- Holen ---------- */
let lauf=0;
export const halt=()=>{lauf++};
export async function hole(link){const u=sauber(link),h=zu(u),nr=++lauf;if(!u)return{f:'Das ist kein Link, den die App öffnen kann.'};if(h)return{u,nie:1,f:`${h} lässt sich nicht auslesen. Öffne den Beitrag, kopiere die Beschreibung und füge sie hier ein.`};if(navigator.onLine===false)return{u,f:'Du bist gerade offline. Der Link ist unten eingetragen, probier es später noch einmal.'};
 const c=new AbortController(),t=setTimeout(()=>c.abort(),30000);try{const a=await fetch(DIENST+u,{headers:{'X-Return-Format':'html'},credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal});if(nr!==lauf)return{weg:1};if(a.status===429)return{u,f:'Der Lesedienst ist gerade überlastet. Versuch es in einer Minute noch einmal.'};if(!a.ok)return{u,f:`${seite(u)} lässt sich gerade nicht lesen.`};
  const x=await a.text();if(nr!==lauf)return{weg:1};const r=auswerten(x.slice(0,6e6));if(!r||r.z.length<2&&r.s.length<2)return{u,f:`Auf ${seite(u)} hat die App kein Rezept gefunden. Manche Seiten sperren das Auslesen.`};r.z=r.z.slice(0,60);r.s=r.s.flatMap(teile).slice(0,40).map(s=>s.slice(0,1200));r.url=u;return{u,r}}
 catch{return nr!==lauf?{weg:1}:{u,f:c.signal.aborted?'Das dauert zu lange. Versuch es später noch einmal.':'Der Lesedienst ist nicht erreichbar.'}}finally{clearTimeout(t)}}
