/** Now: `tail -f now.log` — latest push, latest repo, local time at build. */
import { card, esc, cursor } from '../lib/svg.js';
import { config } from '../config.js';

export const height = 84 + 5 * 30 + 24;

/**
 * @param {{repos: object[], lastPush: ?object}} data
 * @param {object} t theme
 * @param {Date} [now] build time (injectable for tests)
 */
export function renderNow(data, t, now = new Date()) {
  const latestRepo = [...data.repos].sort(
    (a, b) => b.pushedAt.localeCompare(a.pushedAt),
  )[0];
  const localTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: config.timezone,
    weekday: 'short', day: '2-digit', month: 'short',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).format(now);
  const lines = [
    ['latest push', data.lastPush
      ? `${data.lastPush.repo.split('/')[1]} @ ${data.lastPush.at.slice(0, 10)}${data.lastPush.message ? ` — ${data.lastPush.message}` : ''}`
      : 'n/a'],
    ['latest repo', latestRepo ? `${latestRepo.name} (pushed ${latestRepo.pushedAt.slice(0, 10)})` : 'n/a'],
    ['local time', `${localTime} PKT (Asia/Karachi, at build time)`],
    ['status', config.status],
  ];
  let body = '';
  lines.forEach(([k, v], i) => {
    const y = 112 + i * 30;
    body += `<g class="fade" style="animation-delay:${(i * 0.12).toFixed(2)}s">
<text x="32" y="${y}" font-size="13" fill="${t.red}">[${esc(k)}]</text>
<text x="190" y="${y}" font-size="13.5" fill="${t.text}">${esc(v.length > 78 ? `${v.slice(0, 77)}…` : v)}</text>
</g>`;
  });
  const tailY = 112 + lines.length * 30;
  body += `<text x="32" y="${tailY}" font-size="13.5" fill="${t.muted}">$</text>${cursor(52, tailY, t)}`;
  return card({
    height, command: 'tail -f now.log', t, body,
    label: `Now: ${lines.map(([k, v]) => `${k}: ${v}`).join('; ')}`,
  });
}
