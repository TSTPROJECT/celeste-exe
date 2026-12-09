# Makes web copies of the original art (resize/crop only) and self-hosts the three font families.
import io, os, re, sys, urllib.request
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets-source"); IMG = os.path.join(ROOT, "site", "assets", "img"); FONTS = os.path.join(ROOT, "site", "assets", "fonts")
a = Image.open(os.path.join(SRC, "celeste-standing.png")); b = Image.open(os.path.join(SRC, "celeste-reclining.png"))
A = a.crop(a.getchannel("A").getbbox()); B = b.crop(b.getchannel("A").getbbox())
def out(im, w, name, q=86):
    h = round(im.height * w / im.width); im.resize((w, h), Image.LANCZOS).save(os.path.join(IMG, name + ".webp"), "WEBP", quality=q, method=6); print(name, w, h, os.path.getsize(os.path.join(IMG, name + ".webp")) // 1024, "kB")
for w in (1400, 800): out(A, w, f"standing-{w}")
for w in (2200, 1200): out(B, w, f"reclining-{w}")
head = a.crop((820, 150, 2380, 1750)); out(head, 1000, "head-1000"); out(head, 600, "head-600")
bug = a.crop((2120, 3560, 2460, 3990)); out(bug.crop(bug.getchannel("A").getbbox()), 200, "bug-200", 90)
out(a.crop((535, 150, 2593, 2300)), 700, "upper-700")
if "--fonts" in sys.argv:
    UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36"}
    url = "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@96,87.5,800&family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans+Thai:wght@400;600&display=swap"
    css = urllib.request.urlopen(urllib.request.Request(url, headers=UA)).read().decode("utf-8")
    blocks = re.findall(r"/\* ([\w-]+) \*/\s*(@font-face\s*{[^}]+})", css); keep = []; n = 0
    for subset, block in blocks:
        if subset not in ("latin", "thai"): continue
        fam = re.search(r"font-family: '([^']+)'", block).group(1); wght = re.search(r"font-weight: (\d+)", block).group(1)
        if fam == "IBM Plex Sans Thai" and subset == "latin": pass
        src = re.search(r"url\((https://[^)]+\.woff2)\)", block).group(1)
        fn = f"{fam.lower().replace(' ', '-')}-{wght}-{subset}.woff2"
        data = urllib.request.urlopen(urllib.request.Request(src, headers=UA)).read(); open(os.path.join(FONTS, fn), "wb").write(data); n += 1
        keep.append(re.sub(r"url\(https://[^)]+\)", f"url(../assets/fonts/{fn})", block)); print(fn, len(data) // 1024, "kB")
    io.open(os.path.join(ROOT, "site", "css", "fonts.css"), "w", encoding="utf-8", newline="\n").write("/* Self-hosted: Bricolage Grotesque, IBM Plex Mono, IBM Plex Sans Thai (SIL Open Font License) */\n" + "\n".join(keep) + "\n")
    print("fonts", n)
