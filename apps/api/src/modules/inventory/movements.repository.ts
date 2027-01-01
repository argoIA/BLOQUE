import { type Columns, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { Movement } from "./movement.ts";

const columns: Columns = {
  kind: "plain",
  id: "plain",
  moved_on: "plain",
  status: "plain",
  version: "plain",
  quantity: "decimal",
  unit_cost: "decimal",
  movement_value: "decimal",
  packaging: "plain",
  content: "decimal",
  packages: "decimal",
  price: "decimal",
  currency: "plain",
  rate_kind: "plain",
  rate: "decimal",
  supplier_id: "plain",
  supplier_name: "plain",
  reason: "plain",
  note: "plain",
  first_name: "plain",
  last_name: "plain",
  created_at: "plain",
  last_change: "json",
  client_name: "plain",
};

export function findMovements(session: Session, businessId: string, materialId: string) {
  const args = { target_business_id: businessId, target_material_id: materialId };
  return readRows<Movement>(session, "find_material_movements", args, columns);
}
