import { z } from "zod";
import { decimal, nameSchema, versionSchema } from "../../lib/validate.ts";

export const measureSchema = z.enum(["kg", "unit"]);
export const packagingSchema = z.enum(["sack", "box", "loose", "pack"]);
export const materialChangeSchema = z.object({
  version: versionSchema,
  name: nameSchema,
  lowStockAt: decimal(6).nullable(),
});

export type Measure = z.output<typeof measureSchema>;
export type Packaging = z.output<typeof packagingSchema>;
export type MaterialChange = z.output<typeof materialChangeSchema>;
export type SellerMaterial = {
  id: string;
  name: string;
  measure: Measure;
  status: "active" | "archived";
  stock: string;
  stockAfterPurchase: string | null;
  isLow: boolean;
  reserved: string;
};
export type Reservation = {
  orderId: string;
  code: string;
  clientName: string;
  createdOn: string;
  quantity: string;
};
export type Material = SellerMaterial & {
  version: number;
  lowStockAt: string | null;
  averageCost: string | null;
  stockValue: string;
  packaging: Packaging;
  content: string;
};
