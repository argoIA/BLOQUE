import type { Order } from "@bloque/api/types";
import { StatusText } from "@/components/StatusText";
import { longDay, shortDay } from "@/lib/days";
import { dueText, stateOf } from "../../order";

type OrderStateProps = { order: Order; today: string; isLong?: boolean };

export function OrderState({ order, today, isLong = false }: OrderStateProps) {
  const state = stateOf(order, today);
  const day = isLong ? longDay : shortDay;
  const { deliveredOn, cancelledOn, paidOn, dueOn } = order;

  if (state === "pending") {
    return (
      <StatusText icon="status-pending" tone="muted">
        Por entregar
      </StatusText>
    );
  }
  if (state === "cancelled") {
    return (
      <StatusText icon="alert-error" tone="muted">
        Cancelado el {day(cancelledOn ?? today, today)}
      </StatusText>
    );
  }
  if (state === "paid" && !isLong) {
    return (
      <StatusText icon="dollar" tone="success">
        Pagado el {day(paidOn ?? deliveredOn ?? today, today)}
      </StatusText>
    );
  }

  return (
    <>
      <StatusText icon="status-success" tone="success">
        Entregado el {day(deliveredOn ?? today, today)}
      </StatusText>
      {dueOn && !isLong && state !== "paid" && <DueNote dueOn={dueOn} today={today} isLate={state === "late"} />}
    </>
  );
}

function DueNote({ dueOn, today, isLate }: { dueOn: string; today: string; isLate: boolean }) {
  return (
    <div
      className={`mt-3 inline-block max-w-full rounded-sm border px-2 py-1 text-left ${isLate ? "border-warning" : "border-line-strong"}`}
    >
      <StatusText icon={isLate ? "alert-warning" : "alert-info"} tone={isLate ? "warning" : "default"} isStrong>
        {dueText(dueOn, today)}
        <span className="block font-normal text-content-muted">{shortDay(dueOn, today)}</span>
      </StatusText>
    </div>
  );
}
