"use client";

import { usePathname } from "next/navigation";
import { Navigation, type NavigationItem } from "@/components/Navigation";
import { currentIndex } from "@/components/Navigation/currentIndex";

export function AppNavigation({ businessId }: { businessId: string }) {
  const pathname = usePathname();
  const items: NavigationItem[] = [
    { href: `/app/${businessId}`, label: "Inicio", icon: "home" },
    { href: `/app/${businessId}/inventory`, label: "Inventario", icon: "box" },
    { href: `/app/${businessId}/products`, label: "Productos", icon: "tag" },
    { href: `/app/${businessId}/team`, label: "Equipo", icon: "team" },
  ];

  return (
    <Navigation
      label="Principal"
      items={items}
      current={currentIndex(
        items.map(({ href }) => href),
        pathname,
      )}
    />
  );
}
