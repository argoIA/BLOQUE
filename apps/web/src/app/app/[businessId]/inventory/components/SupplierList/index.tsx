"use client";

import type { PriceRecord, Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { useBones } from "@/components/Loading/useBones";
import { PriceChange } from "@/components/PriceChange";
import { listCard } from "@/components/Table/cell";
import { dayName } from "@/lib/days";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import { risesOf, risesText } from "../../supplierPrices";

type SupplierListProps = { home: string; suppliers: Supplier[]; prices: PriceRecord[]; today: string };

export function SupplierList({ home, suppliers, prices, today }: SupplierListProps) {
  const bones = useBones();
  const { found, ...search } = useSearch(suppliers);
  return (
    <InnerView title="Proveedores" subtitle="Mira cómo cambian sus precios." back={home}>
      <div className="pb-10 lg:max-w-160 lg:pb-0">
        <SearchField {...search} label="Buscar proveedor" none="No hay ningún proveedor con ese nombre." />
        <ul {...bones} className="flex flex-col gap-4">
          {found.map(({ id, name, lastPurchasedOn }) => {
            const rises = risesOf(prices.filter(({ supplierId }) => supplierId === id));

            return (
              <li
                key={id}
                className={`flex items-center justify-between gap-4 ${listCard}`}
              >
                <div className="min-w-0 wrap-anywhere">
                  <h2 className="text-base/6 font-semibold">{name}</h2>
                  <p className="mt-3 text-sm/5 text-content-muted">
                    Última compra: {dayName(lastPurchasedOn, today).toLowerCase()}
                  </p>
                  {rises > 0 && (
                    <p className="mt-3">
                      <PriceChange tone="up">{risesText(rises)}</PriceChange>
                    </p>
                  )}
                </div>
                <ButtonLink
                  variant="secondary"
                  mobileIcon="eye"
                  href={`${home}/suppliers/${id}`}
                  aria-label={`Ver ${name}`}
                >
                  Ver
                </ButtonLink>
              </li>
            );
          })}
        </ul>
        <div className="mt-8 hidden lg:block">
          <ButtonLink href={`${home}/new`} icon="plus" className="lg:w-auto lg:px-7">
            Cargar inventario
          </ButtonLink>
        </div>
      </div>
      <BottomBar>
        <ButtonLink href={`${home}/new`} icon="plus">
          Cargar inventario
        </ButtonLink>
      </BottomBar>
    </InnerView>
  );
}
