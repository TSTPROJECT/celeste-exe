# One-off patch: third artwork (small Celeste with a flower) at the ending + favicon, and the soundtrack wiring.
import io, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), "..")
src = Image.open(os.path.join(ROOT, "assets-source", "incoming-3", "celeste-3.png")).convert("RGBA")
l, t, r, b = src.getchannel("A").getbbox()
pad = 40
art = src.crop((l - pad, t - pad, r + pad, b + pad))  # whole figure, nothing cut, proportions kept
out = os.path.join(ROOT, "site", "assets", "img")
for w in (640, 320):
    im = art.resize((w, round(art.height * w / art.width)), Image.LANCZOS)
    im.save(os.path.join(out, f"chibi-{w}.webp"), quality=88, method=6)
    print("chibi", w, im.size)
side = art.width  # square from the top = hair, face, flower
icon = art.crop((0, 0, side, side)).resize((96, 96), Image.LANCZOS)
icon.save(os.path.join(out, "icon-96.png"))
size640 = (640, round(art.height * 640 / art.width))

os.chdir(os.path.join(ROOT, "site"))


def patch(path, pairs):
    s = io.open(path, encoding="utf-8").read()
    for a, b2 in pairs:
        assert a in s, a[:60]
        s = s.replace(a, b2)
    io.open(path, "w", encoding="utf-8", newline="\n").write(s)


patch("index.html", [
    ('    <img class="takeover__bug" src="assets/img/bug-200.webp" width="200" height="349" alt="" loading="lazy" decoding="async">',
     '    <img class="takeover__chibi" src="assets/img/chibi-640.webp" srcset="assets/img/chibi-320.webp 320w, assets/img/chibi-640.webp 640w" sizes="(max-width: 900px) 150px, 280px" '
     f'width="{size640[0]}" height="{size640[1]}" alt="เซเลสตัวเล็ก ยิ้มและถือดอกไม้" loading="lazy" decoding="async">'),
    ("<title>CELESTE.EXE", '<link rel="icon" type="image/png" href="assets/img/icon-96.png">\n<title>CELESTE.EXE'),
])
patch("js/audio.js", [
    ("let ctx = null,", "import { music } from './music.js';\nlet ctx = null,"),
    ("master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);",
     "master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);\n  music.init(ctx, master);"),
    ("    on = next;", "    on = next;\n    if (next) music.start(); else music.stop();"),
    ("export const sound = {", "export const sound = {\n  depth(p) { music.depth(p); },"),
])
patch("js/main.js", [
    ("ticking = false; updateHost(); updateStills(); drawCord(); });",
     "ticking = false; updateHost(); updateStills(); drawCord(); sound.depth(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)); });"),
])
CSS = """
/* third artwork: small Celeste with a flower waits beside the credits */
.takeover__chibi { position: absolute !important; right: calc(var(--m) - 10px); bottom: 5svh; width: min(280px, 22vw); height: auto; z-index: 3 !important; animation: float 5s ease-in-out infinite; }
@media (max-width: 900px) { .takeover__chibi { width: 150px; right: 6px; bottom: 30px; } }
.lite .takeover__chibi { animation: none; }
"""
with io.open("css/styles.css", "a", encoding="utf-8", newline="\n") as f:
    f.write(CSS)
print("patched")
