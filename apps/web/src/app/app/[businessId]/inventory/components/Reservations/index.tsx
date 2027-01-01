import type { Material, Reservation } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Table } from "@/components/Table";
import {
  actionCell,
  cellDetail,
  headCell,
  rowTitle,
  wideCell,
} from "@/components/Table/cell";
import { quantity } from "@/lib/amounts";
import { shortDay } from "@/lib/days";
import { SectionTitle } from "../../../components/SectionTitle";

type ReservationsProps = {
  orders: string;
  material: Material;
  reservations: Reservation[];
  today: string;
};

const columns = [
  { name: "Creado", className: "w-26" },
  { name: "Cliente", className: "" },
  { name: "Apartado", className: "w-36", align: "right" as const },
  {
    name: <span className="sr-only">Pedido</span>,
    className: "w-26",
    align: "right" as const,
  },
];

export function Reservations({
  orders,
  material,
  reservations,
  today,
}: ReservationsProps) {
  if (reservations.length === 0) return null;

  return (
    <section>
      <SectionTitle>Pedidos que lo tienen apartado</SectionTitle>
      <div className="mt-4">
        <Table
          label="Pedidos que lo tienen apartado"
          columns={columns}
          isStacked
        >
          {reservations.map(
            ({ orderId, code, clientName, createdOn, quantity: held }) => {
              const day = shortDay(createdOn, today);
              const amount = quantity(Number(held), material.measure);

              return (
                <tbody key={orderId}>
                  <tr>
                    <td className={wideCell}>{day}</td>
                    <th scope="row" className={headCell}>
                      <span className={rowTitle}>{clientName}</span>
                      <span className={`${cellDetail} text-content-muted`}>
                        {code}
                      </span>
                      <span className="mt-3 block font-semibold tabular-nums lg:hidden">
                        {amount}
                      </span>
                      <span
                        className={`${cellDetail} text-content-muted lg:hidden`}
                      >
                        {day}
                      </span>
                    </th>
                    <td
                      className={`${wideCell} text-right font-semibold! tabular-nums`}
                    >
                      {amount}
                    </td>
                    <td className={actionCell}>
                      <ButtonLink
                        mobileIcon="eye"
                        href={`${orders}/${orderId}`}
                        aria-label={`Ver pedido ${code}`}
                      >
                        Ver
                      </ButtonLink>
                    </td>
                  </tr>
                </tbody>
              );
            },
          )}
        </Table>
      </div>
    </section>
  );
}
