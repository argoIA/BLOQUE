import type { Material, Product } from "@bloque/api/types";
import { quantity } from "@/lib/amounts";
import { lowText } from "./inventory/lowText";
import type { SentInvitation, TeamMember } from "./team/team";

export type HomeItem = { id: string; title: string; text: string; to: string; tone?: "error" | "warning"; isEmail?: true };
export type Home = { title: string; items: HomeItem[] } | { title: string; text: string };

type Team = {
  members: Pick<TeamMember, "you" | "role">[];
  invitations: Pick<SentInvitation, "id" | "email" | "state">[];
};
type Stock = {
  materials: (Pick<Material, "id" | "name" | "measure" | "status" | "stock" | "isLow"> & { isNew?: boolean })[];
  products: Pick<Product, "status">[];
};

const problems = {
  failed: { title: "No se pudo enviar una invitación", tone: "error" },
  expired: { title: "Venció una invitación", tone: "warning" },
} as const;
const mostLow = 3;

export const homeForSeller = (businessName: string): Home => ({
  title: "Qué puedes hacer",
  items: [
    { id: "orders", title: "Pedidos", text: "Lo que vendiste y lo que falta por entregar.", to: "orders" },
    { id: "clients", title: "Clientes", text: "A quién le vendes y cuánto debe.", to: "clients" },
    { id: "payments", title: "Pagos", text: "Lo que falta por cobrar y lo que recibiste.", to: "payments" },
    { id: "products", title: "Productos", text: "Lo que vendes y a qué precio.", to: "products" },
    { id: "inventory", title: "Inventario", text: "Lo que puedes vender y lo que hay en el almacén.", to: "inventory" },
    { id: "team", title: "Equipo", text: `Con quién trabajas en ${businessName}.`, to: "team" },
  ],
});

function lowItems(materials: Stock["materials"]): HomeItem[] {
  const low = materials.filter(({ status, isLow }) => status === "active" && isLow);
  if (low.length > mostLow) {
    const text = "Mira cuáles y compra a tiempo.";
    return [{ id: "low", title: `Queda poco de ${low.length} insumos`, text, to: "inventory", tone: "warning" }];
  }
  return low.map(({ id, name, stock, measure, isNew }) => ({
    id,
    title: `${name}: ${lowText(stock).toLowerCase()}`,
    text: `Tienes ${quantity(Number(stock), measure)}.`,
    to: isNew ? "inventory" : `inventory/${id}`,
    tone: "warning",
  }));
}

function firstSteps({ members, invitations }: Team, { materials, products }: Stock): HomeItem[] {
  const isAlone = members.length === 1 && invitations.length === 0;
  const load = { id: "load", title: "Carga tu inventario", text: "Lo que tienes o lo que acabas de comprar." };
  const create = { id: "create", title: "Crea tu primer producto", text: "Bloque te dice cuánto cuesta y cuánto ganas." };
  const invite = { id: "invite", title: "Invita a tu equipo", text: "Cada persona entra con su propio correo." };
  const next =
    materials.length === 0 ? { ...load, to: "inventory/new" } : products.length === 0 ? { ...create, to: "products/new" } : null;
  return [...(next ? [next] : []), ...(isAlone ? [{ ...invite, to: "team" }] : [])];
}

export function homeForOwner(team: Team, stock: Stock): Home {
  const sent = (["failed", "expired"] as const).flatMap((state) =>
    team.invitations
      .filter((invitation) => invitation.state === state)
      .map(({ id, email }): HomeItem => ({ id, text: email, to: "team", isEmail: true, ...problems[state] })),
  );
  const pending = [...sent, ...lowItems(stock.materials)];
  if (pending.length > 0) return { title: `Por atender (${pending.length})`, items: pending };

  const steps = firstSteps(team, stock);
  if (steps.length > 0) return { title: "Prepara tu negocio", items: steps };
  return { title: "Todo en orden", text: "No tienes nada por atender." };
}
