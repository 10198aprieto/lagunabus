import { queryOptions, useQuery } from "@tanstack/react-query";
import { AlertTriangle, Info, Megaphone } from "lucide-react";
import { LineBadge } from "@/components/line-badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Notice, Severity } from "@/lib/notice-schema";
import { getActiveNotices } from "@/lib/notices.functions";
import { formatDateTime } from "@/lib/time";
import { cn } from "@/lib/utils";

export const noticesQuery = queryOptions({
  queryKey: ["notices", "active"],
  queryFn: () => getActiveNotices(),
  staleTime: 60_000,
});

const STYLE: Record<Severity, { box: string; icon: typeof Info; label: string }> = {
  info: { box: "border-primary/40 bg-accent/60", icon: Info, label: "Información" },
  warning: { box: "border-warning bg-warning/20", icon: Megaphone, label: "Aviso" },
  critical: { box: "border-destructive/60 bg-destructive/10", icon: AlertTriangle, label: "Importante" },
};

export function NoticeCard({ notice, className }: { notice: Notice; className?: string }) {
  const style = STYLE[(notice.severity as Severity) in STYLE ? (notice.severity as Severity) : "info"];
  const Icon = style.icon;
  return (
    <article className={cn("rounded-2xl border-l-4 border p-4 sm:p-5", style.box, className)}>
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="size-4 text-foreground" aria-hidden />
        <span className="text-foreground">{style.label}</span>
        {notice.line === "L01" || notice.line === "L02" ? <LineBadge line={notice.line} className="h-6" /> : <span>· Todas las líneas</span>}
      </div>
      <h3 className="mt-2 text-lg font-bold leading-snug">{notice.title}</h3>
      {notice.body ? <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-foreground/85">{notice.body}</p> : null}
      <p className="mt-3 text-xs text-muted-foreground">
        Desde el {formatDateTime(notice.starts_at)}
        {notice.ends_at ? ` · hasta el ${formatDateTime(notice.ends_at)}` : ""}
      </p>
    </article>
  );
}

/** Lista de avisos vigentes que se carga en el navegador (portada y fichas). */
export function NoticesPreview({ limit, line }: { limit?: number; line?: "L01" | "L02" }) {
  const { data, isPending } = useQuery(noticesQuery);
  if (isPending) return <Skeleton className="h-24 w-full rounded-2xl" />;
  if (data?.error) return <p className="text-sm text-muted-foreground">{data.error}</p>;
  const all = (data?.notices ?? []).filter((n) => !line || n.line === null || n.line === line);
  const notices = limit ? all.slice(0, limit) : all;
  if (notices.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">
        No hay avisos activos. El servicio funciona con normalidad según el horario programado.
      </p>
    );
  }
  return (
    <div className="space-y-3">
      {notices.map((n) => (
        <NoticeCard key={n.id} notice={n} />
      ))}
    </div>
  );
}
