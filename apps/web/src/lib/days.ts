const inVenezuela = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Caracas" });
const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const wholeMonths = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];
const inClock = new Intl.DateTimeFormat("es", {
  timeZone: "America/Caracas",
  hour: "numeric",
  minute: "2-digit",
  hourCycle: "h23",
});
const DAY = 86_400_000;
const HALF_YEAR = 183;

export const venezuelaDay = (moment: Date) => inVenezuela.format(moment);

const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

export const isDay = (text: string) =>
  /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(Date.parse(text)) && isoDay(Date.parse(text)) === text;

const dayBefore = (day: string) => isoDay(Date.parse(day) - DAY);

export const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

const isNear = (day: string, today: string) =>
  day.slice(0, 4) === today.slice(0, 4) || Math.abs(daysBetween(day, today)) < HALF_YEAR;

export function shortDay(day: string, today: string) {
  const [year, month, date] = day.split("-");
  const text = `${Number(date)} ${months[Number(month) - 1]}`;
  return isNear(day, today) ? text : `${text} ${year}`;
}

export function longDay(day: string, today: string) {
  const [year, month, date] = day.split("-");
  const text = `${Number(date)} de ${wholeMonths[Number(month) - 1]}`;
  return isNear(day, today) ? text : `${text} de ${year}`;
}

export const shortMoment = (moment: string, today: string) =>
  `${shortDay(venezuelaDay(new Date(moment)), today)}, ${inClock.format(new Date(moment))}`;

export function onDay(day: string, today: string) {
  const name = dayName(day, today);
  return /^\d/.test(name) ? `el ${name}` : name.toLowerCase();
}

export function dayName(day: string, today: string) {
  if (day === today) return "Hoy";
  if (day === dayBefore(today)) return "Ayer";
  return shortDay(day, today);
}
