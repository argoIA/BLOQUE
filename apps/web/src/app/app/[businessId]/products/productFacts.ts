import type { Product } from "@bloque/api/types";
import { money } from "@/lib/amounts";
import { supplierNames } from "../inventory/suppliersOf";
import { productCost } from "./product";

export function productFacts(product: Product) {
  const cost = productCost(product);

  return {
    materials: product.materials.map(({ name }) => name).join("\n"),
    suppliers: supplierNames([...new Set(product.materials.flatMap(({ suppliers }) => suppliers))]),
    cost: cost === null ? "—" : money(cost),
    price: money(Number(product.price)),
    gain: cost === null ? null : Number(product.price) - cost,
  };
}
