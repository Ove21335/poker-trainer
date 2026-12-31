// Trägt Dateiliste und Prüfsumme in sw.js ein. Nach jeder Änderung ausführen: node tools/stamp.js
// Mit --check wird nur geprüft, ob sw.js zum aktuellen Stand passt.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..');
const list = d => fs.readdirSync(path.join(root, d)).filter(f => !f.endsWith('.txt')).sort().map(f => `${d}/${f}`);
const files = ['index.html', 'manifest.webmanifest', ...list('css'), ...list('fonts'), ...list('icons'), ...list('js')];
const h = crypto.createHash('sha256'); for (const f of files) h.update(f).update(fs.readFileSync(path.join(root, f)));
const sw = path.join(root, 'sw.js'), old = fs.readFileSync(sw, 'utf8');
const neu = old.replace(/const VERSION = '.*';/, `const VERSION = '${h.digest('hex').slice(0, 12)}';`).replace(/const FILES = \[.*\];/, `const FILES = ${JSON.stringify(['./', ...files.slice(1)])};`);
if (process.argv.includes('--check')) { if (neu !== old) { console.error('sw.js ist veraltet: node tools/stamp.js ausführen'); process.exit(1); } } else { fs.writeFileSync(sw, neu); console.log(files.length + ' Dateien eingetragen'); }
