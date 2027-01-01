import type { Payment } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { StatusText } from "@/components/StatusText";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, wideCell } from "@/components/Table/cell";
import { money } from "@/lib/amounts";
import { shortDay } from "@/lib/days";
import { SectionTitle } from "../../../components/SectionTitle";
import { methodName } from "../../../payments/payment";

type OrderPaymentsProps = { home: string; payments: Payment[]; today: string };

const columns = [
  { name: "Fecha", className: "w-[24%]" },
  { name: "Pago", className: "" },
  { name: <span className="sr-only">Detalle</span>, className: "w-26", align: "right" as const },
];

export function OrderPayments({ home, payments, today }: OrderPaymentsProps) {
  if (payments.length === 0) return null;

  return (
    <section>
      <SectionTitle>Pagos</SectionTitle>
      <div className="mt-4">
        <Table label="Pagos del pedido" columns={columns} isStacked>
          {payments.map(({ id, orderId, paidOn, value, method, status }) => {
            const isOff = status === "cancelled";
            const amount = money(Number(value));

            return (
              <tbody key={id}>
                <tr>
                  <td className={wideCell}>{shortDay(paidOn, today)}</td>
                  <th scope="row" className={headCell}>
                    <span
                      className={`block tabular-nums ${isOff ? "text-content-muted line-through" : "font-semibold"}`}
                    >
                      {amount}
                    </span>
                    <span className={`${cellDetail} text-content-muted`}>{methodName(method)}</span>
                    <span className={`${cellDetail} text-content-muted lg:hidden`}>{shortDay(paidOn, today)}</span>
                    {isOff && (
                      <div className="mt-3">
                        <StatusText icon="alert-error" tone="muted">
                          Anulado
                        </StatusText>
                      </div>
                    )}
                  </th>
                  <td className={actionCell}>
                    <ButtonLink
                      mobileIcon="eye"
                      href={`${home}/${id}?order=${orderId}`}
                      aria-label={`Ver pago de ${amount} del ${shortDay(paidOn, today)}`}
                    >
                      Ver
                    </ButtonLink>
                  </td>
                </tr>
              </tbody>
            );
          })}
        </Table>
      </div>
    </section>
  );
}
