import type { Order } from "@bloque/api/types";
import { StatusText } from "@/components/StatusText";
import { money } from "@/lib/amounts";
import { isPartlyPaid } from "../../../orders/order";
import { useWaiting } from "../../useWaiting";

type OwedAmountProps = { order: Order; prefix?: string; isEnd?: boolean };

export function OwedAmount({ order, prefix = "", isEnd = false }: OwedAmountProps) {
  const isWaiting = useWaiting();

  return (
    <>
      <span className="block font-semibold">
        {prefix}
        {money(Number(order.owed))}
      </span>
      {isPartlyPaid(order) && (
        <span className="mt-1 block text-[15px]/5 font-normal text-content-muted">
          Ya pagó {money(Number(order.paid))}
        </span>
      )}
      {isWaiting(order.id) && (
        <div className={`mt-2 flex ${isEnd ? "justify-end" : ""}`}>
          <StatusText icon="status-to-send" tone="to-send">
            Pago sin enviar
          </StatusText>
        </div>
      )}
    </>
  );
}
