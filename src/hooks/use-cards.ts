import { useCallback, useEffect, useState } from "react";
import { parseCards, type BusCard } from "@/lib/cards";

const KEY = "lagunabus_cards";
const EVENT = "lagunabus:cards";

function read(): BusCard[] {
  return parseCards(window.localStorage.getItem(KEY));
}

function write(cards: BusCard[]) {
  window.localStorage.setItem(KEY, JSON.stringify(cards));
  window.dispatchEvent(new Event(EVENT));
}

/** Tarjetas Buscyl guardadas solo en este dispositivo. `cards` es null hasta leerlas. */
export function useCards() {
  const [cards, setCards] = useState<BusCard[] | null>(null);

  useEffect(() => {
    const sync = () => setCards(read());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const add = useCallback((card: Omit<BusCard, "id" | "createdAt">) => {
    write([...read(), { ...card, id: crypto.randomUUID(), createdAt: Date.now() }]);
  }, []);

  const remove = useCallback((id: string) => {
    write(read().filter((c) => c.id !== id));
  }, []);

  return { cards, add, remove };
}
