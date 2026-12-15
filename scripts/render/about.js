/** About as `git log --graph`: square nodes, branch line, right-aligned dates. */
import { card, esc, W } from '../lib/svg.js';
import { config } from '../config.js';

export const height = 72 + config.commits.length * 46 + 28;

/** @param {object} _data @param {object} t theme */
export function renderAbout(_data, t) {
  const top = 96;
  const rowH = 46;
  const xNode = 56;
  let body = `<line x1="${xNode + 5}" y1="${top - 8}" x2="${xNode + 5}" y2="${top + (config.commits.length - 1) * rowH + 4}" stroke="${t.redDim}" stroke-width="2"/>`;
  config.commits.forEach((c, i) => {
    const y = top + i * rowH;
    const head = i === 0
      ? `<text x="${xNode + 150}" y="${y + 4}" font-size="12" font-weight="bold" fill="${t.red}">(HEAD -&gt; main)</text>`
      : '';
    body += `
<g class="fade" style="animation-delay:${(i * 0.12).toFixed(2)}s">
<rect x="${xNode}" y="${y - 5}" width="11" height="11" fill="${i === 0 ? t.red : t.surface}" stroke="${t.red}" stroke-width="2"/>
<text x="${xNode + 28}" y="${y + 4}" font-size="13" fill="${t.redGlow}">${esc(c.hash)}</text>
${head}
<text x="${xNode + 28}" y="${y + 24}" font-size="14" fill="${t.text}">${esc(c.msg)}</text>
<text x="${W - 32}" y="${y + 4}" font-size="12.5" text-anchor="end" fill="${t.muted}">${esc(c.date)}</text>
</g>`;
  });
  return card({
    height, command: 'git log --graph --oneline', t, body,
    label: `About: ${config.commits.map((c) => c.msg).join('; ')}`,
  });
}
