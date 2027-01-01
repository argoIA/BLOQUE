import type { SellerMaterial } from "@bloque/api/types";
import { quantity } from "@/lib/amounts";

type Parts = Pick<SellerMaterial, "stock" | "reserved" | "measure">;

export const availableOf = ({ stock, reserved }: Omit<Parts, "measure">) =>
  Math.max(Number((Number(stock) - Number(reserved)).toFixed(6)), 0);

export const availableText = (material: Parts) =>
  quantity(availableOf(material), material.measure);
export const reservedText = ({ reserved, measure }: Parts) =>
  quantity(Number(reserved), measure);
export const isReserved = ({ reserved }: Pick<Parts, "reserved">) =>
  Number(reserved) > 0;

export const reservedTip =
  "Lo apartado está reservado para pedidos que aún no has entregado. Sigue en el almacén, pero ya no puedes venderlo.";
