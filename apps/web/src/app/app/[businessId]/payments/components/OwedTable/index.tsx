import type { Order } from "@bloque/api/types";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { OrderState } from "../../../orders/components/OrderState";
import { OwedActions } from "../OwedActions";
import { OwedAmount } from "../OwedAmount";

type OwedTableProps = { base: string; orders: Order[]; today: string };

const columns = [
  { name: "Cliente", className: "" },
  { name: "Estado", className: "w-[30%]" },
  { name: "Falta", className: "w-40", align: "right" as const },
  { name: <span className="sr-only">Acciones</span>, className: "w-46", align: "right" as const },
];

export function OwedTable({ base, orders, today }: OwedTableProps) {
  return (
    <Table label="Pedidos por cobrar" columns={columns} isStacked>
      {orders.map((order) => (
        <tbody key={order.id}>
          <tr>
            <th scope="row" className={headCell}>
              <span className={rowTitle}>{order.clientName}</span>
              <span className={`${cellDetail} text-content-muted`}>{order.code}</span>
              <div className="mt-3 lg:hidden">
                <OrderState order={order} today={today} />
              </div>
              <div className="mt-3 tabular-nums lg:hidden">
                <OwedAmount order={order} prefix="Falta " />
              </div>
              <div className="mt-6 lg:hidden">
                <OwedActions base={base} order={order} from="payments" />
              </div>
            </th>
            <td className={wideCell}>
              <OrderState order={order} today={today} />
            </td>
            <td className={`${wideCell} text-right tabular-nums`}>
              <OwedAmount order={order} isEnd />
            </td>
            <td className={`${actionCell} max-lg:hidden`}>
              <OwedActions base={base} order={order} from="payments" />
            </td>
          </tr>
        </tbody>
      ))}
    </Table>
  );
}
