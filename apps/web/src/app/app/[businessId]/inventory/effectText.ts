import type { Measure } from "@bloque/api/types";
import { quantity } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";

export type Change = { name: string; measure: Measure; by: number };

const amountsIn = (changes: Change[]) =>
  changes.length > 2
    ? `${changes.length} insumos`
    : changes.map(({ name, measure, by }) => `${quantity(Math.abs(by), measure)} de ${lowerFirst(name)}`).join(" y ");

export function effectText(changes: Change[]) {
  const less = changes.filter(({ by }) => by < -0.0049);
  const more = changes.filter(({ by }) => by > 0.0049);

  return [
    less.length > 0 && `Vas a quitar del inventario ${amountsIn(less)}.`,
    more.length > 0 && `Vas a sumar otra vez al inventario ${amountsIn(more)}.`,
  ]
    .filter(Boolean)
    .join("\n");
}
