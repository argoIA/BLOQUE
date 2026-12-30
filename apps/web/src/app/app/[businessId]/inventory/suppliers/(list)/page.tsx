import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { readOwner } from "../../../readOwner";
import { SupplierList } from "../../components/SupplierList";
import { readPrices, readSuppliers } from "../../readInventory";
import { Remember } from "../../../components/Remember";

export const metadata: Metadata = { title: "Proveedores · Bloque" };

export default async function SuppliersPage({ params }: PageProps<"/app/[businessId]/inventory/suppliers">) {
  const { businessId, home } = await readOwner(params, "inventory");
  const [suppliers, prices] = await Promise.all([readSuppliers(businessId), readPrices(businessId)]);
  if (suppliers.length === 0) redirect(home);

  const page = {
    home,
    suppliers,
    prices,
    today: venezuelaDay(new Date()),
  };

  return (
    <>
      <Remember last={{ name: "suppliers", page }} />
      <SupplierList {...page} />
    </>
  );
}
