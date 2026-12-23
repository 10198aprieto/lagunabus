import { createFileRoute } from "@tanstack/react-router";
import { alertsFeed, feedResponse } from "@/lib/gtfs-rt";
import { isNoticeActive } from "@/lib/notice-schema";
import { publicClient } from "@/lib/supabase-public.server";

// GTFS Realtime · Alerts: los avisos publicados en la web (solo datos ya públicos).
export const Route = createFileRoute("/api/public/gtfs-rt/alerts")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const now = new Date();
        const { data, error } = await publicClient()
          .from("notices")
          .select("id,title,body,line,starts_at,ends_at,published")
          .eq("published", true)
          .order("starts_at", { ascending: false })
          .limit(100);
        if (error) console.error("[gtfs-rt alerts]", error.message);
        const active = (data ?? []).filter((n) => isNoticeActive(n, now.getTime()));
        return feedResponse(request, alertsFeed(active, now), !error);
      },
    },
  },
});
