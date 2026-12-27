"""python3 tests/us_standards.test.py: every live worksheet and every lab is in data/us_standards.yaml, codes are well formed, and
the codes agree with the tags on the worksheet pages."""
import glob, os, re
import yaml

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = yaml.safe_load(open(ROOT + "/data/us_standards.yaml", encoding="utf-8"))
W = [s for s in yaml.safe_load(open(ROOT + "/data/worksheets.yaml", encoding="utf-8"))["skills"] if s["status"] == "live"]
rows = [r for g in D["groups"] for r in g["rows"]]; every = rows + D["no_code"]
have = lambda k: {x for r in every for x in r.get(k, [])}
slug = lambda d: {os.path.basename(f)[:-3] for f in glob.glob(ROOT + "/content/%s/*.md" % d)} - {"_index"}
assert not {s["id"] for s in W} - have("sheets"), {s["id"] for s in W} - have("sheets")
assert not slug("labs") - have("labs"), slug("labs") - have("labs")
for k in ("labs", "games", "comics"):
    assert not have(k) - slug(k), have(k) - slug(k)
CC = re.compile(r"^([678]\.(RP|NS|EE|G|SP|F)\.[A-C]\.\d[a-d]?|HS[NAFGS]-[A-Z]{2,3}\.[A-D]\.\d+[a-c]?)$"); NG = re.compile(r"^(MS|HS)-(PS|LS|ESS|ETS)\d-\d$")
for g in D["groups"]:
    for r in g["rows"]:
        assert (NG if g["set"] == "NGSS" else CC).match(r["code"]), r["code"]
        assert any(r.get(k) for k in ("sheets", "labs", "games", "comics")), r["code"]
codes = [r["code"] for r in rows]; assert len(codes) == len(set(codes))
labs_with = {x for r in rows for x in r.get("labs", [])}; labs_without = {x for r in D["no_code"] for x in r.get("labs", [])}
assert not labs_with & labs_without, labs_with & labs_without
# an NGSS performance expectation on a worksheet's chip must be on this page beside that worksheet
for s in W:
    for t in s["tags"]:
        m = re.fullmatch(r"NGSS ((?:MS|HS)-[A-Z]+\d-\d)", t)
        if m:
            assert any(r["code"] == m[1] and s["id"] in r.get("sheets", []) for r in rows), (s["id"], t)
print("us standards: %d codes, %d worksheets, %d labs OK" % (len(codes), len(W), len(slug("labs"))))
