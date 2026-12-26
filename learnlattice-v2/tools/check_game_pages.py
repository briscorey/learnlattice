#!/usr/bin/env python3
"""Checks content/games/*.md (a game's page): needed fields, lengths, links, wording. python3 tools/check_game_pages.py"""
import glob, os, re, sys, yaml, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R); bad = 0
urls = {"/" + p for p in ["", "worksheets/", "labs/", "eal/", "games/", "students/", "assessment/", "resources/", "understand/"]}
for f in glob.glob("content/**/*.md", recursive=True):
    t = open(f, encoding="utf-8").read(); m = re.search(r'^url:\s*"?([^"\n]+)"?', t.split("\n---")[0], re.M); p = f[8:-3].replace("_index", "").rstrip("/")
    urls.add(m.group(1) if m else "/" + p + "/")
topics = {t["id"] for t in json.loads(os.popen("node -e \"console.log(JSON.stringify(require('./static/js/games/topics.js')))\"").read())}
def say(f, m):
    global bad; bad += 1; print("%s: %s" % (os.path.basename(f), m))
seen = {}
for f in sorted(glob.glob("content/games/*.md")):
    if f.endswith("_index.md"): continue
    t = open(f, encoding="utf-8").read()
    try: d = yaml.safe_load(t.split("---\n")[1])
    except Exception as e: say(f, "front matter does not read: %s" % str(e)[:160]); continue
    for k in "title seo_title description seo_description date game mode name line subject grades minutes players practises run levels examples mistakes questions talk next".split():
        if not d.get(k): say(f, "no " + k)
    if d.get("game") != os.path.basename(f)[:-3]: say(f, "game is not the file name")
    for k, n in (("seo_title", 62), ("seo_description", 158), ("description", 165), ("line", 74), ("title", 62)):
        if len(str(d.get(k, ""))) > n: say(f, "%s is %d characters (max %d)" % (k, len(d[k]), n))
    if d.get("mode") == "topic" and d.get("topic_id") not in topics: say(f, "topic_id %s" % d.get("topic_id"))
    for k in ("title", "seo_title", "description"):
        if d.get(k) in seen: say(f, "same %s as %s" % (k, seen[d[k]]))
        seen[d.get(k)] = f
    for n in d.get("next") or []:
        u = n["url"].split("#")[0]
        if u not in urls and not os.path.exists("static" + u): say(f, "next link not found: " + n["url"])
    for n, k in ((3, "run"), (4, "mistakes"), (6, "questions"), (3, "examples")):
        if len(d.get(k) or []) != n: say(f, "%s: %d (want %d)" % (k, len(d.get(k) or []), n))
    body = t.split("---\n")[1]
    for w in re.findall(r"—|\b(?:simply|just|easy|easily|obviously|Blooket|Kahoot|Gimkit)\b|<[a-z]+>|\\\(", body): say(f, "wording: " + w)
    if re.search(r"(?<![\w–/])-\d", re.sub(r"date: .*|url: \"[^\"]*\"|url: \S+", "", body)): say(f, "hyphen used as a minus: " + re.search(r".{0,20}(?<![\w–/])-\d.{0,10}", re.sub(r"date: .*", "", body)).group(0))
print("check_game_pages: %s" % ("%d fault(s)" % bad if bad else "OK")); sys.exit(1 if bad else 0)
