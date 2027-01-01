"use client";

import type { Order, OrderDetail } from "@bloque/api/types";
import { useState } from "react";
import { InlineMessage } from "@/components/InlineMessage";
import { TextField } from "@/components/TextField";
import { Tiles } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { InnerView } from "../../../components/InnerView";
import { ReviewButtons } from "../../../components/ReviewButtons";
import { useErrors } from "../../../inventory/useErrors";
import { outdatedMessage } from "../../../notice";
import { useAction } from "../../../useAction";
import { useLeave } from "../../../useLeave";
import { cancelOrder } from "../../orderActions";
import { productsOf } from "../../orderTiles";
import { OrderName } from "../OrderName";
import { OrderProducts } from "../OrderProducts";

type CancelFormProps = { businessId: string; order: Order; detail: OrderDetail };

export function CancelForm({ businessId, order, detail }: CancelFormProps) {
  const back = `/app/${businessId}/orders/${order.id}`;
  const goTo = useLeave();
  const [note, setNote] = useState("");
  const { errors, problem, show, clear } = useErrors();
  const { run, failed, pending } = useAction({
    onOutdated: () => goTo(back, [outdatedMessage]),
    onRefused: () => show({}, "Revisa los datos e inténtalo otra vez."),
  });
  const shownProblem = problem ?? (failed ? "No pudimos guardarlo. Revisa tu conexión e inténtalo otra vez." : null);

  function confirm() {
    if (!note.trim()) return show({ note: "Escribe por qué se cancela." });
    run(
      () => cancelOrder(businessId, order.id, { version: order.version, note: note.trim() }),
      () =>
        goTo(back, [
          {
            tone: "success",
            title: `Pedido ${order.code} cancelado.`,
            text: "La mercancía vuelve a estar disponible para vender.",
          },
        ]),
    );
  }

  return (
    <InnerView title="¿Cancelar este pedido?" subtitle={<OrderName order={order} />} back={back}>
      <div className="flex grow flex-col gap-10">
        <InlineMessage tone="warning" title="No se puede deshacer.">
          La mercancía apartada vuelve a estar disponible para vender. El pedido queda en la lista como cancelado.
        </InlineMessage>
        <Tiles tiles={[{ name: "Total", value: money(Number(order.total)) }]} />
        <OrderProducts products={productsOf(detail)} />
        <div className="lg:max-w-120">
          <TextField
            label="¿Por qué se cancela?"
            hint="Por ejemplo: el cliente ya no lo quiere."
            autoComplete="off"
            maxLength={500}
            value={note}
            error={errors.note}
            onChange={(event) => {
              clear("note");
              setNote(event.target.value);
            }}
          />
        </div>
        {shownProblem && <InlineMessage tone="error">{shownProblem}</InlineMessage>}
        <ReviewButtons
          confirm="Cancelar pedido"
          confirming="Cancelando…"
          back="Conservar pedido"
          isSaving={pending}
          onConfirm={confirm}
          onBack={() => goTo(back, [])}
        />
      </div>
    </InnerView>
  );
}
