import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { readOwner } from "../../../../readOwner";
import { StockOutFix } from "../../../components/StockOutFix";
import { readMaterials, readMovements } from "../../../readInventory";

export const metadata: Metadata = { title: "Corregir salida · Bloque" };

export default async function StockOutFixPage({
  params,
}: PageProps<"/app/[businessId]/inventory/[materialId]/stock-outs/[stockOutId]">) {
  const { businessId, home } = await readOwner(params, "inventory");
  const { materialId, stockOutId } = await params;
  const [materials, movements] = await Promise.all([readMaterials(businessId), readMovements(businessId, materialId)]);
  const material = materials.find(({ id }) => id === materialId);
  const stockOut = movements.find(({ id }) => id === stockOutId);
  if (!material || stockOut?.kind !== "stock_out") notFound();

  const back = `${home}/${materialId}`;
  if (stockOut.status === "cancelled") redirect(back);

  return (
    <StockOutFix
      businessId={businessId}
      back={back}
      material={material}
      stockOut={stockOut}
      today={venezuelaDay(new Date())}
    />
  );
}
