import type { Measure } from "@bloque/api/types";
import { useRef, useState } from "react";
import type { ActionResult, Refusal } from "@/lib/attempt";
import { outdatedMessage, type Message, type UndoTarget } from "../notice";
import { useAction } from "../useAction";
import { useLeave } from "../useLeave";
import type { Errors } from "./checkLoad";
import { type Change, effectText } from "./effectText";
import { purchaseProblem, type StockDetails, stockProblem } from "./refusals";
import { leftText, priceMessages } from "./savedMessages";
import type { Corrected } from "./stockAfter";

type CorrectionProps = {
  businessId: string;
  noun: "compra" | "carga" | "salida";
  kind: UndoTarget["kind"] & ("purchase" | "stock-out");
  id: string;
  leaveTo: string;
  measure: Measure | null;
  today: string;
  onProblem: (errors: Errors, problem: string | null) => void;
};
type Sent = { isVoid: boolean; movesDay: boolean; changes: Change[] };

const connectionProblem = "No pudimos guardarla. Lo que escribiste sigue aquí. Inténtalo otra vez.";
const invert = (changes: Change[]) => changes.map((change) => ({ ...change, by: -change.by }));

export function useCorrection(props: CorrectionProps) {
  const { businessId, noun, kind, id, leaveTo, measure, today, onProblem } = props;
  const goTo = useLeave();
  const [isVoiding, setIsVoiding] = useState(false);
  const [voidProblem, setVoidProblem] = useState<string | null>(null);
  const [voidFailed, setVoidFailed] = useState(false);
  const sent = useRef<Sent>({ isVoid: false, movesDay: false, changes: [] });

  const { run, pending } = useAction({
    onOutdated: () => goTo(leaveTo, [outdatedMessage]),
    onRefused: explain,
    onFailed: () => (sent.current.isVoid ? setVoidFailed(true) : onProblem({}, connectionProblem)),
  });

  function explain(refusal: Refusal) {
    const { isVoid, movesDay } = sent.current;
    if (refusal.code !== "not_enough_stock") {
      const { errors, problem } = purchaseProblem(refusal);
      return isVoid ? setVoidProblem(problem) : onProblem(errors, problem);
    }
    const ending = isVoid ? "" : "No pueden entrar menos.";
    const problem = stockProblem(refusal.details, { today, movesDay, ending });
    const isAboutDay = movesDay && (refusal.details as StockDetails).reason === "not_yet";
    if (isVoid) return setVoidProblem(problem);
    if (noun === "salida") return onProblem({ amount: problem }, null);
    onProblem(isAboutDay ? { day: problem } : {}, isAboutDay ? null : problem);
  }

  function messagesFor({ version, stock, costRises }: Corrected, { isVoid, changes }: Sent): Message[] {
    const word = noun.charAt(0).toUpperCase() + noun.slice(1);
    const undo = {
      target: { kind, id, version },
      noun: isVoid ? ("anulación" as const) : ("corrección" as const),
      effect: effectText(invert(changes)),
      isNew: false,
    };

    return [
      {
        tone: "success",
        title: `${word} ${isVoid ? "anulada" : "corregida"}.`,
        text: stock !== null && measure ? leftText(stock, measure) : "El inventario ya tiene el cambio.",
        undo,
      },
      ...priceMessages(businessId, "", costRises),
    ];
  }

  return {
    pending,
    leave: () => goTo(leaveTo, []),
    voiding: isVoiding
      ? {
          pending,
          failed: voidFailed,
          problem: voidProblem,
          onClose: () => {
            setIsVoiding(false);
            setVoidProblem(null);
            setVoidFailed(false);
          },
        }
      : null,
    askVoid: () => setIsVoiding(true),
    send(action: () => Promise<ActionResult<Corrected>>, next: Sent) {
      sent.current = next;
      setVoidProblem(null);
      setVoidFailed(false);
      run(action, (corrected) => goTo(leaveTo, messagesFor(corrected, next)));
    },
  };
}
