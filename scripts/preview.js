/**
 * Render PNG previews of every card via Python cairosvg.
 * Tries `python3 -m cairosvg`, then the local venv at /tmp/svgvenv.
 * If neither works, prints guidance and exits non-zero.
 */
import { execFileSync } from 'node:child_process';
import { readdirSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
mkdirSync(join(root, 'preview'), { recursive: true });

const candidates = ['python3', '/tmp/svgvenv/bin/python'];
let python = null;
for (const candidate of candidates) {
  try {
    execFileSync(candidate, ['-c', 'import cairosvg'], { stdio: 'pipe' });
    python = candidate;
    break;
  } catch { /* try next */ }
}
if (!python) {
  console.error('[preview] cairosvg not available. Install: python3 -m venv /tmp/svgvenv && /tmp/svgvenv/bin/pip install cairosvg');
  process.exit(1);
}

const script = `
import cairosvg, glob, os, sys
root = sys.argv[1]
for svg in sorted(glob.glob(os.path.join(root, 'assets', '*.svg'))):
    name = os.path.splitext(os.path.basename(svg))[0]
    out = os.path.join(root, 'preview', name + '.png')
    cairosvg.svg2png(url=svg, write_to=out, scale=1.5)
    print('[preview]', out)
`;
execFileSync(python, ['-c', script, root], { stdio: 'inherit' });
console.log(`[preview] ${readdirSync(join(root, 'preview')).length} PNGs in preview/`);
