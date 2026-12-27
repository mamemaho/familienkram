// Kleine Helfer: Text, Datum, Feiertage, Symbole
export const $=i=>document.getElementById(i);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const svg=(p,c='')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>`;
export const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

export const D=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
export const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
export const now=()=>new Date(Date.now()+(globalThis.__shift||0));
export const today=()=>iso(now());
export const plus=(s,n)=>{const d=D(s);d.setDate(d.getDate()+n);return iso(d)};
export const mon=(s,n)=>{const d=D(s),t=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+Math.trunc(n));d.setDate(Math.min(t,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()));const r=n-Math.trunc(n);if(r)d.setDate(d.getDate()+Math.round(r*30));return iso(d)};
export const diff=(a,b)=>Math.round((D(a)-D(b))/864e5);
export const isD=s=>/^\d{4}-\d\d-\d\d$/.test(s||'')&&iso(D(s))===s;
export const fmt=(s,o={weekday:'short',day:'numeric',month:'short'})=>D(s).toLocaleDateString('de-DE',D(s).getFullYear()!==now().getFullYear()&&!o.year?{...o,year:'numeric'}:o);
// Ohne Jahreszahl, solange der Tag im nächsten oder letzten Jahr eindeutig ist
export const nah=(s,o)=>Math.abs(diff(s,today()))<330?D(s).toLocaleDateString('de-DE',o):fmt(s,o);
export const dm={day:'numeric',month:'short'}, long={weekday:'long',day:'numeric',month:'long'};
export const rel=s=>{const n=diff(s,today());return n===0?'Heute':n===1?'Morgen':n===2?'Übermorgen':n===-1?'Seit gestern fällig':n<0?`Seit ${-n} Tagen fällig`:n<7?D(s).toLocaleDateString('de-DE',{weekday:'long'}):fmt(s)};
export const eur=n=>Number(n||0).toLocaleString('de-DE',{style:'currency',currency:'EUR'});
export const eur0=n=>Number(n||0).toLocaleString('de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0});
export const num=s=>{s=String(s??'').trim();if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');return Math.max(0,parseFloat(s)||0)};
export const monday=s=>plus(s,-((D(s).getDay()+6)%7));
export const week=s=>{const d=D(monday(s));d.setDate(d.getDate()+3);const y=d.getFullYear(),j=new Date(y,0,4);return`${y}-W${String(1+Math.round((d-D(monday(iso(j))))/6048e5)).padStart(2,'0')}`};
export const months=(b,t)=>{let m=(+t.slice(0,4)-+b.slice(0,4))*12+(+t.slice(5,7)-+b.slice(5,7));if(mon(b,m)>t)m--;return m};
export const pl=(n,a,b)=>`${n} ${n===1?a:b}`;
export const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a[a.length-1];

export const easter=y=>{const a=y%19,b=y/100|0,c=y%100,d=b>>2,e=b%4,g=(8*b+13)/25|0,h=(19*a+b-d-g+15)%30,i=c>>2,k=c%4,l=(32+2*e+2*i-h-k)%7,m=(a+11*h+22*l)/451|0,q=h+l-7*m+114;return iso(new Date(y,(q/31|0)-1,q%31+1))};
export const LAND={BW:'Baden-Württemberg',BY:'Bayern',BE:'Berlin',BB:'Brandenburg',HB:'Bremen',HH:'Hamburg',HE:'Hessen',MV:'Mecklenburg-Vorpommern',NI:'Niedersachsen',NW:'Nordrhein-Westfalen',RP:'Rheinland-Pfalz',SL:'Saarland',SN:'Sachsen',ST:'Sachsen-Anhalt',SH:'Schleswig-Holstein',TH:'Thüringen'};
const hc={};
export function holidays(y,l='NW'){const k=y+l;if(hc[k])return hc[k];const e=easter(y),r={},a=(d,n,s)=>{if(!s||s.split(' ').includes(l))r[d]=n};
 a(y+'-01-01','Neujahr');a(y+'-01-06','Heilige Drei Könige','BW BY ST');a(y+'-03-08','Frauentag','BE MV');a(plus(e,-2),'Karfreitag');if(l==='BB')a(e,'Ostersonntag');a(plus(e,1),'Ostermontag');a(y+'-05-01','Tag der Arbeit');a(plus(e,39),'Christi Himmelfahrt');if(l==='BB')a(plus(e,49),'Pfingstsonntag');a(plus(e,50),'Pfingstmontag');a(plus(e,60),'Fronleichnam','BW BY HE NW RP SL');a(y+'-08-15','Mariä Himmelfahrt','SL');a(y+'-09-20','Weltkindertag','TH');a(y+'-10-03','Tag der Deutschen Einheit');a(y+'-10-31','Reformationstag','BB HB HH MV NI SN ST SH TH');a(y+'-11-01','Allerheiligen','BW BY NW RP SL');
 if(l==='SN'){const d=new Date(y,10,22);while(d.getDay()!==3)d.setDate(d.getDate()-1);a(iso(d),'Buß- und Bettag')}
 a(y+'-12-25','1. Weihnachtstag');a(y+'-12-26','2. Weihnachtstag');return hc[k]=r}
export const holi=(d,l)=>holidays(+d.slice(0,4),l)[d]||'';
export const lastSun=(y,m)=>{const d=new Date(y,m+1,0);d.setDate(d.getDate()-d.getDay());return iso(d)};
// Mitte des Monats, ungefähr für die Mitte Deutschlands
export const SUN=[[8.4,16.8],[7.7,17.7],[6.7,18.6],[6.6,20.4],[5.7,21.2],[5.2,21.8],[5.5,21.7],[6.3,20.9],[7.1,19.7],[7.9,18.5],[7.8,16.8],[8.5,16.4]];

export const I={
 star:'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1.100 5.900L12 16.900l-5.300 2.800 1.100-5.900L3.500 9.700l5.900-.8z',cal:'M5 6h14v14H5zM5 10h14M9 3v5M15 3v5',check:'M5 13l4 4L19 7',plus:'M12 5v14M5 12h14',x:'M6 6l12 12M18 6L6 18',cog:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
 cart:'M3 4h3l2 11h10l3-8H7M9 20h.01M17 20h.01',gift:'M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-5 0-5-4-3-4s3 4 3 4zM12 7c5 0 5-4 3-4s-3 4-3 4z',
 home:'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',plan:'M5 6h14v14H5zM5 10h14M9 3v5M15 3v5M9 15l2 2 4-4',baby:'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM5 21c0-5 3-7 7-7s7 2 7 7',tools:'M3.500 10h17v9.500h-17zM9 10V7.500A1.500 1.500 0 0 1 10.500 6h3A1.500 1.500 0 0 1 15 7.500V10M3.500 14.500h6.500M14 14.500h6.500M10 12.700h4v3.600h-4z',duo:'M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM16 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM2.500 20c0-4 2-6 5.500-6 1.600 0 3 .5 4 1.500 1-1 2.400-1.500 4-1.500 3.500 0 5.500 2 5.500 6',
 cam:'M4 8h4l2-3h4l2 3h4v11H4zM12 10.500a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',heart:'M12 20s-8-5-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20z',qr:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 18v2',share:'M12 3v12M8 7l4-4 4 4M5 12v8h14v-8',
 phone:'M6 3h4l1.500 5-2.500 1.500a11 11 0 0 0 5.500 5.500L16 12.500 21 14v4c0 1.500-1 2.500-2.500 2.500C10 20.500 3.500 14 3.500 5.500 3.500 4 4.500 3 6 3z',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',dice:'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01',pot:'M4 10h16v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM2 10h20M9 6c0-1 1-1 1-3M14 6c0-1 1-1 1-3',
 bulb:'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.500 10.900c.6.5 1 1.100 1 2.100h5c0-1 .4-1.600 1-2.100A6 6 0 0 0 12 3z',hat:'M3 17h18M6 17V9c0-2 12-2 12 0v8M6 13h12',talk:'M4 5h16v11H11l-4 4v-4H4z',tree:'M12 3l5 6h-3l4 5h-4l4 5H6l4-5H6l4-5H7zM12 19v3',sos:'M12 3l9 16H3zM12 10v4M12 17h.01',ask:'M9 9a3 3 0 1 1 4.500 2.600c-1 .6-1.500 1.200-1.500 2.400M12 18h.01',temp:'M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v7',doc:'M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6',clock:'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',pin:'M12 21s-6-6-6-11a6 6 0 0 1 12 0c0 5-6 11-6 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',more:'M5 12h.01M12 12h.01M19 12h.01',pen:'M4 20l1-4L16 5l3 3L8 19z',moon:'M19 14a7.500 7.500 0 0 1-9-9 7.500 7.500 0 1 0 9 9z'
};
export const icon=(k,c)=>svg(I[k]||k,c);
