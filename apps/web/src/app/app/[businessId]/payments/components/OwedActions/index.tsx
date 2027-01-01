import type { Order } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";

type OwedActionsProps = { base: string; order: Pick<Order, "id" | "code">; from: "client" | "payments" };

export function OwedActions({ base, order: { id, code }, from }: OwedActionsProps) {
  return (
    <div className="flex w-full flex-col gap-3">
      <ButtonLink
        size="md"
        href={`${base}/payments/new?order=${id}&from=${from}`}
        aria-label={`Registrar pago del pedido ${code}`}
      >
        Registrar pago
      </ButtonLink>
      <ButtonLink
        size="md"
        variant="secondary"
        href={`${base}/orders/${id}?from=${from}`}
        aria-label={`Ver pedido ${code}`}
      >
        Ver
      </ButtonLink>
    </div>
  );
}
