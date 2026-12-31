// Spieltisch: Darstellung, Bedienung, Animation. Während des Spiels gibt es keine Bewertung und keine Tipps.
const COIN = [[1000, 'c5'], [500, 'c4'], [100, 'c3'], [20, 'c2'], [10, 'c1']];
function chipStack(n, max = 6) { const o = []; for (const [v, c] of COIN) while (n >= v && o.length < max) { o.push(c); n -= v; } if (!o.length && n) o.push('c1'); return `<span class="ch">${o.reverse().map(c => `<i class="${c}"></i>`).join('')}</span>`; }
let T = null, dec = [], to = 0, bt = 0, busy = false, live = false;
const still = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const pace = () => (T.pl[0].folded ? 260 : 720) * (S.set.fast ? .45 : 1);
const SEAT = { w: [[50, 86], [13, 66], [17, 23], [50, 12], [83, 23], [87, 66]], h: [[50, 88], [15, 66], [15, 30], [50, 9], [85, 30], [85, 66]], p: [[50, 87], [15, 67], [15, 27], [50, 13.5], [85, 27], [85, 67]] };
// Schmale Tische (iPhone, Review): feste Plätze für Einsätze und Button, damit sich nichts überdeckt
const BET_P = [[50, 70], [36, 65], [38, 29], [28.5, 18.5], [62, 29], [64, 65]], BTN_P = [[72, 78], [33, 58], [31, 18], [67, 18], [69, 18], [67, 58]];
const shape = () => { const b = $('tb').getBoundingClientRect(); return b.width < 640 ? 'p' : b.width > b.height * 1.15 ? 'w' : 'h'; };

function seatHTML(p, i, o) { // o: pos, stack, bet, last, turn, folded, cards, win, info, btn, tag
  return `<div class="se${i ? '' : ' me'}${o.turn ? ' turn' : ''}${o.folded ? ' out' : ''}${o.win ? ' win' : ''}" data-s="${i}" ${i && o.tap ? 'role="button" tabindex="0"' : ''}><span class="cs">${o.cards}</span><div class="bx"><b>${p}</b><em>${o.pos}</em><strong>${chips(o.stack)}</strong>${o.info ? `<small>${o.info}</small>` : ''}</div><span class="la">${o.last}</span></div>`;
}
function tableHTML(names, o, board, pot, title, xy) { // pot: gesamter Pot, die Chips davor liegen noch bei den Spielern
  const inMid = pot - o.reduce((s, x) => s + (x.bet || 0), 0);
  const mid = xy !== SEAT.w ? [50, 46] : [50, 44], nar = xy === SEAT.p;
  return `<div class="felt"></div>` + names.map((n, i) => { const [x, y] = xy[i], q = o[i], f = i ? (xy === SEAT.h ? .4 : .42) : .44; return `<div class="po" style="left:${x}%;top:${y}%">${seatHTML(n, i, q)}</div>${q.bet ? `<div class="be" data-b="${i}" style="left:${nar ? BET_P[i][0] : x + (mid[0] - x) * f}%;top:${nar ? BET_P[i][1] : y + (mid[1] - y) * f}%">${chipStack(q.bet, nar ? 3 : 5)}<b>${chips(q.bet)}</b></div>` : ''}${q.btn ? `<span class="db" style="left:${nar ? BTN_P[i][0] : x + (mid[0] - x) * .2 + (i ? (x < 50 ? 3.5 : x > 50 ? -3.5 : 9) : 11)}%;top:${nar ? BTN_P[i][1] : y + (mid[1] - y) * .2 + (i === 3 ? 3 : 0)}%" title="Button">D</span>` : ''}`; }).join('')
    + `<div class="mid" style="top:${mid[1]}%"><span class="ti">${title}</span><div class="cs">${[0, 1, 2, 3, 4].map(k => C(board[k], 'bd')).join('')}</div><div class="pot" id="pot">${inMid > 0 ? chipStack(inMid, 5) : ''}<b>Pot ${chips(pot)}</b></div></div>`;
}

function openTable() {
  if (!live) { live = true; if (Q.T && !T) T = Q.T; if (!T || !T.pl?.length) T = newTable(S.set); if (T.over || !T.deck) return ready(); }
  draw(); if (!T.over && T.turn > 0 && !busy) step();
}
function ready() { const n = Q.hands.reduce((s, H) => s + H.dec.filter(d => d.real).length, 0); if (n >= REVIEW_AT && T.over && T.res && T.log) draw(); else deal(); }
function deal() { clearTimeout(bt); newHand(T); dec = []; S.hands++; save(); draw('deal'); bt = setTimeout(step, still() ? 50 : 650); }
function step() {
  clearTimeout(bt); if (T.over || document.body.className !== 'at-tisch') return;
  if (T.turn > 0) bt = setTimeout(() => { doAct(() => botAct(T, T.turn)); }, pace());
}
// Führt eine Aktion aus und zeigt sie an. Am Ende einer Einsatzrunde bleiben die Einsätze kurz liegen,
// wandern dann in den Pot, und bei einem All-in werden die restlichen Karten einzeln aufgedeckt.
function doAct(f) {
  const k = T.log.length, st = T.street, bets = T.pl.map(p => p.bet); f(); const e = T.log[k];
  if (T.street === st && !T.over) { draw(); return step(); }
  if (e?.add) bets[e.i] = e.to;
  if (T.over) settleHand();
  const r = T.over ? T.res : null, stacks = T.pl.map((p, i) => p.stack - (r ? r.win[i] + r.back[i] : 0)), last = T.pl.map((p, i) => i === e?.i ? stepText(e) : p.folded ? 'Fold' : p.allin ? 'All-in' : '');
  const upTo = s => T.board.slice(0, s ? s + 2 : 0), V = { over: false, street: st, board: upTo(st), turn: -1, bets, stacks, last, open: false }, quick = still() || S.set.fast; busy = true;
  draw('', V);
  const finish = () => { busy = false; draw('street'); step(); };
  bt = setTimeout(() => sweep(() => {
    if (!r || !T.show || st === 3) return finish();
    let s = st; const next = () => { if (s === 3) return finish(); s++; draw('street', { ...V, street: s, board: upTo(s), bets: Array(6).fill(0), open: true }); bt = setTimeout(next, quick ? 450 : 1100); };
    draw('', { ...V, bets: Array(6).fill(0), open: true }); bt = setTimeout(next, quick ? 300 : 800);
  }), quick ? 180 : 480);
}
function sweep(done) {
  const pot = $('pot')?.getBoundingClientRect(), b = [...document.querySelectorAll('#tb .be')]; if (still() || !pot || !b.length) return done();
  b.forEach(x => { const r = x.getBoundingClientRect(); x.animate([{ transform: 'translate(-50%,-50%)' }, { transform: `translate(calc(-50% + ${pot.x + pot.width / 2 - r.x - r.width / 2}px),calc(-50% + ${pot.y - r.y}px)) scale(.7)`, opacity: .3 }], { duration: S.set.fast ? 160 : 320, easing: 'ease-in', fill: 'forwards' }); }); setTimeout(done, S.set.fast ? 160 : 320);
}
function settleHand() {
  observe(T); S.net += T.res.net[0]; const real = dec.filter(d => d.real); real.forEach(d => mark(d.kind, d.good)); S.real += real.length; T.checked = Audit.same(T);
  if (real.length) Q.hands.push(record(T, dec)); Q.T = T; save(); saveSession(); badge();
}
function skip() { clearTimeout(bt); while (!T.over) botAct(T, T.turn); settleHand(); draw('street'); }

const infoOf = (p, i) => { if (!i) return ''; if (!S.set.hidden) return BOTS[p.bot].style.split(',')[0]; if (p.typed) return TYPES[BOTS[p.bot].type]; return p.ob.n < 5 ? '' : `spielt ${pc(p.ob.v / p.ob.n)}, erhöht ${pc(p.ob.r / p.ob.n)}`; };
function draw(mode = '', view) {
  const xy = SEAT[shape()], X = { over: T.over, street: T.street, board: T.board, turn: T.turn, bets: T.pl.map(p => T.over ? 0 : p.bet), stacks: T.pl.map(p => p.stack), last: T.pl.map(p => p.last), open: T.over && T.show, ...view }, R0 = X.over ? T.res : null;
  const o = T.pl.map((p, i) => {
    const open = !i || X.open && !p.folded, got = R0 && R0.win[i], back = R0 && R0.back[i], up = T.refills.find(x => x.i === i);
    return { pos: posOf(T, i), stack: X.stacks[i], bet: X.bets[i], turn: X.turn === i, folded: p.folded, btn: T.btn === i, tap: true, win: got, info: infoOf(p, i),
      cards: p.folded && i ? '' : cards(open ? hi(p.cards) : [-1, -1], i ? 'sm' : ''), last: got ? `erhält ${chips(got)}` : back ? `zurück ${chips(back)}` : up && !X.street && !p.acted ? `aufgefüllt: ${chips(up.to)}` : X.last[i].replace(/\d{4,}/, m => chips(+m)) };
  });
  const tb = $('tb'), had = tb.querySelectorAll('.bd:not(.none)').length; tb.innerHTML = tableHTML(T.pl.map(p => p.name), o, X.board, potOf(T), X.over ? 'Ende der Hand' : STREET[X.street], xy);
  tb.querySelectorAll('.se[role]').forEach(x => { x.onclick = () => who(+x.dataset.s); x.onkeydown = e => { if (e.key === 'Enter') x.onclick(); }; });
  if (!still()) {
    if (mode === 'deal') { const c = tb.querySelector('.mid').getBoundingClientRect(); [...tb.querySelectorAll('.se .c')].forEach((x, n) => { const r = x.getBoundingClientRect(); x.animate([{ transform: `translate(${c.x + c.width / 2 - r.x}px,${c.y + c.height / 2 - r.y}px) rotate(-25deg) scale(.6)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: n * 35, fill: 'backwards', easing: 'ease-out' }); }); }
    if (mode === 'street') { [...tb.querySelectorAll('.bd:not(.none)')].slice(had).forEach((x, n) => x.animate([{ transform: 'rotateY(90deg) translateY(-14px)' }, { transform: 'none' }], { duration: 240, delay: n * 110, fill: 'backwards', easing: 'ease-out' })); }
  }
  controls();
}

function controls() {
  const c = $('ctl'), n = badge(); $('t-info').innerHTML = `<span>Hand ${chips(S.hands || 1)}</span><span>Blinds ${SB}/${BB}</span><span>Review: ${Math.min(n, 99)} von ${REVIEW_AT} Entscheidungen</span>`;
  if (T.over && !busy) {
    const r = T.res, rev = n >= REVIEW_AT, name = i => i ? T.pl[i].name : 'Sie', net = r.net[0];
    const lines = r.pots.map(p => `<p><b>${p.name} (${chips(p.amount)}):</b> ${p.w.map((i, k) => `${name(i)}${p.w.length > 1 ? ` ${chips(p.get[k])}` : ''}`).join(' und ')}${T.show && p.el.length > 1 ? `${p.w.length > 1 ? ', geteilt' : ''}. ${r.hand[p.w[0]]}` : T.show ? ', allein berechtigt' : ', alle anderen haben aufgegeben'}.</p>`).join('') + r.back.map((x, i) => x ? `<p class="bk"><b>Zurück (${chips(x)}):</b> ${name(i)}. Diesen Teil hat niemand bezahlt.</p>` : '').join('');
    c.innerHTML = `<div class="end"><div class="rs"><p class="net">${net > 0 ? `Ihr Ergebnis: +${chips(net)}` : net < 0 ? `Ihr Ergebnis: ${chips(net)}` : 'Ihr Ergebnis: 0'}</p>${lines}</div><div class="row">${rev ? '<a class="btn pri" href="#review">Review starten</a><button id="nx">Weiterspielen</button>' : '<button class="pri" id="nx">Nächste Hand</button>'}<button class="gh" id="ab">Abrechnung</button></div></div>`;
    $('nx').onclick = deal; $('ab').onclick = () => bill(T.res, T); return;
  }
  if (T.turn !== 0 || busy) { const up = T.refills.filter(x => !T.street); c.innerHTML = `<div class="row wait">${T.pl[0].folded ? '<button class="gh" id="sk">Hand ohne mich beenden</button>' : `<span>${T.turn > 0 ? T.pl[T.turn].name + ' ist am Zug.' : ''}${up.length ? ' ' + up.map(x => `${x.i ? T.pl[x.i].name + ' füllt' : 'Sie füllen'} den Stapel auf: ${chips(x.from)} auf ${chips(x.to)}.`).join(' ') : ''}</span>`}</div>`; if ($('sk') && !busy) $('sk').onclick = skip; return; }
  const L0 = legal(T, 0), pot = potOf(T) + L0.call, v = T.cur ? 'Raise auf' : 'Bet', lim = T.pl.filter(q => q.line === 'call').length;
  const pr = (T.street ? [['⅓', T.cur + pot / 3], ['½', T.cur + pot * .5], ['⅔', T.cur + pot * 2 / 3], ['Pot', T.cur + pot]] : T.raises ? [['3-fach', T.cur * 3], ['4-fach', T.cur * 4]] : [['60', 60 + lim * 20], ['80', 80 + lim * 20], ['100', 100 + lim * 20]].map(([, x]) => [String(x), x])).filter(([, x]) => x >= L0.min && x < L0.max).concat([['All-in', L0.max]]);
  to = Math.max(L0.min, Math.min(L0.max, T.street ? r10(T.cur + pot * .5) : T.raises ? T.cur * 3 : BB * (3 + lim)));
  c.innerHTML = `<p class="ask">${L0.call ? `Mitgehen kostet <b>${chips(L0.call)}</b>` : 'Schieben ist kostenlos'}. Pot <b>${chips(potOf(T))}</b>, Ihr Stapel <b>${chips(T.pl[0].stack)}</b>.</p><div class="acts">${L0.call ? '<button id="a-f">Fold</button>' : ''}<button id="a-c">${L0.call ? (L0.call >= T.pl[0].stack ? 'All-in ' : 'Call ') + chips(L0.call) : 'Check'}</button>${L0.raise ? '<button id="a-r" class="pri"></button>' : ''}</div>${L0.raise ? `<div class="sz">${pr.map(([n, x]) => `<button data-x="${x}">${n}</button>`).join('')}<span class="rg"><button data-d="-1" aria-label="weniger">−</button><input type="range" id="rg" aria-label="Einsatzhöhe" min="${L0.min}" max="${L0.max}" step="1"><button data-d="1" aria-label="mehr">+</button></span></div>` : ''}`;
  if (L0.raise) {
    const set = x => { x = x >= L0.max - 5 ? L0.max : r10(x); to = Math.max(L0.min, Math.min(L0.max, x)); $('a-r').textContent = to === L0.max ? `All-in ${chips(to)}` : `${v} ${chips(to)}`; $('rg').value = to; }; set(to);
    $('rg').oninput = e => set(+e.target.value); c.querySelectorAll('[data-x]').forEach(b => b.onclick = () => set(+b.dataset.x)); c.querySelectorAll('[data-d]').forEach(b => b.onclick = () => set(to + b.dataset.d * 10)); $('a-r').onclick = () => me('raise');
  }
  if (L0.call) $('a-f').onclick = () => me('fold'); $('a-c').onclick = () => me(L0.call ? 'call' : 'check');
}
function me(a) { if (T.over || T.turn !== 0 || busy) return; dec.push(decide(T, a, to)); doAct(() => act(T, 0, a, to)); }
addEventListener('keydown', e => { if (document.body.className !== 'at-tisch' || sheet.open || e.metaKey || e.ctrlKey || e.altKey) return; const b = { f: 'a-f', c: 'a-c', r: 'a-r', n: 'nx' }[e.key.toLowerCase()]; if (b && $(b)) { e.preventDefault(); $(b).click(); } });

// Abrechnung im Einzelnen: wer hat gezahlt, wer bekommt was, warum
function bill(r, X) {
  const nm = X.pl ? X.pl.map(p => p.name) : X.names, paid = r.paid || nm.map((_, i) => r.win[i] + r.back[i] - r.net[i]), fold = i => X.pl ? X.pl[i].folded : X.folded[i], N = i => i ? nm[i] : 'Sie';
  openSheet('Abrechnung', `<div class="scroll"><table><thead><tr><th>Spieler</th><th>eingezahlt</th><th>zurück</th><th>gewonnen</th><th>Ergebnis</th></tr></thead><tbody>${nm.map((_, i) => paid[i] ? `<tr><th>${N(i)}</th><td>${chips(paid[i])}</td><td>${r.back[i] ? chips(r.back[i]) : ''}</td><td>${r.win[i] ? chips(r.win[i]) : ''}</td><td><b>${r.net[i] > 0 ? '+' : ''}${chips(r.net[i])}</b></td></tr>` : '').join('')}</tbody></table></div>
    ${r.pots.map(p => `<h3>${p.name}: ${chips(p.amount)}</h3><p>${p.el.length > 1 ? `Um diesen Pot spielen ${p.el.map(N).join(', ')}, weil sie den nötigen Betrag eingesetzt haben.` : `Hier ist nur ${N(p.el[0])} berechtigt.`}</p>${X.show ? `<ul>${p.el.map(i => `<li>${p.w.includes(i) ? '<b>' : ''}${N(i)}: ${r.hand[i]}${p.w.includes(i) ? ` erhält ${chips(p.get[p.w.indexOf(i)])}</b>` : ''}</li>`).join('')}</ul>` : ''}${p.w.length > 1 ? `<p>Gleichwertige Hände teilen.${p.amount % p.w.length ? ' Der nicht teilbare Rest geht an den ersten Gewinner links vom Button.' : ''}</p>` : ''}`).join('')}
    ${r.back.some(x => x) ? '<h3>Zurück</h3><p>Setzt jemand mehr, als ein anderer bezahlen kann oder will, erhält er den Überschuss zurück. Das ist kein Gewinn.</p>' : ''}
    ${X.pl ? `<p class="mini">${X.checked ? 'Eine zweite, unabhängige Berechnung kommt zum selben Ergebnis.' : 'Achtung: Die zweite Berechnung weicht ab. Bitte kopieren Sie den Handverlauf unten.'}</p>` : ''}<h3>Verlauf</h3><pre>${esc(handText(X.pl ? record(X, []) : X, false))}</pre><button id="bl-c">Handverlauf kopieren</button>`, b => copyBtn(b.querySelector('#bl-c'), () => handText(X.pl ? record(X, []) : X, false)));
}
function copyBtn(b, text) { const n = b.textContent; b.onclick = async () => { const t = text(); try { await navigator.clipboard.writeText(t); b.textContent = 'Kopiert'; } catch { const a = document.createElement('textarea'); a.value = t; a.rows = 8; b.after(a); a.select(); b.textContent = 'Bitte von Hand kopieren'; } setTimeout(() => b.isConnected && (b.textContent = n), 2500); }; }

// Gegner ansehen und einordnen
function who(i) {
  const p = T.pl[i], o = p.ob, t = BOTS[p.bot].type, f = (a, b) => b ? pc(a / b) : 'noch offen';
  let h = `<p>${o.n} Hände beobachtet, Stapel ${chips(p.stack)}.</p><div class="stats">${[['spielt', f(o.v, o.n)], ['erhöht vor dem Flop', f(o.r, o.n)], ['gibt ab dem Flop auf', f(o.ff, o.fb)], ['setzt statt mitzugehen', f(o.ag, o.ag + o.ca)]].map(([a, b]) => `<div><b>${b}</b><span>${a}</span></div>`).join('')}</div>`;
  if (!S.set.hidden || p.typed) h += `<h3>${TYPES[t][0].toUpperCase() + TYPES[t].slice(1)}</h3><p>${COUNTER[t]}</p>`;
  else if (o.n < 30) h += '<p>Ab 30 Händen können Sie diesen Gegner einordnen. Vorher sind die Zahlen zu zufällig.</p>';
  else h += `<h3>Welcher Typ ist das?</h3><p>Unter etwa 27 % sind wenige Hände. Aggressiv ist, wer mindestens die Hälfte davon erhöht.</p><div class="ans">${TYPES.map((x, j) => `<button data-j="${j}">${x}</button>`).join('')}</div>`;
  openSheet(p.name, h, b => b.querySelectorAll('[data-j]').forEach(x => x.onclick = () => { const ok = +x.dataset.j === t; p.typed = 1; score('opp', ok); openSheet(p.name, `<h3>${ok ? 'Richtig eingeordnet' : 'Nicht ganz'}</h3><p><b>${TYPES[t][0].toUpperCase() + TYPES[t].slice(1)}.</b> ${COUNTER[t]}</p>`); draw(); }));
}
function settings() {
  const s = S.set, sw = (id, n, d, on) => `<label class="sw"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><span><b>${n}</b><small>${d}</small></span></label>`;
  openSheet('Tisch einstellen', sw('o-h', 'Stil der Gegner verdeckt', 'Sie erkennen den Typ aus den beobachteten Zahlen.', s.hidden) + sw('o-m', 'Unterschiedliche Stapel', 'Gegner starten mit 800 bis 4.000 Chips statt alle mit 2.000.', s.mixed) + sw('o-f', 'Schnelles Tempo', 'Kürzere Pausen zwischen den Aktionen.', s.fast)
    + `<p><b>Ihr Startstapel</b></p>${seg('Startstapel', [['1000', '1.000'], ['2000', '2.000'], ['4000', '4.000']], String(s.hero))}<p>Stil, Stapel und Startstapel gelten für einen neuen Tisch. Beobachtungen über die Gegner beginnen dort von vorn.</p><button class="pri" id="o-n">Neuen Tisch beginnen</button>`, b => {
    const rd = () => { s.hidden = $('o-h').checked; s.mixed = $('o-m').checked; s.fast = $('o-f').checked; save(); }; b.querySelectorAll('input').forEach(x => x.onchange = rd);
    onSeg(b, v => { s.hero = +v; save(); b.querySelectorAll('.seg button').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === v)); }); $('o-n').onclick = () => { rd(); sheet.close(); busy = false; T = newTable(s); deal(); };
  });
}
$('b-set').onclick = settings;
new ResizeObserver(() => { if (T?.pl && document.body.className === 'at-tisch' && !busy && T.log) { const s = shape(); if (s !== draw.s) { draw.s = s; draw(); } } }).observe($('tb'));
