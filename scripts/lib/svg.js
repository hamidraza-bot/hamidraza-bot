/**
 * Shared SVG helpers. Every card is a pure function: (data, theme) -> string.
 * GitHub-sanitizer safe: no scripts, no foreignObject, no external refs.
 */
import tokens from '../../tokens.json' with { type: 'json' };

export const W = tokens.cardWidth;
export const FONT = tokens.font;

/** @param {string} s @returns {string} XML-escaped text */
export const esc = (s) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** @param {'dark'|'light'} mode */
export const theme = (mode) => tokens[mode];

/**
 * Animation stylesheet shared by all cards.
 * Classes: .fade (staggered assemble), .blink (cursor), .scan (CRT sweep),
 * .pulse (status dot). Reduced-motion disables everything.
 * @param {object} t theme tokens
 */
export function styleBlock(t) {
  return `<style>
text{font-family:${FONT}}
.fade{animation:assemble .5s ease backwards}
@keyframes assemble{from{opacity:0}to{opacity:1}}
.blink{animation:blink 1.1s steps(1) infinite}
@keyframes blink{0%,55%{opacity:1}56%,100%{opacity:0}}
.scan{animation:scan 7s linear infinite}
@keyframes scan{from{transform:translateY(-80px)}to{transform:translateY(1200px)}}
.pulse{animation:pulse 1.8s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
@media (prefers-reduced-motion:reduce){
.fade,.blink,.scan,.pulse{animation:none!important}
.fade{opacity:1}
}
</style>`;
}

/**
 * Card shell: background, border, scanline, section header
 * (red square + terminal command), then body content.
 * @param {object} o
 * @param {number} o.height viewBox height
 * @param {string} o.command e.g. "git log --graph"
 * @param {string} o.label aria-label
 * @param {object} o.t theme
 * @param {string} o.body inner SVG
 * @param {boolean} [o.header] show section header (default true)
 */
export function card({ height, command, label, t, body, header = true }) {
  const head = header
    ? `<g class="fade"><rect x="32" y="30" width="12" height="12" fill="${t.red}"/>
<text x="56" y="42" font-size="15" fill="${t.muted}">$</text>
<text x="74" y="42" font-size="15" font-weight="bold" fill="${t.text}">${esc(command)}</text>
<rect x="32" y="56" width="${W - 64}" height="1" fill="${t.border}"/></g>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${height}" viewBox="0 0 ${W} ${height}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
${styleBlock(t)}
<rect width="${W}" height="${height}" fill="${t.bg}"/>
<rect x="0.5" y="0.5" width="${W - 1}" height="${height - 1}" fill="none" stroke="${t.border}"/>
${head}
${body}
<rect class="scan" x="0" y="0" width="${W}" height="56" fill="${t.red}" opacity="0.035"/>
</svg>
`;
}

/** Blinking block cursor after text at x,y. */
export const cursor = (x, y, t, size = 14) =>
  `<rect class="blink" x="${x}" y="${y - size + 3}" width="${size * 0.62}" height="${size}" fill="${t.red}"/>`;

/**
 * Word-wrap plain text to a max character count per line.
 * @param {string} text @param {number} max @returns {string[]}
 */
export function wrap(text, max) {
  const words = String(text).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max && line) {
      lines.push(line);
      line = w;
    } else {
      line = (line + ' ' + w).trim();
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Animated count-up number without JS: stacked values cross-fading
 * via SMIL opacity keyframes, landing on the real value.
 * @param {number} value @param {number} x @param {number} y
 * @param {object} t theme @param {number} [size]
 */
export function countUp(value, x, y, t, size = 30) {
  const steps = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(value * f));
  const dur = 1.4;
  const parts = steps.map((v, i) => {
    const start = (i / steps.length) * dur;
    const end = ((i + 1) / steps.length) * dur;
    const isLast = i === steps.length - 1;
    if (isLast) {
      // Base opacity 1 so static renderers show the real value;
      // SMIL holds it hidden until the count reaches it.
      const frac = (start / dur).toFixed(3);
      return `<text x="${x}" y="${y}" font-size="${size}" font-weight="bold" fill="${t.text}">${v.toLocaleString('en-US')}<animate attributeName="opacity" values="0;0;1" keyTimes="0;${frac};1" begin="0s" dur="${dur}s" fill="freeze"/></text>`;
    }
    const anim = `<animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.02;0.9;1" begin="${start.toFixed(2)}s" dur="${(end - start).toFixed(2)}s" fill="freeze"/>`;
    return `<text x="${x}" y="${y}" font-size="${size}" font-weight="bold" fill="${t.text}" opacity="0">${v.toLocaleString('en-US')}${anim}</text>`;
  });
  return parts.join('\n');
}

/**
 * Pixel bar: row of squares filled to a fraction, red scale.
 * @param {number} x @param {number} y @param {number} cells total squares
 * @param {number} frac 0..1 @param {object} t @param {number} [cell]
 */
export function pixelBar(x, y, cells, frac, t, cell = 12) {
  const filled = Math.round(cells * Math.max(0, Math.min(1, frac)));
  let out = '';
  for (let i = 0; i < cells; i++) {
    const level = i < filled ? 2 + Math.round((i / Math.max(1, cells - 1)) * 2) : 0;
    const delay = (i * 0.018).toFixed(3);
    out += `<rect class="fade" style="animation-delay:${delay}s" x="${x + i * (cell + 3)}" y="${y}" width="${cell}" height="${cell}" fill="${t.scale[level]}"/>`;
  }
  return out;
}
