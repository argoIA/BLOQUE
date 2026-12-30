import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { readProducts } from "../../../products/readProducts";
import { readOwner } from "../../../readOwner";
import { MaterialForm } from "../../components/MaterialForm";
import { readMaterials } from "../../readInventory";

export const metadata: Metadata = { title: "Editar insumo · Bloque" };

export default async function MaterialEditPage({
  params,
}: PageProps<"/app/[businessId]/inventory/[materialId]/edit">) {
  const { businessId, home } = await readOwner(params, "inventory");
  const { materialId } = await params;
  const [materials, products] = await Promise.all([readMaterials(businessId), readProducts(businessId)]);
  const material = materials.find(({ id }) => id === materialId);
  if (!material) notFound();
  if (material.status === "archived") redirect(`${home}/archived`);

  const user = products.find(
    (product) => product.status === "active" && product.materials.some((used) => used.materialId === materialId),
  );

  return (
    <MaterialForm
      businessId={businessId}
      home={home}
      productsHref={`/app/${businessId}/products`}
      material={material}
      user={user ? { productId: user.id, name: user.name } : null}
    />
  );
}
