import { usePathname } from "next/navigation";
import { type ComponentProps, useEffect, useState } from "react";
import type { HomeBoard } from "./components/HomeBoard";
import type { MaterialBoard } from "./inventory/components/MaterialBoard";
import type { PurchaseFix } from "./inventory/components/PurchaseFix";
import type { SellerInventory } from "./inventory/components/SellerInventory";
import type { SupplierBoard } from "./inventory/components/SupplierBoard";
import type { SupplierList } from "./inventory/components/SupplierList";
import type { OrderBoard } from "./orders/components/OrderBoard";
import { useOutbox } from "./outbox/useOutbox";
import type { ProductForm } from "./products/components/ProductForm";
import type { SellerProducts } from "./products/components/SellerProducts";
import type { TeamBoard } from "./team/components/TeamBoard";

export type Pages = {
  home: ComponentProps<typeof HomeBoard>;
  team: ComponentProps<typeof TeamBoard>;
  material: ComponentProps<typeof MaterialBoard>;
  purchase: ComponentProps<typeof PurchaseFix>;
  suppliers: ComponentProps<typeof SupplierList>;
  supplier: ComponentProps<typeof SupplierBoard>;
  order: ComponentProps<typeof OrderBoard>;
  product: ComponentProps<typeof ProductForm>;
  sellerInventory: ComponentProps<typeof SellerInventory>;
  sellerProducts: ComponentProps<typeof SellerProducts>;
};
export type PageName = keyof Pages;
export type LastPage = { [Name in PageName]: { name: Name; page: Pages[Name] } }[PageName];

type Kept = { [Name in PageName]?: Pages[Name] };
const pages = new Map<string, Kept>();

export const keepPage = (key: string, { name, page }: LastPage) => pages.set(key, { [name]: page });

export function useLastPage<Name extends PageName>(name: Name): Kept[Name] {
  const { userId } = useOutbox();
  return pages.get(`${userId}:${usePathname()}`)?.[name];
}

export function useKeepPage(last: LastPage | undefined) {
  const { userId } = useOutbox();
  const pathname = usePathname();
  const [key] = useState(`${userId}:${pathname}`);

  useEffect(() => {
    if (last) keepPage(key, last);
  }, [key, last]);
}
