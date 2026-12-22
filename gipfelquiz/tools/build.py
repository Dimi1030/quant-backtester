"""Build the Gipfelquiz from src/.

Usage: python3 tools/build.py OUT_DIR [DATA_HTML] [--docs DOCS_DIR]

Writes
  OUT_DIR/gipfelquiz-artifact.html  page published on claude.ai (live mode through the `room` capability)
  OUT_DIR/Gipfelquiz.html           offline file, everything in one file (live mode through the relay when online)
  DOCS_DIR/                         the web app for GitHub Pages (default: <repo>/docs): index.html,
                                    pictures as files, fonts, icons, manifest and service worker

Photos, picture credits and the QR code of the artifact are not kept as separate files: they come
from the data block of an earlier build (DATA_HTML, default: the offline file in this folder), so
every build carries them on.
"""
import base64
import hashlib
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(ROOT)
APP_URL = "https://dimi1030.github.io/quant-backtester/"

args = list(sys.argv[1:])
docs = os.path.join(REPO, "docs")
if "--docs" in args:
    k = args.index("--docs")
    docs = os.path.abspath(args[k + 1])
    del args[k:k + 2]
OUT = args[0] if args else os.path.join(ROOT, "dist")
DATA_HTML = args[1] if len(args) > 1 else os.path.join(ROOT, "Gipfelquiz.html")


def read(*parts, mode="r"):
    path = os.path.join(ROOT, *parts)
    if "b" in mode:
        with open(path, "rb") as f:
            return f.read()
    with open(path, encoding="utf-8") as f:
        return f.read()


def src(name):
    return read("src", name)


def opt(name):
    return src(name) if os.path.exists(os.path.join(ROOT, "src", name)) else ""


def write(path, content, binary=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    if binary:
        with open(path, "wb") as f:
            f.write(content)
    else:
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)


# ---------- data block of the earlier build: pictures, credits, QR code ----------
with open(DATA_HTML, encoding="utf-8") as f:
    old = f.read()
i = old.find("window.__IMG = ")
j = old.find("</script>", i)
if i < 0 or j < 0:
    sys.exit("no data block (window.__IMG) found in " + DATA_HTML)
data = old[i:j].rstrip("\n")
k = data.find(";\nwindow.__CREDITS")
if k < 0:
    sys.exit("unexpected data block layout")
images = json.loads(data[len("window.__IMG = "):k])
rest = data[k + 2:]  # credits and QR statements

# ---------- sources ----------
css = "\n".join(x for x in [src("style.css"), src("style_v2.css"), src("style_v3.css"),
                             opt("style_v4.css"), opt("style_v5.css")] if x)
questions = "\n".join(x for x in [src("questions.js"), src("questions_more.js"), opt("questions_v4.js")] if x)
extra = "\n".join(x for x in [opt("relay.js"), src("live.js"), src("game_fx.js"), opt("v4.js"), opt("v5.js")] if x)
app = src("app.js").replace("/*__LIVE__*/", extra)
qr_lib = opt(os.path.join("vendor", "qrcode.min.js"))
shell = src("shell.html")
FONT_LINKS = shell[shell.index('<link rel="preconnect" href="https://fonts.googleapis.com">'):shell.index("<style>")]


def gq(target):
    return "window.__GQ = " + json.dumps({"target": target, "appUrl": APP_URL}) + ";\n"


def page(target, data_block, fonts_html, vendor=True):
    html = shell.replace(FONT_LINKS, fonts_html)
    if vendor and qr_lib:
        html = html.replace("<script>\n/*__DATA__*/", "<script>\n" + qr_lib + "\n</script>\n<script>\n/*__DATA__*/")
    return (html.replace("/*__CSS__*/", css).replace("/*__DATA__*/", gq(target) + data_block)
            .replace("/*__QUESTIONS__*/", questions).replace("/*__APP__*/", app))


def document(html, head_extra=""):
    cut = html.index("</style>") + len("</style>")
    return ('<!doctype html><html lang="de"><head><meta charset="utf-8">'
            '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
            + head_extra
            + '<style>:root{padding-top:env(safe-area-inset-top,0px);'
              'padding-bottom:env(safe-area-inset-bottom,0px)}[hidden]{display:none!important}</style>\n'
            + html[:cut] + "\n</head><body>\n" + html[cut:] + "\n</body></html>\n")


fonts_css = read("assets", "fonts", "fonts.css")

# ---------- 1) claude.ai artifact ----------
os.makedirs(OUT, exist_ok=True)
artifact = page("artifact", data, FONT_LINKS, vendor=False)
write(os.path.join(OUT, "gipfelquiz-artifact.html"), artifact)

# ---------- 2) offline file: fonts inside, relay for live mode ----------
inline_fonts = fonts_css
for name in sorted(os.listdir(os.path.join(ROOT, "assets", "fonts"))):
    if name.endswith(".woff2"):
        b64 = base64.b64encode(read("assets", "fonts", name, mode="rb")).decode()
        inline_fonts = inline_fonts.replace("url(" + name + ")", "url(data:font/woff2;base64," + b64 + ")")
offline = document(page("offline", data, "<style>\n" + inline_fonts + "</style>\n"))
write(os.path.join(OUT, "Gipfelquiz.html"), offline)

# ---------- 3) web app for GitHub Pages ----------
MARK = ".gipfelquiz-app"
if os.path.isdir(docs) and os.listdir(docs) and not os.path.exists(os.path.join(docs, MARK)):
    sys.exit("refusing to clear " + docs + ": it holds files that are not from an earlier app build")
if os.path.isdir(docs):
    for name in os.listdir(docs):
        p = os.path.join(docs, name)
        if os.path.isdir(p):
            shutil.rmtree(p)
        else:
            os.remove(p)
os.makedirs(os.path.join(docs, "img"), exist_ok=True)
urls = {}
for name, uri in images.items():
    head, b64 = uri.split(",", 1)
    ext = head[len("data:image/"):].split(";")[0].replace("jpeg", "jpg").replace("svg+xml", "svg")
    blob = base64.b64decode(b64)
    fn = f"{name}.{hashlib.sha256(blob).hexdigest()[:10]}.{ext}"
    write(os.path.join(docs, "img", fn), blob, binary=True)
    urls[name] = "img/" + fn
# the app makes its own QR codes; the claude.ai link stays out of the public site
app_rest = re.sub(r'window\.__QR = "(?:[^"\\]|\\.)*";', 'window.__QR = "";', rest)
app_data = "window.__IMG = " + json.dumps(urls, separators=(",", ":")) + ";\n" + app_rest
shutil.copytree(os.path.join(ROOT, "assets", "fonts"), os.path.join(docs, "fonts"),
                ignore=shutil.ignore_patterns("README*"))
shutil.copytree(os.path.join(ROOT, "assets", "icons"), os.path.join(docs, "icons"),
                ignore=shutil.ignore_patterns("*.js", "README*"))
head_extra = ('<meta name="robots" content="noindex">'
              '<meta name="theme-color" content="#0D1330">'
              '<meta name="apple-mobile-web-app-capable" content="yes">'
              '<meta name="mobile-web-app-capable" content="yes">'
              '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">'
              '<meta name="apple-mobile-web-app-title" content="Gipfelquiz">'
              '<link rel="manifest" href="manifest.webmanifest">'
              '<link rel="icon" href="icons/icon.svg" type="image/svg+xml">'
              '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">')
index = document(page("app", app_data, '<link rel="stylesheet" href="fonts/fonts.css">\n'), head_extra)
write(os.path.join(docs, "index.html"), index)
manifest = {
    "name": "Gipfelquiz – Das Familienquiz vom Kilimandscharo",
    "short_name": "Gipfelquiz",
    "description": ("Weihnachtliches Familienquiz: Teams klettern mit richtigen Antworten den Kilimandscharo "
                    "hinauf – am Fernseher, getippt wird am Handy."),
    "lang": "de",
    "start_url": "./",
    "scope": "./",
    "display": "standalone",
    "background_color": "#0D1330",
    "theme_color": "#0D1330",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
    ]
}
write(os.path.join(docs, "manifest.webmanifest"), json.dumps(manifest, ensure_ascii=False, indent=2) + "\n")
core = (["./", "index.html", "manifest.webmanifest", "fonts/fonts.css"]
        + ["fonts/" + n for n in sorted(os.listdir(os.path.join(docs, "fonts"))) if n.endswith(".woff2")]
        + ["icons/" + n for n in sorted(os.listdir(os.path.join(docs, "icons")))])
version = hashlib.sha256((index + json.dumps(core)).encode()).hexdigest()[:12]
write(os.path.join(docs, "sw.js"), src("sw.js").replace("__VERSION__", version).replace("__CORE__", json.dumps(core)))
write(os.path.join(docs, ".nojekyll"), "")
write(os.path.join(docs, MARK), "Built by gipfelquiz/tools/build.py: this folder is replaced on every build.\n")


def size(s):
    return "%.2f MB" % (len(s.encode()) / 1e6)


print("built", OUT, "· artifact", size(artifact), "· offline", size(offline),
      "· app", docs, "index", size(index), f"· {len(urls)} pictures")
