const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist', 'poki');
const sdk = '<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>';

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const installIcons = new Set(['icon-192.png', 'icon-512.png', 'apple-touch-icon.png']);
for (const name of ['assets', 'js', 'style.css']) {
  fs.cpSync(path.join(root, name), path.join(out, name), {
    recursive: true,
    filter: src => !installIcons.has(path.basename(src))
  });
}

function transform(name, convert) {
  const source = fs.readFileSync(path.join(root, name), 'utf8');
  fs.writeFileSync(path.join(out, name), convert(source));
}

transform('index.html', html => {
  const anchor = '<script src="js/sdk.js';
  if (html.split(anchor).length !== 2 || html.includes('poki-sdk.js')) {
    throw Error('Expected one offline js/sdk.js script in index.html');
  }
  return html.replace(anchor, sdk + '\n' + anchor)
    .replace(/^ *<link rel="(?:manifest|apple-touch-icon)"[^>]*>\r?\n/gm, '')
    .replace(/<div id="adSimulation"[^>]*>[^<]*<\/div>/, '<div id="adSimulation" hidden></div>');
});
transform('js/sdk.js', js => js.replace(/\/\/ BEGIN alternate platform[\s\S]*?\/\/ END alternate platform/, ''));

// The Poki bundle uses the existing local and memory fallbacks only.
transform('js/save-manager.js', js => js
  .replace('CrazyGames Cloud Data (auto-detected) + ', '')
  .replace('CrazyGames Cloud + ', '')
  .replace(/function hasCrazyCloud\(\) \{[\s\S]*?\n  \}/, 'function hasCrazyCloud() { return false; }')
  .replace(/async function readCloud\(key\) \{[\s\S]*?\n  \}/, 'async function readCloud() { return null; }')
  .replace(/async function flushCloud\(\) \{[\s\S]*?\n  \}/, 'async function flushCloud() {}'));

for (const name of fs.readdirSync(out, { recursive: true })) {
  const file = path.join(out, name);
  if (fs.statSync(file).isFile() && /crazygames/i.test(fs.readFileSync(file, 'latin1'))) {
    throw Error('CrazyGames reference in ' + name);
  }
}
console.log('Poki build ready at ' + out);
