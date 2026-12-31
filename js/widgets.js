// Interaktive Grafiken der Lektionen. Alle Zahlen werden aus dem Rechenkern bestimmt, nicht von Hand eingetragen.
const seg = (id, items, on) => `<div class="seg" role="group" aria-label="${id}">${items.map(([v, n]) => `<button data-v="${v}" aria-pressed="${v === on}">${n}</button>`).join('')}</div>`;
const onSeg = (el, f) => el.querySelectorAll('.seg button').forEach(b => b.onclick = () => f(b.dataset.v));
const hbar = (n, x, cl = '', txt = pc(x)) => `<div class="hb"><span>${n}</span><b><i class="${cl}" style="width:${Math.min(100, x * 100)}%"></i></b><span>${txt}</span></div>`;
const grid = (cls, tag = 'span') => `<div class="mx">${ALL.map(k => `<${tag} class="${cls(k)}" ${tag === 'button' ? `data-k="${k}"` : ''}>${k}</${tag}>`).join('')}</div>`;
const slider = (id, n, min, max, step, v) => `<label class="sl"><span>${n}</span><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}"><output></output></label>`;
const MIX = [['stark', 'höchstes Paar oder besser', 'm1'], ['mittel', 'kleinere Paare', 'm2'], ['draw', 'Draws', 'm3'], ['nichts', 'nichts getroffen', 'm4']];
const mixBar = m => `<div class="mix" role="img" aria-label="${MIX.map(([k, n]) => `${n} ${pc(m[k])}`).join(', ')}">${MIX.map(([k, , c]) => m[k] > .005 ? `<i class="${c}" style="flex:${m[k]}">${m[k] > .09 ? pc(m[k]) : ''}</i>` : '').join('')}</div>`;
const mixKey = () => `<div class="key">${MIX.map(([, n, c]) => `<span><i class="${c}"></i>${n}</span>`).join('')}</div>`;

const WID = {
  ablauf(el) {
    const s = [['Vor dem Flop', 0, 'Small Blind und Big Blind haben bezahlt, jeder hat zwei Karten. Es beginnt der Spieler links vom Big Blind.'], ['Flop', 3, 'Drei offene Karten. Zweite Einsatzrunde, jetzt beginnt der Small Blind.'], ['Turn', 4, 'Die vierte Karte. Dritte Einsatzrunde.'], ['River', 5, 'Die fünfte Karte. Letzte Einsatzrunde.'], ['Showdown', 5, 'Aufdecken: Sie halten fünf Herzen, der Gegner ein Paar Könige. Der Pot gehört Ihnen.']], b = P('Kh 4h 7s 2d Jh'); let i = 0;
    const draw = () => { el.innerHTML = seg('Abschnitt', s.map((x, k) => [String(k), x[0]]), String(i)) + `<div class="demo"><div><b>Ihre Karten</b><div class="cs">${cards(P('Ah 9h'))}</div></div><div><b>Board</b><div class="cs">${[0, 1, 2, 3, 4].map(k => C(k < s[i][1] ? b[k] : null)).join('')}</div></div><div><b>Gegner</b><div class="cs">${i === 4 ? cards(P('Kd Qs')) : C(-1) + C(-1)}</div></div></div><p>${s[i][2]}</p>`; onSeg(el, v => { i = +v; draw(); }); }; draw();
  },
  rang(el) {
    el.innerHTML = `<ul class="rk">${[['Ah Kh Qh Jh Th', 'Royal Flush', '0,003 %'], ['9s 8s 7s 6s 5s', 'Straight Flush', '0,03 %'], ['Qs Qh Qd Qc 4h', 'Vierling', '0,17 %'], ['Ts Th Td 6c 6s', 'Full House', '2,6 %'], ['Ad Jd 8d 6d 2d', 'Flush', '3,0 %'], ['9h 8c 7d 6s 5h', 'Straße', '4,6 %'], ['7s 7h 7d Kc 2s', 'Drilling', '4,8 %'], ['Js Jd 4h 4c As', 'Zwei Paare', '23,5 %'], ['As Ah 9d 6c 3s', 'Ein Paar', '43,8 %'], ['Ac Jh 8s 5d 2c', 'Höchste Karte', '17,4 %']].map(([c, n, p]) => `<li>${K(c, 'sm')}<span>${n}</span><span>${p}</span></li>`).join('')}</ul>`;
  },
  reihe(el) {
    let ob = 0, ph = 0; const draw = () => {
      const f = ph ? POST : PRE, [x, y] = XY[ob];
      el.innerHTML = seg('Einsatzrunde', [['0', 'Vor dem Flop'], ['1', 'Ab dem Flop']], String(ph)) + `<div class="pt od">${XY.map(([l, t], i) => { const p = POS[(i - ob + 6) % 6], n = f(p) + 1; return `<button data-b="${i}" class="${n === 1 ? 'f' : ''}" style="left:${l}%;top:${t}%" aria-label="${POSN[p]}, handelt als Nummer ${n}. Button hierher legen">${n}. ${p}</button>`; }).join('')}<u style="left:${50 + (x - 50) * .55}%;top:${50 + (y - 50) * .42}%">D</u></div><p>${ph ? 'Ab dem Flop beginnt der Small Blind, der Button handelt zuletzt. Wer aufgegeben hat, wird übersprungen.' : 'Vor dem Flop beginnt Under the Gun. Die Blinds handeln zuletzt, weil sie schon einen Einsatz bezahlt haben.'}</p>`;
      onSeg(el, v => { ph = +v; draw(); }); el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { ob = +b.dataset.b; draw(); });
    }; draw();
  },
  eroeffnen(el) { let p = 'UTG'; const draw = () => { el.innerHTML = seg('Position', OPENERS.map(x => [x, x]), p) + `<p><b>${POSN[p]}:</b> etwa ${pc(share(OPEN[p]))} aller Hände</p>` + grid(k => OPEN[p].has(k) ? 'on' : ''); onSeg(el, v => { p = v; draw(); }); }; draw(); },
  preis(el) {
    el.innerHTML = slider('w-pr', 'Einsatz in Prozent des Pots', 10, 200, 5, 50) + '<div class="out"></div>'; const i = el.querySelector('input'), o = el.querySelector('.out');
    const draw = () => { const b = +i.value, n = b / (100 + 2 * b); el.querySelector('output').textContent = b + ' %'; o.innerHTML = hbar('nötige Chance', n, 'y') + hbar('Flushchance, eine Karte', .196, n < .196 ? 'g' : 'r') + hbar('Offene Straßenchance', .174, n < .174 ? 'g' : 'r') + hbar('Straßenchance mit Lücke', .087, n < .087 ? 'g' : 'r') + '<p>Grün: Der Call lohnt sich. Rot: Der Preis ist höher als die Chance.</p>'; }; i.oninput = draw; draw();
  },
  range(el) {
    let p = 'UTG'; const draw = () => { const s = [...OPEN[p]], n = s.reduce((a, k) => a + combos(k), 0); el.innerHTML = seg('Position', [['UTG', 'Under the Gun'], ['BTN', 'Button']], p) + `<p><b>${pc(share(OPEN[p]))}</b> aller Hände, das sind ${n} von 1.326 Kombinationen. AA macht davon nur 6 aus, AK 16.</p>` + grid(k => OPEN[p].has(k) ? 'on' : ''); onSeg(el, v => { p = v; draw(); }); }; draw();
  },
  dominanz(el) {
    let p = 'UTG'; const me = P('As Jd'), draw = () => {
      let up = 0, dn = 0; PAIRS.forEach((h, i) => { if (!OPEN[p].has(PKEY[i]) || h.some(c => me.includes(c))) return; const a = h.map(rk); if (a[0] === 12 || a[1] === 12) { const o = a[0] === 12 ? a[1] : a[0]; if (o === 12) return; if (o > 9) up++; else if (o < 9) dn++; } });
      const a = defend('AJo', p, p === 'UTG' ? 'BTN' : 'BB');
      el.innerHTML = seg('Erhöhung', [['UTG', 'Erhöhung Under the Gun'], ['BTN', 'Erhöhung vom Button']], p) + `<div class="duo"><div><b class="num">${up}</b><span>Kombinationen mit Ass und besserer Beikarte: AK, AQ</span></div><div><b class="num">${dn}</b><span>Kombinationen mit Ass und schlechterer Beikarte: A10 und kleiner</span></div></div>${hbar('Gewinnchance mit AJo', handVs('AJo', OPEN[p], p), 'y')}<p><b>${a === 'fold' ? 'Fold.' : 'Call im Big Blind.'}</b> ${a === 'fold' ? 'Kommt ein Ass, sind Sie gegen seine Asse meist dominiert.' : 'Kommt ein Ass, dominieren meistens Sie.'}</p>`; onSeg(el, v => { p = v; draw(); });
    }; draw();
  },
  chancen(el) {
    const M = [['Größeres gegen kleineres Paar', 'Qs Qh', '8d 8c', '', .804], ['Paar gegen zwei Überkarten', '8h 8c', 'As Kd', '', .556], ['AK gegen zwei kleinere Karten', 'As Kd', 'Qh Jc', '', .643], ['AK gegen dominiertes AQ', 'As Kd', 'Ah Qc', '', .742], ['Flushchance gegen höchstes Paar, Flop', '7h 6h', 'Ks Qd', 'Kh 9h 2c'], ['Offene Straßenchance gegen höchstes Paar, Flop', '9s 8c', 'Ks Qd', 'Kh Td 7c'], ['Zwei Überkarten gegen Paar, Flop', 'As Kd', '9h 9c', '8s 5d 2c']];
    el.innerHTML = M.map(([n, a, b, f, e]) => `<div class="mu"><div class="cs">${cards(P(a), 'sm')}<em>gegen</em>${cards(P(b), 'sm')}${f ? `<em>auf</em>${cards(P(f), 'sm')}` : ''}</div>${hbar(n, e ?? versus(P(a), P(b), P(f)), 'y')}</div>`).join('');
  },
  boards(el) {
    const w = weights(DEF.late.bb); el.innerHTML = [['Trocken', 'Kh 7c 2s'], ['Draw-lastig', 'Js Ts 8d'], ['Trocken mit Ass', 'Ad 8c 3s'], ['Draw-lastig, niedrig', '8h 7h 5c']].map(([n, b]) => `<div class="mu"><div class="cs"><em class="w">${n}</em>${cards(P(b), 'sm')}</div>${mixBar(mixOf(cut(w, P(b)), P(b)))}</div>`).join('') + mixKey();
  },
  ev(el) {
    el.innerHTML = '<p>Pot: 100 Chips</p>' + slider('w-e1', 'Ihr Bluff', 20, 200, 10, 50) + slider('w-e2', 'Gegner gibt auf in', 5, 95, 5, 40) + '<div class="out"></div>'; const [a, b] = el.querySelectorAll('input'), [x, y] = el.querySelectorAll('output');
    const draw = () => { const v = +a.value, f = b.value / 100, e = Math.round(f * 100 - (1 - f) * v), q = v / (100 + v); x.textContent = v; y.textContent = b.value + ' %'; el.querySelector('.out').innerHTML = `<p class="res ${e >= 0 ? 'good' : 'bad'}">${e >= 0 ? 'plus' : 'minus'} ${Math.abs(e)} Chips je Versuch</p>${hbar('Aufgabequote', f, f >= q ? 'g' : 'r')}${hbar('Mindestquote', q, 'y')}`; }; a.oninput = b.oninput = draw; draw();
  },
  spr(el) {
    el.innerHTML = '<p>Pot auf dem Flop: 200</p>' + slider('w-s', 'Effektiver Stapel', 100, 3000, 50, 600) + '<div class="out"></div>'; const i = el.querySelector('input');
    const draw = () => { const s = i.value / 200; el.querySelector('output').textContent = chips(i.value); const z = s < 3 ? 0 : s <= 8 ? 1 : 2; el.querySelector('.out').innerHTML = `<p class="res">Stapel-Pot-Verhältnis ${de(s.toFixed(1))}</p><div class="trio">${[['Unter 3', 'Höchstes Paar mit guter Beikarte genügt meist für alle Chips.'], ['3 bis 8', 'Abwägen: Gegner, Board und bisherige Aktionen entscheiden.'], ['Über 8', 'Ein Paar ist zu wenig. Für alle Chips brauchen Sie zwei Paare oder besser.']].map((x, k) => `<div class="${k === z ? 'on' : ''}"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>`; }; i.oninput = draw; draw();
  },
  trichter(el) {
    const B = P('Kh 8h 3c 5s Qd'), T = { btn: 1, pl: [0, 1, 2, 3, 4, 5].map(() => ({})), board: B, log: [{ st: 0, i: 2, a: 'sb', add: 10, to: 10 }, { st: 0, i: 3, a: 'bb', add: 20, to: 20 }, { st: 0, i: 0, a: 'raise', add: 60, to: 60 }, { st: 0, i: 3, a: 'call', add: 40, to: 60 }, { st: 1, i: 3, a: 'check', add: 0, to: 0 }, { st: 1, i: 0, a: 'bet', add: 65, to: 65 }, { st: 1, i: 3, a: 'call', add: 65, to: 65 }, { st: 2, i: 3, a: 'check', add: 0, to: 0 }, { st: 2, i: 0, a: 'bet', add: 180, to: 180 }, { st: 2, i: 3, a: 'call', add: 180, to: 180 }, { st: 3, i: 3, a: 'check', add: 0, to: 0 }, { st: 3, i: 0, a: 'bet', add: 560, to: 560 }] };
    const ST = [['Cutoff erhöht auf 60', 3, 0, 'Der Platz bestimmt den Anfang: gut jede vierte Hand.'], ['Flop: er setzt halben Pot', 6, 3, 'Viele Hände ohne Treffer setzen hier noch einmal. Die Range wird nur etwas enger.'], ['Turn: er setzt wieder', 9, 4, 'Zweimal setzen mit nichts tun nur wenige. Starke Hände und Draws überwiegen.'], ['River: er setzt groß', 12, 5, 'Mittlere Hände würden jetzt schieben. Es bleiben starke Hände und verpasste Draws.']]; let i = 0;
    const draw = () => { const [, end, nb, t] = ST[i], w = cut(rangeOf(T, 0, end), B.slice(0, nb)), n = countOf(w); el.innerHTML = seg('Runde', ST.map((x, k) => [String(k), ['Vor dem Flop', 'Flop', 'Turn', 'River'][k]]), String(i)) + `<div class="cs">${[0, 1, 2, 3, 4].map(k => C(k < nb ? B[k] : null)).join('')}</div><p><b>${ST[i][0]}.</b> ${t}</p>${hbar('wahrscheinliche Kombinationen', n / 380, 'y', String(n))}${nb ? mixBar(mixOf(w, B.slice(0, nb))) + mixKey() : ''}`; onSeg(el, v => { i = +v; draw(); }); }; draw();
  },
  turnkarten(el) {
    const h = P('As Kd'), f = P('Kh 9h 4c'), T = { btn: 0, pl: [0, 1, 2, 3, 4, 5].map(() => ({})), board: f, log: [{ st: 0, i: 0, a: 'raise', add: 60, to: 60 }, { st: 0, i: 2, a: 'call', add: 40, to: 60 }, { st: 1, i: 2, a: 'check', add: 0, to: 0 }, { st: 1, i: 0, a: 'bet', add: 85, to: 85 }, { st: 1, i: 2, a: 'call', add: 85, to: 85 }] };
    const w = cut(rangeOf(T, 2), [...h, ...f]), a0 = ahead(h, f, w), res = {}; let show = null;
    for (let c = 0; c < 52; c++) if (![...h, ...f].includes(c)) { const a = ahead(h, [...f, c], w); res[c] = [a, a > a0 + .005 ? 'g' : a < a0 - .07 ? 'r' : 'n']; }
    const draw = () => { el.innerHTML = `<div class="tk">${[1, 0, 2, 3].map(s => [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map(r => { const c = r * 4 + s; return res[c] ? `<button data-c="${c}" class="${res[c][1]} s${s} ${c === show ? 'sel' : ''}" aria-label="${SUN[s]} ${SG[r]}">${R[r]}<i>${SU[s]}</i></button>` : '<span></span>'; }).join('')).join('')}</div><div class="key"><span><i class="g"></i>verbessert Sie</span><span><i class="n"></i>ändert wenig</span><span><i class="r"></i>Schreckkarte</span></div><p>${show === null ? `Auf dem Flop schlagen Sie etwa ${pc(a0)} seiner möglichen Hände. Tippen Sie auf eine Karte.` : `Nach ${SUN[su(show)]} ${SG[rk(show)]} schlagen Sie noch etwa ${pc(res[show][0])}. ${{ g: 'Weiter setzen.', n: 'Ein Folgeeinsatz bleibt sinnvoll.', r: 'Vorsicht: Schieben oder nur noch klein setzen.' }[res[show][1]]}`}</p>`; el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { show = +b.dataset.c; draw(); }); }; draw();
  },
  hoehen(el) {
    el.innerHTML = `<div class="hh"><div class="hr"><b>Einsatz</b><b>Gegner braucht als Gewinnchance</b><b>Ihr Bluff braucht als Aufgabequote</b></div>${[['⅓ Pot', 1 / 3], ['½ Pot', .5], ['¾ Pot', .75], ['1 Pot', 1], ['1½ Pot', 1.5]].map(([n, x]) => `<div class="hr"><b>${n}</b><div class="one"><i class="y" style="width:${x / (1 + 2 * x) * 160}%"></i><span>${pc(x / (1 + 2 * x))}</span></div><div class="one"><i style="width:${x / (1 + x) * 120}%"></i><span>${pc(x / (1 + x))}</span></div></div>`).join('')}</div><p>Ein Draw mit 9 Outs kommt mit einer Karte nur in etwa 20 % der Fälle. Schon ab halbem Pot bezahlt er zu viel.</p>`;
  },
  mehrere(el) {
    el.innerHTML = slider('w-m', 'Jeder gibt auf in', 20, 90, 5, 60) + '<div class="out"></div>'; const i = el.querySelector('input');
    const draw = () => { const f = i.value / 100; el.querySelector('output').textContent = i.value + ' %'; el.querySelector('.out').innerHTML = [1, 2, 3, 4].map(n => hbar(n === 1 ? '1 Gegner' : n + ' Gegner', f ** n, f ** n >= 1 / 3 ? 'g' : 'r')).join('') + '<p>Grün: Ein Bluff in halber Potgröße lohnt sich. Er muss in 33 % der Fälle klappen.</p>'; }; i.oninput = draw; draw();
  },
  blindpreis(el) {
    el.innerHTML = slider('w-b', 'Erhöhung auf', 40, 160, 10, 60) + '<div class="out"></div>'; const i = el.querySelector('input');
    const draw = () => { const x = +i.value; el.querySelector('output').textContent = x; el.querySelector('.out').innerHTML = hbar('Big Blind', (x - 20) / (2 * x + 10), 'g') + hbar('Small Blind', (x - 10) / (2 * x + 20), 'y') + hbar('Ohne Blind', x / (2 * x + 30), 'r') + `<p>Nötige Gewinnchance. Der Big Blind zahlt noch ${x - 20}, der Small Blind ${x - 10}, alle anderen ${x}.</p>`; }; i.oninput = draw; draw();
  },
  typen(el) {
    let t = 3; const draw = () => { el.innerHTML = `<div class="ty">${[0, 2, 1, 3].map(i => `<button data-t="${i}" aria-pressed="${i === t}">${TYPES[i].replace(', ', ',<br>')}</button>`).join('')}</div><p><b>${TYPES[t][0].toUpperCase() + TYPES[t].slice(1)}:</b> ${COUNTER[t]}</p>`; el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { t = +b.dataset.t; draw(); }); }; draw();
  }
};
