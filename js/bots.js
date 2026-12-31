// Computergegner. Jeder hat einen Stil, zwei passen sich zusätzlich an das Verhalten des Nutzers an.
const BOTS = [
  { name: 'Karin', style: 'spielt selten, setzt dann kräftig', loose: .7, aggr: .75, type: 0, bluff: .06, sticky: 0, adapt: 0 },
  { name: 'Bernd', style: 'geht oft mit', loose: 1.7, aggr: .25, type: 3, bluff: .03, sticky: .1, adapt: 0 },
  { name: 'Selin', style: 'solide, passt sich an', loose: 1, aggr: .8, type: 0, bluff: .15, sticky: .02, adapt: 1 },
  { name: 'Jonas', style: 'sehr aggressiv, passt sich an', loose: 1.5, aggr: .95, type: 2, bluff: .3, sticky: .03, adapt: 1 },
  { name: 'Ute', style: 'vorsichtig', loose: .8, aggr: .2, type: 1, bluff: .04, sticky: -.03, adapt: 0 }
];
const TYPES = ['wenige Hände, aggressiv', 'wenige Hände, passiv', 'viele Hände, aggressiv', 'viele Hände, passiv'];
const COUNTER = [
  'Die Einsätze ernst nehmen und seltener bezahlen. Vor dem Flop öfter angreifen, wenn dieser Spieler im Blind sitzt, denn er gibt viele Hände auf.',
  'Öfter bluffen, denn dieser Spieler gibt leicht auf. Erhöht er selbst, legen Sie mittlere Hände weg.',
  'Mit ordentlichen Händen öfter mitgehen, denn hier stecken viele Bluffs dahinter. Selbst seltener bluffen.',
  'Nicht bluffen, denn dieser Spieler gibt kaum auf. Gute Hände dafür größer setzen.'
];
const STACKS = [800, 1400, 2000, 2000, 3000, 4000];

function newTable({ hidden = true, mixed = true, hero = START } = {}) {
  const o = [0, 1, 2, 3, 4], mixUp = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  if (hidden) mixUp(o);
  const st = mixUp(STACKS.slice());
  return { btn: Math.random() * 6 | 0, hand: 0, hero: newObs(), pl: [{ name: 'Sie', base: hero, stack: hero },
    ...BOTS.map((b, i) => { const s = mixed ? st[i] : START; return { name: b.name, bot: o[i], base: s, stack: s, ob: newObs() }; })] };
}

// Schnelle Gewinnchance für die Gegner: grobe Auswahl der Hände statt voller Range
function equity(hero, board, opps, it = 160) {
  const used = new Set([...hero, ...board]), deck = []; for (let c = 0; c < 52; c++) if (!used.has(c)) deck.push(c);
  let w = 0;
  for (let i = 0; i < it; i++) {
    let n = deck.length; const take = () => { const j = Math.random() * n | 0, c = deck[j]; deck[j] = deck[--n]; deck[n] = c; return c; };
    const hs = [];
    for (const o of opps) {
      let best = null, bs = -1;
      for (let k = 0, got = 0; k < 14 && got < (o.strong ? 2 : 1); k++) {
        const s = n, a = take(), b = take(), ok = PCT[keyOf(a, b)] <= o.top; n = s;
        if (!ok && (best || k < 13)) continue; got++;
        const v = o.strong ? evalHand([a, b, ...board]) : 0; if (v > bs) { bs = v; best = [a, b]; }
      }
      for (const c of best) { const j = deck.indexOf(c); deck[j] = deck[--n]; deck[n] = c; }
      hs.push(best);
    }
    const b = [...board]; while (b.length < 5) b.push(take());
    const me = evalHand([...hero, ...b]); let t = 1, win = 1;
    for (const h of hs) { const v = evalHand([...h, ...b]); if (v > me) { win = 0; break; } if (v === me) t++; }
    w += win / t;
  }
  return w / it;
}
const foes = (T, i) => T.pl.filter((p, j) => j !== i && !p.folded).map(p => ({ top: p.line === 'raise' ? .25 : p.line === 'call' ? .45 : .9, strong: T.street > 0 && T.pl[T.aggr] === p }));

// Wie sich ein Gegner auf den Nutzer einstellt. Wirkt erst ab einer gewissen Beobachtung.
function adaptTo(o) {
  if (!o || o.n < 15) return { bluff: 1, value: 0, re: 1, why: '' };
  const t = traits(o), r = { bluff: 1, value: 0, re: 1, why: '' };
  if (o.fb >= 8 && t.fold > 1.12) { r.bluff = 1.8; r.why = `Sie haben bisher auf ${pc(o.ff / o.fb)} der Einsätze ab dem Flop aufgegeben. Deshalb wird gegen Sie öfter geblufft.`; }
  else if (o.fb >= 8 && t.fold < .8) { r.bluff = .4; r.value = .05; r.why = `Sie geben nur auf ${pc(o.ff / o.fb)} der Einsätze ab dem Flop auf. Deshalb wird gegen Sie seltener geblufft und mit guten Händen öfter gesetzt.`; }
  if (o.n >= 25 && o.r / o.n > .3) { r.re = 1.5; r.why += `${r.why ? ' ' : ''}Sie erhöhen vor dem Flop ${pc(o.r / o.n)} der Hände. Deshalb erhöht man öfter gegen Sie.`; }
  return r;
}

function botAct(T, i) {
  const p = T.pl[i], L = legal(T, i), pot = potOf(T), x = Math.random(); let b = BOTS[p.bot ?? 2];
  const ad = b.adapt && !T.pl[0].folded ? adaptTo(T.hero) : { bluff: 1, value: 0, re: 1 };
  b = { ...b, sticky: b.sticky * .6, bluff: Math.max(b.bluff, b.aggr > .5 ? .14 : .05) * ad.bluff + (T.street === 1 && p.line === 'raise' && b.aggr > .5 ? .35 : 0) };
  if (T.street > 1 && p.barrel === T.hand && b.aggr > .5) b.bluff += .22 * ad.bluff; // eine begonnene Geschichte weitererzählen
  if (!T.street) {
    const h = PCT[keyOf(...p.cards)], ps = posOf(T, i);
    if (L.call > p.stack * .3 && L.call > BB * 4) return h < .05 * Math.sqrt(b.loose) ? (x < .5 ? act(T, i, 'raise', L.max) : act(T, i, 'call')) : act(T, i, 'fold');
    if (!T.raises) {
      const lim = T.pl.filter(q => q.line === 'call').length, th = { UTG: .14, HJ: .18, CO: .27, BTN: .4, SB: .34, BB: .12 }[ps] * b.loose;
      if (h < th) return x < b.aggr || h < .05 ? act(T, i, 'raise', BB * (b.aggr > .9 ? 3.5 : 3) + lim * BB) : act(T, i, 'call');
      return act(T, i, L.call ? 'fold' : 'check');
    }
    if (T.raises === 1) {
      const mine = T.aggr === 0 ? ad.re : 1;
      if (h < .035 * (.6 + b.aggr) * mine) return act(T, i, 'raise', T.cur * (ps === 'SB' || ps === 'BB' ? 3.6 : 3));
      return act(T, i, h < (ps === 'BB' ? .3 : .16) * b.loose && !(h > .1 && p.stack < L.call * 8) ? 'call' : 'fold');
    }
    if (h < .014 && T.raises < 4) return act(T, i, 'raise', T.cur * 2.4);
    return act(T, i, h < .06 * Math.sqrt(b.loose) ? 'call' : 'fold');
  }
  const o = foes(T, i), e = equity(p.cards, T.board, o, 160), n = o.length, tx = T.street === 1 ? texture(T.board) : 1;
  const size = T.cur + (pot + L.call) * ((tx === 0 ? .3 : tx === 2 ? .55 : .42) + Math.random() * .3 + (e > .85 && x < .5 ? .25 : 0));
  const deep = p.stack / pot;
  if (!L.call) {
    const th = (n === 1 ? .6 : n === 2 ? .5 : .42) - ad.value;
    if (e > th && x < b.aggr || n < 3 && x < b.bluff) { p.barrel = T.hand; return act(T, i, 'raise', deep < .9 ? L.max : size); }
    return act(T, i, 'check');
  }
  const need = L.call / (pot + L.call);
  if (e > (n === 1 ? .78 : .68) && x < b.aggr && T.raises < 3) return act(T, i, 'raise', Math.max(T.cur * 2.7, size));
  // Tiefe Stapel: große Einsätze werden mit mittleren Händen vorsichtiger bezahlt
  if (e > need + .03 - b.sticky + (L.call > pot * .8 ? .04 : 0)) return act(T, i, 'call');
  if (n === 1 && T.raises < 2 && x < b.bluff * .25) return act(T, i, 'raise', T.cur * 2.8);
  act(T, i, 'fold');
}

// Nach jeder Hand: was am Tisch sichtbar war, in die Beobachtungen übernehmen
function observe(T) {
  T.pl.forEach((p, i) => {
    const o = i ? p.ob : T.hero; if (!o) return; o.n++;
    if (p.line) o.v++; if (p.line === 'raise') o.r++;
  });
  let st = 0, cur = 0;
  for (const e of T.log) {
    if (e.st !== st) { st = e.st; cur = 0; }
    const o = e.i ? T.pl[e.i].ob : T.hero;
    if (e.st && o) {
      if (cur) { o.fb++; if (e.a === 'fold') o.ff++; }
      if (e.a === 'bet' || e.a === 'raise') o.ag++; else if (e.a === 'call') o.ca++;
    }
    if (e.a === 'bet' || e.a === 'raise') cur = e.to;
  }
}
