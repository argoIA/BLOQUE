import { z } from "zod";
import { amount, nameSchema, versionSchema } from "../../lib/validate.ts";
import type { Measure } from "../inventory/material.ts";

const content = z.object({
  name: nameSchema,
  price: amount(2),
  materials: z.array(z.object({ materialId: z.uuid(), quantity: amount() })).max(100),
});

export const newProductSchema = content.extend({ id: z.uuid() });
export const productChangeSchema = content.extend({ version: versionSchema });

export type ProductContent = z.output<typeof content>;
export type NewProduct = z.output<typeof newProductSchema>;
export type ProductChange = z.output<typeof productChangeSchema>;
export type ProductMaterial = {
  materialId: string;
  name: string;
  measure: Measure;
  quantity: string;
  cost: string | null;
  suppliers: string[];
};
export type SellerProduct = {
  id: string;
  name: string;
  price: string;
  status: "active" | "archived";
  enoughForOne: boolean;
  available: number | null;
};
export type Product = SellerProduct & { version: number; cost: string | null; materials: ProductMaterial[] };
