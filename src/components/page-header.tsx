import type { ReactNode } from "react";

export function PageHeader({ kicker, title, children }: { kicker?: string; title: string; children?: ReactNode }) {
  return (
    <div className="bg-ink text-ink-foreground">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
        {kicker ? <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{kicker}</p> : null}
        <h1 className="font-display mt-2 text-4xl sm:text-6xl">{title}</h1>
        {children ? <div className="mt-4 max-w-2xl text-base text-ink-muted sm:text-lg">{children}</div> : null}
      </div>
    </div>
  );
}
