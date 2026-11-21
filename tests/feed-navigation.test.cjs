const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

function fixture({ params = {}, settings = {}, extensions = {}, user = null } = {}) {
  const hooks = new Map();
  const overrides = new Map();
  const app = {
    initializers: { add: (_, init) => { app.init = init; } },
    beforeMount(fn) { app.mount = fn; },
    data: { kobaltSettings: { support_filters: '1', ...settings } },
    search: { state: { stickyParams: () => params } },
    current: { matches: () => true },
    session: { user },
    route: (name, values) => ({ name, values }),
    translator: { trans: key => key },
  };
  const component = { component() {} };
  class Component {}
  const extend = {
    extend(path, method, callback) {
      const key = path + '.' + method;
      hooks.set(key, [...hooks.get(key) || [], callback]);
    },
    override(path, method, callback) { overrides.set(path + '.' + method, callback); },
  };
  const m = () => ({});
  const modules = { 'forum/app': app, 'common/extend': extend, 'common/Component': Component };
  runInNewContext(readFileSync(join(__dirname, '../js/dist/forum.js'), 'utf8'), {
    module: { exports: {} }, m,
    document: { documentElement: { dataset: {}, style: { setProperty() {} } } },
    flarum: { extensions, reg: { get: (_, name) => modules[name] || component, add() {} } },
  });
  app.init();
  app.mount();
  const all = { attrs: { href: 'old' } };
  const items = { has: key => key === 'allDiscussions', get: () => all, add() {} };
  const nav = () => hooks.get('flarum/forum/components/IndexSidebar.navItems').forEach(fn => fn(items));
  const refresh = (state, next) => {
    let observed;
    const original = (...args) => { observed = { args, bestAnswer: state.bestAnswer }; return 'forwarded'; };
    const result = overrides.get('flarum/forum/states/DiscussionListState.refreshParams').call(state, original, next, 3);
    return { result, observed };
  };
  return { app, all, nav, refresh };
}

for (const [label, filter] of Object.entries({
  followed: { 'following-tag': 'true' },
  category: { tag: 'docker' },
  solved: { 'solved-discussions': 'true' },
  combined: { tag: 'docker', 'following-tag': 'true', '-solved-discussions': 'true' },
})) {
  test(`All Discussions clears ${label} filters and search, retaining selected sort`, () => {
    const params = { filter, q: 'server', sort: 'newest' };
    const before = JSON.stringify(params);
    const { all, nav } = fixture({ params });
    nav();
    assert.equal(all.attrs.href.name, 'index');
    assert.equal(JSON.stringify(all.attrs.href.values), '{"sort":"newest"}');
    assert.equal(all.attrs.active, false);
    assert.equal(JSON.stringify(params), before);
  });
}

test('All Discussions remains unfiltered for guests without Follow Tags installed', () => {
  const { all, nav } = fixture({ params: {} });
  nav();
  assert.equal(all.attrs.active, true);
  assert.equal(JSON.stringify(all.attrs.href.values), '{}');
});

for (const next of [{}, { tags: 'another-support-category' }]) {
  test(`Leaving a support category resets its solved choice before fetching ${JSON.stringify(next)}`, () => {
    const { refresh } = fixture({ extensions: { 'fof-best-answer': {} } });
    const state = { params: { tags: 'support' }, bestAnswer: '2' };
    const { result, observed } = refresh(state, next);
    assert.equal(state.bestAnswer, undefined);
    assert.equal(observed.bestAnswer, undefined);
    assert.equal(observed.args[0], next);
    assert.equal(observed.args[1], 3);
    assert.equal(result, 'forwarded');
  });
}

test('Sorting or paginating within the same support category preserves its solved choice', () => {
  const { refresh } = fixture({ extensions: { 'fof-best-answer': {} } });
  const state = { params: { tags: 'support' }, bestAnswer: '1' };
  refresh(state, { tags: 'support', sort: 'newest' });
  assert.equal(state.bestAnswer, '1');
});

test('Without Best Answer, list state and original refresh return value are preserved', () => {
  const { refresh } = fixture();
  const state = { params: { tags: 'support' }, bestAnswer: 'custom' };
  assert.equal(refresh(state, {}).result, 'forwarded');
  assert.equal(state.bestAnswer, 'custom');
});

test('Disabled Kobalt support controls leave the native Best Answer choice untouched', () => {
  const { refresh } = fixture({ settings: { support_filters: '0' }, extensions: { 'fof-best-answer': {} } });
  const state = { params: { tags: 'support' }, bestAnswer: '2' };
  refresh(state, {});
  assert.equal(state.bestAnswer, '2');
});
