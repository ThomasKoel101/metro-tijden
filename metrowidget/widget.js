// Volgende metro op een vaste route, uit de dienstregeling in deze widget. Tik op de pijlen: heen of terug.
// DIENSTREGELING (gemaakt door pack.py)
const NAMES = ["Noord", "Noorderpark", "Centraal Station", "Rokin", "Vijzelgracht", "De Pijp", "Europaplein", "Zuid", "Amstelveenseweg", "Henk Sneevlietweg", "Heemstedestraat", "Lelylaan", "Postjesweg", "Jan van Galenstraat", "Burg. De Vlugtlaan", "Sloterdijk", "Isolatorweg", "RAI", "Overamstel", "Van der Madeweg", "Duivendrecht", "Strandvliet", "Bijlmer ArenA", "Bullewijk", "Holendrecht", "Reigersbos", "Gein", "Spaklerweg", "Amstelstation", "Wibautstraat", "Weesperplein", "Waterlooplein", "Nieuwmarkt", "Gaasperplas", "Kraaiennest", "Ganzenhoef", "Verrijn Stuartweg", "Diemen Zuid", "Venserpolder"];
const PROFILES = ["52 01234567 3r3r3c3c2i3o4o", "52 76543210 503h2n3c3c3v3d", "51 89:;<=>?@ 4v2e2a2p2m313c46", "50 @?>=<;:987ABCDEFGHIJ 50372n2k3a232e4w353t5d462n2c2p2a3e3b2j", "50 CDEFGHIJ 2n2c2p2a3e3b2j", "54 KLMNOP2 3c3c3c2s2n2x", "51 KLMNOP2 3c3c3c2s2n2x", "50 89:;<=>?@ 4v2e2a2p2m313c46", "51 @?>=<;:987ABKLMNOP2 46372n2k3a232e4w5n4060463c3c3c2s2n2x", "54 JIHGFEDCKLMNOP2 3l3i2x2i2p263h463c3c3c2s2n2x", "53 KLMNOP2 3c3c3c2s2n2x", "50 JIHGFEDCBA789:;<=>?@ 3l3i3c2x2p263h3c4t3y2k4v2e2a2p2m313c46", "54 CDEFGHIJ 322r3j2a3e3b2j", "53 QRSTUVCKLMNOP2 2i3c292r2i503c3c3c3c2s2n2x", "54 2PONMLKCDEFGHIJ 3c2i2i2l393c46322r3j2a3e3b2j", "51 2PONMLKBA789:;<=>?@ 3c2i2i3c3c3c3r5f692k4v2e2a2p2m313c46", "53 2PONMLKCVUTSRQ 3c2i2i2l392i503z2p2m382p2b", "51 @?>=<;:987ABKLMNOP2 50372n2k3a232e5a3l3q5d3f2i3c3c2i2a2q", "50 CDEFGHIJ 2f2c2p2a3e3b2r", "50 @?>=<;:987ABCDEFGHIJ 50372n2k3a232e5a594r63462n2c2y2a353b3d", "50 JIHGFEDCBA789:;<=>?@ 3l3e302j2p264b465u5f2k4v2e342p2m31503c", "53 QRSTUVCKLMNOP2 2h2p292o2g5t3c2i3c3c2i2a2q", "54 JIHGFEDCKLMNOP2 4f3x302u2p263h462i3c3c2i2a2q", "50 89:;<=>?@ 4v2e342p2m313c3c", "51 2PONMLKBA789:;<=>?@ 2y262e2l392i3a4t402k4v2e342p2m31503c", "53 2PONMLKCVUTSRQ 2y262e2l392i463z2j2m2b2p2k", "54 2PONMLKCDEFGHIJ 2y262e2l392i462n2c2y2a35452j", "51 2PONMLKBA789:;<=>?@ 2y262e2l392i3a4t402k4v2e342p2m31463c", "51 @?>=<;:987ABKLMNOP2 46372n2k3a232e4w583x5o463c3c3c2i2a2q", "54 JIHGFEDCKLMNOP2 3l3x3c2x2x2d3h3c2i3c3c2i2a2q", "50 JIHGFEDCBA789:;<=>?@ 3l3e302j2p263h3c504l2k4v2e342p2m313c3c", "53 QRSTUVCKLMNOP2 2h2p292o2g4z3c2i3c3c2i2a2q", "50 @?>=<;:987ABCDEFGHIJ 46372n2k3a232e4w3k3x5o462n2c2y2a353b2j", "51 2PONMLKBA789:;<=>?@ 2y262e2l433c3r5f5f2k4v2e342p2m313c3c", "54 2PONMLKCDEFGHIJ 2y262e2l392i462n2c3d2a353q2j", "51 2PONMLKBA789:;<=>?@ 3c2i2i3c3c2i3r5f502k4g2e2a2p2m313c46", "50 @?>=<;:987ABCDEFGHIJ 46372n2k3a232e4w3z3t5d3c2n2c2p2a3e3b2j", "53 2PONMLKCVUTSRQ 3c2i2i2l392i463z2p2m382p2b", "54 JIHGFEDCKLMNOP2 3l3i2x2i2p263h462i3c3c2s2n2x", "53 QRSTUVCKLMNOP2 2i3c292r2i50463c3c3c2s2n2x", "51 7ABKLMNOP2 3c5u463c3c3c2s2n2x", "50 CDEFGHIJ 2n2c2g2a3n3b2j", "51 @?>=<;:987ABKLMNOP2 50372n2k3a232e5j3l3q543f2i3c3c2i2a2q", "50 @?>=<;:987ABCDEFGHIJ 50372n2k3a232e4w353t5d3c2n2c2p2a3e3b2j", "54 JIHGFEDCKLMNOP2 3l3i2x2i2p263h3c3c3c3c2s2n2x", "53 QRSTUVCKLMNOP2 2i3c292r2i5u3c3c3c3c2s2n2x", "52 210 2y3d", "54 2PONMKCDEFGHIJ 3c2i2i2l5n3v2s2m2p2a3e3b2j", "54 KMNOP2 6o3c2s2n2x", "54 JIHGFEDCKMNOP2 3l3i2x2i2p26323g5u382s2n2x", "54 2PONMKCDEFGHIJ 3c2i2i2l5r46322r3j2a3e3b2j", "50 @?>=<;:987ABCVUTSRQ 50372n2k2v232r4w2s3k57463z2p2m382p2b", "50 QRSTUVCBA789:;<=>?@ 2i3c292r2i503c5k2x3m4v2e252p2m31343r", "54 CDEFGHIJ 2n2c2y2a35452j", "50 @?>=<;:987ABCVUTSRQ 462x2n2k35232e5e323k5e4e3z2p2m2b2p2e", "54 KLMNOP2 2x3c3c2i2a2q", "54 JIHGFEDCKLMNOP2 3l3x302u2p263h3r2x3c3c2i2a2q", "50 QRSTUVCBA789:;<=>?@ 2h2p292r2i4u3b4t3z5e4v2e2s2p2m313c3c", "54 2PONMLKCDEFGHIJ 2y262e2l392i462n2c3d2k3a3b2j"];
const DAYTYPES = ["0:etc.go.4,gko.ci.b,ka0.8c.5,lgi.7i.2,lwc.8c.g,pnc.a0.1y,190u.96.2,19ic.8c.q,1fko.a0.2,1g76.ci.1a;1:fri.go.4,hiu.ci.b,l9u.8c.o,qvi.a0.1y,1a9u.8c.s,1gsu.ci.1b;2:g3n.p0.3;3:g40.p0.7,1jp0.p0.e,1u36.p0.2;4:g4u.p0.2;5:gao.p0.2;6:ggi.p0.2;7:ggz.p0.2;8:gi6.p0.5,1je6.o6.2,1ks6.o6.2,1m66.p0.c,1u90.p0.2;9:gko.p0.6,kmi.zj6.2,1kuo.p0.e;a:gpo;b:guo.p0.6,1kfo.p0.e,1u90.y6.2;c:gx6;d:gy0.p0.6,1kj0.p0.e,1ucc;e:gyu.p0.7,1kju.p0.h;f:h6c.p0.6,1krc.p0.b,1tqo.p0.2,1vto;g:hdu.p0.6,1k9u.p0.3,1mdo.o6.2,1nqu.p0.9,1uo0.p0.2;h:jz6.j6.2,kz0.go.1p;i:knc;j:kqo.go.1r;k:kvo.go.1q;l:kz0.go.1q;m:l2c.go.1p;n:l8n;o:lcc.hi.2,mai.go.18,17l6.go.f;p:lhc.go.1r,1eo6.k0.a;q:lpo.go.1r,1ey6;r:16nu.go.2;s:1d7o.k0.b;t:1dco.k0.c;u:1doc.k0.c;v:1dro.k0.c;w:1e1o.k0.a;x:1ej6.ku.2,1fo0.k0.9;y:1fi6.k0.9;z:1sb0.p0.2,1v4o;10:1te6;11:1tz0;12:1upo;13:1v9o", "0:ke6.ci.m,s0c.au.2,sl6.a0.2e,1gjo.ci.19;1:lcc.ci.m,syi.au.2,tjc.a0.2e,1hhu.ci.19;2:kcz.5zu.2;3:jl0.p0.c,1jp0.p0.3,1lsu.o6.2,1n60.p0.9,1u36.p0.2;4:rlc;5:jtc.ic.2,l2c;6:jbu.p0.2;7:jxz.p0.2;8:jz6.p0.a,1je6.o6.2,1ks6.o6.2,1m66.p0.c,1u90.p0.2;9:k1o.p0.b,1k5o.p0.f;b:kbo.p0.b,1kfo.p0.e,1u90.y6.2;c:kci;d:l40.p0.a,1kj0.p0.e,1ucc;e:kfu.p0.c,1kju.p0.h;f:jyc.p0.c,1krc.p0.b,1tqo.p0.2,1vto;g:lju.p0.8,r30.pu.2,1k9u.p0.3,1mei.nc.2,1nqu.p0.9,1uo0.p0.2;h:rgc.1uo.2;i:jlu;j:roo.go.1c;k:rto.go.1b;l:rx0.go.1b;m:rki.fu.2,sh0.go.19;o:sac.hi.2,t8i.go.1a;p:sfc.go.1c,1eo6.k0.a;q:sno.go.1c,1ey6;s:1d7o.k0.b;t:1dco.k0.c;u:1doc.k0.c;v:1dro.k0.c;w:1e1o.k0.a;x:1ej6.ku.2,1fo0.k0.9;y:1fi6.k0.9;z:1sb0.p0.2,1v4o;11:1tz0;14:k5u;15:kau;16:qx6.zu.2,sdo.go.2,tro.go.16;17:1te6;18:1upo;19:1v9o", "0:etc.go.4,gko.ci.b,ka0.8c.5,lgi.7i.2,lwc.8c.g,pnc.a0.1y,190u.96.2,19ic.8c.q,1fko.a0.2,1g76.ci.b;1:fri.go.4,hiu.ci.b,l9u.8c.o,qvi.a0.1y,1a9u.8c.s,1gsu.ci.c;2:g3n.p0.3;3:g40.p0.7,1jp0;4:g4u.p0.2;5:gao.p0.2;6:ggi.p0.2;7:ggz.p0.2;8:gi6.p0.5,1je6;9:gko.p0.6,kmi;a:gpo;b:guo.p0.6;c:gx6;d:gy0.p0.6;e:gyu.p0.7,1kju.p0.2;f:h6c.p0.6;g:hdu.p0.6,1k9u.p0.2;h:jz6.j6.2,kz0.go.1p;i:knc;j:kqo.go.1r;k:kvo.go.1q;l:kz0.go.1q;m:l2c.go.1p;n:l8n;o:lcc.hi.2,mai.go.18,17l6.go.f;p:lhc.go.1r,1eo6.k0.a;q:lpo.go.1r,1ey6;r:16nu.go.2;s:1d7o.k0.b;t:1dco.k0.c;u:1doc.k0.c;v:1dro.k0.c;w:1e1o.k0.a;x:1ej6.ku.2,1fo0.k0.9;y:1fi6.k0.9", "0:3yi.o6.2,5bo.p0.7,abo.1e0.8,ke6.ci.m,s0c.au.2,sl6.a0.2e,1gjo.ci.19;1:4ro.p0.9,b5o.1e0.8,lcc.ci.m,syi.au.2,tjc.a0.2e,1hhu.ci.19;2:kcz.5zu.2;3:jl0.p0.c,1jp0.p0.3,1lsu.o6.2,1n60.p0.9,1u36.p0.2;4:rlc;5:jtc.ic.2,l2c;6:jbu.p0.2;7:jxz.p0.2;8:jz6.p0.a,1je6.o6.2,1ks6.o6.2,1m66.p0.c,1u90.p0.2;9:k1o.p0.b,1k5o.p0.f;b:kbo.p0.b,1kfo.p0.e,1u90.y6.2;c:kci;d:l40.p0.a,1kj0.p0.e,1ucc;e:kfu.p0.c,1kju.p0.h;f:jyc.p0.c,1krc.p0.b,1tqo.p0.2,1vto;g:lju.p0.8,r30.pu.2,1k9u.p0.3,1mei.nc.2,1nqu.p0.9,1uo0.p0.2;h:rgc.1uo.2;i:jlu;j:roo.go.1c;k:rto.go.1b;l:rx0.go.1b;m:rki.fu.2,sh0.go.19;o:sac.hi.2,t8i.go.1a;p:sfc.go.1c,1eo6.k0.a;q:sno.go.1c,1ey6;s:1d7o.k0.b;t:1dco.k0.c;u:1doc.k0.c;v:1dro.k0.c;w:1e1o.k0.a;x:1ej6.ku.2,1fo0.k0.9;y:1fi6.k0.9;z:1sb0.p0.2,1v4o;11:1tz0;14:k5u;15:kau;16:qx6.zu.2,sdo.go.2,tro.go.16;17:1te6;18:1upo;19:1v9o;1a:460.dc.2;1b:460.p0.9,b40.1e0.6;1c:460.p0.3;1d:5nc.p0.5,9tc.1e0.7;1e:jg0", "0:hm6.ci.u,s0c.au.2,sl6.a0.2e,1gjo.ci.19;1:ikc.ci.u,syi.au.2,tjc.a0.2e,1hhu.ci.19;2:hkz.8ru.2;3:gt0.1e0.2,iw0.p0.d,1jp0.p0.3,1lsu.o6.2,1n60.p0.9,1u36.p0.2;4:rlc;5:h1c.ic.2,iac;6:gju.p0.2;7:h5z.p0.2;8:h76.p0.e,1je6.o6.2,1ks6.o6.2,1m66.p0.c,1u90.p0.2;9:h9o.p0.f,1k5o.p0.f;b:hjo.p0.f,1kfo.p0.e,1u90.y6.2;c:hki;d:ic0.p0.e,1kj0.p0.e,1ucc;e:hnu.p0.g,1kju.p0.h;f:h6c.p0.g,1krc.p0.b,1tqo.p0.2,1vto;g:iru.p0.c,r30.pu.2,1k9u.p0.3,1mei.nc.2,1nqu.p0.9,1uo0.p0.2;h:rgc.1uo.2;i:gtu.p0.2;j:roo.go.1c;k:rto.go.1b;l:rx0.go.1b;m:rki.fu.2,sh0.go.19;o:sac.hi.2,t8i.go.1a;p:sfc.go.1c,1eo6.k0.a;q:sno.go.1c,1ey6;s:1d7o.k0.b;t:1dco.k0.c;u:1doc.k0.c;v:1dro.k0.c;w:1e1o.k0.a;x:1ej6.ku.2,1fo0.k0.9;y:1fi6.k0.9;z:1sb0.p0.2,1v4o;10:hiu;11:1tz0;14:hdu;16:qx6.zu.2,sdo.go.2,tro.go.16;17:1te6;18:1upo;19:1v9o", "0:hm6.ci.42;1:ig6.ci.1z,172u.dc.2,17so.ci.21;5:gx6.ci.3;9:h9o.ci.r,qj0.8c.3c,1if6.ci.12;c:gt0.ci.4,i3o;e:hlc.ci.v,s8o.8c.3c,1k4u.ci.y;1f:h1c.p0.21;1g:hc6.p0.21;1h:q90", "0:ke6.ci.3u;1:l86.ci.3u;5:jp6.ci.3;9:k1o.ci.j,qj0.8c.3c,1if6.ci.12;c:jl0.ci.4,kvo;e:kdc.ci.n,s8o.8c.3c,1k4u.ci.y;1f:jtc.p0.1x;1g:k46.p0.1x;1h:q90", "0:hm6.ci.42;1:ig6.ci.1z,172u.dc.2,17so.ci.21;5:gx6.k0.2;7:hu5;c:heo.a0.3;1i:h3u.k0.2j;1j:h8f.k0.2;1k:hbc.a0.51;1l:hfi.k0.2j;1m:hpi.a0.51", "0:ke6.ci.3u;1:l86.ci.3u;5:jp6.k0.2;7:km5;c:k6o.a0.3;1i:jvu.k0.2e;1j:k0f.k0.2;1k:k3c.a0.4r;1l:k7i.k0.2e;1m:khi.a0.4r"];
const FIRST = "2026-12-23", CALENDAR = "001110002341000004100000560000041000007800000410000078000004", NORMAL = "041"; // t/m 2027-02-20
// EINDE DIENSTREGELING
const ZONE = "Europe/Amsterdam", MIN = 60000, HOUR = 60 * MIN;
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => { const p = {}; for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(when))) p[type] = +value; return dayAt(p.year, p.month, p.day); };
const clock = ms => formatOf("nl-NL", { timeZone: ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(ms));
// Begin van de dienstdag: 12 uur voor het middaguur, zodat het ook bij zomertijd klopt.
const dayStart = day => { const noon = day * DAY + 12 * HOUR; return noon - (+clock(noon).slice(0, 2) - 12) * HOUR - 12 * HOUR; };
const FIRSTDAY = Date.parse(FIRST + "T00:00:00Z") / DAY;
const typeOf = day => { const known = CALENDAR[day - FIRSTDAY]; if (known !== undefined) return +known; const w = new Date(day * DAY).getUTCDay(); return +NORMAL[w === 0 ? 2 : w === 6 ? 1 : 0]; };

// STATIONS: wat iemand intypt, zoekt eerst de hele naam, dan het begin, dan een deel.
const plain = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\b(metrostation|station|metro|amsterdam)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
const ALIAS = { cs: "centraal", amstel: "amstelstation", arena: "bijlmer arena" }, PLAIN = NAMES.map(plain);
const find = text => { const q = ALIAS[plain(text)] ?? plain(text); if (!q) return -1; for (const test of [n => n === q, n => n.startsWith(q), n => n.includes(q)]) { const i = PLAIN.findIndex(test); if (i >= 0) return i; } return -1; };

// Korte namen voor de kleine formaten en het toegangsscherm.
const SHORT = { "Centraal Station": "Centraal", "Burg. De Vlugtlaan": "De Vlugtlaan", "Jan van Galenstraat": "Galenstraat", "Henk Sneevlietweg": "Sneevlietweg", "Verrijn Stuartweg": "Stuartweg", "Van der Madeweg": "V.d. Madeweg", "Amstelveenseweg": "A'veenseweg", "Heemstedestraat": "Heemstedestr." };
const short = name => SHORT[name] ?? name;

const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const CACHE = new Map();
/** Alle ritten van station a naar b op een soort dag: [vertrek, aankomst, lijn, haltes], in seconden. */
const ridesOf = (a, b, type) => {
  const key = a + "|" + b + "|" + type;
  if (CACHE.has(key)) return CACHE.get(key);
  const rides = [], A = String.fromCharCode(48 + a), B = String.fromCharCode(48 + b);
  for (const part of DAYTYPES[type].split(";")) {
    const [p, runs] = part.split(":"), [line, stops, steps] = PROFILES[parseInt(p, 36)].split(" "), i = stops.indexOf(A), j = stops.indexOf(B);
    if (i < 0 || j <= i) continue;
    const upTo = k => { let sum = 0; for (let s = 0; s < k; s++) sum += parseInt(steps.slice(s * 2, s * 2 + 2), 36); return sum; }, dep = upTo(i), arr = upTo(j);
    for (const run of runs.split(",")) { const [start, step = 0, n = 1] = run.split(".").map(x => parseInt(x, 36)); for (let k = 0; k < n; k++) rides.push([start + k * step + dep, start + k * step + arr, line, j - i]); }
  }
  rides.sort((x, y) => x[0] - y[0]);
  CACHE.set(key, rides);
  return rides;
};
const onDay = (a, b, day) => { const start = dayStart(day); return ridesOf(a, b, typeOf(day)).map(([d, r, line, stops]) => ({ dep: start + Math.floor(d / 60) * MIN, arr: start + Math.floor(r / 60) * MIN, line, stops })); };
const ahead = (a, b, now, n) => { const today = dayOf(now, ZONE), out = []; for (let day = today - 1; day <= today + 3 && out.length < n; day++) out.push(...onDay(a, b, day).filter(x => x.dep > now)); return out.sort((x, y) => x.dep - y.dep).slice(0, n); };

const routeOf = ctx => {
  const { origin, destination } = settingsOf(ctx), typed = [origin, destination], ids = typed.map(find), key = ids.join("|"), back = !!ctx.state.flipped?.[key];
  const [a, b] = back ? [ids[1], ids[0]] : ids, missing = ids.findIndex(i => i < 0);
  return { key, a, b, from: NAMES[a], to: NAMES[b], problem: missing >= 0 ? ["Station onbekend", String(typed[missing]).slice(0, 40)] : a === b ? ["Kies twee stations", NAMES[a]] : null };
};

// VORM: een lijn op de metrokaart, in de kleur van de lijn, met een punt per halte.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" }, LEAD = { maxWidth: "infinity", frameAlign: "leading" };
const GROUND = "#15171E", INK = "#FFFFFF", GRAY = "#FFFFFFB8", NIGHT = "#14161C";
const COLORS = { 50: ["#3DBB5C", NIGHT], 51: ["#F78F2E", NIGHT], 52: ["#45B5F0", NIGHT], 53: ["#FF6B6B", NIGHT], 54: ["#FFD400", NIGHT] };
const ROOT = { containerBackground: { linear: [GROUND, GROUND] }, color: INK, tint: INK, padding: 4, lineGap: 3, ...FULL };
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...o }), second = (s, font = 13, o = {}) => t(s, font, "regular", { color: GRAY, ...o });
const sign = line => HStack({ spacing: 4, height: 28, padding: { horizontal: 8 }, background: COLORS[line][0], cornerRadius: 8 }, Icon("train", { font: 17, style: "fill", color: COLORS[line][1], label: "Metro" }), t(line, 15, "bold", { color: COLORS[line][1] }));
const mark = line => t(line, 15, "bold", { color: COLORS[line][1], background: COLORS[line][0], cornerRadius: 6, width: 30, height: 22, label: "Metro " + line });
const swap = key => Button({ action: "flip", args: { key } }, Icon("arrows-left-right", { label: "Andere richting", font: 17, weight: "semibold", color: INK, width: 32, height: 32, background: "#FFFFFF24", clip: "circle" }));
const target = (name, font, minScale = 0.86) => HStack({ spacing: 4, ...LEAD }, Icon("arrow-right", { font: 17, weight: "bold", color: INK, label: "naar" }), t(name, font, "semibold", { minScale, ...LEAD }));
const hero = (ride, now, font = 34) => {
  const o = { font, weight: "bold", color: INK, lineLimit: 1, height: Math.ceil(font * 1.2), accentable: true, ...LEAD };
  return ride.dep - now >= HOUR ? Text(clock(ride.dep), o) : Text({ timerInterval: [now, ride.dep], countsDown: true, monospacedDigit: true, ...o });
};
const track = (ride, w) => { const n = ride.stops + 1, d = 14, gap = (w - d) / (n - 1), color = COLORS[ride.line][0];
  return ZStack({ align: "leading", width: w, height: d, label: ride.stops + " haltes" }, Capsule({ fill: color, width: w, height: 6 }), Array.from({ length: n }, (_, i) => { const end = i === 0 || i === n - 1, s = end ? d : 6; return Circle({ fill: end ? color : GROUND, width: s, height: s, offset: { x: i * gap + (d - s) / 2 } }); })); };
const row = height => r => HStack({ id: String(r.dep) + r.line, spacing: 12, height, maxWidth: "infinity" }, mark(r.line), t(clock(r.dep), 15, "semibold", { monospacedDigit: true }), second("aankomst " + clock(r.arr), 15, { monospacedDigit: true, ...LEAD }));
const later = (rides, height) => List({ id: "later", spacing: 0 }, Header({ height: 32 }, t("Daarna", 15, "semibold", LEAD)), rides.map(row(height)));
const minutes = r => Math.round((r.arr - r.dep) / MIN) + " min";

const top = (r, ride, now, big = 34) => VStack({ align: "leading", spacing: 0, ...LEAD },
  HStack({ spacing: 8, height: 32 }, sign(ride.line), second("vanaf " + r.from, 13, { minScale: 0.86, ...LEAD }), swap(r.key)), Spacer({ minLength: 0, height: 8 }),
  target(r.to, 20), hero(ride, now, big), Spacer({ minLength: 0, height: 6 }));
const journey = (ride, w) => VStack({ align: "leading", spacing: 6, width: w },
  track(ride, w), HStack({ spacing: 8, width: w }, t(clock(ride.dep), 15, "semibold"), second(ride.stops === 1 ? "1 halte, " + minutes(ride) : ride.stops + " haltes, " + minutes(ride), 13, { maxWidth: "infinity" }), t(clock(ride.arr), 15, "semibold")));
// Eerste en laatste metro van deze dienstdag, in beide richtingen.
const ends = (r, now, w) => { const day = dayOf(now - 4 * HOUR, ZONE), of = (a, b) => { const all = onDay(a, b, day); return all.length ? [clock(all[0].dep), clock(all[all.length - 1].dep)] : ["geen", "geen"]; }, col = (s, weight = "semibold") => t(s, 15, weight, { width: 60, frameAlign: "trailing", color: weight === "regular" ? GRAY : INK });
  const line = (name, [x, y]) => HStack({ spacing: 8, width: w, height: 28 }, second("naar " + name, 15, { minScale: 0.86, ...LEAD }), col(x), col(y));
  return VStack({ align: "leading", spacing: 0, width: w }, HStack({ spacing: 8, width: w, height: 28 }, t("Vandaag", 15, "semibold", LEAD), col("Eerste", "regular"), col("Laatste", "regular")), line(r.to, of(r.a, r.b)), line(r.from, of(r.b, r.a))); };

const problem = ([title, text], small) => VStack({ ...ROOT, align: "leading", spacing: 6 }, Icon("train", { font: small ? 20 : 34, style: "fill", color: COLORS[54][0], label: "Metro" }), Spacer(), t(title, small ? 15 : 28, "bold", { lineLimit: small ? 2 : 1, ...LEAD }), second(text, small ? 13 : 15, { lineLimit: 2, ...LEAD }));
const next = (ctx, n) => { const r = routeOf(ctx); if (r.problem) return { r, problem: r.problem, rides: [] }; const rides = ahead(r.a, r.b, ctx.now, n); return { r, rides, problem: rides.length ? null : ["Niet direct", short(r.from) + " naar " + short(r.to)] }; };

widget = {
  layout: 2,
  settings: { origin: { title: "Vertrekpunt", type: "text", default: "Waterlooplein" }, destination: { title: "Bestemming", type: "text", default: "Bijlmer ArenA" } },
  initialState: { flipped: {} },
  refreshMinutes: 30,
  actions: { flip(ctx, args) { ctx.state.flipped = { ...ctx.state.flipped, [args.key]: !ctx.state.flipped?.[args.key] }; } },
  // Een nieuw beeld zodra een metro vertrekt, en een uur voor de eerste na een lange pauze.
  timeline(ctx) {
    const { rides } = next(ctx, 25), at = new Set();
    rides.forEach((r, i) => { at.add(r.dep); const before = i ? rides[i - 1].dep : ctx.now; if (r.dep - HOUR > before) at.add(r.dep - HOUR + 1000); });
    return [...at].filter(x => x > ctx.now).sort((x, y) => x - y).map(x => ({ at: x, state: {} }));
  },
  render(ctx) {
    const f = ctx.family, now = ctx.now, { r, rides, problem: bad } = next(ctx, 13);
    if (bad) return problem(bad, f === "small");
    const [ride, ...rest] = rides, gap = Spacer({ minLength: 0 }), w = ctx.width - 40, mixed = rest.slice(0, 2).some(x => x.line !== ride.line);
    if (f === "small") return VStack({ ...ROOT, align: "leading", spacing: 0 },
      HStack({ spacing: 0, height: 32, maxWidth: "infinity" }, sign(ride.line), gap, swap(r.key)), gap, target(short(r.to), 15), hero(ride, now), second(ride.dep - now >= HOUR ? "Eerste metro" : "om " + clock(ride.dep) + " en " + clock(rest[0].dep)));
    if (f === "medium") return HStack({ ...ROOT, spacing: 16, align: "top" },
      VStack({ align: "leading", spacing: 0, ...FULL, frameAlign: "leading" }, HStack({ spacing: 8, height: 32, ...LEAD }, sign(ride.line), second("vanaf " + short(r.from), 13, { minScale: 0.86, ...LEAD })), gap, target(r.to, 15), hero(ride, now), second("om " + clock(ride.dep) + ", aankomst " + clock(ride.arr))),
      VStack({ align: "leading", spacing: 0, width: 84 }, HStack({ spacing: 0, height: 32, width: 84 }, gap, swap(r.key)), gap, second("Daarna", 13, { width: 84, height: 18, frameAlign: "trailing" }), rest.slice(0, 2).map(x => HStack({ spacing: 8, height: 28, width: 84 }, mixed ? mark(x.line) : null, t(clock(x.dep), 15, "semibold", { monospacedDigit: true, maxWidth: "infinity", frameAlign: "trailing" })))));
    if (f === "extraWide") { const half = (ctx.width - 72) / 2; return HStack({ ...ROOT, spacing: 32, align: "top" },
      VStack({ align: "leading", spacing: 0, width: half, maxHeight: "infinity" }, top(r, ride, now, 48), journey(ride, half), gap, ends(r, now, half)), VStack({ spacing: 0, width: half, maxHeight: "infinity" }, later(rest.slice(0, 9), (ctx.height - 74) / 9))); }
    const xl = f === "extraLarge";
    return VStack({ ...ROOT, align: "leading", spacing: 0 }, top(r, ride, now), journey(ride, w), Spacer({ minLength: 0, height: 10 }), later(xl ? rest.slice(0, 7) : rest, xl ? 32.5 : (ctx.height - 231) / 4), xl ? Spacer({ minLength: 0, height: 8 }) : null, xl ? ends(r, now, w) : null);
  },
  extraWide: ctx => widget.render(ctx),
  lockScreen: {
    circular: ctx => { const { rides } = next(ctx, 1); return VStack({ spacing: 0 }, Icon("train", { font: 15, style: "fill", label: "Metro" }), t(rides.length ? clock(rides[0].dep) : "?", 15, "semibold", { minScale: 0.6 })); },
    rectangular: ctx => { const { r, rides, problem: bad } = next(ctx, 3); return VStack({ align: "leading", spacing: 0, ...LEAD }, t(bad ? bad[0] : "naar " + short(r.to), 15, "semibold", { minScale: 0.8 }), bad ? null : t("Metro " + rides[0].line + " om " + clock(rides[0].dep), 15), second(bad ? bad[1] : "Daarna " + rides.slice(1).map(x => clock(x.dep)).join(", "), 15, { color: "secondary", lineLimit: bad ? 2 : 1, minScale: 0.8 })); },
    inline: ctx => { const { r, rides } = next(ctx, 1); return Text(rides.length ? clock(rides[0].dep) + " " + short(r.to) : "Metro: controleer route", { lineLimit: 1 }); },
  },
};
