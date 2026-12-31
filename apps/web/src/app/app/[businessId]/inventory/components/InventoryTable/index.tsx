import type { Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import type { Stocked } from "../../../outbox/projected";
import { supplierNames, suppliersOf } from "../../suppliersOf";
import { StockLeft } from "../StockLeft";

type InventoryTableProps = { href: string; materials: Stocked[]; suppliers: Supplier[] };

const columns = [
  { name: "Insumo", className: "" },
  { name: "Queda", className: "w-[36%]" },
  { name: <span className="sr-only">Ficha</span>, className: "w-26", align: "right" as const },
];

export function InventoryTable({ href, materials, suppliers }: InventoryTableProps) {
  return (
    <Table label="Inventario" columns={columns} isStacked>
      {materials.map((material) => {
        const { id, name, isNew, supplierName } = material;
        const from = supplierNames(isNew && supplierName ? [supplierName] : suppliersOf(id, suppliers));

        return (
          <tbody key={id}>
            <tr>
              <th scope="row" className={headCell}>
                <span className={rowTitle}>{name}</span>
                <span className={`${cellDetail} text-content-muted max-lg:hidden`}>{from}</span>
                <span className={`${cellDetail} tabular-nums lg:hidden`}>
                  <StockLeft material={material} prefix="Queda: " />
                </span>
              </th>
              <td className={`${wideCell} tabular-nums`}>
                <StockLeft material={material} />
              </td>
              <td className={actionCell}>
                {!isNew && (
                  <ButtonLink mobileIcon="eye" href={`${href}/${id}`} aria-label={`Ver ${name}`}>
                    Ver
                  </ButtonLink>
                )}
              </td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}
