import { usePathname, useRouter } from "next/navigation";
import { useEffect, type MouseEvent } from "react";
import { useLoadedPath } from "./useLoadedPath";
import { useOutbox } from "./useOutbox";

const forms = ["inventory/new", "inventory/out", "products/new", "clients/new", "orders/new", "payments/new"];
const titles: Record<string, string> = {
  "": "Inicio",
  inventory: "Inventario",
  "inventory/new": "Cargar inventario",
  "inventory/out": "Sacar del inventario",
  products: "Productos",
  "products/new": "Nuevo producto",
  clients: "Clientes",
  "clients/new": "Nuevo cliente",
  orders: "Pedidos",
  "orders/new": "Nuevo pedido",
  payments: "Pagos",
  "payments/new": "Registrar pago",
  more: "Más",
};

export function openHere(href: string) {
  window.history.pushState(null, "", href);
  window.scrollTo(0, 0);
}

export function useWorkspace() {
  const { businessId, isOffline } = useOutbox();
  const router = useRouter();
  const pathname = usePathname();
  const home = `/app/${businessId}`;
  const loaded = useLoadedPath(businessId);
  const place = pathname === loaded || !pathname.startsWith(home) ? null : pathname.slice(home.length + 1);
  const mustLoad = place !== null && !isOffline && !forms.includes(place);

  useEffect(() => {
    if (mustLoad) router.replace(pathname + window.location.search);
  }, [mustLoad, pathname, router]);

  useEffect(() => {
    const isLost = document.activeElement === document.body;
    if (place !== null && (isLost || forms.includes(place))) document.querySelector<HTMLElement>("main h1")?.focus();
  }, [place]);

  useEffect(() => {
    if (place === null) return;
    const before = document.title;
    const title = `${titles[place] ?? (isOffline ? "Sin conexión" : "Abriendo…")} · Bloque`;
    document.title = title;
    return () => {
      if (document.title === title) document.title = before;
    };
  }, [place, isOffline]);

  return {
    place,
    onClickCapture(event: MouseEvent) {
      const link = (event.target as Element).closest("a");
      const isPlain = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
      if (!isOffline || !isPlain || !link || link.origin !== window.location.origin) return;
      event.preventDefault();
      if (link.pathname.startsWith(home)) openHere(link.pathname + link.search);
    },
  };
}
