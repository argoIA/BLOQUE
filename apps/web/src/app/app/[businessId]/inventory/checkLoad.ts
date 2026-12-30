import type { Material } from "@bloque/api/types";
import { positive } from "@/lib/amounts";
import { isDay } from "@/lib/days";
import { sameName } from "@/lib/text";
import { contentOf, type Load, type Payment } from "./load";
import { measureOf } from "./packaging";
import { measureProblem } from "./refusals";

export type Errors = Partial<Record<string, string>>;

const missingRate = "Escribe la tasa que te cobraron.";

export function dayProblem(day: string, today: string) {
  if (!isDay(day)) return "Elige la fecha.";
  return day > today ? "Elige hoy o un día anterior." : undefined;
}

export function checkPayment(payment: Payment, hasRate: boolean, today: string): Errors {
  const day = dayProblem(payment.day, today);
  return {
    ...(day && { day }),
    ...(payment.currency === "VES" && !hasRate && { rate: missingRate }),
  };
}

function nameProblem({ entry, lines }: Load, materials: Material[]) {
  const name = entry.name.trim();
  if (!name) return "Escribe el nombre del insumo.";
  if (lines.some((line) => sameName(line.name, name))) return `${name} ya está en esta lista.`;

  const known = materials.find((material) => sameName(material.name, name));
  if (!known || known.measure === measureOf(entry.packaging)) return undefined;
  return measureProblem(known);
}

type Context = { materials: Material[]; hasRate: boolean; today: string };

export function checkEntry(load: Load, asksSupplier: boolean, { materials, hasRate, today }: Context): Errors {
  const { entry, supplier, withoutSupplier } = load;
  const name = nameProblem(load, materials);

  return {
    ...checkPayment(load, hasRate, today),
    ...(asksSupplier &&
      !withoutSupplier &&
      !supplier.trim() && { supplier: "Escribe el proveedor o registra sin proveedor." }),
    ...(name && { name }),
    ...(!contentOf(entry) && {
      content: entry.packaging === "pack" ? "Escribe cuántas trae." : "Escribe cuántos kilos trae.",
    }),
    ...(!positive(entry.price) && { price: "Escribe un precio mayor que cero." }),
    ...(!positive(entry.packages) && {
      packages: withoutSupplier ? "Escribe la cantidad." : "Escribe la cantidad que llegó.",
    }),
  };
}

export function checkLines(load: Load, { hasRate, today }: Omit<Context, "materials">) {
  const errors = checkPayment(load, hasRate, today);
  const came = load.lines.filter(({ packages }) => packages.trim() !== "");
  const wrong = came.flatMap(({ id, packages, price }) => [
    ...(positive(packages) ? [] : [`packages:${id}`]),
    ...(positive(price) ? [] : [`price:${id}`]),
  ]);
  wrong.forEach((key) => (errors[key] = "Escribe un número mayor que cero."));

  const summary =
    wrong.length > 0
      ? "Escribe números mayores que cero en los campos marcados."
      : came.length === 0
        ? "Escribe cuánto llegó de al menos un insumo."
        : null;
  return { errors, summary };
}
