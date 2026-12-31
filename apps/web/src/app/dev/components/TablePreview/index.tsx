import { Table } from "@/components/Table";
import { cell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { State } from "../State";

const people = [
  ["María López", "Dueño"],
  ["Luis Pérez", "Vendedor"],
];

export function TablePreview() {
  return (
    <div className="grid gap-8">
      <State name="default">
        <Table
          label="Ejemplo"
          columns={[
            { name: "Nombre", className: "w-[70%]" },
            { name: "Rol", className: "w-[30%]" },
          ]}
        >
          {people.map(([name, role]) => (
            <tbody key={name}>
              <tr>
                <th scope="row" className={`${cell} text-left`}>
                  {name}
                </th>
                <td className={cell}>{role}</td>
              </tr>
            </tbody>
          ))}
        </Table>
      </State>
      <State name="una celda en el teléfono">
        <Table
          label="Ejemplo de una celda en el teléfono"
          columns={[
            { name: "Nombre", className: "w-[70%]" },
            { name: "Rol", className: "w-[30%]" },
          ]}
          isStacked
        >
          {people.map(([name, role]) => (
            <tbody key={name}>
              <tr>
                <th scope="row" className={headCell}>
                  <span className={rowTitle}>{name}</span>
                  <span className={`${cellDetail} lg:hidden`}>{role}</span>
                </th>
                <td className={wideCell}>{role}</td>
              </tr>
            </tbody>
          ))}
        </Table>
      </State>
      <State name="con total">
        <Table
          label="Ejemplo con total"
          columns={[
            { name: "Insumo", className: "w-[60%]" },
            { name: "Valor", className: "w-[40%]", align: "right" },
          ]}
          footer={
            <tr>
              <th scope="row" className="p-4 text-left font-medium">
                Total
              </th>
              <td className="p-4 text-right font-semibold tabular-nums">$420,00</td>
            </tr>
          }
        >
          <tbody>
            <tr>
              <th scope="row" className={`${cell} text-left`}>
                Ajo criollo
              </th>
              <td className={`${cell} text-right tabular-nums`}>$420,00</td>
            </tr>
          </tbody>
        </Table>
      </State>
    </div>
  );
}
