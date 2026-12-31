// Starthände, Ranges und Gewinnchancen.
// Eine Range ist hier entweder eine Menge von Kürzeln ("AKs") oder eine Gewichtung aller 1326 Kartenpaare.
function keyOf(a, b) { let x = rk(a), y = rk(b); if (x < y) [x, y] = [y, x]; return x === y ? R[x] + R[x] : R[x] + R[y] + (su(a) === su(b) ? 's' : 'o'); }
const combos = k => k.length === 2 ? 6 : k[2] === 's' ? 4 : 12;
const ALL = [];
for (let i = 12; i >= 0; i--) for (let j = 12; j >= 0; j--) ALL.push(i === j ? R[i] + R[i] : i > j ? R[i] + R[j] + 's' : R[j] + R[i] + 'o');
function range(str) {
  const s = new Set();
  for (const t of str.split(',')) {
    const p = t.endsWith('+'), k = p ? t.slice(0, -1) : t, a = R.indexOf(k[0]), b = R.indexOf(k[1]);
    if (k.length === 2) for (let r = b; r <= (p ? 12 : b); r++) s.add(R[r] + R[r]);
    else for (let r = b; r <= (p ? a - 1 : b); r++) s.add(R[a] + R[r] + k[2]);
  }
  return s;
}
const share = s => [...s].reduce((x, k) => x + combos(k), 0) / 1326;
const pc = x => Math.round(x * 100) + ' %';

// Womit man eröffnet, wenn vorher alle aufgegeben haben
const OPEN = {
  UTG: range('55+,A9s+,A5s,KTs+,QTs+,JTs,T9s,98s,AJo+,KQo'),
  HJ: range('44+,A7s+,A5s,A4s,K9s+,Q9s+,J9s+,T9s,98s,87s,ATo+,KJo+'),
  CO: range('22+,A2s+,K8s+,Q9s+,J8s+,T8s+,97s+,87s,76s,65s,A9o+,KTo+,QTo+,JTo'),
  BTN: range('22+,A2s+,K4s+,Q7s+,J7s+,T7s+,96s+,86s+,75s+,65s,54s,A4o+,K9o+,Q9o+,J9o+,T9o'),
  SB: range('22+,A2s+,K6s+,Q8s+,J8s+,T8s+,97s+,87s,76s,65s,A7o+,K9o+,QTo+,JTo')
};
const OPENERS = ['UTG', 'HJ', 'CO', 'BTN', 'SB'];
// Antwort auf eine Erhöhung: hängt davon ab, wer erhöht hat und wo man selbst sitzt
const DEF = {
  early: { re: range('QQ+,AKs,AKo'), mix: new Set(), call: range('66+,AJs+,KQs,JTs,T9s,AQo'), sb: range('77+,AJs+,KQs,AQo'),
    bb: range('22+,A8s+,A5s,A4s,KTs+,QTs+,J9s+,T9s,98s,87s,76s,65s,AJo+,KQo') },
  late: { re: range('TT+,AJs+,KQs,AQo+,A5s,A4s'), mix: range('A5s,A4s'), call: range('22+,A9s+,KTs+,QTs+,JTs,T9s,98s,87s,AJo,KQo'), sb: range('55+,ATs+,KJs+,QJs,JTs,AJo,KQo'),
    bb: range('22+,A2s+,K6s+,Q8s+,J8s+,T8s+,97s+,86s+,75s+,65s,54s,A8o+,KTo+,QTo+,JTo') }
};
const RE4 = range('QQ+,AKs,AKo'), CALL4 = range('99+,AQs+,KQs,AKo'), JAM = range('TT+,AQs+,AKo'), ISO = range('99+,ATs+,KQs,AJo+');
const phase = ps => ps === 'UTG' || ps === 'HJ' ? 'early' : 'late';
const seatSet = (d, me) => me === 'BB' ? d.bb : me === 'SB' ? d.sb : d.call;
function defend(k, opener, me, ph = phase(opener)) { const d = DEF[ph]; return d.re.has(k) ? 'raise' : seatSet(d, me).has(k) ? 'call' : 'fold'; }

// Grobe Rangordnung aller Starthände: PCT[k] = Anteil der Hände, die mindestens so gut sind
const PCT = {};
{
  const val = r => r === 12 ? 10 : r === 11 ? 8 : r === 10 ? 7 : r === 9 ? 6 : (r + 2) / 2;
  const chen = k => {
    const a = R.indexOf(k[0]), b = R.indexOf(k[1]); if (a === b) return Math.max(5, val(a) * 2);
    const g = a - b - 1; let v = val(a) + (k[2] === 's' ? 2 : 0) - [0, 1, 2, 4][Math.min(g, 3)] - (g > 3 ? 1 : 0);
    if (g < 2 && a < 10) v++; return v + b / 100;
  };
  let n = 0; for (const k of [...ALL].sort((x, y) => chen(y) - chen(x))) { n += combos(k); PCT[k] = n / 1326; }
}

// Alle 1326 Kartenpaare
const PAIRS = []; for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) PAIRS.push([a, b]);
const PKEY = PAIRS.map(p => keyOf(p[0], p[1])), PPCT = PKEY.map(k => PCT[k]);
const weights = set => PKEY.map(k => set.has(k) ? 1 : 0);

// ---------- Wie gut passt ein Kartenpaar zum Board? ----------
// b: 0 nichts, 1 kleines Paar, 2 mittleres Paar, 3 höchstes Paar, 4 zwei Paare oder besser.  d: 2 starker Draw, 1 schwacher Draw
function fit(h, board) {
  const all = [...h, ...board], v = evalHand(all), bv = evalHand(board), c = catOf(v), bc = catOf(bv);
  const br = [...new Set(board.map(rk))].sort((x, y) => y - x), x = rk(h[0]), y = rk(h[1]);
  let b = 0;
  if (v !== bv && c >= 4) b = 4;
  else if (c === 3 && bc < 3) b = 4;
  else if (x === y) { const above = br.filter(r => r > x).length; b = above === 0 ? 3 : above === 1 ? 2 : 1; }
  else if (br.includes(x) && br.includes(y)) b = 4;
  else {
    const hit = br.includes(x) ? x : br.includes(y) ? y : -1, kick = hit === x ? y : x;
    if (hit >= 0) { const above = br.filter(r => r > hit).length; b = above === 0 ? (kick >= 8 || kick > br[0] ? 3 : 2) : above === 1 ? 2 : 1; }
  }
  let d = 0;
  if (board.length < 5 && c < 4) {
    const s = [0, 0, 0, 0]; let m = 0, bm = 0; for (const q of all) { s[su(q)]++; m |= 1 << rk(q); } for (const q of board) bm |= 1 << rk(q);
    if ((s[su(h[0])] === 4) || (s[su(h[1])] === 4)) d = 2;
    else { let n = 0; for (let r = 0; r < 13; r++) if (!(m >> r & 1) && straightHigh(m | 1 << r) >= 0 && straightHigh(bm | 1 << r) < 0) n++; d = n >= 2 ? 2 : n; }
  }
  return { b, d, v };
}
const fitCache = new Map();
function fits(board) {
  const key = board.slice(0, 3).sort((a, b) => a - b).join() + '|' + board.slice(3).join(); let f = fitCache.get(key);
  if (!f) { const u = new Set(board); f = PAIRS.map(p => u.has(p[0]) || u.has(p[1]) ? null : fit(p, board)); if (fitCache.size > 40) fitCache.clear(); fitCache.set(key, f); }
  return f;
}

// Board-Struktur: 2 = viele Draws möglich, 0 = trocken, 1 = dazwischen
function texture(b) {
  const s = [0, 0, 0, 0]; b.forEach(c => s[su(c)]++);
  const r = [...new Set(b.map(rk))].sort((x, y) => y - x), m = Math.max(...s);
  let near = 0; for (let i = 1; i < r.length; i++) if (r[i - 1] - r[i] <= 2) near++;
  const wide = r.every((x, i) => !i || r[i - 1] - x >= 5);
  return m === 3 || (m === 2 && near) || near === 2 ? 2 : m === 1 && !near && (wide || r.length < 3) ? 0 : 1;
}

// ---------- Range eines Spielers aus seinen sichtbaren Aktionen ----------
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const OPENTH = { UTG: .13, HJ: .17, CO: .27, BTN: .37, SB: .33, BB: .15 };
// Beobachtungen über einen Gegner, mit vorsichtigem Startwert, damit wenige Hände nicht überbewertet werden
const newObs = () => ({ n: 0, v: 0, r: 0, ag: 0, ca: 0, fb: 0, ff: 0 });
function traits(o) {
  if (!o) return { wide: 1, ag: 1, fold: 1, n: 0 };
  return { n: o.n, wide: clamp((o.v + 20 * .25) / (o.n + 20) / .25, .6, 1.8), ag: clamp((o.ag + 5) / (o.ag + o.ca + 10) / .5, .4, 1.6), fold: clamp((o.ff + 4.5) / (o.fb + 10) / .45, .45, 1.4) };
}
function preWeights(line, pos, t) {
  const f = t.wide, th = { open: OPENTH[pos] * f, call: (pos === 'BB' ? .32 : .18) * f, re: .05 * clamp(t.ag, .6, 1.5), re4: .025, limp: .45 * f }[line];
  return PPCT.map(p => {
    if (line === 'none') return p < .1 ? .3 : 1;
    const w = p <= th ? 1 : Math.max(.01, 1 - (p - th) / (th * .45));
    return line === 'call' && p < .03 ? .3 : line === 'limp' && p < .06 ? .3 : w;
  });
}
// Wahrscheinlichkeit einer Aktion je Handklasse, q = Einsatz im Verhältnis zum Pot
function likely(a, q, t) {
  const B = {
    bet: [.16 * t.ag, .14, q < .5 ? .5 : .28, clamp(.85 - .15 * q, .45, .85), .85], raise: [.05 * t.ag, .02, .05, .22, .8],
    call: [.05, clamp(.6 - .4 * q, .08, .6), clamp(1 - .4 * q, .4, .95), .85, .45], check: [1, .95, .8, .42, .32]
  }[a], D = { bet: .5 * t.ag, raise: .2 * t.ag, call: clamp(1 - .2 * q, .6, 1), check: .6 }[a];
  return f => clamp(f.d === 2 ? Math.max(B[f.b], D) : f.d === 1 && a === 'call' ? Math.max(B[f.b], .4 - .25 * q) : B[f.b], .01, 1);
}
// Wahrscheinlichkeit, dass ein Kartenpaar gegen einen Einsatz aufgibt
function folds(f, q, t, raise) {
  const x = [.9, .55 + .25 * q, .18 + .28 * q, .04 + .1 * q, 0][f.b] + (raise ? [.05, .25, .3, .15, .01][f.b] : 0);
  const y = f.d === 2 ? Math.min(x, .12 + .25 * q) : f.d === 1 ? Math.min(x, .5 + .35 * q) : x;
  return clamp(y * (f.b === 4 ? 1 : Math.sqrt(t.fold)), 0, .97);
}
// Gewichte für Spieler i nach dem Protokoll bis Schritt end
function rangeOf(T, i, end = T.log.length, only) {
  const p = T.pl[i], t = traits(p.ob), pos = posOf(T, i); let line = 'none', raises = 0, pot = 0, w = null, cur = 0, st = 0;
  const post = [];
  for (let k = 0; k < end; k++) {
    const e = T.log[k]; if (only !== undefined && e.st > only) break;
    if (e.st !== st) { st = e.st; cur = 0; }
    if (e.i === i && e.a !== 'sb' && e.a !== 'bb') {
      if (!e.st) { if (e.a === 'call') line = raises ? 'call' : 'limp'; else if (e.a === 'raise') line = raises === 0 ? 'open' : raises === 1 ? 're' : 're4'; }
      else if (e.a !== 'fold') post.push([e.st, e.a, e.add / Math.max(pot, 1)]);
    }
    if (e.a === 'raise' && !e.st) raises++;
    pot += e.add; cur = Math.max(cur, e.to);
  }
  w = preWeights(line, pos, t);
  for (const [s, a, q] of post) { const F = fits(T.board.slice(0, s + 2)), g = likely(a, q, t); for (let k = 0; k < 1326; k++) w[k] = F[k] ? w[k] * g(F[k]) : 0; }
  return w;
}
function cut(w, dead) { const u = new Set(dead); return w.map((x, k) => u.has(PAIRS[k][0]) || u.has(PAIRS[k][1]) ? 0 : x); }
// Zusammensetzung einer Range auf dem Board
function mixOf(w, board) {
  const F = fits(board), m = { stark: 0, mittel: 0, draw: 0, nichts: 0 }; let s = 0;
  for (let k = 0; k < 1326; k++) if (w[k] && F[k]) { const f = F[k]; s += w[k]; m[f.b >= 3 ? 'stark' : f.d === 2 ? 'draw' : f.b ? 'mittel' : 'nichts'] += w[k]; }
  for (const k in m) m[k] /= s || 1; return m;
}
const countOf = w => w.reduce((s, x) => s + (x > .25 ? 1 : 0), 0);
// Anteil der gegnerischen Hände, die man im Moment schlägt
function ahead(hero, board, w) {
  const F = fits(board), me = evalHand([...hero, ...board]); let s = 0, a = 0;
  for (let k = 0; k < 1326; k++) if (w[k] && F[k]) { s += w[k]; a += w[k] * (me > F[k].v ? 1 : me === F[k].v ? .5 : 0); }
  return s ? a / s : 0;
}

// Gewinnchance gegen gewichtete Ranges (Zufallssimulation, auf dem River gegen einen Gegner exakt)
function equityW(hero, board, ws, it = 800) {
  ws = ws.map(w => cut(w, [...hero, ...board]));
  if (board.length === 5 && ws.length === 1) return ahead(hero, board, ws[0]);
  const dist = ws.map(w => { const c = [], ix = []; let s = 0; w.forEach((x, k) => { if (x) { s += x; c.push(s); ix.push(k); } }); return { c, ix, s }; });
  if (dist.some(d => !d.s)) return .5;
  const draw = d => { const x = Math.random() * d.s; let lo = 0, hi = d.c.length - 1; while (lo < hi) { const m = lo + hi >> 1; if (d.c[m] > x) hi = m; else lo = m + 1; } return PAIRS[d.ix[lo]]; };
  const base = new Uint8Array(52); for (const c of [...hero, ...board]) base[c] = 1;
  let sum = 0;
  for (let n = 0; n < it; n++) {
    const u = base.slice(), hs = [];
    for (const d of dist) { let h, g = 0; do h = draw(d); while ((u[h[0]] || u[h[1]]) && ++g < 25); u[h[0]] = u[h[1]] = 1; hs.push(h); }
    const b = board.slice(); while (b.length < 5) { const c = Math.random() * 52 | 0; if (!u[c]) { u[c] = 1; b.push(c); } }
    const me = evalHand([...hero, ...b]); let t = 1, win = 1;
    for (const h of hs) { const v = evalHand([...h, ...b]); if (v > me) { win = 0; break; } if (v === me) t++; }
    sum += win / t;
  }
  return sum / it;
}
// Zerlegt eine Range in verständliche Gruppen. Vor dem Flop zählt das Verhältnis zu den eigenen Karten, danach die Stärke auf dem Board.
function groupId(hero, k, F) {
  if (F) { const f = F[k]; return f.b >= 3 ? 'stark' : f.d === 2 ? 'draw' : f.b ? 'mittel' : 'nichts'; }
  const [a, b] = hero.map(rk).sort((x, y) => y - x), [x, y] = PAIRS[k].map(rk).sort((x, y) => y - x);
  if (a === b) return x === y ? (x > a ? 'hp' : 'kp') : y > a ? 'zo' : x > a ? 'eo' : 'no';
  if (x === y) return x >= b ? 'pb' : 'ps';
  if (x === a && y === b) return 'gl';
  if (x === a || y === a || x === b || y === b) { const his = x === a || x === b ? y : x, mine = (x === a || y === a) ? b : a; return his > mine ? 'bk' : 'sk'; }
  return x > a ? 'hk' : 'uk';
}
// Gewinnchance gegen eine Range als gewichteter Durchschnitt der Gruppen: { e, grp: [[Gruppe, Anteil, Gewinnchance, Beispiel]] }
function equityG(hero, board, w, it = 1600) {
  w = cut(w, [...hero, ...board]); const F = board.length ? fits(board) : null, g = {}; let s = 0;
  for (let k = 0; k < 1326; k++) if (w[k]) { const id = groupId(hero, k, F), q = g[id] ||= { w: new Array(1326).fill(0), s: 0, ex: {} }; q.w[k] = w[k]; q.s += w[k]; s += w[k]; q.ex[PKEY[k]] = (q.ex[PKEY[k]] || 0) + w[k]; }
  if (!s) return { e: .5, grp: [], n: 0 };
  const small = Object.keys(g).filter(id => g[id].s / s < .03); // kleine Reste zusammenfassen
  if (small.length > 1 || small.length && Object.keys(g).length > 5) { const q = { w: new Array(1326).fill(0), s: 0, ex: {} }; for (const id of small) { g[id].w.forEach((x, k) => { if (x) q.w[k] = x; }); q.s += g[id].s; Object.assign(q.ex, g[id].ex); delete g[id]; } g.rest = q; }
  const grp = Object.entries(g).map(([id, q]) => [id, q.s / s, equityW(hero, board, [q.w], Math.max(150, Math.round(it * q.s / s))), Object.entries(q.ex).sort((a, b) => b[1] - a[1])[0][0]]).sort((a, b) => b[1] - a[1]);
  return { e: grp.reduce((x, q) => x + q[1] * q[2], 0), grp, n: Math.round(s) };
}
// Gewinnchance einer Starthand (Kürzel) gegen eine Range, vor dem Flop
const vsCache = new Map();
function handG(k, set, name, it = 6000) {
  const id = k + '|' + name; if (vsCache.has(id)) return vsCache.get(id);
  const a = R.indexOf(k[0]), b = R.indexOf(k[1]), h = [a * 4, b * 4 + (k[2] === 's' ? 0 : 1)];
  const x = equityG(h, [], weights(set), it); x.hero = h; vsCache.set(id, x); return x;
}
const handVs = (k, set, name, it) => handG(k, set, name, it).e;
// Exakte Gewinnchance gegen eine bekannte Hand (Flop oder Turn)
function versus(h, v, b) {
  const u = new Set([...h, ...v, ...b]), d = []; for (let c = 0; c < 52; c++) if (!u.has(c)) d.push(c); let w = 0, n = 0;
  const t = x => { const a = evalHand([...h, ...x]), z = evalHand([...v, ...x]); w += a > z ? 1 : a === z ? .5 : 0; n++; };
  if (b.length === 5) t(b); else if (b.length === 4) for (const c of d) t([...b, c]); else for (let i = 0; i < d.length; i++) for (let j = i + 1; j < d.length; j++) t([...b, d[i], d[j]]);
  return w / n;
}
// Outs bei offenen Karten: Wer liegt vorn, und welche nächsten Karten drehen das um?
function outsOf(h, v, b) {
  const a = evalHand([...h, ...b]), z = evalHand([...v, ...b]); if (a === z) return null;
  const front = a > z, x = front ? v : h, y = front ? h : v, u = new Set([...h, ...v, ...b]), list = [];
  for (let c = 0; c < 52; c++) if (!u.has(c)) { const p = evalHand([...x, ...b, c]); if (p > evalHand([...y, ...b, c])) list.push([c, p]); }
  const est = list.length * (b.length === 3 ? 4 : 2) / 100; return { front, list, n: list.length, est, e: front ? 1 - est : est };
}
// Karten, die zu Straße, Flush oder besser führen (nur mit eigener Beteiligung)
function draws(hole, board) {
  if (board.length < 3 || board.length > 4 || catOf(evalHand([...hole, ...board])) >= 4) return { outs: 0, name: '' };
  const used = new Set([...hole, ...board]); let f = 0, s = 0;
  for (let c = 0; c < 52; c++) if (!used.has(c)) {
    const k = catOf(evalHand([...hole, ...board, c]));
    if (board.length === 4 && catOf(evalHand([...board, c])) >= 4) continue;
    if (k === 5 || k === 8) f++; else if (k === 4) s++;
  }
  return { outs: f + s, f, s, name: f && s ? 'Flush- und Straßenchance' : f ? 'Flushchance' : s >= 7 ? 'offene Straßenchance' : s ? 'Straßenchance mit wenigen passenden Karten' : '' };
}
