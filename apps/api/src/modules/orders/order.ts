import { z } from "zod";
import { amount, versionSchema } from "../../lib/validate.ts";
import { type PaymentMethod, paymentMethodSchema } from "../payments/payment.ts";

const most = 1_000_000;
const isUnique = (lines: { productId: string }[]) => new Set(lines.map(({ productId }) => productId)).size === lines.length;

const linesSchema = z
  .array(z.object({ productId: z.uuid(), quantity: z.int().min(1).max(most), price: amount(2) }))
  .min(1)
  .max(200)
  .refine(isUnique);
const receivedSchema = z
  .array(z.object({ productId: z.uuid(), quantity: z.int().min(0).max(most) }))
  .min(1)
  .max(200)
  .refine(isUnique);

export const newOrderSchema = z.object({
  id: z.uuid(),
  clientId: z.uuid(),
  lines: linesSchema,
});
export const orderChangeSchema = z.object({
  version: versionSchema,
  lines: linesSchema,
});
export const deliverySchema = z.object({
  version: versionSchema,
  lines: receivedSchema,
  method: paymentMethodSchema.nullable(),
});
export const cancellationSchema = z.object({
  version: versionSchema,
  note: z.string().trim().min(1).max(500),
});

export type NewOrder = z.output<typeof newOrderSchema>;
export type OrderLines = NewOrder["lines"];
export type OrderChange = z.output<typeof orderChangeSchema>;
export type Delivery = z.output<typeof deliverySchema>;
export type Cancellation = z.output<typeof cancellationSchema>;
export type Order = {
  id: string;
  code: string;
  clientId: string;
  clientName: string;
  status: "pending" | "delivered" | "cancelled";
  createdOn: string;
  deliveredOn: string | null;
  dueOn: string | null;
  cancelledOn: string | null;
  total: string;
  paid: string;
  owed: string;
  paidOn: string | null;
  version: number;
};
export type OrderLine = {
  productId: string;
  name: string;
  quantity: number;
  delivered: number | null;
  price: string;
};
export type OrderEvent = {
  id: number;
  kind: "created" | "edited" | "delivered" | "cancelled" | "paid" | "payment_cancelled";
  total: string;
  previousTotal: string | null;
  owed: string | null;
  method: PaymentMethod | null;
  note: string | null;
  happenedAt: string;
  by: string;
};
export type OrderDetail = { orderedTotal: string; lines: OrderLine[]; events: OrderEvent[] };
