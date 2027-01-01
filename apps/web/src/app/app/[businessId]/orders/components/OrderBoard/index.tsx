"use client";

import type { Order, OrderDetail, Payment } from "@bloque/api/types";
import { useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ButtonLink";
import { Tiles } from "@/components/Tiles";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { Notices } from "../../../components/Notices";
import { Outbox } from "../../../components/Outbox";
import { stateOf } from "../../order";
import { orderTiles, productsOf } from "../../orderTiles";
import { OrderHistory } from "../OrderHistory";
import { OrderPayments } from "../OrderPayments";
import { OrderProducts } from "../OrderProducts";
import { OrderState } from "../OrderState";

type OrderBoardProps = {
  businessId: string;
  order: Order;
  detail: OrderDetail;
  payments: Payment[];
  creditDays: number | null;
  today: string;
};

export function OrderBoard({ businessId, order, detail, payments, creditDays, today }: OrderBoardProps) {
  const from = useSearchParams().get("from");
  const base = `/app/${businessId}`;
  const home = `${base}/orders/${order.id}`;
  const client = `${base}/clients/${order.clientId}`;
  const state = stateOf(order, today);
  const isOwed = state === "late" || state === "soon";
  const back = from === "client" ? client : from === "payments" ? `${base}/payments` : `${base}/orders`;
  const main: ReactNode =
    state === "pending" ? (
      <ButtonLink href={`${home}/deliver`} className="lg:w-auto lg:px-7">
        Entregar pedido
      </ButtonLink>
    ) : isOwed ? (
      <ButtonLink href={`${base}/payments/new?order=${order.id}&from=order`} className="lg:w-auto lg:px-7">
        Registrar pago
      </ButtonLink>
    ) : null;
  const seeClient = (
    <ButtonLink variant="secondary" href={client} className="lg:w-auto lg:px-7">
      Ver cliente
    </ButtonLink>
  );

  return (
    <InnerView
      title={order.clientName}
      subtitle={`Pedido ${order.code}`}
      back={back}
      action={
        <div className="flex gap-4">
          {state !== "pending" && seeClient}
          {main}
        </div>
      }
      notices={
        <>
          <div className="mt-3">
            <OrderState order={order} today={today} isLong />
          </div>
          <Notices businessId={businessId} />
          <Outbox />
        </>
      }
    >
      <div className="flex flex-col gap-10 pb-10">
        <Tiles tiles={orderTiles(order, creditDays, today)} />
        <OrderPayments home={`${base}/payments`} payments={payments} today={today} />
        <OrderProducts products={productsOf(detail)} />
        <OrderHistory events={detail.events} today={today} />
        <div className={`flex flex-col gap-4 lg:flex-row ${state === "pending" ? "" : "lg:hidden"}`}>
          {state === "pending" && (
            <>
              <ButtonLink variant="secondary" href={`${home}/edit`} className="lg:w-auto lg:px-7">
                Corregir pedido
              </ButtonLink>
              <ButtonLink variant="secondary" href={`${home}/cancel`} className="lg:w-auto lg:px-7">
                Cancelar pedido
              </ButtonLink>
            </>
          )}
          {seeClient}
        </div>
      </div>
      {main && <BottomBar>{main}</BottomBar>}
    </InnerView>
  );
}
