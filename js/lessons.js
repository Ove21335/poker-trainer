// Lehrplan. Jede Lektion hat denselben Aufbau: Problem, Begriff, Warum, Beispiel, Übung, Am Tisch.
// terms: Einträge aus dem Glossar, die hier eingeführt werden. problem darf nur frühere Begriffe verwenden.
// w: Name einer interaktiven Grafik aus widgets.js, skill: Übung aus quizzes.js
const L = [
{ id: 'g-ablauf', part: 'g', title: 'So läuft eine Hand ab', sub: 'Einsatzrunden, Karten und Ihre Möglichkeiten', skill: 'ablauf',
  problem: `<p>Sechs Spieler sitzen am Tisch. Jeder bekommt zwei eigene Karten, dazu kommen bis zu fünf gemeinsame. Wer bekommt am Ende die Chips in der Mitte?</p>`,
  terms: ['pot', 'blind', 'button', 'board', 'flop', 'turn', 'river', 'showdown', 'check', 'bet', 'call', 'raise', 'fold', 'allin'],
  why: `<p>Sie gewinnen auf zwei Wegen: Sie zeigen am Ende die beste Hand, oder alle anderen geben vorher auf. Der zweite Weg macht Poker zu mehr als einem Kartenvergleich.</p>
    <p>Die Blinds gibt es, damit überhaupt gespielt wird. Ohne Pflichteinsatz könnte jeder kostenlos auf zwei Asse warten. So kostet Warten Geld, und es lohnt sich, um den Pot zu kämpfen.</p>`,
  ex: `<p>Die Karten kommen in Schritten. Vor jedem Schritt liegt eine Einsatzrunde. Tippen Sie sich durch eine Hand.</p>`, w: 'ablauf',
  table: `<p>Achten Sie in den ersten Händen nur auf die Reihenfolge: Wer ist am Zug, wie viel kostet das Mitgehen, wie groß ist der Pot? Alles Weitere kommt danach.</p>` },

{ id: 'g-rang', part: 'g', title: 'Welche Hand schlägt welche', sub: 'Die Rangfolge und der Gleichstand', skill: 'win',
  problem: `<p>Am Showdown liegen sieben Karten vor Ihnen: zwei eigene, fünf gemeinsame. Nur fünf davon zählen. Welche, und schlagen sie die Hand des Gegners?</p>`,
  terms: ['paar', 'drilling', 'strasse', 'flush', 'fullhouse', 'kicker'],
  why: `<p>Die Rangfolge richtet sich nach der Seltenheit: Was seltener vorkommt, ist mehr wert. Ein Flush schlägt deshalb eine Straße, obwohl beide aus fünf Karten bestehen.</p>
    <p>Halten zwei Spieler dieselbe Hand, entscheiden die höheren Karten, zuletzt die Beikarte. Sind alle fünf Karten gleichwertig, wird der Pot geteilt. Die Farben selbst sind gleich viel wert.</p>`,
  ex: `<p>Alle Hände von oben nach unten. Der Prozentwert nennt, wie oft sie bei sieben Karten Ihre beste Hand ist.</p>`, w: 'rang',
  table: `<p>Sagen Sie sich nach jeder neuen Karte still, was Sie gerade halten. Prüfen Sie auch, ob Ihr Paar aus einer eigenen Karte stammt oder ganz auf dem Board liegt. Dann haben es alle.</p>` },

{ id: 'g-position', part: 'g', title: 'Wer später handelt, weiß mehr', sub: 'Ihr Platz am Tisch', skill: 'pos', skill2: 'ord',
  problem: `<p>Sie halten König und Neun in einer Farbe. Einmal handeln Sie als Erster, einmal als Vorletzter. Warum ist dieselbe Hand einmal ein Fold und einmal ein Raise?</p>`,
  terms: ['position', 'utg', 'hj', 'co', 'btn'],
  why: `<p>Wer später handelt, sieht zuerst, was die anderen tun. Schiebt ein Gegner, ist er oft schwach. Sie wissen das, bevor Sie Chips einsetzen.</p>
    <p>Außerdem folgen auf einem frühen Platz mehr Spieler. Jeder von ihnen kann eine starke Hand halten. Je weniger noch folgen, desto weniger Hand brauchen Sie.</p>
    <p>Die Blinds handeln vor dem Flop zuletzt, ab dem Flop aber zuerst. Sie sind deshalb trotz des Pflichteinsatzes schlechte Plätze.</p>`,
  ex: `<p>König und Neun in einer Farbe: Under the Gun ein Fold, weil noch fünf Spieler folgen. Auf dem Button ein Raise: Nur zwei Gegner sind übrig, und beide handeln ab dem Flop vor Ihnen. Tippen Sie auf einen Platz, um den Button dorthin zu legen.</p>`, w: 'reihe',
  table: `<p>Suchen Sie vor jeder Entscheidung zuerst den Button. Zählen Sie, wie viele Spieler nach Ihnen noch handeln. Erst dann schauen Sie auf Ihre Karten.</p>` },

{ id: 'g-start', part: 'g', title: 'Die meisten Hände wirft man weg', sub: 'Womit Sie ins Spiel gehen', skill: 'hand',
  problem: `<p>Sie haben zwei Karten bekommen, vor Ihnen haben alle aufgegeben. Spielen Sie, oder legen Sie weg?</p>`,
  terms: ['starthand', 'kuerzel', 'eroeffnen'],
  why: `<p>Jede Hand, die Sie spielen, kostet mindestens einen Big Blind, meist deutlich mehr. Schwache Karten treffen den Flop selten, und wenn doch, oft nur als zweitbeste Hand. Diese kleinen Verluste summieren sich. Gute Spieler spielen am Sechsertisch nur etwa jede vierte bis fünfte Hand.</p>
    <p>Wer als Erster ins Spiel kommt, erhöht. Bloßes Mitgehen verschenkt die Chance, den Pot sofort zu gewinnen. Außerdem laden Sie damit weitere Gegner ein.</p>
    <p>Zwei Karten einer Farbe bringen nur wenige Prozentpunkte. Sie machen aus einer schwachen Hand keine gute.</p>`,
  ex: `<p>Dunkelrot heißt erhöhen. Wechseln Sie den Platz: Je später Sie sitzen, desto mehr Hände lohnen sich.</p>`, w: 'eroeffnen',
  table: `<p>Die Standardhöhe zum Eröffnen beträgt 3 Big Blinds, also 60. Ist jemand nur mitgegangen, kommen je Mitgeher 20 dazu. Halten Sie sich in den nächsten 25 Entscheidungen streng an die Tabelle unter „Starthände“.</p>` },

{ id: 'g-odds', part: 'g', title: 'Lohnt sich das Mitgehen?', sub: 'Preis und Chance vergleichen', skill: 'odds',
  problem: `<p>Sie halten vier Herzen, die fünfte fehlt noch. Der Gegner setzt 50 in einen Pot von 100. Mitgehen oder aufgeben?</p>`,
  terms: ['gewinnchance', 'outs', 'potodds', 'draw'],
  why: `<p>Sie müssen nicht meistens gewinnen, nur oft genug für den Preis. Im Beispiel zahlen Sie 50 und spielen um 200: 100 lagen im Pot, 50 kamen vom Gegner, 50 von Ihnen. Gewinnen Sie jedes vierte Mal, erhalten Sie in vier Versuchen einmal 200 und zahlen viermal 50. Das geht genau auf. Sie brauchen also 25 %.</p>
    <p>Die Chance schätzen Sie über die Outs. Jede Karte kommt mit rund 2 % Wahrscheinlichkeit als nächste. Kommt noch eine Karte: Outs mal 2. Kommen noch zwei und müssen Sie dafür nicht noch einmal zahlen, etwa nach einem All-in: Outs mal 4.</p>`,
  ex: `<p>Flushchance: 9 Outs, offene Straßenchance: 8 Outs, Straßenchance mit einer Lücke: 4 Outs. Mit einer Karte ergibt das nach der Faustregel 18 %, 16 % und 8 %. Genau sind es 20 %, 17 % und 9 %. Verschieben Sie den Einsatz und beobachten Sie den Preis.</p>`, w: 'preis',
  table: `<p>Rechnen Sie vor jedem Call ab dem Flop den Preis aus: Einsatz geteilt durch Pot nach Ihrem Call. Halber Pot heißt immer 25 %, voller Pot immer 33 %.</p>` },

{ id: 'g-einsatz', part: 'g', title: 'Jeder Einsatz braucht einen Grund', sub: 'Setzen, damit bezahlt wird oder aufgegeben', skill: 'strat',
  problem: `<p>Der Gegner schiebt zu Ihnen. Sie könnten setzen. Aber wozu?</p>`,
  terms: ['value', 'bluff', 'semibluff'],
  why: `<p>Ein Einsatz bringt nur auf zwei Wegen Geld: Schwächere Hände bezahlen, oder bessere Hände geben auf. Trifft beides nicht zu, schieben Sie. Sonst vergrößern Sie den Pot nur gegen Hände, die Sie schlagen.</p>
    <p>Bluffen Sie bevorzugt mit einem Draw. Wird Ihr Einsatz bezahlt, haben Sie noch eine zweite Chance. Mit völlig wertlosen Karten haben Sie nur eine.</p>`,
  ex: `<p>Sie halten [[Ah Kd]] auf dem Flop [[Ks 7d 2c]]. Schwächere Könige und kleinere Paare bezahlen: ein Einsatz für den Wert. Halten Sie stattdessen [[Ah 5h]] auf [[Kh 9h 2c]], geben bessere Hände wie ein Paar Achten oft auf, und sonst kommt in etwa jedem fünften Fall mit der nächsten Karte Ihr Flush: ein Semi-Bluff.</p>`,
  table: `<p>Beenden Sie vor jedem Einsatz einen dieser Sätze: „Schlechtere Hände bezahlen, nämlich …“ oder „Bessere Hände geben auf, nämlich …“. Fällt Ihnen nichts ein, schieben Sie.</p>` },

{ id: 'a-range', part: 'a', title: 'Ranges: alle Hände, die ein Gegner haben kann', sub: 'Die Grundlage für alles Weitere', skill: 'range',
  problem: `<p>Karin erhöht als Erste am Tisch. Hat sie zwei Asse? Ass und König? Zwei Achten? Sie sollen reagieren, ohne ihre Karten zu kennen.</p>`,
  terms: ['range', 'kombi'],
  why: `<p>Wer auf eine einzelne Hand tippt, liegt fast immer falsch und entscheidet dann nach Gefühl. Besser ist die Frage: Mit welchen Händen würde sie genau so spielen? Gegen diese ganze Auswahl rechnen Sie.</p>
    <p>Nicht alle Hände sind gleich häufig. Ein bestimmtes Paar gibt es in 6 Kombinationen, AK in 16: 4 in einer Farbe, 12 in verschiedenen. Bei einer Erhöhung ist AK also fast dreimal so wahrscheinlich wie AA.</p>
    <p>Sichtbare Karten verkleinern die Zahl. Halten Sie selbst ein Ass, bleiben für AA nur noch 3 Kombinationen.</p>`,
  ex: `<p>Die Range hängt vom Platz ab. Under the Gun folgen fünf Spieler, also braucht man starke Karten: etwa 12 % aller Hände. Auf dem Button folgen nur zwei, das erlaubt etwa 37 %. Vergleichen Sie.</p>`, w: 'range',
  table: `<p>Benennen Sie bei jeder Erhöhung vor Ihnen den Platz des Gegners und schätzen Sie seine Range: eng, etwa jede achte Hand, oder weit, mehr als jede dritte.</p>` },

{ id: 'a-raise', part: 'a', title: 'Reaktion auf Erhöhungen', sub: 'Fold, Call oder noch einmal erhöhen', skill: 'def',
  problem: `<p>Sie halten Ass und Bube in verschiedenen Farben. Vor Ihnen erhöht jemand. Ist Ihre Hand gut genug?</p><p>[[As Jd]]</p>`,
  terms: ['dreibet', 'dominiert'],
  why: `<p>Die Frage lässt sich ohne die Range des Gegners nicht beantworten. Wer als Erster am Tisch erhöht, hat fünf Spieler hinter sich und braucht starke Karten, etwa 12 % aller Hände. Trifft Ihr Ass, hält er oft AK oder AQ und liegt vorn. Vom Button erhöht er mit etwa 37 %, darunter viele schwächere Asse. Dann liegen oft Sie vorn.</p>
    <p>Daraus folgen drei Regeln:</p>
    <ul><li><b>3-Bet</b> mit Händen, die gegen seine Range vorn liegen. So zahlen schwächere Hände mehr. Gegen frühe Plätze sind das nur QQ, KK, AA und AK. Gegen späte Plätze auch TT, JJ, AQ und einige mehr.</li>
    <li><b>Call</b> mit Händen, die gut mithalten, aber eine 3-Bet nicht vertragen: Schwächere Hände gäben auf, bessere blieben.</li>
    <li><b>Fold</b> mit Händen, die oft dominiert sind. Sie treffen und verlieren trotzdem, und zwar einen großen Pot.</li></ul>
    <p>Die Gewinnchance allein täuscht: AJo gewinnt gegen eine frühe Erhöhung rund 46 %. Das gilt aber nur, wenn alle fünf Karten kostenlos kämen. In Wirklichkeit folgen weitere Einsätze, und die verlieren Sie vor allem, wenn Sie dominiert sind.</p>`,
  ex: `<p>AJo auf dem Button gegen eine Erhöhung Under the Gun: Fold. AJo im Big Blind gegen eine Erhöhung vom Button: Call. Dieselben Karten, andere Range. Der Vergleich zeigt, wie viele Asse mit besserer und schlechterer Beikarte dahinterstehen.</p>`, w: 'dominanz',
  table: `<p>Fragen Sie bei jeder Erhöhung in dieser Reihenfolge: Wo sitzt der Gegner? Früh oder spät? Bin ich mit meiner Hand oft dominiert? Eine 3-Bet beträgt etwa das Dreifache seiner Erhöhung, aus den Blinds etwa das Vierfache, weil Sie danach zuerst handeln müssen.</p>` },

{ id: 'a-chance', part: 'a', title: 'Gewinnchancen schätzen', sub: 'Fünf Richtwerte statt langer Rechnung', skill: 'eq',
  problem: `<p>Der Gegner setzt alles. Den Preis kennen Sie: Sie brauchen 33 %. Aber wie oft gewinnt Ihre Hand überhaupt?</p>`,
  terms: ['ueberkarte', 'overpair'],
  why: `<p>Am Tisch bleiben nur Sekunden. Fast alle Situationen ähneln einem von wenigen Grundmustern. Wer diese Muster kennt, muss nur noch einordnen.</p>
    <p>Der Grund für die Werte ist die Zahl der Outs. Ein kleineres Paar hat gegen ein größeres nur 2 Outs, gewinnt also vor dem Flop nur in etwa jedem fünften Fall. Zwei Überkarten haben 6 Outs und fünf Karten Zeit, deshalb steht es fast gleich.</p>
    <p>Mit jeder Karte, die nicht hilft, sinkt die Chance. Auf dem Turn ist ein Draw nur noch etwa halb so viel wert wie auf dem Flop.</p>`,
  ex: `<p>Die Grundmuster im Vergleich, alle bis zum River gerechnet:</p>`, w: 'chancen',
  table: `<p>Schätzen Sie vor jedem größeren Call zuerst Ihre Chance und danach den Preis. Umgekehrt neigt man dazu, sich die Chance passend zu reden.</p>` },

{ id: 'a-board', part: 'a', title: 'Das Board lesen', sub: 'Wem hilft dieser Flop?', skill: 'tex',
  problem: `<p>Sie haben vor dem Flop erhöht, ein Gegner ging mit. Einmal liegt [[Kh 7c 2s]], einmal [[Js Ts 8d]]. Beide Male haben Sie nichts getroffen. Warum setzen Sie im ersten Fall und im zweiten eher nicht?</p>`,
  terms: ['toppair', 'trocken', 'nass', 'cbet'],
  why: `<p>Der Flop trifft nicht jeden gleich. Auf einem trockenen Board hat der Gegner meist nichts und kaum Aussicht auf Besserung. Ein kleiner Einsatz genügt, damit er aufgibt: etwa ein Drittel des Pots.</p>
    <p>Auf einem draw-lastigen Board hat er häufiger etwas, das er nicht weglegt. Setzen Sie dort seltener, aber größer: etwa zwei Drittel des Pots. So bezahlen Draws einen Preis, der höher ist als ihre Chance.</p>
    <p>Die Continuation Bet wirkt, weil Ihre Range nach der Erhöhung stärker ist. Hohe Karten auf dem Board passen besser zu Ihnen als zu jemandem, der nur mitgegangen ist.</p>`,
  ex: `<p>So verteilt sich die Range eines Gegners, der im Big Blind mitgegangen ist:</p>`, w: 'boards',
  table: `<p>Stellen Sie sich auf jedem Flop zwei Fragen: Liegen zwei oder drei Karten einer Farbe? Liegen die Werte eng beieinander? Zweimal nein heißt trocken: klein und oft setzen.</p>` },

{ id: 'a-wert', part: 'a', title: 'Erwartungswert und Bluff', sub: 'Was eine Entscheidung im Durchschnitt bringt', skill: 'ev',
  problem: `<p>River, Sie haben nichts. Im Pot liegen 100. Sie überlegen, 50 zu bluffen. Der Gegner gibt Ihrer Meinung nach in vier von zehn Fällen auf. In sechs von zehn verlieren Sie. Trotzdem setzen?</p>`,
  terms: ['ev', 'quote'],
  why: `<p>Eine einzelne Hand sagt wenig. Entscheidend ist, was herauskommt, wenn Sie dieselbe Entscheidung hundertmal treffen. Im Beispiel gewinnen Sie 40-mal 100 und verlieren 60-mal 50. Das sind 4.000 minus 3.000, also plus 1.000: im Schnitt 10 Chips je Versuch. Der Bluff lohnt sich, obwohl er meistens scheitert.</p>
    <p>Daraus folgt die Mindestquote: Sie riskieren 50, um 100 zu gewinnen. 50 geteilt durch 150 ergibt 33 %. Gibt der Gegner öfter auf, verdienen Sie.</p>
    <p>Deshalb ist auch ein verlorener Pot oft gut gespielt und ein gewonnener manchmal schlecht.</p>`,
  ex: `<p>Verändern Sie Einsatz und Aufgabequote:</p>`, w: 'ev',
  table: `<p>Merken Sie sich drei Werte für Bluffs: Halber Pot muss in einem Drittel der Fälle klappen, zwei Drittel Pot in 40 %, voller Pot in der Hälfte. Fragen Sie dann, ob dieser Gegner so oft aufgibt.</p>` },

{ id: 'a-stapel', part: 'a', title: 'Stapeltiefe', sub: 'Wie viel Geld steht noch dahinter?', skill: 'spr',
  problem: `<p>Sie halten das höchste Paar mit guter Beikarte, der Gegner setzt alles. Einmal hat er noch 200 hinter einem Pot von 150, einmal 2.000. Ist die Entscheidung dieselbe?</p>`,
  terms: ['effektiv', 'spr'],
  why: `<p>Je mehr Geld dahintersteht, desto stärker muss die Hand sein, mit der jemand alles einsetzt. Für 200 Chips riskiert man ein mittleres Paar oder einen Draw. Für 2.000 meist nur zwei Paare oder besser. Dasselbe Paar ist im ersten Fall gut genug, im zweiten oft geschlagen.</p>
    <p>Umgekehrt brauchen manche Hände tiefe Stapel. Ein kleines Paar trifft den Drilling nur in etwa jedem achten Fall. Damit sich das lohnt, muss der eine Treffer die sieben Fehlversuche bezahlen. Da Sie nicht jedes Mal den ganzen Stapel gewinnen, sollte er grob das 15- bis 20-Fache Ihres Calls betragen.</p>`,
  ex: `<p>Der Richtwert ist das Stapel-Pot-Verhältnis:</p>`, w: 'spr',
  table: `<p>Am Tisch sind die Stapel unterschiedlich groß. Schauen Sie vor dem Flop auf den effektiven Stapel: Mit kleinen Paaren gehen Sie nur gegen tiefe Stapel mit, gegen kurze nicht.</p>` },

{ id: 'a-lesen', part: 'a', title: 'Handlesen', sub: 'Die Range Runde für Runde eingrenzen', skill: 'read',
  problem: `<p>Der Gegner geht auf Flop und Turn mit. Auf dem River setzt er plötzlich groß. Was hat er?</p>`,
  terms: ['linie'],
  why: `<p>Jede Aktion streicht Hände aus der Range. Vor dem Flop bestimmt der Platz den Anfang. Danach fragen Sie in jeder Runde: Mit welchen dieser Hände würde er genau das tun? Der Rest fällt weg.</p>
    <p>Wichtig ist, dass die Linie zusammenpasst. Wer einen Draw hatte, geht mit und setzt erst, wenn die Karte kommt. Wer von Anfang an stark war, hätte meist früher erhöht. Passt der letzte Einsatz zu keiner sinnvollen Hand, steckt öfter ein Bluff dahinter.</p>`,
  ex: `<p>Ein Gegner erhöht vom Cutoff, Sie gehen im Big Blind mit. Verfolgen Sie, wie seine Range schrumpft:</p>`, w: 'trichter',
  table: `<p>Wählen Sie in jeder größeren Hand einen Gegner und sagen Sie sich nach jeder Aktion einen Satz: „Das macht er mit …“. Üben Sie das auch, wenn Sie selbst schon aufgegeben haben.</p>` },

{ id: 'a-plan', part: 'a', title: 'Planung über drei Einsatzrunden', sub: 'Vor dem Flop-Einsatz an Turn und River denken', skill: 'plan',
  problem: `<p>Sie setzen auf dem Flop, der Gegner geht mit. Der Turn bringt eine Karte, die Ihnen nicht gefällt. Jetzt erst fangen Sie an zu überlegen. Zu spät?</p>`,
  terms: ['barrel', 'schreck', 'potcontrol'],
  why: `<p>Einsätze wachsen mit dem Pot. Dreimal zwei Drittel des Pots machen aus 100 Chips im Pot am Ende rund 1.270. Wer mit einem mittleren Paar ohne Plan setzt, steht auf dem River vor einer Entscheidung um den ganzen Stapel.</p>
    <p>Überlegen Sie deshalb schon auf dem Flop, wie viele Einsätze Ihre Hand verträgt. Zwei Paare oder besser: drei. Höchstes Paar mit guter Beikarte: meist zwei. Mittleres Paar: höchstens einer, sonst den Pot klein halten.</p>
    <p>Bei Bluffs gilt: Ein Folgeeinsatz wirkt, wenn die neue Karte zu Ihrer Range passt, zum Beispiel ein Ass oder ein König. Bringt der Turn eine Karte, die dem Gegner hilft, hören Sie auf.</p>`,
  ex: `<p>Sie halten [[As Kd]], der Flop ist [[Kh 9h 4c]], der Gegner ist im Big Blind mitgegangen. Jede mögliche Turn-Karte und was sie für Sie bedeutet:</p>`, w: 'turnkarten',
  table: `<p>Bevor Sie auf dem Flop setzen, beantworten Sie: Was tue ich, wenn er mitgeht? Auf welchen Karten setze ich weiter, auf welchen höre ich auf?</p>` },

{ id: 'a-hoehe', part: 'a', title: 'Einsatzhöhen und was sie aussagen', sub: 'Der Preis ist eine Botschaft', skill: 'size',
  problem: `<p>Zweimal River, zweimal ein mittleres Paar. Einmal setzt der Gegner 30 in einen Pot von 200, einmal 300. Was sagt Ihnen der Unterschied?</p>`,
  terms: ['polar', 'overbet'],
  why: `<p>Mit einer mittleren Hand will niemand einen großen Pot spielen. Große Einsätze kommen deshalb meist von sehr starken Händen oder von Bluffs: Die Range ist polarisiert. Kleine Einsätze kommen oft von mittleren Händen, die günstig zum Showdown wollen.</p>
    <p>Für Ihre eigenen Einsätze gilt: Die Höhe bestimmt, welche Hände bezahlen. Wollen Sie, dass ein kleines Paar mitgeht, setzen Sie klein. Sollen Draws zu viel bezahlen, setzen Sie groß. Setzen Sie mit starken Händen und Bluffs gleich hoch, sonst verraten Sie sich.</p>`,
  ex: `<p>Was jede Höhe vom Gegner und von Ihnen verlangt:</p>`, w: 'hoehen',
  table: `<p>Entscheiden Sie zuerst, welche Hände bezahlen oder aufgeben sollen, und wählen Sie danach die Höhe. Nicht umgekehrt. Beobachten Sie auch, welcher Gegner bei guten Händen immer gleich hoch setzt.</p>` },

{ id: 'a-mehrere', part: 'a', title: 'Spiel gegen mehrere Gegner', sub: 'Warum weniger mehr ist', skill: 'multi',
  problem: `<p>Sie haben mit AK erhöht, drei Gegner gingen mit. Der Flop bringt [[Qh 8c 3d]]. Gegen einen Gegner würden Sie setzen. Auch gegen drei?</p>`,
  terms: ['nuts'],
  why: `<p>Ein Bluff gelingt nur, wenn alle aufgeben. Gibt jeder in 60 % der Fälle auf, klappt es gegen einen Gegner in 60 %, gegen zwei in 36 % und gegen drei nur noch in 22 %.</p>
    <p>Zugleich steigt die Wahrscheinlichkeit, dass jemand getroffen hat. Ein höchstes Paar mit schwacher Beikarte ist gegen einen Gegner gut, gegen drei oft nur noch zweitbeste Hand. Setzen Sie gegen mehrere vor allem für den Wert.</p>
    <p>Draws gewinnen dagegen an Reiz, wenn sie zu den Nuts führen: Mehr Spieler zahlen in den Pot. Ein Draw auf einen kleinen Flush wird gefährlicher, weil eher jemand den höheren hält.</p>`,
  ex: `<p>Wie oft ein Bluff gegen mehrere Gegner gelingt:</p>`, w: 'mehrere',
  table: `<p>Zählen Sie vor jedem Einsatz die Gegner. Ab zwei Gegnern streichen Sie reine Bluffs. Erhöhen Sie vor dem Flop kräftig genug, damit es gar nicht erst so viele werden.</p>` },

{ id: 'a-blinds', part: 'a', title: 'Blinds verteidigen', sub: 'Rabatt im Big Blind, Vorsicht im Small Blind', skill: 'blind',
  problem: `<p>Sie sitzen im Big Blind, der Button erhöht auf 60. Ihre Hand ist mittelmäßig. Ihre 20 Chips liegen schon im Pot. Zählen die noch Ihnen?</p>`,
  terms: ['steal', 'verteidigen'],
  why: `<p>Nein, die 20 gehören dem Pot. Sie senken aber den Preis: Sie zahlen nur 40 für einen Pot von dann 130, brauchen also 31 %. Ein Spieler ohne Blind zahlt 60 für 150 und braucht 40 %. Außerdem kann nach Ihnen niemand mehr erhöhen. Deshalb darf der Big Blind deutlich mehr Hände mitgehen.</p>
    <p>Vom Button und Cutoff wird oft erhöht, um die Blinds zu stehlen. Geben Sie immer auf, verdient der Gegner mit jeder Hand. Deshalb verteidigen Sie gegen späte Plätze viel, gegen frühe wenig.</p>
    <p>Der Small Blind hat weniger Rabatt, handelt ab dem Flop immer zuerst, und der Big Blind kann noch erhöhen. Gehen Sie dort nur mit guten Händen mit.</p>`,
  ex: `<p>Je größer die Erhöhung, desto mehr Gewinnchance brauchen Sie:</p>`, w: 'blindpreis',
  table: `<p>Prüfen Sie im Big Blind immer beides: Woher kommt die Erhöhung, und wie groß ist sie? Nach dem Flop gilt trotz Rabatt: Ohne Paar und ohne Draw geben Sie meist auf.</p>` },

{ id: 'a-typen', part: 'a', title: 'Sich an Gegnertypen anpassen', sub: 'Dieselbe Hand, anderer Gegner, andere Entscheidung', skill: 'opp',
  problem: `<p>Auf dem River haben Sie nichts und überlegen zu bluffen. Bernd ist mit fast jeder Hand dabei und gibt nie auf. Ute wirft bei jedem Einsatz weg. Welcher Bluff ist richtig?</p>`,
  terms: ['vpip', 'pfr', 'typ'],
  why: `<p>Alle bisherigen Richtwerte gelten gegen einen durchschnittlichen Gegner. Jede Abweichung ist eine Gelegenheit: Wer zu selten aufgibt, bezahlt Ihre guten Hände. Wer zu oft aufgibt, lässt sich bluffen.</p>
    <p>Zwei Zahlen reichen für den Anfang: Wie viele Hände spielt jemand, und wie viele davon erhöht er? Unter etwa 27 % sind wenige Hände. Aggressiv ist, wer mindestens die Hälfte davon erhöht.</p>
    <p>Vorsicht bei kleinen Zahlen: Nach zehn Händen sagt der Wert fast nichts. Ab etwa 30 wird er brauchbar. Und Gegner beobachten auch Sie: Einige am Tisch passen sich an, wenn Sie zu oft aufgeben oder zu viele Hände erhöhen.</p>`,
  ex: `<p>Die vier Typen und Ihre Antwort:</p>`, w: 'typen',
  table: `<p>Tippen Sie am Tisch auf einen Gegner, um seine Zahlen zu sehen. Ab 30 beobachteten Händen ordnen Sie ihn ein. Formulieren Sie für jeden eine einzige Änderung, zum Beispiel: „Gegen Bernd bluffe ich nicht.“</p>` }
];
const LMAP = Object.fromEntries(L.map((l, i) => [l.id, Object.assign(l, { nr: l.part === 'g' ? i + 1 : i - 5, i })]));
// Karten im Text: [[Ah Kd]]
const fillCards = s => s.replace(/\[\[([^\]]+)\]\]/g, (_, c) => K(c, 'sm'));
const LNAME = l => `${l.part === 'g' ? 'Grundlagen' : 'Aufbau'} ${l.nr}`;
