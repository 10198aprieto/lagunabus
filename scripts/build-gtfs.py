#!/usr/bin/env python3
"""Genera src/data/gtfs.json a partir del GTFS de Laguna de Duero (horarios buenos)
y del GTFS de Buscyl M12 (solo para emparejar los identificadores del tiempo real).

Uso: python3 scripts/build-gtfs.py <dir GTFS Laguna> <dir GTFS Buscyl M12>
"""
import csv, json, math, re, sys, unicodedata, collections

L, M = sys.argv[1].rstrip("/") + "/", sys.argv[2].rstrip("/") + "/"
MAX_MATCH_M = 100


def rd(p):
    return list(csv.DictReader(open(p, encoding="utf-8-sig")))


def secs(t):
    h, m, s = (int(x) for x in t.split(":"))
    return h * 3600 + m * 60 + s


def dist(a, b, c, d):
    x = math.radians(d - b) * math.cos(math.radians((a + c) / 2))
    y = math.radians(c - a)
    return 6371000 * math.hypot(x, y)


def slug(s):
    s = unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


stops_raw = rd(L + "stops.txt")
stops, seen = [], set()
for s in stops_raw:
    name = s["stop_name"].strip()
    name = name[0].upper() + name[1:]
    sl = slug(name)
    if sl in seen:
        sl += "-" + s["stop_id"]
    seen.add(sl)
    lat, lon = float(s["stop_lat"]), float(s["stop_lon"])
    stops.append({"id": s["stop_id"], "name": name, "lat": lat, "lon": lon, "slug": sl,
                  "town": "Valladolid" if lat >= 41.60 else "Laguna de Duero"})

shapes = collections.defaultdict(list)
for r in rd(L + "shapes.txt"):
    shapes[r["shape_id"]].append((int(r["shape_pt_sequence"]), round(float(r["shape_pt_lat"]), 5), round(float(r["shape_pt_lon"]), 5)))
shapes = {k: [[a, b] for _, a, b in sorted(v)] for k, v in shapes.items()}

trips_raw = rd(L + "trips.txt")
st = collections.defaultdict(list)
for r in rd(L + "stop_times.txt"):
    st[r["trip_id"]].append(r)
for v in st.values():
    v.sort(key=lambda r: int(r["stop_sequence"]))

ROUTES = {
    "L01": ("L01", "ida"), "L01V": ("L01", "vuelta"),
    "L02": ("L02", "ida"), "L02V": ("L02", "vuelta"),
}
routes_raw = {r["route_id"]: r for r in rd(L + "routes.txt")}
patterns, trips = {}, []
for t in trips_raw:
    rows = st[t["trip_id"]]
    line, d = ROUTES[t["route_id"]]
    key = (line, d)
    seq = [r["stop_id"] for r in rows]
    if key in patterns:
        assert patterns[key]["stops"] == seq, f"patrón distinto en {t['trip_id']}"
    else:
        patterns[key] = {"route": t["route_id"], "stops": seq, "shape": shapes[t["shape_id"]]}
    # El feed GTFS-RT numera las paradas como posición + 1.
    assert [int(r["stop_sequence"]) for r in rows] == list(range(1, len(rows) + 1)), t["trip_id"]
    times = [secs(r["departure_time"]) for r in rows]
    times[-1] = secs(rows[-1]["arrival_time"])
    trips.append({"id": t["trip_id"], "l": line, "d": d, "s": t["service_id"], "t": times})
trips.sort(key=lambda t: (t["l"], t["d"], t["s"], t["t"][0]))

lines = []
for line, name, night in (("L01", "Valladolid – Laguna de Duero", False), ("L02", "Búho Valladolid – Laguna de Duero", True)):
    r = routes_raw[line]
    lines.append({
        "id": line, "name": name, "night": night, "color": "#" + r["route_color"], "url": r["route_url"],
        "dirs": [{"id": d, "headsign": "Laguna de Duero" if d == "ida" else "Valladolid", **patterns[(line, d)]} for d in ("ida", "vuelta")],
    })

services = {c["service_id"]: [int(c[k]) for k in ("monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday")] for c in rd(L + "calendar.txt")}

# --- Emparejado con los identificadores del tiempo real (Buscyl M12) ---
m_trips = {t["trip_id"]: ("ida" if "LAGUNA" in t["trip_headsign"].upper() else "vuelta") for t in rd(M + "trips.txt")}
stop_dirs = collections.defaultdict(set)
for r in rd(M + "stop_times.txt"):
    stop_dirs[r["stop_id"]].add(m_trips[r["trip_id"]])
rt_stops = {}
for m in rd(M + "stops.txt"):
    best = min(stops, key=lambda s: dist(float(m["stop_lat"]), float(m["stop_lon"]), s["lat"], s["lon"]))
    if dist(float(m["stop_lat"]), float(m["stop_lon"]), best["lat"], best["lon"]) > MAX_MATCH_M:
        continue
    ds = stop_dirs[m["stop_id"]]
    rt_stops[m["stop_id"]] = {"s": best["id"], "d": "both" if len(ds) != 1 else next(iter(ds))}
rt = {"route": rd(M + "routes.txt")[0]["route_id"], "stops": rt_stops, "patterns": m_trips}

agency = rd(L + "agency.txt")[0]
out = {"agency": {"id": agency["agency_id"], "name": agency["agency_name"], "url": agency["agency_url"], "phone": agency["agency_phone"], "email": agency["agency_email"]},
       "stops": stops, "lines": lines, "services": services, "trips": trips, "rt": rt}
json.dump(out, open("src/data/gtfs.json", "w"), ensure_ascii=False, separators=(",", ":"))
print(len(stops), "paradas ·", len(trips), "viajes ·", len(rt_stops), "paradas con tiempo real")
