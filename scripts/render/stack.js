/** Stack tiles: monochrome red square glyph (2-letter monogram) + name. */
import { card, esc } from '../lib/svg.js';
import { config } from '../config.js';

const COLS = 5;
const TILE_W = 152;
const TILE_H = 62;
const GAP = 12;
const rows = Math.ceil(config.stack.length / COLS);
export const height = 84 + rows * (TILE_H + GAP) + 20;

/** Deterministic mini pixel glyph from the name's letters (5x5). */
function glyph(name, x, y, t) {
  let seed = 0;
  for (const ch of name) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  let out = '';
  for (let r = 0; r < 5; r++) {
    for (let c = 0; c < 5; c++) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      if ((seed >> 16) % 3 === 0) {
        out += `<rect x="${x + c * 6}" y="${y + r * 6}" width="5" height="5" fill="${t.red}"/>`;
      }
    }
  }
  return out;
}

/** @param {object} _data @param {object} t theme */
export function renderStack(_data, t) {
  let body = '';
  config.stack.forEach((name, i) => {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const x = 32 + col * (TILE_W + GAP);
    const y = 84 + row * (TILE_H + GAP);
    const mono = name.replace(/[^A-Za-z0-9+#]/g, '').slice(0, 2).toUpperCase();
    const nameSvg = name.length > 13
      ? name.split(' ').map((part, li) =>
          `<text x="${x + 56}" y="${y + 40 + li * 15}" font-size="11.5" fill="${t.muted}">${esc(part)}</text>`).join('')
      : `<text x="${x + 56}" y="${y + 48}" font-size="11.5" fill="${t.muted}">${esc(name)}</text>`;
    body += `
<g class="fade" style="animation-delay:${(i * 0.04).toFixed(2)}s">
<rect x="${x}" y="${y}" width="${TILE_W}" height="${TILE_H}" fill="${t.surface}" stroke="${t.border}"/>
<rect x="${x}" y="${y}" width="4" height="${TILE_H}" fill="${t.red}"/>
${glyph(name, x + 14, y + 16, t)}
<text x="${x + 56}" y="${y + 26}" font-size="13" font-weight="bold" fill="${t.text}">${esc(mono)}</text>
${nameSvg}
</g>`;
  });
  return card({
    height, command: `ls ~/stack | wc -l  # ${config.stack.length}`, t, body,
    label: `Tech stack (${config.stack.length}): ${config.stack.join(', ')}`,
  });
}
