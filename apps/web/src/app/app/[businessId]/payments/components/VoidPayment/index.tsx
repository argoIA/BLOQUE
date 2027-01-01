"use client";

import type { Payment } from "@bloque/api/types";
import { InlineMessage } from "@/components/InlineMessage";
import { Tiles } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { InnerView } from "../../../components/InnerView";
import { ReviewButtons } from "../../../components/ReviewButtons";
import { outdatedMessage } from "../../../notice";
import { OrderName } from "../../../orders/components/OrderName";
import { useAction } from "../../../useAction";
import { useLeave } from "../../../useLeave";
import { cancelPayment } from "../../paymentActions";
import { paymentTiles } from "../../paymentTiles";

type VoidPaymentProps = { businessId: string; payment: Payment; today: string };

export function VoidPayment({ businessId, payment, today }: VoidPaymentProps) {
  const { id, version, code, value } = payment;
  const back = `/app/${businessId}/payments/${id}`;
  const amount = money(Number(value));
  const goTo = useLeave();
  const { run, failed, pending } = useAction({ onOutdated: () => goTo(back, [outdatedMessage]) });

  function confirm() {
    run(
      () => cancelPayment(businessId, id, version),
      () =>
        goTo(back, [{ tone: "success", title: "Pago anulado.", text: `El pedido ${code} vuelve a deber ${amount}.` }]),
    );
  }

  return (
    <InnerView title="¿Anular este pago?" subtitle={<OrderName order={payment} />} back={back}>
      <div className="flex grow flex-col gap-10">
        <InlineMessage tone="warning" title="No se puede deshacer.">
          El pedido vuelve a deber {amount}. El pago queda en su historial como anulado.
        </InlineMessage>
        <Tiles tiles={paymentTiles(payment, today)} />
        {failed && (
          <InlineMessage tone="error">No pudimos guardarlo. Revisa tu conexión e inténtalo otra vez.</InlineMessage>
        )}
        <ReviewButtons
          confirm="Anular pago"
          confirming="Anulando…"
          back="Conservar pago"
          isSaving={pending}
          onConfirm={confirm}
          onBack={() => goTo(back, [])}
        />
      </div>
    </InnerView>
  );
}
