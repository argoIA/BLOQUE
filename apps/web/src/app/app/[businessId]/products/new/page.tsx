import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { readMaterials } from "../../inventory/readInventory";
import { readOwner } from "../../readOwner";
import { ProductForm } from "../components/ProductForm";

export const metadata: Metadata = { title: "Nuevo producto · Bloque" };

export default async function NewProductPage({ params }: PageProps<"/app/[businessId]/products/new">) {
  const { businessId, home } = await readOwner(params, "products");
  const materials = (await readMaterials(businessId)).filter(({ status }) => status === "active");
  if (materials.length === 0) redirect(home);

  return <ProductForm businessId={businessId} home={home} materials={materials} product={null} previousCost={null} />;
}
