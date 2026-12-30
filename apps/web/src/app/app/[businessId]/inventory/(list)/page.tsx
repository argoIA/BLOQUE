import type { Metadata } from "next";
import { readMembership } from "../../membership";
import { Remember } from "../../components/Remember";
import { InventoryBoard } from "../components/InventoryBoard";
import { SellerInventory } from "../components/SellerInventory";
import { readSellerStock, readStockData, readSuppliers } from "../readInventory";

export const metadata: Metadata = { title: "Inventario · Bloque" };

export default async function InventoryPage({ params }: PageProps<"/app/[businessId]/inventory">) {
  const { business } = await readMembership((await params).businessId);
  if (business.role === "seller") {
    const page = await readSellerStock(business.id);
    return (
      <>
        <Remember last={{ name: "sellerInventory", page }} />
        <SellerInventory {...page} />
      </>
    );
  }

  const [stock, suppliers] = await Promise.all([readStockData(business.id), readSuppliers(business.id)]);
  return (
    <>
      <Remember stock={stock} suppliers={suppliers} />
      <InventoryBoard businessId={business.id} stock={stock} suppliers={suppliers} />
    </>
  );
}
