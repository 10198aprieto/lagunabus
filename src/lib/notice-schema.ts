import { z } from "zod";

export const SEVERITIES = ["info", "warning", "critical"] as const;
export type Severity = (typeof SEVERITIES)[number];

export const SEVERITY_LABEL: Record<Severity, string> = {
  info: "Información",
  warning: "Aviso",
  critical: "Importante",
};

export const noticeInput = z.object({
  id: z.uuid().optional(),
  title: z.string().trim().min(3, "Escribe un título").max(140),
  body: z.string().trim().max(2000),
  severity: z.enum(SEVERITIES),
  line: z.enum(["L01", "L02"]).nullable(),
  starts_at: z.iso.datetime({ offset: true }),
  ends_at: z.iso.datetime({ offset: true }).nullable(),
  published: z.boolean(),
});
export type NoticeInput = z.infer<typeof noticeInput>;

export const contactInput = z.object({
  name: z.string().trim().min(2, "Dinos tu nombre").max(100),
  email: z.email("Escribe un correo válido").max(200),
  subject: z.string().trim().max(150),
  message: z.string().trim().min(10, "Cuéntanos un poco más (mínimo 10 caracteres)").max(2000),
  /** Campo trampa para bots: debe llegar vacío. */
  website: z.string().max(0),
});
export type ContactInput = z.infer<typeof contactInput>;

export type Notice = {
  id: string;
  title: string;
  body: string;
  severity: string;
  line: string | null;
  starts_at: string;
  ends_at: string | null;
  published: boolean;
  created_at: string;
  updated_at: string;
};

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

/** Un aviso se muestra al público si está publicado y la hora actual cae en su periodo. */
export function isNoticeActive(n: Pick<Notice, "published" | "starts_at" | "ends_at">, now: number): boolean {
  if (!n.published) return false;
  if (Date.parse(n.starts_at) > now) return false;
  return n.ends_at === null || Date.parse(n.ends_at) > now;
}
