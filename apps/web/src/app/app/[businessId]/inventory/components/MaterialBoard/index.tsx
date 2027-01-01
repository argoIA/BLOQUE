"use client";

import type { Movement, PriceRecord, Reservation, Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { useBones } from "@/components/Loading/useBones";
import { Summary } from "@/components/Summary";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { LastSeen } from "../../../components/LastSeen";
import { LowStock } from "../../../components/LowStock";
import { Notices } from "../../../components/Notices";
import { WithPanel } from "../../../components/WithPanel";
import type { StockData } from "../../../outbox/projected";
import { useOutbox } from "../../../outbox/useOutbox";
import { useStock } from "../../../outbox/useStock";
import { lowText } from "../../lowText";
import { materialFacts } from "../../materialFacts";
import { costNote } from "../../unsentText";
import { MovementList } from "../MovementList";
import { Reservations } from "../Reservations";
import { SupplierPrices } from "../SupplierPrices";

type MaterialBoardProps = {
  businessId: string;
  home: string;
  stock: StockData;
  movements: Movement[];
  prices: PriceRecord[];
  reservations: Reservation[];
  suppliers: Supplier[];
  today: string;
};

export function MaterialBoard(props: MaterialBoardProps) {
  const { businessId, home, stock, movements, prices, reservations, suppliers, today } = props;
  const bones = useBones();
  const { isCounting } = useOutbox();
  const material = useStock(stock)[0]!;
  const note = costNote(material);
  const takeOut = <ButtonLink href={`${home}/out?material=${material.id}`}>Sacar del inventario</ButtonLink>;
  const edit = `${home}/${material.id}/edit`;

  return (
    <InnerView
      title={material.name}
      subtitle={material.isLow && <LowStock>{lowText(material.stock)}</LowStock>}
      back={home}
      notices={
        <>
          <LastSeen at={stock.at} />
          <Notices businessId={businessId} />
        </>
      }
    >
      <WithPanel
        isWide
        panel={
          <>
            <div className="rounded-sm bg-surface-subtle px-4 py-6 lg:p-0">
              <div className={isCounting ? "invisible" : ""}>
                <Summary rows={materialFacts(material, suppliers)} />
                {note && <p {...bones} className="mt-5 text-sm/5 text-content-muted">{note}</p>}
              </div>
            </div>
            <ButtonLink variant="secondary" size="md" href={edit} className="mt-4 w-full lg:hidden">
              Editar insumo
            </ButtonLink>
            <div className="mt-8 hidden flex-col gap-4 lg:flex">
              {takeOut}
              <ButtonLink variant="secondary" href={edit}>
                Editar insumo
              </ButtonLink>
            </div>
          </>
        }
      >
        <Reservations {...{ material, reservations, today }} orders={`/app/${businessId}/orders`} />
        <SupplierPrices home={home} prices={prices} today={today} />
        <MovementList {...{ home, material, movements, prices, today }} orders={`/app/${businessId}/orders`} />
      </WithPanel>
      <BottomBar>{takeOut}</BottomBar>
    </InnerView>
  );
}
