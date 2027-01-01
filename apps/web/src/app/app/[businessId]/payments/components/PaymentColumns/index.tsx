import type { Order, Payment } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { card, Column, Columns } from "@/components/Columns";
import { rowTitle } from "@/components/Table/cell";
import { money } from "@/lib/amounts";
import { shortDay } from "@/lib/days";
import { OrderState } from "../../../orders/components/OrderState";
import { ofMonth, owedSum, receivedOf, splitOwed } from "../../receivable";
import { OwedActions } from "../OwedActions";
import { OwedAmount } from "../OwedAmount";
import { PaymentKind } from "../PaymentKind";
import { ReceivedAmount } from "../ReceivedTable";

type PaymentColumnsProps = { base: string; orders: Order[]; payments: Payment[]; today: string };

function CardName({ clientName, code }: { clientName: string; code: string }) {
  return (
    <div>
      <h3 className={rowTitle}>{clientName}</h3>
      <p className="mt-2 text-base/6 text-content-muted">{code}</p>
    </div>
  );
}

export function PaymentColumns({ base, orders, payments, today }: PaymentColumnsProps) {
  const { late, soon } = splitOwed(orders, today);
  const received = ofMonth(payments, today);
  const owed = (title: string, inside: Order[]) => (
    <Column title={title} count={inside.length} note={money(owedSum(inside))} empty="Ninguno.">
      {inside.map((order) => (
        <li key={order.id} className={card}>
          <CardName {...order} />
          <div className="max-w-full">
            <OrderState order={order} today={today} />
          </div>
          <div className="text-base/6 tabular-nums">
            <OwedAmount order={order} prefix="Falta " />
          </div>
          <OwedActions base={base} order={order} from="payments" />
        </li>
      ))}
    </Column>
  );

  return (
    <Columns>
      {owed("Vencidos", late)}
      {owed("Por vencer", soon)}
      <Column
        title="Recibidos este mes"
        count={received.length}
        note={money(receivedOf(received).sum)}
        empty="Ninguno."
      >
        {received.map((payment) => (
          <li key={payment.id} className={card}>
            <CardName {...payment} />
            <div>
              <PaymentKind payment={payment} />
            </div>
            <div className="text-base/6">
              <ReceivedAmount payment={payment} />
              <span className="mt-2 block text-content-muted">{shortDay(payment.paidOn, today)}</span>
            </div>
            <ButtonLink
              size="md"
              href={`${base}/payments/${payment.id}`}
              aria-label={`Ver pago de ${payment.clientName}, ${payment.code}, del ${shortDay(payment.paidOn, today)}`}
              className="w-full"
            >
              Ver
            </ButtonLink>
          </li>
        ))}
      </Column>
    </Columns>
  );
}
