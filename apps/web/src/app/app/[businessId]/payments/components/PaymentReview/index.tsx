import type { Order } from "@bloque/api/types";
import { InlineMessage } from "@/components/InlineMessage";
import { type Tile, Tiles } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { dayName, longDay } from "@/lib/days";
import { InnerView } from "../../../components/InnerView";
import { ReviewButtons } from "../../../components/ReviewButtons";
import { rateSentence, type UsedRate } from "../../../inventory/rates";
import { OrderName } from "../../../orders/components/OrderName";
import { methodName, type PaymentDraft, paymentTotals } from "../../payment";

type PaymentReviewProps = {
  order: Order;
  owed: string;
  draft: PaymentDraft;
  rate: UsedRate | null;
  today: string;
  problem: string | null;
  isSaving: boolean;
  onConfirm: () => void;
  onBack: () => void;
};

export function PaymentReview(props: PaymentReviewProps) {
  const { order, owed, draft, rate, today, problem, isSaving, onConfirm, onBack } = props;
  const { value, after, inBolivars } = paymentTotals(draft, owed, rate);
  const inVes = draft.currency === "VES" && rate;
  const left: Tile =
    after > 0
      ? { name: "Al pedido le falta", value: money(after) }
      : { name: "El pedido queda", value: "Pagado", icon: "dollar", tone: "success" };

  return (
    <InnerView title="Revisa el pago" subtitle={<OrderName order={order} />} back={onBack}>
      <div className="flex grow flex-col gap-10">
        <Tiles
          tiles={[
            {
              name: "Este pago",
              value: money(value),
              details: [
                ...(inVes ? [money(inBolivars, "VES"), rateSentence(draft.rateKind, rate.value)] : []),
                ...(draft.method ? [methodName(draft.method)] : []),
              ],
            },
            { name: "Fecha", value: dayName(draft.day, today), details: [longDay(draft.day, today)] },
            left,
          ]}
        />
        {problem && <InlineMessage tone="error">{problem}</InlineMessage>}
        <ReviewButtons
          confirm="Confirmar pago"
          confirming="Guardando…"
          back="Seguir editando"
          isSaving={isSaving}
          onConfirm={onConfirm}
          onBack={onBack}
        />
      </div>
    </InnerView>
  );
}
