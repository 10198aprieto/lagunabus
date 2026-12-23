import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { contactInput, type ContactInput } from "@/lib/notice-schema";
import { sendContactMessage } from "@/lib/notices.functions";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/contacto")({
  head: () =>
    seo("Contacto — LagunaBus", "Escribe a LagunaBus: sugerencias, errores en una parada o un horario, o cualquier duda sobre la web."),
  component: ContactPage,
});

function ContactPage() {
  const send = useServerFn(sendContactMessage);
  const [errors, setErrors] = useState<Partial<Record<keyof ContactInput, string>>>({});
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);
  const mutation = useMutation({
    mutationFn: (data: ContactInput) => send({ data }),
    onSuccess: (result) => {
      setSent(result.ok);
      setFailed(!result.ok);
    },
    onError: () => setFailed(true),
  });

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFailed(false);
    const form = new FormData(event.currentTarget);
    const parsed = contactInput.safeParse({
      name: String(form.get("name") ?? ""),
      email: String(form.get("email") ?? ""),
      subject: String(form.get("subject") ?? ""),
      message: String(form.get("message") ?? ""),
      website: String(form.get("website") ?? ""),
    });
    if (!parsed.success) {
      const next: Partial<Record<keyof ContactInput, string>> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof ContactInput;
        next[key] ??= issue.message;
      }
      setErrors(next);
      return;
    }
    setErrors({});
    mutation.mutate(parsed.data);
  };

  return (
    <>
      <PageHeader kicker="Contacto" title="Contacto">
        ¿Sugerencias, incidencias o has visto un error en una parada o un horario? Rellena el siguiente formulario.
      </PageHeader>
      <div className="mx-auto max-w-xl px-4 py-10">
        {sent ? (
          <div className="rounded-3xl border bg-card p-8 text-center shadow-card" role="status">
            <CheckCircle2 className="mx-auto size-10 text-primary" aria-hidden />
            <h2 className="font-display mt-4 text-3xl">Mensaje recibido</h2>
            <p className="mt-2 text-sm text-muted-foreground">Gracias por escribir. Hemos guardado tu mensaje y lo revisaremos.</p>
            <Button asChild variant="outline" className="mt-6">
              <Link to="/">Volver al inicio</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="space-y-5 rounded-3xl border bg-card p-6 shadow-card sm:p-8">
            <Field id="name" label="Nombre" error={errors.name}>
              <Input id="name" name="name" autoComplete="name" maxLength={100} className="h-11" aria-invalid={!!errors.name} />
            </Field>
            <Field id="email" label="Correo electrónico" error={errors.email}>
              <Input id="email" name="email" type="email" autoComplete="email" maxLength={200} className="h-11" aria-invalid={!!errors.email} />
            </Field>
            <Field id="subject" label="Asunto (opcional)" error={errors.subject}>
              <Input id="subject" name="subject" maxLength={150} className="h-11" />
            </Field>
            <Field id="message" label="Mensaje" error={errors.message}>
              <Textarea id="message" name="message" rows={6} maxLength={2000} aria-invalid={!!errors.message} />
            </Field>
            {/* Campo trampa para bots: las personas no lo ven. */}
            <div className="hidden" aria-hidden>
              <label htmlFor="website">No rellenar</label>
              <input id="website" name="website" tabIndex={-1} autoComplete="off" />
            </div>
            {failed ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                No se ha podido enviar el mensaje. Inténtalo de nuevo en unos minutos.
              </p>
            ) : null}
            <Button type="submit" className="h-11 w-full font-bold" disabled={mutation.isPending}>
              {mutation.isPending ? "Enviando…" : "Enviar mensaje"}
            </Button>
            <p className="text-xs text-muted-foreground">
              Usaremos tus datos solo para responderte. Más información en la{" "}
              <Link to="/politica-privacidad" className="font-medium text-primary">
                Política de Privacidad
              </Link>
              .
            </p>
          </form>
        )}
      </div>
    </>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error: string | undefined; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
