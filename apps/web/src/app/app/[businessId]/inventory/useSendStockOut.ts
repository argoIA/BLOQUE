import type { Material } from "@bloque/api/types";
import { outdatedMessage, type Message } from "../notice";
import { useOutbox } from "../outbox/useOutbox";
import { stockOutLabel } from "../outbox/words";
import { useAction } from "../useAction";
import { useLeave } from "../useLeave";
import type { Errors } from "./checkLoad";
import { stockProblem } from "./refusals";
import { type StockOutDraft, takenMessage, toStockOut } from "./stockOut";

const alreadySaved: Message = {
  tone: "info",
  title: "Esta salida ya se había guardado.",
  text: "Se guardó antes de tu último cambio. Si no está bien, corrígela en los movimientos del insumo.",
};

type SendStockOutProps = {
  home: string;
  today: string;
  onProblem: (errors: Errors, problem: string | null) => void;
};

export function useSendStockOut({ home, today, onProblem }: SendStockOutProps) {
  const { save } = useOutbox();
  const goTo = useLeave();
  const { run, pending } = useAction({
    onOutdated: () => goTo(home, [outdatedMessage]),
    onRefused: ({ code, details }) => {
      if (code === "id_reused") return goTo(home, [alreadySaved]);
      if (code === "material_archived") return goTo(home, [outdatedMessage]);
      if (code !== "not_enough_stock") return onProblem({}, "Revisa los datos e inténtalo otra vez.");
      onProblem({ amount: stockProblem(details, { today, ending: "No alcanza para sacarlo hoy." }) }, null);
    },
    onFailed: () => onProblem({}, "No pudimos guardarla. Lo que escribiste sigue aquí. Inténtalo otra vez."),
  });

  return {
    isSaving: pending,
    send(draft: StockOutDraft, material: Material) {
      const content = toStockOut(draft, material, today);
      run(
        () => save(stockOutLabel(content, material), { kind: "stock-out", content, draft }),
        (receipt) => goTo(home, receipt ? [takenMessage(draft, material, receipt.version)] : []),
      );
    },
  };
}
