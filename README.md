# metro-tijden

GVB-metrotijden uit de open data van [OVapi](https://gtfs.ovapi.nl). Elke nacht haalt GitHub Actions
de landelijke dienstregeling op en publiceert de metroritten als JSON op GitHub Pages:

- `data/index.json`: welke dagen er zijn en wanneer ze zijn bijgewerkt
- `data/JJJJ-MM-DD.json`: haltes en ritten per dienstdag, `stops` = `[halte, aankomst, vertrek]` in Unix-tijd

Een rit na middernacht hoort bij de vorige dienstdag. Lees dus altijd gisteren en vandaag in.

```
python3 metro.py update
python3 metro.py vertrek Waterlooplein "Bijlmer ArenA"
python3 metro.py realtime Waterlooplein "Bijlmer ArenA"
```

De branch `realtime-test` test het script met echte OVapi-data en publiceert niets.

## Databron (branch `api`)

- `GET /api/stations`: alle metrostations met `id`
- `GET /api/ritten?van=waterlooplein&naar=bijlmer-arena&aantal=4`: eerstvolgende rechtstreekse ritten

Status per rit: `live` (rijdt en vertrekt binnen 20 minuten), `gepland`, `onbekend` (toont de geplande tijd)
of `vervalt`. `bron` is `live`, of `dienstregeling` als OVapi niet bereikbaar is. OVapi wordt hooguit eens
per 30 seconden per route bevraagd. Testen: `npm test` en `node test/live.js`.
