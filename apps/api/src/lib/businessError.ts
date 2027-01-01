import type { ContentfulStatusCode } from "hono/utils/http-status";
import { parseExact } from "./exactJson.ts";

type Known = { code: string; status: ContentfulStatusCode; message: string };

const known: Record<string, Known> = {
  BQ002: { code: "not_found", status: 404, message: "Not found" },
  BQ003: { code: "owner_required", status: 403, message: "Only an owner can do this" },
  BQ010: { code: "not_enough_stock", status: 409, message: "There is not enough stock" },
  BQ011: { code: "stale_version", status: 409, message: "Someone else changed it first" },
  BQ012: { code: "already_cancelled", status: 409, message: "It is already cancelled" },
  BQ013: { code: "name_taken", status: 409, message: "The name is already used" },
  BQ014: { code: "measure_mismatch", status: 409, message: "The material has another measure" },
  BQ015: { code: "material_in_use", status: 409, message: "A product uses the material" },
  BQ016: { code: "material_archived", status: 409, message: "The material is no longer used" },
  BQ017: { code: "future_date", status: 400, message: "The date cannot be in the future" },
  BQ018: { code: "rate_missing", status: 409, message: "There is no rate for that day" },
  BQ019: { code: "nothing_to_undo", status: 409, message: "It is not the last thing you saved" },
  BQ020: { code: "lines_required", status: 400, message: "At least one material is required" },
  BQ021: { code: "repeated_material", status: 400, message: "A material is repeated" },
  BQ022: { code: "id_reused", status: 409, message: "The id was already used with other content" },
  BQ023: { code: "seller_unavailable", status: 409, message: "Choose an active member of the business" },
  BQ024: { code: "not_enough_for_order", status: 409, message: "There is not enough stock for the order" },
  BQ025: { code: "price_changed", status: 409, message: "A price changed" },
  BQ026: { code: "product_archived", status: 409, message: "The product is no longer sold" },
  BQ027: { code: "nothing_delivered", status: 400, message: "At least one product has to be delivered" },
  BQ028: { code: "material_reserved", status: 409, message: "An order has the material set apart" },
  BQ029: { code: "more_than_owed", status: 409, message: "The order does not owe that" },
};
const invalidData: Known = { code: "invalid_data", status: 400, message: "Invalid data" };
const invalidValues = ["22003", "22007", "22008", "22P02", "23502", "23514"];

export class BusinessError extends Error {
  readonly code: string;
  readonly status: ContentfulStatusCode;
  readonly details: unknown;

  constructor({ code, status, message }: Known, details?: unknown) {
    super(message);
    this.code = code;
    this.status = status;
    this.details = details;
  }

  get body() {
    const { code, message, details } = this;
    return { error: { code, message, ...(details ? { details } : {}) } };
  }
}

export function explainError(error: { code: string; details?: string | null }) {
  if (invalidValues.includes(error.code)) return new BusinessError(invalidData);
  const reason = known[error.code];
  return reason ? new BusinessError(reason, error.details ? parseExact(error.details) : undefined) : error;
}
