import type { Client } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { termText } from "../../client";

type ClientTableProps = { home: string; clients: Client[]; isOwner: boolean };

const columns = [
  { name: "Cliente", className: "" },
  { name: "Paga", className: "w-[34%]" },
  { name: <span className="sr-only">Ficha</span>, className: "w-26", align: "right" as const },
];

export function ClientTable({ home, clients, isOwner }: ClientTableProps) {
  return (
    <Table label="Clientes" columns={columns} isStacked>
      {clients.map(({ id, name, sellerName, creditDays }) => (
        <tbody key={id}>
          <tr>
            <th scope="row" className={headCell}>
              <span className={rowTitle}>{name}</span>
              {isOwner && <span className={`${cellDetail} text-content-muted`}>Lo atiende {sellerName}</span>}
              <span className={`${cellDetail} lg:hidden`}>Paga {termText(creditDays).toLowerCase()}</span>
            </th>
            <td className={wideCell}>{termText(creditDays)}</td>
            <td className={actionCell}>
              <ButtonLink mobileIcon="eye" href={`${home}/${id}`} aria-label={`Ver ${name}`}>
                Ver
              </ButtonLink>
            </td>
          </tr>
        </tbody>
      ))}
    </Table>
  );
}
