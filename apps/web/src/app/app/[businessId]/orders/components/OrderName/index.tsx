import type { Order } from "@bloque/api/types";

export function OrderName({ order: { clientName, code } }: { order: Pick<Order, "clientName" | "code"> }) {
  return (
    <>
      <span className="block text-content">{clientName}</span>
      <span className="block">Pedido {code}</span>
    </>
  );
}
