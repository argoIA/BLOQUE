export type ListView = "list" | "columns";
export const ordersView = "bloque-orders-view";
export const paymentsView = "bloque-payments-view";
export const toListView = (value: string | undefined): ListView => (value === "columns" ? "columns" : "list");
