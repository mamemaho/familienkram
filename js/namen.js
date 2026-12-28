// Hält zusammen, was zusammengehört: Heißt ein Kind anders oder rückt ein Termin, ziehen die Einträge nach, die daraus entstanden sind.
// Läuft nach jeder Änderung und nach jedem Abgleich. Gibt es nichts zu tun, schreibt es nichts.
import {today,isD,mon,diff} from './util.js';
import {S,all,put,patch} from './store.js';
import {PLAN} from './content.js';
import {titel,termin} from './feier.js';
const q=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const wort=n=>new RegExp(`(^|[^\\p{L}\\d])${q(n)}(s|’s|'s)?(?![\\p{L}\\d])`,'gu');
// Ganzes Wort, auch im Genitiv: aus „Mias Mütze“ wird „Milas Mütze“
export const tausch=(t,alt,neu)=>!t||!alt||alt===neu?t:t.replace(wort(alt),(m,v,s)=>v+neu+(s?/[sßxz]$/i.test(neu)?'’':s:''));
const steht=(t,n)=>!!t&&wort(n).test(t);
// Wie alt jemand an dem Geburtstag wird, der dem Tag der Feier am nächsten liegt
const alter=(b,d)=>{const y=+d.slice(0,4)-+b.slice(0,4);return[y-1,y,y+1].filter(n=>n>0).sort((a,c)=>Math.abs(diff(mon(b,a*12),d))-Math.abs(diff(mon(b,c*12),d)))[0]||0};
const min=t=>+t.slice(0,2)*60+ +t.slice(3,5),uhr=m=>{m=((m%1440)+1440)%1440;return`${String(m/60|0).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`};
const base=t=>t.replace(/ \(je nach.*/,'');
let an=false;
export function angleichen(){if(an)return;an=true;try{
 for(const[id,f]of Object.entries(S.feier)){const k=S.kinder[f.kid],w=!k&&S.feste[f.fest],n=k?k.name:w?.name,o={},nu=k?k.fu?.name||0:w?.u||0,bu=k?k.fu?.birth||0:w?.u||0,b=k?k.birth:w&&!w.noyear?w.date:'';
  // Wer die Feier bewusst anders genannt hat (en), behält seinen Namen
  if(n&&f.n!==n&&!f.en&&nu>(f.fu?.n||0)){o.n=n.slice(0,40);for(const x of['einl','note'])if(f[x])o[x]=tausch(f[x],f.n,n)}
  if(b&&isD(b)&&isD(f.d)&&f.a&&bu>Math.max(f.fu?.a||0,f.fu?.d||0)){const a=alter(b,f.d);if(a&&a!==f.a)o.a=a}
  // Der Termin wurde im Kalender der App verschoben: Die Feier zieht mit, die Dauer bleibt
  const t=S.items['fe'+id];if(t&&t.date&&!t.repeat&&isD(f.d)&&t.u>Math.max(f.fu?.d||0,f.fu?.von||0)){if(t.date!==f.d)o.d=t.date;if(t.time!==(f.von||'')){o.von=t.time;if(f.bis)o.bis=t.time&&f.von?uhr(min(f.bis)+min(t.time)-min(f.von)):t.time?f.bis:''}}
  if(Object.keys(o).length){patch('feier',id,o);const g={...S.feier[id],id};if(t){const s=`${titel(g)} feiern`;if(t.title!==s||t.date!==g.d||t.time!==(g.von||''))termin(id)}}
  else if(t&&/^(.+s (\d+\. )?Geburtstag|(\d+\. )?Geburtstag von .+) feiern$/.test(t.title)&&t.title!==`${titel({...f,id})} feiern`)patch('items','fe'+id,{title:`${titel({...f,id})} feiern`})}
 for(const[id,i]of Object.entries(S.items)){if(!i.ref)continue;let m;
  if(m=/^v:kindergeb:(\w+):/.exec(i.ref)){const n=S.kinder[m[1]]?.name,r=/^(\d+\. Geburtstag von )(.+)( planen)$/.exec(i.title);if(n&&r&&r[2]!==n&&!steht(r[2],n))patch('items',id,{title:r[1]+n+r[3]});continue}
  const p=i.ref.lastIndexOf(':'),k=S.kinder[i.ref.slice(0,p)];if(!k?.name)continue;const e=PLAN(k.birth).find(x=>x.k===i.ref.slice(p+1));if(!e)continue;const v=`${base(e.t)} für `;if(!i.title.startsWith(v))continue;
  const r=i.title.slice(v.length);if(r!==k.name&&!steht(r,k.name)&&r.split(' ').length<4&&!/[,&:]|\bund\b/.test(r)&&!all('kinder').some(x=>x.name===r))patch('items',id,{title:v+k.name})}
}finally{an=false}}

/* ---------- Selbst getippte Einträge: nur auf Nachfrage ---------- */
const FREI={items:['title','note'],routine:['n','note'],posten:['n'],pack:['n'],fragen:['t'],einkauf:['t'],bitte:['n'],feier:['note','einl']};
export function eigene(alt,neu){if(!alt||!neu||alt===neu||alt.length<2||/^(baby|kind|sohn|tochter|junge|mädchen)$/i.test(alt)||all('kinder').some(k=>k.name===alt)||(S.conf.main?.members||[]).includes(alt))return[];
 return Object.entries(FREI).flatMap(([c,F])=>all(c).filter(o=>!o.done&&!(c==='fragen'&&o.a)).flatMap(o=>{const p={};for(const f of F)if(steht(o[f],alt))p[f]=tausch(o[f],alt,neu);return Object.keys(p).length?[[c,o.id,p]]:[]}))}
export function aendern(L){const alt=L.map(([c,i])=>[c,i,S[c][i]]);L.forEach(([c,i,p])=>S[c][i]&&patch(c,i,p));return()=>alt.forEach(([c,i,o])=>o&&put(c,i,o))}
// Mama oder Papa heißt anders: Die Feier hat dafür keine Verknüpfung, nur den gleichen Namen
export function person(alt,neu){for(const f of all('feier'))if(!f.kid&&!f.fest&&f.n===alt){patch('feier',f.id,{n:neu,...(f.einl?{einl:tausch(f.einl,alt,neu)}:{})});if(f.d>=today())termin(f.id)}}
