import type { Client } from "@bloque/api/types";
import { InlineMessage } from "@/components/InlineMessage";
import { Lines } from "@/components/Lines";
import { Tiles } from "@/components/Tiles";
import { money } from "@/lib/amounts";
import { termText } from "../../../clients/client";
import { InnerView } from "../../../components/InnerView";
import { ReviewButtons } from "../../../components/ReviewButtons";
import { type OrderRow, sumRows } from "../../orderDraft";
import { OrderProducts } from "../OrderProducts";

type OrderReviewProps = {
  client: Client;
  rows: OrderRow[];
  title: string;
  confirm: string;
  problem: string | null;
  isSaving: boolean;
  guard?: string;
  onConfirm: () => void;
  onBack: () => void;
};

export function OrderReview({
  client,
  rows,
  title,
  confirm,
  problem,
  isSaving,
  guard,
  onConfirm,
  onBack,
}: OrderReviewProps) {
  return (
    <InnerView title={title} subtitle={client.name} back={onBack} isDirty={guard !== undefined} leaveTo={guard}>
      <div className="flex grow flex-col gap-10">
        <Tiles
          tiles={[
            { name: "Este pedido", value: money(sumRows(rows)) },
            { name: "Paga", value: termText(client.creditDays) },
            { name: "Debe hoy", value: money(Number(client.owed)) },
          ]}
        />
        <OrderProducts
          products={rows.map(({ productId: id, amount, product: { name, price }, total }) => ({
            id,
            name,
            price,
            quantity: Number(amount),
            total,
          }))}
        />
        {problem && (
          <InlineMessage tone="error">
            <Lines text={problem} />
          </InlineMessage>
        )}
        <ReviewButtons
          confirm={confirm}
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
