import type { Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { InfoTip } from "@/components/InfoTip";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import type { Stocked } from "../../../outbox/projected";
import { supplierNames, suppliersOf } from "../../suppliersOf";
import { reservedTip } from "../../stockParts";
import { StockCost } from "../StockCost";
import { Available, StockLeft } from "../StockLeft";

type InventoryTableProps = { href: string; materials: Stocked[]; suppliers: Supplier[] };

const columns = [
  { name: "Insumo", className: "" },
  { name: "Disponible para vender", className: "w-[22%]" },
  {
    name: (
      <span className="inline-flex items-center gap-1">
        En el almacén
        <InfoTip label="Qué es lo apartado" align="end">
          {reservedTip}
        </InfoTip>
      </span>
    ),
    className: "w-[22%]",
  },
  { name: "Costo", className: "w-[20%]" },
  {
    name: <span className="sr-only">Ficha</span>,
    className: "w-26",
    align: "right" as const,
  },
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
                  <span className="mb-1 block text-content-muted">Disponible para vender</span>
                  <Available material={material} />
                  <span className="mt-3 block">
                    <StockLeft material={material} prefix="En el almacén: " />
                  </span>
                  <span className="mt-3 block">
                    <StockCost material={material} prefix="Costo: " />
                  </span>
                </span>
              </th>
              <td className={`${wideCell} tabular-nums`}>
                <Available material={material} />
              </td>
              <td className={`${wideCell} tabular-nums`}>
                <StockLeft material={material} />
              </td>
              <td className={`${wideCell} tabular-nums`}>
                <StockCost material={material} />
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
