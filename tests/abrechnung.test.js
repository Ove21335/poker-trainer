// Abnahmekriterium: Zwei unabhängige Berechnungen verteilen den Pot in mindestens 10.000 Händen identisch.
const test = require('node:test'), assert = require('node:assert/strict');
const G = require('./load')(['engine.js', 'audit.js', 'ranges.js', 'bots.js'], ['newTable', 'newHand', 'act', 'legal', 'botAct', 'settle', 'Audit', 'R', 'observe', 'evalHand', 'shuffle']);
const C = s => s.split(' ').filter(Boolean).map(x => G.R.indexOf(x[0]) * 4 + 'shdc'.indexOf(x[1]));
const P = (total, cards, folded = false) => ({ total, cards: C(cards), folded });
const both = (pl, btn, board) => { const a = G.settle(pl, btn, C(board)), b = G.Audit.settle(pl, btn, C(board)); assert.deepEqual(a.win, b.win); assert.deepEqual(a.back, b.back); return a; };

test('20.000 simulierte Hände: gleiche Empfänger, gleiche Beträge, Chipsumme stimmt', () => {
  const c = { allin: 0, side: 0, split: 0, back: 0, odd: 0 }; let T;
  for (let h = 0; h < 20000; h++) {
    if (h % 40 === 0) T = G.newTable({});
    if (h % 5 === 0) for (const p of T.pl) p.stack = 200 + Math.floor(Math.random() * 3001); // auch krumme Beträge
    G.newHand(T); const sum = T.pl.reduce((s, p) => s + p.start, 0); let g = 0;
    while (!T.over) {
      assert.ok(++g < 300, 'Hand endet nicht'); const i = T.turn, L = G.legal(T, i), x = Math.random();
      if (Math.random() < .5) G.act(T, i, x < .15 ? 'fold' : x < .6 ? 'call' : 'raise', x > .88 ? L.max : L.min + Math.random() * (L.max - L.min) * .4); else G.botAct(T, i);
    }
    const a = G.Audit.settle(T.pl, T.btn, T.board);
    assert.deepEqual(T.res.win, a.win); assert.deepEqual(T.res.back, a.back); assert.ok(G.Audit.same(T));
    assert.equal(T.pl.reduce((s, p) => s + p.stack, 0), sum);
    assert.equal(T.res.net.reduce((s, x) => s + x, 0), 0);
    if (T.show) { if (T.pl.some(p => !p.folded && p.allin)) c.allin++; if (T.res.pots.length > 1) c.side++; if (T.res.pots.some(p => p.w.length > 1)) c.split++; if (T.res.pots.some(p => p.amount % p.w.length)) c.odd++; }
    if (T.res.back.some(x => x)) c.back++;
  }
  console.log('Abdeckung:', c);
  assert.ok(c.allin > 1000 && c.side > 1000 && c.split > 200 && c.back > 1000 && c.odd > 5);
});

test('Hauptpot an den kleinen Stapel, Nebenpot an den Zweitbesten, Überschuss zurück', () => {
  const r = both([P(300, 'As Ah'), P(1000, 'Ks Kh'), P(1500, 'Qs Qh'), P(50, '2c 3d', true)], 0, '2h 7d 9c 3s Jh');
  assert.deepEqual(r.win, [950, 1400, 0, 0]); assert.deepEqual(r.back, [0, 0, 500, 0]);
  assert.deepEqual(r.pots.map(p => p.name), ['Hauptpot', 'Nebenpot 1']);
});
test('Geteilter Pot, Restchip an den ersten Gewinner links vom Button', () => {
  const pl = [P(25, 'Ac 2c'), P(25, '7c 8d', true), P(25, 'Ad 2d')];
  assert.deepEqual(both(pl, 0, 'Kh Kd Qs Qc 9h').win, [37, 0, 38]);
  assert.deepEqual(both(pl, 2, 'Kh Kd Qs Qc 9h').win, [38, 0, 37]);
});
test('Geteilter Hauptpot, alleiniger Nebenpot', () => {
  const r = both([P(200, 'As Kd'), P(600, 'Ah Kc'), P(600, 'Qs Jd')], 1, 'Ad Kh 4c 5d 9s');
  assert.deepEqual(r.win, [300, 1100, 0]);
});
test('Alle geben auf: Der Big Blind erhält den unbezahlten Teil zurück', () => {
  const r = both([P(0, '2c 7d', true), P(10, '3c 8d', true), P(20, '4c 9d')], 0, '');
  assert.deepEqual(r.win, [0, 0, 20]); assert.deepEqual(r.back, [0, 0, 10]);
});
test('Handbewertung stimmt mit der zweiten Berechnung überein', () => {
  for (let n = 0; n < 30000; n++) { const d = G.shuffle(), b = d.slice(0, 5), x = [...d.slice(5, 7), ...b], y = [...d.slice(7, 9), ...b];
    assert.equal(Math.sign(G.evalHand(x) - G.evalHand(y)), Math.sign(G.Audit.cmp(G.Audit.best(x), G.Audit.best(y)))); }
});
test('Zu kleines All-in eröffnet das Erhöhen nicht neu', () => {
  const T = G.newTable({ mixed: false }); T.btn = 5; T.pl[4].stack = 250; G.newHand(T); // Button 0, SB 1, BB 2, am Zug 3
  G.act(T, 3, 'raise', 200); G.act(T, 4, 'raise', 250); // nur 50 mehr, nötig wären 180
  assert.equal(G.legal(T, 5).raise, true); G.act(T, 5, 'fold'); G.act(T, 0, 'fold'); G.act(T, 1, 'fold'); G.act(T, 2, 'call');
  assert.equal(T.turn, 3); assert.equal(G.legal(T, 3).raise, false); assert.equal(G.legal(T, 3).call, 50);
});
test('Auffüllen wird vermerkt', () => { const T = G.newTable({ mixed: false }); T.pl[2].stack = 140; G.newHand(T); assert.deepEqual(T.refills, [{ i: 2, from: 140, to: 2000 }]); });
test('Gleiche Kombination: Die Abrechnung nennt die Karte, die entscheidet', () => {
  const a = both([P(100, 'Qs Td'), P(100, 'Ad Kh')], 0, '6s 6d 3c 6c 8c'); assert.deepEqual(a.win, [0, 200]); assert.deepEqual(a.hand, ['Drilling Sechsen, Beikarte Dame, Zehn', 'Drilling Sechsen, Beikarte Ass, König']);
  const b = both([P(100, 'As Kd'), P(100, 'Ad Qh')], 0, 'Ah 9d 7c 4c 2s'); assert.deepEqual(b.hand, ['Ein Paar Asse, Beikarte König', 'Ein Paar Asse, Beikarte Dame']);
  const c = both([P(100, 'As Kd'), P(100, 'Ad Kh')], 0, 'Ah 9d 7c 4c 2s'); assert.deepEqual(c.hand, ['Ein Paar Asse', 'Ein Paar Asse']); assert.deepEqual(c.win, [100, 100]);
  const d = both([P(100, 'Ah 3h'), P(100, 'Kh Qh')], 0, 'Jh 9h 7h 4c 2s'); assert.deepEqual(d.win, [200, 0]); assert.equal(d.hand[0], 'Flush, höchste Karte Ass');
});
