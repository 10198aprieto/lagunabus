import { createServerFn } from "@tanstack/react-start";
import { contactInput, isNoticeActive, type Notice } from "./notice-schema";
import { publicClient } from "./supabase-public.server";

/** Avisos publicados y vigentes ahora mismo. */
export const getActiveNotices = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ notices: Notice[]; error: string | null }> => {
    const { data, error } = await publicClient()
      .from("notices")
      .select("id,title,body,severity,line,starts_at,ends_at,published,created_at,updated_at")
      .eq("published", true)
      .order("starts_at", { ascending: false })
      .limit(100);
    if (error) {
      console.error("[notices]", error.message);
      return { notices: [], error: "No se han podido cargar los avisos." };
    }
    const now = Date.now();
    return { notices: data.filter((n) => isNoticeActive(n, now)), error: null };
  },
);

export const sendContactMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => contactInput.parse(d))
  .handler(async ({ data }): Promise<{ ok: boolean }> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("contact_messages")
      .insert({ name: data.name, email: data.email, subject: data.subject, message: data.message });
    if (error) {
      console.error("[contact]", error.message);
      return { ok: false };
    }
    return { ok: true };
  });
