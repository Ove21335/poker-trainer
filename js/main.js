// Start
onLoad = () => { const v = document.body.className; if (v === 'at-lernen') home(); else if (v === 'at-review' && !RV) openReview(); badge(); };
function start(d) {
  if (d?.S?.v === 2 && d.S.n >= S.n) S = cleanState(d.S);
  if (d?.Q?.hands && d.Q.n >= Q.n) Q = d.Q;
  if (d?.T?.pl) { T = d.T; dec = d.dec || []; live = true; }
  if (d?.RV) RV = d.RV; route();
}
const hot = window.claude?.hot; hot?.snapshot?.(() => busy ? { S, Q, RV } : { S, Q, T, dec, RV });
if (hot?.ready) hot.ready(start); else start(hot?.data);
// Offline-Betrieb der installierten App. In Claude gibt es keinen Service Worker.
if (!CLAUDE && 'serviceWorker' in navigator && location.protocol.startsWith('http') && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
