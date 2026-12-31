"use client";

import type { Product } from "@bloque/api/types";
import { useState } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { useIsLoading } from "@/components/Loading/useBones";
import { type View, ViewSwitch } from "@/components/ViewSwitch";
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
import { type ProductsView, rememberView } from "../../productsView";
import { stockedProducts } from "../../stockedProducts";
import { ProductCards } from "../ProductCards";
import { ProductTable } from "../ProductTable";

type ProductsBoardProps = {
  businessId: string;
  products: Product[];
  stock: StockData;
  at: number;
  initialView: ProductsView;
};

const views: View<ProductsView>[] = [
  {
    value: "cards",
    label: "Tarjetas",
    hint: "Tarjetas: cada producto en su cuadro, con todos sus datos.",
    icon: "cards",
  },
  { value: "table", label: "Tabla", hint: "Tabla: una fila por producto, para comparar precios.", icon: "table" },
];

export function ProductsBoard({ businessId, products, stock, at, initialView }: ProductsBoardProps) {
  const isLoading = useIsLoading();
  const { isCounting } = useOutbox();
  const materials = useStock(stock);
  const hasMaterials = materials.some(({ status }) => status === "active");
  const active = stockedProducts(products, materials).filter(({ status }) => status === "active");
  const { found, ...search } = useSearch(active);
  const [view, setView] = useState(initialView);
  const href = `/app/${businessId}/products`;
  const isEmpty = active.length === 0;
  const create = (
    <ButtonLink href={`${href}/new`} icon="plus" className="lg:w-auto lg:px-7">
      Crear producto
    </ButtonLink>
  );

  function choose(next: ProductsView) {
    setView(next);
    rememberView(next);
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageTitle>Productos</PageTitle>
        {!isEmpty && <div className="hidden lg:block">{create}</div>}
      </div>
      <p className="mt-2 text-base/6 text-content-muted">
        Lo que les vendes a tus clientes. La ganancia es antes de gastos.
      </p>
      <LastSeen at={at} />
      <Notices businessId={businessId} />
      <Outbox />
      {isEmpty && hasMaterials && (
        <EmptyState
          title="Todavía no hay productos"
          text="Crea el primero y Bloque te dice cuánto te cuesta y cuánto ganas."
        >
          {create}
        </EmptyState>
      )}
      {isEmpty && !hasMaterials && (
        <EmptyState
          title="Primero carga tu inventario"
          text="Un producto se hace con lo que compras. Carga una compra y vuelve aquí."
        >
          <ButtonLink href={`/app/${businessId}/inventory/new`} icon="plus" className="lg:w-auto lg:px-7">
            Cargar inventario
          </ButtonLink>
        </EmptyState>
      )}
      {!isEmpty && (
        <>
          <div className="mt-6 lg:hidden">{create}</div>
          <div inert={isLoading} className="mt-8 hidden lg:block">
            <p aria-hidden className="mb-2 text-[15px]/5 font-medium">
              Vista:
            </p>
            <ViewSwitch label="Vista" views={views} value={view} onChange={choose} />
          </div>
          <div className={`mt-8 lg:mt-6 ${isCounting ? "invisible" : ""}`}>
            <SearchField {...search} label="Buscar producto" none="No hay ningún producto con ese nombre." />
            {found.length > 0 && (
              <>
                <div className={view === "cards" ? "lg:hidden" : ""}>
                  <ProductTable href={href} products={found} />
                </div>
                {view === "cards" && (
                  <div className="hidden lg:block">
                    <ProductCards href={href} products={found} />
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
      {active.length < products.length && <RetiredLink href={`${href}/archived`}>Ver los que ya no vendes</RetiredLink>}
    </>
  );
}
