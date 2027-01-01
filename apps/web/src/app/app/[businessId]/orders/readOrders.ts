import type { Order, OrderDetail } from "@bloque/api/types";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { venezuelaDay } from "@/lib/days";
import { pathTo } from "@/lib/pathTo";
import { businessApi, readBody } from "../businessApi";
import { readClients } from "../clients/readClients";
import { readSellerProducts } from "../products/readProducts";
import type { OrdersData, SaleData } from "./order";

export const readOrders = cache(async (businessId: string): Promise<OrdersData> => {
  const { api, param } = await businessApi(businessId);
  const at = Date.now();
  const response = await api.orders.$get({ param });
  return { at, orders: (await readBody<{ orders: Order[] }>(response, "orders")).orders };
});

export async function readOrderDetail(businessId: string, orderId: string): Promise<OrderDetail> {
  const { api } = await businessApi(businessId);
  const response = await api.orders[":id"].$get({ param: pathTo(businessId, orderId) });
  return (await readBody<{ order: OrderDetail }>(response, "order")).order;
}

export async function readSale(businessId: string): Promise<SaleData> {
  const { products, at } = await readSellerProducts(businessId);
  return {
    at,
    products: products.map(({ id, name, price, status, enoughForOne, available }) => ({
      id,
      name,
      price,
      status,
      enoughForOne,
      available,
    })),
  };
}

export async function readOrderPage(businessId: string, orderId: string) {
  const { orders } = await readOrders(businessId);
  const order = orders.find(({ id }) => id === orderId);
  if (!order) notFound();

  const [detail, { clients }] = await Promise.all([readOrderDetail(businessId, orderId), readClients(businessId)]);
  const client = clients.find(({ id }) => id === order.clientId);
  if (!client) notFound();
  return { businessId, order, detail, client, today: venezuelaDay(new Date()) };
}

export async function readPendingOrder(businessId: string, orderId: string) {
  const page = await readOrderPage(businessId, orderId);
  if (page.order.status !== "pending") redirect(`/app/${businessId}/orders/${orderId}`);
  return page;
}
