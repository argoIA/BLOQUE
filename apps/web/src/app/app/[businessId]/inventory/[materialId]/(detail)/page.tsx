import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { readOwner } from "../../../readOwner";
import { MaterialBoard } from "../../components/MaterialBoard";
import { readMovements, readPrices, readReservations, readStockData, readSuppliers } from "../../readInventory";
import { Remember } from "../../../components/Remember";

export const metadata: Metadata = { title: "Insumo · Bloque" };

export default async function MaterialPage({ params }: PageProps<"/app/[businessId]/inventory/[materialId]">) {
  const { businessId, home } = await readOwner(params, "inventory");
  const { materialId } = await params;
  const stock = await readStockData(businessId);
  const material = stock.materials.find(({ id }) => id === materialId);
  if (!material) notFound();
  if (material.status === "archived") redirect(`${home}/archived`);

  const [movements, prices, reservations, suppliers] = await Promise.all([
    readMovements(businessId, materialId),
    readPrices(businessId, { materialId }),
    readReservations(businessId, materialId),
    readSuppliers(businessId),
  ]);

  const page = {
    businessId,
    home,
    stock: { ...stock, materials: [material] },
    movements,
    prices,
    reservations,
    suppliers,
    today: venezuelaDay(new Date()),
  };

  return (
    <>
      <Remember last={{ name: "material", page }} />
      <MaterialBoard {...page} />
    </>
  );
}
