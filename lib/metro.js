// Databron voor GVB-metrotijden: OVapi (live) aangevuld met de eigen dienstregeling.
const OVAPI = "http://v0.ovapi.nl"; // alleen http
const PLAN = process.env.PLAN_URL ?? "https://thomaskoel101.github.io/metro-tijden/data";
const LINES = ["50", "51", "52", "53", "54"].flatMap((l) => [`GVB_${l}_1`, `GVB_${l}_2`]);
const HEADERS = { "User-Agent": "gvb-metro-dienstregeling/1.0" };
const LIVE_WINDOW = 20 * 60e3; // OVapi noemt een rit soms al een uur vooraf DRIVING

const cache = new Map();
export const clearCache = () => cache.clear();

/** Bewaart antwoorden kort, deelt gelijktijdige verzoeken en onthoudt fouten niet. */
function cached(key, ttl, load, now) {
  const hit = cache.get(key);
  if (hit && now - hit.at < ttl) return hit.value;
  const value = load();
  cache.set(key, { at: now, value });
  value.catch(() => cache.get(key)?.value === value && cache.delete(key));
  if (cache.size > 200) cache.delete(cache.keys().next().value);
  return value;
}

async function json(url, fetcher) {
  const r = await fetcher(url, { headers: HEADERS, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(`${url} gaf ${r.status}`);
  return r.json();
}

export const slug = (name) =>
  name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/^amsterdam,\s*/, "").replace(/^station\s+/, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const clock = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Europe/Amsterdam", dateStyle: "short", timeStyle: "medium",
});
const local = (ms) => clock.format(ms).replace(" ", "T"); // 2026-12-24T21:40:00
const offset = (ms) => Date.parse(local(ms) + "Z") - Math.floor(ms / 1000) * 1000;

/** OVapi geeft Nederlandse tijd zonder tijdzone. */
export function parseLocal(text) {
  const utc = Date.parse(text + "Z");
  return utc - offset(utc - offset(utc));
}

export function iso(ms) {
  const minutes = offset(ms) / 60e3;
  return `${local(ms)}+${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
}

export function stations({ fetcher = fetch, now = Date.now() } = {}) {
  return cached("stations", 12 * 3600e3, async () => {
    const found = new Map();
    for (const line of Object.values(await json(`${OVAPI}/line/${LINES.join(",")}`, fetcher))) {
      for (const route of Object.values(line.Network ?? {})) {
        for (const stop of Object.values(route)) {
          if (!stop.TimingPointName) continue;
          const id = slug(stop.TimingPointName);
          const s = found.get(id) ?? { id, naam: stop.TimingPointName, lijnen: new Set(), codes: new Set() };
          s.codes.add(stop.TimingPointCode);
          if (line.Line?.LinePublicNumber) s.lijnen.add(line.Line.LinePublicNumber);
          found.set(id, s);
        }
      }
    }
    if (!found.size) throw new Error("OVapi gaf geen metrostations");
    return [...found.values()]
      .map((s) => ({ ...s, lijnen: [...s.lijnen].sort(), codes: [...s.codes].sort() }))
      .sort((a, b) => a.naam.localeCompare(b.naam, "nl"));
  }, now);
}

function status(p, departure, now) {
  if (p.TripStopStatus === "CANCEL") return "vervalt";
  if (p.TripStopStatus === "UNKNOWN") return "onbekend";
  if (["DRIVING", "ARRIVED"].includes(p.TripStopStatus) && departure - now <= LIVE_WINDOW) return "live";
  return "gepland";
}

/** Een rit telt mee als hetzelfde ritnummer eerst bij `from` en later bij `to` stopt. */
export function liveTrips(data, from, to, now) {
  const passes = (codes) => codes.flatMap((c) => Object.entries(data[c]?.Passes ?? {}));
  const ends = new Map(passes(to));
  const trips = [];
  for (const [key, p] of passes(from)) {
    const end = ends.get(key);
    if (!end || end.UserStopOrderNumber <= p.UserStopOrderNumber || p.TripStopStatus === "PASSED") continue;
    const planned = parseLocal(p.TargetDepartureTime);
    const state = status(p, parseLocal(p.ExpectedDepartureTime), now);
    const live = state === "live" || state === "gepland";
    const departure = live ? parseLocal(p.ExpectedDepartureTime) : planned;
    trips.push({
      lijn: p.LinePublicNumber, richting: p.DestinationName50, perron: null, vertrek: departure, gepland: planned,
      aankomst: parseLocal(live ? end.ExpectedArrivalTime : end.TargetArrivalTime), status: state,
    });
  }
  return trips;
}

export function plannedTrips(day, from, to) {
  const has = (id, station) => slug(day.haltes[id]?.naam ?? "") === station;
  return day.ritten.flatMap((trip) => {
    const start = trip.stops.findIndex(([id]) => has(id, from));
    if (start < 0) return [];
    const end = trip.stops.slice(start + 1).find(([id]) => has(id, to));
    if (!end) return [];
    const [stop, , departure] = trip.stops[start];
    return [{
      lijn: trip.lijn, richting: trip.richting, perron: day.haltes[stop].perron,
      vertrek: departure * 1e3, gepland: departure * 1e3, aankomst: end[1] * 1e3, status: "gepland",
    }];
  });
}

/** Live gaat voor; de dienstregeling vult het perron aan en alles wat na de laatste live rit komt. */
export function merge(live, planned) {
  const same = (a, b) => a.lijn === b.lijn && Math.abs(a.gepland - b.gepland) < 90e3;
  const horizon = Math.max(-Infinity, ...live.map((t) => t.gepland));
  return [
    ...live.map((t) => ({ ...t, perron: planned.find((p) => same(p, t))?.perron ?? null })),
    ...planned.filter((p) => p.gepland > horizon && !live.some((t) => same(p, t))),
  ].sort((a, b) => a.vertrek - b.vertrek);
}

async function plan(from, to, now, fetcher) {
  const days = [-1, 0, 1].map((d) => local(now + d * 864e5).slice(0, 10));
  const loaded = await Promise.allSettled(days.map((d) =>
    cached(`plan ${d}`, 3 * 3600e3, () => json(`${PLAN}/${d}.json`, fetcher), now)));
  return loaded.flatMap((r) => (r.status === "fulfilled" ? plannedTrips(r.value, from, to) : []));
}

export class InputError extends Error {}

export async function trips({ van, naar, aantal = 4 }, { fetcher = fetch, now = Date.now() } = {}) {
  const [from, to] = [slug(van ?? ""), slug(naar ?? "")];
  if (!from || !to) throw new InputError("Geef 'van' en 'naar' op.");
  if (from === to) throw new InputError("'van' en 'naar' zijn hetzelfde station.");

  const planning = plan(from, to, now, fetcher);
  let live = [], fetched = null, names = {};
  try {
    const all = await stations({ fetcher, now });
    const find = (id) => {
      const s = all.find((x) => x.id === id);
      if (!s) throw new InputError(`Onbekend metrostation: ${id}. Zie /api/stations.`);
      return s;
    };
    const [a, b] = [find(from), find(to)];
    names = { from: a.naam, to: b.naam };
    const codes = [...a.codes, ...b.codes].sort().join(",");
    const result = await cached(`tpc ${codes}`, 30e3, async () =>
      ({ at: now, data: await json(`${OVAPI}/tpc/${codes}`, fetcher) }), now);
    live = liveTrips(result.data, a.codes, b.codes, now);
    fetched = result.at;
  } catch (e) {
    if (e instanceof InputError) throw e;
    console.error("OVapi niet beschikbaar:", e.message); // verder met de dienstregeling
  }

  const planned = await planning;
  if (fetched === null && !planned.length) throw new Error("Geen gegevens beschikbaar");
  const list = merge(live, planned).filter((t) => t.vertrek >= now - 15e3).slice(0, aantal);
  return {
    van: { id: from, naam: names.from ?? from },
    naar: { id: to, naam: names.to ?? to },
    bron: fetched === null ? "dienstregeling" : "live",
    opgehaald: iso(fetched ?? now),
    ritten: list.map((t) => ({
      lijn: t.lijn, richting: t.richting, perron: t.perron, status: t.status,
      vertrek: iso(t.vertrek), vertrekGepland: iso(t.gepland), aankomst: iso(t.aankomst),
      vertragingMin: t.status === "live" ? Math.round((t.vertrek - t.gepland) / 60e3) || 0 : null,
    })),
  };
}
