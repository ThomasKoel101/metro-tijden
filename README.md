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
