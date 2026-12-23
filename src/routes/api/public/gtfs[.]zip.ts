import { createFileRoute } from "@tanstack/react-router";
import gtfsZip from "@/assets/gtfs-laguna-de-duero.zip.asset.json";

// Dirección estable del GTFS estático: redirige al archivo vigente.
export const Route = createFileRoute("/api/public/gtfs.zip")({
  server: {
    handlers: {
      GET: ({ request }) =>
        new Response(null, {
          status: 302,
          headers: { location: new URL(gtfsZip.url, request.url).toString(), "cache-control": "public, max-age=300" },
        }),
    },
  },
});
