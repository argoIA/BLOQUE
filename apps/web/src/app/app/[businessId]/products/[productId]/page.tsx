import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { readMaterials } from "../../inventory/readInventory";
import { readOwner } from "../../readOwner";
import { ProductForm } from "../components/ProductForm";
import { readProducts } from "../readProducts";
import { Remember } from "../../components/Remember";

export const metadata: Metadata = { title: "Editar producto · Bloque" };

export default async function ProductPage({
  params,
  searchParams,
}: PageProps<"/app/[businessId]/products/[productId]">) {
  const { businessId, home } = await readOwner(params, "products");
  const [{ productId }, { was }] = await Promise.all([params, searchParams]);
  const [products, materials] = await Promise.all([readProducts(businessId), readMaterials(businessId)]);
  const product = products.find(({ id }) => id === productId);
  if (!product) notFound();
  if (product.status === "archived") redirect(`${home}/archived`);
  const previousCost = Number(was);

  const page = {
    businessId,
    home,
    materials: materials.filter(({ status }) => status === "active"),
    product,
    previousCost: previousCost > 0 ? previousCost : null,
  };

  return (
    <>
      <Remember last={{ name: "product", page }} />
      <ProductForm {...page} />
    </>
  );
}
