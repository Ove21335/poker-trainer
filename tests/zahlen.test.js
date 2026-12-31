// Die gelehrten Richtwerte und Rechenwege müssen zum Rechenkern passen.
const test = require('node:test'), assert = require('node:assert/strict');
const G = require('./load')(['engine.js', 'audit.js', 'ranges.js', 'bots.js', 'coach.js', 'cards.js', 'zahlen.js', 'glossary.js', 'lessons.js', 'quizzes.js'],
  ['DUELL', 'OUTS', 'duelOf', 'outsOf', 'P', 'versus', 'equityW', 'PAIRS', 'exact1', 'exact2', 'handG', 'OPEN', 'OPENERS', 'share', 'N', 'listOf', 'range', 'DEF', 'makeQuiz', 'zahlen', 'newTable', 'newHand', 'botAct', 'act', 'advise', 'decide', 'derive', 'observe', 'L', 'shuffle', 'combos', 'ALL', 'defend']);
const against = (h, v, n) => { const s = [...v].sort((a, b) => a - b), w = G.PAIRS.map(p => p[0] === s[0] && p[1] === s[1] ? 1 : 0); return G.equityW(h, [], [w], n); };

test('Richtwerte der Duelle liegen höchstens 5 Punkte neben dem Beispiel', () => {
  G.DUELL.forEach(([n, a, b, e], i) => { const x = against(G.P(a), G.P(b), 40000); assert.ok(Math.abs(x - e) < .05, `${n}: ${e} statt ${x}`); assert.deepEqual(G.duelOf(G.P(a), G.P(b)), [i, true]); assert.deepEqual(G.duelOf(G.P(b), G.P(a)), [i, false]); });
});
test('Richtwerte der Duelle stimmen auch im Mittel zufälliger Hände', () => {
  const s = G.DUELL.map(() => [0, 0]); for (let i = 0; i < 6000; i++) { const d = G.shuffle(), h = d.slice(0, 2), v = d.slice(2, 4), u = G.duelOf(h, v); if (!u) continue; const e = against(h, v, 60); s[u[0]][0] += u[1] ? e : 1 - e; s[u[0]][1]++; }
  s.forEach(([x, n], i) => { if (n > 20) assert.ok(Math.abs(x / n - G.DUELL[i][3]) < .05, `${G.DUELL[i][0]}: ${x / n}`); });
});
test('Outs-Muster: Anzahl stimmt, Regel weicht höchstens 6 Punkte ab', () => {
  for (const [n, o, a, b, f] of G.OUTS) { const x = G.outsOf(G.P(a), G.P(b), G.P(f)); assert.equal(x.n, o, n); assert.equal(x.front, false); assert.ok(Math.abs(G.versus(G.P(a), G.P(b), G.P(f)) - o * .04) < .06, n); assert.ok(Math.abs(G.exact1(o) - o * .02) < .03); assert.ok(Math.abs(G.exact2(o) - o * .04) < .03); }
});
test('Tabelle der Gruppen ergibt die Gewinnchance', () => {
  for (const k of ['AJo', '77', 'QQ', 'T9s', '86o']) for (const p of G.OPENERS) { const g = G.handG(k, G.OPEN[p], p); assert.ok(Math.abs(g.grp.reduce((s, x) => s + x[1], 0) - 1) < 1e-9); assert.ok(Math.abs(g.grp.reduce((s, x) => s + x[1] * x[2], 0) - g.e) < 1e-9); }
});
test('Im Text genannte Handanteile stimmen', () => { assert.equal(Math.round(G.share(G.OPEN.UTG) * 100), 12); assert.equal(Math.round(G.share(G.OPEN.BTN) * 100), 37); assert.equal(Math.round(G.share(G.OPEN.CO) * 100), 25); assert.equal(G.N(new Set(G.ALL)), 1326); assert.equal(Math.round(G.handG('AJo', G.OPEN.UTG, 'UTG').e * 50), 23); });
test('Listen enthalten genau die Hände der Range', () => {
  const back = t => { const RK = '23456789TJQKA', s = new Set(); for (const x of t.split(', ')) { const [a, b = a] = x.replaceAll('10-10', 'TT').split(' bis '), i = RK.indexOf(a[1]), j = RK.indexOf(b[1]); for (let r = i; r <= j; r++) s.add((a.length === 2 ? RK[r] : a[0]) + RK[r] + (a[2] || '')); } return s; };
  for (const d of Object.values(G.DEF)) for (const k of ['re', 'call', 'sb', 'bb']) assert.deepEqual([...back(G.listOf(d[k]))].sort(), [...d[k]].sort());
});
test('Nachschlageblatt und Herleitung sind vollständig', () => {
  assert.ok(!/undefined|NaN/.test(G.zahlen())); const seen = new Set();
  for (let t = 0; t < 12; t++) { const T = G.newTable({}); for (let h = 0; h < 8; h++) { G.newHand(T); while (!T.over) { if (T.turn) G.botAct(T, T.turn); else { const a = G.advise(T), d = G.decide(T, a.best, a.to), x = G.derive(d, 'Ute'); assert.ok(!/undefined|NaN/.test(x), x); if (d.e !== undefined) assert.ok(/Gewinnchance/.test(x)); if (d.grp) { seen.add('grp'); assert.ok(Math.abs(d.grp.reduce((s, q) => s + q[1] * q[2], 0) - d.e) < .01); } if (d.need) seen.add('need'); if (d.fe !== undefined) seen.add('fe'); G.act(T, 0, a.best, a.to); } } G.observe(T); } }
  assert.deepEqual([...seen].sort(), ['fe', 'grp', 'need']);
});
test('Aufgaben zu Erhöhungen haben genau eine richtige Antwort', () => { for (let i = 0; i < 200; i++) { const x = G.makeQuiz('def'), k = x.help.match(/heißen kurz (\w+)/)[1]; assert.ok(!['A4s', 'A5s'].includes(k) || !/spät/.test(x.help), k); } });
