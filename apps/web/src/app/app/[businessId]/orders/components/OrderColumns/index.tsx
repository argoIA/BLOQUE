import type { Order } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { card, Column, Columns } from "@/components/Columns";
import { rowTitle } from "@/components/Table/cell";
import { filters, matches } from "../../order";
import { OrderState } from "../OrderState";
import { OrderTotal } from "../OrderTable";

type OrderColumnsProps = { home: string; orders: Order[]; today: string };

export function OrderColumns({ home, orders, today }: OrderColumnsProps) {
  return (
    <Columns>
      {filters
        .filter(({ value }) => value !== "all")
        .map(({ value, label }) => {
          const inside = orders.filter((order) => matches(order, value, today));

          return (
            <Column key={value} title={label} count={inside.length} empty="Ninguno.">
              {inside.map((order) => (
                <li key={order.id} className={card}>
                  <div>
                    <h3 className={rowTitle}>{order.clientName}</h3>
                    <p className="mt-2 text-base/6 text-content-muted">{order.code}</p>
                  </div>
                  <div className="max-w-full">
                    <OrderState order={order} today={today} />
                  </div>
                  <div className="text-base/6 tabular-nums">
                    <OrderTotal order={order} />
                  </div>
                  <ButtonLink
                    size="md"
                    href={`${home}/${order.id}`}
                    aria-label={`Ver pedido ${order.code}`}
                    className="w-full"
                  >
                    Ver
                  </ButtonLink>
                </li>
              ))}
            </Column>
          );
        })}
    </Columns>
  );
}
