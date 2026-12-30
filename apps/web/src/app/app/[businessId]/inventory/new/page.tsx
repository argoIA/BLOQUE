import type { Metadata } from "next";
import { venezuelaDay } from "@/lib/days";
import { Remember } from "../../components/Remember";
import { readOwner } from "../../readOwner";
import { LoadBoard } from "../components/LoadBoard";
import { readMaterials, readSuppliers } from "../readInventory";

export const metadata: Metadata = { title: "Cargar inventario · Bloque" };

export default async function NewLoadPage({ params }: PageProps<"/app/[businessId]/inventory/new">) {
  const { businessId } = await readOwner(params, "inventory");
  const [materials, suppliers] = await Promise.all([readMaterials(businessId), readSuppliers(businessId)]);

  return (
    <>
      <Remember materials={materials} suppliers={suppliers} />
      <LoadBoard materials={materials} suppliers={suppliers} today={venezuelaDay(new Date())} />
    </>
  );
}
