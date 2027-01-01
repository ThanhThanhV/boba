const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const root = path.resolve(__dirname, '..');
const out = path.join(root, 'dist', 'poki');
const sdk = '<script src="https://game-cdn.poki.com/scripts/v2/poki-sdk.js"></script>';
const read = name => fs.readFileSync(path.join(root, name), 'utf8');

fs.rmSync(out, { recursive: true, force: true });
const installIcons = new Set(['icon-192.png', 'icon-512.png', 'apple-touch-icon.png']);
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), {
  recursive: true, filter: src => !installIcons.has(path.basename(src))
});
let python = process.env.PYTHON || 'python';
if (!process.env.PYTHON && process.platform === 'win32') {
  // A WindowsApps execution alias can shadow the installed interpreter.
  const candidates = execFileSync('where.exe', ['python.exe'], { encoding: 'utf8' }).trim().split(/\r?\n/);
  python = candidates.find(file => !/\\WindowsApps\\/i.test(file)) || python;
}
execFileSync(python, [path.join(__dirname, 'png-to-webp.py')], { stdio: 'inherit' });

function webp(text) {
  return text.replace(/assets\/(?!favicon-32\.png)([\w./$*{}-]+)\.png\b/g, 'assets/$1.webp');
}

function writeHashed(base, ext, text) {
  const hash = createHash('sha256').update(text).digest('hex').slice(0, 8);
  const name = base + '.' + hash + '.' + ext;
  fs.writeFileSync(path.join(out, name), text);
  return name;
}

function script(name) {
  const js = read(name);
  if (name === 'js/sdk.js') return js.replace(/\/\/ BEGIN alternate platform[\s\S]*?\/\/ END alternate platform/, '');
  // Load dispensers and trays on demand to keep title screen requests down.
  if (name === 'js/game.js') return js.replace('window.DockArt?.preload?.(profile);', '');
  if (name !== 'js/save-manager.js') return js;
  // The Poki bundle uses the existing local and memory fallbacks only.
  return js
    .replace('CrazyGames Cloud Data (auto-detected) + ', '')
    .replace('CrazyGames Cloud + ', '')
    .replace(/function hasCrazyCloud\(\) \{[\s\S]*?\n  \}/, 'function hasCrazyCloud() { return false; }')
    .replace(/async function readCloud\(key\) \{[\s\S]*?\n  \}/, 'async function readCloud() { return null; }')
    .replace(/async function flushCloud\(\) \{[\s\S]*?\n  \}/, 'async function flushCloud() {}');
}

const html = read('index.html');
const tag = /<script src="(js\/[\w-]+\.js)(?:\?[^"]*)?"><\/script>/g;
const names = Array.from(html.matchAll(tag), match => match[1]);
if (names[0] !== 'js/sdk.js' || names.at(-1) !== 'js/game.js' ||
    names.length !== html.match(/<script\b/g).length || new Set(names).size !== names.length) {
  throw Error('Unexpected script tags in index.html');
}
const bundle = webp(names.map(script).join('\n;\n'));
new vm.Script(bundle);
const app = writeHashed('app', 'js', bundle);
const css = writeHashed('style', 'css', webp(read('style.css')));
const index = webp(html
  .replace(tag, (_, name) => name === names[0] ? sdk + '\n<script src="' + app + '"></script>' : '')
  .replace(/href="style\.css(?:\?[^"]*)?"/, 'href="' + css + '"')
  .replace(/^ *<link rel="(?:manifest|apple-touch-icon)"[^>]*>\r?\n/gm, '')
  .replace(/<div id="adSimulation"[^>]*>[^<]*<\/div>/, '<div id="adSimulation" hidden></div>'));
fs.writeFileSync(path.join(out, 'index.html'), index);

// Resolve dock templates against the same IDs used to render the game.
const window = {};
vm.runInNewContext(webp(read('js/recipes.js')), { window });
const { LIQUIDS, TOPPINGS } = window.BARISTA_DATA;
const files = new Set(fs.readdirSync(out, { recursive: true })
  .filter(name => fs.statSync(path.join(out, name)).isFile())
  .map(name => name.split(path.sep).join('/')));
let bytes = 0;
for (const name of files) {
  const data = fs.readFileSync(path.join(out, name));
  bytes += data.length;
  const text = data.toString('latin1');
  if (/crazygames/i.test(text)) throw Error('CrazyGames reference in ' + name);
  for (const [asset] of text.matchAll(/assets\/[\w./${}-]+\.(?:png|webp|svg)\b/g)) {
    const template = /\$\{(?:id|liq\.id|top\.id)\}/;
    const group = asset.startsWith('assets/jar_') ? LIQUIDS : TOPPINGS;
    const paths = template.test(asset)
      ? Object.values(group).map(item => asset.replace(template, item.id)) : [asset];
    for (const file of paths) {
      if (!files.has(file)) throw Error('Missing ' + file + ' in ' + name);
    }
  }
}
process.stdout.write('Poki build: ' + bytes + ' bytes, ' + files.size + ' files\n');
