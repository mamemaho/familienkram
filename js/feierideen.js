// Vorschläge für Geburtstage: Essen nach Uhrzeit, Deko nach Motto, Spiele nach Alter, Checkliste.
// Mengen: Verbraucherzentrale (12 bis 15 Häppchen, 400 bis 500 ml Suppe je Person), Kuchen und Getränke als Faustwerte.
// Alter: b bis 2, k bis 6, s bis 12, g ab 13. Tageszeit: br Brunch, mi Mittag, ka Kaffee, ab Abend, sn zwischendurch
export const SLOT={br:['Brunch','zum Frühstück bis in den Mittag'],mi:['Mittagessen','über Mittag'],ka:['Kaffee und Kuchen','am Nachmittag'],ab:['Abendessen','zum Abend'],sn:['Zum Knabbern','zwischendurch']};
// p Portionen je Rezept, e Einheit, g nur ganze Bleche und Formen, bei Beilage, m Monate, d nur draußen, a passt für
export const GERICHT={
 broetchen:{n:'Brötchen, Käse und Marmelade',s:'br',p:4,z:['8 Brötchen','200 g Käse in Scheiben','100 g Butter','1 Glas Marmelade','200 g Frischkäse'],t:'Beim Bäcker vorbestellen und morgens abholen'},
 ruehrei:{n:'Rührei',s:'br',p:4,z:['8 Eier','100 ml Milch','1 EL Butter','1 Bund Schnittlauch'],t:'Erst machen, wenn alle da sind. Für kleine Kinder ganz durchgaren'},
 pfann:{n:'Pfannkuchen-Röllchen',s:'br mi',p:4,z:['250 g Mehl','500 ml Milch','4 Eier','200 g Frischkäse','200 g Apfelmus'],t:'Am Abend vorher backen, kalt rollen und in Stücke schneiden'},
 joghurt:{n:'Joghurt mit Früchten',s:'br',bei:1,p:6,z:['1 kg Naturjoghurt','500 g Beeren','150 g Haferflocken'],t:'In kleine Gläser füllen, dann kleckert weniger'},
 marmor:{n:'Marmorkuchen',s:'ka br',g:1,p:14,e:'Stücke',z:['250 g Butter','200 g Zucker','4 Eier','400 g Mehl','1 Pck. Backpulver','150 ml Milch','3 EL Kakao'],t:'Hält sich, am besten am Vortag backen'},
 blech:{n:'Zitronenkuchen vom Blech',s:'ka',g:1,p:20,e:'Stücke',z:['350 g Butter','300 g Zucker','6 Eier','350 g Mehl','1 Pck. Backpulver','3 Zitronen','200 g Puderzucker'],t:'Reicht für viele und lässt sich mit dem Motto verzieren'},
 muffins:{n:'Muffins',s:'ka br sn',g:1,p:12,e:'Stück',z:['250 g Mehl','2 TL Backpulver','120 g Zucker','2 Eier','100 ml Sonnenblumenöl','200 g Naturjoghurt','150 g Beeren'],t:'Jedes Kind hat seins, niemand muss schneiden'},
 banane:{n:'Bananen-Haferkuchen ohne Zucker',s:'ka br',g:1,p:12,e:'Stücke',a:'b k',z:['4 Bananen, sehr reif','250 g zarte Haferflocken','3 Eier','100 ml Milch','2 TL Backpulver','1 TL Zimt','100 g Apfelmus'],t:'Weich, süß nur durch Obst. Passt auch für die Kleinsten'},
 kaese:{n:'Käsekuchen',s:'ka',g:1,p:12,e:'Stücke',z:['1 kg Magerquark','150 g Butter','150 g Zucker','4 Eier','1 Pck. Vanillepuddingpulver','200 g Mehl'],t:'Am Vortag backen, er muss ganz auskühlen'},
 erdbeer:{n:'Erdbeer-Obstboden',s:'ka',g:1,p:12,e:'Stücke',m:[5,6,7],z:['1 Biskuitboden','1 kg Erdbeeren','1 Pck. Tortenguss','200 g Schlagsahne'],t:'Erst am Tag selbst belegen'},
 waffeln:{n:'Waffeln',s:'ka',p:5,z:['125 g Butter','100 g Zucker','3 Eier','250 g Mehl','250 ml Milch','200 g Apfelmus'],t:'Duftet schön, aber jemand steht am Eisen'},
 obst:{n:'Obstteller',s:'ka br sn',bei:1,p:4,z:['2 Äpfel','2 Bananen','250 g Weintrauben','2 Mandarinen'],t:'Trauben für Kinder unter vier längs vierteln'},
 melone:{n:'Melone in Stücken',s:'ka mi ab sn',bei:1,m:[6,7,8,9],p:8,z:['1 Wassermelone'],t:'Kühlen, klein schneiden, fertig'},
 nudeln:{n:'Nudeln mit Tomatensoße',s:'mi ab',p:4,z:['400 g Nudeln','500 g passierte Tomaten','1 Zwiebel','1 EL Olivenöl','100 g Parmesan'],t:'Geht bei Kindern fast immer. Soße am Vortag kochen'},
 pizza:{n:'Pizza vom Blech',s:'mi ab',p:6,z:['2 Rollen Pizzateig','400 g passierte Tomaten','300 g geriebener Käse','2 Paprika','200 g Champignons'],t:'Kinder können selbst belegen, das ist gleich ein Spiel'},
 suppe:{n:'Kartoffelsuppe',s:'mi ab',m:[1,2,3,4,10,11,12],p:6,z:['1500 g Kartoffeln','3 Möhren','1 Stange Lauch','1500 ml Gemüsebrühe','200 g Schlagsahne','1 Baguette'],t:'Am Vortag kochen, nur noch warm machen'},
 chili:{n:'Chili, auch ohne Fleisch',s:'ab mi',a:'s g',p:6,z:['400 g rote Linsen','2 Dosen Kidneybohnen','1 Dose Mais','800 g stückige Tomaten','2 Zwiebeln','2 Paprika','1 Baguette'],t:'Schmeckt am zweiten Tag besser, also vorkochen'},
 wurst:{n:'Würstchen und Kartoffelsalat',s:'ab mi',p:4,z:['8 Wiener Würstchen','1 kg Kartoffeln','4 Gewürzgurken','1 Zwiebel','200 g Naturjoghurt','2 EL Senf'],t:'Würstchen für Kinder unter vier längs vierteln, nicht in Scheiben'},
 grill:{n:'Grillen',s:'ab mi',d:1,m:[4,5,6,7,8,9,10],p:4,z:['8 Bratwürste','4 Maiskolben','200 g Grillkäse','2 Baguettes','1 Flasche Ketchup','1 Beutel Grillkohle'],t:'Kinder mit zwei großen Schritten Abstand, einer bleibt immer am Grill'},
 wraps:{n:'Wraps in Scheiben',s:'mi ab sn',p:4,z:['8 Wraps','300 g Frischkäse','1 Salatgurke','2 Möhren','150 g Käse in Scheiben'],t:'Am Morgen rollen, einwickeln und kalt stellen'},
 haeppchen:{n:'Häppchenplatte',s:'ab',a:'s g',p:4,z:['1 Baguette','200 g Käse','150 g Schinken','250 g Kirschtomaten','1 Salatgurke','150 g Oliven','200 g Hummus'],t:'Als ganzes Essen 12 bis 15 Häppchen pro Person'},
 raclette:{n:'Raclette',s:'ab',a:'s g',m:[1,2,3,10,11,12],p:4,z:['800 g Raclettekäse','1200 g Kartoffeln','250 g Champignons','2 Paprika','1 Dose Mais','1 Glas Gewürzgurken'],t:'Kaum Vorbereitung, alle sitzen lange zusammen. Heiß, Kinder nicht daneben'},
 nudelsalat:{n:'Nudelsalat',s:'mi ab',bei:1,p:6,z:['500 g Nudeln','250 g Kirschtomaten','1 Dose Mais','1 Salatgurke','200 g Naturjoghurt'],t:'Am Vortag machen, kurz vorher noch einmal abschmecken'},
 salat:{n:'Grüner Salat',s:'mi ab',bei:1,a:'s g',p:6,z:['2 Köpfe Salat','1 Salatgurke','250 g Kirschtomaten'],t:'Soße extra stellen'},
 sticks:{n:'Gemüsesticks mit Dip',s:'mi ab sn br',bei:1,p:6,z:['4 Möhren','1 Salatgurke','2 Paprika','250 g Quark'],t:'Rohe Möhre für Kinder unter vier fein raspeln oder weich dünsten'},
 brezel:{n:'Brezeln und Laugenstangen',s:'sn ab ka',bei:1,p:6,z:['6 Laugenbrezeln'],t:'Ideal, wenn der Kuchen schon eine Weile her ist'},
 cracker:{n:'Cracker und Käsewürfel',s:'sn ab',bei:1,p:6,z:['2 Pck. Cracker','300 g Käse'],t:''},
 popcorn:{n:'Popcorn',s:'sn',bei:1,a:'s g',p:6,z:['150 g Popcornmais'],t:'Nicht für Kinder unter vier, sie können sich daran verschlucken'}
};
// Reihenfolge, in der vorgeschlagen wird. Es gewinnt, was zu Alter, Jahreszeit und Ort passt
export const ZUERST={br:['broetchen','pfann','ruehrei','obst'],mi:['grill','suppe','nudeln','pizza','sticks','salat'],ka:['banane','erdbeer','marmor','blech','muffins','obst'],ab:['grill','raclette','pizza','chili','nudeln','salat','sticks'],sn:['wraps','sticks','brezel','melone','obst']};

/* ---------- Motto und Deko ---------- */
// n Name, f Farben, d Deko, k Kuchen, g Mitgebsel, a passt für
export const MOTTO={
 bunt:{n:'Bunt gemischt',f:['#ff7d9c','#ffcb3d','#5fbfa9'],d:['Bunte Papiergirlanden','Luftschlangen','Bunte Servietten'],k:'Mit bunten Streuseln',g:'Seifenblasen und ein Sticker'},
 regen:{n:'Regenbogen',f:['#e8553d','#ffcb3d','#4b9be0'],d:['Krepppapier in sechs Farben','Wolken aus Watte','Bunte Trinkbecher'],k:'Obst in Regenbogenfarben legen',g:'Straßenkreide',a:'b k s'},
 wald:{n:'Waldtiere',f:['#7a9a5b','#c98a4b','#f1e3c8'],d:['Äste und Zapfen aus dem Wald','Tischläufer aus Packpapier','Servietten in Grün'],k:'Schokokuchen mit Fuchsgesicht',g:'Samentütchen und ein Holztier',a:'b k s'},
 bauer:{n:'Bauernhof',f:['#d9553f','#f3d27a','#8cb369'],d:['Strohsterne oder etwas Stroh','Karierte Tischdecke','Spieltiere auf den Tisch'],k:'Kuchen mit grüner Kokoswiese',g:'Tierfigur',a:'b k'},
 safari:{n:'Safari',f:['#d9a441','#5b8c5a','#8a5a2b'],d:['Große Blätter aus grünem Papier','Servietten mit Tiermuster','Spieltiere auf den Tisch'],k:'Zebrakuchen aus hellem und dunklem Teig',g:'Tierfigur und Fernglas aus Papprollen',a:'b k s'},
 meer:{n:'Unter dem Meer',f:['#2f8fbf','#7fd6c2','#ff9d7a'],d:['Blaue Tischdecke','Fische aus Tonpapier','Muscheln'],k:'Blauer Guss mit Keksfischen',g:'Muschel und Seifenblasen',a:'b k s'},
 bau:{n:'Baustelle',f:['#ffb703','#2a2a2a','#e76f51'],d:['Absperrband','Gelbe Pappteller','Pylonen aus Papier'],k:'Schokokuchen als Erdhaufen mit Bagger',g:'Kleines Fahrzeug',a:'k s'},
 feuer:{n:'Feuerwehr',f:['#d62828','#f7b733','#f4f1ee'],d:['Rote Tischdecke','Flammen aus Tonpapier','Weiße Teller'],k:'Rechteckiger Kuchen als rotes Auto',g:'Trillerpfeife oder Sticker',a:'k s'},
 dino:{n:'Dinos',f:['#5b8c5a','#b5c99a','#e09f3e'],d:['Fußspuren aus Papier zur Tür','Grüne Girlande','Steine und Blätter'],k:'Grüner Kuchen mit Vulkan aus Muffin',g:'Dinofigur',a:'k s'},
 all:{n:'Weltraum',f:['#22305f','#8b7fd6','#ffd166'],d:['Schwarze Tischdecke','Sterne zum Aufhängen','Alufolie'],k:'Runder Kuchen als Mond',g:'Leuchtstern',a:'k s'},
 zauber:{n:'Zauberwelt',f:['#7b4fb8','#f3a6d0','#ffd166'],d:['Lila Tischdecke','Goldene Sterne','Zauberstäbe aus Stöcken'],k:'Muffins mit goldenen Sternen',g:'Zauberstab',a:'k s'},
 blumen:{n:'Blumenwiese',f:['#f48fb1','#a5c882','#fff1b8'],d:['Frische Blumen in kleinen Gläsern','Papierblumen','Helle Servietten'],k:'Mit essbaren Blüten',g:'Samentütchen'},
 sport:{n:'Ballspiele',f:['#2a9d4a','#f4f4f4','#264653'],d:['Grüne Tischdecke mit weißen Linien','Wimpelkette','Pappbecher in Teamfarben'],k:'Grüner Kuchen als Spielfeld',g:'Springball',a:'s g'},
 garten:{n:'Gartenfest',f:['#8cb369','#f4e285','#fbeedb'],d:['Lichterkette','Windlichter','Blumen in Einmachgläsern'],k:'Obstkuchen',g:'',a:'g'},
 gold:{n:'Schwarz und Gold',f:['#2a2430','#d4a937','#f6efe2'],d:['Goldene Zahl zum Aufhängen','Schwarze Servietten','Kerzen'],k:'Torte mit goldener Zahl',g:'',a:'g'},
 bilder:{n:'Zeitreise',f:['#b08968','#e6ccb2','#7f5539'],d:['Alte Fotos abziehen','Wäscheklammern und Schnur','Kerzen'],k:'Der Lieblingskuchen von früher',g:'',a:'g'},
 schlicht:{n:'Schlicht',f:['#e9e2d6','#b7c4b1','#ffffff'],d:['Weiße Tischdecke','Zweige in einer Vase','Einfarbige Servietten'],k:'Ganz ohne Schmuck',g:'Ein Buch für alle'}
};
// Grundausstattung: [Schlüssel, Text, passt für, Menge(E,K,Alter)]
export const DEKO=[
 ['kerzen','Geburtstagskerzen','bksg',(E,K,a)=>a&&a<=20?`${a} Stück`:''],
 ['girlande','Girlande mit Namen','bksg'],
 ['zahl','Große Zahl für die Wand','bksg',(E,K,a)=>a?String(a):''],
 ['teller','Teller, Becher und Servietten','bksg',(E,K)=>`für ${E+K}`],
 ['ballon','Luftballons','ksg',(E,K)=>`${Math.min(30,Math.max(8,K*2+4))} Stück`],
 ['krone','Krone für das Geburtstagskind','bks'],
 ['fotos','Fotos vom ersten Jahr aufhängen','1',()=>'12 Bilder'],
 ['fuss','Hand- und Fußabdruck als Andenken','1'],
 ['decke','Krabbeldecke und ruhige Ecke','b'],
 ['fotowand','Fotoecke mit Hüten und Brillen','sg'],
 ['licht','Lichterkette','sg'],
 ['musik','Musikliste zusammenstellen','ksg'],
 ['gast','Gästebuch oder Karten für Wünsche','bg']
];
/* ---------- Spiele ---------- */
// n Name, t so geht es, m Minuten, a Alter, o d draußen oder h drinnen, z Material
export const SPIEL={
 blasen:{n:'Seifenblasen',t:'Einer pustet, alle fangen. Geht auch mit Einjährigen.',m:10,a:'bk',z:['Seifenblasen']},
 tunnel:{n:'Krabbelparcours',t:'Kissen, Karton mit zwei Öffnungen, Decke über den Stühlen.',m:15,a:'b',o:'h'},
 fuehl:{n:'Entdeckerkiste',t:'Tücher, Holzlöffel, Schüsseln, Bälle. Nichts, was in den Mund passt.',m:15,a:'b'},
 lied:{n:'Lieder und Fingerspiele',t:'Fünf Minuten im Kreis, dann ist es auch gut.',m:10,a:'bk'},
 wasser:{n:'Planschen und Gießen',t:'Wanne mit wenig Wasser, Becher, Siebe. Ein Erwachsener sitzt immer direkt daneben.',m:20,a:'bk',o:'d',mo:[6,7,8]},
 topf:{n:'Topfschlagen',t:'Augen verbinden, unter dem Topf wartet eine Kleinigkeit.',m:15,a:'k',o:'h',z:['Kleine Preise fürs Topfschlagen']},
 stopp:{n:'Stopptanz',t:'Musik aus, alle stehen still. Niemand scheidet aus.',m:10,a:'ks'},
 schatz:{n:'Schatzsuche',t:'Fünf bis acht Hinweise, Bilder für die Kleinen, Rätsel für die Großen. Am Ende die Mitgebsel.',m:40,a:'ks',z:['Schatzkiste oder Schuhkarton']},
 eier:{n:'Eierlauf',t:'Mit Löffel und Kartoffel statt Ei, dann bleibt es heil.',m:10,a:'ks',o:'d'},
 dosen:{n:'Dosenwerfen',t:'Zehn leere Dosen, drei Socken als Bälle.',m:15,a:'ks'},
 malen:{n:'Tischdecke bemalen',t:'Packpapier auf den Tisch, Stifte dazu. Gut zum Ankommen, wenn noch nicht alle da sind.',m:20,a:'ks',z:['Packpapier','Buntstifte']},
 schmink:{n:'Schminken',t:'Punkt auf die Nase reicht. Vorher fragen, wer mag.',m:20,a:'ks',z:['Kinderschminke']},
 stuhl:{n:'Stühle-Tanz für alle',t:'Es fällt ein Stuhl weg, aber kein Kind: Alle müssen sich quetschen.',m:10,a:'ks',o:'h'},
 staffel:{n:'Staffellauf mit Verkleiden',t:'Hut, Schal, große Schuhe an, rennen, abgeben.',m:15,a:'s',o:'d'},
 wer:{n:'Wer bin ich?',t:'Name auf der Stirn, nur Ja- und Nein-Fragen.',m:20,a:'sg',z:['Haftnotizen']},
 perlen:{n:'Armbänder knüpfen',t:'Gibt gleich ein Mitgebsel. Perlen von kleinen Geschwistern fernhalten.',m:30,a:'s',z:['Perlen und Gummiband']},
 quiz:{n:'Quiz über das Geburtstagskind',t:'Zehn Fragen, zwei Gruppen. Jeder Gast bringt eine Frage mit.',m:25,a:'g'},
 fotos:{n:'Bilderrunde von früher',t:'Jeder schickt vorher ein Foto und erzählt dazu.',m:25,a:'g'},
 karten:{n:'Karten für später',t:'Alle schreiben einen Wunsch, gelesen wird erst nächstes Jahr.',m:15,a:'bg',z:['Karten und Stifte']},
 boule:{n:'Boule oder Wurfspiel im Garten',t:'Läuft nebenher, jeder kann einsteigen.',m:40,a:'g',o:'d'},
 brett:{n:'Spielrunde am Tisch',t:'Etwas mit kurzen Regeln, das auch zu acht geht.',m:45,a:'g'}
};
export const SPZUERST={b:['blasen','tunnel'],k:['malen','stopp','topf','schatz'],s:['malen','schatz','stuhl','staffel'],g:['quiz','fotos']};
/* ---------- Was wann zu tun ist ---------- */
// [Schlüssel, Tage vorher, Text, Hinweis]
export const TUN=[
 ['ort',60,'Tag, Uhrzeit und Ort festlegen',''],
 ['liste',42,'Gäste eintragen',''],
 ['einl',21,'Einladung verschicken','Zwei bis drei Wochen vorher passt gut'],
 ['motto',18,'Motto aussuchen',''],
 ['hilfe',14,'Jemanden zum Helfen fragen','Eine Person nur für Kaffee, Müll und Fotos'],
 ['gesch',14,'Geschenk besorgen',''],
 ['deko',10,'Deko besorgen',''],
 ['nach',7,'Nachfragen, wer noch nicht geantwortet hat',''],
 ['allerg',7,'Nach Allergien fragen','Bei jedem Gast lässt sich das eintragen'],
 ['kauf',3,'Einkaufen',''],
 ['wetter',2,'Wetter ansehen und Plan für drinnen machen',''],
 ['vorb',1,'Backen und vorkochen',''],
 ['haeng',1,'Aufhängen und Tisch vorbereiten',''],
 ['foto',1,'Handy laden, Kerzen und Feuerzeug bereitlegen',''],
 ['dank',-2,'Danke sagen und Fotos schicken','']
];
