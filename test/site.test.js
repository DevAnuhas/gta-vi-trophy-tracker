import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { trophies, tasks, grades, goals } from '../docs/assets/trophies.js';
import { base, home, pages, shareImage, structuredData } from '../docs/assets/site.js';

test('preserve trophy IDs and checklist thresholds used by progress backups', () => {
  assert.deepEqual(grades.map((_, g) => trophies.filter(t => t.grade === g).length), [1, 2, 6, 46]);
  assert.equal(trophies[0].name, 'Vice Got a Price!');
  assert.equal(trophies[13].name, 'A Long Road');
  assert.equal(trophies.filter(t => t.secret).length, 28);
  assert.equal(tasks.length, 35);
  assert.equal(new Set(tasks.map(([key]) => key)).size, 35);
  for (const t of trophies) {
    assert.ok(t.category && t.name && t.objective);
    assert.ok(existsSync('docs/assets/trophies/' + t.id + '.png'));
    if (t.key) assert.ok(t.goal <= goals[t.key]);
  }
});

const sitemap = readFileSync('docs/sitemap.xml', 'utf8');
for (const [key, page] of Object.entries(pages)) {
  test(key + ' has matching canonical, sitemap, metadata and readable content', () => {
    const html = readFileSync(join('docs', page.path, 'index.html'), 'utf8');
    const canonical = home + page.path;
    assert.ok(html.includes('<link rel="canonical" href="' + canonical + '">'));
    assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'));
    assert.ok(html.includes(structuredData(key)));
    assert.equal(JSON.parse(structuredData(key)).url, canonical);
    assert.equal(html.match(/<h1>/g).length, 1);
    assert.ok(html.includes('content="' + shareImage + '"'));
    assert.ok(existsSync('docs/' + shareImage.slice(home.length)));
    assert.doesNotMatch(html, /noindex|\{\{\w+\}\}/);
    for (const item of Object.values(pages)) assert.ok(html.includes('href="' + base + item.path + '"'));
    if (key === 'trophies') assert.equal(html.match(/<li>/g).length, 55);
    if (key === 'checklist') assert.equal(html.match(/<li>/g).length, 35);
    if (key === 'roadmap') assert.equal(html.match(/<h3>/g).length, 3);
  });
}
