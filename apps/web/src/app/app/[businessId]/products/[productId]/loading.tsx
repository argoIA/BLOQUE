"use client";

import { useParams } from "next/navigation";
import type { ComponentProps } from "react";
import { Loading } from "@/components/Loading";
import { useLastPage } from "../../lastPages";
import { useOutbox } from "../../outbox/useOutbox";
import { sampleMaterials, sampleProducts } from "../../samples";
import { ProductForm } from "../components/ProductForm";

export default function ProductLoading() {
  const { businessId, seen } = useOutbox();
  const { productId } = useParams<{ productId: string }>();
  const last = useLastPage<ComponentProps<typeof ProductForm>>();
  const product = seen.products?.find(({ id }) => id === productId) ?? sampleProducts[0]!;
  const materials = seen.stock?.materials ?? sampleMaterials;

  return (
    <Loading>
      <ProductForm
        {...(last ?? { businessId, home: `/app/${businessId}/products`, materials, product, previousCost: null })}
      />
    </Loading>
  );
}
