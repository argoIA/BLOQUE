import type { Product } from "@bloque/api/types";
import type { Stocked } from "../outbox/projected";

export type StockedProduct = Product & { isCostLate: boolean };

export function stockedProducts(products: Product[], materials: Stocked[]): StockedProduct[] {
  const stock = new Map(materials.map((material) => [material.id, material]));

  return products.map((product) => {
    const uses = product.materials.map(({ materialId, quantity }) => ({ quantity, material: stock.get(materialId) }));
    const isProjected = uses.some(({ material }) => material?.isProjected);
    const isEnough = uses.every(({ quantity, material }) => Number(material?.stock ?? 0) >= Number(quantity));
    return {
      ...product,
      enoughForOne: isProjected ? isEnough : product.enoughForOne,
      isCostLate: uses.some(({ material }) => material?.isCostLate),
    };
  });
}
