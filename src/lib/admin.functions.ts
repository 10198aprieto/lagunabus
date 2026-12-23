import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { adminSession, checkCredentials, requireAdmin } from "./admin.server";
import { noticeInput, type ContactMessage, type Notice } from "./notice-schema";

const idInput = z.object({ id: z.uuid() });

export const getAdminSession = createServerFn({ method: "GET" }).handler(async () => {
  const session = await adminSession();
  return { user: session.data.admin === true ? (session.data.user ?? null) : null };
});

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ username: z.string().min(1).max(100), password: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => {
    if (!(await checkCredentials(data.username, data.password))) return { ok: false };
    const session = await adminSession();
    await session.update({ admin: true, user: data.username.trim().toLowerCase() });
    return { ok: true };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const session = await adminSession();
  await session.clear();
  return { ok: true };
});

export const adminListNotices = createServerFn({ method: "GET" }).handler(async (): Promise<Notice[]> => {
  await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.from("notices").select("*").order("created_at", { ascending: false }).limit(500);
  if (error) throw new Error("No se han podido cargar los avisos");
  return data;
});

export const adminSaveNotice = createServerFn({ method: "POST" })
  .inputValidator((d) => noticeInput.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const row = {
      title: data.title,
      body: data.body,
      severity: data.severity,
      line: data.line,
      starts_at: data.starts_at,
      ends_at: data.ends_at,
      published: data.published,
    };
    const { error } = data.id
      ? await supabaseAdmin.from("notices").update(row).eq("id", data.id)
      : await supabaseAdmin.from("notices").insert(row);
    if (error) throw new Error("No se ha podido guardar el aviso");
    return { ok: true };
  });

export const adminDeleteNotice = createServerFn({ method: "POST" })
  .inputValidator((d) => idInput.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("notices").delete().eq("id", data.id);
    if (error) throw new Error("No se ha podido borrar el aviso");
    return { ok: true };
  });

export const adminListMessages = createServerFn({ method: "GET" }).handler(async (): Promise<ContactMessage[]> => {
  await requireAdmin();
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error("No se han podido cargar los mensajes");
  return data;
});

export const adminSetMessageRead = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.uuid(), is_read: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").update({ is_read: data.is_read }).eq("id", data.id);
    if (error) throw new Error("No se ha podido actualizar el mensaje");
    return { ok: true };
  });

export const adminDeleteMessage = createServerFn({ method: "POST" })
  .inputValidator((d) => idInput.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_messages").delete().eq("id", data.id);
    if (error) throw new Error("No se ha podido borrar el mensaje");
    return { ok: true };
  });
