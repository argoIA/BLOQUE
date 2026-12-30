import { onDay, venezuelaDay } from "@/lib/days";

const clock = new Intl.DateTimeFormat("es", {
  timeZone: "America/Caracas",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
});
const tolerance = 5000;

export const isOld = (at: number, freshFrom: number) => at < freshFrom - tolerance;

export function lastSeenText(at: number, now: Date) {
  const time = clock.format(at);
  const day = onDay(venezuelaDay(new Date(at)), venezuelaDay(now));
  return `Según la última conexión, ${day} a ${time.startsWith("1:") ? "la" : "las"} ${time}.`;
}
