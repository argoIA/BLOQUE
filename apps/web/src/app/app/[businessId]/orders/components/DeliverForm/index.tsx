"use client";

import type { Order, OrderDetail } from "@bloque/api/types";
import { useState } from "react";
import { InlineMessage } from "@/components/InlineMessage";
import { OptionGroup } from "@/components/OptionGroup";
import { Tiles } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { longDay } from "@/lib/days";
import { termText } from "../../../clients/client";
import { InnerView } from "../../../components/InnerView";
import { ReviewButtons } from "../../../components/ReviewButtons";
import { useErrors } from "../../../inventory/useErrors";
import { outdatedMessage } from "../../../notice";
import { methods } from "../../../payments/payment";
import { useAction } from "../../../useAction";
import { useLeave } from "../../../useLeave";
import { checkDelivery, type DeliveryDraft, deliveryTotal, startDelivery, toDelivery } from "../../delivery";
import { deliverOrder } from "../../orderActions";
import { shortErrors } from "../../orderDraft";
import { productsOf } from "../../orderTiles";
import { OrderName } from "../OrderName";
import { OrderProducts } from "../OrderProducts";
import { ReceivedLines } from "../ReceivedLines";

type DeliverFormProps = {
  businessId: string;
  order: Order;
  detail: OrderDetail;
  creditDays: number | null;
  today: string;
};

const answers = [
  { value: "all" as const, label: "Sí, todo" },
  { value: "less" as const, label: "Recibió menos" },
];

export function DeliverForm({ businessId, order, detail: { lines }, creditDays, today }: DeliverFormProps) {
  const back = `/app/${businessId}/orders/${order.id}`;
  const goTo = useLeave();
  const paysNow = creditDays === null;
  const [draft, setDraft] = useState<DeliveryDraft>(() => startDelivery(lines));
  const { errors, problem, show, clear, clearAll } = useErrors();
  const { run, failed, pending } = useAction({
    onOutdated: () => goTo(back, [outdatedMessage]),
    onRefused({ code, details }) {
      if (code !== "not_enough_for_order") return show({}, "Revisa los datos e inténtalo otra vez.");
      setDraft((current) => ({ ...current, isWhole: false }));
      show(shortErrors(details), "No queda suficiente en el almacén. Entrega menos o carga lo que falta.");
    },
  });

  function change(next: Partial<DeliveryDraft>) {
    setDraft((current) => ({ ...current, ...next }));
  }

  function confirm() {
    const found = checkDelivery(draft, lines, paysNow);
    if (found.problem || Object.keys(found.errors).length > 0) return show(found.errors, found.problem);
    clearAll();
    run(
      () => deliverOrder(businessId, order.id, toDelivery(draft, lines, order, paysNow)),
      () =>
        goTo(back, [
          {
            tone: "success",
            title: `Pedido ${order.code} entregado.`,
            text: paysNow
              ? "La mercancía salió del almacén y el cliente pagó al recibirla."
              : "La mercancía salió del almacén y el cliente ya la debe.",
          },
        ]),
    );
  }

  const shownProblem = problem ?? (failed ? "No pudimos guardarlo. Revisa tu conexión e inténtalo otra vez." : null);

  return (
    <InnerView title="¿Entregaste este pedido?" subtitle={<OrderName order={order} />} back={back}>
      <div className="flex grow flex-col gap-10">
        <Tiles
          tiles={[
            { name: "Total", value: money(deliveryTotal(draft, lines)) },
            { name: "Entrega", value: "Hoy", details: [longDay(today, today)] },
            { name: "Paga", value: termText(creditDays) },
          ]}
        />
        <div className="lg:max-w-120">
          <OptionGroup
            legend="¿Recibió todo?"
            options={answers}
            value={draft.isWhole ? "all" : "less"}
            onChange={(answer) => {
              clearAll();
              change({ isWhole: answer === "all" });
            }}
          />
        </div>
        {draft.isWhole ? (
          <OrderProducts products={productsOf({ lines })} />
        ) : (
          <ReceivedLines
            lines={lines}
            received={draft.received}
            errors={errors}
            onChange={(productId, amount) => {
              clear(`amount:${productId}`);
              change({ received: { ...draft.received, [productId]: amount } });
            }}
          />
        )}
        {paysNow && (
          <div className="lg:max-w-120">
            <OptionGroup
              legend="¿Cómo te pagó?"
              layout="pairs"
              options={methods}
              value={draft.method ?? undefined}
              error={errors.method}
              onChange={(method) => {
                clear("method");
                change({ method });
              }}
            />
          </div>
        )}
        {shownProblem && <InlineMessage tone="error">{shownProblem}</InlineMessage>}
        <ReviewButtons
          confirm="Confirmar entrega"
          confirming="Guardando…"
          back="Todavía no"
          isSaving={pending}
          onConfirm={confirm}
          onBack={() => goTo(back, [])}
        />
      </div>
    </InnerView>
  );
}
