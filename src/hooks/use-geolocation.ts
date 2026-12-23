import { useCallback, useState } from "react";

export type GeoState =
  | { status: "idle" | "loading" }
  | { status: "ready"; lat: number; lon: number }
  | { status: "error"; message: string };

/** Pide la ubicación solo cuando la persona pulsa el botón. */
export function useGeolocation() {
  const [state, setState] = useState<GeoState>({ status: "idle" });

  const locate = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setState({ status: "error", message: "Tu navegador no permite usar la ubicación." });
      return;
    }
    setState({ status: "loading" });
    navigator.geolocation.getCurrentPosition(
      (pos) => setState({ status: "ready", lat: pos.coords.latitude, lon: pos.coords.longitude }),
      (err) =>
        setState({
          status: "error",
          message:
            err.code === err.PERMISSION_DENIED
              ? "No has dado permiso para usar tu ubicación."
              : "No se ha podido obtener tu ubicación.",
        }),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 },
    );
  }, []);

  return { state, locate };
}
