"use client";

import type { Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { useBones } from "@/components/Loading/useBones";
import { money } from "@/lib/amounts";
import { EmptyState } from "../../../components/EmptyState";
import { LastSeen } from "../../../components/LastSeen";
import { Notices } from "../../../components/Notices";
import { Outbox } from "../../../components/Outbox";
import { PageTitle } from "../../../components/PageTitle";
import { RetiredLink } from "../../../components/RetiredLink";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import type { StockData } from "../../../outbox/projected";
import { useOutbox } from "../../../outbox/useOutbox";
import { useStock } from "../../../outbox/useStock";
import { InventoryTable } from "../InventoryTable";

type InventoryBoardProps = { businessId: string; stock: StockData; suppliers: Supplier[] };

export function InventoryBoard({ businessId, stock, suppliers }: InventoryBoardProps) {
  const bones = useBones();
  const { isCounting } = useOutbox();
  const materials = useStock(stock);
  const active = materials.filter(({ status }) => status === "active");
  const { found, ...search } = useSearch(active);
  const href = `/app/${businessId}/inventory`;
  const total = active.reduce((sum, { stockValue }) => sum + Number(stockValue), 0);
  const isEmpty = active.length === 0;
  const hasRetired = active.length < materials.length;

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageTitle>Inventario</PageTitle>
        {!isEmpty && (
          <div className="hidden flex-wrap gap-3 lg:flex">
            {suppliers.length > 0 && (
              <ButtonLink variant="secondary" href={`${href}/suppliers`} className="lg:w-auto lg:px-6">
                Proveedores
              </ButtonLink>
            )}
            <ButtonLink variant="secondary" href={`${href}/out`} className="lg:w-auto lg:px-6">
              Sacar del inventario
            </ButtonLink>
            <ButtonLink href={`${href}/new`} icon="plus" className="lg:w-auto lg:px-7">
              Cargar inventario
            </ButtonLink>
          </div>
        )}
      </div>
      <p className={`mt-2 text-base/6 text-content-muted ${isEmpty ? "" : "hidden lg:block"}`}>
        Lo que compras para hacer tus productos.
      </p>
      {!isEmpty && (
        <p className="mt-2 text-base/6 text-content-muted lg:hidden">
          Tienes{" "}
          <strong
            {...bones}
            className={`font-semibold text-content tabular-nums ${isCounting ? "invisible" : ""}`}
          >
            {money(total)}
          </strong>{" "}
          en mercancía.
        </p>
      )}
      <LastSeen at={stock.at} />
      <Notices businessId={businessId} />
      <Outbox />
      {isEmpty ? (
        <EmptyState
          title="Todavía no hay nada"
          text="Carga lo que ya tienes en el almacén o lo que acabas de comprar: ajo, mallas, etiquetas."
        >
          <ButtonLink href={`${href}/new`} icon="plus" className="lg:w-auto lg:px-7">
            Cargar inventario
          </ButtonLink>
        </EmptyState>
      ) : (
        <>
          <div className="mt-6 flex flex-col gap-4 lg:hidden">
            <ButtonLink href={`${href}/new`} icon="plus">
              Cargar inventario
            </ButtonLink>
            <ButtonLink variant="secondary" href={`${href}/out`}>
              Sacar del inventario
            </ButtonLink>
          </div>
          <div className={`mt-8 lg:mt-10 ${isCounting ? "invisible" : ""}`}>
            <SearchField {...search} label="Buscar insumo" none="No hay ningún insumo con ese nombre." />
            {found.length > 0 && (
              <InventoryTable href={href} materials={found} suppliers={suppliers} total={total} />
            )}
          </div>
        </>
      )}
      {!isEmpty && suppliers.length > 0 && (
        <ButtonLink variant="secondary" size="md" href={`${href}/suppliers`} className="mt-8 w-full lg:hidden">
          Proveedores
        </ButtonLink>
      )}
      {hasRetired && <RetiredLink href={`${href}/archived`}>Ver los que ya no usas</RetiredLink>}
    </>
  );
}
