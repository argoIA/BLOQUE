import { quantity } from "@/lib/amounts";
import type { Stocked } from "../outbox/projected";

type Unsent = Pick<Stocked, "coming" | "leaving" | "measure">;

export const unsentLines = ({ coming, leaving, measure }: Unsent) => [
  ...(coming > 0 ? [`Sin enviar: +${quantity(coming, measure)}`] : []),
  ...(leaving > 0 ? [`Sin enviar: −${quantity(leaving, measure)}`] : []),
];

export function costNote({ isCostLate, isNew }: Pick<Stocked, "isCostLate" | "isNew">) {
  if (!isCostLate) return null;
  return isNew ? "El costo se calcula al enviarse." : "Costo y valor sin las cargas por enviar.";
}
