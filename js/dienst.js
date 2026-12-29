// Dienstwünsche: ein Monat als Liste, daneben Wunsch, Kann nicht oder Urlaub. Zusammenhängende Tage werden zu einem Block.
import {$,esc,D,today,plus,mon,monday,week,holi,pl,icon} from './util.js';
import {S,all,put,patch} from './store.js';
import {me,members,named,land,entries} from './views.js';
import {fs} from './flows.js';
import {show,hd,sheet} from './forms.js';
export const ART={j:['Wunsch','#1a7a5c','#dcf3ea'],n:['Kann nicht','#b3123c','#fde1e8'],u:['Urlaub','#1d5fa8','#dcebfa']};
const WT=['So','Mo','Di','Mi','Do','Fr','Sa'],MO=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const WEISE=[['t','Tag'],['f','Fr bis So'],['w','Woche'],['v','Von bis']];
// Voreingestellt ist der nächste Monat: Wünsche gibt man vorher ab
const Z={m:'',p:'',w:'j',a:'t',ab:''};
const wt=d=>WT[D(d).getDay()],tg=d=>+d.slice(8),kurz=d=>`${wt(d)} ${tg(d)}.`,name=m=>`${MO[+m.slice(5)-1]} ${m.slice(0,4)}`;
const tage=m=>{const o=[];for(let d=m+'-01';d.startsWith(m);d=plus(d,1))o.push(d);return o};
const von=(a,b)=>{const o=[];for(let d=a;d<=b;d=plus(d,1))o.push(d);return o};
const hash=s=>{let h=7;for(const c of s)h=(h*31+c.codePointAt(0))>>>0;return h.toString(36)};
const wer=()=>{const m=members();return Z.p&&m.includes(Z.p)?Z.p:me()};
const karte=p=>Object.fromEntries(all('dienst').filter(x=>x.p===p&&ART[x.w]).map(x=>[x.d,x]));
const merk=(m,p)=>all('dienst').find(x=>x.w==='t'&&x.p===p&&x.d===m+'-01');

/* ---------- Eintragen ---------- */
function setze(L,w,b,p){const K=karte(p),alt=L.map(d=>[d,K[d]?{...K[d]}:null]);
 for(const d of L){const e=K[d];if(!w){if(e)put('dienst',e.id,null)}else if(e)(e.w!==w||(e.b||'')!==b)&&patch('dienst',e.id,{w,b});else put('dienst',`${d}-${hash(p)}`,{d,p,w,b})}
 return()=>{for(const[d,e]of alt){const j=karte(p)[d];if(e)put('dienst',e.id,e);else if(j)put('dienst',j.id,null)}}}
// Alle Tage, die mit diesem zusammen einen Block bilden
function block(d,K){const b=K[d]?.b;if(!b)return[d];let a=d,z=d;while(K[plus(a,-1)]?.b===b)a=plus(a,-1);while(K[plus(z,1)]?.b===b)z=plus(z,1);return von(a,z)}
export function tippe(d){const p=wer(),K=karte(p),w=Z.w==='x'?'':Z.w,mo=monday(d);let L;
 if(Z.a==='v'){if(!Z.ab){Z.ab=d;seite();return}const[a,z]=[Z.ab,d].sort();Z.ab='';L=von(a,z).slice(0,92);seite()}
 else L=Z.a==='f'?von(plus(mo,4),plus(mo,6)):Z.a==='w'?von(mo,plus(mo,6)):block(d,K);
 const weg=!w||Z.a!=='v'&&L.every(x=>K[x]?.w===w&&K[x].b===K[L[0]].b),fremd=new Set(L.filter(x=>K[x]).map(x=>K[x].b||x)).size>1;
 const b=weg||L.length<2?'':Z.a==='t'?K[d].b:`${L[0]}_${L.length}`,u=setze(L,weg?'':w,b,p);return fremd||weg&&L.length>1&&L.some(x=>K[x])?u:null}
export const stift=w=>{Z.w=w;seite()};
export const weise=a=>{Z.a=a;Z.ab='';seite()};
export const monat=n=>{Z.m=mon(Z.m+'-01',+n).slice(0,7);seite()};
export const person=p=>{Z.p=p;Z.ab='';seite()};
export function leeren(){const p=wer(),L=tage(Z.m),K=karte(p),t=merk(Z.m,p),u=setze(L,'','',p);if(t)put('dienst',t.id,null);return L.some(d=>K[d])||t?()=>{u();if(t)put('dienst',t.id,t)}:null}
const notiz=v=>{const p=wer(),t=merk(Z.m,p);v=v.trim();if(!v){if(t)put('dienst',t.id,null)}else if(t){if(t.t!==v)patch('dienst',t.id,{t:v})}else put('dienst',`${Z.m}-t-${hash(p)}`,{d:Z.m+'-01',p,w:'t',b:'',t:v})};

/* ---------- Auswerten ---------- */
// Der Monat in Stücken: einzelne Tage und Blöcke
function stuecke(m,K){const o=[];for(const d of tage(m)){const e=K[d],l=o.at(-1);if(e?.b&&l&&l.e?.b===e.b&&l.e.w===e.w)l.L.push(d);else o.push({L:[d],e})}return o}
// Für Text und Zählung zählt nur, was nebeneinander liegt, nicht wie es eingetragen wurde
function laeufe(m,K,w){const o=[];for(const d of tage(m))if(K[d]?.w===w){const l=o.at(-1);if(l&&plus(l[1],1)===d)l[1]=d;else o.push([d,d])}return o}
const spanne=([a,b])=>a===b?kurz(a):`${kurz(a)} bis ${kurz(b)}`;
const zahl=(m,K)=>Object.keys(ART).map(w=>[w,tage(m).filter(d=>K[d]?.w===w).length]).filter(x=>x[1]);
const summe=(m,K)=>zahl(m,K).map(([w,n])=>`${ART[w][0]}: ${pl(n,'Tag','Tage')}`).join(', ');
const vonWem=()=>named()?wer():'';
export function text(){const m=Z.m,p=wer(),K=karte(p),t=merk(m,p)?.t,L=Object.keys(ART).map(w=>[ART[w][0],laeufe(m,K,w)]).filter(x=>x[1].length);
 return`Dienstwünsche ${name(m)}${vonWem()?`, ${vonWem()}`:''}\n${L.length?L.map(([n,l])=>`\n${n}:\n${l.map(x=>`- ${spanne(x)}`).join('\n')}`).join('\n'):'\nKeine Einträge'}${t?`\n\nAnmerkung: ${t}`:''}`}
export function stand(){const m=mon(today().slice(0,8)+'01',1).slice(0,7),n=zahl(m,karte(me())).reduce((a,x)=>a+x[1],0);return[n?`${MO[+m.slice(5)-1]}: ${pl(n,'Tag','Tage')} eingetragen`:`${MO[+m.slice(5)-1]} ist noch leer`]}

/* ---------- Seite ---------- */
export function oeffne(){if(!Z.m)Z.m=mon(today().slice(0,8)+'01',1).slice(0,7);Z.ab='';seite(true)}
export function seite(neu){const m=Z.m||(Z.m=mon(today().slice(0,8)+'01',1).slice(0,7)),p=wer(),K=karte(p),T=today(),l=land(),y=!neu&&$('fs').open&&document.querySelector('#fsb [data-plan=dienst]')?$('fs').scrollTop:0,J=+T.slice(0,4),jahre=[...new Set([J-1,J,J+1,J+2,+m.slice(0,4)])].sort(),M=members();
 const vor={};for(const e of entries())if(e.date?.startsWith(m)&&(e.k==='f'||e.cat==='termin'||e.cat==='wir'||e.time||e.cat==='kind'&&+e.step>=1))(vor[e.date]??=[]).push(e.title);
 const tag=(d,im)=>{const e=K[d],h=holi(d,l),v=vor[d],g=D(d).getDay();return`<button type="button" class="dz${g===0||g===6||h?' we':''}${g===1?' mo':''}${d===T?' heut':''}${Z.ab===d?' ab':''}" data-a="dw" data-id="${d}" aria-label="${kurz(d)} ${MO[+m.slice(5)-1]}${h?', '+h:''}: ${e?ART[e.w][0]:'nichts eingetragen'}"><b>${tg(d)}</b><span class="dt">${WT[g]}</span><span class="di">${h?`<em>${h}</em>`:''}${v?`<small>${esc(v[0])}${v.length>1?` und ${v.length-1} mehr`:''}</small>`:!h&&g===1?`<small>KW ${+week(d).slice(6)}</small>`:''}</span>${im?'':`<span class="dw${e?' w-'+e.w:''}">${e?ART[e.w][0]:Z.ab===d?'Beginn':''}</span>`}</button>`};
 const liste=stuecke(m,K).map(({L,e})=>L.length<2?`<li${e?` class="w-${e.w}"`:''}>${tag(L[0])}</li>`:`<li class="dbl w-${e.w}"><div>${L.map(d=>tag(d,1)).join('')}</div><button type="button" class="dw w-${e.w}" data-a="dw" data-id="${L[0]}" tabindex="-1" aria-hidden="true"><span>${ART[e.w][0]}<small>${L.length} Tage</small></span></button></li>`).join('');
 fs(`<div class="hd"><h2>Dienstwünsche</h2><button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button></div><div data-plan="dienst"></div>${M.length>1&&named()&&all('dienst').some(x=>x.p!==me())||Z.p&&Z.p!==me()?`<div class="seg" role="group" aria-label="Von wem" style="margin:6px 0 10px">${M.slice(0,3).map(n=>`<button type="button" class="${n===p?'on':''}" aria-pressed="${n===p}" data-a="dwp" data-id="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
 <div class="wtop dtop"><div class="dmon"><button type="button" class="ib" data-a="dwmon" data-id="-1" aria-label="Vorheriger Monat">${icon('left')}</button><select id="dw_m" aria-label="Monat">${MO.map((n,i)=>`<option value="${i+1}"${i+1===+m.slice(5)?' selected':''}>${n}</option>`).join('')}</select><select id="dw_j" aria-label="Jahr">${jahre.map(j=>`<option${j===+m.slice(0,4)?' selected':''}>${j}</option>`).join('')}</select><button type="button" class="ib" data-a="dwmon" data-id="1" aria-label="Nächster Monat">${icon('right')}</button></div>
 <div class="dst" role="group" aria-label="Was eintragen">${[...Object.entries(ART).map(([k,a])=>[k,a[0]]),['x','Löschen']].map(([k,n])=>`<button type="button" class="w-${k}${Z.w===k?' on':''}" aria-pressed="${Z.w===k}" data-a="dwst" data-id="${k}">${n}</button>`).join('')}</div>
 <div class="seg" role="group" aria-label="Wie viele Tage auf einmal">${WEISE.map(([k,n])=>`<button type="button" class="${Z.a===k?'on':''}" aria-pressed="${Z.a===k}" data-a="dwart" data-id="${k}">${n}</button>`).join('')}</div>${Z.a==='v'?`<p class="soft dhin" role="status">${Z.ab?`Ab ${kurz(Z.ab)} Jetzt den letzten Tag antippen.`:'Tippe den ersten Tag an.'}</p>`:''}</div>
 <ul class="dli">${liste}</ul>
 <p style="margin:14px 0 0"><b>${summe(m,K)||'Noch nichts eingetragen'}</b></p>${summe(m,K)?'':'<p class="soft">Oben auswählen, was du eintragen willst, dann die Tage antippen. Noch einmal tippen löscht es wieder.</p>'}
 <label>Anmerkung<textarea id="dw_t" data-nz="1" maxlength="300" rows="2" placeholder="Zum Beispiel: höchstens vier Dienste">${esc(merk(m,p)?.t||'')}</textarea></label>
 <div class="bar"><button type="button" class="btn go" data-a="dwaus">Exportieren</button>${summe(m,K)||merk(m,p)?'<button type="button" class="btn" data-a="dwleer">Monat leeren</button>':''}</div><p class="soft">Die kleinen Zeilen unter den Tagen sind Termine aus deiner App. Sie werden nicht mit exportiert.</p>`);
 $('fs').scrollTop=y;const ch=()=>{Z.m=`${$('dw_j').value}-${String($('dw_m').value).padStart(2,'0')}`;seite()};$('dw_m').onchange=$('dw_j').onchange=ch;$('dw_t').onchange=e=>notiz(e.target.value)}

/* ---------- Export: eine Seite A4 ---------- */
export async function blatt(){const m=Z.m,p=wer(),K=karte(p),l=land(),t=merk(m,p)?.t||'',k=1.6,B=1240,H=1754,c=document.createElement('canvas');c.width=B*k;c.height=H*k;const x=c.getContext('2d');x.scale(k,k);
 await Promise.race([Promise.all(['800 60px Gabarito','400 24px Figtree','700 24px Figtree'].map(s=>document.fonts.load(s))),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
 const GA='Gabarito,sans-serif',FI='Figtree,sans-serif',R=80,RH=41,X2=700,INK='#2a1233',SOFT='#6d5a76';
 const T=(s,X,y,f,col=INK,al='left')=>{x.font=f;x.fillStyle=col;x.textAlign=al;x.fillText(s,X,y)},rund=(X,y,w,h,r)=>{x.beginPath();x.moveTo(X+r,y);x.arcTo(X+w,y,X+w,y+h,r);x.arcTo(X+w,y+h,X,y+h,r);x.arcTo(X,y+h,X,y,r);x.arcTo(X,y,X+w,y,r)};
 const passt=(s,w)=>{if(x.measureText(s).width<=w)return s;while(s&&x.measureText(s+'…').width>w)s=s.slice(0,-1);return s.trim()+'…'};
 x.fillStyle='#fff';x.fillRect(0,0,B,H);T('Dienstwünsche',R,120,`800 60px ${GA}`);T(name(m),B-R,120,`800 44px ${GA}`,INK,'right');
 x.font=`700 28px ${FI}`;if(vonWem())T(passt(vonWem(),500),R,166,`700 28px ${FI}`);T(summe(m,K)||'Keine Einträge',B-R,166,`400 24px ${FI}`,SOFT,'right');
 let y=200;for(const{L,e}of stuecke(m,K)){const y0=y;for(const d of L){const g=D(d).getDay(),h=holi(d,l),we=g===0||g===6||h;if(e){x.fillStyle=ART[e.w][2];x.fillRect(R,y,B-2*R,RH)}else if(we){x.fillStyle='#f5f0f7';x.fillRect(R,y,B-2*R,RH)}
   x.fillStyle=g===1?'#8d7a97':'#ddd2e1';x.fillRect(R,y,B-2*R,g===1&&tg(d)>1?2:1);T(String(tg(d)),R+58,y+29,`700 25px ${FI}`,we?'#b3123c':INK,'right');T(wt(d),R+80,y+29,`${we?700:400} 25px ${FI}`,we?'#b3123c':INK);x.font=`400 21px ${FI}`;
   if(h)T(passt(h,X2-R-150),R+140,y+28,`400 21px ${FI}`,'#b3123c');else if(g===1)T(`KW ${+week(d).slice(6)}`,R+140,y+28,`400 19px ${FI}`,SOFT);y+=RH}
  if(e){const h=y-y0,n=L.length;x.fillStyle=ART[e.w][1];rund(X2,y0+3,B-R-X2-6,h-6,10);x.fill();if(n>1){x.strokeStyle=ART[e.w][1];x.lineWidth=3;rund(R+1.5,y0+1.5,B-2*R-3,h-3,12);x.stroke()}
   T(ART[e.w][0]+(n>1?`, ${spanne([L[0],L.at(-1)])}`:''),(X2+B-R)/2,y0+h/2+9,`700 25px ${FI}`,'#fff','center')}}
 x.fillStyle='#8d7a97';x.fillRect(R,y,B-2*R,2);y+=44;
 if(t){x.font=`400 24px ${FI}`;let z='Anmerkung:',n=0;for(const w of t.split(/\s+/)){if(x.measureText(z+' '+w).width>B-2*R){T(z,R,y,`400 24px ${FI}`);y+=32;z=w;if(++n>3)break}else z+=' '+w}if(n<=3)T(passt(z,B-2*R),R,y,`400 24px ${FI}`)}
 T(`Stand ${D(today()).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'})}`,B-R,H-46,`400 20px ${FI}`,SOFT,'right');return c}
const blob=(c,t,q)=>new Promise((r,n)=>c.toBlob(b=>b?r(b):n(new Error('kein Bild')),t,q));
// Ein PDF mit genau einer Seite: das Blatt als Bild, ohne fremde Bibliothek
export async function pdf(c){const j=new Uint8Array(await(await blob(c,'image/jpeg',.92)).arrayBuffer()),E=new TextEncoder(),P=[],off=[];let n=0;const add=b=>{b=typeof b==='string'?E.encode(b):b;P.push(b);n+=b.length},obj=(i,s)=>{off[i]=n;add(`${i} 0 obj\n${s}\nendobj\n`)},inh='q 595.28 0 0 841.89 0 0 cm /B Do Q';
 add('%PDF-1.4\n');obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,'<</Type/Pages/Kids[3 0 R]/Count 1>>');obj(3,'<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</B 4 0 R>>>>/Contents 5 0 R>>');
 off[4]=n;add(`4 0 obj\n<</Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`);add(j);add('\nendstream\nendobj\n');obj(5,`<</Length ${inh.length}>>\nstream\n${inh}\nendstream`);
 const x=n;add(`xref\n0 6\n0000000000 65535 f \n${off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n${x}\n%%EOF\n`);return new Blob(P,{type:'application/pdf'})}
let D2={},url='';
// Bild und PDF liegen fertig da, bevor man tippt. Sonst lässt das iPhone das Teilen nicht zu
export async function ausgabe(){const X=(a,l,c='',d=' disabled')=>`<button type="button" class="btn ${c}" data-a="${a}"${d}>${l}</button>`;D2={};
 show('dienstaus','',`${hd('Exportieren')}<div class="glb" id="gl_b"></div><div class="bar">${X('dwpdf','Als PDF','go')}${X('dwbild','Als Bild','dk')}${X('dwtext','Als Text','','')}</div><p class="soft">PDF passt auf eine Seite A4, gut für E-Mail und zum Drucken.</p>`);
 try{const c=await blatt(),n=`Dienstwuensche ${name(Z.m).replace('ä','ae')}${vonWem()?' '+vonWem().replace(/[^\p{L}\d -]/gu,''):''}`,b=await blob(c,'image/png'),d=await pdf(c);if(sheet?.kind!=='dienstaus'||!$('gl_b'))return;
  D2={bild:new File([b],n+'.png',{type:'image/png'}),pdf:new File([d],n+'.pdf',{type:'application/pdf'})};if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);const i=new Image();i.alt=text();i.src=url;$('gl_b').replaceChildren(i);document.querySelectorAll('#fm [data-a=dwpdf],#fm [data-a=dwbild]').forEach(e=>e.disabled=false)}
 catch{if($('gl_b'))$('gl_b').innerHTML='<p class="soft">Bild und PDF klappen auf diesem Gerät nicht. Als Text geht es.</p>'}}
export async function teile(k,toast){const f=D2[k];if(!f)return;try{if(navigator.canShare?.({files:[f]})){await navigator.share({files:[f]});return}}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a'),u=URL.createObjectURL(f);a.href=u;a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);toast('Gespeichert')}
export const kachelDienst=()=>`<span class="wpic" style="background:#dcebfa"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="166" rx="80" ry="7" fill="#000" opacity=".1"/><rect x="58" y="30" width="124" height="132" rx="14" fill="#fff"/><path d="M58 60V44a14 14 0 0 1 14-14h96a14 14 0 0 1 14 14v16z" fill="#2f6fb8"/><path d="M84 20v20M156 20v20" stroke="#2a1233" stroke-width="7" stroke-linecap="round"/><g fill="#d9cfe0"><rect x="70" y="72" width="26" height="8" rx="4"/><rect x="70" y="90" width="26" height="8" rx="4"/><rect x="70" y="108" width="26" height="8" rx="4"/><rect x="70" y="126" width="26" height="8" rx="4"/><rect x="70" y="144" width="26" height="8" rx="4"/></g><rect x="106" y="69" width="64" height="14" rx="6" fill="#3bb58c"/><rect x="106" y="87" width="64" height="32" rx="8" fill="#ff7d9c"/><rect x="106" y="123" width="64" height="32" rx="8" fill="#6aaeea"/><path d="M112 76l4 4 7-8" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M203 40a19 19 0 1 0 14 31 16 16 0 0 1-14-31z" fill="#ffcb3d"/><circle cx="32" cy="66" r="13" fill="#ffcb3d"/><path d="M32 44v-6M32 94v-6M10 66H4M60 66h-6M16 50l-4-4M52 86l-4-4M16 82l-4 4M52 46l-4 4" stroke="#ffcb3d" stroke-width="4" stroke-linecap="round"/></svg></span>`;
