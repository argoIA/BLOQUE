import type { Supplier } from "@bloque/api/types";

export const suppliersOf = (materialId: string, suppliers: Supplier[]) =>
  suppliers
    .filter(({ materials }) => materials.some((material) => material.materialId === materialId))
    .sort((a, b) => b.lastPurchasedOn.localeCompare(a.lastPurchasedOn))
    .map(({ name }) => name);

export function supplierNames(names: string[]) {
  if (names.length === 0) return "Sin proveedor";
  return names.length < 3 ? names.join(" y ") : `${names[0]} y ${names.length - 1} más`;
}
