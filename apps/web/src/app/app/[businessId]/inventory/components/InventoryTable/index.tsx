import type { Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import { cell, cellDetail } from "@/components/Table/cell";
import { money, perMeasure } from "@/lib/amounts";
import { LowStock } from "../../../components/LowStock";
import type { Stocked } from "../../../outbox/projected";
import { costNote } from "../../unsentText";
import { supplierNames, suppliersOf } from "../../suppliersOf";
import { lowText } from "../../lowText";
import { StockLeft } from "../StockLeft";

type InventoryTableProps = { href: string; materials: Stocked[]; suppliers: Supplier[]; total: number };

const wideOnly = "hidden min-[87.5rem]:table-cell";
const columns = [
  { name: "Insumo", className: "" },
  { name: "Proveedor", className: `${wideOnly} w-[22%]` },
  { name: "Queda", className: "w-24 lg:w-32", align: "right" as const },
  { name: "Costo promedio", className: "hidden lg:table-cell lg:w-36", align: "right" as const },
  { name: "Valor", className: "hidden lg:table-cell lg:w-32", align: "right" as const },
  { name: <span className="sr-only">Ficha</span>, className: "w-15 lg:w-26", align: "right" as const },
];
const amountCell = `${cell} text-right tabular-nums`;
const detail = `${cellDetail} text-content-muted`;

export function InventoryTable({ href, materials, suppliers, total }: InventoryTableProps) {
  const hasLateCosts = materials.some(({ isCostLate }) => isCostLate);

  return (
    <Table
      label="Inventario"
      columns={columns}
      footer={
        <tr className="hidden lg:table-row">
          <th scope="row" className="px-4 pt-7 pb-5 text-left text-base/6 font-medium">
            Total en mercancía
            {hasLateCosts && <span className={detail}>Falta sumar cargas por enviar.</span>}
          </th>
          <td className={wideOnly} />
          <td colSpan={2} />
          <td className="px-4 pt-7 pb-5 text-right text-base/6 font-semibold tabular-nums">{money(total)}</td>
          <td />
        </tr>
      }
    >
      {materials.map((material) => {
        const { id, name, measure, averageCost, stockValue, isLow, isNew, isCostLate, supplierName } = material;
        const from = supplierNames(isNew && supplierName ? [supplierName] : suppliersOf(id, suppliers));
        const note = costNote(material);
        const cost = averageCost === null ? "—" : perMeasure(Number(averageCost), measure);

        return (
          <tbody key={id}>
            <tr>
              <th scope="row" className={`${cell} pr-0 text-left lg:pr-4`}>
                <strong className="font-bold">{name}</strong>
                <span className={`${detail} min-[87.5rem]:hidden`}>{from}</span>
                <span className={`${detail} lg:hidden`}>Costo promedio {cost}</span>
                {note && <span className={detail}>{note}</span>}
                {isLow && <LowStock>{lowText(material.stock)}</LowStock>}
              </th>
              <td className={`${cell} ${wideOnly}`}>{from}</td>
              <td className={amountCell}>
                <StockLeft material={material} />
              </td>
              <td className={`${amountCell} hidden lg:table-cell`}>{cost}</td>
              <td className={`${amountCell} hidden lg:table-cell`}>{isNew && isCostLate ? "—" : money(Number(stockValue))}</td>
              <td className={`${cell} pl-0 text-right`}>
                {!isNew && (
                  <ButtonLink variant="secondary" mobileIcon="eye" href={`${href}/${id}`} aria-label={`Ver ${name}`}>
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
