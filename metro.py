#!/usr/bin/env python3
"""Haalt de landelijke dienstregeling op bij OVapi en bewaart alleen de GVB-metro.

  python metro.py update                                 maakt data/JJJJ-MM-DD.json en data/index.json
  python metro.py update --zip gtfs-nl.zip               idem, met een al gedownloade zip
  python metro.py vertrek Waterlooplein "Bijlmer ArenA"  volgende rechtstreekse ritten
  python metro.py realtime Waterlooplein "Bijlmer ArenA" test of OVapi live metrotijden geeft

Tijden van 'update' zijn gepland (geen vertragingen) en opgeslagen als Unix-tijd in seconden.
Een rit na middernacht staat in het bestand van de dienstdag waarop hij begon:
lees in een app dus altijd gisteren en vandaag in. Vereist Python 3.9+.
"""
import argparse
import csv
import gzip
import io
import json
import sys
import tempfile
import time
import urllib.request
import zipfile
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

URL = "https://gtfs.ovapi.nl/gtfs-nl.zip"
API = "http://v0.ovapi.nl"  # alleen http
AGENT = "gvb-metro-dienstregeling/1.0 (1x per dag)"
TZ = ZoneInfo("Europe/Amsterdam")
METRO = {"1"} | {str(n) for n in range(400, 405)}  # GTFS route_type voor metro


def rows(zf, name):
    with zf.open(name) as f:
        yield from csv.DictReader(io.TextIOWrapper(f, "utf-8-sig", newline=""))


def day_start(day):
    """GTFS telt vanaf 12 uur voor het middaguur; zo klopt het ook bij zomertijd."""
    return int(datetime(day.year, day.month, day.day, 12, tzinfo=TZ).timestamp()) - 43200


def seconds(text):
    h, m, s = text.strip().split(":")
    return int(h) * 3600 + int(m) * 60 + int(s)


def active_services(zf, days):
    """Per dag de service_id's die rijden."""
    active = {d.strftime("%Y%m%d"): set() for d in days}
    names = zf.namelist()
    if "calendar.txt" in names:
        weekdays = ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")
        for r in rows(zf, "calendar.txt"):
            for d in days:
                key = d.strftime("%Y%m%d")
                if r["start_date"] <= key <= r["end_date"] and r[weekdays[d.weekday()]] == "1":
                    active[key].add(r["service_id"])
    if "calendar_dates.txt" in names:
        for r in rows(zf, "calendar_dates.txt"):
            if r["date"] in active:
                if r["exception_type"] == "1":
                    active[r["date"]].add(r["service_id"])
                else:
                    active[r["date"]].discard(r["service_id"])
    return active


def build(zip_path, out, days):
    with zipfile.ZipFile(zip_path) as zf:
        agencies = {r.get("agency_id", "") for r in rows(zf, "agency.txt")
                    if "GVB" in (r.get("agency_id"), r.get("agency_name"))}
        routes = {r["route_id"]: r["route_short_name"] for r in rows(zf, "routes.txt")
                  if r.get("agency_id", "") in agencies and r["route_type"] in METRO}
        if not routes:
            sys.exit("Geen GVB-metrolijnen gevonden; bestaande data blijft staan.")
        active = active_services(zf, days)
        wanted = set().union(*active.values())
        trips = {r["trip_id"]: r for r in rows(zf, "trips.txt")
                 if r["route_id"] in routes and r["service_id"] in wanted}

        # stop_times.txt is verreweg het grootste bestand: regel voor regel lezen.
        calls = {}
        with zf.open("stop_times.txt") as f:
            reader = csv.reader(io.TextIOWrapper(f, "utf-8-sig", newline=""))
            col = {name: i for i, name in enumerate(next(reader))}
            t, q, s = col["trip_id"], col["stop_sequence"], col["stop_id"]
            a, d = col["arrival_time"], col["departure_time"]
            for r in reader:
                if r[t] in trips and (r[d] or r[a]):
                    calls.setdefault(r[t], []).append(
                        (int(r[q]), r[s], seconds(r[a] or r[d]), seconds(r[d] or r[a])))
        used = {c[1] for cs in calls.values() for c in cs}
        stops = {r["stop_id"]: {"naam": r["stop_name"], "perron": r.get("platform_code") or None}
                 for r in rows(zf, "stops.txt") if r["stop_id"] in used}

    made = {}
    for day in days:
        base, result = day_start(day), []
        for trip_id, cs in calls.items():
            trip = trips[trip_id]
            if trip["service_id"] in active[day.strftime("%Y%m%d")]:
                result.append({
                    "lijn": routes[trip["route_id"]],
                    "richting": trip.get("trip_headsign", ""),
                    # [halte, aankomst, vertrek]
                    "stops": [[c[1], base + c[2], base + c[3]] for c in sorted(cs)],
                })
        if result:
            result.sort(key=lambda r: r["stops"][0][2])
            made[day.isoformat()] = {"dienstdag": day.isoformat(), "haltes": stops, "ritten": result}
    if not made:
        sys.exit("Geen metroritten gevonden voor deze dagen; bestaande data blijft staan.")

    out.mkdir(parents=True, exist_ok=True)
    for name, content in made.items():
        write_json(out / f"{name}.json", content)
        print(f"{name}: {len(content['ritten'])} ritten")
    write_json(out / "index.json", {
        "bijgewerkt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "dagen": sorted(made)})


def write_json(path, content):
    path.write_text(json.dumps(content, ensure_ascii=False, separators=(",", ":")), "utf-8")


def update(args):
    today = datetime.now(TZ).date()
    start = date.fromisoformat(args.vanaf) if args.vanaf else today - timedelta(days=1)
    days = [start + timedelta(days=i) for i in range(args.dagen)]
    if args.zip:
        return build(args.zip, args.data, days)
    with tempfile.TemporaryDirectory() as tmp:
        target = Path(tmp) / "gtfs-nl.zip"
        request = urllib.request.Request(URL, headers={"User-Agent": AGENT})
        with urllib.request.urlopen(request, timeout=120) as src, open(target, "wb") as dst:
            while chunk := src.read(1 << 20):
                dst.write(chunk)
        build(target, args.data, days)


def departures(data, origin, destination, now, limit):
    today, found = datetime.fromtimestamp(now, TZ).date(), []
    for day in (today - timedelta(days=1), today, today + timedelta(days=1)):
        path = data / f"{day.isoformat()}.json"
        if not path.exists():
            continue
        content = json.loads(path.read_text("utf-8"))
        match = lambda text: {i for i, s in content["haltes"].items() if text.lower() in s["naam"].lower()}
        origins, destinations = match(origin), match(destination)
        for trip in content["ritten"]:
            start = None
            for stop, arrival, departure in trip["stops"]:
                if start is None and stop in origins:
                    start = (departure, content["haltes"][stop]["perron"])
                elif start and stop in destinations:
                    if start[0] >= now:
                        found.append((start[0], arrival, trip["lijn"], trip["richting"], start[1]))
                    break
    return sorted(found, key=lambda f: f[:2])[:limit]


def show(args):
    now = (datetime.fromisoformat(args.om).replace(tzinfo=TZ) if args.om else datetime.now(TZ)).timestamp()
    found = departures(args.data, args.van, args.naar, int(now), args.aantal)
    if not found:
        sys.exit("Geen rechtstreekse ritten gevonden. Draai eerst 'update' of controleer de haltenamen.")
    clock = lambda ts: datetime.fromtimestamp(ts, TZ).strftime("%H:%M")
    for dep, arr, line, headsign, platform in found:
        print(f"{clock(dep)} -> {clock(arr)}  metro {line} {headsign}" + (f", perron {platform}" if platform else ""))


def api(base, path):
    request = urllib.request.Request(base + path, headers={"User-Agent": AGENT, "Accept-Encoding": "gzip"})
    with urllib.request.urlopen(request, timeout=60) as r:
        body = r.read()
    return json.loads(gzip.decompress(body) if body[:2] == b"\x1f\x8b" else body)


def parse_time(text):
    try:
        t = datetime.fromisoformat(text)
    except (TypeError, ValueError):
        return None
    return t if t.tzinfo else t.replace(tzinfo=TZ)


def snapshot(base, keys):
    """Per rit het eerstvolgende of laatste passeermoment volgens OVapi."""
    lines = api(base, "/line/" + ",".join(keys))
    return lines, {k: p for l in lines.values() for k, p in (l.get("Actuals") or {}).items()}


def judge(first, second, now):
    """Vergelijkt twee metingen. LastUpdateTimeStamp telt niet mee: die staat bij GVB-metro's
    voor alle ritten op het moment waarop de dienstregeling 's nachts is geladen."""
    def state(p):
        return p.get("TripStopStatus"), p.get("ExpectedArrivalTime"), p.get("ExpectedDepartureTime")

    n = {"ritten": len(second), "actief": 0, "gewijzigd": 0, "afwijkend": 0, "stil": 0}
    for key, p in second.items():
        target, expected = parse_time(p.get("TargetDepartureTime")), parse_time(p.get("ExpectedDepartureTime"))
        n["actief"] += p.get("TripStopStatus") in ("DRIVING", "ARRIVED", "PASSED")
        n["gewijzigd"] += key in first and state(first[key]) != state(p)
        n["afwijkend"] += bool(target and expected and abs(expected - target) >= timedelta(seconds=30))
        # had al moeten vertrekken, maar staat nog op gepland
        n["stil"] += bool(p.get("TripStopStatus") == "PLANNED" and expected and now - expected > timedelta(minutes=3))
    if n["gewijzigd"] and n["stil"] <= n["actief"]:
        return "LIVE", "OVapi werkt metrotijden bij terwijl ze rijden.", n
    if n["gewijzigd"]:
        return "DEELS LIVE", "Veel ritten hadden al moeten rijden maar staan nog op gepland.", n
    if n["actief"] or n["stil"]:
        return "NIET LIVE", "Er rijden metro's, maar tussen twee metingen veranderde niets.", n
    return "GEEN OORDEEL", "Er rijdt nu te weinig om iets te zeggen. Test overdag.", n


def realtime(args):
    keys = sorted(k for k, v in api(args.api, "/line/").items()
                  if v.get("DataOwnerCode") == "GVB" and v.get("TransportType") == "METRO")
    if not keys:
        sys.exit("NIET LIVE: OVapi kent op dit moment geen GVB-metrolijnen.")
    _, first = snapshot(args.api, keys)
    time.sleep(args.pauze)
    lines, second = snapshot(args.api, keys)
    now = datetime.now(TZ)
    code, text, n = judge(first, second, now)
    print(f"{code}: {text}")
    print(f"{n['ritten']} ritten: {n['actief']} actief, {n['gewijzigd']} gewijzigd binnen {args.pauze} s, "
          f"{n['afwijkend']} minstens 30 s afwijkend, {n['stil']} zonder live-gegevens")

    codes, served = set(), set()
    for key, line in lines.items():
        for route in (line.get("Network") or {}).values():
            start = None
            for _, stop in sorted(route.items(), key=lambda i: int(i[0])):
                name = (stop.get("TimingPointName") or "").lower()
                if start is None and args.van.lower() in name:
                    start = stop["TimingPointCode"]
                elif start and args.naar.lower() in name:
                    codes.add(start)
                    served.add(key)
                    break
    print(f"\n{args.van} -> {args.naar}")
    if not codes:
        print("Geen rechtstreekse lijn gevonden; controleer de haltenamen.")
        return
    print(f"Haltecode vertrekperron: {', '.join(sorted(codes))}")
    found = []
    for stop in api(args.api, "/tpc/" + ",".join(sorted(codes))).values():
        for p in (stop.get("Passes") or {}).values():
            key = f"{p.get('DataOwnerCode')}_{p.get('LinePlanningNumber')}_{p.get('LineDirection')}"
            target, expected = parse_time(p.get("TargetDepartureTime")), parse_time(p.get("ExpectedDepartureTime"))
            if key in served and target and expected and expected >= now and p.get("TripStopStatus") != "PASSED":
                found.append((expected, target, p))
    if not found:
        print("Geen komende ritten gevonden.")
    for expected, target, p in sorted(found, key=lambda f: f[:2])[:6]:
        state = {"PLANNED": "gepland", "CANCEL": "vervalt", "DRIVING": "live", "ARRIVED": "live"}.get(
            p["TripStopStatus"], "onbekend")
        delay = round((expected - target).total_seconds() / 60)
        print(f"{expected:%H:%M}  metro {p.get('LinePublicNumber')} {p.get('DestinationName50')}  {state}"
              + (f" ({delay:+d} min)" if state == "live" and delay else ""))


def main():
    parser = argparse.ArgumentParser(description="GVB-metrotijden uit de landelijke dienstregeling")
    parser.add_argument("--data", type=Path, default=Path("data"))
    sub = parser.add_subparsers(required=True)
    p = sub.add_parser("update")
    p.add_argument("--zip")
    p.add_argument("--vanaf", help="eerste dienstdag, JJJJ-MM-DD (standaard gisteren)")
    p.add_argument("--dagen", type=int, default=8)
    p.set_defaults(run=update)
    p = sub.add_parser("vertrek")
    p.add_argument("van")
    p.add_argument("naar")
    p.add_argument("--aantal", type=int, default=5)
    p.add_argument("--om", help="JJJJ-MM-DDTUU:MM (standaard nu)")
    p.set_defaults(run=show)
    p = sub.add_parser("realtime")
    p.add_argument("van", nargs="?", default="Waterlooplein")
    p.add_argument("naar", nargs="?", default="Bijlmer ArenA")
    p.add_argument("--api", default=API)
    p.add_argument("--pauze", type=int, default=60, help="seconden tussen twee metingen")
    p.set_defaults(run=realtime)
    args = parser.parse_args()
    args.run(args)


if __name__ == "__main__":
    main()
