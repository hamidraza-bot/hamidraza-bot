/**
 * Hero: dithered red square-grid portrait + dot-matrix name +
 * verbatim LinkedIn headline tagline (wrapped, never truncated).
 */
import { card, esc, wrap, cursor, W } from '../lib/svg.js';
import { matrixText } from '../matrix-font.js';
import { renderPortrait } from '../portrait.js';
import { config } from '../config.js';

export const height = 448;

/**
 * @param {{portrait: object}} data
 * @param {object} t theme
 */
export function renderHero(data, t) {
  const cell = 6;
  const portrait = renderPortrait(data.portrait, 32, 32, cell, t.scale, t.bg === '#f4efe6');
  const pw = data.portrait.cols * (cell + 1);
  const x = 32 + pw + 40;

  const name1 = matrixText('HAMID', x, 76, 9, t.text, { stagger: 0.06 });
  const name2 = matrixText('RAZA', x, 76 + name1.height + 14, 9, t.red, { stagger: 0.06 });
  // 1-frame glitch layer: offset copy flashing briefly every ~8s.
  const glitch = `<g opacity="0" transform="translate(3,0)">${matrixText('HAMID', x, 76, 9, t.redGlow).svg}${matrixText('RAZA', x, 76 + name1.height + 14, 9, t.redGlow).svg}<animate attributeName="opacity" values="0;0;0.85;0;0;0.6;0" keyTimes="0;0.9;0.905;0.92;0.93;0.935;1" dur="8s" repeatCount="indefinite"/></g>`;

  const tagY = 76 + name1.height * 2 + 48;
  const tagLines = wrap(config.tagline, 56);
  const tagSvg = tagLines
    .map((line, i) =>
      `<text class="fade" style="animation-delay:${(0.5 + i * 0.12).toFixed(2)}s" x="${x}" y="${tagY + i * 22}" font-size="13.5" fill="${t.muted}">${esc(line)}</text>`)
    .join('\n');

  const metaY = tagY + tagLines.length * 22 + 26;
  const body = `
<rect x="24" y="24" width="${pw + 16}" height="${data.portrait.rows * (cell + 1) + 16}" fill="${t.surface}" stroke="${t.border}"/>
${portrait}
<text class="fade" x="${x}" y="56" font-size="14" fill="${t.muted}">$ whoami</text>
${name1.svg}
${name2.svg}
${glitch}
${tagSvg}
<g class="fade" style="animation-delay:.9s">
<rect class="pulse" x="${x}" y="${metaY - 10}" width="10" height="10" fill="${t.red}"/>
<text x="${x + 20}" y="${metaY}" font-size="13.5" fill="${t.text}">${esc(config.location)} · ${esc(config.status)}</text>
</g>
<text class="fade" style="animation-delay:1s" x="${x}" y="${metaY + 30}" font-size="13.5" fill="${t.muted}">github.com/${esc(config.username)}</text>
${cursor(x + 13.5 * 0.62 * (config.username.length + 11), metaY + 30, t)}
<rect x="0" y="${height - 6}" width="${W}" height="6" fill="${t.red}"/>`;

  return card({
    height, command: 'whoami', header: false, t, body,
    label: `${config.name} — ${config.tagline}. ${config.location}. ${config.status}.`,
  });
}
