import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getRealtime } from "@/lib/realtime.functions";

/** Posiciones y previsiones en vivo; se actualiza sola cada 15 segundos. */
export function useRealtime() {
  const fetchRealtime = useServerFn(getRealtime);
  return useQuery({
    queryKey: ["realtime"],
    queryFn: () => fetchRealtime(),
    refetchInterval: 15_000,
    staleTime: 10_000,
    retry: 1,
  });
}
