import type { Payment } from "@bloque/api/types";
import { StatusText } from "@/components/StatusText";
import { money } from "@/lib/amounts";

type PaymentKindProps = { payment: Pick<Payment, "status" | "isWhole" | "owed">; lack?: (owed: string) => string };

export function PaymentKind({
  payment: { status, isWhole, owed },
  lack = (left) => `Falta ${left}`,
}: PaymentKindProps) {
  if (status === "cancelled") {
    return (
      <StatusText icon="alert-error" tone="muted">
        Anulado
      </StatusText>
    );
  }

  return (
    <>
      <StatusText icon="dollar" tone={isWhole ? "success" : "warning"}>
        {isWhole ? "Pago completo" : "Pago parcial"}
      </StatusText>
      {!isWhole && Number(owed) > 0 && (
        <span className="mt-2 block text-base/6 font-normal text-content-muted">{lack(money(Number(owed)))}</span>
      )}
    </>
  );
}
