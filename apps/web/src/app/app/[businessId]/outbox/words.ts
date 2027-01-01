import type { Material, NewPurchase, NewStockOut } from "@bloque/api/types";
import { dayName } from "@/lib/days";
import { quantity } from "@/lib/amounts";
import { listed, lowerFirst } from "@/lib/text";
import { attendedName, takenName } from "../clients/client";
import { purchaseProblem, stockProblem } from "../inventory/refusals";
import type { Message } from "../notice";
import type { Kind, OutboxItem } from "./item";

export const pendingTitle = (count: number) => `${count} ${count === 1 ? "cambio" : "cambios"} por enviar.`;
export const pendingText = (count: number, isOffline: boolean) => {
  const verb = count === 1 ? "Se envía solo" : "Se envían solos";
  return isOffline ? `${verb} cuando vuelva la conexión. Puedes seguir trabajando.` : `${verb}. Puedes seguir trabajando.`;
};

export const sentMessage = (count: number): Message => ({
  tone: "success",
  title: count === 1 ? "Se envió tu cambio." : `Se enviaron tus ${count} cambios.`,
  text: count === 1 ? "Ya está guardado en Bloque." : "Ya están guardados en Bloque.",
});

export const fixPaths: Record<Kind, string> = {
  purchase: "inventory/new",
  "stock-out": "inventory/out",
  product: "products/new",
  client: "clients/new",
};

export function purchaseLabel({ supplierName, lines }: NewPurchase) {
  const what = lines.length < 4 ? listed(lines.map(({ name }, index) => (index ? lowerFirst(name) : name))) : `${lines.length} insumos`;
  return `${supplierName ? `Compra a ${supplierName}` : "Carga sin proveedor"}\n${what}`;
}

export const stockOutLabel = ({ quantity: taken }: NewStockOut, { name, measure }: Material) =>
  `Salida: ${quantity(Number(taken), measure)} de ${lowerFirst(name)}`;

export function describeItem(item: OutboxItem, today: string) {
  if (item.kind === "product") return `Producto: ${item.content.name}`;
  if (item.kind === "client") return `Cliente: ${item.content.name}`;
  return `${item.label}\n${dayName(item.kind === "purchase" ? item.content.purchasedOn : item.content.takenOn, today)}`;
}

export const itemName = (item: OutboxItem, today: string) => describeItem(item, today).replaceAll("\n", ", ");

const repeatedName = (details: unknown) =>
  (details as { status: string } | null)?.status === "archived"
    ? "Ya tienes un producto con ese nombre entre los que ya no vendes."
    : "Ya tienes un producto con ese nombre.";

export function explainItem({ kind, refusal }: OutboxItem, today: string) {
  if (!refusal) return "";
  const { code, details } = refusal;
  if (code === "failed") return "Lo intentamos varias veces y no pudimos guardarlo.";
  if (code === "outdated") return "Algo cambió desde que lo escribiste. Revísalo.";
  if (code === "id_reused") return "Se guardó antes con otros datos. Descarta este y revisa lo que ya está guardado.";
  if (code === "name_taken" && kind === "client") return details ? takenName : attendedName;
  if (code === "name_taken") return repeatedName(details);
  if (code === "seller_unavailable") return "Quien lo atendía ya no está en el equipo. Elige a otra persona.";
  if (code === "material_archived") return "Dejaste de usar uno de estos insumos.";
  if (code === "not_enough_stock") return stockProblem(details, { today, ending: "No alcanza." });
  if (kind !== "purchase") return "Revisa los datos.";
  const { errors, problem } = purchaseProblem({ status: "refused", code, details });
  return problem ?? Object.values(errors)[0] ?? "Revisa los datos.";
}
