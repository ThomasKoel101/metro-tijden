"""Zet het rooster (json van compact.py) om naar korte tekst in metrowidget/widget.js."""
import json, re, sys
from datetime import date
d = json.load(open(sys.argv[1])); js = "metrowidget/widget.js"
def b36(n):
    s = ""
    while True:
        n, r = divmod(n, 36); s = "0123456789abcdefghijklmnopqrstuvwxyz"[r] + s
        if not n: return s
def runs(ts):
    out, i = [], 0
    while i < len(ts):
        n = 1; step = ts[i + 1] - ts[i] if i + 1 < len(ts) else 0
        while i + n < len(ts) and ts[i + n] - ts[i + n - 1] == step: n += 1
        out.append(b36(ts[i]) if n == 1 else f"{b36(ts[i])}.{b36(step)}.{b36(n)}"); i += n
    return ",".join(out)
names = [re.sub(r"^Station ", "", n) for n in d["stations"]]
prof = [f"{l} {''.join(chr(48 + s) for s in ids)} " + "".join(b36(off[i + 1] - off[i]).zfill(2) for i in range(len(off) - 1)) for l, _, ids, off in d["profiles"]]
hs = list(d["days"]); rooster = [";".join(f"{b36(int(p))}:{runs(t)}" for p, t in d["days"][h].items()) for h in hs]
ds = sorted(d["dates"]); assert (date.fromisoformat(ds[-1]) - date.fromisoformat(ds[0])).days == len(ds) - 1
std = "".join(str(hs.index(d["dates"][x])) for x in ("2027-01-04", "2027-01-09", "2027-01-10"))  # gewone werkdag, zaterdag, zondag
block = "\n".join(["// DIENSTREGELING (gemaakt door pack.py)", f"const NAMES = {json.dumps(names, ensure_ascii=False)};", f"const PROFILES = {json.dumps(prof)};",
  f"const DAYTYPES = {json.dumps(rooster)};", f"const FIRST = \"{ds[0]}\", CALENDAR = \"{''.join(str(hs.index(d['dates'][x])) for x in ds)}\", NORMAL = \"{std}\"; // t/m {ds[-1]}", "// EINDE DIENSTREGELING"])
src = open(js).read(); a = src.index("// DIENSTREGELING"); e = "// EINDE DIENSTREGELING"
open(js, "w").write(src[:a] + block + src[src.index(e) + len(e):] if e in src else src.replace("// DIENSTREGELING", block, 1))
print(len(block), "tekens")
