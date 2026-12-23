import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { LogOut, Mail, MailOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { LineBadge } from "@/components/line-badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  adminDeleteMessage,
  adminDeleteNotice,
  adminListMessages,
  adminListNotices,
  adminLogin,
  adminLogout,
  adminSaveNotice,
  adminSetMessageRead,
  getAdminSession,
} from "@/lib/admin.functions";
import { SEVERITIES, SEVERITY_LABEL, type Notice, type NoticeInput, type Severity } from "@/lib/notice-schema";
import { seo } from "@/lib/seo";
import { formatDateTime } from "@/lib/time";

export const Route = createFileRoute("/admin")({
  head: () => seo("Administración — LagunaBus", "Panel privado de administración de LagunaBus.", { noindex: true }),
  component: AdminPage,
});

function AdminPage() {
  const fetchSession = useServerFn(getAdminSession);
  const session = useQuery({ queryKey: ["admin", "session"], queryFn: () => fetchSession(), staleTime: 0 });

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      {session.isPending ? (
        <Skeleton className="mx-auto h-72 max-w-sm rounded-3xl" />
      ) : session.isError ? (
        <p className="text-center text-sm text-destructive">No se ha podido comprobar la sesión. Recarga la página.</p>
      ) : session.data.user ? (
        <Dashboard user={session.data.user} />
      ) : (
        <LoginForm />
      )}
    </div>
  );
}

function LoginForm() {
  const queryClient = useQueryClient();
  const login = useServerFn(adminLogin);
  const [failed, setFailed] = useState(false);
  const mutation = useMutation({
    mutationFn: (data: { username: string; password: string }) => login({ data }),
    onSuccess: async (result) => {
      setFailed(!result.ok);
      if (result.ok) await queryClient.invalidateQueries({ queryKey: ["admin"] });
    },
    onError: () => toast.error("No se ha podido iniciar sesión. Inténtalo de nuevo."),
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    mutation.mutate({ username: String(form.get("username") ?? ""), password: String(form.get("password") ?? "") });
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto max-w-sm rounded-3xl border bg-card p-7 shadow-card">
      <h1 className="font-display text-3xl">Administración</h1>
      <p className="mt-2 text-sm text-muted-foreground">Acceso privado para publicar avisos del servicio.</p>
      <div className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="username">Usuario</Label>
          <Input id="username" name="username" autoComplete="username" autoCapitalize="none" required className="h-11" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Contraseña</Label>
          <Input id="password" name="password" type="password" autoComplete="current-password" required className="h-11" />
        </div>
        {failed ? (
          <p role="alert" className="text-sm font-medium text-destructive">
            Usuario o contraseña incorrectos.
          </p>
        ) : null}
        <Button type="submit" className="h-11 w-full font-bold" disabled={mutation.isPending}>
          {mutation.isPending ? "Entrando…" : "Entrar"}
        </Button>
      </div>
    </form>
  );
}

function Dashboard({ user }: { user: string }) {
  const queryClient = useQueryClient();
  const logout = useServerFn(adminLogout);
  const logoutMutation = useMutation({
    mutationFn: () => logout(),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ["admin", "notices"] });
      queryClient.removeQueries({ queryKey: ["admin", "messages"] });
      await queryClient.invalidateQueries({ queryKey: ["admin", "session"] });
    },
  });

  return (
    <>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-4xl">Panel de administración</h1>
          <p className="mt-1 truncate text-sm text-muted-foreground">Sesión iniciada como {user}</p>
        </div>
        <Button variant="outline" onClick={() => logoutMutation.mutate()} disabled={logoutMutation.isPending}>
          <LogOut className="size-4" /> <span className="hidden sm:inline">Cerrar sesión</span>
        </Button>
      </div>
      <Tabs defaultValue="avisos" className="mt-8">
        <TabsList>
          <TabsTrigger value="avisos">Avisos</TabsTrigger>
          <TabsTrigger value="mensajes">Mensajes de contacto</TabsTrigger>
        </TabsList>
        <TabsContent value="avisos" className="mt-6">
          <NoticesAdmin />
        </TabsContent>
        <TabsContent value="mensajes" className="mt-6">
          <MessagesAdmin />
        </TabsContent>
      </Tabs>
    </>
  );
}

function noticeState(n: Notice): { label: string; variant: "default" | "secondary" | "outline" } {
  const now = Date.now();
  if (!n.published) return { label: "Borrador", variant: "outline" };
  if (Date.parse(n.starts_at) > now) return { label: "Programado", variant: "secondary" };
  if (n.ends_at && Date.parse(n.ends_at) <= now) return { label: "Caducado", variant: "outline" };
  return { label: "Visible ahora", variant: "default" };
}

function NoticesAdmin() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListNotices);
  const remove = useServerFn(adminDeleteNotice);
  const [editing, setEditing] = useState<Notice | "new" | null>(null);
  const notices = useQuery({ queryKey: ["admin", "notices"], queryFn: () => list() });
  const refresh = () =>
    Promise.all([queryClient.invalidateQueries({ queryKey: ["admin", "notices"] }), queryClient.invalidateQueries({ queryKey: ["notices"] })]);
  const removeMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async () => {
      toast.success("Aviso borrado");
      await refresh();
    },
    onError: () => toast.error("No se ha podido borrar el aviso"),
  });

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">Los avisos visibles aparecen en la portada, en la página de avisos y en las fichas de línea y parada.</p>
        <Button onClick={() => setEditing("new")} className="font-bold">
          <Plus className="size-4" /> Nuevo aviso
        </Button>
      </div>

      {notices.isPending ? (
        <Skeleton className="mt-6 h-40 w-full rounded-2xl" />
      ) : notices.isError ? (
        <p className="mt-6 text-sm text-destructive">No se han podido cargar los avisos.</p>
      ) : notices.data.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          Todavía no has publicado ningún aviso.
        </p>
      ) : (
        <ul className="mt-6 divide-y rounded-2xl border bg-card">
          {notices.data.map((n) => {
            const state = noticeState(n);
            return (
              <li key={n.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={state.variant}>{state.label}</Badge>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      {SEVERITY_LABEL[n.severity as Severity] ?? n.severity}
                    </span>
                    {n.line === "L01" || n.line === "L02" ? <LineBadge line={n.line} className="h-5 text-[10px]" /> : null}
                  </div>
                  <p className="mt-1.5 font-semibold">{n.title}</p>
                  {n.body ? <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">{n.body}</p> : null}
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Desde {formatDateTime(n.starts_at)}
                    {n.ends_at ? ` · hasta ${formatDateTime(n.ends_at)}` : " · sin fecha de fin"}
                  </p>
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" aria-label={`Editar «${n.title}»`} onClick={() => setEditing(n)}>
                    <Pencil className="size-4" />
                  </Button>
                  <ConfirmDelete
                    label={`Borrar «${n.title}»`}
                    description="El aviso dejará de mostrarse y no se podrá recuperar."
                    onConfirm={() => removeMutation.mutate(n.id)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {editing ? (
        <NoticeDialog
          key={editing === "new" ? "new" : editing.id}
          notice={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={refresh}
        />
      ) : null}
    </div>
  );
}

function ConfirmDelete({ label, description, onConfirm }: { label: string; description: string; onConfirm: () => void }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={label} className="text-destructive hover:text-destructive">
          <Trash2 className="size-4" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿{label}?</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Borrar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** ISO → valor de <input type="datetime-local"> en la hora del navegador. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function NoticeDialog({ notice, onClose, onSaved }: { notice: Notice | null; onClose: () => void; onSaved: () => Promise<unknown> }) {
  const save = useServerFn(adminSaveNotice);
  const [title, setTitle] = useState(notice?.title ?? "");
  const [body, setBody] = useState(notice?.body ?? "");
  const [severity, setSeverity] = useState<Severity>((notice?.severity as Severity | undefined) ?? "info");
  const [line, setLine] = useState<string>(notice?.line ?? "todas");
  const [startsAt, setStartsAt] = useState(toLocalInput(notice?.starts_at ?? new Date().toISOString()));
  const [endsAt, setEndsAt] = useState(toLocalInput(notice?.ends_at ?? null));
  const [published, setPublished] = useState(notice?.published ?? true);
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: (data: NoticeInput) => save({ data }),
    onSuccess: async () => {
      toast.success(notice ? "Aviso actualizado" : "Aviso publicado");
      await onSaved();
      onClose();
    },
    onError: () => setError("No se ha podido guardar. Revisa los datos e inténtalo de nuevo."),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (title.trim().length < 3) return setError("Escribe un título de al menos 3 letras.");
    if (!startsAt) return setError("Indica desde cuándo se muestra el aviso.");
    const start = new Date(startsAt);
    const end = endsAt ? new Date(endsAt) : null;
    if (end && end <= start) return setError("La fecha de fin debe ser posterior a la de inicio.");
    mutation.mutate({
      ...(notice ? { id: notice.id } : {}),
      title: title.trim(),
      body: body.trim(),
      severity,
      line: line === "L01" || line === "L02" ? line : null,
      starts_at: start.toISOString(),
      ends_at: end ? end.toISOString() : null,
      published,
    });
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{notice ? "Editar aviso" : "Nuevo aviso"}</DialogTitle>
          <DialogDescription>Se mostrará al público mientras esté publicado y dentro de su periodo.</DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="notice-title">Título</Label>
            <Input id="notice-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={140} required />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="notice-body">Texto</Label>
            <Textarea id="notice-body" value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} rows={4} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="notice-severity">Tipo</Label>
              <Select value={severity} onValueChange={(v) => setSeverity(v as Severity)}>
                <SelectTrigger id="notice-severity" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SEVERITIES.map((s) => (
                    <SelectItem key={s} value={s}>
                      {SEVERITY_LABEL[s]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notice-line">Línea afectada</Label>
              <Select value={line} onValueChange={setLine}>
                <SelectTrigger id="notice-line" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todas">Todas las líneas</SelectItem>
                  <SelectItem value="L01">L01</SelectItem>
                  <SelectItem value="L02">Búho (L02)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notice-start">Visible desde</Label>
              <Input id="notice-start" type="datetime-local" value={startsAt} onChange={(e) => setStartsAt(e.target.value)} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="notice-end">Visible hasta (opcional)</Label>
              <Input id="notice-end" type="datetime-local" value={endsAt} onChange={(e) => setEndsAt(e.target.value)} />
            </div>
          </div>
          <div className="flex items-center justify-between gap-3 rounded-xl border p-3">
            <Label htmlFor="notice-published" className="font-medium">
              Publicado
              <span className="block text-xs font-normal text-muted-foreground">Desactívalo para guardarlo como borrador.</span>
            </Label>
            <Switch id="notice-published" checked={published} onCheckedChange={setPublished} />
          </div>
          {error ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={mutation.isPending} className="font-bold">
              {mutation.isPending ? "Guardando…" : "Guardar aviso"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function MessagesAdmin() {
  const queryClient = useQueryClient();
  const list = useServerFn(adminListMessages);
  const setRead = useServerFn(adminSetMessageRead);
  const remove = useServerFn(adminDeleteMessage);
  const messages = useQuery({ queryKey: ["admin", "messages"], queryFn: () => list() });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
  const readMutation = useMutation({
    mutationFn: (data: { id: string; is_read: boolean }) => setRead({ data }),
    onSuccess: refresh,
    onError: () => toast.error("No se ha podido actualizar el mensaje"),
  });
  const removeMutation = useMutation({
    mutationFn: (id: string) => remove({ data: { id } }),
    onSuccess: async () => {
      toast.success("Mensaje borrado");
      await refresh();
    },
    onError: () => toast.error("No se ha podido borrar el mensaje"),
  });

  if (messages.isPending) return <Skeleton className="h-40 w-full rounded-2xl" />;
  if (messages.isError) return <p className="text-sm text-destructive">No se han podido cargar los mensajes.</p>;
  if (messages.data.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
        Aún no ha llegado ningún mensaje desde el formulario de contacto.
      </p>
    );
  }
  return (
    <ul className="divide-y rounded-2xl border bg-card">
      {messages.data.map((m) => (
        <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 p-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              {!m.is_read ? <Badge>Nuevo</Badge> : null}
              <span className="font-semibold">{m.name}</span>
              <a href={`mailto:${m.email}`} className="truncate text-sm text-primary underline-offset-4 hover:underline">
                {m.email}
              </a>
            </div>
            {m.subject ? <p className="mt-1 text-sm font-medium">{m.subject}</p> : null}
            <p className="mt-1 whitespace-pre-line break-words text-sm text-foreground/85">{m.message}</p>
            <p className="mt-1.5 text-xs text-muted-foreground">{formatDateTime(m.created_at)}</p>
          </div>
          <div className="flex gap-1">
            <Button
              variant="ghost"
              size="icon"
              aria-label={m.is_read ? "Marcar como no leído" : "Marcar como leído"}
              onClick={() => readMutation.mutate({ id: m.id, is_read: !m.is_read })}
            >
              {m.is_read ? <Mail className="size-4" /> : <MailOpen className="size-4" />}
            </Button>
            <ConfirmDelete
              label={`Borrar el mensaje de ${m.name}`}
              description="El mensaje se borrará para siempre."
              onConfirm={() => removeMutation.mutate(m.id)}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
