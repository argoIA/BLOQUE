"use client";

import type { PriceRecord, Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { shortDay } from "@/lib/days";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import { LatestChanges } from "../LatestChanges";

type SupplierListProps = { home: string; suppliers: Supplier[]; prices: PriceRecord[]; today: string };

const columns = [
  { name: "Última compra", className: "w-[22%]" },
  { name: "Proveedor", className: "" },
  { name: "Precios", className: "w-[28%]" },
  { name: <span className="sr-only">Ficha</span>, className: "w-26", align: "right" as const },
];

export function SupplierList({ home, suppliers, prices, today }: SupplierListProps) {
  const { found, ...search } = useSearch(suppliers);
  const load = (
    <ButtonLink href={`${home}/new`} icon="plus" className="lg:w-auto lg:px-7">
      Cargar inventario
    </ButtonLink>
  );

  return (
    <InnerView title="Proveedores" subtitle="Mira cómo cambian sus precios." back={home} action={load}>
      <div className="pb-10 lg:pb-0">
        <SearchField {...search} label="Buscar proveedor" none="No hay ningún proveedor con ese nombre." />
        {found.length > 0 && (
          <Table label="Proveedores" columns={columns} isStacked>
            {found.map(({ id, name, lastPurchasedOn }) => {
              const day = shortDay(lastPurchasedOn, today);
              const changes = <LatestChanges prices={prices.filter(({ supplierId }) => supplierId === id)} />;

              return (
                <tbody key={id}>
                  <tr>
                    <td className={wideCell}>{day}</td>
                    <th scope="row" className={headCell}>
                      <span className={rowTitle}>{name}</span>
                      <span className={`${cellDetail} text-content-muted lg:hidden`}>Última compra: {day}</span>
                      <span className="mt-3 block lg:hidden">{changes}</span>
                    </th>
                    <td className={wideCell}>{changes}</td>
                    <td className={actionCell}>
                      <ButtonLink mobileIcon="eye" href={`${home}/suppliers/${id}`} aria-label={`Ver ${name}`}>
                        Ver
                      </ButtonLink>
                    </td>
                  </tr>
                </tbody>
              );
            })}
          </Table>
        )}
      </div>
      <BottomBar>{load}</BottomBar>
    </InnerView>
  );
}
