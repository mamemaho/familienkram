// Wenn beim Öffnen nichts da ist: sagen, was los ist, und jeden Weg zurück anbieten. Hier wird nichts gelöscht
import {$,esc,D,fmt,pl,today,long} from './util.js';
import {spuren} from './store.js';
import {fs} from './flows.js';
import {icon} from './util.js';
import {ios,alone,take,noteTake} from './sync.js';
const X=(a,l,id='',c='')=>`<button type="button" class="btn ${c}" data-a="${a}" data-id="${esc(id)}">${l}</button>`;
export const datei=l=>`<label class="btn dk" style="margin:0;font-size:16px;font-weight:700">${l}<input type="file" data-imp></label>`;
export const lies=t=>{t=t.trim();return t.startsWith('{')?take(t):noteTake(t)};
// Hier lagen schon einmal Einträge, jetzt aber nicht mehr
export const verdacht=async()=>{const s=await spuren();return!s.n&&!!(s.snaps.length||s.davor||s.plan||s.merker)};
export function stoerung(){document.body.classList.add('zu');$('msg').hidden=true;$('view').innerHTML=`<div class="card rose" style="margin-top:16px"><h3>Der Speicher antwortet gerade nicht</h3><p>Deine Einträge sind sehr wahrscheinlich noch da, das Handy gibt sie nur gerade nicht heraus. Damit nichts überschrieben wird, zeigt die App jetzt nichts an.</p><ol class="num"><li>Tippe auf „Noch einmal versuchen“.</li><li>Hilft das nicht, schließ die App ganz und öffne sie neu.</li><li>Hilft auch das nicht, starte das Handy einmal neu.</li></ol><p><b>Lösch die App bitte nicht vom Home-Bildschirm.</b> Damit wären auch die Einträge weg.</p><div class="bar">${X('neuladen','Noch einmal versuchen','','go')}</div></div>`}
export async function seite(){const s=await spuren(),T=today(),P=Object.entries(s.plan||{}).filter(([d,p])=>d>=T&&p?.b&&!/^Heute steht nichts an/.test(p.b)).slice(0,60),web=ios()&&!alone();
 const S=s.snaps.map(k=>X('snap',`${fmt(k.slice(0,10))}${k.length>10?', '+esc(k.slice(11)):''}`,k,'sm')).join('');
 fs(`<div class="hd"><h2>Daten zurückholen</h2><button type="button" class="ib" data-a="fsclose" aria-label="Schließen">${icon('x')}</button></div>
 ${web?`<div class="card rose"><h3>Du bist gerade im Browser</h3><p>Die App vom Home-Bildschirm hat ihren eigenen Speicher. Schließ diese Seite und öffne Familienkram über das Symbol, dort sind deine Einträge.</p></div>`:s.n?`<div class="card mint"><h3>${pl(s.n,'Eintrag ist','Einträge sind')} da</h3><p>Fehlt trotzdem etwas, spiel eine Sicherung ein, sie ergänzt nur. Ein früherer Stand ersetzt dagegen den jetzigen. Der bleibt hier vorher als eigener Stand liegen.</p></div>`:`<div class="card rose"><h3>Auf diesem Handy sind gerade keine Einträge</h3><p>${s.snaps.length?'Es gibt aber noch frühere Stände. Nimm den neuesten.':'Hol sie über einen der Wege unten zurück. Lösch die App bitte nicht.'}</p></div>`}
 ${S?`<h3 class="koh">Früherer Stand auf diesem Handy</h3><div class="bar" style="margin-top:0">${S}</div>`:''}
 <h3 class="koh">Sicherungsdatei</h3><p>Sie heißt meist „familienkram“ mit einem Datum und liegt in „Dateien“. Tippe im Menü auf „Datei auswählen“.</p><div class="bar">${datei('Datei auswählen')}</div>
 <h3 class="koh">Text einfügen</h3><p>Geht auch, wenn sich keine Datei auswählen lässt: die ganze Notiz oder den ganzen Inhalt der Sicherungsdatei kopieren und hier einfügen.</p><textarea id="rt_t" aria-label="Text der Sicherung" rows="3" placeholder="Hier einfügen"></textarea><div class="bar">${X('rtext','Einspielen','','dk')}</div>
 <h3 class="koh">Anderes Handy</h3><p>Habt ihr schon einmal abgeglichen, liegen die gemeinsamen Einträge auch dort.</p><div class="bar">${X('syncopen','Vom anderen Handy übernehmen')}</div>
 ${P.length?`<h3 class="koh">Was der Morgenüberblick noch weiß</h3><p>Diese Texte sind für die nächsten Wochen vorbereitet und noch da.</p><details><summary>${pl(P.length,'Tag','Tage')} ansehen</summary>${P.map(([d,p])=>`<h3>${D(d).toLocaleDateString('de-DE',long)}</h3><p class="fein">${esc(p.b)}</p>`).join('')}</details><div class="bar">${X('rtplan','Als Text teilen')}</div>`:''}
 <details><summary>Für die Fehlersuche</summary><p class="fein" id="rt_i">${esc(info(s))}</p></details>
 ${s.n||web?'':`<div class="bar" style="margin-top:24px">${X('setupgo','Ohne alte Daten neu anfangen','0')}</div>`}<div style="height:24px"></div>`)}
const info=s=>[`Geöffnet als: ${alone()?'App':'Browser'}`,`Einträge: ${s.n}`,`Frühere Stände: ${s.snaps.length}`,`Zweitkopie davor: ${s.davor}`,`Morgentexte: ${s.plan?Object.keys(s.plan).length:0}`,`Schon benutzt: ${s.merker?'ja':'nein'}`].join('\n');
export async function planText(){const s=await spuren();return Object.entries(s.plan||{}).filter(([d,p])=>d>=today()&&p?.b).map(([d,p])=>`${D(d).toLocaleDateString('de-DE',long)}\n${p.b}`).join('\n\n')}
