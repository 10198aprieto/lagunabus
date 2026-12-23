import { useNavigate } from "@tanstack/react-router";
import L from "leaflet";
import { useEffect, useRef } from "react";
import { useRealtime } from "@/hooks/use-realtime";
import { getStop, lines, nearestStop, stops, type LineId } from "@/lib/gtfs";
import { formatClock } from "@/lib/time";

export type LiveMapProps = {
  /** Líneas cuyo recorrido se dibuja (por defecto, todas). */
  lineIds?: LineId[];
  /** Parada que se resalta y en la que se centra el mapa. */
  focusStopId?: string;
  /** Posición de la persona, si la ha compartido. */
  me?: { lat: number; lon: number } | null;
  /** Permite hacer zoom con la rueda (solo en el mapa a pantalla completa). */
  wheelZoom?: boolean;
};

function el(tag: string, text: string, className?: string) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

export default function LiveMapInner({ lineIds, focusStopId, me, wheelZoom = false }: LiveMapProps) {
  const container = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const busLayer = useRef<L.LayerGroup | null>(null);
  const meLayer = useRef<L.LayerGroup | null>(null);
  const navigate = useNavigate();
  const { data } = useRealtime();
  const lineKey = (lineIds ?? []).join(",");

  useEffect(() => {
    if (!container.current) return;
    const map = L.map(container.current, { scrollWheelZoom: wheelZoom, zoomControl: true });
    mapRef.current = map;
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
    }).addTo(map);

    const shown = lines.filter((l) => !lineKey || lineKey.split(",").includes(l.id));
    const bounds = L.latLngBounds([]);
    const stopIds = new Set<string>();
    // El Búho se dibuja debajo y con trazo discontinuo.
    for (const line of [...shown].sort((a) => (a.night ? -1 : 1))) {
      for (const dir of line.dirs) {
        const path = L.polyline(dir.shape, {
          className: line.id === "L02" ? "route-l02" : "route-l01",
          weight: line.night ? 4 : 5,
          opacity: 0.85,
          ...(line.night ? { dashArray: "6 8" } : {}),
        }).addTo(map);
        bounds.extend(path.getBounds());
        dir.stops.forEach((id) => stopIds.add(id));
      }
    }

    for (const stop of stops) {
      if (!stopIds.has(stop.id)) continue;
      const active = stop.id === focusStopId;
      const size = active ? 20 : 14;
      const marker = L.marker([stop.lat, stop.lon], {
        icon: L.divIcon({ className: "", html: `<div class="map-stop${active ? " map-stop-active" : ""}"></div>`, iconSize: [size, size], iconAnchor: [size / 2, size / 2] }),
        title: stop.name,
        zIndexOffset: active ? 500 : 0,
      }).addTo(map);
      const box = document.createElement("div");
      box.append(el("strong", stop.name), el("div", `Parada ${stop.id} · ${stop.town}`));
      const link = el("a", "Ver próximos buses →");
      link.setAttribute("href", `/parada/${stop.slug}`);
      link.addEventListener("click", (event) => {
        event.preventDefault();
        void navigate({ to: "/parada/$slug", params: { slug: stop.slug } });
      });
      box.append(link);
      marker.bindPopup(box);
    }

    busLayer.current = L.layerGroup().addTo(map);
    meLayer.current = L.layerGroup().addTo(map);

    const focus = focusStopId ? getStop(focusStopId) : undefined;
    if (focus) map.setView([focus.lat, focus.lon], 16);
    else if (bounds.isValid()) map.fitBounds(bounds, { padding: [24, 24] });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lineKey, focusStopId, wheelZoom, navigate]);

  useEffect(() => {
    const layer = busLayer.current;
    if (!layer) return;
    layer.clearLayers();
    for (const bus of data?.vehicles ?? []) {
      const marker = L.marker([bus.lat, bus.lon], {
        icon: L.divIcon({ className: "", html: `<div class="map-bus">${bus.id.replace(/[^\w-]/g, "").slice(0, 4)}</div>`, iconSize: [34, 34], iconAnchor: [17, 17] }),
        title: `Bus ${bus.id}`,
        zIndexOffset: 1000,
      });
      const near = nearestStop(bus.lat, bus.lon);
      const box = document.createElement("div");
      box.append(
        el("strong", `Bus ${bus.id}`),
        el("div", bus.dir ? `Hacia ${bus.dir === "ida" ? "Laguna de Duero" : "Valladolid"}` : "Sentido no disponible"),
      );
      if (near) box.append(el("div", `Cerca de ${near.stop.name}`));
      if (bus.ts) box.append(el("div", `Posición de las ${formatClock(bus.ts)}`));
      marker.bindPopup(box).addTo(layer);
    }
  }, [data, lineKey, focusStopId, wheelZoom]);

  useEffect(() => {
    const layer = meLayer.current;
    if (!layer) return;
    layer.clearLayers();
    if (me) {
      L.marker([me.lat, me.lon], {
        icon: L.divIcon({ className: "", html: '<div class="map-me"></div>', iconSize: [16, 16], iconAnchor: [8, 8] }),
        title: "Tu ubicación",
      }).addTo(layer);
    }
  }, [me, lineKey, focusStopId, wheelZoom]);

  return <div ref={container} className="h-full w-full" role="application" aria-label="Mapa de paradas y autobuses en vivo" />;
}
