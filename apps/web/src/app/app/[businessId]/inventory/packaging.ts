import type { Measure, Packaging } from "@bloque/api/types";
import { positiveNumber, quantity } from "@/lib/amounts";

type Words = { choice: string; one: string; many: string; howMany: string };

export const packagings: Record<Packaging, Words> = {
  sack: { choice: "Saco", one: "saco", many: "sacos", howMany: "¿Cuántos sacos" },
  box: { choice: "Caja", one: "caja", many: "cajas", howMany: "¿Cuántas cajas" },
  loose: { choice: "Suelto", one: "kilo", many: "kilos", howMany: "¿Cuántos kilos" },
  pack: { choice: "Unidades", one: "paquete", many: "paquetes", howMany: "¿Cuántos paquetes" },
};

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const measureOf = (packaging: Packaging): Measure => (packaging === "pack" ? "unit" : "kg");

export const measureWord = (measure: Measure) => (measure === "unit" ? "Unidades" : "Kilos");

export function describePackaging(packaging: Packaging, content: number, measure: Measure) {
  if (packaging === "loose") return "Suelto, por kilo";
  return `${capital(packagings[packaging].one)} de ${quantity(content, measure)}`;
}

export function describeLine({ packaging, content }: { packaging: Packaging; content: string }, editsContent: boolean) {
  return editsContent && packaging !== "loose"
    ? packagings[packaging].choice
    : describePackaging(packaging, positiveNumber(content), measureOf(packaging));
}
