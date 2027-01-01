import { z } from "zod";
import { amount } from "../../lib/validate.ts";
import { type Currency, currencySchema, hasRightRate, type RateKind, rateKindSchema } from "../inventory/purchase.ts";

export const paymentMethodSchema = z.enum(["cash", "transfer", "mobile_payment", "zelle"]);

export const newPaymentSchema = z
  .object({
    id: z.uuid(),
    orderId: z.uuid(),
    isWhole: z.boolean(),
    amount: amount(2),
    currency: currencySchema,
    rateKind: rateKindSchema.nullable(),
    rate: amount(8).nullable(),
    method: paymentMethodSchema,
    paidOn: z.iso.date(),
  })
  .refine(hasRightRate);

export type PaymentMethod = z.output<typeof paymentMethodSchema>;
export type NewPayment = z.output<typeof newPaymentSchema>;
export type Payment = {
  id: string;
  orderId: string;
  code: string;
  clientName: string;
  value: string;
  currency: Currency;
  amount: string;
  rateKind: RateKind | null;
  rate: string | null;
  rateOn: string | null;
  method: PaymentMethod;
  paidOn: string;
  status: "active" | "cancelled";
  cancelledOn: string | null;
  isWhole: boolean;
  owed: string;
  version: number;
  byName: string;
};
