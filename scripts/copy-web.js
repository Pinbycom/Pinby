// Copies the web app (the same files GitHub Pages serves) into www/ for the Android app.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), out = path.join(root, 'www');
const files = ['index.html', 'privacidad.html', 'places.js', 'app.js', 'style.css', 'config.js', 'manifest.json',
  'pinby-icono-192.png', 'pinby-icono-512.png', 'pinby-icono.svg', 'vendor'];
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out);
for (const f of files) {
  const src = path.join(root, f);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(out, f), { recursive: true });
}
console.log('www ready');
