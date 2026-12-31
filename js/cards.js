// Karten als HTML und Schreibweise "Ah Kd" (s = Pik, h = Herz, d = Karo, c = Kreuz)
const SUN = ['Pik', 'Herz', 'Karo', 'Kreuz'];
const C = (c, z = '') => c == null ? `<span class="c none ${z}"></span>` : c < 0 ? `<span class="c back ${z}"></span>` : `<span class="c s${su(c)} ${z}" role="img" aria-label="${SUN[su(c)]} ${SG[rk(c)]}">${rn(rk(c))}<i>${SU[su(c)]}</i></span>`;
const P = s => s.split(' ').map(x => R.indexOf(x[0]) * 4 + 'shdc'.indexOf(x[1]));
const cards = (a, z = '') => a.map(c => C(c, z)).join('');
const K = (s, z = '') => `<span class="cs">${cards(P(s), z)}</span>`;
const nice = k => k.length === 2 ? `Paar ${PL[R.indexOf(k[0])]}` : `${SG[R.indexOf(k[0])]} und ${SG[R.indexOf(k[1])]} in ${k[2] === 's' ? 'einer Farbe' : 'verschiedenen Farben'}`;
const rnd = n => Math.random() * n | 0, pick = a => a[rnd(a.length)], mixed = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hi = c => rk(c[0]) < rk(c[1]) ? [c[1], c[0]] : c; // höhere Karte zuerst
