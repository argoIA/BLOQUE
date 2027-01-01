"use client";

import type { Payment } from "@bloque/api/types";
import { useSearchParams } from "next/navigation";
import { ButtonLink } from "@/components/ButtonLink";
import { StatusText } from "@/components/StatusText";
import { Tiles } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { longDay } from "@/lib/days";
import { InnerView } from "../../../components/InnerView";
import { Notices } from "../../../components/Notices";
import { OrderName } from "../../../orders/components/OrderName";
import { useViewer } from "../../../useViewer";
import { paymentTiles } from "../../paymentTiles";
import { PaymentKind } from "../PaymentKind";

type PaymentBoardProps = { businessId: string; payment: Payment; today: string };

export function PaymentBoard({ businessId, payment, today }: PaymentBoardProps) {
  const { role } = useViewer();
  const isFromOrder = useSearchParams().get("order") === payment.orderId;
  const base = `/app/${businessId}`;
  const order = `${base}/orders/${payment.orderId}`;
  const isActive = payment.status === "active";

  return (
    <InnerView
      title={`Pago de ${money(Number(payment.value))}`}
      subtitle={<OrderName order={payment} />}
      back={isFromOrder ? order : `${base}/payments`}
      notices={
        <>
          <div className="mt-3">
            {isActive ? (
              <PaymentKind payment={payment} lack={(left) => `Al pedido le faltaban ${left} después de este pago`} />
            ) : (
              <StatusText icon="alert-error" tone="muted">
                Anulado el {longDay(payment.cancelledOn ?? today, today)}
              </StatusText>
            )}
          </div>
          <Notices businessId={businessId} />
        </>
      }
    >
      <div className="flex flex-col gap-10 pb-10">
        <Tiles tiles={paymentTiles(payment, today)} />
        <div className="flex flex-col gap-4 lg:flex-row">
          <ButtonLink href={order} className="lg:w-auto lg:px-7">
            Ver pedido
          </ButtonLink>
          {isActive && role === "owner" && (
            <ButtonLink
              variant="secondary"
              href={`${base}/payments/${payment.id}/cancel`}
              className="lg:w-auto lg:px-7"
            >
              Anular pago
            </ButtonLink>
          )}
        </div>
      </div>
    </InnerView>
  );
}
