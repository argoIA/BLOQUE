"use client";

import { useState } from "react";
import { FilterSwitch } from "@/components/FilterSwitch";
import { useIsLoading } from "@/components/Loading/useBones";
import { Tiles } from "@/components/Tiles";
import { ViewSwitch } from "@/components/ViewSwitch";
import { money } from "@/lib/amounts";
import { LastSeen } from "../../../components/LastSeen";
import { Notices } from "../../../components/Notices";
import { Outbox } from "../../../components/Outbox";
import { PageTitle } from "../../../components/PageTitle";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import { listViews, useListView } from "../../../listView";
import { type ListView, paymentsView } from "../../../listViewCookie";
import { countText, type OrdersData, withName } from "../../../orders/order";
import { type MethodFilter, methods, type PaymentsData } from "../../payment";
import { owedOrders, owedSum, receivedOf, splitOwed, withMethod } from "../../receivable";
import { OwedTable } from "../OwedTable";
import { PaymentColumns } from "../PaymentColumns";
import { ReceivedTable } from "../ReceivedTable";

type PaymentsBoardProps = {
  businessId: string;
  orders: OrdersData;
  data: PaymentsData;
  today: string;
  initialView?: ListView;
};
type Tab = "owed" | "received";

const tabs: { value: Tab; label: string }[] = [
  { value: "owed", label: "Por cobrar" },
  { value: "received", label: "Recibidos" },
];
const methodFilters: { value: MethodFilter; label: string }[] = [{ value: "all", label: "Todos" }, ...methods];

export function PaymentsBoard({ businessId, orders, data, today, initialView = "list" }: PaymentsBoardProps) {
  const isLoading = useIsLoading();
  const base = `/app/${businessId}`;
  const { view, choose } = useListView(paymentsView, initialView);
  const [tab, setTab] = useState<Tab>("owed");
  const [method, setMethod] = useState<MethodFilter>("all");
  const owed = withName(owedOrders(orders.orders, today)).map((order) => ({ ...order, type: "owed" as const }));
  const received = data.payments.map((payment) => ({
    ...payment,
    type: "received" as const,
    name: `${payment.clientName} ${payment.code}`,
  }));
  const { found, ...search } = useSearch([...owed, ...received]);
  const foundOwed = found.filter((item) => item.type === "owed");
  const foundReceived = found.filter((item) => item.type === "received");
  const shown = withMethod(foundReceived, method);
  const { late } = splitOwed(foundOwed, today);
  const total = receivedOf(shown);
  const isList = view === "list";

  return (
    <>
      <PageTitle>Pagos</PageTitle>
      <LastSeen at={Math.min(orders.at, data.at)} />
      <Notices businessId={businessId} />
      <Outbox />
      <div className="mt-8 lg:mt-10">
        <SearchField {...search} label="Buscar por cliente o número" none="No hay nada así. Borra la búsqueda." />
        <div inert={isLoading} className="mb-8 flex flex-wrap items-end justify-between gap-6">
          <div className={isList ? "" : "lg:hidden"}>
            <FilterSwitch isLabelHidden label="Ver" options={tabs} value={tab} onChange={setTab} />
          </div>
          <div className="ml-auto max-lg:hidden">
            <p aria-hidden className="mb-2 text-[15px]/5 font-medium">
              Vista:
            </p>
            <ViewSwitch label="Vista" views={listViews("pago")} value={view} onChange={choose} />
          </div>
        </div>
        <div className={`flex flex-col gap-8 ${isList ? "" : "lg:hidden"}`}>
          {tab === "owed" ? (
            <>
              <Tiles
                tiles={[
                  {
                    name: "Por cobrar",
                    value: money(owedSum(foundOwed)),
                    details: [countText(foundOwed.length, "pedido")],
                  },
                  { name: "Vencido", value: money(owedSum(late)), details: [countText(late.length, "pedido")] },
                ]}
              />
              {foundOwed.length > 0 ? (
                <OwedTable base={base} orders={foundOwed} today={today} />
              ) : (
                <p className="text-base/6 text-content-muted">No hay pedidos por cobrar.</p>
              )}
            </>
          ) : (
            <>
              <FilterSwitch label="Método" options={methodFilters} value={method} onChange={setMethod} />
              <div aria-live="polite" className="lg:max-w-100">
                <Tiles
                  tiles={[
                    { name: "Total recibido", value: money(total.sum), details: [countText(total.count, "pago")] },
                  ]}
                />
              </div>
              {shown.length > 0 ? (
                <ReceivedTable home={`${base}/payments`} payments={shown} today={today} />
              ) : (
                <p className="text-base/6 text-content-muted">
                  {received.length === 0
                    ? "Todavía no hay pagos."
                    : "No hay pagos así. Prueba con otro método o borra la búsqueda."}
                </p>
              )}
            </>
          )}
        </div>
        {!isList && (
          <div className="max-lg:hidden">
            <PaymentColumns base={base} orders={foundOwed} payments={foundReceived} today={today} />
          </div>
        )}
      </div>
    </>
  );
}
