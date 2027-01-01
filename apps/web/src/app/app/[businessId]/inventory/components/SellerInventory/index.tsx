"use client";

import type { SellerMaterial } from "@bloque/api/types";
import { Table } from "@/components/Table";
import { cell } from "@/components/Table/cell";
import { LastSeen } from "../../../components/LastSeen";
import { PageTitle } from "../../../components/PageTitle";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import { Available, StockLeft } from "../StockLeft";

const columns = [
  { name: "Insumo", className: "w-[52%]" },
  {
    name: "Disponible para vender",
    className: "w-[48%]",
    align: "right" as const,
  },
];

export function SellerInventory({ materials, at }: { materials: SellerMaterial[]; at: number }) {
  const { found, ...search } = useSearch(materials);

  return (
    <>
      <PageTitle>Inventario</PageTitle>
      <p className="mt-2 text-base/6 text-content-muted">Lo que puedes vender y lo que hay en el almacén.</p>
      <LastSeen at={at} />
      <div className="mt-8 lg:mt-10 lg:max-w-160">
        <SearchField {...search} label="Buscar insumo" none="No hay ningún insumo con ese nombre." />
        {materials.length === 0 && (
          <p className="rounded-sm bg-surface-muted p-6 text-base/6">
            Todavía no hay nada. Verás aquí los insumos cuando un dueño los cargue.
          </p>
        )}
        {found.length > 0 && (
          <Table label="Inventario" columns={columns}>
            {found.map((material) => (
              <tbody key={material.id}>
                <tr>
                  <th scope="row" className={`${cell} text-left`}>
                    <strong className="font-bold">{material.name}</strong>
                  </th>
                  <td className={`${cell} text-right tabular-nums`}>
                    <span className="flex flex-col items-end">
                      <Available material={material} />
                    </span>
                    <span className="mt-3 block text-content-muted">
                      <StockLeft material={material} prefix="En el almacén: " />
                    </span>
                  </td>
                </tr>
              </tbody>
            ))}
          </Table>
        )}
      </div>
    </>
  );
}
