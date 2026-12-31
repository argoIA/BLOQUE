"use client";

import { Loading } from "@/components/Loading";
import { useInBrowser } from "@/lib/useInBrowser";
import { NothingToUse } from "../../../components/NothingToUse";
import type { StockData } from "../../../outbox/projected";
import { useFix } from "../../../outbox/useFix";
import { useOutbox } from "../../../outbox/useOutbox";
import { useStock } from "../../../outbox/useStock";
import { ProductForm } from "../ProductForm";

export function NewProduct({ stock }: { stock: StockData }) {
  const { businessId, userId, items } = useOutbox();
  const materials = useStock(stock);
  const { fix } = useFix("product");
  const isInBrowser = useInBrowser();

  const home = `/app/${businessId}/products`;
  const active = materials.filter(({ status }) => status === "active");
  if (active.length === 0) {
    const text = "Un producto se hace con lo que compras. Carga una compra y vuelve aquí.";
    return <NothingToUse title="Nuevo producto" back={home} text={text} load={`/app/${businessId}/inventory/new`} />;
  }

  const form = (
    <ProductForm
      key={String(isInBrowser)}
      businessId={businessId}
      home={home}
      materials={active}
      product={null}
      previousCost={null}
      fix={fix ?? undefined}
      draftKey={isInBrowser && !fix ? `product:${userId}:${businessId}` : undefined}
    />
  );

  return items ? form : <Loading>{form}</Loading>;
}
