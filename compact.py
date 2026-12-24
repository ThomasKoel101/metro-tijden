"""Perst de metrodienstregeling samen voor in de widget en print die als gzip+base64."""
import base64, gzip, hashlib, json, re, sys
from collections import defaultdict
from datetime import date, timedelta
from pathlib import Path
from metro import day_start

def name(n):
    return re.sub(r"^(Amsterdam|Diemen|Duivendrecht|Ouder-Amstel),\s*", "", n)

stations, profiles, dates, days = {}, {}, {}, {}
for f in sorted(Path("data").glob("2*.json")):
    d = json.loads(f.read_text()); base = day_start(date.fromisoformat(d["dienstdag"]))
    trips = defaultdict(list)
    for r in d["ritten"]:
        s = r["stops"]; t0 = s[0][2]
        ids = tuple(stations.setdefault(name(d["haltes"][x[0]]["naam"]), len(stations)) for x in s)
        # vertrek per halte, bij de laatste halte de aankomst
        off = tuple((x[2] if i < len(s) - 1 else x[1]) - t0 for i, x in enumerate(s))
        p = profiles.setdefault((r["lijn"], r["richting"], ids, off), len(profiles))
        trips[p].append(t0 - base)
    body = {str(p): sorted(v) for p, v in sorted(trips.items())}
    h = hashlib.md5(json.dumps(body).encode()).hexdigest()[:6]
    dates[d["dienstdag"]] = h; days[h] = body
out = {"stations": list(stations), "profiles": [list(p) for p in profiles], "dates": dates, "days": days}
print("STAT", len(stations), "stations", len(profiles), "profielen", len(days), "dagsoorten", {h: sum(map(len, b.values())) for h, b in days.items()})
print("DATES", dates)
b = base64.b64encode(gzip.compress(json.dumps(out).encode(), 9)).decode()
for i in range(0, len(b), 3000): print("B64" + b[i:i + 3000])
