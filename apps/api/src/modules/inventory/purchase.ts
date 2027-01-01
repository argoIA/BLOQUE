import { z } from "zod";
import { amount, nameSchema, versionSchema } from "../../lib/validate.ts";
import { type Measure, measureSchema, type Packaging, packagingSchema } from "./material.ts";

export const currencySchema = z.enum(["USD", "VES"]);
export const rateKindSchema = z.enum(["bcv_usd", "bcv_eur", "custom"]);
const MAX_LINES = 100;

const line = z.object({
  materialId: z.uuid(),
  packaging: packagingSchema,
  content: amount(),
  packages: amount(),
  price: amount(),
});
const newLine = line.extend({ name: nameSchema, measure: measureSchema });

const header = z.object({
  purchasedOn: z.iso.date(),
  supplierName: nameSchema.nullable(),
  currency: currencySchema,
  rateKind: rateKindSchema.nullable(),
  rate: amount(8).nullable(),
});

type Header = z.output<typeof header>;
export const hasRightRate = ({ currency, rateKind, rate }: Pick<Header, "currency" | "rateKind" | "rate">) =>
  (currency === "VES") === (rateKind !== null) && (rateKind === "custom") === (rate !== null);
const looseIsOne = ({ lines }: { lines: { packaging: Packaging; content: string }[] }) =>
  lines.every(({ packaging, content }) => packaging !== "loose" || content === "1");

export const newPurchaseSchema = header
  .extend({ id: z.uuid(), lines: z.array(newLine).max(MAX_LINES) })
  .refine(hasRightRate)
  .refine(looseIsOne);
export const purchaseCorrectionSchema = header
  .extend({ version: versionSchema, lines: z.array(line).max(MAX_LINES) })
  .refine(hasRightRate)
  .refine(looseIsOne);
export const cancellationSchema = z.object({ version: versionSchema, status: z.literal("cancelled") });

export type Currency = z.output<typeof currencySchema>;
export type RateKind = z.output<typeof rateKindSchema>;
export type NewPurchase = z.output<typeof newPurchaseSchema>;
export type PurchaseCorrection = z.output<typeof purchaseCorrectionSchema>;
export type PurchaseReceipt = { version: number; materials: { sentId: string; id: string }[] };
export type PurchaseLine = z.output<typeof line> & { name: string; measure: Measure; removed: boolean };
export type Purchase = Header & {
  id: string;
  version: number;
  status: "active" | "cancelled";
  supplierId: string | null;
  rateOn: string | null;
  lines: PurchaseLine[];
};
