import type { Order } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, wideCell } from "@/components/Table/cell";
import { shortDay } from "@/lib/days";
import { OrderState } from "../../../orders/components/OrderState";
import { OrderTotal } from "../../../orders/components/OrderTable";
import { stateOf } from "../../../orders/order";
import { OwedActions } from "../../../payments/components/OwedActions";

type ClientOrdersProps = { base: string; orders: Order[]; today: string };

const columns = [
  { name: "Creado", className: "w-24" },
  { name: "Estado", className: "" },
  { name: "Total", className: "w-28", align: "right" as const },
  { name: <span className="sr-only">Acciones</span>, className: "w-41", align: "right" as const },
];

export function ClientOrders({ base, orders, today }: ClientOrdersProps) {
  if (orders.length === 0) {
    return (
      <p className="rounded-sm bg-surface-subtle px-4 py-6 text-base/6 text-content-muted">Todavía no tiene pedidos.</p>
    );
  }

  return (
    <Table label="Pedidos del cliente" columns={columns} isStacked>
      {orders.map((order) => {
        const isOwed = ["late", "soon"].includes(stateOf(order, today));
        const actions = isOwed ? (
          <OwedActions base={base} order={order} from="client" />
        ) : (
          <ButtonLink
            size="md"
            variant="secondary"
            href={`${base}/orders/${order.id}?from=client`}
            aria-label={`Ver pedido ${order.code}`}
            className="w-full"
          >
            Ver
          </ButtonLink>
        );

        return (
          <tbody key={order.id}>
            <tr>
              <th scope="row" className={headCell}>
                <span className="block">{shortDay(order.createdOn, today)}</span>
                <span className="mt-2 block font-normal text-content-muted">{order.code}</span>
                <div className={`${cellDetail} lg:hidden`}>
                  <OrderState order={order} today={today} />
                </div>
                <div className="mt-3 tabular-nums lg:hidden">
                  <OrderTotal order={order} />
                </div>
                <div className="mt-6 lg:hidden">{actions}</div>
              </th>
              <td className={wideCell}>
                <OrderState order={order} today={today} />
              </td>
              <td className={`${wideCell} text-right tabular-nums`}>
                <OrderTotal order={order} />
              </td>
              <td className={`${actionCell} max-lg:hidden`}>{actions}</td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}
