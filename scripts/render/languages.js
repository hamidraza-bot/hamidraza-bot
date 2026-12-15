/** Languages: 100-square heatmap, 1 square ≈ 1% of total bytes. */
import { card, esc } from '../lib/svg.js';

export const height = 84 + 4 * 24 + 30 + 3 * 24 + 20;

/**
 * @param {{languages: Record<string, number>}} data
 * @param {object} t theme
 */
export function renderLanguages(data, t) {
  const entries = Object.entries(data.languages).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0) || 1;
  const shares = entries.map(([name, bytes]) => ({
    name, pct: (bytes / total) * 100,
  }));
  // Assign squares by largest remainder so the grid totals exactly 100.
  const squares = shares.map((s) => Math.floor(s.pct));
  let left = 100 - squares.reduce((a, b) => a + b, 0);
  const byRemainder = shares
    .map((s, i) => [s.pct - squares[i], i])
    .sort((a, b) => b[0] - a[0]);
  for (let k = 0; left > 0; k = (k + 1) % byRemainder.length, left -= 1) {
    squares[byRemainder[k][1]] += 1;
  }

  const cell = 21;
  const step = cell + 3;
  let idx = 0;
  let body = '';
  shares.forEach((s, li) => {
    const level = Math.max(1, 4 - li);
    for (let n = 0; n < squares[li]; n++, idx++) {
      const col = idx % 25;
      const row = Math.floor(idx / 25);
      body += `<rect class="fade" style="animation-delay:${(idx * 0.008).toFixed(3)}s" x="${32 + col * step}" y="${84 + row * step}" width="${cell}" height="${cell}" fill="${t.scale[level]}"/>`;
    }
  });

  const legendY = 84 + 4 * step + 30;
  shares.slice(0, 9).forEach((s, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 32 + col * 272;
    const y = legendY + row * 24;
    const level = Math.max(1, 4 - i);
    body += `<g class="fade" style="animation-delay:${(0.6 + i * 0.06).toFixed(2)}s">
<rect x="${x}" y="${y - 11}" width="12" height="12" fill="${t.scale[level]}"/>
<text x="${x + 20}" y="${y}" font-size="13" fill="${t.text}">${esc(s.name)}</text>
<text x="${x + 240}" y="${y}" font-size="13" text-anchor="end" fill="${t.muted}">${s.pct.toFixed(1)}%</text>
</g>`;
  });

  return card({
    height, command: 'gh api repos/languages | jq percent', t, body,
    label: `Languages by bytes: ${shares.map((s) => `${s.name} ${s.pct.toFixed(1)}%`).join(', ')}`,
  });
}
