import type { Metadata } from "next";
import { readMembership } from "../membership";
import { Remember } from "../components/Remember";
import { InventoryBoard } from "./components/InventoryBoard";
import { SellerInventory } from "./components/SellerInventory";
import { readMaterials, readSellerMaterials, readSuppliers } from "./readInventory";

export const metadata: Metadata = { title: "Inventario · Bloque" };

export default async function InventoryPage({ params }: PageProps<"/app/[businessId]/inventory">) {
  const { business } = await readMembership((await params).businessId);
  if (business.role === "seller") return <SellerInventory materials={await readSellerMaterials(business.id)} />;

  const [materials, suppliers] = await Promise.all([readMaterials(business.id), readSuppliers(business.id)]);
  return (
    <>
      <Remember materials={materials} suppliers={suppliers} />
      <InventoryBoard businessId={business.id} materials={materials} suppliers={suppliers} />
    </>
  );
}
