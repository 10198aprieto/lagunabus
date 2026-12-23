import { createFileRoute } from "@tanstack/react-router";
import { feedResponse, tripUpdatesFeed } from "@/lib/gtfs-rt";
import { readRealtime } from "@/lib/realtime.server";

// GTFS Realtime · TripUpdates con los trip_id, route_id y stop_id del GTFS estático.
export const Route = createFileRoute("/api/public/gtfs-rt/trip-updates")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const data = await readRealtime();
        return feedResponse(request, tripUpdatesFeed(data, new Date()), data.ok);
      },
    },
  },
});
