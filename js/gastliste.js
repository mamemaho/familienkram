// Gästeliste zum Verschicken: ein Bild oder ein Text, auf dem man sofort sieht, wer kommt, wer noch offen ist und wer nicht kommt
import {$,esc,today,nah,pl,list} from './util.js';
import {S} from './store.js';
import {named,members} from './views.js';
import {show,hd,sheet} from './forms.js';
import {gaeste,zahl,titel,wannText,ek} from './feier.js';
import {MOTTO} from './feierideen.js';
// Allergien sind Gesundheitsdaten der Gäste und gehen nur mit, wenn man sie ausdrücklich dazunimmt
const Z={m:true,a:false};let datei=null,lauf=0;
const GR=[['ja','Kommt','#1a7a5c','#e6f5ef'],['','Noch offen','#8a5a00','#fff3d1'],['nein','Kommt nicht','#6d5a76','#f3edf5']];
const F=id=>({...S.feier[id],id});
const wer=g=>g.wir&&g.n==='Wir'&&named()?list(members()):g.n;
const nPers=n=>pl(n,'Person','Personen'),stand=()=>`Stand: ${nah(today(),{day:'numeric',month:'long'})}`;
const dazu=g=>[Z.m&&g.m&&g.s!=='nein'&&`bringt ${g.m} mit`,Z.a&&g.a&&g.s!=='nein'&&`Achtung: ${g.a}`].filter(Boolean).join(', ');
export function gruppen(id){const G=gaeste(id);return GR.map(([s,t,c,b])=>{const L=G.filter(g=>(g.s||'')===s);return{s,t,c,b,L,n:L.reduce((a,g)=>a+g.e+g.k,0)}}).filter(x=>x.L.length)}
const kopf=(id)=>{const z=zahl(id),j=gaeste(id).filter(g=>g.s==='ja');return[z.ja===1?'1 Person kommt':`${z.ja} Personen kommen`,[ek(j.reduce((a,g)=>a+g.e,0),j.reduce((a,g)=>a+g.k,0)),z.offen&&`${z.offen} noch offen`].filter(Boolean).join(', ')]};
export function text(id){const f=F(id),[a,b]=kopf(id);return`${titel(f)}${f.d?`\n${wannText(f)}`:''}\n\n${a}${b?`\n(${b})`:''}\n${gruppen(id).map(g=>`\n${{ja:'✅',nein:'❌','':'❔'}[g.s]} ${g.t} (${g.n})\n${g.L.map(x=>`- ${wer(x)}${x.s!=='nein'&&x.e+x.k>1?`: ${ek(x.e,x.k)}`:''}${dazu(x)?` (${dazu(x)})`:''}`).join('\n')}`).join('\n')}\n\n${stand()}`}

/* ---------- Bild ---------- */
const B=1080,R=64;
function umbruch(x,t,w,max){const o=[];let z='';for(let p of t.split(/\s+/)){while(x.measureText(p).width>w){let i=p.length;while(i>1&&x.measureText(p.slice(0,i)).width>w)i--;if(z){o.push(z);z=''}o.push(p.slice(0,i));p=p.slice(i)}const n=z?z+' '+p:p;if(x.measureText(n).width>w){o.push(z);z=p}else z=n}if(z)o.push(z);if(o.length>max){o.length=max;let l=o[max-1];while(l&&x.measureText(l+'…').width>w)l=l.slice(0,-1);o[max-1]=l.trim()+'…'}return o}
export async function bild(id){const f=F(id),G=gruppen(id),[a,b]=kopf(id),c=document.createElement('canvas'),x=c.getContext('2d'),GA='Gabarito,sans-serif',FI='Figtree,sans-serif';
 await Promise.race([Promise.all(['800 60px Gabarito','400 30px Figtree','700 38px Figtree'].map(s=>document.fonts.load(s))),new Promise(r=>setTimeout(r,1500))]).catch(()=>{});
 // Erst messen, dann zeichnen: beide Durchgänge laufen durch dieselben Zeilen
 const lauf=echt=>{const T=(t,X,y,s,col,al='left')=>{x.font=s;if(echt){x.fillStyle=col;x.textAlign=al;x.fillText(t,X,y)}},box=(X,y,w,h,r,col)=>{if(!echt)return;x.fillStyle=col;x.beginPath();x.moveTo(X+r,y);x.arcTo(X+w,y,X+w,y+h,r);x.arcTo(X+w,y+h,X,y+h,r);x.arcTo(X,y+h,X,y,r);x.arcTo(X,y,X+w,y,r);x.fill()};
  x.font=`800 72px ${GA}`;const tl=umbruch(x,titel(f),B-2*R,3),kh=150+tl.length*78+(f.d?56:10);
  if(echt){x.fillStyle='#fffaf0';x.fillRect(0,0,B,c.height/k);x.fillStyle='#ffcb3d';x.fillRect(0,0,B,kh);
   const W=f.th&&MOTTO[f.th]?MOTTO[f.th].f:MOTTO.bunt.f,far=W.map(q=>q.toLowerCase()==='#ffcb3d'?'#fff':q),n=12,s=B/n,bo=q=>14+44*(1-((q-B/2)/(B/2))**2);x.strokeStyle='#2a1233';x.lineWidth=4;x.beginPath();for(let q=0;q<=B;q+=12)x.lineTo(q,bo(q));x.stroke();for(let i=0;i<n;i++){const l=i*s+10,r=(i+1)*s-10;x.fillStyle=far[i%far.length];x.beginPath();x.moveTo(l,bo(l));x.lineTo(r,bo(r));x.lineTo((l+r)/2,bo((l+r)/2)+58);x.fill()}}
  let y=184;for(const l of tl){T(l,R,y,`800 72px ${GA}`,'#2a1233');y+=78}if(f.d)T(wannText(f),R,y-10,`400 36px ${FI}`,'#2a1233');
  y=kh+88;T(a,R,y,`800 60px ${GA}`,'#1a7a5c');if(b){y+=52;T(b,R,y,`400 34px ${FI}`,'#6d5a76')}y+=44;
  for(const g of G){const y0=y,Zl=[];let h=100;for(const p of g.L){x.font=`700 38px ${FI}`;const r=p.s!=='nein'&&p.e+p.k>1?ek(p.e,p.k):'';x.font=`400 30px ${FI}`;const rw=r?x.measureText(r).width+28:0;x.font=`700 38px ${FI}`;const n=umbruch(x,wer(p),B-2*R-64-rw,2);x.font=`400 30px ${FI}`;const d=dazu(p)?umbruch(x,dazu(p),B-2*R-64,2):[];Zl.push({n,d,r});h+=n.length*46+d.length*38+22}h+=8;
   box(R,y0,B-2*R,h,32,g.b);const m=y0+54,mx=R+56;if(echt){x.fillStyle=g.c;x.beginPath();x.arc(mx,m,24,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=6;x.lineCap=x.lineJoin='round';x.beginPath();if(g.s==='ja'){x.moveTo(mx-11,m+1);x.lineTo(mx-3,m+9);x.lineTo(mx+11,m-8)}else if(g.s==='nein'){x.moveTo(mx-9,m-9);x.lineTo(mx+9,m+9);x.moveTo(mx+9,m-9);x.lineTo(mx-9,m+9)}x.stroke()}
   if(!g.s)T('?',mx,m+12,`800 36px ${GA}`,'#fff','center');T(g.t,R+100,m+15,`800 42px ${GA}`,g.c);T(nPers(g.n),B-R-32,m+13,`700 32px ${FI}`,g.c,'right');
   y=y0+100;for(const q of Zl){y+=38;if(q.r)T(q.r,B-R-32,y,`400 30px ${FI}`,'#5a4664','right');for(const l of q.n){T(l,R+32,y,`700 38px ${FI}`,g.s==='nein'?'#6d5a76':'#2a1233');y+=46}y-=6;for(const l of q.d){T(l,R+32,y,`400 30px ${FI}`,'#5a4664');y+=38}y-=10}
   y=y0+h+26}
  T(stand(),R,y+34,`400 28px ${FI}`,'#6d5a76');return y+80};
 let k=1;const H=Math.ceil(lauf(false));k=Math.min(1,Math.sqrt(14e6/(B*H)),8000/H);c.width=Math.round(B*k);c.height=Math.round(H*k);x.scale(k,k);lauf(true);
 return new Promise((r,n)=>c.toBlob(o=>o?r(o):n(new Error('kein Bild')),'image/png'))}

/* ---------- Blatt ---------- */
let url='';
export function form(id){const f=F(id),G=gaeste(id),m=G.some(g=>g.m&&g.s!=='nein'),al=G.some(g=>g.a&&g.s!=='nein');Z.a=false;
 show('gastliste',id,`${hd('Gästeliste teilen')}<div class="glb" id="gl_b"></div>${m?`<label class="ck"><input type="checkbox" id="gl_m"${Z.m?' checked':''}>Zeigen, wer was mitbringt</label>`:''}${al?`<label class="ck"><input type="checkbox" id="gl_a">Allergien mitschicken</label>`:''}
 <div class="bar"><button type="button" class="btn go" data-a="glbild" data-id="${esc(id)}" disabled>Als Bild</button><button type="button" class="btn" data-a="gltext" data-id="${esc(id)}">Als Text</button></div><p class="soft">Das ist der Stand von heute. Sagt noch jemand zu oder ab, schick die Liste einfach neu.</p>`);
 for(const[i,k]of[['gl_m','m'],['gl_a','a']])$(i)?.addEventListener('change',e=>{Z[k]=e.target.checked;male(id)});return male(id)}
// Das Bild liegt schon fertig da, wenn man tippt. Sonst lässt das iPhone das Teilen nicht zu
async function male(id){const n=++lauf,kn=()=>document.querySelector('#fm [data-a=glbild]');datei=null;if(kn())kn().disabled=true;let b=null;try{b=await bild(id)}catch{}
 if(n!==lauf||sheet?.kind!=='gastliste'||!$('gl_b'))return;if(!b){$('gl_b').innerHTML='<p class="soft">Das Bild klappt auf diesem Gerät nicht. Als Text geht es.</p>';return}
 datei=new File([b],'Gästeliste.png',{type:'image/png'});if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b);const i=new Image();i.alt=text(id);i.src=url;$('gl_b').replaceChildren(i);kn().disabled=false}
export async function teile(toast){if(!datei)return;try{if(navigator.canShare?.({files:[datei]})){await navigator.share({files:[datei]});return}}catch(e){if(e.name==='AbortError')return}
 const a=document.createElement('a');a.href=url;a.download='Gaesteliste.png';a.click();toast('Bild gespeichert')}
