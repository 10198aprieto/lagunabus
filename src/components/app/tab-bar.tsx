import { Link } from "@tanstack/react-router";
import { Bus, CreditCard, Map as MapIcon } from "lucide-react";
import { useIsIOS } from "@/hooks/use-is-ios";
import { cn } from "@/lib/utils";

export const APP_TABS = [
  { id: "paradas", label: "Paradas", icon: Bus },
  { id: "buscyl", label: "Buscyl", icon: CreditCard },
  { id: "mapa", label: "Mapa", icon: MapIcon },
] as const;
export type AppTab = (typeof APP_TABS)[number]["id"];

/** Menú inferior de la app: cristal flotante en iPhone, barra fija en el resto. */
export function AppTabBar({ active }: { active: AppTab }) {
  const ios = useIsIOS();
  const index = APP_TABS.findIndex((t) => t.id === active);

  const items = APP_TABS.map((tab) => {
    const current = tab.id === active;
    return (
      <Link
        key={tab.id}
        to="/app"
        search={tab.id === "paradas" ? {} : { tab: tab.id }}
        replace
        aria-current={current ? "page" : undefined}
        className={cn(
          "relative z-10 flex flex-1 flex-col items-center justify-center gap-0.5 text-xs font-semibold transition-colors",
          ios ? "h-14 rounded-full" : "h-16",
          current ? "text-primary" : "text-muted-foreground",
        )}
      >
        <tab.icon className={cn("size-6", current && !ios && "scale-110")} strokeWidth={current ? 2.4 : 2} aria-hidden />
        {tab.label}
      </Link>
    );
  });

  if (ios) {
    return (
      <nav
        aria-label="Navegación principal"
        data-style="liquid-glass"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-6 pb-[calc(env(safe-area-inset-bottom)+0.75rem)]"
      >
        <div className="liquid-glass pointer-events-auto relative flex w-full max-w-sm rounded-full p-1.5">
          <span
            aria-hidden
            className="liquid-glass-lens absolute inset-y-1.5 left-1.5 w-[calc((100%-0.75rem)/3)] rounded-full"
            style={{ transform: `translateX(${index * 100}%)` }}
          />
          {items}
        </div>
      </nav>
    );
  }

  return (
    <nav
      aria-label="Navegación principal"
      data-style="bar"
      className="fixed inset-x-0 bottom-0 z-40 border-t bg-card pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex max-w-lg">{items}</div>
    </nav>
  );
}
