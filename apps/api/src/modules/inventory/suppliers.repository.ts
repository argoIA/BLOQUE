import { type Columns, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { PriceRecord, Supplier } from "./supplier.ts";

const supplierColumns: Columns = {
  id: "plain",
  name: "plain",
  last_purchased_on: "plain",
  last_currency: "plain",
  last_rate_kind: "plain",
  materials: "json",
};
const priceColumns: Columns = {
  supplier_id: "plain",
  supplier_name: "plain",
  material_id: "plain",
  material_name: "plain",
  measure: "plain",
  purchase_id: "plain",
  purchased_on: "plain",
  unit_cost: "decimal",
  previous_unit_cost: "decimal",
  is_latest: "plain",
  packaging: "plain",
  content: "decimal",
  packages: "decimal",
  price: "decimal",
  currency: "plain",
  rate: "decimal",
};

export function findSuppliers(session: Session, businessId: string) {
  return readRows<Supplier>(session, "find_suppliers", { target_business_id: businessId }, supplierColumns);
}

export function findPriceHistory(
  session: Session,
  businessId: string,
  { supplierId, materialId }: { supplierId?: string | undefined; materialId?: string | undefined },
) {
  const args = {
    target_business_id: businessId,
    target_supplier_id: supplierId ?? null,
    target_material_id: materialId ?? null,
  };
  return readRows<PriceRecord>(session, "find_price_history", args, priceColumns);
}
