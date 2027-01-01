import type { NavigationItem } from "@/components/Navigation";

type Section = NavigationItem & { isInMore?: true };

const sections: Section[] = [
  { href: "", label: "Inicio", icon: "home" },
  { href: "/orders", label: "Pedidos", icon: "orders" },
  { href: "/clients", label: "Clientes", icon: "shop" },
  { href: "/inventory", label: "Inventario", icon: "box" },
  { href: "/payments", label: "Pagos", icon: "dollar", isInMore: true },
  { href: "/products", label: "Productos", icon: "tag", isInMore: true },
  { href: "/team", label: "Equipo", icon: "team", isInMore: true },
];

export const sectionsOf = (businessId: string): Section[] =>
  sections.map((section) => ({ ...section, href: `/app/${businessId}${section.href}` }));
