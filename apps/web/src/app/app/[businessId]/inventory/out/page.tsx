import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { venezuelaDay } from "@/lib/days";
import { readOwner } from "../../readOwner";
import { StockOutForm } from "../components/StockOutForm";
import { readMaterials } from "../readInventory";

export const metadata: Metadata = { title: "Sacar del inventario · Bloque" };

export default async function StockOutPage({
  params,
  searchParams,
}: PageProps<"/app/[businessId]/inventory/out">) {
  const { businessId, home } = await readOwner(params, "inventory");
  const { material } = await searchParams;
  const materials = (await readMaterials(businessId)).filter(({ status }) => status === "active");
  const [first, ...others] = materials;
  if (!first) redirect(home);

  const asked = materials.find(({ id }) => id === material);
  return (
    <StockOutForm
      businessId={businessId}
      home={home}
      back={asked ? `${home}/${asked.id}` : home}
      materials={materials}
      chosen={asked?.id ?? (others.length === 0 ? first.id : "")}
      today={venezuelaDay(new Date())}
    />
  );
}
