import collections
from datetime import datetime
from metro import api, API, TZ
now = datetime.now(TZ); print("nu", now.isoformat())
ks = [f"GVB_{l}_{d}" for l in range(50, 55) for d in (1, 2)]
d = api(API, "/line/" + ",".join(ks))
ps = [p for l in d.values() for p in (l.get("Actuals") or {}).values()]
print(collections.Counter(p.get("TripStopStatus") for p in ps))
F = ["LinePublicNumber", "JourneyNumber", "TimingPointName", "TripStopStatus", "TargetDepartureTime", "ExpectedDepartureTime", "ExpectedArrivalTime", "LastUpdateTimeStamp"]
for p in ps: print([p.get(f) for f in F])
print(ps[0])
print("TPC")
for s in api(API, "/tpc/30009509").values():
    print(s.get("Stop"), s.get("GeneralMessages"))
    for p in sorted(s["Passes"].values(), key=lambda p: p["TargetDepartureTime"])[:25]: print([p.get(f) for f in F])
