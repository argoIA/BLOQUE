import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RetiredList } from "../../components/RetiredList";
import { readOwner } from "../../readOwner";
import { changeProductStatus } from "../productActions";
import { readProducts } from "../readProducts";

export const metadata: Metadata = { title: "Productos que ya no vendes · Bloque" };

export default async function ArchivedPage({ params }: PageProps<"/app/[businessId]/products/archived">) {
  const { businessId, home } = await readOwner(params, "products");
  const items = (await readProducts(businessId)).filter(({ status }) => status === "archived");
  if (items.length === 0) redirect(home);

  return (
    <RetiredList
      businessId={businessId}
      home={home}
      title="Productos que ya no vendes"
      kind="product-status"
      words={{
        search: "Buscar producto",
        none: "No hay ningún producto con ese nombre.",
        blocked: "Ya no usas uno de sus insumos. Recupéralo primero en Inventario.",
      }}
      items={items.map(({ id, name, version }) => ({ id, name, version }))}
      restore={changeProductStatus}
    />
  );
}
