import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export const OWNER = {
  name: "Mateo Fernández Prieto",
  nif: "71572693-M",
  address: "C/ San Quince, nº 7, Chalet, 47195 — Arroyo de la Encomienda (Valladolid)",
  phone: "644 869 070",
  email: "arroyobusmaps@gmail.com",
} as const;

export const LEGAL_UPDATED = "23 de diciembre de 2026";

/** Página de texto largo (legales, guías): títulos, párrafos y listas con el mismo estilo. */
export function LegalPage({ title, updated, children }: { title: string; updated?: string; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden /> Volver al inicio
      </Link>
      <h1 className="font-display mt-6 text-4xl sm:text-5xl">{title}</h1>
      {updated ? <p className="mt-3 text-sm text-muted-foreground">Última actualización: {updated}</p> : null}
      <div className="mt-8 space-y-4 text-[0.95rem] leading-relaxed text-foreground/90 [&_a]:font-medium [&_a]:text-primary [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:mt-10 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_li]:pl-1 [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
      <p className="mt-12 border-t pt-6 text-sm text-muted-foreground">© 2026 {OWNER.name} · Todos los derechos reservados</p>
    </div>
  );
}
