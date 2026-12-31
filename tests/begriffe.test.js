// Abnahmekriterium: Kein Fachbegriff erscheint vor seiner Erklärung.
const test = require('node:test'), assert = require('node:assert/strict');
const G = require('./load')(['engine.js', 'ranges.js', 'bots.js', 'coach.js', 'cards.js', 'zahlen.js', 'glossary.js', 'lessons.js', 'quizzes.js'], ['L', 'GLOSS', 'GMAP', 'termsIn', 'QZ', 'makeQuiz', 'fillCards', 'LMAP', 'zahlen']);
const plain = h => fill(h).replace(/<span class="c .*?<\/i><\/span>/g, ' ').replace(/<[^>]+>/g, ' '), fill = h => G.fillCards(h || '');
const idx = id => { assert.ok(G.LMAP[id], 'Lektion fehlt: ' + id); return G.LMAP[id].i; };

test('Jeder Glossareintrag wird genau in seiner Lektion eingeführt', () => {
  const seen = {};
  for (const l of G.L) for (const t of l.terms) { assert.ok(G.GMAP[t], t); assert.equal(G.GMAP[t].since, l.id); assert.ok(!seen[t]); seen[t] = 1; }
  for (const g of G.GLOSS) assert.ok(seen[g.id], 'nicht eingeführt: ' + g.id);
});
test('Lektionstexte verwenden nur bereits erklärte Begriffe', () => {
  const bad = [];
  for (const l of G.L) {
    for (const x of G.termsIn(plain(l.problem))) if (idx(G.GMAP[x.id].since) >= l.i) bad.push(`${l.id}/Problem: ${x.text}`);
    for (const f of ['why', 'ex', 'table']) for (const x of G.termsIn(plain(l[f]))) if (idx(G.GMAP[x.id].since) > l.i) bad.push(`${l.id}/${f}: ${x.text}`);
    l.terms.forEach((t, n) => { for (const x of G.termsIn(G.GMAP[t].def)) { const o = G.GMAP[x.id]; if (idx(o.since) > l.i) bad.push(`${l.id}/Begriff ${t}: ${x.text}`); } });
  }
  assert.deepEqual(bad, []);
});
test('Lektionen haben alle sechs Teile und eine Begründung', () => { for (const l of G.L) { for (const f of ['problem', 'why', 'ex', 'table', 'skill']) assert.ok(l[f], l.id + ' ' + f); assert.ok(l.terms.length); assert.ok(G.QZ[l.skill], l.skill); assert.ok(l.why.length > 200); } });
for (const key of Object.keys(G.QZ)) test(`Übung ${key}: gültig, begründet, nur erklärte Begriffe`, () => {
  const lim = idx(G.QZ[key][0]), bad = new Set(), n = key === 'eq' ? 80 : key === 'def' || key === 'blind' ? 60 : 250;
  for (let i = 0; i < n; i++) {
    const x = G.makeQuiz(key); assert.ok(x.r >= 0 && x.r < x.a.length, 'keine richtige Antwort'); assert.equal(new Set(x.a).size, x.a.length, 'doppelte Antwort ' + x.a); assert.ok(x.why.length > 30);
    for (const s of [x.html, x.q, x.why, x.more, x.help, ...x.a]) { assert.ok(!/undefined|NaN/.test(s || ''), s); for (const t of G.termsIn(plain(String(s || '')))) if (idx(G.GMAP[t.id].since) > lim) bad.add(t.text + ' <- ' + plain(s).trim().slice(0, 90)); }
  }
  assert.deepEqual([...bad], []);
});
