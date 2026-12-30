import { z } from "zod";
import type { Measure, Packaging } from "./material.ts";
import type { Currency, RateKind } from "./purchase.ts";

export const priceHistorySchema = z.object({ supplierId: z.uuid().optional(), materialId: z.uuid().optional() });

export type SupplierMaterial = {
  materialId: string;
  name: string;
  measure: Measure;
  packaging: Packaging;
  content: string;
  priceUsd: string;
};
export type Supplier = {
  id: string;
  name: string;
  lastPurchasedOn: string;
  lastCurrency: Currency;
  lastRateKind: RateKind | null;
  materials: SupplierMaterial[];
};
export type PriceRecord = {
  supplierId: string;
  supplierName: string;
  materialId: string;
  materialName: string;
  measure: Measure;
  purchaseId: string;
  purchasedOn: string;
  unitCost: string;
  previousUnitCost: string | null;
  isLatest: boolean;
  packaging: Packaging;
  content: string;
  packages: string;
  price: string;
  currency: Currency;
  rate: string | null;
};
