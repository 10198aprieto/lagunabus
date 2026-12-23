import { services, SERVICE_ORDER, type ServiceId } from "@/lib/gtfs";

const TZ = "Europe/Madrid";

const partsFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: TZ,
  hourCycle: "h23",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  weekday: "short",
});

const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

/** Festivos de fecha fija (nacionales y de Castilla y León) que usan el horario de domingos y festivos. */
const HOLIDAYS = new Set(["01-01", "01-06", "04-23", "05-01", "08-15", "10-12", "11-01", "12-06", "12-08", "12-25"]);

export type MadridDay = {
  /** AAAA-MM-DD en hora de Madrid */
  ymd: string;
  /** 0 = lunes … 6 = domingo */
  dow: number;
  /** segundos desde medianoche */
  secs: number;
  /** instante (ms) de la medianoche local de ese día */
  midnight: number;
};

export function madridDay(date: Date): MadridDay {
  const p: Record<string, string> = {};
  for (const part of partsFmt.formatToParts(date)) p[part.type] = part.value;
  const secs = Number(p["hour"]) * 3600 + Number(p["minute"]) * 60 + Number(p["second"]);
  return {
    ymd: `${p["year"]}-${p["month"]}-${p["day"]}`,
    dow: Math.max(0, DOW.indexOf(p["weekday"] ?? "Mon")),
    secs,
    midnight: Math.floor(date.getTime() / 1000) * 1000 - secs * 1000,
  };
}

export function isHoliday(ymd: string): boolean {
  return HOLIDAYS.has(ymd.slice(5));
}

/** Tipo de día (calendario del servicio) que corresponde a una fecha. */
export function serviceForDay(day: Pick<MadridDay, "ymd" | "dow">, holidays = true): ServiceId {
  if (holidays && isHoliday(day.ymd)) return "domingos_y_festivos";
  return SERVICE_ORDER.find((id) => services[id][day.dow] === 1) ?? "laborales";
}

/** "07:05" a partir de segundos desde medianoche (admite más de 24 h). */
export function formatSecs(secs: number): string {
  const h = Math.floor(secs / 3600) % 24;
  const m = Math.floor((secs % 3600) / 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

const clockFmt = new Intl.DateTimeFormat("es-ES", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
const dateTimeFmt = new Intl.DateTimeFormat("es-ES", {
  timeZone: TZ,
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

export function formatClock(ms: number): string {
  return clockFmt.format(new Date(ms));
}

export function formatDateTime(iso: string | number): string {
  return dateTimeFmt.format(new Date(iso));
}

/** Minutos que faltan, redondeando hacia abajo y sin negativos. */
export function minutesUntil(ms: number, now: number): number {
  return Math.max(0, Math.floor((ms - now) / 60000));
}
