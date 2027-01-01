// Minimal DOM for the game simulations. Keep report nodes across simulated days.
function createElement() {
  const classes = new Set();
  return {
    style: { setProperty(name, value) { this[name] = String(value); } },
    dataset: {}, childNodes: [],
    getContext: () => ({}),
    querySelectorAll: () => [],
    classList: {
      add: name => classes.add(name),
      remove: name => classes.delete(name),
      contains: name => classes.has(name),
      toggle(name, force = !classes.has(name)) {
        if (force) classes.add(name);
        else classes.delete(name);
        return force;
      }
    },
    setAttribute(name, value) { this[name] = String(value); },
    append(...nodes) { this.childNodes.push(...nodes); },
    appendChild(node) { this.append(node); return node; },
    prepend(...nodes) { this.childNodes.unshift(...nodes); },
    replaceChildren(...nodes) { this.childNodes = nodes; }
  };
}

module.exports = function gameDocument() {
  const elements = new Map();
  function getElementById(id) {
    if (!elements.has(id)) elements.set(id, createElement());
    return elements.get(id);
  }
  const selectors = new Set(['.goal-copy', '.goal-progress-wrap', '#dayModal .day-body']);
  return {
    documentElement: createElement(), createElement, getElementById,
    querySelectorAll: () => [],
    querySelector: selector => selectors.has(selector) ? getElementById(selector) : null
  };
};
