"""Make the WebP copies of article pictures that scripts/generate.mjs links with <picture>.

For each content/images/<name>.jpg (or .png) it writes content/images/webp/<name>-480.webp,
-800.webp and -1200.webp, skipping copies that are already newer than the original.
Run it after adding or replacing a picture:  python3 scripts/webp.py   (needs Pillow)
A picture without its WebP copies is still shown, as JPEG only.
"""
import os
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "content", "images")
OUT = os.path.join(ROOT, "webp")
WIDTHS = (480, 800, 1200)
os.makedirs(OUT, exist_ok=True)
made = 0
for name in sorted(os.listdir(ROOT)):
    base, ext = os.path.splitext(name)
    if ext.lower() not in (".jpg", ".jpeg", ".png"):
        continue
    src = os.path.join(ROOT, name)
    todo = [w for w in WIDTHS if not os.path.exists(p := os.path.join(OUT, f"{base}-{w}.webp")) or os.path.getmtime(p) < os.path.getmtime(src)]
    if not todo:
        continue
    im = Image.open(src).convert("RGB")
    for w in todo:
        h = round(im.height * w / im.width)
        im.resize((w, h), Image.LANCZOS).save(os.path.join(OUT, f"{base}-{w}.webp"), "WEBP", quality=78, method=6)
        made += 1
print(f"{made} WebP file(s) written to content/images/webp/")
