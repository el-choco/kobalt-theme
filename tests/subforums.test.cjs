const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');

function fixture({ settings = {}, params = {}, index = true, tags = true, request = async () => ({ data: [] }) } = {}) {
  const exports = {};
  const hooks = new Map();
  class Component { oninit(vnode) { this.attrs = vnode.attrs; } }
  const component = { component: (attrs, children) => ({ tag: 'button', attrs, children }) };
  const m = (tag, attrs, children) => ({ tag, attrs, children });
  m.route = { param: key => params[key] };
  m.redraw = () => {};
  const app = {
    initializers: { add: (_, init) => { app.init = init; } }, beforeMount(fn) { app.mount = fn; },
    data: { kobaltSettings: { subforums: '1', ...settings } },
    forum: { attribute: key => key === 'apiUrl' ? '/api' : 'https://forum.example' },
    routes: tags ? { tag: {} } : {}, store: { models: tags ? { tags: true } : {} },
    search: { state: { params: () => params, stickyParams: () => params } },
    current: { matches: () => index }, session: { user: null },
    route: (name, values) => '/' + name + '/' + JSON.stringify(values), translator: { trans: (key) => key }, request,
  };
  const extend = { extend(path, method, callback) { const key = path + '.' + method; hooks.set(key, [...hooks.get(key) || [], callback]); }, override() {} };
  const core = { 'forum/app': app, 'common/Component': Component, 'common/extend': extend };
  runInNewContext(readFileSync(join(__dirname, '../js/dist/forum.js'), 'utf8'), {
    module: { exports: {} }, m, URL, location: { origin: 'https://forum.example' },
    document: { baseURI: 'https://forum.example/', documentElement: { dataset: {}, style: { setProperty() {} } } },
    flarum: { extensions: {}, reg: { get: (_, name) => core[name] || component, add: (_, name, value) => exports[name] = value } },
  });
  app.init(); app.mount();
  return { app, exports, hooks };
}

function tag(id, parent = null, attributes = {}) {
  return { type: 'tags', id: String(id), attributes: { name: 'Category ' + id, slug: 'category-' + id, isPrimary: true, position: id, discussionCount: 7, ...attributes },
    relationships: { parent: { data: parent ? { type: 'tags', id: String(parent) } : null } } };
}
function discussion(id, tags, lastPostedAt, extra = {}) {
  return { type: 'discussions', id: String(id), attributes: { title: 'Topic ' + id, lastPostedAt, lastPostNumber: 2, ...extra },
    relationships: { tags: { data: tags.map(id => ({ type: 'tags', id: String(id) })) }, lastPostedUser: { data: { type: 'users', id: '7' } } } };
}
const tick = () => new Promise(resolve => setImmediate(resolve));

test('Native tag data creates sorted primary groups, children and secondary rows', () => {
  const { forumTree, forumChildren } = fixture().exports.subforumsData;
  const tree = forumTree({ data: [tag(3, 1), tag(2), tag(1, null, { position: 0 }), tag(4, null, { isPrimary: false, position: null })] });
  assert.equal(tree.roots[0].id, '1');
  assert.equal(tree.roots[0].children[0].id, '3');
  assert.equal(forumChildren(tree.roots[0]).length, 1);
  assert.equal(tree.secondary[0].id, '4');
  assert.equal(tree.roots[0].count, 7);
});

test('Included-only or orphaned tags are not promoted into visible categories', () => {
  const { forumTree } = fixture().exports.subforumsData;
  const tree = forumTree({ data: [tag(2, 99), tag(1)], included: [tag(99, null, { name: 'Restricted parent' })] });
  assert.equal(tree.roots.length, 1);
  assert.equal(tree.roots[0].id, '1');
});

test('Invalid colors/icons, missing counts and cyclic nesting are handled safely', () => {
  const { forumTree, forumChildren } = fixture().exports.subforumsData;
  const tree = forumTree({ data: [tag(1, null, { color: 'url(javascript:bad)', icon: 'fas fa-folder onclick=x', discussionCount: null }), tag(2, 2)] });
  assert.equal(tree.roots[0].color, '');
  assert.equal(tree.roots[0].icon, 'far fa-folder-open');
  assert.equal(tree.roots[0].count, null);
  const root = { id: 'a', children: [] }; const child = { id: 'b', children: [root] }; root.children.push(child);
  assert.equal(forumChildren(root).length, 1);
});

test('Recent topics are filtered to the row hierarchy, deduplicated and sorted by activity', () => {
  const { forumTree, forumRecent } = fixture().exports.subforumsData;
  const root = forumTree({ data: [tag(1), tag(2, 1)] }).roots[0];
  const rows = forumRecent({ data: [discussion(10, [1], '2026-01-01'), discussion(11, [2], '2026-01-03'), discussion(12, [99], '2026-12-01'), discussion(13, [1], '2026-01-02'), discussion(11, [2], '2026-01-03')],
    included: [{ type: 'users', id: '7', attributes: { displayName: 'Alex', username: 'alex' } }] }, root);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].id, '11');
  assert.equal(rows[1].id, '13');
  assert.equal(rows[0].user.name, 'Alex');
});

test('Hidden/unapproved topics and deleted last authors do not produce misleading previews', () => {
  const { forumTree, forumRecent } = fixture().exports.subforumsData;
  const root = forumTree({ data: [tag(1)] }).roots[0];
  const noAuthor = discussion(3, [1], '2026-01-01'); noAuthor.relationships.lastPostedUser.data = null; noAuthor.relationships.user = { data: { id: '7' } };
  const rows = forumRecent({ data: [discussion(1, [1], '2026-01-03', { isHidden: true }), discussion(2, [1], '2026-01-02', { isApproved: false }), noAuthor], included: [{ type: 'users', id: '7', attributes: { username: 'starter' } }] }, root);
  assert.equal(rows.length, 1); assert.equal(rows[0].user, null);
});

test('Search, tag filters, following, other routes and pagination retain the native feed', () => {
  const { canShowForums } = fixture().exports.subforumsData;
  const base = { enabled: true, tagsReady: true, index: true };
  assert.equal(canShowForums(base), true);
  for (const change of [{ params: { q: 'docker' } }, { params: { tags: 'docker' } }, { params: { filter: { 'following-tag': 'true' } } }, { params: { filter: { solved: 'yes' } } }, { index: false }, { page: 2 }, { tagsReady: false }, { enabled: false }]) assert.equal(canShowForums({ ...base, ...change }), false);
});

function indexItems(hooks) {
  const rows = new Map([['toolbar', { native: true }], ['discussionList', { native: true }], ['kobaltComposer', { native: true }]]);
  const items = { has: key => rows.has(key), get: key => rows.get(key), add: (key, value) => rows.set(key, value), setContent: (key, value) => rows.set(key, value), remove: key => rows.delete(key) };
  hooks.get('flarum/forum/components/IndexPage.contentItems').at(-1)(items);
  return rows;
}

test('Forum default replaces only the home list and the toggle restores the native feed', () => {
  const { hooks, exports } = fixture();
  const rows = indexItems(hooks);
  assert.equal(rows.get('discussionList').children[0].tag, exports.subforums.SubforumsBoard);
  assert.equal(rows.has('toolbar'), false);
  const buttons = rows.get('kobaltViewSwitch').children;
  buttons[0].attrs.onclick();
  const feed = indexItems(hooks);
  assert.equal(feed.get('discussionList').native, true);
  assert.equal(feed.has('toolbar'), true);
});

test('All Discussions explicitly switches to the native feed; modifier clicks do not', () => {
  const { hooks, exports } = fixture();
  const link = { attrs: { href: '/all' } };
  hooks.get('flarum/forum/components/IndexSidebar.navItems').at(-1)({ has: () => true, get: () => link });
  link.attrs.onclick({ ctrlKey: true });
  assert.equal(indexItems(hooks).get('discussionList').children[0].tag, exports.subforums.SubforumsBoard);
  link.attrs.onclick({ button: 0 });
  assert.equal(indexItems(hooks).get('discussionList').native, true);
  assert.equal(link.attrs.href, '/all');
});

test('Disabled feature, missing Tags or active filters do not replace discussion lists', () => {
  for (const options of [{ settings: { subforums: '0' } }, { tags: false }, { params: { q: 'search' } }]) {
    const { hooks } = fixture(options);
    const rows = indexItems(hooks);
    assert.equal(rows.get('discussionList').native, true);
    assert.equal(rows.has('kobaltViewSwitch'), false);
  }
});

test('Latest-discussion queue uses at most three parallel requests and its own tag filter', async () => {
  const calls = []; const pending = [];
  const { exports } = fixture({ params: { filter: { solved: 'yes' }, q: 'stale' }, request: options => {
    calls.push(options);
    if (options.url.endsWith('/tags')) return Promise.resolve({ data: [tag(1), tag(2), tag(3), tag(4), tag(5)] });
    return new Promise(resolve => pending.push(resolve));
  } });
  const board = new exports.subforums.SubforumsBoard(); board.oninit({ attrs: { config: {} } }); await tick();
  for (const row of board.groups.roots) board.enqueue(row);
  assert.equal(board.active, 3); assert.equal(pending.length, 3);
  assert.equal(Object.keys(calls[1].params.filter).join(','), 'tag');
  assert.equal(calls[1].params.sort, '-lastPostedAt');
  const generation = board.generation; await board.load(); assert.equal(board.generation, generation);
  pending[0]({ data: [] }); await tick(); assert.equal(pending.length, 4); assert.equal(board.active, 3);
  for (let i = 1; i < 5; i++) { pending[i]?.({ data: [] }); await tick(); }
  assert.equal(board.active, 0);
});

test('Late responses cannot repopulate a removed board or another actor view', async () => {
  let resolve;
  const { exports } = fixture({ request: () => new Promise(done => resolve = done) });
  const board = new exports.subforums.SubforumsBoard(); board.oninit({ attrs: { config: {} } }); board.onremove();
  resolve({ data: [tag(1)] }); await tick();
  assert.equal(board.groups, null);
});

test('Failed latest-topic requests can be retried without failing the category overview', async () => {
  let failed = true;
  const { exports } = fixture({ request: options => options.url.endsWith('/tags') ? Promise.resolve({ data: [tag(1)] }) : failed ? Promise.reject(new Error('offline')) : Promise.resolve({ data: [] }) });
  const board = new exports.subforums.SubforumsBoard(); board.oninit({ attrs: { config: {} } }); await tick();
  const row = board.groups.roots[0]; board.enqueue(row); await tick(); assert.equal(board.latest[row.id].error, true);
  failed = false; board.enqueue(row); await tick(); assert.equal(board.latest[row.id].rows.length, 0);
});
