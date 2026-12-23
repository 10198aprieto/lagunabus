import { SERVICE_LABEL, SERVICE_ORDER, type ServiceId } from "@/lib/gtfs";
import { cn } from "@/lib/utils";

export function DayTabs({ value, onChange }: { value: ServiceId; onChange: (service: ServiceId) => void }) {
  return (
    <div role="tablist" aria-label="Tipo de día" className="flex flex-wrap gap-1.5">
      {SERVICE_ORDER.map((id) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={value === id}
          onClick={() => onChange(id)}
          className={cn(
            "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
            value === id ? "border-foreground bg-foreground text-background" : "bg-card hover:border-foreground/40",
          )}
        >
          {SERVICE_LABEL[id]}
        </button>
      ))}
    </div>
  );
}

export function isServiceId(value: unknown): value is ServiceId {
  return typeof value === "string" && (SERVICE_ORDER as string[]).includes(value);
}
