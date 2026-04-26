from pathlib import Path
from PIL import Image

base = Path(__file__).resolve().parent.parent.parent
in_path = base / "backend" / "src" / "main" / "resources" / "static" / "logo-nobg.png"
out_path = base / "backend" / "src" / "main" / "resources" / "static" / "logo-fit.png"

im = Image.open(in_path).convert("RGBA")
bbox = im.getbbox() or (0, 0, im.width, im.height)

# Crop to content
cropped = im.crop(bbox)

# Remove outer border (e.g., circle line) by cropping 10px from each side
border_width = 10
cropped = cropped.crop((border_width, border_width, cropped.width - border_width, cropped.height - border_width))

# Target size inside the circle (fill the whole canvas)
size = 200
resized = cropped.resize((size, size), Image.LANCZOS)

# Center in a square canvas with transparent background
canvas = Image.new("RGBA", (200, 200), (0, 0, 0, 0))

x = (200 - size) // 2
y = (200 - size) // 2
canvas.paste(resized, (x, y), resized)

canvas.save(out_path)
print(f"Saved fitted logo: {out_path}")
