import { change, type Columns, readRows } from "../../lib/database.ts";
import type { Session } from "../../lib/session.ts";
import type { Client, ClientChange, ClientContent, NewClient } from "./client.ts";

const columns: Columns = {
  id: "plain",
  name: "plain",
  credit_days: "plain",
  contact_name: "plain",
  phone: "plain",
  seller_id: "plain",
  seller_name: "plain",
  version: "plain",
  owed: "decimal",
  overdue: "decimal",
  overdue_count: "plain",
  last_order: "json",
};

export async function findClients(session: Session, businessId: string): Promise<Client[]> {
  const rows = await readRows<Client>(session, "find_clients", { target_business_id: businessId }, columns);
  return rows.map(({ lastOrder, ...client }) => ({
    ...client,
    lastOrder: lastOrder && {
      ...lastOrder,
      lines: lastOrder.lines.map(({ productId, quantity }) => ({ productId, quantity: Number(quantity) })),
    },
  }));
}

const contentOf = ({ name, creditDays, contactName, phone, sellerId }: ClientContent) => ({
  new_name: name,
  new_credit_days: creditDays,
  new_contact_name: contactName,
  new_phone: phone,
  new_seller_id: sellerId,
});

export function createClient(session: Session, businessId: string, client: NewClient) {
  return change(session, "create_client", {
    target_business_id: businessId,
    new_client_id: client.id,
    ...contentOf(client),
  });
}

export function updateClient(session: Session, businessId: string, id: string, client: ClientChange) {
  return change(session, "update_client", {
    target_business_id: businessId,
    target_client_id: id,
    expected_version: client.version,
    ...contentOf(client),
  });
}
