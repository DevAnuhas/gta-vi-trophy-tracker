import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { grades, sets, trophies } from '../docs/assets/trophies.js';
import { pages, home, base, shareImage, reading, stages, structuredData } from '../docs/assets/site.js';

const destination = fileURLToPath(new URL('../docs/', import.meta.url));
const template = readFileSync(new URL('template.html', import.meta.url), 'utf8');
const escape = s => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// Leave a readable reference behind even if the interactive app cannot run.
function reference(name) {
  if (name === 'trophies') {
    const rows = trophies.map(t => {
      const text = '<strong>' + escape(t.name) + '</strong> · ' + grades[t.grade] + ' — ' + escape(t.objective);
      return '<li>' + (t.secret ? '<details><summary>Hidden ' + grades[t.grade].toLowerCase() + ' trophy</summary>' + text + '</details>' : text) + '</li>';
    });
    return '<h2>All 55 GTA VI trophies on PS5</h2>\n<ol>' + rows.join('\n') + '</ol>';
  }
  if (name === 'checklist') {
    const lists = sets.map(([group, items]) => '<h3>' + escape(group) + '</h3>\n<ul>' +
      items.map(([, label, goal, available]) => {
        const count = (goal >= 100000 ? '$' : '') + goal.toLocaleString('en-US');
        return '<li><strong>' + escape(label) + '</strong>' + (goal === 1 ? '' : ' · ' + count + (available ? ' of ' + available : '')) + '</li>';
      }).join('\n') + '</ul>');
    return '<h2>A Long Road · 35 completion goals</h2>\n' + lists.join('\n');
  }
  return '<h2>GTA VI platinum in one playthrough</h2>\n' +
    stages.map(([title,, copy]) => '<h3>' + escape(title) + '</h3><p>' + escape(copy) + '</p>').join('\n');
}

for (const [name, page] of Object.entries(pages)) {
  const navigation = Object.entries(pages).map(([id, item]) =>
    '<a href="' + base + item.path + '" data-page="' + id + '"' + (id === name ? ' aria-current="page"' : '') +
    '><i data-icon="' + item.icon + '"></i>' + item.label + '</a>').join('\n        ');
  const values = {
    view: name, title: escape(page.title), description: escape(page.description), heading: page.heading,
    canonical: home + page.path, home, base, assets: base + 'assets/', preview: shareImage, navigation,
    schema: structuredData(name), reference: reference(name), reading: reading(name)
  };
  const html = template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in values)) throw new Error('Unknown template field ' + key);
    return values[key];
  });
  const folder = join(destination, page.path);
  mkdirSync(folder, {recursive:true});
  writeFileSync(join(folder, 'index.html'), html);
}
const urls = Object.values(pages).map(p => '  <url><loc>' + home + p.path + '</loc></url>').join('\n');
writeFileSync(join(destination, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '\n</urlset>\n');
