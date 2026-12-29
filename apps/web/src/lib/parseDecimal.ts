const grouped = /^[1-9]\d{0,2}(\.\d{3})+$/;
const whole = /^\d+$/;
const MAX_WHOLE_DIGITS = 12;

export function parseDecimal(text: string, maxDecimals = 6): string | undefined {
  const typed = text.replace(/\s/g, "");
  const usesComma = typed.includes(",");
  const isGrouped = !usesComma && grouped.test(typed);
  const parts = isGrouped ? [typed] : typed.split(usesComma ? "," : ".");
  if (parts.length > 2) return undefined;

  const [start = "", end = ""] = parts;
  const units = grouped.test(start) ? start.replaceAll(".", "") : start;
  if (!whole.test(units + end) || (units !== "" && !whole.test(units))) return undefined;

  const integer = units.replace(/^0+(?=\d)/, "") || "0";
  const decimals = end.replace(/0+$/, "");
  if (integer.length > MAX_WHOLE_DIGITS || decimals.length > maxDecimals) return undefined;

  return decimals ? `${integer}.${decimals}` : integer;
}
