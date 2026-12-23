import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { stops } from "@/lib/gtfs";

const TOWNS = ["Laguna de Duero", "Valladolid"] as const;

export function StopSelect({
  value,
  onChange,
  placeholder,
  id,
  exclude,
}: {
  value: string;
  onChange: (stopId: string) => void;
  placeholder: string;
  id?: string;
  exclude?: string;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger {...(id ? { id } : {})} className="h-11 w-full bg-card">
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="max-h-80">
        {TOWNS.map((town) => (
          <SelectGroup key={town}>
            <SelectLabel>{town}</SelectLabel>
            {stops
              .filter((s) => s.town === town && s.id !== exclude)
              .map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
          </SelectGroup>
        ))}
      </SelectContent>
    </Select>
  );
}
