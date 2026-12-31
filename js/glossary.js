// Glossar: jeder Fachbegriff mit Erklärung und der Lektion, die ihn einführt.
// re erkennt den Begriff im Text. Begriffe werden dort antippbar, und der Test prüft damit die Reihenfolge.
const GLOSS = [
  ['pot', 'Pot', 'Pots?', 'Alle Chips in der Mitte, die in dieser Hand schon gesetzt wurden. Wer die Hand gewinnt, erhält den Pot.', 'g-ablauf'],
  ['stapel', 'Stapel', 'Startstapel|Stapeln?|Stapels', 'Die Chips, die ein Spieler noch vor sich liegen hat und setzen kann. Chips im Pot gehören nicht mehr dazu. Mehr als Ihren Stapel können Sie in einer Hand nicht verlieren.', 'g-ablauf'],
  ['blind', 'Blinds', 'Small Blinds?|Big Blinds?|Blinds?', 'Pflichteinsätze, die zwei Spieler zahlen, bevor sie ihre Karten kennen: der Small Blind (hier 10) und der Big Blind (hier 20). Der Big Blind dient auch als Maßeinheit für Einsätze.', 'g-ablauf'],
  ['button', 'Button', 'Dealer-Button|Buttons?', 'Die runde Marke mit dem „D“. Sie wandert nach jeder Hand einen Platz weiter und bestimmt die Reihenfolge am Tisch.', 'g-ablauf'],
  ['board', 'Board', 'Boards?', 'Die offenen Karten in der Mitte. Sie gehören allen Spielern gemeinsam.', 'g-ablauf'],
  ['flop', 'Flop', 'Flops?', 'Die ersten drei offenen Karten. Sie kommen nach der ersten Einsatzrunde.', 'g-ablauf'],
  ['turn', 'Turn', 'Turns?', 'Die vierte offene Karte.', 'g-ablauf'],
  ['river', 'River', 'Rivers?', 'Die fünfte und letzte offene Karte.', 'g-ablauf'],
  ['showdown', 'Showdown', 'Showdowns?', 'Das Aufdecken am Ende, wenn nach der letzten Einsatzrunde noch mindestens zwei Spieler dabei sind.', 'g-ablauf'],
  ['check', 'Check', 'Checks?', 'Schieben: nichts setzen und trotzdem in der Hand bleiben. Geht nur, solange in dieser Runde niemand gesetzt hat.', 'g-ablauf'],
  ['bet', 'Bet', 'Bets?', 'Als Erster in einer Einsatzrunde setzen.', 'g-ablauf'],
  ['call', 'Call', 'Calls?', 'Mitgehen: genau so viel bezahlen, wie der Gegner gesetzt hat.', 'g-ablauf'],
  ['raise', 'Raise', 'Raises?', 'Erhöhen: mehr setzen als der Spieler davor. Die anderen müssen nachzahlen oder aufgeben.', 'g-ablauf'],
  ['fold', 'Fold', 'Folds?', 'Aufgeben: Karten weglegen. Bereits gesetzte Chips bleiben im Pot.', 'g-ablauf'],
  ['allin', 'All-in', 'All-ins?', 'Alle eigenen Chips setzen. „No Limit“ heißt: Das ist jederzeit erlaubt.', 'g-ablauf'],

  ['paar', 'Paar', 'Paare?n?', 'Zwei Karten mit gleichem Wert, zum Beispiel zwei Neunen.', 'g-rang'],
  ['drilling', 'Drilling', 'Drillinge?n?', 'Drei Karten mit gleichem Wert.', 'g-rang'],
  ['strasse', 'Straße', 'Straßen?', 'Fünf Werte in Folge, die Farben sind egal. Das Ass zählt oben (10-J-Q-K-A) oder unten (A-2-3-4-5).', 'g-rang'],
  ['flush', 'Flush', 'Flush|Flushs', 'Fünf Karten derselben Farbe, zum Beispiel fünf Herzen.', 'g-rang'],
  ['fullhouse', 'Full House', 'Full House', 'Ein Drilling und ein Paar zusammen.', 'g-rang'],
  ['kicker', 'Beikarte', 'Beikarten?|Kicker', 'Die höchste übrige Karte. Sie entscheidet, wenn zwei Spieler dieselbe Hand halten. International heißt sie Kicker.', 'g-rang'],

  ['position', 'Position', 'Position(?:en)?', 'Ihr Platz im Verhältnis zum Button. Er bestimmt, ob Sie früh oder spät handeln.', 'g-position'],
  ['utg', 'Under the Gun (UTG)', 'Under the Gun|UTG', 'Der Platz links vom Big Blind. Handelt vor dem Flop als Erster, fünf Spieler folgen noch.', 'g-position'],
  ['hj', 'Hijack (HJ)', 'Hijack|HJ', 'Der zweite Platz nach dem Big Blind. Vier Spieler folgen noch.', 'g-position'],
  ['co', 'Cutoff (CO)', 'Cutoff|CO', 'Der Platz direkt vor dem Button. Drei Spieler folgen noch.', 'g-position'],
  ['btn', 'BTN, SB, BB', 'BTN|SB|BB', 'Kürzel am Tisch: BTN ist der Button, SB der Small Blind, BB der Big Blind.', 'g-position'],

  ['starthand', 'Starthand', 'Starth[aä]nde?', 'Ihre zwei eigenen Karten vor dem Flop.', 'g-start'],
  ['kuerzel', 'Kürzel für Starthände', '[AKQJT2-9]{2}[so]', 'A = Ass, K = König, Q = Dame, J = Bube, T = 10. Ein „s“ heißt: beide Karten in einer Farbe. Ein „o“ heißt: verschiedene Farben. AKs ist also Ass und König in einer Farbe.', 'g-start'],
  ['eroeffnen', 'Eröffnen', '[Ee]röffnen|[Ee]röffnet|Eröffnung', 'Als Erster freiwillig Chips setzen, wenn vorher alle aufgegeben haben. Das geschieht mit einer Erhöhung.', 'g-start'],

  ['gewinnchance', 'Gewinnchance', 'Gewinnchancen?', 'Wie oft Ihre Hand am Ende gewinnt, wenn alle Karten ausgeteilt werden. International heißt sie Equity.', 'g-odds'],
  ['outs', 'Outs', 'Outs?', 'Die Karten, die Ihre Hand vermutlich zur besten machen.', 'g-odds'],
  ['potodds', 'Pot Odds', 'Pot Odds', 'Der Preis eines Calls: Ihr Einsatz geteilt durch den Pot nach Ihrem Call. Liegt Ihre Gewinnchance darüber, lohnt sich das Mitgehen.', 'g-odds'],
  ['draw', 'Draw', 'Draws?|Flushchancen?|Straßenchancen?', 'Eine Hand, der noch eine Karte zu Flush oder Straße fehlt. Flushchance: vier Karten einer Farbe. Offene Straßenchance: vier Werte in Folge, zwei Werte helfen.', 'g-odds'],

  ['value', 'Einsatz für den Wert', 'für den Wert|Wert-Einsatz|Value', 'Sie setzen, damit schwächere Hände bezahlen. International: Value Bet.', 'g-einsatz'],
  ['bluff', 'Bluff', 'Bluffs?|[Bb]luffen|blufft|geblufft', 'Sie setzen mit einer schwachen Hand, damit bessere Hände aufgeben.', 'g-einsatz'],
  ['semibluff', 'Semi-Bluff', 'Semi-Bluffs?', 'Ein Bluff mit einer Hand, die noch treffen kann. Sie gewinnen, wenn der Gegner aufgibt, oder wenn Ihre Karte kommt.', 'g-einsatz'],

  ['range', 'Range', 'Ranges?', 'Die Gesamtheit aller Hände, mit denen ein Spieler so handeln würde. Sie kennen seine Karten nicht, können die Range aber eingrenzen.', 'a-range'],
  ['kombi', 'Kombination', 'Kombinationen|Kombination', 'Eine konkrete Zusammenstellung zweier Karten. Ein Paar gibt es in 6 Kombinationen, zwei Karten in einer Farbe in 4, in verschiedenen Farben in 12.', 'a-range'],

  ['handanteil', 'Handanteil', 'Handanteile?', 'Welchen Teil aller Hände jemand so spielt: gespielte Kombinationen geteilt durch 1.326. So viele Kombinationen aus zwei Karten gibt es insgesamt.', 'a-prozent'],
  ['duell', 'Duell', 'Duelle?n?|Duells', 'Der Vergleich zweier bekannter Hände, zum Beispiel ein Paar Achten gegen Ass und König. Teilt man alle möglichen restlichen Karten aus, lässt sich zählen, wie oft welche Hand gewinnt.', 'a-prozent'],

  ['dreibet', '3-Bet', '3-Bets?', 'Die erneute Erhöhung nach einer Erhöhung. Die Zählung beginnt beim Big Blind: Er ist der erste Einsatz, die Erhöhung der zweite, die nächste Erhöhung der dritte.', 'a-raise'],
  ['dominiert', 'Dominiert', '[Dd]ominierte?n?|[Dd]ominiert|Dominanz', 'Zwei Hände teilen eine Karte, und die andere Hand hat die bessere Beikarte. AJ ist von AQ dominiert: Kommt ein Ass, haben beide ein Paar Asse, aber AQ gewinnt.', 'a-raise'],

  ['ueberkarte', 'Überkarte', 'Überkarten?', 'Eine eigene Karte, die höher ist als alle Karten auf dem Board oder höher als das Paar des Gegners.', 'a-chance'],
  ['overpair', 'Überpaar', 'Überpaare?n?', 'Ein eigenes Paar, das höher ist als alle Karten auf dem Board. International: Overpair.', 'a-chance'],

  ['toppair', 'Höchstes Paar', '[Hh]öchste[sn]? Paar', 'Eine eigene Karte bildet mit der höchsten Karte des Boards ein Paar. International: Top Pair.', 'a-board'],
  ['trocken', 'Trockenes Board', '[Tt]rockene[sn]? (?:Boards?|Flops?)|[Tt]rocken', 'Ein Board, auf dem kaum jemand auf eine Straße oder einen Flush warten kann: lauter verschiedene Farben, Werte weit auseinander. Beispiel: K-7-2 in drei Farben. Wer hier nichts hat, bekommt mit der nächsten Karte selten etwas Starkes.', 'a-board'],
  ['nass', 'Draw-lastiges Board', '[Dd]raw-lastige?[snr]?', 'Das Gegenteil von trocken. Auf diesem Board haben viele Hände einen Draw, ihnen fehlt also nur noch eine Karte zu Straße oder Flush. Das passiert, wenn Karten dieselbe Farbe haben und die Werte nah beieinander liegen. Beispiel: J-10-8 mit zwei Pik. International heißt es auch nasses Board.', 'a-board'],
  ['cbet', 'Continuation Bet', 'Continuation Bets?', 'Der Einsatz auf dem Flop durch den Spieler, der vor dem Flop zuletzt erhöht hat. Er setzt seine Geschichte fort.', 'a-board'],

  ['ev', 'Erwartungswert', 'Erwartungswerte?s?', 'Der durchschnittliche Gewinn oder Verlust einer Entscheidung, wenn man sie sehr oft wiederholt. Kürzel: EV.', 'a-wert'],
  ['quote', 'Mindestquote', 'Mindestquoten?', 'Wie oft der Gegner aufgeben muss, damit ein reiner Bluff kein Geld kostet: Einsatz geteilt durch Pot plus Einsatz.', 'a-wert'],

  ['tiefe', 'Stapeltiefe', 'Stapeltiefe|[Tt]iefen? Stapeln?|[Kk]urzen? Stapeln?', 'Wie groß die Stapel im Verhältnis zum Pot sind. Tiefe Stapel: Es kann noch ein Vielfaches des Pots gesetzt werden. Kurze Stapel: Es ist kaum mehr übrig, als schon im Pot liegt.', 'a-stapel'],
  ['effektiv', 'Effektiver Stapel', '[Ee]ffektive[rn]? Stapel', 'Der kleinere der beiden Stapel. Hat ein Spieler 2.000 und der andere 600, geht es zwischen ihnen um höchstens 600. Den Rest kann niemand gewinnen.', 'a-stapel'],
  ['spr', 'Stapel-Pot-Verhältnis', 'Stapel-Pot-Verhältnis|SPR', 'Effektiver Stapel geteilt durch den Pot auf dem Flop. Kürzel: SPR. Je kleiner die Zahl, desto weniger Hand brauchen Sie für alle Chips.', 'a-stapel'],

  ['linie', 'Linie', 'Linien?', 'Die Folge aller Aktionen eines Spielers in einer Hand, etwa: mitgehen, mitgehen, dann groß setzen.', 'a-lesen'],

  ['barrel', 'Folgeeinsatz', 'Folgeeinsätze?n?|Folgeeinsatz', 'Ein weiterer Einsatz auf Turn oder River, nachdem Sie schon in der Runde davor gesetzt haben. International: Barrel.', 'a-plan'],
  ['schreck', 'Schreckkarte', 'Schreckkarten?', 'Eine Karte, die viele Hände des Gegners stärker macht oder stark aussehen lässt, etwa die dritte Karte einer Farbe.', 'a-plan'],
  ['potcontrol', 'Pot klein halten', 'Pot klein (?:zu )?halten|Pot klein hält|hält den Pot klein', 'Mit einer mittleren Hand schieben statt setzen, damit keine großen Einsätze folgen, die nur bessere Hände bezahlen.', 'a-plan'],

  ['polar', 'Polarisiert', '[Pp]olarisierte?n?|polarisiert', 'Eine Range aus sehr starken Händen und Bluffs, ohne mittlere Hände. Typisch für große Einsätze.', 'a-hoehe'],
  ['overbet', 'Überpot-Einsatz', 'Überpot-Einsätze?n?|Überpot-Einsatz', 'Ein Einsatz, der größer ist als der Pot. International: Overbet.', 'a-hoehe'],

  ['nuts', 'Nuts', 'Nuts', 'Die bestmögliche Hand auf dem aktuellen Board.', 'a-mehrere'],

  ['steal', 'Blinds stehlen', 'Blinds stehlen|Blinds zu stehlen|Stehlversuche?', 'Aus später Position vor allem deshalb erhöhen, weil die Blinds oft aufgeben. International: Steal.', 'a-blinds'],
  ['verteidigen', 'Blind verteidigen', '[Vv]erteidigen|[Vv]erteidigt|Verteidigung', 'Im Blind gegen eine Erhöhung nicht aufgeben, sondern mitgehen oder erneut erhöhen.', 'a-blinds'],

  ['vpip', 'Spielanteil', 'Spielanteil|VPIP', 'Anteil der Hände, in die ein Spieler freiwillig Chips setzt. International: VPIP. Unter etwa 27 % gilt hier als wenig.', 'a-typen'],
  ['pfr', 'Erhöhungsanteil', 'Erhöhungsanteil|PFR', 'Anteil der Hände, mit denen ein Spieler vor dem Flop erhöht. International: PFR.', 'a-typen'],
  ['typ', 'Aggressiv und passiv', '[Pp]assive?[rnsm]?|[Aa]ggressive?[rnsm]?', 'Aggressiv: setzt und erhöht oft selbst. Passiv: schiebt und geht meist nur mit.', 'a-typen']
].map(([id, name, re, def, since]) => ({ id, name, re, def, since }));
const W = 'A-Za-zÄÖÜäöüß0-9';
const GRE = new RegExp(`(?<![${W}-])(?:${GLOSS.map(g => `(?<${g.id}>${g.re})`).sort((a, b) => b.length - a.length).join('|')})(?![${W}])(?!-[${W}])`, 'g');
const GMAP = Object.fromEntries(GLOSS.map(g => [g.id, g]));
const termsIn = text => [...text.matchAll(GRE)].map(m => ({ id: Object.keys(m.groups).find(k => m.groups[k] !== undefined), text: m[0], at: m.index }));
