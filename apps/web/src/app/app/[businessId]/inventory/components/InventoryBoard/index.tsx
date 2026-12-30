"use client";

import type { Material, Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { money } from "@/lib/amounts";
import { Notices } from "../../../components/Notices";
import { PageTitle } from "../../../components/PageTitle";
import { RetiredLink } from "../../../components/RetiredLink";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import { InventoryTable } from "../InventoryTable";

type InventoryBoardProps = { businessId: string; materials: Material[]; suppliers: Supplier[] };

export function InventoryBoard({ businessId, materials, suppliers }: InventoryBoardProps) {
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
          Tienes <strong className="font-semibold text-content tabular-nums">{money(total)}</strong> en mercancía.
        </p>
      )}
      <Notices businessId={businessId} />
      {isEmpty ? (
        <div className="mt-8 rounded-sm bg-surface-muted p-6 lg:mt-10">
          <h2 className="font-display text-lg/[26px] font-semibold tracking-[-0.012em] [font-stretch:106%]">
            Todavía no hay nada
          </h2>
          <p className="mt-1 text-base/6 text-content-muted">
            Carga lo que ya tienes en el almacén o lo que acabas de comprar: ajo, mallas, etiquetas.
          </p>
          <ButtonLink href={`${href}/new`} icon="plus" className="mt-6 lg:w-auto lg:px-7">
            Cargar inventario
          </ButtonLink>
        </div>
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
          <div className="mt-8 lg:mt-10">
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
