// Bewertung der Entscheidungen und Auswahl der Schlüsselhände für das Review.
// Alles beruht auf sichtbaren Informationen: eigene Karten, Board, Aktionen, Stapel und Beobachtungen am Tisch.
const chips = x => Math.round(x).toLocaleString('de-DE').replace('-', '−');
const r10 = x => Math.round(x / 10) * 10;
const inPos = (T, i, j) => (i - T.btn + 5) % 6 > (j - T.btn + 5) % 6; // handelt i ab dem Flop nach j?

// Welcher Anteil einer Range gibt gegen einen Einsatz auf, und was bleibt übrig?
function respond(w, board, q, t, raise) {
  const F = fits(board), stay = new Array(1326).fill(0); let s = 0, f = 0;
  for (let k = 0; k < 1326; k++) if (w[k] && F[k]) { const x = folds(F[k], q, t, raise); s += w[k]; f += w[k] * x; stay[k] = w[k] * (1 - x); }
  return { f: s ? f / s : 0, stay };
}
const typeText = (p, t) => {
  if (t.n < 15) return '';
  const o = p.ob, v = o.v / o.n, a = o.ag / Math.max(1, o.ag + o.ca), out = [];
  if (v > .3) out.push(`spielt viele Hände (${pc(v)})`); else if (v < .18) out.push(`spielt wenige Hände (${pc(v)})`);
  if (o.ag + o.ca >= 8) { if (a > .65) out.push('setzt ab dem Flop oft selbst'); else if (a < .4) out.push('setzt selten selbst und geht lieber mit'); }
  if (o.fb >= 8) { if (o.ff / o.fb > .55) out.push('gibt gegen Einsätze oft auf'); else if (o.ff / o.fb < .33) out.push('gibt gegen Einsätze selten auf'); }
  return out.length ? `${p.name} ${out.join(', ')}.` : '';
};

function advise(T, i = 0) {
  const p = T.pl[i], L = legal(T, i), pot = potOf(T), k = keyOf(...p.cards), ps = posOf(T, i);
  const A = (best, ok, why, o = {}) => {
    if (best === 'raise' && !L.raise) best = L.call ? 'call' : 'check';
    return { best, ok, why, hints: [], loss: {}, kind: 'kOpen', lesson: 'g-start', ...o, to: o.to && Math.max(L.min, Math.min(L.max, r10(o.to))), pot, call: L.call };
  };
  return T.street ? advisePost(T, i, p, L, pot, A) : advisePre(T, i, p, L, pot, k, ps, A);
}

function advisePre(T, i, p, L, pot, k, ps, A) {
  const lim = T.pl.filter(q => q.line === 'call').length, to = BB * 3 + lim * BB, fold = L.call ? 'fold' : 'check';
  if (!T.raises) {
    if (ps === 'BB') return ISO.has(k) ? A('raise', ['check'], `${k} ist stark genug, um gegen die Mitgeher zu erhöhen. So spielen Sie einen größeren Pot mit der vermutlich besseren Hand.`, { to: to + BB, loss: { check: .4 } })
      : A('check', [], `Sie sehen den Flop kostenlos. ${k} ist für eine Erhöhung zu schwach.`, { free: true, loss: { raise: .6 } });
    const near = PCT[k] < share(OPEN[ps]) * 1.35;
    return OPEN[ps].has(k) ? A('raise', [], `${k} gehört vom Platz ${POSN[ps]} zu den Händen, mit denen Sie eröffnen. Erhöhen ist besser als Mitgehen, weil Sie den Pot dann auch sofort gewinnen können.`, { to, loss: { fold: PCT[k] < .1 ? 1.2 : .4, call: .4 } })
      : A('fold', [], `${k} ist vom Platz ${POSN[ps]} zu schwach. Nach Ihnen handeln noch ${{ UTG: 'fünf', HJ: 'vier', CO: 'drei', BTN: 'zwei', SB: 'ein' }[ps]} Spieler, und jeder kann eine bessere Hand halten. Hier spielen Sie nur etwa ${pc(share(OPEN[ps]))} aller Hände.`, { clear: !near, loss: { raise: near ? .3 : .8, call: near ? .5 : 1 } });
  }
  const op = T.aggr, opp = T.pl[op], opos = posOf(T, op), t = traits(opp.ob), eff = Math.min(p.stack, opp.stack + 0), kind = 'kDef', lesson = ps === 'BB' || ps === 'SB' ? 'a-blinds' : 'a-raise', hints = [];
  const ty = typeText(opp, t); if (ty) hints.push({ t: ty, l: 'a-typen' });
  const w = T.pl.map((q, j) => j !== i && !q.folded && (q.line === 'raise' || j === op) ? rangeOf(T, j) : null).filter(Boolean).slice(0, 2);
  const G = w.length === 1 ? equityG(p.cards, [], w[0]) : null, e = G ? G.e : equityW(p.cards, [], w, 900), need = L.call / (pot + L.call), num = { e, need, n: w.length, grp: G?.grp };
  if (L.call > p.stack * .3 && L.call > BB * 4) {
    const why = `Sie müssten einen großen Teil Ihres Stapels einsetzen. Gegen die Hände, mit denen so gespielt wird, gewinnen Sie etwa ${pc(e)}, nötig sind ${pc(need)}.`;
    return JAM.has(k) ? A('raise', ['call'], why + ` ${k} gehört zu den wenigen Händen, die dafür stark genug sind.`, { ...num, to: L.max, kind, lesson: 'a-stapel', hints, loss: { fold: 2.5 } })
      : A('fold', e > need + .02 ? ['call'] : [], why + ' Dafür lohnen sich im Schnitt nur Paare ab Zehnen, AK und AQ in einer Farbe.', { ...num, kind, lesson: 'a-stapel', hints, clear: PCT[k] > .2, loss: { call: 3, raise: 4 } });
  }
  if (T.raises === 1) {
    let ph = phase(opos), shift = '';
    if (t.n >= 20 && ph === 'late' && t.wide < .8) { ph = 'early'; shift = ` ${opp.name} spielt allerdings so wenige Hände, dass Sie auch diese Erhöhung wie eine frühe behandeln.`; }
    if (t.n >= 20 && ph === 'early' && t.wide > 1.3) { ph = 'late'; shift = ` ${opp.name} spielt allerdings so viele Hände, dass Sie diese Erhöhung wie eine späte behandeln.`; }
    const d = DEF[ph], a = defend(k, opos, ps, ph), mix = d.mix.has(k), callers = lim;
    const who = phase(opos) === 'early' ? `Die Erhöhung kommt früh (${POSN[opos]}): Dahinter stehen vor allem starke Hände.` : `Die Erhöhung kommt spät (${POSN[opos]}): Dahinter stehen auch viele mittelmäßige Hände.`;
    const chance = ` Ihre Gewinnchance gegen diese Auswahl liegt bei etwa ${pc(e)}.${callers && w.length === 1 ? ' Die Mitgeher sind nicht eingerechnet, durch sie sinkt sie etwas.' : ''}`;
    const raiseTo = T.cur * (ps === 'SB' || ps === 'BB' ? 4 : 3) + callers * T.cur;
    hints.unshift({ t: who, l: 'a-raise' });
    const pair = k.length === 2 && R.indexOf(k[0]) <= 6;
    if (a === 'call' && pair && eff < L.call * 12 && ps !== 'BB') return A('fold', ['call'], who + shift + ` ${k} gewinnt meist nur mit einem Drilling, und der kommt nur in etwa jedem achten Fall. Zu gewinnen gibt es höchstens noch ${chips(eff)} Chips, das deckt die Fehlversuche nicht.`, { ...num, kind, lesson: 'a-stapel', hints, loss: { raise: 1.5 } });
    if (a === 'raise') return A('raise', ['call'], who + shift + chance + (mix ? ` ${k} eignet sich als gelegentlicher Bluff: Ihr Ass macht starke Gegnerhände seltener, und Sie können noch Flush oder Straße treffen.` : ` Damit liegen Sie vorn und sollten den Pot vergrößern.`), { ...num, to: raiseTo, kind, lesson, hints, loss: { fold: mix ? .3 : 2, call: .3 }, big: PCT[k] < .02 });
    if (a === 'call') return A('call', PCT[k] < .06 ? ['raise'] : [], who + shift + chance + (ps === 'BB' ? ` Im Big Blind haben Sie schon ${BB} bezahlt und zahlen nur noch ${L.call}. Dafür reichen ${pc(need)}.` : ' Das reicht zum Mitgehen. Erhöhen Sie, geben schwächere Hände auf und bessere bleiben.'), { ...num, kind, lesson, hints, loss: { fold: .6, raise: .7 } });
    const alt = defend(k, 'BTN', ps, 'late'), alt2 = ph === 'early' && alt !== 'fold' ? ` Gegen eine Erhöhung vom Button wäre ${k} spielbar.` : '';
    return A('fold', [], who + shift + chance + (e > need ? ` Rechnerisch klingt das nach genug, in der Praxis reicht es nicht: ${k} trifft oft nur die zweitbeste Hand und verliert dann einen großen Pot.` : ` Nötig wären ${pc(need)}.`) + alt2, { ...num, kind, lesson, hints, clear: PCT[k] > (ps === 'BB' ? .5 : .32), loss: { call: Math.min(2, .5 + L.call / BB * .2), raise: 1.5 } });
  }
  const why = `Es wurde mehrfach erhöht. Das zeigt große Stärke, Ihre Gewinnchance liegt bei etwa ${pc(e)}.`;
  if (RE4.has(k)) return A('raise', ['call'], why + ` ${k} gehört trotzdem zu den stärksten Händen überhaupt.`, { ...num, to: T.cur * 2.4, kind, lesson: 'a-raise', hints, loss: { fold: 3 } });
  return CALL4.has(k) ? A('call', ['fold'], why + ` ${k} kann mitgehen, liegt aber oft nur knapp gleichauf.`, { ...num, kind, lesson: 'a-raise', hints, loss: { raise: 2 } })
    : A('fold', [], why + ` ${k} liegt hier meist hinten.`, { ...num, kind, lesson: 'a-raise', hints, clear: PCT[k] > .2, loss: { call: 2, raise: 4 } });
}

// Was am Board und am Spielverlauf auffällt
function clues(T, i, opp) {
  const b = T.board, h = [], st = T.street, c = b[b.length - 1], before = b.slice(0, -1), cnt = [0, 0, 0, 0]; b.forEach(x => cnt[su(x)]++);
  if (st > 1) {
    if (cnt[su(c)] === 3) h.push({ t: `Die ${STREET[st]}-Karte bringt die dritte ${['Pik', 'Herz', 'Karo', 'Kreuz'][su(c)]}-Karte. Ein Flush ist jetzt möglich.`, l: 'a-plan' });
    else if (cnt[su(c)] >= 4) h.push({ t: 'Vier Karten einer Farbe liegen offen. Eine einzige passende Karte genügt für einen Flush.', l: 'a-lesen' });
    if (before.some(x => rk(x) === rk(c))) h.push({ t: `Die ${STREET[st]}-Karte verdoppelt einen Wert auf dem Board. Drilling und Full House werden möglich.`, l: 'a-plan' });
    else if (rk(c) > Math.max(...before.map(rk)) && rk(c) >= 9) h.push({ t: `${SG[rk(c)]} ist jetzt die höchste Karte auf dem Board. Wer sie hält, überholt bisherige Paare.`, l: 'a-plan' });
  } else { const x = texture(b); h.push(x === 2 ? { t: 'Das Board lässt viele Flush- und Straßenchancen zu.', l: 'a-board' } : x === 0 ? { t: 'Das Board ist trocken: kaum Flush- oder Straßenchancen.', l: 'a-board' } : null); }
  if (opp >= 0 && st > 1) {
    const prev = T.log.filter(e => e.i === opp && e.st === st - 1), pre = prev[prev.length - 1];
    if (pre?.a === 'check') h.push({ t: `${T.pl[opp].name} hat in der Runde davor nur geschoben. Das spricht eher gegen eine starke Hand.`, l: 'a-lesen' });
    if (pre?.a === 'raise') h.push({ t: `${T.pl[opp].name} hat in der Runde davor erhöht. Das spricht für Stärke.`, l: 'a-lesen' });
  }
  return h.filter(Boolean);
}

function advisePost(T, i, p, L, pot, A) {
  const js = T.pl.map((q, j) => j).filter(j => j !== i && !T.pl[j].folded), n = js.length, river = T.street === 3;
  const ws = js.map(j => cut(rangeOf(T, j), [...p.cards, ...T.board])), G = n === 1 ? equityG(p.cards, T.board, ws[0]) : null, e = G ? G.e : equityW(p.cards, T.board, ws.slice(0, 4), 1400), d = draws(p.cards, T.board);
  const opp = T.aggr >= 0 && T.aggr !== i ? T.aggr : js[0], oi = js.indexOf(opp), q = T.pl[opp], t = traits(q.ob), w = ws[Math.max(0, oi)];
  const mix = mixOf(w, T.board), now = ahead(p.cards, T.board, w), ip = js.every(j => inPos(T, i, j)), mine = evalHand([...p.cards, ...T.board]), mc = catOf(mine);
  const bd = evalHand(T.board), shared = mine === bd || (mc === catOf(bd) && mc < 4 && mc > 0);
  const eff = Math.min(p.stack, Math.max(...js.map(j => T.pl[j].stack + T.pl[j].bet))), spr = eff / Math.max(pot, 1);
  const hold = `${mc ? describe(mine) + (shared ? ' (liegt offen, gehört also allen)' : '') : 'noch kein Paar'}${d.outs ? `, dazu eine ${d.name} (${d.outs} Outs)` : ''}`;
  const hints = clues(T, i, opp), ty = typeText(q, t); if (ty) hints.push({ t: ty, l: 'a-typen' });
  if (n > 1) hints.push({ t: `${n} Gegner sind noch dabei. Mit jedem weiteren steigt die Wahrscheinlichkeit, dass jemand getroffen hat.`, l: 'a-mehrere' });
  if (spr < 2.5 && L.call < eff) hints.push({ t: `Im Pot liegen ${chips(pot)} Chips, gesetzt werden können höchstens noch ${chips(eff)}. Bei so kleinen Stapeln genügt eine gute Hand für alle Chips.`, l: 'a-stapel' });
  const base = { e, grp: G?.grp, n, now, mix, hold, hints, opp, spr, d: d.outs, kind: L.call ? 'kCall' : 'kBet', ip };
  const real = river ? 1 : ip ? .94 : .87, lossOf = (ev, best) => { const l = {}; for (const a in ev) l[a] = Math.max(0, (ev[best] - ev[a]) / BB); return l; };
  const me = `Sie halten: ${hold}. Gewinnchance gegen ${n === 1 ? 'die möglichen Hände von ' + q.name : n + ' Gegner'}: etwa ${pc(e)}.`;

  if (!L.call) {
    if (n > 1) {
      const th = n === 2 ? .5 : .42, tx = texture(T.board.slice(0, 3)), to = pot * (tx === 2 ? .7 : .55);
      if (e > th) return A('raise', e < th + .08 ? ['check'] : [], me + ` Das ist deutlich mehr als Ihr rechnerischer Anteil von ${pc(1 / (n + 1))}. Setzen Sie, damit schwächere Hände bezahlen.`, { ...base, to, lesson: 'a-mehrere', loss: { check: (e - th + .05) * pot / BB } });
      return A('check', e > th - .08 || d.outs >= 8 ? ['raise'] : [], me + ' Gegen mehrere Gegner ist das zu wenig für einen Einsatz: Alle müssten aufgeben, damit ein Bluff gelingt.', { ...base, lesson: 'a-mehrere', loss: { raise: Math.max(.5, (th - e) * pot * .5 / BB) } });
    }
    const evC = e * pot * real, tries = [.33, .66, 1].map(x => {
      const b = Math.min(x * pot, eff), r = respond(w, T.board, b / pot, t), c = equityW(p.cards, T.board, [r.stay], 500);
      return { x, b, f: r.f, c, ev: r.f * pot + (1 - r.f) * (c * (river ? 1 : .95) * (pot + 2 * b) - b) };
    }).sort((a, b) => b.ev - a.ev), B = tries[0], diff = (B.ev - evC) / pot, bluff = B.c < .4, to = spr < 1.1 && !bluff ? L.max : B.b;
    const ev = { check: evC, raise: B.ev }, why = ` Setzen Sie ${chips(r10(B.b))}, geben nach unserer Schätzung etwa ${pc(B.f)} seiner Hände auf. Gegen die übrigen gewinnen Sie noch ${pc(B.c)}.`.replace('unserer Schätzung', 'dieser Schätzung').replace('seiner Hände', 'der möglichen Hände');
    const info = { ...base, to, fe: B.f, eCall: B.c, size: B.x, lesson: river || T.street === 2 ? 'a-plan' : 'a-board' };
    if (diff > .1) {
      const okay = bluff || diff < .2 ? ['check'] : [];
      const more = bluff ? ` Das lohnt sich als ${d.outs && !river ? 'Semi-Bluff' : 'Bluff'}, weil genügend Hände aufgeben.${t.fold < .75 ? ' Vorsicht: Dieser Gegner gibt selten auf.' : ''}` : B.c < .5 ? ` Bei einem Call liegen Sie also etwas öfter hinten als vorn. Der Einsatz lohnt sich trotzdem, weil ${B.f >= .5 ? 'mehr als die Hälfte' : 'ein guter Teil'} der Hände sofort aufgibt.` : ' Schwächere Hände bezahlen also oft genug: Das ist ein Einsatz für den Wert.';
      return A('raise', okay, me + why + more, { ...info, lesson: bluff ? 'a-wert' : info.lesson, bluff, loss: bluff ? { check: Math.min(1, diff * pot / BB * .4) } : lossOf(ev, 'raise') });
    }
    if (diff > -.06) return A('check', ['raise'], me + why + ' Schieben und Setzen sind hier etwa gleich gut.', { ...info, close: true });
    return A('check', [], me + why + (e > .5 ? ' Es bezahlen fast nur bessere Hände. Schieben hält den Pot klein.' : ' Das ist zu wenig für einen Bluff und zu schwach für den Wert.'), { ...info, loss: lossOf(ev, 'check') });
  }

  const need = L.call / (pot + L.call), allin = L.call >= p.stack || js.every(j => T.pl[j].allin) || q.allin, R0 = allin || river ? 1 : d.outs >= 8 ? 1.02 : ip ? .94 : .88;
  const evCall = e * R0 * (pot + L.call) - L.call, ev = { fold: 0, call: evCall }, frac = L.call / Math.max(1, pot - L.call);
  hints.unshift({ t: frac > .9 ? `Der Einsatz ist groß: ${chips(L.call)} in einen Pot von ${chips(pot - L.call)}. Dahinter stehen meist sehr starke Hände oder Bluffs, selten etwas dazwischen.` : frac < .4 ? `Der Einsatz ist klein: ${chips(L.call)} in einen Pot von ${chips(pot - L.call)}. Der Preis zum Mitgehen ist günstig.` : `Der Einsatz beträgt ${pc(frac)} des Pots.`, l: 'a-hoehe' });
  let rz = null;
  if (L.raise && n === 1) {
    const to = Math.min(L.max, Math.max(L.min, r10(Math.max(T.cur * 2.8, T.cur + pot * .55)))), add = to - p.bet, x = to - q.bet, r = respond(w, T.board, x / pot, t, true), c = equityW(p.cards, T.board, [r.stay], 500);
    rz = { to: spr < 1.6 ? L.max : to, f: r.f, c }; ev.raise = r.f * pot + (1 - r.f) * (c * (pot + add + x) - add);
  } else if (L.raise) { ev.raise = e > .66 ? evCall + (e - .6) * pot : evCall - pot * .3; rz = { to: Math.max(T.cur * 3, T.cur + pot * .6), f: 0, c: e }; }
  const order = Object.keys(ev).sort((a, b) => ev[b] - ev[a]); let best = order[0]; const tol = Math.max(BB * .8, .05 * (pot + L.call));
  if (best === 'raise' && rz.c < .45 && !(d.outs >= 8)) best = ev.call > 0 ? 'call' : 'fold'; // reine Bluff-Erhöhungen nie als erste Wahl
  const ok = Object.keys(ev).filter(a => a !== best && ev[best] - ev[a] < tol), diffC = Math.round(evCall);
  const price = ` Sie zahlen ${chips(L.call)} für einen Pot von dann ${chips(pot + L.call)} und brauchen mindestens ${pc(need)}.`;
  const what = ` ${q.name} zeigt hier: ${mixText(mix)}.`;
  const end = best === 'raise' ? (rz.c >= .5 ? ` Erhöhen bringt mehr Geld in den Pot, solange Sie vorn liegen${rz.f > .25 ? `, und etwa ${pc(rz.f)} der Hände geben sofort auf` : ''}.` : ` Erhöhen lohnt sich vor allem, weil etwa ${pc(rz.f)} der Hände sofort aufgeben. Bei einem Call gewinnen Sie noch ${pc(rz.c)}.`) : best === 'call' ? ` Mitgehen bringt im Durchschnitt etwa ${chips(Math.max(0, diffC))} Chips.` : diffC < 0 ? ` Mitgehen kostet im Durchschnitt etwa ${chips(-diffC)} Chips.` : ' Mitgehen bringt im Durchschnitt nichts, weil noch weitere Einsätze folgen können.';
  return A(best, ok, me + price + what + end + (ok.length && best !== 'raise' ? ' Das ist knapp.' : ''), { ...base, need, to: rz?.to, close: ok.length > 0, clear: best === 'fold' && e < need - .14, loss: lossOf(ev, best), lesson: n > 1 ? 'a-mehrere' : river ? 'a-lesen' : d.outs >= 4 && mc < 2 ? 'a-chance' : 'a-lesen' });
}
function mixText(m) {
  return [['stark', 'starke Hände (höchstes Paar oder besser)'], ['mittel', 'kleinere Paare'], ['draw', 'Flush- oder Straßenchancen'], ['nichts', 'nichts Getroffenes']].filter(([k]) => m[k] >= .05).sort((a, b) => m[b[0]] - m[a[0]]).map(([k, n]) => `${pc(m[k])} ${n}`).join(', ');
}

// ---------- Entscheidung festhalten ----------
// Zählt für das Review? Klare Folds und das kostenlose Schieben im Big Blind zählen nicht.
const isReal = (x, a) => !(a === x.best && ((a === 'fold' && x.clear) || (a === 'check' && x.free)));
function sizeNote(T, x, a, to, L) {
  if (a !== 'raise' || to >= L.max) return a === 'raise' && x.best === 'raise' && x.to < L.max * .6 && L.max > x.pot * 1.8 ? 'Alles einzusetzen ist hier übertrieben: Schwächere Hände geben auf, bessere bezahlen.' : '';
  const by = to - T.cur, base = x.pot + L.call;
  if (!T.street) return !T.raises && to > BB * 5 + T.pl.filter(q => q.line === 'call').length * BB ? 'Die Erhöhung ist größer als nötig. Drei Big Blinds plus einen je Mitgeher reichen: Sie riskieren sonst mehr, ohne dass deutlich mehr Hände aufgeben.' : '';
  if (by < base * .22) return 'Der Einsatz ist sehr klein. Er gibt fast jeder Hand einen günstigen Preis zum Mitgehen.';
  if (by > base * 1.35) return 'Der Einsatz ist größer als der Pot. So bezahlen meist nur bessere Hände.';
  return '';
}
function decide(T, a, to) {
  const L = legal(T, 0), x = advise(T, 0), size = sizeNote(T, x, a, to, L), good = a === x.best || x.ok.includes(a);
  const loss = good ? 0 : Math.max(.3, x.loss[a] ?? .8), real = isReal(x, a);
  const passive = x.best === 'raise' && (a === 'check' || a === 'call') || a === 'fold' && x.best !== 'fold';
  // Schwierig und richtig: knapper Preis, gute Hand weggelegt oder dünner Einsatz
  const hard = good && (x.close || a === 'fold' && !x.clear || T.street > 1 && a === 'call' && x.e < .55 || x.bluff && a === 'raise');
  const f = z => z === undefined ? z : Math.round(z * 1000) / 1000;
  return { k: T.log.length, st: T.street, a, to: a === 'raise' ? to : 0, best: x.best, bto: x.to || 0, ok: x.ok, why: x.why, hints: x.hints, size, good, loss: f(loss), real, passive, hard, kind: x.kind, lesson: x.lesson,
    e: f(x.e), need: f(x.need), n: x.n, now: f(x.now), mix: x.mix && Object.fromEntries(Object.entries(x.mix).map(([k, v]) => [k, f(v)])), hold: x.hold, opp: x.opp ?? T.aggr, pot: x.pot, call: x.call, spr: f(x.spr), big: x.big,
    grp: x.grp?.map(([id, s, q, ex]) => [id, f(s), f(q), ex]), fe: f(x.fe), eCall: f(x.eCall), outs: x.d || 0 };
}
const actName = (d, a = d.a, to = d.to) => ({ fold: 'Fold', check: 'Check', call: 'Call ' + chips(d.call), raise: (d.call || !d.st ? 'Raise auf ' : 'Bet ') + chips(to) })[a];

// ---------- Handprotokoll ----------
function record(T, dec) {
  return { no: T.hand, btn: T.btn, names: T.pl.map(p => p.name), start: T.pl.map(p => p.start), cards: T.pl.map(p => p.cards), board: T.board, log: T.log, show: T.show, dec,
    folded: T.pl.map(p => p.folded ? 1 : 0), ob: T.pl.map(p => p.ob ? { ...p.ob } : null), res: { win: T.res.win, back: T.res.back, net: T.res.net, pots: T.res.pots, hand: T.res.hand } };
}
// Spielstand nach k Schritten, für das Nachspielen
function stateAt(H, k) {
  const s = { stack: H.start.slice(), bet: Array(6).fill(0), folded: Array(6).fill(false), last: Array(6).fill(''), pot: 0, st: 0, cur: 0, turn: -1 };
  for (let j = 0; j < k; j++) {
    const e = H.log[j];
    if (e.st !== s.st) { s.st = e.st; s.bet.fill(0); s.cur = 0; s.last = s.last.map((x, i) => s.folded[i] ? x : ''); }
    s.stack[e.i] -= e.add; s.bet[e.i] = e.to; s.pot += e.add; s.cur = Math.max(s.cur, e.to);
    if (e.a === 'fold') s.folded[e.i] = true;
    s.last[e.i] = stepText(e);
  }
  if (k < H.log.length) { const e = H.log[k]; if (e.st !== s.st) { s.st = e.st; s.bet.fill(0); s.last = s.last.map((x, i) => s.folded[i] ? x : ''); } s.turn = e.i; } else if (H.board.length === 5 && H.show) s.st = 3;
  s.board = H.board.slice(0, s.st ? s.st + 2 : 0); return s;
}
const stepText = e => ({ sb: 'Small Blind', bb: 'Big Blind', fold: 'Fold', check: 'Check', call: (e.all ? 'All-in, Call ' : 'Call ') + chips(e.add), bet: (e.all ? 'All-in ' : 'Bet ') + chips(e.to), raise: (e.all ? 'All-in ' : 'Raise auf ') + chips(e.to) })[e.a];
const cardText = c => rn(rk(c)) + SU[su(c)];
function handText(H, decisions = true) {
  const pos = i => POS[(i - H.btn + 6) % 6], L = [`Hand ${H.no}, Blinds ${SB}/${BB}. Meine Position: ${pos(0)}. Meine Karten: ${H.cards[0].map(cardText).join(' ')}`,
    'Stapel: ' + H.names.map((n, i) => `${i ? n : 'Ich'} (${pos(i)}) ${H.start[i]}`).join(', ')];
  let st = -1;
  H.log.forEach((e, k) => {
    if (e.st !== st) { st = e.st; L.push(`${STREET[st]}${st ? ' [' + H.board.slice(0, st + 2).map(cardText).join(' ') + ']' : ''}:`); }
    L.push(`  ${e.i ? H.names[e.i] : 'Ich'}: ${stepText(e)}`);
    const d = decisions && H.dec.find(x => x.k === k); if (d) L.push(`    (Bewertung der App: ${d.good ? 'in Ordnung' : 'besser ' + actName(d, d.best, d.bto)}${d.e !== undefined ? `, Gewinnchance ${pc(d.e)}` : ''}${d.need ? `, nötig ${pc(d.need)}` : ''}${d.thought ? `; mein Gedanke: ${d.thought}` : ''})`);
  });
  if (H.show) L.push('Showdown: ' + H.names.map((n, i) => H.folded[i] ? '' : `${i ? n : 'Ich'} ${H.cards[i].map(cardText).join(' ')} (${H.res.hand[i]})`).filter(Boolean).join('; ') + `; Board ${H.board.map(cardText).join(' ')}`);
  L.push('Ergebnis: ' + H.names.map((n, i) => H.res.net[i] ? `${i ? n : 'Ich'} ${H.res.net[i] > 0 ? '+' : ''}${H.res.net[i]}` : '').filter(Boolean).join(', '));
  return L.join('\n');
}

// ---------- Review: drei bis fünf Schlüsselhände ----------
const REVIEW_AT = 25;
const VERD = { fehler: 'Fehler', chance: 'Verpasste Chance', gut: 'Gut gespielt', pech: 'Nur Pech', normal: 'Solide gespielt' };
function judge(H) {
  const real = H.dec.filter(d => d.real); if (!real.length) return null;
  const bad = real.filter(d => !d.good).sort((a, b) => b.loss - a.loss)[0], net = H.res.net[0];
  if (bad) return { v: bad.passive ? 'chance' : 'fehler', d: bad, w: bad.loss + .2 };
  const last = real[real.length - 1], hard = real.filter(d => d.hard).sort((a, b) => b.pot - a.pot)[0];
  if (H.show && !H.folded[0] && net < -BB * 8) { const key = real.filter(d => d.e !== undefined).sort((a, b) => b.pot - a.pot)[0] || last; return { v: 'pech', d: key, w: -net / BB / 10 }; }
  if (hard) return { v: 'gut', d: hard, w: hard.pot / BB / 10 + (hard.a === 'fold' ? .5 : 0) };
  return { v: 'normal', d: real.reduce((a, b) => b.pot > a.pot ? b : a), w: real.reduce((s, d) => Math.max(s, d.pot), 0) / BB / 30 };
}
function pickKey(hands) {
  const all = hands.map((H, h) => ({ h, ...judge(H) })).filter(x => x.v).sort((a, b) => b.w - a.w), of = v => all.filter(x => x.v === v), out = [];
  const take = (l, n) => l.slice(0, n).forEach(x => { if (out.length < 5 && !out.includes(x)) out.push(x); });
  take(of('fehler'), 2); take(of('chance'), 1); take(of('gut'), 1); take(of('pech'), 1);
  if (out.length < 5) take(of('chance').slice(1), 1);
  for (const x of [...of('fehler'), ...of('gut'), ...of('normal'), ...of('chance'), ...of('pech')]) { if (out.length >= 3) break; if (!out.includes(x)) out.push(x); }
  return out.sort((a, b) => a.h - b.h).map(({ h, v, d }) => ({ h, v, k: d.k }));
}
const KIND = { kOpen: 'Eröffnen', kDef: 'Reaktion auf Erhöhungen', kBet: 'Selbst setzen', kCall: 'Reaktion auf Einsätze' };
function summary(hands) {
  const kinds = {}, less = {}; let real = 0, good = 0;
  for (const H of hands) for (const d of H.dec) if (d.real) { real++; good += d.good ? 1 : 0; const k = kinds[d.kind] ||= [0, 0, 0]; k[1]++; if (d.good) k[0]++; else { k[2] += d.loss; less[d.lesson] = (less[d.lesson] || 0) + d.loss; } }
  const weak = Object.entries(less).sort((a, b) => b[1] - a[1])[0];
  return { real, good, kinds, lesson: weak ? weak[0] : null, hands: hands.length, net: hands.reduce((s, H) => s + H.res.net[0], 0) };
}
