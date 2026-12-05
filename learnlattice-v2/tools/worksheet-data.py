"""Copy each lab's results-table columns and graph axes from static/js/labs/<lab>.js
into a `worksheet:` block in content/labs/<slug>.md (used by the printable worksheet).
Re-run after changing a lab's columns or graph:  python3 tools/worksheet-data.py"""
import glob, os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def js_str(s): return s.replace("\\'", "'")
for md in sorted(glob.glob(os.path.join(ROOT, "content/labs/*.md"))):
    if md.endswith("_index.md"): continue
    text = open(md, encoding="utf-8").read()
    if re.search(r"^worksheet_lock:\s*true", text, re.M):
        print(os.path.basename(md), "locked, skipped"); continue
    lab = re.search(r'^lab:\s*"?([\w-]+)', text, re.M).group(1)
    js = open(os.path.join(ROOT, "static/js/labs", lab + ".js"), encoding="utf-8").read()
    cols = re.search(r"columns:\s*\[(.*?)\]\s*[,}]", js, re.S)
    labels = [js_str(l) for l in re.findall(r"label:\s*'((?:[^'\\]|\\.)*)'", cols.group(1))] if cols else []
    g = re.search(r"graph:\s*\{(.*?)\n", js, re.S)
    gtxt = g.group(1) if g else ""
    xl = re.search(r"xLabel:\s*'((?:[^'\\]|\\.)*)'", gtxt); yl = re.search(r"yLabel:\s*'((?:[^'\\]|\\.)*)'", gtxt)
    bars = "type: 'bars'" in gtxt
    block = "worksheet:\n  table: %s\n" % json.dumps(labels, ensure_ascii=False)
    if xl: block += "  xaxis: %s\n" % json.dumps(js_str(xl.group(1)), ensure_ascii=False)
    if yl: block += "  yaxis: %s\n" % json.dumps(js_str(yl.group(1)), ensure_ascii=False)
    if bars: block += "  bars: true\n"
    text = re.sub(r"^worksheet:\n(?:  .*\n)*", "", text, flags=re.M)
    head, sep, rest = text.partition("\n---")
    text = head.rstrip("\n") + "\n" + block.rstrip("\n") + sep + rest
    open(md, "w", encoding="utf-8").write(text)
    print(os.path.basename(md), len(labels), bool(xl), bool(yl), bars)
