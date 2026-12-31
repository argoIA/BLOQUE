import type { PriceRecord, Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Summary } from "@/components/Summary";
import { money } from "@/lib/amounts";
import { dayName } from "@/lib/days";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { Notices } from "../../../components/Notices";
import { WithPanel } from "../../../components/WithPanel";
import { historyByMaterial, supplierTotals } from "../../supplierPrices";
import { PriceHistory } from "../PriceHistory";

type SupplierBoardProps = {
  businessId: string;
  home: string;
  supplier: Supplier;
  prices: PriceRecord[];
  today: string;
};

export function SupplierBoard({ businessId, home, supplier, prices, today }: SupplierBoardProps) {
  const { id, name, lastPurchasedOn } = supplier;
  const { purchases, paid } = supplierTotals(prices);
  const load = (
    <ButtonLink href={`${home}/new?supplier=${id}`} icon="plus">
      Cargar inventario
    </ButtonLink>
  );

  return (
    <InnerView title={name} back={`${home}/suppliers`} notices={<Notices businessId={businessId} />}>
      <WithPanel
        isWide
        panel={
          <>
            <div className="rounded-sm bg-surface-subtle px-4 py-6 lg:p-0">
              <Summary
                rows={[
                  { name: "Última compra", value: dayName(lastPurchasedOn, today) },
                  { name: "Compras", value: String(purchases) },
                  { name: "Le has pagado", value: money(paid) },
                ]}
              />
            </div>
            <div className="mt-8 hidden lg:block">{load}</div>
          </>
        }
      >
        {historyByMaterial(prices).map((history) => (
          <PriceHistory key={history.id} home={home} supplierId={id} history={history} today={today} />
        ))}
      </WithPanel>
      <BottomBar>{load}</BottomBar>
    </InnerView>
  );
}
