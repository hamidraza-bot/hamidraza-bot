/**
 * Image -> dithered square grid via Python PIL (child_process).
 * Result is cached to data/portrait.json so builds stay fast/offline.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
export const PORTRAIT_COLS = 42;
export const PORTRAIT_ROWS = 50;

/**
 * @param {string} photoPath relative to project root
 * @param {boolean} [force] regenerate even if cache exists
 * @returns {{cols:number, rows:number, grid:number[][]}}
 */
export function getPortrait(photoPath, force = false) {
  const cache = join(root, 'data', 'portrait.json');
  if (!force && existsSync(cache)) {
    return JSON.parse(readFileSync(cache, 'utf8'));
  }
  const out = execFileSync(
    'python3',
    [join(root, 'scripts', 'portrait.py'), join(root, photoPath),
     String(PORTRAIT_COLS), String(PORTRAIT_ROWS)],
    { encoding: 'utf8', maxBuffer: 4 * 1024 * 1024 },
  );
  const data = JSON.parse(out);
  writeFileSync(cache, JSON.stringify(data));
  return data;
}

/**
 * Render the grid as run-merged rects (keeps SVG small).
 * Level 0 cells are skipped (background shows through).
 * @param {{grid:number[][]}} portrait
 * @param {number} x @param {number} y @param {number} cell px per square
 * @param {string[]} scale 5-level red scale
 * @returns {string} SVG group
 */
export function renderPortrait(portrait, x, y, cell, scale, invert = false) {
  const step = cell + 1;
  let svg = '';
  portrait.grid.forEach((row, ry) => {
    let runStart = -1;
    let runLevel = 0;
    const flush = (endX) => {
      if (runStart < 0) return;
      const w = (endX - runStart) * step - 1;
      const fill = scale[invert ? 4 - runLevel : runLevel];
      svg += `<rect x="${x + runStart * step}" y="${y + ry * step}" width="${w}" height="${cell}" fill="${fill}"/>`;
      runStart = -1;
    };
    row.forEach((level, rx) => {
      // Dark theme: level 0 = background, skip. Light theme: render all.
      if (!invert && level === 0) { flush(rx); return; }
      if (runStart >= 0 && level !== runLevel) flush(rx);
      if (runStart < 0) { runStart = rx; runLevel = level; }
    });
    flush(row.length);
  });
  return `<g class="fade" style="animation-delay:.15s">${svg}</g>`;
}
