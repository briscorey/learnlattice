#!/usr/bin/env python3
"""Plays a LearnLattice game to the end on every level, laptop and phone, with its own bot (right moves, some wrong ones).
python3 tools/play_game.py <game-id> [--levels bronze,gold] [--topic light] [--teams 3] [--seeds 1] [--desk-only]
Needs tools/game_dev.py on port 8800. Pictures: /tmp/games/<id>/. Exit 1 if a level does not finish or the page has errors."""
import argparse, fcntl, os, sys, time
from playwright.sync_api import sync_playwright
A = argparse.ArgumentParser(); A.add_argument("id"); A.add_argument("--levels", default=""); A.add_argument("--topic", default="light"); A.add_argument("--teams", default="2"); A.add_argument("--seeds", type=int, default=1); A.add_argument("--desk-only", action="store_true"); A.add_argument("--port", default="8800"); A.add_argument("--moves", type=int, default=900)
a = A.parse_args(); out = "/tmp/games/" + a.id; os.makedirs(out, exist_ok=True); fail = 0
CH = os.environ.get("CHROME", "/opt/pw-browsers/chromium-1243/chrome-linux64/chrome")
STEP = """(wrong)=>{var f=document.querySelector('.llg-fb');if(!window.__llg||__llg.over)return 'end';if(!f.hidden){f.querySelector('button').click();return 'fb'}
 if(__llg._ask){var o=__llg._ask.q.opts,i=o.findIndex(x=>!!x.ok===!wrong);__llg._ask.choose(i<0?0:i);return 'ask'} return __llg.bot(wrong)===false?'wait':'move'}"""
SMALL = """()=>{var k=document.querySelector('.llg-fit').getBoundingClientRect(),s=document.querySelector('.llg-stage').getBoundingClientRect(),o=[];document.querySelectorAll('.llg-fit button,.llg-fit .llg-key').forEach(b=>{var r=b.getBoundingClientRect();if(!r.width||getComputedStyle(b).visibility==='hidden')return;var n=(b.textContent||b.getAttribute('aria-label')||'?').trim().slice(0,24);if(r.right>s.right+2||r.left<s.left-2||r.bottom>s.bottom+2||r.top<s.top-2)o.push('off the stage: '+n);else if(r.height<28||r.width<24)o.push('too small: '+n)});return [...new Set(o)].slice(0,6)}"""
def slot():  # two of these may run at the same time (2 CPU cores)
    fs = [open("/tmp/games-chrome-%d.lock" % i, "w") for i in range(3)]
    while True:
        for f in fs:
            try:
                fcntl.flock(f, fcntl.LOCK_EX | fcntl.LOCK_NB); return f
            except OSError:
                pass
        time.sleep(1)
with slot():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CH)
        for nm, w, h in (("desk", 1280, 700), ("phone", 390, 800))[:1 if a.desk_only else 2]:
            pg = b.new_page(viewport={"width": w, "height": h}); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            pg.goto("http://127.0.0.1:%s/dev/%s" % (a.port, a.id)); pg.wait_for_timeout(500)
            info = pg.evaluate("(i)=>{var d=LLG.games[i];return d&&{lv:d.levels?Object.keys(d.levels):['bronze'],packs:!!d.packs}}", a.id)
            if not info:
                print("no LLG.game with id", a.id, errs[:3]); sys.exit(1)
            for lv in (a.levels.split(",") if a.levels else info["lv"]):
                for sd in range(a.seeds):
                    pg.goto("http://127.0.0.1:%s/dev/%s?level=%s&code=T%d&topic=%s&teams=%s" % (a.port, a.id, lv, sd, a.topic, a.teams)); pg.wait_for_timeout(500)
                    shot = lambda k: pg.screenshot(path="%s/%s-%s-%s.png" % (out, nm, lv, k)) if sd == 0 else None
                    if lv == info["lv"][0]: shot("0start")
                    pg.click("[data-a=play]"); pg.wait_for_timeout(900); shot("1first"); warn = set(pg.evaluate(SMALL)); s = ""; mv = 0; fbs = 0; t0 = time.time()
                    for i in range(a.moves):
                        wrong = mv in (2, 7, 15); s = pg.evaluate(STEP, wrong)
                        if s in ("move", "ask"):
                            mv += 1
                            if wrong: pg.wait_for_timeout(500); shot("2wrong%d" % mv) if mv < 9 else None
                        if s == "fb": fbs += 1
                        if s == "end": break
                        pg.wait_for_timeout(60 if s != "wait" else 90)
                        if mv and mv % 14 == 0 and s == "move" and mv < 60: pg.wait_for_timeout(260); shot("3play%02d" % mv); warn |= set(pg.evaluate(SMALL))
                    pg.wait_for_timeout(700); shot("9end"); r = pg.evaluate("window.__llgResult||null"); good = s == "end" and r; fail |= not good
                    print("%s %s %s seed %d: %d moves, %d panels, %.0fs, result %s%s" % ("ok  " if good else "FAIL", nm, lv, sd, mv, fbs, time.time() - t0, r, (" | " + "; ".join(sorted(warn))) if warn else ""))
            if errs: fail = 1; print("page errors:", list(dict.fromkeys(errs))[:5])
        b.close()
sys.exit(1 if fail else 0)
