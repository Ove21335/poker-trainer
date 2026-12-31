// Lädt die Skripte der App wie im Browser in einen gemeinsamen Gültigkeitsbereich.
const fs = require('fs'), path = require('path');
module.exports = (files, names) => {
  const src = files.map(f => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n');
  return new Function(src + `\nreturn {${names.join(',')}}`)();
};
