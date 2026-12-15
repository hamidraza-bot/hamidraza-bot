#!/usr/bin/env python3
"""Photo -> Floyd-Steinberg dithered grid, 5 levels. Emits JSON to stdout.

Usage: portrait.py <photo> <cols> <rows>
Output: {"cols":N,"rows":N,"grid":[[level 0-4, ...], ...]}
Level 4 = brightest (most red), 0 = background.
"""
import json
import sys

from PIL import Image, ImageEnhance, ImageOps


def main() -> None:
    path, cols, rows = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    img = Image.open(path).convert("L")
    # Crop to target aspect, biased to the top (faces live in the top half).
    target = cols / rows
    w, h = img.size
    if w / h > target:
        new_w = int(h * target)
        left = (w - new_w) // 2
        img = img.crop((left, 0, left + new_w, h))
    else:
        new_h = int(w / target)
        img = img.crop((0, 0, w, new_h))
    img = img.resize((cols, rows), Image.LANCZOS)
    img = ImageOps.autocontrast(img, cutoff=1)
    img = ImageEnhance.Contrast(img).enhance(1.15)
    # Gamma > 1 darkens mid-tones so the face highlights carry the red
    # and the background falls back instead of glowing.
    img = img.point(lambda v: int(255 * (v / 255) ** 1.7))

    px = [[float(img.getpixel((x, y))) for x in range(cols)] for y in range(rows)]
    levels = [0, 64, 128, 192, 255]
    grid = [[0] * cols for _ in range(rows)]
    for y in range(rows):
        for x in range(cols):
            old = px[y][x]
            new = min(levels, key=lambda lv: abs(lv - old))
            grid[y][x] = levels.index(new)
            err = old - new
            # Floyd-Steinberg error diffusion
            if x + 1 < cols:
                px[y][x + 1] += err * 7 / 16
            if y + 1 < rows:
                if x > 0:
                    px[y + 1][x - 1] += err * 3 / 16
                px[y + 1][x] += err * 5 / 16
                if x + 1 < cols:
                    px[y + 1][x + 1] += err * 1 / 16
    json.dump({"cols": cols, "rows": rows, "grid": grid}, sys.stdout)


if __name__ == "__main__":
    main()
