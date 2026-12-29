type Reviver = (key: string, value: unknown, context: { source: string }) => unknown;

export const trimDecimal = (text: string) => (text.includes(".") ? text.replace(/\.?0+$/, "") : text);

const keepDigits: Reviver = (_, value, context) =>
  typeof value === "number" ? trimDecimal(context.source) : value;

const camelCase = (key: string) => key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());

export function camelKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(camelKeys);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, inner]) => [camelCase(key), camelKeys(inner)]));
}

export const parseExact = (json: string) => camelKeys(JSON.parse(json, keepDigits as Parameters<typeof JSON.parse>[1]));
