import { Table } from "@/components/Table";
import { cell } from "@/components/Table/cell";
import { State } from "../State";

const people = [
  ["María López", "Dueño"],
  ["Luis Pérez", "Vendedor"],
];

export function TablePreview() {
  return (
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
  );
}
