import { CellField } from "@/components/CellField";
import { IconButton } from "@/components/IconButton";
import { PriceChange } from "@/components/PriceChange";
import { Table } from "@/components/Table";
import { cell, cellDetail } from "@/components/Table/cell";
import { money, signs } from "@/lib/amounts";
import { lowerFirst } from "@/lib/text";
import { loadTotal } from "../../lineCosts";
import { lineFields, type LineListProps } from "../../lineFields";
import { describeLine } from "../../packaging";
import { TotalLine } from "../TotalLine";

type LineTableProps = LineListProps & { inUsd: string | null };

const right = { align: "right" as const };
const amountCell = `${cell} text-right tabular-nums`;

export function LineTable({ load, costOf, errors, editsContent = false, inUsd, onChange, onRemove }: LineTableProps) {
  const columns = [
    { name: "Insumo", className: editsContent ? "w-[22%]" : "w-[26%]" },
    { name: "Cantidad", className: editsContent ? "w-[13%]" : "w-[17%]", ...right },
    ...(editsContent ? [{ name: "Contenido", className: "w-[14%]", ...right }] : []),
    { name: "Precio", className: "w-[17%]", ...right },
    { name: "Te sale a", className: editsContent ? "w-[13%]" : "w-[16%]", ...right },
    { name: "Total", className: editsContent ? "w-[13%]" : "w-[16%]", ...right },
    { name: <span className="sr-only">Quitar</span>, className: "w-[8%]", ...right },
  ];

  return (
    <>
      <div className="mt-6 hidden px-5 lg:block min-[87.5rem]:hidden">
        <TotalLine total={money(loadTotal(load), load.currency)} inUsd={inUsd} />
      </div>
      <div className="hidden min-[87.5rem]:block">
        <Table
          label="Insumos de esta compra"
          columns={columns}
          footer={
            <tr className="text-base/6">
              <th scope="row" colSpan={columns.length - 3} className="px-4 pt-7 pb-5 text-left font-medium">
                Total
                {inUsd && <span className="block text-sm/5 font-normal text-content-muted">{inUsd}</span>}
              </th>
              <td colSpan={2} className="px-4 pt-7 pb-5 text-right align-top font-semibold tabular-nums">
                {money(loadTotal(load), load.currency)}
              </td>
              <td />
            </tr>
          }
        >
          {load.lines.map((line) => {
            const { unit, total, note } = costOf(line);
            const fields = lineFields(line, load.currency);

            return (
              <tbody key={line.id}>
                <tr>
                  <th scope="row" className={`${cell} text-left font-semibold!`}>
                    {line.name}
                    <span className={`${cellDetail} mb-3 text-content-muted`}>
                      {describeLine(line, editsContent)}
                    </span>
                    {note && <PriceChange tone={note.tone}>{note.text}</PriceChange>}
                  </th>
                  <td className={amountCell}>
                    <CellField
                      label={fields.packages.label}
                      align="end"
                      value={line.packages}
                      invalid={`packages:${line.id}` in errors}
                      onChange={(event) => onChange(line, { packages: event.target.value })}
                    />
                  </td>
                  {editsContent && (
                    <td className={amountCell}>
                      {line.packaging === "loose" ? (
                        "—"
                      ) : (
                        <CellField
                          label={fields.content.label}
                          align="end"
                          value={line.content}
                          invalid={`content:${line.id}` in errors}
                          onChange={(event) => onChange(line, { content: event.target.value })}
                        />
                      )}
                    </td>
                  )}
                  <td className={amountCell}>
                    <CellField
                      label={fields.price.label}
                      align="end"
                      sign={signs[load.currency]}
                      value={line.price}
                      invalid={`price:${line.id}` in errors}
                      onChange={(event) => onChange(line, { price: event.target.value })}
                    />
                  </td>
                  <td className={amountCell}>{unit}</td>
                  <td className={amountCell}>{total}</td>
                  <td className={`${cell} text-right`}>
                    <IconButton
                      label={`Quitar ${lowerFirst(line.name)} de la lista`}
                      icon="close"
                      onClick={() => onRemove(line)}
                      className="-mr-2 ml-auto text-content-muted"
                    />
                  </td>
                </tr>
              </tbody>
            );
          })}
        </Table>
      </div>
    </>
  );
}
