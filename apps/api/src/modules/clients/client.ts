import { z } from "zod";
import { nameSchema, versionSchema } from "../../lib/validate.ts";

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .transform((value) => value || null);

const content = z.object({
  name: nameSchema,
  creditDays: z.int().min(1).max(365).nullable(),
  contactName: optionalText(120),
  phone: optionalText(40),
  sellerId: z.uuid().nullable(),
});

export const newClientSchema = content.extend({ id: z.uuid() });
export const clientChangeSchema = content.extend({ version: versionSchema });

export type ClientContent = z.output<typeof content>;
export type NewClient = z.output<typeof newClientSchema>;
export type ClientChange = z.output<typeof clientChangeSchema>;
export type Client = Omit<ClientContent, "sellerId"> & {
  id: string;
  sellerId: string;
  sellerName: string;
  version: number;
  owed: string;
  overdue: string;
  overdueCount: number;
  lastOrder: {
    createdOn: string;
    lines: { productId: string; quantity: number }[];
  } | null;
};
