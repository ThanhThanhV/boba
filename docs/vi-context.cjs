// Load the same language layer as the game before evaluating modules in a VM.
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('js/i18n.js', 'utf8');

module.exports = function viContext(env = { window: {} }) {
  env.URLSearchParams = URLSearchParams;
  env.window.location = { search: '?lang=vi' };
  vm.runInNewContext(source, env);
  return env;
};
