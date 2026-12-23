const letters: Record<string, number> = { V: 1, E: 2, J: 3, C: 3, P: 4, G: 5 };
const weights = [3, 2, 7, 6, 5, 4, 3, 2];

function compact(value: string) {
  return value.replace(/[\s-]/g, "").toUpperCase();
}

export function taxIdProblem(value: string) {
  const text = compact(value);
  const digits = text.slice(1);
  if (!text) return null;
  if (!/^[VEJPGC]/.test(text)) return "Empieza con una letra: V, E, J, P, G o C.";
  if (/\D/.test(digits)) return "Después de la letra van solo números.";
  if (digits.length < 9) return `Faltan números: lleva 9 y escribiste ${digits.length}.`;
  if (digits.length > 9) return `Sobran números: lleva 9 y escribiste ${digits.length}.`;
  return null;
}

export function isTaxId(value: string) {
  return compact(value) !== "" && taxIdProblem(value) === null;
}

export function formatTaxId(value: string) {
  const text = compact(value);
  return isTaxId(value) ? `${text.slice(0, 1)}-${text.slice(1, 9)}-${text.slice(9)}` : value;
}

export function lastNumberMatches(value: string) {
  const text = compact(value);
  const start = (letters[text.charAt(0)] ?? 0) * 4;
  const total = weights.reduce((sum, weight, index) => sum + weight * Number(text.charAt(index + 1)), start);
  const expected = 11 - (total % 11);
  return Number(text.charAt(9)) === (expected > 9 ? 0 : expected);
}
