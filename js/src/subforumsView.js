import { enabled } from './config';
import { forumChildren } from './subforumsData';

export function forumCardView(row, config, tr, link, recent) {
  const children = forumChildren(row);
  return m('section.KobaltForums-row', { style: row.color ? { '--kobalt-forum-color': row.color } : undefined }, [
    m('.KobaltForums-main', [
      m('.KobaltForums-icon', { 'aria-hidden': 'true' }, m('i', { className: row.icon })),
      m('.KobaltForums-copy', [
        m('h2.KobaltForums-title', link(row, row.name, false)),
        enabled(config.subforums_description) && row.description ? m('p.KobaltForums-description', row.description) : null,
        enabled(config.subforums_counts) && m('.KobaltForums-counts', [
          m('span', tr('forums_discussions', { count: row.count == null ? '—' : row.count.toLocaleString() })),
          children.length > 0 && m('span', tr('forums_children', { count: children.length })),
        ]),
        enabled(config.subforums_children) && children.length > 0 && m('nav.KobaltForums-children', { 'aria-label': tr('forums_children_label') },
          children.map(child => link(child, [m('i.far.fa-folder', { 'aria-hidden': 'true' }), m('span', child.name)], true))),
      ]),
    ]),
    enabled(config.subforums_recent) && m('aside.KobaltForums-latest', { 'aria-label': tr('forums_latest') }, recent),
  ]);
}
