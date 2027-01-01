import { change, type Columns, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { Material, MaterialChange, Reservation, SellerMaterial } from "./material.ts";

const columns: Columns = {
  id: "plain",
  name: "plain",
  measure: "plain",
  status: "plain",
  stock: "decimal",
  stock_after_purchase: "decimal",
  is_low: "plain",
  reserved: "decimal",
  version: "plain",
  low_stock_at: "decimal",
  average_cost: "decimal",
  stock_value: "decimal",
  packaging: "plain",
  content: "decimal",
};

function forSeller(material: SellerMaterial): SellerMaterial {
  const { id, name, measure, status, stock, stockAfterPurchase, isLow, reserved } = material;
  return {
    id,
    name,
    measure,
    status,
    stock,
    stockAfterPurchase,
    isLow,
    reserved,
  };
}

export async function findMaterials(session: Session, businessId: string): Promise<(Material | SellerMaterial)[]> {
  const rows = await readRows<Material>(session, "find_materials", { target_business_id: businessId }, columns);
  return rows.map((row) => (row.version === null ? forSeller(row) : row));
}

export function findReservations(session: Session, businessId: string, id: string) {
  return readRows<Reservation>(
    session,
    "find_reservations",
    { target_business_id: businessId, target_material_id: id },
    {
      order_id: "plain",
      code: "plain",
      client_name: "plain",
      created_on: "plain",
      quantity: "decimal",
    },
  );
}

export async function findSavedChanges(session: Session, businessId: string): Promise<string[]> {
  const rows = await readRows<{ id: string }>(session, "find_saved_changes", { target_business_id: businessId }, { id: "plain" });
  return rows.map(({ id }) => id);
}

export function updateMaterial(session: Session, businessId: string, id: string, material: MaterialChange) {
  return change(session, "update_material", {
    target_business_id: businessId,
    target_material_id: id,
    expected_version: material.version,
    new_name: material.name,
    new_low_stock_at: material.lowStockAt,
  });
}

export function changeMaterialStatus(
  session: Session,
  businessId: string,
  id: string,
  { version, status }: { version: number; status: Material["status"] },
) {
  return change(session, status === "archived" ? "archive_material" : "restore_material", {
    target_business_id: businessId,
    target_material_id: id,
    expected_version: version,
  });
}
