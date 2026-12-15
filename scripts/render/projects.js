/** Projects: 2-col pinned-repo cards with Public badge, stars, tech chips. */
import { card, esc, wrap } from '../lib/svg.js';
import { config } from '../config.js';

const CARD_W = 398;
const CARD_H = 132;
const GAP = 16;
const rows = Math.ceil(config.pinned.length / 2);
export const height = 84 + rows * (CARD_H + GAP) + 12;

/**
 * @param {{repos: object[]}} data
 * @param {object} t theme
 */
export function renderProjects(data, t) {
  const byName = new Map(data.repos.map((r) => [r.name, r]));
  let body = '';
  config.pinned.forEach((name, i) => {
    const repo = byName.get(name) || { name, description: null, stars: 0, language: null, topics: [] };
    const col = i % 2;
    const row = Math.floor(i / 2);
    const x = 32 + col * (CARD_W + GAP);
    const y = 84 + row * (CARD_H + GAP);
    const desc = repo.description?.replace(/\s+/g, ' ').trim()
      || repo.topics.slice(0, 4).join(' · ')
      || '—';
    const descLines = wrap(desc, 52).slice(0, 2);
    const chips = [repo.language, ...repo.topics].filter(Boolean).slice(0, 4);
    let chipX = x + 18;
    const chipLimit = x + CARD_W - 64; // reserve space for the star count
    const chipParts = [];
    for (const chip of chips) {
      const w = chip.length * 7.2 + 16;
      if (chipX + w > chipLimit) break;
      chipParts.push(`<g><rect x="${chipX}" y="${y + CARD_H - 34}" width="${w}" height="20" fill="none" stroke="${t.redDim}"/>
<text x="${chipX + 8}" y="${y + CARD_H - 20}" font-size="11" fill="${t.redGlow}">${esc(chip)}</text></g>`);
      chipX += w + 8;
    }
    const chipSvg = chipParts.join('\n');

    body += `
<g class="fade" style="animation-delay:${(i * 0.1).toFixed(2)}s">
<rect x="${x}" y="${y}" width="${CARD_W}" height="${CARD_H}" fill="${t.surface}" stroke="${t.border}"/>
<rect x="${x}" y="${y}" width="${CARD_W}" height="4" fill="${t.red}"/>
<rect x="${x + 18}" y="${y + 18}" width="10" height="10" fill="${t.red}"/>
<text x="${x + 38}" y="${y + 28}" font-size="14.5" font-weight="bold" fill="${t.text}">${esc(repo.name)}</text>
<rect x="${x + CARD_W - 76}" y="${y + 16}" width="58" height="18" fill="none" stroke="${t.muted}"/>
<text x="${x + CARD_W - 47}" y="${y + 29}" font-size="10.5" text-anchor="middle" fill="${t.muted}">Public</text>
${descLines.map((line, li) =>
  `<text x="${x + 18}" y="${y + 54 + li * 19}" font-size="12.5" fill="${t.muted}">${esc(line)}</text>`).join('\n')}
<rect x="${x + CARD_W - 52}" y="${y + CARD_H - 30}" width="10" height="10" fill="${t.red}"/>
<text x="${x + CARD_W - 36}" y="${y + CARD_H - 20}" font-size="12.5" fill="${t.text}">${repo.stars}</text>
${chipSvg}
</g>`;
  });
  return card({
    height, command: 'gh repo list --pinned', t, body,
    label: `Pinned projects: ${config.pinned.join(', ')}`,
  });
}
