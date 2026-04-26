from pathlib import Path
from PIL import Image
import colorsys

base = Path(__file__).resolve().parent.parent.parent
in_path = base / "backend" / "src" / "main" / "resources" / "static" / "d4255da7-8dcc-4636-a008-275fba84d0ae.jpg"
out_path = base / "backend" / "src" / "main" / "resources" / "static" / "logo-nobg.png"

im = Image.open(in_path).convert("RGBA")
px = im.load()
width, height = im.size

for y in range(height):
    for x in range(width):
        r, g, b, a = px[x, y]
        rn, gn, bn = r / 255.0, g / 255.0, b / 255.0
        h, l, s = colorsys.rgb_to_hls(rn, gn, bn)
        # Remove light / low-saturation regions (background & circle)
        if (r > 235 and g > 235 and b > 235) or (l > 0.88 and s < 0.28):
            px[x, y] = (r, g, b, 0)
        else:
            px[x, y] = (r, g, b, 255)

im.save(out_path)
print(f"Saved {out_path}")
