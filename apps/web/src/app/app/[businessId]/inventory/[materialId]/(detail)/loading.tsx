"use client";

import { useParams } from "next/navigation";
import { Loading } from "@/components/Loading";
import { useLastPage } from "../../../lastPages";
import { useOutbox } from "../../../outbox/useOutbox";
import { sampleDay, sampleMaterial, sampleMovements, samplePrices, sampleStock, sampleSuppliers } from "../../../samples";
import { MaterialBoard } from "../../components/MaterialBoard";

export default function MaterialLoading() {
  const { businessId, seen } = useOutbox();
  const { materialId } = useParams<{ materialId: string }>();
  const last = useLastPage("material");
  const { stock = sampleStock, suppliers = sampleSuppliers } = seen;
  const material = stock.materials.find(({ id }) => id === materialId) ?? sampleMaterial;

  return (
    <Loading>
      <MaterialBoard
        {...(last ?? {
          movements: sampleMovements,
          prices: samplePrices,
          reservations: [],
          suppliers,
        })}
        businessId={businessId}
        home={`/app/${businessId}/inventory`}
        stock={last?.stock ?? { ...stock, materials: [material] }}
        today={last?.today ?? sampleDay}
      />
    </Loading>
  );
}
