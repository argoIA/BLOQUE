import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .nullish()
  .transform((value) => value || null);

const taxId = optionalText
  .transform((value) => value && value.replace(/[\s-]/g, "").toUpperCase())
  .refine((value) => !value || /^[VEJPGC]\d{9}$/.test(value))
  .transform((value) => value && `${value.slice(0, 1)}-${value.slice(1, 9)}-${value.slice(9)}`);

export const newBusinessSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1),
  legalName: optionalText,
  taxId,
  fiscalAddress: optionalText,
});

export type NewBusiness = z.output<typeof newBusinessSchema>;
export type Business = { id: string; name: string };
export type JoinedBusiness = Business & { role: "owner" | "seller" };
