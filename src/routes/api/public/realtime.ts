import { createFileRoute } from "@tanstack/react-router";
import { readRealtime } from "@/lib/realtime.server";

// Datos abiertos: posiciones y previsiones en vivo con los identificadores de parada del GTFS.
export const Route = createFileRoute("/api/public/realtime")({
  server: {
    handlers: {
      GET: async () => {
        const data = await readRealtime();
        return Response.json(data, {
          status: data.ok ? 200 : 503,
          headers: { "cache-control": "public, max-age=10", "access-control-allow-origin": "*" },
        });
      },
    },
  },
});
