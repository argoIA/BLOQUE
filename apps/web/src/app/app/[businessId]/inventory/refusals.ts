import type { Measure } from "@bloque/api/types";
import type { Refusal } from "@/lib/attempt";
import { shortDay } from "@/lib/days";
import { quantity } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";
import type { Errors } from "./checkLoad";

type MeasureDetails = { name: string; measure: Measure };
export type StockDetails = {
  materialId: string;
  name: string;
  measure: Measure;
  reason: "not_enough" | "not_yet" | "already_out";
  available: string;
  gone: string;
  shortOn: string;
};

export const measureProblem = ({ name, measure }: MeasureDetails) =>
  `${name} ${measure === "unit" ? "se cuenta por unidades." : "se mide en kilos."}`;

export function purchaseProblem({ code, details }: Refusal): { errors: Errors; problem: string | null } {
  if (code === "future_date") return { errors: { day: "Elige hoy o un día anterior." }, problem: null };
  if (code === "rate_missing") return { errors: { rate: "Escribe la tasa que te cobraron." }, problem: null };
  if (code === "measure_mismatch") {
    const problem = measureProblem(details as MeasureDetails);
    return { errors: { name: problem }, problem };
  }
  if (code === "repeated_material") return { errors: {}, problem: "Hay un insumo repetido en la lista. Deja uno solo." };
  return { errors: {}, problem: "Revisa los datos e inténtalo otra vez." };
}

type StockChange = { today: string; movesDay?: boolean; ending: string };

export function stockProblem(details: unknown, { today, movesDay = false, ending }: StockChange) {
  const { name, measure, reason, gone, available, shortOn } = details as StockDetails;
  const material = lowerFirst(name);
  if (reason === "not_enough") return `Solo tienes ${quantity(Number(available), measure)}.`;
  if (reason === "already_out") return `De ${material} ya salieron ${quantity(Number(gone), measure)}. ${ending}`.trim();
  const day = shortOn === today ? "Hoy" : `El ${shortDay(shortOn, today)}`;
  return `${day} ya habías sacado ${material} de aquí. ${movesDay ? "Elige una fecha anterior." : ending}`.trim();
}
