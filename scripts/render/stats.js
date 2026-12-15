/** Stats: red pixel bar chart with SMIL count-up. Real API data only. */
import { card, esc, pixelBar, countUp } from '../lib/svg.js';

const ROW_H = 58;
export const height = 84 + 5 * ROW_H + 16;

/**
 * @param {{profile:object,totalStars:number,contributions:?object}} data
 * @param {object} t theme
 */
export function renderStats(data, t) {
  const rows = [
    { label: 'contributions (last year)', value: data.contributions?.total ?? null },
    { label: 'public repos', value: data.profile.publicRepos },
    { label: 'followers', value: data.profile.followers },
    { label: 'following', value: data.profile.following },
    { label: 'total stars', value: data.totalStars },
  ].filter((r) => r.value !== null);
  const max = Math.max(1, ...rows.map((r) => r.value));
  let body = '';
  rows.forEach((r, i) => {
    const y = 92 + i * ROW_H;
    body += `
<g class="fade" style="animation-delay:${(i * 0.1).toFixed(2)}s">
<text x="32" y="${y + 14}" font-size="13" fill="${t.muted}">${esc(r.label)}</text>
${pixelBar(300, y, 26, r.value / max, t, 13)}
${countUp(r.value, 736, y + 22, t, 26)}
</g>`;
  });
  return card({
    height: 84 + rows.length * ROW_H + 16,
    command: 'gh api user --jq stats', t, body,
    label: `GitHub stats: ${rows.map((r) => `${r.label} ${r.value}`).join(', ')}`,
  });
}
