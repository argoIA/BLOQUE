import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { readOwner } from "../../../readOwner";
import { SupplierBoard } from "../../components/SupplierBoard";
import { readPrices, readSuppliers } from "../../readInventory";
import { Remember } from "../../../components/Remember";

export const metadata: Metadata = { title: "Proveedor · Bloque" };

export default async function SupplierPage({
  params,
}: PageProps<"/app/[businessId]/inventory/suppliers/[supplierId]">) {
  const { businessId, home } = await readOwner(params, "inventory");
  const { supplierId } = await params;
  const supplier = (await readSuppliers(businessId)).find(({ id }) => id === supplierId);
  if (!supplier) notFound();

  const page = {
    businessId,
    home,
    supplier,
    prices: await readPrices(businessId, { supplierId }),
    today: venezuelaDay(new Date()),
  };

  return (
    <>
      <Remember last={{ name: "supplier", page }} />
      <SupplierBoard {...page} />
    </>
  );
}
