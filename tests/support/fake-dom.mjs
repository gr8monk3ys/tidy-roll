// The few DOM calls extension/app/app.js makes, so its flows run in Node.
// Elements are created on first lookup; ids are not checked against app.html
// here (tests/app-flow.test.mjs does that).

class ClassList extends Set {
  remove(name) { this.delete(name); }
  contains(name) { return this.has(name); }
  toggle(name, on = !this.has(name)) { if (on) this.add(name); else this.delete(name); }
}

class FakeElement {
  constructor(tag) {
    Object.assign(this, {
      tag, children: [], listeners: {}, style: {}, dataset: {}, attributes: {},
      classList: new ClassList(), disabled: false, checked: false, open: false,
    });
    this.text = '';
  }
  set className(value) { this.classList = new ClassList(value.split(' ')); }
  set textContent(value) { this.text = value; this.children = []; }
  get textContent() { return this.text; }
  append(...nodes) {
    for (const node of nodes) {
      if (typeof node === 'object') { node.remove(); node.parent = this; }
      this.children.push(node);
    }
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((child) => child !== this);
  }
  setAttribute(name, value) { this.attributes[name] = value; }
  addEventListener(type, listener) { (this.listeners[type] ??= []).push(listener); }
  /** A disabled button ignores clicks, as in a browser. */
  async click() {
    if (this.disabled) return;
    for (const listener of this.listeners.click ?? []) await listener({});
  }
  showModal() { this.open = true; }
  /** Class selectors only (".card.top"), searched depth first. */
  querySelectorAll(selector) {
    const wanted = selector.split('.').filter(Boolean);
    return this.children.filter((child) => typeof child === 'object').flatMap((child) => [
      ...(wanted.every((name) => child.classList.has(name)) ? [child] : []),
      ...child.querySelectorAll(selector),
    ]);
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] ?? null; }
}

export function installDom({ pickFolder }) {
  const byId = new Map();
  const get = (selector) => {
    if (!byId.has(selector)) byId.set(selector, new FakeElement(selector));
    return byId.get(selector);
  };
  const keyListeners = [];
  const modes = { trash: { checked: true }, delete: { checked: false } };
  get('#settings-modal').querySelector = (selector) => {
    const value = selector.match(/value="(\w+)"/)?.[1];
    if (!value) return { value: modes.delete.checked ? 'delete' : 'trash' };
    return {
      set checked(on) { for (const mode of Object.keys(modes)) modes[mode].checked = on && mode === value; },
    };
  };
  globalThis.document = {
    querySelector: get,
    querySelectorAll: () => [...byId].filter(([id]) => id.startsWith('#screen-')).map(([, el]) => el),
    createElement: (tag) => new FakeElement(tag),
    addEventListener: (_type, listener) => keyListeners.push(listener),
  };
  globalThis.window = { showDirectoryPicker: pickFolder, addEventListener() {}, confirm: () => true };
  globalThis.location = { search: '' };
  const saved = new Map();
  globalThis.localStorage = {
    getItem: (key) => saved.get(key) ?? null,
    setItem: (key, value) => saved.set(key, value),
  };
  return {
    $: get,
    ids: () => [...byId.keys()],
    lifetime: () => JSON.parse(saved.get('tidy-roll:lifetime') ?? 'null'),
    key: (key) => keyListeners.forEach((listener) => listener({ key, preventDefault() {} })),
    screen: () => [...byId].find(([id, el]) => id.startsWith('#screen-') && el.classList.has('active'))?.[0],
  };
}
