export function forumTree(payload, { hideBlogTags = false, blogTags = [] } = {}) {
  const tags = new Map();
  const excluded = new Set(hideBlogTags && Array.isArray(blogTags) ? blogTags.map(String) : []);
  for (const record of Array.isArray(payload?.data) ? payload.data : []) {
    if (record?.type !== 'tags' || !/^[1-9]\d*$/.test(String(record.id)) || typeof record.attributes?.name !== 'string' || typeof record.attributes?.slug !== 'string' || !record.attributes.slug) continue;
    const a = record.attributes;
    if (hideBlogTags && a.isBlog === true) excluded.add(String(record.id));
    const parent = record.relationships?.parent?.data;
    const count = Number(a.discussionCount);
    tags.set(String(record.id), {
      id: String(record.id), name: a.name, slug: a.slug, description: typeof a.description === 'string' ? a.description : '',
      parent: parent?.type === 'tags' ? String(parent.id) : null,
      primary: typeof a.isPrimary === 'boolean' ? a.isPrimary : a.position != null || !!parent,
      position: a.position != null && Number.isFinite(Number(a.position)) ? Number(a.position) : Number.MAX_SAFE_INTEGER,
      count: a.discussionCount != null && Number.isSafeInteger(count) && count >= 0 ? count : null,
      color: /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(a.color) ? a.color : '',
      icon: /^(?:fa|fas|far|fab|fa-solid|fa-regular|fa-brands)(?: fa-[a-z0-9-]+){1,4}$/.test(a.icon) ? a.icon : 'far fa-folder-open',
      children: [],
    });
  }
  if (hideBlogTags) {
    const hidden = new Set();
    for (const tag of tags.values()) {
      const seen = new Set();
      let current = tag;
      while (current && !seen.has(current.id)) {
        if (excluded.has(current.id)) { hidden.add(tag.id); break; }
        seen.add(current.id);
        current = tags.get(current.parent);
      }
    }
    for (const id of hidden) tags.delete(id);
  }
  const sorted = [...tags.values()].sort((a, b) => a.position - b.position || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const roots = [];
  const secondary = [];
  for (const tag of sorted) {
    if (tag.parent) {
      const parent = tags.get(tag.parent);
      if (parent && parent !== tag) parent.children.push(tag);
    } else (tag.primary ? roots : secondary).push(tag);
  }
  return { roots, secondary };
}

export function forumChildren(root) {
  const rows = [];
  const seen = new Set([root.id]);
  const visit = (parent) => {
    for (const child of parent.children || []) {
      if (seen.has(child.id)) continue;
      seen.add(child.id);
      rows.push(child);
      visit(child);
    }
  };
  visit(root);
  return rows;
}

export function forumRecent(payload, root) {
  const ids = new Set([root.id, ...forumChildren(root).map(tag => tag.id)]);
  const users = new Map((payload?.included || []).filter(row => row?.type === 'users').map(row => [String(row.id), row.attributes || {}]));
  const topics = new Map();
  for (const row of Array.isArray(payload?.data) ? payload.data : []) {
    const a = row?.attributes;
    if (row?.type !== 'discussions' || typeof a?.title !== 'string' || a.isHidden === true || a.isApproved === false) continue;
    if (!row.relationships?.tags?.data?.some(tag => tag.type === 'tags' && ids.has(String(tag.id)))) continue;
    const userId = row.relationships?.lastPostedUser?.data?.id ?? (Number(a.lastPostNumber) > 1 ? null : row.relationships?.user?.data?.id);
    const user = users.get(String(userId));
    const date = a.lastPostedAt || a.createdAt;
    topics.set(String(row.id), { id: String(row.id), title: a.title, number: Number(a.lastPostNumber) || 1,
      date: Number.isFinite(Date.parse(date)) ? date : null,
      user: user ? { name: user.displayName || user.username || '', slug: user.slug || user.username || '', avatar: user.avatarUrl } : null });
  }
  return [...topics.values()].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0)).slice(0, 2);
}

export function canShowForums({ enabled, tagsReady, index, params = {}, page }) {
  return enabled && tagsReady && index && !params.tags && !String(params.q || '').trim()
    && !Object.keys(params.filter || {}).length && !(Number(page) > 1);
}
