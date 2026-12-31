// Oberfläche: Navigation, Glossar, Übungen, Lernbereich, Starthände, Einstellungen
const dot = s => /[.?!]$/.test(s) ? s : s + '.';
const $ = i => document.getElementById(i), CLAUDE = !!window.claude?.use;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const DATE = d => d.split('-').reverse().join('.');
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-'); };

// ---------- Glossar ----------
// Macht die erste Nennung jedes Begriffs in einem Abschnitt antippbar.
function link(root) {
  const seen = new Set(), w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement.closest('button,a,summary,.c,.mx,.gl,h1,h2,textarea,output,.nolink') ? 2 : 1 }), nodes = [];
  while (w.nextNode()) nodes.push(w.currentNode);
  for (const n of nodes) {
    if (/\d %/.test(n.data)) n.data = n.data.replace(/(\d) %/g, '$1\u00a0%');
    const hits = termsIn(n.data).filter(x => !seen.has(x.id) && seen.add(x.id)); if (!hits.length) continue;
    const f = document.createDocumentFragment(); let p = 0;
    for (const h of hits) { f.append(n.data.slice(p, h.at)); const b = document.createElement('button'); b.className = 'gl'; b.dataset.g = h.id; b.textContent = h.text; f.append(b); p = h.at + h.text.length; }
    f.append(n.data.slice(p)); n.replaceWith(f);
  }
}
const sheet = $('sheet');
function openSheet(title, html, after) { $('sh-t').textContent = title; $('sh-b').innerHTML = html; link($('sh-b')); if (!sheet.open) sheet.showModal(); $('sh-b').scrollTop = 0; after?.($('sh-b')); }
$('sh-x').onclick = () => sheet.close(); sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
function glossary(id) {
  const one = GMAP[id], item = g => `<div class="gi" id="gl-${g.id}"><b>${g.name}</b><p>${g.def}</p><a href="#lektion-${LMAP[g.since].id}" class="nolink">${LNAME(LMAP[g.since])}: ${LMAP[g.since].title.split(':')[0]}</a></div>`;
  if (one) return openSheet('Glossar', item(one) + '<button id="g-all">Alle Begriffe</button>', b => b.querySelector('#g-all').onclick = () => glossary());
  openSheet('Glossar', '<input type="search" id="g-q" placeholder="Begriff suchen" aria-label="Begriff suchen" autocomplete="off"><div id="g-l"></div>', b => {
    const q = b.querySelector('#g-q'), l = b.querySelector('#g-l'), draw = () => { const t = q.value.trim().toLowerCase(); const r = [...GLOSS].filter(g => !t || (g.name + ' ' + g.def).toLowerCase().includes(t)).sort((a, b) => (b.name.toLowerCase().startsWith(t) - a.name.toLowerCase().startsWith(t)) || a.name.localeCompare(b.name, 'de')); l.innerHTML = r.map(item).join('') || '<p>Kein Treffer. Versuchen Sie einen kürzeren Begriff.</p>'; link(l); }; q.oninput = draw; draw(); });
}
document.addEventListener('click', e => { const g = e.target.closest('.gl'); if (g) glossary(g.dataset.g); if (e.target.closest('#sheet a[href^="#"]')) sheet.close(); });
$('b-gl').onclick = () => glossary();
const openNumbers = () => openSheet('Zahlen zum Nachschlagen', zahlen());
$('b-za').onclick = openNumbers;

// ---------- Übungen ----------
// next() liefert den Schlüssel der nächsten Übung, done(ok) meldet das Ergebnis
function mountQuiz(el, next, done) {
  const show = () => {
    const nx = next(), key = nx.key || nx, x = makeQuiz(key);
    el.innerHTML = `${nx.note ? `<p class="tag">${nx.note}</p>` : ''}<div class="qh">${x.html}</div><p class="q">${x.q}</p>${x.help ? `<details class="hp"><summary>Hilfe</summary>${x.help}</details>` : ''}<div class="ans">${x.a.map((a, i) => `<button data-i="${i}">${a}</button>`).join('')}</div><div class="fb" aria-live="polite"></div><button class="pri go" hidden>Nächste Aufgabe</button>`;
    const go = el.querySelector('.go'), fb = el.querySelector('.fb'), bs = [...el.querySelectorAll('[data-i]')]; hp = el.querySelector('.hp'); go.onclick = show; link(el.querySelector('.qh')); if (hp) link(hp);
    if (hp) hp.ontoggle = () => { if (hp.open && !fb.innerHTML) hp.dataset.used = 1; };
    bs.forEach((b, i) => b.onclick = () => {
      const ok = i === x.r, aid = !!hp?.open || hp?.dataset.used; if (!aid) score(key, ok); bs.forEach((o, j) => { o.disabled = true; if (j === x.r) o.classList.add('hit'); }); if (!ok) b.classList.add('miss');
      fb.innerHTML = `<p><b>${ok ? 'Richtig.' : 'Nicht ganz.'}</b> ${x.why}</p>${x.more || ''}${aid ? '<p class="mini">Mit Hilfe beantwortet. Diese Aufgabe zählt nicht für den Lernstand.</p>' : ''}`; link(fb); go.hidden = false; done?.(ok, key);
    });
  }; show();
}
const pctBar = (r, cl = '') => `<b class="bar"><i class="${cl}" style="width:${(r || 0) * 100}%"></i></b>`;

// ---------- Lernen ----------
const state = l => S.done[l.id] ? 2 : (S.rec[l.skill] || '').length ? 1 : 0;
const nextLesson = () => L.find(l => !S.done[l.id]);
function home() {
  const n = nextLesson(), wk = weakest(3), el = $('v-lernen'), dn = L.filter(l => S.done[l.id]).length;
  const row = l => { const s = state(l), r = rate(l.skill); return `<a class="ln s${s}" href="#lektion-${l.id}"><span class="no">${s === 2 ? '✓' : l.nr}</span><span class="tx"><b>${l.title}</b><small>${l.sub}</small></span><span class="st">${s === 2 ? 'sitzt' : r === null ? 'offen' : pc(r)}</span></a>`; };
  const bar = (n, k) => { const s = S.sk[k], r = rate(k); return `<div class="lb"><span>${n}</span>${pctBar(r, r !== null && r < .6 ? 'lo' : '')}<span>${s ? `${pc(r)}<small> von ${s[1]}</small>` : 'offen'}</span></div>`; };
  el.innerHTML = `<div class="hero"><div class="in"><div>
    <h2>${n ? n.title : 'Alle Lektionen sitzen'}</h2><p>${n ? `${LNAME(n)}. ${dot(n.sub)}` : 'Halten Sie das Gelernte mit der Wiederholung und am Spieltisch frisch.'}</p>
    <div class="row"><a class="btn pri" href="#${n ? 'lektion-' + n.id : 'ueben'}">${n ? (state(n) ? 'Lektion fortsetzen' : 'Lektion beginnen') : 'Wiederholen'}</a><a class="btn gh" href="#tisch">Zum Spieltisch</a></div>
    <p class="mini">${dn} von ${L.length} Lektionen sitzen</p></div><div class="fan" aria-hidden="true">${cards(P('As Jd'), 'xl')}${chipStack(1360)}</div></div></div>
    ${wk.length ? `<div class="in"><div class="weak"><div><h3>Schwächen wiederholen</h3><p>Zehn gemischte Aufgaben aus Ihren schwächsten Themen: ${wk.map(k => QZ[k][1]).join(', ')}.</p></div><a class="btn pri" href="#ueben">Wiederholung starten</a></div></div>` : ''}
    <div class="in cols"><section><h2>Grundlagen</h2>${L.filter(l => l.part === 'g').map(row).join('')}</section><section><h2>Aufbaukurs</h2>${L.filter(l => l.part === 'a').map(row).join('')}</section></div>
    <div class="soft"><div class="in cols"><section><h2>Lernstand</h2><p class="mini">Quote der letzten 20 Antworten, sonst des Gesamtstands. Daneben die Zahl aller Antworten.</p>${SKILLS.filter(k => S.sk[k]).map(k => bar(QZ[k][1], k)).join('') || '<p>Noch keine Übung bearbeitet.</p>'}</section>
    <section><h2>Am Spieltisch</h2><p class="mini">${chips(S.hands)} Hände, Bilanz ${S.net > 0 ? '+' : ''}${chips(S.net)} Chips. Das Ergebnis enthält viel Glück, die Quoten sagen mehr.</p>${TKEYS.map(k => bar(KIND[k], k)).join('')}
    <h3 class="gap">Lernstand übertragen</h3><p>${CLAUDE ? 'Hier wird automatisch gespeichert.' : 'Gespeichert wird nur auf diesem Gerät.'} Mit dem Code nehmen Sie den Stand in die andere Fassung oder auf ein anderes Gerät mit. Codes aus Version 1 werden angenommen.</p>
    <textarea id="xf" rows="3" aria-label="Code für den Lernstand" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Code hier einfügen"></textarea><div class="row"><button id="xc">Code erzeugen und kopieren</button><button id="xi">Code übernehmen</button><button id="xr" class="quiet">Lernstand löschen</button></div><p id="xm" aria-live="polite"></p></section></div></div>`;
  link(el.querySelector('.cols:last-of-type'));
  const m = t => $('xm').textContent = t;
  $('xc').onclick = async () => { const v = exportCode(); $('xf').value = v; try { await navigator.clipboard.writeText(v); m('Der Code ist kopiert.'); } catch { $('xf').select(); m('Bitte den markierten Code von Hand kopieren.'); } };
  $('xi').onclick = () => { try { importCode($('xf').value); home(); badge(); $('xm').textContent = 'Lernstand übernommen.'; } catch { m('Dieser Code ist unvollständig oder kein Lernstand.'); } };
  let arm = 0; $('xr').onclick = e => { if (!arm) { arm = 1; e.target.textContent = 'Wirklich löschen? Noch einmal tippen'; setTimeout(() => { arm = 0; if (e.target.isConnected) e.target.textContent = 'Lernstand löschen'; }, 4000); return; } const n = S.n; S = fresh(); S.n = n; save(); home(); };
}
const PARTS = [['problem', 'Problem'], ['terms', 'Begriff'], ['why', 'Warum'], ['ex', 'Beispiel'], ['skill', 'Übung'], ['table', 'Am Tisch']];
function lesson(id) {
  const l = LMAP[id], el = $('v-lektion'), p = L[l.i - 1], n = L[l.i + 1]; let k = 0;
  el.innerHTML = `<div class="hero slim"><div class="in"><div><a href="#lernen" class="back">Alle Lektionen</a><h2>${l.title}</h2><p>${LNAME(l)}. ${dot(l.sub)}</p></div></div></div>
    <div class="in les"><div class="body">
    <section id="p-problem"><h3>Problem</h3>${fillCards(l.problem)}</section>
    <section id="p-terms"><h3>${l.terms.length > 1 ? 'Begriffe' : 'Begriff'}</h3><dl>${l.terms.map(t => `<div><dt>${GMAP[t].name}</dt><dd>${GMAP[t].def}</dd></div>`).join('')}</dl></section>
    <section id="p-why"><h3>Warum</h3>${fillCards(l.why)}</section>
    <section id="p-ex"><h3>Beispiel</h3>${fillCards(l.ex)}<div class="wid nolink"></div></section></div>
    <div class="side"><section class="ex" id="p-skill"><h3>Übung</h3><p class="dots" aria-live="polite"></p><div class="qz"></div></section>
    <section id="p-table" class="tbl"><h3>Am Tisch</h3>${l.table}<a class="btn" href="#tisch">Zum Spieltisch</a></section></div></div>
    <div class="in pn">${p ? `<a class="btn" href="#lektion-${p.id}">Zurück: ${p.title.split(':')[0]}</a>` : '<span></span>'}${n ? `<a class="btn pri" href="#lektion-${n.id}">Weiter: ${n.title.split(':')[0]}</a>` : ''}</div>`;
  for (const s of ['p-problem', 'p-terms', 'p-why', 'p-ex', 'p-table']) link($(s));
  if (l.w) WID[l.w](el.querySelector('.wid')); else el.querySelector('.wid').remove();
  const dots = () => { const r = (S.rec[l.skill] || '').slice(-6); el.querySelector('.dots').innerHTML = `<span>${[0, 1, 2, 3, 4, 5].map(i => `<i class="${r[i] === '1' ? 'y' : r[i] ? 'n' : ''}"></i>`).join('')}</span> ${S.done[l.id] ? 'Diese Lektion sitzt.' : 'Fünf der letzten sechs richtig, dann sitzt die Lektion.'}`; }; dots();
  mountQuiz(el.querySelector('.qz'), () => {
    k++; const w = weakest(3, l.i); // jede vierte Aufgabe wiederholt ein schwaches früheres Thema
    if (k % 4 === 0 && w.length) { const key = pick(w); return { key, note: `Wiederholung: ${QZ[key][1]}` }; }
    return l.skill2 && k % 2 === 0 ? l.skill2 : l.skill;
  }, dots);
}
function practice() {
  const el = $('v-ueben'), w = weakest(4); let n = 0, ok = 0; const keys = w.length ? w : ['def', 'eq', 'odds', 'hand'];
  el.innerHTML = `<div class="hero slim"><div class="in"><div><a href="#lernen" class="back">Alle Lektionen</a><h2>Wiederholung</h2><p>Gemischt aus: ${keys.map(k => QZ[k][1]).join(', ')}. Schwache Themen kommen öfter vor.</p></div></div></div><div class="in one"><section class="ex"><p class="dots" id="ue-n">Aufgabe 1 von 10</p><div class="qz"></div></section></div>`;
  const box = el.querySelector('.qz');
  mountQuiz(box, () => { if (n >= 10) { n = ok = 0; } $('ue-n').textContent = `Aufgabe ${n + 1} von 10`; const key = keys[Math.min(keys.length - 1, Math.random() ** 1.6 * keys.length | 0)]; return { key, note: QZ[key][1] }; },
    (good, key) => { n++; ok += good; const l = LMAP[QZ[key][0]]; if (!good) box.querySelector('.fb').insertAdjacentHTML('beforeend', `<p><a href="#lektion-${l.id}">Lektion nachlesen: ${l.title.split(':')[0]}</a></p>`); if (n === 10) { box.querySelector('.fb').insertAdjacentHTML('beforeend', `<p class="res">${ok} von 10 richtig</p>`); box.querySelector('.go').textContent = 'Noch eine Runde'; } });
}

// ---------- Starthände ----------
let mp = 'UTG', md = 'open', sel = '';
const MODES = { open: 'Eröffnen', early: 'Gegen frühe Erhöhung', late: 'Gegen späte Erhöhung' }; let seat = 'BTN';
function charts() {
  const el = $('v-starthaende');
  const act = k => md === 'open' ? (OPEN[mp].has(k) ? 'raise' : 'fold') : defend(k, '', seat, md), cl = { raise: 'on', call: 'ca', fold: '' };
  const n = a => ALL.filter(k => act(k) === a).reduce((s, k) => s + combos(k), 0) / 1326;
  const seats = md === 'open' ? OPENERS : ['BTN', 'SB', 'BB'], cur = md === 'open' ? mp : seat;
  const info = k => md === 'open' ? (w => `${k} (${nice(k)}): ${w.length === 5 ? 'aus jeder Position spielbar' : w.length ? 'spielbar aus ' + w.map(p => POSN[p]).join(', ') : 'aus keiner Position gut genug'}.`)(OPENERS.filter(p => OPEN[p].has(k)))
    : `${k} (${nice(k)}): ${{ raise: '3-Bet', call: 'Call', fold: 'Fold' }[act(k)]}. ${whyDef(k, md === 'early' ? 'UTG' : 'BTN', seat === 'BTN' && md === 'late' ? 'BTN' : seat)}${(o => (g => `<details><summary>Woher kommen die ${pc(g.e)}?</summary>${groupTable(g.grp, g.e)}</details>`)(handG(k, OPEN[o], o)))(md === 'early' ? 'UTG' : 'BTN')}`;
  el.innerHTML = `<div class="in sh"><div><h2>${md === 'open' ? 'Womit Sie eröffnen' : 'Wie Sie auf Erhöhungen antworten'}</h2>${seg('Situation', Object.entries(MODES), md)}<div id="s2">${seg(md === 'open' ? 'Ihre Position' : 'Ihr Platz', seats.map(p => [p, p === 'BTN' && md !== 'open' ? 'Nicht im Blind' : POSN[p]]), cur)}</div>
    <p>${md === 'open' ? `Alle vor Ihnen haben aufgegeben. Vom Platz ${POSN[mp]} erhöhen Sie mit etwa <b>${pc(n('raise'))}</b> aller Hände, das sind ${of1326(OPEN[mp])}.` : `${md === 'early' ? 'Erhöhung von Under the Gun oder Hijack' : 'Erhöhung vom Cutoff oder Button'}. Sie machen mit <b>${pc(n('raise'))}</b> eine 3-Bet und gehen mit <b>${pc(n('call'))}</b> mit.`}</p>
    ${grid(k => cl[act(k)] + (k === sel ? ' sel' : ''), 'button')}<div class="key"><span><i class="k1"></i>${md === 'open' ? 'erhöhen' : '3-Bet'}</span>${md === 'open' ? '' : '<span><i class="k2"></i>mitgehen</span>'}<span><i class="k0"></i>wegwerfen</span><span><b>s</b> eine Farbe</span><span><b>o</b> verschiedene Farben</span><span><b>T</b> = 10</span></div>
    <div id="mxi" aria-live="polite">${sel ? info(sel) : 'Tippen Sie auf eine Hand, um den Grund zu sehen.'}</div><p class="mini">Gilt für etwa 100 Big Blinds Stapel und ist eine vorsichtige Vereinfachung für den Einstieg. ${md === 'open' ? 'Der Big Blind fehlt, weil er nicht eröffnet.' : 'A5s und A4s sind gegen späte Erhöhungen gelegentliche Bluffs, ein Call ist ebenso richtig.'}</p></div>
    <section class="ex"><h3>Übung: ${md === 'open' ? 'Raise oder Fold?' : 'Fold, Call oder 3-Bet?'}</h3><div class="qz"></div></section></div>`;
  const [a, b] = el.querySelectorAll('.seg'); a.onclick = e => { const v = e.target.dataset.v; if (v) { md = v; sel = ''; charts(); } }; b.onclick = e => { const v = e.target.dataset.v; if (v) { if (md === 'open') mp = v; else seat = v; paint(); } };
  const paint = () => { const q = el.querySelector('.qz'); charts.keep = q; charts(); }; link(el.querySelector('.sh>div'));
  el.querySelectorAll('.mx button').forEach(x => x.onclick = () => { sel = x.dataset.k; el.querySelectorAll('.mx .sel').forEach(y => y.classList.remove('sel')); x.classList.add('sel'); $('mxi').innerHTML = info(sel); link($('mxi')); });
  if (charts.keep) { el.querySelector('.qz').replaceWith(charts.keep); charts.keep = null; } else mountQuiz(el.querySelector('.qz'), () => md === 'open' ? 'hand' : 'def');
}

// ---------- Navigation ----------
const VIEWS = { lernen: home, starthaende: charts, ueben: practice, tisch: () => openTable(), review: () => openReview() };
function badge() { const r = Q.hands.reduce((s, H) => s + H.dec.filter(d => d.real).length, 0), a = $('n-rev'); a.classList.toggle('dot', r >= REVIEW_AT); return r; }
function route() {
  const h = decodeURIComponent(location.hash.slice(1)), les = h.startsWith('lektion-') && LMAP[h.slice(8)] ? h.slice(8) : null, v = les ? 'lektion' : VIEWS[h] ? h : 'lernen';
  for (const m of document.querySelectorAll('main')) m.hidden = m.id !== 'v-' + v; document.body.className = 'at-' + v;
  const nav = { lektion: 'lernen', ueben: 'lernen' }[v] || v; document.querySelectorAll('nav a').forEach(a => a.hash === '#' + nav ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (sheet.open) sheet.close(); badge(); if (les) lesson(les); else VIEWS[v](); scrollTo(0, v === 'tisch' && innerWidth <= 760 ? 9999 : 0);
}
addEventListener('hashchange', route);
