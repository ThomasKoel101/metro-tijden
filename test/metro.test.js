import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import ritten from "../api/ritten.js";
import { clearCache, iso, parseLocal, slug, trips } from "../lib/metro.js";

const NOW = parseLocal("2026-12-24T23:50:00");
const at = (m) => iso(NOW + m * 60e3).slice(0, 19);
const pass = (status, target, expected, order) => ({
  LinePublicNumber: "54", DestinationName50: "Gein", TripStopStatus: status, UserStopOrderNumber: order,
  TargetDepartureTime: at(target), ExpectedDepartureTime: at(expected), TargetArrivalTime: at(target), ExpectedArrivalTime: at(expected),
});
const stop = (TimingPointName, TimingPointCode) => ({ TimingPointName, TimingPointCode });
const LINE = { GVB_54_2: { Line: { LinePublicNumber: "54" }, Network: {
  1: { 3: stop("Waterlooplein", "W1"), 9: stop("Station Bijlmer ArenA", "B1") },
  2: { 3: stop("Station Bijlmer ArenA", "B2"), 9: stop("Waterlooplein", "W2") } } } };
const both = (key, s, t, e) => [[key, pass(s, t, e, 3)], [key, pass(s, t + 14, e + 14, 9)]];
const RIDES = [both("a", "DRIVING", 2, 4), both("b", "CANCEL", 5, 5), both("c", "UNKNOWN", 8, 8), both("d", "DRIVING", 40, 40), both("p", "PASSED", -1, 1)];
const TPC = {
  W1: { Passes: { ...Object.fromEntries(RIDES.map((r) => r[0])), kort: pass("DRIVING", 3, 3, 3) } },
  B1: { Passes: Object.fromEntries(RIDES.map((r) => r[1])) },
  B2: { Passes: { terug: pass("DRIVING", 1, 1, 3) } }, W2: { Passes: { terug: pass("DRIVING", 15, 15, 9) } },
};
const s = (m) => (NOW + m * 60e3) / 1e3;
const PLAN = { haltes: { w: { naam: "Amsterdam, Waterlooplein", perron: "1" }, b: { naam: "Amsterdam, Station Bijlmer ArenA", perron: "2" } },
  ritten: [2, 40, 60].map((m) => ({ lijn: "54", richting: "Gein", stops: [["w", s(m), s(m)], ["b", s(m + 14), s(m + 14)]] })) };

let calls, down;
const fetcher = async (url) => {
  calls.push(url);
  if (down.some((d) => url.includes(d))) throw new Error("weg");
  const body = url.includes("/line/") ? LINE : url.includes("/tpc/") ? TPC : url.endsWith("2026-12-24.json") ? PLAN : null;
  return { ok: !!body, status: body ? 200 : 404, json: async () => body };
};
const ask = (o = {}, now = NOW) => trips({ van: "waterlooplein", naar: "bijlmer-arena", aantal: 10, ...o }, { fetcher, now });
beforeEach(() => { clearCache(); calls = []; down = []; });

test("tijden kloppen in winter en zomer", () => {
  assert.equal(iso(parseLocal("2026-12-24T21:40:00")), "2026-12-24T21:40:00+01:00");
  assert.equal(iso(parseLocal("2027-07-01T08:05:09")), "2027-07-01T08:05:09+02:00");
  assert.equal(new Date(parseLocal("2027-03-28T03:30:00")).toISOString(), "2027-03-28T01:30:00.000Z");
});
test("stationsnamen", () => assert.equal(slug("Station Bijlmer ArenA"), "bijlmer-arena"));
test("voegt live en dienstregeling samen", async () => {
  const r = await ask();
  assert.equal(r.bron, "live");
  assert.deepEqual(r.ritten.map((t) => [t.status, t.vertrek.slice(11, 16), t.vertragingMin, t.perron]), [
    ["live", "23:54", 2, "1"], ["vervalt", "23:55", null, null], ["onbekend", "23:58", null, null],
    ["gepland", "00:30", null, "1"], ["gepland", "00:50", null, "1"]]);
  assert.equal(r.ritten[0].aankomst.slice(11, 16), "00:08");
});
test("omgekeerde richting", async () => {
  const r = await ask({ van: "bijlmer-arena", naar: "waterlooplein" });
  assert.equal(r.ritten.length, 1);
});
test("valt terug op de dienstregeling", async () => {
  down = ["ovapi"];
  const r = await ask();
  assert.equal(r.bron, "dienstregeling");
  assert.deepEqual(r.ritten.map((t) => t.status), ["gepland", "gepland", "gepland"]);
});
test("werkt zonder dienstregeling en faalt pas als alles weg is", async () => {
  down = ["github.io"];
  assert.equal((await ask()).ritten.length, 4);
  clearCache(); down = ["ovapi", "github.io"];
  await assert.rejects(ask());
  down = []; assert.equal((await ask()).bron, "live"); // fout niet onthouden
});
test("bevraagt OVapi hooguit eens per 30 seconden", async () => {
  await Promise.all([ask(), ask()]); await ask({}, NOW + 29e3);
  assert.equal(calls.filter((c) => c.includes("/tpc/")).length, 1);
  await ask({}, NOW + 31e3);
  assert.equal(calls.filter((c) => c.includes("/tpc/")).length, 2);
});
test("foute invoer geeft 400", async () => {
  await assert.rejects(ask({ van: "nergens" }), /Onbekend metrostation/);
  await assert.rejects(ask({ naar: "waterlooplein" }), /hetzelfde/);
  const res = { headers: {}, setHeader(k, v) { this.headers[k] = v; }, end(b) { this.body = JSON.parse(b); } };
  await ritten({ url: "/api/ritten" }, res);
  assert.equal(res.statusCode, 400);
  assert.equal(res.headers["Access-Control-Allow-Origin"], "*");
});
