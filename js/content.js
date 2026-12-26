// Inhalte: Bereiche, Vorsorge, Vorausdenken, Zuständigkeiten, Gerichte, Geschenkideen
import {D,plus,mon,iso,easter,lastSun,fmt,isD,diff,today,months,dm} from './util.js';

export const CAT={ // n: Name, s: Schritte bis erledigt, p: Vorlagen, h: zugehöriger Hut
 termin:{n:'Termine',i:'M5 6h14v14H5zM5 10h14M9 3v5M15 3v5',s:[],p:['Zahnarzt','Friseur','Elternabend','Krabbelgruppe','TÜV']},
 kind:{n:'Kind: Arzt und Impfung',k:'Arzt Kind',i:'M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.800a4.500 4.500 0 0 1 8 2.800c0 6-8 11-8 11z',s:['Termin machen','Hingehen'],p:['Kinderarzt','Impftermin','Zahnarzt Kind','Augenarzt Kind'],h:'arzt'},
 medi:{n:'Medikamente',i:'M8 4h8v4H8zM6 8h12v12H6zM12 11v6M9 14h6',s:['Rezept anfordern','Rezept einlösen','Abholen'],p:['Dauermedikation','Vitamin D Kind','Fiebersaft nachkaufen','Hausapotheke prüfen'],h:'apotheke'},
 geld:{n:'Rechnungen',i:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',s:['Bezahlen','Einreichen','Erstattung prüfen'],p:['Arztrechnung','Apothekenbeleg','Beihilfeantrag','Reisekosten','Kinderbetreuung für die Steuer'],h:'rechnungen'},
 kleid:{n:'Kleidung',i:'M8 4L3 8l2 4 2-1v9h10v-9l2 1 2-4-5-4c-1 3-7 3-8 0z',s:[],p:['Matschhose','Winterjacke','Hausschuhe','Zu Kleines aussortieren'],h:'kleidung'},
 haus:{n:'Haushalt und Besorgen',k:'Haushalt',i:'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',s:[],p:['Paket zurückschicken','Müll rausstellen','Betten beziehen','Filter reinigen','Altglas'],h:''},
 amt:{n:'Elternzeit und Ämter',k:'Ämter',i:'M4 9l8-5 8 5zM6 9v8M12 9v8M18 9v8M4 20h16',s:[],p:['Elterngeld beantragen','Kita-Platz anmelden','Teilzeit beantragen','Ausweis fürs Kind'],h:'aemter'},
 wir:{n:'Zeit für uns',i:'M12 20s-8-5-8-10.500A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.500C20 15 12 20 12 20z',s:[],p:['Freier Abend','Abend zu zweit','Sport','Freunde treffen'],h:''}
};
export const GS=['Idee finden','Besorgen','Einpacken'];
export const REP={'':'Einmalig',d1:'Jeden Tag',w1:'Jede Woche',w2:'Alle 2 Wochen',m1:'Jeden Monat',m3:'Alle 3 Monate',m6:'Alle 6 Monate',m12:'Jedes Jahr'};
export const OCC=['Geburtstag','Weihnachten','Nikolaus','Ostern','Muttertag','Vatertag','Valentinstag','Hochzeitstag','Hochzeit','Taufe','Geburt','Einschulung','Sonstiges'];
export const ONCE=['Hochzeit','Taufe','Geburt','Einschulung','Sonstiges'], AUTO=['Weihnachten','Nikolaus','Ostern','Muttertag','Vatertag','Valentinstag'];
export const PAYER={'':'Offen',kv:'Krankenversicherung',beihilfe:'Beihilfe',beide:'Krankenversicherung und Beihilfe',job:'Arbeitgeber',steuer:'Finanzamt, für die Steuer sammeln',nein:'Niemand'};
// Schritte einer Sache: Rechnungen ohne Erstattung enden nach dem Bezahlen
export const stepsOf=e=>e.cat==='geld'&&(e.payer==='nein'||e.payer==='steuer')?['Bezahlen']:CAT[e.cat]?.s||[];
export const KK={gkv:'gesetzlich',pkv:'privat',beihilfe:'Beihilfe und privat',mix:'gemischt'};
export const GIFT={BW:'0761 19240',BY:'089 19240',BE:'030 19240',BB:'030 19240',HB:'0551 19240',HH:'0551 19240',NI:'0551 19240',SH:'0551 19240',HE:'06131 19240',RP:'06131 19240',SL:'06131 19240',NW:'0228 19240',MV:'0361 730730',SN:'0361 730730',ST:'0361 730730',TH:'0361 730730'};

/* ---------- Feste ---------- */
const occIn=(f,y)=>{const p={Weihnachten:'-12-24',Nikolaus:'-12-06',Valentinstag:'-02-14'}[f.occ];if(p)return y+p;
 if(f.occ==='Ostern')return easter(y);if(f.occ==='Vatertag')return plus(easter(y),39);
 if(f.occ==='Muttertag'){const d=new Date(y,4,1);d.setDate(1+(7-d.getDay())%7+7);return iso(d)}
 return isD(f.date)?iso(new Date(y,+f.date.slice(5,7)-1,+f.date.slice(8))):''};
export const nextOcc=f=>{if(ONCE.includes(f.occ))return f.date||'';const y=+today().slice(0,4),a=occIn(f,y);return a&&a<today()?occIn(f,y+1):a};
export const ageOn=(f,d)=>f.occ==='Geburtstag'&&!f.noyear&&isD(f.date)&&+d.slice(0,4)>+f.date.slice(0,4)?`wird ${d.slice(0,4)-f.date.slice(0,4)}`:'';

/* ---------- Vorsorge: G-BA Kinder-Richtlinie, FU-Richtlinie, STIKO 2026 ---------- */
const lm=(b,a,z)=>[mon(b,a-1),plus(mon(b,z),-1)];
export const PLAN=b=>[
 ['U2','U2',plus(b,2),plus(b,9),plus(b,13)],['U3','U3',plus(b,21),plus(b,34),plus(b,55)],
 ['U4','U4',...lm(b,3,4),plus(mon(b,4),14)],['U5','U5',...lm(b,6,7),lm(b,8,8)[1]],['U6','U6',...lm(b,10,12),lm(b,14,14)[1]],
 ['U7','U7',...lm(b,21,24),lm(b,27,27)[1]],['U7a','U7a',...lm(b,34,36),lm(b,38,38)[1]],['U8','U8',...lm(b,46,48),lm(b,50,50)[1]],['U9','U9',...lm(b,60,64),lm(b,66,66)[1]],
 ['Z1','Zahnvorsorge Z1',...lm(b,6,9),lm(b,9,9)[1]],['Z2','Zahnvorsorge Z2',...lm(b,10,20),lm(b,20,20)[1]],['Z3','Zahnvorsorge Z3',...lm(b,21,33),lm(b,33,33)[1]],['Z4','Zahnvorsorge Z4',...lm(b,34,48),lm(b,48,48)[1]],['Z5','Zahnvorsorge Z5',...lm(b,49,60),lm(b,60,60)[1]],['Z6','Zahnvorsorge Z6',...lm(b,61,72),lm(b,72,72)[1]],
 ['R1','Impfung: Rotaviren 1',plus(b,42)],['R2','Impfung: Rotaviren 2 (je nach Impfstoff folgt eine dritte)',plus(b,70)],
 ['I1','Impfung: 6-fach, Pneumokokken, Meningokokken B (1. Dosis)',mon(b,2)],['I2','Impfung: 6-fach, Pneumokokken, Meningokokken B (2. Dosis)',mon(b,4)],
 ['I3','Impfung: 6-fach, Pneumokokken (3. Dosis)',mon(b,11)],['M1','Impfung: Masern, Mumps, Röteln, Windpocken (1. Dosis)',mon(b,11)],['B3','Impfung: Meningokokken B (3. Dosis)',mon(b,12)],['M2','Impfung: Masern, Mumps, Röteln, Windpocken (2. Dosis)',mon(b,15)],
 ['A1','Auffrischung: Tetanus, Diphtherie, Keuchhusten',mon(b,60),mon(b,72)]
].map(([k,t,s,e,tol])=>({k,t,s,e:e||plus(s,28),tol,u:!!tol,z:k[0]==='Z'})).sort((a,b)=>a.s<b.s?-1:1);
export const SIZE=[[50,0,1],[56,1,2],[62,2,4],[68,4,6],[74,6,9],[80,9,12],[86,12,18],[92,18,24],[98,24,36],[104,36,48]];
export const SET=[['body','Bodys',7],['hose','Hosen und Strampler',5],['shirt','Oberteile',5],['schlaf','Schlafanzüge',4],['sock','Socken und Strumpfhosen',5],['pulli','Pullover und Jäckchen',3],['sack','Schlafsäcke',2],['draussen','Jacke oder Overall',1],['muetze','Mützen',2]];
export const sizeAt=m=>SIZE.find(s=>m>=s[1]&&m<s[2])||(m<0?SIZE[0]:SIZE[SIZE.length-1]);

/* ---------- Vorausdenken ---------- */
// Nach Alter in Monaten: Schlüssel, von, bis, Bereich, Titel, Warum
const AGE=[
 ['gkurs',-5,-1.5,'kind','Geburtsvorbereitungskurs buchen','Beliebte Kurse sind Monate vorher voll. Auch online oder am Wochenende möglich.'],
 ['vater',-5,0,'amt','Vaterschaft und Sorgerecht vor der Geburt klären','Nur wenn ihr nicht verheiratet seid: Beides geht beim Jugendamt schon in der Schwangerschaft.'],
 ['praxis',-3,0,'kind','Kinderarztpraxis suchen','Viele Praxen nehmen nur begrenzt neue Kinder auf. Ein Anruf vor der Geburt spart viel Stress.'],
 ['egvor',-2.5,0,'amt','Elterngeldantrag vorbereiten','Gehaltsnachweise der letzten zwölf Monate sammeln und das Formular so weit wie möglich ausfüllen. Nach der Geburt fehlt dafür der Kopf.'],
 ['schale',-2,-.2,'kleid','Babyschale besorgen','Einmal in Ruhe einbauen üben. Ohne sie fahrt ihr nicht mit dem Auto nach Hause.'],
 ['tasche',-1.7,-.3,'haus','Krankenhaustasche packen','Eine fertige Packliste liegt unter Planen, Packlisten.'],
 ['vorkoch',-1.2,-.1,'haus','Vorkochen und einfrieren','Zehn Portionen, die nur noch warm werden müssen. Das beste Geschenk an euch selbst.'],
 ['standesamt',0,.3,'amt','Geburt beim Standesamt anzeigen','Innerhalb einer Woche. Oft übernimmt das die Klinik, kurz nachfragen lohnt sich.'],
 ['kk',0,2,'amt','Kind krankenversichern',c=>/pkv|beihilfe|mix/.test(c.kk||'')?'Privat: Meldet ihr das Kind spätestens zwei Monate nach der Geburt an, gibt es keine Gesundheitsprüfung.':'Familienversicherung bei der Krankenkasse beantragen, dann kommt die Karte.'],
 ['rente',0,34,'amt','Rentenpunkte fürs Kind zuordnen','Ohne Erklärung bekommt sie in der Regel die Mutter. Soll der Vater sie erhalten oder wollt ihr teilen: gemeinsame Erklärung V0820. Sie wirkt höchstens zwei Monate zurück.',2],
 ['rueck',1,4,'kind','Rückbildungskurs buchen','Die Plätze sind oft knapp. Am besten gleich klären, wer in der Zeit das Baby hat.'],
 ['hilfe',0,12,'kind','Erste-Hilfe-Kurs am Kind','Ein paar Stunden, die im Ernstfall zählen. Manche Krankenkassen beteiligen sich.'],
 ['versich',1,8,'geld','Versicherungen auf Familie umstellen','Privathaftpflicht prüfen: Ist das Kind mit drin, reicht ein gemeinsamer Vertrag?'],
 ['absich',2,14,'geld','Familie absichern','Was passiert, wenn einer von euch länger ausfällt? Risikoleben und Berufsunfähigkeit einmal durchgehen, dann ist das Thema aus dem Kopf.'],
 ['sorge',3,20,'amt','Sorgerechtsverfügung schreiben','Wer soll sich kümmern, falls euch beiden etwas passiert? Handschriftlich, mit Datum und Unterschrift, jeder für sich. Unangenehm, aber danach schläft es sich besser.'],
 ['kita',3,11,'amt','Kita- oder Tagespflegeplatz anmelden','Viele Städte vergeben die Plätze im Winter für das Kita-Jahr ab August. Ab dem ersten Geburtstag habt ihr einen Rechtsanspruch auf Betreuung.'],
 ['beikost',3.5,6,'kind','Beikost vorbereiten','Los geht es frühestens mit Beginn des 5. und spätestens mit Beginn des 7. Monats. Weiche Löffel und Lätzchen reichen. Gefüttert wird anfangs auf dem Schoß, der Hochstuhl kommt, wenn euer Kind allein sitzt.'],
 ['babysitter',4,16,'wir','Jemanden zum Aufpassen einspielen','Erst eine halbe Stunde, dann länger. So gibt es bald wieder einen Abend zu zweit.'],
 ['bett',5,9,'haus','Babybett tiefer stellen','Bevor sich euer Kind hochzieht, gehört die Matratze auf die unterste Stufe.'],
 ['sicher',5,9,'haus','Wohnung kindersicher machen','Bevor das Krabbeln losgeht: Steckdosen, Treppen, Regale. Putzmittel und Medikamente nach oben.'],
 ['zahn',5,9,'kind','Zahnbürste fürs Baby','Geputzt wird ab dem ersten Zahn. Bekommt euer Kind Vitamin D mit Fluorid, klärt in der Praxis, welche Zahnpasta dazu passt. Die erste Zahnvorsorge Z1 liegt im 6. bis 9. Lebensmonat.'],
 ['buggy',6,12,'kleid','Sportsitz oder Buggy','Sitzt euer Kind sicher allein, ist die Wanne bald zu eng.'],
 ['sitz',9,16,'kleid','Autositz prüfen','Ragt der Kopf über den Rand der Babyschale, ist sie zu klein. Nach der i-Size-Norm fahren Kinder bis mindestens 15 Monate rückwärts.'],
 ['schuhe',10,16,'kleid','Erste Schuhe','Erst kaufen, wenn euer Kind draußen frei läuft. Füße vorher messen lassen.'],
 ['kiga',22,30,'amt','Platz im Kindergarten ab 3 klären','Falls noch keiner feststeht: Die Vergabe läuft oft ein Jahr vorher.'],
 ['ez3',29,34,'amt','Restliche Elternzeit planen','Ab dem dritten Geburtstag beträgt die Anmeldefrist 13 Wochen. Bis zu 24 Monate lassen sich in die Zeit bis zum achten Geburtstag mitnehmen.'],
 ['schwimm',50,62,'kind','Schwimmkurs anmelden','Viele Kurse haben lange Wartelisten.'],
 ['schule',57,68,'amt','Schulanmeldung','Meist im Herbst des Jahres vor der Einschulung.']
];
// Jedes Jahr: Schlüssel, von MM-TT, bis MM-TT, Bereich, Titel, Warum, Mindestalter und Höchstalter des jüngsten Kindes in Monaten
const YEAR=[
 ['fotos','01-02','01-31','haus','Fotos des Jahres sichern','Eine Kopie auf eine Festplatte oder in eine zweite Cloud. Dauert eine halbe Stunde und ist unbezahlbar.'],
 ['urlaub','01-05','02-20','termin','Urlaub und Schließzeiten abgleichen','Kita-Schließtage, Resturlaub, Großeltern: einmal zusammen in den Kalender.'],
 ['apo1','03-01','03-31','medi','Hausapotheke prüfen','Ablaufdaten, Fieberthermometer, Pflaster, Kochsalzlösung. Abgelaufenes aussortieren.'],
 ['reifen1','03-25','04-20','haus','Sommerreifen','Faustregel: von Ostern bis Oktober.'],
 ['pass','03-01','05-15','amt','Ausweis für den Sommerurlaub','Kinderreisepässe werden seit 2024 nicht mehr ausgestellt. Personalausweis oder Reisepass fürs Kind dauern oft mehrere Wochen.',0,200],
 ['sonne','04-20','06-10','kleid','Sonnenschutz fürs Kind','Hut, dünne lange Kleidung, Schatten. Babys gehören im ersten Jahr nicht in die direkte Sonne.',0,72],
 ['herbst','08-25','09-30','kleid','Herbstsachen in der neuen Größe','Regenhose, Gummistiefel, Übergangsjacke. Vorher zu Kleines aussortieren.',0,120],
 ['apo2','10-01','10-31','medi','Hausapotheke prüfen','Vor der Erkältungszeit: Ablaufdaten, Fieberthermometer, Nasentropfen.'],
 ['reifen2','10-01','10-25','haus','Winterreifen','Termin in der Werkstatt früh machen, im Oktober wollen alle.'],
 ['grippe','10-01','12-15','medi','Grippeimpfung klären','Empfohlen unter anderem in der Schwangerschaft, bei chronischen Krankheiten, ab 60 und für medizinisches Personal. Gute Zeit: Oktober bis Mitte Dezember.'],
 ['winter','10-10','11-15','kleid','Wintersachen in der neuen Größe','Overall oder Schneeanzug, Mütze, Handschuhe, Fußsack.',0,120],
 ['laterne','10-20','11-10','haus','Laterne für St. Martin','Basteln oder kaufen, die Umzüge sind rund um den 11. November.',9,110],
 ['rauch','11-01','11-30','haus','Rauchmelder testen','Einmal drücken, fertig. Mindestens einmal im Jahr.'],
 ['advent','11-10','11-30','haus','Adventskalender füllen','24 Kleinigkeiten oder eine gemeinsame Kiste.',12,170],
 ['fotokal','11-12','12-08','haus','Fotokalender für die Großeltern','Bis Anfang Dezember bestellen, dann kommt er sicher an.'],
 ['ruhe','12-08','12-22','wir','Feiertage absprechen','Wer ist wann wo? Und welcher Tag gehört nur euch?']
];
// Was sich zu einem Vorschlag gleich auf die Einkaufsliste setzen lässt
export const SHOP={beikost:['Weiche Breilöffel','Lätzchen','Pastinaken oder Möhren'],zahn:['Babyzahnbürste','Kinderzahnpasta'],sicher:['Steckdosensicherungen','Türschutzgitter','Kantenschutz'],sonne:['Sonnenhut','Dünne lange Kleidung'],apo1:['Kochsalz-Nasentropfen','Pflaster'],apo2:['Kochsalz-Nasentropfen','Pflaster'],herbst:['Regenhose','Gummistiefel'],laterne:['Laternenstab','Transparentpapier']};
export const LINK={rente:'https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/261106-kindererziehungszeiten-vaeter.html',ezan:'https://familienportal.de/familienportal/familienleistungen/elternzeit/faq/wann-und-wie-muss-ich-elternzeit-beantragen--124810',beikost:'https://www.verbraucherzentrale.de/wissen/lebensmittel/gesund-ernaehren/beikost-bereit-fuer-den-brei-62024',steuer:'https://www.finanzamt.nrw.de/steuerinfos/weitere-themen/steuererklaerung/abgabepflichten-und-fristen'};
export function ahead({kids,conf,land,kk,start,end}){ // alle Vorschläge, deren Zeitraum [start,end] berührt
 const out=[],T=today(),y0=+start.slice(0,4),y1=+end.slice(0,4),add=(k,c,t,w,from,due,x={})=>{if(from<=end&&due>=start)out.push({k,cat:c,t,w,from,due,...x})};
 const young=kids.length?Math.min(...kids.map(k=>months(k.birth,T))):null;
 for(const k of kids){
  for(const[key,a,z,c,t,w,best]of AGE){const from=mon(k.birth,a),due=mon(k.birth,z);add(`${key}:${k.id}`,c,t,typeof w==='function'?w({kk}):w,from,due,{kid:k.id,best:best!=null?mon(k.birth,best):''})}
  const born=+k.birth.slice(0,4);
  for(let y=y0;y<=y1;y++){if(y>born){const b=mon(k.birth,(y-born)*12);add(`kindergeb:${k.id}:${y}`,'wir',`${y-born}. Geburtstag von ${k.name} planen`,'Wer kommt, was gibt es zu essen, wer backt? Klein reicht völlig.',plus(b,-42),plus(b,-3),{kid:k.id})}}
  (k.ez||[]).forEach((e,i)=>{const w=e.start<mon(k.birth,36)?7:13,id=`${k.id}:${e.start}`,who={who:e.who};
   add('ezan:'+id,'amt','Elternzeit beim Arbeitgeber anmelden',`Letzter Tag ist ${fmt(plus(e.start,-w*7))}, das sind ${w} Wochen vorher. Bestätigung geben lassen.`,plus(e.start,-w*7-28),plus(e.start,-w*7),who);
   if(e.end){add('eztz:'+id,'amt','Teilzeit nach der Elternzeit beantragen','Der Antrag muss spätestens drei Monate vor Beginn beim Arbeitgeber sein, in Textform (§ 8 TzBfG).',plus(e.end,-150),plus(e.end,-93),who);
    add('ezrg:'+id,'amt','Rückkehrgespräch vereinbaren','Arbeitszeit, Dienste, Aufgaben. Je früher, desto mehr lässt sich gestalten.',plus(e.end,-100),plus(e.end,-60),who);
    add('ezein:'+id,'kind','Eingewöhnung einplanen','Rechnet mit vier bis sechs Wochen, am besten vor dem ersten Arbeitstag.',plus(e.end,-90),plus(e.end,-35),who);
    add('ezvor:'+id,'haus','Rückkehr in den Job vorbereiten','Zugänge, Dienstplan, Kleidung. Und: Wer bringt, wer holt, wer springt bei Krankheit ein?',plus(e.end,-21),plus(e.end,-3),who);
    add('ezurl:'+id,'amt','Resturlaub einplanen','Urlaub aus der Zeit vor der Elternzeit verfällt nicht. Ihr könnt ihn nach der Rückkehr im laufenden oder nächsten Jahr nehmen (§ 17 BEEG).',plus(e.end,-14),plus(e.end,30),who)}
   for(let y=+e.start.slice(0,4);y<=+(e.end||e.start).slice(0,4);y++)add(`steuer:${y}`,'geld',`Steuererklärung ${y}`,'Bei mehr als 410 Euro Elterngeld im Jahr ist sie Pflicht, normalerweise bis 31. Juli. Legt etwas zurück, oft kommt eine Nachzahlung.',`${y+1}-02-01`,`${y+1}-07-31`)});
 }
 for(let y=y0-1;y<=y1;y++){
  for(const[key,a,z,c,t,w,lo,hi]of YEAR){if(lo!=null&&(young==null||young+Math.max(0,diff(`${y}-${a}`,T)/30.4)<lo||young>hi))continue;add(`${key}:${y}`,c,t,w,`${y}-${a}`,`${y}-${z}`)}
  if(/pkv|beihilfe|mix/.test(kk||''))add(`belege:${y}`,'geld','Rechnungen des Jahres sortieren','Einreichen oder auf Beitragsrückerstattung setzen? Unter Papierkram steht eure Summe.',`${y}-11-15`,`${y}-12-31`);
  const e=easter(y);if(/NW|RP|SL|HE/.test(land)&&young!=null&&young>8)add(`karneval:${y}`,'haus','Kostüm besorgen',`Weiberfastnacht ist am ${fmt(plus(e,-52),{day:'numeric',month:'long'})}.`,plus(e,-80),plus(e,-54));
  const s1=lastSun(y,2),s2=lastSun(y,9);
  if(young!=null&&young<72){add(`uhr1:${y}`,'kind','Zeitumstellung sanft vorbereiten',`In der Nacht zum ${fmt(s1,{day:'numeric',month:'long'})} fehlt eine Stunde. Bis dahin jeden Abend zehn Minuten früher ins Bett.`,plus(s1,-7),plus(s1,-1));
   add(`uhr2:${y}`,'kind','Zeitumstellung sanft vorbereiten',`In der Nacht zum ${fmt(s2,{day:'numeric',month:'long'})} gibt es eine Stunde mehr. Bis dahin jeden Abend zehn Minuten später ins Bett.`,plus(s2,-7),plus(s2,-1))}
 }
 return out.sort((a,b)=>(a.best&&a.best>=T?a.best:a.due)<(b.best&&b.best>=T?b.best:b.due)?-1:1)}

/* ---------- Wer hat den Hut auf ---------- */
export const HUT=[ // Gruppe, [Schlüssel, Name, was dazugehört, Gewicht]
 ['Kind',[['nacht','Nächte','Aufstehen, füttern, beruhigen',3],['morgen','Morgens fertig machen','Anziehen, frühstücken, los',2],['abend','Abends ins Bett bringen','Baden, vorlesen, dableiben',2],['arzt','Arzttermine und Impfungen','Ausmachen, hingehen, Heft dabeihaben',2],['brei','Essen fürs Baby','Flaschen, Brei, Vorrat',2],['kleidung','Kleidung und Größen','Aussortieren, nachkaufen, leihen',2],['betreuung','Kita und Betreuung','Anmelden, absprechen, Elternabend',2],['tasche','Wickeltasche','Auffüllen, bevor etwas fehlt',1],['fotos','Fotos und Erinnerungen','Festhalten, sichern, verschicken',1]]],
 ['Haushalt',[['kochen','Kochen','Überlegen, was es gibt, und machen',3],['waesche','Wäsche','Waschen, aufhängen, wegräumen',3],['putzen','Putzen und Aufräumen','Bad, Küche, Böden',3],['einkauf','Einkaufen','Liste führen und losgehen',2],['muell','Müll und Pfand','An die Tonnen denken',1],['technik','Reparaturen und Technik','Handwerker, Geräte, WLAN',1],['garten','Garten und Pflanzen','Gießen, schneiden',1],['auto','Auto und Fahrrad','Reifen, TÜV, tanken',1]]],
 ['Papier und Geld',[['rechnungen','Rechnungen und Erstattungen','Bezahlen, einreichen, nachhalten',2],['steuer','Steuer','Belege sammeln, abgeben',2],['aemter','Ämter und Anträge','Elterngeld, Elternzeit, Ausweise',2],['vertrag','Versicherungen und Verträge','Vergleichen, kündigen',1],['bank','Konten und Budget','Überblick behalten',1],['apotheke','Rezepte und Apotheke','Anfordern, einlösen, abholen',1]]],
 ['Menschen',[['geschenke','Geschenke und Geburtstage','Dran denken, aussuchen, besorgen',2],['familie','Familie und Besuch','Absprechen, einladen, telefonieren',2],['freunde','Freundschaften','Sich melden, verabreden',1]]],
 ['Planung',[['kalender','Kalender im Blick','Wissen, was diese Woche ansteht',2],['urlaub','Urlaub und Reisen','Aussuchen, buchen, packen',2],['wochenende','Wochenenden','Ausflüge, Pausen',1],['babysitter','Babysitter','Fragen, abstimmen',1]]]
];
export const HUTS=HUT.flatMap(g=>g[1]);

/* ---------- Gerichte ---------- */
export const DISH=[
 ['Spaghetti Bolognese','500 g Spaghetti|500 g Hackfleisch|2 Dosen Tomaten|Zwiebeln|Möhren|Parmesan'],['Ofengemüse mit Feta','Kartoffeln|Paprika|Zucchini|2 Packungen Feta|Olivenöl'],['Kartoffelsuppe mit Würstchen','1 kg Kartoffeln|Möhren|Lauch|Würstchen|Gemüsebrühe'],['Pfannkuchen mit Apfelmus','Mehl|6 Eier|Milch|Apfelmus'],['Linsensuppe','500 g rote Linsen|Möhren|Zwiebeln|Kokosmilch|Gemüsebrühe'],['Lachs mit Kartoffeln und Brokkoli','Lachs|Kartoffeln|Brokkoli|Zitrone'],['Gemüse-Curry mit Reis','Reis|2 Dosen Kokosmilch|Currypaste|Paprika|Brokkoli'],['Nudeln mit Pesto und Erbsen','500 g Nudeln|Pesto|Erbsen tiefgekühlt|Parmesan'],['Wraps zum Selbstbelegen','Wraps|Hähnchenbrust|Salat|Gurke|Tomaten|Frischkäse'],['Hähnchen vom Blech','Hähnchenschenkel|Kartoffeln|Möhren|Zitrone|Rosmarin'],['Käsespätzle','Spätzle|Bergkäse|Zwiebeln|Salat'],['Fischstäbchen mit Püree','Fischstäbchen|1 kg Kartoffeln|Milch|Erbsen tiefgekühlt'],['Chili','500 g Hackfleisch|2 Dosen Kidneybohnen|2 Dosen Tomaten|Mais|Paprika|Reis'],['Risotto mit Pilzen','Risottoreis|Champignons|Zwiebeln|Parmesan|Gemüsebrühe'],['Pizza vom Blech','Pizzateig|Passierte Tomaten|Mozzarella|Belag nach Lust'],['Rührei mit Brot und Salat','6 Eier|Brot|Salat|Gurke'],['Tomatensuppe mit Käsetoast','2 Dosen Tomaten|Zwiebeln|Toastbrot|Käse|Sahne'],['Gnocchi-Pfanne mit Spinat','Gnocchi|Spinat|Kirschtomaten|Frischkäse'],['Couscous-Salat','Couscous|Gurke|Paprika|Feta|Minze|Zitrone'],['Frikadellen mit Möhrengemüse','500 g Hackfleisch|1 Ei|Brötchen|Möhren|Kartoffeln'],['Quiche mit Lauch','Blätterteig|Lauch|4 Eier|Sahne|Käse'],['Milchreis mit Kirschen','Milchreis|1 l Milch|Kirschen im Glas'],['Bratreis mit Ei','Reis|4 Eier|Erbsen tiefgekühlt|Möhren|Sojasoße'],['Kürbissuppe','Hokkaido-Kürbis|Möhren|Ingwer|Kokosmilch|Brot'],['Lasagne','Lasagneplatten|500 g Hackfleisch|Passierte Tomaten|Mozzarella|Milch'],['Reste-Essen','']
];

/* ---------- Geschenkideen: b 0-2, k 3-6, s 7-12, t 13-17, a Erwachsene ---------- */
export const IDEAS=[['Stapelbecher','b','ca. 10 €'],['Stoffbuch oder Fühlbuch','b','ca. 12 €'],['Badespielzeug ohne Öffnung','b','ca. 15 €'],['Holzpuzzle mit Griffen','b','ca. 12 €'],['Rutschauto','b','ca. 45 €'],['Fotobuch mit Familiengesichtern','b','ca. 25 €'],['Bauklötze','bk','ca. 25 €'],['Kinderrucksack mit Namen','k','ca. 30 €'],['Hörfigur oder Hörspiel','k','ca. 17 €'],['Knete und Werkzeug','k','ca. 20 €'],['Erstes Brettspiel','k','ca. 15 €'],['Gutschein: ein Tag im Zoo','ks','ca. 40 €'],['Becherlupe und Naturführer','ks','ca. 20 €',/natur|tier|garten/],['Magnetbausteine','ks','ca. 40 €'],['Bastelkiste selbst gepackt','ks','ca. 15 €',/bastel|malen|kreativ/],['Experimentierkasten','s','ca. 30 €',/technik|wissen/],['Kinderbuchreihe, erster Band','s','ca. 12 €',/lesen|buch/],['Kartenspiel für die Familie','sta','ca. 12 €',/spiel/],['Kletterhalle zu zweit','sta','ca. 35 €',/sport|kletter/],['Kinoabend mit Popcorn','sta','ca. 30 €',/film|kino/],['Bluetooth-Lautsprecher','ta','ca. 40 €',/musik/],['Konzertkarte','ta','ab 40 €',/musik|konzert/],['Skizzenbuch und gute Stifte','sta','ca. 25 €',/malen|zeichnen|kreativ/],['Gutschein für das Lieblingsgeschäft','t','frei'],['Gute Gartenschere','a','ca. 30 €',/garten|pflanz/],['Blumenabo für drei Monate','a','ca. 75 €',/blume|garten/],['Kräutertöpfe für die Küche','a','ca. 15 €',/koch|garten/],['Krimi aus einer neuen Reihe','a','ca. 14 €',/krimi|lesen|buch/],['Kochkurs zu zweit','a','ca. 80 €',/koch|essen/],['Gutes Küchenmesser','a','ca. 60 €',/koch/],['Gewürzset','a','ca. 25 €',/koch|grill/],['Fotokalender mit Familienbildern','a','ca. 25 €'],['Gerahmtes Foto vom letzten Ausflug','a','ca. 20 €'],['Selbst gemachtes Granola oder Marmelade','a','ca. 8 €'],['Frühstück ans Bett','a','kostenlos'],['Drei Stunden Babysitten','a','kostenlos'],['Massagegutschein','a','ca. 60 €',/entspann|wellness/],['Wärmflasche und guter Tee','a','ca. 25 €'],['Thermobecher','a','ca. 25 €',/kaffee|wander|büro/],['Kaffeeprobierpaket','a','ca. 30 €',/kaffee/],['Tageskarte für die Therme','a','ca. 35 €',/wellness|entspann/],['Stirnlampe','a','ca. 30 €',/laufen|jogg|wander|camping/],['Museumskarte und Kuchen danach','a','ca. 30 €',/kunst|museum/]];

/* ---------- Einkauf ---------- */
export const GR=[['baby','Baby',/windel|feucht(e )?t[uü]ch|\bbrei|babybrei|gläschen|\bpre\b|pre-?milch|folgemilch|schnuller|stilleinlag|babynahrung|wundcreme/i],['kleid','Kleidung',/größe \d|bodys?\b|strumpf|socken|mütze|schlafanz/i],['apo','Apotheke',/ibu|paracetamol|nasenspray|nasentropfen|pflaster|vitamin|fieber|hustensaft|salbe|kochsalz/i],['drog','Drogerie und Haushalt',/zahn|shampoo|dusch|seife|toilettenpapier|klopapier|küchenrolle|taschent|waschmittel|spülm|spültab|spüli|müllbeutel|deo|creme|putz|reiniger|schwämm|alufolie|backpapier|batterie/i],['tk','Tiefkühl',/tiefk|tiefgek|\btk\b|gefror|\beis\b|pommes|fischstäb/i],['obst','Obst und Gemüse',/apfel(?!mus)|äpfel|banan|birne|beere|traube|orange|mandarine|zitrone|avocado|tomaten?$|kirschtomate|gurke|paprika|zucchini|möhre|karotte|kartoffel|zwiebel|knoblauch|salat|spinat|brokkoli|blumenkohl|kürbis|pilz|champignon|obst|gemüse(?!brühe)|kräuter|ingwer|lauch|mango|kiwi|minze|rosmarin/i],['brot','Brot',/brot|brötchen|toast|baguette|croissant|wraps|kuchen/i],['kuehl','Kühlregal, Fleisch und Fisch',/milch|butter|käse|joghurt|jogurt|quark|sahne|ei(er)?\b|schmand|mozzarella|feta|parmesan|wurst|würst|schinken|fleisch|hack|hähnchen|lachs|fisch|tofu|hummus|skyr|teig|gnocchi|spätzle/i],['trink','Getränke',/wasser|saft|bier|wein|cola|limo|kaffee|tee\b|sprudel|schorle/i],['vorrat','Vorrat',/nudel|spaghetti|pasta|platten|reis|mehl|zucker|salz|öl|essig|dose|linsen|bohnen|mais|kichererbs|haferflock|müsli|cornflakes|honig|marmelade|nutella|passiert|tomatenmark|dosentomat|tomaten|kokosmilch|brühe|gewürz|curry|pesto|pfeffer|hefe|backpulver|schokolade|chips|kekse|nüsse|mandel|senf|ketchup|couscous|soße|apfelmus|kirschen/i],['rest','Sonstiges',/$^/]];
export const grp=t=>{if(/passiert|kokosmilch|apfelmus|brühe|milchreis|risotto|sojasoße|kirschen im glas/i.test(t))return'vorrat';const x=GR.find(g=>g[2].test(t));return x?x[0]:'rest'};
export const FREQ=['Milch','Brot','Eier','Butter','Bananen','Äpfel','Nudeln','Joghurt','Windeln','Feuchttücher','Toilettenpapier'];
const UN='x|kg|g|l|ml|liter|packungen|packung|pack|pck\\.?|stück|dosen?|flaschen?|bund|becher|gläser|glas|tüten?|kisten?|beutel';
export const shopParse=t=>t.split(/\n|;|,(?!\d)/).map(x=>x.replace(/^[\s\-•*☐✓]+/,'').trim()).filter(x=>x&&!x.endsWith(':')).map(x=>{let q='',m;if(m=x.match(new RegExp(`^(\\d+(?:[.,]\\d+)?)\\s*(${UN})?\\s+(.+)$`,'i'))){q=m[1]+(m[2]&&m[2].toLowerCase()!=='x'?' '+m[2]:'');x=m[3]}else if(m=x.match(/^(.+?)\s*\(([^)]{1,20})\)$/)){x=m[1];q=m[2]}return{t:(x[0].toUpperCase()+x.slice(1)).slice(0,80),q}});

/* ---------- Freitext verstehen ---------- */
const WD=['sonntag','montag','dienstag','mittwoch','donnerstag','freitag','samstag'],MO=['januar','februar','märz','april','mai','juni','juli','august','september','oktober','november','dezember'];
const KW=[['kind',/kinderarzt|impf|\bu\d+a?\b|\bz\d\b|kinderärzt/i],['medi',/rezept|apotheke|medikament|tablett|salbe|fiebersaft|abholen.*tropfen/i],['geld',/rechnung|einreichen|beihilfe|erstatt|überweis|€|euro|steuer|abrechn/i],['kleid',/body|strampler|hose|jacke|schuh|größe|schlafsack|mütze|kleidung|socken/i],['amt',/elterngeld|elternzeit|kindergeld|kita|antrag|\bamt\b|reisepass|ausweis|teilzeit/i],['wir',/abend zu zweit|freier abend|date|sport|sauna|freunde treffen/i],['haus',/kaufen|einkauf|windel|drogerie|paket|müll|putzen|besorgen|wäsche/i],['termin',/uhr|termin|treffen|zahnarzt|friseur|arzt/i]];
const ZW={ein:1,eins:1,einer:1,einem:1,zwei:2,drei:3,vier:4,'fünf':5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,'zwölf':12}, zw=x=>+x||ZW[String(x).toLowerCase()]||0, ZN=`\\d{1,2}|${Object.keys(ZW).join('|')}`;
const PART='früh|morgens?|vormittags?|mittags?|nachmittags?|abends?|nachts?', WDS=WD.join('|'), END='(?=[\\s,.!]|$)', rx=(x,f='i')=>new RegExp(x,f);
// Liest Datum, Uhrzeit, Betrag und Wiederholung aus einem Satz und lässt den Rest als Titel stehen
export function parse(t){const T=today(),r={};let s=' '+t.trim()+' ',m,part='',pm=0;const cut=x=>s=s.replace(x,' '),two=n=>String(n).padStart(2,'0'),dow=(D(T).getDay()),next=(w,k=0)=>plus(T,(WD.indexOf(w.toLowerCase())-dow+6)%7+1+7*k);
 // Wiederholung
 if(m=s.match(rx(`\\sjeden\\s+(${WDS})s?${END}|\\s(${WDS})s${END}`))){const w=(m[1]||m[2]).toLowerCase();r.repeat='w1';r.date=WD.indexOf(w)===dow?T:next(w);cut(m[0])}
 else if(m=s.match(rx(`\\s(?:jede[nrs]?|alle)\\s+(?:(\\d+|zwei|drei|vier|sechs)\\s+)?(tage?|wochen?|monate?|quartal|halbe[ns]?\\s+jahr|jahre?)${END}|\\s(täglich|wöchentlich|monatlich|vierteljährlich|halbjährlich|jährlich)${END}`))){const n=zw(m[1])||1,u=(m[2]||m[3]).toLowerCase(),k=/^(tag|täg)/.test(u)?n===14?'w2':n===7?'w1':n===1?'d1':'':/^w/.test(u)?({1:'w1',2:'w2',4:'m1'})[n]||'':/^m/.test(u)?({1:'m1',3:'m3',6:'m6',12:'m12'})[n]||'':/^(quart|viertel)/.test(u)?'m3':/^halb/.test(u)?'m6':n===1?'m12':'';if(k){r.repeat=k;cut(m[0])}}
 // Betrag
 if(m=s.match(/\s(\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:€|euro|eur(?=\s|,))/i)){r.amount=+(/\.\d{3}/.test(m[1])?m[1].replace(/\./g,''):m[1]).replace(',','.');cut(m[0])}
 // Tag
 const fut=(mo,d,y)=>{let x=iso(new Date(y||+T.slice(0,4),mo-1,d));if(!y&&x<T)x=iso(new Date(+T.slice(0,4)+1,mo-1,d));return x},PRE='(?:spätestens\\s+)?(?:am\\s+|bis\\s+(?:zum\\s+)?|ab\\s+|vom\\s+)?',day=(d,p)=>{r.date??=d;if(p)part=p.toLowerCase();cut(m[0])};
 if(m=s.match(rx(`\\s${PRE}(\\d{1,2})\\.(\\d{1,2})\\.(\\d{4}|\\d{2})?(?=[\\s,]|$)`))){if(+m[2]<13&&+m[2]>0&&+m[1]<32&&+m[1]>0)day(fut(+m[2],+m[1],m[3]?+(m[3].length===2?'20'+m[3]:m[3]):0))}
 else if(m=s.match(rx(`\\s${PRE}(\\d{1,2})\\.?\\s*(${MO.join('|')})(?:\\s+(\\d{4}))?${END}`)))day(fut(MO.indexOf(m[2].toLowerCase())+1,+m[1],+m[3]||0));
 else if(m=s.match(rx(`\\s${PRE}(anfang|mitte|ende|im)\\s+(${MO.join('|')})${END}`))){const k=MO.indexOf(m[2].toLowerCase())+1,w=m[1].toLowerCase(),e=w==='ende'||(w==='im'&&k===+T.slice(5,7));day(e?plus(mon(fut(k,28).slice(0,8)+'01',1),-1):fut(k,w==='mitte'?15:1))}
 else if(m=s.match(rx(`\\s(?:in\\s+einem\\s+halben\\s+jahr)${END}`)))day(mon(T,6));
 else if(m=s.match(rx(`\\s${PRE}(?:nächste[nr]?\\s+|kommende[nr]?\\s+|diese[nr]?\\s+)?(${WDS})(?:\\s?(${PART}))?\\s+in\\s+(${ZN})\\s+wochen?${END}`)))day(next(m[1],zw(m[3])),m[2]);
 else if(m=s.match(rx(`\\sin\\s+(${ZN})\\s+(tag|woche|monat|jahr)(?:en|e|n)?${END}`))){const n=zw(m[1]),u=m[2].toLowerCase();day(u==='tag'?plus(T,n):u==='woche'?plus(T,7*n):mon(T,u==='jahr'?12*n:n))}
 else if(m=s.match(rx(`\\s(?:bis\\s+)?(übermorgen|morgen|heute)(?:\\s?(${PART}))?${END}`)))day(plus(T,{heute:0,morgen:1,'übermorgen':2}[m[1].toLowerCase()]),m[2]);
 else if(m=s.match(rx(`\\s${PRE}(?:nächste[nr]?\\s+|kommende[nr]?\\s+|diese[nr]?\\s+)?(${WDS})(?:\\s?(${PART}))?${END}`)))day(next(m[1]),m[2]);
 else if(m=s.match(rx(`\\s(?:am\\s+|dieses\\s+|bis\\s+zum\\s+)(nächste[ns]?\\s+)?wochenende${END}`)))day(dow===6||dow===0?m[1]?next('samstag'):T:next('samstag'));
 else if(m=s.match(rx(`\\s(?:nächste|kommende)\\s+woche${END}`)))day(next('montag'));
 else if(m=s.match(rx(`\\s(?:nächsten|kommenden)\\s+monat${END}`)))day(mon(T,1).slice(0,8)+'01');
 else if(m=s.match(/\s(Mo|Di|Mi|Do|Fr|Sa|So)\.?,?\s+(?=(?:um\s+)?\d)/))day(next(WD.find(w=>w.startsWith(m[1].toLowerCase()))));
 // Uhrzeit
 if(!part&&(m=s.match(rx(`\\s(${PART})\\s+(?=(?:um\\s+)?(?:\\d|halb|viertel|${ZN}\\s+uhr))`)))){part=m[1].toLowerCase();cut(m[0])}
 const set=(h,n,loose)=>{if(h>23||n>59)return;if(h<12&&(/^(nachmittag|abend)/.test(part)||(/^mittag/.test(part)&&h<4)||(loose&&h<7&&!/^(früh|morgen|vormittag|nacht)/.test(part))))h+=12;r.time=two(h)+':'+two(n);pm=1;cut(m[0])};
 if(m=s.match(rx(`\\s(?:von\\s+|um\\s+|ab\\s+)?(\\d{1,2})(?:[:.](\\d{2}))?(?:\\s*uhr)?\\s*(?:-|–|bis)\\s*\\d{1,2}(?:[:.]\\d{2})?\\s*uhr${END}`)))set(+m[1],+(m[2]||0));
 else if(m=s.match(rx(`\\s(?:um\\s+|ab\\s+)?(\\d{1,2})(?:[:.](\\d{2}))?\\s*uhr(?:\\s+(\\d{2}))?${END}`)))set(+m[1],+(m[2]||m[3]||0));
 else if(m=s.match(rx(`\\s(?:um\\s+|ab\\s+)?(\\d{1,2}):(\\d{2})${END}`)))set(+m[1],+m[2]);
 else if(m=s.match(rx(`\\s(?:um\\s+)?halb\\s+(${ZN})(?:\\s+uhr)?${END}`)))set((zw(m[1])+11)%12||12,30,1);
 else if(m=s.match(rx(`\\s(?:um\\s+)?(?:(\\d{1,2})\\s+(?:minuten\\s+)?|(viertel)\\s+)(nach|vor)\\s+(${ZN})(?:\\s+uhr)?${END}`))){const q=m[2]?15:+m[1],h=zw(m[4]);m[3].toLowerCase()==='nach'?set(h,q,1):set((h+11)%12||12,60-q,1)}
 else if(m=s.match(rx(`\\sum\\s+(${ZN})(?:\\s+uhr)?${END}`)))set(zw(m[1]),0,1);
 else if(m=s.match(rx(`\\s(${Object.keys(ZW).join('|')})\\s+uhr${END}`)))set(zw(m[1]),0,1);
 if(!r.time&&(m=s.match(rx(`\\s(?:am\\s+)?(${PART})\\s*$`)))&&r.date){part=m[1].toLowerCase();cut(m[0])}
 r.cat=KW.find(k=>k[1].test(t))?.[0];
 r.title=s.replace(/\s+/g,' ').replace(/^[\s,.:-]+|[\s,:-]+$/g,'').replace(/^(?:am|um|bis|ab|in|den)\s+(?=\S)|\s+(?:am|um|bis|ab|den)$/gi,'').trim();
 if(r.title&&/^[a-zäöü]/.test(r.title)&&!/^(?:iPhone|iPad)/.test(r.title))r.title=r.title[0].toUpperCase()+r.title.slice(1);
 if(part&&!pm&&r.title)r.title+=', '+({morgen:'morgens','früh':'früh',vormittag:'vormittags',mittag:'mittags',nachmittag:'nachmittags',abend:'abends',nacht:'nachts'}[part.replace(/s$/,'')]||part);
 return r}

export const FIRST=['Erstes Lächeln','Dreht sich','Erster Brei','Sitzt allein','Erster Zahn','Krabbelt','Zieht sich hoch','Erstes Wort','Erste Schritte','Durchgeschlafen','Erste Nacht woanders','Erster Schnee'];
export const DOCS=['Geburtsurkunden','Gelbes Heft und Impfpass','Mutterpass','Versicherungsunterlagen','Reisepässe und Ausweise','Steuer-IDs','Mietvertrag oder Kaufvertrag','Vollmachten und Testament'];

/* ---------- Packlisten ---------- */
export const PACK=[
 ['Wickeltasche','Windeln|Feuchttücher|Wickelunterlage|Wechselbody und Hose|Spucktuch|Müllbeutel|Wundcreme|Schnuller|Flasche und Milch|Mütze|Kleines Spielzeug'],
 ['Kinderarzt','Gelbes Heft|Impfpass|Versichertenkarte|Eure Fragen|Windel und Wechselbody|Decke|Flasche oder Snack|Lieblingstier'],
 ['Eine Nacht bei Oma und Opa','Schlafanzug|Schlafsack|Windeln für zwei Tage|Feuchttücher|Zwei Garnituren Kleidung|Lätzchen|Flaschen, Milch oder Brei|Schnuller, zwei Stück|Kuscheltier|Zahnbürste|Fieberthermometer|Notfallkarte verschicken|Gelbes Heft und Versichertenkarte|Babyphone'],
 ['Urlaub mit Baby','Ausweise für alle, auch fürs Kind|Versichertenkarten|Reisebett|Schlafsack|Kinderwagen und Trage|Autositz|Windeln für die ersten Tage|Feuchttücher|Kleidung für jeden Tag plus drei|Sonnenhut und dünne lange Kleidung|Sonnencreme|Brei, Milch, Löffel|Lätzchen|Reiseapotheke|Fieberthermometer|Babyphone|Nachtlicht|Lieblingsbuch|Kuscheltier|Ladekabel|Wäschebeutel'],
 ['Reiseapotheke','Fieberthermometer|Fiebermittel nach Absprache mit der Praxis|Kochsalz-Nasentropfen|Elektrolytlösung|Pflaster und Verband|Wunddesinfektion|Wundcreme|Zeckenkarte|Pinzette|Sonnenschutz|Eigene Dauermedikamente|Notfallnummern im Reiseland'],
 ['Kita-Start','Hausschuhe|Wechselkleidung mit Namen|Regenhose und Gummistiefel|Sonnenhut oder Mütze|Trinkflasche|Brotdose|Windeln und Feuchttücher|Kuscheltier|Foto der Familie|Bettzeug|Impfnachweis|Abholliste mit Telefonnummern|Verträge unterschrieben'],
 ['Schwimmbad','Schwimmwindeln|Badekleidung|Zwei Handtücher|Bademantel oder Kapuzentuch|Duschzeug ohne Duft|Mütze für danach|Snack und Trinken|Wickelunterlage|Badeschuhe|Beutel für Nasses'],
 ['Krankenhaustasche zur Geburt','Mutterpass|Ausweis und Versichertenkarte|Bequeme Kleidung|Stilleinlagen|Hausschuhe und warme Socken|Kulturbeutel|Ladekabel mit langem Kabel|Snacks und Trinken|Zwei Bodys in 56 und 62|Strampler, Jäckchen, Mütze|Decke|Babyschale im Auto|Familienstammbuch oder Geburtsurkunden|Etwas zum Anziehen für den Vater']
];
export const EVERY={'Müll rausstellen':'w1','Betten beziehen':'w2','Filter reinigen':'m3','Altglas':'m1','Hausapotheke prüfen':'m6','Dauermedikation':''};
export const TAKE=['Gelbes Heft','Impfpass','Versichertenkarte','Windel und Wechselbody'];

/* ---------- Briefe ---------- */
const dl=s=>s?new Date(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8)).toLocaleDateString('de-DE',{day:'numeric',month:'long',year:'numeric'}):'[Datum]';
export const BRIEF=[
 ['Elternzeit anmelden','An den Arbeitgeber, 7 Wochen vor Beginn, ab dem dritten Geburtstag 13 Wochen',x=>`Anmeldung von Elternzeit

Sehr geehrte Damen und Herren,

hiermit melde ich Elternzeit für mein Kind ${x.kind||'[Name]'}, geboren am ${dl(x.geb)}, an.

Zeitraum: ${dl(x.start)} bis ${dl(x.ende)}

Weitere Elternzeit innerhalb der ersten zwei Jahre ab Beginn plane ich derzeit nicht.

Bitte bestätigen Sie mir den Eingang dieses Schreibens und den Zeitraum der Elternzeit.

Mit freundlichen Grüßen
${x.ich||'[Name]'}`,'Für Kinder, die ab dem 1. Mai 2025 geboren sind, reicht Textform, also auch eine E-Mail. Bei früher geborenen Kindern braucht es einen Brief mit Unterschrift.'],
 ['Teilzeit während der Elternzeit','Bis 32 Stunden pro Woche im Monatsdurchschnitt',x=>`Antrag auf Teilzeit während der Elternzeit

Sehr geehrte Damen und Herren,

während meiner Elternzeit vom ${dl(x.start)} bis ${dl(x.ende)} möchte ich in Teilzeit arbeiten.

Beginn: [Datum]
Umfang: [Stunden] Stunden pro Woche
Gewünschte Verteilung: [Tage und Uhrzeiten]

Über eine Bestätigung oder ein kurzes Gespräch freue ich mich.

Mit freundlichen Grüßen
${x.ich||'[Name]'}`,'Es gelten dieselben Vorlaufzeiten wie bei der Elternzeit: 7 oder 13 Wochen.'],
 ['Teilzeit nach der Rückkehr','Spätestens drei Monate vor Beginn, § 8 TzBfG',x=>`Antrag auf Verringerung der Arbeitszeit

Sehr geehrte Damen und Herren,

nach dem Ende meiner Elternzeit am ${dl(x.ende)} möchte ich meine Arbeitszeit nach § 8 TzBfG verringern.

Beginn: [Datum, mindestens drei Monate ab heute]
Umfang: [Stunden] Stunden pro Woche
Gewünschte Verteilung: [Tage und Uhrzeiten]

Gern bespreche ich die Einzelheiten mit Ihnen.

Mit freundlichen Grüßen
${x.ich||'[Name]'}`,'Voraussetzung sind mehr als sechs Monate im Betrieb und in der Regel mehr als 15 Beschäftigte.'],
 ['Kind krank, ich bleibe zu Hause','Kurz an die Arbeit',x=>`Guten Morgen,

mein Kind ist krank und muss betreut werden. Ich kann heute nicht kommen, voraussichtlich bis [Tag]. Die ärztliche Bescheinigung reiche ich nach.

Dringend ist: [Aufgabe, Übergabe an]

Viele Grüße
${x.ich||'[Name]'}`,''],
 ['Erstattung nachfragen','An Krankenversicherung oder Beihilfe',x=>`Nachfrage zu eingereichten Rechnungen

Sehr geehrte Damen und Herren,

am [Datum] habe ich folgende Rechnungen eingereicht und bisher keine Abrechnung erhalten:

${x.rech||'[Rechnung, Betrag]'}

Versichertennummer: [Nummer]

Bitte teilen Sie mir den Stand mit oder sagen Sie mir, falls noch Unterlagen fehlen.

Mit freundlichen Grüßen
${x.ich||'[Name]'}`,''],
 ['Nach einem Kitaplatz fragen','An die Leitung',x=>`Betreuungsplatz für ${x.kind||'[Name]'}

Guten Tag,

wir suchen für ${x.kind||'[Name]'}, geboren am ${dl(x.geb)}, einen Betreuungsplatz ab [Monat und Jahr]. Angemeldet sind wir bereits über [Portal oder Stadt].

Gibt es eine Möglichkeit, die Einrichtung kennenzulernen? Wir sind zeitlich flexibel und freuen uns über einen Terminvorschlag.

Herzliche Grüße
${x.ich||'[Name]'}`,'']
];
