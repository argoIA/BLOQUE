import type { Client } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, rowTitle, wideCell } from "@/components/Table/cell";
import { StatusText } from "@/components/StatusText";
import { money } from "@/lib/amounts";
import { countText } from "../../../orders/order";

type ClientTableProps = { home: string; clients: Client[]; isOwner: boolean };

const columns = [
  { name: "Cliente", className: "" },
  { name: "Debe", className: "w-[36%]" },
  { name: <span className="sr-only">Ficha</span>, className: "w-26", align: "right" as const },
];

const label = <span className="lg:hidden">Debe </span>;

function Owed({ client: { owed, overdue, overdueCount } }: { client: Client }) {
  if (Number(owed) <= 0) return <span className="block text-content-muted">{label}$0</span>;

  return (
    <>
      <span className="block font-semibold">
        {label}
        {money(Number(owed))}
      </span>
      {overdueCount > 0 && (
        <span className="mt-2 block">
          <StatusText icon="alert-warning" tone="warning">
            {countText(overdueCount, "pedido vencido", "pedidos vencidos")}
            <span className="block font-normal text-content-muted">{money(Number(overdue))}</span>
          </StatusText>
        </span>
      )}
    </>
  );
}

export function ClientTable({ home, clients, isOwner }: ClientTableProps) {
  return (
    <Table label="Clientes" columns={columns} isStacked>
      {clients.map((client) => {
        const { id, name, sellerName } = client;
        return (
          <tbody key={id}>
            <tr>
              <th scope="row" className={headCell}>
                <span className={rowTitle}>{name}</span>
                {isOwner && <span className={`${cellDetail} text-content-muted`}>Lo atiende {sellerName}</span>}
                <div className={`${cellDetail} tabular-nums lg:hidden`}>
                  <Owed client={client} />
                </div>
              </th>
              <td className={`${wideCell} tabular-nums`}>
                <Owed client={client} />
              </td>
              <td className={actionCell}>
                <ButtonLink mobileIcon="eye" href={`${home}/${id}`} aria-label={`Ver ${name}`}>
                  Ver
                </ButtonLink>
              </td>
            </tr>
          </tbody>
        );
      })}
    </Table>
  );
}
