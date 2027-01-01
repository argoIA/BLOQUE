import type { Order } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { money } from "@/lib/amounts";
import { shortDay } from "@/lib/days";
import { isPartlyPaid } from "../../order";
import { OrderState } from "../OrderState";

type OrderTableProps = { home: string; orders: Order[]; today: string };

const columns = [
  { name: "Creado", className: "w-24" },
  { name: "Cliente", className: "" },
  { name: "Estado", className: "w-[30%]" },
  { name: "Total", className: "w-32", align: "right" as const },
  { name: <span className="sr-only">Pedido</span>, className: "w-26", align: "right" as const },
];

export function OrderTotal({ order }: { order: Order }) {
  return (
    <>
      <span className="block font-semibold">{money(Number(order.total))}</span>
      {isPartlyPaid(order) && (
        <span className="mt-1 block text-[15px]/5 font-normal text-content-muted">
          Falta {money(Number(order.owed))}
        </span>
      )}
    </>
  );
}

export function OrderTable({ home, orders, today }: OrderTableProps) {
  return (
    <Table label="Pedidos" columns={columns} isStacked>
      {orders.map((order) => (
        <tbody key={order.id}>
          <tr>
            <td className={wideCell}>{shortDay(order.createdOn, today)}</td>
            <th scope="row" className={headCell}>
              <span className={rowTitle}>{order.clientName}</span>
              <span className={`${cellDetail} text-content-muted`}>{order.code}</span>
              <span className={`${cellDetail} text-content-muted lg:hidden`}>
                Creado el {shortDay(order.createdOn, today)}
              </span>
              <div className={`${cellDetail} lg:hidden`}>
                <OrderState order={order} today={today} />
              </div>
              <div className="mt-3 tabular-nums lg:hidden">
                <OrderTotal order={order} />
              </div>
            </th>
            <td className={wideCell}>
              <OrderState order={order} today={today} />
            </td>
            <td className={`${wideCell} text-right tabular-nums`}>
              <OrderTotal order={order} />
            </td>
            <td className={actionCell}>
              <ButtonLink mobileIcon="eye" href={`${home}/${order.id}`} aria-label={`Ver pedido ${order.code}`}>
                Ver
              </ButtonLink>
            </td>
          </tr>
        </tbody>
      ))}
    </Table>
  );
}
