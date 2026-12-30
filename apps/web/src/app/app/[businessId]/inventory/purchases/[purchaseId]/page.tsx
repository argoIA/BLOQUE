import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { readOwner } from "../../../readOwner";
import { PurchaseFix } from "../../components/PurchaseFix";
import { offersWithout } from "../../priceNote";
import { readMaterials, readPrices, readPurchase } from "../../readInventory";
import { Remember } from "../../../components/Remember";

export const metadata: Metadata = { title: "Corregir compra · Bloque" };

export default async function PurchasePage({
  params,
  searchParams,
}: PageProps<"/app/[businessId]/inventory/purchases/[purchaseId]">) {
  const { businessId, home } = await readOwner(params, "inventory");
  const { purchaseId } = await params;
  const { material, supplier } = await searchParams;
  const [purchase, materials, prices] = await Promise.all([
    readPurchase(businessId, purchaseId),
    readMaterials(businessId),
    readPrices(businessId),
  ]);
  const origin = materials.find(({ id, status }) => id === material && status === "active") ?? null;
  const isFromSupplier = prices.some(({ supplierId, purchaseId: id }) => supplierId === supplier && id === purchaseId);
  const supplierPage = `${home}/suppliers/${purchase.supplierId}`;
  const isOnlyPurchase = !prices.some(
    ({ supplierId, purchaseId: id }) => supplierId === supplier && id !== purchaseId,
  );
  const back = origin ? `${home}/${origin.id}` : isFromSupplier ? supplierPage : home;
  if (purchase.status === "cancelled") redirect(back);

  const page = {
    businessId,
    back,
    leaveTo: isFromSupplier && isOnlyPurchase ? home : back,
    purchase,
    origin: origin && { id: origin.id, measure: origin.measure },
    offers: offersWithout(purchaseId, prices),
    today: venezuelaDay(new Date()),
  };

  return (
    <>
      <Remember last={{ name: "purchase", page }} />
      <PurchaseFix {...page} />
    </>
  );
}
