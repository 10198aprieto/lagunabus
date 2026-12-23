import { Moon } from "lucide-react";
import type { LineId } from "@/lib/gtfs";
import { cn } from "@/lib/utils";

const STYLE: Record<LineId, string> = {
  L01: "bg-line-l01 text-primary-foreground",
  L02: "bg-line-l02 text-primary-foreground",
};

export function LineBadge({ line, className }: { line: LineId; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 min-w-11 shrink-0 items-center justify-center gap-1 rounded-md px-2 text-xs font-bold tracking-wide",
        STYLE[line],
        className,
      )}
    >
      {line === "L02" ? (
        <>
          <Moon className="size-3" aria-hidden /> Búho
        </>
      ) : (
        "L01"
      )}
    </span>
  );
}
