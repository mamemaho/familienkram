// Nachtansicht (fast schwarz, ein Daumen) und Übergabe an den nächsten, der aufpasst
import {$,esc,D,today,now,fmt,dm,months,list,icon} from './util.js';
import {S,all,dev} from './store.js';
import {kids,kid,members,me,other,named,NOT,st} from './views.js';
import {fs} from './flows.js';
import {show,hd} from './forms.js';
import {tags,sleeps,hm,span,her,IC,daySum,was,futter,futterZeile,windelFrage,naechsteSeite,laeuft} from './tag.js';
import {frisch,abText,wann,um,temp,krank,bildchen,ratKarte} from './krank.js';
import {eintrag} from './essen.js';
import {text as kostText} from './beikost.js';
import {text as milchText} from './leiter.js';
import {jetztDran} from './naechte.js';
const H=36e5,R=document.documentElement,X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
export const klein=()=>kids().filter(k=>k.birth<=today()&&months(k.birth,today())<48);
export const stunde=()=>{const h=now().getHours();return h>=21||h<6};
export const an=()=>R.classList.contains('nacht');
/* Was gerade gilt: letzte Mahlzeit, letzte Windel, wach oder schlafend */
export function stand(id){const n=+now(),L=tags(id).filter(x=>x.t<=n+6e4),last=c=>{const t=L.filter(x=>x.k===c).at(-1)?.t;return t&&n-t<48*H?t:0},z=sleeps(L).at(-1),a=last('a');return{L,e:last('e'),w:last('w'),schlaf:z?.[2]?z[0]:0,wach:!z?.[2]&&a&&n-a<24*H?a:0}}

/* ---------- Nacht ---------- */
let farbe='';
export function nacht(id){const k=S.kinder[id]?{...S.kinder[id],id}:klein().find(k=>k.id===kid()?.id)||klein()[0]||kid();if(!k)return false;st.kid=k.id;if(!an()){const m=document.querySelector('meta[name=theme-color]');farbe=m.content;m.content='#080304';R.classList.add('nacht')}zeichne();return true}
export function aus(){if(!an())return;R.classList.remove('nacht');if(farbe)document.querySelector('meta[name=theme-color]').content=farbe}
export function zeichne(){const k=kid();if(!k)return;const s=stand(k.id),n=+now(),vor=t=>t?`${her(t)}, um ${hm(t)}`:'noch nichts eingetragen',M=frisch(k.id,24),t=temp(k.id),K=klein(),
 b=(c,l,x)=>`<button type="button" class="nb" data-a="tag" data-id="${c}|${esc(k.id)}">${icon(IC[c])}<span><b>${l}</b><small>${x}</small></span></button>`,y=$('fs').open?$('fs').scrollTop:0;
 fs(`<div class="nt"><button type="button" class="nl" data-a="nachtauto" aria-pressed="${!!dev().nacht}"><i></i>Nachts von selbst öffnen</button><button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button></div>
 ${K.length>1?`<div class="seg">${K.map(x=>`<button type="button" class="${x.id===k.id?'on':''}" data-a="nacht" data-id="${esc(x.id)}">${esc(x.name)}</button>`).join('')}</div>`:''}
 <div class="nu"><time>${hm(n)}</time><p>${s.schlaf?n-s.schlaf<6e4?`${esc(k.name)} ist gerade eingeschlafen`:`${esc(k.name)} schläft seit ${span(n-s.schlaf)}`:s.wach?n-s.wach<6e4?`${esc(k.name)} ist gerade aufgewacht`:`${esc(k.name)} ist wach seit ${span(n-s.wach)}`:esc(k.name)}</p>${jetztDran()?`<p class="dran">${esc(jetztDran())}</p>`:''}</div>
 ${t&&n-t.t<24*H||M.length?`<ul class="nm">${t&&n-t.t<24*H?`<li>${bildchen('temp')}<span><b>${esc(t.v)} °C</b> ${um(t.t)}</span></li>`:''}${M.map(m=>`<li>${bildchen('med')}<span><b>${esc(m.n)}${m.last.m?`, ${esc(m.last.m)}`:''}</b> ${her(m.last.t)}, ${um(m.last.t)}${m.last.w?` von ${esc(m.last.w)}`:''}${abText(m)?`<br>${abText(m)[0].toUpperCase()+abText(m).slice(1)}`:''}</span></li>`).join('')}</ul>`:''}
 <div class="ng">${futter(k)==='aus'?b('e','Gegessen',vor(s.e)):`<div class="nft">${laeuft(s.L)?'':`<p>${s.e?`${esc(was(s.L.filter(x=>x.k==='e').at(-1)))}, ${her(s.e)}`:'Noch nichts getrunken'}</p>`}${futterZeile(k,s.L)}</div>`}${b('w','Gewickelt',vor(s.w))}${s.schlaf?b('a','Ist wach',`eingeschlafen um ${hm(s.schlaf)}`):b('s','Schläft ein',s.wach?`aufgewacht um ${hm(s.wach)}`:'noch nichts eingetragen')}
 ${windelFrage(k,s.L)}<div class="n2">${X('sick','Temperatur','temp')}${X('sick','Medikament','med')}</div></div>`);$('fs').scrollTop=y}

/* ---------- Übergabe ---------- */
const MB=[['bf','Morgens',10],['bm','Mittags',14],['bn','Nachmittags',17],['ba','Abends',21]];
const block=k=>{const s=stand(k.id),n=+now(),T=today(),l=[],z=t=>`${wann(t)} Uhr (${her(t)})`,a=krank(k.id),t=temp(k.id),M=frisch(k.id,48),sum=daySum(s.L,T);
 if(s.e){const e=s.L.filter(x=>x.k==='e').at(-1);l.push(`${e.a?was(e).replace(', läuft',''):'Gegessen'}: ${z(s.e)}`)}if(s.w){const w=s.L.filter(x=>x.k==='w').at(-1);l.push(`${was(w)}: ${z(s.w)}`)}const ns=futter(k)!=='aus'&&naechsteSeite(s.L);if(ns)l.push(`Als Nächstes ist ${ns==='l'?'links':'rechts'} dran`);if(s.schlaf)l.push(`Schläft seit ${wann(s.schlaf)} Uhr`);else if(s.wach)l.push(`Wach seit ${wann(s.wach)} Uhr`);if(sum)l.push('Heute bisher: '+sum);
 const g=[];if(a)g.push(`Krank seit ${fmt(a.from,dm)}`);if(t&&n-t.t<48*H)g.push(`Temperatur: ${t.v} °C, ${z(t.t)}`);for(const m of M)g.push(`${m.n}${m.last.m?`, ${m.last.m}`:''}: ${z(m.last.t)}${m.ab>n?`, frühestens wieder ab ${wann(m.ab)} Uhr`:''}`);
 const v=kostText(k.id);if(v)l.push(v);const ml=milchText(k.id);if(ml)l.push(ml);return[l,g].filter(x=>x.length).map(x=>x.join('\n')).join('\n\n')};
export function karte(k){const n=k.not||{};return NOT.filter(x=>n[x[0]]).map(([key,l])=>`${key==='tel0'&&named()?members()[0]:key==='tel1'&&named()&&members()[1]?members()[1]:l}: ${n[key]}`).join('\n')}
const wen=()=>{const K=kids().filter(k=>{const n=+now();return k.birth<=today()&&(tags(k.id).at(-1)?.t>n-30*H||krank(k.id)||frisch(k.id,48).length||temp(k.id)?.t>n-48*H)});return K.length?K:[kid()].filter(Boolean)};
export function uebergabeText(fremd){const T=today(),h=now().getHours(),jetzt=now().toTimeString().slice(0,5),K=wen(),B=K.map(k=>[k,block(k)]),o=[`${list(K.map(k=>k.name))}, Stand ${hm(+now())} Uhr`];
 for(const[k,b]of B)if(b)o.push((K.length>1?k.name+'\n':'')+b);
 const E=MB.map(([s,l,bis])=>h<bis&&eintrag(`${T}.${s}`)?.n&&`${l}: ${eintrag(`${T}.${s}`).n}`).filter(Boolean);if(E.length)o.push('Zu essen\n'+E.join('\n'));
 // Wer von außen kommt, bekommt nur, was mit dem Kind zu tun hat
 const I=all('items').filter(i=>!i.done&&!i.cal&&i.date===T&&(!i.time||i.time>=jetzt)&&(!fremd||/^(kind|medi)$/.test(i.cat))).sort((a,b)=>(a.time||'99')<(b.time||'99')?-1:1).slice(0,8);
 if(I.length)o.push('Heute noch\n'+I.map(i=>`- ${i.time?i.time+' Uhr ':''}${i.title}${!fremd&&i.who&&i.who!=='beide'&&members().length>1?` (${i.who})`:''}`).join('\n'));
 if(fremd)for(const k of K){const c=karte(k);o.push(c?`${K.length>1?`Gut zu wissen über ${k.name}`:'Gut zu wissen'}\n${c}`:'')}
 if(fremd)o.push('Im Notfall 112, ärztlicher Bereitschaftsdienst 116117');return o.filter(Boolean).join('\n\n')}
export function uebergabe(fremd=!(named()&&other())){const K=wen();if(!K.length)return false;const leer=!K.some(k=>block(k)),ohne=fremd&&K.find(k=>!karte(k));
 show('uebergabe',fremd?'1':'',`${hd('Übergabe')}<div class="seg">${[['',named()&&other()?`An ${esc(other())}`:'Partner/in'],['1','Oma, Babysitter']].map(([v,l])=>`<button type="button" class="${(fremd?'1':'')===v?'on':''}" data-a="ueber" data-id="${v}">${l}</button>`).join('')}</div>
 ${leer?`<p class="soft" style="margin-top:12px">Heute ist noch nichts eingetragen. Tippst du beim Tag mit ${esc(K[0].name)} auf Gegessen, Gewickelt oder Schläft ein, steht es hier von selbst.</p>`:''}<label>Das geht raus, du kannst alles ändern<textarea id="ut" class="ut">${esc(uebergabeText(fremd))}</textarea></label>
 ${ohne?`<div class="info ohne"><span>Die Notfallkarte von ${esc(ohne.name)} ist noch leer. Ausgefüllt kommen Telefon, Allergien und Einschlafritual von selbst dazu.</span></div>`:''}<div class="bar"><button class="btn go">Verschicken</button>${X('uebercopy','Kopieren')}${ohne?X('gosub','Notfallkarte ausfüllen','kind:notfall'):''}</div><p class="soft">Du wählst selbst, wohin die Nachricht geht. Die App speichert sie nicht.</p>`);const u=$('ut');u.style.height=u.scrollHeight+4+'px';return true}

/* ---------- Kacheln in der Toolbox ---------- */
const stern=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9b8"/>`;
export const kachelNacht=()=>`<span class="wpic" style="background:#1d1236"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true">${[[30,30,2],[64,58,1.6],[206,34,2.2],[186,72,1.6],[24,96,1.8],[216,112,1.6],[96,20,1.5]].map(a=>stern(...a)).join('')}<path d="M150 26a34 34 0 1 0 26 52 27 27 0 0 1-26-52z" fill="#ffcb3d"/><rect x="66" y="34" width="76" height="138" rx="15" fill="#0b0506"/><rect x="66" y="34" width="76" height="138" rx="15" fill="none" stroke="#4a3566" stroke-width="3"/><text x="104" y="66" text-anchor="middle" font-size="19" font-weight="800" fill="#d28a63" style="font-family:Gabarito,sans-serif">03:12</text>${[76,106,136].map((y,i)=>`<rect x="74" y="${y}" width="60" height="25" rx="9" fill="#2e1712"/><circle cx="87" cy="${y+12.500}" r="5.500" fill="${['#ffcb3d','#ff7d9c','#8b9bee'][i]}" opacity=".85"/><path d="M98 ${y+12.500}h${[26,22,18][i]}" stroke="#d28a63" stroke-width="4" stroke-linecap="round"/>`).join('')}</svg></span>`;
export const kachelUeber=()=>`<span class="wpic" style="background:var(--mint)"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="168" rx="92" ry="7" fill="#000" opacity=".1"/><path d="M20 168c0-32 12-48 32-48s32 16 32 48z" fill="#ff7d9c"/><circle cx="52" cy="98" r="22" fill="#f7cfae"/><path d="M29 98c-3-24 10-34 24-34s26 10 22 34c-3-12-9-16-20-17-12 0-22 4-26 17z" fill="#6b3a24"/><circle cx="45" cy="100" r="2.500" fill="#2a1233"/><circle cx="60" cy="100" r="2.500" fill="#2a1233"/><path d="M47 108q5 4 10 0" fill="none" stroke="#2a1233" stroke-width="2.500" stroke-linecap="round"/>
 <path d="M156 168c0-32 12-48 32-48s32 16 32 48z" fill="#ffcb3d"/><circle cx="188" cy="98" r="22" fill="#f3c39f"/><path d="M166 94c-2-20 9-30 23-30s24 10 21 30c-4-8-10-12-21-12s-19 4-23 12z" fill="#2f2230"/><circle cx="181" cy="100" r="2.500" fill="#2a1233"/><circle cx="196" cy="100" r="2.500" fill="#2a1233"/><path d="M183 108q5 4 10 0" fill="none" stroke="#2a1233" stroke-width="2.500" stroke-linecap="round"/>
 <path d="M80 142q16 12 40 8M160 142q-16 12-40 8" fill="none" stroke="#f7cfae" stroke-width="10" stroke-linecap="round"/><path d="M98 148c0-22 9-34 22-34s22 12 22 34-9 20-22 20-22 2-22-20z" fill="#8fc7ee"/><circle cx="120" cy="118" r="15" fill="#fbdcc2"/><path d="M114 118q2 2 4 0M123 118q2 2 4 0" fill="none" stroke="#2a1233" stroke-width="2" stroke-linecap="round"/><path d="M117 125q3 2 6 0" fill="none" stroke="#2a1233" stroke-width="2" stroke-linecap="round"/>
 <path d="M76 12h88a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12h-34l-10 12-10-12H76a12 12 0 0 1-12-12V24a12 12 0 0 1 12-12z" fill="#fff"/><circle cx="84" cy="30" r="5" fill="#ffcb3d"/><path d="M96 30h62" stroke="#d9cde3" stroke-width="6" stroke-linecap="round"/><circle cx="84" cy="50" r="5" fill="#ff7d9c"/><path d="M96 50h42" stroke="#d9cde3" stroke-width="6" stroke-linecap="round"/></svg></span>`;
export const kachelKrank=()=>`<span class="wpic" style="background:var(--rose)"><svg class="art wa" viewBox="0 0 240 180" aria-hidden="true"><ellipse cx="120" cy="168" rx="88" ry="7" fill="#000" opacity=".1"/><g transform="rotate(14 74 96)"><rect x="60" y="20" width="28" height="112" rx="14" fill="#fff"/><circle cx="74" cy="138" r="22" fill="#fff"/><path d="M74 60v76" stroke="#d3124a" stroke-width="10" stroke-linecap="round"/><circle cx="74" cy="138" r="14" fill="#d3124a"/><path d="M66 36h7M66 50h7M66 64h7" stroke="#d9cde3" stroke-width="3" stroke-linecap="round"/></g><rect x="138" y="42" width="38" height="22" rx="6" fill="#7a4fc4"/><path d="M134 62h46v10c10 5 14 12 14 22v62a12 12 0 0 1-12 12h-50a12 12 0 0 1-12-12V94c0-10 4-17 14-22z" fill="#c98a1c"/><path d="M168 62h12v10c10 5 14 12 14 22v62a12 12 0 0 1-12 12h-10z" fill="#a86f10"/><rect x="126" y="98" width="62" height="44" rx="8" fill="#fff"/><path d="M157 107v26M144 120h26" stroke="#1f949f" stroke-width="8" stroke-linecap="round"/><path d="M196 34c5-9 18-6 16 5-1 7-9 11-16 17-7-6-15-10-16-17-2-11 11-14 16-5z" fill="#ff7d9c"/></svg></span>`;
