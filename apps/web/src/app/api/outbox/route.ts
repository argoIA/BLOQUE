import type { NewClient, NewOrder, NewPayment, NewProduct, NewPurchase, NewStockOut } from "@bloque/api/types";
import { createClient, createOrder, createProduct, registerPayment, savePurchase, takeOut } from "./create";

type Sent =
  | { kind: "purchase"; content: NewPurchase }
  | { kind: "stock-out"; content: NewStockOut }
  | { kind: "product"; content: NewProduct }
  | { kind: "client"; content: NewClient }
  | { kind: "order"; content: NewOrder }
  | { kind: "payment"; content: NewPayment };

function create(businessId: string, sent: Sent) {
  if (sent.kind === "purchase") return savePurchase(businessId, sent.content);
  if (sent.kind === "stock-out") return takeOut(businessId, sent.content);
  if (sent.kind === "product") return createProduct(businessId, sent.content);
  if (sent.kind === "client") return createClient(businessId, sent.content);
  if (sent.kind === "order") return createOrder(businessId, sent.content);
  if (sent.kind === "payment") return registerPayment(businessId, sent.content);
  return null;
}

export async function POST(request: Request) {
  const isJson = request.headers.get("content-type")?.startsWith("application/json");
  const body = isJson ? ((await request.json().catch(() => null)) as (Sent & { businessId?: unknown }) | null) : null;
  const result = typeof body?.businessId === "string" && body.content ? await create(body.businessId, body) : null;

  return result ? Response.json(result) : new Response(null, { status: 400 });
}
