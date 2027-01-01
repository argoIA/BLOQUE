"use client";

import type { Client, Order, OrderDetail } from "@bloque/api/types";
import type { SaleData } from "../../order";
import { draftFrom, sellableFor } from "../../orderDraft";
import { useSale } from "../../useSale";
import { OrderForm } from "../OrderForm";

type EditOrderProps = { businessId: string; client: Client; order: Order; detail: OrderDetail; sale: SaleData };

export function EditOrder({ businessId, client, order, detail, sale }: EditOrderProps) {
  const products = sellableFor(useSale(sale), detail);

  return (
    <OrderForm
      businessId={businessId}
      client={client}
      products={products}
      order={order}
      start={draftFrom(detail.lines)}
      back={`/app/${businessId}/orders/${order.id}`}
    />
  );
}
