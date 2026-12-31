// Herkunft der Prozentsätze: Richtwerte zum Nachschlagen, Rechenwege für Übungen, Tabellen und Review.
const N = k => [...k].reduce((s, x) => s + combos(x), 0), of1326 = s => `${N(s)} von 1.326 Kombinationen`;
const CATN = ['eine hohe Karte', 'ein Paar', 'zwei Paare', 'einen Drilling', 'eine Straße', 'einen Flush', 'ein Full House', 'einen Vierling', 'einen Flush'];
const pc1 = x => (x * 100).toFixed(1).replace('.', ',');

// ---------- Duelle vor dem Flop: Richtwerte, der Test vergleicht sie mit dem Rechenkern ----------
const DUELL = [
  ['Höheres Paar gegen niedrigeres Paar', 'Qs Qh', '8d 8c', .8, 'Das niedrigere Paar braucht einen Drilling, also eine von 2 Karten. Fünf Karten kommen noch: 2 mal 2 % mal 5 ergibt 20 %.'],
  ['Paar gegen zwei niedrigere Karten', '8s 8h', '7d 5c', .85, 'Ein einzelner Treffer reicht dem Gegner nicht, denn 7 und 5 bilden nur niedrigere Paare. Er braucht zwei Treffer, eine Straße oder einen Flush.'],
  ['Paar gegen eine höhere und eine niedrigere Karte', '8s 8h', 'Ad 5c', .7, 'Nur die höhere Karte hilft dem Gegner mit einem Treffer: 3 Karten mal 2 % mal 5 ergibt 30 %.'],
  ['Paar gegen zwei höhere Karten', '8s 8h', 'Ad Kc', .55, 'Dem Gegner helfen 6 Karten: 6 mal 2 % mal 5 wären 60 %. Doppelte Treffer zählen aber nur einmal, und auch Ihr Paar kann besser werden. Es bleiben etwa 45 %.'],
  ['Gleiche Karte, bessere Beikarte', 'As Kd', 'Ah Qc', .7, 'Kommt ein Ass, haben beide dasselbe Paar, und die Beikarte entscheidet. Dem Gegner helfen meist nur seine 3 restlichen Damen: 3 mal 2 % mal 5 ergibt 30 %.'],
  ['Zwei höhere Karten gegen zwei niedrigere', 'As Kd', 'Qh Jc', .65, 'Trifft niemand, gewinnt die höhere Karte. Treffen beide, gewinnt das höhere Paar. Der Gegner muss also treffen, während Sie leer ausgehen.'],
  ['Höchste Karte, aber schwache Beikarte', 'As 5d', 'Kh Qc', .6, 'Ihr Ass gewinnt, wenn niemand trifft. Trifft aber nur Ihre 5, genügt dem Gegner jedes eigene Paar.']
];
// Welches Duell liegt vor? Liefert [Nummer, true wenn h vorn liegt] oder null
function duelOf(h, v) {
  const s = x => x.map(rk).sort((p, q) => q - p), [a, b] = s(h), [x, y] = s(v);
  const one = (a, b, x, y) => {
    if (a === b) return x === y ? (a > x ? 0 : -1) : x < a ? 1 : y > a ? 3 : x > a && y < a ? 2 : -1;
    if (x === y) return -1; const same = [a, b].filter(r => r === x || r === y);
    if (same.length) return same.length === 1 && a + b > x + y ? 4 : -1;
    return b > x ? 5 : a > x && b < y ? 6 : -1;
  };
  let i = one(a, b, x, y); if (i >= 0) return [i, true]; i = one(x, y, a, b); return i >= 0 ? [i, false] : null;
}

// ---------- Outs: Muster ab dem Flop ----------
const OUTS = [
  ['Eigenes Paar gegen ein höheres Paar', 2, '9s 9d', 'Kc Jh', 'Ks 7d 4c', 'die beiden übrigen Neunen'],
  ['Straßenchance mit einer Lücke', 4, 'Ts 9c', 'Ks Qd', 'Kh 7d 6c', 'vier Achten'],
  ['Paar mit dem Board gegen ein höheres Paar', 5, 'Ac 9d', 'Ks Qd', 'Kh 9c 2s', 'zwei Neunen und drei Asse'],
  ['Zwei höhere Karten gegen ein Paar', 6, 'As Kd', '9h 9c', '8s 5d 2c', 'drei Asse und drei Könige'],
  ['Offene Straßenchance', 8, '9s 8c', 'Ks Qd', 'Kh Td 7c', 'vier Buben und vier Sechsen'],
  ['Flushchance', 9, '7h 6h', 'Ks Qd', 'Kh 9h 2c', '13 Herzen minus die 4 sichtbaren']
];
const exact2 = n => 1 - (47 - n) * (46 - n) / (47 * 46), exact1 = n => n / 46;
// Rechenweg für zwei bekannte Hände auf Flop oder Turn
function outSteps(h, v, b, e) {
  const o = outsOf(h, v, b), f = b.length === 3 ? 4 : 2, by = {}; for (const [c, p] of o.list) (by[CATN[catOf(p)]] ||= []).push(c);
  const x = Math.round(o.est * 100);
  return { who: `<b>Wer liegt vorn?</b> Sie: ${describe(evalHand([...h, ...b]))}. Gegner: ${describe(evalHand([...v, ...b]))}. ${o.front ? 'Sie liegen vorn.' : 'Der Gegner liegt vorn.'}`,
    outs: `<b>Welche Karten drehen das?</b> ${Object.entries(by).map(([n, c]) => `${cards(c.sort((p, q) => su(p) - su(q) || q - p), 'xs')} für ${n}`).join(', ')}. Das sind ${o.n} Outs für ${o.front ? 'den Gegner' : 'Sie'}.`,
    sum: `<b>Umrechnen:</b> Es ${f === 4 ? 'kommen noch zwei Karten, also mal 4' : 'kommt noch eine Karte, also mal 2'}: ${o.n} mal ${f} ergibt ${x} %.${o.front ? ` So oft überholt Sie der Gegner. Ihnen bleiben 100 minus ${x}, also etwa ${100 - x} %.` : ' Das ist Ihre Gewinnchance.'}`,
    exact: e === undefined ? '' : `Vollständig ausgezählt sind es ${pc(e)}.`, o };
}

// ---------- Gewinnchance gegen eine Range: Tabelle der Gruppen ----------
const GNAME = { hp: 'höheres Paar', kp: 'niedrigeres Paar', zo: 'zwei höhere Karten', eo: 'genau eine höhere Karte', no: 'keine höhere Karte',
  pb: 'Paar, höher als Ihre niedrigere Karte', ps: 'Paar unter Ihren beiden Karten', bk: 'gleiche Karte, bessere Beikarte', sk: 'gleiche Karte, schwächere Beikarte', gl: 'dieselbe Hand', hk: 'andere Karten, die höchste beim Gegner', uk: 'andere Karten, die höchste bei Ihnen',
  stark: 'höchstes Paar oder besser', mittel: 'kleinere Paare', draw: 'Draws', nichts: 'nichts getroffen', rest: 'übrige Hände' };
function groupTable(grp, e, post) {
  return `<div class="scroll"><table class="gt"><thead><tr><th>Der Gegner hat</th><th>wie oft</th><th>Sie gewinnen</th><th>ergibt</th></tr></thead><tbody>${grp.filter(q => q[1] >= .005).map(([id, s, q, ex]) => `<tr><th>${GNAME[id]}${post || id === 'rest' || !ex ? '' : ` <small>z. B. ${ex}</small>`}</th><td>${pc(s)}</td><td>${pc(q)}</td><td>${pc1(s * q)}</td></tr>`).join('')}<tr class="su"><th>Summe</th><td>100 %</td><td></td><td>${pc(e)}</td></tr></tbody></table></div>`;
}

// ---------- Antwort auf eine Erhöhung als Liste ----------
const PN = i => R[i] === 'T' ? '10-10' : R[i] + R[i];
function listOf(set) {
  const out = [], runs = (a, f, all) => { a.sort((x, y) => x - y); for (let i = 0; i < a.length;) { let j = i; while (a[j + 1] === a[j] + 1) j++; const n = j - i; out.push(n === 0 ? f(a[i]) : n === 1 ? `${f(a[i])}, ${f(a[j])}` : `${f(a[i])} bis ${f(a[j])}`); i = j + 1; } };
  const p = [...set].filter(k => k.length === 2).map(k => R.indexOf(k[0])); runs(p, PN);
  for (const s of ['s', 'o']) for (let h = 12; h > 0; h--) runs([...set].filter(k => k[2] === s && k[0] === R[h]).map(k => R.indexOf(k[1])), r => R[h] + R[r] + s);
  return out.join(', ');
}
const without = (a, b) => new Set([...a].filter(k => !b.has(k)));
const answerRows = (ph, seats) => { const d = DEF[ph]; return [['3-Bet', without(d.re, d.mix)], ...seats.map(s => [seats.length > 1 || s !== 'BTN' ? `Call ${s === 'BTN' ? 'ohne Blind' : 'im ' + POSN[s]}` : 'Call', without(seatSet(d, s), without(d.re, d.mix))])].map(([n, s]) => `<li><b>${n}:</b> ${listOf(s)}</li>`).join('') + (d.mix.size ? `<li><b>Beides richtig:</b> ${listOf(d.mix)} als Call oder als 3-Bet</li>` : ''); };

// ---------- Nachschlageblatt ----------
const PRICE = [[1 / 3, '⅓ Pot'], [.5, '½ Pot'], [2 / 3, '⅔ Pot'], [.75, '¾ Pot'], [1, '1 Pot'], [1.5, '1½ Pot']];
const tab = (h, rows) => `<div class="scroll"><table class="gt"><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((x, i) => i ? `<td>${x}</td>` : `<th>${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const zahlen = () => `<p>Jeder Prozentsatz in dieser App gehört zu einer von vier Arten. <b>Lernen</b> sollten Sie nur die fett gedruckten Zahlen, den Rest schlagen Sie hier nach.</p>
  <h3>1. Handanteil: Wie viele Hände spielt jemand?</h3><p>Kombinationen zählen und durch 1.326 teilen. Paar <b>6</b>, eine Farbe <b>4</b>, verschiedene Farben <b>12</b>.</p>
  ${tab(['Eröffnet vom Platz', 'Kombinationen', 'Anteil'], OPENERS.map(p => [POSN[p], N(OPEN[p]), p === 'UTG' || p === 'BTN' ? `<b>${pc(share(OPEN[p]))}</b>` : pc(share(OPEN[p]))]))}
  <h3>2. Preis: Wie oft muss es klappen?</h3><p>Mitgehen: Einsatz geteilt durch den Pot nach Ihrem Call. Bluff: Einsatz geteilt durch Pot plus Einsatz.</p>
  ${tab(['Einsatz', 'Mitgehen braucht', 'Bluff braucht'], PRICE.map(([x, n]) => { const w = x === .5 || x === 1; return [n, ...[x / (1 + 2 * x), x / (1 + x)].map(y => w ? `<b>${pc(y)}</b>` : pc(y))]; }))}
  <h3>3. Zwei bekannte Hände</h3><p>Vor dem Flop gelten Richtwerte. Die erste Hand gewinnt in:</p>
  ${tab(['Duell vor dem Flop', 'Beispiel', 'Chance'], DUELL.map(([n, a, b, e]) => [n, `${K(a, 'xs')} <i class="vs">–</i> ${K(b, 'xs')}`, `<b>${pc(e)}</b>`]))}
  <p>Ab dem Flop zählen Sie die Outs der Hand, die hinten liegt. Eine Karte: mal 2. Zwei Karten: mal 4. Wer vorn liegt, hat den Rest bis 100 %.</p>
  ${tab(['Hinten liegt', 'Outs', 'eine Karte', 'zwei Karten'], OUTS.map(([n, o]) => [n, `<b>${o}</b>`, `${o * 2} % <small>(genau ${pc(exact1(o))})</small>`, `${o * 4} % <small>(genau ${pc(exact2(o))})</small>`]))}
  <h3>4. Chance gegen eine Range</h3><p>Der Durchschnitt aller Duelle: Jede Gruppe von Händen zählt so stark, wie sie vorkommt. Das rechnet die App. Sie müssen nur einschätzen, ob die meisten seiner Hände vor oder hinter Ihnen liegen.</p>
  <p><a href="#lektion-a-prozent" class="nolink">Lektion: Woher die Prozentsätze kommen</a></p>`;

// ---------- Herleitung der Zahlen einer Entscheidung im Review ----------
function derive(d, name) {
  const li = [];
  if (d.need) li.push(`<b>Nötige Chance ${pc(d.need)}:</b> Sie zahlen ${chips(d.call)}, danach liegen ${chips(d.pot + d.call)} im Pot. ${chips(d.call)} geteilt durch ${chips(d.pot + d.call)} ergibt ${pc(d.need)}.`);
  if (d.e !== undefined) {
    let t = `<b>Gewinnchance ${pc(d.e)}:</b> `;
    if (d.grp?.length) t += `Das ist der Durchschnitt über alle Hände, die ${name} nach den bisherigen Aktionen haben kann. „Wie oft“ entsteht durch Zählen der Kombinationen. Hände, mit denen man selten so spielt, zählen weniger. „Sie gewinnen“ entsteht, indem die App die fehlenden Karten viele Male austeilt. Beides malgenommen und addiert:${groupTable(d.grp, d.e, d.st)}`;
    else t += d.n > 1 ? `Hier waren ${d.n} Gegner beteiligt. Die App hat Hände aus ihren Ranges und die fehlenden Karten viele Male ausgeteilt und gezählt, wie oft Sie gegen alle gewinnen.` : 'Das ist der Durchschnitt über alle Hände, die der Gegner nach den bisherigen Aktionen haben kann. Die App teilt dafür die fehlenden Karten viele Male aus und zählt Ihre Siege.';
    li.push(t);
  }
  if (d.outs && d.st && d.st < 3) li.push(`<b>Ihr Draw:</b> ${d.outs} Outs mal 2 ergeben etwa ${d.outs * 2} % für die nächste Karte${d.st === 1 ? `, mal 4 etwa ${d.outs * 4} % für beide` : ''}. Das können Sie am Tisch selbst rechnen. Dazu kommen Fälle, in denen Sie schon vorn liegen oder ein Paar treffen.`);
  if (d.fe !== undefined && d.bto) li.push(`<b>Aufgabequote ${pc(d.fe)}:</b> Eine Schätzung, keine Auszählung. Hände ohne Treffer geben fast immer auf, kleine Paare je nach Einsatzhöhe, starke Hände fast nie. Zum Vergleich: Ein reiner Bluff von ${chips(d.bto)} in einen Pot von ${chips(d.pot)} muss in ${pc(d.bto / (d.pot + d.bto))} der Fälle klappen, denn ${chips(d.bto)} geteilt durch ${chips(d.pot + d.bto)} ergibt ${pc(d.bto / (d.pot + d.bto))}.`);
  if (d.now !== undefined) li.push(`<b>Im Moment vorn ${pc(d.now)}:</b> So viele seiner möglichen Hände sind ohne weitere Karten schlechter als Ihre.${d.st < 3 ? ' Die Gewinnchance weicht davon ab, weil noch Karten kommen.' : d.n === 1 ? ' Auf dem River ist das zugleich Ihre Gewinnchance.' : ''}`);
  return li.length ? `<details class="how" open><summary>So entstehen die Zahlen</summary><ul>${li.map(x => `<li>${x}</li>`).join('')}</ul><p><a href="#lektion-a-prozent" class="nolink">Lektion: Woher die Prozentsätze kommen</a></p></details>` : '';
}
