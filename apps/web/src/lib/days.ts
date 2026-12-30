const inVenezuela = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Caracas" });
const months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const DAY = 86_400_000;

export const venezuelaDay = (moment: Date) => inVenezuela.format(moment);

const isoDay = (time: number) => new Date(time).toISOString().slice(0, 10);

export const isDay = (text: string) =>
  /^\d{4}-\d\d-\d\d$/.test(text) && !Number.isNaN(Date.parse(text)) && isoDay(Date.parse(text)) === text;

const dayBefore = (day: string) => isoDay(Date.parse(day) - DAY);

export function shortDay(day: string, today: string) {
  const [year, month, date] = day.split("-");
  const text = `${Number(date)} ${months[Number(month) - 1]}`;
  return year === today.slice(0, 4) ? text : `${text} ${year}`;
}

export function onDay(day: string, today: string) {
  const name = dayName(day, today);
  return /^\d/.test(name) ? `el ${name}` : name.toLowerCase();
}

export function dayName(day: string, today: string) {
  if (day === today) return "Hoy";
  if (day === dayBefore(today)) return "Ayer";
  return shortDay(day, today);
}
