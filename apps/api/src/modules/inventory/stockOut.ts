import { z } from "zod";
import { amount, versionSchema } from "../../lib/validate.ts";
import { cancellationSchema } from "./purchase.ts";

const reasonSchema = z.enum(["damaged", "returned", "other"]);

export const newStockOutSchema = z
  .object({
    id: z.uuid(),
    materialId: z.uuid(),
    quantity: amount(),
    reason: reasonSchema,
    note: z
      .string()
      .trim()
      .max(500)
      .nullable()
      .transform((note) => note || null),
    takenOn: z.iso.date(),
  })
  .refine(({ reason, note }) => reason !== "other" || note !== null);

export const stockOutChangeSchema = z.union([
  cancellationSchema.strict(),
  z.strictObject({ version: versionSchema, quantity: amount() }),
]);

export type StockOutReason = z.output<typeof reasonSchema>;
export type NewStockOut = z.output<typeof newStockOutSchema>;
export type StockOutChange = z.output<typeof stockOutChangeSchema>;
