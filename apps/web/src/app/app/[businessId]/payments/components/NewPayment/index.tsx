"use client";

import { useSearchParams } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { Loading } from "@/components/Loading";
import { useInBrowser } from "@/lib/useInBrowser";
import { EmptyState } from "../../../components/EmptyState";
import { InnerView } from "../../../components/InnerView";
import type { OrdersData } from "../../../orders/order";
import { useFix } from "../../../outbox/useFix";
import { useOutbox } from "../../../outbox/useOutbox";
import { PaymentForm } from "../PaymentForm";

export function NewPayment({ data: { orders, at }, today }: { data: OrdersData; today: string }) {
  const { businessId, userId, items } = useOutbox();
  const params = useSearchParams();
  const { fix } = useFix("payment");
  const isInBrowser = useInBrowser();
  const base = `/app/${businessId}`;
  const orderId = fix?.content.orderId ?? params.get("order");
  const order = orders.find(({ id }) => id === orderId);
  const from = params.get("from");
  const places: Record<string, { back: string; waitAt: string }> = order
    ? {
        order: { back: `${base}/orders/${order.id}`, waitAt: `${base}/orders` },
        client: { back: `${base}/clients/${order.clientId}`, waitAt: `${base}/clients/${order.clientId}` },
      }
    : {};
  const { back, waitAt } = places[from ?? ""] ?? { back: `${base}/payments`, waitAt: `${base}/payments` };

  const view =
    order && order.status === "delivered" && Number(order.owed) > 0 ? (
      <PaymentForm
        key={`${order.id} ${isInBrowser}`}
        {...{ businessId, order, at, back, waitAt, today }}
        fix={fix ?? undefined}
        draftKey={isInBrowser && !fix ? `payment:${userId}:${businessId}:${order.id}` : undefined}
      />
    ) : (
      <InnerView title="Registrar pago" back={back}>
        <EmptyState title="Este pedido no debe nada" text="Elige en Pagos un pedido por cobrar.">
          <ButtonLink href={`${base}/payments`} className="lg:w-auto lg:px-7">
            Ir a Pagos
          </ButtonLink>
        </EmptyState>
      </InnerView>
    );

  return items ? view : <Loading>{view}</Loading>;
}
