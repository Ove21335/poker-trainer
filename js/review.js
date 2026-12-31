// Review nach 25 echten Entscheidungen: Schlüsselhände nachspielen, erst der eigene Gedanke, dann die Auflösung.
const THINK = {
  raise: ['Ich lag vermutlich vorn und wollte mehr Geld im Pot.', 'Ich wollte, dass er aufgibt.', 'Draws sollten bezahlen.', 'Aus dem Bauch heraus.'],
  call: ['Ich lag vermutlich vorn.', 'Der Preis stimmte für meine Chance.', 'Ich habe einen Bluff vermutet.', 'Ich wollte sehen, was er hat.'],
  check: ['Ich war zu schwach zum Setzen.', 'Ich wollte den Pot klein halten.', 'Er sollte für mich setzen.', 'Ich war unsicher.'],
  fold: ['Ich lag vermutlich hinten.', 'Der Preis war zu hoch.', 'Ich wollte spätere große Einsätze vermeiden.', 'Ich war unsicher.']
};
// Antwort auf den Gedanken des Nutzers, gestützt auf die Zahlen der Entscheidung
function reply(d, t) {
  const e = d.e !== undefined ? pc(d.e) : '', need = d.need ? pc(d.need) : '', m = d.mix, now = d.now !== undefined ? pc(d.now) : '';
  if (t === undefined || t < 0) return '';
  const lead = d.now !== undefined ? (d.now > .5 ? `Stimmt: Sie schlugen in diesem Moment etwa ${now} seiner möglichen Hände.` : `Das traf nicht zu: Sie schlugen in diesem Moment nur etwa ${now} seiner möglichen Hände.`) : e ? `Ihre Gewinnchance lag bei etwa ${e}.` : 'Bei dieser Hand entscheidet vor allem der Platz am Tisch.';
  return {
    raise: [lead, d.mix ? `Realistisch gibt er mit kleinen Paaren und ohne Treffer auf. Das sind hier zusammen etwa ${pc(m.mittel + m.nichts)} seiner möglichen Hände, davon aber nur ein Teil.` : 'Vor dem Flop gewinnen Sie so tatsächlich oft sofort. Entscheidend ist, von welchem Platz der Gegner kommt.', d.mix ? (d.st === 3 ? 'Auf dem River gibt es keine Draws mehr, die bezahlen könnten.' : m.draw > .15 ? `Guter Gedanke: Etwa ${pc(m.draw)} seiner möglichen Hände sind Draws.` : `Draws machen hier nur etwa ${pc(m.draw)} seiner möglichen Hände aus. Dieser Grund trägt kaum.`) : 'Vor dem Flop gibt es noch keine Draws. Der Grund wäre: schwächere Hände bezahlen lassen oder sofort gewinnen.', 'Das kommt vor. Suchen Sie beim nächsten Mal einen Satz: Welche schlechtere Hand bezahlt, oder welche bessere gibt auf?'],
    call: [lead, need ? (d.e >= d.need ? `Richtig gerechnet: Sie hatten etwa ${e}, nötig waren ${need}.` : `Der Preis stimmte nicht: Sie hatten etwa ${e}, nötig waren ${need}.`) : lead, d.mix ? `Bluffs und verpasste Hände machen etwa ${pc(m.nichts + (d.st === 3 ? m.draw : 0))} seiner möglichen Hände aus. ${m.nichts > d.need ? 'Der Verdacht war also begründet.' : 'Für einen Call aus diesem Grund ist das zu wenig.'}` : 'Vor dem Flop steckt hinter Erhöhungen vom Button oder Cutoff öfter eine schwache Hand, hinter frühen selten.', 'Neugier ist der teuerste Grund mitzugehen. Fragen Sie statt „Was hat er?“ lieber „Welche seiner Hände schlage ich?“'],
    check: [lead, d.e > .6 ? `Mit etwa ${e} war die Hand stark genug für einen größeren Pot.` : 'Das ist ein guter Grund: Mit mittleren Händen folgen auf Einsätze meist nur bessere Hände.', 'Das klappt nur gegen Gegner, die oft selbst setzen. Schiebt er auch, ist eine Einsatzrunde verloren.', 'Dann hilft die Grundfrage: Bezahlt eine schlechtere Hand, oder gibt eine bessere auf? Ist beides nein, ist Schieben richtig.'],
    fold: [d.now !== undefined ? (d.now < .5 ? `Stimmt: Sie schlugen nur etwa ${now} seiner möglichen Hände.` : `Tatsächlich schlugen Sie in diesem Moment etwa ${now} seiner möglichen Hände.`) : e ? `Ihre Gewinnchance lag bei etwa ${e}${need ? `, nötig waren ${need}` : ''}.` : lead, need ? (d.e < d.need ? `Richtig: Sie hatten etwa ${e}, nötig waren ${need}.` : `Der Preis war günstiger als gedacht: Sie hatten etwa ${e}, nötig waren ${need}.`) : lead, 'Ein vernünftiger Gedanke, vor allem ohne Position und mit tiefen Stapeln. Er gilt aber nur für mittlere Hände, nicht für starke.', 'Im Zweifel ist ein Fold oft billig. Prüfen Sie trotzdem den Preis: Bei kleinen Einsätzen reicht schon eine geringe Chance.']
  }[d.a][t] || '';
}

let RV = null, sampler = null;
(async () => { try { sampler = await window.claude?.use?.('sample') || null; } catch { } })();
const realCount = () => Q.hands.reduce((s, H) => s + H.dec.filter(d => d.real).length, 0);

function openReview() {
  const el = $('v-review'), n = realCount();
  if (RV) return drawReview();
  if (Q.rev && !Q.rev.done) { RV = Q.rev; return drawReview(); }
  const last = S.reviews.slice().reverse();
  el.innerHTML = `<div class="hero slim"><div class="in"><div><h2>${n >= REVIEW_AT ? 'Ihr Review ist bereit' : 'Review'}</h2><p>${n >= REVIEW_AT ? `${n} Entscheidungen aus ${Q.hands.length} Händen sind ausgewertet. Sie spielen drei bis fünf Schlüsselhände noch einmal nach.` : `Noch ${REVIEW_AT - n} Entscheidungen am Spieltisch, dann wählen wir drei bis fünf Schlüsselhände aus. Klare Folds zählen nicht.`.replace('wählen wir', 'wählt die App')}</p>
    <div class="prog"><i style="width:${Math.min(100, n / REVIEW_AT * 100)}%"></i></div><p class="mini">${Math.min(n, REVIEW_AT)} von ${REVIEW_AT}</p>${n >= REVIEW_AT ? '<button class="pri" id="rv-go">Review starten</button>' : '<a class="btn pri" href="#tisch">Zum Spieltisch</a>'}</div></div></div>
    <div class="in cols"><section><h2>So läuft es ab</h2><ol><li>Sie spielen eine Hand Schritt für Schritt nach.</li><li>An der entscheidenden Stelle halten Sie fest, was Ihr Gedanke war.</li><li>Dann folgt die Auflösung: Begründung, übersehene Hinweise und das, was der Gegner gezeigt hat.</li></ol><p>Jede Hand wird eingeordnet: Fehler, verpasste Chance, gut gespielt oder nur Pech. Ob Sie die Hand gewonnen haben, spielt dafür keine Rolle.</p></section>
    <section><h2>Bisherige Reviews</h2>${last.length ? last.slice(0, 8).map(r => `<div class="lb"><span>${DATE(r.d)}</span>${pctBar(r.good / r.real)}<span>${r.good}<small> von ${r.real}</small></span></div>${r.focus ? `<p class="mini"><a href="#lektion-${r.focus}">Schwerpunkt: ${LMAP[r.focus].title.split(':')[0]}</a></p>` : ''}`).join('') : '<p>Noch keines. Das erste folgt nach 25 Entscheidungen am Spieltisch.</p>'}${Q.rev ? '<button id="rv-old">Letztes Review ansehen</button>' : ''}</section></div>`;
  link(el.querySelector('.cols')); if ($('rv-go')) $('rv-go').onclick = startReview; if ($('rv-old')) $('rv-old').onclick = () => { RV = { ...Q.rev, i: 0, k: 0, open: false, again: 1 }; drawReview(); };
}
function startReview() {
  const keys = pickKey(Q.hands), sum = summary(Q.hands);
  RV = { hands: keys.map(x => Q.hands[x.h]), keys, sum, all: Q.hands.map(H => handText(H)).join('\n\n'), i: 0, k: 0, open: false, done: false, adapt: T?.hero ? adaptTo(T.hero).why : '' };
  S.reviews.push({ d: today(), real: sum.real, good: sum.good, net: sum.net, focus: sum.lesson || '' }); S.reviews = S.reviews.slice(-20);
  Q.hands = []; Q.rev = RV; save(); saveSession(); badge(); drawReview(); scrollTo(0, 0);
}
const keep = () => { if (!RV.again) { Q.rev = RV; saveSession(); } };
// Weiterschalten: Folds der anderen werden übersprungen
function stepTo(H, k, stop) { do k++; while (k < H.log.length && k !== stop && H.log[k - 1].a === 'fold' && H.log[k - 1].i && H.log[k].a === 'fold'); return k; }

function drawReview() {
  const el = $('v-review'); if (RV.i >= RV.hands.length) return finishReview();
  const H = RV.hands[RV.i], key = RV.keys[RV.i], d = H.dec.find(x => x.k === key.k), st = stateAt(H, RV.k), end = RV.k >= H.log.length, at = RV.k === key.k && !RV.open, wide = innerWidth > 760;
  const names = H.names, pos = i => POS[(i - H.btn + 6) % 6];
  const o = names.map((n, i) => ({ pos: pos(i), stack: end ? H.start[i] + H.res.net[i] : st.stack[i], bet: end ? 0 : st.bet[i], turn: st.turn === i && !end, folded: st.folded[i], btn: H.btn === i, win: end && H.res.win[i], info: '', cards: st.folded[i] && i ? '' : cards(!i || end && H.show ? hi(H.cards[i]) : [-1, -1], i ? 'sm' : ''), last: end && H.res.win[i] ? `erhält ${chips(H.res.win[i])}` : end && H.res.back[i] ? `zurück ${chips(H.res.back[i])}` : st.last[i] }));
  const last = RV.k ? H.log[RV.k - 1] : null, who = i => i ? names[i] : 'Sie';
  let side;
  if (at) side = `<h3>Was war Ihr Gedanke?</h3><p>${STREET[d.st]}, Sie sind am Zug und haben <b>${actName(d)}</b> gewählt.</p><div class="ans">${THINK[d.a].map((t, j) => `<button data-t="${j}">${t}</button>`).join('')}</div><textarea id="rv-t" rows="2" placeholder="Eigene Worte (freiwillig)" aria-label="Ihr Gedanke in eigenen Worten"></textarea><button class="pri" id="rv-s">Auflösen</button>`;
  else if (RV.k === key.k) side = solution(H, key, d);
  else if (end) side = `<span class="vd ${key.v}">${VERD[key.v]}</span><h3>Ergebnis: ${H.res.net[0] > 0 ? '+' : ''}${chips(H.res.net[0])} Chips</h3>${H.show ? `<ul>${names.map((n, i) => H.folded[i] ? '' : `<li>${who(i)}: ${H.res.hand[i]}</li>`).join('')}</ul>` : '<p>Kein Showdown, die Karten der Gegner bleiben verdeckt.</p>'}${afterword(H, key, d)}${others(H, key)}<div class="row"><button class="pri" id="rv-n">${RV.i + 1 < RV.hands.length ? 'Nächste Schlüsselhand' : 'Zusammenfassung'}</button><button id="rv-b">Abrechnung</button><button id="rv-0">Von vorn</button></div>`;
  else side = `<h3>${last ? (last.i ? names[last.i] : 'Sie') + ': ' + stepText(last) : 'Die Hand beginnt'}</h3><p>${last ? '' : `Sie sitzen auf dem Platz ${POSN[pos(0)]}. `}${RV.k < key.k ? 'Achten Sie darauf, was die Gegner tun. Sie halten an der entscheidenden Stelle.' : 'So ging die Hand weiter.'}</p>${missed(H, RV.k - 1, key)}<div class="row"><button class="pri" id="rv-w">Weiter</button>${RV.k < key.k ? '<button id="rv-j">Zur Schlüsselstelle</button>' : '<button id="rv-e">Zum Ende</button>'}</div>`;
  el.innerHTML = `<div class="rvh"><div class="in"><h2>Schlüsselhand ${RV.i + 1} von ${RV.hands.length}</h2><button class="gh" id="rv-x">Unterbrechen</button></div></div><div class="in rv"><div class="tb mini-t" id="rv-tb">${tableHTML(names, o, end ? H.board : st.board, end ? H.res.pots.reduce((s, p) => s + p.amount, 0) + H.res.back.reduce((a, b) => a + b, 0) : st.pot, end ? 'Ende der Hand' : STREET[st.st], SEAT.p)}</div><div class="rs2">${side}</div></div>`;
  link(el.querySelector('.rs2')); const on = (i, f) => { if ($(i)) $(i).onclick = f; }, go = k => { RV.k = k; keep(); drawReview(); };
  on('rv-w', () => go(stepTo(H, RV.k, RV.k < key.k ? key.k : -1))); on('rv-j', () => go(key.k)); on('rv-e', () => go(H.log.length)); on('rv-0', () => { RV.open = false; go(0); }); on('rv-b', () => bill(H.res, H));
  on('rv-n', () => { RV.i++; RV.k = 0; RV.open = false; keep(); drawReview(); scrollTo(0, 0); }); on('rv-x', () => { RV = null; location.hash = '#tisch'; });
  if (at) { let t = -1; const bs = [...el.querySelectorAll('[data-t]')]; bs.forEach((b, j) => b.onclick = () => { t = j; bs.forEach(x => x.setAttribute('aria-pressed', x === b)); }); on('rv-s', () => { d.ti = t; const own = $('rv-t').value.trim().slice(0, 400); d.thought = [t >= 0 ? THINK[d.a][t] : '', own].filter(Boolean).join(' '); RV.open = true; keep(); drawReview(); }); }
  if ($('rv-c')) copyBtn($('rv-c'), () => handText(H)); if ($('rv-ai')) $('rv-ai').onclick = () => askClaude($('ai'), $('rv-ai'), handPrompt(H, key, d));
}
function solution(H, key, d) {
  const better = !d.good, opp = H.names[d.opp], hints = d.hints.filter(h => !d.why.includes(h.t));
  return `<span class="vd ${key.v}">${VERD[key.v]}</span><h3>${better ? 'Besser: ' + actName(d, d.best, d.bto) : key.v === 'pech' ? `Richtig: ${actName(d)}` : `${actName(d)} war richtig`}</h3>
    ${d.thought ? `<p><b>Ihr Gedanke:</b> ${esc(d.thought)} ${reply(d, d.ti)}</p>` : ''}<p><b>Warum:</b> ${d.why}</p>${d.size ? `<p><b>Höhe:</b> ${d.size}</p>` : ''}
    ${derive(d, opp || 'der Gegner')}
    ${hints.length ? `<h4>${better ? 'Hinweise, die Sie übersehen haben könnten' : 'Hinweise in dieser Lage'}</h4><ul>${hints.map(h => `<li>${h.t} <a href="#lektion-${h.l}" class="nolink">Lektion</a></li>`).join('')}</ul>` : ''}
    ${d.mix ? `<h4>Was ${opp} haben konnte</h4>${mixBar(d.mix)}${mixKey()}<p class="mini">Seine Range, also alle möglichen Hände nach seinen bisherigen Aktionen. Geschätzt, nicht gewusst.</p>`.replace('Seine Range', 'Die Range').replace('seinen bisherigen', 'den bisherigen') : ''}
    <div class="row"><button class="pri" id="rv-w">Hand zu Ende spielen</button><button id="rv-e">Zum Ende</button></div>${ai('rv-ai', 'Claude zu dieser Hand fragen', 'rv-c', 'Hand als Text kopieren')}`;
}
const ai = (id, n, cid, cn) => `<div class="aib"><div class="row">${sampler ? `<button id="${id}">${n}</button>` : ''}<button id="${cid}" class="quiet">${cn}</button></div>${sampler ? '<p class="mini">Die Anfrage zählt auf Ihr Claude-Nutzungslimit.</p>' : ''}<div id="ai" aria-live="polite"></div></div>`;
// Weitere auffällige Entscheidungen derselben Hand
function missed(H, k, key) { const d = H.dec.find(x => x.k === k); return d && !d.good && k !== key.k && k > key.k ? `<p class="nt"><b>Auch hier:</b> besser ${actName(d, d.best, d.bto)}. ${d.why}</p>` : ''; }
function others(H, key) { const l = H.dec.filter(d => d.k !== key.k); return l.length ? `<h4>Ihre übrigen Entscheidungen</h4><ul>${l.map(d => `<li>${STREET[d.st]}, ${actName(d)}: ${d.good ? 'in Ordnung' : `besser ${actName(d, d.best, d.bto)}`}</li>`).join('')}</ul>` : ''; }
function afterword(H, key, d) {
  const net = H.res.net[0], o = d.opp, seen = H.show && o > 0 && !H.folded[o];
  let t = seen ? `<p>${H.names[o]} hielt ${H.cards[o].map(cardText).join(' ')}. Das ist nur eine von vielen möglichen Händen. Für die Bewertung zählt die ganze Range.</p>` : '';
  if (key.v === 'pech') t += '<p>Ihre Entscheidungen waren in Ordnung, die Karten nicht. Über viele Hände gleicht sich das aus. Ändern Sie hier nichts.</p>';
  else if (!d.good && net > 0) t += '<p>Sie haben gewonnen, obwohl die Entscheidung im Durchschnitt Geld kostet. Lassen Sie sich davon nicht bestätigen.</p>';
  else if (!d.good && net <= 0) t += d.a === 'fold' ? '' : '<p>Nicht das Ergebnis macht die Entscheidung schlecht, sondern dass sie im Durchschnitt Geld kostet.</p>';
  else if (d.good && net < 0) t += '<p>Verloren und trotzdem richtig gespielt.</p>'; return t;
}
function finishReview() {
  const s = RV.sum, el = $('v-review'), l = LMAP[s.lesson], pv = S.reviews[S.reviews.length - (RV.again ? 1 : 2)], q = s.good / s.real, vs = RV.keys.map(k => k.v); if (!RV.done && !RV.again) { RV.done = true; keep(); }
  el.innerHTML = `<div class="hero slim"><div class="in"><div><h2>${s.good} von ${s.real} Entscheidungen in Ordnung</h2><p>${pv && !RV.again ? `Im Review davor waren es ${pc(pv.good / pv.real)}, jetzt ${pc(q)}.` : `Das sind ${pc(q)}.`} Die Bilanz dieser ${s.hands} Hände: ${s.net > 0 ? '+' : ''}${chips(s.net)} Chips.</p></div></div></div>
    <div class="in cols"><section><h2>Nach Bereichen</h2>${TKEYS.filter(k => s.kinds[k]).map(k => `<div class="lb"><span>${KIND[k]}</span>${pctBar(s.kinds[k][0] / s.kinds[k][1], s.kinds[k][0] / s.kinds[k][1] < .6 ? 'lo' : '')}<span>${s.kinds[k][0]}<small> von ${s.kinds[k][1]}</small></span></div>`).join('')}
    <h3 class="gap">Ihre Schlüsselhände</h3><ul>${RV.hands.map((H, i) => `<li><button class="lk" data-h="${i}">Hand ${H.no}, ${hi(H.cards[0]).map(cardText).join(' ')}</button>: ${VERD[vs[i]]}</li>`).join('')}</ul></section>
    <section><h2>Schwerpunkt für die nächsten 25</h2>${l ? `<p>Am meisten haben Sie im Bereich <b>${l.title.split(':')[0]}</b> verschenkt. Nehmen Sie sich nur diese eine Sache vor:</p><div class="nt">${l.table}</div><a class="btn pri" href="#lektion-${l.id}">Lektion öffnen</a>` : '<p>Keine Entscheidung war klar falsch. Spielen Sie so weiter und achten Sie auf Einsatzhöhen.</p>'}
    ${RV.adapt ? `<h3 class="gap">Wie die Gegner auf Sie reagieren</h3><p>${RV.adapt}</p>` : ''}
    <h3 class="gap">Weiter auswerten</h3>${ai('rv-ai', 'Claude alle Hände auswerten lassen', 'rv-c', 'Alle Hände als Text kopieren')}<div class="row"><a class="btn" href="#tisch">Zum Spieltisch</a></div></section></div>`;
  link(el.querySelector('.cols')); el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { RV = { ...RV, i: +b.dataset.h, k: 0, open: false, again: 1 }; drawReview(); scrollTo(0, 0); });
  copyBtn($('rv-c'), () => RV_all); const RV_all = RV.all; if ($('rv-ai')) $('rv-ai').onclick = () => askClaude($('ai'), $('rv-ai'), sumPrompt(RV));
}

// ---------- Freie Analyse durch Claude (nur in der Fassung innerhalb von Claude) ----------
const RULES = `Du bist Pokertrainer für einen Lernenden (No Limit Hold'em, sechs Spieler, Spielgeld, Computergegner). Antworte auf Deutsch, in der Anrede „Sie“, sachlich und ohne Lob-Floskeln. Erkläre jeden Fachbegriff beim ersten Gebrauch in einem Halbsatz. Begründe jede Aussage. Rechne mit den genannten Zahlen, erfinde keine Karten. Die Bewertung der App stammt aus einem vereinfachten Modell: Widersprich, wenn sie falsch ist. Nur Fließtext und einfache Absätze, keine Tabellen, keine Markdown-Zeichen.`;
const handPrompt = (H, key, d) => `${RULES}\n\nAnalysiere diese Hand in höchstens 250 Wörtern. Gehe ein auf: 1. den Gedanken des Spielers, 2. was die Einsätze der Gegner in jeder Runde bedeuten, 3. einen übersehenen Hinweis oder eine Alternative, 4. einen Merksatz.\n\n${handText(H)}\n\nSchlüsselstelle: ${STREET[d.st]}, gewählt ${actName(d)}. Einordnung der App: ${VERD[key.v]}. Begründung der App: ${d.why}`;
const sumPrompt = RV => `${RULES}\n\nHier sind alle ausgewerteten Hände eines Abschnitts von rund 25 Entscheidungen. Suche in höchstens 350 Wörtern nach Mustern über mehrere Hände hinweg: wiederkehrende Fehler, verpasste Chancen, Verhalten gegen bestimmte Gegner, Einsatzhöhen. Nenne die Handnummern als Beleg. Schließe mit genau einem Vorsatz für die nächsten 25 Entscheidungen.\n\n${RV.all.slice(0, 60000)}`;
async function askClaude(box, btn, prompt) {
  if (!sampler) return; btn.disabled = true; box.textContent = 'Claude liest die Hand …'; box.className = 'aio';
  try { const r = await sampler(prompt, { modelTier: 'default', onText: ({ text }) => { if (box.isConnected) box.textContent = text; } }); if (box.isConnected) box.textContent = r.text + (r.truncated ? ' …' : ''); }
  catch (e) { if (box.isConnected) box.textContent = (e?.text ? e.text + '\n\n' : '') + ({ not_granted: 'Die Analyse wurde nicht freigegeben. Sie können die Hand stattdessen als Text kopieren.', rate_limited: 'Ihr Nutzungslimit ist gerade erreicht. Versuchen Sie es später noch einmal.' }[e?.code] || 'Die Analyse ist gerade nicht möglich. Versuchen Sie es noch einmal oder kopieren Sie die Hand als Text.'); }
  btn.disabled = false;
}
