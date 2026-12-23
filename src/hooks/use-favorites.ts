import { useCallback, useEffect, useState } from "react";

const KEY = "lagunabus_favorites";
const EVENT = "lagunabus:favorites";

function read(): string[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Paradas favoritas guardadas en este navegador. */
export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setFavorites(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const toggle = useCallback((stopId: string) => {
    const current = read();
    const next = current.includes(stopId) ? current.filter((id) => id !== stopId) : [...current, stopId];
    window.localStorage.setItem(KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { favorites, toggle, isFavorite: (stopId: string) => favorites.includes(stopId) };
}
