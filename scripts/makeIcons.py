#!/usr/bin/env python3
"""Generate muslingo app icon (1024x1024 PNG) with PIL: gradient rounded
square, open book and a star. No emoji involved."""
import math
import os
from PIL import Image, ImageDraw

SIZE = 1024
img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))

# vertical-diagonal gradient indigo -> cyan
top = (79, 70, 229)
bottom = (6, 182, 212)
gradient = Image.new("RGBA", (SIZE, SIZE))
gp = gradient.load()
for y in range(SIZE):
    for x in range(0, SIZE, 4):
        t = (x + y) / (2 * SIZE)
        color = tuple(int(top[i] + (bottom[i] - top[i]) * t) for i in range(3)) + (255,)
        for dx in range(4):
            if x + dx < SIZE:
                gp[x + dx, y] = color

mask = Image.new("L", (SIZE, SIZE), 0)
md = ImageDraw.Draw(mask)
md.rounded_rectangle([24, 24, SIZE - 24, SIZE - 24], radius=210, fill=255)
img.paste(gradient, (0, 0), mask)

d = ImageDraw.Draw(img)
white = (255, 255, 255, 255)
# open book: two page shapes
cx, top_y, bot_y = SIZE // 2, 330, 730
left = [(cx, top_y + 60), (cx - 300, top_y), (cx - 300, bot_y - 60), (cx, bot_y)]
right = [(cx, top_y + 60), (cx + 300, top_y), (cx + 300, bot_y - 60), (cx, bot_y)]
d.polygon(left, fill=white)
d.polygon(right, fill=(226, 232, 255, 255))
d.line([(cx, top_y + 60), (cx, bot_y)], fill=(79, 70, 229, 255), width=14)
# text lines on pages
line_color = (99, 102, 241, 255)
for i in range(4):
    y = top_y + 130 + i * 78
    d.line([(cx - 245, y - 18), (cx - 55, y + 22)], fill=line_color, width=26)
    d.line([(cx + 55, y + 22), (cx + 245, y - 18)], fill=line_color, width=26)
# star above the book
sx, sy, r_out, r_in = cx, 215, 95, 40
points = []
for i in range(10):
    r = r_out if i % 2 == 0 else r_in
    angle = -math.pi / 2 + i * math.pi / 5
    points.append((sx + r * math.cos(angle), sy + r * math.sin(angle)))
d.polygon(points, fill=(253, 224, 71, 255))

out_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src-tauri", "icons")
os.makedirs(out_dir, exist_ok=True)
out_path = os.path.join(out_dir, "icon.png")
img.save(out_path)
print("wrote", out_path, img.size)
