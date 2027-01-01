"use client";

import type { Material, Movement, PriceRecord } from "@bloque/api/types";
import { useState } from "react";
import { Button } from "@/components/Button";
import { ButtonLink } from "@/components/ButtonLink";
import { Icon } from "@/components/Icon";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, wideCell } from "@/components/Table/cell";
import { shortDay } from "@/lib/days";
import { lowerFirst } from "@/lib/text";
import { SectionTitle } from "../../../components/SectionTitle";
import { lookOf, movedQuantity, movementLabel, type StockMovement } from "../../movementText";
import { MovementDialog } from "../MovementDialog";

type MovementListProps = {
  home: string;
  orders: string;
  material: Material;
  movements: Movement[];
  prices: PriceRecord[];
  today: string;
};

const columns = [
  { name: "Fecha", className: "w-26" },
  { name: "Movimiento", className: "" },
  { name: "Cantidad", className: "w-36", align: "right" as const },
  { name: <span className="sr-only">Detalle</span>, className: "w-26", align: "right" as const },
];

export function MovementList({ home, orders, material, movements, prices, today }: MovementListProps) {
  const [open, setOpen] = useState<StockMovement | null>(null);

  return (
    <section>
      <SectionTitle>Movimientos</SectionTitle>
      <div className="mt-4">
        <Table label={`Movimientos de ${lowerFirst(material.name)}`} columns={columns} isStacked>
          {movements.map((movement) => {
            const { icon, color, name, detail } = lookOf(movement);
            const day = shortDay(movement.movedOn, today);
            const moved = movedQuantity(movement, material.measure);
            const amount =
              movement.status === "cancelled" ? <s className="text-content-muted">{moved}</s> : moved;

            return (
              <tbody key={movement.id}>
                <tr>
                  <td className={wideCell}>{day}</td>
                  <th scope="row" className={headCell}>
                    <span className={`flex gap-1.5 font-semibold ${color}`}>
                      <Icon name={icon} size={18} className="mt-[3px] shrink-0" />
                      <span className="min-w-0">{name}</span>
                    </span>
                    <span className={`${cellDetail} text-content-muted`}>{detail}</span>
                    <span className="mt-3 block font-semibold tabular-nums lg:hidden">{amount}</span>
                    <span className={`${cellDetail} text-content-muted lg:hidden`}>{day}</span>
                  </th>
                  <td className={`${wideCell} text-right font-semibold! tabular-nums`}>{amount}</td>
                  <td className={actionCell}>
                    {movement.kind === "order" ? (
                      <ButtonLink
                        mobileIcon="eye"
                        href={`${orders}/${movement.id}`}
                        aria-label={movementLabel("Ver", movement, today)}
                      >
                        Ver
                      </ButtonLink>
                    ) : (
                      <Button
                        mobileIcon="eye"
                        aria-label={movementLabel("Ver", movement, today)}
                        onClick={() => setOpen(movement)}
                      >
                        Ver
                      </Button>
                    )}
                  </td>
                </tr>
              </tbody>
            );
          })}
        </Table>
      </div>
      {open && (
        <MovementDialog {...{ home, material, prices, today }} movement={open} onClose={() => setOpen(null)} />
      )}
    </section>
  );
}
