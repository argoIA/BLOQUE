"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { FilterSwitch } from "@/components/FilterSwitch";
import { useIsLoading } from "@/components/Loading/useBones";
import { ViewSwitch } from "@/components/ViewSwitch";
import { EmptyState } from "../../../components/EmptyState";
import { LastSeen } from "../../../components/LastSeen";
import { Notices } from "../../../components/Notices";
import { Outbox } from "../../../components/Outbox";
import { PageTitle } from "../../../components/PageTitle";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import { listViews, useListView } from "../../../listView";
import { type ListView, ordersView } from "../../../listViewCookie";
import { filters, matches, type OrderFilter, type OrdersData, sortOrders, withName } from "../../order";
import { OrderColumns } from "../OrderColumns";
import { OrderTable } from "../OrderTable";

type OrdersBoardProps = { businessId: string; data: OrdersData; today: string; initialView?: ListView };

export function OrdersBoard({ businessId, data: { orders, at }, today, initialView = "list" }: OrdersBoardProps) {
  const isLoading = useIsLoading();
  const { found, ...search } = useSearch(withName(sortOrders(orders, today)));
  const { view, choose } = useListView(ordersView, initialView);
  const [filter, setFilter] = useState<OrderFilter>("all");
  const home = `/app/${businessId}/orders`;
  const isEmpty = orders.length === 0;
  const isList = view === "list";
  const shown = found.filter((order) => matches(order, filter, today));
  const create = (
    <ButtonLink href={`${home}/new`} icon="plus" className="lg:w-auto lg:px-7">
      Nuevo pedido
    </ButtonLink>
  );

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <PageTitle>Pedidos</PageTitle>
        {!isEmpty && <div className="hidden lg:block">{create}</div>}
      </div>
      <LastSeen at={at} />
      <Notices businessId={businessId} />
      <Outbox />
      {isEmpty ? (
        <EmptyState
          title="Todavía no hay pedidos"
          text="Crea el primero: la mercancía queda apartada hasta que la entregues."
        >
          {create}
        </EmptyState>
      ) : (
        <>
          <div className="mt-6 lg:hidden">{create}</div>
          <div className="mt-8 lg:mt-10">
            <SearchField
              {...search}
              label="Buscar por cliente o número"
              none="No hay pedidos así. Borra la búsqueda."
            />
            <div inert={isLoading} className="mb-8 flex flex-wrap items-end justify-between gap-6">
              <div className={isList ? "" : "lg:hidden"}>
                <FilterSwitch label="Ver" options={filters} value={filter} onChange={setFilter} />
              </div>
              <div className="ml-auto max-lg:hidden">
                <p aria-hidden className="mb-2 text-[15px]/5 font-medium">
                  Vista:
                </p>
                <ViewSwitch label="Vista" views={listViews("pedido")} value={view} onChange={choose} />
              </div>
            </div>
            <div className={isList ? "" : "lg:hidden"}>
              {shown.length > 0 && <OrderTable home={home} orders={shown} today={today} />}
              <p role="status" className="text-base/6 text-content-muted empty:hidden">
                {found.length > 0 && shown.length === 0 && "No hay pedidos así. Prueba con otro filtro."}
              </p>
            </div>
            {!isList && (
              <div className="max-lg:hidden">
                <OrderColumns home={home} orders={found} today={today} />
              </div>
            )}
          </div>
        </>
      )}
    </>
  );
}
