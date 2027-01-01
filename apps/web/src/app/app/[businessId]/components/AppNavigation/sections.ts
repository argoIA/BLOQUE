import type { NavigationItem } from "@/components/Navigation";

type Section = NavigationItem & { isInMore?: true };

const sections: Section[] = [
  { href: "", label: "Inicio", icon: "home" },
  { href: "/clients", label: "Clientes", icon: "shop" },
  { href: "/inventory", label: "Inventario", icon: "box" },
  { href: "/products", label: "Productos", icon: "tag", isInMore: true },
  { href: "/team", label: "Equipo", icon: "team", isInMore: true },
];

export const sectionsOf = (businessId: string): Section[] =>
  sections.map((section) => ({ ...section, href: `/app/${businessId}${section.href}` }));
