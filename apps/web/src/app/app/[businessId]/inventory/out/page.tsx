import type { Metadata } from "next";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../components/Remember";
import { readOwner } from "../../readOwner";
import { NewStockOut } from "../components/NewStockOut";
import { readMaterials, readSuppliers } from "../readInventory";

export const metadata: Metadata = { title: "Sacar del inventario · Bloque" };

export default async function StockOutPage({ params }: PageProps<"/app/[businessId]/inventory/out">) {
  const { businessId } = await readOwner(params, "inventory");
  const [materials, suppliers] = await Promise.all([readMaterials(businessId), readSuppliers(businessId)]);

  return (
    <>
      <Remember materials={materials} suppliers={suppliers} />
      <NewStockOut materials={materials} today={venezuelaDay(new Date())} />
    </>
  );
}
