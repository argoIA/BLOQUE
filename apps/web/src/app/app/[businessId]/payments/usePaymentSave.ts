import type { Order } from "@bloque/api/types";
import { useState } from "react";
import { money } from "@/lib/amounts";
import type { Errors } from "../inventory/checkLoad";
import { type Message, outdatedMessage } from "../notice";
import type { Receipt } from "../outbox/item";
import { useOutbox } from "../outbox/useOutbox";
import { useAction } from "../useAction";
import { useLeave } from "../useLeave";
import { owedNow, owedText, type PaymentDraft, toPayment } from "./payment";

type PaymentSaveProps = {
  businessId: string;
  order: Order;
  back: string;
  waitAt: string;
  fixing: string | undefined;
  onSaved: () => void;
  onOwed: (owed: string) => void;
  onProblem: (errors: Errors, problem: string | null) => void;
};

const savedMessage = ({ code }: Order, { value, owed }: Receipt): Message => ({
  tone: "success",
  title: `Pago de ${money(Number(value))} guardado.`,
  text: Number(owed) > 0 ? `El pedido ${code} todavía debe ${money(Number(owed))}.` : `El pedido ${code} quedó pagado.`,
});
const alreadySaved: Message = {
  tone: "info",
  title: "Este pago ya se había guardado.",
  text: "Se guardó antes de tu último cambio. Míralo en los pagos del pedido.",
};

export function usePaymentSave(props: PaymentSaveProps) {
  const { businessId, order, back, waitAt, fixing, onSaved, onOwed, onProblem } = props;
  const { save } = useOutbox();
  const goTo = useLeave();
  const [newId] = useState(() => fixing ?? crypto.randomUUID());
  const orderPage = `/app/${businessId}/orders/${order.id}`;
  const { run, failed, pending } = useAction({
    onOutdated: () => goTo(orderPage, [outdatedMessage]),
    onRefused: ({ code, details }) => {
      if (code === "id_reused") {
        onSaved();
        return goTo(orderPage, [alreadySaved]);
      }
      if (code === "more_than_owed") {
        if (owedNow(details) <= 0) {
          onSaved();
          return goTo(orderPage, [{ tone: "info", title: "No se guardó.", text: owedText(details) }]);
        }
        onOwed(String(owedNow(details)));
        return onProblem({}, `${owedText(details)} Revisa el pago y confirma otra vez.`);
      }
      if (code === "rate_missing") return onProblem({ rate: "No tenemos la tasa de ese día. Escríbela." }, null);
      if (code === "future_date") return onProblem({ day: "Elige hoy o un día anterior." }, null);
      onProblem({}, "Revisa los datos e inténtalo otra vez.");
    },
  });

  return {
    isSaving: pending,
    hasFailed: failed,
    save(draft: PaymentDraft, owed: string, value: number) {
      const content = toPayment(draft, newId, { id: order.id, owed });
      run(
        () => save(`Pago de ${money(value)} del pedido ${order.code}`, { kind: "payment", content, draft }),
        (receipt) => {
          onSaved();
          if (receipt) goTo(back, [savedMessage(order, receipt)]);
          else goTo(waitAt, []);
        },
      );
    },
  };
}
