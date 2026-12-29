import { change } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { NewStockOut, StockOutChange } from "./stockOut.ts";

export function takeOutStock(session: Session, businessId: string, stockOut: NewStockOut) {
  return change(session, "take_out_stock", {
    target_business_id: businessId,
    new_stock_out_id: stockOut.id,
    target_material_id: stockOut.materialId,
    new_quantity: stockOut.quantity,
    new_reason: stockOut.reason,
    new_note: stockOut.note,
    new_taken_on: stockOut.takenOn,
  });
}

const target = (businessId: string, id: string, version: number) => ({
  target_business_id: businessId,
  target_stock_out_id: id,
  expected_version: version,
});

export function changeStockOut(session: Session, businessId: string, id: string, stockOut: StockOutChange) {
  const args = target(businessId, id, stockOut.version);
  if ("status" in stockOut) return change(session, "cancel_stock_out", args);
  return change(session, "correct_stock_out", { ...args, new_quantity: stockOut.quantity });
}

export function undoStockOut(session: Session, businessId: string, id: string, version: number) {
  return change(session, "undo_stock_out", target(businessId, id, version));
}
