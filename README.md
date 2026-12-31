# Poker-Trainer 2

Lernprogramm für Texas Hold'em No Limit am Tisch mit sechs Spielern: 19 Lektionen, Spieltisch mit fünf Gegnern, Review nach 25 echten Entscheidungen. Es geht um Spielchips, nicht um Geld.

## Zwei Fassungen, ein Code

| | Installierte App | Fassung in Claude |
|---|---|---|
| Start | Startbildschirm von iPad oder iMac | Seite in Claude |
| Ohne Internet | ja, nach dem ersten Start | nein |
| Review | nach festen Regeln | zusätzlich freie Analyse durch Claude, nur auf Knopfdruck |
| Lernstand | nur auf dem Gerät | im Claude-Konto |

Der Lernstand wandert per Code: *Lernen → Lernstand übertragen*. Codes aus Version 1 werden angenommen.

## Installieren

1. In diesem Repository unter *Settings → Pages* als Quelle *Deploy from a branch* wählen, dann den gewünschten Zweig und den Ordner `/ (root)`.
2. Nach etwa einer Minute die dort angezeigte Adresse öffnen.
   - iPad: in Safari *Teilen → Zum Home-Bildschirm*.
   - iMac: in Safari *Ablage → Zum Dock hinzufügen*.
3. Die App einmal mit Internet vom Startbildschirm öffnen. Danach startet sie auch im Flugmodus.

Die App auf dem Startbildschirm hat einen eigenen Speicher. Den Lernstand deshalb erst dort einspielen, nicht vorher in Safari.

## Datenschutz

Keine Anmeldung, keine Zugangsschlüssel, keine Aufrufe fremder Server. Der Lernstand gehört nicht in dieses Repository.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `js/engine.js` | Regeln, Handbewertung, Abrechnung |
| `js/audit.js` | zweite, unabhängige Abrechnung; läuft nach jeder Hand mit |
| `js/ranges.js` | mögliche Hände der Gegner, Gewinnchancen |
| `js/bots.js` | fünf Gegner; zwei passen sich an |
| `js/coach.js` | Bewertung mit Begründung, Auswahl der Schlüsselhände |
| `js/zahlen.js` | Herkunft der Prozentsätze: Richtwerte, Rechenwege, Nachschlageblatt |
| `js/lessons.js`, `quizzes.js`, `glossary.js`, `widgets.js` | Lektionen, Übungen, Begriffe, Grafiken |
| `js/store.js` | Lernstand, Übertragungscode, Übernahme aus Version 1 |
| `js/ui.js`, `table.js`, `review.js`, `main.js` | Oberfläche |
| `sw.js` | Offline-Betrieb |

Es gibt keinen Bauschritt. Nach jeder Änderung `node tools/stamp.js` ausführen, sonst erhalten installierte Apps die neue Fassung nicht.

## Prüfen

`npm test` benötigt nur Node.js ab Version 20:

- 20.000 simulierte Hände: beide Abrechnungen müssen identisch sein, auch bei All-in, Nebenpots und geteilten Pots.
- Kein Begriff steht in einer Lektion oder Übung, bevor er erklärt wurde.
- Das Review startet nach 25 Entscheidungen, zeigt drei bis fünf Hände, und jede Empfehlung hat eine Begründung.
- Die Dateiliste für den Offline-Betrieb ist aktuell.

## Grenzen der Bewertung

Die Empfehlungen beruhen auf vereinfachten Starthand-Tabellen und geschätzten Ranges, nicht auf einem Solver. Sie sind für den Einstieg gedacht. Knappe Entscheidungen werden als knapp behandelt und nicht als Fehler gezählt.

Schriften: Figtree und Zilla Slab, SIL Open Font License (`fonts/`).
