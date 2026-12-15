/** Footer: `git push origin main` progress bar to 100% + social links. */
import { card, esc, W } from '../lib/svg.js';
import { config } from '../config.js';

export const height = 196;

/** @param {object} _data @param {object} t theme */
export function renderFooter(_data, t) {
  const barX = 32;
  const barW = W - 64;
  const cells = 48;
  const cellW = barW / cells;
  let squares = '';
  for (let i = 0; i < cells; i++) {
    const level = 2 + Math.round((i / (cells - 1)) * 2);
    const delay = i * 0.025;
    const frac = (delay / 1.25).toFixed(3);
    squares += `<rect x="${barX + i * cellW}" y="104" width="${cellW - 3}" height="16" fill="${t.scale[level]}"><animate attributeName="opacity" values="0;0;1" keyTimes="0;${frac};1" begin="0s" dur="1.25s" fill="freeze"/></rect>`;
  }
  const links = config.links
    .map((l) => l.label)
    .join('   ·   ');
  const body = `
<text class="fade" x="32" y="92" font-size="13" fill="${t.muted}">Writing objects: 100% (${cells}/${cells}), done.</text>
${squares}
<text class="fade" style="animation-delay:1.25s" x="${W - 32}" y="92" font-size="13" font-weight="bold" text-anchor="end" fill="${t.red}">100%</text>
<text class="fade" style="animation-delay:1.35s" x="${W / 2}" y="156" font-size="14" text-anchor="middle" fill="${t.text}">${esc(links)}</text>
<text class="fade" style="animation-delay:1.45s" x="${W / 2}" y="180" font-size="11.5" text-anchor="middle" fill="${t.muted}">built with squares · regenerated every 6h by GitHub Actions</text>`;
  return card({
    height, command: 'git push origin main', t, body,
    label: `Connect: ${config.links.map((l) => l.label).join(', ')}`,
  });
}
