import type { OrderEvent } from "@bloque/api/types";
import { StatusText } from "@/components/StatusText";
import { Table } from "@/components/Table";
import { cellDetail, headCell, wideCell } from "@/components/Table/cell";
import { shortMoment } from "@/lib/days";
import { SectionTitle } from "../../../components/SectionTitle";
import { eventLook } from "../../eventText";

const columns = [
  { name: "Fecha", className: "w-[24%]" },
  { name: "Qué pasó", className: "" },
];

export function OrderHistory({ events, today }: { events: OrderEvent[]; today: string }) {
  return (
    <section>
      <SectionTitle>Historial</SectionTitle>
      <div className="mt-4">
        <Table label="Historial del pedido" columns={columns} isStacked>
          {events.map((event) => {
            const { icon, tone, name, text } = eventLook(event);
            const moment = shortMoment(event.happenedAt, today);

            return (
              <tbody key={event.id}>
                <tr>
                  <td className={wideCell}>{moment}</td>
                  <th scope="row" className={headCell}>
                    <StatusText icon={icon} tone={tone} isStrong>
                      {name}
                    </StatusText>
                    {text && <span className={`${cellDetail} tabular-nums`}>{text}</span>}
                    <span className={`${cellDetail} text-content-muted lg:hidden`}>{moment}</span>
                    <span className={`${cellDetail} text-content-muted`}>Por {event.by}</span>
                  </th>
                </tr>
              </tbody>
            );
          })}
        </Table>
      </div>
    </section>
  );
}
