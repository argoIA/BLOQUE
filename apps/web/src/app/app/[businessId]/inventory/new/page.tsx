import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { readMembership } from "../../membership";
import { LoadBoard } from "../components/LoadBoard";
import { readMaterials, readSuppliers } from "../readInventory";

export const metadata: Metadata = { title: "Cargar inventario · Bloque" };

export default async function NewLoadPage({ params }: PageProps<"/app/[businessId]/inventory/new">) {
  const { userId, business } = await readMembership((await params).businessId);
  if (business.role !== "owner") redirect(`/app/${business.id}/inventory`);

  const [materials, suppliers] = await Promise.all([readMaterials(business.id), readSuppliers(business.id)]);

  return (
    <LoadBoard
      businessId={business.id}
      draftKey={`load:${userId}:${business.id}`}
      materials={materials}
      suppliers={suppliers}
      today={venezuelaDay(new Date())}
    />
  );
}
