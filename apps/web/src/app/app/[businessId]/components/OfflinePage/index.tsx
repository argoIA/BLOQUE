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
  const { stock, suppliers, products, productsAt = 0, view = "cards" } = seen;
  const today = venezuelaDay(new Date());

  if (stock && suppliers) {
    if (place === "inventory") return <InventoryBoard {...{ businessId, stock, suppliers }} />;
    if (place === "inventory/new") return <LoadBoard {...{ stock, suppliers, today }} />;
  }
  if (stock && place === "inventory/out") return <NewStockOut stock={stock} today={today} />;
  if (stock && place === "products/new") return <NewProduct stock={stock} />;
  if (stock && products && place === "products") {
    return <ProductsBoard {...{ businessId, products, stock }} at={productsAt} initialView={view} />;
  }

  return (
    <>
      <PageTitle>Sin conexión</PageTitle>
      <Outbox />
      <EmptyState title="Esto necesita conexión" text="Se abre solo cuando vuelva.">
        {stock && suppliers && (
          <ButtonLink href={`/app/${businessId}/inventory`} className="lg:w-auto lg:px-7">
            Ir a Inventario
          </ButtonLink>
        )}
      </EmptyState>
    </>
  );
}
