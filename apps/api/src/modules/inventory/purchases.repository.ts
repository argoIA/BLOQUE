import { change, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { NewPurchase, Purchase, PurchaseCorrection, PurchaseLine, PurchaseReceipt } from "./purchase.ts";

type SavedMaterial = { id: string } & Pick<PurchaseLine, "name" | "measure">;
type SavedPurchase = Pick<Purchase, "id" | "version" | "status"> & {
  content: Omit<Purchase, "id" | "version" | "status" | "lines"> & {
    lines: Omit<PurchaseLine, "name" | "measure">[];
    materials: SavedMaterial[];
  };
};

const paymentOf = ({ purchasedOn, currency, supplierName, rateKind, rate }: NewPurchase | PurchaseCorrection) => ({
  new_purchased_on: purchasedOn,
  new_currency: currency,
  supplier_name: supplierName,
  new_rate_kind: rateKind,
  custom_rate: rate,
});

export function addPurchase(session: Session, businessId: string, purchase: NewPurchase) {
  return change<PurchaseReceipt>(session, "add_purchase", {
    target_business_id: businessId,
    new_purchase_id: purchase.id,
    ...paymentOf(purchase),
    new_lines: purchase.lines.map(({ materialId, ...line }) => ({ material_id: materialId, ...line })),
  });
}

export function correctPurchase(session: Session, businessId: string, id: string, purchase: PurchaseCorrection) {
  return change(session, "correct_purchase", {
    target_business_id: businessId,
    target_purchase_id: id,
    expected_version: purchase.version,
    ...paymentOf(purchase),
    new_lines: purchase.lines.map(({ materialId, ...line }) => ({ material_id: materialId, ...line })),
  });
}

export function closePurchase(
  session: Session,
  operation: "cancel_purchase" | "undo_purchase",
  businessId: string,
  id: string,
  version: number,
) {
  return change(session, operation, {
    target_business_id: businessId,
    target_purchase_id: id,
    expected_version: version,
  });
}

export async function findPurchase(session: Session, businessId: string, purchaseId: string): Promise<Purchase | undefined> {
  const args = { target_business_id: businessId, target_purchase_id: purchaseId };
  const columns = { id: "plain", version: "plain", status: "plain", content: "json" } as const;
  const [saved] = await readRows<SavedPurchase>(session, "find_purchase", args, columns);
  if (!saved) return undefined;

  const { content, ...purchase } = saved;
  const { materials, lines, ...payment } = content;
  const known = new Map(materials.map((material) => [material.id, material]));
  return {
    ...purchase,
    ...payment,
    lines: lines.map((line) => {
      const { name, measure } = known.get(line.materialId) as SavedMaterial;
      return { ...line, name, measure };
    }),
  };
}
