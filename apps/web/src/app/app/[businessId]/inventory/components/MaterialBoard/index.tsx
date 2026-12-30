import type { Material, Movement, PriceRecord, Supplier } from "@bloque/api/types";
import { ButtonLink } from "@/components/ButtonLink";
import { Summary } from "@/components/Summary";
import { BottomBar } from "../../../components/BottomBar";
import { InnerView } from "../../../components/InnerView";
import { LowStock } from "../../../components/LowStock";
import { Notices } from "../../../components/Notices";
import { lowText } from "../../lowText";
import { materialFacts } from "../../materialFacts";
import { MovementList } from "../MovementList";
import { SupplierPrices } from "../SupplierPrices";

type MaterialBoardProps = {
  businessId: string;
  home: string;
  material: Material;
  movements: Movement[];
  prices: PriceRecord[];
  suppliers: Supplier[];
  today: string;
};

export function MaterialBoard(props: MaterialBoardProps) {
  const { businessId, home, material, movements, prices, suppliers, today } = props;
  const takeOut = <ButtonLink href={`${home}/out?material=${material.id}`}>Sacar del inventario</ButtonLink>;
  const edit = `${home}/${material.id}/edit`;

  return (
    <InnerView
      title={material.name}
      subtitle={material.isLow && <LowStock>{lowText(material.stock)}</LowStock>}
      back={home}
      notices={<Notices businessId={businessId} />}
    >
      <div className="flex grow flex-col gap-10 pb-10 lg:flex-row-reverse lg:flex-wrap lg:items-start lg:justify-end lg:gap-x-12 lg:pb-0">
        <div className="min-w-0 lg:max-w-100 lg:flex-[1_1_17.5rem] lg:rounded-sm lg:bg-surface-subtle lg:px-6 lg:py-8">
          <div className="rounded-sm bg-surface-subtle px-4 py-6 lg:p-0">
            <Summary rows={materialFacts(material, suppliers)} />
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
        </div>
        <div className="flex min-w-0 flex-col gap-10 lg:max-w-150 lg:flex-[1_1_20rem]">
          <SupplierPrices prices={prices} today={today} />
          <MovementList home={home} material={material} movements={movements} prices={prices} today={today} />
        </div>
      </div>
      <BottomBar>{takeOut}</BottomBar>
    </InnerView>
  );
}
