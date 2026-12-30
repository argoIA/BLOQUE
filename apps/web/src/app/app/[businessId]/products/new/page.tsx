import type { Metadata } from "next";
import { Remember } from "../../components/Remember";
import { readMaterials } from "../../inventory/readInventory";
import { readOwner } from "../../readOwner";
import { NewProduct } from "../components/NewProduct";

export const metadata: Metadata = { title: "Nuevo producto · Bloque" };

export default async function NewProductPage({ params }: PageProps<"/app/[businessId]/products/new">) {
  const { businessId } = await readOwner(params, "products");
  const materials = await readMaterials(businessId);

  return (
    <>
      <Remember materials={materials} />
      <NewProduct materials={materials} />
    </>
  );
}
