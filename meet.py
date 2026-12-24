#!/usr/bin/env python3
"""Meet hoe goed de vertrekvoorspellingen van OVapi zijn: python3 meet.py MINUTEN

Eén gecombineerd verzoek per minuut. 'Echt vertrek' is de laatste tijd die OVapi zelf
voor de rit meldt, dus geen onafhankelijke waarneming op het perron.
"""
import sys
import time
from collections import Counter
from datetime import datetime, timedelta
from statistics import median

from metro import API, TZ, api, parse_time

STATIONS = ("waterlooplein", "bijlmer arena")
minutes = int(sys.argv[1])
keys = ",".join(f"GVB_{line}_{d}" for line in range(50, 55) for d in (1, 2))
codes = {}
for line in api(API, "/line/" + keys).values():
    for route in (line.get("Network") or {}).values():
        for stop in route.values():
            if any(s in (stop.get("TimingPointName") or "").lower() for s in STATIONS):
                codes[stop["TimingPointCode"]] = stop["TimingPointName"]
print("haltes:", codes, flush=True)

seen, errors, polls = {}, 0, 0
end = time.time() + minutes * 60
while time.time() < end:
    started = time.time()
    try:
        data = api(API, "/tpc/" + ",".join(sorted(codes)))
        now = datetime.now(TZ)
        polls += 1
        for code, stop in data.items():
            for key, p in (stop.get("Passes") or {}).items():
                expected, target = parse_time(p.get("ExpectedDepartureTime")), parse_time(p.get("TargetDepartureTime"))
                if p.get("TransportType") == "METRO" and expected and target:
                    seen.setdefault((code, key), {"p": p, "target": target, "obs": []})["obs"].append(
                        (now, p.get("TripStopStatus"), expected))
        last_poll = now
    except Exception as e:  # netwerkfout: volgende minuut opnieuw
        errors += 1
        print("fout:", repr(e), flush=True)
    time.sleep(max(0, 60 - (time.time() - started)))

print(f"{polls} metingen, {errors} fouten")
errs, plan_err, kinds, gone = {10: [], 5: [], 2: []}, [], Counter(), 0
for (code, key), trip in sorted(seen.items(), key=lambda i: i[1]["target"]):
    obs, p = trip["obs"], trip["p"]
    passed = [o for o in obs if o[1] == "PASSED"]
    if passed:
        final, how = passed[-1][2], "PASSED"
    elif obs[-1][0] < last_poll and obs[-1][2] - obs[-1][0] < timedelta(seconds=90) and obs[-1][1] not in ("CANCEL", "UNKNOWN"):
        final, how = obs[-1][2], "verdwenen"
    else:
        statuses = {o[1] for o in obs}
        if obs[-1][2] < last_poll:
            kinds["zonder eindtijd: " + "/".join(sorted(map(str, statuses)))] += 1
        continue
    kinds[how] += 1
    cells = []
    for h in errs:
        moment = final - timedelta(minutes=h)
        o = min(obs, key=lambda o: abs(o[0] - moment))
        if abs(o[0] - moment) <= timedelta(seconds=45):
            e = (final - o[2]).total_seconds()
            errs[h].append(e)
            cells.append(f"{h}m:{e:+.0f}s({o[1]})")
    e = (final - trip["target"]).total_seconds()
    plan_err.append(e)
    print(f"{codes[code]} {p['LinePublicNumber']} {p['DestinationName50']} gepland {trip['target']:%H:%M:%S} "
          f"echt {final:%H:%M:%S} [{how}] {' '.join(cells)}")
print("afronding:", dict(kinds))


def line(name, es):
    if es:
        a = [abs(e) for e in es]
        print(f"{name}: n={len(a)}, mediaan {median(a):.0f} s, binnen 60 s {100 * sum(x < 60 for x in a) / len(a):.0f}%, "
              f"grootste {max(a):.0f} s, eerder dan voorspeld (>30 s) {sum(e < -30 for e in es)}")


for h, es in errs.items():
    line(f"SAMENVATTING voorspelling {h} min vooraf", es)
line("SAMENVATTING dienstregeling", plan_err)
