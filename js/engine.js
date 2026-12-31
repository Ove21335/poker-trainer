// Spielregeln: Karten, Handbewertung, Setzrunden und Abrechnung.
// Eine Karte ist eine Zahl von 0 bis 51: Wert = Karte >> 2 (0 = Zwei, 12 = Ass), Farbe = Karte & 3.
const R = '23456789TJQKA', SU = ['♠', '♥', '♦', '♣'];
const rk = c => c >> 2, su = c => c & 3, rn = r => r === 8 ? '10' : R[r];
const PL = ['Zweien', 'Dreien', 'Vieren', 'Fünfen', 'Sechsen', 'Siebenen', 'Achten', 'Neunen', 'Zehnen', 'Buben', 'Damen', 'Könige', 'Asse'];
const SG = ['Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Bube', 'Dame', 'König', 'Ass'];
const BB = 20, SB = 10, START = 2000, REFILL = 200;
const POS = ['BTN', 'SB', 'BB', 'UTG', 'HJ', 'CO'];
const POSN = { BTN: 'Button', SB: 'Small Blind', BB: 'Big Blind', UTG: 'Under the Gun', HJ: 'Hijack', CO: 'Cutoff' };
const STREET = ['Vor dem Flop', 'Flop', 'Turn', 'River'];

function shuffle() {
  const d = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}

function straightHigh(m) {
  for (let h = 12; h >= 4; h--) if ((m >> (h - 4) & 31) === 31) return h;
  return (m & 0x100F) === 0x100F ? 3 : -1; // Ass bis Fünf
}

// Bewertet 2 bis 7 Karten als eine Zahl. Größer ist besser, gleich heißt geteilter Pot.
function evalHand(cs) {
  const n = new Array(13).fill(0), sm = [0, 0, 0, 0], sc = [0, 0, 0, 0]; let m = 0;
  for (const c of cs) { const r = c >> 2, s = c & 3; n[r]++; sm[s] |= 1 << r; sc[s]++; m |= 1 << r; }
  const pack = (cat, l) => { let v = cat; for (let i = 0; i < 5; i++) v = v * 13 + (l[i] ?? 0); return v; };
  const f = sc.findIndex(x => x >= 5);
  if (f >= 0) { const h = straightHigh(sm[f]); if (h >= 0) return pack(8, [h]); }
  const q = [], t = [], p = [], o = [];
  for (let r = 12; r >= 0; r--) { if (n[r] === 4) q.push(r); else if (n[r] === 3) t.push(r); else if (n[r] === 2) p.push(r); else if (n[r]) o.push(r); }
  if (q.length) { let k = 0; for (let r = 12; r >= 0; r--) if (n[r] && r !== q[0]) { k = r; break; } return pack(7, [q[0], k]); }
  if (t.length && (t.length > 1 || p.length)) return pack(6, [t[0], Math.max(t[1] ?? -1, p[0] ?? -1)]);
  if (f >= 0) { const l = []; for (let r = 12; r >= 0 && l.length < 5; r--) if (sm[f] >> r & 1) l.push(r); return pack(5, l); }
  const h = straightHigh(m); if (h >= 0) return pack(4, [h]);
  if (t.length) return pack(3, [t[0], ...o.slice(0, 2)]);
  if (p.length > 1) return pack(2, [p[0], p[1], Math.max(p[2] ?? -1, o[0] ?? -1, 0)]);
  if (p.length) return pack(1, [p[0], ...o.slice(0, 3)]);
  return pack(0, o.slice(0, 5));
}
const P5 = 13 ** 5, catOf = v => Math.floor(v / P5);
function describe(v) {
  const c = catOf(v), a = Math.floor(v / 13 ** 4) % 13, b = Math.floor(v / 13 ** 3) % 13;
  return [() => 'Höchste Karte ' + SG[a], () => 'Ein Paar ' + PL[a], () => `Zwei Paare, ${PL[a]} und ${PL[b]}`, () => 'Drilling ' + PL[a],
    () => 'Straße bis ' + SG[a], () => 'Flush, höchste Karte ' + SG[a], () => `Full House, ${PL[a]} und ${PL[b]}`, () => 'Vierling ' + PL[a],
    () => a === 12 ? 'Royal Flush' : 'Straight Flush bis ' + SG[a]][c]();
}

// Gleiche Kombination, aber nicht gleich stark: nennt zusätzlich die Karten, die den Unterschied machen.
function describeAll(vals) {
  const dig = (v, k) => Math.floor(v / 13 ** (4 - k)) % 13;
  return vals.map(v => {
    if (v === undefined) return ''; const d = describe(v), same = vals.filter(u => u !== undefined && describe(u) === d);
    const k = [0, 1, 2, 3, 4].filter(k => same.some(u => dig(u, k) !== dig(v, k)));
    return k.length ? `${d}, ${[0, 5].includes(catOf(v)) ? 'danach' : 'Beikarte'} ${k.map(x => SG[dig(v, x)]).join(', ')}` : d;
  });
}

// ---------- Tisch ----------
const posOf = (T, i) => POS[(i - T.btn + 6) % 6];
const potOf = T => T.pl.reduce((s, p) => s + p.total, 0);

function put(p, n) {
  n = Math.min(n, p.stack);
  p.stack -= n; p.bet += n; p.total += n;
  if (!p.stack) p.allin = true;
  return n;
}
function note(T, i, a, add) { T.log.push({ st: T.street, i, a, add, to: T.pl[i].bet, all: T.pl[i].allin ? 1 : 0 }); }

function newHand(T, deck) {
  T.hand++; T.btn = (T.btn + 1) % 6; T.deck = deck || shuffle(); T.board = []; T.street = 0;
  T.cur = BB; T.minR = BB; T.raises = 0; T.over = false; T.res = null; T.aggr = -1; T.log = []; T.refills = [];
  T.pl.forEach((p, i) => {
    // Auffüllen wird vermerkt, damit die Oberfläche es anzeigen kann.
    if (p.stack < REFILL) { const to = p.base || START; T.refills.push({ i, from: p.stack, to }); p.stack = to; }
    p.start = p.stack;
    Object.assign(p, { cards: [T.deck.pop(), T.deck.pop()], bet: 0, total: 0, folded: false, allin: false, acted: false, seen: 0, last: '', line: '' });
  });
  const sb = (T.btn + 1) % 6, bb = (T.btn + 2) % 6;
  note(T, sb, 'sb', put(T.pl[sb], SB)); note(T, bb, 'bb', put(T.pl[bb], BB));
  T.pl[sb].last = 'Small Blind'; T.pl[bb].last = 'Big Blind';
  T.turn = (T.btn + 3) % 6;
}

function legal(T, i) {
  const p = T.pl[i], call = Math.min(T.cur - p.bet, p.stack), max = p.bet + p.stack;
  const others = T.pl.some((q, j) => j !== i && !q.folded && !q.allin);
  // Ein All-in unter der Mindesterhöhung eröffnet das Erhöhen nicht neu für Spieler, die schon gehandelt haben.
  const open = !p.acted || T.cur - p.seen >= T.minR;
  return { call, max, min: Math.min(T.cur + T.minR, max), raise: others && max > T.cur && open };
}

function act(T, i, type, to) {
  const p = T.pl[i], L = legal(T, i);
  if (type === 'raise' && !L.raise) type = 'call';
  if (type === 'fold' && !L.call) type = 'check';
  if (type === 'check' && L.call) type = 'call';
  if (type === 'call' && !L.call) type = 'check';
  if (type === 'fold') { p.folded = true; p.last = 'Fold'; note(T, i, 'fold', 0); }
  else if (type === 'check') { p.last = 'Check'; note(T, i, 'check', 0); }
  else if (type === 'call') {
    const n = put(p, L.call); p.last = p.allin ? 'All-in' : 'Call ' + L.call;
    if (!T.street && !p.line) p.line = 'call';
    note(T, i, 'call', n);
  } else {
    to = Math.round(Math.max(L.min, Math.min(L.max, to)) / 10) * 10; to = Math.max(L.min, Math.min(L.max, to));
    const by = to - T.cur, bet = !T.cur, n = put(p, to - p.bet);
    if (by >= T.minR) T.minR = by;
    T.cur = to; T.raises++; T.aggr = i;
    p.last = p.allin ? 'All-in ' + to : (bet ? 'Bet ' : 'Raise auf ') + to;
    if (!T.street) p.line = 'raise';
    note(T, i, bet ? 'bet' : 'raise', n);
  }
  p.acted = true; p.seen = T.cur;
  advance(T, i);
}

function advance(T, i) {
  for (;;) {
    const live = T.pl.filter(p => !p.folded);
    if (live.length === 1) return finish(T);
    const able = live.filter(p => !p.allin);
    for (let k = 1; k <= 6; k++) {
      const j = (i + k) % 6, p = T.pl[j];
      if (p.folded || p.allin) continue;
      if (p.bet < T.cur || (!p.acted && able.length > 1)) { T.turn = j; return; }
    }
    if (T.street === 3) return finish(T);
    T.street++;
    T.board.push(...T.deck.splice(-(T.street === 1 ? 3 : 1)));
    T.cur = 0; T.minR = BB; T.raises = 0; T.aggr = -1;
    for (const p of T.pl) { p.bet = 0; p.acted = false; p.seen = 0; if (!p.folded && !p.allin) p.last = ''; }
    i = T.btn;
  }
}

// ---------- Abrechnung ----------
// 1. Der nicht bezahlte Teil des höchsten Einsatzes geht zurück.
// 2. Der Rest zerfällt in Hauptpot und Nebenpots: Jeder gewinnt höchstens das, was er selbst abdecken konnte.
// 3. Bei Gleichstand wird geteilt, ein Restchip geht an den ersten Gewinner links vom Button.
function settle(pl, btn, board) {
  const n = pl.length, tot = pl.map(p => p.total), win = Array(n).fill(0), back = Array(n).fill(0);
  const live = pl.map((p, i) => i).filter(i => !pl[i].folded), show = live.length > 1;
  const top = [...tot].sort((a, b) => b - a);
  if (top[0] > top[1]) { const i = tot.indexOf(top[0]); back[i] = top[0] - top[1]; tot[i] = top[1]; }
  const val = {}; if (show) for (const i of live) val[i] = evalHand([...pl[i].cards, ...board]);
  const pots = []; let prev = 0;
  for (const lv of [...new Set(live.map(i => tot[i]))].sort((a, b) => a - b)) {
    const amount = tot.reduce((s, t) => s + Math.max(0, Math.min(t, lv) - prev), 0); prev = lv;
    if (!amount) continue;
    const el = live.filter(i => tot[i] >= lv), best = Math.max(...el.map(i => val[i] ?? 0));
    const w = el.filter(i => (val[i] ?? 0) === best).sort((a, b) => (a - btn - 1 + n) % n - (b - btn - 1 + n) % n);
    const get = w.map((_, k) => Math.floor(amount / w.length) + (k < amount % w.length ? 1 : 0));
    w.forEach((i, k) => win[i] += get[k]);
    pots.push({ name: pots.length ? 'Nebenpot ' + pots.length : 'Hauptpot', amount, el, w, get });
  }
  if (pots.length === 1) pots[0].name = 'Pot';
  return { win, back, pots, show, hand: describeAll(pl.map((p, i) => val[i])) };
}

function finish(T) {
  const r = settle(T.pl, T.btn, T.board);
  T.show = r.show; T.pot = potOf(T);
  T.pl.forEach((p, i) => { p.stack += r.win[i] + r.back[i]; });
  T.res = { ...r, net: T.pl.map((p, i) => r.win[i] + r.back[i] - p.total), paid: T.pl.map(p => p.total) };
  T.over = true; T.turn = -1;
}
