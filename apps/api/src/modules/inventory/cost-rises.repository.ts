import { type Columns, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";

export type CostRise = {
  productId: string;
  name: string;
  price: string;
  previousCost: string;
  cost: string;
  suggestedPrice: string;
};

const columns: Columns = {
  product_id: "plain",
  name: "plain",
  price: "decimal",
  previous_cost: "decimal",
  cost: "decimal",
  suggested_price: "decimal",
};

export function findCostRises(session: Session, businessId: string, purchaseId: string) {
  const args = { target_business_id: businessId, target_purchase_id: purchaseId };
  return readRows<CostRise>(session, "find_cost_rises", args, columns);
}
