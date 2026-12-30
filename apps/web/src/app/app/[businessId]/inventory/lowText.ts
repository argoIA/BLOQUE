import type { SellerMaterial } from "@bloque/api/types";

const LOW_SHARE = 0.2;

type Limited = Pick<SellerMaterial, "stockAfterPurchase"> & { lowStockAt: string | null };

export const lowText = (stock: string) => (Number(stock) < 0.005 ? "Se acabó" : "Queda poco");

export const lowLimit = ({ lowStockAt, stockAfterPurchase }: Limited) =>
  lowStockAt === null ? Number(stockAfterPurchase ?? 0) * LOW_SHARE : Number(lowStockAt);
