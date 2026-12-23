export const CARD_TONES = ["teal", "green", "ink", "amber", "red"] as const;
export type CardTone = (typeof CARD_TONES)[number];

export type BusCard = {
  id: string;
  name: string;
  /** Texto que contiene el QR de la tarjeta */
  content: string;
  tone: CardTone;
  createdAt: number;
};

const MAX_QR_LENGTH = 1000;

/** El número de la tarjeta escrito a mano: exactamente 6 cifras. */
export function isCardNumber(value: string): boolean {
  return /^\d{6}$/.test(value);
}

/** Contenido válido para guardar: lo leído de un QR (cualquier texto) o el número de 6 cifras. */
export function normalizeCardContent(value: string, source: "qr" | "number"): string | null {
  const text = value.trim();
  if (source === "number") return isCardNumber(text) ? text : null;
  return text.length > 0 && text.length <= MAX_QR_LENGTH ? text : null;
}

export function parseCards(raw: string | null): BusCard[] {
  try {
    const parsed: unknown = JSON.parse(raw ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is BusCard =>
        typeof c === "object" &&
        c !== null &&
        typeof (c as BusCard).id === "string" &&
        typeof (c as BusCard).name === "string" &&
        typeof (c as BusCard).content === "string" &&
        (CARD_TONES as readonly string[]).includes((c as BusCard).tone),
    );
  } catch {
    return [];
  }
}
