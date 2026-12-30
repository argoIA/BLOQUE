import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RetiredList } from "../../components/RetiredList";
import { readOwner } from "../../readOwner";
import { changeProductStatus } from "../productActions";
import { readProducts } from "../readProducts";
import { retiredWords } from "../retiredWords";

export const metadata: Metadata = { title: "Productos que ya no vendes · Bloque" };

export default async function ArchivedPage({ params }: PageProps<"/app/[businessId]/products/archived">) {
  const { businessId, home } = await readOwner(params, "products");
  const items = (await readProducts(businessId)).filter(({ status }) => status === "archived");
  if (items.length === 0) redirect(home);

  return (
    <RetiredList
      businessId={businessId}
      home={home}
      {...retiredWords}
      items={items.map(({ id, name, version }) => ({ id, name, version }))}
      restore={changeProductStatus}
    />
  );
}
