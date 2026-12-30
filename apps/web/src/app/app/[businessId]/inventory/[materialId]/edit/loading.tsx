"use client";

import { useParams } from "next/navigation";
import { Loading } from "@/components/Loading";
import { useOutbox } from "../../../outbox/useOutbox";
import { sampleMaterial } from "../../../samples";
import { MaterialForm } from "../../components/MaterialForm";

export default function MaterialEditLoading() {
  const { businessId, seen } = useOutbox();
  const { materialId } = useParams<{ materialId: string }>();
  const material = seen.stock?.materials.find(({ id }) => id === materialId) ?? { ...sampleMaterial, id: materialId };
  const base = `/app/${businessId}`;

  return (
    <Loading>
      <MaterialForm
        businessId={businessId}
        home={`${base}/inventory`}
        productsHref={`${base}/products`}
        material={material}
        user={null}
      />
    </Loading>
  );
}
