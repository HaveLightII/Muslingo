#!/usr/bin/env python3
"""Generate muslingo app icon (1024x1024 PNG) with Pillow.

Design: a bold geometric letter M whose two stems read as the covers of an
open book, with a small four-point spark above the center notch. Flat colors
only (indigo-to-cyan gradient background matching the app accent colors,
white foreground, yellow spark), no text. The foreground stays inside the
central ~66% safe zone so Android adaptive-icon masks do not crop it.
The icon corners are rounded with a radius of 18% of the icon size and
transparent outside the rounded rectangle.
Run `npx tauri icon src-tauri/icons/icon.png` afterwards to generate the
full icon set (Android mipmap, Linux, Windows, iOS).
"""
import math
import os
from PIL import Image, ImageDraw

SIZE = 1024
SCALE = 4
S = SIZE * SCALE

top = (79, 70, 229)      # #4f46e5 app accent
bottom = (6, 182, 212)   # #06b6d4 app accent2
gradient = Image.new("RGBA", (S, S))
gp = gradient.load()
step = 8 * SCALE
for y in range(0, S, step):
    for x in range(0, S, step):
        t = (x + y) / (2 * S)
        color = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)) + (255,)
        for dy in range(step):
            for dx in range(step):
                if x + dx < S and y + dy < S:
                    gp[x + dx, y + dy] = color

img = gradient
d = ImageDraw.Draw(img)
white = (255, 255, 255, 255)
yellow = (253, 224, 71, 255)

def pt(x, y):
    return (x * SCALE, y * SCALE)

# Geometric M / open book, x 300-724, y 330-700 (inside central safe zone)
m_shape = [pt(300, 700), pt(300, 330), pt(402, 330), pt(512, 522),
           pt(622, 330), pt(724, 330), pt(724, 700), pt(632, 700),
           pt(632, 468), pt(512, 652), pt(392, 468), pt(392, 700)]
d.polygon(m_shape, fill=white)

# Four-point spark above the center notch
cx, cy, r_out, r_in = 512, 248, 72, 22
spark = []
for i in range(8):
    r = r_out if i % 2 == 0 else r_in
    angle = -math.pi / 2 + i * math.pi / 4
    spark.append(pt(cx + r * math.cos(angle), cy + r * math.sin(angle)))
d.polygon(spark, fill=yellow)

mask = Image.new("L", (S, S), 0)
maskDraw = ImageDraw.Draw(mask)
maskDraw.rounded_rectangle([0, 0, S - 1, S - 1], radius=round(S * 0.18), fill=255)
img.putalpha(mask)

img = img.resize((SIZE, SIZE), Image.LANCZOS)
out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src-tauri", "icons")
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "icon.png")
img.save(out_path)
print("wrote", out_path, img.size)
