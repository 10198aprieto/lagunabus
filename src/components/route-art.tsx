import { getDirection, stops } from "@/lib/gtfs";

/** Dibujo del recorrido real Valladolid → Laguna de Duero, para la portada. */
export function RouteArt({ className }: { className?: string }) {
  const dir = getDirection("L01", "ida");
  if (!dir) return null;
  const lats = dir.shape.map((p) => p[0]);
  const lons = dir.shape.map((p) => p[1]);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const W = 220;
  const H = 520;
  const pad = 26;
  const scale = (H - pad * 2) / (maxLat - minLat);
  const lonScale = scale * Math.cos((((minLat + maxLat) / 2) * Math.PI) / 180);
  const offsetX = (W - (maxLon - minLon) * lonScale) / 2;
  const x = (lon: number) => offsetX + (lon - minLon) * lonScale;
  const y = (lat: number) => pad + (maxLat - lat) * scale;
  const points = dir.shape.map((p) => `${x(p[1]).toFixed(1)},${y(p[0]).toFixed(1)}`).join(" ");
  const routeStops = dir.stops.map((id) => stops.find((s) => s.id === id)).filter((s) => s !== undefined);
  const first = routeStops[0];
  const last = routeStops.at(-1);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label="Recorrido de la línea entre Valladolid y Laguna de Duero">
      <polyline points={points} fill="none" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      {routeStops.map((s) => (
        <circle key={s.id} cx={x(s.lon)} cy={y(s.lat)} r="5" fill="var(--ink)" stroke="var(--ink-foreground)" strokeWidth="2.5" />
      ))}
      {first ? (
        <text x={x(first.lon) + 14} y={y(first.lat) + 4} fill="var(--ink-foreground)" fontSize="12" fontWeight="700">
          Valladolid
        </text>
      ) : null}
      {last ? (
        <text x={x(last.lon) - 14} y={y(last.lat) + 4} textAnchor="end" fill="var(--ink-foreground)" fontSize="12" fontWeight="700">
          Laguna
        </text>
      ) : null}
    </svg>
  );
}
