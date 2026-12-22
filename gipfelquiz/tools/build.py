"""Build the Gipfelquiz from src/.

Usage: python3 tools/build.py OUT_DIR [DATA_HTML]

Writes OUT_DIR/gipfelquiz-artifact.html (the page published on claude.ai) and
OUT_DIR/Gipfelquiz.html (the offline file with its own <html>/<head>).
Photos, picture credits and the QR code are not kept as separate files: they
come from the data block of an earlier build (DATA_HTML, default: the offline
file in this folder), so every build carries them on.
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "dist")
DATA_HTML = sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, "Gipfelquiz.html")

def src(name):
    with open(os.path.join(ROOT, "src", name), encoding="utf-8") as f:
        return f.read()

def opt(name):
    return src(name) if os.path.exists(os.path.join(ROOT, "src", name)) else ""

with open(DATA_HTML, encoding="utf-8") as f:
    old = f.read()
i = old.find("window.__IMG = ")
j = old.find("</script>", i)
if i < 0 or j < 0:
    sys.exit("no data block (window.__IMG) found in " + DATA_HTML)
data = old[i:j].rstrip("\n")

css = "\n".join(x for x in [src("style.css"), src("style_v2.css"), src("style_v3.css"), opt("style_v4.css")] if x)
questions = "\n".join(x for x in [src("questions.js"), src("questions_more.js"), opt("questions_v4.js")] if x)
extra = "\n".join(x for x in [src("live.js"), src("game_fx.js"), opt("v4.js")] if x)
app = src("app.js").replace("/*__LIVE__*/", extra)
html = (src("shell.html").replace("/*__CSS__*/", css).replace("/*__DATA__*/", data)
        .replace("/*__QUESTIONS__*/", questions).replace("/*__APP__*/", app))

os.makedirs(OUT, exist_ok=True)
with open(os.path.join(OUT, "gipfelquiz-artifact.html"), "w", encoding="utf-8") as f:
    f.write(html)
cut = html.index("</style>") + len("</style>")
offline = ('<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
           '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}[hidden]{display:none!important}</style>\n'
           + html[:cut] + "\n</head><body>\n" + html[cut:] + "\n</body></html>\n")
with open(os.path.join(OUT, "Gipfelquiz.html"), "w", encoding="utf-8") as f:
    f.write(offline)
print("built", OUT, "%.2f MB" % (len(html.encode()) / 1e6))
