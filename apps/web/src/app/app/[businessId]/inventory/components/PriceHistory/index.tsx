"use client";

import type { PriceRecord } from "@bloque/api/types";
import { useState } from "react";
import { Button } from "@/components/Button";
import { Lines } from "@/components/Lines";
import { useBones } from "@/components/Loading/useBones";
import { PriceChange } from "@/components/PriceChange";
import { Table } from "@/components/Table";
import { actionCell, cellDetail, headCell, wideCell } from "@/components/Table/cell";
import { perMeasure, unitPrice } from "@/lib/amounts";
import { dayName, shortDay } from "@/lib/days";
import { lowerFirst } from "@/lib/text";
import { SectionTitle } from "../../../components/SectionTitle";
import { boughtLines, packagesOf } from "../../movementText";
import { changeOf } from "../../priceNote";
import type { historyByMaterial } from "../../supplierPrices";
import { DetailDialog } from "../DetailDialog";

type PriceHistoryProps = {
  home: string;
  supplierId: string;
  history: ReturnType<typeof historyByMaterial>[number];
  today: string;
};

export function PriceHistory({ home, supplierId, history, today }: PriceHistoryProps) {
  const [open, setOpen] = useState<PriceRecord | null>(null);
  const { name, measure, records } = history;
  const material = lowerFirst(name);
  const columns = [
    { name: "Fecha", className: "w-26" },
    { name: "Compraste", className: "" },
    { name: `Precio por ${measure === "kg" ? "kilo" : "unidad"}`, className: "w-44" },
    { name: <span className="sr-only">Detalle</span>, className: "w-26", align: "right" as const },
  ];

  function priceOf(record: PriceRecord) {
    const change = changeOf(record);
    return change && <PriceChange tone={change.tone}>{change.text}</PriceChange>;
  }

  return (
    <section>
      <div {...useBones()}>
        <SectionTitle>{name}</SectionTitle>
      </div>
      <div className="mt-4">
        <Table label={`Precios de ${material}`} columns={columns} isStacked>
          {records.map((record) => {
            const day = shortDay(record.purchasedOn, today);
            const change = priceOf(record);
            const cost = Number(record.unitCost);

            return (
              <tbody key={record.purchaseId}>
                <tr>
                  <th scope="row" className={headCell}>
                    <span className="block font-semibold">{day}</span>
                    <span className={`${cellDetail} text-content-muted lg:hidden`}>{packagesOf(record)}</span>
                    <span className="mt-3 block font-semibold tabular-nums lg:hidden">{perMeasure(cost, measure)}</span>
                    {change && <span className="mt-3 block lg:hidden">{change}</span>}
                  </th>
                  <td className={wideCell}>{packagesOf(record)}</td>
                  <td className={`${wideCell} tabular-nums`}>
                    <span className="block font-semibold">{unitPrice(cost)}</span>
                    {change && <span className="mt-3 block">{change}</span>}
                  </td>
                  <td className={actionCell}>
                    <Button
                      mobileIcon="eye"
                      aria-label={`Ver compra de ${day}: ${material}`}
                      onClick={() => setOpen(record)}
                    >
                      Ver
                    </Button>
                  </td>
                </tr>
              </tbody>
            );
          })}
        </Table>
      </div>
      {open && (
        <DetailDialog
          title={`Compra de ${material}`}
          rows={[
            { name: "Compra", value: <Lines text={boughtLines(open).join("\n")} /> },
            { name: "Te salió a", value: perMeasure(Number(open.unitCost), measure) },
            ...(changeOf(open) ? [{ name: "Precio", value: priceOf(open) }] : []),
            { name: "Fecha", value: dayName(open.purchasedOn, today) },
          ]}
          fix={{
            href: `${home}/purchases/${open.purchaseId}?supplier=${supplierId}`,
            label: `Corregir compra de ${shortDay(open.purchasedOn, today)}: ${material}`,
          }}
          onClose={() => setOpen(null)}
        />
      )}
    </section>
  );
}
