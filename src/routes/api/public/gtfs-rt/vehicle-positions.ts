import { createFileRoute } from "@tanstack/react-router";
import { feedResponse, vehiclePositionsFeed } from "@/lib/gtfs-rt";
import { readRealtime } from "@/lib/realtime.server";

// GTFS Realtime · VehiclePositions, con el viaje del GTFS estático cuando se puede identificar.
export const Route = createFileRoute("/api/public/gtfs-rt/vehicle-positions")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const data = await readRealtime();
        return feedResponse(request, vehiclePositionsFeed(data, new Date()), data.ok);
      },
    },
  },
});
