import type { Client, Order } from "@bloque/api/types";
import { useState } from "react";
import type { Errors } from "../inventory/checkLoad";
import { outdatedMessage, type Message } from "../notice";
import { useOutbox } from "../outbox/useOutbox";
import { useAction } from "../useAction";
import { useLeave } from "../useLeave";
import { correctOrder } from "./orderActions";
import { newPrices, type OrderDraft, type OrderRow, priceText, shortErrors, toLines } from "./orderDraft";

type OrderSaveProps = {
  businessId: string;
  client: Client;
  order: Order | undefined;
  fixing: string | undefined;
  onCreated: () => void;
  onProblem: (errors: Errors, problem: string | null) => void;
  onPrices: (prices: { id: string; price: string }[]) => void;
};

const success = (title: string, text: string): Message => ({ tone: "success", title, text });
const alreadySaved: Message = {
  tone: "info",
  title: "Este pedido ya se había guardado.",
  text: "Se guardó antes de tu último cambio. Si no está bien, corrígelo aquí.",
};

export function useOrderSave(props: OrderSaveProps) {
  const { businessId, client, order, fixing, onCreated, onProblem, onPrices } = props;
  const { save } = useOutbox();
  const goTo = useLeave();
  const [newId] = useState(() => fixing ?? crypto.randomUUID());
  const home = `/app/${businessId}/orders`;
  const { run, failed, pending } = useAction({
    onOutdated: () => goTo(order ? `${home}/${order.id}` : home, [outdatedMessage]),
    onRefused: ({ code, details }) => {
      if (code === "id_reused") {
        onCreated();
        return goTo(`${home}/${newId}`, [alreadySaved]);
      }
      if (code === "not_enough_for_order")
        return onProblem(shortErrors(details), "Baja las cantidades: no alcanza el inventario.");
      if (code === "product_archived") {
        return onProblem({}, `${(details as { name: string }).name} ya no se vende. Quítalo del pedido.`);
      }
      if (code === "price_changed") {
        onPrices(newPrices(details));
        return onProblem({}, `${priceText(details)}\nMira el total nuevo y confirma otra vez.`);
      }
      onProblem({}, "Revisa los datos e inténtalo otra vez.");
    },
  });

  return {
    isSaving: pending,
    hasFailed: failed,
    save(draft: OrderDraft, rows: OrderRow[]) {
      const lines = toLines(rows);
      if (!order) {
        return run(
          () =>
            save(`Pedido de ${client.name}`, {
              kind: "order",
              content: { id: newId, clientId: client.id, lines },
              draft,
            }),
          (receipt) => {
            onCreated();
            if (!receipt) return goTo(home, []);
            const text = "La mercancía quedó apartada. Se descuenta del almacén al entregar.";
            goTo(`${home}/${newId}`, [success(`Pedido ${receipt.code} creado.`, text)]);
          },
        );
      }
      run(
        () => correctOrder(businessId, order.id, { version: order.version, lines }),
        () =>
          goTo(`${home}/${order.id}`, [
            success(`Pedido ${order.code} corregido.`, "Lo apartado se ajustó a las nuevas cantidades."),
          ]),
      );
    },
  };
}
