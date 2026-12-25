# Familienkram

Familien-Organizer fürs Handy: Termine, Einkaufsliste, Medikamente, Rechnungen, Kindertermine, Geschenke und Elternzeit.

Die App läuft offline im Browser oder vom Startbildschirm. Alle Einträge liegen nur auf dem jeweiligen Gerät (IndexedDB), es gibt weder Konto noch Server.

## Installieren

Seite am Handy öffnen, „Zum Home-Bildschirm“ oder „App installieren“ wählen und erst danach Daten eintragen.

## Ändern

`index.html` enthält die ganze App. Nach jeder Änderung `VERSION` in `sw.js` erhöhen, sonst zeigen installierte Apps weiter die alte Fassung.

Sicherungsdateien (`familienkram-sicherung-….json`) enthalten persönliche Daten und gehören nicht in dieses Repository.

## Hinweise

U-Zeiträume nach der Kinder-Richtlinie des G-BA, Impftermine nach STIKO 2026. Kein Ersatz für die Beratung in der Kinderarztpraxis.

Schriften: Gabarito und Figtree, Lizenz siehe `*-LICENSE.txt`.
