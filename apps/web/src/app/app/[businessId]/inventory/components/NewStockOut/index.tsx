"use client";

import { useSearchParams } from "next/navigation";
import { Loading } from "@/components/Loading";
import { NothingToUse } from "../../../components/NothingToUse";
import type { StockData } from "../../../outbox/projected";
import { useFix } from "../../../outbox/useFix";
import { useOutbox } from "../../../outbox/useOutbox";
import { useStock } from "../../../outbox/useStock";
import { emptyStockOut } from "../../stockOut";
import { StockOutForm } from "../StockOutForm";

type NewStockOutProps = { stock: StockData; today: string };

export function NewStockOut({ stock, today }: NewStockOutProps) {
  const { businessId, items } = useOutbox();
  const materials = useStock(stock);
  const { fix } = useFix("stock-out");
  const asked = useSearchParams().get("material");

  const home = `/app/${businessId}/inventory`;
  const active = materials.filter(({ status }) => status === "active");
  if (active.length === 0) {
    const text = "Aquí sacas lo que se dañó o devolviste. Todavía no tienes ningún insumo.";
    return <NothingToUse title="Sacar del inventario" back={home} text={text} load={`${home}/new`} />;
  }

  const from = active.find(({ id }) => id === asked);
  const only = active.length === 1 ? active[0] : undefined;
  const form = (
    <StockOutForm
      home={home}
      back={from ? `${home}/${from.id}` : home}
      materials={active}
      at={stock.at}
      start={fix?.draft ?? emptyStockOut((from ?? only)?.id ?? "")}
      today={fix?.content.takenOn ?? today}
    />
  );

  return items ? form : <Loading>{form}</Loading>;
}
