import { ClientOnly } from "@tanstack/react-router";
import { lazy, Suspense } from "react";
import type { LiveMapProps } from "@/components/live-map-inner";
import { cn } from "@/lib/utils";

const Inner = lazy(() => import("@/components/live-map-inner"));

/** Mapa con el recorrido, las paradas y los buses en vivo. Solo se carga en el navegador. */
export function LiveMap({ className, ...props }: LiveMapProps & { className?: string }) {
  const placeholder = (
    <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-muted-foreground">Cargando mapa…</div>
  );
  return (
    <div className={cn("isolate h-[420px] overflow-hidden rounded-2xl border", className)}>
      <ClientOnly fallback={placeholder}>
        <Suspense fallback={placeholder}>
          <Inner {...props} />
        </Suspense>
      </ClientOnly>
    </div>
  );
}
