#!/usr/bin/env python3
"""Share pictures of the games: static/img/games/og/<id>.jpg (1200 x 630), the cover beside the name and topic.
python3 tools/gen_game_og.py [id ...] | --check     Needs Playwright and CHROME. Made again only when the cover, name or line changed."""
import glob, hashlib, html, io, json, os, sys, yaml
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = R + "/static/img/games/og"; STAMP = OUT + "/stamps.json"
TONE = {"yellow": "#FBE27D", "pink": "#F5B8D3", "teal": "#99D6D1", "purple": "#CDB6F1", "green": "#ADDCB9", "orange": "#F6AC80", "blue": "#A6CBEE", "red": "#F3A69C", "indigo": "#AEB3EA", "brown": "#D9B992"}
PAGE = """<!doctype html><meta charset=utf-8><style>@font-face{{font-family:Fr;src:url(file://{r}/static/fonts/fraunces-latin-wght-normal.woff2);font-weight:100 900}}@font-face{{font-family:At;src:url(file://{r}/static/fonts/atkinson-hyperlegible-latin-700-normal.woff2)}}
body{{margin:0;width:1200px;height:630px;box-sizing:border-box;padding:44px;display:grid;grid-template-columns:560px 1fr;gap:46px;align-items:center;background:{c};font-family:At;color:#1F2A2E}}
.p{{height:542px;border:5px solid #1F2A2E;border-radius:34px;overflow:hidden;background:#fff}}.p img{{width:100%;height:100%;object-fit:cover}}
b{{display:block;font:700 {fs}px/1.02 Fr;letter-spacing:-1px}}p{{margin:18px 0 0;font-size:31px;line-height:1.3}}i{{display:inline-block;margin-top:26px;padding:9px 22px;border:4px solid #1F2A2E;border-radius:99px;background:#fff;font-style:normal;font-size:25px}}small{{display:block;margin-top:26px;font-size:25px}}</style>
<div class=p><img src="file://{r}/static/img/games/covers/{id}.svg"></div><div><b>{name}</b><p>{line}</p><i>{tag}</i><small>learnlattice.org · free, no login</small></div>"""
def games():
    for f in sorted(glob.glob(R + "/content/games/*.md")):
        if f.endswith("_index.md"): continue
        d = yaml.safe_load(open(f, encoding="utf-8").read().split("---\n")[1]); i = d["game"]
        js = open("%s/static/js/games/%s.js" % (R, i), encoding="utf-8").read(); import re
        t = re.findall(r"\btone: ?'(\w+)'", js); tag = "Any maths or science topic" if d["mode"] == "class" else d["title"].split(" Game")[0]
        name = d["name"]; doc = PAGE.format(r=R, id=i, c=TONE.get(t[-1] if t else "teal", "#99D6D1"), fs=88 if len(name) < 11 else 76 if len(name) < 15 else 64, name=html.escape(name), line=html.escape(d["line"]), tag=html.escape(tag))
        key = hashlib.sha256((doc.replace(R, "") + open("%s/static/img/games/covers/%s.svg" % (R, i), encoding="utf-8").read()).encode()).hexdigest()[:12]; yield i, doc, key
old = json.load(open(STAMP)) if os.path.exists(STAMP) else {}; want = [a for a in sys.argv[1:] if not a.startswith("-")]; todo = [(i, d, k) for i, d, k in games() if (want and i in want) or (not want and (old.get(i) != k or not os.path.exists("%s/%s.jpg" % (OUT, i))))]
if "--check" in sys.argv:
    print("gen_game_og: " + ("stale: " + ", ".join(i for i, _, _ in todo) if todo else "all current")); sys.exit(1 if todo else 0)
if todo:
    from playwright.sync_api import sync_playwright
    os.makedirs(OUT, exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME")); g = b.new_page(viewport={"width": 1200, "height": 630})
        for i, d, k in todo:
            t = "/tmp/og-%s.html" % i; open(t, "w", encoding="utf-8").write(d); g.goto("file://" + t); g.wait_for_timeout(350); g.screenshot(path="%s/%s.jpg" % (OUT, i), type="jpeg", quality=82); old[i] = k; os.remove(t)
        b.close()
    json.dump(old, open(STAMP, "w"), indent=0, sort_keys=True)
print("gen_game_og: %d made" % len(todo))
