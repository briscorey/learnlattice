#!/usr/bin/env python3
"""Writes content/games/topics/<topic>.md, one small page per topic of the class games (data/game_topics.json).
python3 tools/gen_game_topics.py [--check]     Run node tools/gen_game_data.js first. LINE holds the one sentence for each page."""
import json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = json.load(open(ROOT + "/data/game_topics.json", encoding="utf-8")); check = "--check" in sys.argv
G = {"quadratics": "9–10", "moles": "9–10", "trigonometry": "9–10", "pythagoras": "8–9", "genetics": "8–10", "body-control": "8–10", "climate": "8–10", "combined-probability": "9–10", "atoms": "7–10", "reactions": "7–10", "graphs": "7–9", "indices": "7–9", "brackets": "7–9", "equations": "6–9", "expressions": "6–8", "light": "7–9", "waves": "7–10", "density": "7–9", "acids": "7–9", "electricity": "7–9", "energy": "7–9", "transformations": "7–9", "probability": "7–9", "sequences": "6–9"}
# the words people search for, where the short name in the games is not one of them; the rest of the names in Title Case for Google
SEARCH = {"earth": "Rocks and Plate Tectonics", "averages": "Mean, Median and Mode", "particles": "States of Matter", "life": "Life Processes", "body": "Body Systems"}
def cased(n): return " ".join(w if w in ("and", "of", "with") else w[:1].upper() + w[1:] for w in n.split(" "))
stale = 0
for t, d in D.items():
    n, g = d["name"], G.get(t, "6–8"); parts = [c[0].lower() + c[1:] if not (len(c) > 1 and c[:2].isalpha() and c[:2].isupper()) and not c.startswith(("Moon", "Earth", "Punnett", "DNA")) else c for c in [x.rstrip("?").replace(": ", " ") for x in d["cats"]]]
    big = SEARCH.get(t) or cased(n)
    title = "%s Review Games" % (SEARCH.get(t) or n)
    desc = "No-prep games on %s for Grades %s: %s, plus %s." % (n.lower() if n not in ("Pythagoras", "Earth") else n, g, ", ".join(parts[:4]), parts[4])
    seo = "%s Review Games: Free, No Prep (Grades %s)" % (big, g)
    if len(seo) > 60: seo = "%s Review Games, Free (Grades %s)" % (big, g)
    if len(seo) > 60: seo = "%s Review Games (Grades %s)" % (big, g)
    sd = "Free review games on %s for Grades %s. Teams on the board or one student on a laptop, 15 questions with answers to print, no login." % (SEARCH[t].lower() if t in SEARCH else n.lower() if n != "Pythagoras" else n, g)
    if len(sd) > 155: sd = sd.replace(", no login", "")
    s = '---\ntitle: "%s"\nseo_title: "%s"\ndescription: "%s"\nseo_description: "%s"\ndate: 2026-12-26\nlayout: topic\ntopic: %s\n---\n' % (title, seo, desc, sd, t)
    f = "%s/content/games/topics/%s.md" % (ROOT, t); old = open(f, encoding="utf-8").read() if os.path.exists(f) else None
    if old != s:
        stale += 1
        if check: print("stale:", f)
        else: os.makedirs(os.path.dirname(f), exist_ok=True); open(f, "w", encoding="utf-8").write(s)
print("gen_game_topics: %d pages%s" % (len(D), ", %d %s" % (stale, "stale" if check else "written") if stale else ", all current")); sys.exit(1 if check and stale else 0)
