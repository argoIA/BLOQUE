import { zValidator } from "@hono/zod-validator";
import { z } from "zod";
import { trimDecimal } from "./exactJson.ts";

const invalidData = { error: { code: "invalid_data", message: "Invalid data" } };
const notFound = { error: { code: "not_found", message: "Not found" } };

export const validBody = <Schema extends z.ZodType>(schema: Schema) =>
  zValidator("json", schema, (result, c) => {
    if (!result.success) return c.json(invalidData, 400);
  });

export const validQuery = <Schema extends z.ZodType>(schema: Schema) =>
  zValidator("query", schema, (result, c) => {
    if (!result.success) return c.json(invalidData, 400);
  });

export const validBusinessId = zValidator("param", z.object({ businessId: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});

export const validIds = zValidator("param", z.object({ businessId: z.uuid(), id: z.uuid() }), (result, c) => {
  if (!result.success) return c.json(notFound, 404);
});

export const decimal = (maxDecimals: number) =>
  z
    .string()
    .regex(new RegExp(`^(0|[1-9]\\d{0,11})(\\.\\d{1,${maxDecimals}})?$`))
    .transform(trimDecimal);
export const amount = (maxDecimals = 6) => decimal(maxDecimals).refine((value) => value !== "0");
export const nameSchema = z.string().trim().min(1).max(120);
export const versionSchema = z.int().positive();
export const versionOnlySchema = z.object({ version: versionSchema });
export const statusSchema = z.object({ version: versionSchema, status: z.enum(["active", "archived"]) });
