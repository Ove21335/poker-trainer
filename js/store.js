// Lernstand und laufende Sitzung. Gespeichert wird auf dem Gerät und, in der Fassung innerhalb von Claude, in der Datenbank der Seite.
const KEY = 'poker-trainer-v2', SKEY = 'poker-trainer-v2-sitzung', OLD = 'poker-trainer-v1';
const SKILLS = ['ablauf', 'win', 'pos', 'ord', 'hand', 'odds', 'strat', 'range', 'proz', 'def', 'eq', 'tex', 'ev', 'spr', 'read', 'plan', 'size', 'multi', 'blind', 'opp'];
const TKEYS = ['kOpen', 'kDef', 'kBet', 'kCall'];
const fresh = () => ({ v: 2, n: 0, hands: 0, net: 0, sk: {}, rec: {}, done: {}, real: 0, reviews: [], set: { hidden: true, mixed: true, hero: 2000, fast: false } });
const pairOf = x => [Math.max(0, +x?.[0] || 0), Math.max(0, +x?.[1] || 0)];
// Nimmt nur bekannte Felder in gültiger Form an. Stände aus Version 1 werden umgesetzt.
function cleanState(x) {
  const y = fresh(); if (!x || typeof x !== 'object') return y;
  y.n = +x.n || 0; y.hands = +x.hands || 0; y.net = +x.net || 0;
  const src = x.v === 2 ? x.sk || {} : x;
  for (const k of [...SKILLS, ...TKEYS]) if (src[k]) y.sk[k] = pairOf(src[k]);
  if (x.v === 2) {
    for (const k of [...SKILLS, ...TKEYS]) if (typeof x.rec?.[k] === 'string') y.rec[k] = x.rec[k].replace(/[^01]/g, '').slice(-20);
    for (const l of L) if (x.done?.[l.id]) y.done[l.id] = 1;
    y.real = +x.real || 0;
    if (Array.isArray(x.reviews)) y.reviews = x.reviews.slice(-20).map(r => ({ d: String(r.d || '').slice(0, 10), real: +r.real || 0, good: +r.good || 0, net: +r.net || 0, focus: LMAP[r.focus] ? r.focus : '' }));
    const s = x.set || {}; y.set = { hidden: s.hidden !== false, mixed: s.mixed !== false, hero: [1000, 2000, 4000].includes(+s.hero) ? +s.hero : 2000, fast: !!s.fast };
  } else {
    // Version 1: Grundlagen, die nachweislich sitzen, gelten als erledigt. Der Aufbaukurs ist neu geschrieben und beginnt offen.
    if (y.hands > 50) y.done['g-ablauf'] = 1;
    for (const l of L) if (l.part === 'g' && y.sk[l.skill]?.[1] >= 10 && y.sk[l.skill][0] / y.sk[l.skill][1] >= .75) y.done[l.id] = 1;
  }
  return y;
}
let S = fresh(), Q = { n: 0, T: null, hands: [], rev: null }, dbS = null, dbQ = null, tS = 0, tQ = 0, onLoad = () => {};
const readLocal = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
const writeLocal = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } };
{ const a = readLocal(KEY) || readLocal(OLD); if (a) S = cleanState(a); const q = readLocal(SKEY); if (q?.hands) Q = q; }

function save() { S.n++; writeLocal(KEY, S); clearTimeout(tS); if (dbS) tS = setTimeout(() => dbS.set(JSON.parse(JSON.stringify(S))).catch(() => { }), 1200); }
function saveSession() { Q.n++; const v = JSON.parse(JSON.stringify(Q)); if (v.T) delete v.T.deck; writeLocal(SKEY, v); clearTimeout(tQ); if (dbQ) tQ = setTimeout(() => dbQ.set(v).catch(() => { }), 1500); }
function mark(k, ok) { const s = S.sk[k] ||= [0, 0]; s[1]++; if (ok) s[0]++; S.rec[k] = ((S.rec[k] || '') + (ok ? 1 : 0)).slice(-20); }
function score(k, ok) {
  mark(k, ok);
  for (const l of L) if (l.skill === k) { const r = (S.rec[k] || '').slice(-6); if (r.length === 6 && r.split('1').length - 1 >= 5) S.done[l.id] = 1; }
  save();
}
// Quote: die letzten 20 Antworten, sonst der Gesamtstand
const rate = k => { const r = S.rec[k] || ''; if (r.length >= 5) return (r.split('1').length - 1) / r.length; const s = S.sk[k]; return s?.[1] ? s[0] / s[1] : null; };
// Schwächste Themen zuerst, nur solche, die schon behandelt wurden
function weakest(limit = SKILLS.length, before = 99) {
  return SKILLS.filter(k => rate(k) !== null && LMAP[QZ[k][0]].i < before).map(k => ({ k, r: rate(k) + (S.sk[k][1] < 5 ? -.05 : 0) })).filter(x => x.r < .9).sort((a, b) => a.r - b.r).slice(0, limit).map(x => x.k);
}
const exportCode = () => 'PT2.' + btoa(JSON.stringify(S));
function importCode(t) {
  const v = t.replace(/\s/g, ''); if (!/^PT[12]\./.test(v)) throw 0;
  const x = JSON.parse(atob(v.slice(4))); if (x?.v !== 1 && x?.v !== 2) throw 0;
  const n = Math.max(S.n, +x.n || 0); S = cleanState(x); S.n = n; save();
}
// Datenbank erst später verfügbar: Der neuere Stand gewinnt.
(async () => {
  try {
    const db = await window.claude?.use?.('db'); if (!db) return;
    const a = db.doc('progress/main'), b = db.doc('progress/sitzung'), [x, y] = await Promise.all([a.get(), b.get()]); let got = false;
    if (x.exists) { const d = x.data(); if ((+d.n || 0) > S.n) { S = cleanState(d); writeLocal(KEY, S); got = true; } } else if (x.metadata?.fromCache) return;
    dbS = a;
    if (y.exists) { const d = y.data(); if ((+d.n || 0) > Q.n && Array.isArray(d.hands)) { Q = JSON.parse(JSON.stringify(d)); writeLocal(SKEY, Q); got = true; } } else if (y.metadata?.fromCache) return;
    dbQ = b; if (got) onLoad();
  } catch { }
})();
