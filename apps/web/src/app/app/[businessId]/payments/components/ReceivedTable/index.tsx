import type { Payment } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { money } from "@/lib/amounts";
import { shortDay } from "@/lib/days";
import { methodName } from "../../payment";
import { PaymentKind } from "../PaymentKind";

type ReceivedTableProps = { home: string; payments: Payment[]; today: string };

const columns = [
  { name: "Fecha", className: "w-24" },
  { name: "Cliente", className: "" },
  { name: "Pago", className: "w-36" },
  { name: "Tipo", className: "w-[25%]" },
  { name: <span className="sr-only">Detalle</span>, className: "w-26", align: "right" as const },
];

export function ReceivedAmount({ payment: { status, value, method } }: { payment: Payment }) {
  return (
    <>
      <span
        className={`block tabular-nums ${status === "cancelled" ? "text-content-muted line-through" : "font-semibold"}`}
      >
        {money(Number(value))}
      </span>
      <span className="mt-2 block font-normal text-content-muted">{methodName(method)}</span>
    </>
  );
}

export function ReceivedTable({ home, payments, today }: ReceivedTableProps) {
  return (
    <Table label="Pagos recibidos" columns={columns} isStacked>
      {payments.map((payment) => {
        const day = shortDay(payment.paidOn, today);

        return (
          <tbody key={payment.id}>
            <tr>
              <td className={wideCell}>{day}</td>
              <th scope="row" className={headCell}>
                <span className={rowTitle}>{payment.clientName}</span>
                <span className={`${cellDetail} text-content-muted`}>{payment.code}</span>
                <div className={`${cellDetail} lg:hidden`}>
                  <ReceivedAmount payment={payment} />
                </div>
                <div className="mt-3 lg:hidden">
                  <PaymentKind payment={payment} />
                </div>
                <span className={`${cellDetail} text-content-muted lg:hidden`}>{day}</span>
              </th>
              <td className={wideCell}>
                <ReceivedAmount payment={payment} />
              </td>
              <td className={wideCell}>
                <PaymentKind payment={payment} />
              </td>
              <td className={actionCell}>
                <ButtonLink
                  mobileIcon="eye"
                  href={`${home}/${payment.id}`}
                  aria-label={`Ver pago de ${payment.clientName}, ${payment.code}, del ${day}`}
                >
                  Ver
                </ButtonLink>
              </td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}
