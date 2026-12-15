/** Streak: 53x7 contribution grid in the red scale + streak counters. */
import { card, esc, countUp } from '../lib/svg.js';

const CELL = 12;
const STEP = CELL + 3;
export const height = 84 + 18 + 7 * STEP + 44 + 20;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['', 'Mon', '', 'Wed', '', 'Fri', ''];

/**
 * @param {{contributions: ?{days:{date:string,level:number}[],current:number,longest:number,total:number}}} data
 * @param {object} t theme
 */
export function renderStreak(data, t) {
  const c = data.contributions;
  if (!c || !c.days.length) {
    return card({
      height: 180, command: 'git log --since="1 year ago" --oneline | wc -l', t,
      body: `<text x="32" y="110" font-size="14" fill="${t.muted}">contribution data unavailable at build time</text>`,
      label: 'Contribution streak: data unavailable',
    });
  }
  // Align to weeks: first column starts on the Sunday on/before first day.
  const days = c.days.slice(-371);
  const first = new Date(`${days[0].date}T00:00:00Z`);
  const offset = first.getUTCDay();
  const gridX = 64;
  const gridY = 108;
  let body = '';

  DAYS.forEach((d, i) => {
    if (d) body += `<text x="32" y="${gridY + i * STEP + 10}" font-size="10.5" fill="${t.muted}">${d}</text>`;
  });

  let lastMonth = -1;
  days.forEach((d, i) => {
    const pos = i + offset;
    const col = Math.floor(pos / 7);
    const row = pos % 7;
    const date = new Date(`${d.date}T00:00:00Z`);
    if (row === 0 && date.getUTCMonth() !== lastMonth) {
      lastMonth = date.getUTCMonth();
      body += `<text x="${gridX + col * STEP}" y="${gridY - 8}" font-size="10.5" fill="${t.muted}">${MONTHS[lastMonth]}</text>`;
    }
    body += `<rect class="fade" style="animation-delay:${(col * 0.012).toFixed(3)}s" x="${gridX + col * STEP}" y="${gridY + row * STEP}" width="${CELL}" height="${CELL}" fill="${t.scale[d.level]}"><title>${esc(d.date)}: level ${d.level}</title></rect>`;
  });

  const statsY = gridY + 7 * STEP + 40;
  const stat = (x, value, label) => `
<text x="${x}" y="${statsY - 26}" font-size="12" fill="${t.muted}">${esc(label)}</text>
${countUp(value, x, statsY + 6, t, 28)}`;
  body += stat(64, c.total, 'contributions / year');
  body += stat(360, c.current, 'current streak (days)');
  body += stat(640, c.longest, 'longest streak (days)');

  return card({
    height, command: 'git log --since="1 year ago" --oneline | wc -l', t, body,
    label: `Contributions: ${c.total} in the last year, current streak ${c.current} days, longest ${c.longest} days`,
  });
}
