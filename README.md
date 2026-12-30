# Familienkram

Eine App für Eltern in Elternzeit und im Job, die mitdenkt: Termine, Einkauf, Kind, Papierkram und faire Aufteilung. Sie läuft offline vom Startbildschirm.

Alle Einträge liegen nur auf dem jeweiligen Gerät (IndexedDB). Es gibt weder Konto noch Server. Verbindungen nach außen nur auf Wunsch: Der Morgenüberblick wird durch einen leeren Weckruf über Apples Push-Dienst ausgelöst, den Text setzt das Gerät selbst ein. Und: Wer einen Rezept-Link einfügt, lässt ihn vom Dienst [Jina Reader](https://jina.ai/reader) öffnen. Er bekommt die Adresse des Rezepts und sieht die IP-Adresse, aber keine Einträge. Zwei Handys gleichen sich per QR-Code oder Datei ab.

## Installieren

Seite am iPhone in Safari öffnen, auf Teilen tippen, dann „Zum Home-Bildschirm“. Auf Android in Chrome „App installieren“. Erst danach Daten eintragen.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `js/app.js` | Start und alle Aktionen |
| `js/views.js` | Favoriten und die übrigen Reiter, Verzeichnis aller Funktionen (`WERK`) |
| `js/auswahl.js` | Aussuchen: Favoriten, Funktionen an und aus, Leiste unten, Abschnitte der Seite „Heute“ |
| `js/bilder.js` | Bilder für die Kacheln der Bereiche |
| `js/flows.js` | geführte Abläufe: Einrichten, Wochengespräch, Hüte, Wald, Abgleich, Karte |
| `js/forms.js` | Eingabeblätter |
| `js/extra.js` | Suche, schwere Tage, Kalenderdateien einlesen, Verlauf des Babytags |
| `js/essen.js` | Essensplan: Woche, Rezeptbuch, Einkauf der Zutaten |
| `js/rezepte.js` | mitgelieferte Rezepte, Zutaten lesen und zusammenzählen, Rezepttexte sortieren, Woche füllen |
| `js/teller.js` | gezeichnete Gerichte und der gedeckte Tisch |
| `js/toolbox.js` | Toolbox: Wäsche-Guide zum Antippen, gemerkte Etiketten |
| `waesche/`, `js/solo.js`, `js/voll.js` | Wäsche-Guide mit Flecken-Hilfe als eigene Seite zum Verschicken, ohne App und ohne Speicher. `flecken/` leitet dorthin um |
| `js/waesche.js` | Pflegezeichen, ihre Bedeutung, Auswertung und Bilder |
| `js/krank.js` | Fieber und Medikamente: Einträge, Abstände, Kurve, Hinweise für die Praxis |
| `js/link.js` | Rezept aus einem Link holen und auswerten |
| `js/beikost.js` | Beikost-Logbuch und Gefrierfach, mit dem Essensplan verbunden |
| `js/flecken.js` | Flecken-Hilfe, richtet sich nach gemerkten Etiketten |
| `js/start.js` | Startklar rund um die Geburt, Zurück in den Job, Bringen und Holen |
| `js/feier.js`, `js/feierideen.js` | Geburtstage feiern: Gäste zählen, Essen nach Uhrzeit, Deko, Spiele, Checkliste, Ablauf, Einladung |
| `js/haushalt.js` | Wäsche und Haushalt: wiederkehrende Arbeiten zum Abhaken |
| `js/naechte.js` | Nächte aufteilen, Helfer fragen |
| `js/schrank.js` | Kleiderschrank, Kisten, Geliehenes |
| `js/buch.js` | Baby-Tagebuch: Tageszahlen, Gewicht, Übersicht für die Hebamme |
| `js/geld.js` | Geld im Monat, Verträge mit Kündigungsfrist |
| `js/zuhause.js` | Geräte, Belege, Wartung, TÜV, Handwerker |
| `js/zeit.js` | „Ich habe 10 Minuten“ und Zeit für mich |
| `js/nacht.js` | Nachtansicht und Übergabe |
| `js/tag.js` | Essen, Wickeln, Schlafen mit Tagesstreifen |
| `js/content.js` | Inhalte: Vorsorge, Vorschläge, Zuständigkeiten, Geschenkideen |
| `js/scene.js` | gezeichnete Szene und Baum |
| `js/store.js` | Speicher, Zwischenstände, Zusammenführen |
| `js/sync.js` | QR-Abgleich, Dateien, Kalender, GiroCode |
| `kalender.html` | übernimmt Termine in Safari in den Kalender |

Kein Build-Schritt. Nach jeder Änderung `node tools/version.mjs` ausführen, sonst zeigen installierte Apps weiter die alte Fassung.

Sicherungs- und Abgleichdateien enthalten persönliche Daten und gehören nicht in dieses Repository. Sicherungen lassen sich mit einem Kennwort verschlüsseln (AES-GCM, Schlüssel aus PBKDF2 mit 310.000 Durchläufen).

## Quellen der Inhalte

U-Untersuchungen: Kinder-Richtlinie des G-BA. Zahnvorsorge: Früherkennungsrichtlinie des G-BA. Impfungen: STIKO 2026. Beikost und Grundbreie: Netzwerk Gesund ins Leben, Verbraucherzentrale, zum Aufbewahren KKH. Nüsse und Honig: BfR, Berufsverband der Kinder- und Jugendärzte. Die übrigen Rezepte sind eigene. Gewicht und Trinken: Nationale Stillkommission, MSD Manual, Universitätsklinikum Tübingen. Verträge und Gewährleistung: BGB, Verbraucherzentrale. Hauptuntersuchung: TÜV Süd, ADAC. Fieber: Elternleitlinie zum Umgang mit Fieber bei Kindern und Jugendlichen (DGKJ, 2025). Die App nennt keine Dosis und rechnet nur mit Abständen, die ihr selbst eintragt. Fristen: BEEG, TzBfG, VVG, Deutsche Rentenversicherung, Finanzverwaltung NRW. Allergievorbeugung: S3-Leitlinie Allergieprävention (2022). Einfrieren: Öko-Test, Landeszentrum für Ernährung Baden-Württemberg. Flecken: IKW, Verbraucherzentrale Hamburg. Pflegezeichen: GINETEX und ISO 3758:2023, Waschprogramme und Waschmittel: Forum Waschen, IKW, Stiftung Warentest, Umweltbundesamt. Stand Dezember 2026, ohne Gewähr. Die App ersetzt keine ärztliche, rechtliche oder steuerliche Beratung.

## Fremde Bestandteile

Die Pflegesymbole sind in vielen Ländern als Marken von GINETEX eingetragen. Vor einer Veröffentlichung im größeren Rahmen die Nutzung mit GINETEX Germany klären.

Schriften Gabarito und Figtree (SIL Open Font License), jsQR (Apache 2.0), qrcode-generator (MIT). Lizenztexte liegen bei den Dateien.
