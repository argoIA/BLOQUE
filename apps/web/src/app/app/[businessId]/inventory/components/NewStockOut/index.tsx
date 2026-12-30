"use client";

import type { Material } from "@bloque/api/types";
import { useSearchParams } from "next/navigation";
import { InnerLoading } from "../../../components/InnerLoading";
import { NothingToUse } from "../../../components/NothingToUse";
import { projected } from "../../../outbox/projected";
import { useFix } from "../../../outbox/useFix";
import { useOutbox } from "../../../outbox/useOutbox";
import { emptyStockOut } from "../../stockOut";
import { StockOutForm } from "../StockOutForm";

type NewStockOutProps = { materials: Material[]; today: string };

export function NewStockOut({ materials, today }: NewStockOutProps) {
  const { businessId, items } = useOutbox();
  const { fix } = useFix("stock-out");
  const asked = useSearchParams().get("material");
  if (!items) return <InnerLoading />;

  const home = `/app/${businessId}/inventory`;
  const active = projected(materials, items).filter(({ status }) => status === "active");
  if (active.length === 0) {
    const text = "Aquí sacas lo que se dañó o devolviste. Todavía no tienes ningún insumo.";
    return <NothingToUse title="Sacar del inventario" back={home} text={text} load={`${home}/new`} />;
  }

  const from = active.find(({ id }) => id === asked);
  const only = active.length === 1 ? active[0] : undefined;
  return (
    <StockOutForm
      home={home}
      back={from ? `${home}/${from.id}` : home}
      materials={active}
      start={fix?.draft ?? emptyStockOut((from ?? only)?.id ?? "")}
      today={fix?.content.takenOn ?? today}
    />
  );
}
