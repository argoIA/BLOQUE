import { venezuelaDay } from "@/lib/days";
import { ButtonLink } from "@/components/ButtonLink";
import { InventoryBoard } from "../../inventory/components/InventoryBoard";
import { LoadBoard } from "../../inventory/components/LoadBoard";
import { NewStockOut } from "../../inventory/components/NewStockOut";
import { useOutbox } from "../../outbox/useOutbox";
import { NewProduct } from "../../products/components/NewProduct";
import { ProductsBoard } from "../../products/components/ProductsBoard";
import { EmptyState } from "../EmptyState";
import { Outbox } from "../Outbox";
import { PageTitle } from "../PageTitle";

export function OfflinePage({ place }: { place: string }) {
  const { businessId, seen } = useOutbox();
  const { materials, suppliers, products, view = "cards" } = seen;
  const today = venezuelaDay(new Date());

  if (materials && suppliers) {
    if (place === "inventory") return <InventoryBoard {...{ businessId, materials, suppliers }} />;
    if (place === "inventory/new") return <LoadBoard {...{ materials, suppliers, today }} />;
  }
  if (materials && place === "inventory/out") return <NewStockOut materials={materials} today={today} />;
  if (materials && place === "products/new") return <NewProduct materials={materials} />;
  if (materials && products && place === "products") {
    const hasMaterials = materials.some(({ status }) => status === "active");
    return <ProductsBoard {...{ businessId, products, hasMaterials }} initialView={view} />;
  }

  return (
    <>
      <PageTitle>Sin conexión</PageTitle>
      <Outbox />
      <EmptyState title="Esto necesita conexión" text="Se abre solo cuando vuelva.">
        {materials && suppliers && (
          <ButtonLink href={`/app/${businessId}/inventory`} className="lg:w-auto lg:px-7">
            Ir a Inventario
          </ButtonLink>
        )}
      </EmptyState>
    </>
  );
}
