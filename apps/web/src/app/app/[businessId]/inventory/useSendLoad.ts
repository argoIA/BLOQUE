import type { Supplier } from "@bloque/api/types";
import { outdatedMessage, type Message } from "../notice";
import type { Receipt } from "../outbox/item";
import { useOutbox } from "../outbox/useOutbox";
import { purchaseLabel } from "../outbox/words";
import { useAction } from "../useAction";
import { useLeave } from "../useLeave";
import type { Errors } from "./checkLoad";
import { type Load, toPurchase } from "./load";
import type { UsedRate } from "./rates";
import { purchaseProblem } from "./refusals";
import { enteredText, priceMessages, removedText, riseText } from "./savedMessages";

const connectionProblem = "No pudimos guardarla. Lo que escribiste sigue aquí. Inténtalo otra vez.";
const alreadySaved: Message = {
  tone: "info",
  title: "Esta carga ya se había guardado.",
  text: "Se guardó antes de tu último cambio. Si falta algo, corrígela en los movimientos del insumo.",
};

type SendLoadProps = {
  businessId: string;
  rate: UsedRate | null;
  suppliers: Supplier[];
  onSaved: () => void;
  onProblem: (errors: Errors, problem: string | null) => void;
};

export function useSendLoad({ businessId, rate, suppliers, onSaved, onProblem }: SendLoadProps) {
  const { save } = useOutbox();
  const goTo = useLeave();
  const home = `/app/${businessId}/inventory`;

  function leave(messages: Message[]) {
    onSaved();
    goTo(home, messages);
  }

  const { run, pending } = useAction({
    onOutdated: () => leave([outdatedMessage]),
    onRefused: (refusal) => {
      if (refusal.code === "id_reused") return leave([alreadySaved]);
      const { errors, problem: reason } = purchaseProblem(refusal);
      onProblem(errors, reason);
    },
    onFailed: () => onProblem({}, connectionProblem),
  });

  function messagesFor(load: Load, { version, costRises }: Receipt): Message[] {
    const purchase = toPurchase(load);
    const rise = riseText(purchase, load.currency === "VES" ? (rate?.value ?? NaN) : 1, suppliers);
    const undo = {
      target: { kind: "purchase" as const, id: load.id, version },
      noun: load.withoutSupplier ? ("carga" as const) : ("compra" as const),
      effect: removedText(purchase.lines),
      isNew: true,
    };

    return [
      { tone: "success", title: "Inventario actualizado.", text: enteredText(purchase.lines), undo },
      ...priceMessages(businessId, rise, costRises),
    ];
  }

  async function deliver(load: Load) {
    const purchase = toPurchase(load);
    const result = await save(purchaseLabel(purchase), { kind: "purchase", content: purchase, draft: load });
    if (result.status === "signed-out") onSaved();
    return result;
  }

  return {
    isSaving: pending,
    send: (load: Load) =>
      run(
        () => deliver(load),
        (receipt) => leave(receipt ? messagesFor(load, receipt) : []),
      ),
  };
}
