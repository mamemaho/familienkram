// Rezepte: mitgelieferte Gerichte, Zutaten lesen, umrechnen und zusammenzählen, eingefügten Text sortieren.
// Reine Rechnerei ohne Oberfläche, damit sie sich einzeln prüfen lässt.
// Felder: n Name, k Bild, t Minuten gesamt, a davon Arbeit, p Portionen, z Zutaten, s Schritte, m passende Mahlzeiten,
//         v ohne Fleisch, f zum Einfrieren, h mit einer Hand zu essen, b [ab Lebensmonat, so isst das Baby mit], l frisch zubereiten

/* ---------- Für Mama und Papa ---------- */
const E={
bolo:{n:'Spaghetti Bolognese',k:'nudeln',o:{s:'#c9402e',d:'basil kaese'},t:35,f:1,z:'250 g Spaghetti|300 g Rinderhackfleisch|1 Dose gehackte Tomaten|1 Zwiebel|2 Möhren|1 EL Tomatenmark|2 EL Olivenöl|1 TL Oregano|30 g Parmesan|Salz|Pfeffer',
 s:'Zwiebel und Möhren fein würfeln und im Öl 5 Minuten andünsten.|Hackfleisch dazugeben und krümelig braten, bis nichts mehr rosa ist.|Tomatenmark kurz mitrösten, Tomaten und Oregano dazu. 20 Minuten leise köcheln lassen.|Spaghetti nach Packung kochen. Soße mit Salz und Pfeffer abschmecken, Parmesan darüber.',
 b:[10,'Soße vor dem Salzen abnehmen, die Nudeln klein schneiden und beides etwas zerdrücken.']},
ofenfeta:{n:'Ofengemüse mit Feta',k:'blech',o:{d:'kart paprika zucchini feta kraut'},t:45,a:10,v:1,z:'500 g Kartoffeln|1 Paprika|1 Zucchini|1 rote Zwiebel|200 g Feta|3 EL Olivenöl|1 TL Oregano|Salz|Pfeffer',
 s:'Ofen auf 200 °C Umluft vorheizen.|Kartoffeln in dünne Spalten schneiden, Paprika, Zucchini und Zwiebel in große Stücke.|Auf dem Blech mit Öl, Oregano, Salz und Pfeffer mischen und 25 Minuten backen.|Feta darüberbröseln und noch 10 Minuten backen.',
 b:[10,'Eine Ecke vom Blech ungewürzt lassen. Weiches Gemüse in Stücken zum Greifen geben oder zerdrücken. Feta ist zu salzig.']},
kartsuppe:{n:'Kartoffelsuppe mit Würstchen',k:'suppe',o:{s:'#f0cf7c',g:'#d3124a',d:'moehre wurst kraut'},t:35,f:1,z:'600 g Kartoffeln|2 Möhren|1 Stange Lauch|700 ml Gemüsebrühe|4 Wiener Würstchen|1 EL Rapsöl|1 Prise Muskat|Salz|Pfeffer',
 s:'Kartoffeln und Möhren schälen und würfeln. Lauch in Ringe schneiden und gründlich waschen.|Alles im Öl kurz andünsten, Brühe dazugießen und 20 Minuten weich kochen.|Die Hälfte zerstampfen, mit Muskat, Salz und Pfeffer abschmecken.|Würstchen in der Suppe 5 Minuten heiß werden lassen, nicht mehr kochen.',
 b:[10,'Das Gemüse erst in Wasser garen und eine Portion zerdrücken. Brühe und Würstchen kommen danach in den Topf, beides ist zu salzig.']},
pfannk:{n:'Pfannkuchen mit Apfelmus',k:'pfannkuchen',o:{d:'mus'},t:25,v:1,z:'200 g Mehl|3 Eier|350 ml Milch|1 Prise Salz|2 EL Rapsöl|1 Glas Apfelmus',
 s:'Mehl, Eier, Milch und Salz glatt rühren und 10 Minuten quellen lassen.|Etwas Öl in der Pfanne erhitzen, eine Kelle Teig hineingeben und schwenken.|Von jeder Seite etwa 2 Minuten goldbraun backen.|Mit Apfelmus servieren.',
 b:[10,'Ohne Salz backen, ganz durchgaren und in weiche Streifen schneiden. Dazu Apfelmus ohne Zucker.']},
linsen:{n:'Linsensuppe',k:'suppe',o:{s:'#e8913a',g:'#ffcb3d',d:'sahne kraut'},t:25,v:1,f:1,z:'200 g rote Linsen|2 Möhren|1 Zwiebel|1 Dose Kokosmilch|500 ml Gemüsebrühe|1 TL Currypulver|1 EL Rapsöl|½ Zitrone|Salz',
 s:'Zwiebel und Möhren würfeln und im Öl 5 Minuten andünsten, Curry kurz mitrösten.|Linsen abspülen, mit Brühe und Kokosmilch dazugeben und 15 Minuten köcheln lassen.|Nach Wunsch pürieren. Mit Zitronensaft und Salz abschmecken.',
 b:[10,'Linsen und Möhren zuerst in Wasser weich kochen, eine Portion abnehmen und fein zerdrücken. Brühe und Curry kommen erst danach dazu.']},
lachs:{n:'Lachs mit Kartoffeln und Brokkoli',k:'teller',o:{d:'lachs kart brok'},t:30,z:'300 g Lachsfilet|500 g Kartoffeln|1 Brokkoli|1 Zitrone|1 EL Butter|1 EL Rapsöl|Salz|Pfeffer',
 s:'Kartoffeln schälen, halbieren und in Salzwasser 20 Minuten kochen.|Brokkoli in Röschen teilen und die letzten 7 Minuten zu den Kartoffeln geben.|Lachs im Öl bei mittlerer Hitze auf jeder Seite etwa 4 Minuten braten, bis er innen nicht mehr glasig ist.|Mit Butter und Zitrone servieren.',
 b:[5,'Ein Stück Kartoffel, Brokkoli und Lachs ohne Salz garen, auf Gräten prüfen und mit 1 EL Rapsöl pürieren. Ab dem 10. Monat reicht Zerdrücken.']},
curry:{n:'Gemüse-Curry mit Reis',k:'curry',o:{s:'#efb02e',d:'brok paprika moehre'},t:30,v:1,z:'150 g Reis|1 Dose Kokosmilch|1 EL Currypaste|1 Paprika|½ Brokkoli|2 Möhren|1 EL Sojasoße|1 EL Rapsöl|½ Limette',
 s:'Reis nach Packung kochen.|Möhren in Scheiben, Paprika in Streifen schneiden, Brokkoli in Röschen teilen.|Currypaste im Öl kurz anrösten, Kokosmilch und Gemüse dazugeben und 12 Minuten köcheln lassen.|Mit Sojasoße und Limettensaft abschmecken und mit dem Reis servieren.',
 b:[10,'Etwas Gemüse ohne Currypaste weich garen und mit Reis und 1 TL Rapsöl zerdrücken.']},
pesto:{n:'Nudeln mit Pesto und Erbsen',k:'penne',o:{s:'#7fb24a',d:'erbse kaese'},t:15,v:1,z:'250 g Nudeln|150 g TK-Erbsen|4 EL Pesto|30 g Parmesan',
 s:'Nudeln nach Packung kochen, die Erbsen die letzten 4 Minuten mitkochen.|Eine Tasse Nudelwasser auffangen, dann abgießen.|Pesto mit etwas Nudelwasser verrühren und untermischen. Parmesan darüber.',
 b:[10,'Ohne Salz kochen. Ein paar Nudeln und Erbsen vor dem Pesto abnehmen, zerdrücken und 1 TL Rapsöl dazugeben.']},
wraps:{n:'Wraps zum Selbstbelegen',k:'wrap',o:{d:'huhn'},t:20,h:1,z:'4 Wraps|250 g Hähnchenbrust|1 Salatherz|½ Gurke|2 Tomaten|100 g Frischkäse|1 TL Paprikapulver|1 EL Rapsöl|Salz',
 s:'Hähnchen in Streifen schneiden, mit Paprika und Salz würzen und im Öl 6 bis 8 Minuten ganz durchbraten.|Salat, Gurke und Tomaten klein schneiden.|Wraps kurz in der Pfanne erwärmen, mit Frischkäse bestreichen, belegen und fest einrollen.',
 b:[10,'Ein paar Streifen Hähnchen ohne Gewürze durchbraten und fein zupfen. Dazu ein weiches Stück Wrap mit Frischkäse.']},
blechhahn:{n:'Hähnchen vom Blech',k:'blech',o:{d:'keule kart moehre zitrone kraut'},t:60,a:15,z:'4 Hähnchenunterkeulen|500 g Kartoffeln|3 Möhren|1 Zitrone|2 Zweige Rosmarin|3 EL Olivenöl|1 TL Paprikapulver|Salz|Pfeffer',
 s:'Ofen auf 180 °C Umluft vorheizen.|Kartoffeln und Möhren in Stücke schneiden und mit der Hälfte vom Öl auf dem Blech verteilen.|Keulen mit dem übrigen Öl, Paprika, Salz und Pfeffer einreiben, mit Zitronenscheiben und Rosmarin darauflegen.|45 Minuten backen, bis beim Einstechen am Knochen klarer Saft austritt.',
 b:[10,'Eine Keule und etwas Gemüse ungewürzt an den Rand legen. Fleisch ganz vom Knochen lösen, fein zupfen und mit dem Gemüse zerdrücken.']},
spaetzle:{n:'Käsespätzle',k:'pfanne',o:{d:'spatz zwiebel kraut'},t:25,v:1,z:'400 g Spätzle|150 g Bergkäse|2 Zwiebeln|2 EL Butter|1 Salatherz|Pfeffer',
 s:'Zwiebeln in Ringe schneiden und in der Butter 15 Minuten langsam goldbraun braten.|Spätzle nach Packung erwärmen, Käse reiben.|Spätzle und Käse in einer großen Pfanne schichten und schmelzen lassen, Zwiebeln darüber.|Mit Pfeffer würzen, Salat dazu.'},
fischst:{n:'Fischstäbchen mit Püree',k:'teller',o:{d:'staeb pueree erbsen'},t:30,z:'10 Fischstäbchen|600 g Kartoffeln|150 ml Milch|200 g TK-Erbsen|1 EL Butter|1 Prise Muskat|Salz',
 s:'Kartoffeln schälen, würfeln und 20 Minuten weich kochen.|Fischstäbchen nach Packung im Ofen oder in der Pfanne zubereiten.|Erbsen 5 Minuten garen.|Kartoffeln abgießen, mit warmer Milch und Butter stampfen, mit Muskat und Salz abschmecken.',
 b:[10,'Kartoffeln und Erbsen vor dem Salzen abnehmen und zerdrücken. Statt Fischstäbchen ein kleines Stück Seelachs ohne Gräten durchgaren.']},
chili:{n:'Chili',k:'suppe',o:{s:'#b8351f',g:'#3a86bf',d:'bohne mais sahne kraut'},t:40,f:1,z:'300 g Rinderhackfleisch|1 Dose Kidneybohnen|1 Dose gehackte Tomaten|1 Dose Mais|1 Paprika|1 Zwiebel|1 TL Kreuzkümmel|1 TL Paprikapulver|1 Prise Chilipulver|150 g Reis|1 EL Rapsöl|Salz',
 s:'Zwiebel und Paprika würfeln, im Öl andünsten, Hackfleisch krümelig braten.|Gewürze kurz mitrösten, Tomaten dazugeben und 15 Minuten köcheln lassen.|Bohnen und Mais abspülen, dazugeben und noch 10 Minuten köcheln.|Währenddessen Reis kochen. Chili mit Salz abschmecken.',
 b:[10,'Vor Salz und Chili eine Portion abnehmen, Bohnen und Mais gut zerdrücken und mit weichem Reis mischen.']},
risotto:{n:'Risotto mit Pilzen',k:'reis',o:{d:'pilz kraut kaese'},t:35,v:1,z:'200 g Risottoreis|250 g Champignons|1 Zwiebel|800 ml Gemüsebrühe|40 g Parmesan|1 EL Butter|1 EL Olivenöl|Pfeffer',
 s:'Pilze in Scheiben schneiden, im Öl kräftig anbraten und beiseitestellen.|Zwiebel würfeln, in der Butter glasig dünsten, Reis kurz mitrösten.|Heiße Brühe nach und nach dazugeben, immer wieder umrühren, etwa 20 Minuten.|Pilze und Parmesan unterheben, mit Pfeffer abschmecken.'},
pizza:{n:'Pizza vom Blech',k:'pizza',o:{d:'pilz paprika basil'},t:30,a:10,v:1,h:1,z:'1 Rolle Pizzateig|200 g passierte Tomaten|2 Kugeln Mozzarella|1 Paprika|100 g Champignons|1 TL Oregano',
 s:'Ofen auf 220 °C Umluft vorheizen.|Teig auf dem Blech entrollen, mit Tomaten bestreichen, Oregano darüber.|Gemüse klein schneiden, Mozzarella zupfen, beides darauf verteilen.|12 bis 15 Minuten backen.'},
ruehrei:{n:'Rührei mit Brot und Gurke',k:'teller',o:{d:'ruehrei brotsch gurke'},t:10,v:1,z:'4 Eier|4 EL Milch|1 EL Butter|4 Scheiben Brot|½ Gurke|½ Bund Schnittlauch|Salz',
 s:'Eier mit Milch und Salz verquirlen.|Butter in der Pfanne schmelzen, Eier hineingeben und bei mittlerer Hitze stocken lassen, dabei schieben statt rühren.|Mit Schnittlauch bestreuen, Brot und Gurke dazu.',
 b:[10,'Eine Portion ohne Salz braten, bis nichts mehr flüssig ist. Dazu weiches Brot in Streifen.']},
tomsuppe:{n:'Tomatensuppe mit Käsetoast',k:'suppe',o:{s:'#e0502f',g:'#7fd6c2',d:'sahne basil croutons'},t:25,v:1,f:1,z:'2 Dosen gehackte Tomaten|1 Zwiebel|1 Möhre|300 ml Gemüsebrühe|50 ml Sahne|1 EL Olivenöl|4 Scheiben Toastbrot|100 g geriebener Käse|Salz|Pfeffer',
 s:'Zwiebel und Möhre würfeln und im Öl 5 Minuten andünsten.|Tomaten und Brühe dazugeben, 15 Minuten köcheln lassen und pürieren.|Toast mit Käse belegen und im Ofen oder in der Pfanne schmelzen lassen.|Sahne in die Suppe rühren, mit Salz und Pfeffer abschmecken.',
 b:[10,'Vor der Brühe eine Portion abnehmen und mit kleinen, weich gekochten Nudeln andicken.']},
gnocchi:{n:'Gnocchi-Pfanne mit Spinat',k:'pfanne',o:{d:'gnocchi spinat tomate'},t:15,v:1,z:'500 g Gnocchi|150 g Blattspinat|200 g Kirschtomaten|100 g Frischkäse|1 Knoblauchzehe|1 EL Olivenöl|Salz|Pfeffer',
 s:'Gnocchi im Öl rundum 5 Minuten goldbraun braten.|Knoblauch hacken, Tomaten halbieren, beides 3 Minuten mitbraten.|Spinat dazugeben und zusammenfallen lassen.|Frischkäse mit einem Schuss Wasser unterrühren, mit Salz und Pfeffer abschmecken.'},
couscous:{n:'Couscous-Salat',k:'salat',o:{d:'couscous gurke paprika feta kraut'},t:20,v:1,z:'150 g Couscous|½ Gurke|1 Paprika|150 g Feta|½ Bund Minze|1 Zitrone|3 EL Olivenöl|Salz',
 s:'Couscous mit der gleichen Menge kochendem Wasser übergießen, zudecken und 5 Minuten quellen lassen.|Gurke und Paprika klein würfeln, Minze hacken.|Alles mit Zitronensaft und Öl mischen, Feta darüberbröseln, vorsichtig salzen.',
 b:[10,'Couscous ohne Salz quellen lassen und mit weich gegartem Gemüse und 1 TL Rapsöl mischen. Feta und rohe Stücke weglassen.']},
frika:{n:'Frikadellen mit Möhrengemüse',k:'teller',o:{d:'frika kart moehren'},t:45,f:1,z:'300 g gemischtes Hackfleisch|1 Ei|1 Brötchen|1 Zwiebel|500 g Kartoffeln|4 Möhren|1 TL Senf|2 EL Rapsöl|1 EL Butter|Salz|Pfeffer',
 s:'Brötchen in Wasser einweichen und ausdrücken. Zwiebel fein würfeln.|Mit Hackfleisch, Ei, Senf, Salz und Pfeffer verkneten und sechs Frikadellen formen.|Im Öl bei mittlerer Hitze auf jeder Seite 6 Minuten durchbraten.|Kartoffeln kochen. Möhren in Scheiben schneiden und in der Butter mit etwas Wasser 10 Minuten dünsten.',
 b:[10,'Eine kleine Frikadelle ohne Salz und Senf formen und ganz durchbraten. Mit Kartoffel und Möhre zerdrücken.']},
quiche:{n:'Quiche mit Lauch',k:'quiche',o:{},t:55,a:15,p:4,v:1,h:1,z:'1 Rolle Blätterteig|2 Stangen Lauch|3 Eier|200 ml Sahne|120 g geriebener Käse|1 EL Butter|1 Prise Muskat|Salz|Pfeffer',
 s:'Ofen auf 180 °C Umluft vorheizen. Teig in eine Form legen und mit einer Gabel einstechen.|Lauch in Ringe schneiden, gründlich waschen und in der Butter 5 Minuten dünsten.|Eier, Sahne, Käse, Muskat, Salz und Pfeffer verrühren, Lauch unterheben und auf den Teig geben.|35 Minuten goldbraun backen.'},
milchreis:{n:'Milchreis mit Kirschen',k:'milchreis',o:{},t:40,a:10,v:1,z:'150 g Milchreis|650 ml Milch|1 EL Zucker|1 Glas Sauerkirschen|1 TL Zimt',
 s:'Milch aufkochen, Reis und Zucker einrühren.|Bei kleinster Hitze mit Deckel 30 Minuten quellen lassen, ab und zu umrühren.|Mit Kirschen und Zimt servieren.'},
bratreis:{n:'Bratreis mit Ei',k:'pfanne',o:{d:'reis erbse moehre eistueck kraut'},t:25,v:1,z:'150 g Reis|3 Eier|150 g TK-Erbsen|2 Möhren|2 Frühlingszwiebeln|2 EL Sojasoße|2 EL Rapsöl',
 s:'Reis kochen und ausdampfen lassen. Noch besser klappt es mit Reis vom Vortag aus dem Kühlschrank.|Möhren fein würfeln und mit den Erbsen im Öl 5 Minuten braten.|Reis dazugeben und kräftig anbraten. Zur Seite schieben, Eier daneben stocken lassen und unterheben.|Mit Sojasoße und Frühlingszwiebeln abschmecken.',
 b:[10,'Vor der Sojasoße eine Portion abnehmen. Das Ei muss ganz fest sein, die Erbsen zerdrücken.']},
kuerbis:{n:'Kürbissuppe',k:'suppe',o:{s:'#f08a24',g:'#2f8a5b',d:'sahne kerne'},t:35,p:4,v:1,f:1,z:'1 Hokkaido-Kürbis|3 Möhren|1 Zwiebel|2 cm Ingwer|1 Dose Kokosmilch|700 ml Gemüsebrühe|1 EL Rapsöl|4 Scheiben Brot|Salz',
 s:'Kürbis waschen, entkernen und mit Schale würfeln. Möhren, Zwiebel und Ingwer klein schneiden.|Alles im Öl andünsten, Brühe dazugießen und 20 Minuten weich kochen.|Kokosmilch dazugeben und fein pürieren, mit Salz abschmecken.|Mit Brot servieren.',
 b:[5,'Ein Stück Kürbis ohne alles weich dünsten: Das ist schon das Gemüse für den Mittagsbrei.']},
lasagne:{n:'Lasagne',k:'auflauf',o:{},t:75,a:30,p:4,f:1,z:'9 Lasagneplatten|400 g gemischtes Hackfleisch|500 g passierte Tomaten|1 Zwiebel|2 Möhren|40 g Butter|40 g Mehl|500 ml Milch|150 g geriebener Käse|1 Prise Muskat|2 EL Olivenöl|Salz|Pfeffer',
 s:'Zwiebel und Möhren fein würfeln, im Öl andünsten, Hackfleisch krümelig braten.|Passierte Tomaten dazugeben, 10 Minuten köcheln lassen und würzen.|Butter schmelzen, Mehl einrühren, Milch nach und nach dazugeben und 5 Minuten köcheln lassen. Mit Muskat und Salz würzen.|Soßen und Platten abwechselnd in eine Form schichten, Käse obenauf.|Bei 180 °C Umluft 35 Minuten backen.',
 b:[10,'Hacksoße vor dem Salzen abnehmen und mit kleinen, weichen Nudeln servieren.']},
geschn:{n:'Putengeschnetzeltes mit Möhrenreis',k:'curry',o:{s:'#f3dfb8',d:'huhn moehre kraut'},t:30,z:'300 g Putenbrust|150 g Reis|4 Möhren|1 Zwiebel|200 ml Gemüsebrühe|100 ml Sahne|1 EL Rapsöl|½ Bund Petersilie|Salz|Pfeffer',
 s:'Reis kochen. Möhren in feine Scheiben schneiden und die letzten 10 Minuten mitgaren.|Pute in Streifen schneiden und im Öl rundum anbraten, Zwiebel dazugeben.|Brühe und Sahne angießen und 8 Minuten köcheln lassen, bis das Fleisch ganz durch ist.|Mit Salz, Pfeffer und Petersilie abschmecken.',
 b:[10,'Etwas Pute und Möhre in Wasser weich garen, klein zupfen und mit Reis und 1 TL Rapsöl mischen.']},
nudelauf:{n:'Nudelauflauf mit Brokkoli',k:'auflauf',o:{g:'#3a86bf',d:'brok'},t:50,a:15,p:4,v:1,f:1,z:'400 g Nudeln|1 Brokkoli|3 Eier|200 ml Sahne|200 ml Milch|150 g geriebener Käse|1 Prise Muskat|Salz|Pfeffer',
 s:'Ofen auf 180 °C Umluft vorheizen.|Nudeln 2 Minuten kürzer kochen als auf der Packung, Brokkoliröschen die letzten 3 Minuten mitkochen.|Eier, Sahne, Milch, die Hälfte vom Käse und die Gewürze verrühren.|Alles in eine Form geben, restlichen Käse darüberstreuen und 25 Minuten backen.',
 b:[10,'Ohne Salz kochen. Ein paar Nudeln und Brokkoli vor dem Backen abnehmen, klein schneiden und 1 TL Rapsöl dazugeben.']},
zucchnud:{n:'Nudeln mit Zucchini und Tomaten',k:'penne',o:{s:'#d8492f',d:'zucchini kaese basil'},t:25,v:1,f:1,z:'250 g Nudeln|2 Zucchini|1 Dose gehackte Tomaten|1 Zwiebel|1 Knoblauchzehe|2 EL Olivenöl|1 TL Oregano|30 g Parmesan|Salz|Pfeffer',
 s:'Nudeln nach Packung kochen.|Zwiebel und Knoblauch würfeln, Zucchini in kleine Stücke schneiden und im Öl 5 Minuten braten.|Tomaten und Oregano dazugeben und 12 Minuten köcheln lassen.|Mit Salz und Pfeffer abschmecken, Nudeln und Parmesan dazu.',
 b:[10,'Soße vor dem Salzen abnehmen, fein zerdrücken und mit kleinen, weichen Nudeln mischen.']},
quesa:{n:'Quesadillas mit Bohnen und Käse',k:'quesadilla',o:{},t:15,v:1,h:1,z:'4 Wraps|1 Dose Kidneybohnen|120 g geriebener Käse|1 Paprika|1 TL Kreuzkümmel|1 EL Rapsöl',
 s:'Bohnen abspülen und grob zerdrücken, Paprika fein würfeln, beides mit Kreuzkümmel mischen.|Zwei Wraps damit bestreichen, Käse darüberstreuen und mit den anderen Wraps zudecken.|In der Pfanne mit wenig Öl von jeder Seite 3 Minuten knusprig braten.|In Ecken schneiden.'},
shak:{n:'Eier in Tomatensoße',k:'pfanne',o:{s:'#cf3f2a',d:'spiegelei kraut paprika'},t:25,v:1,z:'1 Dose gehackte Tomaten|4 Eier|1 Paprika|1 Zwiebel|1 TL Kreuzkümmel|1 TL Paprikapulver|2 EL Olivenöl|4 Scheiben Brot|Salz',
 s:'Zwiebel und Paprika würfeln und im Öl 6 Minuten weich dünsten, Gewürze kurz mitrösten.|Tomaten dazugeben und 8 Minuten einkochen lassen, salzen.|Vier Mulden machen, Eier hineinschlagen und mit Deckel 6 bis 8 Minuten stocken lassen.|Direkt aus der Pfanne mit Brot essen.'},
ofenkart:{n:'Ofenkartoffeln mit Kräuterquark',k:'ofenkart',o:{},t:65,a:10,v:1,z:'4 große Kartoffeln|250 g Quark|½ Bund Schnittlauch|2 EL Milch|1 EL Leinöl|Salz|Pfeffer',
 s:'Ofen auf 200 °C Umluft vorheizen.|Kartoffeln waschen, mehrmals einstechen und 50 bis 60 Minuten backen, bis sie weich sind.|Quark mit Milch, Öl, Schnittlauch, Salz und Pfeffer verrühren.|Kartoffeln kreuzweise aufschneiden und mit Quark füllen.',
 b:[10,'Das Innere einer Kartoffel ohne Salz zerdrücken und 1 TL Rapsöl dazugeben. Quark ist im ersten Jahr zu eiweißreich.']},
lauchhack:{n:'Käse-Lauch-Suppe',k:'suppe',o:{s:'#f3e2ae',g:'#8f66d6',d:'hack kraut'},t:25,f:1,z:'300 g Rinderhackfleisch|2 Stangen Lauch|200 g Schmelzkäse|600 ml Gemüsebrühe|1 EL Rapsöl|4 Scheiben Brot|Pfeffer',
 s:'Hackfleisch im Öl krümelig braten.|Lauch in Ringe schneiden, gründlich waschen und 5 Minuten mitdünsten.|Brühe dazugießen und 10 Minuten köcheln lassen.|Schmelzkäse einrühren, bis er geschmolzen ist. Mit Pfeffer abschmecken, Brot dazu.'},
muffins:{n:'Herzhafte Muffins',k:'muffin',o:{},t:40,a:15,p:6,v:1,f:1,h:1,m:'f m a',z:'250 g Mehl|2 TL Backpulver|3 Eier|150 ml Milch|80 ml Rapsöl|1 Zucchini|1 Möhre|120 g geriebener Käse|1 Prise Salz',
 s:'Ofen auf 180 °C Umluft vorheizen, eine Muffinform fetten.|Zucchini und Möhre raspeln und gut ausdrücken.|Mehl, Backpulver, Eier, Milch, Öl und Salz glatt rühren, Gemüse und Käse unterheben.|In zwölf Mulden füllen und 25 Minuten backen.'},
porridge:{n:'Porridge mit Apfel und Zimt',k:'porridge',o:{d:'apfel nuss'},t:10,v:1,m:'f',z:'100 g Haferflocken|450 ml Milch|1 Apfel|1 TL Zimt|30 g Walnüsse',
 s:'Haferflocken mit der Milch aufkochen und 5 Minuten leise köcheln lassen, dabei rühren.|Apfel reiben oder klein schneiden und unterrühren.|Zimt und gehackte Nüsse darüber.',
 b:[7,'Zarte Vollkornflocken in Wasser aufkochen, geriebenen Apfel und 1 TL Rapsöl unterrühren. Ohne Nüsse und Honig.']},
overnight:{n:'Overnight Oats mit Beeren',k:'porridge',o:{g:'#b9a2ff',d:'beeren'},t:5,v:1,h:1,m:'f',z:'100 g Haferflocken|200 ml Milch|150 g Joghurt|150 g TK-Beeren|1 EL Leinsamen',
 s:'Am Abend alles bis auf die Beeren verrühren und auf zwei Gläser verteilen.|Gefrorene Beeren kurz aufkochen, abkühlen lassen und obenauf geben.|Über Nacht in den Kühlschrank stellen.'},
avobrot:{n:'Brot mit Avocado und Ei',k:'brot',o:{d:'avo ei'},t:10,v:1,h:1,m:'f a',z:'4 Scheiben Brot|1 Avocado|2 Eier|½ Zitrone|Salz|Pfeffer',
 s:'Eier 9 Minuten hart kochen, abschrecken und in Scheiben schneiden.|Avocado mit Zitronensaft, Salz und Pfeffer zerdrücken.|Brot rösten, mit Avocado bestreichen und mit Ei belegen.'},
muesli:{n:'Müsli mit Joghurt und Obst',k:'porridge',o:{g:'#ff7d9c',s:'#fbf4ea',d:'banane beeren nuss'},t:5,v:1,m:'f',z:'120 g Müsli|300 g Joghurt|1 Apfel|1 Banane',
 s:'Obst klein schneiden.|Joghurt in Schüsseln geben, Obst und Müsli darüber.'},
waffeln:{n:'Sonntagswaffeln',k:'waffel',o:{},t:30,p:4,v:1,f:1,h:1,m:'f',z:'125 g Butter|80 g Zucker|3 Eier|250 g Mehl|1 TL Backpulver|250 ml Milch',
 s:'Weiche Butter und Zucker schaumig rühren, Eier einzeln unterrühren.|Mehl und Backpulver mischen und abwechselnd mit der Milch unterrühren.|Im heißen, gefetteten Waffeleisen goldbraun backen.'},
kugeln:{n:'Haferkugeln mit Datteln',k:'kugeln',o:{},t:15,p:5,v:1,h:1,m:'f',z:'150 g Datteln|100 g Haferflocken|60 g Mandelmus|1 EL Kakao|2 EL Wasser',
 s:'Datteln entsteinen und mit dem Wasser fein mixen.|Haferflocken, Mandelmus und Kakao unterkneten.|Fünfzehn Kugeln formen und kalt stellen. Im Kühlschrank halten sie etwa eine Woche.'}
};

/* ---------- Fürs Baby ----------
   Mengen der drei Grundbreie nach dem Netzwerk Gesund ins Leben, je eine Portion */
const mittag=(g,f,x)=>`100 g ${g}|50 g Kartoffeln|${f}|1½ EL Orangensaft|1 EL Rapsöl`+(x||'');
const kochen=(a,b)=>`${a}|Mit wenig Wasser zugedeckt etwa 15 Minuten weich dünsten${b||''}.|Saft dazugeben und fein pürieren. Ist der Brei zu fest, etwas Kochwasser dazu.|Rapsöl unterrühren. Salz braucht der Brei nicht.`;
const B={
b_start:{n:'Der erste Gemüsebrei',k:'brei',o:{s:'#f3e3b0',t:'#fff6dc'},ab:5,t:20,g:'gem',v:1,f:1,z:'100 g Pastinaken',s:'Pastinaken schälen und klein schneiden. Möhre, Kürbis oder Zucchini gehen genauso.|Mit wenig Wasser zugedeckt etwa 12 Minuten weich dünsten.|Fein pürieren, bei Bedarf etwas Kochwasser dazu.|Mittags vor der Milch ein paar Löffel anbieten, danach gibt es Milch wie gewohnt.'},
b_rind:{n:'Möhre, Kartoffel und Rind',k:'brei',o:{s:'#f0913a',t:'#a8623a'},ab:5,t:25,g:'fl',f:1,z:mittag('Möhren','30 g mageres Rindfleisch'),s:kochen('Möhren und Kartoffeln schälen und klein schneiden, das Fleisch fein würfeln.',', bis auch das Fleisch ganz durch ist')},
b_huhn:{n:'Kürbis, Kartoffel und Hähnchen',k:'brei',o:{s:'#f5a52c',t:'#f6dcb4'},ab:5,t:25,g:'fl',f:1,z:mittag('Hokkaido-Kürbis','30 g Hähnchenbrust'),s:kochen('Kürbis entkernen und mit Schale würfeln, Kartoffeln schälen, alles klein schneiden.',', bis auch das Fleisch ganz durch ist')},
b_pute:{n:'Zucchini, Kartoffel und Pute',k:'brei',o:{s:'#bfd58a',t:'#f2dcc0'},ab:5,t:25,g:'fl',f:1,z:mittag('Zucchini','30 g Putenbrust'),s:kochen('Zucchini waschen, Kartoffeln schälen, alles klein schneiden, das Fleisch fein würfeln.',', bis auch das Fleisch ganz durch ist')},
b_past:{n:'Pastinake, Kartoffel und Rind',k:'brei',o:{s:'#f0dfa8',t:'#a8623a'},ab:5,t:25,g:'fl',f:1,z:mittag('Pastinaken','30 g mageres Rindfleisch'),s:kochen('Pastinaken und Kartoffeln schälen und klein schneiden, das Fleisch fein würfeln.',', bis auch das Fleisch ganz durch ist')},
b_kohlr:{n:'Kohlrabi, Kartoffel und Pute',k:'brei',o:{s:'#dfe8b4',t:'#f2dcc0'},ab:5,t:25,g:'fl',f:1,z:mittag('Kohlrabi','30 g Putenbrust'),s:kochen('Kohlrabi und Kartoffeln schälen und klein schneiden, das Fleisch fein würfeln.',', bis auch das Fleisch ganz durch ist')},
b_lachs:{n:'Brokkoli, Kartoffel und Lachs',k:'brei',o:{s:'#9fc46a',t:'#ff9d7a'},ab:5,t:20,g:'fi',l:1,z:mittag('Brokkoli','30 g Lachsfilet'),s:kochen('Brokkoli in Röschen teilen, Kartoffeln schälen und würfeln. Lachs auf Gräten prüfen.',', den Lachs die letzten 5 Minuten mitgaren, bis er nicht mehr glasig ist')},
b_seel:{n:'Fenchel, Kartoffel und Lachs',k:'brei',o:{s:'#dcebb8',t:'#ff9d7a'},ab:5,t:20,g:'fi',l:1,z:mittag('Fenchel','30 g Lachsfilet'),s:kochen('Fenchel putzen und klein schneiden, Kartoffeln schälen und würfeln. Lachs auf Gräten prüfen.',', den Lachs die letzten 5 Minuten mitgaren, bis er nicht mehr glasig ist')},
b_hafer:{n:'Möhre, Kartoffel und Hafer',k:'brei',o:{s:'#f3a14c',t:'#ead2a4'},ab:5,t:20,g:'ve',v:1,f:1,z:'100 g Möhren|50 g Kartoffeln|10 g zarte Vollkorn-Haferflocken|3½ EL Orangensaft|1 EL Rapsöl',s:'Möhren und Kartoffeln schälen und klein schneiden.|Mit wenig Wasser zugedeckt etwa 15 Minuten weich dünsten.|Haferflocken und Saft dazugeben und fein pürieren. Das Vitamin C aus dem Saft hilft, das Eisen aufzunehmen.|Rapsöl unterrühren. Salz braucht der Brei nicht.'},
b_blum:{n:'Blumenkohl, Kartoffel und Hafer',k:'brei',o:{s:'#f4ead0',t:'#e0c48c'},ab:5,t:20,g:'ve',v:1,f:1,z:'100 g Blumenkohl|50 g Kartoffeln|10 g zarte Vollkorn-Haferflocken|3½ EL Orangensaft|1 EL Rapsöl',s:'Blumenkohl in Röschen teilen, Kartoffeln schälen und würfeln.|Mit wenig Wasser zugedeckt etwa 15 Minuten weich dünsten.|Haferflocken und Saft dazugeben und fein pürieren. Das Vitamin C aus dem Saft hilft, das Eisen aufzunehmen.|Rapsöl unterrühren. Salz braucht der Brei nicht.'},
b_abapfel:{n:'Hafer-Milch-Brei mit Apfel',k:'brei',o:{g:'#b9a2ff',s:'#f3e2c4',t:'#f3cf74'},ab:6,t:10,g:'mi',v:1,l:1,m:'ba bf',z:'200 ml Vollmilch|20 g zarte Vollkorn-Haferflocken|20 g Apfelmus ohne Zucker',s:'Milch mit den Haferflocken unter Rühren aufkochen und 2 Minuten quellen lassen.|Apfelmus unterrühren.|Auf Esstemperatur abkühlen lassen.'},
b_abbirne:{n:'Grieß-Milch-Brei mit Birne',k:'brei',o:{g:'#b9a2ff',s:'#fbf0d4',t:'#dfe39a'},ab:6,t:10,g:'mi',v:1,l:1,m:'ba bf',z:'200 ml Vollmilch|20 g Vollkorngrieß|20 g Birnen',s:'Milch aufkochen, Grieß einrühren und unter Rühren 3 Minuten quellen lassen.|Birne schälen, fein reiben oder pürieren und unterrühren.|Auf Esstemperatur abkühlen lassen.'},
b_abban:{n:'Hirse-Milch-Brei mit Banane',k:'brei',o:{g:'#b9a2ff',s:'#f8e39a',t:'#fff3c4'},ab:6,t:10,g:'mi',v:1,l:1,m:'ba bf',z:'200 ml Vollmilch|20 g Hirseflocken|20 g Bananen',s:'Milch mit den Hirseflocken unter Rühren aufkochen und 2 Minuten quellen lassen.|Banane fein zerdrücken und unterrühren.|Auf Esstemperatur abkühlen lassen.'},
b_nmapfel:{n:'Hafer-Apfel-Brei',k:'brei',o:{g:'#ff7d9c',s:'#ecd7ae',t:'#f3cf74'},ab:7,t:10,g:'ob',v:1,l:1,m:'bn bf',z:'20 g zarte Vollkorn-Haferflocken|100 g Äpfel|1 TL Rapsöl',s:'Haferflocken mit 90 ml Wasser aufkochen und quellen lassen.|Apfel schälen, fein reiben und unterrühren.|Rapsöl dazugeben.'},
b_nmbirne:{n:'Dinkel-Birnen-Brei',k:'brei',o:{g:'#ff7d9c',s:'#efe2ba',t:'#dfe39a'},ab:7,t:10,g:'ob',v:1,l:1,m:'bn bf',z:'20 g Dinkelflocken|100 g Birnen|1 TL Rapsöl',s:'Dinkelflocken mit 90 ml Wasser aufkochen und quellen lassen.|Birne schälen, fein reiben oder pürieren und unterrühren.|Rapsöl dazugeben.'},
b_nmban:{n:'Hafer-Bananen-Brei',k:'brei',o:{g:'#ff7d9c',s:'#f4e2ae',t:'#fff3c4'},ab:7,t:5,g:'ob',v:1,l:1,m:'bn bf',z:'20 g zarte Vollkorn-Haferflocken|100 g Bananen|1 TL Rapsöl',s:'Haferflocken mit 90 ml Wasser aufkochen und quellen lassen.|Banane fein zerdrücken und unterrühren.|Rapsöl dazugeben.'},
b_nmpfir:{n:'Grieß-Pfirsich-Brei',k:'brei',o:{g:'#ff7d9c',s:'#fbd9a0',t:'#ff9d5c'},ab:7,t:10,g:'ob',v:1,l:1,m:'bn bf',z:'20 g Vollkorngrieß|100 g Pfirsiche|1 TL Rapsöl',s:'Grieß in 90 ml kochendes Wasser einrühren und 3 Minuten quellen lassen.|Pfirsich häuten, pürieren und unterrühren.|Rapsöl dazugeben.'},
b_sticks:{n:'Weiche Gemüsesticks',k:'finger',o:{d:'moehre brok'},ab:8,t:15,g:'fg',v:1,l:1,m:'bm bn ba',z:'1 Möhre|100 g Brokkoli|1 TL Rapsöl',s:'Möhre in fingerlange Stifte schneiden, Brokkoli in Röschen mit langem Stiel.|Weich dämpfen, bis du sie leicht zwischen zwei Fingern zerdrücken kannst.|Rapsöl darüber, abkühlen lassen.|Zum Greifen geben, wenn dein Baby sicher aufrecht sitzt. Bleib immer dabei.'},
b_nudeln:{n:'Kleine Nudeln mit Zucchinisoße',k:'penne',o:{g:'#7fd6c2',s:'#e8703a',d:'zucchini'},ab:10,t:20,g:'fam',v:1,f:1,m:'bm ba',z:'30 g kleine Nudeln|100 g Zucchini|50 g passierte Tomaten|2 TL Rapsöl',s:'Nudeln ohne Salz sehr weich kochen.|Zucchini fein raspeln und mit den Tomaten 8 Minuten dünsten.|Mit Nudeln und Öl mischen und etwas zerdrücken.'},
b_pute2:{n:'Möhrenreis mit Pute',k:'curry',o:{g:'#7fd6c2',s:'#f3b45c',d:'huhn moehre'},ab:10,t:25,g:'fam',f:1,m:'bm ba',z:'40 g Reis|100 g Möhren|30 g Putenbrust|2 TL Rapsöl',s:'Reis mit reichlich Wasser weich kochen.|Möhre fein würfeln, Pute klein schneiden, beides mit wenig Wasser 12 Minuten weich dünsten.|Fleisch fein zupfen, alles mischen und das Öl unterrühren.'},
b_fisch:{n:'Püree mit Erbsen und Seelachs',k:'teller',o:{g:'#7fd6c2',d:'fisch pueree erbsen'},ab:10,t:25,g:'fam',l:1,m:'bm ba',z:'120 g Kartoffeln|50 g TK-Erbsen|30 g Seelachsfilet|2 TL Rapsöl',s:'Kartoffeln schälen, würfeln und 15 Minuten weich kochen.|Erbsen und Fisch die letzten 6 Minuten mitgaren. Fisch auf Gräten prüfen.|Alles ohne Salz zerdrücken, etwas Kochwasser und das Öl dazugeben.'},
b_brot:{n:'Weiches Brot mit Frischkäse und Birne',k:'brot',o:{d:'kaese birne'},ab:10,t:5,g:'fam',v:1,l:1,m:'ba bf',z:'1 Scheibe feines Vollkornbrot|1 TL Frischkäse|½ Birne|150 ml Vollmilch',s:'Brot dünn bestreichen und in kleine Würfel oder Streifen schneiden.|Weiche, reife Birne in dünne Spalten schneiden.|Die Milch aus der Tasse dazu.'},
b_pfann:{n:'Bananen-Hafer-Pfannkuchen',k:'pfannkuchen',o:{g:'#7fd6c2',d:'mini'},ab:10,t:15,p:2,g:'fam',v:1,f:1,m:'bf bn',z:'1 Banane|1 Ei|40 g zarte Vollkorn-Haferflocken|1 TL Rapsöl',s:'Banane zerdrücken, mit Ei und Haferflocken verrühren und 5 Minuten quellen lassen.|Im Öl bei kleiner Hitze sechs kleine Pfannkuchen backen, von jeder Seite 2 bis 3 Minuten, bis sie ganz durch sind.|Abkühlen lassen und in Streifen schneiden.'},
b_ruehr:{n:'Rührei mit Brokkoli',k:'teller',o:{g:'#7fd6c2',d:'ruehrei brok brotsch'},ab:10,t:12,g:'fam',v:1,l:1,m:'ba bf',z:'1 Ei|50 g Brokkoli|1 TL Rapsöl|½ Scheibe feines Vollkornbrot',s:'Brokkoli weich dämpfen und klein schneiden.|Ei verquirlen und im Öl braten, bis nichts mehr flüssig ist.|Mit dem Brokkoli mischen, dazu weiches Brot in Streifen.'},
b_taler:{n:'Hirse-Möhren-Taler',k:'teller',o:{g:'#7fd6c2',d:'taler gurke'},ab:10,t:35,p:4,g:'fam',v:1,f:1,m:'bm bn ba',z:'80 g Hirse|1 Möhre|1 Ei|40 g zarte Vollkorn-Haferflocken|1 EL Rapsöl',s:'Hirse heiß abspülen, mit der doppelten Menge Wasser weich kochen und abkühlen lassen.|Möhre fein reiben, mit Hirse, Ei und Haferflocken verkneten.|Kleine flache Taler formen und im Öl von jeder Seite 4 Minuten ganz durchbraten.'}
};
const fertig=(o,w)=>{for(const[id,r]of Object.entries(o)){r.id=id;r.w=w;r.fest=1;r.p??=w==='b'?1:2;r.z=r.z.split('|');r.s=r.s.split('|');r.m=(r.m||(w==='b'?'bm':'m a')).split(' ')}return o};
export const REZ={...fertig(E,'e'),...fertig(B,'b')};
// Was sich ohne Rezept eintragen lässt
export const KURZ={e:['Reste','Brotzeit','Bestellen','Eingeladen'],b:['Milch','Gläschen']};

/* ---------- Mahlzeiten und Schlüssel ----------
   Das Abendessen der Großen heißt wie der Tag selbst, so bleiben alle Einträge der ersten Fassung gültig */
export const MAHL={f:['e','Frühstück'],m:['e','Mittag'],a:['e','Abend'],bf:['b','Morgens'],bm:['b','Mittags'],bn:['b','Nachmittags'],ba:['b','Abends']};
export const slots=w=>Object.keys(MAHL).filter(s=>MAHL[s][0]===w);
export const key=(d,s)=>s==='a'?d:d+'.'+s;
export const kd=k=>k.slice(0,10), ks=k=>k.length>10?k.slice(11):'a';
export const isKey=k=>/^\d{4}-\d\d-\d\d(\.(f|m|bf|bm|bn|ba))?$/.test(k);
// Lebensmonat: ein Kind von sechs vollendeten Monaten ist im siebten
export const passt=(r,lm)=>r.w!=='b'||!r.ab||lm==null||lm>=r.ab;
export const abText=r=>r.ab?`ab ${r.ab}. Monat`:'';
export const amt=r=>r.a?`${r.t} Min., ${r.a} davon Arbeit`:r.t?`${r.t} Min.`:'';

/* ---------- Zutaten lesen ---------- */
const BR={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3,'⅛':.125,'⅕':.2,'⅙':1/6};
const EINH=[['g','g|gr|gramm'],['kg','kg|kilo|kilogramm'],['ml','ml|milliliter'],['l','l|liter|ltr'],['cl','cl'],['dl','dl'],['EL','el|essl|esslöffel|eßlöffel|tbsp'],['TL','tl|teel|teelöffel|tsp'],['Prise','prisen?'],['Dose','dosen?'],['Bund','bund|bunde'],['Stück','stück|stk|st|stücke'],['Scheibe','scheiben?'],['Zehe','zehen?'],['Packung','packungen|packung|pck|pkg|pack|päckchen|pkt|paket'],['Becher','becher'],['Glas','glas|gläser'],['Tasse','tassen?|cups?'],['Handvoll','handvoll|hand voll|hände voll'],['Würfel','würfel'],['Kugel','kugeln?'],['Msp.','msp|messerspitzen?'],['Zweig','zweige?|zweiglein'],['Blatt','blatt|blätter'],['Rolle','rollen?'],['Beutel','beutel'],['Tüte','tüten?'],['Stange','stangen?'],['Kopf','kopf|köpfe'],['Knolle','knollen?'],['cm','cm'],['Spritzer','spritzer'],['Schuss','schuss|schuß'],['Flasche','flaschen?'],['Paar','paar']];
const EMAP={};for(const[k,r]of EINH)for(const x of r.split('|'))EMAP[x.replace(/[?]/g,'')]=EMAP[x.replace(/.\?/g,'')]=k;
const EPL={Dose:'Dosen',Scheibe:'Scheiben',Zehe:'Zehen',Packung:'Packungen',Glas:'Gläser',Tasse:'Tassen',Kugel:'Kugeln',Zweig:'Zweige',Blatt:'Blätter',Rolle:'Rollen',Tüte:'Tüten',Stange:'Stangen',Kopf:'Köpfe',Knolle:'Knollen',Flasche:'Flaschen',Prise:'Prisen'};
const NPL={zwiebel:'Zwiebeln',möhre:'Möhren',karotte:'Karotten',ei:'Eier',zitrone:'Zitronen',limette:'Limetten',gurke:'Gurken',tomate:'Tomaten',kirschtomate:'Kirschtomaten',apfel:'Äpfel',birne:'Birnen',banane:'Bananen',kartoffel:'Kartoffeln',süßkartoffel:'Süßkartoffeln',avocado:'Avocados',knoblauchzehe:'Knoblauchzehen',frühlingszwiebel:'Frühlingszwiebeln',schalotte:'Schalotten',wrap:'Wraps',lasagneplatte:'Lasagneplatten','hokkaido-kürbis':'Hokkaido-Kürbisse',salatherz:'Salatherzen',hähnchenunterkeule:'Hähnchenunterkeulen',pastinake:'Pastinaken',pfirsich:'Pfirsiche',aubergine:'Auberginen',dattel:'Datteln',orange:'Orangen',champignon:'Champignons',pilz:'Pilze',fenchelknolle:'Fenchelknollen',tortilla:'Tortillas'};
const NSG=Object.fromEntries(Object.entries(NPL).map(([s,p])=>[p.toLowerCase(),s]));
const GROSS=s=>s[0]?s[0].toUpperCase()+s.slice(1):s;
const letzt=(n,f)=>{const i=n.lastIndexOf(' ')+1;return n.slice(0,i)+f(n.slice(i))};
export const zahlform=(n,m)=>letzt(n,w=>{const k=w.toLowerCase();if(m>1)return NPL[k]||w;const s=NSG[k];return s?GROSS(s):w});
const zahl=s=>{s=s.trim();let m=s.match(/^(\d+)\s*([½¼¾⅓⅔⅛⅕⅙])$/);if(m)return+m[1]+BR[m[2]];if(BR[s])return BR[s];m=s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);if(m)return+m[1]+m[2]/m[3];m=s.match(/^(\d+)\s*[\/⁄]\s*(\d+)$/);if(m)return m[1]/m[2];return parseFloat(s.replace(/\.(?=\d{3}\b)/g,'').replace(',','.'))||0};
const Z='\\d+\\s+\\d+\\s*/\\s*\\d+|\\d+\\s*[/⁄]\\s*\\d+|\\d+\\s*[½¼¾⅓⅔⅛⅕⅙]|[½¼¾⅓⅔⅛⅕⅙]|\\d+(?:[.,]\\d+)?', WORT={ein:1,eine:1,einen:1,einer:1,eines:1,zwei:2,drei:3,vier:4,fünf:5,sechs:6,halbe:.5,halber:.5,halbes:.5,halben:.5};
const ZR=new RegExp(`^(?:ca\\.?\\s*|etwa\\s+|circa\\s+)?(${Z})(?:\\s*(?:-|–|—|bis)\\s*(${Z}))?\\s*(?:x\\s+)?`,'i');
export const putzen=s=>String(s||'').replace(/[\u200b-\u200d\ufe0f\u2060\u20e3]/g,'').replace(/[\u{1f000}-\u{1faff}\u{2190}-\u{21ff}\u{2300}-\u{23ff}\u{2500}-\u{27bf}\u{2b00}-\u{2bff}]/gu,' ').replace(/^[\s\-–—•*·▪◦‣>+_~|]+(?=\S)/,'').replace(/\s+/g,' ').trim();
// '1½ EL Öl' -> {m:1.5,e:'EL',n:'Öl'}
export function zutat(roh){let s=putzen(roh).replace(/^(\d+)\.\s+(?=[A-Za-zÄÖÜ])/,'$1 '),m=0,m2=0,e='';const g=s.match(ZR);
 if(g){m=zahl(g[1]);m2=g[2]?zahl(g[2]):0;s=s.slice(g[0].length)}else{const w=s.match(/^(ein(?:e[nrs]?)?\s+halbe[rns]?|[a-zäöüß]+)\s+(?=\S)/i),k=w?.[1].toLowerCase();if(k&&/halbe/.test(k)){m=.5;s=s.slice(w[0].length)}else if(k&&WORT[k]){m=WORT[k];s=s.slice(w[0].length)}}
 const u=s.match(/^([A-Za-zäöüÄÖÜß]+(?:\s+voll)?)\.?(?=[\s,(]|$)/);if(u){const k=EMAP[u[1].toLowerCase().replace(/\s+/g,' ')]||EMAP[u[1].toLowerCase().split(' ')[0]];if(k&&(m||/^(Prise|Bund|Handvoll|Spritzer|Schuss|Msp\.|Dose|Packung|Becher|Glas)$/.test(k))){e=k;s=s.slice(u[0].length)}}
 s=s.replace(/^\s*(?:von|voll|of)\s+/i,'').replace(/^[\s.,:]+|[\s.,;:]+$/g,'');return{m:m2||m,m1:m2?m:0,e,n:s||putzen(roh)}}
const R2=(v,n=100)=>Math.round(v*n)/n, komma=v=>String(R2(v)).replace('.',',');
const bruch=v=>{const g=Math.floor(v+.02),r=v-g,t=[[.25,'¼'],[1/3,'⅓'],[.5,'½'],[2/3,'⅔'],[.75,'¾']].find(x=>Math.abs(x[0]-r)<.045);if(r<.045)return String(g||komma(v));if(t)return(g||'')+t[1];const q=Math.round(v*4)/4;return v>=10?String(Math.round(v)):q===v?komma(v):bruch(q||.25)};
export function menge(m,e){if(!m)return'';if(e==='g'||e==='ml'){if(m>=1000)return`${komma(m/1000)} ${e==='g'?'kg':'l'}`;const q=m>=60?Math.round(m/5)*5:m>=10?Math.round(m):R2(m,10);return`${komma(q)} ${e}`}if(e==='kg'||e==='l')return m<1?menge(m*1000,e==='kg'?'g':'ml'):`${komma(m)} ${e}`;return`${bruch(m)}${e?' '+(m>1?EPL[e]||e:e):''}`}
export const zeig=(z,f=1)=>{const x=typeof z==='string'?zutat(z):z,m=x.m*f,a=x.m1*f;return{q:m?(a?menge(a,'').replace(/\s.*$/,'')+' bis ':'')+menge(m,x.e):x.e||'',n:x.e||!x.m?x.n:zahlform(x.n,m)}};

/* ---------- Einkauf: gleiche Zutaten zusammenzählen ---------- */
const VORRAT=/^(?:etwas |wenig |grobes |frisch gemahlener )?(?:salz|meersalz|pfeffer|salz und pfeffer|salz, pfeffer|öl|olivenöl|rapsöl|sonnenblumenöl|bratöl|leinöl|sesamöl|pflanzenöl|zucker|puderzucker|brauner zucker|vanillezucker|essig|balsamico|weißweinessig|apfelessig|senf|honig|ahornsirup|mehl|weizenmehl|stärke|speisestärke|backpulver|natron|trockenhefe|gemüsebrühe|hühnerbrühe|rinderbrühe|brühe|sojasoße|sojasauce|tomatenmark|paprikapulver|currypulver|curry|kreuzkümmel|kurkuma|oregano|thymian|zimt|muskat|muskatnuss|chilipulver|chiliflocken|chili|kräuter der provence|italienische kräuter|gewürze|lorbeerblatt|lorbeerblätter|kakao|butter|knoblauchzehe|knoblauch)$/i;
export const vorrat=n=>VORRAT.test(n.replace(/\s*\(.*?\)/g,'').replace(/,.*$/,'').trim());
const SYN={karotte:'möhre',porree:'lauch',champignon:'champignon',jogurt:'joghurt',erdapfel:'kartoffel',nudel:'nudeln',tortilla:'wrap','orangensaft 100 %':'orangensaft'};
export const norm=n=>{let s=n.toLowerCase().replace(/\s*\(.*?\)/g,'').replace(/,.*$/,'').replace(/\s+(?:zum|für|nach|oder|à)\s.*$/,'').replace(/\s+/g,' ').trim();s=letzt(s,w=>NSG[w]||w);s=letzt(s,w=>SYN[w]||w);return s};
const KL={g:['g',1],kg:['g',1000],ml:['ml',1],cl:['ml',10],dl:['ml',100],l:['ml',1000],EL:['TL',3],TL:['TL',1],'':['',1],Stück:['',1],Zehe:['Zehe',1]};
// L: [{z:'250 g Spaghetti',f:1.5}] -> [{t,q,k,vor}] in der Reihenfolge des ersten Auftretens
export function summe(L){const M=new Map();for(const{z,f=1}of L){const x=zutat(z.replace(/^(?:etwas\s+)?(?:saft|abrieb|schale|zesten)(?:\s+und\s+(?:saft|abrieb|schale))?\s+(?:von\s+|einer\s+(?=halben))?(?=.*(?:zitrone|limette|orange))/i,y=>/einer\s+$/i.test(y)?'eine ':''));if(!x.n||/^(?:heißes |kaltes |lauwarmes |kochendes )?wasser$/i.test(x.n))continue;let n=x.n,e=x.e,m=x.m*f;if(e==='Zehe'&&/^knoblauch$/i.test(n)){n='Knoblauchzehe';e=''}
  const k=norm(n),o=M.get(k)||{k,n:n.replace(/\s*\(.*?\)/g,'').replace(/,.*$/,'').trim(),v:vorrat(n),s:{},dose:false};if(/^(Dose|Glas)$/.test(e))o.dose=true;const[u,q]=KL[e]||[e,1];if(m)o.s[u]=(o.s[u]||0)+m*q;else o.s._=1;M.set(k,o)}
 return[...M.values()].map(o=>{const t=Object.entries(o.s).filter(([u])=>u!=='_').map(([u,m])=>u==='TL'&&m>=3?menge(m/3,'EL'):menge(u===''||KL[u]===undefined?Math.ceil(m-.01):m,u)),cnt=o.s['']||0,viele=Object.keys(o.s).some(u=>u&&u!=='_')||cnt>1;return{k:o.k,t:GROSS(zahlform(o.n,viele?2:1)),q:t.join(' + '),vor:o.v,dose:o.dose}})}
// Neue Menge zu dem, was schon auf der Liste steht
export function dazu(alt,neu){if(!alt)return neu;if(!neu)return alt;const a=alt.split(/\s*\+\s*/).map(x=>zutat(x+' x')),b=neu.split(/\s*\+\s*/).map(x=>zutat(x+' x'));if([...a,...b].some(x=>!x.m))return`${alt} + ${neu}`.slice(0,60);return summe([...a,...b].map(x=>({z:`${komma(x.m)} ${x.e} x`})))[0].q}

/* ---------- Was im ersten Jahr nicht passt ---------- */
const HALT=[[/\bhonig\b/i,13,'Honig erst nach dem ersten Geburtstag. Er kann Bakterien enthalten, die für Säuglinge gefährlich sind.'],
 [/nüsse\b|nusskerne|\bmandeln\b|pistazien|cashew|macadamia|sonnenblumenkerne|kürbiskerne/i,49,'Ganze oder gehackte Nüsse und Kerne kann ein kleines Kind einatmen. Fein gemahlen oder als Mus geht es.',/gemahlen|gerieben|mus\b/i],
 [/\b(?:\w*trauben|heidelbeeren|blaubeeren|johannisbeeren|beeren|tk-beeren|kirschtomaten|cocktailtomaten|rosinen|popcorn)\b/i,49,'Kleines Rundes vierteln oder zerdrücken, damit es nicht in die Luftröhre gerät.'],
 [/\brohmilch|vorzugsmilch|\btatar\b|\bmett\b|räucherlachs|graved|sushi|salami|rohschinken|carpaccio/i,61,'Rohes Fleisch, roher Fisch und Rohmilch sind nichts für kleine Kinder. Alles ganz durchgaren.'],
 [/\bsalz\b|brühe|sojaso|speck|schinken|würst|wurst|\bfeta\b|parmesan|bergkäse|geriebener käse|senf\b/i,13,'Die Portion fürs Baby vor dem Salzen und Würzen abnehmen.'],
 [/\b(?:\w*zucker|ahornsirup|agavendicksaft|schokolade|nutella)\b/i,13,'Ohne Zucker und Sirup zubereiten.',/ohne zucker/i],
 [/\b(?:quark|joghurt|jogurt|skyr|pudding)\b/i,13,'Quark, Joghurt und Pudding enthalten im ersten Jahr zu viel Eiweiß.']];
export const achtung=(z,lm)=>{const t=z||[];return HALT.filter(([r,bis,,ok])=>(lm==null||lm<bis)&&t.some(x=>r.test(x)&&!ok?.test(x))).map(x=>x[2])};

/* ---------- Eingefügten Text sortieren, etwa aus einer Instagram-Beschreibung ---------- */
const K_Z=/^(?:die\s+)?(?:zutaten(?:liste)?|du brauchst|ihr braucht|das brauchst du|das braucht ihr|man braucht|was du brauchst|einkaufsliste|ingredients)\b/i, K_S=/^(?:die\s+)?(?:zubereitung|anleitung|so geht'?s|so geht es|so wird'?s gemacht|so wirds gemacht|schritte|schritt für schritt|und so|vorgehen|rezept|method|instructions|directions|steps)\b(?!\s*(?:für|von|mit))/i, K_T=/^(?:tipps?|hinweise?|notizen?|nährwerte?|makros|info|ps|p\.s\.)\b/i;
const VERB=/\b(?:schneiden|schneide|würfeln|kochen|koche|braten|brate|anbraten|backen|backe|mischen|mische|vermischen|rühren|rühre|verrühren|umrühren|geben|gebe|gib|dazugeben|hinzugeben|hinzufügen|lassen|vorheizen|pürieren|püriere|servieren|serviere|abschmecken|würzen|würze|verteilen|schälen|waschen|hacken|erhitzen|gießen|ablöschen|dünsten|andünsten|köcheln|köchelt|garen|stellen|legen|bestreuen|formen|kneten|ziehen|fertig|genießen|mixen|abgießen|unterheben|bestreichen|reiben)\b/i;
const FLOSKEL=/^(?:lasst es euch|lass es dir|guten appetit|viel spaß|speicher|folg[et]?\b|teil[et]?\b|markier|kommentier|abonnier|link in|werbung|anzeige|save|yummy|enjoy|mehr rezepte|rezept (?:speichern|unten|in den))|^(?:lg|vg|liebe grüße|viele grüße|bussi|danke)\b.{0,25}$/i;
const KURZW=/\b(ca|pck|pkg|min|std|ggf|evtl|el|tl|st|stk|bzw|z\.\s?b|inkl|msp|gr|mind|max|essl|teel)\./gi;
const saetze=t=>t.replace(KURZW,(a,b)=>b.replace('.','')).replace(/([.!?])\s+(?=[\p{Lu}\d½¼¾])/gu,'$1\n').split('\n').map(x=>x.trim()).filter(Boolean);
const kommas=t=>t.split(/,(?!\d)|;|\s+und\s+(?=\d)/).map(putzen).map(x=>x.replace(/[.!]+$/,'')).filter(Boolean);
// 'Mehl: 200 g' und 'Kartoffel(n)' in die übliche Form bringen
const ordne=(t,mild)=>{t=t.replace(/\((?:n|en|e|r|s|er|er\/n)\)/g,'');const m=t.match(new RegExp(`^([\\p{L}][\\p{L}\\s-]{2,40}?)\\s*[:,–-]?\\s+((?:ca\\.?\\s*)?(?:${Z})\\s*[\\p{L}.]*)$`,'u'));if(m){const x=zutat(m[2]+' x');if(x.m&&x.n==='x'&&(x.e||mild&&/^\d{1,2}$/.test(m[2])))return`${m[2]} ${m[1]}`}return t};
const nurMenge=t=>{const x=zutat(t);return x.m>0&&x.n===putzen(t)};
export function sortiere(text){const r={n:'',z:[],s:[],t:0,p:0,url:'',w:'',ab:0,note:''},roh=String(text||'').replace(/\r/g,'').replace(/\u00a0/g,' ');
 r.url=(roh.match(/https?:\/\/[^\s<>"')]+/)||[''])[0].replace(/[.,]+$/,'');
 const L=roh.replace(/https?:\/\/\S+/g,' ').split('\n').flatMap(x=>{const nr=/^\s*(?:\d+[.)]\s|\d\ufe0f?\u20e3)/.test(x),t=putzen(x.replace(/(?:^|\s)[#@][\p{L}\d_.]+/gu,' '));if(nr||t.length<60||(t.match(/\d/g)||[]).length<4||(t.match(/,/g)||[]).length<2&&t.length<170)return[{t,nr}];const v=t.match(/^([^:\d]{8,80}):\s+(?=\d)/),k=v&&!K_Z.test(t);return[...(k?[{t:v[1]}]:[]),...saetze(k?t.slice(v[0].length):t).map(t=>({t}))]}).filter(x=>x.t&&/[\p{L}\d]/u.test(x.t)&&!FLOSKEL.test(x.t));
 const g=roh.match(/(?:für|ergibt|reicht für)\s+(?:ca\.?\s*|etwa\s+)?(\d{1,2})(?:\s*(?:-|–|bis)\s*(\d{1,2}))?\s*(?:personen|portionen|leute|stück|pers\b)/i)||roh.match(/(\d{1,2})(?:\s*(?:-|–|bis)\s*(\d{1,2}))?\s*(?:portionen|personen|servings)/i)||roh.match(/portionen\s*:?\s*(\d{1,2})/i);if(g)r.p=+(g[2]||g[1]);
 const ZE='(?:(\\d{1,2})\\s*(?:std|stunden?|h)\\b\\.?\\s*(?:und\\s+)?)?(?:(\\d{1,3})(?:\\s*(?:-|–|bis)\\s*(\\d{1,3}))?\\s*(?:min|minuten)\\b)?',dauer=(x,vor,nach='')=>{for(const m of x.matchAll(new RegExp(vor+ZE+nach,'gi')))if(m[1]||m[2])return Math.min(900,(+m[1]||0)*60+ +(m[3]||m[2]||0));return 0},ZW='[^\\d\\n]{0,18}',kopfz=L.slice(0,3).map(x=>x.t).join('\n');
 r.t=dauer(roh,'(?:gesamt(?:zeit|dauer)?)'+ZW)||dauer(roh,'(?:zubereitungszeit|zeit|dauer|dauert|fertig in)'+ZW)||dauer(kopfz,'\\b(?:in|nur)\\s+(?:nur\\s+|unter\\s+|ca\\.?\\s*|etwa\\s+)?')||dauer(kopfz,'\\b','[\\s-]*(?:rezept|gericht|küche|essen|fertig)');
 const bm=roh.match(/ab\s+(?:dem\s+)?(\d{1,2})\.?\s*(?:lebens)?monat(en)?/i);if(bm)r.ab=Math.min(36,+bm[1]+(bm[2]?1:0));if(/\bbaby|beikost|babybrei|\bblw\b|breifrei/i.test(roh))r.w='b';
 const wz=t=>t.split(' ').length,istZ=(x,mild)=>{const q=zutat(x.t);return x.t.length<(mild?90:70)&&!/[.!?]\s+\p{L}/u.test(q.n)&&(q.m>0&&!x.nr||mild&&wz(x.t)<=5||/^(?:etwas|salz|pfeffer|öl|olivenöl|prise|gewürze|saft|abrieb)\b/i.test(x.t))&&!(VERB.test(x.t)&&wz(x.t)>5)};
 let teil='';const hat=L.some(x=>K_Z.test(x.t)),rest=[];
 for(const x of L){x.t=ordne(x.t,teil==='z'||r.z.length>0);const t=x.t,dp=t.indexOf(':'),nach=dp>=0?t.slice(dp+1).trim():'';
  if(K_Z.test(t)&&(t.length<70||dp>0&&dp<50)){teil='z';if(/\d/.test(nach)&&nach.length>8)kommas(nach).forEach(y=>r.z.push(y));continue}
  if(K_S.test(t)&&(t.length<45||dp>0&&dp<30)&&!(!r.n&&/^rezept/i.test(t)&&!/^rezept\s*:?$/i.test(t))){if(teil===''&&!hat&&/^rezept\s*:?$/i.test(t))continue;teil='s';if(nach)r.s.push(nach);continue}
  if(K_T.test(t)&&r.n){if(teil)teil='n';r.note+=(r.note?'\n':'')+t;continue}
  if(teil==='n'){r.note+='\n'+t;continue}
  if(r.z.length&&nurMenge(r.z.at(-1))&&!zutat(t).m&&wz(t)<=5){r.z.push(`${r.z.pop()} ${t}`);continue}
  if(!r.n&&!teil&&!(istZ(x)&&zutat(t).m)&&!(r.z.length&&VERB.test(t))){r.n=t.replace(/^rezept(?:\s+für)?\s*:?\s*/i,'').replace(/\s*[:!]+$/,'');continue}
  if((teil==='z'||teil==='')&&/:$/.test(t)&&t.length<45&&!/\d/.test(t))continue;
  if(teil==='z'){if(istZ(x,true))r.z.push(t);else{teil='s';r.s.push(t)}continue}
  if(teil==='s'){r.s.push(t);continue}
  const viele=(t.match(/\d/g)||[]).length>=2&&(t.match(/,/g)||[]).length>=2&&zutat(t).m&&!VERB.test(t);
  if(viele)r.z.push(...kommas(t));else if(istZ(x)&&zutat(t).m)r.z.push(t);else if(r.z.length&&(x.nr||VERB.test(t)))r.s.push(t);else if(r.z.length&&istZ(x,true)&&!/[.!?]$/.test(t))r.z.push(t);else rest.push(t)}
 if(!r.s.length)r.s=rest.filter(t=>VERB.test(t));
 r.s=r.s.flatMap(t=>t.length>220?saetze(t):[t]).map(t=>t.replace(/^(?:schritt\s*)?\d+\s*[.):]\s*/i,'').trim()).filter(t=>t.length>2);
 if(r.n.length>70){const k=r.n.search(/[.!?:]\s|\s[–|-]\s|,\s/);r.n=(k>8&&k<70?r.n.slice(0,k):r.n.slice(0,70).replace(/\s\S*$/,'')).trim()}
 r.z=r.z.slice(0,40);r.s=r.s.slice(0,30);r.note=r.note.trim().slice(0,1500);return r}

/* ---------- Woche füllen ---------- */
// Welche Mahlzeiten in welchem Lebensmonat üblich sind
export const babySlots=lm=>lm==null?['bm','ba']:lm<5?[]:lm<7?['bm']:lm<8?['bm','ba']:lm<10?['bm','bn','ba']:['bf','bm','bn','ba'];
const wuerfel=(l,zuf)=>l[Math.min(l.length-1,zuf()*l.length|0)];
// alle: alle Rezepte, belegt: Map Schlüssel->Rezept, tage: Liste, S: Mahlzeiten, stil: ''|schnell|ohne|merk, merk: Set, nie: Set
export function fuellen({alle,belegt,tage,S:sl,stil='',merk=new Set(),nie=new Set(),lm=null,p=2,zuf=Math.random}){const out={},da=k=>belegt.get(k)||out[k]?.r,nah=(d,n)=>{const s=new Set();for(const[k,r]of belegt)if(Math.abs(Date.parse(kd(k))-Date.parse(d))<n*864e5)s.add(r);for(const k in out)s.add(out[k].r);return s};
 for(const s of sl){const w=MAHL[s][0];let folge=[];
  for(const[i,d]of tage.entries()){const k=key(d,s);if(da(k))continue;const v=i&&key(tage[i-1],s);
   // Baby mittags: einmal kochen, zwei Tage essen. Fisch bleibt frisch.
   if(s==='bm'&&v&&out[v]&&!out[v].q&&!REZ[out[v].r]?.l){if(out[v].r!=='b_start')out[v].p=2;out[k]={r:out[v].r,n:out[v].n,q:'rest'};continue}
   let L=alle.filter(r=>r.w===w&&r.m.includes(s)&&passt(r,lm)&&!nie.has(r.id));
   if(w==='b'){L=L.filter(r=>r.id!=='b_start');if(lm!=null&&lm>=10&&s!=='bn'){const f=L.filter(r=>r.g==='fam'||!r.g);if(f.length>2)L=f}if(s==='bm'&&(lm==null||lm<10)){const n=folge.filter(g=>g==='fi').length,g=folge.length===1&&!n?'fi':folge.length===3?'ve':'fl',x=L.filter(r=>r.g===(stil==='ohne'?'ve':g));if(x.length)L=x}else if(stil==='ohne')L=L.filter(r=>r.v)}
   if(stil==='schnell'){const x=L.filter(r=>r.t&&r.t<=25||r.a&&r.a<=15);if(x.length)L=x}if(stil==='ohne'){const x=L.filter(r=>r.v);if(x.length)L=x}if(stil==='merk'){const x=L.filter(r=>merk.has(r.id));if(x.length)L=x}
   if(!L.length)continue;const b=nah(d,w==='b'?4:14),frei=L.filter(r=>!b.has(r.id)),vor=v&&(da(v)||''),vk=alle.find(r=>r.id===vor)?.k,ab=(frei.length?frei:L).filter(r=>r.id!==vor),pool=w==='e'&&ab.some(r=>r.k!==vk)?ab.filter(r=>r.k!==vk):ab.length?ab:L;
   const r=wuerfel(pool,zuf);out[k]={r:r.id,n:r.n,p:w==='b'?r.p:p};folge.push(r.g)}}
 return out}
