import type { Metadata } from "next";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../components/Remember";
import { readOwner } from "../../readOwner";
import { NewStockOut } from "../components/NewStockOut";
import { readStockData, readSuppliers } from "../readInventory";

export const metadata: Metadata = { title: "Sacar del inventario · Bloque" };

export default async function StockOutPage({ params }: PageProps<"/app/[businessId]/inventory/out">) {
  const { businessId } = await readOwner(params, "inventory");
  const [stock, suppliers] = await Promise.all([readStockData(businessId), readSuppliers(businessId)]);

  return (
    <>
      <Remember stock={stock} suppliers={suppliers} />
      <NewStockOut stock={stock} today={venezuelaDay(new Date())} />
    </>
  );
}
