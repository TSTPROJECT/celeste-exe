# Tiles QA renders into contact sheets. usage: python tools/sheet.py <dir> <width> <cols> <tileWidth>
import sys, glob, os
from PIL import Image
d, w, cols, tw = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
files = sorted(glob.glob(os.path.join(d, f"*-{w}.jpg")))
ims = [Image.open(f) for f in files]
th = round(ims[0].height * tw / ims[0].width); g = 8; per = cols * (2 if int(w) > 700 else 1) * 2
for s in range(0, len(ims), per):
    part = ims[s:s + per]; rows = (len(part) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * g, rows * th + (rows + 1) * g), (40, 44, 60))
    for i, im in enumerate(part): sheet.paste(im.resize((tw, th), Image.LANCZOS), (g + (i % cols) * (tw + g), g + (i // cols) * (th + g)))
    out = os.path.join(d, f"sheet-{w}-{s // per + 1}.jpg"); sheet.save(out, quality=82); print(out, sheet.size, [os.path.basename(f) for f in files[s:s + per]])
