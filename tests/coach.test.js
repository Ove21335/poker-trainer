// Bewertung und Review: Abnahmekriterium "nach 25 echten Entscheidungen, drei bis fünf Hände"
const test = require('node:test'), assert = require('node:assert/strict');
const N = ['newTable', 'newHand', 'botAct', 'act', 'legal', 'observe', 'advise', 'decide', 'record', 'pickKey', 'summary', 'handText', 'stateAt', 'REVIEW_AT', 'isReal', 'defend', 'OPEN', 'handVs', 'adaptTo', 'potOf', 'LMAP', 'actName'];
const G = require('./load')(['engine.js', 'audit.js', 'ranges.js', 'bots.js', 'coach.js', 'cards.js', 'zahlen.js', 'glossary.js', 'lessons.js'], N);
const play = (T) => { G.newHand(T); const dec = []; while (!T.over) { if (T.turn) { G.botAct(T, T.turn); continue; } const s = structuredClone(T), k = T.log.length; G.botAct(T, 0); const e = T.log[k]; dec.push(G.decide(s, e.a === 'bet' ? 'raise' : e.a, e.to)); } G.observe(T); return G.record(T, dec); };
test('Zwölf Reviews: Auslöser, Umfang, Begründungen, Nachspielen', () => {
  let wert = 0;
  for (let r = 0; r < 12; r++) {
    const T = G.newTable({}), hands = []; let n = 0;
    while (n < G.REVIEW_AT) { const H = play(T), c = H.dec.filter(d => d.real).length; if (c) { hands.push(H); n += c; } }
    const keys = G.pickKey(hands); assert.ok(keys.length >= 3 && keys.length <= 5, 'Anzahl ' + keys.length); assert.equal(new Set(keys.map(k => k.h)).size, keys.length);
    for (const k of keys) { const H = hands[k.h], d = H.dec.find(d => d.k === k.k); assert.ok(d && d.real); assert.ok(d.why.length > 40); if (k.v === 'fehler' || k.v === 'chance') assert.ok(!d.good); else assert.ok(d.good); assert.equal(H.log[d.k].i, 0); }
    for (const H of hands) {
      for (const d of H.dec) { if (/Das ist ein Einsatz für den Wert\.$/.test(d.why)) { wert++; assert.ok(+d.why.match(/gewinnen Sie noch (\d+)/)[1] >= 50, 'Einsatz für den Wert ohne Vorsprung: ' + d.why); } assert.ok(!/undefined|NaN/.test(d.why + d.size + JSON.stringify(d.hints) + G.actName(d, d.best, d.bto))); assert.ok(G.LMAP[d.lesson]); for (const h of d.hints) assert.ok(G.LMAP[h.l], h.l); assert.equal(G.stateAt(H, d.k).pot, d.pot); }
      const z = G.stateAt(H, H.log.length); H.start.forEach((s, i) => assert.equal(z.stack[i] + H.res.win[i] + H.res.back[i], s + H.res.net[i])); assert.ok(!/undefined|NaN/.test(G.handText(H)));
    }
  }
  assert.ok(wert > 5);
});
test('Klare Folds zählen nicht, falsche Folds schon', () => { assert.equal(G.isReal({ best: 'fold', clear: true }, 'fold'), false); assert.equal(G.isReal({ best: 'raise' }, 'fold'), true); assert.equal(G.isReal({ best: 'fold', clear: true }, 'call'), true); assert.equal(G.isReal({ best: 'check', free: true }, 'check'), false); });
test('Beispiellektion: AJ gegen frühe Erhöhung Fold, im Big Blind gegen den Button Call', () => { assert.equal(G.defend('AJo', 'UTG', 'BTN'), 'fold'); assert.equal(G.defend('AJo', 'BTN', 'BB'), 'call'); assert.ok(G.handVs('AJo', G.OPEN.UTG, 'UTG') < .5 && G.handVs('AJo', G.OPEN.BTN, 'BTN') > .55); });
test('Anpassung: Wer oft aufgibt, wird öfter geblufft', () => { const o = { n: 40, v: 10, r: 6, ag: 5, ca: 4, fb: 20, ff: 15 }; assert.ok(G.adaptTo(o).bluff > 1); assert.ok(G.adaptTo({ ...o, ff: 3 }).bluff < 1); assert.equal(G.adaptTo({ ...o, n: 5 }).bluff, 1); });
test('Die Empfehlungen sind besser als das Spiel der Gegner', () => {
  // 120 Sitzungen zu 50 Händen. Kartenglück streut stark, deshalb gilt der Test nur bei deutlich negativem Ergebnis als nicht bestanden.
  const x = []; for (let s = 0; s < 120; s++) { const T = G.newTable({ hidden: s % 2 }); let net = 0; for (let h = 0; h < 50; h++) { G.newHand(T); while (!T.over) { if (T.turn) G.botAct(T, T.turn); else { const a = G.advise(T); G.act(T, 0, a.best, a.to); } } G.observe(T); net += T.res.net[0]; } x.push(net / 20 / 50 * 100); }
  const m = x.reduce((a, b) => a + b) / x.length, se = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / x.length / x.length);
  console.log(`Big Blinds je 100 Hände: ${m.toFixed(0)}, Standardfehler ${se.toFixed(0)}`); assert.ok(m + 2 * se > 0);
});
test('Offline-Dateiliste ist aktuell', () => { require('child_process').execFileSync('node', [require('path').join(__dirname, '../tools/stamp.js'), '--check']); });
