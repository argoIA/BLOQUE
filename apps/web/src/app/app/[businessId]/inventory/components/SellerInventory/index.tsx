"use client";

import type { SellerMaterial } from "@bloque/api/types";
import { Table } from "@/components/Table";
import { cell } from "@/components/Table/cell";
import { LastSeen } from "../../../components/LastSeen";
import { LowStock } from "../../../components/LowStock";
import { PageTitle } from "../../../components/PageTitle";
import { SearchField } from "../../../components/SearchField";
import { useSearch } from "../../../components/SearchField/useSearch";
import { lowText } from "../../lowText";
import { StockLeft } from "../StockLeft";

const columns = [
  { name: "Insumo", className: "w-[60%]" },
  { name: "Queda", className: "w-[40%]", align: "right" as const },
];

export function SellerInventory({ materials, at }: { materials: SellerMaterial[]; at: number }) {
  const { found, ...search } = useSearch(materials);

  return (
    <>
      <PageTitle>Inventario</PageTitle>
      <p className="mt-2 text-base/6 text-content-muted">Lo que queda en el almacén.</p>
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
                    {material.isLow && <LowStock>{lowText(material.stock)}</LowStock>}
                  </th>
                  <td className={`${cell} text-right tabular-nums`}>
                    <StockLeft material={material} showsLoaded />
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
