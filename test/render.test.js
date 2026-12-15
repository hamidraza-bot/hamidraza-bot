import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { theme } from '../scripts/lib/svg.js';
import { wrap, esc } from '../scripts/lib/svg.js';
import { matrixText } from '../scripts/matrix-font.js';
import { parseContributions, streaks } from '../scripts/fetch.js';
import { renderHero } from '../scripts/render/hero.js';
import { renderStats } from '../scripts/render/stats.js';
import { renderLanguages } from '../scripts/render/languages.js';
import { renderStreak } from '../scripts/render/streak.js';
import { config } from '../scripts/config.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fixture = {
  profile: { publicRepos: 23, followers: 0, following: 0 },
  totalStars: 0,
  languages: { TypeScript: 475, HTML: 190, Python: 173, JavaScript: 92, CSS: 39, PLpgSQL: 25, Shell: 5, Makefile: 1 },
  contributions: {
    days: Array.from({ length: 371 }, (_, i) => ({
      date: new Date(Date.UTC(2025, 11, 14 + i)).toISOString().slice(0, 10),
      level: i % 9 === 0 ? 2 : 0,
      count: i % 9 === 0 ? 3 : 0,
    })),
    current: 1, longest: 4, total: 105,
  },
  repos: config.pinned.map((name) => ({
    name, description: 'desc', stars: 0, language: 'TypeScript',
    topics: ['ai-agents'], pushedAt: '2026-12-14T00:00:00Z',
  })),
  lastPush: { repo: 'hamidraza-bot/x', at: '2026-12-14T00:00:00Z', message: null },
  portrait: { cols: 2, rows: 2, grid: [[0, 4], [2, 3]] },
};

test('wrap never exceeds max and preserves every word', () => {
  const lines = wrap(config.tagline, 56);
  assert.ok(lines.every((l) => l.length <= 56));
  assert.equal(lines.join(' '), config.tagline);
});

test('esc escapes XML', () => {
  assert.equal(esc('<a & "b">'), '&lt;a &amp; &quot;b&quot;&gt;');
});

test('matrixText is deterministic and sized', () => {
  const a = matrixText('HAMID', 0, 0, 9, '#fff');
  const b = matrixText('HAMID', 0, 0, 9, '#fff');
  assert.equal(a.svg, b.svg);
  assert.ok(a.width > 0 && a.height > 0);
});

test('parseContributions + streaks', () => {
  const html = [0, 1, 2, 0, 3].map((level, i) =>
    `<td data-date="2026-12-0${i + 1}" data-level="${level}"></td>` +
    `<tool-tip for="contribution-day-component-${i}">${level} contributions on Dec ${i + 1}</tool-tip>`,
  ).join('');
  const days = parseContributions(html);
  assert.equal(days.length, 5);
  const s = streaks(days);
  assert.equal(s.longest, 2);
  assert.equal(s.current, 1);
  assert.equal(s.total, 6);
});

test('renderers are deterministic for fixed input', () => {
  for (const mode of ['dark', 'light']) {
    const t = theme(mode);
    assert.equal(renderStats(fixture, t), renderStats(fixture, t));
    assert.equal(renderLanguages(fixture, t), renderLanguages(fixture, t));
    assert.equal(renderStreak(fixture, t), renderStreak(fixture, t));
    assert.equal(renderHero(fixture, t), renderHero(fixture, t));
  }
});

test('hero contains the verbatim tagline segments', () => {
  const svg = renderHero(fixture, theme('dark'));
  for (const segment of ['AI Automation Engineer', 'AI &amp; ML Engineer',
    'Prompt Engineering', 'SaaS &amp; Full Stack Web', 'Developer']) {
    assert.ok(svg.includes(segment), `missing: ${segment}`);
  }
});

test('generated assets: size limits, no external refs, sanitizer-safe', () => {
  const files = readdirSync(join(root, 'assets')).filter((f) => f.endsWith('.svg'));
  assert.equal(files.length, 18);
  let total = 0;
  for (const f of files) {
    const svg = readFileSync(join(root, 'assets', f), 'utf8');
    const bytes = Buffer.byteLength(svg);
    total += bytes;
    assert.ok(bytes < 300 * 1024, `${f} too large: ${bytes}`);
    assert.ok(!/<script/i.test(svg), `${f} has script`);
    assert.ok(!/foreignObject/i.test(svg), `${f} has foreignObject`);
    const external = svg.match(/https?:\/\/[^"'\s)]+/g) || [];
    assert.deepEqual(
      external.filter((u) => u !== 'http://www.w3.org/2000/svg'), [],
      `${f} has external refs`,
    );
    assert.ok(svg.includes('aria-label='), `${f} missing aria-label`);
    assert.ok(svg.includes('prefers-reduced-motion'), `${f} missing reduced-motion`);
  }
  assert.ok(total < 1.5 * 1024 * 1024, `total payload ${total}`);
});
