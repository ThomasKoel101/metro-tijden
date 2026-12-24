// Handmatige proef met de echte bronnen: node test/live.js
import { stations, trips } from "../lib/metro.js";
const all = await stations();
console.log(all.length, "stations:", all.map((s) => `${s.id} (${s.lijnen})`).join(", "));
for (const [van, naar] of [["waterlooplein", "bijlmer-arena"], ["bijlmer-arena", "waterlooplein"], ["noord", "zuid"]]) {
  const r = await trips({ van, naar, aantal: 6 });
  console.log(`\n${r.van.naam} -> ${r.naar.naam} | bron ${r.bron} | ${r.opgehaald}`);
  for (const t of r.ritten) console.log(JSON.stringify(t));
  if (!r.ritten.length) process.exitCode = 1;
}
