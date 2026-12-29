import type { Supplier } from "@bloque/api/types";
import { useRouter } from "next/navigation";
import { outdatedMessage, type Message } from "../notice";
import { useAction } from "../useAction";
import { useNotice } from "../useNotice";
import { savePurchase, type PurchaseReceipt } from "./actions";
import type { Errors } from "./checkLoad";
import { type Load, toPurchase } from "./load";
import type { UsedRate } from "./rates";
import { purchaseProblem } from "./refusals";
import { enteredText, priceMessage, removedText, riseText, worseProducts } from "./savedMessages";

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
  const router = useRouter();
  const { show } = useNotice();
  const home = `/app/${businessId}/inventory`;

  function leave(messages: Message[]) {
    onSaved();
    show({ path: home, messages });
    router.push(home);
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

  function messagesFor(load: Load, { version, costRises }: PurchaseReceipt): Message[] {
    const purchase = toPurchase(load);
    const rise = riseText(purchase, load.currency === "VES" ? (rate?.value ?? NaN) : 1, suppliers);
    const warning = priceMessage(rise, costRises);
    const [worse, ...others] = worseProducts(costRises);
    const products = `/app/${businessId}/products`;
    const link = worse && {
      href: others.length > 0 ? products : `${products}/${worse.productId}?was=${worse.previousCost}`,
      label: others.length > 0 ? "Ver productos" : "Revisar precio",
    };
    const undo = {
      kind: "purchase" as const,
      id: load.id,
      version,
      noun: load.withoutSupplier ? "carga" : "compra",
      effect: removedText(purchase.lines),
      isNew: true,
    };

    return [
      { tone: "success", title: "Inventario actualizado.", text: enteredText(purchase.lines), undo },
      ...(warning ? [{ ...warning, link }] : []),
    ];
  }

  return {
    isSaving: pending,
    send: (load: Load) =>
      run(
        () => savePurchase(businessId, toPurchase(load)),
        (receipt) => leave(messagesFor(load, receipt)),
      ),
  };
}
