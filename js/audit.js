// Zweite, unabhängige Berechnung der Abrechnung. Sie teilt absichtlich keinen Code mit engine.js:
// eigene Handbewertung (alle 21 Fünferkombinationen, Vergleich als Liste) und Verteilung Chip für Chip.
const Audit = (() => {
  function five(c) {
    const r = c.map(x => Math.floor(x / 4) + 2).sort((a, b) => b - a), flush = c.every(x => x % 4 === c[0] % 4), m = {};
    r.forEach(x => m[x] = (m[x] || 0) + 1);
    const g = Object.entries(m).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const form = g.map(x => x[0]).join(''), k = g.map(x => x[1]);
    let st = 0;
    if (g.length === 5) { if (r[0] - r[4] === 4) st = r[0]; else if (r.join() === '14,5,4,3,2') st = 5; }
    if (st && flush) return [8, st];
    if (form === '41') return [7, ...k];
    if (form === '32') return [6, ...k];
    if (flush) return [5, ...r];
    if (st) return [4, st];
    return [{ 311: 3, 221: 2, 2111: 1, 11111: 0 }[form], ...k];
  }
  function cmp(a, b) { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; }
  function best(c) {
    let b = null;
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { const v = five(c.filter((_, k) => k !== i && k !== j)); if (!b || cmp(v, b) > 0) b = v; }
    return b;
  }
  // Ergebnis: was jeder Spieler insgesamt erhält, getrennt nach Gewinn und Rückzahlung
  function settle(pl, btn, board) {
    const n = pl.length, win = Array(n).fill(0), back = Array(n).fill(0), seats = pl.map((_, i) => i);
    const live = seats.filter(i => !pl[i].folded), order = [];
    for (let k = 1; k <= n; k++) order.push((btn + k) % n);
    const val = {}; if (live.length > 1) for (const i of live) val[i] = best([...pl[i].cards, ...board]);
    const groups = new Map(), high = Math.max(...pl.map(p => p.total));
    for (let chip = 1; chip <= high; chip++) {
      const payers = seats.filter(i => pl[i].total >= chip);
      if (payers.length === 1) { back[payers[0]]++; continue; }
      const key = live.filter(i => pl[i].total >= chip).join();
      groups.set(key, (groups.get(key) || 0) + payers.length);
    }
    for (const [key, chips] of groups) {
      const el = key.split(',').map(Number), winners = order.filter(i => el.includes(i) && (live.length === 1 || el.every(j => cmp(val[i], val[j]) >= 0)));
      for (let c = 0; c < chips; c++) win[winners[c % winners.length]]++;
    }
    return { win, back };
  }
  function same(T) { const a = settle(T.pl, T.btn, T.board); return a.win.join() === T.res.win.join() && a.back.join() === T.res.back.join(); }
  return { settle, best, cmp, same };
})();
