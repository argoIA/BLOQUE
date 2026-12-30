import type { Metadata } from "next";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../components/Remember";
import { readOwner } from "../../readOwner";
import { LoadBoard } from "../components/LoadBoard";
import { readStockData, readSuppliers } from "../readInventory";

export const metadata: Metadata = { title: "Cargar inventario · Bloque" };

export default async function NewLoadPage({ params }: PageProps<"/app/[businessId]/inventory/new">) {
  const { businessId } = await readOwner(params, "inventory");
  const [stock, suppliers] = await Promise.all([readStockData(businessId), readSuppliers(businessId)]);

  return (
    <>
      <Remember stock={stock} suppliers={suppliers} />
      <LoadBoard stock={stock} suppliers={suppliers} today={venezuelaDay(new Date())} />
    </>
  );
}
